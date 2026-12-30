import { fabricTension } from './drapery.js'
import { V, array, tint, sin, cos, clamp, PI, TAU, CLOTH, METAL } from './geo.js'

const orange = 0xed7d2f,
  shaded = 0x9b4424,
  navy = 0x213a68,
  deep = 0x111f39
const skin = 0xebb186,
  fleece = 0xfff6df,
  border = 0x3c2a26,
  SKIN = 22,
  LEATHER = 23
const sides = [-1, 1]
const path = (n, f) => array(n, (i) => f(i / (n - 1), i))
const seam = (b, pts, r, c, m = CLOTH, n = 6) => b.pipe(pts, r, c, m, n)
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const closed = (r) => [...r, r[0]]

// Broad diagonal folds are sculpted into the cloth so that the light breaks
// along the same ridges as the sleeve and shoulder move.
function garment(b, profile, c, n, warp) {
  const rows = profile.map(([y, w, d], j) =>
    array(n, (i) => {
      const a = (TAU * i) / n
      return warp(V(w * sin(a), y, d * cos(a)), a, j)
    }),
  )
  b.skin(rows, (i, j) => tint(profile[j][4] ?? c, profile[j][3] * (rows[j][i].dye ?? 1)), CLOTH)
  return rows
}
// Lay a row of individual stitches on a measured, curved seam.
function stitches(b, pts, c, r = 0.00092, interval = 0.009) {
  let next = 0.002
  for (let j = 1; j < pts.length; j++) {
    const p = pts[j - 1],
      q = pts[j],
      len = q.distanceTo(p)
    for (; next < len; next += interval) {
      const f = next / len,
        h = (interval * 0.31) / len
      seam(b, [p.clone().lerp(q, f - h), p.clone().lerp(q, f + h)], r, c, CLOTH, 4)
    }
    next -= len
  }
}
function offset(p, r, dy = 0) {
  const q = r / Math.hypot(p.x, p.z)
  return V(p.x * (1 + q), p.y + dy, p.z * (1 + q))
}
function crease(t) {
  return Math.exp(-t * t) - 0.54 * Math.exp(-((t - 1.42) ** 2) * 1.8)
}
const goldThread = 0xfebd67
function rollCollar(b) {
  const n = 264
  const rows = garment(
    b,
    [
      [0.452, 0.111, 0.114, 1, deep],
      [0.479, 0.134, 0.137, 0.696],
      [0.49, 0.147, 0.147, 0.814],
      [0.502, 0.155, 0.153, 0.958],
      [0.517, 0.16, 0.154, 1],
      [0.534, 0.158, 0.152, 0.975],
      [0.553, 0.156, 0.151, 0.992],
      [0.571, 0.155, 0.15, 1],
      [0.586, 0.152, 0.149, 1],
      [0.598, 0.149, 0.146, 1],
      [0.604, 0.142, 0.139, 0.95],
      [0.61, 0.127, 0.123, 1],
      [0.604, 0.109, 0.108, 0.83],
      [0.595, 0.092, 0.094, 0.72],
      [0.579, 0.081, 0.081, 0.61],
      [0.524, 0.06, 0.053, 0.51],
    ],
    fleece,
    n,
    (p, a, j) => {
      const rib = 44 * a + 0.46 * sin(5 * a + j * 0.345) + 0.23 * sin(8 * a - j * 0.6)
      const t = Math.cos(rib),
        groove = ((1 - t) * 0.5) ** 3,
        fold = sin(5 * a + j * 0.32)
      const fade = smooth(j * 0.33) * smooth((15 - j) * 0.3) * smooth((1 + cos(a)) / 0.04)
      const bulge =
        fade *
        (0.0054 * fold + 0.008 * smooth(1 + cos(a)) +
          0.0011 * sin(10 * a - 0.24 * j) -
          0.0037 * groove +
          0.00055 * t +
          0.0026 * sin(3 * a - 0.45 * j))
      p.x += sin(a) * bulge
      p.z += cos(a) * bulge
      p.y += 0.019 * cos(a) + 0.0023 * fold + 0.0032 * sin(3 * a + j * 0.28) + 0.0012 * t * fade
      p.dye = 1 - fade * (0.18 * groove + 0.05 * (1 - fold) + 0.18 * smooth((6 - j) / 3))
      return p
    },
  )
  seam(b, closed(rows[1]), 0.0058, deep)
  seam(b, closed(rows[10].filter((_, i) => !(i % 3))), 0.004, 0xf6e2c6)
  const band = rows
    .slice(1, 11)
    .map((r) =>
      path(13, (t) => V((t - 0.5) * 0.064, r[n / 2].y, r[n / 2].z - 0.005 + 0.004 * (2 * t - 1) ** 2)),
    )
  b.skin(band, orange, CLOTH, true, false)
  for (let s of sides) {
    seam(
      b,
      band.map((r) => r.at(s < 0 ? 0 : -1)),
      0.00275,
      shaded,
    )
    stitches(
      b,
      band.map((r) => offset(r.at(s < 0 ? 1 : -2), 0.001)),
      goldThread,
    )
  }
  return band.slice(0, 8).map((r) => r[6].clone().add(V(0, 0, -0.002)))
}
function zipper(b, pts) {
  const track = pts.map((p, j) =>
    path(9, (t) => V(p.x + (t - 0.5) * 0.031, p.y, p.z + 0.0017 * (2 * t - 1) ** 2)),
  )
  b.skin(
    track,
    (i, j) => [0x884022, 0xd66a25, 0x793720, deep, 0x302930, 0x773421, 0xd16e26, 0x844223][i],
    CLOTH,
    true,
    false,
  )
  for (const s of sides) {
    seam(
      b,
      track.map((r) => r.at(s < 0 ? 0 : -1)),
      0.0016,
      0xa84b1f,
    )
    stitches(
      b,
      track.map((r) =>
        r
          .at(s < 0 ? 1 : -2)
          .clone()
          .add(V(0, 0, -0.0012)),
      ),
      0xf8af56,
      0.00084,
      0.007,
    )
  }
  seam(b, pts, 0.0048, 0x432d24, LEATHER)
  // Alternating metal teeth track the folds of the placket.
  let j = 0
  for (let h = 0.034; h < 0.545; h += 0.0049) {
    while (pts[j + 1].y < h && j < pts.length - 2) j++
    const a = pts[j],
      b0 = pts[j + 1],
      p = a.clone().lerp(b0, (h - a.y) / (b0.y - a.y))
    b.box(
      p.x + 0.00098 * (Math.cos(640 * h) > 0 ? -1 : 1),
      h,
      p.z - 0.0044,
      0.008,
      0.0038,
      0.0032,
      h < 0.08 ? 0x948077 : 0xc2b3a5,
      0.00069,
      METAL,
    )
  }
  const pull = pts.at(-1)
  b.place(pull.x, pull.y - 0.006, pull.z - 0.008, [0.13, 0, -0.145], () => {
    b.box(0, 0, 0, 0.022, 0.031, 0.011, 0x534844, 0.004, METAL)
    b.box(0, 0.002, -0.004, 0.016, 0.027, 0.009, 0xc0ad98, 0.003, METAL)
    b.box(0, 0.005, -0.011, 0.008, 0.021, 0.009, 0x645c57, 0.003, METAL)
    b.ring(0, -0.016, -0.016, 0.008, 0.017, 0.0026, 0xb7ada2, METAL, 20, 7)
    b.box(0, -0.031, -0.018, 0.016, 0.014, 0.005, 0xa29d90, 0.002, METAL)
  })
}
function spiral(b) {
  // The patch curves over the back. Its silhouette and raised embroidery
  // read distinctly even when the camera is three body lengths behind it.
  b.place(0, 0.35, 0.154, [0.072, 0, 0], () => {
    b.ball(0, 0, 0, 0.089, 0.089, 0.018, 0x54182a, CLOTH, 32)
    b.ball(0, 0, 0.004, 0.083, 0.083, 0.015, 0xc72321, CLOTH, 32)
    b.ring(0, 0, 0.013, 0.076, 0.076, 0.0052, 0x6a1721, CLOTH, 52, 7)
    stitches(
      b,
      path(91, (t) => V(0.078 * sin(TAU * t), 0.078 * cos(TAU * t), 0.007)),
      0xee7560,
      0.00115,
      0.008,
    )
    const thread = path(96, (t) => {
      const a = t * 3.93 * PI + 0.356,
        r = 0.068 * (1 - t) + 0.0033
      return V(r * sin(a), r * cos(a), 0.018 + 0.004 * t)
    })
    seam(b, thread, 0.011, 0x49111f, CLOTH, 8)
    seam(
      b,
      thread.map((p) => V(p.x, p.y + 0.001, p.z + 0.002)),
      0.0071,
      0xff7941,
      CLOTH,
      8,
    )
    b.ball(...thread.at(-1).toArray(), 0.006, 0.006, 0.006, 0xef352b, CLOTH, 10)
  })
}
function pouch(b) {
  b.place(-0.132, -0.015, 0.169, [0.012, -0.558, -0.107], () => {
    const shell = 0x82736e
    b.box(0, 0.047, -0.077, 0.097, 0.113, 0.034, border, 0.007, LEATHER)
    const rows = garment(
      b,
      [
        [-0.111, 0.031, 0.039, 0.644],
        [-0.101, 0.061, 0.061, 0.792],
        [-0.077, 0.078, 0.073, 0.903],
        [-0.032, 0.085, 0.081, 0.971],
        [0.009, 0.087, 0.08, 1.036],
        [0.046, 0.082, 0.074, 0.779],
        [0.082, 0.071, 0.061, 0.73],
        [0.092, 0.047, 0.054, 0.75],
      ],
      shell,
      32,
      (p, a) => {
        p.x *= 1 + 0.132 * cos(a) ** 2
        p.z *= 1 + 0.111 * sin(a) ** 2
        return p
      },
    )
    b.ball(0, -0.093, 0, 0.056, 0.02, 0.055, shell, CLOTH, 12)
    seam(b, closed(rows[1]), 0.0029, 0x58423d)
    const flap = [
      [0.07, -0.069],
      [0.099, -0.044],
      [0.108, 0.006],
      [0.092, 0.056],
      [0.059, 0.08],
      [0.028, 0.09],
      [0.012, 0.092],
    ].map(([y, z], k) =>
      path(21, (t) => {
        const f = 2 * t - 1
        return V(
          0.084 * f,
          y - 0.013 * f * f + 0.049 * f ** 4 * smooth((k - 2) / 4),
          z * (1 - 0.348 * f ** 4),
        )
      }),
    )
    b.skin(flap, (i, j) => tint(0xa49688, [0.52, 0.68, 0.86, 1.12, 1.06, 0.99, 0.56][j] - 0.15 * (i / 10 - 1) ** 2), CLOTH, true, false)
    stitches(
      b,
      flap.at(-1).map((p) => V(p.x, p.y + 0.006, p.z + 0.001)),
      0xd1b490,
      0.001,
      0.008,
    )
    seam(b, flap.at(-1), 0.003, 0x594541)
    for (let i of [0, -1])
      seam(
        b,
        flap.map((r) => r.at(i)),
        0.0025,
        0x654e47,
      )
    b.ball(0, 0.025, 0.096, 0.018, 0.018, 0.004, border, LEATHER, 12)
    b.ball(0, 0.025, 0.10, 0.013, 0.013, 0.004, 0xb7a69a, METAL, 12)
  })
}
export function kidJacket(b) {
  b.lathe(
    0,
    0,
    0,
    [
      [0.497, 0.073, 0.072],
      [0.573, 0.057, 0.053],
      [0.66, 0.06, 0.062],
    ],
    skin,
    SKIN,
    24,
  )
  const base = [
    [0.027, 0.175, 0.128, 0.826],
    [0.055, 0.186, 0.139, 0.904],
    [0.081, 0.178, 0.133, 0.69],
    [0.089, 0.201, 0.141, 0.737],
    [0.108, 0.211, 0.146, 0.97],
    [0.132, 0.203, 0.143, 1],
    [0.158, 0.192, 0.131, 0.952],
    [0.179, 0.185, 0.127, 0.953],
    [0.193, 0.19, 0.132, 0.985],
    [0.233, 0.183, 0.131, 1],
    [0.263, 0.179, 0.133, 1],
    [0.293, 0.184, 0.137, 0.993],
    [0.319, 0.19, 0.141, 1],
    [0.35, 0.193, 0.144, 0.99],
    [0.384, 0.196, 0.14, 0.981],
    [0.421, 0.199, 0.133, 0.969],
    [0.461, 0.212, 0.12, 0.941],
    [0.488, 0.203, 0.112, 1],
    [0.519, 0.174, 0.098, 0.983],
    [0.541, 0.132, 0.091, 0.9],
    [0.559, 0.081, 0.071, 0.74],
  ]
  const n = 80
  const rows = garment(b, densify(base), orange, n, (p, a, j) => {
    const y = p.y,
      trunk = smooth((y - 0.075) / 0.035) * smooth((0.432 - y) / 0.08)
    const f = Math.abs(sin(a))
    const bottom = 1 - 0.86 * smooth((y - 0.138) / 0.182)
    const placket = smooth((0.998 + cos(a)) / 0.12)
    const lightFold = 0.0032 * sin(7 * a - y * 12) + 0.0023 * cos(10 * a + y * 4)
    const pinch =
      crease((y - 0.131 - 0.028 * sin(2 * a + 0.71)) / 0.016) +
      0.675 * crease((y - 0.178 + 0.05 * sin(3 * a - 0.16)) / 0.015)
    const creaseArm = crease((y - 0.382 + 0.118 * f - 0.059 * sin(a * 2)) / 0.023)
    const folds =
      trunk *
      (0.008 * pinch * bottom +
        0.009 * creaseArm * f +
        0.005 * sin(4 * a + 11 * y) * f +
        0.007 * crease((y - 0.241 + 0.086 * f - 0.018 * cos(a * 3)) / 0.023) +
        0.0035 * crease((y - 0.22 - 0.068 * f + 0.029 * sin(a * 2)) / 0.02))
    const cloth = fabricTension(sin(a), -cos(a), y, 1.34, false)
    const tuck = (0.014 * trunk) / (1 + ((y - 0.213) / 0.097) ** 2)
    const q = bottom * lightFold + (folds * 0.85 + cloth.fold * 0.81 - tuck) * (0.22 + 0.78 * placket)
    p.x += sin(a) * q
    p.z += cos(a) * (q + 0.73 * cloth.anatomy)
    p.y += 0.004 * sin(3 * a + 0.084 * j) + bottom * 0.013 * sin(2 * a + 0.219 * j)
    p.dye = 1 + 0.827 * cloth.shade + Math.min(0, q + tuck) * 10 - 0.05 * f ** 4 - 0.057 * (1 - placket)
    return p
  })
  const yoke = rows.slice(26).map((r, j) =>
    r.map((p, i) => {
      const a = (i * TAU) / n,
        k = (1 - j / 14) ** 2
      const shift = 0.085 * sin(a) ** 2 + 0.016 * (1 - cos(a))
      return V(
        p.x * (1.039 + 0.015 * cos(5 * a)),
        p.y + shift * k,
        p.z * (1.06 - 0.047 * smooth((-cos(a) - 0.985) / 0.012)),
      )
    }),
  )
  b.skin(
    yoke,
    (i, j) => tint(navy, [0.5, 0.857, 1.062, 1.17, 1.098, 0.85, 0.718, 0.51][Math.floor(j / 2)]),
    CLOTH,
  )
  seam(b, closed(yoke[0]), 0.0055, deep)
  seam(b, closed(yoke[0].map((p) => offset(p, 0.0009, 0.0082))), 0.0026, 0x345079)
  stitches(b, closed(yoke[0].map((p) => offset(p, 0.0023, 0.0075))), 0x587095, 0.00095)
  const belt = garment(
    b,
    [
      [0.027, 0.193, 0.147, 0.632],
      [0.032, 0.199, 0.149, 0.889],
      [0.039, 0.199, 0.149, 0.975],
      [0.052, 0.199, 0.149, 0.94],
      [0.068, 0.196, 0.149, 0.99],
      [0.075, 0.195, 0.149, 0.81],
      [0.081, 0.191, 0.146, 0.816],
      [0.086, 0.181, 0.137, 0.679],
    ],
    navy,
    112,
    (p, a, j) => {
      p.y += 0.004 * sin(3 * a)
      p.dye = 1 - 0.12 * (1 + sin(a * 43)) * 0.5
      return p
    },
  )
  for (let j of [1, 5]) seam(b, closed(belt[j]), 0.0028, deep)
  for (let j of [2, 4]) stitches(b, closed(belt[j].map((p) => offset(p, 0.0013))), 0x536889)
  b.skin([belt[0].map((p) => V(p.x * 0.52, p.y, p.z * 0.52)), belt[0]], deep, CLOTH)
  for (const s of sides) {
    // Raised pocket welts are sewn to the same warped panel.
    const hip = rows.slice(8, 24).map((r) => {
      const u = (r[n / 2].y - 0.108) * 26 + 4.84
      const i = Math.floor(u)
      return r[n / 2 + s * i].clone().lerp(r[n / 2 + s * (i + 1)], u - i)
    })
    const welt = hip.map((point, i) =>
      path(6, (t) => {
        const p = point.clone()
        if (i && i < hip.length - 1) p.x = 0.6 * p.x + 0.2 * (hip[i - 1].x + hip[i + 1].x)
        const w = 0.0125 * smooth((Math.min(i, hip.length - 1 - i) + 0.3) * 0.65)
        const dx = (2 * t - 1) * w,
          dz = dx * (0.311 + (0.291 * i) / hip.length)
        return V(p.x - s * dx, p.y - 0.33 * dx, p.z - dz - 0.0051 - 0.0048 * sin(PI * t))
      }),
    )
    b.skin(
      welt,
      (i, j) => [0x843920, 0x78331b, 0xbf531e, 0xff9836, 0xe47529, 0x9f4b24][i],
      CLOTH,
      true,
      false,
    )
    seam(
      b,
      welt.map((r) => r[1]),
      0.002,
      0x77351e,
    )
    stitches(
      b,
      welt.map((r) => offset(r[4], 0.001)),
      goldThread,
      0.0011,
    )
    const panel = rows.slice(4, 32).map((r) => r[s < 0 ? 60 : 20])
    seam(b, panel, 0.0021, 0xc6672c)
    const raglan = yoke.map((r) => r[s < 0 ? 9 : n - 9])
    seam(b, raglan, 0.002, deep)
    stitches(
      b,
      raglan.map((p) => V(p.x + 0.004 * s, p.y + 0.002, p.z + 0.001)),
      0x6987aa,
    )
  }
  const collar = rollCollar(b)
  const zip = rows.slice(0, 32).map((r, i) => {
    const p = r[n / 2],
      d = i <= 6 ? Math.min(p.z - 0.005, -0.153) : p.z - (i > 24 ? 0.016 : 0.006)
    return V(0.004 * sin(p.y * 18) * smooth((0.46 - p.y) / 0.18), p.y, d)
  })
  zipper(b, zip.concat(collar))
  spiral(b)
  pouch(b)
}
function densify(base) {
  return array(2 * base.length - 1, (i) => {
    if (i % 2 === 0) return base[i / 2]
    const j = (i - 1) / 2
    return base[j].map((x, k) => (x + base[j + 1][k]) * 0.5)
  })
}
function sleeveFold(p, a, s, j, upper) {
  const y = p.y
  const u = sin(a) * s,
    v = cos(a)
  const strength = upper
    ? smooth((0.021 - y) / 0.18) * smooth((0.351 + y) / 0.05)
    : smooth((y + 0.119) / 0.045) * smooth((0.056 - y) / 0.038)
  const peak = upper
    ? crease((y + 0.246 + 0.036 * u + 0.014 * v) / 0.015) +
      0.86 * crease((y + 0.205 - 0.033 * u + 0.016 * v) / 0.016) +
      0.53 * crease((y + 0.157 + 0.043 * v + 0.012 * u) / 0.018) +
      0.71 * crease((y + 0.095 - 0.035 * u + 0.017 * v) / 0.02)
    : crease((y + 0.059 - 0.022 * u + 0.011 * v) / 0.013) +
      0.8 * crease((y + 0.027 + 0.025 * u + 0.014 * v) / 0.014)
  const dent = strength * (0.0089 * peak + 0.0036 * sin(a * 4 + y * 22))
  const q = dent + 0.0022 * cos(a * 3 + 0.433 * j) * smooth((0.063 - y) / 0.064)
  p.x += sin(a) * q - (upper ? 0.016 * s * smooth((y + 0.031) / 0.112) : 0)
  p.z += cos(a) * q
  p.y += 0.005 * sin(a * 2 - 0.25 * j) * smooth((0.061 - y) / 0.05)
  p.dye = 1 + Math.min(0, dent) * 20 - 0.073 * (1 - u)
  return p
}
export function kidArm(b, s) {
  const rows = garment(
    b,
    densify([
      [-0.351, 0.014, 0.017, 0.823],
      [-0.34, 0.056, 0.055, 0.746],
      [-0.317, 0.076, 0.073, 1],
      [-0.284, 0.081, 0.078, 0.933],
      [-0.262, 0.076, 0.074, 0.921],
      [-0.246, 0.077, 0.075, 1],
      [-0.217, 0.073, 0.075, 0.983],
      [-0.187, 0.072, 0.076, 1],
      [-0.156, 0.073, 0.076, 1],
      [-0.126, 0.077, 0.077, 0.995],
      [-0.093, 0.079, 0.082, 0.971],
      [-0.043, 0.081, 0.087, 0.99],
      [-0.01, 0.077, 0.081, 0.96],
      [0.021, 0.067, 0.067, 1],
      [0.045, 0.053, 0.054, 0.992],
      [0.057, 0.03, 0.032, 0.91],
      [0.063, 0, 0, 0.8],
    ]),
    orange,
    48,
    (p, a, j) => sleeveFold(p, a, s, j, true),
  )
  const panel = rows.slice(4, 29)
  for (let i of [3, 20]) {
    const ix = s < 0 ? 48 - i : i
    seam(
      b,
      panel.map((r) => r[ix]),
      0.0022,
      0xa84b1f,
    )
    stitches(
      b,
      panel.map((r) => offset(r[ix + s], 0.0011)),
      0xfaa350,
      0.0009,
    )
  }
  const cap = closed(rows[24])
  seam(b, cap, 0.0019, 0xc35e26)
  stitches(b, closed(rows[24].map((p) => offset(p, 0.0013, 0.0045))), 0xffaa52, 0.00088)
  if (s < 0) {
    b.place(-0.081, -0.067, 0, -PI * 0.5, () => {
      b.ball(0, 0, 0, 0.045, 0.045, 0.01, deep, CLOTH, 24)
      b.ball(0, 0, 0.004, 0.039, 0.039, 0.008, fleece, CLOTH, 24)
      b.ring(0, 0, 0.011, 0.029, 0.029, 0.0038, shaded, CLOTH, 28, 6)
      seam(
        b,
        path(30, (t) => V(0.024 * (1 - t) * sin(9 * t), 0.024 * (1 - t) * cos(9 * t), 0.013)),
        0.0038,
        shaded,
      )
    })
  }
}
export function kidSleeve(b, s) {
  b.lathe(
    0,
    0,
    0,
    [
      [-0.281, 0.026, 0.031],
      [-0.263, 0.027, 0.032],
      [-0.249, 0.029, 0.035],
      [-0.238, 0.028, 0.034],
      [-0.22, 0.033, 0.039],
      [-0.187, 0.038, 0.045],
      [-0.113, 0.047, 0.05],
    ],
    (i, j) => tint(skin, [0.88, 0.97, 1, 0.96, 0.874, 0.7, 0.62][j]),
    SKIN,
    32,
  )
  const rows = garment(
    b,
    densify([
      [-0.222, 0.034, 0.039, 0.505],
      [-0.219, 0.053, 0.061, 0.639],
      [-0.218, 0.066, 0.071, 0.721],
      [-0.214, 0.073, 0.076, 0.884],
      [-0.206, 0.076, 0.079, 1],
      [-0.198, 0.074, 0.076, 0.95],
      [-0.183, 0.074, 0.078, 1],
      [-0.167, 0.076, 0.079, 0.976],
      [-0.142, 0.081, 0.082, 0.97],
      [-0.131, 0.084, 0.085, 0.991],
      [-0.12, 0.084, 0.085, 0.872],
      [-0.116, 0.081, 0.083, 0.69],
      [-0.114, 0.067, 0.067, 0.671],
      [-0.098, 0.068, 0.071, 0.85],
      [-0.086, 0.072, 0.076, 0.94],
      [-0.073, 0.074, 0.076, 0.964],
      [-0.052, 0.074, 0.077, 0.982],
      [-0.036, 0.076, 0.077, 1],
      [-0.019, 0.074, 0.074, 0.985],
      [-0.006, 0.074, 0.074, 0.99],
      [0.026, 0.062, 0.063, 0.87],
      [0.049, 0.04, 0.043, 0.903],
      [0.056, 0, 0, 0.876],
    ]),
    orange,
    48,
    (p, a, j) => {
      const y = p.y
      const cuff = smooth((-y - 0.096) / 0.024)
      const creaseEdge = crease((y + 0.162 + 0.034 * cos(a * 2 * s - 0.53)) / 0.018)
      const q = cuff * (0.0028 * sin(4 * a + y * 9) + 0.0018 * cos(7 * a + 0.13 * j) + 0.003 * creaseEdge)
      p.x += sin(a) * q
      p.z += cos(a) * q
      p.y += cuff * (0.006 * sin(a * 2 + 0.32 * s) - 0.004 * cos(a) + 0.002 * sin(5 * a))
      sleeveFold(p, a, s, j, false)
      p.dye += 12 * Math.min(0, q)
      return p
    },
  )
  for (let i of [6, 20]) seam(b, closed(rows[i]), 0.0024, shaded)
  for (let i of [9, 18]) stitches(b, closed(rows[i].map((p) => offset(p, 0.0013))), goldThread, 0.0011)
  const id = s < 0 ? 36 : 12
  const placket = rows
    .slice(7, 21)
    .map((r) => array(6, (i) => offset(r[id + i - 2], [0.001, 0.004, 0.004, 0.004, 0.004, 0.001][i])))
  b.skin(placket, (i, j) => [0x884022, orange, 0xff872f, orange, 0xb45625][i], CLOTH, true, false)
  for (let i of [0, 5])
    seam(
      b,
      placket.map((r) => r[i]),
      0.0015,
      shaded,
    )
  const button = placket[7][2]
  b.place(button.x, button.y, button.z, s * PI * 0.5, () => {
    b.ball(0, 0, 0, 0.011, 0.011, 0.003, 0x793a22, LEATHER, 12)
    b.ball(0, 0, 0.002, 0.008, 0.008, 0.003, 0xa88e6b, METAL, 12)
    b.ring(0, 0, 0.004, 0.005, 0.005, 0.0015, 0x6a4834, METAL, 10, 5)
  })
}
function fingersPose(b, s, i, seal, fist = false, open = false) {
  const z = (i - 1.5) * 0.0196,
    r = [0.0106, 0.0105, 0.00995, 0.009][i]
  const curl = 0.0022 * i
  const y = [-0.065, -0.068, -0.065, -0.059][i],
    len = [0.063, 0.068, 0.061, 0.049][i]
  const extend = open || (seal && i < 2)
  const grip = fist || (seal && i >= 2)
  const bends = open ? [.004, .003 - curl, -.002 - curl, -.009 - 1.4*curl] : extend
    ? [0.006, 0.003, -0.002, -0.008]
    : grip
      ? [0.004, -0.014, -0.029, -0.035]
      : [0.007 - curl, -0.003 - curl, -0.024 - curl, -0.042 - curl]
  const arc = extend ? [0.12, 0.53, 0.9, 1.18] : grip ? [0.11, 0.29, 0.26, 0.04] : [0.11, 0.43, 0.65, 0.525]
  const color = [
    0xe0986f,
    0xe29d78,
    0xf0b08b,
    0xf1ba8d,
    skin,
    0xe89c75,
    0xe9a07b,
    skin,
    0xe9ac85,
    0xf0b791,
    0xda9272,
  ]
  const profile = [
    [0, -0.114, 1.16],
    [0.004, 0, 1.09],
    [bends[0], arc[0], 1.037],
    [0.36 * bends[0] + 0.64 * bends[1], 0.36 * arc[0] + 0.64 * arc[1], 0.935],
    [bends[1], arc[1], 1],
    [0.56 * bends[1] + 0.44 * bends[2], 0.56 * arc[1] + 0.44 * arc[2], 0.9],
    [bends[2], arc[2], 0.945],
    [0.49 * bends[2] + 0.51 * bends[3], 0.49 * arc[2] + 0.51 * arc[3], 0.86],
    [bends[3], arc[3], 0.817],
    [bends[3] - (extend ? 0.002 : 0.004), arc[3] + (extend ? 0.07 : -0.041), 0.6],
    [bends[3] - (extend ? 0.003 : 0.006), arc[3] + (extend ? 0.115 : -0.067), 0.08],
  ]
  const centers = profile.map(([x, t], k) =>
    V(x * s, y - len * t, z + (i - 1.5) * 0.002 * sin(k * 0.3) + (grip ? 0.0068 * s * smooth(k * 0.14) : open ? (i-1.5)*.006*smooth(k*.105) : 0)),
  )
  const rows = centers.map((p, j) => {
    const axis = centers[Math.min(j + 1, centers.length - 1)]
      .clone()
      .sub(centers[Math.max(j - 1, 0)])
      .normalize()
    const w = profile[j][2] * r
    return array(14, (k) => {
      const a = (TAU * k) / 14
      return V(p.x + axis.y * w * sin(a), p.y - axis.x * w * sin(a), p.z + w * 0.97 * cos(a))
    })
  })
  b.skin(rows, (k, j) => color[j], SKIN)
}
export function kidHand(b, s, fingers = []) {
  b.lathe(
    0,
    0,
    0,
    [
      [-0.077, 0.009, 0.029],
      [-0.07, 0.017, 0.036],
      [-0.06, 0.023, 0.04],
      [-0.044, 0.026, 0.041],
      [-0.026, 0.025, 0.038],
      [-0.009, 0.024, 0.035],
      [0.007, 0.026, 0.032],
      [0.019, 0.025, 0.031],
    ],
    (i, j) => tint(skin, [0.82, 0.91, 0.98, 1, 0.99, 0.959, 0.933, 0.919][j]),
    SKIN,
    32,
    (p, a, j) => {
      p.x -= s * 0.004 * sin(a) ** 2 * smooth((-p.y - 0.034) / 0.031)
      p.y += 0.0047 * cos(a) * smooth((-p.y - 0.015) / 0.04)
    },
  )
  for (let i = 0; i < 4; i++) {
    const start = b.p.length
    fingersPose(b, s, i, false)
    const end = b.p.length,
      firstIndex = b.idx.length,
      firstColor = b.c.length
    // A hand seal extends two fingers. A bare strike also folds the
    // index and middle fingers. Both shapes reuse the rest topology.
    fingersPose(b, s, i, true)
    fingers[i] = {
      start,
      end,
      z: (i - 1.5) * 0.0196,
      target: new Float32Array(b.p.splice(end)),
      normalTarget: new Float32Array(b.n.splice(end)),
    }
    if (i < 2) {
      fingersPose(b, s, i, false, true)
      fingers[i].fistTarget = new Float32Array(b.p.splice(end))
      fingers[i].fistNormal = new Float32Array(b.n.splice(end))
    }
    // A greeting opens all four fingers. A seal only extends two.
    fingersPose(b, s, i, false, false, true)
    fingers[i].palmTarget = new Float32Array(b.p.splice(end))
    fingers[i].palmNormal = new Float32Array(b.n.splice(end))
    b.idx.length = firstIndex
    b.c.length = firstColor
  }
  seam(
    b,
    [
      V(-s * 0.007, -0.021, -0.021),
      V(-s * 0.018, -0.044, -0.035),
      V(-s * 0.026, -0.058, -0.043),
      V(-s * 0.035, -0.068, -0.042),
      V(-s * 0.039, -0.079, -0.036),
    ],
    [0.018, 0.017, 0.014, 0.012, 0.011],
    skin,
    SKIN,
    16,
  )
  b.ball(-s * 0.039, -0.079, -0.036, 0.011, 0.011, 0.011, skin, SKIN, 12)
}
