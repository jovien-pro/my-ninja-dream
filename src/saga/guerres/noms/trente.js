import { Group, Vector3 } from 'three'
import { Batch, CLOTH, tint } from '../../../geo.js'
import { acte } from '../theatre.js'
import { double, pose, DEBOUT, LIBRE } from '../double.js'
import { bandes } from '../armee/bande.js'
import { nao } from '../../cast/nao.js'
import { CORPS, MAIGRE, quelqu_un } from './gens.js'
import { CRI, COUCOU } from './bras.js'
import { CEUX, APPELLENT } from './paix.js'
import { BALAIE } from './enchante.js'
import { amis, clamp, lisse, loin, mix, xy, hors } from './amis.js'
import { balai, gourde, hachoir, hampe, noeud } from './objets.js'
import { ENROULE } from './herbe.js'
import { ombre } from './ombre.js'
import { terne } from './terne.js'
import { RAYON, RONDES } from './rondes.js'
import { NORD, R, SUD, W, cap, ici, libre, local, monte, oeil, plans, soldat } from './lieu.js'

// Sixth moment. A name only holds if somebody says it while the wave goes by. Kiyose
// has a voice for thirty of them; we have legs. So one runs on the crest, a few metres
// in front of forgetting, in a crowd that has almost stopped, from one raised head to
// the next. The third time, those who were held run with us. And she who called all
// day long is not called by anybody.
const { hypot, sin, cos, min, max, abs, floor, sqrt, exp, PI } = Math

// ---- The pole, from the bottom knot to the top one
export const TRENTE = ['Tetsuzô', 'Ranko', 'Wahei', 'Suekichi', 'Tokue', 'Kuni', 'Matsuzo', 'Otane', 'Ginzo', 'Kisaku', 'Teiji', 'Komako', 'Torazo', 'Ohisa', 'Kaneyo', 'Sutezo', 'Kenta', 'Naoe', 'Hidezo', 'Haruyo', 'Masakichi', 'Shigezo', 'Tsuyako', 'Kakichi', 'Ryokichi', 'Heiji', 'Tomi', 'Kumakichi', 'Tatsugoro', 'Toyo']
// Who they are, which recruits can be them, and what they say when it has held: that is
// the player's reward, in the middle of a race, so it can be read in one second.
export const QUI = {
  Kuni: ['potière', [3, 5], 'J’ai cassé quoi, encore ?'],
  Matsuzo: ['garde-barrière', [0, 7], 'C’est moi. Ne partez pas !'],
  Otane: ['lavandière', [3, 4], 'Oui ! Quoi ?'],
  Ginzo: ['étameur', [1, 7], 'Encore une fois ?'],
  Kisaku: ['ramoneur', [0, 2], 'C’est exactement ça.'],
  Teiji: ['facteur', [1, 7], 'Du courrier ? Pour moi ?'],
  Komako: ['marchande de graines', [3, 4], 'Ça a pris !'],
  Torazo: ['déménageur', [0, 2], 'Laissez, je le porte.'],
  Ohisa: ['cuisinière', [4, 5], 'Ma mère le criait pareil.'],
  Kaneyo: ['brodeuse', [3, 5], 'Au point arrière, merci.'],
  Sutezo: ['chiffonnier', [1, 7], 'Il est encore bon, celui-là ?'],
  Naoe: ['maîtresse d’école', [4, 5], 'Présente !'],
  Hidezo: ['crieur de marché', [0, 1], 'Deux pour le prix d’un !'],
  Haruyo: ['sage-femme', [3, 5], 'Bien. Respirez, maintenant.'],
  Masakichi: ['maçon', [0, 2], 'Et d’aplomb !'],
  Shigezo: ['horloger', [1, 7], 'J’en étais presque sûr.'],
  Tsuyako: ['danseuse', [3, 4], 'Vous avez couru pour ça ?'],
  Kakichi: ['passeur', [0, 2], 'Je vous suis !'],
  Ryokichi: ['apprenti', [1, 2], 'Et vous, c’est quoi ?'],
  Kenta: ['', [1], 'Oui ?'],
  Toyo: ['', [4], 'Oui, bon. Pas la peine de vous casser la voix.'],
}

// ---- The three strokes. `ou`: where each of them is standing, in the order they are called.
const COUPS = [
  { n: 9, h: { x: 6, z: 18 }, pas: 3.3, fin: 25, vite: 26, faut: 4, rondes: [2, 10], qui: ['Kuni', 'Matsuzo', 'Otane', 'Ginzo', 'Kisaku', 'Teiji'], ou: [[-5, 28], [5, 36], [-6, 44], [6, 54], [-8, 63], [8, 72]] },
  { n: 10, h: { x: 0, z: 30 }, pas: 2.6, fin: 29, vite: 30.6, faut: 5, rondes: [10, 22], qui: ['Komako', 'Torazo', 'Ohisa', 'Kaneyo', 'Sutezo', 'Naoe', 'Hidezo', 'Haruyo', 'Masakichi'], ou: [[-4.6, 40], [4.4, 49], [-11.6, 57], [-12.8, 65], [-15.5, 71], [-18, 78], [12, 58], [14.5, 66], [17.5, 74]] },
  { n: 11, h: { x: -4.4, z: 41 }, pas: 2.3, fin: 40, vite: 25.6, faut: 0, rondes: [22, 39], qui: ['Shigezo', 'Tsuyako', 'Kakichi', 'Ryokichi'], ou: [[2, 48], [8, 56], [14, 62], [16.8, 67]] },
]
const LENT = 0.17, TIENT = 1.2, KENTA = [18.7, 83.6], TOYO = [16.7, 81.1], PORTE = [6, 61], AVANT = 11
export const BANNIERE = ['Kenta', 'Sen', 'Mutsu', 'Aoi', 'Tokuro', 'Rei', 'Nami']
const FIL = { rino: { x: -2.3, z: 80.9 }, kaede: { x: -0.9, z: 80.3 }, takeru: { x: 1.5, z: 81.4 } }
// Each name that holds is one note higher than the one before: they write the tune.
const NOTES = [294, 330, 349, 392, 440, 466, 523, 587, 659, 698, 784]

const VIENT = ['On m’appelle ?', 'J’arrive !', 'C’est bien moi, ça ?', 'Ne bougez pas, je viens.', 'Où ça, ici ?', 'Me voilà. Et maintenant ?', 'Oui, oui !', 'Parlez plus fort !', 'Je suis encore moi, là ?']
const PAR_ICI = ['Par ici !', 'Levez la main !', 'Regardez-moi !', 'Marchez vers moi !', 'Oui, vous !', 'Ne bougez plus. Si, venez !'], ENCORE = ['Encore un peu !', 'Encore dix pas !', 'Ne vous arrêtez pas !']
const TARD = ['Qui ça ?', 'Vous me confondez.', 'Il n’y a personne de ce nom, ici.', 'C’est joli. C’est qui ?']
const COURENT = [
  ['Quelqu’un qui court', 'On court où ?'], ['takeru', 'Devant !'], ['Quelqu’un qui court', 'Dites le mien, je dis le vôtre !'], ['Kumeji', 'Ça mord !'],
  ['takeru', 'Toi, avec le seau ! Je ne sais pas qui tu es ! Moi, c’est Takeru !'], ['Quelqu’un qui court', 'Je l’ai ! Au suivant !'], ['Quelqu’un qui court', 'Ne vous arrêtez pas pour me remercier !'],
]

// ---- What a hand does, and a mouth
const HELE = pose(DEBOUT, { hanches: [0, 0.04, -0.02, -0.1, 0, 0], torse: [-0.08, 0, 0], tete: [0.16, 0, 0], g: [-0.09, 0.62, -0.2, -0.9, -0.45, -0.1, 0.4, 0, 0.05] })
const SOUFFLE = pose(DEBOUT, { hanches: [0, 0.1, 0.02, -0.2, 0, 0], torse: [-0.26, 0, 0], tete: [-0.12, 0, 0], g: [-0.12, 0.05, -0.2, -0.9, -0.2, 0.3, 0, 0.2, 0.4] })
// Upright, chin up, so that one can read it.
const LIT = pose(DEBOUT, { hanches: [0, 0.03, 0, -0.04, 0, 0], torse: [-0.03, 0, 0], tete: [0.14, 0, 0], g: [-0.12, 0.05, -0.2, -0.9, -0.2, 0.3, 0, 0.2, 0.4] })
const PERDUE = pose(DEBOUT, { tete: [0.06, 0.1, 0], g: [-0.12, 0.44, -0.27, -0.95, -0.45, -0.1, 0.4, 0, 0.1], d: [0.12, 0.42, -0.28, 0.95, -0.45, -0.1, -0.4, 0, 0.1] })
const POIGNET = pose(DEBOUT, { torse: [-0.1, 0.06, 0], tete: [-0.24, 0.12, 0], g: [-0.03, 0.27, -0.33, -1, -0.45, 0.1, 0.5, 0.1, 0.5], d: [0.08, 0.2, -0.31, 1, -0.4, 0.2, 0, 0.3, 0.6] })
const CASSE = pose(CRI, { hanches: [0, 0.12, -0.03, -0.24, 0, 0], torse: [-0.24, 0, 0], tete: [0.24, 0, 0] })
// A turn of bandage round a very long wrist, and one word on it.
function poignet(mat) {
  const q = new Batch(), g = new Group()
  for (let i = 0; i < 4; i++) q.ring(0, 0.03 + 0.014 * i, 0, 0.034, 0.03, 0.008, tint(0xf3eddc, 0.92 + 0.04 * (i % 2)), CLOTH, 14, 5)
  for (let i = 0; i < 6; i++) q.box(-0.02 + 0.008 * i, 0.048 + 0.004 * sin(i * 3), -0.037, 0.004, 0.016 + 0.006 * (i % 2), 0.003, 0x2a2530, 0, CLOTH)
  q.pipe([[0.03, 0.03, 0.01], [0.05, -0.02, 0.02], [0.048, -0.09, 0.015]].map((p) => new Vector3(...p)), [0.008, 0.007, 0.004], 0xf3eddc, CLOTH, 5)
  q.mesh(g, mat)
  return g
}

export default acte({ sur: 'La bataille des noms', nom: 'Trente prénoms', heure: 1, gens: Object.values(CORPS) }, (t, ctx) => {
  const { b, run, son, ui } = t, S = monte(t, { tambour: false }), h = t.hasard, mat = ctx.game?.celMat, sim = ctx.game?.sim, froid = ombre(t, ctx)
  const memoire = (run.trente ??= { coup: 0, tenus: [], perdus: [], kenta: false })
  if (!t.essai) Object.assign(memoire, { coup: 0, tenus: [], perdus: [], kenta: false })
  let k = memoire.coup, coup = COUPS[k]
  S.loi.coups = 8 + k
  S.fort = 0.7
  froid.va(0.55 + 0.1 * k, 0.01)
  const tous = [], dits = new Set(), dune = (c, fn) => { if (!dits.has(c)) dits.add(c), fn() }
  const compte = () => { run.tenus = memoire.tenus.length; run.perdus = [...memoire.perdus]; if (memoire.kenta) run.kenta = true }
  compte()

  // ---- The crowd. They have scarves again, and it is cold: they hit each other to get warm.
  const reserve = [...COUPS.flatMap((c) => [...c.ou, [c.h.x, c.h.z], [c.h.x, c.h.z + 1.6]]), KENTA, TOYO, PORTE]
  const loge = (x, z, r = 2) => libre(x, z) && !reserve.some(([a, c]) => hypot(a - x, c - z) < r)
  let num = 0
  const melee = []
  function paire(x0, x1, z0, z1) {
    let x = 0, z = 0, n = 0
    do (x = mix(x0, x1, h())), (z = mix(z0, z1, h())); while ((!loge(x, z) || !libre(x + 0.7, z + 0.7) || !libre(x - 0.7, z - 0.7)) && n++ < 50)
    const a = h() * 2 * PI
    for (const s of [0, 1]) {
      const f = soldat(t, s, num++, x + s * 1.4 * sin(a), z + s * 1.4 * cos(a), h() * 2 * PI)
      S.loi.inscrit(f)
      Object.assign(f, { porte: null, gris: 1, cendre: 1, bat: true, foyer: { x, z } })
      melee.push(f), tous.push(f)
    }
  }
  for (let i = 0; i < 36; i++) paire(-6.6, 6.6, 21, 50.5)
  for (let i = 0; i < 70; i++) paire(-16, 15, 52.5, 78)
  for (let i = 0; i < 9; i++) i < 5 ? paire(12.5, 17.5, 64, 82) : paire(15, 30, 87.5, 93)
  const charge = (f) => { b.libre(f); f.tenue = null; const p = local(f.p), l = loin(p, f.foyer); b.charge(f, ...(l > 9 ? Object.values(ici(f.foyer.x, f.foyer.z)) : [f.p.x, f.p.z])) }
  for (const f of melee) b.charge(f, f.p.x, f.p.z)
  b.aTerre = (f) => { if (!f.tombeur) t.apres(5 + 6 * h(), () => { if (f.etat === 'terre') b.releve(f), t.apres(1.4, () => f.etat === 'libre' && f.bat && charge(f)) }) }
  // Up there, at the stairs, a few who have forgotten what they are waiting for wait well.
  const N = double(t, { id: 'nao', name: 'nao', look: 'nao', person: nao }, ...xy(1.5, -1.5), SUD)
  if (t.vu) N.objet('d', gourde(mat), { p: [0, -0.1, 0.012], tour: [-1.3, 0, 0] })
  for (let i = 0; i < 9; i++) {
    const x = (i % 2 ? 0.55 : -0.5) + 0.16 * (h() - 0.5), z = -0.9 + 0.62 * i
    const f = i ? soldat(t, i & 1, 160 + i, x, z, NORD + 0.3 * (h() - 0.5), { kit: 'libre' }) : quelqu_un(t, 'tetsuzo', ...xy(0.35, -1.3), NORD, { kit: 'libre' })
    S.loi.inscrit(f, i ? '' : 'Tetsuzô')
    Object.assign(f, { etat: 'scene', solide: true, porte: null, gris: 1, cendre: 1, tenue: i % 3 ? 'regarde' : 'oublie' })
    tous.push(f)
  }

  // ---- Those who tie. They hold a name, so their hands know whose they are.
  const B = S.g ? bandes(S.g, mat, RONDES.length) : null, noueurs = []
  if (B) t.props.add(B)
  let faites = 0
  const pose_ronde = (i) => B?.rond(i, { x: RONDES[i].x, y: 0, z: RONDES[i].z, r: RAYON, a: i * 2.4, sol: true })
  function loge_(m) {
    // Three round the same ring; then the next one.
    const pris = (i) => noueurs.filter((o) => o !== m && o.i === i)
    let i = min(faites, RONDES.length - 1)
    while (i < RONDES.length - 1 && pris(i).length >= 3) i++
    m.i = i
    m.part = [0, 1, 2].find((p) => !pris(i).some((o) => o.part === p)) ?? floor(3 * h())
    const r = RONDES[i], a = i * 2.4 + m.part * 2.1, x = r.x + (RAYON + 0.42) * sin(a), z = r.z + (RAYON + 0.42) * cos(a), { f } = m
    m.la = false
    Object.assign(f, { tenue: null, assise: false, tempo: undefined })
    f.but = { ...ici(x, z), yaw: cap({ x, z }, r), pace: 2.3 + 1.4 * h(), stop: 0.15, arrive: () => { m.la = true; f.tenue = 'soigne'; f.tempo = 0.75 + 0.5 * f.grain } }
  }
  function noueur(f, net = false) {
    if (noueurs.some((o) => o.f === f)) return
    for (const o of b.tous) if (o.rival === f) o.rival = null
    b.libre(f)
    b.depose(f)
    Object.assign(f, { etat: 'scene', solide: false, bat: false, style: '', regard: null, rival: null, assaut: false, alerte: false, cible: null, dit: 1e4 })
    const m = { f }
    noueurs.push(m)
    loge_(m)
    if (net) Object.assign(f.p, { x: f.but.x, z: f.but.z }), (f.yaw = f.but.yaw), b.pose(f), f.but.arrive(), (f.but = null)
    return m
  }
  function avance_rondes(n) {
    n = min(RONDES.length, floor(n))
    while (faites < n) {
      pose_ronde(faites++)
      for (const m of noueurs) if (m.i < faites && faites < RONDES.length) loge_(m)
    }
  }
  const met = ({ affiche, syl, cri, par, geste, ...d }, x, z, yaw = 0) => { const f = b.recrute({ ...ici(x, z), yaw, ...d }); S.loi.inscrit(f, d.nom); tous.push(f); return Object.assign(f, { vedette: true, etat: 'scene' }) }
  avance_rondes(coup.rondes[0])
  // Everybody who was brought back before the sun went down, with whoever was calling them.
  const la = run.paix?.la ?? ['sakubei', 'gombei', 'masue', 'kimie'], anciens = []
  for (const id of la) for (const d of [CEUX[id], APPELLENT[id]]) if (d) anciens.push(met(d, 0, 90))
  const kumeji = quelqu_un(t, 'kumeji', ...xy(0, 90), NORD, { kit: 'libre' })
  S.loi.inscrit(kumeji, 'Kumeji'), tous.push(kumeji), anciens.push(kumeji)
  for (const f of anciens) f.extra_ = true, noueur(f, true)
  for (let i = 0; i < 5; i++) { const f = soldat(t, i & 1, 170 + i, 0, 90, 0, { kit: 'libre' }); S.loi.inscrit(f); tous.push(f); noueur(f, true) }
  const tokue = quelqu_un(t, 'tokue', ...xy(-3.6, 80.2), SUD + 0.4, { kit: 'libre' })
  S.loi.inscrit(tokue, 'Tokue'), tous.push(tokue)
  Object.assign(tokue, { etat: 'scene', solide: false, dit: 1e4, tenue: 'soigne', vedette: true })

  // ---- Somebody whose name is on the pole
  const habille = (nom) => {
    const [metier, corps] = QUI[nom], i = TRENTE.indexOf(nom)
    const more = nom === 'Toyo' ? { size: 0.88, kit: 'libre', extra: ['foulard', 'ceinture'], habits: { haut: 0x7a6f8c, bas: 0x4a4356, cheveux: 0xe9e4d8, peau: 0xe6b894 } } : nom === 'Kenta' ? { size: 1, kit: 'libre', habits: { haut: 0x5f7196, bas: 0x3f4650, cheveux: 0x2b201b, peau: 0xe6b894 } } : {}
    return { nom, metier, body: corps[floor(h() * corps.length)], camp: i & 1, more }
  }
  function cree(nom, [x, z], { tenu = false } = {}) {
    const q = habille(nom), f = soldat(t, q.camp, 180 + TRENTE.indexOf(nom), x, z, h() * 6.28, { body: q.body, nom, ...q.more })
    f.metier = q.metier
    S.loi.inscrit(f, nom)
    tous.push(f)
    if (tenu) return f
    Object.assign(f, { porte: null, gris: 1, cendre: 1, foyer: { x, z }, bat: true })
    const o = { nom, metier: q.metier, num: TRENTE.indexOf(nom) + 1, f, x, z, etat: 'attend', appels: 0, dit: 0, repos: 0 }
    f.cible = o
    return o
  }
  for (const nom of memoire.tenus) noueur(cree(nom, [0, 88], { tenu: true }), true)
  let Q = [], ci = 0, kenta = null, toyo = null
  const connue = (o) => o.etat === 'leve' || o.etat === 'vient'

  // ---- Kiyose, her pole, and the four of us
  const poleDe = (c) => ({ x: c.h.x + 0.44, z: c.h.z - 0.12 }), aCote = (c) => ({ x: c.h.x - 0.1, z: c.h.z + 1.75, yaw: NORD - 0.28 })
  const depart = aCote(coup), A = amis(t, ctx, tous, { depart, ou: { rino: { ...FIL.rino, yaw: SUD + 0.5 }, kaede: { ...FIL.kaede, yaw: SUD - 0.4 }, takeru: { ...FIL.takeru, yaw: NORD } } }), { H, moi, C } = A
  for (const c of A.eux) c.couleur.met(true, true), (c.occupe = 'fil')
  const K = double(t, 'kiyose', ...xy(poleDe(coup).x, poleDe(coup).z), SUD), G = double(t, MAIGRE, ...xy(-6.6, 24.5), SUD), Kc = terne(t, K, true), Gc = terne(t, G)
  Kc.met(true, true), Gc.met(false, true)
  K.id = 'kiyose'
  if (t.vu) {
    K.objet('g', hachoir(mat), { p: [0, -0.12, 0], tour: [1.2, 0, 0.2] })
    G.objet('d', balai(mat), { p: [0, -0.09, 0], tour: [-0.35, 0, 0] })
    G.objet('g', poignet(mat), { p: [0, 0.01, 0] })
  }
  let balaie = true, monte_ = null
  G.vie = (o, time) => { if (!balaie) return; const p = BALAIE(sin(time * 2.1)); for (let i = 0; i < 40; i++) o[i] = p[i] }
  const drapeau = t.etendard({ names: BANNIERE, ...ici(coup.h.x, coup.h.z), yaw: PI, open: 1 }), bois = t.vu ? hampe(mat, TRENTE) : null
  if (bois) S.g.add(bois), t.props.add({ update() {}, clear() { bois.traverse((o) => o.userData.jette?.()) } })
  let doigt = 5 + COUPS.slice(0, k).reduce((n, c) => n + c.qui.length, 0) + (k > 1 ? 1 : 0), leDoigt = doigt
  const surBois = () => ({ ...ici(coup.h.x + 0.035, coup.h.z + 0.03), y: noeud(clamp(leDoigt, 1, 30)) })
  function plante(c) {
    drapeau.p.x = R.x + c.h.x, drapeau.p.z = R.z + c.h.z
    if (bois) bois.position.set(c.h.x, 0, c.h.z)
    const p = poleDe(c)
    K.place(...xy(p.x, p.z), SUD).tient(DEBOUT, { sec: true })
    K.prend('d', surBois)
  }
  plante(coup)

  let etape = 'film', temps = 0, derniere = null, onde = null, vue = null, prochain = 1, retard = 0, rang = 0, levres = null, su = false, pas = null, coureurs = [], fil = 0, taille = 6, cris = 0, vite = 0, avant = null, coeur = 0, chut = 0, attente = 0, biais = 0, tenusIci = 0, hesite = false, cause = false, ici_ = 2 * k, encore = 0, porte = null
  // Whoever has fallen already is asked for a little less.
  const duree = () => TIENT * (1 + 0.3 * min(3, t.essai)) // and a call of theirs holds for longer
  const faut = () => max(2, coup.faut - t.essai)
  const front = (p) => hypot(p.x - W.x, p.z - W.z) - (onde?.parti?.r ?? 0), zDe = (x) => W.z + sqrt(max(0, (onde?.parti?.r ?? 0) ** 2 - x * x))
  const pan = (p) => A.pan(p.x, p.z)
  // A conversation that nobody cuts: while it lasts, names are only waved at.
  const cause_ = (l, puis) => { cause = true; t.dis(l, () => { cause = false; puis?.() }) }
  const tais = () => { cause = false; t.tais() }

  // ---- The calm: a name every three seconds, and somewhere, a head that comes up
  function prepare() {
    coup = COUPS[k]
    memoire.coup = k
    S.corneilles.revient?.()
    S.onde.ferme()
    onde = null
    temps = 0
    ci = 0
    prochain = 0.9
    tenusIci = 0
    bobine = 0
    su = false
    levres = null
    b.tempo = 1
    if (sim) sim.elan = false
    // After a fall, they are the same people, elsewhere.
    const ou = [...coup.ou]
    if (t.essai) for (let i = ou.length - 1; i > 0; i--) { const j = floor(h() * (i + 1)); if (abs(ou[i][1] - ou[j][1]) < 26) [ou[i], ou[j]] = [ou[j], ou[i]] }
    Q = coup.qui.map((nom, i) => cree(nom, ou[i]))
    for (const o of Q) b.charge(o.f, o.f.p.x, o.f.p.z)
    kenta = toyo = null
    if (k === 1 && !memoire.kenta) {
      kenta = cree('Kenta', KENTA)
      // Nobody has called him. He has been listening for a while.
      Object.assign(kenta.f, { etat: 'scene', solide: true, bat: false, porte: 'Kenta', gris: 0, cendre: 0, tenue: 'ecoute', yaw: cap({ x: KENTA[0], z: KENTA[1] }, coup.h) })
      kenta.etat = 'leve'
      kenta.seul = true
    }
    if (k === 2) {
      toyo = cree('Toyo', TOYO)
      Object.assign(toyo.f, { etat: 'scene', solide: true, bat: false, ferme: true, tenue: 'regarde', yaw: cap({ x: TOYO[0], z: TOYO[1] }, { x: 14.7, z: 87.1 }) })
      ralliement()
    }
    etape = 'calme'
  }
  function appelle(o) {
    doigt = o.num
    K.joue([[0, HELE, 15], [0.75, DEBOUT, 8]], { fin: 1.1 })
    t.crie('kiyose', k === 2 ? `${o.nom}.` : `${hesite ? '… ' : ''}${o.nom} !`, k === 2 ? { mood: 'épuisé' } : undefined)
    hesite = false
    ui.etat.prenom = { text: o.nom, note: o.metier, reste: 2 }
    t.apres(0.55, () => leve(o))
  }
  // Somebody has heard. They stop, and that is what one sees: the only one who does not move.
  function leve(o) {
    const { f } = o
    if (o.etat !== 'attend') return
    for (const g of b.tous) if (g.rival === f) g.rival = null
    b.libre(f)
    S.loi.rends(f, o.nom, { propage: true, reste: 20 })
    if (f.etat === 'terre') b.releve(f)
    Object.assign(f, { etat: 'scene', bat: false, solide: true, rival: null, assaut: false, alerte: false, regard: null, tenue: 'ecoute' })
    const p = local(f.p)
    if (loin(p, o) > 2.6) f.but = { ...ici(o.x, o.z), yaw: cap(o, coup.h), pace: 2.6, stop: 0.3 }
    else f.but = null, (f.yaw = cap(p, coup.h))
    o.etat = 'leve'
    son.reponse?.('mot', pan(p), loin(p, H))
  }
  // They come towards us, and as far again on the other side: that is how one leads them.
  function attire(o) {
    const { f } = o, p = local(f.p), l = loin(p, H) || 0.01, u = { x: (H.x - p.x) / l, z: (H.z - p.z) / l }
    let m = 0
    while (m < 8 && libre(p.x + u.x * (m + 0.5), p.z + u.z * (m + 0.5)) && p.z + u.z * m > 22) m += 0.5
    o.appels++
    moi.joue([[0, o.appels > 1 ? COUCOU : CRI, 18], [0.5, LIBRE, 8]], { fin: 0.8 })
    cause ? son.reponse?.('sifflet', 0, 1) : t.crie('hero', o === kenta ? 'Kenta !' : `${o.nom} ! ${o.appels > 1 ? ENCORE[encore++ % ENCORE.length] : PAR_ICI[ici_++ % PAR_ICI.length]}`)
    o.etat = 'vient'
    f.tenue = null
    f.but = { ...ici(p.x + u.x * m, p.z + u.z * m), pace: 4.4, stop: 0.3, arrive: () => { o.etat = 'leve'; f.tenue = 'ecoute'; f.but = null } }
    if (o.nom === 'Kenta') return void leKenta()
    if (o.appels === 1) t.apres(0.7, () => { if (cause || t.parle || etape !== 'calme') return; const l = t.pioche('vient', VIENT); if (l) t.crie(o.nom, l) })
  }
  // Seventeenth knot. She has said that one enough. We have not.
  function leKenta() {
    if (dits.has('kenta')) return
    dits.add('kenta')
    chut = 5.2
    hesite = true
    K.tourne(cap({ x: K.x - R.x, z: K.z - R.z }, local(kenta.f.p)))
    t.apres(0.8, () => cause_([['Kenta', 'Oui ?'], ['Kenta', 'J’ai cru qu’elle m’avait sauté.', { mood: 'peine' }]]))
  }

  // ---- The third time, we are not alone
  function ralliement() {
    const choisis = [...anciens, ...noueurs.filter((m) => !m.f.extra_ && m.f.nom && m.f.nom !== 'Kenta').map((m) => m.f)].slice(0, 13)
    coureurs = choisis.map((f, i) => {
      const j = noueurs.findIndex((m) => m.f === f)
      if (j >= 0) noueurs.splice(j, 1)
      const x = -7 + (15.5 * i) / max(1, choisis.length - 1), z = 46.2 + 1.5 * (i % 3) + 0.5 * h()
      Object.assign(f, { tenue: null, tempo: undefined, solide: false, assise: false, etat: 'scene' })
      Object.assign(f.p, ici(mix(-3, 3, h()) + x * 0.3, 66 + 6 * h()))
      b.pose(f)
      f.but = { ...ici(x, z), yaw: cap({ x, z }, coup.h), pace: 5.4 + h(), stop: 0.3, arrive: () => (f.tenue = i % 3 === 1 ? 'soutenu' : 'regarde') }
      return { f, x, z, i, t: 0.6 + 1.4 * h(), w: h() * 6 }
    })
    // One of the names we could not get to, the last time: somebody else has it now.
    const nom = memoire.perdus.find((q) => COUPS[1].qui.includes(q)), c = coureurs[3]
    porte = null
    if (nom && c) {
      const f = cree(nom, PORTE, { tenu: true })
      Object.assign(f, { etat: 'scene', solide: true, tenue: 'ecoute', yaw: cap({ x: PORTE[0], z: PORTE[1] }, coup.h), crieur: c.f })
      porte = { nom, f, c }
      c.x = 4.6
    }
    C.takeru.occupe = 'court'
    C.takeru.d.place(...xy(4.5, 66), NORD).va(...xy(0.6, 45.4), 6.5, cap({ x: 0.6, z: 45.4 }, coup.h))
  }
  const nomDe = (i) => coureurs[i % max(1, coureurs.length)]?.f.nom ?? 'Quelqu’un'
  // Those who were saved come for the names. Three pictures, and what one wants to do
  // next is what she asks: come nearer.
  function relais() {
    etape = 'film'
    tais()
    ui.etat.touche = null
    const p = local(K), Kk = { id: 'kiyose', x: p.x, z: p.z }, [u0, u1, u2, u3] = coureurs, T = { x: p.x + 0.5, z: p.z + 1.55 }, ou = { x: p.x + 4.4, z: p.z + 3.4 }
    const va = (c, x, z) => { if (c) c.f.but = null, (c.f.tenue = null), Object.assign(c.f.p, ici(x, z)), (c.f.yaw = cap({ x, z }, p)), b.pose(c.f) }
    // They leave with their name: past the lens, and back into the line.
    const file = (c, x, z) => { if (c) c.f.tenue = 'crie.course', (c.f.but = { ...ici(x, z), pace: 5.8, stop: 0.4, arrive: () => { c.f.tenue = null; c.f.but = { ...ici(c.x, c.z), yaw: cap(c, coup.h), pace: 5, stop: 0.3, arrive: () => (c.f.tenue = 'regarde') } } }) }
    const un = { de: [p.x + 1.05, 1.66, p.z - 1.25], vers: [p.x + 0.1, 1.36, p.z + 2.2] }, deux = { de: [p.x - 1.75, 1.32, p.z + 4.1], vers: [p.x + 0.1, 1.3, p.z + 0.2] }
    const deuxieme = porte ? `Tomi ! Et Kumakichi ! Et ${porte.nom}, tant qu’on y est !` : 'Tomi ! Et Kumakichi !'
    plans(t, [
      { ...un, de2: [p.x + 0.95, 1.64, p.z - 1.05], fov: 37, s: 5.8, net: true, vide: 0.6, quand: [
        [0, () => { A.rends(); A.fixe({ ...ou, yaw: cap(ou, p) }); K.tourne(SUD).tient(DEBOUT, { vite: 8 }); va(u1, p.x - 0.1, p.z + 2.2), va(u0, p.x + 0.95, p.z + 2.4), va(u2, p.x - 1.1, p.z + 3.3), va(u3, p.x + 1.9, p.z + 3.5); for (const c of [u0, u1, u2, u3]) if (c) c.f.tenue = 'regarde'; A.degage(un.de, un.vers, 0.9)() }],
      ], dit: [[0.3, nomDe(1), 'Il paraît qu’il faut des jambes.'], [2.2, 'kiyose', 'Il faut des voix. La mienne est finie.', { mood: 'épuisé' }], [4.4, nomDe(0), 'On a les deux. Donnez.']] },
      { ...deux, de2: [p.x - 1.6, 1.34, p.z + 3.8], fov: 42, s: porte ? 6.2 : 5, net: true, vide: 0.6, quand: [
        [0, () => { A.rends(); va(u2, p.x - 0.75, p.z + 1.35), va(u3, p.x + 0.95, p.z + 1.3), va(u1, p.x - 2.6, p.z + 1), va(u0, p.x + 2.4, p.z + 0.9); A.degage(deux.de, deux.vers, 0.8)() }],
        [0.9, () => file(u2, p.x - 3.6, p.z + 8)], [porte ? 3.5 : 3.1, () => file(u3, p.x + 1.4, p.z + 8)],
      ], dit: [[0.2, 'kiyose', 'Heiji.', { mood: 'épuisé' }], [0.9, nomDe(2), 'Heiji ! Il est à moi !'], [2.3, 'kiyose', 'Tomi. Kumakichi.', { mood: 'épuisé' }], [3.4, nomDe(3), deuxieme]] },
      { ...A.sur(Kk, T, { sens: -1, s: 4, ht: 1.5, fov: 34 }), quand: [
        [0, () => { A.rends(); C.takeru.d.place(...xy(T.x, T.z), cap(T, p)).tient(DEBOUT, { sec: true }); A.degage([p.x - 0.7, 1.5, p.z - 0.8], [T.x, 1.4, T.z], 0.9)(); file(u0, p.x + 4, p.z + 8), file(u1, p.x - 4, p.z + 7) }],
        [3.5, () => C.takeru.d.va(...xy(p.x + 2.6, p.z + 7), 6.5, SUD)],
      ], dit: [[0.2, 'kiyose', 'Tatsugoro.', { mood: 'épuisé' }], [1.1, 'takeru', 'Tatsugoro ! Je ne sais pas l’écrire, mais je l’ai !', { mood: 'joie' }]] },
    ], () => {
      A.rends()
      A.lache()
      etape = 'calme'
      attente = 0.01
      doigt = 30
      t.crie('kiyose', 'Trente. Viens plus près. Encore.', { mood: 'épuisé' })
    })
    return {}
  }

  // ---- The calm, one image after the other
  function calme(dt, i) {
    temps += dt
    ui.etat.touche = null
    chut -= dt
    if (!onde && ci < Q.length && chut <= 0 && temps > prochain) {
      if (!cause && (!t.parle || (retard += dt) > 2.2)) {
        retard = 0
        const o = Q[ci++]
        prochain = temps + coup.pas
        appelle(o)
        if (k === 0 && ci === 3) t.apres(1.5, () => cause_([['kiyose', 'Elle me regarde comme un buffet. Suivant.', { mood: 'colère' }], ['hero', 'Attendez. Derrière vous.'], ['kiyose', 'Ne me console pas. Cours.']])), (prochain += 3.6)
        if (k === 1 && ci === 5) t.apres(1.6, () => { doigt = 17; t.apres(0.6, () => { doigt = 18; t.crie('kiyose', 'Celui-là, je l’ai assez dit.', { mood: 'peine' }) }) }), (prochain += 2.6)
      }
    }
    if (k === 2 && ci === Q.length && !dits.has('relais') && !t.parle && temps > prochain) return dits.add('relais'), relais()
    if (k === 2 && attente && !levres && !onde) {
      attente += dt
      const p = local(K)
      if (loin(H, p) < 2.1) return lit_levres()
      if (attente > 5 && !t.parle) dune('viens', () => t.crie('kiyose', 'Plus près. Il ne m’en reste qu’un.', { mood: 'épuisé' }))
      if (attente > 13) return partent()
    }
    if (!onde && (k < 2 ? temps > coup.fin || (ci === Q.length && temps > prochain + 2.5) : false) && !t.parle) partent()

    // The crows have left. Three seconds, and two more for the nave.
    if (onde?.parti && onde.parti.r > rapide()) return crete0()
    if (i.pressed) {
      const o = [...Q, ...(kenta ? [kenta] : [])].filter((q) => q.etat === 'leve').map((q) => ({ q, d: loin(local(q.f.p), H) })).sort((p, q) => p.d - q.d)[0]
      if (o && o.d < 6) attire(o.q)
      else if (loin(H, local(K)) < 2.4 && !t.parle && k < 2) t.crie('kiyose', t.pioche('kk' + k, k ? ['J’ai dit : cours.', 'Tu me fais de l’ombre. J’ai besoin de voir mes nœuds.'] : ['Pas moi. Eux.', 'Je n’entends rien. C’est normal ?']) ?? 'Cours.')
    }
    const leves = [...Q].filter((q) => connue(q)), pres = [...leves, ...(kenta?.etat === 'leve' ? [kenta] : [])].map((q) => ({ q, d: loin(local(q.f.p), H) })).sort((p, q) => p.d - q.d)[0]
    if (pres && pres.d < 6 && pres.q.etat === 'leve') ui.etat.touche = { text: pres.q.appels ? `Appui : ${pres.q.nom} te suit encore un peu` : `Appui : ${pres.q.nom} fera quelques pas vers toi` }
    const frais = leves.filter((q) => !q.appels).sort((p, q) => loin(local(p.f.p), H) - loin(local(q.f.p), H))[0]
    const cible = onde ? suivant() : k === 2 && attente ? { nom: 'Kiyose', p: local(K) } : frais && { nom: frais.nom, p: local(frais.f.p) }
    const text = onde ? 'Les corneilles sont parties. Va te placer près du premier.' : k === 2 && attente ? 'Elle n’a plus de voix. Approche-toi d’elle.' : k === 0 && temps < 12 ? 'Kiyose crie un prénom, et quelqu’un lève la tête. Va le chercher.' : k === 1 ? 'Rapproche-les du milieu : l’onde va plus vite, cette fois.' : 'Rassemble-les avant que les corneilles s’envolent.'
    return { text, meter: 1 - clamp(temps / (coup.fin + 3)), ...(cible ? { target: { name: cible.nom, ...ici(cible.p.x, cible.p.z) } } : {}) }
  }
  const rapide = () => min(...[...Q, ...(toyo ? [toyo] : [])].filter((o) => o.etat !== 'perdu').map((o) => { const p = local(o.f.p); return hypot(p.x - W.x, p.z - W.z) })) - AVANT
  function partent() {
    if (onde) return
    tais()
    onde = S.coup({ vite: coup.vite * (1 - 0.08 * min(4, t.essai)), dans: 3, passe })
    if (sim) sim.elan = true
    if (k === 0) t.apres(0.3, () => t.crie('kiyose', 'Voilà mes corneilles. Va-t’en !', { mood: 'peur' }))
    if (k === 1) t.apres(0.3, () => t.crie('kiyose', 'Elles s’envolent. File !', { mood: 'peur' }))
  }
  // From her lips. One does not hear it: one sees it.
  function lit_levres() {
    etape = 'levres'
    levres = 0
    tais()
    const p = local(K)
    A.fixe({ x: p.x - 0.12, z: p.z + 1.12, yaw: NORD })
    moi.montre(false)
    K.tourne(SUD).tient(LIT, { vite: 9 })
    A.degage([p.x + 0.5, 1.5, p.z + 1.1], [p.x, 1.4, p.z], 1)()
    vue = oeil([p.x + 0.3, 1.5, p.z + 1.02], [p.x + 0.01, 1.47, p.z - 0.05], 27)
    return { hold: true, view: vue }
  }
  // The player gets the hero back with his eyes on those who are about to be called.
  function versEux() {
    const n = coup.ou.length, c = { x: coup.ou.reduce((a, q) => a + q[0], 0) / n, z: coup.ou.reduce((a, q) => a + q[1], 0) / n }
    A.fixe({ x: H.x, z: H.z, yaw: cap(H, c) })
    A.lache()
  }
  function auxLevres(dt) {
    levres += dt
    K.parle = levres > 0.9 && levres < 1.7
    if (levres > 1) su = true, (ui.etat.prenom = { text: 'Toyo', note: 'sur ses lèvres', reste: 0.3 })
    if (levres > 2.9) {
      K.parle = false
      moi.montre(true)
      A.rends()
      versEux()
      etape = 'calme'
      // She lets go of the pole to put her hands round her mouth. Nobody notices.
      K.prend('d', null)
      const q = { x: coup.h.x + 1.15, z: coup.h.z + 1.55 }
      K.va(...xy(q.x, q.z), 1.6, cap(q, { x: TOYO[0], z: TOYO[1] }))
      t.apres(1.2, () => K.tient(CRI, { vite: 6 }))
      toyo.etat = 'leve'
      partent()
      t.apres(0.4, () => t.crie('hero', 'La vieille dame, là-bas !'))
      vue = null
    }
    return { hold: true, ...(vue ? { view: vue } : {}), text: 'On n’entend rien. Regarde sa bouche.' }
  }

  // ---- The crest ------------------------------------------------------------------------------
  // The next one the wave will reach and that we can still get to.
  const restants = () => [...Q, ...(kenta?.appels ? [kenta] : []), ...(toyo && su ? [toyo] : [])].filter((o) => (connue(o) || o.etat === 'dit') && front(local(o.f.p)) > 0).map((o) => ({ o, nom: o.nom, p: local(o.f.p), r: front(local(o.f.p)) })).sort((a, c) => a.r - c.r)
  const suivant = () => restants().find((q) => q.o.etat !== 'dit') ?? null
  function crete0() {
    biais = 0
    etape = 'crete'
    rang = 0
    vue = { k: 0, dep: A.objectif() }
    t.secoue(0.18)
    son.chute?.(3)
    ui.etat.touche = null
    fil = 0
    for (const o of [...Q, kenta, toyo]) if (o && o.etat === 'vient') o.etat = 'leve', (o.f.but = null), (o.f.tenue = 'ecoute')
    if (k === 2) for (const c of coureurs) c.f.tenue = null
  }
  // A name, in the middle of the race.
  function crie(o) {
    o.appels++
    o.dit = duree()
    o.repos = duree() + 0.9 - 0.2 * min(3, t.essai)
    o.etat = 'dit'
    if (!o.f.porte) S.loi.rends(o.f, o.nom, { propage: false }), (o.f.dit = 0)
    S.loi.appelle(o.f, duree() * b.tempo)
    moi.joue([[0, CRI, 26], [0.3, LIBRE, 10]], { fin: 0.5 })
    if (o === kenta) o.crie = true
    // Their voice, and the name over a head: what is written down is what they answer.
    son.reponse?.('mot', 0, 0)
    ui.etat.prenom = { text: o.nom, reste: 0.7 }
    son.corde?.(NOTES[min(NOTES.length - 1, rang)] / 2, 0, 0.5)
  }
  // The wave goes by somebody. `tenu`: they were being called.
  function passe(f, tenu) {
    const o = f.cible
    if (o) return tenu && o.etat === 'dit' ? tient(o) : o.etat === 'tenu' ? null : manque(o)
    if (tenu && f.crieur) S.onde.troue(f.p.x, f.p.z, 2.6), (f.crieur = null), (f.aide = true), (f.tenue = 'regarde')
  }
  function tient(o) {
    const { f } = o, p = local(f.p)
    o.etat = 'tenu'
    o.dit = 0
    f.dit = 1e4
    tenusIci++
    if (o.nom === 'Kenta') memoire.kenta = true
    else if (!memoire.tenus.includes(o.nom)) memoire.tenus.push(o.nom)
    compte()
    S.onde.troue(f.p.x, f.p.z, 4)
    // Whoever is near enough hears it too.
    for (const g of b.tous) if (g !== f && g.gris !== undefined && !g.cible && loin(g.p, f.p) < 4) {
      g.porte ? (g.dit = max(g.dit, 1.6)) : S.loi.rends(g, true, { propage: false })
      if (g.bat && g.etat !== 'terre') b.libre(g), (g.etat = 'libre'), (g.bat = false), (g.aide = true), (g.tenue = 'regarde')
    }
    const n = NOTES[min(NOTES.length - 1, rang++)]
    son.corde?.(n, 0, 1), son.corde?.(n * 1.5, 0.09, 0.5)
    son.reponse?.('mot', pan(p), 2)
    f.tenue = 'cornet'
    if (o === toyo) return laDerniere()
    const [, , mot] = QUI[o.nom]
    if (o === kenta && !dits.has('kenta')) return leKenta()
    t.apres(0.45, () => etape === 'crete' && o !== kenta && t.crie(o.nom, mot))
  }
  function manque(o) {
    o.etat = 'perdu'
    o.dit = 0
    o.f.tenue = 'oublie'
    if (o !== kenta && o !== toyo && !memoire.perdus.includes(o.nom)) memoire.perdus.push(o.nom)
    compte()
    const p = local(o.f.p)
    t.apres(2.5, () => { if (o.etat === 'perdu' && etape !== 'perdu') Object.assign(o.f, { bat: true, etat: 'libre', cible: null }), charge(o.f) })
    if (loin(p, H) < 3.5 && !t.parle) t.crie('Quelqu’un', t.pioche('tard', TARD) ?? 'Qui ça ?')
  }
  function camera(dt, but) {
    // From behind and above, so that the line comes into the picture between us and
    // the lens: the nearer it is, the closer we look.
    const f = clamp(front(H) + 2.8, 5.2, 9)
    taille += (f - taille) * (1 - exp(-dt * 2.4))
    // Over there a cliff closes the way back: one looks from the lawn instead.
    biais += (lisse((H.x - 12) / 9) - biais) * (1 - exp(-dt * 3))
    const x = but ? mix(H.x, but.p.x, 0.32) : H.x, vers = [x + 5 * sin(biais * 1.15), 0.75, H.z + 5 * cos(biais * 1.15)], de = [H.x - 0.1 * H.x * (1 - biais) + 0.9 * (1 - biais) - taille * sin(biais * 1.15), 1.9 + taille * 0.36, H.z - taille * cos(biais * 1.15)]
    return { de: hors(de, vers), vers, fov: 54 }
  }
  function crete(dt, i) {
    const o = onde.parti, r = o.r, L = [...Q, ...(kenta?.appels ? [kenta] : []), ...(toyo ? [toyo] : [])].filter((q) => connue(q) || q.etat === 'dit'), finit = !L.length || r > max(...L.map((q) => { const p = local(q.f.p); return hypot(p.x - W.x, p.z - W.z) })) + 2.5
    b.tempo = finit ? min(1, b.tempo + dt * 1.5) : max(LENT, b.tempo - dt * 4.5)
    ctx.game?.turn?.(SUD + biais * 1.15, 1 - exp(-dt * 9))
    t.flou = finit ? 0 : 3
    // Those who were calling: 1.2 seconds, and it is already only half a name.
    for (const q of [...Q, kenta, toyo]) if (q) {
      if (q.repos > 0) q.repos -= dt
      if (q.dit > 0 && (q.dit -= dt) <= 0 && q.etat === 'dit') {
        q.etat = 'leve'
        q.rate = (q.rate ?? 0) + 1
        if (!t.parle || q.rate === 1) t.crie(q.nom, q.rate === 1 ? `${q.nom}, oui, c’est…` : 'Pardon, vous disiez ?', { mood: 'doute' })
      }
    }
    pousse(dt)
    if (k === 2) courent(dt)
    // She is standing in it too. Twice, somebody thought of it.
    const kp = local(K), fk = front(kp)
    if (fk < 3.4 && k < 2) dune('k' + k, () => { t.crie('hero', 'Kiyose !'); S.onde.troue(K.x, K.z, 2.3); t.apres(0.9, () => t.crie('kiyose', k ? 'Va !' : 'Je sais ! Cours !')) })
    if (fk < 0 && k === 2) dune('k2', () => Kc.met(false))
    // A heart, since there is nothing else to be heard.
    if ((coeur -= dt) < 0) { const p = suivant(); coeur = clamp((p?.r ?? 9) / 14, 0.32, 0.85); son.corde?.(73, 0, 0.42), son.corde?.(73, 0.13, 0.26) }

    const c = suivant(), pres = [...Q, kenta, su ? toyo : null].filter((q) => q && (q.etat === 'leve' || q.etat === 'perdu') && q.repos <= 0).map((q) => ({ q, d: loin(local(q.f.p), H) })).sort((p, q) => p.d - q.d)[0]
    ui.etat.touche = pres && pres.q.etat === 'leve' && pres.d < 2.4 ? { text: `Appui : ${pres.q.nom} !`, garde: true } : null
    if (i.pressed && pres && pres.d < 2.4) pres.q.etat === 'leve' ? crie(pres.q) : !t.parle && t.crie('Quelqu’un', t.pioche('tard', TARD) ?? 'Qui ça ?')
    else if (i.pressed && k === 2 && loin(H, kp) < 3.5) dune('pasmoi', () => t.crie('kiyose', 'Pas moi. Elle ! Cours !', { mood: 'colère' }))
    vue.k = min(1, vue.k + dt / 0.55)
    const la_ = camera(dt, c)
    derniere = la_
    if (toyo && toyo.etat !== 'perdu' && toyo.etat !== 'tenu' && front(local(toyo.f.p)) < -0.4) manque(toyo)
    if (toyo?.etat === 'perdu' || (k === 2 && finit && b.tempo >= 1)) return perdu()
    if (finit && b.tempo >= 1) return apres0()
    const n = tenusIci, sur_ = k === 2 ? 5 : Q.length
    return {
      view: A.vue(vue.dep, la_, vue.k), text: finit ? '' : n || rang ? `Appuie quand leur cercle devient doré. Tenus : ${n} sur ${sur_}.` : 'Cours devant l’onde. Appuie quand leur cercle devient doré.',
      meter: clamp((c?.r ?? 0) / 14), ...(c ? { target: { name: c.nom, ...ici(c.p.x, c.p.z) } } : {}),
    }
  }
  // Nobody in this crowd has the time to step aside: they are moved, like curtains.
  function pousse(dt) {
    for (const f of tous) {
      if (f.cible && f.cible.etat !== 'perdu') continue
      const p = local(f.p), x = p.x - H.x, z = p.z - H.z, l = hypot(x, z)
      if (l > 1.15 || l < 0.01) continue
      const s = min(1.15 - l, dt * 9)
      f.p.x += (x / l) * s
      f.p.z += (z / l) * s
    }
  }
  // Thirteen people in a line, four metres in front of the dust, each with a name to say.
  function courent(dt) {
    for (const c of coureurs) {
      const { f } = c, p = local(f.p)
      f.tempo = 1 / b.tempo
      f.dit = 1e4
      const z = zDe(p.x) + 4.2 + 1.3 * sin(c.w + fil * 1.7), x = c.x * 1.35 + 5 * clamp((p.z - 50) / 30) + 1.6 * sin(c.w * 2 + fil * 1.1)
      if (z > p.z + 0.2 || f.but) f.but = { ...ici(libre(x, max(z, p.z) + 1.6) ? x : p.x * 0.8, max(z, p.z) + 1.6), pace: clamp(3.6 + (z - p.z) * 1.5, 2, 8), stop: 0.05 }
      if ((c.t -= dt) > 0) continue
      c.t = 1.1 + 1.2 * h()
      let g = null, best = 3.4
      for (const o of b.tous) if (o !== f && !o.cible && !o.crieur && o.porte && o.gris === 0 && o.dit <= 0) { const l = loin(o.p, f.p), d = front(local(o.p)); if (l < best && d > 0.3 && d < 5) (best = l), (g = o) }
      if (!g) continue
      g.crieur = f
      S.loi.appelle(g, 1.3 * b.tempo)
      f.regard = { x: g.p.x, z: g.p.z }
      t.apres(0.7, () => (f.regard = null))
      son.reponse?.('mot', pan(p), loin(p, H))
    }
    if (porte && !porte.dit && front(local(porte.f.p)) < 3.6) {
      const { nom, f, c } = porte
      porte.dit = true
      S.loi.appelle(f, 2.4 * b.tempo)
      cris = 3.4
      t.crie(c.f.nom, `${nom} !`)
      t.apres(0.9, () => { if (!f.porte) return; memoire.perdus = memoire.perdus.filter((q) => q !== nom); memoire.tenus.includes(nom) || memoire.tenus.push(nom); compte(); t.crie(nom, QUI[nom][2]) })
    }
    fil += dt
    const q = C.takeru, z = zDe(q.x) + 4.6, x = 5 + 2 * sin(fil)
    if (z > q.z) q.d.va(...xy(libre(x, z + 1.5) ? x : q.x, z + 1.5), clamp(3.6 + (z - q.z) * 1.6, 2, 9))
    if ((cris -= dt) < 0 && !t.parle) { const l = t.pioche('courent', COURENT); cris = 1.9; if (l) t.crie(l[0] === 'Quelqu’un qui court' ? nomDe(floor(h() * 9)) : l[0], l[1], { mood: 'joie' }) }
  }

  // ---- What is left behind the line
  function apres0() {
    etape = 'apres'
    temps = 0
    b.tempo = 1
    t.flou = 0
    if (sim) sim.elan = false
    ui.etat.touche = null
    const n = tenusIci
    const mal = n < faut()
    for (const q of Q) if (q.etat === 'tenu') noueur(q.f)
    if (kenta?.etat === 'tenu') noueur(kenta.f)
    for (const f of tous) if (f.aide) f.aide = false, noueurs.length < 66 && noueur(f)
    if (!mal) {
      t.apres(0.9, () => t.crie('kaede', k ? 'Dix.' : 'Neuf.', { mood: 'calme' }))
      if (k === 0) t.apres(2.2, () => t.dis([['hero', n > 5 ? 'Six ! Vous les avez tous !' : n > 4 ? 'Cinq ! Vous en avez cinq !' : n > 3 ? 'Quatre ! Vous en avez quatre !' : n > 2 ? 'Trois ! Vous en avez trois !' : 'Deux ! Mais ceux-là, vous les avez !'], ['kiyose', 'Pas de chiffres. Je perds le fil.', { mood: 'colère' }]]))
      else t.apres(2.2, () => t.dis([['rino', 'Il m’en arrive de partout. Ils savent tous faire un nœud.', { mood: 'joie' }], ['kaede', 'Demande-leur lequel.', { mood: 'ruse' }]]))
    }
    return { view: A.vue(vue.dep, derniere, 1) }
  }
  function apres(dt) {
    temps += dt
    // The lens comes down behind us before it is given back.
    const e = lisse(temps / 1.2), a = H.yaw, bas = { de: [H.x + 3.5 * sin(a), 2.1, H.z + 3.5 * cos(a)], vers: [H.x - sin(a), 1.3, H.z - cos(a)], fov: 50 }
    if (tenusIci < faut() && temps > 1.4) return perdu()
    if (temps > 3 && !t.parle) return suite()
    return { ...(temps < 1.2 ? { view: A.vue(derniere, bas, e) } : {}), text: `Tenus : ${tenusIci}.` }
  }
  function perdu() {
    etape = 'perdu'
    temps = 0
    b.tempo = 1
    t.flou = 0
    if (sim) sim.elan = false
    tais()
    ui.etat.touche = null
    A.fixe({ x: H.x, z: H.z, yaw: H.yaw })
    moi.tient(SOUFFLE, { vite: 5 })
    for (const f of tous) if (f.gris === 0 && f.dit < 1e3 && f.porte) f.porte = null, (f.gris = 1)
    const a = H.yaw
    derniere = { de: hors([H.x - 2.6 * sin(a) + 0.8 * cos(a), 1.3, H.z - 2.6 * cos(a) - 0.8 * sin(a)], [H.x, 1.1, H.z]), vers: [H.x, 1.1, H.z], fov: 42 }
    A.degage(derniere.de, derniere.vers, 0.9)()
    t.apres(0.6, () => t.crie('hero', k === 2 ? 'Toyo…' : 'Trop tard.', { mood: 'peine' }))
    return { hold: true, view: A.vue(derniere, derniere, 1) }
  }

  // ---- She moves her pole: closer, each time. They hear her less and less.
  function suite() {
    k++
    memoire.coup = k
    etape = 'film'
    tais()
    avance_rondes(COUPS[k].rondes[0])
    coup = COUPS[k]
    doigt = leDoigt = k === 1 ? 11 : 21
    const p = poleDe(coup), q = aCote(coup), C1 = { de: [p.x + 1.7, 0.75, p.z + 3.1], vers: [p.x - 0.3, 1.35, p.z], de2: [p.x + 1.35, 1.05, p.z + 2.6] }
    froid.va(0.55 + 0.1 * k, 4)
    prelude()
    plans(t, [
      { ...C1, fov: 40, s: k === 1 ? 8.2 : 5.6, net: true, vide: 0.8, quand: [
        [0, () => { plante(coup); K.joue([[0, CRI, 20], [0.12, DEBOUT, 20]], { fin: 0.4 }); A.rends(); A.fixe(q); moi.tient(DEBOUT, { sec: true }); A.degage(C1.de, C1.vers, 1.1)(); for (const f of tous) { const v = local(f.p); if (!f.cible && hypot(v.x - coup.h.x, v.z - coup.h.z) < 2.4) { const a = cap(coup.h, v); Object.assign(f.p, ici(coup.h.x - 3 * sin(a), coup.h.z - 3 * cos(a))) } } }],
        [0.25, () => { son.toc?.(1), son.craque?.(0.5, 1), t.secoue(0.12), t.dust?.souffle(R.x + coup.h.x, 0.05, R.z + coup.h.z, { n: 9, r: 0.5, size: 0.5, life: 1.1, alpha: 0.35 }) }],
      ], dit: k === 1 ? [[0.7, 'kiyose', 'Plus près. D’ici, ils m’entendent comme on entend la pluie.', { mood: 'calme' }], [4.6, 'kiyose', 'Tu ne les auras pas tous. Prends ceux qui te regardent.', { mood: 'calme' }]] : [[0.7, 'kiyose', 'Vingt-deux. Je parle comme une râpe.', { mood: 'épuisé' }], [3.4, 'kiyose', 'Approche-toi un peu.', { mood: 'épuisé' }]] },
    ], () => { A.rends(); versEux(); moi.tient(LIBRE); etape = 'calme' })
    return {}
  }
  // The next people are put where they belong while the pole comes down.
  const prelude = () => { prepare(); etape = 'film' }

  // ---- The thirtieth ----------------------------------------------------------------------------
  function laDerniere() {
    etape = 'film'
    b.tempo = 1
    t.flou = 0
    if (sim) sim.elan = false
    ui.etat.touche = ui.etat.prenom = null
    tais()
    run.tenus = memoire.tenus.length
    const T = local(toyo.f.p), Hh = { x: T.x - 1.1, z: T.z - 1.55 }, KK = { id: 'kiyose', x: coup.h.x + 1.15, z: coup.h.z + 1.55 }, GG = { x: KK.x + 0.55, z: KK.z - 1.35 }, bois_ = { x: coup.h.x + 0.44, z: coup.h.z + 0.22 }
    const gelent = () => { for (const f of tous) if (!f.cible && f.bat) f.tenue = null }
    const s1 = { de: [T.x + 2.1, 1.56, T.z + 1], vers: [Hh.x + 0.16, 1.42, Hh.z - 0.2] }
    const s2 = { de: [KK.x - 2, 1.5, KK.z + 1.65], vers: [KK.x - 0.05, 1.42, KK.z - 0.15] }
    const longue = { de: [KK.x + 3.1, 1.75, KK.z + 2.5], vers: [KK.x + 0.25, 1.5, KK.z - 0.45] }
    const main = { de: [coup.h.x - 0.95, 1.38, coup.h.z + 1.05], vers: [coup.h.x + 0.16, 1.3, coup.h.z + 0.06] }
    const retour = { de: [-7, 3, 53], vers: [6, 1, 60] }
    const kg = (o) => A.sur({ ...KK }, { ...GG }, { id: 'g', sens: 1, ht: 1.5, vise: 1.76, recul: 0.8, fov: 33, ...o }), gk = (o) => A.sur({ ...GG }, { ...KK }, { sens: -1, ht: 1.86, vise: 1.42, recul: 0.9, large: 0.7, fov: 33, ...o })
    const arrive = () => { const p = { x: mix(H.x, coup.h.x, 0.3), z: mix(H.z, coup.h.z, 0.3) }; return { ...ici(p.x, p.z), y: 0 } }
    const seuls = () => A.degage([KK.x - 3, 1.5, KK.z + 2], [KK.x + 3, 1.5, KK.z - 1.5], 2.2)()
    plans(t, [
      { ...s1, de2: [T.x + 1.85, 1.55, T.z + 0.8], fov: 30, s: 5.4, net: true, vide: 0.7, sourd: 1.2, quand: [
        [0, () => { A.rends(); A.fixe({ ...Hh, yaw: cap(Hh, T) }); moi.tient(CASSE, { sec: true }); toyo.f.yaw = cap(T, Hh); toyo.f.tenue = 'regarde'; A.degage(s1.de, s1.vers, 0.8)() }],
        [1.5, () => moi.tient(SOUFFLE, { vite: 6 })],
      ], dit: [[0.2, 'hero', 'Toyo !', { mood: 'peur' }], [2.3, 'Toyo', 'Oui, bon. Pas la peine de vous casser la voix.']] },
      { ...s2, de2: [KK.x - 1.75, 1.5, KK.z + 1.42], fov: 35, s: 7.2, net: true, vide: 0.7, sourd: 2.5, quand: [
        [0, () => { gelent(); K.place(...xy(KK.x, KK.z), cap(KK, { x: TOYO[0], z: TOYO[1] })).tient(CRI, { sec: true }); K.prend('d', null); Kc.met(false, true); balaie = false; G.place(...xy(GG.x + 1.4, GG.z - 4.2), cap({ x: GG.x + 1.4, z: GG.z - 4.2 }, KK)).tient(DEBOUT, { sec: true }); A.rends(); seuls() }],
        [1.9, () => K.tient(PERDUE, { vite: 2.4, mou: 1 })],
        [3.6, () => K.regarde({ ...ici(coup.h.x - 0.7, coup.h.z), y: 2.6 })],
        [4.4, () => G.va(...xy(GG.x, GG.z), 1.35, cap(GG, KK))],
      ] },
      { ...longue, de2: [KK.x + 2.7, 1.72, KK.z + 2.2], fov: 33, s: 4.2, net: true, vide: 0.7, quand: [
        [0, () => { K.regarde(null); G.tient(POIGNET, { vite: 5 }) }], [1.6, () => { K.tourne(cap(KK, GG)); K.tient(DEBOUT, { vite: 5 }) }],
      ], dit: [[1.1, 'Le grand maigre', 'Kiyose.']] },
      { ...gk({ s: 2 }), dit: [[0.4, 'kiyose', 'C’est qui ?', { mood: 'doute' }]] },
      { ...kg({ s: 6.4 }), dit: [[0.3, 'Le grand maigre', 'C’est écrit là.'], [2, 'Le grand maigre', 'C’était vous, à l’autre bout. Vous tiriez d’une main.']] },
      { ...gk({ s: 2.8 }), dit: [[0.4, 'kiyose', 'Et ça se dit comme ça ?', { mood: 'doute' }]] },
      { ...kg({ s: 5.6 }), quand: [[0, () => G.tient(DEBOUT, { vite: 4 })]], dit: [[0.4, 'Le grand maigre', 'Je ne sais pas. J’ai essayé tout bas, d’abord.'], [3.6, 'Le grand maigre', 'Ça vous va.', { mood: 'peine' }]] },
      { ...main, de2: [coup.h.x - 0.86, 1.45, coup.h.z + 1.02], vers2: [coup.h.x + 0.2, 1.46, coup.h.z + 0.08], fov: 36, s: 10.6, net: true, vide: 0.5, quand: [
        [0, () => { K.place(...xy(bois_.x, bois_.z), cap(bois_, coup.h) + 0.5).tient(DEBOUT, { sec: true }); monte_ = 0; K.prend('d', () => ({ ...ici(coup.h.x + 0.035, coup.h.z + 0.03), y: mix(0.86, 1.62, lisse(monte_ / 5)) })); G.place(...xy(coup.h.x + 1.75, coup.h.z - 0.7), cap({ x: coup.h.x + 1.75, z: coup.h.z - 0.7 }, bois_)) }],
        [1.2, () => Kc.met(true)],
      ], dit: [[2.2, 'kiyose', 'Kiyose.', { mood: 'peine' }], [4.9, 'kiyose', 'Il a une drôle de façon d’écrire les K, celui qui a fait ça.', { mood: 'calme' }], [8.4, 'Le grand maigre', 'C’est une infirmière. Elle courait.']] },
      { ...retour, de2: [-6.4, 2.7, 51.5], fov: 48, s: 7.9, vide: 0.8, suit: arrive, haut: 1.15, quand: [
        [0, () => { A.rends(); avance_rondes(39); const v = { x: 15, z: 62 }; pas = { t: 0, a: v, c: { x: coup.h.x + 1.5, z: coup.h.z + 2.2 } }; A.fixe({ ...v, yaw: cap(v, coup.h) }); moi.tient(LIBRE, { sec: true }); K.prend('d', surBois); leDoigt = doigt = 30; balaie = true; G.place(...xy(-7.4, 34), NORD); A.degage(retour.de, [2, 1, 52], 1.3)() }],
      ], dit: [[3.6, 'hero', 'Trente !'], [5.7, 'kaede', 'Onze.', { mood: 'calme' }]] },
    ], () => {
      const q = local(arrive())
      derniere = oeil([-6.4, 2.7, 51.5], [q.x, 1.15, q.z], 48)
      memoire.coup = 2
      compte()
      etape = 'fini'
    })
  }

  // ---- How it begins ---------------------------------------------------------------------------
  let bobine = 0
  if (t.essai) {
    prepare()
    versEux()
    moi.tient(LIBRE, { sec: true })
    prochain = 3.4
    t.apres(0.5, () => t.crie('kiyose', 'Reprends ton souffle. Moi, je garde le mien.', { mood: 'calme' }))
  } else {
    prelude()
    const p = poleDe(coup), KP = { id: 'kiyose', ...p }, HP = { x: depart.x, z: depart.z }, r = FIL.rino, c = FIL.kaede
    const bas = { de: [-7.5, 0.6, 61.5], vers: [0.5, 1.15, 56] }, noeuds = { de: [coup.h.x + 0.62, 1.12, coup.h.z + 1.15], vers: [coup.h.x + 0.1, 0.98, coup.h.z] }
    A.fixe({ ...depart, yaw: cap(HP, KP) })
    moi.tient(DEBOUT, { sec: true })
    C.rino.d.tourne(cap(r, c)).tient(DEBOUT, { sec: true }), C.kaede.d.tourne(cap(c, r)).tient(DEBOUT, { sec: true })
    plans(t, [
      { ...bas, de2: [-6.4, 0.75, 60.6], fov: 46, s: 5.2, vide: 0.6, quand: [[0, A.degage(bas.de, [-4, 1, 59], 1.2)], [0.5, () => K.joue([[0, HELE, 15], [3.8, DEBOUT, 8]], { fin: 4.2 })]], dit: [[0.5, 'kiyose', 'Tetsuzô ! Ranko !'], [2.5, 'kiyose', 'Wahei ! Suekichi ! … Tokue !']] },
      { ...A.sur(c, r, { id: 'rino', sens: 1, s: 3.4, dit: [[0.4, 'rino', 'Nouer quarante bandes, c’est dix minutes.', { mood: 'peur' }]] }) },
      { ...A.sur(r, c, { sens: -1, s: 2.2, dit: [[0.4, 'kaede', 'Tu en as trois.', { mood: 'calme' }]] }) },
      { ...A.sur(c, r, { sens: 1, s: 4.6, recul: 0.75, dit: [[0.3, 'rino', 'Alors il me faut des mains. Des mains qui savent à qui elles sont.', { mood: 'doute' }]] }) },
      { ...noeuds, de2: [coup.h.x + 0.56, 1.2, coup.h.z + 1.05], fov: 30, s: 5.8, net: true, vide: 0.5, quand: [[0, () => { A.rends(); A.degage(noeuds.de, noeuds.vers, 1)(); leDoigt = 2; doigt = 5 }]], dit: [[0.5, 'kiyose', 'J’en ai cousu tant que j’avais du bois. J’ai de la voix pour trente.', { mood: 'calme' }]] },
      { ...A.sur(HP, KP, { sens: 1, s: 2.4, vise: 1.44, dit: [[0.3, 'kiyose', 'Je crie, tu portes.', { mood: 'calme' }]] }) },
      { ...A.sur(KP, HP, { sens: -1, s: 2.1, ht: 1.5, dit: [[0.4, 'hero', 'Je porte comment ?']] }) },
      { ...A.sur(HP, KP, { sens: 1, s: 1.9, recul: 0.7, dit: [[0.4, 'kiyose', 'En courant.', { mood: 'ruse' }]] }) },
    ], () => {
      A.rends()
      versEux()
      moi.tient(LIBRE)
      C.kaede.d.tourne(NORD + 0.2)
      temps = 0
      prochain = 0.8
      etape = 'calme'
    })
  }

  // The three nearest rings on the ground: they fill as it comes, and turn gold in time.
  const cercles = [0, 1, 2].map(() => t.marque({ kind: 1, ...ici(0, -60), w: 1.5, d: 1.5, colour: [0.95, 0.92, 0.84], value: 0, force: 0 }))
  function anneaux() {
    const L = etape === 'crete' || (etape === 'calme' && onde?.parti) ? restants().slice(0, 3) : []
    cercles.forEach((m, i) => {
      const q = L[i], portee = duree() * (onde?.parti?.vite ?? 26) * LENT
      m.force += ((q ? 1 : 0) - m.force) * 0.3
      if (!q) return
      m.move(R.x + q.p.x, R.z + q.p.z)
      m.value = clamp(1 - (q.r - portee) / 9)
      m.colour(q.o.etat === 'dit' ? [0.55, 0.95, 0.75] : q.r < portee * 0.94 ? [1, 0.76, 0.24] : [0.95, 0.92, 0.84])
      m.dirty = true
    })
  }

  let tic = 0, rouage = 0
  return {
    get etat() { return { trente: true, etape, k, Q, kenta, toyo, su, attente, onde, H, A, S, K, KP: local(K), coup, temps, tenusIci, memoire, noueurs, faites, coureurs, front, restants, run } },
    update(dt, time, i) {
      A.suis(dt)
      const d = dt * b.tempo, p = { x: H.x, z: H.z }
      if (avant && dt > 0) vite += (min(16, hypot(p.x - avant.x, p.z - avant.z) / dt) - vite) * (1 - exp(-dt * 12))
      avant = p
      if (monte_ !== null) monte_ += dt
      leDoigt += (doigt - leDoigt) * (1 - exp(-dt * 5))
      S.rumeur = etape === 'crete' ? 0 : 0.12
      if (pas) { pas.t = min(1, pas.t + dt / 2.6); const e = 1 - (1 - pas.t) ** 1.5; A.fixe({ x: mix(pas.a.x, pas.c.x, e), z: mix(pas.a.z, pas.c.z, e), yaw: cap(pas.a, pas.c) }); H.v = pas.t < 1 ? 8.5 * (1 - 0.6 * pas.t) : 0 }
      anneaux()
      // Those who have lost everything stand there for a while; then it is cold again.
      for (let n = 0; n < 4; n++) {
        const f = melee[rouage++ % melee.length]
        if (f.bat && f.etat === 'libre' && !f.but && etape !== 'crete') { if ((f.seul_ = (f.seul_ ?? 0) + d * (melee.length / 4)) > 5 + 5 * f.grain) f.seul_ = 0, charge(f) } else f.seul_ = 0
      }
      A.ecarte([...[...Q, kenta, toyo].filter((o) => o && connue(o)).map((o) => { const q = local(o.f.p); return [q.x, q.z, 1.9, 9] }), [coup.h.x + 0.3, coup.h.z + 0.6, 2.3, 9]], dt)
      if ((tic += dt) > 0.5) {
        tic = 0
        if (etape !== 'film') C.rino.d.tient(ENROULE(floor(time * 1.1) & 1), { vite: 6 })
        // One ring after the other, over there, whatever happens here.
        if (etape === 'calme' || etape === 'crete' || etape === 'apres') bobine += 0.5
        const [a, z] = coup.rondes
        avance_rondes(min(z, a + ((z - a) * bobine) / 40))
      }
      if (etape === 'fini') return { done: true, hold: true, view: derniere }
      if (t.film) return {}
      if (etape === 'perdu') {
        temps += dt
        if (temps > 3) return { hold: true, view: A.vue(derniere, derniere, 1), failed: k === 2 ? 'Elle a regardé passer quelque chose, puis elle a regardé ses mains.' : 'La ligne a tout couvert. Ils ont encore la main derrière l’oreille.' }
        return { hold: true, view: A.vue(derniere, derniere, 1) }
      }
      if (etape === 'film') return { hold: true, ...(derniere?.from ? { view: derniere } : {}) }
      if (etape === 'levres') return auxLevres(dt)
      if (etape === 'calme') return calme(dt, i)
      if (etape === 'crete') return crete(dt, i)
      return apres(dt)
    },
    clear() {
      if (t.b) b.tempo = 1, (b.ardeur = 1)
      if (sim) sim.elan = false
      t.flou = 0
      A.clear()
      ui.etat.prenom = ui.etat.touche = null
    },
  }
})
