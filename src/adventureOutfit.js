import { Batch, CLOTH, METAL, PI, TAU, V, array, clamp, cos, mix, sin, tint } from './geo.js'
import { crease } from './fittedLimbs.js'
import {
  LEATHER,
  band,
  bell,
  buckle,
  dome,
  dye,
  measure,
  path,
  seam,
  sides,
  slab,
  smooth,
  strip,
} from './squadForms.js'
import { closure, flap, lamellar, pauldron, satchel } from './squadGear.js'
import { drape, tailor } from './squadTailor.js'

const ink = 0x182439,
  gold = 0xffc15d,
  paper = 0xffedcd,
  vermilion = 0xc13e28,
  hide = 0x613e31,
  steel = 0x3f5470

// A four-point compass on the schoolbag becomes a clasp and then the seal
// of office. All of these pieces move with the chest rather than the camera.
function compass(b, r, color) {
  // Facing +Z: a dished disc in a rolled rim, then two ranks of points.
  b.place(0, 0, 0, [PI / 2, 0, 0], () =>
    b.lathe(
      0,
      0,
      0,
      [
        [-0.006, r * 0.9],
        [0.001, r],
        [0.005, r * 0.97],
        [0.004, r * 0.88],
        [0.006, r * 0.45],
        [0.007, 0.0005],
      ],
      (i, j) => tint(ink, j === 3 ? 0.7 : 1.1),
      CLOTH,
      30,
    ),
  )
  b.ring(0, 0, 0.0055, r * 0.93, r * 0.93, 0.0054, gold, METAL, 30)
  const blade = (length, half, lift, pale, deep) => {
    for (const s of sides) {
      const side = V(half * s, half * 1.05, lift)
      const rows = array(4, (j) => {
        const f = j / 3
        return [
          V(0, mix(r * 0.06, length, f), lift + 0.007 * (1 - f)),
          side.clone().lerp(V(0, length, lift), f).setZ(lift),
        ]
      })
      b.skin(s > 0 ? rows : rows.map((q) => q.reverse()), s > 0 ? pale : deep, CLOTH, false, false)
    }
  }
  for (let i = 0; i < 4; i++) {
    b.place(0, 0, 0.0075, [0, 0, ((i + 0.5) * PI) / 2], () => blade(r * 0.5, r * 0.1, 0, gold, 0xb77931))
    b.place(0, 0, 0.0095, [0, 0, (i * PI) / 2], () => blade(r * 0.83, r * 0.2, 0, paper, color))
  }
  b.ball(0, 0, 0.0135, r * 0.15, r * 0.15, 0.007, gold, METAL)
}

const cut = [
  [0.073, 0.18, 0.13],
  [0.1, 0.187, 0.142],
  [0.134, 0.184, 0.14],
  [0.186, 0.179, 0.137],
  [0.24, 0.186, 0.138],
  [0.3, 0.201, 0.143],
  [0.36, 0.216, 0.15],
  [0.41, 0.227, 0.155, 0.002],
  [0.455, 0.231, 0.152, 0.004],
  [0.49, 0.2285, 0.142, 0.006],
  [0.52, 0.212, 0.13, 0.006],
  [0.545, 0.179, 0.117, 0.005],
  [0.562, 0.148, 0.106, 0.003],
  [0.58, 0.115, 0.093, 0.001],
].map(([y, w, d, z = 0]) => [y, w, d, z])

function shoulderStrap(b, body, s) {
  // School straps run up both sides of the chest, over the shoulder under
  // the scarf, and behind the bag.
  const { front, back } = body
  const x = 0.128
  const run = (side) =>
    [
      front(s * (x - 0.012 + side), 0.112, 0.001),
      front(s * (x - 0.009 + side), 0.19, 0.004),
      front(s * (x - 0.004 + side), 0.28, 0.005),
      front(s * (x + side), 0.37, 0.005),
      front(s * (x + side), 0.45, 0.006),
      V(s * (x + side), 0.541 - 0.5 * side, -0.086),
      V(s * (x + side), 0.555 - 0.5 * side, 0.004),
      V(s * (x + side), 0.543 - 0.5 * side, 0.094),
      back(s * (x + side), 0.46, 0.006),
      back(s * (x - 0.01 + side), 0.34, 0.005),
      back(s * (x - 0.018 + side), 0.18, 0.003),
    ].map((p) => p.toArray())
  const a = path(run(0.0235 * s), 28),
    c = path(run(-0.0235 * s), 28)
  strip(b, a, c, 0.0092, (i) => (i === 2 || i === 3 ? 0x7a4c39 : tint(hide, 0.82)), LEATHER)
  for (const u of [0.12, 0.88])
    b.pipe(
      a.slice(0, 13).map((p, j) => p.clone().lerp(c[j], u).add(V(0, 0, -0.0072))),
      0.0016,
      0xd09a5a,
      CLOTH,
      5,
    )
  const p = front(s * (x - 0.002), 0.348, 0.018)
  b.place(p.x, p.y, p.z, [-0.05, -s * 0.5, PI / 2], () => buckle(b, 0.052, 0.066, 0.0046))
  for (let i = 0; i < 3; i++) {
    const q = front(s * (x - 0.004), 0.3 - 0.022 * i, 0.0125)
    b.ball(q.x, q.y, q.z, 0.0034, 0.0034, 0.0018, 0x2b1c1b, LEATHER, 7)
  }
  const q = front(s * (x - 0.003), 0.318, 0.012)
  b.place(q.x, q.y, q.z, [0, -s * 0.5, 0], () => b.box(0, 0, 0, 0.056, 0.012, 0.009, tint(hide, 1.3), 0.004, LEATHER))
}

function schoolbag(b, accent) {
  b.place(0, 0.338, 0.215, [-0.03, 0, 0], () => {
    satchel(b, 0.33, 0.3, 0.13, hide)
    // Front pocket under the flap.
    slab(
      b,
      10,
      6,
      (u, v, lift) =>
        V(
          (u - 0.5) * 0.25,
          -0.132 + 0.12 * v,
          0.066 + lift + 0.014 * (sin(PI * u) * sin(PI * (0.1 + 0.75 * v))) ** 0.6,
        ),
      0.012,
      (i, j) => tint(0x8a5433, j < 2 ? 0.76 : 1),
      LEATHER,
    )
    const lid = flap(b, 0.342, 0.2, 0.136, 0.15, 0xae673b, LEATHER, 0xe3a765)
    for (const s of sides) closure(b, s * 0.106, 0.018, -0.108, 0.0905, 0.028, 0x4b2c24)
    const c = lid(0.5, 0.62, 0.011)
    b.place(c.x, c.y, c.z, [-0.02, 0, 0], () => compass(b, 0.078, accent))
    // Grab handle and side rings.
    b.pipe(
      path(
        [
          [-0.05, 0.15, -0.02],
          [-0.042, 0.182, -0.022],
          [0, 0.194, -0.022],
          [0.042, 0.182, -0.022],
          [0.05, 0.15, -0.02],
        ],
        14,
      ),
      0.0085,
      0x4b2c24,
      LEATHER,
      8,
    )
    for (const s of sides) {
      b.ball(s * 0.05, 0.156, -0.02, 0.011, 0.008, 0.011, gold, METAL, 8)
      b.place(s * 0.17, 0.06, 0, [0, PI / 2, 0], () => b.ring(0, 0, 0, 0.017, 0.017, 0.0034, gold, METAL, 18, 6))
    }
  })
}

function scrollCase(b, accent) {
  b.place(0, 0.314, 0.206, [0, 0, -0.93], () => {
    // Rolled paper inside a sleeve of lacquered leather with turned caps.
    b.lathe(
      0,
      0,
      0,
      [
        [-0.262, 0.069],
        [-0.256, 0.0745],
        [-0.15, 0.076],
        [0.15, 0.076],
        [0.256, 0.0745],
        [0.262, 0.069],
      ],
      (i) => tint(paper, i % 7 === 0 ? 0.88 : 1),
      CLOTH,
      32,
    )
    seam(b, 8, (u) => V(0.0765 * sin(0.7), mix(-0.25, 0.25, u), 0.0765 * cos(0.7)), 0.0028, 0xcdaa78, CLOTH)
    b.lathe(
      0,
      0,
      0,
      [
        [-0.142, 0.075],
        [-0.14, 0.0815],
        [-0.125, 0.0835],
        [0.125, 0.0835],
        [0.14, 0.0815],
        [0.142, 0.075],
      ],
      (i, j) => tint(accent, (j < 2 || j > 3 ? 0.7 : 0.94) * (i % 2 ? 1 : 0.97)),
      LEATHER,
      32,
    )
    // Woven diamonds round the middle.
    for (let i = 0; i < 10; i++) {
      const a = (i * TAU) / 10
      const at = (x, y) => V(0.0855 * sin(a + x / 0.085), y, 0.0855 * cos(a + x / 0.085))
      b.skin(
        array(3, (j) => array(3, (k) => at((k - 1) * 0.021 * (j === 1 ? 1 : 0.03), (j - 1) * 0.036))),
        i % 2 ? gold : paper,
        CLOTH,
        true,
        false,
      )
    }
    for (const s of sides) {
      for (const [y, r, h, c, m] of [
        [0.128, 0.0862, 0.022, ink, LEATHER],
        [0.107, 0.0856, 0.008, gold, METAL],
        [0.196, 0.0795, 0.024, hide, LEATHER],
      ])
        band(b, s * y, r, r, h, c, m, 0, 0, 32)
      b.lathe(
        0,
        s * 0.252,
        0,
        [
          [-0.026, 0.077],
          [-0.022, 0.0855],
          [-0.014, 0.088],
          [0.012, 0.088],
          [0.022, 0.083],
          [0.028, 0.068],
          [0.031, 0.05],
          [0.041, 0.046],
          [0.046, 0.034],
          [0.058, 0.029],
          [0.063, 0.017],
          [0.064, 0.0005],
        ].map(([y, r]) => [y * s, r]),
        (i, j) => (j === 2 || j === 3 ? tint(hide, i % 4 ? 1.1 : 0.86) : j > 6 ? gold : tint(hide, 0.8)),
        LEATHER,
        32,
      )
      const loop = V(0, s * 0.196, 0.084)
      b.place(loop.x, loop.y, loop.z, 0, () => b.ring(0, 0, 0.006, 0.013, 0.013, 0.003, gold, METAL, 16, 6))
    }
  })
}
// Broad sash over one shoulder, across to the other hip and back to the case.
function sling(b, { front, back }, accent) {
  const run = (d) =>
    [
      front(0.118 + d, 0.108 + 0.5 * d, 0.004),
      front(0.066 + d, 0.2 + 0.5 * d, 0.006),
      front(0.012 + d, 0.292 + 0.5 * d, 0.007),
      front(-0.044 + d, 0.386 + 0.5 * d, 0.007),
      front(-0.097 + d, 0.466 + 0.5 * d, 0.008),
      V(-0.136 + d, 0.546 + 0.62 * d, -0.082),
      V(-0.147 + d, 0.571 + 0.62 * d, 0.006),
      V(-0.134 + d, 0.546 + 0.62 * d, 0.094),
      back(-0.1 + d, 0.468 + 0.3 * d, 0.008),
      back(-0.05 + d, 0.39 + 0.3 * d, 0.012),
      back(d, 0.32 + 0.3 * d, 0.014),
    ].map((p) => p.toArray())
  const a = path(run(0.0315), 30),
    c = path(run(-0.0315), 30)
  strip(b, a, c, 0.0095, (i, j) => (i === 2 || i === 3 ? tint(accent, j % 2 ? 1 : 0.95) : tint(accent, 0.72)))
  for (const u of [0.03, 0.97])
    b.pipe(
      a.map((p, j) => p.clone().lerp(c[j], u).add(V(0, j > 14 && j < 21 ? 0.004 : 0, j < 17 ? -0.004 : 0.004))),
      0.0042,
      ink,
      CLOTH,
      6,
    )
  const p = front(-0.03, 0.362, 0.017)
  b.place(p.x, p.y, p.z, [0.04, PI + 0.12, 0], () => compass(b, 0.047, accent))
}

function jacket(b, grade, accent) {
  const coat = grade === 4 ? paper : grade === 3 ? ink : grade === 1 ? 0x394b62 : 0xe7be74
  const trim = grade === 4 ? vermilion : accent
  const pale = grade === 0 || grade === 4
  const body = tailor(cut, { slack: grade === 3 ? 0.3 : 1.25, bust: 0.011, ribs: 0.07 })
  const { on, front, back } = body
  const levels = [
    0.073, 0.1, 0.128, 0.143, 0.157, 0.17, 0.184, 0.2, 0.217, 0.236, 0.256, 0.278, 0.3, 0.324, 0.35, 0.376, 0.402,
    0.428, 0.454, 0.478, 0.5, 0.522, 0.543, 0.562, 0.58,
  ]
  const n = 48
  b.skin(
    levels.map((y) => array(n, (i) => on((i * TAU) / n, y))),
    (i, j) => {
      const k = drape((i * TAU) / n, levels[j])[1]
      return pale ? dye(coat, grade ? 0xc79c78 : 0xa36c38, (1 - k) * 1.6) : tint(coat, 1 + (k - 1) * 1.4)
    },
    CLOTH,
  )
  // The hem is a separate band, turned over a cord.
  b.skin(
    [
      [0.074, 0.001],
      [0.076, 0.008],
      [0.082, 0.013],
      [0.108, 0.012],
      [0.114, 0.006],
      [0.115, 0.0005],
    ].map(([y, off]) => array(n, (i) => on((i * TAU) / n, y + 0.004 * sin((5 * i * TAU) / n), off))),
    (i, j) => tint(trim, [0.42, 0.66, 0.92, 1.12, 0.87, 0.55][j] + 0.04 * sin(i * 2.3)),
    CLOTH,
  )
  const thread = grade === 4 ? gold : grade ? 0x6f86a4 : 0xa87038
  seam(b, 48, (u) => on(u * TAU, 0.121 + 0.004 * sin(5 * u * TAU), 0.0018), 0.0019, thread)
  // Yoke, shoulder and side seams.
  for (const s of sides) {
    seam(b, 12, (v) => on(PI + s * mix(0.2, 1.25, v), 0.455 - 0.028 * sin(PI * v) + 0.012 * v, 0.0016), 0.0019, thread)
    seam(b, 12, (v) => on(s * mix(0.03, 1.2, v), 0.437 + 0.016 * v, 0.0016), 0.0019, thread)
    seam(b, 14, (v) => on(s * 1.56, mix(0.125, 0.43, v), 0.0014), 0.0018, thread)
  }
  seam(b, 14, (v) => on(0, mix(0.125, 0.5, v), 0.0014), 0.0019, thread)
  // Facing sewn over the front opening, closed by toggles.
  const middle = (v) => mix(0.108, 0.556, v)
  const facing = grade === 4 ? vermilion : grade === 0 ? 0x2b3a55 : ink
  strip(
    b,
    array(19, (i) => front(0.017, middle(i / 18), 0.001)),
    array(19, (i) => front(-0.017, middle(i / 18), 0.001)),
    0.0072,
    (i) => (i === 2 || i === 3 ? facing : tint(facing, 0.76)),
  )
  for (const x of [-0.013, 0.013]) seam(b, 20, (v) => front(x, middle(v), 0.0072), 0.0019, gold, METAL)
  if (grade !== 3)
    for (const y of grade === 4 ? [0.176, 0.246, 0.316] : grade ? [0.176, 0.244] : [0.176, 0.262, 0.348]) {
      // Corded frogs: a loop on one side, a wooden toggle on the other.
      const cord = grade === 4 ? vermilion : hide
      for (const s of sides) {
        const line = [
          [0.006, 0.002],
          [0.03, 0.0065],
          [0.047, 0.009],
          [0.053, 0],
          [0.047, -0.009],
          [0.03, -0.0065],
          [0.006, -0.002],
        ].map(([x, dy]) => front(s * x, y + dy, 0.0105))
        b.pipe(line, 0.0042, cord, CLOTH, 6)
        const q = front(s * 0.044, y, 0.0125)
        dome(b, q.x, q.y, q.z, 0.0072, gold)
      }
      const p = front(0, y, 0.0165)
      b.place(p.x, p.y, p.z, [0, 0, PI / 2], () =>
        b.lathe(
          0,
          0,
          0,
          [
            [-0.021, 0.002],
            [-0.019, 0.006],
            [-0.004, 0.0082],
            [0, 0.0062],
            [0.004, 0.0082],
            [0.019, 0.006],
            [0.021, 0.002],
          ],
          (i, j) => (j === 3 ? gold : grade === 4 ? 0xffd79a : 0xa4683c),
          LEATHER,
          10,
        ),
      )
    }
  if (!grade) {
    for (const s of sides) shoulderStrap(b, body, s)
    return schoolbag(b, accent)
  }
  if (grade === 1) {
    scrollCase(b, accent)
    return sling(b, body, accent)
  }
  if (grade === 3) armour(b, body, accent)
  else regalia(b, body)
  const p = front(0, grade === 3 ? 0.425 : 0.409, grade === 3 ? 0.034 : 0.017)
  b.place(p.x, p.y, p.z, [grade === 3 ? 0.02 : 0.05, PI, 0], () => compass(b, 0.062, accent))
}
function armour(b, { on, front, back }, accent) {
  lamellar(b, on, { count: 5, low: 0.15, step: 0.061, n: 40, plate: steel, rim: gold, cords: [accent, paper] })
  // Rounded gorget plates in front and behind.
  for (const side of sides) {
    const plate = (u, v, lift) => {
      const k = 2 * u - 1,
        x = k * mix(0.15, 0.108, smooth(0.2, 1, v))
      const y = 0.424 + 0.09 * v + 0.022 * k * k * (1 - v) - 0.014 * bell(k * 2) * v
      return (side < 0 ? front : back)(x, y, lift + 0.0125 + 0.007 * (1 - k * k) * sin(v * PI))
    }
    slab(b, 14, 6, plate, 0.0095, (i, j) => tint(steel, j > 6 ? 0.86 : i % 2 ? 1.04 : 1), METAL)
    for (const v of [0.03, 0.97]) seam(b, 18, (u) => plate(u, v, 0.01), 0.0051, gold, METAL)
    for (const u of [0.013, 0.987]) seam(b, 6, (v) => plate(u, v, 0.0098), 0.0051, gold, METAL)
    for (const q of sides) {
      const p = plate(0.5 + q * 0.4, 0.45, 0.0115)
      dome(b, p.x, p.y, p.z, 0.0085, gold)
    }
  }
  for (const s of sides) {
    const run = (d) =>
      [
        front(s * 0.112 + d, 0.47, 0.022),
        front(s * 0.116 + d, 0.503, 0.017),
        front(s * 0.122 + d, 0.53 - 0.3 * s * d, 0.008),
        V(s * 0.134 + d, 0.546 - 0.62 * s * d, -0.046),
        V(s * 0.142 + d, 0.549 - 0.62 * s * d, 0.006),
        V(s * 0.134 + d, 0.546 - 0.62 * s * d, 0.056),
        back(s * 0.12 + d, 0.53 - 0.3 * s * d, 0.008),
        back(s * 0.112 + d, 0.503, 0.017),
        back(s * 0.11 + d, 0.47, 0.022),
      ].map((p) => p.toArray())
    strip(
      b,
      path(run(0.0225), 18),
      path(run(-0.0225), 18),
      0.009,
      (i) => tint(hide, i === 2 || i === 3 ? 1.15 : 0.8),
      LEATHER,
    )
    const p = front(s * 0.112, 0.482, 0.036)
    b.place(p.x, p.y, p.z, [-0.3, -s * 0.42, PI / 2], () => buckle(b, 0.044, 0.056, 0.0038))
  }
  b.place(0, 0.33, 0.176, [-0.02, 0, 0], () => compass(b, 0.104, accent))
}
// Twisted cords of office. They end above the arm paths of the two-handed
// seals.
function regalia(b, { front }) {
  for (const s of sides) {
    for (const [sag, r, turns, c1, c2] of [
      [0, 0.0072, 7, vermilion, 0xdb5b3d],
      [1, 0.0048, 9, gold, 0xd18f35],
    ]) {
      const line = path(
        [
          front(s * 0.186, 0.505, 0.01),
          front(s * (0.146 + 0.014 * sag), 0.474 - 0.034 * sag, 0.012),
          front(s * (0.088 + 0.018 * sag), 0.436 - 0.028 * sag, 0.013),
          front(s * 0.022, 0.413 - 0.01 * sag, 0.012),
        ].map((p) => p.toArray()),
        44,
      )
      for (const [q, c] of [
        [0, c1],
        [PI, c2],
      ])
        b.pipe(
          line.map((p, j) => {
            const a = (j / 44) * TAU * turns + q
            return p.clone().add(V(0, r * 0.72 * cos(a), r * 0.72 * sin(a)))
          }),
          r,
          c,
          CLOTH,
          5,
        )
    }
    // Shoulder knot and tassels under the seal.
    const k = front(s * 0.186, 0.505, 0.014)
    b.ball(k.x, k.y, k.z, 0.017, 0.015, 0.014, vermilion, CLOTH, 12)
    b.ring(k.x, k.y, k.z - 0.004, 0.015, 0.013, 0.0032, gold, METAL, 18, 6)
    const t = front(s * 0.024, 0.342, 0.0145)
    b.pipe([front(s * 0.014, 0.385, 0.012), front(s * 0.022, 0.362, 0.013), t], 0.0036, gold, METAL, 6)
    b.lathe(
      t.x,
      t.y,
      t.z,
      [
        [-0.058, 0.0125, 0.008],
        [-0.055, 0.013, 0.0085],
        [-0.02, 0.0105, 0.008],
        [-0.011, 0.0065, 0.006],
        [-0.004, 0.0098, 0.008],
        [0.004, 0.003, 0.003],
      ],
      (i, j) => (j === 3 ? gold : tint(vermilion, i % 2 ? 0.82 : 1.08)),
      CLOTH,
      14,
    )
  }
}

function sleeve(b, s, grade, accent) {
  const color = [0xe7be74, 0x394b62, null, ink, paper][grade]
  const trim = grade === 4 ? vermilion : accent
  const pale = grade === 0 || grade === 4
  const size = measure([
    [-0.163, 0.09, 0.101, 0],
    [-0.13, 0.092, 0.104, -0.002],
    [-0.09, 0.096, 0.108, -0.002],
    [-0.045, 0.101, 0.112, 0],
    [-0.005, 0.1, 0.112, 0.001],
    [0.03, 0.09, 0.103, 0.003],
    [0.055, 0.073, 0.085, 0.005],
    [0.071, 0.05, 0.059, 0.006],
    [0.079, 0.024, 0.029, 0.007],
    [0.081, 0.001, 0.001, 0.007],
  ])
  const levels = [
    -0.163, -0.15, -0.137, -0.124, -0.11, -0.095, -0.079, -0.062, -0.044, -0.026, -0.008, 0.01, 0.028, 0.045, 0.059, 0.07,
    0.077, 0.081,
  ]
  const n = 36
  const shape = (y, a) => {
    const [, w, d, z] = size(y)
    // crease() counts in millimetres.
    const p = V(1000 * w * sin(a), 1000 * y, 1000 * (d * cos(a) + z))
    p.shade = 1
    const o = s * sin(a),
      f = -cos(a)
    if (y > -0.14) {
      crease(p, a, PI - 0.55 * s, p.y + 62 - 44 * o, 17, 6)
      crease(p, a, PI - 0.7 * s, p.y + 108 - 38 * o, 15, 6)
      crease(p, a, 0.35 * s, p.y + 84 - 40 * o, 18, 6)
      crease(p, a, s * 1.45, p.y + 100 + 26 * f, 15, 5)
    }
    return p
  }
  const on = (y, a, off = 0) => {
    const p = shape(y, a).multiplyScalar(0.001)
    // The sleeve is cut lower on the outside.
    return V(p.x + off * sin(a), p.y - 0.014 * sin(a) * s * smooth(0.06, -0.1, y), p.z + off * cos(a))
  }
  b.skin(
    levels.map((y) => array(n, (i) => on(y, (TAU * i) / n))),
    (i, j) => {
      const k = shape(levels[j], (TAU * i) / n).shade
      return pale ? dye(color, grade ? 0xc79c78 : 0xa36c38, (1 - k) * 1.5) : tint(color, k)
    },
    CLOTH,
  )
  b.skin(
    [
      [-0.158, -0.008],
      [-0.166, -0.002],
      [-0.166, 0.005],
      [-0.161, 0.0075],
      [-0.14, 0.0072],
      [-0.135, 0.005],
      [-0.134, 0],
    ].map(([y, off]) => array(n, (i) => on(y, (TAU * i) / n, off))),
    (i, j) => tint(trim, j < 2 || j === 6 ? 0.6 : 1),
    CLOTH,
  )
  b.pipe(
    array(n + 1, (i) => on(-0.1295, (TAU * i) / n, 0.0018)),
    0.0024,
    gold,
    METAL,
    5,
  )
  if (grade === 3) {
    pauldron(b, s, {
      count: 4,
      size: 1.24,
      steel,
      rim: gold,
      cord: accent,
      laces: [0.14, 0.38, 0.62, 0.86],
      drop: -0.003,
    })
    return
  }
  // Service patch, padded and curved round the arm.
  const badge = (x, y, lift) => on(-0.062 + y, (s * PI) / 2 + (s * x) / 0.108, lift)
  if (grade === 4) {
    const p = badge(0, 0, 0.002)
    b.place(p.x, p.y, p.z, [0, (PI * s) / 2, 0], () => compass(b, 0.042, accent))
    return
  }
  b.skin(
    [1.02, 1, 0.66, 0.33, 0.01].map((k, j) =>
      array(26, (i) => {
        const a = (i * TAU) / 26
        return badge(0.041 * k * sin(a), 0.043 * k * cos(a), j ? 0.0062 : -0.002)
      }),
    ),
    ink,
    CLOTH,
  )
  b.pipe(
    array(27, (i) => badge(0.0372 * sin((i * TAU) / 26), 0.039 * cos((i * TAU) / 26), 0.0075)),
    0.0028,
    accent,
    METAL,
    6,
  )
  for (let j = 0; j <= grade; j++)
    b.pipe(
      [-1, -0.5, 0, 0.5, 1].map((u) => badge(0.021 * u, 0.009 - 0.02 * Math.abs(u) + 0.0125 * (j - grade / 2), 0.0085)),
      0.0036,
      paper,
      CLOTH,
      6,
    )
}

// Spacing is measured along the cloth. Sprinting changes the direction of
// each successive strip, so the embroidered hem never stretches into a trail.
function mantle(parent, mat, accent) {
  const b = new Batch()
  const cols = 41,
    rows = 59
  const at = (u, v) => V(u * 0.3, 0.56 - v * 1.096, 0.17)
  b.skin(
    array(rows, (j) => array(cols, (i) => at((2 * i) / (cols - 1) - 1, j / (rows - 1)))),
    paper,
    CLOTH,
    true,
    false,
  )
  // Everything sewn on the cape is laid out in cloth coordinates: across,
  // down, and height above the weave. It then rides on the moving folds.
  const sewn = []
  const base = b.p.length / 3
  const applique = (nu, nv, point, lift, color) => {
    const patch = array(nv + 1, (j) => array(nu + 1, (i) => point(i / nu, j / nv)))
    for (const row of patch) for (const [u, v] of row) sewn.push([u, v, lift])
    b.skin(
      patch.map((row) => row.map(([u, v]) => at(u, v))),
      color,
      CLOTH,
      true,
      false,
    )
  }
  const rect = (u0, u1, v0, v1, lift, color, nu = 2, nv = 2) =>
    applique(nu, nv, (u, v) => [mix(u0, u1, u), mix(v0, v1, v)], lift, color)
  // Lining, then the bound hem with its gold cords.
  rect(-0.995, 0.995, 0.004, 0.997, -0.005, dye(accent, 0x1a2036, 0.45), 40, 40)
  rect(-1, 1, 0.905, 1, 0.003, vermilion, 40, 4)
  rect(-1, 1, 0.888, 0.898, 0.0035, gold, 40, 1)
  rect(-1, 1, 0.985, 1.002, 0.005, ink, 40, 1)
  for (const s of sides) {
    rect(s * 0.915, s, 0.004, 0.906, 0.003, vermilion, 2, 44)
    rect(s * 0.888, s * 0.902, 0.004, 0.892, 0.0035, gold, 1, 44)
    rect(s * 0.978, s * 1.004, 0.004, 1, 0.005, ink, 1, 46)
  }
  // Stepped mountains along the hem.
  for (let i = 0; i < 7; i++) {
    const c = (i - 3) * 0.252
    for (const [w, h, lift, color] of [
      [0.112, i % 2 ? 0.062 : 0.09, 0.003, vermilion],
      [0.062, i % 2 ? 0.034 : 0.05, 0.0045, gold],
    ])
      applique(6, 5, (u, v) => [c + (2 * u - 1) * w * (1 - v * 0.98), 0.89 - h * v], lift, color)
  }
  // The star of the four winds in its diamond frame. A cape is wider than
  // its cloth coordinate suggests, so shapes are drawn in metres first.
  const heart = 0.36
  const draw = (x, y) => [x / mix(0.183, 0.401, Math.sqrt(heart)), heart + y / 1.096]
  const edge = (r, i, f) => {
    const a = (i * PI) / 2,
      c = ((i + 1) * PI) / 2
    return [r * mix(sin(a), sin(c), f), r * 1.12 * mix(cos(a), cos(c), f)]
  }
  for (let i = 0; i < 4; i++)
    for (const [r0, r1, lift, color] of [
      [0.176, 0.205, 0.0055, vermilion],
      [0.163, 0.17, 0.0055, gold],
    ])
      applique(
        12,
        3,
        (u, v) => {
          const p = edge(r0, i, u),
            q = edge(r1, i, u)
          return draw(mix(p[0], q[0], v), mix(p[1], q[1], v))
        },
        lift,
        color,
      )
  const ray = (a, length, half, lift, pale, deep) => {
    for (const s of sides)
      applique(
        3,
        7,
        (u, v) => {
          const w = half * s * u * (1 - v),
            y = mix(half * 1.05 * u, length, v)
          return draw(y * sin(a) + w * cos(a), -y * cos(a) + w * sin(a))
        },
        lift,
        s > 0 ? pale : deep,
      )
  }
  for (let i = 0; i < 4; i++) ray(((i + 0.5) * PI) / 2, 0.082, 0.02, 0.003, gold, 0xc98a34)
  for (let i = 0; i < 4; i++) ray((i * PI) / 2, 0.15, 0.036, 0.0042, vermilion, tint(accent, 0.82))
  applique(12, 2, (u, v) => draw(0.021 * v * sin(TAU * u), 0.021 * v * cos(TAU * u)), 0.006, gold)

  const cape = b.mesh(parent, mat)
  cape.frustumCulled = false
  const g = cape.geometry
  const p = g.attributes.position,
    normal = g.attributes.normal
  // Weave: a plain grid that alone defines the folds and their normals.
  const index = g.index.array.slice(0, (rows - 1) * (cols - 1) * 6)
  const pins = sewn.map(([u, v, lift]) => {
    const x = clamp((u + 1) / 2) * (cols - 1),
      y = clamp(v) * (rows - 1)
    const i = Math.min(cols - 2, Math.floor(x)),
      j = Math.min(rows - 2, Math.floor(y))
    return [j * cols + i, x - i, y - j, lift]
  })
  const n = V(),
    q = V(),
    e1 = V(),
    e2 = V(),
    corner = [V(), V(), V()]
  function relief() {
    const count = rows * cols
    normal.array.fill(0, 0, count * 3)
    for (let k = 0; k < index.length; k += 3) {
      for (let c = 0; c < 3; c++) corner[c].fromBufferAttribute(p, index[k + c])
      n.crossVectors(e1.subVectors(corner[1], corner[0]), e2.subVectors(corner[2], corner[0]))
      for (let c = 0; c < 3; c++) {
        const o = index[k + c] * 3
        normal.array[o] += n.x
        normal.array[o + 1] += n.y
        normal.array[o + 2] += n.z
      }
    }
    for (let k = 0; k < count; k++) {
      n.fromBufferAttribute(normal, k).normalize()
      normal.setXYZ(k, n.x, n.y, n.z)
    }
    pins.forEach(([k, x, y, lift], i) => {
      q.set(0, 0, 0)
      n.set(0, 0, 0)
      for (const [o, w] of [
        [k, (1 - x) * (1 - y)],
        [k + 1, x * (1 - y)],
        [k + cols, (1 - x) * y],
        [k + cols + 1, x * y],
      ]) {
        q.addScaledVector(e1.fromBufferAttribute(p, o), w)
        n.addScaledVector(e2.fromBufferAttribute(normal, o), w)
      }
      n.normalize()
      // The weave is wound towards the wearer.
      q.addScaledVector(n, -lift)
      p.setXYZ(base + i, q.x, q.y, q.z)
      normal.setXYZ(base + i, n.x, n.y, n.z)
    })
    normal.needsUpdate = true
  }
  return (time, speed, lean, bank, twist) => {
    let y = 0.56,
      z = 0.105
    for (let j = 0; j < rows; j++) {
      const f = j / (rows - 1)
      const wave = f * 7 - time * 3.4
      const angle =
        0.185 + 0.75 * Math.exp(-f * 13) + clamp(f * 3) * (0.95 * speed - 0.52 * lean + 0.105 * sin(wave))
      y -= cos(angle) * 0.0189
      z += sin(angle) * 0.0189
      const width = mix(0.183, 0.401, Math.sqrt(f))
      const pull = f * (0.12 * bank - 0.155 * twist + 0.046 * sin(wave))
      for (let i = 0; i < cols; i++) {
        const u = (2 * i) / (cols - 1) - 1
        const fold = (0.016 + f * 0.021) * cos(12 * u + 0.53 * sin(wave))
        p.setXYZ(
          j * cols + i,
          width * u + pull,
          y + (0.109 * f + 0.015) * u * u + 0.029 * f * sin(4 * u + wave),
          z + fold - (0.057 + 0.064 * f) * u * u,
        )
      }
    }
    relief()
    p.needsUpdate = true
  }
}

export function adventureOutfit({ grade, affinity }) {
  const accent = { wind: 0x26c594, water: 0x388bfb, fire: 0xf44321 }[affinity] ?? vermilion
  return {
    grade,
    scale: [0.84, 0.904, 0.969, 1, 1.02][grade],
    length: [0.36, 0.63, 0.84, 1, 0][grade],
    accent,
    jacket: (b) => jacket(b, grade, accent),
    sleeve: (b, s) => sleeve(b, s, grade, accent),
    mantle: grade === 4 ? (parent, mat) => mantle(parent, mat, accent) : null,
  }
}
