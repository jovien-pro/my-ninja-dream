import * as T from 'three'
import { Batch, V, STONE, METAL, CLOTH, LEAF, LIGHT, WOOD, GOLD, ROOF, TAU, PI, sin, cos, array, tint, mix, group } from '../../../geo.js'
import { craft } from '../../../roomCraft.js'
import { rosace, chaiseDans, encrierDans, encrier as encrierSeul, plateauDans } from './larcins.js'

// The council chamber, at the very top of the tower. Twelve bays, twelve places
// around a horseshoe, eleven people. Metres, floor at y 0, the wheel on the wall
// towards -z and the door towards +z. Everything is dark wood, red lacquer and
// old brass, so that a lamp on the stairs is seen from anywhere.
// The room is not in the tower of the village, whose drums and beams would cross
// it: it floats high above, where nothing else is built.
export const R = 11.5, FOND = 150
const post = R / cos(PI / 12), haut = 5.3, faite = 11.5
const vermilion = 0x9c3526, dark = 0x2e1d1a, lacquer = 0x4a241c, brass = 0xc2944a, plaster = 0xb9a888, plank = 0x4b3428, indigo = 0x2d4056, hem = 0xb98d45
const wild = (i) => Math.sin(i * 91.7 + 4.3) * 0.5 + 0.5
export const polaire = (phi, r) => ({ x: r * sin(phi), z: -r * cos(phi) })
const deg = PI / 180

// Where each of the twelve sits: seen from the door, from left to right. Yorie
// has the last chair, the partition on the left hand; the eleventh is nobody's.
export const places = array(12, (i) => {
  const phi = (-137.5 + 25 * i) * deg
  return { i, phi, ...polaire(phi, 6.12), yaw: PI - phi, table: polaire(phi, 5.02) }
})
export const VIDE = 10, YORIE = 11
// Where each inkwell stands: x towards the left of whoever sits there, r and phi for a hand.
export const encriers = places.map(({ i, phi }) => { const x = i === 10 ? 0 : -0.02 + 0.1 * (wild(i) - 0.5), r = i === 10 ? 5.02 : 4.82; return { i, x, r, phi: phi - x / r } })
// A name in brass for each place; for one of them, two screw holes.
export const plaques = (parent, mat) => {
  const b = new Batch()
  for (const { i, phi } of places) {
    const p = polaire(phi, 4.64)
    b.place(p.x, 0.763, p.z, [0, PI - phi, 0], () => {
      if (i === VIDE) {
        b.box(0, 0.0004, 0, 0.19, 0.001, 0.055, tint(lacquer, 1.5), 0, WOOD)
        for (const s of [-1, 1]) b.lathe(s * 0.08, 0, 0, [[0.0016, 0.0065], [0.0014, 0.0045], [0.0012, 0.0002]], (_, j) => (j ? 0x120807 : tint(lacquer, 0.7)), WOOD, 12)
        return
      }
      b.box(0, 0.003, 0, 0.19, 0.006, 0.055, brass, 0.002, GOLD)
      for (const s of [-1, 1]) b.ball(s * 0.085, 0.0062, 0, 0.0055, 0.003, 0.0055, tint(brass, 0.7), METAL, 8)
      // Strokes, as raised as a scar.
      for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) {
        const w = wild(i * 13 + k * 5 + j), x = (k - 1) * 0.046 + (w - 0.5) * 0.012, z = (j - 1.5) * 0.0095
        b.place(x, 0.0068, z, [0, (wild(i + j * 7 + k) - 0.5) * 1.5, 0], () => b.box(0, 0, 0, 0.012 + 0.018 * w, 0.0032, 0.0032, tint(brass, 0.62), 0.001, METAL))
      }
    })
  }
  return b.mesh(parent, mat)
}

function quad(b, p, q, r, s, dir, c, mat) {
  const n = V().subVectors(q, p).cross(V().subVectors(r, p))
  n.dot(dir) >= 0 ? b.face(p, q, r, s, c, mat) : b.face(p, s, r, q, c, mat)
}

function sol(b) {
  const up = V(0, 1, 0), at = (a, r, y = 0) => V(r * sin(a), y, -r * cos(a))
  for (let k = 0; k < 12; k++) {
    const a0 = (k - 0.5) * 30 * deg, a1 = (k + 0.5) * 30 * deg
    for (let j = 0, r = 2.3; r < R; j++) {
      const w = 0.34 + 0.06 * wild(k * 7 + j), r1 = Math.min(R + 0.1, r + w), flat = cos(15 * deg)
      const n = 1 + Math.floor((r * 0.52) / 1.7), cut = wild(k * 3 + j * 11) * 0.5
      // Boards of one row, cut at different places from one row to the next.
      const marks = [0, ...array(n - 1, (i) => (i + 0.6 + cut) / n), 1]
      for (let i = 0; i + 1 < marks.length; i++) {
        const u = (t, q) => V(mix(sin(a0), sin(a1), t) * (q / flat), 0, -mix(cos(a0), cos(a1), t) * (q / flat)), e = 0.006
        quad(b, u(marks[i], r + e), u(marks[i + 1], r + e), u(marks[i + 1], r1 - e), u(marks[i], r1 - e), up, tint(plank, 0.84 + 0.3 * wild(k * 17 + j * 5 + i * 3)), WOOD)
      }
      r = r1
    }
    b.pipe([at(a0, 2.34, 0.002), at(a0, R + 0.25, 0.002)], 0.013, tint(brass, 0.75), METAL, 5)
  }
  // Under the boards: the joints are black, never a hole.
  b.lathe(0, -0.24, 0, [[0, R + 0.4], [0.232, R + 0.4]], 0x150e0d, WOOD, 48)
  // The hub: a wheel let into a round of paler wood.
  b.lathe(0, 0, 0, [[-0.01, 2.36], [0.004, 2.36], [0.006, 2.3], [0.007, 0]], (_, j) => (j < 2 ? brass : 0x6a4a35), WOOD, 60)
  b.place(0, 0.012, 0, [PI / 2, 0, 0], () => rosace(b, 0, 0, 0, 1.92, tint(brass, 0.92)))
}

function colonnes(b) {
  for (let k = 0; k < 12; k++) {
    const p = polaire((k + 0.5) * 30 * deg, post - 0.06)
    b.lathe(p.x, 0, p.z, [[0, 0.4], [0.1, 0.42], [0.16, 0.36], [0.2, 0.31]], 0x6c655e, STONE, 20)
    b.lathe(p.x, 0.2, p.z, [[0, 0.265], [0.02, 0.255], [1.4, 0.262], [3.2, 0.245], [4.6, 0.222], [4.9, 0.22]], (i, j) => tint(vermilion, 0.93 + 0.1 * wild(i + j * 3)), WOOD, 20)
    for (const [y, r] of [[0.26, 0.275], [1.02, 0.272], [4.36, 0.24]]) b.lathe(p.x, y, p.z, [[0, r - 0.012], [0.012, r], [0.05, r], [0.062, r - 0.012]], brass, GOLD, 20)
    // The bracket that carries the beam: three steps, towards the room.
    b.place(p.x, 0, p.z, [0, -(k + 0.5) * 30 * deg, 0], () => {
      b.box(0, 4.98, 0.1, 0.62, 0.16, 0.62, lacquer, 0.03, WOOD)
      b.box(0, 5.12, 0.28, 0.26, 0.16, 1.1, tint(lacquer, 1.14), 0.03, WOOD)
      b.ball(0, 5.12, 0.84, 0.09, 0.09, 0.03, brass, GOLD, 14)
      b.box(0, 5.26, 0.42, 0.22, 0.14, 1.5, tint(lacquer, 0.94), 0.03, WOOD)
    })
  }
}

// One bay, seen from the room: x along the wall, +z towards the middle.
const L = 2 * R * Math.tan(PI / 12)
function poutres(b, k) {
  b.box(0, 4.12, -0.02, L, 0.3, 0.3, lacquer, 0.025, WOOD)
  b.box(0, 5.36, -0.05, L + 0.2, 0.22, 0.42, tint(lacquer, 0.9), 0.03, WOOD)
  b.box(0, 4.76, -0.08, L, 1.02, 0.08, plaster, 0, CLOTH)
  // A wave runs along the frieze from one bay to the next, all around the room.
  const wave = (u) => 4.74 + 0.15 * sin(u * TAU * 1.5)
  b.pipe(array(49, (i) => V((i / 48 - 0.5) * L, wave(i / 48), -0.035)), 0.03, tint(vermilion, 1.05), WOOD, 6)
  b.pipe(array(49, (i) => V((i / 48 - 0.5) * L, wave(i / 48) - 0.13, -0.035)), 0.014, tint(brass, 0.9), GOLD, 5)
  for (let i = 0; i < 3; i++) {
    const u = (i + 0.5) / 3, x = (u - 0.5) * L
    b.place(x, 4.76 - 0.2 * Math.sign(sin(u * TAU * 1.5)), -0.03, [0, PI, 0], () => rosace(b, 0, 0, 0, 0.12, tint(brass, 0.95), { petales: 6 }))
  }
}
function soubassement(b, w = L, x = 0) {
  const { slab } = craft(b)
  b.box(x, 0.06, 0.02, w, 0.12, 0.22, dark, 0.012, WOOD)
  b.box(x, 0.5, -0.05, w, 0.8, 0.1, tint(lacquer, 0.82), 0, WOOD)
  const n = Math.max(1, Math.round(w / 0.98))
  for (let i = 0; i < n; i++) {
    const X = x + ((i + 0.5) / n - 0.5) * w
    b.place(X, 0.5, 0.012, [PI / 2, 0, 0], () => slab(0, 0, 0, w / n - 0.2, 0.05, 0.6, tint(lacquer, 1 + 0.12 * wild(i)), { r: 0.05, lip: 0.02, k: 3 }))
  }
  slab(x, 0.94, 0.05, w, 0.08, 0.36, tint(vermilion, 0.82), { r: 0.02, lip: 0.014 })
}
function fenetre(b, seed, { rideau = false } = {}) {
  soubassement(b)
  const w = L - 0.62
  for (const s of [-1, 1]) b.box((s * w) / 2, 2.48, 0, 0.12, 3.0, 0.16, lacquer, 0.015, WOOD)
  for (const x of [-w / 6, w / 6]) b.box(x, 2.48, 0, 0.09, 3.0, 0.12, lacquer, 0.012, WOOD)
  b.box(0, 3.2, 0, w, 0.09, 0.12, lacquer, 0.012, WOOD)
  // Fretwork above the transom: a net of lozenges, one lozenge broken long ago.
  for (let p = 0; p < 3; p++) {
    const x0 = (p - 1.5) * (w / 3) + 0.05, W = w / 3 - 0.1, y0 = 3.25, H = 0.7, n = 6
    for (let i = -2; i < n + 2; i++) for (const s of [-1, 1]) {
      const a = [], u0 = i / n, u1 = u0 + (s * H * 0.62) / W
      let [xa, ya, xb, yb] = [u0 * W, 0, u1 * W, H]
      if (xa === xb) continue
      const lim = (x, y, X, Y) => (x < 0 ? [0, y + ((Y - y) * (0 - x)) / (X - x)] : x > W ? [W, y + ((Y - y) * (W - x)) / (X - x)] : [x, y])
      if ((xa <= 0 && xb <= 0) || (xa >= W && xb >= W)) continue
      const A = lim(xa, ya, xb, yb), B = lim(xb, yb, xa, ya)
      a.push(V(x0 + A[0], y0 + A[1], s * 0.008), V(x0 + B[0], y0 + B[1], s * 0.008))
      b.pipe(a, 0.013, tint(lacquer, 1.25), WOOD, 4)
    }
  }
  // Two sashes pushed aside, paper on a frame, so that the bay is mostly sky.
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.42), W = 0.74
    b.box(x, 2.06, -0.075, W - 0.08, 2.1, 0.012, 0xd8caa6, 0, CLOTH)
    for (const X of [-W / 2, 0, W / 2]) b.box(x + X, 2.06, -0.07, X ? 0.05 : 0.022, 2.2, 0.045, tint(lacquer, 1.1), 0.005, WOOD)
    for (let i = 0; i < 6; i++) b.box(x, 1.0 + i * 0.425, -0.07, W, i % 5 ? 0.022 : 0.06, 0.045, tint(lacquer, 1.1), 0.005, WOOD)
  }
  if (rideau) for (const s of [-1, 1]) drap(b, s, seed)
}
// A heavy curtain, gathered by a cord. Somebody thin can stand behind it.
export const rideauLarge = 1.16
function drap(b, s, seed) {
  const rows = 15, cols = 42, x0 = s * (L / 2 - 0.36)
  b.pipe([V(s * (L / 2 - 0.2), 3.98, 0.3), V(s * 0.6, 3.98, 0.3)], 0.026, brass, GOLD, 8)
  b.ball(s * 0.58, 3.98, 0.3, 0.05, 0.05, 0.05, brass, GOLD, 12)
  const at = (i, j, back) => {
    const v = j / (rows - 1), u = i / (cols - 1), y = 3.96 - 3.9 * v, tie = Math.exp(-(((v - 0.62) / 0.17) ** 2)), w = rideauLarge * (1 - 0.46 * tie)
    const fold = 0.075 * (1 - 0.35 * tie) * sin(u * TAU * 6.5 + 0.8 * sin(v * 3 + seed)) * mix(0.55, 1, Math.min(1, v * 3))
    return V(x0 - s * u * w, y, 0.3 + fold + 0.05 * tie - (back ? 0.014 : 0))
  }
  for (const back of [false, true]) {
    const grid = array(rows, (j) => array(cols, (i) => at((s > 0) === back ? i : cols - 1 - i, j, back)))
    b.skin(grid, (i, j) => (j > rows - 3 ? hem : tint(indigo, (back ? 0.7 : 0.94) + 0.1 * wild(i * 3 + j))), CLOTH, true, false)
  }
  for (let i = 0; i < 7; i++) b.ring(x0 - s * (i / 6) * rideauLarge, 3.98, 0.3, 0.045, 0.045, 0.008, brass, GOLD, 12, 4)
  const y = 3.96 - 3.9 * 0.62, w = rideauLarge * 0.56
  b.pipe(array(13, (i) => { const a = (i / 12) * TAU; return V(x0 - s * (w / 2) + (w / 2 + 0.05) * cos(a), y + 0.05 * sin(a * 0.5), 0.34 + 0.13 * sin(a)) }), 0.022, hem, CLOTH, 6)
  b.lathe(x0 - s * w * 0.8, y - 0.36, 0.49, [[0, 0.05], [0.18, 0.036], [0.21, 0.022], [0.24, 0.032], [0.27, 0.012], [0.36, 0.008]], hem, CLOTH, 12)
}

// The wheel of the council. Eleven petals are gilded. On the last, the gold has gone.
function roue(b) {
  soubassement(b)
  b.box(0, 2.48, -0.08, L, 3.0, 0.08, tint(plaster, 0.86), 0, CLOTH)
  for (const s of [-1, 1]) b.box(s * (L / 2 - 0.36), 2.48, 0, 0.1, 3.0, 0.12, lacquer, 0.012, WOOD)
  const y = 2.5
  b.place(0, y, 0, [PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[-0.05, 1.42], [0.03, 1.42], [0.06, 1.39], [0.07, 1.33], [0.05, 1.3], [0.045, 0]], (_, j) => (j < 4 ? lacquer : tint(vermilion, 0.62)), WOOD, 60))
  b.place(0, y, 0.055, [0, PI, 0], () => {
    // Seen from the room the petals go round the other way: 10 is on the right hand of Yorie's.
    rosace(b, 0, 0, 0, 1.2, brass, { vide: VIDE })
    const a = (VIDE / 12) * TAU, at = (u, s, d) => V(1.2 * (u * sin(a) + s * cos(a)), 1.2 * (u * cos(a) - s * sin(a)), -d)
    b.tri(at(0.3, 0, 0.004), at(0.72, 0.21, 0.004), at(0.66, 0, 0.012), 0x6b4a34, WOOD)
    b.tri(at(0.3, 0, 0.004), at(0.66, 0, 0.012), at(0.72, -0.21, 0.004), 0x5d3f2d, WOOD)
    b.tri(at(0.66, 0, 0.012), at(0.72, 0.21, 0.004), at(1, 0, 0.004), 0x74523a, WOOD)
    b.tri(at(0.66, 0, 0.012), at(1, 0, 0.004), at(0.72, -0.21, 0.004), 0x65462f, WOOD)
  })
}
function bibliotheque(b, seed) {
  const { slab } = craft(b), w = L - 0.75, h = 3.66, d = 0.52, n = 5
  b.box(0, 2.0, -0.1, L, 4, 0.06, tint(plaster, 0.72), 0, CLOTH)
  b.box(0, 0.09, 0.26, w + 0.04, 0.18, d + 0.06, dark, 0.02, WOOD)
  b.box(0, h / 2 + 0.1, 0.02, w, h, 0.05, tint(dark, 0.8), 0, WOOD)
  slab(0, h + 0.17, 0.27, w + 0.16, 0.12, d + 0.14, lacquer, { r: 0.03, lip: 0.03 })
  for (let i = 0; i <= n; i++) b.box((i / n - 0.5) * w, h / 2 + 0.12, 0.26, 0.06, h, d, lacquer, 0.01, WOOD)
  const heights = [0.18, 0.92, 1.56, 2.2, 2.8, 3.3]
  for (const y of heights) b.box(0, y + 0.02, 0.26, w, 0.045, d - 0.02, tint(lacquer, 1.1), 0.008, WOOD)
  for (let i = 0; i < n; i++) for (let j = 0; j < heights.length; j++) {
    const x0 = (i / n - 0.5) * w + 0.05, W = w / n - 0.1, y = heights[j] + 0.043, H = (heights[j + 1] ?? h + 0.1) - y - 0.03, q = seed * 31 + i * 7 + j * 13, kind = wild(q)
    if (j === 0) {
      // Drawers, a brass ring on each.
      for (const s of [-1, 1]) {
        b.box(x0 + W / 2 + (s * W) / 4, y + H / 2, 0.5, W / 2 - 0.02, H - 0.03, 0.04, tint(lacquer, 1.18), 0.012, WOOD)
        b.ring(x0 + W / 2 + (s * W) / 4, y + H * 0.46, 0.535, 0.036, 0.036, 0.007, brass, METAL, 14, 5)
      }
    } else if (kind < 0.42) {
      // Rolls, stacked like logs.
      const r = 0.052, cols = Math.floor(W / (2.1 * r))
      for (let a = 0; a < 3; a++) for (let c = 0; c < cols - (a % 2); c++) {
        if (wild(q + a * 5 + c) < 0.16 * (a + 1)) continue
        const x = x0 + r * 1.05 + (a % 2 ? r : 0) + c * 2.1 * r, Y = y + r + a * 1.76 * r, l = 0.36 + 0.06 * wild(q + c)
        b.pipe([V(x, Y, 0.08), V(x, Y, 0.08 + l)], r * 0.94, tint(0xd9c79a, 0.84 + 0.2 * wild(q + c * 3 + a)), CLOTH, 9)
        b.pipe([V(x, Y, 0.07 + l), V(x, Y, 0.1 + l)], r * 0.36, lacquer, WOOD, 6)
        b.lathe(x, Y, 0, [[0, 0.001]], brass, METAL, 3)
      }
    } else if (kind < 0.88) {
      let x = x0 + 0.01
      for (let c = 0; x < x0 + W - 0.07; c++) {
        const t = 0.035 + 0.04 * wild(q + c * 3), hh = H * (0.62 + 0.26 * wild(q + c)), lean = wild(q + c * 7) > 0.86 ? 0.16 : 0
        const color = [0x3a4a5a, 0x6a3328, 0x5b5138, 0x3d4b3a, 0x6b5a44][Math.floor(5 * wild(q + c * 11)) % 5]
        b.place(x + t / 2, y, 0.3, [0, 0, -lean], () => {
          b.box(0, hh / 2, 0, t, hh, 0.3, color, 0.006, CLOTH)
          for (const v of [0.18, 0.8]) b.box(0, hh * v, 0.151, t * 0.96, 0.012, 0.004, hem, 0, GOLD)
        })
        x += t + 0.004 + lean * 0.4
      }
    } else {
      b.lathe(x0 + W / 2, y, 0.3, [[0, 0.07], [0.02, 0.075], [H * 0.3, 0.125], [H * 0.5, 0.115], [H * 0.68, 0.05], [H * 0.74, 0.06]], tint([0x56786e, 0x8a5a3c, 0x6c7a92][seed % 3], 1), STONE, 22)
    }
  }
}
function porte(b) {
  const w = 2.9, h = 3.3
  for (const s of [-1, 1]) {
    soubassement(b, (L - w) / 2 - 0.14, s * (L / 4 + w / 4 + 0.07))
    b.box(s * (L / 4 + w / 4), 2.5, -0.08, (L - w) / 2, 3.1, 0.08, tint(plaster, 0.86), 0, CLOTH)
    b.box(s * (w / 2 + 0.11), h / 2 + 0.05, 0.02, 0.24, h + 0.1, 0.34, vermilion, 0.025, WOOD)
  }
  b.box(0, h + 0.2, 0.04, w + 0.9, 0.26, 0.42, vermilion, 0.03, WOOD)
  for (const s of [-1, 1]) b.box(s * (w / 2 + 0.45), h + 0.2, 0.04, 0.02, 0.28, 0.44, brass, 0.004, GOLD)
  b.box(0, h + 0.62, -0.06, w, 0.6, 0.06, tint(plaster, 0.8), 0, CLOTH)
  for (let i = 0; i < 13; i++) b.box((i / 12 - 0.5) * (w - 0.1), h + 0.62, 0, 0.035, 0.6, 0.05, lacquer, 0.006, WOOD)
}
// One leaf, hinged at x 0, closing towards +x (s 1) or -x (s -1). Room side: +z.
function battant(b, s) {
  const { slab } = craft(b), w = 1.44, h = 3.26
  b.box((s * w) / 2, h / 2 + 0.02, 0, w - 0.02, h, 0.09, tint(lacquer, 1.05), 0.012, WOOD)
  for (const z of [-1, 1]) {
    for (const [y, H] of [[0.62, 0.8], [2.16, 1.8]]) b.place((s * w) / 2, y, z * 0.05, [PI / 2, 0, 0], () => slab(0, 0, 0, w - 0.34, 0.03, H, tint(lacquer, 1.25), { r: 0.06, lip: 0.012, k: 3 }))
    for (const y of [0.18, 1.14, 3.1]) {
      b.box((s * w) / 2, y, z * 0.05, w - 0.03, 0.075, 0.014, tint(brass, 0.85), 0.003, METAL)
      for (let i = 0; i < 7; i++) b.ball(s * (0.1 + (i * (w - 0.2)) / 6), y, z * 0.058, 0.02, 0.02, 0.012, brass, GOLD, 8)
    }
    b.ring(s * (w - 0.17), 1.42, z * 0.085, 0.085, 0.085, 0.013, brass, GOLD, 22, 6)
    b.ball(s * (w - 0.17), 1.51, z * 0.06, 0.036, 0.036, 0.028, brass, GOLD, 12)
  }
}

// The boards under the tiles, at the distance r of the middle.
export const sousToit = (r) => haut + 0.16 + (faite - haut - 0.16) * (1 - r / post)
// The tie beam that goes all around, above the chairs: one can sit on it.
export const PERCHOIR = { r: 8.2, y: 6.3 }
function perchoir(b) {
  const { r, y } = PERCHOIR, l = 2 * r * Math.tan(PI / 12)
  for (let k = 0; k < 12; k++) {
    const p = polaire(k * 30 * deg, r), q = polaire((k + 0.5) * 30 * deg, r / cos(PI / 12)), a = (k + 0.5) * 30 * deg, s = polaire(a, post - 0.5), top = sousToit(r / cos(PI / 12)) - 0.24
    b.place(p.x, y - 0.14, p.z, [0, -k * 30 * deg, 0], () => {
      b.box(0, 0, 0, l + 0.1, 0.28, 0.27, tint(lacquer, 1.02 + 0.1 * wild(k)), 0.03, WOOD)
      b.box(0, -0.15, 0, l - 0.3, 0.02, 0.17, tint(vermilion, 0.8), 0.004, WOOD)
    })
    // Hung from the rafter by a turned post, held to the column by a brace.
    b.lathe(q.x, y - 0.42, q.z, [[0, 0.001], [0.02, 0.05], [0.06, 0.08], [0.1, 0.06], [0.14, 0.11], [0.44, 0.11], [0.5, 0.075], [0.9, 0.066], [top - y + 0.42, 0.075]], tint(vermilion, 0.92), WOOD, 16)
    b.lathe(q.x, y + 0.03, q.z, [[0, 0.112], [0.01, 0.122], [0.04, 0.122], [0.05, 0.112]], brass, GOLD, 16)
    b.pipe([V(q.x, y - 0.2, q.z), V((q.x + s.x) / 2, y - 0.32, (q.z + s.z) / 2), V(s.x, 5.36, s.z)], 0.075, tint(lacquer, 1.1), WOOD, 8)
  }
}

function toit(b) {
  const down = V(0, -1, 0), up = V(0, 1, 0), at = (a, r, y) => V(r * sin(a), y, -r * cos(a))
  const y = sousToit
  for (let k = 0; k < 12; k++) {
    const a0 = (k - 0.5) * 30 * deg, a1 = (k + 0.5) * 30 * deg
    for (let j = 0; j < 14; j++) {
      const r0 = 1.25 + (j * (post - 1.2)) / 14, r1 = 1.25 + ((j + 1) * (post - 1.2)) / 14
      quad(b, at(a0, r0, y(r0)), at(a1, r0, y(r0)), at(a1, r1, y(r1)), at(a0, r1, y(r1)), down, tint(0x3a2820, 0.86 + 0.26 * wild(k * 5 + j)), WOOD)
    }
    // Outside: tiles, and an eave that lifts at the corners.
    const out = (r) => y(r) + 0.34 - (r > post ? 0.16 * (r - post) : 0)
    const rows = array(12, (j) => 0.6 + (j * (post + 1.5)) / 11)
    for (let j = 0; j < 11; j++) quad(b, at(a0, rows[j], out(rows[j])), at(a1, rows[j], out(rows[j])), at(a1, rows[j + 1], out(rows[j + 1])), at(a0, rows[j + 1], out(rows[j + 1])), up, tint(0x3c5a58, 0.86 + 0.2 * wild(k + j * 3)), ROOF)
    quad(b, at(a0, post, y(post)), at(a1, post, y(post)), at(a1, post + 2.1, out(post + 2.1) - 0.1), at(a0, post + 2.1, out(post + 2.1) - 0.1), down, 0x4a2b22, WOOD)
    // Rafters carry it, from each column to the crown.
    const from = at(a1, post - 0.1, y(post) - 0.13), to = at(a1, 1.3, y(1.3) - 0.13), l = from.distanceTo(to), m = from.clone().add(to).multiplyScalar(0.5)
    b.place(m.x, m.y, m.z, [0, -a1, 0], () => b.place(0, 0, 0, [Math.asin((to.y - from.y) / l) * -1, 0, 0], () => b.box(0, 0, 0, 0.24, 0.3, l, lacquer, 0.03, WOOD)))
    for (const r of [4.4, 7.6]) {
      const A = at(a0, r, y(r) - 0.1), B = at(a1, r, y(r) - 0.1), c = A.clone().add(B).multiplyScalar(0.5)
      b.place(c.x, c.y, c.z, [0, -k * 30 * deg, 0], () => b.box(0, 0, 0, A.distanceTo(B), 0.18, 0.18, tint(lacquer, 0.92), 0.02, WOOD))
    }
  }
  b.lathe(0, faite - 0.72, 0, [[0, 1.42], [0.06, 1.5], [0.3, 1.5], [0.36, 1.42]], vermilion, WOOD, 36)
  for (const h of [0.03, 0.33]) b.lathe(0, faite - 0.72 + h, 0, [[-0.02, 1.5], [0, 1.53], [0.03, 1.53], [0.05, 1.5]], brass, GOLD, 36)
  b.lathe(0, faite - 0.36, 0, [[0, 1.4], [0.02, 0.001]], tint(dark, 0.8), WOOD, 24)
  // The drum under the floor, so that the room stands on the tower from outside.
  b.lathe(0, -5.4, 0, [[0, post + 0.1], [4.9, post + 0.1], [5, post + 0.5], [5.2, post + 0.5], [5.26, post + 0.1]], (i, j) => (j > 1 ? tint(vermilion, 0.8) : tint(0x7a2f22, 0.9 + 0.1 * (Math.floor(i / 2) % 2))), WOOD, 48)
}
// A crown of twelve paper lamps. `clair` draws only the paper, lit.
function couronne(b, clair) {
  const y = 4.7
  if (!clair) {
    for (let i = 0; i < 4; i++) b.pipe([V(0.34 * sin(i * PI / 2), faite - 0.7, 0.34 * cos(i * PI / 2)), V(1.32 * sin(i * PI / 2), y + 0.12, 1.32 * cos(i * PI / 2))], 0.014, tint(brass, 0.7), METAL, 5)
    b.skin([[0, 1.3], [0.03, 1.36], [0.1, 1.36], [0.13, 1.3], [0.1, 1.25], [0.03, 1.25], [0, 1.3]].map(([dy, r]) => array(48, (i) => V(r * sin((i / 48) * TAU), y + dy, r * cos((i / 48) * TAU)))), vermilion, WOOD)
  }
  for (let i = 0; i < 12; i++) {
    const p = polaire(i * 30 * deg, 1.31)
    if (!clair) {
      b.pipe([V(p.x, y, p.z), V(p.x, y - 0.12, p.z)], 0.008, brass, METAL, 5)
      for (const Y of [y - 0.13, y - 0.5]) b.lathe(p.x, Y, p.z, [[-0.018, 0.06], [0, 0.082], [0.018, 0.06]], lacquer, WOOD, 14)
    }
    b.lathe(p.x, y - 0.48, p.z, array(9, (j) => [j * 0.042, (0.078 + 0.05 * sin((j / 8) * PI)) * (j % 2 ? 1 : 0.955) * (clair ? 1.004 : 1)]), clair ? 0xffc879 : 0xc9b78e, clair ? LIGHT : CLOTH, 16)
  }
}

// The horseshoe, open towards the door.
function table(b) {
  const from = -150, to = 150, n = 100, at = (d, r, y) => { const p = polaire(d * deg, r); return V(p.x, y, p.z) }, a = (i) => from + ((to - from) * i) / n
  const top = [[4.52, 0.69], [4.505, 0.715], [4.505, 0.735], [4.53, 0.755], [4.56, 0.76], [5.5, 0.76], [5.53, 0.755], [5.555, 0.735], [5.555, 0.715], [5.54, 0.69]]
  b.skin(array(n + 1, (i) => top.map(([r, y]) => at(a(i), r, y))), (i, j) => tint(0x5c3024, 0.92 + 0.14 * wild(Math.floor(j / 4) * 5 + (i > 3 && i < 6 ? 2 : i))), WOOD)
  for (const r of [4.68, 5.4]) b.pipe(array(n + 1, (i) => at(a(i), r, 0.7605)), 0.006, brass, GOLD, 5)
  b.skin(array(n + 1, (i) => [at(a(i), 4.66, 0.69), at(a(i), 4.66, 0.09), at(a(i), 4.72, 0.09), at(a(i), 4.72, 0.69)]), tint(lacquer, 0.92), WOOD, false, false)
  b.skin(array(n + 1, (i) => [at(a(i), 4.6, 0.09), at(a(i), 4.6, 0), at(a(i), 4.78, 0), at(a(i), 4.78, 0.09)]), dark, WOOD, false, false)
  for (const [i, s] of [[0, 1], [n, -1]]) {
    const p = at(a(i) + s * 0.4, 5.03, 0)
    b.place(p.x, 0, p.z, [0, -a(i) * deg, 0], () => { b.box(0, 0.36, 0, 0.09, 0.7, 0.98, lacquer, 0.015, WOOD); b.box(-s * 0.05, 0.4, 0, 0.012, 0.44, 0.7, tint(lacquer, 1.25), 0.02, WOOD) })
  }
  for (let i = 0; i <= 12; i++) {
    const d = from + 25 * i, p = at(d, 4.6, 0), q = at(d, 5.3, 0)
    b.place(p.x, 0, p.z, [0, -d * deg, 0], () => {
      b.lathe(0, 0.02, 0, [[0, 0.07], [0.04, 0.075], [0.08, 0.05], [0.32, 0.064], [0.56, 0.05], [0.62, 0.07], [0.67, 0.07]], tint(vermilion, 0.9), WOOD, 14)
      b.lathe(0, 0.32, 0, [[0, 0.066], [0.01, 0.07], [0.03, 0.07], [0.04, 0.066]], brass, GOLD, 14)
    })
    if (i % 12) b.place(q.x, 0, q.z, [0, -d * deg, 0], () => craft(b).limb([[0, 0, 0, 0.07], [0, 0.6, 0, 0.09], [0, 0.7, 0, 0.16]], lacquer))
  }
  for (const { phi } of places) {
    const p = polaire(phi, 4.655)
    b.place(p.x, 0.4, p.z, [0, PI - phi, 0], () => {
      craft(b)
      b.place(0, 0, 0.002, [PI / 2, 0, 0], () => craft(b).slab(0, 0, 0, 1.5, 0.022, 0.42, tint(lacquer, 1.3), { r: 0.05, lip: 0.008, k: 3 }))
      rosace(b, 0, 0, -0.012, 0.13, tint(brass, 0.95))
    })
  }
}

// What somebody leaves in front of a chair, night after night. x to the right,
// -z towards the middle; the table top is y 0.
const traces = [
  // Ledgers, glasses folded on top.
  (b) => {
    for (const [i, [w, c, a]] of [[0.3, 0x5a3a30, 0.1], [0.27, 0x3d4b5a, -0.08], [0.25, 0x6b5a34, 0.2]].entries()) b.place(-0.3, 0.024 + i * 0.046, -0.05, [0, a, 0], () => { b.box(0, 0, 0, w, 0.044, 0.21, c, 0.006, CLOTH); b.box(0.004, 0, 0, w - 0.004, 0.032, 0.214, 0xe8dcb8, 0, CLOTH) })
    for (const s of [-1, 1]) b.place(-0.3 + s * 0.032, 0.145, -0.05, [-1.35, 0, 0], () => b.ring(0, 0, 0, 0.024, 0.021, 0.0028, brass, METAL, 18, 5))
    b.pipe([V(-0.36, 0.142, -0.05), V(-0.35, 0.142, 0.04)], 0.002, brass, METAL, 4)
  },
  // A little pine that is turned a quarter each morning.
  (b) => {
    b.box(0.34, 0.035, -0.1, 0.24, 0.06, 0.16, 0x4a6a72, 0.012, STONE)
    b.box(0.34, 0.066, -0.1, 0.21, 0.006, 0.13, 0x3a2d20, 0, CLOTH)
    b.pipe([V(0.3, 0.06, -0.1), V(0.31, 0.12, -0.09), V(0.37, 0.17, -0.1), V(0.36, 0.23, -0.11), V(0.41, 0.27, -0.1)], [0.02, 0.016, 0.013, 0.01, 0.006], 0x6a4b34, WOOD, 7)
    for (const [x, y, z, s] of [[0.42, 0.28, -0.1, 0.075], [0.3, 0.22, -0.07, 0.055], [0.39, 0.2, -0.16, 0.05], [0.34, 0.3, -0.12, 0.05]]) b.ball(x, y, z, s, s * 0.42, s * 0.8, 0x4f7a48, LEAF, 10)
  },
  // An abacus and nothing else.
  (b) => b.place(0.05, 0.012, -0.08, [0, 0.12, 0], () => {
    for (const z of [-0.09, -0.03, 0.09]) b.box(0, 0.008, z, 0.4, 0.018, 0.013, 0x5a2f22, 0.003, WOOD)
    for (const s of [-1, 1]) b.box(s * 0.2, 0.008, 0, 0.013, 0.02, 0.19, 0x5a2f22, 0.003, WOOD)
    for (let i = 0; i < 11; i++) { const x = (i / 10 - 0.5) * 0.36, k = Math.floor(5 * wild(i)); b.pipe([V(x, 0.01, -0.09), V(x, 0.01, 0.09)], 0.002, brass, METAL, 4); for (let j = 0; j < 5; j++) b.ball(x, 0.01, -0.012 + j * 0.017 + (j >= k ? 0.014 : 0), 0.013, 0.008, 0.007, 0xb06a3a, WOOD, 8) }
  }),
  // A fan, open, and a hairpin.
  (b) => b.place(-0.22, 0.006, -0.04, [0, 0.5, 0], () => {
    for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * 2.2, c = (i / 12 - 0.42) * 2.2, at = (r, q, y) => V(r * sin(q), y, -r * cos(q)); if (i < 12) quad(b, at(0.09, a, 0.004), at(0.09, c, 0.008), at(0.23, c, 0.008), at(0.23, a, 0.004), V(0, 1, 0), i % 2 ? 0xc45a48 : 0xd97060, CLOTH); b.pipe([at(0.01, a, 0.003), at(0.225, a, 0.003)], 0.003, 0x3a2620, WOOD, 4) }
  }),
  // Letters in a string, sealed; one that is not.
  (b) => {
    for (let i = 0; i < 6; i++) b.place(0.28, 0.006 + i * 0.011, -0.06, [0, 0.06 * (wild(i) - 0.5) * 4, 0], () => b.box(0, 0, 0, 0.2, 0.01, 0.12, tint(0xe9dcb6, 0.9 + 0.1 * wild(i)), 0.002, CLOTH))
    b.box(0.28, 0.036, -0.06, 0.008, 0.075, 0.128, vermilion, 0, CLOTH)
    b.ball(0.28, 0.076, -0.06, 0.018, 0.006, 0.018, 0xa8322a, CLOTH, 12)
    b.place(-0.18, 0.004, -0.08, [0, -0.3, 0], () => b.box(0, 0, 0, 0.21, 0.003, 0.29, 0xf0e6c8, 0, CLOTH))
  },
  // Orange peel in one single spiral, and three pips in a row.
  (b) => {
    b.pipe(array(40, (i) => { const a = i * 0.42, r = 0.012 + 0.0024 * i; return V(-0.2 + r * cos(a), 0.008 + 0.0006 * i, -0.02 + r * sin(a)) }), array(40, (i) => 0.006 + 0.004 * sin((i / 39) * PI)), 0xe08a34, CLOTH, 5)
    for (let i = 0; i < 3; i++) b.ball(-0.06 + i * 0.022, 0.004, 0.03, 0.007, 0.004, 0.004, 0xe9dcb0, CLOTH, 6)
  },
  // A duck, whittled, unfinished; shavings.
  (b) => {
    b.place(0.26, 0.042, -0.1, [0, 0.7, 0], () => { b.ball(0, 0, 0, 0.045, 0.034, 0.075, 0xc79a62, WOOD, 14); b.ball(0, 0.052, -0.058, 0.026, 0.025, 0.031, 0xc79a62, WOOD, 12); b.box(0, 0.048, -0.094, 0.018, 0.009, 0.026, 0xc79a62, 0.002, WOOD); b.box(0, 0.02, 0.078, 0.04, 0.02, 0.03, 0xb98a55, 0.004, WOOD) })
    for (let i = 0; i < 12; i++) b.ring(0.1 + 0.2 * wild(i), 0.008, -0.14 + 0.24 * wild(i + 30), 0.01, 0.008, 0.0022, 0xdcb881, WOOD, 7, 3)
    b.pipe([V(0.13, 0.008, 0.06), V(0.2, 0.008, 0.04)], 0.008, 0x4a2c22, WOOD, 6)
    b.box(0.235, 0.008, 0.03, 0.07, 0.003, 0.014, 0xc9ccd0, 0, METAL)
  },
  // A bell to ask for silence. The rim is worn.
  (b) => {
    b.lathe(0.27, 0, -0.13, [[0, 0.055], [0.006, 0.057], [0.02, 0.045], [0.05, 0.036], [0.066, 0.018], [0.07, 0.006]], brass, GOLD, 22)
    b.lathe(0.27, 0.07, -0.13, [[0, 0.007], [0.02, 0.011], [0.05, 0.013], [0.07, 0.009], [0.076, 0.001]], 0x3a221c, WOOD, 12)
  },
  // Dice under a cup. During the sessions.
  (b) => {
    b.place(-0.26, 0.035, -0.02, [PI - 0.02, 0, 0], () => b.lathe(0, -0.035, 0, [[0, 0.028], [0.004, 0.031], [0.055, 0.037], [0.07, 0.036]], 0x6a4030, WOOD, 16))
    b.box(-0.17, 0.009, 0.02, 0.017, 0.017, 0.017, 0xf0e8d4, 0.003, STONE)
    b.box(-0.15, 0.009, -0.03, 0.017, 0.017, 0.017, 0xf0e8d4, 0.003, STONE)
  },
  // Medicine: seven small bottles, all half full.
  (b) => {
    for (let i = 0; i < 7; i++) b.lathe(0.18 + (i % 4) * 0.045, 0, -0.14 + Math.floor(i / 4) * 0.05, [[0, 0.013], [0.004, 0.016], [0.04, 0.016], [0.052, 0.008], [0.066, 0.008], [0.068, 0.01], [0.074, 0.009]], (_, j) => (j > 4 ? 0x9c7a4a : [0x4a7a6a, 0x7a5a8a, 0x8a5a3a][i % 3]), STONE, 12)
  },
  null,
  // Wool. The rest is under the chair.
  (b) => {
    b.ball(0.3, 0.062, -0.06, 0.066, 0.062, 0.066, 0xc25a4a, CLOTH, 18)
    for (let i = 0; i < 9; i++) { const q = i * 0.7; b.pipe(array(17, (j) => { const a = (j / 16) * TAU, p = V(0.0675 * cos(a), 0.0675 * sin(a), 0).applyEuler(new T.Euler(q, q * 1.7, q * 0.6)); return V(0.3 + p.x, 0.064 + p.y * 0.95, -0.06 + p.z) }), 0.0032, tint(0xc25a4a, i % 2 ? 1.12 : 0.88), CLOTH, 4) }
    for (const s of [-1, 1]) { b.pipe([V(0.2, 0.03 + s * 0.006, 0.06 * s), V(0.42, 0.115, -0.09 - s * 0.05)], 0.0036, 0xd8c08a, WOOD, 6); b.ball(0.2, 0.03 + s * 0.006, 0.06 * s, 0.008, 0.008, 0.008, 0x7a3a2a, WOOD, 8) }
    b.pipe(array(16, (i) => V(0.24 - i * 0.026, 0.004, -0.02 + 0.03 * sin(i * 0.9))), 0.0032, 0xc25a4a, CLOTH, 4)
    b.place(-0.2, 0.012, -0.02, [0, 0.2, 0], () => b.box(0, 0, 0, 0.16, 0.02, 0.22, 0xc25a4a, 0.008, CLOTH))
  },
]
function pantoufles(b) {
  for (const s of [-1, 1]) b.place(s * 0.075, 0, 0.02 * s, [0, 0.12 * s, 0], () => {
    b.lathe(0, 0, 0, [[0, 0.04, 0.115], [0.008, 0.047, 0.124], [0.02, 0.046, 0.122], [0.024, 0.038, 0.112]], 0x8a5a3a, CLOTH, 18)
    b.ball(0, 0.034, -0.052, 0.044, 0.032, 0.066, 0x4a6a8a, CLOTH, 14)
    b.ball(0, 0.064, -0.07, 0.014, 0.012, 0.014, 0xe8dcc0, CLOTH, 8)
  })
}

// A short partition on each side of the door. One carries twelve hooks.
export const cloison = { phi: 157 * deg, de: 7.3, a: R - 0.05 }
function cloisons(b) {
  const { slab } = craft(b), l = cloison.a - cloison.de, m = (cloison.a + cloison.de) / 2
  for (const s of [-1, 1]) {
    const p = polaire(s * cloison.phi, m)
    // x outwards along the partition; +z looks at the room on the left, at the door on the right.
    b.place(p.x, 0, p.z, [0, PI / 2 - s * cloison.phi, 0], () => {
      b.box(0, 1.34, 0, l, 2.5, 0.08, tint(plaster, 0.9), 0, CLOTH)
      b.box(0, 0.09, 0, l, 0.18, 0.16, dark, 0.02, WOOD)
      b.box(0, 0.98, 0, l, 0.08, 0.14, lacquer, 0.012, WOOD)
      slab(0, 2.66, 0, l + 0.14, 0.12, 0.24, vermilion, { r: 0.03, lip: 0.025 })
      for (let i = 0; i < 5; i++) b.box((i / 4 - 0.5) * (l - 0.09), 1.34, 0, 0.1, 2.52, 0.14, lacquer, 0.012, WOOD)
      for (let i = 0; i < 4; i++) for (const z of [-1, 1]) b.place(((i + 0.5) / 4 - 0.5) * (l - 0.09), 0.56, z * 0.045, [PI / 2, 0, 0], () => slab(0, 0, 0, l / 4 - 0.2, 0.03, 0.64, tint(lacquer, 1.2), { r: 0.05, lip: 0.012, k: 3 }))
      b.lathe(-l / 2 - 0.02, 2.72, 0, [[0, 0.05], [0.02, 0.07], [0.09, 0.075], [0.15, 0.04], [0.17, 0.001]], brass, GOLD, 16)
      if (s > 0) return
      b.box(0, 1.86, 0.085, l - 0.16, 0.15, 0.03, tint(lacquer, 1.25), 0.008, WOOD)
      for (let i = 0; i < 12; i++) {
        const x = ((i + 0.5) / 12 - 0.5) * (l - 0.3)
        b.pipe([V(x, 1.87, 0.09), V(x, 1.86, 0.15), V(x, 1.82, 0.185), V(x, 1.83, 0.215), V(x, 1.87, 0.222)], [0.012, 0.01, 0.009, 0.009, 0.007], brass, METAL, 6)
        b.ball(x, 1.878, 0.222, 0.014, 0.014, 0.014, brass, GOLD, 8)
        // A strip of paper with a name above each; above one of them, only the glue.
        b.box(x, 1.99, 0.052, 0.05, 0.12, 0.006, i === VIDE ? 0x8f8064 : 0xf0e6c8, 0, CLOTH)
        if (i !== VIDE) for (let j = 0; j < 3; j++) b.box(x + 0.004 * sin(i * 3 + j), 2.025 - j * 0.034, 0.057, 0.026 - 0.008 * wild(i + j), 0.012, 0.002, 0x2a2024, 0, CLOTH)
      }
      // Somebody forgot an umbrella and a scarf.
      const X = (2.5 / 12 - 0.5) * (l - 0.3), Y = (7.5 / 12 - 0.5) * (l - 0.3)
      b.lathe(X, 0.94, 0.2, [[0, 0.006], [0.06, 0.014], [0.12, 0.03], [0.62, 0.055], [0.7, 0.03], [0.72, 0.012], [0.9, 0.012]], (i, j) => (j > 3 ? 0x3a221c : i % 4 < 2 ? 0x2f5a5a : 0x3a6a68), CLOTH, 16)
      b.pipe(array(9, (i) => V(X + 0.03 - 0.03 * cos((i / 8) * PI * 1.2), 1.84 + 0.03 * sin((i / 8) * PI * 1.2), 0.2)), 0.009, 0x3a221c, WOOD, 6)
      for (const q of [-1, 1]) b.skin(array(10, (i) => array(5, (j) => V(Y + q * 0.03 + (j / 4 - 0.5) * 0.09, 1.88 - i * (q > 0 ? 0.085 : 0.066), 0.2 + 0.012 * sin(j * 2 + i * 0.7) + q * 0.012))), (i, j) => (j % 3 === 2 ? 0xe0c070 : 0x7a8a4a), CLOTH, true, false)
    })
  }
  // The tray waits on a console, by the door: twelve cups go up every night.
  const p = polaire(140 * deg, 10.35)
  b.place(p.x, 0, p.z, [0, -140 * deg, 0], () => {
    craft(b).table(0, 0, 1.5, 0.6, 0.82, lacquer, dark)
  })
}
export const console_ = { ...polaire(140 * deg, 10.35), y: 0.84, yaw: -140 * deg }
function coffre(b) {
  const { slab } = craft(b), w = 1.7, d = 0.78, h = 0.66
  b.box(0, h / 2 + 0.04, 0, w, h, d, 0x6a4028, 0.015, WOOD)
  b.box(0, 0.04, 0, w + 0.06, 0.08, d + 0.06, dark, 0.015, WOOD)
  slab(0, h + 0.09, 0, w + 0.06, 0.1, d + 0.06, 0x7a4a30, { r: 0.03, lip: 0.03 })
  for (const x of [-0.6, 0, 0.6]) { b.box(x, h / 2 + 0.05, d / 2 + 0.008, 0.075, h + 0.04, 0.014, tint(brass, 0.8), 0.003, METAL); b.box(x, h + 0.145, 0, 0.075, 0.012, d + 0.07, tint(brass, 0.8), 0.003, METAL) }
  b.box(0, h - 0.06, d / 2 + 0.024, 0.16, 0.18, 0.02, brass, 0.006, GOLD)
  b.box(0, h - 0.07, d / 2 + 0.036, 0.012, 0.05, 0.004, 0x140e0c, 0, METAL)
}
function paravent(b) {
  for (let i = 0; i < 4; i++) {
    const a = i % 2 ? 0.42 : -0.42, w = 0.72, x = (i - 1.5) * w * cos(0.42)
    b.place(x, 0, 0, [0, a, 0], () => {
      b.box(0, 1.02, 0, w - 0.08, 1.8, 0.016, 0xc7b385, 0, CLOTH)
      for (const s of [-1, 1]) b.box((s * (w - 0.05)) / 2, 1.02, 0, 0.05, 1.96, 0.04, lacquer, 0.008, WOOD)
      for (const y of [0.08, 0.64, 1.96]) b.box(0, y, 0, w, 0.06, 0.036, lacquer, 0.008, WOOD)
      // One mountain across the four leaves.
      for (const z of [-1, 1]) {
        const ridge = (u) => 0.92 + 0.42 * Math.exp(-(((u - 0.56) / 0.2) ** 2)) + 0.18 * Math.exp(-(((u - 0.2) / 0.12) ** 2)), at = (k) => { const u = (i + k / 8) / 4; return [(k / 8 - 0.5) * (w - 0.1) , ridge(z > 0 ? u : 1 - ((3 - i) + (1 - k / 8)) / 4)] }
        for (let k = 0; k < 8; k++) { const [x0, y0] = at(k), [x1, y1] = at(k + 1); quad(b, V(x0, 0.68, z * 0.0095), V(x1, 0.68, z * 0.0095), V(x1, y1, z * 0.0095), V(x0, y0, z * 0.0095), V(0, 0, z), 0x5a7a78, CLOTH) }
      }
    })
  }
}
export const meubles = {
  coffre: { ...polaire(-120 * deg, 10.5), yaw: 120 * deg, w: 1.76, d: 0.84, h: 0.8 },
  paravent: { ...polaire(90 * deg, 9.5), yaw: -90 * deg, w: 2.7, d: 0.36, h: 2 },
}

// Moonlight: a patch on the boards for each pane, and the air it goes through.
function lune(dir, bays) {
  const pos = [], col = [], push = (p, k) => { pos.push(p.x, p.y, p.z); col.push(0.56 * k, 0.72 * k, k) }
  const four = (a, b, c, d, ka, kb, kc, kd) => { for (const [p, k] of [[a, ka], [b, kb], [c, kc], [a, ka], [c, kc], [d, kd]]) push(p, k) }
  const w = L - 0.62
  for (const phi of bays) for (let p = 0; p < 3; p++) {
    const x0 = (p - 1.5) * (w / 3) + (p === 0 ? 0.84 : 0.06), x1 = (p - 0.5) * (w / 3) - (p === 2 ? 0.84 : 0.06)
    const at = (x, y) => { const o = polaire(phi, R); return V(o.x + x * cos(phi), y, o.z + x * sin(phi)) }
    const cast = (q, y = 0.014) => q.clone().addScaledVector(dir, (q.y - y) / -dir.y)
    const c = [at(x0, 1), at(x1, 1), at(x1, 3.14), at(x0, 3.14)], f = c.map((q) => cast(q))
    if (Math.hypot(f[2].x, f[2].z) > R + 2) continue
    four(f[0], f[1], f[2], f[3], 0.3, 0.3, 0.2, 0.2)
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; four(c[i], c[j], f[j], f[i], 0.075, 0.075, 0.012, 0.012) }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  return new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }))
}

// Builds everything. `lune` is where moonlight goes, or null for a day.
export function conseil(parent, mat, { clair = null } = {}) {
  const root = group(parent), b = new Batch()
  sol(b)
  colonnes(b)
  toit(b)
  perchoir(b)
  for (let k = 0; k < 12; k++) {
    const phi = k * 30 * deg, p = polaire(phi, R)
    b.place(p.x, 0, p.z, [0, -phi, 0], () => {
      poutres(b, k)
      if (k === 0) roue(b)
      else if (k === 1 || k === 11) bibliotheque(b, k === 1 ? 1 : 2)
      else if (k === 6) porte(b)
      else fenetre(b, k, { rideau: k === 2 || k === 4 || k === 8 || k === 10 })
    })
  }
  const murs = b.mesh(root, mat)
  table(b)
  cloisons(b)
  couronne(b, false)
  for (const [n, draw] of [['coffre', coffre], ['paravent', paravent]]) b.place(meubles[n].x, 0, meubles[n].z, [0, meubles[n].yaw + PI, 0], () => draw(b))
  for (const { i, phi, table: t, x, z, yaw } of places) {
    b.place(t.x, 0.762, t.z, [0, PI - phi, 0], () => {
      if (i !== VIDE) b.place(encriers[i].x, 0, -0.2, [0, 0.3 * (wild(i + 9) - 0.5), 0], () => encrierDans(b, { niveau: 0.2 + 0.6 * wild(i + 3) }))
      traces[i]?.(b)
    })
    if (i === YORIE) b.place(x, 0, z, [0, yaw, 0], () => pantoufles(b))
  }
  const meuble = b.mesh(root, mat)
  // Three wears of the same chair, twelve times.
  const formes = [{ usure: 0.2 }, { usure: 1, coussin: 0x3f6a80 }, { usure: 0.7, coussin: 0x8a4a3a }].map((o) => { chaiseDans(b, o); const m = b.mesh(root, mat); m.removeFromParent(); return m.geometry })
  const chaises = places.map(({ i, x, z, yaw }) => {
    const m = new T.Mesh(formes[i === VIDE ? 0 : 1 + (i % 2)], mat)
    m.position.set(x, 0, z)
    m.rotation.y = yaw + (i === VIDE ? 0 : 0.22 * (wild(i * 3) - 0.5))
    root.add(m)
    return m
  })
  const v = places[VIDE], encrier = encrierSeul(root, mat, { brille: true })
  encrier.position.set(v.table.x, 0.762, v.table.z)
  encrier.rotation.y = v.yaw
  plateauDans(b, { vide: VIDE })
  const plateau = b.mesh(root, mat)
  plateau.position.set(console_.x, console_.y, console_.z)
  plateau.rotation.y = console_.yaw
  couronne(b, true)
  const lampes = b.mesh(root, mat)
  lampes.visible = false
  const seuil = polaire(PI, R), battants = [-1, 1].map((s) => {
    const g = group(root, seuil.x - s * 1.46, 0, seuil.z)
    // The wall turns its back to the door: x is reversed there.
    battant(b, s)
    b.mesh(g, mat)
    return g
  })
  const lueur = clair && lune(V(clair.x, clair.y, clair.z).normalize(), clair.baies.map((k) => k * 30 * deg))
  if (lueur) root.add(lueur)
  return {
    root, murs, meuble, chaises, encrier, plateau, lueur, lampes, battants,
    // 0 shut, 1 wide open, towards the landing.
    porte(k) { battants[0].rotation.y = 1.7 * k; battants[1].rotation.y = -1.7 * k },
    dispose() {
      root.traverse((o) => o.isMesh && o.geometry.dispose())
      lueur?.material.dispose()
      root.removeFromParent()
    },
  }
}

// What stops a body, for ctx.solids. y is the floor of the chamber.
export function murs(cx, cz, y) {
  const out = [], box = (phi, r, w, d, h, a = -phi) => { const p = polaire(phi, r); out.push({ x: cx + p.x, z: cz + p.z, w, d, h: y + h, a }) }
  out.push({ x: cx, z: cz, w: 2 * R + 1, d: 2 * R + 1, h: y, a: 0, round: true })
  for (let k = 0; k < 12; k++) box(k * 30 * deg, R + 0.35, L + 0.4, 0.8, 5)
  for (const k of [1, 11]) box(k * 30 * deg, R - 0.3, L - 0.7, 0.62, 3.8)
  for (let i = 0; i < 15; i++) box((-140 + 20 * i) * deg, 5.03, 1.78, 1.04, 0.76)
  for (const s of [-1, 1]) { const m = (cloison.a + cloison.de) / 2, p = polaire(s * cloison.phi, m); out.push({ x: cx + p.x, z: cz + p.z, w: cloison.a - cloison.de, d: 0.2, h: y + 2.75, a: PI / 2 - s * cloison.phi }) }
  for (const m of Object.values(meubles)) out.push({ x: cx + m.x, z: cz + m.z, w: m.w, d: m.d, h: y + m.h, a: m.yaw })
  out.push({ x: cx + console_.x, z: cz + console_.z, w: 1.5, d: 0.6, h: y + 0.84, a: console_.yaw })
  return out
}
