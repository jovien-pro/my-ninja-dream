import { V, PI, TAU, sin, cos, clamp, array, tint, mix, CLOTH, METAL } from './geo.js'

const eased = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const line = (n, f) => array(n, (i) => f(i / (n - 1), i))
const peak = (t) => 1 / (1 + t * t)
const hem = (b, points, c, r = 0.0018, m = CLOTH) => b.pipe(points, r, c, m, 5)
const sides = [-1, 1]
const leather = 23

// Tension pulls the sleeve seam up towards the deltoid. Below the ribs,
// compression builds from the opposite hip as the torso twists. A pair of
// ridges with a trough on one side casts a much softer shadow than tubes.
export function fabricTension(x, z, y, phase, slim) {
  if (y < 0.028 || y > 0.547) return { fold: 0, shade: 0, anatomy: 0 }
  const angle = Math.abs(x)
  const falloff = eased((y - 0.028) / 0.086) * eased((0.547 - y) / 0.08)
  const turn = x * (0.048 + 0.036 * sin(phase))
  const pull = y - 0.377 - 0.071 * x * x - 0.018 * x
  const side = y - 0.265 + 0.081 * angle - turn - 0.011 * cos(phase)
  const upper = y - 0.289 - 0.073 * angle + turn
  // Keep the main ridges wide enough to span several rows of the jacket.
  // The shorter crease tapers into the side of the body before the zipper.
  const shoulder = peak(pull / 0.024) - 0.87 * peak((pull - 0.036) / 0.015)
  const waist = peak(side / 0.023) - 0.85 * peak((side + 0.033) / 0.016)
  const dart = peak(upper / 0.019) - 0.77 * peak((upper - 0.027) / 0.014)
  const shoulderBlade = peak((angle - 0.49 - 0.72 * (y - 0.4)) / 0.29) * peak((y - 0.413) / 0.081)
  const spine = peak(x / 0.16) * peak((y - 0.387) / 0.124)
  const rib = peak((pull + 0.025) / 0.017) * (1 - angle * 0.61)
  const front = Math.max(z, 0)
  // The sleeve seam pulls towards the axilla on the front and towards
  // the scapula on the reverse. Compress the cloth under raised shoulders.
  const back = Math.max(-z, 0)
  const underarm = peak((angle - 0.82) / 0.12) * peak((y - 0.339) / 0.071)
  const lowerRib = peak((y - 0.303 - 0.053 * angle) / 0.074) * peak((angle - 0.658) / 0.267)
  const line =
    peak((y - 0.171 + 0.049 * x + 0.027 * sin(phase)) / 0.017) -
    0.84 * peak((y - 0.193 + 0.049 * x + 0.027 * sin(phase)) / 0.011)
  const anatomy =
    falloff *
    (0.013 * shoulderBlade -
      (0.006 + 0.005 * back) * spine -
      0.008 * underarm +
      0.005 * lowerRib +
      back * 0.008 * shoulderBlade -
      front * (slim ? 0.006 : 0.005) * rib)
  const fold =
    falloff *
    (0.011 * shoulder * angle + 0.01 * waist + 0.009 * dart * angle + 0.005 * line * (front + back))
  const contact = falloff * (0.12 * underarm + 0.07 * back * spine + 0.115 * front * rib)
  return { fold, anatomy, shade: 11 * fold + 4.4 * anatomy - contact - 0.08 * x * x }
}

// A loose hood gathers into a double lip. The inside turns down into the
// hollow between the shoulder blades, unlike a solid ball at the nape.
export function hoodBack(b, v) {
  const n = v.hi ? 39 : v.mid ? 21 : 10
  const color = v.top
  const length = v.character === 'kiba' ? 0.18 : v.jacket === 'mantle' ? 0.256 : 0.211
  const cut = [
    [0.13, 0.021, 0.72],
    [0.34, 0.039, 0.86],
    [0.61, 0.062, 0.97],
    [0.79, 0.084, 0.9],
    [0.94, 0.096, 1.05],
    [1, 0.093, 1.14],
    [1.036, 0.082, 0.98],
    [1.043, 0.061, 0.71],
    [0.998, 0.043, 0.54],
    [0.865, 0.029, 0.44],
    [0.613, 0.012, 0.34],
  ]
  const rows = cut.map(([t, d], j) =>
    line(n, (u) => {
      const f = 2 * u - 1,
        arch = sin(u * PI),
        fold = sin(t * 12 + 3 * f) + 0.44 * sin(9 * f - t * 3)
      const p = V(
        (0.141 + 0.025 * arch) * f * t,
        0.553 - length * (1 - t * (0.54 + 0.35 * f * f)) + 0.019 * fold * arch + 0.068 * f * f * (1 - t),
        0.106 - 0.036 * f * f + d * (0.42 + 0.59 * arch) + 0.014 * fold * arch,
      )
      p.shade = cut[j][2] * (0.944 + 0.067 * fold)
      return p
    }),
  )
  b.skin(rows, (i, j) => tint(color, rows[j][i].shade), CLOTH, true, false)
  if (v.mid) {
    hem(b, rows[5], tint(color, 0.73), 0.0032)
    hem(b, rows[4], tint(color, 1.27), 0.0011)
    for (let i of [0, n - 1])
      hem(
        b,
        rows.map((r) => r[i]),
        tint(color, 0.64),
        0.0025,
      )
  }
}

// A small inset at the armhole closes the sleeve into the shoulder seam.
// It stays on the jacket when an arm swings forward.
export function shoulderTailoring(b, v, at) {
  const n = v.hi ? 25 : v.mid ? 13 : 7
  for (const s of sides) {
    const seam = line(n, (t) => {
      const a = s * mix(0.963, PI - 0.963, t)
      return at(a, 0.366 + 0.159 * sin(PI * t), 0.0025)
    })
    if (v.mid) {
      hem(b, seam, tint(v.top, 0.67), 0.0014)
      if (v.hi)
        hem(
          b,
          seam.map((p) => V(p.x - 0.004 * s, p.y + 0.002, p.z * 1.034)),
          tint(v.top, 1.14),
          0.0011,
        )
    }
    const shoulder = v.shoulder
    const inset = line(n, (t) =>
      line(v.hi ? 8 : v.mid ? 5 : 3, (u) => {
        const p = seam[Math.round(t * (n - 1))]
        const a = PI * t
        // Inside the sleeve, taper back under the seam at the armpit.
        // A straight cut here used to protrude through contrasting sleeves.
        const outer = V((shoulder + 0.002) * s, 0.424 + 0.103 * sin(a), -0.058 * cos(a))
        return p
          .clone()
          .lerp(outer, u * eased(sin(a) * 2.4))
          .add(V(-s * 0.011 * u * cos(a) ** 2, 0.005 * sin(PI * u) * sin(a), 0.007 * cos(a) * u))
      }),
    )
    b.skin(
      inset,
      (i, j) => tint(v.top, 0.834 + 0.18 * sin((j * PI) / (n - 1)) - (0.055 * i) / inset[j].length),
      CLOTH,
      true,
      false,
    )
  }
}

// A folded canvas pocket, closed on both sides. The return and curved flap
// use the same section that lays the pocket against the front of the vest.
export function fieldPocket(b, v, at, s, index) {
  const center = 0.246 + 0.237 * index,
    width = 0.114,
    y = 0.251 + 0.002 * index
  const shoulderRise = 0.003 * index
  const point = (u, t, lift = 0) => {
    const tuck = 0.003 * sin(4 * t + index)
    const a = s * (center + width * u + 0.032 * t)
    const height = y + t * (0.149 + shoulderRise) + 0.002 * t * u + 0.003 * u * u
    return at(a, height, 0.004 + lift + tuck + 0.003 * (1 - u * u))
  }
  const section = [
    [-0.94, 0],
    [-1, 0.012],
    [-0.92, 0.023],
    [-0.68, 0.026],
    [0, 0.029],
    [0.67, 0.026],
    [0.94, 0.022],
    [1, 0.013],
    [0.94, 0],
  ]
  const base = line(v.hi ? 12 : v.mid ? 7 : 4, (t) =>
    section.map(([x, d]) => point(x, t, 1.16 * d * eased(t * 13) * eased((1 - t) * 12))),
  )
  b.skin(
    base,
    (i, j) => tint(v.top, (0.544 + 0.474 * sin((i * PI) / 8)) * (j === 0 ? 0.68 : 1)),
    CLOTH,
    true,
    false,
  )
  if (!v.mid) return
  const flap = line(v.hi ? 8 : 5, (t) =>
    line(v.hi ? 8 : 5, (u) => {
      const f = 2 * u - 1
      return point(
        f * (0.934 + 0.087 * t),
        0.609 + 0.041 * f * f + 0.397 * t,
        (0.039 + 0.008 * sin(PI * t) - 0.004 * f * f) * (1 - 0.98 * t ** 6),
      )
    }),
  )
  b.skin(flap, (i, j) => tint(v.top, j === 0 ? 0.51 : 1.163), CLOTH, true, false)
  hem(b, flap[0], tint(v.obi, 0.67), 0.0034)
  if (v.hi) {
    hem(b, flap[1], tint(v.top, 1.29), 0.0011)
    for (const i of [2, 6])
      hem(
        b,
        base.map((r) => r[i]),
        tint(v.obi, 0.85),
        0.001,
      )
  }
  const p = point(0, 0.735, 0.048)
  b.ball(p.x, p.y, p.z, 0.009, 0.009, 0.007, 0x34362f, METAL, 8)
  b.ball(p.x + s * 0.002, p.y + 0.001, p.z - 0.004, 0.0066, 0.0066, 0.006, 0xd7cfaf, METAL, 8)
}

export function jacketShoulder(b, v, s) {
  const modern = ['kakashi', 'konohamaru', 'yamato'].includes(v.character)
  const n = v.hi ? 25 : v.mid ? 14 : 7
  const shoulder = v.shoulder
  // Shoulder strap from the chest up over the clavicle and back down to
  // the top of the rear yoke, with two curved layers at the clasp.
  const path = (u, t) => {
    const a = PI * t
    const arch = sin(a)
    const outer = 2 * u - 1
    const round = Math.abs(outer) ** 3
    const x =
      mix(modern ? 0.071 : 0.095, shoulder + 0.009, u) + 0.009 * arch - outer * (0.009 * (1 - arch) ** 8)
    const height =
      0.432 +
      0.126 * arch -
      0.019 * u +
      0.014 * t +
      0.009 * round * (1 - arch) ** 5 +
      0.004 * sin(PI * u) * arch
    const depth =
      cos(a) * (0.144 - 0.035 * u * u - 0.007 * u - 0.004 * t + 0.012 * sin(PI * u) + 0.003 * arch)
    return V(s * x, height, -depth)
  }
  const panel = line(n, (t) => line(v.hi ? 12 : 6, (u) => path(u, t)))
  b.skin(
    panel,
    (i, j) =>
      tint(
        v.top,
        1.04 + 0.055 * sin((PI * j) / (n - 1)) - 0.158 * ((2 * i) / (panel[j].length - 1) - 1) ** 2,
      ),
    CLOTH,
    true,
    false,
  )
  if (!v.mid) return
  const underside = panel.map((row) => row.map((p) => V(p.x, p.y - 0.009, p.z * 0.904)))
  b.skin([underside[0], panel[0]], v.obi, CLOTH, true, false)
  b.skin([panel.at(-1), underside.at(-1)], v.obi, CLOTH, true, false)
  for (const i of [0, panel[0].length - 1]) {
    const edge = panel.map((row) => row[i])
    b.skin([edge, underside.map((row) => row[i])], tint(v.top, 0.68), CLOTH, true, false)
    hem(b, edge, tint(v.top, 0.65), 0.002)
    if (v.hi)
      hem(
        b,
        panel.map((row) => row[i ? i - 1 : 1]),
        tint(v.top, 1.16),
        0.001,
      )
  }
  hem(b, panel[0], tint(v.obi, 0.64), 0.0038)
  // Narrow load-bearing webbing runs back over the shoulders, tucked
  // under the snap tabs at the edge of each pad.
  const web = line(n, t => line(v.hi ? 7 : 5, u => {
    const a = 0.068 + 0.87 * t
    const p = path(0.247 + 0.506 * u, a)
    const loft = 0.004 + 0.007 * sin(u * PI) * sin(t * PI) ** 0.36
    return V(p.x, p.y + loft * sin(PI * a), p.z - loft * cos(PI * a))
  }))
  b.skin(web, (i, j) => tint(v.obi, 0.68 + 0.41 * sin(PI * i / (web[j].length - 1))), CLOTH, true, false)
  for (const row of [web[0], web.at(-1)]) hem(b, row, tint(v.obi, 0.56), 0.003)
  if (v.hi) for (const i of [1, -2]) hem(b, web.map(row => row.at(i)), tint(v.top, 1.07), 0.0015)
  if (v.hi) {
    const seam = line(19, (u) => path(0.06 + 0.88 * u, 0.017))
    for (let j = 0; j < seam.length - 1; j += 2) hem(b, [seam[j], seam[j + 1]], tint(v.top, 1.32), 0.00087)
  }
  for (const u of modern ? [0.148, 0.833] : [0.5]) {
    const p = path(u, 0.045)
    b.ball(p.x, p.y, p.z, 0.0072, 0.0072, 0.0053, 0x353c35, METAL, 9)
    b.ball(p.x, p.y + 0.001, p.z - 0.003, 0.0056, 0.0056, 0.0048, 0xb7b9aa, METAL, 9)
  }
}

// The linen over a shoulder and the stiffer folded lapel of a robe both
// taper at their ends. Preserve the edge line all along the changing fold.
export function broadFold(b, v, at, a0, a1, y0, y1, width, c, lift = 0.016, lean = 0) {
  const mat = v.jacket === 'turtle' ? leather : CLOTH
  const underBelt = lean !== 0 && y0 < 0.24
  const rows = line(v.hi ? 35 : v.mid ? 18 : 8, (t) =>
    line(v.hi ? 10 : v.mid ? 7 : 4, (u) => {
      const w = 2 * u - 1,
        e = sin(PI * t)
      const p = at(
        mix(a0, a1, t) + 0.5 * w * width * (0.793 + 0.211 * e) + lean * e,
        mix(y0, y1, t) - 0.028 * w * (a1 - a0) * width,
        lift +
          0.007 * sin(u * PI) +
          0.0023 * sin(6 * t + u * 5) -
          (underBelt ? 0.023 * (1 - eased(t * 5.3)) : 0),
      )
      p.shade *= 0.89 + 0.137 * sin(PI * u)
      return p
    }),
  )
  b.skin(rows, (i, j) => tint(c, rows[j][i].shade), mat, true, false)
  if (v.mid)
    for (const edge of [0, rows[0].length - 1]) {
      const line = rows.map((r) => r[edge])
      hem(b, line, tint(c, 0.61), 0.0024, mat)
      if (v.hi)
        hem(
          b,
          rows.map((r) => r[edge ? edge - 1 : 1]),
          tint(c, 1.27),
          0.00084,
          CLOTH,
        )
    }
}

// A tied sash uses two crushed loops with a bias-cut end on each side.
export function cordedKnot(b, v, p, c, rear, length) {
  const f = rear ? 1 : -1
  const x = p.x,
    y = p.y,
    z = p.z + f * 0.004
  const n = v.hi ? 20 : v.mid ? 12 : 6
  for (const s of sides) {
    const flap = line(n, (t) =>
      line(v.hi ? 9 : 5, (u) => {
        const w = u - 0.5
        const q = V(
          x + 0.114 * t * s + 0.057 * sin(PI * t) + w * (0.044 + 0.025 * t),
          y - length * t + 0.048 * w * t + 0.034 * s * sin(t * 4.4),
          z + f * (0.005 + 0.043 * sin(PI * t) + 0.112 * t + 0.011 * cos(8 * u - 3 * t)),
        )
        q.shade = 0.943 + 0.121 * cos(8 * u - 3 * t)
        return q
      }),
    )
    const first = b.p.length
    b.skin(flap, (i, j) => tint(c, flap[j][i].shade), CLOTH, true, false)
    if (v.mid) {
      hem(b, flap.at(-1), tint(c, 0.7), 0.002)
      for (const i of [0, flap[0].length - 1])
        hem(
          b,
          flap.map((r) => r[i]),
          tint(c, 0.78),
          0.0012,
        )
      ;(b.swingTails ??= []).push({ first, end: b.p.length, s })
    }
  }
  b.place(x, y, z, [0, 0, 0.26], () => {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.032, 0.021],
        [-0.028, 0.034],
        [-0.014, 0.033],
        [0.008, 0.029],
        [0.027, 0.034],
        [0.031, 0.029],
      ],
      (i, j) => tint(c, [0.68, 1.1, 0.948, 0.862, 1.16, 0.71][j]),
      CLOTH,
      v.mid ? 16 : 9,
      (p, a, j) => {
        p.y += 0.005 * sin(2 * a + 0.41 * j)
        p.z += 0.003 * cos(a - j * 0.41)
      },
    )
  })
}

// Calligraphy is sewn on the actual curved fabric so it cannot project
// beyond the coat in profile. The strokes use local image coordinates.
export function housePatch(b, v, at, a, y, w, h) {
  const front = v.character === 'choji',
    red = front ? 0x9a2c3b : 0x28232c
  const point = (x, q, lift = 0.014) => at(a - (x * w) / (v.shoulder + 0.002), y + q * h, lift)
  const n = v.hi ? 46 : v.mid ? 24 : 12
  const fields = line(v.hi ? 13 : v.mid ? 8 : 4, (t) =>
    array(n, (i) => {
      const f = 0.002 + 0.998 * t
      return point(f * cos((i * TAU) / n), f * sin((i * TAU) / n), 0.009 + 0.003 * (1 - t))
    }),
  )
  b.skin(fields, (i, j) => tint(0xf1dfc4, fields[j][i].shade), CLOTH, true, true)
  const border = fields.at(-1)
  hem(b, [...border, border[0]], red, 0.0041)
  if (!v.mid) return
  const mark = (coords, r = 0.0041) => {
    const pts = []
    for (let i = 1; i < coords.length; i++) {
      const [x0, y0] = coords[i - 1],
        [x1, y1] = coords[i]
      const count = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 7)
      for (let j = 0; j < count; j++) pts.push(point(mix(x0, x1, j / count), mix(y0, y1, j / count)))
    }
    pts.push(point(...coords.at(-1)))
    b.pipe(
      pts,
      pts.map((p, i) => r * (0.45 + 0.57 * sin((PI * i) / (pts.length - 1)) ** 0.35)),
      red,
      CLOTH,
      5,
    )
  }
  if (front) {
    // 食
    mark(
      [
        [-0.72, 0.21],
        [-0.38, 0.43],
        [0, 0.8],
        [0.319, 0.486],
        [0.75, 0.259],
      ],
      0.0054,
    )
    mark([
      [-0.09, 0.57],
      [0.061, 0.38],
    ])
    mark(
      [
        [-0.41, 0.335],
        [-0.404, -0.72],
        [0.003, -0.56],
      ],
      0.005,
    )
    mark([
      [-0.404, 0.314],
      [0.402, 0.314],
      [0.397, -0.225],
      [-0.397, -0.211],
    ])
    mark([
      [-0.4, 0.066],
      [0.394, 0.066],
    ])
    mark(
      [
        [-0.134, -0.177],
        [0.136, -0.469],
        [0.37, -0.617],
        [0.62, -0.69],
      ],
      0.0048,
    )
    mark([
      [0.534, -0.237],
      [0.167, -0.466],
    ])
  } else {
    // 賭
    mark([
      [-0.662, 0.422],
      [-0.297, 0.433],
      [-0.297, -0.323],
      [-0.665, -0.31],
      [-0.662, 0.422],
    ])
    for (let q of [0.193, -0.043])
      mark(
        [
          [-0.649, q],
          [-0.291, q],
        ],
        0.0033,
      )
    mark([
      [-0.519, -0.34],
      [-0.671, -0.535],
    ])
    mark([
      [-0.423, -0.341],
      [-0.244, -0.548],
    ])
    mark([
      [-0.166, 0.344],
      [0.499, 0.358],
    ])
    mark([
      [0.162, 0.694],
      [0.162, 0.076],
    ])
    mark([
      [-0.25, 0.075],
      [0.725, 0.093],
    ])
    mark([
      [0.564, 0.54],
      [0.298, 0.162],
      [-0.214, -0.256],
    ])
    mark([
      [0.008, -0.148],
      [0.436, -0.134],
      [0.434, -0.569],
      [0.014, -0.587],
      [0.008, -0.148],
    ])
    mark([
      [0.01, -0.349],
      [0.446, -0.343],
    ])
  }
}

export function wrappedScarf(b, v, c) {
  const n = v.hi ? 56 : v.mid ? 28 : 12
  const pale = v.character === 'hiruzen'
  const high = v.character === 'bee'
  const bottom = pale ? 0.402 : 0.455
  const top = high ? 0.64 : 0.612
  const rows = line(v.hi ? 21 : v.mid ? 12 : 7, (t) =>
    array(n, (i) => {
      const a = (-TAU * i) / n
      const f = t * TAU * 2.39 + 1.43 * sin(2 * a + t * 1.72) + sin(3 * a + 1.14 * t)
      const fold = sin(f) - 0.36 * cos(2 * f + 0.25)
      const radius =
        0.112 + 0.035 * sin(PI * t) + 0.035 * (1 - t) + 0.008 * fold - 0.018 * eased((t - 0.895) * 10)
      const p = V(
        radius * sin(a),
        mix(bottom, top, t) - 0.029 * cos(a) - 0.018 * sin(a * 2 + 2 * t) - 0.014 * cos(a + 5 * t),
        0.007 - radius * cos(a) - Math.max(0, cos(a)) * (0.023 * (1 - t) + (pale ? 0.009 : 0)),
      )
      p.shade = 0.924 + 0.117 * fold - 0.145 * eased((t - 0.9) * 10)
      return p
    }),
  )
  b.skin(rows, (i, j) => tint(c, rows[j][i].shade), CLOTH)
  const lip = rows.at(-1)
  const bottomEdge = rows[0]
  const turned = bottomEdge.map((p) => V(p.x * 0.9, p.y + 0.003, p.z * 0.91))
  const underside = bottomEdge.map((p) => V(p.x * 0.57, p.y + 0.041, p.z * 0.55))
  b.skin([underside, turned, bottomEdge], (i, j) => tint(c, [0.48, 0.76, 0.93][j]), CLOTH)
  const inner = lip.map((p) => V(p.x * 0.62, p.y - 0.046, p.z * 0.58))
  b.skin([lip, inner], tint(c, 0.6), CLOTH)
  if (v.mid) for (const edge of [rows[0], lip]) hem(b, [...edge, edge[0]], tint(c, 0.72), 0.0025)
  if (!['choji', 'konohamaru', 'bee'].includes(v.character)) return
  for (const s of sides) {
    const first = b.p.length
    const length = s < 0 ? 0.438 : 0.295
    const tail = line(v.hi ? 25 : v.mid ? 13 : 7, (t) =>
      line(v.hi ? 11 : v.mid ? 6 : 4, (u) => {
        const w = u - 0.5
        const fold = sin(9 * u + 3 * t) + sin(2 * PI * u - 3 * t)
        const p = V(
          s * (0.055 + 0.16 * t + 0.085 * sin(t * 3)) + w * (0.094 + 0.011 * sin(4 * t)),
          0.564 - t * length + 0.052 * sin(t * 4 + s) + 0.061 * w * sin(PI * t) + 0.012 * fold,
          0.093 + t * 0.301 + 0.033 * sin(6 * t + u) + w * 0.043 + 0.009 * fold,
        )
        p.shade = 0.956 + 0.076 * fold
        return p
      }),
    )
    b.skin(tail, (i, j) => tint(c, tail[j][i].shade), CLOTH, true, false)
    if (v.mid) {
      for (const i of [0, tail[0].length - 1])
        hem(
          b,
          tail.map((r) => r[i]),
          tint(c, 0.75),
          0.002,
        )
      hem(b, tail.at(-1), tint(c, 0.82), 0.002)
      ;(b.swingTails ??= []).push({ first, end: b.p.length, s })
    }
  }
}

export function trimmings(b, v, at) {
  const { character: k, top, hi, mid } = v
  const lineOn = (a, y, dx, dy, r, color, depth = 0.009) =>
    hem(
      b,
      line(hi ? 21 : 10, (t) => at(a + dx * t, y + dy * t, depth)),
      color,
      r,
    )
  if (k === 'kaguya') {
    for (const [a0, w, c] of [
      [0, 0.088, 0x54294c],
      [0.088, 0.024, 0xdbae50],
      [0.123, 0.006, 0xc1963a],
    ]) {
      const cloth = line(hi ? 6 : 3, (t) =>
        array(hi ? 88 : mid ? 36 : 14, (i) =>
          at((-TAU * i) / (hi ? 88 : mid ? 36 : 14), v.hem + a0 + w * t, 0.009),
        ),
      )
      b.skin(cloth, (i, j) => tint(c, cloth[j][i].shade), CLOTH)
    }
    for (const s of sides) {
      broadFold(b, v, at, 0.09 * s, 0.593 * s, 0.407, 0.551, 0.197, 0x52244a, 0.019)
      lineOn(0.034 * s, 0.414, 0.43 * s, 0.133, 0.0038, 0xd6ac53, 0.028)
    }
  }
  if (k === 'jiraiya') {
    const links = line(hi ? 14 : 7, (t) =>
      line(hi ? 21 : 11, (u) => {
        const p = at((u - 0.5) * 0.803, 0.039 + 0.156 * t, 0.007)
        p.shade *= 0.89 + 0.068 * sin(t * PI)
        return p
      }),
    )
    b.skin(links, (i, j) => tint(0x535348, links[j][i].shade), leather, true, false)
    for (let i = 0; i < 5; i++) lineOn(-0.375, 0.046 + 0.035 * i, 0.75, 0, 0.0028, 0x353934, 0.011)
    for (let s of sides)
      for (let y of [0.412, 0.269]) {
        const p = at(0.583 * s, y, 0.014)
        b.ring(p.x, p.y, p.z - 0.003, 0.024, 0.024, 0.0036, 0x694d32, METAL, 18)
      }
  }
  if (k === 'hinata' || k === 'kiba' || k === 'himawari') {
    const hood = k === 'hinata'
    for (const s of sides) {
      const a = s * (hood ? 0.38 : 0.31)
      const cord = line(hi ? 26 : 12, (t) =>
        at(
          a + s * (0.067 * sin(PI * t) - 0.119 * t),
          0.522 - t * (0.132 + 0.016 * s),
          0.026 + 0.009 * sin(PI * t),
        ),
      )
      hem(b, cord, hood ? 0xf2eee3 : tint(top, 0.6), hood ? 0.0058 : 0.0035)
      const pin = cord[0],
        tip = cord.at(-1)
      b.ring(pin.x, pin.y, pin.z, 0.0068, 0.0068, 0.0018, 0xb8b8b6, METAL, 12)
      b.ball(tip.x, tip.y, tip.z, 0.007, 0.012, 0.007, hood ? 0xbeb9cd : 0x72695f, METAL, 8)
    }
  }
  if (k === 'obito' || k === 'denki' || k === 'sarada') {
    const border = k === 'obito' ? 0xe78737 : k === 'denki' ? 0xeee4cc : 0x792035
    for (let s of sides) {
      lineOn(0.059 * s, v.hem + 0.014, 0, 0.498 - v.hem, 0.0027, border)
      if (k === 'denki') {
        lineOn(0.226 * s, 0.139, 0.436 * s, 0, 0.0056, tint(top, 0.63))
        lineOn(0.226 * s, 0.145, 0.436 * s, 0, 0.0026, tint(top, 1.215))
      }
    }
    if (k === 'denki') lineOn(-0.24, 0.386, -0.403, 0.012, 0.004, tint(top, 0.58))
  }
  if (k === 'kushina' || k === 'iwabee' || k === 'jugo') {
    for (let s of sides) {
      const c = k === 'kushina' ? tint(top, 1.28) : tint(top, 0.81)
      const h = k === 'kushina' ? 0.01 : 0.045
      const p = line(hi ? 21 : 9, (t) =>
        at(s * (0.47 + 0.615 * t), h + 0.095 * t + 0.011 * sin(PI * t), 0.008),
      )
      hem(b, p, tint(c, 0.64), 0.006)
      hem(
        b,
        p.map((q) => V(q.x, q.y + 0.005, q.z - 0.002)),
        c,
        0.004,
      )
    }
  }
  if (k === 'sarada' || k === 'shisui' || k === 'obito') {
    const z = k === 'shisui' ? 0.374 : 0.399
    for (let s of sides) lineOn(s * 0.364, z, s * 0.932, 0.035, 0.0016, tint(top, 0.72), 0.005)
  }
  if (k === 'nagato') {
    const layer = line(hi ? 17 : 8, (t) =>
      array(hi ? 54 : 24, (i) => {
        const a = (-TAU * i) / (hi ? 54 : 24)
        return at(a, 0.056 + 0.183 * t - 0.023 * sin(a), 0.019 + 0.004 * sin(14 * t + 3 * a))
      }),
    )
    b.skin(layer, (i, j) => tint(0x766f7f, layer[j][i].shade), CLOTH)
  }
}
