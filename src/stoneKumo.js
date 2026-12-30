import { doorway } from './doorways.js'
import {
  V,
  array,
  tint,
  rand,
  pick,
  abs,
  sin,
  cos,
  PI,
  TAU,
  mix,
  STONE,
  GOLD,
  WOOD,
  METAL,
  CLIFF,
  LIGHT,
  ROOF,
} from './geo.js'
import { moss, sides, ink, gold, wood } from './landmarkKit.js'

import { black, oxblood, bronze } from './stoneWorkshop.js'
import { cedar } from './conifers.js'
import { addMist } from './stoneTerrain.js'
const cinnabar = 0xc14924,
  saffron = 0xf5b852,
  cream = 0xf2e5cf,
  teal = 0x235661,
  slate = 0x31444c
function cloudHouses(S) {
  const { b, box, face, post, beam, course, disc, rail, light, door, medallion } = S
  // Deep overhanging rings stand proud of the glazed recesses. The wall
  // radius is specified at the middle of a facet, never at the corners.
  function annulus(y, r, h, count, wall, trim, fine, balcony = false, style = -1) {
    const pts = PI / count,
      ext = 1 / cos(pts),
      raw = r * ext,
      W = 2 * r * Math.tan(pts)
    const brim = raw + Math.min(1.62, (style === 2 ? 0.205 : style === 3 ? 0.083 : 0.144) * r)
    const cornice = style === 4 ? teal : style === 2 ? bronze : style === 1 ? slate : trim
    const reveal = style === 1 ? 0.296 : style === 4 ? 0.224 : 0.394
    const lintel = style === 3 ? 0.69 : 0.761
    const band = (profile, colors, m) =>
      b.lathe(0, y, 0, profile, (i, j) => colors[j], m, count, null, false, -pts)
    const H = h * 0.939
    band(
      [
        [0, raw * 0.893],
        [0.107 * h, raw],
        [reveal * h, raw],
        [(reveal + 0.035) * h, raw - 0.193],
        [(reveal + 0.052) * h, raw - 0.193],
        [lintel * h, raw - 0.193],
        [(lintel + 0.021) * h, raw],
        [H, raw],
        [h, raw * 0.944],
      ],
      [tint(wall, 0.72), wall, wall, trim, slate, slate, wall, wall, trim],
      STONE,
    )
    band(
      [
        [0.786 * h, raw - 0.018],
        [0.817 * h, brim - 0.042],
        [0.861 * h, brim],
        [0.94 * h, brim - 0.064],
        [h + 0.054, raw * 0.949],
      ],
      [style === 1 ? black : oxblood, trim, cornice, tint(cornice, 1.067), slate],
      14,
    )
    band(
      [
        [0.857 * h, brim + 0.023],
        [0.885 * h, brim + 0.023],
      ],
      [style === 3 ? cream : saffron, saffron],
      GOLD,
    )
    course(r, count, y, (q, a) => {
      const height = h * (lintel - reveal - 0.04),
        Y = h * (lintel + reveal + 0.041) * 0.5
      const pane = light()
      const shuttered = style >= 0 && (q + style) % 5 === 0
      if (shuttered) {
        face(0, Y, -0.123, W * 0.932, height, style % 2 === 0 ? tint(wall, 0.77) : trim, WOOD)
        for (let side of [-1, 1]) face(W * side * 0.17, Y, -0.089, W * 0.17, height * 0.63, pane)
      } else face(0, Y, -0.123, W * 0.932, height, pane)
      if (style === 1 || style === 4) {
        face(0, h * (reveal * 0.52), 0.011, W * 0.98, h * reveal * 0.316, tint(cornice, 1.31), METAL)
        if (q % 2) face(-W * 0.31, Y, -0.078, 0.147, height, bronze, METAL)
      }
      // Bronze inlay and framed apertures on the deep aprons,
      // visible under the suspended rings from the lower streets.
      if (style === 2 || (style === 0 && fine)) {
        const bandY = 0.213 * h
        face(0, bandY, 0.026, W * 0.973, 0.074 * h, tint(cornice, 0.681), WOOD)
        const p = (u, v) => V(u * W, bandY + v * h, 0.041)
        for (const sign of [-1, 1]) {
          b.face(
            p(sign * 0.37, 0),
            p(sign * 0.19, -0.028),
            p(sign * 0.1, 0),
            p(sign * 0.19, 0.028),
            bronze,
            METAL,
          )
        }
        b.face(p(-0.107, 0), p(0, -0.061), p(0.107, 0), p(0, 0.061), gold, GOLD)
      }
      if (style === 5 && q % 2) {
        face(0, 0.228 * h, 0.029, W * 0.764, 0.139 * h, slate, METAL)
        for (const t of [-1, 0, 1]) face(t * W * 0.211, 0.226 * h, 0.041, W * 0.167, 0.101 * h, teal)
      }
      if (style === 3 && q % 2 === 0) {
        face(0, 0.239 * h, 0.026, W * 0.69, 0.127 * h, slate, METAL)
        for (let t = -1; t <= 1; t++)
          face(0, 0.239 * h + t * 0.031 * h, 0.057, W * 0.654, 0.043, bronze, METAL)
      }
      face(W * 0.468, Y, -0.055, W * (style === 5 ? 0.214 : 0.133), height + 0.32, trim, WOOD)
      face(0, Y + 0.05 * h, -0.095, W * 0.945, h * 0.019, black, WOOD)
      if (q % 3 === 0 || fine) face(0, Y, -0.061, 0.079, height, slate, METAL)
      if (fine) {
        box(W * 0.44, Y, 0.018, 0.137, height + 0.52, 0.241, trim, WOOD)
        box(0, (reveal + 0.019) * h, 0.063, W * 0.994, 0.132, 0.376, trim, WOOD)
        for (let j of [-1, 1]) face(j * W * 0.24, Y, -0.034, 0.058, height, black, WOOD)
        if (q % 2 === 0) {
          const x = W * 0.42
          beam([x, 0.744 * h, 0], [x, 0.83 * h, brim - raw + 0.135], 0.132, oxblood, WOOD, 5)
          box(x, 0.869 * h, brim - raw + 0.065, 0.162, 0.137, 0.121, gold, GOLD)
        }
      }
    })
    if (balcony) {
      const R = raw + 1.516,
        Y = h * 0.317
      band(
        [
          [Y - 0.443, raw - 0.07],
          [Y - 0.174, R],
          [Y, R],
          [Y + 0.044, raw - 0.042],
        ],
        [slate, trim, trim, wood],
        WOOD,
      )
      for (let n of [0.268, 1.008]) rail(0, y + Y + n, 0, R - 0.121, R - 0.121, 0.081, oxblood, WOOD, count)
      course(R - 0.126, count, y + Y, () => {
        post(0, -0.116, 0, 1.266, 0.091, oxblood, WOOD, 6)
        if (fine) beam([0, -0.328, -0.252], [0, -1.167, -1.62], 0.107, wood, WOOD)
      })
    }
  }
  const caps = [
    [
      [0, 1],
      [0.23, 1.038],
      [0.39, 0.978],
      [0.68, 0.804],
      [0.882, 0.521],
      [1, 0.22],
    ],
    [
      [0, 1],
      [0.08, 1.035],
      [0.15, 1.01],
      [0.55, 0.448],
      [0.83, 0.383],
      [1, 0.16],
    ],
    [
      [0, 1],
      [0.22, 0.92],
      [0.32, 0.642],
      [0.62, 0.625],
      [0.72, 0.725],
      [1, 0.228],
    ],
    [
      [0, 1],
      [0.15, 1.047],
      [0.27, 1.024],
      [0.84, 0.591],
      [1, 0.38],
    ],
    [
      [0, 1],
      [0.21, 1.025],
      [0.317, 0.754],
      [0.79, 0.587],
      [0.89, 0.447],
      [1, 0.266],
    ],
    [
      [0, 1],
      [0.277, 0.95],
      [0.81, 0.476],
      [0.94, 0.39],
      [1, 0.19],
    ],
  ]
  function redCap(y, r, h, c, fine, style = 0) {
    const n = fine ? (style ? 32 : 44) : 18
    const p = caps[style].map(([a, b]) => [a * h, b * r])
    b.lathe(
      0,
      y,
      0,
      p,
      (i, j) =>
        j === 0
          ? slate
          : j === 1 && style % 2 === 0
            ? oxblood
            : j === 2 && style === 2
              ? cream
              : j === 3 && style === 4
                ? bronze
                : c,
      14,
      n,
    )
    if (fine)
      course(0, style ? 16 : 22, y, (i) => {
        b.pipe(
          p.map(([v, u]) => V(0, v + 0.061, u + 0.057)),
          i % 2 ? 0.082 : 0.112,
          i % 2 ? tint(c, 0.73) : bronze,
          METAL,
          5,
        )
      })
    post(0, y + h - 0.17, 0, 0.51, r * 0.256, slate, METAL, n)
    post(0, y + h + 0.32, 0, 0.164, r * 0.213, gold, GOLD, n)
  }
  function antenna(x, y, z, h, k = 1) {
    post(x, y, z, h, 0.129 * k, slate, METAL, 7)
    for (let f of [0.51, 0.694, 0.843]) {
      post(x, y + f * h, z, 0.167 * k, 0.326 * k, gold, GOLD, 8)
      beam([x - 1.11 * k, y + f * h, z], [x + 1.11 * k, y + f * h, z], 0.081 * k, black, METAL, 5)
    }
    b.ball(x, y + h, z, 0.211 * k, 0.306 * k, 0.211 * k, 0xff9834, LIGHT, 8)
  }
  function porch(r, c, formal) {
    b.place(0, 0, r - 0.05, 0, () => {
      const k = formal ? 1.54 : 1
      b.place(
        0,
        0,
        0,
        0,
        () => {
          box(0, 1.66, 0, 4.87, 3.32, 1.42, cream, STONE, 0.103)
          b.place(0, 0, 0.703, 0, () => door(2.44, c, false, true))
          for (let s of sides) {
            const x = 2.21 * s
            post(x, 0, 2.411, 3.31, 0.153, c)
            post(x, 0, 2.411, 0.566, 0.267, slate, METAL)
            post(x, 2.62, 2.411, 0.113, 0.206, gold, GOLD)
            beam([x, 2.647, 2.417], [x, 3.19, 1.33], 0.112, c)
            S.lantern(s * 1.698, 2.408, 2.398, 0.62)
          }
          box(0, 3.138, 2.418, 5.673, 0.303, 0.418, c, WOOD)
          b.skin(
            array(6, (i) =>
              array(13, (j) => {
                let u = (j - 6) / 6,
                  t = i / 5
                return V(u * (3.073 - 0.184 * t), 3.238 + 0.89 * t * t + 0.448 * u ** 4, 2.977 - t * 3.37)
              }),
            ),
            c,
            ROOF,
            true,
            false,
          )
          medallion(0, 3.209, 3.056, 0.543)
        },
        k,
      )
    })
  }
  function tower(x, z, y, r, n, opts = {}) {
    const {
      rotation = 0,
      gate = true,
      trim = pick([cinnabar, cinnabar, 0x93321f, teal, 0xaa572a]),
      fine = false,
      crown = true,
      balcony = false,
    } = opts
    const c = pick([cream, 0xeed6aa, 0xe8dfce, 0xd4cab0]),
      h = fine ? 5.51 : 5.86
    const key = Math.abs(Math.floor(x * 7.113 + z * 2.15 + y * 6.37))
    const style =
      Math.abs(x) < 30 && z >= 0 && z < 83
        ? [1, 2, 4, 0, 3, 5, 0, 2][Math.floor(z / 22) + (x > 0 ? 4 : 0)]
        : key % 6
    const last = n === 1 ? 1 : [0.943, 0.756, 1.08, 0.83, 1.136, 0.714][style]
    const offset = n === 1 ? 0 : (key % 2 ? -1 : 1) * r * Math.max(0, 1 - last) * 0.713
    const tone = [trim, teal, trim, 0x762820, 0x35536a, 0xb64c2b][style]
    const width = r * last * 1.087,
      top = 0.581 + h * n
    const capHeight = crown ? r * [0.346, 0.598, 0.506, 0.469, 0.475, 0.554][style] : 2.644
    const profile = caps[style]
    const count = Math.max(10, Math.floor(r * (fine ? 2.45 : 1.51)))
    b.place(x, y, z, rotation, () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-0.49, r * 1.072],
          [0.38, r * 1.067],
          [0.624, r],
          [2.131, r],
        ],
        slate,
        CLIFF,
        count,
      )
      // The towers grow in different directions above street level.
      // No calls to the shared random stream depend on this choice.
      for (let j = 0; j < n; j++) {
        const radius = r * (j === 0 ? 1 : j === n - 1 ? last : [1.035, 1.116, 1.184, 1.1, 0.864, 1.12][style])
        const upper = j > 0 && j === n - 1
        const hue =
          upper && style === 4 ? slate : j > 0 && style === 1 ? tint(c, 0.799) : j === 0 ? tint(c, 0.89) : c
        b.place(upper ? offset : 0, h * j + 0.581, 0, 0, () => {
          annulus(0, radius, h, count, hue, upper ? tone : trim, fine && j < 2, balcony && j === 1, style)
        })
      }
      if (gate) porch(r, trim, false)
      b.place(offset, top, 0, 0, () => {
        if (crown) {
          redCap(0, width * 0.986, capHeight, tone, fine, style)
          if (fine || n > 2) antenna(0, capHeight, 0, r * (style === 1 ? 0.46 : 0.82))
        } else {
          post(0, -0.24, 0, 0.949, width * 0.873, tone, 14, count)
          post(0, 0.706, 0, 0.102, width * 0.888, slate, METAL, count)
          const pent = style % 2 === 0 ? width * 0.48 : width * 0.37
          const X = 0.16 * width * (style < 3 ? -1 : 1)
          post(X, 0.781, 0.119, 1.62, pent, c, STONE, count)
          post(X, 2.38, 0.119, 0.264, pent + 0.29, trim, 14, count)
          b.place(X, 0.77, 0.119, 0, () =>
            course(
              pent * cos(PI / count),
              count,
              0,
              () => {
                face(0, 0.813, 0.086, (pent * 4.68) / count, 0.887, teal)
              },
              0.5,
            ),
          )
          if (fine) antenna(X, 2.61, 0.12, 4.55)
        }
      })
    })
    if (gate) doorway(S.solids, x, z, rotation, r + 1.56, undefined, undefined, y)
    disc(x, z, r * 0.998, y + top + capHeight)
    const C = cos(rotation),
      D = sin(rotation)
    S.solids.at(-1).surface = (px, pz) => {
      const X = C * (px - x) - D * (pz - z) - offset,
        Z = D * (px - x) + C * (pz - z)
      const R = Math.hypot(X, Z)
      if (n > 1 && R > width * 1.048) return y + top - h
      if (!crown && R > width * 0.889) return y + top
      if (!crown) {
        const pent = style % 2 === 0 ? width * 0.48 : width * 0.37
        return (
          y +
          top +
          (Math.hypot(X - 0.16 * width * (style < 3 ? -1 : 1), Z - 0.119) < pent + 0.26 ? 2.644 : 0.808)
        )
      }
      const t = R / (width * 0.986)
      if (t <= 0.23) return y + top + capHeight + 0.484
      for (let j = 1; j < profile.length; j++) {
        const [ha, ra] = profile[j - 1],
          [hb, rb] = profile[j]
        if (ra > rb && t >= rb)
          return y + top + capHeight * (ha + (hb - ha) * Math.min(1, Math.max(0, (ra - t) / (ra - rb))))
      }
      return y + top + capHeight
    }
  }
  function bureau() {
    const x = 0,
      z = -131,
      y = 40
    b.place(x, y, z, 0, () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-1, 20],
          [0.358, 19.94],
          [0.481, 19.77],
          [1.281, 18.48],
          [6.62, 18.48],
          [7.07, 20.33],
          [8.46, 21.21],
        ],
        (i, j) => (j === 2 ? bronze : j === 4 ? cream : slate),
        CLIFF,
        40,
      )
      for (let j = 0; j < 3; j++) {
        const r = [20.46, 23.41, 19.384][j]
        annulus(7.23 + j * 8.46, r, 8.48, 38, cream, cinnabar, true, j === 1)
      }
      redCap(32.564, 20.42, 5.29, cinnabar, true)
      post(0, 35.8, 0, 4.07, 9.824, cream, STONE, 36)
      redCap(38.1, 10.43, 4.26, 0x8c3224, true)
      b.lathe(
        0,
        42,
        0,
        [
          [0, 2.94],
          [1.43, 2.61],
          [3.41, 1.69],
          [5.16, 0.65],
          [9.78, 0.256],
        ],
        gold,
        GOLD,
        16,
      )
      antenna(0, 50.48, 0, 9.61, 1.69)
      course(18.64, 24, 0, (j) => {
        if (j === 0 || j === 1 || j === 23) return
        post(0, 0, 0, 7.23, 0.433, oxblood)
        post(0, 0.037, 0, 0.86, 0.648, slate, METAL)
        beam([0, 5.111, 0], [0, 7.751, 2.06], 0.359, oxblood)
        beam([0, 6.21, 0], [0, 7.303, 3.47], 0.279, oxblood)
        face(-2.401, 3.73, -0.087, 3.112, 3.64, light())
        for (let v of [-1, 0, 1]) box(-2.401 + v * 0.897, 3.73, 0.014, 0.12, 3.641, 0.165, oxblood, WOOD)
      })
      porch(18.399, oxblood, true)
      // Signet on a cantilevered council chamber.
      b.place(0, 23.75, 24.751, 0, () => {
        b.ball(0, 0, -0.83, 6.976, 6.976, 2.546, oxblood, 14, 24)
        medallion(0, 0, 1.86, 6.28, true)
      })
      for (let s of sides) {
        const X = s * 15.52
        b.place(X, 0, 13.512, s * 0.66, () => {
          b.lathe(
            0,
            0,
            0,
            [
              [0, 4.3],
              [1.54, 4.08],
              [18.2, 3.573],
              [23.81, 3.63],
              [26.45, 3.013],
            ],
            cream,
            STONE,
            16,
          )
          for (let h of [1, 6.74, 9.53, 15.72, 18.55, 24.09])
            post(0, h, 0, 0.485, h < 7 ? 4.21 : 3.855, cinnabar, 14, 16)
          for (let j = 0; j < 3; j++) face(0, 4.117 + j * 8.4, 4.066, 1.14, 3.59, teal, METAL)
          redCap(26.29, 3.791, 3.16, oxblood, false)
          antenna(0, 29.03, 0, 9.523)
        })
      }
    })
    doorway(S.solids, x, z, 0, 20.48, 'office', 'Siège du Raikage', y)
    disc(x, z, 18.7, y + 37.89)
    for (let s of sides) disc(s * 15.52, z + 13.512, 4.11, y + 29.435)
  }
  function spire(x, z, r, h, levels, n = 16) {
    S.needles(x, z, h, r)
    // Vents on the exposed upper needles break the skyline and connect
    // the rock dwellings to the transmission cables.
    if (abs(x) > 103 || z < -113) {
      const H = h * 0.719,
        R = r * 0.577,
        offset = sin(x) * 0.12 * r
      b.pipe(
        [
          V(x + offset, H, z),
          V(x + offset + R * 0.4, h * 0.863, z + 0.24 * r),
          V(x + offset + R * 0.782, h * 1.094, z + 0.31 * r),
        ],
        [0.452, 0.276, 0.138],
        slate,
        METAL,
        6,
      )
      b.ball(x + offset + R * 0.782, h * 1.094, z + 0.31 * r, 0.233, 0.223, 0.233, 0x96411f, LIGHT, 6)
    }
    const trim = pick([cinnabar, cinnabar, 0x993121, slate])
    for (let j = 0; j < levels.length; j++) {
      const u = levels[j]
      const style = Math.abs(Math.floor(x * 5.42 + z * 2.365 + j * 9.12)) % 6
      const R = r * (1.564 - 0.49 * u)
      b.place(x, h * u, z, 0, () => {
        if (style === 0 || style === 3 || style === 5)
          course(0, 8, 0, () => {
            const a = V(0, -0.316, R * 0.884),
              arm = V(0, -R * 0.48, R * 0.542)
            b.pipe([arm, a], [R * 0.081, R * 0.043], style === 0 ? bronze : slate, METAL, 5)
            b.pipe([a, V(0, -0.314, R * 0.988)], 0.291, trim, METAL, 5)
          })
        b.lathe(
          0,
          0,
          0,
          [
            [-4, R * 0.486],
            [-1.81, R * 0.884],
            [-0.424, R],
            [-0.19, R],
            [0.106, R * 0.96],
          ],
          (i, k) => (k === 2 ? trim : cream),
          STONE,
          n,
        )
        annulus(0, R * 0.916, 5.8, n, style === 3 ? slate : cream, trim, false, false, style)
        if (R > 10.396 && j === 0)
          annulus(
            5.8,
            (style % 2 === 0 ? 0.81 : 0.964) * R,
            4.378,
            n,
            cream,
            style === 2 ? teal : trim,
            false,
            false,
            (style + 1) % 6,
          )
      })
    }
  }
  return { annulus, tower, bureau, spire }
}
function cableBridge(S, from, to, z, h, width, sag) {
  const { b, post, box, hit } = S,
    length = to - from,
    count = Math.ceil(length / 0.83)
  const Y = (t) => h - 4 * t * (1 - t) * sag
  const p = (t, q, dh = 0) => V(mix(from, to, t), Y(t) + dh, z + q)
  b.skin(
    array(count + 1, (j) => [p(j / count, -width * 0.466, -0.304), p(j / count, width * 0.466, -0.304)]),
    0x4c3422,
    WOOD,
    true,
    false,
  )
  for (let j = 0; j < count; j++) {
    const t = (j + 0.5) / count,
      y = Y(t),
      k = length / count
    box(
      from + (j + 0.5) * k,
      y - 0.147,
      z,
      k - 0.019,
      0.289,
      width,
      tint(0x9d6943, rand(0.82, 1.09)),
      WOOD,
      0.038,
    )
    hit(from + (j + 0.5) * k, z, k / 2, width / 2, y)
  }
  for (let s of sides) {
    const q = (width * 0.5 - 0.108) * s
    for (let dh of [-0.47, 0.66, 1.26])
      b.pipe(
        array(35, (i) => p(i / 34, q, dh)),
        dh < 0 ? 0.29 : 0.09,
        dh === 1.26 ? cinnabar : black,
        dh < 0 ? WOOD : METAL,
        7,
      )
    for (let j = 0; j <= 16; j++) {
      const v = p(j / 16, q)
      post(v.x, v.y - 0.512, v.z, 1.957, 0.126, oxblood)
      post(v.x, v.y + 1.379, v.z, 0.11, 0.14, gold, GOLD)
    }
    const cable = (t) => V(mix(from, to, t), h + 9.441 - 4 * t * (1 - t) * 10, z + q)
    b.pipe(
      array(41, (i) => cable(i / 40)),
      0.146,
      black,
      METAL,
      8,
    )
    for (let i = 1; i < 16; i++) {
      const a = p(i / 16, q, -0.354),
        d = cable(i / 16)
      b.pipe([a, d], 0.061, ink, METAL, 5)
      post(d.x, d.y - 0.25, d.z, 0.36, 0.176, bronze, METAL, 7)
    }
    for (let x of [from, to]) {
      post(x, h - 2.7, z + q, 12.41, 0.471, oxblood, WOOD, 12)
      for (let dy of [-1, 0.89, 7.13, 9.36]) post(x, h + dy, z + q, 0.375, 0.595, black, METAL, 10)
      post(x, h + 9.694, z + q, 0.151, 0.576, gold, GOLD, 10)
      b.ball(x, h + 10.163, z + q, 0.461, 0.59, 0.461, bronze, METAL, 10)
      if (s === 1) {
        box(x, h + 7.61, z, 0.574, 0.536, width + 2.165, oxblood, WOOD, 0.059)
        box(x, h + 8.07, z, 0.627, 0.112, width + 2.34, gold, GOLD)
      }
    }
  }
}
export function kumo(S, parent, mat) {
  const { climb, dais, pave, flush } = S
  const { tower, spire, bureau } = cloudHouses(S)
  const workshops = (parent.userData.workshops = [])
  dais(0, -131, 40, 31.42)
  bureau()
  dais(0, -56, 19, 12.35)
  climb(0, -15, 0, 29.84, 19, 9.73)
  climb(0, -67.31, 19, 32.78, 21, 8.59)
  pave(0, -15, 105, 14.55)
  flush()
  for (let s of sides) {
    dais(s * 70, -56, 19, 14.75)
    dais(s * 90, -109, 40, 22.72)
    cableBridge(S, s > 0 ? 11.891 : -55.751, s > 0 ? 55.751 : -11.891, -56, 19, 5.14, 3.67)
    cableBridge(S, s > 0 ? 22.114 : -67.954, s > 0 ? 67.954 : -22.114, -109, 40, 5.203, 4.41)
    climb(s * 70, -68.183, 19, 30.27, 21, 6.15)
    tower(s * 96, -119, 40, 9.43, 3, { rotation: -s * 0.39, fine: true, balcony: true })
    tower(s * 77, -61.68, 19, 5.16, 2, { rotation: -s * 0.69, balcony: true })
    for (let j = 0; j < 3; j++) {
      let X = s * (45 + j * 27),
        Z = -146 + j * 4.77
      const H = rand(61, 113)
      spire(X, Z, rand(8, 12), H, [0.29, 0.62])
    }
    for (let i = 0; i < 5; i++) {
      const x = (132 + 0.13 * i) * s,
        z = -86 + 42.49 * i,
        h = rand(46, 102)
      spire(x, z, rand(8, 13), h, i % 2 === 0 ? [0.28, 0.573] : [0.42])
    }
    flush()
    for (let i = 0; i < 3; i++) {
      const X = s * (40 + i * 20.36),
        Z = -19 + i * 25.121,
        H = [64, 38, 49][i] + rand(-6, 13)
      spire(X, Z, 10.374, H, i === 0 ? [0.32, 0.661] : [0.43])
    }
    for (let j = 0; j < 4; j++) {
      const x = s * (23.96 + (j % 2) * 2.65),
        z = 5.26 + j * 22.82,
        r = [8.61, 6.37, 7.33, 6.53][j]
      tower(x, z, 0, r, j % 2 === 0 ? 3 : 2, {
        rotation: (-s * PI) / 2,
        crown: j !== 1,
        fine: true,
        balcony: j % 3 === 0,
      })
    }
    for (let i = 0; i < 5; i++) {
      const z = 5 + i * 15.684
      S.vendor(s * 15.631, z, 0, (-s * PI) / 2, pick([6, 14, 30, 9, 25, 11, 8, 7, 5]))
      if (i % 2 === 0)
        workshops.push({ x: s * 15.184, z: z + 0.772 * s, y: 0, a: (-s * PI) / 2, k: 1, num: 1 })
    }
    flush()
    cloudyTerraces(S, s)
    ropeway(S, s)
    for (let i = 0; i < 5; i++) {
      let x = s * (62 + 19.81 * i),
        z = 99.73 - i * rand(2.71, 6.81)
      tower(x, z, 0, rand(4.66, 6.97), (i % 2) + 1, { gate: false, fine: false })
    }
    flush()
  }
  S.crossing(-8.97, 22.871, 8.97, 22.871, 7.16, 1.432, 0.867)
  addMist(parent, mat)
  pave(0, 105, 187, 14.55)
  for (const s of sides) southTerraces(S, tower, s)
  return { x: 0, z: 74, yaw: 0, pitch: -0.2 }
}
function cloudyTerraces(S, s) {
  const { b, post, beam, tree, pine, rock, clump, disc, ridge, medallion } = S
  // The separated plinths leave through-streets between groups of peaks.
  for (let i = 0; i < 8; i++) {
    const x = s * (116.56 - 2.27 * sin(i * 1.72)),
      z = -122 + i * 34.77,
      h = rand(7, 22)
    ridge(x, z, -0.52, h, 18.18, 13.61, moss)
    for (let q = 0; q < 3; q++) cedar(b, x + rand(-6, 6), h, z + rand(-5, 5), rand(7, 18), false, 0)
    for (let q = 0; q < 3; q++) ridge(x + rand(-14, 14), z + rand(-14, 14), -0.43, h * 0.73, rand(6, 11))
  }
  for (let i = 0; i < 10; i++) {
    const x = s * rand(20, 33),
      z = -121 + i * 7.26,
      h = rand(6, 22)
    if (z < -64 && z > -95) ridge(x, z, -0.97, h, rand(7, 11), rand(8, 13), moss)
  }
  for (let i = 0; i < 15; i++) {
    const x = s * (37 + 0.645 * i + 7.61 * cos(i)),
      z = -32 + i * 10.45,
      h = rand(2, 7)
    ridge(x, z, -0.43, h, rand(6, 10), rand(6, 11), moss)
    if (i % 3 === 0) tree(x, z, rand(7, 12), h, false, false)
    else pine(x, z, rand(9, 17), h, false, false)
  }
  // Natural buttresses blend the side stairs into the mountainside.
  for (let j = 0; j < 7; j++) {
    const x = s * (70 + rand(-1.6, 1.6)),
      z = -67 - 5.64 * j,
      h = 14.85 + j * 3.48
    ridge(x, z, -0.7, h, rand(8.7, 11.8), 6.8, moss)
  }
  for (let j = 0; j < 5; j++) {
    const x = s * (7.98 + rand(-1.4, 1.4)),
      z = -73 - j * 7.14,
      h = 17 + j * 4.44
    ridge(x, z, -0.2, h, 7.77, 8.52, moss)
    if (j === 0 || j === 3) pine(x + 2 * s, z, 7.42, h, false, false)
  }
  for (let i = 0; i < 4; i++) {
    let x = s * (72 + i * 18),
      z = 82 - i * 9.41,
      h = rand(12, 27)
    ridge(x, z, -1, h, 13, 16, moss)
  }
  for (let j = 0; j < 3; j++) {
    const x = s * (68 + j * 19.26),
      z = -22 + j * 25,
      h = rand(3, 14)
    ridge(x, z, -0.6, h, 11.73, 13.11, moss)
    pine(x + s * 3, z + 2, rand(9, 15), h, false, false)
  }
  // Two spring-fed basins beneath the bridge.
  S.pool(s * 36, -31, 30.745, 25.39, 0x317980)
  ridge(s * 23, -44, -0.41, 12.86, 8.914, 7.329, moss)
  S.falls(s * 23, -37.911, 0.091, 12.84, 7.31)
  for (let i = 0; i < 30; i++) {
    const a = rand(0.24, 2.77),
      x = s * (36 + 30.98 * cos(a)),
      z = -31 + 25.83 * sin(a)
    rock(x, z, rand(0.71, 2.16), 0x6d7159, 0, true)
    clump(x + rand(-1.3, 1.3), z + 1, rand(0.51, 1.37), 0.02)
  }
  for (let j = 0; j < 6; j++) {
    const X = s * (6.671 + 0.157 * j),
      Z = -19 - j * 4.56
    const H = 1.27 + j * 2.85
    ridge(X, Z, -0.43, H, 2.538, 3.8, moss)
    clump(X, Z, 1.48, H)
  }
  for (let j = 0; j < 5; j++) {
    const x = s * 8.92,
      z = 7.39 + j * 15.42
    post(x, 0.02, z, 0.591, 1.362, slate, CLIFF, 14)
    post(x, 0.58, z, 0.143, 1.432, oxblood, 14, 14)
    post(x, 0.715, z, 0.08, 1.348, moss, CLIFF, 14)
    if (j % 2 === 0) tree(x, z, 6.415, 0.782, false, false)
    else {
      const k = j === 1 ? 6.9 : 4.135
      post(x, 0.72, z, k, 0.191, oxblood)
      post(x, 0.72, z, 0.92, 0.26, slate, METAL)
      for (let i of sides) {
        beam([x, k + 0.26, z], [x, k + 0.27, z + 1.285 * i], 0.085, ink, METAL, 5)
        post(x, k - 0.48, z + i * 1.061, 0.723, 0.027, black, METAL, 5)
        S.lantern(x, k - 0.814, z + i * 1.061, 0.67)
      }
    }
    for (let q = 0; q < 7; q++) {
      let a = (TAU * q) / 7
      clump(x + 0.73 * cos(a), z + 0.78 * sin(a), 0.75, 0.78)
    }
    disc(x, z, 1.332, 0.794)
  }
  // Pair of ceremonial pylons at the first stair.
  const X = 6.962 * s,
    Z = -13.21
  b.lathe(
    X,
    0,
    Z,
    [
      [0, 1.038],
      [0.569, 1.136],
      [0.967, 0.74],
      [1.271, 0.63],
      [5.3, 0.46],
      [5.47, 0.663],
      [5.62, 0.663],
      [5.82, 0.548],
    ],
    (i, j) => (j === 4 ? oxblood : slate),
    CLIFF,
    16,
  )
  post(X, 1.11, Z, 4.14, 0.588, cinnabar, 14, 16)
  for (let h of [1.32, 1.65, 4.59, 4.93]) post(X, h, Z, 0.129, 0.625, gold, GOLD, 14)
  b.ball(X, 6.482, Z, 0.592, 0.866, 0.592, 0xf6bd63, LIGHT, 12)
  post(X, 7.19, Z, 0.284, 0.734, slate, METAL, 12)
  b.lathe(
    X,
    7.45,
    Z,
    [
      [0, 0.864],
      [0.16, 0.758],
      [0.5, 0.298],
      [0.733, 0.103],
    ],
    gold,
    GOLD,
    12,
  )
  medallion(X, 3.211, Z + 0.614, 1.02)
  disc(X, Z, 0.718, 7.74)
}
function ropeway(S, s) {
  const { b, post, box } = S
  for (let j = 0; j < 3; j++) {
    const a = [s * (32 + j * 4), 18.3 + j * 13, -26],
      q = [s * (105 + j * 3), 29.31 + j * 4, -122]
    const line = (t) => V(mix(a[0], q[0], t), mix(a[1], q[1], t) - 16 * t * (1 - t), mix(a[2], q[2], t))
    b.pipe(
      array(24, (i) => line(i / 23)),
      j === 1 ? 0.108 : 0.068,
      black,
      METAL,
      6,
    )
    if (j === 1)
      for (let f of [0.264, 0.692]) {
        const v = line(f)
        b.place(v.x, v.y, v.z, -s * 0.627, () => {
          post(0, -2.16, 0, 2.16, 0.193, black, METAL)
          box(0, -2, 0, 3.35, 0.446, 4.01, oxblood, 14, 0.179)
          box(0, -3.18, 0, 3.076, 2.276, 3.651, 0x365568, METAL, 0.194)
          box(0, -4.44, 0, 3.19, 0.783, 3.91, cinnabar, 14, 0.138)
          for (let d of sides)
            for (let h of sides) post(d * 1.442, -4.16, h * 1.755, 1.989, 0.147, cream, METAL)
        })
      }
  }
}
// The south approach branches into two elevated promenades. Each stair
// reaches a free landing on the inner lip of a tower's stone foundation.
function southTerraces(S, tower, s) {
  const { post, disc, pine, clump, rock, vendor, ridge, dais, climb } = S
  const west = s < 0,
    z = west ? 125 : 122,
    h = west ? 13 : 16
  const facing = (-s * PI) / 2
  for (const x of [42, 89]) {
    const outer = x === 89,
      r = outer ? 13.8 : 15
    const length = h * 1.53
    dais(s * x, z, h, r)
    climb(s * x, z + r * 0.94 + length, 0, length, h, 5.36)
    const offset = outer ? 3 : -3
    tower(s * (x + offset), z - 6, h, 5.4, outer === west ? 3 : 2, {
      rotation: facing * (outer ? 0.39 : -0.39),
      crown: outer || west,
    })
    pine(s * (x + 2.45 * offset), z + 6, rand(7, 11), h)
    for (let i = 0; i < 3; i++) {
      const X = s * (x + 2.7 * offset + rand(-1, 1))
      clump(X, z + 5.3 + i, 1.05, h)
    }
  }
  cableBridge(S, west ? -76.15 : 56.15, west ? -56.15 : 76.15, z, h, 4.12, 1.79)
  // A staggered low skyline preserves views of the towers on approach.
  for (const [x, Z, r, n] of [
    [22, 96, 7.3, 3],
    [18, 125, 5.1, 2],
    [23, 154, 6, west ? 2 : 3],
    [44, 176, 5.6, 2],
    [65, 148, 6.6, 2],
    [115, 124, 7.2, 3],
    [140, 106, 5.65, 2],
  ]) {
    tower(s * x, Z + 2 * s, 0, r, n, {
      rotation: x > 40 ? facing * 0.27 : facing,
      crown: (n === 3) !== west || x === 22,
      gate: x < 42 || x === 115,
    })
  }
  for (const [x, Z, r] of [
    [63, 114, 4],
    [114, 141, 5],
    [74, 162, 5.7],
    [53, 146, 4],
    [132, 117, 6],
    [36, 96, 7],
  ]) {
    const height = rand(1.1, 3.8)
    ridge(s * x, Z, -0.43, height, r, r * 0.86, moss)
    cedar(S.b, s * x, height, Z, rand(9, 15), false, 0)
    cedar(S.b, s * (x - r * 0.43), height, Z + r * 0.31, rand(6, 8), false, 0)
    rock(s * (x + r * 0.7), Z + r * 0.53, r * 0.35, 0x646452, 0, true)
    for (let j = 0; j < 5; j++)
      clump(s * x + sin(j * 2.4) * r * 0.58, Z + cos(j * 2.4) * r * 0.5, 1.18, height)
  }
  for (let i = 0; i < 9; i++) {
    const a = 2.06 + i * 0.112
    const x = s * (89 + 15.2 * cos(a)),
      Z = z - 15.2 * sin(a)
    if (i === 2 || i === 6) pine(x, Z, i === 2 ? 6.6 : 4.7)
    else rock(x, Z, rand(0.67, 1.58), 0x6d7159, 0, true)
    clump(x - 1.11 * s, Z - 0.89, rand(0.84, 1.59))
  }
  for (const [x, Z] of [
    [15, 108],
    [16, 142],
    [16, 167],
    [72, 113],
    [102, 112],
  ]) {
    vendor(s * x, Z, 0, x < 40 ? facing : PI, pick([6, 14, 9, 25, 11, 8, 7]), 0.92)
  }
  // Ringed planters frame the avenue, with room for side streets between them.
  for (let j = 0; j < 6; j++) {
    const x = s * 10.15,
      Z = [87, 104, 117, 137, 161, 180][j]
    post(x, -0.06, Z, 0.68, 1.74, slate, CLIFF, 14)
    post(x, 0.62, Z, 0.14, 1.86, oxblood, 14, 14)
    post(x, 0.76, Z, 0.09, 1.72, moss, CLIFF, 14)
    disc(x, Z, 1.76, 0.85)
    if (j % 2) pine(x, Z, rand(7, 10), 0.85)
    else S.tree(x, Z, 6.72, 0.85)
    for (let i = 0; i < 7; i++)
      clump(x + sin((i * TAU) / 7) * 1.24, Z + cos((i * TAU) / 7) * 1.24, 0.86, 0.84)
  }
  S.flush()
}
