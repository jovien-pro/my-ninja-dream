import { Group } from 'three'
import { Batch, CLOTH, LIGHT, METAL, SOIL, STONE, TAU, V, WOOD, array, clamp, cos, mix, sin, tint } from '../../../geo.js'
import { curve } from '../../../loft.js'
import { latte, porte } from '../armee/flotte.js'
import { ecrit, pinceau } from '../armee/ecrit.js'

// What moves by itself has its own file: the string, the socks, the beam. Oren's
// coat, inside out, is sewn on him (`gens.js`).
export { chaussettes, ficelle } from './fil.js'
export { faisceau } from './faisceau.js'

// The parcels of Kaede and what was in them. One of these things is held in the
// hands of somebody, the camera goes very close to several, and most of them end
// up in the water: they are modelled all around.
//   make(parent, celMat, options) returns a Group, lying on y = 0 unless told
const { max, min, abs, PI, exp, hypot, sign } = Math
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const pale = (x) => { const t = clamp(x); return t * t * (3 - 2 * t) }
const KRAFT = 0xbd9a63, KRAFT_CLAIR = 0xd6b983, CARTE = 0xefe2bd, ROUGE = 0xb8322a, BLANC = 0xf1e8d2, ENCRE = '#38241c', TAMPON = '#a2271f'
const lache = (g) => g.traverse((o) => o.userData.jette?.())
function finish(b, celMat, parent) {
  const g = new Group()
  b.mesh(g, celMat)
  parent?.add(g)
  g.jette = () => { g.removeFromParent(), lache(g), g.traverse((o) => o.geometry?.dispose()) }
  return g
}
// Places a model of this file in the scene, or a stand-in where nothing is drawn.
export function pose(t, make, at = {}, options) {
  if (!t.vu) {
    const g = Object.assign(new Group(), { jette() {}, retire() {}, reste() {}, gratte() {} })
    g.position.set(at.x ?? 0, at.y ?? 0, at.z ?? 0)
    return g
  }
  const g = make(t.ctx.root, t.ctx.game.celMat, options)
  g.position.set(at.x ?? 0, at.y ?? t.sol(at.x ?? 0, at.z ?? 0), at.z ?? 0)
  g.rotation.set(at.tx ?? 0, at.yaw ?? 0, at.tz ?? 0, 'YXZ')
  const p = { clear: () => (g.jette ? g.jette() : (g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()))) }
  t.props.add(p)
  g.retire = () => (t.props.delete(p), p.clear())
  return g
}

// ---- Red and white string
const longueur = (points) => points.reduce((d, p, i) => (i ? d + p.distanceTo(points[i - 1]) : 0), 0)
// Seen from the height of a man: one cord, and stripes that turn around it.
export function corde(b, points, { r = 0.0042, pas = 0.034, n = 4 } = {}) {
  const line = curve(points.map((p) => [p.x, p.y, p.z]), max(points.length, Math.round(longueur(points) / pas)))
  b.pipe(line, r, (i, j) => ((i + j) % 4 < 2 ? ROUGE : BLANC), CLOTH, n)
}
// Seen from the hand: two strands, one of each colour, laid around each other.
export function torsade(b, points, { r = 0.0042, tours = 34, n = 4, pas = 0.012 } = {}) {
  const line = curve(points.map((p) => [p.x, p.y, p.z]), max(points.length, Math.round(longueur(points) / pas)))
  let far = 0
  const loin = line.map((p, i) => (far += i ? p.distanceTo(line[i - 1]) : 0))
  for (const s of [0, 1]) b.pipe(line.map((p, i) => {
    const q = line[min(line.length - 1, i + 1)], o = line[max(0, i - 1)], d = q.clone().sub(o).normalize(), u = abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), a = d.clone().cross(u).normalize(), c = a.clone().cross(d), k = loin[i] * tours + s * PI
    return p.clone().addScaledVector(a, r * 0.62 * cos(k)).addScaledVector(c, r * 0.62 * sin(k))
  }), r * 0.72, s ? ROUGE : BLANC, CLOTH, n)
}
// A bow, flat on a parcel: two loops, two tails, and the knot.
function noeud(b, x, y, z, k = 1, yaw = 0, fil = corde) {
  b.place(x, y, z, [0, yaw, 0], () => {
    for (const s of [-1, 1]) {
      fil(b, [V(0, 0.002, 0), V(s * 0.03 * k, 0.017 * k, 0.017 * k), V(s * 0.058 * k, 0.011 * k, 0.012 * k), V(s * 0.052 * k, 0.005 * k, -0.007 * k), V(s * 0.02 * k, 0.012 * k, -0.007 * k), V(0, 0.004, 0)], { r: 0.0036 * k, pas: fil === corde ? 0.02 : 0.011 })
      fil(b, [V(0, 0.003, 0), V(s * 0.022 * k, 0.004 * k, -0.02 * k), V(s * 0.05 * k, 0.001, -0.036 * k), V(s * (0.062 + 0.012 * s) * k, -0.004 * k, -0.05 * k)], { r: 0.0036 * k, pas: fil === corde ? 0.02 : 0.011 })
    }
    b.ball(0, 0.004, 0, 0.0085 * k, 0.007 * k, 0.0075 * k, ROUGE, CLOTH, 6)
  })
}
const ETIQUETTES = [['Fragile', 'vallée des Trois Gués'], ['HAUT', 'l’autre sens : bas'], ['Ne pas secouer', 'merci'], ['Urgent', 'depuis mardi']]
// A luggage label: thick card, two corners cut, a red eyelet and its own string.
// It hangs under 0 and reads from +Z, and from -Z as well.
export function etiquette(parent, celMat, { mot = 0, texte = null, sous = null, k = 1, fil = 0.05, fin = true } = {}) {
  const b = new Batch(), w = 0.082 * k, h = 0.054 * k, y = -fil - h, e = 0.0016 * k, ourlet = (s) => [[-w, -h], [w, -h], [w, h * 0.55], [w * 0.8, h], [-w * 0.8, h], [-w, h * 0.55]].map(([x, q], i) => V(x, y + q + 0.0012 * wave(i), s * e))
  latte(b, [ourlet(-1), ourlet(1)], (i, j) => tint(CARTE, 0.95 + 0.06 * wave(i + j)), CLOTH)
  for (const s of [-1, 1]) {
    b.ring(0, y + h * 0.72, s * e, 0.0085 * k, 0.0085 * k, 0.0028 * k, ROUGE, METAL, 14, 5)
    b.place(0, y + h * 0.72, s * (e + 0.0004), s > 0 ? [0, 0, 0] : [0, PI, 0], () => { for (let i = 0; i < 10; i++) b.tri(V(0, 0, 0), V(0.0066 * k * cos((i * TAU) / 10), 0.0066 * k * sin((i * TAU) / 10), 0), V(0.0066 * k * cos(((i + 1) * TAU) / 10), 0.0066 * k * sin(((i + 1) * TAU) / 10), 0), 0x4a3728, CLOTH) })
  }
  ;(fin ? torsade : corde)(b, [V(0, 0.002, 0), V(0.006 * k, -fil * 0.4, 0.004), V(0.004 * k, y + h * 0.95, 0.007 * k), V(0, y + h * 0.7, 0), V(-0.004 * k, y + h * 0.95, -0.006 * k), V(-0.006 * k, -fil * 0.4, -0.004), V(0, 0.002, 0)], { r: 0.0026 * k })
  const g = finish(b, celMat, parent), [grand, petit] = texte ? [texte, sous] : ETIQUETTES[mot % ETIQUETTES.length]
  for (const s of [1, -1]) ecrit(g, celMat, array(2, (j) => array(3, (i) => V(s * mix(-w * 0.94, w * 0.94, i / 2), y + mix(h * 0.5, -h * 0.94, j), s * (e + 0.0009)))), { w: 512, h: 256, kind: CLOTH, colour: CARTE, draw: (c, W, H) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, W, H)
    c.strokeStyle = TAMPON
    c.lineWidth = 7
    c.strokeRect(16, 14, W - 32, H - 28)
    pinceau(c, grand, W / 2, petit ? H * 0.42 : H * 0.5, grand.length > 9 ? 66 : 104, TAMPON, s + grand.length, 'center')
    if (petit) pinceau(c, petit, W / 2, H * 0.77, 36, ENCRE, s * 3, 'center')
  } })
  return g
}

// ---- The reel at the hip of the hero
// Turned wood; `reste(1…0)` is what is left on it, and the only gauge there is.
export function bobine(parent, celMat) {
  const g = new Group(), bois = new Batch(), fil = new Batch(), R = 0.085, L = 0.075
  const joue = (s) => [[0, 0.018], [0.001, 0.07], [0.004, R - 0.004], [0.009, R], [0.015, R - 0.003], [0.018, R * 0.8], [0.0185, 0.034], [0.021, 0.03], [0.022, 0.012]].map(([h, r]) => [s > 0 ? h : 0.022 - h, r]).sort((a, c) => a[0] - c[0])
  bois.lathe(0, L, 0, joue(1), (i, j) => tint(0xb07a44, 0.86 + 0.16 * wave(j * 2.2 + (i % 3))), WOOD, 20)
  bois.lathe(0, -L - 0.022, 0, joue(-1), (i, j) => tint(0xb07a44, 0.82 + 0.16 * wave(j * 1.7 + (i % 3))), WOOD, 20)
  bois.lathe(0, -L, 0, [[0, 0.026], [L, 0.024], [2 * L, 0.026]], 0x8e5f34, WOOD, 12)
  // The iron pin, bent into a crank, and the hook that holds the belt.
  bois.pipe([V(0, L + 0.012, 0), V(0, L + 0.045, 0), V(0.012, L + 0.056, 0), V(0.05, L + 0.056, 0)], 0.0055, 0x4b5057, METAL, 7)
  bois.lathe(0.05, L + 0.052, 0, [[0, 0.007], [0.004, 0.011], [0.03, 0.012], [0.036, 0.007]], 0x7a4e2b, WOOD, 10)
  bois.pipe(array(9, (i) => V(0.022 * sin((i * TAU) / 11), -L - 0.034 - 0.022 * cos((i * TAU) / 11) + 0.022, 0)), 0.0042, 0x4b5057, METAL, 6)
  bois.mesh(g, celMat)
  // The string itself: ridges that climb, red then white.
  const M = 30, N = 18, fond = -L - 0.002, haut = 2 * L + 0.004
  fil.skin(array(M + 1, (j) => array(N, (i) => { const a = (i * TAU) / N, k = j / M, u = k * M + i / N, r = (0.955 + 0.045 * abs(sin(PI * u * 0.5))) * (k < 0.04 || k > 0.96 ? 0.97 : 1); return V(r * sin(a), fond + haut * k, r * cos(a)) })), (i, j) => ((Math.floor((j + i / N) / 2) & 1) ? tint(ROUGE, 0.94 + 0.1 * wave(i + j)) : tint(BLANC, 0.92 + 0.1 * wave(i * 2 + j))), CLOTH)
  const tour = new Group()
  fil.mesh(tour, celMat)
  g.add(tour)
  g.reste = (v) => { const r = mix(0.027, 0.078, clamp(v) ** 0.7); tour.scale.set(r, 1, r) }
  g.reste(1)
  g.jette = () => { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) }
  parent?.add(g)
  return g
}

// ---- Parcels
// A ring of a cushion: `n` sharpens the corners.
const bord = (w, d, n, count, y, f = () => 1) => array(count, (i) => { const a = (i * TAU) / count, c = cos(a), s = sin(a), k = f(a); return V(w * sign(c) * abs(c) ** (2 / n) * k, y, -d * sign(s) * abs(s) ** (2 / n) * k) })
// Paper folded at one end, as everybody folds it: two triangles over a flap.
function rabat(b, x, h, z, c) {
  const s = sign(x), e = 0.0022, X = x + s * e, coin = (y, q) => V(X, y, q)
  const flip = (a, p, q, col) => (s > 0 ? b.tri(a, p, q, col, CLOTH) : b.tri(a, q, p, col, CLOTH))
  flip(coin(0.004, z), coin(0.004, -z), V(X + s * e, h * 0.56, 0), tint(c, 0.9))
  flip(coin(h - 0.004, -z), coin(h - 0.004, z), V(X + s * e * 2.4, h * 0.4, 0), tint(c, 1.07))
}
// `mou`: socks in paper. `boite`: something with corners. `sachet`: a twist of
// paper. Each has its string, and a label that says to whom it goes.
export function colis(parent, celMat, { forme = 'boite', seed = 1, nom = null, teinte = KRAFT } = {}) {
  const b = new Batch(), r = (i) => wave(i * 3.7 + seed * 1.3), papier = (k) => tint(teinte, k)
  let haut, place
  if (forme === 'mou') {
    const W = 0.165, D = 0.115, H = 0.052, N = 20, table = [[-1, 0.5], [-0.93, 0.8], [-0.62, 0.97], [-0.05, 1.03], [0.5, 0.95], [0.86, 0.74], [1, 0.42], [1.03, 0.02]]
    // Soft paper: it sinks under the string and swells between.
    const creux = (x, z) => 0.013 * (exp(-((x / 0.022) ** 2)) + exp(-((z / 0.02) ** 2)))
    const rows = table.map(([y, k], j) => bord(W * k, D * k, 3.2, N, 0, (a) => 1 + 0.035 * sin(a * 7 + seed) * (j < 6 ? 1 : 0)).map((p, i) => V(p.x * (1 - 0.1 * exp(-((p.z / 0.02) ** 2))), H + H * y - (y > 0.3 ? creux(p.x, p.z) : 0) + 0.004 * r(i + j * 5), p.z * (1 - 0.12 * exp(-((p.x / 0.022) ** 2))))))
    b.skin(rows, (i, j) => papier(0.86 + 0.2 * r(i * 2 + j * 9)), CLOTH)
    // The seam on the top, and two ears where the paper was tucked.
    for (const s of [-1, 1]) latte(b, [[V(s * W * 0.94, H * 0.9, -0.05), V(s * (W + 0.028), H * 0.96, -0.024), V(s * (W + 0.028), H * 1.02, -0.022), V(s * W * 0.94, H * 1.2, -0.05)], [V(s * W * 0.94, H * 0.9, 0.05), V(s * (W + 0.028), H * 0.96, 0.024), V(s * (W + 0.028), H * 1.02, 0.022), V(s * W * 0.94, H * 1.2, 0.05)]], papier(1.08), CLOTH)
    haut = 2 * H - 0.006
    const tour = (f) => array(13, (i) => { const a = (i * TAU) / 12; return f(a) })
    corde(b, tour((a) => V(0, H + (H - 0.002) * sign(cos(a)) * abs(cos(a)) ** 0.62, D * 0.9 * sign(sin(a)) * abs(sin(a)) ** 0.5)), { r: 0.0038 })
    corde(b, tour((a) => V(W * 0.92 * sign(sin(a)) * abs(sin(a)) ** 0.5, H + (H - 0.002) * sign(cos(a)) * abs(cos(a)) ** 0.62, 0)), { r: 0.0038 })
    place = [0.075, 0.108, 0.045, 0.22]
  } else if (forme === 'boite') {
    const W = 0.15, D = 0.1, H = 0.14, bosse = 0.0035
    const coupe = (x, k) => [V(x, 0, -D * k), V(x, 0, D * k), V(x, H * 0.5, (D + bosse) * k), V(x, H, D * k), V(x, H + bosse * k, 0), V(x, H, -D * k), V(x, H * 0.5, -(D + bosse) * k)]
    latte(b, [coupe(-W, 0.985), coupe(-W + 0.008, 1), coupe(-0.05, 1.01), coupe(0.06, 1.005), coupe(W - 0.008, 1), coupe(W, 0.985)], (i, j) => papier(0.88 + 0.16 * r(i + j * 7)), CLOTH)
    // The overlap of the paper along the top, not quite straight.
    b.face(V(-W + 0.004, H + 0.004, 0.02), V(W - 0.004, H + 0.004, 0.012), V(W - 0.004, H + 0.006, -0.026), V(-W + 0.004, H + 0.006, -0.02), papier(1.1), CLOTH)
    rabat(b, W, H, D * 0.94, teinte)
    rabat(b, -W, H, D * 0.94, teinte)
    haut = H + 0.007
    const e = 0.004
    corde(b, [V(0.004, haut, 0), V(0.002, haut, D * 0.7), V(0, H + e, D + e), V(0, H * 0.5, D + e + bosse), V(0, 0.002, D + e), V(0, 0.002, -D - e), V(0, H * 0.5, -D - e - bosse), V(0, H + e, -D - e), V(0.002, haut, -D * 0.7), V(0.004, haut, 0)], { r: 0.0042 })
    corde(b, [V(0, haut, 0.004), V(W * 0.7, haut, 0.002), V(W + e, H + e, 0), V(W + e, H * 0.5, 0), V(W + e, 0.002, 0), V(-W - e, 0.002, 0), V(-W - e, H * 0.5, 0), V(-W - e, H + e, 0), V(-W * 0.7, haut, 0.002), V(0, haut, 0.004)], { r: 0.0042 })
    place = [0.078, haut - 0.002, 0.05, 0]
  } else {
    const N = 16, table = [[0, 0.03], [0.004, 0.062], [0.03, 0.082], [0.066, 0.079], [0.098, 0.056], [0.116, 0.03], [0.124, 0.02], [0.134, 0.026], [0.158, 0.046], [0.176, 0.054]]
    const plis = (a, j) => 1 + (0.02 + 0.026 * max(0, j - 3)) * sin(a * 9 + seed) * (j > 5 ? 1.5 : 1)
    const rows = table.map(([y, k], j) => array(N, (i) => { const a = (i * TAU) / N, q = k * plis(a, j); return V(q * sin(a), y + (j === 9 ? 0.012 * r(i) : 0), q * cos(a) * 0.86) }))
    b.skin(rows, (i, j) => papier(0.86 + 0.2 * r(i * 3 + j)), CLOTH)
    // The inside of the ruffle.
    b.skin([...rows.slice(6)].reverse().map((row) => row.map((p) => V(p.x * 0.95, p.y + 0.001, p.z * 0.95))), papier(0.62), CLOTH)
    for (const y of [0.1215, 0.127]) corde(b, array(13, (i) => { const a = (i * TAU) / 12; return V(0.0235 * sin(a), y, 0.021 * cos(a)) }), { r: 0.0034 })
    haut = 0.125
    place = null
  }
  if (forme !== 'sachet') noeud(b, 0, haut + 0.001, 0, 1, 0.5 + 0.4 * r(2))
  else b.place(0, haut, 0.022, [1.2, 0, 0], () => noeud(b, 0, 0, 0, 0.8))
  const g = finish(b, celMat, parent)
  if (nom || forme !== 'sachet') adresse(g, celMat, nom, place ?? [0.02, 0.06, 0.082, 1.36], seed)
  else { const l = etiquette(g, celMat, { texte: nom?.[0] ?? 'Fragile', sous: nom?.[1], k: 0.62, fil: 0.012, fin: false }); l.position.set(0.02, haut, 0.03), l.rotation.x = -0.24 }
  return g
}
// A square of white paper glued askew, with the address in the hand of Kaede.
function adresse(g, celMat, nom, [x, y, z, tx], seed) {
  const b = new Batch(), w = 0.047, h = 0.027, k = 0.05 * (wave(seed * 5) - 0.5), p = (i, j) => V(mix(-w, w, i), 0, mix(-h, h, j))
  b.box(0, 0.0006, 0, 2 * w, 0.0012, 2 * h, 0xf3ead2, 0, CLOTH)
  const s = finish(b, celMat, g)
  ecrit(s, celMat, array(2, (j) => array(2, (i) => p(i, j).setY(0.0016))), { w: 384, h: 224, kind: CLOTH, colour: 0xf3ead2, draw: (c, W, H) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, W, H)
    const [a, d] = nom ?? ['Fragile', '']
    pinceau(c, a, 26, H * 0.34, a.length > 12 ? 40 : 56, ENCRE, seed)
    if (d) pinceau(c, d, 26, H * 0.7, d.length > 18 ? 27 : 33, ENCRE, seed + 2)
    c.strokeStyle = TAMPON
    c.globalAlpha = 0.75
    c.lineWidth = 6
    c.beginPath(), c.arc(W - 58, H - 58, 36, 0, 7), c.stroke()
    c.beginPath(), c.arc(W - 58, H - 58, 22, 0, 7), c.stroke()
  } })
  s.position.set(x, y, z)
  s.rotation.set(tx, k + 0.12, 0, 'XYZ')
}
// Radish seeds, the ones Osan finds very good and will never say so.
export function sachet(parent, celMat) {
  const b = new Batch(), W = 0.04, H = 0.056, gonfle = (u, v) => 0.0055 * max(0, 1 - u * u) ** 0.7 * max(0, 1 - v * v) ** 0.7
  const face = (s) => array(7, (j) => array(7, (i) => { const u = (i / 3 - 1) * s, v = j / 3 - 1; return V(u * W, v * H, s * (0.0008 + gonfle(u, v) * (1 + 0.3 * wave(i * 3 + j)))) }))
  for (const s of [1, -1]) b.skin(face(s), (i, j) => tint(0xe9dcb4, 0.94 + 0.08 * wave(i + j * 3 + s)), CLOTH, true, false)
  for (const s of [-1, 1]) b.box(s * (W + 0.0008), 0, 0, 0.0022, 2 * H, 0.0024, tint(0xe9dcb4, 0.86), 0, CLOTH)
  b.box(0, -H - 0.0006, 0, 2 * W + 0.003, 0.002, 0.0024, tint(0xe9dcb4, 0.82), 0, CLOTH)
  // The flap, folded over and closed with a pin of bamboo.
  latte(b, [[V(-W - 0.001, H - 0.001, 0.0045), V(-W - 0.001, H + 0.003, 0.002), V(-W - 0.001, H + 0.001, -0.002)], [V(W + 0.001, H - 0.001, 0.0045), V(W + 0.001, H + 0.003, 0.002), V(W + 0.001, H + 0.001, -0.002)]], tint(0xe9dcb4, 1.05), CLOTH)
  b.face(V(-W, H - 0.024, 0.0068), V(W, H - 0.021, 0.0068), V(W, H + 0.001, 0.0044), V(-W, H + 0.001, 0.0044), tint(0xe9dcb4, 1.06), CLOTH)
  b.pipe([V(-0.013, H - 0.013, 0.0078), V(0.014, H - 0.011, 0.0082)], [0.0011, 0.0006], 0x8c6a34, WOOD, 6)
  // A radish, in ink and red wash, drawn with a thumb: leaves, root, white tip.
  for (const [a, l] of [[-0.55, 0.021], [0, 0.026], [0.5, 0.02]]) b.skin(array(4, (j) => { const t = j / 3, w = 0.0052 * sin(PI * min(1, 0.16 + t * 0.92)); return [-1, 0, 1].map((s) => V(-0.001 + sin(a) * l * t + s * w * cos(a), 0.006 + cos(a) * l * t - s * w * sin(a), 0.0092 + (s ? 0 : 0.0006) - 0.0012 * t)) }), tint(0x5d7f36, 0.92 + 0.2 * wave(a * 9)), CLOTH, false, false)
  b.place(-0.001, -0.007, 0.0062, [0, 0, 0], () => b.ball(0, 0, 0, 0.0145, 0.0145, 0.0034, 0xb5304a, CLOTH, 14))
  b.skin([[V(-0.007, -0.018, 0.0074), V(-0.001, -0.0185, 0.0088), V(0.005, -0.018, 0.0074)], [V(-0.003, -0.026, 0.007), V(-0.001, -0.0265, 0.0078), V(0.001, -0.026, 0.007)], [V(-0.0008, -0.037, 0.0056), V(0, -0.038, 0.006), V(0.0008, -0.037, 0.0056)]].reverse(), 0xf0dfd2, CLOTH, false, false)
  const g = finish(b, celMat, parent)
  ecrit(g, celMat, array(2, (j) => array(2, (i) => V(mix(-W * 0.86, W * 0.86, i), mix(-H * 0.7, -H * 0.94, j), 0.0036))), { w: 256, h: 64, kind: CLOTH, colour: 0xe9dcb4, draw: (c, w, h) => { c.fillStyle = '#fff', c.fillRect(0, 0, w, h), pinceau(c, 'Radis roses', w / 2, h / 2, 44, ENCRE, 3, 'center') } })
  return g
}
// The parcel that Jihei will open tomorrow, when he is dry. Its string was tied
// and untied so many times that it knows the way. `avec`: the seeds under it.
export function paquetJihei(parent, celMat, { avec = false } = {}) {
  const b = new Batch(), W = 0.13, D = 0.09, H = 0.075, c = 0xa98550, bosse = (u, v) => 0.004 * (1 - u * u) * (1 - v * v)
  // Six faces of old paper, each a little grid that bulges and creases.
  const pan = (o, a, n, k, l, m) => b.skin(array(5, (j) => array(8, (i) => { const u = i / 3.5 - 1, v = j / 2 - 1; return o.clone().addScaledVector(a, u * k).addScaledVector(n, v * l).addScaledVector(m, bosse(u, v) + 0.0016 * wave(i * 3 + j * 7 + k * 90) * (1 - u * u) * (1 - v * v)) })), (i, j) => tint(c, 0.86 + 0.13 * wave(i * 1.9 + j * 4.1) + 0.07 * wave(j + k * 40)), CLOTH, true, false)
  const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), y = H / 2 + 0.001
  pan(V(0, H, 0), X, Z.clone().negate(), W, D, Y)
  pan(V(0, 0.001, 0), X, Z, W, D, Y.clone().negate())
  pan(V(0, y, D), X, Y, W, H / 2, Z)
  pan(V(0, y, -D), X.clone().negate(), Y, W, H / 2, Z.clone().negate())
  pan(V(W, y, 0), Z.clone().negate(), Y, D, H / 2, X)
  pan(V(-W, y, 0), Z, Y, D, H / 2, X.clone().negate())
  rabat(b, W + 0.003, H, D * 0.96, c)
  rabat(b, -W - 0.003, H, D * 0.96, c)
  // Corners worn white by the years in a drawer, and a repair in better paper.
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const h of [0.002, H]) b.ball(sx * (W - 0.0012), h, sz * (D - 0.0012), 0.0036, 0.0032, 0.0036, KRAFT_CLAIR, CLOTH, 6)
  b.place(-0.082, H + 0.0035, 0.045, [0.02, 0.35, 0.03], () => b.box(0, 0, 0, 0.05, 0.0014, 0.036, 0xcfc09a, 0, CLOTH))
  const h = H + 0.0055, e = 0.005
  for (const q of [-0.0055, 0.0055]) {
    torsade(b, [V(q, h, 0), V(q, h, D * 0.7), V(q, H + e * 0.6, D + e), V(q, y, D + e + 0.003), V(q, 0, D + e), V(q, -0.001, 0), V(q, 0, -D - e), V(q, y, -D - e - 0.003), V(q, H + e * 0.6, -D - e), V(q, h, -D * 0.7), V(q, h, 0)], { r: 0.0036, n: 4, pas: 0.017, tours: 30 })
    torsade(b, [V(0, h, q), V(W * 0.7, h, q), V(W + e + 0.002, H + e * 0.6, q), V(W + e + 0.004, y, q), V(W + e, 0, q), V(0, -0.001, q), V(-W - e, 0, q), V(-W - e - 0.004, y, q), V(-W - e - 0.002, H + e * 0.6, q), V(-W * 0.7, h, q), V(0, h, q)], { r: 0.0036, n: 4, pas: 0.017, tours: 30 })
  }
  noeud(b, 0, h + 0.005, 0, 1.25, 0.6, torsade)
  const g = finish(b, celMat, parent)
  adresse(g, celMat, ['Jihei', 'à n’ouvrir qu’au sec'], [0.07, H + 0.004, 0.05, 0], 2)
  if (avec) { const s = sachet(g, celMat); s.position.set(-0.052, h + 0.0035, -0.034), s.rotation.set(-PI / 2 + 0.05, 0, 0.42, 'YXZ') }
  return g
}

// ---- Socks
// One of sixty: lying on its side, cuff ribbed, heel and toe a shade darker. The
// toe goes to -Z. Few triangles, but it must be a sock and not a rag.
export function chaussette(parent, celMat) {
  const b = new Batch(), N = 6, line = curve([[0, 0.02, 0.15], [0, 0.021, 0.09], [0.004, 0.022, 0.03], [0.012, 0.022, -0.022], [0.05, 0.021, -0.058], [0.105, 0.02, -0.068], [0.138, 0.017, -0.068]], 9)
  const large = [0.047, 0.044, 0.043, 0.046, 0.052, 0.05, 0.043, 0.04, 0.034, 0.012]
  const rows = line.map((p, i) => { const q = line[min(line.length - 1, i + 1)], o = line[max(0, i - 1)], d = q.clone().sub(o).normalize(), a = V(-d.z, 0, d.x); return array(N, (k) => { const t = (k * TAU) / N + 0.52; return p.clone().addScaledVector(a, large[i] * cos(t)).add(V(0, 0.016 * sin(t) * (i === 9 ? 0.5 : 1), 0)) }) })
  b.skin(rows, (i, j) => (j < 1 ? tint(0xe9e4d6, 0.86) : j === 4 || j > 7 ? 0xd3cbb8 : tint(0xf4f0e6, 0.95 + 0.06 * wave(i + j * 3))), CLOTH)
  // The opening: one sees that nobody is in it.
  const centre = V(0, 0.019, 0.135)
  for (let k = 0; k < N; k++) b.tri(rows[0][k], centre, rows[0][(k + 1) % N], 0x8f8878, CLOTH), b.tri(rows[0][k], rows[0][(k + 1) % N], centre, 0x8f8878, CLOTH)
  return finish(b, celMat, parent)
}

// ---- The saw of the two camps
// Blade along X, teeth towards -Z, the two handles upright: one end is indigo,
// the other brick, each camp having wound its own rag around it.
export function scie(parent, celMat) {
  const b = new Batch(), L = 0.9, n = 36, acier = 0x9aa3a6, e = 0.0022
  const dos = (x) => 0.062 + 0.012 * cos((x / L) * 1.5), ventre = (x) => -0.052 - 0.05 * cos((x / L) * 1.45)
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const x0 = mix(-L, L, i / n), x1 = mix(-L, L, (i + 1) / n), xm = (x0 + x1) / 2, c = tint(acier, 0.84 + 0.22 * wave(i * 1.7) * (0.6 + 0.4 * sin(i * 0.5))), P = (x, z) => V(x, s * e, z)
    const put = (a, d, f, col) => (s > 0 ? b.tri(a, f, d, col, METAL) : b.tri(a, d, f, col, METAL))
    put(P(x0, dos(x0)), P(x0, ventre(x0)), P(x1, ventre(x1)), c)
    put(P(x0, dos(x0)), P(x1, ventre(x1)), P(x1, dos(x1)), c)
    // The teeth, leaning one way on one half, the other way on the other.
    const lean = xm > 0 ? 0.35 : -0.35, pointe = V(xm + lean * (x1 - x0), s * e * (i % 2 ? 2.2 : 0.4), ventre(xm) - 0.03)
    put(P(x0, ventre(x0)), pointe, P(x1, ventre(x1)), tint(acier, 1.22))
  }
  // The back edge, thick enough to catch the light.
  b.pipe(array(13, (i) => { const x = mix(-L, L, i / 12); return V(x, 0, dos(x)) }), 0.0034, tint(acier, 1.12), METAL, 5)
  for (const s of [-1, 1]) {
    const x = s * (L + 0.012), tissu = s < 0 ? 0x2f3f74 : 0xa5482c
    b.lathe(x, -0.12, 0.012, [[0, 0.012], [0.006, 0.019], [0.05, 0.0175], [0.11, 0.0155], [0.17, 0.0165], [0.27, 0.019], [0.3, 0.021], [0.312, 0.014]], (i, j) => tint(0x9a6a3a, 0.86 + 0.18 * wave(i * 2 + j)), WOOD, 12)
    // An iron cap holds the blade, two rivets go through.
    b.box(s * (L - 0.022), 0, 0.012, 0.062, 0.016, 0.06, 0x565d61, 0.003, METAL)
    for (const z of [-0.004, 0.028]) for (const q of [-1, 1]) b.ball(s * (L - 0.03), q * 0.0085, z, 0.0055, 0.003, 0.0055, 0x7f888b, METAL, 8)
    // The rag: three turns and a loose end.
    for (let k = 0; k < 4; k++) b.pipe(array(9, (i) => { const a = (i * TAU) / 8; return V(x + 0.0205 * sin(a), 0.088 + 0.019 * k + 0.006 * sin(a * 0.5 + k), 0.012 + 0.0205 * cos(a)) }), 0.0095, tint(tissu, 0.88 + 0.08 * k), CLOTH, 5)
    b.skin([[V(x + s * 0.018, 0.085, 0.022), V(x + s * 0.02, 0.112, 0.022)], [V(x + s * 0.05, 0.05, 0.034), V(x + s * 0.062, 0.078, 0.03)], [V(x + s * 0.064, 0.002, 0.026), V(x + s * 0.088, 0.018, 0.034)]], tint(tissu, 1.05), CLOTH, true, false)
    b.skin([[V(x + s * 0.02, 0.112, 0.021), V(x + s * 0.018, 0.085, 0.021)], [V(x + s * 0.062, 0.078, 0.029), V(x + s * 0.05, 0.05, 0.033)], [V(x + s * 0.088, 0.018, 0.033), V(x + s * 0.064, 0.002, 0.025)]], tint(tissu, 0.8), CLOTH, true, false)
  }
  return finish(b, celMat, parent)
}

// ---- The brick
// Somebody of seven put her hand on it before the kiln. The wrist is at -X.
const DOIGTS = [[-0.002, -0.0215, 0.032, -0.0415, 0.0052], [0.012, -0.0225, 0.052, -0.0285, 0.0056], [0.014, -0.0075, 0.0605, -0.0085, 0.0059], [0.012, 0.007, 0.056, 0.0105, 0.0056], [0.008, 0.02, 0.042, 0.0275, 0.005]]
function empreinte(x, z) {
  // Depth of the hand, in metres: a palm with its two cushions, five fingers.
  const e = (cx, cz, rx, rz) => hypot((x - cx) / rx, (z - cz) / rz)
  let d = pale((1.12 - e(-0.012, 0, 0.0315, 0.0285)) / 0.34) * (0.0068 - 0.0026 * exp(-(((x + 0.006) / 0.012) ** 2) - (z / 0.012) ** 2))
  DOIGTS.forEach(([ax, az, bx, bz, r], i) => {
    const k = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)), q = hypot(x - mix(ax, bx, k), z - mix(az, bz, k)), bout = exp(-((hypot(x - bx, z - bz) / 0.006) ** 2))
    d = max(d, pale((r * 1.22 - q) / (r * 0.62)) * (0.0054 + 0.0022 * bout + (i ? 0 : 0.001)))
  })
  return d
}
export function brique(parent, celMat) {
  const b = new Batch(), W = 0.105, D = 0.052, H = 0.058, N = 44, M = 22, terre = 0xa8502f
  const use = (x, z) => 0.0035 * pale((abs(x) - W + 0.012) / 0.012) + 0.0035 * pale((abs(z) - D + 0.01) / 0.01) + 0.013 * pale((x + z - W - D + 0.026) / 0.026)
  // One corner is gone, worn by a pocket.
  const Y = (x, z) => { const d = empreinte(x + 0.008, z + 0.004); return H - d + 0.0012 * exp(-(((d - 0.0008) / 0.0009) ** 2)) * (d > 0.0001 ? 1 : 0) - use(x, z) + 0.0005 * wave(x * 900 + z * 1300) }
  const at = (i, j) => { const x = mix(-W, W, i / N), z = mix(-D, D, j / M); return V(x, Y(x, z), z) }
  const dessus = array(M + 1, (j) => array(N + 1, (i) => at(i, M - j)))
  // Clay darkens where the hand pressed: ash stayed there.
  b.skin(dessus, (i, j) => { const p = dessus[j][i], d = empreinte(p.x + 0.008, p.z + 0.004); return tint(terre, 0.98 + 0.12 * wave(i * 3 + j * 7) - 28 * d) }, STONE, true, false)
  const bas = (p) => V(p.x * 0.985, 0, p.z * 0.985), mid = (p) => V(p.x * 1.006, H * 0.5, p.z * 1.006), pan = (list) => b.skin([list.map(bas), list.map(mid), list], (i, j) => tint(terre, 0.8 + 0.14 * wave(i * 5 + j * 3) + 0.05 * j), STONE, true, false)
  const pas = (n) => array(n + 1, (i) => i / n)
  pan(pas(N / 2).map((k) => at(k * N, M)))
  pan(pas(N / 2).map((k) => at((1 - k) * N, 0)))
  pan(pas(M / 2).map((k) => at(N, (1 - k) * M)))
  pan(pas(M / 2).map((k) => at(0, k * M)))
  b.face(V(-W, 0, -D), V(W, 0, -D), V(W, 0, D), V(-W, 0, D), tint(terre, 0.62), STONE)
  return finish(b, celMat, parent)
}

// ---- The pears of the tree. `moitie`: the one of the last parcel; `quart`: the
// same, cut again.
export function poire(parent, celMat, { moitie = false, quart = false } = {}) {
  const b = new Batch(), table = [[0, 0.004], [0.004, 0.021], [0.02, 0.0345], [0.042, 0.038], [0.064, 0.0295], [0.084, 0.0168], [0.098, 0.0095], [0.1, 0.002]], peau = (i, j) => tint(i % 14 < 6 ? 0xb58a3e : 0x9aa046, 0.88 + 0.18 * wave(i * 3 + j * 5))
  if (quart) {
    const rows = table.map(([y, r]) => array(5, (i) => { const a = (i * PI) / 8; return V(r * cos(a), y, -r * sin(a)) })), coeur = table.map(([y]) => V(0, y, 0)), chair = 0xf0e6c4
    b.skin(rows, peau, CLOTH, true, false)
    for (let j = 0; j < rows.length - 1; j++) b.face(coeur[j], rows[j][0], rows[j + 1][0], coeur[j + 1], chair, CLOTH), b.face(rows[j][4], coeur[j], coeur[j + 1], rows[j + 1][4], tint(chair, 0.95), CLOTH)
    b.ball(0.0035, 0.04, 0.0004, 0.0035, 0.009, 0.001, 0xd9c894, CLOTH, 8), b.ball(0.004, 0.041, 0.0014, 0.0022, 0.0042, 0.0014, 0x3a2418, WOOD, 6)
  } else if (!moitie) b.lathe(0, 0, 0, table, peau, CLOTH, 16, (p, a) => (p.x += 0.002 * sin(a * 2)))
  else {
    const rows = table.map(([y, r]) => array(9, (i) => { const a = (i * PI) / 8; return V(r * cos(a), y, -r * sin(a)) }))
    b.skin(rows, peau, CLOTH, true, false)
    for (let j = 0; j < rows.length - 1; j++) b.face(rows[j][8], rows[j][0], rows[j + 1][0], rows[j + 1][8], 0xf0e6c4, CLOTH)
    b.place(0, 0.04, 0.0006, [0, 0, 0], () => { b.ball(0, 0, 0, 0.0095, 0.0125, 0.0012, 0xd9c894, CLOTH, 10); for (const s of [-1, 1]) b.ball(s * 0.0042, 0.001, 0.0012, 0.0022, 0.0042, 0.0014, 0x3a2418, WOOD, 6) })
  }
  b.pipe([V(0, 0.098, 0), V(0.003, 0.112, 0.001), V(0.011, 0.124, 0.002)], [0.0024, 0.0018, 0.0028], 0x5a4430, WOOD, 6)
  return finish(b, celMat, parent)
}

// ---- A door that says something
// One of the doors of the hamlet, face up. `gratte(0…1)` takes the mud off the
// sentence, from left to right, as a fingernail does. It reads from +Z.
export function porteEssuie(parent, celMat, { propre = 0, phrase = 'Essuie tes pieds' } = {}) {
  const g = new Group(), p = porte(g, celMat, { seed: 5, teinte: 0x8f6440 }), b = new Batch(), W = 0.37, z0 = 0.27, z1 = 0.46, top = 0.047
  // The board where it is carved, framed by two mouldings.
  b.box(0, top - 0.011, (z0 + z1) / 2, 0.8, 0.02, z1 - z0 + 0.05, 0x9f7048, 0.004, WOOD)
  for (const z of [z0 - 0.016, z1 + 0.016]) b.box(0, top + 0.002, z, 0.8, 0.012, 0.012, 0x7d5535, 0.003, WOOD)
  b.mesh(g, celMat)
  ecrit(g, celMat, array(2, (j) => array(5, (i) => V(mix(-W, W, i / 4), top + 0.0012, mix(z0, z1, j)))), { w: 1024, h: 263, kind: WOOD, colour: 0x9f7048, draw: (c, w, h) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, w, h)
    c.globalAlpha = 0.12
    for (let i = 0; i < 46; i++) { c.fillStyle = i % 3 ? '#4a2c14' : '#fff'; c.fillRect(0, h * wave(i * 3.3), w, 1 + 3 * wave(i)) }
    c.globalAlpha = 1
    // Cut with a knife: a lit edge below, a dark hollow above.
    pinceau(c, phrase, w / 2 + 3, h / 2 + 6, 128, '#ffe9c4', 2, 'center')
    pinceau(c, phrase, w / 2, h / 2, 128, '#2c180c', 2, 'center')
  } })
  // Mud in eight cakes; each one shrinks and falls when the nail passes.
  const boue = array(8, (i) => {
    const m = new Batch(), x = mix(-W, W, (i + 0.5) / 8), z = (z0 + z1) / 2 + 0.02 * (wave(i) - 0.5), N = 14, k = (a, s) => s * (1 + 0.16 * sin(a * 3 + i) + 0.1 * sin(a * 5 - i * 2))
    m.skin([[0, 1], [0.006, 1.02], [0.012, 0.82], [0.0145, 0.42], [0.015, 0.02]].map(([y, s]) => array(N, (q) => { const a = (q * TAU) / N; return V(0.068 * k(a, s) * sin(a), y + 0.002 * wave(q + i), 0.112 * k(a, s) * cos(a)) })), (q, j) => tint(0x5b4632, 0.84 + 0.26 * wave(q * 2 + j + i)), SOIL)
    const l = new Group()
    m.mesh(l, celMat)
    l.position.set(x, top, z)
    l.rotation.y = i * 1.7
    g.add(l)
    return l
  })
  g.gratte = (v) => boue.forEach((l, i) => { const k = 1 - pale(v * 8 - i); l.visible = k > 0.02; l.scale.set(0.35 + 0.65 * k, k, 0.35 + 0.65 * k); l.position.z = (z0 + z1) / 2 + 0.16 * (1 - k) })
  g.gratte(propre)
  g.porte = p
  g.jette = () => { g.removeFromParent(), lache(g), g.traverse((o) => o.geometry?.dispose()) }
  parent?.add(g)
  return g
}

// ---- The lamp of the relay
// Tin, a big lens and a hood: it throws its light in one direction, towards -Z.
// The handle is on top; the glass glows with `feu`.
export function lampe(parent, celMat) {
  const b = new Batch(), fer = 0x3f4a52, laiton = 0xb78a3c
  b.lathe(0, 0, 0, [[0, 0.05], [0.004, 0.064], [0.016, 0.066], [0.022, 0.058], [0.13, 0.058], [0.136, 0.063], [0.146, 0.063], [0.176, 0.034], [0.18, 0.026], [0.196, 0.028], [0.204, 0.018], [0.206, 0.004]], (i, j) => tint(fer, 0.86 + 0.18 * wave(j * 3 + (i % 4))), METAL, 20)
  for (const y of [0.012, 0.141]) b.place(0, y, 0, [PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.0655, 0.0655, 0.0036, laiton, METAL, 22, 5))
  // The barrel of the lens, its brass rim, and the bulging glass.
  b.place(0, 0.076, -0.05, [-PI / 2, 0, 0], () => {
    b.lathe(0, 0, 0, [[0, 0.043], [0.03, 0.045], [0.034, 0.052], [0.042, 0.053], [0.045, 0.047]], tint(fer, 0.94), METAL, 20)
    b.lathe(0, 0.036, 0, [[0, 0.044], [0.006, 0.0425], [0.012, 0.034], [0.0155, 0.019], [0.0165, 0.002]], (i, j) => (j < 2 ? 0xffd98c : 0xffefc4), LIGHT, 18)
  })
  b.place(0, 0.076, -0.094, [0, 0, 0], () => b.ring(0, 0, 0, 0.0495, 0.0495, 0.0042, laiton, METAL, 22, 5))
  // Holes in the hood, a wire handle with its wooden grip, a hinge at the back.
  for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6 + 0.3; b.ball(0.047 * sin(a), 0.162, 0.047 * cos(a), 0.005, 0.005, 0.005, 0x15191c, METAL, 6) }
  b.pipe([V(-0.064, 0.146, 0.004), V(-0.072, 0.2, 0.01), V(-0.045, 0.254, 0.012), V(0.045, 0.254, 0.012), V(0.072, 0.2, 0.01), V(0.064, 0.146, 0.004)], 0.0038, 0x6c757a, METAL, 6)
  b.place(0, 0.254, 0.012, [0, 0, PI / 2], () => b.lathe(0, -0.038, 0, [[0, 0.008], [0.006, 0.0115], [0.038, 0.0125], [0.07, 0.0115], [0.076, 0.008]], 0x7a4e2b, WOOD, 10))
  b.box(0, 0.078, 0.06, 0.022, 0.07, 0.008, laiton, 0.002, METAL)
  return finish(b, celMat, parent)
}
