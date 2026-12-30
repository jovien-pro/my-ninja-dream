import { V, PI, sin, cos, tint, mix, clamp, array, CLOTH, METAL } from './geo.js'

const orange = 0xed7d2f,
  seam = 0x9f4b24,
  midnight = 0x142542,
  indigo = 0x213a68
const trim = 0x2d4d85,
  bandage = 0xf0eee4,
  leather = 23,
  skin = 22,
  complexion = 0xebb186

const stitch = 0xffac5b,
  brown = 0x653021
const curve = (t, e) => Math.sign(t) * Math.pow(Math.abs(t), e)
const bell = (x) => Math.exp(-x * x)
const path = (n, f) => array(n, (i) => f(i / (n - 1)))
// Follow the true surface of a named panel even across an articulated joint.
// The warping callback can also return occlusion at the base of a pleat.
function cut(b, rows, color, s = 1, m = CLOTH, e = 0.942, count = 32, warp) {
  const loops = rows.map(() => []),
    shade = rows.map(() => [])
  b.lathe(
    0,
    0,
    0,
    rows,
    (i, j) => tint(color, shade[j][i]),
    m,
    count,
    (p, a, j) => {
      const [y, w, d, z = 0, value = 1, fold = 0] = rows[j]
      const u = sin(a),
        v = cos(a)
      const f = fold * (0.4 * cos(3 * s * a + 28 * y) + 0.21 * sin(5 * a + 27 * y * s))
      p.x = w * curve(u, e) + f * u
      p.z = z + d * curve(v, e) + f * v
      p.y = y + fold * (0.69 * sin(2 * s * a + y * 26) + 0.43 * cos(3 * a + 21 * y * s))
      const ao = warp?.(p, a, j) ?? 1
      shade[j].push(ao * value)
      loops[j].push(p.clone())
    },
  )
  return loops
}
function line(b, pts, r, c, m = CLOTH) {
  b.pipe(pts, r, c, m, 6)
}
function welt(b, loop, r, c, m = CLOTH) {
  line(b, [...loop, loop[0]], r, c, m)
}
function stitches(b, pts, c = stitch, m = CLOTH, gap = 0.008, r = 0.00095) {
  let next = 0
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      z = pts[i],
      d = a.distanceTo(z)
    if (d < 1e-5) continue
    const axis = z.clone().sub(a).normalize()
    for (; next < d; next += gap) {
      const center = a.clone().addScaledVector(axis, next)
      b.pipe(
        [center.clone().addScaledVector(axis, -gap * 0.29), center.clone().addScaledVector(axis, gap * 0.29)],
        r,
        c,
        m,
        4,
      )
    }
    next -= d
  }
}
// Draw folds from local tension points. The hollow on one side of the ridge
// retains its shadow even when the trousers face straight into the sun.
function fabric(b, profile, s, folds, exponent = 0.947, count = 64) {
  const rows = []
  for (let j = 1; j < profile.length; j++) {
    const a = profile[j - 1],
      z = profile[j]
    const n = Math.ceil((z[0] - a[0]) / 0.0088)
    for (let i = 0; i < n; i++)
      rows.push(array(6, (k) => mix(a[k] ?? (k === 4 ? 1 : 0), z[k] ?? (k === 4 ? 1 : 0), i / n)))
  }
  rows.push(profile.at(-1))
  return cut(b, rows, orange, s, CLOTH, exponent, count, (p, a, j) => {
    let r = 0,
      light = 1
    const t = a * s,
      y = rows[j][0]
    const weight = clamp((y - profile[0][0]) / 0.056) * clamp((profile.at(-1)[0] - y) / 0.054)
    for (const [h, angle, slope, width, depth, spread = 0.84] of folds) {
      const delta = t - angle,
        lateral = sin(delta)
      const dy = (y - h - slope * lateral - 0.009 * (1 - cos(delta))) / Math.hypot(width, 0.176 * slope)
      if (Math.abs(dy) > 4.4) continue
      const strength = bell((2 * sin(delta * 0.5)) / spread)
      const score = bell(dy),
        lip = bell((dy - 1.42) * 0.82)
      r += depth * (0.72 * lip - score) * strength
      light += strength * (0.046 * lip - 0.189 * score) * weight
    }
    const grain = sin(7 * t + 6 * y + 1.6 * s) + 0.57 * cos(11 * t - 12 * y)
    r = (0.89 * r + grain * 0.00165) * weight
    p.x += sin(a) * r
    p.z += cos(a) * r
    return light
  })
}
function outseam(b, rows, s) {
  const ix = rows[0].length * (s > 0 ? 0.25 : 0.75)
  const cord = rows.map((row) => row[ix])
  const stitchLine = rows.map((row, j) =>
    cord[j]
      .clone()
      .lerp(row[ix + s], 0.0095 * row.length)
      .add(V(s * 0.0009, 0, 0)),
  )
  line(b, cord, 0.00225, seam)
  stitches(b, stitchLine)
}
export function kidHip(b) {
  const hip = fabric(
    b,
    [
      [-0.122, 0.046, 0.069, 0, 0.7],
      [-0.103, 0.105, 0.098, 0, 0.82, 0.003],
      [-0.074, 0.159, 0.124, 0, 0.936, 0.004],
      [-0.033, 0.183, 0.134, 0, 1, 0.004],
      [0.006, 0.186, 0.133, 0, 0.97, 0.003],
      [0.034, 0.177, 0.126, 0, 0.89],
      [0.072, 0.152, 0.108, 0, 0.77],
      [0.106, 0.141, 0.096, 0, 0.62],
    ],
    1,
    [
      [-0.067, 3.54, -0.068, 0.011, 0.008, 0.38],
      [-0.058, 2.77, 0.056, 0.012, 0.008, 0.41],
      [-0.058, 0.48, -0.054, 0.016, 0.006, 0.56],
    ],
    0.816,
    40,
  )
  const section = hip.filter((r) => r[0].y < 0.046 && r[0].y > -0.092)
  const front = section.map((r) => r[20])
  line(b, front, 0.0022, seam)
  const fly = front.slice(4).map((p, j) => p.clone().add(V(-0.019 * clamp(j * 0.43), 0, -0.0006)))
  line(b, fly, 0.00165, seam)
  stitches(
    b,
    fly.map((p) => p.clone().add(V(-0.004, 0, 0.0001))),
  )
  for (const s of [-1, 1]) {
    const side = section.slice(5, -4).map((r, j, rows) => {
      const u = j / (rows.length - 1),
        a = 20 - s * 9
      return r[a]
        .clone()
        .lerp(r[a + s * 4], u)
        .add(V(s * 0.007 * sin(u * PI), 0, -0.003 - 0.009 * sin(u * PI)))
    })
    line(b, side, 0.0058, brown)
    line(
      b,
      side.map((p) => p.clone().add(V(s * 0.002, -0.004, -0.002))),
      0.0049,
      orange,
    )
    stitches(
      b,
      side.map((p) => p.clone().add(V(s * 0.004, -0.005, -0.005))),
    )
  }
  // Rear pocket with folded facing, two reinforced ends and a sunk opening.
  const panel = section
    .filter((r) => r[0].y >= -0.043 && r[0].y < 0.014)
    .map((r, j) => r.slice(1, 6).map((p, i) => p.clone().add(V(0, -0.0022 * i, 0.002 + 0.00056 * j))))
  b.skin(panel, (i, j) => tint(orange, 0.91 + j * 0.014), CLOTH, true, false)
  const brim = panel.at(-1)
  line(b, brim, 0.0055, brown)
  line(
    b,
    brim.map((p) => p.clone().add(V(0, -0.004, 0.003))),
    0.0045,
    orange,
  )
  stitches(
    b,
    brim.map((p) => p.clone().add(V(0, -0.008, 0.005))),
  )
  for (const i of [0, 4]) {
    const edge = panel.map((r) => r[i])
    line(b, edge, 0.0017, seam)
    const p = edge.at(-1)
    b.ball(p.x, p.y - 0.004, p.z + 0.004, 0.0034, 0.005, 0.002, seam, CLOTH, 8)
  }
  line(b, panel[0], 0.00145, seam)
}
function kunaiCase(b) {
  // The two cloth turns are slightly out of line under a tighter blue strap.
  for (let j of [-1, 1]) {
    const y = -0.246 + 0.033 * j

    const cloth = cut(
      b,
      [
        [y - 0.029, 0.102, 0.119, 0, 0.68],
        [y - 0.026, 0.106, 0.123, 0, 0.94],
        [y - 0.016, 0.107, 0.123],
        [y - 0.006, 0.105, 0.122, 0, 0.92],
        [y + 0.008, 0.107, 0.124],
        [y + 0.022, 0.108, 0.125],
        [y + 0.028, 0.107, 0.123, 0, 0.84],
      ],
      bandage,
      j,
      CLOTH,
      0.95,
      40,
      (p, a, k) => {
        p.y += 0.01 * sin(a + 0.37 * j) + 0.004 * cos(2 * a) + 0.0023 * sin(3 * a + k * 0.6)
      },
    )
    const overlap = cloth[3].map((p, i) => {
      const a = (2 * PI * i) / 40
      return p.clone().add(V(0.003 * sin(a), 0.011 * sin(a * j) + 0.004 * cos(3 * a), 0.003 * cos(a)))
    })
    welt(b, overlap, 0.0014, 0xb4afa8)
  }
  const strap = cut(
    b,
    [
      [-0.263, 0.109, 0.126],
      [-0.261, 0.111, 0.128],
      [-0.231, 0.112, 0.129],
      [-0.228, 0.109, 0.126],
    ],
    indigo,
    1,
    leather,
  )
  welt(b, strap[0], 0.0018, midnight, leather)
  welt(b, strap[3], 0.0018, midnight, leather)

  for (let i of [1, 2]) stitches(b, [...strap[i], strap[i][0]], 0x557091, leather, 0.007)
  b.place(0.139, -0.249, 0.013, [0.035, 1.396, -0.042], () => {
    const bag = cut(
      b,
      [
        [-0.111, 0.044, 0.027, 0, 0.72],
        [-0.103, 0.057, 0.036],
        [-0.086, 0.059, 0.038],
        [-0.046, 0.058, 0.039, 0, 0.95],
        [0.007, 0.061, 0.038, 0, 0.89],
        [0.072, 0.061, 0.038],
        [0.102, 0.058, 0.035],
        [0.111, 0.05, 0.024],
      ],
      indigo,
      1,
      leather,
      0.304,
      24,
    )
    welt(b, bag[1], 0.003, midnight, leather)
    for (let f of [-1, 1]) {
      line(
        b,
        [V(f * 0.051, -0.099, 0.028), V(f * 0.053, -0.08, 0.031), V(f * 0.054, 0.073, 0.03)],
        0.0021,
        trim,
        leather,
      )
    }

    for (const i of [6, 18]) {
      const edge = bag.slice(1, -1).map((r) => r[i])
      line(b, edge, 0.0031, midnight, leather)
      stitches(
        b,
        edge.map((p) => p.clone().add(V(0, 0, 0.005))),
        0x5e7594,
        leather,
      )
    }
    const flap = cut(
      b,
      [
        [0.025, 0.057, 0.032, 0.006, 0.78],
        [0.03, 0.062, 0.039, 0.005],
        [0.096, 0.061, 0.039, 0.004],
        [0.114, 0.053, 0.025, 0.002],
      ],
      indigo,
      1,
      leather,
      0.338,
      32,
      (p, a, j) => {
        p.y += 0.021 * clamp(cos(a)) * (-1 + 0.45 * Math.min(j, 2))
        p.z += 0.004 * clamp(cos(a))
      },
    )
    welt(b, flap[1], 0.0032, midnight, leather)
    stitches(
      b,
      flap[1].map((p) => p.clone().add(V(0, 0.005, 0.0004))),
      0x6780a4,
      leather,
    )
    b.ball(0, 0.033, 0.049, 0.015, 0.015, 0.0038, midnight, leather, 12)
    b.ball(0, 0.033, 0.053, 0.009, 0.009, 0.0038, midnight, METAL, 10)
    b.ball(0, 0.033, 0.056, 0.0053, 0.0053, 0.0021, 0x748198, METAL, 8)
  })
}

export function kidThigh(b, s) {
  const wrapped = s > 0
  const rings = fabric(
    b,
    [
      [-0.491, 0.035, 0.038, -0.007, 0.82],
      [-0.475, 0.067, 0.07, -0.009, 0.94],
      [-0.453, 0.079, 0.089, -0.007, 0.97],
      [-0.426, 0.086, 0.099, -0.003, 1, 0.003],
      [-0.4, 0.087, 0.095, 0, 1, 0.007],
      [-0.378, 0.083, 0.086, 0, 0.89, 0.009],
      [-0.361, 0.093, 0.099, 0, 0.98, 0.009],
      [-0.336, 0.096, 0.106, 0, 1.035, 0.009],
      [-0.308, 0.094, 0.108, 0, 0.925, 0.005],
      [-0.272, wrapped ? 0.097 : 0.103, wrapped ? 0.109 : 0.116, 0, 0.97, 0.003],
      [-0.205, wrapped ? 0.099 : 0.106, wrapped ? 0.111 : 0.119, 0, 0.98, 0.003],
      [-0.184, 0.102, 0.117, 0, 1, 0.007],
      [-0.148, 0.105, 0.119, 0, 0.96, 0.008],
      [-0.12, 0.1, 0.116, 0, 0.92, 0.008],
      [-0.106, 0.104, 0.121, 0, 0.98, 0.007],
      [-0.066, 0.099, 0.116, 0, 1, 0.006],
      [-0.014, 0.091, 0.107, 0, 0.94],
      [0.037, 0.071, 0.084, 0, 0.84],
      [0.06, 0.051, 0.056, 0, 0.7],
    ],
    s,
    [
      [-0.35, 0.17, 0.061, 0.013, 0.012],
      [-0.367, 3.6, -0.041, 0.014, 0.009, 0.73],
      [-0.39, 1.1, -0.078, 0.011, 0.009, 0.57],
      [-0.101, 3.28, -0.109, 0.012, 0.009, 0.62],
      [-0.12, 0.23, 0.074, 0.013, 0.009, 0.72],
      [-0.156, 1.44, 0.079, 0.014, 0.011, 0.68],
      [-0.159, -1.34, 0.075, 0.016, 0.009, 0.87],
      ...(wrapped
        ? [
            [-0.175, 3.31, 0.025, 0.009, 0.004, 0.58],
            [-0.329, 2.91, -0.038, 0.013, 0.006, 0.53],
          ]
        : [
            [-0.257, 3.12, 0.137, 0.018, 0.009, 0.61],
            [-0.279, 0.2, -0.091, 0.021, 0.01, 0.85],
            [-0.309, 1.83, -0.071, 0.013, 0.008, 0.59],
          ]),
    ],
  )
  const seamRows = rings.filter((r) => r[0].y > -0.417 && r[0].y < -0.008)
  seamRows.unshift(array(rings[0].length, () => V(s * 0.086, -0.426, 0)))
  outseam(b, seamRows, s)
  if (s > 0) kunaiCase(b)
}

export function kidCalf(b, s) {
  // A short strip of skin is visible below the turned-up cuff.
  cut(
    b,
    [
      [-0.351, 0.044, 0.05],
      [-0.306, 0.045, 0.052],
      [-0.258, 0.049, 0.054, 0, 0.97],
      [-0.205, 0.052, 0.059, 0, 0.74],
    ],
    complexion,
    s,
    skin,
  )

  const pants = fabric(
    b,
    [
      [-0.218, 0.069, 0.077, 0, 0.79],
      [-0.176, 0.082, 0.09, 0.005, 0.96],
      [-0.146, 0.089, 0.097, 0.007, 0.94, 0.006],
      [-0.131, 0.087, 0.095, 0.006, 0.87, 0.008],
      [-0.116, 0.093, 0.098, 0.006, 1, 0.009],
      [-0.087, 0.092, 0.098, 0.005, 0.95, 0.011],
      [-0.067, 0.084, 0.093, 0.004, 0.83, 0.008],
      [-0.049, 0.087, 0.096, 0.003, 0.99, 0.009],
      [-0.028, 0.084, 0.091, 0, 1, 0.007],
      [0.001, 0.083, 0.087, 0, 0.95, 0.004],
      [0.023, 0.078, 0.082, 0, 0.93],
      [0.059, 0.063, 0.071, 0, 0.89],
      [0.073, 0.04, 0.043, 0, 0.73],
    ],
    s,
    [
      [-0.096, 3.4, 0.049, 0.012, 0.009, 0.69],
      [-0.061, 2.73, -0.037, 0.011, 0.008, 0.56],
      [-0.102, 0.69, -0.054, 0.013, 0.009, 0.94],
      [-0.046, 0.23, 0.034, 0.011, 0.011, 0.81],
      [-0.141, 2.1, -0.018, 0.01, 0.01, 0.51],
      [-0.108, -1.39, 0.075, 0.014, 0.01, 0.78],
    ],
  )
  const seamRows = pants.filter((r) => r[0].y < -0.005)
  seamRows.push(array(pants[0].length, () => V(s * 0.086, 0, 0)))
  outseam(b, seamRows, s)
  const cuff = cut(
    b,
    [
      [-0.253, 0.063, 0.069, 0, 0.58],
      [-0.257, 0.082, 0.088, 0, 0.78],
      [-0.251, 0.088, 0.094, 0, 0.98],
      [-0.234, 0.089, 0.095],
      [-0.217, 0.088, 0.096, 0.002, 0.96],
      [-0.198, 0.091, 0.095, 0.002, 0.98],
      [-0.18, 0.091, 0.097, 0.004, 1.02],
      [-0.163, 0.095, 0.102, 0.004, 0.93],
      [-0.154, 0.096, 0.103, 0.004, 0.99],
      [-0.149, 0.092, 0.098, 0.004, 0.84],
      [-0.153, 0.082, 0.087, 0, 0.57],
    ],
    orange,
    s,
    CLOTH,
    0.927,
    40,
    (p, a, j) => {
      const u = j / 10
      p.y += 0.005 * sin(a * 2 + s) + 0.003 * cos(a * 3 + u) + 0.005 * s * sin(a)
      const bend =
        0.003 * cos(5 * a + u * 1.6) +
        0.002 * sin(8 * a - u) -
        0.008 * bell((u - 0.39 - 0.26 * s * sin(a)) / 0.126) * bell((cos(a) + 0.96) / 0.34)
      p.x += sin(a) * bend
      p.z += cos(a) * bend
      return 1 + 13 * bend
    },
  )
  welt(b, cuff[1], 0.0019, seam)
  welt(b, cuff[8], 0.0023, seam)
  stitches(b, [...cuff[7], cuff[7][0]], stitch, CLOTH, 0.008, 0.0011)
  outseam(b, cuff.slice(1, 9), s)
  const boot = cut(
    b,
    [
      [-0.432, 0.046, 0.054, 0, 0.78],
      [-0.403, 0.053, 0.061],
      [-0.37, 0.054, 0.064],
      [-0.355, 0.058, 0.066, 0, 0.91, 0.003],
      [-0.342, 0.056, 0.063, 0, 0.89, 0.002],
      [-0.329, 0.062, 0.069],
      [-0.299, 0.062, 0.069],
      [-0.29, 0.058, 0.061, 0, 0.89],
      [-0.295, 0.045, 0.05, 0, 0.64],
    ],
    indigo,
    s,
    leather,
  )
  const outer = s > 0 ? 8 : 24
  line(
    b,
    boot.slice(1, 8).map((r) => r[outer]),
    0.0028,
    midnight,
    leather,
  )
  for (const k of [1, 2]) {
    const loop = boot[6].map((p, i) => {
      const a = (PI * i) / 16
      return p.clone().add(V(0.0015 * sin(a), -0.023 + 0.014 * (k - 1) + 0.007 * s * sin(a), 0.0015 * cos(a)))
    })
    welt(b, loop, k === 1 ? 0.0032 : 0.0018, k === 1 ? midnight : trim, leather)
  }
  b.ball(s * 0.064, -0.311, 0, 0.0036, 0.007, 0.007, 0x8994a2, METAL, 10)
  welt(b, boot[5], 0.0036, midnight, leather)
  welt(b, boot[7], 0.0025, midnight, leather)
}

export function kidSandal(b, s) {
  // The walking solver expects a heel 76 mm behind the ankle and a 104 mm drop.
  const tread = cut(
    b,
    [
      [-0.103, 0.059, 0.132, -0.058, 0.84],
      [-0.099, 0.064, 0.139, -0.058],
      [-0.08, 0.066, 0.14, -0.058],
      [-0.074, 0.065, 0.139, -0.058],
      [-0.072, 0.06, 0.134, -0.058, 0.79],
    ],
    midnight,
    s,
    leather,
    0.697,
    40,
    (p, a) => {
      const instep = bell((p.z + 0.029) / 0.059),
        side = sin(a) * s
      p.x *= 1 - (0.073 - 0.055 * side) * instep
      p.y += 0.0027 * instep * (1 - side)
    },
  )
  welt(b, tread[2], 0.0022, 0x0d182d, leather)
  welt(b, tread[3], 0.0021, trim, leather)
  stitches(b, [...tread[1], tread[1][0]], 0x536785, leather)
  for (let j = 0; j < 7; j++) {
    const z = 0.042 - j * 0.032
    for (const side of [-1, 1])
      b.place(side * 0.024, -0.102, z, 0.31 * side, () =>
        b.box(0, 0, 0, 0.048, 0.006, 0.014, 0x273652, 0.001, leather),
      )
  }
  const upper = cut(
    b,
    [
      [-0.079, 0.058, 0.11, -0.04, 0.76],
      [-0.061, 0.061, 0.112, -0.04],
      [-0.042, 0.059, 0.109, -0.036],
      [-0.021, 0.056, 0.093, -0.024],
      [-0.005, 0.051, 0.077, -0.012],
      [0.018, 0.051, 0.065, -0.003],
      [0.037, 0.051, 0.058],
      [0.049, 0.044, 0.049, 0, 0.89],
    ],
    indigo,
    s,
    leather,
    0.769,
  )
  for (let k of [3, 29])
    line(
      b,
      upper.slice(1, -1).map((r) => r[k]),
      0.0024,
      midnight,
      leather,
    )

  for (const side of [-1, 1]) {
    const edge = upper.slice(1, 6).map((row, j) => row[side > 0 ? 10 - j : 22 + j])
    line(b, edge, 0.0031, midnight, leather)
    stitches(
      b,
      edge.map((p) => p.clone().add(V(side * 0.001, 0, 0.004))),
      0x647797,
      leather,
      0.006,
    )
  }
  const heel = upper.slice(1, 5).map((r, j) =>
    r
      .slice(-3)
      .concat(r.slice(0, 4))
      .map((p, i) => p.clone().add(V(0, (-0.008 * (i - 3) ** 2) / 9, 0.0025))),
  )
  b.skin(heel, 0x1d3255, leather, true, false)
  line(b, heel.at(-1), 0.0025, midnight, leather)
  stitches(
    b,
    heel.at(-1).map((p) => p.clone().add(V(0, -0.004, 0.0004))),
    0x627497,
    leather,
  )
  const band = cut(
    b,
    [
      [-0.007, 0.052, 0.067, -0.007, 0.89],
      [-0.004, 0.055, 0.071, -0.006],
      [0.016, 0.055, 0.068, -0.003],
      [0.022, 0.052, 0.065, -0.003, 0.94],
    ],
    indigo,
    s,
    leather,
  )
  welt(b, band[1], 0.0026, midnight, leather)
  for (let i = 0; i < 5; i++) {
    const w = [0.016, 0.013, 0.012, 0.011, 0.01][i],
      x = [-0.045, -0.019, 0.005, 0.026, 0.045][i] * s
    const length = [0.055, 0.052, 0.049, 0.044, 0.036][i]
    b.place(x, -0.06 - 0.001 * i, -0.133, [-PI * 0.5, 0, 0], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [0, w, w],
          [0.011, w, w],
          [length * 0.46, w * 0.98, w * 1.03],
          [length * 0.57, w * 0.957, w * 0.935],
          [length * 0.71, w, w * 0.96],
          [length * 0.84, w * 0.945, w * 0.92],
          [length * 0.95, w * 0.72, w * 0.72],
          [length, w * 0.3, w * 0.44],
        ],
        (k, j) => tint(complexion, [0.63, 0.69, 0.97, 0.88, 1, 0.99, 0.95, 0.83][j]),
        skin,
        12,
      )
      b.ball(0, length * 0.76, w * 0.923, w * 0.62, 0.007, 0.0022, 0xe9b596, skin, 8)
    })
  }
  const strap = []
  for (let j = 0; j < 5; j++) {
    let row = []
    for (let i = 0; i < 17; i++) {
      const a = PI * (i / 16 - 0.5)
      row.push(
        V(
          0.063 * sin(a),
          -0.074 + (0.071 - j * 0.004) * Math.max(0, cos(a)) ** 0.595,
          -0.094 - j * 0.013 + 0.006 * Math.abs(sin(a)),
        ),
      )
    }
    strap.push(row)
  }
  b.skin(strap, (i, j) => tint(indigo, [0.79, 0.94, 0.98, 1, 0.87][j]), leather, true, false)
  for (const i of [1, 3]) {
    stitches(b, strap[i], 0x7584a1, leather, 0.006, 0.00087)
  }
  line(b, strap[0], 0.0022, midnight, leather)
  line(b, strap.at(-1), 0.0025, midnight, leather)
}
