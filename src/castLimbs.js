import { shapeLayers } from './figureVolume.js'
import { mistArm, mistForearm, mistShin, stripes } from './mistHunter.js'
import { armGuards } from './v4Details.js'
import * as cut from './limbCuts.js'
import * as fitted from './fittedLimbs.js'
import { shoulderPlates } from './castPlate.js'
import { V, array, sin, cos, tint, mix, clamp, TAU, PI, CLOTH, METAL } from './geo.js'
import * as sandals from './gaiters.js'

const SKIN = 22,
  HIDE = 23
const linen = 0xe0d3bd,
  iron = 0x42424f,
  ink = 0x242330,
  indigo = 0x24324e
const loop = (b, row, r, c, m = CLOTH) => b.pipe([...row, row[0]], r, c, m, 5)
// A joint stays in its own local frame. Folds follow the underlying
// cylindrical weave. Faces and piping take samples from identical rings.
function tube(b, v, s, profile, c, m = CLOTH, fold = 0.004) {
  const rows = v.hi
    ? profile.slice()
    : profile.filter((r, i) => i === 0 || i === profile.length - 1 || i % (v.mid ? 2 : 3) === 1)
  // Every dart has an oblique ridge, a compressed valley and an
  // asymmetrical fall. Inlaid side seams follow the same sampled surface.
  const cloth = m !== SKIN && fold > 0.0014
  const long = rows.at(-1)[0] - rows[0][0]
  if (v.hi && cloth)
    for (let j = rows.length - 1; j > 0; j--) {
      const a = rows[j - 1],
        z = rows[j]
      const n = Math.ceil((z[0] - a[0]) / 0.0138)
      for (let k = n - 1; k > 0; k--) {
        const t = k / n
        rows.splice(j, 0, [
          mix(a[0], z[0], t),
          mix(a[1], z[1], t),
          mix(a[2] ?? a[1], z[2] ?? z[1], t),
          mix(a[3] ?? 0, z[3] ?? 0, t),
          mix(a[4] ?? 1, z[4] ?? 1, t),
        ])
      }
    }
  const rings = rows.map(([y, w, d = w, z = 0], j) =>
    array(v.n, (i) => {
      const a = (TAU * i) / v.n
      const u = clamp((y - rows[0][0]) / long),
        taper = clamp(u * 8) * clamp((1 - u) * 7)
      const phase = 2.13 * s + 0.18 * v.id + 2 * u
      const pull = cos(2 * a + phase) * 2.65
      const ridge = sin(94 * y + pull + 2.6 * sin(a + 1.48 * phase))
      const compression = clamp((1.1 - u * 2.35) * 0.8) + clamp((u - 0.56) * 2.65)
      const wrinkle = cloth
        ? taper *
          (0.14 + compression) *
          (0.44 * ridge - 0.79 * Math.max(0, -ridge) ** 5 + 0.39 * sin(9 * a + 3 * u + phase))
        : 0
      const f =
        fold *
        (0.52 * sin(5 * a + 7 * y) + 0.49 * cos(3 * s * a + 46 * y) + 0.32 * sin(a * 7 + u * 5.7) + wrinkle)
      // Fade the wrinkle before the last rings contract to a point.
      const taperCap = clamp(w / 0.044)
      const p = V(
        (w + taperCap * f) * sin(a),
        y + fold * taperCap * sin(2 * a + y * 34 * s),
        z + (d + taperCap * f) * cos(a),
      )
      p.shade = cloth ? 0.966 + 0.13 * wrinkle + 0.04 * cos(5 * a + 4 * u) : 1
      return p
    }),
  )
  b.skin(rings, (i, j) => tint(c, (rows[j][4] ?? 1) * rings[j][i].shade), m)
  if (v.hi && m !== SKIN) {
    const k = Math.round(v.n * (s === 1 ? 0.25 : 0.75))
    const line = rings.map((r) => r[k])
    b.pipe(line, 0.00165, tint(c, 0.67), m, 4)
    for (let i = 1; i < line.length; i++) {
      const prev = line[i - 1],
        next = line[i],
        n = Math.ceil(prev.distanceTo(next) / 0.011)
      for (let j = 0; j < n; j++)
        b.pipe(
          [0.12, 0.73].map((x) =>
            prev
              .clone()
              .lerp(next, (j + x) / n)
              .add(V(s * 0.001, 0, -0.003)),
          ),
          0.00073,
          tint(c, 1.34),
          m,
          4,
        )
    }
  }
  if (rows.at(-1)[1] < 0.005) {
    const crown = rings.at(-1)
    const center = V(0, rows.at(-1)[0] + 0.0001, 0)
    for (let i = 0; i < crown.length; i++) b.tri(crown[i], crown[(i + 1) % crown.length], center, c, m)
  }
  return rings
}
function band(b, v, y, r, h, c, m = CLOTH, bias = 0) {
  b.lathe(
    0,
    y,
    0,
    [
      [-h / 2, r * 0.971, r * 1.07],
      [-h * 0.38, r, r * 1.1],
      [h * 0.42, r, r * 1.1],
      [h * 0.5, r * 0.978, r * 1.08],
    ],
    (i, j) => tint(c, [0.68, 1, 0.95, 0.78][j]),
    m,
    v.n,
    (p, a) => (p.y += sin(a) * bias),
  )
}
function lattice(b, v, y, h, r0, r1, c) {
  if (!v.mid) return
  for (let i = 0; i < 12; i++)
    for (let d of [-1, 1])
      b.pipe(
        array(11, (j) => {
          const f = j / 10,
            a = (i * TAU) / 12 + d * f * 2.7,
            r = mix(r0, r1, f)
          return V(sin(a) * r, y + h * f, cos(a) * r * 1.05)
        }),
        0.0016,
        c,
        CLOTH,
        4,
      )
}
function guard(b, v, s, y, w, h, coat = iron) {
  b.place(w * s, y, 0, [0, (s * PI) / 2, -s * 0.055], () => {
    b.box(0, 0, 0, 0.088, h, 0.024, ink, 0.011, HIDE)
    if (!v.mid) return
    b.box(0, 0, 0.012, 0.072, h - 0.027, 0.011, coat, 0.006, METAL)
    if (v.hi) {
      b.box(0, 0, 0.018, 0.017, h - 0.035, 0.008, tint(coat, 1.26), 0.003, METAL)
      for (let i of [-1, 1])
        for (let j of [-1, 1])
          b.ball(0.025 * i, j * (h * 0.5 - 0.024), 0.02, 0.004, 0.004, 0.002, 0xb7ad8a, METAL, 6)
    }
  })
}
function sleeveTone(v) {
  return v.sleeve ?? (v.jacket === 'plate' || v.jacket === 'flak' ? v.pants : v.top)
}
function cutArm(b, v, s) {
  if (v.character === 'zabuza') return mistArm(b, v, s)
  if (fitted.tailored(v)) return fitted.arm(b, v, s)
  const { character: k, sleeves: type, top, skin, shoulder, mid, hi } = v
  const bare = type === 'bare'
  const short = type === 'short' || type === 'layer'
  const c = bare ? skin : sleeveTone(v)
  const size = Math.max(0.87, Math.min(1.31, shoulder / 0.18))
  const exposed = (short && type !== 'layer' && k !== 'sumire') || type === 'rolled' || type === 'mesh'
  const shell = cut.upper(b, v, s, exposed ? skin : c, bare || exposed)
  if (mid && !bare && !exposed) {
    const seam = shell
      .map((row, j) => row[Math.round(row.length * (s === 1 ? 0.301 : 0.696))])
      .filter((p) => p.y < 0.018 && p.y > -0.281)
    if (seam.length > 2) b.pipe(seam, 0.0011, tint(c, 0.73), CLOTH, 4)
  }
  if (k === 'minato') {
    const sleeve = tube(
      b,
      v,
      s,
      [
        [-0.222, 0.081, 0.093, 0, 0.58],
        [-0.226, 0.096, 0.108],
        [-0.208, 0.095, 0.107],
        [-0.179, 0.088, 0.099],
        [-0.143, 0.082, 0.093],
        [-0.068, 0.087, 0.095],
        [-0.006, 0.091, 0.096],
        [0.04, 0.076, 0.08],
        [0.065, 0.051, 0.059],
        [0.078, 0.015, 0.021],
        [0.079, 0.001, 0.001],
      ],
      0xfff9eb,
    )
    if (mid) loop(b, sleeve[1], 0.0028, 0xb8a89b)
  }
  if (short || type === 'rolled' || type === 'mesh') {
    const y0 = type === 'layer' ? -0.261 : type === 'rolled' || type === 'mesh' ? -0.255 : -0.178
    const cuff = type === 'layer' ? v.top : k === 'sumire' || k === 'chocho' ? top : c
    const R = (type === 'layer' ? 0.099 : type === 'rolled' ? 0.091 : 0.081) * size
    const rows = tube(
      b,
      v,
      s,
      [
        [y0, 0.77 * R, 0.84 * R, 0, 0.54],
        [y0 + 0.005, R, R * 1.12],
        [y0 + 0.023, R, R * 1.13],
        [y0 + 0.033, R * 0.967, R * 1.04, 0, 0.72],
        [y0 + 0.049, R * 1.02, R * 1.1],
        [y0 + 0.07, R * 0.91, R * 1.02],
        [-0.083, 0.081 * size, 0.092 * size],
        [-0.043, 0.08 * size, 0.093 * size],
        [0, 0.084 * size, 0.09 * size],
        [0.031, 0.076 * size, 0.081 * size],
        [0.054, 0.056 * size, 0.066 * size],
        [0.065, 0.037 * size, 0.047 * size],
        [0.071, 0.019 * size, 0.025 * size],
        [0.073, 0.002, 0.002],
      ],
      cuff,
      CLOTH,
      0.004,
    )
    if (mid) loop(b, rows[1], 0.0032, k === 'jigen' ? ink : tint(cuff, 0.72))
    if (type === 'rolled') band(b, v, y0 + 0.022, R + 0.006, 0.032, tint(cuff, 0.852), CLOTH, 0.006)
    if (k === 'jigen' || k === 'sumire') band(b, v, y0 + 0.012, R + 0.004, 0.021, k === 'jigen' ? ink : v.obi)
    if (k === 'inojin' || k === 'chocho') lattice(b, v, -0.288, 0.114, 0.057 * size, 0.064 * size, ink)
  }
  if (type === 'bare' && mid) {
    const stitch = k === 'tenten' ? v.obi : tint(top, 0.63)
    if (!['bee', 'jura', 'kurenai'].includes(k)) {
      const hem = shell.slice(-9, -7).map((row) => row.map((p) => V(p.x * 1.034, p.y + 0.004, p.z * 1.034)))
      b.skin(hem, stitch, CLOTH)
      loop(b, hem[0], 0.0018, tint(stitch, 0.71))
    }
  }
  if (type === 'stripe') {
    b.pipe(
      shell.slice(0, -4).map((row) => row[Math.round(row.length * (s > 0 ? 0.25 : 0.75))]),
      0.012,
      v.obi,
      CLOTH,
      6,
    )
  }
  if (type === 'armour') shoulderPlates(b, v, s)
  if (k === 'shikamaru' || (k === 'konohamaru' && s > 0) || (k === 'shikadai' && s < 0))
    band(b, v, -0.099, k === 'shikamaru' ? 0.09 : 0.082, 0.061, k === 'konohamaru' ? 0x9c4140 : ink)
  if (mid && k === 'shikamaru') {
    // The plate wraps the upper arm. Sampling the band at each vertex
    // keeps the metal above the sleeve around its entire circumference.
    const point = (u, t, d = 0) => {
      const a = 0.562 * u
      return V(s * (0.094 + d) * cos(a), -0.099 + 0.024 * t, -s * (0.103 + d) * sin(a))
    }
    const grid = [-1, -0.91, 0.91, 1].map((t) =>
      array(19, (i) => point((i - 9) / 9, t, Math.abs(t) < 1 ? 0.001 : -0.0015)),
    )
    b.skin(grid, (i, j) => tint(0xa6a7ae, [0.49, 1, 1.1, 0.5][j]), METAL, true, false)
    const line = array(31, (i) => {
      const t = i / 30
      const a = 1.4 - t * 10.77
      return point(0.264 * t * cos(a), 0.445 * t * sin(a), 0.002)
    })
    line.push(point(0.407, -0.44, 0.002), point(0, -0.44, 0.002))
    b.pipe(line, 0.00187, indigo, METAL, 5)
    b.pipe([point(-0.177, 0.285, 0.002), point(-0.326, 0.53, 0.002)], 0.00187, indigo, METAL, 5)
    for (const x of [-0.84, 0.84])
      for (const y of [-0.6, 0, 0.6]) {
        const p = point(x, y, 0.0017)
        b.ball(p.x, p.y, p.z, 0.0025, 0.0025, 0.0025, 0x404552, METAL, 6)
      }
  } else if (mid && v.jacket === 'flak' && !bare && k !== 'guy' && k !== 'minato') {
    const start = b.p.length
    b.place(s * (short ? 0.081 : 0.067) * size, -0.067, 0.003, [0, (s * PI) / 2, -s * 0.051], () => {
      b.ball(0, 0, 0.004, 0.043, 0.044, 0.006, 0x652635, CLOTH, 12)
      b.pipe(
        array(27, (i) => {
          const a = i * 0.39,
            r = 0.036 - i * 0.00114
          return V(cos(a) * r, sin(a) * r, 0.01)
        }),
        0.0042,
        0xc35346,
        CLOTH,
        5,
      )
    })
    if (!short)
      for (let j = start; j < b.p.length; j += 3) {
        const dz = b.p[j + 2]
        b.p[j] += s * (0.15 * (b.p[j + 1] + 0.067) - (dz * dz) / (0.16 * size))
      }
  }
  if (k === 'bee') {
    band(b, v, -0.145, 0.093, 0.069, linen)
    band(b, v, -0.132, 0.096, 0.009, 0x912732)
  }
}
function cutForearm(b, v, s) {
  if (v.character === 'zabuza') return mistForearm(b, v, s)
  if (fitted.tailored(v)) return fitted.forearm(b, v, s)
  const { character: k, sleeves: type, wraps: wrapped, skin, mid, hi } = v
  const wide = ['wide', 'bell', 'cloak'].includes(type)
  const uncovered = ['short', 'bare', 'rolled', 'mesh'].includes(type)
  const jonin = v.jacket === 'flak' && (v.gloves || k === 'asuma')
  const tight = cut.close(v)
  const glove = k === 'sarada' || k === 'inojin' || k === 'chocho' || k === 'sumire' || (k === 'sai' && s > 0)
  const col = jonin ? skin : glove ? (k === 'sarada' ? 0x463750 : ink) : uncovered ? skin : sleeveTone(v)
  const c = k === 'hinata' ? v.top : col
  const size = Math.max(0.87, Math.min(1.3, v.shoulder / 0.18))
  const cuff = (tight ? 0.034 : wide ? (type === 'bell' ? 0.101 : 0.087) : 0.051) * size
  const elbow = (tight ? 0.047 : wide ? 0.068 : 0.061) * size
  const radius = (t) => mix(cuff, elbow, wide ? t ** 0.736 : t)
  armGuards(b, v, s, band)
  const rows = cut.lower(b, v, s, col, cuff, jonin)
  if (!tight) {
    if (wide) {
      const crimson = v.jacket === 'cloud',
        lining = crimson ? 0x801f32 : tint(c, 0.58)
      // The wrist resides in a real opening, surrounded by a rolled facing.
      const down = rows[0]
      const liningRows = [0, 0.006, 0.017, 0.05, 0.106, 0.161, 0.209].map((dy) =>
        down
          .map((p) => {
            const f = 1 - 0.09 * clamp(dy / 0.014) - 0.44 * clamp(dy / 0.21)
            return V(p.x * f, p.y + dy, (p.z - 0.033) * f + 0.033 * clamp(1 - dy * 7))
          })
          .reverse(),
      )
      b.skin(liningRows, (i, j) => tint(lining, [1.15, 1.08, 0.96, 0.78, 0.62, 0.48, 0.36][j]), CLOTH)
      if (mid) {
        loop(b, down, 0.0029, crimson ? v.obi : tint(c, 0.62))
        loop(b, rows[2], 0.0017, tint(c, 1.26))
      }
      b.lathe(
        0,
        0,
        0,
        [
          [v.playable ? -0.279 : -0.268, 0.014, 0.015],
          [v.playable ? -0.272 : -0.261, 0.024, 0.024],
          [v.playable ? -0.264 : -0.253, 0.029, 0.03],
          [-0.232, 0.032, 0.035],
          [-0.191, 0.037, 0.04],
          [-0.12, 0.046, 0.048],
          [-0.05, 0.05, 0.051],
        ],
        v.gloves ? ink : skin,
        v.gloves ? HIDE : SKIN,
        v.n,
      )
    } else {
      const tone = ['obito', 'denki', 'shino', 'deepa', 'code', 'boruto'].includes(k) ? v.obi : tint(c, 0.83)
      band(b, v, -0.239, cuff + 0.006, 0.047, tone)
      if (hi)
        for (let i = 0; i < 27; i++) {
          const a = (TAU * i) / 27,
            x = (cuff + 0.0054) * sin(a),
            z = (cuff + 0.0054) * 1.1 * cos(a)
          b.pipe([V(x, -0.256, z), V(x, -0.223, z)], 0.00145, tint(tone, 0.75), CLOTH, 4)
        }
    }
    if (type === 'stripe')
      b.pipe(
        rows.slice(1).map((r) => r[Math.round(r.length * (s > 0 ? 0.25 : 0.75))]),
        0.011,
        v.obi,
      )
  }
  if (wrapped)
    fitted.tape(
      b,
      v,
      s,
      [
        [-254, 39, 42],
        [-197, 45, 49],
        [-129, 53, 60, -4],
        [-84, 59, 64, -4],
        [-53, 57, 63],
      ],
      12,
      k === 'ino' ? 0xeee7db : linen,
    )
  if (jonin) {
    // Leave the bare part of the forearm between a turned-up sleeve
    // and the back of the fingerless glove visible when the arm bends.
    const start = b.p.length
    const gauntlet = tube(
      b,
      v,
      s,
      [
        [-0.277, 0.03, 0.036],
        [-0.259, 0.039, 0.043],
        [-0.229, 0.041, 0.045],
        [-0.208, 0.043, 0.046],
        [-0.199, 0.045, 0.049],
        [-0.193, 0.04, 0.043],
      ],
      0x232633,
      HIDE,
      0.0009,
    )
    if (mid) {
      loop(b, gauntlet.at(-2), 0.002, tint(iron, 0.83), HIDE)
      // The plate itself is on the back of the hand. A second,
      // rigid copy on the forearm would stay behind on a wrist roll.
      if (hi) loop(b, gauntlet[1], 0.0016, 0x141521, HIDE)
    }
    for (let i = start; i < b.p.length; i += 3) {
      const f = 1 + (size - 1) * clamp((b.p[i + 1] + 0.273) / 0.08)
      b.p[i] *= f
      b.p[i + 2] *= f
    }
  } else if (v.gloves || k === 'asuma' || k === 'bee' || type === 'armour') {
    const plated = type === 'armour'
    const c = k === 'bee' ? chalkTone : plated && k !== 'madara' ? tint(v.pants, 0.65) : ink
    const through = (t) => radius(t) * 1.114 + 0.005
    const profile = [
      [-0.264, 0.95],
      [-0.25, 1.02],
      [-0.205, 1],
      [-0.183, 0.97],
      [-0.143, 1.02],
      [-0.109, 1.04],
      [-0.079, 1.098],
      [-0.064, 1.075],
      [-0.055, 1],
    ]
    const wrap = tube(
      b,
      v,
      s,
      profile.map(([y, f]) => {
        const r = through(clamp((y + 0.25) / 0.25)) * f
        return [y, r, r * 1.115, 0, 1.03 - 0.09 * f]
      }),
      c,
      HIDE,
      0.0013,
    )
    const plateColor = plated && k !== 'madara' ? v.top : k === 'bee' ? 0xc9c6c1 : 0x57595c
    if (plated) {
      for (const y of [-0.237, -0.096])
        band(b, v, y, through((y + 0.25) / 0.25) * 1.076, 0.021, tint(c, 1.47), HIDE, s * 0.006)
      if (mid) {
        const grid = [0, 0.043, 0.115, 0.5, 0.89, 0.953, 1].map((t) =>
          array(14, (i) => {
            const u = (2 * i) / 13 - 1,
              phi = u * 1.11
            const y = mix(-0.232, -0.079, t) + 0.018 * u * u * (1 - 2 * t)
            const r =
              through((y + 0.25) / 0.25) +
              0.005 +
              0.004 * (1 - u * u) +
              0.003 * clamp(t * 16) * clamp(16 * (1 - t))
            return V(s * cos(phi) * r, y, -s * sin(phi) * r * 1.09)
          }),
        )
        b.skin(grid, (i, j) => tint(plateColor, [0.52, 0.8, 1.13, 1, 1.05, 0.81, 0.65][j]), HIDE, true, false)
        b.pipe(grid[0], 0.0023, tint(plateColor, 0.42), HIDE)
        b.pipe(grid.at(-1), 0.0023, tint(plateColor, 0.42), HIDE)
        for (const row of [grid[2], grid.at(-3)])
          for (const i of [2, 11]) {
            const p = row[i]
            b.ball(p.x, p.y, p.z, 0.004, 0.004, 0.004, 0xa5916a, METAL, 6)
          }
      }
    } else guard(b, v, s, -0.158, through(0.418), 0.137, plateColor)
    if (mid) loop(b, wrap[1], 0.0019, tint(c, 1.26), HIDE)
  }
  if (k === 'haku') band(b, v, -0.165, 0.049, 0.142, 0x605031)
  if (k === 'kiba') {
    for (let i = 0; i < (hi ? 32 : 12); i++) {
      const a = i * 2.4
      b.pipe(
        [
          V(0.046 * sin(a), -0.21, 0.05 * cos(a)),
          V(0.067 * sin(a), -0.212, 0.067 * cos(a)),
          V(0.083 * sin(a), -0.252 + 0.01 * sin(i), 0.085 * cos(a)),
        ],
        [0.017, 0.02, 0.0004],
        0x29272b,
        CLOTH,
        5,
      )
    }
  }
  if (type === 'mesh') {
    // Match the arm's actual taper, including the lateral offset of
    // the extensor. A constant radius left gaps in the diamond net.
    if (mid)
      for (let i = 0; i < 13; i++)
        for (const direction of [-1, 1]) {
          const net = array(19, (j) => {
            const u = j / 18,
              y = -0.133 + u * 0.114
            const a = (i * TAU) / 13 + direction * u * 1.56
            const index = rows.findIndex((row) => row[0].y >= y)
            const section = (l) => {
              const row = rows[l],
                n = row.length
              const t = n * (1 + a / TAU),
                k = Math.floor(t)
              return row[k % n].clone().lerp(row[(k + 1) % n], t - k)
            }
            const t = (y - rows[index - 1][0].y) / (rows[index][0].y - rows[index - 1][0].y)
            return section(index - 1)
              .lerp(section(index), t)
              .add(V(sin(a) * 0.0014, 0, cos(a) * 0.0014))
          })
          b.pipe(net, 0.00142, ink, CLOTH, 4)
        }
    if (mid) {
      const row = rows.at(-2).map((p) => V(p.x * 1.024, p.y - 0.003, p.z * 1.024))
      loop(b, row, 0.00191, ink)
    }
    band(b, v, -0.181, 0.061, 0.118, 0x41404a, HIDE)
  }
  if (k === 'jugo' && s > 0) {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.249, 0.097],
        [-0.143, 0.112],
        [-0.064, 0.076],
        [0.015, 0.059],
      ],
      0x716447,
      HIDE,
      10,
    )
    for (let i = 0; i < 8; i++) {
      const x = sin(i * PI * 0.25),
        z = cos(i * PI * 0.25)
      b.pipe(
        [V(x * 0.08, -0.107, z * 0.08), V(x * 0.119, -0.237, z * 0.119), V(x * 0.169, -0.362, z * 0.169)],
        [0.043, 0.046, 0.001],
        tint(0x958564, 0.8 + 0.17 * sin(i)),
        HIDE,
        5,
        false,
      )
    }
  }
}
const chalkTone = 0xe5e1d3
function style(v) {
  return ['gaara', 'haku', 'tsunade', 'hashirama', 'tobirama', 'kankuro', 'temari'].includes(v.character)
    ? 'sasuke'
    : v.legs === 'stocking'
      ? 'sakura'
      : 'naruto'
}
const sockColor = (k) => (k === 'rin' ? 0x834033 : k === 'himawari' ? 0x463d42 : 0x393246)
function cutLeg(b, v, s) {
  if (fitted.tailored(v)) return fitted.thigh(b, v, s)
  const origin = b.p.length
  const rows = cut.trousers(b, v, s, sockColor(v.character))
  if (v.character === 'zabuza') stripes(b, v, s, rows, origin)
  if (v.mid && v.legs === 'heels') studs(b, v, s, rows)
}
function studs(b, v, s, rows) {
  const i = Math.round(rows[0].length * (s === 1 ? 0.25 : 0.75))
  for (let j = 1; j < rows.length; j++) {
    const p = rows[j - 1][i],
      q = rows[j][i],
      n = Math.ceil(p.distanceTo(q) / 0.055)
    for (let k = 0; k < n; k++) {
      const h = p.clone().lerp(q, k / n)
      b.ball(h.x, h.y, h.z, 0.003, 0.004, 0.004, 0x938569, METAL, 5)
    }
  }
}
function cutShin(b, v, s) {
  if (fitted.tailored(v)) return fitted.calf(b, v, s)
  const { legs, character: k, pants, skin, mid, hi } = v
  const bare = v.shorts && legs !== 'stocking'
  const c = bare ? skin : legs === 'stocking' ? sockColor(k) : legs === 'white' ? linen : pants
  const exposed = legs === 'cropped' || legs === 'geta' || bare
  if (k === 'zabuza') return mistShin(b, v, s)
  const baseLeg = cut.greave(b, v, s, legs === 'wraps' ? linen : exposed ? skin : c, exposed)
  if (legs === 'boots' && !v.shorts) return
  if (legs === 'heels') {
    if (mid) studs(b, v, s, baseLeg)
    band(b, v, -0.361, 0.06, 0.076, pants, HIDE)
    band(b, v, -0.327, 0.057, 0.032, pants, HIDE)
    return
  }
  if (legs === 'net') lattice(b, v, -0.295, 0.29, 0.053, 0.064, 0x33262b)
  if (legs === 'purple' || legs === 'striped' || legs === 'geta') {
    const outer = legs === 'striped' ? chalkTone : legs === 'purple' ? 0x594a76 : indigo
    const base = legs === 'geta' ? -0.154 : -0.038
    const rows = tube(
      b,
      v,
      s,
      [
        [-0.376, 0.057, 0.062],
        [-0.365, 0.068, 0.071],
        [-0.346, 0.065, 0.072, 0, 0.73],
        [-0.321, 0.074, 0.081],
        [-0.3, 0.069, 0.076],
        [-0.274, 0.075, 0.08],
        [-0.221, 0.084, 0.091],
        [-0.184, 0.086, 0.093],
        [base, 0.087, 0.097],
        [base + 0.009, 0.081, 0.083],
      ],
      outer,
      CLOTH,
      0.005,
    )
    if (mid)
      for (let i = 0; i < 8; i++) {
        const stripe = rows
          .map((r) => r[Math.round((v.n * i) / 8)])
          .map((p) => V(p.x * 1.008, p.y, p.z * 1.008))
        b.pipe(
          stripe,
          legs === 'striped' ? 0.012 : 0.0029,
          legs === 'striped' ? redTone : tint(outer, 0.656),
          CLOTH,
          5,
        )
      }
  }
  const boot =
    k === 'himawari' ? 0xaf405c : legs === 'orange' || legs === 'cropped' || k === 'rin' ? indigo : ink
  if (legs !== 'geta' && k !== 'jugo' && k !== 'chiriku') {
    band(b, v, -0.373, 0.056, 0.11, boot, HIDE)
    if (hi) band(b, v, -0.333, 0.058, 0.012, tint(boot, 1.34), HIDE)
  }
}
const redTone = 0x922c3b
export function shoe(b, v, s) {
  if (['chiriku', 'jugo'].includes(v.character)) {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.091, 0.056, 0.134, 0, -0.057],
        [-0.068, 0.057, 0.129, 0, -0.05],
        [-0.03, 0.051, 0.092, 0, -0.021],
        [0.037, 0.044, 0.057],
      ],
      v.skin,
      SKIN,
      v.n,
    )
    if (v.mid)
      for (let i = 0; i < 5; i++)
        b.ball(0.021 * s * (i - 2), -0.074, -0.179 + 0.004 * i, 0.013, 0.017, 0.024, v.skin, SKIN, 10)
    return
  }
  if (v.legs === 'heels') {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.079, 0.044, 0.068, 0, -0.116],
        [-0.062, 0.051, 0.08, 0, -0.102],
        [-0.018, 0.046, 0.09, 0, -0.036],
        [0.022, 0.042, 0.054],
      ],
      v.skin,
      SKIN,
      v.n,
    )
    b.lathe(
      0,
      0,
      0,
      [
        [-0.091, 0.045, 0.072, 0, -0.114],
        [-0.075, 0.052, 0.084, 0, -0.113],
        [-0.049, 0.049, 0.083, 0, -0.104],
        [-0.025, 0.043, 0.082, 0, -0.042],
        [0.002, 0.048, 0.045, 0, 0.009],
      ],
      0x26232a,
      HIDE,
      v.n,
    )
    b.box(0, -0.05, 0.033, 0.014, 0.082, 0.022, 0x26232a, 0.004, HIDE)
    return
  }
  if (v.legs === 'geta') {
    b.box(0, -0.057, -0.054, 0.143, 0.021, 0.293, 0x9e3731, 0.009, HIDE)
    for (let z of [-0.117, 0.033]) b.box(0, -0.08, z, 0.127, 0.03, 0.025, 0x71322c, 0.004, HIDE)
    b.lathe(
      0,
      0,
      0,
      [
        [-0.05, 0.057, 0.121, 0, -0.058],
        [-0.01, 0.053, 0.085, 0, -0.011],
        [0.045, 0.049, 0.057],
      ],
      v.skin,
      SKIN,
      v.n,
    )
    b.pipe(
      [V(-0.059, -0.046, -0.074), V(0, 0.001, -0.127), V(0.059, -0.046, -0.074)],
      0.013,
      0x86302c,
      HIDE,
      7,
    )
    return
  }
  sandals.shoe(b, fitted.tailored(v) ? v : { ...v, character: style(v) }, s)
}

// Shape all the layers together, including the guards of specialised outfits.
const fittedPiece = (part, draw) => (b, v, side) => {
  const first = b.p.length
  draw(b, v, side)
  shapeLayers(b, first, part, side)
}
export const arm = fittedPiece('arm', cutArm)
export const forearm = fittedPiece('forearm', cutForearm)
export const leg = fittedPiece('leg', cutLeg)
export const shin = fittedPiece('shin', cutShin)
