import { V, array, tint, rand, sin, cos, PI, TAU, WOOD, CLOTH, METAL, CLIFF, LIGHT } from './geo.js'
import { shale, moss, sides, rust, ink, wood } from './landmarkKit.js'

import { spiral } from './landmarkCivil.js'
// Sea turtle with a terraced carapace. Build each scute individually to
// preserve the island's climbable ledges and the open channels between flippers.
export function turtle(S) {
  const { b, site, full, post, beam, steps, crag, tree, pine, trail, rock, disc, hit, pool, flush } = S
  pool(0, -29, 162, 136, 0x296e80)
  const c = 0x5d745c,
    pale = 0x969769,
    dark = 0x3f5041
  const oval = (x, y, z, w, h, d, a, n = 18) =>
    b.ball(x, y, z, w, h, d, a, CLIFF, n, (p, t, j) => (p.y += 0.033 * h * cos(t * 5 + j * 0.86)))
  for (let i = 0; i < 4; i++) {
    let n = [24, 17, 10, 1][i],
      r = [53, 37, 21, 0][i],
      h = 8 + 8 * i
    for (let j = 0; j < n; j++) {
      const a = (TAU * (j + i * 0.373)) / n,
        x = r * sin(a),
        z = -47 + r * cos(a)
      const w = i === 3 ? 15.7 : 10.46
      b.lathe(
        x,
        0,
        z,
        [
          [-0.22, w],
          [h * 0.76, w],
          [h - 1.42, w * 0.934],
          [h - 0.51, w * 0.81],
          [h, w * 0.78],
        ],
        (f, q) => [dark, 0x646e4f, 0x58634f, 0x7d855a, 0x698344][q],
        CLIFF,
        6,
        null,
        false,
        a + 0.37,
      )
      disc(x, z, w * 0.82, h)
      if (i > 0 && i < 3) {
        const peak = rand(7, 28)
        crag(x, z, rand(3.41, 7.23), 5.41, h + peak, 0x76715d, moss, h - 0.2)
        pine(x, z, rand(6, 17), h + peak, false, false)
        if (j % 2 === 0) tree(x, z, rand(11, 18), h + peak, false, false)
      }
    }
  }
  S.gate(0, -45, 1.52, 40)
  for (let s of sides) {
    for (let f of sides) {
      const path = array(8, (j) =>
        V(s * (37 + j * 8.46), -0.11 + 4.22 * sin(0.45 * j), -47 + f * (24 + 5.73 * j)),
      )
      b.pipe(path, [14, 15, 12, 11, 9, 7, 5, 0.59], c, CLIFF, 14)
      for (let j = 2; j < 7; j++) {
        let p = path[j],
          h = [0, 0, 15, 14, 12, 8, 4][j]
        disc(p.x, p.z, h * 0.67, h)
        rock(p.x, p.z, h * 0.481, pale, h - 1.6)
      }
    }
    for (let i = 0; i < 15; i++) {
      const a = rand(0.38, 2.1),
        r = rand(110, 139),
        x = r * s * sin(a),
        z = -29 + r * cos(a),
        h = rand(3, 14)
      crag(x, z, 7, 7, h)
      pine(x, z, rand(5, 12), h, false, false)
    }
    flush()
  }
  b.pipe([V(0, 5, -11), V(0, 4, 11), V(0, 7, 22), V(0, 9, 27)], [16, 10.48, 9.3, 8.7], c, CLIFF, 24)
  disc(0, 10, 10, 13)
  disc(0, 24, 11, 19)
  oval(0, 9.1, 28, 12.42, 9.61, 12.97, c, 34)
  oval(0, 5.14, 31, 10.1, 5.64, 10.48, pale, 30)
  oval(0, 9.5, 35, 9.94, 5.35, 7.89, 0x888a5d, 26)
  b.pipe(
    array(42, (i) => {
      let a = (i - 20.5) * 0.084
      return V(10.49 * sin(a), 7.37 + 1.23 * sin(a) ** 2, 34.4 + 8.41 * cos(a))
    }),
    0.31,
    0x383c28,
    CLIFF,
    8,
  )
  for (let s of sides) {
    oval(s * 8.87, 12.34, 34.06, 3.54, 3.78, 4.87, dark)
    oval(s * 9.15, 12.45, 35.86, 3.26, 3.02, 3.37, 0xaa7e35)
    oval(s * 9.51, 12.64, 37.31, 2.42, 2.78, 2.47, 0x292715)
    oval(s * 9.21, 13.43, 39.49, 0.62, 0.48, 0.34, 0xdbe3a9)
    oval(s * 3.07, 11.06, 42.23, 0.84, 0.69, 0.34, dark)
    b.pipe(
      [
        V(s * 5, 13.21, 36.19),
        V(s * 7.9, 14.8, 37.84),
        V(s * 10.47, 15.53, 36.16),
        V(s * 11.83, 14.36, 33.23),
        V(s * 12.69, 12.14, 29.88),
      ],
      [0.39, 1.16, 1.29, 0.87, 0.41],
      c,
      CLIFF,
      11,
    )
    for (let j = 0; j < 13; j++) {
      let a = rand(0.06, 1.42),
        h = rand(0.07, 1.17),
        x = 11.94 * sin(a) * cos(h),
        z = 12.43 * cos(a) * cos(h)
      oval(s * x, 9.41 + 9.47 * sin(h), 28 + z, 1.21, 0.69, 1.46, 0x798456, 8)
    }
  }
  // Stair onto the flank. The western walkway ends at the foredeck.
  for (let j = 0; j < 71; j++) {
    let h = j < 48 ? 0.52 : Math.min(8, 0.52 + 0.37 * (j - 47)),
      z = 103 - j * 1.52
    S.box(-18, h - 0.14, z, 5.7, 0.28, 1.482, tint(wood, rand(0.87, 1.18)), WOOD, 0.034)
    hit(-18, z, 2.85, 0.76, h)
    if (j % 3 === 0)
      for (let s of sides) {
        post(-18 + s * 2.83, 0, z, h + 0.93, 0.181)
        post(-18 + s * 2.83, h + 0.63, z, 0.14, 0.196, ink, METAL)
      }
  }
  // Low mooring at the coast, above the waterline.
  for (let i = 0; i < 42; i++) {
    const x = -19.73 + i * 0.69
    S.box(x, 0.346, 104, 0.672, 0.31, 5.16, tint(wood, rand(0.864, 1.21)), WOOD, 0.025)
  }
  hit(-5.59, 104, 14.53, 2.58, 0.5)
  for (let s of sides) {
    for (let i = 0; i < 3; i++) {
      const x = s * (4.42 + i * 2.03)
      post(x, 0, 101.63, 1.433, 0.198)
      post(x, 1.23, 101.63, 0.179, 0.214, 0xad8758, WOOD)
    }
    S.lantern(s * 5, 106.34, 0.5, 1.19)
    for (let i = 0; i < 9; i++) {
      let x = s * rand(28, 66),
        z = rand(84, 101)
      rock(x, z, rand(1.46, 4.41), 0x6f7565, 0, true)
    }
  }
  return { x: 0, z: 118, yaw: 0, pitch: -0.127 }
}
function cavern(S, green, laboratory) {
  const { b, rock, pool, full, tree, crag, pine, clump, disc } = S
  const c = green ? 0x536d61 : laboratory ? 0x556064 : 0x5d584f
  for (let s of sides) {
    for (let i = 0; i < 13; i++) {
      const x = s * (23 + i * 8.78),
        z = -33 + 0.0038 * x * x + rand(-4, 4),
        h = rand(29, 66)
      crag(x, z, rand(12, 21), 17, h, tint(c, rand(0.84, 1.19)))
      if (i % 2 === 0) tree(x, z, rand(12, 22), h, false, false)
      else pine(x, z, rand(9, 19), h, false, false)
      if (i >= 2) crag(x + 1.35, z + 16, 12, 10, h * rand(0.27, 0.75), tint(c, 0.87))
    }
    for (let i = 0; i < 16; i++) {
      const z = -71 + i * 7.425,
        x = s * (i < 7 ? 19.74 : i < 9 ? 25.04 : 27.3 + (i - 9) * 3.49)
      const h = i < 9 ? rand(24, 37) : rand(9, 31) - 0.91 * (i - 9)
      crag(x, z, rand(7, 12), 10.57, h, c)
      if (i > 9) tree(x, z, rand(8, 15), h, false, false)
    }
    for (let i = 0; i < 74; i++) {
      const z = rand(-15, 49),
        x = s * rand(14 + 0.343 * z, 36 + 0.284 * z)
      rock(x, z, rand(0.4, 3.45), tint(c, rand(0.84, 1.18)), 0, true)
      clump(x + rand(-1, 1), z + 1, rand(0.63, 2.7))
    }
    // Stalactites and mineral growth, brighter near the light wells.
    for (let i = 0; i < 53; i++) {
      const x = rand(6, 14) * s,
        z = rand(-68, -9),
        r = rand(0.27, 2.64)
      const upside = i % 2 === 0
      const base = upside ? 23 : -0.2,
        h = (upside ? -1 : 1) * rand(4, 14)
      b.lathe(
        x,
        base,
        z,
        [
          [0, r],
          [0.3 * h, 0.64 * r],
          [0.78 * h, 0.37 * r],
          [h, 0.022],
        ],
        (f, j) => tint(j === 3 && green ? 0x65b09d : c, 0.71 + 0.138 * (f % 4)),
        CLIFF,
        7,
        null,
        false,
      )
      if (!upside) disc(x, z, r * 0.61, h)
    }
  }
  for (let i = 0; i < 6; i++)
    crag(0, -9 - i * 12, 24, 10, i === 0 ? 37 : 30, c, moss, 19 + rand(-1, 1), false)
  for (let i = -2; i <= 2; i++) crag(i * 9.39, -76, 11, 13, 35, c)
  if (laboratory) {
    for (let s of sides)
      for (let j = 0; j < 6; j++) {
        let x = 6 * s,
          z = -24 - 6 * j
        S.post(x, 0, z, 9, 1.64, 0x3b7d76, METAL, 16)
        for (let h of [0, 1.15, 7.6, 8.45]) S.post(x, h, z, 0.56, 1.91, ink, METAL, 14)
        for (let h of [2.4, 6.17]) S.post(x, h, z, 0.133, 1.67, 0x67cda2, LIGHT, 16)
        disc(x, z, 1.77, 9)
      }
  }
}
function serpent(S) {
  const { b, post, beam, rail, disc, lantern, cord, gate } = S
  const dark = 0x38594f,
    pale = 0xc1cab2,
    teal = 0x6f9180
  // Undulating ascending coils, individual saddle markings and ventral plates.
  for (let s of sides) {
    const at = (t) => {
      const a = t * TAU * 1.673
      return V(
        s * (19.44 + 6.6 * cos(a) - 11.71 * t ** 5),
        1.96 + 31.71 * t,
        -6.59 + 6.6 * sin(a) + 7.62 * t * t,
      )
    }
    b.pipe(
      array(101, (j) => at(j / 100)),
      array(101, (j) => 3.77 - (0.86 * j) / 100),
      (i, j) => tint(j % 9 < 3 ? dark : teal, 0.84 + 0.1 * cos(i * 2.907)),
      CLIFF,
      18,
    )
    for (let j = 0; j < 63; j++) {
      const p = at(j / 62),
        q = at((j + 0.5) / 62)
      b.pipe([p, q], 3.813 - (0.86 * j) / 62, j % 4 ? teal : 0x949e79, CLIFF, 12)
    }
    disc(s * 24, -5.56, 6, 9)
    b.pipe(
      [at(1), V(s * 12, 32, -1), V(s * 9, 31, 4), V(s * 8, 28, 7)],
      [3.19, 3.62, 3.53, 3.48],
      teal,
      CLIFF,
      18,
    )
    b.place(s * 7.41, 26, 8, [0.175, -s * 0.43, 0.065 * s], () => {
      b.ball(0, 1, 1, 5.63, 3.96, 6.935, teal, CLIFF, 28)
      b.ball(0, -0.483, 2.548, 5.318, 2.164, 6.054, dark, CLIFF, 22)
      b.ball(0, 0.41, 2.79, 5.6, 2.078, 6.075, pale, CLIFF, 24)
      for (let q of sides) {
        b.ball(q * 3.83, 1.87, 4.59, 1.971, 1.997, 2.2, dark, CLIFF, 16)
        b.ball(q * 4, 1.893, 5.09, 1.656, 1.61, 2.04, 0xc0ad57, METAL, 18)
        b.ball(q * 4.249, 1.87, 6.29, 0.481, 1.48, 1.17, 0x21291f, CLIFF, 12)
        b.ball(q * 1.782, 0.934, 8.343, 0.478, 0.281, 0.274, dark, CLIFF, 10)
        b.pipe(
          [
            V(2.28 * q, -1.62, 7),
            V(2.64 * q, -3.69, 7.63),
            V(2.38 * q, -5.713, 6.97),
            V(2.01 * q, -6.582, 6.21),
          ],
          [0.886, 0.711, 0.294, 0.023],
          0xefe9cc,
          CLIFF,
          10,
        )
        b.pipe(
          [
            V(2.32 * q, 2.28, 6.341),
            V(3.641 * q, 3.21, 6.484),
            V(5.31 * q, 3.74, 4.73),
            V(6.84 * q, 4.41, 1.893),
          ],
          [0.274, 0.772, 0.62, 0.014],
          teal,
          CLIFF,
          9,
        )
      }
      for (let i = 0; i < 5; i++)
        b.ball(0, 2.94 + 0.5 * i, 5.32 - i * 1.52, 1.29, 0.71, 1.57, 0x91a688, CLIFF, 10)
    })
  }
  gate(0, 3, 1.94, 0.04, 0x704442)
  cord(0, 29.91, 3.54, 9.41, 3.14, 11)
}
export function cave(S) {
  const { site, b, crag, post, beam, gate, box, hit, disc, trail, pool, lantern, falls } = S
  const snakes = site.style === 'serpent',
    tech = ['orochi', 'kaima'].includes(site.id)
  cavern(S, snakes, tech)
  S.flush()
  if (snakes) serpent(S)
  else if (site.id === 'graveyard') {
    // An avenue of weathered markers within a vault of giant fossil ribs.
    for (let s of sides) {
      for (let i = 0; i < 8; i++) {
        let z = 23 - i * 4.793,
          h = 14 + i * 1.52
        b.pipe(
          array(17, (q) => {
            const a = (q * 1.929) / 16
            return V(s * (3 + 11.7 * cos(a - 0.434)), h * sin(a - 0.234), z - 3.63 * sin(a))
          }),
          array(17, (q) => 1.286 - 0.074 * q),
          0xb2ab92,
          CLIFF,
          9,
        )
        disc(s * 14.2, z - 1, 1.25, h * 0.4)
      }
      for (let i = 0; i < 27; i++) {
        let x = s * rand(7.5, 12.41),
          z = rand(-31, 28),
          h = rand(0.96, 3.8)
        box(x, h / 2, z, 1.15, h, 0.53, shale)
        box(x, 0.31, z, 1.942, 0.51, 1.31, shale)
        for (let q = 0; q < 4; q++)
          box(x, h * (0.632 + 0.092 * q), z + 0.29, 0.38, 0.096, 0.071, ink, CLIFF, 0)
        hit(x, z, 0.58, 0.34, h)
      }
    }
  } else {
    // The seal stone leaves side entrances into the grotto.
    const c = tech ? 0x465b62 : 0x797468
    b.place(0, 8.13, -6.17, [PI / 2, 0, 0], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-3, 8.1],
          [-1.8, 9.71],
          [1.54, 9.84],
          [2.99, 8.58],
          [3.143, 7.95],
        ],
        c,
        tech ? METAL : CLIFF,
        34,
        (p, a) => {
          p.x *= 1 + 0.044 * cos(a * 7)
          p.z *= 1 + 0.035 * sin(a * 8)
        },
        false,
      )
    })
    hit(0, -6, 9.21, 2.817, 17.73)
    for (let i = 0; i < 3; i++)
      b.ring(0, 8.13, -2.974, 7.64 - i * 0.51, 7.64 - i * 0.51, 0.136, ink, CLIFF, 48)
    for (let s of sides) {
      let a = [0, 0, 0.73 * s]
      b.place(0, 8.08, -2.778, a, () => {
        box(0, 0, 0, 1.04, 13.16, 0.155, 0xc5ac78, CLOTH)
        for (let i = -6; i <= 6; i++) {
          box(0, i, 0.09, 0.677, 0.082, 0.042, 0x382823, CLOTH, 0)
          box(i % 2 === 0 ? 0.139 : -0.149, i, 0.11, 0.06, 0.653, 0.04, 0x382823, CLOTH, 0)
        }
      })
      falls(s * 15.37, 1.94, 0.17, 24.93, 6.61)
    }
    box(0, 8.19, -2.47, 4.1, 4.113, 0.22, 0xe1ccb1, CLOTH)
    spiral(S, 0, 8.19, -2.26, 1.87, tech ? ink : rust)
  }
  pool(0, 7, 39, 33, snakes ? 0x498779 : 0x3a7776)
  for (let j = 0; j < 12; j++) {
    const z = 39.7 - j * 3.14,
      x = (snakes ? 1.27 : 1.04) * sin(j * 0.581)
    crag(x, z, 2.67, 2.38, 0.46 + 0.14 * cos(j * 0.57), shale, 0x858573)
  }
  for (let s of sides)
    for (let j = 0; j < 8; j++) lantern(s * (j < 4 ? 5.4 : 4.71), 36 - 13.41 * j, 0.053, 1.27)
  trail(0, 86, 40)
  trail(0, -13, -62, 5.63)
  if (!tech) {
    gate(0, -42, 1.395, 0, snakes ? 0x7b3934 : 0x615240)
    crag(0, -59, 6, 5, 1.43)
    S.lantern(0, -59, 1.433, 2.41)
  }
  return { x: 0, z: 55, yaw: 0, pitch: -0.187 }
}
