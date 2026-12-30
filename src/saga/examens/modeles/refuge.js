import { Batch, V, STONE, METAL, CLOTH, LEAF, LIGHT, SOIL, WOOD, GOLD, TAU, PI, sin, cos, array, tint, mix, group } from '../../../geo.js'

// The faggot hut, under the pass. One room, one fire, walls lined with bundles of
// sticks, and one gable that somebody once painted white: whatever passes before
// the fire is thrown on it. Metres, floor at y 0, the white gable towards -x, the
// door towards +x, the hearth a little on that side.
export const LX = 4.6, LZ = 3.5, MUR = 2.05, FAITE = 4.35, FEU = { x: 0.4, y: 0.8, z: 0 }, POUTRE = 2.12
const bark = 0x5b4130, heart = 0xb98f5e, chaux = 0xcfbd97, beam = 0x4a3226, plank = 0x6b4a34, straw = 0xc9a659, ash = 0x575049, iron = 0x37343a
const wild = (i) => { const v = Math.sin(i * 91.7 + 4.3) * 43758.5453; return v - Math.floor(v) }
const toit = (z) => FAITE - (Math.abs(z) / LZ) * (FAITE - MUR)

function sol(b) {
  const l = 0.27
  for (let j = 0, z = -LZ; z < LZ - 0.01; j++, z += l) {
    let x = -LX
    for (let i = 0; x < LX - 0.01; i++) {
      const w = Math.min(LX - x, 1.5 + 1.7 * wild(j * 13 + i)), k = 0.78 + 0.3 * wild(j * 7 + i * 3)
      b.box(x + w / 2, -0.03 + 0.006 * wild(j + i * 5), z + l / 2, w - 0.012, 0.06, l - 0.012, tint(plank, k), 0.006, WOOD)
      for (const s of [-1, 1]) b.ball(x + w / 2 + s * (w / 2 - 0.09), 0.003, z + l / 2, 0.011, 0.004, 0.011, 0x2c211c, METAL, 6)
      x += w
    }
  }
  b.box(0, -0.1, 0, LX * 2 + 0.6, 0.06, LZ * 2 + 0.6, 0x241812, 0, SOIL)
}
function foyer(b) {
  const { x, z } = FEU
  b.lathe(x, 0, z, [[0, 0.72], [0.06, 0.68], [0.075, 0.5], [0.06, 0.2], [0.065, 0.01]], (i, j) => tint(ash, 0.7 + 0.5 * wild(i * 3 + j)), SOIL, 26)
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * TAU + 0.05 * wild(i), r = 0.76 + 0.03 * wild(i + 9), w = 0.13 + 0.04 * wild(i + 3)
    b.place(x + r * cos(a), 0.07, z + r * sin(a), [0, -a + 0.3 * wild(i), 0], () => b.ball(0, 0, 0, w * 0.82, 0.1 + 0.05 * wild(i + 5), w, tint(0x7d756d, 0.75 + 0.4 * wild(i + 7)), STONE, 10, (p, q, j) => { const s = 1 + 0.12 * sin(q * 3 + i + j); p.x *= s; p.z *= s }))
  }
  // Logs laid like a star, the inner end eaten red.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.3, r = 0.045 + 0.018 * wild(i), at = (d, y) => V(x + d * cos(a), y, z + d * sin(a))
    b.pipe([at(0.62, 0.11 + r), at(0.4, 0.15 + r), at(0.16, 0.24)], r, tint(bark, 0.8 + 0.3 * wild(i)), WOOD, 9)
    b.pipe([at(0.17, 0.236), at(0.08, 0.26)], [r * 1.02, r * 0.7], 0xe2561c, LIGHT, 9)
  }
  for (let i = 0; i < 34; i++) { const a = wild(i) * TAU, d = 0.42 * Math.sqrt(wild(i + 50)); b.ball(x + d * cos(a), 0.085 + 0.02 * wild(i + 9), z + d * sin(a), 0.026, 0.017, 0.022, [0xf08a2a, 0xd8431a, 0x8f2a16, 0x3a2622][i % 4], i % 4 === 3 ? STONE : LIGHT, 6) }
}
// A bundle: a dozen sticks and the withy around them. Along z, ends in the room.
function fagot(b, x, y, z, r, l, i, dir = 1) {
  const n = 9
  for (let k = 0; k <= n; k++) {
    const a = (k / n) * TAU + i, d = k === n ? 0 : r * 0.64, w = r * (0.27 + 0.12 * wild(i * 11 + k)), cx = x + d * cos(a), cy = y + d * sin(a), z1 = z + dir * (l + 0.05 * wild(i + k * 3)), c = tint(bark, 0.72 + 0.6 * wild(i * 5 + k))
    b.pipe([V(cx, cy, z), V(cx, cy, z1)], w, c, WOOD, 7)
    b.place(cx, cy, z1, [dir * PI / 2, 0, 0], () => { b.lathe(0, 0, 0, [[0, w * 0.96], [0.004, w * 0.9], [0.005, 0.001]], tint(heart, 0.8 + 0.3 * wild(i + k)), WOOD, 8) })
  }
  b.ring(x, y, z + dir * l * 0.62, r * 0.98, r * 0.98, 0.012, tint(straw, 0.75), CLOTH, 16, 5)
}
function murs(b) {
  for (const s of [-1, 1]) {
    // Round logs, one on the other.
    for (let j = 0; j < 9; j++) b.pipe([V(-LX - 0.1, 0.13 + j * 0.235, s * (LZ + 0.1)), V(0, 0.13 + j * 0.235, s * (LZ + 0.1 + 0.008 * wild(j))), V(LX + 0.1, 0.13 + j * 0.235, s * (LZ + 0.1))], 0.125, tint(beam, 0.8 + 0.4 * wild(j + (s > 0 ? 20 : 0))), WOOD, 10)
    let i = s > 0 ? 100 : 0
    for (let rang = 0; rang < 3; rang++) for (let x = -3.9 + rang * 0.14; x < 4.2 - rang * 0.7; x += 0.3) {
      if (rang === 2 && wild(i + 3) > 0.62) { i++; continue }
      fagot(b, x + 0.02 * wild(i), 0.155 + rang * 0.265, s * (LZ - 0.02), 0.142, 0.36, i++, -s)
    }
  }
  // The far gable: logs, a door, a window where the moon stands.
  for (let j = 0; j < 18; j++) {
    const y = 0.13 + j * 0.235, w = y < MUR ? LZ : LZ * (1 - (y - MUR) / (FAITE - MUR)), c = tint(beam, 0.8 + 0.4 * wild(j + 40))
    const morceaux = y < 1.98 ? [[-w, 0.86], [1.94, w]] : [[-w, w]]
    for (const [a, z] of morceaux) {
      const coupe = y > 1.02 && y < 1.75 && a < -1 ? [[a, -2.0], [-1.0, z]] : [[a, z]]
      for (const [p, q] of coupe) if (q - p > 0.05) b.pipe([V(LX + 0.1, y, p), V(LX + 0.1, y, q)], 0.125, c, WOOD, 10)
    }
  }
  // Window: frame, cross, sill with a candle end.
  for (const z of [-2.02, -0.98]) b.box(LX - 0.02, 1.38, z, 0.12, 0.84, 0.08, tint(plank, 1.1), 0.01, WOOD)
  for (const y of [0.98, 1.78]) b.box(LX - 0.02, y, -1.5, 0.14, 0.08, 1.12, tint(plank, 1.15), 0.01, WOOD)
  b.box(LX - 0.01, 1.38, -1.5, 0.05, 0.76, 0.04, tint(plank, 1), 0.006, WOOD)
  b.box(LX - 0.01, 1.38, -1.5, 0.05, 0.04, 1.0, tint(plank, 1), 0.006, WOOD)
  // What one sees through it: the ridge, the moon, no roof anywhere.
  const c0 = LX + 0.24
  b.face(V(c0, 0.9, -2.1), V(c0, 0.9, -0.9), V(c0, 1.86, -0.9), V(c0, 1.86, -2.1), 0x3a4c86, LIGHT)
  const cime = [[-2.1, 1.12], [-1.9, 1.24], [-1.72, 1.14], [-1.5, 1.42], [-1.36, 1.3], [-1.2, 1.36], [-0.9, 1.08]]
  for (let i = 0; i + 1 < cime.length; i++) b.face(V(c0 - 0.01, 0.9, cime[i][0]), V(c0 - 0.01, 0.9, cime[i + 1][0]), V(c0 - 0.01, cime[i + 1][1], cime[i + 1][0]), V(c0 - 0.01, cime[i][1], cime[i][0]), 0x1a2448, LIGHT)
  for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, q = ((i + 1) / 14) * TAU, m = V(c0 - 0.012, 1.63, -1.22), p = (k) => V(c0 - 0.012, 1.63 + 0.075 * sin(k), -1.22 + 0.075 * cos(k)); b.tri(m, p(a), p(q), 0xf4ecd2, LIGHT); b.tri(m, p(q), p(a), 0xf4ecd2, LIGHT) }
}
// The painted gable. Its lower edge is worn by backs, and those who slept here
// left something: a count of the years, a hen, hands of every size.
function pignon(b) {
  const nx = 22, ny = 14
  const at = (u, v) => { const z = mix(-LZ, LZ, u), h = toit(z); return V(-LX + 0.012 * sin(u * 31 + v * 9) * sin(v * 17), v * h, z) }
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const k = 0.93 + 0.09 * wild(i * 17 + j * 5), bas = j < 2 ? mix(0.62, 0.86, j) : 1, suie = 1 - 0.3 * (j / ny) ** 3
    b.face(at(i / nx, j / ny), at(i / nx, (j + 1) / ny), at((i + 1) / nx, (j + 1) / ny), at((i + 1) / nx, j / ny), tint(chaux, k * bas * suie), STONE)
  }
  for (const z of [-LZ + 0.08, LZ - 0.08]) b.box(-LX + 0.06, MUR / 2, z, 0.16, MUR, 0.17, tint(beam, 0.9), 0.015, WOOD)
  b.box(-LX + 0.05, 0.07, 0, 0.13, 0.14, LZ * 2, tint(beam, 0.75), 0.015, WOOD)
  const X = -LX + 0.018, trait = (z0, y0, z1, y1, r = 0.006, c = 0x5a3a30) => b.pipe([V(X, y0, z0), V(X + 0.002, (y0 + y1) / 2, (z0 + z1) / 2), V(X, y1, z1)], [r * 0.7, r, r * 0.6], c, SOIL, 5)
  // Twenty-six years, by fives, in four different hands.
  for (let i = 0; i < 26; i++) { const g = Math.floor(i / 5), k = i % 5, z = -2.62 + (g % 3) * 0.3, y = 0.72 - Math.floor(g / 3) * 0.19; k < 4 ? trait(z + k * 0.045, y, z + k * 0.045 + 0.008, y + 0.12) : trait(z - 0.03, y + 0.02, z + 0.17, y + 0.1) }
  // A hen, by somebody who had seen one from a distance.
  const h = [[2.1, 0.42], [2.16, 0.33], [2.3, 0.3], [2.42, 0.36], [2.5, 0.5], [2.4, 0.46], [2.28, 0.46], [2.2, 0.54], [2.12, 0.56], [2.08, 0.5], [2.1, 0.42]]
  for (let i = 0; i + 1 < h.length; i++) trait(h[i][0], h[i][1], h[i + 1][0], h[i + 1][1], 0.007, 0x7a3a28)
  trait(2.26, 0.3, 2.25, 0.2); trait(2.34, 0.3, 2.35, 0.2); trait(2.08, 0.5, 2.03, 0.48)
  // Hands.
  for (const [z, y, s, c] of [[1.42, 0.38, 1, 0x8a5a44], [1.62, 0.44, 0.72, 0xa8452e], [-1.75, 0.36, 1.12, 0x5b5f7c], [2.72, 0.62, 0.62, 0x8a5a44]]) {
    b.ball(X, y, z, 0.006, 0.045 * s, 0.04 * s, c, SOIL, 10)
    for (let k = 0; k < 5; k++) { const a = -0.75 + k * 0.36, l = (k === 0 ? 0.075 : 0.1) * s; b.pipe([V(X, y + 0.03 * s * cos(a), z + 0.036 * s * sin(a)), V(X, y + l * cos(a), z + l * 0.9 * sin(a))], 0.0085 * s, c, SOIL, 5) }
  }
}
function charpente(b) {
  for (let i = 0; i <= 12; i++) {
    const x = mix(-LX + 0.1, LX - 0.1, i / 12)
    for (const s of [-1, 1]) b.pipe([V(x, MUR + 0.02, s * LZ), V(x, FAITE - 0.02, s * 0.02)], 0.055, tint(beam, 0.8 + 0.3 * wild(i + s)), WOOD, 8)
  }
  // Thatch seen from below, laid in courses.
  for (const s of [-1, 1]) for (let j = 0; j < 9; j++) for (let i = 0; i < 18; i++) {
    const z0 = s * LZ * (1 - j / 9), z1 = s * LZ * (1 - (j + 1) / 9), x0 = mix(-LX, LX, i / 18), x1 = mix(-LX, LX, (i + 1) / 18), y = (z) => toit(z) + 0.08, c = tint(0x7a5f38, (0.55 + 0.3 * wild(i * 9 + j)) * mix(1, 0.55, j / 9))
    const q = [V(x0, y(z0), z0), V(x1, y(z0), z0), V(x1, y(z1) - 0.03, z1), V(x0, y(z1) - 0.03, z1)]
    s > 0 ? b.face(q[0], q[3], q[2], q[1], c, LEAF) : b.face(q[0], q[1], q[2], q[3], c, LEAF)
  }
  b.pipe([V(-LX, FAITE - 0.04, 0), V(LX, FAITE - 0.04, 0)], 0.1, tint(beam, 0.8), WOOD, 10)
  for (const x of [-1.75, 2.3]) {
    b.box(x, POUTRE + 0.2, 0, 0.17, 0.19, LZ * 2, tint(beam, 1.05), 0.02, WOOD)
    b.pipe([V(x, POUTRE + 0.28, 0), V(x, FAITE - 0.06, 0)], 0.06, tint(beam, 0.95), WOOD, 8)
  }
  // The long beam, over the fire and over the bed. Two people can lie on it.
  b.box(0, POUTRE, 0, LX * 2, 0.17, 0.2, tint(beam, 1.25), 0.02, WOOD)
  for (let i = 0; i < 9; i++) b.pipe([V(-4 + i, POUTRE + 0.088, -0.07 + 0.1 * wild(i)), V(-3.5 + i, POUTRE + 0.09, -0.06 + 0.1 * wild(i + 4))], 0.004, tint(beam, 0.7), WOOD, 4)
}
// A coat on a line: shoulders, folds, a hem that never hangs straight.
function manteau(b, x, y, z, c, i, l = 1.12) {
  b.place(x, y, z, [0, 0.12 * (wild(i) - 0.5), 0], () => {
    b.skin(array(9, (j) => { const t = j / 8, w = mix(0.2, 0.31, t ** 0.7) * (j ? 1 : 0.62), d = mix(0.04, 0.1, t); return array(28, (k) => { const a = (k / 28) * TAU, f = 1 + 0.1 * t * sin(a * 7 + i); return V(w * cos(a) * f, -0.03 - l * t + 0.025 * t * sin(a * 2 + i), d * sin(a) * f) }) }), (k, j) => tint(c, (j === 8 ? 0.7 : 0.9) + 0.12 * wild(k + i)), CLOTH)
    for (const s of [-1, 1]) b.pipe([V(s * 0.16, -0.05, 0), V(s * 0.31, -0.2, 0.01), V(s * 0.36, -0.52, 0.02 + 0.02 * wild(i)), V(s * 0.35, -0.7, 0.03)], [0.07, 0.075, 0.07, 0.08], tint(c, 0.92), CLOTH, 12)
    b.pipe([V(-0.13, -0.02, 0.04), V(0, -0.07, 0.07), V(0.13, -0.02, 0.04)], 0.03, tint(c, 1.18), CLOTH, 9)
    for (let k = 0; k < 4; k++) b.ball(0.01, -0.2 - k * 0.14, 0.085 + 0.02 * k / 4, 0.013, 0.013, 0.007, 0xe5d3a4, WOOD, 8)
  })
}
export const FIL = { z: 1.98, y: 1.78, x0: -1.75, x1: 2.3 }
function linge(b) {
  b.pipe(array(13, (i) => V(mix(FIL.x0, FIL.x1, i / 12), FIL.y + 0.45 - 0.4 * sin((i / 12) * PI) ** 0.7, FIL.z)), 0.011, tint(straw, 0.9), CLOTH, 6)
  for (const [i, c] of [0x4a5f86, 0x8b4a35, 0x5f7350, 0xb08a4a, 0x6a4f78].entries()) manteau(b, -1.0 + i * 0.66, 1.78, FIL.z, c, i * 3 + 1, 1.18 + 0.1 * wild(i))
}
function natte(b, x, z, yaw, i, l = 1.75, w = 0.72) {
  b.place(x, 0.012, z, [0, yaw, 0], () => {
    b.box(0, 0.012, 0, w, 0.03, l, tint(straw, 0.72 + 0.2 * wild(i)), 0.008, LEAF)
    for (let k = 0; k < 14; k++) b.pipe([V(-w / 2 - 0.02, 0.03, -l / 2 + ((k + 0.5) / 14) * l), V(w / 2 + 0.02, 0.031, -l / 2 + ((k + 0.5) / 14) * l + 0.01)], 0.009, tint(straw, 0.85 + 0.3 * wild(i + k)), LEAF, 5)
  })
}
function couverturePliee(b, x, y, z, c, i) {
  b.place(x, y, z, [0, 0.16 * (wild(i) - 0.5), 0], () => {
    for (let k = 0; k < 3; k++) b.box(0.006 * k, 0.022 + 0.036 * k, 0, 0.5, 0.036, 0.36, tint(c, 0.94 + 0.05 * k), 0.016, CLOTH)
    b.box(0, 0.058, 0.183, 0.42, 0.012, 0.004, 0xeadcb8, 0, CLOTH)
  })
}
export const PILE = { x: 3.95, z: 0.38 }
// Where everybody sleeps. yaw as in the game: 0 looks towards -z.
export const nattes = {
  gonta: { x: 1.05, z: -2.15, yaw: 2.5, dos: true }, ritsu: { x: 2.35, z: -2.2, yaw: 2.75 }, nene: { x: 3.3, z: -0.4, yaw: PI / 2 }, nono: { x: 2.68, z: -0.4, yaw: -PI / 2 },
  jubei: { x: 2.85, z: 1.15, yaw: 1.0, dos: true }, setsu: { x: 1.62, z: 1.42, yaw: 0.55 }, yuzu: { x: 0.72, z: 1.62, yaw: 0.2 }, takeru: { x: -2.35, z: -1.85, yaw: -2.2 }, rino: { x: -2.4, z: 1.55, yaw: -0.95 },
}
function objets(b) {
  Object.values(nattes).forEach((n, i) => natte(b, n.x + 0.0, n.z, n.yaw + (n.dos ? 0 : PI / 2), i * 5, 1.62, n.dos ? 0.82 : 0.66))
  // The bed of whoever arrives last: against the painted wall.
  natte(b, -3.35, 0, 0, 77, 2.0, 1.15)
  b.box(-3.75, 0.11, 0.0, 0.36, 0.13, 0.62, 0xd9c79c, 0.05, CLOTH)
  ;[0x4a5f86, 0xa5482c, 0x7d8a5a, 0xc29a4c, 0x6a4f78, 0x8a8174].forEach((c, i) => couverturePliee(b, PILE.x, i * 0.112, PILE.z, c, i))
  // Nine pairs of boots by the door, and one that is far too small.
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) {
    const k = i === 9 ? 0.6 : 0.85 + 0.25 * wild(i), x = 4.25 - (i % 5) * 0.26 + s * 0.055, z = 2.62 + Math.floor(i / 5) * 0.4
    b.place(x, 0, z, [0, PI + 0.3 * (wild(i * 3 + s) - 0.5), 0], () => { b.skin([[0, 0.05, 0.13, -0.03], [0.03, 0.052, 0.13, -0.03], [0.07, 0.045, 0.09, 0], [0.12, 0.044, 0.05, 0.03], [0.24, 0.05, 0.055, 0.032], [0.25, 0.043, 0.048, 0.032]].map(([y, w, d, dz]) => array(12, (q) => { const a = (q / 12) * TAU; return V(w * k * cos(a), y * k, d * k * sin(a) + dz * k) })), tint([0x5a3d2c, 0x3d4250, 0x7a4a34][i % 3], 0.9), CLOTH) })
  }
  // A shelf with bowls and a string of onions.
  b.box(LX - 0.14, 1.62, 2.62, 0.24, 0.035, 1.1, tint(plank, 1.1), 0.008, WOOD)
  for (let i = 0; i < 5; i++) b.lathe(LX - 0.15, 1.638, 2.2 + i * 0.21, [[0, 0.035], [0.01, 0.045], [0.05, 0.075], [0.06, 0.078], [0.055, 0.07], [0.02, 0.04], [0.018, 0.001]], [0x7f9a86, 0xa8835e, 0x6f8fa3][i % 3], STONE, 16)
  for (let i = 0; i < 9; i++) b.ball(LX - 0.12 + 0.03 * sin(i * 2.2), 1.5 - i * 0.075, 0.55 + 0.03 * cos(i * 2.2), 0.045, 0.042, 0.045, tint(0xb8763a, 0.85 + 0.3 * wild(i)), CLOTH, 9)
  // The kettle, on its chain from the beam.
  b.pipe([V(FEU.x, POUTRE - 0.08, 0), V(FEU.x, 1.5, 0)], 0.009, iron, METAL, 5)
  for (let i = 0; i < 7; i++) b.ring(FEU.x, 1.98 - i * 0.075, 0, 0.014, 0.028, 0.0045, tint(iron, 1.2), METAL, 10, 4)
  b.pipe(array(9, (i) => { const a = (i / 8) * PI; return V(FEU.x + 0.17 * cos(a), 1.24 + 0.25 * sin(a), 0) }), 0.009, iron, METAL, 6)
  b.lathe(FEU.x, 1.02, 0, [[0, 0.05], [0.01, 0.11], [0.06, 0.17], [0.13, 0.19], [0.2, 0.165], [0.225, 0.15], [0.24, 0.16], [0.243, 0.14], [0.2, 0.13]], (i, j) => tint(iron, j < 3 ? 0.7 : 1), METAL, 22)
  // A tray with thirteen mugs for twelve people, near the fire.
  b.box(1.35, 0.03, 0.72, 0.62, 0.02, 0.4, tint(plank, 1.2), 0.01, WOOD)
}
const lanterne = (b, x, y, z) => {
  b.pipe([V(x, y + 0.3, z), V(x, y + 0.14, z)], 0.006, iron, METAL, 5)
  b.lathe(x, y, z, [[-0.13, 0.045], [-0.12, 0.06], [-0.06, 0.085], [0, 0.092], [0.06, 0.085], [0.12, 0.06], [0.13, 0.045]], (i, j) => (j < 1 || j > 5 ? 0x4a2a20 : 0xffd080), LIGHT, 16)
}

// -------------------------------------------------------------- What can be set as a trap
const solo = (fn) => (parent, mat, options) => { const g = group(parent), b = new Batch(); fn(b, options); b.mesh(g, mat); return g }
// Seven spoons on a string, at the height of an ankle. Along x, 1.3 m.
function cuillersDans(b) {
  for (const s of [-1, 1]) { b.pipe([V(s * 0.64, 0, 0), V(s * 0.63, 0.34, 0)], [0.02, 0.014], bark, WOOD, 7); b.ball(s * 0.63, 0.345, 0, 0.02, 0.016, 0.02, heart, WOOD, 7) }
  const y = (x) => 0.3 - 0.045 * (1 - (x / 0.63) ** 2)
  b.pipe(array(15, (i) => { const x = mix(-0.63, 0.63, i / 14); return V(x, y(x), 0) }), 0.0045, 0xe8d8b0, CLOTH, 5)
  for (let i = 0; i < 7; i++) {
    const x = -0.48 + i * 0.16, h = y(x), p = (d) => V(x + 0.012 * sin(i * 3) * d, h - d, 0.003 * i)
    b.pipe([p(0), p(0.06), p(0.11)], [0.004, 0.0038, 0.0055], [0xc9ccd2, 0xc79a52][i % 2], METAL, 6)
    b.ball(x, h - 0.128, 0.003 * i, 0.016, 0.023, 0.006, [0xd9dce2, 0xd9ab5e][i % 2], METAL, 10)
  }
}
// A bowl of flour on a slat that asks only to tip.
function farineDans(b) {
  b.place(0, 0.05, 0, [0, 0, 0.1], () => {
    b.box(0, 0, 0, 0.62, 0.022, 0.12, tint(plank, 1.3), 0.006, WOOD)
    b.lathe(0.13, 0.011, 0, [[0, 0.06], [0.012, 0.075], [0.07, 0.125], [0.1, 0.14], [0.105, 0.132], [0.085, 0.12]], (i, j) => tint(0x9a5a3c, j === 3 ? 1.2 : 0.95), STONE, 22)
    b.lathe(0.13, 0.09, 0, [[0, 0.122], [0.03, 0.09], [0.062, 0.04], [0.072, 0.001]], 0xf6efdf, CLOTH, 18)
  })
  b.pipe([V(-0.02, 0, -0.07), V(-0.02, 0, 0.07)], 0.032, bark, WOOD, 9)
}
// Dried peas. Nobody has ever crossed them with dignity.
function poisDans(b) {
  for (let i = 0; i < 130; i++) { const a = wild(i) * TAU, d = 0.56 * Math.sqrt(wild(i + 300)); b.ball(d * cos(a) * 1.1, 0.016, d * sin(a) * 0.72, 0.0165, 0.016, 0.0165, tint([0x9fae5a, 0xb9b765, 0x8a9a4c][i % 3], 0.9 + 0.2 * wild(i + 9)), STONE, 7) }
  b.place(0.62, 0.06, 0.18, [0, 0.4, PI / 2 - 0.12], () => { b.lathe(0, -0.09, 0, [[0, 0.05], [0.01, 0.062], [0.1, 0.066], [0.14, 0.05], [0.16, 0.048], [0.16, 0.04]], 0x7d6a8a, STONE, 16) })
}
// The chopping block that carries the bowl along the ground paths, its top at 0.59 m.
export const billot = solo((b) => {
  b.lathe(0, 0, 0, [[0, 0.2], [0.03, 0.185], [0.2, 0.163], [0.42, 0.158], [0.56, 0.17], [0.578, 0.164]], (i, j) => tint(bark, 0.8 + 0.35 * wild(i * 7 + j)), WOOD, 20)
  b.lathe(0, 0.576, 0, [[0, 0.165], [0.012, 0.16], [0.014, 0.001]], heart, WOOD, 20)
  b.place(0, 0.5905, 0, [PI / 2, 0, 0], () => { for (let i = 1; i < 5; i++) b.ring(0, 0, 0, 0.032 * i, 0.033 * i, 0.0016, tint(bark, 1.15), WOOD, 20, 4) })
  for (let i = 0; i < 4; i++) { const a = 0.5 + i * 1.7; b.box(0.09 * cos(a), 0.592, 0.09 * sin(a), 0.07, 0.003, 0.006, tint(bark, 0.7), 0.001, WOOD) }
})
export const pieges = { cuillers: solo(cuillersDans), farine: solo(farineDans), pois: solo(poisDans) }
// The pot of flour once it has emptied itself over somebody: the bowl, as a hat.
export const bolRenverse = solo((b) => { b.lathe(0, 0, 0, [[0, 0.132], [0.005, 0.14], [0.035, 0.125], [0.093, 0.075], [0.105, 0.06], [0.106, 0.001]], 0x9a5a3c, STONE, 22) })
// A blanket over somebody who sleeps. k opens it, from the feet to the chin.
export const couverture = solo((b, { couleur = 0x4a5f86, bosse = 0.3 } = {}) => {
  const nx = 20, nz = 14, L = 1.35, W = 1.05
  const h = (u, v) => { const c = Math.max(0, 1 - ((v - 0.5) * 2.1) ** 2), l = 0.62 + 0.38 * Math.exp(-(((u - 0.72) / 0.2) ** 2)) + 0.16 * Math.exp(-(((u - 0.2) / 0.16) ** 2)); return 0.022 + bosse * c * l * Math.min(1, (1.06 - u) * 9) * Math.min(1, u * 8 + 0.3) + 0.012 * sin(u * 23 + v * 9) * c + 0.008 * sin(v * 31 + u * 4) }
  const at = (i, j) => { const u = i / nx, v = j / nz; return V((u - 0.5) * L + 0.02 * sin(v * 9), h(u, v), (v - 0.5) * W * (1 + 0.05 * sin(u * 7)) ) }
  b.skin(array(nz + 1, (j) => array(nx + 1, (i) => at(i, nz - j))), (i, j) => (i > nx - 3 ? 0xeadcb8 : j % 5 === 2 ? tint(couleur, 1.22) : tint(couleur, 0.94 + 0.08 * wild(i + j * 3))), CLOTH, true, false)
  // The lining, two centimetres under, and the edge all around.
  const sous = (i, j) => at(i, j).add(V(0, -0.02, 0)), bord = (p, q, c) => { b.face(at(...p), at(...q), sous(...q), sous(...p), c, CLOTH); b.face(at(...q), at(...p), sous(...p), sous(...q), c, CLOTH) }
  b.skin(array(nz + 1, (j) => array(nx + 1, (i) => sous(i, j))), tint(couleur, 0.7), CLOTH, true, false)
  for (let i = 0; i < nx; i++) for (const j of [0, nz]) bord([i, j], [i + 1, j], i > nx - 3 ? 0xeadcb8 : couleur)
  for (let j = 0; j < nz; j++) { bord([0, j], [0, j + 1], couleur); bord([nx, j], [nx, j + 1], 0xeadcb8) }
})
// What came out of the egg. Awake, wet, and already of an opinion.
export const poussin = solo((b) => {
  b.ball(0, 0.034, 0.004, 0.03, 0.03, 0.036, (i, j) => tint(0xf4cf55, 0.92 + 0.1 * wild(i + j)), CLOTH, 14)
  b.ball(0, 0.07, -0.016, 0.022, 0.021, 0.022, 0xf8d964, CLOTH, 14)
  b.place(0, 0.067, -0.038, [-PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[0, 0.006], [0.012, 0.0008]], 0xe8842c, STONE, 8))
  for (const s of [-1, 1]) { b.ball(s * 0.014, 0.074, -0.031, 0.0042, 0.005, 0.003, 0x18120e, STONE, 8); b.ball(s * 0.028, 0.036, 0.008, 0.008, 0.017, 0.022, 0xe9bf45, CLOTH, 9); b.pipe([V(s * 0.011, 0.012, 0), V(s * 0.012, 0, -0.006)], 0.0024, 0xe8842c, STONE, 5) }
  for (let i = 0; i < 3; i++) b.pipe([V(0, 0.09, -0.012 + i * 0.006), V(0.004 * (i - 1), 0.102, -0.01 + i * 0.008)], [0.003, 0.0008], 0xf8e08a, CLOTH, 5)
})
export const coquille = solo((b, { haut = false } = {}) => {
  const n = 18, dents = (i) => 0.006 * sin(i * 2.6) + 0.004 * sin(i * 5.3), prof = [[0, 0.001], [0.004, 0.02], [0.018, 0.036], [0.034, 0.041]]
  const ligne = (f) => prof.map(([y, r], j) => array(n, (i) => { const a = (i / n) * TAU; return V(r * f * cos(a), y + (j === 3 ? dents(i) : 0) + (1 - f) * 0.02, r * f * sin(a)) }))
  b.place(0, haut ? 0.06 : 0, 0, haut ? [PI, 0, 0] : 0, () => { b.skin(ligne(1), 0xf2e4d2, STONE); b.skin(ligne(0.94).reverse(), 0xfaf2e6, STONE) })
})

// parent: the stage. Everything is given back by whoever clears the stage.
export function refuge(parent, mat) {
  const root = group(parent), fixe = group(root), b = new Batch()
  sol(b); foyer(b); murs(b); pignon(b); charpente(b); linge(b); objets(b); lanterne(b, 3.4, 1.72, 1.38)
  b.mesh(fixe, mat)
  // The door, on its hinges. Its outside is the night.
  const porte = group(root, LX - 0.01, 0, 0.88), p = new Batch()
  for (let i = 0; i < 5; i++) p.box(0, 0.99, 0.1 + i * 0.205, 0.05, 1.94, 0.2, tint(plank, 0.95 + 0.2 * wild(i + 60)), 0.008, WOOD)
  for (const y of [0.42, 1.52]) p.box(-0.034, y, 0.5, 0.025, 0.12, 0.98, tint(plank, 0.8), 0.006, WOOD)
  for (const y of [0.42, 1.52]) p.box(-0.05, y, 0.3, 0.008, 0.045, 0.58, iron, 0.002, METAL)
  p.ring(-0.06, 0.98, 0.93, 0.04, 0.05, 0.007, iron, METAL, 16, 5)
  p.mesh(porte, mat)
  // Flames: a few tongues that never agree.
  const langues = array(9, (i) => {
    const g = group(root), q = new Batch(), h = [0.92, 0.7, 0.62, 0.54, 0.5, 0.42, 0.4, 0.34, 0.3][i], r = [0.16, 0.13, 0.12, 0.11, 0.1, 0.09, 0.085, 0.08, 0.07][i]
    q.lathe(0, 0, 0, array(9, (j) => { const t = j / 8; return [h * t, r * sin(PI * Math.min(1, 0.16 + 0.84 * t)) ** 0.9 * (1 - 0.35 * t) + 0.001] }), (_, j) => [0xffe9a8, 0xffdf8c, 0xffc95a, 0xffab34, 0xff8a22, 0xf56a1a, 0xe44f16, 0xc93a14, 0xa82c12][j], LIGHT, 10, (v, a, j) => { v.x += 0.03 * sin(j * 0.9 + i); v.z += 0.03 * cos(j * 0.8 + i * 2) })
    q.mesh(g, mat)
    const a = i ? (i / 8) * TAU : 0, d = i ? 0.1 + 0.05 * wild(i) : 0
    return { g, x: FEU.x + d * cos(a), z: d * sin(a), i }
  })
  // k: 1 a great fire, 0.2 embers.
  let vif = 1
  return {
    root, porte,
    ouvre(k) { porte.rotation.y = 1.75 * k },
    get vif() { return vif },
    feu(k) { vif = k },
    update(dt, time) {
      for (const { g, x, z, i } of langues) {
        const s = (0.84 + 0.16 * sin(time * (6.1 + i * 0.9) + i * 2) + 0.1 * sin(time * (11.3 + i) + i)) * vif
        g.visible = s > 0.12 && (vif > 0.45 || i > 3)
        g.position.set(x + 0.02 * sin(time * 4.3 + i), 0.13, z + 0.02 * cos(time * 3.7 + i))
        g.scale.set(0.7 + 0.3 * vif, Math.max(0.05, s), 0.7 + 0.3 * vif)
        g.rotation.set(0.12 * sin(time * 3.1 + i), time * (i % 2 ? 0.7 : -0.6), 0.12 * cos(time * 2.7 + i))
      }
    },
  }
}
