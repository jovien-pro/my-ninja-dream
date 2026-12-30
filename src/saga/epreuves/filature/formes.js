import { V, PI, TAU, tint, WOOD, CLOTH, METAL, LIGHT, STONE, GOLD } from '../../../geo.js'

// People, hats and props of the tail. Original designs, in metres, all facing
// -Z. FLAG is cloth that moves in the wind.
const SKIN = 22, FLAG = 25
const wild = (i) => { const s = Math.sin(i * 91.7 + 4.3) * 28411.37; return s - Math.floor(s) }
const dark = 0x4a3021, oak = 0x8a5a31, pale = 0xba8c55, straw = 0xd2ae67, brass = 0xb98742, iron = 0x474c55, cream = 0xf2e6cd
const arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i))
const sway = (a, k, n) => (p, t) => { p.x *= 1 + a * Math.sin(t * k + n); p.z *= 1 + a * Math.sin(t * k + n) }

// ---- One leg, for those whose legs are all one sees: under the paper tortoise
// and under the sedan chair.
export const figure = {
  leg(b) {
    b.pipe([V(0, 0, 0), V(0, -0.2, 0.004), V(0, -0.43, 0)], [0.07, 0.06, 0.042], 0x3c3f4a, CLOTH, 8)
    b.box(0, -0.468, -0.035, 0.078, 0.05, 0.2, 0xc09a68, 0.02, SKIN)
    b.box(0, -0.492, -0.035, 0.092, 0.022, 0.225, 0x4a3324, 0.006, WOOD)
    b.pipe([V(-0.036, -0.445, -0.02), V(0, -0.438, -0.075), V(0.036, -0.445, -0.02)], 0.011, 0x8c2f25, CLOTH, 5)
  },
}

// ---- Hats. y is the height of the brow.
export const hats = {
  paille(b, y = 0) {
    b.lathe(0, y, 0, [[0, 0.3], [0.012, 0.305], [0.06, 0.2], [0.11, 0.1], [0.15, 0.012]], (i, j) => tint(straw, 0.86 + 0.2 * wild(i + j * 7)), CLOTH, 28)
    for (const [r, h] of [[0.26, 0.036], [0.19, 0.072], [0.11, 0.112]]) b.place(0, y + h, 0, [PI / 2, 0, 0], (q) => q.ring(0, 0, 0, r, r, 0.006, tint(straw, 0.66), CLOTH, 28, 4))
  },
  // The Hat. Tall felt, a wide brim and one ridiculous feather.
  plume(b) {
    b.lathe(0, 0, 0, [[-0.012, 0.24, 0.27], [0, 0.262, 0.292], [0.012, 0.24, 0.27], [0.02, 0.135, 0.145]], 0x3f4f7a, CLOTH, 28, (p, a) => { p.y += 0.035 * Math.sin(a) ** 2 })
    b.lathe(0, 0.01, 0, [[0, 0.136, 0.146], [0.09, 0.127, 0.136], [0.17, 0.112, 0.12], [0.205, 0.07, 0.078], [0.21, 0.01, 0.01]], 0x4a5c8c, CLOTH, 22)
    b.lathe(0, 0.022, 0, [[0, 0.141, 0.151], [0.045, 0.138, 0.147]], 0xd6a23a, CLOTH, 22)
    const spine = arc(12, (t) => V(0.12 + 0.13 * t, 0.05 + 0.62 * t - 0.2 * t * t, 0.03 + 0.34 * t * t))
    b.pipe(spine, 0.008, cream, CLOTH, 5)
    for (let i = 1; i < 12; i++) for (const s of [-1, 1]) {
      const p = spine[i], w = 0.075 * Math.sin((i / 12) * PI) + 0.018
      b.face(p, V(p.x + s * w * 0.6, p.y + 0.05, p.z + s * w), V(p.x + s * w * 0.5, p.y + 0.095, p.z + s * w * 0.9), V(p.x, p.y + 0.05, p.z + 0.015), i % 3 ? 0xe2543c : 0xf0a04a, FLAG)
      b.face(V(p.x, p.y + 0.05, p.z + 0.015), V(p.x + s * w * 0.5, p.y + 0.095, p.z + s * w * 0.9), V(p.x + s * w * 0.6, p.y + 0.05, p.z + s * w), p, i % 3 ? 0xc94433 : 0xd98a3a, FLAG)
    }
  },
  // The investigator's: far too large, with two holes at the back.
  enquete(b) {
    b.lathe(0, -0.05, 0, [[0, 0.4], [0.014, 0.41], [0.03, 0.38], [0.05, 0.19]], 0xb8892c, CLOTH, 30, (p, a) => { p.y -= 0.05 * Math.cos(a * 2) })
    b.lathe(0, -0.01, 0, [[0, 0.185], [0.16, 0.18], [0.29, 0.15], [0.33, 0.06], [0.335, 0.01]], 0xc79a3a, CLOTH, 24)
    b.lathe(0, 0.03, 0, [[0, 0.192], [0.06, 0.19]], 0x3a2c22, CLOTH, 24)
    for (const s of [-1, 1]) b.place(s * 0.06, 0.15, 0.172, [PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[0, 0.034], [0.012, 0.03]], 0x17151a, CLOTH, 12))
  },
}
// Travelling cape: from the shoulders to the calves, all three alike.
export function cape(b, c = 0x7d8794) {
  b.lathe(0, 0.42, 0, [[0, 0.385, 0.33], [0.02, 0.395, 0.34], [0.3, 0.365, 0.29], [0.6, 0.335, 0.235], [0.82, 0.268, 0.192], [0.93, 0.165, 0.14], [0.99, 0.1, 0.1]], (i, j) => (j < 2 ? 0xd6a23a : tint(c, 0.93 + 0.12 * wild(i))), CLOTH, 28, (p, a, j) => { const k = 1 + (6 - j) * 0.011 * Math.sin(a * 9 + 1); p.x *= k; p.z *= k })
  b.lathe(0, 1.32, 0, [[0, 0.17, 0.155], [0.05, 0.135, 0.13], [0.1, 0.12, 0.118]], tint(c, 0.82), CLOTH, 20)
  b.ball(0, 1.3, -0.17, 0.03, 0.03, 0.018, brass, GOLD, 10)
}
export function moustache(b) {
  for (const s of [-1, 1]) b.pipe([V(0, 0, 0), V(s * 0.05, 0.012, -0.004), V(s * 0.1, -0.012, 0.012), V(s * 0.135, 0.028, 0.02)], [0.014, 0.018, 0.012, 0.004], 0x3a2418, CLOTH, 7)
}
export function notebook(b) {
  b.box(0, 0, 0, 0.3, 0.4, 0.05, 0x7a2f26, 0.012, CLOTH)
  b.box(0, 0, -0.005, 0.27, 0.37, 0.052, cream, 0.004, CLOTH)
  for (let i = 0; i < 7; i++) b.box(-0.02 + 0.03 * wild(i), 0.14 - i * 0.044, -0.033, 0.14 + 0.07 * wild(i + 3), 0.008, 0.004, 0x2b2730, 0, CLOTH)
  b.pipe([V(0.16, 0.12, 0), V(0.2, 0.3, -0.02)], 0.009, dark, WOOD, 6)
}

// ---- What the partner hides in. The others are in accessoires.js.
export const suits = {
  // A barrel with two eye slits. Its lid is worn as a hat, see lid.
  tonneau(b) {
    const r = (t) => 0.4 + 0.09 * Math.sin(PI * t)
    b.lathe(0, 0.06, 0, arc(8, (t) => [t * 1.12, r(t)]), (i) => tint(oak, 0.78 + 0.4 * wild(Math.floor(i / 3))), WOOD, 45, (p, a, j, i) => { if (i % 3 === 0) { p.x *= 0.975; p.z *= 0.975 } })
    for (const t of [0.08, 0.3, 0.72, 0.93]) b.lathe(0, 0.04 + t * 1.12, 0, [[0, r(t) + 0.004], [0.006, r(t) + 0.018], [0.05, r(t) + 0.018], [0.056, r(t) + 0.004]], iron, METAL, 32)
    b.place(0, 0.66, -0.488, [0, 0, 0], (q) => { q.box(0, 0, 0, 0.34, 0.24, 0.02, cream, 0.006, CLOTH); q.pipe([V(-0.1, -0.05, -0.014), V(-0.03, 0.06, -0.014), V(0.02, -0.05, -0.014)], 0.012, 0xb23a2e, CLOTH, 5); q.pipe([V(0.04, 0.05, -0.014), V(0.1, 0.05, -0.014), V(0.07, -0.05, -0.014)], 0.012, 0xb23a2e, CLOTH, 5) })
  },
  lid(b) {
    b.lathe(0, 0, 0, [[0, 0.37], [0.012, 0.385], [0.045, 0.385], [0.05, 0.36]], tint(oak, 0.9), WOOD, 28)
    for (let i = 0; i < 5; i++) b.box(-0.26 + i * 0.13, 0.055, 0, 0.12, 0.012, 2 * Math.sqrt(Math.max(0.01, 0.35 ** 2 - (Math.abs(-0.26 + i * 0.13) + 0.04) ** 2)), tint(oak, 0.85 + 0.3 * wild(i)), 0.003, WOOD)
    b.pipe([V(-0.07, 0.06, 0), V(0, 0.11, 0), V(0.07, 0.06, 0)], 0.014, iron, METAL, 6)
  },
}

// ---- Stalls. Origin at the back wall, customers at -Z.
function awning(b, w, c, stripe) {
  const n = 10
  for (const s of [-1, 1]) {
    b.lathe(s * w * 0.48, 0, -1.02, [[0, 0.05], [1.95, 0.04]], dark, WOOD, 9)
    b.lathe(s * w * 0.48, 0, 0.32, [[0, 0.05], [2.45, 0.04]], dark, WOOD, 9)
    b.pipe([V(s * w * 0.48, 1.93, -1.02), V(s * w * 0.48, 2.43, 0.32)], 0.035, dark, WOOD, 7)
  }
  for (let i = 0; i < n; i++) {
    const x0 = -w * 0.54 + (i * w * 1.08) / n, x1 = x0 + (w * 1.08) / n, col = i % 2 ? stripe : c
    const rows = [[2.5, 0.4], [2.28, -0.1], [2.1, -0.66], [1.98, -1.2], [1.74, -1.24]]
    for (let j = 0; j < 4; j++) {
      const [y0, z0] = rows[j], [y1, z1] = rows[j + 1], cut = j === 3 ? 0.07 : 0
      const q = [V(x0, y0, z0), V(x1, y0, z0), V(x1 - cut, y1, z1), V(x0 + cut, y1, z1)]
      b.face(q[0], q[1], q[2], q[3], col, j === 3 ? FLAG : CLOTH)
      b.face(q[3], q[2], q[1], q[0], tint(col, 0.7), j === 3 ? FLAG : CLOTH)
    }
  }
}
function counter(b, w, c = oak) {
  for (let i = 0; i < 5; i++) b.box(0, 0.12 + i * 0.17, -0.86, w * 0.94, 0.155, 0.05, tint(c, 0.82 + 0.3 * wild(i + w)), 0.012, WOOD)
  for (let i = 0; i < 4; i++) b.box(0, 0.94, -0.78 + i * 0.17, w, 0.05, 0.16, tint(pale, 0.86 + 0.26 * wild(i + 9)), 0.01, WOOD)
  for (const s of [-1, 1]) b.box(s * w * 0.46, 0.46, -0.5, 0.08, 0.92, 0.7, dark, 0.015, WOOD)
}
export const stalls = {
  // The griddle, the pile nobody buys, and a sign as large as his hopes. Another
  // story sells something else: `goods` draws it instead, under its own cloth.
  galettes(b, goods = null, [cloth, stripe] = [0xe0a63c, 0x8c3b26]) {
    awning(b, 2.8, cloth, stripe)
    counter(b, 2.7)
    if (goods) {
      goods(b)
      b.box(0, 2.78, 0.1, 1.7, 0.5, 0.07, tint(stripe, 0.7), 0.03, WOOD)
      for (let i = 0; i < 3; i++) b.box(-0.45 + i * 0.45, 2.78, 0.058, 0.26, 0.05 + 0.2 * wild(i + cloth), 0.012, cream, 0.004, CLOTH)
      return
    }
    b.lathe(-0.72, 0.97, -0.5, [[0, 0.34], [0.05, 0.36], [0.06, 0.32]], iron, METAL, 26)
    for (let i = 0; i < 5; i++) b.lathe(-0.72 + 0.19 * Math.cos(i * 1.26), 1.03, -0.5 + 0.19 * Math.sin(i * 1.26), [[0, 0.07], [0.02, 0.078], [0.03, 0.05]], tint(0xc98b3d, 0.85 + 0.3 * wild(i)), CLOTH, 12)
    for (let k = 0; k < 3; k++) for (let i = 0; i < 7 - k; i++) b.lathe(0.2 + k * 0.33, 0.97 + i * 0.045, -0.48 + 0.03 * wild(i + k), [[0, 0.13], [0.018, 0.14], [0.036, 0.13], [0.04, 0.09]], tint(0xbd7f36, 0.8 + 0.35 * wild(i * 3 + k)), CLOTH, 16)
    b.box(0, 2.78, 0.1, 2, 0.6, 0.07, 0x5a2a1e, 0.03, WOOD)
    b.place(0, 2.78, 0.05, [PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[0, 0.25], [0.03, 0.26], [0.05, 0.2]], 0xd6963f, GOLD, 24))
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.pipe([V(s * (0.42 + i * 0.13), 2.95 - 0.08 * wild(i), 0.058), V(s * (0.45 + i * 0.13), 2.62 + 0.09 * wild(i + 2), 0.058)], 0.018, cream, CLOTH, 5)
    b.box(1.05, 1.1, -0.76, 0.3, 0.2, 0.02, cream, 0.004, CLOTH)
    b.box(1.05, 1.1, -0.774, 0.2, 0.02, 0.01, 0x8c2f25, 0, CLOTH)
  },
  // Towers of hats, a mirror, and the folding screen beside it.
  chapeaux(b) {
    awning(b, 3, 0x6b4a7d, 0xd9c7e0)
    counter(b, 2.9, 0x6d4326)
    for (const [x, n, c] of [[-1, 6, 0x3f4f7a], [-0.45, 4, 0x8c3b3b], [0.1, 7, straw], [0.65, 3, 0x4a6b52]]) for (let i = 0; i < n; i++) {
      b.lathe(x, 0.98 + i * 0.075, -0.5, [[0, 0.21], [0.012, 0.22], [0.02, 0.12], [0.1, 0.1], [0.13, 0.05]], tint(c, 0.82 + 0.3 * wild(i + x)), CLOTH, 20)
      b.lathe(x, 1 + i * 0.075, -0.5, [[0, 0.123], [0.02, 0.12]], brass, CLOTH, 18)
    }
    b.lathe(1.18, 0.97, -0.5, [[0, 0.12], [0.03, 0.12], [0.05, 0.02], [0.3, 0.02]], brass, GOLD, 16)
    b.place(1.18, 1.46, -0.5, [PI / 2 + 0.2, 0, 0], (q) => q.lathe(0, 0, 0, [[0, 0.2], [0.02, 0.2]], 0xb7c8d4, GOLD, 24))
    for (let i = 0; i < 6; i++) b.pipe([V(-1.3 + i * 0.52, 2.3, -0.4), V(-1.3 + i * 0.52, 2.02 - 0.1 * wild(i), -0.4)], 0.008, 0xc9b27c, CLOTH, 4)
  },
  fruits(b, seed = 1) {
    awning(b, 2.4, 0x4f7d5a, cream)
    counter(b, 2.3)
    const goods = [0xd6563a, 0xe0a63c, 0x86a34a, 0x7c4460, 0xe8cf9a]
    for (let i = 0; i < 4; i++) {
      const x = -0.84 + i * 0.56, c = goods[(i + seed) % goods.length]
      b.lathe(x, 0.97, -0.52, [[0, 0.2], [0.09, 0.25], [0.12, 0.26], [0.12, 0.23]], tint(straw, 0.8), CLOTH, 18)
      for (let k = 0; k < 9; k++) { const a = k * 2.4, r = 0.17 * Math.sqrt(k / 9); b.ball(x + r * Math.cos(a), 1.12 + 0.05 * (1 - r * 5), -0.52 + r * Math.sin(a), 0.062, 0.058, 0.062, tint(c, 0.82 + 0.34 * wild(k + i)), CLOTH, 9) }
    }
  },
  tissus(b, seed = 1) {
    awning(b, 2.6, 0xb8523c, 0xe8cf9a)
    counter(b, 2.4, 0x7a4d2a)
    const dyes = [0x3f6d78, 0xb8523c, 0xd6a23a, 0x6a5a8c, 0x5f7146]
    for (let i = 0; i < 12; i++) { const x = -0.95 + (i % 6) * 0.38, y = 1.05 + Math.floor(i / 6) * 0.15; b.pipe([V(x, y, -0.75), V(x, y, -0.25)], 0.074, tint(dyes[(i + seed) % 5], 0.85 + 0.3 * wild(i)), CLOTH, 12) }
    for (let i = 0; i < 4; i++) { const x = -0.96 + i * 0.64, c = dyes[(i * 2 + seed) % 5]; b.face(V(x - 0.24, 2.2, 0.2), V(x + 0.24, 2.2, 0.2), V(x + 0.24, 1.3, 0.2), V(x - 0.24, 1.3, 0.2), c, FLAG); b.face(V(x - 0.24, 1.3, 0.2), V(x + 0.24, 1.3, 0.2), V(x + 0.24, 2.2, 0.2), V(x - 0.24, 2.2, 0.2), c, FLAG) }
  },
}
// Four painted panels, high enough to change behind.
export function screen(b, c = 0xe8dcc0) {
  for (let i = 0; i < 4; i++) {
    const a = i % 2 ? 0.42 : -0.42, x = -1.14 + i * 0.76
    b.place(x, 0, 0, [0, a, 0], (q) => {
      q.box(0, 1, 0, 0.78, 1.86, 0.03, c, 0, CLOTH)
      for (const s of [-1, 1]) { q.box(s * 0.39, 1, 0, 0.05, 2, 0.055, 0x3a2420, 0.012, WOOD); q.box(0, 1 + s * 0.97, 0, 0.8, 0.06, 0.055, 0x3a2420, 0.012, WOOD) }
      for (const s of [-1, 1]) {
        q.pipe(arc(6, (t) => V(-0.3 + 0.55 * t, 0.35 + i * 0.05 + 0.5 * t * t + 0.1 * Math.sin(t * 9), s * 0.022)), [0.02, 0.018, 0.016, 0.014, 0.012, 0.01, 0.006], 0x54493c, CLOTH, 5)
        for (let k = 0; k < 6; k++) q.ball(-0.2 + 0.08 * k, 0.75 + 0.09 * k + 0.1 * wild(k + i), s * 0.022, 0.05, 0.034, 0.006, k % 2 ? 0xc9503c : 0x7e9a5a, CLOTH, 8)
      }
    })
  }
}
export function table(b) {
  b.box(0, 0.42, 0, 1.3, 0.07, 0.8, 0x5a2a1e, 0.02, WOOD)
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.pipe([V(x * 0.55, 0, z * 0.32), V(x * 0.5, 0.4, z * 0.28)], 0.035, 0x3a1d16, WOOD, 7)
  b.lathe(0.3, 0.46, 0.05, [[0, 0.08], [0.06, 0.12], [0.13, 0.1], [0.16, 0.04], [0.19, 0.02]], 0x4f6b5e, STONE, 16)
  b.pipe([V(0.4, 0.52, 0.05), V(0.48, 0.55, 0.05), V(0.52, 0.61, 0.05)], [0.022, 0.018, 0.012], 0x4f6b5e, STONE, 7)
  for (const [x, z] of [[-0.05, -0.2], [-0.3, 0.16]]) b.lathe(x, 0.46, z, [[0, 0.03], [0.05, 0.05], [0.055, 0.042]], cream, STONE, 12)
  b.lathe(-0.42, 0.46, -0.15, [[0, 0.09], [0.02, 0.1], [0.22, 0.09], [0.26, 0.05]], 0xffc070, LIGHT, 12)
}

// ---- Melons, sparrows, crumbs
export function melon(b) {
  b.ball(0, 0, 0, 0.21, 0.2, 0.21, 0x6f9a48, CLOTH, 16, (p, a) => { const k = 1 + 0.035 * Math.cos(a * 8); p.x *= k; p.z *= k })
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * TAU) / 8; b.pipe(arc(6, (t) => { const u = (t - 0.5) * PI * 0.94; return V(0.207 * Math.cos(u) * Math.sin(a), 0.202 * Math.sin(u), 0.207 * Math.cos(u) * Math.cos(a)) }), 0.013, 0xcfd9a0, CLOTH, 4) }
  b.pipe([V(0, 0.19, 0), V(0.02, 0.25, 0.01), V(0.06, 0.27, 0.02)], 0.013, 0x54632f, WOOD, 5)
}
export function sparrow(b) {
  b.ball(0, 0.085, 0, 0.045, 0.045, 0.062, 0x8a6444, CLOTH, 9)
  b.ball(0, 0.072, -0.01, 0.036, 0.034, 0.052, 0xd9c6a8, CLOTH, 8)
  b.ball(0, 0.138, -0.045, 0.031, 0.031, 0.034, 0x6d4a32, CLOTH, 9)
  b.pipe([V(0, 0.135, -0.074), V(0, 0.131, -0.1)], [0.01, 0.001], 0x3a3230, STONE, 5)
  for (const s of [-1, 1]) { b.ball(s * 0.022, 0.146, -0.062, 0.006, 0.006, 0.006, 0x101014, STONE, 5); b.face(V(s * 0.04, 0.1, -0.03), V(s * 0.055, 0.085, 0.05), V(s * 0.03, 0.075, 0.07), null, 0x5d412c, CLOTH); b.pipe([V(s * 0.016, 0.045, 0), V(s * 0.018, 0, -0.01)], 0.004, 0x7a5236, STONE, 4) }
  b.face(V(-0.018, 0.09, 0.055), V(0.018, 0.09, 0.055), V(0.024, 0.1, 0.13), V(-0.024, 0.1, 0.13), 0x4f3727, CLOTH)
  b.face(V(-0.024, 0.1, 0.13), V(0.024, 0.1, 0.13), V(0.018, 0.09, 0.055), V(-0.018, 0.09, 0.055), 0x4f3727, CLOTH)
}
export const crumb = (b) => { for (let i = 0; i < 5; i++) b.ball(0.09 * (wild(i) - 0.5) * 2, 0.018, 0.09 * (wild(i + 5) - 0.5) * 2, 0.03 + 0.02 * wild(i + 8), 0.018, 0.026, 0xffffff, CLOTH, 6) }
export const footprint = (b) => { b.box(0, 0.012, 0, 0.11, 0.012, 0.27, 0xffffff, 0.004, CLOTH) }
export const pebble = (b) => b.ball(0, 0, 0, 0.075, 0.055, 0.065, 0xd8d2c4, STONE, 9, (p, a, j) => p.multiplyScalar(1 + 0.12 * Math.sin(a * 3 + j)))
export function note(b) {
  b.ball(-0.05, 0, 0, 0.055, 0.042, 0.03, 0xfff2c8, LIGHT, 8)
  b.pipe([V(0, 0.01, 0), V(0, 0.26, 0), V(0.09, 0.2, 0)], [0.012, 0.012, 0.008], 0xfff2c8, LIGHT, 5)
}

// ---- The giant paper tortoise, six metres long, carried by twelve people.
export const tortue = {
  shell(b) {
    const rows = arc(9, (t) => { const u = t * PI * 0.5; return [1.75 * Math.sin(u), 1.95 * Math.cos(u) + 0.02, 2.75 * Math.cos(u) + 0.02] })
    b.lathe(0, 1.15, 0, rows, (i, j) => { const ring = j % 3 === 0, seam = i % 6 === 0; return ring || seam ? 0xffc86a : [0x3f8a6d, 0x5aa67c, 0x2f7461][(Math.floor(i / 6) + Math.floor(j / 3)) % 3] }, CLOTH, 48, null)
    b.lathe(0, 1.02, 0, [[0, 2.02, 2.82], [0.06, 2.1, 2.92], [0.18, 2.06, 2.88], [0.22, 1.95, 2.75]], 0xe0a63c, CLOTH, 48)
    for (let i = 0; i < 32; i++) { const a = (i * TAU) / 32, x = 2.06 * Math.sin(a), z = 2.88 * Math.cos(a); b.face(V(x * 0.98, 1.06, z * 0.98), V(2.06 * Math.sin(a + 0.17), 1.06, 2.88 * Math.cos(a + 0.17)), V(2.04 * Math.sin(a + 0.09), 0.72, 2.86 * Math.cos(a + 0.09)), null, i % 2 ? 0xd6493a : cream, FLAG); b.face(V(2.04 * Math.sin(a + 0.09), 0.72, 2.86 * Math.cos(a + 0.09)), V(2.06 * Math.sin(a + 0.17), 1.06, 2.88 * Math.cos(a + 0.17)), V(x * 0.98, 1.06, z * 0.98), null, i % 2 ? 0xd6493a : cream, FLAG) }
    for (const [j, r] of [[0.32, 5], [0.72, 4]]) for (let i = 0; i < r * 2; i++) {
      const u = (1 - j) * PI * 0.5, a = (i * TAU) / (r * 2)
      b.ball(1.98 * Math.cos(u) * Math.sin(a), 1.17 + 1.77 * Math.sin(u), 2.78 * Math.cos(u) * Math.cos(a), 0.13, 0.13, 0.13, 0xffd27a, LIGHT, 9)
    }
    for (const s of [-1, 1]) b.pipe([V(s * 1.2, 1.2, -2.9), V(s * 1.2, 1.16, 0), V(s * 1.2, 1.2, 2.9)], 0.05, dark, WOOD, 7)
  },
  // Two kind eyes that do not look the same way.
  head(b) {
    b.pipe([V(0, -0.2, 1), V(0, 0.05, 0.5), V(0, 0.2, 0)], [0.34, 0.3, 0.36], 0x5aa67c, CLOTH, 16)
    b.ball(0, 0.32, -0.34, 0.52, 0.46, 0.62, 0x63b087, CLOTH, 22)
    b.lathe(0, 0.02, -0.42, [[0, 0.3, 0.42], [0.1, 0.44, 0.56], [0.14, 0.42, 0.52]], 0xe8dcc0, CLOTH, 22)
    for (const s of [-1, 1]) {
      b.ball(s * 0.33, 0.58, -0.58, 0.19, 0.2, 0.17, cream, CLOTH, 14)
      b.ball(s * 0.36 + 0.05, 0.6 + s * 0.05, -0.73, 0.075, 0.085, 0.05, 0x17151a, STONE, 10)
      b.pipe([V(s * 0.16, 0.8, -0.6), V(s * 0.34, 0.86, -0.62), V(s * 0.5, 0.76, -0.55)], 0.03, 0x2f7461, CLOTH, 6)
      b.ball(s * 0.12, 0.3, -0.96, 0.03, 0.022, 0.02, 0x2a3a30, STONE, 6)
    }
    b.pipe(arc(8, (t) => V(-0.36 + 0.72 * t, 0.12 - 0.1 * Math.sin(t * PI), -0.86 - 0.08 * Math.sin(t * PI))), 0.024, 0xb23a2e, CLOTH, 6)
  },
  flipper(b) {
    b.ball(0, 0, 0, 0.62, 0.11, 0.34, 0x5aa67c, CLOTH, 16, (p) => { p.z += p.x * p.x * 0.5 })
    for (let i = 0; i < 5; i++) b.ball(-0.35 + i * 0.17, 0.09, 0.04, 0.06, 0.03, 0.05, 0xffc86a, CLOTH, 7)
  },
  drum(b) {
    b.place(0, 0, 0, [0, 0, PI / 2], (q) => {
      q.lathe(0, -0.24, 0, [[0, 0.26], [0.1, 0.31], [0.24, 0.33], [0.38, 0.31], [0.48, 0.26]], 0x8c2f25, WOOD, 22)
      for (const y of [-0.25, 0.23]) q.lathe(0, y, 0, [[0, 0.27], [0.02, 0.27]], cream, CLOTH, 22)
      for (let i = 0; i < 14; i++) for (const y of [-0.2, 0.2]) q.ball(0.29 * Math.sin((i * TAU) / 14), y, 0.29 * Math.cos((i * TAU) / 14), 0.02, 0.02, 0.02, brass, GOLD, 5)
    })
  },
  lampion(b) {
    b.lathe(0, 0, 0, [[0, 0.03], [2.5, 0.024]], dark, WOOD, 7)
    b.pipe([V(0, 2.45, 0), V(0, 2.62, -0.2), V(0, 2.5, -0.36)], 0.014, dark, WOOD, 5)
    b.lathe(0, 2.02, -0.36, arc(12, (t) => [0.42 * t, 0.07 + 0.13 * Math.sin(PI * (0.1 + 0.8 * t))]), 0xffb65c, LIGHT, 16)
    for (const y of [2, 2.43]) b.lathe(0, y, -0.36, [[0, 0.085], [0.03, 0.085]], 0x3a2420, WOOD, 14)
  },
}

// ---- Sedan chair. No floor: nobody ever checks.
export const chaise = {
  box(b, c = 0x7a2f26) {
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(x * 0.5, 1.12, z * 0.62, 0.07, 1.3, 0.07, 0x3a1d16, 0.014, WOOD)
    for (const s of [-1, 1]) {
      b.box(0, 0.68, s * 0.62, 1, 0.42, 0.045, c, 0.01, WOOD)
      b.box(0, 1.68, s * 0.62, 1, 0.16, 0.045, c, 0.01, WOOD)
      b.box(s * 0.5, 0.6, 0, 0.045, 0.26, 1.2, c, 0.01, WOOD)
      b.pipe([V(s * 0.5, 1.02, -2.35), V(s * 0.5, 1, 0), V(s * 0.5, 1.02, 2.35)], 0.045, 0x2b1a16, WOOD, 9)
      for (const z of [-2.35, 2.35]) b.ball(s * 0.5, 1.02, z, 0.06, 0.06, 0.06, brass, GOLD, 9)
      for (let i = 0; i < 5; i++) b.box(-0.36 + i * 0.18, 1.2, s * 0.62, 0.025, 0.66, 0.03, 0x3a1d16, 0, WOOD)
    }
    // A roof that turns up at the corners, and a brass pear on top.
    const roof = arc(6, (t) => Array.from({ length: 24 }, (_, i) => { const a = (i * TAU) / 24, k = 1 - t, sq = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) ** 0.8; return V(0.68 * k * Math.sin(a) * sq, 1.78 + 0.4 * t ** 0.7 + 0.1 * k * (sq - 1) * 2, 0.82 * k * Math.cos(a) * sq) }))
    b.skin(roof, (i) => tint(0x343842, 0.85 + 0.3 * wild(i)), CLOTH, true)
    b.lathe(0, 2.16, 0, [[0, 0.05], [0.05, 0.09], [0.13, 0.05], [0.2, 0.01]], brass, GOLD, 14)
  },
  curtain(b, c = 0xd6a23a) {
    const row = (y, k) => arc(14, (t) => V(0.525 + 0.028 * k * Math.sin(t * 22), y, -0.56 + 1.12 * t))
    for (const [i, s] of [-1, 1].entries()) {
      const rows = [row(1.62, 0.5), row(1.3, 1), row(0.95, 1.2), row(0.66, 1.5)].map((r) => r.map((p) => V(p.x * s, p.y, p.z)))
      b.skin(i ? rows : rows.map((r) => [...r].reverse()), c, CLOTH, true, false)
      b.skin(i ? rows.map((r) => [...r].reverse()) : rows, tint(c, 0.7), CLOTH, true, false)
    }
  },
}
// Madame, who belongs to the hat maker and answers to nobody.
export function goat(b) {
  const wool = 0xe9e2d2
  b.ball(0, 0.62, 0.05, 0.21, 0.22, 0.4, wool, CLOTH, 20, (p, a, j) => p.multiplyScalar(1 + 0.03 * Math.sin(a * 9 + j * 2)))
  b.pipe([V(0, 0.72, -0.28), V(0, 0.92, -0.42), V(0, 1.02, -0.5)], [0.14, 0.1, 0.09], wool, CLOTH, 12)
  b.ball(0, 1.05, -0.6, 0.085, 0.09, 0.17, wool, CLOTH, 14)
  b.ball(0, 1.01, -0.74, 0.055, 0.05, 0.05, 0xc9a48c, SKIN, 10)
  b.pipe([V(0, 0.98, -0.66), V(0, 0.84, -0.7), V(0.01, 0.74, -0.68)], [0.035, 0.028, 0.004], 0xd6cbb4, CLOTH, 7)
  for (const s of [-1, 1]) {
    b.pipe([V(s * 0.045, 1.12, -0.52), V(s * 0.07, 1.26, -0.46), V(s * 0.1, 1.34, -0.34), V(s * 0.12, 1.34, -0.24)], [0.026, 0.022, 0.015, 0.004], 0x5b5048, WOOD, 8)
    b.pipe([V(s * 0.07, 1.08, -0.54), V(s * 0.17, 1.06, -0.52), V(s * 0.21, 1, -0.53)], [0.02, 0.032, 0.006], tint(wool, 0.9), CLOTH, 7)
    b.ball(s * 0.074, 1.075, -0.65, 0.016, 0.018, 0.02, 0xd9b23c, GOLD, 8)
    b.box(s * 0.086, 1.075, -0.655, 0.006, 0.008, 0.024, 0x141216, 0, STONE)
    for (const z of [-0.22, 0.3]) { b.pipe([V(s * 0.11, 0.55, z), V(s * 0.115, 0.3, z + 0.02), V(s * 0.115, 0.05, z)], [0.06, 0.034, 0.028], tint(wool, 0.93), CLOTH, 8); b.box(s * 0.115, 0.03, z - 0.01, 0.06, 0.06, 0.08, 0x3a322e, 0.012, STONE) }
  }
  b.pipe([V(0, 0.75, 0.42), V(0, 0.86, 0.52), V(0, 0.82, 0.58)], [0.04, 0.034, 0.008], wool, CLOTH, 7)
  // What is left of a headband.
  b.pipe([V(-0.06, 0.985, -0.77), V(-0.14, 0.9, -0.78), V(-0.12, 0.76, -0.76)], [0.022, 0.024, 0.01], 0x2f4a86, CLOTH, 5)
  b.lathe(0, 0.8, -0.35, [[0, 0.125], [0.03, 0.125]], 0xb23a2e, CLOTH, 14)
  b.ball(0, 0.79, -0.485, 0.03, 0.035, 0.03, brass, GOLD, 9)
}

// ---- Weather
// Oiled paper on twelve ribs. The origin is the hand that holds it, the pole
// leans back so that the paper covers the head.
export function umbrella(b, c = 0xf0e6d2) {
  b.place(0, 0, 0, [0.22, 0, 0], (q) => {
    q.pipe([V(0, -0.16, 0), V(0, 0.98, 0)], 0.012, dark, WOOD, 7)
    q.lathe(0, 0.68, 0, [[0, 0.64], [0.012, 0.645], [0.1, 0.46], [0.18, 0.23], [0.22, 0.03]], (i) => tint(c, i % 2 ? 1 : 0.88), CLOTH, 24, (p, a) => { p.y -= 0.022 * Math.abs(Math.cos(a * 6)) })
    q.lathe(0, 0.67, 0, [[0.21, 0.03], [0.17, 0.225], [0.09, 0.455], [0, 0.635]], tint(c, 0.62), CLOTH, 24)
    for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12, x = Math.sin(a), z = Math.cos(a); q.pipe([V(0.02 * x, 0.88, 0.02 * z), V(0.24 * x, 0.84, 0.24 * z), V(0.62 * x, 0.685, 0.62 * z)], 0.005, pale, WOOD, 4) }
    q.lathe(0, 0.6, 0, [[0, 0.02], [0.05, 0.026], [0.09, 0.02]], brass, GOLD, 10)
  })
}
export function leafHeap(b) {
  b.lathe(0, 0, 0, [[0, 1.35], [0.1, 1.2], [0.24, 0.8], [0.34, 0.35], [0.37, 0.02]], (i, j) => [0xb5642c, 0xc98a35, 0x9a4527, 0xd6a23a][Math.floor(wild(i * 5 + j) * 4)], CLOTH, 28, (p, a, j) => { const k = 1 + 0.14 * Math.sin(a * 5 + j * 2); p.x *= k; p.z *= k })
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 1.45 * Math.sqrt(wild(i)), y = 0.36 * (1 - r / 1.5) + 0.04, c = V(r * Math.cos(a), y, r * Math.sin(a)), s = 0.1; b.face(V(c.x - s, y, c.z), V(c.x, y + 0.05 * wild(i), c.z - s), V(c.x + s, y + 0.03, c.z), V(c.x, y, c.z + s * 1.4), [0xc4702f, 0xdba245, 0xa8472a][i % 3], CLOTH) }
}
export function rubble(b) {
  for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 1.25 * Math.sqrt(i / 15), s = 0.62 * (1 - r / 2.1) + 0.12 * wild(i); b.ball(r * Math.cos(a), s * 0.62, r * Math.sin(a), s, s * 0.85, s * 0.9, tint(0x857b70, 0.78 + 0.36 * wild(i + 2)), STONE, 9, (p, t, j) => p.multiplyScalar(1 + 0.16 * Math.sin(t * 3 + j * 2 + i))) }
  for (let i = 0; i < 3; i++) b.pipe([V(-0.9 + i * 0.8, 0.1, 0.7 - i * 0.3), V(-0.5 + i * 0.7, 1.25 + 0.3 * wild(i), -0.3 + i * 0.2)], 0.09, tint(dark, 1 + 0.3 * wild(i)), WOOD, 7)
}
// Exclamation mark over a head: the warning that must never be missed.
export function alarm(b) {
  b.lathe(0, 0.16, 0, [[0, 0.03], [0.05, 0.055], [0.34, 0.095], [0.4, 0.07], [0.42, 0.01]], 0xffffff, LIGHT, 10)
  b.ball(0, 0.05, 0, 0.055, 0.055, 0.055, 0xffffff, LIGHT, 10)
}
