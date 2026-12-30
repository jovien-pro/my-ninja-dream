import { V, clamp, sin, cos, TAU } from './geo.js'
import { armPose } from './shinobi.js'
import { hand } from './handSigns.js'
import { copyRig } from './doubles.js'

// The rig's neutral hand points down (-Y), with the palm facing inward.
// Keep the core above that palm as it rolls from facing up to facing out.
export function palmOrb(player, out, radius) {
  const { wrist, handFrame } = player.rig.limbs[1]
  const depth = 0.03 + radius / player.scale
  if (handFrame) out.set(0, 0.092, depth)
  else out.set(-depth, -0.092, 0)
  return wrist.localToWorld(out)
}

// This double belongs to one cast. It has no attack, timer or chakra
// of its own and never occupies a slot in the support formation.
export function formingClone(player, light, sim, burst, trace) {
  const { rig, scale } = player
  const { body, map } = copyRig(player.root)
  const waist = map.get(rig.waist),
    chest = map.get(rig.chest),
    skull = map.get(rig.skull)
  body.name = 'rasengan/clone'
  body.visible = true
  light.actors.add(body)
  const smoke = () => burst('clone', body.position.clone().add(V(0, 0.64 * scale, 0)), 0.68 * scale, 0.29)
  let appeared = false
  const place = (yaw, side, depth) => {
    body.position.copy(sim.p)
    body.position.x += scale * (cos(yaw) * side - sin(yaw) * depth)
    body.position.z -= scale * (sin(yaw) * side + cos(yaw) * depth)
    return sim.floor(body.position.x, body.position.z, 0.19)
  }
  // Against a side wall the helper can work from in front of the palm.
  const raised = (p) => p.clone().add(V(0, scale, 0))
  const front =
    place(player.root.rotation.y, 1.03, 0.42) > sim.p.y + 0.38 ||
    !!trace(raised(sim.p), raised(body.position))
  function shape(orb, f) {
    const yaw = player.root.rotation.y
    const turn = TAU * (1.35 * f + 0.58 * f * f)
    // Face across the attacker's right shoulder. Keep both elbows
    // outside the ball as the hands describe opposing circles.
    const floor = front ? place(yaw, 0.37, 1.02) : place(yaw, 1.03, 0.42)
    body.position.y += clamp(floor - sim.p.y, -0.095, 0.095)
    body.rotation.y = yaw + (front ? Math.PI : Math.PI * 0.5)
    waist.position.set(0, 0.913, 0)
    waist.rotation.set(0, 0, 0)
    chest.rotation.set(-0.2 - 0.042 * cos(turn), 0.057 * sin(turn), 0.046 * cos(turn))
    skull.rotation.set(-0.36, -0.04 * sin(turn), 0)
    const center = chest.worldToLocal(orb.clone())
    const reach = clamp(f * 3.8) * clamp((1 - f) * 8)
    for (const limb of rig.limbs) {
      const { s } = limb
      const wrist = map.get(limb.wrist)
      const arm = map.get(limb.arm)
      const forearm = map.get(limb.hand)
      const pos = V(
        s * (0.117 + 0.112 * f + 0.042 * cos(turn)),
        0.066 + s * (0.061 + 0.067 * f) * sin(turn),
        0.132 + 0.066 * f + s * 0.058 * cos(turn),
      )
      const normal = pos.clone().negate()
      pos.add(center).lerp(V(0.35 * s, 0.24, -0.24), 1 - reach)
      const target = hand(pos, V(-0.26 * s, s * 0.47 * cos(turn), -1), normal)
      if (limb.castFrame) target.q.multiply(limb.castFrame)
      const pose = armPose(arm, pos, V(0.83 * s, -0.77, 0.08), target.q)
      arm.quaternion.copy(pose[0])
      forearm.quaternion.copy(pose[1])
      wrist.quaternion.copy(pose[2])
      map.get(limb.leg).rotation.set(0.22 + 0.18 * s, 0, s * 0.14)
      map.get(limb.shin).rotation.set(-0.42, 0, 0)
      map.get(limb.foot).rotation.set(0.2 - 0.18 * s, 0, 0)
    }
    if (!appeared) smoke()
    appeared = true
  }
  return {
    shape,
    shift: (delta) => body.position.add(delta),
    remove(puff = false) {
      if (puff && appeared) smoke()
      body.removeFromParent()
    },
  }
}
