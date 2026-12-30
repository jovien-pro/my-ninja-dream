import { Batch, V, STONE, METAL, CLOTH, LEAF, LIGHT, WOOD, GOLD, ROOF, PI, sin, cos, array, tint, mix, clamp, group } from '../../../geo.js'
import { craft } from '../../../roomCraft.js'
import { rosace, tasseDans } from './larcins.js'
import { mot } from './decor.js'

// The tower, sawn in two like a doll's house. The lens looks towards -z. Three
// floors of four metres, one long way down: right, left, then right again and
// out into the yard where the washing dries. The front lane is for walking, the back one for the stairs.
export const X = 11, ETAGE = 4, FONDZ = -3.4, devant = -1.15, derriere = -2.68, LINTEAU = 2.15
const lacquer = 0x4a241c, vermilion = 0x9c3526, dark = 0x2e1d1a, brass = 0xc2944a, plank = 0x5a3f2e, coupe = 0x7a2a22, linge = 0xf1ede4, tuile = 0x3f6663
const wild = (i) => { const v = Math.sin(i * 91.7 + 4.3) * 43758.5453; return v - Math.floor(v) }
const teintes = [0xc9b086, 0x6f7f94, 0xb58f62]

// ------------------------------------------------------------------ The way down
const MARCHES = 20, giron = 0.32, haut = ETAGE / MARCHES
const etapes = [
  [-9.9, 8, devant], [2.35, 8, devant], [3.15, 8, -1.9], [3.6, 8, derriere], [10, 4, derriere], [10.38, 4, -2.35], [10.5, 4, -1.9], [10.36, 4, -1.4], [9.9, 4, devant],
  [-2.45, 4, devant], [-3.15, 4, -1.9], [-3.6, 4, derriere], [-10, 0, derriere], [-10.38, 0, -2.35], [-10.5, 0, -1.9], [-10.36, 0, -1.4], [-9.9, 0, devant], [16.4, 0, devant],
]
const longs = [0]
for (let i = 1; i < etapes.length; i++) longs.push(longs[i - 1] + Math.hypot(etapes[i][0] - etapes[i - 1][0], etapes[i][2] - etapes[i - 1][2]))
export const FIN = longs.at(-1)
const troncon = (s) => { let i = 0; while (i < longs.length - 2 && s > longs[i + 1]) i++; return i }
// Where one stands after s metres: position, heading, and the tread under a foot.
export function chemin(s) {
  s = clamp(s, 0, FIN)
  const at = (q) => { const i = troncon(q), t = (q - longs[i]) / (longs[i + 1] - longs[i]), a = etapes[i], b = etapes[i + 1]; return { x: mix(a[0], b[0], t), y: mix(a[1], b[1], t), z: mix(a[2], b[2], t), i } }
  const p = at(s), a = at(Math.max(0, s - 0.35)), b = at(Math.min(FIN, s + 0.35)), dx = b.x - a.x, dz = b.z - a.z
  return { ...p, yaw: Math.atan2(-dx, -dz), sens: dx, escalier: p.i === 3 || p.i === 11, etage: p.i < 3 ? 2 : p.i < 12 ? 1 : 0 }
}
export function marche(s) {
  const i = troncon(clamp(s, 0, FIN)), y = etapes[i][1]
  if (i !== 3 && i !== 11) return y
  return y - haut * Math.min(MARCHES, Math.floor((s - longs[i]) / giron) + 1)
}
// The length where the front lane of a floor passes at x.
export const passe = (etage, x) => { const i = [16, 8, 0][etage], [a, b] = [etapes[i], etapes[i + 1]]; return longs[i] + Math.abs(x - a[0]) * Math.sign(b[0] - a[0]) * Math.sign(x - a[0]) }
export const escaliers = [[longs[3], longs[4]], [longs[11], longs[12]]]
// What is lower than a tall gentleman.
export const portes = [{ etage: 2, x: -4.75 }, { etage: 2, x: 1.15 }, { etage: 1, x: -1.9 }, { etage: 0, x: X }].map((p) => ({ ...p, s: passe(p.etage, p.x), h: LINTEAU }))
export const lignes = [-1.2, 5.4, 8.1].map((x) => ({ etage: 0, x, s: passe(0, x), h: 2.12 }))

// --------------------------------------------------------------------- Carpentry
function planches(b, x0, x1, y, seed) {
  // Boards run along x, five rows deep, with their nails.
  for (let r = 0; r < 7; r++) {
    const z0 = FONDZ + (r * -FONDZ) / 7, z1 = FONDZ + ((r + 1) * -FONDZ) / 7
    let x = x0
    for (let i = 0; x < x1 - 0.01; i++) {
      const l = Math.min(x1 - x, 1.5 + 1.5 * wild(seed + r * 7 + i * 3)), e = 0.006
      b.face(V(x + e, y, z1 - e), V(x + l - e, y, z1 - e), V(x + l - e, y, z0 + e), V(x + e, y, z0 + e), tint(plank, 0.82 + 0.34 * wild(seed + r * 13 + i * 5)), WOOD)
      for (const u of [0.05, l - 0.05]) if (l > 0.4) b.box(x + u, y + 0.001, (z0 + z1) / 2, 0.018, 0.004, 0.018, tint(plank, 0.5), 0, METAL)
      x += l
    }
  }
}
// The thickness of the building, where the saw went through: lacquer, two fillets.
function section(b, x, y, w, h) {
  b.box(x, y, -0.05, w, h, 0.1, coupe, 0.012, WOOD)
  const s = Math.min(w, h) * 0.5 - 0.045
  if (s > 0.02) for (const k of [-1, 1]) w > h ? b.box(x, y + k * s, 0.002, w - 0.06, 0.016, 0.012, brass, 0.003, GOLD) : b.box(x + k * s, y, 0.002, 0.016, h - 0.06, 0.012, brass, 0.003, GOLD)
}
function dalle(b, x0, x1, y, seed) {
  const w = x1 - x0, x = (x0 + x1) / 2
  section(b, x, y - 0.225, w, 0.45)
  b.box(x, y - 0.24, FONDZ / 2, w, 0.4, -FONDZ - 0.06, tint(dark, 0.9), 0, WOOD)
  planches(b, x0, x1, y, seed)
  // Joists, seen from below.
  for (let i = 0, n = Math.round(w / 0.9); i < n; i++) b.box(x0 + ((i + 0.5) * w) / n, y - 0.5, FONDZ / 2 - 0.05, 0.16, 0.16, -FONDZ - 0.3, tint(lacquer, 0.9 + 0.2 * wild(i + seed)), 0.015, WOOD)
}
// A wall seen from inside, with holes [x, y, w, h] left for windows.
function mur(b, x0, x1, y0, y1, c, trous = []) {
  const xs = [x0, x1, ...trous.flatMap(([x, , w]) => [x - w / 2, x + w / 2])].sort((a, z) => a - z), z = FONDZ
  for (let i = 0; i + 1 < xs.length; i++) {
    const a = xs[i], e = xs[i + 1], m = (a + e) / 2
    if (e - a < 1e-4) continue
    const t = trous.find(([x, , w]) => Math.abs(m - x) < w / 2)
    const pans = t ? [[y0, t[1] - t[3] / 2], [t[1] + t[3] / 2, y1]] : [[y0, y1]]
    for (const [u, v] of pans) if (v - u > 0.01) { b.face(V(a, u, z), V(e, u, z), V(e, v, z), V(a, v, z), c, CLOTH); b.face(V(e, u, z - 0.25), V(a, u, z - 0.25), V(a, v, z - 0.25), V(e, v, z - 0.25), 0xb9b2a4, STONE) }
  }
}
function lambris(b, x0, x1, y, c = lacquer) {
  const { slab } = craft(b), n = Math.max(1, Math.round((x1 - x0) / 0.82)), w = (x1 - x0) / n
  b.box((x0 + x1) / 2, y + 0.45, FONDZ + 0.02, x1 - x0, 0.9, 0.05, tint(c, 0.82), 0, WOOD)
  b.box((x0 + x1) / 2, y + 0.06, FONDZ + 0.06, x1 - x0, 0.12, 0.07, dark, 0.01, WOOD)
  b.box((x0 + x1) / 2, y + 0.93, FONDZ + 0.07, x1 - x0, 0.055, 0.1, tint(vermilion, 0.85), 0.012, WOOD)
  for (let i = 0; i < n; i++) b.place(x0 + (i + 0.5) * w, y + 0.5, FONDZ + 0.05, [PI / 2, 0, 0], () => slab(0, 0, 0, w - 0.14, 0.03, 0.58, tint(c, 1 + 0.14 * wild(i + x0 * 3)), { r: 0.04, lip: 0.014, k: 3 }))
}
// A wall across the way, and the opening nobody that tall can go through.
function travers(b, x, y, { epais = 0.3, h = LINTEAU, plafond = 3.32, teinte = 0xc9b086 } = {}) {
  const H = plafond - h
  b.box(x, y + h + H / 2, (FONDZ - 0.1) / 2, epais - 0.02, H, -FONDZ - 0.12, teinte, 0, CLOTH)
  section(b, x, y + h + H / 2, epais, H)
  // The back half of the wall comes down to the floor.
  b.box(x, y + h / 2, (FONDZ - 1.98) / 2, epais - 0.04, h, -FONDZ - 1.98, tint(teinte, 0.94), 0, CLOTH)
  for (const z of [-1.96, -0.06]) b.box(x, y + h / 2, z, epais + 0.1, h, 0.12, z < -1 ? vermilion : tint(vermilion, 1.05), 0.018, WOOD, z > -1 ? 0 : 1)
  b.box(x, y + h + 0.05, -1, epais + 0.14, 0.14, 2.06, vermilion, 0.022, WOOD)
  for (const s of [-1, 1]) b.box(x + s * (epais / 2 + 0.072), y + h + 0.05, -1, 0.008, 0.05, 1.8, brass, 0.002, GOLD)
  // Rubbed pale by the hats of the tall ones.
  b.box(x, y + h - 0.022, -1.1, epais + 0.02, 0.008, 0.5, tint(vermilion, 1.5), 0.002, WOOD)
}
function escalier(b, x0, y, sens) {
  // x0: the top. sens: which way it goes down.
  const z0 = -3.36, z1 = -2.02, w = z1 - z0, zm = (z0 + z1) / 2
  for (let i = 0; i < MARCHES; i++) {
    const x = x0 + sens * (i + 0.5) * giron, h = y - (i + 1) * haut
    b.box(x + sens * 0.012, h - 0.022, zm, giron + 0.05, 0.044, w, tint(0x6e4a34, 0.92 + 0.2 * wild(i * 3)), 0.012, WOOD)
    b.box(x - sens * (giron / 2 - 0.01), h + haut / 2 - 0.03, zm, 0.02, haut - 0.04, w - 0.04, tint(lacquer, 0.8), 0, WOOD)
    // Runner, held by a rod.
    b.box(x + sens * 0.012, h + 0.004, zm, giron + 0.052, 0.01, w * 0.56, i % 2 ? 0x8a2f2b : 0x822a28, 0.004, CLOTH)
    b.pipe([V(x - sens * (giron / 2 - 0.028), h + 0.016, zm - w * 0.32), V(x - sens * (giron / 2 - 0.028), h + 0.016, zm + w * 0.32)], 0.008, brass, GOLD, 6)
  }
  // The string on the side of the lens, closed below like a cupboard.
  const L = MARCHES * giron, a = (x, dy) => V(x, y - ((x - x0) * sens * ETAGE) / L + dy, z1 + 0.03)
  for (const [u, v, c, z] of [[-0.34, 0.1, tint(lacquer, 1.15), 0], [0.1, 0.13, brass, 0.006]]) {
    const p = [a(x0, u), a(x0 + sens * L, u), a(x0 + sens * L, v), a(x0, v)].map((q) => q.add(V(0, 0, z)))
    b.face(...(sens > 0 ? p : [p[1], p[0], p[3], p[2]]), c, u < 0 ? WOOD : GOLD)
  }
  const bas = y - ETAGE
  for (let i = 0; i < 8; i++) {
    const xa = x0 + sens * (i * L) / 8, xe = x0 + sens * ((i + 1) * L) / 8, ya = y - (i * ETAGE) / 8 - 0.34, ye = y - ((i + 1) * ETAGE) / 8 - 0.34
    if (ye < bas + 0.05 && ya < bas + 0.05) continue
    const p = [V(xa, bas, z1 + 0.02), V(xe, bas, z1 + 0.02), V(xe, Math.max(bas, ye), z1 + 0.02), V(xa, Math.max(bas, ya), z1 + 0.02)]
    b.face(...(sens > 0 ? p : [p[1], p[0], p[3], p[2]]), tint(lacquer, 0.7 + 0.12 * (i % 2)), WOOD)
    b.box(xa, (bas + ya) / 2, z1 + 0.04, 0.05, Math.max(0.02, ya - bas), 0.04, tint(vermilion, 0.72), 0.008, WOOD)
  }
  // Banisters and a rail polished by sixty years of hands.
  for (let i = 0; i < MARCHES; i += 1) {
    const x = x0 + sens * (i + 0.5) * giron, h = y - (i + 1) * haut
    b.lathe(x, h, z1 - 0.03, [[0, 0.016], [0.12, 0.016], [0.2, 0.03], [0.3, 0.02], [0.55, 0.015], [0.72, 0.024], [0.8, 0.014], [0.86, 0.014]], tint(vermilion, 0.9), WOOD, 8)
  }
  b.pipe(array(9, (i) => V(x0 + (sens * i * L) / 8, y - (i * ETAGE) / 8 + 0.8, z1 - 0.03)), 0.036, 0x7a4a30, WOOD, 10)
  for (const [x, h] of [[x0, y], [x0 + sens * (L + 0.06), bas]]) {
    b.box(x, h + 0.55, z1 - 0.03, 0.13, 1.1, 0.13, vermilion, 0.02, WOOD)
    b.ball(x, h + 1.17, z1 - 0.03, 0.085, 0.085, 0.085, brass, GOLD, 16)
  }
}
function lanterne(b, x, y, z, clair, s = 1) {
  if (!clair) {
    b.pipe([V(x, y + 0.22 * s, z), V(x, y + 0.6, z)], 0.007, tint(brass, 0.7), METAL, 5)
    for (const k of [-0.2, 0.2]) b.lathe(x, y + k * s, z, [[-0.02, 0.07 * s], [0, 0.1 * s], [0.02, 0.07 * s]], lacquer, WOOD, 16)
    b.lathe(x, y - 0.34 * s, z, [[0, 0.004], [0.05, 0.012], [0.12, 0.006]], vermilion, CLOTH, 8)
  }
  b.lathe(x, y - 0.18 * s, z, array(9, (j) => [j * 0.045 * s, (0.09 + 0.055 * sin((j / 8) * PI)) * s * (j % 2 ? 1 : 0.95) * (clair ? 1.004 : 1)]), clair ? 0xffc879 : 0xc9b78e, clair ? LIGHT : CLOTH, 16)
}
// Twelve frames, eleven faces: each a few strokes, all different.
const gens = [[0xe4b793, 0xd8d4cc, 0x6a3a44], [0xc98f66, 0x2b2430, 0x37506a], [0xf0c9a6, 0x8a4a2c, 0x4b5a3a], [0xd9a07a, 0x9a9590, 0x6b5a3a], [0xb97a52, 0x1f1a22, 0x7a3a2e], [0xefc7a8, 0xc9a25a, 0x3a4a64], [0xe0ac86, 0x4a3a52, 0x5a4a6a], [0xcf9468, 0xe8e4dc, 0x35505a], [0xf2d0b2, 0x5a2f24, 0x74603a], [0xd8a27c, 0x33303a, 0x8a5a3a], [0xe8bd98, 0xb0aaa2, 0x4a5f52]]
function portrait(b, x, y, z, i, vide) {
  const w = 0.44, h = 0.6
  if (vide) {
    // A paler patch where something hung for years, its nail, and a thread of dust.
    b.box(x, y, z + 0.003, w + 0.05, h + 0.05, 0.004, tint(teintes[0], 1.2), 0, CLOTH)
    b.pipe([V(x, y + h / 2 + 0.05, z), V(x, y + h / 2 + 0.055, z + 0.05)], 0.006, 0x55504c, METAL, 6)
    return
  }
  const [peau, poil, habit] = gens[i], q = wild(i * 5)
  b.box(x, y, z + 0.012, w, h, 0.02, tint([0x3f4a44, 0x4a3a34, 0x39424f][i % 3], 1), 0, CLOTH)
  for (const s of [-1, 1]) { b.box(x + (s * w) / 2, y, z + 0.025, 0.045, h + 0.045, 0.05, i % 4 === 1 ? brass : lacquer, 0.01, i % 4 === 1 ? GOLD : WOOD); b.box(x, y + (s * h) / 2, z + 0.025, w + 0.045, 0.045, 0.05, i % 4 === 1 ? brass : lacquer, 0.01, i % 4 === 1 ? GOLD : WOOD) }
  const Z = z + 0.026, large = 0.13 + 0.05 * q
  b.ball(x, y - 0.205, Z, large + 0.03, 0.088, 0.012, habit, CLOTH, 18)
  b.box(x, y - 0.25, Z + 0.002, (large + 0.03) * 1.7, 0.08, 0.008, habit, 0, CLOTH)
  b.tri(V(x - 0.045, y - 0.075, Z + 0.013), V(x, y - 0.17, Z + 0.013), V(x + 0.045, y - 0.075, Z + 0.013), 0xf0e6d0, CLOTH)
  b.ball(x, y - 0.075, Z + 0.002, 0.036, 0.05, 0.01, tint(peau, 0.88), CLOTH, 12)
  b.ball(x, y + 0.07 + 0.02 * q, Z - 0.002, 0.098 + 0.03 * wild(i), 0.115 + 0.03 * wild(i + 9), 0.01, poil, CLOTH, 18)
  b.ball(x, y + 0.035, Z + 0.004, 0.072 + 0.012 * q, 0.092, 0.012, peau, CLOTH, 18)
  b.ball(x, y + 0.105, Z + 0.011, 0.07, 0.03, 0.008, poil, CLOTH, 14)
  for (const s of [-1, 1]) { b.ball(x + s * 0.027, y + 0.045, Z + 0.016, 0.008, 0.0075, 0.003, 0x1d1720, WOOD, 8); b.box(x + s * 0.028, y + 0.066, Z + 0.016, 0.026, 0.006, 0.003, tint(poil, 0.8), 0, CLOTH) }
  b.box(x, y - 0.01, Z + 0.016, 0.03, 0.006, 0.003, 0x8a4a40, 0, CLOTH)
  if (i % 3 === 0) b.ball(x, y - 0.035, Z + 0.012, 0.045, 0.05, 0.008, poil, CLOTH, 12)
  if (i % 4 === 2) for (const s of [-1, 1]) b.ring(x + s * 0.027, y + 0.045, Z + 0.018, 0.02, 0.018, 0.0028, brass, GOLD, 14, 4)
}

function dehorsDans(b) {
  // The ground, sawn too: grass, black earth, stones.
  const n = 60, x0 = -19, x1 = 24, ligne = (x) => (Math.abs(x) < X + 0.3 ? -0.45 : -0.01 + 0.03 * sin(x * 1.3))
  const xs = array(n, (i) => mix(x0, x1, i / (n - 1)))
  b.skin([0, -0.1, -0.42, -1.2, -3.4].map((d, r) => xs.map((x) => V(x, ligne(x) + d + (r && r < 4 ? 0.05 * sin(x * 2 + r * 3) : 0), 0.02))).reverse(), (i, j) => (Math.abs(xs[i] ?? 0) < X + 0.3 && j > 2 ? 0x4a3426 : [0x1d1614, 0x2b1f1a, 0x4a3426, 0x40582f, 0x5b7a3f][j] ?? 0x5b7a3f), STONE, false, false)
  for (let i = 0; i < 46; i++) { const x = mix(x0, x1, wild(i)), y = -0.75 - 2.2 * wild(i + 50); b.ball(x, y, 0.02, 0.06 + 0.16 * wild(i + 7), 0.05 + 0.09 * wild(i + 3), 0.05, tint(0x6f675f, 0.7 + 0.5 * wild(i + 21)), STONE, 10) }
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? X + 0.3 : -X - 8.4, x1 = s > 0 ? X + 13.2 : -X - 0.3
    b.skin(array(13, (j) => array(37, (i) => { const x = mix(x0, x1, i / 36), z = 0.03 - (j / 12) * 7.6; return V(x, 0.03 * sin(x * 1.3) - 0.01 + 0.05 * sin(z * 1.7 + x) * (z < -0.3 ? 1 : 0), z) })), (i, j) => tint(0x52703a, 0.86 + 0.16 * wild(i * 3 + j * 17)), LEAF, true, false)
    // Tufts, taller near the wall and along the cut.
    for (let i = 0; i < 90; i++) {
      const x = mix(x0 + 0.1, x1 - 0.1, wild(i + s * 40 + 200)), z = i % 3 ? -0.1 - 6.6 * wild(i + 310) : -0.04 - 0.1 * wild(i), h = 0.09 + 0.16 * wild(i + 77)
      if (z < -0.42 && z > -1.95 && x < 18.4) continue
      for (let k = 0; k < 4; k++) { const a = k * 1.7 + i, u = 0.05 * cos(a), v = 0.05 * sin(a); b.tri(V(x + u * 0.3 - 0.014, 0, z + v * 0.3), V(x + u * 0.3 + 0.014, 0, z + v * 0.3), V(x + u * 1.6, h * (0.7 + 0.3 * wild(k + i)), z + v), tint(0x6f9147, 0.8 + 0.4 * wild(i + k)), LEAF) }
    }
  }
  // Stepping stones, from the last door to the washing.
  for (let i = 0; i < 9; i++) { const x = 11.85 + i * 0.74, r = 0.31 + 0.05 * wild(i); b.lathe(x, -0.05, -1.17 + 0.16 * (i % 2 ? 1 : -1) * wild(i + 5), [[0, r], [0.07, r], [0.095, r * 0.9], [0.1, 0.02]], tint(0x8d8a86, 0.85 + 0.25 * wild(i + 31)), STONE, 11, null, false) }
}

function exterieur(b) {
  // Outer walls, and small roofs of glazed tiles.
  for (const s of [-1, 1]) {
    for (const f of [0, 1, 2]) {
      const y = f * ETAGE, trou = s > 0 && !f
      if (trou) section(b, X + 0.16, (LINTEAU + 0.1 + 3.55) / 2, 0.32, 3.55 - LINTEAU - 0.1)
      else section(b, s * (X + 0.16), y + 1.775, 0.32, 3.55)
      b.box(s * (X + 0.17), y + 3.775, FONDZ / 2 - 0.1, 0.3, 0.47, -FONDZ, lacquer, 0, WOOD)
      section(b, s * (X + 0.16), y + 3.775, 0.32, 0.45)
      const h0 = trou ? LINTEAU + 0.1 : 0
      b.box(s * (X + 0.17), y + (h0 + 3.55) / 2, FONDZ / 2 - 0.1, 0.3, 3.55 - h0, -FONDZ, f ? 0xb9a888 : 0x8d8577, 0, f ? CLOTH : STONE)
      if (trou) b.box(X + 0.17, 1.12, (FONDZ - 1.98) / 2, 0.3, 2.25, -FONDZ - 1.98, 0x8d8577, 0, STONE)
      // A small roof between two floors.
      const ye = y + 3.62, x = s * (X + 0.3)
const pente = (u) => ye + 0.42 - 0.5 * u + 0.09 * u * u * u
      b.skin([0, 0.35, 0.7, 1, 1.25].map((u) => [0.06, FONDZ - 0.4].map((z) => V(x + s * u, pente(u), z))).map((r) => (s > 0 ? r.reverse() : r)), tint(tuile, 0.8), ROOF, false, false)
      b.skin([0, 0.35, 0.7, 1, 1.25].map((u) => [0.06, FONDZ - 0.4].map((z) => V(x + s * u, pente(u) - 0.09, z))).map((r) => (s > 0 ? r : r.reverse())), lacquer, WOOD, false, false)
      for (let i = 0; i < 9; i++) { const z = mix(0.02, FONDZ - 0.34, i / 8); b.pipe([0, 0.35, 0.7, 1, 1.28].map((u) => V(x + s * u, pente(u) + 0.02, z)), 0.05, tint(tuile, 0.92 + 0.2 * wild(i + f * 9)), ROOF, 8); b.ball(x + s * 1.29, pente(1.28) + 0.02, z, 0.02, 0.058, 0.058, tint(tuile, 1.25), ROOF, 10) }
      b.pipe([V(x + s * 0.02, ye + 0.46, 0.08), V(x + s * 0.02, ye + 0.46, FONDZ - 0.42)], 0.075, tint(tuile, 1.12), ROOF, 9)
      b.box(x + s * 1.18, pente(1.18) - 0.12, FONDZ / 2 - 0.17, 0.07, 0.09, -FONDZ + 0.42, vermilion, 0.01, WOOD)
      for (const u of [0.35, 0.8]) b.box(x + s * u, pente(u) - 0.15, 0.03, 0.09, 0.1, 0.06, coupe, 0, WOOD)
    }
  }
  // The red drum of the council above, and its bays asleep.
  const y = 3 * ETAGE - 0.45
  section(b, 0, y + 0.225, 2 * X + 0.6, 0.45)
  b.box(0, y + 0.24, FONDZ / 2, 2 * X, 0.42, -FONDZ, dark, 0, WOOD)
  b.lathe(0, y + 0.45, -9.6, [[0, 11.2], [0.5, 11.2], [0.6, 11.8], [0.9, 11.8], [1, 11.5], [4.4, 11.5], [4.5, 12]], (i, j) => (j > 3 ? 0xb9a888 : j > 1 ? tint(vermilion, 0.9) : 0x7a2f22), WOOD, 48)
  for (let i = -3; i <= 3; i++) { const a = i * 0.26; b.place(11.55 * sin(a), y + 3.2, -9.6 + 11.55 * cos(a), [0, a, 0], () => { b.box(0, 0, 0, 2.1, 2, 0.1, 0x1b2436, 0, STONE); for (const u of [-1.05, -0.35, 0.35, 1.05]) b.box(u, 0, 0.06, 0.09, 2.1, 0.08, lacquer, 0.01, WOOD); b.box(0, 1.02, 0.06, 2.3, 0.12, 0.12, vermilion, 0.01, WOOD) }) }
b.lathe(0, y + 4.9, -9.6, [[0, 14.2], [0.12, 14.1], [1.6, 11], [3.6, 6.4], [6.2, 0.4]], (i, j) => (j < 1 ? 0x4a2b22 : tint(tuile, 0.86 + 0.14 * wild(i))), ROOF, 48)
  for (let i = 0; i < 48; i++) { const a = (i / 48) * PI * 2; if (cos(a) < -0.2) continue; b.pipe([[0.14, 14.1], [1.62, 11], [3.62, 6.4]].map(([h, r]) => V(r * sin(a), y + 4.93 + h, -9.6 + r * cos(a))), 0.1, tint(tuile, 1.06), ROOF, 6) }
}

// A mountain of sheets, washed the day before, waiting for somebody to fold them.
function panier(b, x, y, z) {
  b.lathe(x, y, z, [[0, 0.46], [0.04, 0.5], [0.3, 0.58], [0.52, 0.62], [0.56, 0.65], [0.6, 0.62], [0.56, 0.57]], (i, j) => tint(0xb98d57, 0.78 + 0.16 * ((i + j) % 2) + 0.1 * wild(i * 7 + j)), WOOD, 30)
  for (const h of [0.1, 0.2, 0.3, 0.4]) b.ring(x, y + h, z, 0.53 + h * 0.2, 0.53 + h * 0.2, 0.016, 0x8f6a3e, WOOD, 30, 5, PI / 2)
  drapsDans(b, x, y + 0.5, z, 0.6, 0.5, 3)
}
export function drapsDans(b, x, y, z, r, h, graine = 0) {
  // Folds that run down from a top that sinks a little, like bread.
  const N = 40, rangs = [[1.06, -0.12], [1.08, 0.02], [1, 0.22], [0.84, 0.5], [0.62, 0.78], [0.36, 0.96], [0.12, 1]]
  b.skin(rangs.map(([k, v], i) => array(N + 1, (j) => { const a = (j / N) * PI * 2, pli = 1 + 0.07 * sin(a * 7 + graine + v * 3) + 0.05 * sin(a * 11 + graine * 2) - (i > 4 ? 0.08 * sin(a * 3) : 0); return V(x + sin(a) * r * k * pli, y + h * (v + 0.05 * sin(a * 5 + graine) * (1 - v)), z + cos(a) * r * k * pli) })), (j, i) => tint([linge, 0xdfe6ee, 0xf4ead9][Math.floor((j + graine * 4) / 14) % 3], 0.9 + 0.1 * sin(j * 1.1 + i)), CLOTH, true, true)
}

// Two hours and ten minutes. Nobody winds it, it goes on by habit.
function horloge(b, x, y) {
  b.box(x, y + 0.55, FONDZ + 0.16, 0.5, 2.5, 0.3, lacquer, 0.03, WOOD)
  b.box(x, y + 1.86, FONDZ + 0.18, 0.64, 0.12, 0.4, vermilion, 0.03, WOOD)
  b.box(x, y - 0.74, FONDZ + 0.18, 0.62, 0.14, 0.4, vermilion, 0.03, WOOD)
  b.box(x, y + 0.2, FONDZ + 0.312, 0.32, 1.3, 0.01, 0x17110f, 0.01, WOOD)
  b.ball(x, y + 1.36, FONDZ + 0.31, 0.215, 0.215, 0.012, 0xefe4c8, STONE, 28)
  b.ring(x, y + 1.36, FONDZ + 0.32, 0.215, 0.215, 0.014, brass, GOLD, 30, 6)
  for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; b.box(x + 0.175 * sin(a), y + 1.36 + 0.175 * cos(a), FONDZ + 0.326, 0.014, 0.014, 0.004, 0x2b1c18, 0, WOOD) }
  for (const [a, l, w] of [[PI / 2.8, 0.1, 0.016], [PI / 3, 0.155, 0.01]]) b.pipe([V(x, y + 1.36, FONDZ + 0.331), V(x + l * sin(a), y + 1.36 + l * cos(a), FONDZ + 0.331)], w / 2, 0x2b1c18, METAL, 5)
}
// A hanging picture of the pass, as somebody remembers it.
function rouleau(b, x, y) {
  const z = FONDZ + 0.05, w = 1.05, h = 2.1
  b.box(x, y, z, w + 0.22, h + 0.4, 0.012, 0x3a4560, 0.004, CLOTH)
  b.box(x, y, z + 0.008, w, h, 0.01, 0xe6dcc2, 0.002, CLOTH)
  for (const s of [-1, 1]) { b.pipe([V(x - w / 2 - 0.2, y + s * (h / 2 + 0.22), z + 0.03), V(x + w / 2 + 0.2, y + s * (h / 2 + 0.22), z + 0.03)], 0.03, lacquer, WOOD, 10); for (const k of [-1, 1]) b.ball(x + k * (w / 2 + 0.21), y + s * (h / 2 + 0.22), z + 0.03, 0.042, 0.042, 0.042, brass, GOLD, 10) }
  const Z = z + 0.015, mont = (pts, c, d) => { for (let i = 0; i + 1 < pts.length; i++) b.face(V(x + pts[i][0], y - 0.98, Z + d), V(x + pts[i + 1][0], y - 0.98, Z + d), V(x + pts[i + 1][0], y + pts[i + 1][1], Z + d), V(x + pts[i][0], y + pts[i][1], Z + d), c, CLOTH) }
  b.ball(x + 0.22, y + 0.66, Z, 0.13, 0.13, 0.004, 0xc9503a, CLOTH, 20)
  mont([[-0.5, 0.1], [-0.32, 0.42], [-0.2, 0.3], [0, 0.62], [0.12, 0.44], [0.24, 0.5], [0.5, 0.05]], 0xa9b3bd, 0.002)
  mont([[-0.5, -0.2], [-0.28, 0.12], [-0.08, -0.16], [0.1, -0.24], [0.32, 0.16], [0.5, -0.06]], 0x6f7f8c, 0.004)
  mont([[-0.5, -0.62], [-0.2, -0.48], [0.1, -0.66], [0.5, -0.5]], 0x3f4d58, 0.006)
  for (let i = 0; i < 9; i++) b.pipe([V(x - 0.06 + 0.13 * sin(i * 1.1), y - 0.9 + i * 0.075, Z + 0.012), V(x - 0.06 + 0.13 * sin(i * 1.1 + 1.1), y - 0.825 + i * 0.075, Z + 0.012)], 0.006, 0x8a3a2c, CLOTH, 4)
  b.box(x - 0.4, y - 0.86, Z + 0.01, 0.07, 0.07, 0.004, 0xb23a2c, 0, CLOTH)
}

export function tour(parent, mat, { isole = false } = {}) {
  const root = group(parent), b = new Batch(), clair = new Batch(), { slab } = craft(b), anime = {}
  dehorsDans(b)
  exterieur(b)
  // ------------------------------------------------------- Third floor: the portraits
  dalle(b, -X, 3.6, 8, 3)
  mur(b, -X, X, 8, 11.6, teintes[0], [[7.3, 9.95, 2.6, 2.2]])
  lambris(b, -X, 3.55, 8)
  b.box(-0.0, 11.42, FONDZ + 0.1, 2 * X, 0.24, 0.2, lacquer, 0.02, WOOD)
  for (let i = 0; i < 12; i++) portrait(b, -4.1 + i * 0.585 + (i > 7 ? 0.42 : 0), 9.72 + 0.03 * sin(i * 2), FONDZ, i > 9 ? i - 1 : i, i === 10)
  // A long rug, worn in the middle.
  b.box(-3.9, 8.006, -1.2, 11.6, 0.012, 1.12, 0x7c2b2c, 0.004, CLOTH)
  for (const s of [-1, 1]) { b.box(-3.9, 8.009, -1.2 + s * 0.46, 11.5, 0.012, 0.05, 0xc99a50, 0.002, CLOTH); for (let i = 0; i < 24; i++) b.box(-9.45 + i * 0.48, 8.009, -1.2 + s * 0.3, 0.12, 0.012, 0.12, i % 2 ? 0x3f5a66 : 0xc99a50, 0.002, CLOTH) }
  travers(b, portes[0].x, 8)
  travers(b, portes[1].x, 8)
  // Coat pegs: umbrellas, a scarf, seven coats, one peg free since last night.
  b.box(-8.75, 9.86, FONDZ + 0.05, 2.7, 0.16, 0.05, tint(lacquer, 1.2), 0.014, WOOD)
  for (let i = 0; i < 8; i++) {
    const x = -9.95 + i * 0.345, c = [0x5b4a63, 0x6d7a55, 0x8a5a3a, 0x3f5866, 0, 0x7a3f3f, 0x5a5d6a, 0x9a8456][i]
    b.pipe([V(x, 9.86, FONDZ + 0.07), V(x, 9.86, FONDZ + 0.17), V(x, 9.9, FONDZ + 0.2)], 0.013, brass, GOLD, 6)
    if (!c) continue
    const l = 1.05 + 0.32 * wild(i * 3)
    b.skin(array(9, (r) => { const t = r / 8, w = mix(0.05, 0.17, Math.min(1, t * 4)) + 0.03 * t; return array(17, (j) => { const a = (j / 16) * PI * 2; return V(x + sin(a) * w * (1 + 0.1 * sin(a * 5 + i)), 9.84 - t * l, FONDZ + 0.17 + cos(a) * (0.05 + 0.07 * t) * (1 + 0.2 * sin(a * 6 + i))) }) }).reverse(), (_, r) => tint(c, 0.9 + 0.02 * r), CLOTH)
  }
  // Umbrella stand.
  b.lathe(-7.05, 8, -2.95, [[0, 0.15], [0.03, 0.17], [0.3, 0.2], [0.52, 0.17], [0.55, 0.19], [0.53, 0.16], [0.2, 0.15]], 0x56786e, STONE, 22)
  for (let i = 0; i < 4; i++) { const a = i * 1.7, X1 = -7.05 + 0.1 * sin(a), Z1 = -2.95 + 0.1 * cos(a); b.pipe([V(X1, 8.1, Z1), V(X1 + 0.08 * sin(a), 9.02, Z1 + 0.06 * cos(a))], [0.045, 0.018], [0x7a3f3f, 0x3f5866, 0xb9873f, 0x4a4358][i], CLOTH, 9); b.pipe([V(X1 + 0.08 * sin(a), 9.02, Z1 + 0.06 * cos(a)), V(X1 + 0.09 * sin(a), 9.16, Z1 + 0.07 * cos(a)), V(X1 + 0.12 * sin(a) + 0.05, 9.2, Z1), V(X1 + 0.16, 9.12, Z1)], 0.012, 0x7a4a30, WOOD, 6) }
  escalier(b, 3.6, 8, 1)
  for (const [x0, x1, y] of [[3.6, X, 8], [-X, -3.6, 4]]) { b.box((x0 + x1) / 2, y - 0.02, FONDZ + 0.07, x1 - x0, 0.26, 0.14, lacquer, 0.02, WOOD); b.box((x0 + x1) / 2, y + 0.13, FONDZ + 0.09, x1 - x0, 0.05, 0.18, vermilion, 0.012, WOOD); b.box((x0 + x1) / 2, y - 0.17, FONDZ + 0.08, x1 - x0, 0.022, 0.15, brass, 0.004, GOLD) }
  horloge(b, 10.15, 5.0)
  rouleau(b, -9.55, 6.0)
  // The well: a round window, a rail along the edge of the floor.
  for (const u of [-1.3, -0.44, 0.44, 1.3]) b.box(7.3 + u, 9.95, FONDZ, 0.09, 2.2, 0.12, lacquer, 0.012, WOOD)
  for (const v of [-1.1, -0.2, 1.1]) b.box(7.3, 9.95 + v, FONDZ, 2.7, 0.09, 0.14, lacquer, 0.012, WOOD)
  b.box(3.52, 8.5, -0.9, 0.09, 1, 0.09, vermilion, 0.015, WOOD)
  b.box(3.52, 8.94, -0.98, 0.09, 0.07, 1.9, 0x7a4a30, 0.02, WOOD)
  for (let i = 0; i < 7; i++) b.lathe(3.52, 8, -0.2 - i * 0.27, [[0, 0.02], [0.2, 0.034], [0.45, 0.018], [0.75, 0.03], [0.92, 0.016]], tint(vermilion, 0.9), WOOD, 8)

  // ------------------------------------------------- Second floor: the gallery of the moon
  dalle(b, -3.6, X, 4, 41)
  const baies = [-0.35, 2.35]
  mur(b, -X, X, 4, 8.05, teintes[1], [...baies.map((x) => [x, 6.02, 1.5, 2.9]), [-7.3, 5.95, 2.6, 2.2]])
  lambris(b, -3.55, -1.2, 4, 0x34303f)
  lambris(b, 3.2, 3.6, 4, 0x34303f)
  for (const [i, x] of baies.entries()) {
    for (const s of [-1, 1]) b.box(x + s * 0.75, 6.02, FONDZ - 0.04, 0.12, 3, 0.36, tint(lacquer, 1.1), 0.02, WOOD)
    for (const y of [4.53, 7.5]) b.box(x, y, FONDZ - 0.02, 1.7, 0.13, 0.46, tint(lacquer, 1.1), 0.02, WOOD)
    b.box(x, 6.02, FONDZ - 0.1, 0.05, 2.9, 0.06, lacquer, 0.01, WOOD)
    for (let j = 1; j < 5; j++) b.box(x, 4.57 + j * 0.58, FONDZ - 0.1, 1.45, 0.035, 0.05, lacquer, 0.008, WOOD)
    // The moon through the panes, laid on the boards.
    for (let r = 0; r < 5; r++) for (const s of [0, 1]) { const u0 = x - 0.68 + s * 0.71 + 0.34 * (r + 0.1) / 5 * 2, z0 = -3.1 + r * 0.56, z1 = z0 + 0.47, d = 0.34 * 2 * 0.47 / 2.8; clair.face(V(u0 + d, 4.004, z1), V(u0 + 0.62 + d, 4.004, z1), V(u0 + 0.62, 4.004, z0), V(u0, 4.004, z0), 0x33415f, LIGHT) }
    // Long curtains.
    for (const s of [-1, 1]) if (!(i === 0 && s > 0)) b.skin(array(11, (k) => array(15, (j) => V(x + s * (0.83 + 0.42 * (j / 14) * (1 - 0.35 * Math.exp(-(((k - 6) / 1.6) ** 2)))), 7.72 - k * 0.365, FONDZ + 0.16 + 0.05 * sin(j * 1.9)))).map((r) => (s > 0 ? r : r.reverse())).reverse(), (j, k) => tint(0x3f4a72, 0.86 + 0.09 * sin(j * 1.9)), CLOTH, true, false)
    b.pipe([V(x - 1.3, 7.74, FONDZ + 0.17), V(x + 1.3, 7.74, FONDZ + 0.17)], 0.022, brass, GOLD, 8)
  }
  // The deep sill where somebody reads.
  slab(baies[0], 4.5, FONDZ + 0.3, 1.62, 0.1, 0.72, 0x6e4a34, { r: 0.04, lip: 0.02 })
  b.box(baies[0], 4.23, FONDZ + 0.22, 1.5, 0.46, 0.5, tint(0x34303f, 1.2), 0.01, WOOD)
  b.ball(baies[0] - 0.5, 4.62, FONDZ + 0.3, 0.2, 0.09, 0.22, 0x9a4437, CLOTH, 16)
  // Along the stair: a chest, a vase, three books somebody never put back.
  slab(6.9, 4.42, -1.86, 1.3, 0.06, 0.34, 0x5a3a2a, { r: 0.02, lip: 0.012 })
  b.box(6.9, 4.2, -1.87, 1.22, 0.4, 0.28, lacquer, 0.014, WOOD)
  for (const s of [-1, 1]) b.ring(6.9 + s * 0.3, 4.2, -1.715, 0.04, 0.04, 0.007, brass, GOLD, 14, 5)
  b.lathe(7.25, 4.45, -1.88, [[0, 0.05], [0.02, 0.055], [0.12, 0.1], [0.2, 0.085], [0.27, 0.035], [0.32, 0.045]], 0x6c7a92, STONE, 18)
  for (let i = 0; i < 3; i++) b.place(6.6, 4.475 + i * 0.05, -1.87, [0, 0.2 * i - 0.2, 0], () => b.box(0, 0, 0, 0.26, 0.045, 0.19, [0x6a3328, 0x3d4b3a, 0x3a4a5a][i], 0.006, CLOTH))
  b.box(2.6, 4.006, -1.2, 13.2, 0.012, 1.1, 0x39466a, 0.004, CLOTH)
  for (const s of [-1, 1]) b.box(2.6, 4.009, -1.2 + s * 0.45, 13.1, 0.012, 0.045, 0xb9c2d4, 0.002, CLOTH)
  travers(b, portes[2].x, 4, { teinte: teintes[1] })
  escalier(b, -3.6, 4, -1)
  for (const u of [-1.3, -0.44, 0.44, 1.3]) b.box(-7.3 + u, 5.95, FONDZ, 0.09, 2.2, 0.12, lacquer, 0.012, WOOD)
  for (const v of [-1.1, -0.2, 1.1]) b.box(-7.3, 5.95 + v, FONDZ, 2.7, 0.09, 0.14, lacquer, 0.012, WOOD)
  b.box(-3.52, 4.94, -0.98, 0.09, 0.07, 1.9, 0x7a4a30, 0.02, WOOD)
  for (let i = 0; i < 7; i++) b.lathe(-3.52, 4, -0.2 - i * 0.27, [[0, 0.02], [0.2, 0.034], [0.45, 0.018], [0.75, 0.03], [0.92, 0.016]], tint(vermilion, 0.9), WOOD, 8)

  // -------------------------------------------------------- Ground floor: the lodge
  dalle(b, -X, X, 0, 77)
  mur(b, -X, X, 0, 4.05, teintes[2])
  lambris(b, -3.5, X, 0, 0x5a3a24)
  // The keys of the whole tower, one hook empty.
  b.box(-1.0, 1.95, FONDZ + 0.04, 1.7, 1.05, 0.05, tint(lacquer, 1.25), 0.02, WOOD)
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
    const x = -1.66 + i * 0.22, y = 2.32 - r * 0.34, k = r * 7 + i
    b.pipe([V(x, y, FONDZ + 0.06), V(x, y, FONDZ + 0.1), V(x, y + 0.012, FONDZ + 0.11)], 0.005, brass, GOLD, 5)
    if (k === 16) continue
    b.ring(x, y - 0.035, FONDZ + 0.1, 0.026, 0.026, 0.005, k % 3 ? 0x77706a : brass, METAL, 12, 5)
    b.box(x, y - 0.115, FONDZ + 0.1, 0.011, 0.11, 0.008, k % 3 ? 0x77706a : brass, 0.002, METAL)
    b.box(x + 0.014, y - 0.155, FONDZ + 0.1, 0.022, 0.018 + 0.012 * wild(k), 0.007, k % 3 ? 0x77706a : brass, 0.001, METAL)
  }
  // The chair of the watch, a blanket in squares, slippers warm.
  b.place(-2.65, 0, -2.75, [0, PI - 0.35, 0], () => {
    for (const [x, z] of [[-0.24, -0.22], [0.24, -0.22], [-0.24, 0.22], [0.24, 0.22]]) b.box(x, z > 0 ? 0.56 : 0.24, z, 0.055, z > 0 ? 1.12 : 0.48, 0.055, lacquer, 0.01, WOOD)
    slab(0, 0.46, 0, 0.58, 0.06, 0.54, 0x7a4a30, { r: 0.04, lip: 0.015 })
    for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) b.box(-0.24 + i * 0.12, 1.14 - j * 0.11, 0.255 + 0.012 * sin(i + j), 0.116, 0.106, 0.03, [0xa8433b, 0xe0c27c, 0x4f7a78, 0x6f5a8e, 0xc98a4a][(i * 2 + j * 3) % 5], 0.008, CLOTH)
    b.ball(0, 0.53, 0, 0.25, 0.07, 0.24, 0x4f7a78, CLOTH, 16)
  })
  // The red stove and its pipe, up through the three floors.
  const px = 2.95, pz = -2.75
  b.lathe(px, 0, pz, [[0, 0.52], [0.06, 0.54], [0.1, 0.48], [0.2, 0.46], [0.82, 0.5], [0.9, 0.56], [0.95, 0.56], [0.97, 0.52], [0.98, 0.2]], (_, j) => (j < 3 || j > 5 ? 0x2b2a33 : 0xa5342a), METAL, 30)
  for (let i = 0; i < 3; i++) { const a = i * 2.1; b.ball(px + 0.4 * sin(a), 0.03, pz + 0.4 * cos(a), 0.09, 0.05, 0.09, 0x2b2a33, METAL, 10) }
  b.place(px, 0.5, pz + 0.47, null, () => { b.box(0, 0, 0, 0.36, 0.32, 0.05, 0x2b2a33, 0.03, METAL); b.ball(0.13, 0, 0.05, 0.025, 0.025, 0.03, brass, GOLD, 10) })
  for (let i = 0; i < 4; i++) clair.box(px - 0.105 + i * 0.07, 0.5, pz + 0.499, 0.034, 0.2, 0.008, 0xff8a3a, 0.01, LIGHT)
  clair.box(px, 0.14, pz + 0.47, 0.3, 0.03, 0.02, 0xff6a2a, 0.006, LIGHT)
  b.pipe([V(px + 0.28, 0.9, pz - 0.28), V(px + 0.28, 1.5, pz - 0.38), V(px + 0.28, 3.9, pz - 0.4), V(px + 0.28, 11.7, pz - 0.4)], 0.095, 0x35343d, METAL, 14)
  for (const y of [1.6, 2.7, 3.45, 4.05, 5.4, 7.0, 7.5, 8.05, 9.6, 11.1]) b.lathe(px + 0.28, y, pz - 0.4, [[0, 0.095], [0.01, 0.112], [0.05, 0.112], [0.06, 0.095]], y % 1 > 0.4 ? 0x44434d : brass, METAL, 16)
  // The pot, black, big enough for twelve.
  b.lathe(px, 0.96, pz, [[0, 0.24], [0.04, 0.33], [0.2, 0.39], [0.36, 0.35], [0.4, 0.37], [0.42, 0.35], [0.38, 0.33], [0.33, 0.32], [0.32, 0.001]], (_, j) => (j > 6 ? 0xc98a4a : 0x26252c), METAL, 28)
  for (const s of [-1, 1]) b.ring(px + s * 0.4, 1.24, pz, 0.05, 0.06, 0.011, 0x26252c, METAL, 14, 5)
  // Shelf of the bowls, a counter, onions, a ham of bread, herbs.
  slab(5.9, 0.98, -2.86, 3.5, 0.07, 0.7, 0x7a4a30, { r: 0.03, lip: 0.02 })
  b.box(5.9, 0.48, -2.9, 3.36, 0.94, 0.58, tint(lacquer, 1.1), 0.015, WOOD)
  for (let i = 0; i < 4; i++) { b.place(4.66 + i * 0.83, 0.5, -2.6, [PI / 2, 0, 0], () => slab(0, 0, 0, 0.7, 0.03, 0.7, tint(lacquer, 1.3), { r: 0.04, lip: 0.012, k: 3 })); b.ball(4.93 + i * 0.83, 0.62, -2.56, 0.022, 0.022, 0.022, brass, GOLD, 10) }
  b.box(5.9, 2.42, FONDZ + 0.16, 3.5, 0.05, 0.3, 0x7a4a30, 0.012, WOOD)
  for (let i = 0; i < 9; i++) b.lathe(4.4 + i * 0.38, 2.445, FONDZ + 0.17, i % 3 ? [[0, 0.06], [0.02, 0.09], [0.13, 0.1], [0.2, 0.05], [0.24, 0.055]] : [[0, 0.07], [0.22, 0.07], [0.24, 0.05], [0.28, 0.05]], [0x9c6a43, 0x56786e, 0xc9b78e, 0x6c7a92, 0x8a3f34][(i * 2) % 5], STONE, 14)
  for (let i = 0; i < 7; i++) { const x = 4.5 + i * 0.13, y = 2.18 - 0.09 * (i % 3); b.pipe([V(x, 2.4, FONDZ + 0.25), V(x, y, FONDZ + 0.25)], 0.005, 0xb99b63, CLOTH, 4); b.ball(x, y - 0.04, FONDZ + 0.25, 0.045, 0.045, 0.045, 0xc98a4a, CLOTH, 10) }
  for (let i = 0; i < 10; i++) b.pipe([V(6.5 + i * 0.06, 2.4, FONDZ + 0.24), V(6.47 + i * 0.065, 2.12 - 0.05 * wild(i), FONDZ + 0.26)], [0.006, 0.018], tint(0x647a4a, 0.8 + 0.4 * wild(i)), LEAF, 5)
  // A mouse has lived here longer than anybody.
  b.ball(9.55, 0.1, FONDZ + 0.1, 0.09, 0.12, 0.02, 0x120c0b, WOOD, 14)
  b.box(3.2, 0.006, -1.2, 14.4, 0.012, 1.0, 0x6b5a3c, 0.004, CLOTH)
  for (let i = 0; i < 48; i++) b.box(-3.85 + i * 0.3, 0.009, -1.2, 0.05, 0.012, 0.98, tint(0x8a7448, 0.9 + 0.2 * (i % 2)), 0.002, CLOTH)
  // The frame of the last door.
  for (const z of [-1.96, -0.06]) b.box(X + 0.16, 1.12, z, 0.46, 2.24, 0.13, vermilion, 0.018, WOOD)
  b.box(X + 0.16, 2.24, -1, 0.5, 0.15, 2.06, vermilion, 0.022, WOOD)
  // --------------------------------------------------------------- Outside, the yard
  b.lathe(15.9, 0, -2.6, [[0, 0.09], [1.9, 0.07], [2.1, 0.07]], lacquer, WOOD, 12)
  b.pipe([V(15.9, 2.06, -2.6), V(15.45, 2.12, -2.5)], 0.03, lacquer, WOOD, 8)
  // A fence of thick boards, where one writes what everybody must know.
  for (let i = 0; i < 11; i++) { const x = 12.35 + i * 0.29, h = 1.86 + 0.07 * sin(i * 2.3); b.box(x, h / 2, -3.1, 0.275, h, 0.06, tint(0x6a5038, 0.85 + 0.3 * wild(i * 5)), 0.01, WOOD); b.lathe(x, h, -3.1, [[0, 0.13], [0.05, 0.12], [0.09, 0.02]], tint(0x6a5038, 1.15), WOOD, 8) }
  for (const y of [0.5, 1.5]) b.box(13.8, y, -3.15, 3.3, 0.12, 0.06, 0x3f2d20, 0.01, WOOD)
  for (let i = 0; i < 26; i++) { const u = i % 7, v = Math.floor(i / 7), x = 17.3 + (u + (v % 2) * 0.5) * 0.24, y = 0.13 + v * 0.21; b.pipe([V(x, y, -3.4), V(x, y, -2.5)], 0.105, tint(0x6a4a33, 0.8 + 0.4 * wild(i)), WOOD, 9); b.ball(x, y, -2.495, 0.095, 0.095, 0.012, tint(0xc9a577, 0.86 + 0.2 * wild(i + 9)), WOOD, 12); b.ring(x, y, -2.482, 0.05, 0.05, 0.005, 0x8a6a48, WOOD, 12, 4) }
  panier(b, 16.95, 0, -2.15)
  // Two posts for the sheets, and their pegs.
  for (const x of [19.75, 23.5]) { b.lathe(x, 0, -3.3, [[0, 0.075], [2.55, 0.055], [2.6, 0.08], [2.66, 0.02]], 0x6a5038, WOOD, 10); b.pipe([V(x, 2.35, -3.62), V(x, 2.35, -2.98)], 0.028, 0x6a5038, WOOD, 8) }
  for (const z of [-3.58, -3.02]) b.pipe(array(9, (i) => V(mix(19.75, 23.5, i / 8), 2.36 - 0.22 * (i / 8) * (1 - i / 8), z)), 0.008, 0xd8ccb0, CLOTH, 5)

  // --------------------------------------------------------------------- Lanterns
  const lampes = [[-7.9, 10.35, -1.5], [-1.9, 10.35, -1.5], [8.7, 6.5, -1.3], [0.9, 2.95, -2.3], [15.45, 1.86, -2.5]]
  for (const [i, [x, y, z]] of lampes.entries()) for (const [q, on] of [[b, false], [clair, true]]) lanterne(q, x, y, z, on, i === 3 ? 0.8 : 1)
  b.mesh(root, mat)
  clair.mesh(root, mat)

  // ------------------------------------------------------------------ What moves
  const morceau = (fn, x = 0, y = 0, z = 0, dans = root) => { const g = group(dans, x, y, z), q = new Batch(); fn(q); q.mesh(g, mat); return g }
  // The door of the third floor, seen from the corridor: it opens by itself.
  const cadre = morceau((q) => {
    for (const z of [-0.62, 0.62]) q.box(0, 1.12, z, 0.24, 2.24, 0.14, vermilion, 0.02, WOOD)
    q.box(0, 2.27, 0, 0.26, 0.16, 1.5, vermilion, 0.022, WOOD)
    q.box(-0.12, 1.1, 0, 0.02, 2.2, 1.2, 0x0d0a0e, 0, WOOD)
    // The strike plate, polished in a crescent by a tongue that misses it.
    q.box(0.06, 1.02, 0.545, 0.05, 0.2, 0.012, brass, 0.003, GOLD)
    q.box(0.06, 1.02, 0.538, 0.025, 0.07, 0.006, 0x15110f, 0, METAL)
  }, -X + 0.06, 8, -1.3)
  const vantail = morceau((q) => {
    const { slab: planche } = craft(q)
    q.box(0, 1.1, 0.55, 0.07, 2.18, 1.08, tint(lacquer, 1.2), 0.012, WOOD)
    for (const s of [-1, 1]) for (const [y, h] of [[0.55, 0.72], [1.62, 0.84]]) q.place(s * 0.036, y, 0.55, [0, 0, (-s * PI) / 2], () => planche(0, 0, 0, h, 0.026, 0.72, tint(lacquer, 1.45), { r: 0.05, lip: 0.012, k: 3 }))
    q.box(0.04, 1.02, 0.98, 0.014, 0.3, 0.1, brass, 0.004, GOLD)
    for (const y of [0.92, 1.12]) q.ball(0.05, y, 0.98, 0.009, 0.009, 0.009, tint(brass, 0.6), METAL, 8)
  }, 0, 0, -0.56, cadre)
  const poignee = morceau((q) => { q.ball(0.02, 0, 0, 0.03, 0.026, 0.026, brass, GOLD, 12); q.pipe([V(0.03, 0, 0), V(0.075, 0, 0), V(0.085, 0, -0.03), V(0.08, 0.006, -0.17), V(0.075, 0.02, -0.2)], [0.014, 0.014, 0.014, 0.012, 0.015], brass, GOLD, 10) }, 0.045, 1.04, 0.98, vantail)
  const langue = morceau((q) => { q.box(0, 0, 0.02, 0.022, 0.05, 0.05, 0x9a948c, 0.005, METAL) }, 0, 1.02, 1.09, vantail)
  // Two red curtains on one rod: where the three become one.
  const tringle = morceau((q) => { q.pipe([V(-1.25, 0, 0), V(1.25, 0, 0)], 0.022, brass, GOLD, 8); for (const s of [-1, 1]) { q.ball(s * 1.28, 0, 0, 0.045, 0.045, 0.045, brass, GOLD, 12); q.pipe([V(s * 1.15, 0, 0), V(s * 1.15, 0.36, 0)], 0.01, brass, METAL, 5) } }, -6.0, 11.0, -0.42)
  const pans = [-1, 1].map((s) => {
    const g = morceau((q) => q.skin(array(13, (k) => array(31, (j) => V(-s * (j / 30) * 1.2, -k * 0.243, 0.055 * sin(j * 1.35 + 0.3 * sin(k * 0.6))))).map((r) => (s > 0 ? r : r.reverse())), (j, k) => (k > 10 ? 0xc99a50 : tint(0x9a2f33, 0.84 + 0.14 * sin(j * 1.35))), CLOTH, true, false), s * 1.2, -0.03, 0, tringle)
    return g
  })
  // Handkerchiefs drying low across the way.
  const cordes = lignes.map(({ x, h }, n) => {
    const g = group(root, x, h + 0.42, 0), A = V(-0.5, 0.1, -0.12), B = V(0.55, 0.12, -2.35), q = new Batch(), at = (t) => A.clone().lerp(B, t).add(V(0, -0.1 * 4 * t * (1 - t), 0))
    q.pipe(array(13, (i) => at(i / 12)), 0.008, 0xd8ccb0, CLOTH, 5)
    for (const p of [A, B]) q.pipe([p, V(p.x, 3.1 - h, p.z)], 0.006, 0xd8ccb0, CLOTH, 4)
    q.mesh(g, mat)
    const linges = array(5, (i) => {
      const t = 0.12 + i * 0.185, p = at(t), l = group(g, p.x, p.y, p.z), w = new Batch(), c = [0xf4efe4, 0xdfe8ee, 0xf2d9d2, 0xe6edd8, 0xf6e7b0][(i * 2 + n) % 5], W = 0.36, H = 0.4 + 0.05 * wild(i + n)
      l.rotation.y = Math.atan2(-(B.z - A.z), B.x - A.x)
      w.skin(array(7, (k) => array(9, (j) => V((j / 8 - 0.5) * W, 0.01 - (k / 6) * H, 0.018 * sin(j * 1.1 + k * 0.5) * (k / 6)))).reverse(), (j, k) => (k === 1 || k === 5 || j === 1 || j === 7 ? tint(c, 0.86) : c), CLOTH, true, false)
      for (const s of [-1, 1]) w.box(s * W * 0.42, 0.012, 0, 0.016, 0.07, 0.022, 0xc9a577, 0.003, WOOD)
      w.mesh(l, mat)
      return { l, v: 0, a: 0, i }
    })
    return { g, linges, x }
  })
  // Twelve bowls in a row.
  const bols = array(12, (i) => morceau((q) => { tasseDans(q, 0, 0, 0, { teinte: [0x7f9a86, 0x9c6a43, 0x6c7a92, 0xc9b78e][i % 4], plein: true }) }, 4.4 + i * 0.272, 1.016, -2.72))
  for (const g of bols) g.scale.setScalar(1.5)
  const louche = morceau((q) => { q.pipe([V(0, 0.42, 0), V(0, 0.05, 0), V(0.02, 0, 0)], 0.009, 0x7a4a30, WOOD, 7); q.lathe(0.05, -0.06, 0, [[0, 0.02], [0.02, 0.05], [0.055, 0.062], [0.05, 0.055], [0.02, 0.04]], 0x35343d, METAL, 14) }, px + 0.12, 1.3, pz + 0.1)
  // The last door, which opens onto the night.
  const sortie = morceau((q) => { q.box(0, 1.08, 0.9, 0.08, 2.12, 1.76, tint(lacquer, 1.15), 0.014, WOOD); for (const y of [0.3, 1.1, 1.9]) q.box(0.045, y, 0.9, 0.014, 0.07, 1.7, 0x35343d, 0.003, METAL); q.ring(0.07, 1.05, 1.58, 0.075, 0.075, 0.012, brass, GOLD, 18, 6) }, X + 0.3, 0, -1.9)
  const craie = isole ? null : [mot(root, 'Refuge des fagots,', { x: 13.75, y: 1.42, z: -3.06, w: 2.7, h: 0.36, color: '#f3efe4', size: 170 }), mot(root, 'sous le col.', { x: 13.75, y: 1.08, z: -3.06, w: 1.9, h: 0.34, color: '#f3efe4', size: 170 }), mot(root, 'Gardez tout.', { x: 13.75, y: 0.64, z: -3.06, w: 1.9, h: 0.34, color: '#f3efe4', size: 170 })]
  const pantoufle = morceau((q) => {
    q.skin([[0, 0.05], [0.1, 0.052], [0.17, 0.046], [0.23, 0.028], [0.25, 0.006]].map(([z, w]) => array(13, (j) => { const a = (j / 12) * PI * 2; return V(sin(a) * w, 0.03 + cos(a) * 0.03 * (z > 0.05 ? 1 : 0.35), 0.08 - z) })), (_, i) => (i ? 0xb9873f : 0x8a5a2c), CLOTH)
    q.box(0, 0.006, -0.04, 0.1, 0.012, 0.26, 0x4a3426, 0.004, CLOTH)
    q.ball(0, 0.066, -0.12, 0.018, 0.016, 0.018, 0xe9dcc0, CLOTH, 10)
  })
  pantoufle.visible = false
  Object.assign(anime, { vantail, poignee, langue, sortie, cordes, bols, louche, pantoufle, craie, pans, tringle })
  let rideau = 1, voulu = 1
  const pli = () => pans.forEach((g) => (g.scale.x = mix(0.24, 1.02, rideau)))
  pli()
  return {
    root, ...anime, lampes: lampes.map(([x, y, z]) => ({ x, y, z })), poele: { x: px, y: 0.6, z: pz + 0.7 }, marmite: { x: px, y: 1.4, z: pz },
    baie: { x: baies[0], y: 4.56, z: FONDZ + 0.34 }, serrure: { x: -X + 0.11, y: 9.03, z: -0.88 },
    // 0 ajar on the corridor, 1 shut.
    porte(k) { vantail.rotation.y = (1 - k) * 0.95 },
    rideau(k) { voulu = k },
    ouvre(k) { sortie.rotation.y = k * 1.75 },
    update(dt, time) {
      rideau += (voulu - rideau) * (1 - Math.exp(-dt * 5))
      pli()
      for (const c of cordes) for (const q of c.linges) { q.v += (-q.a * 34 - q.v * 2.2) * dt; q.a += q.v * dt; q.l.rotation.x = q.a + 0.03 * sin(time * 1.3 + q.i + c.x) }
    },
    // Something tall brushes the washing.
    frole(n, force = 1) { for (const q of cordes[n].linges) q.v += force * (1.4 + q.i * 0.2) },
    dispose() { root.removeFromParent(); root.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.material !== mat) { o.material.map?.dispose(); o.material.dispose() } } }) },
  }
}

// A lantern one carries: the ring in the hand, the flame below.
export function portable(parent, mat) {
  const g = group(parent)
  for (const on of [false, true]) { const q = new Batch(); lanterne(q, 0, -0.42, 0, on, 0.62); q.mesh(g, mat) }
  return g
}
// The leaf of the third door, which somebody always holds. k: 0 shut, 1 open.
export function battant(parent, mat, n = 2) {
  const { etage, x } = portes[n], g = group(parent, x - 0.02, etage * ETAGE, -1.9), q = new Batch(), { slab: planche } = craft(q)
  q.box(0, 1.05, 0.88, 0.06, 2.06, 1.72, tint(lacquer, 1.25), 0.012, WOOD)
  for (const s of [-1, 1]) for (const [y, h] of [[0.55, 0.8], [1.5, 0.86]]) for (const z of [0.46, 1.3]) q.place(s * 0.032, y, z, [0, 0, (-s * PI) / 2], () => planche(0, 0, 0, h, 0.022, 0.7, tint(lacquer, 1.55), { r: 0.05, lip: 0.012, k: 3 }))
  for (const s of [-1, 1]) q.ring(s * 0.05, 1.05, 1.6, 0.055, 0.055, 0.01, brass, GOLD, 16, 6)
  q.mesh(g, mat)
  return { root: g, ouvre(k) { g.rotation.y = -k * 1.62 } }
}
