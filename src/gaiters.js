import { V, array, cos, sin, PI, TAU, tint, CLOTH, METAL } from './geo.js'

const SKIN = 22,
  LEATHER = 23
const sole = 0x221f23,
  pocket = 0x354147,
  webbing = 0x22272b,
  ivory = 0xe6dcc8
const bootColor = { lee: 0x253960, gaara: 0x382f31, sakura: 0x503f3b, naruto: 0x222732, sasuke: 0x464435 }
const seamColor = { lee: 0x17223f, gaara: 0x211c20, sakura: 0x34282a, naruto: 0x11151e, sasuke: 0x27271f }

// Profiles follow the local limb axis. The six columns are height, width,
// depth, forward offset, ambient occlusion and crease amplitude.
function section(b, v, s, profile, color, mat = CLOTH, e = 1) {
  const n = v.n
  const rows = v.hi
    ? profile
    : profile.filter((r, i) => i === 0 || i === profile.length - 1 || i % (v.mid ? 2 : 3) === 1)
  const slim = v.character === 'sasuke' && mat === CLOTH ? 0.922 : 1
  const rings = rows.map(([y, w, d, z = 0, , fold = 0]) =>
    array(n, (i) => {
      const a = (TAU * i) / n
      const force =
        fold * (0.5 * cos(3 * a * s + 49 * y) + 0.19 * sin(7 * a - 36 * y) + 0.21 * cos(4 * a + 81 * y * s))
      const r = (t) => Math.sign(t) * Math.pow(Math.abs(t), e)
      const p = V(
        slim * w * r(sin(a)) + force * sin(a),
        y + fold * (0.86 * sin(2 * a + y * 34 * s) + 0.39 * cos(a * 3 + 71 * y)),
        z + slim * d * r(cos(a)) + force * cos(a),
      )
      if (v.character === 'sakura' && mat === SKIN && y < -0.26) {
        const patella = Math.exp(-(((y + 0.421) / 0.03) ** 2))
        p.z -= 0.0061 * patella * Math.max(0, -cos(a)) ** 6
        p.x -= s * 0.0043 * Math.exp(-(((y + 0.373) / 0.035) ** 2))
      }
      if (mat === LEATHER && v.character !== 'naruto' && profile[0][0] < -0.3) {
        const fold = Math.exp(-(((y + 0.344) / 0.047) ** 2))
        const tuck = 0.0032 * fold * sin(a * s * 2.7 + y * 156 + sin(a * 3) * 0.65)
        p.z += cos(a) * tuck
        p.x += sin(a) * tuck
        p.y -= 0.0058 * cos(a) * Math.max(0, 1 - Math.abs(y + 0.03) / 0.079)
      }
      if (slim < 1) {
        const gather = Math.max(0, 1 - Math.abs(y + 0.149) / 0.095)
        const tuck = 0.0041 * gather * cos(4 * a * s - 84 * y + 1.15 * sin(3 * a))
        p.z += cos(a) * tuck
        p.x += sin(a) * tuck
      }
      return p
    }),
  )
  b.skin(rings, (i, j) => tint(color, rows[j][4] ?? 1), mat)
  return rings
}
function cord(b, points, r, c, m = LEATHER) {
  b.pipe(points, r, c, m, 5)
}
function hem(b, ring, r, c, mat = LEATHER) {
  cord(b, [...ring, ring[0]], r, c, mat)
}
function topstitch(b, points, c) {
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1],
      q = points[i]
    const steps = Math.max(1, Math.round(p.distanceTo(q) / 0.009))
    for (let j = 0; j < steps; j++) {
      const a = p.clone().lerp(q, (j + 0.18) / steps)
      const d = p.clone().lerp(q, (j + 0.79) / steps)
      b.pipe([a, d], 0.00081, c, CLOTH, 4)
    }
  }
}
function band(b, v, y, r, d, h, c, m = CLOTH, bias = 0) {
  b.lathe(
    0,
    y,
    0,
    [
      [-h / 2, r, d],
      [h / 2, r, d],
    ],
    c,
    m,
    v.n,
    (p, a) => (p.y += bias * sin(a)),
  )
}
export function harness(b, v, s, shorts) {
  const y = shorts ? -0.248 : -0.196
  const cut = v.legend ? Math.min(1.13, (v.waist / 0.156) ** 0.52) : 1
  const w = v.legend ? (shorts ? 0.092 : 0.094) * cut : shorts ? 0.098 : 0.111,
    d = v.legend ? (shorts ? 0.103 : 0.106) * cut : shorts ? 0.108 : 0.127
  const count = v.hi ? (shorts ? 3 : 6) : 1
  for (let j = 0; j < count; j++) {
    const height = (shorts ? 0.053 : 0.099) / count
    const start = y + (j - count * 0.5) * height
    b.lathe(
      0,
      start,
      0,
      [
        [0, w - 0.003, d - 0.003],
        [0.004, w, d],
        [height + 0.007, w + 0.002, d + 0.003],
      ],
      (i, t) => tint(ivory, t === 0 ? 0.55 : 0.89 + 0.1 * sin(j * 2.35)),
      CLOTH,
      v.n,
      (p, a) => (p.y += 0.007 * cos(a + 1.31 * j) + 0.004 * cos(a * 2)),
    )
  }
  if (!v.mid) return
  if (!shorts) band(b, v, y, w + 0.004, d + 0.006, 0.032, webbing, LEATHER, 0.006)
  else {
    band(b, v, y, w + 0.004, d + 0.006, 0.021, webbing, LEATHER, -0.008)
    band(b, v, y, w + 0.005, d + 0.007, 0.014, pocket, LEATHER, -0.008)
  }
  b.place(s * (w + 0.026), y, 0, [0, s * 1.49, -s * 0.079], () => {
    const height = v.legend ? 0.139 : shorts ? 0.191 : 0.161
    b.box(0, 0, 0, 0.104, height, 0.055, webbing, 0.008, LEATHER)
    b.box(0, 0, 0.018, 0.099, height - 0.008, 0.041, pocket, 0.006, LEATHER)
    b.box(0, height * 0.334, 0.041, 0.103, height * 0.342, 0.009, tint(pocket, 1.08), 0.004, LEATHER)
    if (!v.hi) return
    for (let f of [-1, 1]) {
      cord(
        b,
        [
          V(0.046 * f, -height * 0.446, 0.036),
          V(0.046 * f, 0.034, 0.038),
          V(0.046 * f, 0.452 * height, 0.044),
        ],
        0.0024,
        webbing,
      )
      for (let i = 0; i < 10; i++) {
        let h = -height * 0.427 + i * height * 0.056
        cord(b, [V(0.041 * f, h, 0.039), V(0.041 * f, h + 0.005, 0.039)], 0.00081, 0x897e70, CLOTH)
      }
    }
    cord(
      b,
      [V(-0.047, 0.17 * height, 0.044), V(0, 0.134 * height, 0.045), V(0.047, 0.17 * height, 0.044)],
      0.0023,
      webbing,
    )
    b.ball(0, 0.23 * height, 0.046, 0.006, 0.006, 0.0025, 0x77787a, METAL, 8)
    if (shorts) {
      topstitch(
        b,
        [
          V(-0.044, 0.45 * height, 0.046),
          V(-0.044, 0.21 * height, 0.046),
          V(0, 0.176 * height, 0.046),
          V(0.044, 0.21 * height, 0.046),
          V(0.044, 0.45 * height, 0.046),
        ],
        0x998e7c,
      )
      for (const f of [-1, 1])
        b.ball(0.037 * f, -height * 0.4, 0.04, 0.0034, 0.0034, 0.0022, 0xa59a86, METAL, 8)
    }
  })
}

export function leg(b, v, s) {
  const short = v.character === 'sakura',
    orange = v.character === 'naruto'
  if (short) {
    // The knee is modelled on the thigh so the patella follows the femur.
    section(
      b,
      v,
      s,
      [
        [-0.486, 0.031, 0.036],
        [-0.469, 0.048, 0.058, -0.003, 0.94],
        [-0.451, 0.055, 0.063, -0.004, 0.98],
        [-0.427, 0.059, 0.067, -0.006],
        [-0.407, 0.062, 0.069, -0.003],
        [-0.376, 0.064, 0.071],
        [-0.323, 0.072, 0.077],
        [-0.277, 0.081, 0.087],
        [-0.238, 0.087, 0.094, 0, 0.94],
        [-0.213, 0.091, 0.099, 0, 0.71],
        [-0.15, 0.087, 0.094, 0, 0.61],
      ],
      v.skin,
      SKIN,
    )
    const cut = s > 0 ? -0.217 : -0.194
    const stocking = section(
      b,
      v,
      s,
      [
        [cut, 0.093, 0.104, 0, 0.69],
        [cut + 0.012, 0.096, 0.105],
        [cut + 0.051, 0.097, 0.107],
        [-0.11, 0.095, 0.105, 0, 0.91],
        [-0.046, 0.088, 0.1],
        [0.032, 0.073, 0.078],
      ],
      0x292a30,
    )
    if (v.hi) hem(b, stocking[0], 0.0032, 0x1d1b20, CLOTH)
    if (s > 0) harness(b, v, s, true)
    return
  }
  const pants = v.pants
  const profile = [
    [-0.466, 0.053, 0.063, -0.005, 0.68],
    [-0.452, 0.074, 0.078, -0.004, 0.86],
    [-0.425, 0.085, 0.097, -0.002, 1, 0.005],
    [-0.393, 0.086, 0.091, 0, 0.95, 0.011],
    [-0.376, 0.082, 0.084, 0, 0.75, 0.01],
    [-0.358, 0.088, 0.093, 0, 0.99, 0.012],
    [-0.323, 0.093, 0.099, 0, 1.04, 0.01],
    [-0.268, 0.096, 0.107, 0, 0.95, 0.01],
    [-0.215, 0.1, 0.112, 0, 0.96, 0.006],
    [-0.151, 0.105, 0.118, 0, 0.9, 0.008],
    [-0.125, 0.105, 0.116, 0, 0.98, 0.009],
    [-0.108, 0.099, 0.111, 0, 0.78, 0.009],
    [-0.089, 0.102, 0.115, 0, 0.96, 0.012],
    [-0.034, 0.096, 0.106, 0, 0.91, 0.008],
    [0.032, 0.075, 0.082, 0, 0.78],
  ]
  if (!orange) {
    // The purple overskirt sits close to the right hip at the sword knot.
    for (const row of profile)
      if (row[0] > -0.154) {
        row[1] *= 0.879
        row[2] *= 0.9
      }
  }
  const rings = section(b, v, s, profile, pants)
  if (v.hi) {
    const stripe = rings.slice(1, -1).map((r) => r[Math.round(v.n * (s > 0 ? 0.25 : 0.75))])
    cord(b, stripe, 0.0021, tint(pants, 0.77), CLOTH)
    cord(
      b,
      stripe.map((p) => V(p.x, p.y, p.z + 0.004)),
      0.0013,
      tint(pants, 1.21),
      CLOTH,
    )
  }
  if (orange && s > 0) harness(b, v, s, false)
}

export function shin(b, v, s, bootOnly = false) {
  const short = v.character === 'sakura',
    orange = v.character === 'naruto'
  const boot = bootColor[v.character],
    edge = seamColor[v.character]
  if (!bootOnly && short) {
    section(
      b,
      v,
      s,
      [
        [-0.115, 0.054, 0.058, 0.006],
        [-0.077, 0.058, 0.064, 0.003],
        [-0.049, 0.058, 0.062],
        [-0.022, 0.056, 0.063],
        [0.007, 0.052, 0.058],
        [0.032, 0.04, 0.05],
      ],
      v.skin,
      SKIN,
    )
  } else if (!bootOnly) {
    const trousers = section(
      b,
      v,
      s,
      [
        [-0.213, 0.054, 0.059, 0.006, 0.56],
        [-0.203, 0.063, 0.069, 0.006, 0.74],
        [-0.198, 0.073, 0.085, 0.008, 0.91, 0.004],
        [-0.179, 0.079, 0.09, 0.009, 0.97, 0.007],
        [-0.161, 0.076, 0.085, 0.009, 0.73, 0.01],
        [-0.149, 0.086, 0.097, 0.006, 1, 0.013],
        [-0.121, 0.089, 0.097, 0.008, 0.92, 0.014],
        [-0.093, 0.079, 0.089, 0.007, 0.76, 0.012],
        [-0.081, 0.088, 0.093, 0.005, 0.94, 0.01],
        [-0.051, 0.083, 0.086, 0.003, 0.98, 0.007],
        [-0.026, 0.082, 0.09, -0.002, 1, 0.006],
        [0.003, 0.078, 0.082, -0.003, 0.91],
        [0.036, 0.068, 0.07],
        [0.052, 0.051, 0.059],
      ],
      v.pants,
    )
    if (v.hi) {
      hem(b, trousers[2], 0.0025, orange ? 0x934526 : 0x181720, CLOTH)
      cord(
        b,
        trousers.slice(2, -2).map((r) => r[Math.round(v.n * (s > 0 ? 0.25 : 0.75))]),
        0.00186,
        orange ? 0xb05525 : 0x1d1a26,
        CLOTH,
      )
    }
  }
  // Fitted boot with a rolled upper facing, fuller at the calf than the ankle.
  const base = [
    [-0.423, 0.05, 0.058, 0, 0.71],
    [-0.396, 0.052, 0.063],
    [-0.369, 0.051, 0.061, 0, 0.9, 0.003],
    [-0.349, 0.051, 0.06, 0, 0.8, 0.002],
    [-0.341, 0.055, 0.062, 0, 1, 0.003],
    [-0.323, 0.052, 0.061, 0.001, 0.92, 0.003],
    [-0.277, 0.056, 0.063, 0.004],
    [-0.219, 0.062, 0.068, 0.008],
    [-0.171, 0.068, 0.074, 0.009],
  ]
  const top = short
    ? [
        [-0.126, 0.074, 0.081, 0.01],
        [-0.091, 0.074, 0.082, 0.01],
        [-0.064, 0.07, 0.078, 0.008],
        [-0.038, 0.067, 0.074, 0.007, 0.93],
        [-0.03, 0.067, 0.074, 0.007, 0.87],
        [-0.032, 0.059, 0.066, 0.006, 0.68],
        [-0.058, 0.056, 0.063, 0.004, 0.58],
      ]
    : [[-0.146, 0.057, 0.065, 0.005, 0.72]]
  if (!short && !orange) base[8] = [-0.171, 0.058, 0.064, 0.006]
  const leg = section(b, v, s, [...base, ...top], boot, LEATHER)
  if (v.hi) {
    if (short) hem(b, leg[leg.length - 3], 0.0022, edge)
    hem(b, leg[1], 0.0024, edge)
    const seam = leg.slice(1, short ? -3 : -1).map((r) => r[0])
    cord(b, seam, 0.0027, edge)
    if (orange) {
      band(b, v, -0.243, 0.066, 0.079, 0.031, edge, LEATHER, -0.006 * s)
      band(b, v, -0.244, 0.067, 0.08, 0.019, boot, LEATHER, -0.006 * s)
    } else {
      // Pieced leather panels taper into the ankle. Their longitudinal
      // stitching tracks the same creases as the upper, including at the cuff.
      const outside = Math.round(v.n * (s > 0 ? 0.25 : 0.75))
      const thread = short ? 0xa5846c : 0x938668
      const shaft = leg.slice(1, short ? -2 : -1)
      const strip = shaft.map((r, j) =>
        [-1, 0, 1].map((f) => {
          const a = r[outside],
            p = a.clone().lerp(r[outside + f], j === 0 ? 0.34 : 0.69)
          p.x += s * (f === 0 ? 0.0032 : 0.0018)
          p.z -= 0.002
          return p
        }),
      )
      b.skin(strip, tint(boot, 0.875), LEATHER, true, false)
      for (const f of [0, 2]) {
        cord(
          b,
          strip.map((r) => r[f]),
          0.0015,
          edge,
        )
        topstitch(
          b,
          strip.map((r) => r[f].clone().lerp(r[1], 0.265)),
          thread,
        )
      }
      if (short) {
        const welt = leg.at(-4)
        hem(b, welt, 0.00124, tint(edge, 1.19))
        topstitch(
          b,
          [...welt, welt[0]].map((p) => V(p.x * 1.013, p.y - 0.004, p.z * 1.011)),
          thread,
        )
        const anchor = strip.at(-2)[1]
        b.ball(anchor.x, anchor.y, anchor.z, 0.0025, 0.004, 0.004, 0x92745e, METAL, 9)
      }
    }
  }
}

// Contoured sole. The inside edge narrows below the arch, the outside
// edge curves around the small toe and the tread turns upward at the tip.
function outsole(b, v, s) {
  const n = v.hi ? 32 : v.mid ? 16 : 9
  const tall = v.character === 'sakura'
  const footing = [
    [-0.094, 0.95],
    [-0.088, 1],
    [-0.075, 1],
    [tall ? -0.061 : -0.068, 0.975],
  ]
  const rows = footing.map(([y, m], j) =>
    array(n, (i) => {
      let a = (TAU * i) / n,
        x = Math.sign(sin(a)) * Math.abs(sin(a)) ** 0.744,
        z = Math.sign(cos(a)) * Math.abs(cos(a)) ** 0.69
      const arch = Math.exp(-(((z - 0.23) / 0.33) ** 2))
      const width = 0.063 - 0.009 * z - 0.006 * arch
      const raise = arch * (tall ? 0.016 : 0.007) * (1 - j * 0.25)
      return V(
        s * (x * width * m + 0.006 * arch - 0.016 * Math.max(0, -z) ** 5),
        y + raise + 0.008 * Math.max(0, -z) ** 6,
        -0.064 + 0.137 * z * m,
      )
    }),
  )
  b.skin(rows, (i, j) => tint(sole, [0.73, 0.91, 1.18, 0.83][j]), LEATHER)
  for (let row of [rows[0], rows.at(-1)]) {
    let center = V(0, row[0].y, -0.063)
    for (let i = 0; i < n; i++) b.tri(center, row[i], row[(i + 1) % n], sole, LEATHER)
  }
  if (v.hi) {
    hem(b, rows[2], 0.0018, 0x433934)
    for (let j = 0; j < 7; j++) {
      const z = 0.044 - j * 0.034
      b.box(
        0,
        -0.093 + (j === 2 || j === 3 ? 0.005 : 0),
        z,
        0.084 + 0.003 * j,
        0.004,
        0.021,
        0x171719,
        0.0016,
        LEATHER,
      )
    }
  }
}
function toes(b, v, s) {
  if (!v.mid) {
    b.ball(0, -0.045, -0.144, 0.059, 0.027, 0.046, v.skin, SKIN, 6)
    return
  }
  for (let i = 0; i < 5; i++) {
    const x = s * [-0.046, -0.019, 0.005, 0.026, 0.044][i],
      w = [0.0156, 0.013, 0.0119, 0.0107, 0.0096][i]
    const length = [0.053, 0.052, 0.046, 0.039, 0.032][i]
    const y = -0.052 - (i - 2) * 0.001
    b.place(x, y, -0.138, [-PI / 2, 0, 0.018 * s], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [0, w * 0.97, w * 0.92],
          [0.014, w, w],
          [length * 0.71, w, w * 0.96],
          [length * 0.922, w * 0.81, w * 0.87],
          [length, w * 0.274, w * 0.381],
        ],
        (j, k) => tint(v.skin, [0.71, 0.89, 1, 0.96, 0.87][k]),
        SKIN,
        v.hi ? 10 : 6,
      )
      if (v.hi) b.ball(0, length * 0.77, w * 0.88, w * 0.644, 0.0072, w * 0.178, tint(v.skin, 1.071), SKIN, 8)
    })
  }
}
export function shoe(b, v, s) {
  const open = v.character === 'sasuke'
  const boot = bootColor[v.character],
    edge = seamColor[v.character]
  outsole(b, v, s)
  const instep = [
    [-0.069, 0.052, 0.112, -0.039, 0.73],
    [-0.055, 0.056, 0.115, -0.04, 0.87],
    [-0.037, 0.054, 0.107, -0.034],
    [-0.019, 0.05, 0.082, -0.022],
    [0.007, 0.046, 0.064, -0.008],
    [0.019, 0.044, 0.052],
    [0.036, 0.039, 0.043, 0, 0.76],
  ]
  const upper = section(b, v, s, instep, open ? v.skin : boot, open ? SKIN : LEATHER, 0.8)
  toes(b, v, s)
  // A curved band over the ball of the foot leaves the toes uncovered.
  const count = v.hi ? 15 : v.mid ? 9 : 5
  const rows = array(4, (j) =>
    array(count, (i) => {
      const a = PI * (i / (count - 1) - 0.5)
      return V(
        0.061 * sin(a),
        -0.065 + (0.064 - 0.005 * j) * Math.pow(Math.max(0, cos(a)), 0.57),
        -0.101 - 0.015 * j + 0.006 * Math.abs(sin(a)),
      )
    }),
  )
  b.skin(rows, (i, j) => (j === 3 ? edge : boot), LEATHER, true, false)
  if (v.hi) {
    cord(b, rows[3], 0.0023, edge)
    cord(b, rows[0], 0.0023, edge)
    if (v.character !== 'naruto') {
      const thread = open ? 0x94876b : 0xae8a75
      for (const id of [0, 3]) {
        topstitch(
          b,
          rows[id].map((p, i) => p.clone().lerp(rows[3 - id][i], 0.118)),
          thread,
        )
      }
      const heel = upper.slice(0, 5).map((r, j) =>
        [-2, -1, 0, 1, 2].map((f) => {
          const p = r[(f + v.n) % v.n].clone()
          p.z += 0.0025
          p.y -= (0.003 * Math.abs(f) * j) / 4
          return p
        }),
      )
      b.skin(heel, tint(boot, 0.89), LEATHER, true, false)
      cord(b, heel.at(-1), 0.002, edge)
      for (const i of [0, 4])
        cord(
          b,
          heel.map((r) => r[i]),
          0.0019,
          edge,
        )
    }
  }
  if (open) {
    for (let f of [-1, 1]) {
      const rows = array(4, (j) =>
        array(5, (i) => {
          const u = i / 4 - 0.5,
            t = j / 3
          return V(f * (0.053 + 0.008 * sin(PI * t)), 0.016 - t * 0.083, -0.028 + 0.048 * u + 0.012 * t)
        }),
      )
      b.skin(rows, boot, LEATHER, true, false)
      if (v.hi) {
        for (const i of [0, 4])
          cord(
            b,
            rows.map((r) => r[i]),
            0.0021,
            edge,
          )
        topstitch(
          b,
          rows.map((r) => r[1]),
          0x938661,
        )
        b.ball(f * 0.06, -0.035, -0.019, 0.003, 0.005, 0.005, 0x9b896d, METAL, 8)
      }
    }
  }
  const ankle = section(
    b,
    v,
    s,
    [
      [-0.012, open ? 0.053 : 0.05, open ? 0.082 : 0.068, open ? -0.017 : -0.006, 0.9],
      [-0.007, open ? 0.057 : 0.054, open ? 0.084 : 0.072, open ? -0.016 : -0.006],
      [0.019, 0.055, 0.068, -0.003],
      [0.034, 0.052, 0.063],
      [0.041, 0.048, 0.055, 0, 0.81],
      [0.039, 0.036, 0.042, 0, 0.73],
    ],
    boot,
    LEATHER,
  )
  if (v.hi) {
    hem(b, ankle[1], 0.0018, edge)
    if (!open)
      for (let f of [-1, 1]) {
        const i = f < 0 ? v.n - 3 : 3
        cord(
          b,
          upper.slice(0, 5).map((row) => row[i]),
          0.0024,
          edge,
        )
      }
  }
}
