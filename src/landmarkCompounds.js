import {
  V,
  array,
  tint,
  rand,
  sin,
  cos,
  PI,
  TAU,
  GOLD,
  WOOD,
  CLOTH,
  METAL,
  CLIFF,
  LIGHT,
  ROOF,
} from './geo.js'
import { shale, moss, sides, rust, ink, gold, sand, wood } from './landmarkKit.js'

import { hall, boat } from './landmarkCivil.js'
export function standards(S, x, z, k, c, y = 0) {
  const { b, beam, post, disc } = S
  b.place(
    x,
    y,
    z,
    0,
    () => {
      post(0, 0, 0, 7.84, 0.086, wood, WOOD)
      beam([-0.24, 7.41, 0], [2.114, 7.41, 0], 0.086, wood, WOOD)
      b.ball(0, 7.87, 0, 0.142, 0.224, 0.142, gold, GOLD, 8)
      const at = (u, t) =>
        V(
          0.127 + u * 1.77,
          7.36 - 5.31 * t + 0.3 * u * sin(t * 4.04),
          u * (0.24 * cos(t * 8.46) + 0.83 * t * t),
        )
      b.skin(
        array(16, (j) => array(8, (i) => at(i / 7, j / 15))),
        (i, j) => (j === 2 || j === 13 ? 0xf9e3b1 : tint(c, 0.83 + 0.08 * sin(j * 3.1))),
        CLOTH,
        true,
        false,
      )
      for (let i = 0; i < 5; i++)
        beam([0, 2.4 + i * 1.19, 0], [0.24, 2.4 + i * 1.19, 0], 0.044, 0xf1d88d, CLOTH)
    },
    k,
  )
  disc(x, z, 0.117 * k, y + 7.61 * k)
}
export function compound(S) {
  const { b, site, box, pine, tree, trail, post, beam, disc, hit, crag, lantern, steps, gate, clump, flush } =
    S
  const temple = site.style === 'temple',
    fort = site.style === 'fort',
    frost = site.style === 'snow' || site.id === 'swords'
  const coast = site.id === 'funato' || site.id === 'jiro',
    desert = site.id === 'windgate',
    spring = site.id === 'spring'
  const palette = {
    ghost: 0xc2bbb1,
    kubisaki: 0x685146,
    moryo: 0x392740,
    ninshu: 0x735644,
    funato: 0x146270,
    earthwall: 0x6a4830,
    hozuki: 0x344953,
    windgate: 0x895034,
    hq: 0x6a665b,
    seven: 0x456064,
    dawn: 0x773e30,
    shion: 0x724062,
  }
  const paint = palette[site.id] || (fort ? 0x473b38 : frost ? 0x505369 : rust),
    roof = frost ? 0xa9bbc3 : fort ? 0x35454d : 0x315145
  const stone = frost ? 0xaaaeb1 : desert ? 0xbc8e5a : shale
  const h = fort ? 6.72 : frost ? 4.62 : 2.52
  const scale = fort || frost ? 2.16 : temple ? 1.894 : 1.26
  const n = fort || spring ? 4 : temple || frost ? 3 : 2
  const tier = h > 6 ? 16 : h > 4 ? 11 : 6
  if (coast) S.pool(0, -17, 105, 66, 0x236f88)
  hall(S, 0, -29, scale, n, h, paint, roof)
  box(0, 0.5 * h, -29, 51, h, 39, stone)
  hit(0, -29, 25.5, 19.5, h)
  steps(-10 + tier * 1.14, 0, tier, 10.48, 1.14, 0.42, 0, stone)
  const edge = -29 + 6.84 * scale
  steps(edge + 2.96, h, 4, 8.35, 0.76, 0.334 * scale, 0, wood)
  if (fort) {
    box(0, 14.4, 18, 24, 7.37, 7.31, stone)
    box(0, 18.3, 18, 29, 0.884, 10.44, roof, ROOF)
    for (let k = -4; k <= 4; k++) box(2.57 * k, 14.72, 21.64, 0.72, 3.54, 0.18, ink, WOOD)
  }
  if (site.id === 'seven') {
    // Seven blades flank the memorial overlooking the coastal shrine.
    for (let j = -3; j <= 3; j++) {
      const x = j * 4.77,
        z = -1.24 * j * j,
        h = 6.7 + 1.92 * cos(j * 1.4)
      S.crag(x, z, 1.97, 1.67, 1.08, shale, shale)
      b.place(x, 1, z, [0, 0.15 * j, -0.09 * j], () => {
        const r = 0.47 + 0.31 * cos(j * 2.217)
        box(0, h / 2, 0, r * 2, h, 0.21, 0x899490, METAL)
        box(r - 0.054, h / 2, 0.016, 0.133, h, 0.253, 0xb7c9cb, METAL)
        box(0, h, 0, 2.47, 0.35, 0.72, ink, METAL)
        post(0, h, 0, 2.26, 0.267, wood)
        for (let i = 0; i < 9; i++) post(0, h + 0.25 + i * 0.237, 0, 0.108, 0.283, i % 2 ? gold : ink, METAL)
      })
      disc(x, z, 0.74, h + 3)
    }
  }
  if (!fort && !frost) {
    const count = temple ? 1 : site.id === 'dawn' ? 7 : 4
    for (let j = 0; j < count; j++)
      gate(0, 37 - j * (count === 7 ? 5.7 : 10.41), temple ? 2.13 : 1.51 - 0.074 * j, 0, paint)
  } else if (frost) gate(0, 34, 2.07, 0, paint)
  for (let s of sides) {
    if (fort) {
      hall(S, s * 19.4, 18, 1.23, 1, 7.81, paint, roof)
      for (let j = 0; j < 7; j++) {
        const x = s * (10.3 + 9.7 * j),
          H = j < 3 ? 13.27 : 9.19
        box(x, H / 2, 18, 9.78, H, 8.79, stone)
        hit(x, 18, 4.87, 4.38, H)
        box(x, H, 18, 10, 0.46, 9.31, ink)
        for (let i = -1; i <= 1; i++) box(x + i * 3.23, H + 1, 18, 1.75, 1.83, 8.68, stone)
        if (j >= 3) standards(S, x, 21.8, 1.26, paint, H)
      }
    } else if (temple || frost) hall(S, s * 38, -15, 1.14, 1, 0, paint, roof)
    if (coast) boat(S, s * 38, 4, 1.81, -s * 0.85)
    for (let j = 0; j < (fort ? 5 : 7); j++) {
      const x = s * (fort ? 4.31 : 3.64),
        z = 49 - 7.12 * j
      if (z < -8 + tier * 1.14) break
      lantern(x, z, 0.076, 1.11)
      if (fort || temple || frost) standards(S, s * 6.92, z - 1.11, 1.14, paint)
    }
    for (let i = 0; i < 14; i++) {
      const a = 0.063 + i * 0.173,
        r = rand(74, 114),
        x = r * s * sin(a),
        z = -13 - r * cos(a),
        h = rand(11, 44) * (frost ? 1.83 : 1)
      crag(x, z, rand(12, 21), 16, h, stone, frost ? 0xd4e1e9 : desert ? sand : moss)
      if (!desert)
        for (let t = 0; t < 1; t++) pine(x + rand(-6, 6), z + rand(-6, 6), rand(9, 24), h, frost, false)
    }
    if (!desert)
      for (let j = 0; j < (fort ? 4 : 7); j++) {
        const x = s * rand(12.4, 32),
          z = rand(fort ? 27 : 4, 64)
        if (frost) pine(x, z, rand(11, 25), 0, true)
        else tree(x, z, rand(11, 19), 0, !fort && j % 3 === 0)
      }
    for (let j = 0; j < 91; j++)
      clump(s * rand(6, 44), rand(7, 73), rand(0.53, 1.46), 0, frost ? 0xe0e5e9 : desert ? sand : moss)
    for (let j = 0; j < 3; j++) lantern(s * (6 + j * 5.87), -10.69, h)
    flush()
  }
  trail(0, 109, -10 + tier * 1.14, 6.51, 0.112)
  return { x: 0, z: 66, yaw: 0, pitch: fort || frost ? -0.193 : -0.14 }
}
export function arena(S) {
  const { b, box, trail, pine, post, beam, disc, rail, tree, hit } = S
  // The open sectors lead outside. Narrower seats at the front of the
  // grandstand and staggered roof ribs keep the ground legible from above.
  const count = 36
  for (let i = 0; i < count; i++) {
    const a = (TAU * i) / count
    if (i % 9 === 0 && i !== 18) continue
    if (Math.abs(i - 18) <= 1) continue
    b.place(0, 0, 0, a, () => {
      box(0, 3.51, 42.71, 7.51, 7.01, 4.41, 0xbfb18e)
      box(0, 6.95, 42.47, 7.67, 0.577, 4.7, wood, WOOD)
      for (let j = 0; j < 10; j++) {
        const r = 45.4 + j * 1.39,
          h = 7.21 + j * 0.92
        box(0, h / 2, r, r * 0.18, h, 1.502, tint(0x958565, 0.891 + j * 0.022), CLIFF, 0.013)
        box(0, h, r, r * 0.18, 0.136, 1.28, j % 2 ? 0xa17246 : wood, WOOD, 0)
      }
      for (let r of [43.46, 58]) post(3.64, 6.31, r, 14.9, 0.406, 0x743c2e)
      box(0, 18.87, 57.86, 10.24, 5.27, 0.41, 0xe1cc99)
      b.place(0, 21.16, 50.51, [0.121, 0, 0], () => {
        box(0, 0, 0, 9.74, 0.578, 24.51, 0x39464d, ROOF)
        box(0, -0.344, -12, 7, 0.693, 0.521, 0x783c28, WOOD)
        for (let t of sides) box(t * 3.47, -0.418, 0, 0.5, 0.677, 24, 0x673c29, WOOD)
      })
      beam([3.64, 16, 43.46], [3.64, 22.17, 39.46], 0.213, wood)
    })
    for (let r of [45.27, 54]) disc(r * sin(a), r * cos(a), 5.39, 16)
    if (i % 2 === 0)
      standards(S, sin(a) * 42.17, cos(a) * 42.17, 1.86, [rust, 0x506048, 0x4a6179][i % 3], 7.16)
    if (i % 3 === 0) pine(63 * sin(a), 63 * cos(a), rand(24, 38))
  }
  S.post(0, 0, 0, 0.066, 40.31, 0xc0ad82, CLIFF, 84)
  for (let r of [6.24, 6.6, 22.14, 36.03]) rail(0, 0.067, 0, r, r, 0.093, 0xebd2a1, CLOTH, 72)
  for (let s of sides) {
    for (let j = 0; j < 3; j++) {
      let x = s * (23.4 + j * 3.14),
        z = 13.45 - j * 13.11
      S.crag(x, z, 3.49, 3.47, rand(1.11, 4.63))
      if (j === 0) tree(x, z, 14, 2.63)
    }
  }
  box(0, 9.71, -52, 28, 19.42, 22, 0xa59575)
  hit(0, -52, 14, 11, 19.42)
  hall(S, 0, -52, 1.72, 2, 19.42)
  S.gate(0, -35, 1.53)
  return { x: 0, z: 31, yaw: 0, pitch: -0.117 }
}
export function train(S) {
  const { b, box, beam, post, hit, trail, pine, tree, lantern } = S
  const green = 0x25615c,
    ivory = 0xe9d9b3,
    glass = 0x253d48
  // Twin lines, concrete sleepers and catenary. The north track is clear.
  for (let z of [0, -9]) {
    box(0, 0.082, z, 344, 0.164, 4.82, 0x665f53, CLIFF, 0)
    for (let s of sides) box(0, 0.288, z + s * 0.881, 345, 0.133, 0.123, shale, METAL, 0.02)
    for (let i = -154; i <= 154; i++) box(i * 1.11, 0.178, z, 0.239, 0.144, 3.12, 0x736855, WOOD, 0)
    for (let i = -9; i <= 9; i++) {
      const x = 18 * i
      post(x, 0.031, z - 2.95, 9, 0.138, ink, METAL)
      beam([x, 8.48, z - 2.95], [x, 8.48, z + 0.95], 0.093, ink, METAL)
      beam([x, 7.26, z - 2.95], [x, 8.48, z - 0.75], 0.096, ink, METAL)
      if (i < 9)
        b.pipe(
          array(11, (j) => V(x + 1.8 * j, 8.41 - 0.367 * sin((j * PI) / 10), z)),
          0.044,
          ink,
          METAL,
          5,
        )
    }
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * 18.31
    b.place(x, 0, 0, 0, () => {
      box(0, 1.14, 0, 17.92, 0.687, 3, ink, METAL)
      box(0, 2.83, 0, 17.74, 3.46, 3.52, ivory, METAL, 0.25)
      box(0, 4.48, 0, 17.68, 0.754, 3.36, green, METAL, 0.218)
      for (let s of sides) {
        const Z = 1.764 * s
        box(0, 1.651, Z, 17.38, 0.861, 0.064, green, METAL)
        box(0, 2.23, Z, 17.41, 0.138, 0.059, 0xb24935, METAL)
        for (let j = -5; j <= 5; j++) {
          const door = Math.abs(j) === 3,
            X = 1.53 * j
          if (door) {
            box(X, 2.71, Z, 1.53, 2.94, 0.127, green, METAL)
            box(X, 2.71, Z + 0.091 * s, 0.054, 2.94, 0.048, ink, METAL, 0)
            for (let q of sides) box(X + q * 0.378, 3.27, Z + 0.079 * s, 0.54, 1.247, 0.05, glass, METAL)
          } else {
            box(X, 3.21, Z, 1.391, 1.441, 0.104, ink, METAL)
            box(X, 3.21, Z + 0.073 * s, 1.26, 1.334, 0.049, glass, METAL)
            box(X, 3.56, Z + 0.102 * s, 1.29, 0.061, 0.041, shale, METAL, 0)
          }
        }
        box(8.86 * s, 3.39, 0, 0.111, 1.358, 3.15, glass, METAL)
        box(8.89 * s, 2.04, 0, 0.14, 1.31, 3.212, green, METAL)
        for (let q of sides) b.ball(8.991 * s, 2.12, q * 1.18, 0.181, 0.243, 0.243, 0xffcf77, LIGHT, 12)
        for (let j = 0; j < 2; j++) box(s * (4.7 + j * 2.2), 5.08, 0, 1.36, 0.512, 2.36, shale, METAL)
        for (let q of sides)
          for (let j = 0; j < 2; j++)
            beam(
              [s * (5.2 + 1.68 * j), 0.724, q * 0.83],
              [s * (5.2 + 1.68 * j), 0.724, q * 1.26],
              0.47,
              ink,
              METAL,
              12,
            )
      }
      for (let s of sides) {
        beam([s * 0.62, 4.81, 0], [s * 1.749, 6.38, 0], 0.084, ink, METAL)
        beam([s * 1.749, 6.38, 0], [s * 0.52, 8.01, 0], 0.084, ink, METAL)
      }
      box(0, 8.03, 0, 1.24, 0.162, 0.237, ink, METAL)
    })
    hit(x, 0, 8.96, 1.798, 4.68)
  }
  box(0, 0.678, 6.21, 100, 1.356, 8.19, 0xa29988)
  hit(0, 6.21, 50, 4.095, 1.356)
  box(0, 1.39, 2.65, 98, 0.091, 0.53, 0xe8a735, CLOTH)
  S.steps(13.71, 0, 4, 7.21, 0.984, 0.339)
  for (let i = -5; i <= 5; i++) {
    const x = i * 8.54
    if (i !== 0) {
      post(x, 1.28, 7.31, 5.37, 0.19, green, METAL)
      S.disc(x, 7.31, 0.24, 6.59)
      for (let s of sides) beam([x, 5.37, 7.31], [x + s * 2, 6.49, 7.31], 0.101, green, METAL)
      box(x, 1.84, 8.81, 5, 0.254, 0.91, wood, WOOD)
      for (let s of sides) box(x + s * 1.65, 1.56, 8.81, 0.22, 0.52, 0.76, ink, METAL)
    }
    box(x, 6.55, 7.29, 8.71, 0.411, 7.4, green, METAL)
    box(x, 6.238, 5.43, 4, 0.146, 0.432, 0xffd686, LIGHT)
  }
  box(0, 6.51, 11.02, 8.24, 0.95, 0.89, green, METAL)
  b.ring(0, 6.82, 11.64, 1.192, 1.192, 0.142, gold, GOLD, 28)
  b.ball(0, 6.82, 11.62, 1.127, 1.127, 0.114, ivory, CLOTH, 24)
  beam([0, 6.82, 11.78], [0.843, 7.24, 11.78], 0.072, ink, METAL)
  beam([0, 6.82, 11.78], [-0.41, 7.29, 11.78], 0.097, ink, METAL)
  for (let i = 0; i < 18; i++) tree(rand(-94, 94), rand(-41, -21), rand(13, 28), 0, i % 5 === 0)
  for (let s of sides) {
    lantern(s * 5, 15)
    for (let i = 0; i < 19; i++) pine(s * rand(49, 120), rand(10, 83), rand(7, 23))
  }
  trail(0, 80, 14, 7.17)
  return { x: 15, z: 31, yaw: 0.41, pitch: -0.037 }
}
