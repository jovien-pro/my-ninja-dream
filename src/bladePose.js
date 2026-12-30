import { Euler, Quaternion, Vector3 } from 'three'
import { clamp, mix } from './geo.js'
import { transition, phaseOf, ease, spinAt } from './strikeMotion.js'

// Each cut starts in guard, winds up, passes the target at 45% of its
// duration and then follows through. Coordinates are local to the chest.
// Sword orientation is authored in the player's facing frame, so the blade
// crosses the reticle even as the shoulders roll and the knees bend.
const cuts = [
  // Rising backhand.
  [
    {
      stance: [0.41, 0.94, 0.33, 0.19, 0.132, -0.06, 0.045],
      wrist: [-0.096, 0.152, -0.305],
      edge: [-1.72, -0.34, 2.26],
      free: [-0.406, 0.48, -0.1],
    },
    {
      stance: [0.09, 0.195, 0.235, 0.032, 0.072, 0, -0.081],
      wrist: [0.139, 0.438, -0.55],
      edge: [-0.01, 0.067, 3.55],
      free: [-0.469, 0.19, 0.096],
    },
    {
      stance: [-0.213, -0.856, 0.046, -0.198, 0.023, 0.047, -0.03],
      wrist: [0.477, 0.702, -0.332],
      edge: [1.746, 0.614, 3.78],
      free: [-0.387, 0.119, 0.228],
    },
  ],
  // Opposite diagonal. The right shoulder leads the descending edge.
  [
    {
      stance: [-0.275, -0.88, 0.015, -0.195, 0.051, 0.062, 0.045],
      wrist: [0.458, 0.679, -0.235],
      edge: [1.67, 0.928, 3.83],
      free: [-0.261, 0.445, -0.334],
    },
    {
      stance: [0.26, 0.42, 0.236, -0.012, 0.085, 0.021, -0.099],
      wrist: [0.232, 0.434, -0.54],
      edge: [0.009, -0.026, 3.3],
      free: [-0.436, 0.198, 0.227],
    },
    {
      stance: [0.52, 1.131, 0.363, 0.19, 0.156, -0.056, -0.089],
      wrist: [-0.083, 0.171, -0.301],
      edge: [-1.74, -0.364, 2.12],
      free: [-0.413, 0.441, 0.211],
    },
  ],
  // Raise the point above the shoulder, then throw the body into a heavy cut.
  [
    {
      stance: [-0.069, -0.442, -0.187, -0.134, 0.018, 0.011, 0.063],
      wrist: [0.305, 0.922, -0.222],
      edge: [0.344, 1.96, 3.63],
      free: [-0.245, 0.43, -0.449],
    },
    {
      stance: [0.246, 0.35, 0.364, -0.046, 0.126, 0.013, -0.134],
      wrist: [0.243, 0.603, -0.532],
      edge: [0.002, -0.046, 3.32],
      free: [-0.455, 0.224, 0.208],
    },
    {
      stance: [0.36, 0.632, 0.541, -0.072, 0.191, 0.005, -0.16],
      wrist: [0.19, 0.267, -0.476],
      edge: [-0.527, -0.445, 2.96],
      free: [-0.465, 0.334, 0.365],
    },
  ],
]
// The low branch crosses the shins, the turning cut stays out at waist
// height throughout the spin. Neither follows the regular descending cut.
const branches = {
  low: [
    {
      stance: [-0.31, -0.83, 0.31, -0.24, 0.11, 0.067, 0.035],
      wrist: [0.514, 0.208, -0.267],
      edge: [1.71, -0.185, 3.91],
      free: [-0.26, 0.52, -0.33],
    },
    {
      stance: [0.19, 0.36, 0.39, -0.091, 0.154, -0.032, -0.119],
      wrist: [0.173, 0.185, -0.516],
      edge: [0.032, -0.157, 3.74],
      free: [-0.49, 0.395, 0.176],
    },
    {
      stance: [0.56, 1.16, 0.32, 0.14, 0.13, -0.063, -0.072],
      wrist: [-0.053, 0.195, -0.324],
      edge: [-1.815, -0.096, 3.19],
      free: [-0.407, 0.57, 0.211],
    },
  ],
  circle: [
    {
      stance: [-0.12, -0.46, 0.24, -0.22, 0.099, -0.045, 0.006],
      wrist: [0.474, 0.27, -0.371],
      edge: [0.89, -0.086, 3.97],
      free: [-0.182, 0.507, -0.271],
    },
    {
      stance: [0.23, 0.618, 0.167, 0.074, 0.064, -0.05, -0.079],
      wrist: [0.198, 0.38, -0.545],
      edge: [-0.32, 0.105, 3.94],
      free: [-0.52, 0.338, 0.266],
    },
    {
      stance: [0.51, 1.061, 0.271, 0.17, 0.097, -0.043, -0.105],
      wrist: [0.082, 0.32, -0.432],
      edge: [-1.595, 0.082, 3.27],
      free: [-0.34, 0.438, 0.224],
    },
  ],
}
// A grip can be in three spaces. The guard hand and weapon fist are
// measured from the sternum, the blade angles from the direction of
// travel, and the weight transfer from the grounded centre of the feet.
const pose = (stance, wrist, edge, free) => ({ stance, wrist, edge, free })
const draw = [
  pose([.42, .93, .38, .19, .16, -.066, .053], [-.126, .18, -.286], [-1.99, -.087, 2.24], [-.198, .54, -.34]),
  pose([.12, .29, .235, -.03, .124, .012, -.115], [.153, .331, -.554], [0, .076, 2.04], [-.457, .404, .168]),
  pose([-.38, -.93, .159, -.31, .092, .087, -.098], [.604, .36, -.109], [2.28, .233, 1.65], [-.25, .495, -.333]),
]
const jab = [
  pose([-.23, -.64, .18, -.127, .12, .08, .069], [.46, .42, -.14], [.47, .128, 3.81], [-.182, .52, -.427]),
  pose([.367, .493, .335, -.128, .123, -.027, -.192], [.289, .532, -.609], [.003, .104, 3.04], [-.441, .118, .294]),
  pose([.473, .651, .357, -.17, .157, -.043, -.168], [.296, .426, -.476], [-.13, .02, 2.65], [-.506, .238, .177]),
]
const hook = [
  pose([-.37, -.85, .117, -.27, .097, .099, .056], [.588, .5, -.083], [2.127, .46, 3.88], [-.228, .465, -.392]),
  pose([.32, .47, .337, .019, .096, -.017, -.133], [.241, .482, -.534], [0, .1, 4.21], [-.497, .26, .144]),
  pose([.48, 1.093, .164, .273, .092, -.085, -.021], [-.122, .391, -.224], [-1.922, .33, 4.01], [-.443, .377, .197]),
]
const vault = [
  pose([.32, .735, .347, .15, .203, -.072, .023], [.03, .115, -.229], [-.692, -.536, 2.75], [-.367, .578, -.266]),
  pose([.16, .262, .106, -.067, .055, .004, -.163], [.141, .427, -.554], [.014, .192, 3.245], [-.35, .168, .18]),
  pose([-.16, -.471, -.19, -.237, .024, .077, -.03], [.373, .917, -.207], [.78, 1.692, 3.87], [-.347, .112, .246]),
]
const returning = [
  pose([.494, 1.067, .289, .247, .13, -.089, -.028], [-.074, .146, -.323], [-1.47, -.431, 2.343], [-.398, .543, .139]),
  pose([.08, .19, .128, -.08, .071, .016, -.135], [.12, .403, -.568], [0, .14, 3.098], [-.508, .203, .159]),
  pose([-.394, -1.02, .014, -.25, .049, .084, -.043], [.461, .681, -.281], [1.875, .793, 4.15], [-.201, .557, -.351]),
]
const actions = {
  cut: cuts[1], left: cuts[1], back: returning, rise: cuts[0], split: cuts[2], jab, hook, cross: cuts[1],
  ...branches,
}
const links = { draw, return: returning, drill: jab, wheel: branches.circle, vault, drop: cuts[2] }
const blades = new Set(['sun', 'sword', 'hook', 'heavy', 'twins', 'morph', 'sand'])
export function bladeKeys(a) {
  if (!a?.armed || a.air || (!blades.has(a.kind) && !a.edgeChain && !a.edge && !a.edgeLink)) return null
  if (a.edgeChain === 1 && (a.edge === 'draw' || a.edge === 'return')) return actions[a.action]
  return links[a.edge] || (a.launcher ? vault : actions[a.action])
}

// The spin starts in the preceding strike's recovery when buffered. Correct
// the heading at contact, keeping angular momentum on both sides of the hit.
export function edgeTurn(a) {
  if (!a.turn) return 0
  return spinAt({ turn: a.turn, previous: a.previous, duration: a.duration, phase: .45 }) - a.turn * Math.PI * 2
}
function smooth(t) {
  t = clamp(t)
  return t * t * (3 - 2 * t)
}
// The hips turn first. The grip leads the point, which keeps cutting as
// the knees absorb the stroke. All four tracks meet at the hit frame.
const tracks = {
  stance: [0.087, 0.697],
  free: [0.103, 0.718],
  wrist: [0.129, 0.744],
  edge: [0.159, 0.782],
}
export function bladeTrack(keys, channel, phase, linked = false, carry = true) {
  const a = keys[0][channel], b = keys[1][channel], c = keys[2][channel]
  const [start, end] = tracks[channel]
  const time = phase - 0.45
  const span = time < 0 ? 0.45 - start * (linked ? 0.36 : 1) : end - 0.45
  const u = clamp(Math.abs(time) / span)
  const side = time < 0 ? a : c
  // Match tangents even with unequal wind-up and follow-through. A
  // reversal in depth (full arm extension) must not overshoot the hilt.
  const slope = time * (1 - u) ** 2 * 2.78
  const weight = smooth(u)
  // A queued cut carries this arc into its own guard via joinBlade.
  // Returning here too would park the point by the shoulder for six frames.
  const guard = keys === cuts[0] && !carry ? smooth((phase - 0.677) / 0.323) : 0
  return b.map((v, i) => {
    const tangent = (v - a[i]) * (c[i] - v) > 0 ? (c[i] - a[i]) * slope : 0
    const p = mix(v, side[i], weight) + tangent
    return guard ? mix(p, cuts[1][0][channel][i], guard) : p
  })
}
function sampleBlade(swing, t, held, release, carry = false) {
  const branch = bladeKeys(release) || (!release?.air && branches[release?.action])
  const keys = branch || cuts[swing]
  const track = (channel) => bladeTrack(keys, channel, t, !!release?.previous, carry)
  const [hip, turn, lean, roll, drop, side, reach] = track('stance')
  const wind = smooth(t / 0.2),
    recover = smooth((1 - t) / (swing ? 0.344 : 0.3))
  const amount =
    swing === 0
      ? wind * mix(smooth(held), 1, recover)
      : recover * mix(swing === 1 ? smooth(held) : 0, 1, wind)
  const pose = {
    hip,
    turn,
    lean,
    roll,
    drop,
    side,
    reach,
    amount,
    grip: new Vector3(...track('wrist')),
    edge: track('edge'),
    free: new Vector3(...track('free')),
  }
  if (release?.turn && !release.air) {
    const align = ease(.184, .45, t) * (1 - ease(.45, .714, t))
    pose.edge[0] += align * (edgeTurn(release) * 1.6 + (release.turn < 0 ? .56 : .32))
    if (release.edge === 'wheel') {
      pose.grip.y -= .078 * align
      pose.edge[1] -= .091 * align
    }
  }
  if (release?.launcher && branch !== vault) {
    const lift = smooth((t - 0.23) / 0.39) * (1 - smooth((t - 0.66) / 0.34))
    pose.edge[1] += 0.529 * lift
    pose.grip.y += 0.11 * lift
    pose.lean -= 0.192 * lift
  } else if (release?.air || (release?.run && !release.finish && !branch && swing === 0)) {
    const sweep = smooth((t - 0.18) / 0.54)
    const impact = smooth((t - 0.18) / 0.27) * (1 - smooth((t - 0.45) / 0.27))
    const { edge, grip, free } = pose
    if (release.run) {
      // A low draw becomes a thrust straight ahead of the lead shoulder.
      grip.set(0.292 - 0.15 * impact, 0.296 + 0.083 * impact, -0.23 - 0.318 * impact)
      free.set(-0.347, 0.215, 0.126 + 0.148 * impact)
      edge[0] = 0.8 * (1 - impact)
      edge[1] = 0.055 + 0.42 * (1 - impact)
      pose.lean = 0.23 + 0.17 * impact
      pose.turn = 0.15 + 0.11 * impact
      pose.reach = -0.178 * impact
    } else if (swing === 0) {
      grip.y += 0.112 * sweep
      edge[1] += 0.31 * sweep
      pose.lean -= 0.162 * sweep
      free.y += 0.128 * impact
    } else if (swing === 1) {
      // Limb positions stay clear of the body while the pelvis turns.
      grip.set(0.419, 0.386, -0.308)
      free.set(-0.477, 0.301, 0.214)
      edge[0] = 0.935 - 0.801 * sweep
      edge[1] = 0.165 - 0.322 * sweep
      pose.turn = 0.22
      pose.roll = 0.23
    } else {
      edge[1] -= 0.76 * impact
      grip.y -= 0.162 * impact
      free.y += 0.26 * sweep
      pose.lean += 0.413 * impact
      pose.turn *= 0.38
    }
  }
  if (release?.pitch) {
    const reach = smooth((t - 0.18) / 0.27) * (1 - smooth((t - 0.45) / 0.27))
    pose.edge[1] -= reach * clamp(release.pitch, -0.45, 0.54) * (branch ? 0.21 : 1)
  }
  return pose
}

function joinBlade(from, to, amount) {
  for (const k of ['hip', 'turn', 'lean', 'roll', 'drop', 'side', 'reach'])
    from[k] = mix(from[k], to[k], amount)
  from.free.lerp(to.free, amount)
  from.grip.lerp(to.grip, amount)
  for (let i = 0; i < 3; i++) from.edge[i] = mix(from.edge[i], to.edge[i], amount)
  return from
}
export function bladePose(swing, t, held, release) {
  if (!release) return sampleBlade(swing, t, held)
  const phase = phaseOf(release)
  const link = transition(release)
  if (link) {
    const { first, second, amount } = link
    const time = first === release ? phase : 1
    const a = sampleBlade(first.swing, time, 1, first, !first.linkAt)
    if (first.linkAt && !first.swing && bladeKeys(first) !== cuts[0] && time > .68)
      joinBlade(a, sampleBlade(1, 0, 1), smooth((time - .68) / .32))
    const b = sampleBlade(second.swing, second === release ? phase : 0, 1, second)
    const pose = joinBlade(a, b, amount)
    // Let the elbow fold whilst the point loops behind the shoulder.
    // Carry the reversal through the join instead of retracing the cut.
    if (first.action === 'rise' && second.action === 'cut' && !second.air) {
      const arc = 4 * amount * (1 - amount)
      pose.grip.y += 0.06 * arc
      pose.grip.z += 0.112 * arc
      pose.edge[0] += 0.29 * arc
      pose.edge[2] += 0.238 * arc
    }
    pose.amount = first.linkAt && first.swing
      ? mix(smooth((1 - phaseOf(first, first.linkAt)) / .344), 1, amount)
      : 1
    return pose
  }
  const pose = sampleBlade(swing, phase, held, release)
  if (release.previous && phase < 0.2) pose.amount = 1
  if (release.nextMove && phase > 0.6) pose.amount = 1
  // The travelling thrust and airborne draw finish in the same raised
  // guard as the standing backhand when no further input was buffered.
  if (!swing && !release.nextMove && (release.run || release.air || bladeKeys(release) !== cuts[0]) && phase > 0.68)
    joinBlade(pose, sampleBlade(1, 0, 1), smooth((phase - 0.68) / 0.32))
  return pose
}

// Blend the edge in player space. Interpolating three arm joints in
// isolation would drive the blade through the ground when drawn at a run.
export function guideEdge(arm, hand, wrist, pose, torso, sword) {
  const {
    amount,
    edge: [azimuth, elevation, twist],
  } = sword
  const rest = new Euler().setFromQuaternion(
    torso.clone().multiply(arm.quaternion).multiply(hand.quaternion).multiply(wrist.quaternion),
    'YXZ',
  )
  arm.quaternion.slerp(pose[0], amount)
  hand.quaternion.slerp(pose[1], amount)
  const rotation = new Euler(
    mix(rest.x, elevation, amount),
    mix(rest.y, -azimuth, amount),
    mix(rest.z < 0 ? rest.z + Math.PI * 2 : rest.z, twist, amount),
    'YXZ',
  )
  wrist.quaternion
    .copy(torso)
    .multiply(arm.quaternion)
    .multiply(hand.quaternion)
    .invert()
    .multiply(new Quaternion().setFromEuler(rotation))
}
