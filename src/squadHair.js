import { Batch, CLOTH, METAL, PI, TAU, V, array, clamp, cos, mix, sin, tint } from './geo.js'
import { HAIR, bell, curve, dye, measure, seam, sides, smooth, strip } from './squadForms.js'

const gold = 0xffc054
const rad = PI / 180

// The scalp, in degrees: azimuth 0 looks forward and 90 to the character's
// side, elevation 90 is the crown. Lift is the distance from the skin.
const SCALP = [0.133, 0.15, 0.147],
  CENTRE = [0, 0.048, 0.01]
export function on(az, el, lift = 0) {
  const c = cos(el * rad)
  return [
    CENTRE[0] + (SCALP[0] + lift) * sin(az * rad) * c,
    CENTRE[1] + (SCALP[1] + lift) * sin(el * rad),
    CENTRE[2] - (SCALP[2] + lift) * cos(az * rad) * c,
  ]
}

// One lock: root pressed on the scalp, belly, and a soft closed tip like a
// wet brush. Its flat side follows the head, or the given direction.
export function lock(b, controls, width, color, o = {}) {
  const { light = 0, out, k = 8, steps = 3, flat = 0.5, root = 0.5, taper = 2, shine = 0.3 } = o
  const n = steps * (controls.length - 1)
  const centre = array(n + 1, (j) => V(...curve(controls, j / n)))
  let prev
  const rows = centre.map((p, j) => {
    const f = j / n
    const dir = centre[Math.min(n, j + 1)].clone().sub(centre[Math.max(0, j - 1)]).normalize()
    const away = out
      ? V(...out)
      : V(p.x, p.y > CENTRE[1] ? p.y - CENTRE[1] : 0, p.z - CENTRE[2])
    const u = dir.clone().cross(away)
    if (u.lengthSq() < 1e-5) u.copy(prev ?? V(1, 0, 0))
    u.normalize()
    if (prev) {
      if (prev.dot(u) < 0) u.negate()
      u.lerp(prev, 0.35).normalize()
    }
    prev = u
    const up = u.clone().cross(dir).normalize()
    const r = width * mix(root, 1, smooth(0, 0.34, f)) * Math.max(0.012, 1 - f ** taper) ** 0.72
    return array(k, (i) => {
      const a = (TAU * i) / k,
        c = cos(a)
      return p
        .clone()
        .addScaledVector(u, sin(a) * r)
        .addScaledVector(up, r * flat * (c > 0 ? c * (1 - 0.16 * bell(sin(a) * 3)) : 0.62 * c))
    })
  })
  b.skin(
    rows,
    (i, j) => {
      const f = j / n,
        c = cos((TAU * i) / k)
      const base = tint(color, mix(0.66, 1.07, smooth(0, 0.42, f)) * (c > -0.2 ? 0.94 + 0.12 * c : 0.64))
      if (!light || c < 0.2) return base
      return dye(base, light, 0.62 * bell((f - shine) / 0.13) * (i % 2 ? 0.62 : 1))
    },
    HAIR,
  )
}

// A close undercoat follows the hairline, so parting the locks never shows
// skin. hem(azimuth) gives the elevation of its edge in degrees.
function undercoat(b, color, hem) {
  const n = 40,
    m = 9
  b.skin(
    array(m + 1, (j) =>
      array(n, (i) => {
        const az = (360 * i) / n - 180
        const el = mix(hem(az), 89.6, j / m)
        return V(...on(az, el, j ? 0.0035 : -0.004))
      }),
    ),
    (i, j) => tint(color, j < 2 ? 0.62 : 0.74),
    HAIR,
  )
}
// Brow, temple, sideburn, over the ear, then down to the nape.
const HEM = [
  [0, 35],
  [20, 38],
  [38, 33],
  [51, 19],
  [61, 2],
  [71, -13],
  [84, -5],
  [97, -11],
  [110, -31],
  [128, -43],
  [180, -47],
]
const hairline = measure(HEM),
  peak = measure([[0, 25], [9, 33], [22, 37], ...HEM.slice(2)])
// Follow the shortest path over the head between two scalp points. Lifts
// are the heights above the skin at the root, on the way and at the tip.
function sweep(from, to, lifts, bend = 0) {
  const p = V(...on(...from)).sub(V(...CENTRE)),
    q = V(...on(...to)).sub(V(...CENTRE))
  const a = p.clone().normalize(),
    c = q.clone().normalize()
  const angle = Math.acos(clamp(a.dot(c), -1, 1))
  const last = lifts.length - 1
  return array(last + 1, (i) => {
    const f = i / last
    const dir = a
      .clone()
      .multiplyScalar(sin((1 - f) * angle))
      .addScaledVector(c, sin(f * angle))
      .normalize()
    dir.y += bend * sin(PI * f)
    dir.normalize()
    const r = 1 / Math.hypot(dir.x / SCALP[0], dir.y / SCALP[1], dir.z / SCALP[2])
    return V(...CENTRE)
      .addScaledVector(dir, r + lifts[i])
      .toArray()
  })
}

const PLUM = 0x55243f,
  ROSE = 0xc56a63
function kaedeHair(b) {
  undercoat(b, PLUM, (az) => peak(Math.abs(az))[1])
  // Combed from the hairline to the tie. Two passes overlap at the temples.
  for (const s of sides)
    for (const [i, [az, el, lift, w]] of [
      [4, 36, 0.033, 0.021],
      [17, 39, 0.037, 0.026],
      [31, 37, 0.036, 0.028],
      [44, 27, 0.031, 0.028],
      [55, 13, 0.024, 0.028],
      [65, -3, 0.019, 0.026],
      [80, -4, 0.018, 0.026],
      [97, -8, 0.016, 0.028],
      [113, -28, 0.015, 0.028],
      [133, -40, 0.015, 0.029],
      [157, -43, 0.015, 0.03],
    ].entries())
      lock(
        b,
        sweep([s * az, el], [s * 172, 48 - i * 1.4], [-0.009, lift * 0.74, lift, lift * 0.8, 0.012], 0.1 - 0.01 * i),
        w,
        tint(PLUM, 1.07 - 0.045 * (i % 3)),
        { light: i % 2 && i !== 1 ? 0 : ROSE, flat: 0.44, root: 0.3, taper: 5, shine: 0.36 },
      )
  lock(b, sweep([180, -45], [180, 40], [-0.004, 0.012, 0.015, 0.013, 0.012]), 0.03, PLUM, {
    flat: 0.44,
    taper: 5,
  })
  // The two long curls that frame the face, never quite symmetrical.
  for (const s of sides) {
    const left = s < 0 ? 1 : 0
    lock(
      b,
      [
        on(s * 3, 50, 0.012),
        on(s * 15, 50, 0.036),
        on(s * 37, 35, 0.034),
        [s * 0.126, 0.062, -0.093],
        [s * (0.143 + 0.004 * left), -0.004, -0.082],
        [s * 0.121, -0.072, -0.098],
        [s * (0.147 - 0.008 * left), -0.137, -0.108],
        [s * (0.158 - 0.006 * left), -0.198 - 0.012 * left, -0.114],
        [s * 0.127, -0.252 - 0.02 * left, -0.121],
        [s * 0.139, -0.292 - 0.024 * left, -0.119],
      ],
      0.0305,
      0x5b2743,
      { light: ROSE, k: 10, flat: 0.5, taper: 2.3, shine: 0.2 },
    )
    lock(
      b,
      [
        on(s * 7, 50, 0.01),
        on(s * 25, 42, 0.033),
        on(s * 41, 24, 0.028),
        [s * 0.113, 0.036, -0.107],
        [s * 0.108, -0.028, -0.107],
        [s * 0.128, -0.088, -0.1],
        [s * 0.112, -0.146, -0.112],
      ],
      0.0175,
      0x4a1e36,
      { taper: 2, light: 0x9a4c5b },
    )
    lock(
      b,
      [
        on(s * 72, 17, 0.004),
        on(s * 69, 0, 0.013),
        [s * 0.134, -0.032, -0.052],
        [s * 0.127, -0.083, -0.068],
        [s * 0.139, -0.137, -0.074],
        [s * 0.129, -0.183, -0.088],
      ],
      0.0105,
      0x4c2140,
      { light: 0x9a4c5b },
    )
    // Fine down at the nape, escaped from the tie.
    lock(
      b,
      [on(s * 158, -38, 0.004), on(s * 156, -52, 0.012), [s * 0.052, -0.118, 0.118], [s * 0.061, -0.15, 0.126]],
      0.008,
      0x46203a,
    )
  }
  // A light side fringe breaks the height of the brow.
  for (const [w, light, points] of [
    [0.0205, ROSE, [[7, 50, 0.014], [-7, 47, 0.034], [-24, 34, 0.034], [-38, 17, 0.025], [-49, 2, 0.015], [-58, -11, 0.017]]],
    [0.0165, 0, [[5, 49, 0.012], [-3, 43, 0.03], [-14, 29, 0.03], [-23, 14, 0.021], [-30, 1, 0.012]]],
    [0.0135, ROSE, [[6, 49, 0.012], [15, 44, 0.032], [25, 30, 0.03], [33, 14, 0.021], [37, 1, 0.013]]],
    [0.008, 0, [[3, 47, 0.01], [3, 38, 0.027], [-2, 25, 0.026], [-9, 13, 0.014]]],
  ])
    lock(
      b,
      points.map((p) => on(...p)),
      w,
      0x5b2743,
      { light, taper: 2 },
    )
}
function hairTie(b) {
  // Three turns of cord around the gathered root, then a flat bow.
  b.place(0, 0.176, 0.136, [0.86, 0, 0], () => {
    b.lathe(
      0,
      -0.012,
      0,
      [
        [-0.014, 0.05],
        [-0.004, 0.057],
        [0.004, 0.055],
        [0.011, 0.06],
        [0.02, 0.058],
        [0.027, 0.061],
        [0.037, 0.053],
        [0.041, 0.04],
      ],
      (i, j) => (j === 2 || j === 4 ? 0x7d1327 : 0xb8233a),
      CLOTH,
      22,
    )
    for (const s of sides) {
      const mid = [
        [0, 0.02, 0.058],
        [s * 0.045, 0.045, 0.068],
        [s * 0.092, 0.036, 0.055],
        [s * 0.085, 0.006, 0.048],
        [s * 0.035, 0.002, 0.057],
        [0, 0.014, 0.06],
      ]
      strip(
        b,
        array(13, (i) => V(...curve(mid, i / 12)).add(V(0, 0, 0.013))),
        array(13, (i) => V(...curve(mid, i / 12)).add(V(0, 0, -0.013))),
        0.003,
        0xc22b3f,
      )
      const tail = [
        [s * 0.008, 0.008, 0.06],
        [s * 0.034, -0.016, 0.078],
        [s * 0.055, -0.052, 0.086],
        [s * 0.062, -0.094, 0.082],
      ]
      strip(
        b,
        array(8, (i) => V(...curve(tail, i / 7)).add(V(-0.009 - 0.004 * (i / 7), 0, 0))),
        array(8, (i) => V(...curve(tail, i / 7)).add(V(0.009 + 0.004 * (i / 7), -0.006 * (i / 7), 0))),
        0.003,
        0xb01f35,
      )
    }
    b.ball(0, 0.012, 0.062, 0.014, 0.014, 0.011, 0x8e1830, CLOTH, 10)
  })
  for (const s of sides) {
    b.pipe([V(-s * 0.03, 0.165, 0.121), V(s * 0.146, 0.262, 0.118)], [0.0032, 0.0042], gold, METAL, 8)
    b.lathe(
      s * 0.146,
      0.262,
      0.118,
      [
        [-0.01, 0.003],
        [-0.005, 0.0095],
        [0.003, 0.011],
        [0.009, 0.007],
        [0.013, 0.001],
      ],
      gold,
      METAL,
      12,
    )
    seam(
      b,
      5,
      (f) => V(s * (0.139 + 0.012 * f), 0.252 - 0.055 * f, 0.118 - 0.012 * sin(PI * f)),
      0.0016,
      0xb8233a,
    )
    b.ball(s * 0.151, 0.192, 0.118, 0.0065, 0.0095, 0.0065, 0xd9384a, METAL, 8)
  }
}
export function ponytail(tail, mat) {
  const b = new Batch()
  tail.position.set(0, 0.208, 0.163)
  // The mass rises out of the tie, then falls in one long S. Each lock keeps
  // its own place around the core and joins one of three points at the end.
  const core = [
    [0, -0.012, -0.012, 0.03],
    [0, 0.04, 0.03, 0.05],
    [0.004, 0.042, 0.1, 0.072],
    [0.012, -0.05, 0.158, 0.088],
    [0.016, -0.18, 0.166, 0.095],
    [-0.016, -0.32, 0.138, 0.09],
    [-0.026, -0.46, 0.13, 0.082],
    [0.026, -0.6, 0.16, 0.064],
    [0.052, -0.73, 0.2, 0.026],
  ]
  const locks = [
    [0, 0.12, 0.064, 1],
    ...array(6, (i) => [((i + 0.5) * TAU) / 6, 0.62, 0.055, 1 - 0.08 * (i % 3)]),
    ...array(8, (i) => [(i * TAU) / 8 + 0.2, 0.98, 0.041, 1 - 0.1 * ((i * 3) % 4)]),
  ]
  for (const [i, [a, r, w, len]] of locks.entries()) {
    const wave = 0.019 * sin(i * 2.4)
    const controls = array(8, (j) => {
      const f = (j / 7) * len
      const [x, y, z, m] = curve(core, f)
      const turn = a + 0.5 * f
      const rx = m * r * (1 - 0.35 * f * f),
        k = sin(turn),
        c = cos(turn)
      // Offsets lie across the mass: sideways, and along its thickness.
      const along = smooth(0.1, 0.42, f)
      return [
        x + rx * 1.12 * k + wave * sin(f * 9),
        y + rx * 0.8 * c * (1 - along) - 0.05 * bell((r - 0.98) * 6) * f * sin(i * 1.9),
        z + rx * 0.8 * c * along,
      ]
    })
    lock(b, controls, w, tint(PLUM, 1.06 - 0.055 * (i % 4)), {
      out: [sin(a) * 1.1, 0.15, r < 0.2 ? 1 : cos(a)],
      light: i % 3 === 1 ? ROSE : 0,
      steps: 2,
      flat: 0.72,
      root: 0.55,
      taper: 3,
      shine: 0.24,
    })
  }
  for (const s of sides)
    lock(
      b,
      [
        [s * 0.024, 0.006, 0.004],
        [s * 0.058, 0.05, 0.05],
        [s * 0.106, -0.012, 0.114],
        [s * 0.128, -0.12, 0.134],
        [s * 0.098, -0.24, 0.12],
        [s * 0.134, -0.36, 0.104],
      ],
      0.013,
      0x4c1f39,
      { steps: 2 },
    )
  const pos = b.mesh(tail, mat).geometry.attributes.position
  const rest = pos.array.slice()
  return (time, force) => {
    const wind = sin(2.94 * time),
      flick = sin(4.78 * time)
    for (let i = 0; i < rest.length; i += 3) {
      const f = clamp(-rest[i + 1] * 1.35)
      pos.array[i] = rest[i] + f * f * (0.042 * wind + 0.016 * flick + 0.13 * force)
      pos.array[i + 2] = rest[i + 2] + (0.028 * flick + 0.051 * force) * f * f
    }
    pos.needsUpdate = true
  }
}

const AUBURN = 0x96482a,
  AMBER = 0xf0a05a
// The headband dips towards the nape and presses the bob against the head.
const girdle = (az) => 7 + 15 * cos(az * rad)
function rinoHair(b, t) {
  undercoat(b, AUBURN, (az) => hairline(Math.abs(az))[1] - 3)
  // Layers fall from the whorl. Some stop above the band and lift off,
  // the others pass under it, swell, and flick out at the nape. The cheek
  // locks take over in front of the ears.
  for (let i = -6; i <= 6; i++) {
    const az = 180 + i * 13.6,
      g = girdle(az),
      s = Math.sign(i) || 1,
      kick = 0.5 + 0.5 * sin(i * 2.71),
      side = Math.abs(i) / 8
    lock(
      b,
      [
        on(az, g + 9, 0.013),
        on(az, g, 0.001),
        on(az, g - 15, 0.036),
        on(az + s * 2, g - 30, 0.054 + 0.008 * kick),
        on(az + s * 6, g - 42 - 4 * kick, 0.06 + 0.014 * kick),
        on(az + s * 11, g - 41 + 7 * kick, 0.092 + 0.026 * kick),
      ],
      0.026 + 0.005 * sin(i * 1.93) - 0.002 * side,
      tint(AUBURN, 0.94 + 0.06 * sin(i * 3.1)),
      { light: AMBER, steps: 2, flat: 0.55, taper: 3.4, shine: 0.36 },
    )
    const turn = 24 - 15 * kick,
      low = g + 15 - 25 * kick * (i & 1)
    lock(
      b,
      [
        on(az + 66, 85, 0.02),
        on(az + turn + 12, mix(low, 84, 0.62), 0.04 + 0.014 * kick),
        on(az + 0.4 * turn, mix(low, 84, 0.28), 0.047 + 0.012 * kick),
        on(az, low + 4, 0.043),
        on(az - 5 * s, low - 9, 0.056 + 0.022 * kick),
      ],
      0.031 + 0.004 * sin(i * 4.1),
      tint(AUBURN, 1.02 + 0.09 * sin(i * 2.2)),
      { light: AMBER, steps: 2, flat: 0.5, taper: 2.5, shine: 0.42 },
    )
  }
  // Fringe over the band, thrown to both sides of a parting on the left.
  for (const [i, [w, points]] of [
    [0.0325, [[-60, 86, 0.016], [-46, 60, 0.043], [-57, 36, 0.05], [-66, 10, 0.04], [-70, -13, 0.03], [-82, -27, 0.056]]],
    [0.0305, [[-30, 84, 0.016], [-28, 57, 0.044], [-39, 34, 0.049], [-48, 9, 0.037], [-54, -11, 0.026], [-64, -20, 0.038]]],
    [0.0195, [[-18, 78, 0.012], [-18, 52, 0.045], [-23, 31, 0.048], [-30, 10, 0.034], [-39, -7, 0.024]]],
    [0.0325, [[60, 87, 0.016], [40, 62, 0.047], [55, 38, 0.054], [65, 12, 0.042], [69, -11, 0.031], [82, -25, 0.057]]],
    [0.0315, [[30, 85, 0.016], [19, 60, 0.05], [36, 37, 0.055], [49, 10, 0.04], [55, -12, 0.027], [66, -20, 0.041]]],
    [0.0285, [[8, 82, 0.016], [3, 57, 0.053], [16, 36, 0.057], [28, 11, 0.04], [38, -8, 0.024]]],
    [0.0235, [[-10, 78, 0.012], [-7, 53, 0.049], [1, 33, 0.053], [8, 11, 0.037], [15, -5, 0.022]]],
  ].entries())
    lock(
      b,
      points.map((p) => on(...p)),
      w,
      tint(AUBURN, 1 + 0.06 * (i % 3)),
      { light: AMBER, root: 0.55, taper: 2.3, shine: 0.34, flat: 0.42 },
    )
  // Cheek locks turn outwards under the ears and hide the ends of the band.
  for (const s of sides)
    for (const [i, points] of [
      [
        [52, 76, 0.008],
        [70, 46, 0.046],
        [77, 16, 0.045],
        [77, -9, 0.034],
        [73, -27, 0.025],
        [79, -39, 0.049],
        [87, -37, 0.08],
      ],
      [
        [70, 74, 0.008],
        [88, 42, 0.047],
        [93, 12, 0.045],
        [92, -10, 0.046],
        [94, -26, 0.058],
        [100, -26, 0.1],
      ],
      [
        [86, 50, 0.018],
        [97, 24, 0.052],
        [103, 3, 0.056],
        [109, -4, 0.096],
      ],
    ].entries())
      lock(
        b,
        points.map(([az, el, lift]) => on(s * az, el, lift)),
        [0.0285, 0.027, 0.023][i],
        tint(AUBURN, 1 + 0.08 * i),
        { light: AMBER, root: 0.45, taper: 3.2 },
      )
  const rim = (az, dy, lift) => {
    const [x, y, z] = on(az, girdle(az), lift)
    return V(x, y + dy, z)
  }
  b.skin(
    [
      [-0.021, 0.006],
      [-0.018, 0.0205],
      [-0.006, 0.0225],
      [0.004, 0.0215],
      [0.016, 0.0205],
      [0.02, 0.006],
    ].map(([dy, lift], j) =>
      array(36, (i) => {
        const az = i * 10
        return rim(az, dy + 0.0015 * sin(i * 1.7 + j), lift + 0.0012 * cos(i * 2.3 + j * 1.4))
      }),
    ),
    (i, j) => [0x0c5f5e, 0x139081, 0x23b7a3, 0x1ca897, 0x2dbba8, 0x0d6f68][j],
    CLOTH,
  )
  b.place(...on(180, girdle(180), 0.027), 0, () => {
    b.ball(0, 0, 0.006, 0.018, 0.02, 0.014, t.trim, CLOTH, 12)
    for (const s of sides) {
      const tail = [
        [s * 0.006, 0.002, 0.008],
        [s * 0.034, 0.012, 0.03],
        [s * 0.063, -0.022, 0.043],
        [s * (0.071 + 0.008 * s), -0.076, 0.042],
        [s * (0.084 + 0.012 * s), -0.128, 0.056],
      ]
      const line = (f, w) => {
        const p = curve(tail, f)
        return V(p[0] + w * 0.35, p[1] + w * (1 - 0.6 * f), p[2] + s * w * 0.55 * f)
      }
      strip(
        b,
        array(10, (i) => line(i / 9, 0.011 + (0.006 * i) / 9)),
        array(10, (i) => line(i / 9, -0.011 - (0.006 * i) / 9)),
        0.003,
        (i, j) => dye(0x1fae9b, 0x0f7f74, j > 7 ? 0.6 : 0.2 * (j % 3)),
      )
    }
  })
}

const NIGHT = 0x262032,
  COPPER = 0xd87433
function takeruHair(b) {
  undercoat(b, NIGHT, (az) => hairline(Math.abs(az))[1] - 1)
  const tuft = (from, to, lifts, w, tone = 1, o) =>
    lock(b, sweep(from, to, lifts), w, tint(NIGHT, tone), { root: 0.62, taper: 1.7, flat: 0.46, ...o })
  // Shingled layers from the nape up. Each tip leaves the head on its own,
  // and all of them drift towards the left like grass after a gust.
  for (const [row, [el, len, lift, w, count, span]] of [
    [-16, 34, 0.024, 0.034, 7, 60],
    [12, 40, 0.044, 0.046, 7, 78],
    [44, 46, 0.06, 0.053, 7, 88],
  ].entries())
    for (let i = 0; i < count; i++) {
      const u = (2 * i) / (count - 1) - 1,
        az = 180 + u * span + 5 * row,
        k = 0.5 + 0.5 * sin(i * 2.3 + row * 1.9)
      const drift = -9 - 5 * row + 9 * u
      tuft(
        [az, el + 20],
        [az + drift, el - len * (0.74 + 0.26 * k)],
        [-0.004, lift * 0.8, lift, lift * 1.05, lift * (1.65 + 0.75 * k) + 0.014],
        w * (0.88 + 0.16 * k),
        0.94 + 0.16 * k,
        { steps: row < 2 ? 2 : 3 },
      )
    }
  // The mane rises off the forehead and rolls back over the crown.
  for (const [from, to, lift, tip, w, tone] of [
    [[-52, 40], [-108, 30], 0.05, 0.104, 0.038, 1.02],
    [[-42, 50], [-130, 38], 0.058, 0.122, 0.046, 1.08],
    [[-26, 57], [-154, 40], 0.064, 0.13, 0.05, 1],
    [[-4, 60], [-178, 43], 0.068, 0.14, 0.053, 1.1],
    [[18, 58], [156, 39], 0.064, 0.126, 0.05, 1.03],
    [[38, 51], [130, 37], 0.058, 0.12, 0.046, 1.1],
    [[52, 40], [106, 29], 0.05, 0.1, 0.038, 1],
  ])
    tuft(from, to, [-0.006, lift * 0.86, lift, lift * 0.94, lift * 1.02, tip], w, tone)
  for (const [from, to, lift, tip] of [
    [[-32, 54], [-142, 40], 0.069, 0.12],
    [[-14, 59], [-164, 43], 0.078, 0.134],
    [[28, 55], [142, 39], 0.07, 0.118],
  ])
    lock(b, sweep(from, to, [-0.004, lift * 0.88, lift, lift * 0.98, lift * 1.06, tip]), 0.0145, 0x8a4326, {
      light: COPPER,
      taper: 1.9,
      shine: 0.42,
    })
  for (const s of sides) {
    // Combed back over the ears.
    tuft([s * 55, 29], [s * 114, 4], [-0.006, 0.024, 0.032, 0.04, 0.07], 0.034, 1.06)
    tuft([s * 65, 11], [s * 116, -14], [-0.006, 0.018, 0.025, 0.034, 0.058], 0.028, 0.98)
    lock(b, [on(s * 68, 16, -0.002), on(s * 72, -4, 0.012), on(s * 76, -23, 0.004)], 0.014, NIGHT)
  }
  // Fringe, thrown across from a parting over the right eye.
  for (const [i, [w, warm, points]] of [
    [0.03, 0, [[-38, 72, 0.016], [-54, 49, 0.046], [-65, 26, 0.045], [-71, 3, 0.032], [-80, -15, 0.034]]],
    [0.029, 0, [[-34, 72, 0.016], [-44, 48, 0.046], [-52, 27, 0.048], [-58, 5, 0.033], [-68, -12, 0.024]]],
    [0.0165, 1, [[-32, 70, 0.016], [-37, 47, 0.05], [-41, 29, 0.052], [-46, 9, 0.041], [-53, -6, 0.026]]],
    [0.029, 0, [[-30, 73, 0.016], [-25, 50, 0.047], [-21, 33, 0.049], [-21, 10, 0.037], [-27, -9, 0.021]]],
    [0.0275, 0, [[-28, 74, 0.016], [-13, 52, 0.05], [-1, 35, 0.053], [5, 11, 0.039], [5, -8, 0.02]]],
    [0.018, 1, [[-28, 75, 0.016], [-3, 54, 0.056], [11, 37, 0.06], [20, 13, 0.047], [25, -2, 0.026]]],
    [0.0305, 0, [[-26, 77, 0.016], [9, 57, 0.051], [28, 39, 0.055], [39, 13, 0.042], [47, -8, 0.022]]],
    [0.03, 0, [[-22, 80, 0.016], [26, 59, 0.05], [47, 38, 0.052], [59, 10, 0.039], [68, -12, 0.026]]],
    [0.0175, 1, [[-20, 81, 0.016], [36, 58, 0.055], [57, 35, 0.057], [69, 10, 0.045], [79, -11, 0.036]]],
  ].entries())
    lock(
      b,
      points.map((p) => on(...p)),
      w,
      warm ? 0x6a3526 : tint(NIGHT, 1.02 + 0.09 * (i % 2)),
      { light: warm ? COPPER : 0, steps: 4, flat: 0.5, root: 0.55, taper: 2, shine: 0.4 },
    )
}

export function hairstyle(b, t) {
  if (t.rino) rinoHair(b, t)
  else if (t.takeru) takeruHair(b)
  else {
    kaedeHair(b)
    hairTie(b)
  }
}
