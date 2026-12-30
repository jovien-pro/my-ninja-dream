import { DataTexture, FloatType, Matrix4, NearestFilter, Quaternion, RGBAFormat, Vector3 } from 'three'
import { OS, SILHOUETTES, corps } from './corps.js'

// Every gesture of the armies, written as poses and solved by the limbs.
// Forward is -Z, right is +X, heights are metres from the ground, for a body
// of scale 1. Three ways of holding: `arme` (one hand and a lid), `hampe`
// (both hands on a pole), `porte` (both hands on a door).
const { sin, cos, PI, min, max, sqrt, abs } = Math, TAU = PI * 2
const mix = (a, b, t) => a + (b - a) * t
const ease = (x) => { const t = min(1, max(0, x)); return t * t * (3 - 2 * t) }
const lerp = (a, b, t) => {
  if (typeof a === 'number') return mix(a, b, t)
  if (Array.isArray(a)) return a.map((v, i) => mix(v, b[i], t))
  const o = {}
  for (const k in a) o[k] = lerp(a[k], b[k], t)
  return o
}
// hip height, turns [pitch, yaw, roll], feet [x, y, z, pitch, yaw] at the ankle.
const debout = {
  hip: [0, 0.872, 0], bassin: [0, 0, 0], buste: [-0.05, 0, 0], tete: [0.03, 0, 0],
  piedG: [-0.125, 0.094, 0.0, 0, 0.13], piedD: [0.125, 0.094, 0.02, 0, -0.16],
  outil: [0.3, 0.86, -0.12], axe: [0.05, -0.2, -1], front: [0, -1, 0],
  bouclier: [-0.34, 0.86, -0.1], face: [-0.95, 0, -0.3],
  mainG: [-0.29, 0.79, -0.05], mainD: [0.29, 0.79, -0.05], coudeG: [-0.5, -0.4, 0.9], coudeD: [0.5, -0.4, 0.9],
}
const pose = (base, more) => ({ ...base, ...more })
// Left hand: 0 free, 1 on the tool at `prise`, 2 on the shield. Right: 0 free, 1 on the tool, 2 on the door.
const tenue = {
  arme: { g: 2, d: 1, prise: 0 },
  hampe: { g: 1, d: 1, prise: 0.46 },
  porte: { g: 3, d: 2, prise: 0 },
  libre: { g: 0, d: 0, prise: 0 },
  une: { g: 0, d: 1, prise: 0 },
}
const keys = (list) => (t) => {
  let i = 0
  while (i < list.length - 2 && t > list[i + 1][0]) i++
  const [a, p] = list[i], [b, q, sharp] = list[i + 1], u = min(1, max(0, (t - a) / (b - a)))
  return lerp(p, q, sharp ? u ** sharp : ease(u))
}
const breathing = (p, t, k = 1) => {
  const s = sin(t * TAU), c = cos(t * TAU)
  return pose(p, {
    hip: [p.hip[0] + 0.008 * k * c, p.hip[1] - 0.006 * k + 0.006 * k * s, p.hip[2]],
    buste: [p.buste[0] - 0.018 * k * s, p.buste[1] + 0.02 * k * c, p.buste[2] + 0.01 * k * c],
    tete: [p.tete[0] + 0.014 * k * s, p.tete[1] + 0.05 * k * sin(t * TAU + 1.3), p.tete[2]],
    outil: [p.outil[0], p.outil[1] + 0.008 * k * s, p.outil[2]],
    bouclier: [p.bouclier[0], p.bouclier[1] + 0.007 * k * s, p.bouclier[2]],
  })
}
// Feet that never slide: the ground foot goes back at the speed of the body.
function pas(ph, stride, stance, lift, width, crouch = 0) {
  return [-1, 1].map((s) => {
    const f = (ph + (s < 0 ? 0.5 : 0)) % 1, u = min(1, max(0, (f - stance) / (1 - stance)))
    const ahead = (stride * stance) / 2 - stride * f + stride * ease(u), up = sin(u * PI)
    const heel = 0.24 * (1 - ease(f / 0.12)), toe = 0.62 * ease((f - stance + 0.2) / 0.2) * (1 - ease(u / 0.6))
    const pitch = heel - toe - 0.35 * up * lift * 5 + 0.2 * ease((u - 0.6) / 0.4)
    return [s * width, 0.094 * cos(pitch) + max(-0.19 * sin(pitch), 0.075 * sin(pitch)) + lift * up ** 1.4, -ahead + crouch, pitch, -s * 0.06]
  })
}
function marche(base, ph, { stride = 1.36, sway = 1, armes = 1 } = {}) {
  const [piedG, piedD] = pas(ph, stride, 0.6, 0.1, 0.095), drive = cos(ph * TAU - 0.2), bob = cos(2 * ph * TAU - 0.5)
  const swing = 0.17 * armes * drive
  return pose(base, {
    piedG, piedD, hip: [0.022 * sway * sin(ph * TAU - 0.25), 0.858 - 0.02 * bob, 0],
    bassin: [-0.02, 0.09 * drive * sway, 0.03 * sway * sin(ph * TAU)],
    buste: [base.buste[0] - 0.045 - 0.015 * bob, -0.17 * drive * sway, -0.03 * sway * sin(ph * TAU)],
    tete: [base.tete[0] + 0.05, 0.09 * drive * sway, 0],
    mainG: [-0.28, 0.83 + 0.03 * abs(drive), -0.05 - swing], mainD: [0.28, 0.83 + 0.03 * abs(drive), -0.05 + swing],
  })
}
function course(base, ph, { stride = 2.5, lean = 0.3 } = {}) {
  const [piedG, piedD] = pas(ph, stride, 0.36, 0.3, 0.085, 0.08), drive = cos(ph * TAU + 0.1), bob = cos(2 * ph * TAU - 1.2)
  return pose(base, {
    piedG, piedD, hip: [0.014 * sin(ph * TAU), 0.842 - 0.045 * bob, 0],
    bassin: [-0.14, 0.17 * drive, 0.03 * sin(ph * TAU)],
    buste: [-lean + base.buste[0] - 0.03 * bob, -0.32 * drive, -0.03 * sin(ph * TAU)],
    tete: [lean * 0.72 + 0.1, 0.16 * drive, 0],
    mainG: [-0.25, 1.05 + 0.1 * drive, -0.17 - 0.3 * drive], mainD: [0.25, 1.05 - 0.1 * drive, -0.17 + 0.3 * drive],
    coudeG: [-0.35, -0.2, 1], coudeD: [0.35, -0.2, 1],
  })
}
const shift = (p, d) => pose(p, Object.fromEntries(['outil', 'bouclier', 'mainG', 'mainD'].map((k) => [k, p[k].map((v, i) => v + d[i])])))
// A fighting stance, left foot in front.
const appui = pose(debout, {
  hip: [0, 0.79, 0.03], bassin: [0, -0.35, 0], buste: [-0.17, 0.12, 0], tete: [0.13, 0.22, 0],
  piedG: [-0.13, 0.094, -0.3, 0, 0.05], piedD: [0.17, 0.1, 0.34, -0.12, -0.75],
})
const assis = pose(debout, {
  hip: [0, 0.17, 0.12], bassin: [0.24, 0, 0], buste: [-0.42, 0.08, 0.05], tete: [-0.28, -0.12, 0.05],
  piedG: [-0.2, 0.094, -0.5, 0, 0.35], piedD: [0.17, 0.094, -0.62, 0.35, -0.3],
  mainG: [-0.2, 0.5, -0.28], mainD: [0.36, 0.1, 0.2], coudeG: [-0.8, -0.2, 0.3], coudeD: [0.7, 0.3, 0.8],
  outil: [0.62, 0.05, -0.2], axe: [0.4, 0, -1], bouclier: [-0.6, 0.05, 0.1], face: [0, 1, 0.05],
})
const genou = pose(debout, {
  hip: [0, 0.5, 0.06], bassin: [0, 0, 0], buste: [-0.13, 0, 0], tete: [0.02, 0, 0],
  piedG: [-0.14, 0.094, -0.34, 0, 0.1], piedD: [0.13, 0.13, 0.47, -1.25, 0],
  mainG: [-0.34, 1.36, -0.2], mainD: [0.34, 1.36, -0.2], coudeG: [-1, -0.7, 0.2], coudeD: [1, -0.7, 0.2],
  outil: [0.5, 0.05, -0.5], axe: [0.9, 0, -0.5], bouclier: [-0.5, 0.05, -0.5], face: [0, 1, 0.05],
})

const styles = {
  arme: {
    repos: pose(debout, { outil: [0.31, 0.8, -0.1], axe: [0.05, -0.35, -1], front: [0, -1, 0.3], bouclier: [-0.33, 0.84, -0.12], face: [-1, 0, -0.35] }),
    route: { outil: [0.21, 1.17, -0.25], axe: [0.18, 0.72, 0.66], front: [0, 0.6, -0.7], bouclier: [-0.33, 0.88, -0.12], face: [-1, 0, -0.3] },
    sprint: { outil: [0.3, 1.12, -0.24], axe: [0.25, 0.95, -0.15], front: [0, 0, -1], bouclier: [-0.27, 1.05, -0.3], face: [-0.55, 0, -0.9] },
    garde: pose(appui, { outil: [0.32, 1.2, -0.06], axe: [0.12, 0.92, -0.35], front: [0, -0.3, -1], bouclier: [-0.14, 1.13, -0.44], face: [-0.16, 0.05, -1] }),
    assaut: { outil: [0.32, 1.38, -0.1], axe: [0.1, 0.95, 0.3], front: [0, 0.2, -1], bouclier: [-0.16, 1.1, -0.42], face: [-0.2, 0.05, -1] },
    mur: pose(appui, { hip: [0, 0.62, 0.08], buste: [-0.3, 0.1, 0], tete: [0.22, 0.2, 0], piedG: [-0.15, 0.094, -0.34, 0, 0.05], piedD: [0.19, 0.12, 0.46, -0.3, -0.6], outil: [0.33, 1.0, -0.08], axe: [0.05, 0.7, -0.7], front: [0, -0.7, -0.7], bouclier: [-0.08, 0.98, -0.46], face: [0, 0.12, -1] }),
    coup1: (g) => keys([
      [0, g],
      [0.3, pose(g, { bassin: [0, -0.62, 0], buste: [0.06, -0.2, 0.05], outil: [0.3, 1.62, 0.12], axe: [0.1, 0.55, 0.85], front: [0, 0.85, -0.5] })],
      [0.5, pose(g, { hip: [0.02, 0.72, -0.16], bassin: [-0.05, 0.2, 0], buste: [-0.42, 0.28, -0.06], tete: [0.28, -0.3, 0], outil: [0.08, 0.98, -0.56], axe: [-0.12, -0.42, -0.9], front: [0, -0.9, 0.4], bouclier: [-0.4, 0.92, -0.42], face: [-0.62, 0.05, -0.78], piedG: [-0.13, 0.094, -0.5, 0, 0.05] }), 1.7],
      [0.68, pose(g, { hip: [0.02, 0.73, -0.15], bassin: [-0.05, 0.24, 0], buste: [-0.4, 0.3, -0.06], tete: [0.26, -0.3, 0], outil: [-0.02, 0.84, -0.5], axe: [-0.3, -0.6, -0.72], front: [0, -0.8, 0.6], bouclier: [-0.4, 0.92, -0.42], face: [-0.62, 0.05, -0.78], piedG: [-0.13, 0.094, -0.5, 0, 0.05] })],
      [1, g],
    ]),
    coup2: (g) => keys([
      [0, g],
      [0.32, pose(g, { bassin: [0, -0.8, 0], buste: [-0.1, -0.45, 0], tete: [0.1, 0.7, 0], outil: [0.52, 1.12, 0.1], axe: [0.75, 0.3, 0.55], front: [-0.5, 0, -0.8] })],
      [0.54, pose(g, { hip: [0, 0.75, -0.1], bassin: [0, 0.35, 0], buste: [-0.24, 0.5, 0.05], tete: [0.16, -0.55, 0], outil: [-0.12, 1.08, -0.5], axe: [-0.85, 0.12, -0.5], front: [-0.5, 0, 0.8], piedG: [-0.13, 0.094, -0.42, 0, 0.05] }), 1.6],
      [0.7, pose(g, { hip: [0, 0.75, -0.1], bassin: [0, 0.4, 0], buste: [-0.22, 0.56, 0.05], tete: [0.16, -0.6, 0], outil: [-0.3, 1.04, -0.34], axe: [-0.9, 0.1, 0.25], front: [0.2, 0, 1], piedG: [-0.13, 0.094, -0.42, 0, 0.05] })],
      [1, g],
    ]),
    pare: (g) => keys([[0, g], [0.22, pose(g, { hip: [0, 0.74, 0.1], buste: [-0.1, 0.2, 0], bouclier: [-0.06, 1.32, -0.44], face: [0, 0.42, -0.9] }), 0.6], [0.6, pose(g, { hip: [0, 0.72, 0.13], buste: [-0.02, 0.15, 0], bouclier: [-0.06, 1.28, -0.36], face: [0, 0.4, -0.9] })], [1, g]]),
  },
  hampe: {
    repos: pose(debout, { outil: [0.3, 1.03, -0.16], axe: [0.02, 1, -0.03], front: [0, 0, -1] }), libre: true,
    route: { outil: [0.17, 1.14, -0.27], axe: [0.1, 0.74, 0.62], front: [0, 0.6, -0.7] },
    sprint: { outil: [0.25, 0.98, -0.12], axe: [-0.55, 0.62, -0.5], front: [0, -0.4, -1] },
    garde: pose(appui, { outil: [0.27, 1.02, 0.04], axe: [-0.24, 0.13, -0.96], front: [0, -1, -0.1] }),
    assaut: { outil: [0.27, 1.08, 0.02], axe: [-0.2, 0.04, -0.98], front: [0, -1, 0], coudeG: [-1, -0.55, 0.05] },
    mur: pose(appui, { hip: [0, 0.56, 0.1], buste: [-0.24, 0.1, 0], tete: [0.16, 0.2, 0], piedG: [-0.15, 0.094, -0.34, 0, 0.05], piedD: [0.19, 0.12, 0.5, -0.4, -0.6], outil: [0.26, 0.7, 0.02], axe: [-0.2, 0.5, -0.84], front: [0, -0.8, -0.5] }),
    coup1: (g) => keys([
      [0, g],
      [0.3, pose(g, { hip: [0, 0.78, 0.13], bassin: [0, -0.62, 0], buste: [-0.08, 0.05, 0], tete: [0.08, 0.5, 0], outil: [0.3, 1.1, 0.24], axe: [-0.2, 0.06, -0.97] })],
      [0.47, pose(g, { hip: [0, 0.71, -0.24], bassin: [0, 0.05, 0], buste: [-0.42, 0.22, 0], tete: [0.3, -0.18, 0], outil: [0.16, 1.12, -0.3], axe: [-0.12, 0.05, -0.99], piedG: [-0.13, 0.094, -0.6, 0, 0.05], piedD: [0.17, 0.13, 0.34, -0.4, -0.6] }), 2],
      [0.64, pose(g, { hip: [0, 0.72, -0.22], bassin: [0, 0.02, 0], buste: [-0.4, 0.2, 0], tete: [0.28, -0.15, 0], outil: [0.17, 1.1, -0.26], axe: [-0.12, 0.02, -0.99], piedG: [-0.13, 0.094, -0.6, 0, 0.05], piedD: [0.17, 0.13, 0.34, -0.4, -0.6] })],
      [1, g],
    ]),
    coup2: (g) => keys([
      [0, g],
      [0.32, pose(g, { bassin: [0, -0.75, 0], buste: [-0.05, -0.3, 0], tete: [0.08, 0.75, 0], outil: [0.3, 1.24, 0.14], axe: [0.5, 0.62, -0.6], front: [-0.6, -0.4, -0.5] })],
      [0.55, pose(g, { hip: [0, 0.73, -0.12], bassin: [0, 0.35, 0], buste: [-0.32, 0.32, 0], tete: [0.22, -0.45, 0], outil: [0.16, 1.0, -0.12], axe: [-0.8, -0.25, -0.55], front: [-0.3, -0.8, 0.3], piedG: [-0.13, 0.094, -0.44, 0, 0.05] }), 1.6],
      [0.72, pose(g, { hip: [0, 0.74, -0.1], bassin: [0, 0.4, 0], buste: [-0.28, 0.36, 0], tete: [0.2, -0.5, 0], outil: [0.14, 0.98, -0.1], axe: [-0.94, -0.2, -0.28], front: [0, -0.8, 0.5], piedG: [-0.13, 0.094, -0.44, 0, 0.05] })],
      [1, g],
    ]),
    pare: (g) => keys([[0, g], [0.22, pose(g, { hip: [0, 0.74, 0.1], buste: [-0.02, 0.2, 0], outil: [0.33, 1.42, -0.34], axe: [-0.98, 0.16, -0.1], front: [0, 0, -1] }), 0.6], [0.6, pose(g, { hip: [0, 0.71, 0.14], buste: [0.04, 0.2, 0], outil: [0.33, 1.36, -0.28], axe: [-0.98, 0.12, -0.1], front: [0, 0, -1] })], [1, g]]),
  },
  porte: {
    repos: pose(debout, { bouclier: [0, 0.7, -0.34], face: [0, 0.06, -1], buste: [-0.09, 0, 0] }),
    route: { bouclier: [0, 1.02, -0.36], face: [0, 0.1, -1] },
    sprint: { bouclier: [0, 1.0, -0.38], face: [0, 0.22, -1] },
    garde: pose(appui, { bouclier: [0, 0.8, -0.5], face: [0, 0.1, -1] }),
    assaut: { bouclier: [0, 0.98, -0.42], face: [0, 0.24, -1] },
    // The door becomes a roof: knees bent, arms high, hinges to the sky.
    toit: pose(debout, { hip: [0, 0.7, 0.06], buste: [-0.16, 0, 0], tete: [0.02, 0.1, 0], piedG: [-0.2, 0.094, -0.2, 0, 0.1], piedD: [0.2, 0.094, 0.18, 0, -0.35], bouclier: [0, 1.63, -0.16], face: [0, 0.93, -0.36] }),
    mur: pose(appui, { hip: [0, 0.6, 0.12], bassin: [0, -0.1, 0], buste: [-0.36, 0, 0], tete: [0.3, 0.05, 0], piedG: [-0.17, 0.094, -0.18, 0, 0.05], piedD: [0.2, 0.13, 0.55, -0.45, -0.4], bouclier: [0, 0.72, -0.5], face: [0, 0.2, -1] }),
    coup1: (g) => keys([[0, g], [0.3, pose(g, { hip: [0, 0.76, 0.12], bouclier: [0, 0.86, -0.36] })], [0.48, pose(g, { hip: [0, 0.7, -0.26], bassin: [0, -0.1, 0], buste: [-0.42, 0, 0], tete: [0.3, 0, 0], bouclier: [0, 0.95, -0.86], face: [0, 0.2, -1], piedG: [-0.13, 0.094, -0.6, 0, 0.05] }), 2], [0.65, pose(g, { hip: [0, 0.7, -0.24], bassin: [0, -0.1, 0], buste: [-0.4, 0, 0], tete: [0.3, 0, 0], bouclier: [0, 0.94, -0.82], face: [0, 0.2, -1], piedG: [-0.13, 0.094, -0.6, 0, 0.05] })], [1, g]]),
    coup2: (g) => keys([[0, g], [0.3, pose(g, { bassin: [0, -0.7, 0], bouclier: [0.18, 0.92, -0.36], face: [0.55, 0.1, -0.9] })], [0.52, pose(g, { hip: [0, 0.74, -0.14], bassin: [0, 0.3, 0], buste: [-0.3, 0.3, 0], tete: [0.2, -0.4, 0], bouclier: [-0.16, 0.98, -0.64], face: [-0.5, 0.15, -0.9] }), 1.6], [1, g]]),
    pare: (g) => keys([[0, g], [0.2, pose(g, { hip: [0, 0.68, 0.12], buste: [-0.3, 0, 0], bouclier: [0, 0.84, -0.44], face: [0, 0.22, -1] }), 0.6], [0.6, pose(g, { hip: [0, 0.66, 0.16], buste: [-0.24, 0, 0], bouclier: [0, 0.84, -0.4], face: [0, 0.24, -1] })], [1, g]]),
  },
}
// A bow has one line: bow hand, arrow, string hand. `tir` lays everything on it.
// `tend`: 0 the string at rest, 0.5 drawn to the cheek. `lache`: the fingers let go.
const tir = (base, main, vise, tend, more = {}) => {
  const n = Math.hypot(...vise), f = vise.map((v) => v / n), nock = main.map((v, i) => v - f[i] * (0.205 + tend))
  return pose(base, { bouclier: main, face: f, outil: nock, axe: f, front: [0, -1, -0.01], mainD: [nock[0] + 0.02, nock[1], nock[2] + 0.02], coudeD: [1, 0.15, 0.5], coudeG: [-0.7, -0.8, 0.2], lache: 0, ...more })
}
const flanc = pose(debout, { hip: [0, 0.82, 0.02], bassin: [0, -0.95, 0], buste: [-0.02, -0.28, 0], tete: [0.04, 1.12, 0.03], piedG: [-0.06, 0.094, -0.27, 0, 0.5], piedD: [0.06, 0.094, 0.3, 0, -1.2] })
const penche = pose(flanc, { hip: [0, 0.83, 0.05], bassin: [0.02, -0.95, 0.12], buste: [0.02, -0.28, 0.24], tete: [-0.16, 1.06, 0.1] })
const accroupi = pose(flanc, { hip: [0, 0.5, 0.06], piedG: [-0.12, 0.094, -0.32, 0, 0.2], piedD: [0.12, 0.13, 0.44, -1.25, -0.5] })
const arcs = {
  bas: tir(pose(debout, { buste: [-0.09, -0.14, 0], tete: [0.02, 0.1, 0] }), [-0.13, 0.84, -0.4], [0.3, -0.62, -0.72], 0),
  garde: tir(pose(flanc, { hip: [0, 0.8, 0.02], bassin: [0, -0.7, 0], tete: [0.05, 0.85, 0] }), [-0.03, 1.12, -0.56], [0.02, -0.3, -1], 0.02),
  plein: tir(flanc, [0.05, 1.405, -0.74], [0, 0.02, -1], 0.49),
  haut: tir(penche, [0.05, 1.66, -0.6], [0, 0.62, -0.8], 0.47),
  agenou: tir(accroupi, [0.05, 1.08, -0.72], [0, 0.05, -1], 0.48),
}
// From the bow at rest to the arrow gone. The hand flies back, the string sings.
const lacher = (g, plein, main, vise, base) => keys([
  [0, g], [0.12, tir(base, main.map((v, i) => v + [0, -0.06, 0.06][i]), vise, 0.02)], [0.42, plein], [0.6, plein],
  [0.63, tir(base, main, vise, 0, { lache: 1, mainD: [0.17, main[1] + 0.06, 0.24] })],
  [0.67, tir(base, main, vise, -0.035, { lache: 1, mainD: [0.22, main[1] + 0.05, 0.31] })],
  [0.72, tir(base, main, vise, 0.012, { lache: 1, mainD: [0.23, main[1] + 0.02, 0.32] })],
  [0.8, tir(base, main, vise, 0, { lache: 1, mainD: [0.22, main[1] - 0.04, 0.3] })], [1, pose(g, { lache: 0 })]])
const libreG = (p) => (p.libre ? tenue.une : tenue.hampe)

// name: [seconds, frames, loops, hold, pose(t)]
export const GESTES = {}
for (const [nom, s] of Object.entries(styles)) {
  const h = tenue[nom], g = s.garde, repos = nom === 'hampe' ? tenue.une : h, route = nom === 'hampe' ? tenue.une : h
  const add = (k, v) => (GESTES[nom + '.' + k] = v)
  add('repos', [4.2, 26, true, repos, (t) => breathing(s.repos, t)])
  add('marche', [1.05, 22, true, route, (t) => { const m = marche(debout, t, { armes: 1 }); const k = 0.03 * cos(t * TAU); return pose(shift(pose(m, s.route), [0, 0.012 * cos(2 * t * TAU), k]), { mainG: m.mainG }) }])
  add('course', [0.62, 18, true, h, (t) => { const m = course(debout, t); return pose(m, shift(pose(m, s.sprint), [0.05 * cos(t * TAU), 0.045 * -cos(2 * t * TAU - 1.2), -0.06 * cos(t * TAU)])) }])
  add('assaut', [0.6, 18, true, h, (t) => { const m = course(debout, t, { lean: 0.36 }); return pose(m, shift(pose(m, s.assaut), [0, 0.04 * -cos(2 * t * TAU - 1.2), -0.03 * cos(t * TAU)])) }])
  add('garde', [1.5, 18, true, h, (t) => { const p = breathing(g, t, 1.6); return pose(p, { hip: [p.hip[0], p.hip[1] + 0.014 * sin(t * TAU * 2), p.hip[2] + 0.02 * sin(t * TAU)] }) }])
  add('mur', [2.2, 18, true, h, (t) => breathing(s.mur, t, 1.2)])
  if (s.toit) add('toit', [1.7, 16, true, h, (t) => breathing(s.toit, t, 1.5)])
  add('coup1', [0.72, 22, false, h, s.coup1(g)])
  add('coup2', [0.78, 22, false, h, s.coup2(g)])
  add('pare', [0.5, 14, false, h, s.pare(g)])
  add('touche', [0.55, 14, false, h, keys([[0, g], [0.25, pose(shift(g, [0.05, 0.02, 0.22]), { hip: [0.03, 0.76, 0.24], bassin: [0.12, -0.5, 0], buste: [0.26, -0.18, 0.12], tete: [-0.24, 0.4, 0.1], piedD: [0.2, 0.1, 0.62, -0.2, -0.7] }), 0.55], [1, g]])])
}
const chute = keys([
  [0, appui],
  [0.22, pose(appui, { hip: [0, 0.78, 0.3], bassin: [0.35, -0.2, 0], buste: [0.22, -0.1, 0.1], tete: [-0.3, 0.2, 0.1], piedG: [-0.15, 0.2, -0.32, 0.5, 0.1], mainG: [-0.55, 1.35, -0.2], mainD: [0.55, 1.3, -0.1] }), 0.7],
  [0.5, pose(assis, { hip: [0, 0.19, 0.46], bassin: [0.7, 0, 0], buste: [0.1, 0, 0], tete: [-0.55, 0, 0], piedG: [-0.2, 0.36, -0.42, 0.9, 0.2], piedD: [0.18, 0.28, -0.46, 0.8, -0.2], mainG: [-0.42, 0.12, 0.62], mainD: [0.42, 0.12, 0.62] }), 1.8],
  [0.68, pose(assis, { hip: [0, 0.17, 0.42], bassin: [0.44, 0, 0], buste: [-0.1, 0, 0], tete: [-0.2, 0, 0] })],
  [1, pose(assis, { hip: [0, 0.17, 0.4] })],
])
const recule = (p, d) => pose(p, Object.fromEntries(['hip', 'piedG', 'piedD', 'mainG', 'mainD'].map((k) => [k, p[k].map((v, i) => (i === 2 ? v + d : v))])))
const signe = (g, d, more = {}) => pose(debout, { hip: [0, 0.83, 0], piedG: [-0.2, 0.094, -0.06, 0, 0.2], piedD: [0.2, 0.094, 0.06, 0, -0.2], buste: [-0.1, 0, 0], tete: [0.08, 0, 0], mainG: g, mainD: d, coudeG: [-1, -0.45, 0.25], coudeD: [1, -0.45, 0.25], ...more })
const signes = {
  mont: signe([-0.024, 1.36, -0.34], [0.024, 1.36, -0.34]),
  // The river flows to one side, hands low and away from the body: a whole army
  // doing it leans like reeds. The other school learnt it mirrored.
  riviere: signe([0.2, 1.06, -0.4], [0.52, 0.98, -0.26], { hip: [0.05, 0.8, 0], bassin: [0, -0.22, 0], buste: [-0.18, -0.34, -0.1], tete: [0.06, -0.2, 0], coudeG: [-0.3, -0.9, 0.2] }),
  riviereG: signe([-0.52, 0.98, -0.26], [-0.2, 1.06, -0.4], { hip: [-0.05, 0.8, 0], bassin: [0, 0.22, 0], buste: [-0.18, 0.34, 0.1], tete: [0.06, 0.2, 0], coudeD: [0.3, -0.9, 0.2] }),
  vent: signe([-0.42, 1.5, -0.3], [0.42, 1.5, -0.3], { buste: [0.04, 0, 0], tete: [-0.1, 0, 0] }),
  feu: signe([-0.06, 1.68, -0.24], [0.06, 1.68, -0.24], { buste: [0.02, 0, 0], tete: [-0.12, 0, 0] }),
}
export const SIGNES = Object.keys(signes)
Object.assign(GESTES, {
  chute: [0.85, 24, false, tenue.libre, chute],
  assis: [3.8, 22, true, tenue.libre, (t) => recule(breathing(assis, t, 1.4), 0.28)],
  genou: [0.95, 22, false, tenue.libre, keys([[0, debout], [0.4, pose(genou, { mainG: [-0.4, 0.4, -0.5], mainD: [0.42, 0.36, -0.5], buste: [-0.55, 0, 0] })], [1, genou]])],
  rendu: [3.4, 18, true, tenue.libre, (t) => breathing(genou, t, 1.2)],
  regarde: [3.6, 22, true, tenue.libre, (t) => pose(breathing(debout, t), { tete: [-0.38 + 0.05 * sin(t * TAU), 0.14 * sin(t * TAU), 0], buste: [0.06, 0, 0] })],
  // Flat on the heels, arms over the head.
  couvert: [1.3, 16, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(debout, { hip: [0, 0.36 + 0.006 * s, 0.1], bassin: [-0.25, 0, 0], buste: [-0.72, 0.05 * s, 0], tete: [-0.28, 0.12 * s, 0], piedG: [-0.17, 0.1, -0.1, -0.1, 0.12], piedD: [0.17, 0.12, 0.14, -0.35, -0.2], mainG: [-0.09, 0.94, -0.4], mainD: [0.09, 0.95, -0.38], coudeG: [-1, -0.2, -0.5], coudeD: [1, -0.2, -0.5] }) }],
  // Nobody has ever started a war this way before.
  eternue: [1.7, 34, false, tenue.une, keys([
    [0, debout], [0.34, pose(debout, { buste: [0.16, 0, 0], tete: [-0.42, 0.05, 0], mainG: [-0.12, 1.2, -0.2] })], [0.52, pose(debout, { buste: [0.24, 0, 0], tete: [-0.52, 0.03, 0], mainG: [-0.1, 1.34, -0.2] })],
    [0.6, pose(debout, { hip: [0, 0.8, -0.05], bassin: [-0.3, 0, 0], buste: [-0.72, 0.1, 0], tete: [0.05, 0, 0], mainG: [-0.02, 1.1, -0.62], piedD: [0.13, 0.11, 0.2, -0.3, -0.2] }), 2.6],
    [0.78, pose(debout, { bassin: [-0.18, 0, 0], buste: [-0.4, 0.05, 0], tete: [-0.1, 0, 0], mainG: [-0.03, 1.22, -0.46] })], [1, debout]])],
  // Bent over the grass, parting it with one hand: something small is lost.
  cherche: [3.8, 26, true, tenue.libre, (t) => { const s = sin(t * TAU), c = sin(t * TAU * 2); return pose(debout, { hip: [0.05 * s, 0.7, 0.04], bassin: [-0.42, 0.12 * s, 0], buste: [-0.72, 0.2 * s, 0], tete: [0.3, 0.32 * s, 0], piedG: [-0.18, 0.094, -0.14, 0, 0.12], piedD: [0.17, 0.1, 0.16, -0.18, -0.16], mainG: [-0.3, 0.52, -0.3], mainD: [0.16 + 0.17 * s, 0.24 + 0.05 * c, -0.62], coudeG: [-1, 0.1, 0.3], coudeD: [1, 0.1, 0.2] }) }],
  // On a chair, at last: feet flat, both hands on the knees.
  surChaise: [4.2, 24, true, tenue.libre, (t) => breathing(pose(debout, {
    hip: [0, 0.605, 0.03], bassin: [0.04, 0, 0], buste: [-0.1, 0, 0], tete: [0.02, 0, 0],
    piedG: [-0.12, 0.094, -0.38, 0, 0.12], piedD: [0.13, 0.094, -0.34, 0, -0.14],
    mainG: [-0.13, 0.7, -0.27], mainD: [0.13, 0.7, -0.25], coudeG: [-0.8, -0.3, 0.6], coudeD: [0.8, -0.3, 0.6],
  }), t, 1.2)],
  // Seated, with the face in both hands.
  pleure: [4.4, 26, true, tenue.libre, (t) => { const s = sin(t * TAU), k = 0.03 * sin(t * TAU * 5) * max(0, s); return recule(pose(assis, { bassin: [0.05, 0, 0], buste: [-0.62 + 0.03 * s + k, 0, 0], tete: [-0.2, 0, 0], piedG: [-0.17, 0.094, -0.36, 0, 0.25], piedD: [0.17, 0.094, -0.4, 0, -0.25], mainG: [-0.06, 0.66 + k, -0.36], mainD: [0.06, 0.66 + k, -0.36], coudeG: [-1, -0.6, -0.1], coudeD: [1, -0.6, -0.1] }), 0.28) }],
  salue: [2.2, 26, false, tenue.libre, keys([[0, debout], [0.35, pose(debout, { bassin: [-0.3, 0, 0], buste: [-0.62, 0, 0], tete: [-0.12, 0, 0], mainG: [-0.17, 0.72, -0.26], mainD: [0.17, 0.72, -0.26] })], [0.62, pose(debout, { bassin: [-0.3, 0, 0], buste: [-0.62, 0, 0], tete: [-0.12, 0, 0], mainG: [-0.17, 0.72, -0.26], mainD: [0.17, 0.72, -0.26] })], [1, debout]])],
  acclame: [0.9, 18, true, tenue.une, (t) => { const u = 0.5 - 0.5 * cos(t * TAU); return pose(debout, { hip: [0, 0.83 + 0.05 * u, 0], buste: [0.05 - 0.05 * u, 0, 0], tete: [-0.24, 0, 0], outil: [0.36, 1.5 + 0.2 * u, -0.14], axe: [0.1, 1, -0.16], front: [0, 0, -1], mainG: [-0.4, 1.34 + 0.26 * u, -0.22], coudeG: [-1, -0.5, 0.3], coudeD: [1, -0.5, 0.3] }) }],
  salve: [1.5, 34, false, tenue.libre, keys([[0, signes.vent], [0.3, signe([-0.2, 1.1, 0.02], [0.2, 1.1, 0.02], { hip: [0, 0.74, 0.12], buste: [0.02, 0, 0] })], [0.45, signe([-0.1, 1.24, -0.62], [0.1, 1.24, -0.62], { hip: [0, 0.7, -0.14], buste: [-0.36, 0, 0], tete: [0.26, 0, 0], piedG: [-0.2, 0.094, -0.5, 0, 0.1], piedD: [0.22, 0.12, 0.38, -0.3, -0.4] }), 2.2], [0.8, signe([-0.12, 1.26, -0.6], [0.12, 1.26, -0.6], { hip: [0, 0.71, -0.13], buste: [-0.33, 0, 0], tete: [0.24, 0, 0], piedG: [-0.2, 0.094, -0.5, 0, 0.1], piedD: [0.22, 0.12, 0.38, -0.3, -0.4] })], [1, debout]])],
  pousse: [1.1, 20, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(debout, { hip: [0, 0.66 + 0.015 * s, 0.22], bassin: [-0.3, 0, 0], buste: [-0.45, 0.05 * s, 0], tete: [0.36, 0, 0], piedG: [-0.15, 0.094, -0.02, 0, 0.05], piedD: [0.17, 0.14, 0.82, -0.6, -0.2], mainG: [-0.24, 1.16 + 0.02 * s, -0.58], mainD: [0.24, 1.2 - 0.02 * s, -0.56] }) }],
  tire: [1.2, 20, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(debout, { hip: [0, 0.66, 0.22 + 0.05 * s], bassin: [0.32, 0, 0], buste: [0.02 + 0.12 * s, 0, 0], tete: [-0.05, 0, 0], piedG: [-0.18, 0.12, -0.36, 0.25, 0.1], piedD: [0.18, 0.094, 0.1, 0, -0.2], mainG: [-0.06, 0.98, -0.42 + 0.1 * s], mainD: [0.06, 1.0, -0.26 + 0.1 * s] }) }],
  porteur: [1.1, 22, true, tenue.libre, (t) => { const m = marche(debout, t, { armes: 0, stride: 1.2 }); return pose(m, { mainG: [-0.3, 0.76, -0.16], mainD: [0.3, 0.76, -0.16], buste: [-0.12, 0, 0] }) }],
  // The one in front carries with both arms behind.
  porteurAvant: [1.1, 22, true, tenue.libre, (t) => { const m = marche(debout, t, { armes: 0, stride: 1.2 }); return pose(m, { mainG: [-0.31, 0.74, 0.2], mainD: [0.31, 0.74, 0.2], coudeG: [-0.7, 0.1, 1], coudeD: [0.7, 0.1, 1], buste: [-0.14, 0, 0] }) }],
  // On their back. A door carried by someone lying down is under them: a stretcher.
  couche: [4.2, 22, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(debout, { hip: [0, 0.16, 0], bassin: [1.47, 0, 0], buste: [-0.04 - 0.02 * s, 0, 0], tete: [-0.16, 0.12 * sin(t * TAU + 1), 0], piedG: [-0.12, 0.13, -0.84, 1.25, 0.18], piedD: [0.13, 0.13, -0.82, 1.2, -0.22], mainG: [-0.12, 0.33 + 0.012 * s, 0.3], mainD: [0.36, 0.1, 0.16], coudeG: [-1, -0.2, 0.3], coudeD: [1, 0.1, 0.5], bouclier: [0, 0.02, -0.05], face: [0, 1, 0.001], outil: [0.6, 0.05, -0.2], axe: [0.4, 0, -1] }) }],
  soigne: [2.4, 22, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(genou, { hip: [0, 0.4, 0.1], bassin: [-0.2, 0, 0], buste: [-0.55, 0.06 * s, 0], tete: [-0.1, 0.1 * s, 0], piedG: [-0.16, 0.094, -0.22, 0, 0.1], mainG: [-0.1 - 0.05 * s, 0.42 + 0.03 * c, -0.56], mainD: [0.12 + 0.05 * c, 0.46 + 0.05 * s, -0.52], coudeG: [-1, 0, 0.4], coudeD: [1, 0, 0.4] }) }],
  tambour: [1, 24, true, tenue.une, (t) => { const u = t < 0.5 ? ease(t * 2) : 1 - ((t - 0.5) * 2) ** 2.4; return pose(debout, { hip: [0, 0.8, 0], piedG: [-0.24, 0.094, -0.08, 0, 0.2], piedD: [0.24, 0.094, 0.08, 0, -0.3], buste: [0.08 * u - 0.12, 0.25 * u, 0], tete: [0.06, -0.1, 0], outil: [0.26, 1.02 + 0.62 * u, -0.36 + 0.3 * u], axe: [-0.1, -0.1 + 0.9 * u, -1 + 0.7 * u], front: [0, -1, -0.2], mainG: [-0.24, 1.04, -0.36], coudeD: [1, 0, 0.4] }) }],
  etendard: [3.6, 24, true, { g: 1, d: 1, prise: 0.34 }, (t) => { const p = breathing(debout, t, 1.4); return pose(p, { piedG: [-0.17, 0.094, -0.12, 0, 0.1], piedD: [0.17, 0.094, 0.1, 0, -0.3], outil: [0.05, 0.92, -0.27], axe: [0.03 * sin(t * TAU), 1, -0.06], front: [0, 0, -1], coudeG: [-1, -0.3, 0.4], coudeD: [1, -0.3, 0.4] }) }],
  etendardMarche: [1.08, 22, true, { g: 1, d: 1, prise: 0.34 }, (t) => pose(marche(debout, t, { armes: 0 }), { outil: [0.05, 0.94 + 0.012 * cos(2 * t * TAU), -0.28], axe: [0.05 * sin(t * TAU), 1, -0.12], front: [0, 0, -1], coudeG: [-1, -0.3, 0.4], coudeD: [1, -0.3, 0.4] })],
  etendardCourse: [0.66, 18, true, { g: 1, d: 1, prise: 0.34 }, (t) => pose(course(debout, t, { lean: 0.22 }), { outil: [0.05, 0.98 + 0.04 * -cos(2 * t * TAU - 1.2), -0.3], axe: [0.06 * sin(t * TAU), 1, -0.3], front: [0, 0, -1], coudeG: [-1, -0.3, 0.4], coudeD: [1, -0.3, 0.4] })],
  // In water over their head: only the shoulders show, the arms beat the surface.
  nage: [1.5, 26, true, tenue.libre, (t) => { const a = t * TAU, s = sin(a), c = cos(a); return pose(debout, {
    hip: [0.03 * s, 0.86 + 0.035 * sin(2 * a), 0.06], bassin: [-0.22, 0.14 * s, 0.07 * s], buste: [-0.12, -0.2 * s, -0.06 * s], tete: [-0.3 + 0.05 * c, 0.16 * s, 0],
    piedG: [-0.14, 0.16 + 0.1 * s, 0.12 + 0.2 * s, -0.5, 0.1], piedD: [0.14, 0.16 - 0.1 * s, 0.12 - 0.2 * s, -0.5, -0.1],
    mainG: [-0.46 - 0.08 * c, 1.36 + 0.13 * s, -0.36 + 0.2 * c], mainD: [0.46 - 0.08 * c, 1.36 - 0.13 * s, -0.36 - 0.2 * c], coudeG: [-1, 0.1, 0.3], coudeD: [1, 0.1, 0.3],
  }) }],
  // Holding on: one arm up towards whoever pulls, the other over a plank.
  tenu: [2.6, 24, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(debout, {
    hip: [0, 0.88 + 0.02 * s, 0.12], bassin: [-0.32, 0, 0.04 * s], buste: [-0.1 + 0.03 * s, -0.12, 0], tete: [-0.4, 0.1 * c, 0], piedG: [-0.13, 0.2, 0.34 + 0.08 * s, -0.7, 0.1], piedD: [0.13, 0.2, 0.34 - 0.08 * s, -0.7, -0.1],
    mainD: [0.2, 1.74 + 0.02 * s, -0.42], mainG: [-0.34, 1.3, -0.44], coudeD: [0.9, -0.3, 0.3], coudeG: [-1, -0.1, 0.4],
  }) }],
  // The same with a table to lean on: both forearms flat on the wood, the chin above it.
  attable: [3.4, 26, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(debout, {
    hip: [0.01 * c, 0.87 + 0.012 * s, 0.14], bassin: [-0.3, 0, 0.03 * s], buste: [-0.06 + 0.02 * s, 0.04 * c, 0], tete: [-0.16, 0.12 * c, 0], piedG: [-0.13, 0.2, 0.36 + 0.07 * s, -0.7, 0.1], piedD: [0.13, 0.2, 0.36 - 0.07 * s, -0.7, -0.1],
    mainG: [-0.08, 1.365, -0.42], mainD: [0.17, 1.37, -0.44], coudeG: [-1, 0.1, 0.35], coudeD: [1, 0.1, 0.35],
  }) }],
  // A link of the chain: feet wide against the current, a hand in each hand.
  chaine: [2.8, 26, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(debout, {
    hip: [0.03 * c, 0.75 + 0.012 * s, 0.05], bassin: [-0.05, 0, 0.03 * c], buste: [-0.2 + 0.03 * s, 0, -0.03 * c], tete: [0.02, 0.22 * c, 0], piedG: [-0.27, 0.094, -0.12, 0, 0.35], piedD: [0.27, 0.094, 0.14, 0, -0.45],
    mainG: [-0.62, 0.98 + 0.02 * s, -0.1], mainD: [0.62, 0.98 - 0.02 * s, -0.1], coudeG: [-0.3, -1, 0.25], coudeD: [0.3, -1, 0.25],
  }) }],
  // The same chain further out: the hands go higher than the river, a hand each side.
  farandole: [3, 26, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(debout, {
    hip: [0.03 * c, 0.79 + 0.012 * s, 0.04], bassin: [-0.04, 0, 0.03 * c], buste: [-0.12 + 0.03 * s, 0, -0.03 * c], tete: [-0.04, 0.26 * c, 0.03 * s], piedG: [-0.24, 0.094, -0.1, 0, 0.35], piedD: [0.24, 0.094, 0.12, 0, -0.45],
    mainG: [-0.62, 1.2 + 0.015 * s, -0.08], mainD: [0.62, 1.2 + 0.015 * s, -0.08], coudeG: [-0.3, -1, 0.3], coudeD: [0.3, -1, 0.3],
  }) }],
  // « Serrez ! » The arms fold, the head goes in, and the river gets a shoulder.
  serree: [1.1, 20, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(2 * t * TAU); return pose(debout, {
    hip: [0.012 * c, 0.64 + 0.012 * s, 0.1], bassin: [-0.2, 0, 0.02 * s], buste: [-0.34 + 0.02 * c, 0, 0.02 * s], tete: [-0.02, 0.06 * s, 0.05], piedG: [-0.26, 0.094, -0.26, 0, 0.3], piedD: [0.27, 0.094, 0.26, -0.15, -0.4],
    mainG: [-0.5, 1.12 + 0.012 * c, -0.2], mainD: [0.5, 1.12 + 0.012 * c, -0.2], coudeG: [-0.35, -0.9, 0.5], coudeD: [0.35, -0.9, 0.5],
  }) }],
  // The last one of the chain holds somebody who stands higher than the water.
  dernier: [2.8, 26, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(debout, {
    hip: [0.04 + 0.02 * c, 0.8 + 0.012 * s, 0.03], bassin: [-0.03, 0, -0.04], buste: [-0.06 + 0.02 * s, -0.06, -0.06], tete: [-0.24 + 0.04 * s, -0.5 + 0.12 * c, 0], piedG: [-0.24, 0.094, -0.1, 0, 0.35], piedD: [0.24, 0.094, 0.1, 0, -0.45],
    mainG: [-0.61, 1.2 + 0.015 * s, -0.08], mainD: [0.52, 1.52 + 0.02 * s, -0.1], coudeG: [-0.3, -1, 0.3], coudeD: [0.7, -0.7, 0.3],
  }) }],
  // Kneeling at the edge, one arm down to the water, and pulling.
  repeche: [1.9, 24, true, tenue.libre, (t) => { const s = 0.5 - 0.5 * cos(t * TAU); return pose(genou, {
    hip: [0, 0.44, 0.1 + 0.08 * s], bassin: [-0.3 + 0.12 * s, 0, 0], buste: [-0.66 + 0.24 * s, -0.12, 0], tete: [0.22, 0, 0], mainD: [0.14, 0.12 + 0.24 * s, -0.8 + 0.16 * s], mainG: [-0.26, 0.42, -0.32], coudeD: [0.7, -0.2, 0.4], coudeG: [-1, 0.2, 0.3],
  }) }],
  // Water to the waist: elbows up, the whole body pushes.
  // Wading too, and shooing somebody small out of the way with the back of one hand.
  chasse: [1.35, 24, true, tenue.libre, (t) => { const m = marche(debout, t, { armes: 0, stride: 0.8 }), s = sin(t * TAU), c = sin(2 * t * TAU); return pose(m, { bassin: [-0.12, 0.1 * s, 0.04 * s], buste: [-0.22, 0.16 - 0.1 * s, 0], tete: [0.14, -0.06 * s, 0.05], mainG: [-0.4, 1.07 + 0.03 * s, 0.04 - 0.06 * s], mainD: [0.2, 1.1 + 0.05 * c, -0.44 - 0.09 * c], coudeG: [-1, -0.4, 0.4], coudeD: [0.9, -0.5, 0.3] }) }],
  patauge: [1.35, 24, true, tenue.libre, (t) => { const m = marche(debout, t, { armes: 0, stride: 0.8 }), s = sin(t * TAU); return pose(m, { bassin: [-0.12, 0.14 * s, 0.05 * s], buste: [-0.2, -0.26 * s, 0], mainG: [-0.5, 1.2 + 0.05 * s, -0.2 - 0.1 * s], mainD: [0.5, 1.2 - 0.05 * s, -0.2 + 0.1 * s], coudeG: [-1, -0.2, 0.3], coudeD: [1, -0.2, 0.3] }) }],
  // A light held high: the arm is tired, the flame swings a little late.
  eclaire: [3.4, 24, true, tenue.une, (t) => { const s = sin(t * TAU), c = cos(t * TAU - 0.7); return pose(breathing(debout, t), { outil: [0.27, 1.5 + 0.012 * s, -0.3], axe: [0.05 * c, 1, 0.03 * s], front: [0, 0, -1], coudeD: [0.8, -0.8, 0.2], tete: [-0.06, 0.2 * s, 0] }) }],
  eclaireMarche: [1.05, 22, true, tenue.une, (t) => pose(marche(debout, t), { outil: [0.27, 1.49 + 0.02 * cos(2 * t * TAU), -0.32], axe: [0.09 * sin(t * TAU - 0.6), 1, 0.08 * cos(2 * t * TAU - 0.6)], front: [0, 0, -1], coudeD: [0.8, -0.8, 0.2] })],
  eclaireCourse: [0.62, 18, true, tenue.une, (t) => pose(course(debout, t), { outil: [0.28, 1.44 + 0.04 * cos(2 * t * TAU), -0.36], axe: [0.16 * sin(t * TAU - 0.8), 1, 0.2 + 0.1 * cos(2 * t * TAU)], front: [0, 0, -1], coudeD: [0.8, -0.8, 0.2] })],
  // The one who moves a river boat: standing at the stern, the long oar trails
  // behind and swings, the whole weight goes from one foot to the other.
  godille: [2.3, 32, true, { g: 1, d: 1, prise: -0.42 }, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(debout, {
    hip: [0.07 * s, 0.8 - 0.015 * c * c, 0.02], bassin: [-0.06, -0.16 * s, 0.05 * s], buste: [-0.16, -0.24 * s, 0.05 * s], tete: [0.06, 0.3 * s, 0],
    piedG: [-0.2, 0.094, -0.2, 0, 0.1], piedD: [0.2, 0.094, 0.16, 0, -0.5],
    outil: [0.24 + 0.05 * s, 0.98 + 0.02 * c, -0.04], axe: [-0.06 + 0.26 * s, -0.56, 0.83], front: [0.5 * c, 0.3, 0.8], coudeG: [-0.8, -0.3, 0.5], coudeD: [1, 0.1, 0.4],
  }) }],
  'arc.repos': [4.2, 26, true, tenue.arme, (t) => breathing(arcs.bas, t)],
  'arc.marche': [1.05, 22, true, tenue.arme, (t) => { const m = marche(debout, t, { armes: 0 }); return pose(m, shift(arcs.bas, [0, 0.012 * cos(2 * t * TAU), 0.02 * cos(t * TAU)])) }],
  'arc.course': [0.62, 18, true, tenue.arme, (t) => { const m = course(debout, t); return pose(m, shift(tir(m, [-0.2, 1.0, -0.42], [0.55, -0.5, -0.66], 0), [0.03 * cos(t * TAU), 0.04 * -cos(2 * t * TAU - 1.2), -0.05 * cos(t * TAU)])) }],
  'arc.garde': [1.6, 20, true, tenue.arme, (t) => breathing(arcs.garde, t, 1.3)],
  'arc.mur': [2.2, 20, true, tenue.arme, (t) => breathing(tir(accroupi, [-0.02, 0.86, -0.58], [0.05, -0.18, -1], 0.03), t, 1.2)],
  'arc.pare': [0.5, 14, false, tenue.arme, keys([[0, arcs.garde], [0.22, tir(pose(appui, { hip: [0, 0.74, 0.12], buste: [0, 0.1, 0] }), [-0.16, 1.4, -0.46], [0.7, 0.3, -0.6], 0), 0.6], [0.6, tir(pose(appui, { hip: [0, 0.72, 0.14], buste: [0.04, 0.1, 0] }), [-0.16, 1.36, -0.42], [0.7, 0.3, -0.6], 0)], [1, arcs.garde]])],
  'arc.touche': [0.55, 14, false, tenue.arme, keys([[0, arcs.garde], [0.25, tir(pose(appui, { hip: [0.03, 0.76, 0.24], bassin: [0.12, -0.5, 0], buste: [0.26, -0.18, 0.12], tete: [-0.24, 0.4, 0.1], piedD: [0.2, 0.1, 0.62, -0.2, -0.7] }), [-0.18, 1.1, -0.26], [0.4, -0.4, -0.8], 0), 0.55], [1, arcs.garde]])],
  'arc.coup1': [1.5, 46, false, tenue.arme, lacher(arcs.garde, arcs.plein, [0.05, 1.405, -0.74], [0, 0.02, -1], flanc)],
  'arc.coup2': [1.7, 50, false, tenue.arme, lacher(arcs.garde, arcs.haut, [0.05, 1.66, -0.6], [0, 0.62, -0.8], penche)],
  // Held at full draw: the arms shake a little more as time goes by.
  'arc.bande': [1.9, 30, true, tenue.arme, (t) => { const s = 0.004 * sin(t * TAU * 6), c = 0.004 * sin(t * TAU * 5); return shift(breathing(arcs.plein, t, 0.5), [s, c, 0]) }],
  'arc.haut': [1.9, 30, true, tenue.arme, (t) => { const s = 0.004 * sin(t * TAU * 6), c = 0.004 * sin(t * TAU * 5); return shift(breathing(arcs.haut, t, 0.5), [s, c, 0]) }],
  'arc.genou': [1.9, 30, true, tenue.arme, (t) => { const s = 0.004 * sin(t * TAU * 6), c = 0.004 * sin(t * TAU * 5); return shift(breathing(arcs.agenou, t, 0.5), [s, c, 0]) }],
  'arc.arme': [0.9, 24, false, tenue.arme, keys([[0, arcs.garde], [0.25, tir(flanc, [0.04, 1.34, -0.66], [0, 0.02, -1], 0.03)], [1, arcs.plein]])],
  // Lowered without shooting, as slowly as a person who has just decided it.
  'arc.baisse': [2.4, 40, false, tenue.arme, keys([[0, arcs.plein], [0.16, arcs.plein], [0.42, tir(flanc, [0.05, 1.36, -0.7], [0, -0.04, -1], 0.24)], [0.62, tir(pose(flanc, { buste: [-0.06, -0.2, 0] }), [0, 1.16, -0.58], [0.06, -0.35, -1], 0.03)], [1, arcs.bas]])],
  // The string slips off a tired thumb. Nobody shot: the bow did. The hand stays
  // open where it was, then both of them come down.
  'arc.echappe': [2.1, 48, false, tenue.arme, keys([[0, arcs.plein],
    [0.03, tir(flanc, [0.05, 1.405, -0.74], [0, 0.02, -1], 0, { lache: 1, mainD: [0.15, 1.45, 0.17] })],
    [0.06, tir(flanc, [0.06, 1.42, -0.76], [0.02, 0.06, -1], -0.035, { lache: 1, mainD: [0.19, 1.47, 0.2] })],
    [0.12, tir(flanc, [0.05, 1.4, -0.74], [0, 0.02, -1], 0.012, { lache: 1, mainD: [0.2, 1.5, 0.16] })],
    [0.4, tir(pose(flanc, { buste: [0.05, -0.2, 0.04] }), [0.04, 1.37, -0.72], [0.02, 0, -1], 0, { lache: 1, mainD: [0.2, 1.52, 0.1] })],
    [0.72, tir(pose(flanc, { buste: [-0.05, -0.2, 0] }), [0, 1.14, -0.58], [0.06, -0.35, -1], 0, { lache: 1, mainD: [0.17, 1.6, -0.02] })], [1, pose(arcs.bas, { lache: 1 })]])],
  // Hands cupped around the mouth: a name that has to go far.
  crie: [2.2, 30, false, tenue.libre, keys([[0, debout], [0.2, pose(debout, { hip: [0, 0.84, 0.03], buste: [0.16, 0, 0], tete: [-0.2, 0, 0], mainG: [-0.2, 1.3, -0.2], mainD: [0.2, 1.3, -0.2] })], [0.34, pose(debout, { hip: [0, 0.8, -0.06], buste: [-0.2, 0, 0], tete: [-0.12, 0, 0], piedD: [0.14, 0.11, 0.16, -0.25, -0.2], mainG: [-0.085, 1.37, -0.36], mainD: [0.085, 1.37, -0.36], coudeG: [-1, -0.75, 0.05], coudeD: [1, -0.75, 0.05] }), 1.8], [0.74, pose(debout, { hip: [0, 0.79, -0.08], buste: [-0.26, 0, 0], tete: [-0.1, 0, 0], piedD: [0.14, 0.11, 0.18, -0.28, -0.2], mainG: [-0.085, 1.34, -0.42], mainD: [0.085, 1.34, -0.42], coudeG: [-1, -0.75, 0.05], coudeD: [1, -0.75, 0.05] })], [1, debout]])],
  // Both hands on the temples: something that was there is not there any more.
  oublie: [3.2, 26, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(debout, { hip: [0.02 * s, 0.82, 0.02], buste: [-0.1 + 0.03 * s, 0.07 * c, 0], tete: [-0.16 + 0.05 * s, 0.28 * s, 0.06 * c], mainG: [-0.17, 1.5 + 0.01 * c, -0.13], mainD: [0.17, 1.5 - 0.01 * c, -0.13], coudeG: [-1, -0.6, -0.1], coudeD: [1, -0.6, -0.1] }) }],
  // Tied up with parcel string: both hands in the air, and a look at one's own belly.
  ficele: [3.4, 22, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(debout, {
    hip: [0.012 * c, 0.845 + 0.004 * s, 0.01], buste: [-0.13, 0.02 * s, 0], tete: [-0.5 + 0.05 * s, 0.09 * c, 0.03 * s], piedG: [-0.1, 0.094, -0.02, 0, 0.02], piedD: [0.1, 0.094, 0.03, 0, -0.02],
    mainG: [-0.4, 1.36 + 0.012 * s, -0.2], mainD: [0.4, 1.38 - 0.012 * s, -0.18], coudeG: [-0.7, -1, 0.1], coudeD: [0.7, -1, 0.1],
  }) }],
  // Hands on the knees, nose on a label, the eyes go along the line.
  lit: [2, 24, true, tenue.libre, (t) => { const s = sin(t * TAU), u = t < 0.78 ? mix(0.26, -0.26, t / 0.78) : mix(-0.26, 0.26, ease((t - 0.78) / 0.22)); return pose(debout, {
    hip: [0, 0.77 + 0.005 * s, 0.17], bassin: [-0.34, 0, 0], buste: [-0.62, 0.04 * u, 0], tete: [0.12, u, 0.05], piedG: [-0.15, 0.094, 0, 0, 0.14], piedD: [0.16, 0.094, 0.05, 0, -0.2],
    mainG: [-0.17, 0.56, -0.17], mainD: [0.17, 0.56, -0.14], coudeG: [-1, 0.1, 0.35], coudeD: [1, 0.1, 0.35],
  }) }],
  // The same label, but somebody else is holding it: a finger goes along the name.
  lorgne: [2.2, 24, true, tenue.libre, (t) => { const s = sin(t * TAU), u = t < 0.7 ? mix(-1, 1, ease(t / 0.7)) : mix(1, -1, ease((t - 0.7) / 0.3)); return pose(debout, {
    hip: [0, 0.83 + 0.004 * s, 0.05], bassin: [-0.12, 0, 0], buste: [-0.3, 0.06, 0.02 * s], tete: [-0.24, 0.05 * u, 0.08], piedG: [-0.13, 0.094, -0.14, 0, 0.1], piedD: [0.14, 0.094, 0.1, 0, -0.2],
    mainG: [-0.24, 0.86, 0.02], mainD: [0.08 + 0.05 * u, 1.13, -0.52], coudeG: [-1, 0.1, 0.6], coudeD: [0.9, -0.8, 0.2],
  }) }],
  // A parcel given, then a parcel taken: 22 cm between the hands, and the last
  // frame of `recoit` keeps it against the chest for as long as one wants.
  tend: [0.6, 18, false, tenue.libre, keys([
    [0, pose(debout, { mainG: [-0.12, 1.04, -0.3], mainD: [0.12, 1.04, -0.3], coudeG: [-1, -0.7, 0.4], coudeD: [1, -0.7, 0.4] })],
    [0.62, pose(debout, { hip: [0, 0.83, -0.05], bassin: [-0.08, 0, 0], buste: [-0.24, 0, 0], tete: [0.14, 0, 0], piedG: [-0.13, 0.094, -0.24, 0, 0.06], mainG: [-0.12, 1.1, -0.68], mainD: [0.12, 1.1, -0.68], coudeG: [-0.6, -1, 0.1], coudeD: [0.6, -1, 0.1] })],
    [1, pose(debout, { hip: [0, 0.84, -0.03], bassin: [-0.05, 0, 0], buste: [-0.18, 0, 0], tete: [0.12, 0, 0], piedG: [-0.13, 0.094, -0.24, 0, 0.06], mainG: [-0.15, 1.06, -0.6], mainD: [0.15, 1.06, -0.6], coudeG: [-0.6, -1, 0.1], coudeD: [0.6, -1, 0.1] })]])],
  recoit: [0.6, 18, false, tenue.libre, keys([
    [0, debout],
    [0.42, pose(debout, { hip: [0, 0.85, -0.02], buste: [-0.16, 0, 0], tete: [0.02, 0, 0], mainG: [-0.17, 1.04, -0.56], mainD: [0.17, 1.04, -0.56], coudeG: [-0.7, -1, 0.1], coudeD: [0.7, -1, 0.1] })],
    [1, pose(debout, { buste: [-0.02, 0, 0], tete: [-0.34, 0.06, 0], mainG: [-0.12, 1.02, -0.29], mainD: [0.12, 1.02, -0.29], coudeG: [-1, -0.7, 0.4], coudeD: [1, -0.7, 0.4] })]])],
  // What `brandit` was holding up comes down, into the wood in front, and stays
  // in it for a moment: 'quand' at 0.27 is the blow.
  cogne: [1.1, 26, false, { g: 1, d: 1, prise: 0.13 }, (t) => {
    const haut = pose(appui, { hip: [0, 0.8, 0.05], bassin: [0.04, -0.3, 0], buste: [0.13, 0.1, 0.03], tete: [0.02, 0.2, 0], outil: [0.13, 1.6, -0.02], axe: [-0.12, 0.78, 0.62], front: [0, 0.62, -0.78], coudeG: [-1, -0.2, -0.2], coudeD: [1, -0.2, -0.1] })
    const bas = (k) => pose(appui, { hip: [0, 0.71, -0.06 + k], bassin: [-0.16, 0.3, 0], buste: [-0.36, 0.3, 0], tete: [0.2, -0.3, 0], outil: [0.02, 0.9, -0.52 + k], axe: [-0.22, 0.02, -0.97], front: [-0.95, -0.2, 0.2], coudeG: [-1, -0.4, 0.1], coudeD: [1, -0.4, 0.1] })
    if (t < 0.27) return lerp(haut, bas(0), (t / 0.27) ** 1.8)
    if (t < 0.62) return bas(0.008 * sin(t * TAU * 11) * (1 - (t - 0.27) / 0.35))
    return lerp(bas(0), pose(appui, { outil: [0.2, 0.98, -0.26], axe: [-0.1, 0.55, -0.83], front: [0, -0.83, -0.55] }), ease((t - 0.62) / 0.38))
  }],
  // Spits in his hands and rubs them: the tool waits, head down against his leg.
  crache: [0.8, 22, false, tenue.libre, (t) => {
    const s = sin(t * TAU * 3.5) * ease((t - 0.42) / 0.12), k = t < 0.3 ? ease(t / 0.3) : 1, h = { outil: [0.33, 0.6, -0.12], axe: [-0.1, -0.97, -0.2], front: [0, 0.2, -1] }
    return lerp(pose(debout, h), pose(debout, { ...h, hip: [0, 0.85, 0.02], buste: [-0.2 + (t < 0.4 ? 0.1 : 0), 0, 0], tete: [-0.3 - 0.16 * sin(PI * min(1, t / 0.42)), 0, 0], mainG: [-0.045, 1.2 + 0.035 * s, -0.27], mainD: [0.045, 1.2 - 0.035 * s, -0.27], coudeG: [-1, -0.5, 0.2], coudeD: [1, -0.5, 0.2] }), k)
  }],
  // One end of a long saw. The other end is somebody else, half a turn later.
  scie: [1.15, 24, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(debout, {
    hip: [0.02, 0.66, 0.1 + 0.07 * s], bassin: [-0.2, 0.05, 0], buste: [-0.5 + 0.12 * s, 0.06 * s, 0], tete: [0.3, 0.05, 0], piedG: [-0.17, 0.094, -0.3, 0, 0.1], piedD: [0.19, 0.12, 0.38, -0.25, -0.45],
    mainG: [-0.05, 0.76, -0.44 + 0.17 * s], mainD: [0.06, 0.78, -0.44 + 0.17 * s], coudeG: [-1, -0.2, 0.3], coudeD: [1, -0.2, 0.3],
  }) }],
  // Sitting down, a sock that is too small, and patience.
  enfile: [3, 30, true, tenue.libre, (t) => {
    const tire_ = t < 0.62 ? ease(t / 0.62) : 1 - ease((t - 0.62) / 0.38), s = sin(t * TAU * 3) * 0.012, z = -0.52, y = 0.36
    return recule(pose(assis, {
      hip: [0, 0.17, 0.16], bassin: [0.06 + 0.06 * tire_, 0, 0], buste: [-0.62 + 0.14 * tire_, -0.06, 0], tete: [-0.16, -0.04, 0.06], piedG: [-0.24, 0.094, -0.44, 0, 0.6], piedD: [0.05, y + s, z, 0.62, 0.05],
      mainG: [-0.04, y + 0.03 + 0.1 * tire_ + s, z - 0.17 + 0.25 * tire_], mainD: [0.15, y + 0.03 + 0.1 * tire_ + s, z - 0.17 + 0.25 * tire_], coudeG: [-1, 0, 0.3], coudeD: [1, 0, 0.3],
    }), 0.28)
  }],
  // The axe goes up and stays there, trembling a little, long enough for somebody to
  // change his mind. (`leve` is an empty hand with a light.)
  brandit: [1.8, 40, false, { g: 1, d: 1, prise: 0.13 }, (t) => {
    const bas = pose(appui, { outil: [0.2, 0.98, -0.26], axe: [-0.1, 0.55, -0.83], front: [0, -0.83, -0.55] }), haut = (k) => pose(appui, { hip: [0, 0.8, 0.05], bassin: [0.04, -0.3, 0], buste: [0.13, 0.1, 0.03], tete: [0.02, 0.2, 0], outil: [0.13 + k, 1.6, -0.02], axe: [-0.12, 0.78, 0.62 + k * 2], front: [0, 0.62, -0.78], coudeG: [-1, -0.2, -0.2], coudeD: [1, -0.2, -0.1] })
    return t < 0.22 ? lerp(bas, haut(0), ease(t / 0.22)) : haut(0.006 * sin(t * TAU * 9) * ease((t - 0.22) / 0.6))
  }],
  // A whole rank that stamps on the spot, one heel at a time, before it goes.
  pietine: [0.9, 24, true, tenue.une, (t) => {
    const u = t < 0.62 ? ease(t / 0.62) : (1 - (t - 0.62) / 0.12) * (t < 0.74), l = max(0, u)
    return pose(debout, { hip: [-0.05 + 0.02 * l, 0.8 + 0.035 * l, 0.02], bassin: [0, 0, 0.05 * l], buste: [-0.2 + 0.08 * l, 0.06, 0], tete: [0.12, 0, 0], piedG: [-0.15, 0.094, -0.06, 0, 0.12], piedD: [0.16, 0.094 + 0.27 * l, -0.06 - 0.12 * l, 0.35 * l, -0.12], outil: [0.3, 1.02 + 0.07 * l, -0.24], axe: [0.05, 1, -0.16], front: [0, 0, -1], mainG: [-0.3, 0.96 + 0.05 * l, -0.2], coudeG: [-1, -0.3, 0.4], coudeD: [1, -0.4, 0.4] })
  }],
  // One knee down, a lace that was already tied, and all the time it takes.
  lacet: [2.8, 26, true, tenue.libre, (t) => {
    const s = sin(t * TAU), u = sin(t * TAU * 3) * 0.018, y = 0.19 + 0.045 * max(0, s)
    return pose(genou, { hip: [0, 0.46, 0.1], bassin: [-0.16, 0, 0], buste: [-0.66 + 0.03 * s, 0.06, 0], tete: [-0.12 + 0.16 * max(0, -s), 0.12 * max(0, -s), 0], piedG: [-0.1, 0.094, -0.34, 0, 0.08], mainG: [-0.17 - 0.05 * max(0, s), y + u, -0.37], mainD: [-0.03 + 0.05 * max(0, s), y - u, -0.37], coudeG: [-1, 0.1, 0.3], coudeD: [1, 0.1, 0.3] })
  }],
  // One sole on a doormat that is not there any more: back, forth, and a look at it.
  essuie: [1.15, 26, true, tenue.libre, (t) => {
    const s = sin(t * TAU), c = cos(t * TAU * 2)
    return pose(debout, { hip: [-0.055, 0.83 + 0.006 * c, 0.03], bassin: [0, 0.05 * s, 0.03], buste: [-0.16, -0.05 * s, -0.03], tete: [-0.5, -0.14, 0], piedG: [-0.09, 0.094, 0.02, 0, 0.1], piedD: [0.12, 0.102, -0.1 - 0.15 * s, -0.1 - 0.12 * s, -0.12], mainG: [-0.34, 0.92, -0.08 + 0.05 * s], mainD: [0.35, 0.93, -0.06 - 0.05 * s], coudeG: [-1, -0.2, 0.5], coudeD: [1, -0.2, 0.5] })
  }],
  // Water to the chin, a shoulder offered. Somebody steps on it, and says sorry.
  sousPied: [1, 26, false, tenue.libre, keys([
    [0, pose(debout, { hip: [-0.03, 0.82, 0], bassin: [0, 0, 0.05], buste: [-0.04, -0.12, 0.13], tete: [-0.16, 0.24, 0.26], piedG: [-0.24, 0.094, -0.08, 0, 0.3], piedD: [0.22, 0.094, 0.1, 0, -0.35], mainD: [0.34, 1.32, -0.16], mainG: [-0.5, 1.24, -0.28], coudeD: [1, -0.8, 0.2], coudeG: [-1, -0.3, 0.3] })],
    [0.3, pose(debout, { hip: [0, 0.66, 0.03], bassin: [-0.04, 0, 0.03], buste: [-0.14, -0.08, 0.1], tete: [-0.05, 0.3, 0.32], piedG: [-0.24, 0.094, -0.08, 0, 0.3], piedD: [0.22, 0.094, 0.1, 0, -0.35], mainD: [0.3, 1.2, -0.12], mainG: [-0.56, 1.18, -0.2], coudeD: [1, -0.7, 0.2], coudeG: [-1, -0.1, 0.3] }), 0.6],
    [0.58, pose(debout, { hip: [0, 0.69, 0.03], bassin: [-0.03, 0, 0.03], buste: [-0.12, -0.08, 0.1], tete: [-0.08, 0.28, 0.3], piedG: [-0.24, 0.094, -0.08, 0, 0.3], piedD: [0.22, 0.094, 0.1, 0, -0.35], mainD: [0.31, 1.22, -0.13], mainG: [-0.54, 1.2, -0.22], coudeD: [1, -0.7, 0.2], coudeG: [-1, -0.1, 0.3] })],
    [1, pose(debout, { hip: [-0.03, 0.82, 0], bassin: [0, 0, 0.05], buste: [-0.04, -0.12, 0.13], tete: [-0.16, 0.24, 0.26], piedG: [-0.24, 0.094, -0.08, 0, 0.3], piedD: [0.22, 0.094, 0.1, 0, -0.35], mainD: [0.34, 1.32, -0.16], mainG: [-0.5, 1.24, -0.28], coudeD: [1, -0.8, 0.2], coudeG: [-1, -0.3, 0.3] })]])],
  // Sitting on the ground and laughing: the shoulders first, then a hand that slaps
  // whatever is under it.
  rit: [1.5, 34, true, tenue.libre, (t) => {
    const s = sin(t * TAU), k = 0.03 * sin(t * TAU * 6) * (0.6 + 0.4 * s), u = max(0, sin(t * TAU * 2 + 1)) ** 2
    return recule(pose(assis, {
      hip: [0, 0.17 + 0.25 * k, 0.13], bassin: [0.24 + 0.05 * s, 0, 0], buste: [-0.26 + 0.17 * s + k, 0.06 * s, 0.05 * s], tete: [-0.42 + 0.2 * s + k, 0.1 * s, 0.03],
      mainG: [-0.12, 0.45 + 0.5 * k, -0.2], coudeG: [-1, -0.2, 0.3], mainD: [0.44, 0.1 + 0.34 * u, -0.04], coudeD: [1, 0.2, 0.5],
    }), 0.28)
  }],
  // On both knees where there is no room to stand up: a bow, then an arm that waves.
  merci: [2.8, 34, true, tenue.libre, (t) => {
    const u = t < 0.36 ? sin((t / 0.36) * PI) : 0, v = t > 0.36 ? sin(((t - 0.36) / 0.64) * PI) : 0, w = sin(t * TAU * 5)
    return pose(genou, {
      hip: [0, 0.37 - 0.03 * u, 0.13], bassin: [-0.05 - 0.2 * u, 0, 0], buste: [-0.1 - 0.62 * u + 0.05 * v, 0, 0], tete: [-0.03 - 0.1 * u, 0, 0.04 * v],
      piedG: [-0.13, 0.12, 0.42, -1.25, 0], piedD: [0.13, 0.12, 0.42, -1.25, 0],
      mainG: [-0.17, 0.42, -0.2], coudeG: [-1, -0.1, 0.5], mainD: [0.17 + 0.16 * v + 0.12 * w * v, 0.42 + 0.98 * v, -0.2], coudeD: [1, -0.1 - 0.5 * v, 0.5],
    })
  }],
  // Kneeling on something that floats, and no oar: one hand after the other, far
  // forwards, then along the side.
  pagaie: [1.7, 30, true, tenue.libre, (t) => {
    const main = (k) => { const a = (t + k) * TAU, s = sin(a), c = cos(a); return [0.46 + 0.04 * c, 0.2 + 0.24 * max(-0.75, s), -0.2 - 0.36 * c] }, D = main(0), G = main(0.5), s = sin(t * TAU + 0.6)
    return pose(genou, {
      hip: [0, 0.37, 0.13], bassin: [-0.16, 0.1 * s, 0.04 * s], buste: [-0.5, 0.16 * s, 0.09 * s], tete: [0.3, -0.1 * s, 0],
      piedG: [-0.13, 0.12, 0.42, -1.25, 0], piedD: [0.13, 0.12, 0.42, -1.25, 0],
      mainG: [-G[0], G[1], G[2]], coudeG: [-1, 0.3, 0.5], mainD: D, coudeD: [1, 0.3, 0.5],
    })
  }],
  // Asleep where they sat down: the head goes, goes, and comes back all at once.
  dortAssis: [5.2, 34, true, tenue.libre, (t) => {
    const u = t < 0.84 ? ease(t / 0.84) : 1 - ease((t - 0.84) / 0.07), s = sin(t * TAU * 2)
    return recule(pose(assis, {
      bassin: [0.1, 0, 0], buste: [-0.52 - 0.1 * u + 0.015 * s, 0.05, 0.04 + 0.1 * u], tete: [-0.24 - 0.4 * u, 0.06, 0.05 + 0.3 * u], piedG: [-0.17, 0.094, -0.4, 0, 0.3], piedD: [0.17, 0.094, -0.43, 0, -0.35],
      mainG: [-0.13, 0.4, -0.41], mainD: [0.15, 0.41, -0.43], coudeG: [-0.7, -0.5, 0.3], coudeD: [0.7, -0.5, 0.3],
    }), 0.28)
  }],
  // Lost, in single file: a hand on the sleeve of the one in front, small steps.
  file: [1.5, 24, true, tenue.une, (t) => { const m = marche(debout, t, { armes: 0, stride: 0.72 }), s = sin(t * TAU); return pose(m, { buste: [-0.15, -0.1 * s, 0], tete: [0.03, 0.34 * s, 0], mainG: [-0.17, 1.15 + 0.015 * s, -0.55], coudeG: [-0.7, -0.7, 0.2], outil: [0.27, 1.3, -0.24], axe: [0.1 + 0.04 * s, 1, 0.12], front: [0, 0, -1], coudeD: [0.8, -0.7, 0.3] }) }],
  // Carried on somebody's back: the place of the body is the place of who carries.
  dos: [2.6, 22, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(debout, {
    hip: [0, 0.98 + 0.008 * s, 0.27], bassin: [-0.34, 0, 0], buste: [-0.2 - 0.02 * s, 0.06, 0.04], tete: [0.16, 0.3, 0.1], piedG: [-0.29, 0.5, -0.2, -0.35, 0.3], piedD: [0.29, 0.5, -0.2, -0.35, -0.3],
    mainG: [0.05, 1.2, -0.25], mainD: [-0.04, 1.16, -0.27], coudeG: [-1, -0.5, 0], coudeD: [1, -0.5, 0],
  }) }],
  // An empty hand that lifts a small light, and does not tire of it.
  leve: [4, 24, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(breathing(debout, t), { mainD: [0.25, 1.76 + 0.012 * s, -0.3], coudeD: [1, -0.5, 0.1], tete: [-0.08, 0.1 * s, 0], buste: [0.02, 0.08, -0.03] }) }],
  // The hat in both hands, in front of the belt.
  decouvert: [4.2, 22, true, tenue.libre, (t) => breathing(pose(debout, { tete: [-0.24, 0, 0], buste: [-0.1, 0, 0], mainG: [-0.2, 1.1, -0.29], mainD: [0.2, 1.1, -0.29], coudeG: [-1, -0.6, 0.4], coudeD: [1, -0.6, 0.4] }), t)],
  // Waist-deep, against somebody who stands higher: every blow goes up.
  'hampe.haut': [0.76, 22, false, tenue.hampe, keys([
    [0, styles.hampe.garde],
    [0.3, pose(styles.hampe.garde, { hip: [0, 0.68, 0.12], bassin: [0, -0.6, 0], buste: [0.04, 0.05, 0], tete: [0.3, 0.45, 0], outil: [0.31, 0.92, 0.2], axe: [-0.2, 0.42, -0.88] })],
    [0.48, pose(styles.hampe.garde, { hip: [0, 0.8, -0.2], bassin: [0, 0.05, 0], buste: [-0.2, 0.22, 0], tete: [0.42, -0.18, 0], outil: [0.17, 1.3, -0.3], axe: [-0.12, 0.6, -0.79], piedG: [-0.13, 0.094, -0.56, 0, 0.05], piedD: [0.17, 0.13, 0.34, -0.4, -0.6] }), 2],
    [0.65, pose(styles.hampe.garde, { hip: [0, 0.79, -0.18], bassin: [0, 0.02, 0], buste: [-0.18, 0.2, 0], tete: [0.4, -0.15, 0], outil: [0.18, 1.27, -0.26], axe: [-0.12, 0.56, -0.82], piedG: [-0.13, 0.094, -0.56, 0, 0.05], piedD: [0.17, 0.13, 0.34, -0.4, -0.6] })],
    [1, styles.hampe.garde],
  ])],
  'arme.haut': [0.76, 22, false, tenue.arme, keys([
    [0, styles.arme.garde],
    [0.32, pose(styles.arme.garde, { hip: [0, 0.7, 0.08], bassin: [0, -0.7, 0], buste: [-0.12, -0.35, 0], tete: [0.3, 0.6, 0], outil: [0.46, 0.92, 0.12], axe: [0.6, -0.2, 0.6], front: [-0.4, 0.5, -0.7] })],
    [0.5, pose(styles.arme.garde, { hip: [0, 0.82, -0.14], bassin: [0, 0.25, 0], buste: [0.02, 0.32, 0], tete: [0.42, -0.3, 0], outil: [0.1, 1.5, -0.44], axe: [-0.1, 0.72, -0.62], front: [0, 0.6, -0.75], piedG: [-0.13, 0.094, -0.48, 0, 0.05] }), 1.7],
    [0.68, pose(styles.arme.garde, { hip: [0, 0.81, -0.12], bassin: [0, 0.32, 0], buste: [0.05, 0.38, 0], tete: [0.4, -0.35, 0], outil: [-0.06, 1.58, -0.32], axe: [-0.42, 0.86, -0.2], front: [-0.2, 0.3, -0.9], piedG: [-0.13, 0.094, -0.48, 0, 0.05] })],
    [1, styles.arme.garde],
  ])],
  // A sleeve full of river, held up by its end until it is empty.
  essore: [3.2, 30, true, tenue.libre, (t) => { const s = sin(t * TAU), k = 0.5 - 0.5 * cos(t * TAU); return pose(breathing(debout, t), { buste: [-0.1, 0.12, -0.04], tete: [-0.2, 0.24, 0.05], mainD: [0.42, 1.18 + 0.06 * k, -0.26], coudeD: [1, -0.25 + 0.2 * k, 0.3], mainG: [0.14, 1.26 + 0.05 * k, -0.22 + 0.02 * s], coudeG: [-1, -0.7, 0.1] }) }],
  marcheLibre: [1.05, 22, true, tenue.libre, (t) => marche(debout, t)],
  courseLibre: [0.6, 18, true, tenue.libre, (t) => course(debout, t)],
  frappePorte: [1.3, 26, false, tenue.une, keys([[0, debout], ...[0.2, 0.42, 0.64].flatMap((k) => [[k - 0.08, pose(debout, { outil: [0.22, 1.36, -0.3], axe: [0, 1, 0], front: [0, 0, -1] })], [k, pose(debout, { outil: [0.18, 1.38, -0.46], axe: [0, 1, -0.1], front: [0, 0, -1] })]]), [1, debout]])],
})
// ---- a crowd too tight to choose where it goes ------------------------------
// Forearms folded on the chest to keep some room to breathe, chin up.
const tasse = pose(debout, {
  hip: [0, 0.864, 0], buste: [-0.03, 0, 0], tete: [0.2, 0, 0], piedG: [-0.09, 0.094, -0.02, 0, 0.1], piedD: [0.09, 0.094, 0.04, 0, -0.12],
  mainG: [-0.1, 1.27, -0.27], mainD: [0.12, 1.19, -0.3], coudeG: [-0.45, -1, 0.05], coudeD: [0.45, -1, 0.05],
})
const etouffe = (p, t, k = 1) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(p, { hip: [p.hip[0] + 0.012 * k * c, p.hip[1] + 0.006 * s, p.hip[2]], buste: [p.buste[0] + 0.03 * s, p.buste[1] + 0.05 * k * c, 0.02 * k * c], tete: [p.tete[0] + 0.05 * s, p.tete[1] + 0.3 * k * sin(t * TAU + 0.8), 0.04 * k * c], mainG: p.mainG.map((v, i) => v + [0, 0.012 * s, 0][i]), mainD: p.mainD.map((v, i) => v + [0, 0.012 * s, 0][i]) }) }
Object.assign(GESTES, {
  serre: [3.1, 26, true, tenue.libre, (t) => etouffe(tasse, t)],
  // Both palms on the back in front, which is somebody's.
  serreDos: [2.7, 24, true, tenue.libre, (t) => etouffe(pose(tasse, { hip: [0, 0.845, 0.03], bassin: [-0.06, 0, 0], buste: [-0.13, 0, 0], tete: [0.24, 0, 0], piedD: [0.11, 0.1, 0.2, -0.12, -0.2], mainG: [-0.17, 1.27, -0.4], mainD: [0.17, 1.23, -0.4], coudeG: [-0.7, -0.8, 0.1], coudeD: [0.7, -0.8, 0.1] }), t, 0.7)],
  serrePas: [0.72, 20, true, tenue.libre, (t) => { const m = marche(tasse, t, { armes: 0, stride: 0.42, sway: 1.5 }); return pose(m, { mainG: tasse.mainG, mainD: tasse.mainD, tete: [0.2, 0.12 * sin(t * TAU), 0] }) }],
  // Backing away from an opening umbrella, arms wide so that nobody falls behind.
  ecarte: [0.8, 20, true, tenue.libre, (t) => { const m = marche(debout, 1 - t, { armes: 0, stride: 0.5 }), s = sin(t * TAU); return pose(m, { hip: [0, 0.84, 0.03], bassin: [0.05, 0, 0], buste: [0.1, 0.06 * s, 0], tete: [-0.12, 0, 0], mainG: [-0.5, 1.02 + 0.03 * s, 0.02], mainD: [0.5, 1.02 - 0.03 * s, 0.02], coudeG: [-0.5, -1, -0.1], coudeD: [0.5, -1, -0.1] }) }],
  // Arm in arm with two strangers, and the whole weight against the others.
  cordon: [2.9, 26, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(debout, {
    hip: [0.02 * c, 0.8 + 0.008 * s, 0.05], bassin: [0.09 + 0.02 * s, 0, 0.02 * c], buste: [-0.08 - 0.02 * s, 0.04 * c, 0], tete: [-0.02, 0.24 * c, 0], piedG: [-0.2, 0.094, -0.2, 0, 0.25], piedD: [0.2, 0.094, -0.14, 0, -0.25],
    mainG: [-0.055, 1.05 + 0.01 * s, -0.27], mainD: [0.055, 1.04 + 0.01 * s, -0.3], coudeG: [-1, -0.35, 0.3], coudeD: [1, -0.35, 0.3],
  }) }],
  // Somebody without any air. The arm stays up for as long as it can, then a
  // little less: ten seconds, read from thirty metres away.
  brasSeul: [10, 72, false, tenue.libre, (t) => {
    const w = sin(t * TAU * 11) * (1 - t), k = ease((t - 0.3) / 0.45), l = ease((t - 0.78) / 0.22), haut = lerp([0.15 + 0.07 * w, 1.99, -0.05], [0.2 + 0.03 * w, 1.72, -0.16], k)
    return pose(etouffe(tasse, (t * 3) % 1, 0.8), { hip: [0.01 * w, 0.87 - 0.05 * k - 0.06 * l, 0.01], tete: lerp(lerp([0.46, 0.1 * w, 0], [0.24, 0.1, 0.16], k), [-0.38, 0.1, 0.3], l), buste: [-0.02 - 0.12 * l, 0.06, 0.05 * k], mainD: lerp(haut, [0.24, 1.18, -0.2], l), coudeD: lerp([0.9, 0, 0.35], [0.6, -1, 0.1], k) })
  }],
  // The same, with somebody's two hands under the arms: carried out backwards.
  soutenu: [2.4, 24, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(debout, { hip: [0, 0.74, 0.04], bassin: [0.2, 0, 0.03 * s], buste: [0.05, 0, 0.05], tete: [-0.3 + 0.03 * s, 0.1, 0.16], piedG: [-0.12, 0.094, -0.34, 0.1, 0.2], piedD: [0.13, 0.094, -0.24, 0.05, -0.3], mainG: [-0.3, 0.82, -0.1], mainD: [0.3, 0.8, -0.08] }) }],
  // An umbrella held up over everybody, by the end of its handle.
  ombrelle: [3.7, 26, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU - 0.7); return pose(breathing(debout, t), { bouclier: [0.1 + 0.02 * c, 2.1 + 0.01 * s, -0.17], face: [0.08 + 0.04 * c, 1, -0.1 + 0.03 * s], mainD: [0.11, 1.69 + 0.01 * s, -0.17], coudeD: [0.9, -0.7, 0.2], tete: [0.1, 0.22 * s, 0] }) }],
  ombrelleMarche: [1.05, 22, true, tenue.libre, (t) => { const c = cos(2 * t * TAU), s = sin(t * TAU - 0.6); return pose(marche(debout, t), { bouclier: [0.1 + 0.02 * s, 2.1 + 0.018 * c, -0.2], face: [0.09 * s, 1, -0.12 + 0.05 * c], mainD: [0.11, 1.69 + 0.018 * c, -0.2], coudeD: [0.9, -0.7, 0.2] }) }],
  // Hands flat under something very heavy. This one is not played: its time is
  // the height left, from 0 (arms straight, 2.02 m) to 1 (crouched, 0.98 m).
  porteHaut: [1, 45, false, tenue.libre, (t) => {
    const y = 2.02 - 1.04 * t, p = t * t * (3 - 2 * t), hip = mix(0.868, 0.4, p ** 1.15), dos = mix(0.02, -0.62, p), w = mix(0.13, 0.22, t)
    return pose(debout, { hip: [0, hip, mix(0, 0.1, p)], bassin: [mix(0, -0.16, p), 0, 0], buste: [dos, 0, 0], tete: [mix(0.34, 0.2, p), 0, 0], piedG: [-w, 0.094, mix(-0.12, -0.27, p), 0, 0.25], piedD: [w, 0.094 + 0.05 * p, mix(0.12, 0.24, p), -0.55 * p, -0.35], mainG: [mix(-0.2, -0.3, t), y, mix(-0.12, -0.3, p)], mainD: [mix(0.2, 0.3, t), y, mix(-0.12, -0.3, p)], coudeG: [-1, -0.3, mix(-0.5, 0.2, p)], coudeD: [1, -0.3, mix(-0.5, 0.2, p)] })
  }],
  // The same against a slope: a wall that leans over us. Time is the height of
  // the hands, 1.72 m to 0.86 m, always 0.42 m in front, so that heads stay clear.
  penteHaut: [1, 40, false, tenue.libre, (t) => {
    const y = 1.72 - 0.86 * t, p = t * t * (3 - 2 * t)
    return pose(debout, { hip: [0, mix(0.84, 0.52, p), mix(0.05, 0.12, p)], bassin: [mix(-0.06, -0.16, p), 0.06, 0], buste: [mix(-0.08, -0.4, p), -0.05, 0], tete: [mix(0.26, 0.42, p), 0, 0], piedG: [-0.14, 0.094, -0.2, 0, 0.2], piedD: [0.15, 0.14, mix(0.42, 0.46, p), -0.5, -0.3], mainG: [-0.23, y, -0.42], mainD: [0.23, y + 0.02, -0.42], coudeG: [-0.8, -0.7, 0.1], coudeD: [0.8, -0.7, 0.1] })
  }],
  // The end of it: from 0.98 m to the ground, on one knee, fingers under the edge.
  poseBas: [1, 40, false, tenue.libre, (t) => {
    const y = 0.98 - 0.9 * t, p = t * t * (3 - 2 * t)
    return pose(debout, { hip: [0, mix(0.4, 0.36, p), mix(0.1, 0.16, p)], bassin: [mix(-0.16, -0.5, p), 0, 0], buste: [mix(-0.62, -0.72, p), 0, 0], tete: [mix(0.2, 0.62, p), 0, 0], piedG: [-0.22, 0.094, -0.27, 0, 0.25], piedD: [0.2, 0.144, mix(0.24, 0.34, p), mix(-0.55, -0.9, p), -0.35], mainG: [-0.3, y, mix(-0.3, -0.42, p)], mainD: [0.3, y, mix(-0.3, -0.42, p)], coudeG: [-1, 0.2, 0.3], coudeD: [1, 0.2, 0.3] })
  }],
  // All one's weight on a bar at the height of the belt, knees bent, looking up at what it does.
  pese: [2.2, 24, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(debout, { hip: [0.01 * c, 0.62 + 0.03 * s, 0.1], bassin: [0.12, 0, 0.02 * c], buste: [-0.2 - 0.05 * s, 0.04 * c, 0], tete: [0.42 + 0.05 * s, 0.1 * c, 0], piedG: [-0.17, 0.094, -0.14, 0, 0.2], piedD: [0.18, 0.094, 0.06, 0, -0.24], mainG: [-0.17, 0.86 + 0.02 * s, -0.36], mainD: [0.17, 0.86 + 0.02 * s, -0.36], coudeG: [-0.8, 0.3, 0.6], coudeD: [0.8, 0.3, 0.6] }) }],
  // The same people when the bar went up with them. Hands at 1.98 m over the feet, legs looking for the ground.
  pend: [3.1, 36, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU), k = sin(2 * t * TAU + 0.6); return pose(debout, { hip: [0.05 * s, 0.87 + 0.012 * k, 0.03 * c], bassin: [0.05 * c, 0.12 * s, 0.07 * s], buste: [0.03, -0.1 * s, -0.05 * s], tete: [-0.3 + 0.1 * c, 0.42 * sin(t * TAU + 1.1), 0], piedG: [-0.11 + 0.09 * s, 0.09 + 0.05 * max(0, k), 0.06 + 0.13 * k, -0.62, 0.12], piedD: [0.12 + 0.09 * s, 0.07 + 0.06 * max(0, -k), 0.04 - 0.15 * k, -0.7, -0.14], mainG: [-0.19, 1.98, -0.02], mainD: [0.19, 1.98, -0.02], coudeG: [-0.9, 0, 0.35], coudeD: [0.9, 0, 0.35] }) }],
  // On a ladder. The rungs are 0.36 m in front of the feet, the uprights at 0.24 on
  // each side. One turn of `grimpe` is 0.67 m, two rungs: its time follows the climb.
  grimpe: [1.1, 24, true, tenue.libre, (t) => {
    const monte = (f) => { const u = f % 1; return u < 0.62 ? 0.42 - 0.67 * u : 0.0046 + 0.4154 * ease((u - 0.62) / 0.38) }, leve = (f) => { const u = f % 1; return u < 0.62 ? 0 : sin(((u - 0.62) / 0.38) * PI) }
    const g = monte(t), d = monte(t + 0.5), s = sin(t * TAU)
    return pose(debout, { hip: [0.03 * s, 0.93, 0.0], bassin: [-0.06, 0.08 * s, 0.05 * s], buste: [-0.1, -0.08 * s, 0], tete: [0.42, 0.06 * s, 0], piedG: [-0.13, 0.094 + g, -0.22 + 0.09 * leve(t), -0.12, 0.1], piedD: [0.13, 0.094 + d, -0.22 + 0.09 * leve(t + 0.5), -0.12, -0.1], mainG: [-0.25, 1.2 + monte(t + 0.5), -0.33 + 0.07 * leve(t + 0.5)], mainD: [0.25, 1.2 + monte(t), -0.33 + 0.07 * leve(t)], coudeG: [-0.7, -0.8, 0.3], coudeD: [0.7, -0.8, 0.3] })
  }],
  // Holding on while the whole ladder leaves: a chin over the shoulder, to see where to.
  agrippe: [2.3, 22, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(debout, { hip: [0.012 * c, 0.86 + 0.008 * s, 0.02], bassin: [-0.02, 0, 0.01 * c], buste: [-0.08, 0.05 * c, 0], tete: [0.16 + 0.03 * s, -0.5 + 0.14 * c, 0], piedG: [-0.13, 0.094, -0.22, -0.1, 0.1], piedD: [0.13, 0.094, -0.22, -0.1, -0.1], mainG: [-0.25, 1.24, -0.33], mainD: [0.25, 1.46, -0.33], coudeG: [-0.8, -0.7, 0.2], coudeD: [0.8, -0.7, 0.2] }) }],
  // The same person ten metres later: one hand is enough, one leg too.
  passager: [1.24, 26, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU), k = sin(2 * t * TAU); return pose(debout, { hip: [0.13 + 0.02 * s, 0.86 + 0.012 * k, 0.1], bassin: [0.05, -0.34, -0.16 - 0.03 * s], buste: [0.06 + 0.03 * k, -0.2, -0.1 - 0.05 * s], tete: [0.12 + 0.05 * k, -0.34 + 0.08 * c, 0.05 * s], piedG: [-0.09, 0.094, -0.22, -0.1, 0.12], piedD: [0.34 + 0.06 * s, 0.34 + 0.05 * c, 0.1 + 0.1 * s, -0.5, -0.4], mainG: [-0.25, 1.36, -0.33], mainD: [0.58 + 0.1 * c, 1.86 + 0.07 * k, 0.06 + 0.12 * s], coudeG: [-0.7, -0.6, 0.3], coudeD: [0.9, -0.2, 0.2] }) }],
  // In the air, with nothing under and nothing to do about it.
  envol: [0.62, 20, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(debout, { hip: [0, 0.9, 0], bassin: [0.24, 0.05 * s, 0], buste: [-0.12, -0.1 * s, 0.05 * c], tete: [0.1, 0.12 * s, 0], piedG: [-0.2, 0.36 + 0.14 * s, -0.28 + 0.2 * c, -0.3, 0.2], piedD: [0.2, 0.36 - 0.14 * s, -0.28 - 0.2 * c, -0.3, -0.2], mainG: [-0.62, 1.66 + 0.14 * c, 0.02 + 0.12 * s], mainD: [0.62, 1.66 - 0.14 * c, 0.02 - 0.12 * s], coudeG: [-0.9, -0.3, 0.3], coudeD: [0.9, -0.3, 0.3] }) }],
  // The left hand up, and only the left: where they come from, everybody understands.
  gauche: [3, 22, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(debout, { hip: [0.01 * c, 0.868 + 0.005 * s, 0], buste: [-0.02, 0.06 * c, 0.04], tete: [0.06 + 0.02 * s, 0.05 * c, 0], mainG: [-0.27, 1.92 + 0.012 * s, -0.12], coudeG: [-1, 0.1, 0.1], mainD: [0.29, 0.79, -0.04] }) }],
  quatrePattes: [2.8, 24, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(debout, { hip: [0, 0.45, 0.28], bassin: [-1.28, 0.03 * s, 0], buste: [-0.12 + 0.02 * s, 0, 0], tete: [0.86, 0.22 * s, 0], piedG: [-0.13, 0.1, 0.68, -1.4, 0.1], piedD: [0.13, 0.1, 0.72, -1.4, -0.1], mainG: [-0.2, 0.03, -0.34], mainD: [0.2, 0.03, -0.3], coudeG: [-0.7, 0.1, 0.6], coudeD: [0.7, 0.1, 0.6] }) }],
})
// ---- twelve people and one beam --------------------------------------------
// The inner hand keeps its grip, 0.89 m high; the beam decides for the rest.
// G: the beam is on their left. `fier`: they have done this three times already.
const attele = (p, s, o = {}) => pose(p, { ...o, ...(s < 0 ? { mainG: [-0.135, 0.89, 0], coudeG: [-0.8, 0.1, 0.5] } : { mainD: [0.135, 0.89, 0], coudeD: [0.8, 0.1, 0.5] }) })
for (const [n, s] of [['G', -1], ['D', 1]]) Object.assign(GESTES, {
  ['belier' + n]: [0.6, 20, true, tenue.libre, (t) => { const m = course(debout, t, { lean: 0.2 }), c = cos(t * TAU); return attele(m, s, { buste: [m.buste[0], m.buste[1] * 0.4, 0.07 * s], tete: [0.3, -0.16 * s, 0], ...(s < 0 ? { mainD: [0.46, 1.16 - 0.08 * c, -0.1 + 0.22 * c] } : { mainG: [-0.46, 1.16 + 0.08 * c, -0.1 - 0.22 * c] }) }) }],
  ['belierMarche' + n]: [1.02, 22, true, tenue.libre, (t) => { const m = marche(debout, t, { armes: 0.8 }); return attele(m, s, { buste: [m.buste[0], m.buste[1] * 0.5, 0.05 * s] }) }],
  ['belierAttend' + n]: [3.4, 22, true, tenue.libre, (t) => { const m = breathing(debout, t), k = sin(t * TAU); return attele(m, s, { buste: [-0.04, 0.05 * k, 0.05 * s], tete: [0.02, 0.22 * k, 0] }) }],
})
// ---- people who say their name before they hit ------------------------------
// Back flat, eyes on the grass, the tool kept to the side so that it touches nobody.
// 0.95 s: down at a third, up at the end. `toc` is the same bow, one step too close.
const plie = (g, more) => pose(g, { hip: [0, 0.85, 0.1], bassin: [-0.52, 0, 0], buste: [-0.86, 0, 0], tete: [0.12, 0, 0], piedG: [-0.115, 0.094, 0.02, 0, 0.1], piedD: [0.115, 0.094, 0.02, 0, -0.1], ...more })
const politesse = {
  arme: [tenue.arme, styles.arme.repos, { outil: [0.36, 0.62, -0.2], axe: [0.1, -0.45, -0.9], bouclier: [-0.36, 0.62, -0.26], face: [-1, 0, -0.2] }],
  hampe: [tenue.une, styles.hampe.repos, { outil: [0.42, 0.92, -0.3], axe: [0.05, 1, 0.06], mainG: [-0.16, 0.6, -0.36] }],
  porte: [tenue.porte, styles.porte.repos, { hip: [0, 0.8, 0.1], bassin: [-0.2, 0, 0], buste: [-0.4, 0, 0], bouclier: [0, 0.66, -0.52], face: [0, 0.5, -0.86] }],
  libre: [tenue.libre, debout, { mainG: [-0.15, 0.56, -0.3], mainD: [0.15, 0.56, -0.3] }],
}
for (const [n, [h, g, bas]] of Object.entries(politesse)) {
  const b = plie(g, bas)
  GESTES[n + '.salut'] = [0.95, 24, false, h, keys([[0, g], [0.32, b, 0.7], [0.7, b], [1, g]])]
  // Two foreheads. The head goes back before the body has understood.
  GESTES[n + '.toc'] = [0.8, 22, false, h, keys([[0, g], [0.36, b, 1.5], [0.44, pose(b, { tete: [-0.5, 0.1, 0.12], buste: [-0.6, 0, 0.06] }), 0.5], [0.72, pose(g, { hip: [0.02, 0.8, 0.16], bassin: [0.1, 0, 0], buste: [0.12, 0, 0.08], tete: [-0.3, 0.2, 0.14] })], [1, pose(g, { hip: [0, 0.82, 0.12] })]])]
}
for (const [n, p] of Object.entries(signes)) GESTES['signe.' + n] = [2.6, 18, true, tenue.libre, (t) => breathing(p, t, 0.9)]

// ---- hands that remember a trade nobody else does ---------------------------
// No tool: it is missing, and it can be heard. Each one has to be read from behind.
const tournant = (t, a, b) => ease((t - a) / (b - a)), coup = (t, a, b) => { const u = (t - a) / (b - a); return u <= 0 || u >= 1 ? 0 : sin(u * PI) }
// Bases for what follows: hands over the ears, seated on the grass, one place in a round.
const BOUCHE = (s, avance = 0) => ({ tete: [0.05, 0.1 * s, 0.12 * s], mainG: [-0.092 + 0.03 * s, 1.49, -0.03 - avance], mainD: [0.092 + 0.03 * s, 1.49, -0.03 - avance], coudeG: [-1, 0.15, -0.15], coudeD: [1, 0.15, -0.15] })
const herbe = recule(pose(assis, { hip: [0, 0.17, 0.02], bassin: [0.02, 0, 0], buste: [-0.18, 0, 0], tete: [-0.06, 0, 0], piedG: [-0.19, 0.094, -0.44, 0, 0.35], piedD: [0.17, 0.094, -0.38, 0, -0.4] }), 0.12)
const ronde = (s, c) => pose(debout, {
  hip: [0.02 * s, 0.862, 0.02], bassin: [0, 0.12 * c, 0], buste: [-0.05 - 0.03 * abs(c), 0.24 * c, 0.03 * s], tete: [0.04 + 0.03 * s * c, 0.62 * c + 0.05 * s, 0],
  piedG: [-0.15, 0.094, -0.03, 0, 0.2], piedD: [0.15, 0.094, 0.03, 0, -0.2], mainG: [-0.4, 0.94 + 0.012 * s, -0.2], mainD: [0.4, 0.94 - 0.012 * s, -0.2], coudeG: [-0.7, -0.7, 0.5], coudeD: [0.7, -0.7, 0.5],
})

Object.assign(GESTES, {
  // The left hand holds a chisel, the right one a mallet: three knocks, then the chips are blown away.
  'metier.sabot': [2.4, 28, true, tenue.libre, (t) => {
    const u = t < 0.66 ? (t / 0.22) % 1 : 0, haut = t < 0.66 ? (u < 0.62 ? ease(u / 0.62) : 1 - ((u - 0.62) / 0.38) ** 2) : 0, f = coup(t, 0.68, 0.98)
    return pose(genou, { hip: [0, 0.5 + 0.012 * haut, 0.06], buste: [-0.34 + 0.12 * haut - 0.16 * f, -0.12 * haut, 0], tete: [-0.12 - 0.1 * f, 0.05, 0],
      mainG: [-0.07, 0.6, -0.44], coudeG: [-1, -0.1, 0.4], mainD: [0.1 + 0.16 * haut, 0.72 + 0.46 * haut, -0.42 + 0.2 * haut], coudeD: [1, 0.1 + 0.3 * haut, 0.5] })
  }],
  // A lock between two fingers, three snips, one step back to judge.
  'metier.coiffe': [2.9, 28, true, tenue.libre, (t) => {
    const c = t < 0.55 ? sin((t / 0.55) * TAU * 3) : 0, r = tournant(t, 0.55, 0.68) * (1 - tournant(t, 0.86, 1)), d = tournant(t, 0, 0.5) - tournant(t, 0.62, 1)
    return pose(debout, { hip: [0.05 * d, 0.85, 0.02 + 0.1 * r], bassin: [0, 0.12 * d, 0], buste: [-0.12 + 0.14 * r, 0.1 * d, 0], tete: [-0.1 + 0.05 * r, 0.05, 0.3 * r],
      mainG: [-0.13 + 0.14 * d - 0.05 * r, 1.47 + 0.08 * r, -0.46 + 0.12 * r], mainD: [0.1 + 0.14 * d + 0.12 * r, 1.4 + 0.03 * c - 0.1 * r, -0.44 + 0.02 * c + 0.12 * r], coudeG: [-1, -0.15, 0.2], coudeD: [1, -0.05 + 0.2 * c, 0.2] })
  }],
  // Back over the shoulder, far out, a long wait, and too late.
  'metier.ligne': [4.2, 32, true, tenue.libre, keys([
    [0, pose(debout, { mainG: [-0.08, 0.98, -0.36], mainD: [0.1, 1.06, -0.44] })],
    [0.12, pose(debout, { hip: [0.02, 0.84, 0.1], buste: [0.08, -0.3, 0], tete: [0, 0.25, 0], mainG: [0.12, 1.42, 0.02], mainD: [0.3, 1.66, 0.14], coudeG: [-0.7, 0.2, -0.6], coudeD: [1, 0.3, 0.2] })],
    [0.2, pose(debout, { hip: [0, 0.8, -0.1], bassin: [-0.06, 0.1, 0], buste: [-0.26, 0.18, 0], tete: [0.14, -0.1, 0], mainG: [-0.04, 1.12, -0.5], mainD: [0.08, 1.24, -0.62], coudeG: [-1, -0.4, 0.2], coudeD: [1, -0.3, 0.2] }), 1.6],
    [0.32, pose(debout, { hip: [0, 0.83, 0], buste: [-0.1, 0, 0], tete: [0.02, 0, 0], mainG: [-0.06, 0.96, -0.38], mainD: [0.08, 1.04, -0.48] })],
    [0.7, pose(debout, { hip: [0, 0.81, -0.03], buste: [-0.2, 0, 0], tete: [0.1, 0, 0], mainG: [-0.06, 0.94, -0.4], mainD: [0.08, 1.02, -0.5] })],
    [0.76, pose(debout, { hip: [0, 0.8, 0.14], bassin: [0.12, 0, 0], buste: [0.14, 0, 0], tete: [-0.1, 0, 0], piedD: [0.17, 0.094, 0.24, 0, -0.4], mainG: [-0.06, 1.22, -0.26], mainD: [0.1, 1.44, -0.3], coudeG: [-1, -0.2, 0.3], coudeD: [1, -0.2, 0.3] }), 0.6],
    [0.87, pose(debout, { hip: [0, 0.85, 0.06], buste: [-0.04, 0, 0], tete: [-0.3, 0, 0], mainG: [-0.06, 1.1, -0.3], mainD: [0.1, 1.26, -0.34] })],
    [1, pose(debout, { mainG: [-0.08, 0.98, -0.36], mainD: [0.1, 1.06, -0.44] })],
  ])],
  // Backwards, for forty metres, with a strand in each hand and nobody at the other end.
  'metier.cordier': [1.15, 20, true, tenue.libre, (t) => {
    const m = marche(debout, 1 - t, { stride: 0.9, armes: 0, sway: 0.7 }), a = t * TAU * 2
    return pose(m, { bassin: [0.05, m.bassin[1], m.bassin[2]], buste: [0.02, 0, 0], tete: [-0.12, 0.12 * sin(t * TAU), 0], mainG: [-0.1 + 0.05 * cos(a), 1.06 + 0.06 * sin(a), -0.42], mainD: [0.1 - 0.05 * cos(a), 1.06 - 0.06 * sin(a), -0.42], coudeG: [-1, -0.3, 0.3], coudeD: [1, -0.3, 0.3] })
  }],
  // Big circles, one breath, and the corner that everybody forgets.
  'metier.vitre': [3.4, 34, true, tenue.libre, (t) => {
    const s = coup(t, 0.56, 0.76), k = t < 0.56 ? sin((t / 0.56) * PI) ** 0.4 : 0, coin = t > 0.76 ? sin(((t - 0.76) / 0.24) * PI) ** 0.5 : 0, a = (t / 0.56) * TAU * 2, b = ((t - 0.76) / 0.24) * TAU * 3
    return pose(debout, { hip: [0.03 * k * cos(a), 0.845, 0.02 - 0.1 * s], buste: [-0.08 - 0.16 * s, -0.06 * k * cos(a), 0], tete: [0.05 - 0.1 * s, 0.1 * coin, 0.16 * coin],
      mainD: [0.14 + 0.25 * k * cos(a) * (t < 0.56 ? 1 : 0) + 0.24 * coin + 0.035 * coin * cos(b), 1.36 + 0.24 * k * sin(a) + 0.3 * coin + 0.035 * coin * sin(b) - 0.2 * s, -0.56 + 0.12 * s], coudeD: [1, -0.5, 0.2],
      mainG: [-0.24, 0.98, -0.12], coudeG: [-1, 0.1, 0.5] })
  }],
  // Two arms round nobody. It is the only one that makes no noise.
  'metier.berce': [3.5, 16, true, tenue.libre, (t) => { const s = sin(t * TAU), c = cos(t * TAU); return pose(debout, {
    hip: [0.055 * s, 0.852 + 0.008 * c * c, 0.02], bassin: [0, 0.05 * s, 0.03 * s], buste: [-0.1, -0.06 * s, -0.05 * s], tete: [-0.34, 0.16 + 0.05 * s, 0.1],
    mainG: [0.13 + 0.05 * s, 1.03, -0.27], mainD: [-0.1 + 0.05 * s, 1.12, -0.25], coudeG: [-0.9, -0.5, 0.05], coudeD: [0.9, -0.5, 0.05],
  }) }],
  // A bow from somebody whose arms are taken: what they hold never moves away from them.
  'metier.berce.salue': [2.4, 26, false, tenue.libre, (t) => { const k = t < 0.36 ? sin(t / 0.36 * PI / 2) : t < 0.6 ? 1 : 0.5 + 0.5 * cos((t - 0.6) / 0.4 * PI); return pose(debout, {
    hip: [0, 0.852, 0.02 + 0.05 * k], bassin: [-0.26 * k, 0, 0], buste: [-0.1 - 0.42 * k, 0, 0], tete: [-0.3 + 0.1 * k, 0.16 * (1 - k), 0.1 * (1 - k)],
    mainG: [0.13, 1.03 - 0.16 * k, -0.27 - 0.16 * k], mainD: [-0.1, 1.12 - 0.16 * k, -0.25 - 0.16 * k], coudeG: [-0.9, -0.5, 0.05], coudeD: [0.9, -0.5, 0.05],
  }) }],
  // A rope that comes down from very high, gloves too large, all of the weight on it.
  'metier.sonne': [2.6, 22, true, tenue.libre, (t) => {
    const b = t < 0.42 ? ease(t / 0.42) : 1 - ease((t - 0.42) / 0.58), p = coup(t, 0.42, 0.98)
    return pose(debout, { hip: [0, 0.87 - 0.3 * b + 0.03 * p, 0.04 + 0.08 * b], bassin: [-0.12 * b, 0, 0], buste: [-0.02 - 0.3 * b, 0, 0], tete: [-0.02 + 0.3 * (1 - b), 0, 0], piedG: [-0.18, 0.094, -0.06, 0, 0.2], piedD: [0.18, 0.094, 0.08, 0, -0.3],
      mainG: [-0.03, 1.94 - 1.06 * b, -0.24], mainD: [0.04, 1.8 - 1.06 * b, -0.25], coudeG: [-1, -0.2, 0.1], coudeD: [1, -0.2, 0.1] })
  }],
  // Weighed twice, looked at, put back in the pocket.
  'metier.brique': [4, 26, true, tenue.libre, keys([
    [0, pose(debout, { mainD: [0.3, 0.86, 0.02] })],
    [0.14, pose(debout, { tete: [-0.24, -0.1, 0], mainD: [0.14, 1.12, -0.36], coudeD: [1, -0.6, 0.3] })],
    [0.26, pose(debout, { hip: [0, 0.86, 0], tete: [-0.24, -0.1, 0], mainD: [0.14, 0.98, -0.37], coudeD: [1, -0.6, 0.3] })],
    [0.35, pose(debout, { tete: [-0.2, -0.1, 0], mainD: [0.14, 1.2, -0.36], coudeD: [1, -0.6, 0.3] }), 0.7],
    [0.45, pose(debout, { hip: [0, 0.86, 0], tete: [-0.24, -0.1, 0], mainD: [0.14, 1.0, -0.37], coudeD: [1, -0.6, 0.3] })],
    [0.58, pose(debout, { buste: [-0.02, 0, 0], tete: [-0.06, -0.12, 0.14], mainD: [0.12, 1.36, -0.34], coudeD: [1, -0.5, 0.3] })],
    [0.74, pose(debout, { buste: [-0.02, 0, 0], tete: [-0.02, -0.16, -0.1], mainD: [0.12, 1.36, -0.34], coudeD: [1, -0.5, 0.3] })],
    [0.88, pose(debout, { buste: [-0.05, 0, -0.06], tete: [-0.14, -0.3, 0], mainD: [0.27, 0.88, 0.06], coudeD: [0.8, 0.2, 0.9] })],
    [1, pose(debout, { mainD: [0.3, 0.86, 0.02] })],
  ])],
  // A door held open, and somebody expected.
  'metier.porte': [3.6, 16, true, { g: 3, d: 0, prise: 0 }, (t) => { const u = coup(t, 0.12, 0.62), s = sin(t * TAU); return pose(debout, {
    hip: [0.02, 0.86 + 0.005 * s, 0], bassin: [0, 0.16, 0], buste: [-0.06 - 0.12 * u, 0.1 + 0.16 * u, 0], tete: [0.02 - 0.08 * u, -0.25 + 0.4 * u, 0],
    bouclier: [-0.62, 0.93, -0.12], face: [-1, 0, 0.12], mainD: [0.34 - 0.2 * u, 0.86 + 0.24 * u, -0.1 - 0.4 * u], coudeD: [0.9, -0.5, 0.4],
  }) }],
  // The hands stop. They are looked at, one, then the other, then whoever is there.
  'metier.mains': [2.4, 20, false, tenue.libre, keys([
    [0, pose(debout, { buste: [-0.16, 0, 0], tete: [-0.1, 0, 0], mainG: [-0.1, 1.05, -0.4], mainD: [0.12, 1.12, -0.42], coudeG: [-1, -0.4, 0.3], coudeD: [1, -0.4, 0.3] })],
    [0.3, pose(debout, { buste: [-0.12, 0, 0], tete: [-0.42, 0.26, 0], mainG: [-0.17, 1.14, -0.33], mainD: [0.17, 1.1, -0.33], coudeG: [-1, -0.8, 0.3], coudeD: [1, -0.8, 0.3] })],
    [0.56, pose(debout, { buste: [-0.12, 0, 0], tete: [-0.42, -0.26, 0], mainG: [-0.17, 1.1, -0.33], mainD: [0.17, 1.16, -0.33], coudeG: [-1, -0.8, 0.3], coudeD: [1, -0.8, 0.3] })],
    [0.78, pose(debout, { buste: [0.02, 0, 0], tete: [0.08, 0, 0], mainG: [-0.22, 1.0, -0.28], mainD: [0.22, 1.0, -0.28], coudeG: [-1, -0.8, 0.4], coudeD: [1, -0.8, 0.4] })],
    [1, debout],
  ])],
  // Chest against chest: two of them, face to face, half a metre apart.
  // A white bandage, five people on each side of the knot. It goes past on their
  // right, at the height of the belt. Three ways of holding it, and one can tell from
  // forty metres who is winning: heels, backs, chins.
  'corde.tire': [1.3, 14, true, tenue.libre, (t) => { const s = sin(t * TAU), u = 0.5 + 0.5 * sin(t * TAU + 0.6); return pose(debout, {
    hip: [-0.03, 0.66 - 0.015 * u, 0.2 + 0.05 * s], bassin: [0.3 + 0.03 * s, -0.22, 0], buste: [0.02 + 0.1 * s, -0.12, 0], tete: [-0.02, 0.22, 0.03], piedG: [-0.2, 0.12, -0.34, 0.25, 0.25], piedD: [0.15, 0.094, 0.12, 0, -0.35],
    mainG: [0.21, 0.97, -0.46 + 0.05 * s], mainD: [0.27, 0.98, -0.16 + 0.05 * s], coudeG: [-0.7, -0.9, 0.2], coudeD: [0.7, -0.7, 0.8] }) }],
  'corde.perd': [0.8, 10, true, tenue.libre, (t) => { const s = sin(t * TAU), h = 0.012 * sin(t * TAU * 2 + 1); return pose(debout, {
    hip: [-0.05 + 0.02 * s, 0.5 + h, 0.34], bassin: [0.52, -0.2, 0.03 * s], buste: [0.16 + 0.03 * s, -0.1, 0], tete: [-0.42 + 0.05 * s, 0.1, 0.06 * s], piedG: [-0.17, 0.15 + h, -0.5, 0.55, 0.2], piedD: [0.15, 0.13 - h, -0.3, 0.45, -0.25],
    mainG: [0.2, 0.95, -0.4], mainD: [0.26, 0.96, -0.12], coudeG: [-0.4, -1, -0.1], coudeD: [0.7, -0.8, 0.3] }) }],
  'corde.gagne': [1.4, 12, true, tenue.libre, (t) => { const [piedG, piedD] = [0, 0.5].map((o, i) => { const q = (t + o) % 1, w = q < 0.5 ? q * 2 : 1, k = q < 0.5 ? 0 : (q - 0.5) * 2; return [i ? 0.14 : -0.15, 0.094 + 0.08 * sin(k * TAU / 2), 0.2 - 0.4 * w + 0.4 * k, 0, i ? -0.2 : 0.2] }), s = sin(t * TAU); return pose(debout, {
    piedG, piedD, hip: [-0.02, 0.82, 0.06], bassin: [0.1, -0.12, 0.02 * s], buste: [0.04, -0.1 + 0.12 * s, 0], tete: [-0.12, 0.14, 0.05 * s], mainG: [0.21, 1.0, -0.34 + 0.16 * s], mainD: [0.27, 1.02, -0.28 - 0.16 * s], coudeG: [-0.6, -0.9, 0.2], coudeD: [0.8, -0.7, 0.5] }) }],
  // Hands on the ears, humming: whatever you have to say, it is not for them.
  'oreilles.repos': [2.6, 14, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(debout, { ...BOUCHE(s), hip: [0.02 * s, 0.862, 0], buste: [-0.06, 0.05 * s, 0.05 * s] }) }],
  'oreilles.marche': [1.05, 22, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(marche(debout, t, { armes: 0 }), { ...BOUCHE(s), buste: [-0.1, 0.07 * s, 0.06 * s] }) }],
  'oreilles.course': [0.6, 18, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(course(debout, t), { ...BOUCHE(0.6 * s, 0.1), tete: [0.16, 0.06 * s, 0.05 * s] }) }],
  // Two hands round the mouth: a name that has to cross a meadow.
  cornet: [2.6, 20, true, tenue.libre, (t) => { const k = coup(t, 0.12, 0.62), s = sin(t * TAU); return pose(debout, {
    hip: [0, 0.862, 0.02 - 0.06 * k], bassin: [-0.06 * k, 0, 0], buste: [0.06 - 0.24 * k, 0.03 * s, 0], tete: [0.12 + 0.1 * k, 0, 0], piedG: [-0.14, 0.094, -0.14, 0, 0.12], piedD: [0.15, 0.094, 0.16, 0, -0.25],
    mainG: [-0.055, 1.48 - 0.035 * k, -0.2 - 0.1 * k], mainD: [0.055, 1.48 - 0.035 * k, -0.2 - 0.1 * k], coudeG: [-1, -0.35, 0], coudeD: [1, -0.35, 0] }) }],
  // One hand behind the ear: somebody has said something, far away, and it was for them.
  ecoute: [3.2, 14, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(debout, {
    hip: [0.02, 0.862, -0.01], bassin: [-0.04, 0.16, 0], buste: [-0.12, 0.2 + 0.03 * s, -0.05], tete: [0.12, -0.12 + 0.05 * s, 0.14], piedG: [-0.13, 0.094, -0.16, 0, 0.1], piedD: [0.14, 0.094, 0.14, 0, -0.3],
    mainD: [0.115, 1.47, -0.03], coudeD: [1, -0.1, 0.1], mainG: [-0.26, 0.82, -0.12] }) }],
  // Running, and shouting somebody's name on the way.
  'crie.course': [0.6, 18, true, tenue.libre, (t) => { const m = course(debout, t); return pose(m, { buste: [m.buste[0], m.buste[1] * 0.5 - 0.2, 0], tete: [0.12, -0.5, 0], mainD: [0.12, 1.45, -0.22], coudeD: [1, -0.4, 0.1] }) }],
  // A round: one hand on the cloth to the left, one to the right, and a face for each.
  'ronde.repos': [3, 14, true, tenue.libre, (t) => ronde(sin(t * TAU), 0)],
  'ronde.gauche': [1.4, 12, true, tenue.libre, (t) => ronde(sin(t * TAU), 1)],
  'ronde.droite': [1.4, 12, true, tenue.libre, (t) => ronde(sin(t * TAU), -1)],
  // Led by the hand, not knowing where.
  'mene.repos': [3, 12, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(debout, { tete: [0.06, 0.1 * s, 0.04], mainG: [-0.3, 0.92, -0.34], coudeG: [-0.7, -0.6, 0.5] }) }],
  'mene.marche': [1.05, 22, true, tenue.libre, (t) => pose(marche(debout, t, { armes: 0.6, stride: 1.36 }), { mainG: [-0.28, 0.94, -0.42], coudeG: [-0.7, -0.6, 0.5], tete: [0.05, 0.08 * sin(t * TAU), 0] })],
  'mene.course': [0.62, 18, true, tenue.libre, (t) => { const m = course(debout, t); return pose(m, { buste: [m.buste[0] + 0.05, m.buste[1] * 0.5, 0], mainG: [-0.24, 1, -0.52], coudeG: [-0.7, -0.6, 0.4], tete: [0.08, 0.06 * sin(t * TAU), 0] }) }],
  // A meal on the grass, when nobody remembers what the morning was about.
  'assis.mange': [3.6, 22, true, tenue.libre, (t) => { const k = coup(t, 0.1, 0.5); return pose(herbe, { buste: [-0.2 - 0.06 * k, 0.04, 0], tete: [-0.2 + 0.1 * k, 0, 0], mainG: [-0.1, 0.52 + 0.05 * k, -0.24], mainD: [0.1 - 0.05 * k, 0.5 + 0.21 * k, -0.27 + 0.07 * k], coudeG: [-1, -0.4, 0.2], coudeD: [1, -0.4 + 0.3 * k, 0.2] }) }],
  'assis.rit': [2.4, 18, true, tenue.libre, (t) => { const k = coup(t, 0.05, 0.75), s = sin(t * TAU * 5) * k; return pose(herbe, { buste: [0.1 * k - 0.12 + 0.02 * s, -0.1, 0.03], tete: [0.22 * k + 0.03 * s, -0.22, 0], mainG: [-0.12, 0.34 + 0.02 * s, -0.3], mainD: [0.3, 0.09, 0.16], coudeD: [0.8, 0.2, 0.6] }) }],
  'assis.tend': [3.4, 18, true, tenue.libre, (t) => { const k = coup(t, 0.14, 0.8); return pose(herbe, { buste: [-0.16 - 0.1 * k, -0.5 * k, -0.06 * k], tete: [-0.04, -0.4 * k, 0], mainG: [-0.02 + 0.2 * k, 0.5, -0.26 - 0.02 * k], mainD: [0.16 + 0.34 * k, 0.5 - 0.02 * k, -0.26 - 0.06 * k], coudeG: [-0.8, -0.6, 0.2], coudeD: [0.8, -0.7, 0.4] }) }],
  'assis.berce': [3.5, 16, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(herbe, { buste: [-0.16, -0.07 * s, -0.06 * s], tete: [-0.3, 0.14 + 0.05 * s, 0.1], mainG: [0.13 + 0.05 * s, 0.38, -0.26], mainD: [-0.1 + 0.05 * s, 0.46, -0.24], coudeG: [-0.9, -0.4, 0.05], coudeD: [0.9, -0.4, 0.05] }) }],
  // The arms that have been rocking since this morning: open, on the grass.
  // Both hands lying in the lap, turned up, with nothing in them.
  'assis.paumes': [5.6, 14, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(herbe, { buste: [-0.13 + 0.012 * s, 0.03, 0], tete: [-0.24 + 0.02 * s, 0.06, 0.04], mainG: [-0.07, 0.4 + 0.004 * s, -0.27], mainD: [0.08, 0.37 + 0.004 * s, -0.29], coudeG: [-0.9, -0.35, 0.15], coudeD: [0.9, -0.35, 0.15] }) }],
  'assis.ouvert': [5.2, 16, true, tenue.libre, (t) => { const s = sin(t * TAU); return pose(herbe, { buste: [0.04 + 0.012 * s, 0, 0], tete: [0.06 + 0.02 * s, 0.05, 0], mainG: [-0.5, 0.06, -0.06], mainD: [0.5, 0.06, -0.04], coudeG: [-0.7, 0.2, 0.7], coudeD: [0.7, 0.2, 0.7] }) }],
  etreinte: [3.2, 16, true, tenue.libre, (t) => { const s = sin(t * TAU), k = max(0, sin(t * TAU * 2)); return pose(debout, {
    hip: [0.012 * s, 0.855, -0.03], buste: [-0.12, 0.03 * s, 0.04], tete: [-0.06, 0.34, 0.2], piedD: [0.13, 0.094, 0.12, 0, -0.3],
    mainG: [0.05, 1.1 + 0.03 * k, -0.47], mainD: [-0.02, 1.3 + 0.03 * k, -0.45], coudeG: [-1, -0.3, 0], coudeD: [1, 0.05, 0],
  }) }],
})

// Distance covered by one turn of a walking gesture, for a body of scale 1.
export const FOULEE = { belierG: 2.5, belierD: 2.5, belierMarcheG: 1.36, belierMarcheD: 1.36, marche: 1.36, course: 2.5, assaut: 2.5, porteur: 1.2, patauge: 0.9, chasse: 0.9, eclaireMarche: 1.36, eclaireCourse: 2.5, etendardMarche: 1.36, etendardCourse: 2.5, marcheLibre: 1.36, courseLibre: 2.5, serrePas: 0.42, ecarte: 0.5, ombrelleMarche: 1.36 }

const q1 = new Quaternion(), q2 = new Quaternion(), qa = new Quaternion(), m = new Matrix4()
const X = new Vector3(), Y = new Vector3(), Z = new Vector3(), S = new Vector3(), D = new Vector3(), O = new Vector3(), E = new Vector3(), W = new Vector3(), F = new Vector3()
const facing = (out, x, y, z) => out.setFromRotationMatrix(m.makeBasis(x, y, z))

// Two bones from S to the target, bending towards the pole. Returns the reach.
function limb(upper, lower, parentQ, from, target, pole, a, b, sign) {
  D.subVectors(target, from)
  const d = min(a + b - 0.002, max(0.12, D.length()))
  D.normalize()
  const along = (a * a - b * b + d * d) / (2 * d), out = sqrt(max(0, a * a - along * along))
  O.copy(pole).addScaledVector(D, -pole.dot(D)).normalize()
  E.copy(from).addScaledVector(D, along).addScaledVector(O, out)
  X.crossVectors(O, D).normalize().multiplyScalar(sign)
  Y.subVectors(from, E).normalize()
  facing(q1, X, Y, Z.crossVectors(X, Y))
  F.copy(from).addScaledVector(D, d).sub(E).normalize()
  Y.copy(F).negate()
  facing(q2, X, Y, Z.crossVectors(X, Y))
  upper.quaternion.copy(qa.copy(parentQ).invert()).multiply(q1)
  lower.quaternion.copy(q1).invert().multiply(q2)
  return F
}
const v3 = (a) => new Vector3(...a)

function solve(body, p, hold, out, at) {
  const { rig, inverse, v } = body, { base, chest, head, sides } = rig
  // Lengths of the limbs, where a pole passes in a closed hand, height of the ankle.
  const [cuisse, jambe, bras, avant] = body.membres ?? [0.423, 0.406, 0.301, 0.256], [dedans, bas] = body.paume ?? [0.024, 0.082], leve = body.leve ?? 0
  base.position.set(p.hip[0], p.hip[1], p.hip[2])
  base.rotation.set(p.bassin[0], p.bassin[1], p.bassin[2], 'YXZ')
  chest.rotation.set(p.buste[0], p.buste[1], p.buste[2], 'YXZ')
  head.rotation.set(p.tete[0], p.tete[1], p.tete[2], 'YXZ')
  base.updateMatrixWorld(true)
  const bq = base.getWorldQuaternion(new Quaternion()), cq = chest.getWorldQuaternion(new Quaternion())
  for (const side of sides) {
    const f = side.s < 0 ? p.piedG : p.piedD
    side.leg.getWorldPosition(S)
    const yaw = f[4], pole = W.set(-sin(yaw) * 0.6 + side.s * 0.12, 0.1, -1)
    limb(side.leg, side.shin, bq, S.clone(), v3(f), pole.clone(), cuisse, jambe, -1)
    side.leg.updateMatrixWorld(true)
    side.shin.getWorldQuaternion(q1)
    q2.setFromEuler(new side.foot.rotation.constructor(f[3], yaw, 0, 'YXZ'))
    side.foot.quaternion.copy(q1.invert()).multiply(q2)
  }
  // Tool: +Y runs to its head, -Z is the side that strikes.
  const axe = v3(p.axe).normalize(), tool = v3(p.outil), front = v3(p.front)
  Z.copy(front).addScaledVector(axe, -front.dot(axe)).normalize().negate()
  if (Z.lengthSq() < 0.5) Z.set(0, 0, 1)
  X.crossVectors(axe, Z).normalize()
  const outil = new Matrix4().makeBasis(X.clone(), axe, Z.clone()).setPosition(tool)
  const normal = v3(p.face).normalize(), up = v3([0, 1, 0])
  if (abs(normal.y) > 0.9) up.set(0, 0, -1)
  Z.copy(normal).negate()
  X.crossVectors(up, Z).normalize()
  Y.crossVectors(Z, X)
  const centre = v3(p.bouclier), bouclier = new Matrix4().makeBasis(X.clone(), Y.clone(), Z.clone()).setPosition(centre)
  for (const side of sides) {
    const s = side.s, left = s < 0, way = left ? hold.g : p.lache > 0.5 ? 0 : hold.d
    let grip, dir
    if (way === 0) grip = v3(left ? p.mainG : p.mainD)
    else if (way === 1) {
      grip = tool.clone().addScaledVector(axe, left ? hold.prise : 0)
      dir = axe
    } else if (left && way === 2) {
      grip = v3([0.012, 0, 0.055]).applyMatrix4(bouclier)
      dir = v3([0, 1, 0]).transformDirection(bouclier)
    } else {
      grip = v3([s * 0.27, 0.1, 0.066]).applyMatrix4(bouclier)
      dir = v3([0, 1, 0]).transformDirection(bouclier)
    }
    side.arm.getWorldPosition(S)
    const from = S.clone(), pole = v3(left ? p.coudeG : p.coudeD).applyQuaternion(bq), wrist = grip.clone(), fore = grip.clone().sub(from).normalize()
    const hq = new Quaternion(), palm = v3([-s * dedans, -bas, 0])
    for (let k = 0; k < 4; k++) {
      // The thumb points along the pole; without one, it stays on top.
      const thumb = dir ?? W.set(-s * 0.35, 1, -0.35).normalize().clone()
      Z.copy(thumb).negate()
      Y.copy(fore).negate().addScaledVector(Z, fore.dot(Z)).normalize()
      if (!dir) {
        Y.copy(fore).negate()
        Z.addScaledVector(Y, -Z.dot(Y)).normalize()
      }
      X.crossVectors(Y, Z).normalize()
      facing(hq, X, Y, Z)
      wrist.copy(grip).sub(palm.clone().applyQuaternion(hq))
      fore.copy(limb(side.arm, side.forearm, cq, from, wrist, pole, bras, avant, 1))
    }
    side.arm.updateMatrixWorld(true)
    side.forearm.getWorldQuaternion(q1)
    side.wrist.quaternion.copy(q1.invert()).multiply(hq)
  }
  base.updateMatrixWorld(true)
  const bones = [...body.nodes.map((n) => n.matrixWorld), outil, bouclier]
  for (let i = 0; i < bones.length; i++) {
    const e = m.multiplyMatrices(bones[i], inverse[i]).elements
    out.set([e[0], e[4], e[8], e[12], e[1], e[5], e[9], e[13] + leve, e[2], e[6], e[10], e[14]], at + i * 12)
  }
  return v
}

// One row per frame, one block of columns per body.
export const LARGEUR = OS.length * 3
// Phones stop at 4096 lines, a few old ones at 2048: a long table is folded, and
// each fold stands to the right of the one before.
export const PLI = 2048, BLOC = LARGEUR * SILHOUETTES.length
// A shorter battle can reuse the same shader with just the gestures it needs.
// Never replace the complete table used by the story.
const atlases = new WeakMap()
export function* graver(selection = GESTES) {
  if (atlases.has(selection)) return atlases.get(selection)
  const entries = Object.entries(selection)
  let rows = 0
  const table = {}
  for (const [name, [seconds, frames, loop]] of entries) {
    table[name] = { row: rows, frames, seconds, loop, rate: (loop ? frames : frames - 1) / seconds, stride: FOULEE[name.split('.').at(-1)] ?? 0 }
    rows += frames + (loop ? 1 : 0)
  }
  const high = min(rows, PLI), width = BLOC * Math.ceil(rows / PLI), data = new Float32Array(width * high * 4)
  const la = (row, k) => ((row % PLI) * width + Math.floor(row / PLI) * BLOC + k * LARGEUR) * 4
  for (let k = 0; k < SILHOUETTES.length; k++) {
    const body = corps(k)
    for (const [name, [, frames, loop, hold, draw]] of entries) {
      const { row } = table[name], n = frames + (loop ? 1 : 0)
      for (let i = 0; i < n; i++) solve(body, draw(loop ? i / frames : i / (frames - 1)), hold, data, la(row + i, k))
    }
    yield k
  }
  const texture = new DataTexture(data, width, high, RGBAFormat, FloatType)
  texture.minFilter = texture.magFilter = NearestFilter
  texture.needsUpdate = true
  // The place of a bone right now, for a banner in a hand or a spark on a blade.
  const place = (k, bone, row, target) => {
    const i = la(Math.min(rows - 1, Math.floor(row)), k) + bone * 12
    return target.set(data[i], data[i + 1], data[i + 2], data[i + 3], data[i + 4], data[i + 5], data[i + 6], data[i + 7], data[i + 8], data[i + 9], data[i + 10], data[i + 11], 0, 0, 0, 1)
  }
  const atlas = { table, texture, rows, place }
  atlases.set(selection, atlas)
  return atlas
}
