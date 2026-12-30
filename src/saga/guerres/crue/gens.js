import { CLOTH, LEATHER } from '../../cast/matiere.js'
import { PI, TAU, add, array, blend, clamp, cos, mix, sin } from '../../cast/moule.js'
import { cord, foot } from '../../cast/corps.js'
import { tailor } from '../../cast/fabrique.js'
import { embodied } from '../../cast/jeu.js'
import { takeru } from '../../cast/takeru.js'
import * as V from '../../cast/vestiaire.js'
import { registerLooks } from '../../monde/bodies.js'
import { nomme } from '../nommes.js'
import { horsTronc } from './terre.js'

// The nine faces of the drowned valley, and Oren. Each of them exists twice: a
// tailored body for the films and the talks (`VISAGES`, `ROLES`), and a light
// soldier who can swim, hold a hand and be one of two hundred (`GENS`).
export const NORD = 0, SUD = 1
export const INDIGO = 0x3a4a78, BRIQUE = 0xa5482c, NEUTRE = 0x6b6460
const bleu = { main: 0x43557f, band: 0x232c4c, under: 0xeee6d2, sash: 0x8fa3b8, legs: 0x2c3040 }
const roux = { main: 0x9c4a2e, band: 0x4a2318, under: 0xf4e8d2, sash: 0x3f5a6b, legs: 0x3a2c2a }
const h = (age, trade, more) => ({ sex: 'h', age, trade, motif: null, ...more }), f = (age, trade, more) => ({ sex: 'f', age, trade, motif: null, ...more })
const hair = (cut, color, fringe, more) => ({ cut, color, ...(fringe && { fringe }), ...more })
const nuance = (tones, more) => ({ ...tones, ...more })

// ---- What the workshop does not have on its shelves
// The coat of Oren, inside out: the lining outside, every seam showing, and the
// two pockets hanging out like tongues. Nobody tells him.
const DOUBLURE = 0xb9a98c, FIL = 0xe9dfc4, POCHE = 0xd8cba8
function manteauAlEnvers(m, B) {
  const o = { c: DOUBLURE, lining: 0x2f2747, trim: FIL }
  V.vest(m, B, { ...o, low: 1000, open: 66, out: 30 })
  V.tail(m, B, 'skirtB', 0.95, TAU - 0.95, () => 560, { ...o, over: 40, from: 1010, flare: 44, cols: 46, rows: 20, whole: true })
  // Seams: two ridges side by side, stitched, where a tailor hides them.
  const couture = (points, r = 3.6) => { for (const s of [-1, 1]) cord(m, points.map((p) => add(p, [s * 3.4, 0, 0])), r, { n: 34, sides: 5, c: (t) => (Math.floor(t * 46) % 3 ? FIL : blend(FIL, 0x6a4a34, 0.6)), kind: CLOTH, bone: B.torsoBone, twist: 0 }) }
  for (const a of [PI, 2.05, -2.05]) couture(array(8, (i) => B.at(a, mix(1425, 1012, i / 7), 35 + 3 * sin(i))))
  for (const s of [-1, 1]) couture(array(6, (i) => B.at(s * mix(1.2, 2.4, i / 5), mix(1400, 1436, i / 5), 26)), 3)
  // The pockets: a bag of pale cloth, sewn at the top only.
  for (const s of [-1, 1]) {
    const P = B.at(s * 1.12, 1008, 76), N = [s * sin(1.12), 0, cos(1.12)], X = [cos(1.12), 0, -s * sin(1.12)], at = (u, t, d) => add(add(add(P, X, u * (46 + 12 * sin(PI * t) - 6 * t)), N, d * sin(PI * clamp(t * 0.9 + 0.08)) + 10 * t), [0, -132 * t, 0])
    m.grid(12, 16, (i, j) => { const t = j / 11, a = (i / 16) * TAU, fond = 1 - Math.max(0, (t - 0.8) / 0.2) ** 2 * 0.55; return { p: at(cos(a) * fond, t, 15 * sin(a)), c: blend(POCHE, 0x8a7350, 0.24 * t + (i % 8 === 0 ? 0.35 : 0)), kind: CLOTH, bone: V.only('waist'), dir: [0, -1, 0] } }, { loop: true })
    couture([at(-1.02, 0.02, 0), at(0, 0.03, 13), at(1.02, 0.02, 0)], 3)
  }
}
// A rope of each camp around the belly of Yahei: he belongs to both of them.
function deuxCordes(m, B) {
  V.tie(m, B, 1062, 27, 8.5, blend(INDIGO, 0xffffff, 0.22))
  V.tie(m, B, 1086, 28, 8.5, blend(BRIQUE, 0xffffff, 0.2))
  for (const [a, c, l] of [[0.5, blend(INDIGO, 0xffffff, 0.22), 210], [-0.42, blend(BRIQUE, 0xffffff, 0.2), 170]]) {
    const P = B.at(a, 1072, 36)
    V.ball(m, P, 15, c)
    cord(m, [P, add(P, [6, -60, 12]), add(P, [2, -l, 14])], (t) => (t > 0.93 ? 10 : 7.6), { n: 18, sides: 7, c, bone: V.only('waist'), twist: 9 })
  }
}
const crayon = (m, H, face) => { const y = face.eye.y + 11; cord(m, [[-103, y + 26, -44], [-103, y + 15, 14], [-92, y + 6, 66]], (t) => (t > 0.93 ? 3.8 * (1 - (t - 0.93) * 12) : 3.8), { n: 24, sides: 6, c: (t) => (t < 0.07 ? 0xc46a5a : t > 0.95 ? 0x2a2433 : t > 0.89 ? 0xe6cfa0 : 0xc99a2e), kind: LEATHER, twist: 0 }) }
// The scarf that was never rinsed left its colour on everything it touched.
function deteint(m, B) {
  const tache = blend(INDIGO, 0xd8dcec, 0.3)
  V.scarf(m, B, { c: 0x26346b, dark: 0x141c44, r: 27, y: 1428, ends: [{ points: [B.at(0.36, 1418, 34), B.at(0.4, 1330, 46), B.at(0.42, 1190, 44)], width: 74, sway: 0.4 }] })
  for (const [a, y, r] of [[0.78, 1270, 30], [0.12, 1205, 20], [-0.34, 1310, 26], [-0.5, 1210, 14]]) m.grid(4, 13, (i, j) => { const q = (i / 12) * TAU, k = (j / 3) * r * (1 + 0.22 * sin(q * 3 + y)); return { p: B.at(a + (k * cos(q)) / 150, y + k * sin(q) * 1.15, 31 - 2 * (j / 3)), c: tache, kind: CLOTH, bone: B.torsoBone(B.at(a, y, 20)), dir: [0, -1, 0] } })
}

// ---- Seen from close up
const people = {
  dame: ['La dame à la rame', f(66, 'batelier', { bulk: 'mince', tones: nuance(bleu, { main: 0x50617c }), skin: 3, eyes: 'gris', hair: hair('chignon', 'gris', 'aucune'), hat: null, extras: ['écharpe', 'poignets'], wear: { legs: 'hakama' }, tall: 0.94, glasses: false })],
  okatsu: ['Okatsu', f(58, 'tisserand', { bulk: 'normal', tones: nuance(bleu, { main: 0x6d7894 }), skin: 1, eyes: 'bleu', hair: hair('bas', 'cendre', 'aucune'), hat: null, wear: { extras: ['tablier', 'poignets'] }, tall: 1.03, glasses: false }), { wear: deteint }],
  magoichi: ['Magoichi', h(63, 'forgeron', { bulk: 'costaud', tones: roux, skin: 3, eyes: 'brun', hair: hair('ras', 'gris', 'aucune', { beard: 'barbe' }), hat: null, extras: ['cuir', 'bourse'], tall: 1.08, glasses: false })],
  yahei: ['Yahei', h(47, 'lettré', { bulk: 'mince', tones: 'mousse', skin: 1, eyes: 'sarcelle', hair: hair('court', 'châtain', 'balayee', { beard: 'moustache', recede: 0.4 }), hat: null, extras: ['gilet'], tall: 0.98, glasses: false }), { wear: deuxCordes, comb: crayon }],
  chika: ['Chika', f(27, 'charpentier', { bulk: 'sportif', tones: roux, skin: 2, eyes: 'ambre', hair: hair('queue', 'roux', 'epis'), hat: 'bandeau', extras: ['poignets'], freckles: true })],
  sakubei: ['Sakubei', h(31, 'charpentier', { bulk: 'rond', tones: bleu, skin: 1, eyes: 'vert', hair: hair('boucles', 'brun', 'aucune', { beard: null }), hat: null, extras: ['outils', 'bavette'], tall: 0.96 })],
  tomezo: ['Tomezo', h(54, 'porteur', { bulk: 'costaud', tones: nuance(roux, { main: 0x7d4a33 }), skin: 2, eyes: 'gris', hair: hair('court', 'cendre', 'epis', { beard: 'longue' }), hat: null, extras: ['gilet', 'poignets'], tall: 1.06, glasses: false, look: { age: 0.6 } })],
  jihei: ['Jihei', h(69, 'ancien', { bulk: 'frêle', tones: nuance(roux, { main: 0xa8674a }), skin: 2, eyes: 'violet', hair: hair('couronne', 'blanc', 'aucune', { beard: 'bouc' }), hat: null, extras: ['écharpe'], tall: 0.95, glasses: false })],
  osan: ['Osan', f(49, 'paysan', { bulk: 'rond', tones: nuance(bleu, { main: 0x5b6a94 }), skin: 2, eyes: 'brun', hair: hair('chignon', 'brun', 'droite'), hat: 'fichu', extras: ['tablier', 'bourse'], tall: 0.94, glasses: false })],
  // The same boy as in the villages, drawn with the same dice.
  oren: ['Oren', h(17, 'candidat', { graine: 'oren', bulk: 'mince', tones: 'iris', skin: 3, eyes: 'violet', hair: hair('epis', 'cendre', 'balayee'), wear: { extras: [] } }), { wear: manteauAlEnvers }],
}
// The lake kept Takeru's right boot this afternoon. He wears everything else the
// same: what the workshop lays below that knee shrinks to one point inside it
// (the pieces are counted before they are cast), and there is a shin, and a sock
// that has seen the bottom.
const MOUILLE = 0xc9bd9c, SECHE = 0x9a8f74
function sans(m, dehors, coud) {
  const { piece, point } = m, serre = function (o) { return point.call(this, dehors(o.p) ? { ...o, p: dehors(o.p) } : o) }
  m.piece = function (count, make) { return piece.call(this, count, () => { const avant = this.point; this.point = serre; make(); avant === point ? delete this.point : (this.point = avant) }) }
  const r = coud()
  delete m.piece
  return r
}
function uneBotte() {
  const { wear } = takeru, s = -1
  return { ...takeru, id: 'guerre.crue.takeru', wear(m, B) {
    const genou = [s * B.legX, 420, 0], bras = sans(m, (p) => p[0] * s > 20 && p[1] < 338 && genou, () => wear.call(this, m, B))
    V.shank(m, B, s, { c: takeru.look.skin, from: 380 })
    // A sock has no sole.
    sans(m, (p) => p[1] < 15 && p[0] * s > 20 && [s * B.legX, 40, 0], () => foot(m, B, s, { upper: MOUILLE, sole: MOUILLE, strap: MOUILLE }))
    // It has slipped down to the ankle: folds, one on the other.
    const jambe = V.calf(B, s)
    for (const [y, r, c] of [[104, 11, SECHE], [122, 12, MOUILLE], [141, 12, blend(MOUILLE, SECHE, 0.35)], [159, 9, MOUILLE]]) cord(m, array(13, (i) => jambe(i / 12, y + 5 * sin(i * 1.9 + y), 7)), r, { n: 26, sides: 7, c, kind: CLOTH, bone: V.only('shinR'), twist: 0, close: false })
    return bras
  } }
}
const des = (text) => [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)
function coupe(id) {
  const [, { graine, ...words }, plus = {}] = people[id], p = tailor({ id: 'guerre.crue.' + id, ...words, seed: des(graine ?? 'guerre.crue.' + id) }), { wear, comb } = p
  // `wear` gives back where the hands are: without it the fingers stay on the ground.
  if (plus.wear) p.wear = function (m, B) { const mains = wear.call(this, m, B); plus.wear(m, B); return mains }
  if (plus.comb) p.comb = function (m, H) { comb.call(this, m, H), plus.comb(m, H, this.face) }
  return p
}
const cousus = {}
export const taille = (id) => (cousus[id] ??= embodied(coupe(id)))
// Nobody is cut before somebody has to be drawn.
registerLooks(Object.fromEntries(Object.keys(people).map((id) => ['guerre.crue.' + id, (parent, mat, options) => taille(id)(parent, mat, options)])))
const takeruMouille = () => (cousus.takeru ??= embodied(uneBotte()))
registerLooks({ 'guerre.crue.takeru': (parent, mat, options) => takeruMouille()(parent, mat, options) })
const METIERS = { dame: 'Passeuse du vieux gué', okatsu: 'Teinturière, mène l’indigo', magoichi: 'Briquetier, mène la brique', yahei: 'Garde-mire', chika: 'Scieuse, brique', sakubei: 'Scieur, indigo', tomezo: 'Bûcheron, brique', jihei: 'Veilleur de nuit, brique', osan: 'Rue du Four, indigo', oren: 'Tambour de la brique' }
const CAMP = { dame: 0, okatsu: 0, sakubei: 0, osan: 0, magoichi: 1, chika: 1, tomezo: 1, jihei: 1, oren: 1 }
// What `t.dis`, `t.crie` and `compagnon` want: a name, a trade, a body, a colour.
// `person` is the model `double` builds; it is cut the first time somebody asks.
export const ROLES = Object.fromEntries(Object.entries(people).map(([id, [name]], i) => [id, { name, toString: () => name, get person() { return taille(id).person }, look: 'guerre.crue.' + id, kind: 4, seed: 7, role: METIERS[id], body: { look: 'guerre.crue.' + id, kind: 3 + (i % 5), seed: 11 + i * 7 }, color: [INDIGO, BRIQUE][CAMP[id]] ?? NEUTRE }]))
// From the wave on, wherever the camera can see his feet: `double(t, TAKERU, …)`.
// The same name as in the book: only his feet are different. The drawings of the
// tests cut nobody, and know him under his old look.
export const TAKERU = { name: 'takeru', toString: () => 'takeru', get person() { return takeruMouille().person }, get look() { return typeof document === 'undefined' ? 'takeru' : 'guerre.crue.takeru' }, body: { look: 'guerre.crue.takeru' }, color: 0xe8962e }
export const LES_HUIT = ['yahei', 'chika', 'sakubei', 'jihei', 'osan', 'tomezo', 'okatsu', 'magoichi']

// ---- Seen in the crowd: the same colours, on a body of the army
export const GENS = {
  dame: { camp: NORD, body: 7, kit: 'rame', nom: 'La dame à la rame', size: 0.95, extra: ['foulard'], habits: { haut: 0x50617c, bas: 0x2c3040, cheveux: 0x7d7a76, peau: 0xc98f68 } },
  okatsu: { camp: NORD, body: 5, kit: 'libre', nom: 'Okatsu', size: 1.02, extra: ['foulard'], couleur: 0x26346b, habits: { haut: 0x6d7894, bas: 0x2c3040, cheveux: 0x7d7a76, peau: 0xf0c4a0 } },
  magoichi: { camp: SUD, body: 2, kit: 'libre', nom: 'Magoichi', size: 1.09, extra: ['ceinture'], habits: { haut: 0x9c4a2e, bas: 0x3a2c2a, cheveux: 0x6d6862, peau: 0xc98f68 } },
  yahei: { camp: 2, body: 6, kit: 'baton', nom: 'Yahei', size: 0.98, extra: ['ceinture'], couleur: 0x647a4a, habits: { haut: 0x647a4a, bas: 0x3e3b30, cheveux: 0x4a3426, peau: 0xf0c4a0 } },
  chika: { camp: SUD, body: 5, kit: 'libre', nom: 'Chika', size: 0.96, extra: ['foulard', 'ceinture'], habits: { haut: 0xa8573a, bas: 0x3a2c2a, cheveux: 0x7a3a20, peau: 0xe0ac84 } },
  sakubei: { camp: NORD, body: 1, kit: 'libre', nom: 'Sakubei', size: 0.97, extra: ['foulard', 'ceinture'], habits: { haut: 0x43557f, bas: 0x2c3040, cheveux: 0x33261f, peau: 0xf0c4a0 } },
  tomezo: { camp: SUD, body: 2, kit: 'hachoir', nom: 'Tomezo', size: 1.07, extra: ['ceinture'], habits: { haut: 0x7d4a33, bas: 0x3a2c2a, cheveux: 0x6d6862, peau: 0xe0ac84 } },
  jihei: { camp: SUD, body: 7, kit: 'lampe', nom: 'Jihei', size: 0.95, extra: ['foulard'], habits: { haut: 0xa8674a, bas: 0x4a3a30, cheveux: 0x7d7a76, peau: 0xe0ac84 } },
  osan: { camp: NORD, body: 5, kit: 'libre', nom: 'Osan', size: 0.94, extra: ['foulard', 'ceinture'], habits: { haut: 0x5b6a94, bas: 0x2c3040, cheveux: 0x33261f, peau: 0xe0ac84 } },
}
// Cut once more for the crowd, from the same words: Yahei by his post is the Yahei
// of the films. Only builds and clothes the gestures of the soldiers can carry.
const porte = (top, sleeve, legs, feet, ...extras) => ({ top, sleeve, legs, feet, extras })
const TENUES = {
  dame: porte('veste', 'courte', 'ample', 'sandales', 'poignets'), okatsu: porte('veste', 'courte', 'ample', 'tabi', 'tablier', 'poignets'),
  magoichi: porte('gilet', 'aucune', 'bouffant', 'bottes', 'cuir', 'poignets'), yahei: porte('gilet', 'serrée', 'ample', 'tabi', 'bourse'),
  chika: porte('gilet', 'courte', 'bouffant', 'tabi', 'poignets'), sakubei: porte('gilet', 'courte', 'bouffant', 'tabi', 'bavette'),
  tomezo: porte('gilet', 'courte', 'bouffant', 'sandales', 'poignets', 'bourse'), jihei: porte('veste', 'courte', 'ample', 'tabi', 'bourse'),
  osan: porte('veste', 'courte', 'court', 'sandales', 'tablier', 'bourse'),
}
const CARRURE = { 'h mince': 'normal', 'h frêle': 'normal', 'f rond': 'normal' }
// The crowd dyes its hair with a number: a word there gives black to everybody.
const CHEVEUX = { brun: 0x4a2f28, châtain: 0x74492f, roux: 0xa24f2c, cendre: 0x8d8375, gris: 0xa6a4a6, blanc: 0xe6e2da }
const CORPS = Object.fromEntries(Object.entries(TENUES).map(([id, wear]) => {
  const { trade, extras, hat, ...spec } = people[id][1]
  return [id, nomme({ id: 'crue.' + id, ...spec, bulk: CARRURE[spec.sex + ' ' + spec.bulk] ?? spec.bulk, hair: { ...spec.hair, color: CHEVEUX[spec.hair.color] }, wear, hat: hat === 'bandeau' ? hat : null }, GENS[id].body)]
}))
// For the card of a phase: they are cut before it starts.
export const NOMMES = Object.values(CORPS)
export function quelqu_un(t, qui, x, z, yaw, more = {}) {
  const { camp, body: secours, kit, nom, size, extra, couleur, habits } = GENS[qui], body = CORPS[qui], neuf = body !== secours
  const g = t.b.recrute({ camp, ...horsTronc(x, z), yaw, kit, body, nom, size: neuf ? 1 : size, extra, habits: neuf ? {} : habits, ...(couleur && { couleur }), ...more })
  g.etat = 'garde'
  g.qui = qui
  return g
}
// The ordinary people: who wears what at thirty metres (§ 2). One in twelve
// carries something silly.
const DROLES = [['seau'], ['couvercle'], ['porte']]
export function soldat(t, camp, i, x, z, yaw, more = {}) {
  const k = (n) => (i * 7 + n * 3 + camp * 5) % 10, drole = i % 12 === 5
  const kit = drole ? (Math.floor(i / 12) % 3 ? 'libre' : 'seau') : camp === NORD ? (k(1) < 6 ? 'lance' : k(1) < 8 ? 'baton' : 'faux') : k(1) < 4 ? 'baton' : k(1) < 7 ? 'maillet' : 'lance'
  // Bodies 0, 1, 3, 4, 5, 7 have a hat of straw, 2 and 6 have none.
  const body = camp === NORD ? (k(2) < 7 ? [0, 3, 7, 4, 1, 5, 3][k(2)] : [2, 6, 2][k(2) - 7]) : [2, 6, 2, 6, 1, 6, 2, 5, 6, 2][k(2)]
  const g = t.b.recrute({ camp, ...horsTronc(x, z), yaw, kit, body, size: 0.94 + 0.013 * k(4), couleur: camp === NORD ? 0x2f3f74 : 0xb0532f, extra: ['foulard', ...(drole ? DROLES[Math.floor(i / 12) % 3] : camp === SUD && k(3) < 3 ? ['couvercle'] : []), ...(camp === SUD && k(3) > 4 ? ['ceinture'] : [])], ...more })
  return g
}
// Those who came behind with the pots: cooks, carters, families.
export function civil(t, camp, i, x, z, yaw, more = {}) {
  const g = t.b.recrute({ camp, ...horsTronc(x, z), yaw, kit: ['libre', 'seau', 'libre', 'lampe'][i % 4], body: [4, 5, 0, 3, 1, 7][i % 6], size: 0.9 + 0.014 * (i % 9), extra: i % 3 ? [] : ['foulard'], ...more })
  g.etat = 'garde'
  g.civil = true
  return g
}
export const essaie = () => Object.keys(people).map(coupe)
