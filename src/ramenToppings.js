import { V, array, tint, sin, cos, PI, TAU, WOOD } from './geo.js'
import { SKIN } from './stallWares.js'

// Food shared by the cooking game and the bowls eaten in the houses, at the
// size of Sumi's big bowl. The glossy finish has a grain made for lacquer and
// leather, so wide pale surfaces stay plain and only small wet ones shine.
const strand = [0xffdf8e, 0xf3bd48, 0xffecb4, 0xf8cf66]

// Open turned surface: no caps, so hollow rings and rims stay hollow.
export const hoop = (b, rows, c, m, steps) =>
  b.skin(
    rows.map(([y, r]) => array(steps, (i) => V(r * sin((i * TAU) / steps), y, r * cos((i * TAU) / steps)))),
    c,
    m,
  )

// Noodles as a cook lays them: strands stay side by side in hanks that cross
// in the bowl, and the last one folds back on itself over the top.
export function noodles(
  b,
  { long = 0.13, lift = 0.02, r = 0.0044, count = 13, points = 15, sides = 5 } = {},
) {
  const lay = (path, i, n) =>
    b.pipe(
      array(n, (j) => path(j / (n - 1))),
      r,
      strand[(i * 3) % 4],
      SKIN,
      sides,
    )
  for (const [turn, base, bow] of [
    [1.45, -0.007, 0.012],
    [-0.62, -0.002, 0.02],
    [0.5, 0.005, -0.016],
  ])
    b.place(0, 0, 0, turn, () => {
      for (let i = 0; i < count; i++) {
        const u = (i / (count - 1)) * 2 - 1,
          reach = long * Math.sqrt(1.06 - 0.6 * u * u)
        lay(
          (t) => {
            const k = t * 2 - 1
            return V(
              reach * k,
              base +
                0.7 * r * sin(i * 2.4 + 3 * t) +
                lift * (1 - 0.45 * u * u) * (1 - k ** 4) -
                0.016 * k ** 4,
              u * long * 0.55 + bow * (1 - k * k) + 1.5 * r * sin(10 * t + i * 0.45),
            )
          },
          i,
          points,
        )
      }
    })
  // The folded end of the hank: loose hairpins, each a little out of line.
  const folds = Math.max(5, count - 7)
  b.place(0.004, 0, 0.006, -0.95, () => {
    for (let i = 0; i < folds; i++) {
      const ring = r * (1.5 + i * 2.15),
        leg = long * (0.78 - 0.07 * (i % 3))
      lay(
        (t) => {
          const a = Math.min(1, Math.max(0, (t - 0.25) / 0.5)) * PI,
            run = t < 0.25 ? 1 - t / 0.25 : t > 0.75 ? (t - 0.75) / 0.25 : 0,
            side = t < 0.5 ? 1 : -1
          return V(
            0.032 + (ring + 0.006 * sin(i * 2.4)) * sin(a) - leg * run,
            lift + r * (2.3 - 0.36 * i + 0.7 * sin(i * 2.1 + 3 * a)) - 0.034 * run ** 2.2,
            ring * cos(a) + side * (0.012 + 0.004 * i) * run * run + 1.1 * r * sin(12 * t + 0.4 * i),
          )
        },
        i + 1,
        points + 5,
      )
    }
  })
}

// Half a marinated egg: tan skin, tender white and a yolk still soft inside.
export function softEgg(b, steps = 28) {
  // Blunt at one end, and the yolk sits a little towards it.
  const oval = (p, a) => (p.z *= 1 + 0.09 * cos(a))
  b.lathe(
    0,
    0,
    0,
    [
      [0, 0.042, 0.052],
      [0.01, 0.074, 0.092],
      [0.026, 0.089, 0.11],
      [0.039, 0.089, 0.11],
      [0.043, 0.085, 0.106],
      [0.0432, 0.084, 0.105],
      [0.0445, 0.05, 0.06],
    ],
    (_, j) => [0xe9bd85, 0xeec795, 0xf2d0a2, 0xf6dcb6, 0xf9e6c8, 0xfff8ea, 0xfff3dc][j],
    0,
    steps,
    oval,
  )
  b.lathe(
    0,
    0,
    -0.01,
    [
      [0.0435, 0.06, 0.068],
      [0.0465, 0.057, 0.065],
      [0.0485, 0.046, 0.053],
      [0.0486, 0.045, 0.052],
      [0.0476, 0.012, 0.014],
    ],
    (_, j) => [0xffa01c, 0xffb52c, 0xffa21c, 0xf6780f, 0xf98a14][j],
    SKIN,
    steps,
  )
}

// A slice of rolled belly: roasted edge, lean meat and a winding seam of fat.
export function porkSlice(b, r = 0.062, steps = 22) {
  const t = r * 0.13
  const wave = (p, a) => {
    const k = 1 + 0.035 * sin(3 * a) + 0.02 * sin(5 * a + 1)
    p.x *= k
    p.z *= k
  }
  b.lathe(
    0,
    0,
    0,
    [
      [-t, 0.86],
      [-0.7 * t, 0.98],
      [0.7 * t, 1],
      [t, 0.94],
      [t, 0.92],
      [t, 0.6],
      [t, 0.05],
    ].map(([y, k]) => [y, k * r]),
    (i, j) => (j < 4 ? 0x7b3b1e : j === 4 ? 0xad6040 : tint(0xc98160, 0.94 + 0.1 * (i % 3))),
    SKIN,
    steps,
    wave,
  )
  for (const s of [1, -1]) {
    const seam = (e) =>
      array(26, (i) => {
        const k = i / 25,
          a = k * TAU * 1.7 + 0.6,
          m = r * (0.14 + 0.72 * k) + e * r * (0.035 + 0.055 * sin(k * 9) ** 2)
        const p = V(m * sin(a), s * (t + 0.0006), m * cos(a))
        wave(p, a)
        return p
      })
    b.skin([seam(-1), seam(1)], 0xf7dcc0, SKIN, true, false)
  }
}

// Toasted seaweed keeps a slight curl and fine ridges across the sheet.
export function noriSheet(b, w, h, curl = 0.008) {
  b.skin(
    array(5, (j) =>
      array(9, (i) =>
        V((i / 8 - 0.5) * w, curl * ((i / 4 - 1) ** 2 + 0.5 * sin(j * 1.3)), (j / 4 - 0.5) * h),
      ),
    ),
    (i, j) => tint(0x1b3024, (i % 2 ? 1.3 : 0.8) + (j === 0 || j === 4 ? 0.35 : 0)),
    SKIN,
    true,
    false,
  )
}

// Cut spring onion: dark skin outside, pale and hollow within.
export const scallion = (b, r = 0.017, c = 0x3f9428, steps = 10) =>
  hoop(
    b,
    [
      [-0.35 * r, r * 0.58],
      [-0.35 * r, r],
      [0.35 * r, r],
      [0.36 * r, r * 0.86],
      [0.36 * r, r * 0.58],
      [-0.35 * r, r * 0.58],
    ],
    (_, j) => (j === 1 || j === 2 ? c : 0xd3ee8a),
    SKIN,
    steps,
  )

// Seasoned bamboo shoots, ridged along the grain.
export function shoot(b, l = 0.082) {
  b.box(0, 0, 0, l, 0.012, 0.024, 0xc58a3e, 0.004, SKIN)
  for (const z of [-0.006, 0.006]) b.box(0, 0.0062, z, l * 0.84, 0.0012, 0.0022, 0x8d5a22, 0, WOOD)
}

// Broth is darker against the rim, with a painted glint along its far edge;
// discs of fat drift on top.
export function broth(b, r, deep, clear, steps = 48) {
  b.lathe(
    0,
    0,
    0,
    [
      [-0.012, r],
      [0, r],
      [0.0004, r * 0.93],
      [0.0008, r * 0.55],
      [0.001, r * 0.05],
    ],
    (_, j) => (j < 2 ? tint(deep, 0.66) : j === 2 ? deep : clear),
    0,
    steps,
  )
  for (const [from, to, k] of [
    [2.55, 3.7, 0.9],
    [3.86, 4.08, 0.905],
    [1.05, 1.5, 0.9],
  ])
    b.skin(
      [-1, 1].map((e) =>
        array(12, (i) => {
          const t = i / 11,
            a = from + (to - from) * t,
            q = r * (k + e * 0.017 * sin(t * PI))
          return V(q * sin(a), 0.0016, q * cos(a))
        }),
      ),
      0xffc46b,
      SKIN,
      true,
      false,
    )
}
export const oil = (b, x, y, z, r, c = 0xf2a02e, steps = 10) =>
  b.lathe(
    x,
    y,
    z,
    [
      [0, r],
      [r * 0.08, r * 0.86],
      [r * 0.09, r * 0.66],
      [r * 0.1, r * 0.1],
    ],
    (_, j) => (j < 2 ? 0xffd77a : c),
    SKIN,
    steps,
  )
