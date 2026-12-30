import { mantle } from './bijuSculpt.js'
import { Coat, both, ivory, mm, oval, eyes, plume, flutter, curve } from './beastSculpt.js'
import { sin, cos, TAU, tint, array } from './geo.js'

const ink = 0x1d1823

// The two pedipalps fold in against the fangs, independently of the eight
// walking limbs. Pairing these with the jaw gives the pounce a closing beat.
export function spider(body, mat, key, anim) {
  const dark = 0x251d2b,
    red = 0xc93530,
    amber = 0xee962e
  const b = new Coat(body, mat)
  b.ball(0, 876, 448, 601, 601, 728, dark, 23, 36)
  b.ball(0, 768, -176, 457, 396, 523, 0x211c24, 23, 34)
  for (const s of both) {
    for (let j = 0; j < 8; j++) {
      const a = 1.173 + j * 0.216
      b.lock(
        [s * 323, 888 + j * 23, 101 + j * 66],
        [s * (452 + 71 * sin(a)), 1079 + j * 17, 151 + j * 86],
        [s * 399, 1338 - j * 29, 281 + j * 93],
        59,
        j % 3 === 0 ? amber : 0xb75424,
        22,
      )
    }
    for (let i = 0; i < 32; i++) {
      const a = (TAU * i) / 32,
        z = 439 + 534 * cos(a),
        h = 885 + 457 * sin(a)
      b.lock(
        [s * 341, h, z],
        [s * 421, h + 36, z + 33],
        [s * (504 + 52 * cos(i * 1.163)), h + 98, z + 157],
        44,
        0x382b3a,
        22,
      )
    }
    b.line(
      [
        [s * 117, 1398, 193],
        [s * 237, 1434, 438],
        [s * 119, 1444, 593],
        [s * 61, 1341, 861],
      ],
      [3, 52, 61, 1],
      amber,
      21,
      11,
      4,
    )
  }
  b.finish()
  const face = mm(body, 0, 801, -571)
  anim.face = face
  const f = new Coat(face, mat)
  f.ball(0, 0, 0, 371, 291, 252, dark, 23, 34)
  for (const s of both) {
    f.line(
      [
        [s * 117, 29, -172],
        [s * 193, 182, -147],
        [s * 274, 311, -127],
        [s * 249, 527, -122],
      ],
      [74, 79, 49, 1],
      ink,
      23,
      14,
      4,
    )
    for (let j = 0; j < 9; j++) {
      const a = 0.217 * j
      f.lock(
        [s * 297 * cos(a), 188 * sin(a), -36],
        [s * 376 * cos(a), 307 * sin(a), -36],
        [s * 408 * cos(a), 376 * sin(a), 56],
        41,
        dark,
        22,
      )
    }
    for (let i = 0; i < 32; i++) {
      const a = 0.11 + (1.53 * i) / 31,
        sway = sin(i * 1.73)
      const x = s * 253 * cos(a),
        y = 176 * sin(a)
      f.lock(
        [x, y, -111],
        [x * 1.26, y * 1.29, -145],
        [x * 1.51 + s * 33 * sway, y * 1.53 + 41 * sway, -103 + 27 * sway],
        16 + 7 * sway,
        tint(0x574041, 0.94 + 0.22 * sway),
        21,
      )
    }
    for (const [x, y, z, r] of [
      [225, -39, -201, 33],
      [213, 93, -187, 43],
      [45, 141, -213, 24],
    ]) {
      f.ball(x * s, y, z, r * 1.121, r * 1.121, r, ink, 23, 14)
      f.ball(x * s, y, z - r * 0.292, r, r, r, 0x591e26, 23, 16)
      f.ball(x * s + r * 0.21, y + r * 0.347, z - r * 1.177, r * 0.197, r * 0.195, r * 0.11, 0xf7baba, 22, 10)
    }
  }
  f.finish()
  anim.blink = eyes(face, mat, {
    x: 92,
    y: 39,
    z: -247,
    w: 62,
    h: 64,
    color: red,
    iris: 0x61242e,
    side: 0.261,
    slit: 0.94,
  })
  const jaw = mm(face, 0, -107, -158)
  anim.jaw = jaw
  const m = new Coat(jaw, mat)
  m.ball(0, -38, -39, 139, 92, 64, 0x652336, 22, 22)
  const palps = []
  for (const s of both) {
    m.line(
      [
        [s * 83, 14, -53],
        [s * 127, -68, -94],
        [s * 96, -146, -137],
        [s * 48, -182, -141],
      ],
      [38, 31, 16, 2],
      ivory,
      23,
      12,
      4,
    )
    const arm = mm(face, s * 224, -81, -111),
      p = new Coat(arm, mat)
    p.line(
      [
        [0, 0, 0],
        [s * 106, -54, -83],
        [s * 139, -157, -156],
        [s * 108, -236, -184],
      ],
      [58, 61, 46, 23],
      dark,
      23,
      14,
      3,
    )
    p.line(
      [
        [s * 134, -192, -177],
        [s * 86, -237, -192],
        [s * 13, -262, -217],
      ],
      [39, 28, 2],
      0x83533a,
      23,
      14,
      3,
    )
    p.finish()
    palps.push([s, arm])
  }
  m.finish()
  anim.animate = (t, m) => {
    for (const [s, arm] of palps) {
      const hit = (s > 0 ? m?.attack.near : m?.attack.far) || 0
      arm.rotation.set(
        0.135 + 0.138 * cos(2.2 * t) + 0.602 * hit,
        s * (0.398 + 0.153 * sin(2.86 * t) + 0.551 * hit),
        s * (0.226 * (m?.walk || 0) + 0.419 * hit),
      )
    }
  }
}

export function salamander(body, mat, key, anim) {
  const hide = 0x774f40,
    petal = 0x875591
  const b = new Coat(body, mat)
  b.back(
    [
      [-1132, 646, 148, 191],
      [-998, 657, 399, 266],
      [-621, 611, 536, 315],
      [-317, 595, 587, 341],
      [49, 557, 593, 369],
      [497, 539, 497, 341],
      [792, 498, 369, 267],
      [1038, 479, 198, 144],
      [1149, 461, 18, 24],
    ],
    hide,
    22,
    34,
  )
  for (const s of both) {
    for (let j = -5; j < 8; j++) {
      const z = 127 * j
      const x = (462 - 1.771 * j * j) * s
      b.line(
        [
          [x, 594, z],
          [x * 0.903, 712, z],
          [x * 0.573, 868 - 2 * j * j, z],
          [0, 933 - 2 * j * j, z],
        ],
        [2, 11, 14, 16],
        0x603f33,
        22,
        9,
        3,
      )
      for (let i = 0; i < 5; i++) {
        const a = i * 0.318
        const k = sin(j * 3.114 + i * 1.75)
        const w = 29 + 17 * k
        b.ball(
          s * (583 - 3.1 * j * j) * cos(a),
          569 + (336 - 1.651 * j * j) * sin(a),
          z,
          w,
          w,
          w * 1.145,
          k > 0.1 ? 0x352124 : 0x5d392f,
          22,
          11,
        )
      }
    }
  }
  b.finish()
  const tail = plume(
    body,
    mat,
    [0, 514, 784],
    [
      [0, 0, 0],
      [157, 13, 425],
      [518, 152, 737],
      [962, 351, 774],
      [1318, 738, 444],
      [1266, 1151, 253],
    ],
    [217, 201, 146, 101, 64, 4],
    hide,
    { stripes: true, accent: 0x423133 },
  )
  const face = mm(body, 0, 663, -975)
  anim.face = face
  const f = new Coat(face, mat)
  f.ball(0, 0, 0, 483, 273, 356, hide, 22, 34)
  f.ball(0, -29, -86, 471, 159, 309, 0x895b44, 22, 34)
  const brow = oval(483, 273, 356)
  for (let i = 0; i < 53; i++) {
    const x = 406 * sin(2.4 * i),
      y = (75 + (176 * i) / 53) * Math.sqrt(1 - (x / 483) ** 2)
    if (Math.abs(x) > 100 && Math.abs(x) < 311 && y < 168) continue
    const r = 9 + 11 * (1 + sin(i * 1.76)) * 0.5
    f.ball(x, y, brow(x, y), r, r * 0.75, r, i % 3 === 0 ? 0x4a2d2b : 0x643736, 23, 10)
  }
  const gills = []
  for (let j = 0; j < 14; j++) {
    const a = ((j + 0.5) * TAU) / 14
    const hinge = mm(face, 276 * sin(a), 171 * cos(a), 43),
      tuft = new Coat(hinge, mat)
    const len = 596 + 71 * sin(j * 2.731) - 459 * Math.max(0, -cos(a)) ** 2
    const col = tint(petal, 0.83 + 0.17 * cos(j * 2.14))
    tuft.lock([0, -34, 0], [0, len * 0.389, 37], [0, len, 169], 233, col, 21)
    tuft.line(
      [
        [0, 11, -108],
        [2, len * 0.344, -114],
        [-8, len * 0.701, -9],
        [0, len, 169],
      ],
      [32, 27, 19, 1],
      tint(col, 1.24),
      22,
      9,
      4,
    )
    tuft.finish()
    gills.push({ hinge, a })
  }
  for (const s of both) {
    f.ball(s * 241, 108, -156, 99, 102, 108, hide, 22, 20)
    f.ball(s * 49, 63, -349, 13, 8, 11, ink)
    for (let j = 0; j < 5; j++)
      f.ball(s * (329 + 21 * sin(j)), 4 + j * 16, -283 + j * 8, 14, 16, 11, 0x2d1f24, 22, 10)
    f.line(
      [
        [s * 139, 156, -227],
        [s * 204, 179, -248],
        [s * 266, 194, -209],
        [s * 328, 155, -183],
      ],
      [5, 26, 34, 2],
      0x603a31,
      22,
      12,
      3,
    )
  }
  f.finish()
  anim.blink = eyes(face, mat, {
    x: 232,
    y: 117,
    z: -252,
    w: 67,
    h: 50,
    color: 0xedc178,
    bar: true,
    side: 0.391,
    tilt: 0.04,
  })
  const jaw = mm(face, 0, -67, -28)
  anim.jaw = jaw
  const p = new Coat(jaw, mat)
  p.ball(0, -44, -61, 449, 124, 305, 0x805847, 22, 34)
  p.ball(0, 4, -83, 446, 42, 296, 0x522334, 22, 34)
  p.line(
    [
      [-411, -7, -183],
      [-264, -11, -309],
      [0, -9, -379],
      [264, -11, -309],
      [411, -7, -183],
    ],
    [3, 8, 11, 8, 3],
    0x40252d,
    22,
    11,
    5,
  )
  p.finish()
  anim.animate = (t, m) => {
    for (const { hinge, a } of gills)
      hinge.rotation.set(0.243 + 0.115 * sin(t * 3.5 + 3 * a) - 0.343 * (m?.attack.open || 0), 0, -a, 'ZXY')
    flutter([tail], t, m, 1.31, 0.785)
  }
}

function spire(b, x, y, z, r, dx, dy, dz, c) {
  b.line(
    [
      [x, y, z],
      [x + dx * 0.441, y + dy * 0.472, z + dz * 0.365],
      [x + dx * 0.77, y + dy * 0.771, z + dz * 0.71],
      [x + dx, y + dy, z + dz],
    ],
    [r, r * 0.68, r * 0.34, 0.97],
    (i, j) => tint(c, 0.871 + 0.11 * sin(i * 1.54 + j * 0.513)),
    23,
    11,
    2,
  )
}
export function turtle(body, mat, key, anim) {
  const shell = 0x73717e,
    skin = 0x756672,
    edge = 0xaaa6b5
  const b = new Coat(body, mat)
  b.ball(0, 861, 78, 777, 529, 952, skin, 22, 34)
  b.ball(0, 1153, 86, 893, 656, 1177, shell, 23, 42)
  b.lathe(
    0,
    1103,
    87,
    [
      [-193, 782, 983],
      [-109, 884, 1116],
      [-81, 914, 1144],
      [-44, 964, 1171],
      [57, 938, 1162],
      [99, 891, 1121],
    ],
    (i, j) => (j === 2 ? 0x433d56 : tint(edge, 1 + 0.059 * cos(i * 2.41))),
    22,
    42,
  )
  for (let row = 0; row < 4; row++) {
    const n = 19 - 4 * row
    for (let j = 0; j < n; j++) {
      const a = (TAU * (j + 0.5 * (row % 2))) / n,
        u = 0.061 + 0.429 * row
      const x = sin(a) * cos(u),
        z = cos(a) * cos(u),
        y = sin(u)
      const r = 164 + 41 * sin(j * 2.167 + row * 1.837)
      const stretch = 0.921 + 0.283 * sin(j * 2.13 + row * 5.79)
      for (let k = 0; k < 3; k++) {
        const span = (k + 1) * 0.067
        b.lock(
          [x * 748, 1051 + 615 * y, 64 + 992 * z],
          [x * 944 + 126 * cos(a) * sin(k * 3.114), 1151 + 679 * y, 112 + 1273 * z],
          [
            x * (1146 + 143 * sin(k + row)) + 161 * cos(a) * sin(k * 3.114),
            1173 + 811 * y,
            87 + z * 1311 + 121 * span,
          ],
          r * 0.836,
          tint(shell, 0.897 + 0.17 * cos(j * 1.327 + k)),
          23,
        )
      }
      b.ball(
        x * 885,
        1153 + 634 * y,
        86 + 1156 * z,
        r,
        r * 0.79,
        r * 1.185,
        tint(shell, 0.83 + 0.146 * cos(j * 1.14)),
        23,
        12,
      )
      spire(
        b,
        x * 876,
        1153 + 641 * y,
        86 + 1127 * z,
        r * 0.913,
        x * 447 * stretch,
        (y + 0.2) * 413 * stretch,
        z * 448 * stretch + 113,
        edge,
      )
    }
  }
  b.finish()
  const face = mm(body, 0, 978, -1016)
  anim.face = face
  const f = new Coat(face, mat)
  f.ball(0, 0, 0, 397, 392, 279, 0x743c41, 22, 34)
  f.ball(0, 79, 0, 429, 388, 249, shell, 23, 38)
  for (const s of both) {
    // The upper plate masks a single eye. The pointed cheeks shelter
    // dark red folds that contract in towards the lower mandible.
    f.line(
      [
        [s * 93, 326, -91],
        [s * 271, 223, -139],
        [s * 348, 46, -111],
        [s * 319, -187, -132],
        [s * 212, -311, -161],
      ],
      [123, 149, 137, 111, 12],
      skin,
      23,
      14,
      3,
    )
    for (let j = 0; j < 3; j++) {
      spire(
        f,
        s * (273 + 39 * sin(j)),
        128 - j * 141,
        -114,
        115,
        s * (293 - j * 36),
        -113 - j * 34,
        -86,
        edge,
      )
      f.line(
        [
          [s * 106, -72 - j * 44, -249],
          [s * 151, -96 - j * 53, -224],
          [s * 248, -78 - j * 47, -196],
        ],
        [4, 21, 6],
        0x4c2835,
        22,
        9,
        3,
      )
    }
    f.line(
      [
        [0, 395, -71],
        [s * 153, 278, -176],
        [s * 227, 187, -188],
        [s * 161, 24, -244],
      ],
      [154, 125, 98, 19],
      shell,
      23,
      19,
      3,
    )
  }
  for (const s of both) {
    f.line(
      [
        [s * 51, 372, -154],
        [s * 151, 286, -281],
        [s * 237, 189, -286],
        [s * 277, 48, -221],
        [s * 247, -112, -181],
      ],
      [18, 57, 51, 43, 2],
      0x9b95a9,
      23,
      12,
      4,
    )
    for (let i = 0; i < 4; i++) {
      const x = s * (91 + 29 * i)
      f.line(
        [
          [x, 299, -193],
          [x, 221, -275],
          [x + 19 * s, 167, -299],
          [x + 41 * s, 113, -256],
        ],
        [2, 7, 6, 1],
        0x534659,
        23,
        8,
        3,
      )
      f.line(
        [
          [s * 46, -56 - 21 * i, -271],
          [s * 132, -43 - i * 27, -276],
          [s * 224, -69 - 17 * i, -243],
          [s * 255, -72 - 17 * i, -204],
        ],
        [2, 15, 12, 2],
        i % 2 ? 0x4a2d32 : 0x754141,
        22,
        9,
        4,
      )
    }
  }
  spire(f, 0, 253, -184, 146, 0, -347, -224, edge)
  spire(f, 0, 379, -44, 124, 0, 247, 24, edge)
  f.line(
    [
      [29, 122, -271],
      [82, 81, -273],
      [167, 87, -263],
      [263, 158, -218],
    ],
    [28, 50, 59, 17],
    shell,
    22,
    13,
    3,
  )
  f.finish()
  const left = mm(face, -135, 62, -283)
  anim.blink = eyes(left, mat, { x: 0, y: 0, z: 0, w: 54, h: 48, color: ink, iris: 0xf3b12b, side: 0.131 })
  const jaw = mm(face, 0, -157, -127)
  anim.jaw = jaw
  const p = new Coat(jaw, mat)
  p.ball(0, -54, -14, 321, 197, 173, skin, 23, 24)
  p.ball(0, 7, -131, 256, 61, 39, 0x531d31, 22, 22)
  for (let j = -5; j <= 5; j++) {
    const h = Math.abs(j)
    const z = -182 + j * j * 1.637
    spire(p, j * 42, -29, z, 22, -4 * j, 49 + h * 9 + 13 * sin(3.77 * j), -17, 0xe6d4ad)
    p.line(
      [
        [j * 38, -34, z + 11],
        [j * 31, -128, z + 17],
        [j * 26, -189, z + 51],
      ],
      [3, 8, 2],
      0x534358,
      23,
      7,
      4,
    )
  }
  p.finish()
  const tails = []
  for (const s of [-1, 0, 1])
    tails.push(
      plume(
        body,
        mat,
        [193 * s, 967, 867],
        [
          [0, 0, 0],
          [432 * s, 171, 397],
          [838 * s, 693, 683],
          [1121 * s, 1419 - s * s * 277, 426],
          [1428 * s, 2081 - s * s * 386, 91],
          [1157 * s, 2385 - s * s * 477, -423],
        ],
        [178, 263, 256, 206, 169, 4],
        shell,
        { accent: edge, ridge: true },
      ),
    )
  anim.animate = (t, m) => flutter(tails, t, m, 1.25, 1.043)
}

// Octopus lower body. The eight distinct curves carry two staggered
// rows of suckers per arm and fan out around a flexible ground skirt.
export function ox(body, mat, key, anim) {
  const hide = 0x6a5457,
    pale = 0xb28779
  const b = new Coat(body, mat)
  mantle(
    b,
    [
      [1, 28, 21],
      [4, 448, 334],
      [89, 552, 409],
      [264, 542, 436],
      [532, 433, 371],
      [917, 472, 319],
      [1201, 592, 329],
      [1438, 726, 357],
      [1567, 694, 352],
      [1738, 438, 283],
      [1851, 321, 183],
    ],
    hide,
  )
  for (const s of both) {
    b.line(
      [
        [s * 96, 1764, -172],
        [s * 219, 1636, -287],
        [s * 390, 1553, -342],
        [s * 608, 1497, -308],
      ],
      [98, 104, 72, 8],
      hide,
      22,
      18,
      4,
    )
    for (let j = 0; j < 3; j++)
      b.line(
        [
          [s * (161 + j * 46), 1678, -294],
          [s * (207 + j * 62), 1566, -388],
          [s * (99 + j * 77), 1422, -491],
        ],
        [3, 15, 2],
        0x574346,
        22,
        9,
        4,
      )
  }
  b.finish()
  const face = mm(body, 0, 1864, -418)
  anim.face = face
  const f = new Coat(face, mat)
  f.ball(0, 0, 0, 371, 386, 338, hide, 22, 52, (p, a, j) => {
    const h = p.y
    p.x *= 1 - 0.241 * Math.max(0, -h / 386)
    p.z -= Math.max(0, -cos(a)) * (31 * sin(9 * a) * sin(j * 0.145) ** 2 + 15 * cos(19 * a + 0.116 * j))
  })
  const brow = oval(371, 386, 338)
  for (const s of both) {
    f.line(
      [
        [s * 32, 93, -329],
        [s * 119, 151, -338],
        [s * 213, 169, -279],
        [s * 271, 222, -194],
      ],
      [6, 33, 27, 3],
      0x493941,
      22,
      11,
      4,
    )
    for (let j = 0; j < 5; j++) {
      const d = j * 24
      f.trace(
        brow,
        [
          [s * (19 + d), 345 - d * 0.296],
          [s * (14 + d), 249],
          [s * (49 + d * 0.813), 166],
          [s * (67 + d * 0.842), 116],
        ],
        j % 2 ? 7 : 4,
        0x44333e,
        9,
      )
    }
    const broken = s === 1
    const path = [
      [s * 155, 239, 21],
      [s * 217, 388, 0],
      [s * 367, 467, -18],
      [s * 522, 433, -66],
      [s * 577, 282, -111],
      [s * 545, 115, -191],
      [s * 477, -44, -286],
    ]
    const widths = [128, 141, 122, 106, 92, 54, 2]
    if (broken) {
      path.splice(4)
      widths.splice(4)
      f.ball(s * 522, 433, -66, 78, 92, 83, 0x624848, 23, 12)
    }
    f.line(
      path,
      widths,
      (i, j) =>
        tint(0x93746c, 0.799 + 0.096 * sin(i * 2.29 + 0.066 * j) + 0.045 * cos(j * 0.773) + 0.024 * j),
      23,
      28,
      5,
    )
    for (let i = 0; i < 4; i++) {
      f.line(
        [
          [s * (91 + 32 * i), 264, -138],
          [s * (201 + 27 * i), 423, -127],
          [s * (333 + 32 * i), 503 - i * 22, -121],
          [s * (514 + 11 * i), 445 - 17 * i, -168],
        ],
        [2, 9, 7, 1],
        0x5f4b51,
        22,
        8,
        4,
      )
    }
    f.line(
      [
        [s * 197, 46, -141],
        [s * 331, 89, -104],
        [s * 436, 221, -101],
      ],
      [46, 38, 2],
      0x635054,
      22,
      10,
      3,
    )
    f.lock([s * 286, 131, -32], [s * 446, 199, 41], [s * 508, 284, 66], 91, hide, 22)
    f.trace(
      brow,
      [
        [s * 14, 71],
        [s * 83, 144],
        [s * 169, 166],
        [s * 231, 211],
      ],
      24,
      0x573f40,
      7,
    )
    for (let j = 0; j < 4; j++)
      f.trace(
        brow,
        [
          [s * 184, 89 - j * 37],
          [s * 243, 109 - j * 47],
          [s * 300, 49 - j * 58],
        ],
        6,
        0x492f36,
        4,
      )
    f.line(
      [
        [s * 203, 106, -259],
        [s * 321, 152, -201],
        [s * 369, 203, -122],
      ],
      [63, 47, 1],
      hide,
      22,
      12,
      3,
    )
  }
  // The long nasal bridge runs into a flat, ochre, folded muzzle.
  f.lathe(
    0,
    0,
    0,
    [
      [-226, 152, 76, 0, -332],
      [-194, 189, 94, 0, -371],
      [-137, 181, 101, 0, -354],
      [-79, 134, 96, 0, -338],
      [3, 103, 84, 0, -332],
      [84, 79, 51, 0, -301],
      [141, 49, 39, 0, -281],
    ],
    0x947775,
    22,
    36,
  )
  for (const s of both) {
    f.line(
      [
        [s * 81, -164, -451],
        [s * 134, -143, -441],
        [s * 142, -96, -424],
        [s * 117, -72, -426],
      ],
      [7, 32, 31, 3],
      0xa98b7d,
      22,
      11,
      4,
    )
    f.line(
      [
        [s * 58, -139, -457],
        [s * 91, -123, -454],
        [s * 102, -95, -439],
      ],
      [4, 14, 3],
      0x3c2c32,
      22,
      10,
      3,
    )
    f.line(
      [
        [0, -169, -466],
        [s * 69, -178, -461],
        [s * 126, -153, -447],
        [s * 144, -143, -421],
      ],
      [7, 5, 4, 1],
      0x4c3434,
      22,
      10,
      4,
    )
    f.line(
      [
        [s * 71, 51, -356],
        [s * 88, -16, -397],
        [s * 119, -64, -391],
      ],
      [2, 9, 3],
      0x67494c,
      22,
      9,
      3,
    )
    for (let j = 0; j < 3; j++)
      f.line(
        [
          [s * (23 + j * 31), 33, -399 + j * 7],
          [s * (31 + j * 19), -56, -431 + j * 7],
          [s * (38 + j * 15), -103, -454 + j * 6],
        ],
        [2, 4, 1],
        0x67494c,
        22,
        7,
        3,
      )
    // Fluted cheekbone and a deep fold from the temple to the hinge.
    f.line(
      [
        [s * 284, 109, -236],
        [s * 265, 11, -234],
        [s * 224, -84, -266],
        [s * 223, -166, -248],
        [s * 182, -278, -216],
      ],
      [1, 17, 26, 22, 0.6],
      0x8c6765,
      22,
      12,
      4,
    )
    for (let i = 0; i < 3; i++)
      f.line(
        [
          [s * (287 + i * 13), 57, -215 + i * 17],
          [s * (233 + i * 27), -57, -263 + i * 22],
          [s * (219 + i * 23), -127, -258 + i * 26],
          [s * (198 + i * 17), -187, -244 + i * 25],
        ],
        [0.2, 4, 5, 0.2],
        0x3b2831,
        0,
        7,
        4,
      )
    spire(f, s * 200, -153, -243, 39, s * 31, -148, -109, 0xc0ad99)
  }
  f.finish()
  const lids = []
  for (const s of both) {
    const eye = mm(face, 164 * s, 63, -318)
    eye.rotation.y = -s * 0.326
    const e = new Coat(eye, mat)
    for (let j = 0; j < 3; j++)
      e.ring(0, 0, -12 + j * 5, 85 + j * 8, 79 + j * 7, 6 - j, j % 2 === 0 ? 0x3e2d38 : 0x92696b, 0, 32, 7)
    e.ball(0, 0, 0, 84, 76, 47, ink, 23, 26)
    e.ball(0, 0, -29, 66, 57, 38, 0xa28898, 22, 22)
    e.ball(0, 0, -38, 55, 49, 41, 0xfff2ee, 0, 22)
    e.finish()
    lids.push(eye)
  }
  anim.blink = (w) => {
    for (const lid of lids) lid.scale.y = 1 - w * 0.931
  }
  const jaw = mm(face, 0, -208, -212)
  anim.jaw = jaw
  const p = new Coat(jaw, mat)
  p.lathe(
    0,
    0,
    0,
    [
      [-271, 38, 76, 0, -54],
      [-206, 91, 92, 0, -81],
      [-112, 164, 103, 0, -102],
      [-74, 197, 124, 0, -86],
      [-11, 173, 153, 0, -52],
    ],
    hide,
    22,
    26,
  )
  p.ball(0, -56, -149, 181, 82, 87, 0x321f2a, 22, 24)
  for (let i = -5; i <= 5; i++) {
    const x = i * 29,
      u = i / 5,
      z = -228 + 36 * u * u
    p.line(
      [
        [x, -103 + 27 * u * u, z + 9],
        [x, -85 + 22 * u * u, z],
        [x, -76 + 22 * u * u, z],
      ],
      [13, 15, 13],
      0xebe0cc,
      23,
      10,
    )
  }
  for (let i = -5; i <= 5; i++) {
    const u = i / 5,
      x = 31 * i
    p.line(
      [
        [x, -71 + 21 * u * u, -231 + 39 * u * u],
        [x, -56 + 13 * u * u, -237 + 39 * u * u],
        [x, -9 + 3 * cos(i), -231 + 39 * u * u],
      ],
      [14, 16, 15],
      0xe8dbc4,
      23,
      10,
    )
    p.line(
      [
        [x, -69 + 18 * u * u, -231 + 39 * u * u],
        [x * 0.68, -127, -204 + 27 * u * u],
        [x * 0.43, -215, -162 + 22 * u * u],
      ],
      [2, 11, 2],
      i % 2 ? 0x503d42 : 0x73595a,
      22,
      8,
      3,
    )
  }
  p.finish()
  const arms = [],
    tails = []
  for (const s of both) {
    const arm = mm(body, s * 642, 1499, -27)
    const a = new Coat(arm, mat)
    a.line(
      [
        [0, 0, 0],
        [s * 185, -153, 23],
        [s * 271, -410, 46],
        [s * 323, -599, -174],
        [s * 363, -798, -319],
      ],
      [215, 227, 159, 177, 113],
      hide,
      22,
      24,
      4,
    )
    a.line(
      [
        [s * 29, 76, -14],
        [s * 117, -64, -14],
        [s * 184, -163, -33],
        [s * 227, -339, -15],
      ],
      [128, 227, 212, 83],
      hide,
      22,
      22,
      4,
    )
    for (let j = 0; j < 5; j++) {
      const x = j * 43
      a.line(
        [
          [s * (63 + x), 99, -96],
          [s * (69 + x), -73, -207],
          [s * (107 + x), -261, -172],
          [s * 241, -427, -139],
        ],
        [2, 21, 19, 3],
        tint(hide, 1.08 - 0.063 * j),
        22,
        10,
        4,
      )
      a.line(
        [
          [s * (199 + x), -422, -89],
          [s * (234 + x), -596, -319],
          [s * (289 + 0.736 * x), -788, -399],
          [s * (287 + 0.623 * x), -853, -441],
        ],
        [4, 21, 13, 1],
        tint(hide, 1.08 - 0.061 * j),
        22,
        9,
        4,
      )
    }
    a.ball(s * 345, -871, -352, 169, 167, 122, hide, 22, 20)
    for (let j = -2; j < 3; j++) {
      const x = s * (345 + 64 * j)
      a.line(
        [
          [s * 353, -864, -347],
          [x, -979, -414],
          [x, -979, -512],
          [x, -911, -524],
        ],
        [64, 48, 42, 17],
        hide,
        22,
        14,
        3,
      )
    }
    a.finish()
    arms.push({ s, arm })
    for (let j = 0; j < 4; j++) {
      const anchor = mm(body, s * (201 + 51 * j), 412, 211 - j * 76)
      const l = new Coat(anchor, mat)
      const guide = curve([
        [0, 0, 0],
        [s * (119 + 211 * j), -115, 499 - j * 147],
        [s * (196 + 271 * j), 123, 943 - j * 233],
        [s * (257 + 371 * j), 906 - j * 156, 1194 - j * 289],
        [s * (367 + 387 * j), 1743 - j * 249, 841 - j * 335],
        [s * (322 + 451 * j), 2487 - j * 449 + 147 * sin(j * 2.41 + s), 269 - j * 283],
        [s * (73 + 487 * j) + 114 * cos(j * s), 2623 - j * 433 + 193 * sin(s + j * 2.553), -71 - j * 159],
      ]).getPoints(32)
      const r = (i) => 201 - 192 * (i / 32) ** 2.23
      l.pipe(
        guide,
        guide.map((_, i) => r(i)),
        (i, k) => tint(hide, 0.951 + 0.096 * cos(i * 0.628 + k * 0.237)),
        22,
        16,
      )
      for (let k = 9; k < 31; k += 2)
        for (const d of both) {
          const i = k + (d > 0 ? 0.59 : 0)
          const q = guide[k],
            norm = guide[k + 1]
              .clone()
              .sub(guide[k - 1])
              .normalize()
          const x = q.x + r(i) * d * 0.349
          const y = q.y + r(i) * 0.948 * norm.z
          const z = q.z - r(i) * 0.942 * norm.y
          const w = r(i) * 0.334
          l.ball(x, y, z, w, w, w * 0.839, pale, 22, 10)
          l.ball(
            x,
            y + w * 0.427 * norm.z,
            z - w * 0.513 * norm.y,
            w * 0.656,
            w * 0.667,
            w * 0.432,
            0x61393d,
            22,
            9,
          )
        }
      l.finish()
      tails.push({ anchor, s, j })
    }
  }
  anim.animate = (t, m) => {
    const a = m?.attack
    for (const { arm, s } of arms) {
      const hit = (s > 0 ? a?.near : a?.far) || 0
      arm.rotation.set(
        0.153 + 0.043 * sin(1.7 * t) + 1.08 * hit,
        s * (0.11 + 0.461 * hit),
        s * (0.16 * (a?.wind || 0) + 0.132 * (m?.air || 0)),
      )
    }
    for (const { anchor, s, j } of tails) {
      const u = t * 1.771 + j * 1.623 + s * 0.842
      const hit = (s > 0 ? a?.near : a?.far) || 0
      anchor.rotation.set(
        0.057 * sin(u) + 0.037 * (m?.beat || 0),
        s * (0.133 * sin(u * 0.843) + hit * 0.487),
        s * (0.044 * cos(u) - 0.117 * hit),
      )
    }
  }
}
