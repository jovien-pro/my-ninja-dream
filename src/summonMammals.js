import { bristles } from './bijuSculpt.js'
import { Coat, both, ivory, mm, oval, eyes, plume, flutter, brushMarks } from './beastSculpt.js'
import { V, cos, sin, TAU, tint, array, CLOTH } from './geo.js'

const ink = 0x211c28
const ginger = 0x9e5e3b
function swirls(b, w, h, d, x, y, r, s, c) {
  const dome = oval(w, h, d)
  const pts = array(12, (i) => {
    const a = 1.27 + 0.77 * i
    const k = r * (1 - 0.072 * i)
    return [s * (x + k * sin(a)), y + k * cos(a)]
  })
  b.trace(dome, pts, r * 0.113, c, 1)
}
function ear(b, s, c, inside, lift = 1, flare = 1) {
  const x = s * 97
  b.place(
    x,
    78,
    -7,
    [0.009, -s * 0.18, -s * flare * 0.318],
    () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-42, 57, 38],
          [1, 62, 38],
          [42, 49, 26],
          [86, 27, 17],
          [118, 9, 10],
          [125, 2, 3],
        ],
        c,
        22,
        18,
      )
      b.lathe(
        0,
        0,
        -12,
        [
          [12, 43, 32],
          [56, 28, 21],
          [92, 10, 9],
          [107, 1, 1],
        ],
        inside,
        22,
        14,
      )
      for (const a of [-1, 1])
        b.line(
          [
            [a * 54, 6, -23],
            [a * 41, 51, -25],
            [a * 22, 88, -18],
            [0, 121, -4],
          ],
          [6, 7, 5, 0.3],
          tint(c, 0.73),
          22,
          8,
          2,
        )
      for (let i = 0; i < 5; i++)
        b.lock(
          [27 - i * 12, 18, -41],
          [19 - i * 9, 39, -39],
          [14 - i * 8, 51 + 13 * sin(i * 1.41), -36],
          9,
          tint(c, 0.914 + 0.069 * cos(i)),
          22,
        )
    },
    [1, lift, 1],
  )
}
function fangs(b, s, x, y, z, k, iv = ivory) {
  b.line(
    [
      [s * x, y, z],
      [s * (x - 1 * k), y - 13 * k, z - 1 * k],
      [s * (x - 4 * k), y - 27 * k, z - 3 * k],
      [s * (x - 7 * k), y - 35 * k, z - 6 * k],
    ],
    [9 * k, 8 * k, 4 * k, 0.48 * k],
    iv,
    23,
    11,
    2,
  )
}
// The muted companion cats and the flaming two-tail share feline landmarks,
// but each has a different muzzle, iris, stance, coat and tail movement.
export function cat(body, mat, key, anim) {
  const fire = key === 'matatabi',
    tora = key === 'tora',
    pochi = key === 'pochi'
  const color = fire ? 0x2d67c8 : tora ? 0xb48060 : pochi ? 0xf9f1e7 : 0xfff8ec
  const spot = fire ? 0x05132f : tora ? 0x5e3b34 : pochi ? 0x36333d : ginger
  const edge = fire ? 0x448df3 : tora ? 0xc38f6a : 0xf8f2e7
  const torso = mm(body)
  const sc = fire ? 3.77 : 1
  torso.scale.setScalar(sc)
  const b = new Coat(torso, mat)
  b.back(
    [
      [-282, 344, 16, 19],
      [-257, 340, 86, 104],
      [-219, 338, 117, 129],
      [-157, 323, 121, 139],
      [-64, 308, 113, 128],
      [65, 313, pochi ? 101 : 113, 106],
      [149, 324, 121, 119],
      [202, 331, 117, 114],
      [253, 335, 88, 84],
      [285, 337, 18, 26],
    ],
    (i, j) => (j > 6 ? tint(color, 0.947) : tint(color, 0.927 + 0.069 * cos(i * 0.212))),
    22,
    32,
  )
  b.line(
    [
      [0, 346, -193],
      [0, 381, -215],
      [0, 425, -248],
      [0, 442, -264],
    ],
    [98, 104, 101, 93],
    color,
    22,
    24,
    2,
  )
  for (let i = 0; i < 18; i++) {
    const a = (i * TAU) / 18
    b.lock(
      [94 * cos(a), 343 + 74 * sin(a), -229],
      [115 * cos(a), 336 + 94 * sin(a), -218],
      [142 * cos(a), 293 + 111 * sin(a), -188 + 21 * sin(a * 7)],
      24,
      edge,
      22,
    )
  }
  if (tora) {
    for (let i = 0; i < 5; i++) {
      const z = 91 * i - 149
      for (const s of both)
        b.line(
          [
            [0, 446, z],
            [s * 88, 413, z - 11],
            [s * 114, 348, z + 14],
            [s * 102, 289, z - 11],
          ],
          [12, 11, 8, 2],
          spot,
          22,
          10,
          3,
        )
    }
  } else if (!fire) {
    b.ball(29, 402, 137, 89, 52, 77, spot, 22, 24)
    if (pochi) b.ball(-19, 439, -92, 71, 16, 66, spot, 22, 20)
    else b.ball(95, 348, 82, 27, 69, 41, spot, 22, 20)
  } else {
    brushMarks(b, 0, 32, 8, spot, 12, 16, true)
    for (const s of both)
      for (let i = 0; i < 14; i++) {
        const z = i * 33 - 212
        const drift = sin(i * 2.319 + s)
        b.lock(
          [61 * s, 371, z],
          [s * (101 + 17 * drift), 424 + 26 * sin(i * 0.27), z + 44],
          [s * (123 + 51 * drift), 518 + 57 * cos(5.41 * i), z + 118 + 49 * drift],
          32,
          i % 3 ? edge : 0x226ee3,
          21,
        )
        b.lock(
          [46 * s, 367, z],
          [s * 59, 439, z + 61],
          [s * (54 + 34 * drift), 551 + 68 * drift, z + 89 + 34 * drift],
          41,
          i % 3 ? 0x2965d5 : 0x6daeff,
          21,
        )
        b.line(
          [
            [s * 64, 403, z - 23],
            [s * 102, 366, z],
            [s * 112, 323, z - 23],
            [s * 109, 299, z],
            [s * 68, 257, z + 47],
          ],
          [1, 12, 16, 9, 1],
          spot,
          0,
          8,
          3,
        )
      }
  }
  b.finish()
  const head = mm(torso, 0, fire ? 391 : pochi ? 451 : 446, fire ? -243 : pochi ? -273 : -234)
  anim.face = head
  const f = new Coat(head, mat)
  f.ball(0, 0, 0, 145, 131, 129, color, 22, 38, (p, a) => {
    p.x *= 1 - (0.09 * p.y) / 123
  })
  const dome = oval(145, 131, 129)
  // Fitted forehead patches with tapered tips instead of a separate lump.
  if (!fire && !tora) {
    f.skin(
      array(9, (j) =>
        array(48, (i) => {
          const a = (i * TAU) / 48
          const r = j / 8
          const x = -52 + 43 * r * cos(a) + r * r * 5 * sin(a * 7)
          const y = 95 + 24 * r * sin(a) + r * r * 3 * cos(a * 13)
          return V(x, y, dome(x / (1 - (0.09 * y) / 123), y) - 1.4)
        }),
      ),
      (i, j) => tint(pochi ? spot : 0x544143, 0.94 + 0.07 * cos(i * 0.71)),
      22,
    )
  }
  if (fire) {
    for (const s of both) {
      f.trace(
        dome,
        [
          [0, 125],
          [s * 13, 91],
          [s * 9, 71],
          [0, 59],
        ],
        4.5,
        spot,
        4,
      )
      f.trace(
        dome,
        [
          [s * 12, 56],
          [s * 19, 28],
          [s * 27, 18],
          [s * 34, 1],
        ],
        2.4,
        0x1e396f,
        4,
      )
      f.trace(
        dome,
        [
          [s * 8, 13],
          [s * 11, 8],
          [s * 23, -1],
          [s * 39, -13],
        ],
        1.9,
        0x0d2757,
        4,
      )
    }
  }
  for (const s of both) {
    ear(f, s, pochi && s > 0 ? spot : color, fire ? spot : 0xcb8780, fire ? 0.974 : 0.859, fire ? 1.54 : 1)
    for (let i = 0; i < 8; i++) {
      const y = 49 - i * 16
      f.lock(
        [105 * s, y, -27],
        [145 * s, y - 9, -25],
        [s * (157 + 19 * sin(i * 0.76)), y - (fire ? 58 : 21) - 7 * cos(i * 3), -21 + 19 * sin(i * 0.91)],
        21,
        fire ? (i % 2 ? edge : color) : tint(color, 0.932 + 0.069 * sin(i * 2)),
        22,
      )
    }
    for (let i = 0; i < 10; i++) {
      const y = 40 - i * 14
      f.lock(
        [s * (75 + i), y, -60],
        [s * (114 - i), y - 6, -65],
        [s * (146 + 13 * sin(3.47 * i)), y + 8 - 3 * i, -49 + 19 * sin(i)],
        13 + 3 * cos(i),
        tint(edge, 0.93 + 0.07 * cos(i * 2.5)),
        fire ? 21 : 22,
      )
    }
    const brow = pochi
      ? [
          [18, 60],
          [39, 61],
          [67, 62],
          [95, 55],
        ]
      : fire
        ? [
            [12, 28],
            [49, 47],
            [81, 75],
            [114, 66],
          ]
        : [
            [23, 45],
            [55, 56],
            [81, 47],
          ]
    f.trace(
      dome,
      brow.map(([x, y]) => [x * s, y]),
      pochi ? 12 : fire ? 9 : tora ? 4.6 : 1.2,
      pochi ? ink : fire ? spot : tint(color, 0.64),
      3,
    )
    if (tora)
      f.trace(
        dome,
        [
          [s * 14, 22],
          [s * 50, 27],
          [s * 77, 48],
          [s * 111, 55],
        ],
        4.7,
        spot,
        4,
      )
    f.ball(23 * s, -36, -113, 36, 28, 29, fire ? 0x4ca3fa : tora ? 0xe7bd90 : edge, 22, 18)
    for (let j = 0; j < 3; j++) {
      f.ball((24 + j * 8) * s, -29 - j * 4, -139 + j * 2, 2, 2, 2, ink)
      f.line(
        [
          [32 * s, -31 - j * 5, -138],
          [79 * s, -20 - j * 11, -137],
          [135 * s, -14 - j * 21, -139],
          [182 * s, -22 - j * 18, -151],
        ],
        [1, 1.15, 0.84, 0.16],
        fire ? 0x77bdff : 0x604e4a,
        0,
        6,
        3,
      )
      if (pochi || fire || tora)
        f.trace(
          dome,
          [
            [s * 75, -17 - j * 13],
            [s * 96, -19 - j * 12],
            [s * 117, -8 - j * 13],
          ],
          fire ? 7 : tora ? 5 : 2.64,
          spot,
          3,
        )
    }
    if (fire) {
      bristles(f, [s * 87, 76, -76], [s * 109, -63, -65], [s * 68, 71, 31], 54, edge, 18, s)
      for (let j = 0; j < 7; j++) {
        const d = 23 * j
        f.lock(
          [s * (69 + d * 0.423), -41 + 0.12 * d, -104 + d * 0.363],
          [s * (114 + d * 0.337), 11 + d * 0.39, -99 + d * 0.428],
          [s * (178 + d * 0.286), 96 + d * 0.374 + 35 * cos(j * 2.39), -83 + d * 0.516],
          17,
          j % 3 ? 0x286dda : 0x77d6fc,
          21,
        )
      }
      swirls(f, 145, 131, 129, 48, 84, 29, s, spot)
      f.trace(
        dome,
        [
          [s * 12, 32],
          [s * 32, 57],
          [s * 24, 73],
          [s * 7, 113],
        ],
        7,
        spot,
        4,
      )
      f.trace(
        dome,
        [
          [s * 11, 21],
          [s * 53, 30],
          [s * 91, 51],
          [s * 123, 48],
        ],
        9,
        spot,
        4,
      )
      f.trace(
        dome,
        [
          [s * 16, 14],
          [s * 41, -2],
          [s * 71, 1],
          [s * 103, 19],
        ],
        6,
        spot,
        4,
      )
      for (let j = 0; j < 4; j++)
        f.lock(
          [s * (73 + 16 * j), 34, -81],
          [s * (91 + 18 * j), 122, -74],
          [s * (126 + 14 * j), 189 + 44 * cos(j * 2.74), -38],
          23,
          j % 2 ? edge : 0x2861d1,
          21,
        )
      f.lock([s * 23, 36, -116], [s * 95, 77, -94], [s * 189, 181, -45], 25, 0x297fff, 21)
      f.trace(
        dome,
        [
          [s * 21, 48],
          [s * 42, 81],
          [s * 31, 104],
          [s * 21, 124],
        ],
        9,
        spot,
        4,
      )
      fangs(f, s, 41, -52, -132, 1.34)
      f.line(
        [
          [s * 38, -57, -148],
          [s * 47, -79, -155],
          [s * 47, -107, -151],
          [s * 38, -129, -139],
        ],
        [11, 8, 5, 0.3],
        0xe8edfa,
        23,
        10,
        3,
      )
    }
  }
  if (tora) {
    const red = 0xb93036
    f.place(-106, 101, -43, [0, 0.36, 0.19], () => {
      for (const s of both) {
        f.lock([s * 57, 3, 7], [s * 42, -28, 3], [s * 16, -104, 7], 17, 0x821f2a, CLOTH)
        f.lock([s * 26, 0, 9], [s * 61, 13, 9], [s * 97, 18, 3], 38, red, CLOTH)
        f.line(
          [
            [s * 12, 2, -14],
            [s * 56, 26, -11],
            [s * 87, 43, -6],
            [s * 98, 8, -9],
            [s * 56, -19, -11],
            [s * 21, -5, -16],
          ],
          [8, 14, 9, 13, 12, 8],
          red,
          CLOTH,
          12,
          3,
        )
      }
      f.ball(0, 0, -13, 22, 24, 16, 0xcb4043, CLOTH, 18)
    })
    for (let j = -1; j < 2; j++)
      f.trace(
        dome,
        [
          [23 * j, 124],
          [19 * j, 88],
          [29 * j, 57],
          [25 * j, 39],
        ],
        7,
        spot,
        4,
      )
  }
  const nose = fire ? 0x552c46 : pochi ? ink : 0xd3817d
  f.lathe(
    0,
    -18,
    -139,
    [
      [-11, 1.3, 1.2],
      [-7, 9, 6],
      [1, 17, 9],
      [7, 15, 7],
      [9, 9, 4],
    ],
    nose,
    22,
    18,
  )
  for (const s of both)
    f.line(
      [
        [s * 2, -26, -146],
        [s * 5, -19, -148],
        [s * 11, -17, -146],
        [s * 13, -20, -144],
      ],
      [0.2, 1.7, 1.4, 0.1],
      ink,
      0,
      6,
      3,
    )
  f.ball(1, -14, -147, 4, 0.8, 0.8, 0xf5c1bb)
  f.line(
    [
      [0, -22, -148],
      [0, -39, -146],
      [0, -47, -142],
    ],
    [2.5, 2, 1.3],
    ink,
  )
  if (fire) {
    f.lock([0, 105, 6], [-14, 172, 26], [1, 229, 84], 51, edge, 21)
    f.ball(0, -89, -112, 53, 64, 28, 0x39162c, 22, 26)
    f.ball(0, -109, -122, 36, 13, 16, 0x972d44, 22, 19)
    for (const s of both)
      f.line(
        [
          [s * 7, -31, -145],
          [s * 17, -33, -148],
          [s * 48, -53, -127],
          [s * 73, -47, -94],
        ],
        [2, 14, 10, 1],
        0x2d67c8,
        22,
        12,
        4,
      )
    for (let j = -4; j <= 4; j++)
      f.line(
        [
          [j * 8, -51, -141],
          [j * 8, -67, -144],
        ],
        [4, 0.3],
        ivory,
        23,
        9,
      )
  }
  f.finish()
  anim.blink = eyes(head, mat, {
    x: 53,
    y: 17,
    z: -117,
    w: fire ? 31 : tora ? 30 : 23,
    h: fire ? 16 : tora ? 16 : 22,
    color: fire ? ink : tora ? 0xffe6a3 : ivory,
    iris: fire ? [0xffcc37, 0x24d4aa] : pochi ? 0x453636 : tora ? 0xe9a33b : 0x4e3b2d,
    tilt: fire ? 0.32 : tora ? 0.346 : 0,
    side: 0.28,
    slit: pochi ? 1.5 : fire || tora ? 0.55 : 1.35,
  })
  const jaw = mm(head, 0, fire ? -105 : -43, -74)
  anim.jaw = jaw
  const m = new Coat(jaw, mat)
  m.ball(0, -17, -16, 56, 32, 55, color, 22, 22)
  m.ball(0, -11, -44, 37, fire ? 29 : 19, 21, ink, 22, 16)
  if (!fire) m.ball(0, -10, -56, 20, 10, 14, 0xe5797f, 22, 18)
  if (fire) {
    m.ball(0, -5, -49, 39, 19, 21, 0xc65866, 22, 21)
    for (let j = -4; j <= 4; j++)
      m.line(
        [
          [j * 8, -6, -65],
          [j * 8, 6 + Math.abs(j), -66],
        ],
        [4, 0.3],
        ivory,
        23,
        9,
      )
  }
  for (const s of both)
    m.line(
      [
        [0, -3, -69],
        [s * 20, -8, -68],
        [s * 36, -4, -57],
      ],
      [2, 2.4, 0.84],
      ink,
    )
  m.finish()
  const tails = []
  for (const s of fire ? both : [1]) {
    const path = fire
      ? [
          [0, 0, 0],
          [53 * s, 115, 41],
          [131 * s, 203, 66],
          [210 * s, 248 + s * 87, 8],
          [238 * s, 343 + s * 87, -62],
          [194 * s, 374 + s * 82, -132],
        ]
      : tora
        ? [
            [0, 0, 0],
            [54, 104, 97],
            [21, 181, 132],
            [-89, 233, 117],
            [-149, 185, 69],
            [-128, 142, 36],
          ]
        : pochi
          ? [
              [0, 0, 0],
              [84, 38, 47],
              [111, 128, 84],
              [64, 184, 81],
              [-38, 162, 28],
              [-72, 132, -9],
            ]
          : [
              [0, 0, 0],
              [7, 84, 83],
              [71, 134, 126],
              [159, 161, 142],
              [196, 235, 117],
              [172, 287, 88],
            ]
    tails.push(
      plume(
        torso,
        mat,
        [0, 367, 214],
        path,
        fire ? [43, 57, 61, 57, 49, 1] : [31, 29, 31, 34, 29, 8],
        fire || tora ? color : spot,
        { fire, accent: spot, stripes: fire || tora },
      ),
    )
  }
  anim.animate = (t, m) =>
    flutter(tails, t, m, pochi ? 3.2 : fire ? 1.74 : tora ? 3.11 : 2.17, fire ? 1.24 : 1.55)
}

export function horse(body, mat, key, anim) {
  const c = 0xd2ddec,
    low = 0x89a1bc
  const b = new Coat(body, mat)
  b.back(
    [
      [-955, 1396, 32, 88],
      [-871, 1360, 337, 273],
      [-576, 1360, 381, 429],
      [-156, 1401, 341, 391],
      [216, 1417, 273, 289],
      [524, 1471, 332, 328],
      [689, 1444, 379, 384],
      [854, 1465, 321, 304],
      [996, 1512, 32, 63],
    ],
    (i, j) => tint(c, 0.904 + 0.094 * cos(i * 0.241)),
    22,
    36,
  )
  b.line(
    [
      [0, 1410, -548],
      [0, 1472, -811],
      [0, 1481, -1022],
      [0, 1473, -1191],
    ],
    [364, 328, 243, 216],
    c,
    22,
    32,
    3,
  )
  for (const s of both) {
    bristles(b, [s * 217, 1491, -944], [s * 198, 1571, 598], [s * 61, 282, 348], 162, c, 41, s * 0.19)
    bristles(b, [s * 231, 1481, -766], [s * 294, 1396, 481], [s * 89, 47, 334], 141, 0xc0cede, 27, s)
  }
  for (let j = 0; j < 21; j++) {
    const z = -927 + j * 77
    for (const s of both) {
      b.lock(
        [196 * s, 1481, z],
        [326 * s, 1574, z + 98],
        [s * (306 + 62 * sin(j * 2.7)), 1802 + 129 * sin(j * 1.319), z + 351],
        78,
        tint(c, 0.94 + 0.061 * cos(j)),
        22,
      )
      b.lock(
        [78 * s, 1571, z],
        [148 * s, 1743, z + 116],
        [s * (91 + 72 * sin(j)), 1871 + 142 * sin(j * 0.92), z + 372],
        78,
        c,
        22,
      )
    }
  }
  b.finish()
  const head = mm(body, 0, 1463, -1268)
  anim.face = head
  const f = new Coat(head, mat)
  f.back(
    [
      [-611, -104, 24, 23],
      [-570, -98, 112, 62],
      [-497, -92, 169, 91],
      [-341, -66, 164, 136],
      [-133, -5, 203, 221],
      [38, 16, 224, 201],
      [165, 18, 170, 174],
      [232, 27, 38, 46],
    ],
    c,
    22,
    34,
  )
  for (const s of both) {
    f.line(
      [
        [s * 51, 131, -149],
        [s * 65, 276, -113],
        [s * 76, 394, -39],
        [s * 105, 503, 94],
      ],
      [39, 31, 24, 2],
      (i, j) => (j > 8 ? 0xdaac77 : ivory),
      23,
      14,
      4,
    )
    f.line(
      [
        [s * 191, 9, -7],
        [s * 228, 119, 38],
        [s * 266, 244, 76],
        [s * 356, 327, 251],
      ],
      [44, 41, 25, 2],
      (i, j) => (j > 7 ? 0xdaac77 : ivory),
      23,
      14,
      4,
    )
    f.lock([s * 137, 101, 66], [s * 193, 206, 132], [s * 276, 256, 263], 61, low, 22)
    f.line(
      [
        [s * 134, 57, -178],
        [s * 181, 29, -107],
        [s * 199, 45, -55],
        [s * 209, 92, -7],
      ],
      [6, 29, 42, 3],
      0xb95655,
      22,
      12,
      3,
    )
    f.ball(s * 51, -95, -598, 9, 5, 5, 0x584352, 22, 12)
    f.line(
      [
        [s * 45, -87, -601],
        [s * 57, -88, -601],
        [s * 64, -94, -598],
        [s * 69, -109, -590],
      ],
      [0.2, 2.4, 2, 0.4],
      0x928295,
      22,
      7,
      3,
    )
    f.line(
      [
        [s * 58, 61, -278],
        [s * 134, 105, -260],
        [s * 181, 127, -182],
        [s * 214, 136, -114],
      ],
      [1, 7, 9, 0.5],
      ink,
      0,
      8,
      3,
    )
    f.line(
      [
        [s * 87, 49, -287],
        [s * 141, 68, -227],
        [s * 188, 89, -139],
        [s * 231, 143, -27],
      ],
      [5, 26, 32, 1],
      0xa83c36,
      22,
      12,
      4,
    )
    f.line(
      [
        [s * 55, 84, -293],
        [s * 118, 116, -234],
        [s * 176, 134, -147],
        [s * 211, 167, -75],
      ],
      [3, 29, 39, 2],
      c,
      22,
      12,
      4,
    )
    f.line(
      [
        [s * 109, 51, -257],
        [s * 153, 37, -204],
        [s * 192, 37, -146],
        [s * 206, 95, -64],
      ],
      [2, 11, 14, 2],
      0x9d4248,
      22,
      9,
      4,
    )
    for (let i = 0; i < 4; i++)
      f.lock(
        [s * (96 + i * 21), 72, -131],
        [s * (137 + i * 19), 126, -11],
        [s * (193 + 24 * i), 191 + i * 17, 121],
        23 + 4 * i,
        i % 2 ? c : 0xb8cde0,
        21,
      )
    f.line(
      [
        [0, -121, -598],
        [s * 127, -129, -579],
        [s * 163, -144, -472],
        [s * 141, -142, -344],
      ],
      [4, 5, 4, 1],
      0x433d52,
      0,
      7,
      2,
    )
  }
  f.line(
    [
      [0, 183, -51],
      [0, 289, -57],
      [0, 411, -8],
      [0, 544, 76],
    ],
    [41, 37, 24, 1],
    (i, j) => (j > 8 ? 0xd4ac76 : ivory),
    23,
    16,
    4,
  )
  f.finish()
  anim.blink = eyes(head, mat, {
    x: 151,
    y: 76,
    z: -257,
    w: 58,
    h: 28,
    tilt: 0.274,
    side: 0.534,
    color: 0xecf3fa,
    iris: 0xad4250,
  })
  const m = new Coat((anim.jaw = mm(head, 0, -145, -191)), mat)
  m.ball(0, -36, -169, 135, 58, 197, c, 22, 22)
  m.finish()
  const tails = []
  for (let j = -2; j <= 2; j++) {
    const q = 1 - Math.abs(j) * 0.295
    tails.push(
      plume(
        body,
        mat,
        [j * 55, 1489, 695],
        [
          [0, 0, 0],
          [134 * j, 421 * q, 393],
          [396 * j, 911 * q, 750],
          [544 * j + 146, 1436 * q, 927],
          [579 * j + 247, 1766 * q, 773],
          [602 * j + 44, 2031 * q, 409],
          [534 * j - 72, 1977 * q, 114],
        ],
        [111, 128, 144, 148, 114, 58, 5],
        c,
        { accent: low, ridge: true },
      ),
    )
  }
  anim.animate = (t, m) => flutter(tails, t, m, 1.16, 0.85)
}

export function tapir(body, mat, key, anim) {
  const hide = 0xad451b,
    sand = 0xe0b57a,
    band = 0xeee9df
  const b = new Coat(body, mat)
  b.back(
    [
      [-921, 1238, 58, 64],
      [-832, 1227, 415, 381],
      [-484, 1286, 521, 555],
      [-144, 1281, 542, 562],
      [397, 1209, 474, 473],
      [662, 1201, 444, 492],
      [848, 1268, 328, 343],
      [923, 1238, 48, 53],
    ],
    (i, j) => tint(hide, 0.893 + 0.095 * sin(i * 0.18)),
    22,
    34,
  )
  for (const s of both)
    for (let j = 0; j < 18; j++) {
      const z = -742 + j * 79
      b.lock(
        [s * 385, 1303, z],
        [s * 486, 1498, z + 74],
        [s * (443 + 52 * sin(j)), 1602 + 86 * sin(j * 1.22), z + 194],
        91,
        tint(hide, 1 + 0.091 * cos(j * 2)),
        22,
      )
    }
  b.finish()
  const head = mm(body, 0, 1052, -827)
  anim.face = head
  const f = new Coat(head, mat)
  f.ball(0, 74, 0, 391, 417, 379, hide, 22, 36)
  for (const s of both) {
    f.lock([s * 236, 309, 14], [s * 361, 362, 7], [s * 406, 577, -46], 106, hide, 22)
    f.lock([s * 278, 337, -51], [s * 343, 384, -70], [s * 401, 532, -54], 66, sand, 22)
    for (let j = 0; j < 6; j++) {
      const y = 262 - j * 57
      f.lock(
        [s * 204, y, -143],
        [s * 344, y - 76, -133],
        [s * (415 + 47 * sin(j * 2)), y - 242, -16],
        95,
        tint(sand, 0.968 + 0.042 * sin(j)),
        22,
      )
    }
    f.line(
      [
        [s * 71, 31, -364],
        [s * 151, 82, -337],
        [s * 257, 113, -262],
        [s * 311, 88, -136],
      ],
      [17, 39, 35, 3],
      ink,
      22,
      10,
      3,
    )
    f.line(
      [
        [s * 141, -48, -336],
        [s * 219, -151, -378],
        [s * 307, -216, -406],
        [s * 382, -138, -463],
      ],
      [65, 52, 43, 2],
      ivory,
      23,
      14,
      4,
    )
    // Distinct temple bands painted on the broad cheeks.
    const cheek = oval(391, 417, 379, 0, 74)
    for (let j = 0; j < 3; j++)
      f.trace(
        cheek,
        [
          [s * (78 + 33 * j), -13 - j * 52],
          [s * (189 + 39 * j), -64 - j * 35],
          [s * (265 + 24 * j), -46 - j * 41],
          [s * (358 - j * 14), 39 - j * 24],
        ],
        24 - j * 3,
        ink,
        8,
      )
    f.ball(s * 213, -71, -295, 19, 24, 18, ink)
  }
  f.ball(0, -139, -251, 213, 147, 114, 0x511f28, 22, 28)
  for (let j = 0; j < 5; j++) {
    f.place(0, 0, 0, [0, 0, j % 2 ? 0.34 : -0.318], () => {
      f.lathe(
        0,
        j * 53 + 187,
        0,
        [
          [-41, 387 - j * 17, 381 - j * 21],
          [-34, 402 - j * 17, 397 - j * 21],
          [41, 398 - j * 17, 391 - j * 21],
          [48, 389 - j * 17, 387 - j * 21],
        ],
        tint(band, 0.891 + 0.023 * j),
        CLOTH,
        32,
      )
    })
  }
  f.finish()
  anim.blink = eyes(head, mat, {
    x: 187,
    y: 18,
    z: -338,
    w: 66,
    h: 33,
    color: 0xfff4bd,
    iris: 0x8e573d,
    tilt: 0.28,
    side: 0.49,
  })
  const trunk = mm(head, 0, -13, -324)
  const t = new Coat(trunk, mat)
  const guide = [
    [0, 0, 0],
    [0, -116, -169],
    [0, -237, -361],
    [0, -264, -548],
    [0, -191, -721],
    [0, 15, -804],
    [0, 245, -791],
  ]
  t.line(guide, [122, 151, 134, 106, 82, 72, 48], 0xc07a43, 22, 24, 4)
  for (let j = 2; j < 23; j++) {
    const i = j * 24 * 3
    const pts = array(15, (k) => t.p.slice(i + 3 * k, i + 3 * k + 3))
    t.line(pts, 2.4, 0x884530, 22, 5)
  }
  t.ball(0, 251, -799, 43, 7, 32, ink, 0, 18)
  t.line(
    [
      [0, 227, -747],
      [-3, 249, -741],
      [0, 279, -741],
    ],
    [15, 11, 1],
    sand,
    22,
    12,
    2,
  )
  t.finish()
  const tail = plume(
    body,
    mat,
    [0, 1275, 881],
    [
      [0, 0, 0],
      [-46, 178, 132],
      [36, 411, 257],
      [184, 553, 179],
      [369, 557, 28],
    ],
    [32, 24, 21, 15, 23],
    hide,
  )
  anim.animate = (time, m, response) => {
    const a = m?.attack
    trunk.rotation.set(
      0.142 * sin(1.43 * time) + 0.438 * (a?.strike || 0) - 0.12 * (a?.wind || 0) + .09 * (response?.gesture || 0),
      0.437 + 0.057 * cos(2.13 * time) + 0.628 * (a?.turn || 0),
      0.178 * sin(time),
    )
    flutter([tail], time, m, 2.176, 2.06)
  }
}
