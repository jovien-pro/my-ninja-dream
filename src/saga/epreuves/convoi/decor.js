import * as T from 'three'
import { V, PI, TAU, tint, WOOD, CLOTH, METAL, LIGHT, STONE, GOLD, LEAF, SOIL } from '../../../geo.js'
import { build, shapes, troop } from '../action/props.js'
import { lens, crowding, between } from '../action/lentille.js'

// Everything the convoy meets, modelled here. Feet at y = 0, facing local -Z,
// metres. Small repeatable irregularities keep wood and cloth from looking cast.
export const wild = (i) => { const s = Math.sin(i * 91.7 + 4.3) * 24634.63; return s - Math.floor(s) }
const oak = 0x8a5a31, dark = 0x4f3220, pale = 0xb98a55, iron = 0x474c55, hemp = 0xc9b27c, red = 0xb23a2e, blue = 0x2f6f9f, cream = 0xf0e2bf, brass = 0xb98742, straw = 0xd8b45c
export const arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i))
export const rope = (b, a, c, sag = 0.1, r = 0.018, color = hemp) => b.pipe(arc(8, (t) => a.clone().lerp(c, t).add(V(0, -sag * 4 * t * (1 - t), 0))), r, color, CLOTH, 5)
// Cloth seen from both sides, from a grid of points.
export function cloth(b, grid, color) {
  b.skin(grid, color, CLOTH, true, false)
  b.skin(grid.map((row) => [...row].reverse()), typeof color === 'function' ? (i, j) => color(grid[0].length - 1 - i, j) : color, CLOTH, true, false)
}
// A tied, half-full sack lying or standing.
export function sack(b, x, y, z, r, h, c, i = 0) {
  b.lathe(x, y, z, [[0, r * 0.8], [h * 0.1, r * 1.04], [h * 0.45, r * 1.08], [h * 0.72, r * 0.8], [h * 0.85, r * 0.27], [h * 0.9, r * 0.22], [h, r * 0.44]], (k) => tint(c, 0.9 + 0.18 * wild(k + i)), CLOTH, 16, (p, a, j) => {
    const g = 1 + (j > 2 ? 0.09 : 0.03) * Math.sin(a * 5 + i)
    p.x *= g
    p.z *= g
  })
  b.place(x, y + h * 0.87, z, [PI / 2, 0, 0], (q) => q.ring(0, 0, 0, r * 0.26, r * 0.26, 0.02, hemp, CLOTH, 14, 5))
}

export const draw = {
  // Relay crate: the shared crate, with the double stripe of the couriers.
  crate(b) {
    shapes.crate(b, 0xa0713f)
    for (const s of [-1, 1]) for (const x of [-0.13, 0.05]) {
      b.box(x + 0.04, 0.45, s * 0.449, 0.075, 0.74, 0.012, red, 0, CLOTH)
      b.box(s * 0.449, 0.45, x + 0.04, 0.012, 0.74, 0.075, red, 0, CLOTH)
    }
  },
  // The seventh: darker, air holes, a brass plate, and a lid of its own.
  seventh(b) {
    b.box(0, 0.41, 0, 0.84, 0.78, 0.84, 0x2a1c13, 0, WOOD)
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
      const y = 0.1 + i * 0.158
      b.box(0, y, s * 0.44, 0.88, 0.143, 0.045, tint(0x6b3f2a, 0.86 + 0.26 * wild(i + s)), 0.012, WOOD)
      b.box(s * 0.44, y, 0, 0.045, 0.143, 0.88, tint(0x6b3f2a, 0.86 + 0.26 * wild(i + s * 4)), 0.012, WOOD)
    }
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(x * 0.45, 0.42, z * 0.45, 0.1, 0.84, 0.1, dark, 0.018, WOOD)
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.place(-0.2 + (i % 3) * 0.2, 0.62 - Math.floor(i / 3) * 0.13, s * 0.466, [PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[-0.004, 0.034], [0.004, 0.034]], 0x120b07, WOOD, 12))
    for (const s of [-1, 1]) b.place(0, 0.27, s * 0.47, s < 0 ? PI : 0, (q) => {
      q.box(0, 0, 0, 0.34, 0.24, 0.012, brass, 0.004, GOLD)
      q.pipe([V(-0.055, 0.075, 0.012), V(0.06, 0.075, 0.012), V(-0.01, -0.08, 0.012)], 0.013, 0x2a1c13, METAL, 6, false)
    })
  },
  lid(b) {
    for (let i = 0; i < 5; i++) b.box(-0.36 + i * 0.18, 0.025, -0.45, 0.17, 0.05, 0.94, tint(0x7a4a31, 0.86 + 0.26 * wild(i + 30)), 0.014, WOOD)
    for (const z of [-0.78, -0.12]) b.box(0, 0.065, z, 0.9, 0.04, 0.11, dark, 0.012, WOOD)
    b.place(0, 0.09, -0.45, [PI / 2, 0, 0], (q) => q.ring(0, 0, 0, 0.07, 0.045, 0.012, iron, METAL, 16, 6))
  },
  // Goose: full breast, folded wings, long neck. The beak tells its opinion.
  goose(b) {
    const white = 0xf1eee4, grey = 0xb9b6ad, beak = 0xe08a2c
    b.lathe(0, 0, 0, [[0.17, 0.02], [0.2, 0.12, 0.2], [0.28, 0.19, 0.31], [0.4, 0.21, 0.36, 0, 0.01], [0.5, 0.17, 0.31, 0, 0.03], [0.57, 0.09, 0.19, 0, 0.06], [0.6, 0.015, 0.05, 0, 0.09]], white, LEAF, 18)
    for (const s of [-1, 1]) {
      b.ball(s * 0.185, 0.42, 0.07, 0.055, 0.13, 0.29, grey, LEAF, 12)
      for (let i = 0; i < 3; i++) b.pipe([V(s * 0.21, 0.44 - i * 0.05, 0.06), V(s * 0.2, 0.42 - i * 0.05, 0.28), V(s * 0.14, 0.45 - i * 0.045, 0.43)], [0.03, 0.026, 0.006], i ? grey : 0x8f8c84, LEAF, 5)
      b.pipe([V(s * 0.09, 0.24, 0.02), V(s * 0.095, 0.1, 0.05), V(s * 0.095, 0.03, 0)], [0.03, 0.02, 0.018], beak, LEAF, 6)
      for (const a of [-0.45, 0, 0.45]) b.pipe([V(s * 0.095, 0.02, 0.02), V(s * 0.095 + 0.1 * Math.sin(a), 0.014, -0.11)], [0.018, 0.011], beak, LEAF, 5)
      b.ball(s * 0.052, 1.01, -0.33, 0.013, 0.015, 0.015, 0x111111, METAL, 7)
    }
    b.pipe([V(0, 0.45, 0.32), V(0, 0.52, 0.45), V(0, 0.55, 0.53)], [0.09, 0.05, 0.01], white, LEAF, 8)
    b.pipe([V(0, 0.44, -0.24), V(0, 0.58, -0.33), V(0, 0.74, -0.3), V(0, 0.9, -0.27), V(0, 0.99, -0.29)], [0.115, 0.082, 0.056, 0.052, 0.06], white, LEAF, 12)
    b.ball(0, 0.995, -0.32, 0.066, 0.064, 0.085, white, LEAF, 12)
    b.pipe([V(0, 0.985, -0.38), V(0, 0.965, -0.46), V(0, 0.95, -0.51)], [0.036, 0.026, 0.012], beak, LEAF, 8)
  },
  // Same bird, promoted: red scarf, brass whistle.
  general(b) {
    draw.goose(b)
    b.place(0, 0.7, -0.305, [PI / 2 - 0.15, 0, 0], (q) => q.ring(0, 0, 0, 0.072, 0.072, 0.028, red, CLOTH, 16, 7))
    b.pipe([V(0.03, 0.68, -0.38), V(0.07, 0.58, -0.42), V(0.05, 0.48, -0.4)], [0.026, 0.034, 0.008], red, CLOTH, 6)
    b.pipe([V(-0.03, 0.68, -0.38), V(-0.02, 0.56, -0.44), V(-0.05, 0.5, -0.43)], [0.024, 0.03, 0.007], tint(red, 0.8), CLOTH, 6)
    b.ball(0, 0.6, -0.42, 0.024, 0.024, 0.03, brass, GOLD, 8)
  },
  // Wedding guest in a long robe. Two draws give two colours to the crowd.
  guest(b, robe = 0x7c4460, sash = straw, hair = 0x231a16) {
    b.lathe(0, 0, 0, [[0.03, 0.27, 0.23], [0.3, 0.235, 0.2], [0.72, 0.2, 0.165], [0.98, 0.17, 0.135], [1.16, 0.205, 0.15], [1.32, 0.19, 0.13], [1.4, 0.075, 0.07]], (i, j) => tint(robe, 0.9 + 0.12 * wild(i * 3 + j)), CLOTH, 18)
    b.lathe(0, 0.9, 0, [[0, 0.186, 0.152], [0.02, 0.196, 0.162], [0.15, 0.19, 0.156], [0.17, 0.178, 0.146]], sash, CLOTH, 18)
    b.box(0, 0.98, 0.17, 0.2, 0.17, 0.08, tint(sash, 0.86), 0.03, CLOTH)
    b.pipe([V(-0.09, 1.38, -0.055), V(0, 1.17, -0.15), V(0.07, 1.02, -0.15)], 0.02, cream, CLOTH, 6)
    b.pipe([V(0.09, 1.38, -0.055), V(0.01, 1.19, -0.152)], 0.02, cream, CLOTH, 6)
    for (const s of [-1, 1]) {
      b.pipe([V(s * 0.19, 1.29, 0), V(s * 0.27, 1.08, -0.06), V(s * 0.13, 0.98, -0.25)], [0.075, 0.085, 0.105], tint(robe, 0.94), CLOTH, 10)
      b.ball(s * 0.07, 0.99, -0.29, 0.04, 0.035, 0.05, 0xe0b48e, CLOTH, 8)
      b.box(s * 0.08, 0.025, -0.1, 0.09, 0.05, 0.24, 0x3b2a20, 0.015, WOOD)
    }
    b.lathe(0, 1.38, 0, [[0, 0.05], [0.08, 0.048]], 0xe0b48e, CLOTH, 10)
    b.ball(0, 1.555, -0.01, 0.1, 0.125, 0.112, 0xe0b48e, CLOTH, 14)
    b.ball(0, 1.6, 0.025, 0.112, 0.112, 0.118, hair, CLOTH, 14)
    b.ball(0, 1.72, 0.07, 0.055, 0.05, 0.055, hair, CLOTH, 10)
    b.pipe([V(-0.09, 1.73, 0.09), V(0.11, 1.75, 0.05)], 0.008, brass, GOLD, 5)
    for (const s of [-1, 1]) b.ball(s * 0.037, 1.56, -0.113, 0.011, 0.015, 0.008, 0x1a1210, METAL, 6)
  },
  // Paper lamp carried on a short stick: the sign of honest people.
  lamp(b, color = 0xffd08a) {
    b.pipe([V(0, 1.02, 0), V(0, 1.2, -0.26), V(0, 1.24, -0.52)], 0.014, dark, WOOD, 6)
    b.lathe(0, 0.86, -0.52, [[0, 0.05], [0.03, 0.1], [0.12, 0.135], [0.22, 0.12], [0.28, 0.07]], color, LIGHT, 14)
    for (const y of [0.85, 1.14]) b.lathe(0, y, -0.52, [[0, 0.075], [0.02, 0.06]], brass, GOLD, 12)
  },
  // The empty striped bag of the burglars, folded over the shoulder.
  bag(b) {
    const w = 8, h = 7
    cloth(b, arc(h, (v) => arc(w, (u) => V((u - 0.5) * (0.42 + 0.08 * v), 1.34 - v * 0.72, 0.2 + 0.09 * Math.sin(v * PI) + 0.025 * Math.sin(u * 9 + v * 4)))), (i) => (i % 2 ? cream : 0x3a4a5e))
    b.pipe([V(-0.19, 1.34, 0.2), V(-0.12, 1.42, 0.02), V(-0.08, 1.24, -0.17)], 0.018, hemp, CLOTH, 5)
    b.pipe([V(0.19, 1.34, 0.2), V(0.14, 1.42, 0.02), V(0.08, 1.24, -0.17)], 0.018, hemp, CLOTH, 5)
  },
  // A member of the band: dark robe, knotted scarf, and the bag, still empty.
  burglar(b, robe = 0x35454f, sash = 0x8fa3a0, scarf = 0x3f6a63) {
    draw.guest(b, robe, sash, 0x2a211c)
    draw.bag(b)
    b.lathe(0, 1.5, 0, [[0, 0.125, 0.128], [0.035, 0.134, 0.136], [0.07, 0.13, 0.132]], scarf, CLOTH, 16)
    for (const s of [-1, 1]) b.pipe([V(s * 0.02, 1.54, 0.13), V(s * 0.1, 1.5, 0.2), V(s * 0.13, 1.4, 0.21)], [0.03, 0.026, 0.012], scarf, CLOTH, 6)
  },
  // Rope from the cart to those who pull, `n` metres of it lying in their hands.
  hawser(b, n) {
    b.pipe([V(0, 1.25, 0), V(-0.6, 1.2, 0.2), V(-1.4, 1.02, 0.6), V(-1.9, 1, 1.2), V(-1.95, 1, 1.2 + n)], 0.035, hemp, CLOTH, 7)
    b.pipe(arc(10, (t) => V(-1.95 + 0.2 * Math.sin(t * 9), 1 - 0.97 * Math.min(1, t * 2), 1.2 + n + 0.7 * t)), 0.035, hemp, CLOTH, 7)
  },
  // Hand-painted road sign. rough: a zigzag. Calm: a long wave.
  sign(b, color = red, rough = true) {
    b.lathe(0, 0, 0, [[0, 0.2], [0.1, 0.19], [0.16, 0.1]], 0x6d7078, STONE, 9, null, false)
    b.lathe(0, 0.05, 0, [[0, 0.065], [1.2, 0.058], [2.3, 0.05], [2.42, 0.01]], (i) => tint(dark, 0.9 + 0.3 * wild(i)), WOOD, 12)
    for (const s of [-1, 1]) b.pipe([V(s * 0.62, 2.12, 0), V(0, 2.36, 0)], 0.035, dark, WOOD, 6)
    for (let i = 0; i < 3; i++) b.box(0.05, 1.5 + i * 0.185, -0.075, 1.28 - 0.06 * i, 0.175, 0.045, tint(color, 0.88 + 0.2 * wild(i + 3)), 0.014, WOOD)
    b.face(V(0.68, 1.42, -0.1), V(0.68, 1.96, -0.1), V(0.98, 1.69, -0.1), null, color, WOOD)
    b.face(V(0.68, 1.96, -0.05), V(0.68, 1.42, -0.05), V(0.98, 1.69, -0.05), null, color, WOOD)
    b.pipe(rough ? arc(8, (t, i) => V(-0.46 + t * 0.92, 1.69 + (i % 2 ? 0.13 : -0.13), -0.105)) : arc(20, (t) => V(-0.46 + t * 0.92, 1.69 + 0.085 * Math.sin(t * TAU * 1.5), -0.105)), 0.026, cream, CLOTH, 6, !rough)
    for (const x of [-0.5, 0.55]) for (const y of [1.5, 1.87]) b.ball(x, y, -0.1, 0.018, 0.018, 0.012, iron, METAL, 6)
  },
  poles(b, w) {
    for (const s of [-1, 1]) {
      b.pipe([V(s * w, 0, 0.12), V(s * (w - 0.03), 2.5, 0), V(s * (w + 0.02), 4.7, 0)], [0.06, 0.05, 0.032], 0x9aa05a, WOOD, 9)
      for (const y of [0.9, 1.8, 2.7, 3.6]) b.lathe(s * (w - 0.02), y, 0, [[0, 0.052], [0.018, 0.064], [0.036, 0.052]], 0x747a3f, WOOD, 9)
      b.lathe(s * w, 0, 0.12, [[0, 0.22], [0.14, 0.2], [0.2, 0.09]], 0x6d7078, STONE, 8, null, false)
      b.pipe([V(s * w, 4.45, 0), V(s * (w - 0.16), 4.55, 0)], 0.02, iron, METAL, 5)
    }
  },
  // A line of washing across a street, `w` metres on each side. Origin at the rope.
  washing(b, w, luck = 0) {
    rope(b, V(-w, 0.06, 0), V(w, 0.06, 0), 0.1, 0.014)
    const tones = [0xf4efe2, 0x8fb3c9, 0xe7c7b0, 0xf4efe2, 0xb8c79a, 0xd99a86]
    for (let x = -w + 0.45, i = luck; x < w - 0.5; i++) {
      const wide = 0.5 + 0.75 * wild(i * 3 + 1), tall = 0.75 + 0.75 * wild(i * 5 + 2), c = tones[i % tones.length], n = 7
      if (x + wide > w - 0.2) break
      cloth(b, arc(6, (v) => arc(n, (u) => V(x + u * wide, -0.02 - v * tall - 0.03 * Math.sin(u * 7 + i), 0.05 * Math.sin(u * 8 + i) * (0.3 + v) + 0.03 * Math.sin(v * 6)))), (k, j) => (i % 3 === 1 && j % 3 === 1 ? tint(c, 0.72) : c))
      for (const u of [0.08, 0.92]) b.box(x + u * wide, 0.02, 0, 0.03, 0.12, 0.05, pale, 0.008, WOOD)
      x += wide + 0.22
    }
  },
  // The great drawers: three and a half metres of dignity, with polka dots.
  drawers(b, dots = true) {
    for (const s of [-1, 1]) rope(b, V(s * 1.7, 0.03, 0), V(s * 3.4, 0.1, 0), 0.05, 0.016)
    const c = 0xf3e9cf, front = (s) => arc(9, (v) => arc(7, (u) => {
      const out = 1.72 - 0.12 * v, inner = v < 0.45 ? 0 : (v - 0.45) * 0.62
      return V(s * (inner + (out - inner) * u), -v * 1.95, 0.12 * Math.sin(u * 5 + v * 3) * (0.4 + v))
    }))
    for (const s of [-1, 1]) cloth(b, front(s), c)
    b.pipe(arc(14, (t) => V(-1.74 + 3.48 * t, 0.01, 0.02)), 0.06, red, CLOTH, 8)
    b.pipe([V(-0.04, 0, 0.09), V(-0.2, -0.3, 0.16), V(-0.12, -0.46, 0.15)], 0.022, cream, CLOTH, 6)
    b.pipe([V(0.04, 0, 0.09), V(0.2, -0.26, 0.16), V(0.14, -0.5, 0.15)], 0.022, cream, CLOTH, 6)
    if (dots) for (let i = 0; i < 22; i++) {
      const s = i % 2 ? 1 : -1, x = s * (0.3 + 1.2 * wild(i)), y = -0.25 - 1.45 * wild(i + 40)
      const u = Math.min(1, Math.abs(x) / 1.7), v = -y / 1.95, z = 0.12 * Math.sin(u * 5 + v * 3) * (0.4 + v)
      if (v > 0.45 && Math.abs(x) < 0.45) continue
      for (const f of [-1, 1]) b.ball(x, y, z + f * 0.012, 0.085, 0.085, 0.008, red, CLOTH, 10)
    }
  },
  // Bronze gong on a lacquered stand, with its felt mallet.
  gong(b) {
    for (const s of [-1, 1]) {
      b.pipe([V(s * 0.52, 0, 0.16), V(s * 0.5, 0.9, 0.02), V(s * 0.46, 1.7, 0)], 0.04, 0x8c2f25, WOOD, 8)
      b.box(s * 0.52, 0.04, 0, 0.12, 0.08, 0.66, 0x5a241e, 0.02, WOOD)
      rope(b, V(s * 0.26, 1.68, 0), V(s * 0.2, 1.36, 0), 0, 0.012)
    }
    b.pipe(arc(10, (t) => V(-0.62 + 1.24 * t, 1.7 + 0.14 * (2 * t - 1) ** 2, 0)), 0.045, 0x8c2f25, WOOD, 8)
    b.place(0, 1.02, 0, [PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[-0.03, 0.4], [0.03, 0.42], [0.045, 0.36], [0.02, 0.3], [0.03, 0.14], [0.06, 0.1], [0.065, 0.01]], (i, j) => tint(brass, 0.85 + 0.1 * j + 0.06 * wild(i)), GOLD, 30))
    b.pipe([V(0.5, 0.7, -0.16), V(0.42, 1.12, -0.22)], 0.016, pale, WOOD, 6)
    b.ball(0.41, 1.16, -0.22, 0.065, 0.075, 0.065, cream, CLOTH, 10)
  },
  // Long wooden trough with grain in it.
  trough(b) {
    for (const s of [-1, 1]) {
      b.place(0, 0.26, s * 0.24, [s * 0.32, 0, 0], (q) => q.box(0, 0, 0, 2.1, 0.36, 0.055, oak, 0.015, WOOD))
      b.box(s * 1.02, 0.26, 0, 0.07, 0.4, 0.62, dark, 0.02, WOOD)
      for (const z of [-0.2, 0.2]) b.pipe([V(s * 0.8, 0, z * 1.5), V(s * 0.8, 0.2, z)], 0.045, dark, WOOD, 6)
    }
    b.box(0, 0.12, 0, 2, 0.06, 0.34, dark, 0.01, WOOD)
    b.lathe(0, 0.2, 0, [[0, 0.92, 0.2], [0.1, 0.9, 0.24], [0.17, 0.5, 0.12], [0.19, 0.05, 0.02]], (i) => tint(straw, 0.85 + 0.3 * wild(i)), SOIL, 22)
    sack(b, 1.5, 0, 0.1, 0.26, 0.6, 0x9a8e70, 3)
  },
  // A heap of dead leaves, exactly as tall as a man lying down.
  leaves(b) {
    b.lathe(0, 0, 0, [[0, 1.05, 0.72], [0.16, 0.9, 0.6], [0.34, 0.55, 0.36], [0.42, 0.05, 0.05]], (i, j) => tint(0xa8502a, 0.72 + 0.5 * wild(i * 3 + j)), LEAF, 18)
    for (let i = 0; i < 46; i++) {
      const a = wild(i) * TAU, r = Math.sqrt(wild(i + 50)), y = 0.44 * (1 - r * r) + 0.02
      b.place(1.15 * r * Math.cos(a), y, 0.8 * r * Math.sin(a), [wild(i + 9) - 0.5, a * 3, wild(i + 20) - 0.5], (q) => q.box(0, 0, 0, 0.2, 0.012, 0.13, [0xc8622a, 0xd99a2f, 0x9a3f24, 0x8a6a2c][i % 4], 0, LEAF))
    }
  },
  rock(b, i = 0, r = 0.5) {
    b.ball(0, r * 0.72, 0, r, r * 0.84, r * 0.92, (k, j) => tint(0x7f7a72, 0.78 + 0.36 * wild(k * 3 + j * 7 + i)), STONE, 10, (p, a, j) => {
      const g = 0.86 + 0.26 * wild(Math.round(a * 2.2) + j * 5 + i * 11)
      p.x *= g
      p.y *= 0.9 + 0.2 * wild(j + i)
      p.z *= g
    })
  },
  // Toll barrier: fixed part, then bar and crank which move.
  gate(b, w) {
    for (const s of [-1, 1]) {
      b.lathe(s * w, 0, 0, [[0, 0.28], [0.16, 0.27], [0.22, 0.17]], 0x6d7078, STONE, 8, null, false)
      b.box(s * w, 0.75, 0, 0.2, 1.3, 0.2, dark, 0.03, WOOD)
      b.box(s * w, 1.44, 0, 0.3, 0.1, 0.3, tint(red, 0.8), 0.03, WOOD)
      b.lathe(s * w, 1.48, 0, [[0, 0.06], [0.04, 0.1], [0.16, 0.1], [0.2, 0.03]], 0xffa24a, LIGHT, 10)
    }
    b.box(-w - 0.32, 0.62, 0, 0.44, 0.5, 0.5, oak, 0.03, WOOD)
  },
  bar(b, w) {
    const n = Math.max(4, Math.round(w * 2.4))
    for (let i = 0; i < n; i++) b.box(((i + 0.5) / n) * (2 * w), 0, 0, (2 * w) / n + 0.004, 0.15, 0.13, i % 2 ? cream : red, 0.02, WOOD)
    b.box(-0.42, 0, 0, 0.5, 0.36, 0.3, iron, 0.04, METAL)
    for (let i = 1; i < 4; i++) rope(b, V(i * w * 0.42, -0.06, 0), V(i * w * 0.42 + 0.3, -0.5, 0), -0.02, 0.012)
  },
  crank(b) {
    b.place(0, 0, 0, [0, 0, 0], (q) => q.ring(0, 0, 0, 0.3, 0.3, 0.028, iron, METAL, 22, 6))
    for (let i = 0; i < 3; i++) b.pipe([V(0, 0, 0), V(0.3 * Math.cos((i * TAU) / 3), 0.3 * Math.sin((i * TAU) / 3), 0)], 0.02, iron, METAL, 5)
    b.pipe([V(0.3, 0, 0), V(0.3, 0, -0.24)], 0.03, pale, WOOD, 8)
    b.ball(0, 0, 0, 0.06, 0.06, 0.05, brass, GOLD, 10)
  },
  // Frame of the great pane. The glass itself is a transparent mesh.
  frame(b, w = 1.5, h = 1.7) {
    for (const s of [-1, 1]) {
      b.box(s * w, h / 2, 0, 0.09, h + 0.09, 0.07, pale, 0.015, WOOD)
      b.box(0, h / 2 + (s * h) / 2, 0, 2 * w + 0.09, 0.09, 0.07, pale, 0.015, WOOD)
      b.box(s * (w + 0.02), h / 2, 0, 0.14, 0.24, 0.1, hemp, 0.03, CLOTH)
    }
    for (const a of [-1, 1]) b.pipe([V(-w * 0.72, h * 0.62 - a * 0.1, -0.03), V(-w * 0.38, h * 0.86 - a * 0.1, -0.03)], 0.01, 0xffffff, LIGHT, 4)
  },
  // Banquet table, cloth to the ground.
  table(b, w = 2.6) {
    b.box(0, 0.8, 0, 2 * w, 0.07, 1.25, cream, 0.02, CLOTH)
    // Followed along the hem, so that the folds are as wide at the ends.
    const n = 96, hem = 4 * (w + 0.63), ring = (y, k) => arc(n, (t) => {
      let d = t * hem
      const out = 1 + k * 0.05 * Math.sin((t * n * Math.PI) / 2), side = [[-w, -0.63, 1, 0, 2 * w], [w, -0.63, 0, 1, 1.26], [w, 0.63, -1, 0, 2 * w], [-w, 0.63, 0, -1, 1.26]]
      for (const [x, z, dx, dz, long] of side) {
        if (d <= long) return V((x + dx * d) * (dz ? out : 1), y, (z + dz * d) * (dx ? 1 + (out - 1) * 3 : 1))
        d -= long
      }
      return V(-w, y, -0.63)
    })
    cloth(b, [ring(0.05, 1), ring(0.3, 0.8), ring(0.56, 0.4), ring(0.8, 0)], (i) => (Math.floor(i / 4) % 4 === 0 ? red : cream))
    for (let i = 0; i < 6; i++) {
      const x = (i < 3 ? -1 : 1) * (0.95 + (i % 3) * 0.62), z = i % 2 ? 0.3 : -0.32
      b.lathe(x, 0.835, z, [[0, 0.07], [0.05, 0.15], [0.1, 0.18], [0.11, 0.17]], i % 2 ? 0x6f93b0 : 0xe9e2d0, GOLD, 14)
      for (let k = 0; k < 4; k++) b.ball(x + 0.08 * Math.cos(k * 1.7), 0.96, z + 0.08 * Math.sin(k * 1.7), 0.055, 0.05, 0.055, [0xe0563a, 0xf2c14e, 0xcf6f8f, 0x9fbf5f][k], CLOTH, 8)
    }
  },
  // One storey of the cake: icing, piped border, red pearls.
  tier(b, r, h) {
    b.lathe(0, 0, 0, [[0, r * 0.97], [0.02, r], [h - 0.03, r], [h, r * 0.95]], 0xfbf3e2, CLOTH, 32)
    for (let i = 0, n = Math.round(r * 40); i < n; i++) {
      const a = (i * TAU) / n
      b.ball(r * Math.cos(a), 0.02, r * Math.sin(a), 0.045, 0.04, 0.045, 0xf4c6c0, CLOTH, 7)
      if (i % 3 === 0) b.ball(r * 0.86 * Math.cos(a), h + 0.02, r * 0.86 * Math.sin(a), 0.032, 0.032, 0.032, red, GOLD, 7)
    }
    b.pipe(arc(48, (t) => V((r + 0.01) * Math.cos(t * TAU), h * 0.62 + h * 0.16 * Math.sin(t * TAU * 8), (r + 0.01) * Math.sin(t * TAU))), 0.012, brass, GOLD, 5)
  },
  crown(b) {
    draw.tier(b, 0.17, 0.22)
    for (const s of [-1, 1]) b.place(s * 0.055, 0.22, 0, [0, 0, 0], (q) => {
      q.lathe(0, 0, 0, [[0, 0.045], [0.1, 0.035], [0.15, 0.03]], s < 0 ? 0xf3e9e0 : 0x2f3340, CLOTH, 10)
      q.ball(0, 0.185, 0, 0.035, 0.038, 0.035, 0xe0b48e, CLOTH, 8)
      q.ball(0, 0.2, 0.01, 0.037, 0.034, 0.037, 0x231a16, CLOTH, 8)
    })
    b.pipe(arc(12, (t) => V(0.15 * Math.cos(t * PI), 0.24 + 0.24 * Math.sin(t * PI), 0)), 0.012, brass, GOLD, 5)
  },
  flour(b, tone = 0xe8dfca) {
    for (const [x, y, z, i] of [[-0.55, 0, 0, 1], [0.05, 0, -0.1, 2], [0.62, 0, 0.05, 3], [-0.25, 0.56, 0, 4], [0.34, 0.56, -0.02, 5], [0.05, 1.1, 0, 6]]) sack(b, x, y, z, 0.31, 0.68, tone, i)
    b.lathe(0.1, 0, -0.5, [[0, 0.5, 0.32], [0.05, 0.4, 0.24], [0.1, 0.12, 0.08]], tint(tone, 1.08), SOIL, 16)
  },
  // See-saw: a thick plank with two red rings, on a peeled log.
  plank(b) {
    for (let i = 0; i < 3; i++) b.box(-0.24 + i * 0.24, 0.05, 0, 0.23, 0.1, 4.2, tint(oak, 0.88 + 0.24 * wild(i)), 0.02, WOOD)
    for (const z of [-1.85, -0.2, 1.3]) b.box(0, 0.11, z, 0.78, 0.05, 0.12, dark, 0.012, WOOD)
    b.place(0, 0.115, 1.72, [PI / 2, 0, 0], (q) => { for (const r of [0.13, 0.26]) q.ring(0, 0, 0, r, r, 0.022, red, CLOTH, 20, 5) })
  },
  pivot(b) {
    b.place(0, 0.22, 0, [0, 0, PI / 2], (q) => q.lathe(0, -0.6, 0, [[0, 0.2], [0.02, 0.225], [1.18, 0.225], [1.2, 0.2]], (i) => tint(0x7a5230, 0.8 + 0.35 * wild(i)), WOOD, 18))
    for (const s of [-1, 1]) b.box(0, 0.08, s * 0.26, 1, 0.16, 0.14, dark, 0.03, WOOD)
  },
  // The brake: a shoe of hard wood on its iron arm. `fresh`: still in its ribbon.
  brake(b, fresh = false) {
    b.pipe([V(0, 0.36, 0), V(0, 0.1, 0.02), V(0, 0, 0.05)], [0.022, 0.026, 0.03], iron, METAL, 8)
    b.box(0, -0.05, 0.05, 0.17, 0.13, 0.3, fresh ? 0xc58a4c : 0x6b4a30, 0.03, WOOD)
    b.box(0, -0.125, 0.05, 0.15, 0.03, 0.28, 0x2c2420, 0.01, CLOTH)
    b.ball(0, 0.39, 0, 0.045, 0.045, 0.045, red, GOLD, 10)
    if (!fresh) return
    b.place(0, -0.05, 0.05, [0, 0, 0], (q) => q.ring(0, 0, 0, 0.1, 0.085, 0.014, 0xf2c14e, CLOTH, 16, 5))
    for (const s of [-1, 1]) b.pipe([V(0, 0.04, 0.05), V(s * 0.09, 0.1, 0.05), V(s * 0.03, 0.03, 0.05)], 0.014, 0xf2c14e, CLOTH, 5)
  },
  // Paper umbrella, closed, hooked on an arm.
  umbrella(b) {
    b.pipe([V(0.26, 0.24, -0.1), V(0.27, 0.62, -0.14), V(0.28, 1.04, -0.18)], [0.012, 0.055, 0.03], 0x7c4460, CLOTH, 9)
    b.pipe([V(0.28, 1.04, -0.18), V(0.28, 1.14, -0.19), V(0.23, 1.16, -0.19), V(0.22, 1.1, -0.19)], 0.014, dark, WOOD, 6)
  },
  // Two stout posts for the sail, and the ring one ties it to.
  mast(b) {
    b.lathe(0, 0, 0, [[0, 0.2], [0.2, 0.14], [2.6, 0.11], [2.7, 0.15], [2.82, 0.04]], (i) => tint(0x6b4527, 0.82 + 0.34 * wild(i)), WOOD, 14)
    b.place(0, 1.15, -0.15, [0, 0, 0], (q) => q.ring(0, 0, 0, 0.1, 0.1, 0.018, iron, METAL, 16, 6))
    for (let i = 0; i < 4; i++) b.place(0, 0.5 + i * 0.05, 0, [PI / 2, 0, 0], (q) => q.ring(0, 0, 0, 0.145, 0.145, 0.022, hemp, CLOTH, 16, 5))
  },
  sail(b, w) {
    cloth(b, arc(8, (v) => arc(12, (u) => V(-w + 2 * w * u, -v * 1.7, 0.18 * Math.sin(v * PI) + 0.05 * Math.sin(u * 13 + v * 5)))), (i) => (i % 4 < 2 ? 0xf1e6ca : 0xc9604a))
    rope(b, V(-w, 0.02, 0), V(w, 0.02, 0), 0.04, 0.022)
  },
  shroud(b) {
    b.lathe(0, 0, 0, [[0.55, 0.42, 0.4], [0.9, 0.34, 0.32], [1.3, 0.29, 0.25], [1.62, 0.17, 0.17], [1.76, 0.1, 0.1], [1.8, 0.01]], 0xf4efe2, CLOTH, 20, (p, a, j) => {
      const g = 1 + 0.12 * Math.max(0, 1 - j * 0.24) * Math.sin(a * 7)
      p.x *= g
      p.z *= g
    })
  },
}

// Crowd of one drawing, addressed by index, that remembers where each one is.
// tall: people, who never stand in the lens, nor between the lens and the hero.
export function crowd(parent, mat, count, paint, { tall = 0, hero = null } = {}) {
  const eye = new T.Vector3(), inTheWay = (o) => {
    if (!tall || !lens.on) return false
    parent.worldToLocal(eye.set(lens.x, lens.y, lens.z))
    return crowding(o, eye, lens.film, lens.aim, tall) || (!lens.film && !!hero && between(o, eye, hero(), tall))
  }
  const t = troop(parent, mat, count, paint)
  const list = Array.from({ length: count }, () => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, scale: 1, on: false }))
  return {
    ...t, list,
    put(i, state) {
      Object.assign(list[i], state, { on: true })
      inTheWay(list[i]) ? t.hide(i) : t.set(i, list[i])
    },
    gone(i) {
      list[i].on = false
      t.hide(i)
    },
  }
}

// Solid things thrown about: barrels, stones, sacks. Bounce, roll, then rest.
export function debris(parent, mat, count, paint, { size = 0.4 } = {}) {
  const pack = crowd(parent, mat, count, paint)
  const fly = new Map()
  return {
    ...pack,
    toss(i, dir, power, floor) {
      const o = pack.list[i], a = Math.random() * 1.7 - 0.85, c = Math.cos(a), s = Math.sin(a)
      fly.set(i, { vx: (dir.x * c - dir.z * s) * power * (0.5 + Math.random() * 0.6), vz: (dir.x * s + dir.z * c) * power * (0.5 + Math.random() * 0.6), vy: 3 + Math.random() * 4.5, spin: 4 + Math.random() * 8, floor: floor ?? o.y, left: 3.2 })
    },
    update(dt) {
      for (const [i, f] of fly) {
        const o = pack.list[i]
        f.vy -= 17 * dt
        o.x += f.vx * dt
        o.z += f.vz * dt
        o.y += f.vy * dt
        o.pitch += f.spin * dt
        o.roll += f.spin * 0.4 * dt
        if (o.y < f.floor + size * 0.4 && f.vy < 0) {
          o.y = f.floor + size * 0.4
          f.vy *= -0.38
          f.vx *= 0.68
          f.vz *= 0.68
          f.spin *= 0.6
        }
        if ((f.left -= dt) < 0.4) o.scale = Math.max(0.001, o.scale - dt * 2.4)
        if (f.left <= 0) {
          fly.delete(i)
          pack.gone(i)
        } else pack.put(i, o)
      }
    },
  }
}

// A sheet of clear glass, in its frame.
export function pane(parent, mat, p, w = 1.5, h = 1.7) {
  const root = build(parent, mat, p, (b) => draw.frame(b, w, h))
  root.rotation.order = 'YXZ'
  const glass = new T.Mesh(new T.PlaneGeometry(2 * w, h), new T.MeshBasicMaterial({ color: 0xbfe6ef, transparent: true, opacity: 0.3, side: T.DoubleSide, depthWrite: false }))
  glass.position.y = h / 2
  root.add(glass)
  return { root, glass }
}

// Weather of the twist, a cloud of small things that follows the hero.
const skies = {
  feuilles: { n: 150, color: [0xc8622a, 0xd99a2f, 0x9a3f24], w: 0.16, h: 0.02, d: 0.11, fall: 1.1, side: 1.4, spin: 3 },
  sable: { n: 170, color: [0xd9b980, 0xc7a266], w: 0.05, h: 0.012, d: 0.5, fall: 0.25, side: 9, spin: 0 },
  eboulement: { n: 90, color: [0x9c948a, 0x837c73], w: 0.05, h: 0.05, d: 0.05, fall: 2.2, side: 0.4, spin: 2 },
  vent: { n: 130, color: [0xf0ead8, 0xb9c98a], w: 0.03, h: 0.012, d: 0.8, fall: 0.1, side: 14, spin: 0 },
  pluie: { n: 220, color: [0x9fc4dc, 0x86a9c4], w: 0.014, h: 0.55, d: 0.014, fall: 17, side: 1.5, spin: 0 },
  crue: { n: 160, color: [0x8fbad2, 0x6f9fbd], w: 0.014, h: 0.42, d: 0.014, fall: 14, side: 0.8, spin: 0 },
  tour: { n: 60, color: [0xffd27a, 0xff9a4a], w: 0.05, h: 0.05, d: 0.05, fall: -0.7, side: 0.5, spin: 1 },
}
export function weather(st, twist) {
  if (twist === 'brume') return fog(st)
  const k = skies[twist]
  if (!k) return null
  const packs = k.color.map((c) => troop(st.root, st.mat, Math.ceil(k.n / k.color.length), (b) => b.box(0, 0, 0, k.w, k.h, k.d, c, 0, twist === 'tour' ? LIGHT : LEAF)))
  const seeds = packs.map((p) => Array.from({ length: p.count }, () => [Math.random(), Math.random(), Math.random(), Math.random()]))
  let t = 0
  const wrap = (v, size) => ((v % size) + size) % size - size / 2
  return {
    update(dt) {
      t += dt
      const h = st.hero()
      packs.forEach((p, j) => seeds[j].forEach((s, i) => {
        // The wind blows along -Z, in the direction the streaks are drawn.
        const x = h.x + wrap(s[0] * 40 + Math.sin(t * 0.7 + s[3] * 9) * (k.spin ? 1.2 : 0.1) - h.x, 40)
        const z = h.z + wrap(s[1] * 40 - t * k.side * (0.7 + s[3] * 0.6) - h.z, 40)
        const y = h.y + 4.4 + wrap(s[2] * 11 - t * k.fall * (0.8 + s[3] * 0.4), 11)
        p.set(i, { x, y, z, yaw: k.spin ? t * k.spin * (s[3] - 0.5) : 0, pitch: k.spin ? t * k.spin * s[0] : 0, roll: 0, scale: 0.7 + s[3] * 0.7 })
      }))
    },
  }
}
// Banks of mist that drift around the hero and never quite reach him.
function fog(st) {
  const list = Array.from({ length: 16 }, (_, i) => {
    const m = new T.Mesh(new T.SphereGeometry(1, 14, 9), new T.MeshBasicMaterial({ color: 0xdfe6ea, transparent: true, opacity: 0.13, depthWrite: false }))
    m.scale.set(8 + 5 * wild(i), 2.6 + 1.6 * wild(i + 9), 8 + 5 * wild(i + 20))
    st.root.add(m)
    return { m, a: (i / 16) * TAU, r: 19 + 9 * wild(i + 5), v: 0.03 + 0.05 * wild(i + 7) }
  })
  return {
    update(dt, time) {
      const h = st.hero()
      for (const f of list) {
        f.a += f.v * dt
        f.m.position.set(h.x + f.r * Math.cos(f.a), h.y + 1.2 + 0.4 * Math.sin(time * 0.3 + f.r), h.z + f.r * Math.sin(f.a))
      }
    },
  }
}
