import { sin, cos, mix, clamp, PI } from './geo.js'
import { ease } from './strikeMotion.js'

// Wrist position relative to the chest. The fingers, forearm and palm
// orientation are independent of reach: even a tucked elbow can present
// an upward palm or keep two fingers in a vertical seal.
export function guardPoint(s, profile, t = 0) {
  const { lead, guard, advance, tempo, width, sink, flow } = profile
  const forward = s === lead
  const [x, y, z, open, pitch, roll] = guard[forward ? 0 : 1]
  const wave = sin(tempo * t + (forward ? 0 : 1.9))
  const elastic = clamp((tempo - 2) / 4.5)
  return {
    x: s * (0.001 * x + 0.38 * (width - 0.19) + 0.019 * elastic * wave),
    y: 0.001 * y - 0.64 * sink + (0.012 + 0.024 * elastic) * cos(tempo * t * 2 + s * 0.61),
    z: -0.001 * z - 0.53 * (advance - 0.198) - (0.008 + 0.032 * elastic) * wave,
    open,
    pitch: pitch + 0.079 * wave,
    roll,
    sign: flow === 'seal' && forward ? 1 : 0,
  }
}

const elevated = new Set([
  'right',
  'left',
  'upper',
  'edge',
  'pierce',
  'palm',
  'parry',
  'claw',
  'rake',
  'hook',
  'swing',
  'body',
  'elbow',
  'hammer',
  'flick',
])
const twoHands = new Set(['both', 'push', 'axe', 'wheel', 'sweep', 'storm'])

// A branch can reuse the timing and reach of a school's last stroke but
// change the actual limb. A hammer borrowed from a heel kick needs both
// fists above the head, even when the original gesture was a kick.
function stroke(a) {
  if (a.launcher) return 'upper'
  if (a.action === 'double') return 'axe'
  if (a.action === 'both') return a.gesture === 'both' ? 'both' : 'push'
  if (a.action === 'back' && !elevated.has(a.gesture)) return 'hook'
  if (a.action === 'punch' && !elevated.has(a.gesture)) return 'right'
  return a.gesture
}

// Sample both the chamber and the follow-through for a single stroke.
// Leave the next strike to the combo mixer. The planted side and the
// free arm form one counterbalance, particularly on the aerial kicks.
export function bareMotion(profile, s, a, m, kick) {
  const g = guardPoint(s, profile)
  const { strike, t, hand } = m
  const form = stroke(a)
  const side = a.action === 'back' ? -1 : 1
  const { turn, lead, flow, tempo, sink } = profile
  const light = clamp((tempo - 2) / 4)
  const start = 1 - ease(0.165, 0.407, t)
  const pass = ease(0.45, 0.725, t)
  const draw = start * (0.06 + 0.113 * turn)
  const follow = pass * (0.06 + 0.102 * turn)
  const open =
    flow === 'soft' || flow === 'circle' || flow === 'snake' || flow === 'float' || flow === 'weave'
  const high = a.air ? 0.064 : 0
  if (kick) {
    const extension = flow === 'lotus' || flow === 'split' || flow === 'circle'
    const arc = extension ? 0.231 : flow === 'crane' ? 0.139 : 0.072
    const front = s === lead
    const pump = ease(0.074, 0.36, t) * (1 - ease(0.52, 0.922, t))
    g.x += s * (arc + 0.092 * turn) * pump
    g.y += ((front ? 0.079 : -0.106) - sink) * pump - 0.094 * s * strike
    // Keep the covering hand in front of the cheek as the right leg rises.
    const pull = front ? (s < 0 ? 0.142 : 0.224) : -0.074
    g.z += (pull + 0.13 * s * turn) * pump
    g.pitch = mix(g.pitch, front ? -0.34 : 0.49, pump)
    g.open = mix(g.open, extension ? 0.87 : 0.02, pump)
    g.sign *= 1 - pump
    return g
  }
  if (!twoHands.has(form) && (!elevated.has(form) || side !== s)) {
    // Draw the non-striking hand to the ribs for a palm strike. A boxer
    // returns it to the cheek instead, while a claw sweeps past the hip.
    const recoil = 1 - ease(0.497, 0.93, t)
    const cat = flow === 'fang' || flow === 'split'
    const tucked = open || flow === 'feather'
    g.x = mix(g.x, s * (cat ? 0.419 : tucked ? 0.225 : 0.144), recoil)
    g.z = mix(g.z, cat ? 0.123 : tucked ? -0.113 : -0.27 + 0.058 * strike, recoil)
    g.y = mix(g.y, cat ? 0.205 : tucked ? 0.151 : 0.463 + 0.076 * strike, recoil)
    g.pitch = mix(g.pitch, cat ? -0.14 : tucked ? 0.08 : 0.92, recoil)
    g.sign *= 1 - recoil
    return g
  }
  const arc = sin(PI * hand)
  const peak = a.dive ? -0.107 : high
  let x = 0.208 + draw * 0.76 - 0.102 * strike
  let y = 0.36 - 0.091 * start + (0.109 + peak) * strike
  let z = -0.244 + draw * 0.58 - 0.31 * strike
  let pitch = 0.27 - 0.184 * strike + peak
  let roll = 0.13
  let spread = 0
  switch (form) {
    case 'right':
    case 'left': {
      // Punch from the cheek. Rotate the knuckles in the last third,
      // then fold the elbow under the hand on the way back to guard.
      const turnOver = ease(0.257, 0.471, t) * (1 - ease(0.53, 0.828, t))
      x = 0.166 + draw * 0.36 - 0.064 * strike + 0.038 * pass
      y = 0.45 - 0.052 * start + (0.115 + peak) * strike + 0.053 * pass
      z = -0.298 + draw * 0.33 - 0.256 * strike
      pitch = 0.54 - 0.476 * strike + peak
      roll += 0.64 * turnOver
      break
    }
    case 'hook':
    case 'swing':
    case 'body': {
      const low = form === 'body'
      x = 0.314 + draw * 0.22 + 0.116 * arc - 0.242 * hand - follow * 0.85
      y = (low ? 0.156 : 0.342) + (0.109 + peak) * strike + 0.063 * pass
      z = -0.145 - 0.322 * strike - 0.115 * pass
      pitch = 0.09 - 0.19 * pass
      roll = 0.73 - 0.25 * pass
      break
    }
    case 'upper':
      x = 0.224 - 0.137 * strike - 0.084 * pass
      y = mix(0.047, 0.834, hand) + (peak + 0.115) * strike
      z = -0.162 - 0.362 * strike - 0.122 * pass
      pitch = 0.54 + 0.53 * arc
      roll = -0.88
      break
    case 'palm':
    case 'parry':
    case 'pierce': {
      const point = form === 'pierce'
      spread = point ? 0.8 : 1
      x += point ? -0.049 * arc : 0.014 * arc
      y += 0.039 * (1 - 2 * hand) * s
      pitch = point ? 0.08 : 0.98 + 0.21 * strike
      roll = point ? 0.73 : 1.18
      break
    }
    case 'both':
    case 'push':
      x = 0.077 + 0.174 * start + 0.057 * pass
      y = 0.272 + (0.114 + peak) * strike - 0.078 * pass + (form === 'push' ? s * 0.072 : 0)
      z = -0.206 - 0.333 * strike - (form === 'push' ? 0.024 * s : 0)
      spread = 1
      pitch = 1.19
      roll = 1.23
      break
    case 'edge':
    case 'flick':
      x = 0.25 + 0.145 * arc - 0.32 * hand
      y = mix(0.623, 0.258, hand) + peak * strike
      z = -0.273 - 0.237 * strike
      spread = 1
      roll = 0.17
      pitch = 0.41 - 0.49 * hand
      break
    case 'claw':
    case 'rake':
      x = 0.314 - 0.468 * hand + 0.233 * arc
      y = (form === 'claw' ? mix(0.673, 0.073, hand) : mix(0.068, 0.664, hand)) + peak * strike
      z = -0.184 - 0.318 * strike
      pitch = 0.17 - 0.39 * strike
      spread = 0.45
      roll = 1.07
      break
    case 'elbow':
      // Fold the wrist across the collarbone; the outside of the elbow
      // now travels beyond the fist instead of simply shortening a jab.
      x = mix(0.281, -0.147, hand) - 0.097 * strike
      y = 0.433 + peak * strike
      z = -0.181 - 0.13 * arc
      pitch = 0.64
      roll = 0.39
      break
    case 'hammer':
    case 'axe':
      x = (form === 'axe' ? 0.084 : 0.143) + 0.05 * start
      y = mix(0.849, a.dive ? -0.048 : 0.084, hand) + peak * strike
      z = -0.152 - 0.377 * strike - 0.073 * pass
      pitch = 0.64 - 1.11 * hand
      roll = 0.84
      break
    case 'wheel':
    case 'sweep':
    case 'storm':
      x = 0.341 + 0.246 * arc
      y = 0.347 + peak * strike + s * (0.135 - 0.27 * hand)
      z = -0.212 + 0.318 * s * (hand - 0.5)
      spread = form === 'wheel' ? 1 : form === 'sweep' ? 0.16 : 0.45
      pitch = form === 'wheel' ? 1.06 : 0.23 - 0.39 * hand
      roll = form === 'wheel' ? 0.9 : 0.34
      break
  }
  // Release from a character's own guard. Keep some of its silhouette
  // even when moving at full extension. Tight, fast styles retract first.
  const relax = (0.45 + 0.32 * light) * ease(0.56, 0.918, t)
  return {
    x: mix(s * (x + 0.042 * (turn - 0.6) * start), g.x, relax),
    y: mix(y + 0.16 * (g.y - 0.36) - 0.44 * sink, g.y, relax),
    z: mix(z + 0.08 * (g.z + 0.31), g.z, relax),
    pitch: mix(pitch, g.pitch, relax),
    roll: mix(roll, g.roll, relax),
    open: mix(spread, g.open, relax),
    sign: g.sign * relax,
  }
}

// The same contact may be approached with a compact recoil, a deep
// counter-lean or a broad rotation. In flight, pull the spare leg into
// a tuck appropriate to the fighter rather than mirroring the support.
export function accentPose(p, profile, a, m, kick) {
  const { flow, turn, lead, sink, tempo } = profile
  const { t, strike } = m
  const start = 1 - ease(0.18, 0.44, t)
  const pass = ease(0.45, 0.772, t)
  const speed = clamp((tempo - 2) / 4)
  const long = flow === 'lotus' || flow === 'circle' || flow === 'split'
  const heavy = flow === 'power' || flow === 'wall' || flow === 'overhead'
  const height = flow === 'lotus' ? 0.241 : flow === 'crane' ? 0.182 : flow === 'low' ? -0.115 : 0.036
  p.yaw *= 0.53 + 0.71 * turn
  p.yaw += lead * (0.128 * start - 0.105 * pass)
  p.pitch -= (sink * 2.15 + 0.084 * (turn - 0.53)) * (0.44 + strike)
  p.roll += lead * (0.212 * turn * (strike - start * 0.47))
  p.drive *= 0.58 + 0.67 * turn
  p.lift += 0.31 * speed - 0.169 * (heavy ? 1 : 0)
  p.fold = -1.24 - 0.49 * speed
  p.openHip = long ? 0.47 : heavy ? 0.33 : 0.153 + 0.11 * speed
  if (kick) {
    p.hip += height * strike + 0.18 * (turn - 0.47) * start
    p.knee -= 0.35 * speed * start
    p.spread += (long ? 0.35 : flow === 'crane' ? 0.23 : 0.05) * strike
    p.pitch += (long ? 0.18 : 0.078) * strike
    p.ankle += 0.175 * (0.46 - speed) * strike
  } else if (a.air) {
    p.spread += 0.16 * turn
    p.hip += 0.31 * lead * strike
    p.knee -= 0.42 * speed
    p.roll += 0.144 * lead * strike
  }
  return p
}
