import { market } from './quarryMarket.js'
import { Group, BufferAttribute } from 'three'
import {
  Batch,
  V,
  array,
  tint,
  sin,
  cos,
  TAU,
  STONE,
  GLASS,
  METAL,
  WOOD,
  CLOTH,
  LIGHT,
  CLIFF,
} from './geo.js'
import { random2 } from './cityPlans.js'
import { sign } from './ink.js'

// Silhouette, storeys, upper roof and radius of the limestone foundation.
// On the skyline the parapets, cornices and arched apertures are retained.
const silhouettes = [
  [3, 0, 1.05],
  [1, 1, 1.19],
  [4, 2, 1.08],
  [2, 0, 1.12],
  [3, 2, 0.95],
  [5, 1, 0.95],
  [2, 3, 1.13],
  [2, 2, 1.05],
  [1, 0, 1.16],
  [3, 3, 1.21],
  [4, 0, 0.91],
  [2, 1, 1.04],
]
const clay = [0xc7834c, 0xdd9759, 0xc45e37, 0xe6b77f, 0xbb6e43, 0xc9875a, 0xe2a467, 0xd18c52]
const stonework = [0xb86b3d, 0xa55735, 0xc47851, 0xae5e3a, 0xb36a41]
const soot = 0x422c2a,
  chestnut = 0x723824,
  red = 0x9e3521,
  ivory = 0xf5c587
export const quarrySign = (n) => [7, 12, 16, 19, 21][n % 5]
export function mass(n) {
  const [floors, roof, base] = silhouettes[n % silhouettes.length]
  const plinth = roof === 3 ? 4.7 : roof === 2 ? 1.67 : 0.48
  const height = floors * 3.48 + plinth
  return { floors, roof, base, plinth, height, radius: 5.84 * base }
}
// The outcrops are built up from offset spurs with shared bedding, rather
// than stretching one profile vertically for every mountain.
const strata = [
  [0, 1.43],
  [0.19, 1.22],
  [0.29, 1.05],
  [0.31, 1.046],
  [0.321, 1.123],
  [0.4, 1.091],
  [0.424, 0.928],
  [0.56, 0.84],
  [0.58, 0.89],
  [0.641, 0.86],
  [0.672, 0.71],
  [0.79, 0.673],
  [0.91, 0.598],
  [0.934, 0.625],
  [0.976, 0.591],
  [1, 0.473],
]
function hill(b, n, lod) {
  const fine = lod < 1,
    mid = lod < 2,
    far = lod > 2
  const col = stonework[n % 5],
    phase = n * 1.516 + 1
  const parts = far ? 2 : mid ? 8 : 4
  for (let k = 0; k < parts; k++) {
    const w = !k ? 10.16 : 3.86 + 2.25 * random2(n, k)
    const h = !k ? 32 : k == 1 ? 23.6 : k <= 4 ? 7 + 21 * random2(k, n + 11) : 2.7 + 6 * random2(n + 17, k)
    const a = phase + k * 2.39,
      rho = k ? 8.2 + random2(n + 7, k) * 1.76 : 0
    const x = sin(a) * rho,
      z = cos(a) * rho
    const steps = far ? 7 : mid ? (k ? 12 : 21) : k ? 7 : 11
    const breaks = far
      ? [0, 5, 11, 15]
      : !mid || k > 4
        ? [0, 2, 5, 6, 9, 10, 12, 15]
        : strata.map((_, i) => i)
    const slant = 0.7 + random2(n + 12, k + 2) * 2.1
    const base = Math.min(h * 0.48 + 1, 7)
    function point(j, i) {
      const [t, width] = strata[j],
        phi = (i / steps) * TAU
      const spine = phase + 0.52 * t + 0.62 * k,
        shift = phi + spine
      const bed = 1 + 0.088 * sin(phi * 3 + spine) + 0.054 * sin(t * 16 - phi * 2) + 0.071 * cos(phi + 9 * t)
      const r =
        w *
        width *
        bed *
        (1 + 0.147 * sin(4 * phi + spine) + 0.166 * sin(2 * phi + phase) + 0.083 * cos(9 * phi + spine))
      const y =
        -base +
        (h + base) * t +
        (0.62 * cos(shift * 2) + 0.38 * sin(spine + phi * 5) + 0.39 * sin(shift * 3)) *
          Math.min(h * 0.054, 1.58) *
          t
      return V(
        x + r * sin(phi) + t * slant * cos(phase),
        y,
        z + r * 0.813 * cos(phi) + t * slant * sin(phase),
      )
    }
    const rings = breaks.map((j) => array(steps, (i) => point(j, i)))
    const pigmentation = (i, j) =>
      tint(
        col,
        (0.728 + 0.39 * strata[breaks[j]][0] + 0.13 * sin(i * 2.6 + n) + 0.047 * cos(i * 83 + phase)) *
          (breaks[j] === 6 || breaks[j] === 10 ? 1.27 : breaks[j] === 3 ? 0.648 : 1),
      )
    b.skin(rings, pigmentation, CLIFF, far || !mid)
    const top = rings.at(-1),
      center = V(x + slant * cos(phase), h + 0.22, z + slant * sin(phase))
    for (let i = 0; i < steps; i++) b.tri(center, top[i], top[(i + 1) % steps], tint(col, 1.24), CLIFF)
    if (mid && k < 4) {
      for (let i = 0; i < steps; i += 3) {
        const j = i % 2 ? 10 : 6,
          p = rings[j][i],
          s = 0.36 + 0.51 * random2(i, n + k)
        b.ball(p.x, p.y - 0.38 * s, p.z, s, s * 0.66, s * 0.85, clay[(i + n) % 6], CLIFF, 6)
      }
    }
  }
  if (fine) {
    for (let j = 0; j < 21; j++) {
      const a = j * 2.4,
        r = 9.04 + random2(j, n) * 4.12,
        sz = 0.33 + 1.52 * random2(n + 9, j)
      b.ball(r * sin(a), -0.21, r * cos(a), sz, sz * 0.93, sz * 0.85, clay[j % 6], CLIFF, 7)
    }
  }
}
// The market runs across the game world's +z axis. The endpoints
// of each cable keep the same clearance as the roadside kiosks.
function pennants(b, n, lod) {
  const W = 4.37
  const edge = (x) => V(x, 4.59 + 0.83 * (x / W) ** 2 + 0.083 * x, 0.076 * x)
  for (const x of [-W, W]) {
    const p = edge(x)
    b.lathe(
      x,
      -1,
      p.z,
      [
        [0, 0.184],
        [1, 0.172],
        [1.68, 0.176],
        [1.71, 0.123],
        [1.04 + p.y, 0.105],
        [1.28 + p.y, 0.142],
      ],
      (i, j) => (j < 3 ? soot : chestnut),
      WOOD,
      8,
    )
    for (let y of [0.89, p.y - 0.37, p.y + 0.13])
      b.lathe(
        x,
        y,
        p.z,
        [
          [0, 0.152],
          [0.096, 0.163],
        ],
        ivory,
        METAL,
        7,
      )
  }
  b.pipe(
    array(19, (i) => edge((i / 9 - 1) * W)),
    0.029,
    soot,
    WOOD,
    5,
  )
  const colors = [0xb32e1b, 0xf2b65c, 0x236966, 0xe7852c, 0x9b2824, 0xf4dd9f]
  for (let j = -5; j <= 5; j++) {
    const x = j * 0.738,
      p = edge(x),
      c = colors[(j + 6 + n) % 6]
    if ((n === 0 && j % 2 === 0) || (n === 2 && j % 3 === 0)) {
      b.lathe(
        x,
        p.y - 0.74,
        p.z,
        [
          [0, 0.132],
          [0.092, 0.214],
          [0.215, 0.264],
          [0.482, 0.264],
          [0.61, 0.192],
          [0.664, 0.146],
        ],
        j === 0 ? 0xffba57 : 0xff8a36,
        LIGHT,
        lod ? 6 : 9,
      )
      for (const y of [p.y - 0.763, p.y - 0.109])
        b.lathe(
          x,
          y,
          p.z,
          [
            [0, 0.156],
            [0.096, 0.166],
          ],
          soot,
          WOOD,
          6,
        )
    } else {
      const rows = array(4, (r) =>
        array(4, (t) => {
          const u = (t / 3 - 0.5) * 0.637,
            v = r / 3
          return edge(x + u * (n === 1 ? 1 - v * 0.93 : 1)).add(
            V(
              0.08 * v,
              -v * (0.676 + 0.162 * cos(j)) - 0.09 * sin(v * 3),
              v * (0.129 + 0.164 * sin(12 * u + j)),
            ),
          )
        }),
      )
      b.skin(rows, (i, k) => (n === 1 ? c : k === 2 ? ivory : c), 25, false, false)
    }
  }
}
// A stone gallery links the two sides of the pass. Local ±16 are the
// supports. Only the length changes to fit each pair of buildings.
function gallery(b, n, lod) {
  const fine = lod < 1,
    mid = lod < 2
  const sandstone = n % 2 === 0 ? 0xaf5b32 : 0xc8814f
  const coping = 0xefbc7c,
    width = 1.38
  const profile = (t) => -1.11 - 4.1 * (1 - Math.sqrt(Math.max(0, 1 - t * t)))
  const count = mid ? 27 : 13
  const section = (t, gap) => [
    V(16 * t, profile(t), -width),
    V(16 * t, profile(t), width),
    V(16 * t, -0.28, width + gap),
    V(16 * t, -0.28, -width - gap),
  ]
  for (let i = 0; i < count; i++) {
    const u = (i * 2) / count - 1,
      v = ((i + 1) * 2) / count - 1
    const key = i === (count - 1) / 2
    const col = key ? coping : tint(sandstone, 0.896 + 0.182 * sin(7.21 * i))
    const shell = [section(u, key ? 0.186 : 0), section(v, key ? 0.186 : 0)]
    b.skin(shell, (q) => (q ? col : tint(col, 0.63)), CLIFF, false)
    if (mid)
      for (let s of [-1, 1]) {
        const voussoir = (t) => [
          V(16 * t, profile(t) - 0.056, s * width),
          V(16 * t, profile(t) - 0.056, s * 1.516),
          V(16 * t, profile(t) + 0.488, s * 1.537),
          V(16 * t, profile(t) + 0.488, s * width),
        ]
        b.skin([voussoir(u), voussoir(v)], tint(coping, i % 2 ? 1 : 0.854), CLIFF, false)
      }
  }
  b.box(0, -0.216, 0, 32, 0.432, 3.01, chestnut, 0.025, WOOD)
  for (const s of [-1, 1]) {
    const z = s * width
    b.box(0, -0.176, z, 32, 0.422, 0.434, coping, 0.024, CLIFF)
    for (let j = -5; j <= 5; j++) {
      const x = j * 2.88
      b.box(x, 0.512, z, 0.316, 1.17, 0.348, sandstone, 0.057, CLIFF)
      if (!mid) continue
      b.box(x, 1.127, z, 0.432, 0.152, 0.429, coping, 0.023, CLIFF)
      if (j % 3 === 0) {
        b.lathe(
          x,
          1.12,
          z,
          [
            [0, 0.184],
            [0.18, 0.169],
            [0.196, 0.253],
            [0.24, 0.17],
            [0.665, 0.17],
            [0.687, 0.284],
            [0.818, 0.083],
            [0.87, 0.02],
          ],
          (i, j) => (j === 3 ? 0xffbe55 : soot),
          WOOD,
          8,
          null,
          false,
        )
        b.lathe(
          x,
          1.37,
          z,
          [
            [0, 0.187],
            [0.388, 0.187],
          ],
          0xffba57,
          LIGHT,
          8,
        )
      }
      if (fine && j < 5)
        for (let m = 1; m <= 5; m++) b.box(x + 0.48 * m, 0.523, z, 0.074, 0.873, 0.082, chestnut, 0.01, WOOD)
    }
    for (const h of [0.223, 0.94]) b.box(0, h, z, 32, 0.132, 0.156, red, 0.018, WOOD)
    if (fine)
      for (const x of [-9, 9]) {
        const u = z * 1.16,
          c = 0xa83216
        const pts = array(5, (j) =>
          array(5, (i) =>
            V(
              x + (i - 2) * 0.376,
              0.91 - j * 0.683 - 0.19 * (j === 4 && i % 2),
              u + 0.087 * sin(i * 1.89 + j * 0.63),
            ),
          ),
        )
        b.skin(pts, (i, j) => (j === 3 ? ivory : c), 25, false, false)
      }
  }
}
function home(b, n, lod) {
  const { floors, roof, plinth, height: H, radius: r } = mass(n)
  const fine = lod === 0,
    mid = lod <= 1,
    far = lod >= 3
  const color = clay[n % 8],
    stripe = n % 3 === 0 ? red : chestnut
  const flag = [0x963c27, 0xd59f48, 0x236260, 0x484059][n % 4]
  const slots = far ? 7 : [9, 11, 10, 8, 12, 9, 10, 11, 8, 10, 9, 12][n % 12]
  const angle = TAU / slots
  const taper = [0.19, 0.04, 0.22, 0.07, 0.29, 0.12, 0.17, 0.1, 0.036, 0.16, 0.28, 0.1][n % 12]
  const radius = (y) => r * (1 - (Math.max(y - plinth, 0) * taper) / (H - plinth))
  const corner = (u, y, v = 0) => {
    const a = u * angle,
      rr = radius(y) * (1 + 0.026 * sin(a * 3 + n)) + v
    return V(rr * sin(a) + 0.045 * y * cos(n), y, rr * cos(a) + 0.022 * y * sin(n))
  }
  // Interpolate on the chord of each facade to keep frames embedded.
  const pos = (u, y, v = 0) => {
    const a = Math.floor(u + 0.5) - 0.5
    return corner(a, y, v).lerp(corner(a + 1, y, v), u - a)
  }
  const ring = (y, w = 0) => array(slots, (i) => corner(i - 0.5, y, w))
  const band = (profile, mat, txt = CLIFF) =>
    b.skin(
      profile.map(([y, w]) => ring(y, w)),
      mat,
      txt,
      false,
    )
  const post = (x, y, z, h, w, c, m = WOOD, s = 6) =>
    b.lathe(
      x,
      y,
      z,
      [
        [0, w],
        [h, w],
      ],
      c,
      m,
      s,
    )
  const cable = (p, q, th, c = chestnut) => b.pipe([p, q], th, c, WOOD, 5)
  const front = (u, v, c, m = WOOD) => {
    const [a, y, z0] = u,
      [a2, h, z1] = v
    b.face(pos(a, y, z0), pos(a2, y, z0), pos(a2, h, z1), pos(a, h, z1), c, m)
  }
  band(
    [
      [-6, 0.65],
      [plinth, 0.28],
      [plinth + 0.16, 0],
    ],
    tint(color, 0.73),
    CLIFF,
  )
  if (roof === 3 && mid)
    band(
      [
        [plinth * 0.45, 0.45],
        [plinth * 0.55, 0.6],
        [plinth * 0.62, 0.3],
      ],
      ivory,
    )
  const border = (y, w, c) => {
    const points = ring(y, w)
    for (let i = 0; i < slots; i++) b.tri(points[i], points[(i + 1) % slots], V(0, y, 0), c, CLIFF)
  }
  for (let l = 0; l < floors; l++) {
    const y = plinth + l * 3.48
    const top = y + 3.48
    band(
      [
        [y, -0.03],
        [top, 0.018],
      ],
      tint(color, 1 - 0.054 * ((l + n) % 3)),
      STONE,
    )
    if (!far)
      band(
        [
          [top - 0.38, 0.015],
          [top - 0.245, 0.279],
          [top - 0.063, 0.27],
          [top + 0.024, -0.032],
        ],
        l === floors - 1 ? stripe : tint(color, 0.837),
      )
    for (let i = 0; i < slots; i++) {
      if (i !== 0 && (i * 13 + l * 3 + n) % 9 === 4) continue
      const main = !l && !i
      const w = main ? 0.298 : 0.18 + 0.066 * random2(i + 3 * n, l)
      const sill = y + (main ? 0.05 : 0.823),
        brow = y + 2.273
      const glow = random2(n + 16 * l, i * 49 + 2) < 0.145
      const edge = 0.073
      const pane = glow ? 0xffbe71 : 0x303437
      if (!mid) {
        // Budget for distant houses: two triangles still read as a
        // recess, one more catches the semicircular head of the arch.
        front([i - w, sill, 0.077], [i + w, brow, 0.077], glow ? 0xe4a45f : soot, WOOD)
        if (!far)
          b.tri(pos(i - w, brow, 0.079), pos(i, brow + 0.49, 0.094), pos(i + w, brow, 0.079), chestnut, WOOD)
        continue
      }
      const arch = (dw, ds, d) => [
        pos(i - w - dw, sill - ds, d),
        ...array(fine ? 7 : 4, (q) => {
          const a = (q / (fine ? 6 : 3)) * Math.PI
          return pos(i - (w + dw) * cos(a), brow + (0.57 + ds) * sin(a), d)
        }),
        pos(i + w + dw, sill - ds, d),
      ]
      const outer = arch(0.05, 0.13, 0.114),
        inner = arch(0, 0, 0.171)
      b.skin([inner, outer], (u) => (u === 0 || u % 2 ? ivory : tint(color, 0.76)), CLIFF, false)
      front(
        [i - w, sill, 0.131],
        [i + w, brow, 0.131],
        main ? chestnut : pane,
        main ? WOOD : glow ? LIGHT : GLASS,
      )
      for (let q = 1; q < inner.length - 2; q++)
        b.tri(inner[q], inner[q + 1], pos(i, brow, 0.169), soot, WOOD)
      front([i - w - 0.02, brow - 0.075, 0.194], [i + w + 0.02, brow + 0.017, 0.194], stripe)
      if (!fine) continue
      for (let j of [-1, 0, 1])
        front([i + j * w - 0.014, sill, 0.214], [i + j * w + 0.014, brow, 0.214], soot)
      if (!main) front([i - w, sill + 0.61, 0.213], [i + w, sill + 0.671, 0.213], soot)
      cable(pos(i - w - 0.07, sill, 0.241), pos(i + w + 0.07, sill, 0.241), 0.103, ivory)
      if (i % 4 === 2 || main) {
        const canopy = (u, v) => pos(i + u * 0.36, brow + 0.64 - v * 0.51 + 0.087 * u * u, 0.24 + v * 1.27)
        const rows = array(4, (j) => array(7, (k) => canopy(k / 3 - 1, j / 3)))
        rows.push(rows[3].map((p, k) => p.clone().add(V(0, -0.196 - 0.082 * (k % 2), 0))))
        b.skin(rows, (k, j) => (k % 3 === 0 ? ivory : flag), CLOTH, false, false)
        for (let s of [-1, 1]) cable(canopy(s, 1), pos(i + s * 0.283, brow - 0.25, 0.117), 0.048)
      }
    }
    if (mid && l > 0 && (l + n) % 2) {
      const points = (d, h) => array(9, (q) => pos((q - 4) * 0.36, y + h, d))
      b.skin(
        [points(0.025, 0.01), points(1.37, 0.01), points(1.37, -0.236), points(-0.04, -0.236)],
        chestnut,
        WOOD,
        false,
        false,
      )
      b.pipe(points(1.273, 0.99), 0.064, stripe, WOOD, 4)
      for (const q of points(1.273, 0)) post(q.x, q.y, q.z, 1.05, 0.061, soot, WOOD, 4)
      if (fine) b.pipe(points(1.273, 0.43), 0.055, soot, WOOD, 4)
    }
  }
  border(H, 0, tint(color, 1.09))
  band(
    [
      [H - 0.18, 0.176],
      [H + 0.23, 0.32],
      [H + 0.31, -0.23],
    ],
    ivory,
    CLIFF,
  )
  // Distinct crown profiles serve as rooftop landmarks among the quarries.
  // Align each crown with the offset centre of the top stone course.
  if (roof !== 0) {
    const upper = roof === 1 ? r * 0.39 : r * 0.545
    const h = roof === 1 ? 2.45 : 1.55
    const profile =
      n === 1 || n === 4
        ? [
            [0, 1],
            [0.74, 0.94],
            [1.43, 0.72],
            [1.72, 0.35],
          ]
        : n === 5 || n === 11
          ? [
              [0, 1],
              [0.08, 0.82],
              [1.54, 0.575],
              [1.64, 0.788],
              [1.8, 0.759],
            ]
          : n === 6 || n === 9
            ? [
                [0, 1],
                [0.25, 0.84],
                [0.33, 0.75],
                [0.69, 0.75],
                [0.86, 0.42],
              ]
            : [
                [0, 1],
                [0.79, 0.88],
                [0.94, 0.97],
                [1.05, 0.82],
              ]
    const x = 0.045 * H * cos(n) + (n === 1 || n === 11 ? -0.27 : n === 5 ? 0.208 : 0.026) * r
    const z = 0.022 * H * sin(n) - 0.081 * r
    const height = profile.at(-1)[0] * h
    b.lathe(
      x,
      H - 0.07,
      z,
      profile.map(([y, w]) => [h * y, w * upper]),
      (i, j) => (j === 1 ? stripe : j === 2 ? ivory : color),
      CLIFF,
      mid ? (n === 5 ? 7 : 11) : 7,
      null,
      false,
    )
    if (!far && n !== 1 && n !== 4)
      for (let s of [-1, 1])
        post(x + s * 0.36 * upper, H + height - 0.08, z, 1.43 + s * 0.31, 0.19, soot, METAL)
    if (mid && (n === 1 || n === 4 || n === 11)) {
      post(x, H + height - 0.097, z, 0.21, 0.38, red, CLIFF, 8)
      post(x, H + height + 0.11, z, 0.9, 0.085, chestnut, METAL)
    }
  }
  // Split rooflines into inhabited loggias, rain cisterns and low bakeries.
  if (!far && [2, 3, 7, 9, 10].includes(n)) {
    const size = Math.min(1, r * 0.176)
    b.place(
      0.045 * H * cos(n),
      H,
      0.022 * H * sin(n),
      0.24 * n,
      () => {
        const z = roof === 0 ? 0.73 : 3.3
        const w = roof === 0 ? 2.16 : 1.75,
          d = roof === 0 ? 1.67 : 0.87
        for (const side of [-1, 1]) {
          for (const s of [-1, 1]) post(s * w, 0, z + side * d, 2.52, 0.092, chestnut, WOOD, 5)
          if (mid) cable(V(-w, 2.38, z + side * d), V(w, 2.38, z + side * d), 0.087)
        }
        const cloth = array(5, (j) =>
          array(7, (i) => {
            const u = i / 3 - 1,
              v = j * 0.5 - 1
            return V(
              u * (w + 0.34),
              2.32 + 0.215 * u * u + 0.184 * cos(v * 3.1) + 0.16 * cos(i * 3),
              z + v * (d + 0.31),
            )
          }),
        )
        b.skin(cloth, (i) => (i % 3 === 0 ? ivory : flag), CLOTH, false, false)
        if (mid)
          for (const edge of [cloth[0], cloth[4]])
            b.skin(
              [edge, edge.map((p, i) => p.clone().add(V(0, -0.238 - 0.087 * (i % 2), 0)))],
              (i) => (i % 3 === 0 ? ivory : flag),
              25,
              false,
              false,
            )
        if (fine) {
          b.box(0, 0.363, z, 2.451, 0.73, 0.789, soot, 0.06, WOOD)
          for (let s of [-1, 1]) b.box(s * 1.487, 0.258, z, 0.376, 0.52, 0.473, chestnut, 0.04, WOOD)
          b.lathe(
            0.57,
            0.74,
            z,
            [
              [0, 0.133],
              [0.272, 0.24],
              [0.4, 0.09],
              [0.473, 0.11],
            ],
            red,
            STONE,
            8,
          )
        }
      },
      size,
    )
  }
  if (!far && n % 4 === 0) {
    const w = 0.983,
      x = -r * 0.415,
      z = -r * 0.165
    b.lathe(
      x,
      H,
      z,
      [
        [0, w],
        [0.28, w * 1.16],
        [1.92, w * 1.05],
        [2.12, w * 0.963],
        [2.25, w * 0.42],
      ],
      0x89503c,
      METAL,
      10,
    )
    if (mid)
      for (const h of [0.48, 1.63])
        b.lathe(
          x,
          H + h,
          z,
          [
            [0, 1.19],
            [0.123, 1.19],
          ],
          soot,
          METAL,
          10,
        )
  }
  // Low side chambers are recessed into the main curved facade.
  if ([0, 2, 4, 5, 8, 11].includes(n)) {
    const steps = mid ? 11 : 7,
      turn = n % 3 ? 0.64 : -0.78
    b.place((n % 3 ? 1 : -1) * r * 0.793, 0, r * 0.261, turn, () => {
      const w = r * (n === 5 ? 0.428 : n === 11 ? 0.534 : 0.503),
        h = Math.min(H - 0.27, n === 5 ? H * 0.831 : n === 2 ? H * 0.654 : n % 2 === 0 ? 3.74 : 6.48)
      b.lathe(
        0,
        0,
        0,
        [
          [-4.8, w * 1.23],
          [0.5, w * 1.08],
          [h - 0.37, w * 0.91],
          [h - 0.16, w * 1.013],
          [h, w * 1.02],
          [h + 0.105, w * 0.93],
        ],
        (i, j) => (j > 3 ? ivory : j === 2 ? stripe : tint(color, 0.885)),
        STONE,
        steps,
        null,
        false,
      )
      if ((n === 5 || n === 2) && !far) {
        for (let l = 1; l <= Math.floor((h - 2.8) / 3.18); l++) {
          const y = h - 3.18 * l
          b.lathe(
            0,
            y,
            0,
            [
              [-0.19, w * 0.93],
              [0, w * 1.06],
              [0.21, w * 1.058],
            ],
            stripe,
            CLIFF,
            steps,
          )
          for (let q = -1; q <= 1; q++) {
            const a = (q * TAU) / steps
            b.place(0, 0, 0, a, () => b.box(0, y - 1.42, w * 0.982, 0.97, 1.42, 0.253, soot, 0, WOOD))
          }
        }
      }
      for (let q = -1; q <= 1; q++) {
        const a = (q * TAU) / steps
        b.place(w * 0.958 * sin(a), h - 1.42, w * 0.958 * cos(a), a, () => {
          b.box(0, 0, 0, 0.828, 1.302, 0.144, soot, 0, WOOD)
          if (mid) {
            b.box(0, -0.731, 0.01, 1.2, 0.154, 0.318, ivory, 0.024, CLIFF)
            b.box(0, 0.69, 0, 1.177, 0.103, 0.223, chestnut, 0.026, WOOD)
            b.box(0, 0, 0.084, 0.085, 1.229, 0.075, color, 0, WOOD)
          }
        })
      }
    })
  }
  if (mid) {
    const f = pos(2.51, 0.1, 0.326)
    post(f.x, 0, f.z, H + 0.73, 0.143, 0x755446, METAL, 7)
    const pp = pos(-1.3, H, -0.66)
    post(pp.x, pp.y, pp.z, 3.33, 0.069, chestnut)
    const q = pp.clone().add(V(0, 2.95, 0)),
      end = q.clone().add(V(1.9, 0.05, 0.083))
    b.face(q, end, end.clone().add(V(0.17, -1, 0.21)), q.clone().add(V(0, -1.23, 0)), flag, 25)
    if (fine) {
      const w = pos(0, plinth + 0.25, 0.32)
      b.place(w.x, 0, w.z, 0, () => {
        const count = Math.ceil(plinth / 0.28)
        for (let j = 0; j < count; j++) {
          const h = plinth * (1 - j / count)
          b.box(0, h * 0.5 - 2, j * 0.336, 2.52, h + 4, 0.412, ivory, 0.027, CLIFF)
        }
        b.box(1.93, plinth + 2.242, 0.284, 0.786, 1.373, 0.207, ivory, 0.038, WOOD)
        sign(b, 1.93, plinth + 2.242, 0.411, 0.657, 0.762, quarrySign(n))
        for (let s of [-1, 1]) {
          b.ball(s * 1.27, plinth + 2.33, 0.673, 0.187, 0.325, 0.189, 0xf5ad58, LIGHT, 8)
          post(s * 1.27, plinth + 2.53, 0.673, 0.324, 0.047, soot)
        }
      })
    }
  }
}
export function escarpment(kind, n, lod, mat) {
  const b = new Batch(true),
    g = new Group()
  if (kind === 'house') home(b, n, lod)
  else if (kind === 'gallery') gallery(b, n, lod)
  else if (kind === 'market') market(b, n, lod)
  else if (kind === 'flags') pennants(b, n, lod)
  else hill(b, n, lod)
  const geom = b.mesh(g, mat).geometry
  if (!geom.attributes.uv)
    geom.setAttribute('uv', new BufferAttribute(new Float32Array(2 * geom.attributes.position.count), 2))
  geom.computeBoundingSphere()
  return geom
}
