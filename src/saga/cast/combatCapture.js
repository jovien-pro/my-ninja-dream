// Adapted CMU Graphics Lab performances, see capture/SOURCES.md. All targets
// here are in metres in the actor frame. The root belongs to collision physics.
import { Euler, Quaternion, Vector3 } from 'three'
import { sample, blendPose } from '../../mocap.js'
import { bank } from '../../mocapData.js'
import { phaseOf, spinAt } from '../../strikeMotion.js'
import { clamp, mix, step } from './moule.js'

// The peak is an original BVH sample, not the midpoint of the clip. The
// folded chamber of the front kick is also the source of the knee strike.
const peaks = { cross: 240, drive: 1072, hook: 225, front: 372, round: 115, side: 342, low: 620 }
export function performanceFor(a, mass) {
  if (!a || a.air || a.dive || a.armed || a.launcher || a.assault || a.finish) return
  switch (a.action) {
    case 'punch':
      return a.run || a.rush || a.counter || mass > 0.69 ? 'drive' : 'cross'
    case 'back':
      return 'hook'
    case 'knee':
      return 'front'
    case 'lowkick':
      return 'low'
    case 'heel':
      return 'round'
    case 'kick':
      return mass > 0.66 ? 'side' : 'front'
  }
}

const V = () => new Vector3(),
  Q = () => new Quaternion()
const up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0),
  identity = Q()
const hips = Q(),
  ribs = Q(),
  head = Q(),
  inverse = Q(),
  spin = Q(),
  rotation = Q()
const angle = new Euler(0, 0, 0, 'YXZ')
const ankle = [V(), V()],
  sole = [Q(), Q()]
const start = V(),
  goal = V(),
  pole = V(),
  axis = V(),
  direction = V(),
  bend = V(),
  offset = V()

// Stable two-bone fit. Preserve the twist about the long axis of each
// segment, and soften the reach limit before the elbow or knee goes flat.
function fit(parent, upper, lower, end, delta, hint, amount) {
  const a = -lower.position.y,
    b = -end.position.y
  const soft = 0.016,
    limit = a + b - 0.001
  const length = Math.max(0.095, delta.length())
  const d = length < limit - soft ? length : limit - soft * Math.exp((limit - soft - length) / soft)
  axis.copy(delta).normalize()
  bend.copy(hint).addScaledVector(axis, -hint.dot(axis))
  if (bend.lengthSq() < 1e-8 || axis.lengthSq() < 0.9) return
  const along = (a * a + d * d - b * b) / (2 * d)
  bend.setLength(Math.sqrt(Math.max(0, a * a - along * along))).addScaledVector(axis, along)
  // Rotate the existing upper bone through the smaller angle, then resolve
  // the lower one in its new parent. No world matrix traversal is needed.
  inverse.copy(parent).invert()
  direction.copy(bend).normalize().applyQuaternion(inverse)
  offset.copy(down).applyQuaternion(upper.quaternion)
  rotation.setFromUnitVectors(offset, direction).multiply(upper.quaternion)
  upper.quaternion.slerp(rotation, amount)
  direction
    .copy(axis)
    .multiplyScalar(d)
    .sub(bend)
    .normalize()
    .applyQuaternion(inverse)
    .applyQuaternion(inverse.copy(rotation).invert())
  offset.copy(down).applyQuaternion(lower.quaternion)
  rotation.setFromUnitVectors(offset, direction).multiply(lower.quaternion)
  lower.quaternion.slerp(rotation, amount)
}

function planted(waist, l, i) {
  const { leg, shin, foot } = l
  ankle[i]
    .copy(foot.position)
    .applyQuaternion(shin.quaternion)
    .add(shin.position)
    .applyQuaternion(leg.quaternion)
    .add(leg.position)
    .applyQuaternion(waist.quaternion)
    .add(waist.position)
  sole[i].copy(waist.quaternion).multiply(leg.quaternion).multiply(shin.quaternion).multiply(foot.quaternion)
}
function support(waist, l, i) {
  const { leg, shin, foot } = l
  start.copy(leg.position).applyQuaternion(waist.quaternion).add(waist.position)
  goal.subVectors(ankle[i], start)
  pole.copy(shin.position).applyQuaternion(leg.quaternion).applyQuaternion(waist.quaternion)
  fit(waist.quaternion, leg, shin, foot, goal, pole, 1)
  foot.quaternion.copy(waist.quaternion).multiply(leg.quaternion).multiply(shin.quaternion).invert().multiply(sole[i])
}

// Check heel and toe at lift-off and return. Re-solve the knee, keeping
// the orientation of the sandal, rather than translating a foot bone.
function clearSole(waist, l, root, floor) {
  planted(waist, l, 1)
  const at = ankle[1],
    q = sole[1]
  if (at.y > 0.48) return
  let level = 0
  if (floor) {
    offset.copy(at).multiplyScalar(root.scale.x).applyQuaternion(root.quaternion).add(root.position)
    const y = floor(offset.x, offset.z, 0.34) - root.position.y
    if (Math.abs(y) < 0.26) level = y / root.scale.x
  }
  const bottom = Math.min(
    offset.set(0, -0.101, 0.054).applyQuaternion(q).y,
    offset.set(0, -0.101, -0.173).applyQuaternion(q).y,
  )
  if (at.y + bottom < level + 0.004) {
    at.y = level + 0.004 - bottom
    support(waist, l, 1)
  }
}

// Carry the measured vectors in the direction of the turn, including the
// instant a spinning heel passes through the opponent. Keep the unwrapped
// yaw in the animation clock so the join with the previous move is continuous.
function measured(track, lower, end) {
  pole.copy(track.upper).applyQuaternion(spin)
  goal.copy(track.lower).applyQuaternion(spin).multiplyScalar(-end.position.y).addScaledVector(pole, -lower.position.y)
}

export function combatCapture(rig, a, state, style) {
  const name = performanceFor(a, style.mass)
  if (!name) return
  const t = phaseOf(a)
  const charge = step(0, 1, a.tension || a.charge || 0)
  const hold = charge * step(0, 0.12, t) * (1 - step(0.17, 0.43, t))
  const amount = step(0, 0.248, t + 0.115 * hold) * (1 - step(0.64, 0.99, t))
  if (amount < 0.00001) return
  const knee = a.action === 'knee',
    low = name === 'low',
    hook = name === 'hook'
  const kicking = !hook && a.action !== 'punch'
  const peak = knee ? 365 : peaks[name]
  // Match contact at 45% of the move. Slow down locally around the peak
  // so even a short blow sampled at 30 Hz displays its full extension.
  const exit = 0.45 + Math.min(0.083, 0.022 / a.duration)
  const recovery = clamp((t - exit) / (1 - exit))
  function play(clip, peak) {
    const take = bank[clip]
    const before = (peak - take.first) / (take.last - take.first)
    const u =
      t < 0.45 ? (before * (t + 0.105 * hold)) / 0.45 : before + (1 - before) * recovery * (0.55 + 0.45 * recovery)
    return sample(clip, u)
  }
  const pose = play(name, peak)
  const lateral = name === 'side' ? 1 : name === 'front' && !knee ? charge : 0
  if (name === 'front' && lateral) blendPose(pose, play('side', peaks.side), lateral)
  const snap = step(kicking ? 0.24 : 0.19, 0.435, t) * (1 - step(exit, 0.724, t))
  const wind = step(0, 0.16, t) * (1 - step(0.16, 0.39, t))
  const { waist, chest, skull, limbs } = rig
  const root = waist.parent,
    scale = root.scale.x
  const target = state.rival
  const dy = target ? clamp((target.y - root.position.y) / scale, -0.25, 0.25) : 0
  const reach = target ? Math.hypot(target.x - root.position.x, target.z - root.position.z) / scale : 1.05
  const yaw = root.rotation.y
  const across = target
    ? clamp(
        ((target.x - root.position.x) * Math.cos(yaw) - (target.z - root.position.z) * Math.sin(yaw)) / scale,
        -0.108,
        0.108,
      )
    : 0
  const eye = clamp((state.rivalEye || 1.47) / scale, 1.3, 1.93)
  const spinError = a.turn ? (a.spin ?? spinAt(a)) - spinAt({ ...a, phase: 0.45 }) : 0
  const sweep = low && !a.turn && a.branch === 'sweep'
  const arc = sweep
    ? -1.05 * step(0.06, 0.27, t) * (1 - step(0.27, 0.45, t)) + 0.98 * step(0.45, 0.64, t) * (1 - step(0.64, 0.92, t))
    : 0
  spin.setFromAxisAngle(up, spinError || 0)
  planted(waist, limbs[0], 0)
  planted(waist, limbs[1], 1)

  // Reconstruct independent hip and shoulder lines. A long step is already
  // integrated by physics, so keep only the local weight transfer and rise.
  const side = hook ? -1 : 1
  const hipTurn = kicking ? 0.78 : 0.58
  hips.identity().slerp(pose.hips, hipTurn).premultiply(spin)
  ribs.copy(pose.chest)
  angle.setFromQuaternion(ribs, 'YXZ')
  if (knee) angle.x -= 0.39 * snap
  else if (hook) angle.x -= 0.35 * snap + 0.14 * wind
  else if (low) angle.x -= 0.36 * snap
  else if (!kicking) angle.x += 0.048 * snap
  angle.y += 0.21 * hold + 0.18 * arc + style.coil * 0.33 * side * wind
  angle.z += style.bank * 0.65 + (knee ? 0.18 : 0) * snap
  ribs.setFromEuler(angle).premultiply(spin)
  // The head marker includes the forward tilt of the capture helmet.
  // Keep the eye line on the target as the torso passes underneath it.
  angle.setFromQuaternion(pose.head, 'YXZ')
  angle.set(0.17 * angle.x + 0.045, 0.25 * angle.y, 0.5 * angle.z, 'YXZ')
  head.setFromEuler(angle).premultiply(spin)
  const rise = clamp(pose.root.y, -0.12, 0.24)
  waist.position.y +=
    amount * (clamp(rise * 0.36, -0.045, 0.055) - 0.046 * hold - 0.021 * wind - (low ? 0.06 : 0) * snap)
  waist.position.x += amount * (0.25 * pose.root.x + (kicking ? 0.045 : -side * 0.038) * snap)
  const lean = clamp(reach - 1.04, -0.09, 0.205)
  waist.position.z -= amount * (snap * ((knee ? 0.098 : kicking ? 0.039 : 0.078) + lean * 0.68) - 0.025 * wind)
  waist.quaternion.slerp(hips, amount)
  chest.quaternion.slerp(inverse.copy(hips).invert().multiply(ribs), amount)
  skull.quaternion.slerp(inverse.copy(ribs).invert().multiply(head), amount)

  // Lower a loaded hip, if necessary, before fitting the grounded leg.
  // Preserve the ankle targets (including the terrain and lifted rear heel).
  const count = kicking ? 1 : 2
  for (let i = 0; i < count; i++) {
    const l = limbs[i]
    start.copy(l.leg.position).applyQuaternion(waist.quaternion).add(waist.position)
    goal.subVectors(start, ankle[i])
    const length = -l.shin.position.y - l.foot.position.y - 0.004
    const excess = goal.y - Math.sqrt(Math.max(0.12, length * length - goal.x * goal.x - goal.z * goal.z))
    waist.position.y -= Math.min(0.13 * amount, Math.max(0, excess))
  }
  for (let i = 0; i < count; i++) support(waist, limbs[i], i)
  if (kicking) {
    const l = limbs[1],
      { leg, shin, foot } = l
    start.copy(leg.position).applyQuaternion(waist.quaternion).add(waist.position)
    measured(pose.legs[1], shin, foot)
    // The athlete begins with the kicking foot behind the hip. The avatar
    // can start on either lead. Raise the heel over the planted sole before
    // crossing the supporting leg, and guide the knee through the chamber.
    const chamber = (1 - step(0.19, 0.385, t)) * step(0, 0.16, t)
    goal.y += 0.116 * chamber
    goal.z -= 0.127 * chamber
    pole.lerp(direction.set(0.26, 0.26, -0.95).applyQuaternion(spin), 0.48 * chamber)
    if (a.turn) {
      // Guide the folded knee around the supporting leg through the
      // half-turn, before opening the lower leg towards the target.
      const lift = step(0.16, 0.27, t) * (1 - step(0.28, 0.44, t))
      pole.lerp(direction.set(0.78, 0.28, 0.42), 0.34 * lift)
      goal.lerp(direction.set(0.24, -0.24, -0.49).applyQuaternion(spin), 0.32 * lift)
    }
    if (knee) {
      // Fold the lower leg back instead of completing the source kick.
      pole.lerp(direction.set(0.025, 0.49, -0.87), snap).normalize()
      goal.lerp(direction.set(0.07, -0.12, -0.17), snap)
    } else {
      const height = low ? 0.44 : mix(Math.min(1.39, 0.81 * eye), 1.09, lateral)
      direction.set(0.018 + across, height + dy, -clamp(reach - 0.22, 0.68, 1.01)).sub(start)
      goal.lerp(direction, snap * 0.93)
      if (sweep) goal.applyAxisAngle(up, arc)
      pole.lerp(direction.set(sweep ? 0.75 : 0.22, 1, -0.38), 0.39 * snap)
    }
    fit(waist.quaternion, leg, shin, foot, goal, pole, amount)
    // Limit dorsiflexion on the folded leg. A side kick leads with the heel.
    const toe = knee ? -0.55 : mix(-0.32, 0.04, lateral)
    foot.quaternion.slerp(rotation.setFromAxisAngle(direction.set(1, 0, 0), toe), amount * 0.8)
    clearSole(waist, l, root, state.combatFloor)
  }
  for (let i = 0; i < 2; i++) {
    const l = limbs[i],
      { arm, hand, wrist, s } = l
    const striking = !kicking && side === s
    measured(pose.arms[i], hand, wrist)
    start.copy(arm.position).applyQuaternion(ribs).add(waist.position)
    if (striking) {
      // Measured recoil, bounded near-side target, no change to the hit box.
      direction
        .set(0.017 * s + across, clamp(eye * (hook ? 0.83 : 0.76) + dy, 1.04, 1.42), -clamp(reach - 0.255, 0.61, 1.04))
        .sub(start)
      goal.lerp(direction, snap)
      if (hook) goal.x -= 0.113 * wind
      pole.lerp(direction.set(s * (hook ? 0.97 : 0.42), hook ? -0.19 : -0.92, -0.18), 0.34 + 0.42 * snap)
    } else {
      // The trailing arm guards the cheek on a jab and counterbalances
      // the kicking leg. Keep each fighter's own hand height and width.
      const guard = style.guards[i]
      direction
        .set(s * (0.19 + 0.31 * Math.abs(guard.x)), 0.405 + 0.31 * guard.y, -0.268)
        .applyQuaternion(ribs)
        .sub(offset.copy(arm.position).applyQuaternion(ribs))
      goal.lerp(direction, kicking ? (i ? 0.52 : 0.16) : 0.72)
      pole.lerp(direction.set(0.48 * s, -1, 0.21), 0.55)
    }
    fit(ribs, arm, hand, wrist, goal, pole, amount * (striking ? 1 : 0.81))
    wrist.quaternion.slerp(l.handFrame || identity, amount * (striking ? 0.95 : 0.64))
    if (striking && a.kind !== 'palm') l.fist = mix(l.fist || 0, 1, amount)
  }
}
