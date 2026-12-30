import { V, TAU, sin, cos, tint, cylinder, WOOD, GOLD, METAL, LIGHT, CLOTH } from './geo.js'

// Each flight is modelled in its own frame. Keep the runner flush with the
// walking surface, including the last tread where it meets the upper landing.
export function furnishStairs(b, accent, seed) {
  const sides = [-1, 1]
  const runner = seed & 2 ? accent : 0xa82d30
  const oak = seed & 1 ? 0x9b5933 : 0xaf693c
  const lacquer = 0x52251e,
    ebony = 0x321f23,
    red = 0x8c3323
  const brass = 0xd69545,
    gold = 0xffce73,
    bronze = 0x815329
  const box = (x, y, z, w, h, d, c, k = 0, m = WOOD) => b.box(x, y, z, w, h, d, c, k, m)
  const bands = [
    [0.778, runner],
    [0.797, brass],
    [0.812, tint(runner, 0.73)],
    [0.933, tint(runner, 0.52)],
    [0.953, gold],
    [0.989, runner],
  ]
  for (let i = 0; i < 25; i++) {
    const y = (i + 1) / 5,
      edge = 4 - i * 0.32
    const plank = tint(oak, 0.96 + 0.082 * sin(i * 3.1 + (seed % 47)))
    box(0, y - 0.12, edge - 0.18, 4, 0.16, 0.28, tint(plank, 0.69))
    box(0, y - 0.03, edge - 0.166, 4, 0.056, 0.308, plank, 0.009)
    box(0, y - 0.067, edge - 0.031, 4, 0.022, 0.028, lacquer)

    // The woven border turns over the rounded nosing and down each riser.
    const fold = (x) => [
      V(x, y - 0.2, edge - 0.002),
      V(x, y - 0.016, edge - 0.002),
      V(x, y - 0.004, edge - 0.004),
      V(x, y, edge - 0.016),
      V(x, y, Math.max(-4, edge - 0.322)),
    ]
    for (const s of sides) {
      let a = fold(0)
      for (const [width, color] of bands) {
        const c = fold(s * width)
        for (let j = 0; j < 4; j++) {
          const wool = tint(color, [0.84, 0.97, 1.08, 1][j])
          if (s > 0) b.face(a[j], c[j], c[j + 1], a[j + 1], wool, CLOTH)
          else b.face(c[j], a[j], a[j + 1], c[j + 1], wool, CLOTH)
        }
        a = c
      }
      const x = s * 0.873
      if (i < 24)
        for (const u of [0.088, 0.236]) {
          const z = edge - u
          b.face(
            V(x - 0.048, y + 0.001, z),
            V(x, y + 0.001, z + 0.06),
            V(x + 0.048, y + 0.001, z),
            V(x, y + 0.001, z - 0.06),
            brass,
            CLOTH,
          )
        }
      const mid = y - 0.106
      b.face(
        V(x - 0.05, mid, edge),
        V(x, mid - 0.068, edge),
        V(x + 0.05, mid, edge),
        V(x, mid + 0.068, edge),
        gold,
        CLOTH,
      )
      cylinder(b, s * 1.23, y - 0.003, edge - 0.076, 0.022, 0.003, bronze, GOLD, 8)
    }

    // Five-petal brocade emblems in the centre of every fourth riser.
    if (i % 4 === 0) {
      for (const x of [-0.48, 0, 0.48]) {
        const petal = (t, r) => V(x + r * sin(t), y - 0.11 + r * cos(t), edge)
        for (let j = 0; j < 5; j++) {
          const t = (TAU * j) / 5
          b.face(
            petal(t, 0.007),
            petal(t + 0.51, 0.043),
            petal(t, 0.072),
            petal(t - 0.51, 0.043),
            brass,
            CLOTH,
          )
        }
      }
    }
  }

  // Hexagonal paper lanterns with a flared copper roof on the newel posts.
  function lantern() {
    cylinder(b, 0, 1.12, 0, 0.104, 0.083, bronze, GOLD, 12)
    cylinder(b, 0, 1.193, 0, 0.152, 0.044, ebony, WOOD, 6)
    cylinder(b, 0, 1.234, 0, 0.132, 0.37, 0xffb05f, LIGHT, 6)
    for (let j = 0; j < 6; j++) {
      const angle = (j * TAU) / 6
      cylinder(b, 0.132 * sin(angle), 1.223, 0.132 * cos(angle), 0.013, 0.385, ebony, WOOD, 6)
    }
    for (const y of [1.267, 1.545, 1.574]) cylinder(b, 0, y, 0, 0.14, 0.011, red, WOOD, 6)
    b.lathe(
      0,
      1.598,
      0,
      [
        [0, 0.17],
        [0.022, 0.17],
        [0.047, 0.103],
        [0.107, 0.03],
      ],
      (j, k) => (k === 0 ? brass : 0x324044),
      METAL,
      6,
      null,
      false,
    )
    b.ball(0, 1.716, 0, 0.034, 0.041, 0.034, gold, GOLD, 8)
  }

  const angle = Math.atan(5 / 8)
  for (const s of sides) {
    const x = s * 1.64
    function rail(y, w, h, color, mat = WOOD) {
      b.place(x, y + 2.6, 0, [angle, 0, 0], () => box(0, 0, 0, w, h, 7.6 / cos(angle), color, 0.009, mat))
    }
    rail(0.165, 0.159, 0.134, lacquer)
    rail(0.234, 0.167, 0.021, bronze, GOLD)
    rail(0.852, 0.104, 0.07, red)
    rail(0.914, 0.134, 0.028, brass, GOLD)
    rail(0.981, 0.171, 0.117, ebony)
    for (let i = 0; i <= 24; i++) {
      const z = 3.8 - (7.6 * i) / 24
      b.place(x, 2.6 - z * 0.625, z, 0, () => {
        if (i % 6 === 0) {
          box(0, 0.514, 0, 0.219, 1.116, 0.219, red, 0.016)
          for (const y of [0.052, 1.068]) {
            box(0, y, 0, 0.259, 0.104, 0.259, ebony, 0.011)
            box(0, y + 0.049, 0, 0.269, 0.021, 0.269, brass, 0.004, GOLD)
          }
          box(-s * 0.11, 0.55, 0, 0.013, 0.512, 0.102, bronze, 0.003, GOLD)
          for (const y of [0.344, 0.754]) b.ball(-s * 0.114, y, 0, 0.015, 0.026, 0.026, gold, GOLD, 8)
          if (!i || i === 24) lantern()
          else
            b.lathe(
              0,
              1.12,
              0,
              [
                [0, 0.091],
                [0.052, 0.061],
                [0.125, 0.094],
                [0.18, 0.07],
                [0.265, 0.01],
              ],
              brass,
              GOLD,
              12,
            )
        } else if (i % 2 === 0) {
          box(0, 0.534, 0, 0.076, 0.646, 0.076, lacquer, 0.007)
          box(0, 0.534, 0, 0.089, 0.081, 0.089, brass, 0.006, GOLD)
        } else {
          const corner = (z, y) => V(0, 0.536 + y - z * 0.625, z)
          for (const t of sides) {
            b.pipe([corner(-0.299, 0), corner(0, 0.296 * t), corner(0.299, 0)], 0.025, red, WOOD, 6)
          }
        }
      })
    }
  }
}
