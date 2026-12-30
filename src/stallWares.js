import { V, array, tint, mix, sin, cos, PI, TAU, WOOD, CLOTH, LEAF, LIGHT } from './geo.js'
import { quad } from './ink.js'

// Goods laid out on the market stalls and in the courtyards. Everything is
// placed from indices alone: the street layout keeps its own random stream.
export const GLAZE = 14,
  SKIN = 23
export const vary = (i, k = 0) => {
  const s = sin(i * 12.9898 + k * 78.233 + 1.7) * 43758.5453
  return s - Math.floor(s)
}

// Each profile runs from the foot, over the lip, and back down inside.
// [height of the glaze line, index of the lip, [height, radius] ...]
const forms = {
  storage: [
    0.3,
    5,
    [0, 0.54],
    [0.05, 0.62],
    [0.42, 0.98],
    [0.66, 0.96],
    [0.88, 0.56],
    [1, 0.64],
    [0.97, 0.48],
  ],
  moon: [
    0.2,
    6,
    [0, 0.44],
    [0.04, 0.5],
    [0.26, 0.87],
    [0.5, 1],
    [0.76, 0.84],
    [0.92, 0.42],
    [1, 0.46],
    [0.97, 0.34],
  ],
  vase: [
    0.16,
    6,
    [0, 0.54],
    [0.05, 0.5],
    [0.4, 0.86],
    [0.62, 1],
    [0.76, 0.86],
    [0.88, 0.36],
    [1, 0.56],
    [0.96, 0.38],
  ],
  bottle: [0.24, 5, [0, 0.74], [0.05, 0.84], [0.28, 1], [0.5, 0.82], [0.72, 0.33], [1, 0.46], [0.97, 0.32]],
  bowl: [0.3, 4, [0, 0.42], [0.12, 0.4], [0.17, 0.54], [0.54, 0.86], [1, 1], [0.97, 0.92], [0.5, 0.74]],
  cup: [0.34, 3, [0, 0.62], [0.08, 0.7], [0.42, 0.93], [1, 1], [0.98, 0.86], [0.7, 0.84]],
}
export function vessel(b, x, y, z, r, h, form, glaze, clay = 0x7a4a34, steps = 12, inside = 0x33211b) {
  const [line, lip, ...profile] = forms[form]
  const k = profile.findIndex(([t]) => t > line),
    [t0, w0] = profile[k - 1],
    [t1, w1] = profile[k]
  const w = mix(w0, w1, (line - t0) / (t1 - t0))
  const rows = [...profile.slice(0, k), [line - 0.008, w], [line + 0.008, w], ...profile.slice(k)]
  const phase = 9 * vary(x * 7, z * 5)
  b.lathe(
    x,
    y,
    z,
    rows.map(([t, u]) => [t * h, u * r]),
    (_, j) => (j <= k ? clay : j === lip + 2 ? tint(glaze, 1.24) : j > lip + 2 ? inside : glaze),
    GLAZE,
    steps,
    // The glaze stops short of the foot in a few slow runs.
    (p, a, j) => {
      if (j === k || j === k + 1) p.y += h * (0.04 * sin(3 * a + phase) + 0.028 * sin(5 * a - phase))
    },
  )
}

export function teapot(b, x, y, z, r, glaze, turn = 0) {
  b.place(x, y, z, turn, () => {
    b.lathe(
      0,
      0,
      0,
      [
        [0, r * 0.62],
        [r * 0.3, r * 0.94],
        [r * 0.66, r],
        [r * 1.06, r * 0.7],
        [r * 1.13, r * 0.5],
        [r * 1.16, r * 0.56],
        [r * 1.34, r * 0.24],
        [r * 1.44, r * 0.15],
        [r * 1.52, r * 0.04],
      ],
      (_, j) => (j === 4 ? tint(glaze, 0.45) : j > 4 ? tint(glaze, 1.15) : glaze),
      GLAZE,
      10,
    )
    b.pipe(
      [V(r * 0.8, r * 0.5, 0), V(r * 1.26, r * 0.8, 0), V(r * 1.58, r * 1.22, 0)],
      [r * 0.23, r * 0.15, r * 0.1],
      glaze,
      GLAZE,
      6,
    )
    const grip = array(6, (i) => V(r * 0.72 * cos((i * PI) / 5), r * (1 + 0.94 * sin((i * PI) / 5)), 0))
    b.pipe(grip, r * 0.08, 0xb98645, WOOD, 4)
  })
}

// A decorated plate leaning on its stand, painted side towards the street.
function plate(b, x, y, z, r, ground, line) {
  b.place(x, y + r * 0.98, z, [PI / 2 - 0.2, 0, 0], () =>
    b.lathe(
      0,
      0,
      0,
      [
        [-0.045, r * 0.5],
        [0.03, r],
        [0.03, r * 0.93],
        [0.02, r * 0.86],
        [0.004, r * 0.6],
        [0.002, r * 0.54],
        [-0.004, r * 0.3],
      ],
      (_, j) => (j < 3 || j > 4 ? line : ground),
      GLAZE,
      15,
    ),
  )
  for (const s of [-1, 1])
    b.pipe(
      [V(x + s * r * 0.5, y, z + 0.1), V(x + s * r * 0.5, y + r * 0.5, z - 0.12)],
      0.018,
      0x4c2c20,
      WOOD,
      4,
    )
}

const cream = 0xe8dcc2,
  indigo = 0x24507a,
  celadon = 0x86ab95,
  iron = 0x53301f,
  rust = 0xb4532b
export function pottery(b, close) {
  if (!close) {
    for (let i = 0; i < 5; i++) {
      const c = [cream, rust, indigo, celadon, rust][i]
      b.lathe(
        (i - 2) * 0.86,
        1.313,
        0.37,
        [
          [0, 0.17],
          [0.42, 0.32],
          [0.78, 0.17],
        ],
        c,
        GLAZE,
        5,
      )
      if (i < 4)
        b.lathe(
          (i - 1.5) * 0.92,
          0.993,
          1.03,
          [
            [0, 0.13],
            [0.2, 0.25],
            [0.36, 0.17],
          ],
          [celadon, cream, indigo, rust][i],
          GLAZE,
          5,
        )
    }
    return
  }
  const shelf = 1.313
  vessel(b, -1.72, shelf, 0.36, 0.35, 0.8, 'moon', cream, 0x9a6a49, 12)
  vessel(b, -0.32, shelf, 0.36, 0.28, 1.08, 'vase', celadon, 0x7a4a34, 12)
  vessel(b, 1.06, shelf, 0.36, 0.36, 0.86, 'storage', iron, rust, 12)
  plate(b, -1.02, shelf, 0.32, 0.34, cream, indigo)
  plate(b, 0.36, shelf, 0.32, 0.33, celadon, iron)
  teapot(b, -0.86, 0.993, 1.02, 0.235, rust, -0.4)
  for (let i = 0; i < 2; i++)
    vessel(b, -0.24 + 0.27 * i, 0.993, 1.14 - 0.08 * i, 0.105, 0.18, 'cup', cream, rust, 8, 0x6d7a35)
  // Only the top bowl of a stack is hollow; the others show their rims.
  for (const [x, n, c, d] of [
    [-1.62, 3, indigo, cream],
    [0.56, 2, rust, celadon],
  ]) {
    const at = 0.993 + (n - 1) * 0.085
    for (let i = 0; i < n - 1; i++)
      b.lathe(
        x,
        0.993 + i * 0.085,
        1.0,
        [
          [0, 0.11],
          [0.03, 0.14],
          [0.2, 0.27],
          [0.21, 0.24],
        ],
        (_, j) => (j ? (i ? c : d) : 0x9a6a49),
        GLAZE,
        10,
      )
    vessel(b, x, at, 1.0, 0.275, 0.22, 'bowl', c, 0x9a6a49, 11, cream)
  }
  vessel(b, 1.08, 0.993, 1.06, 0.15, 0.5, 'bottle', cream, 0x9a6a49, 9)
  vessel(b, 1.46, 0.993, 0.98, 0.2, 0.4, 'moon', indigo, rust, 10)
  // Tall storage jars wait behind the counter, one still under its straw cap.
  for (const [i, x] of [-1.2, 1.3].entries()) {
    const h = 1.1 - 0.12 * i
    vessel(b, x, 0, -0.56, 0.42, h, 'storage', i ? 0x8a4a2b : iron, rust, 12)
    if (i)
      b.lathe(
        x,
        h - 0.03,
        -0.56,
        [
          [0, 0.33],
          [0.05, 0.31],
          [0.24, 0.05],
        ],
        (k) => (k % 2 ? 0xcf9b4e : 0xb27f3a),
        CLOTH,
        10,
      )
  }
}

// Paper lantern: waxed ribs, lacquered caps and a tassel.
export function paperLamp(b, shade, cap, tassel, steps = 10) {
  b.lathe(
    0,
    0,
    0,
    array(7, (j) => [(j - 3) * 0.112, [0.17, 0.24, 0.268, 0.276, 0.268, 0.24, 0.17][j]]),
    (_, j) => (j % 2 ? tint(shade, 0.7) : shade),
    LIGHT,
    steps,
  )
  for (const q of [-1, 1])
    b.lathe(
      0,
      0.372 * q - 0.036,
      0,
      [
        [0, 0.158],
        [0.072, 0.158],
      ],
      cap,
      WOOD,
      7,
    )
  b.pipe([V(0, -0.38, 0), V(0, -0.46, 0), V(0, -0.68, 0)], [0.012, 0.04, 0.05], tassel, CLOTH, 5)
}

// ---------------------------------------------------------------- vegetables
export const tops = (b, x, y, z, w, h, c, n = 2, lean = 0) => {
  for (let i = 0; i < n; i++) {
    const a = 0.5 + (i * PI) / n,
      u = V(w * cos(a), 0, w * sin(a)),
      base = V(x, y, z),
      up = V(0, h * cos(lean), -h * sin(lean))
    const corners = [
      base.clone().sub(u),
      base.clone().add(u),
      base.clone().add(u).add(up),
      base.clone().sub(u).add(up),
    ]
    quad(b, corners, V(0, 0.9, 0.43), tint(c, 0.9 + 0.2 * i), LEAF, i % 2 ? 0.502 : 0.002, 0.002, 0.496)
  }
}
function persimmon(b, x, y, z, r, c, steps = 6) {
  b.lathe(
    x,
    y,
    z,
    [
      [-0.78 * r, 0.5 * r],
      [-0.26 * r, 0.98 * r],
      [0.34 * r, 0.94 * r],
      [0.78 * r, 0.46 * r],
      [0.72 * r, 0.06 * r],
    ],
    (_, j) => tint(c, 0.82 + 0.09 * j),
    SKIN,
    steps,
  )
  const at = (a, k, h) => V(x + k * r * cos(a), y + h * r, z + k * r * sin(a))
  for (let i = 0; i < 2; i++)
    b.face(
      at(i * 1.57, 0.6, 0.76),
      at(i * 1.57 + 1.2, 0.12, 0.8),
      at(i * 1.57 + PI, 0.6, 0.76),
      at(i * 1.57 - 1.2, 0.12, 0.8),
      0x5d6b2c,
      SKIN,
    )
}
const eggplant = (b, p, l, r, turn) =>
  b.place(p.x, p.y, p.z, turn, () =>
    b.pipe(
      array(6, (i) => V(0.05 * sin(i * 0.8) * l, 0, ([0, 0.14, 0.24, 0.3, 0.76, 1][i] - 0.5) * l)),
      [0.2, 0.24, 0.66, 0.78, 1, 0.16].map((k) => k * r),
      (_, j) => (j < 3 ? 0x6d8a3a : 0x53306a),
      SKIN,
      6,
    ),
  )
const root = (b, p, l, r, c, crown, turn) =>
  b.place(p.x, p.y, p.z, turn, () => {
    b.pipe(
      array(5, (i) => V(0.03 * sin(i * 1.9) * l, 0, ([0, 0.1, 0.5, 0.8, 1][i] - 0.5) * l)),
      [0.5, 0.96, 0.92, 0.5, 0.05].map((k) => k * r),
      (_, j) => (j < 1 ? crown : c),
      SKIN,
      6,
    )
    b.place(0, 0, -0.47 * l, [-1.1, 0, 0], () => tops(b, 0, 0, 0, l * 0.2, l * 0.62, 0x7ea03f))
  })
// A tight pale heart sits in a skirt of five scalloped outer leaves.
export function cabbage(b, x, y, z, r) {
  b.lathe(
    x,
    y,
    z,
    [
      [-0.5, 0.6],
      [0.24, 0.84],
      [0.62, 0.6],
      [0.78, 0.12],
    ].map(([h, k]) => [h * r, k * r]),
    (i, j) => tint(0xb9cd80, (i % 2 ? 0.94 : 1.06) + 0.04 * j),
    SKIN,
    9,
  )
  b.skin(
    [
      [-0.76, 0.52, 0],
      [-0.12, 0.98, 0.1],
      [0.36, 0.98, 0.34],
    ].map(([h, k, wave]) =>
      array(15, (i) => {
        const a = (i * TAU) / 15 + x,
          e = i % 3 ? wave : 0
        return V(x + r * (k + 0.5 * e) * sin(a), y + r * (h + 0.4 * e), z + r * (k + 0.5 * e) * cos(a))
      }),
    ),
    (i, j) => tint(i % 3 ? 0x6f9a45 : 0x94b562, 0.86 + 0.16 * j),
    SKIN,
  )
}
const melon = (b, x, y, z, r, a = 0, b2 = 0x28512e) =>
  b.place(x, y, z, [0, a, 0.24], () =>
    b.lathe(
      0,
      0,
      0,
      array(6, (j) => [-r * 0.94 * cos((j * PI) / 5), Math.max(0.02, r * sin((j * PI) / 5))]),
      (i) => (i % 2 ? b2 : 0x86a94e),
      SKIN,
      12,
    ),
  )
function pumpkin(b, x, y, z, r, c) {
  b.lathe(
    x,
    y,
    z,
    [
      [-0.6 * r, 0.4 * r],
      [-0.3 * r, 0.94 * r],
      [0.12 * r, r],
      [0.5 * r, 0.7 * r],
      [0.52 * r, 0.16 * r],
    ],
    (i) => tint(c, i % 2 ? 0.74 : 1.12),
    SKIN,
    14,
    (p, a, j) => {
      const k = 1 + 0.06 * cos(7 * a) * (j > 0 ? 1 : 0)
      p.x *= k
      p.z *= k
    },
  )
  b.pipe(
    [V(x, y + 0.46 * r, z), V(x + 0.03, y + 0.78 * r, z + 0.02)],
    [0.12 * r, 0.08 * r],
    0x8a7a42,
    SKIN,
    5,
  )
}
function crate(b, w, h, d, c = 0x8f5a34) {
  b.box(0, 0.02, 0, w, 0.04, d, tint(c, 0.62), 0, WOOD)
  for (const s of [-1, 1]) {
    b.box(0, h * 0.5, s * (d * 0.5 - 0.02), w, h, 0.045, tint(c, s > 0 ? 1.1 : 0.86), 0, WOOD)
    b.box(s * (w * 0.5 - 0.022), h * 0.5 + 0.01, 0, 0.045, h + 0.02, d - 0.08, c, 0, WOOD)
  }
}
function tag(b, x, y, z, k = 1) {
  b.box(x, y, z, 0.03, 0.3 * k, 0.03, 0xc09355, 0, WOOD)
  b.box(x, y + 0.2 * k, z + 0.012, 0.24 * k, 0.16 * k, 0.025, 0xf0dfb8, 0, WOOD)
  const w = 0.012 * k
  for (let i = 0; i < 2; i++) {
    const u = x + (0.07 * i - 0.03) * k,
      v = y + 0.2 * k,
      h = (0.05 - 0.015 * i) * k
    b.face(
      V(u - w, v - h, z + 0.026),
      V(u + w, v - h, z + 0.026),
      V(u + w, v + h, z + 0.026),
      V(u - w, v + h, z + 0.026),
      0x3a2620,
      WOOD,
    )
  }
}
export function vegetables(b, close, front) {
  const bins = [0xe0641f, 0x4a2a5c, 0xf1ead2, 0xdf7a22]
  if (!close) {
    for (let j = 0; j < 4; j++) {
      const x = (j - 1.5) * 1.06
      b.place(x, 1.1, 0.86, [0.34, 0, 0], () => {
        b.box(0, 0.03, 0, 1.02, 0.18, 0.92, 0x8f5a34, 0, WOOD)
        for (let k = 0; k < 4; k++)
          b.ball((k % 2) * 0.46 - 0.23, 0.16, k < 2 ? -0.2 : 0.2, 0.25, 0.15, 0.2, bins[j], SKIN, 4)
      })
    }
    for (let k = 0; k < 4; k++)
      b.ball(
        (k - 1.5) * 1.02,
        1.62,
        0.18,
        0.27,
        0.26,
        0.26,
        [0x4e7a3a, 0x9fba62, 0xd0792c, 0x4e7a3a][k],
        SKIN,
        4,
      )
    return
  }
  for (let j = 0; j < 4; j++)
    b.place((j - 1.5) * 1.06, 1.12, 0.84, [0.36, 0, 0], () => {
      crate(b, 1.02, 0.17, 0.94)
      if (j === 0)
        for (let k = 0; k < 10; k++) {
          const low = k < 8
          persimmon(
            b,
            low ? ((k % 4) - 1.5) * 0.235 : (k - 8.5) * 0.25,
            low ? 0.16 : 0.31,
            low ? (k < 4 ? -0.22 : 0.17) : -0.03,
            0.128,
            tint(bins[0], 0.92 + 0.2 * vary(k)),
          )
        }
      if (j === 1)
        for (let k = 0; k < 6; k++)
          eggplant(
            b,
            V((k < 4 ? k - 1.5 : (k - 4.5) * 1.1) * 0.22, k < 4 ? 0.14 : 0.28, 0.03),
            0.68,
            0.115,
            0.12 * sin(k * 2.7),
          )
      if (j === 2)
        for (let k = 0; k < 5; k++)
          root(
            b,
            V((k < 4 ? k - 1.5 : 0) * 0.23, k < 4 ? 0.14 : 0.29, 0.06),
            0.76,
            0.1,
            bins[2],
            0xc4d08a,
            0.07 * sin(k * 3.1),
          )
      if (j === 3)
        for (let k = 0; k < 6; k++)
          root(
            b,
            V((k < 4 ? k - 1.5 : (k - 4.5) * 1.1) * 0.215, k < 4 ? 0.12 : 0.24, 0.1),
            0.66,
            0.088,
            tint(bins[3], 0.92 + 0.16 * vary(k, 2)),
            0x9b7a2c,
            0.1 * sin(k * 2.3),
          )
    })
  for (let j = 0; j < 4; j++) tag(b, (j - 1.5) * 1.06 + 0.3, 1.12, 1.35, 0.8)
  // Raised step: whole melons, cabbages and a pair of ribbed pumpkins.
  b.box(0, 1.33, 0.12, 4.2, 0.09, 0.56, 0x8a5533, 0.016, WOOD)
  for (const x of [-1.9, 0, 1.9]) b.box(x, 1.15, 0.12, 0.1, 0.32, 0.5, 0x54301f, 0, WOOD)
  melon(b, -1.72, 1.64, 0.12, 0.29, 0.5)
  melon(b, -1.12, 1.63, 0.16, 0.27, 2.2)
  for (let i = 0; i < 2; i++) cabbage(b, -0.42 + i * 0.62, 1.59, 0.14 + 0.05 * i, 0.27)
  pumpkin(b, 1.12, 1.53, 0.14, 0.27, 0xd9772a)
  pumpkin(b, 1.72, 1.55, 0.12, 0.29, 0x55703a)
  // Plaited garlic and drying chillies share a pole under the front rail.
  b.pipe([V(-2.12, front - 0.36, 0.98), V(2.12, front - 0.36, 0.98)], 0.026, 0xb98a4b, WOOD, 5)
  for (let i = 0; i < 2; i++) {
    const x = i ? -0.92 : -1.44,
      y = front - 0.4
    b.pipe([V(x, y + 0.06, 0.98), V(x, y - 0.6, 0.98)], 0.024, i % 2 ? 0xc9b06a : 0x7d5a2c, CLOTH, 4)
    for (let k = 0; k < 6; k++) {
      const h = y - 0.1 - 0.1 * k,
        s = k % 2 ? 1 : -1
      if (i % 2)
        b.lathe(
          x + s * 0.066,
          h,
          1.01,
          [
            [-0.07, 0.03],
            [-0.02, 0.078],
            [0.04, 0.05],
            [0.09, 0.012],
          ],
          0xf0e6d6,
          SKIN,
          6,
        )
      else
        b.pipe(
          [V(x, h, 1), V(x + s * 0.08, h - 0.03, 1.02), V(x + s * 0.12, h - 0.18, 1.03)],
          [0.03, 0.034, 0.004],
          0xc3281c,
          SKIN,
          4,
        )
    }
  }
}

// -------------------------------------------------------------------- cloth
const dyes = [0x2b4f78, 0xb84030, 0x6f8a5e, 0xd2922f, 0x6c3b56, 0x3f7d80]
const linen = 0xf2e4c6
export function bolt(b, x, y, z, r, l, c, stripe) {
  b.place(x, y, z, [PI / 2, 0, 0], () =>
    b.lathe(
      0,
      0,
      0,
      [
        [-l / 2, r],
        [l * 0.24, r],
        [l * 0.242, r],
        [l * 0.36, r],
        [l * 0.362, r],
        [l / 2, r * 0.97],
        ...[0.76, 0.56, 0.34].map((k) => [l / 2 + 0.004, r * k]),
        [l / 2 - 0.03, r * 0.28],
      ],
      (_, j) =>
        j === 2 || j === 3 ? stripe : j < 6 ? c : j === 9 ? 0x5a3622 : j % 2 ? tint(c, 1.4) : tint(c, 0.5),
      CLOTH,
      12,
    ),
  )
}
// Woven patterns are cut into the cells of the sheet, so their edges stay sharp.
const weaves = [
  (i, j, c) => (j > 7 && (i + j) % 2 ? linen : c),
  (i, j, c) => (i % 2 ? linen : c),
  (i, j, c) => (j === 7 || j === 9 ? linen : c),
  (i, j, c) => (j % 3 === 1 ? tint(c, 0.62) : c),
]
export function length(b, x, top, z, w, h, c, weave, cols = 5, rows = 11) {
  const phase = vary(x, 3) * 6
  const sheet = array(rows, (j) => {
    const t = j / (rows - 1)
    return array(cols + 1, (i) => {
      const u = i / cols - 0.5
      return V(
        x + u * w * (1 - 0.07 * t),
        top - h * t,
        z + (0.02 + 0.055 * t) * sin(u * 9 + phase) + 0.05 * t * t,
      )
    })
  })
  b.skin(sheet, (i, j) => weaves[weave](i, j, c), CLOTH, false, false)
}
// A robe spread over its pole, seen from the back: square sleeves hanging
// from a level shoulder, a contrasting collar and one band near each hem.
function robe(b, x, y, z, c, trim) {
  b.skin(
    [0, 0.3, 0.7, 1.08, 1.16, 1.28].map((h, j) =>
      array(6, (i) => V(x + (i / 5 - 0.5) * (0.5 + 0.03 * j), y - h, z + 0.008 * j * cos(i * 2.6))),
    ),
    (_, j) => (j === 3 ? trim : c),
    CLOTH,
    false,
    false,
  )
  for (const s of [-1, 1])
    b.skin(
      [0, 0.3, 0.5].map((h, j) =>
        array(4, (i) =>
          V(
            x + s * (0.265 + [0, 0.22, 0.36, 0.42][i]),
            y - h - 0.03 * (j && i),
            z - 0.012 + 0.012 * sin(i * 2 + j),
          ),
        ),
      ),
      (i) => (i === 2 ? trim : tint(c, 0.92)),
      CLOTH,
      false,
      false,
    )
  b.box(x, y - 0.03, z + 0.02, 0.26, 0.13, 0.05, trim, 0, CLOTH)
}
export function cloth(b, close, front) {
  if (!close) {
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 0.64
      b.box(x, 1.19, 0.86, 0.58, 0.4, 0.86, dyes[i], 0, CLOTH)
    }
    for (let i = 0; i < 4; i++)
      length(b, [-1.72, -1.06, 1.06, 1.72][i], front - 0.3, -0.1, 0.6, 1.7, dyes[i + 1], 2, 1, 3)
    return
  }
  const rail = front - 0.2
  b.pipe([V(-2.14, rail, -0.1), V(2.14, rail, -0.1)], 0.045, 0x54301f, WOOD, 7)
  for (const [i, x] of [-1.74, -1.1, 1.1, 1.74].entries())
    length(b, x, rail + 0.035, -0.1, 0.58, 1.86, dyes[[1, 0, 5, 3][i]], [1, 0, 2, 3][i])
  b.pipe([V(-0.9, rail - 0.24, -0.08), V(0.9, rail - 0.24, -0.08)], 0.034, 0xb98a4b, WOOD, 6)
  for (const s of [-1, 1])
    b.pipe([V(s * 0.6, rail, -0.09), V(s * 0.6, rail - 0.24, -0.08)], 0.014, 0xc9a25c, CLOTH, 4)
  robe(b, -0.06, rail - 0.2, -0.04, 0xd8694a, linen)
  // A pyramid of bolts, wound around wooden cores, beside the folded lengths.
  for (let i = 0; i < 7; i++) {
    const low = i < 4
    bolt(
      b,
      -1.72 + (low ? i : i - 3.5) * 0.43,
      low ? 1.2 : 1.56,
      0.84 + 0.05 * sin(i * 2.4),
      0.205,
      0.98,
      dyes[(i * 5 + 2) % 6],
      i % 2 ? linen : tint(dyes[(i + 1) % 6], 1.2),
    )
  }
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 4 - i; j++)
      b.box(
        0.42 + i * 0.7 + 0.02 * sin(j * 3),
        1.045 + j * 0.105,
        0.86 + 0.03 * sin(j * 4 + i),
        0.6,
        0.1,
        0.62,
        [dyes[(j * 2 + i) % 6], linen][(i + j) % 3 === 2 ? 1 : 0],
        0.036,
        CLOTH,
      )
  // The length being measured runs over the edge of the counter.
  const drop = [
    [0.52, 1.004],
    [1.1, 1.004],
    [1.39, 1.002],
    [1.43, 0.94],
    [1.46, 0.62],
    [1.47, 0.44],
    [1.475, 0.36],
  ]
  b.skin(
    drop.map(([z, y], j) => array(4, (i) => V(1.52 + i * 0.17, y, z + (j > 3 ? 0.014 * sin(i * 2) : 0)))),
    (i, j) => (j === 4 ? linen : 0x3f7d80),
    CLOTH,
    false,
    false,
  )
  b.box(1.79, 1.022, 0.74, 0.035, 0.02, 0.9, 0xd7a65c, 0, WOOD)
}

// --------------------------------------------------------------------- fish
// Lies on its flank along X, back towards -Z, with one eye to the sky.
export function fish(b, l, depth, [back, flank, belly, bars], n = 8, eye = true) {
  const plan = [
    [0, 0.12],
    [0.06, 0.5],
    [0.17, 0.84],
    [0.2, 0.88],
    [0.4, 1],
    [0.62, 0.78],
    [0.82, 0.36],
    [0.93, 0.18],
  ]
  b.skin(
    plan.map(([t, w]) =>
      array(n, (i) => {
        const a = (i * TAU) / n
        return V((t - 0.5) * l, depth * 0.52 * w ** 0.8 * sin(a), -depth * w * cos(a) + depth * 0.1 * t)
      }),
    ),
    (i, j) => {
      const c = cos((i * TAU) / n)
      const base = c > 0.5 ? (bars && j % 2 ? tint(back, 0.62) : back) : c > -0.3 ? flank : belly
      return j === 3 ? tint(base, 0.66) : base
    },
    SKIN,
  )
  const x = 0.43 * l,
    z = depth * 0.09
  for (const s of [-1, 1])
    b.face(
      V(x - 0.03 * l, 0, z),
      V(x + 0.06 * l, 0.01, z + s * depth * 0.42),
      V(x + 0.16 * l, 0.02, z + s * depth * 0.96),
      V(x + 0.085 * l, 0.006, z + s * depth * 0.2),
      tint(back, 0.9),
      SKIN,
    )
  b.face(
    V(-0.22 * l, 0, -depth * 0.86),
    V(-0.1 * l, 0.01, -depth * 1.36),
    V(0.12 * l, 0.01, -depth * 1.1),
    V(0.2 * l, 0, -depth * 0.62),
    tint(back, 0.8),
    SKIN,
  )
  if (n < 7) return
  b.tri(
    V(-0.27 * l, depth * 0.5, depth * 0.16),
    V(-0.1 * l, depth * 0.56, depth * 0.5),
    V(-0.13 * l, depth * 0.54, depth * 0.1),
    tint(back, 0.84),
    SKIN,
  )
  if (!eye) return
  const dot = (r, y, c) => {
    const p = array(6, (i) =>
      V(-0.405 * l + r * cos((i * TAU) / 6), y, -depth * 0.16 + r * sin((i * TAU) / 6)),
    )
    b.face(p[0], p[1], p[2], p[3], c, SKIN)
    b.face(p[0], p[3], p[4], p[5], c, SKIN)
  }
  dot(depth * 0.2, depth * 0.36, 0xf4e6b0)
  dot(depth * 0.12, depth * 0.375, 0x171519)
}
const mackerel = [0x2f5b6e, 0x9fb9bf, 0xeceae0, true],
  bream = [0xcf4a3a, 0xe88a70, 0xf7d8c4],
  salmon = [0x56707c, 0xb9c3c4, 0xf0e9de]
function prawn(b, x, y, z, k, turn) {
  b.place(x, y, z, turn, () => {
    b.pipe(
      array(7, (i) => V(k * (0.5 * cos(i * 0.42) - 0.2), 0, k * (0.5 * sin(i * 0.42) - 0.2))),
      [0.03, 0.12, 0.14, 0.13, 0.11, 0.08, 0.05].map((r) => r * k),
      (_, j) => (j % 2 ? 0xe2603a : 0xf3a07c),
      SKIN,
      5,
    )
    const tail = V(k * (0.5 * cos(2.52) - 0.2), 0, k * (0.5 * sin(2.52) - 0.2))
    for (const s of [0, 0.7])
      b.tri(
        tail,
        tail.clone().add(V(-k * 0.2, 0.01, -k * (0.04 + s * 0.1))),
        tail.clone().add(V(-k * 0.16, 0.01, -k * (0.18 + s * 0.1))),
        0xc8432a,
        SKIN,
      )
  })
}
// Crushed ice: a faceted crust heaped above the rim of its tray.
const ice = (b, w, d, y) =>
  b.skin(
    array(5, (j) =>
      array(8, (i) =>
        V((i / 7 - 0.5) * w, y + (i % 7 && j % 4 ? 0.045 + 0.05 * vary(i, j) : 0), (j / 4 - 0.5) * d),
      ),
    ),
    (i, j) => [0xf7fbfd, 0xdcebf2, 0xc9dee9][Math.floor(vary(i, j + 9) * 3)],
    SKIN,
    false,
    false,
  )
export function tub(b, x, y, z, r, h, c, liquid, n = 12) {
  b.lathe(
    x,
    y,
    z,
    [
      [0, r * 0.84],
      [h * 0.18, r * 0.88],
      [h * 0.19, r * 0.92],
      [h * 0.29, r * 0.93],
      [h * 0.3, r * 0.9],
      [h * 0.72, r * 0.97],
      [h * 0.73, r * 1.01],
      [h * 0.83, r * 1.02],
      [h, r * 1.01],
      [h, r * 0.92],
      [h * 0.86, r * 0.9],
    ],
    (i, j) =>
      j === 2 || j === 3 || j === 6 || j === 7 ? 0xc99a50 : j > 9 ? liquid : tint(c, i % 2 ? 1.08 : 0.84),
    WOOD,
    n,
  )
}
// Split open and hung by the tail: two golden fillets either side of a spine.
export function dried(b, x, y, z, k, c) {
  const edge = [
    [0.02, 0],
    [0.035, -0.1],
    [0.125, -0.24],
    [0.11, -0.42],
    [0.03, -0.55],
  ]
  for (const s of [-1, 1]) {
    b.skin(
      [
        edge.map(([, h]) => V(x, y + h * k, z + 0.02)),
        edge.map(([w, h]) => V(x + s * w * k, y + h * k, z - 0.02)),
      ],
      (i, j) => (j ? tint(c, 1.16) : tint(c, 0.62)),
      SKIN,
      true,
      false,
    )
    b.tri(
      V(x, y - 0.02, z),
      V(x + s * 0.1 * k, y + 0.09 * k, z),
      V(x + s * 0.02 * k, y + 0.05 * k, z),
      tint(c, 0.7),
      SKIN,
    )
  }
}
export function seafood(b, close, front) {
  if (!close) {
    for (let j = 0; j < 3; j++)
      b.place((j - 1) * 1.4, 1.1, 0.86, [0.4, 0, 0], () => {
        b.box(0, 0.04, 0, 1.34, 0.17, 0.94, 0x7f5031, 0, WOOD)
        b.box(0, 0.13, 0, 1.24, 0.05, 0.84, 0xe6f0f4, 0, SKIN)
        for (let k = 0; k < 4; k++)
          b.ball((k - 1.5) * 0.3, 0.19, 0, 0.11, 0.06, 0.36, [mackerel, bream, salmon][j][k % 2], SKIN, 4)
      })
    for (let i = 0; i < 3; i++) {
      const x = -1.1 + i * 0.6
      b.face(
        V(x, front - 0.95, 1),
        V(x + 0.12, front - 0.68, 1),
        V(x, front - 0.38, 1),
        V(x - 0.12, front - 0.68, 1),
        0xd08f4a,
        SKIN,
      )
    }
    return
  }
  for (let j = 0; j < 3; j++)
    b.place((j - 1) * 1.41, 1.14, 0.85, [0.42, 0, 0], () => {
      crate(b, 1.36, 0.16, 0.98, 0x7f5031)
      ice(b, 1.27, 0.9, 0.1)
      const lay = (x, z, turn, fn) => b.place(x, 0.19, z, turn, fn)
      if (j === 0)
        for (let k = 0; k < 5; k++)
          lay((k - 2) * 0.235, 0.02 * sin(k * 5), -PI / 2 + 0.14, () => fish(b, 0.8, 0.1, mackerel))
      if (j === 1)
        for (let k = 0; k < 3; k++) lay((k - 1) * 0.4, 0, -PI / 2 + 0.2, () => fish(b, 0.78, 0.18, bream))
      if (j === 2) {
        lay(0.02, -0.2, PI - 0.05, () => fish(b, 1.14, 0.17, salmon, 9))
        // Thick salmon steaks and a row of prawns fill the front of the tray.
        for (let k = 0; k < 3; k++)
          b.place(-0.46 + k * 0.23, 0.22, 0.24, [1.0, 0.25, 0], () =>
            b.lathe(
              0,
              0,
              0,
              [
                [-0.03, 0.12, 0.15],
                [0.03, 0.12, 0.15],
                [0.031, 0.108, 0.136],
                [0.032, 0.1, 0.126],
                [0.032, 0.03, 0.05],
                [0.032, 0.02, 0.03],
              ],
              (_, i) => [0x6f858f, 0x8fa3aa, 0xfbe3d0, 0xf2744a, 0xf58c62, 0xf9e6d4][i],
              SKIN,
              9,
            ),
          )
        for (let k = 0; k < 4; k++) prawn(b, 0.24 + k * 0.13, 0.2, 0.27, 0.26, 0.5 + 0.1 * sin(k * 4))
      }
    })
  for (let j = 0; j < 3; j++) tag(b, (j - 1) * 1.41 - 0.48, 1.16, 1.41, 0.85)
  // Split fish dry on a line under the awning; the live catch waits behind.
  b.pipe(
    [V(-2.12, front - 0.34, 0.98), V(0, front - 0.39, 0.98), V(2.12, front - 0.34, 0.98)],
    0.02,
    0xb98a4b,
    WOOD,
    4,
  )
  for (let i = 0; i < 8; i++)
    dried(b, -1.36 + i * 0.27, front - 0.42 + 0.012 * sin(i * 3), 1, 1, tint(0xd08f4a, 0.9 + 0.2 * vary(i)))
  for (const s of [-1, 1]) tub(b, s * 1.36, 0, -0.42, 0.46, 0.66, 0x9b6840, 0x3f6f7c, 12)
  for (let i = 0; i < 3; i++)
    b.place(1.36 + 0.06 * i, 0.62, -0.5 + 0.14 * i, 0.4 + i, () => fish(b, 0.56, 0.08, mackerel, 6))
}
