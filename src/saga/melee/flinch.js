import { clamp, mix, sin, cos, PI } from '../../geo.js'
import { ease } from '../../strikeMotion.js'
import { aim, lean, look, palm, sink } from './poses.js'
import { absorb, catchSlide } from './recoil.js'

// What a blow does to the one who takes it. The head goes with a punch, the body
// folds on a knee, the hips give way on a sweep, and the last blow of a string sends
// them flying. Nobody in a duel takes a blow like a post: a blow that does not stop
// somebody still shakes them. The body leaves in a twentieth of a second and takes
// its time to come back: this is what the eye reads as weight.
//
//   head, high   a punch, a slash, a kick: the head first, then the shoulders
//   gut          a knee, a straight kick, both fists: folded in two
//   low          a sweep: the hips drop on one side
//   rise         from under: the chin goes up, the back arches
//   shrug        it does not stop them, and it is seen all the same
//   brace        a technique they expected: forearms crossed, heels in the ground
//   hurl         thrown back off their feet, down on one hand, sliding
const zones = {
  punch: 'head', back: 'head', left: 'head', jab: 'head', cut: 'high', hook: 'head', cross: 'high', heel: 'high', kick: 'gut', both: 'gut', double: 'gut',
  knee: 'gut', split: 'high', circle: 'high', rise: 'rise', low: 'low', lowkick: 'low',
}
export const zoneOf = (action) => zones[action] || 'head'
// Seconds of each one, contact included.
export const lengths = { light: 0.38, heavy: 0.5, shrug: 0.24, brace: 0.6, hurl: 0.86 }

const struck = {
  head(rig, k, late, side, bare) {
    lean(rig, k, 0.3, side * 0.5, side * 0.2)
    // The head leaves with the fist and comes back after the shoulders.
    look(rig, late, 0.34, side * 0.62, side * 0.26)
    if (bare) for (const l of rig.limbs) aim(l, 0.8 * k, l.s === side ? -0.5 : 0.36, 0.72, 0.62)
  },
  high(rig, k, late, side, bare) {
    lean(rig, k, 0.42, side * 0.66, side * 0.3)
    look(rig, late, 0.24, side * 0.4, side * 0.3)
    if (bare) for (const l of rig.limbs) aim(l, 0.85 * k, l.s === side ? -0.66 : 0.1, 0.94, 0.5)
  },
  gut(rig, k, late, side, bare) {
    lean(rig, k, -0.72, side * 0.12, 0)
    look(rig, late, 0.32, 0, side * 0.12)
    if (bare) for (const l of rig.limbs) aim(l, 0.85 * k, 0.62, -0.02, 1.42, 0.7)
  },
  low(rig, k, late, side, bare) {
    lean(rig, k, -0.3, side * 0.2, side * -0.44)
    look(rig, late, 0.2, 0, side * 0.3)
    if (bare) for (const l of rig.limbs) aim(l, 0.8 * k, 0.3, l.s === side ? 1.3 : 0.7, 0.4)
  },
  rise(rig, k, late, side, bare) {
    lean(rig, k, 0.56, side * 0.14, side * 0.08)
    look(rig, late, 0.6, side * 0.12, 0)
    if (bare) for (const l of rig.limbs) aim(l, 0.85 * k, -0.5, 0.66, 0.36)
  },
}
// How far the hips drop, how far they are pushed back, and how much the feet part.
const footwork = { head: [0.05, 0.07, 0.05], high: [0.09, 0.09, 0.08], gut: [0.13, 0.15, 0.1], low: [0.2, 0.03, 0.12], rise: [-0.02, 0.06, 0.02] }

export function flinch(actor, hit) {
  const { kind, zone = 'head', side = 1, age = 0, duration = lengths[kind] ?? 0.38, air = 0.27, seated = false, scale = 1 } = hit
  if (!actor?.rig || actor.beast || actor.hollow || age >= duration) return
  const { rig } = actor, bare = !actor.drawn, t = age / duration
  if (kind === 'hurl') return hurled(actor, rig, age, duration, air, side, bare, hit)
  if (rig.duelMotion) return absorb(actor, hit, age, duration)
  if (kind === 'brace') {
    const k = ease(0, 0.05, age) * (1 - ease(0.66, 1, t)), shake = 0.05 * sin(age * 62) * (1 - ease(0, 0.4, t))
    sink(rig, 0.2 * k, 0.08 * k, 0.15 * k)
    lean(rig, k, -0.36 + shake)
    look(rig, k, 0.12)
    // A weapon stays in its hands: it is the whole back that takes the blow.
    if (bare) for (const l of rig.limbs) aim(l, k, 1.34 + shake, -0.16, 1.86, 0.62)
    actor.refit?.()
    return
  }
  const heavy = kind === 'heavy', shrug = kind === 'shrug'
  const size = scale * (shrug ? 0.62 : heavy ? 1.32 : 1)
  const k = size * ease(0, 0.045, age) * (1 - ease(heavy ? 0.36 : 0.26, 1, t))
  const late = size * ease(0.012, 0.07, age) * (1 - ease(heavy ? 0.42 : 0.34, 1, t))
  // Coming back, the body goes a little too far, like anything heavy.
  const after = size * 0.1 * sin(PI * clamp((t - 0.55) / 0.45))
  if (!shrug && !seated) {
    const [drop, back, apart] = footwork[zone]
    sink(rig, drop * k, 0.03 * k, apart * k)
    rig.waist.position.z += back * k
    rig.waist.rotation.y += side * 0.12 * k
  }
  // During a blow of their own the arms belong to that blow.
  struck[zone](rig, k, late, side, bare && !shrug)
  lean(rig, 1, -after)
  if (heavy && bare && !shrug) for (const l of rig.limbs) palm(l, clamp(k))
  actor.refit?.()
}

// Off the ground first, folded around the blow, arms and legs left behind. Then the
// heels find the ground, one hand goes down, and they slide to a stop.
function hurled(actor, rig, age, duration, air, side, bare, hit) {
  const { waist, chest, skull, limbs } = rig
  const story = !!rig.duelMotion
  const { verticalSpeed: v, clearance: h } = hit
  const elapsed = hit.landed != null ? age - hit.landed
    : story && v != null && h != null ? -(v + Math.sqrt(v*v + 52*h)) / 26 : age - air
  const fly = ease(0, story ? .076 : .05, age) * (1 - (story ? ease(-.13, .008, elapsed) : ease(air * 0.8, air * 1.25, age)))
  const skid = (story ? ease(-.121, 0, elapsed) : ease(air * 0.78, air * 1.2, age)) * (1 - ease(duration - 0.24, duration, age))
  if (fly) {
    waist.rotation.x += 0.3 * fly
    waist.position.y += 0.05 * fly
    chest.rotation.x = mix(chest.rotation.x, -0.92, fly)
    chest.rotation.y = mix(chest.rotation.y, side * 0.2, fly)
    skull.rotation.x = mix(skull.rotation.x, -0.16, fly)
    for (const l of limbs) {
      const front = l.s === side
      l.leg.rotation.x = mix(l.leg.rotation.x, front ? 1.16 : 0.82, fly)
      l.shin.rotation.x = mix(l.shin.rotation.x, front ? -0.34 : -0.78, fly)
      l.foot.rotation.x = mix(l.foot.rotation.x, -0.42, fly)
      if (bare) aim(l, fly, 1.5 - 0.2 * (l.s === side), 0.24, 0.3)
    }
  }
  if (skid) {
    if (story) catchSlide(actor, hit, skid, elapsed, side)
    else {
      const strain = 0.012 * sin(age * 46) * (1 - ease(air, duration, age))
      sink(rig, (bare ? 0.44 : 0.34) * skid, 0.16 * skid, 0.2 * skid, side * -0.3 * skid)
      lean(rig, skid, (bare ? -0.86 : -0.6) + strain, side * 0.2)
      look(rig, skid, bare ? 0.74 : 0.5, side * 0.1)
    }
    if (bare) for (const l of limbs) l.s === side ? (aim(l, skid, 1.12, 0.36, 0.16), palm(l, skid)) : aim(l, skid, -0.62, 0.9, 0.5)
  }
  actor.refit?.()
}
