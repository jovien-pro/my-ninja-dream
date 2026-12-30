import { shapeLayers } from './figureVolume.js'
import { fabricTension } from './drapery.js'
import { kidJacket, kidArm, kidSleeve, kidHand } from './kid.js'
import { kidHip, kidThigh, kidCalf, kidSandal } from './kidLegs.js'
import {
  teenHip,
  teenThigh,
  teenCalf,
  teenSandal,
  teenJacket,
  teenArm,
  teenSleeve,
  teenHand,
  teenGrip,
} from './teen.js'
import { youngFace, teenFace, ties } from './genin.js'
import { V, Batch, group, array, tint, mix, clamp, sin, cos, PI, TAU, METAL, CLOTH } from './geo.js'

const HAIR = 21,
  SKIN = 22,
  LEATHER = 23
const ink = 0x131823,
  navy = 0x29354a,
  fold = 0x1c2435,
  seam = 0x485267,
  sage = 0x718051,
  olive = 0x596746,
  piping = 0x2d3727,
  brass = 0xa77840,
  gold = 0xc39c56,
  silver = 0x969da4,
  steel = 0x444952,
  skin = 0xe3a072,
  hide = 0x52362a,
  leather = 0x301f1b,
  red = 0xce1f12,
  wine = 0x841414,
  thread = 0xd6bb8d
const abs = Math.abs,
  pow = Math.pow
const round = (a, p) => Math.sign(a) * pow(abs(a), p)
const band = (b, y, w, d, h, c, m = CLOTH, e = 0.91) =>
  body(
    b,
    [
      [y - h * 0.5, w * 0.971, d * 0.968],
      [y - h * 0.38, w, d],
      [y + h * 0.4, w, d],
      [y + h * 0.5, w * 0.971, d * 0.968],
    ],
    c,
    m,
    e,
  )
function body(b, rows, c, m = CLOTH, e = 0.88, detail = 28, warp = null) {
  b.lathe(0, 0, 0, rows, c, m, detail, (p, a, j) => {
    let [, w, d = w, x = 0, z = 0] = rows[j]
    p.x = x + w * round(sin(a), e)
    p.z = z + d * round(cos(a), e)
    if (warp) warp(p, a, j)
  })
}
function stud(b, x, y, z, r = 0.005, col = brass) {
  b.ball(x, y, z, r, r, 0.47 * r, col, METAL, 8)
}
function stitch(b, start, end, n = 12, col = thread, r = 0.0012) {
  for (let k = 0; k < n; k++) {
    let t = k / n
    b.pipe([start.clone().lerp(end, t), start.clone().lerp(end, t + 0.55 / n)], r, col, CLOTH, 4)
  }
}
function arc(b, points, r, c, m = CLOTH) {
  b.pipe(
    points.map((x) => V(...x)),
    r,
    c,
    m,
    8,
  )
}
function braid(b, pts, r, c) {
  b.pipe(pts, r * 0.78, c, CLOTH, 7)
  for (let s of [-1, 1]) {
    b.pipe(
      pts.map((p, i) => V(p.x + s * r * 0.47 * sin(i * 1.41), p.y, p.z + s * r * 0.47 * cos(i * 1.41))),
      r * 0.62,
      tint(c, s === 1 ? 1.09 : 0.86),
      CLOTH,
      5,
    )
  }
}
function pouch(b, w, h, d, c, flap, side = true) {
  let r = w * 0.5,
    h0 = h * 0.5,
    z = d * 0.5
  body(
    b,
    [
      [-h0, r * 0.86, z * 0.76],
      [-h0 * 0.86, r, z],
      [-0.07 * h, r, z * 1.043],
      [0.72 * h0, r, z],
      [h0, 0.9 * r, z * 0.84],
    ],
    (i, j) => tint(c, [0.57, 0.79, 1, 0.92, 0.72][j]),
    CLOTH,
    0.32,
    24,
  )
  let row = [
    [-0.091 * h, 0.82],
    [0.02 * h, 1],
    [0.29 * h, 1],
    [0.45 * h, 1],
    [0.53 * h, 0.91],
    [0.54 * h, 0.88],
  ]
  let rows = row.map(([y, scale]) =>
    array(11, (i) => {
      let t = i / 5 - 1
      return V(
        t * (r + 0.003) * scale,
        y,
        z * ((y >= h * 0.54 ? 0.48 : 1.112) - 0.245 * pow(t, 6)) + (y < 0 ? 0.003 : 0),
      )
    }),
  )
  b.skin(rows, flap, CLOTH, true, false)
  b.pipe(rows[0], 0.0032, tint(flap, 0.68), LEATHER, 6)
  stitch(
    b,
    rows[0][1].clone().add(V(0, 0.004, 0.004)),
    rows[0][9].clone().add(V(0, 0.004, 0.004)),
    10,
    thread,
    0.00094,
  )
  for (let s of [-1, 1]) {
    b.pipe(
      rows.map((r) => r[s < 0 ? 0 : 10]),
      0.0028,
      tint(flap, 0.76),
      CLOTH,
      6,
    )
    b.pipe(
      [V(s * r * 0.85, -h0 * 0.82, z * 0.89), V(s * r * 0.93, -h * 0.039, z * 0.87)],
      0.0026,
      tint(c, 0.73),
      CLOTH,
      6,
    )
    if (side) {
      b.box(s * r * 0.57, -h * 0.087, z * 1.12, 0.0168, h * 0.59, 0.009, leather, 0.002, LEATHER)
      b.box(s * r * 0.57, -h * 0.013, z * 1.23, 0.024, 0.021, 0.006, brass, 0.0018, METAL)
      b.box(s * r * 0.57, -h * 0.013, z * 1.28, 0.016, 0.013, 0.004, hide, 0.001, LEATHER)
      stud(b, s * r * 0.57, -h * 0.26, z * 1.238, 0.0033)
    }
  }
  if (!side) stud(b, 0, 0.012 * h, z * 1.212, 0.0054)
}
function crest(b, r) {
  b.ball(0, 0, 0, r, r, 0.009, 0x293126, CLOTH, 36)
  for (let i = 0; i < 3; i++)
    b.ring(
      0,
      0,
      0.006,
      r - 0.004 - i * 0.0028,
      r - 0.004 - i * 0.0028,
      0.0019,
      i === 1 ? 0x9c5e2e : 0x344430,
      CLOTH,
      56,
      5,
    )
  let path = array(115, (i) => {
    let t = i / 114,
      a = PI * (2.61 * t + 0.413),
      k = r * (0.793 - t * 0.722)
    return V(k * sin(a), k * cos(a), 0.011 + 0.002 * t)
  })
  b.pipe(
    path,
    array(115, (i) => r * (0.09 + 0.038 * sin(i * 0.027))),
    wine,
    CLOTH,
    8,
  )
  for (let j = 0; j < 4; j++)
    b.pipe(
      path.map((p, i) => {
        let a = PI * ((2.61 * i) / 114 + 0.413)
        return V(p.x + (j - 1.5) * 0.004 * sin(a), p.y + (j - 1.5) * 0.004 * cos(a), p.z + r * 0.085)
      }),
      0.0028,
      tint(red, 1.14 - 0.1 * abs(j - 1)),
      CLOTH,
      5,
    )
  for (let j = 0; j < 52; j++) {
    let a = (j * TAU) / 52
    b.pipe(
      [
        V((r - 0.005) * cos(a), (r - 0.005) * sin(a), 0.008),
        V((r - 0.005) * cos(a + 0.056), (r - 0.005) * sin(a + 0.056), 0.008),
      ],
      0.00125,
      0xcea566,
      CLOTH,
      4,
    )
  }
}
function blade(b) {
  // The grip is wrapped in two crossing bands over the ray-skin core.
  let shaft = 0x281e1b
  body(
    b,
    [
      [-0.603, 0.018, 0.012],
      [-0.59, 0.024, 0.016],
      [-0.48, 0.027, 0.02],
      [0.27, 0.028, 0.021],
      [0.325, 0.03, 0.021],
    ],
    ink,
    LEATHER,
    0.68,
    18,
    (p, a, j) => {
      if (j < 3) p.x -= j === 2 ? 0.013 : 0.023
    },
  )
  for (let [y, offset] of [
    [-0.579, -0.022],
    [-0.519, -0.017],
    [-0.215, -0.007],
    [-0.097, -0.006],
    [0.201, 0],
    [0.255, 0],
    [0.309, 0],
  ]) {
    b.place(offset, y, 0, 0, () => {
      band(b, 0, 0.031, 0.023, 0.023, shaft, LEATHER)
      for (let s of [-1, 1]) band(b, s * 0.009, 0.0314, 0.024, 0.0037, gold, METAL)
    })
  }
  b.place(0, 0.341, 0, 0, () => {
    band(b, 0, 0.067, 0.053, 0.013, brass, METAL, 0.82)
    band(b, 0, 0.068, 0.054, 0.007, 0x40342b, METAL, 0.79)
    for (let j = 0; j < 10; j++)
      b.ball(
        0.052 * cos((j * TAU) / 10),
        0.004,
        0.041 * sin((j * TAU) / 10),
        0.006,
        0.005,
        0.006,
        gold,
        METAL,
        8,
      )
  })
  band(b, 0.365, 0.025, 0.02, 0.031, gold, METAL)
  body(
    b,
    [
      [0.37, 0.019, 0.016],
      [0.586, 0.018, 0.016],
    ],
    0xe3c7a2,
    CLOTH,
  )
  for (let s of [-1, 1]) {
    let rows = array(137, (i) =>
      array(3, (j) => {
        let t = i / 136,
          a = PI * 0.5 + s * t * TAU * 5.15
        return V(0.023 * cos(a), 0.373 + 0.211 * t + (j - 1) * 0.0053, 0.02 * sin(a))
      }),
    )
    b.skin(rows, (i, j) => (i === 1 ? 0x151924 : 0x252c3b), CLOTH, true, false)
  }
  for (let y of [0.374, 0.58, 0.599]) band(b, y, 0.022, 0.018, 0.012, y === 0.58 ? hide : brass, METAL)
  b.box(0, 0.61, 0, 0.038, 0.016, 0.035, gold, 0.006, METAL)
  // Plaited sageo bound to the scabbard.
  for (let i = 0; i < 14; i++)
    band(b, 0.065 + i * 0.009, 0.031, 0.025, 0.0084, i % 4 === 0 ? 0x373224 : 0x504638, CLOTH)
  for (let s of [-1, 1]) {
    let pts = array(28, (i) => {
      let t = i / 27
      return V(
        0.021 + t * (0.049 + s * 0.037) + 0.016 * sin(t * 4.3),
        0.115 - t * (0.207 + s * 0.031),
        0.005 + 0.043 * sin(t * 2.7),
      )
    })
    braid(b, pts, 0.0043, 0x862313)
    let p = pts.at(-1)
    b.ball(p.x, p.y, p.z, 0.006, 0.009, 0.006, brass, METAL)
  }
}
function belt(b) {
  body(
    b,
    [
      [-0.127, 0.112, 0.085],
      [-0.097, 0.164, 0.113],
      [-0.057, 0.196, 0.137],
      [0.075, 0.174, 0.123],
      [0.18, 0.159, 0.112],
    ],
    navy,
  )
  band(b, 0.04, 0.203, 0.157, 0.09, leather, LEATHER, 0.8)
  for (let y of [0.011, 0.066]) band(b, y, 0.204, 0.158, 0.0087, hide, LEATHER, 0.8)
  b.box(0, 0.04, -0.163, 0.098, 0.064, 0.019, brass, 0.006, METAL)
  b.box(0, 0.04, -0.175, 0.071, 0.044, 0.008, steel, 0.002, METAL)
  for (let i = 0; i < 14; i++) {
    let a = (i * TAU) / 14
    b.place(0.198 * sin(a), 0.04, 0.154 * cos(a), a, () => {
      b.box(0, 0, 0.006, 0.023, 0.103, 0.015, tint(hide, 0.93), 0.004, LEATHER)
      stud(b, 0, -0.027, 0.013, 0.0047)
    })
  }
  b.place(-0.123, 0.023, 0.145, [0, -0.41, 0.067], () => pouch(b, 0.169, 0.149, 0.089, 0x75583f, 0x94714d))
  b.place(0.13, 0.027, 0.15, 0.41, () => pouch(b, 0.114, 0.112, 0.068, 0x4b4d38, olive, false))
  b.place(-0.208, 0.009, 0.041, -1.34, () => pouch(b, 0.095, 0.114, 0.062, hide, leather, false))
}
function chestpiece(b, outfit) {
  body(
    b,
    [
      [-0.012, 0.158, 0.114],
      [0.078, 0.168, 0.135],
      [0.17, 0.146, 0.11],
      [0.32, 0.197, 0.128],
      [0.421, 0.218, 0.14],
      [0.481, 0.227, 0.128],
      [0.534, 0.185, 0.099],
      [0.585, 0.091, 0.078],
    ],
    navy,
  )
  body(
    b,
    [
      [0.487, 0.089, 0.092],
      [0.646, 0.068, 0.078],
    ],
    ink,
  )
  // The school uniform and the ceremonial coat use the same collar and undershirt.
  if (!outfit || outfit.grade === 2) vest(b, !outfit)
  else outfit.jacket(b)
  neckWraps(b, outfit?.accent)
}
function vest(b, sword) {
  const profile = [
    [0.098, 0.177, 0.125],
    [0.111, 0.199, 0.15],
    [0.157, 0.19, 0.142],
    [0.173, 0.182, 0.137],
    [0.226, 0.19, 0.142],
    [0.306, 0.206, 0.15],
    [0.373, 0.218, 0.152],
    [0.44, 0.233, 0.149],
    [0.487, 0.235, 0.141],
    [0.519, 0.22, 0.123],
    [0.548, 0.16, 0.115],
    [0.566, 0.113, 0.09],
  ]
  body(
    b,
    profile,
    (i, j) => tint(sage, [0.38, 0.67, 0.95, 0.72, 0.92, 0.99, 1, 0.97, 0.94, 0.87, 0.7, 0.56][j]),
    CLOTH,
    0.78,
    48,
    (p, a, j) => {
      let w =
        0.0044 * sin(11 * a + j * 0.21) + 0.0033 * sin(16 * a - j * 0.72) + 0.0023 * cos(6 * a + j * 0.33)
      const cloth = fabricTension(sin(a), -cos(a), p.y, 0.43, false)
      w += 0.62 * cloth.fold
      p.z += (w + 0.61 * cloth.anatomy) * cos(a)
      p.x += w * sin(a)
      p.y += 0.007 * sin(4 * a + j * 0.35)
    },
  )
  // Reinforced hem and side lacing.
  for (let i = 0; i < 2; i++)
    band(b, 0.115 + i * 0.037, 0.201 - i * 0.005, 0.15, 0.016, i ? piping : olive, CLOTH, 0.79)
  for (let s of [-1, 1]) {
    b.place(0.175 * s, 0.237, 0, [0, 0, -0.137 * s], () => {
      b.box(0, 0, 0, 0.046, 0.172, 0.158, olive, 0.022, CLOTH)
      for (let j = 0; j < 4; j++) {
        b.box(0.017 * s, -0.067 + j * 0.041, 0, 0.033, 0.03, 0.162, piping, 0.01, CLOTH)
        b.box(0.023 * s, -0.061 + j * 0.041, 0, 0.024, 0.017, 0.155, 0x46523e, 0.01, CLOTH)
      }
    })
    // Wrap a broad, softly padded strap over each shoulder.
    let line = [
      [0.185, 0.301, 0.109],
      [0.174, 0.365, 0.126],
      [0.174, 0.455, 0.12],
      [0.177, 0.513, 0.094],
      [0.179, 0.547, 0.042],
      [0.18, 0.555, -0.017],
      [0.178, 0.536, -0.094],
      [0.17, 0.469, -0.129],
      [0.157, 0.336, -0.121],
    ]
    const rows = line.map(([x, y, z], i) =>
      array(9, (k) => {
        let u = k / 4 - 1,
          bulge = 0.016 * (1 - u * u)
        return V(
          s * (x + 0.045 * u),
          y + (i > 2 && i < 7 ? bulge : 0) - 0.014 * u,
          z + (i < 5 ? 1 : -1) * (0.012 + bulge - 0.026 * u),
        )
      }),
    )
    b.skin(rows, (k, i) => tint(olive, 1.19 - 0.11 * abs(4 - k)), CLOTH, true, false)
    for (let k of [0, 8]) {
      let pts = rows.map((row) => row[k])
      b.pipe(pts, 0.0088, piping, CLOTH, 7)
      b.pipe(
        pts.map((p) => p.clone().add(V(0, 0.004, 0.004))),
        0.0027,
        0x98a071,
        CLOTH,
        5,
      )
    }
    // Bound channel and a double line of stitches along the cloth webbing.
    for (let i = 0; i < rows.length - 1; i++) {
      for (let k of [1, 7]) {
        const v = V(0, i === 4 ? 0.003 : 0, i < 5 ? 0.003 : -0.003)
        stitch(b, rows[i][k].clone().add(v), rows[i + 1][k].clone().add(v), 9, 0xa7a17b, 0.00103)
      }
    }
    b.place(s * 0.171, 0.465, -0.145, [-0.159, -s * 0.229, -s * 0.095], () => {
      b.box(0, 0, 0, 0.082, 0.041, 0.016, 0x35382f, 0.006, LEATHER)
      b.box(0, 0, -0.008, 0.062, 0.025, 0.014, steel, 0.004, METAL)
      b.box(0, 0, -0.014, 0.044, 0.017, 0.007, olive, 0.003, CLOTH)
      for (let j of [-1, 1]) stud(b, j * 0.034, 0.001, -0.008, 0.0037, brass)
    })
    for (let k of [0, 1]) {
      let x = 0.026 + 0.094 * k
      stitch(b, V(x * s, 0.502, -0.143), V((x + 0.073) * s, 0.497, -0.135 + 0.023 * k), 11, 0x949667, 0.00136)
    }
    b.place(0.173 * s, 0.453, 0.145, [0.223, s * 0.46, -s * 0.057], () => {
      b.box(0, 0, 0, 0.079, 0.043, 0.017, leather, 0.005, LEATHER)
      b.box(0, 0, 0.012, 0.06, 0.021, 0.011, brass, 0.005, METAL)
      b.box(0, 0, 0.023, 0.047, 0.012, 0.007, olive, 0.002, CLOTH)
      stitch(b, V(-0.032, -0.017, 0.009), V(0.032, -0.017, 0.009), 9)
    })
    for (let j = 0; j < 3; j++) {
      let x = 0.05 + j * 0.051,
        z = -0.148 + 0.026 * j * j * 0.348
      b.place(s * x, 0.336, z, [0, PI - s * (0.127 + j * 0.106), s * 0.03], () =>
        pouch(b, 0.049, 0.186 - 0.009 * j, 0.068, olive, sage, false),
      )
    }
    arc(
      b,
      [
        [s * 0.127, 0.232, 0.124],
        [s * 0.131, 0.302, 0.13],
        [s * 0.129, 0.386, 0.134],
        [s * 0.143, 0.46, 0.133],
        [s * 0.114, 0.503, 0.133],
      ],
      0.005,
      olive,
    )
    for (let j = 0; j < 3; j++)
      b.box(s * 0.085, 0.182 + j * 0.018, 0.14, 0.106, 0.011, 0.021, piping, 0.003, CLOTH)
    arc(
      b,
      [
        [s * 0.186, 0.323, 0.127],
        [s * 0.179, 0.351, 0.143],
        [s * 0.168, 0.41, 0.154],
        [s * 0.171, 0.476, 0.152],
      ],
      0.0072,
      olive,
    )
    stitch(b, V(s * 0.146, 0.332, 0.144), V(s * 0.139, 0.442, 0.154), 14, 0xb7ad7d, 0.00125)
    stitch(b, V(s * 0.187, 0.332, 0.144), V(s * 0.197, 0.441, 0.14), 15, 0x81764e, 0.00125)
    b.place(s * 0.174, 0.333, 0.132, [0.133, s * 0.401, -s * 0.079], () => {
      b.box(0, 0, 0, 0.088, 0.034, 0.027, 0x313923, 0.005, LEATHER)
      b.box(0, 0, 0.014, 0.078, 0.018, 0.009, olive, 0.002, CLOTH)
    })
  }
  b.box(0, 0.316, -0.148, 0.018, 0.422, 0.018, piping, 0.002, CLOTH)
  for (let j = 0; j < 28; j++) b.box(0, 0.18 + j * 0.012, -0.158, 0.013, 0.005, 0.009, steel, 0.002, METAL)
  b.place(0, 0.366, 0.152, 0, () => crest(b, 0.105))
  if (!sword) return
  // Twin harness loops anchor the scabbard to the flak jacket.
  b.place(0.162, 0.3, 0.206, [-0.025, 0.06, -0.629], () => {
    blade(b)
    for (let [y, reach] of [
      [-0.196, 0.058],
      [0.059, 0.082],
    ]) {
      b.box(0, y, -0.021 - reach * 0.45, 0.058, 0.063, reach, hide, 0.011, LEATHER)
      for (let j of [-1, 1]) {
        b.box(0.029 * j, y, -0.021 - reach * 0.48, 0.008, 0.051, reach, tint(hide, 0.61), 0.003, LEATHER)
        stud(b, 0.029 * j, y, -0.008, 0.0045)
      }
      band(b, y, 0.037, 0.031, 0.047, leather, LEATHER)
      for (let k of [-1, 1]) band(b, y + 0.021 * k, 0.038, 0.033, 0.004, 0x966737, METAL)
      b.box(0, y, 0.031, 0.03, 0.021, 0.005, 0x936741, 0.002, METAL)
      stud(b, 0, y, 0.035, 0.005)
    }
  })
}
function neckWraps(b, color) {
  const shadow = color ? tint(color, 0.59) : wine
  // The overlapping neck wraps use different bias angles to avoid stacked rings.
  for (let i = 0; i < 4; i++) {
    const y = 0.516 + i * 0.024,
      r = 0.168 - i * 0.011 + (color && !i ? 0.013 : 0),
      z = 0.139 - i * 0.0067 + (color && !i ? 0.014 : 0)
    body(
      b,
      [
        [y, r * 0.85, z * 0.9],
        [y + 0.018, r, z],
        [y + 0.034, r * 0.97, z * 0.99],
        [y + 0.052, r * 0.78, z * 0.84],
      ],
      (k, j) => tint(i === 0 ? shadow : color ?? red, [0.58, 0.89, 1, 0.61][j]),
      CLOTH,
      0.944,
      52,
      (p, a) => {
        p.y += 0.021 * sin(a * 2 + i * 0.99) + 0.008 * cos(a * 3.1)
        p.z += 0.006 * sin(7 * a + 0.74 * i)
      },
    )
  }
  b.ball(-0.075, 0.591, 0.11, 0.061, 0.043, 0.059, shadow, CLOTH, 16)
}
function hairLock(b, controls, width, color, depth = 0.46, detail = 11) {
  const [a, c, d, e] = controls.map((x) => V(...x))
  const path = array(detail, (i) => {
    let t = i / (detail - 1),
      u = 1 - t
    return a
      .clone()
      .multiplyScalar(u ** 3)
      .addScaledVector(c, 3 * u * u * t)
      .addScaledVector(d, 3 * u * t * t)
      .addScaledVector(e, t ** 3)
  })
  let last = V(0, 0, 1)
  const rows = path.map((p, j) => {
    let t = j / (detail - 1)
    let tangent = path[Math.min(detail - 1, j + 1)]
      .clone()
      .sub(path[Math.max(0, j - 1)])
      .normalize()
    if (abs(tangent.dot(last)) > 0.994) last = V(0, 1, 0)
    let x = tangent.clone().cross(last).normalize(),
      y = (last = x.clone().cross(tangent).normalize())
    let r = width * (0.021 + 0.7 * (1 - t) + 0.54 * sin(t * PI) ** 1.39)
    return array(8, (k) => {
      let q = k * PI * 0.25
      return p
        .clone()
        .addScaledVector(x, cos(q) * r)
        .addScaledVector(y, sin(q) * r * depth)
    })
  })
  b.skin(
    rows,
    (i, j) => tint(color, (0.86 + 0.33 * sin((j / (detail - 1)) * PI)) * (i % 3 === 0 ? 0.81 : 1)),
    HAIR,
  )
}
function hair(b, rand) {
  const color = 0x171a22
  b.ball(0, 0.088, 0.014, 0.112, 0.085, 0.131, color, HAIR, 32)
  b.ball(0, 0.04, 0.063, 0.104, 0.112, 0.088, 0x11151d, HAIR, 30)
  // Sweep the short layers toward the tie, with a few loose locks over the band.
  for (let i = 0; i < 80; i++) {
    const a = (i / 80) * TAU,
      x = sin(a),
      z = cos(a),
      dy = rand(-0.013, 0.013),
      w = rand(0.009, 0.021)
    let top = 0.127 + rand(0.033, 0.073)
    hairLock(
      b,
      [
        [0.103 * x, 0.072 - 0.05 * z + dy, 0.106 * z + 0.018],
        [0.143 * x, 0.102 + dy, 0.152 * z + 0.031],
        [0.101 * x, top, 0.111 * z + 0.063],
        [0.021 * x, 0.143 + dy, 0.128 + 0.017 * z],
      ],
      w,
      tint(color, rand(0.65, 1.48)),
      0.58,
    )
  }
  for (let s of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      let f = i / 13,
        z = 0.119 - f * 0.217
      let x = Math.sqrt(1 - (z - 0.018) ** 2 / 0.015625) * 0.103
      hairLock(
        b,
        [
          [x * s, 0.129, z * 0.68 + 0.031],
          [(x + 0.039) * s, 0.079, z + 0.033],
          [(x + 0.013) * s, 0.017 + rand(-0.028, 0.018), z + 0.003],
          [(x + rand(0.011, 0.026)) * s, rand(-0.097, -0.039) + 0.032 * f, z + 0.033],
        ],
        rand(0.008, 0.025),
        tint(color, rand(0.68, 1.36)),
        0.49,
      )
    }
    for (let i = 0; i < 7; i++) {
      let a = rand(0.011, 0.072)
      hairLock(
        b,
        [
          [s * a, 0.126, -0.067],
          [s * (a + 0.031), 0.14, -0.138],
          [s * (a + 0.063), 0.071, -0.154],
          [s * (a + 0.041), 0.029 - 0.071 * rand(), -0.137 + rand(0.008, 0.042)],
        ],
        rand(0.006, 0.013),
        tint(color, rand(0.71, 1.36)),
        0.58,
      )
    }
    for (let j = 0; j < 4; j++)
      hairLock(
        b,
        [
          [s * 0.057, 0.124, 0.038],
          [s * 0.125, 0.163, 0.057],
          [s * rand(0.12, 0.145), 0.141, 0.112],
          [s * rand(0.128, 0.156), rand(0.063, 0.14), 0.173],
        ],
        0.008,
        tint(color, rand(0.87, 1.25)),
        0.57,
      )
  }
  for (let i = 0; i < 20; i++) {
    let a = rand(-1.07, 1.07),
      x = sin(a),
      z = cos(a)
    hairLock(
      b,
      [
        [0.079 * x, 0.036, 0.107 * z],
        [0.095 * x, 0.014, 0.161 * z],
        [0.125 * x, -0.04, 0.139 * z],
        [0.143 * x - 0.041, -0.086 + rand(-0.021, 0.015), 0.095 * z],
      ],
      rand(0.009, 0.022),
      tint(color, rand(0.62, 1.19)),
    )
  }
  // Loose tapered locks coming off the temples break the contour of the tied hair.
  for (let side of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const a = i / 13
      const x = side * rand(0.057, 0.092)
      hairLock(
        b,
        [
          [x, 0.11, 0.033],
          [x * 1.57, 0.087 + 0.084 * a, 0.027],
          [x * 1.77, 0.013 + 0.155 * a, 0.09],
          [side * rand(0.141, 0.197), -0.065 + 0.244 * a, rand(0.103, 0.203)],
        ],
        rand(0.004, 0.016),
        tint(color, rand(0.81, 1.42)),
        0.49,
      )
    }
  }
  // Bound topknot.
  b.place(0, 0.147, 0.122, [0.939, 0, 0], () => {
    band(b, 0, 0.048, 0.045, 0.043, wine)
    for (let i = 0; i < 3; i++) band(b, -0.009 + i * 0.012, 0.049, 0.048, 0.008, i === 1 ? red : hide)
    band(b, 0.014, 0.049, 0.048, 0.003, gold, METAL)
  })
}
function ponytail(b, rand) {
  for (let i = 0; i < 96; i++) {
    let t = i * 2.39,
      x = sin(t),
      z = cos(t),
      f = rand(0.34, 1),
      y = rand(-0.236, -0.109),
      w = rand(0.008, 0.024)
    const c = tint(0x171c27, rand(0.66, 1.32))
    if (i >= 66) {
      w = rand(0.0013, 0.0036)
      f = rand(0.82, 1.2)
    }
    hairLock(
      b,
      [
        [x * 0.025, 0.006, 0.02 + z * 0.014],
        [0.068 * x * f - 0.027, 0.142 + z * 0.058 * f, 0.137 + z * 0.008],
        [0.121 * x * f - 0.041, y * 0.51, 0.173 + 0.099 * z * f],
        [0.088 * x * f - 0.167 + rand(-0.052, 0.051), y, 0.218 + 0.097 * z * f],
      ],
      w,
      c,
      0.57,
      16,
    )
  }
}
function head(b, rand, zones, student = false) {
  // Face volume with inset eyes and the bridge covered by a fitted lower mask.
  body(
    b,
    [
      [-0.104, 0.038, 0.058, 0, -0.025],
      [-0.086, 0.072, 0.077, 0, -0.016],
      [-0.041, 0.087, 0.094],
      [0.009, 0.095, 0.102],
      [0.049, 0.097, 0.109],
      [0.104, 0.09, 0.09],
      [0.135, 0.059, 0.074],
    ],
    (i, j) => tint(skin, j < 3 ? 0.71 : j === 3 ? 0.93 : 1),
    SKIN,
    0.809,
    52,
    (p, a, j) => {
      p.z -= 0.007 * Math.exp(-((p.x / 0.023) ** 2)) * clamp(-cos(a))
    },
  )
  for (let s of [-1, 1]) {
    b.ball(s * 0.096, -0.012, 0.013, 0.014, 0.031, 0.018, skin, SKIN, 14)
    b.ball(s * 0.102, -0.012, 0.01, 0.01, 0.022, 0.013, 0xa35e45, SKIN)
    b.place(s * 0.042, 0.008, -0.099, -s * 0.249, () => {
      const eye = { s, start: b.p.length, lids: [] }
      zones.push(eye)
      let almond = array(9, (j) =>
        array(19, (i) => {
          let x = i / 9 - 1,
            v = j / 8
          return V(
            s * x * 0.023,
            x * 0.003 + (0.0126 * v - 0.0053) * (1 - x * x),
            -0.0017 * (1 - x * x) * sin(v * PI) - 0.002,
          )
        }),
      )
      b.skin(
        almond,
        (i, j) => tint(0xffe6ce, 0.99 - 0.28 * pow(j / 8, 5) - 0.27 * pow((i - 9) / 9, 4)),
        SKIN,
        true,
        false,
      )
      // Upper and lower lids roll back from the lash line to the eyebrow and cheek.
      for (let top of [1, -1]) {
        let lid = { start: b.p.length, top }
        eye.lids.push(lid)
        const rim = top === 1 ? almond.at(-1) : almond[0]
        const rows = array(7, (j) =>
          rim.map((p, i) => {
            const x = i / 9 - 1,
              t = j / 6
            return p
              .clone()
              .add(
                V(
                  s * 0.004 * x * t,
                  top * (0.008 + 0.003 * (1 - x * x)) * t,
                  -0.0028 * sin(t * PI) + 0.002 * t * t - 0.0021 * (1 - x) * t,
                ),
              )
          }),
        )
        b.skin(rows, (i, j) => tint(skin, [0.53, 0.81, 0.94, 0.85, 0.66, 0.77, 0.85][j]), SKIN, true, false)
        lid.edge = b.p.length
        b.pipe(
          rim,
          array(19, (i) => (top === 1 ? 0.00174 : 0.0008) * (0.44 + 0.64 * sin((PI * i) / 18))),
          top === 1 ? 0x24151a : 0x75392e,
          top === 1 ? HAIR : SKIN,
        )
        lid.end = b.p.length
      }
      eye.iris = b.p.length
      b.ball(0, 0.002, -0.004, 0.00735, 0.0065, 0.0014, 0x201617, SKIN, 18)
      b.ball(0, 0.001, -0.005, 0.00641, 0.00594, 0.00072, 0x905330, SKIN, 18)
      for (let j = 0; j < 20; j++) {
        const a = (j * TAU) / 20
        b.pipe(
          [
            V(0.0036 * sin(a), 0.001 + 0.0031 * cos(a), -0.00562),
            V(0.00598 * sin(a), 0.001 + 0.00528 * cos(a), -0.00547),
          ],
          0.00031,
          j % 3 ? 0x592f1f : 0xb26d36,
          SKIN,
          4,
        )
      }
      b.ball(0, 0.001, -0.0056, 0.00385, 0.00434, 0.00093, 0x120e13, HAIR, 12)
      b.ball(0.0018, 0.0039, -0.0067, 0.00143, 0.00143, 0.00032, 0xffffda, 2, 8)
      eye.brow = b.p.length
      let brow = array(19, (i) => {
        let t = i / 18
        return V(
          s * (t * 0.059 - 0.026),
          0.012 + 0.011 * t + 0.004 * sin(t * PI) - 0.004 * t ** 9,
          -0.009 + 0.003 * t + 0.011 * t ** 3,
        )
      })
      b.pipe(
        brow,
        brow.map((_, i) => 0.00058 + 0.0037 * (1 - (i / 18) ** 3) * (0.62 + 0.52 * sin(i * 0.225))),
        0x241a19,
        HAIR,
      )
      for (let i = 0; i < 17; i++) {
        let p = brow[i],
          q = brow[i + 1]
        b.pipe(
          [p.clone().add(V(0, -0.0023, -0.0013)), q.clone().add(V(0, 0.0039 - (0.002 * i) / 16, -0.0016))],
          [0.00089, 0.00021],
          0x241919,
          HAIR,
          5,
        )
      }
      eye.end = b.p.length
    })
  }
  const hem = []
  const mask = [
    [-0.128, 0.083, 0.086],
    [-0.1, 0.081, 0.099],
    [-0.077, 0.085, 0.11],
    [-0.064, 0.088, 0.107],
    [-0.048, 0.095, 0.113],
    [-0.03, 0.099, 0.113],
    [-0.009, 0.1, 0.112],
  ]
  body(
    b,
    mask,
    (i, j) => tint(fold, [0.7, 0.88, 1, 0.61, 0.92, 0.78, 1][j]),
    CLOTH,
    0.797,
    60,
    (p, a, j) => {
      let t = clamp(-cos(a)),
        k = Math.exp(-((p.x / 0.026) ** 2))
      p.z += -0.021 * k * t * clamp((j - 2) / 2) + 0.0023 * cos(4 * a + j * 0.9)
      p.y += t * (0.017 * k - 0.013 * abs(sin(a * 2.49))) * clamp((j - 1) / 5)
      if (j === mask.length - 1) hem.push(p.clone())
    },
  )
  b.pipe(hem.slice(13, 48), 0.002, 0x111823, CLOTH, 6)
  b.pipe(
    hem.slice(17, 44).map((p) => p.clone().add(V(0, -0.003, -0.00089))),
    0.00073,
    0x344256,
    CLOTH,
    5,
  )
  band(b, 0.073, 0.105, 0.118, 0.074, ink, CLOTH, 0.78)
  if (student) return hair(b, rand)
  // Curved headband plate with rivets and a chased spiral.
  let shield = array(7, (j) =>
    array(23, (i) => {
      let t = i / 11 - 1,
        v = j / 3 - 1
      return V(0.084 * t, 0.072 + v * (0.029 - 0.004 * pow(t, 14)), -0.125 + 0.034 * t * t + 0.004 * v * v)
    }),
  )
  b.skin(shield, silver, METAL, true, false)
  for (let row of [shield[0], shield.at(-1)]) b.pipe(row, 0.0023, steel, METAL)
  for (let j of [0, 22])
    b.pipe(
      shield.map((row) => row[j]),
      0.0023,
      steel,
      METAL,
    )
  for (let s of [-1, 1])
    for (let t of [-1, 0, 1]) stud(b, 0.066 * s, 0.072 + 0.017 * t, -0.1056 + t * t * 0.001, 0.0039, steel)
  let curl = array(42, (i) => {
    let a = (i / 41) * 10,
      k = 0.017 * (1 - i / 49)
    return V(sin(a) * k, 0.072 + cos(a) * k, -0.126)
  })
  b.pipe(curl, 0.00195, ink, LEATHER, 7)
  arc(
    b,
    [
      [0, 0.089, -0.125],
      [-0.008, 0.09, -0.1248],
      [-0.02, 0.087, -0.122],
      [-0.027, 0.073, -0.121],
      [-0.013, 0.071, -0.124],
    ],
    0.0016,
    ink,
    LEATHER,
  )
  arc(
    b,
    [
      [0.012, 0.063, -0.124],
      [0.019, 0.063, -0.123],
      [0.026, 0.054, -0.121],
    ],
    [0.002, 0.0016, 0.0001],
    ink,
    LEATHER,
  )
  hair(b, rand)
}
// Animate only the two small spans of the head buffer representing the eyes.
// The lash line rolls onto the cheek. The folds above and below stay attached.
function expression(head, zones) {
  const attr = head.geometry.attributes.position
  const rest = attr.array.slice(0, zones[1].end)
  let gaze = 0
  return (t, dt, force) => {
    const cycle = t + 0.31 * sin(0.47 * t)
    const blink = clamp(1 - Math.abs((cycle % 4.36) - 3.11) / 0.099)
    const shut = Math.max(blink * blink * (3 - 2 * blink), force * 0.29)
    const shift = 0.0021 * Math.tanh(5 * sin(1.69 * t)) * (1 - force)
    gaze += (shift - gaze) * (1 - Math.exp(-dt * 17))
    for (let eye of zones) {
      const { s, start, lids, iris, brow, end } = eye
      const A = attr.array
      for (let i = start; i < brow; i += 3) {
        const x = clamp((abs(rest[i]) - 0.042) / 0.0225, -1, 1)
        const closed = 0.008 + 0.003 * x - 0.0023 * (1 - x * x)
        if (i >= iris) {
          A[i] = rest[i] + gaze
          A[i + 2] = rest[i + 2] + gaze * s * 0.26 + shut * 0.004
        }
        A[i + 1] = mix(rest[i + 1], closed, shut)
      }
      for (const lid of lids) {
        for (let i = lid.start; i < lid.end; i += 3) {
          const x = clamp((abs(rest[i]) - 0.042) / 0.0225, -1, 1)
          const row = i >= lid.edge ? 0 : Math.floor((i - lid.start) / 57) / 6
          const amount = shut * (1 - row) * (1 - x * x)
          A[i + 1] = rest[i + 1] + (lid.top === 1 ? -0.0096 : 0.003) * amount
          A[i + 2] = rest[i + 2] - 0.0023 * amount
        }
      }
      for (let i = brow; i < end; i += 3)
        A[i + 1] = rest[i + 1] + 0.0008 * sin(t * 1.973 + s * 0.2) - 0.0031 * force
      attr.addUpdateRange(start, end - start)
    }
    attr.needsUpdate = true
  }
}
function wraps(b, y, len, r0, r1, n, col = thread) {
  for (let j = 0; j < n; j++) {
    const t = j / n,
      r = mix(r0, r1, t),
      a = 2.31 * j,
      dy = y + t * len
    body(
      b,
      [
        [dy, r * 0.952],
        [dy + 0.004, r],
        [dy + len / n + 0.008, r + 0.0013],
        [dy + len / n + 0.011, r * 0.98],
      ],
      (k, i) => tint(col, [0.56, 0.87, 1, 0.65][i] * (0.88 + 0.113 * cos(j * 2.35))),
      CLOTH,
      0.952,
      24,
      (p, t) => (p.y += 0.014 * sin(a + t) + 0.0018 * sin(7 * t + j)),
    )
  }
}
function sleeve(b, s, outfit) {
  const fitted = outfit && outfit.grade !== 2
  body(
    b,
    [
      [-0.347, 0.045, 0.054],
      [-0.321, 0.063, 0.071],
      [-0.29, 0.078, 0.073],
      [-0.263, 0.068, 0.071],
      [-0.248, 0.079, 0.084],
      [-0.225, 0.074, 0.082],
      [-0.21, 0.085, 0.09],
      [-0.168, 0.08, 0.096],
      [-0.09, 0.084, 0.085],
      [-0.047, 0.087, 0.095],
      [0.005, 0.079, 0.094],
      [0.061, 0.064, 0.071],
      [0.075, 0.023, 0.024],
    ],
    (k, j) => tint(navy, [0.53, 0.61, 1.08, 0.74, 0.96, 0.78, 1, 0.94, 1, 0.72, 0.92, 0.78, 0.71][j]),
    CLOTH,
    0.93,
    32,
    (p, a, j) => {
      p.y += 0.013 * cos(a * 3 + j * 1.1)
      p.z += 0.004 * cos(a * 8 + j * 0.9)
      // The short outer sleeve supplies its own shoulder cap.
      if (fitted && j >= 8) {
        p.y = Math.min(p.y, 0)
        p.x *= 0.9
        p.z *= 0.9
      }
    },
  )
  if (fitted) return outfit.sleeve(b, s)
  // Layered deltoid armour plus a leather strap over the end of the sleeve.
  body(
    b,
    [
      [-0.117, 0.085, 0.09],
      [-0.093, 0.096, 0.111],
      [-0.026, 0.104, 0.107],
      [0.032, 0.096, 0.103],
      [0.073, 0.068, 0.078],
      [0.084, 0.033, 0.044],
    ],
    (k, j) => tint(olive, [0.39, 0.68, 0.91, 1, 0.89, 0.77][j]),
    CLOTH,
    0.82,
    32,
    (p, a, j) => {
      p.y -= 0.041 * sin(a) * s * clamp((4 - j) / 4)
      p.z += 0.0048 * cos(6 * a - 0.72 * j)
      p.x += 0.0031 * sin(4 * a + 1.23 * j)
    },
  )
  for (let j = 0; j < 2; j++) {
    b.place(0.002 * s, -0.068 - 0.062 * j, 0, [0, 0, -0.183 * s], () => {
      band(
        b,
        0,
        0.102 - 0.015 * j,
        0.119 - 0.018 * j,
        j ? 0.021 : 0.014,
        j ? leather : piping,
        j ? LEATHER : CLOTH,
      )
      b.place(0.088 * s, 0, 0.029, 1.26 * s, () => stud(b, 0, 0, 0.008, 0.007, brass))
    })
  }
  b.place(0.103 * s, -0.033, 0, s * 1.5, () => {
    b.box(0, 0, 0, 0.097, 0.083, 0.012, piping, 0.005, CLOTH)
    b.box(0, 0, 0.007, 0.084, 0.071, 0.009, fold, 0.004, CLOTH)
    for (let j = 0; j < 3; j++) {
      let x = -0.024 + j * 0.022
      arc(
        b,
        [
          [x - 0.008, -0.019, 0.013],
          [x + 0.009, 0.006, 0.013],
          [x + 0.016, 0.021, 0.013],
        ],
        [0.004, 0.005, 0.001],
        j === 2 ? thread : red,
      )
    }
  })
}
function forearm(b, s) {
  body(
    b,
    [
      [-0.282, 0.037, 0.039],
      [-0.236, 0.042, 0.044],
      [-0.184, 0.047, 0.051],
      [-0.116, 0.061, 0.071],
      [-0.066, 0.071, 0.075],
      [-0.019, 0.062, 0.067],
      [0.023, 0.057, 0.061],
      [0.046, 0.029, 0.03],
    ],
    fold,
  )
  wraps(b, -0.163, 0.111, 0.068, 0.084, 7)
  for (let y of [-0.233, -0.176, -0.081])
    band(b, y, y > -0.12 ? 0.08 : 0.059, y > -0.12 ? 0.082 : 0.059, 0.022, leather, LEATHER)
  b.place(s * 0.049, -0.174, 0, [0, s * 1.45, -s * 0.119], () => {
    b.box(0, 0, 0, 0.084, 0.156, 0.036, ink, 0.014, LEATHER)
    b.box(0, 0, 0.013, 0.067, 0.137, 0.026, steel, 0.01, METAL)
    b.box(0, 0, 0.029, 0.018, 0.121, 0.011, 0x646976, 0.004, METAL)
    for (let j of [-1, 1]) for (let k of [-1, 1]) stud(b, j * 0.024, k * 0.05, 0.025, 0.0046)
  })
  band(b, -0.266, 0.048, 0.045, 0.027, fold)
}
function glove(b, s, fingers) {
  body(
    b,
    [
      [-0.098, 0.023, 0.039],
      [-0.079, 0.034, 0.045],
      [-0.046, 0.034, 0.045],
      [-0.016, 0.031, 0.039],
      [0.021, 0.036, 0.041],
    ],
    ink,
    LEATHER,
    0.79,
    16,
  )
  b.place(s * 0.029, -0.05, 0, s * PI * 0.5, () => {
    b.box(0, 0, 0, 0.067, 0.051, 0.014, steel, 0.006, METAL)
    for (let i = 0; i < 4; i++) stud(b, -0.023 + i * 0.015, -0.02, 0.009, 0.004, 0x978050)
  })
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 0.021,
      len = i === 1 ? 0.069 : i === 3 ? 0.052 : 0.062,
      t = (i - 1) * 0.003
    let finger = [
      V(0.008 * s, -0.077, z),
      V(0.011 * s, -0.092, z),
      V(0.003 * s, -0.074 - len * 0.57, z + t),
      V(-0.015 * s, -0.077 - len * 0.86, z + t),
      V(-0.032 * s, -0.07 - len * 0.926, z + t),
    ]
    fingers[i] = { start: b.p.length, z }
    b.pipe(finger, [0.013, 0.0113, 0.0105, 0.0096, 0.0086], skin, SKIN, 10)
    b.pipe(finger.slice(0, 3), [0.014, 0.013, 0.012], navy, CLOTH, 8)
    b.ball(-0.032 * s, -0.07 - len * 0.926, z + t, 0.008, 0.008, 0.008, skin, SKIN, 8)
    fingers[i].end = b.p.length
  }
  b.pipe(
    [V(-s * 0.011, -0.033, -0.027), V(-s * 0.024, -0.065, -0.042), V(-s * 0.035, -0.086, -0.043)],
    [0.024, 0.018, 0.013],
    leather,
    LEATHER,
  )
  b.ball(-s * 0.035, -0.084, -0.044, 0.013, 0.018, 0.012, skin, SKIN, 10)
}
function thigh(b, s) {
  let rows = [
    [-0.472, 0.053, 0.058],
    [-0.435, 0.079, 0.085],
    [-0.402, 0.084, 0.097],
    [-0.379, 0.097, 0.102],
    [-0.364, 0.086, 0.091],
    [-0.339, 0.099, 0.111],
    [-0.316, 0.088, 0.103],
    [-0.283, 0.104, 0.121],
    [-0.241, 0.105, 0.123],
    [-0.19, 0.111, 0.129],
    [-0.159, 0.117, 0.137],
    [-0.132, 0.119, 0.13],
    [-0.116, 0.108, 0.125],
    [-0.094, 0.12, 0.128],
    [-0.043, 0.106, 0.11],
    [0.024, 0.089, 0.094],
  ]
  body(
    b,
    rows,
    (k, j) =>
      tint(
        navy,
        [0.58, 0.73, 0.81, 0.97, 0.61, 1, 0.79, 0.96, 1, 0.94, 0.98, 0.89, 0.71, 0.83, 0.68, 0.64][j],
      ),
    CLOTH,
    0.92,
    36,
    (p, a, j) => {
      p.y += 0.014 * sin(3 * a + j * 0.61) + 0.004 * sin(6 * a - j)
      let r = 0.004 * cos(9 * a + 1.62 * j) + 0.0023 * cos(4 * a + j * 0.36)
      p.x += r * sin(a)
      p.z += r * cos(a)
    },
  )
  for (let sign of [-1, 1]) {
    let points = rows.slice(2, 14).map(([y, r, d]) => V(s * r * 0.922, y, d * 0.437 + sign * 0.003))
    b.pipe(points, 0.0026, sign < 0 ? fold : seam, CLOTH, 6)
  }
  if (s > 0) {
    b.place(0, 0, 0, 0, () => wraps(b, -0.293, 0.116, 0.119, 0.13, 7), [0.945, 1, 1.085])
    b.place(0.12, -0.228, 0.008, 1.2, () => {
      pouch(b, 0.133, 0.206, 0.067, leather, hide)
      b.box(0, -0.048, 0.038, 0.057, 0.088, 0.014, fold, 0.005, LEATHER)
      for (let j = 0; j < 3; j++) b.box(0, -0.072 + 0.019 * j, 0.048, 0.048, 0.006, 0.003, 0x756251, 0, METAL)
    })
  } else {
    b.place(0, -0.146, 0, [0.152, 0, 0], () => band(b, 0, 0.122, 0.14, 0.044, leather, LEATHER))
    b.place(-0.1, -0.143, 0.061, -1.02, () => {
      b.box(0, 0, 0, 0.063, 0.048, 0.022, brass, 0.009, METAL)
      b.box(0, 0, 0.013, 0.05, 0.029, 0.009, ink, 0.003, LEATHER)
    })
  }
}
function calf(b, s) {
  body(
    b,
    [
      [-0.428, 0.046, 0.048],
      [-0.373, 0.05, 0.057],
      [-0.32, 0.052, 0.059],
      [-0.235, 0.066, 0.071],
      [-0.18, 0.076, 0.083, 0, 0.009],
      [-0.14, 0.083, 0.093],
      [-0.123, 0.096, 0.103],
      [-0.104, 0.082, 0.092],
      [-0.079, 0.1, 0.102],
      [-0.051, 0.095, 0.099],
      [-0.024, 0.084, 0.091],
      [0.034, 0.082, 0.086],
      [0.058, 0.061, 0.068],
    ],
    (k, j) => tint(navy, [0.61, 0.62, 0.66, 0.85, 0.74, 0.77, 1.07, 0.69, 0.97, 0.91, 0.77, 0.71, 0.6][j]),
    CLOTH,
    0.936,
    28,
    (p, a, j) => {
      if (j > 4) p.y += 0.011 * sin(2 * a - j * 1.318)
    },
  )
  wraps(b, -0.259, 0.127, 0.089, 0.104, 6, 0xc0ad8e)
  body(
    b,
    [
      [-0.387, 0.052, 0.065],
      [-0.359, 0.056, 0.069],
      [-0.292, 0.063, 0.073],
      [-0.212, 0.077, 0.085],
      [-0.186, 0.084, 0.089],
    ],
    ink,
    LEATHER,
    0.834,
  )
  for (let i = 0; i < 3; i++) {
    let r = 0.057 + i * 0.011
    band(b, -0.357 + i * 0.071, r + 0.004, r + 0.014, 0.021, i === 1 ? hide : leather, LEATHER)
    b.place((r + 0.003) * s, -0.357 + i * 0.071, 0.011, s * 1.408, () => {
      b.box(0, 0, 0, 0.039, 0.034, 0.012, steel, 0.004, METAL)
      stud(b, 0, 0, 0.007, 0.005)
    })
  }
  for (let side of [-1, 1]) {
    arc(
      b,
      [
        [0.029 * side, -0.403, 0.044],
        [0.033 * side, -0.331, 0.059],
        [0.039 * side, -0.184, 0.08],
      ],
      0.0036,
      0x58423a,
      LEATHER,
    )
  }
  // Lacquered kneecap.
  b.place(0, -0.023, -0.082, [0.13, 0, 0], () => {
    b.ball(0, 0, 0, 0.071, 0.091, 0.032, leather, LEATHER, 16)
    b.ball(0, 0, -0.009, 0.061, 0.081, 0.031, 0x353a47, LEATHER, 16)
    for (let j = 0; j < 3; j++)
      b.box(0, -0.043 + j * 0.027, -0.035, 0.089, 0.006, 0.009, 0x656361, 0.002, METAL)
  })
}
function sandal(b, s) {
  let rows = [
    [-0.102, 0.064, 0.133, 0, -0.058],
    [-0.094, 0.069, 0.14, 0, -0.061],
    [-0.079, 0.068, 0.142, 0, -0.062],
    [-0.073, 0.063, 0.139, 0, -0.062],
  ]
  body(b, rows, 0x1e1b21, LEATHER, 0.683)
  body(
    b,
    [
      [-0.078, 0.06, 0.113, 0, -0.037],
      [-0.059, 0.063, 0.118, 0, -0.043],
      [-0.031, 0.057, 0.104, 0, -0.033],
      [0.009, 0.055, 0.076, 0, -0.012],
      [0.035, 0.053, 0.067],
      [0.063, 0.055, 0.068],
    ],
    fold,
    LEATHER,
    0.813,
  )
  for (let i = 0; i < 5; i++) {
    let x = (i - 2) * 0.024 * s
    b.ball(x, -0.063, -0.176 + 0.004 * i, 0.0138 - i * 0.00066, 0.016, 0.026, skin, SKIN, 10)
  }
  b.place(0, -0.051, -0.131, [0.199, 0, 0], () => {
    b.box(0, 0, 0, 0.129, 0.054, 0.061, ink, 0.009, LEATHER)
    stitch(b, V(-0.052, 0.026, -0.009), V(0.052, 0.026, -0.009), 10, 0x917463, 0.001)
  })
  for (let i = 0; i < 8; i++) b.box(0, -0.102, 0.054 - 0.031 * i, 0.103, 0.005, 0.013, ink, 0.001, LEATHER)
  band(b, 0.014, 0.059, 0.074, 0.021, hide, LEATHER)
  b.place(0, -0.024, 0.059, 0, () => pouch(b, 0.072, 0.062, 0.019, ink, fold, false))
}
function ribbons(parent, mat, outfit) {
  const strips = [],
    cols = 12,
    count = 56
  for (let j = 0; j < 2; j++) {
    const b = new Batch()
    const color = outfit ? tint(outfit.accent, j ? 0.78 : 1) : j ? 0xa51212 : 0xd32317
    b.skin(
      array(count, (i) => array(cols, (k) => V(-0.12 - i * 0.034, (k - 5) * 0.02, 0.13))),
      (k, i) => {
        let edge = k === 0 || k === cols - 1,
          trim = i === count - 4 || i === count - 7
        return tint(
          trim ? 0xb67942 : color,
          edge ? 0.59 : 0.84 + 0.173 * sin(k * 1.14 + i * 0.2),
        )
      },
      CLOTH,
      true,
      false,
    )
    let mesh = b.mesh(parent, mat)
    mesh.frustumCulled = false
    strips.push(mesh.geometry)
  }
  return (t, speed, lean = 0, bank = 0, twist = 0) => {
    strips.forEach((g, j) => {
      const p = g.attributes.position
      for (let i = 0; i < count; i++) {
        let f = (i / (count - 1)) * (outfit?.length ?? 1),
          q = f * 7.8 - t * 3.94 + j * 0.7,
          s = sin(q),
          w = j ? 0.077 : 0.133
        let x = -0.087 - f * (j ? 0.941 : 1.174) * (1 - speed * 0.68)
        let y = 0.603 + f * (-0.216 - j * 0.174 + 0.127 * s + 0.044 * sin(2 * q + t) - speed * 0.17)
        let z = 0.129 + f * (0.36 + 0.116 * cos(q) + 0.069 * sin(q * 0.67) + speed * 0.716)
        // Reduce torso oscillations at the free ends. The greater the turn,
        // the farther the cloth hangs toward the outside of the bend.
        const yaw = f * (bank * 0.63 - twist * 0.73)
        const dx = x + 0.087,
          dz = z - 0.129
        x = -0.087 + dx * cos(yaw) + dz * sin(yaw)
        z = 0.129 - dx * sin(yaw) + dz * cos(yaw)
        let y0 = y - 0.591,
          z0 = z - 0.129
        y = 0.591 + y0 * cos(lean) - z0 * sin(lean)
        z = 0.129 + y0 * sin(lean) + z0 * cos(lean)
        for (let k = 0; k < cols; k++) {
          let u = k / (cols - 1) - 0.5
          let offset = w * u * (0.87 + 0.13 * sin(f * PI))
          let curl = sin(7.5 * u + q) * 0.009 * cos(f * 6 + q)
          let notch = i === count - 1 ? 0.109 * (0.5 - abs(u)) : 0
          p.setXYZ(
            i * cols + k,
            x + u * f * 0.081 + notch,
            y + offset * cos(s * 0.81) + curl,
            z + offset * sin(s * 0.98) + curl,
          )
        }
      }
      p.needsUpdate = true
      g.computeVertexNormals()
    })
  }
}
export function rig(parent, mat, style = false, outfit = null) {
  const teen = typeof style === 'string',
    armor = style === 'armor',
    kid = style === true
  const b = new Batch(),
    root = group(parent),
    waist = group(root, 0, 0.94, 0),
    chest = group(waist),
    skull = group(chest, 0, 0.722, 0),
    tail = group(skull, 0, 0.135, 0.118)
  let seed = 71113
  const rand = (min = 0, max = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return mix(min, max, seed / 4294967296)
  }
  let look, scarf
  const limbs = []
  if (teen) {
    teenHip(b, armor)
    b.mesh(waist, mat)
    teenJacket(b, armor)
    shapeLayers(b, 0, 'jacket')
    b.mesh(chest, mat)
    look = teenFace(skull, mat)
    scarf = ties(skull, mat, true)
  } else if (kid) {
    kidHip(b)
    b.mesh(waist, mat)
    kidJacket(b)
    shapeLayers(b, 0, 'jacket')
    b.mesh(chest, mat)
    look = youngFace(skull, mat)
    scarf = ties(skull, mat)
  } else {
    belt(b)
    b.mesh(waist, mat).scale.set(0.885, 1, 0.938)
    chestpiece(b, outfit)
    shapeLayers(b, 0, 'jacket')
    b.mesh(chest, mat).scale.set(0.871, 1, 0.944)
    const zones = []
    head(b, rand, zones, outfit?.grade === 0)
    look = expression(b.mesh(skull, mat), zones)
    ponytail(b, rand)
    b.mesh(tail, mat)
    if (outfit) {
      skull.scale.setScalar(1 + (1 - outfit.scale) * 0.65)
      tail.scale.setScalar(1 - (1 - outfit.scale) * 2.6)
    }
    scarf = outfit?.mantle ? outfit.mantle(chest, mat) : ribbons(chest, mat, outfit)
  }
  for (let s of [-1, 1]) {
    const arm = group(chest, s * 0.195, 0.451, 0),
      hand = group(arm, 0, -0.304, 0),
      wrist = group(hand, 0, -0.267, 0)
    const fingers = []
    let grip
    if (teen) {
      teenArm(b, s, armor)
      b.mesh(arm, mat)
      teenSleeve(b, s, armor)
      b.mesh(hand, mat)
      if (armor && s === 1) {
        teenGrip(b, s)
        grip = b.mesh(wrist, mat)
      }
      teenHand(b, s, fingers, armor)
    } else if (kid) {
      kidArm(b, s)
      b.mesh(arm, mat)
      kidSleeve(b, s)
      b.mesh(hand, mat)
      kidHand(b, s, fingers)
    } else {
      sleeve(b, s, outfit)
      b.mesh(arm, mat).scale.set(0.826, 1, 0.871)
      forearm(b, s)
      b.mesh(hand, mat).scale.set(0.892, 1, 0.924)
      glove(b, s, fingers)
    }
    const palm = b.mesh(wrist, mat)
    const { position: glovePos, normal: gloveNormal } = palm.geometry.attributes
    const base = glovePos.array.slice()
    const baseNormal = gloveNormal.array.slice()
    let lastGrip = -1,
      lastFist = 0, lastPalm = 0
    function seal(amount, fist = 0, palmWeight = 0) {
      if (Math.abs(amount - lastGrip) < 0.002 && Math.abs(fist - lastFist) < 0.002 && Math.abs(lastPalm - palmWeight) < .002) return
      lastGrip = amount
      lastFist = fist
      lastPalm = palmWeight
      for (let k = 0; k < fingers.length; k++) {
        const { start, end, target, normalTarget } = fingers[k]
        if (target) {
          for (let j = start; j < end; j++) {
            const i = j - start
            const closed = fingers[k].fistTarget || target
            const folded = fingers[k].fistNormal || normalTarget
            glovePos.array[j] = mix(mix(base[j], target[i], amount), closed[i], fist)
            gloveNormal.array[j] = mix(mix(baseNormal[j], normalTarget[i], amount), folded[i], fist)
            if (palmWeight && fingers[k].palmTarget) {
              glovePos.array[j] = mix(glovePos.array[j],fingers[k].palmTarget[i],palmWeight)
              gloveNormal.array[j] = mix(gloveNormal.array[j],fingers[k].palmNormal[i],palmWeight)
            }
          }
          gloveNormal.addUpdateRange(start, end - start)
          gloveNormal.needsUpdate = true
          glovePos.addUpdateRange(start, end - start)
          continue
        }
        const stretch = k < 2
        for (let i = start; i < end; i += 3) {
          const t = clamp((-base[i + 1] - 0.078) / 0.058)
          glovePos.array[i] = base[i] + s * t * (amount * (stretch ? 0.042 * t : -0.007) - fist * 0.016)
          glovePos.array[i + 1] = base[i + 1] + t * (amount * (stretch ? -0.017 : 0.029) + fist * 0.031)
        }
        glovePos.addUpdateRange(start, end - start)
      }
      glovePos.needsUpdate = true
    }
    let leg = group(waist, s * 0.095, -0.012, 0),
      shin = group(leg, 0, -0.426, 0),
      foot = group(shin, 0, -0.401, 0)
    if (teen) {
      teenThigh(b, s, armor)
      b.mesh(leg, mat)
      teenCalf(b, s, armor)
      b.mesh(shin, mat)
      teenSandal(b, s, armor)
    } else if (kid) {
      kidThigh(b, s)
      b.mesh(leg, mat)
      kidCalf(b, s)
      b.mesh(shin, mat)
      kidSandal(b, s)
    } else {
      thigh(b, s)
      b.mesh(leg, mat).scale.set(0.917, 1, 0.957)
      calf(b, s)
      b.mesh(shin, mat).scale.set(0.904, 1, 0.937)
      sandal(b, s)
    }
    b.mesh(foot, mat)
    limbs.push({ arm, hand, wrist, leg, shin, foot, s, seal, grip, palm })
  }
  return { root, waist, chest, skull, tail, limbs, scarf, look }
}
