import { acte } from '../theatre.js'
import { double, pose, miroir, DEBOUT, LIBRE } from '../double.js'
import { bandes, craie } from '../armee/bande.js'
import { nao } from '../../cast/nao.js'
import { CORPS, MAIGRE, SIX, quelqu_un } from './gens.js'
import { REVENANTS } from './mains.js'
import { amis, clamp, lisse, loin, mix, xy } from './amis.js'
import { gourde, hachoir } from './objets.js'
import { EST, NORD, OUEST, R, SUD, W, cap, ici, libre, local, monte, oeil, plans, soldat } from './lieu.js'

// Fourth moment. Two men want the same bandage because it is white, eight people
// come to help, and they are still fighting, but none of them lets go any more. On
// the cloth, in front of each pair of hands, the name of whoever is opposite. So
// nobody must win: one runs from rope to rope, and pulls with those who slide.
// Then Takeru ties the eight of them end to end.
const { hypot, sin, cos, min, max, abs, floor, sign } = Math
const DEPART = { x: -3.2, z: 64.9, yaw: NORD }
const COUP = 60, NOEUD = 110, TIENT = 40, GRANDE = 80
// The long one runs a little askew: straight along the forecourt, it would go through the cliff.
const BIAIS = 0.2, zDe = (x) => GRANDE + BIAIS * x
const TIRE = 0.9, CEDE = 2.4, LONG = 6.2, GAUCHE = -1, DROITE = 1
// Where the eight are, in the free part of the forecourt; the rest is for the others.
const LIEUX = [[0, 57], [-6.8, 65], [8, 62.5], [-7.5, 71.5], [7, 69], [-1, 75], [-24, 80], [19.5, 86.5]]
const DECOR = [[0, 14], [0, 20.5], [0, 26], [0, 31], [0, 36.5], [0, 41.5], [0, 47], [-38, 84.7], [-42, 89.5], [-29, 89.5], [-15.5, 89.5], [15.5, 89.5], [29, 89.5], [42, 89.5], [-36, 94.3], [-22.5, 94.3], [-9, 94.3], [9, 94.3], [22.5, 94.3], [36, 94.3]]
// Those who are opposite each other, from the knot to the end. A letter is anybody.
const EQUIPES = [
  [['wahei', 'h', 'tetsuzo', 'f', 'h'], ['ranko', 'f', 'h', 'f', 'h']],
  [['h', 'f', 'h', 'h', 'f'], ['h', 'h', 'f', 'h', 'f']],
  [['suekichi', 'f', 'h', 'f', 'h'], ['gombei', 'kumeji', 'f', 'h', 'f']],
  [['chika', 'h', 'f', 'h', 'f'], ['sakubei', 'f', 'h', 'f', 'h']],
  [['magoichi', 'f', 'h', 'f', 'K'], ['isokichi', 'h', 'f', 'h', 'G']],
  [['f', 'h', 'f', 'h', 'f'], ['h', 'f', 'h', 'f', 'h']],
  [['h', 'h', 'f', 'f', 'h'], ['f', 'h', 'h', 'f', 'h']],
  [['f', 'h', 'h', 'f', 'h'], ['h', 'f', 'f', 'h', 'h']],
]
const PRENOMS = {
  h: ['Masakichi', 'Torazo', 'Ginzo', 'Teiji', 'Chozo', 'Santaro', 'Kisaku', 'Tokuzo', 'Heiji', 'Yonezo', 'Matsuzo', 'Seibei', 'Fusakichi', 'Sutezo', 'Zenbei', 'Hidezo', 'Kanzo', 'Shigezo', 'Naokichi', 'Kakichi', 'Yasuzo', 'Ryokichi', 'Isaku', 'Kumakichi', 'Shokichi', 'Tatsugoro', 'Genroku', 'Toramatsu', 'Eizo', 'Yasohachi'],
  f: ['Otane', 'Tomi', 'Haruyo', 'Oharu', 'Kuni', 'Yoshie', 'Komako', 'Shizue', 'Kaneyo', 'Toshie', 'Naoe', 'Natsue', 'Ohisa', 'Katsue', 'Tsuyako', 'Kayo', 'Toyo', 'Isoe', 'Teruyo', 'Yasue', 'Takeno', 'Sakie', 'Masue', 'Kimie', 'Hamae', 'Misue', 'Shigeno', 'Itsue', 'Tsuruyo', 'Kinuyo', 'Sueno', 'Hisayo', 'Matsue', 'Umeyo', 'Kikuyo'],
}
// Su-e-ki-chi.
export const scande = (nom) => (nom.match(/[^aeiouôé]*[aeiouôé](?:[nm](?![aeiouôéy]))?/gi) ?? [nom]).join('-')

// ---- What is heard between two ropes
const GAGNE = [
  [['Une équipe', 'On a gagné !'], ['Une équipe', 'Gagné quoi ?']],
  [['Une équipe', 'On a gagné ! On est les plus forts !'], ['En face', 'Vous êtes qui ?'], ['Une équipe', 'Ah. Bonne question.']],
  [['Une équipe', 'Ils sont tombés.'], ['Une équipe', 'C’était le but ?'], ['Une équipe', 'Je crois. C’est triste.']],
  [['Une équipe', 'Victoire ! Et maintenant ?'], ['Une équipe', 'Maintenant, on n’a plus de corde.']],
]
const PASSANTS = [
  [['Un passant', 'C’est quoi, le prix ?'], ['Une tireuse', 'Il n’y en a pas.'], ['Un passant', 'Et si on perd ?'], ['Une tireuse', 'Non plus.'], ['Un passant', 'Je m’inscris.']],
  [['Une passante', 'Vous tirez depuis longtemps ?'], ['Un tireur', 'Depuis elle, là, en face.']],
  [['Un passant', 'Je peux tirer des deux côtés ?'], ['Un tireur', 'Pas en même temps.'], ['Un passant', 'Dommage.']],
  [['Une passante', 'Lequel est mon mari ?'], ['Un tireur', 'C’est écrit sur la bande.'], ['Une passante', 'Alors je vais tirer contre.']],
]
// What each of those one knows has to say about it, once, when we are close.
const MOT = {
  wahei: [['Wahei', 'Reculer ! Enfin quelque chose que je sais faire !']],
  kumeji: [['Kumeji', 'Ça mord !'], ['Gombei', 'C’est moi, Kumeji. Je suis devant vous.'], ['Kumeji', 'Ne bougez plus, alors.']],
  suekichi: [['Suekichi', 'Elle est sale, votre bande.'], ['rino', 'C’est de l’encre.', { mood: 'colère' }], ['Suekichi', 'C’est ce que je dis.']],
  gombei: [['Gombei', 'Si quelqu’un frappe à ma porte, dites que je suis sorti.']],
  tetsuzo: [['Tetsuzô', 'Et ma place, devant la marche ?'], ['hero', 'Nao vous la garde.'], ['Tetsuzô', 'Alors je tire.']],
  ranko: [['Ranko', 'Baissez la tête, Wahei. Je veux voir la raie.'], ['Wahei', 'Je recule, moi !']],
  chika: [['Chika', 'Tire !'], ['Sakubei', 'Je tire !'], ['Chika', 'Alors pourquoi ça ne coupe pas ?']],
  magoichi: [['Magoichi', 'J’ai prêté la brique à ceux qui perdaient.'], ['Isokichi', 'Elle est où ?'], ['Magoichi', 'Ils ne perdent plus. Je la reprends.']],
  isokichi: [['Isokichi', 'Quelqu’un a l’heure ? Je ne peux pas lâcher.']],
  K: [['hero', 'D’une seule main ?'], ['kiyose', 'L’autre est prise. C’est un hachoir. Il n’est pas à moi non plus.', { mood: 'ruse' }]],
  G: [['Le grand maigre', 'Kiyose. C’est joli. J’aurais bien aimé.']],
}
const AIDE = [
  [['Un tireur', 'Vous êtes avec nous ?'], ['hero', 'Avec ceux qui perdent.'], ['Un tireur', 'C’est nous, ça ?']],
  [['Une tireuse', 'On allait gagner, j’en suis sûre.'], ['hero', 'Vous étiez par terre.']],
  [['Un tireur', 'Vous étiez en face, tout à l’heure !'], ['hero', 'Oui.'], ['Un tireur', 'Traître. Merci.']],
]
const PILE = ['Pile dessus. Lâche.', 'Là. Personne ne gagne.', 'Droit sur le trait. On dirait que tu mesures.', 'Là. Laisse-les.']
const TROP = ['Pas si fort ! Maintenant, ce sont eux qui glissent !', 'Tu les fais gagner ! Lâche !', 'Trop ! De l’autre côté, ils sont assis !']

// ---- Bodies held by the bones. The same three ways of holding it as the crowd has.
const BRAS = { g: [0.24, 0.31, -0.68, -0.7, -0.9, 0.2, 0, 0.1, 1], d: [0.3, 0.33, -0.36, 0.7, -0.7, 0.8, 0, 0.1, 1] }
export const TIENT_ = pose(DEBOUT, { hanches: [-0.03, 0.2, 0.14, 0.22, -0.22, 0], torse: [-0.02, -0.12, 0], tete: [0, 0.22, 0.03], ...BRAS, pg: [-0.19, 0, -0.3, 0.2, -0.2], pd: [0.16, 0, 0.14, -0.34, 0] })
export const PENCHE = pose(TIENT_, { hanches: [-0.04, 0.33, 0.3, 0.42, -0.22, 0], torse: [0.12, -0.12, 0], tete: [-0.14, 0.2, 0.05], g: [0.22, 0.42, -0.62, -0.5, -1, 0, 0, 0.1, 1], d: [0.28, 0.44, -0.3, 0.7, -0.8, 0.5, 0, 0.1, 1], pg: [-0.18, 0, -0.44, 0.2, -0.4], pd: [0.16, 0, -0.1, -0.3, -0.2] })
// One hand for the cloth, the other one is taken.
export const UNE = pose(TIENT_, { hanches: [0.02, 0.1, 0.1, 0.12, -0.5, 0], torse: [-0.03, -0.2, 0], tete: [0, 0.5, 0], g: [-0.24, 0.16, -0.2, -0.8, -0.8, 0.4, 0, 0.3, 1], d: [0.32, 0.26, -0.44, 0.7, -0.7, 0.6, 0, 0.1, 1] })
// The great one passes in front of us: a hand on each side of the knot, and the legs choose.
const NOEUD_ = pose(DEBOUT, { hanches: [0, 0.14, 0.12, 0.08, 0, 0], torse: [-0.1, 0, 0], tete: [-0.05, 0, 0], g: [-0.3, 0.2, -0.42, -0.9, -0.6, 0.3, 0, 0.2, 1], d: [0.3, 0.2, -0.42, 0.9, -0.6, 0.3, 0, 0.2, 1], pg: [-0.24, 0, -0.06, 0.4, 0], pd: [0.24, 0, -0.04, -0.4, 0] })
const VERS_G = pose(NOEUD_, { hanches: [-0.3, 0.27, 0.12, 0.05, 0.5, 0.2], torse: [-0.06, -0.3, 0.16], tete: [-0.06, -0.3, -0.1], g: [0, 0.26, -0.5, -0.8, -0.8, 0.2, 0, 0.1, 1], d: [0.5, 0.3, -0.34, 0.6, -0.9, 0.2, 0, 0.1, 1], pg: [-0.5, 0, 0.02, 0.9, 0], pd: [0.34, 0, -0.1, 0.5, -0.3] })
const VERS_D = miroir(VERS_G)
const PINCEAU = pose(DEBOUT, { jambes: 0, hanches: [0, 0.03, 0, -0.05, 0, 0], torse: [-0.22, 0.12, 0], tete: [-0.3, 0.1, 0], g: [-0.12, 0.1, -0.42, -0.9, -0.5, 0.3, 0, 0.2, 0.9], d: [0.08, 0.14, -0.46, 0.8, -0.5, 0.3, 0, 0.3, 0.9] })
const LIE = (k) => pose(DEBOUT, { hanches: [0, 0.05, 0, -0.08, 0, 0], torse: [-0.24, 0, 0], tete: [-0.24, 0, 0], g: [-0.06 - 0.05 * k, 0.16 + 0.03 * k, -0.4, -0.9, -0.5, 0.3, 0, 0.2, 1], d: [0.06 + 0.05 * k, 0.16 - 0.03 * k, -0.4, 0.9, -0.5, 0.3, 0, 0.2, 1] })

const VERS_LUI = pose(LIE(0.3), { hanches: [0, 0.03, 0, -0.03, 0, 0], torse: [-0.06, 0.1, 0], tete: [0.1, 0.12, 0.08] })

export default acte({ sur: 'La bataille des noms', nom: 'Personne ne gagne', heure: 0, gens: Object.values(CORPS) }, (t, ctx) => {
  const { b, run, son, ui } = t, S = monte(t), h = t.hasard, mat = ctx.game?.celMat
  const memoire = (run.cordes ??= { palier: 0 }), palier = t.essai > 0 ? memoire.palier : 0
  run.gagnes ??= 0
  S.loi.coups = palier ? 5 : 4
  S.fort = 0.45

  // ---- The crowd: eighty for our ropes, two hundred for the others, and people who look
  let num = 0
  const sac = { h: 0, f: 0 }, prenom = (g) => PRENOMS[g][sac[g]++ % PRENOMS[g].length]
  const genre = (f) => (typeof f?.body === 'number' ? ([3, 4, 5].includes(f.body) ? 'f' : 'h') : ['ranko', 'tokue'].includes(f?.qui) ? 'f' : 'h')
  function quelque(c, camp, sexe) {
    let x, z, n = 0
    do (x = c.x + 11 * (h() - 0.5)), (z = c.z + 4.4 * (h() - 0.5)); while (!libre(x, z) && n++ < 30)
    const f = soldat(t, camp, num++, x, z, 6.28 * h(), { body: sexe === 'f' ? 3 + floor(3 * h()) : [0, 1, 2, 7][floor(4 * h())], ...(h() < 0.55 ? { kit: 'libre' } : {}) })
    return S.loi.inscrit(f, prenom(sexe))
  }
  function recrute(c, qui, camp) {
    if (qui === 'h' || qui === 'f') return quelque(c, camp, qui)
    const p = ici(c.x + 6 * (h() - 0.5), c.z + 1.5)
    const f = SIX[qui] ? quelqu_un(t, qui, p.x, p.z, 0, { kit: 'libre' }) : b.recrute({ ...p, yaw: 0, ...REVENANTS[qui], geste: undefined, kit: 'libre' })
    f.qui = qui
    f.vedette = true
    return S.loi.inscrit(f, f.nom)
  }

  // ---- Those who are held by the bones, at both ends of the same cloth
  const K = double(t, 'kiyose', ...xy(LIEUX[4][0] - 5.6, LIEUX[4][1]), EST), G = double(t, MAIGRE, ...xy(LIEUX[4][0] + 5.6, LIEUX[4][1]), OUEST), N = double(t, { id: 'nao', name: 'nao', look: 'nao', person: nao }, ...xy(0.05, -1.75), SUD)
  if (t.vu) K.objet('g', hachoir(mat), { p: [0, -0.12, 0], tour: [1.2, 0, 0.2] }), N.objet('d', gourde(mat), { p: [0, -0.1, 0.012], tour: [-1.3, 0, 0] })
  N.tient(DEBOUT, { sec: true })

  // ---- The ropes. A member is somebody of the crowd, `f`, or somebody held, `d`.
  // `o`: how far the knot has gone from its mark, to the east. Somebody of the west
  // side has the cloth on their right, and so does somebody of the east side.
  const COTES = [GAUCHE, DROITE], rang = (k) => 1.3 + 0.95 * k
  const cordes = [], toutes = []
  function corde(i, [x, z], equipe) {
    const c = { i, x, z, o: 0, etat: 'lutte', t: 0, tendu: 0, pente: null, repos: 0, ecrit: 0, freine: 0, decor: !equipe, geste: { [GAUCHE]: '', [DROITE]: '' }, noms: null }
    c[GAUCHE] = []
    c[DROITE] = []
    for (const s of COTES) for (let k = 0; k < 5; k++) {
      const qui = equipe?.[s < 0 ? 0 : 1][k] ?? (h() < 0.5 ? 'h' : 'f')
      const m = { c, s, k, qui, f: null, d: null, la: false, nom: '' }
      if (qui === 'K' || qui === 'G') m.d = qui === 'K' ? K : G, (m.nom = qui === 'K' ? 'Kiyose' : '')
      else m.f = equipe ? recrute(c, qui, (k + (s > 0)) & 1) : quelque(c, (k + (s > 0)) & 1, qui), (m.nom = m.f.vrai)
      if (m.f) m.f.membre = m
      c[s].push(m)
    }
    c.gens = [...c[GAUCHE], ...c[DROITE]]
    // From the west end to the east end: what one reads is who is opposite.
    c.ordre = [...c[GAUCHE]].reverse().concat(c[DROITE])
    c.noms = c.ordre.map((m) => c[-m.s][m.k].nom)
    toutes.push(c)
    return c
  }
  LIEUX.forEach((l, i) => cordes.push(corde(i, l, EQUIPES[i])))
  DECOR.forEach((l, i) => corde(8 + i, l, null))
  const B = S.g ? bandes(S.g, mat, toutes.length) : null
  const traits = S.g ? craie(S.g, mat, [...toutes.map((c) => [c.x, c.z, 0.06 * sin(c.i * 3), 1.5])]) : null
  if (B) t.props.add(B)

  // People with nothing to pull. They fight like everybody; later on they look.
  const public_ = []
  for (let i = 0; i < 84; i++) {
    let x, z, n = 0
    do (x = i < 60 ? -17 + 34 * h() : -7 + 14 * h()), (z = i < 60 ? 53 + 32 * h() : 8 + 42 * h())
    while ((!libre(x, z) || toutes.some((c) => abs(z - c.z) < 1.75 && abs(x - c.x) < 8) || public_.some((f) => hypot(f.p.x - R.x - x, f.p.z - R.z - z) < 0.9) || hypot(x - DEPART.x, z - DEPART.z) < 2.6 || (abs(z - GRANDE) < 3 && abs(x) < 9)) && n++ < 90)
    const f = soldat(t, i & 1, 150 + i, x, z, 6.28 * h())
    S.loi.inscrit(f, prenom(genre(f)))
    f.dans = 7 + 1.05 * i
    public_.push(f)
  }
  const tous = [...toutes.flatMap((c) => c.gens.map((m) => m.f)).filter(Boolean), ...public_]
  for (const f of tous) {
    f.porte = null
    f.gris = f.cendre = 1
    b.libre(f)
    b.charge(f, f.p.x, f.p.z)
  }
  // One who does not know what a mêlée is any more: she is still rocking somebody.
  const tokue = quelqu_un(t, 'tokue', ...xy(-14.3, 72.4), EST, { kit: 'libre' })
  S.loi.inscrit(tokue, 'Tokue')
  Object.assign(tokue, { etat: 'scene', solide: true, porte: null, gris: 1, cendre: 1, vedette: true })
  b.joue(tokue, 'metier.berce', { fade: 0, tenir: true })
  b.aTerre = (f) => { if (!f.tombeur) t.apres(5 + 6 * h(), () => { if (f.etat === 'terre' && !f.membre?.la) b.releve(f), t.apres(1.4, () => f.etat === 'libre' && !f.membre?.la && b.charge(f, f.p.x, f.p.z)) }) }

  // ---- The hero and their friends
  const depart = palier === 2 ? { x: 0, z: GRANDE + 0.62, yaw: NORD } : DEPART
  const A = amis(t, ctx, tous, { depart }), { H, moi, C } = A
  for (const c of A.eux) c.couleur.met(true, true)
  run.kaede = run.rino = true
  run.takeru ||= 'cote'

  let derniere = null, etape = 'jeu', temps = palier === 1 ? COUP + 6 : 0, tire = null, vue = null, k = 0, propos = 7, crie = 4, chante = 5, semis = 3.2, rumeur = 0.4, grand = null, coup = null, vacarme = 0
  const doux = 1 - 0.13 * min(3, t.essai), dits = new Set(), dune = (c, fn) => { if (!dits.has(c)) dits.add(c), fn() }
  // They talk to somebody, not to the landscape.
  const parlent = (...l) => () => { for (const [a, b] of l) C[a].d.tourne(cap(C[a], b === 'hero' ? H : C[b])) }
  const debout = () => cordes.filter((c) => c.etat === 'tendue'), tombees = () => cordes.filter((c) => c.etat === 'tombee')

  // ---- Somebody stops fighting, and takes the cloth
  const lachee = (f) => { for (const o of b.tous) if (o.rival === f) o.rival = null }
  function calme(f) {
    lachee(f)
    b.libre(f)
    Object.assign(f, { etat: 'scene', rival: null, elan: null, but: null, regard: null, tenue: null, assaut: false, alerte: false, solide: false, tombeur: false })
    b.depose(f)
  }
  const ou = (c, s, n) => ({ x: c.x + c.o + s * rang(n), z: c.z + s * 0.24, yaw: s < 0 ? EST : OUEST })
  const FACON = { tire: ['corde.tire', TIENT_], gagne: ['corde.gagne', TIENT_], perd: ['corde.perd', PENCHE] }
  function facon(m, g, fade = 0.4) {
    if (m.f) b.joue(m.f, FACON[g][0], { fade, tenir: true }), (m.f.tempo = 0.88 + 0.24 * m.f.grain)
    else m.d.tient(m.qui === 'K' ? UNE : FACON[g][1], { vite: 7 })
  }
  function prend(m) {
    const { c, s, k: n } = m, p = ou(c, s, n)
    m.la = true
    // Their feet are on the grass, whatever they have walked on to come.
    if (m.f) b.libre(m.f), (m.f.but = null), (m.f.p.x = R.x + p.x), (m.f.p.z = R.z + p.z), (m.f.yaw = p.yaw), (m.f.gy = 0)
    facon(m, 'tire', 0.25)
  }
  // Ten people come to a cloth. `net`: they are there already, a film has just cut.
  function forme(c, net = false) {
    c.etat = 'forme'
    c.t = 0
    c.pente = null
    c.o = 0
    c.tendu = 0
    c.geste[GAUCHE] = c.geste[DROITE] = 'tire'
    for (const m of c.gens) {
      m.la = false
      if (m.f) calme(m.f)
      if (net) prend(m)
      else if (m.f) {
        const p = ou(c, m.s, m.k), q = local(m.f.p), l = hypot(p.x - q.x, p.z - q.z)
        m.f.but = { ...ici(p.x, p.z), yaw: p.yaw, pace: clamp(l / 2.2, 1.6, 4.6), stop: 0.14, arrive: () => c.etat === 'forme' && prend(m) }
      } else m.la = true, facon(m, 'tire')
    }
    if (net) c.etat = 'tendue', (c.tendu = 1)
    else pose_(c)
  }
  const pose_ = (c) => { B?.pose_(c.i, { x: c.x + c.o - 5.2, z: c.z - 0.1 }, { x: c.x + c.o + 5.2, z: c.z + 0.1 }, { serpente: 0.42 }), B?.noeud(c.i, c.x + c.o, 0.07, c.z + 0.1, c.i) }
  const tenue = (c) => c.etat === 'tendue'

  // ---- What a name does
  const nomme = (f) => { if (f && !f.porte) S.loi.rends(f, f.vrai || true, { propage: false }) }
  function lit(c, m, dans = 0) {
    const g = c[-m.s][m.k]
    t.apres(dans, () => { if (c.etat !== 'tombee' && g.f) nomme(g.f) })
  }
  // The wave has gone by, and they are still holding something. They read it aloud.
  function relit(c, dans = 0.9, pas = 0.42) {
    for (let n = 0; n < 5; n++) {
      const u = dans + pas * n + 0.25 * h()
      if (c.ecrit > 4 - n) lit(c, c[GAUCHE][n], u)
      if (c.ecrit > 5 + n) lit(c, c[DROITE][n], u + 0.35 + 0.2 * h())
    }
  }

  // ---- Rinô and her brush: from one end to the other, ten names
  const aEcrire = []
  let plume = null
  function ecrit(dt) {
    const r = C.rino
    if (!plume) {
      const c = aEcrire.find((q) => tenue(q))
      if (!c || r.occupe === 'film') return
      aEcrire.splice(aEcrire.indexOf(c), 1)
      plume = { c, p: c.ecrit, t: 0 }
      r.occupe = 'plume'
      r.d.marche = true
    }
    const { c } = plume
    if (c.etat === 'tombee' || !cordes.includes(c)) return void ((plume = null), (r.occupe = false), aEcrire.push(c))
    const m = c.ordre[plume.p], p = ou(c, m.s, m.k), x = p.x - m.s * 0.42, z = c.z + 0.86
    if (hypot(r.x - x, r.z - z) > 0.3) return void r.d.va(...xy(x, z), clamp(loin(r, { x, z }) * 1.7, 1.6, 6.5), NORD)
    r.d.tient(PINCEAU, { vite: 13 })
    if ((plume.t += dt) < 0.42) return
    plume.t = 0
    plume.p++
    c.ecrit = plume.p
    B?.ecris(c.i, c.noms, c.ecrit)
    lit(c, m, 0.55)
    if (m.qui === 'G' && loin(H, c) < 13) t.apres(0.8, () => dit('G'))
    if (plume.p > 9) plume = null, (r.occupe = false), r.d.tient(DEBOUT)
  }
  function dit(id) { if (t.parle || t.film || run.dits?.['mot' + id]) return false; t.dis(t.pioche('mot' + id, [MOT[id]])); return true }

  // ---- A rope from one picture to the next
  // Somebody has to be losing somewhere, and never in more than two places.
  function seme(d) {
    if ((semis -= d) > 0) return
    const l = debout().filter((c) => c.tendu >= 1), pentes = l.filter((c) => c.pente)
    const garde = temps > COUP - 11 && temps < COUP + 6
    const libres = l.filter((c) => !c.pente && c.repos <= 0 && c !== tire?.c && !(garde && c.i === 0))
    if (pentes.length > 1 || !libres.length || (temps < 9 && pentes.length)) return void (semis = 0.6)
    const c = dits.has('premier') ? libres[floor(h() * libres.length)] : cordes[0]
    dits.add('premier')
    // One must be able to get there: the time to walk, to pull, and to finish the other one.
    const reste = loin(c, H) / 5.7 + 2.2 + 2.3 * pentes.length
    const v = min((CEDE - abs(c.o)) / reste, temps < 40 ? 0.338 + 0.108 * h() : temps < 82 ? 0.378 + 0.121 * h() : 0.392 + 0.135 * h())
    // Wahei has been walking backwards since this morning. His side has an advantage.
    const s = abs(c.o) > 0.5 ? sign(c.o) : c.i === 0 ? (h() < 0.78 ? GAUCHE : DROITE) : h() < 0.5 ? GAUCHE : DROITE
    // Whoever has already lost a match is given a little more time to run.
    c.pente = { s, v: v * doux }
    semis = (temps < 40 ? 5.2 : temps < 82 ? 4.8 : 4.5) / doux
    if (loin(c, H) < 24) son.metier?.('cordage', A.pan(c.x, c.z), loin(c, H), 1)
  }
  function vit(c, d) {
    c.t += d
    if (c.etat === 'forme') {
      const la = c.gens.filter((m) => m.la).length
      if (la === 10 || c.t > 4.6) {
        for (const m of c.gens) if (!m.la) prend(m)
        c.etat = 'tendue'
        c.t = 0
        son.metier?.('chanvre', A.pan(c.x, c.z), loin(c, H), 1)
        if (loin(c, H) < 16) son.houra?.(loin(c, H), 0.5, 0.1, 3)
        // Nobody but her can write, except on the ropes that nobody plays.
        if (c.decor) t.apres(1.2, () => { c.ecrit = 10; B?.ecris(c.i, c.noms, 10); relit(c, 0.3, 0.3) })
        else if (c.ecrit < 10 && !aEcrire.includes(c) && plume?.c !== c) aEcrire.push(c)
        else if (c.ecrit) relit(c, 0.5, 0.25)
      }
      return
    }
    // Once they are all tied together, the great one places everybody.
    if (c.etat === 'tombee' || c.etat === 'nouee') return
    c.tendu = min(1, c.tendu + d * 2.2)
    c.repos -= d
    if (c.decor) c.o = 0.62 * sin(c.t * 0.31 + c.i * 2.3) + 0.2 * sin(c.t * 0.83 + c.i)
    else if (c.pente) c.o += c.pente.s * c.pente.v * (1 - c.freine) * d
    else c.o += 0.05 * sin(c.t * 0.9 + c.i) * d
    const g = c.pente?.s ?? (abs(c.o) > 0.5 ? sign(c.o) : 0)
    for (const s of COTES) {
      const veut = tire?.c === c && tire.s === s ? 'tire' : !g || abs(c.o) < 0.3 ? 'tire' : g === s ? 'gagne' : 'perd'
      if (veut !== c.geste[s] && (c.dernier = (c.dernier ?? 0) + d) > 0.3) {
        c.geste[s] = veut
        c.dernier = 0
        for (const m of c[s]) if (m.la) m.f ? t.apres(0.24 * m.f.grain, () => tenue(c) && m.la && c.geste[s] === veut && facon(m, veut)) : facon(m, veut)
      }
      for (const m of c[s]) if (m.la) {
        const p = ou(c, s, m.k)
        if (m.f) m.f.p.x += (R.x + p.x - m.f.p.x) * min(1, 9 * d), (m.f.p.z = R.z + p.z), (m.f.yaw = p.yaw)
        else m.x = R.x + p.x, (m.z = R.z + p.z), (m.yaw = p.yaw)
      }
      // Heels in the grass.
      if (c.geste[s] === 'perd' && (c.poudre = (c.poudre ?? 0) - d) < 0 && loin(c, H) < 42) { const m = c[s][floor(5 * h())], p = ou(c, s, m.k); c.poudre = 0.3; t.dust?.souffle(R.x + p.x - s * 0.45, 0, R.z + p.z, { n: 1, r: 0.12, size: 0.5, life: 0.8, alpha: 0.35 }) }
    }
    if (!c.decor && abs(c.o) > CEDE) tombe(c, sign(c.o))
  }
  let image = 0
  function dessine(time) {
    if (!B) return
    image++
    for (const c of toutes) {
      if (c.etat !== 'tendue' || (c.decor && (image + c.i) % 3) || grand) continue
      const e = lisse(c.tendu), bout = c.x + c.o
      B.tend(c.i, { x: bout - LONG, y: 0.97, z: c.z }, { x: bout + LONG, y: 0.97, z: c.z }, { creux: 0.05 + 0.55 * (1 - e), temps: time, onde: c.pente || tire?.c === c ? 0.014 : 0.007 })
      B.noeud(c.i, bout, 0.92 - 0.5 * (1 - e), c.z, 0.12 * sin(time * 3 + c.i))
    }
  }
  // Five people on their backs, five with their arms up, and nobody knows what for.
  function tombe(c, s, onde = false) {
    c.etat = 'tombee'
    c.t = 0
    c.pente = null
    c.repos = 0
    if (tire?.c === c) lache_()
    for (const m of c.gens) {
      m.la = false
      if (!m.f) { m.d.tient(DEBOUT, { vite: 8 }); continue }
      m.f.solide = true
      m.f.tempo = undefined
      if (onde) { b.libre(m.f), (m.f.etat = 'libre'), (m.f.tenue = m.f.grain < 0.4 ? 'oublie' : null); continue }
      if (m.s === s) b.joue(m.f, 'acclame', { fade: 0.15, tenir: true })
      else m.f.tombeur = true, t.apres(0.05 + 0.09 * m.k, () => b.assied(m.f))
    }
    pose_(c)
    if (!onde) {
      run.gagnes++
      const l = loin(c, H)
      son.houra?.(l, 0.9, 0.5, 5)
      son.chute?.(l)
      if (l < 9) t.secoue(0.25)
      t.apres(1.1, () => { if (!t.film && etape === 'jeu' && l < 34) { const q = t.pioche('gagne', GAGNE); if (q) t.tais(), t.dis(q) } })
    }
    // Then a silence. Then the reason why they had come.
    t.apres(onde ? 3 : 4.4, () => {
      if (c.etat !== 'tombee') return
      for (const m of c.gens) if (m.f) { m.f.tombeur = false; if (m.f.etat === 'terre') b.releve(m.f); else b.libre(m.f), (m.f.etat = 'libre'); t.apres(1.5 + h(), () => { if (c.etat === 'tombee' && m.f.etat === 'libre' && etape === 'jeu') b.charge(m.f, R.x + c.x + 9 * (h() - 0.5), R.z + c.z + 3 * (h() - 0.5)) }) }
    })
  }

  // ---- Pulling with them
  const distance = (c, s) => { const a = c.x + c.o, u = clamp((H.x - a) * s, 0.7, LONG + 0.6); return hypot(H.x - a - s * u, H.z - c.z) }
  function prise() {
    let best = null, d = 1.95
    for (const c of cordes) {
      if (c.etat === 'tendue' && c.tendu >= 1) for (const s of COTES) { const l = distance(c, s); if (l < d) d = l, best = { c, s } }
      if (c.etat === 'tombee' && c.t > 3) { const l = min(distance(c, GAUCHE), distance(c, DROITE)); if (l < d) d = l, best = { c, s: 0 } }
    }
    return best
  }
  const queue = (c, s, n = 5) => ou(c, s, n)
  // Where to look from: behind us, a little to the south, never inside a cliff.
  function derriere(c, s) {
    const p = queue(c, s)
    for (const r of [2.7, 2.1, 1.5, 0.9]) if (libre(p.x + s * (r + 0.4), c.z + 2.4)) return { de: [p.x + s * r, 2.15 + 0.12 * r, c.z + 2.4], vers: [c.x + c.o + s * 1.5, 0.92, c.z - 0.1], fov: 56 }
    return { de: [p.x, 2.9, c.z + 3.2], vers: [c.x + c.o + s, 0.9, c.z], fov: 58 }
  }
  function empoigne({ c, s }) {
    tire = { c, s, t: 0, de: { x: H.x, z: H.z, yaw: H.yaw }, sert: c.pente && c.pente.s !== s, debut: c.o, son: 0 }
    A.fixe({ x: H.x, z: H.z, yaw: H.yaw })
    if (!s) return void moi.tient(PINCEAU, { vite: 12 })
    vue ??= { k: 0, dep: A.objectif(), la: null }
    moi.marche = false
    if (tire.sert && !t.parle && (!run.dits?.aide || h() < 0.3)) { const q = t.pioche('aide', AIDE); if (q) t.dis(q) }
  }
  function lache_() {
    if (!tire) return
    const { c, s } = tire
    tire = null
    A.lache()
    moi.marche = true
    moi.tient(LIBRE, { vite: 9 })
    if (!s || c.etat !== 'tendue') return
    if (abs(c.o) < 0.3) {
      c.pente = null
      c.repos = 10 + 3 * h()
      son.toc?.(0)
      const q = !t.parle && t.pioche('pile', PILE)
      if (q) t.crie('kaede', q, { mood: 'calme' })
    } else if (sign(c.o) === s) {
      // Pulled past the mark: now it is the others who are sitting in the grass.
      if (abs(c.o) > 0.7) { c.pente = { s, v: 0.26 }; const q = !t.parle && t.pioche('trop', TROP); if (q) t.crie('kaede', q, { mood: 'peur' }) } else c.repos = 5
    } else if (!c.pente) c.repos = 3
  }
  function tirant(d, dt, i) {
    const { c, s } = tire
    tire.t += dt
    if (!s) {
      // The cloth is in the grass. Somebody has to pick it up, and look as if it mattered.
      const p = { x: c.x + c.o, z: c.z + 0.7 }, u = lisse(tire.t / 0.5)
      Object.assign(A.F, { x: mix(tire.de.x, clamp(tire.de.x, p.x - 4, p.x + 4), u), z: mix(tire.de.z, p.z, u), yaw: NORD })
      if (tire.t > 3) { lache_(); forme(c); c.repos = 9; if (!t.parle) t.crie('hero', c.i & 1 ? 'Qui veut rejouer ?' : 'Vous avez laissé tomber quelque chose.') }
      return { meter: tire?.t / 3 }
    }
    const p = queue(c, s), u = lisse(tire.t / 0.4), avant = c.o
    Object.assign(A.F, { x: mix(tire.de.x, p.x, u), z: mix(tire.de.z, p.z, u), yaw: tire.t > 0.18 ? p.yaw : tire.de.yaw })
    moi.tient(sin(tire.t * 4.8) > 0 ? PENCHE : TIENT_, { vite: 8 })
    c.o += s * TIRE * lisse(tire.t / 0.55) * d
    // They were losing. Back on the mark, nobody is.
    if (c.pente && c.pente.s !== s && avant * s < 0 && abs(c.o) < 0.32) c.pente = null
    if ((tire.son -= dt) < 0) tire.son = 1.3, son.metier?.(c.i & 1 ? 'chanvre' : 'cordage', 0, 1, 0.8), t.dust?.souffle(R.x + H.x - s * 0.4, 0, R.z + H.z, { n: 2, r: 0.16, size: 0.5, life: 0.7, alpha: 0.4 })
    return {}
  }

  // ---- What one hears on the way
  const cote = (c) => { const x = c.x - H.x, z = c.z - H.z, f = -x * sin(H.yaw) - z * cos(H.yaw), r = x * cos(H.yaw) - z * sin(H.yaw); return f > abs(r) ? 'Devant toi' : f < -abs(r) ? 'Derrière toi' : r > 0 ? 'À ta droite' : 'À ta gauche' }
  const pire = (sauf = null) => cordes.filter((c) => tenue(c) && c.pente && c !== sauf).sort((p, q) => abs(q.o) - abs(p.o))[0] ?? null
  function propose(d) {
    if ((crie -= d) < 0) {
      const c = pire(tire?.c)
      if (c && abs(c.o) > 1.15 && !tire && loin(c, H) > 5 && C.kaede.occupe !== c) {
        crie = 6.5
        if (!t.parle) t.crie('kaede', `${cote(c)} ! ${['Ils glissent.', 'Ils vont gagner, là-bas.', 'Vite, ils sourient déjà.'][floor(3 * h())]}`, { mood: 'peur' })
      } else crie = 0.5
    }
    if ((chante -= d) < 0) {
      chante = 4.5 + 3 * h()
      const c = debout().filter((q) => loin(q, H) < 15).sort((p, q) => loin(p, H) - loin(q, H))[0]
      if (c && !t.parle && h() < 0.55) { const m = c[h() < 0.5 ? GAUCHE : DROITE][floor(4 * h())]; if (m.f?.porte) t.crie('Une équipe', scande(m.nom) + ' !'), son.reponse?.('mot', A.pan(c.x, c.z), loin(c, H)) }
    }
    if (t.parle || (propos -= d) > 0) return
    propos = 7 + 4 * h()
    // Somebody we know, whose name has just come back.
    for (const c of cordes) if (tenue(c)) for (const m of c.gens) if (MOT[m.qui] && !run.dits?.['mot' + m.qui] && (m.d ? c.ecrit > 9 && m.qui === 'K' : m.f.porte)) {
      const p = ou(c, m.s, m.k)
      if (hypot(p.x - H.x, p.z - H.z) < 8.5 && dit(m.qui)) return
    }
    if (temps > 30) { const q = t.pioche('passant', PASSANTS); if (q) t.dis(q) }
  }

  // ---- The three others have hands too
  function camarades(d) {
    // Kaede takes the one we cannot take, and holds it: it goes twice as slowly.
    const K_ = C.kaede, T = C.takeru
    if (K_.occupe !== 'film') {
      const c = K_.occupe || null
      if (c && (!tenue(c) || !c.pente || c === tire?.c)) c.freine = 0, (K_.occupe = null), (K_.d.porte = null), (K_.d.marche = false), K_.d.tient(DEBOUT)
      else if (c) {
        const p = queue(c, -c.pente.s, 6)
        if (!K_.d.porte) { K_.d.va(...xy(p.x, p.z), 7, p.yaw); if (hypot(K_.x - p.x, K_.z - p.z) < 0.6) K_.d.tient(TIENT_, { vite: 9 }), (K_.d.porte = () => { const q = queue(c, -(c.pente?.s ?? 1), 6); return { ...ici(q.x, q.z), y: 0, yaw: q.yaw, v: 0 } }), (c.freine = 0.6) }
      } else {
        const l = cordes.filter((q) => tenue(q) && q.pente && q !== tire?.c && abs(q.o) > 0.7), autre = tire ? l[0] : l.length > 1 ? l.sort((p, q) => loin(q, H) - loin(p, H))[0] : null
        if (autre && temps > 12) { K_.occupe = autre; dune('retiens', () => !t.parle && t.crie('kaede', 'Je retiens celle-là. Je ne la remonte pas, je la retiens.', { mood: 'calme' })) }
      }
    }
    // Takeru likes to win. It has to be explained to him, once.
    if (T.occupe === 'film') return
    if (temps > 24 && temps < 50 && !dits.has('takeru')) {
      const c = cordes.find((q) => tenue(q) && q.pente && q.i < 3 && q !== tire?.c)
      if (c) dits.add('takeru'), (T.occupe = { c, s: c.pente.s, t: 0 })
    }
    const o = T.occupe
    if (o) {
      o.t += d
      const { c } = o, p = queue(c, o.s, 5.6)
      if (!tenue(c) || o.t > 17) return void ((T.occupe = null), (T.d.porte = null), T.d.tient(DEBOUT))
      if (!T.d.porte) {
        T.d.va(...xy(p.x, p.z), 7, p.yaw)
        if (hypot(T.x - p.x, T.z - p.z) < 0.6) {
          T.d.tient(TIENT_, { vite: 9 })
          T.d.porte = () => { const q = queue(c, o.s, 5.6); return { ...ici(q.x, q.z), y: 0, yaw: q.yaw, v: 0 } }
          if (o.s === c.pente?.s) c.pente.v += 0.1, t.tais(), t.dis([['takeru', 'On gagne ! On gagne !', { mood: 'joie' }], ['rino', 'Takeru. L’autre bout.', { mood: 'colère' }], ['takeru', 'Mais ils perdent, à l’autre bout !', { mood: 'doute' }], ['rino', 'Voilà.']], () => {
            if (T.occupe !== o || !tenue(c)) return
            o.s = -o.s
            T.d.porte = null
            T.d.tient(LIBRE)
            if (c.pente) c.pente.v = max(0.16, c.pente.v - 0.2)
          })
        }
      }
      return
    }
    if (temps > 93 && temps < NOEUD) dune('bouts', () => { T.occupe = 'film'; T.d.marche = false; T.d.va(...xy(13.5, 76.6), 6.4, SUD); if (!t.parle) t.dis([['takeru', 'Ne me demandez pas ce que je fais !', { mood: 'ruse' }], ['rino', 'Qu’est-ce qu’il fait ?', { mood: 'doute' }]]); t.apres(5, () => { if (etape === 'jeu') T.d.va(...xy(-12, 77.2), 6.4, SUD) }) })
  }

  // ---- The bell, and people who do not let go
  function touche(f, tenu) {
    if (tenu) return
    const m = f.membre
    if (m?.la) f.gris = 1
  }
  function cinq() {
    if (tire) lache_()
    vue = null
    etape = 'film'
    t.tais()
    memoire.palier = 1
    for (const c of A.eux) c.occupe = 'film', (c.d.porte = null), (c.d.marche = false)
    for (const c of cordes) c.freine = 0
    plume = null
    const c0 = cordes[0]
    // Whoever was winning was not reading. They have dropped everything.
    for (const c of cordes) if (tenue(c)) { const l = hypot(c.x - W.x, c.z - W.z); t.apres(max(0, (l - (coup?.parti?.r ?? 0)) / 26), () => { if (c !== c0 && abs(c.o) > 1) tombe(c, 0, true) }) }
    for (const c of toutes) if (c !== c0 && tenue(c)) relit(c, 5.2 + 3 * h())
    A.fixe({ x: -1.1, z: 65.2, yaw: NORD })
    const place = { kaede: [0.25, 65.5, NORD + 0.5], rino: [-0.5, 66.7, NORD], takeru: [1.4, 66.1, NORD + 0.3] }
    for (const c of A.eux) c.d.place(...xy(place[c.id][0], place[c.id][1]), place[c.id][2]).tient(DEBOUT, { sec: true }), c.d.regarde(null)
    plans(t, [
      { de: [2.5, 1.12, 59.7], vers: [-0.25, 0.98, 57], de2: [2.2, 1.12, 59.4], fov: 42, s: 4, net: true, vide: 1.2, quand: [[0, A.degage([2.5, 1.12, 59.7], [-0.25, 0.98, 57], 1.1)]] },
      { de: [0.15, 1.5, 60.1], vers: [0, 1.3, 57], de2: [0.05, 1.48, 59.8], fov: 47, s: 9.2, vide: 1, quand: [[0, A.degage([0.15, 1.5, 60.1], [0, 1.3, 52.6], 1.2)], [1.7, () => nomme(c0[DROITE][0].f)], [4.4, () => nomme(c0[GAUCHE][0].f)]], dit: [[0.5, 'Wahei', 'C’est écrit Ranko. Qui c’est, Ranko ?'], [3, 'Ranko', 'Moi ! Et vous, c’est Wahei.'], [5.4, 'Wahei', 'Ça m’étonnerait.'], [7.6, 'Wahei', 'Ah. Si.']] },
      { de: [-3, 11.5, 85], vers: [0, 0, 61], de2: [-2.4, 13.5, 86.5], fov: 54, s: 5.4, net: true, quand: [[0, () => { relit(c0, 0.2, 0.2); for (const c of A.eux) c.couleur.met(false, true) }], [0.2, () => S.corneilles.revient?.()], [3, () => A.eux.forEach((c) => c.couleur.met(true))]], dit: [[0.4, 'Une femme', 'Masakichi !'], [1.4, 'Un homme', 'Yoshie !'], [2.3, 'Une femme', 'Torazo ! Vous êtes là !'], [4, 'Un homme', 'Je ne peux pas aller ailleurs !']] },
      A.sur(C.rino, C.kaede, { sens: 1, s: 3, quand: [[0, parlent(['kaede', 'rino'], ['rino', 'kaede'], ['takeru', 'kaede'])]], dit: [[0.4, 'kaede', 'Cinq. Personne n’a lâché.', { mood: 'doute' }]] }),
      A.sur(C.kaede, C.rino, { sens: -1, s: 6.4, dit: [[0.3, 'rino', 'Forcément. Leur nom, c’est l’autre qui le tient.', { mood: 'calme' }], [3.6, 'rino', 'Ils ne peuvent plus le perdre tout seuls.', { mood: 'joie' }]] }),
    ], () => {
      A.rends()
      for (const c of A.eux) c.occupe = null
      for (const c of cordes) if (tenue(c)) c.pente = null, (c.o *= 0.4), (c.repos = 2)
      // What the bell brought down while nobody could do anything is not our fault.
      for (const c of cordes) if (c.etat === 'tombee') forme(c), (c.repos = 5)
      for (const c of cordes) if (tenue(c) && c.ecrit < 10 && !aEcrire.includes(c)) aEcrire.push(c)
      A.fixe({ ...DEPART, z: 65.2 })
      A.lache()
      moi.tient(LIBRE, { sec: true })
      etape = 'jeu'
      temps = COUP + 6
      semis = 1.5
    })
  }

  // ---- Eight, and then one
  const lignes = { [GAUCHE]: [], [DROITE]: [] }
  const loinDu = (n) => 1.35 + 0.93 * n
  function placeGrande(d) {
    const { o } = grand
    for (const s of COTES) for (let n = 0; n < lignes[s].length; n++) {
      const m = lignes[s][n], x = o + s * loinDu(n), z = zDe(x) + s * 0.24
      if (m.f) { if (m.la) m.f.p.x += (R.x + x - m.f.p.x) * (d === null ? 1 : min(1, 9 * d)), (m.f.p.z = R.z + z), (m.f.gy = 0), (m.f.yaw = (s < 0 ? EST : OUEST) - BIAIS) } else m.x = R.x + x, (m.z = R.z + z), (m.yaw = (s < 0 ? EST : OUEST) - BIAIS)
    }
  }
  function tendGrande(time) {
    if (!B || !grand) return
    const pas = (loinDu(40) + 0.6) / 4
    for (let i = 0; i < 8; i++) {
      const x = grand.o + (i - 4) * pas
      B.tend(i, { x, y: 0.97, z: zDe(x) }, { x: x + pas, y: 0.97, z: zDe(x + pas) }, { creux: 0.06, temps: time, onde: 0.012 })
      if (i && i !== 4) B.attache(i, x, 0.95, zDe(x), i)
      if (i) B.noeud(i)
    }
    B.noeud(0, grand.o, 0.92, zDe(grand.o) + 0.02, 0.1 * sin(time * 2.4))
  }
  function noue() {
    coup = null // the fifth one is over: only the sixth may end this
    grand = { o: 0, v: 0, F: 0, but: 0, s: 0, reste: 0, t: 0, n: 0, geste: { [GAUCHE]: 'tire', [DROITE]: 'tire' }, dir: 0 }
    memoire.palier = 2
    tire = plume = null
    aEcrire.length = 0
    const tete = { [GAUCHE]: ['kumeji', 'tetsuzo', 'wahei', 'chika', 'magoichi'], [DROITE]: ['suekichi', 'ranko', 'gombei', 'sakubei', 'isokichi'] }
    const tousM = cordes.flatMap((c) => c.gens), pris = new Set()
    const ajoute = (m, s) => { pris.add(m); lignes[s].push(m); m.s = s }
    for (let n = 0; n < 5; n++) for (const s of COTES) ajoute(tousM.find((m) => m.qui === tete[s][n]), s)
    for (const m of tousM) if (!pris.has(m) && m.f) ajoute(m, lignes[GAUCHE].length <= lignes[DROITE].length ? GAUCHE : DROITE)
    // The two who hold it by the end were already at both ends of the same one.
    ajoute(tousM.find((m) => m.qui === 'K'), GAUCHE)
    ajoute(tousM.find((m) => m.qui === 'G'), DROITE)
    for (const c of cordes) c.etat = 'nouee', (c.pente = null), (c.ecrit = 10), B?.noeud(c.i)
    const deBout = [...lignes[GAUCHE]].reverse().concat(lignes[DROITE])
    for (const m of deBout) {
      m.la = true
      if (m.f) { calme(m.f); if (m.f.etat === 'terre') m.f.etat = 'scene'; if (!m.f.porte) nomme(m.f) }
      facon(m, 'tire', 0)
    }
    for (let i = 0; i < 8; i++) B?.ecris(i, deBout.slice(i * 10, i * 10 + 10).map((m) => lignes[-m.s][lignes[m.s].indexOf(m)]?.nom ?? ''), 10)
    placeGrande(null)
    for (const f of public_) { const p = local(f.p); if (abs(p.z - zDe(p.x)) < 2.4 || (p.z > GRANDE && p.z < 89 && abs(p.x) < 11)) f.p.z = R.z + zDe(p.x) - 2.5 - 3.4 * f.grain, b.pose(f); if (f.etat === 'scene') f.regard = { x: f.p.x, z: R.z + zDe(p.x) } }
  }
  function grandNoeud() {
    if (tire) lache_()
    vue = null
    etape = 'film'
    t.tais()
    for (const c of A.eux) c.occupe = 'film', (c.d.porte = null), (c.d.marche = false), c.couleur.met(true, true)
    noue()
    A.fixe({ x: -0.5, z: 82.4, yaw: NORD - 0.5 })
    const T = C.takeru, r = C.rino
    let leve = false
    T.d.place(...xy(0.5, 80.75), SUD - 0.2).tient(LIE(0), { sec: true })
    T.d.vie = (o, time) => { if (t.film) { const p = leve ? VERS_LUI : LIE(sin(time * 5)); for (let i = 0; i < 30; i++) o[i] = p[i] } }
    r.d.place(...xy(0.95, 82.3), NORD + 0.1).tient(DEBOUT, { sec: true })
    C.kaede.d.place(...xy(-1.5, 81.9), NORD - 0.8).tient(DEBOUT, { sec: true })
    plans(t, [
      A.sur(r, T, { sens: -1, s: 2.3, dit: [[0.3, 'takeru', 'J’ai fait un nœud.', { mood: 'joie' }]] }),
      A.sur(T, r, { sens: 1, s: 1.8, dit: [[0.3, 'rino', 'À quoi ?', { mood: 'doute' }]] }),
      A.sur(r, T, { sens: -1, s: 2.2, quand: [[0, () => (leve = true)]], dit: [[0.5, 'takeru', 'À tout.', { mood: 'ruse' }]] }),
      { de: [0.2, 1.5, 85.2], vers: [0, 1, 80], de2: [0, 15, 106], vers2: [0, 0, 79.4], fov: 46, fov2: 54, s: 7, net: true, quand: [[0.3, () => { son.metier?.('cordage', -0.6, 2, 1.4); son.metier?.('cordage', 0.6, 2, 1.4) }], [1.2, () => { son.houra?.(8, 1, 0.3, 6), (T.d.vie = null) }]], dit: [[1.4, 'kaede', 'Quatre-vingts. Quarante, et quarante.', { mood: 'peur' }], [4.4, 'rino', 'Qui tient le milieu ?', { mood: 'peur' }]] },
    ], commenceGrande)
  }
  function commenceGrande() {
    A.rends()
    A.fixe({ x: 0, z: GRANDE + 0.62, yaw: NORD })
    moi.marche = false
    moi.tient(NOEUD_, { sec: true })
    // On the far side of the cloth, in the gap round the knot: one sees their faces, and
    // nobody stands between us and those who pull.
    const place = { kaede: [-0.95, 78.35, SUD], rino: [1.05, 78.4, SUD - 0.15], takeru: [0.12, 77.85, SUD] }
    for (const c of A.eux) (c.occupe = 'film'), (c.d.vie = null), c.d.place(...xy(place[c.id][0], place[c.id][1]), place[c.id][2]).tient(DEBOUT, { sec: true })
    etape = 'grande'
    temps = NOEUD
    t.dis([['kaede', 'Le nœud reste sur le trait. S’il part à gauche, tu tires à droite.', { mood: 'calme' }]])
  }
  const DITS = [
    [7.5, [['Un passant', 'Qui est-ce qui gagne ?'], ['hero', 'Personne.'], ['Un passant', 'Alors continuez !']]],
    [15.5, [['Kumeji', 'Celui-là, c’est un gros !'], ['Suekichi', 'C’est moi, monsieur Kumeji.'], ['Kumeji', 'Chut.']]],
    [24, [['Un tireur', 'Je tire contre qui, moi ?'], ['Au loin', 'Contre moi !'], ['Un tireur', 'Enchanté !']]],
    [32, [['takeru', 'Il tient, mon nœud !', { mood: 'joie' }], ['rino', 'Ne le regarde pas. Tu vas le vexer.', { mood: 'peur' }]]],
  ]
  function joueGrande(d, dt, i, time) {
    const g = grand
    g.t += d
    for (const [s, l] of DITS) if (g.t > s && g.t < s + 5) dune('g' + s, () => t.dis(l))
    // One side gets it into their heads to win, then the other. Longer, and stronger.
    if ((g.reste -= d) < 0) {
      const f = clamp(g.t / TIENT)
      // It turns round only if somebody has been pulling: nobody sleeps through this.
      const seuls = g.n > 1 && !(g.aide > 0.3)
      g.s = seuls ? sign(g.o) || g.s : g.n && h() < 0.66 ? -g.s : h() < 0.5 ? GAUCHE : DROITE
      if (abs(g.o) > 2.6 && !seuls) g.s = -sign(g.o)
      g.aide = 0
      g.n++
      g.but = g.s * (g.n === 1 ? 0.3 : 0.36 + 0.36 * f + 0.1 * h())
      g.reste = 2.7 + 1.9 * h()
      const m = lignes[g.s][floor(6 * h())]
      if (!t.parle && m?.nom) t.crie(g.s < 0 ? 'À gauche' : 'À droite', scande(m.nom) + ' !')
      son.metier?.('cordage', 0.7 * g.s, 2, 1.3)
      son.houra?.(6, 0.5, 0.1, 4)
    }
    g.F += (g.but - g.F) * (1 - Math.exp(-d * 1.8))
    g.dir = i.held && abs(i.x ?? 0) > 0.3 ? sign(i.x) : 0
    if (g.dir) g.aide = (g.aide ?? 0) + d
    g.v += (g.F + 0.98 * g.dir - g.v) * (1 - Math.exp(-d * 2.6))
    g.o += g.v * d
    for (const s of COTES) {
      const veut = abs(g.v) < 0.16 ? 'tire' : sign(g.v) === s ? 'gagne' : 'perd'
      if (veut !== g.geste[s] && (g.dernier = (g.dernier ?? 0) + d) > 0.35) g.geste[s] = veut, (g.dernier = 0), lignes[s].forEach((m, n) => t.apres(0.02 * n + 0.15 * h(), () => etape === 'grande' && g.geste[s] === veut && facon(m, veut)))
    }
    placeGrande(d)
    Object.assign(A.F, { x: g.o + 0.1 * g.dir, z: zDe(g.o) + 0.62, yaw: NORD })
    moi.tient(g.dir < 0 ? VERS_G : g.dir > 0 ? VERS_D : NOEUD_, { vite: 9 })
    if (g.dir && (g.son = (g.son ?? 0) - dt) < 0) g.son = 1.1, son.metier?.('chanvre', 0.2 * g.dir, 1, 0.9), t.dust?.souffle(R.x + H.x - 0.4 * g.dir, 0, R.z + H.z, { n: 2, r: 0.2, size: 0.55, life: 0.7, alpha: 0.4 })
    laboure(g, dt)
    if (abs(g.o) > 3) t.secoue(0.1)
    if (abs(g.o) > 4) return perdu('grande')
    // Forty seconds. The birds were on the lintel; now they are not.
    if (g.t > TIENT - 3) dune('coup6', () => { coup = S.coup({ dans: 3, passe: touche }) })
    if (coup?.parti && coup.parti.r > hypot(0, GRANDE - W.z) - 15) return six()
    // Closer, and lower, as they lose ground: one ends up among their feet.
    const pres = lisse((abs(g.o) - 1.1) / 2.3), cote = sign(g.o)
    g.pres = (g.pres ?? 0) + (pres - (g.pres ?? 0)) * (1 - Math.exp(-dt * 3))
    const e = g.pres, x = g.o * mix(0.7, 1.05, e) - cote * 1.5 * e, fuit = abs(g.o) > 0.35 ? sign(g.o) : abs(g.v) > 0.2 ? sign(g.v) : 0
    return {
      hold: true, view: oeil([x, mix(2.35, 1.25, e), GRANDE + mix(6.6, 4.1, e)], [mix(x + 0.2 * g.o, g.o - cote * 0.9, e), mix(1.02, 0.78, e), GRANDE], mix(58, 54, e)), meter: 1 - abs(g.o) / 4,
      text: g.t < 5 ? 'Bâton à gauche ou à droite, et garde appuyé.' : fuit < 0 ? 'Le nœud part à gauche. Tire à droite.' : fuit > 0 ? 'Le nœud part à droite. Tire à gauche.' : 'Sur le trait. Ne le laisse pas partir.',
    }
  }

  // Heels that slide leave a furrow, and the furrow stays: one can read there how far it went.
  let sillons = null
  function laboure(g, dt) {
    g.min = min(g.min ?? 0, g.o)
    g.max = max(g.max ?? 0, g.o)
    sillons ??= COTES.flatMap((s) => [0, 1, 2, 3, 4, 5].map((n) => ({ s, n, m: t.marque({ kind: 0, ...ici(s * loinDu(n), zDe(s * loinDu(n)) + s * 0.24), w: 0.2, d: 0.17, colour: [0.16, 0.11, 0.07], value: 0.2, force: 0 }) })))
    const l = g.max - g.min
    for (const { s, n, m } of sillons) {
      if (l < 0.35) continue
      const q = s * loinDu(n) + (g.max + g.min) / 2, p = ici(q, zDe(q) + s * 0.24 + 0.12 * (n & 1 ? 1 : -1))
      m.w = l / 2 + 0.3
      m.move?.(p.x, p.z)
      m.dirty = true
      m.force = 0.75
    }
    // Earth under the heels of those who are being dragged, all along the line.
    const v = abs(g.v)
    if (v < 0.22 || (g.terre = (g.terre ?? 0) - dt * (0.6 + 2.2 * v)) > 0) return
    g.terre = 0.075
    const s = -sign(g.v), n = floor((abs(g.o) > 2 ? 9 : 6) * h()), x = g.o + s * (loinDu(n) - 0.3)
    t.dust?.souffle(R.x + x, 0, R.z + zDe(x) + s * 0.24, { n: 2, r: 0.22, size: 0.5 + 0.5 * v, life: 0.9, alpha: 0.32 + 0.12 * min(2, abs(g.o)) })
  }

  // ---- The sixth: a fuse, burning from the knot to both ends
  function six() {
    etape = 'film'
    t.tais()
    S.fort = 0.2
    grand.v = grand.F = grand.but = 0
    for (const s of COTES) for (const m of lignes[s]) facon(m, 'tire', 0.4)
    moi.tient(NOEUD_)
    const g = lignes[GAUCHE], d = lignes[DROITE], o = grand.o
    const meche = () => {
      for (let n = 0; n < 40; n++) t.apres(0.15 + 0.078 * n, () => {
        for (const s of COTES) if (lignes[s][n]?.f) nomme(lignes[s][n].f)
        if (n % 3 === 0) for (const s of COTES) son.reponse?.('mot', 0.15 * s + (0.7 * s * n) / 40, 2 + n * 0.8)
      })
      t.apres(3.4, () => { for (const c of toutes) if (c.decor && tenue(c)) relit(c, 1.5 * h(), 0.2); for (const f of public_) if (f.grain < 0.8) t.apres(2.5 * h(), () => nomme(f)); son.houra?.(10, 1, 0.7, 6) })
    }
    // The three friends lose theirs as well. We have a voice: it only takes one breath.
    const appelle = () => { for (const c of A.eux) c.couleur.met(false); t.apres(1, () => A.eux.forEach((c, n) => t.apres(0.35 * n, () => c.couleur.met(true)))) }
    // Then the four of them, close to the knot, with forty people on each side.
    const mains = { de: [o + 1.3, 1.34, 81.0], vers: [o - 5, 0.96, 78.8], de2: [o + 0.5, 1.3, 80.95], fov: 36 }
    const P = { kaede: { id: 'kaede', x: o - 1.05, z: 82.1 }, rino: { id: 'rino', x: o + 0.1, z: 83.1 }, takeru: { id: 'takeru', x: o + 1.15, z: 82.2 } }
    const groupe = () => { for (const c of A.eux) c.d.place(...xy(P[c.id].x, P[c.id].z), cap(P[c.id], c.id === 'kaede' ? P.rino : P.kaede)).tient(DEBOUT, { sec: true }), c.couleur.met(true, true) }
    plans(t, [
      { de: [o + 2.2, 1.3, 83.4], vers: [o, 1.12, 80], de2: [o + 1.8, 1.3, 83.1], fov: 42, s: 6.4, net: true, vide: 1, quand: [[0, () => { moi.montre(false); C.takeru.d.montre(false); C.rino.d.montre(false); C.kaede.d.montre(false) }], [0.5, appelle], [2.8, () => nomme(d[0].f)], [4, () => nomme(g[0].f)]], dit: [[1.9, 'Kumeji', 'Suekichi ?'], [3.1, 'Suekichi', 'Présent ! Kumeji ?'], [4.6, 'Kumeji', 'Chut. Oui.']] },
      { de: [o, 2.6, 88], vers: [o, 1, 80], de2: [0, 27, 122], vers2: [0, 0, 78], fov: 50, fov2: 58, s: 7.6, net: true, quand: [[0, () => { moi.montre(true); for (const c of A.eux) c.d.montre(true) }], [0.3, meche]], dit: [[0.7, 'Une femme', 'Tetsuzô ! Ranko !'], [1.8, 'Un homme', 'Komako ! Heiji ! Tomi !'], [3, 'De plus en plus loin', 'Shizue ! Santaro ! Kuni ! Zenbei !'], [5, 'Tout au bout', 'Kiyose !']] },
      A.sur(P.rino, P.kaede, { sens: 1, s: 5.4, quand: [[0, groupe]], dit: [[0.3, 'kaede', 'Six. Quatre-vingts sur quatre-vingts.', { mood: 'joie' }], [3.3, 'kaede', 'J’ai compté deux fois.']] }),
      A.sur(P.kaede, P.takeru, { sens: -1, s: 2.5, dit: [[0.3, 'takeru', 'C’est mon nœud.', { mood: 'joie' }]] }),
      A.sur(P.takeru, P.rino, { sens: 1, s: 2.3, quand: [[0, () => C.rino.d.tourne(cap(P.rino, P.takeru))]], dit: [[0.3, 'rino', 'Ce sont mes bandes.', { mood: 'joie' }]] }),
      // Along the cloth, from the knot: only hands, as far as one can see.
      { ...mains, s: 4.6, net: true, vide: 0.8, quand: [[0, () => { moi.montre(false); for (const c of A.eux) c.d.montre(false) }]], dit: [[0.7, 'kaede', 'Ce sont leurs mains.', { mood: 'calme' }]] },
    ], () => { derniere = oeil(mains.de2, mains.vers, mains.fov); etape = 'fini' })
    return {}
  }

  // ---- Everybody won
  function perdu(quoi) {
    etape = 'perdu'
    k = 0
    if (tire) lache_()
    vue = null
    t.tais()
    if (quoi === 'grande') {
      const s = sign(grand.o)
      grand.fin = s
      moi.montre(false)
      for (const q of COTES) lignes[q].forEach((m, n) => t.apres(0.03 * n + (q === s ? 0 : 0.25), () => { m.la = false; if (m.f) m.f.solide = false, b.assied(m.f); else m.d.tient(PENCHE) }))
      for (let i = 0; i < 8; i++) B?.pose_(i, { x: grand.o + (i - 4) * 9.5, z: zDe(grand.o + (i - 4) * 9.5) }, { x: grand.o + (i - 3) * 9.5, z: zDe(grand.o + (i - 3) * 9.5) }), B?.attache(i)
      B?.noeud(0, grand.o, 0.09, GRANDE, 1)
      son.chute?.(1), son.houra?.(3, 1, 0.5, 6), t.secoue(0.5)
      t.apres(1.7, () => t.dis([['rino', 'Trente-huit. Trente-neuf. Il y a un pied de trop.', { mood: 'doute' }], ['hero', 'C’est le mien.']]))
    } else t.dis([['kaede', 'Trois équipes ont gagné. Elles se battent pour savoir laquelle.', { mood: 'peine' }]])
    return { hold: true }
  }

  // ---- How it begins ----------------------------------------------------------------------------
  function commence() {
    etape = 'jeu'
    A.rends()
    for (const c of A.eux) c.occupe = null
    A.fixe(DEPART)
    A.lache()
    moi.tient(LIBRE, { sec: true })
  }
  const ecriTout = (c) => { c.ecrit = 10; B?.ecris(c.i, c.noms, 10); for (const m of c.gens) if (m.f) nomme(m.f) }
  const decors = toutes.filter((c) => c.decor)
  if (palier === 2) {
    for (const c of cordes) forme(c, true), ecriTout(c)
    for (const c of decors) forme(c, true), ecriTout(c)
    for (const f of public_) f.dans = 0
    noue()
    commenceGrande()
  } else if (palier === 1) {
    for (const c of cordes.slice(0, 5)) forme(c, true), ecriTout(c), (c.repos = 1)
    for (const c of decors.slice(0, 10)) forme(c, true), ecriTout(c)
    for (const f of public_) f.dans -= 34
    semis = 2
    commence()
  } else if (t.essai) {
    forme(cordes[1], true), ecriTout(cordes[1])
    forme(cordes[0], true), forme(cordes[2], true)
    aEcrire.push(cordes[0], cordes[2])
    commence()
  } else {
    // Two men, and one bandage. It was in Rinô's bag, and then it was not.
    etape = 'film'
    const c = cordes[1], [un, deux] = [c[GAUCHE][0], c[DROITE][0]], X = c.x, Z = c.z
    // The eight others are fighting behind them, and have not understood yet.
    for (const m of c.gens) if (m.k) (m.f.p.x = R.x + X + m.s * (1.5 + 0.95 * m.k)), (m.f.p.z = R.z + Z - 2.6 - 0.75 * ((m.k * 3) % 4)), b.pose(m.f), b.charge(m.f, m.f.p.x, m.f.p.z)
    c.etat = 'film'
    for (const m of [un, deux]) calme(m.f), prend(m)
    const court = () => { B?.tend(1, { x: X - 1.9, y: 0.97, z: Z }, { x: X + 1.9, y: 0.97, z: Z }, { creux: 0.03 }) }
    court()
    const arrivent = () => { for (const m of c.gens) if (m.k) { calme(m.f); const p = ou(c, m.s, m.k), q = local(m.f.p); m.f.p.x = R.x + p.x + m.s * (1.6 + 0.7 * m.k), m.f.p.z = R.z + p.z + (q.z > Z ? 1 : -1) * (0.6 + 0.3 * m.k), b.pose(m.f), (m.f.but = { ...ici(p.x, p.z), yaw: p.yaw, pace: 2.6 + 0.4 * h(), stop: 0.14, arrive: () => prend(m) }) } }
    const longue = () => { c.etat = 'tendue', (c.tendu = 1), (c.o = 0), c.gens.forEach((m) => m.la || prend(m)), (c.geste[GAUCHE] = c.geste[DROITE] = 'tire'), (c.repos = 14), B?.noeud(1, X, 0.92, Z, 0) }
    A.fixe({ x: X + 2.6, z: Z + 3.9, yaw: NORD + 0.2 })
    C.rino.d.place(...xy(X + 1.4, Z + 3.1), NORD + 0.4)
    C.kaede.d.place(...xy(X + 3.7, Z + 3.0), NORD + 0.8)
    C.takeru.d.place(...xy(X + 4.4, Z + 4.4), NORD + 0.6)
    for (const q of A.eux) q.occupe = 'film', q.d.tient(DEBOUT, { sec: true })
    const M = c[DROITE][4], pm = ou(c, DROITE, 4)
    plans(t, [
      { de: [X + 1.5, 1.2, Z + 3], vers: [X, 1.05, Z], de2: [X + 1.1, 1.2, Z + 2.7], fov: 44, s: 7.8, net: true, vide: 1, quand: [[0, A.degage([X + 1.5, 1.2, Z + 3], [X, 1.05, Z], 1.2)], [0.2, () => son.metier?.('chanvre', 0, 2, 1)], [4.6, arrivent]], dit: [[0.4, 'Un indigo', 'C’est à moi.'], [1.9, 'Un brique', 'C’est ma couleur.'], [3.8, 'Un indigo', 'C’est blanc.'], [5.5, 'Un brique', 'Justement.']] },
      { ...A.sur({ x: X, z: Z + 1.2 }, C.rino, { s: 2, recul: 0.2, sens: 1, dit: [[0.2, 'rino', 'Mes bandes !', { mood: 'colère' }]] }), quand: [[0, longue]] },
      A.sur(C.rino, H, { sens: -1, s: 2.2, dit: [[0.3, 'hero', 'Laisse. Compte.']] }),
      A.sur(H, C.kaede, { sens: -1, s: 2.9, dit: [[0.5, 'kaede', 'Cinq. Et cinq.', { mood: 'doute' }]] }),
      { ...A.sur(C.kaede, C.rino, { sens: 1, s: 5.6, quand: [[0, parlent(['rino', 'kaede'], ['kaede', 'rino'])]], dit: [[0.4, 'rino', 'Dix par bande.', { mood: 'doute' }], [2.7, 'rino', 'Surtout, ne les laissez pas gagner.', { mood: 'ruse' }]] }) },
      { de: [pm.x + 0.25, 1.5, Z - 2.7], vers: [pm.x - 0.2, 1.2, Z + 0.4], de2: [pm.x + 0.15, 1.48, Z - 2.45], fov: 38, s: 8.6, net: true, vide: 0.9, quand: [[0, () => { C.rino.d.place(...xy(pm.x - 0.44, Z + 0.84), NORD - 0.25).tient(PINCEAU, { sec: true }); c.ecrit = 9; B?.ecris(1, c.noms, 9); for (const m of c.gens.slice(0, 8)) nomme(m.f); A.degage([pm.x + 0.25, 1.5, Z - 2.7], [pm.x - 0.2, 1.2, Z + 0.4], 1.1)() }], [2.6, () => ecriTout(c)]], dit: [[0.4, genre(M.f) === 'f' ? 'Une tireuse' : 'Un tireur', 'C’est mon nom que vous écrivez ?'], [2.6, 'rino', 'Celui d’en face.'], [4.3, genre(M.f) === 'f' ? 'Une tireuse' : 'Un tireur', 'Et moi ?'], [5.5, 'rino', 'Vous, vous êtes sur l’autre bout. Tirez.', { mood: 'colère' }]] },
      { de: [X + 1.5, 8.6, Z + 9.5], vers: [X + 1.5, 0, Z - 1], de2: [X + 3.5, 11.5, Z + 13], vers2: [X + 5, 0, Z - 0.6], fov: 46, s: 5.2, net: true, quand: [[0, () => { forme(cordes[0], true), forme(cordes[2], true); aEcrire.push(cordes[0], cordes[2]) }]], dit: [[0.5, 'Un passant', 'On peut jouer ?'], [2.2, 'Un tireur', 'On ne joue pas, on se bat !'], [3.9, 'Un passant', 'On peut se battre ?']] },
    ], commence)
  }

  function paliers() {
    if (temps > 40) dune('cinq', () => { if (cordes[3].etat !== 'lutte') return; for (const c of [cordes[3], cordes[4]]) forme(c), (c.repos = 5); if (!t.parle) t.dis([['kaede', 'Deux de plus, derrière. Ça se demande entre voisins.', { mood: 'doute' }]]) })
    if (temps > 82) dune('huit', () => { for (const c of cordes.slice(5)) if (c.etat === 'lutte') forme(c), (c.repos = 5); if (!t.parle) t.dis([['rino', 'Il m’en reste trois. Faites les queues.', { mood: 'peur' }]]) })
    // The others do not need us: a new one every four seconds, from here to the road.
    const n = floor(palier === 1 ? 10 + (temps - 66) / 4.4 : (temps - 5) / 5)
    for (let i = 0; i < min(n, decors.length); i++) if (decors[i].etat === 'lutte') return forme(decors[(i * 7) % decors.length].etat === 'lutte' ? decors[(i * 7) % decors.length] : decors[i])
  }
  // Those with empty hands end up watching, and somebody ends up telling them who they are.
  function regardent(d) {
    for (const f of public_) {
      if (f.dans === null || (f.dans -= d) > 0 || (f.etat !== 'lutte' && f.etat !== 'libre')) continue
      f.dans = null
      const p = local(f.p), c = toutes.filter(tenue).sort((q, r) => loin(q, p) - loin(r, p))[0]
      calme(f)
      f.solide = true
      f.regard = c ? { x: R.x + c.x, z: R.z + c.z } : null
      const g = ['acclame', 'regarde', 'rit', 'crie', 'acclame', 'regarde'][floor(6 * f.grain)]
      t.apres(0.6 * h(), () => { if (f.etat === 'scene') f.tenue = g })
      t.apres(1.5 + 2 * h(), () => nomme(f))
    }
  }

  return {
    get etat() { return { cordes: true, etape, C: cordes, H, A, tire, grand, temps, debout, tombees, S, k, run, pire, lignes } },
    update(dt, time, i) {
      A.suis(dt)
      const d = dt * b.tempo
      if ((vacarme -= dt) < 0) { vacarme = 0.15; let n = 0; for (const f of tous) if (f.porte) n++; rumeur = 0.28 + 0.6 * min(1, n / 210); S.rumeur = etape === 'film' && coup?.parti ? 0.7 * min(1, n / 230) : rumeur }
      if (etape !== 'film') for (const c of toutes) vit(c, d)
      else for (const c of toutes) if (tenue(c)) { c.t += d; for (const m of c.gens) if (m.la && m.d) { const p = ou(c, m.s, m.k); m.x = R.x + p.x, (m.z = R.z + p.z), (m.yaw = p.yaw) } }
      for (const c of toutes) for (const m of c.gens) if (m.d && m.x !== undefined) m.d.x = m.x, (m.d.z = m.z), (m.d.yaw = m.yaw)
      if (grand) { if (etape !== 'perdu') placeGrande(d), tendGrande(time) }
      dessine(time)
      if (etape === 'fini') return { done: true, hold: true, view: derniere }
      if (t.film) return {}
      if (etape === 'perdu') {
        k += dt
        if (grand) {
          if (k > 6.2) return { hold: true, failed: 'Quatre-vingts personnes sont tombées du même côté. Toi aussi, mais dessous.' }
          return { hold: true, view: oeil([grand.o + 3.4 * grand.fin, 2.7, GRANDE + 5.4], [grand.o + 0.8 * grand.fin, 0.45, GRANDE], 50) }
        }
        if (k > 5) return { hold: true, failed: 'Trois bandes par terre. Dès que quelqu’un gagne, tout le monde a perdu.' }
        return { hold: true, view: oeil([mix(-2, 1, lisse(k / 5)), 8.5, 81], [0, 0, 62], 54) }
      }
      if (etape === 'grande') { temps += d; regardent(d); return joueGrande(d, dt, i, time) }
      if (etape !== 'jeu') return { hold: true }
      temps += d
      A.suit(dt)
      A.ecarte([[H.x, H.z, 1.2], ...A.eux.map((c) => [c.x, c.z, 0.8])], dt)
      paliers()
      regardent(d)
      seme(d)
      ecrit(d)
      camarades(d)
      propose(d)
      // The bell. The first rope will be in the picture, so it does not fall now.
      if (palier === 0) {
        if (temps > COUP - 9) { const c = cordes[0]; if (c.etat === 'tombee' && c.t > 4) forme(c); if (c.pente && c !== tire?.c) c.pente = null; if (c !== tire?.c) c.o -= c.o * min(1, d * 0.8) }
        if (temps > COUP - 3) dune('coup5', () => { coup = S.coup({ dans: 3, passe: touche }) })
        if (coup?.parti && !dits.has('film5') && coup.parti.r > hypot(0, 57 - W.z) - 13) return dits.add('film5'), cinq(), {}
      }
      if (temps > NOEUD && !t.parle) return grandNoeud(), {}
      if (tombees().length > 2) return perdu('trois'), { hold: true, view: oeil([-2, 8.5, 81], [0, 0, 62], 54) }
      // Kaede does not leave one in the grass for ever.
      for (const c of tombees()) if (c.t > 19 && c !== tire?.c) { forme(c), (c.repos = 7); if (!t.parle) t.crie('kaede', 'Celle-là, je l’ai relancée. J’ai dit que c’était un match nul.', { mood: 'ruse' }) }

      const text = temps < 12 ? 'Lâche quand le nœud rouge est sur le trait.' : temps < COUP ? 'Personne ne doit gagner.' : `Personne ne doit gagner. Par terre : ${tombees().length} sur 3.`
      const p = tire ? null : prise()
      ui.etat.touche = null
      if (!tire && p && i.pressed) empoigne(p)
      else if (!tire && p && i.held && p.s && i.x === 0 && i.y === 0) empoigne(p)
      if (tire && !i.held) lache_()
      let plus = {}
      if (tire) plus = tirant(d, dt, i)
      else if (p) ui.etat.touche = { text: p.s ? (p.c.pente && p.c.pente.s === p.s ? 'Ceux-là gagnent déjà' : 'Garde appuyé : tire avec eux') : 'Garde appuyé : relance la partie' }
      const autre = pire(tire?.c), but = autre && (!tire || abs(autre.o) > 1.2) ? { target: { name: 'Ils perdent', ...(() => { const q = queue(autre, -autre.pente.s, 4); return ici(q.x, q.z) })() } } : {}
      if (tire) {
        const { c, s } = tire
        if (!s) return { hold: true, text: 'Tiens la bande jusqu’à ce qu’ils reviennent.', ...plus }
        vue ??= { k: 0, dep: A.objectif(), la: null }
        vue.la = derriere(c, s)
        vue.k = min(1, vue.k + dt / 0.4)
        const m = (tire.sert ?? false) && c.o * s < 0.25
        return { hold: true, view: A.vue(vue.dep, vue.la, vue.k), meter: 1 - min(1, abs(c.o) / CEDE), text: abs(c.o) < 0.3 ? 'Sur le trait. Lâche !' : m ? 'Garde appuyé jusqu’au trait.' : 'Trop loin ! Lâche !', ...but, ...plus }
      }
      if (vue) {
        if (vue.la && (vue.k -= dt / 0.24) > 0) return { hold: true, view: A.vue(vue.dep, vue.la, vue.k), text, ...but }
        vue = null
      }
      return { text, ...but }
    },
    clear() {
      if (t.b) b.tempo = 1
      A.clear()
      traits?.clear()
      ui.etat.prenom = ui.etat.touche = null
    },
  }
})
