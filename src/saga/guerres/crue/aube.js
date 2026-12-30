import { Group, Vector3 } from 'three'
import { Batch, CLOTH, WOOD, tint } from '../../../geo.js'
import { make } from '../../cast/fabrique.js'
import { registerLooks } from '../../monde/bodies.js'
import { mire } from '../armee/vallee.js'
import { DEBOUT, double, miroir, pose as pose_ } from '../double.js'
import { ecarte, vide } from './cadres.js'
import { caisse } from './epaves.js'
import { pose } from './objets.js'
import { cap } from './portes.js'
import { BRIQUE, INDIGO, ROLES, TALUS, decolore, tenu } from './lieu.js'

// The last quarter of an hour of the night, and the morning after it: who is
// held by the bones, what their hands do, the drum, and film G.
const { sin, cos, max, exp, PI } = Math
const wave = (i) => { const s = sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }

// ---- Two people nobody was looking for, and two others for the next time
const coud = (R) => (R.fait ??= make(R.spec))
const deux = (nom, role, camp, spec) => ({ name: nom, toString: () => nom, look: 'guerre.crue.' + nom.toLowerCase(), kind: 2, seed: 9, role, color: camp ? BRIQUE : INDIGO, body: { look: 'guerre.crue.' + nom.toLowerCase(), kind: 2, seed: 9 + nom.length }, camp, get person() { return coud(this).person }, spec: { id: 'guerre.crue.' + nom.toLowerCase(), sex: 'h', motif: null, hat: null, glasses: false, ...spec } })
const LAVE = (c) => ({ main: tint(c, 1.25), band: tint(c, 0.6), under: 0xe9e1cf, sash: 0x6b6460, legs: 0x35333a })
export const PAIRES = [
  [deux('Fuku', 'Porteur, indigo', 0, { age: 24, trade: 'porteur', bulk: 'mince', tones: LAVE(INDIGO), skin: 2, eyes: 'brun', hair: { cut: 'court', color: 'encre', fringe: 'epis' }, extras: [], tall: 0.98 }), deux('Yasaku', 'Couvreur, brique', 1, { age: 44, trade: 'charpentier', bulk: 'rond', tones: LAVE(BRIQUE), skin: 3, eyes: 'vert', hair: { cut: 'boucles', color: 'brun', fringe: 'aucune', beard: 'moustache' }, extras: [], tall: 1.01 })],
  [deux('Toku', 'Batelier, indigo', 0, { age: 52, trade: 'batelier', bulk: 'sportif', tones: LAVE(INDIGO), skin: 3, eyes: 'gris', hair: { cut: 'ras', color: 'gris', fringe: 'aucune', beard: 'barbe' }, extras: [], tall: 1.03 }), deux('Mosuke', 'Potier, brique', 1, { age: 29, trade: 'forgeron', bulk: 'mince', tones: LAVE(BRIQUE), skin: 1, eyes: 'bleu', hair: { cut: 'queue', color: 'roux', fringe: 'balayee' }, extras: [], tall: 0.97 })],
]
registerLooks(Object.fromEntries(PAIRES.flat().map((R) => [R.look, (parent, mat, options) => coud(R)(parent, mat, options)])))
// A named face held by its bones. The lines carry the whole role, and `double`
// listens for a name: without this their lips would not move.
export function vrai(t, R, x, z) {
  const D = double(t, R, x, z), dit = D.entend
  D.entend = (w, texte) => dit(w === R ? R.name : w, texte)
  return D
}

// ---- What hands do when nobody has a voice left
const G = (a) => a.map((v, i) => ([0, 3, 6].includes(i) ? -v : v)), bras = (a) => ({ g: G(a), d: a })
export const REPOS = pose_(DEBOUT, { hanches: [0, 0.06, 0.02, -0.04, 0, 0], torse: [-0.12, 0, 0], tete: [0.02, 0, 0], ...bras([0.3, 0.17, -0.17, 0.9, -0.5, 0.4, 0, 0.1, 1]) })
export const LEVE = pose_(REPOS, { torse: [-0.03, 0, 0], tete: [0.09, 0, 0], ...bras([0.29, 0.56, -0.2, 0.9, -0.5, 0.3, 0, -0.1, 1]) })
const MONTE_D = pose_(REPOS, { torse: [-0.09, -0.06, 0], d: [0.3, 0.42, -0.17, 0.9, -0.5, 0.4, 0, 0, 1] }), FRAPPE_D = pose_(REPOS, { torse: [-0.18, 0.05, 0], tete: [-0.08, 0, 0], d: [0.29, 0.09, -0.2, 0.9, -0.4, 0.4, 0, 0.2, 1] })
export const SOUFFLE_K = pose_(DEBOUT, { hanches: [0.04, 0.06, 0, -0.05, -0.2, -0.03], torse: [-0.14, -0.35, -0.08], tete: [-0.04, -0.4, -0.08], d: [0.13, 0.62, -0.2, 0.9, -0.6, 0.2, -0.5, 0.2, 0.1] })
export const POITRINE = pose_(DEBOUT, { torse: [-0.03, 0, 0], tete: [-0.1, 0, 0.05], d: [0.05, 0.33, -0.18, 0.9, -0.5, 0.3, -0.1, 0.5, 0.1] })
export const MONTRE = pose_(DEBOUT, { hanches: [0, 0.03, 0, 0, -0.12, 0], torse: [-0.03, 0.12, 0], tete: [0.02, 0, 0], g: [-0.2, 0.2, -0.36, -0.8, -0.8, 0.3, -0.2, 0.2, 1], d: [0.2, 0.46, -0.52, 0.8, -0.8, 0.1, 0, -0.1, 0.25] })
export const TEND_LAMPE = pose_(DEBOUT, { hanches: [0, 0.1, -0.02, -0.12, 0, 0], torse: [-0.14, 0.08, 0], tete: [-0.02, 0, 0], d: [0.2, 0.26, -0.44, 0.8, -0.7, 0.2, 0, 0.1, 1] })
export const TIENT_LAMPE = pose_(DEBOUT, { d: [0.27, 0.12, -0.3, 0.8, -0.5, 0.5, 0, 0.1, 1] })
export const BRAS_PLEINS = pose_(DEBOUT, { torse: [0.02, 0, 0], tete: [-0.2, 0, 0], ...bras([0.13, 0.12, -0.32, 1, -0.5, 0.25, -0.5, 0.35, 0.45]) })
export const DONNE = pose_(BRAS_PLEINS, { hanches: [0, 0.05, -0.02, -0.06, 0, 0], torse: [-0.1, 0, 0], tete: [0.02, 0, 0], ...bras([0.13, 0.2, -0.46, 0.7, -1, 0.1, 0.4, 0.2, 0.3]) })
// An open hand, and somebody who looks at it as if it belonged to a neighbour.
export const PAUME = pose_(DEBOUT, { torse: [-0.06, 0, 0], tete: [-0.3, 0, 0], d: [0.2, 0.26, -0.33, 0.3, -1, 0.2, -1.4, -0.1, 0] })
const ASSIS = pose_(DEBOUT, { hanches: [0, 0.75, 0.16, 0.12, 0, 0], torse: [-0.28, 0, 0], tete: [0.02, 0, 0], g: [-0.2, 0.12, -0.38, -1, -0.3, 0.3, 0, 0.4, 0.4], d: [0.2, 0.12, -0.38, 1, -0.3, 0.3, 0, 0.4, 0.4], pg: [-0.16, 0, -0.42, 0.2, 0.05], pd: [0.16, 0, -0.46, -0.25, 0.05] })
export const CHAUSSETTES = pose_(ASSIS, { torse: [-0.16, 0, 0], tete: [0.06, 0, 0], pg: [-0.13, 0.02, -0.56, 0.12, 0.5], pd: [0.13, 0.02, -0.6, -0.12, 0.5] })
export const LEVE_LA_MAIN = pose_(CHAUSSETTES, { torse: [-0.08, -0.1, 0], d: [0.29, 0.7, -0.2, 0.6, -1, 0, -2.1, 0, 0] })
// The palm on the knee, turned up. Nobody hides it any more.
const PAUME_ASSIS = pose_(ASSIS, { torse: [-0.24, 0, 0], tete: [-0.3, 0, 0], d: [0.26, 0.21, -0.42, 0.1, -1, 0.3, -1.9, 0.1, 0] })
const PAUME_ASSIS_G = miroir(PAUME_ASSIS)
const DORT = pose_(ASSIS, { hanches: [0, 0.77, 0.12, 0.06, 0, 0], torse: [-0.32, 0.05, 0.05], tete: [-0.28, 0.12, 0.3], g: [-0.12, 0.05, -0.36, -1, -0.2, 0.3, 0.3, 0.5, 0.3], d: [0.14, 0.04, -0.36, 1, -0.2, 0.3, -0.3, 0.5, 0.3], yeux: 1 })
const DORT_CONTRE = pose_(DORT, { hanches: [-0.03, 0.77, 0.12, 0.06, 0, 0.1], torse: [-0.26, 0.1, 0.2], tete: [-0.2, 0.1, 0.4] })
const PENCHE = pose_(DEBOUT, { hanches: [0, 0.3, 0.12, -0.5, 0, 0], torse: [-0.42, 0, 0], tete: [0.22, 0, 0], g: [-0.2, -0.22, -0.16, -1, 0.1, 0.4, 0.4, 0.5, 0.2], d: [0.2, -0.22, -0.16, 1, 0.1, 0.4, -0.4, 0.5, 0.2], pg: [-0.15, 0, -0.12, 0.12, 0], pd: [0.15, 0, 0.04, -0.2, 0] })
const RANGE = pose_(DEBOUT, { tete: [-0.12, 0, 0], d: [0.12, 0.66, -0.06, 1, -0.3, 0.3, -0.6, 0.6, 0.8] }), CRAYON = pose_(DEBOUT, { tete: [-0.24, 0, 0], g: [-0.12, 0.26, -0.28, -0.9, -0.6, 0.2, 0.8, 0.2, 0.5], d: [0.1, 0.3, -0.3, 0.9, -0.6, 0.2, -0.4, 0.4, 0.9] })

// ---- The drum
function baguette(parent, celMat) {
  const b = new Batch(), g = new Group()
  b.place(0, 0, 0, [-PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[-0.09, 0], [-0.086, 0.009], [0.02, 0.0105], [0.2, 0.0075], [0.262, 0.006], [0.27, 0.0105], [0.284, 0.0125], [0.298, 0.009], [0.303, 0]], (i, j) => tint(j > 4 ? 0xd9b98a : 0xc79a62, 0.9 + 0.12 * wave(j * 3 + (i % 2))), WOOD, 10))
  b.mesh(g, celMat)
  parent.add(g)
  return g
}
// His hands follow the pose, and the two sticks always find the same place on
// the skin. `coup` strikes, `leve(1)` holds both of them in the air.
export function tambour(t, O) {
  const g = pose(t, caisse, { x: O.x, y: -50, z: O.z }), sangle = tenu(t, O, g, { h: 0.85, f: 0.37, tx: 0.42 })
  const A = new Vector3(), B = new Vector3(), axe = new Vector3(0, 0, -1), DEUX = { d: [MONTE_D, FRAPPE_D], g: [miroir(MONTE_D), miroir(FRAPPE_D)] }
  const b = ['g', 'd'].map((c, i) => ({ c, s: i ? 1 : -1, g: pose(t, baguette, { x: O.x, y: -50, z: O.z }), h: 0.14, v: 0, but: 0.14, t: 0 }))
  let tour = 0
  const me = {
    suit: true, g, sangle, baguettes: b, la: true,
    leve(k) { for (const q of b) q.but = 0.14 + 0.5 * k; O.tient(k ? LEVE : REPOS, { vite: k ? 9 : 12 }) },
    // The stick is on the skin 0.14 s after the call.
    coup() {
      const q = b[(tour++) % 2], [haut, bas] = DEUX[q.c]
      O.joue([[0, haut, 30], [0.1, bas, 44, 0.7], [0.2, REPOS, 15]], { fin: 0.42 })
      q.t = 0.34
    },
    update(dt) {
      if (!t.vu) return
      const c = cos(O.yaw), s = sin(O.yaw)
      for (const q of b) {
        q.g.visible = me.la
        if (!me.la) continue
        q.t = max(0, q.t - dt)
        const but = q.t > 0.24 ? 0.32 : q.t > 0.12 ? 0 : q.but
        q.h += (but - q.h) * (1 - exp(-dt * (q.t > 0.12 ? 46 : 12)))
        O.os(q.c, A, [0, -0.085, 0])
        const x = 0.055 * q.s, f = 0.33 - 0.05 * q.h
        B.set(O.x + c * x - s * f, O.y + 0.965 + q.h, O.z - s * x - c * f).sub(A).normalize()
        q.g.position.copy(A)
        q.g.quaternion.setFromUnitVectors(axe, B)
      }
    },
    clear() {},
  }
  O.tient(REPOS, { sec: true })
  t.props.add(me)
  return me
}
// Something that hangs from a fist, and swings a little behind it.
export function pendu(t, D, cote, g, { bas = 0.34, tour = 0 } = {}) {
  const A = new Vector3(), p = { suit: true, g, bas, la: true, clear() {}, update() {
    if (!t.vu) return
    g.visible = p.la
    if (!p.la) return
    D.os(cote, A, [0, -0.085, 0])
    g.position.set(A.x, A.y - p.bas, A.z)
    g.rotation.set(0, D.yaw + tour, 0)
  } }
  t.props.add(p)
  return p
}
// The colour of the other camp. It went in while two hands were holding.
export function teinte(t, D, cote, couleur) {
  if (!t.vu) return
  const b = new Batch(), s = cote === 'd' ? 1 : -1, g = new Group(), c = (k) => tint(couleur, k)
  b.ball(-s * 0.0085, -0.042, 0, 0.0145, 0.043, 0.031, c(1), CLOTH, 12)
  b.ball(-s * 0.013, -0.036, -0.016, 0.0145, 0.026, 0.014, c(0.92), CLOTH, 10)
  for (const [z, y, l] of [[-0.024, -0.098, 0.022], [-0.008, -0.102, 0.025], [0.008, -0.1, 0.023], [0.023, -0.092, 0.019]]) b.ball(-s * 0.0042, y, z, 0.0066, l, 0.0066, c(1.05), CLOTH, 8)
  b.mesh(g, t.ctx.game.celMat)
  D.objet(cote, g, { p: [0, 0, 0] })
}

// ---- Film G. A valley full of water, and nobody who is of a colour.
// `S.qui`: the people, `S.moi`: where the hero stands, `S.porte`: the door that
// goes by at the end. `noir(1)` brings the night back.
export function aube(t, L, S, noir, puis) {
  const { b } = t, { K, O, W, Ok, Ma, Ch, Ya, To, Fu, Ys, H, moi, caisse_, lampes, porte, amis } = S, F = L.foule, EST = -PI / 2
  const flot = (x, h, z) => [x, max(L.eau.surface(x, z), t.sol(x, z)) + h - t.sol(x, z), z]
  // Morning, behind a black picture. What borrowed the sky gives it back before
  // `heure` gives the player his own hour: it has to come first in the list.
  t.heure(1.34)
  const tous = [...t.props], c = tous.find((p) => p.jour)
  if (c) t.props.clear(), t.props.add(c), tous.forEach((p) => t.props.add(p))
  for (const l of [...L.lampes, ...lampes]) l.but = 0
  S.eteint()
  const A = { x: TALUS.lampe.x, z: TALUS.lampe.z }, va = (D, x, z, yaw, p, humeur = 'épuisé') => { D.montre(true), (D.porte = null), D.place(x, z, yaw), D.regarde(null), D.prend('g', null), D.prend('d', null), D.tient(p, { sec: true }), (D.humeur = humeur) }
  // Everybody sleeps where they fell: sitting against each other, or flat.
  for (const f of b.tous) {
    if (f.qui || f.shown === false) continue
    decolore(t, f, 1)
    Object.assign(f, { etat: 'scene', but: null, regard: null, solide: false })
    b.joue(f, t.hasard() < 0.24 ? 'couche' : 'dortAssis', { fade: 0, tenir: true, au: 4 * t.hasard(), vite: 0.8 + 0.4 * t.hasard() })
  }
  for (const f of S.caches) f.shown = false
  for (const D of [Ch, To, Fu, Ys]) D.montre(false)
  va(Ok, 34.95, 502.68, EST + 0.06, PAUME_ASSIS), va(Ma, 34.92, 503.32, EST - 0.06, PAUME_ASSIS_G)
  va(O, A.x, A.z, EST - 0.12, DORT), va(W, A.x - 0.06, A.z + 0.5, EST - 0.02, DORT_CONTRE)
  W.prend('g', () => O.os('d', S.main, [0, 0.13, 0]))
  va(Ya, 36.1, 507.2, EST - 0.2, CRAYON, 'calme')
  va(K, A.x - 0.75, A.z + 0.32, EST + 0.1, DEBOUT, 'calme')
  K.montre(false), H.d.montre(false)
  caisse_.la = false
  Object.assign(caisse_.sangle.at, { h: 0.13, f: 0.52, d: -0.5, tx: 0, ty: 0.7 })
  Object.assign(moi, { x: A.x + 0.36, z: A.z - 0.94, yaw: cap({ x: A.x + 0.36, z: A.z - 0.94 }, { x: A.x + 0.25, z: A.z }) })
  moi.y = t.sol(moi.x, moi.z)
  H.d.regarde(null), H.d.prend('d', null), H.d.tient(DEBOUT, { sec: true }), (H.d.humeur = 'calme')
  amis.takeru.place(35.6, 511.4, EST), amis.rino.place(33.9, 512.6, EST + 0.3)
  vide(t, { x: 34.4, z: 503 }, 2.6), vide(t, { x: A.x + 0.5, z: A.z }, 2.3), vide(t, { x: 36.1, z: 507.2 }, 1.5)
  if (t.vu) {
    const g = new Group()
    mire(g, t.ctx.game.celMat)
    g.position.set(35.2, t.sol(35.2, 510.2), 510.2), (g.rotation.y = EST + 0.3)
    t.ctx.root.add(g)
    t.props.add({ clear() { g.removeFromParent(), g.traverse((m) => m.geometry?.dispose()) } })
  }
  const passe = { on: false }
  t.props.add({ update(dt) { if (passe.on) porte.x += 0.08 * dt, (porte.z += 0.4 * dt) }, clear() {} })
  const net = (A, B, r) => () => ecarte(t, { x: A[0], z: A[2] }, { x: B[0], z: B[2] }, r)
  const mains = flot(36.1, 1.32, 503), duo = flot(37.25, 1.05, 502.6), haut = [26, 8, 491]
  t.plan(S.coupe([
    // Two hands on two knees.
    { de: mains, vers: [35.36, 0.5, 503], de2: flot(36.02, 1.28, 503), fov: 19, s: 2.8, quand: [[0, () => t.son.merle?.(24)]] },
    { de: duo, vers: [34.9, 0.66, 503], de2: flot(37.05, 1.02, 502.7), fov: 36, s: 12.4, dur: true, quand: [
      [0.2, () => { Ok.regarde(null) }], [3.4, () => { Ma.regarde({ x: Ok.x, y: t.sol(Ok.x, Ok.z) + 1.1, z: Ok.z }), Ma.tient(pose_(PAUME_ASSIS_G, { tete: [0, 0, 0] }), { vite: 6 }) }],
      [5.6, () => { Ok.regarde({ x: Ma.x, y: t.sol(Ma.x, Ma.z) + 1.1, z: Ma.z }), (Ok.humeur = 'calme') }], [10.9, () => { Ok.regarde(null), Ma.regarde(null) }],
    ], dit: [[0.5, ROLES.okatsu, 'Ça ne partira pas, au savon.'], [3.5, ROLES.magoichi, 'J’ai un savon.'], [5.7, ROLES.okatsu, 'Je sais. Gardez-le.'], [8.4, ROLES.magoichi, 'Demain, je lave ?'], [10.9, ROLES.okatsu, 'Demain.']] },
    // The man of the pole. For once, there is nothing to correct.
    { de: flot(38.7, 1.5, 505.5), vers: [36.1, 1.35, 507.2], de2: flot(38.4, 1.5, 505.4), fov: 38, s: 5, dur: true, quand: [[0, net([38.7, 0, 505.5], [36.1, 0, 507.2], 0.9)], [0.2, () => Ya.regarde({ x: 60, y: t.sol(36, 507) + 3, z: 506 })], [3.2, () => { Ya.tient(RANGE, { vite: 6 }) }], [4.5, () => { Ya.tient(DEBOUT, { vite: 5 }) }]], dit: [[0.9, ROLES.yahei, 'Elle est à l’heure.', { mood: 'calme' }]] },
    { de: haut, vers: [33, 0.5, 507], de2: [23, 11, 487], vers2: [34, 0.5, 508], fov: 50, s: 7.4, dur: true, quand: [[0.4, () => t.son.merle?.(40)]] },
    // He is asleep. It is the only moment when one can say it to him.
    { de: [A.x + 2.55, 1.12, A.z + 1.5], vers: [A.x + 0.08, 0.99, A.z - 0.26], de2: [A.x + 2.35, 1.08, A.z + 1.4], fov: 40, s: 8.6, dur: true, quand: [
      [0, () => { net([A.x + 2.3, 0, A.z + 1.75], [A.x, 0, A.z], 1)(), K.montre(true), H.d.montre(true) }], [0.1, () => K.regarde({ x: A.x, y: t.sol(A.x, A.z) + 0.7, z: A.z })], [0.7, () => { H.d.tient(PENCHE, { vite: 4.4, mou: 1 }), H.d.regarde({ x: A.x, y: t.sol(A.x, A.z) + 0.72, z: A.z }) }],
      [3.1, () => K.regarde({ x: moi.x, y: moi.y + 1.2, z: moi.z })], [6.3, () => { H.d.tient(pose_(PENCHE, { hanches: [0, 0.2, 0.08, -0.36, 0, 0] }), { vite: 5 }), H.d.regarde({ x: K.x, y: K.y + 1.5, z: K.z }) }],
    ], dit: [[3.1, 'kaede', 'Pas maintenant. Après.'], [6.4, 'hero', 'On est après.']] },
    { de: [A.x + 1.9, 0.98, A.z + 0.95], vers: [A.x - 0.1, 0.9, A.z - 0.12], de2: [A.x + 2.05, 1, A.z + 1.05], fov: 40, s: 7, dur: true, quand: [
      [0, () => { K.tient(pose_(PENCHE, { hanches: [0, 0.26, 0.1, -0.34, 0, 0], torse: [-0.34, 0, 0] }), { vite: 5 }), K.regarde({ x: A.x, y: t.sol(A.x, A.z) + 0.75, z: A.z }), (K.humeur = 'joie') }],
      [2.6, () => K.regarde({ x: moi.x, y: moi.y + 1.3, z: moi.z })], [6, () => H.d.tient(DEBOUT, { vite: 5 })],
    ], dit: [[0.9, 'kaede', 'Laisse-le dormir. Il sera encore à l’envers tout à l’heure.', { mood: 'joie' }]] },
    // A door goes by. Nobody is on it, and it is in no hurry.
    { de: flot(36.6, 1.5, 503), vers: flot(50, 0.2, 499), de2: flot(37.1, 1.35, 502.8), fov: 40, s: 8.2, dur: true, quand: [[0, () => { Object.assign(porte, { x: 45.5, z: 498.6 }), (passe.on = true) }], [5, () => noir(1)]] },
  ]), puis)
}
