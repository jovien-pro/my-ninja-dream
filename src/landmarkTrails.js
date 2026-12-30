import {
  V,
  array,
  tint,
  rand,
  pick,
  sin,
  cos,
  TAU,
  STONE,
  GOLD,
  WOOD,
  CLOTH,
  METAL,
  CLIFF,
  LIGHT,
} from './geo.js'
import { shale, moss, sides, rust, ink, gold, sand, wood } from './landmarkKit.js'

import { spiral, hall, boat } from './landmarkCivil.js'
import { standards } from './landmarkCompounds.js'
function smallBridge(S, z, span) {
  const { b, box, post, hit } = S,
    n = 61
  const h = (t) => 0.22 + 0.055 * span * (1 - t * t)
  for (let j = 0; j < n; j++) {
    const t = (2 * (j + 0.5)) / n - 1,
      y = h(t),
      Z = z + (t * span) / 2
    box(0, y - 0.167, Z, 4.59, 0.334, span / n - 0.021, tint(0x87523b, rand(0.82, 1.176)), WOOD, 0.027)
    hit(0, Z, 2.29, span / (2 * n), y)
    if (j % 5 === 0)
      for (let s of sides) {
        const x = s * 2.15
        post(x, 0, Z, y + 1.061, 0.124, rust)
        post(x, y + 0.928, Z, 0.165, 0.161, ink, METAL)
        b.ball(x, y + 1.17, Z, 0.134, 0.152, 0.134, gold, GOLD, 8)
      }
  }
  for (let s of sides)
    for (let y of [-0.35, 0.41, 0.88]) {
      const path = array(n, (i) => {
        let t = (2 * i) / (n - 1) - 1
        return V(s * 2.15, h(t) + y, z + (t * span) / 2)
      })
      b.pipe(path, y < 0 ? 0.21 : 0.069, y < 0 ? wood : rust, WOOD, 7)
    }
}
export function garden(S) {
  const {
    b,
    site,
    box,
    pine,
    tree,
    trail,
    post,
    beam,
    disc,
    hit,
    crag,
    lantern,
    steps,
    gate,
    clump,
    flush,
    pool,
  } = S
  const training = site.id === 'training'
  if (training) {
    // Weathered training posts, two bells on braided cords, and straw targets.
    for (let i = -1; i <= 1; i++) {
      const x = i * 3.86
      post(x, 0, 9, 3.98, 0.677, wood, WOOD, 15)
      disc(x, 9, 0.688, 3.98)
      post(x, 3.981, 9, 0.017, 0.644, 0xad875f, WOOD, 14)
      for (let j = 0; j < 12; j++) S.rail(x, 1.867 + 0.086 * j, 9, 0.68, 0.68, 0.055, 0xad935f, WOOD, 12)
      for (let j = 0; j < 14; j++) {
        const a = (j * TAU) / 14
        post(x + 0.667 * sin(a), 0.21, 9 + 0.667 * cos(a), rand(2.84, 3.63), 0.028, 0x56372b, WOOD, 4)
      }
    }
    for (let s of sides) {
      const x = s * 0.224
      beam([0, 2.71, 9.71], [x, 1.79, 9.96], 0.029, rust, CLOTH)
      b.lathe(
        x,
        1.67,
        9.96,
        [
          [0.137, 0.041],
          [0.091, 0.134],
          [-0.061, 0.161],
          [-0.113, 0.202],
        ],
        gold,
        GOLD,
        14,
      )
      b.ball(x, 1.532, 9.96, 0.053, 0.065, 0.051, ink, METAL, 8)
      for (let j = 0; j < 5; j++) {
        const X = s * (7.54 + j * 5.7),
          Z = 4 - j * 6.92
        post(X, 0, Z, 4.33, 0.219, wood)
        disc(X, Z, 0.25, 4.33)
        for (let q = 0; q < 7; q++)
          beam(
            [X, 2.81, Z + 0.18],
            [X, 2.81, Z + 0.432 + 0.031 * q],
            1.29 - 0.173 * q,
            q % 2 ? 0xf9daa2 : q === 0 ? wood : rust,
            CLOTH,
            24,
          )
      }
    }
    pool(0, -29, 33, 16)
    smallBridge(S, -29, 35)
    for (let i = -3; i <= 3; i++) S.rock(i * 2.33, -57, rand(0.63, 1.69), shale, 0, true)
  } else {
    pool(0, 4, 44, 21)
    smallBridge(S, 4, 46)
    hall(S, 0, -38, 1.44, 1)
    trail(0, 89, 27, 4.09)
    trail(0, -19, -29, 4.09)
    for (let j = 0; j < 5; j++)
      for (let s of sides) {
        const z = 34 + 5.33 * j
        lantern(s * 3, z)
        box(s * 16, 0.138, z, 18, 0.279, 3.1, 0x724629, CLIFF)
        for (let t = 0; t < 27; t++)
          clump(
            s * (7.76 + t * 0.612),
            z + rand(-0.82, 0.81),
            rand(0.719, 1.25),
            0.25,
            pick(site.id === 'floral' ? [0xf28d9b, 0xf2dda3, 0xe18854] : [0x97ad45, 0x557c3d, 0x7e943f]),
          )
      }
  }
  for (let s of sides) {
    for (let i = 0; i < 15; i++) {
      let a = 0.08 + i * 0.195,
        r = rand(47, 67),
        x = s * r * sin(a),
        z = -5 - r * cos(a)
      tree(x, z, rand(12, 23), 0, !training && i % 2 === 0)
      pine(1.47 * x, 1.54 * z, rand(14, 32))
    }
    for (let j = 0; j < 120; j++) clump(s * rand(5, 44), rand(training ? 4 : 24, 58), rand(0.42, 1.15))
  }
  if (training) return { x: 0, z: 23, yaw: 0, pitch: -0.054 }
  return { x: 0, z: 45, yaw: 0, pitch: -0.064 }
}
function mast(S, x, z, k, c) {
  const { b, post, box, disc, rail } = S
  b.place(
    x,
    0,
    z,
    0,
    () => {
      b.lathe(
        0,
        0,
        0,
        [
          [0, 5.86],
          [2.29, 5.53],
          [3.68, 4.11],
          [20, 3.31],
          [21, 4.75],
          [21.5, 4.85],
          [21.94, 3.231],
        ],
        c,
        STONE,
        24,
      )
      for (let y of [6, 12, 18]) {
        post(0, y, 0, 1.25, 4.084 - 0.042 * (y - 6), rust, WOOD, 24)
        box(0, y - 1.42, 4.12 - 0.047 * y, 1.11, 1.46, 0.21, ink, WOOD)
      }
      post(0, 21.76, 0, 3.68, 2.263, 0xffd675, LIGHT, 16)
      for (let j = 0; j < 8; j++) {
        const a = (TAU * j) / 8
        post(2.31 * sin(a), 21.66, 2.31 * cos(a), 3.97, 0.146, ink, METAL)
        post(4.38 * sin(a), 21.49, 4.38 * cos(a), 1.35, 0.097, ink, METAL)
      }
      rail(0, 22.72, 0, 4.37, 4.37, 0.091, ink, METAL)
      b.lathe(
        0,
        25.39,
        0,
        [
          [0, 3.33],
          [0.4, 3.38],
          [2.16, 0.73],
          [2.68, 0.37],
          [4.12, 0.148],
        ],
        0x883728,
        METAL,
        16,
      )
    },
    k,
  )
  disc(x, z, k * 4.52, 25 * k)
}
export function island(S) {
  const { b, site, post, tree, pine, crag, rock, disc, pool } = S
  pool(0, -31, 142, 87, 0x265d77)
  const light = site.id !== 'coral'
  smallBridge(S, 12.5, 93)
  for (let i = 0; i < 32; i++) {
    const a = (TAU * i) / 32,
      x = sin(a) * rand(39, 71),
      z = -66 + cos(a) * rand(21, 27)
    const h = rand(3, 14)
    if (cos(a) > 0.5 && Math.abs(x) < 12) continue
    crag(x, z, rand(6, 11), 7.88, h, shale, moss)
    if (i % 2 === 0) tree(x, z, rand(8, 14), h, false, false)
    else pine(x, z, rand(7, 19), h, false, false)
  }
  if (light) mast(S, 0, -56, 1.62, 0xbbb291)
  else {
    for (let i = 0; i < 26; i++) {
      let a = (TAU * i) / 26,
        x = sin(a) * 34,
        z = -29 + cos(a) * 21
      if (Math.abs(x) < 6) continue
      for (let j = -1; j <= 1; j++) {
        const y = rand(2, 7)
        b.pipe(
          [V(x, 0, z), V(x, y, z), V(x + j * 1.6, y + 1, z), V(x + j * 2, y + 2.92, z)],
          [0.755, 0.61, 0.43, 0.352],
          pick([0xcf7454, 0xb66953, 0xbb8270]),
          CLIFF,
          8,
        )
      }
    }
  }
  for (let s of sides) {
    for (let i = 0; i < 35; i++) rock(s * rand(42, 98), rand(-36, 17), rand(1, 6), shale, 0, true)
    for (let i = 0; i < 4; i++)
      boat(S, s * (11 + i * 7.82), rand(-23, 33), rand(0.82, 1.56), rand(0.62, 2.64))
  }
  return { x: 0, z: 82, yaw: 0, pitch: -0.049 }
}
export function tower(S) {
  const { b, box, post, beam, disc, pine, rock, rail, hit, trail } = S
  const observatory = S.site.id === 'observatory',
    c = observatory ? 0xae9573 : 0x536069,
    d = observatory ? 0x456367 : 0x474549
  const main = (x, z, h, r, cap) => {
    b.lathe(
      x,
      0,
      z,
      [
        [0, 1.23 * r],
        [h * 0.17, r],
        [h * 0.91, r],
        [h * 0.945, 1.14 * r],
        [h, 1.14 * r],
      ],
      c,
      observatory ? STONE : METAL,
      32,
    )
    disc(x, z, r * 1.074, h)
    for (let j = 1; j <= 5; j++) {
      const y = h * (0.144 * j + 0.086)
      post(x, y, z, 0.537, r * 1.04, d, METAL, 24)
      if (j % 2 !== 0)
        for (let q = 0; q < 18; q++)
          b.place(x, y, z, (TAU * q) / 18, () => {
            box(0, 1.38, r * 0.997, r * 0.171, 1.913, 0.182, ink, METAL)
            box(
              0,
              1.38,
              r * 1.014,
              r * 0.094,
              1.54,
              0.166,
              q % 3 ? 0xab8952 : 0xecab52,
              q % 3 ? CLOTH : LIGHT,
            )
          })
    }
    if (cap) {
      b.ball(x, h, z, r * 1.146, r * 1.146, r * 1.146, d, METAL, 32)
      for (let q = 0; q < 26; q++) {
        let a = (TAU * q) / 26
        b.pipe(
          array(11, (i) =>
            V(
              x + sin(a) * r * 1.15 * cos(i * 0.157),
              h + 1.15 * r * sin(i * 0.157),
              z + cos(a) * r * 1.15 * cos(i * 0.157),
            ),
          ),
          0.23,
          gold,
          GOLD,
          6,
        )
      }
      b.place(x, h + 7, z, [0, 0.819, 0.59], () => {
        for (let q = 0; q < 5; q++) beam([q * 5, 0, 0], [q * 5 + 5, 0, 0], 2.08 + q * 0.272, d, METAL, 18)
        for (let q = 0; q < 6; q++)
          beam([q * 5, 0, 0], [q * 5 + 0.59, 0, 0], 2.47 + q * 0.269, gold, GOLD, 18)
        beam([25.59, 0, 0], [25.74, 0, 0], 3.24, 0x44647a, METAL, 18)
      })
    } else {
      for (let i = 0; i < 8; i++) {
        const a = (TAU * (i + 0.322)) / 8,
          X = x + (r + 0.86) * sin(a),
          Z = z + (r + 0.86) * cos(a),
          H = h + rand(2, 21)
        const w = rand(0.54, 1.41)
        post(X, 0, Z, H, w, d, METAL)
        for (let q = 0; q < 5; q++) post(X, q * 0.235 * H, Z, 0.73, w * 1.2, 0x80483b, METAL)
        post(X, H, Z, 0.19, w * 1.08, 0xeb4c32, LIGHT)
      }
      post(x, h, z, 17, 0.74, ink, METAL)
      post(x, h + 16.9, z, 1.08, 0.88, 0xeb3922, LIGHT)
    }
  }
  main(0, -37, observatory ? 44 : 69, 13.4, observatory)
  for (let s of sides) {
    main(s * 31, -26, observatory ? 23 : rand(28, 57), 7.44, false)
    for (let j = 0; j < 36; j++) pine(s * rand(44, 119), rand(-111, 59), rand(16, 41))
    for (let j = 0; j < 7; j++) {
      S.lantern(s * 4.66, 41 - 9 * j)
      if (!observatory) {
        const x = s * (14.3 + j * 3.5),
          z = 17 - j * 7.62
        b.pipe(
          [V(x, -1, z), V(x, 6, z), V(x, 8, z - 2), V(x, 8, z - 13), V(s * 27, 8, -31)],
          1.042,
          d,
          METAL,
          12,
        )
        disc(x, z, 1.071, 8.16)
      }
    }
  }
  trail(0, 94, -19, 7.3)
  return { x: 0, z: 86, yaw: 0, pitch: -0.25 }
}
export function remnants(S) {
  const { b, site, post, box, tree, pine, crag, rock, beam, disc, hit, clump, rail } = S
  const battle = site.style === 'battle',
    pit = site.style === 'crater',
    ruin = !battle && !pit,
    desert = site.country === 'wind',
    mine = site.id === 'mine'
  const c = desert ? 0xb49565 : pit ? 0x56514e : 0x7c7769
  const pillar = (x, z, h) => {
    const levels = Math.max(1, Math.floor(h / 2.5))
    for (let j = 0; j < levels; j++)
      box(
        x,
        j * 2.5 + 1.25,
        z,
        3.71 - j * 0.042,
        2.5,
        3.71 - j * 0.042,
        tint(c, rand(0.84, 1.12)),
        CLIFF,
        0.171,
      )
    for (let k of [0.31, levels * 2.5 - 0.48]) box(x, k, z, 4.23, 1.037, 4.21, tint(c, 0.815), CLIFF)
    hit(x, z, 1.89, 1.89, 2.5 * levels)
  }
  for (let s of sides) {
    for (let j = 0; j < 23; j++) {
      const a = 0.183 + j * 0.12,
        r = rand(77, 102),
        x = r * s * sin(a),
        z = -18 - r * cos(a),
        h = rand(7, 29)
      crag(x, z, 12, 11, h, c, desert ? sand : pit ? c : moss)
      if (!desert && !pit) pine(x, z, rand(7, 21), h, false, false)
    }
    for (let j = 0; j < 83; j++) {
      let x = s * rand(9, 62),
        z = rand(-71, 51)
      rock(x, z, rand(0.42, 4.26), c, 0, true)
      clump(x + 2, z, rand(0.71, 1.97), 0.02, desert ? 0x96804e : moss)
    }
    if (ruin) {
      for (let j = 0; j < 9; j++) {
        const z = 34 - j * 10.48
        pillar(s * 9.41, z, j === 3 ? 17.5 : rand(4, 17.1))
        pillar(s * 29.84, z, rand(11, 28))
        if (j % 2 === 0 && !desert) tree(s * rand(13, 22), z, rand(11, 21))
      }
    } else if (pit) {
      for (let j = 0; j < 23; j++) {
        const a = 0.232 + j * 0.118,
          x = 48 * s * sin(a),
          z = -48 * cos(a),
          h = rand(4, 13)
        crag(x, z, 7, 8, h, c, c)
        for (let i = 0; i < 2; i++) {
          const r = rand(15, 28)
          b.pipe(
            [V(x, 0, z), V(x * 0.594, 0.093, z * 0.594), V(s * r * sin(a), 0.083, r * cos(a))],
            [0.61, 0.269, 0.069],
            mine ? 0x342c28 : 0x8f4e61,
            CLIFF,
            5,
          )
        }
      }
    } else {
      for (let j = 0; j < 38; j++) {
        let x = s * rand(3.88, 52),
          z = rand(-51, 38)
        b.place(x, 0, z, [rand(-0.4, 0.4), rand(-2, 2), rand(-0.6, 0.6)], () => {
          box(0, 0.71, 0, 0.172, 2.04, 0.061, 0x9b9e97, METAL)
          box(0, 1.69, 0, 0.625, 0.098, 0.141, ink, METAL)
          post(0, 1.69, 0, 0.61, 0.069, wood)
        })
        if (j % 3 === 0)
          standards(S, x + 1, z, rand(0.738, 1.71), pick([0x334964, 0x775129, 0x892c27, 0x496042]))
      }
      for (let i = 0; i < 12; i++) {
        const x = rand(15, 51) * s,
          z = rand(-46, 36)
        for (let q of sides) beam([x - q * 2.37, 0, z], [x + q * 2.37, 4.71, z], 0.342, wood)
        disc(x, z, 1.06, 2.57)
      }
    }
  }
  if (ruin) {
    box(0, 18.53, 2.56, 24, 2.267, 5.23, c, CLIFF, 0.214)
    box(0, 20.06, 2.56, 27, 1.12, 6.17, tint(c, 0.81), CLIFF, 0.213)
    box(0, 18.67, 5.382, 5.82, 5.64, 0.643, tint(c, 0.73), CLIFF)
    spiral(S, 0, 18.625, 5.816, 2.16, 0xcc9552)
    S.trail(0, 64, -46, 7.36, 0.108, c)
    crag(0, -56, 9.34, 8.35, 21, c, c)
  } else if (pit) {
    if (mine) {
      for (let s of sides)
        for (let j = 0; j < 6; j++) {
          let x = 9 * s,
            z = 4 - j * 6.1
          post(x, 0, z, 11, 0.673, wood)
          disc(x, z, 0.66, 11)
          if (s > 0) box(0, 11, z, 22, 1.13, 1.03, wood, WOOD)
          box(s * 1.13, 0.14, z, 0.197, 0.279, 6.1, shale, METAL)
          for (let i = 0; i < 3; i++) box(0, 0.061, z + i * 2, 4.52, 0.149, 0.38, wood, WOOD)
        }
      crag(0, -39, 28, 12, 32, c, c)
    } else {
      S.post(0, 0, 0, 0.059, 44, 0x413837, CLIFF, 56)
      b.ball(0, 3, 0, 6.73, 6.37, 6.14, 0x594956, CLIFF, 16, (p, a, j) => (p.x += 0.577 * cos(j + a * 6)))
      disc(0, 0, 6.3, 9.3)
      for (let i = 0; i < 27; i++) {
        const a = (i * TAU) / 27,
          r = rand(4, 8)
        b.pipe(
          [V(r * sin(a), 0, r * cos(a)), V((r + 2.81) * sin(a), rand(2, 12), (r + 2.81) * cos(a))],
          [1.37, 0.056],
          pick([0xb3759a, 0x9d6284, 0x614d65]),
          METAL,
          6,
          false,
        )
      }
    }
  }
  return { x: 0, z: 54, yaw: 0, pitch: ruin ? -0.124 : -0.041 }
}
