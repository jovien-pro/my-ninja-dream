import * as T from 'three'
import {
  V,
  Batch,
  array,
  group,
  clamp,
  mix,
  cos,
  sin,
  PI,
  TAU,
  tint,
  METAL,
  GOLD,
  WOOD,
  CLOTH,
} from './geo.js'
import { SKIN, vary } from './stallWares.js'
import { broth, hoop, noodles, noriSheet, oil, porkSlice, scallion, shoot, softEgg } from './ramenToppings.js'

const brass = 0xffb335,
  white = 0xfff0ce,
  black = 0x1b1827,
  red = 0xd63019
const pot = V(-0.455, 0.184, -0.065),
  bowl = V(0.169, 0.146, 0.069)
const gap = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
const arc = (b, x, y, z, r, w, c, mat = 0) =>
  b.place(x, y, z, [PI / 2, 0, 0], () => b.ring(0, 0, 0, r, r, w, c, mat, 40, 5))

// The extra cutting board hooks onto the front lip of the street counter.
// Its horizontal X axis runs towards decreasing world Z, along the seats.
function workbench(root, mat) {
  const b = new Batch()
  const cedar = [0xc67c40, 0xb96f36, 0xd48d4c, 0xc27537]
  for (const x of [-0.78, 0.78]) {
    // Turned legs under a squared shoulder, pegged into the rail.
    b.box(x, -0.17, 0.39, 0.1, 0.2, 0.1, 0x7d3a22, 0.012, WOOD)
    b.lathe(
      x,
      0,
      0.39,
      [
        [-1.235, 0.034],
        [-1.21, 0.046],
        [-1.13, 0.05],
        [-1.11, 0.038],
        [-0.7, 0.047],
        [-0.36, 0.05],
        [-0.33, 0.038],
        [-0.31, 0.056],
        [-0.27, 0.056],
      ],
      (_, j) => (j === 3 || j === 6 ? 0x5e2618 : 0x7d3a22),
      WOOD,
      14,
    )
    b.box(x, -0.087, 0, 0.089, 0.08, 1.12, 0x8e4524, 0.012, WOOD)
    b.pipe([V(x, -0.5, 0.36), V(x, -0.14, -0.06)], 0.026, 0x6b2f1d, WOOD, 6)
    b.lathe(
      x,
      -0.05,
      0.39,
      [
        [0, 0.013],
        [0.052, 0.013],
        [0.0535, 0.01],
      ],
      0x8a4a26,
      WOOD,
      12,
    )
  }
  b.pipe([V(-0.78, -0.52, 0.39), V(0.78, -0.52, 0.39)], 0.022, 0x6b2f1d, WOOD, 8)
  // Boards run between two end battens; each has its own tone and grain.
  for (let i = 0; i < 8; i++) {
    const z = (i - 3.5) * 0.136,
      c = tint(cedar[(i * 3) % 4], 0.95 + 0.12 * vary(i, 1))
    b.box(0, -0.031, z, 1.69, 0.062, 0.1335, c, 0.006, WOOD)
    for (let k = 0; k < 5; k++) {
      const x = 0.7 * (vary(i, k + 3) * 2 - 1),
        l = 0.1 + 0.16 * vary(i, k + 9),
        v = z + 0.05 * (vary(i, k + 15) * 2 - 1)
      b.face(
        V(x - l, 0.0006, v),
        V(x, 0.0006, v - 0.0022),
        V(x + l, 0.0006, v + 0.002),
        V(x, 0.0006, v + 0.0016),
        tint(c, 0.74),
        WOOD,
      )
    }
  }
  for (const s of [-1, 1]) {
    b.box(0.875 * s, -0.03, 0, 0.056, 0.066, 1.088, 0xa9602c, 0.006, WOOD)
    for (let i = 0; i < 4; i++)
      b.lathe(
        0.875 * s,
        0.002,
        (i - 1.5) * 0.272,
        [
          [0, 0.011],
          [0.002, 0.009],
        ],
        0x5e2618,
        WOOD,
        8,
      )
    b.box(0.916 * s, 0.006, 0, 0.039, 0.037, 1.085, 0x662a21, 0.009, WOOD)
    b.box(0, 0.006, 0.531 * s, 1.83, 0.038, 0.033, 0x662a21, 0.009, WOOD)
    b.box(0, 0.0235, 0.531 * s, 1.8, 0.004, 0.008, 0xf6b44d, 0, GOLD)
  }
  stove(b)
  servingBowl(b)
  // Ingredients sit in porcelain dishes to the right of the cutting board.
  for (const z of [-0.2, 0.193]) {
    b.lathe(
      0.664,
      0,
      z,
      [
        [0.001, 0.08],
        [0.014, 0.084],
        [0.02, 0.118],
        [0.041, 0.147],
        [0.045, 0.15],
        [0.0475, 0.148],
        [0.0476, 0.1475],
        [0.044, 0.142],
        [0.0438, 0.1415],
        [0.026, 0.116],
        [0.0258, 0.1155],
        [0.0252, 0.111],
        [0.0251, 0.1105],
        [0.024, 0.04],
      ],
      (_, j) => (j === 4 || j === 5 || j === 10 || j === 11 ? 0x285384 : white),
      0,
      40,
    )
  }
  // Glazed spice jars under turned wooden lids.
  for (let i = 0; i < 3; i++) {
    const x = -0.063 + i * 0.149,
      c = [0x82312a, 0x1f5669, 0x5c6b2c][i]
    b.lathe(
      x,
      0,
      -0.422,
      [
        [0, 0.044],
        [0.006, 0.05],
        [0.03, 0.065],
        [0.034, 0.0665],
        [0.0342, 0.0668],
        [0.06, 0.071],
        [0.088, 0.068],
        [0.0882, 0.0676],
        [0.108, 0.058],
        [0.126, 0.044],
        [0.132, 0.043],
      ],
      (_, j) => (j > 3 && j < 7 ? white : c),
      0,
      26,
    )
    b.lathe(
      x,
      0.13,
      -0.422,
      [
        [0, 0.049],
        [0.012, 0.05],
        [0.017, 0.045],
        [0.021, 0.016],
        [0.027, 0.012],
        [0.036, 0.018],
        [0.043, 0.015],
        [0.046, 0.003],
      ],
      0xb0703a,
      WOOD,
      18,
    )
    // Brushed mark on the front of each label: one, two or three strokes.
    for (let k = 0; k <= i; k++) {
      const a = (k - i / 2) * 0.3
      b.pipe(
        [0.046, 0.06, 0.077].map((y, j) =>
          V(x + 0.0708 * sin(a + 0.03 * j), y, -0.422 + 0.0708 * cos(a + 0.03 * j)),
        ),
        [0.003, 0.0036, 0.0022],
        c,
        0,
        5,
      )
    }
  }
  // A rolled belly, partly carved, waits on its own small board.
  b.place(0.5, 0, -0.44, -0.05, () => {
    b.box(0, 0.012, 0, 0.36, 0.022, 0.15, 0xdfae6c, 0.006, WOOD)
    b.place(-0.09, 0.074, 0, [0, 0, PI / 2], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-0.072, 0.03],
          [-0.068, 0.048],
          [-0.05, 0.053],
          [0.05, 0.053],
          [0.066, 0.052],
        ],
        (i, j) => tint(0x7b3b1e, j % 2 ? 1.12 : 0.92),
        SKIN,
        22,
      )
      for (let i = 0; i < 4; i++)
        b.place(0, -0.05 + i * 0.032, 0, [PI / 2, 0, 0], () =>
          b.ring(0, 0, 0, 0.054, 0.054, 0.0022, 0xf0dcb4, CLOTH, 20, 4),
        )
      b.place(0, -0.069, 0, 0, () => porkSlice(b, 0.052))
    })
    for (let i = 0; i < 3; i++)
      b.place(0.03 + i * 0.042, 0.056 - 0.004 * i, 0.012 + 0.005 * i, [0.38, 0, -0.42 + 0.05 * i], () =>
        porkSlice(b, 0.052),
      )
  })
  // Spare chopsticks on a glazed rest.
  b.lathe(
    -0.457,
    0,
    0.399,
    [
      [0, 0.03, 0.088],
      [0.012, 0.032, 0.092],
      [0.027, 0.022, 0.082],
      [0.03, 0.01, 0.06],
    ],
    0x2f6f73,
    SKIN,
    18,
  )
  for (const z of [0.378, 0.42]) {
    const at = (t) => V(-0.733 + 0.485 * t, 0.044 - 0.023 * t, z)
    b.pipe([at(0), at(0.02), at(0.36)], [0.004, 0.0118, 0.0104], 0x8e1f17, SKIN, 10)
    b.pipe([at(0.36), at(0.98), at(1)], [0.0104, 0.0058, 0.002], 0xf4bc70, WOOD, 10)
    b.pipe([at(0.33), at(0.35)], 0.0112, brass, GOLD, 10)
  }
  b.mesh(root, mat)
}

// Charcoal glows under a trivet; the iron pot has forged ears and wooden grips.
function stove(b) {
  b.place(pot.x, 0, pot.z, 0, () => {
    b.lathe(
      0,
      0,
      0,
      [
        [0, 0.272],
        [0.014, 0.276],
        [0.022, 0.27],
        [0.024, 0.25],
        [0.012, 0.24],
      ],
      black,
      METAL,
      40,
    )
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU,
        r = 0.196 + 0.022 * sin(i * 2.3),
        w = 0.021 + 0.009 * vary(i, 1)
      b.place(r * sin(a), 0.022, r * cos(a), [0.4 * sin(i), i * 1.7, 0.3 * cos(i * 2)], () =>
        b.lathe(
          0,
          0,
          0,
          [
            [-0.012, w * 0.7],
            [0.004, w],
            [0.018, w * 0.66],
            [0.024, w * 0.2],
          ],
          i % 5 > 2 ? 0x2b2227 : tint(0xf4500e, 0.7 + 0.35 * vary(i, 2)),
          i % 5 > 2 ? 0 : 25,
          7,
        ),
      )
    }
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + 0.5
      b.pipe(
        [
          V(0.272 * sin(a), 0.012, 0.272 * cos(a)),
          V(0.274 * sin(a), 0.052, 0.274 * cos(a)),
          V(0.22 * sin(a), 0.062, 0.22 * cos(a)),
        ],
        0.011,
        0x2a2e36,
        METAL,
        6,
      )
    }
    b.lathe(
      0,
      0,
      0,
      [
        [0.054, 0.17],
        [0.056, 0.206],
        [0.066, 0.24],
        [0.084, 0.26],
        [0.1, 0.267],
        [0.1002, 0.271],
        [0.108, 0.272],
        [0.1082, 0.268],
        [0.15, 0.27],
        [0.184, 0.268],
        [0.187, 0.276],
        [0.196, 0.279],
        [0.204, 0.274],
        [0.206, 0.262],
        [0.202, 0.253],
        [0.18, 0.248],
        [0.14, 0.246],
      ],
      (i, j) =>
        j > 9 && j < 14
          ? 0x6b7380
          : j === 5 || j === 6
            ? 0x596270
            : j > 13
              ? 0x4a4f59
              : tint(0x343f4e, 0.94 + 0.1 * vary(i, j)),
      METAL,
      44,
    )
    for (const s of [-1, 1]) {
      for (const z of [-0.078, 0.078]) {
        b.box(0.272 * s, 0.158, z, 0.016, 0.05, 0.036, brass, 0.004, GOLD)
        b.ball(0.281 * s, 0.158, z, 0.006, 0.006, 0.006, 0xffd77a, GOLD, 6)
      }
      b.pipe(
        array(11, (i) => {
          const t = i / 10,
            u = (t - 0.5) * 2
          return V(s * (0.274 + 0.07 * (1 - u ** 4)), 0.158 + 0.018 * (1 - u ** 4), 0.078 * u)
        }),
        0.0095,
        brass,
        GOLD,
        8,
      )
      b.pipe(
        [-0.052, -0.045, 0, 0.045, 0.052].map((z) => V(0.3435 * s, 0.1755, z)),
        [0.012, 0.017, 0.0195, 0.017, 0.012],
        0x783c21,
        WOOD,
        12,
      )
    }
  })
}

// Sumi's lacquered bowl with a cream lining, white scallops and a dark foot.
function servingBowl(b) {
  b.place(bowl.x, 0, bowl.z, 0, () => {
    b.box(0, 0.004, 0, 0.563, 0.008, 0.6, 0x1c4163, 0.003, CLOTH)
    for (const s of [-1, 1]) {
      for (const o of [0.262, 0.25]) b.box(s * o, 0.0082, 0, 0.004, 0.0008, 0.598, 0xe2a04c, 0, CLOTH)
      for (let i = 0; i < 24; i++)
        b.tri(
          V(-0.276 + i * 0.024, 0.006, 0.298 * s),
          V(-0.266 + i * 0.024, 0.006, 0.298 * s),
          V(-0.271 + i * 0.024, 0.002, 0.316 * s),
          0xe2a04c,
          CLOTH,
        )
    }
    hoop(
      b,
      [
        [0.008, 0.138],
        [0.01, 0.142],
        [0.03, 0.137],
        [0.034, 0.146],
        [0.0342, 0.147],
        [0.044, 0.182],
        [0.062, 0.214],
        [0.0622, 0.2145],
        [0.066, 0.219],
        [0.0662, 0.2195],
        [0.088, 0.2435],
        [0.112, 0.262],
        [0.137, 0.2755],
        [0.1372, 0.2765],
        [0.1412, 0.2785],
        [0.1414, 0.278],
        [0.165, 0.2865],
        [0.177, 0.2885],
        [0.183, 0.2855],
        [0.184, 0.2795],
        [0.181, 0.2745],
      ],
      (_, j) =>
        j < 4
          ? 0x2a1614
          : j === 7 || j === 8 || j === 13 || j === 14
            ? 0xf0b954
            : j < 16
              ? 0xc42a18
              : 0xd63019,
      SKIN,
      56,
    )
    hoop(
      b,
      [
        [0.181, 0.2745],
        [0.165, 0.266],
        [0.13, 0.25],
      ],
      white,
      0,
      56,
    )
    // Scallops are thin ribbons laid on the curve of the wall.
    for (let i = 0; i < 24; i++) {
      const wall = (y) =>
        y < 0.088
          ? mix(0.2195, 0.2435, (y - 0.0662) / 0.0218)
          : y < 0.112
            ? mix(0.2435, 0.262, (y - 0.088) / 0.024)
            : mix(0.262, 0.2755, (y - 0.112) / 0.025)
      for (const [low, high] of [
        [0.074, 0.128],
        [0.074, 0.104],
      ])
        b.skin(
          [0, 0.0062].map((w) =>
            array(9, (k) => {
              const t = k / 4 - 1,
                size = (high - 0.074) / 0.054
              const a = ((i + 0.5 * size * t) / 24) * TAU,
                y = low + (high - low - w) * Math.sqrt(Math.max(0, 1 - t * t))
              const r = wall(y) + 0.0014
              return V(r * sin(a), y, r * cos(a))
            }),
          ),
          white,
          0,
          true,
          false,
        )
    }
  })
}

function garnish(parent, mat, type) {
  const b = new Batch()
  if (type === 'egg') softEgg(b, 32)
  else if (type === 'nori')
    for (let i = 0; i < 3; i++)
      b.place((i - 1) * 0.032, 0.009 + i * 0.007, 0, [-0.21, 0.29 * (1 - i), 0], () =>
        noriSheet(b, 0.118, 0.183),
      )
  else noodles(b, { points: 19, sides: 6 })
  return b.mesh(parent, mat)
}

function tools(root, mat) {
  const b = new Batch()
  const tool = group(root)
  tool.name = 'Ustensile'
  // Woven spider strainer. Its open mesh lets the cook see the soup below.
  const dip = (r) => -0.063 + 0.063 * (r / 0.112) ** 2
  for (let i = 1; i <= 5; i++) arc(b, 0, dip(i * 0.0205), 0, i * 0.0205, 0.0019, 0xe2e7ea, METAL)
  for (let i = 0; i < 9; i++)
    b.place(0, 0, 0, (i / 9) * PI, () => {
      b.pipe(
        array(13, (j) => V((j - 6) * 0.0187, dip((j - 6) * 0.0187) + 0.0022 * (j % 2 ? 1 : -1), 0)),
        0.0018,
        0xf4f1e6,
        METAL,
        4,
      )
    })
  arc(b, 0, 0, 0, 0.112, 0.0062, brass, GOLD)
  const base = V(-0.029, 0, 0.106),
    end = V(-0.154, 0.186, 0.48)
  const along = (t) => base.clone().lerp(end, t)
  for (const s of [-1, 1]) b.pipe([V(-0.029 + 0.042 * s, 0, 0.101), along(0.2)], 0.0055, 0xbec5ce, METAL, 6)
  b.pipe([base, along(0.42)], [0.008, 0.0095], 0xbec5ce, METAL, 10)
  // Turned grip, swelling where the palm closes, with a hanging loop.
  b.pipe(
    [0.4, 0.44, 0.52, 0.7, 0.88, 0.96, 1].map(along),
    [0.0165, 0.0195, 0.0205, 0.0255, 0.0225, 0.0265, 0.012],
    0x9a4326,
    WOOD,
    14,
  )
  b.pipe([along(0.385), along(0.43)], [0.0165, 0.0215], brass, GOLD, 14)
  for (const t of [0.56, 0.585]) b.pipe([along(t), along(t + 0.008)], 0.0232, 0x5e2618, WOOD, 14)
  b.pipe(
    array(9, (i) =>
      along(1).add(V(-0.012 + 0.016 * cos((i / 8) * TAU + PI), 0.024 + 0.02 * sin((i / 8) * TAU), 0.026)),
    ),
    0.0032,
    red,
    CLOTH,
    5,
  )
  const sieve = b.mesh(tool, mat)
  const reach = V(0.21, 0.341, 0.311)
  const sticks = [-1, 1].map(() => {
    const at = (t) => reach.clone().multiplyScalar(t)
    b.pipe([0, 0.02, 0.66].map(at), [0.0035, 0.0058, 0.0112], 0xf4c57a, WOOD, 12)
    b.pipe([0.66, 0.67, 0.97, 1].map(at), [0.0112, 0.0125, 0.0148, 0.006], 0x8e1f17, SKIN, 12)
    for (const [t, w] of [
      [0.7, 0.012],
      [0.9, 0.024],
      [0.94, 0.008],
    ])
      b.pipe([at(t), at(t + w)], 0.0152, brass, GOLD, 12)
    return b.mesh(tool, mat)
  })
  // Turned shaker held upside down: pierced brass cap below, glazed body above.
  b.lathe(
    0,
    0,
    0,
    [
      [-0.012, 0.012],
      [-0.011, 0.028],
      [-0.004, 0.036],
      [0.018, 0.038],
      [0.022, 0.034],
    ],
    brass,
    GOLD,
    26,
  )
  for (let i = 0; i < 7; i++)
    b.lathe(
      i ? 0.018 * sin(i) : 0,
      -0.0135,
      i ? 0.018 * cos(i) : 0,
      [
        [0, 0.0034],
        [0.002, 0.0034],
      ],
      black,
      0,
      6,
    )
  b.lathe(
    0,
    0,
    0,
    [
      [0.02, 0.034],
      [0.036, 0.036],
      [0.05, 0.05],
      [0.066, 0.058],
      [0.0662, 0.0584],
      [0.074, 0.06],
      [0.0742, 0.0598],
      [0.11, 0.0615],
      [0.146, 0.0605],
      [0.1462, 0.0609],
      [0.154, 0.0598],
      [0.1542, 0.0594],
      [0.172, 0.053],
      [0.186, 0.036],
      [0.191, 0.012],
    ],
    (_, j) => (j === 4 || j === 5 || j === 9 || j === 10 ? 0xf0b954 : 0x2f7d73),
    0,
    30,
  )
  const shaker = b.mesh(tool, mat)
  return { tool, sieve, sticks, shaker }
}

function soup(root, mat, p, radius, hot, side) {
  const basin = group(root, p.x, p.y, p.z)
  const b = new Batch()
  b.place(0, -0.0015, 0, 0, () => broth(b, radius, hot ? 0x8f4214 : 0x9a4312, hot ? 0xc97d2c : 0xc8691f, 52))
  if (!hot) {
    // Pork and bamboo shoots rest on the wall of the bowl, clear of the three
    // places the cook has to reach.
    b.place(-0.128 * side, 0.034, -0.166, [0.62, 0.3 * side, 0.2 * side], () => porkSlice(b, 0.066))
    b.place(-0.026 * side, 0.036, -0.198, [0.74, 0, 0.06 * side], () => porkSlice(b, 0.064))
    for (let i = 0; i < 4; i++)
      b.place(
        0.196 * side,
        0.012 + 0.004 * (i % 2),
        -0.03 + 0.027 * i,
        [0.06, (0.24 - 0.1 * i) * side, 0.24 * side],
        () => shoot(b, 0.09),
      )
  }
  b.mesh(basin, mat)
  // Two rotating sets of glossy droplets run around the liquid surface.
  const films = [0, 1].map((j) => {
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4 + j,
        r = radius * (0.26 + 0.62 * Math.abs(sin(i * 42 + j)))
      const s = 0.008 + 0.006 * cos(i * 63.3)
      oil(b, sin(a) * r, 0.0005, cos(a) * r, s, i % 4 ? 0xf2a02e : 0xffcf6b)
    }
    return b.mesh(basin, mat)
  })
  const ripple = new T.Mesh(
    new T.RingGeometry(0.93, 1, 48),
    new T.MeshBasicMaterial({
      color: 0xffeb9f,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  ripple.rotation.x = -PI / 2
  basin.add(ripple)
  let wave = 1
  return {
    splash() {
      wave = 0
    },
    update(dt, t) {
      wave = clamp(wave + dt * 1.35)
      ripple.visible = wave < 1
      ripple.position.y = 0.006
      ripple.scale.setScalar(0.015 + wave * (radius - 0.022))
      ripple.material.opacity = (1 - wave) * 0.85
      films[0].rotation.y = t * 0.27
      films[1].rotation.y = -t * 0.39
      basin.position.y = p.y + 0.002 * sin(t * 4)
    },
  }
}

function vapour(root) {
  const mat = new T.ShaderMaterial({
    uniforms: { at: { value: 0 } },
    depthWrite: false,
    transparent: true,
    side: T.DoubleSide,
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float at;varying vec2 v;void main(){
      float y=v.y, x=v.x-.5+.13*sin(y*8.-at*2.6+v.x*3.);
      float l=1.-smoothstep(.0,.13+.17*y,abs(x));
      float a=l*smoothstep(0.,.24,y)*(1.-y)*(.26+.08*sin(at*4.-y*10.));
      gl_FragColor=vec4(1.,.88,.70,a);
    }`,
  })
  const shape = new T.PlaneGeometry(0.154, 0.41)
  for (const p of [pot, bowl])
    for (const i of [-1, 0, 1]) {
      const haze = new T.Mesh(shape, mat)
      haze.position.copy(p).add(V(0.13 * i, 0.192 + 0.026 * i, -0.063 + i * 0.049))
      haze.rotation.x = -0.19
      root.add(haze)
    }
  return (t) => (mat.uniforms.at.value = t)
}

function guide(root, color) {
  const ring = new T.Mesh(
    new T.RingGeometry(0.932, 1, 60),
    new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
  )
  ring.rotation.x = -PI / 2
  root.add(ring)
  return ring
}

export function ramen3D({ scene, celMat, camera, bell }, seed = 0) {
  const root = group(scene, -2.58, 1.278, 8.04)
  root.name = 'Cuisine de Sumi'
  root.rotation.y = PI / 2
  workbench(root, celMat)
  const { tool, sieve, sticks, shaker } = tools(root, celMat)
  const soups = [
    soup(root, celMat, pot, 0.251, true),
    soup(root, celMat, bowl, 0.257, false, seed % 2 ? -1 : 1),
  ]
  const steam = vapour(root)
  const target = guide(root, 0xffbb29),
    cursor = guide(root, 0x68f9ff)
  target.name = 'Destination'
  target.material.color.multiplyScalar(2.6)
  cursor.material.color.multiplyScalar(1.9)
  const b = new Batch()
  b.lathe(
    0,
    0,
    0,
    [
      [0, 0.003],
      [0.057, 0.042],
      [0.083, 0.022],
    ],
    brass,
    25,
    4,
  )
  const arrow = b.mesh(root, celMat)
  const sources = [pot.clone(), V(0.664, 0.028, -0.2), V(0.664, 0.028, 0.193)]
  const side = seed % 2 ? -1 : 1
  const drops = [
    bowl.clone(),
    bowl.clone().add(V(-0.112 * side, 0.022, 0.021)),
    bowl.clone().add(V(0.104 * side, 0.035, -0.138)),
  ]
  const foods = ['noodles', 'egg', 'nori'].map((type, i) => {
    const mesh = garnish(root, celMat, type)
    mesh.position.copy(sources[i])
    return mesh
  })
  const spots = [
    [0.11, 0.043],
    [0.034, 0.149],
    [-0.086, -0.113],
  ].map(([x, z]) => bowl.clone().add(V(x * side, 0.066, z)))
  // Spring onion rings are individual pieces thrown from the shaker and settling
  // under gravity. Keep them batched in small pinches instead of adding lights.
  const greens = array(15, (i) => {
    scallion(b, 0.0205, i % 2 ? 0x59a932 : 0x35802a, 14)
    const ring = b.mesh(root, celMat)
    ring.visible = false
    const a = 2.4 * i
    const end = spots[Math.floor(i / 5)]
      .clone()
      .add(V(sin(a) * 0.033, -0.027 + 0.009 * sin(i), cos(a) * 0.031))
    return { ring, end, velocity: V(), age: -1 }
  })
  const oldFov = camera.fov,
    oldPosition = camera.position.clone(),
    oldRotation = camera.quaternion.clone()
  const hand = sources[0].clone(),
    velocity = V(),
    pendulum = V(),
    offset = V(),
    toss = V()
  const cameraTarget = V(),
    cameraOffset = V()
  let phase = 0,
    carrying = false,
    stir = 0,
    depth = 0,
    falling = -1,
    seasoning = 0,
    finish = 0,
    retry = 0
  let cleared = false
  const tolerance = () => (phase === 0 ? 0.178 : phase === 3 ? 0.089 : 0.122)
  const aim = () =>
    phase === 3 ? spots[Math.floor(seasoning / 5)] : carrying ? drops[phase] : sources[phase]

  function frameCamera() {
    const close = finish * finish * (3 - 2 * finish)
    const height = Math.max(1.31, 1.968 / camera.aspect)
    const fov = (2 * Math.atan(height / (2 * 1.52)) * 180) / PI
    camera.fov = mix(fov, Math.max(31, (2 * Math.atan(0.805 / (2 * 0.95 * camera.aspect)) * 180) / PI), close)
    cameraTarget.set(mix(0, bowl.x, close), 0.148, mix(0.005, bowl.z, close))
    cameraOffset.set(0, mix(1.203, 0.538, close), mix(0.928, 0.779, close)).add(cameraTarget)
    root.localToWorld(cameraOffset)
    root.localToWorld(cameraTarget)
    camera.position.copy(cameraOffset)
    camera.lookAt(cameraTarget)
    camera.updateProjectionMatrix()
  }

  function stepHand(dt, input) {
    const x = input.x || 0,
      z = -(input.y || 0)
    const dist = Math.max(1, Math.hypot(x, z))
    const speed = phase === 3 ? 0.42 : phase > 0 && gap(hand, aim()) < 0.18 ? 0.52 : 0.79
    const drag = 1 - Math.exp(-dt * 17)
    const vx = velocity.x,
      vz = velocity.z
    velocity.x += ((x / dist) * speed - vx) * drag
    velocity.z += ((z / dist) * speed - vz) * drag
    const px = hand.x,
      pz = hand.z
    hand.x = clamp(px + velocity.x * dt, -0.75, 0.79)
    hand.z = clamp(pz + velocity.z * dt, -0.387, 0.396)
    // The suspended topping lags behind the hand, then swings to rest.
    pendulum.x -= 0.54 * (velocity.x - vx)
    pendulum.z -= 0.54 * (velocity.z - vz)
    pendulum.addScaledVector(offset, -160 * dt).multiplyScalar(Math.exp(-dt * 9))
    offset.addScaledVector(pendulum, dt).clampLength(0, 0.044)
    return Math.hypot(hand.x - px, hand.z - pz)
  }

  function garnishStep(dt, distance, held) {
    if (!held || gap(hand, aim()) >= tolerance()) return
    // Each pass leaves a pinch of spring onions. Moving across the bowl
    // produces a denser shower than waiting in one spot.
    let amount = distance * 74 + dt * 9
    while (amount > 1e-8 && seasoning < 15) {
      const i = Math.floor(seasoning)
      const g = greens[i]
      if (g.age < 0) {
        g.age = 0
        g.ring.position.copy(hand).setY(0.34)
        const v = g.velocity.copy(g.end).sub(g.ring.position).divideScalar(0.29)
        v.y += 0.5 * 8 * 0.29
        g.ring.visible = true
        if (i % 5 === 0) bell(520 + i * 23)
      }
      const next = Math.min(i + 1, seasoning + amount)
      amount -= next - seasoning
      seasoning = next
      if (seasoning % 5 === 0) break
    }
    if (seasoning === 15) phase = 4
  }

  function simulate(dt, input) {
    if (phase === 4) {
      finish = clamp(finish + dt * 0.61)
      return
    }
    const distance = stepHand(dt, input)
    const held = input.held
    const near = gap(hand, aim()) < tolerance()
    retry = Math.max(0, retry - dt)
    if (phase === 3) return garnishStep(dt, distance, held)
    const meal = foods[phase]
    if (falling >= 0) {
      falling += dt
      const floor = drops[phase].y
      meal.position.addScaledVector(toss, dt)
      meal.position.y -= 4 * dt * dt
      toss.y -= 8 * dt
      if (meal.position.y <= floor) {
        meal.position.copy(drops[phase])
        if (phase === 0) meal.scale.set(1.52, 1, 1.52)
        if (phase === 2) meal.rotation.set(0.87, 0.27 * side, 0)
        else meal.rotation.set(0, phase === 1 ? 0.49 * side : 0, 0)
        soups[1].splash()
        bell(440 + phase * 93)
        phase++
        carrying = false
        depth = 0
        falling = -1
        velocity.setScalar(0)
        pendulum.setScalar(0)
        offset.setScalar(0)
      }
      return
    }
    if (!carrying) {
      const dip = held && near
      depth += ((dip ? 1 : 0) - depth) * (1 - Math.exp(-dt * 18))
      if (dip) {
        if (!phase) stir = clamp(stir + distance / 0.66)
        if ((phase !== 0 || stir === 1) && depth > 0.84) {
          carrying = true
          soups[0].splash()
          bell(330 + phase * 40)
          retry = 0
          pendulum.setScalar(0)
          offset.setScalar(0)
        }
      }
    }
    if (carrying) {
      depth *= Math.exp(-dt * 15)
      meal.position.x = mix(meal.position.x, hand.x + offset.x, 1 - Math.exp(-dt * 26))
      meal.position.z = mix(meal.position.z, hand.z + offset.z, 1 - Math.exp(-dt * 26))
      meal.position.y = mix(0.345, sources[phase].y, depth)
      meal.rotation.z = offset.x * 4
      meal.rotation.x = -offset.z * 4
      if (!held || input.released) {
        if (gap(meal.position, drops[phase]) < tolerance() + 0.025 || gap(hand, drops[phase]) < tolerance()) {
          falling = 0
          // A slight toss toward the centre of the marked area leaves the
          // ingredient in free flight for the last part of the transfer.
          toss.copy(drops[phase]).sub(meal.position).divideScalar(0.265)
          toss.y += 4 * 0.265
        } else {
          // A dropped ingredient is returned to the kitchen side, never lost.
          meal.position.copy(sources[phase])
          meal.rotation.set(0, 0, 0)
          carrying = false
          depth = 0
          retry = 1.35
          bell(144)
        }
      }
    }
  }

  function render(t, dt) {
    frameCamera()
    steam(t)
    for (const soup of soups) soup.update(dt, t)
    if (!phase && !carrying) {
      foods[0].rotation.y = t * 0.575 + stir * 8
      foods[0].position.y = pot.y + 0.005 * sin(4 * t)
    }
    for (const g of greens) {
      if (g.age < 0 || g.age >= 0.29) continue
      g.age += dt
      g.ring.position.addScaledVector(g.velocity, dt)
      g.ring.position.y -= 4 * dt * dt
      g.velocity.y -= 8 * dt
      g.ring.rotation.set(g.age * 12, g.age * 4, g.age * 5)
      if (g.age >= 0.29) {
        g.ring.position.copy(g.end)
        g.ring.rotation.set(0.21 * cos(g.age * 40), t, 0.18)
      }
    }
    const active = phase !== 4
    tool.visible = target.visible = cursor.visible = arrow.visible = active
    if (!active) return
    const goal = aim()
    const near = gap(hand, goal) < tolerance()
    const insidePot = gap(hand, pot) < 0.273,
      insideBowl = gap(hand, bowl) < 0.283
    const floor = insidePot ? 0.211 : insideBowl ? 0.206 : hand.x > 0.51 ? 0.075 : 0.015
    const lowered = !phase ? pot.y + 0.016 : sources[phase]?.y + 0.044
    tool.position.copy(hand).setY(phase === 3 ? 0.349 : mix(!phase ? 0.345 : 0.37, lowered, depth))
    tool.rotation.set(0.07 * velocity.z, 0, -0.08 * velocity.x)
    sieve.visible = phase === 0
    sieve.rotation.z = falling < 0 ? 0 : -clamp(falling * 8) * 1.44
    shaker.visible = phase === 3
    if (phase === 3) shaker.rotation.z = 0.23 * sin(t * 24) * Number(near)
    for (const [i, stick] of sticks.entries()) {
      stick.visible = phase === 1 || phase === 2
      stick.position.x = (i * 2 - 1) * (carrying && falling < 0 ? 0.041 : 0.085)
      stick.rotation.z = (i * 2 - 1) * (carrying && falling < 0 ? 0.09 : 0.21)
    }
    cursor.position.copy(hand).setY(floor)
    cursor.scale.setScalar(!phase ? 0.087 : 0.065)
    cursor.visible = falling < 0
    target.visible = arrow.visible = falling < 0
    target.position.copy(goal).setY(phase === 3 ? 0.226 : carrying ? 0.209 : !phase ? 0.204 : 0.094)
    target.scale.setScalar(tolerance() * (1 + 0.035 * sin(5 * t)))
    arrow.position.copy(target.position)
    arrow.position.y += 0.049 + 0.012 * sin(t * 4)
    arrow.rotation.y = t * 1.8
    arrow.visible = arrow.visible && !near
    cursor.material.color.set(near ? 0x5cffa5 : 0x72deff).multiplyScalar(2)
  }

  function status() {
    let goal, action, progress
    const done = phase === 4 && finish === 1
    if (phase === 4) return { goal: 'Le bol est prêt !', action: 'Servi', progress: '4 / 4', done }
    const near = gap(hand, aim()) < tolerance()
    if (phase === 3)
      return {
        goal: 'Maintiens et parsème les trois cercles de ciboule.',
        action: 'Parsemer',
        progress: 'Ciboule · ' + Math.floor(seasoning / 5) + ' / 3',
        meter: seasoning / 15,
        done,
      }
    const name = ['Nouilles', 'Œuf', 'Nori'][phase]
    progress =
      phase === 0 && stir < 1
        ? 'Nouilles · ' + Math.floor(stir * 100) + ' %'
        : name + ' · ' + (phase + 1) + ' / 4'
    if (falling >= 0) {
      goal = 'Bien visé !'
      action = 'Déposé'
    } else if (carrying) {
      goal = near
        ? 'Relâche pour déposer dans le bouillon.'
        : 'Garde l’action enfoncée et rejoins le cercle du bol.'
      action = near ? 'Relâche !' : 'Maintiens'
    } else if (!phase && stir < 1) {
      goal = near
        ? 'Maintiens et remue la passoire dans le cercle.'
        : 'Ramène la passoire dans la marmite à gauche.'
      action = 'Remuer'
    } else {
      action = 'Saisir'
      goal = retry
        ? 'Trop loin du bol. Reprends la portion.'
        : phase === 0
          ? 'Reprends les nouilles dans la marmite.'
          : 'Rejoins ' + (phase === 1 ? 'l’œuf' : 'le nori') + ' à droite et maintiens pour le saisir.'
    }
    return { goal, action, progress, meter: phase === 0 && stir < 1 ? stir : undefined, done }
  }
  return {
    update(dt, time, input) {
      let left = Math.min(dt, 0.1)
      while (left > 0) {
        const d = Math.min(left, 1 / 90)
        simulate(d, input)
        left -= d
      }
      render(time, dt)
      return status()
    },
    clear() {
      if (cleared) return
      cleared = true
      root.removeFromParent()
      const assets = new Set()
      root.traverse((o) => {
        if (!o.isMesh) return
        assets.add(o.geometry)
        if (o.material !== celMat) assets.add(o.material)
      })
      for (const asset of assets) asset.dispose()
      camera.position.copy(oldPosition)
      camera.quaternion.copy(oldRotation)
      camera.fov = oldFov
      camera.updateProjectionMatrix()
    },
  }
}
