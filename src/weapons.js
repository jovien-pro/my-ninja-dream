import { pocketBook, idleHand } from './quietHands.js'
import { guardTorso, readyHand, actionTorso, armedAccent, bareAccent } from './fightGesture.js'
import { blendArc } from './blendArc.js'
import { bladeMotion, armedGuard, staffRest } from './weaponForms.js'
import { bladeKeys, bladeTrack, edgeTurn } from './bladePose.js'
import { styleOf } from './combatStyle.js'
import { movingGuard } from './stanceMotion.js'
import { guardPoint, bareMotion, accentPose } from './handForms.js'
import { Quaternion, Matrix4, Euler } from 'three'
import { V, PI, sin, cos, mix, clamp, group } from './geo.js'
import { sampleStrike, timing, transition, strikeWeight, phaseOf, ease as blend } from './strikeMotion.js'
export { strikeWeight }
import { weaponFor, school } from './combos.js'
import {
  makeWeapon,
  makePuppet,
  makeSheath,
  armPlates,
  toolMount,
  heldTool,
  hasSheath,
} from './implements.js'
export { weaponFor, comboTips, arsenal } from './combos.js'

const down = V(0, -1),
  grip = V(0, 0.081, 0.029)
const shouldersAtRest = [-1, 1].map((s) => {
  const axis = V(0.46 * s, -0.38, -0.8).normalize()
  return { axis, rotation: new Quaternion().setFromUnitVectors(down, axis) }
})
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const Q = (x, y, z) => new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ'))
const frame = (x, y) => {
  const z = x.clone().cross(y).normalize()
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, z.clone().cross(x), z))
}

// Two-link arm IK in the chest frame. Separate targets for elbow, knuckles
// and grip keep the blade on the palm even if the requested reach is clipped.
function solve(l, goal, palm, amount, raise = 0, arcs) {
  if (amount <= 0) return
  const delta = goal.clone().sub(l.arm.position)
  // Soften the last few centimetres of reach. A hard clamp makes the
  // elbow snap straight and fold back in one frame at full extension.
  const a = 0.304, b = 0.267, limit = a + b - 0.0004, soft = 0.032
  const length = Math.max(0.082, delta.length())
  const d = length < limit - soft ? length : limit - soft * Math.exp((limit - soft - length) / soft)
  delta.setLength(d)
  const along = (a * a + d * d - b * b) / (2 * d)
  // Carry the elbow's bending plane with the wrist. A fixed pole would
  // flip when a fist returning from a strike passes the hip. The reference
  // points out and forward, so its antipode is behind the opposite shoulder.
  const { axis, rotation } = shouldersAtRest[l.s > 0 ? 1 : 0]
  const pole = V((0.72 + 0.35 * raise) * l.s, -0.86 + 1.01 * raise, 0.19 - 0.42 * raise)
  pole.addScaledVector(axis, -pole.dot(axis))
  pole.applyQuaternion(new Quaternion().setFromUnitVectors(axis, delta.clone().normalize()))
  const elbow = delta
    .clone()
    .setLength(along)
    .add(pole.setLength(Math.sqrt(a * a - along * along)))
  // Bend relative to the upper arm. Rotating both bones independently
  // from vertical flips the forearm when the wrist comes up to the face.
  const upper = new Quaternion().setFromUnitVectors(axis, elbow.clone().normalize()).multiply(rotation)
  const foreDir = delta.sub(elbow).normalize().applyQuaternion(upper.clone().invert())
  const fore = new Quaternion().setFromUnitVectors(down, foreDir)
  // Interpolate the palm in chest space. Independent joint rotations
  // would add up and whip the fingers back while drawing the weapon.
  const current = l.arm.quaternion.clone().multiply(l.hand.quaternion).multiply(l.wrist.quaternion)
  blendArc(l.arm.quaternion, upper, amount, arcs?.arm)
  blendArc(l.hand.quaternion, fore, amount, arcs?.hand)
  const target = blendArc(current, palm, amount, arcs?.palm)
  l.wrist.quaternion.copy(l.arm.quaternion).multiply(l.hand.quaternion).invert().multiply(target)
}
function fingers(l, index, mixAmount) {
  if (!l.flex) return
  for (let i = 0; i < 4; i++) l.flex[i] = mix(l.flex[i] || 0, i === index ? 1 : 0, mixAmount)
}
function palmPoint(l) {
  return grip
    .clone()
    .applyQuaternion(l.wrist.quaternion)
    .add(l.wrist.position)
    .applyQuaternion(l.hand.quaternion)
    .add(l.hand.position)
    .applyQuaternion(l.arm.quaternion)
    .add(l.arm.position)
}
export function placeHand(l, p, amount, profile, arcs) {
  const co = cos(p.pitch),
    sn = sin(p.pitch)
  const orient = frame(V(0, l.s * co, l.s * sn), V(0, sn, -co)).multiply(Q(0, -l.s * p.roll, 0))
  if (!l.handFrame) orient.multiply(Q(PI, l.s * PI * 0.5, 0).invert())
  const high = profile.flow === 'overhead' || profile.flow === 'power'
  const raised = profile.key === 'sakura' ? 0.27 : 0.94
  const elbow = high && l.s !== profile.lead ? raised : profile.flow === 'circle' ? 0.37 : 0
  solve(l, V(p.x, p.y, p.z), orient, amount, p.elbow ?? elbow, arcs)
  if (l.flex) {
    const sign = p.sign,
      open = p.open * (1 - sign)
    const target = [open, 1 - sign - open, sign, 0]
    for (let i = 0; i < 4; i++) l.flex[i] = mix(l.flex[i] || 0, target[i], amount)
  }
}
function punch(l, target, amount, open) {
  const dir = target.clone().sub(l.arm.position).normalize()
  const x = V(0, 1, 0).addScaledVector(dir, -dir.y).normalize().multiplyScalar(l.s)
  const orient = frame(x, dir)
  if (!l.handFrame) {
    // Naruto's original hand points down the forearm along -Y.
    orient.multiply(
      new Quaternion()
        .setFromRotationMatrix(new Matrix4().makeBasis(V(0, 0, -l.s), V(0, -1), V(-l.s, 0, 0)))
        .invert(),
    )
  }
  solve(l, target, orient, amount)
  fingers(l, open ? 0 : 1, amount)
}
const legStrike = (a) => ['lowkick', 'kick', 'knee', 'heel'].includes(a)
function legPose(l, hip, knee, ankle, spread, weight, yaw = 0) {
  const apply = (node, rotation) => node.quaternion.slerp(rotation, weight)
  apply(l.leg, Q(hip, yaw, spread * l.s))
  apply(l.shin, Q(knee, 0, 0))
  apply(l.foot, Q(ankle, 0, 0))
}
function shoulders(a, { body, strike, inertia, t }) {
  const kick = legStrike(a.action)
  const over = a.action === 'double' || a.action === 'split'
  const side = ['left', 'back', 'rise'].includes(a.action) ? -1 : 1
  const rotate = a.action === 'circle' ? 0.19 : kick ? 0.29 : 0.45 + 0.32 * inertia
  const wind = 1 - blend(0.175, 0.46, t)
  const release = blend(0.46, 0.79, t)
  const yaw = side * (over ? 0.11 : rotate * (2 * body - 1) + 0.14 * strike)
  const lean = over
    ? mix(0.19, -0.48, body)
    : kick
      ? 0.12 + 0.115 * strike
      : 0.055 * wind - 0.08 - (0.14 + 0.112 * inertia) * strike - 0.078 * release
  const leanPitch = lean - (a.dive ? 0.39 : a.run ? 0.19 : 0) * strike
  const roll = side * ((kick ? 0.34 : 0.12) * strike - 0.096 * wind + 0.06 * release)
  const high = a.action === 'lowkick' ? 1.04 : a.action === 'heel' ? 1.78 : 1.55
  const knee = a.action === 'knee'
  // Chamber each kick first, then extend the shin, and refold on the way out.
  const up = blend(0.018, 0.317, t) * (1 - blend(0.53, 0.931, t))
  const snap = blend(0.286, 0.45, t) * (1 - blend(0.479, 0.692, t))
  const tuck = a.air ? (a.dive ? 1 - blend(0.325, 0.547, t) : 1) : 0
  return {
    yaw,
    pitch: leanPitch,
    roll,
    jump: tuck,
    drive: (a.run ? 0.139 : 0.055) * strike,
    leg: kick ? 1 : tuck,
    hip: kick ? mix(1.02 + up * 0.48, knee ? 2.16 : high, strike) : a.dive ? 0.29 : 0.51,
    knee: kick ? mix(-1.35 - 0.52 * up, knee ? -1.72 : -0.105, snap) : -0.76,
    ankle: kick ? mix(0.5, knee ? 0.29 : -0.124, snap) : 0.18,
    spread: kick ? 0.198 - 0.16 * strike : 0.17,
    lift: 0.91 + 0.56 * strike,
  }
}
function strikeBody(a, m, profile) {
  const kick = legStrike(a.action)
  const pose = shoulders(a, m)
  if (profile) {
    accentPose(pose, profile, a, m, kick)
    actionTorso(pose, profile, a, m, kick)
  }
  const keys = bladeKeys(a)
  if (keys) {
    const [, yaw, lean, roll] = bladeTrack(keys, 'stance', m.t, !!a.previous)
    const side = a.action === 'left' || a.turn < 0 ? -1 : 1
    // Let the shoulder lead the blade, stopping the rotation with the
    // opposite arm. Keep personal posture at both ends of the stroke.
    const style = .115 + .16 * (1 - m.strike)
    pose.yaw = mix(side * yaw * (a.action === 'cross' ? .22 : 1), pose.yaw, style)
    pose.pitch = mix(-lean - (a.run ? .085 * m.strike : 0), pose.pitch, style)
    pose.roll = mix(side * roll * (a.action === 'cross' ? .55 : 1), pose.roll, style)
  }
  // Drive the punching shoulder to the target, then bring it back with
  // the elbow. Keeping the shoulder turned drags a jab across the body.
  if (!a.air && !a.launcher && !a.turn && (
    a.gesture === 'right' || a.gesture === 'left' || (!a.gesture && a.action === 'punch')
  )) {
    pose.yaw *= 0.67 + 0.23 * m.strike - 0.24 * blend(0.52, 0.82, m.t)
    pose.roll -= (a.action === 'back' ? -1 : 1) * 0.092 * blend(0.45, 0.806, m.t)
  }
  // Stack the shoulder over the rising hip, then let the chest open
  // behind the fist. A descending blow drives the chest down instead.
  if (a.launcher || (a.action === 'punch' && a.gesture === 'upper')) {
    pose.pitch += -0.19 * (1 - blend(0.23, 0.455, m.t)) +
      0.26 * blend(0.27, 0.58, m.t) * (1 - blend(0.59, 0.89, m.t))
    pose.roll += 0.12 * m.strike
  } else if (a.action === 'double') {
    pose.pitch += 0.12 * (1 - blend(0.23, 0.42, m.t)) - 0.14 * blend(0.42, 0.605, m.t)
  }
  pose.aim = 0
  pose.sweep = 0
  if (!kick || a.air) return pose
  // Lift the thigh first, extend the shin last and keep the high line
  // through the actual contact frame even at 30 Hz. A knee stays folded,
  // with the heel behind it. The supporting leg is handled by ground IK.
  const knee = a.action === 'knee'
  const low = a.action === 'lowkick'
  const heel = a.action === 'heel'
  const set = blend(0.134, 0.415, m.t) * (1 - blend(0.526, 0.78, m.t))
  // Very short low kicks need at least 42 ms to unfold. Begin the
  // extension earlier, after the hand-off, and keep contact at 45%.
  const start = low && a.duration > 0 ? clamp(.441 - .042 / a.duration, .218, .286) : .286
  const extend = blend(start, 0.441, m.t) * (1 - blend(0.528, 0.705, m.t))
  pose.hip = mix(pose.hip, low ? 1.238 : knee ? 2.169 : heel ? 2.214 : 2.368, set)
  pose.knee = mix(pose.knee, knee ? -2.529 : -0.129, knee ? set : extend)
  pose.ankle = mix(pose.ankle, knee ? -0.402 : low ? -0.123 : heel ? -0.24 : -0.523, set)
  pose.spread = mix(pose.spread, low ? 0.079 : 0.045, set)
  pose.aim = heel ? 0 : set
  if (low && a.branch === 'sweep') {
    // Whip the shin across both flanks at ankle height. Cross the locked
    // target at the normal contact frame and fold the knee on the exit.
    const chamber = blend(0.11, 0.294, m.t) * (1 - blend(0.29, 0.465, m.t))
    const follow = blend(0.445, 0.601, m.t) * (1 - blend(0.605, 0.872, m.t))
    pose.sweep = -1.03 * chamber + 1.07 * follow
    pose.yaw += 0.44 * (follow - chamber)
    pose.pitch -= 0.24 * set
    pose.knee = mix(pose.knee, -0.23, blend(0.23, 0.355, m.t) * (1 - blend(0.581, 0.69, m.t)))
  }
  return pose
}
function combatPose(rig, state, a, profile) {
  const { chest, waist, skull, limbs } = rig
  const p = sampleStrike(a, (hit, m) => strikeBody(hit, m, profile))
  const weight = strikeWeight(a)
  const changeY = (p.yaw - chest.rotation.y - waist.rotation.y) * weight
  const changeX = (p.pitch - chest.rotation.x) * weight
  chest.rotation.y += changeY
  chest.rotation.x += changeX
  chest.rotation.z += weight * p.roll
  if (skull) {
    skull.rotation.y -= 0.72 * changeY
    skull.rotation.x -= 0.62 * changeX
    skull.rotation.z -= 0.46 * p.roll * weight
  }
  // The stride solver owns grounded contact. Keep any added translation in
  // the air, where a lead knee or a diving weapon carries the hips forward.
  const airborne = state.grounded ? clamp((state.impact || 0) / 0.18) : 1
  waist.position.z -= p.drive * weight * airborne
  const aim = (0.117 - waist.rotation.y) * p.aim + p.sweep
  waist.rotation.y += a.spin || 0
  if (p.leg > 0) legPose(limbs[1], p.hip, p.knee, p.ankle, p.spread, weight * p.leg, aim)
  if (p.jump > 0)
    legPose(limbs[0], p.lift, p.fold ?? -1.58, 0.35, p.openHip ?? 0.27, weight * p.jump * airborne)
}

// Stack one forearm just ahead of the other to cover the jaw and sternum.
// The wrists yield towards the chest as the knees absorb a blocked strike.
export function coverFace(rig, armed = false) {
  const { block, parry } = rig
  if (!(block > 0.001)) return
  const lead = armed ? -1 : (styleOf(rig.key)?.lead ?? 1)
  for (const limb of rig.limbs) {
    if (armed && limb.s > 0) continue
    const front = limb.s === lead
    const target = {
      x: limb.s * (front ? 0.046 : 0.116),
      y: (front ? 0.708 : 0.653) + 0.018 * parry,
      z: (front ? -0.404 : -0.274) + 0.046 * parry,
      pitch: 1.17,
      roll: 0.27,
      sign: 0,
      open: 0,
    }
    placeHand(limb, target, block, { lead })
  }
}
export function bareGuard(rig, hand, t, amount, profile = styleOf(rig.key)) {
  if (profile) {
    guardTorso(rig, profile, t, amount)
    for (const limb of rig.limbs) {
      const p = readyHand(guardPoint(limb.s, profile, t), limb.s, profile, t)
      placeHand(limb, p, amount, profile)
    }
    return
  }
  const open = hand === 'palm'
  const high = hand === 'kick' ? 0.067 : hand === 'smash' ? -0.041 : 0
  for (const limb of rig.limbs) {
    const s = limb.s,
      lead = s > 0
    const height = (lead ? 0.392 : 0.451) + high + 0.018 * sin(t * 4.4 + s)
    const reach = lead ? (open ? 0.438 : 0.351) : 0.226
    const side = open ? 0.222 : lead ? 0.177 : 0.147
    punch(limb, V(s * side, height, -reach), amount, open)
  }
}
// The free hand stays near the cheek during a direct punch. A hook travels
// around the guard, whereas a palm drive cuts straight down the centre.
function barePath(s, a, { hand, strike, inertia, t }) {
  const { kind, action } = a
  const open = kind === 'palm'
  const chamber = 1 - blend(0.18, 0.409, t)
  const follow = blend(0.45, 0.7, t)
  let x = s * 0.175,
    y = 0.426,
    z = -0.257
  if (action === 'double') {
    x = s * (0.081 + 0.036 * follow)
    y = mix(0.852, 0.073, hand)
    z = -0.246 - 0.274 * strike
  } else if (action === 'circle') {
    x = s * (0.37 + 0.219 * strike)
    y = 0.386 + s * 0.079 * (1 - 2 * hand)
    z = -0.206 - 0.118 * strike
  } else if (action === 'both' || (action === 'punch' && s > 0) || (action === 'back' && s < 0)) {
    const hook = action === 'back' && !open
    const curve = sin(hand * PI)
    x = s * (0.191 + 0.051 * chamber - 0.091 * strike + (hook ? 0.18 * curve - 0.161 * follow : 0))
    y = 0.409 + strike * (a.air ? 0.159 : open ? 0.055 : 0.136) - 0.052 * chamber * inertia + 0.059 * follow
    z = -0.292 + (0.034 + 0.061 * inertia) * chamber - (hook ? 0.18 : 0.254) * strike
    if (a.launcher) {
      y = mix(0.065, 0.828, hand) + 0.116 * strike
      z = -0.157 - 0.358 * strike - 0.127 * follow
    }
  } else if (legStrike(action)) {
    x = s * (0.258 + 0.243 * strike)
    y = 0.296 + 0.104 * s - 0.091 * s * strike
    z = -0.182 + 0.132 * strike + 0.207 * s * strike
  } else if (!open) {
    x = s * (0.158 - 0.046 * strike)
    y += 0.146 * strike
    z += 0.064 * strike
  }
  return { x, y, z }
}

// Hands are authored in chest space. A full shoulder turn used to send
// the fist across the opponent before the hit. Project just the lateral
// error back into chest space; the existing two-link solve limits reach.
const lateral = V(), origin = V(), chestFrame = new Quaternion()
function lineUp(hand, side, a, t) {
  const paired = a.action === 'both' || a.action === 'double'
  if (a.turn) return
  if (!paired && a.action !== (side > 0 ? 'punch' : 'back')) return
  if (!paired && a.gesture === 'elbow' && !a.launcher) return
  const hook = a.gesture === 'hook' || a.gesture === 'swing' || a.gesture === 'claw' ||
    a.gesture === 'rake' || (!a.gesture && a.action === 'back')
  const onLine = hook
    ? blend(0.217, 0.435, t) * (1 - blend(0.45, 0.703, t))
    : blend(0.132, 0.441, t) * (1 - blend(0.525, 0.871, t))
  const delta = side * (paired ? 0.089 : 0.024) - origin.x - lateral.dot(hand)
  const shift = clamp(delta, -0.48, 0.48) * onLine * (hook ? 0.64 : 0.93)
  hand.x += shift * lateral.x
  hand.y += shift * lateral.y
  hand.z += shift * lateral.z
}
export function bareStrike(rig, state, release, profile = styleOf(rig.key)) {
  if (!release?.sword) return
  combatPose(rig, state, release, profile)
  // A quick opener still needs time to rotate out of the running pose.
  // Read the same clock before and after the rival's telegraphed wind-up.
  const phase = phaseOf(release)
  const amount =
    profile && !release.previous && phase < 0.4
      ? blend(0, clamp(0.077 / release.duration, 0.237, 0.4), phase)
      : strikeWeight(release)
  origin.copy(rig.chest.position).applyQuaternion(rig.waist.quaternion).add(rig.waist.position)
  lateral.set(1, 0, 0).applyQuaternion(chestFrame.copy(rig.waist.quaternion).multiply(rig.chest.quaternion).invert())
  for (const limb of rig.limbs) {
    if (profile && release.gesture) {
      const p = sampleStrike(release, (a, m) => {
        const kick = legStrike(a.action)
        const hand = bareMotion(profile, limb.s, a, m, kick)
        if (kick && !a.air && limb.s > 0) {
          // Pull the fist to the ribs as the knee comes up. A longer
          // kick sends the arm back past the hip for counterbalance.
          const tuck = a.action === 'knee'
          const low = a.action === 'lowkick'
          const pull = m.strike * (tuck ? 0.94 : low ? 0.35 : 0.76)
          // Lower the fist before it swings back. A diagonal shortcut
          // from a face-high guard would take it through the shoulder.
          const lower = blend(0.06, 0.266, m.t) * (1 - blend(0.633, 0.902, m.t))
          hand.x = mix(hand.x, tuck ? 0.254 : 0.397, 0.66 * lower + 0.34 * pull)
          hand.y = mix(hand.y, tuck ? 0.32 : low ? 0.217 : 0.165, lower)
          hand.z = mix(hand.z, tuck ? -0.084 : 0.211, pull)
          hand.pitch = mix(hand.pitch, tuck ? 0.38 : -0.66, pull)
          if (tuck) hand.open *= 1 - pull
        }
        bareAccent(hand, limb.s, profile, a, m, kick)
        lineUp(hand, limb.s, a, m.t)
        return hand
      })
      placeHand(limb, p, amount, profile)
      continue
    }
    const p = sampleStrike(release, (a, m) => {
      const hand = barePath(limb.s, a, m)
      rig.duelMotion?.strike(hand, limb.s, a, m)
      lineUp(hand, limb.s, a, m.t)
      return hand
    })
    punch(limb, V(p.x, p.y, p.z), amount, release.kind === 'palm')
  }
}

// The free blade folds away from a one-sided stroke, with its point
// trailing outside the elbow. A cross cut passes one edge above the other.
function bladePath(s, kind, a, m, keys, length) {
  const { t, strike } = m
  const cross = a.action === 'cross'
  const circle = a.action === 'circle' || a.edge === 'wheel'
  const free = !cross && (s < 0) !== (a.action === 'left')
  if (free) {
    return {
      side: .38 + .13 * strike, height: .29 - .12 * strike, reach: .15 - .36 * strike,
      angle: s * (1.35 + .91 * strike), tilt: .4 - .53 * strike, twist: .12 + .3 * strike,
    }
  }
  const [x, y, z] = bladeTrack(keys, 'wrist', t, !!a.previous)
  const [yaw, elevation, twist] = bladeTrack(keys, 'edge', t, !!a.previous)
  const power = kind === 'heavy' || kind === 'hook'
  const p = {
    side: x * (power ? .84 : 1),
    height: y + (cross ? s * .103 : 0),
    reach: -z + (power ? .037 * (1 - strike) : 0),
    angle: s * yaw * (power ? .91 : 1),
    tilt: elevation - clamp(a.pitch || 0, -.42, .48) * strike * .31,
    twist: (twist - PI) * (power ? .69 : 1),
  }
  if (circle) {
    p.angle *= a.turn < 0 ? -1 : 1
    if (a.edge === 'wheel') {
      p.height -= .125 * strike
      p.tilt -= .11 * strike
    }
  }
  if (cross) {
    p.angle -= s * .49 * blend(.35, .63, t)
    p.reach -= s * .042 * strike
  }
  // The angle is in facing space. A buffered spin is already almost
  // complete at contact, but the remaining fraction differs per weapon.
  const lock = blend(.21, .45, t) * (1 - blend(.45, .68, t))
  const heading = edgeTurn(a)
  const arc = circle ? .32 * (power ? .91 : 1) * (a.turn < 0 ? -1 : 1) : 0
  const lateral = cross ? .12 : a.action === 'rise' ? .16 : .068
  const reverse = a.turn < 0 ? Math.atan2(.32, length || 1) : 0
  p.angle += (heading + arc - s * lateral - reverse) * lock
  return p
}

// A wide weapon moves from the elbow. Faster implements snap at the wrist.
// Each edge passes through the target at 45%, independently of hand lag.
function cutPath(s, kind, a, { arc, hand, strike, inertia }) {
  const { action } = a
  const twin = kind === 'twins' || kind === 'claws'
  if (legStrike(action) || (twin && ['cut', 'left', 'jab'].includes(action) && s > 0 !== (action !== 'left')))
    return { side: 0.45, height: 0.303, reach: -0.131, angle: s * 1.93, tilt: 0.32, twist: 0.166 }
  const x = arc * 2 - 1
  const drive = hand * 2 - 1
  const lag = (hand - arc) * inertia
  const reach = action === 'jab' ? 0.185 + 0.367 * strike : 0.27 + 0.207 * strike + 0.023 * inertia
  let height, side, angle, tilt, twist
  if (action === 'jab') {
    side = 0.315 - 0.221 * strike
    height = 0.327 + 0.082 * strike
    angle = s * (0.621 - 0.621 * strike)
    tilt = 0.074 + 0.16 * (1 - strike)
    twist = 0.29 * strike
  } else if (action === 'split') {
    height = mix(0.883, 0.111, hand)
    side = 0.226 - 0.112 * strike
    angle = s * (0.274 - 0.291 * arc)
    tilt = mix(1.812, -1.069, arc) - (a.dive ? 0.44 : 0)
    twist = 0.081 - 0.19 * arc
  } else if (action === 'rise') {
    side = -0.056 + 0.486 * hand
    height = mix(0.084, 0.643, hand)
    angle = s * (1.281 + 0.183 * inertia) * x
    if (a.step === 1) angle += s * 0.658 * (1 - blend(0.07, 0.438, arc))
    tilt = (0.772 + 0.146 * inertia) * x - 0.19 * lag
    twist = -0.541 - 0.202 * arc
  } else {
    const circle = action === 'circle',
      cross = action === 'cross'
    side = mix(circle ? 0.367 : 0.469, cross ? 0.05 : circle ? 0.217 : -0.071, hand)
    height =
      action === 'low'
        ? 0.064
        : circle
          ? 0.416 - 0.071 * drive
          : mix(0.579, 0.143, hand) + (cross ? s * 0.077 : 0)
    // Most of a circular cut comes from the waist. Avoid a second,
    // simultaneous full sweep of the blade in the opposite direction.
    angle = circle ? s * (0.36 - 0.282 * x) : -s * (cross ? 0.983 * x + 0.535 : (1.243 + 0.239 * inertia) * x)
    tilt = action === 'low' ? -0.287 : circle ? 0.067 - 0.113 * x : -0.537 * x + 0.302 * lag
    twist = action === 'hook' ? 1.01 : action === 'low' ? 1.39 : 0.416 + 0.355 * arc
  }
  tilt -= clamp(a.pitch || 0, -0.52, 0.62) * strike
  return { side, height, reach, angle, tilt, twist }
}
function handPath(s, kind, t, travel, attack) {
  const long = ['pole', 'hook', 'heavy', 'wind'].includes(kind)
  const { run, flight } = travel
  const paired = kind === 'heavy' || kind === 'pole'
  const idle = V(
    s * (paired ? 0.19 : long ? 0.366 : 0.333),
    0.174 + 0.014 * sin(t * 2.7),
    paired ? -0.386 : -0.248,
  )
  idle.lerp(V(s * 0.386, 0.117, 0.164), mix(run, 1, flight))
  const out = long ? 1.174 : 0.774
  let azimuth = s * (out + 0.59 * run),
    elevation = long ? 0.68 : 0.294
  if (kind === 'sand') {
    // Let the blade fall away from the face and the shoulder strap at rest.
    azimuth = s * (0.57 + 0.65 * run)
    elevation = -0.27 + 0.041 * sin(t * 2.7)
  }
  if (kind === 'hook') elevation = 1.198
  if (kind === 'twins') azimuth = 0.938 * s
  if (kind === 'knife' || kind === 'claws') elevation = -0.343
  azimuth = mix(azimuth, 2.316 * s, flight)
  elevation = mix(elevation, 0.442, flight)
  let roll = kind === 'wind' ? 0.42 : 0
  if (travel.profile) {
    const angles = { azimuth, elevation, roll }
    armedGuard(idle, angles, travel.key, s, t, travel, travel.profile)
    ;({ azimuth, elevation, roll } = angles)
  }
  // Lower a drawn blade without changing the contact point under the
  // fingers. Polearms and heavy swords retain their two-handed support.
  const ease = travel.ease
  if (ease > .001 && !paired && kind !== 'hook') {
    const { key } = travel
    const kunai = kind === 'knife' || kind === 'claws'
    const fan = kind === 'wind'
    const side = key === 'sasuke' ? .338 : key === 'itachi' ? .297 : .36
    const lift = key === 'kakashi' ? .035 : key === 'minato' ? .087 : -.034
    const wave = sin(t * 1.83 + s)
    idle.lerp(V(s * side, (fan ? .111 : lift) + .009 * wave, fan ? .038 : -.093 - .035 * wave), ease)
    const angle = key === 'sasuke' ? .61 : fan ? 1.08 : .62 + .17 * azimuth * s
    azimuth = mix(azimuth, s * angle, ease)
    elevation = mix(elevation, (fan ? 1.27 : kunai ? -1.02 : -.455) + .023 * wave, ease)
    roll = mix(roll, fan ? .16 : .23 * s, ease)
  }
  if (travel.block > 0.001) {
    // Intercept on the diagonal, with paired weapons at different depths.
    // The usual grip solver still owns the hand and the weapon together.
    const brace = travel.block
    idle.lerp(V(s * 0.224, 0.336, (s > 0 ? -0.417 : -0.295) + 0.052 * travel.parry), brace)
    azimuth = mix(azimuth, -s * 1.152, brace)
    elevation = mix(elevation, 0.776 + 0.123 * travel.parry, brace)
  }
  if (attack) {
    const weight = strikeWeight(attack)
    const link = transition(attack)
    const p = sampleStrike(attack, (a, m) => {
      const keys = bladeKeys(a)
      const base = keys ? bladePath(s, kind, a, m, keys, travel.length) : cutPath(s, kind, a, m)
      const path = bladeMotion(base, travel.key, s, a, m)
      return armedAccent(path, s, travel.profile, a, m)
    }, link)
    // Roll the grip over into the reverse cut. The tip traces a loop at
    // the flank while the arm folds, then the wrist sends it back out.
    if (link && bladeKeys(link.first) && bladeKeys(link.second)) {
      const { amount } = link
      // Bring the hilt in rather than dragging an extended arm directly
      // between guards. The point draws a loop around the outside shoulder.
      const fold = sin(PI * amount) ** 2
      const high = blend(.42, .59, p.height)
      p.height += mix(.112, .07, high) * fold
      p.reach -= .097 * fold
      p.angle += s * .286 * (2 * amount - 1) * fold
      p.tilt += mix(.29, -.42, high) * fold
      p.twist += .33 * fold
    } else if (link && !attack.air && (kind === 'sword' || kind === 'heavy' || kind === 'knife')) {
      const { first, second, amount } = link
      if (first.action === 'cut' && second.action === 'rise') {
        const curl = 4 * amount * (1 - amount)
        p.height += 0.079 * curl
        p.reach -= 0.077 * curl
        p.angle -= s * (0.32 - 0.28 * amount) * curl
        p.tilt += 0.31 * (1 - amount) * curl
        p.twist -= 0.213 * curl
      }
    }
    idle.lerp(V(s * p.side, p.height, -p.reach), weight)
    azimuth = mix(azimuth, p.angle, weight)
    elevation = mix(elevation, p.tilt, weight)
    roll = mix(roll, p.twist, weight)
  }
  return { target: idle, azimuth, elevation, roll }
}
function hold(limb, tool, item, frameQ, t, travel, attack, draw) {
  const { s } = limb
  const { target, azimuth, elevation, roll } = handPath(s, item.kind, t, travel, attack)

  // Express the sword in the fighter's facing frame. When turning a full
  // circle the extra spin is retained on the waist, outside this frame.
  // Pitch before yaw, keeping the wrist roll continuous as the blade
  // passes vertically overhead on a descending cut.
  const path = Q(0, PI / 2 - azimuth, elevation).premultiply(frameQ)
  const crossbar = item.kind === 'pole'
  const support =
    (1 - travel.flight) * (1 - travel.block) * clamp(1 - 1.5 * travel.run) * (attack ? 1 - strikeWeight(attack) : 1)
  if (crossbar && support > 0) {
    const rest = travel.staff
    path.slerp(rest ? Q(0, rest.yaw, rest.pitch) : Q(0, 0.098, 0.389), support)
    target.lerp(rest ? V(rest.x, rest.y, rest.z) : V(0.158, 0.307, -0.361), support)
  }
  travel.duelMotion?.grip(s, item.kind, target, path, draw)
  const orient = path.clone().multiply(Q(roll, 0, 0))
  const palm = path.multiply(s > 0 ? Q(PI, 0, 0) : Q(0, 0, PI))
  const open = blend(0.11, 0.86, draw)
  const arc = sin(draw * PI)
  target.y += 0.405 * arc
  target.x += s * 0.127 * arc
  const arcs = s > 0 ? travel.right : travel.left
  solve(limb, target, palm, open, 0, arcs)
  fingers(limb, 3, open)
  const [offset, rest] = tool.userRest
  const pt = palmPoint(limb)
  tool.position.copy(offset).lerp(pt, draw)
  tool.position.x += s * 0.32 * arc
  tool.position.y += 0.241 * arc
  blendArc(tool.quaternion.copy(rest), orient, draw, arcs.tool)
  if (item.model === 'wind') tool.scale.y = 0.112 + 0.888 * draw
  if (item.model === 'morph') {
    tool.visible = draw > 0.008
    tool.position.copy(pt)
    tool.quaternion.copy(orient)
    tool.scale.set(draw * (1 + (attack?.action === 'jab' ? 0.34 * timing(attack).strike : 0)), draw, draw)
  }
  if (item.model === 'sand' || item.model === 'bone') {
    tool.visible = draw > 0.008
    tool.scale.setScalar(Math.max(0.003, draw))
  }
}

// Heavy blades and poles brace against the second palm. Let the support
// hand go when the leading arm reaches too far to maintain a safe grip.
function brace(limb, tool, item, draw, previous, dt) {
  const pt = V(item.kind === 'heavy' ? -0.186 : -0.347, 0, 0)
    .applyQuaternion(tool.quaternion)
    .add(tool.position)
  const palm = tool.quaternion.clone().multiply(Q(0, 0, PI))
  const target = pt.clone().sub(grip.clone().applyQuaternion(palm))
  const near = target.distanceTo(limb.arm.position)
  const weight = blend(0.7, 1, draw) * blend(0.654, 0.49, near) * blend(-0.074, -0.24, pt.z)
  solve(limb, target, palm, weight)
  fingers(limb, 3, weight)
  // When the butt passes behind the forearm, release the grip progressively.
  // Interpolate the free wrist in chest space so a change of elbow pole
  // cannot cause a 180° flip while tracking a moving handle.
  const upper = limb.arm.quaternion,
    lower = limb.hand.quaternion,
    wrist = limb.wrist.quaternion
  const orient = upper.clone().multiply(lower).multiply(wrist)
  const pose = [upper, lower, orient]
  for (let i = 0; i < pose.length; i++) {
    const q = pose[i]
    if (!previous[i]) previous[i] = q.clone()
    const d = previous[i].angleTo(q)
    const limit = i === 2 ? 24 : 21
    if (d > 1e-6) previous[i].slerp(q, Math.min(1 - Math.exp(-dt * 57), (limit * dt) / d))
    q.copy(previous[i])
  }
  wrist.copy(upper).multiply(lower).invert().multiply(orient)
}

function puppeteer(rig, puppet, t, attack, draw, character) {
  const { model, bundle, arms, lines, strings } = puppet
  model.visible = strings.visible = draw > 0.07
  bundle.visible = draw <= 0.07
  if (!model.visible) return
  const { strike, weight } = attack ? timing(attack) : { strike: 0, weight: 0 }
  const fine = character === 'sasori'
  const move = fine ? sin(2.84 * t) * 0.037 : sin(3.21 * t) * 0.082
  const x = attack
    ? mix(
        0.494,
        sampleStrike(attack, (a, m) => ({ offset: a.action === 'hook' ? (m.arc - 0.5) * 2.8 : 0.655 }))
          .offset,
        weight,
      )
    : 0.494
  model.position.set(x * (fine ? 0.73 : 1.13), (fine ? 0.395 : 0.264) + move, -draw * (1.234 + 1.55 * strike))
  model.rotation.set(0.095 - 0.287 * strike, 0.147 + 0.744 * move, 0.37 * move)
  model.scale.setScalar(draw)
  for (const limb of rig.limbs) {
    solve(
      limb,
      V(
        (fine ? 0.176 : 0.294) * limb.s + (fine ? 0.063 : -0.051) * strike,
        (fine ? 0.45 : 0.31) + limb.s * move,
        (fine ? -0.22 : -0.329) - (fine ? 0.146 : 0.196) * strike,
      ),
      Q(-1.32 + move * 3, (fine ? 0.36 : 0.08) * limb.s, -0.057 + limb.s * move),
      draw,
    )
    fingers(limb, 0, draw)
  }
  for (const [i, { joint, s, j }] of arms.entries()) {
    joint.rotation.set(0.21 * cos(t * 3 + s + j), s * (0.12 + 0.68 * strike), s * (j ? -1 : 0.878) + move)
    const thread = lines[i]
    const end = joint.position
      .clone()
      .multiplyScalar(draw)
      .applyQuaternion(model.quaternion)
      .add(model.position)
    const palm = palmPoint(rig.limbs[s > 0 ? 1 : 0])
    palm.x += j ? 0.026 : -0.023
    const d = end.sub(palm)
    thread.position.copy(palm)
    thread.scale.z = d.length()
    thread.quaternion.setFromUnitVectors(V(0, 0, 1), d.normalize())
  }
}

export function wield(root, mat, rig, character) {
  const profile = styleOf(character)
  const hand = school(character, false)
  let guard = 0
  const item = weaponFor(character)
  const rack = item && group(rig.chest)
  const book = character === 'kakashi' && rack ? pocketBook(rack, mat) : null
  const puppet = item?.kind === 'puppet' && makePuppet(rack, mat, character)
  const mount = (s) => {
    if (!item || puppet) return null
    const held = heldTool(item, s)
    const socket = makeWeapon(rack, mat, held)
    const [offset, angles] = toolMount(held, s)
    // Hide the stowed kunai behind the longer Akatsuki coat.
    if (character === 'itachi') offset.set(.125, .064, .096)
    socket.userRest = [offset, Q(...angles)]
    if (hasSheath(held)) {
      const sheath = makeSheath(rack, mat, item)
      sheath.position.copy(socket.userRest[0])
      sheath.quaternion.copy(socket.userRest[1])
    }
    return socket
  }
  const plates = item?.model === 'morph' ? armPlates(rig.limbs[1].hand, mat) : null
  const main = mount(1),
    off = item?.dual ? mount(-1) : null
  const arcs = () => ({
    arm: new Quaternion(),
    hand: new Quaternion(),
    palm: new Quaternion(),
    tool: new Quaternion(),
  })
  const travel = {
    length: main?.userData.tip,
    left: arcs(),
    right: arcs(),
    run: 0,
    flight: 0,
    ease: 0,
    key: character,
    duelMotion: rig.duelMotion,
    profile,
    staff: item?.kind === 'pole' ? staffRest(character) : null,
  }
  const supportPose = []
  let drawn = !!item
  let progress = drawn ? 1 : 0,
    needsMount = true
  return {
    get blade() {
      return drawn ? main || puppet?.model : null
    },
    get offhand() {
      return drawn ? off : null
    },
    get drawn() {
      return drawn
    },
    setDrawn(value) {
      drawn = !!(value && item)
      return drawn
    },
    update(t, dt, state, release, cast) {
      const attack = release?.sword ? release : null
      if (book) book.visible = false
      const using = drawn && (attack || !(cast > 0 || release || state.climb))
      // Raise the lead hand before striking. Open palms, tucked elbows
      // and the higher guard of a kicker share the two-link arm solver.
      const ready =
        state.combat &&
        cast <= 0 &&
        (!release || attack) &&
        state.grounded &&
        !state.dash &&
        !state.climb
      const circle = movingGuard(state)
      const weight = ready ? 1 - (1 - 0.88 * circle) * clamp(state.velocity / 5.2) : 0
      guard = mix(guard, weight, 1 - Math.exp(-dt * (ready ? 13 : 26)))
      const stance = guard * (1 - clamp(state.flinch || 0))
      if (stance > 0.004 && !drawn && (!release || attack) && cast <= 0)
        bareGuard(rig, hand, t, stance, profile)
      if (!drawn && (!release || attack) && cast <= 0) coverFace(rig)
      if (attack && !drawn) bareStrike(rig, state, attack, profile)
      if (!item) return
      // A dash can start or stop within a single frame. Dampen only the
      // travelling guard; a strike still reaches full extension on time.
      const moving = clamp(state.velocity / 9) * (1 - 0.78 * circle)
      const calm = state.grounded && !state.combat && !state.dash && !state.climb && !state.flight &&
        !attack && !release && cast <= 0 && !state.flinch && using
      travel.ease = mix(travel.ease, calm ? 1 - blend(.08, 3.5, state.velocity) : 0,
        1 - Math.exp(-dt * (calm ? 8 : 20)))
      travel.block = rig.block || 0
      travel.parry = rig.parry || 0
      const flying = state.flight || state.dash ? 1 : 0
      travel.run = mix(travel.run, moving, 1 - Math.exp(-dt * (moving > travel.run ? 13 : 9)))
      travel.flight = mix(travel.flight, flying, 1 - Math.exp(-dt * (flying ? 14 : 10)))
      const rate = attack ? 13 : cast > 0 ? 8 : 4.29
      const wasDrawing = progress > 0
      progress = clamp(progress + dt * (using ? rate : -rate))
      const draw = smooth(progress)
      if (plates) {
        plates.scale.setScalar(Math.max(0.001, draw))
        plates.visible = draw > 0.01
      }
      if (drawn && profile && stance > 0.004 && (!release || attack) && cast <= 0)
        guardTorso(rig, profile, t, stance)
      if (attack && drawn) combatPose(rig, state, attack, profile)
      if (puppet) return puppeteer(rig, puppet, t, attack, draw, character)
      const frameQ = rig.waist.quaternion.clone().multiply(rig.chest.quaternion).invert()
      if (attack?.spin) frameQ.multiply(Q(0, attack.spin, 0))
      if (wasDrawing || progress > 0 || needsMount) {
        needsMount = false
        hold(rig.limbs[1], main, item, frameQ, t, travel, attack, draw)
        if (off) hold(rig.limbs[0], off, item, frameQ, t, travel, attack, draw)
        else if (profile) {
          const rest = (1 - travel.run) * (1 - travel.flight)
          const guard = readyHand(guardPoint(-1, profile, t), -1, profile, t, true)
          const weight = attack ? strikeWeight(attack) : 0
          const relaxed = travel.ease > .001 && idleHand(guard, character, t, travel.ease, book, rig)
          let amount = relaxed ? rest : rest * (1 - travel.ease)
          if (book && (attack || cast > 0 || !using || state.combat)) book.visible = false
          if (attack) {
            const { x, y, z, strike } = sampleStrike(attack, (a, m) => {
              const keys = bladeKeys(a)
              if (keys) {
                const [x, y, z] = bladeTrack(keys, 'free', m.t, !!a.previous)
                return { x, y, z, strike: m.strike }
              }
              const spread = profile.turn * m.strike
              return { x: -.266 - .243 * spread, y: .341 - .224 * spread, z: -.174 + .476 * spread, strike: m.strike }
            })
            guard.x = mix(guard.x, x, weight)
            guard.y = mix(guard.y, y, weight)
            guard.z = mix(guard.z, z, weight)
            guard.pitch = mix(guard.pitch, 0.23 - 0.64 * strike, weight)
            if (character === 'itachi' || character === 'gaara' || character === 'kakashi') {
              const seal = character === 'itachi'
              const close = weight * (seal ? 1 : 0.68)
              guard.x = mix(guard.x, seal ? -0.053 : -0.16, close)
              guard.y = mix(guard.y, seal ? 0.463 : 0.332 + 0.104 * strike, close)
              guard.z = mix(guard.z, -0.242, close)
              guard.pitch = mix(guard.pitch, seal ? 1.33 : 0.68, close)
            }
            if (character !== 'itachi') guard.sign *= 1 - weight
            guard.open = mix(guard.open, 0.68, weight)
            amount = mix(rest, 1, weight)
          }
          if (amount * draw > 0.001) placeHand(rig.limbs[0], guard, amount * draw, profile, travel.left)
          if (book?.visible) {
            const { wrist, hand, arm } = rig.limbs[0]
            book.position.add(wrist.position.clone().applyQuaternion(hand.quaternion)
              .add(hand.position).applyQuaternion(arm.quaternion).add(arm.position))
          }
        } else if (attack && drawn) {
          const { weight, strike } = timing(attack)
          const target = V(-0.376 - 0.117 * strike, 0.289 - 0.142 * strike, -0.117 + 0.256 * strike)
          punch(rig.limbs[0], target, weight, true)
        }
        if (!off && drawn) coverFace(rig, true)
        if (item.kind === 'heavy' || item.kind === 'pole')
          brace(rig.limbs[0], main, item, draw, supportPose, dt)
        if (draw === 0) {
          supportPose.length = 0
          for (const data of [travel.left, travel.right])
            for (const arc of Object.values(data)) arc.identity()
        }
      }
    },
    dispose() {
      plates?.removeFromParent()
      plates?.geometry.dispose()
      rack?.removeFromParent()
      rack?.traverse((o) => o.geometry?.dispose())
    },
  }
}
