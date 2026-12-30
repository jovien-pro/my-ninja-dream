import { V, array, tint, PI, TAU, sin, cos, CLOTH, METAL, WOOD } from './geo.js'
import { braid, collar } from './swordBindings.js'

// All measurements are in metres about a closed palm. The tang follows
// local Y, before makeWeapon turns the tool into hand coordinates.
const night = 0x202431,
  steel = 0x9caebd,
  silver = 0xdce9ed,
  brass = 0xb68846,
  red = 0x9d293d,
  cord = 0x694736
const sides = [-1, 1]
const run = (n, fn) => array(n + 1, (i) => fn(i / n, i))
function barrel(b, y, r, h, c, m = METAL) {
  b.lathe(
    0,
    y,
    0,
    [
      [-h / 2, 0.84 * r],
      [-0.44 * h, r],
      [0.44 * h, r],
      [0.5 * h, 0.84 * r],
    ],
    c,
    m,
    18,
  )
}
function handle(b, start = -0.14, end = 0.16, c = cord, r = 0.018) {
  barrel(b, (start + end) / 2, r, end - start, night, 23)
  braid(b, start + 0.012, end - 0.012, r, Math.max(3, Math.round((end - start) * 19)), c)
  for (const y of [start, end]) collar(b, y, r + 0.005, 0.022, brass)
}
// A forged edge has a central ridge, two bevels and a narrow light catcher.
function edge(b, rows, shade = steel, glint = silver, m = METAL) {
  b.skin(
    rows.map(([x, y, r, d]) => [
      V(x - r, y, 0),
      V(x - r * 0.72, y, d * 0.67),
      V(x, y, d),
      V(x + r * 0.76, y, d * 0.65),
      V(x + r, y, 0),
      V(x + r * 0.76, y, -d * 0.65),
      V(x, y, -d),
      V(x - r * 0.72, y, -d * 0.67),
    ]),
    (i) => [glint, shade, tint(shade, 0.76), glint, glint, shade, tint(shade, 0.77), glint][i],
    m,
    false,
  )
}
function ringSet(b, points, metal) {
  for (const [x, y, z, angle] of points)
    b.place(x, y, z, angle, () => b.ring(0, 0, 0, 0.026, 0.033, 0.005, metal, METAL, 16, 6))
}
function links(b, coords) {
  coords.forEach(([x, y], i) =>
    b.place(x, y, 0, i % 2 ? 1.32 : 0, () => b.ring(0, 0, 0, 0.011, 0.021, 0.0037, steel, METAL, 16, 6)),
  )
}
// Cloth wraps on the two halves of Hiramekarei overlap, with a shadow
// groove between them and an independent knotted loop at the pommel.
function twinFin(b) {
  for (const s of sides) {
    b.place(s * 0.054, 0.032, 0, 0, () => {
      handle(b, -0.29, 0.21, 0x6a4e52)
      b.pipe(
        [V(0, -0.294, 0), V(0.032 * s, -0.33, 0), V(0, -0.363, 0), V(-s * 0.055, -0.344, 0)],
        0.008,
        cord,
        23,
        9,
      )
    })
    const section = (t) => {
      const swell = Math.pow(Math.max(0.0007, sin(PI * (0.02 + 0.98 * t))), 0.48)
      const width = 0.047 + 0.084 * swell
      return [t * 1.025 + 0.168, width, 0.03 + 0.032 * swell, s * (0.047 + 0.071 * swell), 0]
    }
    b.lathe(
      0,
      0,
      0,
      run(33, (t) => section(t)),
      (i, j) => tint(0xe4dbce, [1, 0.92, 0.89, 1][j % 4]),
      CLOTH,
      22,
    )
    for (let i = 1; i < 21; i++) {
      const [y, rx, rz, x] = section(i / 21)
      b.place(x, y, 0, [PI * 0.5, 0, s * 0.14], () =>
        b.ring(0, 0, 0, rx + 0.002, rz + 0.002, 0.003, i % 3 ? 0xab9e91 : 0x887a6f, CLOTH, 20, 5),
      )
    }
    b.place(s * 0.19, 0.39, 0, [0, 0, s * -0.58], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [0, 0.054, 0.041],
          [0.16, 0.071, 0.032],
          [0.23, 0.04, 0.019],
          [0.31, 0.003, 0.003],
        ],
        0xe3d9ce,
        CLOTH,
        14,
      )
    })
  }
  barrel(b, 0, 0.018, 0.2, 0x5c404e, 23)
  b.box(0, 0.098, 0, 0.16, 0.018, 0.04, steel, 0.004, METAL)
}
function largeBlade(b, model) {
  handle(b, -0.292, 0.234, model === 'broad' ? 0x9996a3 : cord, 0.022)
  b.box(0, 0.23, 0, 0.29, 0.038, 0.071, night, 0.009, METAL)
  if (model === 'scrollsword') {
    b.box(0, 0.704, 0, 0.36, 0.95, 0.048, 0x303135, 0.013, METAL)
    for (const s of sides) {
      b.place(0.147 * s, 0.71, 0, 0, () => {
        barrel(b, 0, 0.071, 1.015, 0x876644, 23)
        barrel(b, 0, 0.074, 0.927, 0xd7b67a, CLOTH)
        for (const y of [-0.491, -0.439, 0.439, 0.491]) collar(b, y, 0.079, 0.028, night)
        for (const y of [-0.28, 0.28]) barrel(b, y, 0.075, 0.013, red, CLOTH)
      })
      for (let j = 0; j < 7; j++) {
        const y = 0.326 + j * 0.124
        b.box(0, y, s * 0.026, 0.128, 0.116, 0.004, 0xf5dfb6, 0.001, CLOTH)
        b.ring(0, y, s * 0.031, 0.035, 0.038, 0.004, red, CLOTH, 16)
        for (let i = 0; i < 5; i++) {
          const a = (i * TAU) / 5
          b.pipe([V(0, y, 0.033 * s), V(0.025 * sin(a), y + 0.025 * cos(a), 0.033 * s)], 0.003, night, CLOTH)
        }
      }
    }
    return
  }
  const stars = model === 'stars'
  edge(
    b,
    [
      [0, 0.234, 0.112, 0.021],
      [0, 0.282, 0.127, 0.022],
      [0, 0.896, 0.116, 0.021],
      [0, 1.033, 0.109, 0.019],
      [stars ? 0 : 0.05, 1.113, 0.065, 0.014],
      [stars ? 0 : 0.111, 1.225, 0.001, 0.001],
    ],
    stars ? 0x827e7b : 0x525b62,
  )
  for (const s of sides) {
    b.pipe([V(0, 0.26, 0.022 * s), V(0, 0.91, 0.022 * s), V(0.013, 1.041, 0.02 * s)], 0.005, night, METAL)
    if (stars)
      for (let j = 0; j < 7; j++) {
        const x = 0.038 * sin(j * 1.75),
          y = 0.37 + 0.098 * j
        b.ball(x, y, 0.021 * s, 0.019, 0.019, 0.006, brass, METAL, 12)
        b.ring(x, y, 0.024 * s, 0.017, 0.017, 0.003, silver, METAL, 14)
      }
  }
  if (!stars)
    for (let i = 0; i < 5; i++) {
      const y = 0.928 + 0.032 * i
      b.place(-0.101, y, 0, [0, 0, 0.3], () => b.box(0, 0, 0, 0.041, 0.013, 0.046, night, 0.003, METAL))
    }
}
function cleavingPair(b, hammer) {
  handle(b, -0.21, 0.29, 0x69524a)
  barrel(b, 0.459, 0.028, 0.365, 0x69452f, WOOD)
  collar(b, 0.564, 0.033, 0.038, steel)
  if (hammer) {
    b.place(0, 0.654, 0, [0, 0, PI / 2], () => {
      barrel(b, 0, 0.132, 0.345, 0x434047)
      for (const s of sides) {
        barrel(b, 0.168 * s, 0.151, 0.078, steel)
        collar(b, 0.107 * s, 0.143, 0.018, brass)
      }
    })
  } else {
    b.place(0, 0.61, 0, [0, 0, -1.55], () =>
      edge(
        b,
        [
          [0, -0.086, 0.092, 0.057],
          [0, 0.042, 0.101, 0.054],
          [0.023, 0.246, 0.186, 0.041],
          [0.022, 0.302, 0.195, 0.015],
          [0.014, 0.321, 0.198, 0.001],
        ],
        0x625756,
      ),
    )
    for (const s of sides) b.ball(0, 0.61, 0.056 * s, 0.042, 0.04, 0.013, brass, METAL, 14)
  }
  links(
    b,
    run(7, (t) => [0.052 * sin(PI * t), -0.239 - t * 0.181]),
  )
}
function receiver(b) {
  b.lathe(
    0,
    0,
    0,
    [
      [-0.128, 0.01],
      [-0.125, 0.023],
      [0.332, 0.023],
      [0.421, 0.001],
    ],
    0x19151e,
    METAL,
    12,
  )
  for (let i = 0; i < 3; i++) collar(b, 0.122 + 0.043 * i, 0.024, 0.012, 0x454451)
}
function sickle(b) {
  handle(b, -0.26, 0.28, 0x9e845c)
  b.box(0, 0.296, 0, 0.057, 0.063, 0.041, steel, 0.006, METAL)
  b.place(0, 0.306, 0, [0, 0, -PI * 0.5], () =>
    edge(
      b,
      run(25, (u) => [0.324 * u * u, 0.56 * u, 0.056 * (1 - u * u) + 0.001, 0.018 - 0.017 * u]),
      0x79756a,
    ),
  )
  links(
    b,
    run(16, (t) => [0.057 * sin(TAU * t), -0.275 - 0.403 * t]),
  )
  b.ball(0, -0.69, 0, 0.033, 0.047, 0.033, ironGrey, METAL, 14)
}
const ironGrey = 0x434754
function staff(b, model) {
  const color = model === 'sage' ? night : model === 'umbrella' ? 0x694637 : 0x535553
  barrel(b, 0.062, 0.019, 1.621, color, model === 'umbrella' ? WOOD : METAL)
  for (const y of [-0.735, -0.654, 0.648, 0.795])
    collar(b, y, 0.025, 0.018, model === 'sage' ? ironGrey : brass)
  if (model === 'sage') {
    b.ring(0, 0.881, 0, 0.108, 0.108, 0.016, night, METAL, 34, 10)
    ringSet(
      b,
      run(5, (t) => [0.105 * sin(t * 4.52 - 2.26), 0.869 + 0.115 * cos(t * 4.52 - 2.26), 0, 1.24]),
      ironGrey,
    )
    b.pipe(
      run(21, (t) => V(0.084 * sin(4.62 * t), -0.818 + 0.084 * cos(4.62 * t), 0)),
      0.014,
      night,
      METAL,
      12,
    )
  } else if (model === 'umbrella') {
    b.lathe(
      0,
      0.14,
      0,
      [
        [0, 0.132],
        [0.021, 0.138],
        [0.497, 0.062],
        [0.614, 0.025],
        [0.66, 0.018],
      ],
      (i, j) => tint(0x36434c, i % 2 ? 0.74 : 1.04),
      CLOTH,
      20,
    )
    for (let k = 0; k < 10; k++) {
      const a = (k * TAU) / 10
      b.pipe(
        [V(0.14 * sin(a), 0.15, 0.14 * cos(a)), V(0.063 * sin(a), 0.635, 0.063 * cos(a)), V(0, 0.838, 0)],
        0.004,
        steel,
        METAL,
      )
    }
    barrel(b, 0.361, 0.114, 0.044, 0x6d5860, CLOTH)
  } else {
    b.pipe(
      run(23, (t) => V(0.098 - 0.098 * cos(PI * t), 0.868 + 0.098 * sin(PI * t), 0)),
      0.022,
      color,
      METAL,
      14,
    )
    b.pipe([V(0.196, 0.868, 0), V(0.196, 0.826, 0)], [0.022, 0.009], color, METAL, 12)
    for (let j = 0; j < 4; j++) {
      const a = j * PI * 0.5 + 0.61
      const x = 0.076 * sin(a),
        y = 0.567 + 0.076 * cos(a)
      b.ball(x, y, 0, 0.067, 0.067, 0.041, 0x4ab6a7, 23, 16)
      b.ring(x, y, 0.019, 0.053, 0.053, 0.009, 0x407369, METAL, 18)
    }
    b.ball(0, 0.567, 0.039, 0.037, 0.037, 0.02, 0xd9b660, METAL, 14)
  }
}
function plantain(b) {
  handle(b, -0.183, 0.318, 0x76513a)
  for (let i = -3; i <= 3; i++) {
    b.place(0, 0.26, i * 0.005, [0, 0, i * 0.155], () => {
      const h = 0.853 - 0.095 * Math.abs(i)
      const rows = run(18, (t) => [0, h * t, 0.007 + 0.092 * sin(t * PI) ** 0.63, 0.011])
      edge(b, rows, i % 2 ? 0xa6463d : 0xf0ddbe, i % 2 ? 0xdb755e : 0xf4eada, CLOTH)
      b.pipe([V(0, 0, 0.014), V(0, h * 0.67, 0.016), V(0, h, 0.011)], [0.009, 0.006, 0.001], 0x835b41, WOOD)
    })
  }
  barrel(b, 0.282, 0.079, 0.091, red, 23)
  collar(b, 0.24, 0.082, 0.016, brass)
}
function threaded(b) {
  handle(b, -0.126, 0.123, night, 0.013)
  barrel(b, 0.54, 0.011, 0.94, silver)
  b.pipe([V(0, 1.004, 0), V(0, 1.16, 0)], [0.011, 0.0006], silver, METAL, 10)
  b.ring(0, -0.184, 0, 0.024, 0.061, 0.009, steel, METAL, 22)
  b.pipe(
    run(38, (t) => V(-0.043 * sin(PI * t * 4), -0.214 - 0.318 * t, 0.082 * sin(PI * t * 2))),
    0.002,
    0xb7d3de,
    METAL,
  )
}
function ivory(b) {
  b.lathe(
    0,
    0,
    0,
    [
      [-0.148, 0.033],
      [-0.124, 0.043],
      [-0.084, 0.018],
      [0.103, 0.019],
      [0.133, 0.059],
      [0.174, 0.044],
      [0.21, 0.031],
      [0.729, 0.024],
      [0.846, 0.002],
    ],
    0xf8e7c9,
    23,
    19,
  )
  for (let j = 0; j < 6; j++) {
    const a = (TAU * j) / 6
    b.pipe(
      run(13, (t) =>
        V(0.03 * (1 - 0.28 * t) * sin(a + t), 0.184 + t * 0.53, 0.03 * (1 - 0.28 * t) * cos(a + t)),
      ),
      0.0021,
      0xc1ac95,
      23,
      6,
    )
  }
}
function claw(b, model) {
  const long = model === 'daggers'
  handle(b, -0.109, 0.087, cord, 0.015)
  b.box(0, 0.083, 0, 0.172, 0.037, 0.052, 0x494654, 0.009, METAL)
  for (const i of [-1, 0, 1]) {
    const x = 0.059 * i
    b.ball(x, 0.08, 0.031, 0.011, 0.011, 0.006, brass, METAL, 10)
    const len = (long ? 0.422 : 0.3) - 0.042 * Math.abs(i)
    edge(
      b,
      run(13, (t) => [
        x + t * x * 0.73 + (long ? 0 : 0.065 * t * t),
        0.098 + len * t,
        0.021 * (1 - t * t) + 0.0001,
        0.008 * (1 - t) + 0.0002,
      ]),
      model === 'talons' ? 0x75a4cb : steel,
    )
  }
  if (model === 'gauntlet') {
    barrel(b, -0.072, 0.053, 0.06, 0x3e4c54)
    links(
      b,
      run(10, (t) => [0.039 * sin(TAU * t), -0.14 - 0.265 * t]),
    )
  }
}
function gear(b, model) {
  if (model === 'flute') {
    barrel(b, 0.116, 0.015, 0.529, 0xb88f60, WOOD)
    for (const y of [-0.142, -0.11, 0.107, 0.342, 0.379]) collar(b, y, 0.017, 0.014, night)
    for (let i = 0; i < 6; i++) b.ball(0, 0.146 + 0.031 * i, 0.014, 0.006, 0.006, 0.003, night, 23, 10)
  } else if (model === 'baton') {
    handle(b, -0.106, 0.094, night)
    barrel(b, 0.282, 0.023, 0.386, ironGrey)
    collar(b, 0.476, 0.026, 0.025, steel)
  } else {
    barrel(b, 0.014, 0.012, 0.369, 0x84b9b8, METAL)
    for (const y of [-0.152, 0.157, 0.187]) collar(b, y, 0.015, 0.01, brass)
    b.ring(0, 0.239, 0, 0.046, 0.048, 0.009, 0xcce5d2, METAL, 24)
  }
}
function magnetic(b) {
  handle(b, -0.106, 0.074, cord, 0.014)
  b.ring(0, 0.149, 0, 0.066, 0.066, 0.021, night, METAL, 24)
  for (let i = 0; i < 4; i++)
    b.place(0, 0.149, 0, [0, 0, i * 0.5 * PI], () =>
      edge(
        b,
        [
          [0, 0.064, 0.061, 0.01],
          [0.018, 0.132, 0.041, 0.009],
          [0.074, 0.211, 0.001, 0.001],
        ],
        0x41444b,
      ),
    )
}
function lightningFang(b) {
  handle(b, -0.194, 0.153, 0x897d77, 0.02)
  edge(
    b,
    [
      [0, 0.127, 0.026, 0.008],
      [0, 0.987, 0.023, 0.009],
      [0, 1.108, 0.001, 0.001],
    ],
    0x818e9e,
    0xeaf0f6,
  )
  barrel(b, 0.158, 0.046, 0.046, 0x6a7281)
  // Two opposed fangs are part of the blade, like the handheld Kiba pair.
  for (const [s, y] of [
    [-1, 0.296],
    [1, 0.579],
  ]) {
    b.place(0, y, 0, [0, 0, -s * 0.55], () =>
      edge(
        b,
        [
          [0, 0, 0.026, 0.008],
          [0, 0.131, 0.021, 0.008],
          [-s * 0.042, 0.208, 0.001, 0.001],
        ],
        0x95acbb,
      ),
    )
  }
  for (const z of [-0.011, 0.011])
    b.pipe([V(0, 0.204, z), V(0, 0.946, z), V(0, 1.055, z * 0.5)], [0.005, 0.004, 0.001], 0x384553, METAL, 5)
}
function naginata(b) {
  barrel(b, -0.11, 0.018, 1.57, 0x392937, WOOD)
  barrel(b, 0.554, 0.022, 0.261, 0x862d55, 23)
  for (const y of [-0.89, -0.813, 0.435, 0.639, 0.677]) collar(b, y, 0.026, 0.017, brass)
  braid(b, 0.456, 0.626, 0.024, 6, 0xc96b84)
  edge(
    b,
    run(29, (t) => [
      0.115 * t * t * t,
      0.668 + t * 0.466,
      0.001 + (0.024 + 0.035 * t) * (1 - t ** 6),
      0.001 + 0.01 * (1 - t * t),
    ]),
    0xb2c0cd,
  )
  for (const s of sides)
    b.pipe(
      run(22, (t) => V(0.115 * t * t * t - 0.009, 0.679 + t * 0.392, s * (0.011 - 0.006 * t))),
      0.0022,
      brass,
      METAL,
      5,
    )
  for (let i = 0; i < 5; i++) {
    const a = (TAU * i) / 5
    b.pipe(
      [
        V(0.021 * cos(a), 0.512, 0.021 * sin(a)),
        V(0.046 * cos(a), 0.443, 0.046 * sin(a)),
        V(0.03 * cos(a), 0.287 + 0.02 * cos(3 * a), 0.03 * sin(a)),
      ],
      [0.008, 0.009, 0.003],
      i % 2 ? 0xa6335d : 0xdf7895,
      CLOTH,
      6,
    )
  }
}
function scarletSword(b) {
  const red = 0xd81c49
  handle(b, -0.323, 0.21, 0x77203d, 0.023)
  b.box(0, 0.219, 0, 0.32, 0.052, 0.088, red, 0.017, METAL)
  edge(
    b,
    [
      [0, 0.211, 0.063, 0.029],
      [0, 0.304, 0.104, 0.026],
      [0, 0.994, 0.102, 0.017],
      [0.041, 1.186, 0.097, 0.012],
      [0.165, 1.364, 0.002, 0.001],
    ],
    red,
    0xff8582,
  )
  for (const s of sides) {
    b.pipe(
      [V(0, 0.246, 0.027 * s), V(0, 0.97, 0.019 * s), V(0.046, 1.142, 0.016 * s), V(0.138, 1.317, 0.006 * s)],
      [0.024, 0.018, 0.012, 0.001],
      0xff6376,
      METAL,
      9,
    )
    for (let i = 0; i < 3; i++)
      b.ring(0, 0.33 + 0.072 * i, 0.038 * s, 0.026, 0.026, 0.004, 0xffbe94, METAL, 16, 6)
    b.place(0.147 * s, 0.219, 0, [0, 0, -0.254 * s], () =>
      edge(
        b,
        [
          [0, -0.04, 0.023, 0.018],
          [0, 0.03, 0.021, 0.018],
          [0, 0.178, 0.002, 0.001],
        ],
        red,
        0xfb3d52,
      ),
    )
  }
}
function forester(b) {
  barrel(b, 0.277, 0.033, 1.115, 0x784c33, WOOD)
  handle(b, -0.325, 0.12, 0x644337, 0.035)
  for (const y of [0.48, 0.772, 0.828]) collar(b, y, 0.046, 0.042, night)
  b.place(0, 0.611, 0, [0, 0, -PI / 2], () => {
    edge(
      b,
      [
        [0, -0.106, 0.102, 0.075],
        [0, 0.097, 0.099, 0.075],
        [0.028, 0.24, 0.14, 0.067],
        [0.061, 0.385, 0.243, 0.04],
        [0.066, 0.432, 0.269, 0.012],
        [0.071, 0.464, 0.281, 0.001],
      ],
      0x44424c,
      0xbec5ce,
    )
    for (const s of sides)
      for (let i = 0; i < 7; i++)
        b.pipe(
          [V(-0.141 + 0.061 * i, 0.37, 0.036 * s), V(-0.177 + 0.072 * i, 0.429, 0.016 * s)],
          0.007,
          0xced8e2,
          METAL,
          5,
        )
  })
  for (const s of sides) b.ball(0, 0.601, 0.072 * s, 0.05, 0.055, 0.012, brass, METAL, 13)
}
function giantStar(b) {
  // The thumb and palm close on a leather section of the central ring.
  b.ring(0, 0.106, 0, 0.106, 0.106, 0.029, night, METAL, 36, 9)
  b.ring(0, 0.106, 0, 0.091, 0.091, 0.012, 0x767c8b, METAL, 36, 7)
  for (let i = 0; i < 4; i++)
    b.place(0, 0.106, 0, [0, 0, ((i + 0.5) * PI) / 2], () => {
      edge(
        b,
        [
          [0, 0.074, 0.072, 0.014],
          [0.017, 0.122, 0.103, 0.015],
          [0.031, 0.235, 0.061, 0.012],
          [0.06, 0.448, 0.001, 0.001],
        ],
        0x343a43,
        0xc7d2df,
      )
      for (const s of sides) b.ball(0, 0.145, s * 0.016, 0.013, 0.013, 0.004, 0x808594, METAL, 8)
    })
}
const fittings = {
  kiba: lightningFang,
  naginata,
  yosaku: forester,
  windmill: giantStar,
  odachi: scarletSword,
  hirame: twinFin,
  scrollsword: largeBlade,
  broad: largeBlade,
  stars: largeBlade,
  axe: (b) => cleavingPair(b, false),
  hammer: (b) => cleavingPair(b, true),
  receiver,
  salamander: sickle,
  sage: staff,
  umbrella: staff,
  coral: staff,
  plantain,
  needle: threaded,
  bone: ivory,
  daggers: claw,
  talons: claw,
  gauntlet: claw,
  pipe: gear,
  flute: gear,
  baton: gear,
  magnet: magnetic,
  senbon: (b) =>
    b.pipe([V(0, -0.134, 0), V(0, 0.168, 0), V(0, 0.264, 0)], [0.004, 0.0035, 0.0001], silver, METAL, 9),
}
export function extraTool(b, model) {
  const draw = fittings[model]
  if (!draw) return false
  draw(b, model)
  return true
}

export const fittingsColors = {
  mask: 0x63495b,
  flame: 0xbf5242,
  iron: 0x643a32,
  rain: 0x685661,
  clan: 0x8c4c67,
  moon: 0x7667a0,
  guard: 0x586752,
  cloud: 0xbcb2b2,
  black: 0x383949,
  white: 0xece5d8,
}
export function swordGuard(b, model) {
  const color = fittingsColors[model]
  if (!color) return
  braid(b, -0.129, 0.118, 0.022, 8, color)
  const plate = model === 'moon' || model === 'iron' ? brass : ironGrey
  b.lathe(
    0,
    0.14,
    0,
    [
      [-0.009, 0.064, 0.045],
      [0, 0.068, 0.048],
      [0.009, 0.064, 0.045],
    ],
    plate,
    METAL,
    26,
  )
  for (const s of sides) b.ball(0.05 * s, 0.148, 0, 0.009, 0.005, 0.009, color, 23, 10)
  if (model === 'black' || model === 'white') {
    const c = model === 'black' ? 0x1d1922 : 0xfff9ec
    edge(
      b,
      [
        [0, 0.173, 0.018, 0.0047],
        [0, 0.932, 0.018, 0.0047],
        [0.024, 1.038, 0.001, 0.001],
      ],
      c,
      c,
    )
  }
}
