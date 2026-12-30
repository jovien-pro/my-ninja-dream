import { Batch, V, STONE, METAL, CLOTH, LIGHT, SOIL, WOOD, GOLD, GLASS, WATER, TAU, PI, sin, cos, array, tint, mix, group } from '../../../geo.js'
import { craft, curve } from '../../../roomCraft.js'

// What is stolen on the night of the tower. Metres, front towards -z, standing
// on y 0. Each piece is seen from very close, and one of them from below, on
// somebody's head. The council's emblem is a wheel with twelve petals.
const lacquer = 0x5a2a20, dark = 0x33201c, brass = 0xc99b4a, cane = 0xd8b878, vermilion = 0xb23a28
const wild = (i) => Math.sin(i * 53.3 + 2.1) * 0.5 + 0.5

// Twelve petals around a hub, flat against a board facing -z.
export function rosace(b, x, y, z, r, color = brass, { petales = 12, mat = GOLD, vide = -1 } = {}) {
  for (let i = 0; i < petales; i++) {
    if (i === vide) continue
    const a = (i / petales) * TAU, at = (u, s, d) => V(x + r * (u * sin(a) + s * cos(a)), y + r * (u * cos(a) - s * sin(a)), z - d)
    const w = (0.42 * 6) / petales
    b.tri(at(0.3, 0, 0.004), at(0.72, w, 0.004), at(0.66, 0, 0.012), color, mat)
    b.tri(at(0.3, 0, 0.004), at(0.66, 0, 0.012), at(0.72, -w, 0.004), tint(color, 0.86), mat)
    b.tri(at(0.66, 0, 0.012), at(0.72, w, 0.004), at(1, 0, 0.004), tint(color, 1.06), mat)
    b.tri(at(0.66, 0, 0.012), at(1, 0, 0.004), at(0.72, -w, 0.004), tint(color, 0.92), mat)
  }
  b.ball(x, y, z - 0.004, r * 0.2, r * 0.2, 0.012, tint(color, 1.05), mat, 12)
  b.ring(x, y, z - 0.004, r * 1.12, r * 1.12, r * 0.045, tint(color, 0.8), mat, 36, 5)
}

// A council chair: tapered legs that splay a little, a seat of woven cane, and a
// tall back, slightly bowed, with the wheel cut in its middle board.
export function chaiseDans(b, { teinte = lacquer, usure = 0, coussin = null } = {}) {
  const { limb, slab } = craft(b), W = 0.215, D = 0.205, seat = 0.455
  for (const s of [-1, 1]) {
    limb([[s * W, seat - 0.02, -D, 0.046], [s * W, 0.3, -D, 0.043], [s * (W + 0.012), 0.03, -D - 0.014, 0.032], [s * (W + 0.013), 0, -D - 0.015, 0.036]], teinte)
    // Back legs run on into the uprights.
    limb([
      [s * (W + 0.01), 0, D + 0.05, 0.037], [s * (W + 0.008), 0.05, D + 0.043, 0.034], [s * W, 0.3, D + 0.004, 0.043], [s * W, seat, D, 0.046],
      [s * W, 0.72, D + 0.03, 0.041], [s * (W - 0.006), 0.96, D + 0.075, 0.037], [s * (W - 0.01), 1.12, D + 0.118, 0.034],
    ], teinte)
    b.lathe(s * (W - 0.01), 1.118, D + 0.118, [[0, 0.017], [0.008, 0.024], [0.02, 0.021], [0.034, 0.008], [0.037, 0.001]], brass, GOLD, 14)
    for (const z of [-D, D]) b.box(s * W, seat - 0.075, z, 0.052, 0.012, 0.052, brass, 0.002, GOLD)
    b.box(s * W, 0.19, 0, 0.026, 0.03, 2 * D, tint(teinte, 0.86), 0.004, WOOD)
    b.box(s * W, seat - 0.042, 0, 0.032, 0.07, 2 * D, tint(teinte, 0.94), 0.005, WOOD)
  }
  b.box(0, 0.19, 0.02, 2 * W, 0.026, 0.028, tint(teinte, 0.86), 0.004, WOOD)
  for (const z of [-D, D]) b.box(0, seat - 0.042, z, 2 * W, 0.07, 0.032, tint(teinte, 0.94), 0.005, WOOD)
  // Cane: strips over and under, a shade darker where somebody sits.
  const n = 13
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = ((i + 0.5) / n - 0.5) * 2 * (W - 0.012), z = ((j + 0.5) / n - 0.5) * 2 * (D - 0.012), worn = 1 - usure * 0.3 * Math.exp(-(x * x + z * z) * 40)
    const w = (2 * (W - 0.012)) / n, d = (2 * (D - 0.012)) / n, over = (i + j) % 2
    b.box(x, seat - 0.012 - 0.012 * usure * Math.exp(-(x * x + z * z) * 30), z, over ? w * 1.02 : w * 0.8, 0.009 + (over ? 0.003 : 0), over ? d * 0.8 : d * 1.02, tint(cane, (over ? 1.03 : 0.9) * worn * (0.95 + 0.08 * wild(i * 13 + j))), 0, CLOTH)
  }
  slab(0, seat - 0.004, -D - 0.004, 2 * W + 0.05, 0.022, 0.034, teinte, { r: 0.01, lip: 0.005 })
  for (const s of [-1, 1]) slab(s * (W + 0.004), seat - 0.004, 0, 0.034, 0.022, 2 * D + 0.03, teinte, { r: 0.01, lip: 0.005 })
  // The back follows the bow of the uprights.
  const bow = (y) => D + (y < 0.72 ? 0.03 * ((y - seat) / 0.265) : y < 0.96 ? 0.03 + 0.045 * ((y - 0.72) / 0.24) : 0.075 + 0.043 * ((y - 0.96) / 0.16))
  const board = (y0, y1, w, color, thick = 0.018) => {
    const rows = array(6, (i) => y0 + ((y1 - y0) * i) / 5)
    for (const s of [-1, 1]) b.skin(rows.map((y) => array(5, (k) => V((k / 2 - 1) * (w / 2) * -s, y, bow(y) + (s * thick) / 2 + 0.008 * (k / 2 - 1) ** 2))), (i, k) => tint(color, 0.97 + 0.04 * wild(i * 5 + k)), WOOD, true, false)
    for (const s of [-1, 1]) b.skin(rows.map((y) => [V((s * w) / 2, y, bow(y) - s * thick / 2 + 0.008), V((s * w) / 2, y, bow(y) + s * thick / 2 + 0.008)]), tint(color, 0.8), WOOD, false, false)
    for (const [y, s] of [[y0, -1], [y1, 1]]) b.box(0, y, bow(y) + 0.004, w, 0.004, thick + 0.008, tint(color, 0.85), 0, WOOD)
  }
  board(1.02, 1.115, 2 * W + 0.06, teinte, 0.026)
  board(0.56, 0.595, 2 * W, tint(teinte, 0.94), 0.022)
  board(0.6, 1.018, 0.2, tint(teinte, 1.12))
  for (const s of [-1, 1]) for (const k of [0.62, 0.86]) b.pipe(array(5, (i) => V(s * W * k, 0.595 + (0.425 * i) / 4, bow(0.595 + (0.425 * i) / 4))), 0.0068, tint(teinte, 0.9), WOOD, 6)
  b.place(0, 0.82, bow(0.82) - 0.01, [0.19, 0, 0], () => rosace(b, 0, 0, 0, 0.072))
  if (coussin) {
    slab(0, seat + 0.028, 0, 2 * W - 0.02, 0.055, 2 * D - 0.03, coussin, { r: 0.07, lip: 0.024, k: 4, mat: CLOTH })
    b.ball(0, seat + 0.05, 0, 0.012, 0.006, 0.012, tint(coussin, 0.6), CLOTH, 8)
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.pipe([V(x * (W - 0.03), seat + 0.03, z * (D - 0.03)), V(x * (W + 0.02), seat + 0.012, z * (D + 0.012)), V(x * (W + 0.03), seat - 0.05, z * (D + 0.012))], 0.004, tint(coussin, 0.75), CLOTH, 5)
  }
}

// A square inkwell of blue black stone in its tray, with a brush. `encre` shines
// when it is tilted: river silt. Under it, a paper label nobody reads tonight.
export function encrierDans(b, { niveau = 1, brille = false, pinceau = true, etiquette = false } = {}) {
  const { slab } = craft(b), stone = brille ? 0x2c3448 : 0x3a3634
  if (etiquette) {
    b.box(0, 0.001, 0, 0.052, 0.002, 0.03, 0xf1e5c4, 0, CLOTH)
    b.box(0, 0.0004, 0, 0.034, 0.0022, 0.004, 0x3a2a4c, 0, CLOTH)
  }
  slab(0, 0.007, 0, 0.128, 0.012, 0.128, dark, { r: 0.012, lip: 0.004, k: 3 })
  // The body, a bevelled cube with a round mouth.
  const rows = [[0.013, 0.043, 0.012], [0.018, 0.048, 0.012], [0.062, 0.05, 0.013], [0.075, 0.045, 0.016], [0.081, 0.034, 0.028]]
  const corner = (h, e, r) => array(32, (i) => {
    const a = (i / 32) * TAU + PI / 4, c = cos(a), s = sin(a), k = Math.min(1 / Math.max(Math.abs(c), Math.abs(s)), 1.42 - r * 9)
    return V(e * c * k, h, e * s * k)
  })
  b.skin(rows.map(([h, e, r]) => corner(h, e, r)), (i, j) => tint(stone, 0.92 + 0.1 * wild(i * 7 + (j % 32))), STONE)
  b.lathe(0, 0.08, 0, [[0, 0.036], [0.004, 0.032], [0.009, 0.03], [0.011, 0.026], [0.004, 0.0235], [-0.03, 0.0225]], (_, j) => (j > 2 ? tint(stone, 0.6) : brass), METAL, 26)
  if (niveau > 0) b.lathe(0, 0.052 + 0.03 * niveau, 0, [[0, 0.0232], [0.0004, 0.012], [0.0005, 0]], brille ? 0x5b46b4 : 0x15131a, WATER, 24)
  for (const s of [-1, 1]) b.box(s * 0.05, 0.043, 0, 0.004, 0.018, 0.03, tint(brass, 0.9), 0.001, GOLD)
  if (pinceau) b.place(0.078, 0.02, 0.01, [0, 0.12, 0], () => {
    b.pipe([V(0, 0, 0.09), V(0, 0.001, 0), V(0, 0, -0.05)], [0.0032, 0.0042, 0.0038], 0x9c7a44, WOOD, 7)
    b.pipe([V(0, 0, -0.05), V(0, 0, -0.057)], 0.005, brass, METAL, 8)
    b.pipe([V(0, 0, -0.057), V(0, 0, -0.072), V(0.001, -0.002, -0.09)], [0.0046, 0.0052, 0.0006], 0x231d24, CLOTH, 8)
  })
}

// The plate: pale glaze, a painted rim of twelve strokes, and half a lemon that
// somebody has squeezed over a thumb.
export function assietteDans(b, { citron = true, trait = 0x466a8c } = {}) {
  b.lathe(0, 0, 0, [[0.006, 0.0], [0.004, 0.045], [0, 0.047], [0, 0.056], [0.006, 0.058], [0.011, 0.086], [0.022, 0.113], [0.026, 0.115], [0.027, 0.111], [0.016, 0.084], [0.0115, 0.06], [0.0105, 0]], (_, j) => (j === 8 || j === 9 ? 0xdfe6de : 0xeef0e6), STONE, 40)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU, at = (r, d) => V(r * sin(a + d), r < 0.1 ? 0.0225 : 0.0272, r * cos(a + d))
    b.pipe([at(0.096, -0.05), at(0.103, 0.02), at(0.108, 0.09)], [0.0014, 0.0026, 0.0008], trait, STONE, 5)
  }
  if (!citron) return
  b.place(0.03, 0.0125, -0.012, [0.12, 0.7, -0.18], () => {
    b.lathe(0, 0, 0, [[0, 0.006], [0.004, 0.019], [0.014, 0.0275], [0.022, 0.0285], [0.0225, 0.026]], (_, j) => (j < 4 ? 0xeec22e : 0xf6eecb), CLOTH, 22, (p, a, j) => { if (j < 4) { p.x *= 1 + 0.02 * sin(a * 9 + j); p.z *= 1 + 0.02 * cos(a * 7) } })
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU, q = (r, d, y) => V(r * sin(a + d), y, r * cos(a + d))
      b.tri(q(0.003, 0, 0.0195), q(0.0245, -0.3, 0.0215), q(0.0245, 0.3, 0.0215), tint(0xf0cf4e, 0.94 + 0.1 * wild(i)), WATER)
    }
  })
  for (const [x, z, r] of [[-0.03, 0.02, 0.0036], [-0.012, 0.038, 0.0028], [-0.044, -0.008, 0.0024]]) b.ball(x, 0.0122, z, r, 0.0014, r, 0xf2e6a0, WATER, 8)
}

// A handleless cup. `plein` is tea, `mot` a folded paper left inside.
export function tasseDans(b, x = 0, y = 0, z = 0, { teinte = 0x7f9a86, plein = false, mot = false } = {}) {
  b.lathe(x, y, z, [[0, 0.018], [0.004, 0.021], [0.007, 0.02], [0.018, 0.031], [0.045, 0.036], [0.058, 0.0365], [0.0595, 0.034], [0.045, 0.0325], [0.014, 0.022], [0.011, 0]], (_, j) => (j > 4 ? tint(teinte, 1.28) : j === 3 ? teinte : tint(teinte, 0.92)), STONE, 22)
  if (plein) b.lathe(x, y + 0.05, z, [[0, 0.0332], [0.0004, 0.014], [0.0005, 0]], 0x9a6a2a, WATER, 20)
  if (mot) b.place(x, y + 0.04, z, [0.5, 0.6, 0.12], () => {
    b.box(0, 0.012, 0, 0.034, 0.05, 0.002, 0xf7efd8, 0, CLOTH)
    b.box(0.004, 0.016, 0.003, 0.03, 0.044, 0.002, 0xeadfc0, 0, CLOTH)
  })
}
// The tray of twelve, on a cloth, with room for a pot in the middle.
export function plateauDans(b, { tasses = 12, plein = true, vide = -1 } = {}) {
  const { slab } = craft(b)
  slab(0, 0.016, 0, 0.62, 0.018, 0.44, lacquer, { r: 0.06, lip: 0.006, k: 5 })
  for (const s of [-1, 1]) {
    b.box(0, 0.036, s * 0.212, 0.52, 0.03, 0.013, tint(lacquer, 1.15), 0.004, WOOD)
    b.box(s * 0.302, 0.036, 0, 0.013, 0.03, 0.32, tint(lacquer, 1.15), 0.004, WOOD)
    b.pipe([V(s * 0.306, 0.045, -0.07), V(s * 0.33, 0.082, -0.045), V(s * 0.336, 0.09, 0), V(s * 0.33, 0.082, 0.045), V(s * 0.306, 0.045, 0.07)], 0.0075, brass, METAL, 7)
  }
  for (let i = 0; i < tasses; i++) {
    const a = (i / 12) * TAU, x = 0.225 * sin(a), z = 0.142 * cos(a)
    tasseDans(b, x, 0.026, z, { teinte: [0x7f9a86, 0x8a7f9a, 0xa8835e, 0x6f8fa3][i % 4], plein: plein && i !== vide, mot: i === vide })
  }
}

const solo = (draw) => (parent, mat, options) => {
  const g = group(parent), b = new Batch()
  draw(b, options)
  b.mesh(g, mat)
  return g
}
// What the others take. Each one steals what they lack themselves.
function coussinDans(b, { couleur = 0x3f6a80 } = {}) {
  const n = 25, m = 9, puff = (u, v) => 0.052 * (1 - Math.abs(u) ** 5) * (1 - Math.abs(v) ** 5) + 0.006
  for (const s of [1, -1]) {
    const grid = array(n, (i) => array(m * 2, (j) => { const u = (i / (n - 1)) * 2 - 1, v = ((s > 0 ? j : 2 * m - 1 - j) / (2 * m - 1)) * 2 - 1, dip = 1 - 0.5 * Math.exp(-(u * u + v * v) * 9); return V(u * 0.21 * (1 - 0.05 * v * v), 0.055 + s * puff(u, v) * dip, v * 0.2 * (1 - 0.05 * u * u)) }))
    b.skin(grid, (i, j) => tint(couleur, 0.9 + 0.12 * ((i + j) % 2)), CLOTH, true, false)
  }
  b.ball(0, 0.085, 0, 0.012, 0.008, 0.012, 0xe0c070, CLOTH, 8)
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.lathe(x * 0.205, 0.02, z * 0.195, [[0, 0.016], [0.02, 0.012], [0.035, 0.016], [0.05, 0.004]], 0xe0c070, CLOTH, 8)
}
function sablierDans(b) {
  for (const y of [0, 0.232]) b.lathe(0, y, 0, [[0, 0.001], [0.001, 0.07], [0.012, 0.076], [0.02, 0.07], [0.021, 0.001]], lacquer, WOOD, 22)
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; b.lathe(0.06 * cos(a), 0.02, 0.06 * sin(a), [[0, 0.008], [0.05, 0.006], [0.106, 0.01], [0.16, 0.006], [0.212, 0.008]], brass, GOLD, 8) }
  b.lathe(0, 0.022, 0, [[0, 0.03], [0.02, 0.043], [0.06, 0.042], [0.098, 0.009], [0.108, 0.006], [0.118, 0.009], [0.156, 0.042], [0.19, 0.043], [0.208, 0.03]], 0xcfe0dc, GLASS, 20)
  b.lathe(0, 0.026, 0, [[0, 0.028], [0.02, 0.036], [0.036, 0.026], [0.052, 0.001]], 0xe9c98a, SOIL, 16)
}
// The hammer that opens and closes a debate, on its block. The head is worn on one
// side only: the side that says no.
function marteauDans(b) {
  b.lathe(0, 0, 0, [[0, 0.001], [0.001, 0.07], [0.012, 0.078], [0.022, 0.07], [0.026, 0.056], [0.027, 0.001]], lacquer, WOOD, 26)
  b.pipe(array(26, (i) => V(0.066 * cos((i / 25) * TAU), 0.0245, 0.066 * sin((i / 25) * TAU))), 0.0025, brass, GOLD, 6)
  b.place(0, 0.066, 0, [0, 0.5, PI / 2], () => {
    b.lathe(0, -0.062, 0, [[0, 0.001], [0.001, 0.03], [0.006, 0.036], [0.022, 0.037], [0.028, 0.031], [0.044, 0.028], [0.08, 0.028], [0.096, 0.031], [0.102, 0.037], [0.12, 0.036], [0.124, 0.032], [0.125, 0.001]], (i, j) => tint(0x6b3a26, 0.94 + 0.1 * wild(j * 3 + i)), WOOD, 24)
    for (const y of [-0.036, 0.036]) b.lathe(0, y - 0.004, 0, [[0, 0.03], [0.001, 0.033], [0.007, 0.033], [0.008, 0.03]], brass, GOLD, 24)
  })
  b.place(0, 0.066, 0, [PI / 2, 0, 0], () => b.place(0, 0, 0, [0, 0, -0.5], () => b.lathe(0, 0.02, 0, [[0, 0.011], [0.06, 0.0095], [0.13, 0.012], [0.17, 0.0145], [0.196, 0.015], [0.206, 0.011], [0.21, 0.001]], 0x4a281c, WOOD, 14)))
}
function sceauDans(b) {
  b.box(0, 0.035, 0, 0.07, 0.07, 0.07, 0x9db5a4, 0.008, STONE)
  b.box(0, 0.004, 0, 0.062, 0.01, 0.062, 0xa8322a, 0.002, STONE)
  // A sleeping cat on top, thumbed smooth.
  b.ball(0, 0.085, 0.004, 0.03, 0.02, 0.026, 0xaec4b2, STONE, 14)
  b.ball(-0.018, 0.09, -0.02, 0.015, 0.013, 0.014, 0xaec4b2, STONE, 12)
  for (const x of [-0.027, -0.011]) b.lathe(x, 0.099, -0.02, [[0, 0.005], [0.01, 0.0005]], 0xaec4b2, STONE, 6)
}
function biscuitsDans(b) {
  b.box(0, 0.05, 0, 0.24, 0.1, 0.16, 0xb0563a, 0.012, METAL)
  b.box(0, 0.106, 0, 0.246, 0.02, 0.166, 0x8a3a2a, 0.008, METAL)
  for (let i = 0; i < 5; i++) b.lathe(-0.08 + i * 0.04, 0.05, -0.081, [[0, 0.0005]], brass, GOLD, 4)
  b.place(0, 0.05, -0.081, [PI / 2, 0, 0], () => b.lathe(0, -0.003, 0, [[0, 0.001], [0.001, 0.034], [0.006, 0.034], [0.007, 0.001]], 0xe3bf82, CLOTH, 16))
}
function reglementDans(b) {
  b.box(0, 0.026, 0, 0.2, 0.04, 0.28, 0xe9dcb6, 0.002, CLOTH)
  for (const y of [0.004, 0.049]) b.box(0.004, y, 0, 0.214, 0.007, 0.294, 0x5a3a30, 0.003, CLOTH)
  b.box(-0.101, 0.026, 0, 0.008, 0.05, 0.294, tint(0x5a3a30, 0.8), 0.003, CLOTH)
  for (const z of [-0.1, -0.03, 0.04, 0.11]) b.box(-0.105, 0.026, z, 0.004, 0.052, 0.006, 0xe0c070, 0, CLOTH)
  b.box(0.02, 0.0535, -0.02, 0.09, 0.002, 0.15, 0xe9dcb6, 0, CLOTH)
}
export const coussin = solo(coussinDans), sablier = solo(sablierDans), marteau = solo(marteauDans), sceau = solo(sceauDans), biscuits = solo(biscuitsDans), reglement = solo(reglementDans)
// A round loaf, scored. An egg in a cloth, that has insisted on coming.
function painDans(b) {
  b.lathe(0, 0, 0, [[0, 0.07], [0.008, 0.088], [0.03, 0.1], [0.055, 0.088], [0.075, 0.055], [0.083, 0.001]], (i, j) => tint(j > 2 ? 0xb8743a : 0xd09a58, 0.94 + 0.08 * wild(i + j)), CLOTH, 24)
  for (const s of [-1, 0, 1]) b.pipe(array(7, (i) => { const x = (i / 6 - 0.5) * 0.12, d = Math.hypot(x, s * 0.03); return V(x, 0.0835 - d * d * 7.2, s * 0.03) }), array(7, (i) => 0.0015 + 0.004 * sin((i / 6) * PI)), 0xf0d8a4, CLOTH, 6)
}
function oeufDans(b) {
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; b.pipe([V(0.072 * cos(a), 0.016, 0.072 * sin(a)), V(0.076 * cos(a + 0.45), 0.03, 0.076 * sin(a + 0.45)), V(0.068 * cos(a + 0.85), 0.017, 0.068 * sin(a + 0.85))], [0.018, 0.023, 0.017], i % 2 ? 0xc25a4a : 0xd98a76, CLOTH, 8) }
  b.lathe(0, 0, 0, [[0.004, 0.075], [0.012, 0.06], [0.014, 0.001]], 0xb04c40, CLOTH, 20)
  b.lathe(0, 0.012, 0, [[0, 0.001], [0.004, 0.02], [0.018, 0.036], [0.036, 0.041], [0.056, 0.036], [0.074, 0.023], [0.084, 0.008], [0.086, 0.001]], 0xf2e4d2, STONE, 22)
}
export const pain = solo(painDans), oeuf = solo(oeufDans), tasse = solo((b, o) => tasseDans(b, 0, 0, 0, o))
export const chaise = solo(chaiseDans), encrier = solo(encrierDans), assiette = solo(assietteDans), plateauTasses = solo(plateauDans)
export const larcins = { chaise, encrier, assiette }
// The shawl of the one who cooks: thrown over the shoulders of a coat rack. Its
// origin is the pivot of a chest, its shoulders 54 cm above. Wool, two rows of
// mending, a fringe, and one corner that hangs lower.
function chaleDans(b) {
  const n = 46, m = 11, laine = 0xb4563f, clair = 0xe6c79a, ouvre = 0.34
  const at = (u, v) => {
    const a = PI + mix(ouvre, TAU - ouvre, u), pli = v * v * (0.02 * sin(u * 41) + 0.012 * sin(u * 23 + 1.3)), coin = 0.09 * v * Math.exp(-(((u - 0.5) * 5) ** 2))
    const e = [[0.088, 0.102, 0.566], [0.15, 0.126, 0.556], [0.232, 0.147, 0.522], [0.282, 0.165, 0.43], [0.298, 0.183, 0.3], [0.31, 0.198, 0.16]], q = v * (e.length - 1), i = Math.min(e.length - 2, Math.floor(q)), f = q - i, c = [0, 1, 2].map((k) => mix(e[i][k], e[i + 1][k], f * f * (3 - 2 * f)))
    return V((c[0] + pli) * sin(a), c[2] - coin + 0.02 * v * sin(u * 9), (c[1] + pli) * cos(a))
  }
  const grille = array(n + 1, (i) => array(m + 1, (j) => at(i / n, j / m)))
  const ton = (i, j) => tint(j === 7 || j === 9 ? clair : laine, 0.9 + 0.14 * wild(i * 7 + j * 3))
  b.skin(grille, ton, CLOTH, true, false)
  b.skin(grille.map((r) => r.map((p) => V(p.x * 0.975, p.y - 0.004, p.z * 0.965)).reverse()), (i, j) => tint(laine, 0.62), CLOTH, true, false)
  for (let i = 0; i <= n; i += 1) { const p = at(i / n, 1); b.pipe([p, V(p.x * 1.02, p.y - 0.03, p.z * 1.02), V(p.x * 1.01, p.y - 0.062 - 0.012 * wild(i), p.z * 1.01)], array(3, (k) => 0.0042 - 0.0009 * k), i % 3 ? laine : clair, CLOTH, 5) }
  for (const u of [0, 1]) b.pipe(array(m + 1, (j) => at(u, j / m)), 0.006, tint(laine, 0.8), CLOTH, 6)
}
export const chale = solo(chaleDans)
