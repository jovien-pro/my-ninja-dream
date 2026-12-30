import { sin, cos, mix } from './geo.js'
import { ease } from './strikeMotion.js'

// Shoulder line relative to the opponent, forward pitch, bank, chin,
// wind-up and recoil. An upright caster can accelerate the wrist without
// committing their whole upper body to a blow.
const posture = {
  naruto:  [0.41, 0.26, 0.082, -0.07, 0.14, 0.12],
  lee:     [0.53, 0.19, 0.065, -0.06, 0.16, 0.19],
  guy:     [0.47, 0.23, 0.087, -0.09, 0.2, 0.21],
  sasuke:  [0.46, 0.18, 0.091, -0.085, 0.12, 0.16],
  sakura:  [0.35, 0.23, -0.09, -0.078, 0.28, 0.26],
  kakashi: [0.39, 0.132, 0.052, -0.058, 0.1, 0.13],
  hinata:  [0.32, 0.09, 0.031, -0.066, 0.055, 0.06],
  neji:    [0.51, 0.12, 0.048, -0.035, 0.09, 0.11],
  gaara:   [0.21, 0.027, -0.014, -0.023, 0.042, 0.04],
  itachi:  [0.26, 0.041, 0.024, -0.093, 0.044, 0.055],
  minato:  [0.47, 0.28, 0.081, -0.04, 0.09, 0.135],
  madara:  [0.27, 0.058, -0.048, 0.026, 0.14, 0.21],
  tsunade: [0.32, 0.17, -0.067, 0.02, 0.3, 0.29],
}
export function schoolPose(profile) {
  const { key, turn, sink, spring } = profile
  return posture[key] || [0.16 + 0.31 * turn, 0.095 + 2.8 * sink, 0.065 * turn,
    -0.032 - 0.031 * spring, 0.17 * turn, 0.19 * turn]
}

// Use the actual facing rather than adding the same turn to an already
// asymmetric idle. The head keeps the opponent in view as the ribs move.
export function guardTorso({ waist, chest, skull, block }, profile, t, weight) {
  const { lead, tempo, spring, pose } = profile
  const [angle, lean, bank, chin] = pose
  const u = tempo * t
  const coil = sin(u - 0.53) + 0.33 * sin(0.47 * u)
  const breath = cos(u - 0.24)
  const w = weight * (1 - 0.8 * (block || 0))
  const yaw = w * (lead * (angle + coil * (0.024 + 0.061 * spring)) - waist.rotation.y - chest.rotation.y)
  const pitch = w * (-lean - chest.rotation.x + breath * (0.012 + 0.032 * spring))
  const roll = w * (lead * (bank + 0.035 * spring * coil) - waist.rotation.z - chest.rotation.z)
  chest.rotation.y += yaw
  chest.rotation.x += pitch
  chest.rotation.z += roll
  if (skull) {
    skull.rotation.y -= 0.94 * yaw
    skull.rotation.x = mix(skull.rotation.x, chin - 0.86 * chest.rotation.x, w)
    skull.rotation.z -= 0.74 * roll
  }
}

// The free arm counters the lead. A feint is a short pulse, followed by
// two quiet beats. Its speed comes from the same clock as the hip shift.
export function readyHand(p, s, profile, t, armed = false) {
  const { tempo, lead, key, flow } = profile
  const front = s === lead
  const u = tempo * t
  const beat = Math.max(0, sin(u * 0.37 - 0.27)) ** 6
  const sweep = sin(u - 0.82)
  if (key === 'itachi' && (front || armed)) {
    p.x = s * (0.049 + 0.017 * sweep)
    p.y = 0.452 + 0.074 * beat
    p.z = -0.218 - 0.039 * beat
    p.sign = 1
    p.pitch = 1.33
  } else if (flow === 'sand' || flow === 'weave' || flow === 'float') {
    p.x += s * 0.041 * sweep
    p.y += 0.066 * cos(u + s)
    p.roll += 0.33 * sweep
    p.pitch -= 0.46 * beat
    p.open = mix(p.open, 0.22, beat)
  } else if (flow === 'soft' || flow === 'circle' || flow === 'lotus') {
    p.x += s * (0.037 * sweep - 0.027 * beat)
    p.y += (front ? 0.047 : -0.025) * cos(u)
    p.z += (front ? 0.088 : -0.064) * beat
    p.roll += 0.21 * sweep
    if (flow === 'lotus' && front) p.pitch += 0.39 * beat
  } else if (key === 'kakashi' && front) {
    p.x += 0.082 * beat
    p.y += 0.084 * beat
    p.z += 0.135 * beat
    p.sign = beat
    p.pitch += 0.77 * beat
  } else {
    p.z += (front ? -0.081 : 0.04) * beat
    p.y += (front ? 0.034 : -0.043) * beat
    p.x += s * 0.023 * sweep
    p.pitch += (front ? -0.29 : 0.27) * beat
  }
  return p
}

// Both envelopes go to zero at contact. Sample these within each half
// of a linked combo so the outgoing and incoming poses agree exactly.
export function actionTorso(p, profile, a, { t, strike }, kick) {
  const { flow, pose, lead } = profile
  const side = a.action === 'back' || a.action === 'left' || a.action === 'rise' ? -1 : 1
  const load = 1 - ease(0.205, 0.433, t)
  const trail = ease(0.476, 0.641, t) * (1 - ease(0.68, 0.985, t))
  const wind = pose[4] * load, follow = pose[5] * trail
  if (kick) {
    if (flow === 'lotus' || flow === 'crane') {
      p.roll += 0.135 * strike
      p.pitch += 0.18 * (trail - load)
      p.knee -= 0.24 * load
      p.spread += 0.19 * trail
    }
    return
  }
  p.yaw += side * (follow - wind)
  p.roll += side * (0.76 * wind - 0.88 * follow)
  if (flow === 'overhead' || flow === 'power' || a.kind === 'heavy') {
    p.pitch += (a.gesture === 'hammer' || a.action === 'split' ? 0.82 : -0.47) * wind - 0.89 * follow
  } else if (flow === 'sand' || flow === 'seal' || flow === 'float') {
    p.pitch *= 0.58
    p.roll *= 0.51
  } else {
    p.pitch -= 0.65 * wind + 0.42 * follow
    p.roll += lead * 0.24 * wind
  }
}

export function bareAccent(p, s, profile, a, { t, strike }, kick) {
  const { flow, key } = profile
  const load = 1 - ease(0.185, 0.42, t)
  const trail = ease(0.505, 0.682, t) * (1 - ease(0.687, 0.986, t))
  if (kick) {
    if (s < 0 && (flow === 'lotus' || flow === 'crane')) {
      p.x -= 0.096 * strike
      p.y += 0.106 * (load - trail)
      p.roll += 0.49 * strike
      p.open = 1
    }
    return
  }
  if (a.action === (s > 0 ? 'back' : 'punch')) {
    if (key === 'itachi' || key === 'gaara' || flow === 'soft') {
      p.x = s * (key === 'itachi' ? 0.059 : 0.114)
      p.z = -0.241
      p.y = key === 'itachi' ? 0.426 : 0.246 + 0.066 * trail
      p.sign = key === 'itachi' ? 1 : 0
      p.pitch = key === 'itachi' ? 1.27 : 0.53
      p.open = 0.91
    } else if (flow === 'brawler' || flow === 'power' || flow === 'overhead') {
      p.x += s * 0.112 * strike
      p.y -= 0.235 * strike
      p.z += 0.115 * strike
      p.pitch -= 0.57 * strike
    }
  } else if (flow === 'soft' || flow === 'circle' || flow === 'sand') {
    p.x += s * 0.09 * (load + trail)
    p.y += 0.109 * (trail - load)
    p.roll -= 0.57 * load + 0.29 * trail
  } else if (key === 'sakura' || key === 'tsunade') {
    p.y += 0.107 * (load - trail)
    p.z += 0.072 * load
    p.x += s * 0.08 * load
  } else {
    p.x += s * profile.pose[4] * 0.46 * load
    p.z += profile.pose[5] * 0.43 * load
  }
}

// Commit the wrist late with a knife. Carry a heavy blade through the
// arc, then catch the weight with the shoulder. The binding is unchanged.
export function armedAccent(p, s, profile, a, { t }) {
  if (!profile || a.action === 'circle') return p
  const load = 1 - ease(0.2, 0.431, t)
  const trail = ease(0.478, 0.695, t) * (1 - ease(0.72, 0.967, t))
  const up = a.action === 'rise' ? -1 : 1
  const arc = up * (load - trail)
  if (a.kind === 'knife' || a.kind === 'twins' || a.kind === 'claws') {
    p.twist += 0.41 * arc
    p.side += 0.065 * load
    p.tilt += (profile.key === 'itachi' ? -0.23 : 0.26) * arc
  } else if (a.kind === 'sword') {
    p.height += (profile.key === 'sasuke' ? 0.133 : 0.077) * arc
    p.angle += 0.205 * s * arc
    p.reach -= 0.072 * load
  } else {
    p.tilt += 0.194 * arc
    p.side += 0.059 * trail
  }
  return p
}
