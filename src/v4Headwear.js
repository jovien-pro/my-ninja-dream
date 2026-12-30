import { V, sin, cos, TAU, PI, tint, CLOTH, METAL, array } from './geo.js'
const sides = [-1, 1],
  linen = 0xe6e1d6,
  jet = 0x1d1b25,
  red = 0x923835,
  gold = 0xd7ae65
export function fittings(b, v, p, { P, ball, pipe, blade, shell, hood, horn, beard, ribbon, path, n }) {
  const { character: id, hi, mid } = v
  const hair = p.hair
  const cap = (c, y = 30, w = 110, d = 136, h = 159) =>
    shell(
      [
        [y - 4, w - 2, d - 2],
        [y, w, d],
        [86, w - 5, d - 7],
        [119, w * 0.81, d * 0.82],
        [h - 8, w * 0.49, d * 0.5],
        [h, 1, 1],
      ],
      c,
    )
  function wind(c, first, count, w = 109, d = 137, tilt = 6) {
    for (let j = 0; j < count; j++) {
      const y = first + 17 * j
      if (id === 'doki' || id === 'tonbo') {
        const fit = (h) => Math.sqrt(1 - 0.7 * (Math.max(0, Math.abs(h - 15) - 40) / 119) ** 2)
        const offset = id === 'doki' ? 18 : 0
        shell(
          [
            [-1, -1],
            [3, 2],
            [13, 1],
            [19, -2],
          ].map(([dy, r]) => [y + dy, w * fit(y + dy) + r, (d + offset) * fit(y + dy) + r]),
          (i, k) => tint(c, [0.59, 0.82, 0.98, 1.05][k]),
          CLOTH,
          (q, a) => {
            q.y += (sin(a + j * 0.47) * tilt + cos(a * 3 + 0.68 * j) * 1.6) * 0.001
          },
        )
        continue
      }
      shell(
        [
          [y, w - 2, d - 3],
          [y + 3, w + 1, d + 2],
          [y + 13, w, d],
          [y + 19, w - 1, d - 2],
        ],
        (i, k) => tint(c, [0.59, 0.82, 0.98, 1.05][k]),
        CLOTH,
        (q, a) => {
          q.y += (sin(a + j * 0.47) * tilt + cos(a * 3 + 0.68 * j) * 1.6) * 0.001
        },
      )
    }
  }
  function oni(cat) {
    const face = (u, t, lift = 0) => {
      const q = PI * (t - 0.5),
        a = 1.27 * u,
        w = (0.936 + 0.14 * t) * (1 - Math.abs(2 * t - 1) ** 3 * 0.72)
      return P(
        105 * w * sin(a),
        -132 + 242 * t,
        32 + (103 + 11 * cos(q) - 11 * t) * cos(a) * (0.79 + 0.21 * w) + lift,
      )
    }
    const grid = path(hi ? 27 : 13, (t) => path(hi ? 35 : 17, (u) => face(2 * u - 1, t)))
    b.skin(
      grid,
      (i, j) => tint(cat ? 0xe0dacf : 0xb8b3a5, 0.88 + 0.13 * cos((i / (grid[0].length - 1) - 0.5) * 3)),
      CLOTH,
      true,
      false,
    )
    for (const s of sides) {
      const stroke = (u, t, du, dt, col, r) =>
        b.pipe(
          path(11, (k) => face(s * (u + k * du), t + k * dt + 0.023 * sin(k * PI), 2)),
          r,
          col,
          CLOTH,
          5,
        )
      b.pipe(
        path(22, (t) => face(s, t)),
        0.0035,
        jet,
        CLOTH,
        5,
      )
      ball(39 * s, -1, 136, 18, 8, 7, jet, 23)
      if (id === 'kurozuka') {
        stroke(0.05, 0.52, 0.62, 0.096, jet, 0.004)
        stroke(0.72, 0.41, -0.29, -0.092, jet, 0.0027)
        stroke(0.78, 0.28, -0.38, -0.14, jet, 0.0034)
      } else if (cat) {
        horn(68 * s, 61, 39, s * 96, 142, 40, 28, linen)
        for (let j = 0; j < 3; j++) stroke(0.33, 0.31 - 0.042 * j, 0.442, 0.126, red, 0.0041)
        stroke(0.26, 0.65, 0.37, 0.11, red, 0.005)
      } else {
        for (let j = 0; j < 5; j++) stroke(0.04, 0.16 + j * 0.05, 0.48, 0.034, jet, 0.0019)
        stroke(0.05, 0.46, 0.54, -0.22, 0x354548, 0.004)
      }
    }
    ball(0, -29, 148, 6, 6, 4, 0x514539, CLOTH)
  }
  switch (id) {
    case 'kurozuka': {
      oni(false)
      for (let j of [-1, 0, 1]) horn(j * 49, 69, 118, 84 * j, 156 - 13 * Math.abs(j), 165, 16, 0xdedbcf)
      ball(0, -72, 132, 49, 23, 11, 0x432530, 23)
      for (let i = -3; i <= 3; i++)
        for (let s of sides) ball(i * 11, -72 + s * 10, 143 - 1.1 * i * i, 5.4, 6, 4, 0xeeddcc, CLOTH)
      break
    }
    case 'ugai':
      shell(
        [
          [55, 108, 136],
          [69, 112, 138],
          [191, 107, 134],
          [197, 98, 125],
          [198, 0, 0],
        ],
        linen,
      )
      beard(0x51342b, 34, 1.07)
      break
    case 'doki':
      cap(0xc0ad9e, 39, 112, 141)
      wind(0xa89889, -97, 13, 112, 141, 16)
      for (let i = 0; i < 5; i++)
        ribbon(
          (t, f) => [
            110 * sin(3.2 * t - 1.6),
            -103 + 28 * i + 69 * t + 22 * f,
            167 * cos(3.2 * t - 1.6) + 1.9 * sin(22 * t),
          ],
          tint(0xd0b8a5, 0.9 + 0.04 * i),
          CLOTH,
          23,
          5,
          true,
        )
      break
    case 'tonbo':
      cap(0xcfcac4, 58, 108, 132)
      wind(0xded8cd, -48, 10, 106, 134, 8)
      shell(
        [
          [-35, 102, 138],
          [-12, 111, 144],
          [38, 111, 141],
        ],
        0x262637,
      )
      ribbon(
        (t, f) => [142 * t - 71, -25 + 49 * f + 7 * t, 150 - 105 * (t - 0.5) ** 2],
        0x9b9ba0,
        METAL,
        25,
        5,
        true,
      )
      for (const s of sides) for (const y of [-12, 19]) ball(59 * s, y, 134, 3, 3, 3, jet, METAL)
      pipe(
        path(34, (t) => [15 * t * cos(t * PI * 3), 4 + 14 * t * sin(t * PI * 3), 152]),
        2.1,
        jet,
        METAL,
      )
      pipe(
        [
          [-15, 5, 152],
          [-22, -10, 152],
          [-8, -9, 152],
        ],
        2.2,
        jet,
        METAL,
      )
      break
    case 'chukichi':
      shell(
        [
          [68, 99, 127],
          [79, 102, 127],
          [116, 91, 105],
          [142, 65, 81],
          [162, 25, 32],
          [165, 1, 1],
        ],
        0x26263f,
      )
      break
    case 'torifu':
      shell(
        [
          [82, 99, 123],
          [86, 100, 124],
          [129, 79, 99],
          [153, 39, 62],
          [163, 1, 1],
        ],
        0x353330,
      )
      for (const s of sides) horn(s * 64, 91, -2, s * 107, 182, 32, 28, 0x333139)
      break
    case 'ishikawa':
      shell(
        [
          [53, 193, 221],
          [59, 201, 224],
          [73, 186, 211],
          [151, 78, 95],
          [155, 0, 0],
        ],
        (i, j) => (j < 2 ? linen : 0x9d3d30),
      )
      for (const s of sides)
        ribbon(
          (t, f) => [s * (112 + 26 * t), 67 - 306 * t, 85 - 189 * f + 7 * sin(15 * f)],
          linen,
          CLOTH,
          14,
          9,
          true,
        )
      beard(0xb7af9b, 59, 1.12)
      break
    case 'kinshiki':
      horn(-78, 72, 37, -111, 181, 98, 34, 0xd0ced0)
      ribbon(
        (t, f) => [-123 + 213 * t, 25 + 114 * t + 58 * f, 168 - 243 * (t - 0.5) ** 2 - 53 * t],
        0xdad7da,
        CLOTH,
        29,
        9,
        true,
      )
      beard(hair, 71, 0.87, false)
      break
    case 'komugi':
      beard(hair, 31, 0.37, false)
      break
    case 'sabu':
      for (const s of sides)
        blade(
          [s * 2, -52, 117],
          [s * 22, -51, 113],
          [s * 39, -66, 104],
          [s * 54, -81, 91],
          9,
          [0, 0, 1],
          hair,
          0.87,
        )
      break
    case 'raikage4':
      beard(hair, 44, 0.51)
      for (const s of sides) ball(88 * s, 33, -22, 13, 51, 59, hair, 21)
      for (const s of sides)
        for (let y of [65, 38, 12])
          pipe(
            [
              [s * 87, y, 40],
              [s * 95, y + 2, 1],
              [s * 83, y + 10, -61],
            ],
            4,
            hair,
            21,
          )
      break
    case 'raikage2':
      beard(hair, 32, 0.86, false)
      break
    case 'baki':
      cap(0x5b5945, 81, 101, 123, 155)
      ribbon(
        (t, f) => [
          (-9 + 112 * f) * (1 + 0.14 * t),
          46 - 193 * t,
          141 - 62 * f ** 2 + 4 * sin(8 * f + 3 * t) + 6 * t,
        ],
        linen,
        CLOTH,
        23,
        11,
        true,
      )
      break
    case 'dokku':
    case 'shikaku':
    case 'dai': {
      if (id === 'dokku') wind(0xeaebdf, 44, 2, 106, 132, 5)
      const broad = id === 'dai'
      for (let s of sides)
        for (let j = 0; j < (hi ? 6 : 3); j++) {
          const y = (broad ? -54 : -51) - j * (hi ? 1.7 : 3)
          blade(
            [s * 0.25, y, 115],
            [s * 14, y + 2.8, 119],
            [s * 33, y - 2, 112],
            [s * (broad ? 45 : 51), y - (id === 'shikaku' ? 9 : 6), broad ? 97 : 92],
            broad ? 8 : 3.8,
            [0, 0, 1],
            tint(hair, 0.89 + 0.036 * j),
            0.7,
          )
        }
      if (id === 'shikaku') beard(hair, 19, 0.49, false)
      break
    }
    case 'shurado':
      for (const s of sides)
        for (let y of [65, 90, 115])
          horn(s * (95 - 0.32 * y), y, 44, s * (158 - 0.43 * y), y + 46, 41, 12, 0x353544)
      break
    case 'ebizo':
      cap(0xc8c0aa, 25, 100, 126)
      wind(0xc9be9e, 14, 6, 104, 129, 4)
      break
    case 'gengetsu':
      for (const s of sides)
        blade(
          [0, -54, 114],
          [18 * s, -56, 117],
          [36 * s, -54, 106],
          [52 * s, -47, 94],
          4,
          [0, 0, 1],
          0x38342c,
          0.38,
        )
      break
    case 'genma':
      cap(0x20243d, 31)
      wind(0x20243d, 27, 2)
      break
    case 'ginkaku':
    case 'kinkaku':
      for (const s of sides) horn(s * 68, 84, 38, s * 122, 226, 6, 24, id === 'ginkaku' ? 0xd4cdc0 : 0xb48742)
      break
    case 'gozu':
    case 'meizu':
    case 'hanzo':
      if (id === 'hanzo') {
        cap(0x5b5744, 71, 110, 134)
        for (const s of sides) ball(100 * s, 1, 6, 19, 64, 61, 0x6a6b63, METAL)
      } else horn(0, 104, 68, 0, 194, 88, 18, 0x939899)
      for (const s of sides) {
        ball(s * 64, -50, 89, 29, 30, 26, 0x48464b, METAL)
        ball(s * 68, -49, 109, 23, 22, 12, jet, METAL)
        if (mid)
          for (let i = -2; i <= 2; i++)
            pipe(
              [
                [s * 55, -49 + i * 6, 119],
                [s * 78, -49 + i * 6, 119],
              ],
              1.5,
              0x92928a,
              METAL,
            )
      }
      ball(0, -49, 115, 48, 38, 25, 0x434047, METAL)
      for (let j = -2; j <= 2; j++)
        pipe(
          [
            [11 * j, -67, 137],
            [10 * j, -32, 137],
          ],
          2.9,
          jet,
          23,
        )
      break
    case 'hagoromo':
    case 'hamura':
    case 'momoshiki':
      for (const s of sides)
        horn(
          68 * s,
          93,
          26,
          (id === 'momoshiki' ? 145 : 96) * s,
          id === 'hamura' ? 191 : 234,
          38,
          23,
          0xc0ad95,
        )
      if (id === 'hagoromo') beard(hair, 159, 0.6, false)
      if (id === 'momoshiki') wind(0xaea5c1, 37, 2, 112, 139, 14)
      break
    case 'han': {
      const rust = 0x992d21
      shell(
        [
          [74, 201, 218],
          [81, 207, 219],
          [89, 205, 216],
          [158, 112, 128],
          [172, 79, 99],
          [179, 18, 18],
          [181, 0, 0],
        ],
        (i, j) => tint(rust, j === 0 ? 0.52 : j === 2 ? 1.32 : 1),
        METAL,
      )
      // A pleated shroud drops from the underside of Han's hat. Cut the
      // opening back around the eyes while keeping the rear fully lined.
      const cloth = path(hi ? 26 : 14, (t) =>
        path(hi ? 65 : 29, (u) => {
          const a = 0.731 + (TAU - 1.462) * u
          const rear = Math.max(0, -cos(a)),
            front = Math.max(0, cos(a)),
            wings = front * front
          const flare =
            7 +
            19 * t +
            19 * t * t +
            2.7 * sin(11 * a + 0.58 * t) +
            (27 * sin(t * PI) + 19 * t * t) * sin(a) ** 2
          const y = 81 - t * (154 + 149 * wings) + 3.6 * sin(a * 7)
          return P(
            (114 + flare) * sin(a),
            y,
            (146 + flare + 47 * rear + 24 * t * t) * cos(a) + 89 * wings * t ** 2,
          )
        }),
      )
      b.skin(cloth, (i, j) => tint(0xdad7d8, 0.95 + 0.064 * sin(i + 0.12 * j)), CLOTH, true, false)
      for (const edge of [cloth.map((r) => r[0]), cloth.map((r) => r.at(-1)), cloth.at(-1)])
        b.pipe(edge, 0.0021, 0xb4aaaa, CLOTH, 5)
      b.pipe(
        path(49, (t) => P(203 * sin(TAU * t), 83, 219 * cos(TAU * t))),
        0.0033,
        0x732723,
        METAL,
        5,
      )
      ball(0, -67, 97, 76, 57, 34, 0x79261e, METAL)
      const guard = (i, j) =>
        P(99 * sin(i), -126 + 104 * j + 15 * i * i, 36 + (98 + 12 * j) * cos(i) + 3 * sin(j * PI))
      b.skin(
        path(12, (j) => path(23, (t) => guard(1.94 * t - 0.97, j))),
        0x802d22,
        METAL,
        true,
        false,
      )
      for (let j of [0, 0.9, 1])
        b.pipe(
          path(23, (t) => guard(1.94 * t - 0.97, j)),
          0.0041,
          0xb65740,
          METAL,
        )

      for (let j = -4; j <= 4; j++)
        pipe(
          [
            [16 * j, -101, 140 - 2 * j * j],
            [18 * j, -29, 149 - 1.42 * j * j],
          ],
          2.2,
          0xb35b45,
          METAL,
        )
      break
    }
    case 'inari':
      shell(
        [
          [39, 157, 167],
          [44, 159, 165],
          [51, 152, 164],
          [85, 122, 136],
          [129, 104, 116],
          [168, 95, 98],
          [170, 5, 5],
        ],
        (i, j) => [0x1a3248, linen, linen, 0x254967, linen, 0x254967, 0x254967][j],
      )
      break
    case 'torune':
      cap(0x202137, 65, 103, 128, 156)
      ball(0, 4, -36, 101, 122, 102, 0x1b1b2a, CLOTH)
      break
    case 'iwashi':
    case 'sumashi':
    case 'shigure':
    case 'misumi':
    case 'yoroi':
      cap(id === 'sumashi' ? 0x362a3b : id === 'shigure' ? 0xcecabf : 0x202137, 76, 108, 133, 156)
      break
    case 'jinin':
      beard(0x392c25, 26, 1)
      break
    case 'kushimaru':
      oni(false)
      break
    case 'midare':
      shell(
        [
          [89, 223, 227],
          [97, 225, 230],
          [110, 200, 211],
          [193, 20, 20],
          [194, 0, 0],
        ],
        (i, j) => tint(j < 2 ? 0x5a4730 : 0xa07a40, 0.93 + 0.086 * sin(i * 8)),
      )
      if (mid)
        for (let i = 0; i < 24; i++) {
          const a = (i * TAU) / 24
          pipe(
            [
              [222 * sin(a), 97, 230 * cos(a)],
              [20 * sin(a), 194, 20 * cos(a)],
            ],
            1.7,
            0x57412b,
            CLOTH,
          )
        }
      break
    case 'mifune':
    case 'mu':
      cap(linen, 31, 104, 129)
      wind(id === 'mu' ? 0xbfb5a5 : linen, 30, 5, 106, 132, 9)
      if (id === 'mifune') beard(hair, 63, 0.32)
      else wind(0xafa596, -91, 4, 93, 113, 8)
      break
    case 'mubi':
      cap(0x3c4651, 71, 101, 125)
      ball(0, 7, -33, 99, 131, 108, 0x3c4651, CLOTH)
      wind(0xaaa79c, 83, 1, 104, 127)
      break
    case 'nono':
      hood(0xe4ddca, 0.91, 123, 183, 187)
      break
    case 'onoki':
      beard(0xe2d7c6, 135, 0.62)
      ball(0, -41, 109, 23, 18, 23, tint(p.skin, 0.97), 22)
      break
    case 'omoi':
      pipe(
        [
          [11, -69, 104],
          [84, -92, 171],
        ],
        1.8,
        linen,
        CLOTH,
      )
      break
    case 'tatsuma':
      hood(0x292a20, 0.74, 121, 174, 184)
      break
    case 'tayuya':
      cap(0x28252f, 49, 116, 132, 179)
      wind(0xbab5af, 32, 2, 117, 143, 3)
      for (const s of sides) horn(s * 62, 125, 62, 81 * s, 183, 73, 11, 0x443746)
      break
    case 'roshi': {
      // Winged Iwa helmet with a low brow, tapered cheek guards and a
      // crested opening for the red hair.
      const bronze = 0x493a36
      for (const s of sides) {
        const guard = (u, t) => {
          const a = 0.634 + u * 1.73
          const flare = (0.76 + 0.18 * cos(u * 5)) * t * t
          const tip = 48 * Math.sin(PI * u) ** 0.5
          return P(
            s * (113 + 57 * flare) * sin(a),
            -53 + 14 * cos(PI * u) + t * (103 + tip),
            144 * cos(a) - 7 + 11 * flare,
          )
        }
        const grid = path(13, (t) => path(23, (u) => guard(u, t)))
        b.skin(grid, (i, j) => tint(bronze, 0.8 + 0.17 * sin(i * 0.27) + (0.14 * j) / 12), METAL, true, false)
        for (const row of [grid[0], grid[12], grid.map((r) => r[0])]) b.pipe(row, 0.0034, 0x322827, METAL, 5)
        const bolt = guard(0.69, 0.78)
        b.ball(bolt.x, bolt.y, bolt.z, 0.006, 0.006, 0.006, 0xc0ad8e, METAL, 10)
        const inner = grid.map((row) => row.map((q) => V(q.x * 0.961, q.y, q.z * 0.96)))
        b.skin(inner, 0x211c23, METAL, false, false)
        b.skin([inner.at(-1), grid.at(-1)], 0x887264, METAL, true, false)
      }
      const brow = path(12, (t) =>
        path(25, (u) => {
          const x = 2 * u - 1
          return P(96 * x, 80 + t * (14 + 64 * (1 - Math.abs(x))), (121 - 58 * x * x) * (1 - 0.48 * t * t))
        }),
      )
      b.skin(brow, (i, j) => tint(bronze, 1.06 - (0.18 * j) / 12), METAL, true, false)
      for (const s of sides) {
        for (let i = 0; i < 11; i++) {
          const f = i / 10,
            x = 68 * f,
            h = -88 + 41 * f * f,
            z = 103 - 46 * f ** 2
          blade(
            [s * x, h, z - 6],
            [s * (x + 4), h - 13, z + 10],
            [s * (x + 3), h - 31, z + 8],
            [s * x * 0.95, -156 + 70 * f ** 1.5 + 5 * cos(17 * f), z - 14],
            13.5,
            [s * f, 0, 1],
            tint(hair, 0.97 + 0.09 * cos(i * 3)),
            0.78,
          )
        }
        for (let k = 0; k < 4; k++) {
          blade(
            [s, -58 + k, 114],
            [s * 22, -54 + k, 118],
            [s * (41 + 4 * k), -59, 100],
            [s * (44 + 4 * k), -86, 85 - k * 2],
            9,
            [s * 0.25, 0, 1],
            tint(hair, 0.89 + 0.07 * k),
            0.62,
          )
        }
      }
      break
    }
    case 'bunpuku': {
      // Long arched eyebrows and the parted moustache are rooted to the
      // orbital ridge and upper lip instead of the default chin beard.
      for (const s of sides) {
        for (let i = 0; i < (hi ? 8 : 4); i++) {
          const t = i / (hi ? 7 : 3)
          blade(
            [s * (8 + 13 * t), -51, 112],
            [s * (27 + 21 * t), -74, 135],
            [s * (34 + 28 * t), -114, 145],
            [s * (31 + 34 * t), -200 + 38 * t + 12 * sin(i * 2.48), 145 - 28 * t],
            12,
            [s * 0.3, 0, 1],
            tint(hair, 0.89 + 0.12 * sin(2 * i)),
            0.74,
            0.22,
          )
          blade(
            [s * 13, 14 + 5 * t, 108],
            [s * 33, 27 - 10 * t, 117],
            [s * 64, 18 - 5 * t, 97],
            [s * (85 - 8 * t), -17 + 13 * sin(i * 2.9), 66],
            10,
            [s * 0.33, 0.21, 1],
            tint(hair, 1 - 0.08 * t),
            0.55,
          )
        }
      }
      break
    }
    case 'zo':
      hood(0xc7b995, 0.84, 145, 192, 201)
      oni(true)
      break
    case 'zori':
      cap(0x39303f, 18, 118, 143, 169)
      wind(0x332c38, 18, 3, 118, 142, 5)
      break
    case 'garo':
      beard(0xba5538, 117, 0.96)
      break
    case 'ryu':
      hood(0x242631, 0.72, 119, 189, 207)
      break
  }
}
