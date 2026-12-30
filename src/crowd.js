import { streetActivity } from './streetActivity.js'
import { observe, poseClock, turnToward } from './streetMotion.js'
import { extraParts } from './v4Anatomy.js'
import { stowedTools } from './implements.js'
import { poise } from './poise.js'
import { fitLayer } from './softSeams.js'
import { bendRings } from './jointSkin.js'
import * as castCloth from './castCloth.js'
import { headProfile } from './castHeads.js'
import { routine } from './routines.js'
import * as gaiters from './gaiters.js'
import * as gesture from './gestures.js'
import { residents } from './encounters.js'
import { keepsake } from './keepsakes.js'
import { face, locks } from './portraits.js'
import { teenLocks, teenScale, ties } from './genin.js'
import { neighbor } from './neighbors.js'
import { streetProfile } from './villager.js'
import { thigh, shank, footwear, hand as streetHand, jointed, hanging } from './streetFigure.js'
import { streetOutfit, streetArm, streetForearm } from './streetGarments.js'
import { workshopTool } from './workshopTools.js'
import { vendor } from './shopkeepers.js'
import { expression, features } from './expressions.js'
import { carries, manners, attachItem } from './manners.js'
import { outfit, arm, parcel, tailor, tradeItem } from './costumes.js'
import * as T from 'three'
import { V, Batch, group, clamp, sin, cos, PI, TAU, array, tint, mix, CLOTH, METAL } from './geo.js'
import { deck } from './village.js'

// Each palette defines a different layered outfit, down to its lining and obi.
const wardrobes = [
  [0x617249, 0x263244, 0x9d3021, 0x251c20], // sentry
  [0xa63431, 0x461e33, 0xdd9c45, 0x281a1c], // flower seller
  [0x364e62, 0x272433, 0xb58655, 0x3e261c], // porter
  [0x815e47, 0x393133, 0x38545c, 0x938a7e], // elder
  [0x385971, 0x212433, 0xb24828, 0x241d28], // scout
  [0x467c78, 0x2d3747, 0xc45c35, 0x4a2d24], // tea merchant
  [0xbf8846, 0x39303a, 0x63322d, 0x2d2123], // artisan
  [0x674467, 0x312438, 0xcea363, 0x311922], // festival dress
  [0x833e28, 0x202437, 0x3b414a, 0x47261d], // courier
  [0x5c6954, 0x283547, 0xdbc38a, 0x26202b], // apothecary
]
const hairMat = 21,
  skinMat = 22,
  leather = 23,
  bronze = 0xad7c3e,
  ivory = 0xe6cc9c,
  ink = 0x171929,
  hide = 0x4b3329
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
  sq = (x) => x * x,
  abs = Math.abs
const rnd = (i) => 0.5 + 0.5 * sin(i * 31.63 + sin(i * 3.23) * 12)
function appearance(id, resident = undefined) {
  if (resident?.legend) {
    const { character, stance } = resident
    return {
      id,
      k: 0,
      legend: true,
      poise: poise(character),
      character,
      stance,
      resident: resident.id,
      ninja: true,
      old: false,
      stride: 1.161,
      regional: true,
      ...headProfile(character),
      ...castCloth.bodyProfile(character),
    }
  }
  let k = resident?.kind ?? (id * 7 + Math.floor(id / 10) * 5 + (id >= 20 ? 3 : 0)) % 10,
    [top, pants, obi, hair] = wardrobes[k]
  if (resident) {
    const palette = [
      [0x663141, 0x242530, 0xdda04e, 0x632520],
      [0x463c44, 0x272735, 0xbfb9a6, 0x918978],
      [0x286358, 0x212c39, 0xd18c33, 0x301c16],
      [0x484e2a, 0x262c36, 0xc05839, 0x211d1c],
      [0x425584, 0x302544, 0xf5c775, 0x583128],
      [0x733d31, 0x312c29, 0xdaa863, 0x967243],
    ]
    ;[top, pants, obi, hair] = palette[resident.id - 1]
  }
  const slim = resident?.id === 3 || [1, 4, 5, 7, 9].includes(k),
    ninja = [0, 4, 8].includes(k),
    old = k === 3 || resident?.id === 2
  const skin = [0xc78965, 0xd18d67, 0xd49973, 0xb87a54, 0xd69b74][Math.floor(rnd(id + 48) * 4.999)]
  if (resident?.character) {
    const character = resident.character
    const [skin, top, pants, obi, hair, iris, scale, shoulder, waist] = {
      sakura: [0xf2c8a9, 0x972934, 0xe5c6bc, 0x43252a, 0xffacb2, 0x4ab79a, 0.956, 0.151, 0.137],
      naruto: [0xf1c29f, 0x31313a, 0xe47129, 0xcf4834, 0xffcc45, 0x48aedb, 0.997, 0.183, 0.156],
      sasuke: [0xebc2a9, 0xaaa9b4, 0x282731, 0x6a5875, 0x20232b, 0x26202c, 1.023, 0.18, 0.15],
    }[character]
    return {
      id,
      k,
      character,
      teen: character === 'naruto',
      resident: resident.id,
      skin,
      slim: character === 'sakura',
      ninja: true,
      old: false,
      pants,
      obi,
      top,
      hair,
      iris,
      scale,
      shoulder,
      waist,
      stride: 1.161,
    }
  }
  return {
    id,
    k,
    resident: resident?.id,
    skin,
    slim,
    ninja,
    old,
    pants,
    obi,
    top: tint(top, 0.87 + 0.23 * rnd(id + 5)),
    hair: tint(hair, 0.84 + 0.34 * rnd(id + 11)),
    scale: (slim ? 0.922 : old ? 0.935 : 0.977) + 0.092 * rnd(id - 3),
    shoulder: (slim ? 0.163 : 0.19) + 0.014 * rnd(id + 17),
    waist: slim ? 0.143 : old ? 0.184 : 0.165,
    stride: (old ? 0.96 : ninja ? 1.31 : slim ? 1.049 : 1.16) + 0.103 * rnd(id + 27),
    iris: [0x683c22, 0x462e1b, 0x3f4543, 0x553139][(id * 3) % 4],
  }
}
function arc(b, line, r, c, m = CLOTH, n = 6) {
  b.pipe(
    line.map((p) => V(...p)),
    r,
    c,
    m,
    n,
  )
}
function rim(b, y, w, d, h, c, n, m = CLOTH) {
  b.lathe(
    0,
    y,
    0,
    [
      [-h * 0.5, w, d],
      [h * 0.5, w, d],
    ],
    c,
    m,
    n,
  )
}
// Biased rings and small changes in the weave trace tension and compression around the joints.
function cloth(b, rows, color, n, wrinkle = 0.006, m = CLOTH) {
  b.lathe(
    0,
    0,
    0,
    rows,
    (k, j) => tint(color, rows[j][5] ?? 1),
    m,
    n,
    (p, a, j) => {
      const q =
        wrinkle *
        (0.75 * sin(7 * a + j * 0.61) + 0.48 * cos(4 * a - j * 1.35) + 0.271 * sin(11 * a + 0.57 * j))
      p.x += q * sin(a)
      p.z += q * cos(a)
      p.y += wrinkle * (0.97 * sin(2 * a + j * 1.33) + 0.45 * sin(5 * a - j * 0.79))
    },
  )
}
function forearm(b, v, s) {
  const { ninja, top, pants, skin, n, hi, mid, k, slim, obi } = v
  const tight = ninja || k === 2 || k === 6
  const c = tight ? (ninja ? pants : skin) : top
  const r = tight ? 0.043 : slim ? 0.072 : 0.065
  const cuff = tight ? hide : tint(top, 0.54)
  const sleeve = [
    [-0.264, r * 0.79, r * 0.89],
    [-0.244, r, r * 1.14],
    [-0.22, r * 0.89, r * 1.05, 0, 0, 0.68],
    [-0.201, r * 0.917, r * 1.082],
    [-0.179, r * 1.06, r * 1.14, 0, 0, 0.88],
    [-0.156, r, 0.061],
    [-0.115, 0.061, 0.071],
    [-0.093, 0.069, 0.074],
    [-0.074, 0.064, 0.069, 0, 0, 0.74],
    [-0.061, 0.071, 0.074],
    [-0.044, 0.065, 0.071],
    [-0.026, 0.061, 0.068, 0, 0, 0.71],
    [-0.014, 0.06, 0.073],
    [0.018, 0.059, 0.065],
    [0.048, 0.033, 0.041],
  ]
  cloth(
    b,
    hi ? sleeve : sleeve.filter((_, i) => [0, 1, 7, 9, 13, 14].includes(i)),
    c,
    n,
    tight ? 0.002 : 0.008,
    c === skin ? skinMat : CLOTH,
  )
  if (tight && mid) {
    for (let i = 0; i < (hi ? 7 : 1); i++) {
      const h = hi ? 0.021 : 0.097
      let r = 0.052 + 0.0033 * i
      const color = tint(ivory, 0.76 + 0.14 * cos(4.4 * i))
      b.lathe(
        0,
        -0.224 + 0.016 * i,
        0,
        [
          [0, r],
          [0.004, r + 0.001],
          [h, r + 0.004],
        ],
        (j, k) => tint(color, k === 0 ? 0.73 : 0.97 + 0.077 * cos(2.6 * j)),
        CLOTH,
        n,
        (p, a) => (p.y += 0.008 * sin(a + 1.31 * i)),
      )
    }
    if (ninja)
      b.place(0.055 * s, -0.162, 0, [0, s * 1.57, -s * 0.104], () => {
        b.box(0, 0, 0, 0.076, 0.143, 0.021, ink, 0.011, leather)
        b.box(0, 0, 0.009, 0.054, 0.112, 0.018, 0x596068, 0.009, METAL)
        if (hi) {
          b.box(0, 0, 0.016, 0.018, 0.099, 0.009, 0x333e47, 0.004, METAL)
          for (let i of [-1, 1])
            for (let t of [-1, 1]) b.ball(0.023 * i, t * 0.041, 0.019, 0.004, 0.004, 0.003, bronze, METAL, 6)
        }
      })
  }
  rim(b, -0.233, r + 0.005, r * 1.15 + 0.004, 0.036, cuff, n)
  if (mid && !tight) rim(b, -0.235, r + 0.007, r * 1.15 + 0.006, 0.009, obi, n)
  if (hi) {
    for (let j of [-1, 1])
      rim(b, -0.233 + j * 0.017, r + 0.006, r * 1.15 + 0.005, 0.004, tint(cuff, 0.7), n, leather)
    if (!tight)
      for (let k = 0; k < 8; k++) {
        let a = (k * TAU) / 8
        b.pipe(
          [
            V((r + 0.005) * cos(a), -0.229, (r * 1.15 + 0.006) * sin(a)),
            V((r + 0.006) * cos(a + 0.14), -0.233, (r * 1.15 + 0.006) * sin(a + 0.14)),
            V((r + 0.005) * cos(a + 0.26), -0.227, (r * 1.15 + 0.006) * sin(a + 0.26)),
          ],
          0.0023,
          tint(obi, 0.74),
          CLOTH,
          4,
        )
      }
  }
}
function palm(b, v, s) {
  const { ninja, skin, hi, mid, k, resident } = v
  const mitt = ninja ? ink : skin,
    m = ninja ? leather : skinMat
  b.lathe(
    0,
    0,
    0,
    [
      [-0.094, 0.013, 0.029],
      [-0.08, 0.021, 0.041],
      [-0.06, 0.023, 0.042],
      [-0.034, 0.024, 0.038],
      [-0.016, 0.025, 0.031],
      [0.007, 0.027, 0.029],
      [0.03, 0.031, 0.033],
    ],
    (i, j) => tint(mitt, j === 0 ? 0.7 : j === 1 ? 0.96 : 1),
    m,
    hi ? 16 : 8,
  )
  if (!mid) {
    b.ball(0, -0.099, 0, 0.026, 0.046, 0.039, skin, skinMat, 6)
    return
  }
  const holds = resident
    ? (s > 0 && [1, 2, 4, 5].includes(resident)) || (s < 0 && [3, 5, 6].includes(resident))
    : k === 2 || v.workshop === 'fishing' || (s === 1 && carries(v))
  if (hi && ninja) {
    b.place(0.023 * s, -0.054, 0, s * 1.57, () => {
      b.box(0, 0, 0, 0.058, 0.044, 0.008, 0x454954, 0.006, METAL)
      for (let j of [-1, 1]) b.ball(j * 0.021, 0, 0.005, 0.004, 0.004, 0.002, bronze, METAL, 5)
    })
  }
  const first = b.p.length
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 0.0196,
      len = [0.068, 0.074, 0.068, 0.052][i]
    const y = -0.076 + sq(i - 1) * 0.0019
    const r = 0.0115 - i * 0.00066,
      curl = holds ? 1.64 : 0.37 + 0.121 * i
    let pts = [V(0.007 * s, y + 0.012, z), V(0.009 * s, y - 0.005, z)]
    for (let j = 0; j < 3; j++) {
      let t = curl * [0.232, 0.784, 1.56][j],
        d = len * [0.4, 0.344, 0.256][j]
      pts.push(
        pts
          .at(-1)
          .clone()
          .add(V(-s * d * sin(t), -d * cos(t), d * (i - 1.5) * 0.047)),
      )
    }
    b.pipe(
      pts,
      [1.15, 1, 0.883, 0.805, 0.595].map((k) => r * k),
      skin,
      skinMat,
      hi ? 8 : 5,
    )
    if (ninja)
      b.pipe(
        pts.slice(0, 3),
        [1.23, 1.15, 1.046].map((k) => k * r),
        0x212739,
        leather,
        hi ? 8 : 4,
      )
    if (hi) {
      const u = pts.at(-1)
      b.ball(u.x, u.y, u.z, r * 0.66, r * 0.73, r * 0.775, tint(skin, 0.89), skinMat, 7)
      if (v.street && !holds) {
        const nail = u.clone().lerp(pts[3], 0.35)
        const t = curl * 1.56
        b.place(nail.x + s * r * 0.71 * cos(t), nail.y - r * 0.71 * sin(t), nail.z, [0,0,-s*t],
          () => b.ball(0,0,0,0.0015,0.006,0.0048,tint(skin,1.14),skinMat,6))
      }
      const q = pts[3]
      b.ball(q.x, q.y, q.z, r * 0.84, r * 0.807, r * 0.823, tint(skin, 1.02), skinMat, 6)
    }
  }
  b.digits ??= []
  b.digits.push({ first, end: b.p.length, s, holds })
  const base = V(-s * 0.026, -0.058, -0.05)
  b.pipe(
    [
      V(0, -0.024, -0.019),
      V(-s * 0.017, -0.042, -0.035),
      base,
      V(-s * 0.04, -0.079, holds ? -0.021 : -0.047),
    ],
    [0.019, 0.016, 0.014, 0.009],
    skin,
    skinMat,
    hi ? 9 : 5,
  )
  if (ninja)
    b.pipe(
      [V(0, -0.023, -0.019), V(-s * 0.017, -0.042, -0.035), base],
      [0.024, 0.019, 0.015],
      ink,
      leather,
      8,
    )
}
function leg(b, v, s) {
  const { pants, n, hi, mid, ninja } = v
  const profile = [
    [-0.466, 0.064, 0.071],
    [-0.423, 0.081, 0.079],
    [-0.389, 0.095, 0.1],
    [-0.374, 0.081, 0.092, 0, 0, 0.71],
    [-0.341, 0.091, 0.092],
    [-0.308, 0.079, 0.087, 0, 0, 0.82],
    [-0.274, 0.101, 0.108],
    [-0.215, 0.094, 0.108],
    [-0.129, 0.093, 0.106],
    [-0.081, 0.088, 0.101, 0, 0, 0.87],
    [-0.023, 0.081, 0.099],
    [0.046, 0.075, 0.09],
  ]
  cloth(b, hi ? profile : profile.filter((_, i) => [0, 2, 6, 8, 11].includes(i)), pants, n, 0.008)
  if (mid && ninja && s > 0) {
    if (hi) {
      for (let i = 0; i < 6; i++)
        b.lathe(
          0,
          -0.26 + 0.016 * i,
          0,
          [
            [0, 0.106, 0.12],
            [0.006, 0.11, 0.123],
            [0.028, 0.111, 0.125],
          ],
          (a, j) => tint(ivory, j === 0 ? 0.641 : 0.818 + 0.09 * cos(i * 3.1)),
          CLOTH,
          n,
          (p, a) => (p.y += 0.009 * cos(a * 2.03 + i * 0.724)),
        )
    } else rim(b, -0.214, 0.116, 0.133, 0.091, ivory, n)
    rim(b, -0.221, 0.119, 0.135, 0.033, hide, n, leather)
    b.place(0.113, -0.203, 0.011, 1.42, () => parcel(b, v, 0.119, 0.182, 0.065))
  }
}
function shin(b, v, s) {
  const { pants, obi, n, hi, mid, ninja, k } = v
  let rows = [
    [-0.415, 0.046, 0.052],
    [-0.339, 0.048, 0.057],
    [-0.221, 0.062, 0.07],
    [-0.172, 0.076, 0.083, 0, 0.008],
    [-0.131, 0.079, 0.084],
    [-0.114, 0.088, 0.091],
    [-0.096, 0.074, 0.077, 0, 0, 0.72],
    [-0.074, 0.095, 0.093],
    [-0.043, 0.089, 0.092],
    [-0.022, 0.076, 0.082, 0, 0, 0.78],
    [0.016, 0.082, 0.09],
    [0.053, 0.066, 0.059],
  ]
  cloth(b, hi ? rows : rows.filter((_, i) => [0, 3, 7, 11].includes(i)), pants, n, 0.006)
  if (hi) {
    for (let j = 0; j < 5; j++) {
      let r = 0.069 + j * 0.0067
      b.lathe(
        0,
        -0.259 + 0.022 * j,
        0,
        [
          [0, r],
          [0.006, r + 0.002],
          [0.038, r + 0.006],
        ],
        (i, l) =>
          tint(ninja ? ivory : tint(obi, k === 2 ? 1 : 0.74), (l ? 0.89 : 0.51) + 0.097 * sin(3.43 * j)),
        CLOTH,
        12,
        (p, a) => (p.y += 0.012 * sin(a + j * 0.64)),
      )
    }
  } else
    b.lathe(
      0,
      0,
      0,
      [
        [-0.264, 0.069],
        [-0.138, 0.097],
      ],
      ninja ? ivory : obi,
      CLOTH,
      n,
    )
  cloth(
    b,
    [
      [-0.4, 0.055, 0.064],
      [-0.36, 0.058, 0.068],
      [-0.267, 0.075, 0.082],
      [-0.248, 0.08, 0.084],
    ],
    ninja ? ink : hide,
    n,
    0.002,
    leather,
  )
  if (mid) {
    rim(b, -0.258, 0.081, 0.09, 0.02, ninja ? hide : tint(obi, 0.72), n, leather)
    if (ninja) {
      if (hi) {
        for (let period of [0.029, 0.075]) rim(b, -period, 0.094, 0.1, 0.015, hide, n, leather)
        b.box(0, -0.019, -0.109, 0.016, 0.087, 0.013, 0x454d55, 0.006, METAL)
      }
      b.ball(0, -0.026, -0.079, 0.063, 0.078, 0.034, ink, leather, hi ? 12 : 8)
      b.ball(0, -0.023, -0.091, 0.056, 0.066, 0.026, 0x3e454b, leather, hi ? 14 : 6)
    }
  }
}
function shoe(b, v, s) {
  const { mid, hi, n, ninja, pants, skin } = v
  b.lathe(
    0,
    0,
    0,
    [
      [-0.094, 0.058, 0.137, 0, -0.057],
      [-0.074, 0.064, 0.141, 0, -0.06],
      [-0.068, 0.061, 0.134, 0, -0.057],
    ],
    ink,
    leather,
    n,
  )
  b.lathe(
    0,
    0,
    0,
    [
      [-0.077, 0.063, 0.131, 0, -0.056],
      [-0.046, 0.062, 0.116, 0, -0.05],
      [-0.015, 0.051, 0.081, 0, -0.013],
      [0.057, 0.05, 0.058],
    ],
    ninja ? ink : pants,
    CLOTH,
    n,
  )
  if (mid) {
    b.box(0, -0.042, -0.119, 0.121, 0.046, 0.059, ninja ? hide : ink, 0.009, leather)
    if (hi) {
      for (let i of [-1, 1]) {
        arc(
          b,
          [
            [i * 0.059, -0.069, -0.141],
            [i * 0.047, -0.021, -0.131],
            [i * 0.024, -0.017, -0.122],
          ],
          0.0033,
          tint(ninja ? ivory : hide, 0.67),
          leather,
          4,
        )
        b.ball(i * 0.054, -0.032, -0.135, 0.006, 0.006, 0.005, bronze, METAL, 6)
      }
      rim(b, 0.013, 0.056, 0.072, 0.022, ninja ? hide : ink, n, leather)
    }
    if (hi)
      for (let i = 0; i < 5; i++)
        b.ball(0.022 * s * (i - 2), -0.056, -0.174 + 0.004 * i, 0.012, 0.014, 0.022, skin, skinMat, 8)
  }
}
// A resident is baked into a single mesh. A controllable shinobi uses
// the same profile and geometry recipes but keeps separate articulated
// parts so its clones can move their shoulders and legs independently.
const layer = (name, draw) => (b, v, side) => {
  const first = b.p.length
  draw(b, v, side)
  fitLayer(b, first, name, side, v.playable)
}
const jacketArm = layer('arm', arm),
  jacketCuff = layer('forearm', gesture.sleeve)
const casualCuff = layer('forearm', forearm),
  casualLeg = layer('leg', leg),
  casualShin = layer('shin', shin)
const teamLeg = layer('leg', gaiters.leg),
  teamShin = layer('shin', gaiters.shin)
const streetLeg = jointed('leg', thigh),
  streetShin = jointed('shin', shank)
const gripping = (v, s) => (v.workshop ? s > 0 || v.workshop === 'fishing' : s > 0 && carries(v) && !v.playable)
const relaxed = (b, v, s) => streetHand(b, v, s, gripping(v, s))
function costumeParts(v, rig, part, finishFace) {
  part(rig.head, face)
  const faceEnd = finishFace?.()
  part(rig.head, v.teen ? teenLocks : locks)
  part(rig.chest, v.legend ? castCloth.outfit : v.street && !v.ninja ? streetOutfit : outfit)
  if (v.legend) extraParts(rig, v, part)
  if (v.legend && !v.playable) part(rig.chest, stowedTools)
  if (v.resident && !v.playable) part(rig.item, v.character ? gesture.sword : keepsake)
  else if (v.workshop) part(rig.sides[v.workshop === 'fishing' ? 0 : 1].wrist, workshopTool)
  else if (!v.playable && carries(v)) part(rig.item, tradeItem)
  if (v.street) {
    for (const limb of rig.sides) {
      part(limb.arm, streetArm, limb.s)
      part(limb.forearm, streetForearm, limb.s)
      part(limb.wrist, v.playable ? gesture.hand : relaxed, limb.s)
      part(limb.leg, streetLeg, limb.s)
      part(limb.shin, streetShin, limb.s)
      part(limb.foot, footwear, limb.s)
    }
    return faceEnd
  }
  for (let limb of rig.sides) {
    part(limb.arm, v.legend ? castCloth.arm : jacketArm, limb.s)
    part(limb.forearm, v.legend ? castCloth.forearm : v.character ? jacketCuff : casualCuff, limb.s)
    part(limb.wrist, v.character || v.playable ? gesture.hand : palm, limb.s)
    part(limb.leg, v.legend ? castCloth.leg : v.character ? teamLeg : casualLeg, limb.s)
    part(limb.shin, v.legend ? castCloth.shin : v.character ? teamShin : casualShin, limb.s)
    part(limb.foot, v.legend ? castCloth.shoe : v.character ? gaiters.shoe : shoe, limb.s)
  }
  return faceEnd
}
// Visual IDs and dialogue IDs diverge outside Konoha. Reuse the fitted
// costume, local dyes and body proportions even when roads renumber people.
const profiles = new WeakMap()
// Opponents and escorts have a name and a full rig. The wounded in the field
// are seated with rigid limbs, for which the fitted layers overlap better.
export function fighterParts(person, emit) {
  const passerby = () => tailor(appearance(person.id % 36))
  const profile =
    profiles.get(person) ??
    (person.citizen !== undefined
      ? { ...streetProfile({ ...tailor(appearance(person.citizen)), ...person.traits }), top: person.color }
      : !person.walker
      ? appearance(42 + person.id, person)
      : person.name
        ? streetProfile(passerby(), null, person.name)
        : passerby())
  const v = { ...profile, playable: true, hi: true, mid: true, n: 24 }
  if (!v.character) v.gloves = v.ninja
  // High kicks open a long robe, so whoever fights in one wears breeches.
  if (v.street && v.wear.legs === 'bare') v.wear = { ...v.wear, legs: 'gathered', flare: v.wear.flare + 0.045 }
  const rig = skeleton(v)
  costumeParts(v, rig, (node, fn, side) => {
    const b = new Batch()
    fn(b, v, side)
    emit(node, b, fn === face ? 'face' : fn === locks ? 'hair' : null, rig, v)
  })
  if (v.street && !v.ninja) hangSkirt(rig)
  return { rig, v }
}
// playable.js swings the skirt of every fighter like a short tunic. A long robe
// has to follow the bones of both legs, as it does on the people of the street.
// The last node of the body redraws it once all the joints are in place.
function hangSkirt(rig) {
  const garment = rig.chest.children.find((node) => node.isMesh)
  if (!garment) return
  const { position, normal } = garment.geometry.attributes
  const rest = position.array.slice(),
    normals = normal.array.slice(),
    below = array(rest.length / 3, (i) => 3 * i).filter((i) => rest[i + 1] < 0.11)
  position.setUsage(T.DynamicDrawUsage)
  normal.setUsage(T.DynamicDrawUsage)
  const last = group(rig.base),
    floor = new T.Matrix4()
  let drawn
  last.updateMatrixWorld = function (force) {
    T.Object3D.prototype.updateMatrixWorld.call(this, force)
    if (drawn === position.version) return
    const fall = hanging(rig, rig.chest),
      p = position.array,
      n = normal.array
    const m = floor.multiplyMatrices(rig.base.matrix, rig.chest.matrix).elements
    for (const i of below) {
      for (let k = i; k < i + 3; k++) {
        p[k] = rest[k]
        n[k] = normals[k]
      }
      fall(rest, normals, i, p, n)
      // Fold the cloth of a kneeling or fallen fighter against the ground.
      const sunk = 0.061 - m[1] * p[i] - m[5] * p[i + 1] - m[9] * p[i + 2] - m[13]
      if (sunk <= 0) continue
      const lift = sunk ** 2 / (sunk + 0.048)
      for (let k = 0; k < 3; k++) p[i + k] += m[1 + 4 * k] * lift
    }
    position.needsUpdate = normal.needsUpdate = true
    drawn = position.version
  }
}
// Nothing on screen may wait for a close figure: it takes longer to cut than a
// picture lasts. The pieces are listed first, then sewn one after the other.
function* tailoring(v, rig, lod) {
  const b = new Batch(),
    spans = [],
    pieces = []
  const profile = { ...v, hi: lod === 0, mid: lod < 2, n: (v.street ? [22, 11, 6] : [24, 12, 7])[lod] }
  // A host only moves from the waist up. Spend its detail on the face.
  if (v.host) Object.assign(profile, { hi: false, mid: true, n: lod ? 11 : 16, away: lod > 0 })
  const close = v.host && !lod && { ...profile, hi: true }
  const faceOnly = costumeParts(v, rig, (node, fn, s) => pieces.push([node, fn, s]), () => pieces.length)
  let faceEnd
  for (const [i, [node, fn, s]] of pieces.entries()) {
    const start = b.p.length
    fn(b, close && fn === face ? close : profile, s)
    spans.push({ start, end: b.p.length, node, hair: fn === locks })
    if (i + 1 === faceOnly) faceEnd = b.p.length
    yield
  }
  const g = new T.BufferGeometry(),
    bindP = new Float32Array(b.p),
    bindN = new Float32Array(b.n)
  const pos = new T.BufferAttribute(bindP.slice(), 3).setUsage(T.DynamicDrawUsage)
  // Freeze weave coordinates on the garment so that threads and scars
  // follow each turn of the joint even though the body is batched on the CPU.
  const uv = new Float32Array((bindP.length / 3) * 2)
  const flyaways = []
  for (const span of spans)
    for (let i = span.start; i < span.end; i += 3) {
      const u = (i / 3) * 2,
        x = abs(bindN[i]),
        y = abs(bindN[i + 1]),
        z = abs(bindN[i + 2])
      uv[u] = bindP[i + (x > Math.max(y, z) ? 2 : 0)] + 1
      uv[u + 1] = bindP[i + (y > Math.max(x, z) ? 2 : 1)]
      if (span.hair && lod === 0 && b.c[(i / 3) * 4 + 3] === hairMat) {
        const length = smooth((0.048 - bindP[i + 1]) / 0.154)
        if (length > 0) flyaways.push(i, length * (0.024 + 0.011 * sin(53 * bindP[i] + 36 * bindP[i + 2])))
      }
    }
  b.strandCoords(uv)
  g.setAttribute('uv', new T.BufferAttribute(uv, 2))
  const bend = b.flexRings && bendRings(b.flexRings, rig, bindP, bindN)
  const rigid = b.gourd
  const pigment = new T.Uint8BufferAttribute(b.c, 4)
  const deform = features(b, bindP, faceEnd, pigment),
    digits = b.digits ?? [],
    motion = v.character && { teamDigits: b.teamDigits, swingTails: b.swingTails }
  const normal = new T.BufferAttribute(bindN.slice(), 3).setUsage(T.DynamicDrawUsage)
  g.setIndex(b.idx)
  g.setAttribute('position', pos)
  g.setAttribute('normal', normal)
  g.setAttribute('pigment', pigment)
  g.boundingSphere = new T.Sphere(V(0, 0.935, 0), v.legend ? 1.65 : 1.19)
  // Attributes and index now own their typed copies. Facial motion retains
  // the ranges only, and the hands and cords use their own rest samples.
  b.p = b.n = b.idx = b.c = b.uvs = null
  return {
    g,
    pose(t) {
      rig.extra?.animate(t)
      rig.base.updateMatrixWorld()
      if (v.character === 'sasuke') gesture.positionBlade(rig)
      else if (!v.workshop && carries(v)) attachItem(rig, v)
      else if (v.resident && !v.character) {
        const hand = rig.sides[v.resident === 6 ? 0 : 1].wrist
        rig.item.position
          .set(-Math.sign(hand.parent.parent.position.x) * 0.019, -0.076, -0.008)
          .applyMatrix4(hand.matrixWorld)
          .sub(rig.base.position)
        rig.item.updateMatrixWorld()
      }
      const p = pos.array,
        n = normal.array
      bend?.()
      if (motion) gesture.fingers(rig, motion, bindP, bindN)
      const fall = v.street && !v.ninja && hanging(rig)
      const left = sin(rig.sides[0].leg.rotation.x),
        right = sin(rig.sides[1].leg.rotation.x)
      for (let { start, end, node } of spans) {
        const m = node.matrixWorld.elements
        // The front and rear skirts drape over the moving thigh on their side.
        // Their upper edge remains stitched to the waist.
        const skirt = node === rig.chest
        for (let i = start; i < end; i += 3) {
          let x = bindP[i],
            y = bindP[i + 1],
            z = bindP[i + 2]
          p[i] = m[0] * x + m[4] * y + m[8] * z + m[12]
          p[i + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]
          p[i + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]
          if (skirt && !fall && !rig.reclining && y < 0.064 && (!rigid || i < rigid.first || i >= rigid.end)) {
            const blend = smooth((0.064 - y) / 0.064)
            const phase = mix(left, right, smooth(0.5 + 7 * x))
            const pull = phase * (y - 0.016)
            p[i + 2] += blend * (pull + z * 1.065 - p[i + 2])
            p[i] += blend * (x * 1.041 - p[i])
          }
          x = bindN[i]
          y = bindN[i + 1]
          z = bindN[i + 2]
          n[i] = m[0] * x + m[4] * y + m[8] * z
          n[i + 1] = m[1] * x + m[5] * y + m[9] * z
          n[i + 2] = m[2] * x + m[6] * y + m[10] * z
          if (fall && skirt && bindP[i + 1] < 0.05) fall(bindP, bindN, i, p, n)
        }
      }
      deform(rig, p)
      const breeze = 0.54 * sin(t * 3.13 + v.id) + 0.31 * cos(5.77 * t + v.k) + 0.37 * rig.swing
      for (let i = 0; i < flyaways.length; i += 2) {
        let j = flyaways[i],
          f = flyaways[i + 1]
        p[j] += (breeze + 29 * rig.sweep) * f
        p[j + 2] += (0.34 + 0.44 * rig.swing) * f
      }
      for (const d of digits)
        if (!d.holds) {
          const m = rig.sides[d.s > 0 ? 1 : 0].wrist.matrixWorld.elements
          for (let j = d.first; j < d.end; j += 3) {
            const curl =
              -0.017 *
              d.s *
              (0.49 + 0.46 * d.s * rig.swing - 1.6 * (rig.handPose || 0) + (rig.sides[d.s > 0 ? 1 : 0].grip || 0)) *
              smooth((-bindP[j + 1] - 0.084) / 0.058)
            p[j] += m[0] * curl
            p[j + 1] += m[1] * curl
            p[j + 2] += m[2] * curl
          }
        }
      pos.needsUpdate = normal.needsUpdate = true
    },
  }
}
const sewn = (work) => {
  for (;;) {
    const { done, value } = work.next()
    if (done) return value
  }
}
const model = (v, rig, lod) => sewn(tailoring(v, rig, lod))
// A few milliseconds in each picture, whoever asks. Null until it is there.
let served = -1
function piecemeal(levels, v, rig, lod) {
  if (levels.work?.lod !== lod) levels.work = { lod, steps: tailoring(v, rig, lod) }
  const now = performance.now()
  if (now - served < 6) return null
  do {
    const { done, value } = levels.work.steps.next()
    if (!done) continue
    levels.work = null
    served = performance.now()
    return value
  } while (performance.now() - now < 4)
  served = performance.now()
  return null
}
function skeleton(v) {
  const base = new T.Group(),
    chest = group(base),
    head = group(chest, 0, v.teen ? 0.729 : 0.715, -0.012)
  if (v.teen) head.scale.set(...teenScale)
  else if (v.character === 'lee') head.scale.set(1.073, 1.025, 1.035)
  else if (v.character === 'gaara') head.scale.set(1.098, 1.033, 1.059)
  else if (v.character) {
    const child = [
      'tomaru',
      'miina',
      'inari',
      'udon',
      'yukimaru',
      'guren',
      'himawari',
      'daemon',
      'denki',
      'metal',
      'boruto',
      'sarada',
      'shikadai',
      'chocho',
      'inojin',
      'sumire',
      'rin',
    ].includes(v.character)
    const size = child ? 1.069 : v.waist > 0.175 ? 1.012 : 1.027
    // Keep the cranial proportions independent of the narrow body scale.
    // Fit the cap, fringe, face and ornaments as one unit on both rigs.
    const breadth = child ? 1.073 : v.waist > 0.175 ? 1.024 : 1.052
    head.scale.set(size * breadth, size + 0.006, size * (0.5 + 0.5 * breadth))
  } else if (v.street) {
    const width = v.slim ? 1.156 : v.old ? 1.128 : 1.101
    head.scale.set(width, v.slim ? 1.095 : 1.072, (1.016 + width) / 2)
    head.position.y += v.slim ? 0.008 : 0.004
  } else head.scale.set(1.048, 1.052, 1.039)
  const sides = [-1, 1].map((s) => {
    const arm = group(chest, v.shoulder * s, 0.473, 0),
      forearm = group(arm, 0, -0.301, 0)
    const wrist = group(forearm, 0, -0.256, 0)
    const leg = group(base, s * 0.095, 0, 0),
      shin = group(leg, 0, -0.423, 0),
      foot = group(shin, 0, -0.406, 0)
    return { s, arm, forearm, wrist, leg, shin, foot }
  })
  return {
    base,
    chest,
    head,
    sides,
    item: group(base),
    blink: 0,
    swing: 0,
    dx: 0,
    dy: 0,
    sweep: 0,
    dt: 0.033,
  }
}
// A stance is linear in travelled distance so a planted sandal does not
// skate. The swing retraces that range with a bent knee and rolling heel.
function animate(r, v, t, walk, yaw, p, glance, grade = 0) {
  const { base, chest, head, sides } = r
  const { old, ninja, slim, stride, scale, id, k } = v
  const cycle = walk * TAU,
    drive = cos(cycle - 0.18),
    weight = sin(cycle - 0.22),
    breath = sin(t * 2.7 + id)
  // Stop the route immediately for a conversation, while giving arms,
  // pelvis and feet a fraction of a stride to settle into the idle pose.
  const dt = clamp(t - (r.prevPose ?? t - r.dt), 0, 0.12)
  const turning = clamp(angle(yaw - (r.prevYaw ?? yaw)) / Math.max(dt, 0.01), -2.6, 2.6)
  r.prevYaw = yaw
  r.prevPose = t
  const damp = (a, b, rate = 12) => mix(a ?? b, b, 1 - Math.exp(-dt * rate))
  const pace = (r.pace = damp(r.pace, r.walking, r.talking ? 17 : 13))
  const bank = (r.bank = damp(r.bank, turning * pace * (r.talking ? 0 : 1), 8))
  const settle = 1 - pace
  const cs = cos(yaw),
    sn = sin(yaw),
    sx = 0.929 * scale,
    sz = 0.974 * scale
  grade = r.grade = damp(r.grade, grade, 16)
  r.swing = drive * pace
  const gait = 0.844 + 0.29 * rnd(id * 3.1)
  const stature = slim ? 0.016 : old ? -0.014 : 0
  const slope =
    v.regional || r.excavated
      ? Math.atan(grade)
      : abs(p.z - 24) < 8.5
        ? Math.atan(0.02934 * (p.z - 24) * cos(yaw))
        : 0
  const stance = old ? 0.62 : ninja ? 0.556 : 0.583,
    range = stride * stance
  const rock = weight * pace
  const roll =
    (ninja ? 0.032 : slim ? 0.039 : 0.03) * rock +
    settle * (0.021 + 0.012 * sin(0.79 * t + id)) * (id % 2 ? 1 : -1)
  // Flex just after weight transfer, straighten under the centre of mass.
  const dip = 0.021 * cos(2 * cycle - 0.47) + 0.005 * cos(4 * cycle - 1.11)
  let pelvis = mix(0.881 + 0.004 * breath, 0.877 + stature - gait * dip, pace)
  for (let limb of sides) {
    const f = (walk + (limb.s < 0 ? 0.5 : 0)) % 1,
      u = clamp((f - stance) / (1 - stance))
    let forward = mix(limb.s * (0.084 + 0.036 * rnd(id)), range * 0.5 - stride * f + stride * smooth(u), pace)
    const lateral = limb.s * (0.095 + 0.047 * settle)
    // Fix the supporting ankle on the street even as the route curves
    // or a passer-by sidesteps. Release the correction during toe-off.
    const plant = f < stance && pace > 0.49 && !r.talking
    if (plant) {
      const x = p.x + lateral * sx * cs - forward * sz * sn
      const z = p.z - lateral * sx * sn - forward * sz * cs
      if (!limb.plant || f < limb.previous) {
        limb.pinX = x
        limb.pinZ = z
      }
      // When a detour exceeds the leg's reach, move the pin along the
      // edge of that reach. Releasing it all at once made the foot pop.
      limb.driftX = clamp(((limb.pinX - x) * cs - (limb.pinZ - z) * sn) / sx, -0.077, 0.077)
      limb.driftZ = clamp(-((limb.pinX - x) * sn + (limb.pinZ - z) * cs) / sz, -0.091, 0.091)
      limb.pinX = x + limb.driftX * sx * cs - limb.driftZ * sz * sn
      limb.pinZ = z - limb.driftX * sx * sn - limb.driftZ * sz * cs
    } else {
      limb.driftX = damp(limb.driftX, 0, 22)
      limb.driftZ = damp(limb.driftZ, 0, 22)
    }
    limb.plant = plant
    limb.previous = f
    forward += limb.driftZ
    const across = lateral + limb.driftX
    limb.side = across - limb.s * 0.095 - roll
    const swing = sin(u * PI)
    const heel = 0.137 * (1 - smooth(f / 0.119))
    const toe = 0.374 * smooth((f - stance + 0.205) / 0.205) * (1 - smooth(u / 0.71))
    const pitch = pace * (heel - toe - 0.163 * swing + 0.137 * smooth((u - 0.49) / 0.4))
    const floor =
      v.regional || r.excavated
        ? grade * forward
        : (deck(p.z - 24 - cs * forward * sz - sn * across * sx) - p.y) / scale
    limb.y =
      floor +
      0.094 * cos(pitch) +
      Math.max(-0.183 * sin(pitch), 0.078 * sin(pitch)) +
      (old ? 0.047 : ninja ? 0.093 : 0.078) * gait * pace * sq(swing) * (1 + 0.22 * cos(PI * u))
    limb.forward = forward
    limb.pitch = pitch + slope
    pelvis = Math.min(pelvis, limb.y + Math.sqrt(Math.max(0.01, 0.826 ** 2 - sq(forward) - sq(limb.side))))
  }
  base.position.set(roll, pelvis, 0)
  const lean = old ? 0.181 : ninja ? 0.139 : k === 2 ? 0.146 : 0.079
  chest.rotation.set(
    -lean * (0.64 + 0.36 * pace) - 0.014 * breath - 0.02 * sin(cycle * 2) * pace,
    -drive * (slim ? 0.161 : ninja ? 0.236 : 0.189) * gait * pace +
      0.162 * glance +
      settle * 0.098 * sin(0.83 * t + id),
    0.049 * rock + 0.047 * bank + 0.021 * settle * sin(0.74 * t + id),
    'YXZ',
  )
  head.rotation.set(
    lean * 0.61 + 0.023 * breath + 0.017 * sin(cycle * 2 + 0.31) * pace,
    -0.787 * chest.rotation.y + 0.144 * pace * sin(0.71 * t + id) + 0.864 * glance,
    -0.038 * rock - 0.034 * bank - 0.032 * settle * cos(t * 0.85 + id),
  )
  for (let { s, arm, forearm, wrist, leg, shin, foot, y, forward, pitch, side } of sides) {
    const drop = Math.hypot(pelvis - y, side)
    const flex = -Math.acos(
      clamp((sq(forward) + sq(drop) - sq(0.423) - sq(0.406)) / (2 * 0.423 * 0.406), -0.999, 0.999),
    )
    const hip = Math.atan2(forward, drop) - Math.atan2(0.406 * sin(flex), 0.423 + 0.406 * cos(flex))
    leg.rotation.set(hip, 0, Math.atan2(side, pelvis - y), 'ZXY')
    shin.rotation.x = flex
    foot.rotation.set(pitch - hip - flex, -s * (0.065 + 0.13 * settle), -leg.rotation.z)
    const swing =
      -s *
      cos(cycle - (old ? 0.42 : 0.243)) *
      pace *
      gait *
      (old ? 0.191 : ninja ? 0.419 : slim ? 0.278 : 0.336)
    const sway = sin(cycle - 0.58) * s * pace
    const trailing = s * pace * sin(cycle - 0.94)
    wrist.rotation.set(
      -0.088 - 0.119 * trailing + 0.046 * breath,
      0.046 * drive * pace,
      0.107 * s + 0.054 * rock,
    )
    arm.position.y = 0.469 - 0.011 * s * rock + 0.006 * breath
    arm.rotation.set(
      swing - 0.193 + lean * 0.59 + 0.047 * settle * sin(t * 1.52 + s),
      0.164 * s,
      s * (slim ? 0.191 : 0.178) + 0.021 * rock + 0.02 * breath,
      'ZXY',
    )
    forearm.rotation.set(
      (ninja ? 0.616 : old ? 0.573 : 0.407) +
        swing * 0.31 +
        0.091 * Math.max(0, swing / 0.32) +
        0.063 * sway +
        0.077 * settle * sin(1.7 * t + id + s),
      0,
      -0.071 * s,
    )
  }
  manners(r, v, t)
}

function acting(r, v, t, last, talking, person, voice) {
  r.dt = clamp(t - last, 0.001, 0.109)
  r.talking = talking
  r.line = talking ? (person.lineIndex ?? 0) : -1
  if (v.character) {
    const text = talking ? person.lines?.[r.line] : null
    r.lineMood = voice?.mood || (text?.includes('?') ? 'doute' : text?.includes('!') ? 'joie' : 'calme')
  }
  r.elapsed = talking ? (person.elapsed ?? 0) : 0
  r.beat = talking ? voice?.beat || 0 : 0
}

// Named residents remain at their posts. Weight shifts at the hips while
// both ankles stay planted, and the hands keep their grip on the prop.
function stationary(r, v, t, glance, breath) {
  const { base, chest, head, sides, item } = r
  const dt = clamp(t - (r.lookAt ?? t), 0, 0.12)
  r.lookAt = t
  glance = r.glance = mix(r.glance ?? glance, glance, 1 - Math.exp(-dt * 10))
  const id = v.resident ?? v.id,
    q = t * 0.74 + id * 13.4,
    sway = sin(q),
    side = id % 2 ? 1 : -1
  const lean = id === 2 ? 0.097 : id === 3 ? 0.082 : 0.057
  const pelvis = 0.868 + breath * 0.004 + 0.003 * sway
  r.swing = 0.27 * sway
  base.position.set(side * (0.024 + 0.012 * sway), pelvis, 0)
  chest.rotation.set(
    -lean - 0.016 * breath,
    -0.189 * side + 0.054 * sway + glance * 0.32,
    -0.038 * side + 0.018 * sin(q * 0.83),
    'YXZ',
  )
  head.rotation.set(
    lean * 0.53 + 0.033 * cos(q * 3.1) - (id === 3 || id === 5 ? 0.092 : 0),
    0.141 * side - 0.061 * sway + 0.67 * glance,
    0.043 * side + 0.028 * sin(2.17 * q),
  )
  item.rotation.set(0.061 * sway, 0, 0.01 * sway)
  for (let { s, arm, forearm, wrist, leg, shin, foot } of sides) {
    const f = s * (v.poise ? v.poise.lead * v.poise.forward : side * 0.108),
      w = s * (v.poise ? v.poise.width - 0.095 : 0.092) - base.position.x
    const ground = v.regional
      ? 0
      : (deck(r.z - 24 + v.scale * (-cos(r.yaw) * f - sin(r.yaw) * s * 0.18)) - r.ground) / v.scale
    const drop = pelvis - 0.095 - ground
    const flex = -Math.acos(
      clamp((sq(f) + sq(w) + sq(drop) - sq(0.423) - sq(0.406)) / (2 * 0.423 * 0.406), -0.999, 0.999),
    )
    const hip = Math.atan2(f, drop) - Math.atan2(0.406 * sin(flex), 0.423 + 0.406 * cos(flex))
    const roll = Math.atan2(w, drop)
    leg.rotation.set(hip, -0.11 * s, roll, 'YZX')
    shin.rotation.x = flex
    foot.rotation.set(-hip - flex, -s * 0.132, -roll)
    if (v.character) continue
    let a = -0.191,
      e = 0.44,
      spread = 0.224,
      twist = 0.117,
      inward = 0.106,
      angle = -0.153
    if ((id === 2 || id === 4) && s === 1) {
      a = 0.027
      e = 1.453
      spread = 0.426
      twist = 0.054
      inward = 0.017
    } else if (id === 6 && s === -1) {
      a = 0.059
      e = 1.55 + 0.12 * sin(2 * q)
      spread = 0.14
      twist = 0.481
      inward = 0.12
      angle = -0.371
    } else if ((id === 4 || id === 6) && s === -side) {
      a = -0.647
      e = 1.626
      spread = 0.433
      twist = 0.124
      inward = 0.312
    }
    arm.rotation.set(a + 0.022 * breath, s * twist, s * (spread + 0.013 * sway), 'ZXY')
    forearm.rotation.set(e + 0.033 * sway, 0, -s * inward)
    wrist.rotation.set(angle + 0.024 * breath, 0, s * 0.096)
  }
  if (v.character) gesture.signature(r, v, t, breath)
}
// A large eviction radius keeps a nearby turn from triggering a rebuild.
// Hidden meshes also need to drop their reference after a fast travel.
function trimDetail(mesh, levels, distance, range = 45) {
  if (distance <= range || !levels[0]) return
  const { g } = levels[0]
  if (mesh.geometry === g) mesh.geometry = levels[2].g
  g.dispose()
  levels[0] = undefined
}
const footing = (mat, x, y, z) => mat.userData?.footing?.(x, y, z) ?? y
// A local on an outing uses the same face and outfit on both sides of a door.
// Keep crowd skinning in model space. The separate chest anchor carries props
// through the mesh's world transform, including on staircases and upstairs.
export function localWalker(parent, mat, person, lod) {
  // Only for those who have a home: the trials bake the plain bodies of the others.
  const own = person.home && folk.local?.(parent, mat, person)
  if (own) return own
  const v = streetProfile({ ...tailor(appearance(person.look)), ...person.traits })
  v.regional = true
  v.k = v.slim ? 9 : v.old ? 3 : v.ninja ? 0 : 6
  v.top = person.color
  const body = skeleton(v)
  const skin = model(v, body, lod)
  const root = new T.Mesh(skin.g, mat)
  root.name = person.name
  root.scale.set(0.929 * v.scale, v.scale, 0.974 * v.scale)
  parent.add(root)
  const anchor = group(root)
  anchor.matrixAutoUpdate = false
  for (const side of body.sides) {
    side.hand = side.forearm
    side.seal = (_, grip) => { side.grip = grip * 1.4 }
  }
  const rig = {
    face: body, waist: body.base, chest: body.chest, skull: body.head, limbs: body.sides,
    restPose(t, blend, sleep, speech) {
      body.reclining = sleep && blend > 0.2
      if (sleep) body.blink = Math.max(body.blink, smooth((blend - 0.4) * 2))
      body.speech = mix(body.speech, speech, blend)
    },
  }
  let last = -1
  return {
    root, anchor, rig, scale: v.scale, stride: v.stride * v.scale,
    walk(time, distance, walking, grade, hero) {
      const dt = clamp(time - last, 0.001, 0.12)
      last = time
      const p = root.position, yaw = root.rotation.y
      const looking = angle(Math.atan2(p.x - hero.x,p.z - hero.z) - yaw)
      const focus = smooth((4.8 - p.distanceTo(hero)) / 3.2) * smooth(1.7 + 2 * cos(looking))
      const glance = body.glance = mix(body.glance ?? 0, clamp(looking, -0.65, 0.65) * focus, 1 - Math.exp(-dt * 8))
      body.walking = walking ? 1 : 0
      body.base.quaternion.identity()
      body.reclining = false
      for (const side of body.sides) {
        side.grip = 0
        side.shin.rotation.set(0,0,0)
      }
      animate(body,v,time, distance / (v.stride * v.scale),yaw,p,glance,grade)
      expression(body,v,time,dt,focus,looking - glance,-0.025,null)
    },
    commit(time) {
      skin.pose(time)
      anchor.matrix.copy(body.chest.matrixWorld)
      anchor.matrixWorldNeedsUpdate = true
    },
    dispose() {
      root.removeFromParent()
      skin.g.dispose()
    },
  }
}

// One skinned mesh per host. Only build close-up details on approach, and
// leave the workshop props in wrist space when changing the mesh resolution.
export function workshopActor(parent, mat, x, y, z, yaw, id, k, top, obi, workshop) {
  const own = folk.workshop?.(parent, mat, { x, y, z, yaw, workshop })
  if (own) return own
  const v = streetProfile({
    ...appearance(id), k, top, obi, pants: 0x242034, cut: 0, regional: true,
    slim: k !== 3, old: k === 3, ninja: false, scale: 1,
    waist: k === 3 ? 0.18 : 0.142, shoulder: k === 3 ? 0.196 : 0.166,
  }, workshop)
  const rig = skeleton(v)
  const levels = []
  const mesh = new T.Mesh((levels[2] = model(v, rig, 2)).g, mat)
  mesh.name = workshop
  mesh.position.set(x, y, z)
  mesh.rotation.y = yaw
  mesh.scale.x = 0.952
  mesh.updateMatrix()
  parent.add(mesh)
  const clock = poseClock(id)
  let lastLod = -1
  function move(t, hero) {
    const distance = Math.hypot(x - hero.x, z - hero.z)
    mesh.visible = distance < 38
    trimDetail(mesh, levels, distance, 20)
    if (!mesh.visible) {
      lastLod = -1
      return
    }
    const lod = distance < 7.5 ? 0 : distance < 18 ? 1 : 2
    const dt = clock(t, lastLod !== lod || !lod ? 0 : lod === 1 ? 30 : 10)
    if (!dt) return
    lastLod = lod
    const selected = (levels[lod] ??= model(v, rig, lod))
    mesh.geometry = selected.g
    const delta = angle(Math.atan2(x - hero.x, z - hero.z) - yaw)
    const attention = smooth((8 - distance) / 4) * smooth(1.7 + 2 * cos(delta))
    const gaze = clamp(delta, -0.84, 0.84) * attention
    const wave = sin(1.86 * t + id)
    stationary(rig, v, t, gaze, sin(t * 2.4 + id))
    const working = rig.sides[1]
    working.arm.rotation.set(0.14 + 0.091 * wave, 0.2, 0.23, 'ZXY')
    working.forearm.rotation.set(1.42 + 0.131 * wave, 0, -0.138)
    working.wrist.rotation.set(-0.027, 0.16, -0.17 + 0.12 * wave)
    if (workshop === 'fishing') {
      // The spare float stays in the left hand. The right guides the rod.
      working.arm.rotation.z = 0.449
      working.forearm.rotation.z = 0.056
      working.wrist.rotation.x = -1.019
      rig.sides[0].arm.rotation.set(0.152, -0.17, -0.262, 'ZXY')
      rig.sides[0].forearm.rotation.set(1.46 - 0.073 * wave, 0, 0.13)
      rig.sides[0].wrist.rotation.set(-0.027, -0.16, 0.1)
    } else if (workshop === 'ramen') {
      working.arm.rotation.set(0.48, 0.084, 0.224, 'ZXY')
      working.forearm.rotation.set(1.47 + 0.063 * wave, 0, -0.138)
      working.wrist.rotation.x = -0.43
      rig.sides[0].arm.rotation.set(0.454, -0.11, -0.218, 'ZXY')
      rig.sides[0].forearm.rotation.set(1.257 - 0.028 * wave, 0, 0.19)
    }
    const turn = clamp(delta - rig.head.rotation.y - rig.chest.rotation.y, -0.43, 0.43)
    expression(rig, v, t, clamp(dt, 0.01, 0.16), attention, turn, -0.04, null)
    selected.pose(t)
    if (move.grip) move.grip.set(-0.013, -0.089, 0).applyMatrix4(working.wrist.matrixWorld).applyMatrix4(mesh.matrix)
  }
  if (workshop === 'fishing') move.grip = V(x, y + 0.97, z + 0.43)
  // The workshop's own traversal releases the currently attached geometry.
  move.dispose = () => {
    for (const level of levels) if (level && level.g !== mesh.geometry) level.g.dispose()
  }
  return move
}
// Shoulder, elbow and wrist angles for a greeting with folded hands, a thumb
// in the belt and a mallet at the ready.
const welcome = {
  folded: { arm: [0.14, 0.69, 0.5], forearm: [1.7, 0, -0.3], wrist: [0, -0.27, -0.38] },
  belt: { arm: [0.18, 0.7, 0.79], forearm: [1.72, 0, -0.3], wrist: [-0.23, -0.22, -0.45] },
  down: { arm: [-0.19, 0.117, 0.2], forearm: [0.4, 0, -0.1], wrist: [-0.12, 0, 0.1] },
  tool: { arm: [0.14, 0.2, 0.23], forearm: [1.42, 0, -0.138], wrist: [-0.027, 0.16, -0.17] },
}
export function hostActor(parent, mat, x, y, z, yaw, id, k, top, obi, duty, name) {
  const own = name && folk.host?.(parent, mat, { x, y, z, yaw, name })
  if (own) return own
  const old = k === 3
  const v = streetProfile({
    ...appearance(id), k, top, obi, cut: 0, regional: true, host: true, duty, slim: !old, old, ninja: false,
  })
  if (k === 7) v.workshop = 'music'
  const rig = skeleton(v)
  // The full face waits until the visitor crosses the room.
  const levels = []
  let lod = 1
  const mesh = new T.Mesh((levels[lod] = model(v, rig, lod)).g, mat)
  mesh.position.set(x, y, z)
  mesh.rotation.y = yaw
  mesh.scale.set(0.952 * v.scale, v.scale, 0.976 * v.scale)
  parent.add(mesh)
  const clock = poseClock(id)
  return (t, hero) => {
    // Heights count double, so a visitor upstairs is already far away.
    const distance = Math.hypot(x - hero.x, 2 * (y - hero.y), z - hero.z)
    mesh.visible = distance < 38
    if (!mesh.visible) return
    const wanted = distance < (lod ? 7 : 7.5) ? 0 : 1
    const dt = clock(t, wanted && lod ? 24 : 0)
    if (!dt) return
    if (lod !== wanted) {
      // The room only releases the mesh in view. Free the other one here: it
      // is sent to the graphics card again if the visitor comes back.
      mesh.geometry.dispose()
      lod = wanted
      mesh.geometry = (levels[lod] ??= model(v, rig, lod)).g
    }
    const delta = angle(Math.atan2(x - hero.x, z - hero.z) - yaw)
    const attention = smooth((8 - distance) / 4) * smooth(1.7 + 2 * cos(delta))
    const breath = sin(t * 2.23 + id)
    stationary(rig, v, t, clamp(delta, -0.84, 0.84) * attention, breath)
    for (const { s, arm, forearm, wrist } of rig.sides) {
      const pose = welcome[k === 5 ? 'folded' : s < 0 ? 'down' : k === 7 ? 'tool' : 'belt']
      const [a, twist, spread] = pose.arm
      arm.rotation.set(a + 0.018 * breath, s * twist, s * spread, 'ZXY')
      forearm.rotation.set(pose.forearm[0] + 0.024 * sin(t * 1.62 + id), 0, s * pose.forearm[2])
      wrist.rotation.set(pose.wrist[0], s * pose.wrist[1], s * pose.wrist[2])
    }
    const turn = clamp(delta - rig.head.rotation.y - rig.chest.rotation.y, -0.43, 0.43)
    expression(rig, v, t, clamp(dt, 0.01, 0.16), attention, turn, -0.04, null)
    levels[lod].pose(t)
  }
}
export function residentAt(parent, mat, person) {
  const own = folk.resident?.(parent, mat, person, footing)
  if (own) return own
  const v = appearance(42 + person.id, person),
    rig = skeleton(v)
  const levels = [],
    mesh = new T.Mesh((levels[2] = model(v, rig, 2)).g, mat)
  // The resident's skeleton stays local to the CPU-skinned mesh. Copy its
  // head transform after each pose for the two moving cloth strips.
  const knot = v.teen ? group(mesh) : null
  const flow = knot && ties(knot, mat, true)
  if (knot) knot.matrixAutoUpdate = false
  function pose(selected, lod, t) {
    selected.pose(t)
    if (!knot) return
    knot.visible = lod < 2
    if (!knot.visible) return
    knot.matrix.copy(rig.head.matrixWorld)
    knot.matrixWorldNeedsUpdate = true
    flow(t, 0, 0, rig.swing * 0.12, rig.head.rotation.y)
  }
  if (v.legend) person.scale = v.scale
  mesh.name = person.name
  mesh.scale.set(0.93 * v.scale, v.scale, 0.976 * v.scale)
  mesh.position.set(person.x, person.y, person.z)
  mesh.rotation.y = person.yaw
  rig.z = person.z
  rig.ground = person.y
  parent.add(mesh)
  let originalY = person.y,
    shownY = person.y
  let last = -1
  const clock = poseClock(v.id)
  function update(t, hero, speaking, voice, patient) {
    const talking = speaking === person
    if (person.y !== shownY) originalY = person.y
    if (person.character && (mesh.position.x !== person.x || mesh.position.z !== person.z)) {
      mesh.position.set(person.x, person.y, person.z)
      mesh.rotation.y = person.yaw
      rig.z = person.z
      rig.ground = person.y
      v.regional = v.legend || person.atWard
    }
    shownY = mesh.position.y = person.y = footing(mat, person.x, originalY, person.z)
    acting(rig, v, t, last, talking, person, voice)
    const d = mesh.position.distanceTo(hero)
    if (!talking) trimDetail(mesh, levels, d)
    mesh.visible = !person.dueling && d < 85
    if (!mesh.visible) return
    if (!clock(t, talking || d < 12 ? 0 : d < 29 ? 30 : 12)) return
    // patient: the coarser figure stays until the finer one is ready, or arriving
    // somewhere would stop the game.
    let lod = d < 12 ? 0 : d < 29 ? 1 : 2
    if (!levels[lod]) levels[lod] = patient && !talking ? piecemeal(levels, v, rig, lod) : model(v, rig, lod)
    if (!levels[lod]) lod = levels[1] ? 1 : 2
    const selected = levels[lod]
    mesh.geometry = selected.g
    const target = talking ? mat.uniforms.eye.value : hero
    const yaw =
      talking && person.focusYaw !== undefined
        ? person.focusYaw
        : Math.atan2(person.x - target.x, person.z - target.z)
    const observer = observe(person.yaw, yaw, d, talking, mesh.rotation.y, rig.dt)
    mesh.rotation.y = rig.yaw = observer.yaw
    const attention = observer.watch
    const glance = clamp(observer.glance, -0.67, 0.67) * attention
    stationary(rig, v, t, glance, sin(t * 2.83 + v.id))
    if (person.character && person.shift) routine(rig, v, person, t, talking ? 0 : smooth((d - 1.11) / 1.07))
    const turn = angle(observer.glance - rig.head.rotation.y - rig.chest.rotation.y)
    const lift = talking ? -0.058 : clamp((hero.y - person.y) / Math.max(d, 1.6), -0.38, 0.46)
    expression(rig, v, t, rig.dt, attention, turn, lift, talking ? voice : null)
    pose(selected, lod, t)
    last = t
  }
  update.mesh = mesh
  update.dispose = () => {
    for (const level of levels) level?.g.dispose()
    mesh.removeFromParent()
  }
  return update
}
const angle = (u) => Math.atan2(sin(u), cos(u))
// Awnings face local +Z, while the characters face local -Z. Only the
// fruit and tea stands have an unobstructed space behind their displays.
function shopkeepers(parent, mat, stalls, placeholder, releases, colors, people) {
  const keepers = []
  const ids = [53, 69, 55, 88, 74, 60, 93, 89, 68, 94]
  const dyes = [
    0x724254, 0x276671, 0x864630, 0x37534f, 0x8a583f, 0x494e6a, 0xa44930, 0x865330, 0x305b65, 0x945441,
  ]
  for (const bank of [-1, 1]) {
    const lots = stalls
      .filter((o) => (o.num === 1 || o.num === 3) && (sin(o.a) >= 0 ? 1 : -1) === bank)
      .sort((a, b) => a.z - b.z)
    const count = Math.min(5, lots.length)
    for (let i = 0; i < count; i++) {
      const lot = lots[Math.round((i * (lots.length - 1)) / Math.max(1, count - 1))]
      const index = i + (bank > 0 ? 0 : 5)
      const v = streetProfile(tailor(appearance(ids[index])))
      v.regional = true
      v.top = lot.artisan && colors ? tint(i % 2 ? colors.tile : colors.accent, 0.75 + 0.08 * i) : dyes[index]
      v.obi = [0xe9aa52, 0xc86537, 0x48716b, 0xb0452b][index % 4]
      // Align the head with the breaks between fruit crates or tea bowls.
      const offset = lot.artisan ? 0 : (i % 2 ? -1 : 1) * lot.k * (lot.num === 1 ? 0.702 : 0.407)
      const sn = sin(lot.a),
        cs = cos(lot.a)
      const x = lot.artisan ? lot.x : lot.x + offset * cs - 0.43 * lot.k * sn
      const z = lot.artisan ? lot.z : lot.z - offset * sn - 0.43 * lot.k * cs
      const scale = clamp(v.scale + 0.032, 0.993, 1.065)
      const mesh = new T.Mesh(placeholder, mat)
      const levels = [],
        rig = skeleton(v)
      const person = vendor(lot, colors, index, v, x, z, scale)
      profiles.set(person, { ...v, scale })
      people.push(person)
      const own = folk.vendor?.(parent, mat, person)
      if (own) person.scale = own.scale
      mesh.name = person.name
      mesh.scale.set(scale * 0.931, scale, scale * 0.978)
      mesh.position.set(x, lot.y, z)
      mesh.rotation.y = lot.a + PI
      mesh.visible = false
      parent.add(mesh)
      releases.push(() => {
        for (const level of levels) level?.g.dispose()
        own?.leave()
        mesh.removeFromParent()
      })
      let last = -1,
        turn = 0,
        attention = 0
      const clock = poseClock(v.id)
      keepers.push((t, hero, speaking, voice) => {
        const talking = speaking === person
        person.y = mesh.position.y = footing(mat, x, lot.y, z)
        const d = mesh.position.distanceTo(hero)
        const eye = mat.uniforms?.eye?.value || hero
        const cameraX = eye.x - x,
          cameraZ = eye.z - z
        const inFront = cameraX * sn + cameraZ * cs
        const visible = talking || (d < 57 && (d < 4.1 || inFront > -0.47 * Math.hypot(cameraX, cameraZ)))
        person.available = visible && !person.dueling
        trimDetail(mesh, levels, d, 24)
        if (!person.available) {
          mesh.visible = false
          own?.show(false)
          if (d > 76) own?.leave()
          if (d > 76 && levels[1]) {
            if (mesh.geometry === levels[1].g) mesh.geometry = levels[2].g
            levels[1].g.dispose()
            levels[1] = undefined
          }
          return
        }
        const first = !mesh.visible || last < 0 || t < last || t - last > 0.51
        if (own) {
          mesh.visible = true
          const dt = own.show(true, mesh.position, d, talking) && own.due(t, d, talking)
          if (!dt) return
          last = t
          const aim = angle(Math.atan2(x - hero.x, z - hero.z) - mesh.rotation.y)
          const interest = talking ? 1 : smooth((10.4 - d) / 5.7) * smooth((1.774 - abs(aim)) / 0.539)
          attention = mix(attention, interest, first ? 1 : 1 - Math.exp(-dt * 5.61))
          const call = !talking && streetActivity.get(mat)?.actors.get(person)
          own.pose({
            focus: talking,
            t, dt, yaw: mesh.rotation.y, stride: 0, speed: 0, vertical: 0, floor: () => person.y,
            gaze: clamp(aim, -1, 1) * attention, tilt: clamp((hero.y - person.y) / Math.max(d, 1), -0.34, 0.4) * attention,
            voice: talking ? voice : call?.voice, mood: call?.mood ?? 'calme', gesture: call?.gesture, work: own.work(t, attention), attention,
          })
          return
        }
        const lod = d < 6.7 ? 0 : d < 18 ? 1 : 2
        if (!clock(t, first || talking || !lod ? 0 : lod === 1 ? 30 : 10)) return
        acting(rig, v, t, last, talking, person, voice)
        const dt = rig.dt
        last = t
        mesh.visible = true
        levels[2] ??= model(v, rig, 2)
        const selected = (levels[lod] ??= model(v, rig, lod))
        mesh.geometry = selected.g
        const aim = angle(Math.atan2(x - hero.x, z - hero.z) - mesh.rotation.y)
        const interest = talking ? 1 : smooth((10.4 - d) / 5.7) * smooth((1.774 - abs(aim)) / 0.539)
        attention = mix(attention, interest, first ? 1 : 1 - Math.exp(-dt * 5.61))
        const glance = clamp(aim, -1.067, 1.067) * attention
        turn = mix(turn, glance, first ? 1 : 1 - Math.exp(-dt * 6.37))
        const q = t * (0.824 + 0.19 * rnd(v.id)) + v.id * 1.41
        const work = smooth(0.41 + 0.62 * sin(q * 1.37)) * (1 - attention)
        const lift = clamp(Math.atan2(hero.y - lot.y + 1.62 - 1.6 * scale, Math.max(d, 1)), -0.34, 0.458)
        rig.attention = attention
        stationary(rig, v, t, turn + 0.159 * (1 - attention) * sin(q * 0.846), sin(q * 2.15))
        // Sort the produce, then straighten and nod to a passerby. Keep the
        // working hand low and leave the other free for a short greeting.
        rig.chest.rotation.x += 0.018 * attention - 0.073 * work
        rig.head.rotation.x +=
          -0.156 * (1 - attention) - 0.086 * work + 0.062 * attention + 0.51 * lift * attention
        const working = rig.sides[v.id % 2 ? 1 : 0]
        const s = working.s
        working.arm.rotation.set(
          0.044 + 0.267 * work + 0.024 * sin(q),
          s * (0.12 + work * 0.24),
          s * (0.297 - 0.11 * work),
          'ZXY',
        )
        working.forearm.rotation.set(1.116 + 0.214 * work + 0.133 * sin(q * 1.661), 0, -s * 0.228)
        working.wrist.rotation.set(-0.157 + 0.292 * work, s * 0.291 * cos(q), s * 0.132)
        manners(rig, v, t)
        const residual = clamp(aim - rig.head.rotation.y - rig.chest.rotation.y, -0.43, 0.43)
        expression(rig, v, t, dt, attention, residual, lift, talking ? voice : null)
        selected.pose(t)
      })
    }
  }
  return keepers
}
// The story dresses the people of these streets with models of its own:
// body(parent, mat, id) is passants.js in saga/cast, the others are habitants.js
// there. null, or an answer of null, keeps the villagers.
export const folk = { body: null, local: null, expect: null, host: null, workshop: null, resident: null, vendor: null }
// A route is a closed capsule. The along-path clock can be suspended
// independently of the global animation clock during a conversation.
export function walkers(parent, mat, regional = false) {
  const standing = regional ? [] : residents
  const fixed = regional?.pass?.town && regional.colors?.id === 'konoha' ? residents : standing
  const releases = []
  const camera = mat.uniforms?.eye?.value
  const bladeStart = mat.uniforms?.bladeStart?.value,
    bladeEnd = mat.uniforms?.bladeEnd?.value
  const list = [],
    people = []
  const placeholder = regional ? new T.BufferGeometry() : null
  function path(cx, start, end, r, speed, count, offset, permanent = null) {
    const length = end - start,
      half = length + PI * r
    for (let i = 0; i < count; i++) {
      const id = regional ? (list.length + Math.floor(regional.seed * 36)) % 36 : list.length,
        v = streetProfile(tailor(appearance(id))),
        rig = skeleton(v)
      if (regional?.colors && regional?.colors.id !== 'iwa' && !v.old) {
        const c = regional.colors
        if (id % 4 === 0) v.top = tint(c.accent, 0.814)
        if (id % 4 === 1) v.top = tint(c.tile, 0.91)
        if (id % 3 === 0) v.obi = c.accent
        if (id % 5 === 1) v.pants = tint(c.trim, 0.88)
      }
      const levels = []
      // Additional lanes are outside the arrival view. Defer their body
      // meshes until they enter the draw radius, keeping their clocks active.
      const own = folk.body?.(parent, mat, id), bare = own && { g: new T.BufferGeometry(), pose() {} }
      const shape = (lod) => bare || model(v, rig, lod)
      if (!permanent) levels[2] = shape(2)
      const mesh = new T.Mesh(permanent ? placeholder : levels[2].g, mat)
      mesh.visible = false
      if (regional)
        releases.push(() => {
          for (const l of levels) l?.g.dispose()
          own?.leave()
          mesh.removeFromParent()
        })
      v.regional = !!regional
      const person = neighbor(v)
      profiles.set(person, v)
      people.push(person)
      if (own) person.scale = own.scale
      mesh.name = person.name
      mesh.scale.set(0.929 * v.scale, v.scale, 0.974 * v.scale)
      parent.add(mesh)
      const phase = (offset + (i + 0.123 * sin(i * 3.1 + id)) * ((half * 2) / count) + 2 * half) % (2 * half)
      const clock = poseClock(id)
      let last = -1,
        inRange = false,
        road = permanent,
        side = 0,
        shift = 0,
        sidestep = 0,
        speedNow = 0,
        progress = phase,
        walking = 1,
        heading = 0,
        glance = 0
      let walk = 1.174 + id * 0.367 + phase / (v.stride * v.scale)
      const strideRate = speed * (v.old ? 0.852 : v.ninja ? 1.066 : 1) * (0.965 + 0.068 * rnd(id))
      let walked = 0
      const tick = (t, hero, speaking, voice) => {
        if (person.dueling) {
          // Pause this walker on its route while the fighter rig takes over.
          mesh.visible = person.available = false
          last = t
          walking = sidestep = speedNow = 0
          return
        }
        const talking = speaking === person
        const first = last < 0 || t < last || t - last > 0.5
        acting(rig, v, t, last, talking, person, voice)
        const dt = rig.dt
        last = t
        const street = !talking && streetActivity.get(mat)
        const call = street?.actors?.get(person)
        const pace = (street?.pace || 1) * (call ? .82 : 1) * strideRate * (1 + 0.083 * cos(t * 0.748 + id) + 0.068 * sin(t * 0.372 + id * 3))
        // Ease to a standstill behind a slower walker, returning to pace
        // as the lane clears. Keep the two lines staggered on the bridge.
        let rate = 1
        if (!first && !talking && person.available) {
          // Finish a turn back to the road before taking a full stride.
          rate = smooth((cos(heading - person.yaw) + 0.12) / 0.98)
          const sx = sin(person.yaw),
            sz = cos(person.yaw)
          for (const other of people) {
            if (!other.available || other === person) continue
            const dx = other.x - person.x,
              dz = other.z - person.z
            const gap = dx * dx + dz * dz
            if (gap > (permanent?.across ? 8.41 : 3.18)) continue
            const ahead = -sx * dx - sz * dz
            if (ahead <= 0.025) continue
            const facing = cos(other.yaw - person.yaw)
            // Side-street shoppers yield to people on the caravan road.
            // Predict the crossing point rather than stopping both lanes.
            if (permanent?.across && abs(facing) < 0.67) {
              const lead = Math.min(1.43, ahead / pace)
              const crossing = sz * (dx - sin(other.yaw) * lead) - sx * (dz - cos(other.yaw) * lead)
              if (abs(crossing) < 0.91) rate = Math.min(rate, smooth((ahead - 0.94) / 1.04))
              continue
            }
            if (facing < 0.58) continue
            const lateral = Math.abs(sz * dx - sx * dz)
            if (lateral < 0.71) rate = Math.min(rate, smooth((ahead - 0.75) / 0.99))
          }
        }
        walking = talking ? 0 : mix(walking, rate, 1 - Math.exp(-dt * 5.9))
        const distance = first || talking ? 0 : dt * pace * walking
        progress += distance
        const h = progress % (2 * half),
          d = h % half,
          dir = h >= half ? -1 : 1
        const turn = Math.max(0, d - length) / r
        let yaw = (dir < 0 ? 0 : PI) - turn
        let x = cx + dir * r * cos(turn),
          z = (dir < 0 ? end : start) + dir * (Math.min(length, d) + r * sin(turn))
        // The core group may be reused in outlying neighbourhoods, but
        // never move a visible pedestrian or a conversation to a new road.
        if (
          regional &&
          !permanent &&
          road !== regional.path &&
          !talking &&
          (!regional.market || !inRange || mesh.position.distanceToSquared(hero) > 83 * 83)
        )
          road = regional.path
        if (road) {
          const q = road.position(x, z)
          x = q.x
          z = q.z
          yaw += q.yaw
        }
        const sn = sin(yaw),
          cs = cos(yaw)
        const dx = hero.x - x,
          dz = hero.z - z
        const flat = dx * dx + dz * dz
        const y = road ? (flat < 83 * 83 ? regional.height(x, z) : 0) : regional ? 0 : deck(z - 24)
        const dist = Math.sqrt(flat + sq(hero.y - y))
        if (!talking) trimDetail(mesh, levels, dist)
        const returning = first || !mesh.visible
        inRange = mesh.visible = dist < 83
        person.available = false
        if (!mesh.visible) {
          if (permanent && dist > 96 && levels[1]) {
            if (mesh.geometry === levels[1].g) mesh.geometry = levels[2].g
            levels[1].g.dispose()
            levels[1] = undefined
          }
          side = shift = sidestep = speedNow = 0
          heading = yaw
          walk += distance / (v.stride * v.scale)
          return
        }
        const eye = camera || hero,
          tx = eye.x - hero.x,
          tz = eye.z - hero.z
        const opponent = !talking && mat.userData?.duelTarget?.()
        const limit = r > 1.95 ? 1.69 : r < 1.1 ? 1.94 : 1.55
        let low = cx === 0 && abs(z - 24) < 14 ? r - 3.77 : -limit,
          high = limit
        if (permanent) {
          // The inside of each lane leaves more room to pass a sword.
          low = permanent.across ? -0.69 : -0.78
          high = r + 0.31
        }
        // Keep shoulder room around Sakura and the gate sentry, even if a
        // detour to avoid the camera would push someone towards them.
        for (const local of fixed) {
          if (local.dueling) continue
          const a = (local.x - x) * cs - (local.z - z) * sn
          const b = (local.x - x) * sn + (local.z - z) * cs
          if (abs(a) > 3 || abs(b) > 2.04) continue
          const width = 1.012 * smooth((2.04 - abs(b)) / 1.38)
          if (a > 0) high = Math.min(high, a - width)
          else low = Math.max(low, a + width)
        }
        let wanted = 0.089 * sin(progress * 0.539 + id)
        // Project the whole blade into the lane, not just its hilt. Commit
        // early to a side and keep it through the pass, even when the camera
        // points across the road and its projected nearest point changes sign.
        if (dist < 8 && !talking) {
          const across = cs * dx - sn * dz,
            along = sn * dx + cs * dz
          let a = across - 0.91,
            b = across + 0.91,
            fore = along,
            aft = along
          if (bladeStart?.w && bladeEnd) {
            const ax = (bladeStart.x - x) * cs - (bladeStart.z - z) * sn
            const bx = (bladeEnd.x - x) * cs - (bladeEnd.z - z) * sn
            const az = (bladeStart.x - x) * sn + (bladeStart.z - z) * cs
            const bz = (bladeEnd.x - x) * sn + (bladeEnd.z - z) * cs
            a = Math.min(a, ax - 0.66, bx - 0.66)
            b = Math.max(b, ax + 0.66, bx + 0.66)
            fore = Math.min(fore, az, bz)
            aft = Math.max(aft, az, bz)
          }
          // Leave space for both fighters and the path of a close-range attack.
          // The normal lane limits still apply at a railing or market stall.
          if (opponent && abs(opponent.y - y) < 1.8 && opponent.distanceToSquared(hero) < 30) {
            const ex = (opponent.x - x) * cs - (opponent.z - z) * sn
            const ez = (opponent.x - x) * sn + (opponent.z - z) * cs
            a = Math.min(a, ex - 1.16)
            b = Math.max(b, ex + 1.16)
            fore = Math.min(fore, ez)
            aft = Math.max(aft, ez)
          }
          const layer = smooth((2.47 - abs(hero.y - y)) / 1.04)
          const weight = smooth((4.25 - Math.max(0, fore, -aft)) / 2.84) * layer
          const head = across + cs * tx - sn * tz
          const tail = along + sn * tx + cs * tz
          const sight =
            smooth((3.15 - Math.max(0, Math.min(along, tail), -Math.max(along, tail))) / 2.14) * layer
          const cameraA = Math.min(a, head - 0.79),
            cameraB = Math.max(b, head + 0.79)
          const leftCost =
            Math.max(0, -a) + 5 * Math.max(0, low - a) + 0.43 * Math.min(2, a - cameraA) * sight
          const rightCost =
            Math.max(0, b) + 5 * Math.max(0, b - high) + 0.43 * Math.min(2, cameraB - b) * sight
          const blocked = side < 0 ? a < low - 0.09 && b < high : b > high + 0.09 && a > low
          if (!side || first || weight < 0.06 || (weight < 0.48 && blocked))
            side = leftCost < rightCost ? -1 : 1
          const move = side < 0 ? Math.min(0, a) : Math.max(0, b)
          const extra = side < 0 ? Math.min(0, cameraA - move) : Math.max(0, cameraB - move)
          // Keep camera clearance inside the lane. A perpendicular view can
          // cross the entire bridge and must never force a head-on encounter.
          const amount = clamp(extra, Math.min(0, -0.69 - move), Math.max(0, 0.68 - move))
          wanted = mix(wanted, move, weight) + amount * sight
          // Yield shoulder room when the detour crosses the next lane.
          // Leave the sword clearance intact if both lanes are occupied.
          for (const other of people) {
            if (!other.available || other === person) continue
            const rx = other.x - x,
              rz = other.z - z
            const offset = rx * cs - rz * sn
            if (abs(offset - wanted) > 0.85) continue
            const separation = abs(rx * sn + rz * cs)
            if (separation > 1.82) continue
            const clearance = 0.79 * smooth((1.82 - separation) / 1.13)
            const direction = offset > shift ? -1 : 1
            const target = offset + direction * clearance
            if (direction * (target - wanted) > 0 && side * target >= side * move * weight - 0.06)
              wanted = target
          }
        } else side = 0
        const previous = shift
        if (talking) sidestep = 0
        else {
          wanted = clamp(wanted, low, high)
          // Ease into a dodge and out again, even if a camera movement or
          // another walker changes the desired side in a single frame.
          const speed = dist < 2.1 ? 2.54 : 1.72
          const change = (wanted - shift) * (abs(wanted) > abs(shift) ? 7.5 : 3.4)
          sidestep = first ? 0 : mix(sidestep, clamp(change, -speed, speed), 1 - Math.exp(-dt * 23))
          shift = first ? wanted : shift + dt * sidestep
        }
        const drift = first ? 0 : shift - previous
        const oldX = mesh.position.x,
          oldZ = mesh.position.z
        const p = mesh.position.set(x + shift * cs, y, z - shift * sn)
        if (regional?.pass && abs(shift) > 1.18) {
          const f = clamp(1.18 / abs(shift))
          p.x = mix(x, p.x, f)
          p.z = mix(z, p.z, f)
        }
        permanent?.constrain(p)
        p.y = road ? regional.height(p.x, p.z) : regional ? 0 : deck(p.z - 24)
        const pathY = p.y
        p.y = footing(mat, p.x, p.y, p.z)
        rig.excavated = p.y !== pathY
        // The inside and outside of a turn cover different distances. Use
        // the actual motion after lane constraints, excluding a world rebase.
        const vx = p.x - oldX, vz = p.z - oldZ, moved = Math.hypot(vx, vz)
        const tracked = !returning && moved <= 4.5 * dt
        const travel = tracked ? moved : Math.hypot(distance, drift)
        const speed = travel / dt
        // Stop the route for dialogue straight away. Let the moving foot
        // finish its transfer instead of snapping both feet into idle.
        speedNow = returning ? speed : mix(speedNow, speed, 1 - Math.exp(-dt * 16))
        walk = (walk + travel / (v.stride * v.scale)) % 1
        walked += travel
        if (!talking) {
          person.x = p.x
          person.y = p.y
          person.z = p.z
          person.yaw = yaw
        }
        // A profile view across the road can span all four lanes. Cull only
        // the walker actually intersecting the shot when steering cannot help.
        if (!talking && (speaking || dist < 12 || opponent)) {
          const blocked = (focus, clearance) => {
            const az = focus.z - eye.z,
              ax = focus.x - eye.x
            const u = clamp(((p.x - eye.x) * ax + (p.z - eye.z) * az) / (0.001 + ax * ax + az * az))
            const viewY = mix(eye.y, focus.y + 1.15, u) - p.y
            return (
              viewY > -0.07 &&
              viewY < 2.04 * v.scale &&
              Math.hypot(p.x - eye.x - u * ax, p.z - eye.z - u * az) < clearance
            )
          }
          if (
            blocked(speaking || hero, speaking ? 0.84 : opponent ? 0.62 : 0.43) ||
            (opponent && blocked(opponent, 0.67))
          ) {
            mesh.visible = false
            return
          }
        }
        person.available = true
        const goal = talking
          ? (person.focusYaw ?? Math.atan2(p.x - eye.x, p.z - eye.z))
          : yaw - clamp(Math.atan2(drift, Math.max(0.45 * dt, distance)), -0.61, 0.61)
        const oldHeading = heading
        heading = first ? goal : turnToward(heading, goal, dt, talking ? 12 : 9.38, talking ? 6.4 : 5.4)
        mesh.rotation.y = heading
        const facing = angle(Math.atan2(p.x - hero.x, p.z - hero.z) - heading)
        const watch = talking ? 1 : smooth((5.52 - dist) / 3.17) * smooth((2.03 - abs(facing)) / 0.68)
        const target = talking
          ? clamp(angle(goal - heading), -0.67, 0.67) + 0.049 * sin(0.67 * t + id)
          : clamp(facing, -0.657, 0.657) * watch
        glance = mix(glance, target, 1 - Math.exp(-dt * 7.9))
        // Only one pose clock per walker. The saga has its own clock,
        // shared with the shopkeepers. In either case move the root first.
        if (own) {
          const step = own.show(true, p, dist, talking) && own.due(t, dist, talking)
          if (!step) return
          const direction = tracked && speed > 0.1
            ? clamp(angle(Math.atan2(-vx, -vz) - heading), -0.75, 0.75) : 0
          own.pose({
            focus: talking,
            t: t + id * 1.7, dt: step, yaw: heading, stride: walked, speed: speedNow, vertical: 0,
            forward: cos(direction), strafe: -sin(direction), turn: returning ? 0 : (heading - oldHeading) / dt,
            floor: (x, z) => (dist < 20 ? footing(mat, x, road ? regional.height(x, z) : regional ? 0 : deck(z - 24), z) : p.y),
            gaze: talking ? angle(goal - heading) : call?.glance ?? clamp(facing, -0.9, 0.9) * watch,
            tilt: talking ? 0 : clamp((hero.y - y) / Math.max(1.3, dist), -0.35, 0.4) * watch,
            voice: talking ? voice : call?.voice, mood: call?.mood ?? (street?.wet ? 'doute' : 'calme'), gesture: call?.gesture,
          })
          return
        }
        const step = clock(t, returning || talking || dist < 17 ? 0 : dist < 31 ? 30 : dist < 49 ? 15 : 10)
        if (!step) return
        const lod = talking || dist < (permanent ? 7.8 : 9.5) ? 0 : dist < (permanent ? 22 : 25) ? 1 : 2
        levels[2] ??= shape(2)
        const selected = (levels[lod] ??= shape(lod))
        mesh.geometry = selected.g
        rig.dt = step
        rig.walking = smooth(speedNow / Math.max(0.5, pace * 0.85))
        let grade = 0
        if ((permanent || rig.excavated) && dist < 20) {
          const tx = sin(heading) * 0.345,
            tz = cos(heading) * 0.345
          const support = (x, z) =>
            footing(mat, x, road ? regional.height(x, z) : regional ? 0 : deck(z - 24), z)
          grade = clamp((support(p.x - tx, p.z - tz) - support(p.x + tx, p.z + tz)) / 0.69, -0.27, 0.27)
        }
        animate(rig, v, t, walk, heading, p, glance, grade)
        const residual = talking ? -glance : angle(facing - glance)
        const lift = talking
          ? -0.029
          : clamp((hero.y - y + 1.62 * (1 - v.scale)) / Math.max(1.3, dist), -0.41, 0.46)
        expression(rig, v, t, step, watch, residual, lift, talking ? voice : null)
        selected.pose(t)
      }
      list.push(own ? (t, hero, speaking, voice) => {
        tick(t, hero, speaking, voice)
        if (!mesh.visible) own.show(false)
        if (!inRange) own.leave()
      } : tick)
    }
  }
  if (regional?.pass) {
    const road = regional.pass,
      seed = road.seed
    const count = Math.max(2, Math.round(road.len * (road.town ? 0.06 + seed * 0.018 : 0.023 + seed * 0.018)))
    path(0, 0, road.len, road.town ? 1.49 : 0.983, 1.04 + seed * 0.42, count, seed * road.len, road)
  } else if (regional) {
    path(0, -12, 84, 1.872, 1.07 + 0.19 * regional.seed, 13, 16.75 + regional.seed * 94)
    if (regional.market) {
      // Allow the semicircular turns to fit entirely inside each street.
      path(0, 89.56, 247.44, 1.31, 1.147, 15, 5.436, regional.market[0])
      path(0, -75.61, 75.61, 1.057, 1.09, 8, 12.167, regional.market[1])
    }
  } else {
    path(0, -27, 55, 1.02, 1.263, 10, 49.12)
    path(0, -27, 55, 2.037, 1.077, 10, 31.7)
    path(-56, 17.1, 30.9, 1.151, 1.21, 4, 3.8)
    path(56, 17.1, 30.9, 1.26, 1.172, 4, 6.17)
    path(0, 84, 131, 1.551, 1.189, 8, 2.91)
    for (const local of standing) list.push(residentAt(parent, mat, local))
  }
  // Stalls arrive after the city lots have streamed in. Their people share
  // conversation and challenge selection with the walkers in these streets.
  let vendors = null
  const update = (t, hero, speaking, voice) => {
    if (!vendors && regional?.stalls) {
      const lots = regional.stalls()
      vendors = lots?.length
        ? shopkeepers(parent, mat, lots, placeholder, releases, regional.colors, people)
        : []
    }
    for (const tick of list) tick(t, hero, speaking, voice, true)
    if (vendors) for (const tick of vendors) tick(t, hero, speaking, voice)
  }
  update.dispose = () => {
    releases.forEach((drop) => drop())
    placeholder?.dispose()
  }
  update.people = people
  return update
}
