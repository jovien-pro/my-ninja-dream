import { CLOTH, METAL, PI, TAU, V, array, clamp, cos, mix, sin, tint } from './geo.js'
import {
  LEATHER,
  band,
  bell,
  blossom,
  buckle,
  cherry,
  curve,
  dome,
  dye,
  gilt,
  ink,
  linen,
  measure,
  path,
  seam,
  sides,
  slab,
  smooth,
  strip,
  surface,
} from './squadForms.js'
import { wrap } from './squadTailor.js'

const bark = 0x7c4630,
  tan = 0xb98048

// Stitched leather box: the walls belly out and the corners stay round.
export function satchel(b, w, h, d, c, m = LEATHER) {
  const rows = [
    [-0.5, 0.8],
    [-0.47, 0.93],
    [-0.38, 1],
    [-0.12, 1.03],
    [0.2, 1.01],
    [0.42, 0.96],
    [0.49, 0.9],
    [0.5, 0.78],
  ]
  b.lathe(
    0,
    0,
    0,
    rows.map(([y, k]) => [y * h, (k * w) / 2, (k * d) / 2]),
    (i, j) => tint(c, j < 2 ? 0.74 : j > 5 ? 0.86 : 1),
    m,
    28,
    (p, a, j) => {
      const s = sin(a),
        k = cos(a),
        q = (Math.abs(s) ** 4.4 + Math.abs(k) ** 4.4) ** (-1 / 4.4)
      p.x *= q
      p.z *= q
    },
  )
}
export function flap(b, w, h, d, top, c, m = LEATHER, trim = 0) {
  // Over the lid, down the outside, with rounded lower corners.
  const point = (u, v, lift) => {
    const x = (u - 0.5) * w
    const drop = h * (1 - 0.2 * Math.abs(2 * u - 1) ** 5)
    const f = v * (d * 0.5 + drop)
    const over = clamp(f / (d * 0.5))
    if (over < 1) return V(x, top + 0.004 + lift + 0.006 * sin(PI * over), d * 0.5 * (over - 0.12))
    const down = f - d * 0.5
    return V(x, top - down + 0.004 * (1 - down / drop), d * 0.5 + 0.006 + lift + 0.007 * sin((PI * down) / drop))
  }
  slab(b, 8, 10, point, 0.007, (i, j) => tint(c, j > 10 ? 0.86 : 1), m)
  if (trim) {
    const edge = [
      ...array(7, (i) => [0.03, 0.42 + 0.085 * i]),
      ...array(9, (i) => [0.03 + (0.94 * (i + 0.5)) / 9, 0.965]),
      ...array(7, (i) => [0.97, 0.93 - 0.085 * i]),
    ]
    b.pipe(
      edge.map(([u, v]) => point(u, v, 0.0085)),
      0.0019,
      trim,
      m,
      5,
    )
  }
  return point
}
// Strap, two punched holes, buckle and keeper, hanging in front of a bag.
export function closure(b, x, top, bottom, z, w, c = bark) {
  const line = [
    [x, top, z - 0.004],
    [x, mix(top, bottom, 0.4), z + 0.004],
    [x, bottom, z],
  ]
  const p = path(line, 6)
  const rail = (dx) => p.map((q) => q.clone().add(V(dx, 0, 0)))
  strip(b, rail(w / 2), rail(-w / 2), 0.005, c, LEATHER)
  const y = mix(top, bottom, 0.5)
  b.place(x, y, z + 0.0085, [0, PI, PI / 2], () => buckle(b, w * 1.15, w * 1.45, 0.0024))
  for (const k of [0.72, 0.86]) b.ball(x, mix(top, bottom, k), z + 0.0055, 0.0022, 0.0022, 0.001, ink, LEATHER, 6)
}
export function pouch(b, t, s) {
  b.place(0.105 * s, -0.236, 0.008, [0, s * (PI / 2 + 0.12), 0.05 * s], () => {
    const c = t.rino ? 0x8a5433 : t.kaede ? 0x5d2a38 : 0x6d4030
    satchel(b, 0.118, 0.14, 0.058, c)
    flap(b, 0.124, 0.078, 0.062, 0.069, tint(c, 1.24), LEATHER, tint(c, 1.7))
    closure(b, 0, 0.04, -0.044, 0.041, 0.021, t.dark)
    // Belt loop above the lid.
    b.box(0, 0.082, -0.012, 0.046, 0.036, 0.012, tint(c, 0.8), 0.005, LEATHER)
  })
}
export function beltBag(b) {
  b.place(0.122, 0.004, 0.128, [0, 0.66, -0.06], () => {
    satchel(b, 0.15, 0.112, 0.07, 0x74402b)
    flap(b, 0.156, 0.068, 0.074, 0.055, 0x96592f, LEATHER, 0xd19a57)
    for (const s of sides) closure(b, s * 0.043, 0.026, -0.038, 0.045, 0.017, 0x4c2a22)
  })
}

// Rows of lacquered lames laid on a torso, on(angle, y, lift). A thick lower
// lip laced in pairs keeps every row readable at a distance.
export function lamellar(b, on, { count, low, step = 0.056, n = 36, plate, rim = 0xffce72, cords, lift = 0.0015 }) {
  const k = step / 0.056
  const place = (a, j, dy, off) => {
    const dip = 0.011 * bell(wrap(a - PI) / 0.7) - 0.007 * Math.abs(sin(a)) ** 3
    return on(a, low + step * j + dy * k - dip, off + lift * (count - 1 - j), 0)
  }
  for (let j = 0; j < count; j++) {
    b.skin(
      [
        [-0.034, 0.011],
        [-0.0375, 0.0165],
        [-0.034, 0.022],
        [-0.024, 0.0225],
        [0.002, 0.0195],
        [0.03, 0.0145],
        [0.034, 0.008],
      ].map(([dy, off]) => array(n, (i) => place((TAU * i) / n, j, dy, off))),
      (i, r) => {
        if (r < 2) return 0x5c2a22
        if (r === 2) return rim
        return tint(plate, [0, 0, 0, 0.94, 1.08, 0.7, 0.5][r] * (i % 2 ? 1 : 0.955))
      },
      METAL,
    )
    for (let i = 0; i < 12; i++) {
      // The middle of the front stays bare.
      if (i === 5 || i === 6) continue
      const a = PI + (i - 5.5) * 0.42
      for (const s of sides)
        b.pipe(
          [-0.021, -0.004, 0.017].map((dy) => place(a + s * 0.028, j, dy, 0.0245 - 0.12 * Math.max(0, dy))),
          0.0036,
          cords[i % 2],
          CLOTH,
          5,
        )
    }
  }
}

// Laced lames hang from the point of the shoulder and turn with the arm.
// Their inner corners stay clear of the collar in the overhead pose.
export function pauldron(b, s, { count, size = 1, steel, rim = gilt, cord, laces, drop = 0.004 }) {
  const profile = measure([
    [0, 0.018, 0.071],
    [0.14, 0.046, 0.064],
    [0.32, 0.073, 0.041],
    [0.52, 0.089, 0.006],
    [0.76, 0.096, -0.042],
    [1, 0.103, -0.094],
  ])
  const place = (q, u, lift) => {
    const [, r, y] = profile(q),
      [, r1, y1] = profile(Math.min(1, q + 0.02)),
      [, r0, y0] = profile(Math.max(0, q - 0.02))
    const h = Math.hypot(r1 - r0, y1 - y0)
    const nr = (y0 - y1) / h,
      ny = (r1 - r0) / h
    const a = (s * PI) / 2 + (2 * u - 1) * mix(1.5, 1.2, smooth(0.2, 1, q))
    const k = (r + lift * nr) * size
    // The hem dips over the outside of the arm.
    const dip = 0.013 * (2 * u - 1) ** 2 * q
    return V(k * sin(a) - s * 0.012, (y + lift * ny + dip) * size - drop, k * 1.07 * cos(a) + 0.002)
  }
  for (let j = 0; j < count; j++) {
    const lame = (u, v, lift) => place((j + v * 1.2) / (count + 0.2), u, lift + 0.004 + 0.0055 * v)
    slab(b, 12, 4, lame, 0.007, (i, k) => tint(steel, (k < 3 ? 0.78 : 1.03) * (i % 2 ? 1 : 0.96)), METAL)
    b.pipe(
      array(15, (i) => lame(0.015 + (0.97 * i) / 14, 0.95, 0.0078)),
      0.0032,
      rim,
      METAL,
      5,
    )
    if (!j) continue
    for (const u of laces)
      for (const d of sides)
        b.pipe(
          [0.06, 0.34, 0.66].map((v) => lame(u + 0.014 * d, v, 0.0092)),
          0.0031,
          cord,
          CLOTH,
          5,
        )
  }
  const p = place(0.12, 0.5, 0.017)
  dome(b, p.x, p.y, p.z, 0.009 * size)
}

export function roundShield(b, t) {
  // A dished board of radial staves, bound with hide, faced with a gilt sun.
  const n = 48,
    scale = 0.93 + 0.05 * t.rank
  const round = (rows, color, m = METAL) => b.lathe(0, 0, 0, rows, color, m, n)
  const face = (r) => 0.074 - 0.62 * r * r
  b.place(
    0,
    0.318,
    0.164,
    [PI / 2 - 0.06, 0, 0],
    () => {
      // Back of the board, seen from the side between the shoulders.
      round(
        [
          [-0.012, 0.281],
          [0.014, 0.2],
          [0.028, 0.09],
          [0.03, 0.006],
        ],
        0x4b2f27,
        LEATHER,
      )
      round(
        [
          [-0.012, 0.272],
          [-0.017, 0.287],
          [-0.008, 0.301],
          [0.008, 0.303],
          [0.02, 0.294],
          [0.024, 0.28],
          [0.019, 0.268],
        ],
        (i, j) => tint(0x6b4130, j === 0 || j === 6 ? 0.7 : i % 4 ? 1 : 0.8),
        LEATHER,
      )
      round(
        [0.27, 0.255, 0.232, 0.2, 0.165, 0.13, 0.1, 0.092].map((r) => [face(r), r]),
        (i, j) => {
          const stave = i % 6 === 0 ? 0.76 : (Math.floor(i / 6) & 1 ? 1.06 : 0.95)
          return tint(j < 2 ? t.dark : t.trim, stave * (j === 2 ? 0.86 : 1))
        },
      )
      for (const [r, w] of [
        [0.262, 0.0052],
        [0.236, 0.0034],
        [0.113, 0.0044],
      ])
        b.pipe(
          array(n + 1, (i) => V(r * sin((i * TAU) / n), face(r) + 0.003, r * cos((i * TAU) / n))),
          w,
          gilt,
          METAL,
          6,
        )
      // Long and short rays, each a ridged blade lying on the dish.
      for (let i = 0; i < 16; i++) {
        const long = i % 2 === 0,
          a = (i * TAU) / 16
        const end = long ? 0.226 : 0.166,
          half = long ? 0.0235 : 0.018
        const col = long ? 0xf3b549 : t.rank > 1 ? 0xc44a2a : 0x9c5c34
        b.place(0, 0, 0, a, () => {
          const rows = array(6, (j) => {
            const f = j / 5,
              r = mix(0.088, end, f)
            const w = half * (long ? Math.sin(PI * (0.34 + 0.64 * f)) ** 0.9 : 1 - f) + 0.0004
            const y = face(r)
            return [
              [-1, 0.0015],
              [-0.72, 0.0055],
              [0, 0.0125 - 0.005 * f],
              [0.72, 0.0055],
              [1, 0.0015],
            ].map(([u, h]) => V(u * w, y + h, r))
          })
          b.skin(rows, (k) => tint(col, [0.62, 0.84, 1.12, 1, 0.74][k]), METAL, true, false)
          if (t.rank === 3 && !long) dome(b, 0, face(0.19) + 0.003, 0.19, 0.006, linen)
          if (long) b.ball(0, 0.0205, 0.286, 0.0082, 0.006, 0.0082, gilt, METAL, 8)
        })
      }
      round(
        [
          [0.062, 0.095],
          [0.075, 0.097],
          [0.084, 0.09],
          [0.088, 0.078],
          [0.086, 0.07],
        ],
        gilt,
      )
      round(
        [
          [0.082, 0.073],
          [0.092, 0.07],
          [0.103, 0.058],
          [0.111, 0.038],
          [0.114, 0.018],
        ],
        (i, j) => [0x8f2a21, 0xb73a28, 0xc8442c, 0xd3553a, 0xd3553a][j],
      )
      b.ball(0, 0.114, 0, 0.02, 0.009, 0.02, gilt, METAL, 14)
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) * TAU) / 8
        b.ball(0.0835 * sin(a), 0.087, 0.0835 * cos(a), 0.005, 0.0035, 0.005, 0xfff0c4, METAL, 6)
      }
    },
    scale,
  )
}

export function medicine(b, t) {
  b.place(-0.004, 0.268, 0.196, [0.05, 0, 0.035], () => {
    satchel(b, 0.262, 0.236, 0.122, bark)
    // Lower pocket, pleated along its base.
    slab(
      b,
      10,
      6,
      (u, v, lift) =>
        V(
          (u - 0.5) * 0.198,
          -0.105 + 0.088 * v,
          0.061 + lift + 0.011 * sin(PI * u) ** 0.5 * sin(PI * (0.12 + 0.7 * v)),
        ),
      0.012,
      (i, j) => tint(tan, j < 2 ? 0.78 : j > 6 ? 1.1 : 1),
      LEATHER,
    )
    const lid = flap(b, 0.272, 0.148, 0.126, 0.118, linen, CLOTH, 0xc9a97d)
    // Stitched cross, cut in one piece and following the lid.
    const arm = 0.0135,
      reach = 0.041
    for (const [w, h] of [
      [arm, reach],
      [reach, arm],
    ])
      slab(
        b,
        2,
        2,
        (u, v, lift) => {
          const p = lid(0.5 + ((2 * u - 1) * w) / 0.272, 0.66 - ((2 * v - 1) * h) / 0.211, 0.0075)
          p.z += lift
          return p
        },
        0.0036,
        t.trim,
      )
    for (const s of sides) closure(b, s * 0.092, 0.012, -0.088, 0.083, 0.023)
    // Rolled blanket under two belts. The cut ends show the spiral.
    b.place(0, 0.162, 0.002, [0, 0, PI / 2], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-0.168, 0.04],
          [-0.163, 0.049],
          [-0.12, 0.052],
          [-0.094, 0.047],
          [-0.066, 0.053],
          [0, 0.0545],
          [0.066, 0.053],
          [0.094, 0.047],
          [0.12, 0.052],
          [0.163, 0.049],
          [0.168, 0.04],
        ],
        (i, j) => tint(0xf1ddb8, (i % 5 ? 1 : 0.9) * (j === 3 || j === 7 ? 0.78 : 1)),
        CLOTH,
        22,
      )
      for (const s of sides) {
        band(b, s * 0.094, 0.051, 0.051, 0.02, t.dark, LEATHER, 0, 0, 22)
        const coil = array(17, (i) => {
          const f = i / 16,
            r = mix(0.043, 0.004, f)
          return V(r * sin(f * TAU * 2.2), s * 0.1695, r * cos(f * TAU * 2.2))
        })
        b.pipe(coil, 0.0026, 0xb68c5e, CLOTH, 5)
      }
    })
    for (const s of sides) {
      if (s < 0 && t.rank < 2) continue
      // Stoppered flask in a leather cup.
      const x = s * 0.158,
        glass = s > 0 ? 0x35967a : 0x4a78b0
      b.lathe(
        x,
        -0.03,
        0.012,
        [
          [-0.07, 0.018],
          [-0.064, 0.027],
          [-0.02, 0.0285],
          [0.03, 0.0275],
          [0.052, 0.02],
          [0.064, 0.0125],
          [0.083, 0.0125],
          [0.087, 0.0155],
          [0.092, 0.0125],
        ],
        (i, j) => (j < 5 && (i === 3 || i === 4) ? tint(glass, 1.5) : glass),
        METAL,
        16,
      )
      b.lathe(
        x,
        0.06,
        0.012,
        [
          [0, 0.01],
          [0.016, 0.0125],
          [0.019, 0.009],
        ],
        0xc79a62,
        LEATHER,
        12,
      )
      b.lathe(
        x,
        -0.076,
        0.012,
        [
          [-0.03, 0.024],
          [-0.026, 0.032],
          [0.036, 0.0335],
          [0.04, 0.03],
        ],
        (i, j) => (j === 3 ? tan : bark),
        LEATHER,
        18,
      )
    }
    // Fresh herbs, veined and folded along the middle.
    const leaves = 4 + t.level
    for (let i = 0; i < leaves; i++) {
      const u = i / (leaves - 1)
      const sway = [0.34 * (i % 2) - 0.1, 1.7 * u - 0.5, 0.26 - 1.12 * u]
      b.place(0.112 + 0.012 * u, 0.103, -0.022 + 0.014 * (i % 2), sway, () => {
        const len = 0.142 + 0.03 * sin(i * 2.4),
          wide = 0.0185 + 0.003 * (i % 2)
        const green = i % 2 ? 0x5c9440 : 0x86b04a
        seam(b, 3, (f) => V(0, len * 0.42 * f, 0), 0.0026, 0x6a7d3a, CLOTH)
        surface(
          b,
          4,
          7,
          (p, v) => {
            const x = 2 * p - 1,
              w = wide * sin(PI * (0.06 + 0.94 * v) ** 0.8) ** 0.85 + 0.0005
            return V(x * w, len * (0.34 + 0.66 * v), Math.abs(x) * w * 0.55 + 0.036 * v * v)
          },
          (p, j) => tint(green, p === 2 ? 1.28 : (0.8 + 0.05 * j) * (p % 4 ? 1 : 0.9)),
        )
      })
    }
  })
}

export function spool(b, t) {
  // Signal thread on a turned bobbin, slung low on a cord.
  b.place(-0.112, 0.205, 0.146, [0, 0.12, -0.72], () => {
    const wood = 0x8a5334
    for (const s of sides)
      b.lathe(
        0,
        s * 0.112,
        0,
        [
          [-0.017, 0.05],
          [-0.012, 0.066],
          [-0.004, 0.071],
          [0.005, 0.071],
          [0.012, 0.065],
          [0.016, 0.045],
          [0.0165, 0.012],
        ].map(([y, r]) => [y * s, r]),
        (i, j) => tint(j === 3 || j === 2 ? gilt : wood, j < 1 ? 0.7 : 1),
        METAL,
        26,
      )
    b.lathe(
      0,
      0,
      0,
      array(17, (j) => {
        const u = j / 8 - 1
        return [0.099 * u, 0.0565 - 0.007 * u ** 4 + (j % 2 ? 0.0022 : 0)]
      }),
      (i, j) => dye(cherry, j % 6 === 3 ? 0xf0b75a : 0x5b0f24, j % 6 === 3 ? 0.85 : j % 2 ? 0 : 0.42),
      CLOTH,
      26,
    )
    for (let k = 0; k < 3; k++)
      b.pipe(
        array(15, (i) => {
          const a = (i / 14) * PI * 1.5 + k * 2.1,
            y = mix(-0.08, 0.075, i / 14) * (k % 2 ? -1 : 1)
          return V(0.0595 * sin(a), y, 0.0595 * cos(a))
        }),
        0.0026,
        k === 1 ? 0xe05a62 : gilt,
        CLOTH,
        5,
      )
  })
  // The free end runs up to the brooch on the shoulder blade.
  for (let i = 0; i < 2 + t.level; i++)
    seam(
      b,
      11,
      (u) => {
        const [x, y, z] = curve(
          [
            [-0.105, 0.232 + 0.011 * i, 0.205],
            [-0.035, 0.262 + 0.009 * i, 0.182 - 0.003 * i],
            [0.03, 0.312 + 0.006 * i, 0.154],
            [0.076, 0.372, 0.135],
          ],
          u,
        )
        return V(x, y, z + 0.004 * sin(u * 7 + i))
      },
      0.0024,
      i % 2 ? cherry : gilt,
      CLOTH,
    )
  b.place(0.082, 0.38, 0.136, [0.12, PI + 0.4, 0.2], () => {
    b.lathe(0, 0, 0, [[-0.001, 0.001], [0, 0.001]], gilt, METAL, 6)
    b.ring(0, 0, 0, 0.043, 0.043, 0.0042, gilt, METAL, 26, 6)
    blossom(b, 0.038, 6, 0xc74243)
  })
}
