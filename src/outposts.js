import { doorway } from './doorways.js'
import { lot, localTile, storeys, pitched, lanternRoof, roundStoreys, terraceEnd } from './roofscapes.js'
import { courtyards } from './courtyards.js'
import {
  Batch,
  V,
  array,
  rand,
  pick,
  cos,
  sin,
  abs,
  min,
  max,
  PI,
  TAU,
  mix,
  tint,
  METAL,
  GOLD,
  WOOD,
  CLOTH,
  GLASS,
  LIGHT,
  CLIFF,
  LEAF,
  WATER,
  TILE,
  THATCH,
  ROOF,
} from './geo.js'
import { province } from './provinces.js'
import { guilds } from './guilds.js'
import { joinery } from './outpostJoinery.js'
import { quad, sign, words } from './ink.js'

// Silhouette, limewash, roof, structural members, glazed accents, banners,
// stone, foliage. Neighbouring countries share techniques but not pigments.
const palettes = {
  suna: ['dune', 0xf0c080, 0xac5f32, 0x793d26, 0x318e8b, 0xcd3920, 0xbc7544, 0x81954b],
  ame: ['steel', 0x648190, 0x233d52, 0x192f3e, 0x319fa5, 0xf06c25, 0x374852, 0x507057],
  snow: ['gable', 0xd1e4e6, 0xe0edf3, 0x513831, 0x436a92, 0xb9362c, 0x778698, 0x385b56],
  sound: ['gable', 0xb6b9b1, 0x4d446a, 0x372b36, 0x7d7198, 0xbd5151, 0x737284, 0x647c43],
  forest: ['gable', 0xe8c290, 0x37745c, 0x54382a, 0xad4327, 0xe39235, 0x787858, 0x659241],
  port: ['tide', 0xf3ddad, 0x307688, 0x533e38, 0xc34234, 0xe3aa49, 0x716c62, 0x779443],
  spring: ['gable', 0xffd0ad, 0x9b443a, 0x6a3726, 0xdd735f, 0x377e71, 0xab8063, 0xf9a8b8],
  modern: ['metro', 0xf1dfbc, 0x385875, 0x384459, 0x2d99a2, 0xdf4535, 0x797470, 0x719454],
  iron: ['gable', 0x82919c, 0xccdeea, 0x292f39, 0x4d666b, 0xc4462d, 0x68676a, 0x709076],
  grass: ['gable', 0xe2c578, 0x67812f, 0x503822, 0x7ca647, 0xd05524, 0x817653, 0x7fab42],
  desert: ['dune', 0xefbc83, 0xc87839, 0x603e2b, 0x376f65, 0xea9849, 0xc18a57, 0x838639],
  tea: ['gable', 0xf7deb1, 0x244e52, 0x56372b, 0x558638, 0xd95723, 0x868169, 0x99b544],
  waterfall: ['tide', 0xe1eae0, 0x326b5f, 0x354548, 0x498fa0, 0xe9942c, 0x577570, 0x5da243],
  stone: ['cliff', 0xdaaa87, 0x493f3b, 0x694235, 0xb5522d, 0xea912c, 0x906f63, 0x879348],
  ruins: ['ruin', 0xb4a38c, 0x645546, 0x44332a, 0x5b8064, 0xa4553a, 0x8e7561, 0x63833e],
}
const sides = [-1, 1],
  brass = 0xe9a64a,
  bone = 0xffe6ae,
  shade = 0x23252b,
  bark = 0x68442d
export function town(parent, mat, site, solids) {
  const style = site.style
  const [form, , , , enamel, , stone, leaf] = palettes[style] || palettes.forest
  const dye = province(site.id)
  const { plaster, tile: roof, trim: beam, accent: signal } = dye
  const dune = form === 'dune',
    tide = form === 'tide',
    crag = form === 'cliff',
    iron = form === 'steel',
    urban = form === 'metro',
    rubble = form === 'ruin'
  const hard = iron || urban,
    frost = style === 'snow' || style === 'iron'
  const b = new Batch(true)
  const guild = guilds(b, site, dye, beam, stone, solids)
  const shops = (parent.userData.workshops = [])
  const batch = () => b.mesh(parent, mat)
  const wall = () => tint(pick([plaster, plaster, plaster, stone]), rand(0.92, 1.14))
  const glass = () =>
    rand() < 0.26 ? pick([0xffc971, 0xe59746]) : pick([0x264552, 0x263542, 0x395967, 0x232735])
  const box = (x, y, z, w, h, d, c = beam, m = 0, k = 0) => b.box(x, y, z, w, h, d, c, k, m)
  const post = (x, y, z, w, h, d, c = beam) => box(x, y, z, w, h, d, c, hard ? METAL : WOOD)
  const tube = (p, r, c = beam, m = METAL, n = 6) => b.pipe(p, r, c, m, n)
  const disk = (x, y, z, r, h, c, m = 0, n = 12) =>
    b.lathe(
      x,
      y,
      z,
      [
        [0, r],
        [h, r],
      ],
      c,
      m,
      n,
    )
  const solid = (x, z, w, d, h, round = false, slope = 0, flip = false) =>
    solids.push({ x, z, w, d, h, round, slope, flip })
  const pane = (x, y, z, w, h, c = glass(), m = GLASS) =>
    b.face(
      V(x - w / 2, y - h / 2, z),
      V(x + w / 2, y - h / 2, z),
      V(x + w / 2, y + h / 2, z),
      V(x - w / 2, y + h / 2, z),
      c,
      m,
    )
  const chord = (r, n, y, fn, phase = 0) => {
    for (let j = 0; j < n; j++) {
      let a = phase + (j * TAU) / n
      b.place(r * sin(a), y, r * cos(a), a, () => fn(j, a))
    }
  }
  // Round bosses, with raised patterns worked from bent metal strips.
  function badge(r, rank = false) {
    const n = rank ? 32 : 14
    const glyph =
      style === 'tea' ? 6 : style === 'spring' ? 13 : style === 'snow' ? 29 : style === 'iron' ? 20 : 22
    const raised = dune || crag || tide || iron || style === 'sound' || site.id === 'hoshi'
    const pale = raised ? rank : glyph % 3 !== 0
    b.place(0, 0, 0, [PI / 2, 0, 0], () => disk(0, 0, 0, r, 0.12, pale ? bone : beam, 14, n))
    const c = rank ? beam : bone
    b.ring(0, 0, 0.14, r * 0.93, r * 0.93, r * 0.065, rank ? signal : brass, METAL, n, 5)
    const stroke = (pts) =>
      tube(
        pts.map(([x, y]) => V(x * r, y * r, 0.16)),
        r * 0.072,
        c,
        0,
        6,
      )
    if (style === 'sound') {
      stroke([
        [-0.23, -0.241],
        [-0.23, 0.54],
        [0.226, 0.34],
        [0.39, 0.116],
      ])
      b.ball(-r * 0.319, -r * 0.329, 0.154, 0.241 * r, 0.172 * r, 0.064, c, 0, 9)
    } else if (site.id === 'moonport') {
      const points = array(18, (j) => [
        0.56 * cos(0.781 + (4.714 * j) / 17),
        0.56 * sin(0.781 + (4.714 * j) / 17),
      ])
      const inner = array(13, (j) => [0.314 - 0.137 * sin((j * PI) / 12), -0.397 + (0.794 * j) / 12])
      stroke([...points, ...inner, points[0]])
    } else if (site.id === 'hoshi') {
      stroke(array(6, (j) => [0.559 * sin(j * TAU * 0.4), 0.559 * cos(j * TAU * 0.4)]))
    } else if (style === 'port') {
      stroke([
        [0, 0.57],
        [0, -0.416],
      ])
      stroke([
        [-0.22, 0.31],
        [0.22, 0.31],
      ])
      stroke([
        [-0.52, -0.052],
        [-0.32, -0.33],
        [0, -0.463],
        [0.32, -0.33],
        [0.52, -0.052],
      ])
    } else if (dune)
      stroke([
        [-0.41, 0.57],
        [0.41, 0.57],
        [0.32, 0.29],
        [-0.38, -0.3],
        [-0.4, -0.54],
        [0.4, -0.54],
        [0.37, -0.31],
        [-0.34, 0.3],
        [-0.41, 0.57],
      ])
    else if (iron)
      for (let i = -1.5; i < 2; i++)
        stroke([
          [i * 0.299, 0.54],
          [i * 0.299, -0.56],
        ])
    else if (tide)
      for (let i = -1; i <= 1; i++)
        stroke([
          [-0.56, i * 0.34 - 0.052],
          [-0.29, i * 0.34 + 0.052],
          [0.023, i * 0.34 - 0.042],
          [0.31, i * 0.34 + 0.051],
          [0.55, i * 0.34 - 0.04],
        ])
    else if (crag) {
      stroke([
        [-0.58, -0.34],
        [-0.34, 0.22],
        [-0.11, 0.22],
        [0.06, -0.34],
        [-0.58, -0.34],
      ])
      stroke([
        [0.01, 0.22],
        [0.22, 0.47],
        [0.35, 0.47],
        [0.6, -0.34],
        [0.17, -0.34],
      ])
    } else sign(b, 0, 0, 0.145, r * 1.22, r * 1.22, glyph)
  }
  function balcony(w, y, d) {
    box(0, y, 0, w, 0.19, d, beam, WOOD)
    post(0, y + 0.87, d * 0.44, w, 0.105, 0.113, enamel)
    post(0, y + 0.19, d * 0.44, w, 0.08, 0.09)
    for (let i = 0, n = Math.ceil(w / 0.46); i <= n; i++)
      post(w * (i / n - 0.5), y + 0.51, d * 0.44, 0.069, 0.83, 0.078)
    for (const s of sides) {
      post(s * w * 0.49, y + 0.87, 0, 0.098, 0.103, d, enamel)
      tube([V(s * w * 0.38, y - 0.805, -d * 0.5), V(s * w * 0.38, y, d * 0.405)], 0.099, beam, WOOD, 4)
    }
  }
  // Hand-crimped glazed ridges and shallow upturned hips.
  function eaves(w, d, y, h, c, rich = false) {
    const end = style === 'snow' ? 0.8 : 0.473
    const frame = (u, t, s) =>
      V(
        (w - t * w * (1 - end)) * u,
        y + h * (0.51 * t + 0.49 * t * t) + h * 0.14 * (1 - t) * u ** 6,
        s * d * (1 - t),
      )
    for (let s of sides) {
      const rows = array(rich ? 6 : 3, (j) =>
        array(rich ? 13 : 5, (i) => frame((2 * i) / (rich ? 12 : 4) - 1, j / (rich ? 5 : 2), s)),
      )
      b.skin(rows, c, ROOF, true, false)
      tube(rows[0], 0.146, beam, WOOD, 5)
      tube([V(-w, y + 0.09, s * d * 0.86), V(w, y + 0.09, s * d * 0.86)], 0.14, tint(c, 0.73), WOOD, 4)
      if (rich)
        for (let j = 0; j <= 12; j++)
          tube(
            rows.map((row) => row[j]),
            j % 6 === 0 ? 0.125 : 0.048,
            tint(c, 1.12),
            ROOF,
            5,
          )
      for (let q of sides) b.tri(V(q * w, y, 0), frame(q, 0, s), frame(q, 1, s), c, TILE)
    }
    tube([V(-end * w - 0.42, y + h, 0), V(end * w + 0.42, y + h, 0)], 0.189, beam, WOOD)
    for (let q of sides) box(q * (end * w + 0.27), y + h + 0.14, 0, 0.207, 0.601, 0.354, enamel, 14)
  }
  function crown(y, r, h, c, rich = false) {
    const n = rich ? 28 : 12
    const profile = dune
      ? [
          [0, 1],
          [0.12, 0.99],
          [0.39, 0.935],
          [0.66, 0.787],
          [0.87, 0.52],
          [1, 0.145],
        ]
      : iron || urban
        ? [
            [0, 1.03],
            [0.14, 1.05],
            [0.21, 0.85],
            [0.82, 0.81],
            [0.91, 0.54],
            [1, 0.52],
          ]
        : [
            [0, 1],
            [0.081, 0.932],
            [0.146, 0.786],
            [0.368, 0.591],
            [1, 0.12],
          ]
    b.lathe(
      0,
      y,
      0,
      profile.map(([t, f]) => [t * h, r * f]),
      c,
      dune ? 0 : hard ? METAL : ROOF,
      n,
    )
    disk(0, y - 0.154, 0, r * 1.002, 0.214, beam, 0, n)
    disk(0, y + 0.044, 0, r * 0.999, 0.126, rich ? brass : enamel, 14, n)
    if (rich)
      chord(0, 14, 0, () =>
        tube(
          profile.map(([t, f]) => V(0, y + h * t, r * f)),
          0.087,
          tint(c, 0.71),
          hard ? METAL : 14,
          5,
        ),
      )
    if (!hard) {
      disk(0, y + h - 0.2, 0, 0.173, 1.471, beam, METAL, 8)
      b.ball(0, y + h + 0.46, 0, 0.284, 0.347, 0.284, brass, GOLD, 8)
    }
  }
  function chimney(x, y, z, r, h) {
    const m = hard ? METAL : 14
    disk(x, y, z, r, h, beam, m, 9)
    disk(x, y + h - 0.38, z, r * 1.29, 0.34, enamel, m, 9)
    disk(x, y + h - 0.04, z, r * 1.109, 0.091, shade, 0, 9)
    if (iron) disk(x, y + h - 0.79, z, r * 1.05, 0.113, signal, LIGHT, 9)
  }
  // Each industrial riser bends out of the building and hooks into its roof.
  function riser(x, z, y, h, r, c) {
    tube(
      [
        V(x, y, z - 0.89),
        V(x, y, z - 0.33),
        V(x, y + 0.28, z),
        V(x, h - 0.41, z),
        V(x, h, z - 0.41),
        V(x, h, z - 1.42),
      ],
      r,
      c,
      METAL,
      8,
    )
    for (let j = y + 0.57; j < h - 0.4; j += 3.8) disk(x, j, z, r * 1.22, 0.134, beam, METAL, 8)
  }
  function windowUnit(x, y, z, w, h, fine) {
    pane(x, y, z, w + 0.14, h + 0.2, beam, WOOD)
    pane(x, y, z + 0.023, w, h)
    if (!fine) return
    post(x, y - h * 0.5 - 0.073, z + 0.053, w + 0.35, 0.142, 0.332)
    post(x, y + h * 0.5 + 0.106, z + 0.118, w + 0.41, 0.149, 0.448)
    post(x, y + 0.173 * h, z + 0.071, w, 0.062, 0.047)
    for (let u of [-0.47, 0, 0.47]) post(x + u * w, y, z + 0.067, 0.062, h, 0.053)
    if (dune) {
      const lip = array(9, (i) =>
        V(x + w * 0.519 * cos((i * PI) / 8), y + h * 0.5 + w * 0.371 * sin((i * PI) / 8), z + 0.066),
      )
      for (let i = 0; i < 8; i++) b.tri(V(x, y + h * 0.5, z + 0.02), lip[i], lip[i + 1], beam)
      tube(lip, 0.083, plaster, 0)
    }
  }
  // Some settlements turn the whole street, others turn each house. Use
  // the composed façade frame for both, before the batch is flushed.
  function frontDoor(depth, kind) {
    const m = b.matrix.elements
    doorway(solids, m[12], m[14], Math.atan2(m[8], m[10]), depth, kind, undefined, m[13])
  }
  function door(w) {
    box(0, 0.15, 0.41, w + 1, 0.3, 1.22, stone, 0, 0.065)
    box(0, 0.305, 0.16, w + 0.73, 0.253, 0.856, tint(stone, 1.13), 0, 0.049)
    post(0, 1.603, 0.087, w + 0.36, 2.822, 0.261)
    for (let s of sides) {
      post(s * w * 0.25, 1.63, 0.244, w * 0.48, 2.414, 0.139, tint(beam, 1.432))
      windowUnit(s * w * 0.25, 2.063, 0.326, w * 0.39, 0.82, false)
      for (let j = -1; j < 2; j++) post(s * w * 0.25 + j * w * 0.126, 2.063, 0.38, 0.04, 0.913, 0.067)
      post(s * w * 0.5, 1.67, 0.268, 0.195, 2.903, 0.31)
      box(s * 0.125, 1.376, 0.329, 0.074, 0.332, 0.077, brass, METAL, 0.017)
    }
    post(0, 3.126, 0.2, w + 1.09, 0.24, 0.619)
  }
  function lamp(x, y, z, c) {
    b.lathe(
      x,
      y,
      z,
      [
        [-0.48, 0.16],
        [-0.38, 0.272],
        [-0.24, 0.354],
        [0.238, 0.354],
        [0.382, 0.281],
        [0.48, 0.153],
      ],
      c,
      LIGHT,
      9,
    )
    for (let j of [-0.47, 0.47]) disk(x, y + j - 0.061, z, 0.22, 0.115, beam, METAL, 8)
    tube([V(x, y + 0.46, z), V(x, y + 0.83, z)], 0.028, beam, METAL, 5)
  }
  function market(w) {
    const textile = pick([signal, enamel, roof]),
      text = pick(tide ? [27, 14, 9, 21, 10, 5] : [10, 7, 8, 19, 21, 5, 6, 25, 11, 30, 16])
    const width = min(6, w * 1.21)
    frontDoor(2.04, text)
    door(2.06)
    for (const s of sides) {
      post(s * (width * 0.5 - 0.08), 1.612, 1.63, 0.139, 3.23, 0.139)
      tube([V(s * width * 0.5, 2.938, 1.67), V(s * width * 0.5, 3.831, 0.01)], 0.076, beam, WOOD, 5)
      lamp(s * (width * 0.5 - 0.51), 2.248, 1.608, pick([0xff551d, 0xffbb60, signal]))
    }
    post(0, 3.099, 1.672, width + 0.4, 0.164, 0.149)
    for (let i = 0; i < 9; i++) {
      const x = width * ((i + 0.5) / 9 - 0.5)
      const rows = [
        [3.89, 0.02],
        [3.33, 0.827],
        [3.123, 1.88],
        [rand(2.64, 2.73), 1.941],
      ].map(([y, z]) =>
        [-1, 0, 1].map((s) => V(x + (s * width) / 18, y + 0.066 * abs(s), z + 0.052 * cos(s * PI))),
      )
      b.skin(rows, i % 2 ? tint(textile, 0.885) : textile, 25, true, false)
      if (i % 2) guild.seal(x, 2.918, 2.021, 0.151, bone, 25)
    }
    for (let s of sides) {
      post(s * (width * 0.5 + 0.188), 2.037, -0.859, 0.301, 1.87, 2.239)
      box(
        s * (width * 0.5 + 0.188),
        2.037,
        0.304,
        0.658,
        2.078,
        0.219,
        text % 3 === 0 ? beam : bone,
        WOOD,
        0.043,
      )
      sign(b, s * (width * 0.5 + 0.188), 2.07, 0.424, 0.614, min(1.875, words[text].length * 0.64), text)
    }
    const x = pick(sides) * 1.677
    box(x, 0.516, 1.41, 1.562, 0.93, 0.766, beam, WOOD)
    for (let j = 0; j < 4; j++)
      post(x, 0.159 + 0.222 * j, 1.815, 1.587, 0.186, 0.061, tint(bark, 1.42 + 0.08 * sin(j)))
    post(x, 1.028, 1.49, 1.684, 0.125, 0.946, tint(bark, 1.53))
    for (let j = -2; j < 3; j++) {
      const h = rand(0.31, 0.56)
      b.lathe(
        x + j * 0.281,
        1.084,
        1.422,
        [
          [0, 0.106],
          [0.193, 0.139],
          [h * 0.76, 0.096],
          [h, 0.071],
        ],
        pick([bone, signal, enamel, brass]),
        14,
        8,
      )
    }
    if (text % 3 === 1) return
    // The front scroll is perpendicular to the shop sign. Customers can
    // recognize a stall before reaching the doorway.
    const ink = text % 3 === 0 ? beam : bone
    post(-x * 1.414, 3.717, 1.52, 0.118, 0.123, 3.291, beam)
    for (let j of [-1, 1]) post(-x * 1.414, 3.338, 2.565 + j * 0.24, 0.039, 0.717, 0.061)
    b.place(-x * 1.414, 2.589, 2.565, PI / 2, () => {
      box(0, 0, 0, 0.862, 1.927, 0.186, beam, WOOD, 0.037)
      for (let q of sides)
        b.place(0, 0, q * 0.101, q > 0 ? 0 : PI, () => {
          box(0, 0, 0, 0.74, 1.79, 0.037, ink, 14)
          sign(b, 0, 0, 0.025, 0.666, min(words[text].length * 0.611, 1.679), text)
        })
    })
    if (text % 2 === 0) {
      b.lathe(
        -x,
        0,
        0.831,
        [
          [0, 0.373],
          [0.405, 0.437],
          [0.842, 0.357],
        ],
        bark,
        WOOD,
        12,
      )
      for (let j of [0.153, 0.663]) disk(-x, j, 0.831, 0.426, 0.094, beam, METAL)
      for (let j = 0; j < 7; j++) {
        const a = (TAU * j) / 7
        b.ball(
          -x + 0.222 * sin(a),
          0.862,
          0.831 + 0.222 * cos(a),
          0.111,
          0.108,
          0.103,
          j % 2 ? signal : brass,
          14,
          6,
        )
      }
    } else {
      for (let j = 0; j < 3; j++) {
        const z = 0.655 + 0.239 * j
        b.lathe(
          -x,
          0,
          z,
          [
            [0, 0.112],
            [0.608, 0.157],
            [1.062 + j * 0.184, 0.084],
          ],
          j % 2 ? signal : enamel,
          14,
          9,
        )
        for (let i = 0; i < 5; i++) {
          const a = (i * TAU) / 5,
            h = 1.062 + j * 0.184
          const p = V(-x + 0.273 * sin(a), h + 0.485 + 0.198 * cos(a), z + 0.147 * cos(a))
          tube([V(-x, h - 0.133, z), p], 0.013, leaf, WOOD, 3)
          b.ball(p.x, p.y, p.z, 0.148, 0.096, 0.142, i % 2 ? signal : bone, CLOTH, 6)
        }
      }
    }
  }
  const finish = joinery(b, site, dye, stone)
  // Cylindrical apartments are built in rings. Their chord depth keeps
  // the panes on the actual facets, even on a steeply tapered drum.
  function rotunda(y, r, h, c, quality, shop = false) {
    const fine = quality === 2,
      detail = quality > 0,
      n = fine ? 20 : detail ? 16 : 10
    b.lathe(
      0,
      y,
      0,
      [
        [0, r],
        [h, r],
      ],
      c,
      hard ? METAL : 0,
      n,
    )
    const floors = Math.floor(h / 3.475),
      step = h / max(floors, 1)
    const sides = fine ? 12 : detail ? 10 : 8
    for (let j = 0; j < floors; j++) {
      const v = y + step * j
      if (detail || j === floors - 1)
        disk(0, v, 0, r + 0.211, 0.213, j % 2 ? beam : tint(c, 0.647), hard ? METAL : 0, n)
      const extra = !detail && j % 2 && j !== floors - 1
      chord(r + 0.046, sides, v, (i, a) => {
        if (shop && j === 0 && (i === 0 || i === 1 || i === sides - 1)) return
        const width = ((TAU * r) / sides) * (dune ? 0.414 : hard ? 0.857 : 0.657)
        if (fine) windowUnit(0, step * 0.554, 0, width, min(step * 0.519, 2.14), cos(a) > 0.166)
        else {
          const color = extra ? null : glass()
          if (i || j || y > 0)
            finish.window(
              0,
              step * 0.537,
              0,
              width,
              min(step * 0.445, 1.91),
              color,
              detail || (!j && cos(a) > 0.4),
              i + j * 7 + r,
              true,
            )
        }
        if (detail && j === floors - 1 && i % 2 === 0) post(0, step - 0.391, 0.095, 0.202, 0.64, 0.896)
      })
    }
    if (!fine) finish.drum(r, h, sides, y, detail, step, floors)
    if (detail) disk(0, y + h - 0.266, 0, r + 0.193, 0.224, enamel, 14, n)
    if (fine) {
      b.place(0, 0, r, 0, () => market(min(r, 4.87)))
      for (let q of [-1, 1]) {
        b.place(r * sin(q * 1.169), y + step, r * cos(1.169), q * 1.169, () => balcony(2.82, 0.046, 0.846))
        if (hard || tide)
          b.place(0, 0, 0, q * 0.788, () => riser(0, r + 0.638, 0.728, y + h + 0.44, 0.158, enamel))
      }
    }
  }
  function block(w, d, h, c, quality) {
    const fine = quality === 2,
      detail = quality > 0
    box(0, h / 2, 0, w * 2, h, d * 2, c, hard ? METAL : 0, detail ? 0.12 : 0)
    box(0, 0.363, 0, 2 * w + 0.321, 0.766, 2 * d + 0.309, tint(stone, 0.746))
    const floors = Math.floor(h / 3.591),
      step = h / floors
    const shop = fine && !rubble
    for (let i = 0; i < 4; i++) {
      const span = i % 2 ? d : w
      b.place(0, 0, 0, PI * i * 0.5, () =>
        b.place(0, 0, i % 2 ? w : d, 0, () => {
          const count = max(2, Math.floor(span * 0.761))
          if (detail) for (let s of sides) post(s * (span - 0.147), h * 0.5, 0, 0.265, h, 0.37)
          if (shop && !i) market(w)
          for (let j = 0; j < floors; j++) {
            const y = j * step
            if (detail) post(0, y + 0.04, 0, span * 2, 0.193, 0.385, j ? beam : stone)
            if (!i && !j && shop) continue
            const extra = !detail && j % 2 && j !== floors - 1
            if (!fine) finish.storey(span, y, step, j, i, floors, detail)
            for (let k = 0; k < count; k++) {
              let x = 2 * span * ((k + 0.5) / count - 0.5)
              if (!fine) {
                // Consume only the original window colours. Additional storeys
                // have a local palette and leave the layout seed untouched.
                const color = extra ? null : glass()
                if (!i && !j && abs(x) < 1.88) continue
                const width = (span * (hard ? 1.491 : 1.108)) / count
                finish.window(
                  x,
                  y + step * 0.527,
                  0.028,
                  width,
                  1.62,
                  color,
                  !i || (detail && i !== 2) || (!j && i !== 2 && !hard),
                  i * 17 + k + j * 5 + span,
                )
                continue
              }
              windowUnit(
                x,
                y + step * 0.537,
                0.043,
                (span * (hard ? 1.557 : 1.101)) / count,
                1.66,
                fine && !i,
              )
            }
            if ((fine || (detail && !i && site.style === 'spring')) && j > 0 && i !== 2 && j % 2 === 1)
              b.place(0, y + 0.215, 0.509, 0, () => {
                balcony(span * 1.021, 0, 1.178)
                if (i !== 3 && j === 1) guild.cornice(span)
              })
          }
          if (fine && i < 2) {
            riser(span - 0.489, 0.246, 0.402, h + 0.595, 0.111, tint(beam, 1.42))
            if (iron) riser(-span + 0.457, 0.51, 0.404, h + 0.744, 0.272, tint(roof, 1.611))
            for (let k = -2; k <= 2; k++) post(k * span * 0.377, h - 0.311, 0.387, 0.212, 0.314, 1.163)
          }
        }),
      )
    }
    const plan = lot(b, w, d, h)
    const tile = localTile(roof, plan, style)
    if (!rubble) storeys(b, w, d, h, floors, c, tile, dye, plan, style)
    if (hard || crag || rubble) {
      if (!rubble) terraceEnd(b, w, d, h + 0.239, dye, plan, style)
      box(0, h - 0.111, 0, 2 * w + 0.83, 0.402, 2 * d + 0.787, hard ? tile : roof, hard ? METAL : 0)
      box(0, h + 0.164, 0, 2 * w + 0.47, 0.203, 2 * d + 0.417, hard ? tile : enamel, 14)
      if (detail) {
        for (let q of sides) {
          post(q * w, h + 0.59, 0, 0.241, 0.88, 2 * d, tint(c, 0.87))
          post(0, h + 0.59, q * d, 2 * w, 0.88, 0.241, tint(c, 0.93))
        }
        const stacks = iron ? 4 : 1
        for (let k = 0; k < stacks; k++)
          chimney(w * 0.61, h, -d * 0.62 + k * 1.211, rand(0.25, 0.462), rand(1.92, iron ? 9 : 4))
      }
      if (!fine && !rubble) finish.terrace(w, d, h, quality)
      return 0
    }
    const rise = style === 'snow' ? 3.76 : rand(1.674, 2.754)
    const glaze = tint(tile, rand(0.83, 1.164))
    if (!pitched(b, w + 0.947, d + 0.927, h - 0.161, rise, glaze, dye, plan, style, detail)) {
      eaves(w + 0.947, d + 0.927, h - 0.161, rise, glaze, fine)
      if (!fine) finish.roof(w + 0.947, d + 0.927, h - 0.161, rise, quality)
    }
    return rise
  }
  function house(x, z, w, d, levels, turn, quality, template = false) {
    const swap = abs(sin(turn)) > 0.5
    const round = dune || tide ? rand() < 0.836 : iron ? rand() < 0.348 : false
    const h = levels * rand(3.606, 3.951),
      r = min(w, d),
      c = wall()
    let lift = 0
    b.place(x, 0, z, turn, () => {
      if (round) {
        rotunda(0, r, h, c, quality, quality === 2)
        lift = r * (dune ? 0.558 : iron ? 0.342 : 0.748)
        const plan = lot(b, r, r, h)
        const glaze = dune ? c : tint(localTile(roof, plan, style), rand(0.78, 1.26))
        const size = r + (dune ? 0.13 : 0.987)
        roundStoreys(b, r, h, quality ? 16 : 10, c, glaze, dye, plan, style, quality)
        if (!lanternRoof(b, size, h, lift, glaze, dye, plan, style, quality))
          crown(h, size, lift, glaze, quality === 2)
        if (quality && dune) chimney(-r * 0.631, h - 0.71, -r * 0.498, 0.522, lift + 1.566)
      } else lift = block(w, d, h, c, quality)
      if (quality < 2 && !rubble) {
        const face = round ? r : d
        if (!template) frontDoor(face + 0.72)
        if (!round) b.place(0, 0, face, 0, () => finish.entrance(w, quality, finish.pick(w + h)))
        box(0, 1.563, face + 0.153, 2.127, 3.126, 0.21, beam, WOOD)
        box(0, 0.153, face + 0.286, 2.541, 0.306, 0.761, stone)
        post(0, 3.214, face + 0.452, 2.617, 0.187, 0.957, roof)
        for (let s of sides) {
          pane(s * 0.48, 1.536, face + 0.269, 0.907, 2.829, tint(beam, 1.44), WOOD)
          pane(s * 0.48, 2.048, face + 0.291, 0.75, 0.874, 0x354752)
          if (quality) {
            post(s * 0.48, 2.048, face + 0.316, 0.061, 0.874, 0.039)
            post(s * 0.48, 2.123, face + 0.316, 0.75, 0.057, 0.039)
            box(s * 0.106, 1.402, face + 0.328, 0.071, 0.278, 0.074, brass, METAL)
          }
        }
      }
      if (quality > 0 && tide) chimney(w * 0.67, h - 0.612, -d * 0.533, 0.343, lift + rand(0.4, 2.14))
    })
    const halfX = round ? r : swap ? d : w,
      halfZ = round ? r : swap ? w : d
    solid(x, z, halfX, halfZ, h + lift, round, lift, swap)
    if (quality === 2 && !rubble) {
      const depth = round ? r : d
      const m = depth + 1.129
      solid(x + m * sin(turn), z + m * cos(turn), swap ? 0.806 : 2.891, swap ? 2.891 : 0.806, 3.147)
    }
  }
  function pine(x, y, z, h, fine = false) {
    const c = tint(leaf, rand(0.845, 1.17))
    b.place(x, y, z, rand(0, TAU), () => {
      const trunk = rand(-0.068, 0.068)
      tube(
        [V(), V(0, h * 0.296, 0), V(h * trunk, h * 0.762, 0), V(0, h * 0.901, 0)],
        [h * 0.036, h * 0.026, h * 0.013, 0.023],
        bark,
        17,
        7,
      )
      const count = fine ? 17 : 9
      for (let i = 0; i < count; i++) {
        let a = i * 2.39,
          y = 0.427 + (i * 0.53) / count,
          d = (1 - y) * h * 0.44
        const x = sin(a) * d,
          z = cos(a) * d
        const p = V(x, h * y, z)
        tube(
          [V(h * trunk * 0.64, h * (y - 0.084), 0), V(x * 0.642, h * (y - 0.067), z * 0.63), p],
          [h * 0.011, h * 0.0076, 0.026],
          bark,
          17,
          4,
        )
        for (let k = 0; k < (fine ? 13 : 6); k++) {
          const normal = V(rand(-1, 1), rand(-0.6, 0.69), rand(-1, 1)).normalize()
          const u = V(normal.z, 0.116, -normal.x).normalize()
          const v = normal.clone().cross(u).normalize()
          const size = h * (0.048 + (1 - y) * 0.117) * rand(0.89, 1.337)
          const center = p.clone().addScaledVector(normal, size * 0.71)
          const points = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].map(([i, j]) =>
            center
              .clone()
              .addScaledVector(u, size * i)
              .addScaledVector(v, size * j),
          )
          quad(
            b,
            points,
            normal
              .clone()
              .add(V(0, 0.51, 0))
              .normalize(),
            tint(c, rand(0.72, 1.128)),
            LEAF,
            rand() > 0.5 ? 0.502 : 0.002,
            style === 'spring' ? 0.002 : 0.502,
            0.496,
          )
        }
      }
    })
  }
  function agave(x, z, s) {
    b.place(
      x,
      0,
      z,
      rand(0, TAU),
      () => {
        b.lathe(
          0,
          0,
          0,
          [
            [0, 0.274],
            [0.43, 0.433],
            [0.673, 0.325],
            [0.781, 0.377],
          ],
          pick([roof, enamel, beam]),
          14,
          11,
        )
        disk(0, 0.71, 0, 0.384, 0.053, brass, METAL)
        for (let i = 0; i < 23; i++) {
          const a = 2.39 * i,
            len = rand(0.31, 0.773),
            h = 0.73 + rand(0.344, 1.64)
          const f = (t, u) =>
            V(
              t * len * sin(a) + u * cos(a),
              mix(0.709, h, t) + 0.193 * sin(t * PI),
              t * len * cos(a) - u * sin(a),
            )
          b.face(f(0, 0), f(0.46, 0.104), f(1, 0), f(0.37, -0.074), tint(leaf, rand(0.74, 1.16)), CLOTH)
        }
      },
      s,
    )
  }
  // Wind-eroded profiles share continuous rings, with harder horizontal
  // shelves in the two sandstone countries and vertical fluting on basalt.
  function rock(x, z, r, h, seedColor = stone, terrace = false) {
    const n = 10,
      a = rand(0, TAU),
      f = rand(0.14, 0.28)
    const pattern =
      dune || crag
        ? [1, 0.86, 0.81, 0.77, 0.788, 0.691, 0.636, 0.611, 0.622, 0.526, 0.566, 0.494]
        : [1, 0.837, 0.73, 0.676, 0.674, 0.556, 0.614, 0.477, 0.367, 0.229]
    const profile = pattern.map((rad, i) => {
      const t = i / (pattern.length - 1)
      return [
        h * (t * 1.029 - 0.029),
        r * (terrace ? mix(rad, 0.84, t) : rad),
        r * (terrace ? mix(rad, 0.84, t) : rad),
      ]
    })
    b.lathe(
      x,
      0,
      z,
      profile,
      (i, j) =>
        tint(
          seedColor,
          (0.926 + 0.105 * sin(a + j * 1.272) + 0.077 * cos(i * 4.144 + j * 0.31)) *
            (frost && j > 6 ? 1.512 : 1),
        ),
      CLIFF,
      n,
      (p, u, j, i) => {
        let t = j / (pattern.length - 1)
        const k = 1 + f * (0.57 * sin(a + u * 5) + 0.357 * sin(u * 3 + j * 0.31) + 0.33 * cos(3 * u - a))
        p.x = p.x * k + r * 0.094 * sin(t * 3 + a)
        p.z = p.z * k + r * 0.091 * cos(t * 2 + a)
        p.y += min(r * 0.21, h * 0.14) * sin(u * 2 + a + t * 0.457) * sin(t * PI)
      },
      false,
    )
    solid(x, z, r * 0.941, r * 0.941, h, true, h * (terrace ? 0.21 : 0.73))
  }
  // A shingled gallery with one or several receding drums.
  function pagoda(y, r, levels, rich = false) {
    for (let j = 0; j < levels; j++) {
      const h = r * 0.654,
        rise = r * (tide ? 0.758 : 0.54)
      rotunda(y, r, h, j % 2 ? plaster : tint(plaster, 0.903), rich ? 1 : 0)
      crown(y + h, r * 1.277, rise, roof, rich)
      if (rich) chord(r - 0.122, 16, y, () => post(0, h * 0.51, 0.247, 0.371, h + 0.18, 0.39, beam))
      y += h + rise * 0.512
      r *= 0.778
    }
    return y + r * 0.547
  }
  function span(x1, z1, y1, x2, z2, y2, wide = 2.453) {
    const len = Math.hypot(x1 - x2, z1 - z2)
    b.place(x1, y1, z1, Math.atan2(x2 - x1, z2 - z1), () => {
      let p = (t, x, y) => V(x, y + t * (y2 - y1) - 0.036 * len * sin(t * PI), len * t)
      const deck = array(23, (i) => [-1, 1].map((s) => p(i / 22, s * wide * 0.5, 0)))
      b.skin(deck, bark, WOOD, true, false)
      for (let s of sides) {
        let x = s * wide * 0.5
        tube(
          deck.map((r) => r[s < 0 ? 0 : 1]),
          0.18,
          beam,
          WOOD,
        )
        tube(
          deck.map((r, j) => p(j / 22, x, 1.109)),
          0.083,
          enamel,
        )
        for (let j = 0; j <= 22; j++) tube([p(j / 22, x, 0), p(j / 22, x, 1.13)], 0.071, beam, WOOD, 4)
      }
    })
  }
  function standard(x, y, z, width, height, c, crest = true) {
    b.place(x, y, z, 0, () => {
      let point = (t, u) =>
        V(
          width * (u - 0.5) + 0.028 * height * t * sin(PI * t),
          -height * t + 0.22 * t ** 4 * abs(2 * u - 1),
          0.072 * width * sin(12 * u + 2.118 * t) + 0.202 * t,
        )
      const rows = array(7, (j) => array(9, (i) => point(j / 6, i / 8)))
      b.skin(rows, c, 25, true, false)
      for (let q of [0, 8])
        tube(
          rows.map((row) => row[q]),
          0.039,
          brass,
          25,
          4,
        )
      tube([V(-width * 0.636, 0, 0), V(width * 0.636, 0, 0)], 0.084, beam, WOOD)
      if (crest) b.place(0.03, -height * 0.372, width * 0.12, 0, () => badge(width * 0.343))
    })
  }
  function turbine(r, count) {
    b.place(0, 0, -0.311, [PI / 2, 0, 0], () => disk(0, 0, 0, r, 0.157, shade, METAL, 25))
    b.ring(0, 0, 0, r, r, r * 0.084, enamel, METAL, 32, 6)
    b.ring(0, 0, 0.054, r * 0.938, r * 0.938, r * 0.037, brass, METAL, 32, 5)
    for (let j = 0; j < count; j++) {
      b.place(0, 0, 0, [0, 0, (j * TAU) / count], () => {
        b.face(
          V(0, r * 0.134, 0),
          V(0, r * 0.926, -0.119),
          V(r * 0.33, r * 0.822, 0.106),
          V(r * 0.073, r * 0.136, 0.118),
          tint(beam, 1.56),
          METAL,
        )
      })
    }
    b.ball(0, 0, 0.042, r * 0.233, r * 0.233, r * 0.122, brass, METAL, 10)
  }
  function spire(x, z, r, h, detail) {
    const c = tint(pick([beam, roof, plaster, enamel]), rand(0.813, 1.186))
    b.place(x, 0, z, 0, () => {
      const n = detail ? 16 : 9
      b.lathe(
        0,
        0,
        0,
        [
          [0, r],
          [h * 0.561, r],
          [h * 0.616, r * 0.743],
          [h * 0.883, r * 0.743],
          [h * 0.9, r * 0.411],
          [h, r * 0.411],
        ],
        c,
        METAL,
        n,
        (p, a, j) => {
          if (j > 2) p.x += r * 0.116
        },
        false,
      )
      for (let j = 0; j < 4; j++) {
        const f = [0.228, 0.483, 0.646, 0.876][j],
          w = (j < 2 ? 1.091 : 0.831) * r
        disk(0, f * h - 0.317, 0, w, 0.581, beam, METAL, n)
        disk(0, f * h - 0.591, 0, w * 0.991, 0.252, rand() < 0.486 ? signal : enamel, LIGHT, n)
      }
      if (detail)
        chord(r, 9, 0, (j) => {
          const h0 = h * rand(0.349, 0.76)
          riser(0, 0.29, 0.923, h0, max(0.233, r * 0.076), j % 3 ? tint(roof, 1.25) : signal)
          if (j % 2 === 0) chimney(0, h * 0.571, -0.97, 0.337, h * rand(0.161, 0.539))
        })
      tube([V(0, h - 0.1, 0), V(0, h + h * 0.169, 0)], [0.369, 0.083], beam)
      b.ball(0, h + h * 0.169, 0, 0.259, 0.259, 0.259, 0xff2d16, LIGHT, 6)
    })
    solid(x, z, r, r, h, true, h * 0.32)
  }
  function skiff(x, z, sail) {
    b.place(x, 0.048, z, 0, () => {
      const curve = (u, v) => V(v * (1 - u * u), 0.58 * u ** 4, 2.831 * u)
      const rows = [
        [0.02, 0.37],
        [0.16, 0.692],
        [0.511, 1.014],
        [0.593, 1.03],
      ].map(([h, w]) =>
        array(19, (i) => {
          let t = i / 18,
            u = Math.cos(t * TAU)
          const p = curve(u, w * Math.sin(t * TAU))
          p.y += h
          return p
        }),
      )
      b.skin(rows, (i, j) => (j === 2 ? signal : tint(bark, 0.92 + 0.143 * sin(i))), WOOD, false, false)
      tube(rows.at(-1), 0.072, beam, WOOD)
      for (let i = -5; i <= 5; i++) {
        let u = i / 6
        post(
          0,
          0.27 + 0.58 * u ** 4,
          u * 2.83,
          1.48 * (1 - u * u),
          0.093,
          0.439,
          tint(bark, 1.71 + 0.1 * sin(i)),
        )
      }
      post(0, 0.515, 1.04, 1.462, 0.103, 0.442)
      if (sail) {
        post(0, 2.819, 0, 0.136, 5.189, 0.137, bark)
        b.place(0, 0, 0, 1.281, () => {
          const sail = array(10, (k) =>
            array(7, (i) => {
              const v = k / 9,
                u = i / 3 - 1
              return V(
                u * (1.46 - 0.587 * v),
                1.01 + v * 3.921 + 0.187 * u * cos(v * PI),
                0.416 * sin(v * PI) + 0.251 * (1 - u * u),
              )
            }),
          )
          b.skin(sail, (i, j) => (j % 3 === 0 ? enamel : bone), CLOTH, true, false)
          for (let j = 0; j <= 9; j += 3) tube(sail[j], 0.034, bark, WOOD)
        })
        tube([V(0, 0.977, -2.61), V(0, 5.216, 0), V(0, 0.977, 2.61)], 0.021, beam, CLOTH)
      } else {
        for (let s of sides)
          b.lathe(
            0.318 * s,
            0.258,
            -0.519,
            [
              [0, 0.213],
              [0.51, 0.301],
              [0.61, 0.269],
            ],
            s > 0 ? bone : enamel,
            14,
            9,
          )
        tube([V(-0.513, 0.57, 1.318), V(0.778, 0.619, -1.671)], 0.064, bark, WOOD)
      }
    })
    solid(x, z, 0.703, 2.118, 0.506)
  }
  function nextGeneration() {
    const lab = site.id === 'jugo',
      city = site.id === 'newleaf'
    // Stepped rooftop gardens, rooftop mechanical penthouses and ribbons
    // of individually glazed offices in the more recent districts.
    for (let q of sides) {
      for (let i = 0; i < 8; i++) {
        const x = q * ((i % 5) * 20.651 + 12.758),
          z = -70 - Math.floor(i / 5) * 32.872 + rand(-6.109, 5.123)
        const w = rand(5.742, 9.743)
        const count = Math.floor(rand(7, city ? 22 : 14)),
          h = count * 3.48
        const color = lab ? 0xebf0eb : pick([0xb4c6cf, 0xffcb96, 0x6a8c94, 0xdda68b, 0xbbd8cc])
        box(x, h * 0.5, z, w * 2, h, w * 1.94, color, 0, 0.427)
        box(x, h + 0.167, z, 2 * w + 0.42, 0.493, 2 * w + 0.37, beam, METAL)
        box(x, h + 1.732, z, w * 1.112, 3.349, w * 1.012, enamel, METAL)
        for (let j = 0; j < count; j++) {
          for (let s of sides) {
            b.place(x, 0, z, s * PI * 0.5, () =>
              pane(0, j * 3.48 + 1.72, w + 0.016, w * 1.719, 2.4, 0x36536c),
            )
            b.place(x, 0, z, s < 0 ? PI : 0, () => {
              for (let k = -2; k <= 2; k++)
                pane(
                  k * w * 0.354,
                  j * 3.48 + 1.817,
                  w * 0.97 + 0.027,
                  w * 0.31,
                  2.293,
                  rand() < 0.154 ? 0xf9a659 : 0x314762,
                )
            })
          }
        }
        solid(x, z, w, w, h)
      }
      const x = q * 17.814
      for (let i = 0; i < 3; i++) {
        const z = 8 - i * 20
        b.place(x, 0, z, 0, () => {
          const color = [signal, enamel, 0xf5c541][i]
          post(-q * 2.88, 6.52, -2.712, 0.223, 12.821, 0.223)
          box(-q * 2.828, 11.632, 0, 4.611, 5.812, 0.276, color, LIGHT)
          sign(b, -q * 2.828, 11.611, 0.171, 3.812, 5.411, [15, 24, 21][i])
          for (let l of sides) post(-q * 2.82 + l * 2.369, 11.653, 0, 0.161, 6.011, 0.421)
        })
      }
    }
    if (lab) {
      b.place(0, 30.618, -45, 0, () => {
        b.ball(0, 3.6, 0, 5.6, 5.49, 5.6, 0xe9ddd4, METAL, 16)
        for (let y of [2.713, 3.596, 4.461]) disk(0, y, 0, 5.617, 0.323, enamel, LIGHT, 20)
        disk(0, 8.118, 0, 0.247, 6.811, beam, METAL, 8)
      })
    }
  }
  function relics() {
    for (let s of sides) {
      for (let j = 0; j < 20; j++) {
        const z = -33.271 - 33.128 * Math.floor(j / 5) + rand(-5.3, 6.9)
        const x = s * (23.22 + (j % 5) * 21.613)
        const r = rand(3.82, 8.66),
          h = rand(18, 73)
        const c = tint(plaster, rand(0.728, 1.121))
        b.place(x, 0, z, 0, () => {
          b.lathe(
            0,
            0,
            0,
            [
              [0, r],
              [h * 0.682, r * 0.73],
              [h * 0.785, r * 0.874],
              [h * 0.846, r * 0.869],
              [h * 0.866, r * 0.618],
              [h, r * 0.516],
            ],
            c,
            0,
            9,
            (p, a, j) => {
              if (j === 5) p.y -= 0.162 * h * max(0, sin(3 * a + 0.26 * x))
            },
            false,
          )
          disk(0, h * 0.814, 0, r * 0.901, 0.941, beam, 14, 9)
          chord(r * 0.806, 9, h * 0.497, () => {
            post(0, -h * 0.15, 0, r * 0.194, h * 0.757, r * 0.212, tint(stone, 1.047))
            for (let k = 0; k < 4; k++) pane(0.99, h * (k - 1.6) * 0.079, 0.246, 0.521, 1.84, 0x372b33, 0)
          })
          solid(x, z, r * 0.927, r * 0.927, h, true, 8)
        })
      }
      for (let i = 0; i < 14; i++) {
        let z = -7.556 + 6.248 * i
        if (abs(z - 15) < 6.319) continue
        const x = s * 6.459,
          h = rand(1.718, 7.987)
        b.lathe(
          x,
          0,
          z,
          [
            [0, 0.831],
            [0.832, 0.689],
            [1, 0.592],
            [h, 0.522],
          ],
          stone,
          0,
          7,
          (p, a, j) => {
            if (j === 3) p.y -= 0.527 * abs(sin(a))
          },
          false,
        )
        disk(x, 0.742, z, 0.82, 0.39, enamel, 14, 7)
        solid(x, z, 0.67, 0.67, h, true)
      }
    }
  }
  function forestGate(z) {
    const c = style === 'iron' ? beam : style === 'sound' ? roof : 0xba3d26
    for (let s of sides) {
      const x = s * 5.924
      disk(x, 0, z, 0.512, 7.688, c, WOOD, 12)
      disk(x, 0, z, 0.704, 1.417, stone, 0, 12)
      disk(x, 6.311, z, 0.638, 0.328, brass, METAL, 12)
      solid(x, z, 0.597, 0.597, 7.733, true)
    }
    post(0, 6.268, z, 15.427, 0.413, 0.412, c)
    post(0, 7.496, z, 16.442, 0.751, 0.895, c)
    const ridge = array(17, (i) => V((i - 8) * 1.103, 7.959 + 0.782 * ((i - 8) / 8) ** 4, z))
    tube(ridge, 0.589, beam, WOOD, 4)
    box(0, 6.884, z + 0.473, 1.63, 1.767, 0.225, brass, 14, 0.034)
    box(0, 6.884, z + 0.609, 1.497, 1.633, 0.131, beam, WOOD)
    b.place(0, 6.884, z + 0.704, 0, () => badge(0.681))
    tube(
      array(23, (i) => V(i * 0.52 - 5.72, 6.091 - 0.528 * sin((i * PI) / 22), z)),
      0.076,
      brass,
      WOOD,
    )
    for (let k = -4; k <= 4; k++) {
      const x = k * 1.131,
        y = 5.418 + (0.442 * abs(k)) / 4
      b.face(
        V(x - 0.146, y, z),
        V(x + 0.085, y, z),
        V(x - 0.056, y - 0.592, z + 0.185),
        V(x - 0.288, y - 0.596, z + 0.177),
        bone,
        CLOTH,
      )
    }
  }
  function spa() {
    for (let s of sides) {
      for (let j of [32.812, 51.536]) {
        const x = 6.557 * s
        b.place(x, 0, j, 0, () => {
          b.lathe(
            0,
            0.026,
            0,
            [
              [0, 1.411, 2.819],
              [0.36, 1.509, 2.822],
            ],
            stone,
            0,
            20,
          )
          b.lathe(
            0,
            0.392,
            0,
            [
              [0, 1.411, 2.782],
              [0.072, 1.411, 2.782],
            ],
            0x409fa1,
            WATER,
            20,
          )
          for (let i = 0; i < 21; i++) {
            const a = (i * TAU) / 21
            b.ball(
              1.347 * sin(a),
              0.391,
              2.682 * cos(a),
              rand(0.39, 0.522),
              rand(0.219, 0.372),
              0.466,
              tint(stone, rand(0.82, 1.106)),
              CLIFF,
              6,
            )
          }
          disk(0, 0.046, -2.701, 0.132, 1.821, leaf, WOOD, 8)
          tube([V(0, 1.387, -2.688), V(0, 1.342, -1.827)], 0.076, leaf, WOOD)
          tube([V(0, 1.318, -1.827), V(0, 0.43, -1.694)], 0.055, 0x8bc4bd, WATER)
        })
        solid(x, j, 1.435, 2.646, 0.471)
      }
    }
  }
  function handcart(x, z, yaw) {
    // Wares on the cross streets, in the shade of the main avenue.
    b.place(x, 0, z, yaw, () => {
      post(0, 0.914, 0, 2.624, 0.173, 1.341, bark)
      for (let q of sides) {
        post(1.373, 0.669, q * 0.52, 2.538, 0.126, 0.118, bark)
        post(1.194, 0.47, q * 0.51, 0.147, 0.941, 0.137, beam)
        for (let i = 0; i < 3; i++)
          post(0, 1.058 + i * 0.175, q * 0.64, 2.641, 0.142, 0.077, tint(bark, 1.227 + 0.122 * i))
        for (let i of sides) post(i * 1.271, 1.214, q * 0.607, 0.092, 0.742, 0.106, beam)
        post(q * 1.245, 1.231, 0, 0.118, 0.549, 1.217, bark)
        b.place(-0.31, 0.713, q * 0.803, 0, () => {
          b.ring(0, 0, 0, 0.681, 0.681, 0.078, beam, WOOD, 22, 6)
          b.ring(0, 0, 0, 0.723, 0.723, 0.033, shade, METAL, 22, 5)
          for (let k = 0; k < 8; k++) {
            const t = (k * PI) / 4
            tube([V(), V(0.66 * cos(t), 0.66 * sin(t), 0)], 0.042, bark, WOOD, 5)
          }
          b.ball(0, 0, 0, 0.107, 0.107, 0.136, brass, METAL, 8)
        })
      }
      tube([V(-0.31, 0.713, -0.819), V(-0.31, 0.713, 0.819)], 0.108, beam, WOOD)
      if (tide || dune) {
        for (let k = 0; k < 3; k++) {
          let x = (k - 1) * 0.719
          b.lathe(
            x,
            1,
            0,
            [
              [0, 0.274],
              [0.613, 0.355],
              [0.86, 0.284],
              [0.946, 0.167],
              [1.128, 0.168],
            ],
            k % 2 ? enamel : bone,
            14,
            9,
          )
          disk(x, 1.807, 0, 0.322, 0.104, signal, 14, 9)
          disk(x, 2.105, 0, 0.182, 0.046, beam, WOOD, 9)
        }
      } else if (iron) {
        for (let j = 0; j < 3; j++)
          for (let k = 0; k < 2; k++) {
            let x = (j - 1) * 0.693,
              z = k - 0.5
            box(x, 1.619, z * 0.518, 0.658, 1.191, 0.507, roof, METAL, 0.073)
            box(x, 2.228, z * 0.518, 0.553, 0.116, 0.391, enamel, METAL)
          }
      } else
        for (let i = -4; i <= 4; i++)
          for (let k = -1; k <= 1; k++) {
            b.ball(
              i * 0.246,
              rand(1.43, 1.669),
              k * 0.303,
              0.157,
              0.142,
              0.161,
              tint(i < 0 ? signal : brass, rand(0.861, 1.129)),
              14,
              6,
            )
          }
    })
    solid(x, z, 1.317, 0.825, 1.61)
  }
  // Smaller settlements grew around resources and landmarks, instead of
  // a common ceremonial axis. Distances below are local metres. Keep the
  // path connecting the travellers to the meeting square clear at grade.
  function settlement() {
    const id = site.id,
      mine = (...ids) => ids.includes(id)
    const port = style === 'port' || id === 'degarashi'
    const fields = style === 'tea' || style === 'grass'
    const start = solids.length
    const blocked = []
    let shot = { x: 0, z: 53, yaw: 0, pitch: -0.116 }
    function frame(z, tx, tz, pitch = -0.11, x = 0) {
      shot = { x, z, pitch, yaw: Math.atan2(x - tx, z - tz) }
    }
    const reserve = (x, z, w, d) => blocked.push({ x, z, w, d })
    const clear = (x, z, w, d, gap = 1.531) => {
      if (abs(x) < w + 4.032 && z + d > -16 && z - d < 91) return false
      if (abs(x) < w + 8.187 && abs(z - 15) < d + 8.361) return false
      if (Math.hypot(abs(x) + w, abs(z) + d) > 174) return false
      for (let i = start; i < solids.length; i++) {
        const o = solids[i]
        if (abs(x - o.x) < w + o.w + gap && abs(z - o.z) < d + o.d + gap) return false
      }
      return !blocked.some((o) => abs(x - o.x) < w + o.w && abs(z - o.z) < d + o.d)
    }
    const pool = (x, z, w, d, color = 0x407e87) => {
      b.lathe(
        x,
        0.016,
        z,
        [
          [0, w, d],
          [0.039, w, d],
        ],
        color,
        WATER,
        40,
        (v, a) => v.multiplyScalar(1 + 0.061 * cos(a * 5) + 0.028 * cos(a * 8)),
      )
      reserve(x, z, w, d)
      ;(solids.water ??= []).push({ x, z, w, d })
    }
    function steps(x, z, w, height, n) {
      const dy = height / n
      for (let j = 0; j < n; j++) {
        const y = (n - j) * dy,
          u = z + 0.44 * j
        box(x, y / 2, u, 2 * w, y, 0.455, tint(stone, 1.016 + 0.104 * cos(j * 1.93)))
        box(x, y - 0.04, u, 2 * w + 0.101, 0.091, 0.5, tint(plaster, 0.853))
        solid(x, u, w, 0.221, y)
        if (j % 3 === 0) for (let s of sides) post(x + s * w, y + 0.228, u, 0.19, 1.492, 0.193)
      }
      for (let s of sides)
        tube([V(x + s * w, height + 0.961, z), V(x + s * w, 0.927, z + n * 0.44)], 0.111, beam, WOOD)
    }
    function lampLine(a, bp, n, color = signal, drop = 1.42) {
      const p = (t) =>
        a
          .clone()
          .lerp(bp, t)
          .add(V(0, -drop * sin(t * PI), 0.231 * sin(PI * t)))
      tube(
        array(19, (i) => p(i / 18)),
        0.046,
        beam,
      )
      for (let j = 1; j <= n; j++) {
        const v = p(j / (n + 1))
        lamp(v.x, v.y - 0.831, v.z, j % 3 ? color : 0xffc763)
      }
    }
    function fence(x, z, len, y, dir = 0, c = beam) {
      b.place(x, y, z, dir, () => {
        for (let h of [0.236, 1.108]) post(0, h, 0, len, 0.133, 0.127, c)
        const n = Math.ceil(len / 0.706)
        for (let j = 0; j <= n; j++) {
          const w = j % 4 ? 0.058 : 0.157
          post(len * (j / n - 0.5), 0.624, 0, w, j % 4 ? 1.011 : 1.393, w, c)
        }
      })
    }
    function wheel(x, y, z, r, water = false) {
      for (let s of sides) {
        b.ring(x, y, z + s * 0.441, r, r, 0.147, bark, WOOD, 36, 6)
        b.ring(x, y, z + s * 0.441, r * 0.771, r * 0.771, 0.101, beam, WOOD, 30, 5)
      }
      tube([V(x, y, z - 1.715), V(x, y, z + 1.23)], 0.317, beam, WOOD, 10)
      for (let j = 0; j < 20; j++) {
        b.place(x, y, z, [0, 0, j * PI * 0.1], () => {
          if (j % 2 === 0) post(0, r * 0.5, 0, 0.172, r, 0.277, bark)
          post(0, r, 0, 0.186, 0.623, 1.232, water ? bark : brass)
        })
      }
    }
    // Raised timber pavilions share a masonry plinth and curved, overlapping
    // roofs. The loggia is always open between the columns of the lower hall.
    function palace(x, z, w, d, floors, c = roof, base = 1.15, fine = true) {
      let y = base
      b.place(x, 0, z, 0, () => {
        box(0, y * 0.5, 0, 2 * w + 0.61, y, 2 * d + 0.6, stone, 0, 0.127)
        let a = w,
          r = d
        for (let j = 0; j < floors; j++) {
          const h = j === 0 ? 5.018 : 4.195
          box(0, y + 0.142, 0, 2 * a + 0.921, 0.299, 2 * r + 0.919, beam, WOOD)
          box(0, y + h * 0.51, 0, 2 * a - 1.671, h, 2 * r - 1.326, j % 2 ? plaster : tint(plaster, 0.897))
          for (let q = 0; q < 4; q++) {
            const wide = q % 2 ? r : a,
              front = q % 2 ? a : r
            const n = max(2, Math.round((wide - 0.32) / 1.854))
            b.place(0, 0, 0, (q * PI) / 2, () => {
              for (let i = 0; i <= n; i++) {
                const v = ((2 * i) / n - 1) * (wide - 0.135)
                post(v, y + h * 0.51, front, 0.278, h, 0.273, beam)
                post(v, y + h - 0.412, front, 0.594, 0.329, 1.087, c)
                if (i === n) continue
                const cx = v + (wide - 0.135) / n
                if (!q && !j && abs(cx) < 1.932) continue
                const span = (2 * wide - 0.34) / n - 0.652
                pane(cx, y + h * 0.547, front - 0.629, span, 2.117, glass())
                if (fine && q === 0)
                  for (let k = -2; k <= 2; k++)
                    post(cx + k * span * 0.196, y + h * 0.547, front - 0.598, 0.071, 2.14, 0.11)
                post(cx, y + h * 0.547, front - 0.566, span, 0.112, 0.171)
              }
              post(0, y + 1.19, front - 0.546, 2 * wide, 0.183, 0.148)
              post(0, y + h - 0.144, front, 2 * wide + 0.987, 0.233, 0.279)
            })
          }
          if (!j) {
            doorway(solids, x, z, 0, d + 0.91, style === 'spring' ? 'inn' : 'office', undefined, base)
            b.place(0, y, r - 0.328, 0, () => door(2.447), 1.248)
            if (fine)
              for (let q of sides) {
                lamp(q * 2.612, y + 3.99, r + 0.823, signal)
                standard(q * (a - 0.734), y + h - 0.231, r + 0.497, 1.253, 3.682, enamel, false)
              }
          } else if (fine) fence(0, r + 0.387, 2 * a, y + 0.261)
          const rise = min(a, r) * 0.374 + 0.791
          eaves(a + 1.796, r + 1.782, y + h, rise, c, fine && (j === 0 || j === floors - 1))
          solid(x, z, a, r, y + h + rise, false, rise)
          y += h + rise * (j === floors - 1 ? 1 : 0.481)
          a *= 0.807
          r *= 0.788
        }
      })
      if (base > 0.53) steps(x, z + d + 0.452, min(3.83, w * 0.613), base, Math.ceil(base / 0.269))
      return y
    }
    function bamboo(x, z, count = 11, h = 11) {
      for (let j = 0; j < count; j++) {
        const X = x + rand(-2.51, 2.51),
          Z = z + rand(-1.688, 1.688),
          H = h * rand(0.697, 1.287)
        const drift = rand(-1.142, 1.142)
        const at = (t) => V(X + drift * t * t, H * t, Z + 0.286 * t)
        const c = tint(style === 'spring' ? 0x63833b : leaf, rand(0.718, 1.171))
        tube([at(0), at(0.467), at(1)], [0.148, 0.116, 0.061], c, WOOD, 6)
        for (let i = 1; i <= 8; i++) {
          const a = at(i / 9)
          tube([a, a.clone().add(V(0, 0.047, 0))], 0.162 - 0.009 * i, tint(c, 0.704), WOOD, 5)
          if (i < 4) continue
          const v = V(i % 2 ? -1 : 1, rand(0.1, 0.855), rand(-0.844, 0.841))
          for (let k = 0; k < 8; k++) {
            const p = a.clone().addScaledVector(v, k * 0.167)
            const f = p.clone().add(V(v.x * 0.466, rand(-0.37, 0.344), v.z * 0.524))
            b.tri(
              p,
              f.clone().add(V(0.078, 0.158, 0.146)),
              f.add(V(v.x * 0.312, -0.112, 0)),
              tint(c, 0.806 + 0.311 * sin(k)),
              CLOTH,
            )
          }
        }
      }
      reserve(x, z, 2.5, 2)
    }
    function cascade(x, z, w, h) {
      const n = Math.ceil(w * 0.83)
      for (let j = 0; j < n; j++) {
        const tx = x + (j / (n - 1) - 0.5) * w
        const reach = rand(0.681, 1.263)
        const bands = array(13, (k) =>
          [-1, 1].map((q) => {
            const t = k / 12
            return V(
              tx + q * 0.785 + 0.116 * sin(6 * t + j),
              h * (1 - t * t) + 0.742 * cos(j * 7.713),
              z + 14.276 * t * reach + 0.241 * cos(3 * t + j * 0.57),
            )
          }),
        )
        b.skin(bands, tint(0x87c9dc, rand(0.84, 1.071)), 24, true, false)
        for (let i = 0; i < 2; i++)
          b.ball(
            tx,
            rand(0.479, 1.417),
            z + 14.376 * reach + i,
            1.977,
            rand(1.11, 2.231),
            2.869,
            0xb7e2e4,
            24,
            7,
          )
      }
      reserve(x, z + 7, w * 0.5 + 1, 9)
    }
    function leafCrown(p, r, color, n) {
      for (let i = 0; i < n; i++) {
        const a = i * 2.39996,
          u = rand(-0.771, 1),
          v = Math.sqrt(1 - u * u)
        const axis = V(v * cos(a), u, v * sin(a)),
          center = p.clone().addScaledVector(axis, r * rand(0.18, 0.93))
        center.y = p.y + (center.y - p.y) * 0.511
        const side = V(-sin(a), 0, cos(a)),
          up = axis.clone().cross(side)
        const span = rand(0.268, 0.497) * r
        const pts = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([s, t]) =>
          center
            .clone()
            .addScaledVector(side, s * span)
            .addScaledVector(up, t * span),
        )
        quad(
          b,
          pts,
          axis.add(V(0, 1.396, 0)).normalize(),
          tint(color, rand(0.693, 1.21)),
          LEAF,
          i % 2 ? 0.502 : 0.002,
          0.502,
          0.496,
        )
      }
    }
    function motherTree(x, z) {
      const trunk = 0x65402b
      tube(
        [V(x, -1, z), V(x, 8.5, z), V(x + 1.13, 18, z), V(x - 2, 33, z), V(x, 46, z), V(x + 2, 57, z)],
        [15, 10.43, 8.68, 6.42, 4, 1],
        trunk,
        17,
        22,
      )
      for (let i = 0; i < 27; i++) {
        const a = i * 2.4,
          x1 = cos(a),
          z1 = sin(a)
        const p = (r, h) => V(x + x1 * r, h, z + z1 * r)
        const reach = rand(17.6, 24)
        tube(
          [p(reach, -0.6), p(15.15, 2.136), p(10.211, 6), p(8, 19), p(5.18, 30)],
          [0.623, 1.93, 2.75, 2.149, 1.114],
          tint(trunk, 0.825 + 0.198 * sin(i)),
          17,
          7,
        )
        const y = rand(24, 44),
          end = p(reach * 1.286, y + rand(8, 16))
        tube(
          [p(0, y - 6), p(9, y + 1), p(reach * 0.731, y + 2), end],
          [3.77, 2.396, 1.655, 0.51],
          trunk,
          17,
          9,
        )
        leafCrown(end, rand(9.818, 15.137), leaf, 187)
        leafCrown(p(reach * 0.68, y + 6), 11.318, tint(leaf, 0.892), 109)
        if (i % 2 === 0) {
          const X = end.x,
            Z = end.z
          tube(
            array(14, (j) => V(X + 0.127 * j, end.y - j * 1.304, Z + 0.253 * sin(j))),
            0.098,
            0x597142,
            17,
            4,
          )
        }
      }
      leafCrown(V(x + 3, 56, z), 21.521, tint(leaf, 1.056), 404)
      solid(x, z, 11, 11, 49, true, 27)
      for (let h of [13, 14.4, 15.1]) {
        tube(
          array(35, (j) =>
            V(x + 11 * sin((TAU * j) / 34), h + 0.468 * cos(j * 1.47), z + 11 * cos((TAU * j) / 34)),
          ),
          0.242,
          brass,
          WOOD,
        )
      }
      for (let j = 0; j < 5; j++) {
        let a = (j * TAU) / 5
        b.place(x + 10.573 * sin(a), 17, z + 10.573 * cos(a), a, () => {
          post(0, 0, 0, 7.596, 0.381, 6.174, bark)
          block(3.401, 2.649, 4.657, plaster, 1)
          fence(0, 3.05, 7.49, 0.182)
        })
      }
    }
    function waterside() {
      if (id === 'taki') {
        frame(54, -4, -44, -0.211)
        pool(-4, -53, 67, 37, 0x3c9f96)
        motherTree(-6, -47)
        for (let q of sides) {
          const x = q * 39
          for (let i = -1; i <= 1; i++) rock(x + 18 * i, -91, 19.5, rand(47.6, 68), stone, true)
          cascade(x, -83, 25, q < 0 ? 47 : 54)
          for (let j = 0; j < 4; j++) pine(q * (21 + 6 * j), 0, -13 + cos(j * 4) * 6, rand(11, 21), true)
          const height = q < 0 ? 22 : 14
          rock(43 * q, -18, 11, height, stone, true)
          b.place(43 * q, height - 0.42, -18, 0, () => pagoda(0, 6.611, 2))
          span(q * 9 - 6, -40, 17, q * 43, -18, height, 3.187)
          house(q * 19, 4, 5.91, 5, 2, (-q * PI) / 2, 1)
          for (let j = 0; j < 6; j++)
            rock(q * rand(8, 18), rand(-17, -8), rand(0.766, 2.474), rand(1.531, 4.651))
        }
        boardwalk(0, -23, 10, 19)
        fence(0, -31, 9.97, 0.077)
        skiff(9, -26, true)
      } else if (id === 'tanigakure') {
        frame(42, 19, -22, -0.184)
        pool(26, -38, 33, 26)
        for (let q of sides)
          for (let i = 0; i < 3; i++) {
            const x = q * (34 + 5 * i) + 12,
              z = 5 - 28 * i,
              h = 24 + i * 8 + q * 3
            rock(x, z, 14, h, stone, true)
            b.place(x, h - 0.087, z, 0, () => block(7.701, 7.417, 7.441, plaster, 1))
          }
        span(-22, 5, 21, 46, 5, 27, 3.91)
        span(-30, -51, 37, 54, -51, 43, 3.17)
        rock(24, -74, 21, 73, stone, true)
        cascade(23, -62, 21, 72)
        for (let j = 0; j < 4; j++) bamboo(5.26 + 7 * j, -8.417, 7, 9)
      } else {
        frame(44, -29, 2, -0.088)
        pool(-43, 6, 36, 52)
        palace(-33, 0, 7, 7, 2, 0x923f21, 1)
        boardwalk(-18, 10, 26, 4)
        for (let i = 0; i < 3; i++) skiff(-17 - i * 7, 17 + 4 * i, i === 0)
        for (let i = 0; i < 20; i++) pine(-84, 0, rand(-48, 60), rand(11, 23))
        for (let i = 0; i < 20; i++) {
          const p = V(rand(-51, -19), rand(12, 21), rand(-24, 6))
          for (let q of sides)
            b.tri(
              p,
              p.clone().add(V(q * 0.68, 0.455, 0.14)),
              p.clone().add(V(q * 1.429, 0.088, 0.068)),
              bone,
              CLOTH,
            )
        }
      }
    }
    function boardwalk(x, z, w, d) {
      const n = Math.ceil(max(w, d) * 2.12)
      for (let i = 0; i < n; i++) {
        const v = (i + 0.5) / n - 0.5
        post(
          x + (w > d ? w * v : 0),
          0.076,
          z + (w > d ? 0 : d * v),
          w > d ? w / n - 0.009 : w,
          0.141,
          d >= w ? d / n - 0.009 : d,
          tint(bark, 1.139 + 0.118 * cos(i * 24)),
        )
      }
      reserve(x, z, w * 0.5, d * 0.5)
    }
    // Broad-beamed trading vessel with a raised stern, bent ribs, tapered
    // spars, reefable sails and a curved bow. The shipyard leaves ribs bare.
    function vessel(x, z, a, k, building = false) {
      b.place(
        x,
        building ? -0.153 : -1.362 * k,
        z,
        a,
        () => {
          const hull = (t, u) => {
            const v = 2 * t - 1
            return V(
              (3.911 + 0.862 * abs(u)) * u * Math.pow(max(0.0001, 1 - v * v), 0.524),
              0.094 + 3.839 * abs(u) ** 1.744 + 2.449 * v ** 4,
              16 * v,
            )
          }
          const planks = array(29, (j) => array(19, (i) => hull(j / 28, i / 9 - 1)))
          if (!building)
            b.skin(
              planks,
              (i, j) => tint(abs(i - 9) === 7 ? signal : bark, 0.857 + 0.311 * cos(i * 3.1)),
              WOOD,
              true,
              false,
            )
          else
            b.skin(
              planks.map((row) => row.slice(5, 14)),
              bark,
              WOOD,
              true,
              false,
            )
          for (let i = 0; i < planks.length; i++) {
            const cross = planks[i]
            if (i % 2 === 0 || building) tube(cross, 0.093, beam, WOOD, 5)
            if (!building || i < 9)
              tube([cross[0], cross.at(-1)], 0.356, tint(bark, i % 2 ? 1.31 : 1.482), WOOD, 4)
          }
          for (const j of [0, 2, 16, 18]) {
            const path = planks.map((row) => row[j])
            tube(path, 0.153, j % 2 === 0 && j % 3 === 0 ? brass : beam, 14)
            if (j === 0 || j === 18) {
              tube(
                path.map((p) => p.clone().add(V(0, 1.08, 0))),
                0.102,
                signal,
                WOOD,
              )
              for (let p of path) tube([p, p.clone().add(V(0, 1.116, 0))], 0.078, bark, WOOD, 4)
            }
          }
          if (building) return
          for (let q of sides) {
            const outer = planks.map((row) => row[q > 0 ? 14 : 4])
            tube(
              outer.map((p) => p.clone().add(V(0.09 * q, 0.192, 0))),
              0.146,
              brass,
              WOOD,
              6,
            )
            tube(
              [V(3.355 * q, 4.938, 7.118), V(6.11 * q, 1.314, 8.733), V(8.714 * q, 1.981, 12.158)],
              0.084,
              bark,
              WOOD,
            )
            disk(8.714 * q, -0.041, 12.158, 0.236, 2.187, beam, WOOD)
          }
          b.place(0, 4.479, -8.038, 0, () => {
            post(0, 1.764, 0, 6.51, 3.535, 5.63, bark)
            eaves(4.024, 3.848, 3.37, 1.921, roof)
            for (let q of sides)
              b.place(q * 3.28, 2.117, 0, (q * PI) / 2, () => windowUnit(0, 0, 0, 3.922, 1.156, true))
          })
          for (let [j, v] of [-7, 3.2, 11].entries()) {
            const h = [16.48, 22.64, 13.61][j],
              w = [4.784, 6.848, 3.749][j]
            b.place(0, 4, v, 0, () => {
              tube([V(0, -2, 0), V(0, h, 0)], [0.278, 0.113], beam, WOOD, 9)
              b.place(0, 0, 0.112, 0.749, () => {
                let p = (t, u) =>
                  V(
                    w * (u * 2 - 1) * (0.998 - 0.315 * t),
                    4.487 + t * (h - 5.751) - u * u * 0.947,
                    1.933 * sin(u * PI) * sin(t * PI) + 0.17 * sin(t * PI * 8),
                  )
                const rows = array(17, (i) => array(11, (k) => p(i / 16, k / 10)))
                b.skin(
                  rows,
                  (i, l) => (l === 2 || l === 14 ? signal : j === 2 ? enamel : bone),
                  CLOTH,
                  true,
                  false,
                )
                for (let i = 0; i <= 16; i += 2) tube(rows[i], 0.069, bark, WOOD, 5)
                for (let u of [0, 1]) {
                  tube(
                    rows.map((row) => row.at(u ? -1 : 0)),
                    0.064,
                    beam,
                    CLOTH,
                  )
                  tube([p(0.872, u), V((u - 0.5) * 7, 0.768, -0.628)], 0.046, bark, CLOTH)
                }
              })
              b.tri(V(0, h - 0.284, 0), V(0, h - 2.116, 0), V(0.733, h - 1.618, 4.731), signal, CLOTH)
            })
          }
          tube([V(0, 6, -14), V(0, 20, -7), V(0, 26, 3.2), V(0, 17, 11), V(0, 6, 16)], 0.069, bark, WOOD)
        },
        k,
      )
      for (let j of [-9, 0, 9])
        solid(x + k * sin(a) * j, z + k * cos(a) * j, 4.602 * k, 4.602 * k, 4.32 * k, true)
    }
    function lighthouse(x, z, h) {
      b.place(x, 0, z, 0, () => {
        const rows = array(16, (j) => [(j * h) / 15, 4.252 - (1.622 * j) / 15])
        b.lathe(0, 0, 0, rows, (i, j) => (Math.floor(j / 3) % 2 ? signal : bone), 0, 24)
        for (let j = 0; j < 4; j++)
          chord(
            4.247 - j * 0.378,
            4,
            3 + j * h * 0.213,
            () => windowUnit(0, 0, 0, 1.121, 2.116, true),
            j * 1.03,
          )
        disk(0, h - 0.391, 0, 4.178, 0.55, beam, METAL, 25)
        disk(0, h, 0, 2.872, 3.922, 0xffac41, LIGHT, 21)
        chord(2.943, 14, h, () => post(0, 2.027, 0, 0.153, 4.213, 0.154))
        crown(h + 3.921, 3.842, 2.391, roof, true)
        doorAt(4.233)
      })
      solid(x, z, 4.199, 4.199, h + 6.11, true, 5)
    }
    function doorAt(z) {
      frontDoor(z + 0.89)
      b.place(0, 0, z, 0, () => door(2.239))
    }
    function davit(x, z, r) {
      b.place(x, 0, z, r, () => {
        disk(0, 0, 0, 0.888, 1.532, stone, 0)
        post(0, 5.542, 0, 0.632, 11.319, 0.619)
        for (let s of sides) tube([V(-2.914, 5, s * 0.417), V(10, 11.718, s * 0.071)], 0.216, bark, WOOD, 5)
        tube([V(0, 11.12, 0), V(-2.437, 4.822, 0), V(0, 1, 0), V(5, 9.085, 0)], 0.137, beam, WOOD)
        tube([V(0, 11.12, 0), V(10, 11.753, 0), V(10, 4.431, 0)], 0.073, beam, METAL)
        wheel(0, 2.612, 0.581, 1.24)
        for (let s of sides) tube([V(10, 4.578, 0), V(10 + s * 0.824, 3.264, 0)], 0.043, beam)
        post(10, 2.512, 0, 1.881, 1.651, 1.897, tint(bark, 1.34))
        for (let i of sides) post(10 + 0.707 * i, 2.53, 0, 0.124, 1.736, 1.948, beam)
      })
      solid(x, z, 0.734, 0.734, 11, true)
    }
    function portTrade(s) {
      if (id === 'market') {
        // A covered fish auction platform extends into the basin, with
        // small pennants and the catch being sorted beneath the awning.
        boardwalk(-29, 21, 26, 10)
        for (let i = 0; i < 4; i++) {
          const x = -19 - i * 6.611,
            color = i % 2 ? 0xd25732 : 0x2b7974
          for (let q of sides)
            for (let k of sides) {
              post(x + q * 2.841, 2.528, 21 + 3.588 * k, 0.174, 4.963, 0.177, bark)
              lamp(x + q * 2.774, 3.911, 24.682, color)
            }
          for (let j = 0; j < 7; j++) {
            const panels = array(13, (k) =>
              sides.map((q) => {
                const u = k / 6 - 1
                return V(
                  x + (j - 3 + 0.5 * q) * 0.941,
                  5.988 - 1.177 * abs(u) + 0.366 * u * u,
                  21 + 4.112 * u,
                )
              }),
            )
            b.skin(panels, j % 2 ? bone : color, CLOTH, true, false)
          }
          post(x, 5.881, 21, 6.476, 0.217, 0.217)
          bundle(x, 22, 0.73, true)
          post(x, 1.121, 24, 5.824, 0.182, 0.931, tint(bark, 1.35))
          for (let j = 0; j < 8; j++) {
            const u = x + j * 0.647 - 2.332
            b.ball(u, 1.391, 24, 0.317, 0.197, 0.438, j % 2 ? 0x9bb7b5 : 0xb0482c, 14, 7)
          }
          if (i) lampLine(V(x - 3.277, 5.872, 24), V(x + 3.277, 5.872, 24), 4, color, 0.909)
        }
        boardwalk(-16, 21, 19, 3.227)
      } else if (id === 'mistport') {
        // Seawalls and narrow guard towers frame a sheltered naval basin.
        for (let j = 0; j < 6; j++) {
          const x = 75 + 6.475 * cos(j),
            z = -46 + 16.471 * j
          b.place(x, 0, z, 0, () => {
            const h = 14.125 + 14 * sin(j * 1.527) ** 2
            rotunda(0, 7.131, h, 0x697577, 1)
            disk(0, h, 0, 7.879, 1.071, 0x3e4649, METAL, 30)
            crown(h + 1, 8.382, 5.217, 0x324952)
            solid(x, z, 7.113, 7.113, h + 6.14, true, 5)
          })
        }
        for (let i = 0; i < 5; i++) {
          const x = 14 + i * 6.117
          disk(x, -0.084, 27, 0.56, 4.083, beam, WOOD)
          if (i > 0) lampLine(V(x - 6.117, 3.812, 27), V(x, 3.812, 27), 2, 0xed9234, 0.526)
          post(x, 1.611, 27, 6.341, 0.224, 0.36, bark)
        }
        for (let i = 0; i < 3; i++) skiff(21 + i * 7, 33, false)
      } else if (id === 'mozuku') {
        for (let j = 0; j < 2; j++) vessel(56 + j * 21, 17 - j * 31, 1.773 + j * 0.66, 0.74 - 0.17 * j)
        for (let j = 0; j < 24; j++) {
          const X = rand(47, 93),
            Z = rand(-31, 0),
            Y = rand(12, 21)
          for (let q of sides)
            b.tri(
              V(X, Y, Z),
              V(X + q * 0.695, Y + 0.422, Z + 0.114),
              V(X + q * 1.31, Y + 0.085, Z - 0.126),
              bone,
              CLOTH,
            )
        }
        boardwalk(43, 27, 53, 4.811)
        davit(46, 27, 0.922)
        for (let x of [19, 28, 37]) bundle(x, 27, 0.571, true)
      } else if (id === 'benisu') {
        // Limewashed arcades on the opposite bank, with a footbridge whose
        // handrails, paving and treads follow the same shallow arch.
        for (let j = 0; j < 6; j++) {
          const x = -64 - 3.721 * j,
            z = 28 - j * 11.412
          b.place(x, 0, z, 1.299, () => {
            const h = 9 + 3.692 * (j % 3)
            block(5.444, 5.241, h, pick([0xe5bd8a, 0xd66e5c, 0xfae4bc, 0xc79962]), 1)
            for (let k = -1; k <= 1; k++) {
              const path = array(17, (i) =>
                V(k * 3.632 + 1.761 * cos((i * PI) / 16), 3.397 + 1.741 * sin((i * PI) / 16), 6.793),
              )
              tube(path, 0.295, bone, 0, 8)
              disk(k * 3.63 - 1.76, 0, 6.797, 0.276, 3.486, bone, 0)
            }
            balcony(10.784, 5.421, 13.665)
            solid(x, z, 5.3, 5.5, h + 2.271)
          })
        }
        for (let i = 0; i < 52; i++) {
          const x = -9 - i * 1.114,
            y = 0.214 + 3.914 * sin((i * PI) / 51)
          box(x, 0.5 * y, 29, 1.138, y, 4.671, stone, 0, 0.074)
          box(x, y, 29, 1.138, 0.231, 4.877, bone)
          solid(x, 29, 0.564, 2.33, y + 0.117)
          for (let q of sides) {
            disk(x, y, 29 + q * 2.21, 0.121, 0.962, bone, 0, 6)
            tube(
              [
                V(x, y + 0.938, 29 + q * 2.21),
                V(x - 1.122, 1.152 + 3.914 * sin(((i + 1) * PI) / 51), 29 + q * 2.21),
              ],
              0.091,
              beam,
            )
          }
        }
        skiff(-34, 37, false)
        skiff(-43, 41, false)
      } else if (id === 'wharf') {
        boardwalk(34, 31, 45, 9.423)
        for (let j = 0; j < 4; j++) bundle(11 + j * 8, 34, 0, true)
        for (let j = 0; j < 5; j++) {
          const x = 10 + j * 3.782
          disk(x, 0, 37, 0.127, 3.711, bark, WOOD, 8)
          if (j)
            for (let i = 0; i < 9; i++) {
              const y = 1 + i * 0.312
              tube([V(x, y, 37), V(x - 1.891, y - 0.472, 37.231), V(x - 3.782, y, 37)], 0.016, beam, WOOD, 4)
              const c = x - (i + 0.5) * 0.417
              tube([V(c, 0.712, 37.15), V(c, 3.31, 37.22)], 0.022, bone, WOOD, 4)
            }
        }
      } else if (id === 'moonport') {
        for (let i = -1; i <= 1; i++)
          for (let j of sides) {
            const x = 27 + i * 16 + 6 * j
            const h = i ? 12 : 19
            b.lathe(
              x,
              0,
              -37,
              [
                [0, 1.073],
                [0.832, 0.894],
                [1.831, 0.692],
                [h, 0.566],
                [h + 0.783, 1.074],
                [h + 1.217, 0.834],
              ],
              brass,
              METAL,
              12,
            )
            for (let y of [2, h - 2]) disk(x, y, -37, 0.818, 0.231, 0x246676, 14)
          }
        for (let i = 0; i < 8; i++) {
          const x = 13 + 29 * (i % 2),
            z = -26 + 6.412 * Math.floor(i / 2)
          stoneLight(x, z, 0.87)
        }
      } else if (id === 'craft') {
        boardwalk(-21, 22, 17, 7.921)
        boardwalk(-19, 12, 4, 25)
        boardwalk(-15, -12, 6, 32)
        boardwalk(-21, 4, 21, 3.917)
      } else if (id === 'degarashi') {
        for (let i = 0; i < 3; i++) {
          boardwalk(-24 - i * 8, 30, 4, 24)
          bundle(-24 - i * 8, 34, -0.844)
        }
        terraces(41, 11, 0, 6)
      } else if (id === 'cloudport') {
        rock(21, -47, 11, 32, stone, true)
        b.place(21, 32, -47, 0, () => pagoda(0, 8.42, 3))
        span(21, -47, 32, 64, -38, 37)
      } else if (id === 'nami') {
        spooling(-8, 24)
      }
    }
    function spooling(x, z) {
      b.place(x, 0, z, -0.661, () => {
        for (let j of sides)
          tube([V(-2.41, 1.229, j * 0.588), V(-2.41, 1.229, j * 0.751)], 1.221, bark, WOOD, 14)
        for (let i = 0; i < 9; i++)
          b.ring(-2.41, 1.229, -0.536 + 0.134 * i, 0.849, 0.849, 0.084, 0xd49d54, WOOD, 16, 5)
        for (let j of sides) post(-2.41, 0.671, j * 0.822, 0.239, 1.456, 0.229)
        post(-2.41, 0.15, 0, 1.327, 0.361, 2.164)
      })
      bundle(x, z + 0.681, -0.661, true)
    }
    function harbor() {
      const s = mine('market', 'craft', 'nami', 'benisu', 'degarashi') ? -1 : 1
      const light = id === 'cloudport'
      const [z, tx, tz, pitch] = {
        market: [46, -31, -2, -0.12],
        nami: [35, -43, -21, -0.12],
        cloudport: [46, 32, -21, -0.196],
        mistport: [64, 24, 7, -0.175],
        craft: [33, -27, -3, -0.081],
        wharf: [54, 31, 16, -0.062],
        moonport: [38, 29, -43, -0.151],
        benisu: [59, -17, -12, -0.123],
        degarashi: [48, -26, 4, -0.067],
        mozuku: [44, 28, -14, -0.098],
      }[id] || [44, 32, -12, -0.117]
      frame(z, tx, tz, pitch)
      const ocean = tint(id === 'mistport' ? 0x3e7994 : 0x398896, rand(0.837, 1.142))
      const rim = array(57, (j) => {
        let a = (TAU * j) / 56
        return V(
          s * (53 + 45.392 * cos(a) + 2.122 * sin(2 * a)),
          0.031,
          -8 + 66.811 * sin(a) + 4.211 * sin(3 * a),
        )
      })
      for (let j = 1; j < rim.length; j++) b.tri(V(s * 51, 0.031, -8), rim[j - 1], rim[j], ocean, WATER)
      reserve(s * 53, -8, 46, 71)
      ;(solids.water ??= []).push({ x: s * 53, z: -8, w: 46, d: 71 })
      for (let q of [0, 1]) {
        const v = q ? -0.166 : 0.52
        const quay = array(26, (j) => {
          const a = PI * (0.701 + (j * 0.591) / 25)
          const u = V(
            s * (53 + 45.392 * cos(a) + 2.122 * sin(2 * a) + v),
            0.139,
            -8 + 66.811 * sin(a) + 4.211 * sin(3 * a),
          )
          if (!q) {
            disk(u.x, -0.14, u.z, 0.207, 1.233, bark, WOOD, 8)
            disk(u.x, 0.832, u.z, 0.227, 0.157, signal, METAL, 8)
          }
          return u
        })
        tube(quay, 0.203, q ? beam : bark, WOOD)
        if (!q)
          for (let j = 0; j < 25; j++)
            if (j % 4 !== 2) {
              const p = quay[j],
                t = quay[j + 1]
              tube(
                [
                  p.clone().add(V(0, 0.637, 0)),
                  p
                    .clone()
                    .lerp(t, 0.5)
                    .add(V(0, 0.137, 0)),
                  t.clone().add(V(0, 0.637, 0)),
                ],
                0.041,
                brass,
                WOOD,
              )
            }
      }
      for (let z of [-29, 0, 29]) boardwalk(16 * s, z, 20.452, 3.821)
      if (id === 'nami') {
        for (let j = -4; j <= 4; j++) {
          const x = j * 22.684
          box(x, 7.623, -45, 3.61, 15.38, 4.72, stone, 0, 0.391)
          solid(x, -45, 1.798, 2.36, 16.612)
          for (let q of sides)
            tube([V(x, 8.48, -45), V(x + q * 7.373, 15.881, -45)], [1.529, 0.878], stone, 0, 7)
          fence(x, -41.728, 22.704, 16.417)
          for (let q of sides) post(x + q * 9, 19.173, -41.88, 0.124, 5.564, 0.124)
        }
        box(0, 15.957, -45, 204.061, 1.14, 6.833, tint(stone, 1.132))
        for (let x of [-35, 35]) {
          for (let q of sides) box(x, 21.5, -45 + q * 4.211, 1.617, 43.21, 1.814, plaster, 0, 0.21)
          box(x, 39.85, -45, 1.712, 1.38, 10.117, beam, 0, 0.147)
          for (let j = -5; j <= 5; j++)
            for (let q of sides)
              tube([V(x, 39.61, -45 + q * 3.82), V(x + j * 5.715, 16.117, -45 + q * 3.16)], 0.156, beam)
        }
        skiff(-29, 10, true)
        skiff(-34, 3, false)
      } else if (id === 'moonport') {
        pool(-29, -22, 17, 12)
        for (let j of [-1, 0, 1]) {
          const x = 27 + j * 16,
            h = j ? 13 : 24
          b.place(x, 0, -46, 0, () => {
            rotunda(0, 10, h, bone, 1)
            disk(0, h, 0, 10.643, 1, 0xb68738, METAL, 20)
            b.lathe(
              0,
              h + 0.5,
              0,
              [
                [0, 10.71],
                [2, 11.113],
                [6, 9.91],
                [11, 4.246],
                [15, 0.211],
              ],
              brass,
              METAL,
              32,
            )
            doorAt(10)
            if (!j)
              tube(
                array(18, (i) =>
                  V(4.3 * cos(1 + (4.723 * i) / 17), h + 19 + 4.3 * sin(1 + (4.723 * i) / 17), 0),
                ),
                array(18, (i) => 0.168 + sin((i * PI) / 17)),
                brass,
                GOLD,
                9,
              )
          })
          solid(x, -46, 10, 10, h + 12, true, 8)
        }
        boardwalk(26, -22, 18, 42)
        for (let j = 0; j < 4; j++) pine(-13, 0, -3 + j * 9, 12, true)
      } else if (id === 'craft') {
        vessel(-29, -12, 1.18, 1.267, true)
        davit(-13, -22, PI)
        davit(-18, 1, PI)
        for (let k = 0; k < 6; k++)
          for (let j = 0; j < 4; j++)
            tube(
              [V(-27, 0.6 + j * 0.61, 21 + k * 0.69), V(-15, 0.6 + j * 0.61, 21 + k * 0.69)],
              0.312,
              bark,
              WOOD,
              8,
            )
      } else if (id === 'wharf' || id === 'degarashi') {
        for (let i = 0; i < 9; i++) skiff(s * (15 + 4.82 * i), rand(7, 22), id === 'degarashi' || i % 3 === 0)
        for (let j = 0; j < 4; j++) {
          let x = (19 + j * 8.871) * s
          b.place(x, 0, -24, 0, () => {
            block(4.236, 6.463, 7.512, wall(), 1)
            doorAt(6.62)
          })
          solid(x, -24, 4.24, 6.45, 10)
        }
        if (id === 'degarashi') forestGate(27)
        else for (let j = 0; j < 3; j++) davit(18 + j * 6, 31, PI * 0.538)
      } else {
        const size = id === 'mistport' ? 1.461 : light ? 1.182 : 1
        vessel(s * 31, -13, s * 0.72, size)
        if (id !== 'mozuku') davit(s * 16, 1, s < 0 ? PI : 0)
        lighthouse(s * 64, -38, light ? 42 : 25)
        for (let j = 0; j < 3; j++) skiff(s * (21 + j * 6), 21 + rand(-4, 3), j === 1)
        if (light)
          for (let j = 0; j < 6; j++) {
            const x = j * 17 - 11,
              h = rand(41, 81)
            rock(x, -92, 12, h, stone, true)
            b.place(x, h, -92, 0, () => pagoda(0, 6.848, 2))
          }
      }
      for (let j = 0; j < 6; j++) {
        const x = -s * rand(14.983, 23.116),
          z = 69 - j * 16.36
        if (mine('moonport') && j >= 3) continue
        if (id === 'benisu') {
          let c = pick([0xe6a66f, 0xe58773, 0xf5dfaa, 0xd66f49])
          b.place(x, 0, z, (s * PI) / 2, () => block(7.11, 5.21, 11.464, c, 1))
          solid(x, z, 5.21, 7.11, 13.42)
        } else house(x, z, 6.119, 5.989, 2 + (j % 2), (s * PI) / 2, j === 1 || j === 3 ? 2 : 1)
      }
      handcart(-s * 6.324, 24, 0.431)
      portTrade(s)
    }
    // Round storehouses with ventilated eaves. Long split rafters and thick,
    // loosely tied straw skirts take the place of tiles in the growing areas.
    function hut(x, z, r, h, detail = false, c = wall()) {
      const straw = fields || style === 'forest' || style === 'sound'
      b.place(x, 0, z, Math.atan2(-x, 15 - z), () => {
        const plan = lot(b, r, r, h)
        const glaze = localTile(roof, plan + 16 * Math.floor(h / 3.7), style)
        roundStoreys(b, r, h, detail ? 16 : 12, c, glaze, dye, plan, style, detail)
        if (straw) {
          const n = detail ? 22 : 14,
            thatch = tint(pick([leaf, 0xc99a51, 0xb18a54]), rand(0.85, 1.108))
          disk(0, 0, 0, r, h, c, 0, n)
          chord(r, n, 0, (j) => {
            if (j) post(0, h * 0.5, 0, 0.191, h, 0.193)
            if (j > 0 && j < n - 1 && j % 2)
              for (let y = 2; y < h - 0.89; y += 3.721) {
                if (detail) windowUnit(0.633, y, 0, 1.122, 1.623, true)
                else pane(0.667, y, 0.034, 1.078, 1.524)
              }
          })
          disk(0, 0.27, 0, r + 0.157, 0.372, stone, 0, n)
          if (!lanternRoof(b, r + 1.17, h, r * 0.958, thatch, dye, plan, style, detail, true)) {
            b.lathe(
              0,
              h - 0.575,
              0,
              [
                [0, r + 0.74],
                [0.584, r + 1.275],
                [1, r + 1.146],
                [2, r * 0.753],
                [r * 0.961 + 1, r * 0.14],
              ],
              (i, j) => tint(thatch, 0.962 + 0.064 * cos(i * 7.31) - 0.091 * (j === 0)),
              THATCH,
              n * 2,
              (p, a, j) => {
                if (j <= 2) p.y += 0.13 * cos(a * 6)
              },
            )
            chord(r + 0.962, n, 0, () =>
              tube([V(0, h + 0.421, 0), V(0, h + r * 0.993, -r * 0.916)], 0.089, beam, WOOD, 4),
            )
            disk(0, h + r * 0.827, 0, r * 0.18, 1.331, bark, WOOD)
          }
          if (detail) doorAt(r)
          else {
            frontDoor(r + 0.61, 'home')
            pane(0, 1.563, r + 0.074, 1.874, 3.124, beam, WOOD)
          }
        } else {
          rotunda(0, r, h, c, detail ? 1 : 0)
          const lift = r * (hard ? 0.313 : 0.626)
          // Iron sentry huts and tall watchtowers have a continuous cone.
          // Two-storey guildhalls have room for a lantern stage.
          if (
            (style === 'iron' && (h < 4 || h > 10)) ||
            !lanternRoof(b, r + 0.791, h, lift, glaze, dye, plan, style, detail)
          )
            crown(h, r + 0.791, lift, glaze, detail)
          doorAt(r)
        }
      })
      solid(x, z, r, r, h + r * (straw ? 0.953 : 0.512), true, r * 0.55)
    }
    function bazaar(x, z, n, angle, r = 14) {
      for (let j = 0; j < n; j++) {
        const a = angle + ((j - (n - 1) * 0.5) * 8.82) / r,
          X = x - r * sin(a),
          Z = z - r * cos(a)
        if ((abs(X) < 8.88 && Z > -18) || (abs(X) < 13 && abs(Z - 15) < 14)) continue
        b.place(X, 0, Z, a, () => {
          post(0, 1.891, 0, 6.628, 3.777, 3.539)
          eaves(4.09, 2.77, 3.628, 1.992, j % 2 ? enamel : roof)
          b.place(0, 0, 1.84, 0, () => market(4.77))
          if (j % 2 === 0) lamp(3.091, 3.306, 2.782, signal)
        })
        solid(X, Z, 3.163, 3.163, 5.651, true, 1.571)
      }
    }
    function bowl(x, z, noodle) {
      b.place(x, 5.27, z, 0, () => {
        b.lathe(
          0,
          0,
          0,
          [
            [0, 2.181],
            [0.526, 2.337],
            [1.592, 4.087],
            [3.4, 4.673],
            [3.79, 4.793],
            [4.093, 4.823],
          ],
          (i, j) => (j === 1 || j === 3 ? signal : bone),
          14,
          32,
        )
        disk(0, 4.038, 0, 4.59, 0.189, noodle ? 0xb15b21 : 0x99551f, 14, 28)
        chord(4.486, 25, 2.691, () => b.ring(0, 0, 0.162, 0.338, 0.336, 0.093, enamel, 14, 10))
        for (let i = 0; i < 15; i++)
          b.ball(rand(-2, 2), 4.233, rand(-2, 2), 0.481, 0.621, 0.526, pick([leaf, brass, bone]), 14, 8)
        if (noodle) {
          for (let s of sides)
            tube([V(-2.218, 6 + s * 0.611, 0), V(7.107, 11.38 + s * 0.349, 0)], 0.192, bark, WOOD)
          for (let i = 0; i < 13; i++)
            tube(
              array(13, (j) =>
                V(
                  -1.966 + i * 0.213 + 0.087 * cos(j * 2.812 + i),
                  4.169 + (j * (2.477 + i * 0.096)) / 12,
                  0.23 * cos(i),
                ),
              ),
              0.114,
              brass,
              14,
              5,
            )
        } else {
          tube([V(1, 4, 0), V(6, 10, 0)], 0.224, brass)
          b.ball(6.42, 10.21, 0, 1.352, 1.849, 0.396, bone, 14, 14)
        }
      })
    }
    function terraces(x, z, a, h) {
      const shape = (j, k, t) => {
        const u = (t - 0.5) * 47,
          v = cos(t * 6.211) * 1.61 + cos(t * 3.124) * 2.385
        return V(u, 0.701 * j, -4.01 * j + v + k)
      }
      b.place(x, 0, z, a, () => {
        for (let j = 0; j < h; j++) {
          const crest = array(29, (k) => shape(j, -0.171, k / 28))
          b.skin(
            crest.map((v) => [
              V(v.x, -0.14, v.z),
              v.clone().add(V(0, 0.33, 0)),
              v.clone().add(V(0, 0.318, -4.031)),
            ]),
            stone,
            0,
            true,
            false,
          )
          for (let i = 0; i < 3; i++)
            tube(
              crest.map((v) => v.clone().add(V(0, 0.799, -0.264 - i * 1.316))),
              0.673,
              tint(leaf, 0.921 + 0.171 * cos(i + j * 7.4)),
              CLOTH,
              7,
            )
          for (let i = 0; i < 29; i++) {
            const p = crest[i].clone().add(V(0, 1.138, -0.191))
            for (let k = 0; k < 4; k++) {
              const W = V(0.854, 0, 0),
                H = V(0, 0.676, 0),
                f = p.clone().add(V(0.39 * cos(k * 2.581), 0.192 * sin(k * 2.581), 0.377 * cos(k)))
              const pts = [
                [-1, -1],
                [1, -1],
                [1, 1],
                [-1, 1],
              ].map(([u, t]) => f.clone().addScaledVector(W, u).addScaledVector(H, t))
              quad(b, pts, V(0, 0.851, 0.485), tint(leaf, 0.83 + 0.196 * cos(i)), LEAF, 0.002, 0.502, 0.496)
            }
          }
          for (let k = 0; k < 8; k++) {
            const p = shape(j, -2.059, (k + 0.5) / 8)
            solid(x + cos(a) * p.x + sin(a) * p.z, z + cos(a) * p.z - sin(a) * p.x, 2.848, 1.996, p.y + 1.064)
          }
        }
      })
    }
    function growers() {
      const tea = id === 'teagate',
        ank = id === 'anko',
        kusa = id === 'kusa',
        honey = id === 'honey'
      if (kusa) {
        frame(41, 7, -24, -0.202)
        for (let s of sides) {
          const x = s * 13
          hut(x, -16, 7.113, 12.673, true)
          bamboo(s * 9, 2, 12, 16)
          bamboo(s * 11, 25, 8, 11)
          for (let k = 0; k < 5; k++) bamboo(s * rand(22, 51), rand(-6, 41), 7, rand(14, 32))
          palace(s * 24, -49, 12, 8, s < 0 ? 2 : 4, leaf)
        }
        b.place(0, 10.382, -16, 0, () => {
          block(10, 4.651, 6.918, plaster, 1)
          eaves(12.668, 6, 9, 7.13, 0x457428, true)
          b.place(0, 3.752, 5.846, 0, () => {
            disk(0, -4, 0, 0.571, 1.841, beam, WOOD)
            b.place(0, 0, 0.214, [PI / 2, 0, 0], () => disk(0, -0.735, 0, 3.173, 0.735, bone, 0, 29))
            b.ring(0, 0, 0.192, 3.09, 3.09, 0.252, beam, WOOD, 29)
            tube([V(-2.01, -1.362, 0.425), V(2.01, -1.362, 0.425)], 0.151, beam, WOOD)
            for (let j = -1; j <= 1; j++) {
              tube(
                [V(j * 0.921, -1.073, 0.421), V(j * 0.613, -0.237, 0.421), V(j * 1.36, 1.162, 0.421)],
                0.213,
                leaf,
                WOOD,
              )
            }
          })
        })
        lampLine(V(-6, 10, -11), V(6, 10, -11), 9)
        terraces(54, 0, -0.183, 7)
      } else if (id === 'noodles') {
        frame(36, -14, -13, -0.119)
        bazaar(-17, 10, 7, 0.241, 25)
        house(-17, -11, 6.144, 5.984, 1, 0, 2)
        bowl(-17, -7, true)
        handcart(8, 24, 0.6)
        for (let j = 0; j < 4; j++) hut(15 + j * 11, -17 + j * 1.9, 5.088, 7.24, j === 0)
        terraces(29, -35, 0.057, 7)
      } else {
        const s = ank || honey ? 1 : -1
        frame(
          honey ? 41 : tea ? 52 : ank ? 32 : 47,
          s * (tea ? 18 : 24),
          tea ? -6 : -23,
          tea ? -0.091 : -0.131,
        )
        terraces(s * (tea ? 38 : 33), tea ? 21 : 8, s * 0.192, tea ? 11 : 6)
        terraces(s * -36, 2, -s * 0.152, 6)
        if (tea || ank) {
          for (let j = 0; j < 4; j++) {
            const x = s * (12 + j * 12),
              z = tea ? -39 : -28 - j * 7
            hut(x, z, rand(4.83, 6.124), j * 2 + 5, true)
            bamboo(x + 4, z + 7, 7, 9)
          }
          if (tea) forestGate(28)
          else
            for (let j = 0; j < 3; j++) {
              const x = -13 - j * 16
              b.place(x, 7, -28, 0, () => turbine(6.693, 4))
              disk(x, 0, -28, 0.594, 7, beam, WOOD)
              solid(x, -28, 0.61, 0.61, 7, true)
            }
        } else if (honey) {
          hut(24, -28, 10, 9.24, true, 0xd58323)
          for (let j = 0; j < 3; j++)
            for (let i = 0; i < 4 - j; i++) {
              const x = 18 + 4.612 * i + j * 2.318,
                y = 5.781 + 4.103 * j
              tube([V(x, y, -21), V(x, y, -17.5)], 2.647, 0xe58721, WOOD, 6)
              tube([V(x, y, -18.551), V(x, y, -17.348)], 2.144, 0x704022, WOOD, 6)
              b.ball(x, y, -17.973, 1.74, 1.896, 1.472, brass, 14, 8)
            }
        } else {
          palace(-22, -29, 13, 9, 3, 0x404550)
          b.place(-22, 12.836, -18.151, 0, () => {
            b.ring(0, 0, 0, 7.344, 7.344, 0.486, brass, METAL)
            b.ring(0, 0, 0, 1.493, 1.493, 0.541, shade, METAL)
            for (let i = 0; i < 4; i++)
              b.place(0, 0, 0, [0, 0, i * PI * 0.5], () => {
                b.tri(V(-1.631, 1, 0.312), V(0.091, 1.351, 0.313), V(-1.452, 6.782, 0.316), 0xa2b4c3, METAL)
                b.tri(V(0.091, 1.351, 0.313), V(2.916, 4.211, 0.327), V(-1.452, 6.782, 0.316), shade, METAL)
              })
          })
        }
        for (let j = 0; j < 4; j++) hut(s * -rand(17, 29), 21 + j * 14, 5.744, rand(4.52, 10), j < 2)
      }
    }
    function soundCourt() {
      if (id === 'oto') {
        frame(35, -5, -26, -0.167)
        // The huge fanged portal is carved into the slope. A second arch
        // inside the first one recedes beneath the low, planted mound.
        const grey = 0x9d938e
        b.ball(-7, -8, -65, 56, 41, 38, tint(leaf, 0.811), CLIFF, 30)
        solid(-7, -65, 44, 32, 31, true, 24)
        for (let i = 0; i < 22; i++) pine(rand(-46, 34), rand(7, 14), rand(-78, -52), rand(14, 27))
        b.place(-7, 0, -26, 0, () => {
          const arch = (r, depth) =>
            array(33, (j) => V(r * cos((j * PI) / 32), r * sin((j * PI) / 32) * 1.247, depth))
          for (let j = 0; j < 5; j++) {
            const path = arch(11.727 - j * 1.082, 1.364 - j * 1.087)
            tube(path, j === 0 ? 2.329 : 1.027, tint(grey, 0.933 - j * 0.171), 0, 11)
            for (let i = 0; i < 32; i++) b.tri(V(0, 1, -7), path[i], path[i + 1], 0x151220, 0)
          }
          b.ball(0, 15.872, -4, 15.626, 7.73, 9.877, grey, 0, 25)
          for (let s of sides) {
            const warp = (t) => V(s * (13.288 + 7.771 * sin(t * 5.451)), t * 20, -8.284 * cos(t * TAU) - 3)
            tube(
              array(39, (i) => warp(i / 38)),
              array(39, (i) => 3.188 - i * 0.034),
              tint(grey, 0.839),
              0,
              13,
            )
            for (let k = 0; k < 18; k++) {
              const p = warp(k / 18),
                q = warp(k / 18 + 0.009)
              tube([p, q], 3.262 - k * 0.071, enamel, 14, 13)
            }
            b.place(s * 7.361, 17.668, 4.292, [0, 0, s * 0.479], () => {
              b.ball(0, 0, 0, 3.637, 1.381, 0.616, shade, 14, 14)
              b.ball(0, 0, 0.387, 3.069, 1.101, 0.471, brass, LIGHT, 14)
              b.ball(0, 0, 0.722, 0.335, 1.076, 0.267, shade, 14, 8)
            })
            tube(
              [V(s * 6.172, 14.211, 3.913), V(s * 5.981, 10.667, 4.762), V(s * 5.208, 6.227, 4.008)],
              [1.612, 1.116, 0.061],
              bone,
              14,
              12,
            )
            tube(
              [V(s * 11.36, 16.871, 1), V(s * 14.113, 20.671, -1), V(s * 16.891, 26.541, -3)],
              [2.144, 1.432, 0.141],
              grey,
              0,
              12,
            )
          }
          b.place(0, 20, 4.311, 0, () => badge(3.252, true))
        })
        solid(-7, -33, 14, 8, 23.1, false, 10)
        for (let s of sides) {
          rock(s * 24 - 7, -27, 9, 15, stone, true)
          bamboo(s * 15, 1, 15, 15)
          terraces(s * 39, 24, -0.031, 5)
        }
      } else if (id === 'blackmarket') {
        frame(53, -7, 8, -0.091)
        for (let q of sides) {
          for (let j = 0; j < 7; j++) {
            const x = q * (11.562 + 6.101 * sin(j * 0.727) ** 2),
              z = 55 - j * 14.122
            house(x, z, 6.261, 5.817, (j % 3) + 2, -q * PI * 0.5, j % 2 === 0 ? 2 : 1)
            if (q > 0) lampLine(V(-x + 3, 7.418, z), V(x - 3, 8.603, z - 2.016), 9, 0xc72d26)
          }
        }
        palace(-9, -47, 11, 8, 4, beam)
      } else {
        frame(36, 9, -19, -0.241)
        for (let j = 0; j < 3; j++)
          for (let s of sides) {
            const z = 4 - j * 33,
              x = s * (26 - j * 3) + j * 3,
              h = 17 + j * 9 + s * 4
            rock(x, z, 12, h, stone, true)
            b.place(x, h - 0.16, z, 0, () => pagoda(0, 7, 2))
            if (s === 1) span(-x + 6 * j, z, h - 8, x, z, h, 3.17)
            bamboo(x - s * 14, z, 8, 14)
          }
        forestGate(1)
      }
    }
    // Rail viaduct. The alignment is described with a single circular arc
    // so that the track, the piers and the bodies follow the same curve.
    function tram(z, k = 1) {
      const road = (u) => V(171 * sin(u / 171), 11.09, z + 171 * k * (1 - cos(u / 171)))
      const path = (x, y) =>
        array(75, (j) => {
          const u = (j - 37) * 3.561
          return road(u).add(V(-x * k * sin(u / 171), y, x * cos(u / 171)))
        })
      for (let q of sides) {
        tube(path(q * 1.391, 0.201), 0.211, beam, METAL, 5)
        tube(path(q * 2.299, 0), 0.434, stone, 0, 6)
        tube(path(q * 0.741, 0.417), 0.116, shade)
      }
      const P = path(-2.187, 0),
        Q = path(2.187, 0)
      b.skin(
        P.map((v, i) => [v, Q[i]]),
        stone,
        0,
        true,
        false,
      )
      for (let i = -6; i <= 6; i++) {
        const d = (i + 0.5) * 18.702,
          v = road(d)
        disk(v.x, 0, v.z, 0.837, 10.421, stone, 0, 13)
        disk(v.x, 0.1, v.z, 0.91, 0.816, signal, METAL, 13)
        solid(v.x, v.z, 0.841, 0.841, 10.29, true)
        b.place(v.x, v.y, v.z, (-d * k) / 171, () => {
          for (let s of sides) tube([V(0, -4, 0), V(s * 3.189, -0.413, 0)], [1.106, 0.958], stone, 0, 8)
          tube([V(0, 0.1, -2.324), V(0, 5.973, -2.324), V(0, 5.973, 0.972)], 0.109, shade)
        })
      }
      tube(path(0, 5.911), 0.063, beam)
      for (let j = -3; j <= 3; j++) {
        const d = 10.933 * j - 8,
          v = road(d)
        b.place(v.x, 11.741, v.z, (-d * k) / 171, () => {
          box(0, 1.732, 0, 10.791, 3.407, 3.233, 0xf5ebce, METAL, 0.421)
          box(0, 0.762, 0, 10.697, 0.433, 3.268, signal, METAL)
          box(0, 2.964, 0, 10.627, 0.264, 3.268, enamel, METAL)
          box(0, 3.612, 0, 5.293, 0.421, 2.623, stone, METAL, 0.13)
          for (let q of sides)
            b.place(0, 0, 0, q < 0 ? PI : 0, () => {
              for (let i = 0; i < 7; i++) {
                const x = i * 1.401 - 4.204
                if (i === 1 || i === 5) box(x, 1.49, 1.622, 1.336, 2.817, 0.034, beam, METAL)
                pane(x, 2.142, 1.642, 1.219, 1.206, 0x1d3b47)
              }
              box(5.413, 2, 0, 0.043, 1.661, 2.85, shade, GLASS)
              box(5.462, 0.852, 1, 0.431, 0.421, 0.643, 0xffcb63, LIGHT)
              for (let x of [-3.621, 3.621]) b.ball(x, -0.25, 1.121, 0.481, 0.481, 0.201, shade, METAL, 8)
            })
        })
      }
    }
    function pod(x, z, r, h, c = plaster, levels = 2) {
      b.place(x, 0, z, 0, () => {
        rotunda(0, 0.713 * r, h, c, 1)
        for (let j = 0; j < levels; j++) {
          const y = h + 6.251 * j,
            f = r * (j % 2 === 0 ? 1 : 0.931)
          b.lathe(
            0,
            y,
            0,
            [
              [-1.761, 0.621 * f],
              [-0.422, 0.967 * f],
              [0.587, f],
              [3.821, f],
              [5.312, 0.844 * f],
              [6.291, 0.711 * f],
            ],
            (i, j) => (j === 2 ? 0x244654 : c),
            METAL,
            36,
          )
          disk(0, y + 0.444, 0, f * 1.01, 0.317, j % 2 ? signal : enamel, METAL, 36)
          disk(0, y + 3.839, 0, f, 0.217, 0x4bdede, LIGHT, 36)
          chord(f, 24, y + 2.123, () => {
            post(0, 0.043, 0, 0.174, 3.252, 0.132, c)
            pane(1.055, 0.052, -0.121, 1.867, 2.74)
          })
        }
        doorAt(0.714 * r)
        disk(0, h + 6.223 * levels, 0, r * 0.31, 0.788, beam, METAL, 16)
        for (let j = 0; j < 4; j++)
          disk(j * 0.847, h + 6.213 * levels, 0, 0.113, 2.621 + j * 2.226, beam, METAL, 6)
      })
      solid(x, z, r * 0.72, r * 0.72, h + 6.223 * levels, true, 2)
    }
    function technology() {
      if (id === 'hanzo') {
        frame(49, 16, 5, -0.294)
        for (let i = 0; i < 4; i++)
          for (let q of sides) {
            const x = q * (17.22 + 5.312 * cos(5.332 * i)),
              z = 38 - i * 26,
              h = rand(31, 77)
            spire(x, z, 8.117, h, true)
            spire(x + q * 17.754, z, 6.434, h * 0.844, false)
            for (let j = 0; j < 3; j++) {
              const Y = 11.721 + j * 2.871
              tube(
                [
                  V(x, Y, z + 2 * j),
                  V(x * 0.58, Y, z + 2 * j),
                  V(x * 0.34, Y + 3.24, z + 2 * j),
                  V(-x * 0.34, Y + 3.24, z + 2 * j),
                  V(-x * 0.58, Y, z + 2 * j),
                  V(-x, Y, z + 2 * j),
                ],
                0.564 + j * 0.161,
                j ? beam : enamel,
                METAL,
                12,
              )
            }
            if (q === 1) span(-x, z - 5, 25, x, z - 5, 25, 4.117)
          }
        for (let i = 0; i < 19; i++) spire(rand(-93, 93), -79 - i * 2.447, rand(6, 11), rand(34, 112), false)
        pool(-42, 14, 32, 63)
        for (let j = 0; j < 2; j++) house(44, 23 - j * 17, 7.608, 8.643, 6, -PI * 0.5, 2)
        return
      }
      if (id === 'leafsciences') {
        frame(38, 23, -12, -0.219)
        pool(37, -16, 27, 43, 0x328c92)
        pod(30, -23, 18, 8, 0xebefe7, 4)
        pod(-21, -47, 13, 16, 0xc0e1e4, 3)
        pod(49, 19, 10, 9, 0xcbddd1, 2)
        for (let i = 0; i < 3; i++) pod(13 + i * 29, -71, 13, rand(13, 28), 0xb2c6c1, 2)
        for (let y of [11.788, 22.435]) {
          tube([V(-21, y, -47), V(30, y, -23)], 2.283, 0x5c8ca1, METAL, 16)
          for (let i = 0; i < 22; i++) {
            const p = (t) => V(30 - 51 * t, y, -23 - 24 * t)
            tube([p(i / 22), p(i / 22 + 0.008)], 2.441, bone, METAL, 15)
          }
        }
        for (let s of sides) {
          b.place(29, 40, -23, [0, s * 0.381, s * 0.668], () => {
            b.ring(0, 0, 0, 13.119, 13.119, 0.773, enamel, METAL)
            b.ball(13.12, 0, 0, 1.657, 1.657, 1.657, signal, LIGHT, 12)
          })
        }
        b.ball(29, 40, -23, 4.701, 4.701, 4.701, 0x8befea, GLASS, 20)
        boardwalk(19, -22, 27, 6)
        bamboo(7, 4, 8)
        return
      }
      nextGeneration()
      if (id === 'jugo') {
        frame(36, -13, -32, -0.194)
        pod(0, -45, 15, 12, 0xe3e8ec, 3)
        for (let j = 0; j < 3; j++) {
          const x = -29 - j * 21,
            z = -11 - j * 13,
            h = 13 + j * 4
          pod(x, z, 9, h, 0xcad3da, 1)
          b.place(x, h + 6, z, [0, 0.611, -0.611], () => {
            b.lathe(
              0,
              2,
              0,
              [
                [0, 0.331],
                [1.273, 6],
                [3.117, 8.478],
                [4.522, 9.171],
                [4.612, 8.918],
                [3.219, 8.159],
                [1.661, 5],
                [0.933, 0.23],
              ],
              0xe9e9d8,
              METAL,
              22,
            )
            disk(0, -5, 0, 0.543, 15, beam, METAL, 8)
            chord(9.3, 10, 6.8, () => tube([V(), V(0, 5.617, -9.288)], 0.117, beam))
            b.ball(0, 12.4, 0, 1, 1, 1, signal, METAL, 8)
          })
        }
      } else {
        frame(49, 5, -16, -0.209)
        tram(7)
        pod(-7, -41, 16.891, 22, 0xc85f33, 2)
        b.place(-7, 29.436, -24.761, 0, () => {
          b.place(0, 0, 0.431, [PI / 2, 0, 0], () => disk(0, -0.999, 0, 5.171, 0.999, 0xeee4cc, 0, 33))
          b.ring(0, 0, 0.41, 5, 5, 0.336, signal, METAL, 33)
          sign(b, 0, 0, 0.443, 7.341, 7.341, 0)
        })
        for (let q of sides)
          for (let j = 0; j < 5; j++) {
            const x = q * (22 + j * 1.946),
              z = 49 - 19.297 * j
            if (j % 2) pod(x, z, 9.067, 10 + 6 * (j + q), j > 1 ? bone : 0x75b4b2, 2)
            else house(x, z, 7.659, 7.806, 4 + j, -q * PI * 0.5, j === 0 ? 2 : 1)
            if (j === 0) continue
            b.place(x - q * 7.867, 7, z + 5.296, -q * 0.853, () => {
              const c = pick([0xdf5029, 0xd78c2d, 0x508592, 0x383949])
              box(0, 0.1, 0, 2.857, 9.383, 0.641, c, LIGHT, 0.113)
              for (let i = 0; i < 3; i++)
                sign(b, 0, 2.82 - 2.821 * i, 0.334, 2.563, 2.542, Math.floor(rand(0, 29)))
              for (let s of sides) post(s * 1.417, 0.1, 0, 0.148, 9.411, 0.722)
            })
          }
        for (let j = 0; j < 5; j++) {
          const x = 12 + j * 23
          pod(x, -141, 11, rand(26, 48), pick([0xffc688, 0x67a8ad, 0xd74e27]), 4)
        }
      }
    }
    function sword(x, y, z, a, h) {
      b.place(x, y, z, [0, 0, a], () => {
        const edge = (q, u) => V(q * 0.053 * h + u * u * 1.988, u * h, 0)
        for (let q of sides) {
          const rows = array(11, (i) => [
            i === 10 ? V(2.324, h, 0) : edge(q, i / 10),
            V(1.911 * (i / 10) ** 2, (i / 10) * h, i === 10 ? 0 : 0.435),
          ])
          b.skin(rows, q < 0 ? 0xcbd6d6 : 0x8fa9be, METAL, true, false)
          tube(
            rows.map((row) => row[0]),
            0.084,
            bone,
            METAL,
          )
        }
        post(0, 0, 0, h * 0.314, 0.532, 1.284, brass)
        disk(0, -h * 0.319, 0, 0.564, h * 0.331, beam, WOOD)
        for (let j = 0; j < 9; j++) disk(0, -h * j * 0.036, 0, 0.587, 0.166, signal, WOOD)
      })
    }
    function fortress() {
      const ice = mine('yuki', 'shimo'),
        smith = id === 'takumi',
        key = id === 'jomae',
        war = id === 'samurai'
      const [x, z, n, depth] = {
        capital: [13, -53, 6, 6],
        samurai: [-7, -50, 5, 8],
        shimo: [22, -26, 3, 4],
        yuki: [-24, -39, 4, 2],
        takumi: [-19, -29, 2, 3],
        kae: [31, -21, 4, 4],
        jomae: [8, -51, 4, 6],
        remedies: [18, -37, 3, 4],
      }[id] || [-3, -36, 3, 6]
      frame(war ? 56 : smith ? 34 : 40, x * 0.936, z + 14, war ? -0.244 : smith ? -0.191 : -0.217)
      const w = id === 'capital' ? 24 : 17,
        d = 12
      const top = palace(x, z, w, d, n, ice ? 0xe8f5f3 : war ? 0x263344 : roof, depth)
      if (id === 'capital') {
        for (let q of sides) {
          palace(x + q * 43, z + 13, 13, 9, 3, 0x98412c, 3)
          palace(x + q * 51, z + 48, 13, 13, 2, 0x405e60, 2)
          pool(x + q * 31, -1, 13, 24)
          for (let j = 0; j < 9; j++) pine(x + q * (23 + j * 3), 0, 24 + sin(j) * 3, rand(7, 13))
          b.place(x + q * 7, top, z, 0, () => {
            tube(
              [V(), V(2 * q, 1, 0), V(3 * q, 3, 0), V(1.9 * q, 5, 0)],
              [1.281, 1.144, 0.831, 0.227],
              brass,
              GOLD,
              11,
            )
          })
        }
        forestGate(1)
      } else if (id === 'kae') {
        pool(37, 6, 29, 25)
        boardwalk(26, 7, 48, 4.611)
        boardwalk(31, 1, 5, 21)
        for (let j = 0; j < 15; j++) {
          bamboo(j < 7 ? -8 - j * 4 : 41 + j * 2, j < 7 ? 34 - j * 8 : rand(-44, 16), 7, rand(13, 24))
        }
        for (let i = 0; i < 6; i++) bamboo(10 + i * 7, 36, 6, 12)
        for (let j = 0; j < 3; j++) palace(-22 - j * 17, -36, 7, 6, 1, 0x774537)
        palace(68, 4, 10, 8, 2, 0x36745a)
      } else if (smith) {
        for (let q of sides) sword(x + q * 5, 7, -13, q * 0.693, 22)
        b.place(x, 4, -12, 0, () => badge(3.43, true))
        disk(x, 0, -12, 4.051, 3.734, stone, 0, 16)
        solid(x, -12, 4, 4, 3.7, true)
        for (let j = 0; j < 4; j++) {
          const X = 19 + j * 9,
            Z = -9 - j * 9
          b.lathe(
            X,
            0,
            Z,
            [
              [0, 6],
              [5, 6.283],
              [9, 4.517],
              [11, 2.916],
              [20 + j * 3, 2],
              [21 + j * 3, 2.661],
            ],
            tint(stone, 0.823),
            0,
            17,
          )
          for (let y of [3, 5, 8, 12, 18])
            disk(X, y, Z, y < 6 ? 6.317 : y < 11 ? 5.227 : 2.966, 0.374, beam, METAL, 18)
          pane(X, 2.111, Z + 6.217, 3.836, 4.619, 0xff8711, LIGHT)
          solid(X, Z, 6, 6, 20 + j * 3, true, 11)
        }
        bazaar(-17, 20, 5, PI * 0.556, 12)
      } else if (key) {
        forestGate(-8)
        for (let q of sides) {
          rock(q * 18, -8, 11, 21, stone, true)
          b.place(q * 18, 21, -8, 0, () => pagoda(0, 7.481, 3))
          tube(
            array(23, (j) => V(q * (18 - j * 0.712), 24 - 13 * (j / 22) ** 0.481, -7)),
            0.312,
            brass,
          )
          sword(q * 9, 4, -6, -q * 0.123, 12)
        }
        b.ring(0, 13.554, -6, 3.618, 3.618, 0.812, brass, METAL)
        b.place(0, 13.554, -5.627, 0, () => badge(2.72, true))
      } else if (war) {
        for (let j = -1; j <= 1; j++) {
          const X = x + 39 * j,
            h = j ? 65 : 89
          rock(X, -81, 22, h, stone, true)
          rock(X, -82, 15, h + 22, stone)
        }
        for (let q of sides) {
          sword(q * 14, 9, 3, -q * 0.217, 23)
          rock(q * 14, 4, 6, 8, stone, true)
          for (let j = 0; j < 4; j++)
            palace(q * (28 + j * 15), -15 - j * 8, 6, 5, (j % 2) + 1, roof, 1, false)
        }
        forestGate(2)
      } else if (ice) {
        if (id === 'yuki') tram(-4, -1)
        for (let j = 0; j < 10; j++) {
          const X = (j - 5) * 19,
            Z = -76 + 18 * cos(j * 1.395)
          rock(X, Z, 15, rand(38, 84), 0x92b5c3)
        }
        for (let j = 0; j < 6; j++) {
          const a = (j * TAU) / 6,
            X = x + 37 * sin(a + 0.5),
            Z = z + 31 * cos(a + 0.5)
          if (id === 'yuki') {
            disk(X, 0, Z, 1.521, 19, beam, METAL)
            b.place(X, 19, Z, [0.251, a + 0.5, 0], () => {
              b.ring(0, 0, 0, 6, 6, 0.391, enamel, METAL)
              tube([V(0, 0, -0.331), V(0, 0, 0.098)], 5.931, 0x688bad, GLASS, 24)
              for (let k = 0; k < 8; k++)
                tube([V(), V(6 * sin((k * PI) / 4), 6 * cos((k * PI) / 4), 0.178)], 0.072, brass, METAL)
            })
            solid(X, Z, 1.5, 1.5, 19, true)
          } else {
            for (let i = 0; i < 5; i++) {
              const px = X + rand(-6, 6),
                pz = Z + rand(-6, 6)
              if (abs(px) > 8 || pz < -17) rock(px, pz, rand(1, 3), rand(4, 17), 0xb6e5f1)
            }
          }
        }
        for (let i = 0; i < 16; i++) fir(pick(sides) * rand(16, 33), 0, rand(17, 78), rand(8, 19))
      } else {
        for (let j = 0; j < 3; j++) {
          const X = 16 + 9 * j
          b.place(X, 0, -8, 0, () => {
            disk(0, 0, 0, 2.941, 4.522, stone, 0)
            b.ball(0, 7, 0, 3.178, 3.693, 3.172, stone, 0, 13)
            for (let q of sides) {
              tube([V(q * 1.542, 8, 0), V(q * 2.263, 12.77, -1)], [1.744, 0.061], stone, 0, 9)
              b.ball(q, 7.622, 2.811, 0.433, 0.273, 0.414, brass, 14, 9)
            }
            b.ball(0, 6, 2.347, 1.984, 1.787, 2.474, stone, 0, 10)
            b.ball(0, 6.754, 4.622, 0.762, 0.661, 0.472, shade, 14, 8)
          })
          solid(X, -8, 3, 3, 10, true)
        }
        terraces(-38, -2, 0, 7)
      }
    }
    function parasol(x, z, r, c) {
      disk(x, 0, z, 0.096, 3.762, bark, WOOD, 8)
      b.lathe(
        x,
        2.788,
        z,
        [
          [0, r],
          [0.246, r * 0.817],
          [0.783, r * 0.346],
          [0.966, 0.111],
        ],
        (i, j) => (i % 4 ? c : bone),
        CLOTH,
        28,
        (p, a, j) => {
          if (!j) p.y += 0.166 * cos(8 * a)
        },
        false,
      )
      for (let j = 0; j < 14; j++) {
        const a = (TAU * j) / 14
        tube([V(x, 3.4, z), V(x + r * sin(a), 2.778, z + r * cos(a))], 0.041, beam, WOOD, 4)
      }
      post(x, 0.451, z, 3.881, 0.194, 0.871)
      for (let q of sides) post(x + q * 1.52, 0.211, z, 0.212, 0.48, 0.723)
      solid(x, z, 1.941, 0.437, 0.547)
    }
    function onsen() {
      const castle = id === 'tanzaku',
        inn = id === 'inn'
      if (castle) {
        frame(54, -6, -37, -0.246)
        palace(-9, -47, 21, 15, 7, 0x354550, 6.707)
        palace(19, -41, 10, 9, 3, roof, 2.118)
        palace(-43, -32, 11, 8, 2, roof, 1.861)
        for (let q of sides)
          for (let i = 0; i < 4; i++) {
            const x = q * (14 + 5 * cos(i * 1.2) ** 2),
              z = 42 - i * 16
            house(x, z, 6.714, 6.079, i % 2 ? 3 : 2, -q * PI * 0.5, i % 3 === 0 ? 2 : 1)
            if (q === 1) lampLine(V(-x + 4, 10, z), V(x - 4, 9, z - 2), 11, 0xdf3629)
            if (i === 2) continue
            parasol(q * 6.831, z - 3, 2.54, i % 2 ? signal : enamel)
          }
      } else {
        const s = inn ? 1 : -1
        frame(inn ? 35 : 49, s * 24, inn ? -14 : 1, inn ? -0.119 : -0.151)
        pool(s * 37, 9, 26.761, 24.851, 0x65b3af)
        for (let j = 0; j < 53; j++) {
          const a = (j * TAU) / 53,
            x = s * (37 + 27 * cos(a)),
            z = 9 + 25 * sin(a)
          rock(x, z, rand(0.791, 2.186), rand(0.729, 1.935))
          if (j % 6 === 0 && abs(x) > 30) pine(x, 0, z, rand(6, 13), true)
        }
        palace(s * 28, -22, inn ? 14 : 21, 10, inn ? 2 : 4, inn ? roof : 0x9b2c1f)
        palace(s * 57, -13, 10, 9, inn ? 1 : 3)
        boardwalk(s * 21, 8, 34, 5.171)
        boardwalk(s * 35, 1, 5, 28)
        bamboo(s * (inn ? 12 : 21), 32, 12, 8)
        if (inn) {
          rock(51, 11, 7, 13, stone, true)
          cascade(51, 13, 9, 12.723)
          wheel(27, 4.14, -10, 4.417, true)
          hut(-16, 15, 6.653, 7.991, true)
          hut(-19, -8, 8.107, 6.401, true)
          handcart(-7, 28, 0.241)
        } else {
          spa()
          for (let j = 0; j < 3; j++) {
            palace(19, 36 - j * 21, 8, 7, j + 1, 0x833b31, 1.61)
            parasol(10, 32 - j * 21, 2.43, j === 2 ? signal : enamel)
          }
          lampLine(V(-26, 12, -11), V(14, 9, 8), 17, 0xd73122)
          b.place(-29, 13, -10, 0, () => {
            for (let j = -1; j <= 1; j++) {
              tube(
                array(23, (k) => V(j * 2.489 + 0.581 * sin(0.287 * k), k * 0.264, 0)),
                0.396,
                bone,
                14,
              )
            }
            tube(
              array(22, (k) => V(6 * cos((k * PI) / 21), -3.817 * sin((k * PI) / 21), 0)),
              0.412,
              bone,
              14,
            )
          })
        }
      }
    }
    function forestTown() {
      const high = id === 'kagura',
        bear = id === 'claw'
      if (id === 'hoshi') {
        frame(43, 17, -36, -0.152)
        const x = 21,
          z = -36
        for (let i = 0; i < 25; i++) {
          const a = (i * TAU) / 25,
            r = rand(16, 20)
          rock(x + r * sin(a), z + r * cos(a), rand(3.721, 6.421), rand(2, 7) + 7 * max(0, -cos(a)), 0x4e4655)
        }
        b.lathe(
          x,
          0,
          z,
          [
            [0, 14],
            [7, 10],
            [9, 9],
          ],
          0x625363,
          CLIFF,
          16,
        )
        solid(x, z, 13, 13, 9, true, 3)
        b.ball(x, 13, z, 6.191, 5.877, 5.883, 0x453252, CLIFF, 12)
        for (let j = 0; j < 24; j++) {
          const a = (TAU * j) / 24,
            r = rand(5, 9),
            u = V(x + 5 * sin(a), 9.911, z + 5 * cos(a))
          tube(
            [u, V(x + r * sin(a), rand(14, 21), z + r * cos(a))],
            [0.937, 0.077],
            pick([0x985ca3, 0xcf85f1, 0x7d659a]),
            j % 3 === 0 ? LIGHT : 14,
            5,
          )
        }
        for (let s of sides) palace(x + s * 31, -40, 9, 7, 3, 0x6a506a)
        forestGate(0)
        return
      }
      if (high) {
        frame(42, -11, -19, -0.227)
        for (let i = 0; i < 7; i++) {
          const x = (i - 3) * 20,
            z = -34 - 12 * cos(i * 2.531),
            h = 47 - i * 5
          rock(x, z, 15.148, h, stone, true)
          b.place(x, h - 0.151, z, 0, () => pagoda(0, 8.122, (i % 3) + 1))
          for (let j = 0; j < 4; j++) pine(x + rand(-9, 9), h - 0.239, z + 6.964, rand(6, 15))
          if (i) span(x - 20, -34 - 12 * cos((i - 1) * 2.531), h + 5, x, z, h)
        }
        palace(22, 4, 8, 6, 2)
        bamboo(-13, 16, 13, 21)
        steps(-11, -17, 4.041, 11.458, 34)
        rock(-11, -24, 8.073, 11.458, stone, true)
        return
      }
      if (id === 'wood') {
        frame(35, 21, -8, -0.138)
        pool(28, -5, 18, 21)
        for (let j = 0; j < 5; j++) rock(16 + j * 9, -37, 10, rand(18, 33), stone, true)
        cascade(23, -28, 13, 16)
        house(38, -12, 7.523, 7.428, 2, 0, 1)
        wheel(27, 6.471, -7, 7, true)
        boardwalk(24, 7, 36, 4.367)
        for (let j = 0; j < 6; j++) {
          const z = 4 + j * 10
          for (let k = 0; k < 6; k++)
            for (let i = 0; i <= k; i++) {
              const p = V(-9, (6 - k) * 0.674 - 0.163, z + 0.762 * (i - k * 0.5))
              tube([p.clone().add(V(-14, 0, 0)), p], 0.371, tint(bark, 1.24 + 0.23 * cos(i * 5)), WOOD, 8)
              tube([p, p.clone().add(V(0.071, 0, 0))], 0.327, 0xd8af6a, WOOD, 8)
            }
          solid(-16, z, 7, 2.19, 3.263)
        }
        davit(-11, -6, PI)
      } else if (mine('curry', 'otafuku')) {
        const curry = id === 'curry'
        frame(curry ? 33 : 43, curry ? 21 : -12, curry ? 1 : -16, curry ? -0.096 : -0.137)
        const s = curry ? 1 : -1
        if (curry) {
          house(23, -1, 7.471, 6.822, 1, 0, 2)
          bowl(23, 1, false)
          for (let j = 0; j < 4; j++) parasol(10 + j * 5.947, 16, 2.297, j % 2 ? signal : enamel)
          bazaar(17, 12, 5, -1.812, 24)
          handcart(8, 28, 0.125)
          for (let j = 0; j < 4; j++) pine(-6 - j * 4.841, 0, 21 - j * 8, rand(12, 21), true)
        } else {
          bazaar(-17, 5, 8, 1.029, 23)
          palace(-9, -29, 15, 10, 4, 0xba452c, 2.813)
          for (let j = 0; j < 5; j++) {
            const x = -19 - j * 3,
              z = 48 - j * 11
            house(x, z, 4.363, 5, (j % 2) + 1, PI * 0.5, 1)
            lampLine(V(x + 3, 7, z), V(14, 8, z - 13), 11, j % 2 ? 0xa63727 : brass)
          }
          for (let j = 0; j < 5; j++) hut(19, 43 - j * 14, 6, 7.342, j < 2)
        }
        bamboo(-s * 10, 33, 8, 8)
      } else {
        frame(bear ? 36 : 51, bear ? -18 : 7, -17, -0.135)
        const pale = 0xefd59a
        for (let q of sides) {
          const x = q * 12 + (bear ? -4 : 3)
          rock(x, -8, 5.523, 7, stone, true)
          for (let j = 0; j < (bear ? 4 : 1); j++) {
            const h = bear ? j * 2 + 9 : 18
            tube(
              [
                V(x + q * j * 1.842, 3, -8),
                V(x + q * (j * 2 + 1.231), h * 0.551, -8),
                V(x + q * (j * 2 + 1), h * 0.794, -8),
                V(x + q * (j * 2 - 4.371), h, -8),
              ],
              [2.637, 1.863, 1.116, 0.061],
              pale,
              14,
              14,
            )
          }
          tube([V(x, 6, -6), V(x, 5, -4), V(0, 4.741, -4)], 0.113, brass, WOOD)
          palace(x + q * 12, -31, 10, 9, bear ? 2 : 3, 0x6a4432)
          bamboo(q * 13, 12, 8, 14)
        }
        if (bear) hut(-27, 4, 8.221, 11.167, true)
        else forestGate(29)
      }
    }
    function sands() {
      if (id === 'ryuran') {
        frame(54, 2, -44, -0.268)
        relics()
        b.place(0, 0, -68, 0, () => {
          for (let j = 0; j < 7; j++) {
            const y = j * 12.361,
              r = 18 - j * 1.681
            rotunda(y, r, 12.314, j % 2 ? plaster : stone, 1)
            disk(0, y + 11.341, 0, r + 0.744, 1.443, enamel, METAL, 25)
            chord(r, 12, y + 4.659, () => {
              disk(0, -5, 0, 0.812, 11.461, stone, 0, 8)
              disk(0, 4.892, 0, 1.212, 1.44, brass, METAL, 8)
            })
          }
          b.lathe(
            0,
            85,
            0,
            [
              [0, 9],
              [3, 9.493],
              [8, 6.423],
              [19, 0.341],
            ],
            brass,
            METAL,
            24,
          )
          doorAt(18)
        })
        solid(0, -68, 17, 17, 99, true, 50)
        for (let q of sides) {
          for (let j = 0; j < 4; j++) {
            const x = q * 55,
              z = -115 + j * 31,
              h = 28 + j * 4
            span(0, -68, 42 + j * 7.9, x, z, h, 2.371)
            b.lathe(
              x,
              0,
              z,
              [
                [0, 6.691],
                [h - 5, 4.471],
                [h - 3, 5.668],
                [h, 5.773],
              ],
              plaster,
              0,
              12,
            )
            disk(x, h - 0.875, z, 5.891, 0.972, enamel, METAL, 16)
            disk(x, h, z, 3.482, 5.734, plaster, 0, 16)
            solid(x, z, 5.891, 5.891, h + 5.734, true, 6.911)
          }
        }
        return
      }
      if (id === 'puppets') {
        frame(39, 12, -24, -0.151)
        b.place(19, 0, -29, 0, () => {
          rotunda(0, 16, 19, plaster, 1)
          crown(19, 17.1, 10, roof, true)
          doorAt(16)
          for (let q of sides) {
            b.place(q * 8, 12, 14, q * 0.41, () => turbine(4.281, 13))
            tube([V(q * 6, 7, 19), V(q * 3.811, 24, 17)], 0.254, beam)
          }
          b.place(0, 13, 17, 0, () => {
            for (let q of sides) tube([V(-q * 4.781, 9, 0), V(q * 4.781, 7, 0)], 0.271, bark, WOOD)
            b.ball(0, 2, 0, 2.021, 2.366, 2, bark, WOOD, 12)
            b.lathe(
              0,
              -4,
              0,
              [
                [0, 2.291],
                [3, 1.341],
                [4, 2],
              ],
              enamel,
              WOOD,
              10,
            )
            for (let q of sides) {
              b.ball(q * 0.814, 2.461, 1.731, 0.551, 0.361, 0.351, bone, 14, 9)
              for (let j = 0; j < 3; j++) {
                const v = V(q * (4.221 + j), 0.817 + q - j * 2.31, 0.362)
                tube([V(q * 1.126, -j - 0.72, 0), V(q * 3, -2 - j * 1.473, 0), v], 0.483, beam, WOOD, 9)
                b.ball(v.x, v.y, v.z, 0.699, 0.697, 0.671, bark, WOOD, 9)
                tube([V(q * 4, 8 - q, 0), v], 0.049, brass, METAL)
              }
            }
          })
        })
        solid(19, -29, 16, 16, 29, true, 8)
        for (let j = 0; j < 3; j++) house(-15 - j * 12, 12 - j * 12, 6, 6, j + 2, 0, j ? 1 : 2)
        bazaar(22, 6, 5, -1.616, 14)
        return
      }
      const oasis = id === 'oasis',
        s = oasis ? -1 : 1
      frame(oasis ? 34 : 49, s * (oasis ? 31 : 20), oasis ? -1 : -19, oasis ? -0.088 : -0.135)
      if (oasis) {
        pool(-38, 6, 29, 39, 0x329e94)
        for (let j = 0; j < 22; j++) {
          const a = (j * TAU) / 22,
            x = -38 + 31 * cos(a),
            z = 6 + 41 * sin(a)
          const r = rand(-3, 3),
            h = rand(7, 14)
          tube(
            [V(x, 0, z), V(x + r, h * 0.67, z + 1), V(x + r * 0.76, h, z)],
            [0.51, 0.293, 0.277],
            bark,
            17,
            8,
          )
          for (let k = 0; k < 16; k++) {
            const u = 2.4 * k,
              X = cos(u),
              Z = sin(u),
              l = rand(2.911, 6.641)
            const rows = array(9, (i) =>
              sides.map((q) => {
                const w = sin((i * PI) / 8) * q * 0.644
                return V(
                  x + r * 0.76 + X * i * l * 0.125 + w * Z,
                  h + 2.434 * sin(i * 0.431) + 0.335 * cos(i),
                  z + Z * i * l * 0.125 - w * X,
                )
              }),
            )
            b.skin(rows, tint(leaf, rand(0.715, 1.137)), CLOTH, true, false)
          }
        }
        boardwalk(-16, 1, 22, 4)
        handcart(9, 24, 1.346)
      } else {
        for (let j = 0; j < 8; j++) {
          const a = (j * TAU) / 8,
            x = 28 + 19 * sin(a),
            z = -23 + 24 * cos(a)
          b.place(x, 0, z, a + PI, () => {
            const rose = j % 2 ? signal : enamel
            b.lathe(
              0,
              0,
              0,
              [
                [0, 6],
                [3.823, 6.281],
                [4.671, 5.481],
                [5.225, 3.883],
                [6.79, 0.941],
                [8.331, 0.213],
              ],
              (i, k) => (i % 3 && k > 0 ? bone : rose),
              CLOTH,
              21,
              null,
              false,
            )
            chord(6, 7, 0, () => tube([V(0, 3.461, 0), V(0, 0.1, 2.962)], 0.06, bark, WOOD))
            disk(0, 8.226, 0, 0.11, 1.983, beam, WOOD, 6)
            pane(0, 1.728, 6.251, 2.117, 3.721, beam, WOOD)
          })
          solid(x, z, 6, 6, 8, true, 4)
        }
        handcart(7, 23, 0.831)
      }
      bazaar(-s * 26, 18, 6, s * 1.136, 15.1)
      for (let j = 0; j < 6; j++) hut(s * (14 + 14 * j), -52 - j * 3, rand(5, 7), rand(6, 14), j < 2)
    }
    function highlands() {
      if (id === 'redaku') {
        frame(42, 19, -33, -0.196)
        for (let i = -1; i <= 1; i++) {
          const h = i ? 19 : 31,
            r = i ? 10 : 14,
            x = 20 + i * 24
          b.place(x, 0, -41, 0, () => {
            rotunda(0, r, h, 0xd3a073, 1)
            b.lathe(
              0,
              h,
              0,
              [
                [0, r + 0.612],
                [3, r],
                [6, r * 0.716],
                [9, r * 0.428],
                [12, 0.327],
              ],
              i ? roof : 0x427079,
              METAL,
              32,
            )
            disk(0, h, 0, r + 0.722, 0.541, brass, METAL, 32)
            doorAt(r)
          })
          solid(x, -41, r, r, h + 12, true, 12)
        }
        b.place(20, 18, -26, 0, () => {
          for (let j = -2; j <= 2; j++)
            b.place(0, 0, 0, [0.324, j * 0.582, j * 0.811], () =>
              b.ring(0, 0, 0, 9.472, 9.472, 0.252, brass, METAL, 40, 6),
            )
          b.ball(0, 0, 0, 4, 4, 4, 0x245d7b, 14, 16)
          for (let j = 0; j < 9; j++)
            b.ball(8.81 * sin(j * 2.4), 8.81 * cos(j * 2.4), 1, 0.666, 0.666, 0.666, bone, GOLD, 8)
        })
        for (let j = 0; j < 6; j++) rock(-21 - j * 10, -31, 9, 16)
        return
      }
      if (id === 'clay') {
        frame(33, -16, -7, -0.12)
        for (let j = 0; j < 6; j++) {
          const x = -18 - j * 7,
            z = -3 - 14 * j,
            h = 11 + j * 2
          b.lathe(
            x,
            0,
            z,
            [
              [0, 7],
              [2, 7.521],
              [5, 6.109],
              [8, 4.173],
              [10, 2.131],
              [h + 3, 1.33],
            ],
            0xae5934,
            0,
            18,
          )
          for (let y of [1, 3, 5, 8]) disk(x, y, z, 8.171 - y * 0.449, 0.467, beam, METAL, 18)
          tube(
            array(15, (i) => V(x + 2.47 * cos((i * PI) / 14), 4.271 * sin((i * PI) / 14), z + 7.343)),
            0.321,
            stone,
            0,
            9,
          )
          pane(x, 1.364, z + 7.521, 3.671, 2.83, 0xeffba1, LIGHT)
          solid(x, z, 7, 7, h, true, 7)
        }
        for (let j = 0; j < 4; j++) {
          const x = -8 - j * 4.181
          for (let i = 0; i < 4; i++)
            b.lathe(
              x,
              0,
              13 + i * 2.413,
              [
                [0, 0.44],
                [0.817, 0.941],
                [1.726, 0.614],
                [1.851, 0.423],
                [2, 0.562],
              ],
              i % 2 ? enamel : stone,
              14,
              13,
            )
        }
        bazaar(17, 15, 6, -1.78, 14.611)
        return
      }
      const stepsCity = id === 'steps',
        ishi = id === 'ishigakure',
        X = stepsCity ? -4 : ishi ? 11 : -12
      frame(stepsCity ? 39 : 47, X, -23, ishi ? -0.235 : -0.201)
      if (stepsCity) {
        for (let j = 0; j < 4; j++) {
          const x = j * 7 - 5,
            z = -31 - j * 18,
            h = (j + 1) * 8
          rock(x, z - 10, 15, h, stone, true)
          steps(x, z, 5, h, 30)
          for (let q of sides) {
            const sx = x + q * 23
            rock(sx, z, 12, h, stone, true)
            b.place(sx, h - 0.072, z, 0, () => pagoda(0, 9, 2))
          }
        }
      } else {
        for (let q of sides)
          for (let j = 0; j < 4; j++) {
            const x = q * (27 + 11 * cos(j * 1.911)),
              z = 11 - j * 23,
              h = 19 + 9 * j + q * 2
            rock(x, z, 12, h, stone, true)
            b.place(x, h, z, 0, () => pagoda(0, 7.312, (j % 2) + 1))
            if (q === 1 && j % 2) span(-x, z, h - 4, x, z, h, 4.312)
          }
        if (ishi) {
          tube(
            array(43, (j) => V(36 * cos((j * PI) / 42), 43 * sin((j * PI) / 42), -26 + 2 * sin(j * 0.47))),
            array(43, (j) => 4.118 + 0.712 * sin(j * 1.72)),
            stone,
            CLIFF,
            9,
          )
          b.place(0, 44, -26, 0, () => pagoda(0, 8, 3, true))
          b.place(0, 38, -21, 0, () => badge(3.741, true))
        } else {
          pool(-7, -51, 20, 19)
          rock(-7, -83, 18, 47, stone, true)
          cascade(-7, -68, 16, 43)
          wheel(-11, 6.114, -29, 6.311, true)
        }
      }
    }
    // Small groups of street furniture occupy the spare lots between the
    // main structures. They use the actual facades and the arrival bearing
    // rather than adding a second, regular grid to the settlement.
    function stoneLight(x, z, h = 1) {
      b.place(
        x,
        0,
        z,
        0,
        () => {
          b.lathe(
            0,
            0,
            0,
            [
              [0, 0.536],
              [0.241, 0.509],
              [0.44, 0.318],
              [0.515, 0.213],
              [1.842, 0.184],
              [2.011, 0.499],
              [2.127, 0.562],
            ],
            stone,
            0,
            8,
            null,
            false,
          )
          disk(0, 2.127, 0, 0.393, 0.811, 0xffbd63, LIGHT, 8)
          chord(0.418, 6, 2.124, () => post(0, 0.419, 0, 0.092, 0.936, 0.087))
          b.lathe(
            0,
            2.955,
            0,
            [
              [0, 0.629],
              [0.134, 0.868],
              [0.203, 0.853],
              [0.291, 0.536],
              [0.482, 0.262],
              [0.634, 0.157],
            ],
            stone,
            0,
            8,
            null,
            false,
          )
          b.ball(0, 3.682, 0, 0.17, 0.205, 0.17, stone, 0, 8)
        },
        h,
      )
      solid(x, z, 0.381 * h, 0.381 * h, 3.891 * h, true)
    }
    function garden(x, z, a, r, tree = false) {
      const size = rand(0.811, 1.176)
      b.place(x, 0, z, a, () => {
        b.lathe(
          0,
          -0.013,
          0,
          [
            [0, r, r * 0.584],
            [0.182, r * 1.019, r * 0.617],
            [0.324, r * 0.924, r * 0.548],
          ],
          tint(stone, 0.821),
          0,
          20,
        )
        const green = style === 'spring' ? 0x749044 : frost ? 0x3e7352 : leaf
        const base = dune || rubble ? stone : style === 'snow' ? 0xd8e8ed : tint(green, 0.736)
        b.lathe(
          0,
          0.326,
          0,
          [
            [0, r * 0.91, r * 0.546],
            [0.239, r * 0.701, r * 0.461],
            [0.334, r * 0.499, r * 0.214],
          ],
          base,
          5,
          20,
        )
        for (let j = 0; j < 20; j++) {
          const u = (j * TAU) / 20
          const v = V(r * 0.947 * sin(u), 0.257, r * 0.543 * cos(u))
          const t = rand(0.196, 0.42)
          b.ball(v.x, v.y, v.z, t * 1.752, t, t * 1.386, tint(stone, rand(0.791, 1.251)), CLIFF, 6)
        }
        for (let i = 0; i < 14; i++) {
          const t = i * 2.347,
            p = V(0.726 * r * sin(t), 0.714, 0.323 * r * cos(t))
          if (dune || rubble) {
            for (let k = 0; k < 8; k++) {
              const u = k * 2.39,
                l = rand(0.59, 1.34)
              const v = p.clone().add(V(l * 0.513 * sin(u), l * 0.756, l * 0.613 * cos(u)))
              b.tri(
                p.clone().add(V(-0.163, -0.413, 0.134)),
                v,
                p.clone().add(V(0.163, -0.412, -0.143)),
                tint(leaf, 0.779 + 0.388 * cos(k)),
                CLOTH,
              )
            }
          } else {
            leafCrown(p, rand(0.509, 1.255), tint(green, rand(0.851, 1.218)), 13)
            if (!frost && i % 3 === 0)
              for (let k = 0; k < 6; k++) {
                const f = p.clone().add(V(0.317 * cos(k), rand(0.161, 0.571), 0.317 * sin(k)))
                b.ball(f.x, f.y, f.z, 0.131, 0.121, 0.154, i % 2 ? bone : signal, 14, 5)
              }
          }
        }
        if (tree) {
          if (style === 'snow') fir(0, 0, 0, 7.63 * size)
          else pine(0, 0, 0, 7.99 * size, true)
        }
      })
      solid(x, z, r * 0.953, r * 0.562, 0.49)
      solids.at(-1).a = a
      if (tree) solid(x, z, 0.262, 0.262, 6, true)
    }
    function fir(x, y, z, h) {
      const c = tint(0x35615c, rand(0.813, 1.246)),
        near = Math.hypot(x, z - 40) < 51
      tube([V(x, y, z), V(x, y + h * 0.89, z)], [h * 0.028, h * 0.006], bark, 17, 7)
      const tiers = near ? 8 : 5,
        sprays = near ? 14 : 7
      for (let j = 0; j < tiers; j++) {
        const t = (j * 0.793) / tiers + 0.133,
          r = h * (1 - t) * 0.24
        const H = y + t * h
        b.lathe(
          x,
          H,
          z,
          [
            [0, r * 0.78],
            [0.083 * h, 0.481 * r],
            [h * 0.222, 0.047 * r],
          ],
          (i, k) => tint(k ? 0xcad8db : c, 0.892 + 0.114 * cos(i)),
          0,
          near ? 11 : 7,
          (p, a, k) => {
            p.x *= 1 + 0.117 * cos(3 * a + j)
            p.z *= 1 + 0.137 * cos(3 * a + j)
            p.y += (0.037 * h * cos(4 * a + j)) / (1 + k)
          },
          false,
          j * 1.618,
        )
        for (let i = 0; i < sprays; i++) {
          const a = (i * TAU) / sprays + j * 0.711
          const u = V(sin(a), 0, cos(a)),
            T = V(cos(a), 0, -sin(a))
          const span = r * (1.053 + 0.271 * cos(i * 7.287 + j * 2.413))
          const center = V(x, H + h * 0.027 * (1 + sin(a * 4.311)), z).addScaledVector(u, 0.713 * span)
          const axis = u
            .clone()
            .multiplyScalar(0.494 * span)
            .add(V(0, -0.071 * h, 0))
          const pts = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].map(([l, m]) =>
            center
              .clone()
              .addScaledVector(T, l * r * 0.371)
              .addScaledVector(axis, m),
          )
          quad(
            b,
            pts,
            u.add(V(0, 1.163, 0)).normalize(),
            tint(i % 3 ? c : 0x98bfc0, 0.833 + 0.174 * cos(a)),
            LEAF,
            0.002,
            0.502,
            0.496,
          )
        }
      }
    }
    function bundle(x, z, a, fish = false) {
      b.place(x, 0, z, a, () => {
        for (let q of sides)
          for (let j = 0; j < (q === 1 ? 2 : 3); j++) {
            const tx = q * 1.497 + (j === 2 ? -0.458 : 0.346),
              ty = j === 2 ? 1.269 : 0.01,
              tz = j === 2 ? 0 : j * 1.269 - 0.681
            b.place(tx, ty, tz, 0, () => {
              if (q === 1) {
                b.lathe(
                  0,
                  0,
                  0,
                  [
                    [0, 0.484],
                    [0.618, 0.568],
                    [1.224, 0.484],
                  ],
                  (i) => tint(bark, 0.923 + 0.342 * sin(2.461 * i)),
                  WOOD,
                  14,
                  null,
                  false,
                )
                for (let h of [0.145, 0.329, 0.913, 1.081]) disk(0, h, 0, 0.561, 0.074, beam, METAL, 14)
              } else {
                post(0, 0.621, 0, 1.331, 1.246, 1.221, tint(bark, 1.338))
                for (let s of sides) {
                  post(0.542 * s, 0.623, 0, 0.146, 1.264, 1.311, beam)
                  post(0, 0.603, 0.553 * s, 1.399, 1.277, 0.102, beam)
                }
                b.place(0, 0.642, 0.617, [0, 0, PI * 0.25], () => post(0, 0, 0, 1.592, 0.139, 0.129, bark))
                if (!j) sign(b, 0, 0.58, 0.699, 0.91, 0.91, fish ? 27 : 21)
              }
            })
          }
        if (fish) {
          for (let q of sides) post(q * 2.777, 1.593, -0.681, 0.183, 3.188, 0.192, bark)
          const line = array(17, (i) => V(5.568 * (i / 16 - 0.5), 3.081 - 0.395 * sin((i * PI) / 16), -0.691))
          tube(line, 0.043, brass, WOOD)
          for (let i = 2; i < 16; i++) {
            const p = line[i]
            const L = rand(0.649, 1.114)
            b.lathe(
              p.x,
              p.y,
              p.z,
              [
                [-L, 0.033],
                [-L * 0.763, 0.147],
                [-L * 0.481, 0.118],
                [-L * 0.105, 0.028],
                [0, 0.112],
              ],
              i % 2 ? 0xa9c8ce : 0x708c91,
              METAL,
              7,
            )
            b.ball(p.x, p.y - 0.724 * L, p.z + 0.129, 0.04, 0.04, 0.038, shade, 14, 6)
          }
        }
      })
      solid(x, z, 2.393, 1.252, 1.436)
      solids.at(-1).a = a
    }
    function streetLife() {
      // High curved poles carry the power feeds and lamps of the elevated
      // railway. In older places, the stone lanterns sit low in flower beds.
      if (hard && !mine('capital')) {
        for (let s of sides) {
          const line = []
          for (let j = 0; j < 5; j++) {
            const x = s * (7.623 + 1.393 * cos(j * 0.873)),
              z = 60 - j * 17.233
            if (abs(z - 15) < 8.292 || abs(z - 7) < 3.132) continue
            const v = V(x, 7.712, z)
            tube([V(x, 0.02, z), v], [0.181, 0.119], beam)
            const arm = V(x - s * 2.489, 8.192, z)
            tube([V(x, 6.244, z), V(x - s * 0.751, 7.796, z), arm], 0.106, beam)
            box(arm.x, 8.132, z, 1.17, 0.323, 0.51, beam, METAL, 0.094)
            box(arm.x, 7.961, z, 1, 0.128, 0.449, 0xffd060, LIGHT)
            const prev = line.at(-1)
            if (prev)
              for (let k = 0; k < 3; k++) {
                tube(
                  array(13, (i) =>
                    v
                      .clone()
                      .lerp(prev, i / 12)
                      .add(V(s * 0.061 * k, -0.684 * sin((i * PI) / 12) - 0.242 * k, 0.028 * k)),
                  ),
                  0.041,
                  shade,
                  METAL,
                  5,
                )
              }
            line.push(v)
            solid(x, z, 0.162, 0.162, 7.681, true)
          }
        }
      }
      blocked.splice(preserved)
      guild.open(shot, clear, shops)
      if (
        !mine(
          'ryuran',
          'curry',
          'kusa',
          'fuuma',
          'anko',
          'kagura',
          'wood',
          'teagate',
          'honey',
          'birdlake',
          'oasis',
          'sand',
          'kasumi',
          'fang',
          'puppets',
          'taki',
          'claw',
        )
      ) {
        const roadZ = shot.z - 10.243
        if (!blocked.some((o) => abs(o.x) < o.w + 3.26 && abs(o.z - roadZ) < o.d + 3.26))
          guild.mosaic(0, roadZ, 3.134)
      }
      const details = []
      function available(x, z, r) {
        if (!clear(x, z, r, r, 0.243) || abs(x) < r + 4.581) return false
        const dx = x - shot.x,
          dz = z - shot.z
        if (abs(dx * cos(facing) - dz * sin(facing)) < min(9.4, 1.799 + Math.hypot(dx, dz) * 0.194) + r)
          return false
        return !details.some((p) => Math.hypot(p.x - x, p.z - z) < r + p.r + 1.517)
      }
      for (let i = 0; i < 166 && details.length < 16; i++) {
        const side = i % 2 ? -1 : 1,
          dist = i < 21 ? rand(6, 23) : rand(9, 65)
        const shift = side * dist * rand(0.317, 1.013)
        const x = shot.x + shift * cos(facing) - dist * sin(facing),
          z = shot.z - shift * sin(facing) - dist * cos(facing)
        let r = rand(2.071, 4.428)
        if (!available(x, z, r)) continue
        const a = Math.atan2(shot.x - x, shot.z - z)
        const group = details.length
        if (
          (port && group % 3 !== 2) ||
          (iron && group % 2 === 0) ||
          (mine('clay', 'wood', 'takumi', 'curry') && group < 3)
        ) {
          bundle(x, z, a, port && !mine('moonport', 'craft', 'benisu'))
        } else if (
          mine(
            'tanzaku',
            'yuga',
            'inn',
            'otafuku',
            'noodles',
            'teagate',
            'honey',
            'benisu',
            'market',
            'sand',
          ) &&
          group % 3 === 0
        ) {
          parasol(x, z, 2.581, group % 2 ? enamel : signal)
        } else if ((dune || rubble || crag) && group % 2) {
          for (let k = 0; k <= 4; k++)
            rock(x + rand(-1, 1), z + rand(-1, 1), rand(0.551, 1.147), rand(0.551, 1.344))
        } else if (!hard && !port && !dune && !rubble && group % 3 === 2) {
          stoneLight(x, z, rand(0.749, 1.171))
          for (let k = 0; k < 4; k++)
            leafCrown(
              V(x + cos(k * 2.39), 0.465, z + sin(k * 2.39)),
              1.032,
              style === 'spring' ? 0x557135 : leaf,
              27,
            )
        } else garden(x, z, a, r, !hard && !dune && !rubble && group % 3 === 1 && dist > 12)
        details.push({ x, z, r })
      }
    }
    if (port) harbor()
    else if (style === 'waterfall') waterside()
    else if (fields) growers()
    else if (style === 'sound') soundCourt()
    else if (mine('capital', 'kae', 'remedies') || frost) fortress()
    else if (urban || iron) technology()
    else if (style === 'spring') onsen()
    else if (dune || rubble) sands()
    else if (crag) highlands()
    else forestTown()
    batch()

    // Keep a fan-shaped view onto each settlement's principal structure.
    // The vacant spaces between several rings of small lots form winding
    // side streets, with infill limited by the actual built footprints.
    const preserved = blocked.length
    const facing = shot.yaw
    for (let i = 0; i < 8; i++) {
      const d = 9 * i
      reserve(shot.x - d * sin(facing), shot.z - d * cos(facing), 6 + i * 1.413, 6 + i * 1.316)
    }
    const phase = rand(0, TAU),
      waves = Math.floor(rand(2, 7)),
      ridges = crag || frost || style === 'waterfall' || mine('kasumi', 'kagura', 'cloudport', 'oto', 'hoshi')
    if (!hard && !rubble) {
      const offset = rand(-1.272, 1.272)
      for (let j = 0; j < 20; j++) {
        const a = offset + 0.162 * (j - 10),
          r = rand(116, 149),
          size = rand(9, 21),
          h = rand(14, ridges ? 82 : 43)
        const x = r * sin(a),
          z = -r * cos(a)
        if (!clear(x, z, size * 0.622, size * 0.622, -3)) continue
        rock(x, z, size, h, stone, ridges && j % 3 === 0)
        if (j % 3 === 0 && ridges) b.place(x, h - 0.272, z, 0, () => pagoda(0, size * 0.464, 1))
      }
    }
    const count = rubble ? 18 : hard ? 69 : fields ? 59 : port ? 72 : 65
    let built = 0
    for (let j = 0; j < 8; j++) {
      const radius = 26 + 17.414 * j,
        slots = Math.ceil((TAU * radius) / 16.821),
        twist = rand(0, TAU)
      for (let k = 0; k < slots && built < count; k++) {
        if (rand() < 0.137) continue
        const a = twist + (TAU * (k + rand(-0.132, 0.132))) / slots
        const span = radius + 8.432 * cos(a * waves + phase + j * 0.537) + rand(-2.446, 2.51)
        const x = span * sin(a),
          z = 5 + span * cos(a),
          r = rand(4.451, 7.717)
        if (!clear(x, z, r * 1.245, r * 1.245, 2.087)) continue
        const level = Math.floor(rand(1.217, hard ? 6.752 : fields ? 2.894 : 4.067))
        const near = span < 46,
          detail = near || (span < 72 && rand() < 0.196)
        if (iron && rand() < 0.461) spire(x, z, r, rand(14, 72), false)
        else if (rubble) rock(x, z, r, rand(2, 14))
        else if (rand() < (fields ? 0.704 : dune || port ? 0.554 : 0.338)) hut(x, z, r, level * 3.761, detail)
        else {
          const toward = Math.atan2(-x, 15 - z)
          const depth = r * rand(0.777, 0.987),
            quality = detail ? (near && rand() < 0.255 ? 2 : 1) : 0
          const before = solids.length
          const axis = hard ? Math.round((toward * 2) / PI) * PI * 0.5 : toward
          b.place(x, 0, z, axis, () => house(0, 0, r, depth, level, 0, quality))
          for (let index = before; index < solids.length; index++) {
            const o = solids[index]
            o.a = axis
            o.x = x + sin(axis) * o.z
            o.z = z + cos(axis) * o.z
          }
        }
        built++
      }
      if (b.idx.length > 162000) batch()
    }
    batch()
    for (let j = 0; j < 198; j++) {
      const a = rand(0, TAU),
        r = rand(11, 158),
        x = r * sin(a),
        z = 6 + r * cos(a)
      if (!clear(x, z, 0.921, 0.921, 0.977)) continue
      if (dune || rubble) {
        if (r < 42) agave(x, z, rand(0.489, 0.944))
        else rock(x, z, rand(0.558, 2.831), rand(0.516, 3.911))
      } else if (!hard || j % 3 === 0) {
        const height = rand(6, fields ? 14 : 20)
        ;(style === 'snow' ? fir : pine)(x, 0, z, height, r < 41)
        ;(solids.foliage ??= []).push({ x, z, w: height * 0.035, d: height * 0.035, h: height, round: true })
      }
    }
    batch()
    streetLife()
    batch()
    courtyards(parent, mat, site, dye, solids, blocked, shot, (bins, i) => {
      const floors = fields ? [1, 2, 1, 1, 2, 1, 2, 1] : [2, 1, 2, 3, 1, 3, 2, 2]
      house(0, 0, rand(3.77, 5.13), rand(3.24, 4.47), floors[i], 0, 0, true)
      return { shape: solids.pop(), g: b.mesh(bins, mat).geometry }
    })
    return shot
  }

  return settlement()
}
