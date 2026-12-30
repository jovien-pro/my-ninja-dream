import { V, array, tint, sin, cos, PI, TAU, WOOD, METAL, CLOTH, STONE } from './geo.js'
import { sign } from './ink.js'
import { SKIN, cabbage, teapot, tops, tub, vary, vessel } from './stallWares.js'

// Working corners of a courtyard. Like the merchants' lots they face +Z and
// stay inside 4.7 by 2.45 metres, loose tools and branches included.
const sides = [-1, 1],
  straw = 0xcf9f52,
  linen = 0xf2e4c6

// A turned surface without end caps, for bowls, hats and parasols seen from below.
export const turned = (b, x, y, z, rows, c, m, steps, smooth = true) =>
  b.skin(
    rows.map(([h, r]) =>
      array(steps, (i) => V(x + r * sin((i * TAU) / steps), y + h, z + r * cos((i * TAU) / steps))),
    ),
    c,
    m,
    smooth,
  )
// A squared timber between two points, with real ends.
export function timber(b, p, q, w, h, c, m = WOOD) {
  const d = q.clone().sub(p),
    l = d.length()
  b.place((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2, [0, Math.atan2(d.x, d.z), 0], () =>
    b.place(0, 0, 0, [-Math.asin(d.y / l), 0, 0], () => b.box(0, 0, 0, w, h, l, c, 0, m)),
  )
}
export const basket = (b, x, y, z, r, h, c = 0xb98645, n = 12) => {
  turned(
    b,
    x,
    y,
    z,
    [
      [0, r * 0.72],
      [h * 0.3, r * 0.86],
      [h * 0.6, r * 0.96],
      [h * 0.88, r],
    ],
    (i, j) => tint(c, (i + j) % 2 ? 1.04 : 0.8),
    CLOTH,
    n,
    false,
  )
  turned(
    b,
    x,
    y,
    z,
    [
      [h * 0.86, r * 1.03],
      [h, r * 1.05],
      [h * 0.98, r * 0.92],
      [h * 0.4, r * 0.8],
    ],
    (_, j) => tint(c, j < 2 ? 1.2 : 0.55),
    CLOTH,
    n,
  )
}

// Leaning petals round a domed heart: enough to tell the species apart.
export function flower(b, p, r, tilt, roll, petal, core, n) {
  b.place(p.x, p.y, p.z, [tilt, 0, roll], () => {
    const at = (a, k, h) => V(r * k * sin(a), r * h, r * k * cos(a))
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n,
        w = 2.3 / n
      b.face(
        at(a, 0.12, 0),
        at(a - w, 0.7, 0.12),
        at(a, 1, 0.02),
        at(a + w, 0.7, 0.12),
        tint(petal, 0.86 + 0.24 * (i % 2)),
        SKIN,
      )
    }
    b.face(at(0.3, 0.32, 0.12), at(1.87, 0.32, 0.12), at(3.44, 0.32, 0.12), at(5.01, 0.32, 0.12), core, SKIN)
  })
}

export function firewood(b, { box, cedar, trim, steel }) {
  // Split billets stacked with their pale faces towards the yard.
  const billet = (l, r, k, lit) => {
    const n = 3 + (k % 3)
    const spoke = array(n, (i) => {
      const a = ((i + 0.3 * vary(k, i)) * TAU) / n + vary(k, 9) * TAU
      return [sin(a), cos(a), n === 3 ? 1.22 : 0.94 + 0.2 * vary(k, i + 4)]
    })
    const ring = (y, s) => spoke.map(([u, v, w]) => V(s * r * w * u, y, s * r * w * v))
    const end = ring(l / 2 + 0.004, 0.9)
    b.skin(
      [ring(-l / 2, 1), ring(l / 2 - 0.01, 1), end],
      (i, j) => (j ? tint(lit, 0.8) : i ? tint(lit, 0.62) : tint(0x6b4530, 0.9)),
      WOOD,
      false,
    )
    b.face(end[0], end[1], end[2], end[3], lit, WOOD)
    if (n > 4) b.tri(end[0], end[3], end[4], lit, WOOD)
  }
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 8 - (j % 2); i++) {
      const k = j * 9 + i
      b.place(
        -2.0 + (i + (j % 2) / 2) * 0.27,
        0.22 + j * 0.222,
        -0.66 + 0.05 * vary(k, 4),
        [PI / 2, 0, 0],
        () => billet(0.64, 0.152, k, [0xe0b071, 0xcf9654, 0xe8c188][k % 3]),
      )
    }
  for (const x of [-2.2, 0.16]) {
    box(x, 0.86, -0.4, 0.09, 1.72, 0.09, trim)
    box(x, 0.95, -0.98, 0.09, 1.9, 0.09, trim)
  }
  for (const z of [-0.45, -0.9]) box(-1.02, 0.05, z, 2.4, 0.09, 0.1, tint(trim, 0.8))
  for (let i = 0; i < 4; i++)
    b.place(-1.02, 1.93 - i * 0.05, -0.98 + i * 0.22, [0.24, 0, 0.004 * i], () =>
      b.box(0, 0, 0, 2.62 - 0.03 * (i % 2), 0.04, 0.27, tint(cedar, 0.82 + 0.16 * vary(i, 3)), 0, WOOD),
    )
  // Chopping block, scarred on top, with the axe left in the grain.
  b.lathe(
    1.0,
    0,
    0.42,
    [
      [0, 0.41],
      [0.08, 0.34],
      [0.3, 0.31],
      [0.52, 0.32],
      [0.54, 0.29],
      [0.543, 0.2],
      [0.543, 0.17],
      [0.543, 0.09],
    ],
    (i, j) => (j < 4 ? tint(0x6b4530, 0.82 + 0.3 * vary(i, 2)) : j === 5 || j === 7 ? 0xb98350 : 0xdfb377),
    WOOD,
    13,
    (p, a, j) => {
      if (j < 4) {
        const k = 1 + 0.05 * sin(5 * a + 1)
        p.x *= k
        p.z *= k
      }
    },
  )
  b.pipe(
    [V(1.03, 0.66, 0.44), V(1.2, 0.86, 0.46), V(1.42, 1.02, 0.49), V(1.66, 1.12, 0.52)],
    [0.026, 0.024, 0.024, 0.034],
    0xc58a4c,
    WOOD,
    7,
  )
  b.place(1.03, 0.64, 0.44, [0, 0.12, -0.72], () => {
    const loop = (y, w, t) => [V(-w, y, -t), V(w, y, -t), V(w, y, t), V(-w, y, t)]
    b.skin(
      [loop(0.09, 0.075, 0.034), loop(-0.03, 0.07, 0.03), loop(-0.17, 0.12, 0.004)],
      (_, j) => (j ? 0xb9bec4 : steel),
      METAL,
      false,
    )
    b.face(...loop(0.09, 0.075, 0.034), steel, METAL)
  })
  for (let k = 0; k < 6; k++) {
    const [x, z, a] = [
      [0.5, 0.86, 0.4],
      [0.62, 0.62, 1.5],
      [1.5, 0.9, -0.5],
      [1.62, 0.7, 0.8],
      [0.36, 0.5, 2.2],
      [1.36, 0.04, 1.1],
    ][k]
    b.place(x, 0.1, z, [PI / 2, 0, a], () => billet(0.5, 0.12, k + 40, 0xe6bd80))
  }
  for (let k = 0; k < 9; k++) {
    const x = 1 + 0.62 * sin(k * 2.4),
      z = 0.56 + 0.42 * cos(k * 2.4)
    b.tri(V(x, 0.014, z), V(x + 0.09, 0.02, z + 0.03), V(x + 0.03, 0.03, z + 0.07), 0xf0cf97, CLOTH)
  }
  // A log waits on the sawing trestle.
  for (const x of [0.98, 1.86])
    for (const s of sides)
      timber(b, V(x, 0, -0.62 + s * 0.3), V(x, 0.96, -0.62 - s * 0.26), 0.075, 0.075, s > 0 ? cedar : trim)
  timber(b, V(0.98, 0.38, -0.62), V(1.86, 0.38, -0.62), 0.06, 0.06, trim)
  b.place(1.42, 0.78, -0.62, [0, 0, PI / 2], () =>
    b.lathe(
      0,
      0,
      0,
      [
        [-0.74, 0.07],
        [-0.74, 0.13],
        [-0.73, 0.15],
        [0, 0.156],
        [0.73, 0.146],
        [0.74, 0.126],
        [0.74, 0.06],
      ],
      (i, j) => (j < 2 || j > 4 ? 0xdfb377 : tint(0x6b4530, 0.82 + 0.34 * vary(i, 5))),
      WOOD,
      10,
    ),
  )
}

export function wellhead(b, { box, cedar, trim, tile, rock }) {
  const x = -0.62,
    z = -0.12
  b.lathe(
    x,
    -0.02,
    z,
    [
      [0, 1.06],
      [0.1, 1.05],
      [0.13, 1],
    ],
    (i) => tint(rock, 0.86 + 0.2 * vary(i, 1)),
    STONE,
    14,
    null,
    false,
  )
  // Two courses of dressed stone under a worn coping, open to the water.
  turned(
    b,
    x,
    0.1,
    z,
    [
      [0, 0.8],
      [0.29, 0.79],
      [0.3, 0.76],
      [0.32, 0.79],
      [0.6, 0.78],
      [0.61, 0.75],
      [0.64, 0.86],
      [0.76, 0.88],
      [0.79, 0.84],
      [0.79, 0.62],
      [0.3, 0.6],
    ],
    (i, j) =>
      j === 1 || j === 4 || j === 5
        ? tint(rock, 0.5)
        : j > 8
          ? tint(rock, 0.42)
          : tint(rock, 0.86 + 0.34 * vary(i + (j > 2 ? 0.5 : 0), j)),
    STONE,
    18,
    false,
  )
  b.lathe(
    x,
    0.52,
    z,
    [
      [0, 0.6],
      [0.012, 0.6],
    ],
    0x1f5364,
    SKIN,
    12,
  )
  for (const s of sides) {
    b.box(x + s * 0.98, 1.24, z, 0.14, 2.3, 0.14, trim, 0.02, WOOD)
    b.pipe([V(x + s * 0.98, 1.84, z), V(x + s * 0.98, 2.3, z + 0.4)], 0.04, cedar, WOOD, 4)
    b.pipe([V(x + s * 0.98, 1.84, z), V(x + s * 0.98, 2.3, z - 0.4)], 0.04, cedar, WOOD, 4)
    // Three overlapping boards fall away on each side of the ridge.
    for (let i = 0; i < 3; i++)
      b.place(x, 2.76 - i * 0.16, z + s * (0.17 + i * 0.27), [s * 0.53, 0, 0], () =>
        b.box(0, 0, 0, 2.62, 0.05, 0.36, tint(tile, 0.86 + 0.14 * i), 0, WOOD),
      )
    for (const e of sides)
      timber(b, V(x + s * 1.22, 2.86, z), V(x + s * 1.22, 2.26, z + e * 0.92), 0.08, 0.08, trim)
  }
  b.box(x, 2.87, z, 2.74, 0.1, 0.17, trim, 0.02, WOOD)
  box(x, 2.36, z, 2.2, 0.11, 0.12, trim)
  // Windlass, crank and a bucket on its rope.
  b.place(x, 1.62, z, [0, 0, PI / 2], () => {
    b.lathe(
      0,
      0,
      0,
      [
        [-1.0, 0.07],
        [-0.32, 0.08],
        [-0.31, 0.12],
        [0.31, 0.12],
        [0.32, 0.08],
        [1.0, 0.07],
      ],
      (i, j) => (j === 2 || j === 3 ? straw : cedar),
      WOOD,
      9,
    )
  })
  b.pipe(
    [V(x + 1.0, 1.62, z), V(x + 1.16, 1.62, z), V(x + 1.18, 1.36, z + 0.1), V(x + 1.4, 1.36, z + 0.1)],
    0.026,
    0x34363c,
    METAL,
    6,
  )
  b.pipe([V(x, 1.62, z + 0.12), V(x + 0.01, 1.3, z + 0.12)], 0.02, straw, CLOTH, 5)
  b.pipe(
    array(7, (i) => V(x - 0.17 * cos((i * PI) / 6), 1.1 + 0.2 * sin((i * PI) / 6), z + 0.12)),
    0.014,
    0x34363c,
    METAL,
    4,
  )
  tub(b, x, 0.84, z + 0.12, 0.18, 0.28, cedar, 0x4b8291, 10)
  // Jars filled for the house, one under its lid with the ladle across it.
  vessel(b, 1.2, 0, -0.46, 0.45, 1.06, 'storage', 0x4a3527, 0x8a4c30, 13, 0x3f7482)
  vessel(b, 1.86, 0, 0.12, 0.38, 0.84, 'storage', 0x8b4a2c, 0x6d3a28, 12)
  b.lathe(
    1.86,
    0.84,
    0.12,
    [
      [0, 0.27],
      [0.045, 0.27],
    ],
    cedar,
    WOOD,
    11,
  )
  b.box(1.86, 0.905, 0.12, 0.44, 0.045, 0.06, trim, 0, WOOD)
  b.pipe([V(1.52, 0.94, 0.2), V(2.1, 0.95, 0.06)], 0.014, 0xc99650, WOOD, 5)
  b.lathe(
    1.46,
    0.9,
    0.215,
    [
      [0, 0.06],
      [0.1, 0.066],
      [0.1, 0.054],
      [0.03, 0.05],
    ],
    0xb98645,
    WOOD,
    8,
  )
  tub(b, 0.95, 0, 0.56, 0.27, 0.36, cedar, 0x4b8291, 11)
  b.pipe(
    array(7, (i) => V(0.95 - 0.26 * cos((i * PI) / 6), 0.34 + 0.26 * sin((i * PI) / 6), 0.56)),
    0.02,
    0xc99650,
    WOOD,
    4,
  )
}

export function kitchenGarden(b, { box, cedar, trim, accent, green }) {
  const soil = 0x54381f
  for (const s of sides) {
    box(-0.42, 0.11, 0.02 + s * 1.12, 3.72, 0.22, 0.07, tint(cedar, s > 0 ? 1 : 0.8))
    box(-0.42 + s * 1.84, 0.11, 0.02, 0.07, 0.22, 2.2, tint(cedar, 0.88))
    for (const e of sides) box(-0.42 + s * 1.84, 0.15, 0.02 + e * 1.12, 0.12, 0.34, 0.12, trim)
  }
  // Earth raked into three ridges, a furrow between the crops.
  b.skin(
    array(13, (j) =>
      array(5, (i) =>
        V(-2.22 + i * 0.9, 0.12 + 0.09 * cos(j * PI * 0.5 + PI) + 0.02 * sin(i * 2.7 + j), -1.05 + j * 0.178),
      ),
    ),
    (i, j) => tint(soil, j % 4 === 2 ? 1.2 : j % 4 === 0 ? 0.72 : 0.98 + 0.12 * vary(i, j)),
    CLOTH,
    true,
    false,
  )
  for (let i = 0; i < 4; i++) cabbage(b, -1.86 + i * 0.94, 0.37, 0.7, 0.28 + 0.025 * sin(i * 3))
  // Shoulders of white radish push out of the second ridge.
  for (let i = 0; i < 6; i++) {
    const x = -1.98 + i * 0.6
    b.lathe(
      x,
      0.16,
      0.02,
      [
        [0, 0.075],
        [0.07, 0.08],
        [0.13, 0.03],
      ],
      (_, j) => (j ? 0xb5c983 : 0xf3eddc),
      SKIN,
      6,
    )
    tops(b, x, 0.24, 0.02, 0.25, 0.46, tint(green, 1.05 + 0.2 * vary(i, 3)), 2)
  }
  // Tomatoes climb crossed canes tied to a long pole.
  b.pipe([V(-2.2, 1.5, -0.7), V(1.34, 1.52, -0.7)], 0.03, 0xb98f4a, WOOD, 6)
  for (let i = 0; i < 4; i++) {
    const x = -1.92 + i * 1.0
    for (const s of sides)
      b.pipe(
        [V(x + s * 0.05, 0.1, -0.7 + s * 0.3), V(x - s * 0.02, 1.68, -0.7 - s * 0.06)],
        [0.024, 0.017],
        s > 0 ? 0xb98f4a : 0x9f7a3c,
        WOOD,
        5,
      )
    for (let j = 0; j < 5; j++) {
      const a = j * 2.4 + i,
        y = 0.34 + j * 0.25
      tops(
        b,
        x + 0.12 * sin(a),
        y - 0.14,
        -0.68 + 0.08 * cos(a),
        0.31,
        0.44,
        tint(green, 0.82 + 0.4 * vary(i, j)),
        2,
        0.2 * sin(a),
      )
      if (j % 4)
        b.lathe(
          x + 0.17 * sin(a + 1),
          y - 0.02,
          -0.47 + 0.06 * cos(a),
          [
            [-0.075, 0.035],
            [-0.005, 0.09],
            [0.062, 0.03],
          ],
          vary(i, j + 5) > 0.3 ? 0xd8351f : 0xe8902c,
          SKIN,
          6,
        )
    }
  }
  // Scarecrow: a patched coat on a cross of poles under a straw hat.
  const x = 1.74,
    z = -0.16
  b.pipe([V(x, 0, z), V(x + 0.03, 1.9, z)], 0.04, 0x9a7440, WOOD, 6)
  b.pipe([V(x - 0.52, 1.38, z), V(x + 0.56, 1.44, z)], 0.03, 0x9a7440, WOOD, 6)
  turned(
    b,
    x,
    0.52,
    z,
    [
      [0, 0.3],
      [0.3, 0.25],
      [0.36, 0.22],
      [0.42, 0.25],
      [0.84, 0.21],
      [0.98, 0.09],
    ],
    (i, j) =>
      j === 2
        ? 0xc99650
        : j === 0 && i % 3 === 0
          ? tint(accent, 0.66)
          : i % 5 === 2
            ? tint(accent, 1.24)
            : accent,
    CLOTH,
    11,
  )
  for (const s of sides) {
    b.pipe(
      [V(x + s * 0.12, 1.4, z), V(x + s * 0.34, 1.37, z), V(x + s * 0.46, 1.32, z)],
      [0.1, 0.11, 0.14],
      accent,
      CLOTH,
      7,
    )
    for (let i = 0; i < 4; i++)
      b.tri(
        V(x + s * 0.44, 1.42, z),
        V(x + s * 0.6, 1.22 + 0.08 * i, z - 0.08 + 0.05 * i),
        V(x + s * 0.45, 1.36, z + 0.03),
        tint(straw, 0.8 + 0.14 * i),
        CLOTH,
      )
  }
  b.ball(x + 0.02, 1.68, z, 0.15, 0.17, 0.15, 0xe3c892, CLOTH, 8)
  turned(
    b,
    x + 0.02,
    1.74,
    z,
    [
      [-0.03, 0.4],
      [0.06, 0.25],
      [0.2, 0.06],
      [0.23, 0.01],
    ],
    (i) => tint(straw, i % 2 ? 1.14 : 0.8),
    CLOTH,
    13,
  )
  for (const s of sides) b.box(x + 0.02 + s * 0.055, 1.7, z + 0.145, 0.034, 0.038, 0.014, 0x2e2320, 0, CLOTH)
  tub(b, 1.84, 0, 0.72, 0.24, 0.34, cedar, 0x4b8291, 9)
  b.pipe([V(1.32, 0.02, 0.92), V(1.5, 1.42, 0.3)], 0.022, 0xc99650, WOOD, 6)
  b.place(1.32, 0.05, 0.94, [0.3, 0, 0], () => b.box(0, 0, 0.09, 0.17, 0.02, 0.24, 0x53565c, 0, METAL))
}

export function teaBench(b, { box, cedar, trim, accent, tile }) {
  // Split bamboo screen, tied in two courses.
  for (let i = 0; i < 15; i++) {
    const x = -2.14 + i * 0.306
    b.lathe(
      x,
      0,
      -1.06,
      [
        [0, 0.05],
        [1.22 + 0.05 * sin(i * 2.6), 0.045],
      ],
      tint(0xb9a655, 0.8 + 0.3 * vary(i, 1)),
      SKIN,
      5,
    )
  }
  for (const y of [0.34, 0.98])
    for (const s of sides)
      b.pipe([V(-2.24, y, -1.06 + s * 0.06), V(2.24, y, -1.06 + s * 0.06)], 0.028, 0x8f7836, SKIN, 4)
  // Low bench under a felt cloth that breaks over its edges.
  const x = -0.42,
    z = 0.06
  for (const s of sides) {
    for (const e of sides) b.box(x + s * 1.18, 0.2, z + e * 0.3, 0.1, 0.4, 0.1, trim, 0, WOOD)
    b.box(x, 0.3, z + s * 0.3, 2.4, 0.09, 0.06, cedar, 0, WOOD)
  }
  b.box(x, 0.42, z, 2.62, 0.08, 0.86, cedar, 0.015, WOOD)
  const felt = [
    [-0.44, 0.24],
    [-0.445, 0.45],
    [-0.4, 0.474],
    [0.4, 0.474],
    [0.445, 0.45],
    [0.47, 0.3],
    [0.475, 0.2],
  ]
  b.skin(
    felt.map(([d, y], j) =>
      array(8, (i) => V(x - 1.06 + i * 0.303, y, z + d + (j > 4 ? 0.022 * sin(i * 2.1) : 0))),
    ),
    (i) => tint(0xc22f28, 0.92 + 0.1 * sin(i * 2.1)),
    CLOTH,
    true,
    false,
  )
  // Great paper parasol: bamboo ribs show through from below.
  const px = 0.36,
    pz = -0.1
  b.lathe(
    px,
    0,
    pz,
    [
      [0, 0.24],
      [0.12, 0.23],
      [0.16, 0.1],
    ],
    0x75706a,
    STONE,
    10,
  )
  b.pipe([V(px, 0.1, pz), V(px, 2.86, pz)], 0.035, 0x7b4a2c, WOOD, 7)
  const ribs = 12
  const canopy = [
    [2.18, 1.1],
    [2.35, 0.8],
    [2.352, 0.795],
    [2.47, 0.58],
    [2.472, 0.575],
    [2.7, 0.14],
    [2.702, 0.135],
    [2.75, 0.03],
  ]
  b.skin(
    canopy.map(([y, r]) =>
      array(ribs * 2, (i) =>
        V(
          px + r * (i % 2 ? 0.985 : 1) * sin((i * PI) / ribs),
          y - (i % 2 ? 0.035 * r : 0),
          pz + r * (i % 2 ? 0.985 : 1) * cos((i * PI) / ribs),
        ),
      ),
    ),
    (_, j) => (j === 2 || j === 3 ? linen : j > 5 ? 0x33221f : 0xb92e22),
    CLOTH,
  )
  for (let i = 0; i < ribs; i += 2) {
    const a = (i * TAU) / ribs
    b.pipe(
      [V(px + 0.04 * sin(a), 2.06, pz + 0.04 * cos(a)), V(px + 0.66 * sin(a), 2.4, pz + 0.66 * cos(a))],
      0.011,
      0xb98f4a,
      WOOD,
      3,
    )
  }
  b.lathe(
    px,
    2.74,
    pz,
    [
      [0, 0.06],
      [0.08, 0.03],
      [0.2, 0.004],
    ],
    0x33221f,
    WOOD,
    7,
  )
  // A tray for two: pot, cups and skewered rice dumplings.
  b.box(x - 0.42, 0.496, z + 0.02, 0.62, 0.03, 0.4, 0x3a2320, 0.01, WOOD)
  teapot(b, x - 0.55, 0.512, z - 0.02, 0.1, tile, 0.5)
  for (let i = 0; i < 2; i++)
    vessel(
      b,
      x - 0.33 + 0.12 * i,
      0.512,
      z + 0.1 - 0.09 * i,
      0.048,
      0.085,
      'cup',
      linen,
      0xb4532b,
      8,
      0x7f9140,
    )
  b.lathe(
    x + 0.3,
    0.476,
    z + 0.06,
    [
      [0, 0.1],
      [0.03, 0.17],
      [0.02, 0.12],
    ],
    (_, j) => (j < 2 ? tile : linen),
    SKIN,
    11,
  )
  for (let k = 0; k < 2; k++)
    b.place(x + 0.3, 0.535, z + 0.01 + k * 0.1, 0.25, () => {
      b.pipe([V(-0.2, 0, 0), V(0.15, 0.01, 0)], 0.006, 0xd9b172, WOOD, 4)
      for (let i = 0; i < 3; i++)
        b.ball(-0.02 + i * 0.066, 0.004, 0, 0.037, 0.034, 0.037, [0x9db35c, 0xf6eeda, 0xeba0a0][i], SKIN, 5)
    })
  // The kettle steams on a clay brazier beside the painted board.
  b.lathe(
    1.42,
    0,
    0.42,
    [
      [0, 0.2],
      [0.05, 0.22],
      [0.36, 0.27],
      [0.42, 0.28],
      [0.42, 0.22],
      [0.34, 0.2],
    ],
    (_, j) => (j > 4 ? 0xe85a1c : j === 3 ? 0xb4532b : 0x8a4a30),
    SKIN,
    10,
  )
  b.lathe(
    1.42,
    0.4,
    0.42,
    [
      [0, 0.17],
      [0.09, 0.21],
      [0.19, 0.18],
      [0.25, 0.09],
      [0.27, 0.095],
      [0.3, 0.03],
      [0.34, 0.03],
    ],
    0x2f3136,
    METAL,
    10,
  )
  b.pipe(
    array(7, (i) => V(1.42 + 0.15 * cos((i * PI) / 6), 0.6 + 0.2 * sin((i * PI) / 6), 0.42)),
    0.014,
    0x2f3136,
    METAL,
    5,
  )
  b.pipe(
    [V(1.24, 0.5, 0.46), V(1.14, 0.58, 0.49), V(1.1, 0.64, 0.5)],
    [0.045, 0.03, 0.024],
    0x2f3136,
    METAL,
    7,
  )
  for (const s of sides) box(1.96 + s * 0.2, 0.62, -0.34, 0.06, 1.24, 0.07, trim)
  b.box(1.96, 0.8, -0.34, 0.36, 0.72, 0.05, linen, 0, WOOD)
  b.box(1.96, 1.24, -0.34, 0.58, 0.06, 0.16, accent, 0, WOOD)
  sign(b, 1.96, 0.8, -0.311, 0.31, 0.5, 7)
}
