import { V, PI, TAU, tint, WOOD, CLOTH, METAL, LIGHT, STONE, GOLD, LEAF, SOIL } from '../../../geo.js'
import { shapes } from '../action/props.js'
import { arc, cloth, draw, rope, sack, wild } from './decor.js'

// What changes from one story to the next: the load, the seventh thing nobody
// ordered, the birds of the blue road, and what stands at the end of the street.
// Feet at y = 0, front towards -Z, metres. A load fits in a cube of 0.9.
const dark = 0x4f3220, pale = 0xb98a55, iron = 0x474c55, hemp = 0xc9b27c, red = 0xb23a2e, cream = 0xf0e2bf, brass = 0xb98742, straw = 0xd8b45c, clay = 0xb0683f
const board = (b, x, y, z, w, h, d, c, i = 0) => b.box(x, y, z, w, h, d, tint(c, 0.86 + 0.26 * wild(i)), Math.min(w, h, d) * 0.2, WOOD)
const cord = (b, points, r = 0.02, c = hemp) => b.pipe(points, r, c, CLOTH, 6)
// A cord all around a box, over the top and under the belly.
const tie = (b, w, h, d, c = hemp) => {
  for (const s of [-1, 1]) {
    cord(b, [V(-w, 0.02, s * 0.06), V(-w - 0.01, h, s * 0.06), V(w + 0.01, h, s * 0.06), V(w, 0.02, s * 0.06)], 0.017, c)
    cord(b, [V(s * 0.06, 0.02, -d), V(s * 0.06, h, -d - 0.01), V(s * 0.06, h, d + 0.01), V(s * 0.06, 0.02, d)], 0.017, c)
  }
  for (const s of [-1, 1]) cord(b, arc(8, (t) => V(s * (0.02 + 0.11 * Math.sin(t * PI)), h + 0.03 + 0.05 * Math.sin(t * PI), -0.09 * Math.cos(t * PI) * t)), 0.014, c)
}

// ---- Six of them on the carts. `i`: which one, no two are quite the same.
export const goods = {
  caisse: (b) => draw.crate(b),
  // A sailor's chest: round lid, rope handles, and a band of somebody's colour.
  coffre(b, i = 0) {
    const tone = [0x2f6f8c, 0xb8553a, 0x4f7a4e, 0xc79a3a, 0x7a4f7c, 0x3d5a8c][i % 6]
    b.box(0, 0.27, 0, 0.8, 0.5, 0.66, 0x2a1c13, 0, WOOD)
    for (let j = 0; j < 4; j++) for (const s of [-1, 1]) {
      board(b, 0, 0.09 + j * 0.13, s * 0.35, 0.88, 0.122, 0.045, 0x6f4a2c, i * 9 + j + s)
      board(b, s * 0.43, 0.09 + j * 0.13, 0, 0.045, 0.122, 0.7, 0x6f4a2c, i * 7 + j + s * 3)
    }
    b.place(0, 0.55, 0, [0, 0, PI / 2], (q) => q.lathe(0, -0.45, 0, [[0, 0.02], [0.004, 0.34], [0.896, 0.34], [0.9, 0.02]], (k) => tint(0x7a5230, 0.84 + 0.28 * wild(k + i)), WOOD, 22))
    for (const x of [-0.33, 0.33]) b.place(x, 0.55, 0, [0, PI / 2, 0], (q) => q.pipe(arc(14, (t) => V(-0.352 * Math.cos(t * PI), 0.352 * Math.sin(t * PI), 0)), 0.026, iron, METAL, 6))
    b.place(0, 0.55, 0, [0, PI / 2, 0], (q) => q.pipe(arc(14, (t) => V(-0.348 * Math.cos(t * PI), 0.348 * Math.sin(t * PI), 0)), 0.05, tone, CLOTH, 6))
    b.box(0, 0.5, -0.375, 0.17, 0.19, 0.03, brass, 0.012, GOLD)
    b.ball(0, 0.49, -0.395, 0.02, 0.03, 0.012, 0x1b1410, METAL, 7)
    for (const s of [-1, 1]) rope(b, V(s * 0.465, 0.36, -0.17), V(s * 0.465, 0.36, 0.17), 0.13, 0.026)
    // Forgotten between lid and chest: a sleeve, a sock, a letter.
    if (i % 3 !== 2) cloth(b, arc(4, (v) => arc(4, (u) => V(0.14 + u * 0.17, 0.55 - v * (0.17 + 0.06 * i % 0.1), -0.36 - 0.03 * Math.sin(v * 3)))), [0xf2ecdc, 0xd99a86][i % 2])
  },
  // Food for a ship: radishes and leeks, salt in sacks, water and pickles.
  vivres(b, i = 0) {
    if (i % 3 === 1) {
      sack(b, -0.2, 0, 0.05, 0.25, 0.88, 0xe8dfca, i)
      sack(b, 0.22, 0, -0.03, 0.23, 0.8, 0xd9c9a4, i + 3)
      return
    }
    if (i % 3 === 2) {
      for (const [x, z, s] of [[-0.2, 0.14, 0.86], [0.23, 0.16, 0.78], [0.02, -0.22, 0.7]]) b.place(x, 0, z, 0, (q) => shapes.barrel(q), s * 0.62)
      board(b, 0, 0.63, 0.05, 0.86, 0.05, 0.62, pale, i)
      for (let j = 0; j < 5; j++) b.lathe(-0.3 + j * 0.15, 0.655, 0.05 + 0.12 * (j % 2 ? 1 : -1), [[0, 0.055], [0.12, 0.062], [0.17, 0.045], [0.21, 0.05]], [clay, 0x7f8f6a, 0x8a6a4c][j % 3], CLOTH, 12)
      return
    }
    for (let j = 0; j < 4; j++) for (const s of [-1, 1]) {
      board(b, 0, 0.08 + j * 0.13, s * 0.42, 0.88, 0.1, 0.04, 0x9a6b3c, i + j)
      board(b, s * 0.42, 0.08 + j * 0.13, 0, 0.04, 0.1, 0.88, 0x9a6b3c, i + j + 9)
    }
    b.box(0, 0.25, 0, 0.78, 0.44, 0.78, 0x3a2a1c, 0, SOIL)
    for (let j = 0; j < 11; j++) {
      const x = -0.3 + (j % 4) * 0.2, z = -0.27 + Math.floor(j / 4) * 0.26, c = i ? 0xf4efe4 : 0xd9486a
      b.ball(x, 0.52 + 0.05 * wild(j), z, 0.085, 0.1, 0.085, c, CLOTH, 10)
      for (let k = 0; k < 3; k++) b.pipe([V(x, 0.6, z), V(x + 0.06 * Math.sin(k * 2 + j), 0.76, z + 0.05 * Math.cos(k * 2)), V(x + 0.14 * Math.sin(k * 2 + j), 0.84, z + 0.11 * Math.cos(k * 2))], [0.014, 0.02, 0.004], tint(0x5d8f3e, 0.8 + 0.4 * wild(j + k)), LEAF, 5)
    }
  },
  // Crucibles bedded in straw, blowpipes across the lid.
  creuset(b, i = 0) {
    for (let j = 0; j < 4; j++) for (const s of [-1, 1]) {
      board(b, 0, 0.08 + j * 0.14, s * 0.42, 0.88, 0.115, 0.04, 0xa87a4a, i + j)
      board(b, s * 0.42, 0.08 + j * 0.14, 0, 0.04, 0.115, 0.88, 0xa87a4a, i + j + 5)
    }
    b.lathe(0, 0.46, 0, [[0, 0.4, 0.4], [0.09, 0.36, 0.36], [0.13, 0.1, 0.1]], (k, j) => tint(straw, 0.75 + 0.45 * wild(k * 3 + j)), SOIL, 18)
    for (let k = 0; k < 14; k++) b.pipe([V(-0.35 + 0.7 * wild(k), 0.55, -0.35 + 0.7 * wild(k + 20)), V(-0.4 + 0.8 * wild(k + 4), 0.66 + 0.05 * wild(k), -0.4 + 0.8 * wild(k + 31))], 0.009, tint(straw, 1.1), SOIL, 4)
    const pots = i % 2 ? [[-0.17, 0.02], [0.2, -0.08]] : [[0, 0]]
    for (const [x, z] of pots) b.lathe(x, 0.52, z, [[0, 0.11], [0.06, 0.16], [0.2, 0.2], [0.28, 0.205], [0.285, 0.165], [0.12, 0.12]], (k, j) => tint(0xb9a48a, 0.8 + 0.3 * wild(k + j * 3 + i)), STONE, 20)
    if (i < 3) for (const s of [-1, 1]) b.pipe([V(s * 0.34, 0.68, -0.6), V(s * 0.36, 0.72, 0.62)], 0.017, iron, METAL, 6)
  },
  // The furniture of a whole district, one piece per family.
  meuble(b, i = 0) {
    const c = [0x7a4a2c, 0x8f3b2c, 0x6a4a34, 0x9a6b3c, 0x57402f, 0x86552f][i % 6]
    if (i % 6 === 0 || i % 6 === 4) {
      // Chest of drawers, one of them never closes.
      b.box(0, 0.45, 0.02, 0.86, 0.84, 0.6, tint(c, 0.7), 0.02, WOOD)
      for (let j = 0; j < 3; j++) {
        const out = j === 1 ? 0.12 : 0
        board(b, 0, 0.19 + j * 0.265, -0.3 - out, 0.78, 0.235, 0.05 + out, c, i + j)
        for (const s of [-1, 1]) b.pipe([V(s * 0.2 - 0.06, 0.2 + j * 0.265, -0.33 - out), V(s * 0.2, 0.17 + j * 0.265, -0.37 - out), V(s * 0.2 + 0.06, 0.2 + j * 0.265, -0.33 - out)], 0.011, brass, GOLD, 5)
      }
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(x * 0.38, 0.03, 0.02 + z * 0.24, 0.07, 0.06, 0.07, dark, 0.01, WOOD)
      cloth(b, arc(3, (v) => arc(3, (u) => V(-0.26 + u * 0.2, 0.42 - v * 0.14, -0.47 - 0.01 * v))), 0xe7c7b0)
    } else if (i % 6 === 1) {
      // A cradle that rolls to the window.
      for (const z of [-0.3, 0.3]) b.pipe(arc(10, (t) => V(-0.4 + 0.8 * t, 0.06 + 0.12 * (2 * t - 1) ** 2, z)), 0.03, c, WOOD, 7)
      for (let j = 0; j < 7; j++) for (const s of [-1, 1]) b.pipe([V(s * 0.28, 0.2, -0.36 + j * 0.12), V(s * 0.35, 0.62, -0.38 + j * 0.127)], 0.016, pale, WOOD, 5)
      for (const s of [-1, 1]) b.pipe([V(s * 0.35, 0.62, -0.42), V(s * 0.35, 0.63, 0.42)], 0.026, c, WOOD, 7)
      for (const z of [-0.4, 0.4]) board(b, 0, 0.45, z, 0.7, 0.42, 0.04, c, i + z)
      b.ball(0, 0.36, 0, 0.27, 0.16, 0.36, 0xe9dcc4, CLOTH, 14)
      b.ball(0, 0.5, 0.2, 0.17, 0.09, 0.11, 0xf6f0e2, CLOTH, 12)
      b.pipe([V(0, 0.65, 0.4), V(0, 0.84, 0.3), V(0, 0.86, 0.06)], 0.013, dark, WOOD, 5)
      for (const x of [-0.05, 0.05]) b.ball(x, 0.78, 0.06, 0.03, 0.04, 0.03, x < 0 ? red : 0x2f6f9f, CLOTH, 8)
    } else if (i % 6 === 2) {
      // Cupboard with lattice doors, crockery that knows it is moving house.
      b.box(0, 0.45, 0.05, 0.84, 0.88, 0.5, tint(c, 0.75), 0.02, WOOD)
      for (const s of [-1, 1]) {
        board(b, s * 0.205, 0.46, -0.21, 0.395, 0.8, 0.035, c, i + s)
        b.box(s * 0.205, 0.55, -0.233, 0.3, 0.46, 0.012, cream, 0, CLOTH)
        for (let j = 0; j < 3; j++) b.box(s * 0.205 - 0.1 + j * 0.1, 0.55, -0.242, 0.016, 0.47, 0.016, dark, 0, WOOD)
        for (let j = 0; j < 4; j++) b.box(s * 0.205, 0.4 + j * 0.1, -0.242, 0.31, 0.016, 0.016, dark, 0, WOOD)
        b.ball(s * 0.035, 0.42, -0.245, 0.018, 0.018, 0.018, brass, GOLD, 7)
      }
    } else if (i % 6 === 3) {
      // Two mattresses rolled up, a pillow, a frying pan on top.
      for (const [y, r, t] of [[0.2, 0.2, 0xd9a48c], [0.56, 0.17, 0x8fa9bd]]) b.place(0, y, 0, [0, 0, PI / 2], (q) => {
        q.lathe(0, -0.42, 0, [[0, 0.02], [0.02, r * 0.95], [0.42, r * 1.03], [0.82, r * 0.95], [0.84, 0.02]], (k, j) => (j % 2 ? t : tint(t, 0.8)), CLOTH, 20)
        for (const s of [-1, 1]) for (const k of [0.75, 0.45]) q.place(0, s * 0.425, 0, [PI / 2, 0, 0], (w) => w.ring(0, 0, 0, r * k, r * k, 0.012, cream, CLOTH, 18, 5))
      })
      b.ball(0.02, 0.76, 0.02, 0.3, 0.075, 0.2, 0xf4efe2, CLOTH, 14)
      b.lathe(-0.12, 0.83, 0, [[0, 0.13], [0.03, 0.17], [0.045, 0.175], [0.04, 0.15]], iron, METAL, 18)
      b.pipe([V(0.04, 0.86, 0), V(0.36, 0.89, 0.02)], 0.018, dark, WOOD, 6)
      tie(b, 0.24, 0.74, 0.22)
    } else {
      // A low table on its back, four legs in the air like a beetle.
      board(b, 0, 0.1, 0, 0.86, 0.06, 0.86, c, i)
      for (const x of [-1, 1]) for (const z of [-1, 1]) b.pipe([V(x * 0.33, 0.12, z * 0.33), V(x * 0.36, 0.56, z * 0.36)], [0.04, 0.03], c, WOOD, 8)
      b.lathe(0, 0.13, 0, [[0, 0.24], [0.2, 0.3], [0.36, 0.25], [0.4, 0.27]], 0x4f7a86, STONE, 22)
      for (let j = 0; j < 7; j++) b.pipe([V(0, 0.5, 0), V(0.12 * Math.sin(j), 0.72, 0.12 * Math.cos(j)), V(0.28 * Math.sin(j), 0.86, 0.28 * Math.cos(j))], [0.012, 0.024, 0.003], tint(0x4f8a48, 0.8 + 0.4 * wild(j)), LEAF, 5)
      b.lathe(0, 0, 0, [[0, 0.3], [0.07, 0.3]], dark, WOOD, 12)
    }
  },
  // Flat boxes of registers, corded, with paper that would rather leave.
  archives(b, i = 0) {
    for (let j = 0; j < 3; j++) {
      const y = 0.15 + j * 0.285, k = 1 - 0.05 * j, shift = 0.03 * (wild(i * 5 + j) - 0.5)
      b.box(shift, y, 0, 0.86 * k, 0.26, 0.7 * k, tint([0x6f7f6a, 0x8a5a3c, 0x54677a][(i + j) % 3], 0.9 + 0.2 * wild(i + j)), 0.018, WOOD)
      b.box(shift, y + 0.09, 0, 0.88 * k, 0.09, 0.72 * k, tint(0x4a3a2c, 1 + 0.2 * wild(i + j)), 0.012, WOOD)
      b.box(shift - 0.16, y - 0.02, -0.352 * k, 0.22, 0.13, 0.008, cream, 0, CLOTH)
      for (let n = 0; n < 2; n++) b.box(shift - 0.16, y - n * 0.035, -0.357 * k, 0.15, 0.01, 0.004, 0x2b2521, 0, CLOTH)
      if ((i + j) % 2) for (let n = 0; n < 4; n++) b.place(shift + 0.12 + n * 0.05, y + 0.05, -0.37 * k, [0.5 - 0.2 * n, 0, 0.2 * n - 0.3], (q) => q.box(0, 0, 0, 0.12, 0.004, 0.15, tint(cream, 0.94 + 0.08 * wild(n)), 0, CLOTH))
    }
    tie(b, 0.44, 0.88, 0.36, [red, hemp, 0x2f6f9f][i % 3])
  },
  // Everything a family owns, knotted in two blankets.
  ballot(b, i = 0) {
    const tones = [[0x8a5a44, 0xc9a36a], [0x4f6b6a, 0xb8694a], [0x6a5a7c, 0xa9a06a]][i % 3]
    tones.forEach((c, j) => b.ball((j ? 0.05 : -0.03), j ? 0.6 : 0.26, (j ? -0.03 : 0.02), j ? 0.33 : 0.43, j ? 0.24 : 0.27, j ? 0.31 : 0.4, (k, n) => tint(c, 0.82 + 0.3 * wild(k * 2 + n + i)), CLOTH, 18, (p, a, n) => {
      const g = 1 + 0.06 * Math.sin(a * 5 + n + i)
      p.x *= g
      p.z *= g
    }))
    for (let j = 0; j < 4; j++) b.box(0.3 * Math.cos(j * 1.6 + i), 0.27 + 0.07 * (j % 2), 0.36 * Math.sin(j * 1.6 + i) * 1.05, 0.13, 0.12, 0.02, tint(tones[1], 1.1), 0.004, CLOTH)
    for (const s of [-1, 1]) b.pipe([V(0.05, 0.82, -0.03), V(0.05 + s * 0.1, 0.92, -0.08), V(0.05 + s * 0.2, 0.86, -0.1)], [0.05, 0.06, 0.015], tones[1], CLOTH, 7)
    cord(b, arc(20, (t) => V(0.42 * Math.cos(t * TAU), 0.4 + 0.03 * Math.sin(t * TAU * 3), 0.39 * Math.sin(t * TAU))), 0.02)
    if (i % 2) {
      // A ladle, because one never knows.
      b.pipe([V(0.2, 0.5, -0.2), V(0.36, 0.92, -0.3)], 0.014, dark, WOOD, 6)
      b.ball(0.375, 0.95, -0.31, 0.055, 0.04, 0.055, dark, WOOD, 10)
    } else {
      // A rag doll with an opinion.
      b.ball(-0.26, 0.76, -0.22, 0.055, 0.06, 0.055, 0xe9cfae, CLOTH, 10)
      b.lathe(-0.27, 0.56, -0.2, [[0, 0.075], [0.09, 0.055], [0.16, 0.03]], red, CLOTH, 12)
    }
  },
}

// ---- The seventh. Lid: hinge at the back, opens with rotation.x.
export const sevenths = {
  caisse: (b) => draw.seventh(b),
  // The great pot of a ship's cook, on its iron feet.
  marmite(b) {
    b.lathe(0, 0.07, 0, [[0, 0.24], [0.05, 0.36], [0.2, 0.45], [0.42, 0.47], [0.6, 0.42], [0.67, 0.43], [0.7, 0.47], [0.73, 0.46], [0.73, 0.41]], (i, j) => tint(0x3b3f45, 0.82 + 0.3 * wild(i + j * 7)), METAL, 32)
    b.lathe(0, 0.79, 0, [[0, 0.4], [0.004, 0.02]], 0x8a5a31, SOIL, 20)
    for (let i = 0; i < 3; i++) b.pipe([V(0.28 * Math.cos(i * 2.1), 0.14, 0.28 * Math.sin(i * 2.1)), V(0.38 * Math.cos(i * 2.1), 0, 0.38 * Math.sin(i * 2.1))], [0.05, 0.035], iron, METAL, 7)
    for (const s of [-1, 1]) b.place(s * 0.47, 0.55, 0, [0, PI / 2, 0], (q) => q.ring(0, 0, 0, 0.11, 0.07, 0.022, brass, GOLD, 18, 6))
    // A dent, and the plate somebody riveted over it.
    b.place(0.16, 0.36, -0.44, [0, -0.35, 0], (q) => {
      q.box(0, 0, 0, 0.17, 0.13, 0.02, 0x6b6f78, 0.006, METAL)
      for (const x of [-1, 1]) for (const y of [-1, 1]) q.ball(x * 0.065, y * 0.045, -0.013, 0.012, 0.012, 0.01, 0x9aa0a8, METAL, 6)
    })
  },
  // A new crate with a big brass plate: the name of a ship.
  plaque(b) {
    draw.seventh(b)
    b.box(0, 0.5, -0.49, 0.72, 0.36, 0.02, brass, 0.008, GOLD)
    b.pipe([V(-0.26, 0.42, -0.505), V(-0.1, 0.58, -0.505), V(0.02, 0.46, -0.505), V(0.14, 0.6, -0.505), V(0.28, 0.44, -0.505)], 0.013, 0x2a1c13, METAL, 6, false)
    b.pipe(arc(12, (t) => V(-0.28 + 0.56 * t, 0.37 + 0.02 * Math.sin(t * TAU * 2), -0.505)), 0.01, 0x2a1c13, METAL, 5)
    for (const x of [-1, 1]) for (const y of [-1, 1]) b.ball(x * 0.32, 0.5 + y * 0.14, -0.505, 0.02, 0.02, 0.012, 0x6b4a24, METAL, 8)
  },
  // A glass furnace: clay dome, iron belts, and a mouth that glows.
  four(b) {
    b.box(0, 0.05, 0, 0.88, 0.1, 0.88, dark, 0.02, WOOD)
    b.lathe(0, 0.1, 0, [[0, 0.43], [0.18, 0.445], [0.36, 0.42], [0.52, 0.34], [0.64, 0.22], [0.7, 0.15]], (i, j) => tint(clay, 0.78 + 0.34 * wild(i * 2 + j * 5)), STONE, 26)
    for (const y of [0.2, 0.44]) b.place(0, y, 0, [PI / 2, 0, 0], (q) => q.ring(0, 0, 0, 0.45 - 0.1 * (y - 0.2), 0.45 - 0.1 * (y - 0.2), 0.017, iron, METAL, 36, 6))
    b.place(0, 0.33, -0.4, [0.12, 0, 0], (q) => {
      q.ball(0, 0, -0.01, 0.14, 0.13, 0.05, 0xffa246, LIGHT, 16)
      q.ball(0, -0.02, -0.035, 0.08, 0.07, 0.04, 0xffe3a0, LIGHT, 12)
      q.pipe(arc(14, (t) => V(-0.17 * Math.cos(t * PI), -0.08 + 0.25 * Math.sin(t * PI), -0.02)), 0.035, tint(clay, 0.65), STONE, 7)
      q.box(0, -0.13, -0.03, 0.42, 0.06, 0.12, tint(clay, 0.6), 0.015, STONE)
    })
    for (const s of [-1, 1]) b.lathe(s * 0.4, 0.34, 0.06, [[0, 0.05], [0.03, 0.05]], 0xffb35c, LIGHT, 10)
  },
  // A hen-house with a real door, a real roof, and real opinions inside.
  poulailler(b) {
    b.box(0, 0.06, 0, 0.9, 0.07, 0.86, dark, 0.015, WOOD)
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(x * 0.41, 0.44, z * 0.39, 0.06, 0.74, 0.06, dark, 0.012, WOOD)
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) b.box(-0.35 + i * 0.1, 0.44, s * 0.4, 0.03, 0.7, 0.025, tint(pale, 0.86 + 0.26 * wild(i + s)), 0.006, WOOD)
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) board(b, s * 0.42, 0.2 + i * 0.23, 0, 0.03, 0.2, 0.76, 0x9a6b3c, i + s)
    b.lathe(0, 0.09, 0, [[0, 0.4, 0.36], [0.06, 0.34, 0.3], [0.07, 0.05, 0.05]], (i, j) => tint(straw, 0.8 + 0.4 * wild(i * 2 + j)), SOIL, 16)
    // Three of the six look out. The others refuse.
    for (const [x, c] of [[-0.24, 0xf1eee4], [0.04, 0xa8562c], [0.28, 0x3b3a40]]) {
      b.ball(x, 0.34, -0.12, 0.13, 0.15, 0.18, c, LEAF, 12)
      b.pipe([V(x, 0.42, -0.24), V(x, 0.54, -0.33), V(x, 0.58, -0.38)], [0.08, 0.05, 0.05], c, LEAF, 9)
      b.ball(x, 0.65, -0.37, 0.016, 0.045, 0.05, 0xc9342a, LEAF, 8)
      b.pipe([V(x, 0.58, -0.42), V(x, 0.565, -0.49)], [0.022, 0.006], 0xe0a03a, LEAF, 6)
      for (const s of [-1, 1]) b.ball(x + s * 0.042, 0.595, -0.4, 0.011, 0.012, 0.011, 0x111111, METAL, 6)
    }
    b.box(0, 0.79, 0.44, 0.9, 0.04, 0.06, dark, 0.01, WOOD)
  },
  // The crate that sulks: turned to the wall, its label upside down.
  boudeuse(b) {
    b.place(0, 0, 0, PI, (q) => draw.seventh(q))
    b.place(0.12, 0.36, -0.478, [0, 0, 3.02], (q) => {
      q.box(0, 0, 0, 0.42, 0.22, 0.006, cream, 0, CLOTH)
      for (let i = 0; i < 3; i++) q.box(-0.03, 0.06 - i * 0.055, -0.005, 0.28 - 0.06 * i, 0.016, 0.004, red, 0, CLOTH)
    })
    // Chewed from the inside.
    b.place(-0.27, 0.16, -0.468, [PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[-0.006, 0.085], [0.006, 0.08]], 0x0f0906, WOOD, 13, (p, a) => { p.x *= 1 + 0.2 * Math.sin(a * 5); p.z *= 1 + 0.16 * Math.cos(a * 4) }))
    for (let i = 0; i < 9; i++) b.pipe([V(-0.27 + 0.1 * Math.cos(i), 0.16 + 0.1 * Math.sin(i), -0.47), V(-0.27 + 0.14 * Math.cos(i + 0.2), 0.16 + 0.13 * Math.sin(i + 0.2), -0.49)], [0.01, 0.002], pale, WOOD, 4)
  },
  // A cradle made out of a wash basket, blankets up to the hood.
  berceau(b) {
    for (let j = 0; j < 7; j++) b.lathe(0, 0.08 + j * 0.075, 0, [[0, 0.33 + j * 0.014, 0.39 + j * 0.01], [0.035, 0.35 + j * 0.014, 0.41 + j * 0.01], [0.075, 0.335 + j * 0.014, 0.395 + j * 0.01]], (i) => tint(0xc09a5c, (i + j) % 2 ? 0.8 : 1.05), WOOD, 26)
    for (const s of [-1, 1]) b.pipe(arc(8, (t) => V(s * (0.44 + 0.05 * Math.sin(t * PI)), 0.52 + 0.16 * Math.sin(t * PI), -0.14 + 0.28 * t)), 0.026, 0x8f6a38, WOOD, 7)
    b.ball(0, 0.6, 0, 0.39, 0.12, 0.44, (k, n) => tint([0xb8694a, 0xe3c99a, 0x5f8288][(k + n) % 3], 0.95), CLOTH, 20)
    b.lathe(0, 0, 0, [[0, 0.3, 0.36], [0.08, 0.3, 0.36]], dark, WOOD, 14)
  },
}
export const lids = {
  caisse: (b) => draw.lid(b),
  plaque: (b) => draw.lid(b),
  boudeuse: (b) => draw.lid(b),
  marmite(b) {
    b.lathe(0, 0.015, -0.45, [[0, 0.45], [0.03, 0.46], [0.08, 0.36], [0.12, 0.12], [0.13, 0.05], [0.17, 0.045], [0.2, 0.07], [0.24, 0.05], [0.25, 0.01]], (i, j) => (j > 3 ? brass : tint(0x4a4f56, 0.86 + 0.24 * wild(i + j))), METAL, 30)
    for (let i = 0; i < 5; i++) b.lathe(0.27 * Math.cos(i * 1.256), 0.075, -0.45 + 0.27 * Math.sin(i * 1.256), [[0, 0.018], [0.016, 0.016]], 0x14100d, METAL, 8)
  },
  four(b) {
    b.lathe(0, 0, -0.45, [[-0.04, 0.17], [0, 0.18], [0.05, 0.12], [0.34, 0.095], [0.36, 0.13], [0.4, 0.13], [0.41, 0.08]], (i, j) => tint(j > 3 ? iron : clay, 0.8 + 0.3 * wild(i + j)), STONE, 18)
    b.lathe(0, 0.4, -0.45, [[0, 0.07], [0.006, 0.01]], 0xff8a3a, LIGHT, 12)
  },
  poulailler(b) {
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.place(s * 0.24, 0.17, -0.86 + i * 0.165, [0, 0, -s * 0.5], (q) => q.box(0, 0, 0, 0.58, 0.028, 0.172, tint([0x8a5a31, 0x9a6b3c][i % 2], 0.86 + 0.24 * wild(i + s)), 0.008, WOOD))
    b.pipe([V(0, 0.31, -0.92), V(0, 0.31, 0.02)], 0.035, dark, WOOD, 7)
    for (const z of [-0.84, -0.06]) b.face(V(-0.4, 0.03, z), V(0, 0.29, z), V(0.4, 0.03, z), null, 0x7a5230, WOOD)
    for (const z of [-0.84, -0.06]) b.face(V(0.4, 0.03, z), V(0, 0.29, z), V(-0.4, 0.03, z), null, 0x7a5230, WOOD)
  },
  berceau(b) {
    cloth(b, arc(8, (v) => arc(10, (u) => V(-0.36 + 0.72 * u, 0.03 + 0.13 * Math.sin(u * PI) + 0.02 * Math.sin(v * 9 + u * 5), -0.84 + 0.8 * v))), (i, j) => [0xe3c99a, 0x5f8288, 0xb8694a, 0xf2ecdc][(Math.floor(i / 2) + Math.floor(j / 2) * 3) % 4])
  },
}

// ---- Two legs, a beak, and a point of view.
function fowl(b, o) {
  const { body, wing, neck = 0.2, head = body, beak = 0xe08a2c, leg = beak, fat = 1, tail = 0, comb = 0 } = o
  const y = 0.3, top = y + 0.16 + neck
  b.ball(0, y, 0.02, 0.15 * fat, 0.15 * fat, 0.24, (k, n) => (o.spots && (k * 3 + n) % 4 === 0 ? cream : tint(body, 0.92 + 0.12 * wild(k + n))), LEAF, 14)
  for (const s of [-1, 1]) {
    b.ball(s * 0.135 * fat, y + 0.03, 0.05, 0.04, 0.1, 0.2, wing, LEAF, 10)
    b.pipe([V(s * 0.15 * fat, y + 0.05, 0.06), V(s * 0.13 * fat, y + 0.04, 0.2), V(s * 0.07, y + 0.06, 0.32)], [0.03, 0.028, 0.006], tint(wing, 0.82), LEAF, 5)
    b.pipe([V(s * 0.065, y - 0.1, 0.02), V(s * 0.07, 0.06, 0.03), V(s * 0.07, 0.02, 0)], [0.024, 0.014, 0.013], leg, LEAF, 6)
    for (const a of [-0.45, 0, 0.45]) b.pipe([V(s * 0.07, 0.016, 0), V(s * 0.07 + 0.08 * Math.sin(a), 0.01, -0.09)], [0.012, 0.007], leg, LEAF, 5)
    b.ball(s * 0.04, top + 0.015, -0.245, 0.011, 0.012, 0.012, 0x111111, METAL, 7)
  }
  if (tail) for (let i = -2; i <= 2; i++) b.pipe([V(0, y + 0.06, 0.2), V(i * 0.03, y + 0.16 * tail, 0.3), V(i * 0.045, y + 0.27 * tail, 0.31)], [0.04, 0.035, 0.008], tint(wing, 0.85 + 0.06 * i), LEAF, 5)
  else b.pipe([V(0, y, 0.2), V(0, y + 0.03, 0.32), V(0, y + 0.02, 0.38)], [0.08, 0.05, 0.01], wing, LEAF, 7)
  b.pipe([V(0, y + 0.03, -0.15), V(0, y + 0.13, -0.22), V(0, y + 0.13 + neck * 0.6, -0.21), V(0, top, -0.22)], [0.1 * fat, 0.07, 0.05, 0.05], head, LEAF, 10)
  b.ball(0, top + 0.01, -0.235, 0.053, 0.052, 0.062, head, LEAF, 11)
  b.pipe([V(0, top, -0.28), V(0, top - 0.012, -0.33), V(0, top - (o.hook ? 0.035 : 0.02), -0.37)], [0.026, 0.02, 0.006], beak, LEAF, 7)
  if (comb) {
    for (let i = 0; i < 3; i++) b.ball(0, top + 0.06 + 0.012 * (i === 1), -0.2 - i * 0.03, 0.012, 0.03 * comb, 0.02, 0xc9342a, LEAF, 7)
    for (const s of [-1, 1]) b.ball(s * 0.018, top - 0.05, -0.285, 0.012, 0.028, 0.012, 0xc9342a, LEAF, 7)
  }
  return top
}
// The one in charge wears a scarf, like every boss of a street.
const chief = (paint, color = red) => (b) => {
  const top = paint(b)
  b.place(0, top - 0.07, -0.215, [PI / 2 - 0.1, 0, 0], (q) => q.ring(0, 0, 0, 0.06, 0.06, 0.024, color, CLOTH, 14, 6))
  b.pipe([V(0.03, top - 0.08, -0.27), V(0.06, top - 0.16, -0.3), V(0.045, top - 0.24, -0.28)], [0.02, 0.028, 0.006], color, CLOTH, 6)
}
const gull = (b) => fowl(b, { body: 0xf6f4ee, wing: 0x8f9aa6, neck: 0.06, beak: 0xe9a92f, hook: true })
const hen = (b) => fowl(b, { body: 0xa8562c, wing: 0x7a3c22, neck: 0.08, beak: 0xe0a03a, fat: 1.12, tail: 1.2, comb: 1 })
const guinea = (b) => fowl(b, { body: 0x4a4d5a, wing: 0x3b3e4a, head: 0x9fc0cc, neck: 0.13, beak: 0xc9563a, leg: 0x4a3f38, fat: 1.25, comb: 0.7, spots: true })
const duck = (b) => fowl(b, { body: 0xb7aa92, wing: 0x6f5f4a, head: 0x2f6a55, neck: 0.07, beak: 0xe3b13a, fat: 1.1 })
export const birds = {
  oie: { one: draw.goose, boss: draw.general, size: 1.28 },
  mouette: { one: gull, boss: chief(gull, 0x2f6f9f), size: 1.45 },
  poule: { one: hen, boss: chief(hen, cream), size: 1.3 },
  pintade: { one: guinea, boss: chief(guinea), size: 1.4 },
  canard: { one: duck, boss: chief(duck), size: 1.4 },
}

// ---- Who comes out of the seventh at the very end, when it is not a clerk.
export const surprises = {
  mouette: (b) => b.place(0, 0, 0, 0, gull, 1.3),
  poule: (b) => b.place(0, 0, 0, 0, hen, 1.25),
  // A ferret, upright, in somebody's lost mitten.
  furet(b) {
    b.pipe([V(0, 0.02, 0.06), V(0, 0.2, 0.03), V(0, 0.38, 0), V(0, 0.52, -0.03)], [0.12, 0.115, 0.095, 0.075], 0x8a5f3c, LEAF, 14)
    b.pipe([V(0, 0.08, -0.05), V(0, 0.28, -0.08), V(0, 0.44, -0.09)], [0.075, 0.075, 0.055], 0xe9d6b0, LEAF, 10)
    b.ball(0, 0.6, -0.07, 0.085, 0.075, 0.11, 0x8a5f3c, LEAF, 14)
    b.ball(0, 0.585, -0.16, 0.045, 0.036, 0.05, 0xefe2c6, LEAF, 10)
    b.box(0, 0.62, -0.135, 0.15, 0.036, 0.05, 0x3a2416, 0.015, LEAF)
    b.ball(0, 0.6, -0.21, 0.013, 0.011, 0.011, 0x1b1210, METAL, 7)
    for (const s of [-1, 1]) {
      b.ball(s * 0.034, 0.625, -0.163, 0.012, 0.014, 0.01, 0x0d0a08, METAL, 7)
      b.ball(s * 0.066, 0.67, -0.03, 0.026, 0.028, 0.014, 0x6f4a2e, LEAF, 9)
      b.pipe([V(s * 0.08, 0.42, -0.04), V(s * 0.09, 0.33, -0.14), V(s * 0.03, 0.31, -0.18)], [0.032, 0.026, 0.02], 0x5a3a22, LEAF, 7)
      for (let i = 0; i < 2; i++) b.pipe([V(s * 0.03, 0.59, -0.19), V(s * 0.11, 0.6 + i * 0.02, -0.2)], 0.0025, cream, LEAF, 4)
    }
    b.pipe([V(0, 0.06, 0.1), V(0.12, 0.08, 0.2), V(0.24, 0.16, 0.2)], [0.05, 0.05, 0.012], 0x5a3a22, LEAF, 8)
    b.lathe(0, 0, 0.04, [[0, 0.16, 0.15], [0.1, 0.17, 0.16], [0.17, 0.145, 0.135], [0.2, 0.15, 0.14]], (i, j) => (j % 2 ? red : cream), CLOTH, 18)
  },
  // Ten months old, one tooth, and the spare brake to try it on.
  bebe(b) {
    b.lathe(0, 0, 0, [[0, 0.17, 0.15], [0.14, 0.19, 0.17], [0.28, 0.15, 0.13], [0.34, 0.07, 0.07]], (i, j) => tint(0xe3c99a, 0.9 + 0.14 * wild(i + j)), CLOTH, 18)
    b.ball(0, 0.46, -0.01, 0.135, 0.13, 0.13, 0xe9bd98, CLOTH, 16)
    for (const s of [-1, 1]) {
      b.ball(s * 0.05, 0.475, -0.128, 0.017, 0.021, 0.01, 0x1a1210, METAL, 9)
      b.ball(s * 0.082, 0.435, -0.112, 0.03, 0.022, 0.014, 0xe59a84, CLOTH, 9)
      b.ball(s * 0.135, 0.46, 0, 0.022, 0.032, 0.02, 0xe0b08a, CLOTH, 8)
      b.pipe([V(s * 0.14, 0.26, -0.02), V(s * 0.23, 0.34, -0.08), V(s * 0.21, 0.44, -0.13)], [0.05, 0.045, 0.036], 0xe3c99a, CLOTH, 8)
      b.ball(s * 0.205, 0.47, -0.135, 0.032, 0.032, 0.032, 0xe9bd98, CLOTH, 9)
    }
    b.ball(0, 0.412, -0.13, 0.034, 0.02, 0.01, 0x8c3a34, CLOTH, 9)
    b.box(0, 0.422, -0.139, 0.012, 0.011, 0.006, 0xffffff, 0, CLOTH)
    b.pipe([V(0, 0.585, 0), V(0.02, 0.65, -0.02), V(0.055, 0.66, -0.05)], [0.022, 0.014, 0.003], 0x231a16, CLOTH, 6)
  },
}

// ---- Five storeys of something fragile. `r`: radius, `h`: height, `i`: storey.
const round = (n, f) => { for (let k = 0; k < n; k++) f((k * TAU) / n, k) }
export const towers = {
  gateau: { crumb: 0xfbf3e2, storey: (b, i, r, h) => (i < 4 ? draw.tier(b, r, h) : draw.crown(b)) },
  // Twenty-five aniseed cakes, five by five.
  anis: {
    crumb: 0xd9a35c,
    storey(b, i, r, h) {
      b.lathe(0, 0, 0, [[0, r * 0.92], [0.016, r], [0.03, r * 0.96]], cream, CLOTH, 30)
      const n = 5, s = 0.3 * r + 0.045
      round(n, (a) => {
        const d = r - s * 0.92
        b.lathe(d * Math.cos(a + i * 0.6), 0.03, d * Math.sin(a + i * 0.6), [[0, s * 0.82], [h * 0.3, s], [h * 0.66, s * 0.86], [h * 0.84, s * 0.4], [h * 0.88, 0.01]], (k, j) => tint(j > 1 ? 0xb8713a : 0xdba862, 0.9 + 0.16 * wild(k + j)), CLOTH, 16)
        round(4, (q) => b.ball(d * Math.cos(a + i * 0.6) + s * 0.4 * Math.cos(q), h * 0.75, d * Math.sin(a + i * 0.6) + s * 0.4 * Math.sin(q), 0.012, 0.01, 0.018, 0x5a4a2a, CLOTH, 5))
      })
    },
  },
  // Mankichi's pyramid: red mullets on ice, all looking the same way.
  rougets: {
    crumb: 0xe0705a,
    storey(b, i, r, h) {
      b.lathe(0, 0, 0, [[0, r], [h * 0.4, r * 0.98], [h * 0.52, r * 0.84]], (k, j) => tint(0xd6e6ea, 0.9 + 0.16 * wild(k * 3 + j)), LIGHT, 24)
      round(Math.max(4, Math.round(r * 19)), (a, k) => b.place(r * 0.66 * Math.cos(a), h * 0.64, r * 0.66 * Math.sin(a), [0, -a + PI / 2, 0], (q) => {
        const l = 0.17 + 0.1 * r
        q.ball(0, 0, 0, 0.05, 0.062, l, (u, v) => tint(v > 2 ? 0xd9553f : 0xf0a58e, 0.9 + 0.16 * wild(u + k)), GOLD, 11)
        q.face(V(0, 0.07, l * 1.35), V(0, -0.07, l * 1.35), V(0, 0, l * 0.8), null, 0xc9452f, CLOTH)
        q.face(V(0, 0, l * 0.8), V(0, -0.07, l * 1.35), V(0, 0.07, l * 1.35), null, 0xc9452f, CLOTH)
        for (const s of [-1, 1]) q.ball(s * 0.04, 0.02, -l * 0.7, 0.012, 0.014, 0.014, 0x14100d, METAL, 6)
      }))
    },
  },
  // Jars queueing for water, in the place of those who own them.
  cruches: {
    crumb: 0xb0683f,
    storey(b, i, r, h) {
      b.lathe(0, 0, 0, [[0, r * 0.95], [0.02, r * 0.98], [0.035, r * 0.9]], pale, WOOD, 24)
      const n = i < 4 ? Math.max(3, Math.round(r * 13)) : 1, s = i < 4 ? Math.min(0.13, (r * 2.4) / n) : 0.11
      round(n, (a, k) => {
        const d = n > 1 ? r - s : 0, x = d * Math.cos(a), z = d * Math.sin(a), c = [clay, 0xc98a56, 0x6f8f8c, 0x9a5a3a][(k + i) % 4]
        b.lathe(x, 0.035, z, [[0, s * 0.55], [h * 0.28, s], [h * 0.6, s * 0.86], [h * 0.76, s * 0.4], [h * 0.92, s * 0.56], [h * 0.93, s * 0.4]], (u, j) => (j === 2 ? cream : tint(c, 0.9 + 0.14 * wild(u + k))), STONE, 14)
        b.pipe([V(x + s * 0.4, h * 0.82, z), V(x + s * 0.98, h * 0.7, z), V(x + s * 0.92, h * 0.42, z)], 0.013, c, STONE, 5)
      })
    },
  },
  // The clean bowls of the counter by the bridge, on washing-up day.
  bols: {
    crumb: 0xe9e2d0,
    storey(b, i, r, h) {
      const n = i < 4 ? Math.max(3, Math.round(r * 11)) : 1, s = i < 4 ? Math.min(0.15, (r * 2.5) / n) : 0.13
      round(n, (a, k) => {
        const d = n > 1 ? r - s : 0
        for (let j = 0; j < 4; j++) b.lathe(d * Math.cos(a) + 0.006 * Math.sin(j * 5 + k), j * h * 0.2, d * Math.sin(a), [[0, s * 0.45], [0.012, s * 0.42], [h * 0.2, s * 0.92], [h * 0.3, s], [h * 0.29, s * 0.9]], [0xe9e2d0, 0x6f93b0, 0xc9604a, 0xdcd3bd][(j + k + i) % 4], GOLD, 16)
      })
      b.lathe(0, h * 0.9, 0, [[0, r * 0.8], [0.02, r * 0.82], [0.035, r * 0.75]], pale, WOOD, 22)
    },
  },
  // Wash tubs, scrubbed, one inside nothing.
  bassines: {
    crumb: 0xcdeef5,
    storey(b, i, r, h) {
      const n = Math.max(10, Math.round(r * 40))
      round(n, (a, k) => b.place(r * 0.96 * Math.cos(a), h / 2, r * 0.96 * Math.sin(a), [0, -a + PI / 2, 0], (q) => q.box(0, 0, 0, (TAU * r) / n * 0.97, h * 0.96, 0.03, tint(0xc49a5e, 0.84 + 0.3 * wild(k + i * 7)), 0.006, WOOD)))
      for (const y of [0.2, 0.8]) b.place(0, h * y, 0, [PI / 2, 0, 0], (q) => q.ring(0, 0, 0, r + 0.012, r + 0.012, 0.014, brass, GOLD, 30, 5))
      b.lathe(0, h * 0.72, 0, [[0, r * 0.9], [0.01, r * 0.5], [0.012, 0.01]], 0xdff1f4, LIGHT, 22)
      if (i === 4) for (let k = 0; k < 9; k++) b.ball(r * 0.6 * Math.cos(k * 2.4) * wild(k), h * 0.86 + 0.05 * wild(k + 4), r * 0.6 * Math.sin(k * 2.4) * wild(k), 0.05, 0.05, 0.05, 0xffffff, LIGHT, 8)
    },
  },
}

// ---- What those who follow the cart carry on their back (figurants.js, `chest`).
export const packs = {
  sac: (b, look) => {
    b.ball(0, 0.1, 0.25, 0.17, 0.23, 0.13, tint([0xc9b27c, 0x8f9a86, 0xa9704c][look % 3], 0.95), CLOTH, 12)
    for (const s of [-1, 1]) cord(b, [V(s * 0.1, 0.3, 0.2), V(s * 0.13, 0.34, 0), V(s * 0.12, 0.1, -0.16), V(s * 0.1, -0.08, 0.14)], 0.017)
  },
  ballot: (b, look) => {
    b.ball(0, 0.14, 0.27, 0.27, 0.21, 0.17, tint([0x8a5a44, 0x5f8288, 0xb8694a][look % 3], 0.95), CLOTH, 14)
    b.pipe([V(-0.2, 0.28, 0.2), V(-0.06, 0.36, -0.02), V(0.05, 0.16, -0.18), V(0.17, -0.02, 0.1)], 0.03, cream, CLOTH, 6)
  },
  canne: (b, look) => {
    b.pipe([V(-0.26, -0.3, 0.17), V(0.25, 0.72, 0.17)], 0.015, iron, METAL, 6)
    if (look % 2) b.ball(0.27, 0.76, 0.17, 0.06, 0.07, 0.06, [0x7fc4c9, 0xe0a04a][look % 4 > 1 ? 1 : 0], LIGHT, 10)
  },
}
