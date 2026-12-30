import { ShapeUtils, Vector2 } from 'three'
import { V, CLOTH, LIGHT } from '../../../geo.js'

// People against the light, seen for a second in a doorway: cut paper, feet at
// the origin, looking at the street. Each is a few outlines drawn through points.
const { max, hypot, round } = Math
// A closed curve through the points. A third number at 1 keeps the corner sharp.
function courbe(p) {
  const out = [], n = p.length, at = (i) => p[(i + n) % n]
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], k = max(2, round(hypot(c[0] - b[0], c[1] - b[1]) / 0.035))
    for (let j = 0; j < k; j++) {
      const t = j / k, f = (u) => { const m = b[2] ? c[u] - b[u] : (c[u] - a[u]) / 2, q = c[2] ? c[u] - b[u] : (d[u] - b[u]) / 2; return (2 * t ** 3 - 3 * t * t + 1) * b[u] + (t ** 3 - 2 * t * t + t) * m + (3 * t * t - 2 * t ** 3) * c[u] + (t ** 3 - t * t) * q }
      out.push([f(0), f(1)])
    }
  }
  return out
}
// The right half is enough for whoever stands straight.
const deux = (p, x = 0, y = 0, k = 1) => [...p, ...[...p].reverse().filter(([a]) => a > 0.001).map(([a, b, c]) => [-a, b, c])].map(([a, b, c]) => [x + a * k, y + b * k, c])
const pose = (p, x = 0, y = 0, k = 1, r = 0) => p.map(([a, b, c]) => [x + k * (a * Math.cos(r) - b * Math.sin(r)), y + k * (a * Math.sin(r) + b * Math.cos(r)), c])
// A head from the front, chin at the bottom, its neck going down into the collar.
const tete = [[0.052, -0.2], [0.043, -0.13], [0.062, -0.085], [0.083, -0.035], [0.088, 0.0], [0.098, 0.012], [0.096, 0.045], [0.088, 0.05], [0.084, 0.09], [0.05, 0.128], [0, 0.138]]
const court = [[0.09, 0.02], [0.1, 0.06, 1], [0.108, 0.11], [0.098, 0.135, 1], [0.085, 0.165], [0.055, 0.158, 1], [0.03, 0.182], [0, 0.166]]
const carre = [[0.118, -0.09, 1], [0.122, 0], [0.112, 0.09], [0.066, 0.146], [0, 0.156], [0, 0.02], [0.07, -0.03], [0.086, -0.095, 1]]
const jambe = [[0.012, 0.66, 1], [0.03, 0.4], [0.04, 0.12], [0.034, 0.05], [0.04, 0.0, 1], [0.15, 0.0, 1], [0.142, 0.036], [0.112, 0.09], [0.13, 0.32], [0.162, 0.66, 1]]
// A sleeve that hangs from the shoulder, and the hand under it.
const manche = [[-0.045, 0.02], [0.03, 0.03], [0.07, -0.05], [0.09, -0.27], [0.115, -0.47, 1], [0.0, -0.49, 1], [0.0, -0.28], [-0.05, -0.13]], mainB = [[0.03, -0.46, 1], [0.032, -0.53], [0.04, -0.6], [0.066, -0.61], [0.082, -0.54], [0.085, -0.46, 1]]
// Folded in front, over the sleeve of the other.
const PEOPLE = [
  // A bun and a comb in it, a shawl held closed at the neck, a long apron.
  () => [
    deux([[0, 0.02, 1], [0.03, 0.0], [0.13, 0.0, 1], [0.12, 0.03], [0.1, 0.06, 1], [0.196, 0.07, 1], [0.18, 0.36], [0.165, 0.62], [0.17, 0.7, 1]]),
    deux([[0, 0.5], [0.12, 0.56], [0.21, 0.7, 1], [0.232, 0.76, 1], [0.226, 0.9], [0.19, 1.02], [0.11, 1.085], [0.05, 1.12], [0, 1.12]]),
    deux(tete, 0.012, 1.245, 0.94), pose(deux([[0.03, -0.06], [0.056, -0.01], [0.042, 0.045], [0, 0.058]]), 0.045, 1.42), pose([[-0.09, -0.006, 1], [0.1, -0.004, 1], [0.108, 0.01], [0.1, 0.012, 1], [-0.09, 0.006, 1]], 0.045, 1.425, 1, 0.5),
    pose(deux([[0.1, 0.04], [0.106, 0.09], [0.066, 0.135], [0, 0.148]]), 0.012, 1.245, 0.96),
  ],
  // A work jacket, both arms down.
  () => [
    jambe, jambe.map(([x, y, c]) => [-x, y, c]),
    deux([[0, 0.6, 1], [0.206, 0.6, 1], [0.19, 0.76], [0.172, 0.92, 1], [0.178, 0.95, 1], [0.196, 1.14], [0.225, 1.3], [0.19, 1.372], [0.1, 1.41], [0.05, 1.44], [0, 1.44]]),
    pose(manche, 0.205, 1.32, 1, 0.12), pose(mainB, 0.205, 1.32, 1, 0.12), pose(manche.map(([x, y, c]) => [-x, y, c]), -0.205, 1.32, 1, -0.08), pose(mainB.map(([x, y, c]) => [-x, y, c]), -0.205, 1.32, 1, -0.08),
    deux(tete, 0, 1.57), deux(court, 0, 1.57),
  ],
  // A long robe and its wide belt, and a small one who does not let go of the hand.
  () => [
    pose(deux([[0, 0, 1], [0.12, 0, 1], [0.142, 0.1], [0.15, 0.42], [0.158, 0.74], [0.134, 0.9, 1], [0.142, 0.92, 1], [0.142, 1.05, 1], [0.134, 1.07, 1], [0.165, 1.2], [0.15, 1.285], [0.07, 1.335], [0.045, 1.37], [0, 1.37]]), -0.17),
    pose(manche, 0.0, 1.235, 0.92, 0.5), pose([[-0.045, 0.02], [0.03, 0.03], [0.07, -0.05], [0.1, -0.25], [0.13, -0.56, 1], [-0.02, -0.6, 1], [0.0, -0.3], [-0.05, -0.13]].map(([x, y, c]) => [-x, y, c]), -0.325, 1.235, 0.92, -0.02),
    pose(mainB, 0.0, 1.235, 0.95, 0.5),
    pose(deux(tete, 0, 0, 0.95), -0.165, 1.49, 1, -0.08), pose(deux([[0.092, 0.0], [0.108, 0.05], [0.1, 0.11], [0.06, 0.15], [0, 0.158]]), -0.165, 1.49, 1, -0.08), pose(deux([[0.05, -0.02], [0.074, 0.02], [0.06, 0.062], [0, 0.078]]), -0.15, 1.66),
    pose(jambe, 0.24, 0, 0.5), pose(jambe.map(([x, y, c]) => [-x, y, c]), 0.24, 0, 0.5),
    pose(deux([[0, 0.26, 1], [0.14, 0.25, 1], [0.112, 0.42], [0.115, 0.56], [0.09, 0.64], [0.04, 0.67], [0, 0.67]]), 0.24),
    [[0.33, 0.6], [0.36, 0.52], [0.385, 0.36], [0.36, 0.3], [0.335, 0.36], [0.31, 0.5]], [[0.16, 0.62], [0.12, 0.6], [0.1, 0.72], [0.115, 0.8], [0.15, 0.78], [0.2, 0.66]],
    pose(deux(tete, 0, 0, 0.92), 0.235, 0.79, 1, 0.12), pose(deux(carre, 0, 0, 0.98), 0.235, 0.79, 1, 0.12),
  ],
  // A child who waves, and what sleep did to their hair.
  () => [
    pose(jambe, 0, 0, 0.6), pose(jambe.map(([x, y, c]) => [-x, y, c]), 0, 0, 0.6),
    deux([[0, 0.34, 1], [0.135, 0.33, 1], [0.128, 0.46], [0.13, 0.62], [0.105, 0.7], [0.045, 0.735], [0, 0.735]]),
    [[0.09, 0.69], [0.14, 0.66], [0.2, 0.74], [0.235, 0.88], [0.262, 0.93], [0.268, 0.99], [0.252, 1.0], [0.236, 0.965], [0.226, 1.01], [0.206, 1.0], [0.204, 0.93], [0.17, 0.82], [0.12, 0.74]],
    [[-0.1, 0.69], [-0.135, 0.65], [-0.16, 0.5], [-0.172, 0.38], [-0.155, 0.33], [-0.132, 0.37], [-0.122, 0.5]],
    pose(deux(tete), 0, 0.86, 0.96), pose([[0.09, 0.0], [0.108, 0.05, 1], [0.13, 0.12, 1], [0.09, 0.11, 1], [0.096, 0.18, 1], [0.045, 0.145, 1], [0.02, 0.21, 1], [-0.02, 0.15, 1], [-0.07, 0.185, 1], [-0.078, 0.125, 1], [-0.135, 0.12, 1], [-0.106, 0.05], [-0.09, 0.0], [0, 0.04]], 0, 0.86),
  ],
  // Bent over a stick, a beard, a robe that touches the ground.
  () => [
    [[-0.16, 0, 1], [0.15, 0, 1], [0.165, 0.3], [0.17, 0.56], [0.2, 0.8], [0.215, 0.95], [0.18, 1.06], [0.12, 1.12], [0.05, 1.14], [-0.04, 1.13], [-0.13, 1.06], [-0.19, 0.92], [-0.2, 0.7], [-0.17, 0.35]],
    [[0.13, 1.03], [0.2, 1.02], [0.26, 0.88], [0.33, 0.8], [0.375, 0.8], [0.385, 0.745], [0.34, 0.72], [0.25, 0.7, 1], [0.21, 0.66, 1], [0.14, 0.82]],
    [[0.345, 0, 1], [0.372, 0, 1], [0.374, 0.5], [0.368, 0.79], [0.385, 0.83], [0.37, 0.86], [0.345, 0.85], [0.34, 0.79], [0.348, 0.5]],
    pose(deux(tete), 0.085, 1.21, 0.95, -0.12), pose(deux([[0.07, -0.02], [0.082, -0.07], [0.05, -0.15], [0.012, -0.215, 1], [0, -0.215, 1], [0, 0]]), 0.085, 1.21, 0.95, -0.05), pose(deux([[0.03, 0.12], [0.042, 0.16], [0.026, 0.2], [0, 0.206]]), 0.1, 1.21),
  ],
]
const faits = []
const trace = (i) => (faits[i] ??= PEOPLE[i]().map((p) => {
  const c = courbe(p).map(([x, y]) => new Vector2(x, y))
  if (ShapeUtils.area(c) < 0) c.reverse()
  return { c, t: ShapeUtils.triangulateShape(c, []) }
}))
export const formes = PEOPLE.length
// Cut at the sill: upstairs one only sees people from the waist. Around them, the
// thin line of light that the room leaves on whoever has it behind them.
export function silhouette(b, i, { sous = -1, dx = 0, dy = 0, noir = 0x1d0d06, bord = 0xe39a48 } = {}) {
  for (const { c, t } of trace(i % formes)) {
    const n = c.length, P = (q, z) => V(q.x + dx, max(sous, q.y + dy), z), large = c.map((q, k) => { const a = c[(k + n - 1) % n], d = c[(k + 1) % n], x = d.y - a.y, y = a.x - d.x, l = hypot(x, y) || 1; return new Vector2(q.x + (x / l) * 0.011, q.y + (y / l) * 0.011) })
    for (const [u, v, w] of t) {
      if (max(c[u].y, c[v].y, c[w].y) + dy <= sous) continue
      b.tri(P(c[u], 0), P(c[w], 0), P(c[v], 0), noir, CLOTH)
    }
    for (let k = 0; k < n; k++) {
      const m = (k + 1) % n
      if (max(c[k].y, c[m].y) + dy <= sous) continue
      b.tri(P(c[k], 0.004), P(c[m], 0.004), P(large[m], 0.004), bord, LIGHT)
      b.tri(P(c[k], 0.004), P(large[m], 0.004), P(large[k], 0.004), bord, LIGHT)
    }
  }
}
