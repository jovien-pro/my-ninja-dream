import { V, array, tint, sin, cos, PI, TAU, STONE, METAL, CLOTH, LEAF, WOOD, GOLD, SOIL, LIGHT, TILE, WATER } from '../../../geo.js'
import { GLAZE, vary, vessel, tub } from '../../../stallWares.js'
import { timber } from '../../../yardScenes.js'

// Everything that stands still in the carillon, drawn around the origin and
// facing +Z. The moving parts (bell, log, handle) have their own pivot at y = 0.
const lacquer = 0xa3341f, ink = 0x2a2030, brass = 0xe6a947, rock = 0x827a6e, cedar = 0x7a4c2c, straw = 0xcfa45c, slate = 0x3f5c66, paper = 0xffefd0
const sides = [-1, 1]

// The four signs, so that a bell is never known by its colour alone.
export const outline = (sign, r) => ({
  rond: () => array(20, (i) => [r * cos((i * TAU) / 20), r * sin((i * TAU) / 20)]),
  carre: () => [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]].map(([x, y]) => [x * r, y * r]),
  triangle: () => [[-0.98, -0.72], [0.98, -0.72], [0, 0.98]].map(([x, y]) => [x * r, y * r]),
  losange: () => [[0, -1.12], [0.72, 0], [0, 1.12], [-0.72, 0]].map(([x, y]) => [x * r, y * r]),
})[sign]()
function plate(b, points, z, h, c, m) {
  const ring = (d) => points.map(([x, y]) => V(x, y, d)), front = ring(z + h), base = ring(z), n = points.length
  for (let i = 0; i < n; i++) b.face(base[i], base[(i + 1) % n], front[(i + 1) % n], front[i], tint(c, 0.74), m)
  for (let i = 1; i < n - 1; i++) b.tri(front[0], front[i], front[i + 1], c, m)
}
// Lacquered disc with its sign in relief, the same on both sides.
export function badge(b, x, y, z, r, sign, color) {
  b.place(x, y, z, 0, () => {
    b.place(0, 0, 0, [PI / 2, 0, 0], () => {
      b.lathe(0, -0.045, 0, [[0, r * 0.94], [0.02, r], [0.07, r], [0.09, r * 0.94]], ink, WOOD, 26)
    })
    b.ring(0, 0, 0, r, r, r * 0.085, brass, GOLD, 30, 6)
    for (const turn of [0, PI]) b.place(0, 0, 0, turn, () => {
      plate(b, outline(sign, r * 0.68), 0.045, 0.02, color, WOOD)
      plate(b, outline(sign, r * 0.5), 0.064, 0.02, paper, WOOD)
    })
  })
}

function tiles(b, w, d, y, h, c) {
  for (const s of sides) {
    const at = (u, t, up = 0) => V(u * w, y + h * Math.max(0, 1 - t) ** 1.25 + up, s * d * t)
    b.skin([1, 0.66, 0.33, 0].map((t) => [at(-s, t), at(s, t)]), tint(c, 0.62), TILE, true, false)
    b.skin([0, 0.33, 0.66, 1].map((t) => [at(-s, t, -0.055), at(s, t, -0.055)]), tint(cedar, 0.7), WOOD, true, false)
    const n = Math.round(w * 7)
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * 2 - 1, tone = tint(c, 0.92 + 0.2 * vary(i, s + 2))
      b.pipe([1.03, 0.7, 0.36, 0.02].map((t) => at(u, t, 0.02)), [0.05, 0.05, 0.048, 0.045], tone, TILE, 7)
      // Round end tile under each row.
      b.place(u * w, y + 0.012, s * d * 1.035, [PI / 2, 0, 0], () => b.lathe(0, -0.012, 0, [[0, 0.056], [0.026, 0.056]], tint(c, 1.2), TILE, 9))
    }
    b.box(0, y - 0.05, s * d * 0.985, 2 * w + 0.06, 0.075, 0.06, tint(c, 0.7), 0.01, WOOD)
  }
  b.pipe([-1.05, -0.9, 0, 0.9, 1.05].map((u) => V(u * w, y + h + 0.06 + 0.05 * Math.max(0, Math.abs(u) - 0.8), 0)), [0.075, 0.09, 0.09, 0.09, 0.075], tint(c, 1.12), TILE, 9)
  for (const s of sides) b.place(s * w * 1.05, y + h + 0.075, 0, [0, 0, PI / 2], () => b.lathe(0, -0.03, 0, [[0, 0.12], [0.06, 0.12]], brass, GOLD, 12))
}
// Crossbeam in one sweep, its ends lifting past the posts.
function lintel(b, half, y, h, d, c, m = WOOD, lift = 0.12) {
  const stops = [-1, -0.93, -0.85, -0.7, 0.7, 0.85, 0.93, 1], rows = stops.map((u) => {
    const up = y + lift * Math.max(0, (Math.abs(u) - 0.7) / 0.3) ** 2, e = h * 0.2
    return [[0, -d + e], [e, -d], [h - e, -d], [h, -d + e], [h, d - e], [h - e, d], [e, d], [0, d - e]].map(([v, z]) => V(u * half + (Math.abs(u) === 1 ? (v - h / 2) * 0.4 * u : 0), up + v, z))
  })
  b.skin(rows, c, m, false)
  for (const [end, turn] of [[rows[0], 1], [rows.at(-1), 0]]) for (let i = 1; i < 7; i++) turn ? b.tri(end[0], end[i + 1], end[i], brass, GOLD) : b.tri(end[0], end[i], end[i + 1], brass, GOLD)
}
const collar = (b, x, y, z, r, h = 0.07) => b.lathe(x, y, z, [[0, r], [h * 0.2, r + 0.012], [h * 0.8, r + 0.012], [h, r]], brass, GOLD, 16)

export const hang = 2.5
export const strikerAt = { y: 2.42, z: 1.24 }
// One bell-cote. lift: extra metres of scaffold under it.
export function belfry(b, bell, lift = 0) {
  if (lift) scaffold(b, lift)
  b.place(0, lift, 0, 0, () => {
    if (!lift) {
      b.box(0, 0.08, 0, 3.05, 0.18, 1.95, tint(rock, 0.82), 0.045, STONE)
      b.box(0, 0.24, 0, 2.72, 0.16, 1.6, rock, 0.04, STONE)
    } else b.box(0, 0.16, 0, 3, 0.16, 2.1, tint(cedar, 1.1), 0.03, WOOD)
    for (const s of sides) {
      const x = 1.14 * s
      b.lathe(x, 0.3, 0, [[0, 0.2], [0.05, 0.21], [0.14, 0.17], [0.19, 0.15]], tint(rock, 1.12), STONE, 14)
      b.lathe(x, 0.46, 0, [[0, 0.115], [0.3, 0.125], [1.2, 0.118], [2.34, 0.1]], (i, j) => tint(lacquer, j ? 1 : 0.86), WOOD, 14)
      for (const y of [0.52, 1.02, 2.36]) collar(b, x, y, 0, y > 2 ? 0.108 : 0.124)
      b.box(x, 0.37, 0, 0.17, 0.13, 1.5, tint(ink, 1.3), 0.02, WOOD)
      for (const e of sides) b.pipe([V(x, 1.42, 0.05 * e), V(x, 0.9, 0.34 * e), V(x, 0.42, 0.66 * e)], [0.045, 0.05, 0.058], tint(lacquer, 0.84), WOOD, 8)
    }
    b.box(0, 0.78, 0, 2.66, 0.13, 0.1, ink, 0.015, WOOD)
    for (const s of sides) b.box(1.31 * s, 0.78, 0, 0.09, 0.2, 0.16, brass, 0.02, GOLD)
    b.box(0, 2.46, 0, 2.62, 0.15, 0.15, tint(lacquer, 0.9), 0.02, WOOD)
    lintel(b, 1.72, 2.68, 0.17, 0.13, ink)
    lintel(b, 1.8, 2.84, 0.06, 0.17, lacquer)
    // Bracket that carries the striking log, with the pulley of its rope.
    for (const s of sides) timber(b, V(0.3 * s, 2.56, -0.15), V(0.3 * s, 2.5, 1.72), 0.075, 0.1, ink)
    b.box(0, 2.5, 1.7, 0.86, 0.11, 0.1, tint(lacquer, 0.9), 0.02, WOOD)
    b.place(0, 2.62, 1.7, [0, 0, PI / 2], () => b.lathe(0, -0.035, 0, [[0, 0.11], [0.012, 0.12], [0.03, 0.075], [0.04, 0.075], [0.058, 0.12], [0.07, 0.11]], brass, GOLD, 16))
    tiles(b, 1.86, 0.98, 2.98, 0.56, slate)
    b.box(0, 3.66, 0, 0.12, 0.3, 0.08, ink, 0.015, WOOD)
    badge(b, 0, 4.12, 0, 0.44, bell.sign, bell.color)
    // Paper streamers, folded by hand, on the tie beam.
    for (const x of [-0.92, 0.92]) for (let k = 0; k < 3; k++) b.box(x + (k % 2 ? 0.035 : -0.02), 2.36 - k * 0.095, 0.09, 0.085, 0.1, 0.008, paper, 0, CLOTH)
  })
}
function scaffold(b, h) {
  const at = (sx, sz, y) => V(sx * (1.75 - 0.45 * (y / h)), y, sz * (1.35 - 0.35 * (y / h)))
  for (const x of sides) for (const z of sides) {
    b.box(x * 1.75, 0.07, z * 1.35, 0.42, 0.16, 0.42, rock, 0.03, STONE)
    b.pipe([at(x, z, 0.1), at(x, z, h / 2), at(x, z, h + 0.08)], [0.11, 0.1, 0.09], cedar, WOOD, 8)
  }
  const floors = Math.max(1, Math.round(h / 2))
  for (let k = 0; k <= floors; k++) {
    const y = 0.35 + ((h - 0.4) * k) / floors
    for (const s of sides) {
      timber(b, at(-1, s, y), at(1, s, y), 0.09, 0.11, tint(cedar, 0.84))
      timber(b, at(s, -1, y), at(s, 1, y), 0.09, 0.11, tint(cedar, 0.84))
      if (k < floors) {
        const up = 0.35 + ((h - 0.4) * (k + 1)) / floors
        timber(b, at(-s, s, y), at(s, s, up), 0.055, 0.075, tint(cedar, 1.15))
        timber(b, at(s, s, y), at(s, -s, up), 0.055, 0.075, tint(cedar, 1.15))
        // Rope lashing on every joint.
        for (const x of sides) b.place(at(x, s, y).x, y, at(x, s, y).z, [0.5, 0, 0.5 * x], () => b.lathe(0, -0.09, 0, [[0, 0.13], [0.05, 0.145], [0.12, 0.145], [0.17, 0.13]], straw, CLOTH, 10))
      }
    }
  }
  // Ladder on the side of the stone.
  for (const s of sides) b.pipe([V(0.24 * s, 0, 1.75), V(0.24 * s, h + 0.7, 1.14)], 0.035, tint(cedar, 1.2), WOOD, 6)
  for (let y = 0.3; y < h + 0.5; y += 0.34) b.pipe([V(-0.25, y, 1.75 - (0.61 * y) / (h + 0.7)), V(0.25, y, 1.75 - (0.61 * y) / (h + 0.7))], 0.024, straw, WOOD, 5)
}

// Cast in one piece around its pivot: crown, shoulder, ribs, flared mouth. r is the size of the mouth.
export function bellBody(b, { size, color, sign }) {
  const r = 0.5 * size, h = 1.16 * size, top = -0.24 - 0.16 * size, y = (v) => top - h * (1 - v)
  b.pipe([V(0, 0, 0), V(0, top + 0.16, 0)], 0.035, 0x4a4f57, METAL, 7)
  for (const s of sides) b.pipe(array(9, (i) => V(s * 0.1 * sin((i * PI) / 8), top + 0.02 + 0.22 * size * (i / 8), 0.02 * cos((i * PI) / 4))), 0.032 * size, brass, GOLD, 7)
  const wall = [
    [0.1, 0.84], [0, 0.93], [-0.004, 1.03], [0.03, 1.07], [0.075, 1.02], [0.08, 0.99], [0.15, 0.94], [0.155, 0.965], [0.2, 0.955], [0.205, 0.925],
    [0.46, 0.865], [0.465, 0.89], [0.51, 0.88], [0.515, 0.855], [0.72, 0.8], [0.725, 0.825], [0.765, 0.81], [0.77, 0.78], [0.87, 0.69], [0.94, 0.5], [0.985, 0.26], [1, 0.05],
  ]
  const gilt = (j) => (j > 1 && j < 5) || (j > 6 && j < 9) || (j > 10 && j < 13) || (j > 14 && j < 17)
  b.lathe(0, 0, 0, wall.map(([v, k]) => [y(v), k * r]), (i, j) => (j < 2 ? 0x3a2a1c : gilt(j) ? brass : j > 13 ? tint(color, 0.86) : tint(0x8d6f3c, 0.86 + 0.02 * j)), METAL, 34)
  // Four panels of studs around the shoulder, as on the old bells.
  for (let q = 0; q < 4; q++) for (let i = -1; i <= 1; i++) for (let j = 0; j < 2; j++) {
    const a = (q * PI) / 2 + PI / 4 + i * 0.3, k = 0.83 - 0.034 * j
    b.ball(r * k * sin(a), y(0.575 + 0.085 * j), r * k * cos(a), 0.034 * size, 0.034 * size, 0.034 * size, brass, GOLD, 7)
  }
  // Its sign, in relief, front and back, and the worn disc where the log lands.
  for (const turn of [0, PI]) {
    b.place(0, y(0.335), 0, turn, () => b.place(0, 0, r * 0.905, [-0.12, 0, 0], () => plate(b, outline(sign, r * 0.3), -0.02, 0.05, tint(color, 1.25), WOOD)))
  }
  b.place(0, y(0.11), r * 0.98, [PI / 2 - 0.1, 0, 0], () => b.lathe(0, -0.02, 0, [[0, 0.17 * size], [0.045, 0.15 * size]], 0xf3c56b, GOLD, 16))
}
// The striking log on its two ropes. Pivot at the bracket.
export function striker(b, { size }) {
  const l = strikerAt.y - (hang - 0.24 - 0.16 * size - 1.16 * size * 0.89) - 0.0, near = 0.5 * size * 0.98 + 0.1 - strikerAt.z
  for (const z of [-0.12, 0.36]) b.pipe([V(0, 0.06, z), V(0, -l + 0.06, z)], 0.018, straw, CLOTH, 5)
  b.place(0, -l, near, [PI / 2, 0, 0], () => {
    b.lathe(0, 0, 0, [[0, 0.075], [0.03, 0.098], [0.98, 0.092], [1.02, 0.07]], (i, j) => (j === 0 || j === 3 ? 0xe0bd83 : tint(cedar, 1.15 + 0.14 * vary(i))), WOOD, 12)
    for (const y of [0.05, 0.62, 0.88]) b.lathe(0, y, 0, [[0, 0.098], [0.015, 0.108], [0.075, 0.108], [0.09, 0.098]], y < 0.1 ? brass : straw, y < 0.1 ? GOLD : CLOTH, 12)
  })
}

// ---------------------------------------------------------------- at the stone

export function stone(b, raft) {
  const y0 = raft ? 0.22 : 0
  if (raft) {
    for (let i = -4; i <= 4; i++) b.pipe([V(i * 0.36, 0.08, -1.62 + 0.12 * vary(i + 9)), V(i * 0.36, 0.08, 1.62 - 0.14 * vary(i + 3))], 0.19, tint(cedar, 0.9 + 0.3 * vary(i + 5)), WOOD, 9)
    for (const z of [-1.1, 1.1]) b.box(0, 0.27, z, 3.4, 0.09, 0.2, tint(cedar, 0.7), 0.02, WOOD)
  }
  b.place(0, y0, 0, 0, () => {
    // A worn boulder: moss at its foot, dark runs where the water spills over, and a
    // lip that a hundred years of elbows have made pale and round.
    const rows = [[-0.1, 0.98], [0.03, 1.05], [0.13, 1.06], [0.24, 1.04], [0.34, 1], [0.43, 0.945], [0.51, 0.87], [0.565, 0.785], [0.6, 0.71], [0.618, 0.63], [0.624, 0.55], [0.618, 0.485], [0.6, 0.44], [0.55, 0.41], [0.5, 0.05]]
    const spill = (i) => vary(i, 11) > 0.8
    b.lathe(0, 0, 0, rows, (i, j) => {
      if (j > 11) return 0x5c6a6c
      if (j > 7) return tint(0xb5a88f, 0.96 + 0.07 * vary(i >> 1, j))
      if (spill(i) && j > 1) return tint(0x66706a, 0.86 + 0.1 * vary(i, j))
      if (j < 3 ? vary(i >> 1, 5) > 0.42 : j < 5 && vary(i >> 1, 5) > 0.78) return tint(0x6f7f4a, 0.82 + 0.3 * vary(i, j))
      return tint(j > 5 ? 0x988f80 : rock, 0.82 + 0.24 * vary(i, j))
    }, STONE, 44, (p, a, j) => {
      // The foot is a rough rock, the lip almost a circle. One old chip on the side.
      const rough = Math.max(0, 1 - j / 8), k = 1 + 0.045 * sin(a * 2 + 0.6) + rough * (0.045 * sin(a * 2 + 0.6) + 0.05 * sin(a * 5 + j) + 0.022 * sin(a * 11 - j * 2)) - (j > 5 && j < 10 ? 0.05 * Math.max(0, cos(a - 2.2)) ** 24 : 0)
      p.x *= k * 1.08
      p.z *= k * 0.94
    })
    for (let i = 0; i < 9; i++) {
      const a = 0.5 + i * 0.7 + 0.3 * vary(i, 8), y = 0.1 + 0.13 * vary(i, 9)
      b.ball(1.1 * sin(a), y, 0.97 * cos(a), 0.12, 0.035, 0.1, tint(0x74863f, 0.84 + 0.3 * vary(i, 2)), LEAF, 7)
    }
    b.lathe(0, 0.555, 0, [[0, 0.42], [0.012, 0.41], [0.014, 0.02]], (i, j) => (j ? 0x2f6f7a : 0x4c5a56), WATER, 26)
    // The ear, carved on the player's side.
    b.place(-0.1, 0.27, -0.99, [0.17, PI + 0.06, 0], () => b.pipe(array(30, (i) => V((0.05 + 0.0068 * i) * cos(i * 0.42 + 0.7), (0.05 + 0.0068 * i) * sin(i * 0.42 + 0.7) * 1.18, 0.02)), array(30, (i) => 0.012 + 0.0009 * i), 0xd8d0c0, STONE, 6))
    if (raft) return
    for (let i = 0; i < 15; i++) {
      const a = (i * TAU) / 15 + 0.2 * vary(i), d = 1.32 + 0.14 * vary(i, 3), s = 0.12 + 0.09 * vary(i, 7)
      b.ball(d * sin(a), s * 0.28, d * cos(a), s * 1.2, s * 0.62, s, tint(rock, 0.86 + 0.3 * vary(i, 2)), STONE, 8)
    }
    for (let i = 0; i < 7; i++) {
      const a = i * 0.93 + 0.4, x = 1.16 * sin(a), z = 1.05 * cos(a)
      for (let k = 0; k < 5; k++) {
        const t = k * 1.3 + i, w = 0.022
        b.tri(V(x - w * cos(t), 0, z + w * sin(t)), V(x + w * cos(t), 0, z - w * sin(t)), V(x + 0.09 * sin(t), 0.17 + 0.1 * vary(k, i), z + 0.09 * cos(t)), tint(0x6f9a3c, 0.8 + 0.4 * vary(k, i)), LEAF)
      }
    }
  })
}
// Turned cup, then the egg under its knitted cap. The two are apart so that the cap can jump.
export function eggCup(b) {
  b.lathe(0, 0, 0, [[0, 0.12], [0.02, 0.125], [0.045, 0.06], [0.09, 0.045], [0.13, 0.075], [0.18, 0.125], [0.235, 0.135], [0.235, 0.115], [0.17, 0.09]], (i, j) => (j === 1 || j === 6 ? brass : 0xb0552e), WOOD, 18)
}
export function egg(b) {
  b.lathe(0, 0.13, 0, array(11, (i) => {
    const t = i / 10, a = (t - 0.5) * PI
    return [0.17 + 0.17 * sin(a), Math.max(0.002, 0.128 * cos(a) * (1 - 0.16 * sin(a)))]
  }), (i, j) => tint(0xf7dcbc, 0.96 + 0.05 * vary(i * 7, j)), GLAZE, 18)
}
export function cosy(b) {
  b.skin(array(10, (j) => array(24, (i) => {
    const t = j / 9, a = (i * TAU) / 24, r = (0.152 * Math.cos(t * 1.42) ** 0.7 + 0.004) * (i % 2 ? 1 : 0.94)
    return V(r * sin(a), 0.2 + 0.31 * t ** 0.9, r * cos(a))
  })), (i, j) => (j < 2 ? 0xfff0d2 : [0xc8372c, 0xc8372c, 0xf0b04a][j % 3]), CLOTH)
  b.ball(0, 0.55, 0, 0.066, 0.062, 0.066, 0xfff0d2, CLOTH, 9, (p, a, j, i) => {
    const k = 1 + 0.16 * ((i + j) % 2)
    p.x *= k
    p.z *= k
  })
}
// The frame that brings the four ropes together, like in a bell-ringer's loft.
export const ropeX = [-0.9, -0.3, 0.3, 0.9]
export function loom(b) {
  for (const s of sides) {
    const x = 1.36 * s
    b.box(x, 0.08, 0, 0.42, 0.16, 0.7, tint(rock, 0.9), 0.04, STONE)
    b.lathe(x, 0.14, 0, [[0, 0.1], [0.2, 0.105], [1.4, 0.098], [2.6, 0.084]], (i, j) => tint(0x2f5d62, j ? 1 : 0.8), WOOD, 12)
    for (const y of [0.24, 1.24, 2.46]) collar(b, x, y, 0, 0.1)
    for (const e of sides) b.pipe([V(x, 0.78, 0.04 * e), V(x, 0.16, 0.3 * e)], [0.036, 0.046], 0x244a4f, WOOD, 7)
    b.lathe(x, 3.02, 0, [[0, 0.1], [0.05, 0.13], [0.1, 0.1], [0.2, 0.05], [0.28, 0.005]], brass, GOLD, 12)
  }
  b.box(0, 2.62, 0, 2.66, 0.11, 0.12, ink, 0.02, WOOD)
  lintel(b, 1.78, 2.76, 0.16, 0.12, 0x2f5d62, WOOD, 0.1)
  lintel(b, 1.84, 2.91, 0.05, 0.155, lacquer, WOOD, 0.1)
  for (const x of ropeX) {
    for (const s of sides) b.box(x + 0.055 * s, 2.52, 0, 0.02, 0.2, 0.09, ink, 0, WOOD)
    b.place(x, 2.5, 0, [0, 0, PI / 2], () => b.lathe(0, -0.03, 0, [[0, 0.085], [0.01, 0.095], [0.025, 0.06], [0.035, 0.06], [0.05, 0.095], [0.06, 0.085]], brass, GOLD, 14))
  }
}
// A rope end with its woollen grip and its wooden tag. Pivot at the pulley.
export function handle(b, { sign, color }) {
  b.pipe([V(0, 0, -0.06), V(0, -0.5, -0.06), V(0, -1.62, -0.06)], 0.017, straw, CLOTH, 6)
  b.lathe(0, -1.32, -0.06, array(13, (j) => [j * 0.045, j === 0 || j === 12 ? 0.02 : 0.05 + 0.006 * (j % 2)]), (i, j) => ((j >> 1) % 2 ? color : paper), CLOTH, 12)
  b.ball(0, -1.4, -0.06, 0.04, 0.045, 0.04, straw, CLOTH, 8)
  for (let i = 0; i < 6; i++) b.pipe([V(0, -1.44, -0.06), V(0.028 * cos(i * 1.05), -1.62, -0.06 + 0.028 * sin(i * 1.05))], 0.007, straw, CLOTH, 4)
  badge(b, 0, -0.44, -0.09, 0.15, sign, color)
}
export function stove(b) {
  vessel(b, 0, 0, 0, 0.3, 0.42, 'moon', 0x8b4a2c, 0x6d3a28, 14, 0x1c1210)
  for (let i = 0; i < 3; i++) b.box(0.2 * sin(i * 2.09), 0.43, 0.2 * cos(i * 2.09), 0.07, 0.07, 0.07, 0x4a4f57, 0.01, METAL)
  b.lathe(0, 0.46, 0, [[0, 0.17], [0.03, 0.24], [0.16, 0.265], [0.2, 0.25], [0.205, 0.275], [0.225, 0.275], [0.225, 0.24], [0.17, 0.235]], (i, j) => (j > 6 ? 0x6fa9b0 : tint(0xb9653a, 0.9 + 0.05 * j)), METAL, 20)
  for (const s of sides) b.pipe(array(7, (i) => V(s * (0.27 + 0.05 * sin((i * PI) / 6)), 0.6 + 0.05 * cos((i * PI) / 6), 0.05 * cos((i * PI) / 6))), 0.012, 0x4a4f57, METAL, 5)
  tub(b, 0.52, 0, 0.2, 0.16, 0.2, cedar, 0x4b8291, 10)
  b.place(-0.42, 0, 0.18, 0.4, () => {
    for (const [x, y, z] of [[-0.09, 0.045, 0], [0.09, 0.045, 0.02], [0, 0.045, 0.14], [0, 0.125, 0.05]]) b.pipe([V(x, y, z - 0.18), V(x + 0.01, y, z + 0.18)], 0.045, tint(cedar, 1.1), WOOD, 7)
  })
}

// Apart from the stove: somebody may put them out.
export const embers = (b) => b.lathe(0, 0.3, 0, [[0, 0.2], [0.04, 0.02]], 0xff7a2e, LIGHT, 10)

// Two horn spoons, side by side. There is only one egg.
export function spoons(b) {
  for (const s of sides) b.place(0.035 * s, 0, 0, 0.08 * s, () => {
    b.pipe([V(0, 0.012, -0.12), V(0, 0.018, 0), V(0, 0.012, 0.07)], [0.009, 0.007, 0.008], s < 0 ? 0xd9b98a : 0xb98c58, WOOD, 6)
    b.ball(0, 0.012, 0.1, 0.028, 0.009, 0.04, s < 0 ? 0xe3c797 : 0xc79a64, GLAZE, 9)
  })
}
// Strips of toast on a stool, cut on Tuesday.
export function snack(b) {
  for (let i = 0; i < 3; i++) b.pipe([V(0.13 * sin(i * 2.09), 0.42, 0.13 * cos(i * 2.09)), V(0.21 * sin(i * 2.09), 0, 0.21 * cos(i * 2.09))], 0.02, tint(cedar, 0.9), WOOD, 6)
  b.lathe(0, 0.41, 0, [[0, 0.22], [0.035, 0.225], [0.045, 0.2], [0.046, 0.01]], tint(cedar, 1.25), WOOD, 16)
  b.lathe(0, 0.458, 0, [[0, 0.09], [0.008, 0.1], [0.028, 0.17], [0.034, 0.168], [0.014, 0.09], [0.012, 0.01]], (i, j) => (j === 2 ? 0x3d5a8c : 0xf4ead6), GLAZE, 20)
  for (let i = 0; i < 5; i++) b.place((i - 2) * 0.036, 0.492 + (i % 2) * 0.004, 0, (i - 2) * 0.05, () => {
    b.box(0, 0, 0, 0.03, 0.026, 0.19, tint(0xe2b877, 0.94 + 0.1 * vary(i, 3)), 0.005, CLOTH)
    b.box(0, 0.002, 0.092, 0.032, 0.028, 0.014, 0x9a6230, 0.004, CLOTH)
  })
}
// The house of a carillon that travels. The door and the lit window look at +Z.
export const lodge = { w: 1.9, d: 1.3, h: 2.7 }
export function roulotte(b, color, trim) {
  for (const x of sides) for (const z of sides) {
    const cx = 1.08 * x, cz = 0.98 * z
    b.ring(cx, 0.44, cz, 0.4, 0.4, 0.05, tint(cedar, 0.9), WOOD, 24, 6)
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 4 + 0.2
      b.pipe([V(cx - 0.38 * cos(a), 0.44 - 0.38 * sin(a), cz), V(cx + 0.38 * cos(a), 0.44 + 0.38 * sin(a), cz)], 0.022, trim, WOOD, 6)
    }
    b.ball(cx, 0.44, cz + 0.03 * z, 0.075, 0.075, 0.05, brass, GOLD, 9)
  }
  for (const x of sides) b.pipe([V(1.08 * x, 0.44, -1), V(1.08 * x, 0.44, 1)], 0.035, ink, WOOD, 7)
  b.box(0, 0.7, 0, 3.4, 0.13, 1.5, tint(cedar, 0.75), 0.02, WOOD)
  b.box(0, 1.46, 0, 3.16, 1.42, 1.62, color, 0.03, WOOD)
  for (const z of sides) {
    for (let i = 0; i < 8; i++) b.box(-1.4 + i * 0.4, 1.46, 0.815 * z, 0.028, 1.36, 0.02, tint(color, 0.78), 0, WOOD)
    for (const y of [0.82, 2.12]) b.box(0, y, 0.83 * z, 3.22, 0.09, 0.05, trim, 0.01, WOOD)
  }
  // The roof is one arch of tarred cloth, open eaves on both sides.
  const arch = (r, up) => array(13, (i) => {
    const a = (i * PI) / 12
    return [1.86, 2.12 + up + 0.52 * r * sin(a), 1.02 * r * cos(a)]
  }), over = arch(1, 0.05).map(([x, y, z]) => [V(-x, y, z), V(x, y, z)]), under = arch(1, 0).map(([x, y, z]) => [V(-x, y, z), V(x, y, z)]).reverse()
  b.skin(over, (i, j) => tint(0x4b4a58, 0.92 + 0.12 * vary(i, j)), CLOTH, true, false)
  b.skin(under, tint(cedar, 0.7), WOOD, true, false)
  for (const x of sides) {
    const rim = arch(0.84, 0).map(([, y, z]) => V(1.57 * x, y, z)), heart = V(1.57 * x, 2.1, 0)
    for (let i = 0; i < 12; i++) {
      b.tri(heart, rim[i], rim[i + 1], tint(color, 1.1), WOOD)
      b.tri(heart, rim[i + 1], rim[i], tint(color, 1.1), WOOD)
    }
    b.pipe(arch(1.01, 0.03).map(([, y, z]) => V(1.86 * x, y, z)), 0.035, trim, WOOD, 6)
  }
  // A window with somebody behind it, and a door with two steps.
  b.box(-0.62, 1.55, 0.82, 0.72, 0.58, 0.03, 0xffdf9a, 0, LIGHT)
  for (const y of [1.24, 1.86]) b.box(-0.62, y, 0.845, 0.84, 0.06, 0.06, trim, 0.01, WOOD)
  for (const x of [-1.01, -0.62, -0.23]) b.box(x, 1.55, 0.845, x === -0.62 ? 0.03 : 0.06, 0.6, 0.05, trim, 0.008, WOOD)
  for (const s of sides) b.box(-0.62 + 0.55 * s, 1.55, 0.85, 0.2, 0.6, 0.035, tint(trim, 0.86), 0.008, WOOD)
  b.box(0.82, 1.38, 0.82, 0.68, 1.22, 0.05, tint(trim, 0.92), 0.01, WOOD)
  b.box(0.82, 1.62, 0.85, 0.34, 0.34, 0.02, 0xffdf9a, 0, LIGHT)
  b.ball(1.06, 1.3, 0.87, 0.032, 0.032, 0.032, brass, GOLD, 8)
  b.box(0.82, 0.5, 1.02, 0.72, 0.07, 0.3, tint(cedar, 1.15), 0.015, WOOD)
  b.box(0.82, 0.24, 1.28, 0.72, 0.07, 0.3, tint(cedar, 1.05), 0.015, WOOD)
  b.lathe(-1.1, 2.5, -0.35, [[-0.1, 0.075], [0.5, 0.07], [0.5, 0.12], [0.57, 0.12], [0.6, 0.02]], 0x4a4f57, METAL, 10)
}

// ---------------------------------------------------------------- the last phase

// A garden wall that talks back. Children painted its face.
export function echoWall(b) {
  b.box(0, 0.16, 0, 4.1, 0.34, 0.56, tint(rock, 0.86), 0.05, STONE)
  for (let i = 0; i < 9; i++) b.box(-1.8 + i * 0.45, 0.42, 0, 0.42, 0.24, 0.48, tint(rock, 0.92 + 0.24 * vary(i, 3)), 0.03, STONE)
  b.box(0, 1.34, 0, 3.9, 1.62, 0.36, 0xeed9b4, 0.02, STONE)
  for (const s of sides) b.box(1.9 * s, 1.24, 0, 0.18, 1.9, 0.44, cedar, 0.02, WOOD)
  b.box(0, 2.18, 0, 4.06, 0.12, 0.46, cedar, 0.02, WOOD)
  tiles(b, 2.1, 0.44, 2.27, 0.26, slate)
  for (const turn of [0, PI]) b.place(0, 1.36, 0, turn, () => {
    for (const s of sides) {
      b.place(0.62 * s, 0.3, 0.182, [PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[0, 0.17], [0.012, 0.165]], 0x263052, STONE, 16))
      b.place(0.66 * s, 0.35, 0.196, [PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[0, 0.055], [0.006, 0.05]], 0xfff6df, STONE, 10))
      b.pipe(array(7, (i) => V(s * (0.42 + 0.075 * i), 0.55 + 0.075 * sin((i * PI) / 6), 0.187)), 0.021, 0x263052, STONE, 5)
      b.place(1.1 * s, -0.02, 0.182, [PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[0, 0.17], [0.01, 0.16]], 0xe08a6a, STONE, 14))
    }
    b.place(0, -0.26, 0.182, [PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[0, 0.36], [0.014, 0.35]], 0x8c2a22, STONE, 22))
    b.place(0, -0.38, 0.198, [PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[0, 0.2], [0.01, 0.19]], 0xe06a55, STONE, 16))
  })
}
// A mattress hung to air, right in front of a bell.
export function futon(b) {
  for (const s of sides) {
    b.pipe([V(1.5 * s, 0, 0.5), V(1.38 * s, 2.34, 0)], 0.05, 0x9aa25a, WOOD, 7)
    b.pipe([V(1.5 * s, 0, -0.5), V(1.38 * s, 2.34, 0)], 0.05, 0x9aa25a, WOOD, 7)
    b.place(1.4 * s, 2.24, 0, [0.4, 0, 0], () => b.lathe(0, -0.08, 0, [[0, 0.09], [0.04, 0.105], [0.12, 0.105], [0.16, 0.09]], straw, CLOTH, 9))
  }
  b.pipe([V(-1.72, 2.32, 0), V(0, 2.28, 0), V(1.72, 2.32, 0)], 0.05, 0xb3b968, WOOD, 8)
  const quilt = (z, c, stripe, low, w) => {
    const rows = [...array(7, (j) => [z, 2.36 - ((2.36 - low) * (6 - j)) / 6]), [0, 2.42 + z * 0.3], ...array(7, (j) => [-z, 2.36 - ((2.36 - low - 0.1) * j) / 6])]
    b.skin(rows.map(([d, y], j) => array(13, (i) => V((i / 12 - 0.5) * w, y, d + (j < 7 ? 1 : -1) * (0.05 * Math.abs(sin((i * PI) / 2)) + 0.03 * sin(i * 1.7 + j)) * (j === 7 ? 0 : 1)))), (i) => ([2, 3, 6, 9, 10].includes(i) ? stripe : c), CLOTH, true, false)
  }
  quilt(0.14, 0x4a67a8, 0xf4e6c8, 0.62, 2.34)
  quilt(0.21, 0xf4e6c8, 0xd8603f, 1.42, 1.5)
}
export function slipper(b, color) {
  const foot = (y, k) => array(18, (i) => {
    const a = (i * TAU) / 18, c = cos(a)
    return V(0.082 * k * sin(a) * (c > 0 ? 1 : 0.84), y, 0.19 * k * c)
  })
  b.skin([foot(0, 0.94), foot(0.012, 1), foot(0.034, 1), foot(0.045, 0.95)], (i, j) => (j < 2 ? 0x6b4a30 : 0xe3c68d), CLOTH)
  const top = foot(0.045, 0.95)
  for (let i = 1; i < 17; i++) b.tri(top[0], top[i], top[i + 1], 0xe9d09b, CLOTH)
  b.skin(array(5, (j) => array(9, (i) => {
    const a = (i / 8) * PI, k = 1 - 0.1 * j
    return V(0.09 * k * cos(a), 0.028 + 0.085 * (1 - 0.13 * j) * sin(a), 0.02 + j * 0.036)
  })), (i, j) => (j === 0 || i === 4 ? tint(color, 1.35) : color), CLOTH, true, false)
}
export function rubble(b) {
  b.ball(0, 0.62, 0, 0.86, 0.72, 0.78, tint(rock, 0.86), STONE, 12, (p, a, j) => {
    const k = 1 + 0.14 * sin(a * 3 + j * 2.1) + 0.08 * sin(a * 7 - j)
    p.x *= k
    p.z *= k
    p.y *= 1 + 0.08 * sin(a * 2)
  })
  for (let i = 0; i < 9; i++) {
    const a = i * 0.74, d = 0.95 + 0.6 * vary(i, 4), s = 0.1 + 0.15 * vary(i, 6)
    b.ball(d * sin(a), s * 0.5, d * cos(a), s * 1.1, s * 0.75, s, tint(rock, 0.8 + 0.3 * vary(i)), STONE, 7)
  }
  b.lathe(0, 0, 0, [[0, 1.5], [0.05, 1.1], [0.09, 0.2]], tint(rock, 0.72), SOIL, 14)
}
// Pennant on its pole, flying along +Z.
export function pennant(b, color) {
  const rows = array(9, (i) => [-1, 0, 1].map((v) => V(0.09 * sin(i * 1.15), v * (0.2 - 0.017 * i), 0.05 + i * 0.17)))
  b.skin(rows, (i, j) => (j % 4 === 3 ? paper : color), CLOTH, true, false)
  b.skin(rows.map((r) => [...r].reverse()), (i, j) => (j % 4 === 3 ? paper : tint(color, 0.8)), CLOTH, true, false)
  collar(b, 0, -0.22, 0, 0.03, 0.05)
  collar(b, 0, 0.18, 0, 0.03, 0.05)
}
