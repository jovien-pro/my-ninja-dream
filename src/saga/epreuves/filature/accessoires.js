import { V, PI, TAU, tint, WOOD, CLOTH, METAL, LIGHT, STONE, GOLD } from '../../../geo.js'
import { hats, suits, melon, crumb } from './formes.js'

// What changes from one story to the next: what the partner hides in, what
// falls off the cart, what the suspect wears and what he drops. Same scale and
// same axes as formes.js: metres, facing -Z.
const FLAG = 25
const wild = (i) => { const s = Math.sin(i * 57.3 + 2.1) * 19341.7; return s - Math.floor(s) }
const arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i))
const oak = 0x8a5a31, dark = 0x4a3021, wicker = 0xb98a4c, cream = 0xf2e6cd, brass = 0xb98742, iron = 0x474c55, clay = 0xb0633c
const flat = (b, y, r, c, w = 0.012) => b.place(0, y, 0, [PI / 2, 0, 0], (q) => q.ring(0, 0, 0, r, r, w, c, CLOTH, 30, 5))

// ---- Where the partner hides. [the thing, what stays on the head]
export const cachettes = {
  tonneau: [suits.tonneau, suits.lid],
  // A potted shrub that walks. Nobody waters it, that is what gives it away.
  buisson: [(b) => {
    b.lathe(0, 0.08, 0, [[0, 0.3], [0.03, 0.32], [0.4, 0.42], [0.44, 0.46], [0.52, 0.46], [0.54, 0.4]], (i, j) => tint(clay, 0.86 + 0.24 * wild(i + j * 5)), STONE, 26)
    b.lathe(0, 0.6, 0, [[0, 0.4], [0.02, 0.2], [0.03, 0.01]], 0x3a2a1e, STONE, 20)
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4, t = (i + 0.5) / 46, y = 0.72 + 0.66 * t, r = 0.4 * Math.sqrt(1 - (t * 0.75) ** 2)
      b.ball(r * Math.sin(a), y, r * Math.cos(a), 0.12 + 0.05 * wild(i), 0.1 + 0.04 * wild(i + 3), 0.12 + 0.05 * wild(i + 7), [0x4d7a45, 0x5f8f50, 0x3f6a42, 0x74a058][i % 4], CLOTH, 8, (p, u, j) => p.multiplyScalar(1 + 0.16 * Math.sin(u * 3 + j * 2 + i)))
    }
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + 1; b.ball(0.47 * Math.sin(a), 0.8 + 0.06 * i, 0.47 * Math.cos(a), 0.034, 0.034, 0.034, 0xd6493a, GOLD, 7) }
  }, (b) => {
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.17 * Math.sqrt(i / 9); b.ball(r * Math.sin(a), 0.05 + 0.1 * (1 - r * 4), r * Math.cos(a), 0.1, 0.09, 0.1, [0x5f8f50, 0x4d7a45, 0x74a058][i % 3], CLOTH, 8, (p, u) => p.multiplyScalar(1 + 0.18 * Math.sin(u * 4 + i))) }
    for (const s of [-1, 1]) b.pipe([V(s * 0.05, 0.1, 0), V(s * 0.12, 0.28, 0.02), V(s * 0.1, 0.42, -0.04)], [0.014, 0.01, 0.005], dark, WOOD, 6)
    b.ball(0.1, 0.44, -0.04, 0.03, 0.045, 0.02, 0x86b35a, CLOTH, 7)
  }],
  // A closed sunshade, taller than its owner. The price tag has never moved.
  parasol: [(b) => {
    b.lathe(0, 0.2, 0, [[0, 0.24], [0.05, 0.36], [0.3, 0.4], [0.75, 0.36], [1.12, 0.29], [1.2, 0.24]], (i, j) => (Math.floor(i / 4) % 2 ? tint(0xd6493a, 0.9 + 0.12 * wild(j)) : tint(cream, 0.93 + 0.08 * wild(j))), CLOTH, 48, (p, a) => { const k = 1 + 0.09 * Math.cos(a * 12); p.x *= k; p.z *= k })
    b.lathe(0, 0.74, 0, [[0, 0.41], [0.02, 0.425], [0.07, 0.42], [0.09, 0.4]], 0xd6a23a, CLOTH, 30)
    b.pipe([V(0.1, 0.76, -0.41), V(0.16, 0.6, -0.45), V(0.13, 0.46, -0.44)], [0.018, 0.014, 0.02], 0xd6a23a, CLOTH, 6)
    b.box(-0.12, 0.98, -0.385, 0.2, 0.13, 0.012, cream, 0.004, CLOTH)
    for (let i = 0; i < 3; i++) b.box(-0.12, 1.015 - i * 0.034, -0.394, 0.13 - i * 0.03, 0.01, 0.004, 0x7a2f26, 0, CLOTH)
  }, (b) => {
    b.lathe(0, -0.03, 0, [[0, 0.25], [0.14, 0.19], [0.34, 0.1], [0.5, 0.045], [0.52, 0.02]], (i) => (Math.floor(i / 4) % 2 ? 0xd6493a : cream), CLOTH, 48, (p, a) => { const k = 1 + 0.07 * Math.cos(a * 12); p.x *= k; p.z *= k })
    b.lathe(0, 0.47, 0, [[0, 0.045], [0.03, 0.05], [0.06, 0.03], [0.2, 0.018], [0.22, 0.028], [0.25, 0.004]], brass, GOLD, 12)
  }],
  // The laundress's own basket, with the sheet she forgot to hang.
  corbeille: [(b) => {
    b.lathe(0, 0.22, 0, arc(18, (t, i) => [t * 0.92, 0.33 + 0.12 * t + (i % 2 ? 0.014 : 0)]), (i, j) => tint(wicker, ((i + j) % 2 ? 0.84 : 1.06) + 0.1 * wild(i * 3 + j)), WOOD, 36)
    for (const y of [0.24, 0.68, 1.14]) flat(b, y, 0.36 + (y - 0.24) * 0.12 + (y > 1 ? 0.012 : 0), tint(wicker, 0.7), 0.024)
    for (const s of [-1, 1]) b.pipe(arc(7, (t) => V(s * (0.45 + 0.1 * Math.sin(t * PI)), 0.95 + 0.08 * Math.sin(t * PI), -0.15 + 0.3 * t)), 0.022, tint(wicker, 0.75), WOOD, 7)
    for (const [x, c, l] of [[-0.18, cream, 0.36], [0.16, 0x9fb8c9, 0.46]]) { b.face(V(x - 0.1, 1.17, -0.47), V(x + 0.1, 1.17, -0.47), V(x + 0.08, 1.17 - l, -0.5), V(x - 0.09, 1.15 - l, -0.5), c, FLAG); b.face(V(x - 0.09, 1.15 - l, -0.5), V(x + 0.08, 1.17 - l, -0.5), V(x + 0.1, 1.17, -0.47), V(x - 0.1, 1.17, -0.47), tint(c, 0.85), FLAG) }
  }, (b) => {
    b.ball(0, 0.02, 0.02, 0.2, 0.12, 0.2, cream, CLOTH, 16, (p, a, j) => p.multiplyScalar(1 + 0.1 * Math.sin(a * 5 + j)))
    b.pipe([V(0.12, 0.06, -0.12), V(0.22, -0.06, -0.16), V(0.25, -0.24, -0.14), V(0.24, -0.4, -0.15)], [0.06, 0.055, 0.05, 0.062], 0x9fb8c9, CLOTH, 10)
    b.box(0.24, -0.42, -0.15, 0.12, 0.05, 0.08, cream, 0.015, CLOTH)
  }],
  // A water jar, glazed at the shoulder. Two eye holes, drilled with care.
  jarre: [(b) => {
    b.lathe(0, 0.06, 0, [[0, 0.24], [0.06, 0.29], [0.34, 0.44], [0.66, 0.5], [0.94, 0.45], [1.1, 0.34], [1.15, 0.33], [1.2, 0.37], [1.23, 0.35]], (i, j) => (j > 4 && j < 7 ? tint(0x3f7f86, 0.88 + 0.22 * wild(i + j)) : tint(clay, 0.88 + 0.2 * wild(i + j * 9))), STONE, 34)
    b.pipe(arc(30, (t) => V(0.495 * Math.sin(t * TAU), 0.62 + 0.035 * Math.sin(t * TAU * 6), 0.495 * Math.cos(t * TAU))), 0.014, cream, STONE, 5)
    for (const s of [-1, 1]) {
      b.pipe([V(s * 0.38, 1.14, 0), V(s * 0.52, 1.1, 0), V(s * 0.5, 0.92, 0)], 0.032, clay, STONE, 8)
      b.ball(s * 0.075, 0.99, -0.455, 0.032, 0.024, 0.02, 0x17151a, STONE, 9)
    }
  }, (b) => {
    b.lathe(0, 0, 0, [[0, 0.24], [0.02, 0.26], [0.07, 0.23], [0.11, 0.1], [0.13, 0.04]], tint(clay, 0.95), STONE, 26)
    b.ball(0, 0.15, 0, 0.045, 0.045, 0.045, 0x3f7f86, STONE, 10)
  }],
}

// ---- What the suspect puts on. Hats are worn from the brow, dy says how high.
export const coiffes = {
  paille: { draw: hats.paille, dy: 0.09 },
  plume: { draw: hats.plume, dy: 0.1 },
  // The hood of the evening wind: a whole street wears it after sunset.
  sable: { draw: (b) => {
    b.lathe(0, -0.1, 0.01, [[0, 0.17, 0.19], [0.1, 0.165, 0.185], [0.2, 0.14, 0.16], [0.27, 0.08, 0.1], [0.3, 0.01, 0.02]], (i, j) => tint(0xd9bd86, 0.9 + 0.12 * wild(i + j * 4)), CLOTH, 24, (p) => { if (p.z < -0.12) p.z = -0.12 - (p.z + 0.12) * 0.3 })
    b.lathe(0, 0.0, 0, [[0, 0.31, 0.34], [0.012, 0.32, 0.35], [0.05, 0.18, 0.2]], 0xc9a566, CLOTH, 28, (p, a) => { p.y -= 0.03 * Math.cos(a) })
    b.lathe(0, 0.03, 0, [[0, 0.185, 0.205], [0.035, 0.18, 0.2]], 0x8c3b26, CLOTH, 24)
    b.face(V(-0.13, -0.02, 0.2), V(0.13, -0.02, 0.2), V(0.15, -0.34, 0.27), V(-0.15, -0.34, 0.27), 0xd9bd86, FLAG)
    b.face(V(-0.15, -0.34, 0.27), V(0.15, -0.34, 0.27), V(0.13, -0.02, 0.2), V(-0.13, -0.02, 0.2), 0xc2a570, FLAG)
  }, dy: 0.07 },
  // A pedlar's basket, worn upside down down to the knees. Business is under it.
  panier: { draw: (b) => {
    b.lathe(0, -0.82, 0, arc(22, (t, i) => [t * 1.04, 0.42 - 0.1 * t * t + (i % 2 ? 0.013 : 0)]), (i, j) => tint(wicker, ((i + j) % 2 ? 0.82 : 1.08) + 0.1 * wild(i * 5 + j)), WOOD, 40)
    b.lathe(0, 0.22, 0, [[0, 0.325], [0.03, 0.3], [0.05, 0.16], [0.052, 0.01]], (i, j) => tint(wicker, 0.8 + 0.2 * ((i + j) % 2)), WOOD, 30)
    for (const [y, r] of [[-0.82, 0.42], [-0.36, 0.41], [0.22, 0.33]]) flat(b, y, r + 0.012, tint(wicker, 0.66), 0.024)
    b.box(0, 0.0, -0.375, 0.22, 0.06, 0.03, 0x17151a, 0.01, CLOTH)
    for (let i = 0; i < 9; i++) {
      const a = PI + (i - 4) * 0.42, s = Math.sin(a), c = Math.cos(a), r = 0.435, l = 0.2 + 0.07 * wild(i), w = 0.085, hue = [cream, 0xe9b7a6, 0xa9c4cf, 0xd9cf9a][i % 4]
      const p = [V(s * r - c * w, -0.36, c * r + s * w), V(s * r + c * w, -0.36, c * r - s * w), V(s * (r + 0.05) + c * w * 0.8, -0.36 - l, c * (r + 0.05) - s * w * 0.8), V(s * (r + 0.05) - c * w * 0.8, -0.35 - l, c * (r + 0.05) + s * w * 0.8)]
      b.face(p[0], p[1], p[2], p[3], hue, FLAG)
      b.face(p[3], p[2], p[1], p[0], tint(hue, 0.86), FLAG)
    }
  }, dy: 0.02 },
}

// ---- What rolls down the street. r: where it touches. burst: what it leaves.
export const roulants = {
  melon: { draw: melon, burst: [0xe8674a, 0x86b35a], ring: 0xf08a6a },
  oignon: { draw: (b) => {
    b.ball(0, -0.02, 0, 0.17, 0.155, 0.17, 0xc98a4a, CLOTH, 16, (p, a) => { const k = 1 + 0.03 * Math.cos(a * 11); p.x *= k; p.z *= k })
    b.pipe([V(0, 0.11, 0), V(0.01, 0.2, 0), V(0.05, 0.29, 0.02)], [0.05, 0.022, 0.008], 0xb47a3e, CLOTH, 8)
    for (let i = 0; i < 7; i++) b.pipe([V(0, -0.17, 0), V(0.04 * Math.sin(i), -0.2, 0.04 * Math.cos(i)), V(0.07 * Math.sin(i), -0.22, 0.07 * Math.cos(i))], [0.006, 0.004, 0.002], cream, CLOTH, 4)
    for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; b.pipe(arc(5, (t) => { const u = (t - 0.5) * PI * 0.9; return V(0.171 * Math.cos(u) * Math.sin(a), -0.02 + 0.156 * Math.sin(u), 0.171 * Math.cos(u) * Math.cos(a)) }), 0.004, 0x9c5f2c, CLOTH, 4) }
  }, burst: [0xf4ead0, 0xd9a765], ring: 0xf2dfa8 },
  // Long hot peppers. They do not roll straight, and they are felt before they are seen.
  piment: { draw: (b) => {
    b.pipe([V(0, 0, -0.2), V(0, 0.02, -0.08), V(0.02, 0.02, 0.06), V(0.07, 0, 0.18), V(0.12, -0.03, 0.26)], [0.075, 0.095, 0.08, 0.045, 0.008], 0xd23a26, CLOTH, 12)
    b.place(0, 0, -0.2, [-PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[0, 0.085], [0.03, 0.05], [0.05, 0.02]], 0x5f8f3a, CLOTH, 12))
    b.pipe([V(0, 0, -0.24), V(0.01, 0.03, -0.32), V(0.04, 0.07, -0.36)], [0.018, 0.014, 0.016], 0x4d7a35, CLOTH, 6)
  }, burst: [0xe2452c, 0xf0a04a], ring: 0xff7a4a },
  // Sea urchins. Barefoot people have opinions about them.
  oursin: { draw: (b) => {
    b.ball(0, 0, 0, 0.105, 0.09, 0.105, 0x3b2450, STONE, 14)
    for (let i = 0; i < 62; i++) {
      const y = 1 - (2 * (i + 0.5)) / 62, r = Math.sqrt(1 - y * y), a = i * 2.4, n = V(r * Math.sin(a), y, r * Math.cos(a)), l = 0.19 + 0.04 * wild(i)
      b.pipe([V(n.x * 0.09, n.y * 0.08, n.z * 0.09), V(n.x * l, n.y * l, n.z * l)], [0.011, 0.0015], i % 5 ? 0x4d2f6a : 0x7a4f96, STONE, 4)
    }
  }, burst: [0xf09a3a, 0x4d2f6a], ring: 0xb58ad0 },
  panier: { draw: (b) => {
    b.lathe(0, -0.18, 0, arc(9, (t, i) => [t * 0.36, 0.15 + 0.06 * Math.sin(t * PI * 0.7) + (i % 2 ? 0.01 : 0)]), (i, j) => tint(wicker, ((i + j) % 2 ? 0.8 : 1.1) + 0.1 * wild(i + j * 3)), WOOD, 26)
    b.lathe(0, -0.18, 0, [[0, 0.15], [0.004, 0.01]], tint(wicker, 0.6), WOOD, 16)
    flat(b, 0.18, 0.2, tint(wicker, 0.66), 0.018)
    b.pipe(arc(10, (t) => V(0.19 * Math.cos(t * PI), 0.18 + 0.2 * Math.sin(t * PI), 0)), 0.014, tint(wicker, 0.7), WOOD, 6)
  }, burst: [0xc79a5a, 0x8a5a31], ring: 0xe0c08a },
  courge: { draw: (b) => {
    b.ball(0, 0, 0, 0.22, 0.165, 0.22, 0xd9742c, CLOTH, 24, (p, a) => { const k = 0.93 + 0.08 * Math.abs(Math.cos(a * 4.5)); p.x *= k; p.z *= k })
    b.pipe([V(0, 0.13, 0), V(0.015, 0.21, 0.01), V(0.07, 0.26, 0.02)], [0.036, 0.024, 0.03], 0x6b7a3a, WOOD, 7)
    b.pipe(arc(9, (t) => V(0.02 + 0.1 * t + 0.03 * Math.cos(t * 14), 0.2 + 0.03 * Math.sin(t * 14), 0.05 + 0.06 * t)), 0.006, 0x86a34a, CLOTH, 4)
  }, burst: [0xf0a04a, 0xe8cf9a], ring: 0xf0a860 },
}

// ---- What he drops on the way.
const coin = (b) => { for (let i = 0; i < 2; i++) { const x = 0.05 * (i ? 1 : -1), z = 0.03 * (i ? -1 : 1); b.lathe(x, 0.004 + i * 0.006, z, [[0, 0.045], [0.004, 0.052], [0.01, 0.052], [0.014, 0.045], [0.014, 0.02]], brass, GOLD, 14) } }
const flake = (b) => { for (let i = 0; i < 6; i++) { const x = 0.08 * (wild(i) - 0.5) * 2, z = 0.08 * (wild(i + 4) - 0.5) * 2, s = 0.028 + 0.02 * wild(i + 9), y = 0.012 + 0.012 * wild(i + 2); b.face(V(x - s, y, z), V(x, y + 0.012, z - s * 1.2), V(x + s, y, z + s * 0.4), V(x + s * 0.2, y + 0.004, z + s), 0xffffff, CLOTH) } }
const curl = (b) => { for (let i = 0; i < 3; i++) { const x = 0.08 * (i - 1), z = 0.05 * wild(i); b.pipe(arc(10, (t) => V(x + 0.03 * Math.cos(t * 11), 0.022 + 0.018 * Math.sin(t * 11), z - 0.05 + 0.1 * t)), 0.006, 0xffffff, WOOD, 4) } }
export const miettes = {
  galette: { draw: crumb, color: 0xf0b45a }, courge: { draw: crumb, color: 0xdfe8a0 }, riz: { draw: crumb, color: 0xffffff }, pain: { draw: crumb, color: 0xf2d6a0 },
  piece: { draw: coin, color: 0xffe08a }, peinture: { draw: flake, color: 0xe2392a }, copeau: { draw: curl, color: 0xe6bd80 },
}

// ---- What is for sale at the first stall. x runs along the counter, top at 0.97.
export const denrees = {
  graines(b) {
    for (let i = 0; i < 4; i++) {
      const x = -0.95 + i * 0.44, c = [0xdfe0a8, 0x5a4632, 0xd9a34a, 0xb8c98a][i]
      b.lathe(x, 0.97, -0.5, [[0, 0.16], [0.12, 0.2], [0.24, 0.185], [0.27, 0.2], [0.26, 0.16]], tint(0xb39a72, 0.88 + 0.2 * wild(i)), CLOTH, 18, (p, a) => { p.x += 0.012 * Math.sin(a * 5 + i) })
      b.lathe(x, 1.2, -0.5, [[0, 0.17], [0.05, 0.1], [0.07, 0.01]], c, CLOTH, 16)
    }
    for (let i = 0; i < 6; i++) b.place(0.78 + (i % 3) * 0.16, 1.08, -0.42 - 0.16 * Math.floor(i / 3), [PI, i, 0], (q) => q.lathe(0, 0, 0, [[0, 0.065], [0.1, 0.01]], cream, CLOTH, 12))
  },
  pains(b) {
    for (let k = 0; k < 3; k++) for (let i = 0; i < 9 - k * 3; i++) b.ball(-0.9 + (i % (3 - Math.floor(k / 2))) * 0.2 + k * 0.05, 1.02 + k * 0.085, -0.68 + Math.floor(i / 3) * 0.19, 0.095, 0.06, 0.095, tint(0xc9853c, 0.84 + 0.3 * wild(i + k * 7)), CLOTH, 12)
    b.lathe(0.45, 0.97, -0.5, [[0, 0.24], [0.14, 0.3], [0.16, 0.31], [0.16, 0.28]], tint(wicker, 0.9), WOOD, 24)
    for (let i = 0; i < 12; i++) { const r = 0.2 * Math.sqrt(i / 12); b.ball(0.45 + r * Math.cos(i * 2.4), 1.15 + 0.07 * (1 - r * 4), -0.5 + r * Math.sin(i * 2.4), 0.08, 0.055, 0.08, tint(0xd99a4a, 0.84 + 0.28 * wild(i)), CLOTH, 10) }
    for (let i = 0; i < 5; i++) b.pipe([V(0.92 + i * 0.07, 0.99, -0.72), V(0.92 + i * 0.07, 1.02, -0.5), V(0.92 + i * 0.07, 0.99, -0.28)], [0.03, 0.045, 0.03], tint(0xbd7f36, 0.86 + 0.26 * wild(i)), CLOTH, 9)
  },
  bols(b) {
    b.lathe(-0.7, 0.97, -0.48, [[0, 0.2], [0.05, 0.28], [0.26, 0.31], [0.34, 0.27], [0.36, 0.29], [0.35, 0.24]], iron, METAL, 28)
    b.lathe(-0.7, 1.29, -0.48, [[0, 0.25], [0.012, 0.12], [0.014, 0.01]], 0xc98b3d, CLOTH, 20)
    b.pipe([V(-0.62, 1.3, -0.44), V(-0.48, 1.56, -0.36), V(-0.42, 1.68, -0.34)], 0.014, dark, WOOD, 6)
    for (let k = 0; k < 4; k++) for (let i = 0; i < 5 - k; i++) b.lathe(0.05 + k * 0.3, 0.97 + i * 0.05, -0.5, [[0, 0.06], [0.03, 0.11], [0.09, 0.135], [0.09, 0.12]], [0x3f6d78, cream, 0x8c3b26, 0x5f7f52][(k + i) % 4], STONE, 16)
  },
  flacons(b) {
    for (let i = 0; i < 9; i++) {
      const x = -1.05 + (i % 5) * 0.5 + (i > 4 ? 0.24 : 0), z = i > 4 ? -0.66 : -0.4, h = 0.2 + 0.12 * wild(i), c = [0xd6a23a, 0x5f7f52, 0xb0633c, 0x3f7f86][i % 4]
      b.lathe(x, 0.97, z, [[0, 0.07], [0.02, 0.1], [h * 0.6, 0.105], [h * 0.85, 0.04], [h, 0.035], [h + 0.02, 0.045]], c, STONE, 16)
      b.lathe(x, 0.97 + h, z, [[0, 0.03], [0.05, 0.026], [0.055, 0.005]], 0x9c7a4e, WOOD, 9)
    }
    b.lathe(1.05, 0.97, -0.52, [[0, 0.14], [0.02, 0.15], [0.03, 0.03], [0.26, 0.02]], brass, GOLD, 16)
    b.pipe([V(0.82, 1.24, -0.52), V(1.05, 1.26, -0.52), V(1.28, 1.24, -0.52)], 0.012, brass, GOLD, 6)
    for (const s of [-1, 1]) b.lathe(1.05 + s * 0.22, 1.06, -0.52, [[0, 0.02], [0.01, 0.07], [0.025, 0.08]], brass, GOLD, 14)
  },
}

// ---- A paper lantern on a stick, for those who follow somebody in the fog.
export function falot(b) {
  b.pipe([V(0, -0.35, 0.1), V(0, 0.1, 0), V(0, 0.42, -0.18), V(0, 0.38, -0.34)], 0.014, dark, WOOD, 6)
  b.lathe(0, 0.02, -0.34, arc(10, (t) => [0.3 * t, 0.05 + 0.09 * Math.sin(PI * (0.12 + 0.76 * t))]), 0xffb65c, LIGHT, 16)
  for (const y of [0.0, 0.31]) b.lathe(0, y, -0.34, [[0, 0.06], [0.025, 0.06]], 0x3a2420, WOOD, 12)
}
// The tool box of a man who knows where each thing goes.
export function caisse(b) {
  b.box(0, 0, 0, 0.24, 0.24, 0.46, 0x6d4326, 0.02, WOOD)
  for (const z of [-0.18, 0.18]) b.box(0, 0, z, 0.252, 0.252, 0.03, iron, 0.004, METAL)
  b.box(0, 0.135, 0, 0.25, 0.03, 0.48, tint(0x6d4326, 1.2), 0.008, WOOD)
  b.pipe(arc(8, (t) => V(0, 0.15 + 0.09 * Math.sin(t * PI), -0.13 + 0.26 * t)), 0.014, brass, GOLD, 7)
  b.box(-0.125, 0.06, 0, 0.012, 0.06, 0.05, brass, 0.004, GOLD)
}
// A purse with a hole at the bottom.
export function bourse(b) {
  b.ball(0, -0.06, 0, 0.075, 0.08, 0.06, 0x7a3b5a, CLOTH, 14, (p, a) => p.multiplyScalar(1 + 0.04 * Math.sin(a * 7)))
  b.lathe(0, 0.0, 0, [[0, 0.03], [0.03, 0.028], [0.07, 0.055]], 0x8a4666, CLOTH, 14)
  b.pipe([V(-0.03, 0.02, 0), V(0, 0.015, -0.034), V(0.03, 0.02, 0)], 0.008, brass, GOLD, 5)
}
