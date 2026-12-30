import { equipmentV4 } from './fightingKits.js'
import { extraTool, fittingsColors, swordGuard } from './implementsV4.js'
import { V, array, Batch, group, tint, PI, TAU, sin, cos, METAL, GOLD, WOOD, CLOTH } from './geo.js'
import { braid, collar } from './swordBindings.js'
import { scythe, giantSword, fan, spool, puppet } from './castArsenal.js'
import { sword } from './gestures.js'
import { kunai, ringStaff, spear, brush as inkBrush, danceFan } from './classicArms.js'

const iron = 0x343542,
  steel = 0xa7bcc8,
  shine = 0xeaf0f6,
  bronze = 0xb5884e,
  cord = 0x796051,
  ebony = 0x24212c,
  red = 0xb93f3f
const detail = { hi: true, mid: true, n: 24 }
// Arms of the unnamed fighters. The named cast keep the pieces drawn below.
const local = { knife: kunai, rings: ringStaff, spear, ink: inkBrush, wind: danceFan }
function bladeSection(b, spine, colors = [iron, steel, shine, steel]) {
  const strips = spine.map(([x, y, w, d]) => [V(x - w, y, 0), V(x, y, d), V(x + w, y, 0), V(x, y, -d)])
  b.skin(strips, (i) => colors[i], METAL, false)
}
function knife(b, model) {
  spool(b, detail, 0, 0.016, 0.171, model === 'trident' ? 0x584025 : ebony, 23)
  if (model === 'trident') {
    spool(b, detail, 0, 0.018, 0.116, 0xead8a6, CLOTH)
    for (const y of [-0.061, 0.061]) collar(b, y, 0.019, 0.016, bronze)
  } else braid(b, -0.071, 0.071, 0.016, 4, 0x947f78)
  collar(b, -0.078, 0.021, 0.018, steel)
  collar(b, 0.078, 0.022, 0.018, model === 'trident' ? bronze : steel)
  b.ring(0, -0.111, 0, 0.026, 0.026, 0.007, iron, METAL, 18, 8)
  spool(b, detail, 0.085, 0.023, 0.024, iron, METAL)
  const triple = model === 'trident'
  bladeSection(
    b,
    [
      [0, 0.087, 0.013, 0.012],
      [0, 0.126, 0.041, 0.013],
      [0, 0.161, 0.032, 0.011],
      [0, triple ? 0.364 : 0.298, 0.0003, 0.0001],
    ],
    [0x2d2c37, 0x596378, 0xb8c9dd, iron],
  )
  for (const s of [-1, 1]) {
    b.pipe(
      [V(s * 0.013, 0.087), V(s * 0.041, 0.126), V(s * 0.032, 0.161), V(0, triple ? 0.364 : 0.298)],
      [0.0005, 0.0017, 0.0013, 0.0001],
      shine,
      METAL,
    )
    b.pipe(
      [
        V(0, 0.098, s * 0.012),
        V(0, 0.126, s * 0.013),
        V(0, 0.161, s * 0.011),
        V(0, triple ? 0.346 : 0.282, s * 0.001),
      ],
      [0.001, 0.002, 0.0016, 0.0001],
      0x8195a8,
      METAL,
    )
  }
  if (triple) {
    for (let s of [-1, 1]) {
      bladeSection(b, [
        [s * 0.019, 0.114, 0.011, 0.008],
        [s * 0.076, 0.143, 0.021, 0.009],
        [s * 0.091, 0.194, 0.014, 0.006],
        [s * 0.074, 0.267, 0.0003, 0.0001],
      ])
      for (let j = 0; j < 4; j++) {
        const point = (x, y) => V(s * x, j * 0.025 - 0.038 + y, s * (0.0186 - 27 * x * x))
        b.pipe(
          [point(-0.007, 0.006), point(0.003, 0.004), point(0.005, -0.004), point(-0.004, -0.007)],
          [0.0002, 0.0015, 0.0013, 0.0001],
          ebony,
          CLOTH,
          5,
        )
        b.pipe([point(-0.006, -0.001), point(0.007, 0.001)], 0.0011, ebony, CLOTH, 4)
        b.pipe(
          [point(-0.004, 0.009), point(-0.001, -0.003), point(0.003, -0.009)],
          [0.0002, 0.0016, 0.0001],
          ebony,
          CLOTH,
          5,
        )
      }
    }
  }
  if (model === 'tag') {
    b.pipe([V(0, -0.12), V(0.013, -0.156), V(0, -0.16)], 0.004, red, CLOTH)
    b.box(0, -0.219, 0, 0.062, 0.131, 0.004, 0xeedbc0, 0, CLOTH)
    for (let s of [-1, 1]) {
      b.box(s * 0.024, -0.219, 0, 0.004, 0.119, 0.005, red, 0, CLOTH)
      for (let j = 0; j < 6; j++)
        b.box(0.006 * sin(j * 4), -0.267 + j * 0.019, 0.003 * s, 0.016 + 0.005 * cos(j), 0.009, 0.002, iron)
    }
  }
}
function knuckles(b) {
  b.box(0, 0, 0.003, 0.022, 0.142, 0.017, ebony, 0.003, METAL)
  for (let i = 0; i < 4; i++) {
    const y = 0.035 * (i - 1.5)
    b.ring(0.043, y, 0, 0.019, 0.016, 0.005, iron, METAL, 16, 6)
    b.box(0.019, y, 0, 0.024, 0.016, 0.015, iron, 0.002, METAL)
    b.box(0.066, y, 0, 0.016, 0.022, 0.013, steel, 0.003, METAL)
  }
  bladeSection(
    b,
    [
      [0.022, 0.052, 0.044, 0.009],
      [0.025, 0.082, 0.043, 0.009],
      [0.051, 0.174, 0.022, 0.006],
      [0.086, 0.283, 0.001, 0.0003],
    ],
    [iron, shine, steel, iron],
  )
  b.pipe(
    [V(0.073, -0.063), V(0.072, 0.095), V(0.082, 0.186), V(0.086, 0.282)],
    [0.006, 0.009, 0.006, 0.0002],
    0x73d9ff,
    24,
    7,
  )
}
function staff(b, model) {
  const color = { pole: 0x514561, rock: 0x6a483d, enma: ebony, rod: 0x16121f }[model]
  spool(b, detail, 0.09, 0.019, 1.76, color, model === 'rock' ? WOOD : METAL)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++)
      spool(
        b,
        detail,
        0.09 + s * (0.74 + 0.04 * j),
        0.023,
        j === 3 ? 0.048 : 0.014,
        model === 'enma' ? bronze : model === 'rod' ? iron : steel,
        METAL,
      )
    collar(b, 0.09 + s * 0.68, 0.025, 0.035, model === 'enma' ? bronze : steel)
  }
  braid(b, -0.21, 0.21, 0.019, 9, tint(color, 1.53))
  if (model === 'rock') {
    for (let i = 0; i < 7; i++)
      b.ball(
        0.051 * cos(i),
        0.87 + 0.066 * sin(i),
        0.054 * sin(i),
        0.062,
        0.081,
        0.072,
        tint(0x95836e, 1 + 0.11 * sin(i * 14)),
        0,
        6,
      )
  }
}
function brush(b) {
  spool(b, detail, 0.165, 0.016, 0.69, 0x573428, WOOD)
  for (let y of [-0.156, 0.428, 0.445, 0.501]) spool(b, detail, y, 0.021, 0.018, bronze, GOLD)
  b.lathe(
    0,
    0.492,
    0,
    [
      [0, 0.021],
      [0.055, 0.028],
      [0.105, 0.019],
      [0.167, 0.001, 0.002, 0.013],
    ],
    (i, j) => tint(j === 0 ? 0xc0ad94 : ebony, 0.92 + 0.21 * cos(i * 2.7)),
    CLOTH,
    18,
  )
  b.ring(0, -0.188, 0, 0.016, 0.016, 0.005, bronze, GOLD, 14)
}
function warfan(b, dark = false) {
  const rim = dark ? 0x8e302b : 0x272333
  const gilt = dark ? 0xc38647 : 0xac6a39
  const enamel = dark ? 0xda4238 : 0xb1242b
  spool(b, detail, 0.06, 0.021, 0.699, ebony, WOOD)
  braid(b, -0.244, 0.237, 0.021, 10, dark ? 0x663444 : 0x514258)
  for (const [y, r, h] of [
    [-0.27, 0.029, 0.045],
    [0.249, 0.026, 0.031],
    [0.322, 0.043, 0.071],
  ])
    collar(b, y, r, h, gilt)
  b.ring(0, -0.313, 0, 0.026, 0.029, 0.006, iron, METAL, 18, 8)
  // Two rounded lobes with a waisted transition and a shallow lacquered crown.
  const profile = array(73, (i) => {
    const a = (PI * i) / 72,
      y = 0.313 + 0.519 * (1 - cos(a))
    const w = sin(a) * (0.417 + 0.075 * (y - 0.806) - 0.194 * Math.exp(-(((y - 0.793) / 0.144) ** 2)))
    return [y, w]
  })
  const rows = profile.map(([y, w]) => [
    V(-w, y, -0.014),
    V(-w, y, 0.014),
    V(-0.88 * w, y, 0.021),
    V(0, y, 0.024),
    V(0.88 * w, y, 0.021),
    V(w, y, 0.014),
    V(w, y, -0.014),
    V(0.88 * w, y, -0.021),
    V(0, y, -0.024),
    V(-0.88 * w, y, -0.021),
  ])
  b.skin(
    rows,
    (i, j) =>
      [0, 5].includes(i)
        ? rim
        : [1, 4, 6, 9].includes(i)
          ? tint(rim, 1.56)
          : tint(dark ? 0x47343e : 0xe9dec7, 1 + 0.012 * cos(j * 0.72)),
    WOOD,
    false,
  )
  for (const s of [-1, 1]) {
    b.pipe(
      profile.map(([y, w]) => V(s * w, y, 0)),
      0.019,
      rim,
      METAL,
      10,
    )
    b.pipe(
      [V(0, 0.324, s * 0.021), V(0, 0.423, s * 0.024), V(0, 1.269, s * 0.024), V(0, 1.348, s * 0.021)],
      [0.031, 0.016, 0.012, 0.018],
      rim,
      WOOD,
      10,
    )
    b.pipe([V(0, 0.425, s * 0.04), V(0, 1.27, s * 0.036)], 0.0025, gilt, METAL)
    for (const y of [0.389, 0.77, 0.82, 1.304]) b.ball(0, y, s * 0.04, 0.009, 0.009, 0.006, gilt, METAL, 10)
    for (const t of [-1, 1]) {
      b.pipe(
        profile.map(([y, w]) => V(t * 0.88 * w, y, s * 0.021)),
        0.004,
        gilt,
        METAL,
      )
      for (const i of [9, 20, 34, 38, 53, 64]) {
        const [y, w] = profile[i]
        b.ball(0.941 * t * w, y, 0.019 * s, 0.007, 0.007, 0.005, gilt, METAL, 8)
      }
      // A single, tapered comma silhouette for each tomoe, flush on either face.
      for (const [cx, y] of [
        [0.135, 0.573],
        [0.116, 0.954],
        [0.176, 1.141],
      ]) {
        const x = t * cx,
          z = s * 0.024
        b.ball(x, y, z, 0.049, 0.049, 0.004, enamel, 23, 22)
        const tail = array(18, (i) => {
          const u = i / 17,
            a = 0.64 - 2.27 * u,
            r = 0.032 + 0.045 * u
          const p = (d) => V(x + t * (r + d) * cos(a), y - 0.006 + (r + d) * sin(a), z + s * 0.001)
          return [p(-0.025 * (1 - u)), p(0.025 * (1 - u))]
        })
        b.skin(tail, enamel, 23, false, false)
      }
    }
  }
}
// A compressed core with a sharp ridge, broken strata along the spine
// and loose streams of sand converging on the same point as the strike.
function sand(b) {
  b.lathe(
    0,
    0,
    0,
    [
      [-0.094, 0.009],
      [-0.074, 0.023],
      [-0.054, 0.02],
      [0.062, 0.019],
      [0.096, 0.031],
      [0.122, 0.023],
    ],
    (i, j) => tint(0xa26235, 0.93 + 0.1 * sin(i * 3 + 0.4 * j)),
    0,
    16,
  )
  const section = [
    [0.069, 0, 0.022, 0.018],
    [0.117, 0.005, 0.041, 0.023],
    [0.166, 0.021, 0.065, 0.028],
    [0.226, 0.015, 0.062, 0.025],
    [0.327, -0.006, 0.052, 0.023],
    [0.531, -0.022, 0.045, 0.02],
    [0.696, -0.024, 0.039, 0.017],
    [0.834, -0.019, 0.031, 0.013],
    [0.931, 0.002, 0.021, 0.008],
    [0.995, 0.037, 0.0003, 0.0002],
  ]
  const cross = [
    [-1, 0],
    [-0.58, 0.65],
    [-0.38, 0.79],
    [-0.21, 1],
    [0.12, 0.84],
    [0.56, 0.55],
    [0.66, 0.42],
    [1, 0],
  ]
  const edges = [
    ...cross,
    ...cross
      .slice(1, -1)
      .reverse()
      .map(([x, z]) => [x, -z]),
  ]
  const strips = section.map(([y, shift, r, d], j) =>
    edges.map(([x, z], i) =>
      V(shift + r * (x + 0.046 * sin(j * 0.8 + 2 * i)), y + r * 0.24 * sin(4 * x), d * z),
    ),
  )
  const strata = [0xbf8145, 0xda9a59, 0xf4c885, 0xc3894b, 0xe3ad69, 0xb6753d, 0xffd498]
  b.skin(strips, (i, j) => tint(strata[i < 7 ? i : 13 - i], 0.94 + 0.08 * cos(4 * i + j * 1.6)), 0, false)
  for (let i = 0; i < 6; i++) {
    const points = section.map(([y, x, r, d], j) => {
      const angle = (i * TAU) / 6 + y * 7.7
      return V(x + r * 1.27 * cos(angle), y, d * 1.83 * sin(angle))
    })
    b.pipe(
      points,
      [0.003, 0.009, 0.011, 0.008, 0.006, 0.005, 0.004, 0.003, 0.001, 0.0002],
      tint(0xe4b171, 0.82 + 0.21 * sin(2 * i)),
      0,
      6,
    )
    for (let j = 1; j < points.length - 1; j++) {
      const count = j <= 3 ? 4 : 2
      for (let k = 0; k < count; k++) {
        const grain = points[j].clone().lerp(points[j + 1], k / count)
        const r = (0.0048 + 0.0023 * sin(j * 9 + k * 2 + i)) * (1 - 0.64 * grain.y)
        grain.z += r * 5 * sin(j + i * 2.7 + k)
        grain.x += r * 6 * cos(j - i * 1.7 + k * 7)
        b.ball(grain.x, grain.y, grain.z, r, r * 1.5, r, tint(0xe1b26f, 0.85 + 0.25 * sin(4 * j + i)), 0, 4)
      }
    }
  }
}

// Kawaki's edge grows out of an overlapping set of dark forearm plates.
export function armPlates(parent, mat) {
  const b = new Batch()
  b.lathe(
    0,
    0,
    0,
    [
      [-0.342, 0.067],
      [-0.286, 0.084],
      [-0.245, 0.09],
      [-0.096, 0.092],
      [-0.011, 0.101],
      [0.024, 0.07],
    ],
    (i, j) => tint(0x282834, 0.8 + 0.16 * sin(i * 4.9 + j)),
    METAL,
    10,
  )
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const y = -0.213 + 0.043 * i,
        z = (0.05 - 0.021 * i) * s
      b.pipe(
        [V(0.046 * s, y - 0.034, z), V(0.103 * s, y, z), V(0.134 * s, y + 0.076, z + 0.014)],
        [0.049, 0.033, 0.0001],
        tint(0x302a31, 0.8 + 0.21 * cos(i * 4)),
        METAL,
        6,
      )
    }
    b.pipe(
      [
        V(0.065 * s, -0.297, -0.04),
        V(0.088 * s, -0.192, -0.032),
        V(0.064 * s, -0.099, -0.064),
        V(0.081 * s, -0.023, -0.05),
      ],
      [0.006, 0.009, 0.006, 0.003],
      0xff643f,
      24,
      7,
    )
  }
  return b.mesh(parent, mat)
}
function armBlade(b) {
  b.ball(0, -0.013, 0, 0.086, 0.117, 0.091, 0x211c28, METAL, 9)
  bladeSection(
    b,
    [
      [0, -0.085, 0.067, 0.06],
      [0.019, 0.063, 0.113, 0.068],
      [0.037, 0.254, 0.118, 0.053],
      [0.035, 0.518, 0.098, 0.035],
      [0.058, 0.796, 0.054, 0.021],
      [0.129, 1.084, 0.001, 0.001],
    ],
    [0x211d2b, 0x3e3341, 0x171420, 0x30273a],
  )
  for (let s of [-1, 1]) {
    b.pipe(
      [
        V(0.027, 0.026, 0.067 * s),
        V(0.039, 0.284, 0.054 * s),
        V(0.056, 0.514, 0.035 * s),
        V(0.084, 0.779, 0.018 * s),
        V(0.128, 1.064, 0.001 * s),
      ],
      [0.008, 0.009, 0.005, 0.003, 0.0001],
      0xff6342,
      24,
      7,
    )
    for (let i = 0; i < 3; i++) {
      const y = 0.058 + 0.101 * i
      b.pipe(
        [V(-0.049, y, 0.015 * s), V(-0.113, y + 0.045, 0.051 * s), V(-0.137, y + 0.152, 0.067 * s)],
        [0.041, 0.033, 0.0001],
        0x26202b,
        METAL,
        6,
      )
    }
  }
}

function make(b, model) {
  if (extraTool(b, model)) return
  switch (model) {
    case 'hook':
      return scythe(b, detail)
    case 'samehada':
    case 'cleaver':
      return giantSword(b, detail, model === 'samehada')
    case 'wind':
      return b.place(0, 0.267, 0, 0, () => fan(b, detail))
    case 'gunbaiDark':
      return warfan(b, true)
    case 'gunbai':
      return warfan(b)
    case 'morph':
      return armBlade(b)
    case 'pole':
    case 'rod':
    case 'rock':
    case 'enma':
      return staff(b, model)
    case 'ink':
      return brush(b)
    case 'knife':
    case 'tag':
    case 'trident':
      return knife(b, model)
    case 'claws':
      return knuckles(b)
    case 'sand':
      return sand(b)
    case 'bell':
      make(b, 'senbon')
      b.pipe([V(0, -0.116, 0), V(0.018, -0.153, 0)], 0.0037, red, CLOTH)
      b.ball(0.018, -0.17, 0, 0.022, 0.021, 0.022, bronze, METAL, 14)
      collar(b, -0.12, 0.007, 0.012, bronze)
      return
    case 'needles':
      for (let s of [-1, 0, 1])
        b.place(0, 0, 0, [0, 0, 0.25 * s], () =>
          b.pipe(
            [V(0, -0.081), V(0, 0), V(0, 0.221), V(0, 0.286)],
            [0.002, 0.005, 0.003, 0.0001],
            0xb8e6e9,
            METAL,
            8,
          ),
        )
      return
    default:
      sword(b, { character: 'sasuke', hi: true })
      swordGuard(b, model)
      if (model === 'twins' || model === 'serpent') {
        spool(b, detail, 0.141, 0.064, 0.019, model === 'twins' ? red : bronze, METAL)
        for (let i = 0; i < 11; i++)
          spool(b, detail, -0.131 + i * 0.023, 0.022, 0.012, model === 'twins' ? 0xe3dbc7 : 0x53334c, CLOTH)
      }
  }
}

// The first joint of each tool sits on the back or the belt. The same
// transform is baked into the encounter mesh and used at draw time.
export function toolMount(item, s) {
  const model = item.kind === 'pole' ? 'pole' : item.model
  const Q = (x, y, z) => [x, y, z, 'YXZ']
  if (
    [
      'knife',
      'trident',
      'tag',
      'needles',
      'claws',
      'daggers',
      'senbon',
      'bell',
      'talons',
      'gauntlet',
      'receiver',
      'magnet',
      'flute',
      'pipe',
      'baton',
    ].includes(model)
  ) {
    return [V(s * 0.201, 0.045, 0.112), Q(0.13 * s, 0.34 * s, -1.32)]
  }
  if (model === 'cleaver' && item.name === 'Kubikiribôchô') return [V(0.119, 0.762, 0.173), Q(0, 0, -1.89)]
  if (model === 'pole' || model === 'rock' || model === 'enma' || model === 'rod')
    return [V(-0.143, 0.011, 0.228), Q(0, 0, 1.008)]
  if (model === 'hook' || model === 'salamander') return [V(-0.051, 0.174, 0.241), Q(0, 0, 2.226)]
  if (['wind', 'gunbai', 'gunbaiDark', 'plantain'].includes(model))
    return [V(0.267, 0.58, 0.253), Q(0, 0, -2.163)]
  if (model === 'ink') return [V(-0.195, 0.078, 0.271), Q(0, 0, 0.807)]
  if (model === 'axe' || model === 'hammer')
    return [V(s * 0.256, 0.549, 0.315), Q(0, 0, s > 0 ? -2.238 : -0.898)]
  if (model === 'hirame' || model === 'scrollsword') return [V(0.269, 0.614, 0.321), Q(0, 0, -2.131)]
  if (model === 'kiba') return [V(s * 0.31, 0.603, 0.222 + s * 0.042), Q(0, 0, s > 0 ? -2.163 : -0.979)]
  if (model === 'windmill') return [V(s * 0.316, 0.216, 0.224 + s * 0.036), Q(0, 0, s > 0 ? -2.774 : -0.317)]
  if (model === 'yosaku') return [V(0.238, 0.621, 0.278), Q(0, 0, -2.324)]
  if (model === 'twins') return [V(s * 0.469, 0.271, 0.237), Q(0, 0, s > 0 ? -2.923 : -0.172)]
  const z = model === 'samehada' ? 0.303 : model === 'cleaver' ? 0.244 : 0.216
  return [V(0.253, 0.631, z), Q(0, 0, -2.198)]
}

export const heldTool = (item, side) => (side < 0 && item.offhand ? { ...item, model: item.offhand } : item)
export const hasSheath = (item) =>
  (item.kind === 'sword' || item.kind === 'twins') &&
  !['axe', 'hammer', 'bone', 'needle', 'kiba', 'windmill'].includes(item.model)
function drawTool(b, item) {
  const model = item.model
  const factor = ['short', 'white'].includes(model) ? 0.735 : model === 'twins' ? 0.91 : 1
  const giant = model === 'samehada' || model === 'cleaver'
  const move = giant ? 0.503 : model === 'hook' ? 0.18 : item.kind === 'pole' ? 0.23 : 0
  b.place(move, 0, 0, [0, 0, giant ? PI / 2 : -PI / 2], () => (item.local ? local[model] : make)(b, model), factor)
}

// No additional draw calls for the villagers. Beyond portrait range keep
// the weapon's silhouette and fittings without winding individual cords.
function distantTool(b, item) {
  const { model, kind } = item
  const metal = 0x9aabb8
  const inset = 0x392c34
  const grip = (a, e, r, c = inset) => b.pipe([V(a, 0), V(e, 0)], r, c, METAL, 7)
  if (model === 'windmill') {
    b.ring(0.106, 0, 0, 0.098, 0.098, 0.034, inset, METAL, 12, 4)
    for (let i = 0; i < 4; i++)
      b.place(0.106, 0, 0, [0, 0, ((i + 0.5) * PI) / 2], () =>
        b.pipe([V(0.073, 0), V(0.151, 0), V(0.446, 0.069)], [0.068, 0.086, 0.001], inset, METAL, 4),
      )
  } else if (model === 'yosaku') {
    grip(-0.29, 0.818, 0.032)
    b.box(0.606, -0.158, 0, 0.421, 0.505, 0.087, metal, 0, METAL)
  } else if (kind === 'heavy' || kind === 'wind') {
    const giant = model === 'samehada' || model === 'cleaver'
    const cloth = model === 'samehada' || model === 'hirame'
    const start = giant ? -0.46 : -0.26
    grip(start, 0.29, 0.027)
    const tip = giant ? 1.34 : 1.19
    const c = cloth ? 0xddd2bb : kind === 'wind' || model === 'odachi' ? 0xb83a32 : metal
    b.place(0.189, 0, 0, [0, 0, -PI / 2], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [0, 0.084, 0.026],
          [0.08, 0.165, 0.053],
          [0.66, 0.196, 0.059],
          [tip - 0.25, 0.156, 0.054],
          [tip - 0.16, 0.062, 0.032],
        ],
        c,
        cloth ? CLOTH : METAL,
        9,
      )
    })
    if (cloth)
      for (let j = 0; j < 7; j++)
        b.place(0.29 + j * 0.117, 0, 0, [0, PI / 2, 0], () =>
          b.ring(0, 0, 0, 0.06, 0.2, 0.004, 0x927c6a, CLOTH, 10, 4),
        )
  } else if (model === 'axe' || model === 'hammer') {
    grip(-0.2, 0.72, 0.022)
    b.box(0.626, 0, 0, 0.22, 0.33, model === 'axe' ? 0.05 : 0.167, metal, 0, METAL)
  } else if (kind === 'pole' || kind === 'hook') {
    grip(-0.61, 1.083, 0.022)
    grip(0.9, 1.077, 0.036, metal)
    if (kind === 'hook')
      b.pipe([V(0.87, 0), V(0.91, 0.18), V(0.718, 0.31)], [0.044, 0.053, 0.001], metal, METAL, 6)
    if (model === 'umbrella') grip(0.32, 0.998, 0.084, 0x766353)
    if (model === 'sage' || model === 'coral')
      b.ring(1.07, 0, 0, 0.128, 0.128, 0.018, model === 'coral' ? 0x71a1b3 : inset, METAL, 14, 6)
  } else if (kind === 'sword' || kind === 'twins') {
    const short = model === 'short' || model === 'white'
    grip(-0.146, 0.167, 0.022)
    grip(0.164, short ? 0.758 : 1.024, 0.027, hasSheath(item) ? (fittingsColors[model] ?? ebony) : metal)
    grip(0.134, 0.163, 0.052, bronze)
  } else {
    grip(-0.13, 0.052, 0.022)
    grip(0.052, 0.274, 0.021, metal)
  }
}
export function stowedTools(b, v) {
  const kit = equipmentV4[v.character]
  if (!kit || v.playable) return
  for (const side of kit.dual ? [-1, 1] : [1]) {
    const item = heldTool(kit, side)
    const [p, r] = toolMount(item, side)
    b.place(p.x, p.y, p.z, r, () => {
      if (!v.hi) return distantTool(b, item)
      drawTool(b, item)
      if (hasSheath(item)) sheathBody(b, item)
    })
  }
}

// The socket's +X axis runs from palm to tip, including for non-bladed items.
export function makeWeapon(parent, mat, item) {
  const mesh = group(parent),
    b = new Batch()
  mesh.name = item.name
  drawTool(b, item)
  const geometry = b.mesh(mesh, mat)
  geometry.geometry.computeBoundingBox()
  mesh.userData.tip = geometry.geometry.boundingBox.max.x
  return mesh
}

// A sheath stays strapped to the back during a draw. Its curved spine
// matches the blade profile and covers both sides all the way to the tip.
export function makeSheath(parent, mat, item) {
  const b = new Batch()
  sheathBody(b, item)
  const sheath = b.mesh(parent, mat)
  sheath.name = 'Fourreau'
  return sheath
}

function sheathBody(b, item) {
  const color =
    fittingsColors[item.model] ??
    (item.model === 'twins' ? 0x493541 : item.model === 'serpent' ? 0x563f61 : ebony)
  const factor = ['short', 'white'].includes(item.model) ? 0.735 : item.model === 'twins' ? 0.91 : 1
  const line = (x) => V(x, x < 0.896 ? 0 : -0.029 * ((x - 0.896) / 0.153) ** 2, 0)
  b.place(
    0,
    0,
    0,
    0,
    () => {
      b.pipe(
        array(25, (i) => line(0.15 + (0.903 * i) / 24)),
        0.026,
        color,
        23,
        12,
      )
      for (const x of [0.16, 0.186, 0.399, 0.68, 1.027])
        b.pipe([line(x - 0.009), line(x + 0.009)], 0.03, bronze, METAL, 12)
      b.place(0, 0, 0, [0, 0, -PI / 2], () => braid(b, 0.248, 0.385, 0.026, 3, cord))
      for (const s of [-1, 1]) {
        b.pipe(
          [V(0.161, 0, s * 0.026), V(0.68, 0, s * 0.026), V(0.89, 0, s * 0.026)],
          0.0017,
          0x765040,
          METAL,
        )
        b.ball(0.335, 0, s * 0.03, 0.011, 0.011, 0.004, bronze, METAL, 12)
      }
      b.ball(1.043, -0.027, 0, 0.022, 0.028, 0.027, bronze, METAL, 10)
    },
    factor,
  )
}

// A covered puppet is carried in transit. Deployed, it follows both hands
// on four independently tensioned threads and opens its wooden claws.
export function makePuppet(parent, mat, key) {
  const model = group(parent),
    bundle = group(parent),
    strings = group(parent)
  const packs = new Batch()
  puppet(packs, detail)
  packs.mesh(bundle, mat)
  bundle.position.set(0.013, 0.247, 0.305)
  bundle.rotation.z = -0.635
  const wood = key === 'sasori' ? 0x835337 : 0x815b42,
    eye = 0xc33f28
  const torso = new Batch()
  torso.lathe(
    0,
    0,
    0,
    [
      [-0.32, 0.035],
      [-0.182, 0.119],
      [0.051, 0.152],
      [0.136, 0.079],
    ],
    wood,
    WOOD,
    14,
  )
  for (let i = 0; i < 8; i++) spool(torso, detail, -0.176 + 0.039 * i, 0.138 + 0.003 * i, 0.016, cord, CLOTH)
  torso.ball(0, 0.25, 0, 0.156, 0.174, 0.158, 0xceb694, WOOD, 18)
  torso.ball(0, 0.415, 0, 0.147, 0.086, 0.129, key === 'sasori' ? red : ebony, CLOTH, 16)
  for (let s of [-1, 1]) {
    torso.ball(s * 0.061, 0.256, -0.143, 0.039, 0.037, 0.023, ebony, 23, 13)
    torso.ball(s * 0.061, 0.257, -0.159, 0.019, 0.018, 0.012, eye, METAL, 10)
    torso.box(s * 0.071, 0.199, -0.148, 0.008, 0.089, 0.009, iron)
    torso.box(s * 0.076, 0.121, -0.126, 0.04, 0.027, 0.02, steel)
    torso.pipe(
      [V(s * 0.063, -0.213), V(s * 0.164, -0.464), V(s * 0.138, -0.562)],
      [0.052, 0.037, 0.004],
      wood,
      WOOD,
      8,
    )
  }
  for (let i = 0; i < 8; i++) torso.box((i - 3.5) * 0.021, 0.17, -0.141, 0.017, 0.024, 0.014, ivoryColor(i))
  torso.mesh(model, mat)
  const arms = [],
    lines = []
  for (const s of [-1, 1])
    for (const j of [0, 1]) {
      const joint = group(model, s * 0.116, 0.065 - j * 0.135, 0)
      const b = new Batch()
      b.ball(0, 0, 0, 0.069, 0.061, 0.071, bronze, METAL, 10)
      b.pipe([V(), V(0.201 * s, -0.056), V(0.272 * s, 0.019, -0.189)], [0.05, 0.039, 0.023], wood, WOOD, 10)
      b.ball(0.201 * s, -0.056, 0, 0.059, 0.059, 0.059, iron, METAL, 9)
      b.pipe([V(0.267 * s, 0.014, -0.184), V(0.243 * s, 0.026, -0.426)], [0.028, 0.0001], steel, METAL, 7)
      b.mesh(joint, mat)
      arms.push({ joint, s, j })
      const thread = new Batch()
      thread.pipe([V(0, 0, 0), V(0, 0, 1)], 0.0037, 0x71d6ff, 24, 6)
      lines.push(thread.mesh(strings, mat))
    }
  model.userData.tip = 0.39
  return { model, bundle, strings, arms, lines }
}
const ivoryColor = (i) => (i % 2 ? 0xcbb993 : 0xe9d9c1)
