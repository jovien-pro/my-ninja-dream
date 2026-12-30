import { V, array, tint, sin, cos, TAU, PI, CLOTH, METAL, WOOD } from './geo.js'

// Each route has a different cut and dye lot, chosen once at spawn and shared
// by the three mesh resolutions. The first retains the original palette.
const dyes = [
  [
    [0x836043, 0x353544, 0xd18e57],
    [0x3f584d, 0x192a38, 0xc17a40],
    [0x635451, 0x302935, 0xc76032],
  ],
  [
    [0x456981, 0x29233a, 0xd7894e],
    [0xe48766, 0x562b40, 0x45624d],
    [0x854367, 0x41273b, 0xdabe7d],
  ],
  [
    [0x704734, 0x392c32, 0xc8995c],
    [0x47604d, 0x2d3e42, 0xcca267],
    [0x984531, 0x442f30, 0xe6b563],
  ],
  [
    [0x515e72, 0x282837, 0x974737],
    [0x7d6c48, 0x49322d, 0x414232],
    [0x495149, 0x222836, 0xb48c54],
  ],
  [
    [0x624b64, 0x292637, 0xe09b47],
    [0x355457, 0x171f2d, 0xc56c4b],
    [0x76513e, 0x292b38, 0xd8b462],
  ],
  [
    [0xd1ac75, 0x442636, 0xa5352c],
    [0x8e5147, 0x292939, 0xefa868],
    [0x636f45, 0x352c2c, 0xead6a1],
  ],
  [
    [0x476266, 0x262938, 0xab7247],
    [0xa44f32, 0x4c3531, 0xcdb379],
    [0x524663, 0x322834, 0xe7aa4a],
  ],
  [
    [0x385a75, 0x222636, 0xc55744],
    [0x627348, 0x382233, 0xead4b5],
    [0xb35349, 0x342437, 0xf5c277],
  ],
  [
    [0x465841, 0x192537, 0xc87d34],
    [0x41597b, 0x172637, 0x96594b],
    [0x906039, 0x323041, 0xc4a37a],
  ],
  [
    [0x975756, 0x3c2b38, 0xe2b786],
    [0x426371, 0x29303c, 0xa67355],
    [0x5d4160, 0x372c43, 0xc89b69],
  ],
]
export function tailor(v) {
  const cut = Math.floor(v.id / 10) % 4
  const [top, pants, obi] = cut ? dyes[v.k][cut - 1] : [v.top, v.pants, v.obi]
  const build = [1, 0.94, 1.076, 0.981][cut]
  return { ...v, top, pants, obi, cut, waist: v.waist * build, shoulder: v.shoulder * (0.52 + 0.48 * build) }
}
const ivory = 0xeed7a7,
  metal = 0xb88443,
  umber = 0x5d3527,
  red = 0xab3925
const line = (n, f) => array(n, (i) => f(i / (n - 1), i))
const rod = (b, pts, r, c, m = CLOTH, n = 5) => b.pipe(pts, r, c, m, n)
function rim(b, y, w, d, r, c, n, m = WOOD) {
  rod(
    b,
    line(n + 1, (t) => V(w * sin(t * TAU), y, d * cos(t * TAU))),
    r,
    c,
    m,
  )
}
function handle(b, v, c = umber, r = 0.014) {
  rod(b, [V(0, 0, -0.078), V(0, 0, 0.076)], r, c, WOOD, 8)
  if (v.hi)
    for (let s of [-1, 1]) rod(b, [V(0, 0, s * 0.044), V(0, 0, s * 0.062)], r + 0.002, metal, METAL, 10)
}
function blossoms(b, v) {
  const colors = [
    [0xe78694, 0xec434d, 0xffccb9],
    [0xf7b453, 0xffdec6, 0xe68863],
    [0xf093ab, 0xe7d1fd, 0xfd8a65],
    [0xffe6c6, 0xbf4e5e, 0xd78abd],
  ][v.cut ?? 0]
  handle(b, v, 0x597241, 0.013)
  b.place(0, 0, -0.065, [-0.339, 0, 0.263], () => {
    const n = v.hi ? 22 : 9
    const wrapper = [
      [0.003, 0.014],
      [0.056, 0.025],
      [0.089, 0.053],
      [0.147, 0.108],
      [0.16, 0.11],
    ]
    b.lathe(
      0,
      0,
      0,
      wrapper,
      (i, j) => (j === 3 ? v.obi : tint(ivory, 0.926 + 0.065 * cos(i * 2.39))),
      CLOTH,
      n,
      (p, a, j) => {
        p.y += j >= 3 ? 0.048 * sin(a + 0.18) + 0.012 * cos(3 * a) : 0
        p.z *= 0.79
      },
    )
    if (v.mid) {
      rim(b, 0.056, 0.029, 0.024, 0.004, v.obi, 12, CLOTH)
      for (let s of [-1, 1]) {
        rod(
          b,
          line(12, (t) => V(0.032 * s * sin(t * TAU), 0.057 + 0.026 * t, -0.026 - 0.008 * sin(PI * t))),
          0.005,
          v.obi,
        )
        rod(
          b,
          [V(0, 0.068, -0.024), V(s * 0.016, 0.039, -0.026), V(s * 0.022, -0.007, -0.021)],
          0.0057,
          v.obi,
        )
      }
    }
    for (let i = 0; i < 11; i++) {
      const a = i * 2.39,
        r = i < 4 ? 0.044 : 0.095
      const x = r * sin(a),
        z = r * cos(a) * 0.83,
        y = 0.238 + 0.019 * cos(i * 2.59) - 0.029 * (r - 0.04) * 11
      const c = colors[i % 3]
      if (v.mid) {
        rod(b, [V(0, 0.065, 0), V(x * 0.76, y - 0.048, z * 0.65), V(x, y, z)], 0.0046, 0x355d2b, WOOD)
        for (let s of [-1, 1]) {
          const p = V(x * 0.63, y - 0.068, z * 0.68)
          const end = V(x * 1.41 + 0.037 * s, y + 0.035 * cos(i * 3.4), z * 1.54)
          b.face(
            p,
            p.clone().add(V(0.026, 0.031, -0.018)),
            end,
            p.clone().add(V(-0.024, 0.048, 0.023)),
            i % 2 ? 0x51752c : 0x788f43,
            CLOTH,
          )
        }
      }
      b.place(x, y, z, [0.97 * cos(a), 0, -0.89 * sin(a)], () => {
        b.ball(0, 0, 0, 0.033, 0.031, 0.034, c, CLOTH, v.hi ? 8 : 5)
        if (v.hi) {
          for (let j = 0; j < 7; j++) {
            const a = (TAU * j) / 7
            b.place(0, 0, 0, a, () => {
              const rows = [
                [0.011, 0.013, -0.009],
                [0.025, 0.036, 0.007],
                [0.019, 0.043, 0.023],
                [0.004, 0.039, 0.037],
              ].map(([w, r, h]) => [V(-w, h, r - 0.005), V(0, h + 0.003, r), V(w, h, r - 0.005)])
              b.skin(rows, (i, j) => tint(c, 0.83 + 0.14 * j), CLOTH, true, false)
            })
          }
          b.ball(0, 0.031, 0, 0.014, 0.011, 0.014, 0xf5bd56, CLOTH, 6)
        }
      })
    }
  })
}
function picnic(b, v) {
  const n = v.hi ? 32 : v.mid ? 14 : 7
  handle(b, v, 0x9b622f)
  for (const s of [-1, 1]) {
    const half = [
      V(0, 0, 0.07 * s),
      V(0, -0.017, 0.115 * s),
      V(0, -0.053, 0.141 * s),
      V(0, -0.121, 0.152 * s),
      V(0, -0.193, 0.149 * s),
    ]
    rod(b, half, 0.012, 0x97633a, WOOD, 7)
    if (v.hi)
      rod(
        b,
        half.map((p) => p.clone().add(V(0.008, 0, 0))),
        0.0042,
        0xce9958,
        WOOD,
      )
  }
  const wicker = [
    [-0.294, 0.096, 0.112],
    [-0.287, 0.099, 0.12],
    [-0.252, 0.103, 0.134],
    [-0.19, 0.114, 0.146],
    [-0.162, 0.118, 0.15],
    [-0.157, 0.112, 0.141],
  ]
  b.lathe(0, 0, 0, wicker, (i, j) => tint(0xa56537, 0.92 + 0.094 * sin(i * 3.02 + j)), WOOD, n)
  if (!v.mid) return
  for (let i = 0; i < (v.hi ? 11 : 3); i++) {
    const t = i / (v.hi ? 10 : 2)
    rim(b, -0.29 + 0.128 * t, 0.097 + 0.021 * t, 0.12 + 0.03 * t, 0.0058, i % 2 ? 0xbb844c : 0xd19a55, n)
  }
  if (v.hi) {
    for (let j = 0; j < 20; j++) {
      const a = (TAU * j) / 20
      rod(
        b,
        line(13, (t, i) =>
          V(
            (0.098 + 0.021 * t + 0.005 * cos(PI * (i + j))) * sin(a),
            -0.29 + 0.128 * t,
            (0.12 + 0.03 * t + 0.005 * cos(PI * (i + j))) * cos(a),
          ),
        ),
        0.0037,
        0x704526,
        WOOD,
      )
    }
  }
  b.place(0, -0.161, 0, 0, () => {
    b.ball(0, 0, 0, 0.116, 0.039, 0.149, v.obi, CLOTH, n)
    b.lathe(
      0,
      0,
      0.065,
      [
        [0.012, 0.052],
        [0.036, 0.051],
        [0.074, 0.039],
        [0.081, 0.031],
      ],
      0x28504c,
      0,
      n,
    )
    b.lathe(
      0,
      0.079,
      0.065,
      [
        [0, 0.039],
        [0.012, 0.037],
        [0.022, 0.011],
      ],
      metal,
      METAL,
      n,
    )
    b.place(0, 0.046, -0.048, [0.076, 0.206, 0.07], () => {
      b.box(0, 0, 0, 0.134, 0.056, 0.095, ivory, 0.012, CLOTH)
      b.box(0, 0, 0, 0.02, 0.061, 0.099, red, 0.004, CLOTH)
      b.box(0, 0, 0, 0.139, 0.064, 0.012, red, 0.004, CLOTH)
    })
  })
}
function fan(b, v) {
  handle(b, v)
  b.place(0, 0, -0.062, [-0.448, 0.103, 0.111], () => {
    const p = (a, r, h = 0) => V(sin(a) * r, r * cos(a), h)
    const n = v.hi ? 24 : v.mid ? 16 : 8
    const colors = [0xc95748, 0xb4924c, 0x356856, 0x374876]
    const c = colors[v.cut ?? 0]
    for (let j = 0; j < n; j++) {
      const a = -0.706 + (1.412 * j) / n,
        d = 1.412 / n
      const base = j % 2 ? 0.006 : -0.006
      const profile = [0.061, 0.081, 0.099, 0.179, 0.209, 0.229, 0.234]
      const rows = profile.map((r) => [p(a, r, (base * r) / 0.22), p(a + d, r, (-base * r) / 0.22)])
      b.skin(
        rows,
        (i, k) => tint([umber, c, ivory, c, ivory, metal][k], j % 2 ? 0.825 : 1),
        CLOTH,
        true,
        false,
      )
      if (!(j % 2)) rod(b, [V(0, 0, 0), p(a, 0.226, -0.007)], 0.0024, 0x985e34, WOOD)
      if (v.hi && j % 3 === 0) {
        const y = 0.126 + 0.026 * sin(7 * a),
          q = p(a, y, -0.009)
        for (let l = 0; l < 5; l++) {
          let t = (l * TAU) / 5
          b.tri(
            q,
            q.clone().add(V(0.014 * cos(t), 0.014 * sin(t), 0)),
            q.clone().add(V(0.013 * cos(t + 0.69), 0.013 * sin(t + 0.69), 0)),
            c,
            CLOTH,
          )
        }
      }
    }
    for (let s of [-1, 1]) rod(b, [V(0, 0, 0), p(0.706 * s, 0.238)], 0.0044, umber, WOOD)
    b.ball(0, 0, 0, 0.013, 0.013, 0.013, metal, METAL, 8)
  })
}
function dispatch(b, v) {
  b.place(0, 0, 0, [PI * 0.5, 0, 0], () => {
    const n = v.hi ? 18 : 8
    b.lathe(
      0,
      0,
      0,
      [
        [-0.129, 0.018],
        [-0.12, 0.021],
        [0.12, 0.021],
        [0.129, 0.018],
      ],
      ivory,
      CLOTH,
      n,
    )
    for (const s of [-1, 1]) {
      b.lathe(
        0,
        s * 0.121,
        0,
        [
          [-0.012, 0.024],
          [0.012, 0.024],
        ],
        red,
        WOOD,
        n,
      )
      if (v.mid) {
        rim(b, s * 0.128, 0.024, 0.024, 0.003, metal, n, METAL)
        rim(b, s * 0.066, 0.021, 0.021, 0.003, umber, n)
        rim(b, s * 0.074, 0.021, 0.021, 0.003, red, n)
      }
      if (v.hi)
        rod(
          b,
          line(35, (t) => V(0.015 * t * sin(16 * t), s * 0.133, 0.015 * t * cos(16 * t))),
          0.0017,
          0x8c6545,
        )
    }
    b.ball(0.018, -0.073, -0.015, 0.009, 0.016, 0.014, red, CLOTH, n)
    if (v.mid)
      rod(
        b,
        [V(0.018, -0.071, -0.011), V(0.019, -0.084, -0.014), V(0.026, -0.109, 0.021), V(0.023, -0.113, 0.09)],
        0.0029,
        red,
      )
  })
}
export function tradeItem(b, v) {
  if (v.k === 1) blossoms(b, v)
  // A host receives visitors with empty hands.
  else if (v.k === 5 && !v.duty) picnic(b, v)
  else if (v.k === 7) fan(b, v)
  else if (v.k === 8) dispatch(b, v)
}

const sides = [-1, 1]
const raised = (p, e) => p.clone().addScaledVector(V(p.x, 0, p.z).normalize(), e)
const velvet = 23
function binding(b, path, c, r = 0.0018) {
  rod(b, path, r, c)
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      z = path[i],
      n = Math.ceil(a.distanceTo(z) / 0.011)
    for (let j = 0; j < n; j++) {
      const u = raised(a.clone().lerp(z, (j + 0.16) / n), r)
      const w = raised(a.clone().lerp(z, (j + 0.81) / n), r)
      rod(b, [u, w], 0.00082, tint(c, 1.58), CLOTH, 3)
    }
  }
}
function knot(b, x, y, z, c) {
  for (let j = 0; j < 4; j++)
    b.place(x, y, z, [0, 0, (j + 0.5) * PI * 0.5], () => {
      rod(
        b,
        line(12, (t) => V(0.012 * sin(TAU * t), 0.042 * sin(PI * t), 0.004 * cos(PI * t))),
        0.0033,
        tint(c, 0.83 + 0.14 * (j % 2)),
      )
    })
  b.ball(x, y, z - 0.006, 0.009, 0.009, 0.007, metal, METAL, 8)
}
function tassel(b, p, drop, c) {
  b.place(p.x, p.y, p.z, [0.155, 0.017, -0.09], () => {
    rod(b, [V(), V(0, -drop * 0.45, -0.027), V(0, -drop, -0.038)], 0.0031, c)
    b.ball(0, -drop, -0.038, 0.009, 0.013, 0.009, metal, METAL, 8)
    b.lathe(
      0,
      -drop,
      -0.038,
      [
        [-0.067, 0.014],
        [-0.058, 0.0145],
        [-0.024, 0.008],
        [-0.014, 0.011],
        [-0.01, 0.006],
      ],
      (i, j) => tint(c, 0.87 + 0.13 * cos(i * 3.1)),
      CLOTH,
      10,
    )
    b.lathe(
      0,
      -drop - 0.021,
      -0.038,
      [
        [-0.002, 0.01],
        [0.002, 0.01],
      ],
      metal,
      METAL,
      8,
    )
  })
}
// Extra wrap for the long-haul patrol. The split lies over one shoulder,
// leaving the other arm free to reach a belt pouch.
function mantle(b, v, at) {
  const { cut, hi, mid, ninja, top, pants, obi } = v
  const length = ninja ? 0.344 : 0.258,
    color = ninja ? tint(pants, 1.3) : tint(top, 0.64)
  const panel = (t, u) => {
    const a = 0.242 + 0.814 * t + 0.35 * cut * 0.11 + u * (TAU - 0.393 - 0.945 * t)
    const fall = 0.27 + 0.73 * Math.pow(0.5 - 0.5 * cos(a), 1.2)
    const y = 0.53 - length * t * fall
    const p = at(a, y, 0.029 + 0.024 * t + 0.014 * sin(a * 8 - t * 3) * (0.3 + 0.7 * t))
    p.x *= 1 + 0.061 * sin(t * PI)
    p.y += 0.012 * t * cos(a * 3 + cut) + 0.009 * t * sin(7 * a)
    p.z += 0.105 * t * t * fall * fall
    return p
  }
  const rows = line(hi ? 15 : mid ? 9 : 5, (t) => line(hi ? 43 : mid ? 19 : 10, (u) => panel(t, u)))
  b.skin(rows, (i, j) => tint(color, 0.923 + 0.123 * cos(i * 1.173 + j * 0.307)), CLOTH, true, false)
  if (!mid) return
  for (let ix of [0, -1])
    rod(
      b,
      rows.map((r) => r.at(ix)),
      0.004,
      tint(obi, 0.79),
    )
  rod(b, rows.at(-1), 0.005, tint(obi, 0.86))
  if (hi) {
    binding(b, rows.at(-2), tint(obi, 0.78))
    const path = line(15, (t) => at(-0.52 + 0.981 * t, 0.478 - 0.049 * sin(t * PI), 0.052))
    rod(b, path, 0.004, metal)
    for (let i of [0, 14]) b.ball(...path[i].toArray(), 0.015, 0.014, 0.013, metal, METAL, 9)
  }
}
// A crossed panel cut from a contrasting bolt. Every bow and button uses
// the displaced position of the final garment, including its diagonal folds.
function silkPanel(b, v, at, hem) {
  const { cut, hi, mid, k, top, obi } = v

  const edge = (t) => -0.88 + 0.29 * t
  const panel = (t, u) => {
    const a = edge(t) + (1.09 - 0.12 * t) * u
    const y = hem - 0.022 + 0.044 * Math.pow(u, 2) + t * (0.069 - hem)
    return at(a, y, 0.005 + 0.011 * sin(u * PI) + 0.008 * t + 0.005 * cos(11 * u + 1.341 * t))
  }
  const color = tint(obi, 0.89)
  const rows = line(hi ? 13 : 6, (t) => line(hi ? 17 : 7, (u) => panel(t, u)))
  b.skin(rows, (i, j) => tint(color, 0.811 + 0.134 * cos(i * 1.147 + j * 0.233)), CLOTH, true, false)
  if (!mid) return
  for (let ix of [0, -1])
    rod(
      b,
      rows.map((r) => r.at(ix)),
      0.0033,
      ivory,
    )
  rod(b, rows[0], 0.003, ivory)
  if (hi) {
    const front = at(0.08, 0.123, 0.023)
    knot(b, front.x, front.y, front.z - 0.009, ivory)
    tassel(b, at(-0.246, 0.112, 0.022), 0.093, tint(obi, 1.19))
    // Nested embroidered waves run along the lower edge.
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 3; j++) {
        const curve = line(8, (t) =>
          raised(panel(0.104 + 0.021 * j + 0.054 * sin(t * PI), (i + t) / 5), 0.004),
        )
        rod(b, curve, 0.00142, j === 2 ? ivory : tint(top, 0.813))
      }
    }
    for (const s of sides)
      binding(
        b,
        line(15, (t) => at(s * (0.29 + 1.22 * t), 0.499 + 0.024 * sin(t * PI), 0.004)),
        tint(obi, 0.8),
      )
  }
}
function apothecary(b, v, at) {
  const a = v.k === 9 ? -0.61 : 0.571
  const p = at(a, 0.122, 0.021)
  b.place(p.x, p.y, p.z, [0.22, -a, 0.084], () => {
    b.box(0, 0, 0, 0.136, 0.049, 0.028, umber, 0.004, velvet)
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.042,
        z = -0.034
      b.lathe(
        x,
        0,
        z,
        [
          [-0.065, 0.016],
          [-0.056, 0.02],
          [0.018, 0.019],
          [0.028, 0.012],
          [0.051, 0.012],
        ],
        [0x835027, 0x346655, 0x944021][i],
        METAL,
        v.hi ? 12 : 6,
      )
      b.lathe(
        x,
        0,
        z,
        [
          [0.048, 0.013],
          [0.069, 0.014],
        ],
        0xba8856,
        WOOD,
        8,
      )
      b.lathe(
        x,
        0,
        z,
        [
          [-0.043, 0.021],
          [-0.019, 0.021],
        ],
        ivory,
        CLOTH,
        8,
      )
      if (v.hi) {
        b.box(x, -0.031, z - 0.022, 0.009, 0.017, 0.002, tint(red, 1 + 0.06 * i), 0, CLOTH)
        rod(
          b,
          [V(x, 0.034, z - 0.013), V(x + 0.012, 0.023, z - 0.022), V(x - 0.017, 0.018, z - 0.028)],
          0.0024,
          red,
        )
      }
    }
    b.box(0, -0.006, -0.058, 0.138, 0.025, 0.009, 0x744429, 0.003, velvet)
    for (let s of sides) b.box(s * 0.062, -0.002, -0.033, 0.013, 0.026, 0.067, umber, 0.002, velvet)
  })
}
function mala(b, v, at) {
  const c = v.cut % 2 === 0 ? 0x86503a : 0x435758
  const pts = line(v.hi ? 29 : 17, (t) => at(1.46 * t - 0.73, 0.51 - 0.194 * sin(t * PI), 0.033))
  rod(b, pts, 0.0041, c)
  if (v.hi) {
    for (let i = 0; i < pts.length; i++) {
      const r = i === 14 ? 0.016 : i % 6 ? 0.0082 : 0.0097
      b.ball(...pts[i].toArray(), r, r, r, i % 6 ? c : metal, METAL, 7)
    }
    tassel(b, pts[14], 0.048, v.obi)
  }
}
function artist(b, v, at) {
  const tools = v.cut % 2 === 0
  const smith = v.k === 6 && v.cut === 1
  const p = at(-0.856, 0.135, 0.046)
  b.place(p.x, p.y, p.z, [0.142, 0.497, -0.153], () => {
    b.box(0, -0.058, 0, 0.117, 0.148, 0.054, umber, 0.011, velvet)
    for (let i = -1; i <= 1; i++) {
      b.place(0.029 * i, 0, 0, [0, 0, -0.161 * i], () => {
        const r = tools || smith ? 0.009 : 0.006
        b.lathe(
          0,
          0.01,
          0,
          [
            [-0.023, r],
            [0.053, r],
            [0.087, r * 0.76],
          ],
          0xc28249,
          WOOD,
          7,
        )
        b.lathe(
          0,
          0.101,
          0,
          [
            [-0.023, 0.008],
            [0.006, 0.009],
          ],
          metal,
          METAL,
          7,
        )
        if (smith && i === 1) {
          b.box(0, 0.117, 0, 0.097, 0.047, 0.039, 0x565762, 0.007, METAL)
          b.box(0.044, 0.117, 0, 0.019, 0.049, 0.042, 0x949390, 0.004, METAL)
        } else if (smith || tools) b.box(0, 0.119, 0, 0.025, 0.036, 0.007, 0x878991, 0.002, METAL)
        else
          b.lathe(
            0,
            0.118,
            0,
            [
              [-0.015, 0.008],
              [0.007, 0.014],
              [0.037, 0.001],
            ],
            i === 1 ? red : 0x352928,
            CLOTH,
            8,
          )
      })
    }
    if (v.hi) for (let s of sides) b.ball(0.036 * s, -0.022, -0.026, 0.006, 0.006, 0.004, metal, METAL, 7)
  })
}
function flute(b, v, at) {
  const p = at(-0.94, 0.112, 0.029)
  b.place(p.x, p.y, p.z, [0.222, 0.67, -0.181], () => {
    rod(b, [V(0, -0.149, 0), V(0, 0.216, 0)], 0.015, 0xbf8444, WOOD, v.hi ? 12 : 7)
    for (const y of [-0.141, -0.038, 0.013, 0.176, 0.205]) {
      rod(b, [V(0, y - 0.006, 0), V(0, y + 0.006, 0)], 0.0167, red, WOOD, 9)
      if (v.hi) rim(b, y - 0.006, 0.017, 0.017, 0.0016, metal, 10, METAL)
    }
    if (v.hi)
      for (let j = 0; j < 7; j++)
        b.ball(0, 0.035 + j * 0.02, -0.015, 0.0048, 0.0059, 0.002, 0x382018, WOOD, 7)
    b.box(0, -0.013, 0.003, 0.039, 0.037, 0.05, umber, 0.004, velvet)
    b.ball(0, -0.013, -0.023, 0.006, 0.006, 0.003, metal, METAL, 7)
  })
}
function courierPacks(b, v) {
  b.place(0, 0.294, 0.206, [0.098, 0, 0.032], () => {
    b.box(0, 0, 0, 0.301, 0.415, 0.194, umber, 0.026, WOOD)
    for (let j = -1; j <= 1; j++) {
      const y = 0.128 * j
      b.box(0, y, 0.094, 0.291, 0.119, 0.024, tint(0x86583a, 1 + 0.054 * j), 0.006, WOOD)
      b.box(0, y, 0.108, 0.073, 0.031, 0.009, metal, 0.003, METAL)
      b.box(0, y, 0.115, 0.038, 0.007, 0.01, umber, 0.002, WOOD)
    }
    for (let s of sides) {
      b.box(s * 0.113, 0, 0.109, 0.029, 0.432, 0.032, v.pants, 0.003, velvet)
      for (let i of [-1, 0, 1]) b.ball(s * 0.113, 0.188 * i, 0.126, 0.008, 0.008, 0.005, metal, METAL, 7)
      if (v.hi) for (let t of sides) b.box(0.154 * s, 0.164 * t, 0, 0.011, 0.036, 0.213, metal, 0.002, METAL)
    }
    for (let j = 0; j < 3; j++) {
      b.place((j - 1) * 0.083, 0.211, 0, [0, 0, 0.19 * (1 - j)], () => {
        const h = 0.116 + 0.065 * cos(j * 3.41)
        b.lathe(
          0,
          0,
          0,
          [
            [-0.012, 0.035],
            [h, 0.035],
          ],
          ivory,
          CLOTH,
          10,
        )
        rim(b, h - 0.021, 0.037, 0.037, 0.0056, red, 10)
        rim(b, h - 0.036, 0.037, 0.037, 0.0036, metal, 10)
      })
    }
  })
}
export function outerLayers(b, v, pattern) {
  const { k, ninja, mid, hi, cut, top, obi } = v,
    { at, hem } = pattern
  if (v.resident) return
  if ((k === 0 && cut % 2 === 1) || (k === 3 && cut === 1) || (k === 4 && cut === 3)) mantle(b, v, at)
  if (k === 1 || k === 7) silkPanel(b, v, at, hem)
  if (k === 2 && cut % 2 === 1) courierPacks(b, v)
  if (!mid) return
  if (k === 9) apothecary(b, v, at)
  if (k === 3 || (k === 9 && cut === 2)) mala(b, v, at)
  if (k === 6 || (k === 3 && cut === 1)) artist(b, v, at)
  if (k === 7 && cut === 2) flute(b, v, at)
  if (k === 5 && hi) tassel(b, at(0.91, 0.116, 0.031), 0.096, tint(obi, 1.22))
  if (k === 2 && hi) tassel(b, at(0.58, 0.11, 0.016), 0.082, obi)
  if (ninja && hi) {
    for (let s of sides) {
      binding(
        b,
        line(17, (t) => at(s * (0.15 + 0.952 * t), 0.201 + 0.01 * sin(4 * t), 0.007)),
        tint(top, 0.71),
      )
      if (cut % 2 === 0) {
        const path = line(21, (t) => at(s * (0.311 + 1.22 * t), 0.471 + 0.04 * sin(PI * t), 0.012))
        rod(b, path, 0.0026, tint(obi, 0.92))
      }
    }
    if (k === 4) {
      const p = at(0.507, 0.409, 0.032)
      b.place(p.x, p.y, p.z, [0.079, -0.4, -0.14], () => {
        b.box(0, 0, 0, 0.048, 0.036, 0.008, v.pants, 0.003, velvet)
        for (let j = -1; j <= 1; j++)
          b.box(0.012 * j, 0, -0.005, 0.007, 0.027, 0.004, j === 0 ? ivory : obi, 0, METAL)
      })
    }
  }
}
export function sleeveInsignia(b, v, s, point, rows) {
  const { k, cut, hi, mid, ninja, top, obi } = v
  if (!mid || v.resident) return
  if (k === 1 || k === 7) {
    const tail = (t, u) => {
      const index = 14 - 8 * t,
        j = Math.floor(index)
      const a = s * (2.12 - u * 1.98)
      const p = point(rows[j], a, 0.003).lerp(point(rows[j + 1], a, 0.003), index - j)
      p.z += 0.024 * t * t * sin(PI * u)
      p.y -= 0.024 * t * t * sin(PI * u)
      return p
    }
    const fabric = line(hi ? 14 : 7, (t) => line(hi ? 13 : 5, (u) => tail(t, u)))
    b.skin(fabric, (i, j) => tint(top, 0.82 + 0.119 * sin(i * 1.16 + j * 0.317)), CLOTH, true, false)
    rod(b, fabric.at(-1), 0.0032, obi)
    if (hi) {
      binding(b, fabric.at(-2), tint(obi, 0.896))
      for (let j = 0; j < 5; j++) {
        const h = 0.17 + j * 0.14
        rod(
          b,
          line(9, (t) => raised(tail(h + 0.119 * t, 0.61 + 0.147 * sin(t * TAU)), 0.005)),
          0.0016,
          j % 2 ? ivory : obi,
        )
      }
    }
  } else if (ninja && (cut === 2 || (k === 0 && cut === 1))) {
    for (let j = 0; j < 3; j++) {
      const plate = line(4, (t) =>
        line(hi ? 13 : 7, (u) => {
          const angle = s * (0.516 + u * 2.08)
          return V(
            0.084 * sin(angle),
            -0.025 - 0.024 * j - 0.032 * t + 0.018 * Math.pow(2 * u - 1, 2),
            0.088 * cos(angle),
          )
        }),
      )
      b.skin(plate, (i, k) => tint(v.pants, [1.21, 0.95, 0.97, 0.78][k]), velvet, true, false)
      rod(b, plate.at(-1), 0.0025, metal, METAL)
      if (hi) for (let t of [3, 9]) b.ball(...plate[2][t].toArray(), 0.005, 0.005, 0.005, metal, METAL, 6)
    }
  } else if (!ninja) {
    const loop = (j) => line(hi ? 24 : 12, (t) => point(rows[j], t * TAU, 0.004))
    if (k === 6 || k === 2) rod(b, loop(12), 0.006, tint(obi, 0.74))
    if (k === 9 || k === 3 || k === 5) {
      const band = [11, 12, 13].map(loop)
      b.skin(band, tint(top, 0.584), CLOTH, true, false)
      for (let j of [0, 2]) rod(b, band[j], 0.0023, tint(obi, 0.833))
      if (hi) {
        const p = point(rows[12], (s * PI) / 2, 0.006)
        b.place(p.x, p.y, p.z, s * PI * 0.5, () => {
          b.ring(0, 0, 0.004, 0.014, 0.014, 0.0021, ivory, CLOTH, 16, 5)
          for (let j = 0; j < 3; j++)
            b.place(0, 0, 0, [0, 0, (j * TAU) / 3], () =>
              b.tri(V(0, 0, 0.005), V(-0.005, 0.009, 0.005), V(0.005, 0.009, 0.005), ivory, CLOTH),
            )
        })
      }
    }
  }
}
