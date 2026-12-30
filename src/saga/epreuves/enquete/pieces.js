import { V } from '../ruse/scene.js'
import { array, tint, sin, cos, PI, TAU, STONE, METAL, CLOTH, WOOD, GOLD } from '../../../geo.js'
import { timber } from '../../../yardScenes.js'
import { SKIN, GLAZE, tub, vessel, fish, vary } from '../../../stallWares.js'

// Everything that can be found, held at arm's length, put on the apron of the
// theatre, then pressed flat into a shadow. The player must tell them apart with
// their eyes: each one stands upright, faces +Z, and is drawn by its outline.
const cedar = 0x8a5230, dark = 0x4b2c20, pale = 0xc99a5e, straw = 0xd6b062, linen = 0xf0e3c6, paper = 0xf5e7c4, red = 0xa83a26, indigo = 0x2d4a68, iron = 0x3b3d48, steel = 0x8f99a6, brass = 0xd9a24a, rope = 0xcfa765, ink = 0x2b2430, leather = 0x7a4a2c, chalk = 0xf6f3ea
const sides = [-1, 1]

// ------------------------------------------------------------------- outlines
// A flat shape cut out of something d thick. points: [x, y], counterclockwise.
function slab(b, points, d, c, m = CLOTH, z = 0, middle) {
  const n = points.length, [mx, my] = middle ?? [points.reduce((s, p) => s + p[0], 0) / n, points.reduce((s, p) => s + p[1], 0) / n]
  const row = (q) => points.map(([x, y]) => V(x, y, z + q)), heart = (q) => points.map(() => V(mx, my, z + q))
  b.skin([heart(-d / 2), row(-d / 2), row(d / 2), heart(d / 2)], c, m, false)
}
// Three points or more are a curve, not a fence: two more between each pair.
function curve(points) {
  if (points.length < 3 || points.length > 9) return points
  const out = []
  for (let i = 0; i < points.length - 1; i++) {
    const p = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]]
    for (const t of [0, 1 / 3, 2 / 3]) out.push([0, 1, 2].map((k) => {
      const [a, b, c, d] = p.map((q) => q[k] ?? 0)
      return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
    }))
  }
  out.push(points.at(-1))
  return out
}
// A band w wide that follows a path, for straps, tapes and ribbons.
function band(b, points, w, d, c, m = CLOTH) {
  const path = curve(points), last = path.length - 1
  b.skin(path.map(([x, y, z = 0], i) => {
    const [ax, ay] = path[Math.max(0, i - 1)], [bx, by] = path[Math.min(last, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1, nx = (-(by - ay) / l) * (w / 2), ny = ((bx - ax) / l) * (w / 2)
    return [V(x + nx, y + ny, z + d / 2), V(x - nx, y - ny, z + d / 2), V(x - nx, y - ny, z - d / 2), V(x + nx, y + ny, z - d / 2)]
  }), c, m, false)
}
// A round thing seen from the front, with a real hole when r0 is given.
function round(b, x, y, r, d, c, m = METAL, r0 = 0, z = 0) {
  const n = 20, ring = (q, h) => array(n, (i) => V(x + q * cos((i * TAU) / n), y + q * sin((i * TAU) / n), z + h))
  const rows = [ring(r * 0.94, -d / 2), ring(r, 0), ring(r * 0.94, d / 2)]
  b.skin(r0 ? [ring(r0, -d / 2), ...rows, ring(r0, d / 2), ring(r0, -d / 2)] : [ring(0.0005, -d / 2), ...rows, ring(0.0005, d / 2)], c, m)
}
const arc = (x, y, r, from, to, n = 12, k = 1) => array(n + 1, (i) => [x + r * cos(from + ((to - from) * i) / n), y + k * r * sin(from + ((to - from) * i) / n)])
function line(b, points, r, c, m = CLOTH, n = 5) {
  const path = curve(points), k = (points.length - 1) / (path.length - 1)
  const thick = Array.isArray(r) ? path.map((_, i) => { const t = i * k * ((r.length - 1) / (points.length - 1)), j = Math.min(r.length - 2, Math.floor(t)); return r[j] + (r[j + 1] - r[j]) * (t - j) }) : r
  b.pipe(path.map(([x, y, z = 0]) => V(x, y, z)), thick, c, m, n)
}
// A sheet that stands because it was folded too long, with a few written lines.
function sheet(b, w, h, { lines = 4, tone = paper, torn = false, x = 0 } = {}) {
  const edge = torn ? array(9, (i) => [w / 2 + (i % 2 ? 0.035 : -0.012), (h * (i + 0.5)) / 9]) : [[w / 2, 0], [w / 2 + 0.008, h * 0.5], [w / 2, h]]
  slab(b, [[-w / 2, 0], ...edge, [-w / 2 + 0.02, h], [-w / 2, h - 0.02]].map(([q, y]) => [x + q, y]), 0.012, tone)
  for (let k = 0; k < lines; k++) b.box(x - w * 0.06 * (k % 2), h * 0.78 - (k * h * 0.55) / lines, 0.009, w * (0.68 - 0.12 * (k % 3)), 0.011, 0.004, ink, 0, CLOTH)
}
const boot = (x, h = 0.34) => [[x - 0.07, 0], [x + 0.13, 0], [x + 0.155, 0.035], [x + 0.13, 0.085], [x + 0.05, 0.12], [x + 0.035, h], [x - 0.075, h + 0.012], [x - 0.06, 0.14], [x - 0.085, 0.06]]
function glove(b, x, turn, c, cuff) {
  b.place(x, 0, 0, [0, 0, turn], () => {
    slab(b, [[-0.055, 0], [0.055, 0], [0.062, 0.1], [0.06, 0.2], [-0.06, 0.2], [-0.058, 0.1]], 0.05, c)
    for (let k = 0; k < 4; k++) line(b, [[-0.045 + k * 0.03, 0.19], [-0.05 + k * 0.034, 0.27 + 0.025 * sin((k + 0.6) * 0.9)], [-0.052 + k * 0.036, 0.3 + 0.03 * sin((k + 0.6) * 0.9)]], [0.018, 0.017, 0.011], c, CLOTH, 7)
    line(b, [[0.05, 0.08], [0.1, 0.14], [0.115, 0.19]], [0.024, 0.021, 0.013], c, CLOTH, 7)
    b.box(0, 0.012, 0, 0.13, 0.045, 0.062, cuff, 0.01, CLOTH)
  })
}
function plum(b, x, y, r = 0.034) {
  for (let i = 0; i < 5; i++) b.ball(x + r * sin(i * 1.257), y + r * cos(i * 1.257), 0.012, r * 0.62, r * 0.62, 0.012, 0xf3d7dc, SKIN, 7)
  b.ball(x, y, 0.024, r * 0.4, r * 0.4, 0.012, brass, SKIN, 6)
}
function thistle(b, x, y, k = 1) {
  b.ball(x, y, 0, 0.042 * k, 0.046 * k, 0.042 * k, 0x5c7a48, SKIN, 9)
  for (let i = 0; i < 9; i++) line(b, [[x, y + 0.02 * k], [x + 0.052 * k * sin(-1 + i * 0.25), y + 0.03 * k + 0.07 * k * cos(-1 + i * 0.25), 0.01 * (i % 3)]], [0.007, 0.002], i % 2 ? 0x9a5fa8 : 0xb67cc0, SKIN, 4)
}
function bucket(b, hole) {
  tub(b, 0, 0, 0, 0.17, 0.28, 0xa97845, 0x3a2a20)
  line(b, arc(0, 0.26, 0.175, 0, PI, 10, 1.1), 0.011, iron, METAL)
  if (!hole) return
  round(b, 0.05, 0.13, 0.04, 0.012, 0x140d0a, WOOD, 0, 0.152)
  // The last of the water, still leaving: the leak is what one recognises.
  line(b, [[0.06, 0.13, 0.15], [0.18, 0.14, 0.16], [0.25, 0.07, 0.16], [0.27, 0.005, 0.16]], [0.018, 0.016, 0.014, 0.011], 0x7fb8c8, GLAZE, 6)
  b.lathe(0.27, 0, 0.16, [[0, 0.075], [0.008, 0.06], [0.01, 0.001]], 0x7fb8c8, GLAZE, 12)
}
function key(b, bend = 0) {
  round(b, 0, 0.34, 0.075, 0.026, brass, METAL, 0.045)
  line(b, [[0, 0.27], [0, 0.17], [bend * 0.35, 0.1], [bend, 0.03]], 0.017, brass, METAL, 7)
  for (const y of [0, 0.055]) b.place(bend * (1 - y * 6), 0.035 + y, 0, [0, 0, bend * 3], () => b.box(0.04, 0, 0, 0.075, 0.026, 0.022, brass, 0.004, METAL))
  line(b, [[0, 0.41], [-0.06, 0.45], [-0.13, 0.42], [-0.15, 0.35]], 0.008, red)
}
function quill(b, c = 0x5a6470) {
  line(b, [[-0.05, 0], [-0.02, 0.2], [0.05, 0.42]], [0.008, 0.007, 0.002], linen, SKIN)
  slab(b, [[-0.045, 0.1], [0.02, 0.12], [0.1, 0.24], [0.105, 0.36], [0.055, 0.44], [0, 0.36], [-0.05, 0.22]], 0.008, (i, j) => tint(c, 0.8 + 0.06 * j), CLOTH, -0.003, [-0.01, 0.23])
}
function coil(b, c = rope) {
  for (let k = 0; k < 4; k++) line(b, arc(0.012 * k, 0.17 + 0.006 * k, 0.135 - 0.008 * (k % 2), 0, TAU, 20), 0.017, tint(c, 0.84 + 0.09 * k), CLOTH, 6)
  for (const a of [0.5, 2.4, 4.4]) b.ball(0.02 + 0.13 * cos(a), 0.18 + 0.13 * sin(a), 0, 0.03, 0.03, 0.045, red, CLOTH, 7)
  line(b, [[0.1, 0.06], [0.2, 0.05], [0.26, 0.09], [0.3, 0.02]], 0.016, c, CLOTH, 6)
}
function bottle(b, c = 0x4f7a6a, spout = true) {
  b.lathe(0, 0, 0, [[0, 0.09], [0.02, 0.105], [0.13, 0.1], [0.19, 0.05], [0.24, 0.03], [0.27, 0.036], [0.27, 0.02]], c, GLAZE, 14)
  if (spout) line(b, [[0.07, 0.1], [0.17, 0.18], [0.21, 0.31], [0.25, 0.32]], [0.02, 0.014, 0.008, 0.006], c, GLAZE, 7)
}
const drop = (b, x, y, r, c) => slab(b, [...arc(x, y, r, -PI * 1.18, PI * 0.18, 12), [x, y + r * 2.4]], 0.02, c, GLAZE)

// ----------------------------------------------------------------- the pieces
const things = {
  // Une robe sans personne.
  sangle(b) {
    band(b, [[-0.24, 0], [-0.25, 0.15], [-0.18, 0.31], [-0.02, 0.37], [0.13, 0.31], [0.17, 0.18], [0.24, 0.07], [0.3, 0.02]], 0.055, 0.014, leather)
    for (let k = 0; k < 6; k++) b.place([-0.247, -0.215, -0.1, 0.06, 0.15, 0.2][k], [0.12, 0.25, 0.35, 0.35, 0.25, 0.13][k], 0.011, [0, 0, [1.4, 0.9, 0.35, -0.4, -1.1, -0.9][k]], () => b.box(0, 0, 0, 0.007, 0.036, 0.004, chalk, 0, CLOTH))
    for (const [x, y, w, h] of [[-0.24, 0.045, 0.13, 0.018], [-0.24, -0.02, 0.13, 0.018], [-0.302, 0.012, 0.018, 0.08], [-0.178, 0.012, 0.018, 0.08], [-0.24, 0.012, 0.014, 0.075]]) b.box(x, y + 0.03, 0.005, w, h, 0.02, brass, 0.004, METAL)
  },
  collier(b) {
    const at = arc(0, 0.34, 0.24, PI * 1.02, PI * 1.98, 9, 1.25)
    line(b, [[-0.27, 0.42], ...at, [0.27, 0.42]], 0.008, straw)
    at.slice(1, -1).forEach(([x, y], k) => round(b, x, y, 0.046, 0.014, k % 3 ? brass : 0xb9823a, GOLD, 0.017, 0.012 * (k % 2)))
    for (const q of sides) line(b, [[q * 0.27, 0.42], [q * 0.31, 0.37], [q * 0.25, 0.36], [q * 0.28, 0.44]], 0.007, red)
  },
  chardons(b) {
    bucket(b)
    for (const [x, y, k] of [[-0.13, 0.43, 1], [-0.045, 0.52, 1.15], [0.06, 0.47, 0.95], [0.14, 0.4, 1.05]]) {
      line(b, [[x * 0.5, 0.24], [x * 0.9, y - 0.08], [x, y]], 0.008, 0x5d7a35, SKIN)
      thistle(b, x, y, k)
    }
    for (const q of sides) band(b, [[0.17, 0.3, 0.02], [0.17 + q * 0.05, 0.35, 0.03], [0.17 + q * 0.08, 0.28, 0.03], [0.17, 0.3, 0.03]], 0.02, 0.004, linen)
  },
  // En face.
  ourlet(b) {
    slab(b, [[-0.24, 0.13], [0.24, 0.13], [0.225, 0.42], [-0.225, 0.42]], 0.022, 0xc9a25c)
    b.box(0, 0.16, 0.012, 0.47, 0.055, 0.014, indigo, 0.004, CLOTH)
    for (let k = 0; k < 13; k++) line(b, [[-0.225 + k * 0.0375, 0.13], [-0.225 + k * 0.0375 + 0.008 * sin(k), 0.06]], 0.006, linen, CLOTH, 4)
    for (let k = 0; k < 3; k++) b.box(-0.12 + 0.12 * k, 0.31, 0.013, 0.05, 0.014, 0.004, 0x3f86b0, 0, CLOTH), b.box(-0.12 + 0.12 * k, 0.31, 0.013, 0.014, 0.05, 0.004, 0x3f86b0, 0, CLOTH)
    for (const [x, y] of [[0.05, 0.075], [0.1, 0.02], [0.17, 0.045]]) round(b, x, y, 0.042, 0.014, brass, GOLD, 0.013, 0.02)
  },
  // The crosses are cut right through: on the screen, the light passes.
  dessin(b) {
    const cell = 0.034, cols = 7, rows = 12, open = (i, j) => [2, 6, 10].some((c) => (i >= 5 && j === c) || (i === 6 && Math.abs(j - c) < 2))
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (!open(i, j)) b.box(-0.15 + (i + 0.5) * cell, (j + 0.5) * cell, 0, cell + 0.001, cell + 0.001, 0.012, tint(paper, j === 5 ? 0.82 : 0.98), 0, CLOTH)
    for (let j = 0; j < rows; j += 2) if (!open(6, j)) b.box(0.095, (j + 0.5) * cell, 0, 0.02, cell * 0.7, 0.012, paper, 0, CLOTH)
  },
  bobine(b) {
    b.lathe(0, 0, 0, [[0, 0.1], [0.02, 0.105], [0.035, 0.045], [0.06, 0.075], [0.17, 0.09], [0.28, 0.075], [0.3, 0.045], [0.315, 0.105], [0.335, 0.1], [0.335, 0.02]], (_, j) => (j > 2 && j < 6 ? 0x3f86b0 : pale), GLAZE, 16)
    line(b, [[0.08, 0.24, 0.02], [0.2, 0.3], [0.27, 0.24], [0.25, 0.13], [0.31, 0.06]], 0.007, 0x6fb4d8, GLAZE)
    line(b, [[-0.08, 0.1, 0.02], [-0.2, 0.05], [-0.27, 0.12], [-0.24, 0.24], [-0.32, 0.3]], 0.007, 0x6fb4d8, GLAZE)
  },
  // La maison à billes.
  craie(b) {
    slab(b, [[-0.2, 0], [0.19, 0], [0.16, 0.1], [0.2, 0.2], [0.13, 0.31], [0.15, 0.4], [-0.02, 0.37], [-0.1, 0.42], [-0.17, 0.33], [-0.15, 0.2], [-0.22, 0.12]], 0.05, (i, j) => tint(0xa79a86, 0.86 + 0.06 * (j % 4)), STONE)
    for (let k = 0; k < 5; k++) b.box(-0.02 + 0.012 * sin(k * 2), 0.06 + k * 0.062, 0.028, 0.2 - 0.02 * (k % 2), 0.013, 0.004, chalk, 0, CLOTH)
    line(b, [[0.13, 0.36], [0.24, 0.33], [0.27, 0.2]], 0.006, straw)
    line(b, [[0.27, 0.21], [0.29, 0.06]], 0.019, chalk, CLOTH, 7)
  },
  sacoche(b) {
    slab(b, [[-0.17, 0], [0.17, 0], [0.19, 0.04], [0.175, 0.23], [-0.175, 0.23], [-0.19, 0.04]], 0.1, leather)
    slab(b, [[-0.185, 0.14], [0, 0.08], [0.185, 0.14], [0.18, 0.245], [-0.18, 0.245]], 0.118, 0x5c3420)
    round(b, 0, 0.115, 0.022, 0.13, brass)
    line(b, arc(0, 0.23, 0.17, 0, PI, 12, 0.95), 0.012, 0x5c3420)
    // The compass was too tall to be put away properly.
    for (const q of sides) line(b, [[0.09, 0.44], [0.09 + q * 0.055, 0.2]], [0.01, 0.006], steel, METAL)
    b.ball(0.09, 0.45, 0, 0.02, 0.02, 0.02, brass, METAL, 8)
  },
  ticket(b) {
    const w = 0.19, h = 0.3
    for (const [x, y, q, r] of [[0, 0.045, 2 * w, 0.09], [0, h - 0.045, 2 * w, 0.09], [-0.145, h / 2, 0.09, h - 0.18], [0.145, h / 2, 0.09, h - 0.18]]) b.box(x, y, 0, q, r + 0.002, 0.012, paper, 0, CLOTH)
    // A zero is a hole with a border.
    b.skin([0.105, 0.105, 0.07, 0.07, 0.105].map((r, j) => array(18, (i) => V(r * 0.95 * cos((i * TAU) / 18), h / 2 + r * 0.72 * sin((i * TAU) / 18), [-0.008, 0.008, 0.008, -0.008, -0.008][j]))), red, CLOTH)
    for (let k = 0; k < 7; k++) for (const y of [0, h]) b.ball(-0.165 + k * 0.055, y, 0, 0.016, 0.016, 0.008, paper, CLOTH, 6)
  },
  // Le crime de la première moustache.
  mousse(b) {
    vessel(b, -0.06, 0, 0, 0.15, 0.13, 'bowl', indigo, 0x9a6a49, 16, linen)
    for (const [x, y, r] of [[-0.12, 0.15, 0.07], [-0.03, 0.17, 0.085], [-0.07, 0.24, 0.06], [-0.05, 0.3, 0.03]]) b.ball(x, y, 0, r, r * 0.9, r, 0xfaf6ee, CLOTH, 11)
    b.lathe(0.2, 0, 0, [[0, 0.04], [0.02, 0.048], [0.1, 0.03], [0.15, 0.036], [0.17, 0.034], [0.25, 0.058], [0.31, 0.066], [0.32, 0.02]], (_, j) => (j > 4 ? 0x6a5444 : 0x8a2f2a), GLAZE, 12)
  },
  fil(b) {
    line(b, [[0.02, 0], [0.02, 0.1], [0.02, 0.44]], [0.002, 0.009, 0.011], steel, METAL, 6)
    b.box(0.02, 0.41, 0, 0.006, 0.045, 0.03, 0x1b2a44, 0, CLOTH)
    line(b, [[0.02, 0.41, 0.01], [0.1, 0.44], [0.19, 0.38], [0.15, 0.27], [0.04, 0.27, 0.03], [-0.1, 0.24, 0.03], [-0.16, 0.14], [-0.08, 0.07], [0.02, 0.12, -0.02], [0.14, 0.1]], 0.009, 0x3f86b0, CLOTH, 6)
    // The hair, still waxed, still at attention.
    line(b, [[-0.23, 0.02], [-0.225, 0.2], [-0.2, 0.33], [-0.14, 0.36]], [0.009, 0.007, 0.005, 0.002], 0x2a2024, GLAZE)
  },
  taie(b) {
    slab(b, [[-0.28, 0.05], [-0.1, 0.03], [0.1, 0.05], [0.28, 0.03], [0.27, 0.3], [-0.27, 0.3]], 0.03, linen)
    for (const [x, c] of [[-0.13, 0xb7a06a], [0.13, 0xd8d3c8]]) round(b, x, 0.17, 0.075, 0.034, c, CLOTH, 0.05)
    line(b, [[-0.36, 0.34], [0, 0.31], [0.36, 0.34]], 0.007, rope)
    for (const x of [-0.23, 0, 0.23]) b.box(x, 0.315, 0.006, 0.024, 0.085, 0.036, pale, 0.004, WOOD)
    for (let k = 0; k < 8; k++) b.box(-0.24 + k * 0.069, 0.045, 0.018, 0.03, 0.02, 0.006, red, 0, CLOTH)
  },
  // Qui a levé la chaîne ?
  maillon(b) {
    const link = (x, y, r, turn, c, from = 0, to = TAU) => b.place(x, y, 0, [0, 0, turn], () => line(b, arc(0, 0, r, from, to, 18, 1.45), 0.032, c, METAL, 8))
    link(-0.07, 0.2, 0.1, 0.12, 0xaab3bd)
    link(0.15, 0.14, 0.085, -0.9, 0x8a4a2e, 0.35, TAU - 0.55)
    b.ball(0.26, 0.27, 0, 0.03, 0.026, 0.03, 0x8a4a2e, METAL, 7)
  },
  journal(b) {
    for (const q of sides) {
      slab(b, q > 0 ? [[0, 0], [0.23, 0.035], [0.23, 0.36], [0, 0.31]] : [[0, 0], [0, 0.31], [-0.23, 0.36], [-0.23, 0.035]], 0.03, 0x33435c, CLOTH, -0.02)
      slab(b, q > 0 ? [[0.004, 0.02], [0.215, 0.05], [0.215, 0.34], [0.004, 0.295]] : [[-0.004, 0.02], [-0.004, 0.295], [-0.215, 0.34], [-0.215, 0.05]], 0.024, paper)
      for (let k = 0; k < 5; k++) if (q < 0 || k > 3) b.place(q * 0.11, 0.1 + k * 0.045, 0.014, [0, 0, q * 0.15], () => b.box(0, 0, 0, 0.13 - 0.03 * (k % 3), 0.01, 0.004, ink, 0, CLOTH))
    }
    band(b, [[0.02, 0.3, 0.02], [0.05, 0.16, 0.03], [0.03, 0.06, 0.03], [0.08, 0.012, 0.03]], 0.022, 0.004, red)
  },
  gants(b) {
    glove(b, -0.12, 0.14, 0x6b4630, brass)
    glove(b, 0.1, -0.1, 0x6b4630, brass)
  },
  gonds(b) {
    bottle(b, 0x9a6a2c)
    b.place(-0.22, 0, 0, [0, 0, 0.08], () => {
      line(b, [[0, 0], [0, 0.34]], 0.022, iron, METAL, 8)
      for (const [y, q] of [[0.25, -1], [0.17, 1], [0.09, -1]]) b.box(q * 0.055, y, 0, 0.11, 0.06, 0.02, steel, 0.006, METAL)
      b.ball(0, 0.36, 0, 0.032, 0.024, 0.032, iron, METAL, 8)
    })
    drop(b, 0.29, 0.2, 0.017, 0xd9a03a)
  },
  // Le point de gauchère.
  trousse(b) {
    slab(b, [[-0.2, 0], [0.2, 0], [0.21, 0.17], [-0.21, 0.17]], 0.11, 0xe2d6bc)
    b.box(0, 0.165, 0, 0.43, 0.03, 0.125, 0x9a4437, 0.008, CLOTH)
    line(b, arc(0, 0.18, 0.09, 0, PI, 10, 0.9), 0.014, 0x9a4437)
    for (const [x, y, w, h] of [[0, 0.085, 0.09, 0.026], [0, 0.085, 0.026, 0.09]]) b.box(x, y, 0.057, w, h, 0.006, 0x9a4437, 0, CLOTH)
    // Bent the wrong way, unless you are holding it in the other hand.
    line(b, [[-0.14, 0.17], [-0.13, 0.33], [-0.2, 0.43], [-0.28, 0.42]], [0.012, 0.011, 0.008, 0.002], steel, METAL)
  },
  greffe(b) {
    line(b, [[0, 0], [-0.02, 0.14], [0.02, 0.26], [0.1, 0.36], [0.2, 0.42]], [0.045, 0.038, 0.03, 0.02, 0.008], 0x6a4a3a, WOOD, 9)
    line(b, [[0.02, 0.25], [-0.09, 0.36], [-0.2, 0.4]], [0.026, 0.016, 0.006], 0x6a4a3a, WOOD, 7)
    for (let k = 0; k < 4; k++) b.lathe(-0.012 + 0.006 * k, 0.13 + k * 0.03, 0, [[-0.014, 0.046], [0, 0.052], [0.014, 0.046]], tint(linen, 0.9 + 0.05 * (k % 2)), CLOTH, 11)
    for (const q of sides) line(b, [[-0.05, 0.18, 0.03], [-0.13, 0.18 + q * 0.05, 0.03], [-0.15, 0.18 + q * 0.015, 0.03], [-0.05, 0.18, 0.03]], 0.009, linen)
    for (const [x, y] of [[0.2, 0.43], [0.12, 0.33], [-0.2, 0.42], [-0.1, 0.33], [0.05, 0.4]]) plum(b, x, y)
  },
  bottes(b) {
    for (const [x, z, k] of [[-0.12, -0.05, 0.92], [0.1, 0.03, 1]]) {
      slab(b, boot(x, 0.4), 0.09, tint(0x4a3226, k), GLAZE, z)
      b.box(x + 0.03, 0.012, z, 0.23, 0.026, 0.1, 0xc09a50, 0.006, CLOTH)
      b.box(x - 0.02, 0.385, z, 0.125, 0.03, 0.1, leather, 0.006, CLOTH)
      line(b, [[x - 0.09, 0.4, z], [x - 0.115, 0.36, z], [x - 0.085, 0.33, z]], 0.007, leather)
    }
  },
  quittance(b) {
    for (const y of [0.02, 0.4]) {
      line(b, [[-0.17, y], [0.17, y]], 0.026, tint(paper, 0.88), CLOTH, 9)
      for (const q of sides) b.ball(q * 0.185, y, 0, 0.026, 0.03, 0.026, cedar, WOOD, 8)
    }
    slab(b, [[-0.14, 0.02], [0.14, 0.02], [0.14, 0.4], [-0.14, 0.4]], 0.01, paper)
    for (let k = 0; k < 5; k++) b.box(-0.01, 0.33 - k * 0.045, 0.008, 0.2 - 0.03 * (k % 2), 0.014 + 0.012 * (k === 2), 0.004, ink, 0, CLOTH)
    round(b, 0.075, 0.09, 0.034, 0.02, red, CLOTH, 0, 0.008)
    line(b, [[-0.1, 0.1, 0.01], [-0.06, 0.125, 0.01], [-0.02, 0.11, 0.01]], [0.004, 0.008, 0.003], ink)
  },

  // Everybody else's evidence.
  corde: (b) => coil(b),
  huile(b) {
    b.lathe(-0.12, 0, 0, [[0, 0.1], [0.02, 0.11], [0.05, 0.05], [0.09, 0.05], [0.12, 0.11], [0.2, 0.115], [0.24, 0.05], [0.24, 0.02]], 0x8f4e2c, GLAZE, 14)
    line(b, [[-0.02, 0.17], [0.06, 0.22], [0.1, 0.27]], [0.026, 0.018, 0.012], 0x8f4e2c, GLAZE, 7)
    line(b, arc(-0.22, 0.17, 0.055, PI * 0.35, PI * 1.65, 9), 0.011, 0x8f4e2c, GLAZE, 6)
    for (const [x, y, r] of [[0.13, 0.17, 0.024], [0.19, 0.1, 0.03], [0.27, 0.035, 0.036]]) drop(b, x, y, r, 0x2b1a12)
  },
  seau: (b) => bucket(b),
  seauPerce: (b) => bucket(b, true),
  cle: (b) => key(b),
  cleTordue: (b) => key(b, 0.11),
  plume: (b) => quill(b),
  oie: (b) => quill(b, 0xf4efe2),
  gant(b) {
    b.place(0, 0, 0, [0, 0, 0.06], () => {
      slab(b, [[-0.075, 0], [0.075, 0], [0.085, 0.12], [0.08, 0.26], [0.035, 0.34], [-0.035, 0.34], [-0.08, 0.26], [-0.085, 0.12]], 0.06, 0xb84a3a)
      slab(b, [[0.07, 0.09], [0.15, 0.17], [0.16, 0.23], [0.125, 0.245], [0.07, 0.19]], 0.052, 0xb84a3a)
      for (let k = 0; k < 7; k++) b.box(-0.075 + k * 0.025, 0.03, 0.004, 0.016, 0.085, 0.066, k % 2 ? 0xd66a52 : 0x9a3a2c, 0.004, CLOTH)
    })
  },
  piece(b) {
    round(b, 0, 0.19, 0.16, 0.035, brass, GOLD, 0.05)
    line(b, [[0, 0.2, 0.03], [0.02, 0.1, 0.05], [0.12, 0.02, 0.04], [0.24, 0.05], [0.27, 0]], 0.012, red)
    line(b, [[0, 0.2, -0.03], [-0.02, 0.33, -0.04], [-0.1, 0.42], [-0.2, 0.4]], 0.012, red)
  },
  monnaie(b) {
    for (let k = 0; k < 7; k++) b.lathe(0.012 * sin(k * 2), 0.018 + k * 0.034, 0, [[-0.016, 0.02], [-0.016, 0.085], [0, 0.09], [0.016, 0.085], [0.016, 0.02]], k % 3 ? brass : 0xb9823a, GOLD, 16)
    for (const [x, y] of [[0.17, 0.085], [-0.16, 0.085]]) round(b, x, y, 0.085, 0.03, brass, GOLD, 0.03)
  },
  miettes(b) {
    b.lathe(0, 0, 0, [[0, 0.09], [0.015, 0.1], [0.03, 0.2], [0.05, 0.22], [0.045, 0.19], [0.03, 0.05]], linen, GLAZE, 18)
    slab(b, [[-0.13, 0.05], [0, 0.05], [0.03, 0.12], [0.005, 0.16], [0.02, 0.2], [-0.12, 0.16]], 0.1, 0xc98b43)
    for (let k = 0; k < 9; k++) b.ball(0.05 + 0.019 * k, 0.055 + 0.03 * vary(k, 2), 0.04 * sin(k * 2), 0.014, 0.012, 0.014, tint(0xd8a35a, 0.8 + 0.3 * vary(k, 1)), CLOTH, 6)
  },
  bol(b) {
    vessel(b, 0, 0, 0, 0.18, 0.16, 'bowl', indigo, 0x9a6a49, 18, linen)
    line(b, [[-0.05, 0.12], [0.2, 0.36]], [0.006, 0.009], 0x5a1f1c, WOOD)
    line(b, [[-0.02, 0.12, 0.03], [0.24, 0.33, 0.03]], [0.006, 0.009], 0x5a1f1c, WOOD)
  },
  papier(b) {
    slab(b, [[-0.14, 0], [0.13, 0], [0.13, 0.27], [0.05, 0.36], [-0.14, 0.36]], 0.012, paper)
    slab(b, [[0.13, 0.27], [0.05, 0.36], [0.045, 0.265]], 0.016, tint(paper, 0.8), CLOTH, 0.006)
    for (let k = 0; k < 4; k++) b.box(-0.02, 0.23 - k * 0.045, 0.009, 0.19 - 0.04 * (k % 2), 0.011, 0.004, ink, 0, CLOTH)
    round(b, 0.12, 0.06, 0.036, 0.022, red, CLOTH, 0, 0.01)
    for (const q of [0, 1]) band(b, [[0.12, 0.05, 0.01], [0.16 + 0.03 * q, 0.02 + 0.03 * q, 0.01], [0.2 + 0.02 * q, 0.012 + 0.05 * q, 0.01]], 0.018, 0.004, red)
  },
  grains(b) {
    b.lathe(0, 0, 0, [[0, 0.12], [0.03, 0.16], [0.14, 0.17], [0.22, 0.12], [0.26, 0.1], [0.3, 0.13], [0.28, 0.09]], (i, j) => tint(0xcab180, 0.84 + 0.05 * (i % 3) + (j > 4 ? 0.1 : 0)), CLOTH, 14)
    for (let k = 0; k < 16; k++) b.ball(0.16 + 0.012 * k, 0.012 + 0.05 * vary(k, 4) * (1 - k / 18), 0.05 * sin(k * 2.4), 0.016, 0.01, 0.011, tint(0xeedcab, 0.86 + 0.2 * vary(k, 3)), SKIN, 6)
  },
  couteau(b) {
    b.place(0, 0, 0, [0, 0, -0.16], () => {
      slab(b, [[-0.03, 0.16], [0.032, 0.16], [0.036, 0.34], [0, 0.46], [-0.028, 0.38]], 0.014, 0xc3cad2, METAL)
      b.box(0, 0.155, 0, 0.11, 0.022, 0.04, brass, 0.006, METAL)
      line(b, [[0, 0.15], [0, 0.07], [0, 0]], [0.02, 0.026, 0.024], 0x3d2a26, WOOD, 8)
    })
  },
  sandale(b) {
    b.place(0, 0, 0, [0, 0, 0.12], () => {
      slab(b, [[-0.055, 0], [0.055, 0], [0.075, 0.1], [0.065, 0.2], [0.095, 0.32], [0.06, 0.41], [-0.03, 0.42], [-0.085, 0.33], [-0.065, 0.2], [-0.075, 0.1]], 0.03, straw)
      for (const q of sides) line(b, [[0, 0.33, 0.02], [q * 0.05, 0.25, 0.07], [q * 0.075, 0.16, 0.02]], 0.014, indigo, CLOTH, 6)
    })
  },
  tissu(b) {
    line(b, [[-0.27, 0.42], [0.27, 0.42]], 0.012, dark, WOOD)
    slab(b, [[-0.21, 0.06], [-0.1, 0.02], [0.02, 0.07], [0.12, 0.01], [0.2, 0.05], [0.2, 0.43], [-0.21, 0.43]], 0.026, red)
    b.box(0, 0.12, 0.003, 0.4, 0.035, 0.028, linen, 0.004, CLOTH)
  },
  lampe(b) {
    for (const y of [0, 0.31]) b.box(0, y + 0.015, 0, 0.2, 0.03, 0.2, dark, 0.006, WOOD)
    for (const x of sides) for (const z of sides) b.box(x * 0.085, 0.165, z * 0.085, 0.018, 0.28, 0.018, dark, 0.003, WOOD)
    b.box(0, 0.165, 0, 0.15, 0.26, 0.15, 0xffd98c, 0, 24)
    line(b, arc(0, 0.34, 0.075, 0, PI, 9, 1.2), 0.009, iron, METAL)
  },
  outil(b) {
    line(b, [[0, 0], [0.004, 0.3]], [0.02, 0.018], 0xb98a50, WOOD, 7)
    b.box(0.012, 0.34, 0, 0.23, 0.085, 0.08, iron, 0.014, METAL)
    slab(b, [[-0.1, 0.3], [-0.1, 0.38], [-0.19, 0.35]], 0.05, iron, METAL)
  },
  fleur(b) {
    vessel(b, 0, 0, 0, 0.075, 0.17, 'moon', 0x54786a, 0x8f4e2c, 12)
    for (const [x, y] of [[-0.14, 0.34], [0, 0.41], [0.13, 0.32]]) {
      line(b, [[0, 0.15], [x * 0.6, y - 0.09], [x, y]], 0.007, 0x5d7a35, SKIN)
      plum(b, x, y, 0.055)
    }
  },
  livre(b) {
    slab(b, [[-0.13, 0], [0.13, 0], [0.13, 0.36], [-0.13, 0.36]], 0.07, indigo)
    b.box(0.012, 0.18, 0, 0.25, 0.335, 0.055, paper, 0, CLOTH)
    for (const y of [0.08, 0.28]) b.box(-0.115, y, 0, 0.045, 0.02, 0.078, brass, 0.003, METAL)
    b.box(0, 0.23, 0.037, 0.12, 0.07, 0.004, paper, 0, CLOTH)
  },
  fiole: (b) => bottle(b, 0x4f7a6a, false),

  // What the street loses, and nobody asks for.
  moustache(b) {
    for (const q of sides) line(b, [[0, 0.16], [q * 0.07, 0.19], [q * 0.17, 0.12], [q * 0.25, 0.16], [q * 0.26, 0.25]], [0.03, 0.045, 0.034, 0.016, 0.004], 0x4a2f28, CLOTH, 8)
    line(b, [[0, 0], [0, 0.13]], 0.008, brass, METAL)
    b.lathe(0, 0, 0, [[0, 0.07], [0.012, 0.075], [0.02, 0.02]], cedar, WOOD, 12)
  },
  liste(b) {
    sheet(b, 0.15, 0.5, { lines: 7 })
    b.place(0, 0.035, 0, [0, 0, PI / 2], () => b.lathe(0, 0, 0, [[-0.085, 0.034], [0.085, 0.034]], tint(paper, 0.86), CLOTH, 11))
  },
  peigne(b) {
    slab(b, [[-0.19, 0.2], [0.19, 0.2], [0.17, 0.32], [0.08, 0.37], [-0.08, 0.37], [-0.17, 0.32]], 0.03, 0xb86a3a, WOOD)
    for (const x of [-0.17, 0.05]) line(b, [[x, 0.22], [x, 0.02]], [0.015, 0.007], 0xb86a3a, WOOD)
    for (let k = 0; k < 9; k++) if (k !== 0 && k !== 5) b.box(-0.17 + k * 0.043, 0.19, 0, 0.016, 0.03, 0.02, 0x9a5430, 0, WOOD)
  },
  caillou: (b) => b.ball(0, 0.11, 0, 0.18, 0.12, 0.14, (i, j) => tint(0x8b8a86, 0.8 + 0.3 * vary(i, j)), STONE, 12, (p, a, j) => p.multiplyScalar(1 + 0.09 * sin(a * 3 + j))),
  bouchon: (b) => b.lathe(0, 0, 0, [[0, 0.06], [0.01, 0.068], [0.17, 0.085], [0.18, 0.12], [0.26, 0.12], [0.27, 0.1], [0.27, 0.02]], (i, j) => tint(0xc99a62, 0.78 + 0.3 * vary(i, j)), CLOTH, 14),
  dent(b) {
    slab(b, [[-0.1, 0], [-0.045, 0.12], [0, 0.14], [0.045, 0.12], [0.1, 0], [0.12, 0.16], [0.13, 0.28], [0.08, 0.33], [0, 0.3], [-0.08, 0.33], [-0.13, 0.28], [-0.12, 0.16]], 0.07, 0xfffaf0, GLAZE, 0, [0, 0.22])
  },
  poeme(b) {
    sheet(b, 0.24, 0.34, { lines: 5, tone: 0xf3d9d4 })
    for (const q of sides) b.ball(0.09 + q * 0.018, 0.36, 0.01, 0.024, 0.024, 0.012, red, CLOTH, 8)
    slab(b, [[0.09, 0.31], [0.128, 0.36], [0.052, 0.36]], 0.022, red, CLOTH, 0.01)
  },
  grelot(b) {
    b.ball(0, 0.13, 0, 0.13, 0.125, 0.13, brass, GOLD, 16)
    b.box(0, 0.07, 0, 0.2, 0.022, 0.27, 0x3a2412, 0.004, METAL)
    round(b, 0, 0.29, 0.045, 0.02, brass, GOLD, 0.026)
    for (const q of sides) line(b, [[0, 0.32], [q * 0.08, 0.38], [q * 0.12, 0.33], [0, 0.32]], 0.01, red)
  },
  galette(b) {
    slab(b, [...arc(0, 0.04, 0.22, 0, PI, 14), [-0.14, 0.06], [-0.05, 0.025], [0.04, 0.06], [0.13, 0.03]], 0.05, 0xc98b43, CLOTH, 0, [0, 0.13])
    for (let k = 0; k < 7; k++) b.ball(0.14 * cos(0.3 + k * 0.42), 0.08 + 0.1 * sin(0.3 + k * 0.42), 0.026, 0.009, 0.013, 0.004, 0xf4e6c0, SKIN, 6)
  },
  cuillere(b) {
    line(b, [[0.1, 0], [0.07, 0.1], [-0.04, 0.17], [-0.03, 0.27]], [0.016, 0.012, 0.013, 0.011], pale, WOOD, 7)
    b.ball(-0.02, 0.36, 0, 0.07, 0.095, 0.022, pale, WOOD, 12)
  },
  bouton(b) {
    b.skin([0.15, 0.17, 0.17, 0.15].map((r, j) => array(22, (i) => V(r * cos((i * TAU) / 22), 0.19 + r * sin((i * TAU) / 22), [-0.02, -0.01, 0.014, 0.022][j]))), 0x7a3b2c, GLAZE)
    for (const [x0, x1, y0, y1] of [[-0.095, 0.095, 0.24, 0.325], [-0.095, 0.095, 0.055, 0.14], [-0.15, -0.075, 0.14, 0.24], [0.075, 0.15, 0.14, 0.24], [-0.025, 0.025, 0.14, 0.24]]) b.box((x0 + x1) / 2, (y0 + y1) / 2, 0, x1 - x0, y1 - y0 + 0.002, 0.03, 0x8f4a38, 0, GLAZE)
    line(b, [[0.05, 0.19, 0.03], [0.16, 0.1, 0.03], [0.22, 0.02]], 0.008, linen)
  },
  fromage(b) {
    slab(b, [[-0.21, 0], [0.21, 0], [0.21, 0.15], [-0.21, 0.29]], 0.18, 0xe9b949)
    for (const [x, y, r] of [[-0.1, 0.11, 0.04], [0.06, 0.07, 0.03], [0.13, 0.12, 0.018], [-0.16, 0.2, 0.024]]) round(b, x, y, r, 0.186, 0xb97f24, CLOTH)
    line(b, [[-0.12, 0.32], [-0.09, 0.37], [-0.13, 0.41], [-0.1, 0.46]], 0.005, 0x9aa66a)
    line(b, [[0.02, 0.27], [0.05, 0.32], [0.01, 0.37], [0.04, 0.42]], 0.005, 0x9aa66a)
  },
  chaussette(b) {
    slab(b, [[-0.1, 0], [0.12, 0], [0.17, 0.04], [0.15, 0.1], [0.05, 0.15], [0.05, 0.4], [-0.08, 0.4], [-0.09, 0.16], [-0.13, 0.07]], 0.085, 0x6f8a5a, CLOTH, 0, [-0.02, 0.13])
    for (const y of [0.24, 0.31]) b.box(-0.015, y, 0, 0.142, 0.03, 0.092, linen, 0.003, CLOTH)
    round(b, 0.12, 0.05, 0.022, 0.09, 0xecb890, SKIN)
  },
  radis(b) {
    b.lathe(0, 0, 0, [[0, 0.003], [0.08, 0.018], [0.16, 0.06], [0.24, 0.085], [0.29, 0.06], [0.31, 0.02]], (_, j) => tint(0xe7a0b4, 0.8 + 0.06 * j), SKIN, 12)
    for (let k = 0; k < 4; k++) slab(b, [[-0.01, 0.3], [0.01, 0.3], [0.05 * (k - 1.5) + 0.035, 0.42], [0.06 * (k - 1.5), 0.48], [0.05 * (k - 1.5) - 0.03, 0.42]], 0.008, tint(0x6d8a3a, 0.8 + 0.1 * k), SKIN, 0.01 * k)
  },
  hareng(b) {
    b.place(0, 0.24, 0, [0, 0, 0.42], () => fish(b, 0.46, 0.13, [0x4a6a7a, 0xc8d4d8, 0xeef2ee, 0x3a5562]))
    line(b, [[-0.02, 0.35], [0.03, 0.12]], 0.008, straw)
  },
  baume(b) {
    b.lathe(0, 0, 0, [[0, 0.11], [0.02, 0.13], [0.13, 0.13], [0.15, 0.115], [0.155, 0.14], [0.2, 0.14], [0.21, 0.12], [0.21, 0.02]], (_, j) => (j > 3 ? brass : 0xe8e2d0), GLAZE, 16)
    b.ball(0, 0.235, 0, 0.03, 0.026, 0.03, brass, METAL, 8)
    b.box(0, 0.08, 0.128, 0.11, 0.06, 0.008, red, 0.002, CLOTH)
  },
  oeuf(b) {
    b.lathe(0, 0, 0, [[0, 0.07], [0.02, 0.085], [0.07, 0.05], [0.09, 0.08], [0.1, 0.09]], cedar, WOOD, 14)
    b.ball(0, 0.22, 0, 0.115, 0.15, 0.115, 0xf0e6d0, GLAZE, 16)
    line(b, [[-0.06, 0.29, 0.09], [-0.02, 0.24, 0.115], [0.02, 0.28, 0.11], [0.07, 0.24, 0.09]], 0.004, 0x6b5c4c)
  },
  pochette(b) {
    b.lathe(0, 0, 0, [[0, 0.1], [0.03, 0.15], [0.12, 0.17], [0.21, 0.11], [0.25, 0.05], [0.27, 0.06], [0.32, 0.1], [0.31, 0.06]], (i, j) => tint(0x8f6b8e, 0.82 + 0.08 * (i % 3) + (j > 4 ? 0.12 : 0)), CLOTH, 14, (p, a, j) => {
      const k = 1 + (j < 4 ? 0.04 : 0.14) * sin(a * 6)
      p.x *= k
      p.z *= k
    })
    b.lathe(0, 0.24, 0, [[0, 0.056], [0.012, 0.064], [0.024, 0.056]], brass, CLOTH, 8)
    b.place(0.1, 0.13, 0.13, [-0.1, 0.5, 0.1], () => b.box(0, 0, 0, 0.09, 0.12, 0.008, 0xf6ecd2, 0.002, CLOTH))
  },
}

// The writer names clues freely. The first word that matches picks the model:
// the exact things of the story first, then families, then a sealed pouch.
const words = [
  [/sangle|harnais|ceinture/i, 'sangle'], [/ficelle à monnaie|collier/i, 'collier'], [/chardon/i, 'chardons'], [/ourlet/i, 'ourlet'], [/moitié de dessin/i, 'dessin'], [/bobine/i, 'bobine'],
  [/craie/i, 'craie'], [/trousse/i, 'trousse'], [/sacoche|besace|\bsac\b/i, 'sacoche'], [/ticket/i, 'ticket'], [/mousse|savon/i, 'mousse'], [/bout de fil|aiguille|épingle/i, 'fil'], [/taie|drap|oreiller/i, 'taie'],
  [/maillon|chaîne|anneau/i, 'maillon'], [/journal|registre/i, 'journal'], [/gants/i, 'gants'], [/gond|charnière/i, 'gonds'], [/prunier|greffe|arbre|branche/i, 'greffe'], [/botte/i, 'bottes'], [/quittance|rouleau|parchemin/i, 'quittance'],
  [/moustache/i, 'moustache'], [/liste/i, 'liste'], [/peigne/i, 'peigne'], [/caillou|pierre/i, 'caillou'], [/bouchon/i, 'bouchon'], [/\bdent/i, 'dent'], [/poème/i, 'poeme'], [/grelot|cloch/i, 'grelot'], [/galette|gâteau|biscuit/i, 'galette'],
  [/cuillère|louche/i, 'cuillere'], [/bouton/i, 'bouton'], [/fromage/i, 'fromage'], [/chaussette/i, 'chaussette'], [/radis|navet|carotte/i, 'radis'], [/hareng|poisson|arête/i, 'hareng'], [/baume|onguent|pot\b/i, 'baume'], [/œuf/i, 'oeuf'],
  [/seau percé/i, 'seauPerce'], [/seau|baquet|bassine/i, 'seau'], [/clé tordue/i, 'cleTordue'], [/clé|clef|cadenas|serrure/i, 'cle'], [/plume d’oie/i, 'oie'], [/plume|cheveu|poil|duvet/i, 'plume'], [/gant/i, 'gant'], [/pièce percée/i, 'piece'],
  [/monnaie|pièce|ryô|bourse|argent/i, 'monnaie'], [/miette/i, 'miettes'], [/cord|fil\b|ficel|nœud|câble|lacet/i, 'corde'], [/huile|tache|flaque|goutte/i, 'huile'], [/encre|fiole|flacon|bouteille/i, 'fiole'], [/bol|tasse|coupe|assiette|écuelle/i, 'bol'],
  [/papier|lettre|billet|page|plan|carte|message|reçu|dessin/i, 'papier'], [/carnet|livre|cahier/i, 'livre'], [/grain|noyau|riz|sel\b|poudre|sable/i, 'grains'], [/couteau|lame|ciseau|dague|scie|rasoir/i, 'couteau'],
  [/sandale|chaussure|socque|semelle|empreinte|\bpas (de|dans|sur)|trace/i, 'sandale'], [/tissu|foulard|manche|mouchoir|chiffon|écharpe|ruban|étoffe|linge|bandeau|serviette/i, 'tissu'], [/lampe|bougie|lanterne|mèche|torche|allumette/i, 'lampe'],
  [/marteau|outil|pioche|burin|pelle|levier|clou/i, 'outil'], [/fleur|bouquet|herbe|graminée/i, 'fleur'],
]
export const kindOf = (name) => words.find(([word]) => word.test(name))?.[1] ?? 'pochette'
export const clueShape = (name) => things[kindOf(name)]

// ------------------------------------------------- what everybody argues about
// It waits on the listening table from the first image. Three hands high.
export const disputes = {
  robe(b) {
    b.lathe(0, 0, 0, [[0, 0.13], [0.02, 0.14], [0.035, 0.03]], cedar, WOOD, 14)
    line(b, [[0, 0.02], [0, 0.66]], 0.014, cedar, WOOD, 7)
    b.lathe(0, 0.1, 0, [[0, 0.24], [0.012, 0.25], [0.16, 0.17], [0.3, 0.085], [0.34, 0.075], [0.44, 0.1], [0.5, 0.085], [0.52, 0.04]], (i, j) => tint(0xfffaf0, 0.9 + 0.08 * (i % 2) + (j === 4 ? -0.1 : 0)), CLOTH, 20, (p, a, j) => {
      const k = 1 + (j < 3 ? 0.07 : 0) * sin(a * 9)
      p.x *= k
      p.z *= k * (j > 3 ? 0.62 : 0.85)
    })
    for (const q of sides) line(b, [[q * 0.08, 0.58], [q * 0.17, 0.5], [q * 0.2, 0.36]], [0.035, 0.036, 0.05], 0xfffaf0, CLOTH, 8)
    // No name on the label, and the hem already dirty.
    b.box(0.13, 0.2, 0.17, 0.05, 0.075, 0.004, paper, 0, CLOTH)
    for (let k = 0; k < 7; k++) b.ball(-0.18 + k * 0.06, 0.112, 0.19 - 0.06 * Math.abs(k - 3) * 0.6, 0.016, 0.01, 0.01, 0xa88a62, CLOTH, 5)
  },
  tapis(b) {
    for (const x of sides) line(b, [[x * 0.33, 0], [x * 0.33, 0.52]], 0.016, cedar, WOOD, 7), b.box(x * 0.33, 0.012, 0, 0.07, 0.024, 0.2, dark, 0.004, WOOD)
    line(b, [[-0.36, 0.5], [0.36, 0.5]], 0.014, dark, WOOD, 7)
    slab(b, [[-0.29, 0.07], [0.29, 0.07], [0.29, 0.5], [-0.29, 0.5]], 0.018, 0xd8bb84)
    for (const y of [0.1, 0.45]) b.box(0, y, 0.002, 0.58, 0.03, 0.02, indigo, 0, CLOTH)
    for (let k = -1; k < 2; k++) {
      b.box(k * 0.17, 0.28, 0.011, 0.12, 0.03, 0.006, 0x3f86b0, 0, CLOTH)
      b.box(k * 0.17, 0.28, 0.011, 0.03, 0.17, 0.006, 0x3f86b0, 0, CLOTH)
    }
    for (let k = 0; k < 17; k++) line(b, [[-0.28 + k * 0.035, 0.07], [-0.28 + k * 0.035, 0.03]], 0.005, linen, CLOTH, 4)
  },
  // A cushion, and the place where the marble is not.
  bille(b) {
    b.box(0, 0.06, 0, 0.4, 0.11, 0.32, 0x6a2f4a, 0.045, CLOTH)
    b.lathe(0, 0.112, 0, [[0, 0.085], [0.012, 0.08], [0.004, 0.05], [-0.012, 0.001]], 0x4d1f35, CLOTH, 16)
    for (const x of sides) for (const z of sides) b.ball(x * 0.19, 0.06, z * 0.15, 0.022, 0.022, 0.022, brass, CLOTH, 7)
    b.place(0.12, 0.13, 0.13, [-0.5, 0, 0.1], () => b.box(0, 0, 0, 0.13, 0.075, 0.006, paper, 0, CLOTH))
  },
  moustache(b) {
    b.lathe(0, 0, 0, [[0, 0.13], [0.02, 0.14], [0.03, 0.05], [0.2, 0.03], [0.24, 0.12]], cedar, WOOD, 14)
    b.box(0, 0.28, 0, 0.34, 0.1, 0.2, 0x8a2f2a, 0.04, CLOTH)
    line(b, [[0.01, 0.36], [0.06, 0.39], [0.13, 0.36], [0.19, 0.4], [0.19, 0.47]], [0.022, 0.032, 0.022, 0.011, 0.003], 0x2a2024, CLOTH, 8)
    // The other half, as a chalk line on the velvet.
    for (let k = 0; k < 5; k++) b.box(-0.04 - k * 0.032, 0.345 + 0.018 * sin(k * 1.2), 0.095, 0.018, 0.006, 0.004, chalk, 0, CLOTH)
  },
  chaine(b) {
    for (const q of sides) timber(b, V(q * 0.2, 0, 0.08), V(q * 0.16, 0.34, 0), 0.03, 0.03, dark), timber(b, V(q * 0.2, 0, -0.08), V(q * 0.16, 0.34, 0), 0.03, 0.03, dark)
    b.place(0, 0.3, 0, [0, 0, PI / 2], () => b.lathe(0, 0, 0, [[-0.2, 0.02], [-0.13, 0.02], [-0.13, 0.08], [-0.12, 0.05], [0.12, 0.05], [0.13, 0.08], [0.13, 0.02], [0.2, 0.02]], iron, METAL, 12))
    line(b, [[0.2, 0.3], [0.24, 0.3], [0.24, 0.41]], 0.014, cedar, WOOD, 6)
    for (let k = 0; k < 6; k++) b.place(0.05, 0.25 - k * 0.043, 0.06 + 0.012 * k, [0, k % 2 ? PI / 2 : 0, 0], () => b.ring(0, 0, 0, 0.019, 0.027, 0.007, k === 3 ? 0xc4ccd4 : 0x8a4a2e, METAL, 12, 5))
  },
  main(b) {
    b.lathe(0, 0, 0, [[0, 0.1], [0.02, 0.11], [0.03, 0.03], [0.1, 0.02]], cedar, WOOD, 14)
    round(b, 0, 0.3, 0.2, 0.03, pale, WOOD, 0.175)
    round(b, 0, 0.3, 0.18, 0.012, linen, CLOTH)
    // Eleven stitches, all leaning the way nobody is taught.
    for (let k = 0; k < 11; k++) b.place(-0.12 + k * 0.024, 0.3 + 0.03 * sin(k * 0.6), 0.01, [0, 0, 0.7], () => b.box(0, 0, 0, 0.007, 0.05, 0.005, 0x9a2f2a, 0, CLOTH))
    line(b, [[0.12, 0.3, 0.02], [0.17, 0.2, 0.05], [0.2, 0.08, 0.07]], 0.004, 0x9a2f2a)
    line(b, [[0.2, 0.09, 0.07], [0.215, 0.01, 0.08]], [0.006, 0.002], steel, METAL)
  },
  defaut: (b) => things.pochette(b),
}
