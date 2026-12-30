import { V, array, tint, rand, sin, cos, PI, TAU, LEAF, CLOTH, WOOD, LIGHT, CLIFF, STONE } from './geo.js'
import { quad } from './ink.js'
import { SKIN, vary } from './stallWares.js'
import { flower } from './yardScenes.js'

const sides = [-1, 1],
  bark = 17,
  spiral = 2.39996323
// Later gardens and lamps read the same stream, so every plot keeps spending
// the number of draws it was laid out with.
const draws = [384, 271, 201, 122]

// Narrow townhouse gardens. The high edge goes against the facade at -Z.
// The same clipped masonry footprint fits every plot, including the corners.
export function patio(b, site, dye, index) {
  const { tile, trim, plaster, profile } = dye
  const share = array(draws[index] || 0, () => rand())
  let used = 0
  const next = (a, z) => a + (z - a) * share[used++ % share.length]
  const frost = profile === 'snow' || profile === 'keep' || site.style === 'iron'
  const dry = ['oasis', 'mesa', 'ruin'].includes(profile)
  const damp = ['island', 'port', 'falls', 'dock', 'mill'].includes(profile)
  const stone = dry ? 0xb9845a : frost ? 0x848a90 : damp ? 0x747873 : 0x958b7c
  const green = dry ? 0x92934c : frost ? 0x4a745f : damp ? 0x4c7337 : 0x6b8e35
  const bloom = dry
    ? [0xffb03f, 0xeb6048, 0xffe6a3]
    : frost
      ? [0xd93026, 0xd95179, 0xffd790]
      : damp
        ? [0xbd90e9, 0x829aea, 0xf4dac4]
        : [0xe8447a, 0xffaf32, 0xfff0e0]
  const white = 0xe6edf2,
    soil = frost ? white : 0x54402c
  const box = (x, y, z, w, h, d, c, m = STONE, bevel = 0) => b.box(x, y, z, w, h, d, c, bevel, m)

  // Dressed blocks under a rounded coping, with every joint cut to the shadow.
  function bed(top, fill) {
    const front = [-2.29, -1.5, -0.72, 0.1, 0.84, 1.62, 2.29]
    const half = [...front.map((x) => [x, 1.225]), [2.44, 1.17], [2.5, 1.02], [2.5, 0]]
    const loop = [...half, ...half.map(([x, z]) => [-x, -z])]
    const row = (y, inset) => loop.map(([x, z]) => V(x * (1 - inset / 2.5), y, z * (1 - inset / 1.225)))
    const block = (i, j) =>
      frost && j > 2
        ? white
        : tint(stone, [0.86, 0.42, 1.04, 1.14, 1.08, 0.7][j] * (0.86 + 0.26 * vary(i, j > 1 ? 2 : 5)))
    b.skin(
      [
        row(-0.426, 0.05),
        row(top - 0.12, 0.062),
        row(top - 0.1, 0.03),
        row(top - 0.03, 0),
        row(top + 0.014, 0.04),
        row(top + 0.014, 0.16),
        row(top - 0.05, 0.18),
      ],
      block,
      STONE,
      false,
    )
    for (const x of front.slice(1, 6))
      b.skin(
        [
          [top - 0.1, 1.2],
          [top - 0.03, 1.229],
          [top + 0.018, 1.186],
          [top + 0.018, 1.064],
        ].map(([y, z]) => [V(x - 0.009, y, z), V(x + 0.009, y, z)]),
        tint(stone, 0.34),
        STONE,
        false,
        false,
      )
    if (fill) {
      const rim = row(top - 0.045, 0.17),
        crown = row(top + 0.015, 0.62)
      b.skin([rim, crown], (i, j) => tint(fill, j ? 1.08 : 0.8), CLOTH)
      for (let i = 0; i < 9; i++)
        b.face(crown[i], crown[i + 1], crown[18 - i], crown[(19 - i) % 20], tint(fill, 1.04), CLOTH)
    }
  }
  // Leaves follow the surface of a cushion, dark beneath and lit from above,
  // which keeps its volume when looking down from a rooftop.
  function cushion(x, y, z, w, h, d, n, size, c, petals = false, low = -0.35) {
    const centre = V(x, y, z)
    for (let i = 0; i < n; i++) {
      const v = low + ((1 - low) * (i + 0.5)) / n,
        a = i * spiral + x * 3,
        r = Math.sqrt(Math.max(0, 1 - v * v))
      const out = V(r * sin(a), v, r * cos(a))
      const p = centre.clone().add(V(out.x * w, out.y * h, out.z * d))
      const u = V(cos(a), 0, -sin(a)).multiplyScalar(size * next(0.85, 1.15)),
        up = V(-0.6 * v * sin(a), 0.55 + 0.45 * r, -0.6 * v * cos(a))
          .normalize()
          .multiplyScalar(size * 0.84)
      const corners = [
        p.clone().sub(u).sub(up),
        p.clone().add(u).sub(up),
        p.clone().add(u).add(up),
        p.clone().sub(u).add(up),
      ]
      quad(
        b,
        corners,
        corners.map((q) =>
          q
            .clone()
            .sub(centre)
            .normalize()
            .add(V(0, 0.7, 0))
            .normalize(),
        ),
        tint(
          frost && !petals && v > 0.5 ? white : c,
          petals ? next(0.92, 1.12) : 0.74 + 0.42 * v + next(-0.1, 0.12),
        ),
        LEAF,
        i % 2 ? 0.502 : 0.002,
        petals ? 0.502 : 0.002,
        0.496,
      )
    }
  }
  function boulder(x, y, z, w, h, d, k) {
    b.lathe(
      x,
      y,
      z,
      [
        [-0.1, 0.92],
        [0.3, 1],
        [0.72, 0.72],
        [0.94, 0.34],
        [1, 0.05],
      ].map(([v, r]) => [v * h, r * w, r * d]),
      (i, j) =>
        j > 2
          ? frost
            ? white
            : tint(green, 0.8 + 0.1 * j - 0.1)
          : tint(stone, 0.74 + 0.16 * j + 0.14 * vary(i, k)),
      CLIFF,
      8,
      (p, a, j) => {
        const n = 1 + 0.13 * sin(2 * a + k) + 0.07 * sin(3 * a + k * 2.3)
        p.x *= n
        p.z *= n
        p.x += 0.07 * w * j * sin(k * 3)
      },
    )
  }
  ;[border, orchard, hedge, dryGarden][index]()

  function border() {
    bed(0.287, soil)
    // Spires stand against the house, domes fill the middle and single
    // blooms lean over the coping in front.
    for (let i = 0; i < 9; i++) {
      const x = -2.02 + i * 0.505 + next(-0.04, 0.04),
        z = -0.72 + 0.08 * sin(i * 2),
        h = 0.62 + 0.09 * sin(i * 2.3)
      const c = [bloom[0], tint(bloom[2], 0.96), bloom[1]][i % 3]
      cushion(x, 0.36, z, 0.17, 0.12, 0.13, 3, 0.24, green)
      b.pipe([V(x, 0.3, z), V(x + 0.02, 0.4 + h, z)], [0.016, 0.008], tint(green, 0.86), SKIN, 3)
      for (let k = 0; k < 4; k++)
        cushion(
          x + 0.005 * k,
          0.5 + k * h * 0.21,
          z,
          0.045,
          0.02,
          0.045,
          2,
          0.155 - 0.027 * k,
          tint(c, 1.02 + 0.05 * k),
          true,
          -0.5,
        )
    }
    for (let i = 0; i < 7; i++) {
      const x = -1.92 + i * 0.64,
        z = -0.17 + 0.07 * sin(i * 2.4)
      cushion(x, 0.35, z, 0.25, 0.17, 0.2, 5, 0.25, tint(green, 0.95))
      cushion(x, 0.44, z, 0.2, 0.17, 0.17, 5, 0.17, bloom[(i + 1) % 3], true, 0.1)
    }
    for (let i = 0; i < 11; i++) {
      const x = -2.08 + i * 0.416,
        z = 0.4 + 0.07 * sin(i * 2.1),
        c = bloom[[0, 2, 1, 0, 1, 2, 0, 1, 0, 2, 1][i]]
      cushion(x, 0.33, z, 0.19, 0.08, 0.16, 3, 0.22, tint(green, 1.08))
      for (let k = 0; k < 2; k++)
        flower(
          b,
          V(x - 0.09 + 0.19 * k, 0.5 + 0.08 * vary(i, k), z + 0.05 + 0.17 * vary(i, k + 3)),
          0.125,
          0.7 + 0.3 * vary(i, k + 6),
          0.3 - 0.6 * k,
          c,
          c === bloom[1] ? 0x7a3f1a : 0xffcf4a,
          7,
        )
    }
    for (let i = 0; i < 9; i++)
      cushion(
        -2.06 + i * 0.515,
        0.3,
        0.84,
        0.17,
        0.05,
        0.1,
        3,
        0.17,
        i % 2 ? tint(green, 1.24) : bloom[2],
        !(i % 2),
        0.2,
      )
  }

  function orchard() {
    bed(0.169, frost ? white : dry ? 0x8a6c42 : 0x67602f)
    // A plastered garden wall on a stone footing, capped by rounded tiles.
    box(0, 0.24, -0.948, 4.8, 0.3, 0.24, tint(stone, 0.86))
    box(0, 0.6, -0.948, 4.72, 0.5, 0.17, tint(plaster, 0.96))
    for (const x of [-2.244, -0.75, 0.75, 2.244]) box(x, 0.6, -0.93, 0.13, 0.56, 0.2, trim, WOOD)
    for (const s of sides)
      b.place(0, 0.922, -0.943 + s * 0.117, [0.391 * s, 0, 0], () =>
        box(0, 0, 0, 4.88, 0.07, 0.27, frost ? white : tint(tile, 0.72)),
      )
    for (let i = 0; i < 15; i++)
      for (const s of sides) {
        const x = -2.31 + i * 0.33,
          rib = (y, z) => [V(x - 0.075, y, z), V(x, y + 0.06, z + 0.02 * s), V(x + 0.075, y, z)]
        b.skin(
          [rib(1.0, -0.943 + s * 0.03), rib(0.905, -0.943 + s * 0.258)],
          (k) => (frost && k === 1 ? white : tint(tile, k === 1 ? 1.24 : 0.86)),
          STONE,
          true,
          false,
        )
        b.tri(...rib(0.905, -0.943 + s * 0.258), tint(tile, 0.62), STONE)
      }
    b.pipe([V(-2.46, 1.03, -0.943), V(2.46, 1.03, -0.943)], 0.062, frost ? white : tile, STONE, 7)

    // The clear trunk forks at the height of the wall, and each limb carries
    // its own cushion of leaves so the boughs show between them.
    const wood = 0x8a6040,
      root = V(-0.18, 0.13, 0.1)
    b.pipe(
      [root, V(-0.17, 0.32, 0.11), V(-0.1, 0.78, 0.14), V(-0.2, 1.22, 0.1)],
      [0.29, 0.175, 0.14, 0.15],
      (i) => tint(wood, 0.84 + 0.3 * vary(i, 1)),
      bark,
      9,
    )
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + 0.9
      b.pipe(
        [
          V(-0.18 + 0.08 * sin(a), 0.36, 0.1 + 0.08 * cos(a)),
          V(-0.18 + 0.42 * sin(a), 0.13, 0.1 + 0.34 * cos(a)),
        ],
        [0.09, 0.03],
        tint(wood, 0.86),
        bark,
        5,
      )
    }
    const pads = [
      [-1.36, 1.86, 0.16, 0.6, 12],
      [1.12, 1.98, 0.14, 0.64, 13],
      [-0.72, 2.42, -0.14, 0.62, 12],
      [0.52, 2.56, 0.04, 0.68, 14],
      [-0.12, 2.24, 0.42, 0.46, 9],
    ]
    for (const [x, y, z, w, n] of pads) {
      const fork = V(-0.2, 1.14, 0.1),
        bend = V(-0.2 + (x + 0.2) * 0.42, 1.2 + (y - 1.2) * 0.62, 0.1 + (z - 0.1) * 0.5),
        tip = V(x, y - 0.04, z)
      b.pipe([fork, bend, tip], [0.105, 0.07, 0.03], tint(wood, 0.94), bark, 5)
      for (const s of sides)
        b.pipe([bend, V(x + s * w * 0.5, y - 0.08, z + 0.1 * s)], [0.04, 0.015], tint(wood, 0.9), bark, 3)
      cushion(x, y, z, w * 0.72, 0.27, Math.min(0.44, w * 0.62), n, 0.4, tint(green, 1.06), false, -0.2)
      // Persimmons nestle in the lower leaves, each under its green collar.
      for (let k = 0; k < (n > 12 ? 3 : n > 9 ? 2 : 1); k++) {
        const fx = x + w * 0.62 * (n > 12 ? k - 1 : n > 9 ? k * 1.1 - 0.7 : 0) + 0.1 * vary(k, n),
          fy = y - 0.1 - 0.13 * vary(k, n + 2),
          fz = Math.min(0.92, z + 0.41 + 0.07 * vary(k, n + 4))
        b.lathe(
          fx,
          fy,
          fz,
          [
            [-0.088, 0.045],
            [-0.025, 0.118],
            [0.05, 0.1],
            [0.086, 0.03],
          ],
          dry ? 0xffbe40 : frost ? 0xcf3515 : 0xf4731f,
          SKIN,
          7,
        )
        b.face(
          ...[0, 1, 2, 3].map((q) =>
            V(fx + 0.075 * sin((q * PI) / 2), fy + 0.082, fz + 0.075 * cos((q * PI) / 2)),
          ),
          tint(green, 0.8),
          CLOTH,
        )
        b.tri(
          V(fx - 0.012, fy + 0.08, fz),
          V(fx + 0.012, fy + 0.08, fz),
          V(fx, fy + 0.26, fz - 0.03),
          tint(wood, 0.7),
          CLOTH,
        )
      }
    }
    // Moss, two clipped mounds and a path of rounded stones.
    for (let i = 0; i < 3; i++)
      b.lathe(
        0.66 + i * 0.5,
        0.17,
        0.62 - 0.12 * (i % 2),
        [
          [0, 0.23, 0.18],
          [0.055, 0.2, 0.15],
        ],
        frost ? white : tint(stone, 1.02 + 0.1 * (i % 2)),
        STONE,
        9,
      )
    cushion(-1.72, 0.3, 0.42, 0.36, 0.26, 0.3, 11, 0.24, green)
    cushion(-1.02, 0.24, 0.68, 0.22, 0.17, 0.18, 7, 0.19, tint(green, 1.14))
    cushion(1.98, 0.28, -0.3, 0.26, 0.24, 0.24, 9, 0.22, tint(green, 0.92))
  }

  function hedge() {
    bed(0.154, soil)
    // Bamboo canes lashed in two courses behind square capped posts.
    for (let i = -1; i <= 1; i++) {
      box(i * 2.279, 0.6, -0.807, 0.125, 1.0, 0.14, trim, WOOD)
      b.lathe(
        i * 2.279,
        1.09,
        -0.807,
        [
          [0, 0.12],
          [0.035, 0.12],
          [0.075, 0.02],
        ],
        tint(trim, 0.8),
        WOOD,
        4,
        null,
        false,
        PI / 4,
      )
    }
    for (const y of [0.29, 1.0]) b.pipe([V(-2.4, y, -0.775), V(2.4, y, -0.775)], 0.05, 0xb79a55, SKIN, 6)
    for (let i = -6; i <= 6; i++)
      for (const s of sides) {
        const x = 0.345 * i,
          z = -0.82 + 0.03 * s
        b.pipe(
          [V(x - 0.345 * s, 0.27, z), V(x + 0.345 * s, 1.03, z)],
          0.024,
          tint(s > 0 ? 0xc9ad62 : 0xa98d4c, 0.92 + 0.16 * vary(i, s)),
          SKIN,
          4,
        )
      }
    for (let i = -6; i < 6; i++) {
      const x = 0.345 * i + 0.1725,
        y = i % 2 ? 0.84 : 0.46
      b.face(
        V(x - 0.035, y, -0.758),
        V(x, y - 0.04, -0.758),
        V(x + 0.035, y, -0.758),
        V(x, y + 0.04, -0.758),
        0x3a2c22,
        CLOTH,
      )
    }
    // Clipped azaleas: round cushions of different girth, some in flower.
    const mounds = [
      [-1.86, 0.4, 0.42, 1],
      [-1.08, 0.33, 0.3, 0],
      [-0.32, 0.45, 0.5, 2],
      [0.56, 0.36, 0.34, 0],
      [1.24, 0.31, 0.3, 1],
      [1.9, 0.42, 0.44, 0],
    ]
    mounds.forEach(([x, r, h, kind], i) => {
      const z = 0.02 + 0.12 * sin(i * 2.6)
      b.lathe(
        x,
        0.14,
        z,
        [
          [0, r * 0.5],
          [h * 0.75, r * 0.78],
          [h * 1.35, r * 0.4],
        ],
        tint(green, 0.48),
        CLOTH,
        7,
      )
      cushion(
        x,
        0.14 + h * 0.74,
        z,
        r * 0.84,
        h * 0.76,
        r * 0.78,
        20,
        0.225,
        tint(green, kind ? 0.98 : 1.14),
        false,
        -0.82,
      )
      if (kind)
        for (let k = 0; k < 9; k++) {
          const a = k * spiral + i,
            v = 0.1 + 0.85 * ((k + 0.5) / 9),
            e = Math.sqrt(1 - v * v)
          flower(
            b,
            V(x + r * 1.02 * e * sin(a), 0.2 + h * 0.74 + h * 0.8 * v, z + r * 0.96 * e * cos(a)),
            0.13,
            1.3 * e * cos(a),
            -1.3 * e * sin(a),
            bloom[kind - 1],
            0xffe08a,
            5,
          )
        }
    })
    for (let i = 0; i < 9; i++)
      cushion(
        -2.04 + i * 0.51,
        0.2,
        0.74 + 0.06 * sin(i * 2),
        0.16,
        0.05,
        0.1,
        3,
        0.18,
        i % 3 === 1 ? bloom[2] : tint(green, 1.2),
        i % 3 === 1,
        0.1,
      )
  }

  function dryGarden() {
    bed(0.114)
    const sand = frost ? white : dry ? 0xc9a878 : 0xb5a47e
    const rocks = [
      [-1.62, 0.3, 0.42, 0.44, 0.36],
      [-0.92, 0.02, 0.4, 0.62, 0.34],
      [1.72, -0.3, 0.36, 0.34, 0.3],
    ]
    // Raked furrows part around the stones like a stream.
    b.skin(
      array(15, (j) =>
        array(10, (i) => {
          const x = -2.33 + i * 0.5178
          let z = -1.06 + j * 0.1514
          if (j && j < 14)
            for (const [rx, rz, w] of rocks)
              z +=
                0.16 *
                Math.sign(z - rz || 1) *
                Math.exp(-(((x - rx) / (w * 1.3)) ** 2) - ((z - rz) / 0.4) ** 2)
          return V(x, 0.082 + 0.016 * (j % 2), z)
        }),
      ),
      (_, j) => tint(sand, j % 2 ? 1.1 : 0.66),
      CLOTH,
      true,
      false,
    )
    rocks.forEach(([x, z, w, h, d], i) => boulder(x, 0.06, z, w, h, d, i + 1))
    cushion(-1.3, 0.12, 0.44, 0.26, 0.09, 0.18, 6, 0.17, tint(green, 1.1))
    cushion(1.5, 0.12, 0.04, 0.24, 0.1, 0.16, 6, 0.17, tint(green, 1.1))
    // Hexagonal stone lantern: turned foot and shaft, paper windows, and a
    // cap whose corners lift.
    const x = 0.7,
      z = 0.1,
      cap = frost ? white : stone
    b.lathe(
      x,
      0.05,
      z,
      [
        [0, 0.29],
        [0.07, 0.28],
        [0.15, 0.12],
        [0.36, 0.1],
        [0.46, 0.2],
      ],
      (i, j) => tint(stone, 0.8 + 0.07 * j + 0.14 * vary(i, 2)),
      STONE,
      11,
    )
    const hex = (rows, c) => b.lathe(x, 0, z, rows, c, STONE, 6, null, false, PI / 6)
    hex(
      [
        [0.5, 0.2],
        [0.51, 0.27],
        [0.57, 0.27],
        [0.575, 0.2],
        [0.81, 0.2],
      ],
      (i, j) => tint(stone, (j > 2 ? 0.7 : 1.02) + 0.08 * vary(i, 3)),
    )
    b.lathe(
      x,
      0,
      z,
      [
        [0.8, 0.22],
        [0.82, 0.38],
        [0.86, 0.38],
        [0.96, 0.23],
        [1.02, 0.1],
        [1.03, 0.06],
      ],
      (i, j) => tint(cap, (i % 2 ? 0.98 : 1.12) - (j < 1 ? 0.4 : 0)),
      STONE,
      12,
      (p, a, j) => {
        const corner = Math.abs(cos(3 * a))
        if (j === 1 || j === 2) p.y += 0.055 * corner
        if (j && j < 4) {
          p.x = x + (p.x - x) * (0.88 + 0.12 * corner)
          p.z = z + (p.z - z) * (0.88 + 0.12 * corner)
        }
      },
    )
    b.lathe(
      x,
      1.01,
      z,
      [
        [0, 0.05],
        [0.045, 0.086],
        [0.14, 0.008],
      ],
      cap,
      STONE,
      7,
    )
    for (let j = 0; j < 6; j++) {
      const a = (j * TAU) / 6
      b.place(x + 0.179 * sin(a), 0.693, z + 0.179 * cos(a), a, () =>
        b.face(
          V(-0.062, -0.085, 0),
          V(0.062, -0.085, 0),
          V(0.062, 0.085, 0),
          V(-0.062, 0.085, 0),
          0xffbd63,
          LIGHT,
        ),
      )
    }
    // Bamboo rises in jointed culms and lets its narrow leaves droop.
    const cane = dry ? 0x86803f : frost ? 0x4a6a44 : 0x4b6a26
    for (let i = 0; i < 5; i++) {
      const px = -1.86 + 0.34 * i,
        pz = -0.6 + 0.16 * sin(i * 2.69),
        h = 1.9 + 0.55 * sin(i * 1.829) + 0.05 * i,
        c = tint(cane, 0.86 + 0.3 * vary(i, 1))
      const at = (t) => V(px + 0.1 * t * t * (i - 2) * 0.6, 0.06 + h * t, pz + 0.06 * t * t)
      const joints = [0.2, 0.42, 0.66],
        stops = [0, ...joints.flatMap((t) => [t - 0.014, t + 0.014]), 1]
      b.pipe(
        stops.map(at),
        stops.map((t, k) => (k && k < 7 ? 0.052 : 0.043) - 0.016 * t),
        (_, j) => (j && j < 7 ? 0xc9cf98 : c),
        SKIN,
        5,
      )
      // Tufts leave alternate sides of the upper joints and droop at the tip.
      const inside = (v) => V(Math.max(-2.48, v.x), v.y, Math.max(-1.19, v.z))
      for (let k = 0; k < 5; k++) {
        const base = at(0.44 + k * 0.135),
          a = k * 2.3 + i * 1.4,
          tip = base.clone().add(V(0.26 * sin(a), 0.15, 0.17 * cos(a)))
        b.tri(base, inside(tip), base.clone().add(V(0, 0.03, 0)), c, SKIN)
        for (let m = 0; m < 5; m++) {
          const q = a + (m - 2) * 0.62,
            l = 0.36 + 0.12 * vary(m, k + i),
            s = base.clone().lerp(tip, 0.4 + 0.15 * m)
          const wide = V(0.034 * cos(q), 0, -0.034 * sin(q)),
            mid = s.clone().add(V(l * 0.45 * sin(q), 0.03, l * 0.45 * cos(q))),
            end = s.clone().add(V(l * sin(q), -0.12 - 0.08 * vary(m, i), l * cos(q)))
          b.face(
            ...[s, mid.clone().add(wide), end, mid.sub(wide)].map(inside),
            tint(green, 0.66 + 0.5 * vary(m + k * 5, i)),
            18,
          )
        }
      }
    }
  }
}
