import { acte } from '../theatre.js'
import { double, pose, DEBOUT, LIBRE } from '../double.js'
import { bandes } from '../armee/bande.js'
import { tambour } from '../armee/decor.js'
import { ROLES } from '../crue/gens.js'
import { vrai } from '../crue/aube.js'
import { nao } from '../../cast/nao.js'
import { CORPS, MAIGRE, quelqu_un } from './gens.js'
import { LIRE } from './bras.js'
import { REVENANTS } from './mains.js'
import { CEUX, APPELLENT } from './paix.js'
import { BANNIERE, TRENTE, QUI } from './trente.js'
import { BALAIE } from './enchante.js'
import { amis, clamp, lisse, loin, mix, xy } from './amis.js'
import { balai, gourde, hachoir, hampe, pansement } from './objets.js'
import { ENROULE, HERBE } from './herbe.js'
import { NOTRE, RONDES } from './rondes.js'
import { NORD, SUD, OUEST, W, cap, ici, libre, local, monte, oeil, plans, soldat } from './lieu.js'

// Seventh moment. In a line there is always somebody who wins, so the ends have been
// tied: forty rings of ten, each holding a cloth, each saying the name of whoever stands
// on their right. We have no voice left. First, by the hand, those who cannot find their
// ring in the dark: their eyes know. Then our own ring, where one question comes back
// faster and faster: somebody has said my name, and whose do I say?
const { hypot, sin, cos, min, max, abs, floor, exp, PI, atan2 } = Math
export const PAS = PI / 5
const DEHORS = 2.27, TENU = 3.4, LIMITE = 85, wrap = (a) => atan2(sin(a), cos(a))
// Ten people round a ring, from the south towards the east: the next one is on our right.
export const place = (r, a, l = DEHORS) => ({ x: r.x + l * sin(a), z: r.z + l * cos(a), yaw: a })
export const NOTRES = [...Array(10)].map((_, i) => place(NOTRE, (i - 1) * PAS))
export const MAT = [-4.4, 41]
const TAKERU = 0, NOUS = 1, NAO = 2, KAEDE = 4, OREN = 5, TOKUE = 6, GOMBEI = 7
const FUT = { x: 2.42, z: 42.3 }, PRES = { x: 0.2, z: 50.4 }

// ---- What a body does in a ring: a hand on each side, and a face for each
const RONDE = (c = 0) => pose(DEBOUT, {
  hanches: [0, 0.03, 0, 0, 0.1 * c, 0], torse: [-0.05, 0.2 * c, 0], tete: [0.02, 0.55 * c, 0],
  g: [-0.4, 0.05, -0.2, -0.7, -0.7, 0.5, 0, 0.1, 0.6], d: [0.4, 0.05, -0.2, 0.7, -0.7, 0.5, 0, 0.1, 0.6],
})
export const RONDES_ = { '-1': RONDE(-1), 0: RONDE(0), 1: RONDE(1) }
// The left sleeve is up, and the elbow turned to whoever stands there.
const COUDE = pose(RONDE(0.6), { g: [-0.27, 0.36, -0.27, -0.95, 0.1, 0.1, 0.4, 0.05, 0.3], tete: [-0.12, 0.6, 0] })
const LISANT = pose(RONDE(-0.7), { hanches: [0, 0.08, -0.05, -0.16, -0.15, 0], torse: [-0.2, -0.2, 0], tete: [-0.22, -0.4, 0.06] })
const MUETTE = pose(DEBOUT, { torse: [-0.08, 0, 0], tete: [0.12, 0, 0], d: [0.09, 0.44, -0.22, 0.9, -0.5, 0.2, 0, 0.3, 0.2] })
const LEVE = pose(RONDE(-1), { torse: [0.02, -0.5, 0], tete: [0.02, -0.5, 0], d: [0.34, 0.62, -0.05, 0.9, -0.2, 0.4, 0, 0, 1] })
const TAPE = pose(RONDE(-1), { hanches: [0, 0.08, -0.03, -0.12, -0.3, 0], torse: [-0.16, -0.55, 0], tete: [-0.06, -0.5, 0], d: [0.3, 0.2, -0.45, 0.9, -0.3, 0.3, 0, 0.1, 1] })
const PANSE = pose(DEBOUT, { hanches: [0, 0.14, -0.02, -0.22, 0, 0], torse: [-0.22, 0, 0], tete: [-0.06, 0, 0], g: [-0.12, 0.2, -0.42, -0.9, -0.4, 0.2, 0, 0.2, 0.7], d: [0.13, 0.24, -0.42, 0.9, -0.4, 0.2, 0, 0.2, 0.8] })
const OUVERTS = 'assis.ouvert'

// ---- People who only have a place in a ring, and the name one paints there
export const AUTRES = ['Oharu', 'Naokichi', 'Yoshie', 'Zenbei', 'Toshie', 'Seibei', 'Takeno', 'Kanzo', 'Shizue', 'Yasuzo', 'Katsue', 'Isaku', 'Isoe', 'Genroku', 'Natsue', 'Shokichi', 'Kayo', 'Tokuzo', 'Sakie', 'Yonezo', 'Teruyo', 'Santaro', 'Yasue', 'Chozo', 'Misue', 'Fusakichi', 'Shigeno', 'Toramatsu', 'Itsue', 'Yasohachi', 'Tsuruyo', 'Kikuyo', 'Umeyo', 'Hisayo', 'Sueno', 'Matsue', 'Kinuyo']
// Those who cannot find it. `ronde`: where they belong; `de`: where they are.
const PERDUS = {
  suekichi: { nom: 'Suekichi', de: [14.8, 83.5], ronde: [-4.7, 66.5], prend: 'Une main. Elle est propre, dites donc.', rentre: [['Sa ronde', 'Suekichi ! On t’a gardé un coin !'], ['Suekichi', 'C’est toujours les coins qu’on oublie.']] },
  wahei: { nom: 'Wahei', de: [-14.8, 76.6], ronde: [4.7, 60], prend: 'Je vous suis. À reculons, ça ne vous gêne pas ?', rentre: [['Wahei', 'Tiens. C’était derrière moi.'], ['Sa ronde', 'Ça fait une heure que c’est derrière toi.']] },
  kumeji: { nom: 'Kumeji', de: [-21.6, 90.5], ronde: [-11.4, 80], prend: 'C’était vous, au bout ?', rentre: [['Sa ronde', 'Alors, Kumeji ? Qu’est-ce que tu as pris ?'], ['Kumeji', 'Quelqu’un.', { mood: 'joie' }]] },
  eizo: { nom: 'Eizo', de: [21.6, 83.5], ronde: [11.4, 94], prend: 'Eizo, veilleur de nuit. Je fais ma ronde.', rentre: [['Sa ronde', 'La ronde, c’est ici !'], ['Eizo', 'Elle est plus petite que la mienne.']] },
}
const BLANC = { de: [-49, 92], ronde: [-25, 94] }
const FEMMES = ['ranko', 'chika'], NOMS_VRAIS = { tetsuzo: 'Tetsuzô', ranko: 'Ranko', kumeji: 'Kumeji', wahei: 'Wahei', suekichi: 'Suekichi', chika: 'Chika', sakubei: 'Sakubei' }

const TRACES = ['Une seconde. Il y a une trace.', 'Là aussi. Vous permettez ?', 'Qui a fait celle-ci ? Un enfant ?', 'Bon. La dernière.']
const TIRE = ['Pas par là, je crois. Je ne sais pas pourquoi.', 'Vous tirez. Quelque chose tire de l’autre côté.', 'C’est votre main qui est partie, ou la mienne ?', 'Je regardais ailleurs. Je ne pouvais pas faire autrement.']
const COURT = ['Doucement. Je ne sais déjà pas où je vais.', 'Vous courez bien. Sans moi.', 'Partez devant. Je me retrouverai.']
const VAIN = [['nao', 'Je n’ai rien vu passer.', { mood: 'doute' }], ['rino', 'Et moi, qui m’appelle ?', { mood: 'peur' }]], VAIN_G = [['takeru', 'Et moi ?', { mood: 'peur' }], ['Magoichi', 'Ça n’est pas arrivé jusqu’ici.']]
const REGLE = [['Isokichi', 'J’attendais qu’on m’appelle. C’est la règle.'], ['Magoichi', 'On reprend. J’ai la main dessus, je ne bouge pas.'], ['kaede', 'Encore. On n’a pas le choix, elle non plus.', { mood: 'calme' }]]
const TROP_TOT = [['takeru', 'Attends. Je ne t’ai pas encore dit.', { mood: 'doute' }], ['nao', 'Pas encore. Quand on t’appelle.', { mood: 'calme' }]]
// Whose name each of them says, on their right.
const TOUR = { 2: ['nao', 'Rinô !', { mood: 'joie' }], 3: ['rino', 'Kaede.', { mood: 'calme' }], 4: ['kaede', 'Oren, Oren.', { mood: 'ruse' }], 5: ['oren', 'Tokue, pardon.', { mood: 'calme' }], 6: ['Tokue', 'Gombei !'], 7: ['Gombei', 'Isokichi, à l’heure.'], 8: ['Isokichi', 'Magoichi.'], 9: ['Magoichi', 'Takeru.'] }

// ---- The passages. `de`: who has said our name; `vers`: whom we have to call.
const PASSAGES = [
  { id: 'essai', appels: [{ s: 0.8, de: TAKERU, vers: NAO, fen: 7 }, { s: 3, de: TAKERU, vers: NAO, fen: 2.6, apres: true }] },
  { id: 'oren', appels: [{ s: 2.4, de: KAEDE, vers: OREN, fois: 2, fen: 7, muet: 'Regarde Oren. Deux fois.' }] },
  { id: 'onde', appels: [{ s: 1.3, de: TAKERU, vers: NAO, fen: 1.7 }, { s: 4.3, de: TAKERU, vers: NAO, fen: 1.6 }, { s: 7.3, de: TAKERU, vers: NAO, fen: 1.5 }], onde: { de: [W.x, W.z], bat: 9 } },
  { id: 'echo', appels: [{ s: 2.5, de: NAO, vers: TAKERU, fen: 1.9 }, { s: 4.8, de: NAO, vers: TAKERU, fen: 1.6 }, { s: 6.8, de: TAKERU, vers: NAO, fen: 1.6 }, { s: 8.5, de: NAO, vers: TAKERU, fen: 1.4 }], onde: { de: [18, -60], bat: 9.9, echo: true } },
  { id: 'tokue', appels: [{ s: 2.4, de: TAKERU, vers: NAO, fen: 1.5 }, { s: 4.8, de: GOMBEI, vers: TOKUE, fois: 2, fen: 5.6, muet: 'Tokue a lâché. Elle est en face de toi.' }], onde: { de: [-20, -62], bat: 11.6, echo: true } },
]
const TEMPO = 0.35

export default acte({ sur: 'La bataille des noms', nom: 'Au douzième', heure: 2, gens: Object.values(CORPS) }, (t, ctx) => {
  const { b, run, son, ui } = t, S = monte(t, { tambour: false }), h = t.hasard, mat = ctx.game?.celMat, flags = ctx.save?.flags ?? {}, moiNom = ctx.save?.name || 'Toi'
  const memoire = (run.ronde_ ??= { acte: 'egares', la: [] })
  if (!t.essai) Object.assign(memoire, { acte: 'egares', la: [] }), (run.egares = 0)
  if (memoire.acte === 'egares') memoire.la = [], (run.egares = 0), delete run.douze
  S.loi.coups = 11
  S.fort = 0
  const tous = [], dits = new Set(), dune = (c, fn) => { if (!dits.has(c)) dits.add(c), fn() }

  // ---- Who is missing: three who always are, and whoever was given the wrong name
  const faux = Object.fromEntries((run.faux ?? []).map((q) => q.split(':')).filter(([id]) => NOMS_VRAIS[id]))
  const X = Object.keys(faux).find((id) => !PERDUS[id])
  const manque = ['suekichi', 'wahei', 'kumeji', X ?? 'eizo']
  const fiche = (id) => PERDUS[id] ?? {
    nom: NOMS_VRAIS[id], de: PERDUS.eizo.de, ronde: PERDUS.eizo.ronde, prend: null,
    rentre: [['Sa ronde', `${NOMS_VRAIS[id]} ! ${NOMS_VRAIS[id]} !`], [NOMS_VRAIS[id], `Ah non, ${FEMMES.includes(id) ? 'désolée' : 'désolé'}.`], [NOMS_VRAIS[id], 'Attendez, redites ?', { mood: 'peine' }]],
  }
  const quelle = ([x, z]) => RONDES.findIndex((r) => r.x === x && r.z === z)
  const vide = new Map() // ring -> whoever is missing there
  for (const id of manque) vide.set(quelle(fiche(id).ronde), id)
  vide.set(quelle(BLANC.ronde), 'blanc')

  // ---- Three hundred and ninety people. Those we know stand near us, two in each ring.
  const la = run.paix?.la ?? ['sakubei', 'gombei', 'masue', 'kimie'], tenus = run.trente?.tenus ?? ['Kuni', 'Matsuzo', 'Otane', 'Ginzo', 'Komako', 'Kakichi']
  const connus = []
  for (const id of ['ranko', 'tetsuzo']) if (!manque.includes(id)) connus.push({ nom: NOMS_VRAIS[id], id })
  for (const id of la) for (const d of [CEUX[id], APPELLENT[id]]) if (d && d.nom !== 'Gombei' && !manque.includes(d.nom.toLowerCase())) connus.push({ nom: d.affiche ?? d.nom, d })
  for (const nom of [...tenus, ...(run.kenta || run.trente?.kenta ? ['Kenta'] : []), 'Toyo']) if (QUI[nom] && !connus.some((c) => c.nom === nom)) connus.push({ nom })
  const proches = RONDES.map((r, i) => ({ i, d: loin(r, NOTRE) })).sort((p, q) => p.d - q.d).map((o) => o.i), siege = new Map()
  // In the two nearest rings, on the far side: that is where a lens can see their faces.
  connus.forEach((c, k) => { const i = proches[floor(k / 2) % proches.length], j = RONDES[i].x > 0 ? [9, 1][k % 2] : [1, 9][k % 2]; siege.set(i + ':' + j, c) })
  const rondes = RONDES.map((r, i) => ({ ...r, i, gens: [], noms: [], manque: vide.get(i) ?? null, trou: null, passe: false }))
  const assied_ = (f, a, vite = 1) => { f.yaw = a; f.vx = f.vz = 0; b.joue(f, 'ronde.repos', { fade: 0.3, tenir: true, vite: vite * (0.75 + 0.5 * f.grain) }) }
  const met = (c, x, z, yaw, camp) => {
    if (c.id) return quelqu_un(t, c.id, ...xy(x, z), yaw, { kit: 'libre' })
    if (c.d) { const { affiche, syl, cri, par, geste, ...d } = c.d; return b.recrute({ ...ici(x, z), yaw, ...d, kit: 'libre' }) }
    const n = TRENTE.indexOf(c.nom), habits = c.nom === 'Toyo' ? { size: 0.88, extra: ['foulard', 'ceinture'], habits: { haut: 0x7a6f8c, bas: 0x4a4356, cheveux: 0xe9e4d8, peau: 0xe6b894 } } : c.nom === 'Kenta' ? { size: 1, habits: { haut: 0x5f7196, bas: 0x3f4650, cheveux: 0x2b201b, peau: 0xe6b894 } } : {}
    return soldat(t, n & 1, 180 + n, x, z, yaw, { kit: 'libre', body: QUI[c.nom][1][n % QUI[c.nom][1].length], nom: c.nom, ...habits })
  }
  let num = 0, prenom = 0
  for (const r of rondes) for (let j = 0; j < 10; j++) {
    const p = place(r, j * PAS), c = siege.get(r.i + ':' + j)
    // The empty place looks at the road: whoever comes back finds it without going round.
    if (r.manque && j === 0) { r.trou = p; r.noms.push(r.manque === 'blanc' ? '' : fiche(r.manque).nom); continue }
    const f = c ? met(c, p.x, p.z, p.yaw) : soldat(t, num & 1, floor(num / 2) % 150, p.x, p.z, p.yaw, { kit: 'libre' })
    if (!c) num++
    S.loi.inscrit(f, c?.nom ?? '')
    Object.assign(f, { etat: 'scene', solide: false, dit: 1e9, vedette: !!c, place: p })
    r.noms.push(c?.nom ?? AUTRES[prenom++ % AUTRES.length])
    r.gens.push(f), tous.push(f)
    // A third of them are still walking the last steps.
    const tard = !t.essai && !c && h() < 0.3, a = p.yaw + 0.5 * (h() - 0.5), l = 1.6 + 3.2 * h()
    if (tard) { const q = place(r, a, DEHORS + l); if (libre(q.x, q.z)) { Object.assign(f.p, ici(q.x, q.z)); b.pose(f); f.but = { ...ici(p.x, p.z), yaw: p.yaw, pace: 1.1 + 0.7 * h(), stop: 0.06, arrive: () => { f.but = null; Object.assign(f.p, ici(p.x, p.z)); assied_(f, p.yaw) } }; continue } }
    assied_(f, p.yaw)
  }
  const B = S.g ? bandes(S.g, mat, RONDES.length + 1) : null
  if (B) {
    t.props.add(B)
    for (const r of rondes) B.rond(r.i, { x: r.x, y: 0.93, z: r.z, r: 2.06, a: -PAS / 2, creux: 0.03 }), B.ecris(r.i, r.noms)
    B.rond(RONDES.length, { x: NOTRE.x, y: 0, z: NOTRE.z, r: 2.06, a: 1, sol: true })
  }
  // A lamp on the ground in the middle of each: low while somebody is missing.
  for (const r of rondes) r.lampe = t.lanterne({ sorte: 1, ...ici(r.x, r.z), taille: 0.85, feu: r.manque ? 0.3 : 1, force: 0.75, rang: r.manque ? 0.6 : 1 })
  const chez = t.lanterne({ sorte: 1, ...ici(NOTRE.x, NOTRE.z), taille: 0.9, feu: 1, force: 1, rang: 0.4 })

  // ---- Our ring, not tied yet
  const depart = { x: 0.15, z: 47.6, yaw: NORD }
  const A = amis(t, ctx, tous, { depart, ou: { rino: { x: 0.1, z: 46.1, yaw: SUD }, kaede: { x: 1.5, z: 48.6, yaw: SUD }, takeru: { x: -1.7, z: 47.2, yaw: SUD } } }), { H, moi, C } = A
  for (const c of A.eux) c.occupe = 'ronde', c.couleur.met(true, true)
  const N = double(t, { id: 'nao', name: 'nao', look: 'nao', person: nao }, ...xy(0.9, -1.6), SUD)
  // His coat is inside out since the valley, if that is how it ended.
  const O = flags['vallee.apres'] === 'manteau' && t.vu && typeof document !== 'undefined' ? vrai(t, ROLES.oren, ...xy(7.5, 41)) : double(t, 'oren', ...xy(7.5, 41), OUEST)
  const K = double(t, 'kiyose', ...xy(4, -6), SUD + 0.5), G = double(t, MAIGRE, ...xy(5.5, -4.7), OUEST - 0.4)
  K.tient(HERBE, { sec: true })
  let balaie = true
  if (t.vu) {
    N.objet('d', gourde(mat), { p: [0, -0.1, 0.012], tour: [-1.3, 0, 0] })
    K.objet('g', hachoir(mat), { p: [0, -0.12, 0], tour: [1.2, 0, 0.2] })
    G.objet('d', balai(mat), { p: [0, -0.09, 0], tour: [-0.35, 0, 0] })
  }
  G.vie = (o, time) => { if (!balaie) return; const p = BALAIE(sin(time * 2.1)); for (let i = 0; i < 40; i++) o[i] = p[i] }
  const fut = S.g ? tambour(S.g, mat, { fendu: true }) : null, bande_ = fut ? pansement(mat) : null, face = cap(FUT, NOTRES[OREN])
  if (fut) fut.position.set(FUT.x, 0, FUT.z), (fut.rotation.y = face), fut.add(bande_), (bande_.visible = memoire.acte === 'ronde'), t.props.add({ update: (dt) => fut.battre?.(dt), clear() {} })
  const nos = (d, x, z, yaw) => { const { geste, ...o } = d, f = b.recrute({ ...ici(x, z), yaw, ...o, kit: 'libre' }); S.loi.inscrit(f, d.nom); tous.push(f); return Object.assign(f, { etat: 'scene', solide: false, dit: 1e9, vedette: true, tenue: 'regarde' }) }
  const tokue = quelqu_un(t, 'tokue', ...xy(-2.6, 44.2), SUD - 0.5, { kit: 'libre' })
  S.loi.inscrit(tokue, 'Tokue'), tous.push(tokue), Object.assign(tokue, { etat: 'scene', solide: false, dit: 1e9, vedette: true, tenue: 'assis.berce' })
  const gombei = nos(REVENANTS.gombei, -3.3, 45.6, OUEST + 2.6), isokichi = nos(REVENANTS.isokichi, -3.4, 47.4, SUD + 0.4), magoichi = nos(REVENANTS.magoichi, -2.6, 48.7, SUD + 0.2)
  const MEMBRES = [{ d: C.takeru.d, c: C.takeru.couleur }, { d: moi }, { d: N }, { d: C.rino.d, c: C.rino.couleur }, { d: C.kaede.d, c: C.kaede.couleur }, { d: O }, { f: tokue }, { f: gombei }, { f: isokichi }, { f: magoichi }]
  const visee = t.marque({ kind: 3, ...ici(0, -60), w: 0.75, d: 0.75, colour: [1, 0.86, 0.5], value: 0, force: 0 })

  // The thirty names stay where the eleventh stroke left them.
  t.etendard({ names: BANNIERE, ...ici(...MAT), yaw: PI, open: 1 })
  if (t.vu && S.g) { const bois = hampe(mat, TRENTE); bois.position.set(MAT[0], 0, MAT[1]); S.g.add(bois); t.props.add({ update() {}, clear() { bois.traverse((o) => o.userData.jette?.()) } }) }

  // ---- The lost ones
  const L = []
  function perd(id) {
    const q = id === 'blanc' ? { nom: '', de: t.essai ? [49, 92] : BLANC.de, ronde: BLANC.ronde } : fiche(id), [x, z] = q.de, r = rondes[quelle(q.ronde)]
    const f = id === 'blanc' ? soldat(t, 1, 158, x, z, OUEST, { kit: 'libre', body: 0, size: 1.02, extra: ['foulard'], habits: { haut: 0x96805e, bas: 0x4a4038, cheveux: 0x6d5a48, peau: 0xe0ac84 } })
      : id === 'eizo' ? soldat(t, 0, 157, x, z, NORD, { kit: 'libre', body: 7, nom: 'Eizo', size: 1.04, extra: ['foulard', 'ceinture'], habits: { haut: 0x3f4a6e, bas: 0x2c3040, cheveux: 0xb9b2ae, peau: 0xe6b894 } })
      : CORPS[id] ? quelqu_un(t, id, ...xy(x, z), h() * 6, { kit: 'libre' }) : nos(REVENANTS[id], x, z, h() * 6)
    S.loi.inscrit(f, q.nom)
    if (!tous.includes(f)) tous.push(f)
    Object.assign(f, { etat: 'scene', solide: true, vedette: true, dit: 0, porte: null, gris: 1, cendre: 1, tenue: 'oublie' })
    const o = { id, q, f, r, etat: 'seul', appel: 1 + 2 * h(), lampes: new Set(), arret: 0, mal: 0, chut: 0, age: 0, faux: faux[id] ?? null, tour: 0 }
    if (id === 'blanc') f.tenue = null, b.joue(f, OUVERTS, { fade: 0, tenir: true }), (o.etat = 'assis')
    if (id === 'kumeji') b.joue(f, 'metier.ligne', { fade: 0, tenir: true }), (o.etat = 'peche')
    L.push(o)
    return o
  }
  for (const id of [...manque, 'blanc']) {
    const o = perd(id)
    if (memoire.la.includes(id)) range(o)
  }
  // Whoever hesitates hears another ring, which wants somebody else.
  const autre = (o) => (o.faux ? rondes[quelle(o.id === 'wahei' || o.id === 'suekichi' ? [17.3, 81] : [4.7, 80])] : null)

  let etape = 'film', T = 0, limite = LIMITE, tenu = null, derniere = null, vx = 0, vz = 0, avant = null, ote = null, bouche = 0, lis_ = null, recompte = false, P = null, bloque = 0, refaits = 0, vise = NAO, jetons = [], vivant = 0.25, cris = 0, attend = 0, murmure = 0, clairs = false, comptes = 0
  const terni = new Set(), foyer_ = (i, v) => { const { c, f } = MEMBRES[i]; if (c) c.foyer.w = min(c.foyer.w, v); else if (f) f.cendre = max(f.cendre, 1 - v / 1.7) }
  const pan = (p) => A.pan(p.x, p.z), reste = () => L.filter((o) => o.id !== 'blanc' && o.etat !== 'la' && o.etat !== 'rentre').length
  const main = (f) => { const l = hypot(moi.x - f.p.x, moi.z - f.p.z) || 1; return { x: f.p.x + ((moi.x - f.p.x) / l) * 0.42, y: 0.93, z: f.p.z + ((moi.z - f.p.z) / l) * 0.42 } }
  // High enough to stop us, low enough to let the camera of the game look over it.
  const dehors = () => { if (!ote) ote = ctx.solids?.(RONDES.map((r) => ({ ...ici(r.x, r.z), w: 2.35, d: 2.35, h: 0.95, round: true }))) }

  // ---- First part: by the hand ----------------------------------------------------------------
  function prend(o) {
    const { f } = o
    tenu = o
    o.etat = 'tenu'
    o.age = o.mal = 0
    o.appel = 0.9
    b.libre(f)
    Object.assign(f, { tenue: null, but: null, arme: true, style: 'mene' })
    moi.prend('d', () => main(f))
    son.toc?.(1)
    ui.etat.touche = null
    if (o.faux && !o.dit_) t.dis([[o.q.nom, `On m’a dit que j’étais ${o.faux}.`, { mood: 'doute' }]])
    else if (!o.dit_) t.dis([[o.id === 'blanc' ? 'Quelqu’un' : o.q.nom, o.id === 'blanc' ? 'Vous marchez depuis longtemps ? Moi, j’ai arrêté.' : o.q.prend]])
    o.dit_ = true
  }
  function lache(ligne) {
    const o = tenu
    if (!o) return
    tenu = null
    moi.prend('d', null)
    o.etat = 'seul'
    Object.assign(o.f, { but: null, style: '', tenue: 'oublie' })
    if (ligne && !t.parle) t.crie(o.q.nom || 'Quelqu’un', ligne)
  }
  // Their ring says it. The lamp comes up, and so does a chin, all by itself.
  function appelle(o) {
    const deux = autre(o), r = deux && o.tour % 2 ? deux : o.r, nom = r === deux ? o.faux : o.q.nom, d = loin(r, H)
    o.tour++
    o.voix = r
    r.lampe.feu = 1
    t.apres(0.5, () => { if (r.manque) r.lampe.feu = min(r.lampe.feu, 0.75) })
    for (const k of [2, 7]) { const f = r.gens[k]; if (f) b.joue(f, k === 2 ? 'ronde.gauche' : 'ronde.droite', { fade: 0.2, puis: () => assied_(f, f.place.yaw) }) }
    son.reponse?.('mot', pan(r), d)
    if (o === tenu && !t.parle && loin(r, H) > 6.5) t.crie(deux ? (r === deux ? 'Une ronde' : 'Une autre ronde') : 'Sa ronde', o.id === 'blanc' ? t.pioche('blanc', ['Il nous manque quelqu’un !', 'Vous, là ! Oui, vous !', 'On ne sait pas qui ! Mais il manque !']) ?? 'Par ici !' : nom + ' !')
  }
  // They know the last step. Nobody has to be pulled any more.
  function rentre(o) {
    const { f, r } = o
    if (tenu === o) tenu = null, moi.prend('d', null)
    o.etat = 'rentre'
    o.va = { t: 0, x: f.p.x, z: f.p.z }
    Object.assign(f, { but: null, regard: null, style: '', tenue: null, solide: false })
    b.joue(f, 'marcheLibre', { fade: 0.15, tenir: true })
    ui.etat.touche = null
    if (o.id === 'blanc') run.douze = true
    else run.egares = (run.egares ?? 0) + 1
    memoire.la.push(o.id)
    t.tais()
    const n = reste()
    // Some answers are worth standing still for.
    grave = o.id === 'blanc' || o.id === X
    t.dis(o.id === 'blanc' ? [['Quelqu’un', 'C’est quoi, mon nom ?', { mood: 'doute' }], ['Sa ronde', 'On ne sait pas. On t’a gardé la place.']] : o.q.rentre, () => {
      grave = false
      // She only counts out loud when nobody is being led.
      if (o.id !== 'blanc' && !tenu && n === reste()) t.dis([['kaede', ['Complet.', 'Plus qu’un.', 'Plus que deux.', 'Plus que trois.'][n], { mood: n ? 'calme' : 'joie' }]])
    })
    if (o.id !== 'blanc' && n === 1 && !run.douze) t.apres(9, () => { const q = L.find((v) => v.id === 'suekichi' && v.etat === 'la'); if (q && etape === 'egares' && !tenu) t.dis([['Suekichi', 'J’en ai vu un autre, tout au bord. Lui, il ne cherche plus.']]) })
    S.onde.rond(ici(r.x, r.z).x, ici(r.x, r.z).z, { loin: 6, s: 1.3 })
  }
  function range(o) {
    const { f, r } = o, p = r.trou
    Object.assign(f.p, ici(p.x, p.z))
    b.pose(f)
    // The ring keeps the player out with a low wall nobody sees: they sit on the grass, not on it.
    f.p.y = f.gy = 0
    Object.assign(f, { etat: 'scene', solide: false, dit: 1e9, regard: null, but: null, style: '', place: p })
    S.loi.rends(f, o.q.nom || true, { propage: false })
    f.dit = 1e9
    assied_(f, p.yaw)
    o.etat = 'la'
    r.manque = null
    r.lampe.but = 1
    r.gens.push(f)
  }
  function egares(dt, i) {
    if (!tenu || tenu.id !== 'blanc') T += dt
    const near = !tenu && L.filter((o) => ['seul', 'peche', 'assis'].includes(o.etat)).map((o) => ({ o, d: loin(local(o.f.p), H) })).sort((p, q) => p.d - q.d)[0]
    for (const o of L) {
      const { f } = o, p = local(f.p)
      if (o.etat === 'rentre') {
        const v = o.va
        v.t = min(1, v.t + dt / 0.9)
        const e = lisse(v.t), c = ici(o.r.trou.x, o.r.trou.z)
        f.p.x = mix(v.x, c.x, e), f.p.z = mix(v.z, c.z, e)
        f.yaw += wrap(o.r.trou.yaw - f.yaw) * (1 - exp(-dt * 7))
        if (v.t >= 1) range(o)
        continue
      }
      if (o.etat === 'la') continue
      if ((o.appel -= dt) <= 0 && (o === tenu || near?.o === o) && loin(o.r, p) < (o.id === 'blanc' ? 15 : 60)) o.appel = (autre(o) ? 2 : 2.7) + 0.5 * h(), appelle(o)
      if (o.id === 'eizo' && o.etat === 'seul') {
        // He goes round a ring that is not his, with great care.
        const a = atan2(p.x - 18.2, p.z - 87) + 0.5
        f.but = { ...ici(18.2 + 3.42 * sin(a), 87 + 3.42 * cos(a)), pace: 1.25, stop: 0.2 }
        f.tenue = null
      }
      if (o.etat === 'peche' && o.chut > 0) {
        if (near?.o !== o || near.d > 2.7) o.chut = 0
        else if ((o.chut -= dt) <= 0) { o.etat = 'mord'; t.crie('Kumeji', 'Ça mord.'); t.apres(0.9, () => { if (o.etat === 'mord') prend(o) }) }
      }
    }
    // Going down in the dark, towards the one who is nearest and does not know it.
    if (!tenu) {
      const o = near?.o, la_ = o && near.d < 1.95 && !grave
      ui.etat.touche = la_ && o.etat !== 'mord' && !o.chut ? { text: 'Prends-lui la main' } : null
      if (la_ && i.pressed && o.etat !== 'mord') {
        if (o.etat === 'peche') { o.chut = 2.4; t.tais(); t.crie('Kumeji', dits.has('chut') ? 'Chut. Encore.' : 'Chut.'); dits.add('chut') }
        else prend(o)
      }
      const but = L.filter((v) => v.id !== 'blanc' && ['seul', 'peche'].includes(v.etat)).map((v) => ({ v, d: loin(local(v.f.p), H) })).sort((p, q) => p.d - q.d)[0]
      if (!reste() || T > limite) return bilan()
      return {
        text: o?.chut > 0 && near.d < 2.7 ? 'Ne dis rien. Attends avec lui.' : but && but.d < 12 ? 'Quelqu’un ne trouve pas sa ronde.' : 'Des gens cherchent leur ronde, dans le noir.',
        ...(but ? { target: { name: 'Quelqu’un cherche', x: but.v.f.p.x, z: but.v.f.p.z } } : {}), meter: clamp(1 - T / limite),
      }
    }
    mene(dt)
    return { text: tenu ? (tenu.id === 'blanc' && !tenu.voix ? 'Il ne regarde nulle part.' : tenu.id === 'wahei' && tenu.age > 7 ? 'Il marche à reculons. Regarde son dos.' : autre(tenu) ? 'Deux rondes l’appellent. Laquelle dit son nom ?' : 'Suis son regard.') : '', meter: clamp(1 - T / limite) }
  }
  function mene(dt) {
    const o = tenu, { f, r } = o, p = local(f.p), v = hypot(vx, vz), d = loin(p, H), l = loin(r, p) || 1, u = { x: (r.x - p.x) / l, z: (r.z - p.z) / l }
    o.age += dt
    const bon = v > 0.6 ? (vx * u.x + vz * u.z) / v : 1, entend = o.id !== 'blanc' || o.voix, k = lisse((bon + 0.55) / 0.65)
    // One leads by walking; whoever stops is looked at, and shows the way.
    const w = v > 0.6 ? { x: vx / v, z: vz / v } : { x: -sin(H.yaw), z: -cos(H.yaw) }
    const q = { x: H.x - w.x * 1.05 - w.z * 0.34, z: H.z - w.z * 1.05 + w.x * 0.34 }
    const pas = !entend ? 4.4 : o.id === 'wahei' ? mix(1.8, 3.9, k) : mix(2.4, 4.7, k)
    // A lamp: he has never been able to walk past a pane of glass.
    if (o.id === 'suekichi' && o.arret <= 0 && !t.parle) for (const g of rondes) if (!o.lampes.has(g.i) && g !== r && loin(g, p) < 3.55 && o.age > 1.2 && o.lampes.size < 3) {
      o.lampes.add(g.i)
      o.arret = 1.9
      o.verre = g
      const s = t.pioche('traces', TRACES)
      if (s) t.crie('Suekichi', s)
      f.but = null
      b.joue(f, 'metier.vitre', { fade: 0.25, tenir: true })
      f.yaw = cap(p, g)
      break
    }
    if (o.arret > 0) {
      f.yaw += wrap(cap(p, o.verre) - f.yaw) * (1 - exp(-dt * 8))
      if ((o.arret -= dt) <= 0) b.libre(f)
    } else if (v > 0.6 || d > 1.5) f.but = { ...ici(q.x, q.z), pace: v > 0.6 ? pas : 1.8, stop: 0.25 }
    else f.but = null
    const c = entend ? (o.voix ?? r) : null
    f.regard = c ? (o.id === 'wahei' ? ici(2 * p.x - c.x, 2 * p.z - c.z) : ici(c.x, c.z)) : null
    o.mal = bon < 0 ? o.mal + dt : max(0, o.mal - dt * 0.5)
    if (o.mal > 5) o.mal = 0, S.onde.rond(ici(r.x, r.z).x, ici(r.x, r.z).z, { loin: 5, s: 1.4 })
    // Home: they have seen the place that was kept.
    if (min(l, loin(r, H) + 0.4) < 3.75 && l < 5.2 && entend) return rentre(o)
    const g = autre(o)
    if (g && !o.vu_ && loin(g, p) < 3.9) {
      o.vu_ = true
      t.tais()
      t.dis([['Une ronde', `Ce n’est pas notre ${o.faux}.`], ['Une ronde', { Wahei: 'Le nôtre marche à reculons.', Suekichi: 'Le nôtre aurait déjà nettoyé la lampe.', Kumeji: 'Le nôtre ne serait pas venu si vite.', Tokue: 'La nôtre a les bras pris.', Ranko: 'La nôtre nous aurait déjà recoiffés.', Tetsuzô: 'Le nôtre serait arrivé le premier.' }[o.faux] ?? 'On vous garde la main, si vous voulez.']], () => { o.faux = null })
    }
    if (d > TENU + (o.arret > 0 ? 0.6 : 0)) lache(v > 7 ? t.pioche('court', COURT) ?? 'Pas si vite.' : t.pioche('tire', TIRE) ?? 'De l’autre côté, je crois.')
  }
  // Kaede has counted them. Once is not enough, if nobody came.
  function bilan() {
    ui.etat.touche = null
    if (!run.egares && !recompte) {
      recompte = true
      limite += 30
      t.crie('kaede', 'Quatre trous. Je recompte. Quatre.', { mood: 'colère' })
      return { text: 'Des gens cherchent leur ronde, dans le noir.' }
    }
    if (!run.egares) {
      etape = 'perdu'
      T = 0
      cause = 'Personne n’est rentré. Les rondes ont tourné avec leurs trous.'
      t.crie('kaede', 'On ne tient pas une ronde avec des trous.', { mood: 'peine' })
      return tombe()
    }
    etape = 'rejoins'
    attend = 0
    if (reste()) t.dis([['kaede', 'Ça suffira. Reviens.', { mood: 'calme' }]])
    // She comes back from the stairs while we come back from the dark.
    N.place(...xy(0.78, 24), SUD)
    N.va(...xy(0.7, 42.6), 2.2, SUD)
    t.dis([['nao', 'Kiyose garde les marches. Elle n’a rien dit. Elle a montré son hachoir.', { mood: 'calme' }]])
    return {}
  }
  function rejoins(dt) {
    attend += dt
    for (const o of L) if (o.etat === 'rentre') egares_(o, dt)
    if (tenu) mene(dt)
    if ((loin(H, PRES) < 4.4 || attend > 26) && !L.some((o) => o.etat === 'rentre') && !(t.parle && attend < 11)) return lie(), {}
    return { text: 'Rejoins les tiens.', target: { name: 'Votre ronde', ...ici(PRES.x, PRES.z) } }
  }
  const egares_ = (o, dt) => { const v = o.va, e = lisse((v.t = min(1, v.t + dt / 0.9))), c = ici(o.r.trou.x, o.r.trou.z); o.f.p.x = mix(v.x, c.x, e), o.f.p.z = mix(v.z, c.z, e); if (v.t >= 1) range(o) }
  let cause = '', grave = false
  function tombe() {
    if (tenu) lache()
    b.tempo = 1
    t.flou = 0
    ui.etat.touche = ui.etat.prenom = null
    A.fixe({ x: H.x, z: H.z, yaw: H.yaw })
    moi.tient(P ? RONDES_[0] : LIBRE, { vite: 5 })
    const a = H.yaw
    derniere = P ? { de: [1.5, 1.5, 45.3], vers: [0, 1.25, 47.7], fov: 40 } : { de: [H.x - 2.8 * sin(a), 1.4, H.z - 2.8 * cos(a)], vers: [H.x, 1.15, H.z], fov: 42 }
    A.degage(derniere.de, derniere.vers, 0.9)()
    return { hold: true, view: A.vue(derniere, derniere, 1) }
  }

  // ---- Our ring is tied ---------------------------------------------------------------------------
  function forme() {
    A.rends()
    memoire.acte = 'ronde'
    MEMBRES.forEach(({ d, f }, i) => {
      const p = NOTRES[i]
      if (i === NOUS) return void (A.fixe({ x: p.x, z: p.z, yaw: p.yaw }), (H.yaw = p.yaw), moi.tient(RONDES_[0], { sec: true }))
      if (d) d.place(...xy(p.x, p.z), p.yaw).tient(RONDES_[0], { sec: true }), d.regarde(null)
      else Object.assign(f.p, ici(p.x, p.z)), b.pose(f), Object.assign(f, { but: null, regard: null, tenue: null, place: p }), assied_(f, p.yaw)
    })
    B?.rond(RONDES.length, { x: NOTRE.x, y: 0.93, z: NOTRE.z, r: 2.06, a: -1.5 * PAS, creux: 0.03 })
    B?.ecris(RONDES.length, ['Takeru', moiNom, 'Nao', 'Rinô', 'Kaede', 'Oren', 'Tokue', 'Gombei', 'Isokichi', 'Magoichi'])
    if (bande_) bande_.visible = true
    for (const { c } of MEMBRES) c?.met(true, true)
  }
  const oeilNous = { de: [0.7, 3.5, 51.4], vers: [0.07, 0.85, 44.7], fov: 47 }
  function lie() {
    etape = 'film'
    if (tenu) lache()
    t.tais()
    ui.etat.touche = null
    const Kk = { id: 'kaede', x: 0.9, z: 45.1 }, Oo = { id: 'oren', x: 2.5, z: 44.2 }, Rr = { id: 'rino', x: 1.62, z: 43.45 }, peau = { de: [-0.15, 1.35, 43.9], vers: [2, 1.1, 42.75] }
    const large = { de: [-4.2, 3.3, 50.6], vers: [0.1, 0.95, 45.3] }, coude = { de: [-0.15, 1.5, 45.75], vers: [-0.72, 1.32, 47.7] }, Tk = { id: 'tokue', ...NOTRES[TOKUE] }
    const ok = (o) => A.sur(Kk, Oo, { sens: 1, ...o }), ko = (o) => A.sur(Oo, Kk, { sens: -1, ...o })
    // The left of the hero is hers. In a ring, somebody has to be given it.
    const avant_ = (run.douze ? 5 : 0) + (run.takeru === 'cote' ? 3.2 : 0)
    const vient = run.oren === undefined || run.oren >= 2 ? [['oren', 'Oui ? Pardon. On m’a appelé. Deux fois.', { mood: 'doute' }], 'Il y a une heure.', ['oren', 'J’étais derrière le mur. Je ne savais plus que c’était moi. Ça m’est revenu par le bout.', { mood: 'peine' }]]
      : run.oren ? [['oren', 'Pardon. On m’a appelé une fois. J’attendais la deuxième.', { mood: 'doute' }], 'Il y a une heure.', ['oren', 'Je me suis dit que si c’était pour moi, on insisterait.', { mood: 'peine' }]]
      : [['oren', 'Personne ne m’a appelé. J’ai fini par venir voir.', { mood: 'peine' }], 'On t’avait compté.', ['oren', 'Ah. Ça s’entend moins.', { mood: 'peine' }]]
    plans(t, [
      { ...ok({ s: 4.6, dit: [[0.5, ...vient[0]]] }), net: true, quand: [[0, () => { A.rends(); A.fixe({ x: -0.9, z: 48.2, yaw: NORD - 0.2 }); moi.tient(DEBOUT, { sec: true }); C.kaede.d.place(...xy(Kk.x, Kk.z), cap(Kk, Oo)).tient(DEBOUT, { sec: true }); C.rino.d.place(...xy(-1.6, 45.4), NORD).tient(DEBOUT, { sec: true }); C.takeru.d.place(...xy(-1.9, 46.6), NORD - 0.4); O.place(...xy(4.1, 43.5), cap({ x: 4.1, z: 43.5 }, Kk)).tient(DEBOUT, { sec: true }); O.va(...xy(Oo.x, Oo.z), 1.5, cap(Oo, Kk)); N.place(...xy(-1, 43.6), SUD + 0.4) }]] },
      { ...ko({ s: 2.2, dit: [[0.3, 'kaede', vient[1], { mood: 'calme' }]] }) },
      { ...ok({ s: 6.2, recul: 0.75, dit: [[0.3, ...vient[2]]] }) },
      { ...peau, de2: [0, 1.32, 43.75], fov: 36, s: 5.2, net: true, vide: 0.6, quand: [[0, () => { if (bande_) bande_.visible = true; C.rino.d.place(...xy(Rr.x, Rr.z), cap(Rr, FUT)).tient(PANSE, { sec: true }); O.place(...xy(3.3, 44), cap({ x: 3.3, z: 44 }, FUT)); son.bruit?.('bande', 0.2, 1) }]], dit: [[0.8, 'rino', 'Il respire encore. Frappe doucement.', { mood: 'peine' }]] },
      { ...ok({ s: 3.4, dit: [[0.3, 'oren', 'Pardon, une question. Je tape quand ?', { mood: 'doute' }]] }), net: true, quand: [[0, () => { C.rino.d.place(...xy(0.1, 44), SUD).tient(DEBOUT, { sec: true }); O.place(...xy(Oo.x, Oo.z), cap(Oo, Kk)).tient(DEBOUT, { sec: true }) }]] },
      { ...ko({ s: 3.2, dit: [[0.3, 'kaede', 'Quand on te regardera. Deux fois.', { mood: 'calme' }]] }) },
      { ...ok({ s: 1.9, dit: [[0.4, 'oren', 'Et après ?', { mood: 'doute' }]] }) },
      { ...ko({ s: 2.4, recul: 0.75, dit: [[0.3, 'kaede', 'Après, tu écoutes.', { mood: 'ruse' }]] }) },
      { ...large, de2: [-3.6, 3, 50], fov: 40, s: 7.4 + avant_, net: true, vide: 0.9, quand: [[0, () => { forme(); A.degage(large.de, large.vers, 1.4)() }]], dit: [
        ...(run.douze ? [[0.6, 'kaede', 'J’avais compté quatre trous. Tu en as bouché cinq.', { mood: 'doute' }]] : []),
        ...(run.takeru === 'cote' ? [[avant_ - 2.6, 'nao', 'Takeru, prends la gauche. Je te la prête.', { mood: 'calme' }]] : []),
        ...[[0.6, 'rino', 'On dit le nom du voisin. Pas le sien.', { mood: 'calme' }], [3.5, 'kaede', 'Et le mien ?', { mood: 'doute' }], [5, 'rino', 'C’est moi qui l’ai.', { mood: 'joie' }]].map(([s, ...l]) => [s + avant_, ...l]),
      ] },
      { ...A.sur(NOTRES[NOUS], Tk, { sens: 1, s: run.tokue === 'dire' ? 4.4 : 6.6, ht: 1.62, vise: 1.3, fov: 25, dit: [[0.5, 'Tokue', run.tokue === 'dire' ? 'Elles sont occupées, là. Elles tiennent une bande.' : 'Maintenant, je veux bien. Mais tout le monde en même temps. Que je l’entende moins.']] }) },
      { ...coude, de2: [-0.2, 1.48, 45.95], fov: 34, s: flags['liens.takeru.retour'] ? 5.2 : 7, net: true, vide: 0.6, quand: [[0, () => { A.rends(); moi.tient(COUDE, { sec: true }); C.takeru.d.tient(flags['liens.takeru.retour'] ? RONDES_[-1] : LISANT, { sec: true }); lis_ = coude.de }]],
        dit: flags['liens.takeru.retour'] ? [[0.5, 'takeru', 'Baisse ta manche. Je sais l’écrire. Je me suis entraîné.', { mood: 'joie' }]] : [[0.5, 'takeru', `C’est écrit ${moiNom}. Je crois. Ça ne me dit rien.`, { mood: 'doute' }], [4.3, 'takeru', 'C’est quand même à toi.', { mood: 'peine' }]] },
    ], ronde)
  }
  function ronde() {
    forme()
    lis_ = null
    A.degage(oeilNous.de, oeilNous.vers, 1)()
    etape = 'ronde'
    clairs = false
    refaits = 0
    entame(0)
  }

  // ---- Second part: whose name do I say? ------------------------------------------------------------
  function entame(i, encore = false) {
    const def = PASSAGES[i]
    P = { i, id: def.id, def, encore, T: 0, n: 0, fautes: 0, appel: null, onde: null, passee: !def.onde, fin: 0 }
    terni.clear()
    jetons = []
    bloque = 0
    b.tempo = def.onde ? TEMPO : 1
    if (def.id === 'essai' && !encore) t.dis([['rino', 'On essaie. Pour voir.', { mood: 'peur' }]])
    if (def.id === 'oren' && !encore) S.corneilles.part(), t.dis([['kaede', 'Les corneilles.', { mood: 'peur' }]])
    if (def.id === 'echo' && !encore) t.crie('rino', 'Elle revient ! Dans l’autre sens !', { mood: 'peur' })
    if (def.id === 'tokue' && !encore) t.crie('nao', 'Encore ? Elle n’a pas compris ?', { mood: 'colère' })
    if (def.onde) {
      // Whatever the distance, it is here when it has to be.
      const de = { x: def.onde.de[0], z: def.onde.de[1] }, l = loin(de, NOTRES[NOUS])
      P.de = de
      P.onde = S.loi.sonne({ echo: !!def.onde.echo || encore, de: ici(de.x, de.z), vite: l / def.onde.bat / TEMPO, loin: 190 })
    }
  }
  const voix = (i, texte, extra) => { const m = MEMBRES[i], who = ['takeru', 'hero', 'nao', 'rino', 'kaede', 'oren', 'Tokue', 'Gombei', 'Isokichi', 'Magoichi'][i]; m.d?.regarde?.(null); t.crie(who, texte, extra) }
  // A face for the left, one for the right. It is the only thing that goes round.
  function tourne(i, sens) {
    const { d, f } = MEMBRES[i]
    if (d) d.joue([[0, RONDES_[sens > 0 ? -1 : 1], 15], [0.55, RONDES_[0], 8]], { fin: 0.95 })
    else if (f && !(i === TOKUE && f.lache_)) b.joue(f, sens > 0 ? 'ronde.droite' : 'ronde.gauche', { fade: 0.15, vite: 1.3 / b.tempo, puis: () => assied_(f, f.place.yaw, 1 / b.tempo) })
  }
  const jeton = (i, sens, pas, dit = false) => jetons.push({ i, sens, pas, reste: pas, dit })
  function circule(dt) {
    for (const j of [...jetons]) {
      if ((j.reste -= dt) > 0) continue
      tourne(j.i, j.sens)
      const p = NOTRES[j.i], l = TOUR[j.i]
      if (j.dit && l) voix(j.i, l[1], l[2])
      else son.reponse?.('mot', pan(p), 2)
      terni.delete(j.i)
      j.i = (j.i + j.sens + 10) % 10
      j.reste = j.pas
      if (j.i === NOUS) jetons.splice(jetons.indexOf(j), 1)
    }
  }
  function demande(a) {
    P.appel = { ...a, reste: a.fen * (P.encore ? 1.15 : 1), fois: a.fois ?? 1, faits: 0, age: 0 }
    if (a.muet) {
      if (P.id === 'tokue') lacheTout()
      return
    }
    tourne(a.de, a.de === TAKERU ? 1 : -1)
    const n = (P.appels_ = (P.appels_ ?? 0) + 1), doute = !flags['liens.takeru.retour'] && P.id === 'essai' && n === 1
    voix(a.de, moiNom + (doute ? ' ?' : P.id === 'essai' ? '.' : ' !'), { mood: doute ? 'doute' : P.id === 'essai' ? 'calme' : 'peur' })
    ui.etat.prenom = { text: moiNom, note: a.de === TAKERU ? 'Takeru, à ta gauche' : 'Nao, à ta droite', reste: a.fen + 0.2 }
    son.toc?.(0)
  }
  // Her arms open. Nobody next to her sees it: they are looking at their neighbours.
  function lacheTout() {
    tokue.lache_ = true
    b.joue(tokue, 'metier.mains', { fade: 0.3, vite: 0.8 / b.tempo, puis: () => tokue.lache_ && b.joue(tokue, 'regarde', { fade: 0.4, tenir: true, vite: 1 / b.tempo }) })
    tokue.gris = 0.55
    if (!P.encore) t.crie('Tokue', 'Je vais m’asseoir un peu.')
    const p = place(NOTRE, (TOKUE - 1) * PAS, DEHORS + 0.5)
    P.recule = { t: 0, a: NOTRES[TOKUE], c: p }
  }
  function reprend() {
    tokue.lache_ = false
    tokue.gris = 0
    P.recule = { t: 0, a: local(tokue.p), c: NOTRES[TOKUE], fin: true }
    b.joue(tokue, 'ronde.repos', { fade: 0.35, tenir: true, vite: 1 / b.tempo })
  }
  // The mouth of the hero. No sound comes with it, not even in the subtitles.
  function ouvre(v) {
    bouche = 0.45
    const p = NOTRES[v], a = wrap(cap(NOTRES[NOUS], p) - NOTRES[NOUS].yaw), c = clamp(a / 1.3, -1, 1)
    moi.joue([[0, RONDE(c), 17], [0.5, RONDES_[0], 9]], { fin: 0.85 })
  }
  function bon(a) {
    a.faits++
    ouvre(a.vers)
    terni.clear()
    if (P.id === 'oren') {
      if (a.faits === 1) { a.reste = max(a.reste, 4.5); O.regarde({ ...ici(NOTRES[NOUS].x, NOTRES[NOUS].z), y: 1.5 }); if (!P.encore) t.crie('oren', 'C’est à moi ? Deux fois, on a dit.', { mood: 'doute' }); return }
      P.appel = null
      return tape()
    }
    if (P.id === 'tokue' && a.vers === TOKUE) {
      if (a.faits === 1) { a.reste = max(a.reste, 5); t.dis([['Tokue', 'Quelqu’un a parlé ?']]); b.joue(tokue, 'ecoute', { fade: 0.3, tenir: true, vite: 1 / b.tempo }); return }
      P.appel = null
      t.dis([['Gombei', 'C’était vous. Sur sa bouche.']], () => t.apres(0.3, laCour))
      b.joue(gombei, 'ronde.gauche', { fade: 0.2, vite: 1 / b.tempo, puis: () => assied_(gombei, gombei.place.yaw, 1 / b.tempo) })
      return void reprend()
    }
    P.appel = null
    ui.etat.prenom = ui.etat.touche = null
    const sens = a.vers === NAO ? 1 : -1, q = P.def.appels[P.n], vite = q && !q.apres ? clamp((q.s - P.T) / 9, 0.16, 0.6) : 0.5
    if (P.id === 'essai' && P.n === 1 && !dits.has('compte')) {
      // The first time, it goes all the way round out loud: that is how one learns who is who.
      dits.add('compte')
      N.regarde({ ...ici(NOTRES[NOUS].x, NOTRES[NOUS].z), y: 1.5 })
      t.crie('nao', 'J’ai vu ta bouche. Ça compte.', { mood: 'joie' })
      return void t.apres(2.1, () => { N.regarde(null); if (P?.id === 'essai') jeton(NAO, 1, 0.92, true) })
    }
    jeton(a.vers, sens, vite)
  }
  function tape() {
    O.regarde(null)
    O.joue([[0, LEVE, 12], [0.5, TAPE, 26], [0.85, LEVE, 9], [1.3, RONDES_[0], 7]], { fin: 1.7 })
    t.apres(0.62, () => {
      son.panse?.(1, 1)
      fut?.frappe?.()
      t.secoue(0.18)
      t.dust?.souffle(ici(FUT.x, 0).x, 1, ici(0, FUT.z).z, { n: 8, r: 0.5, size: 0.5, life: 1.2, alpha: 0.3 })
      vivant = 1
      murmure = 0.42
      // Everybody was waiting for that one.
      for (const r of rondes) t.apres(0.15 + loin(r, NOTRE) / 60, () => { r.lampe.feu = 1; for (const f of r.gens) if (f.grain < 0.5) b.joue(f, 'ronde.droite', { fade: 0.2, puis: () => assied_(f, f.place.yaw) }) })
    })
    P.fin = -2.2
  }
  function rate(a) {
    P.fautes++
    P.appel = null
    P.lance = true
    jetons = []
    ui.etat.prenom = ui.etat.touche = null
    const droite = a.vers >= NAO && a.vers <= OREN
    for (const i of a.vers === TOKUE ? [5, 6, 7] : droite ? [2, 3, 4, 5] : [0, 9, 8, 7]) terni.add(i)
    son.reponse?.('toux', droite ? 0.5 : -0.5, 2)
    if (a.vers === TOKUE) P.fautes = 2
    else if (a.vers === OREN) P.fautes < 2 && t.crie('kaede', 'Regarde-le. Il n’attend que ça.', { mood: 'colère' }), P.fautes < 2 && P.n--
    else if (P.fautes < 2) t.crie(...(droite ? VAIN : VAIN_G)[(P.fautes + P.i) % 2])
  }
  function refait() {
    const i = P.i
    refaits++
    if (tokue.lache_) reprend()
    if (refaits > 3) {
      etape = 'perdu'
      T = 0
      cause = 'Le nom est arrivé jusqu’à toi, et il n’est pas reparti.'
      t.crie('nao', 'Ce n’est pas grave. On recommence.', { mood: 'peine' })
      return tombe()
    }
    t.tais()
    t.dis([REGLE[(refaits - 1) % REGLE.length]], () => etape === 'ronde' && entame(i, true))
    etape = 'ronde'
    P.fin = 1e9
    b.tempo = 1
  }
  function tourner(dt, i) {
    P.T += dt
    bloque = max(0, bloque - dt)
    // Whom we are looking at. On a keyboard there are eight directions and ten people.
    const l = hypot(i.x, i.y), a = P.appel
    if (l > 0.4) {
      const ang = (k) => { const p = NOTRES[k], c = NOTRES[NOUS]; return abs(wrap(atan2(p.x - c.x, c.z - p.z) - atan2(i.x, i.y))) }
      vise = a && ang(a.vers) < 0.56 ? a.vers : [0, 2, 3, 4, 5, 6, 7, 8, 9].sort((p, q) => ang(p) - ang(q))[0]
    } else vise = a?.muet ? -1 : NAO
    if (a) {
      a.age += dt
      a.reste -= dt
      if (i.pressed && bloque <= 0) {
        if (vise === a.vers) bon(a)
        else {
          bloque = 0.4
          if (vise > 0 || vise === 0) ouvre(vise)
          if (vise === a.de && !a.muet) a.de === NAO ? t.crie('nao', 'C’est moi qui viens de t’appeler.', { mood: 'doute' }) : t.crie('takeru', 'Non, ça, c’est moi.', { mood: 'doute' })
          else if (vise === -1) dune('vide' + P.id, () => (a.reste += 1.5))
          else if (!t.parle) dune('autre', () => t.crie('Isokichi', 'Pas moi. Pas encore.'))
        }
      } else if (i.pressed) bloque = 0.7
      if (P.appel === a && a.reste <= 0) rate(a)
    } else {
      const q = P.def.appels[P.n]
      if (i.pressed) {
        bloque = 0.7
        if (q && P.T > 0.3 && !t.parle) { const s = t.pioche('tot', TROP_TOT); if (s) t.crie(...s) }
      }
      if (q && P.fautes < 2 && (q.apres ? !jetons.length && !t.parle && (P.creux = (P.creux ?? 0) + dt) > 0.5 && P.n > 0 && P.lance : P.T > q.s && !(P.def.onde ? false : t.parle))) P.n++, (P.creux = 0), demande(q)
      if (jetons.length) P.lance = true
    }
    circule(dt)
    if (P.recule) { const r = P.recule; r.t = min(1, r.t + dt / 0.7); const e = lisse(r.t), p = ici(mix(r.a.x, r.c.x, e), mix(r.a.z, r.c.z, e)); tokue.p.x = p.x, tokue.p.z = p.z; if (r.t >= 1 && r.fin) P.recule = null }
    // It goes through us: half of the colour leaves, and comes back with the name.
    if (P.onde && !P.passee && P.onde.r > loin(P.de, NOTRE) - 1) {
      P.passee = true
      son.souffle?.(0.4)
      t.secoue(0.1)
      for (const k of [0, 3, 4, 6, 7, 8, 9]) foyer_(k, 0.75)
    }
    for (const k of terni) foyer_(k, 0.7)
    const fini = P.n >= P.def.appels.length && !P.appel, parti = !P.onde || P.onde.r > loin(P.de, NOTRE) + 16
    if (P.onde && P.passee && parti) b.tempo = min(1, b.tempo + dt * 0.5)
    if (P.fautes >= 2 && P.fin < 1e8) { if (parti && !P.appel) refait() } else if (fini && P.id !== 'tokue' && parti && !jetons.length && P.fin < 1e8 && (P.fin += dt) > 1.1 && !t.parle) entame(P.i + 1)
    if (etape !== 'ronde') return { hold: true, ...(derniere ? { view: A.vue(derniere, derniere, 1) } : {}) }
    const c = P?.appel
    ui.etat.touche = c && P.id === 'essai' && P.n === 1 ? { text: 'Appelle Nao' } : c?.muet ? { text: P.id === 'oren' ? 'Regarde-le' : 'Appelle-la' } : null
    visee.force += ((c && vise >= 0 ? 1 : 0) - visee.force) * min(1, dt * 12)
    if (c && vise >= 0) { const p = NOTRES[vise]; visee.move(...xy(p.x, p.z)); visee.value = 1; visee.colour(vise === c.vers ? [1, 0.82, 0.38] : [0.75, 0.75, 0.8]); visee.dirty = true }
    const text = c?.muet ?? (P.id === 'essai' ? 'Ton nom vient d’un côté : appelle de l’autre. Pousse vers la personne, et appuie.' : 'Ton nom vient d’un côté : appelle de l’autre.')
    return { hold: true, view: oeil(oeilNous.de, oeilNous.vers, oeilNous.fov), text, ...(c ? { meter: clamp(c.reste / c.fen) } : {}) }
  }

  // ---- The third time it comes by -----------------------------------------------------------------
  // The very picture of this morning, from the very same place: and nobody turns to ash.
  function laCour() {
    etape = 'film'
    t.tais()
    ui.etat.prenom = ui.etat.touche = null
    visee.force = 0
    terni.clear()
    jetons = []
    S.loi.ondes.length = 0
    S.onde.ferme()
    b.tempo = 0.5
    const Tk = { id: 'takeru', ...NOTRES[TAKERU] }, Hh = NOTRES[NOUS], Nn = { id: 'nao', ...NOTRES[NAO] }, voisins = { de: [1.35, 1.75, 50.3], vers: [4.6, 1.2, 54] }, curieux = rondes[proches[1]].gens[5]
    const mag = { de: [-0.75, 1.5, 44.5], vers: [-2.25, 1.35, 47.05] }, marches = { de: [2.1, 1.15, -2.8], vers: [4.9, 1.05, -5.5] }, crient = (s) => [s, 'Toute la cour', `${moiNom} !`]
    const onde = { ...ici(W.x, W.z) }
    plans(t, [
      { de: [0, 1.9, 61.5], vers: [0, 1.5, 20], fov: 40, s: 4.4, dur: 1, net: true, vide: 0.7, quand: [[0, () => { A.rends(); A.degage([0, 1.9, 61.5], [0, 1.5, 48.6], 0.9)(); clairs = true; const o = S.loi.sonne({ echo: true, de: onde, vite: 26, loin: 124 }); o.r = 26; b.tempo = 0.5; P = { ...P, de: { x: W.x, z: W.z }, onde: o }; for (const r of rondes) r.passe = false }]] },
      { de: [0, 1.9, 61.5], de2: [0, 25, 96], vers: [0, 1.5, 20], vers2: [0, 0, 28], fov: 40, fov2: 56, s: 9.2, vide: 0.7, quand: [[1.4, () => A.rends()]] },
      { de: [-0.12, 1.5, 46], de2: [-0.2, 1.5, 46.15], vers: [-0.98, 1.36, 47.55], fov: 36, s: 2.8, net: true, vide: 0.6, quand: [[0, () => { A.rends(); b.tempo = 1; C.takeru.d.tient(RONDES_[-1], { sec: true }) }]], dit: [[0.5, 'takeru', `${moiNom} !`, { mood: 'joie' }]] },
      { ...voisins, de2: [1.6, 1.7, 50.5], fov: 42, s: 5.6, net: true, vide: 0.7, quand: [[0, () => { A.rends(); A.degage(voisins.de, voisins.vers, 0.7)(); murmure = 0.8; repond_() }], ...[1.7, 2.9, 4.1].map((s, k) => [s, () => crient_(rondes[proches[k ? k + 1 : 0]])]), [2.3, () => crient_(rondes[proches[1]])]], dit: [[0.5, 'Magoichi', `${moiNom} !`], [1.7, manque.includes('ranko') ? 'Tetsuzô' : 'Ranko', `${moiNom} !`], [2.9, 'Une ronde', `${moiNom} !`], [4.1, 'Une autre ronde', `${moiNom} !`]] },
      { ...mag, de2: [-0.85, 1.48, 44.7], fov: 38, s: 6.4, net: true, vide: 0.6, quand: [[0, () => { A.rends(); const c = { x: -2.2, z: 47.95 }; Object.assign(curieux.p, ici(c.x, c.z)); b.pose(curieux); curieux.yaw = cap(c, NOTRES[9]); curieux.garde_ = curieux.place; b.joue(curieux, 'crie', { fade: 0, tenir: true }); curieux.vedette = true; A.degage(mag.de, mag.vers, 0.8)() }]], dit: [[0.4, 'Un soldat, d’une autre ronde', 'Mais pourquoi vous criez ? La cloche, ça ne lui fait rien !'], [4.4, 'Magoichi', 'C’était son tour.']] },
      { ...marches, de2: [2.3, 1.12, -3.1], fov: 38, s: 8, net: true, vide: 0.7, quand: [[0, () => { A.rends(); murmure = 0.35; curieux.p && (Object.assign(curieux.p, ici(curieux.garde_.x, curieux.garde_.z)), b.pose(curieux), assied_(curieux, curieux.garde_.yaw)); K.regarde({ ...ici(0, 45), y: 1.6 }); balaie = false; G.tient(DEBOUT, { vite: 5 }) }], [3.6, () => K.regarde({ ...ici(5.5, -4.7), y: 1.7 })]], dit: [crient(0.5), [2.2, 'kiyose', 'C’est qui ?', { mood: 'doute' }], [4.3, 'Le grand maigre', 'Je ne sais pas. Mais ça tient.']] },
    ], () => {
      A.rends()
      murmure = 1
      cris = 0.2
      attend = 0
      derniere = { de: [1.35, 1.5, 45.9], vers: [0.02, 1.43, 47.8], fov: 32 }
      moi.tient(RONDES_[0])
      A.degage(derniere.de, derniere.vers, 0.7)()
      C.takeru.d.tient(RONDES_[-1]), N.tient(RONDES_[1])
      etape = 'voix'
    })
  }
  // One ring after another, from ours to the road.
  function crient_(r) { for (const f of r.gens) if (f.grain < 0.7 && f.fige > 1e8) b.joue(f, 'crie', { fade: 0.2, puis: () => assied_(f, f.place.yaw) }) }
  function repond_() { for (const r of rondes) t.apres(0.2 + loin(r, NOTRE) / 13, () => { const p = ici(r.x, r.z); S.onde.rond(p.x, p.z, { loin: 4.4, s: 1.2, force: r.manque ? 0.4 : 1 }); r.lampe.feu = 1; crient_(r) }) }
  // The court goes on for as long as the player lets it.
  function laVoix(dt, i) {
    attend += dt
    if ((cris -= dt) <= 0) cris = 1.7, t.crie('Toute la cour', `${moiNom} !`), son.houra?.(6, 0.5), (murmure = 1)
    ui.etat.touche = attend > 1.6 ? { text: 'Appelle Nao' } : null
    if ((i.pressed && attend > 1) || attend > 16) {
      etape = 'film'
      ui.etat.touche = null
      murmure = 0.12
      const Hh = { id: 'hero', ...NOTRES[NOUS] }, Nn = { id: 'nao', ...NOTRES[NAO] }, encre_ = { de: [-1.45, 1.35, 46.75], vers: [-0.3, 1.26, 47.72] }
      const v = { ...derniere }
      plans(t, [
        { ...v, de2: [1.2, 1.48, 46.05], fov: 30, s: 2.6, vide: 0.7, quand: [[0.1, () => ouvre(NAO)]], dit: [[0.3, 'hero', 'Nao.', { mood: 'peine' }]] },
        { ...A.sur(Hh, Nn, { sens: 1, s: 6, recul: 0.72, large: 0.5, fov: 32, dit: [[0.7, 'nao', 'Je n’en avais pas besoin non plus.', { mood: 'peine' }], [4.1, 'nao', 'Redis-le.', { mood: 'joie' }]] }), net: true },
        { ...encre_, de2: [-1.3, 1.32, 46.9], fov: 30, s: 7, net: true, vide: 0.5, quand: [[0, () => { A.rends(); moi.tient(COUDE, { sec: true }); lis_ = encre_.de; A.degage(encre_.de, encre_.vers, 0.5)() }]], dit: [[0.5, 'hero', 'Nao.', { mood: 'joie' }], [2.6, 'kaede', 'Douze. Elle est passée trois fois, je compte une.', { mood: 'calme' }]] },
      ], () => { derniere = { de: [-1.3, 1.32, 46.9], vers: encre_.vers, fov: 30 }; etape = 'fini' })
      return {}
    }
    return { hold: true, view: A.vue(derniere, derniere, 1), text: attend > 4 ? 'Ouvre la bouche.' : '' }
  }

  // ---- How it begins -------------------------------------------------------------------------------
  const vaChercher = () => {
    A.rends()
    A.fixe({ ...PRES, yaw: SUD })
    A.lache()
    moi.tient(LIBRE)
    lis_ = null
    dehors()
    C.rino.d.place(...xy(-0.5, 45.7), SUD + 0.3), C.kaede.d.place(...xy(1.7, 48.9), SUD - 0.15).tient(DEBOUT), C.takeru.d.place(...xy(-2, 49), SUD + 0.2).tient(DEBOUT)
    etape = 'egares'
    T = 0
  }
  if (t.essai) {
    if (memoire.acte === 'ronde') dehors(), ronde()
    else vaChercher(), t.apres(0.6, () => t.crie('kaede', 'Quatre trous. Prends-en un par la main, et regarde-le.', { mood: 'calme' }))
  } else {
    const Rr = { id: 'rino', x: 0.1, z: 46.1 }, Hh = { id: 'hero', x: depart.x, z: depart.z }, Kk = { id: 'kaede', x: 1.5, z: 48.6 }, coude = { de: [-1.05, 1.62, 46.5], vers: [-0.08, 1.33, 47.45] }, large = { de: [-1.6, 5.4, 44.6], vers: [1, 0.6, 70] }
    A.fixe({ ...depart, yaw: cap(Hh, Rr) })
    moi.tient(DEBOUT, { sec: true })
    C.rino.d.tourne(cap(Rr, Hh)).tient(DEBOUT, { sec: true })
    plans(t, [
      { ...A.sur(Hh, Rr, { sens: 1, s: 3, dit: [[0.5, 'rino', 'Ouvre la bouche. Dis quelque chose.', { mood: 'calme' }]] }) },
      { ...A.sur(Rr, Hh, { sens: -1, s: 2.6, ht: 1.5 }), quand: [[0.5, () => { bouche = 1.1; moi.joue([[0, MUETTE, 7]], { fin: 1.7 }) }]] },
      { ...A.sur(Hh, Rr, { sens: 1, s: 5, recul: 0.75, dit: [[0.4, 'rino', 'C’est ce que je pensais. Une heure, et du miel.', { mood: 'doute' }]] }) },
      { ...coude, de2: [-0.95, 1.58, 46.62], fov: 32, s: 3.8, net: true, vide: 0.5, quand: [[0, () => { A.rends(); moi.tient(LIRE[-1], { sec: true }); lis_ = coude.de }]], dit: [[0.5, 'rino', 'Trois fois, je suis repassée dessus.', { mood: 'peine' }]] },
      { ...large, de2: [-0.8, 7.2, 46.5], vers2: [0, 0.4, 74], fov: 50, s: 7, net: true, vide: 0.9, quand: [[0, () => { A.rends(); A.degage(large.de, large.vers, 0.8)(); moi.tient(DEBOUT); lis_ = null }]], dit: [[1, 'rino', 'En ligne, il y a toujours quelqu’un qui gagne.', { mood: 'calme' }], [4.2, 'rino', 'Alors nouez les bouts.', { mood: 'joie' }]] },
      { ...A.sur(Hh, Kk, { sens: -1, s: 4.6, dit: [[0.4, 'kaede', 'Trente-neuf rondes de dix. Je compte quatre trous.', { mood: 'calme' }]] }), net: true, quand: [[0, () => { A.fixe({ x: 0.3, z: 47.9, yaw: cap(Hh, Kk) }); C.kaede.d.tourne(cap(Kk, Hh)) }]] },
      { ...A.sur(Kk, Hh, { sens: 1, s: 1.8, ht: 1.6 }), quand: [[0.3, () => { bouche = 0.6 }]] },
      { ...A.sur(Hh, Kk, { sens: -1, s: 7.4, recul: 0.75, dit: [[0.3, 'kaede', 'Pas besoin de leur parler. Prends-les par la main.', { mood: 'calme' }], [3.7, 'kaede', 'Quand leur ronde dit leur nom, leur tête se tourne toute seule.', { mood: 'ruse' }]] }) },
    ], vaChercher)
  }

  let tic = 0
  return {
    get etat() { return { douze: true, etape, T, L, tenu, P, vise, H, A, S, rondes, MEMBRES, refaits, terni, run, autre, bloque } },
    update(dt, time, i) {
      A.suis(dt)
      if (avant && dt > 0) { const k = 1 - exp(-dt * 10); vx += (clamp((H.x - avant.x) / dt, -16, 16) - vx) * k, vz += (clamp((H.z - avant.z) / dt, -16, 16) - vz) * k }
      avant = { x: H.x, z: H.z }
      if (bouche > 0) moi.parle = (bouche -= dt) > 0
      if (lis_) moi.lis?.('moi', { ...ici(lis_[0], lis_[2]), y: lis_[1] }, dt)
      S.rumeur += (murmure * (etape === 'egares' || etape === 'rejoins' ? 0 : 1) + (etape === 'egares' ? 0.08 : 0) - S.rumeur) * min(1, dt * 2)
      if (ote) for (const f of tous) f.gy = 0
      // Heads that turn, all over the court: a name is going round everywhere.
      if ((tic += dt * (0.4 + 2.2 * vivant)) > 0.12) {
        tic = 0
        const r = rondes[floor(h() * rondes.length)], f = r.gens[floor(h() * r.gens.length)]
        if (f?.place && f.fige > 1e8 && f.garde_ === undefined && f.pose === 'ronde.repos') b.joue(f, 'ronde.droite', { fade: 0.25, puis: () => assied_(f, f.place.yaw) })
      }
      // The rings answer as it goes over them.
      if (P?.onde && (clairs || P.passee)) for (const r of rondes) if (!r.passe && P.onde.r > loin(r, P.de)) {
        r.passe = true
        const p = ici(r.x, r.z)
        S.onde.rond(p.x, p.z, { loin: clairs ? 5.2 : 3.4, s: 1.3, force: r.manque ? 0.35 : clairs ? 1 : 0.6 })
        if (!clairs) for (const f of r.gens) f.cendre = max(f.cendre, r.manque ? 0.6 : 0.35)
      } else if (r.passe && P.onde.r < 5) r.passe = false
      if (etape === 'egares' && !(floor(time * 2) % 1)) C.rino.d.tient(ENROULE(floor(time * 1.1) & 1), { vite: 6 })
      if (etape === 'fini') return { done: true, hold: true, view: A.vue(derniere, derniere, 1) }
      if (t.film) return {}
      if (etape === 'perdu') {
        T += dt
        return { hold: true, view: A.vue(derniere, derniere, 1), ...(T > 3 ? { failed: cause } : {}) }
      }
      if (etape === 'egares') return egares(dt, i)
      if (etape === 'rejoins') return rejoins(dt)
      if (etape === 'ronde') return tourner(dt, i)
      if (etape === 'voix') return laVoix(dt, i)
      return { hold: true, ...(derniere ? { view: A.vue(derniere, derniere, 1) } : {}) }
    },
    clear() {
      if (t.b) b.tempo = 1
      t.flou = 0
      ote?.()
      visee.clear?.()
      moi.prend('d', null)
      A.clear()
      ui.etat.prenom = ui.etat.touche = null
    },
  }
})
