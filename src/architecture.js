import { residence } from './wardHomes.js'
import { market } from './quarryMarket.js'
import { garden } from './wardGardens.js'
import { frontage, skywalk, standard } from './wardKit.js'
import { province } from './provinces.js'
import {
  Batch,
  V,
  array,
  seedGeometry,
  tint,
  rand,
  sin,
  cos,
  TAU,
  PI,
  WOOD,
  METAL,
  GOLD,
  GLASS,
  ROOF,
  CLOTH,
  LIGHT,
  CLIFF,
  TILE,
  WATER,
} from './geo.js'
import { sign } from './ink.js'
import { grove } from './trees.js'
import { cedar } from './conifers.js'
import { wayside } from './wayfarer.js'
import { Group, BufferAttribute } from 'three'

// Wall, eaves, enamel, banner, masonry.
const palette = {
  leaf: [0xf6d9ac, 0x405e6c, 0xa53826, 0xcd492a, 0x89857a],
  suna: [0xdb9351, 0x8e4527, 0x467988, 0xa72417, 0xac6336],
  iwa: [0xcc7850, 0x623029, 0xe29d49, 0x9b2b1c, 0x9a4f30],
  kumo: [0xf3ebd2, 0xa94122, 0x9a702c, 0xbc4a23, 0x72685b],
  ame: [0x657785, 0x253345, 0x327489, 0xcc6c21, 0x45495a],
  kiri: [0xcadacf, 0x204e5a, 0x317469, 0xad4f34, 0x5b7474],
  forest: [0xf8d9ad, 0x35604b, 0x743c2e, 0x9a3138, 0x817968],
  spring: [0xe8c098, 0x4f4857, 0xae3020, 0xdd6b4c, 0x877469],
  grass: [0xefcb87, 0x938040, 0x58683a, 0x926137, 0x70624a],
  iron: [0xa0a5af, 0x292f39, 0x454859, 0x9c302a, 0x676978],
  port: [0xead8b2, 0x336576, 0x98472a, 0xba391f, 0x7d817e],
  snow: [0xe2e1d4, 0xe4f0ff, 0x3e5976, 0xb63827, 0x6a7180],
  tea: [0xfde5b4, 0x2d6455, 0x618035, 0x853825, 0x81674e],
  modern: [0xe2dabc, 0x435462, 0x40808e, 0xb63e2a, 0x7b8791],
  sound: [0xada6a4, 0x373243, 0x685481, 0x783c58, 0x534955],
  ruins: [0xcd9e7a, 0x716068, 0x395d5f, 0x9c422f, 0x705952],
}
export const paint = (s) =>
  palette[s] || palette[{ waterfall: 'kiri', desert: 'suna', stone: 'iwa' }[s]] || palette.forest
const wood = 0x653a29,
  beam = 0x432924,
  bronze = 0xd49d51,
  dark = 0x202534,
  linen = 0xffefc9,
  ink = 0x171d24
const form = {
  suna: 'dome',
  desert: 'dome',
  stone: 'rock',
  iwa: 'rock',
  kumo: 'peak',
  kiri: 'coast',
  ame: 'mill',
  modern: 'metro',
  ruins: 'spire',
  waterfall: 'coast',
  grass: 'straw',
  tea: 'straw',
  snow: 'snow',
  iron: 'snow',
}
export function geometry(plan, kind, num, lod, mat, mobile = false) {
  const detailed = lod === 0,
    near = lod < 2,
    style = plan.style,
    profile = form[style] || 'tiled'
  if (['cart', 'statue', 'torii', 'tent'].includes(kind)) return wayside(kind, mat)
  const old = seedGeometry(plan.seed + num * 7789 + kind.charCodeAt(0) * 482)
  const b = new Batch(mobile),
    g = new Group()
  const pigments = province(plan.site.id)
  const [wall, roof, enamel, banner, stone] =
    style === 'iwa' || !pigments
      ? paint(style)
      : [pigments.plaster, pigments.tile, pigments.accent, pigments.accent, paint(style)[4]]
  const n = near ? (detailed ? 24 : 14) : 8
  const body = tint(wall, rand(0.87, 1.09)),
    accent = tint(enamel, rand(0.84, 1.08)),
    tiles = tint(num % 4 === 0 && style !== 'snow' ? enamel : roof, rand(0.87, 1.08))
  const box = (x, y, z, w, h, d, c, m = 0, k = 0) => b.box(x, y, z, w, h, d, c, detailed ? k : 0, m)
  const post = (x, y, z, r, h, c = beam, m = WOOD, sl = 7) =>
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
      near ? sl : 5,
    )
  const cyl = (y, r, h, c, m = 0) => post(0, y, 0, r, h, c, m, n)
  const turned = (fn, r = n) => {
    for (let i = 0; i < r; i++) b.place(0, 0, 0, (i * TAU) / r, () => fn(i))
  }
  const wire = (a, q, r, c = wood, m = WOOD) => b.pipe([V(...a), V(...q)], r, c, m, detailed ? 7 : 4)
  const flare = (x, y, z, r = 0.38) => {
    b.lathe(
      x,
      y,
      z,
      [
        [-1.42 * r, 0.61 * r],
        [-r, 0.93 * r],
        [0, r],
        [r, 0.93 * r],
        [1.41 * r, 0.61 * r],
      ],
      0xf77a36,
      LIGHT,
      9,
    )
    for (let v of [-1, 1]) post(x, y + v * r * 1.35 - 0.044, z, r * 0.69, 0.09, dark, METAL, 9)
    if (detailed)
      for (let i = -3; i <= 3; i++)
        post(x, y + i * r * 0.29, z, r * (1.015 - 0.013 * i * i), 0.024, 0xb93519, CLOTH, 9)
  }
  function plaque(x, y, z, id, s = 1) {
    box(x, y, z, s * 1.52, s * 1.78, 0.154, id % 3 === 0 ? banner : linen, WOOD, 0.022)
    sign(b, x, y, z + 0.08, s * 1.36, s * 1.51, id)
  }
  function balcony(y, r) {
    cyl(y, r + 0.86, 0.16, beam, WOOD)
    if (detailed) {
      b.lathe(
        0,
        y,
        0,
        [
          [0.9, r + 0.782],
          [1, r + 0.782],
          [1, r + 0.733],
          [0.9, r + 0.733],
        ],
        accent,
        WOOD,
        32,
      )
      turned(() => box(0, y + 0.51, r + 0.72, 0.063, 1, 0.065, wood, WOOD), 36)
    }
  }
  function eave(y, r, h, c = tiles) {
    const f = detailed ? 32 : n
    b.lathe(
      0,
      y,
      0,
      [
        [0, r * 0.95],
        [0.132, r],
        [0.28, r],
        [0.49, r * 0.82],
        [h, r * 0.27],
        [h + 0.11, r * 0.14],
      ],
      c,
      ROOF,
      f,
    )
    if (near) {
      cyl(y - 0.08, r * 0.97, 0.17, beam, WOOD)
      cyl(y + 0.164, r * 1.003, 0.083, bronze, METAL)
      if (detailed)
        turned(
          () =>
            b.pipe(
              [V(0, y + h + 0.09, r * 0.263), V(0, y + 0.571, r * 0.82), V(0, y + 0.291, r)],
              0.058,
              tint(c, 1.12),
              ROOF,
              5,
            ),
          16,
        )
    }
  }
  function panes(y, r, count, h, w, bend = 0) {
    if (!near) return
    const depth = r * Math.cos(PI / n)
    b.place(0, 0, 0, PI / n, () =>
      turned((i) => {
        const col = (i + num) % 9 === 3 ? 0xffbe5a : 0x263e48
        const a = depth + 0.068 + bend
        box(0, y, a, w + 0.14, h + 0.164, 0.185, dark, WOOD)
        box(0, y, a + 0.105, w, h, 0.068, col, col === 0xffbe5a ? LIGHT : GLASS)
        if (detailed) {
          box(0, y - h * 0.51, a + 0.16, w + 0.294, 0.13, 0.414, tiles, WOOD, 0.022)
          for (const s of [-1, 0, 1]) box(s * w * 0.47, y, a + 0.172, 0.066, h + 0.125, 0.087, beam, WOOD)
          box(0, y + h * 0.181, a + 0.166, w, 0.052, 0.09, beam, WOOD)
        }
      }, count),
    )
  }
  function entry(z, r, id) {
    if (!near) return
    box(0, 1.37, z, 2.5, 2.75, 0.278, wood, WOOD, 0.09)
    for (const s of [-1, 1]) {
      box(s * 0.568, 1.35, z + 0.177, 1.043, 2.57, 0.14, 0x352528, WOOD, 0.036)
      if (detailed) {
        box(s * 0.126, 1.32, z + 0.284, 0.046, 0.342, 0.106, bronze, METAL)
        box(s * 1.294, 1.39, z + 0.218, 0.163, 2.88, 0.21, accent, WOOD)
      }
    }
    box(0, 0.085, z + 0.623, 3, 0.17, 1.36, stone, TILE, 0.054)
    b.place(0, 3.015, z + 0.538, [0.21, 0, 0], () => box(0, 0, 0, 4, 0.216, 1.57, tiles, ROOF, 0.032))
    if (detailed) {
      for (let i = -2; i <= 2; i++)
        box(0.69 * i, 2.525, z + 1.052, 0.665, 0.704 + 0.086 * sin(i), 0.052, banner, CLOTH)
      sign(b, 0, 2.51, z + 1.082, 0.555, 0.585, id)
      flare(-1.844, 2.352, z + 1.155, 0.296)
      b.place(2.4, 3.077, z - 0.19, 0.28, () => plaque(0, 0, 0, id, 0.82))
      for (const j of [0, 1, 2])
        post(r * 0.64 + 0.16 * j, 0, z - 0.47, 0.39, 0.45 + 0.25 * j, 0x916045, WOOD, 11)
    }
  }
  function domestic(levels, type, f = 1) {
    const r = 6 * f,
      H = levels * 3.4
    if (
      type === 'dome' ||
      type === 'rock' ||
      type === 'peak' ||
      type === 'coast' ||
      type === 'mill' ||
      type === 'metro' ||
      type === 'spire'
    ) {
      let y = 0
      if (type === 'rock' || type === 'peak') {
        const peg = type === 'peak' ? 7 : 3
        b.lathe(
          0,
          -3,
          0,
          [
            [0, r * 1.17],
            [4, r],
            [peg + 1, r * 0.84],
            [peg + 3, r * 0.93],
          ],
          stone,
          CLIFF,
          n,
          (p, a, j) => {
            p.x *= 1 + 0.083 * sin(3 * a + j * 0.2)
            p.z *= 1 + 0.091 * cos(5 * a)
          },
          false,
        )
        y = peg
        cyl(y - 0.23, r + 0.76, 0.36, accent)
      }
      if (type === 'dome') {
        b.lathe(
          0,
          0,
          0,
          [
            [-2, r * 1.061],
            [0.25, r * 1.04],
            [H * 0.61, r],
            [H * 0.86, r * 0.907],
            [H + 0.82, r * 0.726],
            [H + 1.96, r * 0.446],
            [H + 2.32, r * 0.21],
          ],
          body,
          0,
          n,
        )
        cyl(H + 2.09, r * 0.29, 0.57, tiles, 0)
        if (near) {
          cyl(0.14, r * 1.066, 0.53, stone)
          for (let l = 0; l < levels; l++)
            panes(1.81 + l * 3.4, r * (l === levels - 1 ? 0.939 : 1.021), 10, 1.14, 1.113)
          if (detailed) {
            for (let q of [0.72, 0.738, 0.79]) cyl(q * H, r * (1.279 - q * 0.397), 0.145, accent)
            turned(() => post(0, H * 0.77, r * 0.848, 0.113, 0.52, wood), 18)
            post(1.7, H, 0, 0.49, 3.22, stone)
            for (let i = 0; i < 5; i++) post(2 + i * 0.33, H - 1, -1, 0.088, 4.24 - i * 0.39, wood)
          }
        }
        entry(r * 1.014, r, 12)
        return
      }
      const industrial = type === 'mill',
        modern = type === 'metro'
      cyl(y - 2, r, H + 2, body, industrial ? METAL : 0)
      for (let i = 0; i < levels; i++) {
        const t = y + i * 3.4
        if (near) {
          cyl(t - 0.1, r + 0.11, 0.22, accent, industrial ? METAL : WOOD)
          if (i !== 0 && i % 3 === 2 && type !== 'rock') balcony(t, r)
          panes(t + 1.76, r, modern ? 14 : 12, modern ? 2.45 : 1.52, modern ? 2.33 : 1.369)
        } else if (i % 2) cyl(t, r + 0.09, 0.66, dark)
      }
      const t = H + y
      if (industrial || modern || type === 'rock' || type === 'spire') {
        cyl(t, r + 0.41, 0.62, tiles, METAL)
        cyl(t + 0.591, r * 0.741, 1.89, stone)
        cyl(t + 2.41, r * 0.79, 0.28, tiles)
        if (industrial || type === 'spire') {
          b.lathe(
            0,
            t,
            0,
            [
              [0.5, 3],
              [3, 2],
              [5, 1.6],
              [11, 0.67],
              [11.3, 0.19],
              [14, 0.1],
            ],
            accent,
            METAL,
            n,
          )
          for (let i = 0; i < 4; i++) post(-2 + i * 1.26, t, -2.62, 0.35, 4.5 + 2 * i, dark, METAL)
        }
      } else eave(t, r + 1.17, type === 'peak' ? 3.74 : 2.27)
      if (near && (industrial || modern || type === 'coast' || type === 'peak')) {
        for (let i = 0; i < (industrial ? 7 : 3); i++)
          b.place(0, 0, 0, 0.764 + i * 0.61, () => {
            let rr = 0.18 + 0.085 * (i % 3)
            b.pipe(
              [V(0, -2, r + 0.3), V(0, t + 0.65, r + 0.3), V(0, t + 1.5, r - 0.15), V(0, t + 1.51, r - 1.11)],
              rr,
              industrial ? 0x46525c : bronze,
              METAL,
              7,
            )
            if (detailed) for (let j = 1; j < t; j += 2.72) post(0, j, r + 0.3, rr * 1.33, 0.16, beam, METAL)
          })
      }
      entry(r, r, industrial ? 32 : style === 'kiri' ? 27 : 19)
    } else {
      const w = 5.96 * f,
        d = 4.816 * f
      box(0, H * 0.5 - 0.88, 0, 2 * w, H + 1.76, 2 * d, body, 0, 0.169)
      for (let i = 0; i < levels; i++) {
        let y = i * 3.4
        if (near) {
          box(0, y + 0.12, 0, w * 2 + 0.17, 0.26, d * 2 + 0.17, accent, WOOD)
          for (const s of [-1, 1]) {
            for (let j = -1; j <= 1; j++) {
              const x = j * 3.47
              if (i === 0 && s === 1 && !j) continue
              box(x, y + 1.76, s * (d + 0.044), 2.653, 1.66, 0.102, beam, WOOD)
              box(
                x,
                y + 1.76,
                s * (d + 0.099),
                2.38,
                1.41,
                0.039,
                (i + j + num) % 5 ? 0x243546 : 0xffc867,
                (i + j + num) % 5 ? GLASS : LIGHT,
              )
              if (detailed) {
                for (let u = -2; u <= 2; u++)
                  box(x + u * 0.44, y + 1.76, s * (d + 0.146), 0.049, 1.52, 0.066, wood, WOOD)
                box(x, y + 1.963, s * (d + 0.157), 2.52, 0.068, 0.07, wood, WOOD)
              }
            }
            for (let j of [-1, 1])
              box(s * (w + 0.025), y + 1.78, j * 2.35, 0.122, 1.68, 2.015, 0x293d45, GLASS)
            if (detailed && i > 0) {
              box(0, y + 0.05, s * (d + 0.51), 2 * w, 0.22, 1.18, beam, WOOD)
              box(0, y + 1.03, s * (d + 1), 2 * w, 0.09, 0.13, accent, WOOD)
              for (let j = -10; j <= 10; j++)
                box((j * (w - 0.12)) / 10, y + 0.52, s * (d + 1), 0.072, 1, 0.085, wood, WOOD)
            }
          }
          if (i !== levels - 1) box(0, y + 3.3, 0, 2 * w + 1.6, 0.33, 2 * d + 1.2, tiles, ROOF)
        }
      }
      const peak = type === 'snow' ? 5.2 : type === 'straw' ? 4.51 : 2.46
      const profile = [
        [0, w + 1.2, d + 1.2],
        [0.257, w + 1.28, d + 1.28],
        [0.724, w + 0.29, d - 0.12],
        [peak, w * 0.74, 0.17],
      ]
      const rows = profile.map(([y, w0, d0], i) =>
        array(near ? 32 : 8, (j) => {
          const a = (j * TAU) / (near ? 32 : 8)
          const u = Math.sign(sin(a)) * Math.pow(abs(sin(a)), 0.28),
            v = Math.sign(cos(a)) * Math.pow(abs(cos(a)), 0.28)
          return V(w0 * u, H + y + 0.58 * (1 - i / 3) * Math.pow(abs(u * v), 4), d0 * v)
        }),
      )
      b.skin(
        rows,
        type === 'snow' ? 0xdde8f5 : type === 'straw' ? 0xb28243 : tiles,
        type === 'straw' ? WOOD : ROOF,
        true,
      )
      if (detailed && type === 'snow') {
        for (const s of [-1, 1])
          for (let j = -20; j <= 20; j++) {
            const l = 0.12 + rand() ** 3 * 0.715
            b.lathe(
              (j * w) / 19,
              H + 0.263,
              s * (d + 1.184),
              [
                [-l, 0.004],
                [0, 0.058],
                [0.135, 0.121],
              ],
              0xc5e7fb,
              GLASS,
              5,
            )
          }
      }
      box(0, H + peak + 0.061, 0, w * 1.58, 0.266, 0.42, tiles, ROOF, 0.045)
      if (near) {
        for (const s of [-1, 1])
          for (const j of [-1, 1]) box(s * w, H / 2, j * d, 0.24, H + 0.236, 0.24, beam, WOOD)
        if (detailed) {
          const thatch = type === 'straw'
          const hColor = type === 'snow' ? 0xe9f3fb : thatch ? 0x9b713a : tint(tiles, 1.116)
          for (let j = -9; j <= 9; j++)
            for (const s of [-1, 1]) {
              const a = j / 10
              b.pipe(
                [
                  V(a * w * 0.77, H + peak + 0.089, 0.075 * s),
                  V(a * w, H + 0.854, s * (d - 0.105)),
                  V(a * w * 1.11, H + 0.322 + 0.19 * a ** 4, s * (d + 0.88)),
                ],
                thatch ? 0.149 : 0.086,
                hColor,
                thatch ? WOOD : ROOF,
                6,
              )
            }
          if (num % 3 !== 1) {
            post(3.2, H - 0.2, -1.7, 0.401, 3.67, stone, 0, 10)
            post(3.2, H + 2.94, -1.7, 0.472, 0.186, accent, METAL, 12)
            post(3.2, H + 3.46, -1.7, 0.498, 0.133, beam, METAL, 12)
          } else {
            post(-3, H + 1.34, 0.04, 0.063, 3.33, wood)
            b.pipe(
              [V(-2.95, H + 4.3, 0.04), V(-3.85, H + 4.43, 0.04), V(-4.83, H + 4.26, 0.04)],
              0.055,
              beam,
              WOOD,
            )
            b.face(
              V(-3, H + 4.3, 0.04),
              V(-4.8, H + 4.26, 0.04),
              V(-4.73, H + 3.4, 0.15),
              V(-3, H + 3.5, 0.04),
              banner,
              CLOTH,
            )
          }
        }
        entry(d, r, [6, 8, 19, 3, 7, 10, 5, 16][num % 8])
      }
    }
  }
  const { abs } = Math
  if (kind === 'tree') {
    // At long range use the same crown envelope as the village skyline.
    const tree = mobile && !near ? new Batch(true) : b
    if (tree !== b) {
      tree.layoutOnly = true
      tree.skyline = b
    }
    grove(tree, 0.014, 0, 0.02, 6.6 + num * 0.81, num === 1, detailed || (style === 'iwa' && !mobile))
  } else if (kind === 'pine')
    cedar(b, 0, 0, 0, 14.4, style === 'snow' || style === 'iron', (style === 'iwa' && !mobile) || detailed ? 1 : 0)
  else if (kind === 'house') residence(plan, num, lod, { b, box, post, wire, flare, plaque, stone })
  else if (kind === 'yard') garden(plan, num, lod, { b, box, post, wire, flare, plaque, stone })
  else if (kind === 'patio') frontage(plan, num, lod, { b, box, post, wire, flare, plaque, stone })
  else if (kind === 'market') market(b, num, lod)
  else if (kind === 'skywalk') skywalk(plan, lod, { b, box, wire, flare })
  else if (kind === 'signal') standard(plan, num, { b, box, wire, post, flare, plaque })
  else if (kind === 'ridge') {
    const color = style === 'suna' ? 0xbb7041 : stone
    const phase = rand(0, TAU)
    b.lathe(
      0,
      0,
      0,
      [
        [-6, 13],
        [1, 11.4],
        [5, 10.2],
        [17, 9],
        [18, 8.69],
        [22, 9.1],
        [30, 7.23],
        [31, 6.2],
        [35, 4.53],
        [37, 2.1],
      ],
      color,
      CLIFF,
      near ? 29 : 12,
      (p, a, j) => {
        const r =
          1 + 0.088 * sin(5 * a + phase) + 0.082 * cos(8 * a + 0.36 * j) + 0.058 * sin(a * 13 + 0.2 * j)
        p.x = p.x * r + 1.74 * sin(phase + j * 0.37)
        p.z *= r
        p.y += 0.21 * p.x + 1.04 * cos(9 * a + 0.46 * j)
      },
    )
  } else if (kind === 'lantern' || kind === 'beacon') {
    post(0, -0.8, 0, 0.164, 5.09, beam)
    box(0.41, 4, 0, 1.56, 0.158, 0.15, wood, WOOD)
    wire([0, 3, 0], [0.82, 4, 0], 0.066)
    flare(0.911, 3.21, 0, 0.476)
    post(0, -0.33, 0, 0.35, 1.01, stone)
    post(0, 0.68, 0, 0.22, 0.123, bronze, METAL)
  } else
    civic({
      kind,
      num,
      style,
      b,
      body,
      tiles,
      accent,
      banner,
      stone,
      post,
      cyl,
      box,
      panes,
      entry,
      wire,
      eave,
      balcony,
      turned,
      flare,
      plaque,
      domestic,
      profile,
      detailed,
      near,
    })
  const geom = b.mesh(g, mat).geometry
  if (!geom.attributes.uv)
    geom.setAttribute('uv', new BufferAttribute(new Float32Array(2 * geom.attributes.position.count), 2))
  geom.computeBoundingBox()
  geom.computeBoundingSphere()
  seedGeometry(old)
  return geom
}
function civic({
  kind,
  num,
  style,
  b,
  body,
  tiles,
  accent,
  banner,
  stone,
  post,
  cyl,
  box,
  panes,
  entry,
  wire,
  eave,
  balcony,
  turned,
  flare,
  plaque,
  domestic,
  profile,
  detailed,
  near,
}) {
  const mark = [6, 8, 19, 21, 24, 10, 5, 16]
  // Each landmark faces the curved approach road. Recessed entries, balconies
  // and rings of attached wings preserve a deep silhouette even from above.
  const ring = (r, k, fn) => turned((i) => b.place(0, 0, r, 0, () => fn(i)), k)
  if (kind === 'arena') {
    for (let i = 0; i < 5; i++) {
      cyl(i * 2 - 2, 15 - i * 0.83, 4, i % 2 ? stone : body)
      cyl(i * 2 + 1.79, 15.46 - i * 0.83, 0.36, accent)
    }
    ring(14, 32, (i) => {
      post(0, -2, 0, 0.61, 10.48, tiles)
      if (i % 2 === 0) {
        post(0, 8.48, 0, 0.075, 6, beam)
        box(0.88, 13, 0, 1.77, 1.23, 0.08, i % 4 ? linen : accent, CLOTH)
      }
    })
    b.lathe(
      0,
      11,
      0,
      [
        [0, 15.9],
        [0.35, 16.3],
        [2.46, 12],
        [2.36, 9],
        [0.09, 15.83],
      ],
      tiles,
      ROOF,
      40,
    )
    entry(15, 14, 15)
  } else if (['school', 'hospital', 'court', 'fan', 'gate', 'bath'].includes(kind)) {
    // The collision lot is a drum, radius 7.22, with 10.6 x 9.42 wings.
    // Change the silhouette above grade while keeping cornices at the
    // three playable roof heights, and ornamental work on the same LOD.
    const sides = [-1, 1],
      cloud = style === 'kumo',
      sea = style === 'kiri',
      sand = style === 'suna'
    const slate = 0x293950,
      red = 0xa83422,
      rice = 0xf5dfb6,
      cream = 0xfff0cc
    const strip = (p, r, c, m = WOOD, k = 6) => b.pipe(p, r, c, m, detailed ? k : 4)
    const sidesAt = (fn) => {
      for (const s of sides) b.place(s * 10, 0, 0, 0, () => fn(s))
    }
    function badge(x, y, z, r, i, c) {
      // The ink atlas alternates cream and black glyphs. In particular 学 is
      // pale, so it needs a dark enamel backing rather than unpainted lime.
      const back = c ?? (i % 3 === 0 && i !== 0 ? 0x233349 : cream)
      b.place(x, y, z, [PI / 2, 0, 0], () => post(0, -0.353, 0, r, 0.353, back, 14, 32))
      b.ring(x, y, z + 0.013, r * 0.981, r * 0.981, r * 0.051, bronze, GOLD, near ? 32 : 16, 5)
      if (i !== null) sign(b, x, y, z + 0.024, r * 1.677, r * 1.677, i)
    }
    function sash(x, y, z, w, h, panels = 3, c = beam, glass = 0x253b49) {
      if (!near) return
      box(x, y, z, w + 0.285, h + 0.262, 0.138, c, WOOD)
      box(x, y, z + 0.102, w, h, 0.101, glass, glass === 0xffca65 ? LIGHT : GLASS)
      if (!detailed) return
      for (let i = 1; i < panels; i++) box(x + (i / panels - 0.5) * w, y, z + 0.191, 0.064, h, 0.091, c, WOOD)
      box(x, y + h * 0.181, z + 0.19, w, 0.071, 0.085, c, WOOD)
      box(x, y - h * 0.5 - 0.097, z + 0.15, w + 0.496, 0.119, 0.342, c, WOOD, 0.026)
    }
    function front(z, w, h, c, glazed = false) {
      box(0, h * 0.5, z, w + 0.64, h + 0.316, 0.362, beam, WOOD, 0.067)
      for (let s of sides) {
        const x = s * w * 0.249
        box(x, h * 0.5, z + 0.198, w * 0.488, h, 0.119, c, WOOD)
        if (glazed) sash(x, h * 0.568, z + 0.282, w * 0.411, h * 0.631, 4, c)
        else if (detailed) {
          for (let i = 0; i < 6; i++)
            box(x + ((i - 2.5) * w) / 13, h * 0.5, z + 0.276, 0.034, h * 0.973, 0.048, beam, WOOD)
          for (let j = 0; j < 4; j++)
            for (let k of [0.196, 0.818])
              b.ball(x + (j - 1.5) * w * 0.116, h * k, z + 0.353, 0.051, 0.056, 0.041, bronze, METAL, 6)
        }
        if (near) {
          for (let t of [0.181, 0.818]) box(x, h * t, z + 0.29, w * 0.491, 0.149, 0.112, beam, WOOD)
          box(s * 0.174, h * 0.442, z + 0.381, 0.087, 0.624, 0.154, bronze, METAL)
        }
      }
      for (let k = 0; k < 2; k++)
        box(
          0,
          0.091 + 0.129 * k,
          z + 0.488,
          w + 1.689 - k * 0.711,
          0.161,
          1.574 - 0.626 * k,
          stone,
          TILE,
          0.047,
        )
    }
    function rail(y, z, w, c = wood, h = 1.043) {
      box(0, y, z - 0.39, w + 0.631, 0.287, 1.347, beam, WOOD)
      if (!near) return
      for (let H of [0.186, h]) box(0, y + H, z, w + 0.323, 0.129, 0.143, c, WOOD)
      const n = Math.ceil(w / (detailed ? 0.423 : 1.393))
      for (let i = 0; i <= n; i++) {
        const thick = !(i % 5) || i === n
        const x = (i / n - 0.5) * w
        box(x, y + h * 0.526, z, thick ? 0.144 : 0.059, h + 0.12, thick ? 0.171 : 0.079, c, WOOD)
        if (thick) box(x, y + h + 0.088, z, 0.213, 0.124, 0.216, bronze, METAL)
      }
    }
    // Japanese hip-and-gable roofs with deep exposed rafters, curved hips,
    // ridge end caps and, on the larger halls, a transverse entrance gable.
    function hip(y, w, d, h, c, sweep = 0.717, rich = false) {
      const l = rich ? 0.74 : 0.596
      const roofPt = (x, t, q) =>
        V(
          x * w * (1 - t * (1 - l)),
          y + h * (0.472 * t + 0.528 * t * t) + sweep * (1 - t) * x ** 4,
          q * d * (1 - t),
        )
      const count = detailed ? (rich ? 16 : 12) : near ? 9 : 6
      for (let q of sides) {
        const rows = array(near ? 6 : 4, (k) =>
          array(count + 1, (i) => roofPt((2 * i) / count - 1, k / (near ? 5 : 3), q)),
        )
        b.skin(rows, c, ROOF, true, false)
        strip(rows[0], 0.243, c, ROOF)
        if (near)
          strip(
            rows[0].map((p) => p.clone().add(V(0, -0.218, 0))),
            0.133,
            beam,
          )
        if (detailed) {
          for (let i = 0; i <= count; i += rich && q === 1 ? 1 : 2) {
            strip(
              rows.map((row) => row[i]),
              rich ? 0.096 : 0.069,
              tint(c, 1.177),
              ROOF,
              5,
            )
            if (rich) post(rows[0][i].x, rows[0][i].y - 0.392, d * q, 0.113, 0.113, bronze, METAL, 6)
          }
        }
        const end = array(rows.length, (j) => {
          const t = j / (rows.length - 1)
          return [-1, 0, 1].map((s) => roofPt(q, t, s).add(V(0, -0.677 * (1 - t) * (1 - Math.abs(s)), 0)))
        })
        b.skin(end, c, ROOF, true, false)
        if (near) {
          for (let k of [0, 2])
            strip(
              end.map((row) => row[k]),
              0.171,
              c,
              ROOF,
            )
          for (let i = -3; i <= 3; i++)
            box(q * w * 0.796, y + 0.219, i * 0.226 * d, 1.833, 0.203, 0.232, beam, WOOD)
        }
        if (rich) {
          strip(
            [
              V(q * w * l, y + h, 0),
              V(q * (w * l + 0.498), y + h + 0.223, 0),
              V(q * (w * l + 0.671), y + h + 0.834, 0),
            ],
            0.189,
            bronze,
            GOLD,
          )
        }
      }
      box(0, y + h, 0, 2 * w * l + 0.844, 0.387, 0.506, c, ROOF, 0.079)
      box(0, y - 0.211, 0, w * 1.797, 0.329, d * 1.813, beam, WOOD, 0.097)
    }
    function gable(x, y, z, w, h, d, c, curved = false) {
      const peak = (u) =>
        curved
          ? h * (0.121 + 0.879 * Math.cos((Math.abs(u) * PI) / 2) ** 3)
          : h * (1 - Math.abs(u)) ** 1.37 + 0.364 * u ** 6
      const arch = array(29, (i) => V(x + (i / 14 - 1) * w, y + peak(i / 14 - 1), z))
      const surface = arch.map((p) => [p, p.clone().add(V(0, 0.387, -d))])
      b.skin(surface, c, ROOF, true, false)
      b.skin(
        arch.map((p) => [V(p.x, y - 0.393, z - 0.286), V(p.x, p.y, z - 0.286)]),
        body,
        0,
        false,
        false,
      )
      strip(arch, 0.221, c, ROOF, 9)
      strip(
        arch.map((p) => p.clone().add(V(0, -0.258, -0.032))),
        0.122,
        bronze,
        GOLD,
      )
      box(x, y - 0.308, z - 0.252, 2 * w, 0.357, 0.351, beam, WOOD)
      if (detailed) {
        for (let j = 1; j < 28; j++) {
          strip(surface[j], 0.059, tint(c, 1.21), ROOF, 5)
          const p = arch[j]
          box(p.x, y + (p.y - y) * 0.5 - 0.175, z - 0.199, 0.113, p.y - y, 0.218, wood, WOOD)
        }
      }
    }
    function deck(y, w, d, c) {
      const h = y + 1.998
      box(0, h * 0.5 - 1.998, 0, 2 * w, h, 2 * d, c, 0, 0.131)
      box(0, 0.173, 0, 2 * w + 0.2, 0.681, 2 * d + 0.213, stone, 0, 0.09)
    }
    function faces(w, d, fn) {
      for (let k = 0; k < 4; k++) b.place(0, 0, 0, k * PI * 0.5, () => fn(k % 2 ? d : w, k % 2 ? w : d, k))
    }
    function gallery(y, w, d, c, panel, lit = false) {
      faces(w, d, (W, D, q) => {
        if (!near && q !== 0) return
        const count = W > 5.512 ? 5 : 3,
          step = (W * 2 - 0.151) / count
        for (let j = 0; j < count; j++) {
          const x = step * (j + 0.5 - count * 0.5)
          if (q === 0 && Math.abs(x) < 0.1 && y < 1) continue
          sash(
            x,
            y + 1.819,
            D + 0.092,
            step - 0.51,
            2.184,
            panel,
            c,
            lit && (j + q) % 3 !== 0 ? 0xffca65 : 0x263645,
          )
        }
        if (detailed)
          for (let i = 0; i <= count; i++)
            box((i - count * 0.5) * step, y + 1.757, D + 0.057, 0.168, 3.664, 0.152, c, WOOD)
      })
    }
    function streamers(z, y, q, c) {
      if (!near) return
      for (let s of sides) {
        const x = q * s
        wire([x - 1.127, y, z], [x + 1.127, y, z], 0.086, bronze, METAL)
        const rows = array(12, (i) =>
          array(8, (j) => {
            const t = i / 11,
              u = j / 7 - 0.5
            return V(
              x + u * 1.504 + 0.133 * sin(t * 4.74),
              y - t * 4.258,
              z + 0.213 * sin(t * 7.221) + 0.086 * cos(j * 1.784),
            )
          }),
        )
        b.skin(rows, (i, j) => (j === 1 || j === 9 ? rice : c), CLOTH, false, false)
        for (let t of [0, 1])
          strip(
            rows.map((row) => row.at(t ? -1 : 0)),
            0.038,
            bronze,
            METAL,
          )
      }
    }
    if (kind === 'school') {
      const c = cloud ? 0xa73b1f : sea ? 0x285264 : 0xa33524
      const colour = cloud ? 0xf9eac1 : sea ? 0xc2dcdb : 0xf0cd91
      // A row of large classroom windows on either side of the schoolhouse.
      sidesAt((s) => {
        deck(7.197, 5.193, 4.561, colour)
        for (let j = 0; j < 2; j++) {
          const y = j * 3.558
          if (near)
            faces(5.193, 4.561, (w, d, k) => {
              if (k === 0) {
                sash(0, y + 1.921, d + 0.038, w * 1.726, 2.246, 10, wood, j ? 0x2d4556 : 0x415558)
                box(0, y + 3.291, d + 0.32, w * 1.988, 0.205, 0.817, c, WOOD)
              } else if (k !== 2 || detailed) sash(0, y + 1.921, d + 0.074, w * 1.531, 1.83, 6)
            })
          box(0, y + 0.282, 0, 10.698, 0.244, 9.546, c, WOOD)
          if (detailed) for (let k = -2; k <= 2; k++) post(k * 2.381, y, 4.854, 0.132, 3.657, c)
        }
        if (sea) {
          box(0, 7.551, 0, 11.412, 0.716, 10.188, tiles, METAL, 0.296)
          for (let i = 0; i < 4; i++)
            post(3.132 * s + i * 0.357, 7.116, -1, 0.116, 3.671 - 0.451 * i, bronze, METAL)
        } else hip(7.197, 6.158, 5.371, 1.859, c, 0.642)
        if (detailed) {
          box(s * 1.611, 1.636, 5.087, 3.841, 2.127, 0.317, wood, WOOD)
          box(s * 1.611, 1.636, 5.274, 3.487, 1.823, 0.112, 0x303f40, 14)
          for (let i = 0; i < 5; i++) {
            const x = s * 1.611 + (i - 2) * 0.652,
              y = 1.614 + 0.176 * cos(i * 4.29)
            b.place(x, y, 5.348, [0, 0, 0.051 * sin(i)], () => {
              box(0, 0, 0, 0.602, 1.212, 0.033, linen, CLOTH)
              for (let j = 0; j < 8; j++)
                box(0, 0.438 - j * 0.118, 0.022, 0.25 + 0.188 * sin(i * 2.677 + j), 0.041, 0.014, ink, 14)
            })
          }
        }
      })
      cyl(-2, 7.159, 12.77, colour)
      for (let i = 0; i < 3; i++) {
        cyl(3.52 * i, 7.333, 0.312, c, WOOD)
        panes(1.913 + 3.52 * i, 7.166, 16, 2.012, 1.992)
      }
      eave(10.557, 8.884, 2.933, c)
      cyl(12, 4.013, 4.296, colour)
      panes(14.506, 4.034, 12, 2.154, 1.371)
      cyl(12.611, 4.497, 0.296, c, WOOD)
      if (cloud) eave(16.147, 5.612, 2.973, c)
      else hip(16.041, 4.861, 4.672, 2.637, c, 0.527, true)
      if (near) {
        post(-2.436, 17, -1.876, 0.096, 5.388, beam)
        b.skin(
          array(10, (j) =>
            [1, 0].map((k) =>
              V(
                -2.436 + j * 0.333,
                20.229 + 1.843 * k + 0.221 * cos(j * 0.744),
                -1.876 + 0.261 * sin(j * 0.831),
              ),
            ),
          ),
          c,
          CLOTH,
          true,
          false,
        )
        for (let s of sides) {
          post(s * 3.887, -0.457, 6.277, 0.369, 5.182, c)
          post(s * 3.887, -0.102, 6.277, 0.468, 0.89, stone)
          flare(s * 3.132, 3.395, 7.414, 0.45)
        }
        rail(4.657, 7.49, 8.467, c)
      }
      box(0, 4.289, 6.773, 9.076, 0.483, 3.698, c, ROOF, 0.102)
      front(7.003, 4.934, 3.683, wood, true)
      badge(0, 7.977, 7.741, 2.173, 33, sea ? 0x134453 : 0x772519)
      streamers(5.414, 10, 5.328, c)
    } else if (kind === 'hospital') {
      const white = 0xeaeae1,
        c = 0x356e76,
        redCross = 0xd12823
      function ward(r, floors) {
        const H = floors * 3.722
        cyl(-2, r, H + 2, white)
        for (let i = 0; i < floors; i++) {
          const y = i * 3.722
          cyl(y + 0.55, r + 0.172, 2.392, 0x284851, GLASS)
          cyl(y + 0.388, r + 0.313, 0.357, c, METAL)
          cyl(y + 2.931, r + 0.184, 0.783, white, METAL)
          if (near)
            turned(
              (j) => {
                box(0, y + 1.922, r + 0.101, 0.154, 2.641, 0.387, white, METAL)
                if (detailed) box(0.666, y + 2.307, r + 0.172, 1.381, 0.059, 0.172, white, METAL)
              },
              detailed ? 28 : 16,
            )
        }
        cyl(H - 0.117, r + 0.431, 0.614, white, METAL)
        cyl(H + 0.414, r + 0.377, 0.294, c, METAL)
        cyl(H + 0.691, r * 0.786, 0.69, stone)
      }
      if (sand) {
        b.lathe(
          0,
          21,
          0,
          [
            [0, 7.34],
            [1, 7.611],
            [3, 6.739],
            [5, 4.334],
            [5.16, 1.118],
          ],
          0xdab571,
          0,
          near ? 24 : 12,
        )
      } else {
        cyl(22.495, 5.312, 3.021, white)
        cyl(25.379, 5.477, 0.47, c, METAL)
      }
      ward(7.22, 6)
      sidesAt((s) => {
        ward(5.028, 2)
        if (near) {
          for (let i = -1; i <= 1; i++) {
            const x = i * 1.938
            box(x, 9.226, 0, 1.746, 1.29, 1.982, white, METAL, 0.157)
            for (let j = 0; j < 6; j++) box(x, 8.893 + j * 0.139, 1.036, 1.434, 0.078, 0.073, dark, METAL)
          }
          for (let j = 0; j < 4; j++) post(s * (3.25 + 0.371 * j), 0.137, 3.662, 0.123, 7.814, c, METAL)
        }
        box(s * 1.661, 4.573, 5.201, 2.14, 2.19, 0.44, white, 14, 0.164)
        for (let k = 0; k < 2; k++)
          box(s * 1.661, 4.573, 5.471, k ? 0.496 : 1.55, k ? 1.55 : 0.496, 0.121, redCross, METAL)
      })
      front(7.166, 5.223, 3.235, c, true)
      for (let s of sides) {
        post(s * 4.771, -0.557, 7.033, 0.268, 4.617, c, METAL)
        wire([s * 4.77, 3.911, 8.082], [s * 3.823, 6.144, 5.956], 0.085, bronze, METAL)
      }
      box(0, 3.947, 6.511, 11.734, 0.463, 4.794, white, METAL, 0.214)
      box(0, 3.878, 6.573, 11.793, 0.152, 4.824, c, METAL)
      badge(0, 10.063, 7.709, 3.185, null, white)
      for (let k = 0; k < 2; k++)
        box(0, 10.063, 7.945, k ? 1.463 : 4.646, k ? 4.646 : 1.463, 0.371, redCross, 14, 0.083)
      if (near)
        for (let j of [0, 1, 2]) {
          post(-3.13 + j, 24.731, -2.14, 0.073, 4.161 + j * 1.523, beam, METAL)
          post(-3.13 + j, 28.831 + j * 1.523, -2.14, 0.09, 0.231, redCross, LIGHT)
        }
    } else if (kind === 'court') {
      // A raised shōin complex. Deep verandas face a pale stepped entrance.
      const c = cloud ? 0x9a3321 : style === 'leaf' ? slate : tiles
      sidesAt((s) => {
        deck(5.684, 5.309, 4.121, rice)
        gallery(0.811, 5.309, 4.12, beam, 7)
        rail(0.572, 5.02, 10.432)
        hip(5.612, 6.314, 5.517, 3.299, c, 0.861, true)
        if (near)
          for (let i = -2; i <= 2; i++) {
            post(i * 2.513, 0.383, 4.882, 0.151, 5.297, wood)
            box(i * 2.513, 4.979, 4.812, 0.816, 0.311, 0.814, beam, WOOD)
          }
        if (detailed) grove(b, s * 2.762, 0, 6.532, 4.33, false, true)
      })
      deck(8.341, 6.413, 5.851, rice)
      gallery(1.318, 6.413, 5.851, beam, 7)
      gallery(4.637, 6.413, 5.851, beam, 6)
      hip(8.221, 8.684, 7.995, 3.768, c, 1.123, true)
      if (cloud) {
        b.place(0, 10.387, 0, 0, () => {
          cyl(0, 5.273, 5.341, 0xf5ebca)
          panes(2.861, 5.272, 13, 2.747, 1.431)
          cyl(1.151, 5.854, 0.517, red, WOOD)
          cyl(4.794, 5.793, 0.493, bronze, METAL)
          eave(5.308, 6.783, 3.374, c)
          if (near)
            for (let k = 0; k < 5; k++) post(0, 8.678 + 0.521 * k, 0, 0.761 - 0.091 * k, 0.181, bronze, METAL)
        })
      } else
        b.place(0, 10.076, 0, 0, () => {
          deck(5.391, 4.644, 4.716, rice)
          gallery(0.935, 4.643, 4.716, beam, 5)
          rail(0.538, 5.19, 9.881)
          hip(5.213, 6.531, 6.317, 3.642, c, 0.943, true)
        })
      front(6.068, 5.443, 5.136, beam, true)
      for (let s of sides) {
        post(s * 3.821, -0.411, 7.041, 0.399, 6.046, beam)
        post(s * 3.821, 0.317, 7.041, 0.511, 0.263, bronze, METAL)
        flare(s * 3.411, 4.153, 8.212, 0.497)
        if (near)
          for (let j = 0; j < 4; j++)
            box(
              s * (3.556 + 0.191 * j),
              4.664 + 0.277 * j,
              7.324,
              0.821 + j * 0.318,
              0.313,
              1.477 + 0.193 * j,
              wood,
              WOOD,
            )
      }
      gable(0, 5.409, 8.836, 5.188, 3.481, 3.672, c)
      if (style === 'leaf') {
        badge(0, 6.592, 8.889, 1.297, null, cream)
        const curve = array(28, (i) => {
          const a = (i / 27) * TAU
          return V(0.841 * sin(a) * (0.779 - 0.411 * cos(a)) - 0.172 * cos(a), 6.539 + 0.939 * cos(a), 8.948)
        })
        strip(curve, 0.094, ink, 14)
        strip(
          array(12, (j) => V(0.24 * cos((TAU * j) / 14), 6.311 + 0.273 * sin((TAU * j) / 14), 8.949)),
          0.084,
          ink,
          14,
        )
      } else badge(0, 6.565, 8.888, 1.303, 4)
    } else if (kind === 'fan') {
      // Inward-facing clan houses join a high, slate-blue gable. The red
      // fan has its own outline and curved division, clear of the balconies.
      const c = 0x2b3853
      sidesAt((s) => {
        deck(6.936, 5.311, 4.496, 0xd7d3c3)
        gallery(3.061, 5.312, 4.487, c, 6)
        hip(6.851, 5.997, 5.313, 2.447, c, 0.539)
        faces(5.311, 4.514, (w, d, q) => {
          box(0, 1.562, d, 2 * w, 0.527, 0.183, c, WOOD)
          box(0, 0.481, d + 0.062, 2 * w, 1.47, 0.278, beam, WOOD)
          if (near)
            for (let j = -7; j <= 7; j++) box((j * w) / 7, 1.286, d + 0.158, 0.181, 2.571, 0.134, wood, WOOD)
        })
        if (near) {
          for (let j = -1; j <= 1; j++) post(j * 4.634, -0.123, 4.723, 0.141, 7, c)
          b.place(s * 1.63, 0, 0, 0, () => front(4.617, 2.951, 3.211, c))
        }
      })
      deck(11.461, 6.374, 5.443, 0xe3ded3)
      gallery(3.752, 6.372, 5.46, beam, 6)
      gallery(7.359, 6.372, 5.46, beam, 6)
      hip(11.478, 7.813, 6.471, 7.317, c, 0.899, true)
      gable(0, 11.37, 7.432, 7.48, 7.191, 6.336, c)
      box(0, 9.994, 5.788, 7.611, 12.131, 1.208, 0x273148, WOOD, 0.091)
      for (let s of sides) {
        box(s * 3.873, 8.422, 6.328, 0.372, 9.386, 0.461, beam, WOOD)
        post(s * 4.533, -0.284, 6.319, 0.426, 6.013, c)
        flare(s * 3.923, 4.27, 7.731, 0.461)
      }
      front(6.519, 6.173, 4.752, 0x543329)
      hip(5.196, 6.993, 7.482, 2.117, c, 0.39)
      box(0, 9.886, 6.837, 5.988, 7.487, 1.343, c, WOOD, 0.132)
      badge(0, 10.862, 7.783, 3.226, null, cream)
      box(0, 7.478, 7.643, 0.991, 3.128, 0.162, cream)
      const cap = array(37, (i) => {
        const a = i / 36,
          theta = -0.303 + (PI + 0.606) * a
        return [
          V(3.049 * cos(theta), 10.862 + 3.049 * sin(theta), 7.938),
          V(3.049 * cos(theta), 9.936 + 1.138 * sin(PI * a), 7.938),
        ]
      })
      b.skin(cap, 0xbc2426, 14, false, false)
      strip(
        cap.map((r) => r[1]),
        0.081,
        dark,
        14,
      )
    } else if (kind === 'bath') {
      // Folding shutters, a wave-shaped karahafu, a split indigo curtain
      // and a tall brick chimney distinguish the bathhouse from the palace.
      const c = 0x683733,
        pineGreen = 0x315756
      sidesAt((s) => {
        deck(6.802, 5.279, 4.56, 0xcc874d)
        gallery(2.937, 5.28, 4.558, c, 6, true)
        rail(3.283, 5.336, 10.573, red)
        hip(6.782, 6.092, 5.82, 2.476, pineGreen, 0.568)
        for (let j = -1; j <= 1; j++) flare(j * 3.312, 2.351, 5.142, 0.497)
        if (near) {
          for (let i = -3; i <= 3; i++)
            box(i * 1.469, 1.634, 4.811, 1.44, 2.838, 0.154, i % 2 ? beam : c, WOOD)
          const x = s * 1.328
          post(x, 0.037, 6.124, 1.445, 0.871, wood, WOOD, 22)
          post(x, 0.896, 6.124, 1.331, 0.072, 0x6ab8b6, WATER, 22)
          for (let y of [0.233, 0.733]) post(x, y, 6.124, 1.477, 0.069, ink, METAL, 22)
          wire([x, 2.012, 4.512], [x, 1.771, 5.916], 0.14, 0x799147, WOOD)
          wire([x, 1.76, 5.918], [x, 0.951, 5.981], 0.087, 0x90d1d6, WATER)
        }
      })
      deck(9.741, 6.719, 5.84, 0xebaa65)
      gallery(5.522, 6.717, 5.836, red, 6, true)
      rail(5.719, 6.618, 13.441, red)
      hip(9.741, 8.413, 7.434, 3.396, pineGreen, 0.727, true)
      b.place(0, 11.252, 0, 0, () => {
        deck(4.811, 4.339, 3.924, c)
        gallery(0.482, 4.341, 3.929, c, 5, true)
        hip(4.556, 5.671, 5.194, 3.194, red, 0.799, true)
      })
      for (let k = 0; k < 2; k++) {
        const x = -10.842 + 2.664 * k,
          h = k ? 15.141 : 22.244,
          r = k ? 0.644 : 1.017
        b.lathe(
          x,
          4,
          -2.341,
          [
            [0, r * 1.623],
            [h - 5.144, r],
            [h - 4, r * 1.153],
          ],
          0xa6593a,
          0,
          near ? 18 : 9,
        )
        for (let i = 0; i < 6; i++)
          post(x, h - 0.433 - i * 1.791, -2.341, r * (1.164 + 0.041 * i), 0.188, ink, METAL, 15)
        post(x, h, -2.341, r * 1.23, 0.274, bronze, METAL, 15)
        post(x, h + 0.244, -2.341, r * 0.844, 0.04, ink, METAL, 15)
        if (detailed)
          for (let j = 0; j < 12; j++) {
            const y = 8.186 + j * 0.766
            if (y >= h - 0.658) break
            box(x, y, -2.201 + r * 1.433, 0.811, 0.054, 0.106, ink, METAL)
            for (let s of sides) box(x + 0.361 * s, y, -2.221 + r * 1.245, 0.071, 0.824, 0.322, ink, METAL)
          }
      }
      front(6.317, 6.189, 4.216, wood)
      for (let s of sides) {
        post(s * 4.213, -0.572, 7.114, 0.324, 5.294, red)
        flare(s * 3.776, 3.282, 8.165, 0.618)
      }
      gable(0, 4.44, 8.965, 5.887, 4.147, 4.016, red, true)
      badge(0, 5.957, 8.971, 1.691, 13)
      for (let j = -3; j <= 3; j++) {
        const cloth = array(8, (i) =>
          array(6, (k) =>
            V(
              j * 0.871 + (k / 5 - 0.5) * 0.844,
              4.189 - 0.288 * i + 0.043 * cos(j * 0.769),
              7.498 + 0.102 * sin(k * 1.421 + j) + 0.251 * (i / 7) ** 3,
            ),
          ),
        )
        b.skin(cloth, 0x223758, CLOTH, false, false)
        if (near) strip(cloth.at(-1), 0.029, rice, CLOTH, 5)
      }
      if (near) {
        for (let s of sides) {
          for (let i = 0; i < 8; i++) box(s * (4.43 + 0.288 * i), 2.266, 5.951, 0.121, 4.292, 0.216, c, WOOD)
          box(s * 5.502, 2.731, 6.183, 1.554, 2.142, 0.177, wood, WOOD, 0.081)
          plaque(s * 5.502, 2.727, 6.363, 10, 0.841)
        }
        for (let j = 0; j < 12; j++) flare(-6.024 + 1.095 * j, 8.439, 6.437, 0.286)
      }
    } else {
      // Fortified gate. The massive leaves are closed where the city wall
      // is solid in the movement model, with the old joins and braces proud.
      const c = sand ? 0xb9703b : stone,
        metal = sand ? 0x306564 : 0x343338
      sidesAt((s) => {
        b.lathe(
          0,
          -3,
          0,
          [
            [0, 6.127, 5.643],
            [5, 5.683, 5.11],
            [10.842, 4.693, 4.477],
            [11.111, 5.344, 4.989],
            [12.041, 5.344, 4.989],
          ],
          c,
          CLIFF,
          near ? 16 : 9,
          (p, a, k) => {
            p.x *= 1 + 0.044 * cos(a * 5)
            p.z *= 1 + 0.038 * sin(a * 7)
          },
          false,
        )
        for (let i = 0; i < 3; i++) post(0, 1.141 + i * 3.257, 0, 5.67 - 0.067 * i, 0.431, metal, METAL, 16)
        for (let j = 0; j < 10; j++)
          b.place(0, 0, 0, (j * TAU) / 10, () => box(0, 9.702, 4.53, 1.851, 1.452, 1.143, c, 0, 0.15))
        if (near) {
          for (let i = -2; i <= 2; i++) box(i * 1.417, 5.431, 4.776 - 0.113 * i * i, 0.372, 2.008, 0.282, ink)
          post(s * 2.041, 8, 1.685, 0.158, 6.334, wood)
          box(s * 2.041, 13.826, 1.983, 2.313, 0.127, 0.211, wood, WOOD)
          box(s * 2.041, 12.269, 2, 2.051, 3.126, 0.049, banner, CLOTH)
          badge(s * 2.041, 12.271, 2.052, 0.78, 20)
        }
      })
      cyl(-2, 7.215, 13.861, c)
      const w = 5.712
      for (let j = -9; j <= 9; j++) {
        const x = j * 0.601
        box(x, 4.939, 6.487, 0.587, 10.032, 1.442, tint(wood, 1.238 + 0.135 * sin(j * 6.817)), WOOD, 0.049)
      }
      for (let s of sides) {
        box(s * 5.813, 5.231, 5.894, 1.453, 10.81, 3.411, metal, METAL, 0.119)
        box(s * 0.209, 5.122, 7.411, 0.326, 10.33, 0.241, ink, METAL)
        for (let j = 0; j < 4; j++) {
          const y = 0.991 + j * 2.561
          box(s * 2.697, y, 7.462, 4.951, 0.484, 0.194, metal, METAL, 0.048)
          if (near)
            for (let i = 0; i < 7; i++)
              b.ball(s * (0.611 + i * 0.706), y, 7.589, 0.095, 0.095, 0.084, bronze, METAL, 7)
        }
        b.ring(s * 1.761, 5.351, 7.851, 0.721, 0.766, 0.139, bronze, METAL, 23, 6)
        box(s * 1.761, 6.087, 7.639, 0.669, 0.531, 0.437, bronze, METAL, 0.067)
        flare(s * 5.718, 7.767, 7.911, 0.597)
      }
      box(0, 10.369, 5.912, 14.191, 0.967, 4.911, metal, METAL, 0.159)
      b.place(0, 10.972, 0, 0, () => {
        deck(2.931, 7.038, 4.985, body)
        sash(0, 1.613, 5.056, 11.781, 1.644, 24)
        rail(0.067, 5.861, 14.119)
        if (sand) {
          box(0, 3.187, 0, 15.711, 0.611, 11.616, metal, METAL, 0.151)
          b.lathe(
            0,
            3.436,
            0,
            [
              [0, 6.461, 4.577],
              [1.113, 5.995, 4.062],
              [1.656, 4.062, 2.763],
              [1.968, 1.429, 1.028],
            ],
            0xb96332,
            0,
            22,
          )
          for (let s of sides)
            for (let k = 0; k < 3; k++)
              post(s * (5.284 + k * 0.741), 3.103, 4.491, 0.176, 2.55 - k * 0.493, metal, METAL)
        } else if (style === 'iwa') {
          box(0, 3.146, 0, 15.711, 0.886, 11.616, metal, METAL, 0.112)
          for (let i = -4; i <= 4; i++) box(i * 1.717, 4.229, 5.187, 1.121, 1.413, 1.143, c, 0, 0.13)
        } else hip(2.917, 8.612, 6.331, 2.244, tiles, 0.621, true)
      })
      badge(0, 10.439, 8.484, 1.836, 20)
    }
  } else if (kind === 'shrine' || kind === 'garden') {
    for (let j = 0; j < 5; j++) {
      const r = 6 - j * 0.68
      cyl(j * 5 - 1.42, r, 6.56, j % 2 ? accent : body)
      panes(j * 5 + 1.34, r, 10, 1.97, 1.41)
      eave(j * 5 + 3.46, r + 2.73, 2.42)
    }
    entry(6.11, 6, 31)
    post(0, 25.25, 0, 0.137, 6, bronze, GOLD)
    for (let i = 0; i < 6; i++) post(0, 26 + i * 0.59, 0, 1.018 - i * 0.121, 0.253, bronze, GOLD, 16)
    for (const s of [-1, 1]) {
      post(s * 4.4, -0.79, 12, 0.442, 10.41, 0xa2331b)
      post(s * 4.4, 0, 12, 0.54, 1.82, ink)
      if (near) grove(b, s * 10.9, 0.05, 8, 6.8, kind === 'garden')
    }
    for (let i = 0; i < 3; i++)
      b.pipe(
        array(21, (j) => V((j - 10) * 0.692, 7.48 + i * 0.8 + 0.71 * ((j - 10) / 10) ** 4, 12)),
        i === 2 ? 0.445 : 0.284,
        i === 2 ? ink : 0xb5351b,
        WOOD,
        8,
      )
    plaque(0, 8, 12.41, 4)
  } else if (kind === 'light' || kind === 'sky' || kind === 'spire' || kind === 'mill') {
    const h = kind === 'mill' ? 17 : kind === 'sky' ? 51 : kind === 'light' ? 32 : 44
    b.lathe(
      0,
      -3,
      0,
      [
        [0, 8],
        [4, 7.4],
        [h * 0.46, 5.63],
        [h, 3.57],
        [h + 3, 4.24],
      ],
      body,
      0,
      24,
    )
    for (let i = 1; i < h / 4; i++) {
      const r = 7.6 - (4 * i * 4) / h
      cyl(i * 4, r, 0.74, accent, METAL)
      panes(i * 4 - 1.89, r - 0.15, 8, 1.4, 1.09)
    }
    balcony(h, 5.4)
    cyl(h, 4.47, 5, kind === 'light' ? 0xffd989 : body, kind === 'light' ? LIGHT : 0)
    ring(4.66, 16, () => post(0, h, 0, 0.124, 5.61, wood))
    eave(h + 5, 6.4, 3.7)
    post(0, h + 7, 0, 0.155, 6.81, bronze, GOLD)
    if (kind === 'sky' || kind === 'spire') {
      cyl(h + 11, 1.9, 5.4, accent, METAL)
      for (let j = 0; j < 6; j++) cyl(h + 12 + j * 0.7, 2.3 - 0.22 * j, 0.27, bronze, METAL)
      post(0, h + 16, 0, 0.17, 9.57, bronze)
      ring(6.44, 6, () => post(0, -1, 0, 0.91, h * 0.55, stone, 0, 11))
    }
    if (kind === 'mill')
      b.place(0, h - 2, 7, 0, () => {
        b.ball(0, 0, 0, 1, 1, 1, bronze, METAL)
        for (let i = 0; i < 5; i++)
          b.place(0, 0, 0, [0, 0, (TAU * i) / 5 + 0.33], () => {
            box(0, 6, 0, 0.237, 12, 0.199, wood, WOOD)
            box(1.34, 7.8, 0, 2.48, 8.22, 0.16, linen, CLOTH)
            for (let j = 0; j <= 8; j++) box(1.26, 3.71 + j, 0, 2.73, 0.116, 0.27, wood, WOOD)
          })
      })
    entry(7.49, 7, 12)
  } else if (kind === 'forge' || kind === 'kiln' || kind === 'cistern') {
    const tall = kind === 'forge',
      liquid = kind === 'cistern'
    for (let j = -1; j <= 1; j++)
      b.place(j * 9.74, 0, Math.abs(j) * -4, 0, () => {
        const r = j ? 4.92 : 6.37,
          h = (j ? 0.72 : 1) * (liquid ? 18 : tall ? 27 : 13)
        b.lathe(
          0,
          0,
          0,
          [
            [-2, r],
            [h * 0.41, r * 1.03],
            [h * 0.64, r * 0.81],
            [h * 0.91, r * 0.56],
            [h, r * 0.49],
          ],
          j ? stone : body,
          liquid ? METAL : 0,
          24,
        )
        for (let i = 0; i < 5; i++)
          cyl(i * 2.6 + 0.81, r * (1.06 - 0.36 * ((i * 2.6) / h) ** 2), 0.36, accent, METAL)
        if (!liquid) {
          cyl(h, r * 0.42, h * 0.58, stone)
          for (let i = 0; i < 5; i++) cyl(h + i * h * 0.13, r * 0.459, 0.48, beam, METAL)
          box(0, 1.61, r + 0.09, 2.3, 3.2, 0.34, 0xf65218, LIGHT, 0.147)
          for (let u = -2; u <= 2; u++) box(u * 0.412, 1.55, r + 0.36, 0.092, 3.17, 0.142, ink, METAL)
        } else {
          cyl(h, r + 0.34, 6.91, accent, METAL)
          eave(h + 6.86, r + 1.42, 3.61)
          ring(r + 0.21, 12, () => post(0, -2, 0, 0.216, h + 3, wood))
        }
      })
    for (const s of [-1, 1])
      for (let q = 0; q < 3; q++) {
        const x = s * (4.4 + q * 0.97),
          h = 8 + q * 1.76
        b.pipe(
          [V(x, -1, 5), V(x, h, 5), V(x, h + 1.37, 4.6), V(x, h + 2.1, 3.16), V(x, h + 2.1, -3)],
          0.356,
          bronze,
          METAL,
          10,
        )
      }
  } else if (kind === 'crane') {
    for (const s of [-1, 1]) {
      for (const z of [-3, 3]) wire([s * 6, 0, z], [s * 1.28, 27, 0], 0.49, accent, METAL)
      wire([0, 24, 0], [s * 13, 18, 0], 0.15, ink)
      wire([s * 13, 18, 0], [s * 13, 6, 0], 0.076, ink)
      box(s * 13, 5, 0, 3.18, 2.38, 2.66, wood, WOOD, 0.062)
      for (let i = 0; i < 10; i++) wire([s * i * 1.35, 17, 0], [s * (i + 1) * 1.35, 19, 0], 0.094, ink)
    }
    for (let i = 0; i < 9; i++) box(0, 2.89 * i, 0, 12 - 1.04 * i, 0.31, 1.16, accent, METAL)
    box(0, 18, 0, 29, 1.53, 1.94, bronze, METAL)
    box(0, 15, 0, 5.2, 4.14, 4.1, accent, METAL)
    box(0, 15.18, 2.1, 4.93, 2.2, 0.13, dark, GLASS)
  } else {
    domestic(3, profile)
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++)
        b.place(s * (10 + j), 0, -5 + j * 7.26, -s * 0.59, () => {
          const c = j % 2 ? accent : banner
          for (const u of [-1, 1]) for (const v of [-1, 1]) post(u * 2.4, -0.38, v * 1.76, 0.102, 4.41, beam)
          box(0, 1.03, 1.45, 5.4, 1.31, 1.37, wood, WOOD)
          for (let i = -5; i <= 5; i++) {
            b.place(i * 0.52, 3.74, 0, [0.18, 0, 0], () =>
              box(0, 0, 0, 0.54, 0.11, 4.82, i % 2 ? c : linen, CLOTH),
            )
            if (detailed)
              b.ball(
                i * 0.44,
                1.92,
                1.61,
                0.224,
                0.255,
                0.19,
                kind === 'fish' ? 0xaad0cd : kind === 'artisan' ? bronze : j % 2 ? 0xa2b543 : 0xe37b2a,
                0,
                8,
              )
          }
          flare(2.35, 2.75, 2, 0.34)
          plaque(0, 3.04, 2.3, kind === 'fish' ? 27 : mark[j], 0.77)
        })
  }
}
