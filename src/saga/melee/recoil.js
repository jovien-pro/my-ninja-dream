import { Euler, Quaternion, Vector3 } from 'three'
import { clamp, sin, cos, mix } from '../../geo.js'
import { ease } from '../../strikeMotion.js'
import { reach, sink } from './poses.js'

// A foe can take a hit just before its own tick. Show the contact pose on
// that first picture and catch up by the end, without delaying its timers.
export function impactAge(hit) {
  const start = hit.shownAt ?? 0
  return start && start < hit.duration
    ? (hit.age - start) * hit.duration / (hit.duration - start)
    : hit.age
}

// The direction of travel of the blow stays in world space while the victim
// turns. Keep one outgoing reaction for close pairs of hits, without retaining
// the whole combo or references to a body that might be recycled.
export function directImpact(hit, previous, yaw, contact, heavy, airborne) {
  hit.yaw = yaw
  hit.contact = contact
  hit.heavy = !!heavy
  hit.airborne = airborne
  if (previous?.zone && previous.kind !== 'hurl' && previous.age < previous.duration) {
    hit.previous = { ...previous, previous: null, age: impactAge(previous) }
  }
}

// Rib pitch, twist, bank, chin, depth at the knees and travel of the hips.
// Angles in radians, distances in the unscaled skeleton's local metres.
const responses = {
  head:   [.22, .39,  .14,  .29, .067, .071],
  high:   [.34, .48,  .19,  .17, .093, .091],
  gut:   [-.59, .15,  .06,  .20, .129, .129],
  low:   [-.24, .24, -.35,  .12, .184, .069],
  rise:   [.41, .15,  .09,  .36, .042, .064],
  guard: [-.13, .11,  .03, -.06, .048, .052],
  parry: [-.04,-.29, -.10,  .04, .025, .023],
  break:  [.37, .33,  .11,  .23, .139, .094],
  turned: [.18, .56,  .16,  .06, .095, .081],
  brace: [-.31, .12,  .03,  .14, .143, .081],
}
const rotation = new Euler(), target = new Quaternion(), base = new Quaternion()
const pulse = (t, a, peak, end) => ease(a, peak, t) * (1 - ease(peak, end, t))

// The elbows trail the chest. Guarding keeps the near fist high. A parry
// guides one forearm outwards, a broken guard lets both arms open.
function arms(rig, zone, side, spread, catchUp) {
  for (const l of rig.limbs) {
    const near = l.s === side
    const cover = zone === 'guard' || zone === 'brace'
    const open = zone === 'break' || zone === 'turned' || zone === 'low'
    let pitch = near ? -.35 : .38, wide = near ? .84 : .47, bend = near ? .82 : 1.33
    if (open) {
      pitch = near ? -.43 : .15
      wide = near ? 1.29 : .91
      bend = .55
    } else if (zone === 'gut') {
      pitch = .46
      wide = .14
      bend = 1.62
    } else if (cover || zone === 'parry') {
      pitch = zone === 'parry' && near ? 1.44 : 1.17
      wide = zone === 'parry' && near ? .79 : .04
      bend = zone === 'parry' && near ? .91 : 1.76
    }
    const w = clamp(spread * (cover ? .64 : near ? .84 : .72))
    l.arm.quaternion.slerp(target.setFromEuler(rotation.set(pitch, 0, l.s * wide, 'ZXY')), w)
    l.hand.quaternion.slerp(target.setFromEuler(rotation.set(bend, 0, -l.s * (cover ? .49 : .19))), w)
    // The catching hand comes back under the chin before the shoulders settle.
    const tuck = clamp(catchUp * (near ? .33 : .54))
    l.arm.quaternion.slerp(target.setFromEuler(rotation.set(.98, 0, .13 * l.s)), tuck)
    l.hand.quaternion.slerp(target.setFromEuler(rotation.set(1.66, 0, -.33 * l.s)), tuck)
    l.wrist.quaternion.slerp(l.handFrame || target.identity(), .68 * w)
    if (open) {
      l.fist *= 1 - w
      if (l.flex) l.flex[1] *= 1 - w
    }
  }
}

function respond(actor, hit, age, duration, amount, supported, free) {
  if (age <= 0 || age >= duration || amount <= 0) return
  const { rig } = actor, { waist, chest, skull } = rig
  const { kind, side = 1, contact, yaw } = hit
  const zone = contact || (kind === 'brace' ? 'brace' : hit.zone)
  const [pitch, twist, bank, chin, depth, travel] = responses[zone] || responses.head
  const guard = zone === 'parry' || zone === 'guard'
  const shrug = kind === 'shrug' && !contact
  const mass = rig.duelMotion.mass ?? .5
  const t = age / duration
  // Low blows start in the hips. A blow to the head arrives there last.
  // Heavy bodies turn less but absorb more of the energy through the knees.
  const low = zone === 'low'
  const force = amount * (shrug ? .4 : kind === 'heavy' || hit.heavy ? 1.22 : 1)
  const turn = force * (1.13 - .32 * mass)
  const snap = pulse(t, low ? .055 : 0, (low ? .23 : .125) + .043 * mass, .74)
  const neck = pulse(t, .018, (zone === 'head' ? .119 : .205) + .054 * mass, .81)
  const give = pulse(t, low ? 0 : .04, (low ? .19 : .28) + .106 * mass, 1)
  const recover = pulse(t, .39, .695 + .046 * mass, 1)
  const angle = yaw == null ? Math.PI : yaw - actor.root.rotation.y
  const x = -sin(angle), z = -cos(angle)
  const torque = side * (1 - .63 * Math.abs(x)) - .73 * x
  const push = give * force
  if (supported && !hit.airborne && !shrug && push > 0) {
    const shift = travel * push * (1.07 - .29 * mass)
    const drop = Math.min(depth * push * (.89 + .29 * mass), Math.max(0, waist.position.y - .51))
    sink(rig, drop, 0, 0, (.093 * give - .054 * recover) * torque * turn,
      shift * x + (low ? .075 : .018) * side * push, shift * z)
  }

  // Rotate in the facing frame so that a lateral hit sends the head away
  // from its source even when the shoulders are already in a twisted guard.
  const coil = guard ? .037 : .112
  const bend = (z < 0 ? Math.abs(pitch) : pitch) * z * snap - coil * z * recover
  const roll = bank * side * Math.abs(z) - x * (guard ? .11 : .37)
  target.setFromEuler(rotation.set(bend * turn, 0, roll * (snap - .25 * recover) * turn, 'YXZ'))
  base.copy(waist.quaternion).invert().multiply(target).multiply(waist.quaternion)
  chest.quaternion.premultiply(base)
  // Twist around the spine itself. A world-space yaw would redirect the
  // backward impulse on a character already leaning into a low guard.
  chest.rotateY(twist * torque * (snap - .21 * recover) * turn)
  const swivel = guard ? -.74 * twist : zone === 'head' ? .32 : .11
  skull.rotation.x += turn * (chin * z * neck - .063 * recover)
  skull.rotation.y += torque * turn * (swivel * neck - .165 * (guard ? snap : give))
  skull.rotation.z += turn * (.14 * side * Math.abs(z) - .18 * x) * neck * (guard ? .28 : 1)
  if (free && !shrug) {
    const trail = pulse(t, .045, (guard ? .255 : .303) + .04 * mass, .88)
    arms(rig, zone, side, force * trail, turn * recover)
  }
}

let reduced
const step = new Vector3()
const origin = new Vector3(), hips = new Quaternion(), sole = new Quaternion()

// Extend the trailing leg before a launch lands, catch the weight on that
// foot, then set the other heel down. The real collision dates the bounce.
export function catchSlide(actor, hit, skid, elapsed, side) {
  const { root, rig } = actor, { waist, chest, skull } = rig
  const mass = rig.duelMotion.mass ?? .5
  const shock = pulse(elapsed, -.035, .066 + .033 * mass, .32)
  origin.copy(waist.position)
  hips.copy(waist.quaternion)
  reduced ??= globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  const force = reduced?.matches ? .54 : 1
  waist.position.y = mix(waist.position.y, .67 - force * (.073 + .115 * shock), skid)
  waist.position.z = mix(waist.position.z, .068, skid)
  waist.rotation.y = mix(waist.rotation.y, -.19 * side, skid)
  chest.rotation.x = mix(chest.rotation.x, -.36 - force * (.22 + .26 * shock), skid)
  chest.rotation.y = mix(chest.rotation.y, .29 * side, skid)
  skull.rotation.x = mix(skull.rotation.x, .44 + .13 * shock * force, skid)
  const cs = cos(root.rotation.y), sn = sin(root.rotation.y), k = root.scale.x
  for (const l of rig.limbs) {
    const front = l.s === side
    const x = l.s * (front ? .245 : .263), z = front ? -.356 : .274
    const y = hit.ground?.(root.position.x + (x * cs + z * sn) * k,
      root.position.z + (z * cs - x * sn) * k) ?? root.position.y
    const ground = clamp((y - root.position.y + (hit.clearance || 0)) / k, -.14, .14)
    const w = skid * (front ? ease(-.11, .036, elapsed) : 1)
    // Interpolate the ankle in root space. Blending the thigh and shin angles
    // independently would send the toe through the floor on the way back up.
    const { leg, shin, foot } = l
    step.copy(foot.position).applyQuaternion(shin.quaternion).add(shin.position)
      .applyQuaternion(leg.quaternion).add(leg.position).applyQuaternion(hips).add(origin)
    sole.copy(hips).multiply(leg.quaternion).multiply(shin.quaternion).multiply(foot.quaternion)
    step.set(mix(step.x, x, w), mix(step.y, .104 + ground, w), mix(step.z, z, w))
    sole.slerp(target.setFromEuler(rotation.set(0, -.26 * l.s, 0)), w)
    l.leg.rotation.y = mix(l.leg.rotation.y, -waist.rotation.y - .19 * l.s, w)
    reach(rig, l, step, sole, 1)
  }
}

export function absorb(actor, hit, age, duration) {
  if (actor.rig.duelMotion.evading) return
  reduced ??= globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  // Keep the new strike on target when a fast counter overlaps recovery.
  const freedom = 1 - clamp(actor.rig.duelMotion.striking || 0)
  const amount = (hit.scale ?? 1) * (reduced?.matches ? .46 : 1) * freedom
  if (!amount || (!age && !hit.previous)) return
  const supported = !hit.seated && !hit.airborne && actor.rig.duelMotion.planted
  const free = !actor.drawn && !hit.seated
  const prior = hit.previous
  if (prior && age < .073) {
    respond(actor, prior, prior.age + age, prior.duration, amount * (1 - ease(0, .073, age)), supported, free)
  }
  respond(actor, hit, age, duration, amount, supported, free)
  actor.refit?.()
}
