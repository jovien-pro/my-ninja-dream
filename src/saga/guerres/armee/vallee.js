import { Group } from 'three'
import { Batch, CLOTH, METAL, STONE, TAU, V, WOOD, array, cos, mix, sin, tint } from '../../../geo.js'
import { curve, tube } from '../../../loft.js'
import { latte } from './flotte.js'

// What the valley loses, and what it keeps under the mud.
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
function finish(b, celMat, parent) {
  const g = new Group()
  b.mesh(g, celMat)
  parent?.add(g)
  return g
}
const des = (seed) => { let s = seed * 7919 + 13; return (a = 0, b = 1) => a + ((b - a) * ((s = (s * 16807) % 2147483647) - 1)) / 2147483646 }

// Kaede's pear tree. Lightning split it before she was born: one half stands,
// the other lies on a forked stake, and it is that one which gives the fruit.
// Its roots are modelled too, because the water will show them.
export function poirier(parent, celMat, { seed = 3, feuilles = 1, poires = 15, morceaux = false } = {}) {
  // `morceaux`: the very same tree in three groups, `pied`, `debout` and `couche`,
  // for the night it breaks. Otherwise the three share one mesh.
  const lots = [new Batch()], r = des(seed), bark = 0x6f5a48, bouts = [], fruits = []
  lots.push(morceaux ? new Batch() : lots[0], morceaux ? new Batch() : lots[0])
  let b = lots[0]
  const ecorce = (p, i, j) => tint(bark, 0.72 + 0.4 * wave(i * 5.1 + Math.floor(p.y * 9) * 2.3) + (p.y > 1.8 ? 0.12 : 0))
  const branche = (pts, r0, r1, sides = 9) => {
    const n = pts.length * 3, line = curve(pts, n), rows = tube(line, line.map((_, i) => mix(r0, r1, (i / n) ** 0.8)), sides, (a, j) => 1 + 0.09 * sin(a * 3 + j * 0.8) + 0.05 * sin(a * 5 - j))
    b.skin(rows, (i, j) => ecorce(rows[j][i], i, j), WOOD)
    b.ball(line.at(-1).x, line.at(-1).y, line.at(-1).z, r1, r1, r1, bark, WOOD, 6)
    return line
  }
  // The stump: one trunk up to the knee, with the scar open above it.
  const pied = array(9, (j) => { const y = -0.12 + 0.1 * j, w = 0.21 + 0.16 * Math.exp(-(y + 0.12) * 6); return array(16, (i) => { const a = (i * TAU) / 16, k = w * (1 + 0.1 * sin(3 * a + 1) + 0.06 * sin(5 * a + y * 4)); return V(k * sin(a) * (1 + 0.28 * Math.max(0, y)), y, k * cos(a) * (1 - 0.2 * Math.max(0, y))) }) })
  b.skin(pied, (i, j) => ecorce(pied[j][i], i, j), WOOD)
  b.ball(0, 0.66, 0, 0.25, 0.1, 0.17, 0x9a7450, WOOD, 12)
  b = lots[1]
  const debout = branche([[-0.08, 0.5, 0], [-0.2, 1, 0.03], [-0.24, 1.6, -0.04], [-0.12, 2.2, 0.02], [-0.2, 2.8, 0.1]], 0.17, 0.062, 12)
  b = lots[2]
  const couche = branche([[0.09, 0.5, 0], [0.4, 0.95, -0.05], [0.95, 1.28, 0.02], [1.55, 1.42, 0.12], [2.1, 1.66, 0.05]], 0.16, 0.055, 12)
  // The scar itself: pale wood, blackened in the middle.
  for (const [line, s] of [[debout, 1], [couche, -1]]) lots[s > 0 ? 1 : 2].skin(array(7, (j) => { const p = line[j], q = line[j + 1], n = V(-(q.y - p.y), q.x - p.x, 0).normalize().multiplyScalar(-s), w = 0.105 * (1 - j / 7.5); return array(5, (i) => p.clone().add(V(n.x * (0.155 - 0.014 * j), n.y * (0.155 - 0.014 * j), (i / 2 - 1) * w * (s > 0 ? 1 : -1)))) }), (i, j) => (i === 2 ? 0x2c2420 : tint(0xb48c60, 0.86 + 0.2 * wave(i + j * 3))), WOOD, true, false)
  const pousse = (from, dir, long, w, depth, basse) => {
    const mid = from.clone().addScaledVector(dir, long * 0.5).add(V(r(-0.1, 0.1), r(0.02, 0.12) * long, r(-0.1, 0.1))), end = from.clone().addScaledVector(dir, long).add(V(0, long * (basse ? -0.05 : 0.2), 0))
    const line = branche([from, mid, end].map((p) => [p.x, p.y, p.z]), w, w * 0.45, depth ? 6 : 5)
    if (!depth) return bouts.push({ line, dir: dir.clone(), basse })
    const n = 3 + (r() > 0.6 ? 1 : 0)
    for (let i = 0; i < n; i++) {
      const at = line[Math.round(line.length * mix(0.4, 0.98, (i + 0.5) / n)) - 1], a = r(-1.1, 1.1), d = V(dir.x * cos(a) - dir.z * sin(a), dir.y * 0.5 + r(0.05, 0.55) - (basse ? 0.2 : 0), dir.x * sin(a) + dir.z * cos(a)).normalize()
      pousse(at.clone(), d, long * r(0.55, 0.78), w * 0.5, depth - 1, basse)
    }
  }
  b = lots[1]
  for (let i = 0; i < 6; i++) { const a = i * 2.4 + 0.5, at = debout[Math.min(debout.length - 1, 6 + Math.round(i * 1.6))]; pousse(at.clone(), V(sin(a), 0.5 + 0.12 * i, cos(a)).normalize(), 0.95 - 0.07 * i, 0.048, 1, false) }
  b = lots[2]
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, at = couche[Math.min(couche.length - 1, 5 + Math.round(i * 1.9))]; pousse(at.clone(), V(0.55, r(0.25, 0.6), s * 0.8).normalize(), 0.84 - 0.05 * i, 0.042, 1, true) }
  // Both halves end in a spray of twigs, never in a stump.
  for (const [line, w, basse] of [[debout, 0.055, false], [couche, 0.048, true]]) { b = lots[basse ? 2 : 1]; const end = line.at(-1), d = end.clone().sub(line.at(-4)).normalize(); for (let i = 0; i < 3; i++) pousse(end.clone(), d.clone().add(V(0.55 * sin(i * 2.1 + 1), 0.1, 0.55 * cos(i * 2.1 + 1))).normalize(), 0.72 - 0.12 * i, w, i ? 0 : 1, basse) }
  // Leaves one by one, folded along the vein; at this season many are gone.
  const TONS = [0x8a9a3e, 0xb9a63c, 0xc98a34, 0xa8622c, 0x74853a]
  const feuille = (p, d, long, c) => {
    const up = V(r(-0.3, 0.3), 1, r(-0.3, 0.3)).normalize(), side = d.clone().cross(up).normalize().multiplyScalar(long * 0.34), sag = up.clone().multiplyScalar(-long * 0.12), a = p, m = p.clone().addScaledVector(d, long * 0.5), e = p.clone().addScaledVector(d, long).add(sag.clone().multiplyScalar(1.6))
    for (const s of [-1, 1]) {
      const q = m.clone().addScaledVector(side, s).add(sag)
      s > 0 ? (b.tri(a, q, m, c, CLOTH), b.tri(m, q, e, tint(c, 0.93), CLOTH)) : (b.tri(a, m, q, tint(c, 1.07), CLOTH), b.tri(m, e, q, c, CLOTH))
    }
  }
  for (const { line, dir, basse } of bouts) {
    b = lots[basse ? 2 : 1]
    const n = Math.round((13 + 13 * r()) * feuilles)
    for (let i = 0; i < n; i++) {
      const p = line[Math.min(line.length - 1, Math.floor(line.length * r(0.25, 1)))], a = r(0, TAU), d = V(sin(a) + dir.x * 0.7, r(-0.55, 0.35), cos(a) + dir.z * 0.7).normalize()
      feuille(p.clone(), d, r(0.11, 0.18), tint(TONS[Math.floor(r(0, 4.99))], r(0.84, 1.14)))
    }
  }
  // Small, hard and proud. They hang from the lying half first.
  const ou = [...bouts.filter((q) => q.basse), ...bouts.filter((q) => !q.basse)]
  for (let i = 0; i < poires; i++) {
    const { line, basse } = ou[(i * 5) % ou.length], p = line[Math.floor(line.length * r(0.45, 0.95))], k = r(0.88, 1.12), y = p.y - 0.07
    b = lots[basse ? 2 : 1]
    b.pipe([p.clone(), V(p.x + 0.006, y + 0.03, p.z), V(p.x, y, p.z)], 0.0036, 0x5a4430, WOOD, 5)
    b.lathe(p.x, y, p.z, [[-0.098, 0.004], [-0.094, 0.02], [-0.078, 0.034], [-0.056, 0.0375], [-0.034, 0.029], [-0.014, 0.0165], [0, 0.009], [0.002, 0.002]].map(([h, w]) => [h * k, w * k]), (c, j) => tint(c < 5 ? 0xb58a3e : 0x9aa046, 0.9 + 0.14 * wave(c * 3 + j)), CLOTH, 12)
    fruits.push(V(p.x, y - 0.05, p.z))
  }
  // The stake, forked, tied with the string of the parcels of the relay.
  b = lots[2]
  branche([[1.5, -0.1, 0.34], [1.5, 0.7, 0.22], [1.48, 1.27, 0.12]], 0.045, 0.038, 8)
  for (const s of [-1, 1]) branche([[1.48, 1.22, 0.12], [1.48 + s * 0.09, 1.36, 0.13], [1.48 + s * 0.12, 1.5, 0.13]], 0.032, 0.022, 7)
  for (let k = 0; k < 4; k++) b.pipe(array(15, (i) => V(1.47 + 0.022 * k - 0.03, 1.39 + 0.1 * cos((i * TAU) / 14), 0.12 + 0.1 * sin((i * TAU) / 14))), 0.006, 0xc9b88c, CLOTH, 5)
  // Six roots and the earth they hold.
  b = lots[0]
  for (let i = 0; i < 7; i++) { const a = (i * TAU) / 7 + 0.4, d = r(0.7, 1.25); branche([[0.16 * sin(a), -0.05, 0.16 * cos(a)], [0.42 * sin(a), -0.18, 0.42 * cos(a)], [d * sin(a + 0.25), -0.42 - 0.2 * r(), d * cos(a + 0.25)]], 0.085, 0.018, 7) }
  b.ball(0, -0.3, 0, 0.5, 0.24, 0.5, 0x4a3828, STONE, 14, (p, a, j) => p.multiplyScalar(1 + 0.12 * sin(a * 3 + j) + 0.08 * sin(a * 7 - j * 2)))
  if (morceaux) {
    const g = new Group(), [pied, debout, couche] = lots.map((l) => finish(l, celMat, g))
    parent?.add(g)
    return Object.assign(g, { fruits, pied, debout, couche })
  }
  return Object.assign(finish(b, celMat, parent), { fruits })
}
// A door sill of the drowned hamlet, worn in the middle by three generations.
export function seuil(parent, celMat, { seed = 1, long = 1.5 } = {}) {
  const b = new Batch(), n = 18, use = (u) => 0.028 * Math.exp(-((u * 2.6) ** 2))
  latte(b, array(n + 1, (i) => { const u = (2 * i) / n - 1, x = (u * long) / 2, top = 0.17 - use(u) + 0.004 * wave(i + seed), e = 0.012 * wave(i * 3 + seed); return [V(x, 0, -0.21 - e), V(x, 0, 0.21), V(x, top - 0.025, 0.21 + e), V(x, top, 0.18), V(x, top, -0.17), V(x, top - 0.03, -0.21 - e)] }), (i, j) => tint(i === 3 ? 0xa39c8e : 0x857f74, 0.95 + 0.05 * wave(j * 1.7 + i * 5 + seed) + 0.05 * sin(j * 0.7 + seed)), STONE)
  // Moss in one corner, and the hole of the post.
  for (let i = 0; i < 9; i++) b.ball(-long / 2 + 0.05 + 0.24 * wave(i * 3 + seed), 0.166, -0.15 + 0.3 * wave(i * 7), 0.03 + 0.02 * wave(i), 0.009, 0.026, tint(0x66763c, 0.85 + 0.3 * wave(i)), CLOTH, 8)
  b.lathe(long / 2 - 0.12, 0.166, 0.02, [[-0.05, 0.03], [0.002, 0.034], [0.003, 0.046], [-0.004, 0.05]], 0x5c564c, STONE, 14)
  return finish(b, celMat, parent)
}
// The ruler of the hydrographer: a mast 4 m high, a mark every hand, planted by
// somebody who had warned everyone in writing.
export function mire(parent, celMat, { haut = 4.2 } = {}) {
  const b = new Batch()
  b.box(0, haut / 2, 0, 0.17, haut, 0.05, 0xe9e2cc, 0.006, WOOD)
  for (let k = 0; k < haut * 10 - 1; k++) {
    const y = 0.1 * k + 0.05, big = k % 5 === 0
    if (k % 2) for (const s of [-1, 1]) b.box(Math.floor(k / 5) % 2 ? 0.04 : -0.04, y, s * 0.0262, 0.08, 0.05, 0.002, 0x9c2c22, 0, CLOTH)
    if (big) for (const s of [-1, 1]) b.box(0, y, s * 0.0266, 0.16, 0.008, 0.002, 0x1f1c22, 0, CLOTH)
  }
  for (const y of [0.35, haut - 0.12]) b.box(0, y, 0, 0.19, 0.05, 0.066, 0x4b5159, 0.004, METAL)
  // Three stays with their pegs, and the sheet of warnings in a glass tube.
  for (let i = 0; i < 3; i++) { const a = (i * TAU) / 3 + 0.5; b.pipe([V(0.05 * sin(a), haut * 0.62, 0.05 * cos(a)), V(1.3 * sin(a), 0.05, 1.3 * cos(a))], 0.007, 0xd2bd8c, CLOTH, 5); b.lathe(1.32 * sin(a), 0, 1.32 * cos(a), [[-0.15, 0.006], [0.06, 0.022], [0.1, 0.026], [0.11, 0.02]], 0x6d4527, WOOD, 8) }
  b.lathe(0.14, 1.25, 0, [[-0.16, 0.028], [-0.15, 0.032], [0.15, 0.032], [0.16, 0.028]], (i, j) => (j === 0 || j === 3 ? 0x8a6238 : 0xd9e2dc), METAL, 12)
  return finish(b, celMat, parent)
}
