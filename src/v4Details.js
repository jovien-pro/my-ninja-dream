import { hostCloth } from './hostCloth.js'
import { V, PI, TAU, sin, cos, tint, CLOTH, METAL } from './geo.js'

const ivory = 0xe6e1d3,
  black = 0x20202a,
  wine = 0x8e3231
const sides = [-1, 1]
const cloud = new Set([
  'motoi',
  'atsui',
  'bluebee',
  'cee',
  'darui',
  'yurui',
  'omoi',
  'raikage2',
  'toroi',
  'samui',
])
export function details(b, v, at, { path, panel, band, welt }) {
  const { character: k, mid, hi } = v
  hostCloth(b, v, at, { path, panel, band })
  const seam = (pos, c, r = 0.0025, m = CLOTH) => b.pipe(path(hi ? 29 : mid ? 17 : 9, pos), r, c, m, 5)
  const stud = (a, y, h, r, c) => {
    const p = at(a, y, h)
    b.ball(p.x, p.y, p.z, r, r, r, c, METAL, hi ? 10 : 6)
  }
  if (cloud.has(k)) {
    // Overlapping padded panels stop below the free shoulder.
    const edge = (u, t, lift = 0) =>
      at(
        1.71 - 3.42 * u,
        0.156 + 0.033 * sin(PI * u) + t * (0.367 - 0.241 * u),
        0.023 + lift + 0.005 * sin(PI * t),
      )
    panel(b, v, edge, ivory, CLOTH, 35, 17)
    for (const t of [0, 0.16, 0.51, 0.84, 1])
      seam((u) => edge(u, t, 0.003), t === 1 || !t ? 0x706256 : 0xa59884, t === 1 ? 0.005 : 0.0025)
    for (const a of [-0.54, -0.27, 0.05, 0.33, 0.62]) {
      welt(b, v, at, a, 0.206, a + 0.067, 0.284, 0.19, 0xbfb5a6, 0.032, true)
      stud(a + 0.032, 0.27, 0.039, 0.005, 0x645951)
    }
    band(b, v, at, 0.118, 0.049, wine, 0.023, -0.01)
  }
  if (k === 'shibi' || k === 'jinin') {
    const col = 0x684638
    const dir = 1
    const belt = (u, t, z = 0) =>
      at(dir * (1.44 - 2.85 * u), 0.063 + 0.439 * u + 0.067 * (t - 0.5), 0.027 + z + 0.003 * sin(PI * t))
    panel(b, v, belt, col, CLOTH, 35, 7)
    for (const t of [0.09, 0.91]) seam((u) => belt(u, t, 0.003), tint(col, 1.42), 0.0014)
    for (const u of [0.31, 0.36]) seam((t) => belt(u, t, 0.007), 0xa89773, 0.0036, METAL)
  }
  if (k === 'komugi' || k === 'koharu' || k === 'chukichi') {
    band(b, v, at, 0.289, k === 'koharu' ? 0.087 : 0.108, k === 'komugi' ? 0xaab99b : ivory, 0.027, -0.182)
    if (k === 'chukichi')
      for (let i = -10; i <= 10; i++) stud(i * 0.11, 0.425 - 0.105 * cos(i * 0.112), 0.047, 0.015, 0x7b2c47)
  }
  if (k === 'doki' || k === 'tonbo') {
    for (let i = 0; i < 11; i++)
      band(
        b,
        v,
        at,
        0.109 + i * 0.035,
        0.039,
        tint(k === 'doki' ? 0xbba996 : 0x474555, 0.86 + 0.18 * sin(2 * i)),
        0.022 + 0.004 * cos(i),
        0.024 * sin(i),
      )
  }
  if (k === 'shibi') {
    b.lathe(
      0,
      0.27,
      0.266,
      [
        [-0.29, 0.013],
        [-0.26, 0.105],
        [-0.17, 0.169],
        [0, 0.195],
        [0.144, 0.171],
        [0.194, 0.127],
        [0.207, 0.065],
        [0.25, 0.069],
        [0.255, 0],
      ],
      0x684839,
      CLOTH,
      v.n,
    )
    for (const [dy, r] of [
      [-0.17, 0.177],
      [0.152, 0.174],
      [0.223, 0.078],
    ])
      b.lathe(
        0,
        0.27 + dy,
        0.266,
        [
          [-0.014, r],
          [0, r + 0.006],
          [0.014, r],
        ],
        black,
        METAL,
        v.n,
      )
    for (const s of sides) b.ball(0.081 * s, 0.284, 0.444, 0.016, 0.018, 0.009, black, METAL, 10)
  }
  if (k === 'hagoromo' || k === 'hamura' || k === 'momoshiki') {
    for (const s of sides)
      for (let i = 0; i < 3; i++) {
        const a = s * (0.143 + 0.317 * i),
          y = 0.394 + 0.029 * i
        stud(a, y, 0.023, 0.014, black)
        seam((t) => at(a + s * (0.067 - 0.17 * t * t), y + 0.034 * t, 0.028), black, 0.0048)
      }
    for (const s of sides) welt(b, v, at, 0.061 * s, -0.6, 0.061 * s, 0.363, 0.068, black, 0.012)
    if (k === 'hagoromo')
      for (let i = 0; i < 7; i++) {
        const angle = (i - 3) * 0.65
        b.ball(
          0.448 * sin(angle),
          0.27 + 0.432 * cos(angle),
          0.353,
          0.059,
          0.059,
          0.059,
          0x171421,
          METAL,
          v.n,
        )
      }
  }
  if (k === 'izuna' || k === 'kagami') {
    const circle = (a, y, lift = 0.042) => at(PI + a, y, lift)
    panel(
      b,
      v,
      (u, t) => circle(0.43 * cos(TAU * u) * t, 0.344 + 0.083 * sin(TAU * u) * t),
      ivory,
      CLOTH,
      28,
      8,
    )
    panel(
      b,
      v,
      (u, t) => circle(0.437 * cos(PI * u) * t, 0.344 + 0.084 * sin(PI * u) * t, 0.045),
      wine,
      CLOTH,
      21,
      6,
    )
    seam((t) => circle(0, 0.206 + t * 0.068), ivory, 0.012)
  }
  if (k === 'choza' || k === 'torifu') {
    const badge = (x, y, z = 0.063) => at(x, 0.343 + y, z)
    panel(b, v, (u, t) => badge(0.444 * t * cos(TAU * u), 0.109 * t * sin(TAU * u)), ivory, CLOTH, 29, 6)
    seam((t) => badge(0.444 * cos(TAU * t), 0.109 * sin(TAU * t), 0.067), wine, 0.008)
    for (const [x, y, a, h] of [
      [-0.23, 0.029, 0.23, 0.029],
      [0, 0.048, 0, -0.076],
      [-0.26, 0.073, -0.26, -0.061],
      [0.26, 0.073, 0.26, -0.061],
      [-0.24, -0.042, 0.24, -0.042],
      [-0.15, 0.011, -0.11, -0.021],
      [0.15, 0.011, 0.11, -0.021],
    ])
      seam((t) => badge(x + (a - x) * t, y + (h - y) * t, 0.069), black, 0.0054)
  }
  if (['jirobo', 'kidomaru', 'sakon', 'tayuya'].includes(k)) {
    for (const s of sides) {
      const loop = (t) =>
        V(s * (0.031 + 0.15 * sin(t * PI)), 0.084 + 0.057 * sin(t * TAU), 0.209 + 0.046 * sin(t * PI))
      const fall = (t) => V(s * (0.023 + 0.11 * t + 0.014 * sin(t * 7)), 0.079 - 0.385 * t, 0.222 + 0.062 * t)
      seam(loop, v.obi, 0.029)
      seam(fall, v.obi, 0.025)
      if (mid)
        for (const path of [loop, fall])
          seam((t) => path(t).add(V(0.026 * cos(t * 58), 0, 0.026 * sin(t * 58))), tint(v.obi, 0.69), 0.0031)
    }
    b.ball(0, 0.082, 0.231, 0.065, 0.044, 0.043, v.obi, CLOTH, v.n)
  }
  if (k === 'han') {
    for (const s of sides) {
      b.lathe(
        s * 0.081,
        0.393,
        0.176,
        [
          [-0.334, 0.041],
          [-0.261, 0.064],
          [0.097, 0.064],
          [0.159, 0.041],
          [0.198, 0.041],
          [0.207, 0.055],
          [0.218, 0.052],
          [0.22, 0.001],
        ],
        0x662a24,
        METAL,
        v.n,
      )
      for (const dy of [-0.21, 0.074, 0.196])
        b.lathe(
          s * 0.081,
          0.393 + dy,
          0.176,
          [
            [-0.012, 0.067],
            [0.01, 0.067],
          ],
          0x534b47,
          METAL,
          v.n,
        )
    }
  }
}
export function armGuards(b, v, s, band) {
  if (v.character === 'garo') {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.311, 0.038],
        [-0.284, 0.081],
        [-0.239, 0.092],
        [-0.105, 0.107],
        [-0.065, 0.104],
        [-0.042, 0.084],
      ],
      0x48424a,
      METAL,
      v.n,
    )
    for (let i = 0; i < 6; i++) {
      const a = (TAU * i) / 6
      b.lathe(
        0.101 * cos(a),
        0,
        0.101 * sin(a),
        [
          [-0.267, 0.012],
          [-0.253, 0.021],
          [-0.143, 0.021],
          [-0.123, 0.024],
          [-0.073, 0.024],
        ],
        i % 2 ? 0xa66945 : 0x89817b,
        METAL,
        8,
      )
    }
    for (const y of [-0.233, -0.088]) band(b, v, y, 0.117, 0.029, black, METAL)
  }
  if (v.character === 'raikage4') {
    for (let i = 0; i < 4; i++)
      band(b, v, -0.243 + 0.035 * i, 0.112 - 0.004 * i, 0.035, i === 3 ? 0x563e26 : 0xce943d, METAL)
  }
}
