import {
  V,
  array,
  tint,
  rand,
  sin,
  cos,
  PI,
  mix,
  STONE,
  CLIFF,
  GOLD,
  WOOD,
  CLOTH,
  METAL,
  LIGHT,
  ROOF,
} from './geo.js'
import { shale, sides, rust, ink, gold, wood } from './landmarkKit.js'

export function spiral(S, x, y, z, k, c = rust) {
  const path = array(72, (i) => {
    const t = i / 71,
      r = 0.048 + t * 0.938
    return V(x + r * k * sin(t * 12.98), y + r * k * cos(t * 12.98), z)
  })
  S.b.pipe(path, 0.083 * k, c, CLOTH, 6)
}
export function boat(S, x, z, k, r) {
  const { b, post, beam } = S
  b.place(
    x,
    0.04,
    z,
    r,
    () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-0.2, 1.14, 3.8],
          [0.48, 1.44, 4.8],
          [1.14, 1.75, 5.62],
          [1.27, 1.8, 5.69],
          [1.33, 1.62, 5.51],
          [0.85, 1.48, 5.28],
        ],
        (i, j) => [wood, wood, ink, rust, 0x936545, wood][j],
        WOOD,
        18,
        (p, a, j) => (p.y += 0.31 * cos(a) ** 6),
        false,
      )
      post(0, 0.64, 0, 10, 0.123, wood)
      for (let s of sides) beam([0, 10, 0], [0, 1.26, s * 5.52], 0.036, wood)
      const sail = (u, t) =>
        V((u - 0.5) * (6 - 3 * t), 2 + 7 * t, (0.16 + 0.955 * sin(PI * t)) * sin(PI * u) + 0.1)
      b.skin(
        array(15, (j) => array(9, (i) => sail(i / 8, j / 14))),
        (i, j) => (j === 3 || j === 4 ? rust : 0xf9e0aa),
        CLOTH,
        true,
        false,
      )
      for (let i = 0; i < 5; i++)
        b.pipe(
          array(9, (j) => sail(j / 8, i / 4)),
          0.048,
          wood,
          WOOD,
        )
    },
    k,
  )
  S.disc(x, z, k * 1.52, 1.24 * k)
}
export function bridge(S) {
  const { b, site, box, post, beam, hit, disc, crag, trail, pool, full, flush, pine, lantern, rock } = S
  const old = ['kannabi', 'tenchi'].includes(site.id),
    red = site.id === 'kannabi'
  const w = old ? 3.5 : 8,
    k = old ? 0.605 : 1,
    d = old ? (red ? rust : wood) : 0xbcc4be,
    m = old ? WOOD : STONE
  box(0, 3, -29, 2 * w, 1.72, 218, d, m)
  hit(0, -29, w, 109, 3.94)
  for (let s of sides) {
    if (!old) {
      for (let i = 0; i < 11; i++) {
        const x = s * (12.4 + i * 2.83),
          z = rand(78, 91)
        rock(x, z, rand(0.51, 2.71), shale, 0, true)
        S.clump(x - 0.74 * s, z + 0.68, rand(0.62, 2.33))
      }
      S.tree(s * 19.81, 91, 14.22)
      S.tree(s * 24.82, 89, 13.16)
      S.tree(s * 33.72, 91, 18.42)
    }
    const at = s === 1 ? 80 : -138
    for (let i = 0; i < 13; i++) {
      const h = 3.94 * (1 - i / 13),
        z = at + s * (i + 0.5) * 1.12
      box(0, 0.5 * h, z, 2 * w, h, 1.15, d, m)
      hit(0, z, w, 0.56, h)
    }
    for (let q of sides) lantern(q * (w + 0.7), at + 14 * s, 0, 1.42)
    for (let i = 0; i < 12; i++) {
      const x = (i + 2.01) * 10.77 * s,
        z = i % 2 ? -139 + 0.0026 * x * x : 77 - 0.003 * x * x,
        h = i === 0 ? rand(1, 3) : rand(7, 27)
      const radius = rand(8, 18)
      if (i) crag(x, z, radius, 13, h)
      else {
        // A low bank with a soft outline, grasses, and broken-up scree.
        const r = 9.6
        const cols = 64,
          rows = 13
        const bank = (a, t) => {
          const shape = 1 + 0.09 * sin(5 * a) + 0.026 * sin(14 * a + 0.93 * t) + 0.06 * cos(3 * a + 0.42)
          return V(
            x + r * t * shape * sin(a),
            -0.4 +
              (h + 0.63) * (1 - t * t) +
              t * 0.19 * cos(11 * a + 0.5 * t) +
              t * 0.2 * sin(17 * t + 4 * a),
            z + 14 * t * shape * cos(a),
          )
        }
        b.skin(
          array(rows, (j) => array(cols, (i) => bank((2 * PI * i) / cols, 1.12 - j * (1.119 / (rows - 1))))),
          (i, j) => tint(j < 4 ? 0x685d4b : 0x779443, 0.93 + 0.077 * sin(i * 3 + j)),
          CLIFF,
        )
        disc(x, z, 8.35, h)
        for (let j = 0; j < 147; j++) {
          const a = j * 2.39996,
            t = 0.42 + 0.59 * (0.5 + 0.5 * cos(j * 277.8))
          const v = bank(a, t)
          if (j % 4 === 0) rock(v.x, v.z, 0.41 + 0.32 * sin(j * 77.1), 0x726958, v.y - 0.19)
          else S.clump(v.x, v.z, 0.54 + 0.39 * sin(j * 0.7), v.y - 0.09, j % 3 ? 0x829e40 : 0x778036)
        }
      }
      if (i > 0) {
        for (let j = 0; j < 6; j++) {
          const a = j * 1.6 + i * 7,
            dx = x + 11 * sin(a),
            dz = z + 10 * cos(a)
          const height = h * (0.4 + 0.2 * cos(a) + 0.21 * rand())
          if (Math.abs(dx) > 12 && j % 2)
            crag(dx, dz, 4 + rand() * 2.5, 5 + rand() * 2.1, height, 0x847968, 0x677449)
          if (j % 3 === 0) S.tree(dx, dz, rand(6, 15), Math.max(0, height - 3), false, false)
        }
        crag(x + s * 4, z + 6, 10, 9, h * 0.44, 0x807667, 0x687a42)
        for (let j = 0; j < 7; j++) {
          const X = x + rand(-4, 4),
            Z = z + rand(-19, 16)
          rock(X, Z, rand(1.7, 6.3), 0x756e62, -0.52)
          S.clump(X, Z, rand(0.91, 2.71))
        }
        if (i % 2) S.tree(x, z, rand(10, 19), h - 0.91, false, false)
      }
      for (let j = 0; j < (i === 0 ? 1 : 4); j++)
        pine(x + rand(-3, 3), z + rand(-3, 3), rand(5, 15), h - 0.69, false, false)
    }
    // Twisted roots, scree, reed beds and overlapping silhouettes at
    // water level instead of isolated floating columns on the horizon.
    for (let i = 0; i < 55; i++) {
      const a = ((i + 0.41) * Math.PI) / 55,
        X = s * (rx(a) + rand(-2, 3)) * Math.sin(a),
        Z = -29 + Math.cos(a) * 108
      function rx(a) {
        return 148 + 6 * Math.cos(a * 11)
      }
      if (Math.abs(X) < w + 7) continue
      const h = rand(1.2, 6)
      rock(X, Z, h, 0x70705d, -0.34, true)
      for (let j = 0; j < 5; j++) S.clump(X + rand(-3, 3), Z + rand(-4, 4), rand(0.48, 2.9), 0.09, 0x768c37)
      if (i % 3 === 0) S.tree(s * Math.max(20, Math.abs(X)), Z, rand(7, 18), 0, false, false)
      if (i % 3 === 1) pine(s * Math.max(22, Math.abs(X)), Z, rand(9, 24), 0, false, false)
      if (i > 9 && i < 44 && i % 3 === 0) {
        const m = rand(9, 36)
        crag(X * 0.84, Z, rand(9, 16), rand(8, 17), m)
        for (let j = 0; j < 4; j++)
          pine(X * 0.84 + rand(-4, 4), Z + rand(-5, 5), rand(5, 16), m - 0.63, false, false)
      }
    }
    for (let i = 0; i < 190; i++) {
      const x = s * rand(w + 2, 46),
        z = rand(77, 131)
      if (i % 5 === 0) rock(x, z, rand(0.22, 1.48), shale, -0.07)
      S.clump(x, z, rand(0.38, 1.28))
      if (i % 37 === 1) S.tree(s * Math.max(18, Math.abs(x)), z, rand(8, 14), 0, false, false)
    }
    // Rocks descend gradually to the water. Wild grasses and small trees
    // fill the transition at the foot of the distant ridges.
    for (let i = 0; i < 132; i++) {
      const x = s * (23 + i * 0.717),
        z = 66 - 0.003 * x * x - 14.77 * (0.54 + 0.46 * sin(i * 7.294))
      const low = 0.75 + 1.24 * (1 + sin(i * 79))
      rock(x, z, low, 0x73705e, -0.32)
      if (i % 7 === 1) S.tree(x, z, 3 + low * 1.72, 0.1, false, false)
      else if (i % 6 === 0) pine(x, z, 3 + low * 2.92, -0.1, false, false)
      else
        for (let j = 0; j < 4; j++)
          S.clump(x + j * 0.6, z - 1.6 - 0.4 * j, 0.68 + 0.73 * low, 0.08, j % 2 ? 0x9ea142 : 0x537240)
    }
    const X = (w - 0.21) * s
    if (!old) for (let j = 0; j < 2; j++) box(X, 4.23 + j, -29, 0.36, 0.25, 218, ink, m)
    hit(X, -29, 0.144, 109, 5.29)
    if (old) {
      for (const h of [5.26, 4.22]) b.pipe([V(X, h, 80), V(X, h, -138)], h > 5 ? 0.151 : 0.097, d, WOOD, 14)
      for (let i = 0; i < 72; i++) {
        const z = 80 - (218 * i) / 72
        const knots = array(8, (j) =>
          V(X - s * 0.11, 4.92 - 0.32 * sin((j * PI) / 7), z - (j * 218) / (72 * 7)),
        )
        b.pipe(knots, 0.035, 0xab8252, WOOD, 5)
        for (let j = 0; j < 3; j++) post(X, 5.04 + 0.063 * j, z, 0.206, 0.047, bronzeColor(), METAL)
        function bronzeColor() {
          return 0x956641
        }
      }
    }
    box(X, 2.38, -29, 0.54, 0.34, 218, old ? ink : shale, m)
    for (let i = 0; i <= 72; i++) {
      const z = 80 - (218 * i) / 72
      if (old) {
        post(X, 3.8, z, 1.61, 0.127, wood, WOOD, 10)
        b.lathe(
          X,
          3.894,
          z,
          [
            [0, 0.184],
            [0.192, 0.174],
            [0.263, 0.132],
            [0.316, 0.177],
            [0.36, 0.18],
          ],
          ink,
          METAL,
          12,
        )
        for (const y of [4.015, 4.32, 5.407]) post(X, y, z, 0.034, 0.15, gold, METAL, 12)
      } else box(X, 4.66, z, 0.233, 1.66, 0.262, shale, m, 0.01)
      if (i % 6 === 0) {
        b.lathe(
          X,
          3.886,
          z,
          [
            [0, 0.45],
            [0.21, 0.437],
            [0.33, 0.364],
            [0.42, 0.328],
            [1.68, 0.301],
            [2.22, 0.295],
            [2.25, 0.408],
          ],
          d,
          m,
          16,
        )
        b.lathe(
          X,
          6.095,
          z,
          [
            [0, 0.369],
            [0.076, 0.496],
            [0.14, 0.466],
            [0.166, 0.366],
          ],
          ink,
          METAL,
          12,
        )
        for (let l = 0; l < 8; l++)
          post(X + sin((l * PI) / 4) * 0.303, 6.19, z + cos((l * PI) / 4) * 0.303, 0.807, 0.02, ink, METAL)
        for (const h of [6.247, 6.93]) post(X, h, z, 0.064, 0.348, gold, METAL, 16)
        b.lathe(
          X,
          7,
          z,
          [
            [0, 0.61],
            [0.06, 0.62],
            [0.127, 0.423],
            [0.367, 0.123],
            [0.448, 0.01],
          ],
          ink,
          METAL,
          8,
        )
        b.ball(X, 7.46, z, 0.084, 0.111, 0.084, gold, GOLD, 8)
        b.lathe(
          X,
          6.27,
          z,
          [
            [0, 0.279],
            [0.19, 0.301],
            [0.46, 0.301],
            [0.66, 0.279],
          ],
          0xffcb70,
          LIGHT,
          16,
        )
        for (const h of [4.23, 5.25]) {
          post(X, h - 0.082, z, 0.168, 0.364, ink, METAL, 16)
          for (let j = 0; j < 10; j++)
            b.ball(
              X + 0.361 * sin((PI * j) / 5),
              h,
              z + 0.361 * cos((PI * j) / 5),
              0.037,
              0.041,
              0.037,
              gold,
              GOLD,
              6,
            )
        }
        for (const h of [4.6, 4.69, 4.78, 5.94]) post(X, h, z, 0.043, 0.324, 0xb78a47, WOOD, 16)
      }
    }
    for (let z of [23, -81]) {
      const y = 4 + 31 * k
      box(X, y / 2, z, k * 2.9, y, k * 4, d, m, 0.16)
      hit(X, z, k * 1.43, k * 2, y)
      for (let i = 0; i < 6; i++)
        box(X, 2 + ((y - 2) * i) / 5, z, 3.31 * k, 0.518, 4.4 * k, i === 5 ? ink : shale, METAL)
      box(X, y + 0.547, z, 2.56 * k, 0.64, 3.2 * k, ink, METAL)
      box(X, y + 1, z, 0.9, 0.42, 1.15, 0xed3d26, LIGHT)
      box(X, 1.03, z, 5.88 * k, 2.05, 6 * k, shale, m)
      beam([X, 12 * k + 3, z], [0, y - 1.6, z], 0.41 * k, shale, m)
      if (s > 0) {
        box(0, y - 2.69, z, w * 2, 2.45 * k, 2.57 * k, d, m)
        box(0, y - 3.98, z, w * 2, 0.52, 1.74 * k, ink, METAL)
        box(0, y - 2.78, z + 1.31 * k, 4 * k, 4 * k, 0.27, ink, WOOD)
        spiral(S, 0, y - 2.78, z + 1.33 * k + 0.16, 1.571 * k, gold)
      }
    }
    for (let [a, q, right, left] of [
      [80, 23, 5, 4 + 31 * k],
      [23, -81, 4 + 31 * k, 4 + 31 * k],
      [-81, -138, 4 + 31 * k, 5],
    ]) {
      const point = (t) =>
        V(X, mix(right, left, t) - k * (a - q) * (0.57 + (a === 23 ? 0.4 : 0)) * t * (1 - t), mix(a, q, t))
      b.pipe(
        array(42, (i) => point(i / 41)),
        k * 0.293,
        ink,
        METAL,
        8,
      )
      for (let j = 1; j < 24; j++) {
        const p = point(j / 24)
        b.pipe([p, V(p.x, 4, p.z)], 0.091 * k, ink, METAL, 6)
        post(X, p.y - 0.3, p.z, 0.6, k * 0.358, shale, METAL, 7)
      }
    }
    if (!old)
      for (let i = 0; i < 3; i++)
        boat(S, s * (21 + 27 * i), -19 + rand(-49, 57), rand(0.8, 2.1), rand(0.4, 2.7))
    flush()
  }
  for (const s of sides)
    for (let i = 0; i < 92; i++) {
      const x = s * (23 + i * 1.15),
        z = -113 + 0.0026 * x * x + 4.42 * cos(i * 66)
      const r = 1.77 + 1.388 * sin(i * 48)
      rock(x, z, r, i % 4 ? 0x776b5b : 0x57534c, -0.32)
      if (i % 8 === 1) S.tree(x, z - 2.4, 5 + r * 1.38, 0.05, false, false)
      if (i % 5 === 0) pine(x + 1.21, z - 1.6, 4.6 + r * 2.48, -0.16, false, false)
      for (let j = 0; j < 3; j++)
        S.clump(x + j * 0.5, z + 2.32 + 0.4 * j, 0.68 + 0.58 * r, 0.1, j % 2 ? 0x9ea142 : 0x537240)
    }
  pool(0, -29, 152, 108, 0x337d91)
  const n = old ? 328 : 98
  for (let j = 0; j < n; j++) {
    const z = 80 - ((j + 0.5) * 218) / n
    box(0, 3.875, z, w * 1.97, 0.13, 218 / n - 0.027, tint(old ? 0x885738 : 0x848682, rand(0.888, 1)), m, 0)
  }
  trail(0, 98, 132, 2 * w)
  return old ? { x: -0.61, z: 72, yaw: -0.425, pitch: 0.014 } : { x: 0, z: 113, yaw: 0, pitch: -0.066 }
}
// Layered hipped roofs, swept eaves, hip rolls and timber brackets.
export function hall(S, x, z, k, n = 2, y = 0, c = rust, roof = 0x34424b) {
  const { b, post, box, beam } = S
  b.place(
    x,
    y,
    z,
    0,
    () => {
      box(0, 0.67, 0, 18, 1.34, 14, shale)
      for (let j = 0; j < n; j++) {
        const a = 1 - j * 0.111,
          h = 1.28 + 6 * j,
          w = 7.6 * a,
          d = 5.81 * a
        box(0, h + 3, 0, w * 2, 6, d * 2, 0xdfd2b4)
        for (let s of sides) {
          for (let i = -3; i <= 3; i++) {
            const X = (i * w) / 3,
              Z = s * (d + 0.45)
            post(X, h, Z, 5.45, 0.284, c)
            for (let q of [0.12, 4.12, 4.61]) post(X, h + q, Z, 0.214, 0.364, q > 4 ? gold : ink, METAL, 8)
            box(X, h + 4.94, Z, 0.52, 0.473, 2.19, c, WOOD)
            if (i !== 3) {
              const X2 = X + w / 6
              box(X2, h + 2.01, Z - 0.31 * s, w * 0.321, 3.938, 0.34, ink, WOOD)
              box(
                X2,
                h + 2.36,
                Z - 0.09 * s,
                w * 0.242,
                2.138,
                0.19,
                j === 0 && Math.abs(i + 0.5) < 1 ? c : 0xedba78,
                CLOTH,
              )
              for (let f of [-1, 0, 1])
                box(X2 + f * 0.42 * a, h + 2.42, Z + 0.052 * s, 0.118, 2.61, 0.12, wood, WOOD, 0)
              for (let f of [-1, 1])
                box(X2, h + 2.42 + f * 0.57, Z + 0.052 * s, w * 0.271, 0.12, 0.12, wood, WOOD, 0)
            }
          }
          for (let t of [0, 4.11, 4.54, 5.17]) box(0, h + t, s * (d + 0.45), 2 * w + 2, 0.28, 0.59, c, WOOD)
          for (let i = -2; i <= 2; i++) box(s * (w + 0.01), h + 2.51, (i * d) / 2, 0.53, 5.02, 0.52, c, WOOD)
          for (let t of [0, 4.21]) box(s * w, h + t, 0, 0.53, 0.42, 2 * d + 1, c, WOOD)
        }
        for (let side = 0; side < 4; side++)
          b.place(0, h + 5, 0, (side * PI) / 2, () => {
            const X = (side % 2 ? d : w) + 2.82,
              Z = (side % 2 ? w : d) + 2.82
            const P = (u, t) =>
              V(
                u * (X - t * (X - (side % 2 ? 0 : w - d))),
                3.72 * t * t + 0.37 * t + 1.41 * u ** 4 * (1 - t) ** 2,
                Z - t * (Z - (side % 2 ? w - d : 0)),
              )
            b.skin(
              array(8, (q) => array(21, (i) => P(i / 10 - 1, q / 7))),
              roof,
              ROOF,
              true,
              false,
            )
            b.pipe(
              array(21, (i) => P(i / 10 - 1, 0)),
              0.296,
              roof,
              ROOF,
              7,
            )
            b.pipe(
              array(21, (i) => P(i / 10 - 1, 0).add(V(0, -0.268, -0.135))),
              0.147,
              gold,
              GOLD,
              5,
            )
            b.pipe(
              array(8, (q) => P(1, q / 7)),
              0.245,
              roof,
              ROOF,
              7,
            )
            for (let u = -9; u <= 9; u += 2)
              b.pipe(
                array(6, (i) => P(u / 10, i / 5)),
                0.059,
                tint(roof, 1.16),
                ROOF,
                4,
              )
            post(X, 1.31, Z, 0.8, 0.132, gold, GOLD)
            b.ball(X, 2.12, Z, 0.225, 0.327, 0.225, gold, GOLD, 8)
          })
        beam([d - w - 0.22, h + 9.11, 0], [w - d + 0.22, h + 9.11, 0], 0.362, roof, ROOF)
      }
      const top = 5 + 6 * n
      post(0, top - 0.82, 0, 5.25, 0.148, gold, GOLD)
      for (let i = 0; i < 7; i++) post(0, top + i * 0.472, 0, 0.159, 0.846 - i * 0.083, gold, GOLD)
    },
    k,
  )
  S.hit(x, z, 7.71 * k, 6.05 * k, y + (4.2 + 6 * n) * k)
}
