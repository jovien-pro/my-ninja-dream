import { V, array, tint, sin, cos, PI, TAU, WOOD, CLOTH, GOLD } from '../../../geo.js'
import { rings, spline, sweep } from '../../../loft.js'
import { turned } from '../../../yardScenes.js'
import { cream, dark, FLAT, gold, layered, red } from './manege.js'

const down = 0xf6efdf, beak = 0xe98a25
// The grand prize, at large since this morning. Faces -Z, like everybody.
export function duck(b) {
  const profile = [
    [0.4, 0.36, 0.39, 0.34, 0.012], [0.3, 0.33, 0.27, 0.25, 0.07], [0.17, 0.325, 0.14, 0.13, 0.135], [0.02, 0.34, 0.01, 0.085, 0.165],
    [-0.11, 0.36, -0.13, 0.1, 0.15], [-0.165, 0.41, -0.255, 0.2, 0.105], [-0.165, 0.48, -0.285, 0.34, 0.066], [-0.165, 0.56, -0.29, 0.45, 0.062],
    [-0.165, 0.64, -0.335, 0.52, 0.083], [-0.2, 0.7, -0.365, 0.58, 0.08], [-0.27, 0.715, -0.375, 0.63, 0.05], [-0.325, 0.69, -0.36, 0.66, 0.01],
  ]
  sweep(b, rings(spline(profile, 3), 16), (p) => (p.z > 0.24 ? tint(down, 0.93) : down), CLOTH)
  for (const s of [-1, 1]) {
    // Three folded rows of feathers, a wet black eye, a leg and its paddle.
    for (let i = 0; i < 3; i++) b.place(s * (0.142 - 0.012 * i), 0.265 - 0.045 * i, 0.03 + 0.05 * i, [0.24 + 0.1 * i, s * 0.12, 0], () => b.ball(0, 0, 0, 0.035, 0.062, 0.17 - 0.02 * i, tint(down, 1 - 0.07 * i), CLOTH, 10))
    b.ball(s * 0.071, 0.635, -0.295, 0.013, 0.018, 0.018, 0x1b1620, FLAT, 8)
    b.ball(s * 0.081, 0.642, -0.301, 0.004, 0.006, 0.006, 0xffffff, FLAT, 6)
    b.pipe([V(s * 0.07, 0.12, 0.03), V(s * 0.075, 0.02, 0.01)], 0.014, beak, WOOD, 6)
    b.face(V(s * 0.075, 0.018, 0.05), V(s * 0.075 + 0.06, 0.012, -0.09), V(s * 0.075, 0.012, -0.11), V(s * 0.075 - 0.06, 0.012, -0.09), beak, WOOD)
  }
  b.place(0, 0.6, -0.4, [0.12, 0, 0], () => {
    b.ball(0, 0.012, 0, 0.05, 0.02, 0.078, beak, WOOD, 10)
    b.ball(0, -0.012, 0.01, 0.043, 0.013, 0.062, tint(beak, 0.8), WOOD, 10)
  })
  // The ribbon says it all, to whoever looks closely enough.
  b.place(0, 0.4, -0.225, [-0.35, 0, 0], () => {
    turned(b, 0, 0, 0, [[-0.022, 0.082], [0, 0.09], [0.022, 0.08]], red, CLOTH, 16)
    for (const s of [-1, 1]) b.ball(s * 0.06, 0, -0.085, 0.05, 0.035, 0.018, red, CLOTH, 8)
    b.ball(0, 0, -0.095, 0.018, 0.02, 0.018, tint(red, 0.7), CLOTH, 6)
    b.place(0, -0.085, -0.1, [0.12, 0, 0], () => b.lathe(0, 0, 0, [[-0.05, 0.001, 0.001], [-0.04, 0.03, 0.006], [0, 0.045, 0.007], [0.04, 0.03, 0.006], [0.05, 0.001, 0.001]], gold, GOLD, 10))
  })
}
export function stool(b) {
  layered(b, 0, 0, 0, [[0, 0.5, gold], [0.05, 0.5, gold], [0.07, 0.42, red], [0.16, 0.2, red], [0.5, 0.15, gold], [0.56, 0.19, gold], [0.6, 0.16, red], [0.68, 0.2, red], [0.76, 0.44, gold], [0.86, 0.46, gold], [0.88, 0.43, cream]], WOOD, 24)
}
// Bamboo cage, its little door wide open.
export function cage(b) {
  const r = 0.34, h = 0.46, n = 18, open = 4
  b.lathe(0, 0, 0, [[0, r + 0.05], [0.04, r + 0.06], [0.07, r + 0.03]], dark, WOOD, 24)
  for (let i = 0; i < n; i++) {
    if (i < 2 || i > n - 2) continue
    const a = (i * TAU) / n + PI, at = (k, y) => V(k * r * sin(a), y, k * r * cos(a))
    b.pipe([at(1, 0.06), at(1, h), at(0.86, h + 0.15), at(0.5, h + 0.27), at(0.06, h + 0.31)], 0.011, 0xc99650, WOOD, 5)
  }
  for (const y of [0.12, 0.29, h]) b.pipe(array(open * 6, (i) => { const a = PI + 0.52 + (i * (TAU - 1.04)) / (open * 6 - 1); return V(r * sin(a), y, r * cos(a)) }), 0.013, 0xb27f3a, WOOD, 5)
  b.ball(0, h + 0.33, 0, 0.05, 0.05, 0.05, gold, GOLD, 8)
  b.ring(0, h + 0.43, 0, 0.06, 0.06, 0.012, gold, GOLD, 16, 6)
  b.place(-r * sin(0.52), 0.06, -r * cos(0.52), 1.05, () => {
    for (let i = 0; i < 5; i++) b.pipe([V(-0.02 - i * 0.07, 0, 0), V(-0.02 - i * 0.07, 0.38, 0)], 0.01, 0xc99650, WOOD, 5)
    for (const y of [0, 0.19, 0.38]) b.pipe([V(0, y, 0), V(-0.32, y, 0)], 0.013, 0xb27f3a, WOOD, 5)
  })
  // Straw, one feather, and a bowl nobody finished.
  for (let i = 0; i < 16; i++) b.tri(V(0.24 * sin(i * 2.4), 0.075, 0.24 * cos(i * 2.4)), V(0.24 * sin(i * 2.4) + 0.12 * cos(i), 0.09, 0.24 * cos(i * 2.4) + 0.12 * sin(i)), V(0.24 * sin(i * 2.4) + 0.02, 0.1, 0.24 * cos(i * 2.4)), 0xdcb466, CLOTH)
  b.lathe(0.12, 0.07, 0.1, [[0, 0.05], [0.05, 0.08], [0.045, 0.065]], 0x2c5a86, WOOD, 12)
}
// The cloth over it, pinched at the top by a ribbon.
export function shroud(b) {
  const folds = 12
  const cloth = [[-0.03, 0.47, 0.1], [0.06, 0.45, 0.08], [0.1, 0.44, 0.07], [0.42, 0.41, 0.045], [0.6, 0.35, 0.03], [0.74, 0.22, 0.02], [0.84, 0.07, 0.008], [0.9, 0.05, 0.006], [0.98, 0.11, 0.03], [1.02, 0.13, 0.05]].map(([y, r, w]) =>
    array(folds * 4, (i) => { const a = (i * TAU) / (folds * 4), k = r + w * sin(folds * a); return V(k * sin(a), y, k * cos(a)) }))
  b.skin(cloth.slice(0, 2), gold, CLOTH)
  b.skin(cloth.slice(1), (i) => tint(0x6c3b76, 0.92 + 0.16 * sin((i * PI) / 2)), CLOTH)
  turned(b, 0, 0.84, 0, [[-0.02, 0.075], [0.01, 0.088], [0.04, 0.07]], gold, CLOTH, 16)
  for (const s of [-1, 1]) b.ball(s * 0.1, 0.86, 0.07, 0.085, 0.045, 0.02, gold, CLOTH, 8)
}
