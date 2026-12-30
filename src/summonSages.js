import { bristles } from './bijuSculpt.js'
import { Coat, both, ivory, mm, oval, eyes, plume, flutter, furLine, brushMarks } from './beastSculpt.js'
import { V, cos, sin, TAU, tint, array, CLOTH, METAL, GOLD } from './geo.js'
import { frogSkin } from './summonLegs.js'
import { Quaternion } from 'three'

const ink = 0x211c28
const bronze = 0xbe8751

// Hand-built frog fingers are webbed at the base. The last phalanx
// widens into a pad, or curls forward around a shaft.
function digits(b, tone, s, grip = false) {
  b.ball(0, -14, 0, 26, 26, 14, tone, 22, 18)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 12
    const u = x * 1.49
    const p = grip ? [x, -22, -29] : [u, -75 + Math.abs(x) * 0.89, -21]
    b.line([[x, -18, 0], [grip ? x : u * 0.818, -41, -5], p], [8, 6, 5], tone, 22, 10, 3)
    b.ball(...p, 6.6, 8, 6.7, tone, 22, 12)
  }
  b.line(
    [
      [-19 * s, -7, 0],
      [-34 * s, -21, -8],
      [-32 * s, -35, -16],
    ],
    [8, 7.3, 4],
    tone,
    22,
    8,
    3,
  )
}
function meshSleeve(b, y, h, w) {
  b.lathe(
    0,
    y,
    0,
    [
      [-h, w],
      [0, w * 1.074],
    ],
    0x907660,
    CLOTH,
    18,
  )
  for (const s of both)
    for (let k = 0; k < 11; k++) {
      const row = array(12, (i) => {
        const a = (TAU * k) / 11 + s * i * 0.157
        const r = w * (1.171 - i * 0.007)
        return [r * sin(a), y - (h * i) / 11, r * cos(a)]
      })
      b.line(row, 1.211, 0x211721, CLOTH, 6)
    }
}
function fork(parent, mat) {
  const grip = mm(parent)
  const tool = mm(grip)
  tool.name = 'sasumata'
  const b = new Coat(tool, mat)
  b.lathe(
    0,
    0,
    0,
    [
      [-172, 14],
      [-168, 17],
      [-152, 14],
      [-139, 11],
      [342, 12],
      [349, 21],
      [391, 24],
    ],
    0x3e473c,
    METAL,
    18,
  )
  for (let j = 0; j < 7; j++)
    b.lathe(
      0,
      312 + j * 7,
      0,
      [
        [0, 14],
        [4, 14],
        [6, 13],
      ],
      0x69705a,
      METAL,
      14,
    )
  for (const s of both) {
    b.line(
      [
        [0, 371, 0],
        [s * 63, 382, 0],
        [s * 101, 431, 0],
        [s * 105, 503, 0],
        [s * 95, 567, 0],
      ],
      [32, 24, 17, 13, 1],
      0x434938,
      METAL,
      16,
      4,
    )
    for (let j = 0; j < 3; j++) {
      b.line(
        [
          [s * (97 + j * 4), 429 + j * 35, 0],
          [s * (123 + j), 439 + j * 35, 0],
          [s * 141, 458 + j * 35, 0],
        ],
        [14, 9, 1],
        0x4c513f,
        METAL,
        8,
        2,
      )
    }
  }
  b.finish()
  return grip
}
// The scabbards stay strapped behind the shoulders while the swords
// rotate from the webbed hands. Use the same curve for sheath and steel.
function toadSword(parent, mat, twin, s) {
  const pivot = mm(parent)
  const tool = mm(pivot)
  tool.name = s > 0 ? 'toad-sword' : 'offhand-sword'
  const b = new Coat(tool, mat)
  const finish = twin ? 0x292333 : 0xb78957
  const length = twin ? 455 : 392
  const width = twin ? 19 : 31
  b.lathe(
    0,
    0,
    0,
    [
      [-81, 13],
      [-74, 16],
      [-65, 12],
      [32, 11],
      [43, 14],
      [51, 14],
    ],
    finish,
    23,
    14,
  )
  for (let j = 0; j < 9; j++)
    b.lathe(
      0,
      -61 + j * 11,
      0,
      [
        [0, 13],
        [5, 13],
      ],
      twin ? 0x496a72 : 0xd9ad71,
      2,
      12,
    )
  b.lathe(
    0,
    47,
    0,
    [
      [-6, twin ? 34 : 18, twin ? 39 : 28],
      [4, twin ? 34 : 18, twin ? 39 : 28],
    ],
    0xcf9a52,
    GOLD,
    14,
  )
  const bladeRows = array(15, (i) => {
    const u = i / 14,
      z = -u * u * 33
    const w = width * (1 - 0.12 * u) * (i === 14 ? 0.007 : 1)
    const y = 49 + u * length
    return [
      [0, w],
      [6, 0.581 * w],
      [6, -w * 0.612],
      [0, -w],
      [-6, -w * 0.612],
      [-6, 0.581 * w],
    ].map(([x, h]) => V(x, y, z + h))
  })
  b.skin(bladeRows, (i) => [0xe9f3fb, 0xa5adbc, 0xf6fcff, 0xdbeaf5, 0x69717d, 0xc0c5d0][i], METAL, false)
  b.finish()
  const scabbard = mm(parent)
  const sc = new Coat(scabbard, mat)
  const q = (i) => [0, 47 + length * i, -33 * i * i]
  sc.line(
    array(9, (i) => q(i / 8)),
    width * 1.03,
    twin ? 0x453132 : 0xd1a775,
    23,
    14,
  )
  for (const i of [0, 0.061, 0.942, 0.971]) sc.line([q(i), q(i + 0.028)], width * 1.111, 0x473634, METAL, 14)
  sc.finish()
  scabbard.position.set(s * (twin ? 0.166 : 0.131), twin ? 0.476 : 0.431, twin ? 0.186 : 0.177)
  scabbard.rotation.set(0, 0, s * (twin ? 2.54 : 2.37))
  pivot.scabbard = scabbard
  return pivot
}
function scroll(parent, mat) {
  const reel = mm(parent, 0, -29, -9)
  const b = new Coat(reel, mat)
  b.lathe(
    0,
    0,
    0,
    [
      [-142, 11],
      [-120, 13],
      [-118, 41],
      [-102, 46],
      [102, 46],
      [118, 41],
      [121, 13],
      [142, 11],
    ],
    (i, j) => (j > 2 && j < 5 ? 0x268276 : 0xbda891),
    CLOTH,
    28,
  )
  for (const s of both) {
    for (const [y, c] of [
      [74, 0x892932],
      [82, 0x332940],
      [91, 0x982939],
    ])
      b.lathe(
        0,
        s * y,
        0,
        [
          [-4, 47],
          [4, 47],
        ],
        c,
        CLOTH,
        24,
      )
  }
  b.finish()
  return reel
}
function arms(base, mat, key, config) {
  const { tone, coat, sleeve, wide, y, long = 1 } = config
  const ape = key === 'enma'
  const lead = key === 'fukasaku' || key === 'kosuke' || ape ? 1 : -1
  const ken = key === 'gamaken'
  const twin = key === 'gamahiro',
    sword = twin || key === 'gamabunta'
  const parts = []
  for (const s of both) {
    const arm = mm(base, s * wide, y, ape ? -26 : -34)
    const b = new Coat(arm, mat)
    const alt = sleeve ? coat : tone
    const l = long * 112
    b.ball(0, -17, 0, 40 * long, 42 * long, 42 * long, alt, 22, 18)
    b.lathe(
      0,
      0,
      0,
      [
        [-l, 31 * long],
        [-l * 0.861, 33 * long],
        [-l * 0.66, 37 * long],
        [-l * 0.4, 33 * long],
        [0, 38 * long],
        [0.13 * l, 27 * long],
      ],
      alt,
      sleeve ? CLOTH : 22,
      22,
    )
    if (sleeve)
      b.lathe(
        0,
        -l,
        0,
        [
          [0, 35 * long],
          [7, 38 * long],
          [16, 37 * long],
        ],
        tint(alt, 0.816),
        CLOTH,
        20,
      )
    if (key === 'gama')
      b.line(
        [
          [0, -l, 27],
          [20, -l * 0.661, 29],
          [-12, -l * 0.331, 27],
          [1, 0, 31],
        ],
        [2, 9, 11, 2],
        0x20384b,
        22,
        7,
        3,
      )
    b.finish()
    const elbow = mm(arm, 0, -l, 0)
    const f = new Coat(elbow, mat)
    const handTone = ape ? 0xaa6531 : tone
    f.lathe(
      0,
      0,
      0,
      [
        [-l * 0.877, l * 0.193],
        [-l * 0.72, l * 0.209],
        [-l * 0.203, l * 0.266],
        [0, l * 0.258],
        [0.151 * l, l * 0.177],
        [l * 0.227, l * 0.029],
      ],
      handTone,
      22,
      18,
    )
    if (ken || ape) meshSleeve(f, 0, l * 0.785, l * 0.271)
    f.finish()
    const grip = mm(elbow, 0, -l * 0.856, 0)
    const d = new Coat(grip, mat)
    d.place(
      0,
      0,
      0,
      0,
      () => digits(d, handTone, s, twin || ((sword || ken || key === 'gama') && s > 0)),
      long,
    )
    d.finish()
    let tool = null
    if (sword && (twin || s > 0)) tool = toadSword(base, mat, twin, s)
    if (s > 0 && ken) tool = fork(base, mat)
    if (s > 0 && key === 'gama') tool = scroll(base, mat)
    parts.push({ arm, elbow, grip, s, tool })
  }
  const rot = new Quaternion(),
    offset = base.position.clone()
  return (t, m, response) => {
    const a = m?.attack
    const drift = response?.breathTime ?? t
    for (const { arm, elbow, grip, s, tool } of parts) {
      const strike = (s > 0 ? a?.near : a?.far) || 0
      const hand = tool && (!(ken || sword) || m?.drawn !== false)
      const armUp = key === 'fukasaku' && s > 0 && !m?.guard
      const outside = key === 'shima'
      const u = (m?.roll || 0) * s
      // Give one free hand the accent. The weapon's grip stays locked.
      const cue = !hand && response ? response.gesture * (s === lead ? 1 : .22) : 0
      arm.rotation.set(
        (hand ? 0.44 : outside ? 0.292 : armUp ? 0.153 : 0.115) +
          0.035 * sin(drift * 2.8) +
          u * 0.54 +
          0.73 * strike +
          0.212 * (m?.guard || 0),
        s * (hand ? 0.028 : -0.07),
        s *
          ((armUp ? 1.77 : outside ? 0.889 : hand ? 0.418 : 0.59) -
            0.217 * strike +
            0.071 * cos(drift * 1.92) +
            0.14 * (m?.air || 0)),
        'YXZ',
      )
      elbow.rotation.x =
        (hand ? 1.247 : armUp ? 0.38 : outside ? 1.535 : 1.219) +
        0.114 * sin(drift * 2.51) -
        0.614 * strike -
        0.177 * u
      elbow.rotation.z = s * (outside ? -0.98 : armUp ? 0.672 : -0.73)
      grip.rotation.x = hand ? -0.137 : 0.21
      if (response && !hand) {
        if (armUp) {
          // The sage's raised hand settles between replies.
          arm.rotation.z -= .80 - .47 * cue
          elbow.rotation.z -= .31 - .18 * cue
        } else {
          arm.rotation.x += (outside ? .12 : .21) * cue
          arm.rotation.z += s * .13 * cue
          elbow.rotation.x += .13 * cue
          grip.rotation.x -= .17 * cue
        }
      }
      if (tool) {
        if (hand) {
          rot.copy(arm.quaternion)
          tool.position.copy(elbow.position).applyQuaternion(rot).add(arm.position)
          rot.multiply(elbow.quaternion)
          tool.position.addScaledVector(offset.copy(grip.position).applyQuaternion(rot), 1)
          tool.position.z -= 0.016
          tool.position.y -= 0.024
          tool.rotation.set(
            sword
              ? -0.264 + (a?.handX || 0) * (0.093 + 0.907 * strike)
              : ken
                ? -0.281 + (a?.handX || 0)
                : -0.112,
            sword ? s * (a?.handY || 0) : ken ? a?.handY || 0 : 0.044,
            sword
              ? s * (-0.713 + (a?.handZ || 0) * strike - 0.078 * u)
              : -0.7 + (ken ? a?.handZ || 0 : 0.326 * strike) - 0.131 * u,
            'YXZ',
          )
        } else if (sword) {
          tool.position.copy(tool.scabbard.position)
          tool.rotation.copy(tool.scabbard.rotation)
        } else {
          tool.position.set(0.007, 0.217, 0.151)
          tool.rotation.set(0.16, 0.05, -1.288)
        }
      }
    }
  }
}
const toads = {
  gamabunta: [2.963, 0x28304c, 0xad5947, 0xb96d52],
  gamahiro: [2.741, 0x355d74, 0x5ca7a9, 0x88c4bc],
  gamamaru: [2.714, 0x5c4443, 0xbb8368, 0xbb8368],
  gamatatsu: [1.412, 0x205386, 0xfcc149, 0xffcb61],
  fukasaku: [1, 0x554847, 0x9ea864, 0x7d8b50],
  shima: [0.896, 0x392c41, 0xeae289, 0xb7ab48],
  kosuke: [1.165, 0x36384f, 0xb73544, 0x9e2c34],
  gama: [1.845, 0x22334b, 0xc45c44, 0xd18c66],
  gamaken: [2.789, 0x523c2a, 0xd4505d, 0x91393c],
}
export function frog(body, mat, key, anim) {
  const [sc, coat, tone, belly] = toads[key]
  const father = key === 'fukasaku',
    mother = key === 'shima',
    junior = key === 'kosuke'
  const ken = key === 'gamaken',
    elder = mother || father
  const bunta = key === 'gamabunta',
    hiro = key === 'gamahiro',
    maru = key === 'gamamaru',
    tatsu = key === 'gamatatsu'
  const base = mm(body)
  base.scale.setScalar(sc)
  const b = new Coat(base, mat)
  b.lathe(
    0,
    0,
    0,
    [
      [105, 47, 51, 0, 42],
      [123, 112, 112, 0, 29],
      [176, 154, 139, 0, 28],
      [227, 161, 142, 0, 21],
      [302, 131, 112, 0, 8],
      [361, 116, 94],
      [427, 124, 94],
      [452, 86, 71],
    ],
    (i, j) => (j > 4 && ken ? coat : tone),
    22,
    30,
  )
  b.ball(0, 252, -47, 121, 112, 85, belly, 22, 24)
  if (elder || ken || bunta || tatsu) {
    b.lathe(
      0,
      0,
      0,
      [
        [96, 191, 137, 0, 56],
        [107, 193, 142, 0, 53],
        [228, 178, 132, 0, 45],
        [302, 148, 121],
        [371, 162, 117],
        [422, 149, 115],
        [441, 111, 76],
      ],
      (i, j) => tint(coat, 0.971 + 0.106 * sin(i * 1.73 + j * 0.193)),
      CLOTH,
      32,
      (p, a, j) => {
        if (j < 3) {
          p.y += 15 * sin(6 * a)
          p.z += 11 * cos(7 * a)
        }
      },
    )
    for (const s of both) {
      for (let j = 0; j < 3; j++)
        b.line(
          [
            [s * 106, 399 + j * 13, 4],
            [s * 119, 376 + j * 21, -64],
            [s * 69, 357 + j * 17, -104],
            [0, 344 + j * 14, -117],
          ],
          [17, 21, 24, 23],
          tint(coat, 1 + 0.11 * j),
          CLOTH,
          12,
          3,
        )
      b.line(
        [
          [0, 364, -143],
          [s * 17, 297, -142],
          [s * 68, 197, -112],
          [s * 103, 101, -79],
        ],
        [3, 12, 24, 19],
        tint(coat, 1.136),
        CLOTH,
        9,
        3,
      )
    }
    if (mother)
      b.line(
        [
          [0, 366, -141],
          [16, 291, -157],
          [0, 229, -146],
          [-11, 148, -109],
        ],
        [8, 7, 5, 4],
        0xe8c540,
        GOLD,
        10,
        3,
      )
    if (ken) {
      b.ball(0, 348, 171, 174, 225, 96, 0xd9c8a9, CLOTH, 34)
      for (const s of both)
        b.line(
          [
            [s * 72, 111, 174],
            [s * 166, 253, 141],
            [s * 175, 409, 162],
            [s * 113, 518, 171],
            [0, 570, 172],
          ],
          [9, 9, 8, 9, 8],
          0x87674c,
          CLOTH,
          10,
          4,
        )
    }
  }
  if (bunta || tatsu) {
    for (const s of both) {
      b.line(
        [
          [s * 137, 417, -37],
          [s * 104, 368, -91],
          [s * 83, 313, -125],
          [s * 99, 231, -101],
          [s * 113, 131, -64],
        ],
        [18, 26, 23, 18, 14],
        bunta ? 0xdedbc8 : 0x274168,
        2,
        13,
        3,
      )
      if (bunta)
        b.line(
          [
            [s * 31, 351, -131],
            [s * 61, 311, -138],
            [s * 47, 284, -134],
            [s * 27, 273, -138],
            [s * 29, 303, -141],
          ],
          [3, 6, 6, 6, 2],
          0x8c2935,
          22,
          10,
          3,
        )
      else
        b.line(
          [
            [s * 65, 248, -121],
            [s * 37, 262, -137],
            [s * 29, 231, -137],
            [s * 46, 239, -137],
          ],
          [3, 8, 7, 3],
          0xd76612,
          22,
          10,
          4,
        )
    }
  }
  if (maru) {
    for (let i = 0; i < 32; i++) {
      const a = (TAU * i) / 32
      b.ball(147 * sin(a), 341 + 32 * cos(a), 137 * cos(a), 13, 13, 13, 0x442d28, 23, 12)
    }
    b.ball(0, 282, -141, 54, 52, 22, 0xc0c5d3, 23, 24)
    b.ring(0, 282, -146, 53, 53, 4, 0x503340, 23)
    for (const [x, y, dx, dy] of [
      [-17, 303, -30, 286],
      [-19, 292, -19, 265],
      [-2, 285, -2, 266],
      [-1, 266, 25, 266],
      [25, 266, 25, 290],
      [12, 265, 12, 302],
    ])
      b.line(
        [
          [x, y, -164],
          [dx, dy, -164],
        ],
        2.6,
        ink,
      )
  }
  if (junior || key === 'gama') {
    b.lathe(
      0,
      382,
      0,
      [
        [-31, 123, 115],
        [-22, 132, 126],
        [23, 132, 127],
        [34, 129, 114],
      ],
      junior ? 0x3c4436 : 0x858aa6,
      CLOTH,
      28,
    )
    for (const s of both) {
      b.ball(s * 55, 375, -109, 29, 25, 27, 0xc2c4cd, METAL, 18)
      b.ring(s * 55, 375, -131, 19, 15, 3, 0x343349, METAL)
    }
    if (!junior) {
      for (let j = 0; j < 4; j++)
        b.lathe(
          0,
          177 + j * 16,
          0,
          [
            [-11, 146 + j * 6, 142, 0, 19],
            [8, 151 + j * 5, 145, 0, 18],
          ],
          j % 2 ? 0xb7aa9b : 0xe6d7bf,
          CLOTH,
          28,
        )
      b.ball(0, 368, -135, 27, 29, 14, 0xaba7d0, 22, 20)
      b.line(
        [
          [-12, 370, -148],
          [0, 380, -149],
          [14, 369, -148],
          [0, 354, -149],
          [-13, 370, -148],
        ],
        2.11,
        ink,
      )
    }
  }
  b.finish()
  const head = mm(base, 0, 489, -10)
  anim.face = head
  head.scale.set(
    bunta ? 1.14 : hiro ? 1.11 : ken ? 1.06 : 1,
    maru ? 1.08 : bunta ? 1.02 : hiro ? 0.96 : 1,
    hiro ? 1.12 : 1,
  )
  const f = new Coat(head, mat)
  // Split the muzzle at the lip. The same curved profile forms the top
  // of the mobile jaw and the edge of the cheek resting above it.
  const bend = tatsu ? -23 : maru || mother ? -9 : hiro || ken || junior ? 17 : bunta ? 13 : 1
  const lipY = (x) => -49 - bend * (x / 155) ** 2
  const lip = array(39, (i) => {
    const a = 1.36 * (i / 19 - 1)
    return [155 * sin(a), lipY(155 * sin(a)), -37 - 147 * cos(a)]
  })
  const weight = array(
    lip.length,
    (i) => 0.81 + Math.max(0, Math.sin((Math.PI * i) / (lip.length - 1))) ** 0.36,
  )
  const width = bunta || mother ? 4.2 : tatsu ? 3.1 : 1.9
  f.ball(0, 0, 0, 171, 116, 163, tone, 22, 36, (p) => {
    p.y = Math.max(lipY(p.x), p.y)
  })
  f.ball(0, -27, -38, 169, 72, 151, tone, 22, 36, (p) => {
    const y = lipY(p.x) + 27
    if (p.y < y) p.y = y + 0.07 * (p.y - y)
  })
  f.line(
    lip,
    weight.map((w) => w * width),
    mother ? 0x923777 : bunta ? 0x881e36 : tatsu ? 0xdc5d16 : ink,
    22,
    8,
  )
  if (bunta || mother || tatsu)
    f.line(
      lip.map(([x, y, z]) => [x, y + width * 1.16, z - 1]),
      weight.map((w) => w * 1.28),
      tint(ink, 0.75),
      0,
      8,
    )
  if (!mother && !tatsu) {
    const muzzle = oval(169, 72, 151, -38, -27)
    for (const s of both) {
      f.trace(
        muzzle,
        [
          [s * 16, -9],
          [s * 31, -14],
          [s * 54, -11],
        ],
        1.35,
        tint(tone, 0.69),
        1.26,
      )
      f.trace(
        muzzle,
        [
          [s * 6, -39],
          [s * 29, -42],
          [s * 68, -37],
          [s * 118, -47],
          [s * 147, -43],
        ],
        1.21,
        tint(tone, 0.75),
        1.8,
      )
    }
  }
  if (maru) {
    f.lathe(
      0,
      95,
      2,
      [
        [-31, 133, 143],
        [13, 158, 174],
        [63, 161, 182],
        [84, 168, 181],
      ],
      0x26202e,
      CLOTH,
      32,
    )
    f.box(0, 173, 0, 487, 21, 366, 0x231e31, 5, CLOTH)
    for (const s of both) {
      f.line(
        [
          [s * 201, 171, -157],
          [s * 214, 112, -149],
          [s * 216, 81, -143],
        ],
        [2, 2, 2],
        bronze,
        GOLD,
        8,
      )
      f.line(
        [
          [s * 216, 88, -143],
          [s * 216, 72, -143],
          [s * 213, 43, -139],
        ],
        [4, 7, 7],
        bronze,
        CLOTH,
        10,
      )
    }
  }
  if (bunta) {
    f.line(
      [
        [-111, -48, -161],
        [-139, -61, -206],
        [-172, -89, -229],
        [-225, -109, -257],
      ],
      [4, 5, 5, 6],
      0x553229,
      23,
      10,
      3,
    )
    f.lathe(
      -222,
      -107,
      -256,
      [
        [-11, 10],
        [0, 11],
        [14, 11],
        [17, 18],
        [41, 19],
        [43, 17],
        [43, 14],
        [36, 12],
      ],
      bronze,
      GOLD,
      18,
    )
    f.ball(-222, -66, -256, 14, 2, 14, ink, 23, 14)
  }
  const shade = bunta
    ? 0x7d2c37
    : hiro
      ? 0x2e596a
      : tatsu
        ? 0xdc7917
        : maru
          ? 0x9c6e57
          : key === 'gama'
            ? 0x21384f
            : junior
              ? 0x47374e
              : ken
                ? 0x923547
                : tint(tone, 0.684)
  for (const s of both) {
    f.ball(s * 91, 42, -66, 72, 72, 74, tone, 22, 22)
    f.ball(
      s * 86,
      44,
      -112,
      64,
      62,
      38,
      (i, j) => (tatsu && j > 2 && j < 9 && cos((i * TAU) / 22) < -0.62 ? ivory : mother ? 0xd8ae55 : shade),
      22,
      22,
    )
    if (bunta || maru) {
      for (let j = 0; j < 7; j++) {
        const x = s * (23 + 11 * j),
          y = 68 + 28 * sin(j * 2.343),
          z = oval(171, 116, 163)(x, y)
        f.ball(x, y, z, 8, 5, 5, tint(tone, 0.843 + 0.063 * sin(j)), 22, 14)
      }
      if (bunta)
        f.line(
          [
            [s * 31, 31, -153],
            [s * 64, 65, -161],
            [s * 127, 97, -119],
            [s * 159, 104, -69],
          ],
          [6, 22, 27, 6],
          tone,
          22,
          13,
          3,
        )
      if (maru) {
        f.line(
          [
            [s * 62, 22, -146],
            [s * 91, 15, -149],
            [s * 127, 21, -135],
          ],
          [1, 3, 1],
          shade,
          22,
          8,
          4,
        )
        for (let j = 0; j < 3; j++)
          f.line(
            [
              [s * 4, 76 + j * 8, -129 + j * 12],
              [s * 27, 77 + j * 8, -122 + j * 12],
              [s * 61, 84 + j * 8, -109 + j * 12],
            ],
            [2, 2, 1],
            shade,
            22,
            9,
            4,
          )
      }
    }
    if (tatsu) f.ball(s * 105, -16, -135, 45, 43, 36, 0xfcb133, 22, 22)
    if (junior || ken) {
      for (let j = 0; j < 4; j++)
        f.lock(
          [94 * s, 34 - j * 17, -148],
          [s * 117, 36 - j * 15, -136],
          [s * 147, 54 - j * 23, -99],
          8,
          shade,
          22,
        )
    }
    f.line(
      [
        [s * 17, 2, -178],
        [s * 20, 6, -176],
        [s * 24, 5, -176],
        [s * 27, 0, -177],
      ],
      [0.2, 2.4, 2, 0.2],
      ink,
      22,
      7,
      3,
    )
    // Creases and colour patches follow the muzzle as the head turns.
    // On the elders they spread around the corners of the mouth.
    const cheek = oval(169, 72, 151, -38, -27)
    const draw = (pts, r, c) =>
      f.trace(
        cheek,
        pts.map(([x, y]) => [s * x, y]),
        r,
        c,
        1.3,
      )
    if (bunta || hiro || maru || elder || ken) {
      draw(
        [
          [42, 6],
          [66, -5],
          [97, 1],
          [124, 13],
        ],
        1.6,
        tint(shade, 0.77),
      )
      draw(
        [
          [111, -28],
          [134, -33],
          [151, -27],
          [161, -16],
        ],
        1.8,
        tint(shade, 0.78),
      )
    }
    if (maru || elder) {
      draw(
        [
          [3, -29],
          [30, -31],
          [57, -27],
          [84, -29],
        ],
        1.2,
        tint(tone, 0.62),
      )
      draw(
        [
          [108, -17],
          [129, -21],
          [149, -13],
        ],
        1.3,
        tint(tone, 0.67),
      )
    }
    if (ken || junior) {
      draw(
        [
          [61, 29],
          [95, 8],
          [115, -15],
          [109, -36],
          [89, -57],
        ],
        junior ? 9 : 7,
        shade,
      )
      if (junior)
        draw(
          [
            [0, -10],
            [49, -14],
            [94, -40],
            [109, -57],
          ],
          7,
          shade,
        )
    }
    if (key === 'gama') {
      draw(
        [
          [18, 8],
          [28, 19],
          [38, 16],
          [47, 0],
          [69, -11],
          [85, -1],
          [78, 6],
          [70, -3],
        ],
        4,
        shade,
      )
      draw(
        [
          [88, 13],
          [112, 0],
          [127, -15],
          [144, -8],
          [147, 2],
        ],
        6,
        shade,
      )
      f.trace(
        oval(171, 116, 163),
        [
          [s * 12, 32],
          [s * 7, 58],
          [s * 27, 66],
          [s * 36, 83],
          [s * 25, 97],
          [s * 16, 85],
          [s * 24, 79],
        ],
        5,
        shade,
        2,
      )
    }
    if (bunta) {
      for (let j = 0; j < 5; j++) {
        const x = s * (76 + 15 * j),
          y = -21 + 10 * sin(j * 2.7),
          z = cheek(x, y)
        f.ball(x, y, z, 4.7, 3.8, 3, tint(tone, 0.745 + 0.12 * sin(j)), 22, 12)
      }
      if (s > 0) {
        f.line(
          [
            [s * 132, 87, -133],
            [s * 109, 73, -152],
            [s * 94, 59, -162],
          ],
          [1, 3.5, 2],
          0x7c3838,
          0,
          6,
          3,
        )
        draw(
          [
            [83, 15],
            [68, 1],
            [63, -21],
            [55, -37],
          ],
          2.6,
          0x773136,
        )
      }
    }

    if (junior || ken || key === 'gama' || hiro)
      f.line(
        [
          [s * 33, 33, -151],
          [s * 64, 56, -153],
          [s * 121, 96, -115],
          [s * 155, 139, -43],
        ],
        [5, 18, 22, 1],
        junior || ken ? tone : shade,
        22,
        12,
        4,
      )
    else if (!bunta && !tatsu && !mother)
      f.line(
        [
          [s * 33, 37, -151],
          [s * 64, 65, -153],
          [s * 121, 79, -115],
          [s * 155, 72, -43],
        ],
        [5, 11, 13, 1],
        tone,
        22,
        12,
        4,
      )
    if (ken) {
      f.lock([65 * s, 46, -113], [103 * s, 69, -132], [131 * s, 159, -108], 38, 0xe4565e, 22)
      f.line(
        [
          [s * 62, 35, -148],
          [s * 92, 65, -146],
          [s * 115, 92, -136],
        ],
        [1, 9, 1],
        ink,
      )
    }
    if (father) {
      for (let i = 0; i < 10; i++) {
        const y = 77 + i * 3
        f.lock(
          [s * (22 + 4 * i), 55, -139],
          [s * (86 + 4 * i), y, -144],
          [s * (148 + i * 2), y - 6 + 18 * sin(i), -108],
          10,
          ivory,
          21,
        )
      }
      for (let j = 0; j < 5; j++)
        f.lock(
          [15 * s, 47, -147],
          [65 * s, 83 - j * 3, -152],
          [s * (151 + j * 8), 100 - j * 13, -106],
          19,
          0xe2dfd7,
          22,
        )
      for (let j = 0; j < 4; j++)
        f.lock(
          [129 * s, 33 - j * 11, -66],
          [s * 168, 43 - j * 12, -72],
          [s * (172 + 7 * j), 82 - 34 * j, -37],
          22,
          0xc0bcb2,
          22,
        )
    }
    if (mother) {
      f.ball(174 * s, -18, 6, 16, 43, 35, 0x813c7f, CLOTH)
      f.line(
        [
          [s * 157, 17, -42],
          [s * 164, -16, -28],
          [s * 153, -41, -39],
        ],
        [1, 4, 1],
        0xa48f46,
        0,
        7,
        3,
      )
    }
    if (key === 'gama')
      for (let j = 0; j < 2; j++)
        f.line(
          [
            [s * (91 + j * 2), 12 - j * 8, -149],
            [s * (131 + j * 3), 26 - j * 15, -107],
            [s * 165, 6 - j * 11, -13],
            [s * 130, 71 - j * 14, 81],
          ],
          [2, 8, 5, 1],
          shade,
          22,
          8,
          2,
        )
  }
  if (father)
    for (let j = -2; j <= 2; j++)
      f.lock([j * 18, 78, -18], [j * 21, 143, -11], [j * 32, 223 - 29 * Math.abs(j), 13], 27, 0xe2dfd7, 22)
  if (mother)
    for (let j = -3; j <= 3; j++)
      f.ball(j * 49, 148 - j * j * 8, 1, 69, 66, 103, tint(0x753685, 1 - 0.06 * Math.abs(j)), 22, 20)
  if (maru || tatsu || mother) {
    // Wrinkled lids for the old sage, raised corners for the smiling child.
    for (const s of both) {
      const dome = oval(64, 62, 38, -112, 44)
      for (let j = 0; j < (maru ? 3 : 1); j++)
        f.trace(
          (x, y) => dome(x - s * 86, y),
          [
            [s * 57, 36 + 9 * j],
            [s * 82, (tatsu ? 56 : 43) + 9 * j],
            [s * 109, (tatsu ? 51 : 42) + 9 * j],
            [s * 128, 36 + 7 * j],
          ],
          j ? 1.3 : 3.3,
          j ? tint(tone, 0.68) : ink,
          3.7,
        )
    }
  } else {
    anim.blink = eyes(head, mat, {
      x: 91,
      y: bunta ? 35 : 41,
      z: -147,
      w: bunta ? 37 : 34,
      h: bunta ? 17 : ken ? 19 : 24,
      slit: bunta || hiro ? 0.83 : 1,
      bar: bunta || hiro,
      tilt: ken || bunta || father ? 0.316 : junior ? 0.151 : 0.21,
      color: ken ? ivory : 0xe9b84e,
      iris: ken ? 0x6a4836 : 0,
      side: 0.29,
    })
  }
  f.finish()
  const jaw = mm(head, 0, -48, -13)
  anim.jaw = jaw
  const m = new Coat(jaw, mat)
  m.lathe(
    0,
    0,
    -24,
    [
      [-68, 20, 18],
      [-61, 77, 85],
      [-45, 120, 125],
      [-26, 144, 148],
      [-10, 153, 154],
      [4, 154, 158],
      [7, 141, 151],
      [3, 12, 16],
    ],
    (i, j) => (j > 5 ? 0x612435 : hiro ? 0xb9e8d9 : key === 'gama' || junior ? belly : tint(tone, 0.947)),
    22,
    40,
    (p, a, j) => {
      p.y += (lipY(p.x) + 49) * Math.min(1, j / 4)
    },
  )
  // Hide the collar behind the throat when the jaw swings open.
  m.ball(0, 14, -112, 101, 34, 40, 0x481e2a, 0, 24)
  m.ball(0, 7, -132, 65, 12, 21, 0x9b4453, 22, 24)
  if (father)
    for (let j = -1; j <= 1; j++)
      m.lock([j * 13, -49, -133], [j * 21, -72, -147], [j * 18, -121, -141], 19, 0xe4ddca, 22)
  m.finish()
  const drive = arms(base, mat, key, {
    tone: frogSkin[key],
    coat,
    sleeve: elder || ken || bunta,
    wide: 152,
    y: 338,
  })
  if (!elder) anim.animate = drive
  else {
    // Both sages catch an enemy with a tongue flick. The wind-up comes
    // from the jaw. Retract before the last turn of the chain.
    const tongue = mm(head, 0, -53, -176)
    const l = new Coat(tongue, mat)
    l.line(
      [
        [0, 0, 0],
        [4, -9, -64],
        [7, 4, -127],
        [4, 24, -238],
        [-3, 39, -363],
        [0, 56, -473],
      ],
      [13, 13, 9, 7, 5, 4],
      0xba5966,
      22,
      12,
      4,
    )
    l.ball(0, 55, -479, 13, 7, 19, 0xe58784, 22, 14)
    l.finish()
    anim.animate = (t, m, response) => {
      drive(t, m, response)
      const length = m?.attack.free || 0
      tongue.visible = length > 0.018
      tongue.scale.z = Math.max(0.001, length * 2.39)
      tongue.rotation.y = 0.27 * (m?.attack.slice || 0)
    }
  }
}
export function ape(body, mat, key, anim) {
  const king = key === 'enma'
  const c = king ? 0x474634 : 0xaf2017,
    skin = king ? 0xbd824d : 0x9b7758,
    fur = king ? 0xffefe3 : 0xad1912
  const b = new Coat(body, mat)
  if (king) {
    b.lathe(
      0,
      0,
      0,
      [
        [649, 159, 107, 0, 28],
        [675, 222, 147, 0, 41],
        [774, 225, 171, 0, 68],
        [914, 166, 124],
        [1063, 177, 128],
        [1152, 223, 151],
        [1264, 265, 165],
        [1365, 278, 171],
        [1402, 213, 138],
        [1455, 96, 88],
      ],
      c,
      CLOTH,
      30,
    )
    for (let j = 0; j < 4; j++)
      b.lathe(
        0,
        973 + j * 25,
        0,
        [
          [-16, 186, 141],
          [15, 189, 145],
        ],
        j % 2 ? 0x7d4138 : 0x93382c,
        CLOTH,
        26,
      )
    for (const s of both) {
      b.line(
        [
          [s * 42, 829, -119],
          [s * 133, 1111, -124],
          [s * 199, 1313, -107],
          [s * 217, 1402, 37],
          [s * 117, 1201, 132],
        ],
        [81, 101, 115, 98, 113],
        (i, j) => (sin(j * 0.721 + i * 3.1) > 0.38 ? 0x382526 : 0xd9a343),
        22,
        18,
        4,
      )
      furLine(b, [s * 132, 958, -119], [s * 233, 1364, -139], 16, 92, fur, 0.466)
      furLine(b, [s * 24, 946, -148], [s * 108, 1314, -201], 14, 89, fur, 0.437)
      b.line(
        [
          [s * 94, 1211, -194],
          [s * 77, 1051, -178],
          [s * 45, 864, -197],
          [s * 124, 691, -199],
        ],
        [17, 39, 35, 3],
        0x742628,
        CLOTH,
        14,
        2,
      )
    }
  } else {
    b.back(
      [
        [-937, 1197, 91, 157],
        [-784, 1273, 446, 481],
        [-451, 1279, 564, 571],
        [-161, 1319, 517, 467],
        [156, 1262, 438, 431],
        [502, 1117, 426, 436],
        [803, 1074, 184, 199],
        [858, 1078, 18, 21],
      ],
      c,
      22,
      28,
    )
    b.ball(0, 1051, -553, 417, 388, 347, 0xafa779, 22, 34)
    for (const s of both) {
      bristles(b, [s * 277, 1501, -804], [s * 311, 1423, 539], [s * 52, 234, 273], 249, c, 33, s)
      bristles(b, [s * 231, 1437, -583], [s * 398, 1211, -413], [s * 246, -146, 117], 247, c, 24, s)
      for (let j = 0; j < 3; j++) {
        const y = 897 + 116 * j
        b.line(
          [
            [0, y, -898],
            [s * 161, y + 32, -862],
            [s * 241, y + 78, -776],
            [s * 371, y + 177, -736],
          ],
          [2, 7, 5, 0.45],
          0x655643,
          22,
          8,
          4,
        )
      }
    }
    for (const s of both)
      for (let j = 0; j < 6; j++) {
        const z = 634 - j * 247
        b.lock(
          [s * 262, 1499, z],
          [s * 421, 1701, z + 71],
          [s * 533, 1835 + 81 * sin(j), z + 171],
          166,
          tint(c, 0.87 + 0.08 * sin(j * 2.7)),
          22,
        )
      }
  }
  b.finish()
  const head = mm(body, 0, king ? 1585 : 1507, king ? -79 : -712)
  anim.face = head
  head.scale.setScalar(king ? 1 : 2.08)
  const f = new Coat(head, mat)
  f.ball(0, 0, 0, 149, 199, 147, fur, 22, 34)
  f.ball(0, 2, -77, 134, 144, 82, skin, 22, 28)
  for (const s of both) {
    f.ball(s * 148, 9, -19, 44, 58, 21, skin, 22, 20)
    f.ball(s * 149, 13, -37, 22, 37, 8, tint(skin, 0.724), 22, 18)
    f.ball(s * 29, -6, -137, 34, 25, 32, skin, 22, 18)
    f.ball(s * 15, -8, -167, 11, 7, 5, ink, 22, 12)
    for (let i = 0; i < 8; i++) {
      const y = 118 - 27 * i
      f.lock(
        [s * 94, y, -84],
        [s * (149 + 34 * sin(i * 0.361)), y + 22, -81],
        [s * (196 + 45 * sin(i * 0.41)), y + 69 - i * 24, -51],
        42,
        tint(fur, 1 - 0.054 * (i % 3)),
        22,
      )
    }
    f.line(
      [
        [s * 8, 42, -155],
        [s * 41, 51, -167],
        [s * 86, 72, -126],
        [s * 137, 96, -82],
      ],
      [13, 21, 26, 3],
      king ? ivory : 0xe9c883,
      22,
      11,
      3,
    )
    const mask = oval(134, 144, 82, -77, 2)
    const trace = (pts, width) =>
      f.trace(
        mask,
        pts.map(([x, y]) => [s * x, y]),
        width,
        tint(skin, 0.47),
        3,
      )
    trace(
      [
        [11, 26],
        [28, 34],
        [49, 45],
        [91, 49],
        [116, 39],
      ],
      6,
    )
    trace(
      [
        [29, 6],
        [56, 0],
        [84, 6],
        [99, 26],
      ],
      3,
    )
    trace(
      [
        [39, -14],
        [63, -17],
        [91, -37],
        [98, -58],
      ],
      2,
    )
    trace(
      [
        [37, 0],
        [61, -7],
        [94, -9],
      ],
      1.75,
    )
    for (let i = 0; i < 15; i++) {
      const y = 138 - i * 18
      f.lock(
        [s * 105, y, -47],
        [s * (134 + 18 * sin(i)), y + 12, -117],
        [s * (187 + 42 * sin(2.7 * i)), y + 54 - 11 * i, -104 + 14 * cos(i)],
        19 + 9 * sin(i),
        tint(fur, 0.93 + 0.12 * sin(i * 1.72)),
        21,
      )
    }
    if (king)
      for (let k = 0; k < 4; k++)
        f.lock(
          [s * 21, -18, -152],
          [s * (74 + k * 11), -34, -182],
          [s * (130 + k * 13), -116 - k * 29, -119],
          27,
          fur,
          22,
        )
    else {
      f.line(
        [
          [s * 91, 62, -134],
          [s * 125, 118, -116],
          [s * 171, 176, -87],
          [s * 162, 243, -48],
        ],
        [29, 22, 14, 2],
        0xe8c481,
        23,
        14,
        3,
      )
      f.line(
        [
          [s * 34, 42, -163],
          [s * 34, 81, -155],
          [s * 62, 108, -134],
        ],
        [16, 12, 1],
        ivory,
        23,
        12,
        3,
      )
      // Hammered scroll mark on the brow, curling to meet each horn.
      f.line(
        [
          [s * 5, 45, -177],
          [s * 27, 70, -181],
          [s * 36, 101, -165],
          [s * 63, 112, -146],
          [s * 82, 95, -147],
          [s * 70, 77, -157],
          [s * 49, 88, -161],
          [s * 64, 96, -158],
        ],
        [8, 14, 16, 15, 12, 11, 7, 1],
        0xd7a848,
        23,
        14,
        4,
      )
      for (let j = 0; j < 18; j++) {
        const x = s * (25 + 3.1 * j),
          y = 96 - 1.6 * j
        f.lock(
          [x, y, -41],
          [x * 1.36, 171 - j * 3, -86],
          [x * 2.15, 257 - 6 * j + 29 * sin(1.71 * j), -38],
          23,
          tint(fur, 0.99 + 0.11 * sin(1.7 * j)),
          21,
        )
      }
      fangs(f, s, 64, -51, -162, 1.24)
    }
  }
  f.ball(0, -36, -132, 94, 34, 42, skin, 22, 22)
  if (king) {
    f.lathe(
      0,
      111,
      0,
      [
        [-47, 146, 153],
        [-39, 159, 157],
        [42, 154, 151],
      ],
      0x26202e,
      CLOTH,
      26,
    )
    f.box(0, 105, -153, 171, 66, 21, 0x939b95, 9, METAL)
    for (const s of both) for (const y of [86, 124]) f.ball(s * 71, y, -165, 4, 4, 4, ivory, METAL)
    f.line(
      [
        [4, 107, -164],
        [2, 99, -164],
        [-9, 96, -164],
        [-14, 111, -164],
        [-3, 122, -164],
        [13, 119, -164],
        [21, 92, -164],
        [-24, 90, -164],
        [0, 124, -164],
        [16, 133, -164],
      ],
      3,
      ink,
    )
    for (let i = -6; i <= 6; i++) {
      f.lock(
        [i * 21, 138, 29],
        [i * 34 + 19, 248 + 27 * cos(i * 1.95), 122],
        [i * 42 + 77, 339 + 53 * cos(i) - 12 * Math.abs(i), 237],
        51,
        fur,
        22,
      )
    }
  } else {
    f.ball(0, -82, -119, 87, 67, 39, 0x310f20)
    for (let i = -4; i <= 4; i++)
      f.line(
        [
          [i * 13, -49, -166],
          [i * 13, -74 + Math.abs(i) * 2, -166],
        ],
        [8, 2],
        ivory,
        23,
        8,
      )
  }
  f.finish()
  anim.blink = eyes(head, mat, {
    x: 52,
    y: 22,
    z: -154,
    w: 34,
    h: 16,
    tilt: 0.285,
    side: 0.24,
    color: ivory,
    iris: king ? 0x4b372a : 0xe9a13e,
  })
  const jaw = mm(head, 0, king ? -62 : -114, -69)
  anim.jaw = jaw
  const m = new Coat(jaw, mat)
  m.ball(0, -18, -36, 84, 38, 61, skin, 22, 24)
  m.line(
    [
      [-71, -4, -74],
      [-34, -3, -96],
      [0, 1, -98],
      [34, -3, -96],
      [71, -4, -74],
    ],
    [2, 4, 5, 4, 2],
    ink,
  )
  if (!king) {
    for (let i = -3; i <= 3; i++)
      m.line(
        [
          [i * 13, -1, -97 + 0.5 * i * i],
          [i * 12, 12, -98 + 0.5 * i * i],
          [i * 12, 15, -97 + 0.5 * i * i],
        ],
        [7, 6, 4],
        ivory,
        23,
        10,
      )
    m.ball(0, -29, -69, 76, 39, 34, fur, 22, 22)
  }
  for (let i = -8; i <= 8; i++) {
    const x = i * 7
    m.lock(
      [x, -26, -79],
      [x * 1.2, -64, -99],
      [x * 1.58, -143 + 10 * Math.abs(i) + 9 * sin(i * 2.11), -98 + 4 * i],
      12 + 4 * cos(i),
      tint(fur, 0.92 + 0.12 * sin(i)),
      21,
    )
  }
  furLine(m, [-61, -34, -63], [61, -34, -63], 8, king ? 122 : 142, fur, 0.16)
  if (!king)
    for (let i = -6; i <= 6; i++) {
      const d = Math.abs(i)
      m.lock(
        [i * 9, -44, -46],
        [i * 12, -117, -66],
        [i * 6, -243 + 23 * d, -49 + 4 * d],
        24,
        tint(fur, 0.937 + 0.195 * sin(i * 1.331)),
        21,
      )
    }
  if (!king)
    for (const s of both)
      m.line(
        [
          [s * 56, 1, -86],
          [s * 49, 46, -101],
        ],
        [13, 1],
        ivory,
        22,
        10,
      )
  m.finish()
  const tails = []
  if (king) {
    tails.push(
      plume(
        body,
        mat,
        [0, 822, 131],
        [
          [0, 0, 0],
          [138, 67, 188],
          [301, 219, 287],
          [483, 418, 214],
          [563, 624, 163],
          [451, 748, 91],
        ],
        [32, 41, 42, 46, 34, 13],
        fur,
        { ridge: true, accent: 0xe5d6be },
      ),
    )
  } else
    for (const s of both)
      for (let k = 0; k < 2; k++) {
        tails.push(
          plume(
            body,
            mat,
            [113 * s, 1166, 608],
            [
              [0, 0, 0],
              [161 * s, 429, 397 + 344 * k],
              [(359 + 493 * k) * s, 997, 679],
              [s * (473 + 668 * k), 1698 - 319 * k, 477],
              [s * (408 + 833 * k), 2190 - 509 * k, 33],
              [s * (78 + 1307 * k), 2324 - 554 * k, -347],
            ],
            [167, 195, 247, 197, 101, 4],
            c,
            { hooks: true, accent: skin },
          ),
        )
      }
  const move = king
    ? arms(body, mat, key, { tone: skin, coat: c, sleeve: true, wide: 264, y: 1328, long: 2.77 })
    : null
  anim.animate = (t, m, response) => {
    flutter(tails, t, m, king ? 2.36 : 1.04, king ? 1.52 : 1.13)
    move?.(t, m, response)
  }
}
function fangs(b, s, x, y, z, k) {
  b.line(
    [
      [x * s, y, z],
      [(x - 3 * k) * s, y - 27 * k, z - 1],
      [(x - 11 * k) * s, y - 48 * k, z - 4],
    ],
    [11 * k, 8 * k, 1],
    ivory,
    23,
    11,
    3,
  )
}

export function raccoon(body, mat, key, anim) {
  const sand = 0xc79c70,
    blue = 0x1b2b45
  const b = new Coat(body, mat)
  b.lathe(
    0,
    0,
    0,
    [
      [218, 119, 124, 0, 88],
      [251, 337, 351, 0, 102],
      [387, 482, 489, 0, 104],
      [564, 627, 569, 0, 92],
      [853, 681, 591, 0, 63],
      [1167, 619, 544],
      [1358, 577, 483],
      [1497, 516, 429],
      [1621, 357, 307],
      [1649, 253, 236],
      [1663, 89, 94],
      [1667, 8, 13],
    ],
    (i, j) => tint(sand, 0.98 + 0.056 * sin(i * 1.9 + j * 2.31)),
    23,
    42,
    (p, a, j) => {
      p.x += 22 * cos(9 * a + j)
      p.z += 25 * sin(12 * a + j)
    },
  )
  brushMarks(b, 0, 42, 8, blue, 24, 48, false)
  // Feather the sand into overlapping ridges along the belly and collar.
  for (const s of both) {
    bristles(b, [s * 462, 483, 128], [s * 424, 1325, 59], [s * 52, -153, 186], 193, sand, 36, s)
    for (let i = 0; i < 17; i++) {
      const u = i / 16,
        a = 0.28 + u * 1.771
      const x = 427 * sin(a) * s,
        z = -379 * cos(a) - 71
      b.lock(
        [x * 0.529, 1551, z * 0.638],
        [x * 0.944, 1472, z * 0.983],
        [x * 1.24, 1326 + 133 * sin(a * 2.319) + 37 * sin(i * 2.13), z * 1.227],
        78 + 14 * sin(i),
        tint(sand, 0.89 + 0.12 * sin(2.17 * i)),
        23,
      )
    }
  }
  for (const s of both) {
    for (let j = 0; j < 14; j++) {
      const y = 536 + j * 66,
        x = 426 + 45 * cos(j * 0.513)
      b.lock(
        [s * x, y, 23],
        [s * (x + 121), y - 31, 0],
        [s * (x + 169 + 54 * sin(j * 1.6)), y - 66 - 43 * cos(j * 2), 28],
        74,
        tint(sand, 1 - 0.09 * cos(j)),
        22,
      )
    }
    for (let j = 0; j < 4; j++) {
      const h = 593 + j * 209
      b.line(
        [
          [s * 80, h, -452],
          [s * 194, h + 112, -453],
          [s * 271, h + 133, -402],
          [s * 334, h + 217, -386],
          [s * 418, h + 216, -242],
        ],
        [1, 8, 14, 9, 1],
        blue,
        22,
        9,
        4,
      )
    }
  }
  b.finish()
  const head = mm(body, 0, 1652, -363)
  head.scale.set(1.13, 1.13, 1.06)
  anim.face = head
  const f = new Coat(head, mat)
  f.ball(0, 0, 0, 338, 267, 298, sand, 23, 42)
  const dome = oval(338, 267, 298)
  for (const s of both) {
    bristles(f, [s * 171, 27, -139], [s * 216, -144, -44], [s * 131, -127, 23], 132, sand, 14, s)
    f.lock([s * 207, 93, 0], [s * 301, 221, 11], [s * 481, 413, 82], 111, sand, 22)
    f.lock([s * 233, 149, -66], [s * 311, 236, -56], [s * 414, 338, 18], 54, ink, 22)
    f.trace(
      dome,
      [
        [s * 46, 91],
        [s * 139, 52],
        [s * 226, 85],
        [s * 253, 18],
        [s * 199, -77],
        [s * 91, -117],
      ],
      29,
      blue,
      3,
    )
    f.trace(
      dome,
      [
        [s * 58, 73],
        [s * 62, 111],
        [s * 110, 148],
        [s * 104, 187],
        [s * 70, 186],
        [s * 69, 161],
        [s * 89, 164],
      ],
      11,
      blue,
      4,
    )
    f.trace(
      dome,
      [
        [s * 132, 103],
        [s * 174, 152],
        [s * 151, 201],
        [s * 125, 218],
        [s * 152, 230],
      ],
      10,
      blue,
      4,
    )
    f.trace(
      dome,
      [
        [s * 203, 124],
        [s * 252, 152],
        [s * 280, 133],
        [s * 275, 103],
        [s * 310, 61],
      ],
      10,
      blue,
      4,
    )
    f.line(
      [
        [s * 206, 121, -104],
        [s * 251, 157, -103],
        [s * 304, 233, -106],
        [s * 404, 333, 0],
      ],
      [1, 14, 9, 1],
      blue,
      0,
      7,
      4,
    )
    for (let j = 0; j < 5; j++)
      f.lock(
        [s * 211, 88 - 37 * j, -79],
        [s * 304, 72 - 46 * j, -23],
        [s * (419 + 33 * cos(j)), 32 - 74 * j, 14],
        54,
        sand,
        22,
      )
  }
  for (const s of both) {
    f.trace(
      dome,
      [
        [s * 21, 8],
        [s * 72, -27],
        [s * 152, -6],
        [s * 178, 87],
        [s * 231, 42],
      ],
      16,
      blue,
      6,
    )
    f.trace(
      dome,
      [
        [s * 217, -61],
        [s * 182, -104],
        [s * 174, -157],
        [s * 113, -214],
      ],
      10,
      blue,
      7,
    )
  }
  f.trace(
    dome,
    [
      [0, 242],
      [1, 209],
      [-15, 154],
      [5, 116],
      [0, 60],
    ],
    9,
    blue,
    5,
  )
  // The eye mask continues from the lid into two long ink strokes.
  // Leave the nasal plane low so the frown stays visible in a three-quarter view.
  for (const s of both) {
    f.line(
      [
        [s * 17, 29, -298],
        [s * 97, 62, -296],
        [s * 164, 81, -266],
        [s * 238, 94, -213],
        [s * 316, 174, -74],
      ],
      [8, 37, 46, 31, 2],
      ink,
      22,
      12,
      4,
    )
    f.line(
      [
        [s * 11, 64, -294],
        [s * 59, 97, -287],
        [s * 145, 107, -248],
        [s * 249, 146, -128],
      ],
      [3, 24, 28, 2],
      sand,
      23,
      12,
      3,
    )
    f.trace(
      dome,
      [
        [s * 73, 12],
        [s * 134, -36],
        [s * 197, -29],
        [s * 224, 62],
      ],
      24,
      ink,
      9,
    )
    f.line(
      [
        [s * 143, 6, -274],
        [s * 189, -17, -248],
        [s * 196, -111, -192],
        [s * 171, -161, -197],
      ],
      [16, 23, 11, 1],
      ink,
      22,
      10,
      3,
    )
    for (let j = 0; j < 5; j++) {
      const x = 111 + 24 * j
      f.lock(
        [s * x, -87, -192 + j * 24],
        [s * (x + 27), -191, -136 + j * 24],
        [s * (x + 97), -299 - 31 * sin(j), -161 + j * 37],
        49,
        sand,
        23,
      )
    }
  }
  // Sandstone jowls. Both edges share a row of interlocking teeth when
  // closed. Keep their colour and markings continuous with the muzzle.
  const jaw = mm(head, 0, -180, -184)
  anim.jaw = jaw
  const m = new Coat(jaw, mat)
  const arch = (i) => {
    const a = i * 0.154
    return [207 * sin(a), -149 + (i % 2 ? 31 : -31) + 22 * Math.abs(sin(a)), -285 - 112 * cos(a)]
  }
  const ridge = array(19, (i) => arch(i - 9))
  f.skin(
    [
      ridge.map(([x, y, z]) => V(x * 0.79, 19 - Math.abs(x) * 0.12, z + 118)),
      ridge.map(([x, y, z]) => V(x * 0.96, -3 - Math.abs(x) * 0.126, z + 44)),
      ridge.map(([x, y, z]) => V(x, -49 - Math.abs(x) * 0.106, z + 9)),
      ridge.map(([x, y, z]) => V(x, -92, z)),
      ridge.map(([x, y, z]) => V(x, y, z)),
      ridge.map(([x, y, z]) => V(x * 0.92, y + 6, z + 29)),
      ridge.map(([x, y, z]) => V(x * 0.66, y + 29, z + 108)),
    ],
    (i, j) => tint(sand, [0.83, 1, 1.08, 1.07, 0.98, 0.66, 0.45][j]),
    23,
    true,
    false,
  )
  f.line(ridge, 4.7, 0x261b20, 0, 7)
  f.ball(0, -165, -253, 197, 120, 115, 0x271720, 0, 32)
  m.skin(
    [
      ridge.map(([x, y, z]) => V(x * 0.85, y + 159, z + 249)),
      ridge.map(([x, y, z]) => V(x, y + 178, z + 186)),
      ridge.map(([x, y, z]) => V(x * 0.97, -39, z + 187)),
      ridge.map(([x, y, z]) => V(x * 0.86, -90 + Math.abs(x) * 0.22, z + 199)),
      ridge.map(([x, y, z]) => V(x * 0.58, -102 + Math.abs(x) * 0.25, z + 239)),
      ridge.map(([x, y, z]) => V(x * 0.56, -72, z + 352)),
    ],
    (i, j) => tint(sand, [0.43, 0.98, 1.04, 0.89, 0.78, 0.62][j]),
    23,
    true,
    false,
  )
  m.ball(0, -29, -70, 167, 66, 118, sand, 23, 24)
  m.ball(0, -12, -121, 145, 34, 64, 0x492635, 0, 24)
  for (const s of both) {
    f.ball(s * 169, -84, -237, 73, 71, 87, sand, 23, 22)
    m.ball(s * 141, -24, -71, 62, 54, 78, sand, 23, 22)
    // Wind seals run down the lower jaw and curl up around the ears.
    for (const i of [1, 5]) {
      const [x, y, z] = arch(i)
      m.line(
        [
          [s * x, y + 175, z + 186],
          [s * (x + 6), -24, z + 182],
          [s * (x - 9), -60 + i * 2, z + 191],
          [s * (x - 23), -96 + i * 5, z + 230],
        ],
        [1, 8, 8, 1],
        blue,
        0,
        8,
        3,
      )
    }
    for (let i = 0; i < 3; i++)
      f.line(
        [
          [s * (5 + 19 * i), -14 - 2 * i, -336],
          [s * (28 + 24 * i), -19 - i * 5, -365 + 5 * i],
          [s * (73 + 29 * i), -23 - 12 * i, -359 + 12 * i],
          [s * (106 + 31 * i), -43 - 15 * i, -365 + 19 * i],
        ],
        [0.4, 3, 3, 0.2],
        0x86543e,
        0,
        7,
        4,
      )
    for (let i = 0; i < 5; i++) {
      const x = 170 + i * 28
      f.lock(
        [s * x, -26, -151 + i * 15],
        [s * (x + 47), -107 + 12 * i, -177 + i * 19],
        [s * (x + 90), -244 + 32 * i, -172 + i * 20],
        45,
        sand,
        23,
      )
      f.line(
        [
          [s * (x + 4), -44, -192 + 18 * i],
          [s * (x + 52), -134 + 14 * i, -207 + 19 * i],
          [s * (x + 90), -244 + 32 * i, -172 + i * 20],
        ],
        [1, 6, 0.2],
        blue,
        0,
        6,
        3,
      )
    }
  }
  f.lathe(
    0,
    -57,
    -390,
    [
      [-19, 4, 6],
      [-8, 24, 16],
      [7, 44, 15],
      [15, 34, 11],
      [19, 12, 8],
    ],
    0x513039,
    0,
    22,
  )
  for (const s of both)
    f.line(
      [
        [s * 6, -63, -406],
        [s * 18, -55, -406],
        [s * 26, -54, -403],
        [s * 30, -58, -398],
      ],
      [1.5, 4, 3, 1],
      ink,
      0,
      7,
      3,
    )
  m.finish()
  f.finish()
  anim.blink = eyes(head, mat, {
    x: 121,
    y: 30,
    z: -307,
    w: 81,
    h: 46,
    color: 0x100f16,
    star: true,
    side: 0.32,
    tilt: 0.28,
  })
  const tail = plume(
    body,
    mat,
    [0, 883, 432],
    [
      [0, 0, 0],
      [-259, 357, 534],
      [-417, 1088, 1049],
      [28, 1717, 1161],
      [478, 1957, 873],
      [979, 2033, 476],
      [1471, 2029, 192],
    ],
    [274, 379, 411, 382, 357, 217, 3],
    sand,
    { accent: blue, stripes: true, ridge: true },
  )
  const limbs = []
  for (const s of both) {
    const arm = mm(body, s * 427, 1298, -81)
    const p = new Coat(arm, mat)
    p.line(
      [
        [0, 0, 0],
        [s * 211, -113, -61],
        [s * 344, -322, -83],
        [s * 391, -565, -196],
        [s * 391, -858, -289],
      ],
      [247, 257, 191, 181, 111],
      sand,
      22,
      21,
      3,
    )
    brushMarks(p, 0, 21, 12, blue, 14, 24, false)
    bristles(p, [s * 109, 8, -33], [s * 341, -349, -56], [s * 158, -59, 64], 201, sand, 23, s)
    bristles(p, [s * 261, -381, -131], [s * 386, -729, -254], [s * 108, -126, 104], 146, sand, 21, s + 0.57)
    for (let j = 0; j < 9; j++) {
      const x = s * (281 + 145 * sin(j * 0.228)),
        y = -184 - j * 72
      p.lock(
        [x, y, -132],
        [x + s * 134, y - 51, -99],
        [x + s * 226, y - 118, 3],
        52,
        tint(sand, 0.93 + 0.05 * sin(j)),
        22,
      )
      if (j % 3 === 0)
        p.line(
          [
            [x - s * 137, y + 21, -248 - j * 21],
            [x, y - 41, -276 - j * 17],
            [x + s * 16, y - 106, -247 - j * 18],
            [x + s * 116, y - 151, -218 - j * 15],
          ],
          [1, 9, 8, 1],
          blue,
          0,
          8,
          3,
        )
    }
    for (let j = -2; j <= 2; j++) {
      const x = s * (386 + j * 57)
      p.line(
        [
          [s * 391, -784, -256],
          [x, -885, -378],
          [x, -971, -464 + 19 * Math.abs(j)],
        ],
        [69, 43, 21],
        sand,
        22,
        14,
        3,
      )
      p.line(
        [
          [x, -945, -439 + 19 * Math.abs(j)],
          [x, -1022, -456 + 21 * Math.abs(j)],
          [x, -1067, -503 + 29 * Math.abs(j)],
        ],
        [30, 22, 1],
        ink,
        22,
        12,
        2,
      )
    }
    p.finish()
    limbs.push({ arm, s })
  }
  anim.animate = (t, m, response) => {
    flutter([tail], t, m, 0.97, 0.681)
    for (const { arm, s } of limbs) {
      const a = m?.attack
      const hit = (s > 0 ? a?.near : a?.far) || 0
      arm.rotation.set(
        0.283 + 0.037 * sin(t * 2.04) + 1.219 * hit + 0.166 * s * (m?.roll || 0) + (s > 0 ? .19 : .05) * (response?.gesture || 0),
        s * (0.047 + 0.451 * hit),
        s * (0.09 + 0.068 * sin(t * 2.16) + 0.173 * (m?.air || 0)),
      )
    }
  }
}
