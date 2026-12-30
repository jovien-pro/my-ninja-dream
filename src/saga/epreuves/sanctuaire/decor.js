import * as T from 'three'
import { V, array, tint, sin, cos, PI, TAU, STONE, METAL, CLOTH, WOOD, GOLD, LIGHT, ROOF } from '../../../geo.js'
import { SKIN, GLAZE, vary } from '../../../stallWares.js'

// The stones, bronzes and papers of the sanctuary. Everything is drawn around
// the origin and stands on y = 0.
export const rock = 0x8d958c, pale = 0xb4b3a2, deep = 0x59645f, bronze = 0xb98746, moss = 0x5f8a3a, ink = 0x14202b, water = 0x2c8f9e
const grey = (c, i, k = 0) => tint(c, 0.86 + 0.26 * vary(i, k))

// A flat shape cut in a slab: outline in the plane of the wall, softened edge.
export function carved(b, outline, z0, z1, bevel, c, m = STONE) {
  const n = outline.length, at = (i) => outline[(i + n) % n]
  const inner = outline.map(([x, y], i) => {
    const [ax, ay] = at(i - 1), [bx, by] = at(i + 1), l1 = Math.hypot(x - ax, y - ay) || 1, l2 = Math.hypot(bx - x, by - y) || 1
    const nx = -((y - ay) / l1 + (by - y) / l2), ny = (x - ax) / l1 + (bx - x) / l2, l = Math.hypot(nx, ny) || 1
    return [x + (nx / l) * bevel, y + (ny / l) * bevel]
  })
  const ring = (list, z) => list.map(([x, y]) => V(x, y, z))
  b.skin([ring(outline, z0), ring(outline, z1 - bevel), ring(inner, z1)], c, m, false)
  for (const [list, z] of [[inner, z1], [outline, z0]])
    for (const t of T.ShapeUtils.triangulateShape(list.map(([x, y]) => new T.Vector2(x, y)), [])) b.tri(...t.map((i) => V(list[i][0], list[i][1], z)), c, m)
}
export const arc = (x, y, r, a0, a1, n) => array(n + 1, (i) => [x + r * cos(a0 + ((a1 - a0) * i) / n), y + r * sin(a0 + ((a1 - a0) * i) / n)])
export const tuft = (b, x, y, z, r, k = 0, squash = 0.62) => {
  for (let i = 0; i < 4; i++)
    b.ball(x + r * 0.7 * (vary(i, k) - 0.5) * 2, y + 0.2 * r * vary(i, k + 3), z + r * 0.5 * (vary(i, k + 6) - 0.5), r * (0.5 + 0.35 * vary(i, k + 9)), r * squash * (0.5 + 0.3 * vary(i, k + 2)), r * 0.55, tint(moss, 0.72 + 0.6 * vary(i, k + 5)), CLOTH, 8)
}
// A turned bronze, stone or wood, from [height, radius] rows.
const turn = (b, x, y, z, rows, c, m = STONE, n = 14, smooth = true) => b.lathe(x, y, z, rows, c, m, n, null, smooth)

// All that shows at first: a slab in the street with a bronze ring on it.
export function knockStone(b) {
  turn(b, 0, 0, 0, [[-0.1, 0.62], [0.05, 0.62], [0.08, 0.57]], (i) => grey(pale, i >> 1), STONE, 18, false)
  b.place(0, 0.082, 0, [PI / 2, 0, 0], () => { for (const r of [0.44, 0.49]) b.ring(0, 0, 0, r, r, 0.008, deep, STONE, 36, 4) })
  b.place(0, 0.1, 0.04, [PI / 2 - 0.16, 0, 0], () => b.ring(0, 0, 0, 0.27, 0.27, 0.036, bronze, METAL, 30, 8))
  b.ball(0, 0.1, -0.22, 0.085, 0.07, 0.085, 0xe8c27a, GOLD, 12)
  for (const [x, z, i] of [[-0.55, 0.2, 1], [0.5, -0.3, 5]]) tuft(b, x, 0.04, z, 0.13, i)
}

// THE FLOOR. Rings of flagstones with a bronze thread, flush with the street.
const courses = [[0.05, 0.94, 6], [0.97, 1.9, 9], [1.93, 2.86, 14], [2.98, 3.94, 19], [3.97, 4.98, 24]]
export function flags(b, ring) {
  const [r0, r1, n] = courses[ring], gap = 0.018
  for (let i = 0; i < n; i++) {
    const a0 = (i * TAU) / n + ring * 0.31, a1 = a0 + TAU / n, top = 0.03 + 0.012 * vary(i, ring), c = grey(ring % 2 ? pale : rock, i, ring)
    const line = (r, s, y) => array(4, (k) => {
      const a = a0 + s / r + ((a1 - a0 - (2 * s) / r) * k) / 3
      return V(r * sin(a), y, r * cos(a))
    })
    const loop = (s, y) => [...line(r0 + s, gap + s, y), ...line(r1 - s, gap + s, y).reverse()]
    const low = loop(0, -0.24), rim = loop(0, top - 0.022), high = loop(0.024, top)
    b.skin([low, rim, high], c, STONE, false)
    for (let k = 0; k < 3; k++) b.face(high[k], high[k + 1], high[6 - k], high[7 - k], c, STONE)
  }
  if (ring === 2) for (const r of [2.89, 2.95]) b.place(0, 0.034, 0, [PI / 2, 0, 0], () => b.ring(0, 0, 0, r, r, 0.012, bronze, GOLD, 72, 4))
}
export function kerb(b) {
  turn(b, 0, -0.3, 0, [[0, 5.05], [0.3, 5.05], [0.312, 4.99]], deep, STONE, 48, false)
  for (let i = 0; i < 12; i++) {
    // Room for the player who arrives, and for the door.
    if (i === 0 || i === 6) continue
    const a = (i * TAU) / 12, x = 5.42 * sin(a), z = 5.42 * cos(a)
    b.place(x, 0, z, a, () => {
      turn(b, 0, -0.3, 0, [[0, 0.21], [0.36, 0.2], [0.38, 0.15], [0.62, 0.14], [0.65, 0.2], [0.74, 0.21], [0.86, 0.1]], (k, j) => grey(rock, k >> 1, i + j), STONE, 10, false)
      if (i % 3) tuft(b, 0, 0.54, 0, 0.14, i)
    })
  }
}

// LIGHT
export function lampHouse(b) {
  turn(b, 0, 0, 0, [[0, 0.36], [0.1, 0.35], [0.14, 0.24], [0.66, 0.17], [0.74, 0.26], [0.84, 0.27]], (i, j) => grey(rock, i, j), STONE, 10, false)
  turn(b, 0, 0.84, 0, [[0, 0.24], [0.04, 0.25], [0.06, 0.2], [0.54, 0.2], [0.58, 0.28], [0.66, 0.2], [0.76, 0.05], [0.84, 0.05], [0.86, 0.01]], bronze, METAL, 12)
  for (let i = 0; i < 8; i++) b.place(0.2 * sin((i * TAU) / 8), 1.14, 0.2 * cos((i * TAU) / 8), (i * TAU) / 8, () => b.box(0, 0, 0, 0.1, 0.34, 0.012, 0xffd98a, 0, LIGHT))
  b.place(0.3, 1.15, 0, [0, 0, -PI / 2], () => turn(b, 0, -0.12, 0, [[0, 0.1], [0.2, 0.1], [0.24, 0.15], [0.3, 0.16], [0.3, 0.12]], (i, j) => (j > 3 ? 0xffe2a0 : bronze), METAL, 12))
}
export function mirrorFoot(b, mark) {
  turn(b, 0, 0, 0, [[0, 0.3], [0.09, 0.3], [0.13, 0.2], [0.2, 0.17], [0.24, 0.1]], (i, j) => grey(rock, i, j + mark), STONE, 8, false)
  turn(b, 0, 0.22, 0, [[0, 0.085], [0.05, 0.05], [0.42, 0.042], [0.46, 0.075], [0.52, 0.03]], bronze, METAL, 10)
  // As many studs as its number, so that a mirror has a name without a colour.
  for (let i = 0; i <= mark; i++) b.ball(0.05 * (i - mark / 2) * 2, 0.17, 0.215, 0.028, 0.028, 0.02, 0xf0d9a0, GOLD, 6)
}
export function mirrorHead(b) {
  b.pipe(array(15, (i) => V(0.4 * sin(-PI * 0.82 + (i * PI * 1.64) / 14), 1.15 - 0.42 * cos(-PI * 0.82 + (i * PI * 1.64) / 14), 0)), 0.022, bronze, METAL, 6)
  for (const s of [-1, 1]) {
    b.place(0, 1.15, 0.026 * s, [s * PI / 2, 0, 0], () => turn(b, 0, 0, 0, [[-0.022, 0.355], [0.006, 0.355], [0.018, 0.325], [0.012, 0.31]], (i, j) => (j > 2 ? 0xcfeaf0 : bronze), GLAZE, 22))
    b.ball(0.375 * s, 1.15, 0, 0.05, 0.05, 0.05, 0xe8c27a, GOLD, 8)
  }
  b.pipe([V(0, 0.71, 0), V(0, 0.66, 0)], 0.05, bronze, METAL, 8)
}
export function lensStand(b) {
  turn(b, 0, 0, 0, [[0, 0.42], [0.12, 0.41], [0.16, 0.26], [0.5, 0.17], [0.62, 0.2]], (i, j) => grey(pale, i, j), STONE, 12, false)
  for (let i = 0; i < 8; i++) b.place(0, 0.6, 0, (i * TAU) / 8, () => b.pipe([V(0, 0, 0.12), V(0, 0.1, 0.25), V(0, 0.28, 0.31), V(0, 0.4, 0.28)], [0.05, 0.06, 0.045, 0.01], grey(pale, i, 4), STONE, 6))
}
export function column(b, k) {
  turn(b, 0, 0, 0, [[0, 0.38], [0.14, 0.37], [0.18, 0.28], [1.22 + 0.2 * k, 0.24], [1.4 + 0.2 * k, 0.23]], (i, j) => grey(rock, i >> 2, j), STONE, 16, false)
  tuft(b, 0.05, 1.46 + 0.2 * k, 0, 0.2, k + 11)
  tuft(b, 0.3, 0.1, 0.2, 0.16, k + 17)
}
export function eyeEgg(b) {
  turn(b, 0, 0, 0, [[0, 0.4], [0.1, 0.42], [0.2, 0.3], [0.5, 0.28], [0.62, 0.42]], (i, j) => grey(deep, i, j), STONE, 12, false)
}
export function eyeball(b, r, iris = 0xd8902f) {
  b.ball(0, 0, 0, r, r, r, 0xf1e9d2, SKIN, 20)
  b.ball(0, 0, r * 0.86, r * 0.45, r * 0.45, r * 0.2, iris, SKIN, 16)
  b.ball(0, 0, r * 0.98, r * 0.24, r * 0.24, r * 0.12, ink, SKIN, 12)
  b.ball(-r * 0.12, r * 0.13, r * 1.08, r * 0.075, r * 0.075, r * 0.04, 0xffffff, SKIN, 8)
}
// Half a shell, pole up: it closes over an eye when it leans forward.
export function lid(b, r, c = rock, lashes = 0) {
  const rows = array(7, (j) => {
    const a = (j / 6) * (PI / 2)
    return array(18, (i) => V(r * cos(a) * sin((i * TAU) / 18), r * sin(a), r * cos(a) * cos((i * TAU) / 18)))
  })
  b.skin(rows, (i, j) => grey(c, i >> 2, j), STONE)
  b.place(0, 0, 0, [PI / 2, 0, 0], () => b.ring(0, 0, 0, r, r, 0.018, tint(c, 0.72), STONE, 24, 5))
  for (let i = 0; i < lashes; i++) {
    const a = ((i + 0.5) / lashes - 0.5) * 1.7
    b.pipe([V(r * sin(a), 0, r * cos(a)), V(1.22 * r * sin(a * 1.1), 0.02, 1.2 * r * cos(a)), V(1.42 * r * sin(a * 1.2), 0.1, 1.3 * r * cos(a))], [0.015, 0.012, 0.004], bronze, METAL, 5)
  }
}

// WATER
export function basin(b, r, h) {
  turn(b, 0, 0, 0, [[0, r * 0.82], [0.08, r * 0.86], [0.12, r * 0.74], [h * 0.55, r * 0.94], [h - 0.1, r], [h - 0.09, r * 1.07], [h, r * 1.07], [h, r * 0.9], [0.16, r * 0.66]],
    (i, j) => (j > 6 ? deep : j === 4 || j === 5 ? pale : grey(rock, i >> 1, j)), STONE, 20, false)
  for (let i = 0; i < 10; i++) b.place(0, 0, 0, (i * TAU) / 10, () => b.ball(0, h * 0.62, r * 0.96, 0.09, 0.09, 0.035, bronze, GOLD, 8))
}
export function gauge(b, litres, step) {
  // The rule stands at the back of the basin, a notch for each litre.
  b.box(0, (litres * step) / 2 + 0.12, 0, 0.12, litres * step + 0.34, 0.05, 0xd9c08a, 0.01, WOOD)
  for (let i = 0; i <= litres; i++) b.box(0, i * step, 0.028, i % 5 ? 0.07 : 0.11, 0.016, 0.012, ink, 0, WOOD)
}
export function gutter(b, l) {
  for (const s of [-1, 1]) b.box(s * 0.13, 0.36, 0, 0.06, 0.13, l, grey(rock, l * 3, s), 0.015, STONE)
  b.box(0, 0.31, 0, 0.24, 0.06, l, deep, 0, STONE)
  for (const z of [-l * 0.32, l * 0.32]) b.box(0, 0.14, z, 0.24, 0.3, 0.2, grey(rock, z * 7), 0.02, STONE)
}
export function sluice(b) {
  for (const s of [-1, 1]) b.box(s * 0.2, 0.46, 0, 0.07, 0.92, 0.09, 0x6b4a30, 0.01, WOOD)
  b.box(0, 0.9, 0, 0.56, 0.08, 0.12, 0x7d5636, 0.015, WOOD)
}
export function wheel(b) {
  b.ring(0, 0, 0, 0.17, 0.17, 0.022, bronze, METAL, 20, 6)
  for (let i = 0; i < 4; i++) b.pipe([V(0, 0, 0), V(0.17 * sin((i * TAU) / 4), 0.17 * cos((i * TAU) / 4), 0)], 0.014, bronze, METAL, 5)
  b.ball(0, 0, 0.02, 0.045, 0.045, 0.04, 0xe8c27a, GOLD, 8)
}
export function duck(b, c = 0x9aa39b) {
  const rows = [[-0.3, 0.1, 0.02, 0.03], [-0.26, 0.13, 0.05, 0.07], [-0.14, 0.12, 0.13, 0.15], [0.02, 0.1, 0.16, 0.18], [0.16, 0.11, 0.12, 0.15], [0.23, 0.13, 0.03, 0.05]]
  b.skin(rows.map(([z, y, w, h]) => array(14, (i) => V(w * sin((i * TAU) / 14), y + h * cos((i * TAU) / 14), z))), (i, j) => grey(c, i >> 1, j), STONE)
  b.ball(0, 0.36, 0.13, 0.105, 0.11, 0.115, grey(c, 2), STONE, 14)
  b.pipe([V(0, 0.18, 0.1), V(0, 0.28, 0.11)], [0.09, 0.075], grey(c, 3), STONE, 10)
  b.ball(0, 0.335, 0.26, 0.06, 0.022, 0.075, 0xd8913c, SKIN, 10)
  for (const s of [-1, 1]) {
    b.ball(s * 0.075, 0.385, 0.2, 0.021, 0.024, 0.016, ink, SKIN, 8)
    b.ball(s * 0.15, 0.13, -0.03, 0.035, 0.085, 0.15, grey(tint(c, 0.8), 5), STONE, 10)
  }
}
export function chainPost(b) {
  b.box(0, 0.06, 0, 0.42, 0.12, 0.34, rock, 0.03, STONE)
  b.pipe([V(0, 0.1, 0), V(0, 1.86, 0), V(0, 2.02, 0.06), V(0, 2.06, 0.24)], 0.042, 0x6b4a30, WOOD, 8)
  b.box(0, 1.98, -0.06, 0.46, 0.34, 0.26, 0xd7d9d0, 0.05, GLAZE)
  b.box(0, 2.17, -0.06, 0.5, 0.05, 0.3, 0xe9e8dc, 0.02, GLAZE)
}
export function handle(b) {
  for (let i = 0; i < 9; i++) b.place(0, -0.06 * i, 0, [0, i % 2 ? PI / 2 : 0, 0], () => b.ring(0, 0, 0, 0.016, 0.032, 0.007, bronze, METAL, 10, 4))
  turn(b, 0, -0.72, 0, [[0, 0.02], [0.03, 0.045], [0.1, 0.05], [0.16, 0.03], [0.2, 0.012]], 0xe9e2cc, GLAZE, 10)
}

// WEIGHT. Nine little guardians, each with its own hat: no two alike.
export function guardian(b, kind, c = pale) {
  const i = kind * 7
  turn(b, 0, 0, 0, [[0, 0.17], [0.05, 0.175], [0.07, 0.14]], grey(rock, i), STONE, 10, false)
  b.ball(0, 0.24, 0, 0.155, 0.19, 0.14, grey(c, i, 1), STONE, 14)
  b.ball(0, 0.47, 0.01, 0.125, 0.12, 0.12, grey(c, i, 2), STONE, 14)
  for (const s of [-1, 1]) {
    b.ball(s * 0.048, 0.485, 0.118, 0.016, 0.02, 0.01, ink, SKIN, 7)
    b.ball(s * 0.115, 0.27, 0.075, 0.045, 0.085, 0.05, grey(c, i, 4), STONE, 9)
    b.ball(s * 0.075, 0.445, 0.105, 0.022, 0.016, 0.01, 0xc77a62, SKIN, 7)
  }
  b.ball(0, 0.445, 0.122, 0.016, 0.009, 0.008, 0x6d3a30, SKIN, 7)
  // A dyed bib carries the number of dots of the statue.
  const bib = [0xa83c2c, 0x2f6b67, 0xc08a2c, 0x4b4f7c, 0x7a7f3a, 0x8f3f5c, 0x2d5f8a, 0xb5622e, 0x5c4a3a][kind]
  carved(b, arc(0, 0.33, 0.1, PI, TAU, 8), 0.128, 0.152, 0.006, bib, CLOTH)
  const y = 0.56
  if (kind === 0) for (let k = 0; k < 4; k++) turn(b, 0, y - 0.03 + 0.045 * k, 0, [[0, 0.085], [0.02, 0.1], [0.04, 0.085]], k % 2 ? 0xe6cf9a : 0xc9a05e, CLOTH, 12)
  if (kind === 1) turn(b, 0, y - 0.035, 0, [[0, 0.22], [0.014, 0.215], [0.06, 0.12], [0.13, 0.025], [0.15, 0]], (k) => (k % 2 ? 0xd0a55c : 0xb98a45), CLOTH, 16)
  if (kind === 2) for (const s of [-1, 1]) b.pipe([V(s * 0.05, y - 0.02, 0), V(s * 0.075, y + 0.1, 0), V(s * 0.06, y + 0.22, 0.02)], [0.03, 0.04, 0.012], grey(c, i, 5), STONE, 8)
  if (kind === 3) turn(b, 0, y - 0.05, 0, [[0, 0.13], [0.03, 0.135], [0.07, 0.11], [0.13, 0.05], [0.15, 0.035]], 0x4f6d85, CLOTH, 14)
  if (kind === 3) b.ball(0, y + 0.13, 0, 0.045, 0.045, 0.045, 0xf0e6d0, CLOTH, 8)
  if (kind === 4) b.pipe([V(0, y - 0.02, 0), V(0, y + 0.05, 0), V(0.05, y + 0.12, 0), V(0.11, y + 0.09, 0)], [0.02, 0.016, 0.014, 0.012], 0x6f7f3a, CLOTH, 7)
  if (kind === 4) b.ball(0.12, y + 0.05, 0, 0.045, 0.05, 0.045, 0xd8a640, GOLD, 10)
  if (kind === 5) turn(b, 0, y - 0.03, 0, [[0, 0.1], [0.03, 0.115], [0.07, 0.09], [0.12, 0.03], [0.17, 0.012]], (k, j) => (j > 2 ? 0x7f9a4a : 0xb58a52), CLOTH, 12)
  if (kind === 6) b.place(0, y + 0.01, 0, [0, 0, 0], () => { for (const s of [-1, 1]) b.place(0, 0, 0, [0, 0, s * 0.5], () => b.box(s * 0.08, 0.03, 0, 0.2, 0.026, 0.24, 0x3f6f78, 0.008, WOOD)) })
  if (kind === 7) b.ball(0, y + 0.03, 0, 0.13, 0.075, 0.12, 0xc78a45, SKIN, 14)
  if (kind === 7) b.ball(0, y + 0.1, 0, 0.065, 0.045, 0.06, 0xd79a52, SKIN, 12)
  if (kind === 8) for (let k = 0; k < 5; k++) b.ball(0.085 * sin((k * TAU) / 5), y - 0.005, 0.085 * cos((k * TAU) / 5), 0.032, 0.032, 0.032, [0xe9d9e6, 0xd98a9a][k % 2], CLOTH, 8)
}
export function pedestal(b, k) {
  turn(b, 0, 0, 0, [[0, 0.27], [0.08, 0.265], [0.11, 0.2], [0.3, 0.19], [0.34, 0.25], [0.4, 0.25]], (i, j) => grey(rock, i >> 1, j + k), STONE, 8, false)
}
export function scalePost(b) {
  turn(b, 0, 0, 0, [[0, 0.62], [0.1, 0.6], [0.14, 0.44], [0.26, 0.4], [0.32, 0.2], [1.7, 0.13], [1.76, 0.2], [1.84, 0.2]], (i, j) => grey(j > 4 ? pale : rock, i >> 1, j), STONE, 12, false)
  b.ball(0, 2.02, 0, 0.13, 0.13, 0.13, bronze, GOLD, 14)
  // The dial behind the needle: a dot on each side, a bar in the middle.
  b.place(0, 2.0, -0.09, 0, () => carved(b, arc(0, 0, 0.44, 0, PI, 18), -0.03, 0.02, 0.01, 0xe6d9b6, WOOD))
  for (const a of [0.55, PI - 0.55]) b.ball(0.35 * cos(a), 2 + 0.35 * sin(a), -0.055, 0.03, 0.03, 0.01, ink, SKIN, 8)
  b.box(0, 2.36, -0.06, 0.024, 0.1, 0.012, 0xa52e1a, 0, SKIN)
}
export function beam(b) {
  b.pipe([V(-1.62, -0.03, 0), V(-1.2, 0.04, 0), V(-0.4, 0.07, 0), V(0, 0.09, 0), V(0.4, 0.07, 0), V(1.2, 0.04, 0), V(1.62, -0.03, 0)], [0.03, 0.04, 0.055, 0.075, 0.055, 0.04, 0.03], bronze, METAL, 8)
  b.pipe([V(0, 0.08, 0.05), V(0, 0.42, 0.02)], [0.03, 0.006], 0xe8c27a, GOLD, 6)
  for (const s of [-1, 1]) b.ball(1.62 * s, -0.03, 0, 0.05, 0.05, 0.05, 0xe8c27a, GOLD, 8)
}
export function pan(b) {
  for (let i = 0; i < 3; i++) {
    const a = (i * TAU) / 3 + 0.3
    b.pipe([V(0, 0, 0), V(0.56 * sin(a), -1.34, 0.56 * cos(a))], 0.01, bronze, METAL, 5)
  }
  turn(b, 0, -1.46, 0, [[0, 0.2], [0.02, 0.44], [0.1, 0.62], [0.13, 0.63], [0.12, 0.59], [0.05, 0.42], [0.04, 0.1]], (i, j) => (j === 3 ? 0xe8c27a : bronze), METAL, 22)
}
export function footStone(b) {
  b.box(0, 0.03, 0, 1.0, 0.08, 1.0, pale, 0.03, STONE)
  for (const s of [-1, 1]) b.place(s * 0.16, 0.074, 0, 0, () => {
    b.ball(0, 0, -0.05, 0.075, 0.008, 0.16, deep, STONE, 12)
    b.ball(0, 0, 0.14, 0.055, 0.008, 0.06, deep, STONE, 10)
  })
}

// ECHO. The marks are shapes, never only a colour: sun, moon, wave, leaf.
const mark = [
  (b, c) => {
    b.ball(0, 0, 0, 0.17, 0.012, 0.17, c, GOLD, 16)
    for (let i = 0; i < 8; i++) b.place(0, 0, 0, (i * TAU) / 8, () => b.box(0, 0, 0.3, 0.05, 0.02, 0.15, c, 0.004, GOLD))
  },
  (b, c) => b.place(0.05, 0, 0, [-PI / 2, 0, 0], () => carved(b, [...arc(0, 0, 0.32, 0.9, TAU - 0.9, 18), ...arc(0.16, 0, 0.255, TAU - 1.33, 1.33, 14)], -0.01, 0.014, 0.004, c, GOLD)),
  (b, c) => { for (const z of [-0.18, 0, 0.18]) b.pipe(array(15, (i) => V(-0.36 + (0.72 * i) / 14, 0.004, z + 0.055 * sin((i * TAU) / 7))), 0.022, c, GOLD, 5) },
  (b, c) => {
    b.place(0, 0, 0, [-PI / 2, 0, 0.7], () => carved(b, [...arc(-0.22, 0, 0.4, -0.96, 0.96, 10), ...arc(0.24, 0, 0.4, PI - 0.96, PI + 0.96, 10)], -0.01, 0.014, 0.004, c, GOLD))
    b.place(0, 0.014, 0, 0.7, () => b.box(0, 0, 0, 0.024, 0.01, 0.6, ink, 0, SKIN))
  },
]
const symbol = (b, i, c = 0xe8c27a) => mark[i](b, c)
export function plate(b, i) {
  turn(b, 0, 0, 0, [[-0.05, 0.86], [0.045, 0.86], [0.07, 0.8]], (k) => grey(pale, k >> 1, i), STONE, 24, false)
  b.place(0, 0.074, 0, [PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.66, 0.66, 0.012, bronze, GOLD, 40, 4))
  b.place(0, 0.078, 0, 0, () => symbol(b, i))
}
export function conch(b) {
  turn(b, 0, 0, 0, [[0, 0.4], [0.1, 0.39], [0.14, 0.24], [0.62, 0.17], [0.7, 0.3], [0.78, 0.3]], (i, j) => grey(rock, i, j), STONE, 10, false)
  b.place(0, 1.06, 0.02, [0.35, 0, 0], () => {
    const turns = array(44, (i) => {
      const t = i / 43, a = 9.5 * t, r = 0.012 + 0.24 * t * t
      return [V(r * sin(a), 0.02 + 0.15 * t * t, r * cos(a) - 0.3 + 0.44 * t), 0.02 + 0.15 * t * t]
    })
    b.pipe(turns.map((q) => q[0]), turns.map((q) => q[1]), (i, j) => tint([0xf1dcc0, 0xe7b79a, 0xf6ead6][j % 3], 0.94 + 0.12 * vary(i, j)), GLAZE, 12)
    const [p, r] = turns.at(-1)
    b.ball(p.x, p.y, p.z, r * 0.86, r * 0.86, 0.05, 0xb5614f, SKIN, 14)
  })
}
// The echo: the outline of somebody walking, in five moving parts.
export const echoParts = {
  body(b) {
    turn(b, 0, 0.8, 0, [[0, 0.15], [0.12, 0.17], [0.36, 0.19], [0.5, 0.21], [0.58, 0.1], [0.62, 0.07]], 0xffffff, SKIN, 14)
    b.ball(0, 1.58, 0, 0.14, 0.17, 0.15, 0xffffff, SKIN, 16)
    for (let i = 0; i < 7; i++) b.pipe([V(0, 1.68, 0.03), V(0.12 * sin(i - 3), 1.78, 0.1 + 0.02 * i), V(0.16 * sin(i - 3), 1.66 - 0.02 * i, 0.22)], [0.06, 0.05, 0.004], 0xffffff, SKIN, 6)
    b.pipe([V(0.04, 1.42, 0.12), V(0.08, 1.34, 0.4), V(0.02, 1.38, 0.66)], [0.07, 0.06, 0.01], 0xffffff, SKIN, 6)
  },
  leg(b) { b.pipe([V(0, 0, 0), V(0, -0.4, -0.02), V(0, -0.76, 0), V(0, -0.8, -0.1)], [0.09, 0.07, 0.055, 0.04], 0xffffff, SKIN, 10) },
  arm(b) { b.pipe([V(0, 0, 0), V(0, -0.28, 0.01), V(0, -0.54, -0.05)], [0.065, 0.052, 0.045], 0xffffff, SKIN, 9) },
}

// SHADOW. Flat bronze accessories: the same outline makes the shadow.
export const outlines = {
  chapeau: [[-0.62, -0.2], [0.62, -0.2], [0.6, -0.12], [0.3, -0.07], [0.24, 0.14], [0.13, 0.27], [0, 0.31], [-0.13, 0.27], [-0.24, 0.14], [-0.3, -0.07], [-0.6, -0.12]],
  moustache: [[0, -0.05], [0.1, -0.13], [0.26, -0.12], [0.4, 0.0], [0.5, 0.13], [0.42, 0.12], [0.36, 0.06], [0.28, 0.06], [0.14, 0.11], [0, 0.06], [-0.14, 0.11], [-0.28, 0.06], [-0.36, 0.06], [-0.42, 0.12], [-0.5, 0.13], [-0.4, 0.0], [-0.26, -0.12], [-0.1, -0.13]],
  fleur: array(30, (i) => {
    const a = (i * TAU) / 30, r = 0.2 + 0.085 * cos(5 * a)
    return [r * cos(a), r * sin(a)]
  }),
}
export function bearer(b, name, y) {
  turn(b, 0, 0, 0, [[0, 0.24], [0.07, 0.235], [0.1, 0.15]], grey(rock, y * 9), STONE, 10, false)
  b.ball(0, 0.36, 0, 0.17, 0.26, 0.15, grey(pale, y * 7), STONE, 14)
  b.ball(0, 0.68, 0, 0.135, 0.13, 0.13, grey(pale, y * 5), STONE, 14)
  for (const s of [-1, 1]) {
    b.ball(s * 0.05, 0.7, 0.12, 0.018, 0.022, 0.012, ink, SKIN, 8)
    b.pipe([V(s * 0.13, 0.46, 0.02), V(s * 0.22, 0.62, 0.04), V(s * 0.07, 0.9, 0.02), V(s * 0.03, 0.96, 0)], [0.05, 0.045, 0.036, 0.03], grey(pale, y * 5, 2), STONE, 7)
  }
  b.pipe([V(0, 0.88, 0), V(0, y - 0.12, 0)], 0.022, bronze, METAL, 7)
  b.place(0, y, 0, 0, () => carved(b, outlines[name], -0.018, 0.018, 0.008, bronze, METAL))
}
export function groove(b, l) {
  b.box(0, 0.034, 0, l, 0.02, 0.2, deep, 0, STONE)
  for (const s of [-1, 1]) {
    b.box(0, 0.046, s * 0.12, l + 0.1, 0.03, 0.04, bronze, 0.006, GOLD)
    b.box((s * (l + 0.12)) / 2, 0.06, 0, 0.08, 0.06, 0.3, bronze, 0.01, GOLD)
  }
}
// Four panels of paper in a lacquered frame, with her portrait, very official.
export function paperScreen(b, w, h, face) {
  const red = 0x7d2b22
  b.box(0, h / 2 + 0.14, -0.03, w, h, 0.02, 0xf3e8cd, 0, WOOD)
  b.box(0, 0.09, 0, w + 0.24, 0.18, 0.16, red, 0.02, WOOD)
  b.box(0, h + 0.2, 0, w + 0.3, 0.14, 0.16, red, 0.02, WOOD)
  for (let i = 0; i <= 4; i++) b.box((i / 4 - 0.5) * w, h / 2 + 0.14, i % 4 ? -0.03 : 0, i % 4 ? 0.035 : 0.13, h, i % 4 ? 0.05 : 0.14, red, 0.01, WOOD)
  for (const s of [-1, 1]) {
    b.box((s * w) / 2, 0.08, 0.02, 0.3, 0.16, 0.7, red, 0.03, WOOD)
    b.ball((s * w) / 2, h + 0.36, 0, 0.09, 0.1, 0.09, bronze, GOLD, 10)
  }
  const line = (points, r = 0.018, c = ink) => b.pipe(points.map(([x, y]) => V(face + x, y, -0.012)), r, c, SKIN, 5)
  // Her own idea of her face: rounder eyes, longer lashes, no moss.
  line(arc(0, 1.86, 0.86, 0, TAU, 40), 0.022)
  for (const s of [-1, 1]) {
    line(arc(s * 0.34, 2.04, 0.15, 0, TAU, 18))
    b.ball(face + s * 0.34 + 0.03, 2.02, -0.015, 0.075, 0.09, 0.012, ink, SKIN, 12)
    for (let i = 0; i < 3; i++) line([[s * (0.4 + 0.05 * i), 2.17 - 0.03 * i], [s * (0.45 + 0.08 * i), 2.27 - 0.035 * i]], 0.012)
    line(arc(s * 0.34, 2.12, 0.26, PI * 0.28, PI * 0.72, 8), 0.024)
    b.ball(face + s * 0.56, 1.72, -0.018, 0.13, 0.1, 0.008, 0xd98a78, SKIN, 14)
  }
  line([[-0.03, 1.9], [-0.07, 1.68], [0.05, 1.66]])
  line(arc(0, 1.52, 0.2, PI * 1.15, PI * 1.85, 10), 0.024, 0xa52e1a)
}
export function handLamp(b) {
  turn(b, 0, -0.2, 0, [[0, 0.05], [0.02, 0.12], [0.05, 0.12]], bronze, METAL, 10)
  turn(b, 0, -0.15, 0, [[0, 0.1], [0.08, 0.15], [0.17, 0.155], [0.25, 0.1]], (i) => (i % 2 ? 0xffd68a : 0xffc164), LIGHT, 12)
  turn(b, 0, 0.1, 0, [[0, 0.12], [0.03, 0.12], [0.06, 0.05], [0.1, 0.02]], bronze, METAL, 10)
  b.ring(0, 0.25, 0, 0.05, 0.05, 0.009, bronze, METAL, 14, 4)
}
export function lampHook(b) {
  turn(b, 0, 0, 0, [[0, 0.3], [0.08, 0.29], [0.12, 0.18], [0.22, 0.14]], (i, j) => grey(rock, i >> 1, j), STONE, 10, false)
  b.pipe([V(0, 0.1, 0), V(0, 1.7, 0), V(0.06, 1.98, 0.04), V(0.28, 2.04, 0.2), V(0.4, 1.9, 0.28), V(0.42, 1.8, 0.3)], [0.045, 0.04, 0.036, 0.03, 0.024, 0.014], bronze, METAL, 8)
}
export function hood(b) {
  turn(b, 0, -0.2, 0, [[0, 0.19], [0.24, 0.19], [0.34, 0.12], [0.38, 0.03]], 0x3b4a63, CLOTH, 12)
}

// THE HEART. A cogged drum under a bronze lid, and three arms towards the mechanisms.
export function drum(b) {
  turn(b, 0, -0.1, 0, [[0, 0.95], [0.13, 0.95], [0.16, 0.86], [0.3, 0.8], [0.34, 0.84], [0.44, 0.84], [0.47, 0.72]], (i, j) => grey(j > 3 ? pale : rock, i >> 1, j), STONE, 24, false)
}
export function cog(b, r, n) {
  turn(b, 0, 0, 0, [[0, r * 0.86], [0.07, r * 0.86], [0.09, r * 0.7], [0.09, r * 0.2]], bronze, METAL, 28)
  for (let i = 0; i < n; i++) b.place(0, 0.035, 0, (i * TAU) / n, () => b.box(0, 0, r * 0.92, r * 0.17, 0.07, r * 0.2, bronze, 0.01, METAL))
  for (let i = 0; i < 6; i++) b.place(0, 0.1, 0, (i * TAU) / 6, () => b.ball(0, 0, r * 0.5, r * 0.09, 0.02, r * 0.09, 0xe8c27a, GOLD, 8))
}
// The table of one mechanism, with its wheel turned towards the player.
export function table(b) {
  turn(b, 0, 0, 0, [[0, 0.62], [0.1, 0.6], [0.14, 0.44], [0.4, 0.42], [0.46, 0.6], [0.54, 0.6]], (i, j) => grey(j > 3 ? pale : rock, i >> 1, j), STONE, 16, false)
  b.place(0, 0.3, 0.44, 0, () => wheel(b))
}
// Eight studs around a compass: the light points at one of them.
export function compass(b) {
  b.place(0, 0.55, 0, [PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.5, 0.5, 0.018, bronze, METAL, 40, 5))
  for (let i = 0; i < 8; i++) b.ball(0.5 * sin((i * TAU) / 8), 0.57, 0.5 * cos((i * TAU) / 8), 0.045, 0.035, 0.045, 0xe8c27a, GOLD, 8)
  turn(b, 0, 0.54, 0, [[0, 0.16], [0.1, 0.12], [0.2, 0.06]], bronze, METAL, 12)
}
// Five stones in a row, for a very small echo.
export function steps(b) {
  for (let i = 0; i < 5; i++) turn(b, (i - 2) * 0.36, 0.5, 0, [[0, 0.16], [0.09, 0.16], [0.11, 0.13]], grey(pale, i, 3), STONE, 12, false)
}
export function shaftRail(b, l) {
  b.box(0, 0.05, 0, 0.12, 0.05, l, bronze, 0.015, METAL)
  for (let i = 0; i < l / 0.4; i++) b.box(0, 0.075, -l / 2 + 0.2 + i * 0.4, 0.2, 0.05, 0.05, 0x8a6130, 0.01, METAL)
}
export function candle(b) {
  turn(b, 0, 0, 0, [[0, 0.3], [0.05, 0.31], [0.08, 0.2], [0.6, 0.09], [0.66, 0.24], [0.72, 0.25], [0.7, 0.2]], bronze, METAL, 14)
}
export const wax = (b) => turn(b, 0, 0, 0, [[0, 0.13], [0.94, 0.12], [1, 0.1]], 0xf4ead0, SKIN, 14)

// WEATHER of the quest
export function leaves(b, k) {
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = 0.09 * Math.sqrt(i), y = 0.05 + 0.17 * (1 - i / 26)
    b.place(r * sin(a), y, r * cos(a), a, () => b.place(0, 0, 0, [-PI / 2 + 0.6 * sin(i * 3), 0.5 * cos(i * 5), 0], () =>
      carved(b, [[0, -0.13], [0.07, -0.03], [0.06, 0.06], [0, 0.15], [-0.06, 0.06], [-0.07, -0.03]].map(([x, z]) => [x, z]), -0.004, 0.004, 0.001, [0xd8662a, 0xe9a13b, 0xb53a24, 0x8c6a2c][(i + k) % 4], CLOTH)))
  }
}
export const boulder = (b, k) => {
  b.ball(0, 0, 0, 0.42, 0.36, 0.4, rock, STONE, 10, (p, a, j) => p.multiplyScalar(0.84 + 0.3 * vary(j * 3 + Math.round(a * 2), k)))
}
// The daughter's rug: patches sewn by hand, two holes, a fringe at each end.
export function rug(b, l = 4.4) {
  const cols = [0xc4543c, 0xe6c07a, 0x3e7a78, 0x34427a], nx = 4, nz = 11, w = 1.7
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++)
    b.box((i - (nx - 1) / 2) * (w / nx), 0.012 + 0.006 * vary(i, j), (j - (nz - 1) / 2) * (l / nz), w / nx - 0.012, 0.022, l / nz - 0.012, tint(cols[(i * 3 + j * 2 + (i ^ j)) % 4], 0.86 + 0.24 * vary(i, j + 3)), 0.006, CLOTH)
  for (const [x, z] of [[0.42, -1.1], [-0.36, 0.9]]) b.ball(x, 0.022, z, 0.1, 0.008, 0.08, ink, CLOTH, 12)
  for (const q of [-1, 1]) for (let i = 0; i < 15; i++) {
    const x = (i / 14 - 0.5) * (w - 0.06)
    b.pipe([V(x, 0.02, (q * l) / 2), V(x + 0.03 * (vary(i, q + 3) - 0.5), 0.012, q * (l / 2 + 0.14))], 0.011, 0xf4ead0, CLOTH, 4)
  }
}
export { T, V, array, tint, sin, cos, PI, TAU, STONE, METAL, CLOTH, WOOD, GOLD, LIGHT, ROOF, SKIN, GLAZE, vary }
