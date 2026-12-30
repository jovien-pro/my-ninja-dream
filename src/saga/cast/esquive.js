import { Quaternion, Vector3 } from 'three'
import { clamp, mix, sin, step, TAU } from './moule.js'
import { sink } from '../melee/poses.js'

// The controller, including the wall sweep and invulnerability, stays on
// its real trajectory. Only the skeleton turns, about the moving pelvis.
// Lateral dodge: first foot pushes, second leg splits overhead, then both
// come under the body. Backward dodge: knees to chest, then feet out.
const axisX = new Vector3(1, 0, 0),
  axisZ = new Vector3(0, 0, 1)
const rotation = new Quaternion()
const to = (joint, amount, x, y, z) => {
  const r = joint.rotation
  r.set(mix(r.x, x, amount), mix(r.y, y, amount), mix(r.z, z, amount), r.order)
}

export function evasion(rig, stepper, style, armed, reduced) {
  const { waist, chest, skull, limbs } = rig
  const t = clamp(stepper.phase),
    { side, forward } = stepper
  const direction = side || Math.sign(style.yaw)
  const arch = sin(Math.PI * t)
  const w = step(0, 0.26, t) * (1 - step(0.74, 1, t))
  const light = 1 - style.mass
  // Long weapons, armour and slow stepping styles stay the right way up.
  // Change neither a two-hand grip nor the read of a defensive skill.
  if (reduced || armed || forward || style.mass >= 0.72) {
    const k = (reduced ? 0.46 : 1) * arch
    sink(rig, k * (forward ? 0.129 : 0.082), 0.025 * k, 0.094 * k, direction * 0.37 * k)
    chest.rotation.x -= k * (forward ? 0.55 : side ? 0.23 : -0.16)
    chest.rotation.z -= k * side * (0.25 + 0.22 * light)
    skull.rotation.x += k * (forward ? 0.51 : 0.16)
    skull.rotation.y -= direction * 0.31 * k
    if (!armed)
      for (const l of limbs) {
        const first = l.s === direction
        to(l.arm, k, first ? 0.8 : -1.06, 0, l.s * (first ? 0.4 : 0.78))
        to(l.hand, k, first ? 1.55 : 0.32, 0, -0.27 * l.s)
      }
    return
  }
  const across = !!side
  // Retain a little translation through the turn. Smoothstep for a full
  // rotation is too fast at the apex on a 30 Hz display.
  const path = t - (0.71 * sin(TAU * t)) / TAU
  const turn = TAU * path * (across ? -side : 1)
  const lift = arch * arch * (across ? 0.36 : 0.32)
  waist.position.y = mix(waist.position.y, 0.854 + lift + 0.043 * light, w)
  waist.position.x *= 1 - w
  to(waist, w, 0, across ? 0.13 * direction : 0, 0)
  waist.quaternion.premultiply(rotation.setFromAxisAngle(across ? axisZ : axisX, turn))
  to(chest, w, across ? -0.09 : -0.62, across ? -0.17 * direction : 0, 0)
  to(skull, w, across ? -0.08 : -0.29, 0, 0)
  for (const l of limbs) {
    const lead = l.s === direction
    if (across) {
      // The leading leg bends first, extends on the far side of the arc.
      const bend = step(0.15, 0.83, lead ? 1 - t : t)
      to(l.leg, w, 0.24 + 0.76 * bend, 0, l.s * (0.44 + 0.48 * light))
      to(l.shin, w, -0.33 - 1.11 * bend, 0, 0)
      to(l.arm, w, lead ? 0.19 : -0.23, 0, l.s * (lead ? 2.95 : 2.27))
      to(l.hand, w, 0.24, 0, -0.08 * l.s)
    } else {
      const tuck = step(0.13, 0.41, t) * (1 - step(0.57, 0.87, t))
      to(l.leg, w, 0.86 + 0.95 * tuck + 0.16 * l.s, 0, l.s * 0.17)
      to(l.shin, w, -0.91 - 1.28 * tuck, 0, 0)
      to(l.arm, w, 1.53 - 0.58 * tuck, 0, l.s * (0.76 - 0.55 * tuck))
      to(l.hand, w, 0.46 + 0.84 * tuck, 0, 0)
    }
    to(l.foot, w, -0.36, 0, 0)
    l.fist = mix(l.fist || 0, across ? 0 : 0.35, w)
  }
}
