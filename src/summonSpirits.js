import { Coat, both, ivory, mm, eyes, plume, flutter, oval } from './beastSculpt.js'
import { V, cos, sin, TAU, tint, array, CLOTH, METAL, GOLD } from './geo.js'

const ink = 0x1b1726
// Lay the overlapping head shields on the same sections as the skull.
// A small bevel shades the seam where one scale meets the next.
function snakeHead(f, c, pale, sage) {
  const shape = [
    [-390, -21, 33, 38],
    [-379, -14, 105, 73],
    [-351, -6, 197, 122],
    [-306, 12, 249, 149],
    [-211, 31, 304, 181],
    [-80, 68, 332, 216],
    [54, 64, 323, 236],
    [177, 64, 261, 192],
    [305, 53, 162, 103],
    [364, 52, 84, 66],
  ]
  f.back(
    shape,
    (i, j) => {
      const bottom = cos((i * TAU) / 48)
      if (!sage && bottom > 0.64 && j < 6) return 0x4c2633
      return bottom > 0.21 ? pale : tint(c, 0.84)
    },
    22,
    48,
  )
  const point = (a, v, lift) => {
    const j = Math.floor(v),
      t = v - j
    const [z, y, w, h] = shape[j].map((x, i) => x + (shape[j + 1][i] - x) * t)
    return V((w + lift) * sin(a), y + (h + lift) * cos(a), z - lift * Math.max(0, 1 - v * 0.23))
  }
  for (let j = 0; j < 8; j++) {
    for (let i = -5; i <= 5; i++) {
      const angle = (i + 0.5 * (j % 2)) * 0.31
      if (Math.abs(angle) > 1.65) continue
      const center = 1.15 + j * 0.925
      const shield = [
        [-0.06, -0.62],
        [-0.49, -0.31],
        [-0.5, 0.12],
        [-0.47, 0.38],
        [0, 0.66],
        [0.47, 0.38],
        [0.5, 0.12],
        [0.49, -0.31],
        [0.06, -0.62],
      ]
      f.skin(
        [
          [1.03, -2],
          [0.97, 4],
          [0.82, 9],
          [0.5, 12],
          [0.001, 13],
        ].map(([r, lift]) =>
          shield.map(([da, dt]) => point(angle + da * 0.31 * r, center + dt * 0.925 * r, lift)),
        ),
        (k, row) => tint(c, [0.58, 0.75, 1, 1.04, 1.04][row] + 0.045 * sin(i * 3.1 + j * 1.82)),
        23,
      )
    }
  }
  // Broader paired nasal shields occupy the end of the snout.
  f.back(
    [
      [-405, -9, 25, 27],
      [-396, -6, 86, 40],
      [-377, 1, 118, 61],
      [-345, 19, 129, 79],
      [-292, 31, 116, 76],
    ],
    c,
    23,
    32,
  )
  for (const s of both) {
    // The lip rises at the hinge instead of cutting through the fangs.
    f.line(
      [
        [0, -59, -389],
        [s * 91, -66, -372],
        [s * 176, -74, -331],
        [s * 235, -72, -261],
        [s * 285, -42, -209],
        [s * 321, 1, -97],
      ],
      [5, 6, 6, 7, 9, 1],
      ink,
      0,
      9,
      4,
    )
    for (let j = 0; j < 3; j++) {
      const x = 83 + j * 37
      f.line(
        [
          [s * x, -64, -379 + 12 * j],
          [s * (x + 14), -38, -379 + 16 * j],
          [s * (x + 11), -12, -378 + 17 * j],
        ],
        [0.4, 2.4, 0.3],
        tint(c, 0.63),
        0,
        6,
        3,
      )
    }
    f.line(
      [
        [s * 41, -23, -401],
        [s * 54, -2, -403],
        [s * 56, 12, -399],
        [s * 73, 25, -390],
      ],
      [1, 8, 7, 0.6],
      ink,
      0,
      8,
      3,
    )
    f.line(
      [
        [s * 85, -23, -392],
        [s * 103, 4, -390],
        [s * 116, 39, -367],
        [s * 109, 65, -348],
      ],
      [1, 3, 3, 1],
      tint(c, 0.58),
      0,
      6,
      3,
    )
  }
}

// A double helix of overlapping scales around an elliptical coil. The
// underlying sweep never opens when the head lifts to deliver a bite.
export function serpent(body, mat, key, anim) {
  const sage = key === 'hakuja',
    manda = key === 'manda'
  const c = sage ? 0xe3e1ef : manda ? 0x795589 : 0x35548b,
    pale = sage ? 0xc2baca : manda ? 0xac88a9 : 0xaaa6b5
  const coils = []
  for (let j = 0; j < 2; j++) {
    const ring = mm(body, 0, 208 + j * 211, 33 + j * 57)
    const b = new Coat(ring, mat)
    if (manda) ring.scale.set(1.13, 1, 1.08)
    const rad = 743 - j * 174,
      thick = 203 - j * 28
    const path = (a, t, r = thick) => [(rad + r * cos(t)) * sin(a), r * sin(t), (rad + r * cos(t)) * cos(a)]
    const count = 140
    b.line(
      array(count + 1, (i) => path((TAU * i) / count, 0, 0)),
      thick,
      (i, j) =>
        manda && sin(j * 0.743 + sin(i * 0.174)) < -0.23
          ? 0x34273f
          : tint(c, 0.877 + 0.056 * cos(i * 0.183) + 0.069 * sin(i * 1.536 + j * 0.224)),
      22,
      28,
    )
    for (let i = 0; i < 43; i++)
      for (let k = -1; k <= 2; k++) {
        const a = (TAU * (i + 0.5 * (k % 2))) / 43,
          t = k * 0.52
        const pts = [
          path(a - 0.075, t + 0.19),
          path(a - 0.041, t - 0.029, thick + 2),
          path(a, t - 0.229, thick + 2),
          path(a + 0.042, t - 0.029, thick + 2),
          path(a + 0.075, t + 0.19),
        ]
        b.line(pts, [1.1, 2.1, 2.41, 2.1, 0.94], tint(c, 0.691), 22, 5, 2)
      }
    b.finish()
    coils.push(ring)
  }
  const neck = mm(body, 0, 433, 34)
  const b = new Coat(neck, mat)
  const sections = [
    [-219, 227, 236, 163, 311],
    [0, 242, 231, 141, 353],
    [176, 229, 212, 87, 334],
    [461, 211, 197, 54, 277],
    [671, 222, 193, 23, 174],
    [839, 227, 228, 17, -22],
    [948, 258, 233, 7, -131],
    [1024, 176, 174, 1, -219],
  ]
  b.lathe(
    0,
    0,
    0,
    sections,
    (i, j) => (cos((i * TAU) / 32) < -0.67 ? pale : tint(c, 0.893 + 0.102 * cos(i * 2.311 + j * 1.274))),
    22,
    32,
  )
  for (let j = 0; j < 14; j++) {
    const v = 1.44 + 0.332 * j,
      row = Math.floor(v)
    const [y, rx, rz, x, z] = sections[row].map((a, i) => a + (sections[row + 1][i] - a) * (v - row))
    const path = array(15, (i) => {
      const a = 1.51 * (i / 14 - 0.5)
      return [x + rx * sin(a), y - 12 * cos(1.9 * a), z - rz * cos(a)]
    })
    b.line(
      path,
      array(15, (i) => 0.5 + 4 * sin((Math.PI * i) / 14)),
      tint(pale, 0.66),
      22,
      7,
    )
  }
  if (sage)
    for (const y of [239, 258, 268, 283])
      b.lathe(
        46,
        y,
        311,
        [
          [-6, 261, 223],
          [6, 259, 227],
        ],
        0xdaa25a,
        GOLD,
        32,
      )
  b.finish()
  const head = mm(neck, 0, sage ? 891 : 1018, -222)
  anim.face = head
  const f = new Coat(head, mat)
  if (manda) {
    head.scale.set(1.17, 1.049, 1.03)
    for (const s of both) {
      f.line(
        [
          [s * 231, 112, -121],
          [s * 316, 184, -87],
          [s * 401, 267, 3],
          [s * 487, 362, 113],
        ],
        [91, 82, 47, 2],
        c,
        23,
        17,
        4,
      )
      f.line(
        [
          [s * 201, 138, 84],
          [s * 299, 187, 209],
          [s * 411, 218, 341],
        ],
        [93, 71, 2],
        c,
        23,
        16,
        4,
      )
      f.line(
        [
          [s * 198, -61, -63],
          [s * 317, -68, 41],
          [s * 394, -37, 171],
        ],
        [87, 58, 1],
        c,
        23,
        16,
        4,
      )
    }
  }
  snakeHead(f, c, pale, sage)
  for (const s of both) {
    f.line(
      [
        [s * 71, 47, -375],
        [s * 178, 138, -318],
        [s * 264, 139, -209],
        [s * 316, 76, -57],
      ],
      [17, 37, 35, 3],
      c,
      22,
      12,
      3,
    )
    if (!sage)
      f.line(
        [
          [s * 148, -68, -344],
          [s * 143, -193, -366],
          [s * 122, -277, -342],
          [s * 101, -311, -286],
        ],
        [34, 23, 13, 1],
        ivory,
        23,
        14,
        3,
      )
    else {
      for (let i = 0; i < 11; i++)
        f.lock(
          [s * (259 + i * 3), 98 - 11 * i, 9],
          [s * (346 + 13 * sin(i)), 15 - i * 32, 42],
          [s * (363 + 7 * i), -577 + 68 * cos(i * 2.316), 52],
          29,
          tint(0xbe7748, 1 - 0.08 * cos(i * 2.374)),
          21,
        )
      f.line(
        [
          [s * 146, -68, -344],
          [s * 251, -79, -427],
          [s * 347, -97, -493],
        ],
        [11, 8, 2],
        c,
        22,
        9,
        4,
      )
    }
  }
  if (sage) {
    f.lathe(
      0,
      161,
      22,
      [
        [0, 307, 292],
        [21, 339, 317],
        [49, 332, 317],
        [136, 181, 209],
        [172, 146, 163],
      ],
      0x292a3c,
      CLOTH,
      34,
    )
    f.ring(0, 279, -211, 107, 117, 19, 0xa65f29, GOLD)
    f.ball(0, 279, -211, 98, 107, 55, 0x552432, METAL, 25)
    f.ball(35, 317, -259, 24, 24, 14, 0xed9b91, METAL)
  }
  f.finish()
  anim.blink = eyes(head, mat, {
    x: 184,
    y: 62,
    z: -337,
    w: 74,
    h: 41,
    color: sage ? 0xdbac4c : manda ? 0xebb941 : 0x53ba66,
    slit: 0.52,
    tilt: 0.35,
    side: 0.54,
  })
  const jaw = mm(head, 0, -88, -51)
  anim.jaw = jaw
  const m = new Coat(jaw, mat)
  m.back(
    [
      [-326, -22, 54, 30],
      [-306, -35, 153, 49],
      [-245, -41, 216, 62],
      [-172, -33, 246, 83],
      [-89, -24, 248, 81],
      [38, -14, 184, 78],
      [145, 3, 69, 34],
    ],
    (i) => (!sage && cos((i * TAU) / 32) < -0.69 ? 0x512638 : pale),
    22,
    32,
  )
  if (key === 'aoda')
    m.line(
      array(25, (i) => {
        const a = (i / 24 - 0.5) * Math.PI
        return [248 * sin(a), -4 + 32 * sin(a) ** 2, -93 - 237 * cos(a)]
      }),
      7,
      ink,
      0,
      9,
    )
  m.ball(0, 4, -117, 226, 31, 197, 0x563443, 22, 28)
  if (!sage) {
    m.ball(0, 13, -159, 124, 32, 134, 0x9d4656, 22, 26)
    m.line(
      [
        [0, 18, -219],
        [1, 36, -322],
        [4, 24, -422],
        [10, 17, -501],
      ],
      [28, 22, 17, 11],
      0xc75364,
      22,
      12,
      4,
    )
    for (const s of both)
      m.line(
        [
          [10, 17, -487],
          [10 + s * 13, 8, -552],
          [9 + s * 47, 17, -601],
          [7 + s * 56, 36, -635],
        ],
        [11, 8, 4, 0.5],
        0xcd5265,
        22,
        10,
        3,
      )
  }
  if (!sage)
    for (let j = -5; j <= 5; j++)
      m.line(
        [
          [j * 32, -12, -299 + 1.462 * j * j],
          [j * 31, 42, -302 + 1.42 * j * j],
        ],
        [14, 1],
        ivory,
        22,
        8,
      )
  m.finish()
  const lash = plume(
    body,
    mat,
    [473, 178, 389],
    [
      [0, 0, 0],
      [272, 92, 58],
      [501, 183, -99],
      [611, 381, -211],
      [562, 549, -327],
    ],
    [112, 77, 52, 27, 1],
    c,
  )
  anim.animate = (t, m) => {
    const attack = m?.attack
    neck.rotation.set(
      0.052 * sin(2.121 * t) - 0.27 * (attack?.strike || 0) + 0.137 * (attack?.wind || 0),
      0.128 * sin(1.42 * t),
      0.048 * sin(1.96 * t) + 0.198 * (m?.roll || 0),
    )
    neck.position.z = 0.034 - 0.223 * (attack?.strike || 0)
    neck.position.x = 0.082 * (m?.roll || 0)
    for (let j = 0; j < coils.length; j++) {
      const r = coils[j]
      r.position.x = (j ? -0.054 : 0.035) * sin(t * 1.723) + 0.079 * (m?.walk || 0) * sin(2.01 * t + j)
      r.scale.set(1 + 0.088 * (m?.roll || 0), 1 + (j ? 0.081 : 0) * sin(2.01 * t), 1 - 0.096 * (m?.roll || 0))
    }
    flutter([lash], t, m, 1.56, 1.383)
  }
}

export function mollusc(body, mat, key, anim) {
  const six = key === 'saiken'
  const col = six ? 0xa9a3c1 : 0xd9e8ef,
    shade = six ? 0x746e94 : 0x467cb0
  const b = new Coat(body, mat)
  if (six) {
    b.lathe(
      0,
      0,
      0,
      [
        [9, 415, 456, 0, 113],
        [62, 573, 527, 0, 117],
        [207, 667, 576, 0, 89],
        [394, 661, 548, 0, 83],
        [581, 609, 499, 0, 77],
        [807, 472, 412, 0, 41],
        [1019, 394, 365, 0, 0],
        [1211, 276, 268, 0, -87],
        [1441, 261, 257, 0, -192],
      ],
      (i, j) => tint(col, 0.901 + 0.126 * sin(0.91 * i + 0.628 * j)),
      22,
      36,
      (p, a, j) => {
        p.x += 16 * sin(a * 7 + j * 0.721)
        p.z += 24 * sin(a * 5 + j * 0.671)
      },
    )
    for (const s of both) {
      for (let j = 0; j < 7; j++) {
        const y = 434 + j * 111,
          r = 642 - 59 * j
        b.line(
          [
            [s * r * 0.143, y - 26, -r * 0.723 - 21],
            [s * r * 0.501, y + 13, -r * 0.657 - 38],
            [s * r * 0.809, y + 32, -r * 0.434 - 31],
            [s * r * 0.997, y + 7, 2],
          ],
          [3, 12, 16, 2],
          tint(col, j % 2 ? 0.839 : 1.04),
          22,
          9,
          4,
        )
      }
      b.ball(330 * s, 192, -211, 217, 179, 207, col, 22, 24)
      b.ball(318 * s, 61, -214, 168, 60, 238, col, 22, 22)
      b.line(
        [
          [291 * s, 911, -64],
          [420 * s, 686, -62],
          [476 * s, 459, -140],
        ],
        [123, 112, 71],
        col,
        22,
        20,
        4,
      )
      for (let j = 0; j < 4; j++) {
        b.line(
          [
            [s * (212 + j * 45), 313, -449],
            [s * (224 + j * 41), 241, -433],
            [s * (234 + j * 42), 143, -423],
            [s * (244 + j * 39), 111 + 54 * cos(j * 2.541), -424],
          ],
          [19, 31, 9, 3],
          tint(col, 1.097),
          22,
          11,
          3,
        )
      }
    }
  } else {
    b.back(
      [
        [-684, 367, 32, 49],
        [-661, 401, 147, 286],
        [-597, 426, 331, 389],
        [-489, 469, 431, 467],
        [-339, 484, 479, 483],
        [-108, 411, 497, 406],
        [153, 344, 467, 341],
        [418, 261, 411, 259],
        [684, 177, 319, 169],
        [927, 112, 256, 109],
        [1149, 72, 148, 69],
        [1371, 61, 11, 12],
      ],
      (i, j) =>
        Math.abs(cos((i * TAU) / 40) + 0.78) < 0.149
          ? shade
          : tint(col, 0.961 + 0.039 * cos(j * 0.576 + i * 0.332)),
      22,
      40,
    )
    b.lathe(
      0,
      0,
      -209,
      [
        [411, 437, 415],
        [579, 406, 416],
        [819, 357, 359],
        [1011, 307, 301],
      ],
      (i, j) => (Math.abs(cos((i * TAU) / 40) - 0.76) < 0.149 ? shade : col),
      22,
      40,
    )
    for (let j = 0; j < 4; j++) {
      b.line(
        [
          [-361, 271 + j * 71, -492],
          [-184, 243 + j * 68, -639],
          [0, 219 + j * 73, -668],
          [194, 249 + j * 69, -633],
          [362, 281 + j * 71, -492],
        ],
        [1, 5, 7, 5, 1],
        0x8eabc4,
        22,
        7,
        3,
      )
    }
  }
  b.finish()
  const head = mm(body, 0, six ? 1532 : 948, six ? -174 : -266)
  anim.face = head
  const f = new Coat(head, mat)
  f.ball(
    0,
    0,
    0,
    six ? 304 : 329,
    six ? 256 : 249,
    six ? 296 : 313,
    (i, j) =>
      six
        ? tint(col, 0.92 + 0.076 * cos(i * 0.576 + j * 0.382))
        : j > 13 && cos((i * TAU) / 34) > 0.427
          ? shade
          : col,
    22,
    34,
  )
  const sensor = []
  for (const s of both) {
    const stalk = mm(head, 121 * s, 117, -82)
    const k = new Coat(stalk, mat)
    k.line(
      [
        [0, 0, 0],
        [54 * s, 113, -32],
        [108 * s, 191, -62],
        [156 * s, 261, -138],
      ],
      [69, 43, 32, 27],
      col,
      22,
      18,
      3,
    )
    k.ball(s * 156, 261, -138, 46, 46, 42, col, 22, 18)
    k.ball(s * 159, 263, -169, 27, 27, 15, six ? ink : 0x608296, 22, 15)
    k.ball(s * 165, 272, -181, 9, 9, 6, ivory, 22, 11)
    k.finish()
    sensor.push({ s, stalk })
    if (!six)
      f.line(
        [
          [s * 169, -17, -199],
          [s * 267, -51, -229],
          [s * 397, -29, -238],
        ],
        [53, 25, 16],
        col,
        22,
        18,
        3,
      )
  }
  if (six) {
    // Surface tension draws a few long drops below the folded lip.
    const dome = oval(304, 256, 296)
    for (const s of both) {
      for (let j = 0; j < 5; j++) {
        const x = s * (115 + j * 27),
          y = 101 - 23 * j
        f.trace(
          dome,
          [
            [x, y + 14],
            [x + s * 14, y + 32],
            [x + s * 21, y + 35],
          ],
          3.5,
          0xe4ddf0,
          2.5,
        )
      }
    }
    for (const s of both) {
      f.trace(
        dome,
        [
          [s * 11, 151],
          [s * 87, 136],
          [s * 142, 98],
          [s * 199, 112],
          [s * 247, 86],
        ],
        5,
        0xcac1d7,
        2,
        22,
      )
      for (let j = 0; j < 7; j++) {
        const x = s * (23 + j * 36),
          y = 8 + 2.39 * j * j
        const len = 139 + 97 * cos(j * 2.311 + s)
        const z = dome(x, y)
        f.line(
          [
            [x, y, z + 1],
            [x + 5, y - 37, z - 1],
            [x + 8, y - len * 0.73, z + 19],
            [x + 11, y - len, z + 21],
          ],
          [17, 11, 5, 8],
          0xbdb7cf,
          22,
          10,
          3,
        )
        f.ball(x + 11, y - len, z + 21, 9, 13, 9, 0xc7c1d9, 22, 12)
      }
    }
    for (let j = -5; j <= 5; j++) {
      const x = j * 44,
        z = -Math.sqrt(295 * 295 - x * x)
      f.ball(x, 34 + j * j * 0.73, z, 11, 16, 13, ink, 22, 13)
      f.line(
        [
          [x, 17, z],
          [x - 8, -34, z],
          [x + 4, -131 + 21 * cos(j), z + 14],
        ],
        [7, 11, 1],
        tint(col, 0.717),
        22,
        8,
        3,
      )
    }
  } else {
    const dome = oval(329, 249, 313)
    for (const s of both) {
      f.ball(s * 397, -29, -238, 16, 16, 16, col, 22, 16)
      f.trace(
        dome,
        [
          [0, -11],
          [s * 29, -24],
          [s * 72, -17],
          [s * 96, 3],
        ],
        4.9,
        0x4f4b60,
        4.2,
      )
      f.trace(
        dome,
        [
          [0, -9],
          [s * 17, -36],
          [s * 50, -61],
          [s * 76, -68],
        ],
        3.7,
        0x585666,
        3.6,
      )
      f.trace(
        dome,
        [
          [s * 129, 35],
          [s * 134, 5],
          [s * 166, -21],
          [s * 196, -3],
          [s * 197, 21],
        ],
        4,
        0x9ca1b3,
        2,
      )
      f.trace(
        dome,
        [
          [s * 143, 39],
          [s * 151, 11],
          [s * 178, 3],
          [s * 184, 21],
        ],
        4,
        ivory,
        2.8,
      )
      for (let j = 0; j < 3; j++)
        f.trace(
          dome,
          [
            [s * (12 + j * 32), 231 - j * 7],
            [s * (32 + j * 36), 217 - j * 5],
            [s * (48 + j * 28), 209 - j * 5],
            [s * (97 + j * 27), 193 - j * 7],
          ],
          10 - j * 2,
          shade,
          3,
        )
    }
  }
  f.finish()
  const tails = []
  if (six)
    for (const s of both)
      for (let j = 0; j < 3; j++) {
        const w = j * 336
        tails.push(
          plume(
            body,
            mat,
            [105 * s, 355, 253],
            [
              [0, 0, 0],
              [s * (163 + w * 0.523), 121, 376 + j * 111],
              [s * (256 + w), 677, 631 + j * 64],
              [s * (306 + w * 1.26), 1246 - j * 186, 473],
              [s * (194 + w * 1.622), 1822 - j * 381, 313],
              [s * (41 + w * 2.02), 1997 - j * 422, 128],
              [s * (21 + w * 2.051), 1856 - j * 428, 89],
            ],
            [149, 239, 243, 224, 172, 51, 3],
            tint(col, 1 - 0.04 * j),
            { stripes: true, accent: 0xbcb9d7 },
          ),
        )
      }
  anim.animate = (t, m, response) => {
    flutter(tails, t, m, 1.08, 0.82)
    for (const { s, stalk } of sensor) {
      stalk.rotation.x = 0.191 * cos(t * 2.97 + s) + 0.31 * (m?.attack.strike || 0) - .14 * (response?.gesture || 0)
      stalk.rotation.z = s * 0.138 * sin(t * 2.41 + s) - 0.134 * (m?.roll || 0) + s * .08 * (response?.attention || 0)
    }
  }
}

export function beetle(body, mat, key, anim) {
  const c = 0x475a8a,
    dark = 0x243257,
    chartreuse = 0xd1d96c
  const b = new Coat(body, mat)
  b.lathe(
    0,
    0,
    0,
    [
      [277, 55, 71],
      [348, 139, 172],
      [458, 211, 204],
      [691, 236, 236],
      [851, 239, 214],
      [1124, 161, 194],
      [1287, 172, 192],
      [1474, 212, 244],
      [1595, 345, 287],
      [1738, 289, 241],
    ],
    (i, j) => (j < 6 ? tint(0xcfd873, 1 - 0.047 * j) : c),
    22,
    32,
  )
  for (let j = 0; j < 7; j++) {
    const y = 412 + j * 121
    const r = 151 + 94 * cos((y - 685) * 0.003)
    b.lathe(
      0,
      y,
      0,
      [
        [-11, r, r],
        [0, r + 11, r + 4],
        [11, r + 3, r],
      ],
      0x89885c,
      22,
      30,
    )
  }
  const limbs = []
  const wings = []
  for (const s of both) {
    b.lock([s * 171, 1564, 42], [s * 371, 1683, 51], [s * 621, 1961, 34], 176, c, METAL)
    for (let j = 0; j < 3; j++) {
      const g = mm(body, s * 179, 1431 - j * 99, 37 + j * 49)
      const f = new Coat(g, mat)
      const path = [
        [0, 0, 0],
        [s * 151, 37, -111],
        [s * (291 + 89 * j), j * 111 - 43, -248],
        [s * (391 + 108 * j), j * 108 - 122, -347],
        [s * (427 + 137 * j), j * 33 - 469, -411],
      ]
      f.line(path, [42, 33, 26, 24, 1], c, METAL, 11)
      for (let k = 1; k < path.length - 1; k++) f.ball(...path[k], 33, 31, 29, dark, METAL, 14)
      f.finish()
      limbs.push({ g, s, j })
      const wing = mm(body, s * 117, 379 + j * 49, 141 + j * 58)
      const p = new Coat(wing, mat)
      const length = 2614 - j * 319
      const outline = [
        [0, 23, 18],
        [0.122, 51, 13],
        [0.37, 97, 16],
        [0.554, 135, 22],
        [0.72, 146, 26],
        [0.816, 123, 18],
        [0.931, 63, 12],
        [1, 1, 1],
      ]
      p.lathe(
        0,
        0,
        0,
        outline.map(([k, w, d]) => [k * length, w, d, 35 * k * k * s, 41 * k * k]),
        (i, j) => [0xc0c862, 0xd4d663, 0xf5c758, 0xf79a3d, 0xf27636, 0xe86430, 0xe4652c, 0xcc4c19][j],
        22,
        19,
      )
      p.line(
        outline.map(([k, w, d]) => [s * (35 * k * k - w), k * length, 41 * k * k]),
        [11, 14, 14, 12, 11, 9, 8, 1],
        chartreuse,
        22,
        9,
      )
      p.line(
        outline.map(([k, w, d]) => [s * 35 * k * k, k * length, 41 * k * k - d]),
        [3, 4, 5, 4, 3, 3, 2, 1],
        0xfed269,
        22,
        7,
      )
      for (let k = 2; k < 5; k++)
        for (const u of both) {
          const a = outline[k],
            q = outline[k + 1]
          p.line(
            [
              [s * 35 * a[0] ** 2, length * a[0], 41 * a[0] ** 2 - a[2]],
              [s * 35 * q[0] ** 2 + u * (q[1] - 2), length * q[0], 41 * q[0] ** 2],
            ],
            2.6,
            0xfabc5d,
          )
        }
      // Branch the longitudinal vein into lighter cross veins on
      // both faces. The lower wings are seen from behind in play.
      for (let k = 1; k < 6; k++)
        for (const side of both)
          for (const half of both) {
            const [u, w, d] = outline[k],
              [v, r, e] = outline[k + 1]
            const point = (t, span) => {
              const a = u + (v - u) * t,
                x = w + (r - w) * t,
                z = d + (e - d) * t
              return [
                s * 35 * a * a + half * x * span,
                a * length,
                41 * a * a + side * (z * Math.sqrt(1 - span * span) + 1.85),
              ]
            }
            p.line(
              [point(0.05, 0.01), point(0.44, 0.55), point(0.67, 0.821), point(0.981, 0.96)],
              [3.6, 4.7, 3.8, 0.2],
              k % 2 ? 0xe89043 : 0xd77932,
              22,
              7,
              3,
            )
            p.line(
              [point(0.31, 0.43), point(0.69, 0.489), point(0.983, 0.592)],
              [2.5, 2.1, 0.2],
              0xffcf68,
              22,
              6,
              2,
            )
          }
      p.finish()
      wings.push({ wing, s, j })
    }
  }
  b.finish()
  const head = mm(body, 0, 1721, -159)
  anim.face = head
  const f = new Coat(head, mat)
  f.ball(0, 0, -31, 281, 246, 217, c, METAL, 28)
  f.line(
    [
      [0, 63, -161],
      [0, 264, -207],
      [0, 537, -181],
      [0, 671, -124],
    ],
    [108, 76, 44, 55],
    c,
    METAL,
    18,
    3,
  )
  for (const s of both) {
    f.line(
      [
        [0, 632, -116],
        [s * 84, 704, -116],
        [s * 143, 821, -106],
      ],
      [57, 46, 3],
      c,
      METAL,
      14,
      4,
    )
    f.lock([144 * s, -76, -11], [244 * s, 106, -41], [s * 313, 436, 13], 67, c, METAL)
    f.line(
      [
        [s * 56, -86, -196],
        [s * 102, -164, -213],
        [s * 67, -241, -231],
        [s * 9, -289, -264],
      ],
      [56, 41, 21, 2],
      dark,
      METAL,
      14,
      4,
    )
  }
  f.ball(0, 0, -227, 197, 101, 63, dark, 23, 30)
  for (const s of both) {
    f.line(
      [
        [0, 42, -291],
        [s * 79, 58, -284],
        [s * 149, 84, -241],
        [s * 212, 117, -184],
        [s * 281, 179, -67],
      ],
      [8, 19, 24, 17, 1],
      0x526999,
      23,
      12,
      3,
    )
    f.line(
      [
        [0, -47, -286],
        [s * 72, -61, -264],
        [s * 128, -48, -251],
        [s * 216, 24, -176],
      ],
      [2, 11, 19, 2],
      0x405281,
      23,
      10,
      3,
    )
    for (let i = 0; i < 5; i++) {
      f.line(
        [
          [s * 42, 124, -287],
          [s * (41 + 11 * i), 201, -271],
          [s * (11 + 7 * i), 414, -239],
          [s * 46, 682, -157],
        ],
        [1, 6, 5, 2],
        0x2d4064,
        23,
        7,
        3,
      )
    }
  }
  for (let j = -4; j <= 4; j++) {
    const h = 48 - 1.6 * Math.abs(j),
      x = 31 * j,
      y = j * j * 1.061,
      z = -283 + j * j * 0.783
    f.line(
      [
        [x * 0.926, y - h, z + 13],
        [x, y, z],
        [x * 1.074, y + h, z + 11],
      ],
      [5, 11, 6],
      0xf29235,
      4,
      10,
      4,
    )
    f.line(
      [
        [x, y - h * 0.35, z - 8],
        [x, y, z - 11],
        [x, y + h * 0.63, z - 6],
      ],
      [0.4, 6, 0.35],
      0xffcb45,
      4,
      7,
      3,
    )
  }
  // The underside of the visor frames two rows of interlocking teeth.
  f.ball(0, -153, -228, 107, 91, 36, 0x120e1c, 0, 24)
  for (const s of both) {
    for (let j = 0; j < 5; j++) {
      const x = s * (11 + j * 19),
        y = -74 - 0.44 * j * j
      f.line(
        [
          [x, y, -266],
          [x * 0.98, y - 12, -273],
          [x * 0.86, y - 31 + 6 * cos(j * 2.7), -271],
        ],
        [11, 8, 0.5],
        ivory,
        23,
        8,
        2,
      )
      f.line(
        [
          [x, -241 + 2.7 * j * j, -253],
          [x * 0.97, -234 + 2.8 * j * j, -259],
          [x * 0.92, -210 + 3 * j * j, -261],
        ],
        [10, 7, 0.3],
        0xddc69d,
        23,
        8,
        2,
      )
    }
    f.line(
      [
        [s * 13, -69, -281],
        [s * 92, -78, -268],
        [s * 158, -66, -231],
        [s * 197, -25, -197],
      ],
      [2, 8, 11, 0.5],
      0x3e598e,
      METAL,
      8,
      3,
    )
    f.line(
      [
        [s * 127, 71, -221],
        [s * 202, 109, -183],
        [s * 272, 181, -73],
      ],
      [1, 9, 0.5],
      0x6482ad,
      METAL,
      7,
      4,
    )
  }
  f.finish()
  const tail = plume(
    body,
    mat,
    [4, 335, 0],
    [
      [0, 0, 0],
      [377, -91, 136],
      [822, -93, 306],
      [1121, 14, 513],
      [1277, 172, 627],
      [1639, 244, 711],
    ],
    [67, 66, 56, 37, 22, 1],
    chartreuse,
  )
  anim.animate = (t, m) => {
    const strike = m?.attack.strike || 0
    for (const { wing, s, j } of wings) {
      wing.rotation.set(
        0.318 + 0.218 * cos(t * 11.768 + j * 0.426) + 0.347 * (m?.walk || 0),
        s * (0.184 + 0.751 * sin(t * 13.727 + j * 0.366)),
        s * (-0.474 - j * 0.364 + 0.096 * sin(7.172 * t) + 0.16 * strike),
        'ZXY',
      )
    }
    for (const { g, s, j } of limbs) {
      const a = m?.attack
      const hit = s === 1 ? a?.near || 0 : a?.far || 0
      g.rotation.set(
        0.27 * sin(t * 3.4 + j) + 0.537 * hit,
        s * (-0.271 + 0.14 * sin(t * 4.211 + j)),
        -s * (0.12 + 0.236 * hit),
      )
    }
    flutter([tail], t, m, 2.143, 0.72)
  }
}
