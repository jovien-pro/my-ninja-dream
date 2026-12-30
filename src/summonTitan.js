import { Coat, both, ivory, mm, eyes, plume, flutter } from './beastSculpt.js'
import { cos, sin, TAU, PI, tint, array, CLOTH, METAL, GOLD } from './geo.js'
const ink = 0x1e1a26
export function shell(body, mat, key, anim) {
  const island = key === 'genbu',
    scale = island ? 1.66 : 1
  const base = mm(body)
  base.scale.setScalar(scale)
  const c = island ? 0x877d61 : 0xb74d5d
  const ruby = island ? 0x564f43 : 0x903744
  const gold = island ? 0x64623c : 0xedb34c
  const b = new Coat(base, mat)
  b.lathe(
    0,
    0,
    0,
    [
      [144, 235, 296],
      [161, 324, 416],
      [267, 401, 521],
      [344, 433, 557],
      [451, 396, 509],
    ],
    island ? 0xada07d : 0xc98644,
    22,
    32,
  )
  b.lathe(
    0,
    0,
    0,
    [
      [313, 471, 658],
      [344, 521, 711],
      [411, 521, 711],
      [523, 491, 661],
      [656, 441, 562],
      [763, 343, 462],
      [826, 238, 329],
      [858, 98, 173],
      [869, 42, 49],
    ],
    (i, j) => (j < 3 ? gold : tint(ruby, 0.971 + 0.121 * cos(0.73 * i + j * 2.841))),
    22,
    42,
    (p, a, j) => {
      if (j < 4) p.y += 107 * Math.max(0, cos(a + PI)) ** 14 + 16 * sin(8 * a)
      if (island) {
        p.y *= 1 + 0.04 * cos(a * 7 + j)
        p.z *= 1 + 0.039 * sin(a * 7 - j)
      }
    },
  )
  for (let j = 0; j < 10; j++) {
    const a = (j * TAU) / 10
    b.line(
      [
        [509 * sin(a), 439 + 99 * Math.max(0, -cos(a)) ** 14, 697 * cos(a)],
        [472 * sin(a), 596, 627 * cos(a)],
        [377 * sin(a), 732, 481 * cos(a)],
        [213 * sin(a + 0.122), 841, 268 * cos(a + 0.122)],
      ],
      [4, 7, 8, 2],
      tint(ruby, 0.56),
      0,
      9,
      3,
    )
    if (!island) {
      const theta = a + PI / 10
      const pts = array(22, (i) => {
        const r = (1 - i * 0.04) * 96,
          t = i * 0.418
        const y = 644 + r * sin(t)
        const k = theta + r * cos(t) * 0.002
        const dist = 1 - (y - 644) * 0.00128
        return [451 * dist * sin(k), y, 584 * dist * cos(k)]
      })
      b.line(pts, 8, gold, GOLD, 9)
    }
  }
  if (island) {
    // Volcanic outcrops and the miniature wooded plateau on the shell.
    for (let i = 0; i < 136; i++) {
      const a = i * 2.399963,
        r = Math.sqrt(i / 136)
      const x = r * 408 * sin(a),
        z = r * 518 * cos(a)
      const y = 841 - r * r * 179
      const h = (182 + 163 * cos(i * 1.927)) * (1.021 - 0.32 * r)
      b.line(
        [
          [x, y - 49, z],
          [x * 1.157, y + h * 0.581, z * 1.103],
          [x * 1.369, y + h, z * 1.313],
        ],
        [58, 39, 2],
        tint(i % 3 ? 0x5c6550 : 0x857a65, 0.9 + 0.19 * cos(i)),
        0,
        7,
        2,
      )
      if (i % 3 !== 0) {
        b.line(
          [
            [x, y + 11, z],
            [x, y + 146, z],
          ],
          [7, 4],
          0x48322a,
        )
        for (let j = 0; j < 3; j++) {
          b.ball(
            x + 24 * sin(4 * j),
            y + 105 + 23 * j,
            z + 23 * cos(4 * j),
            49,
            63,
            51,
            tint(j % 2 ? 0x2a5534 : 0x385d34, 0.92 + 0.194 * sin(3.333 * i + j)),
            22,
            10,
          )
        }
      }
    }
  } else {
    // Blue scarf beneath the carapace.
    b.line(
      [
        [-148, 377, -421],
        [-159, 296, -499],
        [0, 279, -552],
        [159, 296, -499],
        [148, 373, -421],
      ],
      [33, 29, 39, 29, 33],
      0x20243c,
      CLOTH,
      12,
      4,
    )
    b.box(0, 283, -582, 131, 56, 19, 0xa6a6a4, 8, METAL)
    b.ring(0, 288, -596, 16, 14, 3, ink)
  }
  b.finish()
  const head = mm(base, 0, island ? 397 : 457, -622)
  anim.face = head
  const f = new Coat(head, mat)
  f.back(
    [
      [-291, -44, 23, 18],
      [-285, -37, 94, 59],
      [-227, -18, 146, 97],
      [-148, -6, 161, 117],
      [-41, 0, 173, 136],
      [39, -16, 151, 117],
      [172, -34, 95, 71],
    ],
    (i, j) => (Math.cos((i * TAU) / 30) > 0.21 ? (island ? 0x73684e : 0xd9a375) : c),
    22,
    30,
  )
  for (const s of both) {
    // Lowered brow plates and folds converging at the eye socket.
    f.line(
      [
        [s * 18, 14, -282],
        [s * 63, 43, -273],
        [s * 107, 62, -245],
        [s * 147, 52, -167],
      ],
      [1, 11, 18, 1],
      island ? 0x635a46 : 0xf0cd91,
      22,
      10,
      4,
    )
    for (let i = 0; i < (island ? 4 : 2); i++)
      f.line(
        [
          [s * (29 + i * 6), 2 - i * 9, -289],
          [s * 86, -7 - i * 8, -271],
          [s * 130, 2 - i * 8, -239],
          [s * 159, 23 - i * 9, -138],
        ],
        [0.2, 2.7, 2.3, 0.5],
        tint(c, 0.65),
        0,
        7,
        3,
      )
    f.ball(s * 31, -21, -288, 5, 4, 3, ink)
    for (let i = 0; i < 22; i++) {
      const a = i * 0.847
      const y = 9 + 57 * sin(a),
        z = -162 + 104 * cos(i * 1.487)
      if (z < -154) continue
      const x = 156 * Math.sqrt(Math.max(0.1, 1 - (y * y) / 14200 - ((z + 121) / 187) ** 2))
      f.ball(s * x, y, z, 11, 15, 17, tint(c, 0.797 + 0.184 * cos(i * 0.873)), 22, 8)
    }
  }
  for (const s of both) {
    // The beak overlaps the cheeks at the corner of the jaw.
    f.line(
      [
        [0, -70, -295],
        [s * 38, -76, -292],
        [s * 65, -69, -289],
        [s * 89, -79, -277],
        [s * 121, -67, -250],
        [s * 149, -58, -195],
        [s * 161, -48, -132],
      ],
      [3.3, 4, 3.8, 4, 4, 3, 0.2],
      ink,
      22,
      9,
      3,
    )
    f.line(
      [
        [s * 23, -28, -292],
        [s * 38, -31, -290],
        [s * 46, -27, -287],
      ],
      [0.2, 1.3, 0.2],
      tint(c, 0.73),
      22,
      7,
      3,
    )
  }
  if (!island) {
    f.lathe(
      0,
      103,
      23,
      [
        [-34, 152, 239],
        [9, 149, 223],
        [34, 112, 142],
      ],
      0x262842,
      CLOTH,
      24,
    )
    f.box(0, 104, -222, 154, 53, 21, 0xc0b598, 7, METAL)
    f.line(
      [
        [1, 104, -235],
        [4, 101, -235],
        [-7, 99, -235],
        [-12, 109, -235],
        [-1, 118, -235],
        [12, 116, -235],
        [18, 96, -235],
        [-22, 96, -235],
        [2, 117, -235],
        [13, 123, -235],
      ],
      2.63,
      ink,
    )
    for (const s of both) f.ball(59 * s, 104, -233, 5, 5, 4, 0xe0d5c2, METAL)
  }
  f.finish()
  anim.blink = eyes(head, mat, {
    x: 86,
    y: 23,
    z: -266,
    w: island ? 45 : 35,
    h: island ? 13 : 21,
    color: island ? 0x423e37 : ivory,
    iris: island ? 0x746e64 : 0x985e39,
    tilt: 0.293,
    side: 0.45,
  })
  const m = new Coat((anim.jaw = mm(head, 0, -89, -76)), mat)
  m.ball(0, -2, -89, 143, 45, 123, island ? 0x73684e : 0xd9a375, 22, 24)
  m.finish()
}

export function husk(body, mat, key, anim) {
  const c = 0x685556,
    dark = 0x392c36
  const b = new Coat(body, mat)
  b.lathe(
    0,
    0,
    0,
    [
      [228, 147, 167],
      [281, 489, 488],
      [513, 743, 628],
      [771, 762, 646],
      [963, 726, 629],
      [1216, 637, 537],
      [1357, 367, 446],
      [1477, 114, 118],
    ],
    (i, j) => tint(c, 0.913 + 0.141 * sin(i * 1.29 + j * 0.63)),
    22,
    42,
    (p, a, j) => {
      p.x += 64 * sin(7 * a + j * 0.448)
      p.z += 46 * sin(8 * a + j * 0.49)
    },
  )
  for (const s of both)
    for (let j = 0; j < 11; j++) {
      const a = 0.192 * j
      b.lock(
        [s * (336 + 227 * sin(a)), 1017, 259 * cos(a)],
        [s * (454 + 336 * sin(a)), 1237, 381 * cos(a)],
        [s * (617 + 294 * sin(a)), 1426 + 367 * cos(j * 2.319), 528 * cos(a)],
        116,
        tint(c, 0.832 + 0.28 * sin(j * 1.26)),
        22,
      )
    }
  b.finish()
  const head = mm(body, 0, 1144, -483)
  anim.face = head
  const f = new Coat(head, mat)
  f.back(
    [
      [-255, 0, 388, 404],
      [-183, 0, 437, 445],
      [-41, 19, 459, 524],
      [107, 6, 442, 491],
      [260, 58, 277, 361],
      [414, 61, 83, 133],
    ],
    (i, j) => tint(c, 0.79 + 0.246 * sin(i * 1.798 + j * 0.42)),
    22,
    44,
  )
  f.ball(0, 0, -222, 411, 414, 95, 0x21151f, 22, 48)
  // Deepen the throat with concentric folds and a split tongue.
  for (let i = 0; i < 4; i++)
    f.line(
      array(24, (j) => {
        const a = 0.16 + j * 0.148
        return [
          (133 + 42 * i + 16 * cos(a * 5 + i)) * cos(a),
          18 + (151 + 44 * i + 24 * sin(a * 7 + i)) * sin(a),
          -312 + i * 3,
        ]
      }),
      array(24, (j) => 1 + (8 + i * 3) * sin((Math.PI * j) / 23)),
      tint(0x65313b, 0.54 + 0.091 * i),
      0,
      7,
    )
  for (const s of both) {
    f.ball(s * 69, -211, -315, 99, 125, 35, 0x823449, 22, 22)
    f.line(
      [
        [s * 101, -217, -349],
        [s * 121, -172, -349],
        [s * 109, -129, -343],
      ],
      [1, 4, 0.3],
      0xc77380,
      22,
      7,
      3,
    )
    f.line(
      [
        [s * 97, 471, -259],
        [s * 161, 453, -243],
        [s * 309, 389, -226],
        [s * 415, 176, -188],
      ],
      [1, 29, 60, 1],
      tint(c, 1.08),
      22,
      14,
      4,
    )
  }
  for (let j = 0; j < 3; j++) {
    const r = 381 + j * 18
    f.line(
      array(81, (i) => {
        const a = (i / 80) * TAU
        return [(r + 8 * sin(a * 7 + j)) * sin(a), r * cos(a), -278 + j * 18 + 13 * sin(a * 13)]
      }),
      21 - j * 3,
      j === 0 ? 0x512635 : 0x705255,
      22,
      9,
    )
  }
  for (let i = -16; i <= 16; i++) {
    const a = (TAU * i) / 33
    const base = (r, z) => [r * sin(a), r * cos(a), z]
    f.lock(base(418, -106), base(469, -37), base(542 + 36 * sin(i * 1.731), 147), 64, 0x563942, 23)
  }
  for (let i = 0; i < 65; i++) {
    const a = (TAU * i) / 65
    const x = sin(a) * 401,
      y = cos(a) * 394
    const depth = i % 2 ? -239 : -287
    const length = Math.abs(cos(a)) * (0.36 + 0.267 * sin(i * 2.968)) + 0.101
    f.line(
      [
        [x, y, depth],
        [x * 0.944, y * 0.893, depth - 75],
        [x * (1 - length * 0.56), y * (1 - length * 0.79), depth - 104],
        [x * (1 - length * 0.64), y * (1 - length), depth - 112],
      ],
      [22, 19, 11, 1],
      tint(ivory, 0.76 + 0.183 * cos(i)),
      23,
      9,
      3,
    )
    f.line(
      [
        [x * 1.01, y * 1.013, -266],
        [x * 1.127, y * 1.119, -105],
        [x * 1.13, y * 1.162, 96],
      ],
      [2.5, 12, 3],
      dark,
      22,
      8,
      3,
    )
  }
  for (const s of both) {
    f.line(
      [
        [0, 539, -113],
        [s * 119, 476, -182],
        [s * 198, 387, -171],
        [s * 247, 329, -143],
      ],
      [17, 47, 51, 2],
      c,
      22,
      12,
      3,
    )
    for (let i = 0; i < 6; i++)
      f.line(
        [
          [s * 71, 476, -208],
          [s * (105 + i * 19), 463, -172],
          [s * (156 + i * 19), 527 + 17 * i, -46],
          [s * (178 + i * 32), 601 + 33 * i, 42],
        ],
        [2, 19, 12, 1],
        0x483239,
        22,
        9,
        3,
      )
  }
  for (let i = -3; i <= 3; i++) {
    f.lock(
      [i * 89, 262, 107],
      [i * 97, 524, 133],
      [i * 141, 944 - 93 * Math.abs(i), 272],
      124,
      tint(c, 0.874 + 0.247 * sin(1.43 * i)),
      22,
    )
  }
  f.finish()
  anim.blink = eyes(head, mat, {
    x: 0,
    y: 459,
    z: -254,
    w: 114,
    h: 103,
    color: 0xdf233b,
    slit: 0.51,
    mark: true,
  })
  const tails = []
  for (const s of both)
    for (let k = 0; k < 5; k++) {
      const dx = k * 358,
        dy = 3284 - k * 388,
        z = k * 259
      tails.push(
        plume(
          body,
          mat,
          [s * (42 + k * 67), 912, 207],
          [
            [0, 0, 0],
            [s * (134 + dx * 0.42), 426, z * 0.693],
            [s * (246 + dx * 0.834), dy * 0.43, 681 + z * 0.51],
            [s * (316 + dx), dy * 0.783, 591 + z * 0.413],
            [s * (276 + dx * 1.161), dy * 0.953, 288 + z * 0.311],
            [s * (41 + dx * 1.43), dy, -211 + z * 0.211],
          ],
          [128, 191, 167, 122, 67, 2],
          tint(c, 0.893 + 0.155 * cos(2.174 * k)),
          { accent: dark, stripes: true },
        ),
      )
    }
  anim.animate = (t, m) => {
    flutter(tails, t, m, 0.833, 1.049)
    head.scale.y = 1 + 0.088 * (m?.attack.open || 0) + 0.03 * sin(2.17 * t)
  }
}
