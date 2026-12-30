import { fittings } from './v4Headwear.js'
import { array, sin, cos, tint, PI, TAU, mix, clamp, CLOTH, METAL } from './geo.js'

const sides = [-1, 1]
const ink = 0x191925,
  silver = 0xaaaab1,
  chalk = 0xefe9dc,
  gold = 0xb38948
const leather = 23
// Separate the rigid accessories from the hair's animated vertex ranges.
// Everything stays in millimetres and follows the portrait's viewing axes.
export function ornaments(b, v, p, { P, ball, pipe, blade, resolution: n }) {
  const { character: id, mid, hi } = v
  const path = (steps, fn) => array(steps, (i) => fn(i / (steps - 1), i))
  const stroke = (line, r, c, m = leather) => pipe(line, r, c, m)
  const shell = (rows, c, m = CLOTH, warp = null, nSteps = n) =>
    b.lathe(
      0,
      0,
      0,
      rows.map((row) => row.map((x) => x * 0.001)),
      c,
      m,
      nSteps,
      warp,
    )
  function ribbon(fn, color, m = CLOTH, length = hi ? 27 : mid ? 13 : 7, width = 5, outline = false) {
    const rows = path(width, (f) => path(length, (t) => P(...fn(t, f))))
    b.skin(
      rows,
      (i, j) => tint(color, j === 0 || j === width - 1 ? 0.82 : 0.973 + 0.068 * sin(j * 2.7)),
      m,
      true,
      false,
    )
    if (hi && outline)
      for (const edge of [rows[0], rows.at(-1)]) b.pipe(edge, 0.0014, tint(color, 0.46), m, 4)
  }
  function hood(c, opening = 0.84, r = 122, h = 183, drop = 165) {
    const count = hi ? 61 : mid ? 29 : 13
    const drape = id === 'shino'
    // Pull the hem out at the shoulders. The zigzagging folds open out
    // under the jaw and gather into darts behind the crown.
    const rows = [
      [-drop, r * 1.31, 175, 0.84, 1],
      [-drop + 7, r * 1.32, 176, 0.84, 1],
      [-drop * 0.71, r * 1.1, 166, 0.93, 0.78],
      [-drop * 0.43, r, 156, 1, 0.7],
      [-drop * 0.24, r * 1.04, 151, 1.03, 0.79],
      [7, r * 1.01, 154, 1, 0.63],
      [62, r, 162, 0.96, 0.41],
      [99, r * 0.97, 164, 0.9, 0.28],
      [h * 0.76, r * 0.92, 163, 0.8, 0.24],
      [h * 0.88, r * 0.79, 155, 0.63, 0.18],
      [h * 0.96, r * 0.56, 116, 0.3, 0.1],
      [h, r * 0.32, 62, 0.07, 0.08],
      [h * 1.01, 1, 1, 0, 0],
    ].map(([y, w, d, cut, weight], j) =>
      array(count, (i) => {
        const t = mix(opening * cut, TAU - opening * cut, i / (count - 1))
        const q =
          weight * (8 * sin(t * 9 - j * 0.37) + 5 * cos(15 * t + 0.29 * j) + 3.5 * sin(6 * t + j * 1.42))
        // Shino's hood hangs outside the high collar. Kakuzu tucks
        // the lower edge into the opening of his cloak.
        const rear = clamp(-1.35 * cos(t))
        const tuck = id === 'kakuzu' ? clamp((-y - 19) / 83) : 0
        const ease = drape ? 22 * rear * clamp((34 - y) / 74) : 0
        return P(
          (w + q + .46 * ease - 39 * tuck) * sin(t),
          y + weight * (6 * cos(4 * t) + 8 * sin(t + 0.27 * j)),
          (d + q + ease - 48 * tuck + (drape ? 0 : 6 * rear)) * cos(t) - 7,
        )
      }),
    )
    b.skin(
      rows,
      (i, j) => tint(c, (j < 2 ? 0.76 : 0.97) + 0.089 * sin(i * 1.27 + j * 0.31)),
      CLOTH,
      true,
      false,
    )
    for (const edge of [0, count - 1]) {
      const border = rows.map((row) => row[edge])
      const hem = border.map((p, j) =>
        array(hi ? 6 : 3, (i) => {
          const f = i / (hi ? 5 : 2)
          return p.clone().add(P((edge ? 1 : -1) * f * 11, f * (j > 7 ? -12 : 0), 7 * sin(PI * f) - 13 * f))
        }),
      )
      b.skin(hem, (i) => tint(c, [0.84, 1.22, 1.12, 0.78, 0.48, 0.28][i]), CLOTH, true, false)
      if (hi) {
        b.pipe(
          hem.map((row) => row[1]),
          0.0014,
          tint(c, 1.38),
          CLOTH,
          4,
        )
        b.pipe(
          hem.map((row) => row[4]),
          0.0019,
          tint(c, 0.48),
          CLOTH,
          4,
        )
      }
    }
    // Arch the front panel over the headband, keeping the village mark visible.
    const lip = path(8, (f) =>
      path(hi ? 31 : 15, (t) => {
        const a = 2 * t - 1
        return P(
          a * r * (0.66 - 0.28 * f),
          105 + (drape ? 14 : 7) + f * (h - 108) - a * a * (27 + f * 10),
          149 - 57 * a * a - f * f * 122 + 3 * sin(a * 8 + f) * sin(PI * f),
        )
      }),
    )
    b.skin(lip, (i, j) => tint(c, j === 0 ? 0.63 : 1 + 0.04 * sin(i * 0.82)), CLOTH, true, false)
    if (mid) b.pipe(lip[0], 0.0031, tint(c, 1.22), CLOTH, 5)
  }
  function beard(col, depth, narrow = 1, stache = true) {
    for (const s of sides) {
      if (stache)
        for (let k = 0; k < (hi ? 5 : 2); k++) {
          const f = k / (hi ? 4 : 1)
          blade(
            [s * 2, -52 - f * 4, 111],
            [s * 22, -51 - f * 7, 117],
            [s * (37 + 5 * f), -55 - f * 12, 107],
            [s * (47 + 2 * f), -91 + 16 * f, 85],
            7 + 3 * f,
            [0, 0, 1],
            tint(col, 0.9 + 0.14 * f),
            0.67,
          )
        }
      const nlock = mid ? 9 : 4
      for (let k = 0; k < nlock; k++) {
        const f = k / (nlock - 1),
          x = f * 71 * narrow,
          h = -102 + 43 * f * f * narrow
        const z = 110 - 48 * f ** 3 * narrow
        blade(
          [s * x, h, z - 9],
          [s * (x + 6), h - 17, z + 7],
          [s * x * 0.97, h - 26 - depth * 0.42, z + 8],
          [s * x * 0.84, h - depth + f * 10 + 6 * cos(f * 21), z - 14],
          narrow * 12 + 4,
          [s * f, 0, 1],
          tint(col, 0.94 + 0.15 * sin(k * 7.9)),
          0.79,
          0.15,
        )
      }
    }
  }
  function horn(xs, ys, zs, xe, ye, ze, size, c) {
    const n = hi ? 16 : mid ? 9 : 5
    b.skin(
      path(n, (t, j) =>
        array(hi ? 15 : 7, (i) => {
          const a = (TAU * i) / (hi ? 15 : 7),
            r = size * (1 - t ** 1.21) * (1 + 0.065 * cos(j * PI)) + 0.1
          return P(
            mix(xs, xe, t) + r * sin(a),
            mix(ys, ye, t) + r * 0.47 * sin(a),
            mix(zs, ze, t) + r * cos(a) - 22 * sin(PI * t),
          )
        }),
      ),
      (i, j) => tint(c, 0.88 + 0.13 * cos(j * PI)),
      leather,
    )
  }
  if (p.glasses) {
    const c = p.glasses
    for (const s of sides) {
      const rectangular = ['karin', 'amado', 'denki'].includes(id)
      const w = id === 'bee' ? 26 : rectangular ? 35 : 30,
        h = id === 'bee' ? 14 : id === 'shino' ? 23 : id === 'amado' ? 18 : 22
      const x0 = p.shape[2],
        z0 = id === 'sarada' ? 138 : 130
      const weight = id === 'sarada' ? 4.4 : rectangular ? 3.5 : 2
      const round = (t) => (rectangular ? Math.sign(t) * Math.abs(t) ** 0.57 : t)
      const lens = (a) => [
        s * (x0 + w * round(cos(a))),
        -1 + h * round(sin(a)) + 2.1 * cos(a),
        z0 - 6 * cos(a),
      ]
      if (p.dark || id === 'amado') {
        const color = id === 'amado' ? 0xa64e26 : 0x171728
        ball(s * x0, -1, z0 - 0.4, w, h, 4, color, leather)
        if (hi)
          stroke(
            [
              [s * (x0 - 12), 7, z0 + 4],
              [s * (x0 - 6), 12, z0 + 4.4],
              [s * (x0 + 2), 14, z0 + 3.1],
            ],
            [0.44, 1.55, 0.61],
            id === 'amado' ? 0xe0894d : 0x666274,
          )
      }
      stroke(
        path(hi ? 41 : 17, (f) => lens(TAU * f)),
        weight,
        c,
      )
      if (mid) {
        stroke(
          [lens(0), [s * 87, 1, 99], [s * 98, 5, 39], [s * 96, 2, 7]],
          [weight, weight + 1, weight - 0.4, 2.4],
          c,
        )
        stroke([lens(PI), [s * 6, 2, z0 + 8], [0, 2, z0 + 8]], Math.max(1.9, weight * 0.8), c)
        ball(s * (x0 + w), 2, z0 - 6, 3, 4, 3, gold, METAL, 6)
        if (hi)
          stroke(
            path(14, (t) => {
              const [x, y, z] = lens(1.32 + t * 1.37)
              return [x, y + 1, z + weight * 0.85]
            }),
            0.58,
            0xe6d4bb,
            METAL,
          )
      }
    }
  }
  if (
    mid &&
    ['shikamaru', 'shikadai', 'choji', 'ino', 'chocho', 'jigen', 'kawaki', 'temari', 'shisui'].includes(id)
  )
    for (const s of sides) {
      const x = (p.width + 6) * s
      ball(x, -38, 10, 3.8, 4, 3.9, id === 'ino' ? 0x8368a8 : gold, METAL, 8)
      if (!['chocho', 'shisui'].includes(id))
        stroke(
          path(16, (t) => [x + 4.8 * cos(t * TAU), -43 + 7 * sin(t * TAU), 9]),
          1.2,
          gold,
          METAL,
        )
    }
  fittings(b, v, p, { P, ball, pipe, blade, shell, hood, horn, beard, ribbon, path, n })
  switch (id) {
    case 'teuchi': {
      shell(
        [
          [24, 99, 124],
          [33, 105, 129],
          [87, 103, 127],
          [126, 97, 121],
          [135, 92, 115],
          [142, 3, 3],
        ],
        (i, j) => tint(0xf8f4e8, 0.95 + 0.035 * cos(7 * i) + 0.027 * sin(j * 2.7)),
        CLOTH,
        (q, a, j) => {
          const pinch = clamp(-cos(a)) * clamp(j * 0.38)
          q.x += 0.003 * sin(5 * a + 0.2 * j) * pinch
          q.z += 0.004 * cos(6 * a) * pinch
          q.y += 0.003 * sin(3 * a + 0.4 * j) + 0.004 * sin(a)
        },
      )
      if (mid) {
        for (let i = 0; i < 2; i++)
          stroke(
            path(n, (t) => [104 * sin(t * TAU), 27 + i * 5, 130 * cos(t * TAU)]),
            i ? 1.1 : 2.1,
            0xbaafa2,
            CLOTH,
          )
        const stamp = (path) =>
          stroke(
            path.map(([x, y]) => [x, 75 + y, 132 - 0.005 * x * x]),
            2.3,
            0x923838,
            CLOTH,
          )
        stamp([
          [-16, -3],
          [17, -3],
        ])
        stamp([
          [-19, 14],
          [18, 14],
        ])
        stamp([
          [-6, 21],
          [-6, 9],
          [7, 9],
          [7, 20],
        ])
        stamp([
          [0, 6],
          [0, -21],
        ])
        stamp([
          [-2, -3],
          [-9, -10],
          [-18, -14],
        ])
        stamp([
          [3, -3],
          [10, -10],
          [17, -12],
        ])
      }
      break
    }
    case 'ayame':
      ribbon(
        (t, f) => {
          const a = t * 3.1 - 1.55,
            bend = 1.2 - 3.1 * f
          const fold = 5 * sin(5 * bend + 2 * a) * sin(PI * f)
          return [
            (118 + fold) * sin(a),
            25 + (142 + fold) * cos(a) * cos(bend),
            (145 + fold) * cos(a) * sin(bend) - 16,
          ]
        },
        chalk,
        CLOTH,
        n,
        12,
        true,
      )
      ball(0, -29, -142, 44, 28, 21, chalk, CLOTH)
      for (const s of sides)
        ribbon(
          (t, f) => [s * (53 * t + 17 * (f - 0.5)), -26 - 137 * t, -156 - 22 * sin(t * 4) + 13 * f],
          chalk,
        )
      break
    case 'danzo':
      for (let j = 0; j < 4; j++)
        ribbon(
          (t, f) => {
            const a = (t - 0.5) * TAU
            return [
              sin(a) * (112 + j),
              26 + j * 21 + f * 32 + 59 * sin(a) * cos(a) - 14 * cos(a),
              cos(a) * (129 + j * 2) - 7,
            ]
          },
          j & 1 ? 0xe0d5c6 : chalk,
          CLOTH,
          n,
          5,
          true,
        )
      ribbon(
        (t, f) => {
          const a = (t - 0.53) * 3.1
          return [107 * sin(a), 39 + 61 * sin(a) + 31 * f, 138 * cos(a) - 4]
        },
        chalk,
        CLOTH,
        n,
        4,
        true,
      )
      break
    case 'obito':
      for (const s of sides) {
        const border = [
          [0, 21],
          [14, 26],
          [63, 25],
          [74, 17],
          [75, -17],
          [58, -25],
          [17, -24],
          [0, -14],
        ]
        const rim = (k, add) => border.map(([x, y]) => [s * x * k, y * k, 137 + add - x * x * 0.002])
        stroke(rim(1.16, 0), 6.2, silver, METAL)
        stroke(rim(1, 2), 3.7, 0xb56121, leather)
        stroke(
          [
            [s * 85, 1, 121],
            [s * 102, 0, 64],
            [s * 107, 0, 6],
            [s * 97, 12, -71],
          ],
          10,
          0x98989f,
          leather,
        )
        if (hi) {
          ball(s * 89, 0, 106, 9, 24, 16, 0x5d5f73, METAL)
          stroke(
            [
              [s * 56, 22, 138],
              [s * 70, 9, 134],
              [s * 71, 1, 134],
            ],
            [1.1, 2.2, 0.26],
            0xffcc74,
            METAL,
          )
        }
      }
      break
    case 'shino':
      hood(0x687560, 0.785, 144, 193, 201)
      break
    case 'kakuzu':
      hood(0x545158, 0.91, 115, 153, 119)
      shell(
        [
          [83, 106, 119],
          [119, 89, 108],
          [144, 48, 62],
          [147, 2, 2],
        ],
        0x625e65,
      )
      break
    case 'kankuro':
      hood(0x201c25, 0.75, 123, 159, 212)
      shell(
        [
          [89, 114, 136],
          [137, 100, 112],
          [151, 72, 81],
          [154, 1, 1],
        ],
        0x211e29,
      )
      for (const s of sides) horn(s * 86, 108, 31, s * 106, 200, 30, 31, 0x211e29)
      break
    case 'hidari':
      hood(0x19181d, 0.71, 117, 185, 208)
      if (hi)
        for (const s of sides)
          for (let k = 0; k < 8; k++)
            ball(s * (97 + k * 2), 42 - k * 29, 117, 2.7, 2.7, 2.7, silver, METAL, 6)
      break
    case 'jiraiya':
      for (const s of sides) horn(s * 59, 73, 91, s * 67, 139, 112, 12, silver)
      break
    case 'kaguya':
      for (const s of sides) {
        horn(s * 71, 94, 46, s * 112, 224, 45, 24, 0xab9d85)
        horn(s * 84, 131, 49, s * 73, 171, 47, 14, 0xbab39a)
      }
      break
    case 'isshiki': {
      // The segmented horn follows the side of the skull, folding over the brow.
      const m = hi ? 29 : mid ? 14 : 7
      b.skin(
        path(m, (t, j) =>
          array(hi ? 20 : 10, (i) => {
            const a = (i * TAU) / (hi ? 20 : 10),
              q = t * 3.65 - 1.4
            const w = (25.07 + 18 * sin(PI * t) - 25 * t ** 5) * (1 + 0.11 * cos(j * PI))
            return P(
              -96 + 191 * t - 21 * sin(t * TAU) + w * sin(a),
              72 + 74 * sin(t * PI) + w * cos(a) * cos(q),
              22 + 104 * sin(t * 3.7) + w * cos(a) * sin(q),
            )
          }),
        ),
        (i, j) => tint(0xb7b0be, 0.96 + 0.14 * cos(j * PI) + 0.08 * sin(i * 2.73 + j * 0.32)),
        leather,
      )
      break
    }
    case 'bee':
      beard(0xdac997, 37, 0.67, true)
      break
    case 'amado':
      beard(0xd6cfc2, 47, 0.97, true)
      break
    case 'boro':
      beard(0xf1edeb, 62, 1.18, false)
      break
    case 'asuma':
      beard(0x25212b, 55, 1, false)
      break
    case 'hiruzen': {
      beard(0xcdc0a3, 67, 0.46, false)
      // Broad, squared Kage hat with a stitched red crown and a white
      // forehead inset, flanked by fabric panels down to the shoulders.
      const red = 0x96383a
      shell(
        [
          [53, 233, 210],
          [59, 236, 212],
          [64, 234, 210],
          [135, 124, 117],
          [184, 26, 28],
          [186, 8, 7],
        ],
        (i, j) => (j === 0 ? chalk : j === 1 ? 0x53242b : tint(red, 0.91 + 0.08 * cos(4.5 * i))),
        CLOTH,
        null,
        8,
      )
      if (hi)
        for (let i = 1; i < 8; i++) {
          const a = (i * PI) / 4
          stroke(
            [
              [234 * sin(a), 64, 211 * cos(a)],
              [125 * sin(a), 136, 118 * cos(a)],
              [26 * sin(a), 185, 29 * cos(a)],
            ],
            1.2,
            0xc96b59,
            CLOTH,
          )
        }
      ribbon(
        (t, f) => {
          const x = (t - 0.5) * (173 - 166 * f)
          return [x, 59 + 92 * f, 216 - f * 101 - 0.34 * Math.abs(x)]
        },
        chalk,
        CLOTH,
        11,
        8,
        true,
      )
      if (mid) {
        const glyph = (pts) =>
          stroke(
            pts.map(([x, y]) => [x, 93 + y, 186 - 1.1 * y - 0.32 * Math.abs(x)]),
            3,
            0x8e2227,
            CLOTH,
          )
        glyph([
          [0, 26],
          [-1, 4],
          [-8, -10],
          [-23, -22],
        ])
        glyph([
          [0, 6],
          [10, -11],
          [23, -21],
        ])
        glyph([
          [-20, 12],
          [-12, 1],
        ])
        glyph([
          [20, 12],
          [11, 2],
        ])
      }
      for (const s of sides)
        ribbon(
          (t, f) => {
            const a = 0.76 + 1.85 * f
            return [
              s * sin(a) * (137 + 46 * t + 10 * sin(f * 16 - 0.69 * t)),
              71 - t * (265 + 42 * f),
              cos(a) * (176 + 12 * sin(f * 27 - 0.86 * t)),
            ]
          },
          chalk,
          CLOTH,
          13,
          16,
          true,
        )
      break
    }
    case 'kushina':
      stroke(
        [
          [51, 25, 123],
          [84, 53, 99],
        ],
        3.8,
        0x493533,
        METAL,
      )
      break
    case 'konan':
      // Folded paper rosette above the temple.
      for (let j = 0; j < 3; j++) {
        const petals = 6 + j * 2,
          r = 15 + 11 * j
        for (let i = 0; i < petals; i++) {
          const a = (i * TAU) / petals + j * 1.7
          const at = (d, t, z) => P(-76 + d * cos(t), 114 + d * sin(t), 126 + z)
          const base = at(r * 0.42, a, -12 - j * 6),
            left = at(r, a - 0.79, 15 - j * 5),
            right = at(r * 0.85, a + 0.33, 13 - j * 5),
            tip = at(r * 0.91, a, 26 - j * 6)
          b.tri(base, left, tip, tint(0xb9b8cb, 1.01 - 0.047 * j), CLOTH)
          b.tri(base, tip, right, 0xe4e5e9, CLOTH)
        }
      }
      break
    case 'code':
      ribbon((t, f) => [21 * (f - 0.5), 55 + t * 97, 143 - 56 * t * t], 0x383138, METAL, 13, 5, true)
      if (mid)
        for (let j = 0; j < 4; j++)
          ball(0, 69 + j * 20, 147 - 56 * ((14 + j * 20) / 97) ** 2, 2, 2, 2, silver, METAL, 6)
      break
    case 'koji': {
      const col = 0x847b71
      for (const s of sides) {
        ribbon(
          (t, f) => [s * 104 * t, 11 + 14 * t + f * (78 - 22 * t), 132 - 57 * t * t + 8 * f],
          col,
          METAL,
          17,
          6,
          true,
        )
        ribbon(
          (t, f) => [s * (15 + t * 79), -10 - 25 * t + f * (9 + 8 * t), 128 - 52 * t * t],
          col,
          METAL,
          12,
          4,
          true,
        )
        stroke(
          [
            [s * 83, -25, 93],
            [s * 86, 16, 85],
            [s * 83, 62, 89],
          ],
          10,
          col,
          METAL,
        )
      }
      ribbon((t, f) => [20 * (f - 0.5) * (1 + t), -39 + t * 88, 143 - 9 * t], col, METAL)
      beard(p.hair, 48, 0.67, false)
      break
    }
    case 'victor': {
      ball(-42, 0, 115, 31, 27, 11, ink, leather)
      stroke(
        [
          [-92, 14, 38],
          [-78, 16, 94],
          [-43, 7, 128],
          [4, 24, 121],
          [48, 36, 95],
          [90, 49, 39],
        ],
        3.8,
        ink,
      )
      beard(0xa59a8a, 26, 0.76, true)
      break
    }
    case 'tobirama':
    case 'yamato': {
      const c = id === 'tobirama' ? silver : 0x373444
      for (const s of sides) {
        ribbon(
          (t, f) => {
            const a = 1.04 + f * 0.79
            return [s * sin(a) * (110 - 24 * t), 47 - 114 * t + 13 * f, 142 * cos(a) + 32 * t]
          },
          c,
          id === 'tobirama' ? METAL : leather,
          11,
          6,
          true,
        )
        if (id === 'yamato')
          stroke(
            [
              [s * 91, -41, 45],
              [s * 72, -96, 79],
              [s * 34, -122, 91],
              [0, -125, 89],
            ],
            7,
            c,
            leather,
          )
      }
      break
    }
    case 'iwabee': {
      const red = 0x9a3731,
        navy = 0x202e39
      shell(
        [
          [28, 101, 125],
          [34, 126, 139],
          [74, 128, 141],
          [82, 122, 134],
          [85, 122, 135],
          [101, 118, 127],
          [103, 116, 124],
          [129, 108, 113],
          [131, 106, 112],
          [146, 96, 98],
          [147, 94, 96],
          [170, 68, 66],
          [183, 25, 26],
          [184, 1, 1],
        ],
        (i, j) => [red, red, red, red, navy, navy, red, red, navy, navy, red, red, red, red][j],
        CLOTH,
        (q, a, j) => {
          q.y += 0.013 * sin(a + 0.24 * j) + 0.01 * cos(a)
          const wale = (hi ? 0.0014 * cos(47 * a) : 0) + 0.003 * sin(5 * a + 0.6 * j)
          q.x += wale * sin(a)
          q.z += wale * cos(a)
        },
        hi ? 112 : n,
      )
      ball(0, 201, -15, 27, 26, 27, 0x8e2222, CLOTH)
      if (hi)
        for (let j = 0; j < 57; j++) {
          const a = j * 2.4,
            h = (2 * j) / 56 - 1,
            r = Math.sqrt(1 - h * h)
          const x = sin(a) * r,
            z = cos(a) * r
          const reach = 32 + 3 * sin(j * 4.8)
          pipe(
            [
              [21 * x, 201 + h * 21, -15 + z * 21],
              [28 * x + 3 * h, 201 + h * 28, -15 + z * 28],
              [reach * x, 201 + h * reach, -15 + z * reach],
            ],
            [6, 5.3, 0.7],
            tint(red, 1.02 + 0.12 * cos(j * 2.3)),
            CLOTH,
            5,
          )
        }
      if (mid) {
        ribbon(
          (t, f) => [-104 + 91 * t, 89 + 20 * t + 13 * f, 142 - (104 - 91 * t) ** 2 * 0.005],
          chalk,
          CLOTH,
          12,
          4,
        )
        ribbon(
          (t, f) => [-74 + 72 * t, 142 - 42 * t + 17 * f, 127 - (74 - 72 * t) ** 2 * 0.006],
          chalk,
          CLOTH,
          12,
          4,
        )
      }
      break
    }
    case 'zetsu': {
      // Two hollow, serrated leaves curve around the head. Separate inner
      // and outer skins meet along the row of hooked teeth.
      for (const s of sides) {
        const leaf = (t, f, offset = 0) => {
          const w = 168 + 61 * sin(t * PI) - 19 * t
          const angle = -1.24 + 2.35 * f
          return [s * (w + offset) * cos(angle), -231 + t * 706, (212 + offset) * sin(angle) - 54 + 35 * t]
        }
        for (const offset of [-6, 7])
          ribbon(
            (t, f) => leaf(t, f, offset),
            offset > 0 ? 0x697f4b : 0x899864,
            leather,
            19,
            hi ? 19 : 9,
            true,
          )
        const teeth = 8
        for (let j = 0; j < teeth; j++) {
          const t = 0.079 + j * 0.122
          const a = leaf(t, 0.93),
            z = leaf(t, 0.97)
          const tipY = a[1] + (j === 0 ? -9 : j === 1 ? -11 : j < 5 ? 32 : 2)
          const endX = j < 2 ? 3 : j < 5 ? 109 : 12
          const guide = [s * (endX + 19), tipY + 9, z[2] + 26]
          const tip = [s * endX, tipY - 19, z[2] + 17]
          const normal = [s * 0.3, 0, 1]
          blade(
            [s * 171, a[1] + 35, a[2] - 49],
            [s * 148, a[1] + 54, a[2] + 26],
            guide,
            tip,
            29,
            normal,
            0x778c53,
            0.74,
          )
          for (const d of [0, 1]) {
            const start = leaf(t, 0.67 + d * 0.11, 9)
            stroke([start, [s * 151, a[1] + 41, a[2] - 12], guide, tip], [4.5, 4, 2.1, 0.4], 0x95a16a)
          }
        }
      }
      break
    }
  }
}
