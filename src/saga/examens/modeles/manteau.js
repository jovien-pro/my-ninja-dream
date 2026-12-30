import { Batch, V, CLOTH, METAL, GOLD, LIGHT, WOOD, PI, sin, cos, array, tint, group, mix, clamp } from '../../../geo.js'
import { main } from './main.js'

// The tall gentleman: one coat of the council, and three people inside. Built
// straight up, then every point follows a spine that leans, bows, sways and
// falls in a heap. Feet at the origin, facing -z, 2.46 m to the collar.
const { hypot, abs, min, max, exp, floor } = Math
const lisse = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const COL = 2.4, OURLET = 0.13
// [height, half width, half depth]
const coupe = [[0.13, 0.43, 0.4], [0.34, 0.405, 0.375], [0.7, 0.375, 0.335], [1.02, 0.345, 0.3], [1.24, 0.322, 0.272], [1.42, 0.335, 0.28], [1.72, 0.365, 0.292], [1.98, 0.392, 0.282], [2.12, 0.4, 0.258], [2.22, 0.372, 0.226], [2.3, 0.285, 0.186], [2.37, 0.17, 0.142], [2.42, 0.128, 0.122]]
function taille(h) {
  let i = 0
  while (i < coupe.length - 2 && h > coupe[i + 1][0]) i++
  const [a, b] = [coupe[i], coupe[i + 1]], t = clamp((h - a[0]) / (b[0] - a[0]))
  return [mix(a[1], b[1], t), mix(a[2], b[2], t)]
}
// A point of the cloth: height, angle (0 in front, PI/2 on the right), lift.
function drap(h, a, lift = 0) {
  const [w, d] = taille(h), bas = 1 - lisse(0.1, 1.2, h), pli = 1 + bas * 0.045 * cos(a * 8 + 0.6) + 0.012 * sin(a * 5 + h * 9) * (1 - lisse(2, 2.3, h))
  const plat = 1 - 0.1 * max(0, cos(a)) * lisse(1.4, 2, h)
  return V(sin(a) * (w * pli + lift), h, -cos(a) * (d * pli * plat + lift))
}
export const palettes = {
  gris: { drap: 0x68768f, ombre: 0x55617a, doublure: 0x7a2f38, bord: 0x44506a, bouton: 0xd9a441, piece: 0x8c7a5a, chausse: 0x33313c, bas: 0x3c4660 },
  prune: { drap: 0x74506e, ombre: 0x5f3f5b, doublure: 0xb9873f, bord: 0x4a2f49, bouton: 0xc9ced8, piece: 0x4f6a72, chausse: 0x6a4630, bas: 0x4b4238 },
  clair: { drap: 0xa7abb6, ombre: 0x8f94a1, doublure: 0x2d2b36, bord: 0x767c8b, bouton: 0x5c5f6b, piece: null, chausse: 0x26242c, bas: 0x4a4c58 },
}

function coudre(b, p, vrai) {
  const n = 57, rangs = [0.13, 0.15, 0.2, 0.3, 0.42, 0.56, 0.72, 0.88, 1.02, 1.12, 1.2, 1.27, 1.34, 1.42, 1.52, 1.64, 1.76, 1.88, 1.98, 2.06, 2.13, 2.19, 2.24, 2.29, 2.34, 2.38, 2.42], tour = array(n, (j) => (j / (n - 1)) * PI * 2)
  // The outer cloth, darker in the hollows and toward the ground.
  b.skin(rangs.map((h) => tour.map((a) => drap(h, a))), (i, j) => tint(p.drap, 0.93 + 0.07 * cos(tour[j] * 8 + 0.6) * (1 - lisse(0.1, 1.2, rangs[min(i, rangs.length - 1)])) + 0.05 * lisse(0, 0.6, rangs[min(i, rangs.length - 1)])), CLOTH)
  // Hem, then the lining, seen when the coat swings.
  b.skin([0.128, 0.155, 0.4, 0.9].map((h, i) => tour.map((a) => drap(h, a, -0.014 - 0.004 * i)).reverse()), (i) => tint(p.doublure, i ? 0.78 : 0.95), CLOTH)
  b.skin([0, 1].map((i) => tour.map((a) => drap(0.13 + i * 0.045, a, 0.006))), p.bord, CLOTH)
  // One front over the other: the edge runs from the collar to the ground.
  const pan = (a, c, haut = 1.86) => b.skin([-0.016, 0, 0.016].map((e, i) => array(26, (k) => { const h = mix(0.135, haut, k / 25); return drap(h, a + e / taille(h)[0], i === 1 ? 0.016 : 0.004) })), c, CLOTH, true, false)
  pan(-0.42, p.bord)
  if (!vrai) for (let k = 0; k < 24; k++) { const h = 0.2 + k * 0.068, q = drap(h, -0.36, 0.006), r = drap(h + 0.03, -0.36, 0.006); b.pipe([q, r], 0.0028, tint(p.bord, 1.35), CLOTH, 4) }
  // Lapels, laid flat, notched near the collar.
  for (const s of [-1, 1]) {
    const dedans = [[1.62, 0.1], [1.78, 0.2], [1.94, 0.3], [2.08, 0.42], [2.2, 0.62], [2.3, 0.95]], dehors = [[1.66, 0.14], [1.84, 0.5], [2.0, 0.78], [2.1, 0.86], [2.17, 0.92], [2.3, 1.2]]
    const ligne = (k) => dedans.map(([h, a], i) => { const [h1, a1] = dehors[i]; return drap(mix(h, h1, k), s * mix(a, a1, k), 0.012 + 0.012 * sin(k * PI)) })
    const rang = [0, 0.33, 0.66, 1].map(ligne)
    b.skin(s > 0 ? rang.reverse() : rang, tint(p.ombre, s > 0 ? 1.03 : 1), CLOTH, true, false)
    b.pipe(dehors.map(([h, a]) => drap(h, s * a, 0.016)), 0.0065, p.bord, CLOTH, 6)
  }
  // The collar stands up and hides where the neck begins.
  const col = [[2.34, 0.17, 0.155], [2.4, 0.158, 0.152], [2.47, 0.168, 0.162], [2.53, 0.186, 0.18], [2.525, 0.176, 0.17], [2.44, 0.14, 0.138]]
  const ouvre = 0.55
  b.skin(col.map(([h, w, d]) => array(33, (j) => { const a = ouvre + (j / 32) * (PI * 2 - 2 * ouvre), creux = 0.05 * max(0, cos(a)); return V(sin(a) * w, h - creux, -cos(a) * d) })), (i) => (i > 3 ? tint(p.doublure, 0.9) : i === 2 || i === 3 ? p.bord : p.ombre), CLOTH, true, false)
  // Belt and its buckle; the half belt behind, two buttons.
  b.skin([1.205, 1.215, 1.275, 1.285].map((h, i) => tour.map((a) => drap(h, a, i % 3 ? 0.016 : 0.004))), tint(p.ombre, 0.86), CLOTH)
  const boucle = drap(1.245, 0, 0.022)
  for (const [x, y, w, h] of [[0, 0.036, 0.1, 0.012], [0, -0.036, 0.1, 0.012], [-0.046, 0, 0.012, 0.08], [0.046, 0, 0.012, 0.08], [0.004, 0, 0.012, 0.06]]) b.box(boucle.x + x, boucle.y + y, boucle.z - 0.006, w, h, 0.014, p.bouton, 0.004, GOLD)
  // Two rows of buttons, four holes each: the last one hangs by a thread.
  const bouton = (h, a, r = 0.021, pend = 0) => {
    const q = drap(h - pend, a, 0.014)
    const c = cos(a), s = sin(a), au = (u, w, n) => V(q.x + u * c + n * s, q.y - w, q.z + u * s - n * c)
    b.skin([[-0.012, r * 0.9], [0.002, r], [0.007, r * 0.96], [0.0095, r * 0.74], [0.006, r * 0.62], [0.0055, 0.0006]].map(([n, l]) => array(15, (j) => au(l * cos((j / 14) * PI * 2), l * sin((j / 14) * PI * 2), n))), (i) => tint(p.bouton, i > 3 ? 0.78 : 1), GOLD)
    b.pipe([au(-r * 0.3, -r * 0.3, 0.007), au(0, 0, 0.0085), au(r * 0.3, r * 0.3, 0.007)], 0.0026, p.bord, CLOTH, 4)
    if (pend) b.pipe([au(0, -pend, -0.01), au(0.006, -pend * 0.5, 0.004), au(0, 0, 0.004)], 0.002, p.bord, CLOTH, 4)
  }
  for (const h of [0.86, 1.04, 1.4, 1.56]) for (const a of [-0.24, 0.24]) bouton(h, a * 1.05, 0.021, !vrai && h === 0.86 && a > 0 ? 0.035 : 0)
  for (const [h, a] of [[1.72, 0.36], [1.72, -0.36]]) bouton(h, a)
  for (const s of [-1, 1]) {
    bouton(1.245, PI + s * 0.42, 0.024)
    // Pockets, with a flap; the left one bulges: the inkwell is there.
    const a0 = s * 1.02, large = 0.27
    const poche = (h, k, l) => array(9, (j) => drap(h, a0 + (j / 8 - 0.5) * 2 * large, l + k * sin((j / 8) * PI)))
    const rabat = [poche(1.03, 0, 0.004), poche(1.025, 0.006, 0.018), poche(0.96, 0.016, 0.02), poche(0.925, 0.012, 0.016), poche(0.922, 0, 0.004)]
    b.skin(rabat.map((r) => r.reverse()).reverse(), p.ombre, CLOTH, true, false)
    b.pipe(poche(0.924, 0.012, 0.015), 0.006, p.bord, CLOTH, 6)
    bouton(0.952, a0, 0.014)
    if (s < 0 && !vrai) { const q = drap(0.8, a0, 0.0); b.ball(q.x, q.y, q.z, 0.05, 0.075, 0.075, tint(p.drap, 0.97), CLOTH, 14) }
    // Shoulder seam.
    b.pipe(array(9, (i) => drap(mix(1.9, 2.24, i / 8), s * (PI / 2 + 0.2 - 0.05 * i), 0.006)), 0.005, p.bord, CLOTH, 5)
  }
  // A slit behind, up to the seat.
  b.pipe(array(10, (i) => drap(0.14 + i * 0.075, PI, 0.004)), 0.007, p.bord, CLOTH, 5)
  // Mended by several hands, over several winters.
  if (p.piece) for (const [h, a, w, l, c, t] of [[0.5, 2.1, 0.1, 0.12, p.piece, 0.1], [0.36, -0.95, 0.085, 0.09, tint(p.doublure, 1.15), -0.14], [1.75, 2.35, 0.075, 0.085, tint(p.piece, 0.86), 0.08], [0.62, -2.5, 0.07, 0.1, tint(p.drap, 1.18), 0.05]]) {
    const at = (u, v, lift) => { const x = u * cos(t) - v * sin(t), y = u * sin(t) + v * cos(t); return drap(h + y, a + x / taille(h)[0], lift) }
    b.skin(array(6, (i) => array(6, (j) => at(mix(-w, w, j / 5), mix(-l, l, i / 5), i % 5 && j % 5 ? 0.009 : 0.002))), c, CLOTH, true, false)
    for (let i = 0; i < 14; i++) { const u = (i % 7) / 6 * 2 - 1, haut = i < 7 ? 1 : -1; b.pipe([at(u * w, haut * l * 0.86, 0.012), at(u * w + 0.004, haut * l * 1.12, 0.008)], 0.0024, 0xf0e3c4, CLOTH, 4); b.pipe([at(haut * w * 0.86, u * l, 0.012), at(haut * w * 1.14, u * l + 0.004, 0.008)], 0.0024, 0xf0e3c4, CLOTH, 4) }
  }
  // Where the cloth gapes between two buttons: the dark, and somebody looking out.
  if (!vrai) b.skin(array(7, (i) => array(9, (j) => { const u = (j / 8) * 2 - 1, v = (i / 6) * 2 - 1, o = 1 - v * v; return drap(1.48 + v * 0.028, u * 0.115 * Math.sqrt(max(0.02, o)) / 0.33, 0.0065) })), 0x15121c, WOOD, true, false)
}
// A sleeve, straight down from the shoulder: length 1, the cuff turned back.
const manchon = 27
function manche(b, p, vrai) {
  const tours = array(manchon, (j) => (j / (manchon - 1)) * PI * 2), rayon = (t) => mix(0.128, 0.088, lisse(0, 0.75, t)) * Math.sqrt(max(0.0004, 1 - (1 - min(1, (t + 0.0) / 0.1)) ** 2)) + 0.018 * lisse(0.72, 0.96, t) + 0.004 * sin(t * 40) * lisse(0.3, 0.6, t)
  const tube = (ts, l, c, sens = 1) => b.skin(ts.map((t) => { const r = tours.map((a) => V(sin(a) * (rayon(t) + l), -t, -cos(a) * (rayon(t) + l) * 0.94)); return sens > 0 ? r.reverse() : r }), c, CLOTH)
  tube([0, 0.004, 0.015, 0.035, 0.065, 0.1, ...array(21, (i) => 0.14 + (i / 20) * 0.85)], 0, (i) => tint(p.drap, 0.95 + 0.05 * sin(i * 1.7)))
  tube([0.99, 0.97, 0.8], -0.012, p.doublure, -1)
  if (vrai) { tube([0.9, 0.905, 1.03, 1.035], 0.002, 0xf7f4ec); tube([1.035, 0.95], -0.006, 0xe4e0d6, -1) }
  tube([0.83, 0.832, 0.985, 0.992], 0.015, p.ombre)
  tube([0.828, 0.84], 0.019, p.bord)
  for (const a of [-0.5, 0.1]) b.ball(sin(PI / 2 + a) * 0.121, -0.91, -cos(PI / 2 + a) * 0.115, 0.012, 0.014, 0.014, p.bouton, GOLD, 8)
}
export function chapeauDans(b, { feutre = 0x3a3340, ruban = 0xa8433b, plume = true } = {}) {
  const bord = (r, y, a) => V(sin(a) * r, y + 0.022 * cos(a * 2 + 0.4) * (r / 0.34) ** 2 - 0.03 * max(0, cos(a)) * (r / 0.34) ** 2, -cos(a) * r * 1.04), n = 41, tour = array(n, (j) => (j / (n - 1)) * PI * 2)
  const profil = [[0.166, -0.012], [0.26, -0.016], [0.335, -0.006], [0.347, 0.004], [0.337, 0.012], [0.26, 0.002], [0.196, 0.008], [0.188, 0.03], [0.186, 0.09], [0.176, 0.155], [0.15, 0.186], [0.1, 0.18], [0.05, 0.168], [0.004, 0.164]]
  b.skin(profil.map(([r, y]) => tour.map((a) => bord(r, y, a))), (i) => tint(feutre, i < 3 ? 0.72 : i < 5 ? 1.18 : 1), CLOTH)
  b.skin([0.018, 0.02, 0.058, 0.06].map((y, i) => tour.map((a) => bord(i % 3 ? 0.194 : 0.186, y, a))), ruban, CLOTH)
  if (plume) for (let i = 0; i < 3; i++) b.pipe(array(6, (k) => V(0.19 + 0.012 * k * k * 0.3, 0.035 + k * 0.03, 0.02 + 0.016 * k + 0.02 * i)), array(6, (k) => 0.011 * sin(0.5 + (k / 5) * 2.5)), [0xe9dcc0, 0xc98a4a, 0x6f93a8][i], CLOTH, 6)
}

const attitudes = {
  // [right wrist, left wrist] as [side, height, forward], and the hands.
  repos: [[0.47, 1.36, 0.12], [0.47, 1.36, 0.12], 'tate', 'tate'],
  marche: [[0.45, 1.42, 0.2], [0.45, 1.42, 0.2], 'tate', 'tate'],
  salut: [[0.06, 1.72, 0.36], [0.5, 1.42, -0.2], 'paume', 'tate'],
  prie: [[0.36, 1.62, 0.66], [0.12, 1.5, 0.36], 'paume', 'tate'],
  chapeau: [[0.24, 2.66, 0.26], [0.46, 1.4, 0.16], 'prise', 'tate'],
  porte: [[0.16, 1.5, 0.42], [0.16, 1.5, 0.42], 'paume', 'paume'],
  ecart: [[0.86, 1.95, 0.1], [0.86, 1.95, 0.1], 'griffe', 'griffe'],
  mur: [[0.5, 1.4, 0.16], [0.62, 1.86, 0.46], 'tate', 'paume'],
  chut: [[0.02, 2.42, 0.36], [0.46, 1.4, 0.16], 'pointe', 'tate'],
}

export function manteau(parent, mat, { teinte = 'gris', vrai = false, peau = 0xe0ac86, bande = 0xe9dcc0, manches = 0x2f8f96, feutre, echelle = 1, pied = 1, chapeau = true, pose: assis = 0.105 } = {}) {
  const p = palettes[teinte], root = group(parent)
  root.scale.setScalar(echelle)
  const souple = (fn) => {
    const b = new Batch()
    fn(b)
    const mesh = b.mesh(root, mat), g = mesh.geometry
    mesh.frustumCulled = false
    return { mesh, g, p0: g.attributes.position.array.slice(), n0: g.attributes.normal.array.slice(), p: g.attributes.position, n: g.attributes.normal }
  }
  const corps = souple((b) => coudre(b, p, vrai)), bras = [1, -1].map((k) => ({ k, tissu: souple((b) => manche(b, p, vrai)), but: null, w: V(k * 0.45, 1.4, -0.1), vw: V(), main: main(root, mat, { gauche: k > 0, peau, bande: vrai ? null : bande, manche: vrai ? 0xf7f4ec : manches, bord: vrai ? 0xf7f4ec : 0xd9a441, taille: vrai ? 1.15 : 1, bras: 0.09 }) }))
  // The two eyes of the one who walks.
  const regard = group(root)
  if (!vrai) { const b = new Batch(); for (const s of [-1, 1]) { b.ball(s * 0.032, 0, 0, 0.0125, 0.0105, 0.006, 0xfff6de, LIGHT, 10); b.ball(s * 0.032 + 0.002, 0, -0.005, 0.0052, 0.0062, 0.003, 0x1b1420, WOOD, 8) } b.mesh(regard, mat) }
  const jambes = [1, -1].map((k) => {
    const node = group(root), b = new Batch()
    // A boot, its sole, and a gaiter that goes up into the dark.
    b.skin([[0, 0.052, 0.13, -0.045], [0.018, 0.056, 0.136, -0.045], [0.05, 0.05, 0.125, -0.04], [0.085, 0.045, 0.088, -0.006], [0.13, 0.043, 0.056, 0.02], [0.2, 0.046, 0.052, 0.024], [0.3, 0.054, 0.058, 0.02], [0.52, 0.07, 0.075, 0]].map(([y, w, d, z]) => array(17, (j) => { const a = (j / 16) * PI * 2; return V(sin(a) * w * pied, y, z * pied - cos(a) * d * pied) })), (i) => (i < 1 ? tint(p.chausse, 0.6) : i < 4 ? p.chausse : p.bas), CLOTH)
    b.ball(0, 0.028, -0.115 * pied, 0.047 * pied, 0.032, 0.062 * pied, p.chausse, CLOTH, 12)
    b.box(0, 0.006, -0.04 * pied, 0.1 * pied, 0.014, 0.26 * pied, tint(p.chausse, 0.55), 0.006, WOOD)
    for (let i = 0; i < 3; i++) b.ring(0, 0.16 + i * 0.045, 0.024, 0.05 + 0.002 * i, 0.054 + 0.002 * i, 0.0045, tint(p.bas, 0.75), CLOTH, 14, 5)
    b.mesh(node, mat)
    return { k, node, y: 0, l: 0 }
  })
  let tete = null
  if (chapeau) { tete = group(root); const b = new Batch(); chapeauDans(b, { feutre: feutre ?? (vrai ? 0x565a68 : undefined), ruban: vrai ? 0x3a3d49 : undefined, plume: !vrai }); b.mesh(tete, mat) }
  let ombre = null
  if (vrai) { ombre = group(root); const b = new Batch(); b.ball(0, 0, 0, 0.115, 0.15, 0.125, 0x17151d, WOOD, 16); b.pipe([V(0, -0.24, 0.01), V(0, -0.05, 0)], 0.075, 0x17151d, WOOD, 12); b.mesh(ombre, mat) }

  // The spine, sampled from the feet to the collar and a little above.
  const N = 40, haut = 3, ep = array(N + 1, () => ({ y: 0, z: 0, x: 0, c: 1, s: 0 })), etat = { x: 0, y: 0, z: 0, yaw: 0, penche: 0, salut: 0, roulis: 0, tas: 0, pas: 0, vitesse: 0, bras: 'repos', sol: null, bosses: 1 }
  let hem = 0, vhem = 0, lean = 0, t = 0, cil = 1, prochain = 2, vx = 0
  function epine() {
    const e = etat, pas = haut / N
    let y = 0, z = 0, x = 0
    for (let i = 0; i <= N; i++) {
      const h = i * pas, b = lean * (0.55 + 0.32 * h) + e.salut * 1.22 * lisse(1.12, 1.95, h) - e.salut * 0.16 * (1 - lisse(0.5, 1.3, h))
      const q = ep[i]
      q.y = y; q.z = z; q.x = x; q.c = cos(b); q.s = sin(b)
      y += cos(b) * pas
      z -= sin(b) * pas
      x += e.roulis * pas * (0.4 + 0.5 * h)
    }
  }
  const out = V(), dir = V()
  // A point given by side, height and distance to the front, in the local space.
  function pose(x, h, f, v = out) {
    const u = clamp(h / haut, 0, 0.9999) * N, i = floor(u), k = u - i, a = ep[i], b = ep[i + 1], c = mix(a.c, b.c, k), s = mix(a.s, b.s, k)
    return v.set(mix(a.x, b.x, k) + x, mix(a.y, b.y, k) - s * f, mix(a.z, b.z, k) - c * f)
  }
  function tissu() {
    const { p0, n0, p: P, n: M } = corps, A = P.array, B = M.array, e = etat, tas = e.tas, W = e.vitesse
    for (let i = 0; i < p0.length; i += 3) {
      let x = p0[i], h = p0[i + 1], f = -p0[i + 2]
      const bas = 1 - lisse(0.1, 1.25, h), a = Math.atan2(x, f)
      // The hem comes after, and knees push the cloth from inside.
      const flot = bas * bas
      f += flot * (hem * 0.55 + 0.012 * sin(t * 2.1 + a * 2))
      x += flot * 0.02 * sin(e.pas * 9 + a * 3) * min(1, abs(W))
      if (!vrai) {
        for (const j of jambes) { const g = exp(-(((h - 0.52) / 0.24) ** 2)) * max(0, 1 - abs(x - j.k * 0.13) / 0.2) * clamp(j.l * 2.6, -1, 1); if (f * g > 0) f += 0.075 * g * bas }
        // Somebody's knees at the chest, an elbow at the back.
        const bosse = 0.035 * e.bosses
        f += bosse * exp(-(((h - 1.78 - 0.012 * sin(t * 1.3)) / 0.12) ** 2)) * exp(-(((abs(x) - 0.17) / 0.1) ** 2)) * (f > 0 ? 1 : 0)
        f -= bosse * 1.1 * exp(-(((h - 1.62 - 0.02 * sin(t * 0.9)) / 0.1) ** 2)) * exp(-(((x + 0.12) / 0.1) ** 2)) * (f < 0 ? 1 : 0)
      }
      if (tas > 0) {
        const r = 1 + tas * (0.75 * (1 - lisse(0, 2.4, h)) + 0.5) * (1 + 0.16 * sin(a * 3 + 1.3 + sin(t * 3.1)) + 0.09 * sin(a * 5 - t * 4))
        x *= r
        f *= r
        h = mix(h, 0.05 + 0.34 * lisse(0, 2.4, h) * (1.25 + 0.5 * sin(a * 2 + t * 5.3) * sin(h * 6 + t * 3)) + 0.12 * lisse(1.2, 2.4, h), tas)
      }
      pose(x, h, f)
      A[i] = out.x; A[i + 1] = out.y; A[i + 2] = out.z
      const u = clamp(p0[i + 1] / haut, 0, 0.9999) * N, q = ep[floor(u)], ny = n0[i + 1], nf = -n0[i + 2]
      B[i] = n0[i]
      B[i + 1] = q.c * ny - q.s * nf
      B[i + 2] = -q.s * ny - q.c * nf
      if (tas > 0.4) { B[i + 1] += tas * 0.9; const l = hypot(B[i], B[i + 1], B[i + 2]); B[i] /= l; B[i + 1] /= l; B[i + 2] /= l }
    }
    P.needsUpdate = M.needsUpdate = true
  }
  const S = V(), C1 = V(), C2 = V(), T = V(), X = V(), Z = V(), axe = V()
  function membre(q, dt) {
    const table = attitudes[abs(etat.penche) > 0.2 && !etat.salut ? 'ecart' : etat.bras] || attitudes.repos, [x, h, f] = table[q.k > 0 ? 0 : 1]
    pose(q.k * x, h, f + 0.02 * sin(t * 1.6 + q.k))
    if (etat.bras === 'marche' || etat.bras === 'repos') out.z -= q.k * 0.09 * sin(etat.pas * 8.2) * min(1, abs(etat.vitesse))
    if (etat.tas > 0.02) out.lerp(axe.set(q.k * (0.5 + 0.15 * sin(t * 2.3)), 0.12 + 0.1 * abs(sin(t * 5 + q.k * 2)), -0.42 + 0.2 * sin(t * 1.7 + q.k)), etat.tas)
    // The arms belong to somebody else: they arrive a little late.
    const w = q.w, v = q.vw, K = vrai ? 90 : 62, D = vrai ? 17 : 11
    for (const n of ['x', 'y', 'z']) { v[n] += ((out[n] - w[n]) * K - v[n] * D) * dt; w[n] += v[n] * dt }
    pose(q.k * 0.3, mix(2.17, 0.42, etat.tas), 0, S)
    const long = 0.92, d = S.distanceTo(w), mou = max(0, long - d)
    C1.copy(S).lerp(w, 0.33); C2.copy(S).lerp(w, 0.7)
    C1.x += q.k * (0.07 + mou * 0.42); C1.y -= mou * 0.62; C1.z += mou * 0.5
    C2.x += q.k * mou * 0.24; C2.y -= mou * 0.5; C2.z += mou * 0.16
    const { p0, n0, p: P, n: M } = q.tissu, A = P.array, B = M.array
    let dernier = -9
    for (let i = 0; i < p0.length; i += 3) {
      const u = clamp(-p0[i + 1], 0, 1.04)
      if (abs(u - dernier) > 1e-4) {
        dernier = u
        const a = 1 - u
        out.set(0, 0, 0).addScaledVector(S, a * a * a).addScaledVector(C1, 3 * a * a * u).addScaledVector(C2, 3 * a * u * u).addScaledVector(w, u * u * u)
        T.set(0, 0, 0).addScaledVector(S, -3 * a * a).addScaledVector(C1, 3 * a * a - 6 * a * u).addScaledVector(C2, 6 * a * u - 3 * u * u).addScaledVector(w, 3 * u * u).normalize()
        X.set(1, 0, 0).addScaledVector(T, -T.x).normalize()
        Z.crossVectors(X, T)
      }
      const x0 = p0[i], z0 = p0[i + 2]
      A[i] = out.x + X.x * x0 + Z.x * z0
      A[i + 1] = out.y + X.y * x0 + Z.y * z0
      A[i + 2] = out.z + X.z * x0 + Z.z * z0
      const nx = n0[i], ny = -n0[i + 1], nz = n0[i + 2]
      B[i] = X.x * nx + Z.x * nz + T.x * ny
      B[i + 1] = X.y * nx + Z.y * nz + T.y * ny
      B[i + 2] = X.z * nx + Z.z * nz + T.z * ny
    }
    P.needsUpdate = M.needsUpdate = true
    // The hand goes on along the sleeve.
    const m = q.main
    dir.copy(w).sub(C2).normalize()
    m.root.position.copy(w).addScaledVector(dir, -0.02)
    m.root.up.set(q.k * 0.5, etat.bras === 'salut' && q.k > 0 ? 0.2 : 0.6, etat.bras === 'salut' && q.k > 0 ? -1 : 0.4).normalize()
    m.root.lookAt(root.localToWorld(axe.copy(m.root.position).sub(dir)))
    m.pose(q.k > 0 ? table[2] : table[3])
    m.update(dt, t + q.k)
  }
  // Feet that stay where they were put down.
  const L = 0.36
  function marche(dt) {
    const e = etat, bouge = min(1, abs(e.vitesse) * 3)
    for (const j of jambes) {
      const f = (((e.pas / (2 * L) + (j.k > 0 ? 0 : 0.5)) % 1) + 1) % 1, appui = f < 0.5
      j.l = appui ? L * (0.5 - 2 * f) : L * (2 * f - 1.5)
      const leve = appui ? 0 : 0.085 * sin((f - 0.5) * 2 * PI) * bouge, sol = e.sol ? e.sol(j.l) - e.y : 0
      j.y += (sol - j.y) * (1 - exp(-dt * (appui ? 26 : 15)))
      j.node.position.set(j.k * 0.13 * (1 + e.tas), j.y / echelle + leve, -j.l)
      j.node.rotation.set(leve ? (f < 0.75 ? -3.4 : 2.4) * leve : 0, -j.k * 0.12, 0)
      j.node.visible = e.tas < 0.75
    }
  }
  const self = {
    root, etat, jambes, bras,
    // Everything the walk and the balance decide, then one picture.
    update(dt, time) {
      t = time
      const e = etat
      root.position.set(e.x, e.y, e.z)
      root.rotation.set(0, e.yaw, 0)
      lean += (e.penche - lean) * (1 - exp(-dt * 30))
      const acc = (e.vitesse - vx) / max(dt, 1e-3)
      vx = e.vitesse
      vhem += (-hem * 46 - vhem * 6.5 - clamp(acc, -14, 14) * 0.5 - e.vitesse * 3.4) * dt
      hem = clamp(hem + vhem * dt, -0.34, 0.34)
      epine()
      marche(dt)
      tissu()
      root.updateMatrixWorld()
      for (const q of bras) membre(q, dt)
      if (time > prochain) { cil = 0; prochain = time + 1.6 + 2.8 * (0.5 + 0.5 * sin(time * 12.7)) }
      cil = min(1, cil + dt * 7)
      pose(0, 1.48, taille(1.48)[1] + 0.012)
      regard.position.copy(out)
      regard.rotation.x = -(lean * 1.02)
      regard.scale.set(1, max(0.08, cil), 1)
      regard.visible = e.tas < 0.3 && !vrai
      if (tete) {
        const c = self.tete(axe)
        tete.position.set(axe.x, axe.y, axe.z)
        tete.rotation.set(-c.tangage, 0, e.roulis * 0.6)
        tete.position.y += cos(c.tangage) * assis + e.tas * 0.05
        tete.position.z -= sin(c.tangage) * assis
        if (ombre) { ombre.position.set(axe.x, axe.y + 0.04, axe.z); ombre.rotation.copy(tete.rotation) }
      }
    },
    // Where the jaw of the one on top belongs: in the space of the coat, and in the world.
    tete(v = V()) {
      const h = COL + 0.2, q = ep[floor((COL / haut) * N)]
      pose(0, COL, 0.012, v)
      const tangage = Math.atan2(q.s, q.c) * 0.82, l = h - COL
      v.y += cos(tangage) * l
      v.z -= sin(tangage) * l
      if (etat.tas) v.lerp(S.set(0.1, 0.62 + 0.03 * sin(t * 4), -0.12), etat.tas)
      return { tangage: tangage * (1 - etat.tas) + etat.tas * 0.12, p: v }
    },
    monde(v = V()) { const { tangage } = self.tete(v); root.localToWorld(v); return { x: v.x, y: v.y, z: v.z, yaw: etat.yaw, tangage, roulis: etat.roulis * 0.6 } },
    // How high the hat stands above the feet, for doors and lines of washing.
    hauteur() { const { tangage } = self.tete(axe); return (axe.y + cos(tangage) * 0.3) * echelle },
    get chapeau() { return tete },
    dispose() {
      for (const q of bras) q.main.dispose()
      root.removeFromParent()
      root.traverse((o) => o.isMesh && o.geometry.dispose())
    },
  }
  return self
}
