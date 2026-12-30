import { V, array, tint, mix, sin, cos, PI, TAU, WOOD, CLOTH, LIGHT, METAL } from './geo.js'
import { sign } from './ink.js'
import { cloth, paperLamp, pottery, seafood, vegetables } from './stallWares.js'

// Pottery, vegetables, dyed cloth and fish. The stalls are templates:
// all variation is local, independent of the street layout's random stream.
// [awning, second stripe, trim, height, painted word, goods]
const stalls = [
  [0x286976, 0xf7dfaf, 0xb74a2e, 3.713, 6, pottery],
  [0xb74427, 0xffd583, 0x557759, 3.961, 21, vegetables],
  [0x3e395b, 0xf4d9b2, 0xac3b35, 4.217, 26, cloth],
  [0x4b6945, 0xffdf99, 0x994324, 3.547, 27, seafood],
]
const wood = 0x875130,
  dark = 0x512d23,
  metal = 0x382f2a,
  straw = 0xce8c37
const sides = [-1, 1]

// Printed on the back cloths: a jar, a radish, a bolt of cloth and a fish,
// each cut as strips of [position, half width].
const crests = [
  (cut, c) => {
    cut(
      [
        [-0.22, 0.1],
        [-0.02, 0.2],
        [0.1, 0.12],
        [0.14, 0.09],
      ],
      c,
    )
    cut(
      [
        [0.16, 0.13],
        [0.22, 0.13],
      ],
      c,
    )
  },
  (cut, c, accent) => {
    cut(
      [
        [-0.28, 0.01],
        [-0.12, 0.08],
        [0.04, 0.13],
        [0.09, 0.07],
      ],
      c,
    )
    cut(
      [
        [0.09, 0.03],
        [0.26, 0.17],
      ],
      accent,
    )
  },
  (cut, c, accent) => {
    for (const x of [-0.18, 0, 0.18])
      cut(
        [
          [x - 0.08, 0.02],
          [x, x ? 0.12 : 0.24],
          [x + 0.08, 0.02],
        ],
        x ? c : accent,
        true,
      )
  },
  (cut, c) => {
    cut(
      [
        [-0.27, 0.01],
        [-0.12, 0.12],
        [0.06, 0.1],
        [0.17, 0.025],
        [0.29, 0.14],
      ],
      c,
      true,
    )
  },
]

export function market(b, n, lod) {
  const [canvas, cream, glaze, H, word, goods] = stalls[n]
  const close = lod === 0,
    near = lod < 2,
    gable = n % 2 === 1
  const plank = (x, y, z, w, h, d, c = wood, m = WOOD, bevel = 0) => b.box(x, y, z, w, h, d, c, bevel, m)
  const cord = (a, d, r = 0.021, c = dark) => b.pipe([a, d], r, c, WOOD, 4)
  const front = 3.086 + 0.113 * sin(n * 3.65),
    ridge = gable ? -0.368 : -1.177,
    back = -1.177,
    fall = gable ? 0.56 : 0.176
  // The cloth stretches from the ridge to a lower front rail and sags
  // between its supports. Frame and canvas are both measured on this curve.
  const roof = (x, z) => {
    const t = z < ridge ? (z - ridge) / (ridge + 1.529) : (z - ridge) / (1.586 - ridge)
    return (
      H -
      (t < 0 ? -fall * t + 0.07 * sin(-t * PI) : (H - front) * t + 0.203 * sin(t * PI)) -
      0.121 * (1 - (x / 2.455) ** 2)
    )
  }
  const stripeCount = [9, 11, 8, 7][n]
  function awning(u, t) {
    const x = (u - 0.5) * 4.91
    const z = t < 0 ? ridge + (1.529 + ridge) * t : ridge + (1.586 - ridge) * t
    return V(x, roof(x, z) + (0.018 + 0.026 * Math.abs(t)) * cos(u * TAU * stripeCount), z)
  }
  for (let i = 0; i < stripeCount; i++) {
    const c = (i + n) % (n === 2 ? 3 : 2) === 0 ? cream : canvas
    const width = close ? 4 : 2
    const rows = (close ? [-1, -0.5, 0, 0.3, 0.68, 1] : [-1, 0, 1]).map((t) =>
      array(width, (k) => awning((i + k / (width - 1)) / stripeCount, t)),
    )
    b.skin(rows, c, CLOTH, true, false)
    // Rounded tongues hang from the front hem and lift a little in turn.
    const tongue = close ? 6 : 2
    const lip = array(tongue, (k) => {
      const at = (k / (tongue - 1)) * (width - 1),
        a = Math.min(width - 2, Math.floor(at))
      return rows
        .at(-1)
        [a].clone()
        .lerp(rows.at(-1)[a + 1], at - a)
    })
    const drop = (v, k, d) => {
      const s = (k * PI) / (tongue - 1)
      return v
        .clone()
        .add(V(0.01 * cos(i), -d * (0.2 + 0.15 * sin(s) ** 0.6), d * (0.03 * sin(i * 1.7) + 0.05 * sin(s))))
    }
    if (close) {
      b.skin([lip, lip.map((v, k) => drop(v, k, 0.86))], c, CLOTH, true, false)
      b.skin(
        [lip.map((v, k) => drop(v, k, 0.86)), lip.map((v, k) => drop(v, k, 1))],
        c === cream ? glaze : cream,
        CLOTH,
        true,
        false,
      )
    } else b.skin([lip, lip.map((v, k) => drop(v, k, 1.3))], c, CLOTH, true, false)
  }
  // Four posts carry the rails. Every timber stays a hand under the cloth.
  for (const s of sides) {
    const x = s * 2.191
    for (const z of [1.197, back]) {
      const h = roof(x, z) - 0.09
      plank(x, (h - 1) * 0.5, z, 0.15, h + 1, 0.15, dark, WOOD, close ? 0.022 : 0)
      if (!close) continue
      plank(x, -0.02, z, 0.182, 0.5, 0.182, metal, METAL)
      for (const d of [0.16, 0.225]) plank(x, h - d, z, 0.178, 0.05, 0.178, straw, CLOTH)
    }
    if (near) {
      // Bowed rafters follow the belly of the canvas.
      const bow = (list) =>
        b.pipe(
          list.map((z) => V(x, roof(x, z) - 0.155, z)),
          0.07,
          wood,
          WOOD,
          4,
        )
      bow(close ? [1.44, 0.72, 0.1, ridge] : [1.44, ridge])
      if (gable) bow(close ? [ridge, -0.9, -1.42] : [ridge, -1.42])
      cord(V(x, front - 0.753, 1.197), V(1.47 * s, front - 0.2, 1.197), 0.063, wood)
    }
    if (close) {
      plank(x, 1.86, 0.01, 0.07, 0.11, 2.24, tint(wood, 0.86))
      if (gable) cord(V(x, 1.92, ridge), V(x, roof(x, ridge) - 0.16, ridge), 0.075, dark)
    }
  }
  plank(0, roof(0, 1.197) - 0.19, 1.197, 4.72, 0.13, 0.12, dark, WOOD, close ? 0.018 : 0)
  if (near) plank(0, roof(0, ridge) - 0.14, ridge, 4.74, 0.13, 0.13, dark, WOOD, close ? 0.018 : 0)
  if (close && gable) plank(0, roof(0, back) - 0.17, back, 4.72, 0.12, 0.11, dark, WOOD)
  // The back cloth hangs from its rail in soft folds, weighted at the hem.
  const top = roof(0, back) - 0.2
  const fold = (x, t, k) =>
    V(
      x,
      mix(top, 0.09 + 0.02 * sin(k * 1.9), t),
      back - 0.05 + (0.014 + 0.075 * Math.max(0, t - 0.45)) * sin(k * 2.05) - 0.05 * t * t,
    )
  if (close) {
    // Four breadths part towards the ground. Each one is tied to the rail
    // and printed with the trade of the stall, for those who walk behind.
    for (let q = 0; q < 4; q++) {
      const mid = (q - 1.5) * 1.08,
        light = q % 2 === 1,
        ground = light ? tint(cream, 0.94) : canvas,
        print = light ? canvas : cream
      const hang = (t) =>
        array(6, (i) => fold(mid + (1.08 - 0.09 * t * t) * (i / 5 - 0.5), t, q * 5.4 + i))
      const shade = (k) => tint(ground, 0.9 + 0.1 * sin((q * 5.4 + k) * 2.05))
      b.skin([0, 0.45, 0.8].map(hang), shade, CLOTH, true, false)
      b.skin([0.8, 0.87].map(hang), print, CLOTH, true, false)
      b.skin([0.87, 1].map(hang), glaze, CLOTH, true, false)
      const at = (x, y, z) => V(mid + x, mix(top, 0.1, 0.36) + y, back - 0.062 - z)
      const crest = (rows, c, flat, z = 0.032) =>
        b.skin(
          rows.map(([v, r]) => (flat ? [at(v, -r, z), at(v, r, z)] : [at(-r, v, z), at(r, v, z)])),
          c,
          CLOTH,
          false,
          false,
        )
      crest(
        array(7, (i) => [-0.36 * cos((i * PI) / 6), 0.36 * sin((i * PI) / 6) + 0.001]),
        print,
        false,
        0.022,
      )
      crests[n](crest, ground, glaze)
      for (const x of [-0.47, 0.47])
        b.face(
          V(mid + x - 0.035, top - 0.07, back - 0.08),
          V(mid + x + 0.035, top - 0.07, back - 0.08),
          V(mid + x + 0.035, top + 0.09, back - 0.074),
          V(mid + x - 0.035, top + 0.09, back - 0.074),
          print,
          CLOTH,
        )
    }
  } else {
    const folds = near ? 13 : 5
    const hang = (t) => array(folds, (i) => fold(4.32 * (i / (folds - 1) - 0.5), t, i))
    b.skin([0, 1].map(hang), (k) => tint(canvas, 0.8 + 0.12 * sin(k * 2.05)), CLOTH, true, false)
  }
  // Counter: a boarded chest between corner stiles, under a thick plank top.
  plank(0, 0.281, 0.749, 4.371, 1.232, 1.084, tint(wood, 0.7))
  if (close)
    for (let i = 0; i < 3; i++)
      plank(
        0.012 * sin(i * 5),
        0.926,
        0.352 + i * 0.408,
        4.613 + 0.03 * sin(i * 3),
        0.134,
        0.402,
        tint(wood, [1.3, 1.46, 1.38][i]),
        WOOD,
        0.02,
      )
  else plank(0, 0.921, 0.76, 4.613, 0.144, 1.244, tint(wood, 1.418))
  if (!near) {
    b.face(
      V(-1.46, 0.18, 1.301),
      V(1.46, 0.18, 1.301),
      V(1.46, 0.9, 1.301),
      V(-1.46, 0.9, 1.301),
      canvas,
      CLOTH,
    )
    for (let i = -1; i <= 1; i++)
      plank(
        1.316 * i,
        1.224,
        0.761,
        1.008,
        0.471,
        0.772,
        [
          [glaze, cream],
          [0xd8702a, 0x5d7f3c],
          [0xac3b35, 0x3f7d80],
          [0xd2694e, 0xdfe9ee],
        ][n][i ? 0 : 1],
        CLOTH,
      )
    return
  }
  if (close) {
    for (let i = 0; i < 10; i++)
      plank((i - 4.5) * 0.432, 0.29, 1.302, 0.418, 1.1, 0.05, tint(wood, 0.84 + 0.2 * sin(i * 4.354)))
    for (const q of sides) {
      for (const x of [0.72, 2.12]) plank(q * x, 0.2, 1.335, 0.13, 1.32, 0.11, dark)
      for (const y of [-0.24, 0.76]) plank(q * 2.2, y, 0.749, 0.06, 0.13, 1.08, dark)
      plank(q * 2.2, 0.26, 0.749, 0.06, 0.9, 0.1, dark)
    }
    plank(0, -0.24, 1.335, 4.12, 0.12, 0.09, dark)
    // A runner folds over the lip of the counter and hangs in shallow pleats.
    const run = (z, y, k) =>
      array(15, (i) => V((i - 7) * 0.192, y + k * 0.024 * cos(i * 2.2), z + k * 0.032 * sin(i * 1.9)))
    b.skin(
      [
        run(1.06, 0.998, 0),
        run(1.372, 0.998, 0),
        run(1.408, 0.955, 0),
        run(1.442, 0.6, 0.8),
        run(1.45, 0.45, 1),
      ],
      (k) => tint(canvas, 0.98 + 0.13 * sin(k * 1.9)),
      CLOTH,
      true,
      false,
    )
    b.skin([run(1.45, 0.45, 1), run(1.453, 0.36, 1)], cream, CLOTH, true, false)
    b.skin([run(1.453, 0.36, 1), run(1.46, 0.24, 1.1)], tint(canvas, 0.94), CLOTH, true, false)
    // Duckboards behind the counter keep the stock off the ground.
    for (const z of [-1.0, -0.12]) plank(0, -0.5, z, 4.1, 0.94, 0.09, tint(wood, 0.6))
    for (let i = 0; i < 5; i++)
      plank(0, -0.026, -1.02 + i * 0.24, 4.2, 0.05, 0.21, tint(wood, 0.96 + 0.16 * sin(i * 2.6)))
  }
  function lantern(x, y, z, k, shade) {
    cord(V(x, roof(0, 1.197) - 0.17, 1.2), V(x, y + k * 0.42, z), 0.018, dark)
    b.place(
      x,
      y,
      z,
      0,
      () => {
        if (close) paperLamp(b, shade, metal, glaze)
        else
          b.lathe(
            0,
            0,
            0,
            [
              [-0.356, 0.177],
              [0, 0.271],
              [0.356, 0.187],
            ],
            shade,
            LIGHT,
            6,
          )
      },
      k,
    )
  }
  const side = gable ? -1 : 1
  lantern(-1.844 * side, 2.239, 1.443, n === 1 ? 0.731 : 1, 0xff872a)
  if (close) lantern(-1.317 * side, 2.311, 1.383, 0.658, 0xffba57)
  // The painted board hangs from the front rail under a small rain cap.
  const signX = side * 1.771
  plank(signX, 2.105, 1.438, 0.622, 1.0, 0.1, dark, WOOD, close ? 0.016 : 0)
  b.box(signX, 2.105, 1.492, 0.5, 0.86, 0.016, word % 3 === 0 ? glaze : cream, 0, WOOD)
  sign(b, signX, 2.105, 1.504, 0.47, 0.5, word)
  if (close) {
    for (const q of sides) {
      cord(V(signX + 0.2 * q, 2.66, 1.43), V(signX + 0.2 * q, roof(0, 1.197) - 0.2, 1.19), 0.02, straw)
      b.place(signX, 2.66, 1.44 + q * 0.07, [0.5 * q, 0, 0], () => plank(0, 0, 0, 0.8, 0.045, 0.2, wood))
    }
  }
  if (n === 0) {
    plank(0, 1.256, 0.391, 4.219, 0.114, 0.5, wood, WOOD, close ? 0.018 : 0)
    for (const q of sides) plank(q * 1.777, 1.1, 0.391, 0.122, 0.23, 0.419, dark)
  }
  goods(b, close, roof(0, 1.197))
}
