import { Euler, Quaternion, Matrix4 } from 'three'
import { V, sin, cos, mix, clamp, PI, TAU } from './geo.js'
import { sample, emptyPose, blendPose } from './mocap.js'
import { bank } from './mocapData.js'

const q = (x, y = 0, z = 0) => new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ'))
const ease = (lo, hi, x) => {
  const u = clamp((x - lo) / (hi - lo))
  return u * u * (3 - 2 * u)
}

// PARC climbing_up_down_terrain_001. The left foot loads at frame 52,
// then the right presses against a two-metre wall at 58. Overlap the two
// short handles when mirroring this impulse beyond the captured height.
const capture = emptyPose(), other = emptyPose()
const upWall = q(.84), overEdge = q(.346), spotRoof = q(1.54)
const origin = V(.134, -.99, 3.283)
function measured(name, frame, buffer) {
  const { first, last } = bank[name]
  return sample(name, (frame - first) / (last - first), buffer)
}
const launch = measured('wallRun', 52).root.clone()
const travel = measured('wallRun', 59).root.clone().sub(launch)
function take(name, frame, weight, mirror = false) {
  const pose = measured(name, frame, weight === 1 ? capture : other)
  if (name === 'wallRun') {
    // The controller advances up the wall. Remove the captured travel,
    // keeping the actual compression, release and lateral drift. Transfer
    // the centre of support from one shoe to the other as it lands.
    const u = (frame - 52) / 7
    pose.root.sub(launch).addScaledVector(travel, -u)
    pose.root.x -= .068 * cos(PI * u)
    pose.root.y += .851
    pose.root.z += .513
    pose.head.multiply(upWall)
  } else if (name === 'wallCatch') {
    // PARC 002. Locate the grips on this roof instead of the original
    // two-metre wall. Leave space for the knees and the longer forearms.
    pose.root.x -= .14
    pose.root.y -= 1.235
    pose.root.z = .496 + .66 * (pose.root.z + 3.48)
    pose.head.multiply(upWall)
  } else {
    // Express the approach in the frame of the roof. The athlete looks
    // straight down between the hands on the vault. Allow for the longer
    // neck and wider head on this rig and spot the next landing instead.
    pose.root.add(origin)
    pose.hips.premultiply(overEdge)
    pose.chest.premultiply(overEdge)
    pose.head.multiply(spotRoof)
  }
  if (mirror) {
    pose.root.x *= -1
    for (const bone of [pose.hips, pose.chest, pose.head]) {
      bone.y *= -1
      bone.z *= -1
    }
    for (const [left, right] of [pose.arms, pose.legs]) for (const key of ['upper', 'lower', 'end']) {
      const { x, y, z } = left[key]
      left[key].set(-right[key].x, right[key].y, right[key].z)
      right[key].set(-x, y, z)
    }
  }
  if (weight !== 1) blendPose(capture, pose, weight)
}

function wallTrack(phase, age, pull, lead) {
  const caught = ease(.008, .158, age)
  const push = ease(.338, .566, pull)
  if (caught < 1) {
    const half = (phase * 2 + 2 / 7) % 2, t = half % 1
    take('wallRun', 50 + 7 * t, 1, half < 1)
    if (t < 4 / 7) take('wallRun', 57 + 7 * t, 1 - ease(0, 4 / 7, t), half >= 1)
  }
  // PARC 002 catches with the right shoe on the wall at frame 72.
  // Keep the hold indefinitely, then play the upward drive to frame 94.
  if (caught && push < 1) {
    const settle = 2 * (1 - ease(.02, .135, age))
    take('wallCatch', 72 - settle + 22 * ease(0, .56, pull), caught, lead < 0)
  }
  // PKO015 #139 presses down at 755. The right shoe lands first at
  // 815, the left follows at 880. Match these beats to contact windows.
  if (push) {
    const u = (pull - .42) / .30
    take('topOut', 755 + u * (49 + 11 * u), push, lead < 0)
  }
  return capture
}

// One cycle is measured in metres travelled, not frames. The linear part
// cancels the root's rise exactly. Round both ends before swinging back.
const stride = 5.2
function stroke(phase, span) {
  const offset = (phase + .5) % 1 - .5
  const d = Math.abs(offset) * stride
  const edge = span * .75
  const free = clamp((d - span * 1.25) / (stride * .5 - span * 1.25))
  const roll = clamp((d - edge) / (.5 * span))
  const drop = Math.min(d, edge) + .25 * span * roll * (2 - roll)
  return { y: -Math.sign(offset) * drop * cos(PI * free * .5), away: sin(PI * free * .5) ** 2 }
}

// Solve in the wall frame, giving the knee room to turn out to the side.
// The ankle retains the sole's world pitch as the shin folds underneath.
function plantFoot({ leg, shin, foot, s }, hips, target, pitch, spread, weight, recorded) {
  const length = -shin.position.y, lower = -foot.position.y
  const axis = target.sub(leg.position.clone().applyQuaternion(hips))
  // Round the last few centimetres of extension. A hard clamp near a
  // straight knee turns a small ankle displacement into a sharp snap.
  const limit = length + lower - .002
  const rest = limit - Math.max(.18, axis.length())
  const d = limit - .5 * (rest + Math.hypot(rest, .038))
  axis.normalize()
  const pole = V(s * spread, .06, -1)
  // The relative angle of the two measured bones guides the plane of
  // flexion. An extended leg contributes very little to that plane.
  pole.addScaledVector(recorded.upper, .57).addScaledVector(recorded.lower, -.57)
  pole.x = s * Math.max(.29, pole.x * s)
  const across = V().crossVectors(axis, pole).normalize()
  const angle = Math.acos(clamp((d*d + length*length - lower*lower) / (2*d*length), -1, 1))
  const up = axis.applyAxisAngle(across, angle).negate()
  const thigh = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(across, up, V().crossVectors(across, up)))
  const bend = q(-Math.acos(clamp((d*d - length*length - lower*lower) / (2*length*lower), -1, 1)))
  const sole = thigh.clone().multiply(bend).invert().multiply(q(pitch, -s * .085))
  leg.quaternion.slerp(thigh.premultiply(hips.clone().invert()), weight)
  shin.quaternion.slerp(bend, weight)
  foot.quaternion.slerp(sole, weight)
}

function wallPose({ waist, chest, skull, limbs }, run, scale, solve) {
  const lip = run.lip
  const pull = lip?.pull ?? 0, age = lip?.age ?? 0
  const gap = mix(run.gap, lip?.gap ?? run.gap, ease(0, .13, age)) / scale
  const reach = (lip?.reach ?? 0) / scale, tile = (lip?.slope ?? 0) / scale
  const bank = (lip?.bank ?? 0) / scale
  const phase = run.rise / (scale * stride) + .17
  const cycle = phase * TAU, drive = sin(cycle), lead = drive >= 0 ? 1 : -1
  const motion = wallTrack(phase, age, pull, lead)
  const weight = ease(0, 1, run.weight) * (1 - ease(.77, 1, pull))
  // The supporting foot moves under the pelvis. The opposite shoulder
  // reaches first, while the hips are still turning through the last step.
  const support = cos(cycle - .47), reachSide = -cos(cycle + .57)
  const catchUp = ease(0, .159, age), load = sin(PI * ease(0, .173, age))
  const coast = Math.exp(-age * 7) * sin(age * 24)
  const press = ease(.047, .645, pull), stand = ease(.595, .983, pull)
  const anticipate = sin(PI * ease(0, .293, pull))
  const shift = sin(PI * ease(.062, .79, pull))
  const knee = sin(PI * ease(.287, .944, pull))
  const over = ease(.096, .52, pull) * (1 - ease(.552, .968, pull))
  const idle = ease(.17, .54, age) * (1 - press)
  const breathe = .018 * sin(age * 3.2) * (1 - press)
  const sway = .028 * sin(age * 2.67 - 1.1) * idle
  const yaw = q(0, run.yaw - waist.parent.rotation.y)
  const hip = V(
    mix(.068 * support, lead * (.014 - .071 * shift + .142 * knee + .09 * coast) + sway, catchUp),
    mix(.83 + .044 * cos(2 * cycle + .56), reach - .734 + 1.056 * press + .483 * stand +
      breathe - .042 * anticipate - .036 * knee, catchUp) + .079 * load,
    mix(.502 + .041 * sin(2 * cycle - .43), .472 - .207 * ease(.071, .486, pull) -
      .544 * ease(.487, .953, pull) + .046 * anticipate + .078 * coast, catchUp) - gap,
  )
  const anchor = motion.root.clone()
  anchor.y += reach * ease(.008, .158, age) + breathe
  anchor.z -= gap
  hip.lerp(anchor, .79)
  hip.x = mix(1.09 * anchor.x, hip.x, catchUp) + sway + lead * (.103 * knee - .061 * shift)
  const hips = q(
    mix(.062 * sin(2 * cycle), -.094 * knee - .044 * anticipate, catchUp),
    mix(.224 * sin(cycle + .42), lead * (.131 + .305 * knee - .119 * shift + .223 * coast) + sway, catchUp),
    mix(.079 * cos(cycle + .22), lead * (.052 + .097 * knee - .07 * shift) + sway, catchUp),
  )
  const torso = q(
    mix(-.246 - .115 * cos(2 * cycle - .88), -.225 - .674 * over + .094 * anticipate - .19 * coast - breathe, catchUp),
    mix(-.506 * sin(cycle - .188), lead * (-.167 + .242 * shift - .633 * knee - .31 * coast) - 2.3 * sway, catchUp),
    mix(.209 * reachSide, lead * (-.077 + .18 * shift - .238 * knee) - 1.73 * sway, catchUp)
      + bank * 1.55 * catchUp * (1 - stand),
  )
  // Pick up the next handhold with the eyes before transferring weight.
  // Stabilise the horizon as the chest folds over the lip and rises.
  const look = q(
    mix(.39 + .061 * sin(2 * cycle + .71), .275 - .47 * ease(.018, .387, pull) +
      .31 * ease(.387, .82, pull) - .13 * load + .057 * sin(3.2 * age) * idle, catchUp),
    mix(-.133 * sin(cycle + .93), lead * (-.146 + .32 * shift - .07 * knee) + 5.65 * sway, catchUp),
    mix(.068 * reachSide, -.048 * lead * knee, catchUp),
  )
  // The head and chest tracks are absolute. Keep the recorded separation
  // between the hips and the ribs before solving the local joints.
  hips.slerp(motion.hips, .74)
  torso.slerp(motion.hips.clone().invert().multiply(motion.chest), .65)
  torso.multiply(q(0, 0, .122 * reachSide * (1 - catchUp)))
  look.multiply(q(0).slerp(motion.head, .57))
  const rib = hips.clone().multiply(torso).invert()
  // On a sloping eave one wrist may be higher than the other. Let the
  // shoulders take the load before an elbow locks or a hand skates free.
  const supportWeight = ease(.059, .143, age) * (1 - ease(.433, .6, pull))
  if (supportWeight > 0) for (const { arm, s } of limbs) {
    const shoulder = arm.position.clone().applyQuaternion(torso).add(chest.position).applyQuaternion(hips).add(hip)
    const delta = V(s * .281, reach + .033 + s * bank, .033 - gap).sub(shoulder)
    const extension = delta.length() - .544
    const lift = .5 * (extension + Math.hypot(extension, .019))
    hip.add(delta.setLength(lift * supportWeight))
  }
  waist.position.lerp(hip.clone().applyQuaternion(yaw), weight)
  waist.quaternion.slerp(yaw.multiply(hips), weight)
  chest.quaternion.slerp(torso, weight)
  skull.quaternion.slerp(look.premultiply(rib), weight)

  for (const limb of limbs) {
    const { arm, hand, wrist, s, handFrame } = limb
    const front = s === lead
    const index = s > 0 ? 1 : 0
    const elbow = motion.arms[index], leg = motion.legs[index]
    const step = stroke(phase + (s > 0 ? 0 : .5), .308)
    const reachStep = stroke(phase + (s > 0 ? .54 : .04), .228)
    const hold = ease(front ? 0 : .021, front ? .082 : .156, age)
    const hook = sin(PI * hold)
    const free = ease(front ? .425 : .537, front ? .738 : .874, pull)
    const sweep = sin(PI * free)
    const wind = sin(cycle + .27) * s * reachStep.away
    const palm = V(
      s * (mix(.282 + .067 * reachStep.away, .281 + .058 * free + .085 * sweep, hold) + .039 * hook),
      mix(1.354 + reachStep.y + .195 * wind, reach + .033 + s * bank + (front ? .74 : .48) * free, hold)
        + (front ? .055 : .125) * hook,
      mix(.036 + .277 * reachStep.away - .128 * wind, .033 - (front ? .533 : .059) * free, hold) - gap
        + .044 * hook + (front ? -.028 : .097) * sweep,
    )
    // Keep both hands on the same roof points while the chest rotates
    // over them. The hand beside the driving knee peels away first.
    const moving = reachStep.away * (1 - hold)
    const pitch = mix(PI - .754 * reachStep.away + .32 * wind, PI * .5 - .14 + .48 * free, hold)
      - .33 * moving * elbow.end.z
    const flat = q(pitch).multiply(q(0, s * PI * .5)).premultiply(rib)
    if (handFrame) flat.multiply(handFrame)
    // Measure the free hand from the shoulder using this costume's bone
    // lengths. Feed the hand back to the edge constraint as it takes load.
    const handPath = elbow.upper.clone().multiplyScalar(-hand.position.y).addScaledVector(elbow.lower, -wrist.position.y)
    handPath.y += .379 * (1 - hold)
    const shoulder = arm.position.clone().applyQuaternion(torso).add(chest.position).applyQuaternion(hips)
    palm.sub(hip).lerp(handPath.add(shoulder), .83 * moving + .69 * free)
    // The source hand can pass beyond the plane of the wall on its
    // approach. Project it onto the stone until the fingers reach the lip.
    const stone = .033 - gap - hip.z + .052 * moving * moving
    palm.z += Math.max(0, stone - palm.z) * (1 - ease(0, .175, free))
    palm.applyQuaternion(hips.clone().invert()).sub(chest.position).applyQuaternion(torso.clone().invert())
    // Let a reaching elbow straighten gradually, without hard extension
    // or a sudden change of bend direction near the end of the swing.
    const distance = palm.distanceTo(arm.position)
    if (distance > .533) palm.lerp(arm.position, 1 - (.533 + .033 * Math.tanh((distance - .533) / .033)) / distance)
    const pole = V((.81 + .19 * over - .51 * moving) * s, -.55 - .22 * wind,
      .54 + .23 * sweep + .51 * moving)
    pole.addScaledVector(elbow.upper.clone().sub(elbow.lower).applyQuaternion(rib), .43)
    const grip = solve(arm, palm, pole, flat)
    // Let the shoulder carry the twist. The elbow is a hinge, even when
    // the forearm points up through the wrist solver's half-turn.
    const forearm = V(0, -1, 0).applyQuaternion(grip[1])
    const twist = q(0, Math.atan2(-forearm.x, -forearm.z))
    const flex = q(Math.acos(clamp(-forearm.y, -1, 1)))
    grip[0].multiply(twist)
    grip[2].premultiply(grip[1]).premultiply(twist.multiply(flex).invert())
    const armWeight = weight * (1 - ease(.745, .966, pull))
    // Pass through a tucked elbow on entry and release. A direct blend
    // from a sprint can swap arcs when the shoulder opens past 180°.
    arm.quaternion.slerp(q(.184, -.19 * s, .61 * s), 3.4 * armWeight * (1 - armWeight))
    arm.quaternion.slerp(grip[0], armWeight)
    hand.quaternion.slerp(flex, armWeight)
    wrist.quaternion.slerp(grip[2], armWeight)

    const brace = ease(0, front ? .155 : .207, age)
    const swing = front ? ease(.22, .65, pull) : ease(.196, .826, pull)
    // At a projecting eave the shoes have nothing to press against.
    // Let them pendulum beneath the load until the leading foot clears it.
    const hang = lip?.eave ? brace * (1 - swing) : 0
    const ankle = V(
      s * mix(.145 + .038 * step.away, .158 + (front ? .142 : .024) * sin(PI * swing), brace),
      mix(.515 + step.y, reach + mix(front ? -.99 : -1.337, front ? .101 + tile : .19, swing)
        + (front ? .12 * sin(PI * swing) : 0), brace) - (front ? .2 : .1) * hang,
      mix(.103 + .329 * step.away, front ? .103 + .19 * sin(PI * swing) - .245 * ease(.562, .704, pull)
        : .103 + .444 * ease(.27, .61, pull) - .22 * ease(.697, .98, pull), brace) - gap
        + (.22 + .052 * sin(6.7 * age + .64 * s)) * hang,
    )
    const air = step.away * (1 - brace)
    const lifted = sin(PI * swing) * ease(.29, .45, pull)
    const footPath = leg.upper.clone().multiplyScalar(-limb.shin.position.y)
      .addScaledVector(leg.lower, -limb.foot.position.y)
      .add(limb.leg.position.clone().applyQuaternion(hips))
    footPath.y += .224 * (1 - brace)
    ankle.sub(hip).lerp(footPath, .84 * air + .69 * lifted)
    const sole = mix(PI * .5 - 1.66 * step.away, PI * .5 * (1 - ease(.32, .94, swing)), brace)
      - 1.78 * hang + .62 * (lifted + air) * leg.end.y
    // Swept volume of the sole. In a free stride the tip of a horizontal
    // sandal projects another 20 cm ahead of the ankle. Keep the toes in
    // front of the stone until they can come over the edge.
    if (front) ankle.y += .093 * sin(PI * ease(.482, .672, pull))
    const tip = .103 * sin(sole) + .206 * cos(sole)
    const clearance = Math.max(.103, tip) - gap - hip.z
    const above = lip ? ease(-.045, .082, ankle.y + hip.y - reach) * brace : 0
    ankle.z += Math.max(0, clearance - ankle.z) * (1 - above)
    plantFoot(limb, hips, ankle, sole, mix(.79, .37, stand) - .33 * hang, weight, leg)
  }
}

// The planted leg unfolds before the halfway turn, with the opposite knee
// folded up. Open the arms into the spin, then hand off to the air pose.
function wallKick({ waist, chest, skull, limbs }, state) {
  const u = 1 - state.kick / .31
  const weight = ease(0, .292, u) * (1 - ease(.546, 1, u))
  const fold = ease(.274, .746, u)
  const open = sin(PI * ease(.139, .83, u))
  const coil = sin(PI * ease(.01, .47, u))
  const side = state.kickSide || 1
  // The head spots the landing before the ribs turn. The hips lag through
  // the push, then carry the free knee across the flight direction.
  waist.position.x += .064 * side * open * weight
  waist.position.y -= (.081 * fold + .057 * coil) * weight
  waist.position.z += (.052 * coil - .041 * fold) * weight
  waist.quaternion.slerp(q(.107 - .19 * fold, side * (.214 * fold - .19 * coil), -.145 * side * open), weight)
  chest.quaternion.slerp(q(.218 - .589 * fold, side * (.522 * coil - .173 * fold), .176 * side * open), weight)
  const spot = ease(0, .177, u) * (1 - ease(.357, .873, u))
  skull.quaternion.slerp(q(.008 + .216 * fold, side * (.53 - .28 * fold), -.075 * side), spot)
  for (const { arm, hand, leg, shin, foot, s } of limbs) {
    const drive = s === side
    const sweep = ease(drive ? .221 : .112, drive ? .74 : .665, u)
    const lift = sin(PI * sweep)
    const pitch = drive ? -.21 - .66 * sweep : .753 - .388 * sweep
    arm.quaternion.slerp(q(pitch, (-.21 + .35 * sweep) * s, s * (.819 + .506 * lift - .278 * sweep)), weight)
    hand.quaternion.slerp(q(drive ? .479 - .237 * lift : .78 + .29 * lift, 0, -.183 * s), weight)
    leg.quaternion.slerp(q(drive ? 1.137 - 1.32 * fold : 1.69 + .25 * open, -.135 * s, (.127 + .119 * open) * s), weight)
    shin.quaternion.slerp(q(drive ? -.296 - 1.01 * fold : -1.81 - .34 * open), weight)
    foot.quaternion.slerp(q(drive ? .54 - .93 * fold : -.32 - .253 * open), weight)
  }
}

export function travelPose(rig, state, scale, solve) {
  if (state.wallRun) wallPose(rig, state.wallRun, scale, solve)
  if (state.kick) wallKick(rig, state)
}
