import { mix, sin, cos, PI } from './geo.js'
import { ease, sampleStrike, strikeWeight } from './strikeMotion.js'
import { bladeKeys, bladeTrack } from './bladePose.js'

// Keep the guard up while circling or backing off. Only an actual forward
// sprint needs the long running stride and the arms swept behind the body.
export function movingGuard(state) {
  if (!state.combat || state.locked === false || !state.grounded || state.climb || state.dash) return 0
  return 1 - ease(4.5, 8.5, state.velocity * Math.max(0, state.forward ?? 1))
}

// During a shuffle the knees stay bent. A short loaded section has the
// exact ground speed of the root. The returning foot clears the floor and
// lands just outside its hip, without crossing the other leg on a strafe.
export function shuffleStep(goal, u, span, stride, s, lead, step, run, amount) {
  const reach = 0.5 * span * stride
  let shift = reach - u * stride
  let lift = 0
  if (u > span) {
    const t = (u - span) / (1 - span)
    // Match travel velocity briefly on both sides of toe-off and touch-down.
    const lip = Math.min(0.13, 0.048 / ((1 - span) * stride))
    const tip = 0.5 * lip * (1 - span) * stride
    const edge = Math.min(t, 1 - t)
    if (edge < lip) shift = Math.sign(t - 0.5) * (reach + tip * (1 - (1 - edge / lip) ** 2))
    else shift = (reach + tip) * (2 * ease(lip, 1 - lip, t) - 1)
    lift = sin(PI * t) ** 2 * (0.101 + 0.088 * run)
  }
  goal.left = mix(goal.left, s * (0.234 + 0.013 * run) + shift * step.side, amount)
  goal.f = mix(goal.f, s * lead * (0.127 + 0.04 * Math.abs(step.side)) + shift * step.fore, amount)
  goal.lift = mix(goal.lift, lift, amount)
  goal.toe = mix(goal.toe, -1.02 * lift, amount)
}

// Ground reaction precedes the contact frame. The pelvis coils over the
// back foot, leads the shoulder, then absorbs the follow-through. A kick
// frees the right leg, so the support must stay over the opposite sole.
function transfer(a, { t, inertia }, impulse) {
  const kick = ['lowkick', 'kick', 'heel', 'knee'].includes(a.action)
  const sign = ['back', 'left', 'rise'].includes(a.action) ? -1 : 1
  const load = 1 - ease(0.113, 0.375, t)
  const push = ease(0.128, 0.46, t) * (1 - ease(0.53, 0.924, t))
  const settle = ease(0.437, 0.64, t) * (1 - ease(0.64, 0.962, t))
  // The rear heel comes off the floor before extension. Keep the weight
  // on the toe briefly as the shoulders turn through, then lower it last.
  const toe = ease(0.086, 0.393, t) * (1 - ease(0.585, 0.976, t))
  const mass = Math.max(inertia, a.swing === 2 ? 0.72 : 0)
  // Keep the legs compressed until a rising blow can drive upwards. The
  // sinking finish of a hammer and a sweep use the opposite weight shift.
  const rise = a.launcher || (a.action === 'punch' && a.gesture === 'upper')
  const sweep = a.branch === 'sweep' || a.action === 'low'
  const hammer = a.action === 'double' || a.action === 'split'
  const spring = rise ? 0.113 * (1 - ease(0.235, 0.47, t)) - 0.038 * push : 0
  const plant = sweep ? 0.092 * push : hammer ? 0.098 * ease(0.29, 0.54, t) * (1 - ease(0.58, 0.91, t)) : 0
  const chamber = kick ? 1 - ease(0.62, 0.96, t) : 0
  const keys = bladeKeys(a)
  const thrust = keys && a.action === 'jab'
  const effort = a.run ? 1 : thrust ? Math.max(.79, impulse) : impulse
  const reach = kick ? (a.action === 'knee' ? 0.18 : 0.117) : 0.106 + 0.041 * mass
  const shift = {
    turn: sign * (0.21 + 0.11 * mass) * (push + 0.44 * settle - 0.77 * load) +
      (sweep ? 0.24 * (settle - load) : 0),
    side: kick ? -0.116 * chamber : sign * (0.046 * load - 0.032 * push),
    reach: (reach + (rise ? 0.043 : 0)) * push - 0.057 * load + 0.027 * settle,
    drop:
      (0.058 + 0.043 * mass) * load +
      (0.055 + 0.041 * mass) * settle +
      (0.038 * effort - 0.047 * chamber) * push + spring + plant,
    heel: (1 - chamber) * toe * (0.32 + 0.15 * mass + (rise ? 0.27 : 0)),
    pivot: chamber * push,
    drive: effort * ease(0, 0.27, t) * (1 - ease(0.47, 0.81, t)),
    lift: effort * ease(0.01, 0.23, t) * (1 - ease(0.245, 0.438, t)),
  }
  if (keys) {
    // Let the pelvis begin the reversal before the shoulders, and keep
    // the front knee loaded through a heavy follow-through. The solar
    // blade already samples the stance directly in the hero rig.
    const [turn, , , , sink, side, depth] = bladeTrack(keys, 'stance', t + .052 * push, !!a.previous)
    if (a.kind !== 'sun') {
      const direction = a.turn < 0 || a.action === 'left' ? -1 : 1
      shift.turn = mix(shift.turn, direction * turn - .124, .73)
      shift.side = mix(shift.side, direction * side, .7)
      shift.drop = mix(shift.drop, sink + .038 * mass * settle, .81)
      shift.reach = mix(shift.reach, -depth + .04 * push, .83)
    }
    shift.heel += toe * (thrust ? .207 : .09)
  }
  return shift
}
export function weightShift(attack, groundedWeight, impulse) {
  if (!attack || !groundedWeight) return null
  const w = strikeWeight(attack) * groundedWeight
  const pose = sampleStrike(attack, (a, m) => transfer(a, m, impulse))
  for (const k in pose) pose[k] *= w
  // The waist spins *after* leg IK. Feed the inverse turn to the support
  // ankle so that the foot pivots under the hip instead of orbiting it.
  pose.rotation = attack.spin || 0
  pose.spin = sin(pose.rotation * 0.5) ** 2 * groundedWeight
  pose.contact = groundedWeight
  return pose
}

export function pushOff(goal, s, lead, waist, hit) {
  const back = s !== lead
  if (back) {
    const pitch = -hit.heel
    // Pivot around the toe. Raising the heel also carries the ankle forward.
    goal.f += 0.105 * -sin(pitch) + 0.18 * (1 - cos(pitch))
    goal.lift += -0.18 * sin(pitch) - 0.105 * (1 - cos(pitch))
    goal.toe += pitch
  }
  const push = hit.drive
  goal.f += (back ? -0.105 : 0.16) * push
  goal.lift += (back ? 0.059 : 0.091) * hit.lift
  if (s > 0) goal.lift += 0.117 * hit.spin
  else if (hit.rotation) {
    const sn = sin(hit.rotation), cs = cos(hit.rotation)
    const x = mix(goal.left - waist.position.x, -0.041, hit.spin)
    const f = (goal.f + waist.position.z) * (1 - hit.spin)
    goal.left = mix(goal.left, waist.position.x + cs * x + sn * f, hit.contact)
    goal.f = mix(goal.f, -waist.position.z + cs * f - sn * x, hit.contact)
  }
}
