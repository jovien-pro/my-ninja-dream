import * as T from 'three'
import { Batch, V, WOOD, CLOTH, GOLD, STONE, TAU, array, tint, group } from '../../../geo.js'
import { cord } from '../../epreuves/action/shapes.js'
import { plancher, canne, ligature } from './decor.js'

// The bamboo course over the river. Everything is lashed, nothing is nailed.
const river = -0.62
export function plateforme(parent, mat, { x, z, w, d, y, along = 'x', pieds = true, i = 0 }) {
  const g = group(parent, x, y, z), b = new Batch()
  plancher(b, w, d, { along, legs: pieds ? y - river + 0.5 : 0, i })
  b.mesh(g, mat)
  return g
}
// Straw sack as tall as a door, hung from a gantry, that sweeps the path.
export function traversin(parent, mat, { x, z, y, i = 0 }) {
  const g = group(parent, x, y, z), b = new Batch(), h = 6.4
  for (const s of [-1, 1]) {
    canne(b, V(0, -y + river, s * 5.1), V(0, h + 0.3, s * 3.6), 0.1, i + s)
    canne(b, V(-0.9, -y + river, s * 4.9), V(0, h * 0.62, s * 4.1), 0.06, i + s * 2)
    ligature(b, V(0, h, s * 3.66), 0.15, 'y')
  }
  canne(b, V(0, h, -4.3), V(0, h, 4.3), 0.1, i + 5)
  for (const s of [-0.22, 0.22]) ligature(b, V(0, h, s), 0.14, 'z')
  b.mesh(g, mat)
  const swing = group(g, 0, h, 0), q = new Batch()
  for (const s of [-1, 1]) cord(q, [V(0, 0, s * 0.2), V(0, -1.6, s * 0.12), V(0, -3.1, s * 0.05)], 0.03, 0xcaa45c)
  q.lathe(0, -6.05, 0, [[0, 0.02], [0.05, 0.3], [0.2, 0.46], [0.6, 0.52], [1.3, 0.5], [2, 0.52], [2.6, 0.46], [2.85, 0.28], [3, 0.09]], (a, j) => tint(0xd2b064, 0.82 + 0.2 * Math.sin(a * 2.1 + j) ** 2), CLOTH, 20)
  for (const r of [0.55, 1.3, 2.05, 2.6]) for (let k = 0; k < 2; k++) q.lathe(0, -6.05 + r + k * 0.07, 0, [[-0.03, 0.51], [0, 0.545], [0.03, 0.51]], k ? 0xa8392b : 0x8c5a36, CLOTH, 20)
  for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; q.pipe([V(0.3 * Math.sin(a), -6, 0.3 * Math.cos(a)), V(0.4 * Math.sin(a + 0.1), -6.22, 0.4 * Math.cos(a + 0.1))], 0.012, 0xc9a552, CLOTH, 4) }
  q.mesh(swing, mat)
  return { root: g, swing }
}
// Long plank on a block. `set(k)`: -1 one end down, 1 the other.
export function bascule(parent, mat, { x, z, y, demi = 2.7 }) {
  const g = group(parent, x, y, z), b = new Batch()
  for (const s of [-1, 1]) b.skin([[-0.75, 0], [0, 1.0], [0.75, 0]].map(([u, h]) => [V(s * 0.62, h, u), V(s * 0.46, h, u * 0.86)]), 0x7c4a2c, WOOD, true, true)
  b.box(0, 0.12, 0, 1.4, 0.24, 1.5, 0x65391f, 0.04, WOOD)
  canne(b, V(-0.8, 1.02, 0), V(0.8, 1.02, 0), 0.11, 3)
  b.mesh(g, mat)
  const beam = group(g, 0, 1.12, 0), q = new Batch()
  for (let i = -2; i <= 2; i++) canne(q, V(i * 0.19, 0.04, -demi), V(i * 0.19, 0.04, demi), 0.095, i + 20)
  for (const s of [-1, 1]) {
    canne(q, V(-0.56, -0.08, s * demi * 0.62), V(0.56, -0.08, s * demi * 0.62), 0.07, s)
    // A straw target at each end.
    q.lathe(0, 0.13, s * (demi - 0.5), [[0, 0.5], [0.05, 0.5], [0.06, 0.34], [0.062, 0.33], [0.064, 0.16], [0.066, 0.004]], (a, j) => (j === 2 || j === 3 ? 0xb8402c : j > 3 ? 0xf4ecd6 : 0xd9b867), CLOTH, 28)
  }
  q.mesh(beam, mat)
  return { root: g, beam, set(k) { beam.rotation.x = -k * Math.asin(0.98 / demi) } }
}
export function palissade(parent, mat, { x, z, y0, y1, d }) {
  const g = group(parent, x, 0, z), b = new Batch(), n = Math.round((d * 2) / 0.24)
  for (let k = 0; k <= n; k++) canne(b, V(0, y0 - 0.2, -d + k * 0.24), V(0, y1 - 0.12, -d + k * 0.24), 0.105, k * 3)
  for (const h of [0.2, 0.5, 0.82]) canne(b, V(-0.16, y0 + (y1 - y0) * h, -d - 0.1), V(-0.16, y0 + (y1 - y0) * h, d + 0.1), 0.07, h * 9)
  b.mesh(g, mat)
  return g
}
// Two masts, a yard, and a big wooden ring for the rope.
export function potence(parent, mat, { x, z, y, large = 4.4 }) {
  const g = group(parent, x, 0, z), b = new Batch()
  for (const s of [-1, 1]) {
    canne(b, V(0, river - 0.4, s * large), V(0, y + 0.7, s * large * 0.82), 0.15, s + 3)
    for (const q of [-1, 1]) canne(b, V(q * 2.1, river - 0.4, s * large * 1.05), V(0, y * 0.66, s * large * 0.88), 0.08, s * 3 + q)
    ligature(b, V(0, y + 0.3, s * large * 0.83), 0.2, 'y')
    // Pennants, to read the wind.
    const cloth = array(9, (i) => array(3, (j) => V(0.12 + i * 0.13, y + 0.62 - j * 0.2 * (1 - i / 9) - i * 0.03, s * large * 0.82 + 0.06 * Math.sin(i * 1.2))))
    b.skin(cloth, tint(0xb8402c, 0.95), CLOTH, true, false)
    b.skin(cloth.map((r) => [...r].reverse()), tint(0xb8402c, 0.8), CLOTH, true, false)
  }
  canne(b, V(0, y + 0.3, -large), V(0, y + 0.3, large), 0.13, 8)
  for (const s of [-0.2, 0.2]) cord(b, [V(0, y + 0.34, s), V(0, y + 0.12, s * 0.5)], 0.03, 0xcaa45c)
  b.pipe(array(25, (i) => V(0.2 * Math.cos((i / 24) * TAU), y - 0.02 + 0.2 * Math.sin((i / 24) * TAU), 0)), 0.045, 0xc49a4a, GOLD, 10)
  b.mesh(g, mat)
  return g
}
// The last board: heavy, tied with straw, raised like a drawbridge.
export function levis(parent, mat, { x, y, z, long = 5.3, w = 1.1 }) {
  const g = group(parent, x, y, z), b = new Batch()
  for (let i = 0; i < 6; i++) b.box(-w + (i + 0.5) * (w / 3), 0, -long / 2, w / 3 - 0.02, 0.13, long, tint(0x8a5a34, 0.88 + 0.05 * ((i * 7) % 4)), 0.02, WOOD)
  for (const k of [0.12, 0.5, 0.88]) b.box(0, 0.09, -long * k, w * 2 + 0.06, 0.08, 0.2, 0x5f3c22, 0.02, WOOD)
  for (const s of [-1, 1]) for (const k of [0.12, 0.88]) b.ball(s * (w - 0.14), 0.15, -long * k, 0.05, 0.035, 0.05, 0x3a3f46, STONE, 8)
  b.mesh(g, mat)
  return g
}
export { T }
