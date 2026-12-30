import { Euler, Quaternion } from 'three'
import { PI, V, clamp, mix, sin } from './geo.js'
import { armPose } from './shinobi.js'

const q = (x, y = 0, z = 0) => new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ'))
const ease = (lo, hi, x) => {
  const u = clamp((x - lo) / (hi - lo))
  return u * u * (3 - 2 * u)
}

// Targets and props share the chest frame. The mouth landmark follows both
// the nod and the non-uniform skull scale on younger characters.
function meal(skull, tea, lift, sip, pitch, wave) {
  const lip = V()
    .fromArray(skull.userData.lip ?? [0, -0.074, -0.112])
    .multiply(skull.scale)
    .applyQuaternion(skull.quaternion)
    .add(skull.position)
  lip.z -= 0.008
  const bowl = { position: V(-0.063, 0.321 + 0.042 * lift, -0.35), quaternion: q(-pitch) }
  if (tea) {
    // Pivot the near rim about the lips as both hands tip the cup.
    bowl.quaternion.copy(q(-pitch + 0.57 * sip))
    bowl.position
      .set(0, 0.333, -0.317)
      .lerp(lip.sub(V(0, 0.105, 0.055).applyQuaternion(bowl.quaternion)), lift)
    return { bowl, sticks: null }
  }
  const tip = V(0.018 + 0.019 * wave, 0.085, 0)
    .applyQuaternion(bowl.quaternion)
    .add(bowl.position)
    .lerp(lip, lift)
  tip.y += 0.049 * sin(PI * lift)
  const aim = V(-0.71, -0.68, -0.19)
    .lerp(V(-0.75, 0.23, 0.62), lift)
    .normalize()
  const sticks = {
    position: tip.addScaledVector(aim, -0.2),
    quaternion: new Quaternion().setFromUnitVectors(V(0, 0, -1), aim),
  }
  return { bowl, sticks }
}

function poseArm(limb, target, palm, blend, grip, spread) {
  const { arm, hand, wrist, s, handFrame } = limb
  const pole = V(s * spread, -1, 0.23)
  if (handFrame) palm.multiply(handFrame)
  const pose = armPose(arm, target, pole, palm)
  arm.quaternion.slerp(pose[0], blend)
  hand.quaternion.slerp(pose[1], blend)
  wrist.quaternion.slerp(pose[2], blend)
  if (handFrame) {
    for (let i = 0; i < 4; i++) limb.flex[i] = mix(limb.flex[i], i === 3 ? grip : 0, blend)
  } else limb.seal(0, grip * blend)
}

// Called after the normal gait each frame. Keep the root transform entirely
// under the room controller's ownership, including throughout the transition.
export function roomPose(player, type, time, blend, progress = 0) {
  if (!player.rig?.limbs || !type || blend <= 0) return null
  const { waist, chest, skull, limbs, restPose } = player.rig
  const sleep = type === 'sleep',
    bath = type === 'bath',
    kneel = type.startsWith('kneel')
  const tea = type.endsWith('tea'),
    eating = tea || type.endsWith('ramen')
  const breath = sin(time * (sleep ? 1.49 : 2.04))
  const wave = sin(1.2 * time)
  const phase = (progress * (tea ? 2 : 3)) % 1
  const lift = eating ? ease(0.12, 0.46, phase) * (1 - ease(0.65, 0.94, phase)) : 0
  const sip = tea ? ease(0.46, 0.58, phase) * (1 - ease(0.6, 0.67, phase)) : 0
  const pitch = (sleep ? -0.115 : bath ? 0.19 : eating ? -0.104 - 0.046 * lift : -0.057) + 0.013 * breath
  const height = sleep ? 0.134 : kneel ? 0.225 : 0.122
  const depth = sleep ? 0.71 - 0.97 / (player.scale || 1) : kneel ? 0.102 : 0
  waist.position.lerp(V(0, height, depth), blend)
  if (sleep) {
    // Turn towards the foot of the bed, then recline. Interpolating directly
    // to the half-turn would allow the arc to reverse with idle hip sway.
    waist.quaternion.slerp(q(0), blend).premultiply(q((PI / 2) * blend, PI * ease(0, 0.85, blend)))
  } else waist.quaternion.slerp(q(0), blend)
  chest.quaternion.slerp(q(pitch, sleep ? 0 : 0.019 * wave, 0.008 * breath), blend)
  const nod = sleep ? -0.138 : bath ? -0.06 : eating ? -0.234 + 0.147 * lift + 0.28 * sip : -0.046
  skull.quaternion.slerp(
    q(nod + 0.016 * breath, sleep ? 0.23 : eating ? 0.088 * (1 - lift) : 0.16 * wave, -0.026),
    blend,
  )
  const props = eating ? meal(skull, tea, lift, sip, pitch, wave) : null

  for (const limb of limbs) {
    const { leg, shin, foot, s } = limb
    const hip = sleep ? 0.028 : kneel ? 1.298 : bath ? 2.18 : 1.495 + 0.03 * s
    const knee = sleep ? -0.182 : kneel ? -2.876 : bath ? -1.53 : -1.56 - 0.078 * s
    const spread = sleep ? 0.065 : kneel ? 0.052 : bath ? 0.21 : 0.154
    leg.quaternion.slerp(q(hip, -s * spread, sleep ? s * spread : 0), blend)
    shin.quaternion.slerp(q(knee), blend)
    const toe = sleep ? -0.25 : kneel ? -1.53 : bath ? 0.1 : -0.13
    foot.quaternion.slerp(q(toe - hip - knee, -s * (sleep ? 0.34 : 0.086)), blend)

    let target,
      palm,
      grip = 0
    if (tea) {
      target = V(0.101 * s, 0.003, 0.078)
        .applyQuaternion(props.bowl.quaternion)
        .add(props.bowl.position)
      palm = props.bowl.quaternion.clone().multiply(q(1.98, 0.39 * s))
      grip = 0.37
    } else if (eating && s < 0) {
      target = V(-0.084, -0.035, 0.064).applyQuaternion(props.bowl.quaternion).add(props.bowl.position)
      palm = q(1.59 - pitch, -0.82).multiply(q(0, PI / 2))
      grip = 0.12
    } else if (eating) {
      palm = q(1.73 + 0.18 * lift, 0.84, 0.17)
      target = props.sticks.position.clone().sub(V(-0.022, -0.079, 0).applyQuaternion(palm))
      grip = 0.74
    } else if (sleep) {
      target = s < 0 ? V(-0.079, 0.15, -0.167) : V(0.293, -0.084, 0.022)
      palm = s < 0 ? q(0.14, 0, 1.46) : q(-0.12, 0, -0.16)
    } else if (bath) {
      target = V(0.341 * s, 0.27, -0.29)
      palm = q(1.24, s * 0.48).multiply(q(0, 1.06 * s))
    } else {
      target = V(s * 0.164, kneel ? 0.068 : 0.127, -0.247 - 0.018 * s)
      palm = q(1.28, 0.34 * s).multiply(q(0, 1.21 * s))
    }
    poseArm(limb, target, palm, blend, grip, bath ? 1.64 : 0.64)
  }
  if (restPose) restPose(time, blend, sleep, 0.59 * lift)
  else player.refit?.()
  return props
}

// Standing activities keep the gait's planted feet. Plan the strokes in
// player space so the hand still meets its mark as the shoulders turn.
export function workPose(player, type, time, blend, progress, distance, height) {
  if (!player.rig?.limbs || blend <= 0) return null
  const { waist, chest, skull, limbs, restPose } = player.rig
  const forge = type === 'forge',
    train = type === 'train',
    cook = type === 'cook'
  const scale = player.scale || 1
  const d = (distance || 0.72) / scale
  const h = (height || (cook ? 1.41 : 1.12)) / scale
  const beat = progress * 3,
    phase = beat % 1,
    side = Math.floor(beat) % 2 ? -1 : 1
  const swing = ease(0.18, 0.5, phase) * (1 - ease(0.5, 0.96, phase))
  const arc = progress * PI * (type === 'music' ? 12 : 6)
  const wave = sin(arc),
    pull = sin(arc - PI / 2)
  const lean = forge
    ? 0.028 + 0.41 * swing
    : train
      ? 0.09 + 0.285 * swing
      : clamp(0.28 + (1.24 - h) * 0.69, 0.17, 0.68) + 0.037 * wave
  const turn = forge ? -0.21 + 0.47 * swing : train ? side * 0.48 * swing : 0.116 * wave
  chest.quaternion.slerp(q(-lean, turn, -0.047 * wave), blend)
  skull.quaternion.slerp(q(train ? 0.09 : -0.21 + 0.12 * swing, -turn * 0.86), blend)
  const local = waist.quaternion.clone().multiply(chest.quaternion).invert()
  const point = (x, y, z) => V(x, y, z).sub(waist.position).applyQuaternion(local)
  const reach = clamp(d - 0.065, 0.31, 0.716)
  let hammer = null
  for (const limb of limbs) {
    const { s } = limb
    let grip = 0.22,
      palm = q(1.48, s * 0.39),
      target
    if (forge && s > 0) {
      // The hammer's leading face is -Z. At impact its handle points
      // forward and that face points down, independent of torso pitch.
      const angle = mix(0.34, -PI / 2, swing)
      const rotation = local.clone().multiply(q(angle, 0.136))
      const contact = point(0.022, h + 0.089, -clamp(d - 0.065, 0.54, 1.067))
      const hand = point(0.321, 1.635, -0.17).lerp(
        contact.sub(V(0, 0.29, 0).applyQuaternion(local.clone().multiply(q(-PI / 2, 0.136)))),
        swing,
      )
      palm = q(2.46 + 0.64 * angle, 0.42)
      const position = V(-0.02, -0.077, 0)
      target = hand.sub(position.clone().applyQuaternion(local.clone().multiply(palm)))
      hammer = { position, quaternion: rotation }
      grip = 1
    } else if (train || forge) {
      target = point(s * 0.173, forge ? 1.19 : 1.398, -0.299)
      if (train && s === side) {
        target.lerp(point(s * 0.028, h + 0.041 * s, -Math.max(0.31, d - 0.254 / scale - 0.095)), swing)
      }
      palm = q(train && s === side ? 2.612 - 1.11 * swing : 2.41, 0.322 * s)
      grip = 1
    } else if (cook) {
      target =
        s > 0
          ? point(0.067 + 0.116 * wave, h + 0.103, -reach + 0.105 * pull)
          : point(-0.256, h - 0.045, -reach + 0.124)
      grip = s > 0 ? 0.83 : 0.37
    } else if (type === 'weave') {
      target = point(0.196 * s + 0.135 * wave, h + 0.047 * s * pull, -reach + 0.076 * (1 + s * pull))
      palm.multiply(q(0, s * 1.29))
    } else if (type === 'herbs') {
      const pick = (1 + s * pull) / 2
      target = point(0.147 * s, h + 0.17 * pick, -reach + 0.239 * pick)
      grip = 0.42 + 0.37 * wave * s
    } else {
      target = point(0.148 * s + 0.067 * pull, h + 0.139 + s * 0.099 * wave, -reach + 0.048 * pull)
      palm = q(1.231 + s * 0.29 * wave, 0.28 * s).multiply(q(0, s * 1.39))
    }
    poseArm(limb, target, local.clone().multiply(palm), blend, grip, train ? 1.12 : 0.58)
    if (forge && s > 0) {
      // Follow the actual grip during fades and at the reach limit.
      if (limb.handFrame) hammer.position.applyQuaternion(limb.handFrame.clone().invert())
      for (const joint of [limb.wrist, limb.hand, limb.arm])
        hammer.position.applyQuaternion(joint.quaternion).add(joint.position)
    }
  }
  if (restPose) restPose(time, blend, false, train ? 0.32 * swing : 0)
  else player.refit?.()
  return hammer
}
