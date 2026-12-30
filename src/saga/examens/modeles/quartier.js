import { Mesh } from 'three'
import { Batch, V, STONE, METAL, CLOTH, LEAF, LIGHT, SOIL, WOOD, GOLD, TILE, ROOF, WATER, SIGN, TAU, PI, sin, cos, array, tint, mix, group } from '../../../geo.js'
import { geometry } from '../../../architecture.js'
import { sections } from '../../../wardHomes.js'
import { sol, wild, RIVE } from './vallon.js'

// What people built on that ground: fifteen houses of the low quarter, the gate
// of the stadium with its barrier, the place of the well, the gardens, and on the
// other bank the mill, the willow and the log where eight children can sit.
// Same axes as vallon.js. A door looks towards +z before it is turned.
const { hypot, abs, max } = Math
const cedre = 0xa9764a, poutre = 0x5b3a27, rouge = 0x94402c, lin = 0xeadfc4, indigo = 0x2f4a72, laiton = 0xc79a4b, papier = 0xf7e6b8, paille = 0xc9a659, fer = 0x3c3a40, gris = 0x857d71
const solo = (fn) => (parent, mat, o) => { const g = group(parent), b = new Batch(); fn(b, o ?? {}); b.mesh(g, mat); return g }
const fil = (l) => l.map((q) => V(...q))

// ------------------------------------------------------------------- The houses
// site: whose roofs and colours; n: which of the sixteen plans. yaw: the door.
const N = PI, E = -PI / 2, O = PI / 2
export const MAISONS = [
  { site: 'kusa', n: 4, x: -9.2, z: 34.2, yaw: N }, { site: 'fuuma', n: 13, x: 9.2, z: 34.4, yaw: N },
  { site: 'fuuma', n: 5, x: -9, z: 17.6, yaw: 0 },
  { site: 'fuuma', n: 2, x: -27, z: 11.5, yaw: O }, { site: 'kusa', n: 8, x: -26.4, z: 25, yaw: O }, { site: 'teagate', n: 3, x: -27, z: 38.4, yaw: O },
  { site: 'teagate', n: 13, x: 26.8, z: 12, yaw: E }, { site: 'fuuma', n: 12, x: 26.6, z: 25.4, yaw: E }, { site: 'kusa', n: 10, x: 27, z: 38.6, yaw: E },
  { site: 'teagate', n: 0, x: -20, z: 53.5, yaw: N }, { site: 'fuuma', n: 9, x: 20.4, z: 54, yaw: N },
  { site: 'konoha', n: 3, x: -36, z: 52, yaw: O, loin: 1 }, { site: 'konoha', n: 9, x: 37, z: 51, yaw: E, loin: 1 }, { site: 'konoha', n: 14, x: -40, z: 30, yaw: O, loin: 1 }, { site: 'konoha', n: 6, x: 41, z: 28, yaw: E, loin: 1 },
]
const plan = (site) => ({ style: 'tea', seed: 77, site: { id: site } })
const plans = {}
// Walls of a house, as a box turned like it: { x, z, w, d } are half sizes.
export function emprise(m) {
  const s = sections((plans[m.site] ??= plan(m.site)))[m.n], tourne = abs(sin(m.yaw)) > 0.5, d = s.d + 0.9
  const cz = cos(m.yaw) * 0.9, cx = sin(m.yaw) * 0.9
  return { x: m.x + cx, z: m.z + cz, w: tourne ? d : s.w + 0.15, d: tourne ? s.w + 0.15 : d }
}
// These houses carry a board over the door for the name of a shop. Here nobody
// sells anything: left blank, it only makes a white hole through the eave.
const nues = new Map()
function maison(site, n, loin, mat) {
  const cle = site + n + loin
  if (nues.has(cle)) return nues.get(cle).clone()
  const g = geometry((plans[site] ??= plan(site)), 'house', n, loin, mat).clone(), p = g.attributes.position, k = g.attributes.pigment
  let x = 0, y = 0, z = 0, m = 0
  for (let i = 0; i < k.count; i++) if (k.getW(i) === SIGN) x += p.getX(i), y += p.getY(i), z += p.getZ(i), m++
  if (m && g.index) {
    x /= m, y /= m, z /= m
    const dedans = (i) => abs(p.getX(i) - x) < 0.61 && abs(p.getY(i) - y) < 0.71 && p.getZ(i) > z - 0.18 && p.getZ(i) < z + 0.02, a = g.index.array, reste = []
    for (let i = 0; i < a.length; i += 3) if (!(dedans(a[i]) && dedans(a[i + 1]) && dedans(a[i + 2]))) reste.push(a[i], a[i + 1], a[i + 2])
    g.setIndex(reste)
  }
  nues.set(cle, g)
  return g.clone()
}
function maisons(parent, mat) {
  for (const m of MAISONS) {
    const g = new Mesh(maison(m.site, m.n, m.loin ?? 0, mat), mat)
    g.position.set(m.x, 0, m.z), (g.rotation.y = m.yaw)
    parent.add(g)
  }
}

// ----------------------------------------------------------- Lamps and small wood
export function lampion(b, x, y, z, r = 0.17, c = 0xffd58c) {
  b.lathe(x, y, z, [[-r * 1.15, r * 0.5], [-r * 0.8, r * 0.86], [0, r], [r * 0.8, r * 0.86], [r * 1.15, r * 0.5]], (i, j) => (j === 2 ? c : tint(c, 0.86)), LIGHT, 12)
  for (const s of [-1, 1]) b.lathe(x, y + s * r * 1.18, z, [[-0.02, r * 0.52], [0.02, r * 0.52]], poutre, WOOD, 12)
  b.pipe([V(x, y + r * 1.2, z), V(x, y + r * 1.2 + 0.16, z)], 0.006, fer, METAL, 5)
}
const planche = (b, x, y, z, w, h, d, i, c = cedre, m = 0.008) => b.box(x, y, z, w, h, d, tint(c, 0.82 + 0.34 * wild(i * 3.7)), m, WOOD)
function cloture(b, x0, z0, x1, z1, i0 = 0, { h = 0.82, trou = 0.05 } = {}) {
  const l = hypot(x1 - x0, z1 - z0), n = Math.round(l / 0.42), ux = (x1 - x0) / l, uz = (z1 - z0) / l
  for (let i = 0; i <= n; i++) {
    const k = i / n, x = mix(x0, x1, k), z = mix(z0, z1, k), y = sol(x, z), t = h * (0.9 + 0.16 * wild(i + i0))
    if (wild(i * 3 + i0) < trou) continue
    b.place(x, y + t / 2 - 0.05, z, [0.05 * (wild(i + i0) - 0.5), Math.atan2(-uz, ux), 0.09 * (wild(i * 2 + i0) - 0.5)], () => b.box(0, 0, 0, i % 6 ? 0.07 : 0.1, i % 6 ? t : t * 1.16, i % 6 ? 0.03 : 0.09, tint(cedre, 0.62 + 0.4 * wild(i * 5 + i0)), 0.006, WOOD))
  }
  for (const v of [0.3, 0.68]) b.pipe(array(8, (j) => { const x = mix(x0, x1, j / 7), z = mix(z0, z1, j / 7); return V(x, sol(x, z) + h * v + 0.02 * wild(j + i0 + v * 9), z) }), 0.021, tint(cedre, 0.66), WOOD, 6)
}
function caisse(b, x, z, s, yaw, i, y = null) {
  b.place(x, (y ?? sol(x, z)) + s / 2, z, yaw, () => {
    for (const [px, py, pz, w, h, d] of [[0, 0, 0, 0.94, 0.94, 0.94]]) b.box(px * s, py * s, pz * s, w * s, h * s, d * s, tint(cedre, 0.55), 0, WOOD)
    for (let k = 0; k < 4; k++) for (const [a, u] of [[0, 1], [0, -1], [1, 1], [1, -1]]) b.box(a ? u * 0.48 * s : 0, (k - 1.5) * 0.245 * s, a ? 0 : u * 0.48 * s, a ? 0.03 * s : s, 0.22 * s, a ? s * 0.94 : 0.03 * s, tint(cedre, 0.78 + 0.3 * wild(i + k + a * 5 + u)), 0.006, WOOD)
    for (let k = 0; k < 4; k++) b.box((k - 1.5) * 0.245 * s, 0.485 * s, 0, 0.22 * s, 0.03 * s, s, tint(cedre, 0.8 + 0.3 * wild(i * 3 + k)), 0.006, WOOD)
    for (const u of [-1, 1]) for (const v of [-1, 1]) b.box(u * 0.485 * s, 0, v * 0.485 * s, 0.07 * s, s, 0.07 * s, tint(poutre, 1.1), 0.006, WOOD)
  })
}
function tonneau(b, x, z, i, h = 0.86, r = 0.31) {
  const y = sol(x, z)
  b.lathe(x, y, z, [[0, r * 0.84], [h * 0.25, r * 0.97], [h * 0.5, r], [h * 0.75, r * 0.97], [h, r * 0.84], [h - 0.01, r * 0.78], [h - 0.05, 0.01]], (k) => tint(cedre, 0.68 + 0.3 * wild(k + i)), WOOD, 18)
  for (const v of [0.13, 0.36, 0.66, 0.88]) b.lathe(x, y + v * h, z, [[-0.022, r * (1.012 - 0.62 * (v - 0.5) ** 2)], [0.022, r * (1.012 - 0.62 * (v - 0.5) ** 2)]], fer, METAL, 18)
}

// ----------------------------------------------------------- The gate of the stadium
// People leave from here and come back here. The pole of the barrier turns.
export const BARRIERE = { x: 0, z: 45.8 }, TABLE = { x: 3.5, z: 46.4 }, BANC = { x: -4.1, z: 46.2, long: 3.6 }, LAMPE = { x: 4.1, y: 1.4, z: 46.3 }
function mur(b) {
  // The outside of the stadium, between two streets: a stone foot, boards, a walk.
  const R = 40, z0 = 50.6
  const n = 30, demi = 0.42
  for (let i = 0; i < n; i++) {
    const a = mix(-demi, demi, (i + 0.5) / n), x = R * sin(a), pas = (2 * demi * R) / n
    if (abs(x) < 3.3) continue
    b.place(x, 0, z0 + R - R * cos(a), -a, () => {
      b.box(0, 0.55, 0, pas + 0.02, 1.5, 0.7, tint(gris, 0.82 + 0.2 * wild(i)), 0.04, STONE)
      for (let k = 0; k < 4; k++) b.box((k - 1.5) * pas * 0.25, 3.6, 0.02, pas * 0.244, 4.6, 0.16, tint(rouge, 0.82 + 0.26 * wild(i * 4 + k)), 0.012, WOOD)
      b.box(0, 5.96, -0.05, pas + 0.02, 0.22, 0.52, poutre, 0.02, WOOD), b.box(0, 2.6, -0.1, pas + 0.02, 0.14, 0.2, poutre, 0.02, WOOD)
      if (i % 2) b.box(pas / 2, 3.3, -0.12, 0.24, 6.6, 0.3, poutre, 0.03, WOOD)
      b.place(0, 6.5, 0.1, [0.42, 0, 0], () => b.box(0, 0, 0, pas + 0.05, 0.12, 1.9, 0x39485c, 0.02, ROOF))
      if (i % 5 === 2) { b.box(0, 4.25, -0.16, 0.98, 2.7, 0.03, i % 2 ? indigo : lin, 0.006, CLOTH); for (let k = 0; k < 3; k++) b.pipe(array(9, (j) => V(mix(-0.34, 0.34, j / 8), 4.8 - k * 0.3 + 0.05 * sin(j * 1.57), -0.182)), 0.022, i % 2 ? lin : indigo, CLOTH, 5) }
    })
  }
}
function portail(b) {
  for (const s of [-1, 1]) {
    b.lathe(s * 3.25, 0, 50.1, [[0, 0.46], [0.42, 0.45], [0.5, 0.36], [6.2, 0.31], [6.3, 0.36], [6.5, 0.36]], (i, j) => (j < 2 ? gris : rouge), WOOD, 18)
    b.lathe(s * 3.25, 0.5, 50.1, [[0, 0.375], [0.16, 0.375]], laiton, GOLD, 18)
    // The two leaves stand open: the evening comes in.
    b.place(s * 2.98, 0, 50.2, s * 1.12, () => { for (let k = 0; k < 6; k++) planche(b, -s * (0.24 + k * 0.4), 2.2, 0, 0.385, 4.2, 0.09, k + 9 * s, 0x7c4a30); for (const y of [0.7, 2.2, 3.7]) b.box(-s * 1.25, y, -0.07, 2.4, 0.13, 0.06, fer, 0.01, METAL) })
  }
  b.box(0, 5.55, 50.1, 8.4, 0.42, 0.5, rouge, 0.05, WOOD), b.box(0, 6.35, 50.1, 9.6, 0.34, 0.62, tint(rouge, 0.86), 0.05, WOOD)
  for (const s of [-1, 1]) b.place(0, 6.95, 50.1, [s * 0.46, 0, 0], () => b.box(0, 0, s * 0.62, 10.6, 0.14, 1.5, 0x39485c, 0.03, ROOF))
  b.pipe(array(9, (i) => V(mix(-5.35, 5.35, i / 8), 7.34 + 0.16 * abs(i / 4 - 1) ** 2, 50.1)), 0.13, 0x2c3948, ROOF, 8)
  b.box(0, 4.75, 49.86, 2.5, 0.96, 0.08, lin, 0.02, WOOD), b.box(0, 4.75, 49.89, 2.66, 1.12, 0.06, laiton, 0.02, GOLD)
  // What one sees through it: sand, a low wall, three empty rows, the evening.
  b.box(0, 0.015, 54.6, 9, 0.03, 9.4, 0xdcc396, 0, SOIL)
  for (let j = 0; j < 4; j++) { b.box(0, 0.62 + j * 0.72, 60 + j * 1.05, 17, 1.24 + j * 1.44, 1.05, tint(j ? cedre : rouge, 0.92 - 0.1 * j), 0.02, WOOD); b.box(0, 1.27 + j * 1.44, 59.62 + j * 1.05, 17, 0.07, 0.34, tint(cedre, 1.1), 0.02, WOOD) }
  for (let i = -4; i <= 4; i++) b.box(i * 2, 5.2, 64, 0.2, 5.4, 0.2, poutre, 0.02, WOOD)
  b.box(0, 7.9, 63.4, 18, 0.2, 2.8, 0x39485c, 0.03, ROOF), b.box(0, 4, 64.8, 18, 8, 0.2, tint(rouge, 0.7), 0, WOOD)
  for (const x of [-3, 0, 3]) lampion(b, x, 6.3, 62.6, 0.22)
  // Two waves and a dot: the stadium by the river.
  for (const k of [0, 1]) b.pipe(array(17, (j) => V(mix(-0.86, 0.86, j / 16), 4.68 - k * 0.22 + 0.07 * sin(j * 1.18), 49.8)), 0.028, indigo, CLOTH, 6)
  b.ball(0, 5, 49.81, 0.09, 0.09, 0.012, 0xb8433f, CLOTH, 12)
}
function perche(b) {
  // Along +x from the hinge. Red and white, a stone at the short end.
  for (let i = 0; i < 12; i++) b.pipe([V(-0.7 + i * 0.5, 0, 0), V(-0.2 + i * 0.5, 0, 0)], [0.062 - i * 0.0018, 0.062 - (i + 1) * 0.0018], i % 2 ? 0xe9dfc9 : 0xb8433f, WOOD, 10)
  b.pipe(fil([[-0.62, -0.05, 0], [-0.62, -0.3, 0]]), 0.012, paille, CLOTH, 6), b.ball(-0.62, -0.44, 0, 0.17, 0.16, 0.15, gris, STONE, 10, (p) => { p.x += 0.02 * sin(p.y * 30) })
  b.pipe(fil([[5.2, -0.03, 0], [5.2, -0.16, 0]]), 0.008, fer, METAL, 5), b.lathe(5.2, -0.24, 0, [[-0.05, 0.05], [-0.02, 0.045], [0.05, 0.03], [0.08, 0.01]], laiton, GOLD, 12)
}
function guerite(b) {
  const { x, z } = TABLE
  b.lathe(BARRIERE.x - 2.7, 0, BARRIERE.z, [[0, 0.17], [0.1, 0.13], [1.12, 0.1], [1.2, 0.13]], poutre, WOOD, 12)
  b.pipe(fil([[2.62, 0, 45.8], [2.62, 0.98, 45.8]]), 0.06, poutre, WOOD, 9)
  for (const s of [-1, 1]) b.pipe(fil([[2.62, 0.96, 45.8 + s * 0.02], [2.62, 1.1, 45.8 + s * 0.1]]), 0.02, fer, METAL, 6)
  // Isao's table: folding legs, a cloth, whatever he writes on.
  for (const s of [-1, 1]) for (const u of [-1, 1]) b.pipe(fil([[x + s * 0.55, 0, z + u * 0.27], [x + s * 0.5, 0.72, z - u * 0.22]]), 0.022, poutre, WOOD, 7)
  for (let k = 0; k < 4; k++) planche(b, x, 0.735, z - 0.24 + k * 0.16, 1.3, 0.03, 0.154, k + 40)
  b.box(x - 0.1, 0.753, z, 0.72, 0.006, 0.66, indigo, 0, CLOTH), b.box(x - 0.1, 0.62, z - 0.327, 0.72, 0.26, 0.008, indigo, 0, CLOTH)
  // A tall lamp behind it, on a hooked pole.
  const l = LAMPE
  b.pipe(fil([[l.x + 0.35, 0, l.z + 0.25], [l.x + 0.33, 1.2, l.z + 0.24], [l.x + 0.3, 1.86, l.z + 0.2], [l.x + 0.12, 1.98, l.z + 0.08], [l.x, 1.86, l.z]]), [0.036, 0.032, 0.026, 0.02, 0.016], poutre, WOOD, 8)
  lampion(b, l.x, l.y + 0.1, l.z, 0.19)
  // The bench, for whoever waits.
  const c = BANC
  for (let k = 0; k < 3; k++) planche(b, c.x, 0.41, c.z - 0.14 + k * 0.145, c.long, 0.045, 0.135, k + 60, cedre, 0.012)
  for (const s of [-1, 0, 1]) b.box(c.x + s * (c.long / 2 - 0.3), 0.2, c.z, 0.07, 0.4, 0.36, poutre, 0.012, WOOD)
  for (const s of [-1, 1]) { b.pipe(fil([[s * 2.9, 0, 44.6], [s * 2.9, 2.6, 44.6], [s * 2.55, 2.78, 44.6]]), [0.06, 0.05, 0.03], poutre, WOOD, 8); lampion(b, s * 2.55, 2.44, 44.6, 0.2) }
}

// ----------------------------------------------------------- The place of the well
export const PUITS = { x: 9, z: 17.6, r: 0.82 }, DRAPS = [[4.6, 21.4, 13.6, 21.8], [4.8, 13.9, 13.4, 13.5]]
function puits(b) {
  const { x, z, r } = PUITS
  for (let j = 0; j < 4; j++) for (let i = 0; i < 13; i++) { const a = ((i + (j % 2) / 2) / 13) * TAU; b.place(x + r * sin(a), 0.1 + j * 0.19, z + r * cos(a), a, () => b.box(0, 0, 0, 0.39, 0.18, 0.26, tint(gris, 0.72 + 0.42 * wild(i * 5 + j * 31)), 0.045, STONE)) }
  b.lathe(x, 0.84, z, [[0, r - 0.17], [0, r + 0.18], [0.09, r + 0.18], [0.09, r - 0.17]], tint(gris, 1.12), STONE, 26)
  b.lathe(x, 0.42, z, [[0, 0.01], [0.001, r - 0.12]], 0x4c6a70, WATER, 20)
  for (const s of [-1, 1]) b.box(x + s * (r + 0.02), 1.45, z, 0.13, 2.5, 0.13, poutre, 0.02, WOOD)
  b.pipe(fil([[x - r - 0.25, 1.95, z], [x + r + 0.25, 1.95, z]]), 0.075, cedre, WOOD, 12)
  for (let i = 0; i < 9; i++) b.pipe(array(11, (j) => V(x - 0.07 + i * 0.03, 1.95 + 0.088 * sin((j / 10) * TAU), z + 0.088 * cos((j / 10) * TAU))), 0.014, tint(paille, 0.85 + 0.1 * (i % 3)), CLOTH, 5)
  for (const s of [-1, 1]) b.place(x, 2.78, z, [s * 0.62, 0, 0], () => { for (let k = 0; k < 7; k++) planche(b, (k - 3) * 0.36, 0, s * 0.48, 0.35, 0.035, 1.16, k + 7 * s, 0x7a5a3c) })
  b.pipe(fil([[x + 0.1, 1.9, z + 0.06], [x + 0.1, 1.22, z + 0.05]]), 0.013, paille, CLOTH, 6)
  b.lathe(x + 0.1, 0.94, z + 0.05, [[0, 0.115], [0.24, 0.15], [0.24, 0.135], [0.03, 0.1]], cedre, WOOD, 14)
}
function etal(b, x, z, yaw, c, i) {
  b.place(x, 0, z, yaw, () => {
    for (const s of [-1, 1]) for (const u of [-1, 1]) b.box(s * 1.15, u > 0 ? 1.12 : 1.3, u * 0.5, 0.07, u > 0 ? 2.24 : 2.6, 0.07, poutre, 0.01, WOOD)
    for (let k = 0; k < 5; k++) planche(b, 0, 0.8, -0.44 + k * 0.22, 2.5, 0.035, 0.212, k + i)
    b.box(0, 0.42, 0.52, 2.36, 0.72, 0.02, tint(c, 0.8), 0, CLOTH)
    for (let k = 0; k < 8; k++) b.place((k - 3.5) * 0.335, 2.4, 0.12, [0.26, 0, 0], () => b.box(0, 0, 0, 0.335, 0.025, 1.7, k % 2 ? lin : c, 0, CLOTH))
    for (let k = 0; k < 22; k++) { const q = Math.floor(k / 8); b.ball(-1 + (k % 8) * 0.28, 0.9 + 0.05 * wild(k), -0.3 + q * 0.28, 0.1, 0.09, 0.1, tint([0xd9793a, 0x8aa04a, 0xb8433f, 0xe0c25a][(q + i) % 4], 0.8 + 0.4 * wild(k * 3 + i)), LEAF, 8) }
  })
}
// A line of washing. It hangs from a rope and hides anybody under a metre ten.
export function linge(b, [x0, z0, x1, z1]) {
  const at = (k, y) => V(mix(x0, x1, k), y - 0.32 * 4 * k * (1 - k) * 0.5, mix(z0, z1, k))
  for (const k of [0, 1]) b.pipe([at(k, 0).setY(-0.1), at(k, 1.1), at(k, 2.12)], [0.06, 0.05, 0.045], poutre, WOOD, 8)
  b.pipe(array(17, (j) => at(j / 16, 2.04)), 0.01, paille, CLOTH, 5)
}
// The linen itself hangs from the rope and turns around it: the wind can lift it
// out of the way when somebody has to be seen behind.
export function draps(parent, mat, [x0, z0, x1, z1], i0 = 0) {
  const l = hypot(x1 - x0, z1 - z0), g = group(parent, (x0 + x1) / 2, 2.04, (z0 + z1) / 2), b = new Batch(), c = [lin, 0x6f8fae, 0xc9695a, 0xe7c46a, lin, 0x7d9a72, 0xd9d2c4]
  const at = (k) => V((k - 0.5) * l, -0.64 * k * (1 - k), 0)
  g.rotation.order = 'YXZ'
  g.rotation.y = -Math.atan2(z1 - z0, x1 - x0)
  let s = 0.5
  for (let n = 0; s < l - 0.9; n++) {
    const w = 0.85 + 0.75 * wild(n + i0), h = 1.35 + 0.35 * wild(n * 3 + i0)
    if (s + w > l - 0.3) break
    b.skin(array(6, (j) => array(8, (i) => { const k = (s + (w * i) / 7) / l, p = at(k); return p.setY(p.y - (h * j) / 5) .add(V(0.05 * sin(i * 1.7 + n) * (j / 5), 0, 0.09 * sin(i * 1.3 + n * 2) * (j / 5))) })), (i, j) => tint(c[(n + i0) % 7], 0.9 + 0.1 * cos(i * 1.7 + n)), 25, true, false)
    s += w + 0.12 + 0.3 * wild(n + 7)
  }
  b.mesh(g, mat)
  return g
}
export const CACHES = [[-4.6, 40.2], [15.2, 29.2], [-15.1, 12.4], [14.6, 14.6], [-22, 31], [21.8, 32], [5.6, 24.4], [-15.4, 23.4]]
function bazar(b) {
  etal(b, 13.9, 17.6, -PI / 2, 0x3f7f86, 3)
  CACHES.forEach(([x, z], i) => { const s = 0.62; caisse(b, x, z, s, 0.4 * wild(i), i * 9), caisse(b, x + 0.68, z + 0.08, s * 0.86, 0.9 * wild(i + 3), i * 9 + 4), caisse(b, x + 0.2, z + 0.02, s * 0.7, 0.8, i * 7, sol(x, z) + s), tonneau(b, x - 0.62, z + 0.06, i) })
  // Paper lanterns from one house to the other, across the main street.
  for (const z of [38.6, 31, 23.6]) {
    const p = array(13, (j) => V(mix(-3.1, 3.1, j / 12), 4.5 - 0.9 * (1 - (j / 6 - 1) ** 2) * 0.6, z + 0.2 * sin(j)))
    b.pipe(p, 0.012, paille, CLOTH, 5)
    for (const j of [2, 6, 10]) lampion(b, p[j].x, p[j].y - 0.36, p[j].z, 0.16, j === 6 ? 0xffc07a : 0xffd58c)
  }
  // The line the water drew on every wall, and the date somebody wrote beside it.
  b.box(-2.72, 0.98, 30.4, 0.012, 0.03, 1.9, 0x4b6d86, 0, CLOTH)
}

// ----------------------------------------------------------------- The gardens
export const EPOUVANTAIL = { x: 7.4, z: -9 }, PORTILLON = { x: 14.3, z: 3.6 }
// The beds of the right-hand and left-hand gardens: where, and how high.
export const RANGS = [-1, 1].flatMap((s) => array(8, (r) => ({ s, r, z: 1.6 - r * 3.3, genre: (r + (s > 0 ? 1 : 0)) % 4, haut: [0.32, 1.4, 0.44, 0.44][(r + (s > 0 ? 1 : 0)) % 4] })))
function jardins(b) {
  for (const s of [-1, 1]) {
    cloture(b, s * 2.5, 3.6, s * 2.5, -11.6, 20 + s), cloture(b, s * 2.5, -14, s * 2.5, -25.4, 60 + s, { trou: 0.12 })
    if (s < 0) cloture(b, -2.5, 3.6, -16.4, 3.6, 89)
    cloture(b, s * 16.4, 3.6, s * 16.4, -25.4, 130 + s), cloture(b, s * 2.5, -25.4, s * 16.4, -25.4, 170 + s, { trou: 0.3 })
    for (let r = 0; r < 8; r++) {
      const z = 1.6 - r * 3.3, genre = (r + (s > 0 ? 1 : 0)) % 4
      b.skin(array(3, (j) => array(24, (i) => V(s * mix(3.4, 15.6, i / 23), [-0.02, 0.15 + 0.03 * wild(i + r), -0.02][j], z + (j - 1) * (s > 0 ? -0.55 : 0.55)))), (i) => tint(0x5d4430, 0.85 + 0.3 * wild(i + r)), SOIL, true, false)
      // Nothing grows at the two ends: one has to be able to turn with a barrow.
      for (let i = 1; i < 16; i++) {
        const x = s * (3.8 + i * 0.71), k = r * 40 + i
        if (wild(k * 3.3) < 0.14) continue
        if (genre === 0) for (let q = 0; q < 7; q++) { const a = (q / 7) * TAU + k; b.ball(x + 0.11 * sin(a), 0.24 + 0.03 * (q % 2), z + 0.11 * cos(a), 0.12, 0.07, 0.12, tint(0x7fa35a, 0.75 + 0.5 * wild(k + q)), LEAF, 6) }
        if (genre === 1) { b.pipe(fil([[x, 0.1, z], [x + 0.03, 0.9, z], [x, 1.45, z + 0.03]]), 0.012, paille, WOOD, 5); for (let q = 0; q < 8; q++) { const a = q * 2.4 + k; b.ball(x + 0.13 * sin(a), 0.35 + q * 0.14, z + 0.13 * cos(a), 0.11, 0.05, 0.08, tint(0x5f8a44, 0.7 + 0.6 * wild(k + q)), LEAF, 6) } if (i % 2) b.ball(x + 0.09, 0.82, z + 0.12, 0.05, 0.05, 0.05, 0xc9483a, LEAF, 8) }
        if (genre === 2) for (let q = 0; q < 5; q++) { const a = q * 1.26 + k; b.tri(V(x - 0.02, 0.12, z), V(x + 0.02, 0.12, z), V(x + 0.17 * sin(a), 0.42 + 0.1 * wild(k + q), z + 0.17 * cos(a)), tint(0x8aa85a, 0.75 + 0.5 * wild(k * q + 1)), LEAF) }
        if (genre === 3 && i % 2) { b.ball(x, 0.25, z, 0.21, 0.17, 0.21, tint(0xd98236, 0.86 + 0.24 * wild(k)), LEAF, 14, (p, a) => { const w = 1 - 0.09 * abs(cos(a * 4)); p.x *= w, p.z *= w }); b.pipe(fil([[x, 0.4, z], [x + 0.03, 0.48, z + 0.02]]), 0.018, 0x5f6b32, LEAF, 5) }
      }
    }
  }
  // The way in of whoever weeds: a gap in the fence, two posts and a lintel, a gate
  // that has been open since the first water.
  cloture(b, 2.5, 3.6, PORTILLON.x - 0.95, 3.6, 91), cloture(b, PORTILLON.x + 0.95, 3.6, 16.4, 3.6, 97)
  for (const k of [-1, 1]) b.box(PORTILLON.x + k * 0.95, 1.05, 3.6, 0.13, 2.2, 0.13, tint(poutre, 1 + 0.1 * k), 0.015, WOOD), b.lathe(PORTILLON.x + k * 0.95, 0, 3.6, [[0, 0.17], [0.09, 0.15], [0.12, 0.09]], gris, STONE, 9)
  b.box(PORTILLON.x, 2.14, 3.6, 2.5, 0.12, 0.17, poutre, 0.02, WOOD), b.box(PORTILLON.x, 1.92, 3.6, 2.02, 0.07, 0.08, tint(poutre, 1.2), 0.012, WOOD)
  lampion(b, PORTILLON.x + 0.62, 1.62, 3.6, 0.13)
  b.place(PORTILLON.x + 0.9, 0, 3.52, [0, -1.95, 0.03], () => { for (let i = 0; i < 5; i++) b.box(-0.2 - i * 0.32, 0.48, 0, 0.08, 0.86, 0.03, tint(cedre, 0.8 + 0.3 * wild(i * 5)), 0.008, WOOD); for (const y of [0.25, 0.7]) b.box(-0.84, y, 0.03, 1.56, 0.07, 0.03, tint(cedre, 0.66), 0.006, WOOD) })
  // Boards over the mud, laid by somebody in a hurry.
  for (let i = 0; i < 30; i++) { const z = 3 - i * 1.02, y = max(sol(0, z), -0.7); b.place(0.12 * (wild(i) - 0.5), y + 0.035, z, [0.02 * (wild(i + 3) - 0.5), 0.12 * (wild(i * 2) - 0.5), 0], () => planche(b, 0, 0, 0, 1.7 + 0.3 * wild(i * 7), 0.045, 0.34, i, 0x937049)) }
  // The scarecrow has the hat of somebody who left.
  const { x, z } = EPOUVANTAIL
  b.pipe(fil([[x, 0, z], [x, 1.75, z]]), 0.03, poutre, WOOD, 7), b.pipe(fil([[x - 0.72, 1.32, z], [x + 0.72, 1.26, z]]), 0.024, poutre, WOOD, 7)
  b.lathe(x, 0.72, z, [[0, 0.34, 0.15], [0.35, 0.24, 0.13], [0.68, 0.2, 0.11], [0.72, 0.07, 0.06]], (i) => tint(0x54708a, 0.8 + 0.3 * wild(i)), 25, 14)
  for (const s of [-1, 1]) b.lathe(x + s * 0.44, 1.28, z, [[-0.3, 0.09, 0.05], [0.02, 0.2, 0.06], [0.05, 0.19, 0.04]], 0x54708a, 25, 10)
  b.ball(x, 1.62, z, 0.15, 0.17, 0.15, 0xd9c08a, CLOTH, 12), b.lathe(x, 1.68, z, [[0, 0.36], [0.03, 0.33], [0.06, 0.15], [0.2, 0.05], [0.21, 0.01]], paille, CLOTH, 16)
}

// --------------------------------------------------------------- The other bank
export const TRONC = { x: 0, z: -60.7, long: 7.2, r: 0.33 }, SCENE = { x: 0, z: -67.2, r: 7.2 }, ROUE = { x: 15.4, z: -55.7, y: 0.75, r: 2.7 }, SAULE = { x: -10.8, z: -59.6 }
const surTronc = (k) => ({ x: TRONC.x + mix(-TRONC.long / 2 + 0.55, TRONC.long / 2 - 0.55, k), z: TRONC.z + 0.12 * sin(k * 5) })
// Where each of the eight sits: facing the show, their back to the river.
export const PLACES = array(8, (i) => ({ ...surTronc(i / 7), y: sol(surTronc(i / 7).x, TRONC.z), yaw: 0 }))
function tronc(b) {
  const { long, r } = TRONC, y = RIVE + r - 0.07, n = 15
  b.pipe(array(n, (i) => { const k = i / (n - 1), p = surTronc((k * long - 0.55) / (long - 1.1)); return V(p.x, y + 0.035 * sin(k * 7), p.z) }), array(n, (i) => r * (1.03 - 0.16 * (i / (n - 1)) + 0.03 * sin(i * 2.2))), (i, j) => tint(0x6b5443, 0.72 + 0.5 * wild(i * 7 + j * 3)), WOOD, 16)
  for (const [k, s] of [[0, -1], [1, 1]]) { const x = s * long / 2; b.place(x + s * 0.004, y + 0.035 * sin(k * 7), surTronc(k).z, [0, 0, -s * PI / 2], () => b.lathe(0, 0, 0, [[0, r * (k ? 0.86 : 1.02)], [0.004, r * 0.78], [0.008, r * 0.5], [0.01, r * 0.24], [0.011, 0.01]], (i, j) => [0x6b5443, 0xc79a63, 0xb5854f, 0xcda36c, 0x9a6c40][j], WOOD, 16)) }
  b.pipe(fil([[2.1, y + 0.2, -60.75], [2.3, y + 0.55, -60.95], [2.62, y + 0.72, -61.05]]), [0.09, 0.055, 0.03], 0x6b5443, WOOD, 8)
  for (let i = 0; i < 16; i++) { const p = surTronc(wild(i)); b.ball(p.x, y + r * 0.86, p.z + 0.2 * (wild(i * 3) - 0.5), 0.13, 0.03, 0.09, tint(0x6d8a40, 0.7 + 0.5 * wild(i * 2)), LEAF, 7) }
}
function saule(b) {
  const { x, z } = SAULE, y = sol(x, z), p = (f) => V(x + 0.9 * f * f, y + 4.6 * f, z + 1.5 * f * f)
  b.pipe(array(9, (i) => p(i / 8)), array(9, (i) => mix(0.56, 0.2, i / 8) * (i ? 1 : 1.3)), (i, j) => tint(0x6f6250, 0.7 + 0.5 * wild(i * 5 + j)), WOOD, 13)
  for (let k = 0; k < 11; k++) {
    const a = (k / 11) * TAU + 0.3, l = 2.1 + 1.3 * wild(k), o = p(0.72 + 0.28 * wild(k * 3)), u = V(sin(a), 0, cos(a)), arc = array(7, (i) => { const f = i / 6; return o.clone().addScaledVector(u, l * f).add(V(0, 1.25 * sin(f * 2.4) , 0)) })
    b.pipe(arc, array(7, (i) => mix(0.12, 0.025, i / 6)), 0x6f6250, WOOD, 7)
    for (let i = 1; i < 7; i++) for (let q = 0; q < 6; q++) {
      const g = arc[i].clone().add(V(0.5 * (wild(k * 9 + i * 3 + q) - 0.5), 0.1, 0.5 * (wild(k * 5 + i + q * 7) - 0.5))), h = (1.7 + 1.9 * wild(k + i * 7 + q * 3)) * (0.7 + 0.3 * i / 6), bas = max(RIVE + 0.25, g.y - h), c = tint(0x8fa653, 0.68 + 0.6 * wild(k * 3 + i + q))
      const w = 0.05, v = V(cos(a + q), 0, -sin(a + q))
      b.skin(array(7, (j) => { const t = j / 6, m = g.clone().setY(mix(g.y, bas, t)).add(V(0.12 * sin(t * 3 + q), 0, 0.1 * sin(t * 2 + k))), e = w * (j === 6 ? 0.1 : 1 + 0.6 * sin(j * 2.1 + q)); return [m.clone().addScaledVector(v, -e), m.clone().addScaledVector(v, e)] }), (_, j) => tint(c, 1.12 - 0.3 * (j / 6)), LEAF, true, false)
    }
  }
}
function moulin(b, mat, parent) {
  const m = new Mesh(maison('fuuma', 4, 0, mat), mat)
  m.position.set(15.6, RIVE, -63.4)
  parent.add(m)
  // Two piers for the axle, the channel that feeds the wheel, a gate one can lift.
  const { x, z, y, r } = ROUE
  for (const s of [-1, 1]) { b.box(x, (y - 1.9) / 2 + 0.1, z + s * 0.92, 0.7, y + 2.0, 0.34, tint(gris, 0.9), 0.05, STONE); b.box(x, y + 0.02, z + s * 0.92, 0.42, 0.26, 0.4, poutre, 0.03, WOOD) }
  b.box(x - 5.2, y + r - 0.42, z, 8.6, 0.06, 0.94, 0x6a5038, 0.01, WOOD)
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) planche(b, x - 8.6 + k * 1.45 + 0.7, y + r - 0.2, z + s * 0.5, 1.43, 0.46, 0.05, k + s * 7, 0x7c5c3e)
  b.box(x - 5.2, y + r - 0.31, z, 8.6, 0.02, 0.9, 0x6c8f94, 0, WATER)
  for (const k of [0, 1, 2]) for (const s of [-1, 1]) b.pipe(fil([[x - 2.6 - k * 3, sol(x - 2.6 - k * 3, z + s * 0.5) - 0.2, z + s * 0.72], [x - 2.6 - k * 3, y + r - 0.46, z + s * 0.44]]), 0.075, poutre, WOOD, 8)
  // A small landing, a lantern: one can hear from here.
  for (let k = 0; k < 9; k++) planche(b, 11.2 + k * 0.42, RIVE - 0.02, -57.6, 0.4, 0.06, 1.9, k + 80)
  b.pipe(fil([[10.9, RIVE - 0.4, -57], [10.9, 2.3, -57], [11.2, 2.46, -57]]), [0.05, 0.045, 0.03], poutre, WOOD, 8), lampion(b, 11.2, 2.12, -57, 0.18)
}
export function roue(parent, mat) {
  // Turns around z. Eight spokes, sixteen boards, green where it is always wet.
  const g = group(parent, ROUE.x, ROUE.y, ROUE.z), b = new Batch(), { r } = ROUE
  for (const s of [-1, 1]) {
    for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * TAU; b.place((r - 0.14) * cos(a), (r - 0.14) * sin(a), s * 0.44, [0, 0, a + PI / 2], () => b.box(0, 0, 0, (TAU * r) / 16, 0.24, 0.07, tint(0x6f5236, 0.8 + 0.35 * wild(i + s * 9)), 0.01, WOOD)) }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; b.place((r / 2) * cos(a), (r / 2) * sin(a), s * 0.4, [0, 0, a], () => b.box(0, 0, 0, r - 0.2, 0.13, 0.07, tint(poutre, 1.05), 0.012, WOOD)) }
  }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; b.place((r - 0.06) * cos(a), (r - 0.06) * sin(a), 0, [0, 0, a], () => { b.box(0, 0, 0, 0.56, 0.05, 0.9, tint(0x7c6040, 0.75 + 0.4 * wild(i)), 0.01, WOOD); if (i % 3) b.ball(0.2, 0.03, 0.2 * (wild(i) - 0.5), 0.14, 0.025, 0.24, tint(0x5f7f3e, 0.8 + 0.4 * wild(i)), LEAF, 7) }) }
  b.place(0, 0, 0, [PI / 2, 0, 0], () => b.lathe(0, -1.2, 0, [[0, 0.13], [0.7, 0.13], [0.72, 0.26], [1.68, 0.26], [1.7, 0.13], [2.4, 0.13]], poutre, WOOD, 14))
  b.mesh(g, mat)
  return g
}
// What a torn plank, a branch, a hat look like when the river has them.
export const epave = solo((b, { genre = 0 } = {}) => {
  if (genre === 0) { planche(b, 0, 0.02, 0, 1.9, 0.05, 0.26, 3), planche(b, 0.1, 0.04, 0.24, 1.4, 0.05, 0.2, 5), b.box(-0.5, 0.06, 0.1, 0.09, 0.04, 0.5, poutre, 0.01, WOOD) }
  else if (genre === 1) { b.pipe(fil([[-1.3, 0, 0], [-0.4, 0.08, 0.1], [0.5, 0.02, 0], [1.3, 0.1, -0.2]]), [0.1, 0.085, 0.06, 0.02], 0x5e4c3c, WOOD, 9); for (const [x, s] of [[-0.3, 1], [0.3, -1], [0.7, 1]]) { b.pipe(fil([[x, 0.05, 0], [x + 0.3, 0.28, s * 0.35], [x + 0.55, 0.4, s * 0.6]]), [0.04, 0.025, 0.01], 0x5e4c3c, WOOD, 6); for (let i = 0; i < 9; i++) b.ball(x + 0.25 + 0.4 * wild(i), 0.25 + 0.2 * wild(i + 3), s * (0.25 + 0.4 * wild(i * 3)), 0.09, 0.02, 0.06, tint(0x6d8a40, 0.7 + 0.5 * wild(i)), LEAF, 6) } }
  else { b.place(0, -0.36, 0, [0, 0, 1.35], () => { const r = 0.31, h = 0.86; b.lathe(0, -h / 2, 0, [[0, r * 0.84], [h * 0.5, r], [h, r * 0.84]], (k) => tint(cedre, 0.6 + 0.3 * wild(k)), WOOD, 16); for (const v of [0.13, 0.5, 0.88]) b.lathe(0, (v - 0.5) * h, 0, [[-0.02, r * (1.02 - 0.6 * (v - 0.5) ** 2)], [0.02, r * (1.02 - 0.6 * (v - 0.5) ** 2)]], fer, METAL, 16) }) }
})
export function quartier(parent, mat) {
  const g = group(parent)
  maisons(g, mat)
  let b = new Batch()
  mur(b), portail(b), guerite(b)
  b.mesh(g, mat)
  b = new Batch()
  puits(b), bazar(b), DRAPS.forEach((d, i) => linge(b, d))
  b.mesh(g, mat)
  b = new Batch()
  jardins(b)
  b.mesh(g, mat)
  b = new Batch()
  tronc(b), saule(b), moulin(b, mat, g)
  b.mesh(g, mat)
  const barre = group(g, BARRIERE.x - 2.7, 1.06, BARRIERE.z), p = new Batch()
  perche(p)
  p.mesh(barre, mat)
  return { root: g, roue: roue(g, mat), barre, draps: DRAPS.map((d, i) => draps(g, mat, d, i * 3 + 1)) }
}
