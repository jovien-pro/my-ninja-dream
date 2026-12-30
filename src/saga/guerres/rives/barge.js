import { Group } from 'three'
import { Batch, CLOTH, GOLD, METAL, TAU, V, WOOD, array, cos, sin, tint } from '../../../geo.js'
import { latte } from '../armee/flotte.js'

// The barge of Rinô: seven metres of flat boat that carried gravel all its life,
// with restaurant tables stood up on its sides and three stretchers inside. It
// faces -Z and sits on the water at y = 0. No lamp anywhere.
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const L = 3.5, W = 1.18, tar = 0x2a2523, wood = 0x7a5735, cedar = 0xb07f4a, rope = 0xd2bd8c, iron = 0x4b5159
export const MANTELETS = [-1, 1].flatMap((s) => [-1.72, 0, 1.72].map((z) => ({ s, z })))
export const BRANCARDS = [{ x: -0.55, z: -0.9 }, { x: 0.55, z: -0.9 }, { x: 0, z: 1.25 }]
// `murs`: how many tables stand on her sides. g.murs[i].visible puts one up.
export function barge(parent, celMat, { murs = 6 } = {}) {
  const g = new Group(), b = new Batch(), N = 20, us = array(N + 1, (i) => -1 + (2 * i) / N)
  // A punt: straight sides, both ends lifted, square bow and stern.
  const leve = (u) => 0.34 * Math.max(0, (Math.abs(u) - 0.62) / 0.38) ** 1.7, large = (u) => W - 0.13 * Math.max(0, (Math.abs(u) - 0.55) / 0.45) ** 2
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const y0 = -0.24 + 0.24 * k, y1 = y0 + 0.235
      latte(b, us.map((u) => { const x = large(u) + 0.02 * k, l = leve(u) * (1 - 0.28 * k); return [V(s * (x + 0.022), y0 + l, u * L), V(s * (x + 0.03), y1 + l, u * L), V(s * (x - 0.02), y1 + l, u * L), V(s * (x - 0.024), y0 + l, u * L)] }), (i, j) => tint(k ? wood : tar, 0.86 + 0.24 * wave(k * 9 + j * 0.37 + s)))
      for (let j = 1; j < N; j += 2) b.ball(s * (large(us[j]) + 0.02 * k + 0.03), y0 + 0.12 + leve(us[j]), us[j] * L, 0.011, 0.011, 0.011, iron, METAL, 6)
    }
    latte(b, us.map((u) => { const x = large(u) + 0.05, y = 0.47 + leve(u) * 0.44; return [V(s * (x + 0.05), y, u * L), V(s * (x + 0.05), y + 0.045, u * L), V(s * (x - 0.09), y + 0.045, u * L), V(s * (x - 0.09), y, u * L)] }), (i, j) => tint(wood, 1.02 + 0.16 * wave(j + s * 3)))
    for (const z of [-2.55, 2.55]) { b.lathe(s * (W + 0.02), 0.5, z, [[0, 0.05], [0.16, 0.043], [0.19, 0.06], [0.23, 0.056], [0.25, 0.02]], tint(wood, 0.7), WOOD, 12); b.pipe(array(25, (i) => { const a = (i * TAU) / 8; return V(s * (W + 0.02) + 0.06 * cos(a), 0.55 + 0.004 * i, z + 0.06 * sin(a)) }), 0.013, rope, CLOTH, 6) }
  }
  for (let k = 0; k < 6; k++) latte(b, us.map((u) => { const w = large(u) - 0.02, a = -w + (2 * w * k) / 6 + 0.004, c = -w + (2 * w * (k + 1)) / 6 - 0.004, y = -0.22 + leve(u); return [V(a, y - 0.03, u * L), V(c, y - 0.03, u * L), V(c, y, u * L), V(a, y, u * L)] }), (i, j) => tint(wood, 0.62 + 0.2 * wave(k * 5 + j)))
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) b.box(0, 0.17 + 0.17 * k, s * (L - 0.02 - 0.03 * k), 2 * large(1) + 0.08, 0.16, 0.045, tint(k ? wood : tar, 0.9 + 0.2 * wave(k + s)), 0.008, WOOD)
  // The floor, high enough for dry blankets.
  for (let k = 0; k < 15; k++) b.box(0, 0.07, -2.45 + 0.35 * k, 2 * W - 0.1, 0.03, 0.335, tint(0x9c7446, 0.72 + 0.34 * wave(k * 3)), 0.006, WOOD)
  for (const z of [-2.0, -0.86, 0.86, 2.0]) for (const s of [-1, 1]) b.box(s * (W - 0.05), 0.26, z, 0.06, 0.5, 0.075, tint(wood, 0.74), 0.01, WOOD)
  // Tables on their side, tied at the feet with whatever there was.
  const mur = new Batch(), un = new Group()
  for (let k = 0; k < 4; k++) mur.box(0, -0.32 + 0.213 * k, 0, 0.034, 0.207, 1.6, tint(cedar, 0.84 + 0.22 * wave(k + 1)), 0.007, WOOD)
  for (const q of [-0.62, 0.62]) { mur.box(-0.04, 0, q, 0.036, 0.74, 0.07, tint(cedar, 0.64), 0.006, WOOD); for (const y of [-0.32, 0.32]) mur.box(-0.2, y, q, 0.3, 0.06, 0.06, tint(cedar, 0.58), 0.01, WOOD) }
  for (const q of [-0.62, 0.62]) mur.pipe(array(17, (i) => { const a = (i * TAU) / 8; return V(-0.05 + 0.05 * cos(a), -0.35 + 0.05 * sin(a), q + 0.045 + 0.003 * i) }), 0.01, rope, CLOTH, 5)
  mur.mesh(un, celMat)
  // Stretchers: two poles, a sail, a blanket folded in four at the feet.
  BRANCARDS.forEach(({ x, z }, k) => {
    for (const s of [-1, 1]) b.pipe([V(x + s * 0.3, 0.27, z - 1.1), V(x + s * 0.3, 0.27, z + 1.1)], 0.022, tint(wood, 1.2), WOOD, 8)
    for (const q of [-0.82, 0.82]) { b.box(x, 0.17, z + q, 0.66, 0.05, 0.05, tint(wood, 0.8), 0.008, WOOD); for (const s of [-1, 1]) b.box(x + s * 0.3, 0.13, z + q, 0.05, 0.12, 0.05, tint(wood, 0.8), 0.008, WOOD) }
    b.skin(array(9, (j) => array(9, (i) => { const u = -1 + i / 4, w = -1 + j / 4; return V(x + u * 0.31, 0.285 - 0.07 * (1 - u * u) * (0.6 + 0.4 * (1 - w * w)), z + w * 0.92) })).reverse(), () => tint([0xc9c0a6, 0xb9b29c, 0xd0c4a4][k], 1), CLOTH, false, false)
    for (let q = 0; q < 3; q++) b.box(x, 0.27 + 0.034 * q, z + 0.68, 0.46, 0.034, 0.26, tint([0x7d8a86, 0x93604a, 0x4d5a6b][k], 0.9 + 0.08 * q), 0.014, CLOTH)
  })
  // A crate of bandages, a bucket, and the small bell on its bent rod.
  b.box(-0.72, 0.22, 2.55, 0.42, 0.28, 0.3, 0xa8743f, 0.012, WOOD)
  for (let i = 0; i < 6; i++) b.lathe(-0.84 + 0.12 * (i % 3), 0.36, 2.48 + 0.13 * ((i / 3) | 0), [[0, 0.05], [0.07, 0.052], [0.072, 0.004]], 0xece4cf, CLOTH, 12)
  b.lathe(0.75, 0.085, 2.5, [[0, 0.11], [0.02, 0.115], [0.25, 0.145], [0.255, 0.13], [0.06, 0.1]], tint(cedar, 0.9), WOOD, 16)
  const rod = array(12, (i) => { const k = i / 11; return V(0.4 * sin(k * 1.4) * k, 0.5 + 1.25 * k - 0.2 * k ** 5, -3.2 - 0.1 * k) })
  b.pipe(rod, array(12, (i) => 0.017 - 0.0008 * i), iron, METAL, 7)
  b.mesh(g, celMat)
  const c = new Batch(), cloche = new Group()
  c.pipe([V(0, 0, 0), V(0, -0.05, 0)], 0.005, rope, CLOTH, 5)
  c.lathe(0, -0.19, 0, [[0, 0.072], [0.006, 0.075], [0.03, 0.06], [0.09, 0.046], [0.125, 0.026], [0.14, 0.008]], 0xc79a45, GOLD, 20)
  c.ball(0, -0.195, 0, 0.016, 0.02, 0.016, iron, METAL, 8)
  c.mesh(cloche, celMat)
  cloche.position.copy(rod.at(-1))
  g.add(cloche)
  parent?.add(g)
  const debout = MANTELETS.map(({ s, z }, i) => {
    const m = i ? un.clone() : un
    m.position.set(s * (W + 0.03), 0.92, z)
    m.rotation.set(0, s > 0 ? 0 : Math.PI, -0.09)
    m.visible = i < murs
    g.add(m)
    return m
  })
  return Object.assign(g, { cloche, murs: debout })
}
