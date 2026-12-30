// The counters of the story, one for each shop, each with its own goods. The
// customer comes from -z, the seller stands at +z. Built when the hero comes
// near, freed when they leave.
import { Batch, V, WOOD, CLOTH, METAL, GOLD, LIGHT, STONE, TAU, PI, sin, cos, tint } from '../../geo.js'
import { GLAZE, vessel, teapot, paperLamp, bolt, tub, dried, vary } from '../../stallWares.js'

const top = 0.93, paper = 0xf4e7c8, straw = 0xcfa861, iron = 0x4b5058, steel = 0x9aa3ab, bronze = 0xb98a45, ink = 0x2a2530
const row = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))

// ------------------------------------------------------------------- furniture
function bench(b, { wood, cloth, trim }) {
  const dark = tint(wood, 0.72), pale = tint(wood, 1.16)
  for (const x of [-1.04, 1.04]) for (const z of [-0.27, 0.27]) b.box(x, 0.43, z, 0.09, 0.86, 0.09, dark, 0.012, WOOD)
  // Boards of unequal width, never the same shade twice in a row.
  let x = -0.995
  for (let i = 0; x < 0.99; i++) {
    const w = Math.min(0.995 - x, 0.21 + 0.09 * vary(i, 3)), c = tint(wood, 0.88 + 0.22 * vary(i, 7))
    b.box(x + w / 2, 0.44, -0.262, w - 0.008, 0.68, 0.032, c, 0.006, WOOD)
    x += w
  }
  // Behind them, a dark lining: no daylight between two boards nor under the top.
  b.box(0, 0.47, -0.235, 2.06, 0.8, 0.02, tint(wood, 0.45), 0, WOOD)
  for (const s of [-1, 1]) b.box(1.03 * s, 0.84, 0, 0.05, 0.09, 0.56, dark, 0.006, WOOD)
  for (const [y, h] of [[0.09, 0.075], [0.835, 0.1]]) b.box(0, y, -0.285, 2.08, h, 0.034, dark, 0.008, WOOD)
  for (const s of [-1, 1]) b.box(1.035 * s, 0.44, 0, 0.03, 0.68, 0.5, tint(wood, 0.94), 0.006, WOOD)
  b.box(0, 0.36, 0.03, 2.02, 0.026, 0.5, dark, 0.004, WOOD)
  // The top is two planks, worn pale where people lean.
  b.box(0, top - 0.026, -0.17, 2.36, 0.052, 0.36, pale, 0.014, WOOD)
  b.box(0, top - 0.026, 0.195, 2.36, 0.052, 0.36, tint(pale, 0.93), 0.014, WOOD)
  for (const s of [-1, 1]) b.box(1.09 * s, top - 0.062, 0.01, 0.055, 0.03, 0.7, dark, 0.006, WOOD)
  // A runner of dyed cloth falls over the front, in slow folds.
  const fold = (u, v) => V((u - 0.5) * 1.18, top + 0.006 - v, -0.352 - 0.016 * v * (1 + sin(u * TAU * 3.5)) - 0.012 * v)
  const cols = 22, band = (from, to, c) => b.skin([from, (from + to) / 2, to].map((v) => row(cols, (i) => fold(i / (cols - 1), v))).reverse(), c, CLOTH, true, false)
  band(0.0, 0.33, cloth); band(0.33, 0.37, trim); band(0.37, 0.415, cloth); band(0.415, 0.44, trim)
  b.box(0, top + 0.004, -0.06, 1.18, 0.008, 0.6, cloth, 0, CLOTH)
}
// Two posts, a ridge and a striped cloth that sags between its poles.
const lantern = (b, x, y, z, lamp, dark, trim) => {
  b.pipe([V(x, y, z), V(x, y - 0.13, z)], 0.006, ink, CLOTH, 4)
  b.place(x, y - 0.28, z, 0, () => paperLamp(b, lamp, dark, trim, 12), 0.4)
}
function roof(b, { wood, cloth, trim, lamp }) {
  const dark = tint(wood, 0.66), high = 2.52
  for (const s of [-1, 1]) {
    b.box(1.21 * s, high / 2, 0.3, 0.085, high, 0.085, dark, 0.012, WOOD)
    b.box(1.21 * s, 0.05, 0.3, 0.17, 0.1, 0.17, 0x77746d, 0.02, STONE)
    b.pipe([V(1.21 * s, 1.86, 0.3), V(1.21 * s, 2.24, -0.36)], 0.026, dark, WOOD, 6)
    b.pipe([V(1.21 * s, high - 0.02, 0.86), V(1.21 * s, 2.2, -1.0)], 0.03, dark, WOOD, 6)
  }
  for (const [y, z] of [[high + 0.0, 0.8], [2.4, 0.18], [2.23, -0.94]]) b.pipe([V(-1.4, y, z), V(1.4, y, z)], 0.028, tint(wood, 0.85), WOOD, 7)
  const n = 9, sheet = (u, t) => V((u - 0.5) * 2.86, high + 0.045 - 0.31 * t - 0.055 * sin(t * PI) - 0.02 * sin(u * TAU * n) ** 2, 0.84 - 1.84 * t)
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? trim : cloth, at = (k, t) => sheet((i + k / 3) / n, t)
    // Seen from both sides: the customer looks at the lining.
    const rows = [0, 0.25, 0.5, 0.75, 1].map((t) => row(4, (k) => at(k, t)))
    b.skin(rows, c, CLOTH, true, false)
    b.skin(rows.map((r) => r.map((p) => p.clone().setY(p.y - 0.012))).reverse(), tint(c, 0.8), CLOTH, true, false)
    const lip = row(7, (k) => at(k / 2, 1)), fall = (d) => lip.map((p, k) => V(p.x, p.y - d * (0.6 + 0.4 * sin((k * PI) / 6)), p.z - 0.02 - 0.05 * d))
    for (const [from, to, shade] of [[0, 0.15, c], [0.15, 0.185, i % 2 ? cloth : trim]]) {
      b.skin([fall(to), fall(from)], shade, CLOTH, true, false)
      b.skin([fall(from), fall(to)].map((r) => r.map((p) => p.clone().setZ(p.z + 0.01))), tint(shade, 0.82), CLOTH, true, false)
    }
  }
  for (const s of [-1, 1]) lantern(b, 1.31 * s, 2.23, -0.94, lamp, dark, trim)
}
// The upturned umbrella: it rests on a frame and gathers the rain.
function upturned(b, { wood, cloth, trim, lamp }) {
  const dark = tint(wood, 0.66)
  for (const s of [-1, 1]) {
    b.box(1.21 * s, 1.16, 0.3, 0.085, 2.32, 0.085, dark, 0.012, WOOD)
    b.box(1.21 * s, 0.05, 0.3, 0.17, 0.1, 0.17, 0x77746d, 0.02, STONE)
    b.pipe([V(1.21 * s, 2.28, 0.7), V(1.21 * s, 2.28, -0.98)], 0.03, dark, WOOD, 6)
    lantern(b, 1.21 * s, 2.26, -0.92, lamp, dark, trim)
  }
  for (const z of [-0.34, 0.3]) b.pipe([V(-1.36, 2.33, z), V(1.36, 2.33, z)], 0.03, tint(wood, 0.85), WOOD, 7)
  umbrella(b, 0, 2.97, -0.02, 1.5, cloth, trim, -1)
  // The leak, on the left of whoever sells.
  b.pipe([V(0.9, 2.42, 0.02), V(0.9, 2.2, 0.02)], [0.03, 0.012], 0xb98a45, METAL, 8)
}

// ----------------------------------------------------------------------- goods
const bowl = (b, x, z, c, y = top, r = 0.078) => vessel(b, x, y, z, r, r * 0.86, 'bowl', c, 0x6b4634, 14)
const cup = (b, x, z, c, y = top) => vessel(b, x, y, z, 0.036, 0.062, 'cup', c, 0x7a4a34, 10)
function tray(b, x, z, w, d, c = 0x7a5233, y = top) {
  b.box(x, y + 0.01, z, w, 0.018, d, c, 0.004, WOOD)
  for (const s of [-1, 1]) {
    b.box(x + (s * w) / 2, y + 0.026, z, 0.014, 0.05, d + 0.014, tint(c, 0.82), 0.003, WOOD)
    b.box(x, y + 0.026, z + (s * d) / 2, w, 0.05, 0.014, tint(c, 0.82), 0.003, WOOD)
  }
}
// Balls piled the way a seller does it: a square layer, then one less each time.
function pile(b, x, z, n, r, paint, squash = 1, y = top + 0.02) {
  for (let k = n, h = y + r * squash; k > 0; k--, h += r * 1.45 * squash)
    for (let i = 0; i < k; i++) for (let j = 0; j < k; j++)
      b.ball(x + (i - (k - 1) / 2) * r * 2.02, h, z + (j - (k - 1) / 2) * r * 2.02, r, r * squash, r, paint(i + 3 * j + 7 * k), GLAZE, 8)
}
function riceBall(b, x, z, turn, y = top + 0.02) {
  const edge = (a, k) => { const r = k * (0.047 + 0.011 * cos(3 * a)); return [r * sin(a), 0.046 + r * cos(a)] }
  b.place(x, y, z, turn, () => {
    b.skin([[-0.028, 0.02], [-0.026, 0.82], [-0.014, 1], [0.014, 1], [0.026, 0.82], [0.028, 0.02]].map(([d, k]) => row(18, (i) => { const [u, v] = edge((-i * TAU) / 18, k); return V(u, v, d) })), 0xf7f2e4, CLOTH)
    b.box(0, 0.026, 0, 0.036, 0.046, 0.061, 0x24382d, 0.004, CLOTH)
  })
}
function steamer(b, x, z, levels, y = top) {
  for (let i = 0; i < levels; i++) b.lathe(x, y + i * 0.1, z, [[0, 0.168], [0.012, 0.176], [0.03, 0.17], [0.07, 0.17], [0.088, 0.176], [0.098, 0.168]], (_, j) => tint(straw, j % 2 ? 0.86 : 1.05), WOOD, 18)
  b.lathe(x, y + levels * 0.1, z, [[0, 0.178], [0.02, 0.18], [0.045, 0.13], [0.056, 0.03], [0.075, 0.03], [0.082, 0.014]], (_, j) => tint(straw, 0.92 + 0.06 * (j % 2)), WOOD, 18)
}
function pot(b, x, z, r, c, soup, lid = false, y = top) {
  b.lathe(x, y, z, [[0, r * 0.7], [r * 0.12, r * 0.94], [r * 0.55, r * 1.03], [r * 0.98, r], [r * 1.02, r * 1.06], [r * 1.07, r * 1.06], [r * 1.07, r * 0.95], [r * 0.9, r * 0.93]], (_, j) => (j > 6 ? soup : j > 3 ? tint(c, 1.25) : c), METAL, 20)
  for (const s of [-1, 1]) b.pipe([V(x + s * r, y + r * 0.72, z - 0.05), V(x + s * r * 1.22, y + r * 0.78, z), V(x + s * r, y + r * 0.72, z + 0.05)], 0.011, tint(c, 0.8), METAL, 6)
  if (lid) b.lathe(x, y + r * 1.06, z, [[0, r * 1.08], [0.018, r * 1.09], [r * 0.16, r * 0.72], [r * 0.24, r * 0.2], [r * 0.3, r * 0.1], [r * 0.42, r * 0.16], [r * 0.48, r * 0.06]], (_, j) => (j > 3 ? 0x5a3524 : tint(c, 1.1)), METAL, 20)
  else {
    b.lathe(x, y + r * 0.9, z, [[0, r * 0.94], [0.004, 0.001]], soup, GLAZE, 18)
    b.pipe([V(x + 0.05, y + r * 0.9, z), V(x + r * 0.75, y + r * 1.7, z + 0.09)], 0.011, 0x8b5a35, WOOD, 6)
  }
}
const cone = (b, x, y, z, r, h, c, tilt = 0) => b.place(x, y, z, [tilt, 0, 0], () => b.lathe(0, 0, 0, row(8, (i) => [h * (1 - i / 7), 0.004 + (r * i) / 7]).reverse(), (_, j) => tint(c, j % 2 ? 0.86 : 1.06), WOOD, 22))
function folded(b, x, z, w, d, colours, y = top) {
  colours.forEach((c, i) => {
    b.box(x + 0.006 * sin(i * 5), y + 0.022 + i * 0.044, z, w - 0.012 * (i % 2), 0.04, d, c, 0.015, CLOTH)
    b.box(x, y + 0.022 + i * 0.044, z - d / 2 - 0.001, w * 0.94, 0.007, 0.006, tint(c, 0.72), 0, CLOTH)
  })
}
function boots(b, x, z, c, y = top, turn = 0) {
  b.place(x, y, z, turn, () => {
    for (const s of [-1, 1]) {
      b.lathe(0.062 * s, 0.045, 0.02, [[0, 0.043, 0.05], [0.07, 0.04, 0.046], [0.17, 0.047, 0.052], [0.175, 0.052, 0.057], [0.2, 0.052, 0.057], [0.2, 0.042, 0.047], [0.15, 0.036, 0.04]], (_, j) => (j > 2 && j < 5 ? tint(c, 1.35) : j > 5 ? ink : c), CLOTH, 12)
      b.ball(0.062 * s, 0.036, -0.045, 0.044, 0.036, 0.09, c, CLOTH, 10)
      b.box(0.062 * s, 0.009, -0.03, 0.08, 0.018, 0.2, 0x2b211c, 0.008, CLOTH)
    }
  })
}
function helmet(b, x, z, c, y = top) {
  b.lathe(x, y, z, [[0, 0.155, 0.165], [0.012, 0.158, 0.168], [0.02, 0.13, 0.14], [0.075, 0.125, 0.135], [0.12, 0.09, 0.1], [0.145, 0.035, 0.04], [0.15, 0.001]], (_, j) => (j < 2 ? tint(c, 0.75) : c), METAL, 18)
  b.lathe(x, y + 0.07, z - 0.128, [[-0.026, 0.02, 0.012], [0, 0.032, 0.02], [0.026, 0.02, 0.012]], 0xffd98a, LIGHT, 10)
}
function jar(b, x, z, fill, y = top, r = 0.066) {
  vessel(b, x, y, z, r, 0.17, 'storage', 0xb8cfc9, 0x9fb8b2, 14)
  for (let i = 0; i < 9; i++) b.ball(x + r * 0.36 * cos(i * 2.4), y + 0.158 + 0.012 * (i % 3), z + r * 0.36 * sin(i * 2.4), 0.02, 0.018, 0.02, fill[i % fill.length], GLAZE, 6)
}
function rope(b, x, z, y = top) {
  b.pipe(row(74, (i) => V(x + (0.13 - 0.0004 * i) * cos(i * 0.36), y + 0.018 + i * 0.0014, z + (0.13 - 0.0004 * i) * sin(i * 0.36))), 0.015, 0xb99a68, CLOTH, 6)
}
function gourd(b, x, y, z, r, c) {
  b.lathe(x, y, z, [[0, 0.01], [r * 0.15, r * 0.6], [r * 0.8, r], [r * 1.5, r * 0.62], [r * 1.8, r * 0.42], [r * 2.2, r * 0.6], [r * 2.7, r * 0.34], [r * 2.9, r * 0.15], [r * 3.1, r * 0.17]], (_, j) => (j > 6 ? 0x6a3f28 : tint(c, 1 + 0.05 * (j % 2))), GLAZE, 14)
  b.ring(x, y + r * 1.8, z, r * 0.46, 0.001, 0.006, 0x9c4632, CLOTH, 12, 4)
}
function bun(b, x, z, c, y = top + 0.02, r = 0.055) {
  b.lathe(x, y, z, [[0, r * 0.8], [r * 0.25, r], [r * 0.62, r * 0.86], [r * 0.9, r * 0.44], [r, 0.002]], (_, j) => tint(c, 1.06 - 0.05 * j), CLOTH, 12)
}
function anvil(b, x, z, y = top) {
  b.box(x, y + 0.03, z, 0.24, 0.06, 0.17, 0x5a3a26, 0.012, WOOD)
  b.box(x, y + 0.095, z, 0.15, 0.075, 0.1, iron, 0.014, METAL)
  b.box(x, y + 0.165, z, 0.27, 0.07, 0.12, tint(iron, 1.12), 0.012, METAL)
  b.box(x, y + 0.203, z, 0.26, 0.008, 0.11, steel, 0.002, METAL)
  b.place(x + 0.13, y + 0.172, z, [0, 0, -PI / 2], () => b.lathe(0, 0, 0, [[0, 0.048], [0.07, 0.036], [0.15, 0.006]], tint(iron, 1.12), METAL, 12))
}
function hammer(b, x, y, z, turn, k = 1, lying = true) {
  b.place(x, y, z, [0, turn, lying ? PI / 2 : PI], () => {
    b.pipe([V(0, -0.17 * k, 0), V(0, 0.15 * k, 0)], 0.013, 0x8b5a35, WOOD, 7)
    b.box(0, 0.16 * k, 0, 0.12 * k, 0.062 * k, 0.062 * k, steel, 0.01, METAL)
  })
}
// A row of things hung from the front pole.
const hang = (b, x, y, fn) => {
  b.pipe([V(x, 2.23, -0.9), V(x, y, -0.9)], 0.005, ink, CLOTH, 4)
  b.place(x, y, -0.9, 0, () => fn(b))
}
function ribbon(b, c, l, k, w = 0.026) {
  const rows = row(9, (i) => [-1, 1].map((s) => V(s * w + 0.03 * sin((i / 8) * 5 + k), (-l * i) / 8, 0.035 * sin((i / 8) * 7 + k * 2))))
  b.skin(rows, c, CLOTH, true, false)
  b.skin([...rows].reverse().map((r) => r.map((p) => p.clone().setZ(p.z + 0.004))), tint(c, 0.86), CLOTH, true, false)
}
function umbrella(b, x, y, z, r, c, trim, flip = 1) {
  const n = 12, bone = (i, t) => { const a = (i * TAU) / n; return V(x + r * t * sin(a), y + flip * r * (0.42 - 0.5 * t * t), z + r * t * cos(a)) }
  for (let i = 0; i < n; i++) {
    const rows = [0.03, 0.35, 0.7, 0.92, 1].map((t) => [bone(i, t), bone(i + 0.5, t).setY(bone(i, t).y - flip * 0.02 * t), bone(i + 1, t)])
    for (const back of [0, 1]) b.skin(back ? [...rows].reverse().map((line) => line.map((p) => p.clone().setY(p.y - 0.014))) : rows, (_, j) => tint((back ? 4 - j : j) > 2 ? trim : c, back ? 0.86 : 1), CLOTH, true, false)
    b.pipe([bone(i, 0.03), bone(i, 0.6), bone(i, 1)], 0.006, 0x7b5230, WOOD, 4)
  }
  b.pipe([V(x, y + flip * r * 0.5, z), V(x, y - flip * r * 0.72, z)], 0.014, 0x5c3a26, WOOD, 7)
}

const goods = {
  'konoha.atelier'(b) {
    for (const [i, c] of [0x2b4f78, 0xb84030, 0x6f8a5e, 0xd2922f, 0x6c3b56].entries()) bolt(b, -0.92 + 0.135 * (i % 3) + (i > 2 ? 0.068 : 0), top + 0.064 + (i > 2 ? 0.112 : 0), 0.02, 0.064, 0.56, c, tint(c, 1.5))
    folded(b, -0.22, 0.1, 0.32, 0.26, [0x3d7270, 0xe2d3b1, 0x9c4632, 0x44587e])
    b.ball(0.12, top + 0.045, -0.12, 0.06, 0.045, 0.06, 0xb84030, CLOTH, 12)
    for (let i = 0; i < 7; i++) b.pipe([V(0.12 + 0.03 * cos(i * 0.9), top + 0.075, -0.12 + 0.03 * sin(i * 0.9)), V(0.12 + 0.06 * cos(i * 0.9), top + 0.14, -0.12 + 0.06 * sin(i * 0.9))], 0.0028, i % 2 ? 0xe9d9a8 : steel, METAL, 4)
    boots(b, 0.5, 0.08, 0x7a4d30, top, 0.4)
    cone(b, 0.9, top, 0.02, 0.21, 0.15, straw)
    cone(b, 0.9, top + 0.045, 0.02, 0.21, 0.15, tint(straw, 1.07))
    hang(b, -0.62, 1.98, () => cone(b, 0, -0.06, 0, 0.2, 0.14, straw, -1.25))
    for (const [i, c] of [0xb84030, 0xf0e8d6, 0x3d7270, 0xd2922f].entries()) hang(b, -0.16 + 0.13 * i, 2.18, () => ribbon(b, c, 0.4 + 0.07 * (i % 2), i, 0.045))
    hang(b, 0.66, 1.98, () => cone(b, 0, -0.06, 0, 0.2, 0.14, tint(straw, 0.9), -1.25))
  },
  'konoha.cuisine'(b) {
    pot(b, -0.78, 0.06, 0.21, 0x3c3f45, 0xc98a45)
    row(4, (i) => bowl(b, -0.36, 0.12, i % 2 ? 0x24507a : 0xf0e8d6, top + i * 0.032))
    bowl(b, -0.14, -0.14, 0x24507a); b.ball(-0.14, top + 0.056, -0.14, 0.062, 0.022, 0.062, 0xd9a45c, GLAZE, 10)
    tray(b, 0.28, 0, 0.46, 0.32)
    for (let i = 0; i < 6; i++) riceBall(b, 0.13 + 0.15 * (i % 3), -0.08 + 0.15 * Math.floor(i / 3), 0.15 * sin(i * 3))
    teapot(b, 0.75, top, 0.06, 0.09, 0x86ab95, 0.6)
    for (let i = 0; i < 3; i++) cup(b, 0.68 + 0.12 * i, -0.18, 0x86ab95)
  },
  'suna.atelier'(b) {
    const glass = [0x3fa7a0, 0xd97b3a, 0x6a6fc0, 0xe0b94a, 0xb5475a]
    glass.forEach((c, i) => vessel(b, -0.92 + i * 0.17, top, 0.1 - 0.13 * (i % 2), 0.066, 0.2 + 0.07 * ((i * 2) % 3), ['vase', 'bottle', 'moon', 'bottle', 'vase'][i], c, tint(c, 0.7), 16, tint(c, 0.5)))
    tray(b, 0.12, -0.08, 0.34, 0.24)
    for (let i = 0; i < 24; i++) b.ball(-0.01 + 0.052 * (i % 6), top + 0.038, -0.16 + 0.052 * Math.floor(i / 6), 0.02, 0.02, 0.02, glass[(i * 3) % 5], GLAZE, 8)
    gourd(b, 0.46, top, 0.1, 0.075, 0xc98f4a); gourd(b, 0.64, top, 0.0, 0.066, 0xb5713a); gourd(b, 0.8, top, 0.12, 0.08, 0xd5a45c)
    folded(b, 0.98, -0.06, 0.24, 0.24, [0xe2d3b1, 0xc08a4a, 0xb5533a])
    for (const [k, x] of [-0.7, -0.35, 0, 0.35, 0.7].entries()) hang(b, x, 2.06, () => { for (let i = 0; i < 7; i++) b.ball(0, -0.045 * i, 0, 0.017 + 0.004 * (i % 2), 0.02, 0.017 + 0.004 * (i % 2), glass[(i + k) % 5], GLAZE, 8) })
  },
  'suna.table'(b) {
    for (const [i, c] of [0x6b3420, 0x8a4a24, 0x4f2a1e].entries()) {
      tray(b, -0.82 + i * 0.42, 0, 0.36, 0.36)
      pile(b, -0.82 + i * 0.42, 0, 5, 0.032, (k) => tint(c, 0.88 + 0.3 * vary(k, i)), 0.86)
    }
    teapot(b, 0.52, top, 0.08, 0.1, bronze, -0.5)
    for (let i = 0; i < 4; i++) cup(b, 0.42 + 0.1 * i, -0.16, [0x3fa7a0, 0xd97b3a][i % 2])
    tub(b, 0.92, top, 0.02, 0.13, 0.15, 0x9b6b3c, 0xf1e6cf)
  },
  'iwa.atelier'(b) {
    anvil(b, -0.02, 0.04)
    hammer(b, -0.36, top + 0.03, -0.1, 0.4, 1.1); hammer(b, 0.36, top + 0.03, -0.1, -0.4, 1.1)
    helmet(b, -0.82, 0.04, 0xc9983f); helmet(b, -0.82, 0.04, tint(0xc9983f, 0.9), top + 0.07)
    b.lathe(0.86, top, 0.04, [[0, 0.11], [0.03, 0.15], [0.12, 0.17], [0.14, 0.18], [0.15, 0.17], [0.13, 0.15]], iron, METAL, 16)
    for (let i = 0; i < 12; i++) b.ball(0.86 + 0.1 * cos(i * 2.4) * (i / 12) ** 0.5, top + 0.135 + 0.014 * (i % 3), 0.04 + 0.1 * sin(i * 2.4) * (i / 12) ** 0.5, 0.034, 0.026, 0.032, i % 3 ? 0xff7a2c : 0x3a2622, i % 3 ? LIGHT : STONE, 6)
    boots(b, 0.58, 0.14, 0x5b4636)
    for (const [i, x] of [-0.7, -0.42, 0.42, 0.7].entries()) hang(b, x, 2.0, () => i % 3 ? hammer(b, 0, -0.16, 0, 0, 1, false) : b.ring(0, -0.1, 0, 0.09, 0.1, 0.012, steel, METAL, 20, 6))
  },
  'iwa.table'(b) {
    tray(b, -0.72, 0, 0.62, 0.42, straw)
    for (let i = 0; i < 8; i++) bun(b, -0.93 + 0.14 * (i % 4), -0.09 + 0.18 * Math.floor(i / 4), [0x9b8f7e, 0xb0a28a, 0x877b6d][i % 3], top + 0.02, 0.072)
    for (let i = 0; i < 3; i++) bun(b, -0.86 + 0.14 * i, 0, 0xa3957f, top + 0.08, 0.07)
    teapot(b, -0.1, top, 0.06, 0.1, 0x6b5a4a, 0.4)
    for (let i = 0; i < 3; i++) cup(b, -0.2 + 0.12 * i, -0.18, 0x877b6d)
    for (const [x, c] of [[0.36, 0xc9b088], [0.62, 0xb59a70]]) b.lathe(x, top, 0.06, [[0, 0.1], [0.05, 0.13], [0.15, 0.125], [0.2, 0.05], [0.23, 0.075], [0.25, 0.06]], (_, j) => (j === 3 ? 0x9c4632 : c), CLOTH, 14)
    for (let i = 0; i < 3; i++) riceBall(b, 0.86 + 0.11 * (i % 2), -0.06 + 0.12 * Math.floor(i / 2), 0.3 * i, top)
    // Things of the mule, that nobody may buy.
    hang(b, 0, 2.0, () => { b.ring(0, -0.15, 0, 0.13, 0.17, 0.026, 0x7a4d30, CLOTH, 26, 8); for (const s of [-1, 0, 1]) b.lathe(0.08 * s, -0.36 + 0.03 * Math.abs(s), 0, [[0, 0.034], [0.03, 0.03], [0.052, 0.012]], bronze, GOLD, 10) })
  },
  'kumo.atelier'(b) {
    const colours = [0xc8465a, 0xe0b94a, 0x3f7d80, 0x6a6fc0, 0xe88a5a, 0xf0e8d6, 0x7c4460]
    colours.forEach((c, i) => b.place(-0.96 + i * 0.13, top + 0.05, 0.12 - 0.05 * (i % 2), [PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[-0.03, 0.058], [-0.028, 0.05], [0.028, 0.05], [0.03, 0.058]], (_, j) => (j === 1 || j === 2 ? c : 0x8b5a35), CLOTH, 14)))
    folded(b, 0.24, 0.05, 0.34, 0.3, [0x3f7d80, 0xf0e8d6, 0x303c58])
    for (const s of [-1, 1]) { b.lathe(0.6 + 0.058 * s, top + 0.045, -0.06, [[-0.02, 0.05], [0, 0.056], [0.02, 0.05]], bronze, GOLD, 16); b.ball(0.6 + 0.058 * s, top + 0.058, -0.06, 0.042, 0.02, 0.042, 0x6fc2d6, GLAZE, 12) }
    b.pipe([V(0.47, top + 0.03, -0.05), V(0.52, top + 0.02, 0.12), V(0.68, top + 0.02, 0.13), V(0.73, top + 0.03, -0.05)], 0.012, 0x5b4030, CLOTH, 6)
    boots(b, 0.94, 0.06, 0x303c58, top, -0.3)
    for (let i = 0; i < 14; i++) hang(b, -0.98 + i * 0.151, 2.2, () => ribbon(b, colours[(i * 3) % 7], 0.3 + 0.16 * vary(i, 5), i))
  },
  'kumo.table'(b) {
    steamer(b, -0.84, 0.02, 3); steamer(b, -0.46, 0.06, 2)
    tray(b, -0.02, -0.02, 0.4, 0.3)
    for (let i = 0; i < 6; i++) bun(b, -0.14 + 0.12 * (i % 3), -0.09 + 0.14 * Math.floor(i / 3), 0xe0a45a)
    jar(b, 0.36, 0.08, [0xf6d64a, 0xffef9a]); jar(b, 0.52, 0.02, [0x6fc2d6, 0xf6d64a]); jar(b, 0.68, 0.08, [0xf6d64a, 0xe88a5a])
    teapot(b, 0.96, top, 0.06, 0.09, 0x24507a, 0.5)
    for (let i = 0; i < 3; i++) cup(b, 0.84 + 0.11 * i, -0.2, 0x24507a)
  },
  'kiri.atelier'(b) {
    // The anchor of the boat, against the counter.
    b.place(-0.86, 0.5, -0.4, [0.14, 0, 0.1], () => {
      b.pipe([V(0, 0.42, 0), V(0, -0.36, 0)], 0.028, iron, METAL, 8)
      b.pipe([V(-0.17, 0.3, 0), V(0.17, 0.3, 0)], 0.02, tint(iron, 1.1), METAL, 7)
      b.pipe(row(13, (i) => V(0.3 * sin(-1.25 + i * 0.208), 0.0 - 0.36 * cos(-1.25 + i * 0.208), 0)), row(13, (i) => 0.012 + 0.022 * sin((i * PI) / 12)), iron, METAL, 8)
      b.ring(0, 0.48, 0, 0.055, 0.055, 0.012, iron, METAL, 18, 6)
    })
    rope(b, -0.84, 0.04)
    boots(b, -0.48, 0.1, 0x3d4a4f); boots(b, -0.24, 0.02, 0x8a6a2f)
    folded(b, 0.14, 0.06, 0.36, 0.28, [0xd2a23c, 0x33506b, 0xd2a23c])
    for (const [i, x] of [0.5, 0.7, 0.9].entries()) { b.lathe(x, top, 0.06, [[0, 0.08], [0.03, 0.095], [0.09, 0.082], [0.12, 0.04], [0.13, 0.001]], [0x33506b, 0x9c4632, 0x3d7270][i], CLOTH, 14); b.ball(x, top + 0.14, 0.06, 0.024, 0.024, 0.024, 0xf0e8d6, CLOTH, 8) }
    for (const [i, x] of [-0.7, -0.36, 0.36, 0.7].entries()) hang(b, x, 1.98, () => {
      b.ball(0, -0.09, 0, 0.09, 0.09, 0.09, [0x5fa79a, 0x6f9fc0][i % 2], GLAZE, 16)
      for (let k = 0; k < 3; k++) b.place(0, -0.09, 0, [0, (k * PI) / 3, 0], () => b.ring(0, 0, 0, 0.094, 0.094, 0.005, 0xb99a68, CLOTH, 20, 4))
    })
  },
  'kiri.table'(b) {
    pot(b, -0.62, 0.02, 0.27, 0x4b5058, 0x8fae9c, true)
    row(5, (i) => bowl(b, -0.16, 0.1, i % 2 ? 0x46666f : 0xe6e2d2, top + i * 0.032))
    bowl(b, 0.06, -0.14, 0x46666f); b.ball(0.06, top + 0.056, -0.14, 0.062, 0.02, 0.062, 0xa9c3a8, GLAZE, 10)
    tray(b, 0.44, 0, 0.42, 0.3)
    for (let i = 0; i < 6; i++) riceBall(b, 0.31 + 0.13 * (i % 3), -0.08 + 0.15 * Math.floor(i / 3), 0.2 * sin(i * 2))
    teapot(b, 0.88, top, 0.06, 0.09, 0x5d7f8c, 0.7)
    for (const x of [-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72]) hang(b, x, 2.12, () => dried(b, 0, 0, 0, 0.85, 0xd0a05c))
  },
  'ame.atelier'(b) {
    jar(b, -0.96, 0.1, [0xe2d3b1, 0x3d7270, 0x9c4632]); jar(b, -0.8, 0.02, [0x303c58, 0xc8757a]); jar(b, -0.64, 0.1, [bronze, 0xe2d3b1])
    const gear = (x, y, z, r, n, c) => b.place(x, y, z, 0, () => {
      b.lathe(0, 0, 0, [[0, r * 0.86], [0.022, r * 0.86]], c, METAL, 24)
      for (let i = 0; i < n; i++) b.place(0, 0.011, 0, (i * TAU) / n, () => b.box(0, 0, r * 0.93, r * 0.26, 0.022, r * 0.2, c, 0.003, METAL))
      b.lathe(0, 0.02, 0, [[0, r * 0.3], [0.016, r * 0.26]], tint(c, 0.7), METAL, 14)
    })
    gear(-0.34, top, -0.02, 0.11, 12, bronze); gear(-0.15, top, 0.1, 0.075, 9, steel); gear(-0.3, top + 0.03, 0.02, 0.06, 8, tint(bronze, 1.2))
    for (const [i, c] of [0x58656f, 0x9c4632, 0x3d7270, 0xe2d3b1].entries()) b.lathe(0.12 + 0.1 * i, top, 0.09 - 0.12 * (i % 2), [[0, 0.036], [0.012, 0.036], [0.014, 0.026], [0.07, 0.026], [0.072, 0.036], [0.084, 0.036]], (_, j) => (j > 1 && j < 4 ? c : 0x8b5a35), CLOTH, 12)
    for (const [x, r] of [[0.66, 0.1], [0.9, 0.12]]) { b.lathe(x, top, 0.04, [[0, r * 0.9], [r * 0.2, r], [r * 1.1, r], [r * 1.3, r * 0.9]], (_, j) => (j === 0 || j === 3 ? 0xe9dcc0 : 0x9c4632), CLOTH, 18); b.lathe(x, top + r * 1.3, 0.04, [[0, r * 0.9], [0.006, 0.001]], 0xefe4cb, CLOTH, 18) }
    for (const [i, x] of [-0.62, -0.2, 0.2, 0.62].entries()) hang(b, x, 2.02, () => { b.pipe([V(-0.09, -0.02, 0), V(0.03, -0.02, 0), V(0.09, -0.08, 0), V(0.09, -0.2 - 0.04 * i, 0)], 0.02, i % 2 ? steel : bronze, METAL, 8); b.lathe(0.09, -0.23 - 0.04 * i, 0, [[0, 0.03], [0.03, 0.03]], iron, METAL, 6) })
  },
  'ame.table'(b) {
    tray(b, -0.76, 0, 0.5, 0.36)
    for (let i = 0; i < 6; i++) { b.box(-0.92 + 0.16 * (i % 3), top + 0.05, -0.08 + 0.16 * Math.floor(i / 3), 0.12, 0.058, 0.11, 0x8d9095, 0.018, CLOTH); b.box(-0.92 + 0.16 * (i % 3), top + 0.083, -0.08 + 0.16 * Math.floor(i / 3), 0.09, 0.012, 0.08, 0xc9cbd0, 0.005, CLOTH) }
    teapot(b, -0.24, top, 0.06, 0.1, 0x58656f, 0.5)
    for (let i = 0; i < 4; i++) cup(b, -0.36 + 0.11 * i, -0.18, i % 2 ? 0x58656f : 0xe2e4e4)
    for (let i = 0; i < 5; i++) riceBall(b, 0.24 + 0.13 * (i % 3), -0.06 + 0.15 * Math.floor(i / 3), 0.25 * sin(i * 4), top)
    // A bowl under the leak, on the left.
    tub(b, 0.9, top, 0.02, 0.13, 0.13, 0x7a5233, 0x7f9fb0)
  },
  'ruin.atelier'(b) {
    b.lathe(-0.72, top, 0.02, [[0, 0.05], [0.05, 0.08], [0.1, 0.05], [0.14, 0.026], [0.42, 0.022], [0.45, 0.04], [0.48, 0.02]], bronze, GOLD, 16)
    for (let i = 0; i < 7; i++) b.lathe(-0.46 + 0.1 * (i % 4), top, 0.12 - 0.17 * Math.floor(i / 4), [[0, 0.036], [0.022, 0.038], [0.05, 0.022], [0.06, 0.008], [0.078, 0.012]], tint(bronze, 0.9 + 0.3 * vary(i, 2)), GOLD, 12)
    // The cardboard sign, and the bowl for the coins.
    b.place(0.24, top + 0.15, 0.06, [0.16, 0, 0.03], () => { b.box(0, 0, 0, 0.44, 0.28, 0.012, 0xb08a5c, 0.003, CLOTH); for (let i = 0; i < 4; i++) b.box(-0.03 * (i % 2), 0.08 - 0.052 * i, -0.0085, 0.33 - 0.06 * (i % 3), 0.013, 0.004, ink, 0, CLOTH) })
    bowl(b, 0.62, -0.06, 0x6b5a4a, top, 0.1)
    for (let i = 0; i < 12; i++) b.lathe(0.62 + 0.045 * cos(i * 2.4) * (i / 12) ** 0.5, top + 0.062 + 0.002 * i, -0.06 + 0.045 * sin(i * 2.4) * (i / 12) ** 0.5, [[0, 0.018], [0.004, 0.018]], i % 3 ? 0xd9b45a : steel, GOLD, 10)
    hammer(b, 0.98, top + 0.03, 0.04, 0.8)
    b.place(0.98, top, 0.22, 0, () => paperLamp(b, 0xf2cf8a, 0x5a3a26, 0x9c4632, 12), 0.36)
  },
}
const looks = {
  'konoha.atelier': [0x8a5a36, 0x2b4f78, 0xf0e8d6, 0xf6d9a0], 'konoha.cuisine': [0x9a6538, 0xa83a2c, 0xf0e8d6, 0xf7c98a],
  'suna.atelier': [0xa87a4a, 0x2f8580, 0xf1e0b8, 0xf6d9a0], 'suna.table': [0xa87a4a, 0xc2662f, 0xf1e0b8, 0xf6d9a0],
  'iwa.atelier': [0x6d4a34, 0x7b3a2a, 0xd9c7a2, 0xf5b56a], 'iwa.table': [0x6d4a34, 0x6f7a45, 0xe2d3b1, 0xf6d9a0],
  'kumo.atelier': [0x9c7a55, 0x35607f, 0xf3ead6, 0xf4e2b4], 'kumo.table': [0x9c7a55, 0xd0982f, 0xf3ead6, 0xf4e2b4],
  'kiri.atelier': [0x64594e, 0x2f4d66, 0xd6d9d2, 0xe9dfbd], 'kiri.table': [0x64594e, 0x3f6b66, 0xd6d9d2, 0xe9dfbd],
  'ame.atelier': [0x5b5350, 0x4d5b74, 0xcfd3d6, 0xf2d59a], 'ame.table': [0x5b5350, 0x7a4450, 0xcfd3d6, 0xf2d59a],
  'ruin.atelier': [0x7b6248, 0x6a7a5a, 0xd8caa6, 0xf2cf8a],
}
export function stall(id, parent, mat) {
  const b = new Batch(), [wood, cloth, trim, lamp] = looks[id] || looks['konoha.atelier']
  bench(b, { wood, cloth, trim })
  if (id === 'ame.table') upturned(b, { wood, cloth, trim, lamp })
  else if (id !== 'ruin.atelier') roof(b, { wood, cloth, trim, lamp })
  goods[id]?.(b)
  return b.mesh(parent, mat)
}
// What nobody walks through: the counter, not the cloth above it.
export const footprint = { w: 1.1, d: 0.36, h: 1.0 }
