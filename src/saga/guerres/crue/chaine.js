import { clamp, mix } from '../../../geo.js'
import { barque } from '../armee/flotte.js'
import { tronc } from '../armee/decor.js'
import { acte } from '../theatre.js'
import { DEBOUT, double, pose as pose_ } from '../double.js'
import { ecarte, enchaine, vide } from './cadres.js'
import { filin } from './epaves.js'
import { heros } from './heros.js'
import { DEPART, PAS, U, V, local, maillons, monde } from './maillons.js'
import { pose } from './objets.js'
import { cap, tour } from './portes.js'
import { ECARTELE, ECARTELE_PLIE } from './poses.js'
import { CAP_NORD, ROLES, decolore, monte, placesTalus, signes, soldat } from './lieu.js'
import { NOMMES, TAKERU } from './gens.js'

// 5. « La main de l’autre ». One stands at the end of a line of people who were
// hitting each other this afternoon. It grows by whoever drifts by. An order
// takes time to go through fifteen mouths, so it has to be given before one
// needs it. Then the line breaks, one becomes the missing link, and the only way
// to mend it is to let go.
const { min, max, hypot, sin, cos, exp, atan2, floor, PI, abs } = Math
const doux = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const d = (a, b) => hypot(a.x - b.x, a.z - b.z)
const PLEIN = 15, NIVEAU = 1.2, CRETE = 4.6, ABRI = 0.74, RENTRES = 158, SUR_TALUS = 110

// ---- What they say while somebody takes their hand. Two voices: a dash.
const PRISES = [
  'Vous me tenez ? — C’est vous qui me tenez. — Alors on est mal.',
  'Je préviens, j’ai froid aux mains. — Moi, je n’ai plus de mains. On s’arrangera.',
  'De quel camp vous êtes ? — Je ne sais plus, ça a déteint.',
  'C’est encore loin ? — Quoi donc ? — Je ne sais pas. J’ai vu une file, je l’ai prise.',
  'Je vous reconnais. Vous m’avez pris mon seau. — Je l’ai perdu. — Bon. On est quittes.',
  'On m’avait dit de ne donner la main à personne. — Qui ça ? — Vous.',
  'Ne serrez pas si fort. — Si je serre moins, vous partez. — Serrez.',
  'J’ai une crampe. — Dans quelle main ? — La vôtre.',
  'Je tiens qui, à gauche ? — Ne regardez pas. Tenez.',
  'Merci. — Remerciez la suivante, moi je me retiens à elle.',
]
const RATES = ['Pas grave ! Je refais un tour !', 'C’est encore moi ! Je passe tous les quarts d’heure !', 'Un peu plus à gauche, la prochaine fois !', 'Ne bougez pas ! C’est moi qui bouge !']
// What the river makes of a word when it goes through fifteen mouths.
const ORDRES = [
  [['La chaîne', 'Serrez ! Serrez ! Serrez !']],
  [['La chaîne', 'Serrez ! Serrez ! Ferrez !'], ['Tout au bout', 'Ferrez qui ?']],
  [['La chaîne', 'Ferrez ! Ferrez ! Cerises !'], ['Tout au bout', 'Qui a des cerises ?'], ['Sa voisine', 'Fais passer !']],
  [['La chaîne', 'Cerises ! Cerises ! Cerises !']],
]
// The first word of the evening comes back, by the wrong end.
const RETOURS = {
  eau: [['Tout au bout', 'Il paraît que l’eau arrive !'], ['La chaîne', 'On est au courant !']],
  colis: [['Tout au bout', 'Qui attend un colis ?'], ['La chaîne', 'Moi ! Toujours !']],
  arret: [['Tout au bout', 'Il faut arrêter !'], ['La chaîne', 'Surtout pas !']],
  siffle: [['Tout au bout', 'Il a sifflé quoi, au juste ?'], ['La chaîne', 'On ne sait pas. On siffle.']],
}
const POUR_RIEN = ['Pourquoi on serre ? — On nous l’a dit. — Ah.', 'Il n’y a rien ! — Justement, serrez, ça ne coûte pas plus.']
const OUVERTES = ['J’ai lâché ! Pardon ! J’ai cru que c’était ma main !', 'Revenez ! On n’avait pas fini !', 'On est combien, de ce côté ? — Assez pour avoir peur !']

// ---- The hero, last hand of the line
// His left hand is held, the right one looks for somebody. `k`: he leans out,
// −1 forwards, up the river, 1 backwards.
const BOUT = pose_(DEBOUT, {
  hanches: [0.03, 0.17, 0.02, -0.06, 0, 0.09], torse: [-0.08, -0.1, 0.1], tete: [0.04, -0.3, 0],
  g: [-0.62, 0.02, -0.02, -0.4, -0.8, 0.3, 0, 0.05, 0.9], d: [0.6, 0.42, -0.2, 0.5, -0.8, 0.2, 0.2, -0.15, 0],
  pg: [-0.3, 0, -0.04, 0.35, 0], pd: [0.3, 0, 0.03, -0.45, 0],
})
const BOUT_N = pose_(BOUT, {
  hanches: [0.08, 0.27, -0.2, -0.3, -0.2, 0.05], torse: [-0.36, -0.3, 0.06], tete: [0.34, -0.1, 0],
  g: [-0.6, 0.14, 0.24, -0.4, -0.8, 0.3, 0, 0.05, 1], d: [0.34, 0.26, -0.56, 0.6, -0.7, 0.2, 0.2, -0.1, 0],
  pg: [-0.26, 0.02, 0.18, 0.2, -0.3], pd: [0.24, 0, -0.34, -0.2, 0],
})
const BOUT_S = pose_(BOUT, {
  hanches: [0.06, 0.32, 0.22, 0.14, -0.35, 0.05], torse: [0.16, -0.42, 0.1], tete: [-0.1, -0.7, 0.1],
  g: [-0.58, 0.12, -0.24, -0.4, -0.8, 0.3, 0, 0.05, 1], d: [0.58, 0.2, 0.34, 0.6, -0.7, 0.4, 0.2, -0.1, 0],
  pg: [-0.26, 0, -0.26, 0.1, 0.2], pd: [0.3, 0, 0.26, -0.8, 0],
})
const penche = (k) => { const q = k < 0 ? BOUT_N : BOUT_S, m = min(1, abs(k)); return Float32Array.from(BOUT, (v, i) => v + (q[i] - v) * m) }
// He is the rope. The two others stand lower than he does, up to their belts.
const bas = (p, y, x) => pose_(p, { g: [-x, y, -0.04, -0.3, -1, 0.3, 0, 0.05, 1], d: [x, y, -0.04, 0.3, -1, 0.3, 0, 0.05, 1] })
const CORDE = bas(ECARTELE, 0.16, 0.7), CORDE_PLIE = bas(ECARTELE_PLIE, 0.3, 0.69)
// Down on his heels, on the water, to be at the height of an old man's face.
const ACCROUPI = pose_(DEBOUT, {
  hanches: [0, 0.5, 0.08, -0.22, 0, 0], torse: [-0.24, 0, 0], tete: [0.1, 0, 0],
  g: [-0.2, 0.0, -0.3, -0.9, -0.5, 0.3, 0, 0.2, 0.2], d: [0.12, 0.02, -0.5, 0.7, -0.8, 0.2, 0, 0, 0.8],
  pg: [-0.16, 0, -0.22, 0.16, 0], pd: [0.17, 0.05, 0.16, -0.2, -0.6],
})
// Held by the river and by a trunk: the arms over the bark, the rest behind.
const EMBARQUE = pose_(DEBOUT, {
  hanches: [0, 0.2, 0.42, -0.95, 0, 0.06], torse: [0.1, 0.12, 0], tete: [0.34, 0.5, 0],
  g: [-0.34, 0.62, -0.3, -1, 0.2, 0.3, -0.2, 0.3, 0.8], d: [0.34, 0.62, -0.3, 1, 0.2, 0.3, 0.2, 0.3, 0.8],
  pg: [-0.14, 0.3, 0.86, 0.05, -1], pd: [0.16, 0.42, 0.8, -0.1, -1.1], yeux: 0.4,
})
// ---- The others, when one sees them from close by
// Takeru, a rope around his belly, one leg in each camp.
const PIQUET = pose_(DEBOUT, {
  hanches: [-0.05, 0.15, 0.05, 0.08, 0, 0.08], torse: [0.03, 0.1, 0.05], tete: [-0.02, 0.25, 0],
  g: [-0.2, 0.06, -0.3, -0.9, -0.5, 0.3, -0.4, 0.3, 1], d: [0.24, 0.1, -0.28, 0.9, -0.5, 0.3, 0.4, 0.3, 1],
  pg: [-0.36, 0, -0.06, 0.55, 0], pd: [0.36, 0, 0.08, -0.5, 0],
})
const DROIT = pose_(DEBOUT, { hanches: [0, 0.06, 0.02, 0, 0.1, 0], torse: [-0.05, 0.05, 0], tete: [-0.02, 0.1, 0], pg: [-0.2, 0, -0.06, 0.2, 0], pd: [0.2, 0, 0.05, -0.25, 0] })
// Her hand goes out to the right; her eyes stay on the water.
const VOTRE_MAIN = pose_(DROIT, { hanches: [0.03, 0.07, 0.02, 0, -0.06, 0.04], torse: [-0.04, -0.08, 0.05], tete: [-0.02, 0.16, 0], d: [0.5, 0.2, -0.24, 0.5, -0.9, 0.2, 1.5, -0.1, 0] })
const A_DEMI = pose_(DROIT, { torse: [-0.1, 0.06, 0], tete: [-0.3, 0.16, 0], g: [-0.24, 0.2, -0.34, -0.8, -0.7, 0.2, -1.5, -0.1, 0.15] })
const TIENT_D = pose_(DROIT, { hanches: [0.05, 0.12, 0.03, -0.04, -0.12, 0.06], torse: [-0.08, -0.12, 0.08], d: [0.6, 0.3, -0.12, 0.4, -0.9, 0.3, 0, 0, 1], g: [-0.6, 0.24, -0.08, -0.4, -0.9, 0.3, 0, 0, 0.9], pg: [-0.3, 0, -0.1, 0.35, 0], pd: [0.3, 0, 0.1, -0.4, 0] })
const TIENT_G = pose_(DROIT, { hanches: [-0.05, 0.12, 0.03, -0.04, 0.12, -0.06], torse: [-0.08, 0.12, -0.08], g: [-0.6, 0.3, -0.12, -0.4, -0.9, 0.3, 0, 0, 1], d: [0.6, 0.24, -0.08, 0.4, -0.9, 0.3, 0, 0, 0.9], pg: [-0.3, 0, -0.1, 0.35, 0], pd: [0.3, 0, 0.1, -0.4, 0] })
// Jihei holds one hand in his, then his lamp above his head.
const VEILLE = pose_(DROIT, { hanches: [0, 0.03, 0, 0.02, 0, 0], torse: [0.02, 0, 0], tete: [0.24, 0, 0], d: [0.2, 0.5, -0.42, 0.7, -0.8, 0.2, 0, 0, 0.8], g: [-0.52, 0.5, -0.1, -0.8, -0.8, 0.1, 0, -0.1, 0.9] })

export default acte({ sur: 'La vallée · deux heures après', nom: 'La main de l’autre', heure: 2, gens: NOMMES }, (t, ctx) => {
  const { b, run, son } = t, rnd = t.hasard, vu = t.vu, encore = t.essai > 0, las = min(3, t.essai), page = vu && typeof document !== 'undefined'
  const dit = (cle) => (run.dits?.['chaine.' + cle] ?? 0) > 0, une = (cle) => !dit(cle) && !!t.pioche('chaine.' + cle, [true])
  // Whoever fell in the hole has already done the rest: he starts further on.
  const loin = encore && dit('trou'), L = monte(t, 'chaine', { maillons: loin ? 12 : encore ? 6 : 3, place: false }), { foule: F, amis } = L, N = F.nommes, H = heros(t), S = signes(t)
  L.eau.bas = L.eau.haut
  Object.assign(L.eau.dir, { x: V.x, z: V.z })
  const M = Object.assign(maillons(t, L, F.chaine), { tient: 3 + 0.5 * las, memoire: las > 0 }), eau = (x, z) => max(L.eau.surface(x, z), t.sol(x, z)), pointe = (p, h) => ({ x: p.x, y: eau(p.x, p.z) + h, z: p.z })
  // Heights of a shot are above the ground, and here the ground is under water.
  const flot = (s, e, h) => { const p = monde(s, e); return [p.x, eau(p.x, p.z) + h - t.sol(p.x, p.z), p.z] }
  let etape = 'film', T = 0, T2 = 0, tc = 0, garde = null, fini = null, rompu = 0, rentres = SUR_TALUS, cris = 0, tenues = 0, depuis = 9, agenda = [], vue = null

  // ---- Who is there from the start, and will be needed later
  for (const k of ['okatsu', 'magoichi']) if (!N[k]) { const p = monde(k === 'okatsu' ? -2.2 : -0.9, 3.4), f = F.nomme(k, p.x, p.z, CAP_NORD); decolore(t, f, 0.55), (f.sec = true) }
  const cache = (f) => Object.assign(f, { shown: false, etat: 'scene', sec: true, nage: false, tient: true, solide: false, but: null, regard: null })
  const vagues = Array.from({ length: 14 }, (_, i) => { const p = monde(6 + i, -24), f = soldat(t, i % 2, i * 3 + 40, p.x, p.z, 0, { kit: i % 4 === 1 ? 'lampe' : 'libre' }); decolore(t, f, 0.8); return cache(f) })
  // Whoever takes the hand of Jihei when he leaves.
  const relais = cache(soldat(t, 1, 71, monde(2, -24).x, monde(2, -24).z, 0, { kit: 'libre' }))
  decolore(t, relais, 0.8)
  // Those of the tree: they went up before the wave, and nobody told them how to
  // come down.
  const perches = Array.from({ length: 12 }, (_, i) => {
    const a = -0.4 + i * 1.02, r = 1.25 + 0.55 * (i % 3), p = { x: 62.4 + r * cos(a), z: 510.4 + r * sin(a) }, f = soldat(t, i % 2, i * 5 + 90, p.x, p.z, cap(p, { x: 62, z: 510 }), { kit: 'libre' })
    decolore(t, f, 0.8), cache(f), (f.shown = true)
    f.p.y = f.gy = max(t.sol(p.x, p.z), L.eau.surface(p.x, p.z) - 1.2 * f.scale), (f.hx = f.p.x), (f.hz = f.p.z)
    b.joue(f, 'agrippe', { fade: 0, tenir: true, vite: 0.7 + 0.4 * f.grain })
    return f
  })
  const places = placesTalus(t, 190).filter((p) => F.talus.every((f) => d(f.p, p) > 0.75))
  let rang = 0

  // ---- Takeru, who is the wall
  t.props.delete(amis.takeru), amis.takeru.clear()
  const Tk = (amis.takeru = double(t, TAKERU, 41.05, 505.3, CAP_NORD + 0.55))
  Tk.tient(PIQUET, { sec: true })
  const laisse = pose(t, filin, { x: 0, y: -50, z: 0 }, { r: 0.022 }), amarre = pose(t, filin, { x: 0, y: -50, z: 0 }, { r: 0.022 }), pieu = { x: 33.2, z: 503.4 }
  t.props.add({ update() {
    const c = cos(Tk.yaw), s = sin(Tk.yaw), ceinture = (k) => ({ x: Tk.x + c * 0.17 * k - s * 0.06, y: Tk.y + 0.98, z: Tk.z - s * 0.17 * k - c * 0.06 })
    if (M.n && etape !== 'perdu') laisse.tend?.(ceinture(1), M.main(0, -1))
    amarre.tend?.(ceinture(-1), { x: pieu.x, y: t.sol(pieu.x, pieu.z) + 0.12, z: pieu.z })
  }, clear() {} })
  const takeru = (texte, humeur = 'peur') => { Tk.humeur = humeur, Tk.entend('takeru', texte), t.crie('takeru', texte) }

  // ---- The two of them, when the camera is close: a body with fingers
  const O_ = double(t, ROLES.okatsu, N.okatsu.p.x, N.okatsu.p.z, CAP_NORD), Ma = double(t, ROLES.magoichi, N.magoichi.p.x, N.magoichi.p.z, CAP_NORD)
  O_.montre(false), Ma.montre(false)
  const paire = [[O_, N.okatsu], [Ma, N.magoichi]]
  const proches = (on) => { for (const [D, f] of paire) D.montre(on), (f.shown = !on) }

  // ================================================================ the end of the line
  const moi = { x: M.fin.x, y: 0, z: M.fin.z, yaw: CAP_NORD, v: 0 }
  let lean = 0, main_ = null, but = null, prend = 0
  const pieds = (p) => max(t.sol(p.x, p.z), L.eau.surface(p.x, p.z) - 0.05)
  H.d.porte = () => moi
  function tientBout() {
    H.prend(penche(0), true), (H.d.marche = false)
    H.d.prend('g', () => (M.n ? M.main(M.n - 1, 1) : null))
    H.d.prend('d', () => main_)
  }
  tientBout()
  // The picture turns the stick: up is where one looks.
  const monde_ = (i) => { const a = page && vue ? vue.cap : 0, x = i.x ?? 0, y = i.y ?? 0; return { x: cos(a) * x - sin(a) * y, z: -sin(a) * x - cos(a) * y } }
  function bout(dt, input) {
    const i = monde_(input ?? {}), k = clamp(i.x * V.x + i.z * V.z, -1, 1)
    lean += (k - lean) * (1 - exp(-dt * 7))
    M.penche = lean
    const f = M.fin
    moi.v = 0
    moi.x = f.x, (moi.z = f.z), (moi.y += (pieds(f) - moi.y) * (1 - exp(-dt * 14)))
    moi.yaw += tour(f.yaw - moi.yaw) * (1 - exp(-dt * 8))
    // Somebody within reach: the free hand goes there before he does.
    const p = passants.filter((q) => !q.pris).sort((p, q) => d(p, moi) - d(q, moi))[0], l = p ? d(p, moi) : 99
    main_ = prend > 0 && but ? { x: but.p.x, y: eau(but.p.x, but.p.z) + 0.25, z: but.p.z } : l < 2.1 ? { x: p.x, y: eau(p.x, p.z) + 0.3, z: p.z } : null
    prend -= dt
    H.d.tient(penche(lean * 0.95), { vite: 9 })
    H.d.humeur = crete && crete.avant < 3 && crete.avant > -0.5 ? 'peur' : 'calme'
    H.d.regarde(crete && crete.avant < 1.6 && crete.avant > -0.6 ? { ...monde(local(moi).s, -9), y: moi.y + 0.6 } : p && l < 14 ? { x: p.x, y: eau(p.x, p.z) + 0.2, z: p.z } : { x: 62, y: L.H + 2.6, z: 510 })
    t.pose(moi.x, moi.z, moi.yaw)
  }

  // ================================================================ who drifts by
  let passants = [], file = [], suivant = 1.2, rates = 0, prises = 0
  const libre = () => vagues.find((f) => !f.shown)
  function envoie(vite = 1) {
    const f = libre()
    if (!f) return
    // Where the line can reach: never quite the same place, and closer and closer
    // to the hand when it misses.
    const n = passants.length, s = local(moi).s + mix(-1.5, 0.15, wave(rang * 2.7 + prises * 1.3 + rates)) * (1 - 0.3 * min(2, rates)) - 0.2 * las, p = { f, s, e: -14 - 1.6 * n, v: (1.75 + 0.35 * wave(prises * 5.1)) * (1 - 0.09 * min(3, rates + las)) * vite, a: TAU_(rnd()), x: 0, z: 0, pris: false }
    Object.assign(f, { shown: true, main_: null }), b.joue(f, 'nage', { fade: 0, tenir: true, vite: 0.9 + 0.3 * rnd() })
    f.yaw = CAP_NORD + PI + 0.6 * (rnd() - 0.5)
    passants.push(p), place(p, 0)
  }
  const TAU_ = (k) => k * 2 * PI
  function place(p, dt) {
    const q = monde(p.s + 0.35 * sin(p.a + T * 0.9), p.e), f = p.f
    p.x = q.x, (p.z = q.z)
    const y = max(t.sol(q.x, q.z) + (-0.2), L.eau.surface(q.x, q.z) - 1.29 * f.scale) + 0.03 * sin(T * 2.3 + p.a)
    f.p.set(q.x, y, q.z), Object.assign(f, { gy: y, hx: q.x, hz: q.z, vx: 0, vz: 0, saut: 0 })
    f.yaw += tour(cap(f.p, moi) - f.yaw) * (1 - exp(-dt * 1.4))
  }
  function derive(dt) {
    for (const p of [...passants]) {
      const l = d(p, moi)
      p.e += p.v * dt * (1 + 0.5 * (crete ? exp(-((crete.avant / 0.8) ** 2)) : 0))
      // A stroke or two, for whoever sees a hand.
      if (l < 2.7 && !M.casse) { const m = local(moi), k = 0.95 * dt / (l || 1); p.s += (m.s - p.s) * k, (p.e += (m.e - p.e) * k) }
      place(p, dt)
      if (l < 1.32 && !M.casse && !M.trou && etape !== 'film') { passants.splice(passants.indexOf(p), 1), attrape(p.f); continue }
      if (p.e > 9.5) {
        passants.splice(passants.indexOf(p), 1), (p.f.shown = false), rates++
        if (etape === 'grandir' && rates % 2) { const l_ = t.pioche('chaine.rates', RATES); if (l_) t.dis([['Quelqu’un qui s’éloigne', l_]]) }
      }
    }
  }
  function attrape(f) {
    prises++, (rates = 0), (but = f), (prend = 0.5)
    son.plouf(1, 0.35), son.clochette?.(7), son.corde?.(196 + 14 * M.n, 0, 0.35)
    t.dust.souffle?.(f.p.x, eau(f.p.x, f.p.z) + 0.05, f.p.z, { n: 7, r: 0.5, size: 0.4, colour: 0xe4ece8, force: 1.3, life: 0.7, alpha: 0.45 })
    if (M.n < PLEIN) {
      M.ajoute(f)
      const l = t.parle ? null : t.pioche('chaine.prises', PRISES)
      if (l) t.dis(l.split(' — ').map((m, i) => [['Une main froide', 'Sa voisine', 'Une main froide'][i], m]))
      if (M.n === 8 && !M.gens.includes(N.okatsu)) t.apres(0.9, renfort)
    } else fais_passer(f, 1)
  }

  // ---- hand after hand, behind their backs
  const transit = []
  function fais_passer(f, k = 1, { vite = 1, fin = null, sens = -1 } = {}) {
    Object.assign(f, { shown: true, etat: 'scene', sec: true, solide: false, but: null, regard: null, main_: null })
    b.joue(f, 'soutenu', { fade: 0.3, tenir: true, vite: 0.8 + 0.4 * f.grain })
    transit.push({ f, k, vite, fin, sens, x: f.p.x, y: f.p.y, z: f.p.z, w: 0 })
  }
  function passent(dt) {
    for (const o of [...transit]) {
      const m = M.pts.length - 1, u = o.k * m, serre = crete && abs(crete.avant) < 1 ? 0.15 : 1
      // A push from each pair of hands, a wait before the next.
      o.k += (o.sens * o.vite * serre * (1.5 + 0.95 * sin(u * 2 * PI)) * dt) / max(1, m) * 1.35
      const q = M.long(clamp(o.k), ABRI + 0.06 * sin(u * PI)), f = o.f, w = doux(0, 1, (o.w += dt / 0.6)), x = mix(o.x, q.x, w), z = mix(o.z, q.z, w), y = max(t.sol(x, z), L.eau.surface(x, z) - 1.12 * f.scale)
      f.p.set(x, mix(o.y, y, w), z), Object.assign(f, { gy: f.p.y, hx: x, hz: z, vx: 0, vz: 0, saut: 0 })
      f.yaw += tour((o.sens < 0 ? q.yaw : q.yaw + PI) - f.yaw) * (1 - exp(-dt * 6))
      if (o.sens < 0 ? o.k > 0.02 : o.k < 0.985) continue
      transit.splice(transit.indexOf(o), 1)
      o.fin ? o.fin(f) : arrive(f)
    }
  }
  function arrive(f) {
    const p = places[rang++ % max(1, places.length)] ?? { x: 34, z: 508 }
    rentres = min(RENTRES, rentres + 3)
    b.libre(f)
    Object.assign(f, { etat: 'libre', solide: true, sec: true, tient: false, but: { x: p.x, z: p.z, pace: 1.7, stop: 0.3, arrive: (q) => b.assied(q, { doux: true }) } })
    son.clochette?.(9)
  }
  // Okatsu and Magoichi have not let go of each other since the first hand.
  function renfort() {
    if (M.gens.includes(N.okatsu) || etape !== 'grandir') return
    const fin = (f) => M.ajoute(f)
    fais_passer(N.okatsu, 0.02, { sens: 1, vite: 1.7, fin }), fais_passer(N.magoichi, -0.05, { sens: 1, vite: 1.7, fin })
    if (une('renfort')) t.dis([[ROLES.okatsu, 'Laissez passer. On va au milieu.'], [ROLES.magoichi, 'C’est elle qui tient. Moi, je suis tenu.']])
  }

  // ================================================================ the river leans
  let crete = null
  function lance(dans = 5.4) { crete = { avant: dans, fait: false, dur: dans }, son.crue?.(dans + 1, 0.5) }
  function pousse(dt) {
    const e = L.eau
    if (!crete) { e.pousse(0.12), (M.flot = 0.12); return }
    const c = crete, avant = (c.avant -= dt)
    // A ridge of white water, as long as the dark.
    const s0 = V.x * 42 + V.z * 506 - CRETE * avant, k = exp(-((avant / 0.62) ** 2))
    e.large = 4.2, (e.front = s0 + e.large * 0.8), (e.crete = 0.78 * doux(c.dur, c.dur - 1.2, avant) * (1 - doux(-1.6, -3.4, avant)))
    e.pousse(0.12 + 0.88 * k), (M.flot = 0.12 + 0.8 * k)
    // What tears off the top of it.
    if (avant > -2 && (c.mousse = (c.mousse ?? 0) - dt) < 0) {
      c.mousse = 0.07
      const p = monde(local(moi).s + 26 * (rnd() - 0.5), -CRETE * avant)
      t.dust.souffle?.(p.x, L.eau.surface(p.x, p.z) + 0.12, p.z, { n: 3, r: 0.9, size: 0.62, colour: 0xf2f6f2, force: 1.1, life: 0.8, alpha: 0.62 })
    }
    if (avant <= 0 && !c.fait) c.fait = true, choc()
    if (avant < -3.5) crete = null, (e.crete = 0), (e.front = 4000)
  }
  function choc() {
    t.secoue(0.4), son.plouf(2, 1), t.foule(0.45), t.apres(1.3, () => t.foule(0))
    for (const f of M.gens) if (rnd() < 0.7) t.dust.souffle?.(f.p.x, eau(f.p.x, f.p.z) + 0.1, f.p.z - 0.2, { n: 3, r: 0.4, size: 0.5, colour: 0xe4ece8, force: 1.6, life: 0.7, alpha: 0.5 })
    if (etape === 'corde') return
    const i = M.faible()
    if (i < 0) { tenues++, son.corde?.(98, 0, 0.9), son.houra?.(6, 0.35, 0.3, 4); return }
    rompu++, (run.ruptures = (run.ruptures ?? 0) + 1)
    // Fifteen people who have just seen what it costs listen a little longer.
    M.tient = 3 + 0.4 * rompu + 0.5 * las
    M.ouvre(i), son.craque?.(0.5, 4), t.secoue(0.6)
    if (rompu >= 3) { etape = 'cede', t.apres(1.7, () => perdre()); return }
    const l = t.pioche('chaine.ouvertes', OUVERTES)
    if (l) t.dis(l.split(' — ').map((m, k) => [k ? 'Une autre voix' : 'Une voix', m]))
    if (rompu === 1) t.apres(l ? 2.6 : 0.6, () => takeru('Penche-toi ! Ramène-les ! Ils n’ont que toi, de ce côté !'))
  }
  M.recolle = () => { son.corde?.(147, 0, 0.8), son.clochette?.(5), rompu === 1 && une('recolle') && t.dis([['Une voix', 'C’est vous ?'], ['Une autre voix', 'C’est moi. C’était déjà moi.']]) }
  // The order runs from one mouth to the next, and every other one is heard.
  M.passe = (i, j) => { if (j % 2 === 0) son.reponse?.('mot', -0.8 * clamp(j / 12), 2 + j * 0.9) }
  function crie() {
    if (depuis < 0.7) return
    depuis = 0
    M.crie(), son.sifflet?.(3), H.d.joue([[0, pose_(penche(lean), { tete: [-0.3, 0.35, 0], torse: [0.1, 0.2, 0.1] }), 24], [0.35, penche(lean), 10]], { fin: 0.5 })
    H.d.entend('hero', 'Serrez !'), t.crie('hero', 'Serrez !')
    if (!crete || crete.avant > 4.4 || crete.avant < 0) { const l = t.pioche('chaine.rien', POUR_RIEN); if (l) t.dis(l.split(' — ').map((m, k) => [k % 2 ? 'Une autre voix' : 'Une voix', m])); return }
    // It comes back a little more wrong each time; in the end that is the word.
    const c = cris++, suite = etape === 'tenir' && !dit('retour') && une('retour') ? RETOURS[run.cri] ?? RETOURS.eau : t.pioche('chaine.ordre' + min(c, 3), [ORDRES[min(c, 3)]])
    if (suite) t.apres(0.55, () => t.dis(suite)), run.cri === 'siffle' && etape === 'tenir' && [0.8, 1.1, 1.5].forEach((s) => t.apres(s, () => son.sifflet?.(3 + 5 * s)))
  }

  // ================================================================ where one looks from
  // Over the heads, along the line: the bank behind, the lamp of Kaede in front,
  // the river on the left. It stays outside of the leaves of the next tree.
  const oeil_ = { s: null, e: 0 }
  function oeil(dt) {
    const m = local(moi), q = 1 - exp(-dt * 1.7)
    if (oeil_.s === null) oeil_.s = m.s, (oeil_.e = m.e)
    oeil_.s += (m.s - oeil_.s) * q, (oeil_.e += (m.e * 0.35 - oeil_.e) * q)
    const s = oeil_.s, a = monde(s - 9.6, -2 + oeil_.e * 0.5), c = monde(s + 1.4, -2.9 + oeil_.e), y = L.H + NIVEAU
    const from = { x: a.x, y: max(y + 4.3, t.sol(a.x, a.z) + 3), z: a.z }, to = { x: c.x, y: y + 0.35, z: c.z }
    vue = { from, to, fov: 50, cap: atan2(from.x - to.x, from.z - to.z) }
    return vue
  }
  const anneau = S.pose({ kind: 1, x: 0, z: 0, w: 1.1, colour: [1, 0.86, 0.5], value: 1, force: 0 })
  function montre(dt) {
    const p = passants.filter((q) => !q.pris && q.e < 6).sort((a, c) => d(a, moi) - d(c, moi))[0]
    anneau.force += ((p && !M.casse ? 0.85 : 0) - anneau.force) * (1 - exp(-dt * 8))
    if (p) anneau.move(p.x, p.z), anneau.colour(d(p, moi) < 2.6 ? [1, 0.86, 0.5] : [0.8, 0.95, 1])
  }

  // ================================================================ 1. it grows
  function commence() {
    etape = 'grandir', (T = 0)
    proches(false), montreHero()
    L.souffle.actif = false
    // Eight times out of ten he meets the same people: it is a small war.
    if (une('ficelle')) {
      const [a, c] = M.gens
      t.dis([[ROLES[a.qui] ?? 'Une voix', 'Encore vous. Je tiens quoi, cette fois ?'], ...(c && ['chika', 'sakubei'].includes(c.qui) ? [[ROLES[c.qui], 'On se met à côté, on a les mêmes chaussettes.']] : [])])
    }
    agenda = (loin ? [9] : encore ? [12, 26, 40, 54] : [14, 28, 42, 56, 70]).map((q) => [q - 5.4, () => lance()])
    suivant = encore ? 0.4 : 3
  }
  const montreHero = () => { H.d.montre(true), tientBout() }
  function grandir(dt, input) {
    T += dt
    while (agenda.length && T >= agenda[0][0]) agenda.shift()[1]()
    // Nobody waits for the end of a list: the river goes on, and so do surges.
    if (!agenda.length && !crete && T > 12) agenda.push([T + 8, () => lance()])
    if ((suivant -= dt) < 0 && !M.casse) { suivant = M.n > 9 ? 4 : 4.8; if (passants.length < 2 && M.n + passants.length < PLEIN + 1) envoie() }
    if (M.n >= PLEIN && !crete && !M.casse && !M.gens.some((f) => f.vient)) return tenir()
    return joue(dt, input, {
      text: M.casse ? 'La chaîne s’est ouverte. Penche-toi contre le courant pour ramener le bout.'
        : crete && crete.avant < 4 && crete.avant > 0 ? 'Une crête arrive. Crie avant elle : l’ordre passe de bouche en bouche.'
        : M.n < 5 ? 'Penche-toi vers ceux qui passent. La chaîne te suit, avec du retard.' : 'Encore. Chaque main prise te rapproche de l’arbre.',
      meter: M.n / PLEIN,
    })
  }
  function joue(dt, input, plus) {
    depuis += dt
    const p = input.pressed && !t.choisit
    if (p) crie()
    pousse(dt), M.update(dt), bout(dt, input), derive(dt), passent(dt), montre(dt)
    son.nappe(0.42, 0.5 + 0.4 * (crete ? exp(-((crete.avant / 1.4) ** 2)) : 0))
    const vient = crete && crete.avant < 4.2 && crete.avant > 0
    t.ui.etat.touche = { text: 'Crier « Serrez ! »', garde: !!vient && !M.serre(0, max(0, crete.avant)) }
    t.ui.etat.troupe = [{ nom: 'Dans la chaîne', nombre: M.n + 2 }, ...(etape === 'tenir' ? [{ nom: 'Rentrés', nombre: rentres }] : []), ...(rompu ? [{ nom: 'Mains lâchées', nombre: rompu, valeur: rompu / 3, bas: rompu >= 2 }] : [])]
    const k = passants.find((q) => !q.pris)
    return { hold: true, view: oeil(dt), ...(k ? { target: { name: 'Quelqu’un', x: k.x, z: k.z } } : { target: { name: 'Kaede', x: 62, z: 510 } }), ...plus }
  }

  // ================================================================ 2. it holds
  function tenir() {
    etape = 'tenir', (T2 = 0), (suivant = 5)
    son.houra?.(8, 0.7, 0.5, 9)
    if (une('touche')) t.dis([['kaede', 'Vous en avez mis, du temps.'], ['hero', 'On a ramassé du monde.'], ['kaede', 'Je vois. Il y en a qui étaient fâchés, dans le tas.']])
    agenda = loin ? [[3, () => lance()], [12, barque_]]
      : encore ? [[2.6, () => lance()], [16, () => lance()], [25, barque_]]
      : [[4.6, () => lance()], [14.5, nuitDuGue], [27, () => lance()], [33.6, freres], [44, jihei], [49, barque_]]
    // Those of the tree first, one by one, and nobody asks who was first.
    perches.forEach((f, i) => t.apres(1.2 + 2.3 * i, () => { if (etape === 'tenir') fais_passer(f, 1) }))
    return enchaine_()
  }
  const enchaine_ = () => ({ hold: true, view: vue ?? garde })
  function nuitDuGue() {
    if (!une('gue')) return
    t.dis([
      [ROLES.okatsu, 'Au gué, on vous a attendus jusqu’au matin. C’était à vous de lancer la corde.'],
      [ROLES.magoichi, 'On l’avait, la corde. On attendait que vous criiez.'], [ROLES.okatsu, 'On a crié.'], [ROLES.magoichi, 'Il y avait du vent.'],
    ])
  }
  function freres() {
    if (!dit('gue') || !une('freres')) return
    t.dis([[ROLES.okatsu, 'Zenji. C’était mon frère.'], [ROLES.magoichi, 'Kesa. Elle avait sept ans. Elle n’aimait pas l’eau.']])
  }
  function tient(dt, input) {
    T2 += dt, (T += dt)
    // A film, a break or a sentence: the evening waits for them.
    while (agenda.length && T2 >= agenda[0][0]) {
      if (crete || M.casse) { T2 = agenda[0][0]; break }
      agenda.shift()[1]()
      if (t.film) return enchaine_()
    }
    if (bateau) return traverse(dt, input)
    if ((suivant -= dt) < 0 && !M.casse) { suivant = 5.2; if (passants.length < 1 && T2 < 40) envoie(1.05) }
    return joue(dt, input, { text: M.casse ? 'La chaîne s’est ouverte. Penche-toi pour ramener le bout.' : 'Tenez bon pendant qu’ils passent. Crie avant chaque crête.' })
  }

  // ---- Jihei. A night watchman, and somebody who calls.
  let lueur = null
  function jihei() {
    const J = N.jihei
    if (!J || !M.gens.includes(J) || !une('jihei')) return
    // The two beside him do not leave a hole: a third one was already there.
    relais.p.set(J.p.x + V.x * 0.9, J.p.y, J.p.z + V.z * 0.9), M.remplace(J, relais)
    M.penche = lean = 0
    passants.splice(0).forEach((p) => (p.f.shown = false))
    J.shown = false
    // Low, and turned towards him: half a step back to the hand behind.
    const A = { ...M.fin }, voisin = M.gens[M.n - 1].p, recul = 0.14 / (hypot(voisin.x - A.x, voisin.z - A.z) || 1)
    A.x += (voisin.x - A.x) * recul, A.z += (voisin.z - A.z) * recul
    const m = local(A), q = monde(m.s + 0.62, m.e - 0.86), D = double(t, ROLES.jihei, q.x, q.z, cap(q, A)), y = () => max(t.sol(q.x, q.z), L.eau.surface(q.x, q.z) - 1.18)
    const lampe = (lueur = t.lanterne({ sorte: 1, x: q.x, y: -50, z: q.z, taille: 0.55, feu: 0.8, force: 0.6, rang: 0.4 })), P = { x: q.x, z: q.z, v: 0, a: 0 }
    let nage = false
    D.humeur = 'calme'
    D.porte = () => ({ x: P.x, y: nage ? L.eau.surface(P.x, P.z) - 1.2 : y(), z: P.z, yaw: D.yaw, v: 0 })
    D.tient(VEILLE, { sec: true })
    const serre_ = { x: mix(A.x, q.x, 0.5), y: 0, z: mix(A.z, q.z, 0.5) }
    const main = () => ({ ...serre_, y: L.eau.surface(serre_.x, serre_.z) + 0.3 })
    D.prend('d', main)
    t.props.add({ update(dt) {
      if (nage) {
        P.v += (1.15 - P.v) * (1 - exp(-dt * 1.2)), (P.a += dt)
        P.x += P.v * 0.96 * dt, (P.z -= P.v * 0.28 * dt)
        J.p.set(P.x, L.eau.surface(P.x, P.z) - 1.29 * J.scale, P.z), Object.assign(J, { gy: J.p.y, hx: P.x, hz: P.z, vx: 0, vz: 0, saut: 0, yaw: atan2(-0.96, 0.28) })
        Object.assign(lampe, { x: P.x + 0.3, y: L.eau.surface(P.x, P.z) + 0.34 + 0.04 * sin(P.a * 4), z: P.z - 0.2 })
        // He stops being somebody and becomes a light, and the light goes on.
        if (P.a > 26) lampe.but = 0.5
        if (P.a > 48) lampe.but = 0, (J.shown = false)
      } else { const o = D.os('g'); Object.assign(lampe, { x: o.x, y: o.y - 0.26, z: o.z }) }
    }, clear() {} })
    const c1 = flot(m.s - 1.55, m.e - 2.35, 0.95), c2 = flot(m.s - 2.5, m.e - 1.1, 1.45), loin_ = flot(m.s + 12, m.e - 4, 0.6)
    H.d.joue_ || H.d.tient(ACCROUPI, { vite: 8 })
    H.d.prend('d', main)
    const a0 = moi.yaw
    moi.x = A.x, moi.z = A.z
    moi.yaw = cap(moi, q)
    H.d.regarde({ x: q.x, y: L.eau.surface(q.x, q.z) + 0.35, z: q.z })
    D.regarde({ x: loin_[0], y: L.H + 2, z: loin_[2] })
    t.apres(0.2, () => son.reponse?.('mot', 0.8, 24))
    t.plan([
      { de: flot(m.s + 0.25, m.e + 2.05, 1.05), vers: flot(m.s + 0.3, m.e - 0.5, 0.66), de2: flot(m.s + 0.3, m.e + 1.95, 1), fov: 37, s: 5, dit: [[0.7, ROLES.jihei, 'Il y a quelqu’un qui appelle. Je crois que c’est la dame aux radis.']], quand: [[3.5, () => D.regarde({ x: A.x, y: moi.y + 0.95, z: A.z })]] },
      { de: c1, vers: flot(m.s + 0.2, m.e - 0.3, 0.68), fov: 33, s: 2.5, dit: [[0.35, 'hero', 'Attends le jour.', { mood: 'peur' }]], quand: [[0.35, () => H.d.entend('hero', 'Attends le jour.')]] },
      { de: flot(m.s + 0.9, m.e + 1.2, 0.72), vers: flot(m.s + 0.58, m.e - 0.86, 0.36), de2: flot(m.s + 0.86, m.e + 1.05, 0.7), fov: 31, s: 4.6, dit: [[0.5, ROLES.jihei, 'Je suis veilleur de nuit. Le jour, je ne sers à rien.', { mood: 'joie' }]], quand: [[0.5, () => { D.humeur = 'joie', D.entend('Jihei', 'Je suis veilleur de nuit. Le jour, je ne sers à rien.') }]] },
      { de: c2, vers: flot(m.s + 3.5, m.e - 1.25, 0.6), de2: flot(m.s - 2.6, m.e - 1.15, 1.5), vers2: flot(m.s + 7.5, m.e - 3.4, 0.7), fov: 44, s: 6.4, quand: [
        [0, () => { nage = true, D.montre(false), (J.shown = true), (J.eteint = true), (J.etat = 'scene'), (J.main_ = null), b.joue(J, 'nage', { fade: 0, tenir: true, vite: 0.8 }), H.d.prend('d', null), son.plouf(3, 0.4), (moi.yaw = CAP_NORD - 0.9), H.d.tient(DROIT, { vite: 5 }), H.d.regarde({ x: loin_[0], y: L.H + 1.6, z: loin_[2] }) }],
        [3.6, () => son.reponse?.('mot', 0.9, 30)],
      ] },
    ], () => { H.d.tient(penche(0), { vite: 8 }), (moi.yaw = a0), tientBout() })
  }

  // ================================================================ 3. the boat, and the hole
  let bateau = null, trou = null, fil = null, billot = null
  const OUVRE = 9
  function barque_() {
    const s = local(M.gens[OUVRE - 1].p).s + PAS / 2
    bateau = { s, e: -21, v: 3.1, g: pose(t, barque, { x: 0, y: -50, z: 0 }, { seed: 5, teinte: 0x49606a, table: false }), lampe: t.lanterne({ sorte: 1, x: 0, y: -50, z: 0, taille: 0.7, feu: 1, force: 1, rang: 0.3 }), dit: 0 }
    passants.splice(0).forEach((p) => (p.f.shown = false))
    crete = null, (L.eau.crete = 0)
    if (!dit('barque')) une('barque')
    t.crie('Une voix', 'Une barque ! Elle vient sur nous !')
  }
  function vogue(dt) {
    const o = bateau
    if (!o || !o.g) return
    o.e += o.v * dt
    const p = monde(o.s + 0.25 * sin(o.e * 0.3), o.e), y = L.eau.surface(p.x, p.z)
    o.g.position.set(p.x, y - 0.03, p.z), o.g.rotation.set(0.04 * sin(o.e * 0.9), CAP_NORD + PI + 0.16 * sin(o.e * 0.4), 0.06 * sin(o.e * 0.7), 'YXZ')
    Object.assign(o.lampe, { x: p.x - V.x * 1.5, y: y + 0.62, z: p.z - V.z * 1.5 })
    if (o.e > 30) o.g.retire?.(), o.lampe.clear(), (o.g = null)
  }
  function traverse(dt, input) {
    const o = bateau
    vogue(dt)
    if (o.e > -11 && !o.dit) o.dit = 1, t.crie(ROLES.okatsu, 'Il n’y a personne dedans. Elle nous passe dessus !')
    if (o.e > -5.4 && o.dit === 1) o.dit = 2, M.bat(OUVRE, PAS), (M.trou.but = 2.9), (M.trou.vite = 2.6), t.crie(ROLES.magoichi, 'Ouvrez ! Ouvrez, je vous dis !')
    if (o.e > 1.6 && o.dit === 2) o.dit = 3, (M.trou.but = 4.3), (M.trou.vite = 1.5), son.craque?.(0.4, 6), son.plouf(4, 0.8), t.secoue(0.35)
    if (o.e > 4.6) return ouvert()
    const r = joue(dt, {}, { text: 'Une barque vide descend droit sur leurs mains.' })
    t.ui.etat.touche = null
    return r
  }
  const centre = () => { const a = M.gens[OUVRE - 1].p, c = M.gens[OUVRE].p; return { x: (a.x + c.x) / 2, z: (a.z + c.z) / 2 } }
  // He is the only one here who can run on that.
  function ouvert() {
    etape = 'court', (tc = 0), une('trou')
    anneau.force = 0
    H.d.prend('g', null), H.d.prend('d', null), H.lache()
    const c = centre(), p = monde(local(moi).s - 0.9, 1.5)
    L.souffle.actif = true, L.souffle.plein()
    t.pose(p.x, p.z, cap(p, c))
    takeru('Dans le trou ! Toi ! Cours, ils ne s’attraperont jamais !')
    t.ui.etat.touche = null, (vue = null)
    return { hold: false }
  }
  function court(dt, time, input) {
    tc += dt
    pousse(dt), M.update(dt), vogue(dt), passent(dt)
    // The river has time for it: nobody else has.
    M.trou.but = 4.3 + 0.05 * tc
    const c = centre(), h = t.hero(), l = d(h, c)
    anneau.move(c.x, c.z), (anneau.force = 0.9), anneau.colour([1, 0.86, 0.5])
    son.nappe(0.46, 0.7)
    if (tc > 6 && une('trou2')) takeru('Entre les deux ! Une main de chaque côté !')
    if (tc > 13) { perdre(); return enchaine_() }
    if (l < 1.7) return corde()
    return { hold: L.souffle.update(dt, time, input), text: 'Cours dans le trou, entre leurs mains.', target: { name: 'Le trou', x: c.x, z: c.z }, meter: clamp(tc / 13) }
  }

  // ---- One hand on each side, and everything pulls.
  const pris = { g: null, d: null }
  function corde() {
    etape = 'corde', (tc = 0), (fil = { tenu: 0, lache: false, retard: 0, coups: [5, 10], plie: 0 })
    anneau.force = 0, (t.ui.etat.troupe = [])
    proches(true)
    for (const [i, [D, f]] of paire.entries()) {
      D.porte = () => ({ x: f.p.x, y: f.p.y, z: f.p.z, yaw: CAP_NORD + (i ? 0.16 : -0.16), v: 0 })
      D.humeur = 'peur', D.tient(i ? TIENT_G : TIENT_D, { sec: true })
    }
    const h = t.hero(), c = centre()
    Object.assign(moi, { x: h.x, y: h.y ?? pieds(h), z: h.z, yaw: CAP_NORD, v: 0 })
    H.d.porte = () => moi, H.prend(CORDE, true), (H.d.marche = false)
    const point = (D, k) => () => { const q = (D === O_ ? N.okatsu : N.magoichi).p, l = d(q, moi) || 1, m = min(0.72, l * 0.5); return { x: moi.x + ((q.x - moi.x) / l) * m, y: moi.y + 0.93 - 0.05 * k, z: moi.z + ((q.z - moi.z) / l) * m } }
    pris.g = point(O_, 0), (pris.d = point(Ma, 1))
    H.d.prend('g', pris.g), H.d.prend('d', pris.d), O_.prend('d', pris.g), Ma.prend('g', pris.d)
    M.trou.but = 3, (M.trou.vite = 2.2)
    son.plouf(0, 0.7), son.corde?.(110, 0, 1), t.secoue(0.5)
    L.souffle.actif = true, (L.appui = () => true)
    crete = null
    vue = null
    return tientCorde(1 / 60, 0, { held: true })
  }
  function tientCorde(dt, time, input) {
    tc += dt
    const o = fil
    pousse(dt), M.update(dt), vogue(dt)
    const c = centre(), q = 1 - exp(-dt * 7)
    moi.x += (c.x - moi.x) * q, (moi.z += (c.z - moi.z) * q), (moi.y += (pieds(moi) - moi.y) * q)
    t.pose(moi.x, moi.z, moi.yaw)
    // Two surges: he folds, they fold, and each time they are a little closer.
    if (o.coups.length && !crete && tc > o.coups[0] - 4.2) lance(4.2), o.coups.shift(), (o.coup = (o.coup ?? 0) + 1)
    const k = crete ? exp(-((crete.avant / 0.75) ** 2)) : 0
    o.plie += (k - o.plie) * (1 - exp(-dt * 10))
    M.trou.but = (o.coup > 1 && tc > 10.6 ? 2.36 : tc > 5.8 ? 2.68 : 3) + 0.5 * k
    H.d.tient(Float32Array.from(CORDE, (v, i) => v + (CORDE_PLIE[i] - v) * o.plie), { vite: 13 })
    H.d.humeur = 'peur', H.d.halete = 0.03
    H.d.regarde(o.lache ? { x: billot.x, y: L.H + 1.6, z: billot.z } : tc < 2.4 || (tc > 6 && tc < 8) ? { x: N.magoichi.p.x, y: moi.y + 0.9, z: N.magoichi.p.z } : { ...monde(local(moi).s, -10), y: moi.y + 0.8 })
    O_.regarde({ x: N.magoichi.p.x, y: N.magoichi.p.y + 1.5, z: N.magoichi.p.z }), Ma.regarde({ x: N.okatsu.p.x, y: N.okatsu.p.y + 1.5, z: N.okatsu.p.z })
    L.souffle.update(dt, time, {}), (L.souffle.v = 0.3)
    son.nappe(0.5, 0.75 + 0.25 * k)
    if (tc > 1.2 && une('plus')) t.dis([[ROLES.magoichi, 'Plus près.'], [ROLES.okatsu, 'Je fais ce que je peux. Mon bras est là.'], [ROLES.magoichi, 'Je le vois.']])
    for (const [D, nom] of [[O_, 'Okatsu'], [Ma, 'Magoichi']]) if (dernierDit !== t.ui.etat.dit && t.ui.etat.dit?.nom === nom) D.entend(nom, t.ui.etat.dit.texte)
    // ---- the trunk
    if (tc > 11.2 && !billot) {
      const s = local(moi).s
      billot = { s: s + 0.1, e: local(moi).e - 14.5, v: 3.4, x: 0, z: 0, g: pose(t, tronc, { x: 0, y: -50, z: 0 }), lampe: t.lanterne({ sorte: 1, x: 0, y: -50, z: 0, taille: 0.6, feu: 1, force: 1.15, rang: 0.2 }), a: 0 }
    }
    if (billot) {
      const e = local(moi).e, avant = (e - 0.62 - billot.e) / billot.v
      if (billot.e < e - 0.62) billot.e = min(e - 0.62, billot.e + billot.v * dt)
      flotteBillot(dt)
      if (avant < 2.5 && !o.lache) o.lache = true, takeru('Le tronc ! Lâche ! Lâche !')
      if (avant <= 0.01) { if (!o.retard) son.bois?.(1, 1.4), t.secoue(0.7); o.retard += dt }
    }
    const tenu = !!input.held
    o.tenu = tenu ? 0 : o.tenu + dt
    if (o.lache) {
      // One has to let go. Whoever will not is let go of.
      if (o.tenu > 0.12) return part()
      if (o.retard > 3) { t.crie(ROLES.okatsu, 'Pardon.'); return part() }
    } else if (o.tenu > (tc < 2 ? 2 : 0.8) + 0.9 * las) { perdre(); return enchaine_() }
    t.ui.etat.touche = o.lache ? { text: 'Lâcher', garde: false } : { text: 'Tenir', garde: true }
    return { hold: true, view: visee(dt), text: o.lache ? 'Lâche le bouton. Lâche-les.' : 'Garde le doigt appuyé : c’est toi, la corde.', meter: clamp(1 - (M.trou.g - 1.3) / 3) }
  }
  let dernierDit = null
  function flotteBillot(dt) {
    const o = billot, p = monde(o.s, o.e), y = L.eau.surface(p.x, p.z)
    o.a += dt, (o.x = p.x), (o.z = p.z)
    o.g.position.set(p.x, y - 0.02 + 0.05 * sin(o.a * 2), p.z), o.g.rotation.set(0.25 * sin(o.a * 0.8), -atan2(U.z, U.x) + 0.12 * sin(o.a * 0.6), 0.04 * sin(o.a * 1.7), 'YXZ')
    Object.assign(o.lampe, { x: p.x + U.x * 1.3, y: y + 0.52, z: p.z + U.z * 1.3 })
  }
  // Their three faces first; then, from behind him, what is coming.
  const DEVANT = 0, DOS = 1
  let cote_ = DEVANT
  function visee() {
    const m = local(moi), y = L.eau.surface(moi.x, moi.z), dos = !!billot
    cote_ = dos ? DOS : DEVANT
    const a = dos ? monde(m.s - 1.5, m.e + 5) : monde(m.s - 1.1, m.e - 4.5), c = dos ? monde(m.s + 0.1, m.e - 3) : monde(m.s + 0.05, m.e)
    return { from: { x: a.x, y: y + (dos ? 2.05 : 1.35), z: a.z }, to: { x: c.x, y: y + (dos ? 0.5 : 0.62), z: c.z }, fov: dos ? 48 : 44 }
  }

  // ================================================================ 4. one lets go
  function part() {
    etape = 'part'
    t.ui.etat.touche = null, (L.appui = null), (L.souffle.actif = false)
    run.rentres = RENTRES
    H.d.prend('g', null), H.d.prend('d', null)
    const m = local(moi), o = billot, x0 = m.s
    // Whoever lets go in time is caught up by the trunk a moment later, and not
    // the other way round.
    o.e = clamp(o.e, m.e - 2.4, m.e - 0.55)
    H.d.tient(EMBARQUE, { vite: 15 })
    son.plouf(0, 1), son.bois?.(1, 1), son.glisse?.(0.5, 0.6)
    O_.prend('d', null), Ma.prend('g', null)
    O_.tient(TIENT_D, { vite: 9 }), Ma.tient(TIENT_G, { vite: 9 })
    M.trou.but = 2.3, (M.trou.vite = 1.4)
    crete = null, (L.eau.crete = 0)
    let v = 0.6, joints = false, t0 = 0, seul = m.e, pris_ = false
    const y0 = moi.y
    const milieu = () => { const a = N.okatsu.p, c = N.magoichi.p; return { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 + 1.27, z: (a.z + c.z) / 2 } }
    t.props.add({ update(dt) {
      if (etape !== 'part') return
      t0 += dt
      if (pris_) v = min(3.6, v + 2.4 * dt)
      else if ((seul += 0.8 * dt) <= o.e + 0.42) pris_ = true, (v = 1.6), son.bois?.(2, 0.9)
      o.e += (pris_ ? v : 3.4) * dt, (o.s += 0.18 * dt), flotteBillot(dt)
      const p = monde(m.s + (o.s - 0.15 - m.s) * min(1, t0 / 0.6), pris_ ? o.e + 0.42 : seul)
      Object.assign(moi, { x: p.x, z: p.z, y: y0 + (L.eau.surface(p.x, p.z) - 0.78 - y0) * min(1, t0 / 0.35), yaw: CAP_NORD + 0.2 * sin(t0) })
      if (joints) { const q = milieu(); O_.prend('d', () => ({ ...q, ...milieu() })), Ma.prend('g', () => ({ ...q, ...milieu() })) }
    }, clear() {} })
    // The hands: a frame that does not move. They come into it from the back, and
    // the one who was between them leaves through what is still open.
    const sm = DEPART + PAS * (OUVRE - 0.5), em = 0.42
    t.plan([
      { de: flot(x0 - 1.9, m.e + 6.4, 1.5), vers: flot(x0 + 0.1, m.e + 0.4, 0.55), de2: flot(x0 - 2, m.e + 7.4, 1.45), vers2: flot(x0 + 0.3, m.e + 3.2, 0.4), fov: 46, s: 2.7, dur: true },
      { de: flot(sm - 0.2, em - 2.75, 0.98), vers: flot(sm + 0.02, em, 0.72), de2: flot(sm - 0.14, em - 2.45, 0.96), vers2: flot(sm + 0.02, em, 0.66), fov: 34, fov2: 27, s: 6.2, quand: [
        [0, () => { M.trou.g = min(M.trou.g, 2.1), (M.trou.but = PAS), (M.trou.vite = 0.95), O_.regarde({ ...monde(sm, em + 9), y: L.H + 1.4 }), Ma.regarde({ ...monde(sm, em + 9), y: L.H + 1.4 }) }],
        [1.9, () => { joints = true }], [2.6, () => { son.corde?.(196, 0, 0.8), son.corde?.(294, 0.12, 0.5) }],
      ] },
      { de: flot(x0 + 0.6, 11, 1.1), vers: flot(x0 + 0.2, 2, 0.9), de2: flot(x0 + 1, 15.5, 0.9), fov: 44, s: 4.6, dur: true, quand: [[0, () => { M.trou.g = PAS }], [2.4, () => (noir = 1)]] },
    ], () => { t.voile = 1, (fini = 'gagne') })
    return enchaine()
  }
  // A curtain that comes down or goes up at the pace of a breath.
  let noir = null, voile = 0
  t.props.add({ update(dt) { if (noir === null) return; voile += clamp(noir - voile, -dt / 0.9, dt / 1.8), (t.voile = voile) }, clear() { t.voile = 0 } })

  // ================================================================ it did not hold
  function perdre() {
    if (etape === 'perdu') return
    etape = 'perdu'
    t.ui.etat.touche = null, (t.ui.etat.troupe = []), (anneau.force = 0)
    crete = null, (L.eau.crete = 0), (L.appui = null), (L.souffle.actif = false), L.souffle.plein()
    proches(false)
    for (const p of passants.splice(0)) p.f.shown = false
    transit.splice(0)
    laisse.visible = false
    // All of them on the bank, in the same order, and wet to the hair.
    const n = min(9, M.n), gens = M.gens.slice(0, n)
    for (const f of M.gens.slice(n)) f.shown = false
    gens.forEach((f, i) => {
      const p = monde(-4.6 + 0.86 * i, 1.7 + 0.35 * (i % 2))
      Object.assign(f, { shown: true, muet_: true }), f.p.set(p.x, 0, p.z), b.pose(f), (f.p.y = f.gy), (f.hx = p.x), (f.hz = p.z), (f.yaw = CAP_NORD + 0.5 + 0.5 * (wave(i) - 0.5))
      b.joue(f, 'essore', { fade: 0, tenir: true, vite: 0.8 + 0.5 * rnd() })
      t.apres(0.5 + 0.55 * i + 0.4 * rnd(), () => { b.joue(f, 'eternue', { fade: 0.1, puis: () => b.joue(f, 'essore', { fade: 0.2, tenir: true }) }), t.apres(0.7, () => son.souffle?.(0.4, 0.4)) })
    })
    const h = monde(-2.4, -0.2)
    Object.assign(moi, { x: h.x, y: t.sol(h.x, h.z), z: h.z, yaw: CAP_NORD + 0.8, v: 0 }), t.pose(h.x, h.z, moi.yaw)
    H.d.porte = () => moi, H.d.prend('g', null), H.d.prend('d', null), H.prend(DROIT, true), H.d.regarde({ x: Tk.x, y: Tk.y + 1.5, z: Tk.z })
    Tk.humeur = 'joie'
    const c = monde(-4.4, -3.6)
    ecarte(t, c, monde(-1.6, 0.8), 1.3, gens)
    t.plan([{ de: [c.x, 1.7, c.z], vers: [monde(-1.4, 0.6).x, 1.15, monde(-1.4, 0.6).z], de2: [c.x + 0.4, 1.65, c.z + 0.1], fov: 46, s: 5, dur: true, dit: [[1, 'takeru', ECHEC, { mood: 'joie' }]], quand: [[1, () => Tk.entend('takeru', ECHEC)]] }], () => { fini = 'perdu' })
  }
  const ECHEC = 'On recommence dans le même ordre. On commence à se connaître.'

  // ================================================================ D · the first hand
  function filmD() {
    etape = 'film'
    noir = null, (voile = 1), (t.voile = 1)
    H.d.montre(false), proches(true)
    N.rino_ = null
    // They stand in ten centimetres of water, side by side, and have never been
    // this close without something in their hands.
    const pO = monde(-1.9, 4.2), pM = monde(-0.45, 4.35), entre = () => { const a = O_.os('d', undefined, [0, -0.09, 0]), c = Ma.os('g', undefined, [0, -0.09, 0]); return { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, z: (a.z + c.z) / 2 } }
    O_.place(pO.x, pO.z, CAP_NORD - 0.12), Ma.place(pM.x, pM.z, CAP_NORD + 0.2)
    O_.tient(DROIT, { sec: true }), Ma.tient(DROIT, { sec: true }), (O_.humeur = 'calme'), (Ma.humeur = 'doute')
    O_.regarde({ ...monde(-3, -12), y: L.H + 1 }), Ma.regarde({ ...monde(1, -12), y: L.H + 1 })
    for (const p of [pO, pM, monde(-1.2, 2.6)]) vide(t, p, 1.5, [N.okatsu, N.magoichi, ...M.gens])
    const cT = { x: 38, z: 503 }
    ecarte(t, cT, Tk, 1.2, M.gens)
    const m0 = monde(-1.18, 4.28), point = { x: m0.x, y: t.sol(m0.x, m0.z) + 1.04, z: m0.z }
    const retour = ctx.save?.flags?.['liens.takeru.retour'], texte = retour ? 'La corde, moi, ça devient un métier.' : 'Je ne sais plus qui est de quel côté. Du coup, je prends tout le monde. C’est reposant.'
    for (let i = 0; i < 6; i++) t.apres(0.15 + 0.22 * i, () => son.ploc?.(1.5, 1))
    const H_ = (s, e, h) => { const p = monde(s, e); return [p.x, h, p.z] }
    const bulles = { de: [38, 1.6, 503], vers: [41, 1.2, 505.3], fov: 40, s: 1.5, sourd: 0.3, quand: [[1.4, () => (noir = 0)]] }
    t.plan([
      bulles,
      { de: [38, 1.6, 503], vers: [41, 1.2, 505.3], de2: [38.4, 1.55, 503.1], fov: 40, s: retour ? 5 : 7, dit: [[1.4, 'takeru', texte, { mood: retour ? 'joie' : 'calme' }]], quand: [[0, () => { noir = 0, (Tk.humeur = 'calme') }], [1.4, () => Tk.entend('takeru', texte)]] },
      { de: H_(-2.3, 1.75, 1.5), vers: H_(-1.85, 4.2, 1.38), de2: H_(-2.2, 1.85, 1.48), fov: 36, s: 3.4, quand: [[0.3, () => O_.tient(VOTRE_MAIN, { vite: 7 })], [0.9, () => O_.entend('Okatsu', 'Votre main.')]], dit: [[0.9, ROLES.okatsu, 'Votre main.']] },
      { de: H_(0.05, 1.75, 1.6), vers: H_(-0.5, 4.35, 1.42), de2: H_(-0.02, 1.85, 1.56), fov: 37, s: 3.3, quand: [[0.2, () => { Ma.tient(A_DEMI, { vite: 6 }), Ma.regarde({ x: pM.x - U.x * 0.4, y: point.y, z: pM.z - 0.4 }) }], [0.8, () => Ma.entend('Magoichi', 'Elle est sale.')]], dit: [[0.8, ROLES.magoichi, 'Elle est sale.']] },
      { de: H_(-2.3, 1.75, 1.5), vers: H_(-1.85, 4.2, 1.38), fov: 34, s: 2.9, quand: [[0.4, () => O_.entend('Okatsu', 'La mienne déteint.')]], dit: [[0.4, ROLES.okatsu, 'La mienne déteint.']] },
      { de: H_(-1.2, 2.55, 1.2), vers: [point.x, 1.03, point.z], de2: H_(-1.19, 2.75, 1.17), fov: 26, fov2: 23, s: 6, quand: [
        [0.5, () => { Ma.tient(TIENT_G, { vite: 5 }), O_.tient(TIENT_D, { vite: 5 }), O_.prend('d', point), Ma.prend('g', point) }],
        [1.7, () => { son.corde?.(147, 0, 0.6), encre(entre) }],
      ] },
      { de: [50, 7, 498], vers: H_(1.6, 0, 1.2), de2: [50.6, 7, 498.2], vers2: H_(9, 0, 0.8), fov: 46, s: 9.5, quand: [[0, () => { O_.prend('d', null), Ma.prend('g', null), proches(false), montreHero() }]] },
    ], commence)
  }
  // Blue on one side, red on the other, and between the fingers something brown.
  function encre(ou) {
    let k = 0
    t.props.add({ update(dt) {
      if ((k += dt) > 3.4 || (k * 9) % 1 > dt * 9) return
      const p = ou(), c = floor(k * 9) % 3
      t.dust.souffle?.(p.x + 0.03 * (c - 1), p.y - 0.05, p.z, { n: 1, r: 0.02, size: 0.06, colour: [0x2b3a78, 0x6b4038, 0xa84a2c][c], force: 0.12, life: 0.9, alpha: 0.75 })
    }, clear() {} })
  }

  // ================================================================
  if (encore) commence()
  else filmD()
  function etape_(dt, time, input) {
    if (fini === 'perdu') return { hold: true, view: garde, failed: ECHEC }
    if (fini) return { done: true, hold: true, view: garde }
    if (t.film) { const c = etape === 'part' || etape === 'tenir' ? 1 : 0; if (etape !== 'perdu') M.update(dt), etape === 'film' && bout(dt, {}); if (c) vogue(dt), passent(dt); return enchaine() }
    if (etape === 'grandir') return grandir(dt, input)
    if (etape === 'cede') { const r = joue(dt, { x: input.x, y: input.y }, { text: 'La chaîne s’ouvre de partout.' }); t.ui.etat.touche = null; return r }
    if (etape === 'tenir') return tient(dt, input)
    if (etape === 'court') return court(dt, time, input)
    if (etape === 'corde') return tientCorde(dt, time, input)
    return enchaine_()
  }
  return {
    get etat() {
      return {
        jeu: 'chaine', etape, n: M.n, T, T2, tc, bout: { x: moi.x, z: moi.z }, cap: page && vue ? vue.cap : 0, rompu, tenues, prises, casse: M.casse ? { k: M.casse.k, x: M.casse.dx, z: M.casse.dz } : null,
        passants: passants.filter((p) => p.e < 7).map((p) => ({ x: p.x, z: p.z })), poussee: crete && !crete.fait ? crete : null,
        court: etape === 'court' ? centre() : null, trou: etape === 'corde', lache: !!fil?.lache, ecart: M.trou?.g ?? 0,
      }
    },
    update(dt, time, input) {
      const r = etape_(dt, time, input)
      if (r?.view) garde = r.view
      return r
    },
    clear() {},
  }
})
