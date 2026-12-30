import { V, array, tint, mix, clamp, sin, cos, TAU, PI, METAL, GOLD, CLOTH, LIGHT } from './geo.js'

// Plain arms carried by the guards, the masters and the festival dancers.
// Each one is built along +Y with the palm at the origin. Edges lie on X.
const hide = 23,
  shine = 0xf3f7fb,
  iron = 0x3a3d47,
  brass = 0xc8964f,
  crimson = 0xb3302c
const sides = [-1, 1]
const strip = (n, fn) => array(n + 1, (i) => fn(i / n, i))

// Smooth along the blade, creased wherever two ground faces meet.
function facets(b, rows, color, m = METAL) {
  const n = rows[0].length
  for (let i = 0; i < n; i++)
    b.skin(
      rows.map((r) => [r[i], r[(i + 1) % n]]),
      (k, j) => color(i, j, k),
      m,
      true,
      false,
    )
}
// Flat tape wound around a round grip. A plain turn hides each loose end.
function winding(b, y0, y1, turns, radius, c, steps = 13, m = CLOTH) {
  const pitch = (y1 - y0) / turns,
    h = pitch * 0.55
  const profile = [
    [-h, 0.0002],
    [-h * 0.7, 0.0026],
    [h * 0.7, 0.0026],
    [h, 0.0002],
  ]
  const shade = (j) => tint(c, [0.56, 0.96, 1.08, 0.6][j])
  b.skin(
    strip(turns * steps, (t) => {
      const a = t * turns * TAU,
        y = mix(y0 + h, y1 - h, t)
      return profile.map(([d, r]) => V((radius + r) * sin(a), y + d, (radius + r) * cos(a)))
    }),
    shade,
    m,
    true,
    false,
  )
  for (const y of [y0 + h, y1 - h])
    b.lathe(
      0,
      y,
      0,
      profile.map(([d, r]) => [d, radius + r * 1.35]),
      (i, j) => shade(j),
      m,
      steps,
    )
}
// Fine cord laid in closed turns.
function whipping(b, y0, y1, turns, radius, c) {
  b.lathe(
    0,
    0,
    0,
    strip(turns * 2, (t, i) => [mix(y0, y1, t), radius + (i % 2 ? 0.0034 : 0)]),
    (i, j) => tint(c, j % 2 ? 1.1 : 0.58),
    CLOTH,
    14,
  )
}
// Rows of height, radius and tint, for the arms seen from across a street.
function turned(b, rows, c, m, n) {
  b.lathe(
    0,
    0,
    0,
    rows.map(([y, r]) => [y, r]),
    (i, j) => tint(c, rows[j][2] ?? 1),
    m,
    n,
  )
}
function band(b, y, rx, h, c, m = METAL, rz = rx, n = 14) {
  b.lathe(
    0,
    y,
    0,
    [
      [-h / 2, rx * 0.86, rz * 0.86],
      [-h * 0.36, rx, rz],
      [h * 0.36, rx, rz],
      [h / 2, rx * 0.86, rz * 0.86],
    ],
    (i, j) => tint(c, [0.6, 1.14, 1, 0.66][j]),
    m,
    n,
  )
}

// Forged in one piece: ring, tang and hollow-ground leaf. Only the edges are
// polished, the flats keep the dark scale of the fire.
export function kunai(b) {
  b.ring(0, -0.1105, 0, 0.0255, 0.0255, 0.0068, iron, METAL, 22, 7)
  b.lathe(
    0,
    0,
    0,
    [
      [-0.088, 0.008],
      [-0.082, 0.0145],
      [-0.076, 0.0135],
      [0.076, 0.0135],
      [0.084, 0.016],
      [0.092, 0.012, 0.0105],
    ],
    (i, j) => tint(iron, [0.7, 1.3, 0.8, 0.8, 1.35, 1][j]),
    METAL,
    16,
  )
  winding(b, -0.077, 0.077, 10, 0.0146, 0xcdb791)
  whipping(b, -0.079, -0.066, 3, 0.0178, 0x7d2c2c)
  whipping(b, 0.066, 0.079, 3, 0.0178, 0x7d2c2c)
  const outline = [
    [0.086, 0.0125, 0.0105],
    [0.098, 0.0165, 0.0112],
    [0.111, 0.029, 0.0122],
    [0.123, 0.0415, 0.0125],
    [0.132, 0.0432, 0.0123],
    [0.146, 0.0405, 0.0117],
    [0.166, 0.0352, 0.0106],
    [0.192, 0.0276, 0.0088],
    [0.222, 0.0186, 0.0064],
    [0.252, 0.0103, 0.004],
    [0.28, 0.0036, 0.0016],
    [0.298, 0.0002, 0.0001],
  ]
  const across = [
    [-1, 0],
    [-0.83, 0.2],
    [-0.36, 0.5],
    [0, 1],
    [0.36, 0.5],
    [0.83, 0.2],
  ]
  facets(
    b,
    outline.map(([y, w, d]) => [
      ...across.map(([x, z]) => V(x * w, y, z * d)),
      ...across.map(([x, z]) => V(-x * w, y, -z * d)),
    ]),
    (i, j) => tint([shine, 0x73839a, 0x55627a, 0x4c586e, 0x67768e, shine][i % 6], j < 2 ? 0.7 : 1),
  )
}

// Pear-shaped loop drawn up to a point where both arms meet.
function frame(b, near) {
  const arc = near ? 22 : 11,
    turn = near ? 22 : 12
  const loop = (t, s) =>
    V(s * 0.124 * sin(PI * t) * (1 - 0.3 * t ** 3), 0.752 + 0.112 * (1 - cos(PI * t)) + 0.02 * t ** 6, 0)
  for (const s of sides) {
    b.pipe(
      strip(arc, (t) => loop(t, s)),
      strip(arc, (t) => 0.0105 - 0.0028 * t),
      brass,
      GOLD,
      near ? 9 : 5,
    )
    // Every ring threads the loop and lies back against its neighbour.
    for (let i = 0; i < 3; i++) {
      const t = 0.33 + 0.15 * i,
        r = 0.04 - 0.002 * i,
        p = loop(t, s)
      const run = loop(t + 0.01, s)
        .sub(p)
        .normalize()
      const facing = run
        .multiplyScalar(0.5)
        .add(V(0, 0, 0.75 + 0.16 * i))
        .normalize()
      const out = V(s * 0.9, -0.5, 0)
      out.addScaledVector(facing, -out.dot(facing)).normalize()
      const across = facing.clone().cross(out)
      const middle = p.addScaledVector(out, r - 0.0125)
      b.pipe(
        strip(turn, (u) =>
          middle
            .clone()
            .addScaledVector(out, r * cos(u * TAU))
            .addScaledVector(across, r * sin(u * TAU)),
        ),
        0.0048,
        i === 1 ? 0xe9c77c : 0xb9853c,
        GOLD,
        near ? 7 : 4,
      )
    }
  }
}

// Pilgrim's staff. Six loose rings ride on an open brass flame and chime.
export function ringStaff(b, near = true) {
  const shaft = 0x5e2d25,
    grip = 0x2f4a4c
  if (!near) {
    frame(b, near)
    b.pipe([V(0, -0.79, 0), V(0, 0.73, 0)], [0.0195, 0.0175], shaft, hide, 6)
    turned(b, [[-0.847, 0.003], [-0.79, 0.021], [-0.737, 0.027], [-0.724, 0.019, 0.8]], brass, GOLD, 6)
    turned(b, [[-0.19, 0.0225, 0.8], [0.19, 0.0225]], grip, hide, 6)
    for (const [low, high] of [[-0.203, -0.189], [0.189, 0.203], [0.433, 0.477]])
      turned(b, [[low, 0.0242, 0.8], [high, 0.0242, 1.1]], brass, GOLD, 6)
    const socket = [[0.62, 0.0185, 0.7], [0.645, 0.025, 1.1], [0.694, 0.0215, 0.9], [0.72, 0.037, 1.2], [0.77, 0.0125]]
    turned(b, socket, brass, GOLD, 9)
    const finial = [
      [0.75, 0.0085, 0.8],
      [0.838, 0.0075, 0.8],
      [0.862, 0.019, 1.15],
      [0.886, 0.0075, 0.8],
      [0.955, 0.008, 0.9],
      [0.977, 0.0215, 1.2],
      [0.988, 0.0095, 0.7],
      [1.013, 0.019, 1.1],
      [1.0637, 0.0006, 1.2],
    ]
    turned(b, finial, brass, GOLD, 7)
    return
  }
  b.pipe(
    strip(8, (t) => V(0, mix(-0.79, 0.73, t), 0)),
    strip(8, (t) => 0.0195 - 0.002 * t),
    (i) => tint(shaft, 0.92 + 0.12 * sin(i * 2.3)),
    hide,
    14,
  )
  b.lathe(
    0,
    0,
    0,
    [
      [-0.847, 0.003],
      [-0.835, 0.012],
      [-0.79, 0.021],
      [-0.752, 0.0235],
      [-0.744, 0.027],
      [-0.73, 0.027],
      [-0.724, 0.019],
    ],
    (i, j) => tint(brass, j === 3 ? 0.7 : 1.05),
    GOLD,
    14,
  )
  winding(b, -0.19, 0.19, 13, 0.0196, grip, 13, hide)
  for (const y of [-0.196, 0.196, 0.44, 0.47]) band(b, y, 0.0242, 0.013, brass, GOLD)
  // Lotus socket with a waisted neck below the frame.
  b.lathe(
    0,
    0,
    0,
    [
      [0.62, 0.0185],
      [0.628, 0.025],
      [0.645, 0.025],
      [0.652, 0.02],
      [0.694, 0.0215],
      [0.712, 0.036],
      [0.726, 0.037],
      [0.738, 0.018],
      [0.77, 0.0125],
    ],
    (i, j) => tint(brass, [0.7, 1.2, 1.1, 0.75, 0.9, 1.25, 1.2, 0.7, 1][j]),
    GOLD,
    24,
    (p, a, j) => {
      if (j !== 5 && j !== 6) return
      const k = 0.94 + 0.12 * Math.abs(cos(a * 3))
      p.x *= k
      p.z *= k
    },
  )
  frame(b, near)
  // Slender finial: disc, bulb and spire on a common stem.
  b.lathe(
    0,
    0,
    0,
    [
      [0.75, 0.0085],
      [0.838, 0.0075],
      [0.85, 0.0155],
      [0.862, 0.019],
      [0.874, 0.0155],
      [0.886, 0.0075],
      [0.955, 0.008],
      [0.97, 0.0205],
      [0.98, 0.0215],
      [0.988, 0.0095],
      [1.0, 0.0175],
      [1.013, 0.019],
      [1.03, 0.0115],
      [1.046, 0.005],
      [1.0637, 0.0006],
    ],
    (i, j) => tint(brass, [0.8, 0.8, 1, 1.15, 1, 0.8, 0.9, 1.25, 1.15, 0.7, 1.05, 1.1, 1.05, 1, 1.2][j]),
    GOLD,
    16,
  )
}

// Guard spear: broad socketed head, lashed neck, horsehair and a butt spike.
export function spear(b, near = true) {
  const wood = 0x5f3a28,
    steel = 0x586470,
    grip = 0x8c3a30
  if (!near) {
    b.pipe([V(0, -0.77, 0), V(0, 0.84, 0)], [0.0185, 0.0175], wood, hide, 5)
    const leaf = [[0.925, 0.0125, 0.0115], [0.962, 0.0475, 0.0105], [1.11, 0.0335, 0.0078], [1.247, 0.0002, 0.0001]]
    facets(
      b,
      leaf.map(([y, w, d]) => [V(-w, y, 0), V(0, y, d), V(w, y, 0), V(0, y, -d)]),
      (i) => (i % 2 ? 0x8b9aaa : 0xb4c1ce),
    )
    turned(b, [[0.792, 0.022, 0.8], [0.814, 0.0265, 1.25], [0.932, 0.0135, 1.1]], steel, METAL, 5)
    turned(b, [[0.735, 0.025, 0.8], [0.798, 0.024, 1.1]], 0x9a7a4c, CLOTH, 5)
    const tassel = [[0.522, 0.048], [0.61, 0.055], [0.69, 0.041], [0.742, 0.02]]
    b.lathe(
      0,
      0,
      0,
      tassel,
      (i, j) => tint(i % 2 ? 0xcc3730 : 0x9c2422, [0.7, 0.95, 1.1, 0.9][j]),
      CLOTH,
      8,
      (p, a, j, i) => {
        if (!j) p.y += i % 2 ? 0.028 : -0.024
      },
    )
    for (const y of [-0.17, 0.17]) turned(b, [[y - 0.06, 0.0225, 0.8], [y + 0.06, 0.0225]], grip, hide, 5)
    turned(b, [[-0.847, 0.0006, 1.2], [-0.758, 0.0225], [-0.735, 0.0215, 0.8]], steel, METAL, 5)
    return
  }
  b.pipe([V(0, -0.77, 0), V(0, 0.1, 0), V(0, 0.84, 0)], [0.0185, 0.0195, 0.0175], wood, hide, 9)
  // The faces are hollowed on each side of the ridge.
  const outline = [
    [0.925, 0.0125, 0.0115],
    [0.94, 0.031, 0.0112],
    [0.962, 0.0475, 0.0105],
    [1.03, 0.0425, 0.0095],
    [1.11, 0.0335, 0.0078],
    [1.185, 0.0205, 0.0052],
    [1.247, 0.0002, 0.0001],
  ]
  const across = [
    [-1, 0],
    [-0.76, 0.26],
    [-0.2, 0.48],
    [0, 1],
    [0.2, 0.48],
    [0.76, 0.26],
  ]
  facets(
    b,
    outline.map(([y, w, d]) => [
      ...across.map(([x, z]) => V(x * w, y, z * d)),
      ...across.map(([x, z]) => V(-x * w, y, -z * d)),
    ]),
    (i) => [shine, 0x7d8c9c, 0xb4c1ce, 0x68778a, 0x8b9aaa, shine][i % 6],
  )
  b.lathe(
    0,
    0,
    0,
    [
      [0.792, 0.02],
      [0.798, 0.0265],
      [0.814, 0.0265],
      [0.82, 0.0215],
      [0.9, 0.0165],
      [0.932, 0.0135],
    ],
    (i, j) => tint(steel, [0.7, 1.35, 1.2, 0.8, 1, 1.15][j]),
    METAL,
    10,
  )
  b.pipe([V(0, 0.862, -0.024), V(0, 0.862, 0.024)], 0.0045, brass, GOLD, 5)
  // Tarred lashing, then crimson horsehair combed back along the shaft.
  b.lathe(
    0,
    0.742,
    0,
    [
      [-0.012, 0.02],
      [-0.002, 0.027],
      [0.01, 0.0215],
      [0.022, 0.027],
      [0.034, 0.0215],
      [0.046, 0.026],
      [0.056, 0.02],
    ],
    (i, j) => (j % 2 ? 0xd6b06c : 0x5b4129),
    CLOTH,
    9,
  )
  b.lathe(
    0,
    0,
    0,
    [
      [0.525, 0.03],
      [0.59, 0.053],
      [0.67, 0.0505],
      [0.722, 0.032],
      [0.738, 0.021],
    ],
    (i, j) => tint(i % 2 ? 0xb02a26 : 0x8f1e20, [0.62, 0.9, 1.05, 1.1, 0.9][j]),
    CLOTH,
    10,
    (p, a, j) => {
      if (!j) p.y += 0.022 * sin(a * 5 + 0.6)
    },
  )
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4,
      l = 0.225 + 0.035 * sin(i * 1.7),
      r = 0.056 + 0.008 * sin(i * 2.9)
    const at = (t, w) => {
      const k = mix(0.021, r, sin(PI * Math.min(0.5, t * 0.85))) - 0.024 * Math.max(0, t - 0.6)
      return V(k * sin(a + w), 0.742 - l * t, k * cos(a + w))
    }
    b.skin(
      [0, 0.34, 0.7, 1].map((t, j) => {
        const w = [0.24, 0.3, 0.2, 0.03][j]
        const crest = at(t, 0)
        crest.x *= 1.09
        crest.z *= 1.09
        return [at(t, -w), crest, at(t, w)]
      }),
      (k, j) => tint([0xcc3730, 0xb42a27, 0xdf5440][i % 3], (k === 1 ? 1.12 : 0.76) - 0.04 * j),
      CLOTH,
      true,
      false,
    )
  }
  for (const y of [-0.17, 0.17])
    b.lathe(
      0,
      y,
      0,
      strip(4, (t, i) => [0.12 * (t - 0.5), i % 4 ? 0.0232 : 0.0196]),
      (i, j) => tint(grip, [0.6, 1.1, 0.8, 1.1, 0.6][j]),
      hide,
      9,
    )
  b.lathe(
    0,
    0,
    0,
    [
      [-0.847, 0.0006],
      [-0.79, 0.0125],
      [-0.765, 0.0175],
      [-0.758, 0.0235],
      [-0.742, 0.0235],
      [-0.735, 0.0195],
    ],
    (i, j) => tint(steel, [1.2, 1, 0.8, 1.3, 1.2, 0.7][j]),
    METAL,
    9,
  )
}

// Large calligraphy brush: jointed cane, horn ferrule and a loaded belly.
export function brush(b) {
  const cane = 0xc99b58
  const rows = []
  for (const y of [-0.14, 0.03, 0.2, 0.37])
    rows.push([y - 0.075, 0.0148], [y + 0.074, 0.0148], [y + 0.081, 0.0178], [y + 0.087, 0.0165])
  b.lathe(
    0,
    0,
    0,
    rows,
    (i, j) => tint(cane, [1, 0.96, 1.12, 0.6][j % 4] * (0.96 + 0.07 * sin(i * 2.4 + j))),
    hide,
    16,
  )
  // Lacquered upper grip with two gold threads.
  b.lathe(
    0,
    0,
    0,
    [
      [-0.2, 0.004],
      [-0.197, 0.0125],
      [-0.188, 0.0168],
      [-0.148, 0.0168],
      [-0.143, 0.0148],
    ],
    0x6d1f22,
    hide,
    16,
  )
  for (const y of [-0.152, -0.176]) band(b, y, 0.0178, 0.0035, 0xe2b45c, GOLD, 0.0178, 14)
  b.pipe(
    strip(10, (t) =>
      V(0.012 * sin(TAU * t) * (1 + 0.3 * sin(PI * t)), -0.1915 - 0.0135 * sin(PI * t), 0.003 * cos(TAU * t)),
    ),
    0.0017,
    crimson,
    CLOTH,
    5,
  )
  b.lathe(
    0,
    0,
    0,
    [
      [0.434, 0.0148],
      [0.44, 0.0195],
      [0.448, 0.0195],
      [0.452, 0.0175],
      [0.486, 0.0222],
      [0.5, 0.0234],
      [0.503, 0.019],
    ],
    (i, j) => tint(j === 1 || j === 2 ? 0xe2b45c : 0x2a2024, j > 4 ? 1.3 : 1),
    hide,
    18,
  )
  // Goat hair soaks from cream at the root to wet black at the point.
  const belly = [
    [0.498, 0.0195],
    [0.512, 0.0245],
    [0.532, 0.0292],
    [0.552, 0.0305],
    [0.575, 0.0282],
    [0.598, 0.0222],
    [0.62, 0.0136],
    [0.64, 0.006],
    [0.659, 0.0004],
  ]
  b.lathe(
    0,
    0,
    0,
    belly.map(([y, r]) => [y, r, r, 0, 0.012 * clamp((y - 0.56) / 0.1) ** 2]),
    (i, j) =>
      tint(
        [0xead9b4, 0xdcc79d, 0xb09a78, 0x5e5046, 0x2a2530, 0x1d1a26, 0x191722, 0x14131c, 0x100f18][j],
        i % 2 ? 0.9 : 1.1,
      ),
    CLOTH,
    24,
  )
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4
    b.pipe(
      [0, 2, 4, 6].map((j) => {
        const [y, r] = belly[j],
          k = r + 0.0012 + (j === 6 ? 0.0022 * (i % 3) : 0)
        return V(
          k * sin(a),
          y + (j === 6 ? 0.006 * (i % 2) : 0),
          k * cos(a) + 0.012 * clamp((y - 0.56) / 0.1) ** 2,
        )
      }),
      [0.0004, 0.0013, 0.0012, 0.0001],
      (_, j) => [0xf4e6c6, 0xc9b48e, 0x35303a, 0x1a1822][j],
      CLOTH,
      4,
    )
  }
}

// Folding dance fan. Lanterns strung over a night-blue leaf, paper petals
// in the air and a coral hem. It keeps the reach of the arm it replaces.
export function danceFan(b) {
  const pivot = -0.0718,
    folds = 28,
    open = 0.8,
    r0 = 0.37,
    r1 = 0.9473
  const ray = (a, r, z = 0) => V(r * sin(a), pivot + r * cos(a), z)
  const fold = (i) => open * ((2 * i) / folds - 1)
  // Height of the pleated leaf at any angle: crests on even creases.
  const relief = (a) => {
    const u = ((a / open + 1) * folds) / 2,
      k = Math.floor(clamp(u, 0, folds - 1e-6)),
      f = u - k
    return mix(k % 2 ? 1 : -1, k % 2 ? -1 : 1, f)
  }
  const leaf = (a, r, lift = 0) => ray(a, r, relief(a) * 0.017 * (r / r1) + lift)
  // Paint follows each crease, so no motif cuts through a pleat.
  const paint = (a0, a1, low, high, c, coat = 0, m = CLOTH) => {
    const cuts = [a0]
    for (let i = 0; i <= folds; i++) if (fold(i) > a0 + 1e-4 && fold(i) < a1 - 1e-4) cuts.push(fold(i))
    cuts.push(a1)
    const fine = cuts.flatMap((a, i) => (i && a - cuts[i - 1] > 0.04 ? [(a + cuts[i - 1]) / 2, a] : [a]))
    for (const s of sides)
      b.skin(
        fine.map((a) => [low(a), high(a)].map((r) => leaf(a, clamp(r, r0, r1), (0.002 + 0.0012 * coat) * s))),
        c,
        m,
        false,
        false,
      )
  }
  const tones = [
    [r0, 0x1c2a55],
    [0.62, 0x234a80],
    [r1, 0x2f7d9a],
  ]
  for (let i = 0; i < folds; i++) {
    const a = fold(i),
      e = fold(i + 1)
    b.skin(
      tones.map(([r]) => [leaf(a, r), leaf(e, r)]),
      (k, j) => tint(tones[j][1], i % 2 ? 1.14 : 0.9),
      CLOTH,
      true,
      false,
    )
  }
  const all = -open,
    hem = (r) => () => r
  paint(all, open, hem(0.905), hem(r1), 0xe8674a)
  paint(all, open, hem(0.892), hem(0.905), 0xf6d58a)
  paint(all, open, hem(r0), hem(r0 + 0.018), 0xf6d58a)
  // Two garlands sag between the guards and carry paper lanterns.
  const garland = (a, r, sag, n) => r - sag * Math.abs(sin((a / open + 1) * n * PI * 0.5))
  for (const [r, sag, n] of [
    [0.845, 0.055, 3],
    [0.63, 0.045, 2],
  ])
    paint(
      all,
      open,
      (a) => garland(a, r, sag, n) - 0.0028,
      (a) => garland(a, r, sag, n) + 0.0028,
      0xf6d58a,
    )
  const lantern = (a, r, k, c) => {
    const w = (0.056 * k) / r
    const round = (x) => 0.062 * k * clamp(1 - ((x - a) / w) ** 2, 0.07, 1) ** 0.4
    paint(
      a - w,
      a + w,
      (x) => r - round(x),
      (x) => r + round(x),
      c,
      1,
      LIGHT,
    )
    for (const y of [-0.03, 0, 0.03])
      paint(a - w * 0.9, a + w * 0.9, hem(r + (y - 0.0026) * k), hem(r + (y + 0.0026) * k), tint(c, 0.6), 2)
    for (const s of sides)
      paint(
        a - w * 0.5,
        a + w * 0.5,
        hem(r + (s * 0.063 - 0.008) * k),
        hem(r + (s * 0.063 + 0.008) * k),
        0x3b2036,
        2,
      )
    paint(a - w * 0.13, a + w * 0.13, hem(r - 0.112 * k), hem(r - 0.071 * k), 0xe8674a, 1)
  }
  for (const [a, r, k, c] of [
    [-0.535, 0.735, 1.1, 0xff8f3c],
    [0, 0.735, 1.25, 0xffb347],
    [0.535, 0.735, 1.1, 0xff8f3c],
    [-0.4, 0.535, 0.86, 0xffd06a],
    [0.4, 0.535, 0.86, 0xffd06a],
  ])
    lantern(a, r, k, c)
  // Paper petals, kept clear of the lanterns.
  for (const [i, [a, r]] of [
    [-0.7, 0.83],
    [-0.68, 0.61],
    [-0.62, 0.45],
    [-0.29, 0.71],
    [-0.24, 0.84],
    [-0.17, 0.47],
    [-0.09, 0.56],
    [0.13, 0.5],
    [0.21, 0.63],
    [0.27, 0.8],
    [0.3, 0.7],
    [0.64, 0.48],
    [0.69, 0.6],
    [0.71, 0.85],
  ].entries()) {
    const w = (0.012 + 0.003 * (i % 3)) / r,
      petal = (x) => 0.018 * Math.max(0.22, 1 - Math.abs(x - a) / w)
    paint(
      a - w,
      a + w,
      (x) => r - petal(x),
      (x) => r + petal(x),
      [0xfff0d0, 0xf5a0a8, 0x9be0cf][i % 3],
      1,
    )
  }
  // Lacquered sticks thread behind every second pleat.
  for (let i = 0; i <= folds; i += 2) {
    const a = fold(i),
      guard = i === 0 || i === folds,
      z = guard ? 0 : -0.019,
      half = guard ? 0.019 : 0.0085
    const side = V(cos(a), -sin(a), 0)
    const rows = (guard ? [-0.032, 0.03, 0.2, 0.42, 0.93, 0.955] : [-0.028, 0.03, 0.2, r0 + 0.06, 0.9]).map(
      (r, j, list) => {
        const last = j === list.length - 1,
          w = half * [0.7, 1.05, 0.72, 1, 0.9, 0.5][j] * (last && !guard ? 0.4 : 1),
          d = guard ? 0.0075 : 0.0032,
          lay = z * clamp(r / 0.36) + (guard ? 0 : 0.0011 * (i - folds / 2)) * (1 - clamp(r / 0.36))
        return [
          [-w, -d],
          [w, -d],
          [w, d],
          [-w, d],
        ].map(([x, q]) => ray(a, r, lay + q).addScaledVector(side, x))
      },
    )
    b.skin(rows, (k) => tint(guard ? 0x7c1f2c : 0x4d2230, k % 2 ? 0.72 : 1.1), hide, false)
    for (const r of [rows[0], rows.at(-1)]) b.face(...r, 0xe2b45c, GOLD)
    if (guard)
      for (const r of [0.14, 0.355, 0.6, 0.86]) {
        const p = ray(a, r, 0)
        for (const f of sides) b.ball(p.x, p.y, f * 0.0078, 0.0078, 0.0078, 0.003, 0xe2b45c, GOLD, 5)
      }
  }
  for (const f of sides) {
    b.ball(0, pivot, f * 0.022, 0.019, 0.019, 0.009, 0xe2b45c, GOLD, 12)
    b.ball(0, pivot, f * 0.029, 0.009, 0.009, 0.006, crimson, hide, 8)
  }
  b.pipe([V(0, pivot, -0.024), V(0, pivot, 0.024)], 0.008, 0xe2b45c, GOLD, 8)
  // Silk cord and tassels swing from the rivet beside the wrist.
  for (const s of sides) {
    const drop = V(0.055 * s, pivot + 0.004 - 0.02, 0.05)
    b.pipe([V(0, pivot, 0.03), V(0.03 * s, pivot - 0.012, 0.05), drop], 0.0034, 0xe8674a, CLOTH, 5)
    b.ball(drop.x, drop.y, drop.z, 0.009, 0.009, 0.009, 0xf6d58a, GOLD, 8)
    b.place(drop.x, drop.y, drop.z, [0, 0, s * 1.6 + 0.12], () =>
      b.lathe(
        0,
        0,
        0,
        [
          [-0.1, 0.017],
          [-0.095, 0.0175],
          [-0.03, 0.011],
          [-0.012, 0.0075],
        ],
        (i, j) => tint(0xe8674a, (i % 2 ? 0.82 : 1.1) * (j === 0 ? 0.7 : 1)),
        CLOTH,
        12,
        (p, a, j) => j < 2 && (p.y += 0.004 * sin(a * 6)),
      ),
    )
  }
}
