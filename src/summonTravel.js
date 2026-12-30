import { sin, cos, clamp, mix, TAU, group } from './geo.js'
import { attackFor } from './beastMotion.js'

// Bodies without a planted walking gait. Slugs glide on a rippling
// foot, snakes undulate over a ground coil, the beetle remains airborne.
// A contact anchor keeps spells and ground effects at the right altitude.
const paths = {
  gyuki: [3.073, 0.097, 0.083, 0.073, 1.366],
  manda: [3.804, 0.195, 0.213, 0.049, 1.56],
  aoda: [3.318, 0.177, 0.169, 0.034, 1.33],
  hakuja: [2.774, 0.123, 0.119, 0.047, 1.09],
  chomei: [3.997, 0.113, 0.191, 0.139, 1.72],
  katsuyu: [2.316, 0.064, 0.043, 0.104, 0.83],
  saiken: [3.151, 0.095, 0.073, 0.141, 1.104],
}
export function glideBeast(root, avatar, person) {
  const size = person.beast,
    key = person.character
  const [rate, sway, lean, bounce, factor] = paths[key]
  const beetle = key === 'chomei'
  const torso = avatar.root.children[0]
  const point = group(torso, 0, size.eye * 0.91, size.z * 1.17)
  const contact = group(root)
  const rig = { chest: torso, waist: avatar.root, limbs: [{ wrist: point }, { wrist: point }] }
  let yaw, phase, pace, air, flinch, guard, recoil, releaseTime, grounded
  function reset(angle = 0) {
    yaw = root.rotation.y = angle
    root.visible = true
    phase = pace = air = flinch = guard = recoil = releaseTime = 0
    grounded = true
    torso.position.set(0, 0, 0)
    torso.rotation.set(0, 0, 0)
    avatar.root.rotation.set(0, 0, 0)
  }
  reset()
  function animate(t, dt, state, cast, angle, floor, portrait, release) {
    const target = release?.yaw ?? state.facing ?? angle
    const bank = Math.atan2(sin(target - yaw), cos(target - yaw))
    yaw += bank * (1 - Math.exp(-dt * (release ? 32 : 17)))
    root.rotation.y = yaw + (release?.spin || 0)
    const scale = Math.max(0.001, root.scale.x)
    const move = clamp((state.velocity || 0) / 4.2)
    const sprint = clamp(((state.velocity || 0) - 4.2) / 9.3)
    const hit = attackFor(key, release?.sword ? release : null)
    const approach = (v, t, rate) => mix(v, t, 1 - Math.exp(-dt * rate))
    pace = approach(pace, state.grounded ? move : 0, 12)
    air = approach(air, state.grounded ? 0 : 1, 19)
    guard = approach(guard, state.combat ? 1 : 0, 7)
    flinch = approach(flinch, state.flinch || 0, 23)
    if (grounded !== state.grounded && state.grounded) {
      releaseTime = 0
      recoil = clamp((state.landingSpeed || 0) / 14)
    }
    releaseTime += dt
    grounded = state.grounded
    phase =
      (phase +
        ((dt * rate) / Math.sqrt(Math.max(1, scale))) *
          (beetle ? 1.24 + 0.714 * pace : 1.88 * (pace + 0.245) + 1.146 * sprint)) %
      TAU
    const rise = air * clamp((state.verticalSpeed || 0) / 11, -1, 1)
    const roll = sin(phase) * pace
    const compression = recoil * sin(Math.PI * clamp(releaseTime / 0.21)) ** 2
    const slope = clamp(bank, -0.37, 0.37)
    const pitch =
      hit.pitch * 0.861 + 0.117 * rise - 0.071 * guard - 0.133 * pace * Number(beetle) + 0.122 * flinch
    const tilt = hit.roll * 0.781 + roll * lean * 0.32 + 0.35 * slope
    const lift = beetle ? 0.273 + 0.117 * sin(phase) : 0
    const drop = 0.094 * compression + 0.071 * flinch + 0.053 * (state.takeoff || 0)
    avatar.update(t, dt, !!(release || cast > 0), 0.74 * hit.open + (cast > 0 ? 0.55 : 0), hit.turn * 0.61, {
      pitch,
      lean: tilt,
      twist: hit.turn,
      roll,
      air,
      bank: slope,
      bounce: cos(phase * 2) * pace,
      compression,
      attack: hit,
      walk: pace,
      guard,
      beat: roll,
      form: { neck: 0.103 * rise, track: 0.086 * roll },
    })
    torso.scale.y = 1 + 0.016 * sin(phase * 2) + bounce * (0.48 * rise - 0.48 * hit.snap - 0.41 * pace) - drop
    const x = sway * roll + hit.slice * 0.151,
      z = 0.122 * flinch - hit.drive * factor
    const heading = lean * roll + hit.turn
    let incline = 0,
      cross = 0,
      grade = 0
    // A transformed mantle spans several metres. Sample the footprint
    // around its moving centre, ignoring sudden changes at cliffs.
    if (!beetle && floor && state.grounded && scale > 1.001) {
      const yaw = root.rotation.y
      const cx = root.position.x + scale * (x * cos(yaw) + z * sin(yaw)),
        cz = root.position.z + scale * (z * cos(yaw) - x * sin(yaw))
      const half = size.radius * 0.579
      const dx = scale * half * sin(yaw + heading),
        dz = scale * half * cos(yaw + heading)
      const sample = (ax, az) => {
        const h = (floor(cx + ax, cz + az, 0.042 * scale, root.position.y, true) - root.position.y) / scale
        return Number.isFinite(h) && Math.abs(h) < size.radius * 0.523 ? h : 0
      }
      const front = sample(-dx, -dz),
        rear = sample(dx, dz),
        left = sample(-dz, dx),
        right = sample(dz, -dx)
      const strength = clamp(scale - 1) * (1 - air)
      incline = strength * clamp(Math.atan2(front - rear, 2 * half), -0.34, 0.34)
      cross = strength * clamp(Math.atan2(right - left, 2 * half), -0.34, 0.34)
      grade = (front + rear + left + right) * 0.25 * strength
    }
    torso.rotation.set(pitch + incline, heading, tilt + cross, 'YXZ')
    const groundPad = Math.abs(pitch) * size.radius * 0.91 + Math.abs(tilt) * size.radius
    torso.position.set(x, lift + 0.13 * air + groundPad + grade, z)
    avatar.root.rotation.x = state.climb ? 1.21 : state.flight ? -0.122 : 0
    return false
  }
  return {
    root,
    rig,
    reset,
    animate,
    feet: [contact],
    stance: contact,
    beast: size,
    blade: null,
    drawn: false,
    setDrawn() {},
    dispose() {
      avatar.dispose()
      root.removeFromParent()
    },
  }
}
