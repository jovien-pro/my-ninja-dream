import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial } from 'three'
import { Batch, V, CLOTH, LIGHT, METAL, WOOD, PI, TAU, sin, cos, array, tint, clamp, group, mix } from '../../../geo.js'
import { lampion } from './quartier.js'
import { silhouette } from './silhouettes.js'
import { mix as teinte } from './papier.js'

// The main avenue on the evening everybody answers. Fifty-nine doors, shutters,
// one basket and one arm, laid on the fronts the village already has. Each one
// waits with a slip of paper on a hook, hears the letter, and opens, or not.
// Local space of an address: the street is towards -z, the ground is y = 0.
const { abs, min, max, floor, exp } = Math
const wild = (i) => { const s = sin(i * 127.1 + 3.7) * 43758.5453; return s - floor(s) }
const rond = (b, y, r, e, c, mat) => b.pipe(array(17, (i) => V(r * cos((i * TAU) / 16), y, r * sin((i * TAU) / 16))), e, c, mat, 5)
const O = -PI / 2, E = PI / 2, bois = 0x4a2c22, bois2 = 0x6b4130, papierC = 0xefe0bd, ruban = 0xc23a2e

// A house of the avenue: its middle, the wall at street level, the wall upstairs.
const droite = (x, z, bas, haut) => ({ sol: (dz) => ({ x: bas, z: z + dz, yaw: x < 0 ? O : E }), etage: (dz) => ({ x: haut, z: z + dz, yaw: x < 0 ? O : E }) })
const ronde = (x, z, rb, rh) => { const s = x < 0 ? 1 : -1, q = (r, a) => ({ x: x + s * r * cos(a), z: z + r * sin(a), yaw: (s > 0 ? O : E) - s * a }); return { sol: (a) => q(rb, a), etage: (a) => q(rh, a) } }
const M = {
  o1: ronde(-10.06, -22.58, 5.8, 5.74), e1: ronde(10.06, -24.86, 5.8, 5.74), o2: droite(-10, -7.64, -4.6, -4.68), e2: droite(10, -8.1, 4.38, 4.45), o3: droite(-10, 8.14, -4.53, -4.5), e3: droite(10, 9.5, 4.55, 4.58),
  o4: ronde(-10.06, 41.12, 5.36, 5.3), e4: ronde(10.06, 39.29, 5.8, 5.74), o5: droite(-10, 56.51, -5.52, -5.56), e5: droite(10, 56.05, 5.15, 5.25), o6: droite(-10, 87.67, -5.32, -5.45), e6: droite(10, 88.59, 4.92, 5.04), e7: droite(10, 102.99, 5.36, 5.4),
}
const P = 'porte', F = 'fenetre'
// [house, kind, where, who opens, what is particular about it]
const LISTE = [
  ['o1', P, -0.5, 'coeur.tane'], ['e1', P, 0.42], ['o1', P, 0.46], ['e1', P, 0.98, null, { ferme: true }], ['e1', F, 0.05, null, { bas: 1 }], ['o1', F, -0.02], ['o1', P, 1.02],
  ['o2', P, -3.1, 'wasuke'], ['e2', P, -2.7, 'examen.gonta'], ['o2', F, -1.2], ['e2', P, 0.9, 'gorobei'], ['o2', P, 0.4], ['e2', F, -1.1, null, { ferme: true }], ['o2', 'panier', 2.3], ['e2', F, 3.9],
  ['e3', P, -2.2, 'sakichi'], ['o3', P, -4], ['e3', F, -3.5, 'trois'], ['o3', F, -0.1, null, { grince: true }], ['e3', P, 1.2, 'examen.ritsu'], ['o3', P, 3.9, 'otsuru', { cote: 0.55 }], ['e3', F, 1], ['e3', P, 4.1, null, { ferme: true }], ['o3', F, 3.6],
  ['o4', P, -0.72, 'heita'], ['e4', P, -0.6], ['o4', F, -0.3], ['e4', F, -0.1, 'zenroku', { fenetre: true }], ['o4', P, 0.34, 'examen.setsu'], ['e4', P, 0.36, 'examen.yuzu'], ['o4', F, 0.55, null, { ferme: true }], ['e4', P, 0.98], ['e4', F, 0.66],
  ['o5', 'bras', -4.3],
  // From here on, nobody.
  ['e5', P, -2.6], ['o5', P, -0.8], ['e5', F, -1], ['o5', F, -1.6], ['e5', P, 0.7], ['o5', P, 2.6], ['e5', F, 2.4], ['o5', F, 1.5],
  ['tour', P, 0],
  ['e6', P, -3], ['o6', P, -2.8], ['o6', F, -1], ['e6', F, -1.6], ['e6', P, 0.6, null, { hesite: true }], ['o6', P, 0.8], ['o6', F, 2.4], ['o6', P, 3.6], ['o6', F, 4.6], ['e6', P, 3.3, null, { relais: true, nuit: false }], ['e6', F, 2.6],
  ['e7', P, -3.2], ['e7', F, -2.2], ['e7', P, -0.4], ['e7', F, 0.9],
  ['e7', 'serrure', 2.9, 'examens.hisao'],
]
export const NUIT = LISTE.findIndex((l) => l[1] === 'bras') + 1
export const ADRESSES = LISTE.map(([m, g, u, qui = null, plus = {}], i) => {
  const haut = g === F || g === 'panier', q = m === 'tour' ? { x: 0, z: 62.28, yaw: 0 } : haut ? M[m].etage(u) : M[m].sol(u)
  return { i, g, ...q, y: haut ? 4.12 : g === 'bras' ? 0.92 : m === 'tour' ? 0.6 : 0.2, rond: 'o1e1o4e4'.includes(m), qui, nuit: i >= NUIT, haut: g === F, ...plus }
})
// A point in front of an address: metres towards the street, to its right, above its sill.
export const devant = (a, avant = 0, cote = 0, haut = 0) => ({ x: a.x - avant * sin(a.yaw) + cote * cos(a.yaw), y: a.y + haut, z: a.z - avant * cos(a.yaw) - cote * sin(a.yaw), yaw: a.yaw })

// The lamps of the street, as the village hangs them: x, y, z, half height.
const LANTERNES = [[-3.53, 3.79, -33.77, 0.52], [3.53, 3.79, -33.77, 0.52], [3.71, 2.05, -26.24, 0.22], [-3.7, 2.05, -23.96, 0.22], [3.71, 2.05, -23.48, 0.22], [-3.7, 2.05, -21.2, 0.22], [3.43, 2.39, -13.17, 0.34], [-3.66, 2.39, -11.89, 0.34], [-3.66, 2.39, -3.39, 0.34], [3.43, 2.39, -3.03, 0.34], [-3.6, 2.39, 3.36, 0.34], [3.62, 2.39, 4.22, 0.34], [-3.6, 2.39, 12.92, 0.34], [3.62, 2.39, 14.79, 0.34], [3.67, 2.05, 37.96, 0.22], [-4.15, 2.05, 39.73, 0.22], [3.67, 2.05, 40.62, 0.22], [-4.15, 2.05, 42.51, 0.22], [-4.63, 2.39, 51.15, 0.34], [4.19, 2.39, 51.56, 0.34], [4.19, 2.39, 60.54, 0.34], [2.55, 3.32, 61.17, 0.43], [-2.55, 3.32, 61.17, 0.43], [-4.63, 2.39, 61.87, 0.34], [-4.37, 2.39, 82.35, 0.34], [4.05, 2.39, 83.61, 0.34], [-4.37, 2.39, 93, 0.34], [4.05, 2.39, 93.57, 0.34], [4.45, 2.39, 97.79, 0.34], [4.45, 2.39, 108.19, 0.34],
  ...[-1, 47, 95].flatMap((z) => [[-3.12, 7.39], [-2.08, 6.94], [-1.04, 6.64], [0, 6.53], [1.04, 6.64], [2.08, 6.94], [3.12, 7.39]].map(([x, y]) => [x, y, z, 0.29]))]
const T = { porte: { w: 1.22, h: 1.92 }, fenetre: { w: 1.36, h: 1.06 }, panier: { w: 1.1, h: 1 }, bras: { w: 0.86, h: 0.62 }, serrure: { w: 1.3, h: 2 } }
export const taille = (a) => T[a.g]

// ---------------------------------------------------------------- What never moves
function cadre(b, a) {
  const { w, h } = T[a.g], c = tint(a.g === 'serrure' ? 0x35343c : bois, 0.86 + 0.3 * wild(a.i)), m = w / 2
  // On a round house a straight door stands proud of the wall: deep cheeks, a small roof.
  const prof = a.rond ? 0.62 : a.haut || a.g === 'panier' ? 0.36 : 0.15
  b.place(a.x, a.y, a.z, a.yaw, () => {
    for (const s of [-1, 1]) b.box(s * (m + 0.05), h / 2, -0.115 + prof / 2, 0.1, h + 0.12, prof, c, 0.012, WOOD)
    b.box(0, h + 0.06, -0.145 + (prof + 0.04) / 2, w + 0.34, 0.12, prof + 0.04, tint(c, 1.12), 0.014, WOOD)
    if (a.rond && !a.haut) b.place(0, h + 0.2, -0.16, [-0.3, 0, 0], () => { b.box(0, 0, 0, w + 0.62, 0.05, 0.86, tint(0x5a6f7d, 0.9 + 0.2 * wild(a.i)), 0.01, 9); for (let k = 0; k < 8; k++) b.box(-(w + 0.5) / 2 + (k * (w + 0.5)) / 7, 0.035, 0, 0.05, 0.03, 0.88, tint(0x4c5f6d, 1), 0.006, 9) })
    b.box(0, -0.035, -0.09, w + 0.24, 0.07, 0.24, tint(c, 0.9), 0.012, WOOD)
    if (a.haut) {
      // Shutters pushed back against the wall, and a sill where a lamp fits.
      for (const s of [-1, 1]) b.place(s * (m + 0.1 + w * 0.25), h / 2, -0.03, [0, 0, 0], () => { b.box(0, 0, 0, w * 0.46, h * 0.98, 0.035, tint(bois2, 0.8 + 0.3 * wild(a.i + s)), 0.006, WOOD); for (let k = 0; k < 6; k++) b.box(0, -h * 0.4 + k * h * 0.16, -0.022, w * 0.38, 0.045, 0.016, tint(bois2, 1.05), 0.004, WOOD) })
      b.box(0, -0.03, -0.2, w * 0.94, 0.045, 0.3, tint(bois2, 1.08), 0.01, WOOD)
    } else if (a.g === 'panier') {
      b.box(0.1, h + 0.2, -0.42, 0.07, 0.07, 0.86, c, 0.01, WOOD)
      b.ring(0.1, h + 0.12, -0.78, 0.07, 0.07, 0.014, 0x3a3a40, METAL, 14, 6)
    } else if (a.g !== 'bras') {
      // A stone to put a foot on, a name plate, a mat that has seen feet.
      b.box(0, -a.y / 2 - 0.02, -0.36, w * 0.92, a.y * 0.82, 0.42, tint(0x8b8378, 0.9 + 0.2 * wild(a.i + 4)), 0.03, 0)
      b.box(-m - 0.05, h * 0.78, -0.13, 0.085, 0.24, 0.02, 0xd9c08c, 0.004, WOOD)
      if (wild(a.i + 7) > 0.45) { const s = wild(a.i) > 0.5 ? 1 : -1; b.lathe(s * (m + 0.32), 0.02 - a.y, -0.3, [[0, 0.1], [0.05, 0.13], [0.2, 0.15], [0.22, 0.13]], tint([0x8a4f36, 0x53676d, 0x6b5a44][a.i % 3], 1), 0, 14); for (let k = 0; k < 9; k++) { const q = k * 2.4; b.pipe([V(s * (m + 0.32) + 0.04 * cos(q), 0.2 - a.y, -0.3 + 0.04 * sin(q)), V(s * (m + 0.32) + 0.16 * cos(q), 0.44 - a.y + 0.12 * wild(k), -0.3 + 0.16 * sin(q))], [0.012, 0.004], tint(0x4c7a3c, 0.8 + 0.4 * wild(k)), 3, 5) } }
    }
    // The blanket of a wet night: it came back this afternoon, and it is not quite dry.
    if (a.g === 'bras') b.skin(array(9, (i) => array(13, (j) => { const v = i / 8, u = j / 12, pli = 0.014 * sin(u * 17 + v * 2), long = 0.7 * (1 - v / 0.82); return v < 0.82 ? V(0.37 - 0.5 * u, -0.01 - long, -0.235 - pli - 0.03 * (1 - v)) : V(0.37 - 0.5 * u, 0.012, -0.235 + 0.19 * ((v - 0.82) / 0.18) - pli * 0.3) })), (i, j) => ([1, 2, 6].includes(j) || i === 0 ? 0xe9dfc6 : tint(0x4f7a94, 0.86 + 0.16 * ((i + j) % 2))), CLOTH, true, false)
    // The hook of the letters, on the right.
    b.pipe([V(m + 0.05, h * 0.66, -0.12), V(m + 0.05, h * 0.66, -0.2), V(m + 0.05, h * 0.66 + 0.04, -0.215)], 0.008, 0x2c2c32, METAL, 6)
  })
}

// ---------------------------------------------------------------------- What moves
function battant(b, a) {
  const { w, h } = T[a.g], c = tint(a.g === 'serrure' ? 0x54412f : bois2, 0.85 + 0.3 * wild(a.i + 1))
  if (a.g === 'serrure') {
    for (let k = 0; k < 5; k++) b.box(-w / 2 + (k + 0.5) * (w / 5), h / 2, 0, w / 5 - 0.008, h, 0.055, tint(c, 0.84 + 0.3 * wild(k + 3)), 0.006, WOOD)
    for (const y of [0.24, 1.0, 1.76]) b.box(0, y, -0.036, w * 0.98, 0.09, 0.02, 0x33343c, 0.005, METAL)
    return
  }
  // Paper behind a lattice: a low board, then squares.
  const bas = a.g === P ? 0.5 : 0
  b.box(0, (h + bas) / 2, 0.006, w - 0.06, h - bas - 0.04, 0.008, tint(0xb9ab8c, 0.92 + 0.12 * wild(a.i)), 0.001, CLOTH)
  if (bas) b.box(0, bas / 2, 0, w - 0.05, bas, 0.034, c, 0.006, WOOD)
  for (const s of [-1, 1]) b.box(s * (w / 2 - 0.03), h / 2, -0.004, 0.06, h, 0.042, c, 0.006, WOOD)
  for (const y of [bas + 0.02, h - 0.03]) b.box(0, y, -0.004, w, 0.055, 0.042, c, 0.006, WOOD)
  const n = 3 + (a.i % 2), r = a.g === P ? 5 : 3
  for (let k = 1; k < n; k++) b.box(-w / 2 + (k * w) / n, (h + bas) / 2, -0.006, 0.02, h - bas, 0.02, tint(c, 1.1), 0.003, WOOD)
  for (let k = 1; k < r; k++) b.box(0, bas + (k * (h - bas)) / r, -0.008, w, 0.018, 0.018, tint(c, 1.1), 0.003, WOOD)
  if (a.relais) ardoise(b)
}
// The slate of the rounds, hung on the door of the relay. A first try, crossed out,
// and the word. Read from the street, x runs the other way.
function ardoise(b) {
  const craie = 0xf6f1e4, y = 1.3, t = (pts, r = 0.0085) => b.pipe(pts.map(([u, v]) => V(-u, y + v, -0.071)), r, craie, LIGHT, 5)
  b.box(0, y, -0.05, 0.74, 0.5, 0.03, 0x7a4f30, 0.008, WOOD)
  b.box(0, y, -0.062, 0.66, 0.42, 0.014, 0x20292b, 0.002, 0)
  for (const s of [-1, 1]) b.pipe([V(s * 0.22, y + 0.25, -0.05), V(s * 0.03, y + 0.44, -0.045)], 0.006, 0xb99a68, CLOTH, 5)
  t([[-0.27, 0.15], [-0.25, 0.09], [-0.23, 0.13], [-0.21, 0.09], [-0.19, 0.15]], 0.0045)
  t([[-0.16, 0.15], [-0.16, 0.09]], 0.0045)
  t([[-0.29, 0.1], [-0.2, 0.14], [-0.13, 0.115]], 0.0055)
  t(array(15, (k) => [-0.15 + 0.082 * cos((k / 14) * TAU + 1.2), -0.05 + 0.105 * sin((k / 14) * TAU + 1.2)]))
  t([[-0.03, 0.055], [-0.028, -0.09], [0.012, -0.145], [0.058, -0.135], [0.084, -0.08], [0.088, 0.06]])
  t([[0.17, 0.06], [0.164, -0.145]])
}
// The room behind, as one sees it for a second: warm, with things on a wall.
function chez(b, a) {
  const { w, h } = T[a.g], n = 9, m = 7, coeur = 0xc98a3e, bord = 0x5c3013
  b.skin(array(m, (i) => array(n, (j) => V((0.5 - j / (n - 1)) * w, (i / (m - 1)) * h, 0))), (i, j) => { const u = j / (n - 1) - 0.5, v = i / (m - 1) - 0.62; return teinte(coeur, bord, clamp((u * u * 2.6 + v * v * 1.9) * 1.7)) }, LIGHT, false, false)
  const s = 0x2a1409, z = -0.008, f = (x, y, l, t) => b.box(x, y, z, l, t, 0.006, s, 0.001, CLOTH), sorte = a.i % 5, k = a.i % 2 ? 1 : -1
  if (!a.haut && a.g !== 'bras') f(0, 0.05, w, 0.1)
  if (sorte === 0) { f(k * w * 0.3, h * 0.74, w * 0.34, 0.025); for (let i = 0; i < 4; i++) b.ball(k * w * 0.3 - 0.15 + i * 0.1, h * 0.74 + 0.055, z, 0.04, 0.045 + 0.02 * wild(i), 0.004, s, CLOTH, 8) }
  if (sorte === 1) for (let i = 0; i < 3; i++) { const x = k * (w * 0.14 + i * 0.13); f(x, h * 0.9, 0.012, h * 0.16); b.ball(x, h * 0.78, z, 0.055 - 0.01 * i, 0.06, 0.004, s, CLOTH, 9) }
  if (sorte === 2) { f(k * w * 0.32, h * 0.3, w * 0.3, h * 0.6); f(k * w * 0.32, h * 0.62, w * 0.36, 0.03) }
  if (sorte === 3) { b.ball(k * w * 0.3, h * 0.2, z, 0.1, 0.12, 0.004, s, CLOTH, 10); for (let i = 0; i < 7; i++) b.pipe([V(k * w * 0.3, h * 0.28, z), V(k * w * 0.3 + 0.17 * sin(i - 3), h * 0.44 + 0.08 * cos(i - 3), z)], [0.012, 0.004], s, CLOTH, 4) }
  if (sorte === 4) { f(k * w * 0.26, h * 0.7, w * 0.3, h * 0.24); b.box(k * w * 0.26, h * 0.7, z - 0.003, w * 0.24, h * 0.19, 0.004, 0x9a5c26, 0.001, LIGHT) }
}
// Light that falls out of an open door on the road, and climbs a little up the wall.
function flaque(parent, a) {
  const { w } = T[a.g], g = new BufferGeometry(), pos = [], col = [], n = 10, m = 6, bas = a.haut || a.g === 'panier'
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const v = i / (m - 1), u = j / (n - 1) - 0.5, k = 0.5 * (1 - v) ** 1.6 * (1 - (2 * abs(u)) ** 3); pos.push(-u * w * (0.95 + v * 1.7), 0.022 - (bas ? 0 : a.y), -0.12 - v * 3.4); col.push(1 * k, 0.56 * k, 0.2 * k) }
  const ix = []
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < n - 1; j++) { const q = i * n + j; ix.push(q, q + 1, q + n, q + 1, q + n + 1, q + n) }
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3))
  g.setIndex(ix)
  const mesh = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide, blending: AdditiveBlending }))
  mesh.renderOrder = 46
  mesh.visible = false
  parent.add(mesh)
  return mesh
}

// The slip on the hook: it flutters while the door waits for its letter.
let fiche = null
const petit = (parent, mat, fn) => { const g = group(parent), b = new Batch(); fn(b); b.mesh(g, mat); return g }

export function avenue(parent, mat) {
  const fixe = new Batch(), tout = group(parent)
  for (const a of ADRESSES) cadre(fixe, a)
  fixe.mesh(tout, mat)
  const lots = ADRESSES.map((a) => {
    const { w, h } = T[a.g], root = group(tout, a.x, a.y, a.z), parts = {}
    root.rotation.y = a.yaw
    parts.feuille = petit(root, mat, (b) => battant(b, a))
    parts.feuille.position.z = -0.058
    parts.piece = petit(root, mat, (b) => chez(b, a))
    parts.piece.position.z = -0.02
    parts.piece.visible = false
    // Somebody is up: a thread of light under the door.
    parts.fil = petit(root, mat, (b) => b.box(0, a.g === P || a.g === 'serrure' ? 0.012 : 0.03, -0.085, w * 0.94, 0.016, 0.012, 0xd98c3a, 0.002, LIGHT))
    parts.fiche = petit(root, mat, (b) => { b.box(0, -0.15, 0, 0.13, 0.25, 0.004, papierC, 0.001, CLOTH); b.box(0, -0.045, -0.003, 0.135, 0.036, 0.006, ruban, 0.001, CLOTH); b.pipe([V(0, 0, 0), V(0, -0.03, 0)], 0.004, ruban, CLOTH, 5) })
    // Chosen: the slip catches the light, with a red thread around it.
    parts.halo = petit(root, mat, (b) => { b.box(0, -0.15, 0.004, 0.17, 0.29, 0.003, 0xffb648, 0.001, LIGHT); b.ring(0, -0.15, 0.002, 0.27, 0.27, 0.012, 0xff7a3a, LIGHT, 26, 6) })
    parts.halo.visible = false
    parts.fiche.position.set(w / 2 + 0.05, h * 0.66 + 0.02, -0.21)
    // The lamp, on the sill or by the door.
    parts.lampe = petit(root, mat, (b) => lampion(b, 0, 0.17, 0, 0.125, 0xffcf7e))
    parts.lampe.position.set(a.haut || a.g === 'panier' ? w * 0.27 : -(w / 2) + 0.08, a.haut || a.g === 'panier' ? 0 : a.g === 'bras' ? 0 : -a.y * 0.2, a.haut ? -0.24 : a.g === 'bras' ? -0.16 : -0.42)
    parts.lampe.visible = false
    parts.flaque = flaque(root, a)
    parts.halo.position.copy(parts.fiche.position)
    let etat = 'attend', t = 0, ouv = 0, but = 0, veille = 1, lum = 0, vise = 0, ombreK = 0, silence = 0, muet = false
    const s = {
      a, root, parts, w, h, get etat() { return etat }, get ouv() { return ouv }, get allumee() { return parts.lampe.visible },
      // Where a letter has to arrive, in the space of the stage.
      fente: () => devant(a, 0.16, w / 2 + 0.05, h * 0.6),
      vise(on) { vise = on ? 1 : 0 },
      // The letter is there: the slip falls, and the door thinks.
      recu() { etat = 'pense'; t = 0 },
      ouvre({ seul = false, vite = 1 } = {}) { etat = 'ouvre'; t = 0; but = 1; s.vite = vite; muet = false; if (!seul && !parts.ombre) { parts.ombre = petit(root, mat, (b) => { if (a.qui === 'trois') for (let k = 0; k < 3; k++) silhouette(b, 3, { sous: 0.7, dx: [-0.34, 0.02, 0.36][k], dy: [0.5, 0.36, 0.44][k] }); else silhouette(b, a.i * 3 + (a.haut ? 1 : 0), { sous: a.haut || a.g === 'panier' ? 0.7 : -1 }) }); parts.ombre.position.z = -0.045; ombreK = 0 } },
      pose() { parts.lampe.visible = true },
      // Somebody has put their own lamp outside: the door only gives its light.
      claire: false,
      // Steps in the street: whoever listens behind the door puts their light out.
      tait: false,
      // A door that hesitates: a hand's width, then no.
      baille(k) { but = k },
      // Already served, after a break: open, lit, nobody runs.
      tel(ouverte) { etat = ouverte ? 'ouvre' : 'refuse'; t = 9; but = ouv = ouverte ? 1 : 0; muet = true; parts.lampe.visible = ouverte && !a.qui },
      refuse() { etat = 'refuse'; t = 0 },
      eteins() { but = 0; parts.lampe.visible = false; etat = 'refuse' },
      update(dt, time, loin) {
        t += dt
        ouv += (but - ouv) * (1 - exp(-dt * 5.5 * (s.vite || 1)))
        const attend = etat === 'attend', pense = etat === 'pense', f = parts.fiche
        f.visible = attend && loin < 55 && a.g !== 'bras'
        parts.halo.visible = attend && vise > 0
        if (vise) parts.halo.scale.setScalar(1.12 + 0.16 * sin(time * 8))
        if (f.visible) { f.scale.setScalar(1 + vise * 0.35); f.rotation.set(0.16 * sin(time * 2.3 + a.i), 0.3 * sin(time * 1.7 + a.i * 2), 0.1 * sin(time * 3.1 + a.i)) }
        // The thread breathes when somebody stands behind it; two shadows of feet.
        const f2 = etat === 'refuse' || (silence = clamp(silence + (s.tait ? dt : -dt) * 2.2)) >= 1 ? (s.tait ? 0 : max(0, 1 - t * 1.6)) : ouv > 0.04 ? 0 : pense ? 0.72 + 0.28 * sin(time * 17) : (0.8 + 0.2 * sin(time * 1.3 + a.i)) * (1 - silence)
        parts.fil.visible = f2 > 0.02 && loin < 70
        parts.fil.scale.set(f2, 1, 1)
        const glisse = a.g === 'serrure' ? 0 : w * 0.92 * ouv
        if (a.g === 'serrure') { parts.feuille.rotation.y = 1.75 * ouv; parts.feuille.position.x = -w / 2 + (w / 2) * cos(1.75 * ouv); parts.feuille.position.z = -0.058 - (w / 2) * sin(1.75 * ouv) } else { parts.feuille.position.x = glisse; parts.feuille.visible = !(a.haut && ouv > 0.97) || true }
        parts.piece.visible = ouv > 0.02
        lum += ((parts.lampe.visible || s.claire ? 1 : ouv * 0.8) - lum) * (1 - exp(-dt * 4))
        parts.flaque.visible = !a.haut && a.g !== 'panier' && lum > 0.02 && loin < 60
        parts.flaque.material.opacity = lum * (0.94 + 0.06 * sin(time * 7 + a.i))
        const o = parts.ombre
        if (o) {
          // They come from the side, bend, leave the lamp, and stay to watch.
          ombreK += dt
          const vient = clamp((ombreK - 0.15) / 0.55), plie = sin(PI * clamp((ombreK - 0.75) / 0.8))
          o.visible = ouv > 0.1 && loin < 34
          o.position.x = mix(-w * 0.75, w * 0.03, 1 - (1 - vient) ** 2)
          o.position.y = (a.haut ? -0.62 : a.g === 'panier' ? -0.6 : 0.02) - 0.05 * plie
          o.rotation.z = (a.haut || a.g === 'panier' ? -0.1 : -0.42) * plie + 0.02 * sin(time * 1.4 + a.i) * (a.haut ? 0.3 : 1)
          if (ombreK > 1.12 && !parts.lampe.visible && etat === 'ouvre' && !muet) { parts.lampe.visible = true; s.surLampe?.() }
          if (vient < 1) o.visible = o.visible && o.position.x > -w * 0.36
        }
      },
    }
    return s
  })

  // Tonight the lamplighter has put every lamp of the street to bed.
  const nuit = new Batch()
  for (const [i, [x, y, z, r]] of LANTERNES.entries()) nuit.place(x, y, z, [0.03 * sin(i * 3), i, 0.03 * cos(i * 5)], () => {
    const l = r * 0.98
    nuit.lathe(0, 0, 0, [[-r * 1.32, l * 0.62], [-r * 1.12, l * 0.86], [-r * 0.9, l * 1.02], [-r * 0.2, l * 1.13], [r * 0.6, l * 1.08], [r * 1.1, l * 0.82], [r * 1.34, l * 0.3], [r * 1.44, l * 0.22], [r * 1.62, l * 0.36], [r * 1.64, 0.001]], (u, v) => tint(i % 3 ? 0x2b3350 : 0x3a2f4a, (v % 2 ? 0.84 : 1.04) * (u > 6 ? 0.8 : 1)), CLOTH, 14)
    rond(nuit, r * 1.36, l * 0.27, r * 0.05, 0xb9a26a, CLOTH)
  })
  nuit.mesh(tout, mat)

  // ------------------------------------------------------- A basket on a rope
  const pa = lots.find((l) => l.a.g === 'panier'), pan = petit(pa.root, mat, (b) => {
    b.lathe(0, 0, 0, [[0, 0.12], [0.02, 0.15], [0.12, 0.18], [0.22, 0.2], [0.235, 0.19], [0.22, 0.175], [0.03, 0.13], [0.03, 0.001]], (i, j) => tint(0xb98a4a, (i + j) % 2 ? 0.82 : 1.08), 27, 18)
    for (const k of [-1, 1]) b.pipe([V(k * 0.185, 0.22, 0), V(k * 0.12, 0.46, 0), V(0, 0.56, 0)], 0.007, 0x8c6f45, CLOTH, 6)
  }), corde = petit(pa.root, mat, (b) => b.pipe([V(0, 0, 0), V(0, 1, 0)], 0.009, 0x8c6f45, CLOTH, 6))
  const panier = { y: 0, get libre() { return pa.etat === 'attend' }, bas: () => panier.y < -2.1, update(time, actif) { const but = !panier.libre ? 0 : actif ? -2.25 - 0.95 * cos(time * 2.1) : -0.4; panier.y += (but - panier.y) * 0.09; const y = panier.y + 0.4; pan.position.set(0.1, y, -0.78); pan.rotation.z = 0.05 * sin(time * 2.6); corde.position.set(0.1, y + 0.55, -0.78); corde.scale.y = max(0.05, T.panier.h + 0.1 - y - 0.55) } }
  pa.fente = () => devant(pa.a, 0.78, 0.1, panier.y + 0.62)

  // -------------------------------------------- An arm, out of a very low window
  const br = lots.find((l) => l.a.g === 'bras'), bras = group(br.root, 0.06, 0.24, 0.35), manche = petit(bras, mat, (b) => {
    b.skin(array(9, (i) => { const u = i / 8, r = mix(0.085, 0.066, u) + 0.006 * sin(i * 2.3); return array(15, (j) => { const q = (j / 14) * TAU; return V(r * cos(q) * 1.08, r * sin(q), 0.45 - u * 0.78) }) }), (i, j) => tint(0x6a7d5c, 0.86 + 0.2 * (((i + j) % 4) / 4)), CLOTH, true)
    b.ring(0, 0, -0.33, 0.066, 0.066, 0.012, 0xd8caa4, CLOTH, 18, 7)
  }), paume = group(bras, 0, 0, -0.36), doigts = []
  petit(paume, mat, (b) => { b.pipe([V(0, 0, 0.06), V(0, 0, -0.02)], [0.032, 0.036], 0xc99a78, CLOTH, 12); b.ball(0, 0, -0.075, 0.05, 0.024, 0.062, 0xc99a78, CLOTH, 14) })
  for (let k = 0; k < 5; k++) { const d = group(paume, k ? -0.036 + (k - 1) * 0.024 : -0.045, 0.002, k ? -0.125 : -0.06), l = k ? [0.075, 0.088, 0.082, 0.062][k - 1] : 0.055; petit(d, mat, (b) => b.pipe([V(0, 0, 0), V(0, 0.004, -l * 0.55), V(0, -0.006, -l)], [0.0115, 0.0105, 0.0085], 0xc99a78, CLOTH, 8)); d.rotation.y = k ? 0.12 * (2.5 - k) : 0.7; doigts.push(d) }
  const geste = { k: 0, but: 0, ferme: 0, tate: 0, update(dt, time) { this.k += (this.but - this.k) * (1 - exp(-dt * 5)); bras.visible = this.k > 0.02; bras.position.z = mix(0.62, 0.02, this.k); bras.rotation.set(-0.1 + 0.1 * sin(time * 1.9) * this.tate, 0.34 * sin(time * 2.7) * this.tate, PI); for (const [i, d] of doigts.entries()) d.rotation.x = mix(0.18 * sin(time * 6 + i) * this.tate, i ? 1.35 : 0.8, this.ferme) } }

  // ------------------------------------------------- Five locks on one single door
  const se = lots.find((l) => l.a.g === 'serrure'), verrous = array(5, (k) => {
    const y = [0.34, 0.68, 1.02, 1.36, 1.66][k], g = group(se.root, T.serrure.w / 2 - 0.16, y, -0.115), pene = petit(g, mat, (b) => { b.box(0, 0, 0, 0.3, 0.035, 0.026, 0xaab2ba, 0.006, METAL); b.ball(-0.08, 0, -0.03, 0.017, 0.017, 0.017, 0xd7b256, METAL, 10) })
    petit(g, mat, (b) => { for (const x of [-0.09, 0.05]) b.box(x, 0, 0.002, 0.034, 0.075, 0.05, 0x3c3f48, 0.006, METAL); if (k === 2) { b.ball(-0.02, -0.12, -0.012, 0.05, 0.06, 0.02, 0xc79a3c, METAL, 14); b.ring(-0.02, -0.06, -0.012, 0.032, 0.036, 0.009, 0x9aa2aa, METAL, 14, 6) } })
    const trou = petit(g, mat, (b) => b.ball(-0.02, 0, -0.055, 0.02, 0.02, 0.012, 0xffc46a, LIGHT, 10))
    trou.visible = false
    pene.position.x = 0.07
    return { g, pene, trou, k: 0, but: 0 }
  })

  return {
    root: tout, lots, panier, geste, verrous,
    // Lock number k is turned from inside.
    tourne(k) { verrous[k].but = 1; verrous[k].trou.visible = true; return devant(se.a, 0.2, T.serrure.w / 2 - 0.16, verrous[k].g.position.y) },
    update(dt, time, h) {
      for (const l of lots) {
        const d = Math.hypot(l.a.x - h.x, l.a.z - h.z)
        l.root.visible = d < 64 || l.parts.lampe.visible || l.claire
        l.update(dt, time, d)
      }
      panier.update(time, Math.hypot(pa.a.x - h.x, pa.a.z - h.z) < 13)
      geste.update(dt, time)
      for (const v of verrous) { v.k += (v.but - v.k) * (1 - exp(-dt * 16)); v.pene.position.x = mix(0.07, -0.05, v.k); v.g.visible = se.ouv < 0.05; v.trou.scale.setScalar(0.7 + 0.3 * sin(time * 5 + v.g.position.y * 9)) }
    },
    clear() { tout.removeFromParent(); tout.traverse((o) => { o.geometry?.dispose(); if (o.material && o.material !== mat) o.material.dispose?.() }) },
  }
}

// ---------------------------------------------------------------- The letters
// Folded in three, a drop of wax, and on the last one a name.
export function pli(parent, mat, { s = 1 } = {}) {
  const g = petit(parent, mat, (b) => {
    b.box(0, 0, 0, 0.2 * s, 0.012 * s, 0.13 * s, 0xf5ead0, 0.003, CLOTH)
    b.box(0, 0.007 * s, 0.018 * s, 0.196 * s, 0.004 * s, 0.003, 0xcdbb92, 0.0005, CLOTH)
    b.ball(0, 0.009 * s, -0.004 * s, 0.021 * s, 0.006 * s, 0.021 * s, 0xb52f28, CLOTH, 12)
  })
  return g
}
// The bag of the relay, on the hip: it gets thinner.
export function sacoche(parent, mat) {
  const g = group(parent), corps = petit(g, mat, (b) => {
    b.skin(array(7, (i) => { const v = i / 6, l = 0.17 * (1 - 0.1 * v), p = 0.075 * sin(PI * (0.2 + 0.6 * v)) + 0.012; return array(17, (j) => { const q = (j / 16) * TAU; return V(l * Math.sign(cos(q)) * abs(cos(q)) ** 0.5, -0.13 + 0.25 * v, p * Math.sign(sin(q)) * abs(sin(q)) ** 0.6) }) }), (i) => tint(0x7a4a2c, 0.82 + 0.05 * i), CLOTH, true)
    b.box(0, 0.06, -0.082, 0.32, 0.15, 0.012, 0x8c5735, 0.01, CLOTH)
    b.box(0, 0.0, -0.09, 0.045, 0.05, 0.012, 0xd0a344, 0.004, METAL)
  }), liasse = petit(g, mat, (b) => { for (let i = 0; i < 7; i++) b.place(0, 0.12, -0.045 + i * 0.015, [0.05 * (wild(i) - 0.5), 0, 0.12 * (wild(i + 3) - 0.5)], () => b.box(0, 0, 0, 0.26, 0.12 + 0.03 * wild(i), 0.007, tint(0xf5ead0, 0.9 + 0.1 * wild(i)), 0.002, CLOTH)) })
  return { root: g, reste(k) { liasse.position.y = mix(-0.11, 0, k); liasse.visible = k > 0.001; corps.scale.z = mix(0.55, 1, k) } }
}

// ----------------------------------------------- What people put their lamp in
// Each lays down their light in a thing one knows them by. Origin on the ground.
const lamp = (b, y, r = 0.1, x = 0, z = 0) => lampion(b, x, y + r * 1.36, z, r, 0xffcf7e)
const choses = {
  // Two cups that are never put away.
  'coeur.tane': (b) => { b.box(0, 0.03, 0, 0.44, 0.025, 0.28, 0x7c3a2a, 0.01, WOOD); for (const s of [-1, 1]) { b.box(0, 0.052, s * 0.135, 0.44, 0.03, 0.012, 0x8f4632, 0.004, WOOD); b.lathe(s * 0.14, 0.043, 0.02, [[0, 0.022], [0.006, 0.03], [0.05, 0.036], [0.05, 0.031], [0.01, 0.024], [0.01, 0.001]], [0x7f9a86, 0xb9a07a][(s + 1) / 2], 0, 16) } lamp(b, 0.044) },
  // The window of a counter, with the shutter up.
  wasuke: (b) => { b.box(0, 0.02, 0, 0.36, 0.04, 0.26, 0x5a3a28, 0.006, WOOD); for (const s of [-1, 1]) b.box(s * 0.165, 0.2, 0, 0.03, 0.36, 0.24, 0x6b4630, 0.006, WOOD); b.box(0, 0.39, 0, 0.4, 0.03, 0.28, 0x5a3a28, 0.006, WOOD); b.box(0, 0.1, -0.118, 0.3, 0.12, 0.016, 0x7c5438, 0.004, WOOD); for (let i = 0; i < 6; i++) b.box(-0.12 + i * 0.048, 0.43, -0.03 + 0.03 * wild(i), 0.034, 0.07, 0.004, [0xe8d9b0, 0xd98c6a, 0xa9bfae][i % 3], 0.001, CLOTH); lamp(b, 0.05, 0.095) },
  // A round loaf, and the lamp planted in it like a birthday.
  'examen.gonta': (b) => { b.lathe(0, 0, 0, [[0, 0.16], [0.02, 0.2], [0.07, 0.215], [0.13, 0.17], [0.16, 0.09], [0.167, 0.001]], (i, j) => tint(0xc98a45, 0.82 + 0.26 * wild(i * 3 + j)), CLOTH, 20); for (let k = 0; k < 3; k++) b.pipe([V(-0.12 + k * 0.03, 0.12, -0.1 + k * 0.09), V(0.02 + k * 0.02, 0.166, -0.09 + k * 0.09), V(0.13, 0.115, -0.07 + k * 0.08)], 0.011, 0xf0d29a, CLOTH, 5); lamp(b, 0.155, 0.09) },
  // The biggest bowl of the house, chopsticks across.
  gorobei: (b) => { b.lathe(0, 0, 0, [[0, 0.075], [0.035, 0.08], [0.045, 0.12], [0.12, 0.2], [0.19, 0.235], [0.195, 0.225], [0.12, 0.185], [0.06, 0.12], [0.06, 0.001]], (i, j) => (i > 2 && i < 5 && j % 4 === 0 ? 0xc23a2e : 0xf0e6d2), 0, 24); for (const s of [0, 1]) b.pipe([V(-0.28, 0.21, -0.12 - s * 0.03), V(0.26, 0.205, -0.17 + s * 0.05)], [0.007, 0.004], 0x8a3b2c, WOOD, 6); lamp(b, 0.062, 0.12) },
  // The one he had been keeping for a customer.
  sakichi: (b) => { b.lathe(0, 0, 0, [[0, 0.13], [0.02, 0.13], [0.03, 0.09], [0.06, 0.07], [0.07, 0.1], [0.08, 0.1]], 0xc79a3c, METAL, 20); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; b.pipe([V(0.1 * cos(a), 0.08, 0.1 * sin(a)), V(0.15 * cos(a), 0.2, 0.15 * sin(a)), V(0.13 * cos(a), 0.34, 0.13 * sin(a)), V(0.03 * cos(a), 0.42, 0.03 * sin(a))], 0.007, 0xd7ae52, METAL, 6) } b.lathe(0, 0.41, 0, [[0, 0.05], [0.02, 0.055], [0.05, 0.02], [0.08, 0.012], [0.1, 0.001]], 0xc79a3c, METAL, 14); b.ring(0, 0.53, 0, 0.035, 0.035, 0.006, 0xd7ae52, METAL, 14, 6); lamp(b, 0.085, 0.105) },
  // A nest. The egg is not for tonight.
  'examen.ritsu': (b) => { for (let i = 0; i < 46; i++) { const a = wild(i) * TAU, r = 0.13 + 0.07 * wild(i + 9), y = 0.02 + 0.07 * wild(i + 20), q = a + 0.7 + 0.5 * wild(i + 3); b.pipe([V(r * cos(a), y, r * sin(a)), V(r * 1.12 * cos((a + q) / 2), y + 0.02, r * 1.12 * sin((a + q) / 2)), V(r * cos(q), y + 0.01, r * sin(q))], [0.006, 0.005, 0.003], tint(0xd9b45c, 0.75 + 0.4 * wild(i)), CLOTH, 4) } b.ball(0.1, 0.075, -0.07, 0.034, 0.042, 0.034, 0xf2e4d2, 0, 14); lamp(b, 0.03, 0.09, -0.03, 0.02) },
  // Her curtain, folded eight times.
  otsuru: (b) => { for (let i = 0; i < 6; i++) b.box(0.006 * sin(i * 2), 0.018 + i * 0.026, 0.004 * cos(i * 3), 0.36 - 0.01 * i, 0.025, 0.26 - 0.008 * i, tint(0x2f5f9e, 0.82 + 0.06 * (i % 3)), 0.011, CLOTH); for (let k = 0; k < 4; k++) b.box(-0.12 + k * 0.08, 0.176, 0, 0.026, 0.004, 0.2, 0xe9e2cf, 0.001, CLOTH); lamp(b, 0.166) },
  // Black lacquer, a white cloth, and the lamp exactly in the middle.
  'examen.setsu': (b) => { b.box(0, 0.09, 0, 0.42, 0.024, 0.3, 0x1f1a22, 0.006, WOOD); for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(x * 0.18, 0.04, z * 0.12, 0.03, 0.08, 0.03, 0x1f1a22, 0.005, WOOD); b.box(0, 0.104, 0, 0.42, 0.003, 0.31, 0xc79a3c, 0.001, METAL); b.box(0, 0.108, 0, 0.24, 0.005, 0.24, 0xf4efe4, 0.002, CLOTH); lamp(b, 0.11, 0.095) },
  // The bucket of the bridge, upside down.
  heita: (b) => { b.lathe(0, 0, 0, [[0, 0.17], [0.03, 0.172], [0.24, 0.14], [0.25, 0.135], [0.25, 0.001]], (i, j) => tint(0x8c6640, j % 2 ? 0.8 : 1.05), WOOD, 18); for (const y of [0.05, 0.2]) rond(b, y, 0.172 - 0.13 * y, 0.007, 0x3a3a40, METAL); lamp(b, 0.25) },
  // Four sticks, a string, a plan pinned on: it holds, and she knows why.
  'examen.yuzu': (b) => { for (let k = 0; k < 4; k++) { const a = PI / 4 + (k * PI) / 2; b.pipe([V(0.19 * cos(a), 0, 0.19 * sin(a)), V(0.02 * cos(a), 0.5, 0.02 * sin(a))], 0.011, 0xb98a4a, WOOD, 7) } b.pipe(array(9, (k) => { const a = PI / 4 + (k * PI) / 4; return V(0.118 * cos(a), 0.19, 0.118 * sin(a)) }), 0.005, 0xe9e2cf, CLOTH, 5); b.box(0.12, 0.27, -0.12, 0.12, 0.09, 0.003, 0xf3e9cf, 0.001, CLOTH); lamp(b, 0.12, 0.085) },
  // The stool of whoever comes in from the road. It has been free for ten years.
  kaede: (b) => { b.lathe(0, 0.29, 0, [[0, 0.001], [0, 0.15], [0.012, 0.165], [0.034, 0.165], [0.044, 0.15], [0.044, 0.001]], (i, j) => tint(0xa8743f, 0.86 + 0.2 * wild(i + j * 3)), WOOD, 22); for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.4; b.pipe([V(0.1 * cos(a), 0.3, 0.1 * sin(a)), V(0.17 * cos(a), 0, 0.17 * sin(a))], [0.019, 0.015], 0x8a5c33, WOOD, 8) } b.pipe(array(4, (k) => { const a = (k / 3) * TAU + 0.4; return V(0.135 * cos(a), 0.15, 0.135 * sin(a)) }), 0.009, 0x8a5c33, WOOD, 6); lamp(b, 0.336, 0.125) },
  // An old lock, open.
  'examens.hisao': (b) => { b.box(0, 0.09, 0, 0.24, 0.17, 0.13, 0x9a7a34, 0.02, METAL); b.box(0, 0.09, -0.07, 0.17, 0.11, 0.01, 0xc79a3c, 0.006, METAL); b.ball(0, 0.1, -0.078, 0.014, 0.014, 0.006, 0x2a2016, METAL, 10); b.box(0, 0.075, -0.077, 0.01, 0.036, 0.006, 0x2a2016, 0.002, METAL); b.pipe([V(0.09, 0.17, 0), V(0.09, 0.26, 0), V(0.16, 0.34, 0.0), V(0.26, 0.31, 0), V(0.29, 0.22, 0)], 0.017, 0xaab2ba, METAL, 9); lamp(b, 0.175, 0.105, -0.03) },
}
export function offrande(parent, mat, qui) { return petit(parent, mat, (b) => (choses[qui] ?? ((q) => lamp(q, 0, 0.13)))(b)) }
export const OFFRANDES = Object.keys(choses)
