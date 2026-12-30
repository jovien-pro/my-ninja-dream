import { beastExpression } from './beastExpression.js'
import { bristles, stipple } from './bijuSculpt.js'
import { summonBody } from './summonSculpt.js'
import { Coat, mm, curve, oval } from './beastSculpt.js'
import { summons } from './summonForms.js'
import { sickleGrip } from './sickleGrip.js'
import { DynamicDrawUsage } from 'three'
import { V, group, tint, sin, cos, TAU, PI, array, clamp, METAL, GOLD, CLOTH } from './geo.js'

// World-space eye height, ground clearance, approach and forward eye offset.
// The nine tails rise clear of the ground outside Kurama's collision disc.
export const beastSize = {
  akamaru: { eye: 1.13, radius: 0.77, distance: 2.2, z: -0.5 },
  pakkun: { eye: 0.43, radius: 0.38, distance: 1.35, z: -0.25 },
  tonton: { eye: 0.45, radius: 0.39, distance: 1.35, z: -0.25 },
  kamatari: { eye: 1.02, radius: 0.57, distance: 1.98, z: -0.12 },
  kurama: { eye: 1.84, radius: 1.67, distance: 4.35, z: -1.28 },
  ...summons,
}
const ink = 0x160f1a,
  ivory = 0xfff4dd,
  hide = 23,
  skin = 22,
  sides = [-1, 1]
function paw(b, x, z, h, col, claw = ink) {
  b.place(
    x,
    0,
    z,
    0,
    () => {
      b.ball(0, 43, -9, 50, 42, 67, col, 0, 16)
      for (let i = -1; i <= 1; i++) {
        const dz = Math.abs(i) * 10
        b.ball(i * 31, 27, -54 + dz, 21, 26, 38, col)
        b.line(
          [
            [i * 31, 32, -81 + dz],
            [i * 32, 26, -90 + dz],
            [i * 33, 18, -98 + dz],
          ],
          [7, 6, 0.45],
          claw,
          hide,
        )
      }
    },
    h,
  )
}

function nose(b, x, y, z, scale, color = 0x291e22) {
  b.place(
    x,
    y,
    z,
    0,
    () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-19, 4, 4],
          [-14, 15, 12],
          [-4, 27, 17],
          [5, 30, 18],
          [12, 24, 16],
          [15, 11, 9],
        ],
        color,
        hide,
        20,
      )
      for (const s of sides) {
        b.ball(15 * s, -1, -15, 6, 4, 2, ink)
        b.line(
          [
            [7 * s, -4, -17],
            [11 * s, 2, -17],
            [17 * s, 4, -15],
            [22 * s, 2, -12],
          ],
          [0.15, 1.2, 1.3, 0.25],
          0x725952,
          hide,
          6,
          2,
        )
      }
      b.line(
        [
          [0, -1, -18],
          [0, -9, -15],
          [0, -17, -8],
        ],
        [0.4, 1.2, 0.25],
        ink,
      )
      b.ball(2, 8, -17, 9, 2, 1.3, 0x927c79)
      b.ball(14, 7, -15, 1.8, 1.5, 1.5, 0xebd2bb)
    },
    scale,
  )
}

// Stabilise the gaze as the chest turns. In a charge the neck first
// draws back, then the muzzle leads, independently of the spine.
function balanceHead(head, m, weight) {
  head.rotation.x +=
    -0.68 * m.pitch + weight * (0.049 * m.bounce - 0.088 * m.compression + 0.135 * m.windup - 0.19 * m.bite)
  head.rotation.x += m.form.neck
  head.rotation.y += -0.49 * m.twist + 0.21 * m.bank + m.form.track
  head.rotation.z -= 0.71 * m.lean
}

function akamaru(root, mat) {
  const cream = 0xffebdf,
    white = 0xfff5ec,
    ear = 0x543b39
  const body = mm(root),
    coat = new Coat(body, mat),
    legs = new Coat(root, mat)
  coat.back(
    [
      [-542, 799, 48, 108],
      [-493, 800, 154, 199],
      [-378, 824, 225, 279],
      [-215, 819, 232, 272],
      [-74, 805, 202, 229],
      [88, 813, 169, 186],
      [234, 811, 188, 198],
      [351, 800, 213, 209],
      [454, 788, 180, 167],
      [520, 782, 102, 105],
      [545, 790, 23, 55],
    ],
    cream,
  )
  coat.line(
    [
      [0, 744, -315],
      [0, 883, -384],
      [0, 1003, -405],
      [0, 1124, -465],
    ],
    [193, 222, 193, 157],
    cream,
    0,
    24,
    3,
  )
  coat.ball(0, 861, -460, 202, 267, 166, white, 0, 24)
  for (const s of sides) {
    const x = s * 146
    legs.lathe(
      x,
      0,
      -336,
      [
        [42, 42, 51, 0, -15],
        [112, 49, 53],
        [166, 57, 63],
        [232, 53, 64],
        [425, 61, 73, 0, 22],
        [553, 84, 86, 0, 58],
        [634, 94, 115, 0, 48],
        [762, 107, 135, 0, 6],
        [870, 99, 124, -s * 24, -8],
        [951, 55, 72, -s * 38],
      ],
      cream,
      0,
      18,
    )
    paw(legs, x, -358, 1.28, cream, 0x705459)
    legs.lathe(
      x,
      0,
      337,
      [
        [42, 38, 53, 0, -29],
        [139, 47, 51],
        [248, 46, 54, 0, 61],
        [312, 55, 59, 0, 86],
        [391, 59, 80, 0, 45],
        [520, 89, 125, 0, -37],
        [593, 101, 142, 0, -48],
        [740, 109, 160, -s * 9, -3],
        [843, 103, 135, -s * 28, 2],
        [933, 53, 90, -s * 48],
      ],
      cream,
      0,
      20,
    )
    paw(legs, x, 291, 1.21, cream, 0x705459)
    for (let i = 0; i < 6; i++) {
      const x = 14 + i * 28,
        y = 782 + i * 19 + 18 * sin(i * 9 + s),
        z = -628 + 0.0024 * x * x
      coat.lock(
        [s * x * 0.7, y + 93, z + 47],
        [s * (x + 7 * sin(i)), y + 15, z + 14],
        [s * (x * 1.1 + 6 + 17 * sin(i * 5 + s)), y - 92 + 23 * sin(i * 4), z + 23 + 13 * cos(i * 2)],
        33 + 7 * sin(i * 8 + s),
        i % 2 ? white : cream,
      )
    }
    for (let i = 0; i < 8; i++) {
      const u = i / 8,
        y = 700 + u * 204 + cos(17 * i) * 16,
        z = -599 + u * 104
      coat.lock(
        [s * u * 156, y + 49, z + 52],
        [s * (u * 185 + 8), y, z + 6],
        [s * (u * 230 + 13), y - 84 - sin(i * 2) * 22, z - 9],
        33 + 6 * cos(i * 4),
        i % 3 ? white : cream,
      )
    }
  }
  legs.finish().name = 'paws'
  coat.finish()
  const tail = mm(body, 0, 879, 426),
    plume = new Coat(tail, mat)
  plume.line(
    [
      [0, 0, 0],
      [0, 19, 129],
      [0, 84, 282],
      [0, 242, 371],
      [0, 391, 321],
      [0, 437, 219],
      [0, 407, 162],
    ],
    [41, 55, 85, 91, 64, 33, 0.6],
    cream,
    0,
    18,
    4,
  )
  for (const s of sides)
    for (let i = 0; i < 7; i++) {
      const a = -0.8 + i * 0.48
      const p = (u, r, x) => [s * x, 236 + sin(u) * r, 211 + cos(u) * r]
      plume.lock(p(a - 0.42, 177, 22), p(a - 0.12, 215, 44), p(a + 0.34, 266 - i * 4, 51), 23, white)
    }
  plume.finish()
  const head = mm(body, 0, 1118, -479),
    face = new Coat(head, mat)
  // Split the fringe into soft layers instead of a single sawtooth crest.
  for (const s of sides) {
    for (let i = 0; i < 14; i++) {
      const x = s * (4 + i * 12),
        h = 184 - 0.0031 * x * x
      face.lock(
        [x * 0.76, h - 53, -29],
        [x, h + 7, -45],
        [x * 1.14 - 37, h + 65 + 23 * sin(i * 2.39 + s), -24 + 27 * sin(i)],
        21 + 7 * cos(i),
        tint(white, 0.98 + 0.02 * sin(i * 1.23)),
        21,
      )
    }
    for (let i = 0; i < 10; i++) {
      const y = 95 - i * 23,
        x = s * (159 - 0.0016 * y * y)
      face.lock(
        [x * 0.78, y, -42],
        [x, y - 14, -94],
        [x * 1.16, y - 56 + 12 * sin(i), -105],
        19 + 4 * cos(i),
        cream,
        22,
      )
    }
  }
  face.ball(0, 0, 0, 202, 208, 194, white, 0, 40)
  face.back(
    [
      [-317, -45, 39, 28],
      [-303, -41, 86, 50],
      [-264, -36, 131, 69],
      [-204, -30, 154, 73],
      [-157, -34, 165, 76],
      [-89, -46, 172, 78],
      [-28, -55, 142, 94],
    ],
    white,
  )
  nose(face, 0, 0, -311, 1.45)
  for (const s of sides) {
    // Little canines show between the curled lip and an articulated jaw.
    face.line(
      [
        [s * 87, -91, -288],
        [s * 91, -108, -284],
        [s * 86, -126, -286],
      ],
      [10, 8, 1],
      ivory,
      22,
      10,
      3,
    )
    face.line(
      [
        [s * 108, -83, -246],
        [s * 114, -93, -232],
        [s * 111, -103, -222],
      ],
      [7, 5, 0.5],
      ivory,
      22,
      9,
      3,
    )
  }
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      const y = -33 - i * 11,
        x = 68 + i * 9,
        z = -312 + i * 6
      face.ball(x * s, y, z, 2.1, 1.55, 1.65, 0xaf9382)
      face.line(
        [
          [(x - 7) * s, y, z + 6],
          [(x + 14) * s, y + 1, z - 2],
          [(140 + 8 * i) * s, y + 7 - i * 6, z + 9],
          [(155 + 13 * sin(i * 4 + s)) * s, y + 12 - i * 11, z + 21],
        ],
        [0.9, 1.12, 0.84, 0.12],
        0xb69b87,
        0,
        5,
        2,
      )
    }
    for (let i = 0; i < 5; i++) {
      const x = 131 + 20 * sin(i * 0.6),
        y = 29 - i * 23
      face.lock(
        [s * (x - 13), y + 37, -86],
        [s * x, y, -112],
        [s * (x + 37), y - 43 + 8 * cos(i), -92],
        18,
        cream,
      )
    }
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 51,
      h = 171 - i * i * 6
    face.lock(
      [x * 0.74, h - 69, -40],
      [x, h + 7, 18],
      [x * 1.35 + 33, h + 103 + sin(11 * i) * 24, 99 + cos(i) * 60],
      55,
      white,
    )
    face.lock([x * 0.76, h - 76, 48], [x, h - 12, 112], [x * 1.34, h + 25 + sin(7 * i) * 27, 215], 49, cream)
  }
  const flap = [],
    dome = oval(202, 208, 194)
  for (const s of sides) {
    const mirror = (p) => p.map(([x, y]) => [s * x, y])
    face.trace(
      dome,
      mirror([
        [53, 49],
        [72, 64],
        [97, 65],
        [118, 56],
        [133, 43],
      ]),
      5,
      ink,
      2,
    )
    face.trace(
      dome,
      mirror([
        [72, 100],
        [92, 107],
        [104, 104],
      ]),
      2.6,
      ear,
    )
    face.line(
      [
        [s * 5, 12, -308],
        [s * 24, 16, -299],
        [s * 44, 16, -285],
      ],
      [2.5, 3, 0.4],
      ear,
    )
    face.line(
      [
        [0, -75, -319],
        [s * 60, -95, -308],
        [s * 104, -95, -264],
        [s * 149, -78, -218],
        [s * 166, -49, -154],
        [s * 166, -32, -132],
      ],
      [5, 9, 8, 7, 5, 0.8],
      0x512d31,
      0,
      9,
      3,
    )
    const anchor = mm(head, s * 158, 101, 6),
      b = new Coat(anchor, mat)
    for (let i = 0; i < 9; i++) {
      const y = -52 - i * 38
      b.lock(
        [s * (49 + 15 * sin(i * 0.31)), y, -33],
        [s * (72 + 15 * sin(i * 0.31)), y - 29, -76],
        [s * (101 + 14 * sin(i * 0.37)), y - 96 + 23 * cos(i * 2.2), -46],
        17 + 3 * cos(i),
        cream,
        22,
      )
    }
    b.lathe(
      0,
      0,
      0,
      [
        [-427, 17, 26, s * 77, -30],
        [-410, 29, 53, s * 78, -27],
        [-369, 35, 64, s * 82, -22],
        [-292, 39, 73, s * 83, -15],
        [-169, 41, 78, s * 79, -7],
        [-62, 43, 82, s * 60],
        [12, 43, 63, s * 22],
        [41, 23, 35],
      ],
      cream,
      0,
      24,
    )
    b.lathe(
      0,
      0,
      0,
      [
        [-373, 12, 17, s * 104, -21],
        [-354, 16, 42, s * 108, -21],
        [-308, 18, 54, s * 110, -17],
        [-192, 19, 61, s * 108, -9],
        [-82, 20, 64, s * 92, -5],
        [-31, 18, 48, s * 78],
        [0, 12, 20, s * 60],
      ],
      ear,
      0,
      22,
    )
    b.line(
      [
        [s * 63, -46, -57],
        [s * 75, -119, -80],
        [s * 85, -193, -88],
        [s * 86, -276, -92],
        [s * 98, -346, -79],
        [s * 106, -385, -46],
      ],
      [4, 20, 23, 21, 17, 0.6],
      ear,
      22,
      10,
      3,
    )
    b.finish()
    flap.push({ anchor, s })
  }
  face.finish()
  const jaw = mm(head, 0, -70, -107),
    j = new Coat(jaw, mat)
  j.ball(0, -29, -89, 143, 45, 116, 0x542a37, 0, 24)
  j.ball(0, -63, -65, 147, 55, 131, cream, 0, 24)
  for (let i = -3; i <= 3; i++)
    j.lock(
      [i * 35, -57, -126],
      [i * 37, -82, -126],
      [i * 41, -127 + Math.abs(i) * 9, -107 + cos(i) * 19],
      22,
      cream,
    )
  j.finish()
  const tongue = mm(jaw, 0, -26, -161),
    t = new Coat(tongue, mat)
  t.back(
    [
      [-110, -41, 11, 7],
      [-97, -34, 39, 13],
      [-81, -17, 50, 17],
      [-52, -3, 54, 18],
      [-13, 0, 61, 17],
      [24, -9, 47, 12],
    ],
    0xf17887,
    skin,
  )
  t.line(
    [
      [0, 16, -14],
      [0, 13, -55],
      [0, 2, -77],
      [0, -18, -96],
    ],
    [0.4, 2, 1.5, 0.4],
    0xa5485b,
  )
  t.finish()
  return (time, a, v, g, blink, motion, response) => {
    const breath = sin(time * 2.7),
      pant = sin(time * 7.7)
    body.scale.y = 1 + 0.006 * breath
    head.rotation.set(
      0.105 + 0.044 * breath + (response ? 0.152 : 0.21) * a + 0.02 * pant + (response?.pitch || 0),
      g,
      0.085 * sin(time * 1.45) + (response ? 0.034 * a + response.roll : 0.107 * a),
      'YXZ',
    )
    jaw.rotation.x = -0.088 - 0.048 * pant - 0.14 * v
    tongue.rotation.x = 0.14 * pant - 0.1
    tail.rotation.set(0.07 * breath, 0.57 * sin(time * 4.15) + 0.15 * pant, 0.21 * sin(time * 4.15 - 0.72))
    for (const { anchor, s } of flap)
      anchor.rotation.set(0.12 * sin(time * 2 + s), s * 0.36, s * (0.064 + 0.025 * pant + 0.11 * a + (response?.gesture || 0) * (s < 0 ? 0.078 : 0.034)))
    if (motion) {
      const m = motion
      balanceHead(head, m, 1)
      jaw.rotation.x -= 0.105 * m.walk + 0.381 * m.attack.open - 0.147 * m.bite
      tail.rotation.x += m.form.flick - 0.189 * m.windup
      tail.rotation.y += 0.331 * m.sweep
      head.rotation.z += 0.218 * m.sweep
      tongue.rotation.x += 0.13 * m.bounce - 0.18 * m.air
      tail.rotation.x += 0.33 * m.walk + 0.12 * m.beat + 0.28 * m.tuck
      tail.rotation.y += -0.46 * m.bank + 0.1 * m.roll
      for (const { anchor, s } of flap) {
        anchor.rotation.x -= 0.53 * m.walk + 0.28 * m.air + 0.17 * m.bounce
        anchor.rotation.z +=
          s * (0.067 * m.roll + 0.131 * m.compression + 0.24 * m.attack.open + 0.157 * m.tuck)
      }
    }
  }
}

// A lightly domed patch with a clipped upper edge so a lowered eyelid
// cuts across the iris. The rim follows the curvature of the skull.
function patch(b, surface, x, y, w, h, tilt, cap, c, z, m = 0) {
  const rows = array(7, (j) =>
    array(28, (i) => {
      const a = (TAU * i) / 28,
        r = 0.002 + (0.998 * j) / 6
      const u = w * r * cos(a),
        v = h * Math.min(r * sin(a), cap) + tilt * u
      return V(x + u, y + v, surface(x + u, y + v) - z - 0.55 * (1 - r * r))
    }),
  )
  b.skin(rows, c, m)
}

function leafPlate(b, dome) {
  const silver = 0x9ea5b6
  // The cloth continues below the folded forehead plate.
  b.skin(
    array(13, (j) =>
      array(31, (i) => {
        const v = 75 + (62 * j) / 12,
          u = (i / 15 - 1) * 150 * Math.sqrt(1 - (v / 139) ** 2)
        return V(u, v, dome(u, v) - 2)
      }),
    ),
    0x14477c,
    CLOTH,
    true,
    false,
  )
  const p = (u, v) => V(u, v, dome(u, v) - 5)
  for (const [w, h, off, c] of [
    [85, 26, 0, ink],
    [82, 24, 1.3, silver],
  ]) {
    b.skin(
      array(7, (j) =>
        array(23, (i) => {
          const y = 95 + h * (j / 3 - 1),
            x = (w - (Math.abs(j - 3) === 3 ? 5 : 0)) * (i / 11 - 1)
          const v = p(x, y)
          v.z -= off
          return v
        }),
      ),
      c,
      METAL,
      true,
      false,
    )
  }
  for (const s of sides)
    for (const y of [81, 95, 109]) {
      const x = 70 * s
      b.ball(x, y, dome(x, y) - 6, 3.8, 3.8, 3.6, 0x59617a, METAL)
    }
  // Leaf insignia engraved into the curved plate.
  const path = array(30, (i) => {
    const a = (i / 29) * TAU * 1.41 - 0.34,
      r = 2 + i * 0.45
    return [4 - r * cos(a), 94 + r * sin(a)]
  })
  b.trace(dome, path, 2.25, ink, 9)
  b.trace(
    dome,
    [
      [16, 88],
      [26, 83],
      [20, 99],
      [14, 103],
      [4, 107],
      [-7, 108],
      [-15, 111],
    ],
    2.25,
    ink,
    9,
  )
}

function pakkun(root, mat) {
  const fur = 0xd68753,
    ear = 0x52372b,
    jowl = 0x583a2c,
    navy = 0x14477c,
    seam = 0x0d2546
  const body = mm(root),
    b = new Coat(body, mat),
    legs = new Coat(root, mat)
  b.back(
    [
      [-212, 236, 72, 81],
      [-164, 252, 117, 131],
      [-55, 237, 137, 123],
      [64, 241, 129, 109],
      [151, 241, 118, 104],
      [232, 239, 87, 88],
      [259, 239, 30, 39],
    ],
    fur,
  )
  b.back(
    [
      [-185, 277, 127, 99],
      [-133, 269, 147, 122],
      [8, 267, 148, 104],
      [103, 269, 132, 90],
      [163, 269, 129, 86],
      [194, 269, 115, 74],
    ],
    navy,
    CLOTH,
  )
  // Pipings on the waistcoat and the back insignia sit above the wool.
  b.line(
    array(35, (i) => [115 * cos((i * PI) / 34), 269 + 74 * sin((i * PI) / 34), 194]),
    4,
    seam,
    CLOTH,
    7,
  )
  const coatY = (x, z) => 268 + (105 - 0.115 * z) * Math.sqrt(1 - (x / (147 - 0.104 * z)) ** 2)
  b.skin(
    array(8, (j) =>
      array(34, (i) => {
        const a = (TAU * i) / 34,
          r = 8 * j + 0.2,
          x = r * cos(a),
          z = 69 + r * sin(a)
        return V(x, coatY(x, z) + 3, z)
      }),
    ),
    (i, j) => (j > 6 ? seam : ivory),
    CLOTH,
  )
  for (const s of sides) {
    b.line(
      array(12, (i) => {
        const x = s * (10 + i * 2.35),
          z = 57 - 5 * sin((PI * i) / 11)
        return [x, coatY(x, z) + 6, z]
      }),
      2.5,
      ink,
    )
    b.ball(s * 22, coatY(s * 22, 67) + 6, 67, 4, 2, 5, ink)
    b.line(
      [
        [s * 19, coatY(s * 19, 88) + 6, 88],
        [0, coatY(0, 84) + 6, 84],
      ],
      2.5,
      ink,
    )
    b.line(
      [
        [s * 132, 210, -162],
        [s * 135, 219, -84],
        [s * 136, 221, 6],
        [s * 130, 222, 60],
        [s * 135, 245, 115],
        [s * 128, 253, 151],
        [s * 114, 263, 193],
      ],
      4,
      seam,
      CLOTH,
      8,
      2,
    )
  }
  b.ball(0, coatY(0, 77) + 6, 77, 5, 3, 4, ink)
  const tail = mm(body, 0, 268, 219),
    q = new Coat(tail, mat)
  q.line(
    [
      [0, 0, 0],
      [3, 15, 54],
      [18, 11, 101],
      [34, -8, 148],
    ],
    [14, 11, 9, 2],
    fur,
    0,
    10,
    3,
  )
  // The tail and its short guard hairs animate in the same frame.
  for (const s of sides) {
    q.lock([3, 16, 48], [9 + s * 6, 22, 76], [19 + s * 6, 14, 109], 4.6, tint(fur, 1.08))
    q.lock([17, 11, 97], [22 + s * 7, 8, 117], [27 + s * 5, -1, 139], 3.7, tint(fur, 0.97))
  }
  q.finish()
  for (const s of sides) {
    const x = s * 92
    legs.lathe(
      x,
      0,
      -148,
      [
        [12, 21, 24, 0, -24],
        [71, 24, 28, 5 * s, -4],
        [124, 32, 31, 11 * s, 17],
        [165, 43, 48, 13 * s, 18],
        [226, 48, 54, 10 * s],
        [258, 38, 53],
        [305, 16, 30],
      ],
      fur,
      0,
      18,
    )
    legs.lathe(
      x,
      0,
      150,
      [
        [16, 24, 31, 0, -28],
        [68, 24, 28, s * 10, 3],
        [84, 31, 34, s * 14, 22],
        [119, 41, 48, s * 13, 1],
        [175, 48, 83, s * 11, -11],
        [233, 46, 74],
        [280, 32, 52],
      ],
      fur,
      0,
      16,
    )
    paw(legs, x, -175, 0.62, fur)
    paw(legs, x, 120, 0.64, fur)
    b.ball(x, 256, -131, 59, 86, 81, navy, CLOTH, 18)
    b.line(
      [
        [s * 19, 253, -235],
        [s * 85, 230, -209],
        [s * 132, 228, -168],
        [s * 146, 231, -118],
      ],
      [9, 9, 7, 5],
      seam,
      CLOTH,
      9,
      3,
    )
    b.line(
      [
        [s * 17, 266, -258],
        [s * 44, 245, -247],
        [s * 78, 231, -239],
        [s * 108, 238, -223],
      ],
      [12, 19, 14, 1],
      navy,
      CLOTH,
      10,
      3,
    )
    b.line(
      [
        [s * 15, 260, -269],
        [s * 45, 239, -262],
        [s * 81, 229, -252],
      ],
      [2, 2, 0.2],
      seam,
    )
  }
  b.ball(0, 266, -250, 25, 20, 28, navy, CLOTH, 16)
  for (let i = 0; i < 6; i++) {
    const y = 53 + i * 15,
      r = 27 + i * 1.8
    legs.place(96 + i * 1.6, y, -158 + i * 6, [0.215, 0, i % 2 ? 0.054 : -0.1], () => {
      legs.lathe(
        0,
        0,
        0,
        [
          [-12, r - 0.5],
          [-10, r + 1],
          [6, r + 2],
          [11, r + 0.5],
        ],
        i % 2 ? 0xd8d5ca : 0xf9f6ec,
        CLOTH,
        16,
      )
    })
  }
  legs.finish().name = 'paws'
  b.finish()
  const head = mm(body, 0, 418, -210),
    face = new Coat(head, mat)
  const dome = oval(150, 139, 112, -25)
  // Pull the hood into two fabric panels gathering behind the ears.
  // Lift the seam and the stitches from the same deformed profile.
  const tuck = (p, a) => {
    const behind = clamp((p.z + 18) / 110)
    const u = behind * clamp((136 - Math.abs(p.y)) / 65)
    const ridge = sin(6 * a - 0.016 * p.y) + 0.4 * cos(11 * a + 0.02 * p.y)
    const f = u * (2.7 * ridge + 2.9 * cos(0.111 * p.y + 0.028 * p.x) * clamp(-p.y / 50))
    p.z += f * cos(a)
    p.x += f * sin(a)
    return p
  }
  face.ball(
    0,
    2,
    10,
    166,
    153,
    131,
    (i, j) => tint(navy, 0.91 + 0.1 * sin((PI * j) / 23) + 0.035 * sin((TAU * i) / 8 - j * 0.3)),
    CLOTH,
    48,
    tuck,
  )
  const hood = (a, t, offset = 1.6) => {
    const p = tuck(V(166 * cos(t) * sin(a), 153 * sin(t), 131 * cos(t) * cos(a)), a)
    return [p.x + offset * sin(a), p.y + 2 + offset * sin(t), p.z + 10 + offset * cos(a) * cos(t)]
  }
  for (const s of sides) {
    const seamAt = (t) => s * (0.746 + 0.119 * sin(t * 2.7) + 0.106 * t)
    const path = array(31, (i) => {
      const t = -0.68 + 0.072 * i
      return hood(seamAt(t), t)
    })
    face.line(path, 2.1, 0x102f53, CLOTH)
    for (let i = 0; i < 24; i++) {
      const t = -0.56 + 0.079 * i
      face.line(
        [hood(seamAt(t) + s * 0.044, t), hood(seamAt(t + 0.036) + s * 0.044, t + 0.036)],
        0.92,
        0x496e8b,
        CLOTH,
        5,
      )
    }
  }
  face.ball(
    0,
    0,
    -25,
    150,
    139,
    112,
    (i, j) => tint(fur, 0.84 + 0.16 * sin((PI * j) / 23) + 0.026 * cos(i * 3 + j)),
    0,
    42,
  )
  face.line(
    array(49, (i) => [153 * cos((TAU * i) / 48), 141 * sin((TAU * i) / 48), -32]),
    8,
    seam,
    CLOTH,
    9,
  )
  leafPlate(face, dome)
  const muzzle = oval(102, 68, 56, -105, -57)
  face.ball(
    0,
    -57,
    -105,
    102,
    68,
    56,
    (i, j) => tint(jowl, 0.81 + 0.26 * sin((PI * j) / 20) + 0.04 * sin(i * 3)),
    0,
    34,
  )
  nose(face, 0, -16, -158, 0.86)
  face.trace(
    muzzle,
    [
      [-77, -78],
      [-62, -70],
      [-30, -63],
      [3, -61],
      [40, -65],
      [66, -71],
      [78, -79],
    ],
    2.95,
    ink,
    1,
  )
  const mouth = mm(head, 0, -61, -160),
    gap = new Coat(mouth, mat)
  gap.ball(0, -10, 6, 66, 12, 9, 0x29121a, 0, 24, (p) => {
    p.z += p.x ** 2 * 0.003
    p.y -= p.x ** 2 * 0.0025
  })
  gap.finish()
  face.trace(
    dome,
    [
      [-14, 20],
      [0, 16],
      [13, 21],
    ],
    1.8,
    ear,
  )
  face.trace(
    dome,
    [
      [-18, 9],
      [0, 7],
      [20, 10],
    ],
    1.5,
    ear,
  )
  const eyes = [],
    ears = []
  for (const s of sides) {
    const lip = (pts, r, color, d) =>
      face.trace(
        muzzle,
        pts.map(([x, y]) => [s * x, y]),
        r,
        color,
        d,
      )
    lip(
      [
        [13, -86],
        [40, -87],
        [68, -92],
        [78, -88],
      ],
      1.5,
      0x331d1b,
      1,
    )
    lip(
      [
        [7, -82],
        [41, -83],
        [62, -87],
        [67, -88],
      ],
      2.1,
      0x704638,
      0.65,
    )
    lip(
      [
        [58, -22],
        [77, -36],
        [91, -58],
        [88, -75],
      ],
      1.8,
      0x714338,
      1,
    )
    lip(
      [
        [38, -23],
        [61, -31],
        [80, -48],
        [85, -67],
      ],
      1.7,
      0x341e1c,
      1,
    )
    for (let i = 0; i < 6; i++) {
      const x = s * (23 + (i % 3) * 13 + (i > 2 ? 6 : 0)),
        y = -39 - 10 * Math.floor(i / 3) - 2 * (i % 3)
      face.ball(x, y, muzzle(x, y) - 0.5, 1.6, 1.2, 1, 0x341f1e, 0, 8)
    }
    const fold = (points) => {
      face.trace(
        dome,
        points.map(([x, y]) => [x * s, y + 3.1]),
        2.8,
        0xe29b68,
        0.3,
      )
      face.trace(
        dome,
        points.map(([x, y]) => [x * s, y]),
        2.15,
        ear,
        1,
      )
    }
    fold([
      [27, 63],
      [29, 55],
      [39, 50],
      [73, 45],
      [100, 39],
    ])
    fold([
      [40, 70],
      [45, 64],
      [77, 58],
      [102, 46],
    ])
    fold([
      [6, 60],
      [8, 47],
      [13, 40],
      [14, 33],
      [24, 27],
    ])
    fold([
      [13, 57],
      [16, 47],
      [22, 40],
    ])
    fold([
      [4, 28],
      [6, 33],
      [5, 46],
    ])
    fold([
      [82, -18],
      [103, -9],
      [116, 6],
      [120, 17],
    ])
    fold([
      [63, -13],
      [76, -16],
      [96, -9],
    ])
    // Iris and whites squash together at the blink while the brow stays put.
    const eye = mm(head, s * 66, 18, -113),
      e = new Coat(eye, mat)
    const surface = (x, y) => dome(x + s * 66, y + 18) + 113
    patch(e, surface, 0, 0, 39, 30, -s * 0.25, 0.23, ink, 1)
    patch(e, surface, 0, 0, 34, 25, -s * 0.25, 0.16, ivory, 2.4, skin)
    patch(e, surface, -s * 4, 2, 15, 17, -s * 0.25, 0.13, ink, 3.6)
    patch(e, surface, -s * 5, -3, 12, 12, -s * 0.25, 0.1, 0x75503a, 4.3)
    patch(e, surface, -s * 5, 1, 8, 11, -s * 0.25, 0.1, ink, 5.1)
    e.ball(2, -4, surface(2, -4) - 6, 2.3, 1.8, 2.3, ivory, skin)
    e.trace(
      surface,
      [
        [-43 * s, 14],
        [-29 * s, 14],
        [14 * s, 3],
        [48 * s, -7],
      ],
      3.5,
      ink,
      4,
    )
    e.finish()
    eyes.push(eye)
    const flap = mm(head, 134 * s, 91, 16),
      l = new Coat(flap, mat)
    l.lathe(
      0,
      0,
      0,
      [
        [-181, 9, 15, 85 * s, -24],
        [-167, 24, 38, 74 * s, -29],
        [-123, 32, 49, 60 * s, -24],
        [-69, 35, 55, 47 * s, -12],
        [-4, 37, 48, 26 * s],
        [10, 28, 41, 10 * s],
        [11, 12, 22],
      ],
      ear,
      0,
      20,
    )
    l.line(
      [
        [29 * s, 0, -40],
        [53 * s, -47, -62],
        [59 * s, -94, -69],
        [73 * s, -142, -69],
        [89 * s, -173, -36],
      ],
      [0.1, 2.6, 3, 2, 0.2],
      0x34211e,
    )
    for (let i = 0; i < 5; i++) {
      const y = -18 - i * 21,
        x = s * (34 + i * 7)
      l.lock(
        [x, y, 34 - i * 4],
        [x + 12 * s, y - 27, 49 - i * 5],
        [x + 15 * s, y - 55, 31 - i * 6],
        9 - i * 0.7,
        tint(ear, 0.89 + i * 0.044),
      )
    }
    l.lock([67 * s, -113, 1], [84 * s, -148, 6], [91 * s, -179, -16], 17, tint(ear, 0.87))
    l.finish()
    ears.push({ flap, s })
  }
  face.finish()
  const jaw = mm(head, 0, -76, -125),
    lip = new Coat(jaw, mat)
  lip.ball(0, -10, -6, 57, 14, 24, jowl, 0, 26)
  lip.finish()
  return (time, a, v, g, blink, motion, response) => {
    body.scale.y = 1 + 0.009 * sin(2.9 * time)
    head.rotation.set(
      0.096 + (response ? 0.202 * a + response.pitch : 0.27 * a) + 0.035 * sin(1.63 * time) - 0.085 * v,
      g,
      0.05 * sin(time * 1.71) + (response?.roll || 0),
      'YXZ',
    )
    for (const eye of eyes) eye.scale.y = 1 - blink * 0.93
    for (const { flap, s } of ears) flap.rotation.z = s * (0.038 * sin(time * 3.1 + s) + v * 0.077)
    mouth.scale.y = 0.09 + v * 1.29
    jaw.rotation.x = -v * 0.24
    jaw.position.y = -0.076 - 0.018 * v
    tail.rotation.set(0, 0.27 * sin(time * 5.8) + a * 0.23 * sin(time * 8.4), 0)
    if (motion) {
      const m = motion
      balanceHead(head, m, 0.82)
      for (const { flap } of ears) flap.rotation.x = -0.42 * m.walk - 0.21 * m.air - 0.16 * m.bounce
      tail.rotation.x += 0.22 * m.bounce - 0.28 * m.air
      tail.rotation.y += 0.39 * m.roll - 0.49 * m.bank
      jaw.rotation.x -= 0.079 * m.walk + 0.371 * m.attack.open
      jaw.position.y -= 0.023 * m.attack.open
      mouth.scale.y += 0.632 * m.attack.open
      head.rotation.z += 0.155 * m.attack.over
      tail.rotation.x += m.form.flick
      for (const { flap, s } of ears) {
        flap.rotation.z += s * (0.22 * m.bounce + 0.311 * m.tuck + 0.24 * m.windup)
        flap.rotation.x -= 0.4 * m.compression + 0.238 * m.attack.over
      }
    }
  }
}

function tonton(root, mat) {
  const pink = 0xffad99,
    blush = 0xe4777f,
    rose = 0xb74e59,
    wine = 0x822334
  const body = mm(root),
    coat = new Coat(body, mat),
    legs = new Coat(root, mat)
  coat.back(
    [
      [-282, 315, 62, 81],
      [-242, 308, 148, 174],
      [-147, 301, 174, 183],
      [-20, 291, 190, 195],
      [124, 302, 183, 181],
      [216, 314, 162, 165],
      [265, 312, 115, 126],
      [289, 316, 53, 79],
      [296, 317, 15, 32],
    ],
    pink,
    skin,
    32,
  )
  coat.back(
    [
      [-173, 307, 187, 190],
      [-84, 301, 197, 203],
      [0, 298, 199, 208],
      [19, 300, 199, 204],
      [126, 305, 192, 188],
      [192, 312, 180, 181],
      [228, 319, 169, 160],
      [244, 321, 155, 146],
    ],
    wine,
    CLOTH,
    32,
  )
  coat.line(
    array(49, (i) => [169 * cos((i * TAU) / 48), 318 + 160 * sin((i * TAU) / 48), 232]),
    6,
    0xc45c52,
    CLOTH,
  )
  for (const s of sides)
    for (const d of sides) {
      const x = 103 * s,
        z = d === 1 ? 162 : -167
      legs.lathe(
        x,
        0,
        z,
        [
          [21, 21, 24, 0, -12],
          [49, 23, 24, 0, -8],
          [69, 31, 34, 0, 9 * d],
          [114, 37, 43, 0, d * 11],
          [175, 48, 57],
          [222, 64, 78],
          [268, 54, 76, -16 * s],
        ],
        pink,
        skin,
        18,
      )
      for (const i of sides) {
        legs.lathe(
          x + 13 * i,
          0,
          z - 17,
          [
            [0, 11, 17, 2 * i, -5],
            [6, 14, 23, 2 * i, -5],
            [26, 12, 17],
            [34, 6, 12, -2 * i],
          ],
          0x907675,
          hide,
          14,
        )
      }
    }
  legs.finish().name = 'paws'
  const tail = mm(body, 0, 390, 263),
    t = new Coat(tail, mat)
  t.line(
    array(36, (i) => {
      const a = (TAU * 1.25 * i) / 35 - PI * 0.5
      return [27 * cos(a) + i * 0.8, 44 + 32 * sin(a) + i * 2, 9 + i * 2.7]
    }),
    array(36, (i) => 11 - 0.205 * i),
    pink,
    skin,
    9,
  )
  t.ball(55, 114, 103, 4, 4, 4, pink, skin)
  t.finish()
  coat.line(
    array(35, (i) => {
      const a = (TAU * i) / 34
      return [195 * cos(a), 351 + 169 * sin(a), -184 + 69 * sin(a)]
    }),
    4.2,
    0x64546d,
    CLOTH,
  )
  for (let i = 0; i < 34; i++) {
    const a = (TAU * i) / 34
    const x = 195 * cos(a),
      y = 351 + 169 * sin(a),
      z = -184 + 69 * sin(a)
    coat.ball(x, y, z, 18, 18, 18, (_, j) => tint(0xc2cee5, 0.82 + (0.23 * j) / 7), 0, 14)
    coat.ball(x + 3, y + 8, z - 13, 5, 4, 4, 0xfffcf4, skin)
    coat.ball(x - 6, y + 5, z - 15, 2, 2, 2, 0xf2fcff, skin, 8)
  }
  coat.finish()
  const head = mm(body, 0, 416, -233),
    f = new Coat(head, mat)
  // Soft cheek pads and a small recess under the brow. Project the ink
  // through the same displacements so it follows the smile in profile.
  const cheeks = (x, y) => Math.exp(-(((Math.abs(x) - 101) / 45) ** 2 + ((y + 20) / 37) ** 2))
  const relief = (x, y) =>
    10 * cheeks(x, y) - 3 * Math.exp(-(((Math.abs(x) - 57) / 34) ** 2 + ((y - 23) / 14) ** 2))
  const base = oval(174, 179, 156),
    dome = (x, y) => base(x, y) - relief(x, y)
  f.ball(
    0,
    0,
    0,
    174,
    179,
    156,
    (i, j) => {
      const a = (TAU * i) / 56,
        b = PI * (j / 28 - 0.5)
      const warm = cos(a) < 0 ? cheeks(sin(a) * 174 * cos(b), 179 * sin(b)) : 0
      return (
        tint(pink, 0.95 + 0.05 * sin((PI * j) / 28)) - ((Math.floor(37 * warm) << 8) + Math.floor(21 * warm))
      )
    },
    skin,
    56,
    (p) => {
      if (p.z < 0) p.z -= relief(p.x, p.y)
    },
  )
  const ears = []
  for (const s of sides) {
    const crease = (pts) =>
      f.trace(
        dome,
        pts.map(([x, y]) => [x * s, y]),
        2.15,
        0x773c3d,
        1.2,
      )
    crease([
      [43, 54],
      [56, 57],
      [68, 57],
      [79, 52],
    ])
    f.trace(
      dome,
      [
        [s * 34, 14],
        [s * 51, 27],
        [s * 72, 29],
        [s * 87, 22],
      ],
      3.7,
      0x47202c,
      1.8,
    )
    f.trace(
      dome,
      [
        [s * 66, 29],
        [s * 80, 31],
        [s * 85, 34],
      ],
      2.2,
      0x47202c,
      1.8,
    )
    crease([
      [17, 9],
      [26, 14],
      [32, 9],
    ])
    patch(f, dome, s * 101, -7, 19, 10, 0.09 * s, 1, 0xe77d83, 2, skin)
    for (let i = 0; i < 3; i++)
      f.trace(
        dome,
        [
          [s * (92 + 7 * i), -10],
          [s * (96 + 7 * i), -4],
        ],
        0.96,
        0xf99b97,
        2.9,
      )
    f.trace(
      dome,
      [
        [s * 79, 14],
        [s * 88, 9],
        [s * 97, 9],
      ],
      1.2,
      0xc57267,
      1,
    )
    const hinge = mm(head, s * 104, 116, -16),
      e = new Coat(hinge, mat)
    e.lathe(
      0,
      0,
      0,
      [
        [-34, 21, 30, 8 * s],
        [-14, 51, 43, 29 * s],
        [19, 66, 34, 49 * s],
        [40, 48, 25, 81 * s],
        [55, 26, 12, 107 * s],
        [78, 1, 1, 133 * s],
      ],
      pink,
      skin,
      20,
    )
    e.lathe(
      0,
      0,
      0,
      [
        [-22, 16, 5, 24 * s, -39],
        [1, 40, 5, 39 * s, -37],
        [24, 45, 5, 62 * s, -31],
        [41, 33, 3, 87 * s, -22],
        [61, 1, 1, 117 * s, -9],
      ],
      0xdd8780,
      skin,
      18,
    )
    e.line(
      [
        [18 * s, -11, -41],
        [33 * s, -9, -44],
        [70 * s, 13, -37],
        [113 * s, 50, -15],
      ],
      [1, 6, 4, 0.4],
      0xf5ada0,
      skin,
      8,
      3,
    )
    e.line(
      [
        [22 * s, -12, -42],
        [46 * s, -6, -43],
        [74 * s, 20, -36],
        [99 * s, 40, -23],
      ],
      [0.3, 2.3, 1.8, 0.18],
      0xbd6764,
      skin,
      7,
      3,
    )
    e.finish()
    ears.push({ s, hinge })
  }
  f.trace(
    dome,
    [
      [-64, -91],
      [-49, -103],
      [-21, -109],
      [11, -108],
      [39, -101],
      [60, -89],
    ],
    2.6,
    0x713538,
  )
  f.trace(
    dome,
    [
      [-26, -124],
      [0, -127],
      [31, -121],
    ],
    1.7,
    0xe18383,
  )
  f.finish()
  const snout = mm(head, 0, -30, -132),
    n = new Coat(snout, mat)
  n.back(
    [
      [-61, 0, 37, 27],
      [-57, 0, 50, 45],
      [-49, 0, 56, 52],
      [-27, 0, 51, 47],
      [2, 0, 45, 42],
    ],
    rose,
    skin,
  )
  n.ball(0, 0, -56, 54, 49, 12, blush, skin, 30, (p) => {
    p.x *= 1 - p.y * 0.0071
  })
  for (const s of sides)
    n.place(s * 18, -1, -68, [0, 0, s * 0.14], () => {
      n.ball(0, 0, 0, 6, 20, 3, 0x581d2e, 0, 16, (p) => {
        p.x *= 1 - p.y * 0.018
      })
      n.ball(0, -3, -1, 4, 15, 3, ink)
      n.line(
        [
          [-7, -9, -1],
          [-5, 12, -0.7],
          [0, 20, 0],
          [5, 11, -0.5],
          [7, -9, -1],
        ],
        [0.17, 1.2, 1.7, 1.4, 0.15],
        0xffabb0,
        skin,
        6,
        3,
      )
    })
  n.line(
    [
      [-21, 34, -63],
      [-10, 39, -64],
      [4, 38, -64],
      [13, 35, -64],
    ],
    [0.2, 1.8, 1.6, 0.3],
    0xffc7ba,
    22,
    7,
    3,
  )
  n.finish()
  return (time, a, v, g, blink, motion, response) => {
    const sniff = Math.pow(Math.max(0, cos(time * 2)), 3) * sin(20 * time)
    body.scale.y = 1 + 0.009 * sin(3 * time)
    head.rotation.set(
      0.13 + (response ? 0.228 * a + response.pitch : 0.29 * a) + 0.058 * sin(time * 1.57) + 0.036 * sniff,
      g,
      0.046 * sin(time * 1.56) + (response?.roll || 0),
      'YXZ',
    )
    snout.position.y = -0.03 + 0.009 * sniff + 0.013 * v
    snout.scale.y = 1 + 0.065 * sniff - 0.1 * v
    for (const { hinge, s } of ears) hinge.rotation.z = s * (0.092 * sin(4 * time + s) + 0.24 * v + 0.126 * (response?.gesture || 0))
    tail.rotation.set(0.33 * sin(8 * time), 0.45 * cos(8 * time), 0.22 * sin(time * 7))
    if (motion) {
      const m = motion
      balanceHead(head, m, 1.29)
      snout.position.y += 0.009 * m.bounce + 0.024 * m.lunge - 0.013 * m.windup
      snout.scale.y += 0.125 * m.windup - 0.19 * m.attack.strike
      head.rotation.x += 0.193 * m.attack.strike - 0.236 * m.windup
      tail.rotation.x += m.form.flick + 0.21 * m.compression
      for (const { hinge, s } of ears)
        hinge.rotation.x = -0.312 * m.sprint + 0.241 * m.compression + 0.232 * m.lunge - 0.14 * s * m.roll
      tail.rotation.y += 0.48 * m.roll
      for (const { hinge, s } of ears) hinge.rotation.z += s * (0.19 * m.bounce + 0.15 * m.air)
    }
  }
}

// A single socket in the right paw carries both the weighted butt and
// the swept crescent. The grip, binding and blade move as one assembly.
function sickle(hand, mat) {
  const b = new Coat(hand, mat),
    brass = 0xe6b153,
    steel = 0x5c6274
  b.lathe(
    0,
    0,
    0,
    [
      [-581, 17],
      [-571, 23],
      [614, 20],
      [623, 14],
    ],
    0x62544c,
    hide,
    14,
  )
  for (let i = 0; i < 32; i++) {
    const y = -516 + i * 33
    b.place(0, y, 0, [0.18, 0, i % 3 ? 0.14 : -0.17], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-26, 24],
          [-22, 25],
          [8, 25],
          [17, 24],
        ],
        i % 2 ? 0xccc6c3 : 0xf9ebdf,
        CLOTH,
        12,
      )
    })
  }
  for (const s of sides) {
    b.lathe(
      0,
      s * 560,
      0,
      [
        [-47, 25],
        [-45, 30],
        [-36, 30],
        [-34, 28],
        [33, 28],
        [35, 31],
        [47, 31],
        [49, 26],
      ],
      brass,
      GOLD,
      18,
    )
  }
  b.ring(0, -629, 0, 27, 34, 8, brass, GOLD, 22, 8)
  b.place(0, -682, 0, 1.08, () => b.ring(0, 0, 0, 18, 30, 6, brass, GOLD, 18, 7))
  const rows = array(40, (i) => {
    const f = i / 39,
      x = 83 - 1004 * f,
      y = 652 + 573 * f - 849 * f * f - 68 * f ** 3
    const h = (46 + 49 * sin(f * PI)) * (1 - f ** 3) + 0.45,
      w = 15 * (1 - f) + 0.3
    return [
      [h, 0],
      [0.96 * h, w],
      [-0.38 * h, w],
      [-h, 0],
      [-0.38 * h, -w],
      [0.96 * h, -w],
    ].map(([v, z]) => V(x, y + v, z))
  })
  for (let i = 1; i < 5; i++) b.tri(rows[0][0], rows[0][i], rows[0][i + 1], steel, METAL)
  b.skin(
    rows,
    (i, j) => (i === 3 ? 0xfff9ea : i === 2 || i === 4 ? 0xbcc9da : tint(steel, 0.74 + 0.15 * sin(j * 0.7))),
    METAL,
  )
  b.line(
    rows.map((r) => r[0].toArray()),
    array(40, (i) => 6 - i * 0.14),
    0x2d2331,
    hide,
  )
  b.ball(0, 642, 0, 32, 31, 20, brass, GOLD, 18)
  for (const s of sides) b.ball(0, 642, s * 18, 16, 16, 6, steel, METAL)
  b.finish()
}

function kamatari(root, mat) {
  const fur = 0xf5f0e2,
    cream = 0xfff8eb,
    black = 0x27232c,
    red = 0xb9292b,
    gold = 0xb18035
  const body = mm(root),
    coat = new Coat(body, mat),
    legs = new Coat(root, mat)
  coat.lathe(
    0,
    0,
    0,
    [
      [175, 92, 70, 0, 41],
      [245, 131, 153, 0, 61],
      [372, 139, 145, 0, 68],
      [481, 130, 135, 0, 33],
      [642, 125, 124],
      [760, 133, 117, 0, -12],
      [813, 102, 105, 0, -41],
      [941, 93, 91, 0, -72],
    ],
    fur,
    0,
    24,
  )
  const vest = [
    [356, 171, 168, 0, 41],
    [406, 162, 165, 0, 39],
    [523, 145, 145, 0, 29],
    [634, 148, 151, 0, 6],
    [757, 172, 140, 0, -17],
    [813, 148, 126, 0, -23],
    [851, 123, 111, 0, -41],
  ]
  coat.lathe(0, 0, 0, vest, black, CLOTH, 30)
  for (const [y, w, d, , z] of [vest[0], vest[6]]) {
    coat.line(
      array(37, (i) => [w * cos((i * TAU) / 36), y, z + d * sin((i * TAU) / 36)]),
      11,
      red,
      CLOTH,
      9,
    )
  }
  const placket = curve(vest.map(([y, w, d, , z]) => [0, y, z - d - 1]))
  const seam = placket.getPoints(48)
  coat.pipe(seam, 23, red, CLOTH, 12)
  for (const s of sides) {
    coat.line(
      seam.map((p) => [s * 23, p.y, p.z - 3]),
      3,
      0x651822,
    )
    for (let i = 0; i < 13; i++) {
      const p = placket.getPoint((i + 0.24) / 13),
        q = placket.getPoint((i + 0.9) / 13)
      coat.line(
        [
          [s * 13, p.y, p.z - 20],
          [0, (p.y + q.y) / 2, (q.z + p.z) / 2 - 23],
          [-s * 13, q.y, q.z - 20],
        ],
        3,
        ink,
        CLOTH,
      )
    }
    coat.line(
      [
        [0, 786, -184],
        [s * 44, 818, -198],
        [s * 78, 815, -186],
        [s * 57, 794, -190],
        [0, 786, -184],
        [s * 32, 739, -197],
        [s * 61, 690, -207],
      ],
      [6, 5, 4, 4, 6, 5, 2],
      gold,
      CLOTH,
      7,
      3,
    )
    const x = s * 110
    legs.line(
      [
        [x, 33, -55],
        [x, 106, 82],
        [s * 142, 207, -17],
        [s * 105, 316, 61],
        [s * 88, 373, 63],
      ],
      [36, 43, 69, 87, 52],
      fur,
      0,
      18,
      3,
    )
    paw(legs, x, -77, 1.03, fur)
    coat.line(
      [
        [s * 120, 746, -21],
        [s * 181, 741, -21],
        [s * 204, 707, -32],
      ],
      [78, 75, 63],
      black,
      CLOTH,
      16,
      2,
    )
    coat.line(
      [
        [s * 194, 718, -30],
        [s * 203, 706, -35],
      ],
      66,
      red,
      CLOTH,
      16,
    )
  }
  const rightStart = coat.p.length
  coat.line(
    [
      [202, 708, -33],
      [227, 620, -78],
      [290, 658, -151],
      [337, 704, -215],
    ],
    [55, 44, 41, 38],
    fur,
    0,
    16,
    3,
  )
  const leftStart = coat.p.length
  coat.line(
    [
      [-202, 708, -33],
      [-246, 615, -43],
      [-253, 528, -100],
      [-194, 461, -173],
    ],
    [55, 44, 39, 35],
    fur,
    0,
    16,
    3,
  )
  coat.ball(-188, 449, -167, 37, 44, 43, fur)
  for (let i = 0; i < 4; i++) {
    const z = -141 - 19 * i
    coat.line(
      [
        [-186, 459, z],
        [-165, 411, z - 7],
        [-150, 397, z - 9],
      ],
      [15, 11, 3],
      fur,
      0,
      9,
    )
    coat.line(
      [
        [-163, 412, z - 7],
        [-147, 393, z - 9],
      ],
      [6, 0.1],
      ink,
    )
  }
  legs.finish().name = 'paws'
  const mesh = coat.finish()
  const hand = mm(body, 344, 718, -225)
  let arms
  const shaft = group(hand)
  shaft.name = 'sickle'
  sickle(shaft, mat)
  const grip = new Coat(hand, mat)
  grip.ball(-19, 0, 22, 46, 54, 30, fur)
  for (let i = 0; i < 4; i++) {
    const y = i * 23 - 36
    grip.line(
      [
        [-30, y, 16],
        [-36, y, -22],
        [-10, y, -37],
        [22, y, -25],
      ],
      [18, 15, 14, 9],
      fur,
      0,
      10,
      3,
    )
    grip.line(
      [
        [19, y, -28],
        [35, y, -18],
        [37, y, -7],
      ],
      [7, 4, 0.2],
      ink,
    )
  }
  grip.finish()
  const tail = mm(body, 0, 284, 129),
    plume = new Coat(tail, mat)
  plume.line(
    [
      [0, 0, 0],
      [-75, -62, 168],
      [-273, -89, 264],
      [-483, -21, 267],
      [-599, 151, 219],
      [-575, 358, 201],
      [-448, 460, 180],
      [-377, 452, 171],
    ],
    [53, 57, 65, 68, 61, 55, 36, 0.4],
    fur,
    0,
    19,
    4,
  )
  for (let i = 0; i < 6; i++)
    plume.lock(
      [-609 + i * 19, 293 + i * 26, 192],
      [-602 + i * 23, 357 + i * 22, 181],
      [-604 + i * 42, 407 + i * 22, 171],
      19,
      cream,
    )
  plume.finish()
  const head = mm(body, 0, 998, -109),
    f = new Coat(head, mat)
  f.ball(0, 0, 0, 154, 120, 125, cream, 0, 38)
  const dome = oval(154, 120, 125)
  f.back(
    [
      [-192, -34, 19, 13],
      [-167, -31, 56, 34],
      [-113, -29, 97, 51],
      [-76, -27, 113, 57],
      [-31, -29, 119, 62],
    ],
    cream,
  )
  for (const s of sides) {
    for (let i = 0; i < 11; i++) {
      const y = 71 - i * 12,
        x = 123 - 0.003 * y * y
      f.lock(
        [s * (x - 13), y, -21],
        [s * (x + 14), y, -41],
        [s * (x + 51 + 11 * sin(i * 2.73)), y - 22, -18],
        13 + 4 * sin(i),
        cream,
        22,
      )
    }
    f.ball(111 * s, 86, 24, 44, 47, 27, cream, 0, 20)
    f.ball(118 * s, 91, 7, 26, 28, 12, 0x4c3b39, 0, 18)
    f.line(
      [
        [132 * s, 77, 2],
        [141 * s, 99, 3],
        [122 * s, 117, 6],
        [103 * s, 111, 3],
      ],
      [1, 3, 4, 0.2],
      0x987567,
      0,
      8,
      3,
    )
    for (let i = 0; i < 3; i++) {
      f.lock(
        [(113 + i * 6) * s, 70, 3],
        [(117 + i * 6) * s, 80, -3],
        [(116 + i * 8) * s, 94 + 5 * cos(i * 8), -5],
        6,
        cream,
      )
      const x = 42 + i * 7,
        y = -33 - 6 * i,
        z = -179 + i * 6
      f.line(
        [
          [(x - 5) * s, y, z + 6],
          [(x + 14) * s, y, z - 3],
          [s * 120, y + 8 - i * 6, z + 3],
          [s * (172 + 8 * i), y + 25 - i * 19, z + 22],
        ],
        [1, 1.2, 0.9, 0.13],
        0x75554a,
        0,
        6,
        2,
      )
    }
    for (let i = 0; i < 4; i++)
      f.lock(
        [94 * s, 37 - i * 22, 5],
        [(127 + i * 3) * s, 21 - i * 22, -14],
        [(163 + sin(i * 4) * 12) * s, 18 - i * 28, 1],
        29,
        cream,
      )
    f.line(
      [
        [s * 9, -53, -176],
        [s * 42, -54, -164],
        [s * 77, -48, -139],
        [s * 93, -44, -116],
      ],
      [2.5, 2.4, 1.9, 0.2],
      0x5a3830,
    )
  }
  nose(f, 0, -15, -190, 0.78, 0x4f302a)
  f.lathe(
    0,
    0,
    0,
    [
      [11, 155, 126],
      [28, 154, 124],
      [47, 144, 117],
    ],
    black,
    CLOTH,
    38,
    (p, a) => {
      p.y += p.x * 0.15 + clamp(p.x / 62) * 5
    },
  )
  patch(f, dome, -62, 31, 69, 51, 0.1, 0.79, ink, 8, CLOTH)
  patch(f, dome, -62, 31, 63, 46, 0.1, 0.79, 0x302d28, 9, CLOTH)
  const patchRim = curve([
    [-107, 49],
    [-97, 16],
    [-68, -4],
    [-29, 7],
    [-15, 38],
  ])
  for (let i = 0; i < 19; i++) {
    f.trace(
      dome,
      [patchRim.getPoint(i / 19), patchRim.getPoint((i + 0.58) / 19)].map((p) => [p.x, p.y]),
      0.95,
      0xab8764,
      10.6,
      CLOTH,
    )
  }
  f.trace(
    dome,
    [
      [-116, 48],
      [-99, 11],
      [-66, -10],
      [-25, 3],
      [-13, 39],
    ],
    2,
    ink,
    11,
  )
  for (let k = 0; k < 6; k++) {
    const x = -9 - 18 * k,
      y = 13 + 0.24 * x
    f.trace(
      dome,
      [
        [x, y],
        [x - 8, y + 12],
      ],
      1.35,
      0x7d6859,
      12,
    )
  }
  f.trace(
    dome,
    [
      [5, 18],
      [34, 23],
      [70, 33],
      [104, 47],
      [122, 46],
    ],
    4,
    ink,
    6,
  )
  patch(f, dome, 73, 18, 44, 28, 0.29, 0.32, ink, 3)
  patch(f, dome, 73, 18, 38, 23, 0.29, 0.27, ivory, 5, skin)
  patch(f, dome, 70, 15, 19, 17, 0.22, 0.35, ink, 7)
  patch(f, dome, 70, 14, 16, 15, 0.22, 0.31, 0x507399, 9)
  patch(f, dome, 70, 16, 10, 13, 0.22, 0.16, ink, 11)
  f.ball(75, 14, dome(75, 14) - 12, 3, 2, 2, ivory, skin)
  f.trace(
    dome,
    [
      [42, 2],
      [60, -7],
      [84, -9],
      [106, 2],
    ],
    1.9,
    0x644942,
    4,
  )
  for (let j = 0; j < 3; j++)
    f.trace(
      dome,
      [
        [2, 73 + j * 9],
        [43, 67 + 11 * j],
        [83, 59 + j * 8],
        [111, 43 + j * 7],
      ],
      1.2,
      0xb4a098,
      2.1,
    )
  f.finish()
  const jaw = mm(head, 0, -57, -100),
    j = new Coat(jaw, mat)
  j.ball(0, -3, -26, 66, 21, 53, 0x422229)
  j.ball(0, -16, -23, 76, 23, 56, cream)
  j.finish()
  return (time, a, v, g, blink, motion, response) => {
    body.scale.y = 1 + 0.009 * sin(2.4 * time)
    head.rotation.set(
      0.035 + 0.15 * a + 0.03 * sin(1.7 * time) + (response?.pitch || 0),
      g,
      -0.11 + 0.036 * sin(1.19 * time) + (response?.roll || 0),
      'YXZ',
    )
    hand.rotation.set(
      0.027 * sin(time * 2.7),
      0.056 * sin(time * 1.78),
      -0.16 + 0.04 * sin(time * 1.51) + a * 0.059,
    )
    jaw.rotation.x = -0.37 * v
    tail.rotation.set(0.081 * sin(time * 2.34), 0.214 * sin(time * 2.18), 0.064 * cos(time * 2.41))
    if (motion) {
      const m = motion
      balanceHead(head, m, 0.8)
      arms ??= sickleGrip(mesh, hand, rightStart, leftStart)
      arms(m)
      tail.rotation.y += -0.48 * m.bank - 0.29 * m.roll - 0.82 * m.twist
      tail.rotation.z +=
        m.form.flick -
        0.218 * m.attack.handY -
        0.22 * m.attack.snap -
        0.255 * m.windup -
        0.137 * m.walk -
        0.088 * m.guard
      tail.rotation.x += 0.146 * m.windup - 0.375 * m.lunge - 0.14 * m.walk
      tail.rotation.x += 0.12 * m.bounce + 0.27 * m.walk + 0.16 * m.air
    }
  }
}

const fox = 0xdd5d0c,
  amber = 0xf4771a,
  ruff = 0xff8c25,
  burnt = 0xbe3c11

// Nine paths wind in front of and behind one another. Each tip follows the
// preceding bend with a delay, so the fan ripples outward from the haunches.
function foxTails(parent, mat) {
  const paths = [
    [
      [0, 0, 0],
      [660, -143, 140],
      [1420, -186, 202],
      [2110, -367, 5],
      [2720, -117, -430],
      [3120, 105, -780],
    ],
    [
      [0, 0, 0],
      [796, 176, 112],
      [1430, 192, 226],
      [2115, 497, 192],
      [2412, 1187, -124],
      [2911, 1438, -308],
    ],
    [
      [0, 0, 0],
      [589, 337, 314],
      [1201, 574, 199],
      [1614, 1293, 137],
      [2124, 1778, 303],
      [2492, 1665, 523],
    ],
    [
      [0, 0, 0],
      [390, 292, 222],
      [824, 700, 460],
      [811, 1396, 644],
      [1072, 2026, 523],
      [1512, 2257, 105],
    ],
    [
      [0, 0, 0],
      [-259, 537, 403],
      [-228, 1060, 603],
      [220, 1702, 635],
      [215, 2304, 608],
      [-168, 2510, 448],
    ],
    [
      [0, 0, 0],
      [-456, 229, 269],
      [-874, 697, 224],
      [-1050, 1423, 188],
      [-878, 2024, -99],
      [-457, 2228, -411],
    ],
    [
      [0, 0, 0],
      [-634, 315, 351],
      [-1310, 598, 369],
      [-1500, 1255, 250],
      [-2012, 1778, -245],
      [-2462, 1726, -483],
    ],
    [
      [0, 0, 0],
      [-660, 91, 134],
      [-1348, 117, 43],
      [-2125, 566, 63],
      [-2469, 1200, 166],
      [-2890, 1560, 593],
    ],
    [
      [0, 0, 0],
      [-694, -97, 98],
      [-1365, -318, -122],
      [-2196, -435, -404],
      [-2781, -168, -583],
      [-3124, -178, -766],
    ],
  ]
  const all = paths.map((points, i) => {
    const guide = curve(points),
      b = new Coat(parent, mat)
    const radius = (u) => 132 * (1 - u) + 221 * sin(PI * u) ** 0.681 + 0.8
    const spine = guide.getPoints(35)
    b.pipe(
      spine,
      spine.map((_, k) => radius(k / 35)),
      (j, k) =>
        tint(
          fox,
          0.785 +
            (0.214 * k) / 35 +
            0.073 * cos((TAU * j) / 16 + 0.5 * i + 0.025 * k) +
            0.023 * sin(j * PI * 0.75 + 0.05 * k),
        ),
      0,
      16,
    )
    for (let k = 0; k < 43; k++) {
      const u = 0.085 + (0.786 * k) / 43
      const axis = guide.getTangent(u),
        n = V()
          .crossVectors(axis, V(0, 0, 1))
          .normalize()
      const a = k * 2.404 + i
      n.applyAxisAngle(axis, a)
      const point = (v, w) =>
        guide
          .getPoint(v)
          .addScaledVector(n, w * radius(v))
          .toArray()
      b.lock(
        point(u - 0.085, 0.58),
        point(u, 0.964),
        point(u + 0.106 + 0.02 * sin(k * 3.4), 1.34 + sin(11 * k) * 0.16),
        radius(u) * (0.175 + 0.074 * cos(1.43 * k)),
        k % 3 === 0 ? 0xe96610 : k % 3 === 1 ? fox : 0xd3540a,
        21,
      )
    }
    const mesh = b.finish(),
      p = mesh.geometry.attributes.position.setUsage(DynamicDrawUsage)
    const base = p.array.slice()
    const phase = new Float32Array(p.count)
    for (let j = 0; j < p.count; j++) phase[j] = clamp(Math.hypot(p.getX(j), p.getY(j), p.getZ(j)) / 2.86)
    mesh.geometry.computeBoundingSphere()
    mesh.geometry.boundingSphere.radius += 0.25
    return { mesh, p, base, phase }
  })
  return (time, motion) => {
    for (let i = 0; i < all.length; i++) {
      const { mesh, p, base, phase } = all[i],
        a = time * 1.57 + i * 0.84
      mesh.rotation.set(0.052 * sin(a), 0.046 * cos(a * 0.8), 0.035 * sin(a * 0.83))
      if (motion) {
        // Longer central plumes trail the hips, outer plumes fan wide.
        const m = motion,
          side = (i - 4) / 4
        // The centre tail leads a wave of extension. The outer pair
        // folds towards the spine in a sprint, then fans on impact.
        const wave = sin(a * 0.71 - i * 0.47)
        mesh.rotation.x += 0.195 * m.walk + 0.091 * m.bounce + 0.14 * m.air + 0.31 * m.sweep
        mesh.rotation.x += 0.107 * wave * m.walk + m.form.flick * (1 - 0.5 * Math.abs(side))
        mesh.rotation.y += side * (0.4 * m.walk * m.sprint - 0.287 * m.tuck) + 0.198 * wave * m.sweep
        mesh.rotation.z +=
          side * (-0.116 * m.windup - 0.341 * m.lunge - 0.132 * m.attack.snap) + 0.058 * wave * m.air
        mesh.rotation.y += -0.34 * m.bank + 0.14 * m.roll - 0.62 * m.twist + 0.46 * side * m.sweep
        mesh.rotation.z += -0.11 * m.lean + side * (0.08 * m.dash - 0.096 * m.tuck)
      }
      const x = 0.134 * sin(a - 1),
        y = 0.09 * sin(a - 1.6),
        z = 0.19 * cos(a - 1.92)
      for (let j = 0; j < phase.length; j++) {
        const w = phase[j] * phase[j]
        p.setXYZ(j, base[3 * j] + x * w, base[3 * j + 1] + y * w, base[3 * j + 2] + z * w)
      }
      p.needsUpdate = true
    }
  }
}

function foxHand(b, x, z, side, size) {
  b.place(
    x,
    0,
    z,
    0,
    () => {
      b.ball(0, 102, -47, 148, 91, 161, fox, 0, 18)
      for (let j = -2; j <= 2; j++) {
        const d = Math.abs(j),
          thumb = side * j === -2
        const reach = thumb ? -125 : -267 + 18 * d * d
        const width = j * 56
        b.line(
          [
            [width * 0.67, 112, -78],
            [width, 83, reach * 0.71],
            [width * 1.22, 54, reach],
            [width * 1.35, 47, reach - 32],
          ],
          [49, 39, 34, 22],
          amber,
          0,
          12,
          2,
        )
        b.line(
          [
            [width * 1.2, 58, reach - 14],
            [width * 1.38, 52, reach - 55],
            [width * 1.56, 5, reach - 104],
          ],
          [23, 19, 0.4],
          ivory,
          hide,
          9,
          3,
        )
        b.line(
          [
            [width * 0.91, 133, -88],
            [width, 114, reach * 0.67],
            [width * 1.22, 78, reach],
          ],
          [1, 4, 1],
          burnt,
        )
      }
    },
    size,
  )
}

function foxHead(head, mat) {
  const f = new Coat(head, mat)
  const dome = oval(355, 297, 321)
  f.ball(0, 0, 0, 355, 297, 321, (i, j) => tint(fox, 1 + 0.049 * cos(1.645 * i + j * 0.616)), 22, 42)
  for (const s of sides) {
    bristles(f, [s * 229, 83, -88], [s * 219, -151, -13], [s * 169, -122, 63], 136, fox, 27, s)
    bristles(f, [s * 183, -49, -196], [s * 198, -171, -147], [s * 166, -49, 91], 105, ruff, 18, s * 0.413)
    bristles(f, [s * 45, 181, -53], [s * 137, 223, -14], [s * 23, 101, 176], 89, fox, 9, s * 0.83)
    for (let j = 0; j < 5; j++) {
      const dx = s * (223 + 44 * j),
        dz = -168 + 24 * j
      f.lock(
        [dx, 81 + 51 * j, dz],
        [dx + s * 55, 137 + 56 * j, dz - 31],
        [dx + s * 119, 173 + 78 * j, dz + 13],
        23,
        tint(0x331d22, 1 + 0.13 * sin(j)),
        21,
      )
      f.lock(
        [s * (153 + 41 * j), 124 + 47 * j, -117 + 17 * j],
        [s * (177 + 57 * j), 181 + 65 * j, -97 + 18 * j],
        [s * (193 + 64 * j), 264 + 77 * j, -73 + 23 * j],
        21,
        tint(fox, 0.94 + 0.061 * sin(j)),
        21,
      )
    }
  }
  for (const s of sides) {
    // Flattened ears flare into the black markings around the eyes.
    f.lathe(
      0,
      0,
      0,
      [
        [39, 71, 91, 207 * s, -42],
        [106, 137, 156, 254 * s, -12],
        [222, 158, 168, 360 * s, 42],
        [351, 135, 135, 502 * s, 97],
        [523, 76, 108, 629 * s, 130],
        [682, 2, 2, 756 * s, 179],
      ],
      fox,
      0,
      21,
    )
    f.lathe(
      0,
      0,
      0,
      [
        [38, 61, 44, 206 * s, -142],
        [79, 118, 69, 279 * s, -141],
        [178, 152, 62, 384 * s, -112],
        [337, 130, 61, 532 * s, -35],
        [512, 67, 39, 635 * s, 53],
        [639, 1, 1, 731 * s, 145],
      ],
      (i, j) => tint(0x211522, 0.58 + 0.25 * sin(i * 0.7) + 0.095 * j),
      0,
      19,
    )
    // Narrow the lining towards the ear tip and break up the black edge.
    f.line(
      [
        [s * 281, 134, -196],
        [s * 435, 229, -159],
        [s * 552, 344, -92],
        [s * 650, 510, 8],
        [s * 709, 593, 99],
      ],
      [1, 14, 9, 7, 0.6],
      0x473238,
      0,
      9,
      3,
    )
    for (let i = 0; i < 4; i++) {
      const x = 218 + i * 35,
        y = 113 + i * 41
      f.lock(
        [s * (x - 39), y - 23, -103],
        [s * x, y, -135 + i * 10],
        [s * (x + 47), y + 105 + i * 4, -61 + i * 21],
        22,
        fox,
      )
    }
    for (let i = 0; i < 7; i++) {
      const k = i / 6,
        y = 157 - 409 * k,
        d = 72 + 99 * sin(k * PI)
      f.lock(
        [136 * s, y, 11],
        [(236 + d * 0.46) * s, y - 27, -36],
        [(312 + d) * s, y - 90 - 31 * sin(i * 7), 14 + cos(i * 3) * 97],
        78,
        i < 3 ? fox : amber,
      )
    }
    f.ball(176 * s, -95, -128, 173, 165, 190, (_, j) => tint(amber, 0.84 + 0.22 * sin((PI * j) / 13)), 0, 24)
    for (let i = 0; i < 7; i++) {
      const y = -15 - i * 31,
        z = -294 + 1.6 * i * i
      f.lock(
        [s * 136, y + 15, z + 24],
        [s * (226 + 12 * cos(i * 3)), y, z],
        [s * (354 + 39 * sin(i * 8 + s)), y - 22 - 14 * i - 16 * sin(i * 5), z + 81],
        25 + 6 * cos(i),
        i % 3 === 0 ? ruff : amber,
      )
    }
    for (let i = 0; i < 5; i++) {
      const y = -49 - i * 48
      f.lock(
        [98 * s, y, -226],
        [253 * s, y, -198],
        [(356 + cos(i * 5) * 45) * s, y - 64, -134],
        49,
        i % 2 ? amber : ruff,
      )
    }
    // A black wedge over the brow blends directly into the ear lining.
    f.line(
      [
        [s * 54, 42, -310],
        [s * 136, 60, -284],
        [s * 237, 94, -221],
        [s * 328, 144, -142],
        [s * 421, 220, -76],
      ],
      [20, 65, 84, 86, 76],
      ink,
      0,
      18,
      3,
    )
    const arch = (pts) =>
      f.trace(
        dome,
        pts.map(([x, y]) => [x * s, y]),
        5,
        0x762911,
        3,
      )
    arch([
      [36, 181],
      [51, 137],
      [73, 117],
      [114, 100],
    ])
    arch([
      [18, 141],
      [19, 96],
      [28, 74],
      [16, 52],
    ])
    f.line(
      [
        [s * 29, 37, -319],
        [s * 82, 98, -316],
        [s * 159, 138, -286],
        [s * 262, 192, -218],
      ],
      [6, 22, 32, 1],
      amber,
      0,
      12,
      2,
    )
  }
  for (let i = -3; i <= 3; i++) {
    f.lock([i * 71, 139, 14], [i * 69, 226, 11], [i * 91 + 54, 345 - Math.abs(i) * 16, 102], 54, fox)
  }
  // Fox muzzle. Narrow at the nose, widening towards the cheek creases.
  // The upper lip rolls upwards beside the two long fangs.
  f.back(
    [
      [-539, -64, 34, 28],
      [-522, -65, 92, 48],
      [-505, -61, 153, 66],
      [-461, -58, 181, 74],
      [-419, -52, 198, 83],
      [-379, -43, 214, 87],
      [-310, -38, 243, 96],
      [-177, -48, 278, 108],
    ],
    (i, j) => tint(amber, 1.01 - 0.1 * cos((i * TAU) / 32) - j * 0.009),
    22,
    32,
  )
  for (const s of sides) {
    // Whisker pads, nasal furrows and the fold under the eye.
    f.ball(s * 89, -77, -437, 104, 57, 78, ruff, 22, 28)
    for (let i = 0; i < 3; i++) {
      const y = -56 - i * 18,
        x = 89 + i * 11
      f.ball(s * x, y, -512, 4, 3, 5, burnt)
      f.line(
        [
          [s * x, y, -512],
          [s * (x + 41), y + 5, -505],
          [s * (192 + i * 9), y + 11, -465],
          [s * (248 + i * 27), y + 7, -409],
        ],
        [2, 3.8, 2, 0.2],
        0x883319,
        0,
        7,
        3,
      )
      f.line(
        [
          [s * (173 + i * 4), -15 - i * 12, -434],
          [s * (207 + i * 8), -6 - i * 21, -384],
          [s * (246 + i * 17), 3 - i * 24, -333],
          [s * (299 + i * 27), 10 - i * 26, -284],
        ],
        [0.2, 3, 3.7, 0.2],
        burnt,
        0,
        6,
        3,
      )
      f.lock(
        [s * (186 + i * 12), -56 - i * 53, -209],
        [s * (287 + i * 13), -43 - i * 53, -267],
        [s * (473 + i * 21), -78 - i * 74, -203],
        46,
        i === 1 ? ruff : amber,
        21,
      )
    }
    for (let i = 0; i < 2; i++)
      f.line(
        [
          [s * (3 + i * 8), 37 - i * 12, -409 - i * 22],
          [s * (38 + i * 3), 34 - i * 12, -411 - i * 22],
          [s * (72 + i * 3), 22 - i * 10, -415 - i * 19],
        ],
        [1, 3.2, 0.2],
        burnt,
        0,
        6,
        3,
      )
  }
  nose(f, 0, -13, -533, 2.03, ink)
  f.line(
    [
      [0, -28, -542],
      [0, -67, -540],
      [0, -109, -530],
    ],
    [5, 4, 7],
    ink,
  )
  // The throat stays behind the moving tongue and lower row of teeth.
  f.ball(0, -212, -333, 189, 147, 153, 0x2a101c, 0, 36)
  const lip = (a) => [189 * sin(a), -110 - 26 * sin(2 * Math.abs(a)) + 37 * sin(a) ** 4, -337 - 183 * cos(a)]
  for (const s of sides) {
    f.line(
      array(20, (i) => lip(s * i * 0.079)),
      array(20, (i) => 10 + (7 * i) / 19),
      0x31111a,
      0,
      12,
    )
    f.line(
      [
        [s * 163, -117, -424],
        [s * 189, -71, -366],
        [s * 211, -82, -337],
        [s * 236, -141, -300],
      ],
      [3, 11, 6, 0.2],
      burnt,
      0,
      9,
      4,
    )
  }
  const jaw = mm(head, 0, -205, -189),
    j = new Coat(jaw, mat)
  j.back(
    [
      [-326, -65, 30, 17],
      [-309, -71, 103, 34],
      [-273, -67, 135, 44],
      [-131, -49, 173, 68],
      [-38, -32, 158, 103],
      [62, 0, 88, 73],
    ],
    amber,
    22,
    28,
  )
  j.ball(0, -29, -157, 157, 59, 158, 0x542131, 0, 28)
  j.ball(0, -21, -259, 93, 35, 57, 0xb54156, 22, 22)
  j.line(
    [
      [0, -8, -313],
      [0, -23, -316],
      [0, -39, -308],
    ],
    [1, 3, 1],
    0x742137,
  )
  j.line(
    array(29, (i) => {
      const a = PI * (i / 28 - 0.5)
      return [164 * sin(a), -48 + 61 * sin(a) ** 2, -127 - 195 * cos(a)]
    }),
    13,
    0x34111f,
    0,
    12,
  )
  j.line(
    array(29, (i) => {
      const a = PI * (i / 28 - 0.5)
      return [154 * sin(a), -41 + 61 * sin(a) ** 2, -127 - 193 * cos(a)]
    }),
    14,
    0x732f33,
    0,
    12,
  )
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.224
    const [x, y, z] = lip(a),
      canine = Math.abs(i) === 4
    const h = canine ? 136 : 46 + 6 * cos(i * 3.1)
    f.line(
      [
        [x, y, z],
        [x * 0.993, y - h * 0.23, z - 6],
        [x * 0.93, y - h * 0.68, z + 1],
        [x * 0.84, y - h, z + 13],
      ],
      [canine ? 24 : 20, canine ? 21 : 17, canine ? 13 : 9, 0.65],
      (_, j) => tint(ivory, [0.65, 0.88, 1, 1.04][j]),
      0,
      12,
    )
    if (i === 6) continue
    const u = a + 0.112,
      lower = 152 * sin(u),
      reach = -127 - 187 * cos(u),
      base = -46 + 59 * sin(u) ** 2
    const len = Math.abs(u) > 1 && Math.abs(u) < 1.2 ? 80 : 43
    j.line(
      [
        [lower, base - 3, reach],
        [lower, base + 11, reach - 5],
        [lower * 0.962, base + len, reach + 2],
      ],
      [17, 13, 0.6],
      (_, j) => tint(ivory, [0.67, 0.93, 1][j]),
      0,
      10,
    )
  }
  j.finish()
  f.finish()
  const eyes = []
  for (const s of sides) {
    const hinge = mm(head, s * 135, 72, -343),
      e = new Coat(hinge, mat)
    const surface = (x, y) => 0.3 * s * x + 0.0025 * x * x + 0.0024 * y * y - 29
    patch(e, surface, 0, 0, 95, 54, 0.36 * s, 0.49, ink, 1)
    patch(e, surface, 0, 0, 79, 44, 0.36 * s, 0.38, ivory, 4, skin)
    patch(e, surface, -s * 7, -7, 42, 38, 0.24 * s, 0.46, 0x521209, 7)
    patch(e, surface, -s * 7, -6, 37, 35, 0.24 * s, 0.45, 0xf22712, 10)
    patch(e, surface, -s * 7, -18, 28, 21, 0.19 * s, 0.45, 0xff6214, 12, skin)
    patch(e, surface, -s * 7, -8, 8, 33, 0, 0.67, ink, 14)
    e.ball(4, 1, surface(4, 1) - 17, 5, 5, 2, ivory, skin)
    e.ball(-19, -24, surface(-19, -24) - 17, 2, 2, 1, ivory, skin)
    e.finish()
    eyes.push(hinge)
  }
  return (v, blink, time) => {
    jaw.rotation.x = -0.162 - 0.38 * v - 0.041 * sin(3.21 * time)
    for (const eye of eyes) eye.scale.y = 0.98 - 0.86 * blink
  }
}

function kurama(root, mat) {
  const body = mm(root),
    coat = new Coat(body, mat),
    legs = new Coat(root, mat)
  const tails = foxTails(mm(body, 0, 1430, 922), mat)
  coat.back(
    [
      [-1167, 1450, 166, 256],
      [-973, 1499, 399, 379],
      [-697, 1580, 483, 452],
      [-461, 1582, 422, 423],
      [-136, 1522, 342, 334],
      [248, 1458, 289, 281],
      [544, 1424, 344, 322],
      [864, 1405, 376, 365],
      [1092, 1379, 259, 245],
      [1171, 1361, 98, 134],
    ],
    fox,
    0,
    30,
  )
  coat.line(
    [
      [0, 1407, -651],
      [0, 1662, -796],
      [0, 1777, -1017],
      [0, 1820, -1192],
    ],
    [393, 402, 321, 246],
    fox,
    0,
    25,
    3,
  )
  coat.ball(0, 1521, -961, 408, 371, 235, amber, 22, 32)
  // Layer a narrow ruff along the breastbone and the high and low
  // contours of the haunch. The outer locks grow towards the tail.
  for (const s of sides) {
    bristles(coat, [s * 159, 1866, -919], [s * 219, 1787, -312], [s * 72, 169, 318], 156, fox, 27, s)
    bristles(coat, [s * 322, 1518, -972], [s * 321, 1632, -572], [s * 184, -38, 216], 239, fox, 31, 0.381 * s)
    bristles(coat, [s * 57, 1237, -1049], [s * 312, 1395, -1013], [s * 93, -203, -24], 144, amber, 23, s)
    bristles(coat, [s * 214, 1433, 443], [s * 239, 1495, 861], [s * 134, 24, 237], 161, fox, 23, s)
    bristles(legs, [s * 479, 975, -644], [s * 541, 599, -769], [s * 38, 36, 151], 142, fox, 18, s)
    bristles(legs, [s * 403, 1064, 784], [s * 355, 1344, 793], [s * 97, 7, 186], 212, fox, 23, s)
    coat.line(
      [
        [s * 477, 1356, -663],
        [s * 408, 1372, -414],
        [s * 304, 1396, -95],
        [s * 236, 1381, 214],
      ],
      [101, 86, 42, 18],
      0xd34c0b,
      0,
      17,
      4,
    )
    legs.line(
      [
        [s * 438, 1384, -843],
        [s * 512, 1221, -856],
        [s * 542, 1037, -793],
        [s * 507, 918, -710],
      ],
      [103, 116, 69, 34],
      0xdf5b0d,
      0,
      18,
      4,
    )
    legs.line(
      [
        [s * 347, 1374, 553],
        [s * 433, 1184, 541],
        [s * 511, 939, 644],
        [s * 501, 818, 793],
      ],
      [118, 144, 122, 41],
      fox,
      0,
      17,
      4,
    )
    legs.line(
      [
        [s * 486, 764, -782],
        [s * 521, 547, -988],
        [s * 544, 387, -1106],
        [s * 571, 209, -1190],
      ],
      [131, 92, 42, 23],
      fox,
      0,
      17,
      4,
    )
    for (let i = 0; i < 11; i++) {
      const u = i / 10
      const x = s * (437 - 143 * u),
        y = 1446 - 124 * u,
        z = -607 + 917 * u
      coat.lock(
        [x * 0.813, y, z],
        [x * 1.084, y - 111, z + 81],
        [x * 1.124, y - 186, z + 228],
        69,
        tint(fox, 0.991 - 0.152 * cos(i * 0.84)),
        21,
      )
    }
  }
  for (const s of sides) {
    const x = s * 402
    coat.ball(x, 1506, -706, 247, 366, 363, fox, 0, 22)
    coat.ball(s * 213, 1417, -984, 257, 203, 209, amber, 0, 24)
    for (let i = 0; i < 8; i++) {
      const u = i / 7,
        x = 14 + u * 352,
        y = 1341 + u * 55 + 21 * sin(i * 4 + s)
      coat.lock(
        [s * x * 0.83, y + 147, -1090],
        [s * (x + 15 * cos(i * 3)), y + 32, -1162 + u * 40],
        [s * (x * 1.24 + 31 + 30 * sin(i * 3.7)), y - 142 + 57 * sin(i * 4.2 + s), -1127 + 61 * u],
        57 + 11 * sin(i * 4.6 + s),
        i % 3 === 0 ? ruff : amber,
      )
    }
    for (let i = 0; i < 6; i++)
      coat.lock(
        [x * 0.49, 1520 + i * 37, -818 + i * 97],
        [x * (1.12 - 0.082 * i), 1605 + i * 53, -801 + i * 85],
        [s * (697 - i * 52), 1584 + i * 92, -752 + i * 102],
        105,
        fox,
      )
    for (let i = 0; i < 6; i++)
      coat.lock(
        [s * (46 + i * 48), 1474, -1040],
        [s * (50 + i * 50), 1337 + i * 19, -1120],
        [s * (81 + i * 56), 1058 + i * 26 + 32 * sin(i * 5 + s), -1118 + 27 * cos(i * 5)],
        61,
        amber,
      )
    legs.lathe(
      0,
      0,
      0,
      [
        [72, 89, 108, s * 577, -1228],
        [209, 105, 117, s * 563, -1137],
        [490, 117, 171, s * 499, -920],
        [697, 173, 199, s * 478, -735],
        [867, 163, 167, s * 485, -604],
        [946, 157, 196, s * 491, -593],
        [1202, 214, 238, s * 480, -729],
        [1457, 232, 272, x, -739],
        [1610, 142, 169, x, -681],
      ],
      fox,
      0,
      20,
    )
    legs.line(
      [
        [s * 519, 518, -853],
        [s * 592, 710, -668],
        [s * 615, 1006, -553],
      ],
      [49, 84, 18],
      amber,
      0,
      12,
      2,
    )
    foxHand(legs, s * 571, -1201, s, 1.09)
    legs.lathe(
      0,
      0,
      0,
      [
        [75, 89, 101, s * 514, 915],
        [166, 87, 116, s * 514, 950],
        [329, 95, 113, s * 532, 1089],
        [535, 109, 129, s * 529, 1225],
        [630, 111, 135, s * 523, 1221],
        [784, 161, 189, s * 474, 961],
        [920, 189, 210, s * 429, 710],
        [1044, 215, 269, s * 391, 629],
        [1259, 272, 351, s * 331, 682],
        [1458, 229, 299, s * 286, 809],
        [1579, 156, 206, s * 274, 856],
        [1651, 79, 141, s * 239, 871],
      ],
      fox,
      0,
      22,
    )
    foxHand(legs, s * 508, 921, s, 0.98)
  }
  legs.finish().name = 'paws'
  coat.finish()
  const head = mm(body, 0, 1794, -1285),
    snarl = foxHead(head, mat)
  head.scale.set(1.09, 1.09, 1.06)
  return (time, a, v, g, blink, motion, response) => {
    const breath = sin(1.76 * time)
    body.scale.y = 1 + 0.012 * breath
    head.rotation.set(
      -0.087 + 0.031 * breath - 0.048 * a + 0.065 * v + (response?.pitch || 0),
      0.77 * g,
      0.031 * sin(1.31 * time) + (response?.roll || 0),
      'YXZ',
    )
    if (motion) balanceHead(head, motion, 0.73)
    snarl(motion ? clamp(v + 0.781 * motion.attack.open) : v, blink, time)
    tails(time, motion)
  }
}

export function createBeast(parent, mat, person) {
  const root = group(parent)
  root.name = person.name || person.character
  const pose = summons[person.character]
    ? summonBody(root, mat, person.character)
    : { akamaru, pakkun, tonton, kamatari, kurama }[person.character](root, mat)
  stipple(root, person.character)
  const respond = beastExpression(person.character)
  let attention = 0,
    voice = 0,
    look = 0
  function update(t, dt, talking = false, speech = null, glance = 0, motion = null) {
    const gaze = Number.isFinite(glance) ? glance : 0
    // Combat and summoned allies drive the jaw from their own attack track.
    if (!motion && !(talking && typeof speech === 'number')) {
      const r = respond(t, dt, talking, speech, gaze, person.lineIndex)
      pose(t, r.attention, r.speech, r.look, r.blink, null, r)
      return
    }
    const relax = 1 - Math.exp(-7 * dt)
    attention += ((talking ? 1 : 0) - attention) * relax
    look += (clamp(gaze, -0.68, 0.68) - look) * relax
    const open = typeof speech === 'number' ? speech : (speech?.open ?? 0)
    voice += (clamp(talking ? open : 0) - voice) * (1 - Math.exp(-24 * dt))
    const blink = clamp(1 - Math.abs(sin(t * 0.94 + 0.21 * sin(2.07 * t))) * 12)
    pose(t, attention, voice, look + 0.089 * (1 - attention) * sin(t * 0.88), blink, motion)
  }
  function dispose() {
    root.removeFromParent()
    root.traverse((o) => o.geometry?.dispose())
  }
  update(0, 0)
  return { root, update, dispose }
}
