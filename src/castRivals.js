import { CatmullRomCurve3 } from 'three'
import { V, PI, TAU, sin, cos, tint, clamp, mix, array, CLOTH, METAL, WOOD } from './geo.js'

const skin = 22,
  leather = 23
const grid = (n, f) => array(n, (i) => f(i / (n - 1), i))
const bell = (d, w) => Math.exp(-((d / w) ** 2))
const loop = (points) => [...points, points[0]]

// Cross sections are measured from the hip joint. The front and back depths
// differ so the back can stay straight while the chest and abdomen taper.
function jersey(b, v, lee) {
  const { top, hi, mid } = v
  const n = hi ? 64 : mid ? 30 : 14
  const rings = (y, f) => array(n, (i) => f((-TAU * i) / n, y))
  const profile = [
    [-0.078, 0.023, 0.017, 0.022],
    [-0.068, 0.076, 0.048, 0.048],
    [-0.057, 0.109, 0.067, 0.073],
    [-0.05, 0.132, 0.076, 0.079],
    [-0.041, 0.143, 0.081, 0.084],
    [-0.03, 0.151, 0.084, 0.087],
    [-0.019, 0.155, 0.088, 0.093],
    [-0.007, 0.157, 0.091, 0.096],
    [0.006, 0.158, 0.095, 0.098],
    [0.014, 0.158, 0.096, 0.101],
    [0.026, 0.158, 0.099, 0.104],
    [0.041, 0.157, 0.104, 0.105],
    [0.058, 0.155, 0.107, 0.104],
    [0.093, 0.143, 0.108, 0.099],
    [0.128, 0.137, 0.107, 0.094],
    [0.155, 0.132, 0.104, 0.09],
    [0.184, 0.129, 0.103, 0.089],
    [0.218, 0.127, 0.1, 0.09],
    [0.254, 0.128, 0.098, 0.092],
    [0.303, 0.134, 0.099, 0.097],
    [0.346, 0.144, 0.103, 0.102],
    [0.377, 0.154, 0.11, 0.105],
    [0.406, 0.161, 0.116, 0.104],
    [0.434, 0.169, 0.114, 0.102],
    [0.465, 0.178, 0.109, 0.099],
    [0.494, 0.18, 0.095, 0.09],
    [0.512, 0.165, 0.081, 0.08],
    [0.526, 0.141, 0.072, 0.072],
    [0.54, 0.102, 0.062, 0.064],
    [0.554, 0.068, 0.055, 0.055],
  ]
  function surface(a, y) {
    const x = sin(a),
      z = cos(a),
      edge = Math.abs(x),
      front = Math.max(0, z)
    let k = 1
    while (k < profile.length - 1 && y > profile[k][0]) k++
    const lo = profile[k - 1],
      high = profile[k]
    const fraction = clamp((y - lo[0]) / (high[0] - lo[0]))
    const radius = (i) => mix(lo[i], high[i], fraction)

    // Oblique stretch lines point to the armpits, smaller compression folds
    // stack above the belt. The cloth lies flatter against the sternum.
    const rib = bell(y - 0.366 - 0.063 * edge ** 2, 0.019) * front
    const chest = bell(y - 0.42, 0.057) * (bell(edge - 0.47, 0.34) - 0.4 * bell(x, 0.13))
    const pull = y - 0.258 + 0.078 * x - 0.055 * x * x
    const crease = (bell(pull, 0.011) - 0.62 * bell(pull - 0.019, 0.014)) * (0.36 + 0.58 * edge)
    const bunch = bell(y - (lee ? 0.17 : 0.109), 0.064)
    const tuck = sin(y * 124 + sin(a * 2 + 0.7) * 2.8 + z * 2) + 0.4 * cos(76 * y - 5 * x)
    const rise = clamp((y + 0.065) / 0.095)
    const ease = lee ? 0 : rise * 0.012 * clamp((0.427 - y) * 7)
    // Pull radiates from the inseam to each hip. The two slight lobes let
    // each leg disappear under a fold, even at the top of a kick.
    const tension = y + 0.054 - 0.085 * edge - 0.017 * x
    const pleat =
      (bell(tension, 0.011) - 0.75 * bell(tension + 0.013, 0.007) + 0.57 * bell(tension - 0.033, 0.008)) *
      bell(edge - 0.46, 0.397)
    const volume = bell(y + 0.029, 0.041) * bell(edge - 0.573, 0.36)
    const dart =
      ease + (0.007 * crease + 0.0056 * tuck * bunch + 0.014 * chest - 0.006 * rib) * rise + 0.005 * pleat
    const p = V(
      x * (radius(1) + dart) * (1 + 0.08 * z * z),
      y,
      -z * (radius(z > 0 ? 2 : 3) + dart + 0.009 * volume) * (1 + 0.093 * x * x),
    )
    p.shade =
      1.015 +
      0.111 * chest -
      0.211 * rib +
      0.107 * crease +
      0.061 * tuck * bunch -
      0.15 * edge ** 2 -
      0.099 * bell(y - 0.063, 0.024) -
      0.125 * (1 - rise) +
      0.09 * pleat +
      0.055 * volume -
      0.107 * bell(y - 0.514, 0.033) * front
    return p
  }
  const neckY = (a) => (lee ? 0.554 : 0.55 - 0.076 * Math.max(0, cos(a)) ** 4)
  const levels = []
  for (let [j, [y]] of profile.entries()) {
    if (lee && y < 0.026) continue
    if (!mid && j % 2 && j < profile.length - 1) continue
    if (hi && j > 0 && y > 0.09 && y < 0.46) {
      const prev = profile[j - 1][0]
      levels.push(mix(prev, y, 1 / 3), mix(prev, y, 2 / 3))
    }
    levels.push(y)
  }
  const rows = levels.map((y) =>
    rings(y, (a) => surface(a, y - clamp((y - 0.42) / 0.134) * (0.554 - neckY(a)))),
  )
  if (lee)
    for (const row of rows)
      for (const p of row) {
        const tuck = 1 - 0.36 * clamp((0.087 - p.y) / 0.061)
        p.x *= tuck
        p.z *= tuck
      }
  b.skin(rows, (i, j) => tint(top, rows[j][i].shade), CLOTH)
  for (let i = 0; i < n; i++)
    b.tri(rows[0][i], V(0, lee ? 0.026 : -0.079, 0), rows[0][(i + 1) % n], tint(top, 0.65), CLOTH)
  if (mid) {
    if (lee) for (const s of [-1, 1]) {
      // Bias-cut panels stretch from the collar into the armpits and
      // taper to the red belt. Keep all seams on the fitted surface.
      const facing = grid(hi ? 32 : 14, t => grid(hi ? 13 : 7, u => {
        const arc = 0.78 + 0.258 * sin(t * PI) - 0.431 * t ** 5
        const a = s * mix(arc, PI - arc, u)
        const p = surface(a, 0.154 + 0.382*t)
        p.x += 0.005 * sin(a)
        p.z -= 0.005 * cos(a)
        return p
      }))
      b.skin(facing, (i,j) => tint(top, 0.78 * facing[j][i].shade), CLOTH, true, false)
      for (const i of [0, -1]) b.pipe(facing.map(row => row.at(i)), 0.0034, 0x1b4c37, CLOTH, 5)
    }
    for (let s of [-1, 1]) {
      const seam = grid(hi ? 22 : 10, (t) => {
        const a = s * mix(1.1, PI - 1.1, t)
        return surface(a, 0.391 + 0.14 * sin(PI * t))
      })
      b.pipe(seam, 0.0012, tint(top, 0.77), CLOTH, 4)
    }
  }
  const edge = rows.at(-1)
  // The neckline descends onto the chest. Shape the clavicles and cast a
  // narrow contact shadow under the collar instead of capping the neck.
  const neck = [
    edge,
    ...[0.25, 0.5, 0.75, 1].map((t) =>
      rings(0.55, (a) => {
        const p = surface(a, neckY(a)).lerp(V(0.056 * sin(a), 0.554, -0.051 * cos(a)), t)
        if (!lee) p.z -= 0.005 * Math.max(0, cos(a)) * bell(t - 0.51 + 0.16 * sin(a) ** 2, 0.19)
        return p
      }),
    ),
    ...[
      [0.573, 0.048],
      [0.61, 0.046],
      [0.658, 0.056],
    ].map(([y, r]) => rings(y, (a) => V(r * sin(a), y, -r * cos(a)))),
  ]
  b.skin(neck, (i, j) => tint(v.skin, [0.61, 0.9, 1, 0.944, 0.893, 0.836, 0.757, 0.65][j]), skin)
  if (!lee) {
    b.pipe(loop(edge), 0.005, tint(top, 0.78), CLOTH, 6)
    if (hi) b.pipe(loop(rows.at(-2)), 0.0011, tint(top, 1.34), CLOTH, 4)
  }
}

function collar(b, v) {
  const n = v.hi ? 48 : v.mid ? 26 : 13
  // The turned edge sits higher at the nape, the front caves inward where
  // the head meets the fabric.
  const cut = [
    [0.502, 0.096, 0.089, 0.67],
    [0.512, 0.092, 0.084, 0.78],
    [0.526, 0.083, 0.078, 0.98],
    [0.534, 0.078, 0.075, 0.86],
    [0.548, 0.076, 0.073, 1.03],
    [0.58, 0.082, 0.075, 1.09],
    [0.599, 0.084, 0.076, 1.12],
    [0.602, 0.081, 0.073, 0.89],
    [0.597, 0.077, 0.07, 0.55],
    [0.54, 0.057, 0.057, 0.42],
  ]
  const rows = cut.map(([y, w, d]) =>
    array(n, (i) => {
      const a = (-TAU * i) / n
      const t = clamp((y - 0.51) * 11)
      const fold = 0.004 * sin(a * 3 + t * 1.7)
      return V(
        (w + fold) * sin(a),
        y - (0.008 + t * 0.012) * cos(a) + 0.005 * sin(a + 0.6),
        -(d + fold) * cos(a),
      )
    }),
  )
  b.skin(rows, (i, j) => tint(v.top, cut[j][3]), CLOTH)
  if (v.mid) {
    b.pipe(loop(rows[6]), 0.0037, tint(v.top, 0.64), CLOTH, 5)
    b.pipe(loop(rows[2]), 0.0039, tint(v.top, 0.61), CLOTH, 5)
    if (v.hi) for (let i=0; i<n; i++) b.pipe(rows.slice(2,7).map(row => row[i]), 0.0018, tint(v.top, 0.77), CLOTH, 4)
  }
}

function belt(b, v) {
  const { hi, mid } = v
  const n = hi ? 52 : mid ? 30 : 14
  const beltY = 0.116,
    red = 0xcb3334
  const cut = [
    [-0.047, -0.01, 0.6],
    [-0.045, 0.001, 0.75],
    [-0.041, 0.006, 1.04],
    [-0.03, 0.005, 1.12],
    [-0.011, 0, 0.83],
    [-0.003, 0.003, 1.04],
    [0.015, 0.002, 0.93],
    [0.028, 0.006, 1.01],
    [0.04, 0.006, 1.14],
    [0.046, 0.003, 0.92],
    [0.045, -0.014, 0.65],
  ]
  const rows = cut.map(([h, r]) =>
    array(n, (i) => {
      const a = (-TAU * i) / n
      const fold = sin(3 * a + 28 * h)
      const tuck = Math.min(1, Math.abs(sin(a)) * 1.6)
      return V(
        (0.147 + r - 0.108 * h + 0.003 * fold) * sin(a),
        beltY + h + 0.01 * sin(a) + 0.005 * tuck * fold + 0.005 * (1 - cos(a)),
        -(0.117 + r + 0.002 * fold) * cos(a) * (1 + 0.06 * sin(a) ** 2),
      )
    }),
  )
  b.skin(rows, (i, j) => tint(red, cut[j][2]), CLOTH)
  if (mid) {
    for (let i of [1, 9]) b.pipe(loop(rows[i]), 0.00165, 0x672128, CLOTH, 4)
    // Tied ends on the lower back. Keep the tails on the same drape as the
    // trousers so they follow the hips during a turn.
    for (let s of [-1, 1]) {
      const first = b.p.length
      const flap = grid(hi ? 15 : 7, (t) =>
        grid(hi ? 7 : 4, (u) => {
          const w = u - 0.5
          const curl = 0.024 * sin(PI * t)
          return V(
            0.013 + s * (0.085 * t + curl) + w * (0.034 + 0.02 * t),
            0.132 - t * (0.184 + 0.042 * s) + 0.033 * sin(PI * t) + 0.036 * s * w,
            0.133 + 0.042 * t + 0.01 * sin(PI * u + 3 * t) + 0.007 * s + curl,
          )
        }),
      )
      b.skin(flap, (i, j) => tint(red, 0.78 + 0.2 * sin((PI * i) / flap[j].length)), CLOTH, true, false)
      ;(b.swingTails ??= []).push({ first, end: b.p.length, s })
    }
    b.place(0.012, 0.125, 0.132, [0, 0, -0.36], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-0.036, 0.019],
          [-0.03, 0.03],
          [-0.021, 0.036],
          [0.006, 0.031],
          [0.015, 0.029],
          [0.027, 0.034],
          [0.033, 0.03],
        ],
        (i, j) => tint(red, [0.72, 1.08, 1.11, 0.9, 0.8, 1.14, 0.72][j]),
        CLOTH,
        18,
        (p, a, j) => {
          p.y += 0.005 * sin(a * 2 + 0.6 * j)
          p.z += 0.002 * cos(a + j * 1.1)
        },
      )
    })
  }
  b.place(0, beltY, -0.136, [0, 0, 0.065], () => {
    const plate = (x, y, d = 0) => V(x, y, x * x * 2.15 - d)
    const outline = (w, h, d) => {
      const points = []
      for (let [sx, sy, phase] of [
        [1, -1, 0],
        [1, 1, 1],
        [-1, 1, 2],
        [-1, -1, 3],
      ]) {
        points.push(
          ...grid(hi ? 5 : 3, (t) => {
            const a = ((phase - 1 + t) * PI) / 2
            return plate((w - 0.007) * sx + 0.007 * cos(a), (h - 0.007) * sy + 0.007 * sin(a), d)
          }),
        )
        for (let i = 1; i < 8; i++) {
          const t = 1 - (2 * i) / 8
          points.push(
            phase % 2 ? plate(t * (w - 0.007) * sx, h * sy, d) : plate(w * sx, t * (h - 0.007) * sy, d),
          )
        }
      }
      return points
    }
    const edge = [outline(0.084, 0.036, -0.013), outline(0.084, 0.036, 0), outline(0.081, 0.033, 0.0025)]
    b.skin(edge, (i, j) => [0x393840, 0x999faa][j], METAL, false)
    const points = grid(hi ? 11 : 5, (t) =>
      grid(hi ? 22 : 9, (u) => {
        const y = (t - 0.5) * 0.066
        const inset = 0.007 - Math.sqrt(Math.max(0, 0.007 ** 2 - Math.max(0, Math.abs(y) - 0.026) ** 2))
        return plate((1 - 2 * u) * (0.081 - inset), y, 0.0025)
      }),
    )
    b.skin(
      points,
      (i, j) => tint(0xb9bdc6, 0.76 + (0.25 * j) / (points.length - 1) + 0.08 * sin(i * 0.51)),
      METAL,
      true,
      false,
    )
    if (!mid) return
    b.pipe(loop(edge[1]), 0.0031, 0x33323a, METAL, 5)
    for (let s of [-1, 1])
      for (let y of [-0.021, 0, 0.021]) {
        const p = plate(s * 0.069, y, 0.0045)
        b.ball(...p, 0.0043, 0.0043, 0.0021, 0x4b4d58, METAL, 8)
        if (hi) b.ball(p.x, p.y + 0.0007, p.z - 0.0014, 0.003, 0.003, 0.0016, 0xcacdd0, METAL, 7)
      }
    // Konoha spiral, cut into the same curved steel as the rivets.
    const ink = 0x252731
    const stroke = (pts) => {
      const curve = new CatmullRomCurve3(pts.map(([x, y]) => plate(x / 1000, y / 1000, 0.004)))
      b.pipe(curve.getPoints(pts.length * 3), 0.0034, ink, METAL, 6)
    }
    stroke([
      [-4, -1],
      [0, 5],
      [6, 2],
      [5, -5],
      [-3, -7],
      [-10, -2],
      [-10, 7],
      [-3, 13],
      [9, 12],
      [15, 5],
      [15, -4],
      [8, -13],
      [-4, -16],
    ])
    stroke([
      [10, 11],
      [21, -2],
      [28, -15],
      [13, -16],
      [-4, -16],
    ])
    stroke([
      [-8, 10],
      [-18, 14],
      [-24, 22],
    ])
  })
}

// A ribbon described by the actual two selvedges. The supporting curves
// change width and twist independently over the shoulder and around the hip.
function ribbon(b, v, rails, c, folds = 0) {
  const edges = [0, 3].map((i) => new CatmullRomCurve3(rails.map((r) => V(...r.slice(i, i + 3)))))
  const n = v.hi ? 4 : v.mid ? 2 : 1,
    m = folds ? (v.hi ? 25 : v.mid ? 15 : 7) : v.hi ? 9 : 5
  const gridRows = grid(1 + n * (rails.length - 1), (t) => {
    const [a, d] = edges.map((curve) => curve.getPoint(t))
    const across = d.clone().sub(a)
    const normal = across
      .clone()
      .cross(edges[0].getTangent(t).add(edges[1].getTangent(t)))
      .normalize()
    return grid(m, (u) => {
      const s = sin(PI * u)
      const phase = TAU * (u * (1.9 + 0.4 * sin(11 * t)) + 0.148 * sin(12 * t - 3 * u) + 0.138 * t)
      const waves =
        0.49 * cos(phase) + 0.26 * cos(1.58 * phase - 2 * t) - 0.65 * Math.max(0, -cos(phase)) ** 4
      const lift = folds
        ? folds * (0.4 * s + waves * (0.47 + 0.25 * cos(8 * t)) + 0.14 * cos(TAU * u))
        : 0.006 * s
      const p = a.clone().lerp(d, u).addScaledVector(normal, lift)
      p.shade = folds ? 0.97 + 0.245 * waves + 0.038 * s : 0.87 + 0.116 * s
      return p
    })
  })
  const mat = folds ? CLOTH : leather
  b.skin(gridRows, (i, j) => tint(c, gridRows[j][i].shade), mat, true, false)
  if (v.mid)
    for (const edge of [0, m - 1]) {
      const line = gridRows.map((row) => row[edge])
      b.pipe(line, folds ? 0.0043 : 0.004, tint(c, folds ? 0.62 : 0.49), mat, 5)
      if (folds) {
        const stripe = gridRows.map(r => r[edge ? m-3 : 2])
        b.pipe(stripe, folds * 0.195, 0xb69983, CLOTH, 4)
      }
      if (v.hi && !folds) {
        const stitch = gridRows.map((r) => r[edge ? m - 2 : 1])
        for (let j = 1; j < stitch.length; j++) {
          const a = stitch[j - 1],
            d = stitch[j]
          b.pipe([a, a.clone().lerp(d, 0.64)], 0.00094, 0xb28b6b, CLOTH, 4)
        }
      }
    }
}

function harness(b, v) {
  const hide = 0x904933
  ribbon(
    b,
    v,
    [
      [-0.124, 0.275, 0.222, -0.011, 0.286, 0.205],
      [-0.181, 0.36, 0.156, -0.072, 0.365, 0.134],
      [-0.188, 0.495, 0.077, -0.067, 0.508, 0.089],
      [-0.184, 0.539, 0.011, -0.064, 0.562, 0.012],
      [-0.171, 0.519, -0.071, -0.061, 0.533, -0.088],
      [-0.138, 0.423, -0.104, -0.017, 0.458, -0.128],
      [-0.081, 0.317, -0.122, 0.035, 0.348, -0.125],
      [-0.012, 0.192, -0.133, 0.093, 0.236, -0.112],
      [0.062, 0.074, -0.127, 0.146, 0.154, -0.082],
      [0.127, 0.012, -0.103, 0.18, 0.129, -0.027],
      [0.196, -0.022, -0.038, 0.181, 0.099, 0.039],
      [0.218, -0.036, 0.081, 0.174, 0.109, 0.115],
      [0.234, 0.004, 0.196, 0.163, 0.121, 0.215],
    ],
    hide,
  )
  ribbon(
    b,
    v,
    [
      [0.083, 0.454, -0.108, 0.074, 0.486, -0.109],
      [0.026, 0.416, -0.126, 0.016, 0.444, -0.127],
      [-0.028, 0.39, -0.131, -0.043, 0.413, -0.132],
    ],
    0x704734,
  )
  // Three buckled ties, one over the sternum, two at the side of the hip.
  if (v.mid)
    for (const [x, y, z, angle, roll] of [
      [-0.046, 0.395, -0.131, 0.163, 0.46],
      [0.083, 0.138, -0.124, -0.32, 0.59],
      [0.137, 0.067, -0.102, -0.64, 0.68],
    ]) {
      b.place(x, y, z, [0, angle, roll], () => {
        const tie = grid(5, (t) =>
          grid(8, (u) => V(0.135 * (0.5 - u), 0.024 * (t - 0.5), 0.003 - 0.012 * sin(PI * u))),
        )
        b.skin(tie, 0x684135, leather, true, false)
        const frame = grid(25, (t) => {
          const a = t * TAU
          const rect = (r) => Math.sign(r) * Math.abs(r) ** 0.4
          return V(0.023 * rect(cos(a)), 0.026 * rect(sin(a)), -0.01)
        })
        b.pipe(frame, 0.0056, 0x343038, METAL, 5)
        b.pipe(
          frame.map((p) => V(p.x, p.y + 0.0008, -0.013)),
          0.0036,
          0xeed6aa,
          METAL,
          6,
        )
        b.pipe([V(-0.02, 0, -0.015), V(-0.004, -0.002, -0.016), V(0.005, 0, -0.013)], 0.0024, 0xa5a39a, METAL)
        for (let s of [-1, 1]) b.ball(s * 0.034, 0, -0.007, 0.0035, 0.0035, 0.002, 0xb6aea7, METAL, 8)
      })
    }
  ribbon(
    b,
    v,
    [
      [-0.061, 0.212, 0.11, 0.104, 0.127, 0.125],
      [-0.048, 0.264, 0.112, 0.153, 0.258, 0.112],
      [0.044, 0.445, 0.116, 0.155, 0.391, 0.092],
      [0.062, 0.553, 0.071, 0.165, 0.495, 0.083],
      [0.058, 0.574, 0.013, 0.17, 0.546, 0.011],
      [0.048, 0.55, -0.081, 0.163, 0.502, -0.084],
      [0.012, 0.476, -0.141, 0.121, 0.399, -0.123],
      [-0.024, 0.373, -0.16, 0.094, 0.274, -0.148],
      [-0.07, 0.271, -0.154, 0.031, 0.141, -0.156],
      [-0.116, 0.217, -0.118, -0.041, 0.053, -0.144],
      [-0.167, 0.176, -0.044, -0.146, 0.004, -0.107],
      [-0.18, 0.173, 0.028, -0.208, -0.004, 0.003],
      [-0.142, 0.208, 0.093, -0.17, 0.025, 0.101],
      [-0.062, 0.282, 0.14, -0.041, 0.093, 0.142],
      [0.029, 0.31, 0.141, 0.091, 0.154, 0.134],
    ],
    0xeee9e4,
    0.018,
  )
  const first = b.p.length
  ribbon(
    b,
    v,
    [
      [0.037, 0.194, -0.142, 0.088, 0.136, -0.131],
      [-0.004, 0.065, -0.14, 0.06, 0.01, -0.145],
      [-0.056, -0.044, -0.152, 0.014, -0.092, -0.166],
      [-0.126, -0.148, -0.177, -0.07, -0.196, -0.201],
      [-0.232, -0.232, -0.155, -0.146, -0.266, -0.216],
      [-0.286, -0.307, -0.135, -0.215, -0.357, -0.192],
    ],
    0xe3ddd9,
    0.011,
  )
  if (v.mid) (b.swingTails ??= []).push({ first, end: b.p.length, s: -1 })
  ribbon(
    b,
    v,
    [
      [-0.103, 0.116, 0.105, -0.178, 0.037, 0.08],
      [-0.194, 0.063, 0.163, -0.228, 0.007, 0.107],
      [-0.297, 0.037, 0.22, -0.312, -0.041, 0.174],
      [-0.4, 0.031, 0.305, -0.428, -0.04, 0.261],
      [-0.453, 0.074, 0.354, -0.497, 0.019, 0.304],
      [-0.529, 0.085, 0.413, -0.608, 0.038, 0.36],
    ],
    0xdedbd8,
    0.012,
  )
}

export function rivalOutfit(b, v) {
  const lee = v.character === 'lee'
  jersey(b, v, lee)
  if (lee) {
    collar(b, v)
    belt(b, v)
  } else harness(b, v)
}

// Elevation and radius of the two lobes, down to the lip for the stopper.
// All the inscriptions are stamped back onto this same surface.
const vesselProfile = [
  [-0.443, 0.071],
  [-0.441, 0.086],
  [-0.433, 0.108],
  [-0.42, 0.139],
  [-0.394, 0.174],
  [-0.351, 0.211],
  [-0.304, 0.239],
  [-0.242, 0.255],
  [-0.2, 0.258],
  [-0.156, 0.254],
  [-0.121, 0.246],
  [-0.08, 0.228],
  [-0.04, 0.204],
  [0, 0.171],
  [0.025, 0.142],
  [0.047, 0.135],
  [0.067, 0.148],
  [0.089, 0.17],
  [0.125, 0.194],
  [0.167, 0.21],
  [0.206, 0.214],
  [0.246, 0.21],
  [0.281, 0.201],
  [0.316, 0.185],
  [0.349, 0.16],
  [0.378, 0.127],
  [0.398, 0.094],
  [0.401, 0.07],
  [0.404, 0.068],
  [0.409, 0.079],
  [0.417, 0.081],
  [0.435, 0.078],
  [0.441, 0.069],
  [0.443, 0.036],
]
function clay(a, y, lift = 0) {
  let j = 1
  while (j < vesselProfile.length - 1 && y > vesselProfile[j][0]) j++
  const [lo, r0] = vesselProfile[j - 1],
    [hi, r1] = vesselProfile[j]
  const radius =
    mix(r0, r1, clamp((y - lo) / (hi - lo))) +
    0.0016 * sin(5 * a + 11 * y) +
    0.001 * cos(9 * a - 14 * y) +
    lift
  return V(radius * sin(a), y, radius * cos(a))
}
function seals(b, v) {
  for (const [center, r, size] of [
    [-0.155, 0.254, 0.014],
    [0.212, 0.214, 0.012],
  ]) {
    for (let i = 0; i < 4; i++) {
      const origin = 0.28 + (i * PI) / 2
      const angle = -(i === 0 ? 0.34 : i === 2 ? 0.64 : 0.21)
      const point = (x, y) =>
        clay(
          origin + (size * (x * cos(angle) - y * sin(angle))) / r,
          center + size * (x * sin(angle) + y * cos(angle)),
          v.hi ? 0.0035 : v.mid ? 0.0045 : 0.009,
        )
      // Interlocking angular seals, not free-standing raised letters.
      const mark = (x, y, w, h) => {
        const patch = grid(Math.max(2, Math.ceil(h / 1.6) + 1), (t) =>
          grid(Math.max(2, Math.ceil(w / 1.6) + 1), (u) => point(x + w * u, y + h * t)),
        )
        b.skin(patch, 0x231e21, leather, true, false)
      }
      for (let s of [-1, 1]) {
        mark(-9, 3.8 * s - 0.6, 18, 1.2)
        mark(8.4 * s - 0.6, -3.2, 1.2, 6.4)
      }
      if (v.mid)
        for (let k = 0; k < 8; k++) {
          mark(-7.12 + k * 1.88, -2.3, 1.08, 4.6)
          if (k < 7) mark(-6.04 + k * 1.88, k % 2 ? -2.3 : 1.22, 0.8, 1.08)
        }
    }
  }
}

function fissures(b) {
  const lines = [
    [
      [-1.42, 0.077],
      [-1.27, 0.114],
      [-1.37, 0.169],
      [-1.28, 0.195],
      [-1.27, 0.209],
      [-1.12, 0.261],
      [-1.08, 0.32],
      [-0.74, 0.369],
      [-0.71, 0.395],
    ],
    [
      [-1.28, 0.195],
      [-1.09, 0.216],
      [-0.94, 0.211],
      [-0.74, 0.224],
    ],
    [
      [0.24, 0.095],
      [0.18, 0.118],
      [0.21, 0.133],
      [0.05, 0.167],
      [-0.055, 0.203],
    ],
    [
      [2.34, 0.131],
      [2.178, 0.154],
      [2.01, 0.157],
      [1.895, 0.177],
      [1.724, 0.189],
      [1.55, 0.234],
    ],
    [
      [2.01, 0.157],
      [1.899, 0.141],
      [1.71, 0.117],
    ],
    [
      [-1.076, -0.397],
      [-0.921, -0.339],
      [-0.794, -0.283],
      [-0.786, -0.243],
      [-0.721, -0.225],
      [-0.594, -0.216],
      [-0.375, -0.161],
      [-0.364, -0.128],
      [-0.226, -0.107],
    ],
    [
      [-0.786, -0.243],
      [-0.555, -0.254],
      [-0.419, -0.276],
      [-0.359, -0.269],
      [-0.167, -0.296],
      [0.08, -0.301],
      [0.256, -0.338],
      [0.787, -0.36],
      [0.809, -0.376],
      [1.224, -0.403],
    ],
    [
      [-0.555, -0.254],
      [-0.604, -0.292],
      [-0.589, -0.309],
      [-0.624, -0.345],
    ],
    [
      [1.87, -0.178],
      [2.028, -0.21],
      [2.219, -0.216],
      [2.28, -0.259],
      [2.581, -0.29],
      [2.72, -0.343],
      [2.962, -0.352],
    ],
    [
      [2.28, -0.259],
      [2.225, -0.309],
      [2.268, -0.333],
    ],
    [
      [3.197, 0.393],
      [3.07, 0.367],
      [3.012, 0.361],
      [2.969, 0.318],
      [2.713, 0.316],
      [2.655, 0.303],
    ],
  ]
  for (const coords of lines) {
    const points = []
    for (let j = 1; j < coords.length; j++) {
      const [a, y] = coords[j - 1],
        [c, h] = coords[j]
      for (let k = 0; k < 5; k++) points.push(clay(mix(a, c, k / 5), mix(y, h, k / 5), 0.0007))
    }
    const radii = grid(points.length, (t) => 0.0003 + 0.0017 * sin(PI * t) ** 0.4)
    b.pipe(points, radii, 0x614738, leather, 4)
  }
}

function gourd(b, v) {
  const n = v.hi ? 56 : v.mid ? 32 : 16
  const body = vesselProfile.map(([y]) => array(n, (i) => clay((i * TAU) / n, y)))
  b.skin(
    body,
    (i, j) => {
      const y = vesselProfile[j][0],
        a = (TAU * i) / n
      const light =
        0.993 +
        0.014 * cos(a * 8 + y * 12) +
        0.02 * sin(y * 13 + a * 3) -
        0.125 * bell(y - 0.039, 0.083) -
        0.12 * bell(y + 0.434, 0.039)
      return tint(0xd7b688, light)
    },
    leather,
  )
  for (const row of [body[0], body.at(-1)]) {
    for (let i = 0; i < n; i++) b.tri(row[i], row[(i + 1) % n], V(0, row[i].y, 0), 0xb59570, leather)
  }
  b.lathe(
    0,
    0,
    0,
    [
      [0.438, 0.029],
      [0.449, 0.031],
      [0.471, 0.034],
      [0.474, 0.032],
    ],
    (i, j) => tint(0x754836, 0.76 + j * 0.106 + 0.089 * cos(i * 27)),
    WOOD,
    v.mid ? 22 : 9,
  )
  if (v.hi) {
    b.pipe(loop(body[1]), 0.0018, 0x9a7851, leather, 4)
    for (let i = 0; i < 8; i++) {
      const x = 0.023 * sin(i * 8),
        z = 0.021 * cos(i * 10)
      b.pipe([V(x, 0.474, z), V(x + 0.002, 0.474, z + 0.002)], 0.0017, 0x482d21, WOOD, 5)
    }
    fissures(b)
  }
  seals(b, v)
  // Vary the tension of the cloth wrapped around the waist of the jar.
  const fabric = grid(v.hi ? 22 : v.mid ? 11 : 6, (t) =>
    array(n, (i) => {
      const a = (TAU * i) / n
      const y = mix(-0.027, 0.107, t) + 0.008 * sin(a * 2 + 2 * t)
      const phase = t * 3.47 + 0.287 * sin(a * 2 + t * 4) + 0.155 * cos(4 * a + t)
      const fold = sin(TAU * phase)
      const p = clay(a, y, 0.01 + 0.009 * fold + 0.016 * sin(PI * t))
      p.shade = 0.96 + 0.171 * fold - 0.22 * Math.max(0, -fold) ** 2
      return p
    }),
  )
  b.skin(fabric, (i, j) => tint(0x9d3542, fabric[j][i].shade), CLOTH)
  for (let row of [fabric[0], fabric.at(-1)]) b.pipe(loop(row), 0.0037, 0x612534, CLOTH, 5)
}

export function sandVessel(b, v) {
  const first = b.p.length
  b.place(0.005, 0.317, 0.348, [0.06, 0, 0.718], () => gourd(b, v), 1.087)
  // These vertices belong to the chest, even below the animated skirt line.
  b.gourd = { first, end: b.p.length }
}
