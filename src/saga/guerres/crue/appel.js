import { Vector3 } from 'three'
import { clamp } from '../../../geo.js'
import { porte as vantail } from '../armee/flotte.js'
import { acte } from '../theatre.js'
import { DEBOUT, double, pose as pose_ } from '../double.js'
import { enchaine } from './cadres.js'
import { chapeau } from './epaves.js'
import { faisceau } from './faisceau.js'
import { heros } from './heros.js'
import { lampe, paquetJihei, pose, sachet } from './objets.js'
import { cap, tour } from './portes.js'
import { LAMPE, LAMPE_ATTENDS } from './poses.js'
import { BRAS_PLEINS, CHAUSSETTES, DONNE, LEVE_LA_MAIN, MONTRE, PAIRES, PAUME, POITRINE, SOUFFLE_K, TEND_LAMPE, TIENT_LAMPE, aube, pendu, tambour, teinte, vrai } from './aube.js'
import { NOMMES, TAKERU } from './gens.js'
import { ROLES, decolore, flotte, monte, placesTalus, signes, soldat, tenu } from './lieu.js'

// 8. « Un temps entre chaque nom ». Nobody has a voice any more. Kaede breathes a
// name, Oren beats it, one stroke for each piece, and then he stops. The light
// looks for whoever answers. The button is a hand that says: wait. Two of the
// names never answer, and it is always the player who lets go. Then the morning.
const { min, max, hypot, sin, cos, exp, atan2, floor, PI } = Math
const d = (a, b) => hypot(a.x - b.x, a.z - b.z)
const doux = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt))
const SILENCE = 5, SEPT = 7, LAME = 40, LONG = 20, DEPART = 203, TOUR = 0.42
const PRES = 6, LOIN = 34, GAUCHE = -1.12, DROITE = 0.95, SEUL = 9
const ROC = { x: 28.6, z: 507.3 } // the only stone of the bank that is close to them
const NAGE = pose_(DEBOUT, { hanches: [0, 0.02, 0.05, -0.2, 0, 0], torse: [-0.1, 0, 0], tete: [0.2, 0, 0], g: [-0.46, 0.4, -0.3, -0.8, 0.2, 0.3, 0, 0.1, 0], d: [0.46, 0.4, -0.3, 0.8, 0.2, 0.3, 0, 0.1, 0], pg: [-0.13, 0.12, 0.16, 0.1, -0.5], pd: [0.13, 0.05, -0.1, -0.1, -0.2] })
const GARDE = { text: 'Garder la main levée', garde: true }, DOIGT = { text: 'Montrer du doigt', garde: true }
const TREMPE = pose_(DEBOUT, { hanches: [0, 0.1, 0.02, -0.04, 0, 0], torse: [-0.16, 0, 0], tete: [0.05, 0, 0], g: [-0.2, 0.16, -0.24, -0.9, -0.4, 0.3, 0.4, 0.4, 0.6], d: [0.2, 0.16, -0.24, 0.9, -0.4, 0.3, -0.4, 0.4, 0.6] })
const RACONTE = pose_(TREMPE, { torse: [-0.06, 0.1, 0], d: [0.34, 0.4, -0.3, 0.8, -0.7, 0.2, 1.2, 0, 0] })

export default acte({ sur: 'Le bord du talus · quatre heures du matin', nom: 'Un temps entre chaque nom', heure: 2, gens: NOMMES }, (t, ctx) => {
  const { b, run, son } = t, vu = t.vu, faits = (run.faits ??= {})
  // Osan and Jihei are always the same two. The others change, once in a while.
  const [FU, YS] = PAIRES[(run.tirage ?? floor(t.hasard() * 1.9)) % 2]
  const L = monte(t, 'appel'), { foule: F, amis } = L, N = F.nommes, H = heros(t), S = signes(t)
  if (run.cri) faits['crue.cri'] = String(run.cri)
  if (run.kaede) faits['crue.kaede'] = String(run.kaede)
  run.silence = 0, run.vite = 0, run.rentres = DEPART

  // ---- The place: metres in front of the hero, and on his right
  const CAP = L.hero.yaw, BORD = { x: 35.2, z: 504 }, AV = { x: -sin(CAP), z: -cos(CAP) }, DR = { x: cos(CAP), z: -sin(CAP) }
  const la = (f, r) => ({ x: BORD.x + AV.x * f + DR.x * r, z: BORD.z + AV.z * f + DR.z * r })
  const eau = (x, z) => max(L.eau.surface(x, z), t.sol(x, z)), flot = (x, h, z) => [x, eau(x, z) + h - t.sol(x, z), z], V = (f, h, r) => { const p = la(f, r); return flot(p.x, h, p.z) }
  const RIVE = la(3.5, -0.5), moi = { ...BORD, y: t.sol(BORD.x, BORD.z), yaw: CAP, v: 0 }
  // A lake that has finished arriving: nothing pulls any more.
  const CALME = { x: 0, z: 0 }
  L.eau.courant = () => CALME
  if (L.eau.houle !== undefined) L.eau.houle = 0.12
  t.brise(0.05, 0.03, 0.12), t.foule(0)

  // ---- Everybody who has a face
  for (const k of ['kaede', 'oren', 'dame', 'takeru']) t.props.delete(amis[k]), amis[k].clear()
  // He still has one boot. Nobody has said anything.
  amis.takeru = double(t, TAKERU, 33, 508).tient(DEBOUT, { sec: true }), (amis.takeru.humeur = 'épuisé')
  for (const k of ['chika', 'okatsu', 'magoichi']) N[k].shown = false
  const met = (D, f, r, yaw, p, humeur) => { const q = la(f, r); D.montre?.(true), (D.porte = null), D.place(q.x, q.z, CAP + yaw, t.sol(q.x, q.z)), p && D.tient(p, { sec: true }), humeur && (D.humeur = humeur); return D }
  const cache = (qui, x = 20, z = 508) => vrai(t, qui, x, z).montre(false)
  const K = double(t, 'kaede', 33, 503), O = vrai(t, ROLES.oren, 33, 505), W = vrai(t, ROLES.dame, 33, 506), Ok = vrai(t, ROLES.okatsu, 34, 507), Ma = vrai(t, ROLES.magoichi, 34, 508), Ch = vrai(t, ROLES.chika, 33, 504)
  const Ya = cache(ROLES.yahei), To = cache(ROLES.tomezo), Fu = cache(FU), Ys = cache(YS)
  teinte(t, Ok, 'd', 0x9c4e30), teinte(t, Ma, 'g', 0x33427a)
  const T = tambour(t, O), main = new Vector3(), visage = (D, h = 1.45) => ({ x: D.x, y: D.y + h, z: D.z })
  H.prend(LAMPE), (H.d.porte = () => moi), (H.d.marche = true), (H.d.humeur = 'épuisé')
  const sienne = pendu(t, H.d, 'g', pose(t, lampe, { x: moi.x, y: -50, z: moi.z })), autres = [[Ok, 'd'], [Ma, 'd']].map(([D, c]) => ({ D, p: pendu(t, D, c, pose(t, lampe, { x: D.x, y: -50, z: D.z })), l: t.lanterne({ sorte: 0, x: D.x, y: 0, z: D.z, taille: 0.001, feu: 1, force: 0.32 }) }))
  for (const l of L.lampes) if (hypot(l.x - BORD.x, l.z - BORD.z) < 4) l.force = 0.5
  // Where they stand while the names go by.
  function places() {
    met(K, -0.25, 1.12, -0.1, DEBOUT, 'épuisé'), met(O, 0.2, 2, 0.75, null, 'épuisé'), T.leve(0), met(W, -0.12, 2.62, 0.55, DEBOUT, 'épuisé'), met(Ok, 0.55, 3.35, 0.7, TIENT_LAMPE, 'épuisé'), met(Ma, 1.4, 2.95, 0.9, TIENT_LAMPE, 'épuisé'), met(Ch, -2.75, 0.2, 0, CHAUSSETTES, 'calme')
    for (const D of [K, O, W, Ok, Ma, Ch]) D.regarde(null), D.prend('d', null), D.prend('g', null)
    W.prend('g', () => O.os('d', main, [0, 0.12, 0]))
    Object.assign(moi, la(0, 0), { yaw: CAP })
    const q = la(-2, -2.6), s = la(-2.8, -3.5)
    amis.takeru.place(q.x, q.z, CAP - 0.2), amis.rino.place(s.x, s.z, CAP - 0.1), lachent()
  }

  // ---- The bank: a circle around those who call, everybody else behind,
  // and nobody inside the boulder. Behind a cut one is already sitting: nobody
  // falls, and nothing is heard.
  const libres = placesTalus(t, 340).filter((p) => d(p, BORD) > 6.6 && d(p, ROC) > 2.3 && !F.talus.some((f) => d(f.p, p) < 0.75))
  const assis = (f) => { const p = libres.shift() ?? { x: 26, z: 507 }; b.libre(f), (f.p.x = p.x), (f.p.z = p.z), b.pose(f), (f.p.y = f.gy), (f.yaw = cap(p, la(20, 0))), Object.assign(f, { etat: 'garde', shown: true, but: null, sec: false, tient: false }), decolore(t, f, 1), b.assied(f), b.joue(f, 'assis', { fade: 0, tenir: true }) }
  for (const f of F.talus) if (d(f.p, BORD) < 6.4 || d(f.p, ROC) < 2.25) assis(f)
  // Whoever is pulled out walks to a dry place, and nobody is in the way: the one
  // who was sitting there is asked to move over.
  const passe_a = (p) => { const o = la(3.5, -0.5), l = d(o, p); return min(...[[0, 0], [-2, -2.6], [-2.8, -3.5], [-2.75, 0.2], [-0.25, 1.12], [0.2, 2], [-0.12, 2.62], [0.55, 3.35], [1.4, 2.95]].map(([f, r]) => { const q = la(f, r), k = clamp(((q.x - o.x) * (p.x - o.x) + (q.z - o.z) * (p.z - o.z)) / (l * l)); return hypot(o.x + (p.x - o.x) * k - q.x, o.z + (p.z - o.z) * k - q.z) })) }
  const voisin = [F.talus.at(-1), ...F.talus].filter((f, i) => !i || t.sol(f.p.x, f.p.z) - eau(f.p.x, f.p.z) > -0.02 && passe_a(f.p) > 0.8).reduce((a, f) => (d(f.p, BORD) < d(a.p, BORD) ? f : a)), SEC = { x: voisin.p.x, z: voisin.p.z }
  assis(voisin)
  const seul = (camp, i, more) => { const f = soldat(t, camp, i, 30 + camp, 509, CAP, { kit: 'libre', extra: ['foulard'], ...more }); return Object.assign(f, { etat: 'scene', solide: false, but: null, regard: null }) }
  const gardes = [0, 1].map((camp) => { const f = seul(camp, 40 + camp * 3), p = la(3.3, camp ? 0.45 : -1.45); f.p.x = p.x, f.p.z = p.z, b.pose(f), (f.p.y = f.gy), (f.yaw = CAP + (camp ? 0.5 : -0.5)), decolore(t, f, 0.4), b.joue(f, 'regarde', { fade: 0, tenir: true }); return f })
  const rauques = [seul(1, 60, { body: 2 }), seul(0, 61, { body: 5 })]

  // ---- What floats and does not answer
  const flotteurs = [], pose_flotte = (make, f, r, poids, o) => { const p = la(f, r), q = flotte(t, { ...p, yaw: f + r }, { poids, tour: 0.03 }); q.g = pose(t, make, { ...p, y: -50 }, o), q.la = true, flotteurs.push(q); return q }
  const vide_ = pose_flotte(vantail, 14.5, -4.5, 0.7, { seed: 9, teinte: 0x7f5a3c }), paille = pose_flotte(chapeau, 9.5, 5.5, 0.1), P = pose_flotte((r, m) => paquetJihei(r, m, { avec: true }), 17, 7.5, 0.35)
  P.la = false
  const vide = pose(t, (r, m) => paquetJihei(r, m), { x: 30, y: -50, z: 508 }), graines = pose(t, sachet, { x: 30, y: -50, z: 508 })
  const ronds = Array.from({ length: 6 }, () => ({ t: 9, x: 0, z: 0, k: 1, s: S.pose({ kind: 1, x: BORD.x + 9, z: BORD.z, w: 0.1, colour: [0.82, 0.93, 1], value: 1, force: 0 }) }))
  function rond(p, k = 1, retard = 0) { const q = ronds.reduce((a, c) => (c.t > a.t ? c : a)); Object.assign(q, { t: -retard, x: p.x, z: p.z, k }) }

  // ---- The light, and the eye behind it
  const lp = { x: moi.x, y: moi.y + 0.86, z: moi.z }, Fx = faisceau(t, { de: () => lp, large: 1.9, portee: 35, lampe: 1.4, eau: 1, rond: 1.45 }), vise = { a: -0.1, r: 15 }
  const vue = { from: { x: 0, y: 0, z: 0 }, to: { x: 0, y: 0, z: 0 }, fov: 50 }, but = { x: 0, z: 0 }
  function eclaire(dt, input) {
    // The stick turns the lamp and stretches the beam. Left alone, the light stays
    // with whoever it has found.
    const x = Math.abs(input.x) > 0.12 ? input.x : 0, y = Math.abs(input.y) > 0.12 ? input.y : 0, q = proie(4.2)
    if (x || y || !q) vise.a = clamp(vise.a + x * 1.15 * dt, GAUCHE, DROITE), vise.r = clamp(vise.r + y * 15 * dt, PRES, LOIN)
    else vise.a = doux(vise.a, angle(q), 4, dt), vise.r = doux(vise.r, max(PRES, d(q, BORD)), 4, dt)
    but.x = BORD.x + (AV.x * cos(vise.a) + DR.x * sin(vise.a)) * vise.r, but.z = BORD.z + (AV.z * cos(vise.a) + DR.z * sin(vise.a)) * vise.r
    Fx.vise(but.x, but.z)
    moi.yaw += tour(CAP - vise.a - moi.yaw) * (1 - exp(-5 * dt))
  }
  const angle = (p) => { const x = p.x - BORD.x, z = p.z - BORD.z; return atan2(x * DR.x + z * DR.z, x * AV.x + z * AV.z) }
  const cherches = []
  // The nearest thing to be found around the light.
  function proie(r) { let m = null, n = r; for (const q of cherches) { const l = hypot(q.x - Fx.x, q.z - Fx.z); if (!q.la && l < n) m = q, n = l } return m }
  function oeil() {
    const a = CAP - vise.a * 0.56, s = sin(a), c = cos(a)
    vue.from.x = moi.x + s * 4.7 - c * 0.75, vue.from.z = moi.z + c * 4.7 + s * 0.75, vue.from.y = moi.y + 3.4
    vue.to.x = moi.x - s * 11, vue.to.z = moi.z - c * 11, vue.to.y = moi.y + 0.1, vue.fov = 50 - 12 * clamp((vise.r - 8) / 22)
    return vue
  }

  // ---- Those who are still out there
  function nageur(f, fr, r, quoi, plus = {}) {
    Object.assign(f, { etat: 'scene', nage: false, sec: true, tient: true, solide: false, but: null, regard: null, shown: false, pas: 0 })
    decolore(t, f, 1)
    return { f, ...la(fr, r), depart: [fr, r], y: 0, yaw: 0, quoi, v: 0, lu: 0, seul: 0, appel: 0, fond: 0, a: fr, g: '', trouve: false, la: false, suite: [], ...plus }
  }
  const N_ = (k) => F.nomme(k, 26, 508, 0)
  const qYa = nageur(N_('yahei'), 13, -10, 'sifflet', { suite: [seul(0, 71), seul(1, 72)] }), qTo = nageur(N_('tomezo'), 24.05, -2, 'mot'), qFu = nageur(seul(0, 81, { body: 0 }), 14, 5.5, 'casserole'), qYs = nageur(seul(1, 82, { body: 1 }), 11.5, -8, 'toux')
  for (const f of qYa.suite) Object.assign(f, { nage: false, sec: true, tient: true, shown: false, pas: 0 }), decolore(t, f, 1)
  function pose_f(f, x, z, yaw, a, geste, fond = 0) {
    const e = L.eau.surface(x, z), s = t.sol(x, z), nage = e - s > 1.28, y = nage ? e - 1.32 * (f.scale ?? 1) + 0.03 * sin(a * 2.2) : s
    f.p.set(x, y - 1.3 * fond * fond, z), (f.yaw = yaw), (f.gy = y), (f.hx = x), (f.hz = z), (f.vx = f.vz = f.saut = f.pas = 0)
    const g = geste ?? (nage ? 'nage' : 'patauge')
    if (f.g_ !== g) (f.g_ = g), b.joue(f, g, { fade: 0.3, tenir: true, vite: nage ? 0.85 : 0.9 })
  }
  function appelle(q, force = 1) { const l = d(q, BORD); son.reponse?.(q.quoi, clamp(sin(angle(q) - vise.a * 0.56) * 1.2, -1, 1), l), rond(q, (1.1 + l * 0.05) * force), rond(q, (0.7 + l * 0.03) * force, 0.4), (q.appel = 4.4) }
  // They come up with the ring: under the water first, and nobody out of thin air.
  function montre(q) {
    const l = d(q, RIVE), ux = (RIVE.x - q.x) / l, uz = (RIVE.z - q.z) / l
    if (!cherches.includes(q)) cherches.push(q)
    for (const [i, f] of [q.f, ...q.suite].entries()) (f.shown = true), (f.g_ = null), pose_f(f, q.x - ux * 1.3 * i, q.z - uz * 1.3 * i, atan2(-ux, -uz), q.a + i, undefined, 1)
    q.fond = 1
  }
  function efface(q) { q.la = true, (q.f.shown = false); for (const f of q.suite) f.shown = false; const i = cherches.indexOf(q); if (i >= 0) cherches.splice(i, 1) }
  function nage(q, dt) {
    const lit = Fx.eclaire(q, 0.7), l = d(q, RIVE), ux = (RIVE.x - q.x) / (l || 1), uz = (RIVE.z - q.z) / (l || 1)
    q.a += dt, (q.fond = max(0, q.fond - 1.5 * dt))
    if (!q.trouve) {
      q.lu = clamp(q.lu + (lit ? dt * 2.4 : -dt)), (q.seul += dt)
      if (q.lu >= 1 || q.seul > SEUL) q.trouve = true, q.vu?.()
      else if ((q.appel -= dt) < 0) appelle(q)
    }
    // Along the light one goes faster, and straight.
    q.v = doux(q.v, !q.trouve || q.attend || l < 0.2 ? 0 : min(lit ? 2.7 : 1.6, l * 1.5), 2.2, dt)
    q.x += ux * q.v * dt, q.z += uz * q.v * dt, (q.yaw = q.v > 0.15 || !q.dos ? atan2(-ux, -uz) : q.dos)
    pose_f(q.f, q.x, q.z, q.yaw, q.a, undefined, q.fond)
    q.suite.forEach((f, i) => pose_f(f, q.x - ux * 1.3 * (i + 1), q.z - uz * 1.3 * (i + 1), q.yaw, q.a + i + 1, undefined, q.fond))
    if (q.v > 0.8 && floor(q.a / 1.15) !== floor((q.a - dt) / 1.15)) son.plouf?.(d(q, BORD), 0.13)
  }

  // ---- « Rentrés »: said when it changes, and never out of how many
  let rentres = DEPART, affiche = 0
  const compte = (n) => { rentres += n, (run.rentres = rentres), (affiche = 3.4), (t.ui.etat.troupe = [{ nom: 'Rentrés', nombre: rentres }]) }

  // ---- The names, in the order of the list
  let etape = 'film', e = 0, i = -1, nom = null, coups = 0, dit = false, tenu_ = 0, leve = false, main_ = null, manque = false, seule = false, but_ = 0, fini = false, sortie = {}, garde = null, noir = 0, suite = null, temps = 0, prise = 0
  const LISTE = [
    { id: 'yahei', mot: 'Yahei.', coups: 2, sec: 0.05, delai: 0.9, qui: [qYa], repond() { t.dis([[ROLES.yahei, 'Présent ! Article six ! Deux personnes en file derrière moi, merci de ne pas éblouir !']]) }, fin: filmYahei, rive: 6 },
    { id: 'tomezo', mot: 'Tomezo.', coups: 3, sec: 0.45, delai: SEPT, qui: [qTo], repond() {}, fin() { hisse(qTo), compte(1), passe() }, rive: 0.9 },
    { id: 'fuku', mot: FU.name + '.', coups: 2, sec: 1, delai: 2.1, qui: [qFu, qYs], repond() { t.dis([[`${FU.name} et ${YS.name}`, 'Ici !']]) }, fin: filmDeux, rive: 6 },
    { id: 'osan', mot: 'Osan.', coups: 2, sec: 1, muet: true },
    { id: 'chika', mot: 'Chika.', coups: 2, sec: 1, delai: 2.4, qui: [], repond: filmChika },
    { id: 'jihei', mot: 'Jihei.', coups: 2, sec: 1, muet: true },
    { id: 'oren', mot: 'Oren.', coups: 2, sec: 1, delai: 3.4, qui: [], repond: filmOren },
  ]
  const lente = (p) => { if (main_ !== p) H.d.tient((main_ = p), { vite: p === LAMPE ? 6 : 9, mou: 0.9 }) }
  function passe() {
    nom = LISTE[++i]
    etape = nom ? 'nom' : 'compte', e = nom ? (nom.avant ? -3.4 : i ? -0.7 : -1.2) : 0
    coups = 0, dit = leve = seule = false, tenu_ = prise = 0
    if (nom?.avant) t.dis(nom.avant)
    if (!nom) debutCompte()
    else if (!i) compte(0)
  }
  // She breathes it to him. He beats it.
  function leNom(dt) {
    const a = e
    e += dt
    if (a < 0.1 && e >= 0.1) K.tient(SOUFFLE_K, { vite: 8 }), K.regarde(visage(O)), O.regarde(visage(K)), t.dis([['kaede', nom.mot]])
    if (a < 1.2 && e >= 1.2) O.regarde(null)
    // Whoever was not waited for answers now, over the next name.
    if (manque === 1 && e >= 1.5) manque = 2, qTo.quoi = 'mot', appelle(qTo, 0.8), (qTo.appel = 99)
    if (coups < nom.coups && e >= 1.35 + coups * TOUR) {
      coups++
      T.coup()
      const force = nom.sec
      t.apres(0.13, () => { son.ploc?.(2, force), force > 0.9 && son.tambour(0.5, 5), rond(la(3.9, 1.7), 0.5) })
    }
    if (e >= 1.35 + (nom.coups - 1) * TOUR + 0.35) etape = 'temps', e = 0, K.tient(DEBOUT, { vite: 5 }), K.regarde(null)
  }
  // The time of somebody. Five seconds, or as long as a hand stays up.
  function leTemps(dt, input) {
    e += dt
    // A tap is not a hand: it is up after a fifth of a second, and those count too.
    const doigt_ = input.held, avant = prise, neuf = (prise = doigt_ ? prise + dt : 0) >= 0.2 && avant < 0.2, main = prise >= 0.2, tenait = tenu_
    if (main) tenu_ += neuf ? prise : dt, nom.muet && (run.silence += neuf ? prise : dt)
    if (nom.id === 'tomezo' && !nom.seconde) {
      // His hand goes up by itself, once: the key says how to keep it there.
      if (e >= SILENCE && !seule) seule = true
      const garde = doigt_ || (seule && e < SEPT - 0.25)
      lente(garde ? LAMPE_ATTENDS : LAMPE)
      t.ui.etat.touche = seule && !main && garde ? GARDE : null
      baguettes(e > SILENCE - 0.15 && !doigt_)
      if (e >= SEPT && doigt_) return repond()
      if (e >= SEPT - 0.25 && !doigt_) return (run.vite = 1), (manque = 1), (t.ui.etat.touche = null), passe()
      return
    }
    lente(main ? LAMPE_ATTENDS : LAMPE)
    if (nom.muet) {
      if (nom.id === 'osan' && main) for (const [s, cle, texte] of RUE) if (tenait < s && tenu_ >= s && t.pioche(cle, [true])) K.regarde(visage(moi)), t.dis([['kaede', texte]]), t.apres(3.5, () => K.regarde(null))
      if (tenu_ >= LAME) return filmDame()
    } else if (e >= nom.delai && !dit) return repond()
    baguettes(e > SILENCE && !main)
    if (e > SILENCE + 0.75 && !main && (but_ += dt) > 0.75) but_ = 0, nom.muet && nom.id === 'jihei' ? debutPaquet() : passe()
    else if (main || e < SILENCE) but_ = 0
  }
  const RUE = [[12, 'appel.four', 'Rue du Four. Je suis passée devant, tout à l’heure.'], [25, 'appel.ouvrir', 'Elle râlait toujours avant d’ouvrir. Ça prenait un moment.']]
  function baguettes(on) { if (leve !== on) T.leve(+(leve = on)) }
  function repond() {
    dit = true, etape = 'cherche', e = 0, (t.ui.etat.touche = null), baguettes(false)
    nom.repond()
    for (const [k, q] of nom.qui.entries()) montre(q), Object.assign(q, { appel: 0.05 + 0.55 * k, seul: -k })
  }
  function leReste(dt) {
    e += dt
    lente(LAMPE)
    if (nom.qui.length && nom.qui.every((q) => q.trouve && !q.attend && d(q, RIVE) < nom.rive)) nom.fin()
  }
  // Two guards of two camps take him by the collar, and he goes to sit down.
  function hisse(q) {
    const { f } = q, i = cherches.indexOf(q)
    q.la = true, i >= 0 && cherches.splice(i, 1)
    f.g_ = null
    b.joue(f, 'soutenu', { fade: 0.25, tenir: true })
    for (const g of gardes) (g.yaw = cap(g.p, f.p)), b.joue(g, 'tire', { fade: 0.2, tenir: true })
    son.plouf?.(3, 0.5)
    t.apres(1.5, () => {
      for (const g of gardes) (g.yaw = CAP + (g.camp ? 0.5 : -0.5)), b.joue(g, 'regarde', { fade: 0.4, tenir: true })
      const p = SEC
      Object.assign(f, { etat: 'garde', sec: false, tient: false }), b.libre(f), (f.but = { x: p.x, z: p.z, yaw: CAP, pace: 1.3, stop: 0.4, arrive: (g) => b.assied(g, { doux: true }) })
    })
  }

  // ---- The parcel of Jihei: it comes to the light by itself
  function debutPaquet() { etape = 'paquet', e = 0, lente(LAMPE), baguettes(false), Object.assign(P, la(16, vise.a > 0 ? -6 : 7)), (P.la = true), (P.lu = 0), P.g.position.set(P.x, -50, P.z) }
  function lePaquet(dt) {
    e += dt
    const l = d(P, Fx), k = clamp((e - 1.5) / 5) * 1.7
    if (l > 0.3) P.x += ((Fx.x - P.x) / l) * k * dt, P.z += ((Fx.z - P.z) / l) * k * dt
    P.lu = Fx.eclaire(P, -0.5) ? P.lu + dt : 0
    if (P.lu > 1.3 || e > 16) filmPaquet()
  }

  // ---- The films in between
  // People are moved about behind a cut; at the end they are all back. What a shot
  // moves at second 0 has to be in place for its very first picture: the first shot
  // is set at once, before the bodies are drawn, and the others are drawn again.
  const cale = () => { for (const p of t.props) if (p.rig || p.suit || (p.at && p.lache)) p.update(1e-4, temps) }
  function coupe(shots) {
    shots.forEach(({ quand }, k) => { if (quand?.[0][0] !== 0) return; const fn = quand[0][1]; if (k) quand[0] = [0, () => { fn(), cale() }]; else quand.shift(), fn() })
    return shots
  }
  function film(shots, puis, vise_ = la(2.4, -0.6)) {
    etape = 'film', baguettes(false), (t.ui.etat.touche = null), Fx.vise(vise_.x, vise_.z)
    t.plan(coupe(shots), () => (suite = () => { places(), (moi.yaw = CAP - vise.a), H.d.montre(true).tient((main_ = LAMPE), { sec: true }), puis() }))
  }
  // Each guard has his half of a collar.
  function tiennent(p, ecart = 0.62) { gardes.forEach((g, k) => { const s = k ? 1 : -1, x = p.x + DR.x * s * ecart + AV.x * 0.1, z = p.z + DR.z * s * ecart + AV.z * 0.1; g.p.x = x, g.p.z = z, b.pose(g), (g.p.y = g.gy), (g.yaw = cap(g.p, p)), b.joue(g, 'tire', { fade: 0, tenir: true }) }) }
  const lachent = () => gardes.forEach((g, k) => { const p = la(3.3, k ? 0.45 : -1.45); g.p.x = p.x, g.p.z = p.z, b.pose(g), (g.p.y = g.gy), (g.yaw = CAP + (k ? 0.5 : -0.5)), (g.shown = true), b.joue(g, 'regarde', { fade: 0, tenir: true }) })
  function filmOuvre() {
    const [r, g] = rauques, mot = (f, nom) => (f.nom = nom), peau = () => { const p = la(0.7, 1.85); return { x: p.x, y: O.y + 0.92, z: p.z } }
    film([
      // Two people who have been calling since midnight.
      { de: V(4.7, 1.25, 4.5), vers: V(0.95, 1.28, 5.35), de2: V(4.4, 1.25, 4.2), vers2: V(0.9, 1.28, 5.1), fov: 36, s: 7, dur: true, quand: [[0, () => {
        met(K, 0.05, 0.95, -1, DEBOUT, 'épuisé'), met(O, 0.2, 1.95, 0.35, null, 'épuisé'), met(W, -0.2, 2.6, 0.3, DEBOUT, 'épuisé'), met(Ok, -2.2, 3.4, 0.4, TIENT_LAMPE), met(Ma, 0.3, -2.2, 0.2, TIENT_LAMPE), (moi.yaw = CAP + 0.35)
        rauques.forEach((f, k) => { const p = la(0.95 + 0.1 * k, k ? 6 : 5.1); f.p.x = p.x, f.p.z = p.z, b.pose(f), (f.p.y = f.gy), (f.yaw = CAP + (k ? 0.5 : 0.1)), decolore(t, f, 0.85), b.joue(f, 'regarde', { fade: 0, tenir: true }) })
        mot(r, 'Un briquetier'), mot(g, 'Une glaneuse')
      }], [0.5, () => b.joue(r, 'crie', { fade: 0.2 })], [2.6, () => b.joue(r, 'regarde', { fade: 0.4, tenir: true })], [4.7, () => { r.yaw = CAP - 0.6 }]], dit: [[0.6, 'Un briquetier', 'Il y a quelqu’un ?'], [2.8, 'Une glaneuse', 'Plus fort.'], [4.8, 'Un briquetier', 'C’était le plus fort.']] },
      { de: V(2.9, 1.5, 1.05), vers: V(0, 1.32, 1.5), de2: V(2.65, 1.48, 1.15), fov: 38, s: 7, dur: true, quand: [[0, () => { mot(r, null), mot(g, null), rauques.forEach(assis), K.regarde(null), O.regarde(visage(K)) }], [2.2, () => K.regarde(visage(O))], [5, () => K.regarde(peau())]], dit: [[0.5, ROLES.oren, 'Pardon, une question. Quand plus personne n’a de voix, on appelle comment ?', { mood: 'doute' }]] },
      { de: V(2.5, 1.45, 2.75), vers: V(0.05, 1.3, 1.45), de2: V(2.35, 1.45, 2.55), fov: 38, s: 9, dur: true, quand: [[0.1, () => O.regarde(peau())], [2.6, () => { const p = la(1.5, 0.95); O.regarde({ x: p.x, y: O.y + 1.5, z: p.z }) }], [5.9, () => { K.regarde(visage(O)), O.regarde(visage(K)) }]], dit: [[0.3, ROLES.oren, 'Un coup par morceau de nom, alors. Et après, je m’arrête. Longtemps comment ?'], [6.3, 'kaede', 'Le temps de répondre.']] },
      // The skin is a wet cloth. Two lamps come, one from each side.
      { de: V(2.95, 1.55, 2.2), vers: V(0.5, 1.14, 1.95), de2: V(2.7, 1.5, 2.15), fov: 40, s: 7, dur: true, quand: [
        [0, () => { met(K, -0.4, 1.05, -0.6, DEBOUT, 'calme'), met(Ma, 1.1, 0.4, -1.5, TIENT_LAMPE, 'calme'), met(Ok, 1, 3.6, 1.5, TIENT_LAMPE, 'calme'), O.regarde(peau()), K.regarde(peau()) }],
        [0.35, () => T.coup()], [0.48, () => son.ploc?.(1.5, 0)], [1.1, () => { O.regarde(visage(K)), Ma.va(...Object.values(la(0.98, 1.12)), 0.8, CAP - 1.6), Ma.tient(TEND_LAMPE, { vite: 5 }) }], [2.7, () => { Ok.va(...Object.values(la(0.95, 2.86)), 0.8, CAP + 1.55), Ok.tient(TEND_LAMPE, { vite: 5 }), O.regarde(peau()) }], [3.4, () => Ok.regarde(visage(Ma))], [5.2, () => Ma.regarde(visage(Ok))],
      ], dit: [[1.4, ROLES.magoichi, 'Pas trop près.'], [3.7, ROLES.okatsu, 'Je sais sécher une peau.']] },
    ], passe, la(15, -3))
  }
  function filmYahei() {
    const [p, q] = qYa.suite
    efface(qYa)
    film([{ de: V(0.9, 1.3, -2.5), vers: V(3.55, 0.72, -0.62), de2: V(1.1, 1.28, -2.3), fov: 40, s: 5.4, dur: true, quand: [[0, () => {
      met(Ya, 3.5, -0.5, PI + 0.35, TREMPE, 'calme'), tiennent(la(3.5, -0.5)), son.plouf?.(3, 0.5)
      for (const [k, f] of [p, q].entries()) { const o = la(4.75 + 1.05 * k, -0.7 - 0.12 * k); f.shown = true, pose_f(f, o.x, o.z, CAP + PI, k, 'soutenu') }
    }], [1.1, () => { Ya.tient(RACONTE, { vite: 7 }), Ya.regarde(visage(H.d)) }]], dit: [[1.2, ROLES.yahei, 'Merci. C’est prévu, à l’article sept.', { mood: 'calme' }]] }], () => { Ya.montre(false), [qYa.f, p, q].forEach(assis), compte(3), passe() })
  }
  // His glasses are at the bottom. He is talking to an ash tree.
  function filmTomezo() {
    const A = { x: 57.2, z: 515.7 }, B = { x: 56.4, z: 514.95 }, e_ = () => L.eau.surface(B.x, B.z)
    qTo.f.shown = false
    film([
      { de: flot(58.95, 0.6, 513.85), vers: flot(56.62, 0.2, 515), de2: flot(58.75, 0.56, 513.95), fov: 36, s: 4.6, dur: true, quand: [[0, () => { To.montre(true).place(B.x, B.z, cap(B, A) + 0.45, e_() - 1.22), To.tient(NAGE, { sec: true }), (To.humeur = 'joie'), To.prend('d', { x: A.x - 0.36, y: e_() + 0.3, z: A.z - 0.3 }) }]], dit: [[0.7, ROLES.tomezo, 'Je suis là ! Je vous vois très bien !', { mood: 'joie' }]] },
      { de: V(2.9, 1.25, -1.9), vers: V(0.3, 1.18, -1.72), fov: 32, s: 3.9, quand: [[0, () => { const p = la(0.3, -1.7); amis.rino.place(p.x, p.z, CAP + 0.1) }]], dit: [[0.4, 'rino', 'Ça, c’est un arbre. Retournez-vous.']] },
      { de: flot(54.3, 0.8, 512.7), vers: flot(56.35, 0.2, 514.95), fov: 34, s: 2.8, quand: [[0.3, () => { To.prend('d', null), To.tourne(cap(B, BORD)) }], [1.1, () => (To.humeur = 'doute')]] },
    ], () => { To.montre(false), Object.assign(qTo, la(10.5, -1), { v: 1.5 }), (qTo.f.shown = true), (qTo.f.g_ = null), (etape = 'cherche'), (vise.a = angle(qTo)), (vise.r = 11), eclaire(1, NUL), Fx.vise(qTo.x, qTo.z, true) }, { x: 57.6, z: 513.6 })
  }
  const NUL = { x: 0, y: 0 }
  qTo.vu = filmTomezo
  function filmDeux() {
    efface(qFu), efface(qYs)
    film([
      { de: V(2.7, 1.45, 1.45), vers: V(0.2, 1.39, 1.98), fov: 35, s: 3.4, quand: [[0, () => { met(O, 0.2, 2, 0.45, null), T.leve(0), O.regarde(visage(H.d)), met(Fu, 3.5, -0.95, PI - 0.25, TREMPE, 'joie'), met(Ys, 3.55, -0.05, PI - 0.05, TREMPE, 'calme'), tiennent(la(3.55, -0.5), 1.15) }], [0.6, () => O.regarde({ ...visage(O, 1.1), ...la(3.5, 0.2) })]], dit: [[0.5, ROLES.oren, `J’ai tapé « ${FU.name} ».`, { mood: 'doute' }]] },
      { de: V(0.85, 1.35, 1.05), vers: V(3.55, 0.78, -0.5), de2: V(1, 1.32, 0.9), fov: 40, s: 5.8, dur: true, quand: [[0.3, () => { Fu.regarde(visage(Ys)), Ys.tient(RACONTE, { vite: 7 }) }], [3.2, () => { Ys.regarde(null), Ys.tient(TREMPE, { vite: 5 }) }]], dit: [[0.5, YS, `J’ai entendu « ${YS.name === 'Yasaku' ? 'Saku' : 'Suke'} ». Je peux repartir.`]] },
      { de: V(1.7, 1.5, 0.1), vers: V(-0.7, 1.42, 1), fov: 34, s: 2.6, quand: [[0, () => K.regarde({ ...visage(K, 1.1), ...la(3.5, 0) })]], dit: [[0.4, 'kaede', 'Montez.', { mood: 'calme' }]] },
    ], () => { Fu.montre(false), Ys.montre(false), [qFu.f, qYs.f].forEach(assis), compte(2), passe() })
  }
  function filmChika() {
    film([
      { de: V(3.4, 1.3, 1.1), vers: V(-1.1, 1.15, 0.35), fov: 42, s: 2.8, quand: [[0, () => { (moi.yaw = CAP + 0.4), met(K, -0.35, 1.45, -0.2, DEBOUT) }], [1.1, () => Ch.tient(LEVE_LA_MAIN, { vite: 9 })]] },
      { de: V(-0.45, 1.1, 0.85), vers: V(-2.75, 0.62, 0.2), de2: V(-0.65, 1.05, 0.75), fov: 38, s: 7.4, dur: true, quand: [[0, () => { H.d.montre(false), K.montre(false), Ch.regarde(visage(H.d, 1.3)) }], [2.6, () => Ch.tient(CHAUSSETTES, { vite: 6 })], [3.2, () => Ch.regarde({ ...la(-2, 0.3), y: Ch.y + 0.2 })], [5.2, () => Ch.regarde(visage(H.d, 1.3))]], dit: [[0.3, ROLES.chika, 'Je suis derrière vous depuis une heure. J’ai les chaussettes sèches, je ne voulais pas déranger.', { mood: 'doute' }]] },
    ], () => { compte(1), passe() })
  }
  // Forty seconds. She has seen many people wait at the edge of a river.
  function filmDame() {
    const apres = nom.id === 'jihei' ? debutPaquet : passe
    film([{ de: V(2.3, 1.65, 1.5), vers: V(0.1, 1.4, 0.35), de2: V(2.1, 1.62, 1.4), fov: 38, s: 6.6, dur: true, quand: [
      [0, () => { H.d.tient(LAMPE_ATTENDS, { sec: true }), W.prend('g', null), met(W, -0.1, 0.95, -0.05, DEBOUT, 'calme'), W.va(...Object.values(la(0.02, 0.72)), 0.5, CAP + 0.2), W.regarde(visage(H.d)) }],
      [1, () => W.prend('g', () => H.d.os('d', main, [0.03, -0.05, 0]))], [2.9, () => { H.d.tient((main_ = LAMPE), { vite: 2.6, mou: 1 }), (H.d.humeur = 'peine') }], [5.2, () => { W.regarde(null), W.prend('g', null) }],
    ] }], () => { (H.d.humeur = 'épuisé'), apres() })
  }
  function filmPaquet() {
    const tenus = { D: K }, au = () => tenus.D, entre = (p, h) => ({ x: p.x, y: t.sol(p.x, p.z) + h, z: p.z })
    let prise = null
    film([
      { de: V(7.6, 0.42, 1.9), vers: V(5.5, 0.12, 0.6), de2: V(7.25, 0.38, 1.7), fov: 29, s: 3.8, dur: true, quand: [[0, () => { Object.assign(P, la(6.35, 1.05), { yaw: CAP + 0.9, vx: -0.12 * AV.x, vz: -0.12 * AV.z }), Fx.vise(P.x, P.z, true), gardes.forEach((g) => (g.shown = false)) }]] },
      { de: V(3.1, 1.46, 0.5), vers: V(0.8, 1.35, 0.86), de2: V(2.85, 1.46, 0.55), fov: 40, s: 6.6, dur: true, quand: [[0, () => {
        P.la = false, P.g.position.set(P.x, -50, P.z)
        met(K, 0.8, 0.9, 0.1, BRAS_PLEINS, 'peine'), met(Ok, 0.55, 2.05, 1.2, DEBOUT, 'peine'), met(Ma, 0.6, -0.4, -1.15, DEBOUT, 'peine'), met(O, -1.2, 3.1, 0.3, null), met(W, -1.4, 3.7, 0.3, DEBOUT), Object.assign(moi, la(-0.9, -1.5), { yaw: CAP - 0.5 }), autres.forEach((a) => (a.p.la = false))
        prise = tenu(t, au, P.g, { h: 1.02, f: 0.37, d: 0 }), K.regarde(entre(la(1.3, 0.9), 1.05))
      }], [2.4, () => K.regarde(entre(la(5, 0.5), 1.35))], [5, () => K.regarde(entre(la(1.3, 0.9), 1.05))]], dit: [[0.6, 'kaede', 'Il ne l’a pas ouvert. Au relais, un colis, on le garde un an.', { mood: 'peine' }]] },
      { de: V(2.95, 1.5, 0.3), vers: V(0.72, 1.36, 1.46), de2: V(2.8, 1.5, 0.4), fov: 42, s: 6.2, dur: true, quand: [[0, () => { K.tourne(CAP - 1), K.tient(DONNE, { vite: 7 }), K.regarde(visage(Ok)), Ok.regarde(visage(K)), Ok.tient(DONNE, { vite: 6 }), (prise.at.f = 0.5) }], [2.2, () => { tenus.D = Ok, (prise.at.f = 0.4), Ok.tient(BRAS_PLEINS, { vite: 6 }), K.tient(DEBOUT, { vite: 5 }), son.papier?.(3, 0.5) }]], dit: [[0.4, ROLES.okatsu, 'Donnez-le-moi. Je passe devant chez lui en allant rincer.']] },
      // The string is still tied. What was under it is in another hand.
      { de: V(2.2, 1.6, 0.55), vers: V(0.72, 1.3, -0.3), de2: V(2.1, 1.58, 0.5), fov: 42, s: 2.9, dur: true, quand: [[0, () => {
        P.g.visible = false, prise.lache(), (vide.la = tenu(t, Ok, vide, { h: 1.02, f: 0.4 }))
        met(K, 0.8, 1.1, 0.75, DEBOUT, 'peine'), met(Ma, 0.6, -0.3, -0.75, PAUME, 'peine'), Ma.regarde(null), (graines.tenu = true), met(Ok, 0.2, 2.5, 0.9, BRAS_PLEINS, 'peine')
      }], [1, () => Ma.regarde(visage(K))]], dit: [[0.7, ROLES.magoichi, 'Et ça ?', { mood: 'doute' }]] },
      { de: V(3.15, 1.42, 0.75), vers: V(0.7, 1.34, 0.4), de2: V(3, 1.42, 0.7), fov: 41, s: 8, dur: true, quand: [[0, () => K.regarde(entre(la(0.95, -0.2), 1.15))], [1.5, () => K.regarde(visage(Ma))], [4.4, () => Ma.regarde(null)]], dit: [[0.3, 'kaede', 'Rue du Four. Ce n’était pas la bonne variété.'], [4.7, ROLES.magoichi, 'Je les planterai quand même.']] },
    ], () => { vide.la?.lache(), (vide.visible = graines.visible = graines.tenu = false), autres.forEach((a) => (a.p.la = true)), passe() })
  }
  // The little bag of Osan, on an open palm.
  const visee = new Vector3()
  t.props.add({ suit: true, update() { if (vu && graines.tenu) Ma.os('d', visee, [-0.024, -0.075, 0]), graines.position.copy(visee), graines.rotation.set(-1.35, Ma.yaw, 0, 'YXZ') }, clear() {} })
  // Two strokes. Nobody. Two hundred heads turn towards the one with the sticks.
  function filmOren() {
    const eux = F.talus.filter((f) => d(f.p, O) < 16)
    film([
      { de: V(5.4, 1.7, 1.2), vers: V(-0.6, 1.3, 1.5), de2: V(4.9, 1.65, 1.3), fov: 40, s: 3.4, dur: true, quand: [[0, () => { gardes.forEach((g) => (g.shown = false)), met(O, 0.2, 2, 0.1, null), (moi.yaw = CAP - 0.2) }], [0.7, () => { for (const D of [K, W, Ok, Ma]) D.regarde(visage(O)); for (const f of eux) f.regard = O; H.d.regarde(visage(O)), moi.yaw = cap(moi, O) }]] },
      { de: V(2.6, 1.45, 1.5), vers: V(0.2, 1.4, 1.95), de2: V(2.4, 1.45, 1.6), fov: 38, s: 5.8, dur: true, quand: [[0.8, () => O.regarde(visage(K))], [1.7, () => { O.regarde(visage(H.d)), (O.humeur = 'peur') }], [3.4, () => { O.regarde({ ...visage(O, 0.95), ...la(0.9, 1.8) }), (O.humeur = 'peine') }]], dit: [[1.6, ROLES.oren, 'Ah. C’est moi. Présent. Pardon.', { mood: 'peur' }]] },
    ], () => {
      for (const f of eux) f.regard = null
      H.d.regarde(null), compte(1)
      // Somebody had been heard, and one had gone on.
      if (manque) LISTE.push({ ...LISTE[1], seconde: true, delai: 2.3, sec: 1, avant: [[ROLES.oren, 'Pardon. Il me semble qu’on l’avait entendu.']] }), Object.assign(qTo, la(24.05, -2), { quoi: 'mot', seul: 0, lu: 0 })
      passe()
    })
  }

  // ---- Two hundred and eleven. She looks behind her.
  const face = { from: { x: 0, y: 0, z: 0 }, to: { x: 0, y: 0, z: 0 }, fov: 42 }
  let doigt = -1
  function debutCompte() {
    const p = la(2.75, 0.95), q = la(-0.75, 0.92)
    Object.assign(face.from, { x: p.x, y: eau(p.x, p.z) + 1.5, z: p.z }), Object.assign(face.to, { x: q.x, y: t.sol(q.x, q.z) + 1.25, z: q.z })
    met(K, -0.75, 1.05, 0.15, DEBOUT, 'calme'), K.regarde(null), (affiche = 99), (moi.yaw = CAP + 0.1), (t.ui.etat.troupe = [{ nom: 'Rentrés', nombre: rentres }])
    faits['crue.silence'] = run.silence >= LONG ? 'long' : 'court'
  }
  function leCompte(dt, input) {
    const a = e
    e += dt
    const passe_ = (s) => a < s && e >= s
    if (passe_(0.7)) t.dis([['kaede', 'Deux cent onze.']])
    if (doigt < 0) {
      t.ui.etat.touche = e > 2.9 ? DOIGT : null
      if (e > 2.9 && (input.pressed || e > 7)) doigt = 0, (t.ui.etat.touche = null), H.d.tient(MONTRE, { vite: 8 }), H.d.regarde(visage(K)), (moi.yaw = cap(moi, K) + 0.12)
    } else {
      const u = doigt, la_ = (s) => u < s && doigt >= s
      doigt += dt
      if (la_(0.7)) K.regarde(visage(H.d))
      if (la_(1.5)) K.tourne(CAP + 0.75), K.regarde({ ...la(-5, 0.2), y: K.y + 1.3 })
      if (la_(3)) T.coup()
      if (la_(3.13)) son.tambour(0.85, 2), compte(1), (affiche = 99)
      if (la_(3.5)) K.tourne(CAP + 0.35), K.regarde(visage(H.d))
      if (la_(4.2)) run.kaede === 'compte' ? (K.tient(POITRINE, { vite: 7 }), t.dis([['kaede', 'Et une.', { mood: 'calme' }]])) : (K.humeur = 'joie')
      if (la_(6.4)) noir = 1
      if (doigt > 9.2) laFin()
    }
    face.from.x -= AV.x * 0.02 * dt, face.from.z -= AV.z * 0.02 * dt
    return { hold: true, view: face }
  }
  function laFin() {
    etape = 'aube', noir = 0, t.ui.etat.troupe = [], affiche = 0
    run.rentres = rentres
    gardes.forEach(assis)
    aube(t, L, { coupe, K, O, W, Ok, Ma, Ch, Ya, To, Fu, Ys, H, moi, main, caisse_: T, amis, porte: vide_, lampes: autres.map((o) => o.l), caches: [qYa.f, qTo.f, ...rauques], eteint() { Fx.force = 0, sienne.la = false, sienne.g.visible = false; for (const { p } of autres) p.la = false, p.g.visible = false; for (const q of ronds) q.t = 9, q.s.force = 0; paille.la = vide_.la = true } }, (k) => (noir = k), () => (fini = true))
  }

  // ---- What goes on whatever happens
  function anime(dt) {
    const c = cos(moi.yaw), s = sin(moi.yaw)
    lp.x = moi.x - 0.2 * c - 0.42 * s, lp.z = moi.z + 0.2 * s - 0.42 * c, lp.y = moi.y + 0.86
    for (const q of ronds) if (q.t < 3.2) {
      q.t += dt
      const k = clamp(q.t / 3)
      q.s.force = q.t < 0 ? 0 : 0.95 * (1 - k) ** 1.3, (q.s.w = q.s.d = 0.15 + 2.6 * q.k * k ** 0.6), q.s.move(q.x, q.z)
    }
    for (const q of flotteurs) if (q.la) { q.va(dt); if (vu && q.g.position) q.g.position.set(q.x, q.y, q.z), q.g.rotation.set(q.tangage * 0.6, q.yaw, q.roulis * 0.6, 'YXZ') }
    for (const { D, p, l } of autres) { const u = cos(D.yaw), v = sin(D.yaw); l.x = D.x + 0.25 * u - 0.45 * v, l.z = D.z - 0.25 * v - 0.45 * u, l.y = D.y + 0.75, l.but = +p.la }
    if (affiche > 0 && !t.film && (affiche -= dt) <= 0) t.ui.etat.troupe = []
    t.voile = noir > (t.voile ?? 0) ? min(noir, (t.voile ?? 0) + dt / 2.4) : max(noir, (t.voile ?? 0) - dt * 0.7)
    // Between two names there is nothing to hear, and one has to hear it.
    son.nappe?.(etape === 'temps' ? 0 : etape === 'aube' ? 0.05 : 0.02, 0.1)
  }
  function etape_(dt, time, input) {
    garde = sortie.view ?? garde, temps = time
    if (suite) { const f = suite; suite = null, f() }
    anime(dt)
    if (fini) return { done: true, hold: true, view: garde }
    if (t.film) return enchaine()
    if (etape === 'compte') return leCompte(dt, input)
    if (etape === 'aube') return { hold: true, view: garde }
    eclaire(dt, input)
    for (let k = cherches.length - 1; k >= 0; k--) nage(cherches[k], dt)
    if (etape === 'nom') leNom(dt)
    else if (etape === 'temps') leTemps(dt, input)
    else if (etape === 'cherche') leReste(dt)
    else if (etape === 'paquet') lePaquet(dt)
    return { hold: true, view: etape === 'compte' ? face : oeil() }
  }
  places()
  t.pose(BORD.x, BORD.z, CAP)
  if (t.essai) passe()
  else filmOuvre()
  return {
    get etat() {
      const q = etape === 'paquet' ? P : cherches.filter((c) => !c.la).sort((a, c) => a.trouve - c.trouve || d(a, Fx) - d(c, Fx))[0], borne = (x) => clamp(x, -1, 1)
      return {
        jeu: 'appel', etape, nom: nom?.id, ronds: cherches.filter((c) => !c.trouve).map(({ x, z }) => ({ x, z })), attend: etape === 'temps' && nom.id === 'tomezo', muet: etape === 'temps' && !!nom.muet, tenu: tenu_, rentres, silence: run.silence, lampe: { x: Fx.x, z: Fx.z },
        vers: q ? { x: borne((angle(q) - vise.a) * 5), y: borne((d(q, BORD) - vise.r) / 3) } : null,
      }
    },
    update: (dt, time, input) => (sortie = etape_(dt, time, input)),
    watch() {},
    clear() { H.lache() },
  }
})
