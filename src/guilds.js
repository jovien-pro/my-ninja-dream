import {
  V,
  array,
  cos,
  sin,
  abs,
  min,
  max,
  PI,
  TAU,
  tint,
  METAL,
  GOLD,
  WOOD,
  CLOTH,
  LIGHT,
  ROOF,
} from './geo.js'
import { sign, words, quad } from './ink.js'

// Two trades at each stopping place. The front shop works on the town's
// speciality, the further one trades in something travellers might need.
const workshops = [
  ['tea', 6, 'taki teagate degarashi inn birdlake kae yuga kasumi'],
  ['forge', 19, 'samurai takumi jomae fuuma fang blackmarket claw'],
  ['tackle', 27, 'nami wharf mozuku market cloudport mistport'],
  ['silk', 26, 'otafuku tanzaku moonport capital redaku benisu'],
  ['ceramic', 9, 'clay steps valleytown oasis ishigakure sand'],
  ['apothecary', 5, 'remedies kusa anko hoshi oto jugo'],
  ['treats', 7, 'noodles honey curry kagura shimo yuki'],
  ['gears', 32, 'craft hanzo wood newleaf leafsciences puppets tanigakure'],
]
const sides = [-1, 1],
  brass = 0xe0a953,
  ivory = 0xffebc3,
  ink = 0x251d25,
  flash = 25
const patina = 0x437873,
  iron = 0x3f444c,
  flame = 0xff9f40
export function guilds(b, site, dye, beam, stone, solids) {
  const { accent, trim, tile, plaster, emblem } = dye
  const seed = Array.from(site.id).reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, emblem.codePointAt(0))
  const guild = workshops.findIndex((o) => o[2].split(' ').includes(site.id))
  const primary = guild < 0 ? seed % 8 : guild
  const snow = ['snow', 'iron'].includes(site.style)
  const metal = ['modern', 'ame'].includes(site.style)
  const dry = ['desert', 'suna'].includes(site.style)
  const harbor = site.style === 'port'
  const cask = tint(beam, 1.52)
  const box = (x, y, z, w, h, d, c = beam, m = WOOD, k = 0) => b.box(x, y, z, w, h, d, c, k, m)
  const shaft = (a, d, r, c = beam, m = WOOD, n = 6) => b.pipe([a, d], r, c, m, n)
  const turned = (x, y, z, prof, c, m = 14, n = 10) => b.lathe(x, y, z, prof, c, m, n)
  const post = (x, y, z, r, h, c = beam, m = WOOD, n = 9) =>
    turned(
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
  const glazes = [accent, trim, ivory, patina, tile, brass]
  // A split circle, petalled centre and a repeated pierced border, cut in
  // the same proportions on lanterns, shop hangings and stone marquetry.
  function seal(x, y, z, r, c, m = 14) {
    const n = 4 + (seed % 5),
      q = seed % 3
    const p = (a, d) => V(x + d * r * sin(a), y + d * r * cos(a), z)
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n
      for (let j = 0; j < 5; j++) {
        const u = a + ((j + 0.125) * TAU) / (5.25 * n),
          v = u + TAU / (5.25 * n)
        b.face(p(u, 0.91), p(v, 0.91), p(v, 1), p(u, 1), c, m)
      }
      const A = p(a, 0.195),
        B = p(a - (0.32 * TAU) / n, 0.511),
        C = p(a, 0.795),
        D = p(a + (0.32 * TAU) / n, 0.511)
      if (q === 0) b.face(A, B, C, D, c, m)
      else {
        const F = p(a + (q === 1 ? 0.121 : 0), 0.472)
        b.tri(B, A, F, c, m)
        b.tri(B, F, C, c, m)
        b.tri(C, F, D, c, m)
        if (q === 2)
          b.tri(p(a + PI / n, 0.691), p(a + (0.664 * PI) / n, 0.816), p(a + (1.336 * PI) / n, 0.816), c, m)
      }
      b.tri(p(a, 0.154), p(a + TAU / n, 0.154), V(x, y, z), c, m)
    }
  }
  function jug(x, y, z, s, c, tall = false) {
    const p = tall
      ? [
          [0, 0.121],
          [0.347, 0.147],
          [0.433, 0.064],
          [0.572, 0.047],
          [0.597, 0.076],
          [0.623, 0.073],
        ]
      : [
          [0, 0.123],
          [0.13, 0.205],
          [0.264, 0.2],
          [0.335, 0.133],
          [0.373, 0.149],
          [0.398, 0.134],
        ]
    turned(
      x,
      y,
      z,
      p.map(([a, d]) => [a * s, d * s]),
      c,
      14,
      9,
    )
    post(x, y + s * (tall ? 0.615 : 0.394), z, s * (tall ? 0.045 : 0.105), 0.024 * s, ink, 14)
    if (tall) post(x, y + 0.617 * s, z, 0.047 * s, 0.054 * s, cask)
  }
  function cog(x, y, z, r) {
    b.ring(x, y, z, r, r, 0.074 * r, brass, METAL, 18, 4)
    b.ring(x, y, z, r * 0.31, r * 0.31, 0.123 * r, iron, METAL, 10, 5)
    for (let i = 0; i < 12; i++)
      b.place(x, y, z, [0, 0, (i * PI) / 6], () => {
        box(0, r * 1.039, 0, 0.243 * r, 0.217 * r, 0.186 * r, brass, METAL)
        if (i % 2) box(0, 0.61 * r, 0, 0.126 * r, 0.685 * r, 0.119 * r, iron, METAL)
      })
  }
  function blade(x, y, z, s) {
    box(x - 0.51 * s, y, z, 0.416 * s, 0.077 * s, 0.078 * s, ink, 14)
    for (let i = 0; i < 4; i++)
      box(x - (0.68 - i * 0.089) * s, y, z, 0.026 * s, 0.086 * s, 0.081 * s, brass, METAL)
    box(x - 0.311 * s, y, z, 0.042 * s, 0.231 * s, 0.114 * s, brass, GOLD)
    const p = (u, v) => V(x + u * s, y + v * s, z)
    b.face(p(-0.29, -0.046), p(0.657, -0.013), p(0.786, 0.089), p(-0.29, 0.061), 0xafcad3, METAL)
    b.tri(p(-0.29, -0.046), p(0.657, -0.013), p(-0.29, -0.034), ivory, METAL)
  }
  function catchFish(x, y, z, s) {
    turned(
      x,
      y,
      z,
      [
        [0, 0.132, 0.029],
        [0.098, 0.041, 0.013],
        [0.319, 0.123, 0.082],
        [0.598, 0.103, 0.071],
        [0.721, 0.024, 0.021],
      ].map(([h, w, d]) => [s * h, s * w, s * d]),
      (i, k) => tint(i < 5 ? 0xb5cdd1 : 0x4b6b85, k === 1 ? 0.67 : 1),
      METAL,
      7,
    )
    b.ball(x, y + 0.589 * s, z + 0.069 * s, 0.021, 0.022, 0.021, ink, 14, 5)
  }
  function basket(x, y, z, s, c) {
    turned(
      x,
      y,
      z,
      [
        [0, 0.197 * s],
        [0.111 * s, 0.314 * s],
        [0.158 * s, 0.339 * s],
      ],
      cask,
      WOOD,
      10,
    )
    post(x, y + 0.151 * s, z, 0.338 * s, 0.031 * s, brass, WOOD)
    for (let i = 0; i < 9; i++) {
      const d = i > 6 ? 0.085 : 0.214
      b.ball(
        x + d * s * cos(i * 0.897),
        y + (i > 6 ? 0.306 : 0.221) * s,
        z + d * s * sin(i * 0.897),
        0.103 * s,
        0.092 * s,
        0.104 * s,
        tint(c, 0.93 + 0.137 * sin(i * 3)),
        14,
        5,
      )
    }
  }
  // The shelves go deep into the recess under the eaves. Long objects hang
  // from a rail, with smaller, differently glazed wares on the counter.
  function stock(mode) {
    const color = (i) => glazes[(i + seed) % glazes.length]
    for (let j = 0; j < 2; j++) {
      const h = 1.156 + j * 0.699
      box(0, h, -0.842, 3.98, 0.083, 0.433, cask)
      if (mode === 'forge') {
        for (let i of sides)
          for (let k = 0; k < 2; k++) blade(i * 0.896, h + 0.183 + k * 0.269, -0.621, k ? 0.949 : 1.101)
      } else if (mode === 'gears') {
        for (let i = 0; i < 4; i++) cog(i * 0.929 - 1.397, h + 0.337, -0.681, 0.183 + 0.087 * ((j + i) % 2))
      } else if (mode === 'tackle') {
        if (j) {
          shaft(V(-1.912, 2.638, -0.578), V(1.912, 2.638, -0.578), 0.039, brass)
          for (let i = -6; i <= 6; i++) {
            const s = 0.893 + 0.157 * cos(i * 4.77)
            catchFish(0.295 * i, 2.638 - 0.72 * s, -0.578, s)
          }
        } else
          for (let i = -2; i <= 2; i++)
            basket(0.717 * i, h + 0.041, -0.797, 0.823, i % 2 ? 0xa05d43 : 0xd9cd98)
      } else if (mode === 'silk') {
        for (let i = 0; i < 8; i++) {
          const x = -1.63 + i * 0.463,
            y = h + 0.252
          shaft(V(x, y, -1.03), V(x, y, -0.502), 0.197, color(i + j), CLOTH, 10)
          b.ring(x, y, -0.506, 0.178, 0.178, 0.019, ivory, CLOTH, 9, 3)
          box(x, y, -0.508, 0.19, 0.19, 0.055, beam)
        }
      } else if (mode === 'apothecary') {
        for (let i = 0; i < 8; i++)
          for (let k = 0; k < 2; k++) {
            const x = 0.469 * i - 1.642,
              y = h + 0.207 + 0.304 * k
            box(x, y, -0.801, 0.447, 0.274, 0.427, tint(cask, 0.855 + 0.21 * cos(i + j)), WOOD)
            box(x, y, -0.576, 0.122, 0.043, 0.045, brass, METAL)
          }
      } else
        for (let i = 0; i < 8; i++)
          jug(
            0.462 * i - 1.621,
            h + 0.041,
            -0.773,
            0.81 + 0.124 * sin(i * 3.667 + j),
            color(i + j * 3),
            mode !== 'ceramic' && !!((j + i) % 2),
          )
    }
    for (let k = 0; k < 5; k++) {
      const x = (k - 2) * 0.701,
        z = 0.997 + 0.081 * sin(k + seed),
        y = 1.097
      if (k === 2) {
        // Leave a low, open space in front of the artisan's working hand.
        box(x, y + 0.028, z, 0.52, 0.056, 0.326, cask)
        if (mode === 'forge') blade(x, y + 0.109, z, 0.322)
        else jug(x + 0.086, y + 0.061, z, 0.349, ivory)
      } else if (mode === 'silk') {
        for (let i = 0; i < 3; i++)
          box(x, y + 0.052 + i * 0.119, z, 0.622, 0.112, 0.511, color(k + i), CLOTH, 0.041)
        box(x, y + 0.36, z, 0.089, 0.027, 0.519, ivory, CLOTH)
      } else if (mode === 'forge') {
        if (!k || k === 4) {
          post(x, y, z, 0.209, 0.341, iron, METAL)
          for (let i of sides)
            b.place(x, y + 0.172, z, [0, 0, PI / 2 + i * 0.186], () => blade(0.466, 0, 0, 0.811))
        } else {
          box(x, y + 0.089, z, 0.607, 0.178, 0.469, beam)
          for (let j = 0; j < 3; j++)
            b.place(x, y + 0.216, z + (j - 1) * 0.141, [0, 0, 0.034], () => blade(0, 0, 0, 0.391))
        }
      } else if (mode === 'gears') cog(x, y + 0.261, z, 0.228)
      else if (mode === 'tackle' || mode === 'treats' || (mode === 'tea' && k % 2)) {
        basket(
          x,
          y,
          z,
          0.928,
          (mode === 'tackle' ? [0xb3b6ad, 0xb86640, 0x829394] : [0xd97932, 0xc3362c, 0x95b039])[k % 3],
        )
      } else {
        jug(x, y, z, 0.92 + 0.31 * cos(k * 4.38 + seed), color(k), mode === 'apothecary' || k % 2)
        if (mode === 'tea' || mode === 'apothecary') jug(x + 0.233, y, z + 0.218, 0.435, ivory)
      }
    }
  }
  function nobori(x, y, z, s, c) {
    const top = 5.418
    post(x, y, z, 0.057, top + 0.144, beam)
    post(x, y + top, z, 0.084, 0.093, brass, GOLD)
    shaft(V(x - 0.142 * s, y + top, z), V(x + 1.111 * s, y + top, z), 0.048, beam)
    const P = (u, v) =>
      V(
        x + s * (0.047 + u * 0.978 + 0.109 * v * v),
        y + top - 0.054 - 3.393 * v + 0.061 * v * u,
        z + 0.047 * sin(12 * u + 4 * v) + v * 0.178,
      )
    for (let j = 0; j < 4; j++) post(x, y + top - 0.043 - j * 1.094, z, 0.084, 0.071, cask)
    const band = (l, r, m, n, c) =>
      b.skin(
        array(9, (j) => array(6, (i) => P(l + ((r - l) * i) / 5, m + ((n - m) * j) / 8))),
        c,
        flash,
        true,
        false,
      )
    band(0, 1, 0, 1, c)
    for (let u of [0.071, 0.896])
      b.pipe(
        array(11, (i) => P(u, i / 10)),
        0.017,
        ivory,
        flash,
        4,
      )
    for (let v of [0.069, 0.886, 0.917])
      b.pipe(
        array(8, (i) => P(i / 7, v)),
        0.016,
        ivory,
        flash,
        4,
      )
    const p = P(0.5, 0.263)
    seal(p.x, p.y, z + 0.129, 0.351, ivory, flash)
    for (let i = 0; i < 3; i++) {
      const a = P(0.5, 0.519 + i * 0.129)
      b.place(a.x, a.y, a.z + 0.07, [0, 0, PI * 0.25], () => box(0, 0, 0, 0.126, 0.126, 0.024, brass, flash))
    }
  }
  function lantern(x, y, z, k, c) {
    b.place(
      x,
      y,
      z,
      0,
      () => {
        turned(
          0,
          0,
          0,
          [
            [-0.492, 0.145],
            [-0.377, 0.271],
            [-0.126, 0.311],
            [0.226, 0.303],
            [0.375, 0.271],
            [0.468, 0.155],
          ],
          c,
          LIGHT,
          9,
        )
        for (let j of sides) post(0, j * 0.461 - 0.064, 0, 0.191, 0.122, ink, METAL)
        for (let i = -2; i <= 2; i++) post(0, 0.14 * i, 0, 0.313 - 0.006 * abs(i), 0.015, beam)
        post(0, -0.856, 0, 0.034, 0.341, accent, CLOTH)
        post(0, 0.49, 0, 0.028, 0.431, beam)
      },
      k,
    )
  }
  function windowBox(x, y, z, w) {
    box(x, y, z, w, 0.263, 0.421, beam)
    box(x, y + 0.129, z, w + 0.096, 0.081, 0.485, cask)
    for (let i = 0; i < 9; i++) {
      const u = (i - 4) * w * 0.113
      const a = sin(4.66 * i + seed)
      const p = V(x + u, y + 0.232 + 0.096 * a, z + 0.226)
      const offset = 0.276 + 0.101 * a
      const L = V(0.294, 0.14 * a, 0.08),
        M = V(0.14 * a, offset, -offset * 0.61)
      quad(
        b,
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].map(([u, v]) => p.clone().addScaledVector(L, u).addScaledVector(M, v)),
        V(0, 0.66, 0.72),
        i % 3 ? 0x5d923d : 0x9fad38,
        3,
        0.002,
        0.002,
        0.496,
      )
      if (i % 2 === 1)
        b.ball(p.x, p.y + 0.091, p.z + 0.033, 0.094, 0.084, 0.093, i === 3 ? ivory : accent, 14, 5)
    }
  }
  function cornice(width, level) {
    const open = ['garden', 'festival', 'bath', 'field'].includes(dye.profile)
    if (open) {
      for (let s of sides) windowBox(s * width * 0.313, 0.736, 0.631, width * 0.311)
      return
    }
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 0.411
      const c = i % 2 ? accent : trim
      const p = (u, v) =>
        V(
          x + u * 0.199,
          0.941 - 0.721 * v - 0.103 * sin(2.261 * i) * v,
          0.618 + 0.138 * v + 0.043 * sin(3.2 * u + v),
        )
      b.skin(
        array(4, (j) => array(5, (k) => p(k * 0.5 - 1, j / 3))),
        c,
        25,
        true,
        false,
      )
      if (i % 2 === 0) seal(x, 0.597, 0.767, 0.145, ivory, 25)
    }
  }
  function workshop(index, direction, variation) {
    const [mode, word] = workshops[index]
    const lacquer = variation ? trim : accent
    const shade = variation ? accent : tile
    const open = dry || harbor || index === 6
    const hearth = index === 1 || index === 7
    // A low timber sill and a panelled recess, with light filtering through
    // the louvred sides. A tapered canopy is rolled up over the counter.
    box(0, 0.078, 0, 4.77, 0.158, 3.035, stone, 0, 0.061)
    box(0, 1.817, -1.156, 4.34, 3.418, 0.196, beam)
    box(0, 1.881, -1.045, 4.023, 1.926, 0.053, ink)
    for (let q of sides) {
      for (let d of sides) {
        const x = 2.133 * q,
          z = d * 1.174
        post(x, 0.122, z, 0.102, 3.232, beam)
        post(x, 0.154, z, 0.165, 0.359, stone, 0)
        post(x, 2.994, z, 0.154, 0.237, lacquer)
        shaft(V(x, 2.33, z), V(q * 1.364, 3.181, z), 0.079, cask)
        shaft(V(x, 2.317, z), V(x, 3.194, z * 0.329), 0.076, cask)
      }
      box(q * 2.135, 1.711, -0.287, 0.107, 3.061, 1.631, plaster, 0)
      for (let j = 0; j < 7; j++) box(q * 2.212, 1.776, -0.983 + j * 0.239, 0.06, 2.807, 0.067, cask)
      box(q * 2.214, 0.597, -0.269, 0.107, 0.891, 1.814, beam)
      box(q * 2.13, 3.221, 0.015, 0.181, 0.22, 3.894, cask)
    }
    box(0, 0.551, 1.023, 4.231, 0.899, 0.699, beam)
    box(0, 1.032, 1.026, 4.423, 0.128, 0.834, cask, WOOD, 0.031)
    for (let i = 0; i < 18; i++)
      box((i - 8.5) * 0.226, 0.543, 1.397, 0.197, 0.766, 0.044, tint(cask, 0.822 + 0.121 * cos(i * 1.672)))
    for (let q of sides) box(0, 0.566 + q * 0.336, 1.439, 4.182, 0.074, 0.081, beam)
    stock(mode)
    box(0, 3.183, 1.32, 5.044, 0.247, 0.296, beam)
    const hammer = hearth || metal
    const H = snow ? 1.665 : open ? 0.662 : hammer ? 0.484 : 1.103
    const arch = (t) =>
      hammer ? sin(PI * t * 0.5) : open ? 0.28 * t + 0.72 * t * t : snow ? t : 0.51 * t + 0.49 * t * t
    const point = (u, t, s) =>
      V(
        u * (2.673 - t * (open ? 0.25 : hammer ? 0.013 : snow ? 0.421 : 1.092)),
        3.273 +
          H * arch(t) +
          ((hammer ? 0.026 : open ? 0.326 : 0.21) * u ** 6 - (open ? 0.214 : 0) * cos(PI * u * 0.55)) *
            (1 - t),
        s * (1 - t) * 1.944,
      )
    for (let s of sides) {
      const rows = array(6, (j) => array(17, (i) => point(i / 8 - 1, j / 5, s)))
      b.skin(
        rows,
        (i, j) => tint(open && Math.floor(i / 2) % 2 ? ivory : shade, 1 + 0.046 * cos(i * 3.142 + j * 0.4)),
        open ? CLOTH : metal ? METAL : ROOF,
        true,
        false,
      )
      b.pipe(rows[0], 0.086, beam, WOOD, 6)
      for (let i = 0; i < 17; i += open ? 4 : 1)
        b.pipe(
          rows.map((r) => r[i]),
          open ? 0.034 : 0.051,
          i % 4 === 0 ? cask : tint(shade, 1.28),
          open ? WOOD : 14,
          5,
        )
      for (let q of sides) b.tri(V(q * 2.412, 3.237, 0), point(q, 0, s), point(q, 1, s), shade, 14)
      box(0, 2.89, s * 1.38, 4.667, 0.51, 0.077, lacquer, WOOD)
    }
    const ridge = open || snow || hammer ? 2.722 : 1.842
    if (!open && !snow && !hammer && mode !== 'ceramic') {
      const c = mode === 'apothecary' ? accent : trim
      for (let q of sides) {
        const x = q * 1.781
        windowBox(x, 0.34, 1.678, 0.812)
        turned(
          x,
          3.257,
          0.244,
          [
            [0, 0.121],
            [0.347, 0.151],
            [0.67, 0.08],
            [0.788, 0.126],
          ],
          c,
          METAL,
        )
      }
    }
    if (mode === 'ceramic') {
      for (let q of sides) {
        const x = q * 2.166
        jug(x, 0.003, 1.64, 1.738, q > 0 ? accent : tile)
      }
    }
    if (open) {
      const h = 3.302 + H
      for (let i = -1; i <= 1; i++) post(i * 1.881, h, 0, 0.061, 0.412, brass, GOLD)
      for (let s of sides)
        for (let i = 0; i < 8; i++) {
          const x = s * (i * 0.27 + 0.226)
          shaft(V(x, h - 0.039, 0), V(x, h + 0.136 * sin((PI * i) / 7), 0), 0.044, cask)
        }
    }
    shaft(V(-ridge, 3.289 + H, 0), V(ridge, 3.289 + H, 0), 0.128, beam)
    if (hammer) {
      box(0.412, 3.763, 0.475, 2.211, 0.744, 0.38, iron, METAL, 0.131)
      box(0.412, 3.743, 0.673, 2.071, 0.547, 0.042, accent, METAL)
      box(0.421, 4.099, 0.503, 2.235, 0.066, 0.489, brass, METAL)
      if (hearth) cog(0.401, 3.762, 0.732, 0.493)
      for (let q of sides)
        for (let i = 0; i < 5; i++)
          box(0.411 + q * (0.608 + i * 0.081), 3.782, 0.704, 0.053, 0.392, 0.078, ink, METAL)
    }
    if (hearth) {
      post(-direction * 1.684, 3.121, -0.682, 0.195, 2.163, iron, METAL)
      for (let j of [4.713, 5.163]) post(-direction * 1.684, j, -0.682, 0.239, 0.116, brass, METAL)
    }
    for (let j = 0; j < 7; j++) {
      if (hammer && j > 0 && j < 6) continue
      const x = (j - 3) * 0.622
      const c = j === 3 ? ivory : lacquer
      const hem = array(6, (t) =>
        array(6, (k) =>
          V(
            x + (k / 5 - 0.5) * 0.607,
            3.234 - (t / 5) * (0.776 + 0.079 * cos(0.8 * j)) + 0.039 * cos(k * 1.24),
            1.898 + 0.037 * sin(k * 2 + j + t * 0.714) + 0.024 * t,
          ),
        ),
      )
      b.skin(hem, c, flash, true, false)
      b.pipe(hem[4], 0.012, j === 3 ? lacquer : ivory, flash, 3)
      if (j % 2) seal(x, 2.909, 2.031, 0.197, j === 3 ? lacquer : ivory, flash)
    }
    if (hammer) {
      box(0, 3.136, 1.932, 3.527, 0.26, 0.154, iron, METAL)
      for (let j = -2; j <= 2; j++) box(0.646 * j, 3.141, 2.019, 0.569, 0.053, 0.031, 0xffc763, LIGHT)
    }
    lantern(direction * 2.209, 2.467, 1.752, 0.825, flame)
    const x = -direction * 2.191
    box(x, 2.322, 1.724, 0.551, 1.84, 0.177, beam, WOOD, 0.025)
    box(x, 2.322, 1.833, 0.489, 1.756, 0.047, word % 3 ? ivory : ink)
    sign(b, x, 2.322, 1.882, 0.431, min(1.62, words[word].length * 0.502), word)
    if (!variation) nobori(direction * 2.493, 0, 0.877, -direction, shade)
    else lantern(-direction * 2.466, 2.818, 0.698, 0.642, accent)
  }
  // Find plots on the sides of the actual approach, taking the framing
  // of the monument into account. The counter must be visible from the path.
  function open(shot, clear, output) {
    if (site.id === 'ryuran') return
    const heading = shot.yaw
    const wanted = [
      primary,
      { tea: 0, bath: 0, fish: 2, loom: 3, kiln: 4, herb: 5, paper: 3, forge: 1, study: 7, harvest: 6 }[
        dye.trade
      ] ?? 0,
    ]
    if (wanted[1] === primary) wanted[1] = [6, 7, 4, 0, 6, 0, 3, 1][primary]
    const order = sin(heading) > 0.13 ? 1 : sin(heading) < -0.13 ? -1 : seed % 2 ? -1 : 1
    for (let j = 0; j < 2; j++) {
      const side = j ? -order : order
      let best = null,
        score = Infinity
      for (let z = shot.z - 5.8; z > -7; z -= 1.72)
        for (let w = 7.91; w < 35; w += 1.813) {
          const x = side * w,
            dx = x - shot.x,
            dz = z - shot.z
          const l = dx * cos(heading) - dz * sin(heading),
            d = -dx * sin(heading) - dz * cos(heading)
          const gap = abs(l) - 0.251 * d
          const cost = abs(d - (j ? 17 : 11)) * 0.732 + abs(gap - 5.911) + abs(w - 9) * 0.361
          if (gap < 4.131 || cost >= score || !clear(x, z, 3.073, 3.073, 0.68)) continue
          score = cost
          best = { x, z, a: Math.atan2(-x, Math.min(w * 0.842, max(w * 0.281, -dz * 0.774))) }
        }
      if (!best) continue
      const { x, z, a } = best
      const k = 1
      const mode = wanted[j]
      b.place(x, 0, z, a, () => workshop(mode, side, j), k)
      solids.push({ x, z, a, w: 2.353, d: 1.524, h: 3.353, slope: 0 })
      solids.push({
        x,
        z,
        a,
        w: 1.968,
        d: 1.148,
        h: 3.279 + (snow ? 1.665 : dry || harbor || mode === 6 ? 0.662 : metal ? 0.484 : 1.103),
        slope: 0.508,
      })
      output.push({ x, z, a, y: 0.158, k, num: 1, trade: workshops[mode][0] })
    }
  }
  function mosaic(x, z, r) {
    const c = tint(stone, 1.128)
    const p = (a, d, y) => V(d * r * cos(a), y, d * r * sin(a))
    b.place(x, 0, z, 0, () => {
      post(0, 0.002, 0, r, 0.024, tint(stone, 0.91), 0, 56)
      for (let j = 0; j < 3; j++) {
        const n = [28, 42, 48][j],
          u = [0.479, 0.683, 0.924][j],
          v = [0.676, 0.917, 0.991][j]
        for (let i = 0; i < n; i++) {
          const a = ((i + j * 0.473) * TAU) / n,
            d = a + TAU / n - 0.003
          const col =
            j === 1
              ? i % 2
                ? c
                : tint(c, 0.882)
              : tint(i % 4 === 0 ? accent : beam, j === 2 ? 1.167 : 1.421)
          b.face(p(a, u, 0.029), p(d, u, 0.029), p(d, v, 0.029), p(a, v, 0.029), col, 0)
        }
      }
      post(0, 0.026, 0, r * 0.474, 0.008, beam, 14, 32)
      b.place(0, 0.041, 0, [-PI * 0.5, 0, 0], () => seal(0, 0, 0, r * 0.422, tint(plaster, 0.87), 14))
    })
  }
  return { open, mosaic, cornice, seal }
}
