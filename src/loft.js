import { CatmullRomCurve3 } from 'three'
import { V, TAU, sin, cos, abs, mix, clamp } from './geo.js'

// Organic bodies drawn from their profile. Every ring is given by a point of
// the back line and a point of the belly line, so the tables read as a side view.
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const blend = (a, b, t) => {
  const k = clamp(t)
  return (
    (Math.round(mix(a >> 16, b >> 16, k)) << 16) |
    (Math.round(mix((a >> 8) & 255, (b >> 8) & 255, k)) << 8) |
    Math.round(mix(a & 255, b & 255, k))
  )
}
// Catmull-Rom through the rows of a table. Every column is interpolated alike.
export function spline(rows, steps) {
  const out = []
  for (let i = 0; i < rows.length - 1; i++) {
    const [a, b, c, d] = [rows[Math.max(0, i - 1)], rows[i], rows[i + 1], rows[Math.min(rows.length - 1, i + 2)]]
    for (let k = 0; k < steps; k++) {
      const t = k / steps
      out.push(
        b.map(
          (v, n) =>
            v +
            0.5 *
              t *
              (c[n] - a[n] + t * (2 * a[n] - 5 * v + 4 * c[n] - d[n] + t * (3 * (v - c[n]) + d[n] - a[n]))),
        ),
      )
    }
  }
  out.push(rows.at(-1))
  return out
}
// Sweep closed rings of points. Keep the normals outside whichever way the
// table was written, and give the coat a grain that follows the body.
export function sweep(b, rows, paint, mat, grain = 1) {
  const cols = rows[0].length,
    mid = rows.length >> 1,
    first = b.p.length / 3
  const row = rows[mid],
    centre = row.reduce((s, p) => s.add(p), V()).divideScalar(cols)
  let side = 0
  for (let i = 0; i < cols; i++)
    side += V()
      .subVectors(row[(i + 1) % cols], row[(i + cols - 1) % cols])
      .cross(V().subVectors(rows[mid + 1][i], rows[mid - 1][i]))
      .dot(V().subVectors(row[i], centre))
  const at = (i) => (side < 0 ? (cols - i) % cols : i)
  b.skin(
    rows.map((r) => r.map((_, i) => r[at(i)])),
    (i, j) => paint(rows[j][at(i)], at(i), j),
    mat,
  )
  b.uvs ??= []
  while (b.uvs.length < first * 2) b.uvs.push(0, 0)
  let along = 0.4
  rows.forEach((r, j) => {
    if (j) along += r[0].distanceTo(rows[j - 1][0]) * 0.5 + r[cols >> 1].distanceTo(rows[j - 1][cols >> 1]) * 0.5
    for (let i = 0; i < cols; i++) {
      const k = at(i)
      b.uvs.push(0.4 + grain * (k > cols / 2 ? cols - k : k) / cols, along)
    }
  })
}
// [back z, back y, belly z, belly y, half width, height of the widest point, x]
export const rings = (table, cols, shape) =>
  table.map(([z, y, vz, vy, w, wide = 0.5, x = 0], j) =>
    Array.from({ length: cols }, (_, i) => {
      const a = (i * TAU) / cols,
        c = cos(a),
        t = c > 0 ? wide * (1 - c) : wide - (1 - wide) * c
      const p = V(x + w * sin(a), mix(y, vy, t), mix(z, vz, t))
      return shape ? (shape(p, a, j, t) ?? p) : p
    }),
  )
// Round section along a curve, with one radius per point.
export function tube(points, radius, cols, shape) {
  let prev = V(0.31, 0.12, 1).normalize()
  return points.map((p, j) => {
    const axis = V().subVectors(points[Math.min(points.length - 1, j + 1)], points[Math.max(0, j - 1)]).normalize()
    if (abs(prev.dot(axis)) > 0.97) prev = V(1, 0, 0)
    const u = axis.clone().cross(prev).normalize(),
      v = (prev = u.clone().cross(axis).normalize())
    return Array.from({ length: cols }, (_, i) => {
      const a = (i * TAU) / cols,
        r = radius[j] * (shape ? shape(a, j) : 1)
      return p
        .clone()
        .addScaledVector(u, sin(a) * r)
        .addScaledVector(v, cos(a) * r)
    })
  })
}
export const curve = (points, n) => new CatmullRomCurve3(points.map((p) => V(...p))).getPoints(n)
// Point of a swept skin between its rings (j) and columns (i).
export function onSkin(rows, j, i) {
  const J = Math.floor(j),
    I = Math.floor(i),
    cols = rows[0].length,
    p = (y, x) => rows[Math.min(y, rows.length - 1)][(x + cols) % cols]
  return p(J, I)
    .clone()
    .lerp(p(J, I + 1), i - I)
    .lerp(p(J + 1, I).clone().lerp(p(J + 1, I + 1), i - I), j - J)
}
