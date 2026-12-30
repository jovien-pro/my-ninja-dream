import {
  V,
  PI,
  TAU,
  sin,
  cos,
  abs,
  clamp,
  mix,
  tint,
  pick,
  rand,
  array,
  WOOD,
  CLOTH,
  LIGHT,
  METAL,
  WATER,
  cylinder,
} from './geo.js'
import { against, craft, curve, dice } from './roomCraft.js'

const sides = [-1, 1],
  ink = 0x28232b,
  gold = 0xf0af48,
  paper = 0xfce6be,
  cherry = 0xaf3122

// Each workstation faces the centre of the passage. Width follows the window
// wall, increasing local Z points towards the visitor, +Y is up.
export function furnishSuite({ b, kind, seed, accent, block, rug, plant, lamp, scroll, vapour = [], use = () => {} }) {
  const hand = seed & 1 ? 1 : -1
  const pine = pick([0xb17141, 0xbc7746, 0x955434]),
    dark = tint(pine, 0.51)
  const dye = () => pick([accent, 0x275873, cherry, 0x556e46, 0xb55565, 0x563860, 0xdd9040])
  const { table: joined, panels, kettle, cup, slab, limb, boss, cushion: pad, quilt, turndown, folded, pull, strap, jar, blade } = craft(b)
  const wood = (x, y, z, w, h, d, c = pine, r = 0) => b.box(x, y, z, w, h, d, c, r, WOOD)
  const disc = (x, y, z, r, h, c, m = 0, n = 12) => cylinder(b, x, y, z, r, h, c, m, n)
  const steam = (x, y, z) => vapour.push(V(x, y, z).applyMatrix4(b.matrix))
  const table = (w, d, h) => joined(0, 0, w, d, h, pine, dark)
  function along(side, z, w, d, h, draw) {
    const x = side * (2.77 - d / 2)
    block(x, z, d, w, h)
    b.place(x, 0, z, (-side * PI) / 2, draw)
  }
  function towel(x, y, z, n) {
    for (let i = 0; i < n; i++)
      b.place(x, y + 0.096 * i, z, rand(-0.071, 0.071), () => {
        folded(0, 0, 0, 0.62, 0.096, 0.44, i % 2 ? dye() : paper)
        for (const w of [0.03, 0.012]) b.box(0.163 + w * 3 - 0.09, 0.048, 0.003, w, 0.1, 0.442, gold, 0, CLOTH)
      })
  }
  // Coopered pail: bevelled staves, two hoops and a handle through its ears.
  function bucket(x, y, z) {
    b.lathe(
      x,
      y,
      z,
      [
        [0, 0.184],
        [0.292, 0.226],
        [0.3, 0.221],
        [0.299, 0.2],
        [0.21, 0.186],
      ],
      (i, j) => tint(pine, (i % 3 ? 1.32 : 0.86) * (j > 3 ? 0.7 : 1)),
      WOOD,
      30,
    )
    disc(x, y + 0.2, z, 0.186, 0.012, 0x4f9da0, WATER, 20)
    for (const h of [0.05, 0.225])
      b.lathe(
        x,
        y + h,
        z,
        [
          [0, 0.19 + h * 0.14],
          [0.006, 0.199 + h * 0.14],
          [0.026, 0.201 + h * 0.14],
          [0.032, 0.193 + h * 0.14],
        ],
        dark,
        METAL,
        24,
      )
    for (const t of sides)
      limb(
        [
          [x + t * 0.213, y + 0.17, z, 0.03, 0.085],
          [x + t * 0.221, y + 0.36, z, 0.03, 0.075],
          [x + t * 0.221, y + 0.39, z, 0.026, 0.05],
        ],
        tint(pine, 1.25),
      )
    b.pipe([V(x - 0.25, y + 0.35, z), V(x, y + 0.356, z), V(x + 0.25, y + 0.35, z)], [0.015, 0.019, 0.015], dark, WOOD, 8)
  }
  // Stoneware bottles with a stopper wrapped in cloth.
  function flask(x, y, z, h) {
    const shape = [2, 3, 0][abs(Math.round(x * 11 + z * 5)) % 3]
    jar(x, y, z, h, dye(), { shape, n: 16 })
    b.lathe(
      x,
      y + h * 0.97,
      z,
      [
        [0, h * 0.09],
        [h * 0.07, h * 0.1],
        [h * 0.12, h * 0.05],
      ],
      paper,
      CLOTH,
      10,
    )
  }
  function cushion(side, z, yaw) {
    use('kneel', side * 1.88, 0.194, z, yaw, { meal: 'tea' })
    b.place(side * 1.88, 0.108, z, rand(-0.09, 0.09), () => pad(0, 0, 0, 0.86, 0.2, 0.829, against(accent)))
  }

  function bedroom() {
    // Bedding on a low platform: quilt, turned sheet and a buckwheat pillow.
    const x = hand * 1.93,
      z = rand(-0.44, 0.44),
      color = dye()
    rug(x, z, 1.77, 3.54, accent)
    block(x, z, 1.56, 2.81, 0.427)
    use('sleep', x, 0.422, z, 0, { name: 'Futon', radius: 2 })
    slab(x, 0.125, z, 1.58, 0.08, 2.82, dark, { r: 0.05, lip: 0.02, k: 2 })
    for (const s of sides) for (const t of [-1, 0, 1]) limb([[x + s * 0.64, 0, z + t * 1.2, 0.1, 0.2], [x + s * 0.64, 0.09, z + t * 1.2, 0.13, 0.26]], ink)
    slab(x, 0.255, z, 1.46, 0.2, 2.68, paper, { r: 0.13, lip: 0.06, k: 3, mat: CLOTH })
    for (const s of sides) b.pipe([-1.2, 0, 1.2].map((v) => V(x + s * 0.732, 0.256, z + v)), 0.007, tint(paper, 0.72), CLOTH, 4)
    quilt(x, 0.427, z + 0.32, 1.52, 2.08, 0.15, color, { motif: tint(color, 1.75), seed: x + z })
    turndown(x, 0.437, z - 0.62, 1.53, 0.32, 0.13, 0xfff3dc)
    pad(x, 0.43, z - 1.02, 0.94, 0.2, 0.44, 0xffefd6, { tuft: null, ears: false, trim: tint(color, 1.2) })
    along(hand, -2.74, 1.03, 0.86, 0.81, () => table(1.03, 0.86, 0.54))
    lamp(hand * 2.34, 0.874, -2.74, 0.244, 0xffb964)
    plant(hand * 2.2, 2.93, 1.52)

    along(-hand, -0.78, 2.38, 0.83, 2.39, () => {
      const cloth = pick([cherry, accent, 0x423e75])
      b.pipe([V(-1.2, 2.19, 0), V(1.2, 2.19, 0)], 0.036, ink, WOOD, 10)
      wood(0, 0.42, 0, 2.05, 0.06, 0.05, ink)
      for (const s of sides) {
        limb(
          [
            [s * 1.042, 0, 0, 0.15, 0.8],
            [s * 1.042, 0.06, 0, 0.14, 0.78],
            [s * 1.042, 0.12, 0, 0.12, 0.42],
            [s * 1.042, 0.2, 0, 0.1, 0.16],
          ],
          dark,
        )
        limb(
          [
            [s * 1.042, 0.16, 0, 0.075, 0.09],
            [s * 1.042, 2.28, 0, 0.07, 0.08],
          ],
          ink,
        )
        b.lathe(
          s * 1.042,
          2.27,
          0,
          [
            [0, 0.05],
            [0.02, 0.062],
            [0.05, 0.05],
            [0.08, 0.012],
          ],
          gold,
          METAL,
          12,
        )
        b.ball(s * 1.21, 2.19, 0, 0.03, 0.045, 0.045, gold, METAL, 10)
      }
      kimono(cloth)
    })
    along(-hand, 2.18, 1.97, 0.84, 1.43, () => {
      wood(0, 0.57, 0, 1.92, 0.98, 0.7, dark, 0.018)
      wood(0, 0.045, 0, 1.86, 0.09, 0.64, ink)
      slab(0, 1.062, 0, 1.99, 0.066, 0.79, pine, { r: 0.03, lip: 0.02, k: 2 })
      for (const s of sides) {
        for (const t of sides) strap(s * 0.955, t > 0 ? 1 : 0.11, 0.353, s, t, 0.15)
        for (let j = 0; j < 3; j++) {
          const y = 0.224 + j * 0.306
          wood(0.47 * s, y, 0.352, 0.87, 0.272, 0.066, tint(pine, 0.94 + 0.05 * ((j + (s > 0)) % 3)), 0.016)
          for (const t of sides) pull(0.47 * s + t * 0.24, y + 0.02, 0.385, 1.1)
        }
      }
      towel(0.47, 1.094, 0, 3)
      flask(-0.47, 1.094, 0, 0.48)
    })
  }

  // Kimono spread on its rail: the body hangs in soft folds, the left panel
  // crosses over the right and the sleeves drop square from the shoulders.
  function kimono(cloth) {
    const lining = tint(cloth, 1.7)
    const front = (x, y) => 0.085 + 0.014 * sin(x * 15) * clamp((1.35 - y) * 1.1) + 0.05 * clamp((2.24 - y) * 7) - 0.045
    const levels = [2.235, 2.2, 2.1, 1.7, 1.45, 1.1, 0.7, 0.42, 0.415, 0.33]
    b.skin(
      levels.map((y, j) =>
        array(36, (i) => {
          const a = (i * TAU) / 36,
            w = 0.41 + 0.05 * clamp((1.6 - y) / 1.3) - 0.03 * Math.exp(-((y - 1.43) ** 2) * 30)
          const X = w * Math.sign(cos(a)) * abs(cos(a)) ** 0.7,
            deep = front(X, y) * (j ? 1 : 0.4)
          return V(X, y, (sin(a) > 0 ? deep : -deep * 0.8) * abs(sin(a)) ** 0.5)
        }),
      ),
      (i, j) => (j > 7 ? lining : tint(cloth, 0.92 + 0.1 * sin(i * 2.1 + j))),
      CLOTH,
    )
    for (const s of sides) {
      const loop = (x, low, e) => array(16, (i) => {
        const a = (i * TAU) / 16
        const y = sin(a) > 0 ? 2.225 - 0.06 * (1 - sin(a)) : mix(2.165, low, abs(sin(a)) ** 0.45)
        return V(s * x, y, 0.062 * e * Math.sign(cos(a)) * abs(cos(a)) ** 0.55 * (1 + 0.2 * sin(y * 6 + x * 5)))
      })
      b.skin(
        [loop(0.36, 1.32, 1), loop(0.44, 1.27, 1.05), loop(0.7, 1.235, 0.95), loop(0.93, 1.23, 1), loop(0.96, 1.235, 1.04), loop(0.965, 1.24, 0.9)],
        (i, j) => (j > 3 ? lining : tint(cloth, 0.9 + 0.12 * sin(i * 1.7 + j * 2))),
        CLOTH,
      )
    }
    // Collar bands, crossing at the breast and running on to the hem.
    const band = (points, w, lift, c) =>
      b.skin(
        points.map(([x, y]) => [-0.5, 0.5].map((e) => V(x + e * w, y + e * w * 0.35, front(x, y) + lift))),
        c,
        CLOTH,
        true,
        false,
      )
    band([[0.13, 2.22], [0.11, 2.0], [0.02, 1.75], [-0.12, 1.56]], 0.1, 0.012, paper)
    band([[-0.13, 2.22], [-0.11, 2.0], [-0.02, 1.75], [0.12, 1.56]], 0.1, 0.022, paper)
    band([[-0.2, 2.21], [-0.18, 1.98], [-0.08, 1.74], [0.07, 1.54]], 0.05, 0.024, lining)
    band([[0.14, 1.32], [0.17, 0.9], [0.19, 0.34]], 0.055, 0.012, lining)
    // Wide sash with its cord and a flat knot.
    const sash = (y, e) => array(28, (i) => {
      const a = (i * TAU) / 28
      return V((0.39 + e) * Math.sign(cos(a)) * abs(cos(a)) ** 0.7, y, (0.1 + e) * Math.sign(sin(a)) * abs(sin(a)) ** 0.5)
    })
    b.skin([sash(1.29, 0.004), sash(1.3, 0.016), sash(1.56, 0.016), sash(1.57, 0.004)], (i, j) => tint(gold, i % 2 ? 1 : 0.86 + 0.05 * j), CLOTH)
    b.skin([sash(1.415, 0.02), sash(1.43, 0.03), sash(1.445, 0.02)], cherry === cloth ? ink : cherry, CLOTH)
    for (const t of sides) b.ball(t * 0.045, 1.43, 0.135, 0.045, 0.024, 0.02, cherry === cloth ? ink : cherry, CLOTH, 8)
    for (let i = 0; i < 11; i++) {
      const x = rand(-0.322, 0.322),
        y = rand(0.478, 1.204),
        r = 0.055 + 0.011 * (i % 3)
      for (let j = 0; j < 5; j++) {
        const a = (j * TAU) / 5 + i,
          q = (t, e) => V(x + e * sin(t), y + e * cos(t), front(x, y) + 0.014)
        b.face(q(a, r * 0.12), q(a + 0.52, r * 0.78), q(a, r), q(a - 0.52, r * 0.78), tint(i % 2 ? gold : paper, j % 2 ? 1 : 0.92), CLOTH)
      }
    }
  }

  function bath() {
    const x = 1.91 * hand,
      z = rand(-0.23, 0.23)
    block(x, z, 1.757, 4.52, 0.88)
    // The stone rim is at 0.7 m. Rest below the waterline, facing the aisle.
    use('bath', x + hand * 0.19, 0.17, z, (hand * PI) / 2, { radius: 2 })
    slab(x, 0.269, z, 1.6, 0.538, 4.43, 0x4d5651, { r: 0.2, lip: 0.05, k: 3, mat: 0 })
    b.box(x, 0.543, z, 1.42, 0.032, 4.19, 0x419c99, 0, WATER)
    // Courses of split stone face the basin.
    const cut = dice(seed)
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 9; i++) {
        const v = (i - 4 + (j ? 0.25 : -0.2)) * 0.485
        if (abs(v) < 2.05)
          for (const s of sides)
            b.box(x + s * 0.795, 0.13 + j * 0.235, z + v + cut(-0.01, 0.01), 0.07, 0.215, 0.455 + cut(-0.03, 0.02), tint(j ? 0x6b736c : 0x59635e, cut(0.8, 1.2)), 0.024)
      }
    function stone(x, z) {
      const w = rand(0.144, 0.187),
        h = rand(0.122, 0.221),
        d = rand(0.191, 0.244),
        c = pick([0x727470, 0x637169, 0x83796b, 0x525a61]),
        n = x * 9 + z * 5
      // Wet at the waterline, dry and paler on top, no two alike.
      b.ball(x, 0.556, z, w, h, d, (i, j) => tint(c, 0.62 + 0.075 * j + 0.06 * sin(i * 1.1 + n)), 0, 12, (p, a, j) => {
        const m = 1 + sin((PI * j) / 6) * (0.09 * sin(a * 2 + n) + 0.05 * sin(a * 3 + j + n))
        p.set(p.x * m, p.y + 0.12 * h * (p.x / w) * sin(n * 3), p.z * m)
      })
    }
    for (const s of sides) {
      for (let i = -6; i <= 6; i++) stone(x + s * 0.69, z + i * 0.334)
      for (let i = -1; i <= 1; i++) stone(x + i * 0.351, z + s * 2.052)
    }
    for (let i = -3; i <= 3; i++) steam(x + rand(-0.41, 0.41), 0.584, z + i * 0.447)
    // Spring water pours from a hollow bamboo spout.
    b.lathe(
      x,
      0,
      z - 2.67,
      [
        [0, 0.112],
        ...[0.33, 0.66, 0.985, 1.31].flatMap((y) => [
          [y - 0.022, 0.103],
          [y, 0.118],
          [y + 0.022, 0.104],
        ]),
        [1.57, 0.103],
        [1.568, 0.08],
        [1.46, 0.076],
      ],
      (_, j) => (j > 13 ? 0x3d4526 : j % 3 === 2 && j ? 0x5d6a35 : 0x8b9b4e),
      WOOD,
      16,
    )
    b.pipe([V(x, 1.4, z - 2.7), V(x, 1.3, z - 2.05), V(x, 1.212, z - 1.44)], 0.07, 0xa0ae4f, WOOD, 14)
    for (const v of [2.44, 1.8]) b.pipe([V(x, 1.39 - (2.7 - v) * 0.15 + 0.004, z - v), V(x, 1.386 - (2.7 - v) * 0.15, z - v + 0.03)], 0.08, 0x66743b, WOOD, 14)
    b.pipe([V(x, 1.212, z - 1.44), V(x, 1.2105, z - 1.436)], 0.052, 0x2c331f, 0, 14)
    for (const t of sides) b.pipe([V(x + t * 0.12, 1.2, z - 2.72), V(x, 1.46, z - 2.56), V(x - t * 0.12, 1.2, z - 2.72)], 0.014, dark, CLOTH, 5)
    b.pipe(
      [V(x, 1.206, z - 1.421), V(x, 1.118, z - 1.336), V(x, 0.552, z - 1.301)],
      [0.044, 0.034, 0.027],
      0x91dcde,
      WATER,
    )
    for (const r of [0.119, 0.248, 0.356])
      b.place(x, 0.564, z - 1.302, [PI / 2, 0, 0], () => b.ring(0, 0, 0, r, r, 0.007, 0xb5e7db, WATER, 24, 4))
    block(x, z - 2.67, 0.28, 0.28, 1.57)
    plant(2.16 * hand, 3.14, 1.321)
    rug(-hand * 1.91, 0, 1.66, 4.58, accent)
    along(-hand, 0.19, 3.72, 0.966, 0.81, () => {
      table(3.72, 0.966, 0.484)
      towel(-1.29, 0.484, 0, 3)
      bucket(1.297, 0.484, 0)
      for (let j = -1; j <= 1; j++) flask(j * 0.325, 0.484, 0, rand(0.25, 0.419))
      // Cypress ladle beside the pail, soap on a slatted dish.
      b.lathe(0.86, 0.484, 0.18, [[0, 0.075], [0.085, 0.08], [0.085, 0.066], [0.02, 0.062]], (i) => tint(pine, i % 4 ? 1.3 : 0.95), WOOD, 18)
      b.pipe([V(0.8, 0.54, 0.2), V(0.6, 0.57, 0.27), V(0.42, 0.595, 0.33)], [0.012, 0.014, 0.016], tint(pine, 1.2), WOOD, 7)
      for (const t of [-1, 0, 1]) wood(-0.72, 0.497, 0.16 + t * 0.045, 0.22, 0.022, 0.03, dark)
      b.ball(-0.72, 0.53, 0.16, 0.075, 0.026, 0.05, 0xf3dfb0, CLOTH, 12)
    })
    plant(-2.127 * hand, -2.91, 1.89)
    along(-hand, 2.876, 0.78, 0.78, 0.484, () => bucket(0, 0, 0))
  }

  function kitchen() {
    // Clay stove with two fireboxes and wooden-lidded rice pots.
    use('cook', hand * 0.859, 0, -0.49 + 0.819, (-hand * PI) / 2)
    along(hand, -0.49, 3.42, 1.351, 1.407, () => {
      // Rammed clay, rounded by hand, on a stone course.
      const clay = 0xb5734c
      slab(0, 0.06, 0, 3.42, 0.12, 1.351, 0x5d504a, { r: 0.12, lip: 0.02, k: 3, mat: 0 })
      slab(0, 0.5, 0, 3.36, 0.84, 1.3, clay, { r: 0.26, lip: 0.16, k: 4, mat: 0 })
      slab(0, 0.92, 0, 3.3, 0.1, 1.24, 0x6a564c, { r: 0.24, lip: 0.045, k: 4, mat: 0 })
      for (const s of sides) {
        const x = 0.819 * s
        mouth(x, clay)
        b.lathe(
          x,
          0.95,
          0,
          [
            [0, 0.46],
            [0.05, 0.5],
            [0.08, 0.47],
            [0.08, 0.4],
          ],
          clay,
          0,
          30,
        )
        // Broad-brimmed rice pot under a heavy cedar lid.
        b.lathe(
          x,
          0.976,
          0,
          [
            [0, 0.301],
            [0.1, 0.4],
            [0.2, 0.448],
            [0.232, 0.455],
            [0.246, 0.52],
            [0.268, 0.535],
            [0.286, 0.52],
            [0.292, 0.43],
            [0.39, 0.425],
            [0.415, 0.44],
            [0.42, 0.4],
          ],
          (_, j) => tint(ink, j > 3 && j < 7 ? 1.45 : 1.1),
          METAL,
          30,
        )
        b.lathe(
          x,
          1.391,
          0,
          [
            [0, 0.44],
            [0.012, 0.458],
            [0.062, 0.458],
            [0.076, 0.44],
          ],
          pine,
          WOOD,
          30,
        )
        for (const j of sides) {
          limb(
            [
              [x + 0.17 * j, 1.46, 0, 0.085, 0.72],
              [x + 0.17 * j, 1.52, 0, 0.08, 0.7],
              [x + 0.17 * j, 1.565, 0, 0.06, 0.56],
            ],
            dark,
          )
        }
        steam(x + 0.35, 1.44, 0.243)
      }
      // Bamboo blowpipe and fire tongs lean between the two mouths.
      b.pipe([V(-0.06, 0.02, 0.76), V(-0.02, 0.93, 0.67)], 0.024, 0x93a04e, WOOD, 9)
      for (const t of sides) b.pipe([V(0.1 + t * 0.03, 0.02, 0.77), V(0.08 + t * 0.012, 0.72, 0.68)], [0.008, 0.012], tint(ink, 1.3), METAL, 6)
    })
    along(-hand, 0.151, 4.344, 1.15, 1.38, () => {
      table(4.344, 1.15, 0.924)
      wood(0, 0.5, -0.05, 4.02, 0.66, 0.84, tint(dark, 0.8))
      panels(0, 0.5, 0.44, 4.04, 0.7, 6, pine)
      for (let i = 0; i < 6; i++) boss((i - 2.5) * 0.673 + (i % 2 ? -0.2 : 0.2), 0.52, 0.462, [[0.042, 0], [0.04, 0.01], [0.03, 0.002]], tint(gold, 0.8), METAL, 14)
      bucket(-1.647, 0.924, 0)
      slab(0.039, 0.957, 0.097, 1.313, 0.066, 0.731, 0xe6b77c, { r: 0.03, lip: 0.015, k: 2 })
      // Carrots with their tops and round turnips, half of them prepared.
      for (let j = -2; j <= 2; j++) {
        const x = 0.191 * j - 0.1
        if (j % 2) {
          b.pipe([V(x - 0.02, 1.03, 0.09), V(x, 1.035, 0.2), V(x + 0.02, 1.02, 0.34), V(x + 0.03, 1.005, 0.44)], [0.03, 0.044, 0.028, 0.004], 0xe26931, 0, 12)
          for (let k = 0; k < 4; k++) blade(V(x - 0.02, 1.04, 0.1), PI + (k - 1.5) * 0.4, 0.2, 0.03, 0.7, 1.1, k % 2 ? 0x4f7c37 : 0x6f9b45)
        } else {
          b.lathe(
            x,
            0.99,
            0.248,
            curve(
              [
                [0, 0.012],
                [0.03, 0.065],
                [0.085, 0.092],
                [0.14, 0.07],
                [0.165, 0.02],
              ],
              2,
            ),
            (_, i) => (i > 5 ? 0xb9628c : i > 4 ? 0xe2b3c0 : 0xf4ead2),
            0,
            16,
          )
          for (let k = 0; k < 4; k++) blade(V(x, 1.145, 0.248), k * 1.6 + j, 0.17, 0.06, 1.1, 1.1, k % 2 ? 0x4f7c37 : 0x7fa94b)
        }
      }
      for (let k = 0; k < 5; k++) disc(0.42 + 0.035 * k, 0.992 + 0.006 * (k % 2), -0.08 + 0.012 * (k % 3), 0.035, 0.012, 0xee7d3c, 0, 12)
      // Cleaver: straight spine, deep blade, round wooden grip.
      b.place(0.5, 0.996, 0.2, 0.5, () => {
        limb([[0, 0, 0, 0.13, 0.34], [0, 0.007, 0, 0.125, 0.335]], 0xc7d0d4, METAL)
        b.pipe([V(0.035, 0.008, 0.16), V(0.035, 0.012, 0.24), V(0.035, 0.012, 0.33)], [0.017, 0.022, 0.024], dark, WOOD, 9)
      })
      // Bowls nested in a stack, each rim showing above the last.
      b.lathe(
        1.576,
        0.924,
        0,
        [
          [0, 0.13],
          [0.02, 0.14],
          ...array(5, (j) => [
            [0.055 + j * 0.052, 0.27 + 0.006 * (j % 2)],
            [0.092 + j * 0.052, 0.328],
            [0.1 + j * 0.052, 0.322],
          ]).flat(),
          [0.27, 0.24],
          [0.2, 0.12],
        ],
        (_, j) => (j > 16 ? tint(paper, 0.8) : j > 1 && j % 3 === 0 ? 0x3f6f86 : j % 3 === 2 ? tint(paper, 0.72) : paper),
        0,
        26,
      )
      for (let j = 0; j < 3; j++) flask(-1 + j * 0.29, 0.924, -0.234, rand(0.319, 0.455))
    })
    plant(hand * 2.19, 2.89, 1.536)
    rug(-hand * 1.882, 2.94, 1.629, 0.932, accent)
  }

  // Arched fire mouth: a clay lip around the dark, embers behind iron bars.
  function mouth(x, clay) {
    const arch = (r, lift, z) =>
      array(15, (i) => {
        const a = PI * (i / 14)
        return V(x - r * cos(a), 0.36 + lift + r * 0.92 * sin(a), z)
      })
    const outer = [V(x - 0.4, 0.15, 0.655), ...arch(0.4, 0, 0.655), V(x + 0.4, 0.15, 0.655)]
    const mid = V(x, 0.3, 0.654)
    for (let i = 0; i < outer.length; i++) b.tri(mid, outer[i], outer[(i + 1) % outer.length], tint(ink, 0.7))
    b.pipe(outer.map((p) => p.clone().setZ(0.655)), 0.06, tint(clay, 1.12), 0, 9)
    for (let j = -3; j <= 3; j++) {
      const h = rand(0.081, 0.221)
      b.ball(x + 0.101 * j, 0.205 + 0.03 * (j % 2), 0.67, 0.07, 0.055, 0.03, j % 2 ? 0xff6a14 : 0xd43c10, LIGHT, 9)
      b.lathe(
        x + 0.101 * j,
        0.2,
        0.67,
        [
          [0, 0.03, 0.012],
          [h * 0.5, 0.058, 0.014],
          [h * 1.1, 0.034, 0.01, 0.02 * sin(j * 2)],
          [h * 1.75, 0.002, 0.002, 0.03 * sin(j * 2)],
        ],
        (_, i) => (i < 2 ? 0xffc64a : 0xff7a1f),
        LIGHT,
        8,
      )
    }
    for (let j = -2; j <= 2; j++) b.pipe([V(x + 0.15 * j, 0.14, 0.7), V(x + 0.15 * j, 0.36 + 0.36 * Math.sqrt(1 - (0.375 * j) ** 2), 0.7)], 0.012, tint(ink, 1.2), METAL, 6)
    b.pipe([V(x - 0.4, 0.33, 0.703), V(x + 0.4, 0.33, 0.703)], 0.012, tint(ink, 1.2), METAL, 6)
    b.box(x, 0.135, 0.69, 0.92, 0.04, 0.12, 0x5d504a, 0.012)
  }

  function parlour() {
    // A tea tray opposite a low goban, with stones already in play.
    for (const s of sides) {
      const z = rand(-0.37, 0.37)
      rug(s * 1.892, z, 1.766, 4.479, s === hand ? accent : dye())
      for (const t of sides) cushion(s, z + t * 1.533, t > 0 ? 0 : PI)
      along(s, z, 1.921, 1.438, 0.829, () => {
        table(1.921, 1.438, 0.506)
        if (s === hand) {
          slab(0, 0.539, 0, 1.411, 0.05, 0.969, ink, { r: 0.12, lip: 0.02, k: 3 })
          slab(0, 0.568, 0, 1.32, 0.012, 0.88, cherry, { r: 0.09, lip: 0.004, k: 3 })
          const rim = array(24, (i) => {
            const a = (i * TAU) / 24
            return V(0.69 * Math.sign(cos(a)) * abs(cos(a)) ** 0.25, 0.578, 0.47 * Math.sign(sin(a)) * abs(sin(a)) ** 0.25)
          })
          b.pipe([...rim, rim[0]], 0.02, ink, WOOD, 6)
          b.lathe(-0.21, 0.573, 0, [[0, 0.17], [0.01, 0.18], [0.016, 0.16]], tint(gold, 0.7), WOOD, 20)
          kettle(-0.21, 0.585, 0, 1.06)
          steam(0.139, 0.867, 0)
          for (const t of sides) cup(0.414, 0.573, t * 0.208, 1.12)
          // Three rice cakes on a leaf.
          blade(V(-0.42, 0.578, 0.36), PI / 2 + 0.2, 0.46, 0.17, 0.02, 0.05, 0x5d8b45, 4)
          for (let k = 0; k < 3; k++) b.ball(-0.3 + 0.1 * k, 0.617, 0.335 - 0.02 * k, 0.05, 0.043, 0.05, [0xf6b7b4, 0xfdf3df, 0xa9c27c][k], CLOTH, 11)
        } else {
          slab(0, 0.578, 0, 1.029, 0.105, 1.029, 0xe5ab62, { r: 0.02, lip: 0.012 })
          for (const p of sides) for (const q of sides) b.lathe(p * 0.4, 0.504, q * 0.4, [[0, 0.05], [0.012, 0.075], [0.025, 0.05]], dark, WOOD, 10)
          const line = (x, z, w, d) => b.face(V(x - w / 2, 0.6315, z - d / 2), V(x + w / 2, 0.6315, z - d / 2), V(x + w / 2, 0.6315, z + d / 2), V(x - w / 2, 0.6315, z + d / 2), dark, WOOD)
          for (let i = -4; i <= 4; i++) {
            line(i * 0.112, 0, 0.006, 0.902)
            line(0, i * 0.112, 0.902, 0.006)
            for (let j = -4; j <= 4; j++)
              if (rand() < 0.297) {
                const c = pick([ink, paper])
                b.ball(i * 0.112, 0.651, j * 0.112, 0.051, 0.021, 0.051, (_, k) => tint(c, 0.8 + 0.09 * k), 0, 12)
              }
          }
          // Turned bowls of spare stones, one of them with its lid beside it.
          for (const t of sides) {
            const X = t * 0.728,
              Z = 0.207 * t
            b.lathe(
              X,
              0.506,
              Z,
              [
                [0, 0.085],
                [0.03, 0.135],
                [0.075, 0.15],
                [0.11, 0.135],
                [0.116, 0.122],
                [0.09, 0.118],
              ],
              dark,
              WOOD,
              22,
            )
            for (let k = 0; k < 8; k++) b.ball(X + 0.075 * sin(k * 2.4) * (k > 1), 0.608 + 0.012 * (k < 3), Z + 0.075 * cos(k * 2.4) * (k > 1), 0.044, 0.018, 0.044, t > 0 ? paper : ink, 0, 9)
          }
        }
      })
      plant(s * 2.166, 3.126 * s, 1.419)
      along(s, -3.11 * s, 0.695, 0.734, 0.86, () => table(0.695, 0.734, 0.366))
      lamp(s * 2.403, 0.687, -3.11 * s, 0.235, 0xffbd76)
    }
  }

  function weaving() {
    // Warp threads pass through the reed and meet the woven edge at the roller.
    use('weave', hand * 0.59, 0, -0.68, (-hand * PI) / 2)
    const warp = dye(),
      weft = dye()
    along(hand, -0.68, 2.52, 1.621, 2.335, () => {
      for (const s of sides) {
        const X = s * 1.106
        limb([[X, 0, 0, 0.16, 1.62], [X, 0.07, 0, 0.15, 1.6], [X, 0.12, 0, 0.12, 1.5]], dark)
        limb([[X, 0.1, -0.429, 0.135], [X, 2.3, -0.429, 0.12]], dark)
        limb([[X, 0.1, 0.603, 0.135], [X, 1.09, 0.603, 0.12]], dark)
        limb([[X, 0.95, 0.52, 0.09, 0.08], [X, 1.86, 0.53, 0.08, 0.075]], dark)
        for (const [y, z, d] of [[0.935, 0.08, 1.2], [1.84, 0.05, 1.14]]) wood(X, y, z, 0.09, 0.11, d, pine, 0.012)
        // Pegs lock every rail; a toothed wheel holds the cloth beam.
        for (const [y, z] of [[0.935, -0.35], [0.935, 0.54], [1.84, -0.35]]) b.pipe([V(X - s * 0.05, y, z), V(X + s * 0.1, y, z)], 0.022, gold, WOOD, 7)
        b.place(X + s * 0.1, 0.968, 0.621, [0, 0, PI / 2], () =>
          b.lathe(0, 0, 0, [[-0.022, 0.12], [0.022, 0.12]], dark, WOOD, 24, (p, a, j, i) => p.multiply(V(i % 2 ? 1 : 0.86, 1, i % 2 ? 1 : 0.86))),
        )
      }
      b.pipe([V(-1.23, 2.206, -0.429), V(1.23, 2.206, -0.429)], 0.07, dark, WOOD, 12)
      wood(0, 1.846, 0.541, 2.307, 0.09, 0.075, dark, 0.012)
      wood(0, 0.42, -0.35, 2.14, 0.09, 0.06, dark, 0.01)
      // Two heddle frames, one raised, tied to the treadles below.
      for (const [t, z] of [[0, -0.12], [1, -0.03]]) {
        for (const y of [1.209, 1.516]) wood(0, y + t * 0.05, z, 2.1, 0.055, 0.035, tint(pine, 0.8 + 0.2 * t), 0.008)
        for (const s of sides) b.pipe([V(s * 0.7, 1.53 + t * 0.05, z), V(s * 0.7, 1.84, 0.02)], 0.008, paper, CLOTH, 4)
        b.pipe([V(0, 1.19 + t * 0.05, z), V(t * 0.24 - 0.12, 0.16 + t * 0.03, 0.2)], 0.007, paper, CLOTH, 4)
        b.pipe([V(t * 0.24 - 0.12, 0.09, -0.4), V(t * 0.24 - 0.12, 0.13 + 0.05 * t, 0.36)], [0.022, 0.03], pine, WOOD, 7)
      }
      for (let i = -22; i <= 22; i++) {
        const x = i * 0.042
        b.pipe(
          [V(x, 2.136, -0.431), V(x, 1.356 + (i % 2 ? 0.03 : 0), -0.075), V(x, 1.002, 0.24)],
          0.0075,
          i % 3 ? paper : gold,
          CLOTH,
          3,
        )
        b.box(x, 1.366, -0.075, 0.008, 0.29, 0.01, pine, 0, WOOD)
      }
      // Beater with its reed, close to the edge of the cloth.
      for (const y of [0.93, 1.13]) wood(0, y, 0.235, 2.02, 0.05, 0.05, dark, 0.01)
      barRoll(0, 0.968, 0.621, 2.2, 0.087, warp)
      // Finished cloth: one length, striped, over the breast beam to its fringe.
      const edges = array(20, (i) => (i - 10) * 0.093)
      const drop = [[0.997, 0.25], [1.012, 0.42], [1.064, 0.6], [1.05, 0.68], [0.95, 0.712], [0.8, 0.716], [0.6, 0.704]]
      for (let i = 0; i < 20; i++) {
        const c = i % 5 === 0 ? gold : i % 2 ? weft : warp,
          x = edges[i]
        b.skin(
          drop.map(([y, z], j) => [0, 0.093].map((e) => V(x + e, y, z + 0.008 * sin((x + e) * 9) * (j > 3 ? j - 3 : 0)))),
          (_, j) => tint(c, j > 4 ? 0.92 : 1.03),
          CLOTH,
          true,
          false,
        )
        for (const e of [0.022, 0.07]) b.pipe([V(x + e, 0.605, 0.706), V(x + e + 0.006 * sin(i), 0.51, 0.708)], [0.013, 0.006], paper, CLOTH, 4)
      }
      for (const y of [0.64, 0.7, 0.93]) b.box(0, y, 0.722, 1.862, 0.022, 0.012, paper, 0, CLOTH)
      // Boat shuttle, left on the web.
      b.place(0.42, 1.045, 0.45, [0, 0.25, PI / 2], () => {
        b.lathe(0, 0, 0, [[-0.17, 0.004], [-0.1, 0.022, 0.026], [0, 0.028, 0.034], [0.1, 0.022, 0.026], [0.17, 0.004]], pine, WOOD, 12)
        b.lathe(0.012, 0, 0, [[-0.06, 0.012], [-0.03, 0.024], [0.03, 0.024], [0.06, 0.012]], weft, CLOTH, 10)
      })
    })
    along(-hand, 0.15, 3.994, 1.089, 1.947, () => {
      table(3.994, 1.089, 0.779)
      for (const s of sides) {
        limb([[s * 1.92, 0.74, -0.22, 0.1, 0.13], [s * 1.92, 0.86, -0.22, 0.085], [s * 1.92, 1.98, -0.22, 0.07]], dark)
        b.lathe(s * 1.92, 1.97, -0.22, [[0, 0.045], [0.02, 0.055], [0.05, 0.04], [0.065, 0.01]], gold, METAL, 12)
      }
      b.pipe([V(-1.96, 1.947, -0.22), V(1.96, 1.947, -0.22)], 0.034, dark, WOOD, 10)
      for (let i = -3; i <= 3; i++) {
        const c = dye(),
          h = rand(0.567, 0.897)
        hanging(i * 0.511, 1.985, -0.22, 0.44, h, c, i)
      }
      towel(-1.466, 0.779, 0, 4)
      towel(1.466, 0.779, 0.13, 3)
      // Flanged spools, the thread swelling in the middle.
      for (let i = -3; i <= 3; i++) {
        const c = dye()
        b.lathe(
          i * 0.282,
          0.779,
          0.26,
          [
            [0, 0.1],
            [0.012, 0.108],
            [0.032, 0.1],
            [0.032, 0.066],
            [0.06, 0.084],
            [0.145, 0.1],
            [0.23, 0.084],
            [0.257, 0.066],
            [0.257, 0.1],
            [0.277, 0.108],
            [0.289, 0.1],
            [0.29, 0.03],
          ],
          (k, j) => (j > 3 && j < 8 ? tint(c, (k + j) % 2 ? 1.12 : 0.88) : pine),
          CLOTH,
          20,
        )
      }
    })
    along(hand, 2.181, 1.451, 1.066, 0.843, () => {
      table(1.451, 1.066, 0.406)
      for (let i = -1; i <= 1; i++) barRoll(0, 0.558, i * 0.31, 1.143, 0.151, dye())
    })
  }
  // Dyed cloth over a rail: soft pleats, a gold double band and a free hem.
  function hanging(x, y, z, w, h, c, n) {
    const levels = [-0.62, -0.05, 0, 0.05, 0.3, 0.6, 0.855, 0.86, 0.885, 0.89, 0.925, 0.93, 0.955, 0.96, 1]
    b.skin(
      levels.map((v) =>
        array(15, (i) => {
          const u = i / 14 - 0.5,
            t = abs(v),
            fold = 0.02 * clamp(t * 3) * sin(u * 24 + n * 2) + 0.012 * sin(u * 9 + v * 4 + n)
          return V(x + u * w * (1 - 0.06 * sin(PI * t)), y - h * t + 0.012 * sin(u * 7 + n) * t, z + (v ? Math.sign(v) * (0.045 + 0.012 * t) : 0) + fold)
        }),
      ),
      (i, j) => (j === 7 || j === 8 || j === 11 || j === 12 ? gold : tint(c, 0.9 + 0.16 * sin(i * 1.7 + n) ** 2)),
      CLOTH,
      true,
      false,
    )
  }
  // A bolt of cloth: the wound edge shows at both ends and the tail hangs loose.
  function barRoll(x, y, z, length, r, c) {
    b.place(x, y, z, [0, 0, -PI / 2], () => {
      const end = (s) => [
        [0.5, 0.97],
        [0.503, 0.72],
        [0.5, 0.7],
        [0.503, 0.46],
        [0.5, 0.44],
        [0.503, 0.3],
        [0.5, 0.29],
        [0.52, 0.27],
      ].map(([h, e]) => [s * h * length, e * r])
      b.lathe(0, 0, 0, [...end(-1).reverse(), [-0.495 * length, r], [0.495 * length, r], ...end(1)], (i, j) => (j === 0 || j === 17 ? pine : j === 8 || j === 9 ? tint(c, i % 5 ? 1 : 0.88) : tint(c, j % 2 ? 0.7 : 1.15)), CLOTH, 22)
    })
  }

  switch (kind) {
    case 'bedroom':
      bedroom()
      break
    case 'bath':
      bath()
      break
    case 'kitchen':
      kitchen()
      break
    case 'parlour':
      parlour()
      break
    case 'weaving':
      weaving()
      break
  }
  scroll(2.162 * hand, 2.139, -3.782, 0.864, 1.827)
  b.place(0, 0, 0, PI, () => scroll(2.162 * hand, 2.139, -3.782, 0.864, 1.827))
}
