import { V, array, sin, cos, tint, CLOTH, METAL, PI, TAU, clamp, mix } from './geo.js'

const hide = 23,
  iron = 0x252631,
  silver = 0xacabaa,
  bronze = 0xac7442
const strip = (n, fn) => array(n + 1, (i) => fn(i / n, i))

// Two alternating, slightly domed leather ribbons. Sink the underpass at each
// crossing so the raised edges leave open lozenges between the two strands.
export function braid(b, y0, y1, radius, count, color, high = true) {
  const size = (y1 - y0) / count
  for (const s of [-1, 1]) {
    const across = high ? [-0.16, -0.145, 0, 0.135, 0.16] : [-0.13, 0.13]
    const rows = strip(count * (high ? 14 : 7), (u) => {
      const a = s * count * u * TAU
      return across.map((f, i) => {
        const lift =
          0.0022 + 0.0013 * s * cos(2 * a) + (i === 0 || i === across.length - 1 ? -0.0021 : 0.0006)
        const r = radius + lift
        return V(r * sin(a), mix(y0, y1, u) + s * size * f, r * cos(a))
      })
    })
    b.skin(rows, (i, j) => tint(color, high ? [0.52, 0.93, 1.22, 0.91, 0.58][i] : 1), hide, true, false)
    if (high)
      b.pipe(
        rows.map((r) => r[1]),
        0.00072,
        tint(color, 1.31),
        CLOTH,
        3,
      )
  }
}
export function collar(b, y, r, h, metal) {
  b.lathe(
    0,
    y,
    0,
    [
      [-h * 0.5, r * 0.86],
      [-h * 0.39, r],
      [-h * 0.27, r],
      [-h * 0.22, r * 0.89],
      [h * 0.29, r * 0.89],
      [h * 0.35, r],
      [h * 0.42, r],
      [h * 0.5, r * 0.86],
    ],
    (i, j) => tint(metal, [0.42, 1.2, 0.9, 0.49, 0.98, 1.22, 0.87, 0.52][j]),
    METAL,
    16,
  )
}
// The broad end tapers only at the last two turns. Width, thickness and
// camber follow independent curves so the blade reads edge-on as well.
const outline = [
  [-0.797, 0.007, 0.012, -0.048],
  [-0.784, 0.072, 0.054, -0.043],
  [-0.754, 0.125, 0.082, -0.034],
  [-0.699, 0.161, 0.099, -0.017],
  [-0.583, 0.175, 0.112, 0.002],
  [-0.391, 0.166, 0.11, 0.015],
  [-0.23, 0.158, 0.103, 0.015],
  [-0.064, 0.148, 0.096, 0.011],
  [0.14, 0.127, 0.088, 0.008],
  [0.235, 0.114, 0.081, 0.002],
  [0.285, 0.092, 0.069, 0],
  [0.315, 0.067, 0.053, 0],
  [0.34, 0.039, 0.037, 0],
]
function at(y, a, h = 0) {
  let j = 0
  while (j < outline.length - 2 && outline[j + 1][0] < y) j++
  const from = outline[j],
    to = outline[j + 1],
    f = clamp((y - from[0]) / (to[0] - from[0]))
  const w = mix(from[1], to[1], f),
    d = mix(from[2], to[2], f),
    bend = mix(from[3], to[3], f)
  const x = sin(a),
    z = cos(a)
  const rumple = 0.0014 * sin(11 * a + y * 30) + 0.0017 * cos(7 * a - 14 * y)
  return V(bend + (w + h + rumple) * x * (1 + 0.18 * z * z), y, (d + h + rumple) * z * (1 + 0.31 * x * x))
}

function skull(b, y) {
  const bone = 0xe0dacc
  b.ball(0, y, 0, 0.039, 0.035, 0.038, bone, CLOTH, 16)
  b.box(0, y - 0.022, 0, 0.04, 0.038, 0.045, bone, 0.008, CLOTH)
  for (const s of [-1, 1]) {
    for (const i of [-1, 1]) {
      b.ball(i * 0.016, y - 0.006, s * 0.032, 0.011, 0.01, 0.006, iron, hide, 10)
      b.pipe(
        [
          V(i * 0.028, y + 0.002, s * 0.024),
          V(i * 0.018, y + 0.007, s * 0.032),
          V(i * 0.006, y + 0.001, s * 0.036),
        ],
        [0.003, 0.005, 0.003],
        bone,
        CLOTH,
      )
    }
    b.ball(0, y - 0.021, s * 0.029, 0.004, 0.006, 0.003, iron, hide, 8)
    for (let i = -1; i <= 1; i++) b.box(i * 0.009, y - 0.035, s * 0.023, 0.0018, 0.013, 0.002, iron)
  }
}
export function sharkBlade(b, v) {
  const n = v.hi ? 36 : v.mid ? 20 : 10
  // Dark fluted scales push through intermittent gaps in the wrapping.
  const body = outline.map(([y]) => array(n, (i) => at(y, (i * TAU) / n, -0.004)))
  b.skin(body, (i, j) => tint(0x2d3e56, 0.75 + 0.24 * cos(i * 12 + j)), hide)
  const ring = (y, h) => array(n, (i) => at(y, (TAU * i) / n, h))
  if (v.mid) {
    for (const [y, side] of [
      [-0.524, 1],
      [-0.103, -1],
      [-0.29, 1],
      [-0.59, -1],
    ]) {
      for (const front of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
          const a = (front < 0 ? PI : 0) + front * side * (0.56 + 0.244 * i),
            z = y - 0.014 * i
          const point = at(
            z - 0.038 - 0.019 * sin(i * 1.35 + side),
            a + 0.049 * cos(3 * i),
            0.027 + 0.009 * sin(2 * i + side),
          )
          const base = at(z + 0.056, a, 0.001),
            l = at(z + 0.017, a - 0.151, 0.014),
            r = at(z + 0.017, a + 0.151, 0.014)
          const spine = at(z - 0.002, a, 0.031 + 0.005 * cos(i))
          b.tri(base, l, spine, 0x24364f, hide)
          b.tri(l, point, spine, 0x364c67, hide)
          b.tri(spine, point, r, 0x6985a2, hide)
          b.tri(spine, r, base, 0x445470, hide)
        }
      }
    }
  }
  // Alternate broad winding diagonals and tight turns at the throat.
  const joins = [
    -0.797, -0.765, -0.713, -0.649, -0.595, -0.52, -0.445, -0.371, -0.292, -0.204, -0.125, -0.038, 0.052,
    0.129, 0.204, 0.255, 0.295, 0.324, 0.34,
  ]
  const angle = [
    0, 0.006, 0.018, 0.032, 0.066, 0.059, 0.025, -0.03, -0.065, -0.047, 0.005, 0.071, 0.06, 0.008, -0.035,
    -0.028, -0.011, 0.003, 0,
  ]
  const tones = [0xd4cdc1, 0xe1dfd7, 0xbcc0bc, 0xdbdad2, 0xe3e2d9, 0xcac9c5]
  for (let j = 0; j < joins.length - 1; j++) {
    const levels = v.hi
      ? [0, 0.035, 0.085, 0.19, 0.53, 0.73, 0.92, 0.975, 1]
      : v.mid
        ? [0, 0.1, 0.46, 0.91, 1]
        : [0, 0.25, 0.83, 1]
    const raises = v.hi
      ? [0, 0.002, 0.009, 0.009, 0.006, 0.007, 0.006, 0.004, 0.001]
      : v.mid
        ? [0, 0.008, 0.006, 0.007, 0]
        : [0, 0.008, 0.007, 0]
    const colors = v.hi
      ? [0.41, 0.63, 1.12, 1.035, 0.963, 1, 0.969, 0.82, 0.48]
      : v.mid
        ? [0.53, 1.06, 1, 0.99, 0.59]
        : [0.6, 1, 1, 0.59]
    const tone = tones[(7 * j + Math.floor(j / 3)) % tones.length]
    const seam = (k, a) =>
      joins[k] + angle[k] * sin(a) + 0.0023 * sin(3 * a + k * 1.521) + 0.0022 * cos(6 * a - k * 0.94)
    const rows = levels.map((f, k) =>
      array(n, (i) => {
        const a = (i * TAU) / n,
          y = mix(seam(j, a), seam(j + 1, a), f)
        const fold = 0.0016 * sin(a * 7 + j * 3.77 + f * 4) + 0.0014 * cos(a * 3 + 13 * f + j)
        return at(y, a, raises[k] + fold)
      }),
    )
    b.skin(rows, (i, k) => tint(tone, colors[k] * (1 + 0.026 * sin(i * 0.88 + j))), CLOTH)
    if (!v.hi) continue
    for (const s of [0, PI]) {
      const f = sin(37 * j + s),
        a = s + 0.43 * f
      for (let k = 0; k < 3; k++) {
        const start = a + 0.05 * k
        const tear = strip(4, (u) => {
          const theta = start + u * 0.098
          return at(
            mix(seam(j, theta), seam(j + 1, theta), 0.21 + u * (0.21 + 0.215 * cos(k * 8.15 + j))),
            theta,
            0.0095,
          )
        })
        b.pipe(tear, [0.0001, 0.0011, 0.0011, 0.00085, 0.0001], tint(tone, 0.65), CLOTH, 3)
      }
    }
  }
  // Leather collar and a stitched retaining strap, with an inset brass buckle.
  for (const [y, h] of [
    [0.245, 0.029],
    [0.31, 0.021],
  ]) {
    const rows = [-0.5, -0.4, 0.31, 0.44, 0.5].map((t, i) =>
      ring(y + t * h, i === 0 || i === 4 ? 0.006 : 0.014),
    )
    b.skin(rows, (i, k) => [0x291e20, 0x87523b, 0x714939, 0x9c6950, 0x341e22][k], hide)
    if (v.mid)
      for (let j = 0; j < 18; j++) {
        const p = at(y, (j * TAU) / 18, 0.0146)
        b.ball(p.x, p.y, p.z, 0.003, 0.003, 0.003, bronze, METAL, 5)
      }
  }
  for (const s of [-1, 1]) {
    const side = at(0.245, s < 0 ? PI : 0, 0.018)
    b.box(side.x, 0.245, side.z, 0.054, 0.04, 0.009, bronze, 0.002, METAL)
    b.box(side.x, 0.245, side.z + s * 0.005, 0.037, 0.024, 0.004, 0x33262b, 0, hide)
    b.box(side.x - 0.007, 0.245, side.z + s * 0.008, 0.028, 0.004, 0.004, 0xe7be82, 0, METAL)
  }
  b.lathe(
    0,
    0,
    0,
    [
      [0.317, 0.036],
      [0.348, 0.027],
      [0.81, 0.024],
      [0.84, 0.03],
    ],
    0x68401e,
    hide,
    n,
  )
  if (v.mid) braid(b, 0.349, 0.794, 0.025, 11, 0xd1a449, v.hi)
  collar(b, 0.345, 0.042, 0.042, bronze)
  collar(b, 0.788, 0.032, 0.026, bronze)
  if (v.mid) skull(b, 0.842)
  else b.ball(0, 0.82, 0, 0.037, 0.044, 0.036, silver, METAL, 8)
}
