import { DynamicDrawUsage, Quaternion } from 'three'
import { CLOTH, METAL, PI, TAU, V, array, clamp, cos, mix, sin, tint } from './geo.js'
import { bendRings } from './jointSkin.js'

export const HAIR = 21,
  SKIN = 22,
  LEATHER = 23
export const gilt = 0xeaa644,
  linen = 0xffefcf,
  ink = 0x171929,
  cherry = 0x9f1737
export const sides = [-1, 1]
export const bell = (x) => Math.exp(-x * x)
export const smooth = (a, b, x) => {
  const u = clamp((x - a) / (b - a))
  return u * u * (3 - 2 * u)
}
export function dye(a, b, t) {
  const c = (n) => Math.round(mix((a >> n) & 255, (b >> n) & 255, clamp(t)))
  return (c(16) << 16) | (c(8) << 8) | c(0)
}

// Catmull–Rom through rows of numbers, f runs from the first to the last.
export function curve(rows, f) {
  const k = clamp(f) * (rows.length - 1),
    j = Math.min(Math.floor(k), rows.length - 2),
    t = k - j
  const p = rows[j],
    q = rows[j + 1],
    a = rows[j - 1] ?? p.map((v, i) => 2 * v - q[i]),
    d = rows[j + 2] ?? q.map((v, i) => 2 * v - p[i])
  return p.map(
    (v, i) =>
      v +
      0.5 *
        t *
        (q[i] - a[i] + t * (2 * a[i] - 5 * v + 4 * q[i] - d[i] + t * (3 * (v - q[i]) + d[i] - a[i]))),
  )
}
export const path = (rows, n) => array(n + 1, (i) => V(...curve(rows, i / n)))

// Tailor's measurements by height. The slope is shared on both sides of
// each measurement, so no hoop is visible between two of them.
export function measure(rows) {
  const slope = rows.map((row, j) => {
    const a = rows[Math.max(0, j - 1)],
      b = rows[Math.min(rows.length - 1, j + 1)]
    return row.map((_, i) => (b[i] - a[i]) / (b[0] - a[0]))
  })
  return (y) => {
    let j = 0
    while (j < rows.length - 2 && y > rows[j + 1][0]) j++
    const p = rows[j],
      q = rows[j + 1],
      h = q[0] - p[0],
      t = clamp((y - p[0]) / h),
      k = t * t * (3 - 2 * t)
    return p.map((v, i) =>
      i ? mix(v, q[i], k) + h * t * (1 - t) * (slope[j][i] * (1 - t) - slope[j + 1][i] * t) : y,
    )
  }
}

export function surface(b, nu, nv, point, c, m = CLOTH) {
  b.skin(
    array(nv + 1, (j) => array(nu + 1, (i) => point(i / nu, j / nv, i, j))),
    c,
    m,
    true,
    false,
  )
}
export function seam(b, n, line, r, c, m = CLOTH, k = 5) {
  b.pipe(
    array(n + 1, (i) => line(i / n)),
    r,
    c,
    m,
    k,
  )
}
// Thick material laid on point(u, v, lift): its rolled edge returns to the
// surface underneath, so a flap or a pocket never ends in a sheet of paper.
export function slab(b, nu, nv, point, h, c, m = CLOTH) {
  const stops = (n) => [0, 0, ...array(n - 1, (i) => (i + 1) / n), 1, 1]
  const us = stops(nu),
    vs = stops(nv)
  b.skin(
    vs.map((v, j) =>
      us.map((u, i) => {
        const edge = !i || !j || i === us.length - 1 || j === vs.length - 1
        return point(u, v, edge ? -0.001 : h)
      }),
    ),
    c,
    m,
    true,
    false,
  )
}
// A band of cloth or leather with a real section between two rails.
export function strip(b, left, right, h, c, m = CLOTH) {
  const last = left.length - 1
  const rows = left.map((l, j) => {
    const across = right[j].clone().sub(l)
    const along = left[Math.min(last, j + 1)].clone().add(right[Math.min(last, j + 1)])
    along.sub(left[Math.max(0, j - 1)]).sub(right[Math.max(0, j - 1)])
    const n = across.clone().cross(along).normalize()
    return [
      [0, -0.4],
      [0.01, 0.42],
      [0.16, 0.76],
      [0.84, 0.76],
      [0.99, 0.42],
      [1, -0.4],
    ].map(([u, k]) => l.clone().addScaledVector(across, u).addScaledVector(n, k * h))
  })
  b.skin(rows, typeof c === 'function' ? c : () => c, m)
}
export const dome = (b, x, y, z, r, c = gilt) => b.ball(x, y, z, r, r, 0.55 * r, c, METAL, 8)
export function band(b, y, w, d, h, c, m = CLOTH, tilt = 0, z = 0, n = 28) {
  b.lathe(
    0,
    y,
    z,
    [
      [-h * 0.5, w * 0.965, d * 0.965],
      [-h * 0.36, w, d],
      [h * 0.36, w, d],
      [h * 0.5, w * 0.965, d * 0.965],
    ],
    c,
    m,
    n,
    (v, a) => {
      v.y += tilt * sin(a)
    },
  )
}
// Cloth wound up a limb: ring(y, off, a) is the limb underneath. The lower
// lip of a turn covers the top of the one below.
export function bandage(b, ring, low, high, turns, color, lean = 0.0085) {
  const h = (high - low) / turns
  for (let i = 0; i < turns; i++) {
    const y = low + h * (i + 0.5),
      tilt = lean * (i % 2 ? 1 : -1)
    b.skin(
      [
        [-0.66, 0.001],
        [-0.62, 0.0058],
        [-0.1, 0.0062],
        [0.52, 0.0036],
        [0.6, -0.001],
      ].map(([v, off]) =>
        array(24, (k) => {
          const a = (k * TAU) / 24
          return ring(y + v * h, off, a).setY(y + v * h + tilt * sin(a + i))
        }),
      ),
      (k, j) => tint(color, (i % 2 ? 0.93 : 1.04) * (j < 1 ? 0.58 : j === 4 ? 0.8 : 1)),
      CLOTH,
    )
  }
}
// Open frame, bar and prong around the end of a strap.
export function buckle(b, w, h, r, c = gilt) {
  const x = w / 2,
    y = h / 2,
    k = Math.min(x, y) * 0.42
  const loop = []
  for (const [sx, sy, from] of [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ])
    for (let i = 0; i < 3; i++) {
      const a = ((from + i / 2) * PI) / 2
      loop.push(V(sx * (x - k) + k * cos(a), sy * (y - k) + k * sin(a), 0))
    }
  b.pipe([...loop, loop[0]], r, c, METAL, 5)
  b.pipe([V(-x * 0.1, -y, 0), V(-x * 0.1, y, 0)], r * 0.8, c, METAL, 5)
  b.pipe([V(-x * 0.1, 0, -r), V(x * 0.4, 0, -1.5 * r), V(x * 1.02, 0, -r)], r * 0.75, c, METAL, 4)
}
export function blossom(b, r, petals, color) {
  for (let i = 0; i < petals; i++)
    b.place(0, 0, 0, [0, 0, ((i + 0.5) * TAU) / petals], () => {
      surface(
        b,
        4,
        5,
        (u, v) => {
          const w = r * 0.42 * sin(PI * (0.12 + 0.83 * v)) ** 0.8,
            x = 2 * u - 1
          return V(
            x * w,
            r * (0.16 + 0.86 * v - 0.12 * bell(x * 2.4) * v ** 5),
            -r * (0.1 + 0.16 * v - 0.13 * x * x),
          )
        },
        (i, j) => dye(color, 0xffd9b0, j < 2 ? 0.45 : i === 2 ? 0.13 : 0),
      )
    })
  b.ball(0, 0, -0.15 * r, 0.19 * r, 0.19 * r, 0.12 * r, gilt, METAL, 8)
}

// Both garments of a joint share the section at the pivot. Rebend it after
// the pose is final, so a deep knee or elbow keeps its volume.
export function flex(b, mesh, joint) {
  const { position, normal } = mesh.geometry.attributes
  const first = b.flexRings[0].first,
    count = b.flexRings.at(-1).end - first
  const limb = { forearm: joint, shin: joint }
  const bend = bendRings(b.flexRings, { sides: [limb, limb] }, position.array, normal.array)
  b.flexRings = []
  const prev = new Quaternion()
  for (const a of [position, normal]) a.setUsage(DynamicDrawUsage)
  return () => {
    if (1 - Math.abs(joint.quaternion.dot(prev)) < 1e-9) return
    prev.copy(joint.quaternion)
    bend()
    for (const attr of [position, normal]) {
      attr.clearUpdateRanges()
      attr.addUpdateRange(first, count)
      attr.needsUpdate = true
    }
  }
}
