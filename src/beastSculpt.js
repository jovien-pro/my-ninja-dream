import { CatmullRomCurve3 } from 'three'
import { Batch, V, group, tint, sin, cos, TAU, PI, array, clamp, mix, METAL } from './geo.js'
const ink = 0x160f1a
export const mm = (p, x = 0, y = 0, z = 0) => group(p, x / 1000, y / 1000, z / 1000)
export const curve = (rows) =>
  new CatmullRomCurve3(
    rows.map((p) => V(...p)),
    false,
    'catmullrom',
    0.47,
  )
export const oval =
  (w, h, d, z = 0, y = 0) =>
  (u, v) =>
    z - d * Math.sqrt(Math.max(0.001, 1 - (u / w) ** 2 - ((v - y) / h) ** 2))

// Modelling units are millimetres. Bake the conversion per joint to preserve
// the size of the grain in the renderer's local cloth and fur coordinates.
export class Coat extends Batch {
  constructor(parent, material) {
    super()
    this.parent = parent
    this.material = material
  }
  finish() {
    const m = this.mesh(this.parent, this.material)
    m.geometry.scale(0.001, 0.001, 0.001)
    return m
  }
  line(points, r, c = ink, m = 0, n = 7, samples = 1) {
    const path =
      samples > 1 ? curve(points).getPoints(samples * (points.length - 1)) : points.map((p) => V(...p))
    let widths = r
    if (samples > 1 && Array.isArray(r))
      widths = path.map((_, i) => {
        const j = Math.min(r.length - 2, Math.floor(i / samples))
        return mix(r[j], r[j + 1], i / samples - j)
      })
    this.pipe(path, widths, c, m, n)
  }
  // Sweep a closed, asymmetric profile along the spine, nose to rump.
  back(rows, c, m = 0, n = 24) {
    this.place(0, 0, 0, [PI / 2, 0, 0], () =>
      this.lathe(
        0,
        0,
        0,
        rows.map(([z, y, w, h]) => [z, w, h, 0, -y]),
        c,
        m,
        n,
      ),
    )
  }
  // Draw actual tapered strokes on a curved face. The same projection is
  // used for pigment, eyelid creases and the metal initials on the hood.
  trace(surface, points, r, c = ink, d = 1, m = 0) {
    const path = curve(points).getPoints((points.length - 1) * 5)
    this.pipe(
      path.map(({ x, y }) => V(x, y, surface(x, y) - d)),
      path.map((_, i) => r * (0.14 + 0.86 * Math.pow(sin((PI * i) / (path.length - 1)), 0.5))),
      c,
      m,
      6,
    )
  }
  lock(a, b, c, r, color, m = 0) {
    // Transport the width direction along the guide. Compress the depth so
    // the raised ridge catches light without rounding the tuft into a tube.
    const guide = curve([a, b, c]).getPoints(5),
      phase = sin(a[0] * 0.37 + b[1] * 0.031 + c[2] * 0.013)
    let up = V(0, 0, 1)
    const rows = guide.map((p, j) => {
      const axis = guide[Math.min(5, j + 1)]
        .clone()
        .sub(guide[Math.max(0, j - 1)])
        .normalize()
      if (Math.abs(up.dot(axis)) > 0.995) up = Math.abs(axis.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0)
      const wide = axis.clone().cross(up).normalize()
      up = wide.clone().cross(axis)
      const w = r * [0.79, 1, 1.04, 0.79, 0.43, 0.009][j]
      return array(8, (i) => {
        const angle = (i * TAU) / 8,
          u = sin(angle),
          v = cos(angle)
        const bend = phase * j * 0.085
        return p
          .clone()
          .addScaledVector(wide, w * (u + bend * v))
          .addScaledVector(up, w * (v * (0.83 - 0.18 * Math.abs(u)) - 0.075 * phase * u))
      })
    })
    this.skin(
      rows,
      (i, j) => tint(color, [0.72, 0.87, 0.94, 0.98, 1, 1.02][j] * (1 + 0.038 * cos(i * PI * 0.5 + phase))),
      m,
    )
  }
}

export const both = [-1, 1]
export const ivory = 0xfff0ce
// All modelling is in mm, like the other summoned animals. Ink contours
// around a cornea, painted highlights and raised lid rims keep expressions
// legible when the face is only a few pixels high in the world.
export function eyes(
  head,
  mat,
  {
    x,
    y,
    z,
    w,
    h,
    color,
    iris = 0,
    tilt = 0,
    side = 0,
    rim = ink,
    slit = 1,
    bar = false,
    mark = false,
    star = false,
  },
) {
  const lids = []
  for (const s of x ? both : [1]) {
    const eyeTone = Array.isArray(iris) ? iris[s > 0 ? 0 : 1] : iris
    const support = mm(head, s * x, y, z)
    support.rotation.set(0, -s * side, s * tilt)
    const node = mm(support)
    const b = new Coat(node, mat)
    // All four layers share a cornea. The iris, catchlights and pigment
    // follow the bulge to the canthi, even on a foreshortened profile.
    const sharp = clamp((w / h - 1.1) * 0.94) * (bar ? 0.52 : 1)
    const size = Math.min(h, w)
    const depth = (u, v) => -h * (0.32 + 0.35 * Math.sqrt(Math.max(0, 1 - u * u - v * v)))
    const patch = (x, y, rx, ry, lift, tone, pointed = 0) => {
      const n = rx < 0.2 * w ? 16 : 32
      b.skin(
        array(6, (j) =>
          array(n, (i) => {
            const a = (i * TAU) / n,
              r = (0.01 + j) / 5.01
            const u = x + rx * r * cos(a)
            const v = y + ry * r * sin(a) * (1 - 0.57 * pointed * cos(a) ** 2)
            return V(u, v, depth(u / w, v / h) - lift * size)
          }),
        ),
        typeof tone === 'function' ? (i, j) => tone((sin((i * TAU) / n) * j) / 5) : tone,
        0,
      )
    }
    b.ball(0, 0, 0, w * 1.12, h * 1.19, h * 0.57, rim, 0, 24, (p) => {
      p.y *= 1 - 0.46 * sharp * (p.x / w) ** 2
    })
    patch(0, 0, w, h, 0, (v) => tint(color, 1.05 - 0.34 * Math.max(0, v)), sharp)
    const px = -s * (x ? Math.min(w * 0.075, size * 0.12) : 0)
    if (iris) {
      patch(px, 0, size * 0.85, h * 0.93, 0.028, ink)
      patch(px, 0, size * 0.75, h * 0.84, 0.054, (v) => tint(eyeTone, 1.04 - 0.42 * v))
      patch(px, -h * 0.32, size * 0.56, h * 0.4, 0.077, tint(eyeTone, 1.3))
    }
    const lift = iris ? 0.105 : 0.044
    if (star) {
      for (let i = 0; i < 4; i++) {
        const point = (angle, r) => {
          const u = px + size * r * cos(angle),
            v = size * r * sin(angle)
          return V(u, v, depth(u / w, v / h) - 0.091 * h)
        }
        const a = (i * PI) / 2 - s * tilt
        b.face(point(a, 0.78), point(a - PI / 4, 0.21), point(a, 0), point(a + PI / 4, 0.21), 0xffcb49, 4)
      }
      b.ball(px, 0, -h * 0.765, size * 0.215, size * 0.215, size * 0.08, 0xfff4bd, 4, 12)
    } else {
      patch(px, 0, (bar ? w * 0.64 : size * 0.421) * slit, h * (bar ? 0.19 : 0.68), lift, ink)
      if (h > 0.2 * w) {
        patch(px + 0.23 * size, 0.34 * h, 0.157 * size, 0.139 * size, lift + 0.036, 0xfff6e8)
        patch(px - 0.39 * size, -0.29 * h, 0.069 * size, 0.061 * size, lift + 0.036, 0xffdfc4)
      }
    }
    if (mark) {
      const p = -0.677
      for (let i = 0; i < 3; i++)
        b.ring(0, 0, h * (p - 0.102), h * (0.35 + 0.19 * i), h * (0.35 + 0.19 * i), h * 0.029, ink)
      for (let i = 0; i < 9; i++) {
        const a = (i * TAU) / 9
        b.ball(0.632 * h * sin(a), 0.632 * h * cos(a), h * (p - 0.151), 0.097 * h, 0.097 * h, 0.048 * h, ink)
        b.line(
          [
            [0.625 * h * sin(a), 0.625 * h * cos(a), h * (p - 0.158)],
            [0.8 * h * sin(a + 0.151), 0.8 * h * cos(a + 0.151), h * (p - 0.162)],
          ],
          [0.09 * h, 0.005 * h],
          ink,
        )
      }
    }
    b.finish()
    lids.push(node)
  }
  return (blink) => {
    for (const lid of lids) lid.scale.y = 1 - blink * 0.929
  }
}

export function furLine(b, from, to, amount, size, tone, fan = 0) {
  for (let j = 0; j < amount; j++) {
    const k = j / (amount - 1),
      len = size * (0.87 + 0.28 * cos(j * 2.554))
    const [x, y, z] = from.map((v, i) => mix(v, to[i], k))
    const bend = len * fan * (k - 0.5)
    b.lock(
      [x, y, z],
      [x + 0.28 * bend, y - 0.443 * len, z - 0.191 * len],
      [x + bend, y - len, z - 0.127 * len],
      len * 0.292,
      tint(tone, 0.932 + 0.084 * sin(j * 2.2)),
    )
  }
}

// A rising plume, tail or claw. Stripes taper with each cross-section.
// The pivot is close to the sacrum so the tip travels much farther than
// the attachment point even on a small counterturn.
export function plume(
  parent,
  mat,
  origin,
  nodes,
  radii,
  c,
  { accent, fire = false, hooks = false, ridge = false, stripes = false } = {},
) {
  const pivot = mm(parent, ...origin),
    b = new Coat(pivot, mat)
  const guide = curve(nodes).getPoints(28)
  const point = (k) => guide[k].toArray()
  const radius = (j) => {
    const t = ((radii.length - 1) * j) / 28
    const i = Math.min(radii.length - 2, Math.floor(t))
    return mix(radii[i], radii[i + 1], t - i)
  }
  const widths = guide.map((_, j) => radius(j))
  b.pipe(
    guide,
    widths,
    (i, j) => tint(c, 0.93 + 0.077 * sin((i * TAU) / 18) + (0.069 * j) / 28),
    fire ? 21 : 22,
    18,
  )
  if (fire) brushMarks(b, 0, 18, 28, accent, 4.31, 19, true)
  if (ridge && stripes) {
    // Follow the moving normal of the curled tail so layers stay aligned
    // around the bend and never detach when the root pivots.
    brushMarks(b, 0, 18, 28, accent, 16, 52, false)
    for (let k = 3; k <= 25; k += 2)
      for (let i = 0; i < 9; i++) {
        const n = k * 18 + 2 * i + ((k >> 1) % 2)
        const normal = V().fromArray(b.n, n * 3)
        const phase = sin(i * 1.91 + k * 2.78)
        const point = (step, lift) => guide[k + step].clone().addScaledVector(normal, radius(k + step) * lift)
        const a = point(-1, 0.594),
          h = point(0, 1.005),
          e = point(3, 1.36 + 0.157 * phase)
        b.lock(
          a.toArray(),
          h.toArray(),
          e.toArray(),
          radius(k) * (0.217 + 0.05 * phase),
          tint(c, 0.988 + 0.085 * phase),
          23,
        )
        const mark = h.clone().addScaledVector(normal, 0.17 * radius(k))
        const q = mark
          .clone()
          .lerp(e, 0.56)
          .addScaledVector(normal, 0.049 * radius(k))
        b.line([mark.toArray(), q.toArray(), e.toArray()], [0.6, 13 + 4 * phase, 0.5], accent, 22, 6, 2)
      }
  }
  if (accent)
    for (let k = 4; k < 27; k += ridge ? 1 : 2) {
      const [x, y, z] = point(k),
        r = widths[k]
      const [xx, yy, zz] = point(Math.min(k + 4, 28))
      const a = 1.33 * k
      const side = sin(a) > 0 ? 1 : -1
      if (hooks && k % 6 === 4) {
        b.ball(x, y, z - r * 0.93, r * 0.397, r * 0.43, r * 0.202, ink)
        b.lock(
          [x, y, z - r * 0.87],
          [x + side * 0.17 * r, y + 0.27 * r, z - r * 1.24],
          [x + side * 0.211 * r, y + 0.602 * r, z - r * 1.52],
          r * 0.33,
          ivory,
          METAL,
        )
      }
      if (ridge || fire) {
        const dx = r * cos(a),
          dz = r * sin(a)
        b.lock(
          [x + dx * 0.75, y, z + dz * 0.75],
          [mix(x, xx, 0.4) + dx * 1.06, mix(y, yy, 0.4) + 0.11 * r, mix(z, zz, 0.4) + dz * 1.06],
          [xx + dx * (fire ? 1.67 : 1.13), yy + 0.34 * r, zz + dz * 1.05],
          r * (fire ? 0.32 : 0.227),
          tint(k % 3 || ridge ? c : accent, 1.09),
          fire ? 21 : 22,
        )
      }
      if (stripes && !fire && !ridge && k % 4 === 0) {
        for (const s of both) {
          const pts = array(5, (i) => {
            const [px, py, pz] = point(k + i - 2)
            const phi = 0.82 * sin(i * 0.88 + a)
            return [px + radius(k + i - 2) * sin(phi), py, pz + s * radius(k + i - 2) * cos(phi)]
          })
          b.line(pts, [1, 0.11 * r, 0.18 * r, 0.084 * r, 0.5], accent, 0, 8, 2)
        }
      }
    }
  b.finish()
  return pivot
}

export function flutter(items, t, m, rate = 1, extent = 1) {
  const a = m?.attack
  for (const [j, p] of items.entries()) {
    const side = j % 2 ? 1 : -1
    const q = t * rate + 1.93 * j
    p.rotation.set(
      extent *
        (0.091 * cos(0.93 * q) +
          0.172 * (m?.beat || 0) -
          0.16 * (m?.air || 0) +
          0.21 * (a?.wind || 0) -
          0.157 * (a?.strike || 0)),
      extent *
        (0.087 * sin(q) +
          side * 0.069 * cos(0.623 * q) -
          0.345 * (m?.twist || 0) +
          side * 0.203 * (a?.sweep || 0)),
      extent * (0.094 * sin(0.68 * q) - 0.2 * (m?.lean || 0) + side * 0.113 * (a?.strike || 0)),
      'YXZ',
    )
  }
}

// Sample a motif in the coordinates of the baked rings. Bilinear
// interpolation keeps the ink in contact with an irregular, tapered surface
// even when the tail turns through more than 90 degrees.
export function brushMarks(b, start, columns, last, tone, radius, count, spiral) {
  const read = (i, j) => V().fromArray(b.p, start + 3 * (columns * j + (((i % columns) + columns) % columns)))
  const point = (u, t) => {
    const x = Math.floor(u),
      y = Math.floor(clamp(t, 0, last - 0.001))
    const a = read(x, y).lerp(read(x + 1, y), u - x)
    const q = read(x, y + 1).lerp(read(x + 1, y + 1), u - x)
    return a.lerp(q, clamp(t - y))
  }
  for (let j = 0; j < count; j++) {
    const u = columns * (0.618033988 * j)
    const v = last * (0.14 + (0.72 * j) / count)
    const f = spiral ? 1 : 0.741
    const w = 0.842 + 0.118 * sin(2.42 * j)
    const dx = columns * (spiral ? 0.098 : 0.058) * w
    const dy = last * (spiral ? 0.083 : 0.064) * w
    const sign = j % 2 === 0 ? 1 : -1
    const rows = spiral
      ? [
          [0.1, 0],
          [0.04, 0.34],
          [-0.33, 0.26],
          [-0.37, -0.31],
          [0.05, -0.46],
          [0.51, -0.14],
          [0.52, 0.62],
          [0.09, 1.04],
          [-0.47, 1.6],
          [-0.31, 2.1],
        ]
      : [
          [0, -1.19],
          [-0.32, -0.51],
          [0.22, -0.13],
          [0.38, 0.29],
          [-0.08, 0.97],
          [0.08, 1.47],
        ]
    if (!spiral)
      for (const [i, row] of rows.entries()) {
        row[0] *= 0.74 + 0.48 * sin(j * 2.351 + i * 0.447)
        row[1] *= 0.87 + 0.273 * cos(j * 2.631)
        row[0] += row[1] * 0.512 * cos(1.831 * j)
      }
    const path = curve(rows).getPoints(rows.length * 3)
    const trace = path.map(({ x, y }) => point(u + sign * dx * x, v + dy * y))
    b.pipe(
      trace,
      path.map((p, i) => radius * f * (0.09 + 0.97 * sin((i * PI) / (path.length - 1)) ** 0.81)),
      tone,
      22,
      6,
    )
  }
}
