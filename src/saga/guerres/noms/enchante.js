import { acte } from '../theatre.js'
import { double, pose, DEBOUT, LIBRE } from '../double.js'
import { nao } from '../../cast/nao.js'
import { balai, bandeau, casserole, gourde, hachoir } from './objets.js'
import { nous } from './encre.js'
import { CORPS, MAIGRE, SIX, VOISINS, quelqu_un } from './gens.js'
import { EST, MARCHE, NORD, OUEST, R, SUD, anime, armees, cap, ici, local, monte, oeil, plans } from './lieu.js'

// First moment. Since the pass, one has to introduce oneself before hitting. So
// they bow, say their name and their trade, stand up again, and hit. Bow while
// they bow, and it is all over: one cannot hit somebody one knows.
// Then the bell rings, and nobody knows anybody.
const { hypot, sin, cos, min, max, PI } = Math
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lisse = (k) => { const x = clamp(k); return x * x * (3 - 2 * x) }, mix = (a, b, k) => a + (b - a) * k
const ICI = { x: 0, z: 56 }, PLACE = 4.6

// ---- The body of the hero
export const SALUT = pose(DEBOUT, {
  hanches: [0, 0.07, 0.2, -0.82, 0, 0], torse: [-0.52, 0, 0], tete: [-0.06, 0, 0],
  g: [-0.255, -0.05, -0.2, -0.7, -0.1, 0.5, 0, 0.1, 0.1], d: [0.255, -0.05, -0.2, 0.7, -0.1, 0.5, 0, 0.1, 0.1],
  pg: [-0.09, 0, 0, 0.1, 0], pd: [0.09, 0, 0, -0.1, 0], yeux: 0.5,
})
const PRET = pose(DEBOUT, { hanches: [0, 0.05, 0.01, -0.05, 0, 0], torse: [-0.06, 0, 0], g: [-0.28, 0.02, -0.2, -0.7, -0.3, 0.4, 0, 0.15, 0.2], d: [0.28, 0.02, -0.2, 0.7, -0.3, 0.4, 0, 0.15, 0.2] })
// A bump: one hand on it, one step back, and everything leans.
export const BOSSE = pose(DEBOUT, {
  hanches: [0.05, 0.12, 0.12, 0.16, 0.12, 0.08], torse: [0.12, -0.1, 0.08], tete: [-0.2, 0.1, 0.2],
  d: [0.1, 0.57, -0.24, 0.9, 0.2, 0.2, 0.3, -0.3, 0.1], g: [-0.5, 0.14, -0.1, -0.7, -0.4, 0.3, 0, 0, 0], pg: [-0.17, 0, -0.16, 0.3, 0], pd: [0.18, 0, 0.24, -0.4, 0], yeux: 0.9,
})
const PAR_TERRE = pose(DEBOUT, {
  hanches: [0, 0.76, 0.2, 0.2, 0, 0], torse: [-0.34, 0, 0], tete: [-0.02, 0, 0],
  g: [-0.32, -0.12, 0.2, -0.8, 0.1, 0.6, 0, 0.9, 0], d: [0.12, 0.5, -0.26, 0.9, 0.1, 0.3, 0.3, -0.2, 0.1], pg: [-0.17, 0.02, -0.62, 0.3, 0.4], pd: [0.2, 0.02, -0.56, -0.35, 0.4],
})
const MAIN_LEVEE = pose(DEBOUT, { d: [0.34, 0.66, -0.16, 0.7, -0.8, 0.2, 0.2, -0.2, 0] })
// ---- The others, in the films
// Across the top step, a chopper asleep on her knees.
const ASSISE = pose(DEBOUT, {
  hanches: [0, 0.31, 0, -0.03, 0.06, 0], torse: [-0.13, 0.05, 0], tete: [0.05, 0.1, 0],
  g: [-0.13, 0.13, -0.33, -0.9, -0.2, 0.2, 0.2, 0.5, 0.35], d: [0.15, 0.13, -0.31, 0.9, -0.2, 0.2, -0.2, 0.5, 0.5], pg: [-0.14, 0.34, -0.43, 0.25, 0], pd: [0.15, 0.17, -0.57, -0.3, 0],
})
export const BALAIE = (k) => pose(DEBOUT, {
  hanches: [0, 0.12, 0.08, -0.3, 0.5 * k, 0], torse: [-0.3, 0.34 * k, 0], tete: [-0.1, -0.3 * k, 0],
  g: [-0.02 + 0.2 * k, -0.02, -0.42, -0.8, -0.2, 0.2, 0, 0.3, 0.95], d: [0.16 + 0.2 * k, 0.24, -0.34, 0.9, 0, 0.1, 0, 0.1, 0.95], pg: [-0.2, 0, -0.14, 0.3, 0], pd: [0.21, 0, 0.18, -0.4, 0],
})
const PLIE_BAS = pose(SALUT, { hanches: [0, 0.12, 0.3, -1.05, 0, 0], torse: [-0.62, 0, 0], d: [0.3, 0.04, 0.1, 0.8, 0, 0.6, 0, 0.1, 0.95] })
// The gourd, at arm's length. It is his whole army.
const MONTRE = pose(DEBOUT, { hanches: [0, 0.04, 0.02, 0.05, 0.12, 0], torse: [0.03, 0.12, 0], tete: [0, 0.05, 0.08], d: [0.16, 0.44, -0.46, 0.8, -0.5, 0.2, 0, 0.1, 0.95], g: [-0.24, 0.03, -0.1, -0.9, -0.1, 0.5, 0, 0.6, 0.5] })
const CONTRE = pose(DEBOUT, { hanches: [0.02, 0.05, 0.05, 0.04, 0.2, 0.03], torse: [-0.04, -0.1, 0], d: [0.14, 0.12, -0.3, 0.8, -0.4, 0.2, 0, 0.4, 0.9] })

// The times, in seconds of battle. `revu`: somebody we should already know.
const SUITE = [
  [3, 'tetsuzo', 0, 1.7], [11, 0, -0.5], [19, 'ranko', 0.4], [24, 'kumeji', -0.35], [29, 'ranko', 0.5, 0, 'revu'], [34, 'wahei', 0, 1.9], [39, 1, 0.5], [44, 'kumeji', -0.5, 0, 'revu'], [49, 'suekichi', 0.25], [54, 'wahei', 0.1, 1.9, 'revu'],
  [67, 'suekichi', -0.3, 0, 'revu'],
  [71, 2, 0.7], [71.6, 3, -0.7], [78, 'tetsuzo', 0.6, 0, 'revu'], [78.8, 4, -0.65], [85, 5, 0.75], [85.5, 6, -0.75], [92, 7, -0.6], [92.7, 'ranko', 0.7, 0, 'revu'], [99, 8, 0.7], [99.5, 9, -0.7], [106, 10, -0.7], [106.6, 11, 0.65],
  [115, 'tokue', 0, 1.3],
]
const SURPRISE = 58.5, FIN = 132, BOSSES = 5
const DIT = {
  tetsuzo: 'Tetsuzô ! Sabotier ! Et premier !', ranko: 'Ranko, coiffeuse. Ne bougez pas la tête.', kumeji: 'Kumeji. Je pêche. Enfin, j’attends.',
  wahei: 'Wahei, cordier. Excusez, je n’avance qu’à reculons.', suekichi: 'Suekichi, laveur de vitres. Vous avez une trace, là. Non, là.', tokue: 'Tokue. Nourrice. Pardon, j’ai les bras pris.',
}
const JUSTE = ['Ah. Zut. On se connaît, maintenant.', 'Vous saluez bien. C’est agaçant.', 'Bon. Vous n’auriez pas un ami à me présenter ?', 'Et voilà. Encore quelqu’un de gentil.', 'Je l’avais levé pour rien, alors.']
const REVU = { ranko: 'Encore vous ? Toujours Ranko.', kumeji: 'Ah non. Vous, je vous connais.', wahei: 'C’est vous, derrière moi ? Alors non.', suekichi: 'Vous l’avez enlevée, la trace. C’est bien.', tetsuzo: 'Vous, vous êtes après moi. Je m’en souviens.' }
const DEUX = ['C’est fait, ça. Vous le faites exprès ?', 'Vous me l’avez déjà fait, celui-là.', 'Arrêtez, je vais devoir vous le rendre.']
const COUP = ['Pardon ! Vous n’aviez pas fini !', 'Il faut saluer, enfin. On n’est pas des sauvages.', 'Oh. C’était votre tête. Je visais quelqu’un d’autre.', 'Ça va ? Moi non plus, je ne voulais pas.']

export default acte({ sur: 'La bataille des noms', nom: 'Enchanté', heure: 0, gens: Object.values(CORPS) }, (t, ctx) => {
  const { b, run, son, ui } = t, S = monte(t), h = t.hasard, mat = ctx.game?.celMat
  const film0 = !t.essai && !run.enchante
  run.appris ??= []
  run.bosses ??= 0
  const camps = armees(t, S, { lutte: 80, vide: 8, centre: ICI, reste: 120 })
  // ---- Those who have a name walk among the others until it is their turn.
  const six = {}
  Object.keys(SIX).forEach((id, i) => {
    const a = -1.1 + (2.2 * i) / 5
    const f = (six[id] = quelqu_un(t, id, ICI.x + 13 * sin(a), ICI.z + 12 * cos(a), NORD))
    Object.assign(f, ici(0, 0) && {}), Object.assign(f.p, { x: R.x + ICI.x + 13 * sin(a), z: R.z + ICI.z + 12 * cos(a) })
    b.pose(f)
    f.p.y = f.gy
    S.loi.inscrit(f, SIX[id].nom)
    f.etat = 'scene'
    f.solide = false
  })
  const foule = anime(t, S, camps, { x: ICI.x, z: ICI.z, r: 5.6 })

  // ---- The hero, and those who came along
  const H = { x: ICI.x, z: ICI.z, yaw: SUD, v: 0, salut: null, bloque: 0, vide: 0, repos: 0 }, moi = nous(t, R.x + H.x, R.z + H.z, SUD)
  moi.porte = () => ({ ...ici(H.x, H.z), y: 0, yaw: H.yaw, v: H.v })
  moi.tient(PRET, { vite: 12, sec: true })
  const bande = t.vu && moi.rig ? bandeau(mat) : null
  if (bande) bande.visible = false, bande.position.set(0, 0.075, -0.004), moi.rig.skull.add(bande)
  const K = double(t, 'kiyose', ...xy(MARCHE.x - 0.35, MARCHE.z - 0.1), SUD - 0.35), G = double(t, MAIGRE, ...xy(3.1, -1.4), OUEST)
  const A = { kaede: double(t, 'kaede', ...xy(-2.1, -0.4), SUD), takeru: double(t, 'takeru', ...xy(-3.2, 0.5), SUD + 0.3), rino: double(t, 'rino', ...xy(2.4, 0.6), SUD - 0.4), nao: double(t, { id: 'nao', name: 'nao', look: 'nao', person: nao }, ...xy(0.05, -1.7), SUD) }
  function xy(x, z) { const p = ici(x, z); return [p.x, p.z] }
  if (t.vu) G.objet('d', balai(mat), { p: [0, -0.09, 0], tour: [-0.35, 0, 0] }), A.nao.objet('d', gourde(mat), { p: [0, -0.1, 0.012], tour: [-1.3, 0, 0] })
  G.balaie = true
  G.vie = (o, time) => {
    if (!G.balaie) return
    // He has been sweeping the same step since dawn. It is clean.
    const p = BALAIE(sin(time * 2.1))
    for (let i = 0; i < 40; i++) o[i] = p[i]
  }

  let etape = 'jeu', temps = 0, rang = 0, pas = 0, cam = null, onde = null, depuis = 0, attente = 0, saluts = 0, moments = 0
  const scene = [] // who is coming, bowing, hitting: { f, etat, t, ... }
  const connus = new Set(run.appris)

  // ---- One person comes to us --------------------------------------------------------
  const voisin = (i) => {
    const v = VOISINS[i]
    if (v.f && b.tous.includes(v.f)) return v.f
    let best = null, far = 1e9
    for (const f of [...camps.melee, ...camps.file]) {
      if (f.nom || f.etat === 'terre' || !v.corps.includes(f.body) || f.etat === 'scene') continue
      const p = local(f.p), d = Math.abs(hypot(p.x - H.x, p.z - H.z) - 12)
      if (d < far) far = d, best = f
    }
    return best && Object.assign(best, { nom: v.nom, metier: v.metier, qui: i })
  }
  VOISINS.forEach((v) => (v.f = null))
  function appelle([, qui, cote, pace, genre]) {
    const f = typeof qui === 'number' ? voisin(qui) : six[qui]
    if (!f || scene.some((a) => a.f === f)) return
    if (typeof qui === 'number') VOISINS[qui].f = f, S.loi.inscrit(f, f.nom)
    // Whoever was fighting them has to find somebody else.
    for (const o of b.tous) if (o.rival === f) o.rival = null
    b.libre(f)
    f.etat = 'scene'
    f.solide = false
    f.rival = f.but = f.regard = null
    f.assaut = f.alerte = false
    const a = { f, qui, cote, pace: pace || 3.1, etat: 'vient', t: 0, revu: genre === 'revu' && connus.has(f.nom), tokue: qui === 'tokue', dos: qui === 'wahei' }
    scene.push(a)
    return a
  }
  const loin = (a) => hypot(a.f.p.x - R.x - H.x, a.f.p.z - R.z - H.z)
  const arme = (f) => (f.arme && ['arme', 'hampe', 'porte'].includes(f.style) ? f.style : 'libre')
  // A name covers everything, and what it covered is not said again.
  let depuis_ = 9
  t.props?.add({ update(dt) { depuis_ += dt }, clear() {}, entend() { depuis_ = 0 } })
  const parle = (a, texte, extra) => (a.voix = null, t.tais(), t.crie(a.f.nom, texte, extra))
  // Two people who arrive together do not speak together: the second one lets the first
  // one be read. If they are greeted meanwhile, they still say who they are.
  const seNomme = (a, texte, extra) => (t.parle && depuis_ < 1.2 ? (a.voix = [a.f.nom, texte, extra]) : parle(a, texte, extra))
  const dit = (a, texte) => texte && parle(a, texte, { mood: 'doute' })
  // They have done what they came for: back to the crowd, looking for a stranger.
  function repart(a, pace = 1.5) {
    const { f } = a, p = local(f.p), g = Math.atan2(p.x - H.x, max(0.4, p.z - H.z)), q = ici(H.x + 13 * sin(g * 1.3), H.z + 13 * cos(g * 1.3))
    a.etat = 'repart'
    a.t = 0
    f.regard = null
    f.but = { ...q, pace, stop: 0.4, arrive: () => { f.but = null; if (typeof a.qui === 'number') f.solide = true, (f.etat = 'libre'), f.porte && b.charge(f, f.p.x, f.p.z) } }
  }
  const retiens = (f) => {
    if (connus.has(f.nom)) return
    connus.add(f.nom)
    run.appris.push(f.nom)
  }
  function juste(a, toc) {
    const { f } = a
    a.etat = 'juste'
    a.t = 0
    a.connu = true
    if (a.voix) t.dis([a.voix]), (a.voix = null)
    saluts++
    retiens(f)
    ui.etat.prenom = { text: f.nom, note: f.metier, reste: 2.8 }
    if (toc) {
      b.joue(f, arme(f) + '.toc', { fade: 0.05 })
      moi.joue([[0, SALUT, 34], [0.14, BOSSE, 30], [0.7, PRET, 10]], { fin: 0.95 })
      son.toc?.(0)
      t.secoue(0.18)
      t.dust.souffle?.(...((p) => [(p.x + R.x + H.x) / 2, 1.1, (p.z + R.z + H.z) / 2])(f.p), { n: 4, r: 0.1, size: 0.25, life: 0.4 })
      H.bloque = 0.75
      t.dis([[f.nom, [3, 4, 5].includes(f.body) ? 'Enchantée.' : 'Enchanté.'], ['hero', 'Pareillement.']])
    } else if (a.tokue) t.dis([['hero', 'Vous portez quoi ?'], [f.nom, 'Rien. C’est l’habitude.', { mood: 'peine' }]])
    else {
      const l = JUSTE[(saluts - 1) % 4 + (saluts > 9 ? 1 : 0)]
      if (saluts < 4 || saluts % 3 === 0) t.apres(0.55, () => etape === 'jeu' && t.dis([[f.nom, l]]))
    }
    son.bord?.(0.35)
  }
  function touche(a) {
    const { f } = a
    a.etat = 'desole'
    a.t = 0
    a.voix = null
    run.bosses++
    pas = 0
    H.bloque = 1
    H.salut = null
    const p = local(f.p), d = hypot(p.x - H.x, p.z - H.z) || 1
    H.recule = { x: (H.x - p.x) / d, z: (H.z - p.z) / d, t: 0.4 }
    moi.joue([[0, BOSSE, 26], [0.75, PRET, 9]], { fin: 1.05 })
    son.impact?.(0.4), son.toc?.(0)
    t.secoue(0.45)
    ui.etat.choc = 0.6
    t.dust.choc?.(R.x + H.x, 1.6, R.z + H.z, { n: 9, force: 3 })
    parle(a, COUP[(run.bosses - 1) % COUP.length], { mood: 'peur' })
    if (run.bosses % BOSSES === 0) t.apres(1.2, assoit)
  }
  // Bowed too soon: they are still running, and our back is in the way.
  function roule(a) {
    const { f } = a, p = local(f.p), d = hypot(p.x - H.x, p.z - H.z) || 1
    a.etat = 'roule'
    a.t = 0
    a.de = p
    a.vers = { x: H.x - (p.x - H.x) / d * 2.3, z: H.z - (p.z - H.z) / d * 2.3 }
    f.but = f.regard = null
    f.fige = 1e9
    b.joue(f, 'chute', { fade: 0.08, tenir: true })
    moi.joue([[0, SALUT, 40], [0.2, pose(SALUT, { hanches: [0, 0.2, 0.2, -1, 0, 0] }), 40], [0.42, SALUT, 14], [0.7, PRET, 10]], { fin: 0.9 })
    H.bloque = 0.8
    son.chute?.(0)
  }

  function presse() {
    if (H.bloque > 0 || H.salut) return
    H.salut = { t: 0 }
    ui.etat.touche = null
    const a = scene.filter((q) => q.etat === 'salue').sort((p, q) => q.t - p.t).find((q) => q.t <= 1.15)
    if (a) {
      H.vise = a
      // Bowing to nobody, again and again, is not politeness: the foreheads meet for good.
      if (H.vide > 1 && a.t < 0.5 && !a.tokue) return touche(a)
      H.vide = 0
      if (a.tokue) return moi.joue([[0, SALUT, 16], [0.6, PRET, 9]], { fin: 0.9 }), juste(a)
      if (a.t < 0.32) return juste(a, true)
      moi.joue([[0, SALUT, 20], [0.55, PRET, 10]], { fin: 0.85 })
      juste(a)
      // One bow is enough for two people who bow together.
      for (const o of scene) if (o !== a && o.etat === 'salue' && o.t > 0.32 && o.t <= 1.15) juste(o), (ui.etat.prenom = { text: a.f.nom + ' · ' + o.f.nom, note: a.f.metier + ' · ' + o.f.metier, reste: 3 })
      return
    }
    moi.joue([[0, SALUT, 20], [0.55, PRET, 10]], { fin: 0.85 })
    H.vide++
    H.repos = 2.4
    const q = scene.find((o) => (o.etat === 'connait' || o.etat === 'juste') && loin(o) < 3)
    if (q && !q.deux) q.deux = true, (H.bloque = 1.1), dit(q, t.pioche('noms.deux', DEUX))
  }

  function mene(a, dt) {
    const { f } = a, p = local(f.p), dx = p.x - H.x, dz = p.z - H.z, d = hypot(dx, dz) || 1, d_ = dt * b.tempo
    a.t += d_
    if (a.voix && (!t.parle || depuis_ >= 1.2)) parle(a, a.voix[1], a.voix[2])
    // A blow that was already on its way: they get up, and come all the same.
    if (f.etat === 'terre' && a.etat !== 'assis') b.releve(f)
    if (f.etat !== 'scene' && a.etat !== 'assis' && a.etat !== 'repart') f.etat = 'scene'
    if (a.etat === 'vient') {
      // Straight to us, but never from behind: the last metres swing round to the side
      // that was chosen for them, seen from the south.
      const but = a.revu ? 2.35 : 1.9, g = d > 5 ? a.cote : Math.atan2(dx, dz), q = d > 5 ? { x: H.x + 4.4 * sin(g), z: H.z + 4.4 * cos(g) } : { x: H.x + (dx / d) * but, z: H.z + (dz / d) * but }
      f.but = { ...ici(q.x, q.z), pace: a.pace, stop: 0.08 }
      f.assaut = !a.revu && a.pace > 2.6 && d > 4
      // He goes backwards. One salutes his back.
      f.regard = a.dos ? { x: f.p.x + dx * 9, z: f.p.z + dz * 9 } : d < 7 ? { ...ici(H.x, H.z) } : null
      // Unless this bow was for somebody else: then they wait for their turn.
      if (H.salut && d < 2.75 && !a.revu && !a.tokue) { if (!H.vise) return roule(a); f.but = null; return }
      if (d < but + 0.18) {
        f.but = null
        a.t = 0
        if (a.revu) return (a.etat = 'connait'), b.joue(f, arme(f) === 'libre' ? 'regarde' : arme(f) + '.repos', { fade: 0.2, tenir: true }), seNomme(a, REVU[a.qui] ?? 'Ah non. Vous, je vous connais.', { mood: 'doute' })
        a.etat = 'salue'
        moments++
        // The first three times, the button is written.
        if (saluts < 3) ui.etat.touche = { text: 'Saluer', garde: false }
        b.joue(f, arme(f) + '.salut', { fade: 0.08, tenir: a.tokue })
        seNomme(a, DIT[a.qui] ?? VOISINS[a.qui].dit)
      }
    } else if (a.etat === 'salue') {
      if (a.tokue) return
      if (a.t > 1.12 && !a.arme) a.arme = true, b.joue(f, arme(f) === 'libre' ? 'cogne' : arme(f) + '.coup1', { fade: 0.1 })
      if (a.t > 1.5) {
        ui.etat.touche = null
        // Our back is flat under it: the tool goes over, and finds whoever is behind.
        if (H.salut && H.salut.t < 0.5) {
          const o = scene.find((q) => q !== a && q.etat === 'salue' || q.etat === 'juste' && loin(q) < 2.6)
          a.etat = 'rate'
          a.t = 0
          son.volee?.(0.3)
          if (o) b.assied(o.f), (o.etat = 'assis'), (o.t = 0)
        } else touche(a)
      }
    } else if (a.etat === 'juste') { if (a.t > (a.tokue ? 5.5 : 1.7)) repart(a) }
    else if (a.etat === 'connait') { if (a.t > 1.5) b.libre(f), repart(a, 1.7) }
    else if (a.etat === 'desole') { if (a.t > 0.5 && !a.plie) a.plie = true, b.joue(f, arme(f) + '.salut', { fade: 0.12 }); if (a.t > 1.9) repart(a, 2) }
    else if (a.etat === 'rate') { if (a.t > 1) repart(a, 2) }
    else if (a.etat === 'assis') { if (a.t > 4) b.releve(f), (f.etat = 'scene'), (a.etat = 'juste'), (a.t = 0.2) }
    else if (a.etat === 'roule') {
      const k = clamp(a.t / 0.62), s = lisse(k)
      f.p.x = R.x + mix(a.de.x, a.vers.x, s)
      f.p.z = R.z + mix(a.de.z, a.vers.z, s)
      f.p.y = f.gy = 0.95 * sin(PI * k)
      if (k >= 1 && !a.pose) {
        a.pose = true
        f.gy = f.p.y = 0
        t.dust.souffle?.(f.p.x, 0.1, f.p.z, { n: 9, r: 0.5, size: 0.8 })
        b.joue(f, 'assis', { fade: 0.2, tenir: true })
        ui.etat.prenom = { text: '…', note: 'trop tôt, il courait encore', reste: 1.8 }
      }
      if (a.t > 3.2) b.joue(f, 'genou', { fade: 0.3, puis: () => b.libre(f) }), repart(a), (a.t = -1)
    } else if (a.etat === 'repart' && a.t > 1 && !f.but) scene.splice(scene.indexOf(a), 1)
  }

  // ---- Five bumps ----------------------------------------------------------------------
  function assoit() {
    if (etape !== 'jeu') return
    etape = 'bande'
    run.assis = (run.assis ?? 0) + 1
    if (run.assis > 1) return (etape = 'perdu')
    for (const a of [...scene]) b.libre(a.f), repart(a)
    ui.etat.prenom = ui.etat.touche = null
    A.rino.montre(true).place(...xy(H.x + 0.62, H.z + 0.72), cap({ x: H.x + 0.62, z: H.z + 0.72 }, H))
    A.rino.tient(pose(PAR_TERRE, { hanches: [0, 0.52, 0.04, -0.2, 0, 0], torse: [-0.3, 0, 0], g: [-0.12, 0.34, -0.44, -0.8, -0.2, 0.2, 0, 0, 0.3], d: [0.14, 0.36, -0.44, 0.8, -0.2, 0.2, 0, 0, 0.3], pg: [-0.16, 0, -0.2, 0.2, 0], pd: [0.18, 0, 0.26, -0.2, -0.6] }), { sec: true })
    moi.tient(PAR_TERRE, { sec: true })
    H.yaw = SUD
    plans(t, [
      { de: [H.x - 1.2, 1.1, H.z + 2.5], vers: [H.x + 0.25, 0.75, H.z + 0.2], de2: [H.x - 0.9, 1.05, H.z + 2.2], fov: 36, s: 6.4, vide: 1.6, dit: [[0.5, 'rino', 'Assieds-toi. Une bande, comme à tout le monde.', { mood: 'calme' }], [3.4, 'rino', 'Tu as salué quelqu’un qui courait.', { mood: 'ruse' }]], quand: [[1.6, () => bande && (bande.visible = true)]] },
    ], () => {
      A.rino.montre(false)
      moi.tient(PRET)
      temps = max(0, temps - 40)
      rang = SUITE.findIndex(([q]) => q >= temps)
      if (temps < SURPRISE) surprise = 0
      etape = 'jeu'
      cam = null
    })
  }

  // ---- Eight metres away: the two who bow lowest ------------------------------------------
  let surprise = 0, fauches = []
  const COIN = { k: { x: 3.9, z: 63 }, g: { x: 6.3, z: 62.2 } }
  function surprend(dt) {
    if (temps > 46 && surprise === 0) {
      surprise = 1
      K.montre(true).place(...xy(COIN.k.x - 1, COIN.k.z - 2.5), EST - 0.6).tient(LIBRE)
      G.montre(true).place(...xy(COIN.g.x + 7, COIN.g.z + 3), OUEST).tient(LIBRE)
      G.balaie = false
      K.va(...xy(COIN.k.x, COIN.k.z), 1.2, cap(COIN.k, COIN.g))
      G.va(...xy(COIN.g.x, COIN.g.z), 1.3, cap(COIN.g, COIN.k))
      // Seven people who will be standing where they should not.
      fauches = camps.melee.filter((f) => !f.nom && f.etat !== 'terre' && f.etat !== 'scene').sort((p, q) => hypot(p.p.x - R.x - 8, p.p.z - R.z - 63) - hypot(q.p.x - R.x - 8, q.p.z - R.z - 63)).slice(0, 7)
      fauches.forEach((f, i) => {
        b.libre(f)
        f.etat = 'scene'
        f.rival = null
        f.but = { ...ici(COIN.g.x + (i < 4 ? 1.6 + 0.5 * (i % 2) : -1.3 + 0.85 * (i - 4)), COIN.g.z + (i < 4 ? -0.8 + 0.7 * i : 2 + 0.2 * (i % 2))), pace: 2, stop: 0.12, yaw: h() * 6 }
      })
    }
    if (surprise === 1 && temps > SURPRISE) {
      surprise = 2
      t.crie('kiyose', 'Kiyose. Tisserande.')
      K.joue([[0, SALUT, 14], [1, PRET, 8]], { fin: 1.4 })
      t.apres(1.7, () => {
        son.cor?.(147, 2.2, 0.34)
        G.joue([[0, PLIE_BAS, 15], [1.1, DEBOUT, 8]], { fin: 1.5 })
        G.parle = true
      })
      const tombe = (de, a) => fauches.slice(de, a).forEach((f, i) => t.apres(0.07 * i, () => { f.etat = 'libre', (f.tombeur = true), b.assied(f), son.chute?.(8) }))
      t.apres(2, () => { son.volee?.(0.35), tombe(0, 4) })
      t.apres(3.5, () => { G.parle = false; G.joue([[0, BALAIE(1), 14], [0.35, pose(DEBOUT, { torse: [-0.1, 0.4, 0] }), 12]], { fin: 0.9 }), G.tourne(cap(COIN.g, { x: COIN.g.x + 2, z: COIN.g.z + 0.4 })) })
      t.apres(3.95, () => { son.volee?.(0.35), tombe(4, 7) })
      t.apres(4.9, () => t.crie(MAIGRE.name, 'Enchanté. Je ne vous ai pas fait mal, tout à l’heure ?'))
      t.apres(8.6, () => {
        G.va(...xy(16, 74), 1.4), K.va(...xy(13, 53.6), 1.8)
        fauches.forEach((f, i) => t.apres(0.5 * i, () => { f.tombeur = false; if (f.etat === 'terre') b.releve(f), t.apres(1.5, () => etape === 'jeu' && b.charge(f, f.p.x, f.p.z)) }))
      })
      t.apres(15, () => (surprise = 3, G.montre(false), K.montre(false)))
    }
    void dt
  }

  // ---- The films -----------------------------------------------------------------------------
  const cache = () => { for (const a of Object.values(A)) a.montre(false); if (surprise !== 1 && surprise !== 2) K.montre(false), G.montre(false) }
  function deuxJours() {
    etape = 'film'
    const te = six.tetsuzo
    const chez = (f, x, z, yaw, g = 'regarde') => { const p = ici(x, z); f.p.x = p.x, f.p.z = p.z, f.yaw = yaw, f.but = f.regard = null; b.joue(f, g, { fade: 0, tenir: true }), b.pose(f), (f.p.y = f.gy) }
    // He has one foot on the first step, and does not intend to take it away.
    chez(te, 0.55, -2.98, 0)
    te.yaw = cap({ x: 0.55, z: -2.98 }, { x: -0.6, z: -3.5 })
    te.gy = te.p.y = 0.17
    K.place(...xy(-0.42, -3.72), cap({ x: -0.42, z: -3.72 }, { x: 0.35, z: -2.2 })).tient(ASSISE, { sec: true })
    K.regarde({ ...ici(0.55, -2.98), y: 1.75 })
    const torchon = t.vu ? hachoir(mat) : null
    if (torchon) S.g.add(torchon), torchon.position.set(-0.24, 0.735, -3.4), (torchon.rotation.y = -0.55)
    A.kaede.montre(false).tient(DEBOUT, { sec: true })
    A.takeru.place(...xy(4.6, 2.6), OUEST), A.rino.place(...xy(-4.2, 3.2), EST)
    A.nao.montre(false).tient(CONTRE, { sec: true })
    G.place(...xy(3.3, -2.2), OUEST - 0.5)
    // Two who meet, a little later, on the forecourt.
    let duo = null
    const pres = (x, z, k) => { const f = camps.melee.filter((o) => !o.nom && o.etat !== 'scene' && o.etat !== 'terre' && ![6].includes(o.body)).sort((p, q) => hypot(p.p.x - R.x - x, p.p.z - R.z - z) - hypot(q.p.x - R.x - x, q.p.z - R.z - z))[k]; b.libre(f), (f.etat = 'scene'), (f.rival = null), (f.solide = false); return f }
    plans(t, [
      { de: [-1.45, 0.3, -1.55], vers: [0.35, 0.16, -3], de2: [-1.75, 1.3, -0.95], vers2: [0.1, 1.05, -3.25], fov: 36, s: 7.4, vide: 1.2, dit: [[0.6, 'Tetsuzô', 'J’étais là hier soir. J’ai dormi sur la marche. Je suis premier.'], [4.3, 'kiyose', 'J’ai donné deux jours. Il en reste la moitié d’un.', { mood: 'calme' }]] },
      { de: [-2.7, 1.65, -0.35], vers: [0.35, 1.12, -3], de2: [-2.2, 1.6, -0.75], fov: 38, s: 17.6, vide: 1.5, dit: [
        [0.3, 'Tetsuzô', 'Dix ans que je pose deux bols. En bas, il y a quelqu’un qui sait pour qui est l’autre. C’est à quarante marches.', { mood: 'peine' }], [7.4, 'kiyose', 'Chez moi aussi, c’est à quarante marches.', { mood: 'peine' }],
        [10.4, 'Tetsuzô', 'Alors poussez-vous.'], [12.2, 'kiyose', 'J’ai donné ma parole à quelqu’un qui ne m’a rien demandé. C’est bête. Je reste.', { mood: 'calme' }]] },
      { de: [0, 12.6, -2], vers: [0, 0, 62], de2: [0, 12.1, 8], fov: 58, s: 5.6, net: true, dit: [[0.8, 'kaede', 'Deux cents qui attendent. Deux cents qui n’attendent plus. Et nous quatre.']] },
      { de: [-0.35, 1.5, 2.1], vers: [-0.05, 1.08, -1.8], de2: [-0.2, 1.45, 1.75], fov: 38, s: 10.2, vide: 1.3, quand: [[0, () => {
        A.nao.montre(true)
        A.kaede.montre(true).place(...xy(1.35, -1.05), cap({ x: 1.35, z: -1.05 }, { x: 0, z: -1.75 }))
        H.x = -1.42, H.z = -1.25, H.yaw = cap({ x: -1.42, z: -1.25 }, { x: 0.05, z: -1.7 }), moi.tient(DEBOUT, { sec: true })
        A.nao.regarde({ ...ici(1.35, -1.05), y: 1.55 })
      }], [2.6, () => A.nao.regarde({ ...ici(-1.42, -1.25), y: 1.5 })], [6, () => A.nao.tient(MONTRE, { vite: 9 })]], dit: [
        [0.35, 'nao', 'Cinq.', { mood: 'ruse' }], [1.5, 'kaede', 'Cinq. Pardon.'], [3.3, 'nao', 'Je garde l’escalier.'], [5, 'hero', 'Avec quoi ?'], [6.2, 'nao', 'Ma gourde. Personne n’ose, elle est très laide.', { mood: 'ruse' }]] },
      { de: [0.55, 1.6, 58.5], vers: [0.42, 1.3, 63], de2: [0.45, 1.55, 59.4], fov: 42, s: 17.4, vide: 1.3, quand: [[0, () => {
        duo = [pres(-1.5, 63, 0), pres(-0.2, 64, 1), pres(0.6, 63.4, 2)]
        chez(duo[0], -0.42, 61.75, EST - 0.25), chez(duo[1], -0.2, 64.3, EST), chez(duo[2], 1.05, 64.35, OUEST)
        duo[0].nom = 'Un brique', duo[1].nom = 'Un soldat', duo[2].nom = 'Un autre'
        H.x = 1.3, H.z = 61.65, H.yaw = OUEST + 0.25, moi.tient(DEBOUT, { sec: true })
        // Whoever was between the camera and them moves on.
        for (const f of camps.melee) { const p = local(f.p); if (!duo.includes(f) && f.etat !== 'terre' && Math.abs(p.x - 0.4) < 2.6 && p.z < 67) b.libre(f), (f.rival = null), (f.etat = 'libre'), (f.p.x = R.x + 0.4 + (p.x < 0.4 ? -1 : 1) * (3.4 + 2 * h())), b.pose(f) }
      }], [8.4, () => { b.joue(duo[1], 'libre.salut', { fade: 0.2 }), b.joue(duo[2], 'libre.salut', { fade: 0.2 }) }]], dit: [
        [0.5, 'Un brique', 'Depuis le col, il faut se présenter avant de taper. C’est la tisserande qui a insisté.'], [5, 'hero', 'Et ça aide ?'], [6.3, 'Un brique', 'Pas du tout. On ne peut plus taper personne de connu.'],
        [9.4, 'Un soldat', 'Vous. On s’est vus au col, non ?'], [11.6, 'Un autre', 'Zut. Si.'], [13.1, 'Un soldat', 'Vous ne connaîtriez pas quelqu’un que je ne connais pas ?']] },
      { de: [1.1, 0.95, 70.5], vers: [0, 1.75, 90], de2: [1.1, 1.1, 69.6], fov: 48, s: 5, vide: 1.1, quand: [[0, () => {
        (duo ?? []).forEach((f, i) => { f.nom = '', (f.etat = 'libre'), (f.solide = true), b.libre(f), (f.p.x = R.x + [-6, -7.4, 7][i]), b.pose(f), b.charge(f, f.p.x, f.p.z) })
        H.x = ICI.x, H.z = ICI.z, H.yaw = SUD
        moi.tient(PRET, { sec: true })
        for (const f of camps.melee) { const p = local(f.p); if (Math.abs(p.x) < 5 && p.z > 65 && f.etat !== 'scene') f.p.x = R.x + (p.x < 0 ? -1 : 1) * (5.5 + 3 * h()), b.pose(f) }
        // The end of the line has understood that there is no line any more.
        for (const f of camps.file) {
          const p = local(f.p), x = p.x * 0.5
          if (f.etat === 'garde' && Math.abs(p.x) < 22) b.libre(f), (f.regard = null), (f.but = { ...ici(x + (Math.abs(x - 1.1) < 0.9 ? 1.8 * (x < 1.1 ? -1 : 1) : 0), 64 + 6 * h()), pace: 4.6 + 1.2 * h(), stop: 0.5, arrive: () => (f.but = null) })
        }
      }], [0.5, () => son.cor?.(110, 3, 0.4)]] },
    ], commence)
  }
  function commence() {
    run.enchante = 1
    etape = 'jeu'
    cam = null
    cache()
    const a = -0.4, p = ici(ICI.x + 11 * sin(a), ICI.z + 11 * cos(a)), f = six.tetsuzo
    b.libre(f), (f.p.x = p.x), (f.p.z = p.z), b.pose(f), (f.p.y = f.gy)
    H.x = ICI.x, H.z = ICI.z, H.yaw = SUD
    G.balaie = false
    K.tient(PRET), K.regarde(null)
    A.nao.tient(DEBOUT)
  }

  // The first stroke. The crows, then one single picture of sixteen seconds in which
  // the button still bows: it is the phase that goes on, and not a film.
  function coup() {
    etape = 'film'
    S.fort = 1
    ui.etat.touche = ui.etat.prenom = null
    t.tais()
    plans(t, [{ de: [5, 19, 22.4], vers: [1.7, 22.3, 5], de2: [5.2, 19.3, 23.6], fov: 46, s: 2.2, net: true, sourd: 2.2, quand: [[0.15, () => S.corneilles.part()]] }], () => {
      etape = 'onde'
      depuis = 0
      cam = null
      b.tempo = 0.5
      bande && (bande.visible = false)
      H.x = -1, H.z = 56, H.yaw = cap({ x: -1, z: 56 }, { x: -2.5, z: 56.9 })
      moi.tient(PRET, { sec: true })
      A.nao.montre(true).place(...xy(0.3, -2.4), SUD).tient(DEBOUT, { sec: true })
      for (const a of [...scene]) if (a.f !== six.tokue) b.libre(a.f), scene.splice(scene.indexOf(a), 1)
      // Somebody bows to us, raises his tool, and never knows why it is up there.
      const f = six.tetsuzo, p = ici(-4.1, 58.3)
      b.libre(f), (f.p.x = p.x), (f.p.z = p.z), b.pose(f), (f.p.y = f.gy), (f.yaw = cap({ x: -4.1, z: 58.3 }, H)), (f.but = null)
      X = { f, t: 0 }
      onde = S.loi.sonne({ passe: null })
      foule.actif = false
    }, { noir: 0 })
  }
  let X = null
  function passe(dt) {
    depuis += dt
    const k = depuis, m = lisse((k - 7) / 9)
    if (X) {
      X.t += dt
      const p = local(X.f.p), d = hypot(p.x - H.x, p.z - H.z)
      if (!X.etat && k > 1.6) X.f.but = { ...ici(H.x + ((p.x - H.x) / d) * 1.75, H.z + ((p.z - H.z) / d) * 1.75), pace: 2.6, stop: 0.1 }, (X.f.regard = ici(H.x, H.z)), d < 2 && ((X.etat = 'salue'), (X.f.but = null), b.joue(X.f, 'arme.salut', { fade: 0.1, puis: () => X.f.porte && b.joue(X.f, 'arme.haut', { fade: 0.2, tenir: true }) }))
      if (X.etat !== 'oublie' && !X.f.porte) X.etat = 'oublie', b.libre(X.f), (X.f.regard = null), b.joue(X.f, 'oublie', { fade: 0.9, tenir: true })
    }
    if (k > 1 && b.ardeur) for (const f of b.tous) if (!f.porte && f.etat === 'lutte') f.etat = 'libre'
    if (k > 8.4 && !moments_.nao) moments_.nao = true, A.nao.tient(MAIN_LEVEE, { vite: 7 })
    return oeil([0, mix(1.9, 25, m), mix(61.5, 96, m)], [0, mix(1.5, 0, m), mix(20, 28, m)], mix(40, 56, m))
  }
  const moments_ = {}
  function apres() {
    etape = 'film'
    b.tempo = 1
    b.ardeur = 0
    S.loi.ondes.length = 0
    const hommes = [0, 1, 2, 7], femmes = [3, 4, 5], pris = []
    // The nearest who will do. They have forgotten why they are here: so have we.
    const cherche = (corps, kit) => {
      const l = b.tous.filter((f) => !f.nom && !pris.includes(f) && f.etat !== 'terre' && f.etat !== 'scene' && corps.includes(f.body)).sort((p, q) => hypot(p.p.x - R.x, p.p.z - R.z - 56) - hypot(q.p.x - R.x, q.p.z - R.z - 56)), f = l.find((o) => !kit || (o.kit === kit && o.arme)) ?? l[0]
      return pris.push(f), f
    }
    const gens = [cherche(hommes), cherche(hommes), cherche(femmes), cherche(hommes, 'lance')]
    const mets = (f, x, z, yaw, g = 'regarde') => { const p = ici(x, z); b.libre(f), (f.etat = 'scene'), (f.solide = false), (f.but = f.regard = null), (f.p.x = p.x), (f.p.z = p.z), b.pose(f), (f.p.y = f.gy), (f.yaw = yaw), b.joue(f, g, { fade: 0, tenir: true }) }
    const pot = t.vu ? casserole(mat) : null
    if (pot) S.g.add(pot), pot.position.set(0.7, 0, 57.6), (pot.rotation.z = 0.5), (pot.visible = false)
    const P = [{ x: -0.12, z: 55.75 }, { x: 0.52, z: 56.8 }, { x: 4.3, z: 57.4 }, { x: 5.2, z: 58.5 }]
    plans(t, [
      { de: [-3.2, 1.55, 57.5], vers: [-0.3, 1.3, 55.75], de2: [-2.8, 1.55, 57.25], fov: 40, s: 10.8, vide: 0.9, quand: [
        [0, () => {
          H.x = -1.45, H.z = 55.1, H.yaw = cap({ x: -1.45, z: 55.1 }, { x: 0.4, z: 56.1 })
          moi.tient(DEBOUT, { sec: true })
          mets(gens[0], P[0].x, P[0].z, cap(P[0], P[1]), 'oublie'), mets(gens[1], P[1].x, P[1].z, cap(P[1], P[0]))
          mets(gens[2], P[2].x, P[2].z, cap(P[2], P[3])), mets(gens[3], P[3].x, P[3].z, cap(P[3], P[2]))
          b.depose(gens[3])
          ;['Un soldat', 'Un autre', 'Une femme', 'Un homme'].forEach((n, i) => (gens[i].nom = n))
        }],
        [2.9, () => { pot && (pot.visible = true); son.reponse?.('casserole', 0.3, 5) }], [3.1, () => b.joue(gens[1], 'libre.salut', { fade: 0.2, puis: () => b.joue(gens[1], 'regarde', { tenir: true }) })],
      ], dit: [[4, 'Un soldat', 'Pardon.'], [5.1, 'Un autre', 'De rien.'], [6.6, 'Un soldat', 'On se connaît ?'], [7.9, 'Un autre', 'Je ne crois pas. Et moi, vous me connaissez ?']] },
      { de: [2.5, 1.35, 59.5], vers: [4.72, 1.05, 57.95], de2: [2.75, 1.35, 59.3], fov: 40, s: 5.2, vide: 1, dit: [[0.4, 'Une femme', 'C’est à vous, cette lance ?'], [2, 'Un homme', 'Je ne sais pas. Elle était dans ma main.']] },
      { de: [0.55, 1.4, 0.6], vers: [0, 1.2, -3], fov: 30, s: 5.6, vide: 1.4, dit: [[3.4, 'kaede', 'Un.']], quand: [[0, () => { A.nao.place(...xy(0.05, -2.4), SUD).tient(CONTRE, { sec: true }), A.nao.regarde({ ...ici(0.6, 30), y: 1.5 }) }]] },
    ], () => (etape = 'fini'))
  }

  // ---- The picture, and the feet ----------------------------------------------------------------
  function vue(dt) {
    const prets = scene.filter((a) => a.etat === 'vient' && loin(a) < 9 || a.etat === 'salue'), c = prets.length ? prets.reduce((s, a) => s + (a.f.p.x - R.x - H.x), 0) / prets.length : 0
    const de = [H.x * 0.85 + 1.05 - 0.08 * c, 2.25, H.z - 4.5], vers = [H.x + 0.12 * c + (surprise === 2 && temps < SURPRISE + 9 ? 1.2 : 0), 1.0, H.z + 3.4], q = cam ? 1 - Math.exp(-dt * 3) : 1
    cam ??= { de: [...de], vers: [...vers] }
    for (let i = 0; i < 3; i++) cam.de[i] += (de[i] - cam.de[i]) * q, cam.vers[i] += (vers[i] - cam.vers[i]) * q
    return oeil(cam.de, cam.vers, 52)
  }
  function marche(dt, i) {
    const l = max(1, hypot(i.x, i.y)), v = H.salut || H.bloque > 0 ? 0 : 2.3
    // The camera looks south: to the right of the screen is the west.
    let vx = (-i.x / l) * v, vz = (i.y / l) * v
    if (H.recule && H.recule.t > 0) H.recule.t -= dt, (vx = H.recule.x * 1.9), (vz = H.recule.z * 1.9)
    let x = H.x + vx * dt, z = H.z + vz * dt
    const d = hypot(x - ICI.x, z - ICI.z)
    if (d > PLACE) x = ICI.x + ((x - ICI.x) / d) * PLACE, z = ICI.z + ((z - ICI.z) / d) * PLACE
    H.v = hypot(x - H.x, z - H.z) / max(dt, 1e-3)
    H.x = x, H.z = z
    // We always face whoever is about to say their name.
    const a = H.salut && H.vise ? H.vise : scene.filter((q) => q.etat === 'salue' || q.etat === 'vient' && loin(q) < 7).sort((p, q) => (q.etat === 'salue') - (p.etat === 'salue') || loin(p) - loin(q))[0]
    const vers = a ? cap(H, local(a.f.p)) : H.v > 0.4 && !H.recule?.t ? Math.atan2(-vx, -vz) : H.yaw
    H.yaw += Math.atan2(sin(vers - H.yaw), cos(vers - H.yaw)) * (1 - Math.exp(-dt * 9))
    moi.regarde(a ? { x: a.f.p.x, y: 1.5, z: a.f.p.z } : null)
    if (!moi.joue_) moi.tient(H.v > 0.35 ? LIBRE : PRET, { vite: 12 })
    if (H.salut && (H.salut.t += dt) > 0.62) H.salut = H.vise = null, (H.bloque = max(H.bloque, 0.16))
    H.bloque = max(0, H.bloque - dt)
    if ((H.repos -= dt) < 0) H.vide = 0
  }

  if (film0) deuxJours()
  else commence()
  if (run.assis && bande) bande.visible = true

  return {
    get etat() { return { etape, H, scene, temps, bosses: run.bosses, appris: run.appris, salut: H.salut, ondes: S.loi.ondes, gris: S.loi.gris(), loin, surprise, S } },
    update(dt, time, i) {
      if (etape === 'fini') return { done: true, hold: true, view: oeil([0.7, 1.4, 1], [0, 1.25, -3], 30) }
      if (etape === 'perdu') return { failed: true, hold: true, view: vue(dt) }
      if ((attente -= dt) < 0) attente = 0.2, t.pose(R.x + H.x, R.z + H.z, H.yaw)
      if (t.film) return {}
      if (etape === 'onde') {
        if (i.pressed && !H.salut) H.salut = { t: 0 }, moi.joue([[0, SALUT, 20], [0.55, PRET, 10]], { fin: 0.85 })
        if (H.salut && (H.salut.t += dt) > 0.8) H.salut = null
        const view = passe(dt)
        if (depuis > 16) apres()
        return { hold: true, view }
      }
      if (etape !== 'jeu') return { hold: true, view: vue(dt) }
      temps += dt
      while (rang < SUITE.length && SUITE[rang][0] <= temps) appelle(SUITE[rang++])
      if (i.pressed) presse()
      surprend(dt)
      // Louder and louder: it is this very noise that the bell will put out.
      S.fort = mix(0.5, 1, clamp(temps / 115))
      for (const a of [...scene]) mene(a, dt)
      marche(dt, i)
      // She waits. Nothing is urgent with her; the bell is another matter.
      const k = scene.find((a) => a.tokue)
      if ((k && k.etat === 'juste' && k.t > 5.2) || (temps > FIN && !(k && k.etat === 'juste')) || temps > FIN + 9) coup()
      return { hold: true, view: vue(dt) }
    },
    clear() {
      if (t.b) b.tempo = 1
      ui.etat.prenom = null
    },
  }
})
void OUEST
