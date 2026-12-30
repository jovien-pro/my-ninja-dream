import { clamp, mix } from '../../../geo.js'
import { marmite } from '../armee/cuisine.js'
import { double } from '../double.js'
import { acte } from '../theatre.js'
import { ESSUIE, FOUILLE, GESTES as G, HAUT, OREN, OREN_LEVE, OREN_TAPE, PLANTE, RAME, REPOS, REPOSE, TEND, TOUSSE, bord, bout, dessous, lune, navet, pepin } from './bord.js'
import { enchaine } from './cadres.js'
import { chapeau, tonneau } from './epaves.js'
import { chaussettes } from './fil.js'
import { pose } from './objets.js'
import { flotte } from './onde.js'
import { cap, tour } from './portes.js'
import { LEVEE, PERCHEE } from './poses.js'
import { EST, POIRIER, ROLES, horsTronc, monte } from './lieu.js'
import { NOMMES } from './gens.js'

// 6. « Une porte, trois personnes ». The bottom of the night: a door, a lady who
// rows on one side, a boy with a drum, and the lid of a pot. Let go, the door
// turns to the right; plant the lid, it comes back to the left. In between, people
// who have known each other for an hour say what they have to say. Nobody can
// lose here: at worst one visits.
const { min, max, hypot, sin, cos, exp, abs, PI } = Math
const TAU = 2 * PI
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const doux = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }
const d = (a, b) => hypot(a.x - b.x, a.z - b.z)
const { oren: OR, dame: DA } = ROLES
const DEPART = { x: 74, z: 543.5 }, ARRIVEE = { x: 60.7, z: 514.1 }, PRES = 6.2, FEUILLES = { x: 70.6, z: 510, r: 12.2 }, LUEURS = { x: EST.x, z: EST.z, h: 4.1 }
const VISITES = ['On rentre, ou on visite ?', 'Le couvercle. Dans l’eau. À droite.', 'J’ai compris. On visite.']
// What comes up in front of them, and what a polite boy says to his drum about it.
const EPAVES = [
  { nom: 'chapeau', make: chapeau, r: 0.26, k: 0.3, dy: 0.01, dit: [[OR, 'Pardon. C’était un chapeau. Il n’y avait personne dessous. J’ai regardé.']] },
  { nom: 'marmite', make: marmite, r: 0.34, k: 1, dy: -0.2, dit: [[OR, 'Pardon. C’était une marmite. Elle cherche son couvercle.']] },
  { nom: 'ficelle', make: bout, r: 0.5, k: 0.25, dy: 0.012, dit: [[OR, 'Pardon. C’est écrit « Fragile ».'], [DA, 'Ça ne dit pas qui.']] },
  { nom: 'tonneau', make: tonneau, r: 0.62, k: 1.5, dy: -0.06, dit: [[OR, 'Pardon. C’est quelqu’un de votre famille ?']] },
]
const ARBRE = [[OR, 'Pardon. C’était un arbre. Il dormait.']]
const AIDE = { text: 'Planter le couvercle à droite', garde: true }, MODE = 'Bouton tenu : la porte revient à gauche. Relâché : elle repart à droite.'

export default acte({ sur: 'La vallée · au milieu de l’eau', nom: 'Une porte, trois personnes', heure: 2, gens: NOMMES }, (t, ctx) => {
  const { b, run, son } = t, rnd = t.hasard, vu = t.vu, page = vu && typeof document !== 'undefined'
  const L = monte(t, 'porte'), { foule: F, amis } = L
  for (const q of ['oren', 'dame', 'kaede']) t.props.delete(amis[q]), amis[q].clear()
  for (const f of F.chaine) b.joue(f, 'chaine', { fade: 0, tenir: true }), b.pose(f)
  L.appui = () => true
  const eau = (x, z) => max(L.eau.surface(x, z), t.sol(x, z)), flot = (x, h, z) => [x, eau(x, z) + h - t.sol(x, z), z], N = L.H + 1.2

  // ---- the far end: Kaede in her fork, and the only light there is
  const K = (amis.kaede = double(t, 'kaede', POIRIER.x, POIRIER.z, 0))
  K.vise = { x: 58, z: 530 }
  K.porte = () => { const f = L.arbre.fourche, c = cap(f, K.vise); return { x: f.x, y: f.y, z: f.z, yaw: K.cap_ = (K.cap_ ?? c) + tour(c - (K.cap_ ?? c)) * 0.09, v: 0 } }
  K.tient(PERCHEE, { sec: true })
  // The lake has come up to the lamp: she has hung it one branch higher. The bank
  // saves its oil: from the middle of the water, there is one light, and it is hers.
  L.lampe.force = 1.6
  for (const l of L.lampes) l.feu = l.but = 0.35, (l.force = 0.35)
  b.tous.forEach((f, i) => { if (f.kit === 'lampe' && i % 3) f.eteint = true })
  t.props.add({ update() { L.lampe.y += 0.46 }, clear() {} })

  // ---- the door
  const B = bord(t, L, { ...DEPART, yaw: cap(DEPART, POIRIER) + 0.3 }, { boum, coup: () => B.tape(-0.25, 0.3, 0.35) }), { P, O, W, H } = B
  lune(t)
  // Eyes meet at the height of somebody who kneels, or of somebody who stands.
  const yeux = (D, h) => ({ get x() { return D.x }, get z() { return D.z }, get y() { return D.y + h } })
  const VERS = { dame: yeux(W, 2), oren: yeux(O, 1.45), petit: yeux(O, 0.9), heros: yeux(H.d, 1.55), bas: yeux(H.d, 1), kaede: yeux(K, 1.5) }
  const cuve = { get x() { return B.cuve.x }, get z() { return B.cuve.z }, get y() { return B.cuve.y + 1.1 } }
  O.regarde(VERS.dame), H.d.regarde(null)

  // ---- lights on the slope of the east, who do not like to be looked at
  const lueurs = Array.from({ length: 5 }, (_, i) => { const x = LUEURS.x + 3.4 * (i - 2) * 0.6, z = LUEURS.z + 7.5 * (wave(i * 3) - 0.5) + 3 * (i - 2); return { l: t.lanterne({ sorte: 2, x, z, y: L.H + LUEURS.h + 1 + 0.5 * wave(i), taille: 1.5, feu: 1, force: 0.4 }), t: 0, attend: 0.25 + 0.42 * i } })
  function veille(dt, v) {
    if (!v) return
    const vues = abs(tour(cap(v.from, LUEURS) - cap(v.from, v.to))) < 0.3
    for (const o of lueurs) {
      o.t = vues ? o.t + dt : max(-4, min(o.t, 0) - dt)
      if (o.l.but && o.t > o.attend) o.l.but = 0, son.meche(9)
      else if (!o.l.but && o.t <= -3.5) o.l.but = 1
    }
  }

  // ---- what floats: socks everywhere, and four things one bumps into
  const bas = chaussettes(t, 34)
  for (let i = 0; i < 34; i++) { const k = (i + 0.5) / 34, q = 13 * (wave(i * 1.9) - 0.5); bas.pose(mix(72, 60, k) + q, mix(549, 519, k) + 4 * (wave(i * 4.1) - 0.5), i, 0) }
  const epaves = EPAVES.map((e, i) => ({ ...e, i, g: pose(t, e.make, { x: 0, y: -50, z: 0 }), o: null, sort: 0, libre: 0, bu: false }))
  if (epaves[1].g.couvercle) epaves[1].g.couvercle.visible = false
  function surgit(i, loin = 4.6, cote = 0.2) {
    const e = epaves[i], c = cap(P, L.lampe), s = (i % 2 ? 1 : -1) * cote, x = P.x - sin(c) * loin + cos(c) * s, z = P.z - cos(c) * loin - sin(c) * s
    if (e.o || d(P, POIRIER) < loin + 3.5) return
    e.o = flotte(t, { x, z, yaw: 1 + i * 1.7 }, { poids: 0.4, tour: 0.22, libre: 0.42 }), (e.sort = 0)
    B.cercle(x, z, 1.4), son.ploc(6)
    // Nobody speaks while it comes: it would be a pity to miss the bump.
    souffle = 3.5
  }
  function attire(o, dt) { const x = P.x - o.x, z = P.z - o.z, l = hypot(x, z) || 1; if (l < 7) o.x += (x / l) * 0.16 * dt, (o.z += (z / l) * 0.16 * dt) }
  function derive(dt) {
    for (const e of epaves) {
      const o = e.o
      if (!o) continue
      e.sort = min(1, e.sort + dt / 1.6), (e.libre -= dt)
      o.va(dt)
      // Whatever floats comes to look at what floats.
      if (e.libre < -1 && !e.bu) attire(o, dt)
      // The nearest place of the door, seen from the door.
      const k = cos(P.yaw), s = sin(P.yaw), x = o.x - P.x, z = o.z - P.z, a = k * x - s * z, c = -s * x - k * z, ca = clamp(a, -0.475, 0.475), cc = clamp(c, -1.025, 1.025), l = hypot(a - ca, c - cc)
      if (l < e.r && e.sort > 0.5) {
        const na = l > 0.01 ? (a - ca) / l : 0, nc = l > 0.01 ? (c - cc) / l : 1, w = e.r - l
        o.x += (k * na - s * nc) * w, (o.z += (-s * na - k * nc) * w)
        if (e.libre <= 0 && !t.film) {
          e.libre = 3.2
          o.vx += (k * na - s * nc) * 1.1, (o.vz += (-s * na - k * nc) * 1.1)
          P.v *= 1 - 0.45 * min(1, e.k), (P.w += clamp(ca * nc - cc * na, -1, 1) * -0.3 * e.k)
          choc(ca, cc, e.k, e)
        }
      }
      e.g.position.set(o.x, o.y + e.dy - 0.75 * (1 - doux(0, 1, e.sort)), o.z), e.g.rotation.set(o.tangage * 1.3, o.yaw, o.roulis * 1.3, 'YXZ')
    }
  }
  let excuse = null
  function choc(a, c, k, e) {
    son.bois(1, 0.35 + 0.5 * min(1, k)), t.secoue(0.12 + 0.14 * k)
    B.heurte(a, c, 0.5 + 0.5 * k), B.rond(a * 1.3, c * 1.2, 0.8 + 0.5 * k), B.goutte(a * 1.3, c * 1.2, 4)
    if (e && !e.bu) e.bu = true, (excuse = { dit: e.dit, reste: 6, cle: e.nom })
  }
  // A soft « boum », a long way down. He is sorry, and he says so to the drum.
  function boum() {
    son.tambour(0.32, 3), son.bois(3, 0.3)
    if (t.film || t.choisit || etape !== 'jeu') return
    O.regarde(cuve), O.joue([[0, G.PENCHE, 13], [1.9, OREN, 7]], { fin: 2.3 }), t.apres(2.6, () => O.regarde(VERS.dame))
  }

  // ---- the turnip
  const entier = pose(t, navet, { x: 0, y: -50, z: 0 }), moities = [0, 1].map(() => pose(t, navet, { x: 0, y: -50, z: 0 }, { moitie: true })), grain = pose(t, pepin, { x: 0, y: -50, z: 0 }), mains = []
  const tient = (g, D, cote, { tx = 0, ty = 0, tz = 0, h = 0.03 } = {}) => { let m = mains.find((q) => q.g === g); if (!m) mains.push((m = { g, p: g.position.clone(), q: g.position.clone(), vol: 0, s: 0 })); m.p.copy(g.position), Object.assign(m, { D, cote, tx, ty, tz, h, vol: 0, s: 0 }); return m }
  const PAUME = [0, -0.105, -0.015]
  t.props.add({ update(dt) {
    for (const m of mains) {
      if (!m.D) { m.g.position.y = -50; continue }
      m.D.os(m.cote, m.q, PAUME), (m.q.y += m.h)
      if (m.s && (m.vol += dt) < m.s) { const k = m.vol / m.s; m.g.position.lerpVectors(m.p, m.q, k), (m.g.position.y += 4 * k * (1 - k) * 0.42), m.g.rotation.set(m.tx + 9 * k, m.D.yaw + m.ty, m.tz + 4 * k, 'YXZ'); continue }
      m.g.position.copy(m.q), m.g.rotation.set(m.tx, m.D.yaw + m.ty, m.tz, 'YXZ')
    }
  }, clear() {} })
  const lance = (g, D, cote, s, o) => { const m = tient(g, D, cote, o); m.s = s }
  const cache = (g) => { const m = mains.find((q) => q.g === g); if (m) m.D = null }

  // ================================================================ the state
  let etape = 'film', age = 0, sortie = {}, garde = null, fini = false, cours = 0, gratte = -1, plante = false, tenu = 0, appris = false, mange = false, aide = 0
  let pas = 0, souffle = 1.2, occupe = false, regard = 0, regardeEst = false, cumul = 0, droit = 0, visites = 0, record = 99, stagne = 0, gele = 0, axe = 0, froisse = 0, orage = 0
  const D0 = d(DEPART, POIRIER), vue = { from: { x: 0, y: 0, z: 0 }, to: { x: 0, y: 0, z: 0 }, fov: 48 }, oeil = { from: { x: 0, y: 0, z: 0 }, to: { x: 0, y: 0, z: 0 } }

  // ---- films on a door that moves: points of a shot are nailed to the wood
  const clous = [], coin = { x: 0, y: 0, z: 0 }
  const la = (a, c, h = 0) => { const p = [0, 0, 0]; clous.push({ p, a, c, h }); return p }
  const cloue = () => { for (const q of clous) { B.local(coin, q.a, q.c); q.p[0] = coin.x, (q.p[2] = coin.z), (q.p[1] = P.y + HAUT + q.h - t.sol(coin.x, coin.z)) } }
  function film(faire, puis) {
    clous.length = 0
    // What was floating against the door is a little further after the cut.
    for (const { o } of epaves) if (o) { const l = d(o, P) || 1; if (l < 5) o.x = P.x + ((o.x - P.x) / l) * 5, (o.z = P.z + ((o.z - P.z) / l) * 5) }
    const s = faire()
    // What moves at a cut moves with the door under it, in the very first picture.
    for (const { quand } of s) if (quand?.[0]?.[0] === 0) { const fn = quand[0][1]; quand[0] = [0, () => { fn(), B.update(1e-4), cloue() }] }
    cloue()
    t.ui.etat.touche = null
    lacheTout()
    t.plan(s, puis)
    return enchaine()
  }
  // Whatever the thumb was doing, the film has the lid out of the water.
  function lacheTout() { plante = false, (P.k = 0), (P.nage = false) }
  function glisse(dt) {
    P.v += (cours - P.v) * (1 - exp(-dt * 1.4)), (P.w *= exp(-dt * 2.4)), (P.yaw = tour(P.yaw + P.w * dt))
    P.x -= sin(P.yaw) * P.v * dt, (P.z -= cos(P.yaw) * P.v * dt)
    P.k *= exp(-dt * 8)
  }
  const reprend = () => { O.siege.va(0, 0.8, PI, true), W.siege.va(0.03, -0.76, 0, true), H.d.siege.va(0, 0, 0, true); for (const [D, p] of [[O, OREN], [W, RAME], [H.d, mange ? G.CROQUE : REPOS]]) D.tient(p, { sec: true }).joue([[0, p, 11]], { fin: 0.02 }); O.regarde(VERS.dame), W.regarde(null), H.d.regarde(null), (O.humeur = 'calme'), (W.humeur = 'calme'), (H.d.humeur = 'calme') }
  const versJeu = () => { reprend(), B.mode('gauche'), (P.rame = 0.5), (etape = 'jeu'), (age = 0), (stagne = 0), (P.fige = false); if (garde) copie(vue, garde) }
  const copie = (v, g) => { for (const q of ['from', 'to']) v[q].x = g[q].x, (v[q].y = g[q].y), (v[q].z = g[q].z); v.fov = g.fov ?? 46 }

  // ---- film E, « Repêché »
  function repeche() {
    let fond = null
    // The moon has to stand between two crowns, over her raised arm: that is further out.
    const route = cap(DEPART, POIRIER) + 0.3
    P.x = 74, (P.z = 560), (P.yaw = -2.446), (P.fige = true), (cours = 0)
    B.mode('haute'), W.tient(LEVEE, { sec: true }), W.regarde(null), (W.humeur = 'colère'), O.siege.va(-0.34, 0.66, PI - 0.3, true)
    H.prend(TOUSSE, true), H.d.montre(false), H.d.siege.va(0.02, -0.08, 0, true)
    O.tient(G.RENTRE, { sec: true }), O.regarde(VERS.heros), (O.humeur = 'peur')
    B.update(0.001)
    film(() => [
      { de: la(2.2, 1.7, -2.7), vers: la(0.3, 0.5, 0.1), de2: la(0.86, 0.72, -0.86), fov: 52, fov2: 58, s: 3, dur: true, net: true, quand: [
        [0, () => { fond = dessous(t, P, B.lampe) }], [0.5, () => son.haleine(0.5)], [1.4, () => son.haleine(0.35)],
        [2.5, () => { son.bois(0, 1.5), son.tambour(0.4, 3), t.secoue(0.9), B.tape(0.45, 0.4, 1.4) }],
      ] },
      { de: la(1.5, 2.3, 0.18), vers: la(0.1, -0.76, 1.1), de2: la(1.38, 2.12, 0.2), fov: 40, fov2: 38, s: 7, quand: [
        [0, () => { fond?.retire(), H.d.montre(true), son.plouf(0, 0.8), W.regarde(VERS.bas) }], [0.35, () => H.d.joue([[0, TOUSSE, 18], [0.3, G.CROQUE, 22], [0.5, TOUSSE, 22]], { fin: 1 })],
        [1.5, () => { W.tient(REPOSE, { vite: 5.5, mou: 0.95 }), (W.humeur = 'calme'), (O.humeur = 'doute') }], [2.35, () => son.bois(1, 0.45)], [2.4, () => B.tape(0.3, -0.5, 0.5)],
        [5.2, () => O.regarde(VERS.dame)],
      ], dit: [[2.5, DA, 'Ne me remercie pas. J’ai cru que c’était un sac.']] },
      { de: flot(90, 1.25, 546.6), vers: flot(72.6, 1.15, 542.4), de2: flot(88.9, 1.3, 546.2), fov: 31, s: 5, dur: true, quand: [
        [0, () => { P.x = DEPART.x, (P.z = DEPART.z), (P.yaw = route), O.siege.va(0, 0.8, PI, true), B.mode('gauche'), (P.nage = false), W.tient(RAME, { sec: true }), H.prend(REPOS, true), O.tient(OREN, { sec: true }), (P.fige = false), (cours = 0.12) }],
        [1.1, () => O.joue([[0, G.SALUT, 7], [1.3, OREN, 6]], { fin: 2.2 })], [2, () => son.ploc(8)], [3.6, () => son.rame(8)],
      ] },
    ], versJeu)
  }

  // ---- what is said on the way. Each of them ends by itself, and then: silence.
  const parle = (suite, puis) => { occupe = true; for (const [who, texte, geste, extra] of suite) { if (geste) t.dis([], geste); if (texte) t.dis([[who, texte, extra]]) } t.dis([], () => { occupe = false, (souffle = 1 + 0.6 * rnd()), pas++, puis?.() }) }
  const doigts = () => O.joue([[0, OREN_LEVE, 14], [0.22, OREN_TAPE, 20], [0.5, OREN_LEVE, 14], [0.72, OREN_TAPE, 20], [1.1, OREN, 9]], { fin: 1.4 })
  const une = () => { P.mode = 'libre', (P.nage = false), W.tient(G.UNE, { vite: 8 }) }
  const deux = () => { W.regarde(null), W.tient(RAME, { vite: 8 }), t.apres(0.5, () => { if (etape === 'jeu') B.mode('gauche'), (P.rame = 0.3) }) }
  const ECHANGES = [
    () => parle([[DA, 'Je ne rame que de ce côté. L’autre bras n’est pas d’accord. Le couvercle, c’est pour toi.', () => W.regarde(VERS.bas)], [null, null, () => W.regarde(null)]], () => (souffle = 3.2)),
    () => parle([
      [OR, 'Moi, elle m’a repêché par la poche. Elle n’avait jamais vu une poche aussi bien placée.', () => { O.regarde(VERS.heros), H.d.regarde(VERS.oren), (O.humeur = 'joie'), O.joue([[0, G.POCHE, 8]], { fin: 6.4 }) }],
      [DA, 'Dehors. C’est pratique.', () => { W.regarde(VERS.petit), O.regarde(VERS.dame) }],
      [OR, 'Vous trouvez ? Merci.', () => { O.joue([[0, G.SALUT, 8]], { fin: 1.2 }), W.regarde(null), H.d.regarde(null) }],
    ], () => surgit(0)),
    () => parle([
      [DA, 'Je n’ai pas fini de t’assommer. Je remets ça à demain.', () => { W.regarde(VERS.petit), (O.humeur = 'doute') }],
      [OR, 'D’accord. Le matin, ou plutôt l’après-midi ?', () => { O.regarde(VERS.dame), doigts() }],
      [null, null, () => W.regarde(null)],
    ], () => surgit(1)),
    () => parle([
      ['hero', 'Oren, ton manteau…', () => { H.d.regarde(VERS.oren), O.regarde(VERS.heros) }],
      [OR, 'Vous avez froid ? Tenez.', () => { (O.humeur = 'peine'), O.joue([[0, G.OTE, 8]], { fin: 4.2 }) }],
      ['hero', 'Non. Garde-le. Garde-le comme ça.', () => { if (!plante) H.d.joue([[0, G.GARDE_LE, 15]], { fin: 2.6 }) }],
      [null, null, () => { (O.humeur = 'joie'), O.joue([[0, G.RENTRE, 9]], { fin: 1.6 }), H.d.regarde(null) }],
    ]),
    essuie,
    () => parle([
      [OR, 'Il y a des lumières, là-haut.', () => { regardeEst = true, (O.humeur = 'doute'), O.siege.va(0, 0.8, PI * 0.62), O.regarde(LUEURS_), H.d.regarde(LUEURS_), W.regarde(LUEURS_) }],
      [DA, 'C’est vide, là-haut. C’est écrit sur toutes les cartes.', () => {}],
      [OR, 'Alors pardon, mais c’est du vide qui souffle ses lampes.', () => { regardeEst = false, H.d.regarde(null), W.regarde(null) }],
      [null, null, () => { O.siege.va(0, 0.8, PI), O.regarde(VERS.dame) }],
    ], () => surgit(2)),
    () => parle([
      [DA, 'Tu as mangé, petit ?', () => { W.regarde(VERS.petit), O.regarde(VERS.dame) }],
      [OR, 'Pardon ?'],
      [DA, 'Avant de taper sur ton machin. Tu as mangé ?'],
      [OR, 'Non, madame.', () => { (O.humeur = 'peine'), O.joue([[0, G.HONTE, 8]], { fin: 2.6 }) }],
      [null, null, () => W.regarde(null)],
    ], () => surgit(3)),
    () => parle([
      [null, null, () => { une(), W.tient(FOUILLE, { vite: 8 }), t.apres(1.1, () => { tient(entier, W, 'd', { tx: 0.5 }), W.tient(G.TIENT_NAVET, { vite: 9 }) }), W.regarde(VERS.petit), O.regarde(VERS.dame) }],
      [DA, 'C’est un navet. Ne fais pas cette tête.', () => (O.humeur = 'doute')],
    ], partage),
  ]
  const LUEURS_ = { x: LUEURS.x, z: LUEURS.z, y: L.H + 6 }

  // ---- « Essuie tes pieds »
  function essuie() {
    pas++, (cours = 0.22), (etape = 'pieds')
    const E = [[O, ESSUIE.oren], [H.d, ESSUIE.heros], [W, ESSUIE.dame]]
    // One after the other, one foot, then the other one. They are well brought up.
    const frotte = (D, e, k) => D.joue([[0, e[0], 12], [0.3 + k, e[1], 13], [0.68 + k, e[0], 13], [1.06 + k, e[1], 13], [1.5 + k, e[2], 11], [1.95 + k, e[3], 13], [2.33 + k, e[2], 13], [2.7 + k, e[3], 13]], { fin: 9 })
    film(() => [
      { de: la(0.3, 1.16, 0.86), vers: la(0, 0.4, 0.02), de2: la(0.2, 1.02, 0.8), vers2: la(0, 0.365, 0), fov: 46, fov2: 40, s: 3.3, dur: true, net: true, quand: [
        [0, () => { B.mode('libre'), W.tient(G.UNE, { sec: true }), O.tient(G.GRATTE, { sec: true }), O.regarde(null), O.siege.va(-0.44, 0.78, -2.2, true), H.prend(REPOS, true), H.d.siege.va(0, -0.3, 0, true), H.d.regarde({ x: P.x, z: P.z, y: P.y }), (gratte = 0) }],
        ...[0.2, 0.75, 1.3, 1.85, 2.4].map((s) => [s, () => { son.toc(4), O.joue([[0, G.LIT, 16], [0.16, G.GRATTE, 20]], { fin: 0.5 }) }]),
        [2.5, () => { t.ui.etat.prenom = { text: 'Essuie tes pieds', note: 'Gravé dans le bois', reste: 4.6 } }],
      ] },
      { de: la(2.7, 0.1, 0.86), vers: la(0, 0.13, 0.92), de2: la(2.5, 0.06, 0.88), fov: 47, s: 6.6, quand: [
        [0, () => { gratte = 1, O.tient(G.LIT, { sec: true }), O.siege.va(0, 0.8, -PI * 0.8, true), W.regarde(VERS.petit), (O.humeur = 'doute') }], [0.7, () => O.tient(OREN, { vite: 7 })], [3.1, () => O.regarde(VERS.dame)], [5.4, () => O.regarde({ x: P.x, z: P.z, y: P.y })],
      ], dit: [[0.3, OR, 'Il y a quelque chose d’écrit. « Essuie tes pieds. »'], [4.5, DA, 'Alors essuie.']] },
      { de: la(2.9, 0.7, 0.16), vers: la(0, 0.02, 0.36), de2: la(3.5, 0.8, 0.42), vers2: la(0, 0, 0.92), fov: 40, fov2: 44, s: 4.8, dur: true, quand: [
        [0, () => { O.siege.va(0, 0.7, PI, true), H.d.siege.va(0, -0.02, 0, true), (O.humeur = 'calme'), O.regarde(null), H.d.regarde(null), W.regarde(null); E.forEach(([D, e], i) => { D === H.d ? H.prend(e[0], true) : D.tient(e[0], { sec: true }), frotte(D, e, 0.16 * i) }) }],
        ...[0.45, 0.8, 1.2, 2.05, 2.45, 2.8].map((s) => [s, () => { son.bois(5, 0.22), B.tape(0.1 * sin(s * 9), 0, 0.5) }]), [3.9, () => { O.regarde(VERS.dame), W.regarde(VERS.petit) }],
      ] },
    ], versJeu)
  }

  // ---- a turnip in two, and a question for the third one
  const AVEC_PEPIN = ctx.save?.flags?.['vallee.veille'] === 'poire'
  const DE_DAME = [1.62, 0.84, 1.16], A_DAME = [-0.02, -0.5, 1.06]
  function partage() {
    etape = 'navet', (cours = 0)
    film(() => [
      { de: la(1.6, 1.02, 1.12), vers: la(-0.02, -0.4, 0.98), de2: la(1.46, 0.94, 1.08), fov: 46, s: 2.9, dur: true, net: true, quand: [
        [0, () => { B.mode('libre'), W.tient(G.TIENT_NAVET, { sec: true }), tient(entier, W, 'd', { tx: 0.5 }), W.regarde(null), O.tient(OREN, { sec: true }), H.prend(REPOS, true), H.d.siege.va(0, 0, -1.25, true), H.d.regarde(yeux(W, 1.2)) }],
        [0.25, () => W.joue([[0, G.VISE, 13], [0.5, G.COUPE, 30, 0.75], [1.15, G.TIENT_NAVET, 9]], { fin: 1.3 })],
        [0.92, () => { son.bois(0, 0.8), son.craque(0.25, 2), t.secoue(0.16), cache(entier), tient(moities[0], W, 'd', { ty: PI, h: 0.05 }), tient(moities[1], W, 'd', { ty: 0, h: 0.05 }), B.tape(-0.2, -0.5, 0.6) }],
        [1.45, () => { O.tient(G.RECOIT, { vite: 15 }), lance(moities[1], O, 'd', 0.62, { ty: 0.4, tx: -0.5 }), W.joue([[0, TEND, 17], [0.35, G.TIENT_NAVET, 8]], { fin: 0.6 }) }], [2.1, () => { son.toc(4), (O.humeur = 'joie') }],
      ] },
      { de: la(...DE_DAME), vers: la(...A_DAME), fov: 45, fov2: 42, s: 2, quand: [[0, () => { W.regarde(VERS.bas), O.tient(G.MANGE, { vite: 8 }), H.d.regarde(VERS.dame), H.d.tient(G.VERS_ELLE) }]], dit: [[0.4, DA, 'Et toi ?']] },
    ], () => {
      etape = 'choix'
      const bas_ = AVEC_PEPIN ? { nom: '[Montrer le pépin]' } : { nom: '[Montrer ses mains vides]' }
      t.choix([{ nom: '« Donnez-lui ma part. »' }, { nom: '« J’aime bien le navet. »' }, bas_, { nom: '« Vous nous tapez dessus, et vous nous nourrissez. »' }], (i) => repond(['part', 'navet', AVEC_PEPIN ? 'pepin' : 'vide', 'ventre'][i]), { tait: [2, 12] })
    })
  }
  const MOTS = {
    part: 'Tu crois que je t’en donnais une ?', navet: 'Personne n’aime le navet. Quelqu’un t’a appris la politesse, toi. Pousse, avec ton couvercle.',
    ventre: 'Je ne tape pas sur un ventre vide. Ça sonne creux.', vide: 'Moi non plus. C’était pour demain.', pepin: 'Garde ça au sec.',
  }
  function repond(id) {
    run.porte = id, ((run.faits ??= {})['crue.porte'] = id)
    etape = 'reponse'
    const lit = 1.15 + MOTS[id].length / 16, main = id === 'vide' || id === 'pepin'
    // She gives it anyway. It was in her other hand all the time.
    const donne = [0.35, () => { H.d.tient(G.PREND, { vite: 9 }), W.tient(TEND, { vite: 9 }) }], recu = [1.05, () => { lance(moities[0], H.d, 'g', 0.18, { ty: PI, h: 0.03 }), cache(grain) }], croque = [1.75, () => { mange = true, W.tient(G.UNE, { vite: 7 }), H.d.regarde(null), H.d.tient(G.CROQUE, { vite: 8 }) }], croc = [2.6, () => son.toc(3)]
    const face = (s, dit, quand = []) => ({ de: la(...DE_DAME), vers: la(...A_DAME), fov: 42, s, dit, quand })
    const cote = (s, quand, dit) => ({ de: la(2.3, 0.62, 0.92), vers: la(0, -0.08, 0.86), de2: la(2.5, 0.58, 0.88), fov: 46, s, dit, quand })
    film(() => id === 'pepin' ? [
      { de: la(0.66, 0.27, 1.1), vers: la(0.43, -0.01, 0.685), fov: 27, fov2: 25, s: 1.7, net: true, quand: [[0, () => { H.d.tient(G.PAUME, { sec: true }), tient(grain, H.d, 'g', { h: 0.044, ty: 0.7 }) }]] },
      face(lit + 0.7, [[0.2, DA, MOTS.pepin]]),
      { de: la(1.55, -0.16, 1.08), vers: la(0, 0.74, 0.8), fov: 43, s: 2.4, dit: [[0.3, OR, 'Où ça, madame ?']], quand: [[0, () => { O.regarde(VERS.dame), O.tient(OREN, { sec: true }) }]] },
      { de: la(-2.1, 0.55, 1.15), vers: la(0, -0.66, 1.26), de2: la(-1.85, 0.4, 1.2), fov: 40, s: 4.6, dur: true, quand: [[0, () => { W.regarde(null), W.tient(G.AU_LOIN, { vite: 4 }) }], [2.2, () => son.ploc(6)], [3.9, () => (W.humeur = 'peine')]] },
      cote(3.4, [donne, recu, croque, croc]),
    ] : [
      ...(main ? [{ de: la(0.66, 0.27, 1.1), vers: la(0.43, -0.01, 0.685), fov: 27, fov2: 25, s: 1.4, net: true, quand: [[0, () => H.d.tient(G.PAUME, { sec: true })]] }] : []),
      face(lit + 0.5, [[0.15, DA, MOTS[id]]], [[0, () => W.regarde(VERS.bas)]]),
      cote(3.4, [donne, recu, croque, croc]),
    ], versJeu)
  }

  // ---- three full turns: she has seen this lake
  function visite() {
    const l = L.lampe, r = d(P, l), but = clamp(min(r - 6, mix(D0, PRES, avance()) + 1), PRES - 1, 40), c = cap(l, P), q = pas >= ECHANGES.length && r < 22 ? ARRIVEE : { x: l.x - sin(c) * but, z: l.z - cos(c) * but }
    const texte = t.pioche('porte.visite', VISITES)
    visites++, (cumul = 0), (stagne = 0), (record = r)
    if (texte) t.dis([[DA, texte]])
    B.redresse(cap(q, l) + 0.12, q, 1.4 + 0.13 * d(P, q)), son.haleine(0.4)
  }
  // How far the talk has gone, and so how far the door should be.
  const avance = () => clamp((pas - 1) / (ECHANGES.length - 1))

  // ---- the eye: behind them, to the right, on the line of the lamp; nearer to it
  // where a crown hangs down on that side
  function regarde(dt, time) {
    const l = L.lampe, r = d(P, l), etroit = page && (ctx.game?.camera?.aspect ?? 1.7) < 1
    axe = tour(axe + tour(cap(P, l) - axe) * (r > 4 ? 1 - exp(-dt * 2.5) : 0))
    regard += clamp((regardeEst ? 1 : 0) - regard, -dt * 0.55, dt * 0.62)
    const k = doux(0, 1, regard), a = axe + k * tour(cap(P, LUEURS) - axe) * 0.86 + 0.035 * sin(time * 0.21), ux = -sin(a), uz = -cos(a), rx = cos(a), rz = -sin(a)
    const serre = doux(17, 12, d(P, FEUILLES)), recul = mix(3.75, 4.9, k), c = (etroit ? 0.6 : mix(mix(2.85, 2.2, serre), 1.3, k)) + 0.18 * sin(time * 0.17), h = 2.2 + 0.12 * sin(time * 0.27)
    const o = horsTronc(P.x - ux * recul + rx * c, P.z - uz * recul + rz * c, 1.1)
    oeil.from.x = o.x, (oeil.from.z = o.z), (oeil.from.y = max(N, eau(oeil.from.x, oeil.from.z)) + h)
    oeil.to.x = P.x + ux * 2.9 + rx * 0.35, (oeil.to.z = P.z + uz * 2.9 + rz * 0.35), (oeil.to.y = N + mix(0.92, 1.25, k))
    const q = 1 - exp(-dt * mix(0.8, 4.2, doux(0, 3, age)))
    for (const p of ['from', 'to']) for (const u of ['x', 'y', 'z']) vue[p][u] += (oeil[p][u] - vue[p][u]) * q
    vue.fov += (49 - vue.fov) * q
    return vue
  }

  // ================================================================ the way home
  function jeu(dt, time, input) {
    age += dt
    const l = L.lampe, r = d(P, l), vers = tour(cap(P, l) - P.yaw), on = !!input.held && !P.glisse && age > 0.35
    if (on !== plante) {
      plante = on
      if (on) H.d.joue([[0, PLANTE, 13]], { fin: 0.12 }), H.d.tient(PLANTE, { vite: 13 }), son.ploc(0), B.tape(0.46, 0.12, 0.9), B.rond(0.68, 0.1, 0.9), B.goutte(0.68, 0.1, 5)
      else H.d.tient(mange ? G.CROQUE : REPOS, { vite: 9 }), son.ploc(1, 0.6), B.goutte(0.6, 0.2, 3, 0.7)
    }
    if (on && (orage -= dt) < 0) orage = 0.42, B.rond(0.72, -0.15, 0.55), son.ploc(4)
    // The talk and the road arrive together: whoever is early rows more softly.
    const ecart = avance() - clamp((D0 - r) / (D0 - PRES)), tout = pas >= ECHANGES.length, allure = tout ? 1.6 : clamp(1.05 + 3.2 * ecart, 0.3, 1.75) * (r < 10 ? 0.55 : 1) * (regard > 0.3 ? 0.6 : 1)
    if (!P.glisse) {
      const bois = B.vogue(dt, on, { allure, eau: 0.32 }), f = d(P, FEUILLES)
      P.x = clamp(P.x, 47, 87), (P.z = clamp(P.z, 511.5, 571))
      // Boughs hang down to the water there: they push a door away, gently.
      if (f < FEUILLES.r) { const k = (min(1.5, FEUILLES.r - f) * dt * 0.75 * clamp((r - PRES) / 3)) / (f || 1); P.x += (P.x - FEUILLES.x) * k, (P.z += (P.z - FEUILLES.z) * k), (froisse -= dt) < 0 && ((froisse = 2.6), son.bois(6, 0.12), t.dust.copeaux?.(P.x, P.y + 1.9, P.z, { n: 5, force: 0.5, colour: 0x6f7a34, size: 0.12, life: 2.2 })) }
      if (bois && (gele -= dt) < 0) {
        gele = 3.5
        const k = cos(P.yaw), s = sin(P.yaw)
        choc(-(k * bois.x - s * bois.z) * 0.47, (s * bois.x + k * bois.z) * 0.9, 1.2, null), (P.v *= -0.3), son.craque(0.2, 3), (excuse = { dit: ARBRE, reste: 6, cle: 'arbre' })
      } else if (gele > 0) gele -= dt
      cumul += P.w * dt
    }
    // On the way again: what was turned before does not count any more.
    droit = abs(vers) < 0.35 ? droit + dt : 0
    if (droit > 3) cumul = 0
    if (r < record - 0.8) record = r, (stagne = 0)
    else stagne += dt
    const seuil = TAU * (tout ? 1 : visites ? 1.7 : 3)
    if (!P.glisse && !t.parle && !occupe && (abs(cumul) > seuil || (stagne > (tout ? 12 : 26) && r > 9))) visite()

    // The lesson, for as long as it takes, and never longer.
    if (on) tenu += dt
    if (!appris && tenu > 1.3 && !on) appris = true
    if (appris && !on && abs(cumul) > TAU * 1.2) aide = 5
    aide -= dt
    t.ui.etat.touche = !P.glisse && !on && (!appris || aide > 0) && (pas > 0 || age > 3) ? AIDE : null

    // A quiet moment: somebody says something.
    if (excuse && (excuse.reste -= dt) < 0) excuse = null
    if (!t.parle && !occupe && !P.glisse) {
      if (excuse && excuse.reste < 5.6) { const e = excuse; excuse = null; if (t.pioche('porte.' + e.cle, [true])) t.dis(e.dit), (souffle = max(souffle, 1.6)) }
      else if (!excuse && (souffle -= dt) < 0 && pas < ECHANGES.length) ECHANGES[pas]()
    }
    if (t.film) return enchaine()
    if (tout && r < PRES && !t.parle && !P.glisse) return arrive()
    return { hold: true, view: (garde = regarde(dt, time)), text: appris ? '' : MODE }
  }

  // ---- under the lamp
  function arrive() {
    etape = 'fin', (cours = 0)
    P.glisse = { t: 0.5, s: 4.4, x: P.x, z: P.z, yaw: P.yaw, tourne: tour(cap(ARRIVEE, POIRIER) - P.yaw), but: ARRIVEE }
    K.vise = ARRIVEE, K.regarde(VERS.petit), (K.humeur = 'doute')
    O.regarde(VERS.kaede), W.regarde(VERS.kaede), H.d.regarde(VERS.kaede), O.siege.va(0.06, 0.72, 0.25)
    const l = L.lampe
    return film(() => [
      { de: flot(60.35, 1.42, 506.75), vers: flot(60.95, 0.88, 514), de2: flot(60.55, 1.36, 507.05), fov: 48, fov2: 45, s: 2.6, dur: true, quand: [[0.2, () => son.rame(4)], [1.5, () => son.ploc(3)]] },
      { de: flot(62.75, 0.62, 513.1), vers: flot(62, 0.94, 510), de2: flot(62.6, 0.64, 512.85), fov: 42, fov2: 39, s: 3.6, dur: true, quand: [
        [0.5, () => K.regarde(VERS.dame)], [1.15, () => K.regarde(VERS.heros)], [1.8, () => { (K.humeur = 'peine'), K.regarde({ x: 58, z: 524, y: L.H }) }],
        [2.35, () => { L.arbre.fremit(0.8), son.craque(0.45, 1), t.secoue(0.2), (K.humeur = 'peur'), K.regarde({ x: l.x, z: l.z, y: L.H + 0.4 }) }],
      ] },
    ], () => (fini = true))
  }

  repeche()
  function etape_(dt, time, input) {
    garde = sortie.view ?? garde
    if (fini) return { done: true, hold: true, view: garde }
    let o
    if (t.film || t.choisit) {
      if (!P.glisse) glisse(dt)
      if (gratte >= 0 && gratte < 1) gratte = min(1, gratte + dt / 2.6), B.bois.gratte(gratte)
      else if (gratte === 1) gratte = 2, B.bois.gratte(1)
      o = t.choisit ? { hold: true, view: garde } : enchaine()
    } else o = etape === 'jeu' ? jeu(dt, time, input) : enchaine()
    B.update(dt), derive(dt), cloue(), veille(dt, garde), B.reflets(dt, garde?.from)
    son.nappe(0.16, 0.22 + 0.25 * P.k)
    return o
  }
  return {
    get etat() { return { jeu: 'porte', etape, vers: tour(cap(P, L.lampe) - P.yaw), loin: d(P, L.lampe), x: P.x, z: P.z, yaw: P.yaw, pas, visites, tours: cumul / TAU, plante, chocs: epaves.filter((e) => e.bu).length } },
    update: (dt, time, input) => (sortie = etape_(dt, time, input)),
    watch() {},
    clear() { H.lache() },
  }
})
