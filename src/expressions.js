import { temperament } from './temperament.js'
import { castExpression } from './castExpression.js'
import { sin, cos, clamp, mix } from './geo.js'

const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const damp = (a, b, speed, dt) => mix(a, b, 1 - Math.exp(-speed * dt))
const noise = (n) => 0.5 + 0.5 * sin(n * 71.13 + 3.1 * cos(n * 17.53))
const pulse = (t, c, w) => smooth(1 - Math.abs(t - c) / w)

// The same call animates an encounter, a playable character and a guest
// in the story. Apply neck motion once, before sampling the turn of the hair.
export function expression(rig, v, t, dt, attention, turn, lift, voice, scene) {
  const profile = temperament(v.character)
  if (profile) castExpression(rig, v, profile, t, dt, attention, turn, lift, voice, scene)
  else ordinary(rig, v, t, dt, attention, turn, lift, voice)
  const yaw = rig.head.rotation.y + rig.chest.rotation.y
  const speed = clamp((yaw - (rig.previousYaw ?? yaw)) / Math.max(0.015, dt), -3.1, 3.1)
  rig.previousYaw = yaw
  rig.sweep = damp(rig.sweep || 0, -0.015 * speed, 10.3, dt)
}

function ordinary(rig, v, t, dt, attention, turn, lift, voice) {
  const { id, old } = v
  const listening = rig.talking
  const effort = clamp(rig.effort || 0)
  const a = t + id * 13.437
  const q = rig.elapsed || 0
  const k = Math.floor((a + 0.18 * sin(1.37 * a)) * (listening ? 0.91 : 0.58))
  const friendly =
    v.k === 1 ||
    v.k === 5 ||
    v.k === 7 ||
    (v.legend && (v.stance === 'welcome' || v.stance === 'shy'))
  const stern =
    v.resident === 4 ||
    (v.legend && (v.stance === 'guard' || v.stance === 'fold' || v.stance === 'still'))
  const open = voice?.open ?? 0
  const beat = voice?.beat ?? 0
  const line = rig.line ?? 0
  rig.speech = damp(rig.speech || 0, open, open > (rig.speech || 0) ? 44 : 32, dt)
  rig.round = damp(rig.round || 0, voice?.round ?? 0, 29, dt)
  rig.attention = damp(rig.attention || 0, attention, 7.3, dt)
  const rhythm = 3.12 + noise(id + 3.6) * 1.76
  const progress = (a + 0.19 * sin(a * 0.632)) % rhythm
  const close = smooth((progress - 0.64) / 0.062) * (1 - smooth((progress - 0.716) / 0.126))
  const double = noise(id + Math.floor(a / rhythm)) > 0.77 ? pulse(progress, 1.027, 0.1) : 0
  const settle = listening ? pulse(q, 1.87 + noise(id + line) * 0.47, 0.118) : 0
  // The lower eyelids lift on a smile and the eyes narrow briefly on a
  // stressed syllable. Keep the blink independent of the voice envelope.
  const squint = listening ? 0.085 * Math.max(0, rig.smile || 0) + beat * (stern ? 0.138 : 0.068) : 0
  const tension = effort * (stern ? 0.12 : 0.18)
  rig.squint = damp(rig.squint || 0, squint + tension, 13, dt)
  rig.blink = Math.max(close, double, settle, rig.squint)
  const focusX = clamp(-turn * 1.71, -0.86, 0.86),
    focusY = clamp(lift * 2.88, -0.65, 0.69)
  const eyesX = mix((noise(k) - 0.5) * 1.05, focusX + (noise(k + 8) - 0.5) * 0.24, rig.attention)
  const eyesY = mix((noise(k + 12) - 0.63) * 0.53, focusY - 0.149 * noise(k - 13), rig.attention)
  rig.dx = damp(rig.dx || 0, eyesX + 0.021 * sin(a * 8), 33, dt)
  rig.dy = damp(rig.dy || 0, eyesY + 0.015 * cos(a * 7), 26, dt)
  const greet = listening ? pulse(q, 0.31, 0.31) : 0
  const smile =
    (friendly ? 0.28 : old ? 0.17 : stern ? -0.29 : 0.04) +
    rig.attention * (stern ? 0.035 : friendly ? 0.42 : 0.28)
  rig.smile = damp(
    rig.smile || 0,
    smile +
      0.091 * sin(0.86 * a) +
      greet * 0.21 -
      rig.speech * 0.165 -
      effort * (stern ? 0.48 : 1.22),
    8.52,
    dt,
  )
  // The brow anticipates the corner of the mouth by a few frames. Apply
  // both locally to leave the head pose and gaze targeting independent.
  const ask = voice?.question ? 0.49 : 0
  const brow =
    (stern ? -0.261 : -0.049) +
    0.102 * sin(a * 1.25) +
    0.36 * greet +
    beat * (0.4 + ask)
  rig.brow = damp(rig.brow || 0, brow - 0.59 * effort, 14.7, dt)
  rig.asym = damp(rig.asym || 0, (noise(k + 15) - 0.5) * (0.196 + 0.31 * rig.attention) + 0.114 * beat, 8, dt)
  // A nod begins on a stressed syllable. A second, slower turn follows
  // the end of the phrase. The neck counter-rotates against the shoulders.
  const nod = listening
    ? (-0.121 * greet + 0.04 * pulse(q, 0.568, 0.32) - 0.047 * beat) * (old ? 1.12 : stern ? 0.61 : 1)
    : 0
  const listenTilt = (noise(k + 23) - 0.5) * (stern ? 0.053 : 0.104)
  rig.nod = damp(rig.nod || 0, nod, 15.2, dt)
  rig.tilt = damp(rig.tilt || 0, listenTilt, 3.8, dt)
  rig.head.rotation.x += rig.nod + 0.4 * lift * rig.attention
  rig.head.rotation.y += rig.attention * 0.133 * turn + 0.033 * sin(0.92 * a) + 0.018 * rig.asym
  rig.head.rotation.z += rig.tilt + 0.028 * rig.smile * sin(a * 1.81)
}

// A hair-thin bright strip breaks into white specks in a moving shot.
// Sample the gum above it until the mouth opens enough to show enamel.
// Only update those two rows. Pointed teeth have their own permanent shape.
function toothColor(shape, pigment) {
  if (!shape?.enamel || !pigment) return
  const stride = 4 * shape.enamel
  const start = 4 * (shape.start / 3) + 2 * stride
  const colors = pigment.array
  const white = colors.slice(start, start + 2 * stride)
  let previous = -1
  return (speech, roundness, smile) => {
    const exposure = speech * (1 - .86 * roundness) * (1 + .45 * Math.max(0, smile))
    const opacity = smooth((exposure - .23) / .32)
    if (opacity === previous) return
    previous = opacity
    for (let i = 0; i < white.length; i += 4) {
      const gum = start - stride + i % stride
      for (let k = 0; k < 3; k++)
        colors[start + i + k] = Math.round(mix(colors[gum + k], white[i + k], opacity))
    }
    pigment.clearUpdateRanges()
    pigment.addUpdateRange(start, white.length)
    pigment.needsUpdate = true
  }
}

// Geometry ranges are indexed in the rest pose. Apply the morphs in the
// head's own frame so a smile still follows the mouth after a turn.
export function features(b, positions, last, pigment) {
  const { blink = [], cheer = [], softGaze = [], gaze = [], brows = [], lips = [], smile = [] } = b
  const speech = b.speechShape
  const teeth = toothColor(speech, pigment)
  const jaw = [],
    cheeks = []
  for (let i = 0; i < last; i += 3) {
    const f = smooth((-0.042 - positions[i + 1]) / 0.063) * smooth((-positions[i + 2] - 0.018) / 0.06)
    if (f > 0.001) jaw.push(i, f)
    // The soft tissue over each cheekbone rides up and out with the
    // corners of the lips. Fade to zero at the eyelid and the chin.
    const cheek =
      pulse(Math.abs(positions[i]), 0.046, 0.028) *
      pulse(positions[i + 1], -0.045, 0.031) *
      smooth((-positions[i + 2] - 0.04) / 0.029)
    if (cheek > 0.001) cheeks.push(i, cheek)
  }
  return function deform(r, p) {
    const m = r.head.matrixWorld.elements
    function offset(j, x, y, z) {
      p[j] += x * m[0] + y * m[4] + z * m[8]
      p[j + 1] += x * m[1] + y * m[5] + z * m[9]
      p[j + 2] += x * m[2] + y * m[6] + z * m[10]
    }
    function morph(data, u, spread = 0) {
      if (!u && !spread) return
      for (let i = 0; i < data.length; i += 3) {
        const j = data[i],
          f = u + spread * Math.sign(positions[j])
        offset(j, 0, f * data[i + 1], f * data[i + 2])
      }
    }
    const closed = Math.max(r.blink || 0, r.laugh || 0)
    morph(blink, closed)
    morph(cheer, r.laugh || 0)
    morph(softGaze, r.soften || 0)
    morph(brows, r.brow, r.asym + (r.archSkew || 0))
    const roundness = speech ? clamp(r.round || 0) * smooth((r.speech || 0) * 5) : 0
    if (teeth) teeth(r.speech || 0, roundness, r.smile || 0)
    const lift = speech && r.smile<0 ? r.smile*speech.lower : r.smile
    morph(smile, lift*(1-.46*roundness), r.lipSkew || 0)
    morph(lips, r.speech)
    if (roundness) {
      // The corners draw in along the curved cheeks, not through them.
      const data = speech.round
      for (let i=0,j=speech.start; i<data.length; i+=4,j+=3)
        offset(j, roundness*data[i], roundness*r.speech*data[i+1],
          roundness*mix(data[i+2],data[i+3],r.speech))
    }
    if (r.smile > 0.001) {
      for (let i = 0; i < cheeks.length; i += 2) {
        const j = cheeks[i],
          a = cheeks[i + 1] * r.smile
        offset(j, Math.sign(positions[j]) * 0.0016 * a, 0.0031 * a, -0.0017 * a)
      }
    }
    if (r.speech > 0.001) {
      for (let i = 0; i < jaw.length; i += 2) {
        const j = jaw[i],
          f = jaw[i + 1],
          lip = speech && j>=speech.start && j<speech.end ? 0 : f * (1 - smooth((Math.abs(positions[j]) - 0.02) / 0.025))
        offset(
          j,
          -positions[j] * 0.159 * lip * r.round,
          -0.0048 * r.speech * f,
          -0.0017 * lip * r.round + 0.001 * r.speech * f,
        )
      }
    }
    const dx = Math.abs(r.dx) * (1 - closed),
      dy = Math.abs(r.dy) * (1 - closed)
    const x = r.dx < 0 ? 4 : 1,
      y = r.dy < 0 ? 10 : 7
    for (let i = 0; i < gaze.length; i += 13) {
      const u = i + x,
        v = i + y
      offset(
        gaze[i],
        gaze[u] * dx + gaze[v] * dy,
        gaze[u + 1] * dx + gaze[v + 1] * dy,
        gaze[u + 2] * dx + gaze[v + 2] * dy,
      )
    }
  }
}
