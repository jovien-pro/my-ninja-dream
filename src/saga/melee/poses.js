import { Box3, Matrix4, Quaternion } from 'three'
import { V, clamp, mix, sin, cos, PI } from '../../geo.js'
import { ease } from '../../strikeMotion.js'

const up = V(0, 1, 0), level = new Quaternion()
const end = V(), sole = new Quaternion(), inverse = new Quaternion()

// Two-link leg from the hip to an ankle given in the space of the body's root.
export function reach(rig, limb, goal, flat, amount) {
  const { waist } = rig
  const { leg, shin, foot } = limb
  inverse.copy(waist.quaternion).invert()
  const yaw = leg.rotation.y
  end.copy(goal).sub(waist.position).applyQuaternion(inverse).sub(leg.position).applyAxisAngle(up, -yaw)
  const drop = Math.hypot(end.x, end.y)
  const a = -shin.position.y, b = -foot.position.y
  const length = clamp(end.length(), 0.112, a + b - 0.0008)
  const knee = -Math.acos(clamp((length * length - a * a - b * b) / (2 * a * b), -1, 1))
  const thigh = Math.atan2(-end.z, drop) - Math.atan2(b * sin(knee), a + b * cos(knee))
  leg.rotation.set(mix(leg.rotation.x, thigh, amount), yaw, mix(leg.rotation.z, Math.atan2(end.x, -end.y), amount), 'YZX')
  shin.rotation.x = mix(shin.rotation.x, knee, amount)
  sole.copy(leg.quaternion).multiply(shin.quaternion).invert().multiply(inverse).multiply(flat)
  foot.quaternion.slerp(sole, amount)
}
const ankle = V(), hold = []
// Lower the hips over the feet the animation has just planted. `wide` and `long`
// spread them, `turned` keeps them there while the hips look aside.
export function sink(rig, depth, wide = 0, long = 0, turned = 0, dx = 0, dz = 0) {
  const { waist, limbs } = rig
  for (const [i, { leg, shin, foot }] of limbs.entries()) {
    const kept = (hold[i] ??= { p: V(), q: new Quaternion() })
    ankle.copy(foot.position).applyQuaternion(shin.quaternion).add(shin.position).applyQuaternion(leg.quaternion).add(leg.position).applyQuaternion(waist.quaternion).add(waist.position)
    kept.p.copy(ankle)
    kept.q.copy(waist.quaternion).multiply(leg.quaternion).multiply(shin.quaternion).multiply(foot.quaternion)
  }
  waist.position.y -= depth
  waist.rotation.y += turned
  if (dx || dz) {
    // Let the knees absorb an oblique push. The sole targets were measured
    // before translating the pelvis. Check both hips first, even on a slope.
    waist.position.x += dx
    waist.position.z += dz
    for (const [i, { leg, shin, foot, s }] of limbs.entries()) {
      const hip = ankle.copy(leg.position).applyQuaternion(waist.quaternion)
      const target = hold[i].p, length = -shin.position.y - foot.position.y - .0008
      const x = target.x + s * wide - hip.x - waist.position.x
      const z = target.z + s * long - hip.z - waist.position.z
      const span = Math.sqrt(Math.max(0, length * length - x * x - z * z))
      waist.position.y = Math.min(waist.position.y, target.y - hip.y + span)
    }
  }
  for (const [i, limb] of limbs.entries()) {
    hold[i].p.x += limb.s * wide
    hold[i].p.z += limb.s * long
    reach(rig, limb, hold[i].p, hold[i].q, 1)
  }
}

// One knee on the ground, weight on the front foot, a hand on the thigh. The
// lungs keep working: a broken stance is a person out of breath, not a statue.
function kneel(actor, w, time, side = 1) {
  const { waist, chest, skull, limbs } = actor.rig
  const front = limbs.find((l) => l.s === side) || limbs[0]
  const rear = limbs.find((l) => l !== front)
  const a = -rear.shin.position.y, b = -rear.foot.position.y
  const pant = sin(time * 7.4)
  const hip = a * 0.99 + 0.062 + 0.006 * pant
  waist.position.y = mix(waist.position.y, hip, w)
  waist.position.x = mix(waist.position.x, 0.02 * side, w)
  waist.position.z = mix(waist.position.z, 0.05, w)
  waist.rotation.x = mix(waist.rotation.x, -0.08, w)
  waist.rotation.y = mix(waist.rotation.y, side * 0.16, w)
  waist.rotation.z = mix(waist.rotation.z, 0, w)
  reach(actor.rig, front, V(side * 0.15, 0.109, -0.3), level, w)
  rear.leg.rotation.set(mix(rear.leg.rotation.x, -0.1, w), mix(rear.leg.rotation.y, 0, w), mix(rear.leg.rotation.z, -side * 0.1, w), 'YZX')
  rear.shin.rotation.x = mix(rear.shin.rotation.x, -1.36 - 0.02 * (b / a), w)
  rear.foot.rotation.set(mix(rear.foot.rotation.x, -0.12, w), 0, 0)
  chest.rotation.x = mix(chest.rotation.x, -0.5 - 0.035 * pant, w)
  chest.rotation.y = mix(chest.rotation.y, -side * 0.12, w)
  chest.rotation.z = mix(chest.rotation.z, side * 0.05, w)
  skull.rotation.x = mix(skull.rotation.x, -0.3 + 0.05 * sin(time * 7.4 - 0.6), w)
  skull.rotation.y = mix(skull.rotation.y, 0, w)
  skull.rotation.z = mix(skull.rotation.z, -side * 0.12, w)
  if (!actor.drawn)
    for (const { s, arm, hand } of limbs) {
      const near = s === side
      arm.rotation.set(mix(arm.rotation.x, near ? 0.98 : 0.5, w), mix(arm.rotation.y, 0, w), mix(arm.rotation.z, s * (near ? 0.16 : 0.2), w))
      hand.rotation.x = mix(hand.rotation.x, near ? 0.62 : 0.2, w)
      hand.rotation.z = mix(hand.rotation.z, -s * 0.1, w)
    }
  else if (!limbs[1].handFrame) limbs[1].arm.rotation.x -= 0.12 * w
}

// ------------------------------------------------------------- eight schools
//
// How somebody stands between two blows says who they are before they strike. The
// shapes are made to be told apart from ten metres: high or low, wide or narrow,
// square or side on. Arms: forward, outward, elbow, inward turn of the forearm.
export const aim = (limb, k, x, z, elbow, turn = 0, y = 0) => {
  const { s, arm, hand } = limb
  arm.rotation.set(mix(arm.rotation.x, x, k), mix(arm.rotation.y, s * y, k), mix(arm.rotation.z, s * z, k))
  hand.rotation.set(mix(hand.rotation.x, elbow, k), mix(hand.rotation.y, 0, k), mix(hand.rotation.z, -s * turn, k))
}
export const palm = (limb, k) => {
  if (!limb.flex) return
  limb.flex[0] = Math.max(limb.flex[0], k)
  limb.flex[1] *= 1 - k
}
export const lean = (rig, k, x, y = 0, z = 0) => {
  rig.chest.rotation.x += x * k
  rig.chest.rotation.y += y * k
  rig.chest.rotation.z += z * k
}
export const look = (rig, k, x, y = 0, z = 0) => {
  rig.skull.rotation.x += x * k
  rig.skull.rotation.y += y * k
  rig.skull.rotation.z += z * k
}
const stances = {
  mur(rig, k, a, t) {
    sink(rig, 0.15 * k, 0.1 * k)
    lean(rig, k, -0.05 + 0.012 * sin(t * 1.7))
    for (const l of rig.limbs) aim(l, a, 0.82, 0.16, 1.5, 0.2)
  },
  duelliste(rig, k, a, t) {
    sink(rig, 0.05 * k, 0, 0.09 * k, -0.62 * k)
    lean(rig, k, 0.07)
    look(rig, k, -0.04, 0.58)
    for (const l of rig.limbs) l.s < 0 ? (aim(l, a, 0.98 + 0.03 * sin(t * 2.1), 0.1, 0.36), palm(l, a)) : aim(l, a, -0.42, 0.24, 0.92, 0.3)
  },
  fauve(rig, k, a, t) {
    const breath = sin(t * 4.6)
    sink(rig, (0.27 + 0.014 * breath) * k, 0.09 * k, 0.1 * k)
    lean(rig, k, -0.66 - 0.03 * breath)
    look(rig, k, 0.5)
    for (const l of rig.limbs) aim(l, a, 0.92 + 0.07 * l.s * sin(t * 2.3), 0.46, 0.5), palm(l, 0.6 * a)
  },
  vent(rig, k, a, t) {
    const bounce = Math.abs(sin(t * 5.4))
    sink(rig, (0.1 - 0.065 * bounce) * k, -0.03 * k, 0.06 * k)
    lean(rig, k, -0.16, 0.1 * sin(t * 2.7))
    look(rig, k, 0.1)
    for (const l of rig.limbs) aim(l, a, (l.s < 0 ? 1.08 : 0.2) + 0.1 * bounce, 0.26, l.s < 0 ? 1.02 : 1.36, 0.14)
  },
  brute(rig, k, a, t) {
    const sway = sin(t * 1.5)
    sink(rig, 0.1 * k, 0.15 * k)
    lean(rig, k, -0.32, 0.06 * sway, 0.05 * sway)
    look(rig, k, 0.2)
    for (const l of rig.limbs) aim(l, a, 0.28 + 0.05 * sway * l.s, 0.6, 0.72, 0.1)
  },
  tisseur(rig, k, a, t) {
    lean(rig, k, 0.1)
    look(rig, k, -0.12)
    for (const l of rig.limbs) aim(l, a, 0.5 + 0.05 * sin(t * 3.1 + l.s), 0.78, 0.62 + 0.09 * sin(t * 4.3 + 2 * l.s), -0.2), palm(l, a)
  },
  ruse(rig, k, a, t) {
    sink(rig, 0.07 * k, 0, 0.08 * k, 0.2 * k)
    lean(rig, k, -0.2, 0, 0.14 + 0.02 * sin(t * 1.9))
    look(rig, k, 0.12, -0.18, -0.3)
    for (const l of rig.limbs) l.s < 0 ? aim(l, a, 0.12, 0.13, 0.24) : aim(l, a, -0.5, 0.18, 0.86, 0.5)
  },
  maitre(rig, k, a) {
    lean(rig, k, 0.05)
    for (const l of rig.limbs) l.s < 0 ? (aim(l, a, 1.12, 0.06, 0.5, 0.1), palm(l, a)) : aim(l, a, -0.46, 0.2, 1.02, 0.5)
  },
}
// The same people past the turning point: another silhouette, not a detail.
const seconds = {
  // The arms that covered everything hang open, the chest comes first.
  mur(rig, k, a, t) {
    const heave = sin(t * 3.4)
    sink(rig, 0.12 * k, 0.12 * k, 0.1 * k)
    lean(rig, k, -0.3 + 0.03 * heave)
    look(rig, k, 0.24)
    for (const l of rig.limbs) aim(l, a, -0.34 + 0.04 * heave, 0.5, 0.5, 0.2)
  },
  // Turned the other way, the other hand in front, closed this time.
  duelliste(rig, k, a, t) {
    sink(rig, 0.14 * k, 0, -0.14 * k, 0.66 * k)
    lean(rig, k, -0.1)
    look(rig, k, 0.06, -0.62)
    for (const l of rig.limbs) l.s > 0 ? aim(l, a, 1.12 + 0.03 * sin(t * 2.6), 0.08, 0.7, 0.2) : aim(l, a, 0.5, 0.2, 1.5, 0.5)
  },
  // Almost on the ground, one hand on the wound.
  fauve(rig, k, a, t) {
    const breath = sin(t * 7)
    sink(rig, (0.38 + 0.018 * breath) * k, 0.12 * k, 0.14 * k)
    lean(rig, k, -0.86 - 0.04 * breath, 0, 0.14)
    look(rig, k, 0.7, 0, -0.1)
    for (const l of rig.limbs) l.s < 0 ? (aim(l, a, 1.25, 0.34, 0.24), palm(l, a)) : aim(l, a, 0.5, 0.02, 1.7, 0.95)
  },
  // The bouncing has stopped: heels down, both fists at the same height.
  vent(rig, k, a, t) {
    sink(rig, 0.17 * k, 0.1 * k, 0.04 * k)
    lean(rig, k, -0.06 + 0.012 * sin(t * 2.2))
    for (const l of rig.limbs) aim(l, a, l.s < 0 ? 1.28 : 0.86, 0.14, l.s < 0 ? 0.74 : 1.42, 0.24)
  },
  // Breathing with the whole back, fists close to the ground.
  brute(rig, k, a, t) {
    const heave = sin(t * 5.2)
    sink(rig, (0.2 + 0.02 * heave) * k, 0.2 * k, 0.06 * k)
    lean(rig, k, -0.62 - 0.05 * heave)
    look(rig, k, 0.52)
    for (const l of rig.limbs) aim(l, a, 0.52 + 0.05 * heave, 0.72, 0.34, 0.1)
  },
  // The hands that kept everybody away are fists now, tight against the body.
  tisseur(rig, k, a, t) {
    sink(rig, 0.13 * k, 0.05 * k, 0.08 * k, -0.24 * k)
    lean(rig, k, -0.22 + 0.014 * sin(t * 3))
    look(rig, k, 0.12, 0.22)
    for (const l of rig.limbs) aim(l, a, l.s < 0 ? 0.9 : 0.66, 0.06, 1.86, 0.3)
  },
  // Upright at last, the hands down: they have stopped pretending.
  ruse(rig, k, a, t) {
    lean(rig, k, 0.1)
    look(rig, k, -0.1, 0, 0.05 * sin(t * 1.3))
    for (const l of rig.limbs) aim(l, a, -0.12, 0.3, 0.16)
  },
}
export function stance(actor, id, k, arms, time, second = 0) {
  if (!actor?.rig || actor.beast || !stances[id]) return
  const other = second > 0.01 && seconds[id]
  if (!other || second < 0.99) stances[id](actor.rig, other ? k * (1 - second) : k, arms * (other ? 1 - second : 1), time)
  if (other) other(actor.rig, k * second, arms * second, time)
  actor.refit?.()
}

// The gesture of each school. `age` counts from the beginning of its stage, `k` is
// what is left of it once the blow is announced: the body comes back, it never jumps.
const gestures = {
  mur(rig, { age, load, time, k: left = 1 }, bare) {
    const k = ease(0, 0.32, age) * left, push = 0.02 * load * sin(time * 31)
    sink(rig, 0.27 * k, 0.15 * k)
    lean(rig, k, -0.2 + push)
    look(rig, k, 0.1)
    if (bare) for (const l of rig.limbs) aim(l, k, 1.18, -0.06, 1.72, 0.34)
  },
  duelliste(rig, { age, time, k: left = 1 }, bare) {
    const k = ease(0, 0.34, age) * left, call = Math.max(0, sin(time * 8)) ** 2 * ease(0.3, 0.5, age)
    sink(rig, 0.07 * k, 0, 0.16 * k, -0.96 * k)
    lean(rig, k, 0.12)
    look(rig, k, -0.06, 0.88)
    for (const l of rig.limbs)
      if (l.s < 0) aim(l, k, 1.42, 0.12, 0.14 + 0.85 * call), palm(l, k * (1 - 0.7 * call))
      else if (bare) aim(l, k, -0.12, 0.2, 0.12)
  },
  fauve(rig, { age, stage, time, k: left = 1 }, bare) {
    const run = stage === 'run', k = (run ? 1 : ease(0.1, 0.44, age)) * left, beat = run ? sin(time * 19) : 0
    // With something long in the hands, the back stays higher: nothing scrapes the ground.
    const low = bare ? 1 : 0.6
    sink(rig, (run ? 0.36 + 0.06 * beat : 0.5) * k * low, 0.1 * k, 0.12 * k)
    lean(rig, k * low, run ? -1.02 - 0.12 * beat : -1.16)
    look(rig, k * low, run ? 0.82 : 0.96)
    if (bare) for (const l of rig.limbs) aim(l, k, (run ? 1.28 + 0.62 * beat : 1.32), 0.24, run ? 0.42 : 0.1), palm(l, k)
  },
  vent(rig, { age, stage, k: left = 1 }, bare) {
    const set = stage === 'set', k = (set ? ease(0, 0.26, age) : 1) * left
    sink(rig, (set ? 0.33 : 0.17) * k, 0, (set ? 0.24 : 0.05) * k)
    lean(rig, k, set ? -0.62 : -0.5)
    look(rig, k, 0.44)
    if (bare) for (const l of rig.limbs) aim(l, k, -1.12, 0.34, 0.12)
  },
  brute(rig, { age, time, k: left = 1 }, bare) {
    const k = ease(0, 0.24, age) * left, strain = 0.014 * sin(time * 41) * k
    sink(rig, 0.42 * k, 0.15 * k, 0.17 * k)
    lean(rig, k, -0.6 + strain, -0.62)
    look(rig, k, 0.56, 0.58)
    for (const l of rig.limbs)
      if (l.s < 0) bare && (aim(l, k, 1.24, 0.3, 0.34), palm(l, k))
      else if (bare) aim(l, k, -1.06 + strain, 0.4, 1.12, 0.2)
  },
  tisseur(rig, { age, time, k: left = 1 }, bare) {
    const k = ease(0.06, 0.3, age) * left, pull = ease(0.7, 0.95, age)
    lean(rig, k, 0.18 + 0.06 * pull)
    if (bare) for (const l of rig.limbs) aim(l, k, 0.62 - 0.5 * pull, 1.42, 0.12 + 0.3 * pull + 0.05 * sin(time * 17 + l.s)), palm(l, k)
  },
  ruse(rig, { age, time, k: left = 1 }, bare) {
    const k = ease(0, 0.26, age) * left, pant = sin(time * 9)
    sink(rig, (0.3 + 0.012 * pant) * k, 0, 0.2 * k, 0.3 * k)
    lean(rig, k, -0.5 - 0.035 * pant, 0, 0.2)
    // The eyes are not those of somebody who has had enough.
    look(rig, k, 0.42, -0.26, -0.16)
    for (const l of rig.limbs)
      if (l.s < 0) aim(l, k, 0.42, 0.04, 1.42, 0.86)
      else if (bare) aim(l, k, -0.62, 0.22, 0.5, 0.3)
  },
  charge(rig, { age, stage, time, k: left = 1 }, bare) {
    // Arms thrown apart first: there is no guard any more. Then one shoulder in front.
    const run = stage !== 'set', k = left, out = run ? 0 : ease(0, 0.2, age) * (1 - ease(0.42, 0.7, age)), low = run ? 1 : ease(0.42, 0.74, age), beat = run ? sin(time * 17) : 0
    sink(rig, (0.08 * out + (0.24 + 0.03 * beat) * low) * k, 0.12 * k, 0.1 * low * k, 0.62 * low * k)
    lean(rig, k, 0.2 * out - 0.7 * low)
    look(rig, k, -0.2 * out + 0.5 * low, -0.56 * low)
    if (bare) for (const l of rig.limbs) l.s < 0 ? aim(l, k, 0.1 - 0.4 * out + 0.7 * low, 1.3 * out + 0.12 * low, 0.2 * out + 1.9 * low, 0.8 * low) : aim(l, k, -0.4 * out - 0.7 * low, 1.3 * out + 0.2 * low, 0.2 + 0.4 * low)
  },
  trait(rig, { age, time, k: left = 1 }, bare) {
    const k = ease(0.3, 0.7, age) * left, still = 0.006 * sin(time * 3)
    sink(rig, (0.36 + still) * k, 0, 0.3 * k, -0.5 * k)
    lean(rig, k, -0.62)
    look(rig, k, 0.5, 0.42)
    if (bare) for (const l of rig.limbs) l.s < 0 ? (aim(l, k, 0.5, 0.05, 0.9, 0.9), palm(l, k)) : aim(l, k, -0.66, 0.16, 1.2, 0.4)
  },
  guet(rig, { age, time, k: left = 1 }, bare) {
    const k = ease(0, 0.3, age) * left, beat = sin(time * 14), low = bare ? 1 : 0.6
    sink(rig, (0.42 + 0.05 * beat) * k * low, 0.12 * k, 0.12 * k)
    lean(rig, k * low, -1.04 - 0.08 * beat)
    look(rig, k * low, 0.86)
    if (bare) for (const l of rig.limbs) aim(l, k, 1.3 + 0.4 * beat * l.s, 0.3, 0.3), palm(l, k)
  },
  rafale(rig, { age, time, k: left = 1 }, bare) {
    const k = ease(0.05, 0.4, age) * left, sway = sin(time * 2.4)
    // The heron: one knee as high as the belt, the hands wide for balance.
    const l = rig.limbs.find((x) => x.s > 0)
    l.leg.rotation.x = mix(l.leg.rotation.x, 1.5, k)
    l.shin.rotation.x = mix(l.shin.rotation.x, -1.75, k)
    lean(rig, k, 0.08, 0, 0.03 * sway)
    if (bare) for (const m of rig.limbs) aim(m, k, 0.7, 1.12 + 0.05 * sway * m.s, 0.7, -0.2), palm(m, k)
  },
  etreinte(rig, { age, time, k: left = 1 }, bare) {
    const k = ease(0, 0.34, age) * left, roar = ease(0.1, 0.3, age) * (1 - ease(0.5, 0.75, age)), shake = 0.014 * sin(time * 40) * roar
    sink(rig, 0.1 * k, 0.14 * k)
    lean(rig, k, 0.26 * roar - 0.34 * (1 - roar) + shake)
    look(rig, k, -0.36 * roar + 0.26 * (1 - roar))
    if (bare) for (const l of rig.limbs) aim(l, k, 0.9 + shake, 1.32 - 0.2 * (1 - roar), 0.5), palm(l, k)
  },
  sceau(rig, { age, time, k: left = 1 }, bare) {
    const k = ease(0.05, 0.36, age) * left, tight = 0.02 * sin(time * 30) * ease(0.5, 0.9, age)
    sink(rig, 0.16 * k, 0.1 * k)
    lean(rig, k, -0.14)
    look(rig, k, 0.22)
    if (bare) for (const l of rig.limbs) aim(l, k, 0.96 + tight, -0.14, 1.5, 0.72), palm(l, k)
  },
  dos(rig, { age, stage, k: left = 1 }, bare) {
    const k = (stage === 'set' ? ease(0.05, 0.3, age) : 0) * left
    lean(rig, k, 0.06)
    look(rig, k, 0.1, 0, -0.16)
    for (const l of rig.limbs) if (l.s < 0) aim(l, k, 1.16, -0.1, 1.9, 0.4)
      else if (bare) aim(l, k, -0.3, 0.16, 0.3)
  },
  maitre(rig, { age, k: left = 1 }, bare) {
    const bow = ease(0, 0.24, age) * (1 - ease(0.32, 0.6, age)) * left, k = ease(0.34, 0.66, age) * left
    lean(rig, left, -0.62 * bow + 0.06 * k)
    look(rig, left, -0.2 * bow)
    for (const l of rig.limbs)
      if (l.s < 0) aim(l, Math.max(k, bow), 1.02 + 0.5 * k, -0.02, 1.02 - 0.94 * k, 0.5 * (1 - k)), palm(l, k)
      else if (bare) aim(l, Math.max(k, bow), -0.5, 0.22, 1.1, 0.5)
  },
}
export function gesture(actor, id, state) {
  if (!actor?.rig || actor.beast || !gestures[id]) return
  gestures[id](actor.rig, state, !actor.drawn)
  actor.refit?.()
}

function rooted(actor, w, pull = 0) {
  const { chest, skull, limbs } = actor.rig
  sink(actor.rig, (0.42 - pull) * w, 0.17 * w)
  chest.rotation.x = mix(chest.rotation.x, -1.06 + pull, w)
  chest.rotation.y = mix(chest.rotation.y, 0, w)
  skull.rotation.x = mix(skull.rotation.x, 0.3, w)
  if (!actor.drawn) for (const l of limbs) aim(l, w, 1.16 - pull, 0.02, 0.1 + 2 * pull)
}
// Above everybody's head, bent backwards around a fist, the other hand on the target.
// Then all of it comes down at once, and stays in the ground.
export function plunge(actor, phase) {
  if (!actor?.rig || actor.beast) return
  const { rig } = actor, up = ease(0, 0.05, phase) * (1 - ease(0.26, 0.42, phase)), down = ease(0.36, 0.46, phase)
  if (up) {
    lean(rig, up, 0.42, -0.5)
    look(rig, up, -0.5, 0.42)
    for (const l of rig.limbs) {
      l.leg.rotation.x = mix(l.leg.rotation.x, l.s < 0 ? 1.24 : 0.2, up)
      l.shin.rotation.x = mix(l.shin.rotation.x, l.s < 0 ? -1.7 : -1.5, up)
      if (actor.drawn) continue
      if (l.s < 0) aim(l, up, 1.5, 0.1, 0.2), palm(l, up)
      else aim(l, up, 2.7, 0.34, 1.5, 0.3)
    }
  }
  if (down) rooted(actor, down)
  actor.refit?.()
}

// One pass over a body that has just been animated, like impactPose. Everything
// is written in channels the animation rebuilds on the next frame.
export function bodyPose(actor, { stuck = false, kneel: fallen = null, spent = 0, rising = 0, tell = 0, time = 0, side = 1 }) {
  if (!actor?.rig) return
  const { waist, chest, skull, limbs } = actor.rig
  if (actor.beast) {
    // Animals drop their chest and hang their head. Their paws stay planted.
    const w = fallen !== null ? ease(0, 0.12, fallen) * (1 - ease(0.88, 1, fallen)) : 0.4 * ease(0, 0.3, spent)
    if (w && skull) {
      skull.rotation.x -= 0.42 * w + 0.06 * w * sin(time * 7)
      waist.rotation.x -= 0.05 * w
    }
    return
  }
  let touched = false
  if (fallen !== null) {
    const w = ease(0, 0.1, fallen) * (1 - ease(0.86, 1, fallen))
    if (w) kneel(actor, w, time, side)
    touched = w > 0
  } else if (tell > 0) {
    // The whole body loads a dangerous blow, not only the arm.
    const w = ease(0, 0.55, tell)
    sink(actor.rig, 0.115 * w)
    chest.rotation.x -= 0.12 * w
    chest.rotation.y -= 0.16 * w
    skull.rotation.y += 0.14 * w
    touched = true
  } else if (spent > 0 && stuck) {
    // The fists went into the ground with everything they had: they pull, in vain.
    const w = ease(0, 0.2, spent), pull = Math.max(0, sin(time * 9)) * 0.05
    rooted(actor, w, pull)
    touched = true
  } else if (spent > 0) {
    const w = ease(0, 0.25, spent)
    sink(actor.rig, 0.045 * w)
    chest.rotation.x -= (0.2 + 0.03 * sin(time * 8.2)) * w
    skull.rotation.x -= 0.1 * w
    if (!actor.drawn)
      for (const { arm, hand, s } of limbs) {
        arm.rotation.x = mix(arm.rotation.x, 0.24, 0.72 * w)
        arm.rotation.z = mix(arm.rotation.z, s * 0.18, 0.72 * w)
        hand.rotation.x = mix(hand.rotation.x, 0.34, 0.72 * w)
      }
    touched = true
  }
  if (rising > 0) {
    const w = sin(PI * clamp(rising)) ** 0.7
    sink(actor.rig, 0.06 * w)
    chest.rotation.x += 0.26 * w
    skull.rotation.x += 0.16 * w
    if (!actor.drawn)
      for (const { arm, hand, s } of limbs) {
        arm.rotation.x = mix(arm.rotation.x, -0.34, w)
        arm.rotation.z = mix(arm.rotation.z, s * 0.82, w)
        hand.rotation.x = mix(hand.rotation.x, 0.5, w)
      }
    touched = true
  }
  if (touched) actor.refit?.()
}

// The shoulder that goes first: the plate on the left turned to the blow, the fist
// closed on the chest, the other arm thrown back. `load` crouches before the run,
// `lead` is the run and the contact, `plant` drives the legs into the ground, and
// `shock` runs back through the body from the plate.
export function barge(actor, { load = 0, lead = 0, plant = 0, shock = 0 }) {
  const { waist, chest, skull, limbs } = actor.rig
  const near = limbs.find((l) => l.s < 0) || limbs[0], far = limbs.find((l) => l !== near)
  if (plant) {
    waist.position.y -= 0.2 * plant
    waist.rotation.x = mix(waist.rotation.x, -0.1, plant)
    waist.rotation.y = mix(waist.rotation.y, -0.72, plant)
    waist.rotation.z = mix(waist.rotation.z, 0, plant)
    reach(actor.rig, near, V(-0.02, 0.109, -0.5), level, plant)
    reach(actor.rig, far, V(0.1, 0.13, 0.56), level, plant)
  }
  if (load) sink(actor.rig, 0.19 * load)
  chest.rotation.x -= 0.24 * load
  chest.rotation.y += 0.42 * load
  chest.rotation.x = mix(chest.rotation.x, -0.46 + 0.34 * shock, lead)
  chest.rotation.y = mix(chest.rotation.y, -1.02 + 0.22 * plant + 0.3 * shock, lead)
  chest.rotation.z = mix(chest.rotation.z, 0.3, lead)
  // The eyes never leave the one they are about to meet.
  skull.rotation.x = mix(skull.rotation.x, 0.2 - 0.22 * shock, lead)
  skull.rotation.y = mix(skull.rotation.y - 0.36 * load, 0.86 + 0.4 * plant, lead)
  skull.rotation.z = mix(skull.rotation.z, -0.12, lead)
  const w = Math.max(lead, 0.6 * load)
  near.arm.rotation.set(mix(near.arm.rotation.x, 0.5, w), mix(near.arm.rotation.y, -1.05, w), mix(near.arm.rotation.z, -0.1, w))
  near.hand.rotation.set(mix(near.hand.rotation.x, 2.3, w), mix(near.hand.rotation.y, 0, w), mix(near.hand.rotation.z, 0, w))
  far.arm.rotation.set(mix(far.arm.rotation.x, -0.95, w), mix(far.arm.rotation.y, 0, w), mix(far.arm.rotation.z, 0.42, w))
  far.hand.rotation.set(mix(far.hand.rotation.x, 1.15, w), mix(far.hand.rotation.y, 0, w), mix(far.hand.rotation.z, 0, w))
  for (const l of limbs) if (l.flex) l.flex[3] = Math.max(l.flex[3], w)
  actor.refit?.()
}

// In the air, somebody who expects to be followed gathers themselves: knees to the
// chest, chin down. `spin` turns the whole body backwards around the hips.
const over = new Quaternion()
export function tuck(actor, k, spin = 0) {
  if (!actor?.rig || !(k > 0 || spin)) return
  const { waist, chest, skull, limbs } = actor.rig
  if (actor.beast) {
    waist.rotation.x += spin
    return
  }
  const to = (joint, x, y, z) => joint.rotation.set(mix(joint.rotation.x, x, k), mix(joint.rotation.y, y, k), mix(joint.rotation.z, z, k), joint.rotation.order)
  to(chest, -0.72, 0, 0)
  to(skull, -0.18, 0, 0)
  for (const { s, arm, hand, leg, shin, foot } of limbs) {
    to(leg, 1.84 - 0.12 * s, 0, s * 0.1)
    to(shin, -2.18, 0, 0)
    to(foot, -0.5, 0, 0)
    if (actor.drawn) continue
    to(arm, 1.02, 0, -s * 0.05)
    to(hand, 0.98, 0, -s * 0.42)
  }
  if (spin) waist.quaternion.premultiply(over.setFromAxisAngle(right, spin))
  actor.refit?.()
}

// Beaten: flat on the back, one knee up, arms open. The hips themselves tip over, so
// that the back, the head and the legs all rest on the ground. `k` runs from the fall
// (0) to the end (1). Hair and cloth fold against the ground, a weapon is let go.
const grip = V(), away = V(), side_ = V(), span = V(), frame = new Matrix4(), within = new Matrix4(), turnTo = new Quaternion(), rackTurn = new Quaternion(), box = new Box3()
// The long way and the thin way of a weapon, in its own space, measured once.
function shapeOf(tool) {
  if (tool.userData.shape) return tool.userData.shape
  tool.updateWorldMatrix(true, true)
  frame.copy(tool.matrixWorld).invert()
  box.makeEmpty()
  tool.traverse((m) => {
    if (!m.isMesh || !m.geometry.attributes.position) return
    m.geometry.computeBoundingBox()
    box.union(m.geometry.boundingBox.clone().applyMatrix4(within.multiplyMatrices(frame, m.matrixWorld)))
  })
  box.getSize(span)
  const sizes = span.toArray(), long = sizes.indexOf(Math.max(...sizes)), thin = sizes.indexOf(Math.min(...sizes))
  const ahead = Math.abs(box.max.getComponent(long)) >= Math.abs(box.min.getComponent(long)) ? 1 : -1
  return (tool.userData.shape = { long, thin, ahead, low: -box.min.getComponent(thin) })
}
function letGo(actor, tool, hand, k, s) {
  if (!tool?.userRest || !tool.parent) return
  const { long, thin, ahead, low } = shapeOf(tool)
  if (long === thin) return
  const axes = [V(), V(), V()], other = 3 - long - thin
  // Beside the open hand, the point turned away from the body and toward the feet.
  hand.getWorldPosition(grip)
  away.set(s * 0.72, 0, -0.69).transformDirection(actor.root.matrixWorld).setY(0).normalize()
  axes[long].copy(away).multiplyScalar(ahead)
  axes[thin].set(0, 1, 0)
  side_.crossVectors(axes[(other + 1) % 3], axes[(other + 2) % 3])
  axes[other].copy(side_)
  turnTo.setFromRotationMatrix(frame.makeBasis(...axes))
  grip.addScaledVector(away, 0.1).setY(actor.root.getWorldPosition(under).y + low + 0.012)
  tool.parent.worldToLocal(grip)
  tool.parent.getWorldQuaternion(rackTurn).invert()
  tool.position.lerp(grip, k)
  tool.quaternion.slerp(rackTurn.multiply(turnTo), k)
}
// Bring back above the ground what the lying body would push under it.
function press(mesh, base, normal) {
  const p = mesh.geometry.attributes.position, a = p.array
  for (let i = 0; i < a.length; i += 3) {
    const h = base + a[i] * normal.x + a[i + 1] * normal.y + a[i + 2] * normal.z
    if (h >= 0.05) continue
    const lift = 0.008 + 0.042 * Math.exp((h - 0.05) / 0.09) - h
    if (lift <= 0) continue
    a[i] += normal.x * lift
    a[i + 1] += normal.y * lift
    a[i + 2] += normal.z * lift
  }
  p.needsUpdate = true
  mesh.userData.floorContact = true
}
const flat = new Quaternion(), tilt = new Quaternion(), under = V()
const right = V(1, 0, 0)
export function lie(actor, k, side = 1) {
  if (!actor?.rig || actor.beast || !(k > 0)) return
  const { waist, chest, skull, limbs } = actor.rig
  // A gourd on the back already carries whoever wears it.
  if (chest.children.some((m) => m.userData.gourd)) return
  const turned = (joint, x, y, z) => {
    joint.rotation.set(mix(joint.rotation.x, x, k), mix(joint.rotation.y, y, k), mix(joint.rotation.z, z, k), joint.rotation.order)
  }
  turned(chest, 0.03, side * 0.05, side * 0.04)
  turned(skull, 0.02, side * 0.42, 0)
  for (const { s, arm, hand, leg, shin, foot } of limbs) {
    const front = s === side
    turned(leg, front ? 0.62 : 0.03, 0, s * (front ? 0.16 : 0.2))
    turned(shin, front ? -1.16 : -0.06, 0, 0)
    turned(foot, front ? -0.5 : -0.62, 0, 0)
    turned(arm, front ? 0.05 : 0.02, s * 0.07, s * (front ? 1.12 : 0.62))
    turned(hand, front ? 0.3 : 0.18, 0, -s * 0.07)
  }
  flat.setFromAxisAngle(right, PI / 2 - 0.02)
  // Height of the hips for which the back touches the ground, lying down.
  tilt.copy(flat).multiply(chest.quaternion)
  under.copy(up).applyQuaternion(tilt.invert())
  let low = -0.09
  for (const mesh of chest.children) {
    const p = mesh.geometry?.attributes.position
    if (!p || mesh.userData.drape || !mesh.visible) continue
    for (let i = 0; i < p.count; i += 3) low = Math.min(low, p.getX(i) * under.x + p.getY(i) * under.y + p.getZ(i) * under.z)
  }
  waist.quaternion.slerp(flat, k)
  waist.position.y = mix(waist.position.y, Math.min(-low, 0.3) + 0.004, k)
  tilt.copy(waist.quaternion).multiply(chest.quaternion)
  under.copy(up).applyQuaternion(tilt.invert())
  for (const mesh of chest.children) if (mesh.userData.drape) press(mesh, waist.position.y, under)
  // The same plane, in the space of the head.
  let base = waist.position.y + under.dot(skull.position)
  under.applyQuaternion(turnTo.copy(skull.quaternion).invert()).multiply(skull.scale)
  base /= under.length()
  under.normalize()
  for (const mesh of skull.children) if (mesh.userData.hairPins) press(mesh, base, under)
  actor.refit?.()
  if (!actor.drawn) return
  actor.root.updateWorldMatrix(true, true)
  letGo(actor, actor.blade, limbs[1].wrist ?? limbs[1].hand, k, limbs[1].s)
  letGo(actor, actor.offhand, limbs[0].wrist ?? limbs[0].hand, k, limbs[0].s)
}

// The player leaving the ground under a sweep or a throw: on the back, a hand
// down, up again. age runs from 0 to 1 over the time they cannot act.
export const tumble = (age) => ({ kind: 'ground', age: 0.05 + 0.6 * age, weight: ease(0, 0.12, age) * (1 - ease(0.8, 1, age)), side: 1 })
