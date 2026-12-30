import { PI, TAU, V, clamp, cos, sin } from './geo.js'
import { bell, measure, smooth } from './squadForms.js'

// Direction from the wearer's back, height, slope, width, depth and spread
// of each fold: pulled from the armpits, gathered over the belt.
const folds = [
  [PI - 0.95, 0.37, 0.14, 0.013, 0.0055, 0.55],
  [PI + 0.95, 0.36, -0.14, 0.013, 0.0055, 0.55],
  [PI - 0.7, 0.3, 0.19, 0.012, 0.0045, 0.5],
  [PI + 0.62, 0.285, -0.2, 0.012, 0.0045, 0.5],
  [PI - 0.35, 0.186, -0.07, 0.011, 0.0055, 0.55],
  [PI + 0.55, 0.196, 0.09, 0.011, 0.0055, 0.5],
  [PI + 0.05, 0.157, 0.03, 0.009, 0.004, 0.7],
  [1.45, 0.2, -0.11, 0.012, 0.006, 0.6],
  [-1.5, 0.212, 0.1, 0.012, 0.006, 0.6],
  [0.75, 0.33, -0.16, 0.014, 0.0055, 0.55],
  [-0.75, 0.32, 0.16, 0.014, 0.0055, 0.55],
  [0.4, 0.178, 0.08, 0.011, 0.0055, 0.6],
  [-0.5, 0.186, -0.07, 0.011, 0.0055, 0.6],
]
export const wrap = (a) => a - TAU * Math.round(a / TAU)
export function drape(a, y) {
  let lift = 0,
    shade = 1
  for (const [at, y0, slope, width, depth, spread] of folds) {
    const d = wrap(a - at)
    const near = bell(d / spread)
    if (near < 0.02) continue
    const u = (y - y0 - slope * d) / width
    lift += depth * near * (bell(u) - 0.7 * bell((u - 1.35) * 1.2))
    shade += near * (0.05 * bell(u + 0.3) - 0.17 * bell((u - 1.3) * 1.2))
  }
  return [lift, shade]
}
// One continuous surface for the garment and all that is sewn on it.
// Slack scales the folds, bust and ribs shape the chest.
export function tailor(rows, { slack = 1, bust = 0, ribs = 0.06 }) {
  const cut = measure(rows)
  function round(a, y, fold = slack) {
    const [, w, d, z] = cut(y),
      s = sin(a),
      c = cos(a)
    const r = (Math.abs(s / w) ** 2.25 + Math.abs(c / d) ** 2.25) ** (-1 / 2.25)
    const back = clamp(c * 1.6)
    let k = r + fold * drape(a, y)[0]
    // Shoulder blades either side of the furrow of the spine.
    k += back * (0.0085 * bell((Math.abs(wrap(a)) - 0.62) / 0.3) * bell((y - 0.385) / 0.07))
    k -= back * 0.009 * bell(wrap(a) / 0.17) * smooth(0.1, 0.2, y) * (1 - smooth(0.42, 0.5, y))
    k += bust * bell((Math.abs(wrap(a - PI)) - 0.5) / 0.32) * bell((y - 0.352) / ribs)
    return [k * s, k * c + z]
  }
  function on(a, y, off = 0, fold) {
    const [x, z] = round(a, y, fold),
      p = V(x, y, z)
    if (!off) return p
    const e = 0.004
    const [x1, z1] = round(a + 0.03, y, fold),
      [x0, z0] = round(a - 0.03, y, fold),
      [x3, z3] = round(a, y + e, fold),
      [x2, z2] = round(a, y - e, fold)
    const n = V(x1 - x0, 0, z1 - z0)
      .cross(V(x3 - x2, 2 * e, z3 - z2))
      .normalize()
    return p.addScaledVector(n, off)
  }
  // Front or back point with a given x, found along the section.
  function at(x, y, off, side) {
    const [, w] = cut(y)
    let k = Math.asin(clamp(x / w, -0.97, 0.97))
    for (let i = 0; i < 5; i++) {
      const [px] = round(side < 0 ? PI - k : k, y)
      k += clamp((x - px) / (w * Math.max(0.25, cos(k))), -0.3, 0.3)
    }
    return on(side < 0 ? PI - k : k, y, off)
  }
  return { on, front: (x, y, off = 0) => at(x, y, off, -1), back: (x, y, off = 0) => at(x, y, off, 1) }
}
