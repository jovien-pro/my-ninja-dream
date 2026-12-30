import { V, T } from '../ruse/scene.js'
import { array, tint, mix, sin, cos, PI, TAU, STONE, METAL, CLOTH, WOOD, GOLD } from '../../../geo.js'
import { basket, timber } from '../../../yardScenes.js'
import { SKIN, GLAZE, vessel, teapot, vary } from '../../../stallWares.js'

// Props of the investigation. Fronts face +Z, feet are at the origin.
const cedar = 0x8a5230, dark = 0x4b2c20, pale = 0xc99a5e, straw = 0xd6b062, linen = 0xf0e3c6, red = 0xa83a26, indigo = 0x2d4a68, iron = 0x3b3d48, brass = 0xd9a24a
const lit = 24 // cel.js: paper lit from inside
const sides = [-1, 1]
const loop = (n, f) => array(n, (i) => f((i * TAU) / n, i))

// A cloth hanging from a straight edge, with folds that deepen towards the hem.
function drape(b, x, top, z, w, h, c, { n = 18, folds = 5, deep = 0.035, band = null, seed = 0 } = {}) {
  const rows = [0, 0.3, 0.7, 0.86, 0.88, 1]
  b.skin(rows.map((t) => array(n + 1, (i) => {
    const u = i / n, wave = sin(u * folds * TAU + seed) + 0.4 * sin(u * folds * 2.3 * TAU + seed * 2)
    return V(x - w / 2 + u * w, top - t * h + (t === 1 ? 0.012 * wave : 0), z + deep * t * wave)
  })).reverse(), (i, j) => tint(band && j > 0 && j < 2 ? band : c, 0.92 + 0.12 * sin((i / n) * folds * TAU + seed)), CLOTH, true, false)
}
function lamp(b, x, y, z, r = 0.11, h = 0.26) {
  b.lathe(x, y, z, [[0, r * 0.62], [h * 0.12, r * 0.9], [h * 0.5, r], [h * 0.88, r * 0.9], [h, r * 0.62]], (_, j) => (j % 2 ? 0xffc56a : 0xffdc98), lit, 10)
  for (const q of [0, 1]) b.lathe(x, y + q * h - 0.014, z, [[0, r * 0.68], [0.028, r * 0.68]], dark, WOOD, 8)
}

// The listening table: ledger, inkstone, lamp, a tray waiting for tea.
export function desk(b) {
  b.box(0, 0.945, 0, 1.92, 0.055, 0.7, cedar, 0.014, WOOD)
  for (const s of sides) b.box(s * 0.955, 0.945, 0, 0.05, 0.075, 0.74, dark, 0.012, WOOD)
  for (const s of sides) {
    for (const e of sides) timber(b, V(s * 0.86, 0, e * 0.27), V(s * 0.79, 0.92, e * 0.25), 0.075, 0.075, dark)
    timber(b, V(s * 0.83, 0.3, -0.3), V(s * 0.83, 0.3, 0.3), 0.05, 0.06, cedar)
  }
  timber(b, V(-0.86, 0.32, 0), V(0.86, 0.32, 0), 0.055, 0.07, cedar)
  drape(b, 0, 0.92, 0.355, 1.7, 0.5, red, { folds: 6, band: brass })
  // Ledger, open at a page already well filled.
  b.place(-0.5, 0.976, 0.06, [0, PI + 0.16, 0], () => {
    b.box(0, 0.008, 0, 0.5, 0.016, 0.34, indigo, 0.004, CLOTH)
    for (const s of sides) {
      b.skin(array(7, (i) => [-0.155, 0.155].map((z) => V(s * i * 0.038, 0.018 + 0.03 * sin((i / 6) * PI * 0.92 + 0.2), z))), 0xfbf1d8, CLOTH, true, false)
      for (let k = 0; k < 6; k++) b.box(s * (0.055 + k * 0.028), 0.052 - 0.004 * k, 0.02 * (k % 3) - 0.02, 0.006, 0.003, 0.2 - 0.05 * vary(k, s), 0x2a2530, 0, CLOTH)
    }
  })
  // Inkstone and brush.
  b.box(-0.1, 0.988, 0.14, 0.12, 0.026, 0.17, 0x26262d, 0.008, STONE)
  b.box(-0.1, 1.002, 0.16, 0.085, 0.004, 0.1, 0x0f1016, 0, GLAZE)
  b.pipe([V(-0.02, 1.012, 0.02), V(0.05, 1.01, 0.2), V(0.056, 1.01, 0.22)], [0.008, 0.008, 0.012], 0xb99a4e, WOOD, 6)
  b.pipe([V(0.056, 1.01, 0.22), V(0.07, 1.004, 0.262)], [0.013, 0.001], 0x1a1a20, CLOTH, 6)
  lamp(b, -0.83, 0.985, -0.18)
  // Lacquer tray.
  b.box(0.46, 0.982, 0.02, 0.62, 0.018, 0.42, 0x5a1f1c, 0.006, GLAZE)
  for (const s of sides) {
    b.box(0.46 + s * 0.305, 0.996, 0.02, 0.014, 0.036, 0.42, 0x3a1413, 0.004, GLAZE)
    b.box(0.46, 0.996, 0.02 + s * 0.205, 0.62, 0.036, 0.014, 0x3a1413, 0.004, GLAZE)
  }
}
export const cup = (b) => vessel(b, 0, 0, 0, 0.066, 0.1, 'cup', linen, 0x9a4f30, 16, 0xd8caa8)
export const pot = (b) => teapot(b, 0, 0, 0, 0.115, 0x5c7a6a, 0)

// The chair of the witness nobody called. One leg was mended with a spoon.
export function chair(b) {
  for (const s of sides) for (const e of sides) timber(b, V(s * 0.2, 0, e * 0.19), V(s * 0.175, 0.44, e * 0.17), 0.042, 0.042, dark)
  for (const s of sides) {
    timber(b, V(s * 0.175, 0.44, -0.17), V(s * 0.19, 0.98, -0.25), 0.04, 0.036, dark)
    timber(b, V(s * 0.19, 0.2, -0.18), V(s * 0.19, 0.2, 0.18), 0.026, 0.03, cedar)
  }
  timber(b, V(-0.19, 0.24, 0.18), V(0.19, 0.24, 0.18), 0.026, 0.03, cedar)
  b.box(0, 0.455, 0, 0.45, 0.035, 0.42, cedar, 0.012, WOOD)
  b.box(0, 0.49, 0.005, 0.38, 0.045, 0.35, indigo, 0.02, CLOTH)
  for (const [y, h] of [[0.7, 0.07], [0.92, 0.1]]) b.box(0, y, -0.172 - 0.08 * ((y - 0.44) / 0.54), 0.36, h, 0.022, cedar, 0.008, WOOD)
  b.pipe([V(0.2, 0.1, 0.215), V(0.19, 0.3, 0.2)], [0.007, 0.006], pale, WOOD, 5)
  b.ball(0.202, 0.08, 0.218, 0.022, 0.032, 0.01, pale, WOOD, 8)
  for (const y of [0.16, 0.26]) b.box(0.194, y, 0.19, 0.056, 0.012, 0.06, linen, 0, CLOTH)
}

// Notice board under its little roof. Each statement or clue gets a paper and a
// pin, joined by one red thread.
export function board(b, papers = 0) {
  for (const s of sides) {
    b.box(s * 1.06, 1.12, 0, 0.1, 2.24, 0.1, dark, 0.015, WOOD)
    b.box(s * 1.06, 0.07, 0, 0.24, 0.14, 0.24, 0x77716a, 0.03, STONE)
    timber(b, V(s * 1.06, 0.5, -0.02), V(s * 1.06, 0.06, -0.5), 0.07, 0.07, dark)
  }
  for (let i = 0; i < 6; i++) b.box(0, 0.96 + i * 0.185, 0, 2.02, 0.18, 0.045, tint(pale, 0.82 + 0.24 * vary(i, 3)), 0.006, WOOD)
  for (const y of [0.85, 2.01]) b.box(0, y, 0.01, 2.24, 0.07, 0.09, dark, 0.012, WOOD)
  for (const s of sides)
    b.place(0, 2.36, s * 0.2, [s * 0.52, 0, 0], () => {
      for (let i = 0; i < 9; i++) b.box(-1.24 + i * 0.31, 0, 0, 0.3, 0.032, 0.52, tint(0x6b4a34, 0.78 + 0.32 * vary(i, s + 4)), 0.004, WOOD)
    })
  b.box(0, 2.5, 0, 2.86, 0.07, 0.13, dark, 0.02, WOOD)
  const pins = array(Math.min(papers, 10), (i) => V(-0.78 + (i % 5) * 0.39 + 0.05 * sin(i * 3), 1.68 - Math.floor(i / 5) * 0.52 + 0.05 * cos(i * 2.3), 0.05))
  pins.forEach((p, i) => {
    b.place(p.x, p.y, 0.028, [0, 0, 0.16 * sin(i * 2.7)], () => {
      const w = 0.28, h = 0.34
      b.skin([[0.03, 0], [-h * 0.4, 0.006], [-h, 0.03]].map(([y, z]) => [V(-w / 2, y, z), V(0, y, z + 0.004), V(w / 2, y, z)]).reverse(), i % 3 ? 0xf7ecd0 : 0xe9d3a2, CLOTH, true, false)
      for (let k = 0; k < 4; k++) b.box(0.02 - 0.03 * (k % 2), -0.07 - k * 0.055, 0.014 + k * 0.004, 0.2 - 0.05 * vary(i, k), 0.012, 0.004, 0x2d2832, 0, CLOTH)
    })
    b.ball(p.x, p.y, 0.07, 0.022, 0.022, 0.016, brass, METAL, 8)
  })
  for (let i = 1; i < pins.length; i++) {
    const p = pins[i - 1], q = pins[i]
    b.pipe(array(6, (k) => V(mix(p.x, q.x, k / 5), mix(p.y, q.y, k / 5) - 0.05 * sin((k / 5) * PI), 0.078)), 0.006, 0xc2281f, CLOTH, 4)
  }
}

// Gominosuke's cart: two wheels, a slatted bed, spare brooms and a hanging pan.
export function cart(b) {
  for (const s of sides) {
    b.place(s * 0.5, 0.36, -0.08, [0, 0, PI / 2], () => {
      b.skin([[0.33, -0.028], [0.36, -0.028], [0.36, 0.028], [0.33, 0.028], [0.33, -0.028]].map(([r, y]) => loop(22, (a) => V(r * sin(a), y, r * cos(a)))), dark, WOOD)
      b.lathe(0, 0, 0, [[-0.06, 0.05], [-0.05, 0.065], [0.05, 0.065], [0.06, 0.05]], brass, METAL, 10)
      for (let i = 0; i < 8; i++) b.place(0, 0, 0, [0, (i * TAU) / 8, 0], () => b.box(0, 0, 0.19, 0.03, 0.03, 0.3, cedar, 0.006, WOOD))
    })
    timber(b, V(s * 0.38, 0.46, -0.62), V(s * 0.34, 0.6, 1.12), 0.06, 0.07, dark)
    for (let k = 0; k < 3; k++) b.box(s * 0.42, 0.62 + k * 0.13, -0.1, 0.03, 0.11, 1.02, tint(pale, 0.8 + 0.2 * vary(k, s)), 0.005, WOOD)
    for (const z of [-0.58, 0.38]) b.box(s * 0.445, 0.72, z, 0.05, 0.46, 0.05, dark, 0.008, WOOD)
    b.pipe([V(s * 0.34, 0.6, 0.62), V(s * 0.33, 0.3, 0.7), V(s * 0.33, 0.02, 0.72)], 0.024, dark, WOOD, 5)
  }
  b.pipe([V(-0.52, 0.36, -0.08), V(0.52, 0.36, -0.08)], 0.028, iron, METAL, 6)
  b.pipe([V(-0.36, 0.6, 1.1), V(0.36, 0.6, 1.1)], 0.026, pale, WOOD, 7)
  for (let k = 0; k < 7; k++) b.box(-0.36 + k * 0.12, 0.53, -0.1, 0.112, 0.03, 1.02, tint(cedar, 0.84 + 0.22 * vary(k, 8)), 0.004, WOOD)
  for (let k = 0; k < 3; k++) for (const z of [-0.61, 0.41]) b.box(0, 0.62 + k * 0.13, z, 0.86, 0.11, 0.03, tint(pale, 0.78 + 0.24 * vary(k, z)), 0.005, WOOD)
  // What a street leaves behind.
  b.ball(-0.06, 0.82, -0.12, 0.34, 0.24, 0.42, (i, j) => tint(0x8d7a4e, 0.72 + 0.5 * vary(i, j)), CLOTH, 14, (p, a, j) => p.multiplyScalar(1 + 0.12 * sin(a * 5 + j * 2)))
  for (let k = 0; k < 16; k++) {
    const a = k * 2.4, r = 0.08 + 0.022 * k, x = -0.06 + r * sin(a), z = -0.12 + 1.15 * r * cos(a), y = 1.05 - 0.75 * r * r - 0.02 * k * r
    b.place(x, y, z, [0.5 * sin(k), a, 0.5 * cos(k * 1.7)], () => b.face(V(-0.05, 0, -0.05), V(-0.045, 0.012, 0.05), V(0.05, 0, 0.055), V(0.045, 0.014, -0.05), [0xf4e9cb, 0xb65a2a, 0x7f8b45, 0xd8a84a][k % 4], CLOTH))
  }
  basket(b, 0.24, 0.72, 0.16, 0.17, 0.26)
  for (const s of sides) b.place(0.3 * s - 0.05, 0.62, -0.46, [-0.28, 0, 0.1 * s], () => broomShape(b, 1.35))
  b.pipe([V(0.47, 0.88, 0.1), V(0.5, 0.82, 0.1)], 0.01, iron, METAL, 4)
  b.place(0.5, 0.68, 0.1, [0, 0, -0.06], () => b.lathe(0, 0, 0, [[-0.02, 0.13], [0, 0.15], [0.02, 0.15]], iron, METAL, 10))
}
function broomShape(b, h) {
  b.pipe([V(0, 0.34, 0), V(0.006, h * 0.6, 0.004), V(0, h, 0)], [0.017, 0.015, 0.016], 0xb98a50, WOOD, 7)
  b.skin([[0.44, 0.028, 0.024], [0.36, 0.06, 0.035], [0.2, 0.12, 0.045], [0.02, 0.19, 0.052], [0.0, 0.17, 0.03]].reverse().map(([y, w, d]) =>
    loop(16, (a, i) => V(w * sin(a) * (1 + 0.06 * (i % 2)), y + (y < 0.1 ? 0.016 * vary(i, 2) : 0), d * cos(a)))), (i, j) => tint(straw, 0.7 + 0.2 * (i % 2) + 0.07 * j), CLOTH)
  for (const [y, w, d] of [[0.37, 0.06, 0.036], [0.31, 0.082, 0.04]]) b.skin([-0.012, 0, 0.012].map((q) => loop(12, (a) => V((w + 0.008 * (q ? 0 : 1)) * sin(a), y + q, (d + 0.008 * (q ? 0 : 1)) * cos(a)))), red, CLOTH)
}
// Duchess herself, with a ribbon.
export function broom(b) {
  broomShape(b, 1.62)
  b.pipe([V(0, 0.44, 0.03), V(0.07, 0.4, 0.06), V(0.1, 0.3, 0.05), V(0.09, 0.2, 0.07)], [0.012, 0.014, 0.012, 0.016], 0x2f6b67, CLOTH, 4)
  b.pipe([V(0, 0.44, 0.03), V(-0.05, 0.38, 0.06), V(-0.07, 0.28, 0.06)], [0.012, 0.014, 0.014], 0x2f6b67, CLOTH, 4)
}

// A bamboo pole with its paper lamp: here, something is hidden.
export function beacon(b) {
  b.lathe(0, 0, 0, [[0, 0.2], [0.1, 0.18], [0.14, 0.07]], 0x7a736a, STONE, 9)
  b.pipe([V(0, 0.08, 0), V(0.01, 1.3, 0), V(0, 2.42, 0)], [0.032, 0.029, 0.024], 0x9d9a4e, SKIN, 7)
  for (const y of [0.55, 1.05, 1.52, 1.98]) b.lathe(0, y, 0, [[-0.012, 0.031], [0, 0.036], [0.012, 0.031]], 0x7c7a3a, SKIN, 7)
  b.pipe([V(0, 2.36, 0), V(0.2, 2.44, 0), V(0.36, 2.4, 0)], 0.014, dark, WOOD, 5)
  b.pipe([V(0.34, 2.4, 0), V(0.34, 2.28, 0)], 0.006, dark, CLOTH, 4)
  lamp(b, 0.34, 1.96, 0, 0.13, 0.31)
  drape(b, -0.15, 2.3, 0.01, 0.24, 0.78, red, { n: 6, folds: 1, deep: 0.03, band: linen })
}

// Heaps to search. All stand about seventy centimetres high.
export const heapShapes = {
  caisse(b) {
    for (const [x, y, z, r, k] of [[0, 0.24, 0, 0.12, 1], [0.05, 0.66, 0.02, -0.3, 0.8]])
      b.place(x, y, z, r, () => {
        const w = 0.72 * k, h = 0.44 * k
        b.box(0, 0, 0, w - 0.05, h - 0.04, w - 0.05, 0x5b3a26, 0, WOOD)
        for (const s of sides) for (let i = 0; i < 3; i++) {
          b.box(0, -h * 0.33 + i * h * 0.33, s * (w / 2 - 0.02), w, h * 0.29, 0.025, tint(pale, 0.78 + 0.3 * vary(i + s, 5)), 0.004, WOOD)
          b.box(s * (w / 2 - 0.02), -h * 0.33 + i * h * 0.33, 0, 0.025, h * 0.29, w - 0.06, tint(pale, 0.7 + 0.3 * vary(i, s + 7)), 0.004, WOOD)
        }
        for (const s of sides) for (const e of sides) b.box(s * (w / 2 - 0.02), 0, e * (w / 2 - 0.02), 0.06, h + 0.01, 0.06, dark, 0.008, WOOD)
        for (let i = 0; i < 4; i++) b.box(-w * 0.36 + i * w * 0.24, h / 2, 0, w * 0.225, 0.025, w * 0.96, tint(pale, 0.84 + 0.24 * vary(i, 9)), 0.004, WOOD)
      })
  },
  panier(b) {
    basket(b, -0.16, 0, 0.02, 0.34, 0.5)
    basket(b, 0.34, 0, 0.16, 0.24, 0.32, 0xa8763a)
    b.lathe(-0.16, 0.48, 0.02, [[0, 0.36], [0.05, 0.33], [0.14, 0.12], [0.17, 0.05], [0.2, 0.05], [0.22, 0.015]], (i) => tint(0xc8953f, i % 2 ? 0.84 : 1.06), CLOTH, 14)
    for (let k = 0; k < 5; k++) b.ball(0.34 + 0.11 * sin(k * 1.3), 0.3, 0.16 + 0.11 * cos(k * 1.3), 0.075, 0.07, 0.075, k % 2 ? 0xc9632c : 0x86953f, SKIN, 8)
  },
  sac(b) {
    for (const [x, z, k, r] of [[-0.16, 0, 1, 0.3], [0.3, 0.08, 0.76, -0.8]])
      b.place(x, 0, z, [0.05, r, r > 0 ? 0.05 : -0.12], () => {
        b.lathe(0, 0, 0, [[0, 0.2], [0.03, 0.27], [0.2, 0.31], [0.42, 0.28], [0.58, 0.17], [0.64, 0.07], [0.68, 0.09], [0.76, 0.15], [0.74, 0.09]].map(([y, q]) => [y * k, q * k]), (i, j) => tint(0xcab180, 0.8 + 0.16 * vary(i, j) + (j > 5 ? 0.1 : 0)), CLOTH, 14, (p, a, j) => {
          const w = 1 + (j > 0 && j < 5 ? 0.05 : 0.14) * sin(a * (j < 5 ? 4 : 7) + j)
          p.x *= w
          p.z *= w
        })
        b.lathe(0, 0.63 * k, 0, [[-0.02, 0.085], [0, 0.1], [0.02, 0.085]].map(([y, q]) => [y, q * k]), red, CLOTH, 9)
      })
  },
  jarre(b) {
    vessel(b, -0.14, 0, 0, 0.31, 0.72, 'storage', 0x4b3a30, 0x8f4e2c, 16)
    vessel(b, 0.33, 0, 0.16, 0.2, 0.44, 'moon', 0x54786a, 0x8f4e2c, 14)
    b.lathe(-0.14, 0.71, 0, [[0, 0.22], [0.035, 0.23], [0.05, 0.2], [0.07, 0.05], [0.1, 0.05], [0.12, 0.02]], cedar, WOOD, 14)
  },
  feuilles(b) {
    b.ball(0, 0.05, 0, 0.56, 0.34, 0.5, (i, j) => tint(0x9c5524, 0.62 + 0.55 * vary(i, j)), CLOTH, 16, (p, a, j) => p.multiplyScalar(1 + 0.1 * sin(a * 6 + j * 1.7)))
    for (let k = 0; k < 46; k++) {
      const a = k * 2.399, r = 0.09 * Math.sqrt(k), y = 0.4 - 0.98 * r * r + 0.03 * vary(k, 1)
      b.place(r * sin(a), Math.max(0.02, y), r * cos(a), [0.8 * r * cos(a) + 0.4 * sin(k), a, -0.8 * r * sin(a) + 0.4 * cos(k * 1.3)], () => {
        const q = 0.07 + 0.03 * vary(k, 2), c = [0xc4622a, 0xd9952f, 0x9b3b22, 0x8d8a3a, 0xe0b04a][k % 5]
        b.face(V(-q, 0, 0), V(0, 0.012, q * 0.62), V(q, 0, 0), V(0, 0.012, -q * 0.62), c, CLOTH)
      })
    }
  },
}
// What the sweeper leaves: a cone so tidy that it hurts.
export function tidy(b) {
  b.lathe(0, 0, 0, [[0, 0.34], [0.05, 0.3], [0.3, 0.05], [0.34, 0.005]], (i, j) => tint(0x8a7048, 0.7 + 0.45 * vary(i, j)), CLOTH, 16)
  for (let k = 0; k < 5; k++) b.place(0.44 * sin(k * 1.257), 0.004, 0.44 * cos(k * 1.257), k * 1.257, () => b.box(0, 0.003, 0, 0.3, 0.006, 0.02, 0xb79a68, 0, CLOTH))
}
export function crumple(b) {
  b.ball(0, 0.09, 0, 0.12, 0.1, 0.11, (i, j) => tint(0xf6ecd2, 0.74 + 0.3 * vary(i, j)), CLOTH, 10, (p, a, j) => p.multiplyScalar(0.82 + 0.34 * vary(Math.round(a * 3), j)))
}
// Where the cart is going: a fire basket on three legs.
export function brazier(b) {
  for (let i = 0; i < 3; i++) {
    const a = (i * TAU) / 3 + 0.4
    b.pipe([V(0.42 * sin(a), 0, 0.42 * cos(a)), V(0.27 * sin(a), 0.5, 0.27 * cos(a)), V(0.36 * sin(a), 0.95, 0.36 * cos(a))], 0.022, iron, METAL, 5)
  }
  for (const [y, r] of [[0.42, 0.24], [0.6, 0.31], [0.82, 0.35]]) b.skin([-0.014, 0, 0.014].map((q) => loop(18, (a) => V((r + (q ? 0 : 0.012)) * sin(a), y + q, (r + (q ? 0 : 0.012)) * cos(a)))), iron, METAL)
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12
    b.pipe([V(0.1 * sin(a), 0.38, 0.1 * cos(a)), V(0.25 * sin(a), 0.43, 0.25 * cos(a)), V(0.35 * sin(a), 0.84, 0.35 * cos(a))], 0.009, iron, METAL, 4)
  }
  for (let k = 0; k < 6; k++) b.place(0, 0.56 + 0.03 * k, 0, [0.3 * sin(k), k * 1.1, 0.35 * cos(k)], () => b.box(0, 0, 0, 0.07, 0.07, 0.46, k % 2 ? 0x2a1c18 : 0x5a3423, 0.012, WOOD))
  b.lathe(0, 0.5, 0, [[0, 0.16], [0.09, 0.2], [0.13, 0.02]], 0xff9a3a, 25, 9)
}
export const flame = () => new T.ConeGeometry(0.17, 0.5, 7, 1, true).translate(0, 0.25, 0)

// ------------------------------------------------------------ the washing line
// Low enough for a face to stay above the paper, whoever stands behind.
export const washing = { rope: 1.17, top: 1.13, w: 1.6, h: 0.84, step: 1.74 }
export function washingPosts(b, width) {
  for (const s of sides) {
    b.lathe(s * width / 2, 0, 0, [[0, 0.2], [0.09, 0.18], [0.12, 0.08]], 0x7a736a, STONE, 9)
    b.pipe([V((s * width) / 2, 0.05, 0), V((s * width) / 2 + s * 0.03, washing.rope + 0.12, 0)], [0.04, 0.032], 0xa39a54, SKIN, 7)
    timber(b, V((s * width) / 2 - 0.16, washing.rope + 0.03, 0), V((s * width) / 2 + 0.2, washing.rope + 0.03, 0), 0.03, 0.04, dark)
    // Where the rope is hooked, and comes off with everything on it.
    b.ring((s * width) / 2 - s * 0.13, washing.rope, 0, 0.02, 0.026, 0.006, iron, METAL, 10, 5)
  }
}
// The rope alone, hanging from its own height: it falls with the statement.
export const washingRope = (b, width) => b.pipe(array(17, (i) => V((i / 16 - 0.5) * (width - 0.26), -0.035 * sin((i / 16) * PI), 0)), 0.008, linen, CLOTH, 4)
export function peg(b) {
  for (const s of sides) b.box(s * 0.011, 0, 0.01, 0.016, 0.1, 0.022, pale, 0.003, WOOD)
}

// ----------------------------------------------------------------- the theatre
// Frame, apron and curtains around an opening of w by h metres, floor at y.
export function theatre(b, w, h, y, lamps) {
  for (const s of sides) {
    b.box(s * (w / 2 + 0.12), (y + h + 0.3) / 2, 0, 0.16, y + h + 0.3, 0.2, dark, 0.02, WOOD)
    b.box(s * (w / 2 + 0.12), 0.08, 0, 0.34, 0.16, 0.42, 0x77716a, 0.03, STONE)
    drape(b, s * (w / 2 - 0.02), y + h + 0.02, 0.17, 0.46, h + 0.06, red, { n: 20, folds: 5, deep: 0.05, band: brass, seed: s })
    timber(b, V(s * (w / 2 + 0.12), 1.5, -0.08), V(s * (w / 2 + 0.12), 0.05, -0.9), 0.09, 0.09, dark)
    b.lathe(s * (w / 2 + 0.12), y + h + 0.42, 0, [[0, 0.09], [0.06, 0.12], [0.14, 0.09], [0.22, 0.02]], brass, GOLD, 12)
  }
  b.box(0, y + h + 0.17, 0, w + 0.62, 0.2, 0.24, cedar, 0.025, WOOD)
  b.box(0, y + h + 0.3, 0.02, w + 0.82, 0.07, 0.34, dark, 0.02, WOOD)
  drape(b, 0, y + h + 0.09, 0.2, w - 0.1, 0.27, indigo, { n: 40, folds: 11, deep: 0.05, band: brass, seed: 1 })
  // The apron, where the evidence waits its turn.
  b.box(0, y - 0.05, 0.32, w + 0.4, 0.08, 0.72, cedar, 0.015, WOOD)
  for (let i = 0; i < 9; i++) b.box(-w / 2 - 0.05 + ((i + 0.5) * (w + 0.1)) / 9, (y - 0.09) / 2, 0.6, (w + 0.1) / 9 - 0.015, y - 0.09, 0.04, tint(cedar, 0.72 + 0.22 * vary(i, 6)), 0.006, WOOD)
  b.box(0, 0.05, 0.63, w + 0.3, 0.1, 0.06, dark, 0.01, WOOD)
  for (let i = 0; i < lamps; i++) b.pipe([V(lampX(i, lamps, w), y + h + 0.09, 0.3), V(lampX(i, lamps, w), y + h - 0.02, 0.3)], 0.006, dark, CLOTH, 4)
}
export const lampX = (i, n, w) => (i - (n - 1) / 2) * Math.min(0.62, (w - 1) / n)
export function paperLamp(b, on) {
  if (on) return lamp(b, 0, -0.3, 0, 0.105, 0.27)
  b.lathe(0, -0.3, 0, [[0, 0.065], [0.03, 0.095], [0.135, 0.105], [0.24, 0.095], [0.27, 0.065]], (_, j) => (j % 2 ? 0x8d7f68 : 0xa5967b), CLOTH, 10)
}
export function cushion(b) {
  b.box(0, 0.07, 0, 0.52, 0.12, 0.5, indigo, 0.05, CLOTH)
  b.ball(0, 0.13, 0, 0.018, 0.012, 0.018, brass, CLOTH, 6)
}
