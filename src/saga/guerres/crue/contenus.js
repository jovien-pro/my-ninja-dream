import { Group } from 'three'
import { Batch, CLOTH, METAL, STONE, TAU, V, WOOD, array, cos, mix, sin, tint } from '../../../geo.js'
import { curve } from '../../../loft.js'
import { latte } from '../armee/flotte.js'
import { ecrit, pinceau } from '../armee/ecrit.js'
import { BRIQUE, INDIGO } from './gens.js'

// What was in the parcels: things of no importance, that people have been
// waiting for since spring. Each one is held in somebody's hands or lap; it lies
// on y = 0 and is read from +Z. Same calls as `objets.js`.
const { PI, max, abs } = Math
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const lache = (g) => g.traverse((o) => o.userData.jette?.())
function finish(b, celMat, parent) {
  const g = new Group()
  b.mesh(g, celMat)
  parent?.add(g)
  g.jette = () => { g.removeFromParent(), lache(g), g.traverse((o) => o.geometry?.dispose()) }
  return g
}
const papier = (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h) }

// Round, thick, mended at the hinge. 0 is the bridge of the nose, they look to -Z.
export function lunettes(parent, celMat) {
  const b = new Batch(), fer = 0x6b5a3a
  for (const s of [-1, 1]) {
    b.ring(s * 0.034, 0, 0, 0.0265, 0.0265, 0.0027, fer, METAL, 22, 6)
    b.place(s * 0.034, 0, 0, [PI / 2, 0, 0], () => b.lathe(0, -0.0012, 0, [[0, 0.001], [0.0004, 0.0248], [0.002, 0.0248], [0.0024, 0.001]], 0xbfd4d2, METAL, 18))
    b.pipe([V(s * 0.061, 0.006, 0.001), V(s * 0.074, 0.007, 0.012), V(s * 0.077, 0.004, 0.09), V(s * 0.075, -0.016, 0.115)], 0.0022, fer, METAL, 6)
  }
  b.pipe([V(-0.009, 0.004, 0), V(0, 0.0115, -0.003), V(0.009, 0.004, 0)], 0.0026, fer, METAL, 6)
  // Somebody wound a thread around the hinge, and it holds better than the hinge.
  for (let k = 0; k < 4; k++) b.ring(0.0735, 0.007, 0.01 + 0.0032 * k, 0.0036, 0.0036, 0.0016, 0xb8322a, CLOTH, 8, 5)
  return finish(b, celMat, parent)
}
// The soap that was urgent. A leaf is stamped in it, the corners are still sharp.
export function savon(parent, celMat) {
  const b = new Batch(), c = 0xd9cf9a
  b.box(0, 0.017, 0, 0.088, 0.034, 0.058, c, 0.007, CLOTH)
  b.box(0, 0.0345, 0, 0.066, 0.002, 0.038, tint(c, 0.9), 0.001, CLOTH)
  b.pipe([V(-0.022, 0.0362, 0.006), V(0, 0.0364, 0), V(0.024, 0.0362, -0.007)], 0.0012, tint(c, 0.72), CLOTH, 5)
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.pipe([V(-0.013 + 0.009 * i, 0.0362, 0.003 - 0.003 * i), V(-0.008 + 0.009 * i, 0.0362, 0.003 - 0.003 * i + s * 0.009)], 0.0009, tint(c, 0.72), CLOTH, 5)
  // The band of paper that says so, twice.
  b.box(0.0, 0.0175, 0, 0.022, 0.0362, 0.0602, 0xefe6cf, 0.001, CLOTH)
  const g = finish(b, celMat, parent)
  ecrit(g, celMat, array(2, (j) => array(2, (i) => V(mix(-0.01, 0.01, j), 0.0364, mix(0.028, -0.028, i)))), { w: 256, h: 96, kind: CLOTH, colour: 0xefe6cf, draw: (x, w, h) => { papier(x, w, h); pinceau(x, 'URGENT', w / 2, h / 2, 54, '#a2271f', 3, 'center') } })
  return g
}
// One sheet, folded in four, that nobody has ever been pleased to unfold.
export function facture(parent, celMat) {
  const b = new Batch(), W = 0.075, H = 0.105, y = (i, j) => 0.004 + 0.006 * abs(sin(i * 1.57)) + 0.005 * abs(sin(j * 1.57)), at = (i, j, d = 0) => V(mix(-W, W, i / 4), y(i, j) + d, mix(-H, H, j / 4))
  b.skin(array(5, (j) => array(5, (i) => at(i, 4 - j))), (i, j) => tint(0xf0e8d4, 0.95 + 0.06 * wave(i + j * 5)), CLOTH, true, false)
  b.skin(array(5, (j) => array(5, (i) => at(i, j, -0.0012))), 0xd8cfb8, CLOTH, true, false)
  const g = finish(b, celMat, parent)
  ecrit(g, celMat, array(5, (j) => array(5, (i) => at(i, j, 0.0009))), { w: 384, h: 540, kind: CLOTH, colour: 0xf0e8d4, draw: (c, w, h) => {
    papier(c, w, h)
    pinceau(c, 'Facture', w / 2, 62, 62, '#38241c', 1, 'center')
    for (const [i, [a, p]] of [['1 bleu, cent bottes', '40'], ['port', '4'], ['port, par le haut', '4']].entries()) pinceau(c, a, 26, 170 + 78 * i, 34, '#38241c', i), pinceau(c, p, w - 26, 170 + 78 * i, 38, '#38241c', i + 4, 'right')
    c.fillStyle = '#a2271f'
    c.fillRect(24, 396, w - 48, 4)
    pinceau(c, '48', w - 26, 450, 66, '#a2271f', 9, 'right')
  } })
  return g
}
// A grey blanket, folded by somebody who folds well: four layers and a fringe.
export function couverture(parent, celMat) {
  const b = new Batch(), W = 0.21, D = 0.15, laine = 0x8d8a86, table = [[-1, 0], [-1.02, 0.5], [-0.97, 1]]
  for (let k = 0; k < 4; k++) {
    const y0 = 0.032 * k, e = 0.03, dx = 0.006 * (wave(k) - 0.5), coupe = (z) => array(9, (i) => { const u = i / 4 - 1; return V(u * W * 0.985 + dx, y0 + e + 0.004 * sin(u * 3 + k), z) })
    b.skin([...table.map(([z, h]) => array(9, (i) => V((i / 4 - 1) * W + dx, y0 + e * h, D * z))), ...array(5, (j) => coupe(mix(-D * 0.86, D * 0.86, j / 4))), ...[...table].reverse().map(([z, h]) => array(9, (i) => V((i / 4 - 1) * W + dx, y0 + e * h, -D * z)))].reverse(), (i, j) => tint(laine, 0.86 + 0.2 * wave(i * 3 + j + k * 7)), CLOTH, true, false)
    for (const s of [-1, 1]) b.skin([array(5, (i) => V(s * W + dx, y0 + e, s * mix(-D, D, i / 4))), array(5, (i) => V(s * W + dx, y0 + 0.001, s * mix(-D, D, i / 4)))], tint(laine, 0.72), CLOTH, true, false)
  }
  // Two stripes, one of each colour: it was woven before the quarrel.
  for (const [x, c] of [[-0.1, INDIGO], [-0.065, BRIQUE]]) latte(b, array(7, (i) => { const z = mix(-D * 0.9, D * 0.9, i / 6), y = 0.1345 + 0.002 * sin(i); return [V(x - 0.012, y, z), V(x, y + 0.002, z), V(x + 0.012, y, z)] }), tint(c, 1.25), CLOTH)
  for (let i = 0; i < 17; i++) b.pipe([V(W + 0.002, 0.118 - 0.024 * (i % 3), mix(-D * 0.92, D * 0.92, i / 16)), V(W + 0.026, 0.104 - 0.026 * (i % 3), mix(-D * 0.92, D * 0.92, i / 16) + 0.004 * wave(i))], [0.0034, 0.0022], 0xcfc9bd, CLOTH, 4)
  return finish(b, celMat, parent)
}

// ---- The four of the reserve, for whoever plays the evening again
// Ordered in the middle of a drought. Rolled, held by a ribbon, handle to -X.
export function parapluie(parent, celMat) {
  const b = new Batch(), n = 14
  b.place(-0.3, 0.035, 0, [0, 0, -PI / 2], () => {
    b.lathe(0, 0, 0, [[0.16, 0.012], [0.17, 0.027], [0.36, 0.032], [0.55, 0.021], [0.64, 0.011], [0.66, 0.006]], (i, j) => tint(i % 2 ? 0x9c3a2c : 0xb14a36, 0.88 + 0.16 * wave(j + i * 3)), CLOTH, n, (p, a) => { const k = 1 + 0.1 * sin(a * 7); p.x *= k; p.z *= k })
    b.lathe(0, 0, 0, [[0, 0.009], [0.006, 0.0125], [0.1, 0.011], [0.16, 0.011]], 0x9a7440, WOOD, 10)
    b.place(0, 0.44, 0, [PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.03, 0.03, 0.0032, 0xe8dcb8, CLOTH, 16, 5))
    b.lathe(0, 0.655, 0, [[0, 0.006], [0.01, 0.009], [0.03, 0.003]], 0x4b5057, METAL, 8)
  })
  return finish(b, celMat, parent)
}
// A tin for cakes, exactly the size of a brick.
export function moule(parent, celMat) {
  const b = new Batch(), fer = 0x9aa0a2, bord = (w, d, y) => array(20, (i) => { const a = (i * TAU) / 20, c = cos(a), s = sin(a); return V(w * Math.sign(c) * abs(c) ** 0.3, y, -d * Math.sign(s) * abs(s) ** 0.3) })
  b.skin([bord(0.09, 0.04, 0), bord(0.105, 0.052, 0.058), bord(0.113, 0.06, 0.06), bord(0.113, 0.06, 0.063), bord(0.101, 0.048, 0.061), bord(0.088, 0.038, 0.006), bord(0.002, 0.002, 0.004)], (i, j) => tint(j > 3 ? 0x6b6f70 : fer, 0.86 + 0.2 * wave(i * 3 + j)), METAL)
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) b.pipe([V(-0.07 + 0.035 * k, 0.006, s * 0.0425), V(-0.075 + 0.0375 * k, 0.054, s * 0.0525)], 0.0022, tint(fer, 1.1), METAL, 5)
  return finish(b, celMat, parent)
}
// The smallest thing Kaede ever carried, in the smallest box: open, with cotton.
export function dent(parent, celMat) {
  const b = new Batch(), bois = 0x9b6f42
  b.lathe(0, 0, 0, [[0, 0.022], [0.002, 0.0245], [0.02, 0.0245], [0.021, 0.022], [0.006, 0.0205], [0.005, 0.001]], (i, j) => tint(bois, 0.84 + 0.2 * wave(i + j * 5)), WOOD, 18)
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.0125 * (i / 9) ** 0.5; b.ball(r * cos(a), 0.0125, r * sin(a), 0.0075, 0.0052, 0.0075, tint(0xf4efe2, 0.94 + 0.06 * wave(i)), CLOTH, 7) }
  b.lathe(0, 0.0165, 0, [[0, 0.0012], [0.0025, 0.0028], [0.005, 0.0036], [0.0078, 0.0037], [0.0094, 0.0026], [0.0098, 0.0004]], 0xfffaf0, STONE, 10, (p, a) => { p.y += 0.0008 * sin(a * 2) })
  b.place(0.047, 0.002, 0.012, [0.5, 0.4, 0], () => b.lathe(0, 0, 0, [[0, 0.001], [0.001, 0.0235], [0.005, 0.0258], [0.007, 0.0235], [0.0075, 0.001]], tint(bois, 1.06), WOOD, 18))
  return finish(b, celMat, parent)
}
// A key without its lock, on a ring with nothing else.
export function cle(parent, celMat) {
  const b = new Batch(), fer = 0x57504a
  b.place(0, 0.006, 0, [PI / 2, 0, 0], () => { b.ring(-0.04, 0, 0, 0.016, 0.0125, 0.0036, fer, METAL, 18, 6); b.ring(-0.068, 0.004, 0, 0.0175, 0.0175, 0.0016, 0xb78a3c, METAL, 20, 5) })
  b.pipe([V(-0.024, 0.006, 0), V(0.052, 0.006, 0)], 0.0042, fer, METAL, 8)
  for (const [x, l] of [[0.034, 0.017], [0.046, 0.021]]) b.box(x, 0.006, l / 2, 0.0066, 0.0046, l, tint(fer, 1.1), 0.0008, METAL)
  for (const x of [-0.02, 0.012]) b.place(x, 0.006, 0, [0, PI / 2, 0], () => b.ring(0, 0, 0, 0.0048, 0.0048, 0.0018, tint(fer, 1.2), METAL, 10, 5))
  return finish(b, celMat, parent)
}

// ---- What keeps Yahei to his gauge
// Two ropes and two knots around a man and a mast, 0.27 m apart: 0 is the man,
// the mast is behind, at +Z. The left camp tied a bow, the right one knew how.
export const DOS_MIRE = 0.27
export function liens(parent, celMat) {
  const b = new Batch(), tour = (y, k) => array(19, (i) => { const a = (i * TAU) / 18; return V(0.2 * k * sin(a), y + 0.012 * sin(a * 2 + k * 5), DOS_MIRE / 2 + 0.012 + (0.31 * k) * cos(a)) })
  const brin = (points, c, r) => { const l = curve(points.map((p) => [p.x, p.y, p.z]), max(points.length, points.length * 5)); for (const s of [0, 1]) b.pipe(l.map((p, i) => { const a = i * 0.9 + s * PI; return V(p.x + r * 0.55 * sin(a), p.y + r * 0.55 * cos(a), p.z + r * 0.4 * sin(a)) }), r * 0.72, tint(c, s ? 1.5 : 1.1), CLOTH, 5) }
  const nuit = tint(INDIGO, 1.3), terre = tint(BRIQUE, 1.1), z = DOS_MIRE + 0.075
  brin(tour(1.0, 1), nuit, 0.011), brin(tour(1.024, 1.02), nuit, 0.011)
  brin(tour(1.13, 1), terre, 0.011), brin(tour(1.152, 1.02), terre, 0.011), brin(tour(1.174, 1), terre, 0.011)
  // A bow: two loops that a child could undo.
  for (const s of [-1, 1]) brin([V(0.02, 1.01, z), V(s * 0.05, 1.05, z + 0.03), V(s * 0.11, 1.035, z + 0.02), V(s * 0.09, 0.99, z + 0.01), V(0.02, 1.01, z + 0.01)], nuit, 0.009), brin([V(0.02, 1.0, z), V(s * 0.04, 0.93, z + 0.02), V(s * 0.055, 0.8, z + 0.01)], nuit, 0.009)
  // Seven turns and a short end: this one is by somebody who moors boats.
  for (let k = 0; k < 7; k++) b.place(-0.02, 1.105 + 0.016 * k, z, [PI / 2, 0, 0.1], () => b.ring(0, 0, 0, 0.026, 0.026, 0.0085, tint(terre, 1 + 0.12 * (k % 2)), CLOTH, 12, 6))
  brin([V(-0.02, 1.2, z), V(-0.06, 1.23, z + 0.01), V(-0.085, 1.2, z + 0.02)], terre, 0.009)
  return finish(b, celMat, parent)
}
