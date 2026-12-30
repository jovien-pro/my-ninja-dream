import { Group, Quaternion, Vector3 } from 'three'
import { Batch, CLOTH, V, WOOD, array, tint } from '../../../geo.js'
import { RONDE } from '../armee/lanternes.js'
import { echelle } from '../armee/siege.js'
import { FERME, GRAND, soufflet } from '../armee/soufflet.js'
import { parapluie } from '../armee/toile.js'
import { DEBOUT, double, pose } from '../double.js'
import { acte } from '../theatre.js'
import { visages } from '../visages.js'
import { EST, NORD, SUD, VILLES, armure, choix, habitant, monte } from './lieu.js'
import { ETAGE, echafaudage } from './objets.js'

// « Lâche ce parapluie ». Five cities learn at the same second that each of them
// was forced by somebody, and look at the other four. People fall on the levers
// of the great bellows, and five columns of sand go up. Held, the umbrella is
// open: it climbs in the sand and glides everywhere else. Let go, it is shut,
// and somebody falls. A bellows opens from below; it only closes from above.
const { min, max, abs, sin, cos, hypot, atan2, exp, sqrt, PI } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, k) => a + (b - a) * k, wrap = (a) => atan2(sin(a), cos(a)), pas = (k, dt) => 1 - exp(-k * dt)
const G = 13, MONTE = 6, PLANE = 9, PERD = 1.2, CHUTE = 17, RENVOI = 16, AIMANT = 4, HAUT = 22
const FLAMME = 90, DE_PLUS = 25, CENTRE = { x: 0, z: 169 }, TOIT = 12.2
// Where each city left its bellows, and where the copper mouth looks.
const LIEUX = [
  { id: 'suna', k: 0, x: -6, z: 164, vers: [1, 0] },
  { id: 'iwa', k: 1, x: -22, z: 160, vers: [0.35, 0.93] },
  { id: 'kumo', k: 2, x: -20, z: 179, vers: [0.98, 0.2] },
  { id: 'kiri', k: 3, x: 9, z: 178, vers: [-0.95, -0.3] },
  { id: 'ame', k: 4, x: 13, z: 160, vers: [-0.35, 0.93] },
]
const BOUCHE = -2.6, PLANCHE = 2.9
// Three breaths with the mallets, then they drink.
const BOUFFEE = 0.86, ARRET = 2.3, TOUR = 3 * BOUFFEE + ARRET
const maillets = (age) => { const a = age % TOUR; if (a > 3 * BOUFFEE) return 0.04; const b = a % BOUFFEE; return b < 0.56 ? 1 : 0.62 }

// ---- a body in the wind ------------------------------------------------------
// Hung under the open umbrella by both hands, legs behind.
const ACCROCHE = pose(DEBOUT, { hanches: [0, 0.02, 0.05, -0.12, 0, 0], torse: [0.06, 0.04, 0], tete: [0.12, 0, 0], d: [0.1, 0.9, -0.16, 0.9, -0.3, 0.2, 0, 0, 1], g: [-0.02, 0.84, -0.18, -0.9, -0.3, 0.2, 0, 0, 1], pg: [-0.12, 0.05, 0.2, 0.12, -0.75], pd: [0.12, 0.12, 0.34, -0.12, -0.85] })
const PORTE = pose(ACCROCHE, { hanches: [0, 0.0, 0.02, 0.06, 0, 0], torse: [0.12, -0.05, 0], tete: [0.3, 0, 0], pg: [-0.16, 0.16, 0.02, 0.2, -0.5], pd: [0.13, 0.02, 0.12, -0.15, -0.8] })
const PLANE_ = pose(ACCROCHE, { hanches: [0, 0.04, 0.2, -0.62, 0, 0], torse: [0.1, 0, 0], tete: [0.42, 0, 0], pg: [-0.13, 0.36, 0.72, 0.1, -1.1], pd: [0.12, 0.44, 0.8, -0.1, -1.15] })
// Shut: feet first, the shaft against the chest, looking at what comes.
const PIQUE = pose(DEBOUT, { hanches: [0, 0.03, 0.04, -0.05, 0, 0], torse: [-0.16, 0.05, 0], tete: [-0.36, 0, 0], d: [0.1, 0.42, -0.24, 0.8, -0.6, 0.2, 0, 0, 1], g: [-0.06, 0.26, -0.26, -0.8, -0.6, 0.2, 0, 0, 1], pg: [-0.09, 0.2, -0.14, 0.05, -0.1], pd: [0.09, 0.02, 0.04, -0.05, -0.7] })
const ECRASE = pose(DEBOUT, { hanches: [0, 0.44, 0.1, -0.5, 0, 0], torse: [-0.3, 0, 0], tete: [0.4, 0, 0], d: [0.24, 0.22, -0.36, 0.8, -0.6, 0.2, 0, 0, 1], g: [-0.3, -0.2, -0.34, -0.8, -0.2, 0.5, 0, -0.5, 0.1], pg: [-0.24, 0, -0.16, 0.35, 0], pd: [0.24, 0, 0.08, -0.35, 0] })
const RENVOYE = pose(DEBOUT, { hanches: [0, 0, 0, 0.3, 0, 0], torse: [0.24, 0, 0], tete: [0.1, 0, 0], d: [0.5, 0.3, -0.06, 0.7, -0.6, 0.3, 0, 0, 1], g: [-0.56, 0.42, 0, -0.7, -0.6, 0.3, 0, -0.2, 0], pg: [-0.2, 0.24, -0.1, 0.2, -0.5], pd: [0.18, 0.02, 0.16, -0.2, -0.9] })
const COURT = pose(DEBOUT, { torse: [-0.16, 0, 0], d: [0.2, 0.06, -0.24, 0.7, -0.7, 0.5, 0.2, 0.1, 1], jambes: 0 })
// People on a bar: before, and after.
const PESE = pose(DEBOUT, { hanches: [0, 0.3, 0.1, 0.12, 0, 0], torse: [-0.24, 0, 0], tete: [0.4, 0, 0], g: [-0.17, 0.16, -0.4, -0.8, 0.2, 0.5, 0, 0, 1], d: [0.17, 0.16, -0.4, 0.8, 0.2, 0.5, 0, 0, 1], pg: [-0.19, 0, -0.1, 0.2, 0], pd: [0.2, 0, 0.1, -0.24, 0] })
const PEND = [0, 1].map((k) => pose(DEBOUT, { hanches: [k ? 0.05 : -0.05, 0, 0.03, 0.04, k ? 0.1 : -0.1, k ? 0.06 : -0.06], torse: [0.02, 0, 0], tete: [-0.2, k ? 0.4 : -0.3, 0], g: [-0.2, 1.0, -0.02, -0.9, 0, 0.35, 0, 0, 1], d: [0.2, 1.0, -0.02, 0.9, 0, 0.35, 0, 0, 1], pg: [-0.12, k ? 0.02 : 0.15, k ? 0.16 : -0.1, 0.1, -0.65], pd: [0.12, k ? 0.16 : 0.03, k ? -0.12 : 0.15, -0.1, -0.7] }))
// For the films.
const CARNET = pose(DEBOUT, { torse: [-0.05, 0, 0], tete: [-0.3, 0, 0], g: [-0.1, 0.16, -0.34, -0.8, -0.6, 0.2, 0.5, 0.2, 0.5], d: [0.12, 0.17, -0.35, 0.8, -0.6, 0.2, -0.5, 0.2, 0.4] })
const BRAS = pose(DEBOUT, { torse: [-0.03, 0, 0], tete: [0.02, 0, 0], g: [0.12, 0.16, -0.24, -0.9, -0.5, 0.1, 0, 0, 0.5], d: [-0.12, 0.2, -0.27, 0.9, -0.5, 0.1, 0, 0, 0.5] })
const ACCUSE = pose(DEBOUT, { hanches: [0, 0.05, -0.04, -0.06, 0.2, 0], torse: [-0.1, 0.24, 0], tete: [0.05, -0.2, 0], d: [0.2, 0.42, -0.5, 0.8, -0.6, 0.1, 0, 0, 0.35], g: [-0.28, 0.02, -0.04, -0.6, -0.3, 0.7, 0, 0.1, 0.8], pd: [0.14, 0, -0.2, -0.1, 0] })
const PAGE = pose(DEBOUT, { torse: [-0.04, 0, 0], tete: [-0.24, 0, 0], g: [-0.13, 0.24, -0.34, -0.8, -0.6, 0.2, 0.4, 0.2, 0.5], d: [0.2, 0.36, -0.3, 0.9, -0.5, 0.2, 0, 0.1, 0.8] })
const MILIEU = pose(DEBOUT, { hanches: [0, 0.1, 0, -0.02, 0, 0], torse: [0.02, 0, 0], tete: [0.04, 0, 0], g: [-0.66, 0.36, -0.1, -0.5, -0.8, 0.3, 0, -0.95, 0], d: [0.66, 0.36, -0.1, 0.5, -0.8, 0.3, 0, -0.95, 0], pg: [-0.26, 0, -0.06, 0.3, 0], pd: [0.26, 0, 0.08, -0.3, 0] })
const LAMPE = pose(DEBOUT, { hanches: [0, 0.06, 0.02, -0.06, 0, 0], torse: [-0.14, 0, 0], tete: [-0.12, 0, 0], g: [-0.13, 0.18, -0.3, -0.9, -0.5, 0.2, 0.4, 0, 0.2], d: [0.14, 0.2, -0.3, 0.9, -0.5, 0.2, -0.4, 0, 0.2] })
const PENCHE = pose(DEBOUT, { hanches: [0, 0.08, -0.04, -0.3, 0, 0], torse: [-0.22, 0, 0], tete: [0.12, 0, 0], g: [-0.3, 0.44, -0.3, -0.9, -0.5, 0.1, 0, -0.4, 0], d: [0.3, 0.44, -0.3, 0.9, -0.5, 0.1, 0, -0.4, 0] })
const GENOU = pose(DEBOUT, { hanches: [0, 0.46, 0.04, -0.1, 0, 0], torse: [-0.2, 0, 0], tete: [0.24, 0, 0], g: [-0.2, -0.02, -0.34, -0.7, -0.5, 0.4, 0, -0.5, 0.1], d: [0.22, 0.12, -0.34, 0.7, -0.5, 0.4, 0, 0.1, 1], pg: [-0.15, 0, -0.24, 0.1, 0], pd: [0.16, 0.05, 0.36, -0.1, -0.9] })
const DONNE = pose(DEBOUT, { hanches: [0, 0.08, 0, -0.14, 0, 0], torse: [-0.2, 0.1, 0], tete: [-0.05, 0, 0], g: [-0.12, 0.2, -0.42, -0.8, -0.5, 0.2, 1.4, 0.2, 0.3], d: [0.16, 0.18, -0.44, 0.8, -0.5, 0.2, -1.4, 0.2, 0.3] })

export default acte({ heure: 2, sur: 'Au-dessus de la plaine, vingt et une heures dix', nom: 'Lâche ce parapluie' }, (t, ctx) => {
  const { b, army, run, son, vu } = t, h = t.hasard, mat = ctx.game?.celMat, verre = choix(ctx, 'suna'), pluie = choix(ctx, 'ame')
  const P = monte(t, { entailles: max(6, run.entailles ?? 14), planches: 10, droites: armure(ctx) ? 5 : 3 })
  P.bombe = 0.1
  const faits = (run.fermes ??= []), T = t.trombes({ pres: [5, 17] })
  let etape = run.soufflets ? 'jeu' : 'film', temps = 0, flamme = FLAMME + DE_PLUS * min(1, faits.length) + 12 * min(3, t.essai), auto = 0, lent = 0, silence = 0, noir = 0, fini = false, vent = 0, fixe = null, tenu_ = false, appris = run.soufflets ? 2 : 0, renfort = null, retombe = null
  // A place of the bellows, given in the metres of the machine.
  const lieu = (s, x, z) => ({ x: s.x + x * cos(s.yaw) + z * sin(s.yaw), z: s.z - x * sin(s.yaw) + z * cos(s.yaw) })
  const planche = (s, x, d) => { const a = mix(FERME, GRAND, s.ouvert), q = lieu(s, x, BOUCHE + d * cos(a) - 0.25 * sin(a)); q.y = s.y + 0.9 + 0.25 * cos(a) + d * sin(a); return q }

  // ---- the five of them ----------------------------------------------------------
  const E = echafaudage(t)
  E.monte(5, 1)
  const S = LIEUX.map((o) => {
    const l = hypot(...o.vers), s = { ...o, yaw: atan2(-o.vers[0] / l, -o.vers[1] / l), y: t.sol(o.x, o.z), ouvert: 1, vo: 0, bascule: 0, vb: 0, gens: [], age: 0, etat: 'attend', trou: o.id !== 'ame', touches: 0 }
    s.m = vu ? soufflet(ctx.root, mat, { teinte: [0xc98a3a, 0xb5653a, 0xd3a94e, 0x9c6b3c, 0xc77f52][o.k] }) : soufflet(null, null)
    s.m.g.position.set(s.x, s.y, s.z)
    s.m.g.rotation.y = s.yaw
    const c = lieu(s, 0, BOUCHE)
    s.col = T.pose({ ...c, r: 4, haut: HAUT })
    s.marque = t.marque({ kind: 1, ...lieu(s, 0, 0.2), w: AIMANT - 0.5, colour: [1, 0.78, 0.42], value: 1, force: 0 })
    return s
  }), par = Object.fromEntries(S.map((s) => [s.id, s]))
  par.kumo.col.penche = 0.42
  par.kumo.col.cap = 0.6
  par.iwa.col.rythme = maillets
  // Carts are carts: nobody walks through them.
  const ote = ctx.solids?.(S.map((s) => ({ ...lieu(s, 0, 0.2), w: 1.9, d: 3.3, h: 1.3, a: s.yaw })))
  t.props.add({ update() {}, clear() { ote?.(); for (const s of S) s.m.clear() } })

  // What they see by. Two lanterns on bent poles by each cart, and around the one
  // of Onami, twelve high ones: under the mist nothing else tells where it breathes.
  const feux = [], sol_ = []
  {
    const q = vu ? new Batch() : null, perche = (s, x, z, haut, de) => {
      const p = lieu(s, x, z), y = t.sol(p.x, p.z), a = atan2(p.x - s.x, p.z - s.z), bx = 0.34 * sin(a) * de, bz = 0.34 * cos(a) * de
      q?.pipe([V(p.x, y - 0.1, p.z), V(p.x, y + 0.62 * haut, p.z), V(p.x + 0.3 * bx, y + 0.94 * haut, p.z + 0.3 * bz), V(p.x + bx, y + haut, p.z + bz)], 0.03, 0x8f8a4a, WOOD, 6)
      q?.pipe([V(p.x + bx, y + haut, p.z + bz), V(p.x + bx, y + haut - 0.16, p.z + bz)], 0.008, 0x2a2220, CLOTH, 4)
      const l = t.lampes.pose({ sorte: RONDE, x: p.x + bx, y: y + haut - 0.45, z: p.z + bz, yaw: a, taille: 1, feu: 1, force: 1.35 })
      feux.push({ l, s, x: l.x, z: l.z, a, phase: 6 * h() })
    }
    for (const s of S) if (s.id === 'kiri') for (let i = 0; i < 12; i++) perche(s, 4.7 * sin((i / 12) * 2 * PI + 0.26), 0.2 + 5.1 * cos((i / 12) * 2 * PI + 0.26), 3.1 + 0.3 * (i % 3), 1)
    else for (const k of [-1, 1]) perche(s, 2.75 * k, 1.1, 2.7, -1)
    if (q) { const g = new Group(); q.mesh(g, mat), ctx.root.add(g), t.props.add({ update() {}, clear() { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) } }) }
    // And those on the grass, around the notebook.
    if (etape === 'film') for (const [x, z] of [[-1.9, 166.7], [2.15, 166.6], [-4.3, 170.2], [4.2, 170.4], [0.1, 172.1], [-2.6, 160.6], [2.9, 160.4]]) sol_.push(t.lampes.pose({ sorte: RONDE, x, y: t.sol(x, z) + 0.27, z, yaw: 6 * h(), taille: 1.1, feu: 1, force: 1.5 }))
  }
  function lueurs(dt) {
    for (const o of feux) {
      const { l, s } = o, vif = s.etat === 'ouvert' ? 1 : 0, ecart = vif * (s.id === 'kiri' ? 0.42 + 0.2 * sin(temps * 2.3 + o.phase) : 0.1 + 0.08 * sin(temps * 3 + o.phase))
      l.x += (o.x + ecart * sin(o.a) - l.x) * pas(5, dt), l.z += (o.z + ecart * cos(o.a) - l.z) * pas(5, dt)
      // The last breath of a bellows is for its own lanterns.
      l.but = s.etat === 'ferme' ? 0 : 1
    }
  }

  // ---- three hundred people --------------------------------------------------------
  // Ten on every beam, from everywhere: whoever was closest grabbed what they could.
  for (const s of S) for (let i = 0; i < 10; i++) {
    const f = habitant(t, (i * 3 + s.k) % 5, s.x, s.z, s.yaw, { kit: 'libre' })
    Object.assign(f, { etat: 'scene', solide: false, fige: 1e9 })
    s.gens.push({ f, i })
  }
  const CHEFS = [['iwa', visages.isokichi, 'Isokichi', 8], ['suna', visages.rihachi, 'Rihachi', 8], ['suna', 'gonza', 'gonza', 1], ['kumo', 'kumo.densuke', 'densuke', 8], ['kiri', 'kiri.oshima', 'oshima', 8], ['ame', 'ame.daigen', 'daigen', 8]]
  const D = {}, levres = {}
  for (const [id, qui, nom, i] of CHEFS) {
    const s = par[id], old = s.gens.find((g) => g.i === i), d = double(t, qui, CENTRE.x, CENTRE.z, NORD)
    b.renvoie(old.f)
    old.f = null, old.d = d
    D[nom] = d
    levres[nom] = d
    d.montre(etape !== 'film' || nom !== 'Rihachi')
  }
  t.props.add({ entend(who, text) { const o = levres[who]; if (o && (o.who.name ?? o.who) !== who) o.entend(o.who.name ?? o.who, text) } })

  // Those who fight. For the film they all sit around a notebook.
  const lutteurs = [], KIT = [['baton', 'baton', 'verre'], ['maillet', 'maillet', 'baton'], ['baton', 'faux'], ['rame', 'rame', 'baton'], ['baton', 'baton']]
  const NOMBRE = [46, 46, 46, 46, 14]
  const libre = (x, z) => S.every((s) => hypot(s.x - x, s.z - z) > 4.6) && hypot(x, z - CENTRE.z) > 2.9 && hypot(x, z - 164) > 2.2 && x > -27 && x < 17.5 && z > 148 && z < 186
  NOMBRE.forEach((n, k) => {
    const o = LIEUX[k], ox = mix(-4, o.x, 0.62), oz = mix(168, o.z, 0.62)
    for (let i = 0; i < n; i++) {
      let x = 0, z = 0, tour = 0
      do {
        const a = etape === 'film' ? PI * (0.12 + 1.76 * ((k + h()) / 5)) + PI : 2 * PI * h(), r = etape === 'film' ? 3.1 + 11 * sqrt(h()) : 9 * sqrt(h())
        x = etape === 'film' ? CENTRE.x + r * sin(a) * -1 : ox + r * sin(a)
        z = etape === 'film' ? CENTRE.z + r * cos(a) * -1 : oz + r * cos(a)
      } while (!libre(x, z) && tour++ < 30)
      const yaw = etape === 'film' ? atan2(-(CENTRE.x - x), -(CENTRE.z - z)) : 2 * PI * h()
      const f = habitant(t, k, x, z, yaw, { kit: i % 11 === 5 ? 'lampe' : KIT[k][(h() * KIT[k].length) | 0] })
      f.chez = { x: ox + 16 * (h() - 0.5), z: oz + 14 * (h() - 0.5) }
      if (etape === 'film') { f.fige = 1e9, f.solide = false; const r = hypot(x - CENTRE.x, z - CENTRE.z), u = h(); army.play(f, r < 6.5 && u < 0.7 || u < 0.28 ? 'dortAssis' in army.table && u < 0.02 ? 'dortAssis' : 'assis' : 'regarde', { fade: 0, at: h() }) }
      lutteurs.push(f)
    }
  })
  b.ardeur = 0.55
  b.aTerre = (f) => t.apres(4 + 6 * h(), () => f.etat === 'terre' && etape !== 'fini' && b.releve(f))
  function melee(elan = true) {
    for (const f of lutteurs) {
      f.fige = 0, f.solide = true, f.regard = null, f.tenue = null
      if (f.assise) continue
      b.libre(f)
      f.portee = 9
      f.attente = 0.4 + 1.6 * h()
      if (elan) b.charge(f, f.chez.x, f.chez.z)
      else f.etat = 'lutte'
    }
    t.foule(0.95)
    sol_.forEach((l, i) => i % 3 && t.apres(1 + 3 * h(), () => (l.but = 0)))
  }

  // Sixty umbrellas around the fifth, and eight people on top of it, who try not to weigh.
  const toiles = []
  {
    const s = par.ame, c = lieu(s, 0, -0.4)
    for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
      const x = 1.24 * (i + (j & 1) / 2) + 0.12 * (h() - 0.5), z = 1.07 * j + 0.12 * (h() - 0.5)
      if (hypot(x, z) > 6.2 || abs(x) < 2.35 && z > -3.2 && z < 7.4) continue
      const p = lieu(s, x, z - 0.4), f = habitant(t, 4, p.x, p.z, 2 * PI * h(), { kit: 'parapluie' })
      Object.assign(f, { etat: 'scene', solide: false, fige: 1e9 })
      army.play(f, 'ombrelle', { fade: 0, at: h() })
      toiles.push({ f, haut: 0 })
    }
    for (let i = 0; i < 8 && s.etat !== 'ferme'; i++) {
      const f = habitant(t, 4, c.x, c.z, s.yaw + (i % 2 ? 1 : -1) * (0.6 + 0.6 * h()), { kit: 'parapluie' })
      Object.assign(f, { etat: 'scene', solide: false, fige: 1e9 })
      army.play(f, 'ombrelle', { fade: 0, at: h() })
      toiles.push({ f, sur: true, x: i % 2 ? 0.62 : -0.62, d: 1.9 + 0.92 * (i >> 1), haut: 0 })
    }
  }
  function saute() {
    const s = par.ame
    s.trou = true
    toiles.filter((o) => o.sur).forEach((o, i) => t.apres(0.06 * i, () => {
      const p = lieu(s, (o.x > 0 ? 1 : -1) * (2.5 + 0.5 * h()), BOUCHE + o.d)
      o.saut = { t: 0, x: o.f.p.x, y: o.f.p.y, z: o.f.p.z, p }
    }))
    son.papier?.(0, 1)
    s.col.but = 1
    s.col.x = lieu(s, 0, BOUCHE).x
  }

  // ---- the hero under a tenth umbrella -----------------------------------------------
  const H = { x: 0, y: 0, z: 164, vx: 0, vy: 0, vz: 0, yaw: SUD, u: 0, envers: 0, tourne: 0, etat: 'film', depuis: 0, pose: DEBOUT, v: 0, poses: 0, penche: 0, roule: 0 }
  const moi = double(t, 'hero', H.x, H.z, SUD), pp = vu ? parapluie(ctx.root, mat) : null, lampe = t.lampes.pose({ x: H.x, y: -9, z: H.z, taille: 0.001, feu: 0, force: 1.2 })
  const O_ = new Vector3()
  let main = { x: 0, y: 1, z: 164 }, suivi = 0, pied = null
  H.y = t.sol(0, 164)
  moi.prend('d', () => main)
  const loin = () => H.etat === 'vol' || H.etat === 'renvoi' || H.etat === 'ecrase'
  moi.porte = (dt) => {
    // The hand and the umbrella first, then the body that hangs from them.
    const k = H.u, c = cos(H.yaw), s = sin(H.yaw), air = loin() ? 1 : 0, large = H.etat === 'renvoi' && k < 0.3
    const droite = large ? 0.5 : 0.09 + 0.1 * (1 - air), haut = large ? 1.36 : air ? mix(1.42, 1.84, k) : 1.04, devant = air ? 0.16 + 0.12 * H.penche + 0.06 * (1 - k) : 0.22
    main = { x: H.x + droite * c - devant * s, y: H.y + haut, z: H.z - droite * s - devant * c }
    if (pp) {
      pp.ouvert = k
      pp.envers = H.envers
      if (H.sans) {
        // In somebody else's hands: Kôsei turns it right side out, and folds it.
        const q = H.sans.os('d', O_), v = H.sans.yaw
        H.envers *= exp(-2.6 * dt), H.plie = min(1, (H.plie ?? 0) + 0.3 * dt)
        pp.ouvert = H.plie > 0.75 ? 1 - 4 * (H.plie - 0.75) : 1
        pp.envers = H.envers
        pp.g.position.set(q.x, q.y, q.z)
        pp.g.rotation.set(-0.9 + 0.25 * sin(6 * temps) * H.envers, v, 0.3, 'YXZ')
      } else pp.g.position.set(main.x, main.y, main.z), pp.g.rotation.set(-0.34 * H.penche * k - 0.1 * (1 - k) - 0.5 * H.envers, H.yaw + 0.5 * H.envers, -0.3 * H.roule * k, 'YXZ')
    }
    Object.assign(lampe, { x: main.x, y: main.y + 0.3, z: main.z, but: H.sans ? 0 : 0.35 + 0.65 * k })
    if ((suivi -= dt) < 0 && hypot(t.hero().x - H.x, t.hero().z - H.z) > 0.6) suivi = 0.25, t.pose(H.x, H.z, H.yaw)
    return { x: H.x, y: H.y, z: H.z, yaw: H.yaw, v: air ? 0 : H.v }
  }
  moi.marche = true
  t.props.add({ update() {}, clear() { pp?.clear(), lampe.clear() } })

  // ---- the lamp, twelve metres above the plain -------------------------------------------
  const Y = double(t, 'yorie', -14.2, 139.5, SUD), lampeY = t.lampes.pose({ sorte: RONDE, x: -14.1, y: 5 * ETAGE + 1.25, z: 139.85, taille: 1, feu: 1, force: 1.5, rang: 0.08 })
  Y.porte = () => ({ x: -14.2, z: 139.5, y: 5 * ETAGE + 0.08, yaw: SUD, v: 0 })
  Y.tient(LAMPE, { vite: 7 })
  levres.yorie = Y
  // On the roof of the gate, two people who can only watch.
  const TK = double(t, 'takeru', 1.9, 145.4, SUD), RN = double(t, 'rino', 3.1, 145.3, SUD)
  TK.porte = () => ({ x: 1.9, z: 145.4, y: TOIT, yaw: SUD, v: 0 })
  RN.porte = () => ({ x: 3.1, z: 145.3, y: TOIT, yaw: SUD, v: 0 })
  TK.tient(PENCHE, { vite: 8 })
  TK.regarde(H), RN.regarde(H)
  TK.humeur = 'peur'
  // Heita on a ladder that was made for the wall, with an excellent view.
  const HX = { x: 4.6, z: 142.9 }, HE = double(t, 'heita', HX.x, HX.z, SUD), ech = vu ? echelle(ctx.root, mat, { long: 5.6, lieux: [{ x: 0, y: 0, z: 0 }] }) : null
  if (ech) ech.position.set(HX.x, t.sol(HX.x, HX.z), HX.z + 1.0), (ech.rotation.x = -0.2), t.props.add({ update() {}, clear() { ech.removeFromParent(), ech.traverse?.((o) => o.geometry?.dispose()) } })
  HE.porte = () => ({ x: HX.x, z: HX.z + 0.1, y: t.sol(HX.x, HX.z) + 3.1, yaw: SUD, v: 0 })
  HE.tient(PENCHE, { vite: 7 })
  t.lampes.pose({ sorte: RONDE, x: HX.x - 0.62, y: t.sol(HX.x, HX.z) + 4.1, z: HX.z + 0.5, taille: 0.8, feu: 1, force: 1.1, rang: 0.3 })

  // ---- each bellows, its beam, and the people who hold on to it ----------------------------
  const Q = {}
  function machines(dt) {
    for (const s of S) {
      s.age += dt
      // It breathes while it is open; when somebody falls on it, it does not.
      const souffle = s.col.rythme ? s.col.souffle : 0.9 + 0.1 * sin(s.age * 2.1 + s.k)
      const but = s.etat === 'ouvert' ? 0.8 + 0.2 * (1 - 0.6 * souffle) : s.etat === 'attend' ? 0.12 : 0
      const w = s.etat === 'ferme' ? 17 : 6
      s.vo += (w * w * (but - s.ouvert) - 2 * 0.8 * w * s.vo) * dt
      s.ouvert = clamp(s.ouvert + s.vo * dt)
      const bb = s.etat === 'ferme' && s.age > 0.1 ? 1 : 0
      s.vb += (90 * (bb - s.bascule) - 2 * 0.34 * 9.5 * s.vb) * dt
      s.bascule = clamp(s.bascule + s.vb * dt, 0, 1.18)
      s.m.ouvert = s.ouvert
      s.m.bascule = s.bascule
      const haut = s.etat === 'ferme' && s.bascule > 0.35
      for (const g of s.gens) {
        const p = s.m.poignees[g.i], q = lieu(s, p.x, p.z + (haut ? 0 : 0.34))
        if (g.d) {
          if (etape === 'film' && !g.monte) continue
          const d = g.d, y = t.sol(q.x, q.z), a = 0.05 * sin(temps * 1.9 + g.i), barre = s.y + p.y
          d.porte = () => ({ x: q.x + (haut ? a : 0), z: q.z, y: haut ? barre - 1.98 * (d.scale ?? 1) : y, yaw: s.yaw, v: 0 })
          d.tient(haut ? PEND[(temps * 1.1 + g.i * 0.37) % 2 | 0] : PESE, { vite: haut ? 5 : 12 })
          for (const [c, k] of [['g', -1], ['d', 1]]) d.prend(c, () => { const w = lieu(s, p.x + 0.17 * k, p.z); return { x: w.x, y: s.y + s.m.poignees[g.i].y, z: w.z } })
          d.humeur = haut ? 'peur' : 'colère'
          continue
        }
        const f = g.f
        f.p.x = q.x, f.p.z = q.z, f.yaw = s.yaw
        b.pose(f)
        f.saut = haut ? max(0, s.y + p.y - 1.98 * f.scale - f.gy) : 0
        army.play(f, haut ? 'pend' : 'pese', { fade: haut ? 0.12 : 0.3, at: (g.i * 0.31) % 1, speed: haut ? 0.8 + 0.4 * f.grain : s.etat === 'ouvert' ? 1 : 0.5 })
      }
      const m = s.id !== 'kiri' && s.etat === 'ouvert' && etape === 'jeu' ? 0.55 + 0.3 * sin(temps * 3 + s.k) : 0
      s.marque.force += (m - s.marque.force) * pas(4, dt)
    }
    // The needle turns, unless somebody lights it from below.
    if (!par.kumo.fixe) par.kumo.col.cap = wrap(par.kumo.col.cap + 0.34 * dt)
    // Under the mist, only high lanterns, and the gap between them.
    const k = par.kiri
    if (k.etat === 'ouvert' && (k.brume = (k.brume ?? 0) - dt) < 0) k.brume = 0.3, t.dust.voile?.(k.x, 0.2, k.z, 9.5, { n: 7, size: 4.6, colour: 0xa9b8bd, life: 6.5, alpha: 0.34 })
    for (const o of toiles) {
      const { f } = o
      if (o.saut) {
        const j = o.saut, u = min(1, (j.t += dt / 0.75))
        f.p.x = mix(j.x, j.p.x, u), f.p.z = mix(j.z, j.p.z, u)
        b.pose(f)
        f.saut = max(0, mix(j.y, f.gy, u) + 1.1 * sin(PI * u) - f.gy)
        if (u >= 1) o.saut = null, o.sur = false, f.saut = 0
      } else if (o.sur) {
        const q = planche(par.ame, o.x, o.d)
        f.p.x = q.x, f.p.z = q.z
        b.pose(f)
        f.saut = max(0, q.y - f.gy)
      }
      o.haut = f.p.y + 2.14 * f.scale
    }
  }
  function ouvre(s) {
    s.etat = 'ouvert'
    s.age = 0
    if (s.trou) s.col.but = s.id === 'kiri' ? 0.3 : 1
    son.craque?.(0.8, 6)
    son.souffle(2.2, 0.8)
    const c = lieu(s, 0, BOUCHE)
    t.dust.souffle?.(c.x, s.y + 0.3, c.z, { n: 26, r: 1.6, size: 1.9, colour: 0xc9a873, force: 5, life: 2.4, alpha: 0.42 })
  }

  // ---- somebody falls on it ------------------------------------------------------------------
  function ferme(s) {
    s.etat = 'ferme'
    s.age = 0
    s.col.but = 0
    faits.push(s.id)
    flamme = min(FLAMME + DE_PLUS, flamme + DE_PLUS)
    lent = 0.42
    H.etat = 'ecrase', H.depuis = 0, H.sur = s
    son.impact?.(1), son.souffle(1.6, 1), son.craque?.(1.2, 2)
    t.secoue(0.9)
    const c = lieu(s, 0, BOUCHE)
    t.dust.souffle?.(H.x, H.y, H.z, { n: 18, r: 1.4, size: 1.1, colour: 0xc9a873, force: 4.4, life: 1.2 })
    t.apres(0.18, () => { t.dust.souffle?.(c.x, s.y + 0.4, c.z, { n: 30, r: 1.2, size: 2.2, colour: 0xd2b27c, force: 7, life: 2, alpha: 0.5 }); son.haleine?.(1) })
    const n = faits.length
    // They stay up there, all cities mixed, and there is nobody left to hit.
    if (n === 5) return void t.apres(0.05, () => (t.tais(), etape = 'retombe', retombe = 0))
    if (n === 3 && !renfort) t.apres(5.5, secours)
    const suite = SUITES[s.id]
    silence = temps + 2.6
    t.apres(1.3, () => { if (etape === 'jeu') t.dis(n === 1 ? SUITES.premier : suite), (silence = temps + 9) })
  }
  function trampoline(s) {
    H.etat = 'ecrase', H.depuis = 0.1, H.sur = s, H.petit = true
    s.vb += 5
    son.bois?.(2, 0.8), son.haleine?.(0.6)
    parle('encore', ENCORE, 4)
  }

  // ---- the lines nobody asked for ---------------------------------------------------------------
  function parle(cle, list, delai = 6) {
    if (temps < silence || etape !== 'jeu' || t.parle) return false
    const l = t.pioche('soufflets.' + cle, list)
    if (!l) return false
    silence = temps + delai
    Array.isArray(l[0]) ? t.dis(l) : t.crie(...l)
    return true
  }
  function secours() {
    if (etape !== 'jeu') return
    renfort = { quoi: verre ?? 'bille', t: 0, reste: 3 }
    silence = temps + 8
    if (verre === 'foule') {
      const gens = []
      for (let i = 0; i < 11; i++) {
        const f = habitant(t, 0, -13 + 2.1 * i, 199 + 2 * h(), NORD, { kit: 'verre' })
        Object.assign(f, { etat: 'rang', camp: 9 })
        f.but = { x: -10 + 1.55 * i, z: 185.5 + 0.5 * (i % 2), pace: 2.6, yaw: NORD, stop: 0.1 }
        gens.push(f)
      }
      for (let i = 0; i < 9; i++) t.apres(1.2 + 0.22 * i, () => { t.lampes.pose({ sorte: RONDE, x: -9.4 + 1.9 * i, y: 0.6, z: 187.4, taille: 1.5, feu: 0.1, force: 1.5 }).but = 1; son.allume?.() })
      t.dis([['neri', 'Deux cuissons, pas une de plus ! Souffle, espèce de vitre molle, souffle !', { mood: 'colère' }], ['tobio', 'On est quatre cent douze derrière !', { mood: 'ruse' }], ['neri', 'On est treize.']])
      flamme = min(FLAMME + DE_PLUS + 10, flamme + 30)
      par.kumo.fixe = true
      par.iwa.col.rythme = (age) => (age % 5.4 > 2.6 ? 0.04 : 1)
    } else if (verre === 'familles') {
      // The banner with the sewn mouth, held flat by eight people who run under whoever falls.
      const toile = new Group(), x0 = -4, z0 = 186
      if (vu) {
        const q = new Batch(), n = 10
        q.skin(array(n + 1, (j) => array(n + 1, (i) => { const x = 3.4 * (i / n - 0.5), z = 3.4 * (j / n - 0.5); return V(x, -0.42 * (1 - (x / 1.7) ** 2) * (1 - (z / 1.7) ** 2) + 0.02 * sin(i * 2.4 + j), z) })), (i, j) => (j === 5 && i > 2 && i < 8 ? 0x7b2f2a : j < 1 || j > 8 ? 0x8a6a3c : tint(0xd8bf8e, 0.94 + 0.08 * ((i * 7 + j * 3) % 5) / 4)), CLOTH, true, false)
        for (let i = 0; i < 6; i++) q.pipe([V(-0.85 + 0.34 * i, -0.36, -0.13), V(-0.85 + 0.34 * i, -0.36, 0.13)], 0.014, 0x3a2420, CLOTH, 5)
        q.mesh(toile, mat)
        ctx.root.add(toile)
        t.props.add({ update() {}, clear() { toile.removeFromParent(), toile.traverse((o) => o.geometry?.dispose()) } })
      }
      const gens = array(8, (i) => { const f = habitant(t, 0, x0, z0, 0, { kit: 'libre' }); Object.assign(f, { etat: 'scene', solide: false, fige: 1e9 }); return f })
      Object.assign(renfort, { toile, gens, x: x0, z: z0, creux: 0 })
      t.dis([['kanbei', 'Pardonnez-moi, je verse d’abord. Ils ont eu soif avant nous.', { mood: 'peine' }], ['kanbei', 'Voilà. Tendez la bannière. À plat. Quelqu’un tombe, là-haut.']])
      flamme = min(FLAMME + DE_PLUS + 10, flamme + 12)
      renfort.calme = 4
    } else {
      renfort.lueur = t.lampes.pose({ sorte: RONDE, x: 0, y: -9, z: 170, taille: 0.16, feu: 1, force: 0.9 })
      t.dis([['Rihachi', 'Cette bille-là sonne avant le coup. C’est de chez nous. Qui l’a apportée ?', { mood: 'doute' }]])
    }
  }
  function aide(dt) {
    const r = renfort
    if (!r) return
    r.t += dt
    if (r.toile) {
      const l = hypot(H.x - r.x, H.z - r.z), v = min(l, 5.4 * dt), k = l > 0.05 ? v / l : 0, avance = v / max(dt, 1e-3)
      if (r.reste > 0) r.x += (clamp(H.x, -27, 17) - r.x) * k, r.z += (clamp(H.z, 148, 187) - r.z) * k
      r.creux *= exp(-5 * dt)
      const y = t.sol(r.x, r.z)
      r.toile.position.set(r.x, y + 1.02 - 0.5 * r.creux, r.z)
      r.gens.forEach((f, i) => {
        const a = (i / 8) * 2 * PI + PI / 8, x = r.x + 2.05 * sin(a), z = r.z + 2.05 * cos(a)
        f.p.x = x, f.p.z = z, f.yaw = atan2(x - r.x, z - r.z)
        b.pose(f)
        f.pas = avance
        army.play(f, avance > 0.5 ? 'serrePas' : 'serre', { fade: 0.2, speed: 1 + 0.4 * avance })
      })
      if (r.calme > 0) r.calme -= dt
    }
    if (r.lueur) {
      const s = S.find((s) => s.etat === 'ouvert' && s.col.rythme) ?? S.find((s) => s.etat === 'ouvert')
      if (s) { const a = temps * 1.6, y = 7 + 4 * sin(temps * 0.7), q = s.col.axe(y, Q); Object.assign(r.lueur, { x: q.x + q.r * sin(a), y, z: q.z + q.r * cos(a) }) }
      const p = par.iwa
      if (p.etat === 'ouvert') { const a = p.col.age % TOUR; if (a > TOUR - 1 && !r.sonne) r.sonne = true, son.clochette?.(4); if (a < 1) r.sonne = false }
    }
  }

  // ---- the flight itself ---------------------------------------------------------------------------
  let cy = 2.2, chute = 0
  const etouffe = () => (renfort?.calme > 0 ? 0.15 : 1)
  function vole(dt, i) {
    const l = max(1, hypot(i.x, i.y)), ix = i.x / l, iy = i.y / l, dx = cos(cy) * ix - sin(cy) * iy, dz = -sin(cy) * ix - cos(cy) * iy
    H.depuis += dt
    if (auto > 0) auto -= dt
    const tenu = (auto > 0 || i.held) && !(H.etat === 'renvoi' && H.vy > 5.5)
    if (H.etat === 'ecrase') {
      const s = H.sur, p = planche(s, 0, PLANCHE), k = pas(18, dt)
      H.x += (p.x - H.x) * k, H.z += (p.z - H.z) * k
      H.y = min(H.y, p.y) + (p.y - min(H.y, p.y)) * pas(26, dt)
      H.vx = H.vz = 0
      H.u *= exp(-20 * dt)
      if (H.depuis > 0.32) {
        const haut = H.petit ? 9 : RENVOI
        H.vy = sqrt(2 * G * max(2, haut - H.y))
        H.etat = 'renvoi', H.depuis = 0, H.petit = false
        son.souffle(0.9, 1), son.volee?.(0.6)
      }
      return
    }
    let L = 0, C = null
    for (const s of S) { const q = s.col.dedans(H); if (q > L) L = q, C = s }
    L *= etouffe()
    H.L = L
    const q = C?.col.axe(H.y, Q), pousse = C?.id === 'iwa' && C.col.souffle > 0.5
    if (tenu) {
      const plafond = C ? clamp((C.col.y + HAUT - H.y) / 3.5) : 1, but = L > 0.05 ? MONTE * L * (pousse ? 1.45 : 1) * plafond : -PERD
      H.vy += (but - H.vy) * pas(H.vy < but ? 2.9 : 2.2, dt)
      const v = L > 0.3 ? 5.2 : PLANE
      let bx = dx * v, bz = dz * v
      if (L > 0.3 && q) {
        // The sand turns, and brings back to its middle whoever does not insist.
        const ax = H.x - q.x, az = H.z - q.z
        bx += -az * 0.42 - ax * 0.5 * (1 - 0.7 * min(1, l > 1 || hypot(ix, iy))), bz += ax * 0.42 - az * 0.5 * (1 - 0.7 * min(1, hypot(ix, iy)))
      }
      H.vx += (bx - H.vx) * pas(1.9, dt), H.vz += (bz - H.vz) * pas(1.9, dt)
    } else {
      // Whoever comes down fast enough goes through the last metres of a puff.
      if (pousse && L > 0.4 && H.vy < 4 && !(H.vy < -8 && H.y < C.y + 7)) H.vy += (5 - H.vy) * pas(4.5, dt)
      else H.vy = max(-CHUTE, H.vy - G * (1 - 0.3 * L) * dt)
      H.vx += (dx * 4 - H.vx) * pas(1.1, dt), H.vz += (dz * 4 - H.vz) * pas(1.1, dt)
      // Falling, four metres around a bellows, one falls on the bellows.
      if (H.vy < -1) for (const s of S) if (s.etat !== 'attend') {
        const p = planche(s, 0, PLANCHE), d = hypot(p.x - H.x, p.z - H.z), r = s.etat === 'ferme' ? 1.7 : s.id === 'kiri' ? 2.7 : AIMANT
        if (d < r && H.y > p.y - 0.3 && (s.trou || s.etat === 'ferme')) { const k = pas(clamp(22 / max(1.2, H.y - p.y), 3, 13), dt); H.x += (p.x - H.x) * k, H.z += (p.z - H.z) * k; H.vx *= exp(-4 * dt), H.vz *= exp(-4 * dt) }
      }
    }
    const avant = H.y
    H.x += H.vx * dt, H.y += H.vy * dt, H.z += H.vz * dt
    H.x = clamp(H.x, -26, 16.4), H.z = clamp(H.z, 148.5, 181.6)
    if (H.etat === 'renvoi' && H.vy < 3) H.etat = 'vol'
    const u = H.u
    H.u += ((tenu ? 1 : 0) - H.u) * pas(tenu ? 14 : 18, dt)
    if (u < 0.5 && H.u >= 0.5) son.toile?.(1), H.vy < -6 && t.secoue(0.22)
    if (u > 0.5 && H.u <= 0.5) son.toile?.(0)
    // Canvas, for whoever falls on sixty umbrellas.
    if (H.vy < 0) for (const o of toiles) if (!o.saut) {
      const d = hypot(o.f.p.x - H.x, o.f.p.z - H.z)
      if (d > 0.95 || avant < o.haut - 0.5 || H.y > o.haut) continue
      rebond(o.haut, tenu)
      break
    }
    // A bellows, from above.
    for (const s of S) {
      if (s.etat === 'attend' || H.vy > 0) continue
      const p = planche(s, 0, PLANCHE), a = H.x - s.x, c = H.z - s.z
      if (abs(a * cos(s.yaw) - c * sin(s.yaw)) > 2.1 || abs(a * sin(s.yaw) + c * cos(s.yaw) - 0.2) > 3.5) continue
      // Eight people under eight umbrellas are a roof like any other.
      if (!s.trou && s.etat !== 'ferme') { if (H.y < p.y + 2.1) rebond(p.y + 2.1, tenu); continue }
      if (avant < p.y - 0.4 || H.y > p.y) continue
      H.y = p.y
      if (H.vy < -3.4) return s.etat === 'ferme' ? trampoline(s) : ferme(s)
      // An open umbrella weighs nothing: the machine does not even notice.
      H.vy = 3.4
      s.vo -= 1.2
      son.bois?.(3, 0.4)
      if (s.etat === 'ouvert') parle('leger', LEGER, 4)
    }
    // Eight people and a banner.
    const r = renfort
    if (r?.toile && r.reste > 0 && H.vy < -2 && H.y < t.sol(H.x, H.z) + 1.05 && hypot(r.x - H.x, r.z - H.z) < 2.3) {
      r.reste--, (r.creux = 1), (H.vy = sqrt(2 * G * 6)), (H.etat = 'renvoi'), (H.depuis = 0)
      son.toile?.(1), son.papier?.(0, 1)
      parle('banniere', BANNIERE, 3)
      return
    }
    const sol = t.sol(H.x, H.z)
    if (H.y <= sol + 0.02) touche(sol)
    const v = hypot(H.vx, H.vz)
    if (v > 1.2) H.yaw += wrap(atan2(-H.vx, -H.vz) - H.yaw) * pas(tenu ? 3.4 : 2, dt)
    H.penche += (clamp(v / PLANE) * (tenu ? 1 : 0) * (L > 0.3 ? 0.35 : 1) - H.penche) * pas(4, dt)
    H.roule += (clamp(ix * 1.1, -1, 1) * (tenu ? 1 : 0) - H.roule) * pas(3.2, dt)
  }
  function rebond(haut, tenu) {
    const s = par.ame, n = ++s.touches
    H.y = haut
    H.vy = tenu ? 5 : clamp(-0.62 * H.vy, 7.2, 9.4)
    son.toile?.(0.8), son.papier?.(0, 0.6)
    t.dust.souffle?.(H.x, H.y, H.z, { n: 6, r: 0.8, size: 0.7, colour: 0xc9b9d8, force: 1.8, life: 0.8 })
    if (s.etat === 'ouvert' && n <= 3 && !t.parle) t.crie(...REBONDS[n - 1]), silence = temps + 3
    if (n === 3 && s.etat === 'ouvert') t.apres(0.35, saute)
  }
  // Grass is not the end: somebody apologises, and gives you back to the wind.
  function touche(y) {
    H.y = y
    const dur = H.vy < -8
    Object.assign(H, { etat: 'sol', depuis: 0, vx: 0, vy: 0, vz: 0, poses: H.poses + 1 })
    run.poses = (run.poses ?? 0) + 1
    son.chute?.(0), dur && t.secoue(0.5)
    t.dust.souffle?.(H.x, y, H.z, { n: 12, r: 0.8, size: 0.9 })
    // A column that carries, or a beam with ten people on it: both throw.
    let cible = null, prix = 1e9
    for (const s of S) {
      const q = s.etat === 'ouvert' && s.trou && s.id !== 'kiri' ? lieu(s, 0, BOUCHE) : s.etat === 'ferme' ? lieu(s, 0, 0.3) : null
      if (!q) continue
      const d = hypot(q.x - H.x, q.z - H.z) + (s.etat === 'ferme' ? 6 : 0)
      if (d < prix) prix = d, cible = { ...q, s }
    }
    pied = { cible, gens: [], mode: 0 }
    const L = lutteurs.filter((f) => f.etat !== 'terre' && !f.assise).sort((p, q) => hypot(p.p.x - H.x, p.p.z - H.z) - hypot(q.p.x - H.x, q.p.z - H.z)).slice(0, 2)
    for (const f of L) f.rival = null, f.etat = 'rang', f.regard = moi, pied.gens.push(f)
    t.crie(...(t.pioche('soufflets.pardon', PARDONS) ?? PARDONS[(h() * PARDONS.length) | 0]))
    silence = temps + 3
  }
  function auSol(dt) {
    H.depuis += dt
    H.u *= exp(-14 * dt)
    H.v = 0
    const p = pied, c = p.cible
    if (!c) return
    const dx = c.x - H.x, dz = c.z - H.z, d = hypot(dx, dz)
    p.gens.forEach((f, i) => { const k = i ? 1 : -1; f.but = { x: H.x + 0.85 * k * cos(H.yaw) + 0.2 * sin(H.yaw), z: H.z - 0.85 * k * sin(H.yaw) + 0.2 * cos(H.yaw), pace: 6.4, stop: 0.15 } })
    if (H.depuis < 0.85) return
    H.yaw += wrap(atan2(-dx, -dz) - H.yaw) * pas(9, dt)
    H.v = min(5.6, 1.5 + 7 * (H.depuis - 0.85))
    const q = min(d, H.v * dt)
    H.x += (dx / (d || 1)) * q, H.z += (dz / (d || 1)) * q
    H.y = t.sol(H.x, H.z)
    if (d > 2.6 && H.depuis < 7) return
    for (const f of p.gens) f.etat = 'lutte', (f.regard = f.but = null)
    pied = null
    if (c.s.etat === 'ferme') Object.assign(H, { etat: 'renvoi', depuis: 0, vy: sqrt(2 * G * 13), x: c.x, z: c.z }), son.souffle(0.9, 0.8), son.bois?.(1, 1)
    else Object.assign(H, { etat: 'vol', depuis: 0, vy: 2.4 }), (auto = 1.5)
  }
  function corps(dt) {
    const L = H.L ?? 0
    H.pose = H.etat === 'sol' ? (H.depuis < 0.7 ? ECRASE : COURT) : H.etat === 'ecrase' ? ECRASE : H.etat === 'renvoi' && H.u < 0.3 ? RENVOYE : H.u < 0.35 ? PIQUE : L > 0.3 ? PORTE : H.penche > 0.4 ? PLANE_ : ACCROCHE
    if (etape === 'jeu' || etape === 'retombe' || etape === 'noir') moi.tient(H.pose, { vite: H.etat === 'ecrase' ? 24 : 9, mou: 0.6 })
    moi.humeur = H.etat === 'ecrase' ? 'colère' : H.u < 0.4 && H.vy < -6 ? 'peur' : 'calme'
    // Sand in the ears when it is open, and nothing at all when it is shut.
    vent += ((loin() ? H.u * (0.25 + 0.75 * L) : 0.05) - vent) * pas(9, dt)
    son.nappe?.(etape === 'jeu' ? 0.12 + 1.1 * vent : 0, 0.35 + 0.65 * vent)
    t.foule(etape === 'jeu' ? 0.3 + 0.65 * vent + (H.y < 4 ? 0.25 : 0) : etape === 'retombe' ? 0 : 0.5)
  }

  // ---- the picture: behind, above, and the horizon never leans -----------------------------------------
  let cam = null
  let dernier = null
  // The last picture of a film stays until something else begins.
  function gele(dt) {
    if (!dernier || dernier.suit) return vue(dt)
    const [a, c, d] = dernier.de2 ?? dernier.de, [e, f, g] = dernier.vers2 ?? dernier.vers
    return { from: { x: a, y: t.sol(a, d) + c, z: d }, to: { x: e, y: t.sol(e, g) + f, z: g }, fov: dernier.fov2 ?? dernier.fov }
  }
  function vue(dt) {
    if (fixe) return fixe
    const v = hypot(H.vx, H.vz)
    if (H.etat !== 'sol' && v > 2.2) { const a = wrap(atan2(-H.vx, -H.vz) - cy); if (abs(a) < 2.35) cy += a * pas(0.85 * clamp(v / 7), dt) }
    const tombe = H.etat === 'vol' && H.u < 0.5 && H.vy < -2 ? 1 : 0
    chute += (tombe - chute) * pas(tombe ? 5 : 2.6, dt)
    const sol = H.etat === 'sol' ? 1 : 0, fx = -sin(cy), fz = -cos(cy), q = chute, r = 7.2 - 2.4 * q - 1.6 * sol, up = 3 + 3.4 * q - 0.6 * sol
    const de = [r, up, 3.6 - 3.1 * q, 0.9 - 2.6 * q + 0.3 * sol]
    cam ??= { o: de, y: H.y }
    cam.o = cam.o.map((a, i) => a + (de[i] - a) * pas(5, dt))
    // A throw leaves the lens a little behind, for the pleasure of it.
    cam.y += (H.y - cam.y) * pas(H.etat === 'renvoi' ? 6 : 15, dt)
    const [a, c, e, f] = cam.o, from = { x: H.x - fx * a, y: cam.y + c, z: H.z - fz * a }
    from.x = clamp(from.x, -28.4, 17.6), from.z = clamp(from.z, 146.9, 184.4)
    from.y = max(from.y, t.sol(from.x, from.z) + 1.3)
    return { from, to: { x: H.x + fx * e, y: cam.y + 1 + f, z: H.z + fz * e }, fov: 54 + 7 * clamp(abs(H.vy) / 14) }
  }

  // ---- film D ----------------------------------------------------------------------------------------------
  const OUTE = 'Trois cents voix'
  let K = null, sabot = null
  function scene() {
    K = double(t, 'kaede', 1.3, 163.1, SUD)
    K.regarde(D.oshima)
    moi.place(0.35, 162.7, SUD).regarde(D.oshima)
    Object.assign(H, { x: 0.35, z: 162.7, yaw: SUD, y: t.sol(0.35, 162.7) })
    const pose_ = (n, x, z, yaw, p) => D[n].place(x, z, yaw).tient(p, { vite: 7, sec: true })
    pose_('oshima', 0.2, 168.2, NORD + 0.1, CARNET)
    pose_('gonza', -1.75, 168.9, NORD - 0.5, BRAS)
    pose_('daigen', 1.65, 169, NORD + 0.55, DEBOUT)
    pose_('densuke', -0.75, 170.2, NORD - 0.1, DEBOUT)
    pose_('Isokichi', 2.6, 168, NORD + 0.9, DEBOUT)
    if (vu) {
      const q = new Batch(), g = new Group()
      q.box(0, 0, 0, 0.15, 0.022, 0.21, 0x5b3a2a, 0.004, CLOTH)
      q.box(0, 0.012, 0, 0.138, 0.014, 0.198, 0xf0e6cd, 0.003, CLOTH)
      q.pipe([V(0.02, 0.02, 0.1), V(0.03, 0.02, 0.17)], 0.004, 0xa5342a, CLOTH, 5)
      q.mesh(g, mat)
      D.oshima.objet('g', g, { p: [0.03, -0.1, -0.05], tour: [0.5, 0, 0.4] })
      const w = new Batch(), k = new Group()
      w.box(0, 0.05, 0, 0.1, 0.03, 0.25, 0xa87c4c, 0.008, WOOD)
      for (const z of [-0.06, 0.07]) w.box(0, 0.018, z, 0.095, 0.04, 0.025, 0x8a5e38, 0.004, WOOD)
      w.pipe([V(-0.045, 0.066, 0.02), V(0, 0.1, -0.05), V(0.045, 0.066, 0.02)], 0.012, 0x7b2f2a, CLOTH, 6)
      w.mesh(k, mat)
      k.visible = false
      ctx.root.add(k)
      sabot = k
      t.props.add({ update() {}, clear() { k.removeFromParent(), k.traverse((o) => o.geometry?.dispose()) } })
    }
    const page = vu ? new Group() : null
    if (page) { const q = new Batch(); q.skin(array(4, (j) => array(3, (i) => V(0.075 * (i - 1), 0.012 * (j % 2), 0.07 * (j - 1.5)))), 0xf3ecdc, CLOTH, true, false); q.mesh(page, mat); Y.objet('g', page, { p: [0.05, -0.1, -0.08], tour: [0.9, 0, 0.3] }) }
    const rire = (k) => { for (const f of lutteurs) if (f.g !== 'assis' || h() < 0.3) t.apres(k * h(), () => etape === 'film' && army.play(f, h() < 0.75 ? 'rit' : 'regarde', { fade: 0.3, at: h() })) ; t.apres(0.25, () => { for (let i = 0; i < 9; i++) t.apres(0.13 * i, () => son.rire?.(3 + i, 0.7, h())) }) }
    const calme = () => { for (const f of lutteurs) if (f.g !== 'assis') t.apres(0.8 * h(), () => etape === 'film' && army.play(f, 'regarde', { fade: 0.4 })) }
    const tournent = (x) => { for (const f of lutteurs) f.regard = { x, y: 1.4, z: f.p.z + 4 * (h() - 0.5) }, t.apres(0.35 * h(), () => (f.yaw = f.yaw + 0.8 * wrap(atan2(-(x - f.p.x), 0) - f.yaw))) }
    const tous = (o) => { for (const n of ['gonza', 'densuke', 'daigen', 'Isokichi', 'oshima']) D[n].regarde(o) }
    t.foule(0.35)
    t.plan([
      { de: [2.3, 1.35, 164.9], vers: [-0.1, 1.2, 168.8], de2: [1.9, 1.35, 165.3], fov: 36, s: 12.7, vide: 1.6, quand: [[8, () => rire(1.2)]], dit: [[0.6, 'oshima', '« Vingt heures quatre. J’ai très envie d’aller aux toilettes. »'], [4.9, 'daigen', 'Pardon. Il y est allé ?', { mood: 'peine' }]] },
      { de: [1.2, 1.7, 151.5], vers: [4.5, 4.1, 142.9], de2: [1.4, 1.8, 150.9], fov: 34, s: 3.4, quand: [[0, () => HE.regarde({ x: 1, y: 1.5, z: 160 })]], dit: [[0.3, 'heita', 'Non !', { mood: 'peur' }]] },
      { de: [-1.2, 1.5, 165.3], vers: [0.6, 1.4, 169], de2: [-0.9, 1.5, 165.6], fov: 34, s: 20, vide: 1.6, quand: [[3.4, () => D.daigen.regarde(D.oshima)], [6.8, () => D.gonza.regarde(D.daigen)], [12, () => D.gonza.tient(DEBOUT, { vite: 5 })]], dit: [[0.4, 'oshima', '« Cinquième bannière : Kikue. La plus petite. » C’est qui, Kikue ?'], [5, 'daigen', 'Je crois que c’est nous.', { mood: 'doute' }], [7.5, 'gonza', 'Tanpopo. Je n’ai pas été consulté.', { mood: 'doute' }], [11.2, 'gonza', 'Ce n’est pas mal, Tanpopo.'], [14, 'gonza', 'Vingt et une heures. L’assaut est officiellement terminé. On est tous assis, de toute façon.']] },
      { de: [-4.4, 1.35, 157.2], vers: [-14.1, 11.6, 139.5], de2: [-5.6, 1.5, 154.6], fov: 34, fov2: 26, s: 17.4, quand: [[0, () => (calme(), tous(Y), Y.tient(PAGE, { vite: 5 }))]], dit: [[0.4, 'Isokichi', 'Et la vraie ? Celle de là-haut. Lisez-la-nous, madame, et on rentre.'], [5.2, 'yorie', 'Je voulais être en haut. Tant pis.', { mood: 'peine' }], [9.4, 'yorie', '« Les conseils des cinq villes conviennent que le chagrin est un danger pour la paix. »']] },
      { de: [0.05, 1.5, 163.6], vers: [0.05, 1.42, 170], de2: [0.05, 1.48, 164.1], fov: 32, s: 23.5, vide: 1.6, quand: [[0, () => { t.foule(0.02); for (const [n, x] of [['gonza', -1.9], ['densuke', -0.95], ['daigen', 0], ['Isokichi', 0.95], ['oshima', 1.9]]) D[n].place(x, 168.6, NORD).tient(n === 'gonza' ? BRAS : DEBOUT, { vite: 7, sec: true }).regarde({ x: 0, y: 1.5, z: 160 }); moi.place(-2.6, 162.4, SUD), Object.assign(H, { x: -2.6, z: 162.4 }), K.place(2.6, 162.6, SUD) }], [12.6, () => { D.gonza.regarde(D.Isokichi), D.daigen.regarde(D.Isokichi), D.densuke.regarde(D.Isokichi), D.oshima.regarde(D.Isokichi) }], [15.2, () => D.oshima.regarde(D.gonza)], [16.4, () => D.oshima.regarde({ x: 6, y: 1.5, z: 167 })], [21, () => { for (const [n, x, z] of [['gonza', -2.45, 168.9], ['densuke', -1.15, 168.2], ['daigen', 0.02, 169.1], ['Isokichi', 1.3, 168.3], ['oshima', 2.4, 168.9]]) D[n].va(x, z, 0.8, NORD); tous(null) }]], dit: [[0.5, 'gonza', 'Le nôtre, on l’a forcé. Chez nous, tout le monde le sait.', { mood: 'colère' }], [4.3, 'densuke', 'Le nôtre aussi. On lui tenait la main.'], [7.3, 'daigen', 'Pardon. Le nôtre aussi.', { mood: 'peine' }], [9.7, 'Isokichi', 'La nôtre dit qu’elle a signé toute seule. On a pensé qu’elle protégeait quelqu’un.', { mood: 'doute' }], [15, 'gonza', 'Qui ?'], [17.4, 'oshima', 'Donc il y en a un, ici, qui a forcé les autres.', { mood: 'ruse' }]] },
      { de: [0, 8.2, 156.8], vers: [0, 0.3, 172], de2: [0, 7.6, 157.6], fov: 50, s: 5.4, quand: [[0.3, () => (tournent(-60), son.semelle?.(0.8, 6))], [2.6, () => (tournent(60), son.semelle?.(0.8, 6))]] },
    ], demande, { noir: 0.4 })
  }
  function demande() {
    etape = 'choix'
    moi.place(0, 164.2, SUD).tient(DEBOUT, { vite: 8, sec: true }).regarde(null)
    K.place(1.25, 163.5, SUD + 0.3).regarde(D.gonza)
    Object.assign(H, { x: 0, z: 164.2, yaw: SUD, y: t.sol(0, 164.2) })
    const y = t.sol(0, 168)
    fixe = { from: { x: 0.35, y: y + 1.62, z: 168 }, to: { x: 0.12, y: y + 1.42, z: 164 }, fov: 36 }
    for (const n in D) if (n !== 'Rihachi') D[n].place(D[n].x + (D[n].x > 0.4 ? 1.4 : -1.4), D[n].z + 1.2, NORD)
    t.choix([{ nom: 'Laissez-la finir !', note: 'crier' }, { nom: 'Chez nous, personne ne nous a forcés.', note: 'avouer' }, { nom: 'Se mettre au milieu, bras écartés', note: 'ne rien dire' }, null], (i) => {
      run.cinq = ['finir', 'avoue', 'milieu'][i] ?? 'milieu'
      fixe = null
      etape = 'film'
      const S1 = { de: [0.7, 1.62, 167.3], vers: [0.05, 1.42, 164.2], de2: [0.5, 1.6, 166.9], fov: 36 }
      const bagarre = () => { son.volee?.(0.4); if (sabot) sabot.visible = true, sabot.userData.t = 0; melee(), (etape = 'film') }
      const suite = {
        finir: [
          { ...S1, s: 2.6, quand: [[0.1, () => moi.tient(CRI, { vite: 14 })]], dit: [[0.2, 'hero', 'Laissez-la finir !', { mood: 'colère' }]] },
          { de: [-6.6, 1.5, 156.4], vers: [-14.1, 11.7, 139.5], fov: 24, s: 4.6, quand: [[2.6, bagarre]], dit: [[0.7, 'yorie', 'Je n’en étais qu’au premier point.', { mood: 'peine' }]] },
        ],
        avoue: [
          { ...S1, s: 5.2, quand: [[3.6, () => t.foule(0)]], dit: [[0.4, 'hero', 'Chez nous, personne ne nous a forcés.', { mood: 'peine' }]] },
          { de: [-1.2, 1.5, 165.6], vers: [-2.9, 1.42, 169.8], fov: 28, s: 3.4, vide: 1.6, quand: [[0, () => { D.gonza.place(-2.9, 169.2, NORD - 0.4).tient(ACCUSE, { vite: 15 }).regarde(moi) }], [1.9, bagarre]], dit: [[0.7, 'gonza', 'Alors c’est vous !', { mood: 'colère' }]] },
        ],
        milieu: [
          { ...S1, de2: [0.3, 1.7, 168.4], s: 7.2, quand: [[0, () => { moi.tient(MILIEU, { vite: 10 }); milieu() }], [1.6, bagarre]], dit: [[2.6, 'Une voix', 'Pardon. Excusez-nous. Attention derrière.'], [5, 'Une autre voix', 'Pardon, on se bat.']] },
        ],
      }[run.cinq]
      t.plan([
        ...suite,
        { de: [2.9, 1.5, 166.4], vers: [1.25, 1.42, 163.5], de2: [2.7, 1.5, 166.1], fov: 32, s: 4.6, vide: 2.6, quand: [[0, () => K.tient(CRI, { vite: 12 }).regarde({ x: 0, y: 3, z: 146 })]], dit: [[0.4, 'kaede', 'Genjirô ! Et les soixante ?', { mood: 'peur' }]] },
        { de: [-11.6, 2.3, 158.6], vers: [-8.6, 1.5, 163.9], de2: [-11.2, 2.5, 158.9], fov: 44, s: 6.2, vide: 1.6, quand: [[0, () => { for (const s of S) for (const g of s.gens) if (g.d) g.monte = true; D.Rihachi.montre(true) }], [0.8, () => ouvre(par.suna)], [2.2, () => ouvre(par.iwa)], [2.9, () => ouvre(par.kiri)], [3.5, () => ouvre(par.kumo)], [4.4, () => ouvre(par.ame)]], dit: [[1.5, 'gonza', 'Qui a touché aux leviers ?', { mood: 'colère' }], [4.1, OUTE, 'Eux !', { mood: 'colère' }]] },
        { de: [4.4, 1.3, 167.9], vers: [0, 1.6, 164.1], de2: [4.9, 1.1, 168.6], fov: 44, s: 5, vide: 2, suit: () => ({ x: H.x, y: H.y, z: H.z }), haut: 1.7, quand: [[0, () => { moi.tient(DEBOUT, { vite: 9 }); K.montre(false) }], [1.1, () => { H.u = 0.55, son.toile?.(1), t.secoue(0.4); moi.tient(ACCROCHE, { vite: 14 }) }], [1.5, () => (H.envol = 0.001)]], dit: [[2, 'takeru', 'Lâche ce parapluie !', { mood: 'peur' }], [4, 'hero', 'Non.']] },
      ], () => {
        etape = 'jeu', (run.soufflets = 1), (H.etat = 'vol'), (auto = 60), (H.envol = 0), (H.u = 1)
        H.vy = max(H.vy, 3)
        if (H.y < 1.5) H.x = -2.4, H.z = 164, H.y = 2.2
        K.montre(false)
      }, { noir: 0.1 })
    }, { tait: [2, 16] })
  }
  const CRI = pose(DEBOUT, { hanches: [0, 0.04, -0.03, -0.06, 0, 0], torse: [-0.12, 0, 0], tete: [0.24, 0, 0], g: [-0.07, 0.52, -0.3, -0.9, -0.6, 0.1, 0.6, 0.2, 0.1], d: [0.07, 0.52, -0.3, 0.9, -0.6, 0.1, -0.6, 0.2, 0.1] })
  function milieu() {
    // Six people had sat down for good, around whoever had both arms out.
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * PI + 0.4, f = lutteurs.filter((f) => !f.assise).sort((p, q) => hypot(p.p.x - 1.5 * sin(a), p.p.z - 164 - 1.5 * cos(a)) - hypot(q.p.x - 1.5 * sin(a), q.p.z - 164 - 1.5 * cos(a)))[0]
      f.assise = true
      f.p.x = 1.55 * sin(a), f.p.z = 164.2 + 1.55 * cos(a), f.yaw = atan2(-sin(a), -cos(a))
      f.etat = 'scene', f.fige = 1e9
      b.pose(f)
      army.play(f, 'assis', { fade: 0.3, at: h() })
    }
  }

  // On the open side of the last cart, in the middle of the umbrellas.
  const ICI = lieu(par.ame, 4.5, -0.6)
  // ---- all the sand of the sky, at once --------------------------------------------------------------------------
  function retombee(dt, i) {
    const r0 = retombe
    retombe += dt
    const a = (s) => r0 < s && retombe >= s
    if (H.etat === 'ecrase' || H.etat === 'renvoi' && H.vy > 3) vole(dt, { ...i, held: false })
    else {
      H.etat = 'vol'
      H.L = 0
      // It turned inside out like a flower. It still knows how to come down.
      const but = ICI, vy = H.envers > 0.5 ? -2.7 : retombe > 2.1 ? -0.6 : H.vy - G * 0.25 * dt
      H.vy += (vy - H.vy) * pas(3, dt)
      H.vx += ((but.x - H.x) * 0.55 - H.vx) * pas(1.4, dt), H.vz += ((but.z - H.z) * 0.55 - H.vz) * pas(1.4, dt)
      H.x += H.vx * dt, H.y += H.vy * dt, H.z += H.vz * dt
      H.u += (1 - H.u) * pas(6, dt)
      H.yaw += (H.envers > 0.5 ? 0.7 : 0.1) * dt
      H.penche *= exp(-2 * dt), H.roule = 0.4 * sin(retombe * 2.4) * H.envers
    }
    if (a(0.5)) { t.foule(0); for (const f of lutteurs) t.apres(0.9 * h(), () => { if (f.etat === 'terre' || f.assise) return; f.etat = 'libre', (f.rival = f.but = null), b.libre(f), (f.regard = { x: f.p.x * 0.8, y: 14, z: 168 }) }) }
    if (a(1.3)) for (let k = 0; k < 9; k++) t.dust.voile?.(-22 + 4.6 * k, 7 + 5 * h(), 160 + 20 * h(), 3.2, { n: 7, size: 2.6, colour: 0xc9a873, life: 2.6, alpha: 0.3 })
    if (a(2.6)) son.eboulement?.(3), t.secoue(0.35), mur()
    if (a(3.5)) son.toile?.(1.5), t.secoue(0.55), (H.vire = 1)
    if (H.vire) H.envers += (1 - H.envers) * pas(9, dt)
    if (a(4)) t.crie('hero', 'Ah.')
    if (retombe > 4.5 && H.y < t.sol(H.x, H.z) + 5.2 || retombe > 15) filmE()
  }
  function mur() {
    // It stands up in the south, above the trees, and it rolls.
    for (let k = 0; k < 11; k++) t.apres(0.12 * k, () => t.dust.voile?.(-42 + 8 * k, 2 + 6 * h(), 214, 6, { n: 6, size: 9, colour: 0xb89a6c, life: 14, alpha: 0.36, vz: -1.7 }))
  }

  // ---- film E ---------------------------------------------------------------------------------------------------------
  let KO = null, SA = null, SH = null, rouleur = null
  const autour = (x, z) => ({ x: ICI.x + x, z: ICI.z + z }), de_ = (x, y, z) => [ICI.x + x, y, ICI.z + z]
  function filmE() {
    etape = 'filmE'
    H.etat = 'film'
    const y0 = t.sol(ICI.x, ICI.z), haut = H.y - y0, x0 = H.x, z0 = H.z
    let tt = 0
    H.scene = (dt) => {
      // Two canvases, then the ground, and nobody is hurt.
      tt += dt
      const u = tt, y = u < 1.1 ? mix(haut, 2.3, (u / 1.1) ** 1.6) : u < 2 ? 2.3 + 1.1 * sin(PI * (u - 1.1) / 0.9) : u < 2.7 ? 2.25 + 0.5 * sin(PI * (u - 2) / 0.7) : u < 3.1 ? mix(2.25, 0, ((u - 2.7) / 0.4) ** 1.7) : 0
      const k = clamp(u / 2.7)
      H.x = mix(x0, ICI.x, k), H.z = mix(z0, ICI.z, k), H.y = y0 + y
      if (u >= 3.1 && !H.assis) H.assis = true, moi.tient(GENOU, { vite: 12 }), son.chute?.(0), t.dust.souffle?.(H.x, H.y, H.z, { n: 10, r: 0.7, size: 0.7 })
      if (u > 3.1) H.yaw += wrap(EST + 0.5 - H.yaw) * pas(5, dt)
    }
    moi.tient(ACCROCHE, { vite: 8 })
    // The banner did its work: the eight who held it stand aside and look.
    if (renfort?.toile) {
      const n = renfort.gens.length
      renfort.toile.visible = false
      renfort.gens.forEach((f, i) => { const a = 0.9 + (i / n) * 4.4; f.p.x = ICI.x + 3.5 * sin(a), f.p.z = ICI.z + 3.5 * cos(a), f.yaw = atan2(sin(a), cos(a)), b.pose(f), army.play(f, 'regarde', { fade: 0.2, at: h() }) })
      renfort = null
    }
    toiles.forEach((o) => { if (hypot(o.f.p.x - ICI.x, o.f.p.z - ICI.z) < 2) { const a = atan2(o.f.p.x - ICI.x, o.f.p.z - ICI.z); o.f.p.x = ICI.x + 2.2 * sin(a), o.f.p.z = ICI.z + 2.2 * cos(a), b.pose(o.f) } })
    const rebond = [[1.1, () => (son.toile?.(0.8), son.papier?.(0, 0.7))], [2, () => (son.toile?.(0.6), son.papier?.(0, 0.5))]]
    const plongee = { de: de_(-5.6, 6.6, 6.4), vers: de_(0.2, 1.5, 0), de2: de_(-4.8, 5.4, 5.4), fov: 44, s: 5, quand: rebond, vide: 0.2 }
    const fin = [
      { de: [2.2, 5.2, 150.6], vers: [-1, 5.5, 196], de2: [2, 4.6, 151.8], fov: 46, s: 8.4, quand: [[0, () => { mur(); t.foule(0.12); for (const f of lutteurs) if (!f.assise && f.etat !== 'terre') f.regard = { x: f.p.x, y: 6, z: 260 } }], [4.6, () => { for (const f of lutteurs) if (!f.assise && f.etat !== 'terre') t.apres(1.4 * h(), () => (f.regard = { x: 0, y: 3, z: 138 })) }]], dit: [[1.2, 'densuke', 'On va où ?', { mood: 'peur' }]] },
      { de: [0, 2.6, 148.4], vers: [0, 1.2, 166], de2: [0, 3.4, 141.6], fov: 44, s: 7.6, quand: [[0.2, () => { t.foule(0.8), (b.ardeur = 0); for (const f of lutteurs) { if (f.etat === 'terre') b.releve(f, { garder: false }); f.assise = false, (f.etat = 'libre'), f.fige > 1e6 && b.libre(f), b.depose(f), (f.regard = null), (f.but = { x: f.p.x * 0.4, z: 141 + 5 * h(), pace: 3.4 + 1.4 * h(), stop: 0.8 }) } }]], dit: [[2.9, 'genjiro', 'Oh non. On l’a très bien clouée.', { mood: 'peur' }]] },
    ]
    const termine = () => { etape = 'fini', (fini = true) }
    if (!pluie) {
      // An umbrella nobody brought rolls to somebody's feet.
      const g = vu ? parapluie(ctx.root, mat, { teinte: 0x4a5a78, bande: 0xd8d2c0, ourlet: 0x2c3346 }) : null
      if (g) g.ouvert = 1, t.props.add({ update() {}, clear: () => g.clear() })
      rouleur = { g, t: -1 }
      return t.plan([plongee,
        { de: de_(1.7, 1.0, -2.2), vers: de_(-0.5, 0.78, 0.2), fov: 40, s: 7.4, vide: 1.4, quand: [[0, () => (rouleur.t = 0)], [4.6, () => moi.regarde({ ...autour(-0.9, -0.6), y: 0.5 })]], dit: [[5.1, 'hero', 'Il n’y a pas de nom dessus.', { mood: 'doute' }]] }, ...fin], termine, { noir: 0.1 })
    }
    KO = double(t, 'ame.kosei', ICI.x - 1.7, ICI.z + 0.3, EST), SA = double(t, 'ame.sanae', ICI.x - 1.5, ICI.z + 1.3, EST + 0.5)
    levres.kosei = KO, levres.sanae = SA
    KO.regarde(moi), SA.regarde(moi)
    KO.tient(DEBOUT, { vite: 7 }), SA.tient(BRAS, { vite: 7 })
    const face = { de: de_(1.5, 1.35, -1.6), vers: de_(-0.9, 1.12, 0.5), de2: de_(1.3, 1.35, -1.4), fov: 36, vide: 1.5 }
    let dits
    if (pluie === 'dire') dits = [
      { ...face, s: 17.2, quand: [[0, () => { KO.va(ICI.x - 0.85, ICI.z + 0.2, 1.1, EST) }], [1.4, () => KO.tient(DONNE, { vite: 6 })], [3.6, () => (H.sans = KO, son.papier?.(0, 0.6))], [9.4, () => { for (const o of toiles.slice(0, 10)) o.f.yaw += PI }]], dit: [[0.8, 'kosei', 'Donne. Il a pris le vent à l’envers. Ça arrive aux bons.', { mood: 'joie' }], [5, 'sanae', 'Tu n’as pas de manteau.'], [7, 'hero', 'Je volais.'], [8.6, 'sanae', 'Ce n’est pas une raison.', { mood: 'peur' }], [11, 'kosei', 'Pardon, on pousse avec vous depuis trois jours. Là, on va se mettre de l’autre côté. C’est personnel.']] },
    ]
    else {
      SH = double(t, 'ame.shizu', ICI.x - 2.6, ICI.z - 0.6, EST)
      levres.shizu = SH
      SH.regarde(moi)
      // The one too many: carried by the handle, then held out flat on both hands.
      const tendu = { but: 0, k: 0 }, trop = vu ? parapluie(ctx.root, mat, { teinte: 0x4a5a78, bande: 0xd8d2c0, ourlet: 0x2c3346 }) : null
      if (trop) {
        const d = new Vector3(), g = new Vector3(), axe = new Vector3(), haut = new Vector3(0, 1, 0), porte = new Quaternion(), offre = new Quaternion()
        trop.ouvert = 0
        t.props.add({
          clear: () => trop.clear(),
          update(dt) {
            tendu.k += (tendu.but - tendu.k) * pas(4, dt)
            KO.os('d', d), KO.os('g', g)
            porte.setFromUnitVectors(haut, axe.set(-0.24 * sin(KO.yaw), 1, -0.24 * cos(KO.yaw)).normalize())
            offre.setFromUnitVectors(haut, axe.subVectors(g, d).normalize())
            trop.g.quaternion.copy(porte).slerp(offre, tendu.k)
            // Flat, its middle comes between the two palms.
            trop.g.position.copy(d).lerp(axe.addVectors(d, g).multiplyScalar(0.5), tendu.k).addScaledVector(haut.set(0, 1, 0).applyQuaternion(trop.g.quaternion), -0.18 * tendu.k)
            haut.set(0, 1, 0)
            trop.g.position.y += 0.03 * tendu.k
          },
        })
      }
      dits = [
        { ...face, s: 4.2, quand: [[0, () => { KO.va(ICI.x - 0.85, ICI.z + 0.2, 1.1, EST) }]], dit: [[0.5, 'sanae', 'Kôsei, regarde, c’est notre locataire !', { mood: 'joie' }]] },
        // Over the shoulder of somebody on their knees: what he is holding out, and his face.
        { de: de_(0.9, 1.8, -1.3), vers: de_(-0.55, 1.08, 0.15), de2: de_(0.82, 1.7, -1.2), fov: 37, vide: 1.5, s: 7.2, quand: [[0.3, () => (KO.tient(DONNE, { vite: 5 }), (tendu.but = 1), son.papier?.(0, 0.4))]], dit: [[0.6, 'kosei', 'On avait un parapluie de trop. On ne savait pas pour qui, alors on est venus voir.', { mood: 'doute' }]] },
        { ...face, s: 8, dit: [[0.3, 'sanae', 'Trois jours qu’il en porte deux. Il ne pleut même pas.'], [5, 'hero', 'Merci.', { mood: 'peine' }]] },
        { de: de_(0.2, 1.4, -2.4), vers: de_(-2.4, 1.36, -0.5), fov: 30, s: 9.2, vide: 1.5, quand: [[0, () => SH.va(ICI.x - 2.1, ICI.z - 0.8, 1, EST + 0.4)]], dit: [[0.5, 'shizu', 'Les écluses du fossé sont ouvertes. Vous avez de l’eau aux chevilles pour douze minutes. Faites-en quelque chose.']] },
      ]
    }
    t.plan([plongee, ...dits], () => {
      etape = 'choixE'
      H.scene?.(9)
      const y = t.sol(ICI.x, ICI.z), v = face
      fixe = { from: { x: v.de2[0], y: y + v.de2[1], z: v.de2[2] }, to: { x: v.vers[0], y: y + v.vers[1], z: v.vers[2] }, fov: v.fov }
      t.choix([{ nom: 'Ne restez pas là, c’est dangereux.', note: 'protéger' }, { nom: 'Vous êtes venus.', note: 'dire' }, null, { nom: 'Remettre le parapluie dans ton dos', note: 'ne rien dire' }], (i) => {
        run.parents = ['abri', 'venus', null, 'dos'][i] ?? 'dos'
        fixe = null
        etape = 'filmE'
        H.sans = null, (H.envers = 0), (H.vire = 0), (H.u = 0)
        const r = {
          abri: [[0.3, 'hero', 'Ne restez pas là, c’est dangereux.', { mood: 'peur' }], [2.8, 'sanae', pluie === 'dire' ? 'C’est une manie, chez toi, de dire ça aux gens.' : 'C’est une manie, chez vous, de dire ça aux gens.', { mood: 'ruse' }]],
          venus: [[0.3, 'hero', 'Vous êtes venus.'], [2.2, 'kosei', 'Il fallait bien. La toile tient. C’est le manche qui a peur.']],
          dos: [[2.4, 'sanae', 'Trop lâche, la sangle.'], [4.2, 'kosei', 'Voilà.']],
        }[run.parents]
        t.plan([{ ...face, s: 6.8, quand: [[0.2, () => KO.tient(run.parents === 'dos' ? DONNE : DEBOUT, { vite: 7 })]], dit: r }, ...fin], termine, { noir: 0.05 })
      }, { tait: [3, 16] })
    }, { noir: 0.1 })
  }

  // ---- the hours ------------------------------------------------------------------------------------------------------------
  for (const s of S) if (faits.includes(s.id)) s.etat = 'ferme', (s.age = 9), (s.ouvert = 0), (s.bascule = 1), (s.trou = true)
  if (etape === 'film') scene()
  else {
    for (const s of S) { for (const g of s.gens) g.monte = true; if (s.etat !== 'ferme') s.etat = 'ouvert', s.col.but = s.trou ? (s.id === 'kiri' ? 0.3 : 1) : 0, s.col.force = s.col.but }
    if (par.ame.etat === 'ferme') for (const o of toiles.filter((o) => o.sur)) { const p = lieu(par.ame, o.x > 0 ? 2.8 : -2.8, BOUCHE + o.d); o.sur = false, o.f.p.x = p.x, o.f.p.z = p.z, b.pose(o.f) }
    melee(false)
    const s = S.find((s) => s.id === faits.at(-1)), p = s ? planche(s, 0, PLANCHE) : { x: -2.6, z: 164 }
    Object.assign(H, { x: p.x, z: p.z, y: s ? 13 : 6, vy: s ? 5 : 3, etat: 'vol', u: 1 })
    auto = s ? 2.2 : 60
    if (faits.length >= 3) renfort = null, t.apres(4, secours)
  }

  function lumiere(dt) {
    if (etape === 'jeu') flamme = max(0, flamme - dt)
    const k = clamp(flamme / FLAMME), couche = etape === 'jeu' ? 0.16 * sin(temps * 13) * (1 - 0.5 * k) : 0
    lampeY.but = etape === 'noir' ? 0 : clamp(0.28 + 0.72 * k + couche)
    lampeY.taille = 0.6 + 0.45 * k
    t.ui.etat.troupe = etape === 'jeu' ? [{ nom: 'La lampe de Yorie', nombre: Math.ceil(flamme), valeur: k, bas: flamme < 25 }, { nom: 'Soufflets fermés', nombre: faits.length + ' sur 5' }] : []
    if (etape !== 'jeu') return
    if (flamme < 60 && !run.dits?.['soufflets.lampe']) parle('lampe', LAMPE_DIT, 6)
    if (flamme < 22) parle('basse', BASSE, 6)
    if (flamme <= 0) {
      etape = 'noir', (noir = 0)
      silence = 1e9
      son.meche?.()
      t.dis(NOIR)
      for (const s of S) s.col.but = 0
    }
  }
  function indices(dt) {
    // Nothing is explained that the wind can explain.
    if (appris === 0 && tenu_ && auto > 0 && H.etat === 'vol') appris = 0.5
    if (auto > 5 && (tenu_ || H.depuis > 14)) auto = 0, appris = max(appris, 1)
    const s = H.etat === 'vol' ? S.find((s) => s.etat === 'ouvert' && s.trou && hypot(planche(s, 0, PLANCHE).x - H.x, planche(s, 0, PLANCHE).z - H.z) < AIMANT + (s.id === 'kiri' ? -1.3 : 1)) : null
    const texte = H.etat === 'sol' || H.etat === 'ecrase' ? null : auto > 5 ? 'Tenir, puis lâcher : tomber sur le soufflet' : s && H.u > 0.5 ? (s.id === 'iwa' && s.col.souffle > 0.3 ? 'Attendre qu’ils boivent, puis lâcher' : 'Lâcher : tomber sur le soufflet') : H.u < 0.5 && H.vy < 0 ? 'Tenir : ouvrir le parapluie' : appris < 3 && H.L > 0.3 ? 'Tenir : monter' : null
    t.ui.etat.touche = texte && { text: texte, garde: H.u > 0.5 }
    void dt
  }
  function rumeurs() {
    if (temps < silence || t.parle) return
    if (H.y < 7 && parle('bas', BAS, 7)) return
    for (const s of S) if (s.etat === 'ouvert' && hypot(s.x - H.x, s.z - H.z) < 11 && parle(s.id, ARRIVEES[s.id], 7)) return
    if (faits.length && parle('air', AIR, 9)) return
  }

  return {
    get etat() { return { etape, H, S, faits, cy, auto, flamme, planche, toiles, soufflets: true, boit: (s) => s.col.rythme === maillets && s.col.age % TOUR > 3 * BOUFFEE && s.col.age % TOUR < 3 * BOUFFEE + 0.9, AIMANT, renfort, HAUT, MONTE } },
    update(dt, time, i) {
      temps += dt
      // The whole war holds its breath when somebody lands on a bellows.
      const lente = lent > 0
      if (lente && (lent -= dt) <= 0) b.tempo = 1
      if (lente && lent > 0) b.tempo = 0.3
      const d = lente ? dt * 0.42 : dt
      tenu_ = i.held
      machines(d)
      lueurs(d)
      aide(d)
      lumiere(dt)
      corps(dt)
      if (sabot?.visible) { const u = (sabot.userData.t += dt); sabot.position.set(-3.5 + 7.5 * u, 1.7 + 2.2 * u - 3.4 * u * u, 166 - 0.4 * u), sabot.rotation.set(9 * u, 4 * u, 6 * u); if (u > 1.3) sabot.visible = false }
      if (rouleur?.t >= 0) { const u = min(1, (rouleur.t += dt) / 4.4), k = 1 - (1 - u) ** 2, x = mix(ICI.x - 4.8, ICI.x - 0.9, k), z = mix(ICI.z - 3.4, ICI.z - 0.62, k); rouleur.g?.g.position.set(x, t.sol(x, z) + 0.8 - 0.05 * k, z), rouleur.g?.g.rotation.set(1.95, 0.9 + 7 * k, 0.4 * sin(5 * k), 'YXZ') }
      if (H.envol > 0) {
        // The first pull: sideways, then up, before anybody could have an opinion.
        H.envol += dt
        const k = min(1, H.envol / 1.5)
        H.x = mix(0, -2.7, k * k), H.z = mix(164.2, 164, k), H.vy = 3.2 * k, (H.y += H.vy * dt), (H.u += (1 - H.u) * pas(8, dt))
        H.etat = 'vol'
      }
      if (fini) return { done: true, hold: true, view: gele(dt) }
      if (etape === 'filmE' || etape === 'choixE') H.scene?.(dt)
      if (t.film) return (dernier = t.shot ?? dernier), {}
      // Between the last picture of a film and what follows it, nobody flies.
      if (etape === 'choix' || etape === 'choixE' || etape === 'film' || etape === 'filmE') return { hold: true, view: fixe ?? gele(dt) }
      if (etape === 'retombe') return retombee(d, i), { hold: true, view: vue(dt) }
      if (etape === 'noir') {
        noir += dt
        t.voile = min(0.82, noir * 0.7)
        H.etat === 'sol' ? auSol(dt) : vole(dt, { x: 0, y: 0, held: true })
        if (noir > 6) return { failed: 'La lampe de Yorie s’est éteinte. Trois cents personnes se battent encore un moment dans le noir, puis demandent l’une après l’autre où elles sont.', hold: true, view: vue(dt) }
        return { hold: true, view: vue(dt) }
      }
      H.etat === 'sol' ? auSol(d) : vole(d, i)
      indices(dt)
      rumeurs()
      const reste = S.filter((s) => s.etat === 'ouvert' && s.id !== 'kiri').sort((p, q) => hypot(p.x - H.x, p.z - H.z) - hypot(q.x - H.x, q.z - H.z))[0]
      return { hold: true, view: vue(dt), target: reste ? { name: 'Soufflet de ' + VILLES[reste.k].nom, x: reste.x, z: reste.z } : undefined }
    },
    clear() { son.nappe?.(0, 0) },
  }
})

const SUITES = {
  premier: [
    ['Une voix', 'Rihachi ! Descends !'], ['Rihachi', 'J’aimerais bien !', { mood: 'peur' }],
    ['Rihachi', 'Ça s’ouvre d’en bas et ça se ferme d’en haut ! Je n’ai jamais prétendu que c’était pratique !', { mood: 'peur' }],
  ],
  suna: [['gonza', 'Je constate que je suis en l’air. Que quelqu’un le note.', { mood: 'épuisé' }]],
  iwa: [['Une voix', 'Vous faites quoi, dans la vie ?'], ['Isokichi', 'Des cloches. Je les sonne.'], ['Une voix', 'Ah. C’est vous.', { mood: 'colère' }]],
  kumo: [['densuke', 'On est montés pour voir. On voit très bien.', { mood: 'doute' }], ['Une voix', 'Il voit quoi ?'], ['densuke', 'Vous.']],
  kiri: [['oshima', 'Mon petit, ne me lâche pas la ceinture. Tu es de quelle ville ?'], ['Une voix', 'De Gorota, madame.', { mood: 'peur' }], ['oshima', 'Ça ne se tient pas moins bien.', { mood: 'ruse' }]],
  ame: [],
}
const PARDONS = [
  ['Une voix', 'Pardon ! Je vous prenais pour quelqu’un d’autre ! Vous alliez par là ?', { mood: 'peur' }],
  ['Une voix', 'Rien de cassé ? Debout, debout. Le vent est à gauche.'],
  ['Une voix', 'Encore vous ? Tenez-le par le manche, cette fois.', { mood: 'doute' }],
  ['Une voix', 'Ça retombe par ici ! Quelqu’un pour relancer ?'],
]
const LEGER = [
  ['Rihachi', 'Fermé ! Fermé, le parapluie ! Il faut peser !', { mood: 'peur' }],
  ['Une voix', 'Ça s’est posé comme une feuille. Il faut tomber, là, pas se poser !'],
]
const ENCORE = [['Une voix', 'Celui-là est déjà fermé ! Je vous assure !', { mood: 'peur' }], ['Une voix', 'Encore ? Et mes bras, on y pense, à mes bras ?', { mood: 'épuisé' }]]
const REBONDS = [
  ['daigen', 'Pardon ! C’est complet ! On est huit sur le soufflet, on se fait légers !', { mood: 'peine' }],
  ['Une voix', 'C’est encore la même personne. Bonsoir.', { mood: 'doute' }],
  ['Une voix', 'Poussez-vous. Je crois que ça insiste.'],
]
const BANNIERE = [['kanbei', 'Tendez. Bien. Il en reste deux comme ça.'], ['kanbei', 'Tendez. Le tissu a trente ans. Il en reste une.'], ['kanbei', 'C’était la dernière. Elle s’est décousue juste à la bouche.', { mood: 'peine' }]]
const LAMPE_DIT = [['yorie', 'Ce vent me pousse dans le dos. C’est bien le premier à ne pas m’avoir demandé la permission.', { mood: 'ruse' }]]
const BASSE = [['yorie', 'Il me reste une main et un bout de mèche. Dépêche-toi un peu, là-haut.', { mood: 'peur' }]]
const NOIR = [['Une voix', 'Qui a éteint ?', { mood: 'peur' }], ['Une autre voix', 'Je tape sur qui, là ?'], ['Une voix', 'Sur moi. Ça va, continuez. Non, arrêtez. On est où ?', { mood: 'doute' }]]
const BAS = [
  [['Une voix', 'Pardon ! Je vous prenais pour un gris !', { mood: 'peur' }], ['Une autre voix', 'Je suis un gris.'], ['Une voix', 'Ah. Alors non.']],
  ['Une voix', 'Attention à la tête ! Ça vole bas !', { mood: 'peur' }],
]
const ARRIVEES = {
  suna: [['Rihachi', 'Lâche ! Lâche donc ! Il attend que ça, lui !', { mood: 'colère' }]],
  iwa: [['Isokichi', 'Trois coups, on souffle ! Au quatrième, on boit ! C’est dans le contrat !', { mood: 'colère' }], ['Une voix de Gorota', 'Buvez !']],
  kumo: [['densuke', 'On a grimpé dessus. Il a penché. Trente et une cordes, et personne ne veut descendre en premier.', { mood: 'doute' }]],
  kiri: [['oshima', 'Le nôtre ? Regarde les lanternes, mon petit. Là où elles s’écartent, c’est que ça souffle.', { mood: 'ruse' }]],
  ame: [['daigen', 'Pardon ! Le nôtre est occupé !', { mood: 'peine' }]],
}
const AIR = [
  [['Une voix', 'Vous faites quoi, dans la vie ?'], ['Une autre voix', 'Des seaux.'], ['Une voix', 'Ah. J’en ai un de chez vous. Il fuit.', { mood: 'doute' }]],
  [['Une voix', 'Si on lâche tous ensemble, on tombe tous ensemble ?'], ['Une autre voix', 'C’est ce que je crains.', { mood: 'peur' }]],
  [['takeru', 'Ça marche ! Rinô, ça marche ! Il ne faut surtout pas le lui dire !', { mood: 'joie' }], ['rino', 'Ça entend, un parapluie ouvert. C’est même fait pour.']],
]
