import { Group, Matrix4, Vector3 } from 'three'
import { Batch, CLOTH, TAU, V, WOOD, array, tint } from '../../../geo.js'
import { OS, corps } from '../armee/corps.js'
import { DEBOUT, pose } from '../double.js'
import { acte } from '../theatre.js'
import { barge } from './barge.js'
import { brume } from './brume.js'
import { duo } from './duo.js'
import { CORPS } from './gens.js'
import { aube } from './est.js'
import { EAU, EST, GUE, NORD, OUEST, PONT, PONT2, SUD, TISSUS, armee, bateau, quelqu_un, riviere } from './lieu.js'
import { bol, chaudron, haricots, mantelet } from './marmite.js'
import { ADOSSE, ARME, ENCAISSE, EPAULE, GARDE, GENOU, MARMITE, MARMITE_PART, PARE_D, PARE_G, RIPOSTE } from './poses.js'
import { DEG, ronde, vagues, wrap } from './ronde.js'
import { corde } from './tables.js'

// 6. The ford. The same round as on the bridge, standing on the water, with two
// armies up to their thighs around it. Then a wall between them, and a pot.
const { sin, cos, abs, hypot, min, max, exp, sqrt, PI, atan2 } = Math
const P = GUE, BARGE = { x: 95.2, z: 24.05 }, SOUPE = { x: 83.2, z: 25.1 }
const LOIN = { x: 82.9, z: 23.75 }, SEUL = { x: 75.6, z: 23.75 }, FRAPPE = { x: 77.35, z: 22.75 } // the hero, Takeru, and the mallet
const PAIRES = [
  [1.2, 0], [1.4, 180], [4.4, 55], [4.6, 238], [7.6, 318, 'maillet'], [7.8, 140], [10.4, 20], [10.6, 200],
  [17.4, 80], [17.6, 262], [20.4, 345], [20.6, 160, 'maillet'], [23.4, 40], [23.6, 222], [26.2, 300], [26.4, 118],
  [32.4, 10], [32.6, 190], [35.4, 65, 'maillet'], [35.6, 248],
]
const ATTENTE = [0, 38, 74, 106, 142, 180, 218, 254, 286, 322]
const NOYES = [{ a: 12.6, camp: 0 }, { a: 28.6, camp: 1 }] // nobody strikes while he pulls somebody out
const HEURE = 4.7, ASSEZ = 0.72, PLEIN = 40, ECUME = 0xe4f0f2
const doux = (a, b, k, dt) => a + (b - a) * (1 - exp(-dt * k)), rampe = (x) => { const t = min(1, max(0, x)); return t * t * (3 - 2 * t) }
// Back with a heel, one hand out: the river gives nothing to hold on to.
const GLISSE = pose(GENOU, { hanches: [0.02, 0.4, 0.1, 0.16, 0.5, 0.12], torse: [-0.2, 0.34, 0.12], g: [-0.42, 0.02, 0.06, -1, -0.3, 0.6, -0.4, 0.8, 0.1] })
const REGARDE = pose(DEBOUT, { hanches: [0, 0.03, 0, 0.02, 0, 0], d: [0.27, -0.03, -0.06, 0.8, -0.4, 0.5, 0.2, -0.6, 1], g: [-0.27, -0.03, -0.04, -0.8, -0.4, 0.5, -0.3, 0.1, 0.3] })

// What keeps the soup where it is: a pole, a rope, and a cloth that was a sign.
function perche(parent, celMat) {
  const b = new Batch(), g = new Group()
  b.pipe(array(9, (i) => V(0.02 * sin(i), -1.5 + 0.44 * i, 0.012 * i)), 0.036, 0xa89a58, WOOD, 9)
  for (let i = 0; i < 4; i++) b.lathe(0.02 * sin(1 + 2 * i), -1.05 + 0.88 * i, 0.012 * (1 + 2 * i), [[-0.012, 0.036], [0, 0.042], [0.012, 0.036]], 0x7f743f, WOOD, 9)
  b.pipe(array(33, (i) => { const a = (i * TAU) / 8; return V(0.02 + 0.045 * cos(a), 0.62 + 0.003 * i, 0.055 + 0.045 * sin(a)) }), 0.012, 0xd2bd8c, CLOTH, 5)
  b.skin(array(7, (j) => array(9, (i) => { const u = i / 8, v = j / 6; return V(0.03 + 0.46 * u, 1.86 - 0.5 * v + 0.02 * sin(u * 5), 0.09 + 0.035 * sin(u * 7 + v * 2) * u) })), (i, j) => tint(j > 1 && j < 5 && i > 1 && i < 6 ? 0x9a3226 : 0xe6dcc0, 0.95 + 0.05 * sin(i + j)), CLOTH, true, false)
  b.mesh(g, celMat)
  parent.add(g)
  return g
}

export default acte({ heure: 2, sur: 'Cinq heures dix · canard : présent, se pousse', nom: 'Vous, tu', gens: ['heita', 'gorobei', 'hatsuno', 'masuo'].map((k) => CORPS[k]) }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard, celMat = ctx.game?.celMat, vu = t.vu, flags = ctx.save?.flags ?? {}, scene = new Group(), W = new Vector3(), W2 = new Vector3(), M4 = new Matrix4()
  if (vu) ctx.root.add(scene)
  const depart = min(2, run.gue ?? 0), essai = t.essai
  run.repeches = max(run.repeches ?? 9, 9)
  // What was read on the bridge does not count here: he has to be read again.
  const lus = run.avant ?? 0, lu = () => (run.avant ?? 0) - lus
  t.pose(P.x, P.z, NORD)
  t.brise(0.25, 0.15, 0.5)
  const { M, canard } = riviere(t, { canard: depart ? [79.4, 21.4] : [76.5, 24.7] })
  const voile = brume(t, { force: depart ? 0.4 : 0.85, film: 6 }), est = aube(t, { k: [0.04, 0.55, 0.62][depart], but: 0.5, vite: 0.0075, voile })
  voile.but = depart ? 0.35 : 0.5, voile.vite = 0.08
  t.flou = 4
  voile.ouvre(P.x, P.z, depart ? 15 : 1.5, { sec: true })
  // The two bridges close the picture: the mist is behind their rail or in front, never across.
  const rail = (v) => {
    if (!v) return
    const dx = v.to.x - v.from.x, d = dx < 0 ? v.from.x - PONT.x - PONT.demi : PONT2.x - PONT.demi - v.from.x
    voile.fixe = abs(dx) > 0.4 * abs(v.to.z - v.from.z) && d > 8 ? voile.cale(d) : null
  }
  const pluie = haricots(t, M)
  let etape = 'film', V_ = null, age = 0, gel = 0, tombe = 0, horloge = 0, zoom = 0, glisse = 0, penche = 0, manques = 0, attends = 0, flotteurs = 0, halte = 0, traces = null, image = {}, orbite = 0, phi = 0, dphi = 0, appuis = 0, dernier = 0, tour = 0

  // ---- who is there: two ranks on each bank, and as many in the water
  const rangs = [0, 1].map((camp) => armee(t, camp, { n: 22, x0: 66, x1: 86, lumiere: 0.36 }))
  const gue = [0, 1].map((camp) => array(20, (i) => {
    const r = (i / 7) | 0, x = 72.4 + 1.18 * ((i % 7) + 0.5 * (r % 2)) + 0.3 * (rnd() - 0.5), z = camp ? 28.2 + 0.92 * r : 19.8 - 0.92 * r
    const f = b.recrute({ camp, x, z: depart ? z : z + (camp ? 1.4 : -1.4) * (1 - 0.3 * r), yaw: camp ? NORD : SUD, kit: ['lance', 'baton', 'maillet', 'lance', camp ? 'hachoir' : 'sabre', 'faux', 'lance'][(i * 3 + camp) % 7], extra: ['foulard', ...(rnd() < 0.3 ? ['brassard'] : [])], couleur: TISSUS[camp] })
    f.sec = true, f.etat = 'garde', f.place = { x, z }
    return f
  }))
  const tous = gue.flat(), hatsuno = quelqu_un(t, 'hatsuno', 78.3, 16.9, SUD), masuo = quelqu_un(t, 'masuo', 73.7, 31.1, NORD)
  // Everybody who only looks keeps their eyes on the middle.
  for (const f of [...tous, ...rangs.flat()]) f.regard = { x: P.x, z: P.z }

  // ---- the infirmary, and the soup
  const B = vu ? barge(scene, celMat) : null, amarre = vu ? corde(scene, celMat) : null, bord = []
  const aBord = (f, a, z, yaw, geste) => { f.etat = 'scene', f.solide = false, f.sec = f.tient = true, bord.push({ f, a, z, yaw }), geste && b.joue(f, geste, { fade: 0, tenir: true }) }
  const heita = quelqu_un(t, 'heita', BARGE.x - 2.9, BARGE.z, OUEST)
  aBord(heita, -2.9, -0.35, OUEST)
  aBord(b.recrute({ camp: 0, x: BARGE.x, z: BARGE.z, yaw: SUD, kit: 'libre', extra: ['foulard'], couleur: TISSUS[0] }), -1.5, -0.6, SUD, 'assis')
  aBord(b.recrute({ camp: 1, x: BARGE.x, z: BARGE.z, yaw: NORD, kit: 'libre', extra: ['foulard'], couleur: TISSUS[1] }), -0.6, 0.55, NORD, 'assis')
  const soupe = bateau(t, M, { x: depart ? SOUPE.x : 95.6, z: depart ? SOUPE.z : 27.7, yaw: OUEST, seed: 4, teinte: 0x7a4a34, camp: 2 })
  const goro = quelqu_un(t, 'gorobei', soupe.x, soupe.z, OUEST)
  goro.etat = 'scene', goro.solide = false, goro.sec = goro.tient = true
  soupe.gens.push({ f: goro, cote: -0.12, long: 0.85, haut: 0.1, tour: 0 })
  const pieu = vu ? perche(scene, celMat) : null, noeud = vu ? corde(scene, celMat) : null
  pieu?.position.set(82.5, EAU, 26.35)
  const pot = vu ? chaudron(scene, celMat) : null, bols = vu ? array(6, () => bol(scene, celMat, { plein: false })) : [], servi = vu ? bol(scene, celMat) : null, couvre = vu ? new Group() : null
  if (vu) servi.visible = false, scene.add(couvre), pot.couvercle.removeFromParent(), couvre.add(pot.couvercle), pot.couvercle.position.set(0, 0, 0)
  const Pt = { etat: depart === 2 ? 'flotte' : 'bord', x: 79.1, y: EAU, z: 20.9, yaw: 0, tang: 0, roul: 0, k: 0, t: 0, plein: depart === 2 ? 0.06 : 1, bob: 0, chemin: null }, Cv = { etat: depart === 2 ? 'eau' : 'pot', x: 80.6, y: EAU, z: 22.2, vx: 0, vy: 0, vz: 0, a: 0, w: 0 }

  // ---- the pair
  const FEN = 0.35 + 0.05 * min(2, essai)
  const R = ronde({ x: P.x, z: P.z, cap: depart === 2 ? OUEST : NORD, accord: 0.05, souffle: 1, poids: [1.25, 1.15, 1.05, 0.95, 0.8, 0.65][min(5, essai)], fenetre: FEN, repit: essai ? 0.5 : 0, sur })
  const D = duo(t, R, { bas: true }), H = D.hero, T = D.takeru
  D.libre = true
  const phare = t.marque({ kind: 3, x: P.x, z: P.z, y: EAU, w: 1, d: 1, colour: [0.45, 0.95, 0.75], value: 1, force: 0 })
  const la = (w, x, z, yaw, p) => (w.place(x, z, yaw), w.tient(p, { sec: true }))
  const face = (a, c, h = 1.42) => a.regarde({ get x() { return c.x }, get z() { return c.z }, get y() { return c.y + h - (c.n?.[1] ?? 0) } })
  // Back to back on that heading. In a film nobody else puts them there.
  const colle = (cap, vite = 0) => {
    R.theta = cap, R.tak = wrap(cap + PI), R.omega = 0, D.libre = false, H.regarde(null), T.regarde(null)
    for (const [w, s] of [[H, -1], [T, 1]]) w.place(P.x + 0.17 * s * sin(cap), P.z + 0.17 * s * cos(cap), s < 0 ? cap : R.tak), w.tient(ADOSSE, vite ? { vite } : { sec: true })
  }

  // Lips follow the words. Takeru's have not stopped since the mist.
  const voix = { hero: H, takeru: T }, levres = (qui, s) => { if (voix[qui]) voix[qui].mot = s }, lire = (x) => 0.6 + x.length / 17
  let muet = depart < 2, mots = []
  const dis = (list, puis = null) => { mots.push(...list.map((l) => ({ l })), ...(puis ? [{ puis }] : [])) }
  const parle = () => t.parle || mots.length > 0
  function parole(dt) {
    if (!mots.length || t.parle || t.film) return
    if (mots[0].att > 0) return void (mots[0].att -= dt)
    const m = mots.shift()
    if (m.puis) return m.puis()
    if (!m.l) return
    levres(m.l[0], lire(m.l[1]))
    t.dis([m.l])
  }
  // Heights of this phase are those of the world: half of a shot is over the bank, half over the water.
  const haut = (p) => p && [p[0], p[1] - t.sol(p[0], p[2]), p[2]]
  const plan = (shots, puis) => { mots = [], etape = 'film', t.ui.etat.touche = null, (t.ui.etat.troupe = []), t.plan(shots.map((s) => ({ ...s, de: haut(s.de), vers: haut(s.vers), de2: haut(s.de2), vers2: haut(s.vers2), quand: [...(s.quand ?? []), ...(s.dit ?? []).map(([a, q, x]) => [a, () => levres(q, lire(x))])] })), () => { const s = shots.at(-1); puis(), t.film || (image.view = etape === 'lancer' ? vueTir() : ['vague', 'seul'].includes(etape) ? cadre(0, 0) : tenue(s)) }) }
  // The frame after the last one has no camera of its own.
  const au = (p) => ({ x: p[0], y: p[1], z: p[2] }), tenue = (s) => ({ from: au(s.de2 ?? s.de), to: au(s.vers2 ?? s.vers), fov: s.fov })
  const os = (f, nom, l = [0, 0, 0]) => { const i = OS.indexOf(nom); return new Vector3(...l).applyMatrix4(t.army.bone(f, i, M4).multiply(corps(f.body).rest[i])) }

  // ---- water that answers
  // Something that ploughs the water: a ring now and then, or they add up to white.
  let ronds = 0
  const sillon = (x, z, k) => gerbe(x, z, k, ++ronds % 5 === 0)
  const gerbe = (x, z, k = 1, rond = true) => { rond && M.rond(x, z, 0.8 + 0.5 * k), t.dust.souffle(x, EAU + 0.12, z, { n: Math.round(4 + 6 * k), r: 0.25 + 0.15 * k, size: 0.3 + 0.14 * k, colour: ECUME, force: 1.5 + 1.6 * k, life: 0.55 + 0.25 * k, alpha: 0.5 }) }

  // ---- the ones who come, from everywhere this time
  const slots = ATTENTE.map((deg) => ({ deg, r: 3.6 + 0.4 * rnd(), f: null, etat: 'vide', pas: 0.4 + 2 * rnd(), camp: cos(deg * DEG) > 0.01 ? 0 : cos(deg * DEG) < -0.01 ? 1 : rnd() < 0.5 ? 0 : 1 })), signes = new Map(), vols = [], epaves = []
  const lieu = (deg, r) => ({ x: P.x + max(-3.85, min(3.85, sin(deg * DEG) * r)), z: min(P.z + 2.75, P.z - cos(deg * DEG) * r) })
  const bon = (f) => f.etat === 'garde' && f.arme && !f.pris
  function appelle(s) {
    const q = lieu(s.deg, s.r)
    let best = null, far = 1e9
    for (const f of gue[s.camp]) if (bon(f)) { const d = hypot(f.p.x - q.x, f.p.z - q.z); if (d < far) far = d, best = f }
    if (!best) return
    s.f = best, s.etat = 'vient'
    best.etat = 'scene', best.alerte = true, best.regard = { x: P.x, z: P.z }
    best.but = { ...q, pace: far > 4 ? 3.6 : 2.6, stop: 0.2 }
    // The bank sends somebody else into the water.
    const f = rangs[s.camp].find((f) => f.etat === 'garde' && f.arme && f.kit !== 'lanterne' && !f.basse && f.p.x > 72 && f.p.x < 80)
    if (f && gue[s.camp].filter(bon).length < 9) rangs[s.camp].splice(rangs[s.camp].indexOf(f), 1), (f.sec = true), (f.place = { ...best.place }), (f.but = { ...f.place, pace: 2, yaw: s.camp ? NORD : SUD }), gue[s.camp].push(f)
  }
  function rends(s) {
    const f = s.f
    s.f = null, s.etat = 'vide'
    if (!f || f.etat === 'terre') return
    f.etat = 'garde', f.alerte = false
    f.but = { ...f.place, pace: 1.6, yaw: f.camp ? NORD : SUD }
  }
  function attaque(c) {
    const deg = -c.cap / DEG
    let best = null, note = 1e9
    for (const s of slots) if (s.f && (s.etat === 'attend' || s.etat === 'vient')) {
      const d = abs(wrap((s.deg - deg) * DEG)) + (s.etat === 'vient' ? 0.5 : 0) + (c.qui && s.f === c.qui ? -1.2 : 0)
      if (d < note) note = d, best = s
    }
    if (etape !== 'plein') signes.set(c, t.marque({ kind: 2, x: P.x, z: P.z, y: EAU, w: 5, d: 0.26, yaw: 0, colour: c.arme === 'maillet' ? [1, 0.42, 0.2] : [1, 0.86, 0.58], value: 1, force: 0 }))
    if (!best) return
    const f = best.f
    c.slot = best, c.f = c.qui = f
    best.etat = 'attaque'
    f.but = { ...lieu(deg, f.style === 'hampe' ? 2 : 1.62), pace: 3.4, stop: 0.08 }
    f.regard = { x: P.x, z: P.z }
  }
  function trait(c) {
    const m = signes.get(c)
    if (!m) return
    const f = c.f?.p ?? lieu(-c.cap / DEG, 3), dx = P.x - f.x, dz = P.z - f.z, d = hypot(dx, dz) || 1, q = 1 - max(0, c.t) / c.delai, l = max(0.12, q) * (d - 0.35)
    Object.assign(m, { x: f.x + (dx / d) * (0.3 + l / 2), z: f.z + (dz / d) * (0.3 + l / 2), w: l / 2, yaw: atan2(-dz, dx), dirty: true })
    m.force = 0.35 + 0.6 * q
  }
  function lache(c, etat = 'attend') {
    signes.get(c)?.clear(), signes.delete(c)
    const s = c.slot
    if (!s || s.f !== c.f) return
    s.etat = etat
    s.f.but = { ...lieu(s.deg, s.r), pace: 1.9, stop: 0.2 }
  }
  // Up it goes, turning, then it floats away under the first bridge.
  function vole(f, dx, dz, haut = 1.9, loin = 1) {
    const o = b.depose(f)
    if (!o) return null
    const side = rnd() < 0.5 ? 1 : -1, v = { o, t: 0, s: 0.62 + 0.14 * haut, haut, x0: f.p.x, y0: EAU + 0.9, z0: f.p.z, x: f.p.x + loin * (dx * (1.2 + 1.4 * rnd()) - dz * side * 1.5), z: max(18, min(30, f.p.z + loin * (dz * (1.2 + 1.4 * rnd()) + dx * side * 1.5))), yaw: o.yaw, tour: side * (7 + 5 * rnd()) }
    vols.push(v)
    return v
  }
  function renvoie(c, fort) {
    const f = c.f, dx = -sin(c.cap), dz = -cos(c.cap), cx = P.x + dx * 1.05, cz = P.z + dz * 1.05, y = EAU + 0.95
    signes.get(c)?.clear(), signes.delete(c)
    t.dust.choc(cx, y, cz, { n: fort ? 16 : 8, force: fort ? 5 : 3 })
    t.son.acier(0, fort ? 1 : 0.6), t.son.bois(0, 0.9)
    if (!f) return
    vole(f, dx, dz)
    f.flash = 0.32
    // Sitting down here means water up to the chin.
    b.assied(f)
    b.projette(f, dx * 6.5, dz * 6.5, R.double ? 2.15 : fort ? 1.25 : 0.87)
    gerbe(f.p.x + dx * 0.4, f.p.z + dz * 0.4, fort ? 1.6 : 1), t.son.plouf(2, fort ? 0.8 : 0.5)
    const s = c.slot
    if (s?.f === f) s.f = null, s.etat = 'vide', s.pas = 0.6 + rnd()
    t.apres(2 + 1.4 * rnd(), () => b.tous.includes(f) && b.joue(f, 'genou', { fade: 0.4, vite: 1.4, puis: () => { b.libre(f), (f.etat = 'garde'), (f.alerte = false), (f.regard = { x: P.x, z: P.z }), (f.but = { x: f.place.x, z: f.camp ? 29.9 : 18.1, pace: 1.1, yaw: f.camp ? NORD : SUD }), gerbe(f.p.x, f.p.z, 0.4) } }))
  }
  function sur(type, c) {
    // In the round where nothing is missed, whoever stands there gives it back.
    if (etape === 'plein' && type === 'riposte') c.sur = R.garde(c.cap)
    D?.vit(type, c)
    if (type === 'arme') attaque(c)
    else if (type === 'coup') {
      const f = c.f
      if (f?.style && f.arme && f.etat === 'scene') { const nom = (f.style === 'hampe' ? 'hampe' : 'arme') + '.haut'; b.joue(f, nom, { fade: 0.07, vite: min(1.6, (0.48 * t.army.seconds(nom)) / 0.3) }) }
    } else if (type === 'riposte') {
      gel = etape === 'plein' ? 0.05 : c.sur === 'takeru' ? 0.03 : 0.075
      t.secoue(c.sur === 'takeru' ? 0.4 : 0.75)
      renvoie(c, c.sur !== 'takeru' || etape === 'plein')
      gerbe(R.x, R.z, 0.5)
    } else if (type === 'pare' || type === 'recule') {
      const f = c.f, dx = -sin(c.cap), dz = -cos(c.cap)
      t.son.bois(0, 0.85), t.dust.copeaux(P.x + dx * 1.05, EAU + 0.95, P.z + dz * 1.05, { n: 4, force: 2.2, size: 0.07 })
      t.secoue(type === 'recule' ? 0.7 : 0.3), M.rond(R.x, R.z, 0.7)
      if (f?.etat === 'scene' && f.style) b.joue(f, f.style + '.touche', { fade: 0.05 }), (f.vx = dx * 3), (f.vz = dz * 3)
      lache(c)
    } else if (type === 'touche') {
      t.son.impact(0.55), t.secoue(1.2), gerbe(R.x, R.z, 1.2)
      gel = 0.06
      lache(c)
    } else if (type === 'signe') {
      if (c.signe === 1) t.son.corde(520, 0, 0.18)
      else if (c.signe === 2) t.son.haleine(1), R.menace({ cap: R.tak + 32 * DEG, delai: 1.3 })
      // A heel that slides on water makes a sound of its own.
      else for (const s of [0, 0.22, 0.34]) t.apres(s, () => { t.son.ploc?.(0), M.rond(T.x - 0.3 * sin(R.tak - PI / 2), T.z - 0.3 * cos(R.tak - PI / 2), 0.8) })
    } else if (type === 'glisse') t.son.plouf(0, 0.5), t.secoue(0.6), gerbe(T.x, T.z, 1.2)
    else if (type === 'avant') {
      t.son.clochette(0), t.son.signe(3)
      run.avant = (run.avant ?? 0) + 1
    } else if (type === 'apres') t.son.bois(0, 1), (run.apres = (run.apres ?? 0) + 1), manques++
    else if (type === 'rate') (run.rates = (run.rates ?? 0) + 1), manques++
    else if (type === 'assis') {
      etape = 'tombe', tombe = 0
      t.foule(0), t.son.plouf(0, 1), gerbe(P.x, P.z, 2)
      for (const s of slots) if (s.f) (s.f.alerte = false), (s.f.but = null)
      for (const m of signes.values()) m.clear()
      signes.clear()
      T.prend('g', null)
      canard.va(P.x + 1.7, P.z + 1.2)
    }
  }

  // ---- 6a. All pairs, nowhere to look
  const noyes = NOYES.map((o) => ({ ...o, etat: 'loin', t: 0, f: null }))
  function commence() {
    etape = 'vague', age = horloge = 0
    colle(NORD)
    V_ = vagues(R, PAIRES.filter((c, n) => essai < 5 || (n >> 1) % (essai < 7 ? 3 : 2) < (essai < 7 ? 2 : 1)).map((c) => [...c]), {})
    enTout = V_.reste
    t.lentille(), t.foule(0.8)
    if (essai) return
    t.apres(5.6, () => etape === 'vague' && dis([['hero', 'Tu dis quoi ?', { mood: 'doute' }], ['takeru', 'Rien. Tournez.']]))
  }
  let enTout = 1, renfort = 0
  // Somebody comes down the channel on his back, with the resignation of a plank.
  function secours(dt) {
    let occupe = false
    for (const n of noyes) {
      if (n.etat === 'loin') {
        if (age < n.a || R.trou.etat !== 'ferme') continue
        const f = n.f = b.recrute({ camp: n.camp, x: 82.4, z: 24.2, yaw: EST, kit: 'libre', extra: ['foulard'], couleur: TISSUS[n.camp] })
        f.etat = 'scene', f.solide = false, f.sec = f.tient = true
        b.joue(f, 'couche', { fade: 0, tenir: true })
        n.etat = 'derive', n.x = 82.4, n.z = 24.2
      }
      if (n.etat === 'fait') continue
      const f = n.f
      n.t += dt
      if (n.etat === 'derive') {
        occupe = true
        // On his side, whichever it is: he does not turn round for it.
        const cote = cos(R.tak) > 0 ? -1 : 1
        n.z += (P.z + 1.22 * cote - n.z) * (1 - exp(-dt * 1.1)), n.x -= 1.75 * dt
        f.p.x = n.x, f.p.z = n.z, f.gy = EAU - 0.13 + 0.02 * sin(n.t * 3), f.yaw = EST
        if ((n.r = (n.r ?? 0) - dt) < 0) n.r = 0.4, M.rond(n.x, n.z, 0.7)
        if (n.x < P.x + 0.75) {
          n.etat = 'tire', n.t = 0, n.y = f.gy
          T.prend('g', () => W2.set(f.p.x, max(EAU + 0.1, f.gy + 1.1), f.p.z))
          b.joue(f, 'genou', { fade: 0.35, vite: 1.2, puis: () => b.joue(f, 'regarde', { fade: 0.3, tenir: true }) })
          t.son.plouf(1, 0.6), gerbe(n.x, n.z, 1.2)
        }
      } else if (n.etat === 'tire') {
        occupe = n.t < 1.6
        const k = rampe(n.t / 0.8)
        f.gy = n.y + (-1.45 - n.y) * k, f.yaw = EST + (n.camp ? PI / 2 : -PI / 2) * k
        if (n.t > 0.8 && !n.dit) {
          n.dit = true, run.repeches = max(run.repeches, 10 + n.camp)
          dis(n.camp ? [['takeru', 'Onze. Vous aussi, vous avez pied.', { mood: 'épuisé' }], ['Un soldat', 'Je sais. Je me reposais.', { mood: 'épuisé' }]] : [['takeru', 'Dix. Vous avez pied.', { mood: 'épuisé' }], ['Un soldat', 'Ah. Merci.', { mood: 'doute' }]])
        }
        if (n.t > 1.5) {
          n.etat = 'fait'
          T.prend('g', null)
          b.libre(f), f.tient = false, f.etat = 'garde', f.regard = null
          f.but = { x: 73 + 5 * rnd(), z: n.camp ? 29.6 : 18.3, pace: 1.2, yaw: n.camp ? SUD : NORD }
        }
      }
    }
    return occupe
  }
  // The soup comes down at a quarter past, with its lid on.
  const service = { etat: depart ? 'mange' : 'loin', t: 0, f: null, dit: false }
  function cantine(dt) {
    const s = service
    if (s.etat === 'loin' && etape === 'vague' && age > 15) s.etat = 'vient'
    if (s.etat === 'vient') {
      const dx = SOUPE.x - soupe.x, dz = SOUPE.z - soupe.z, d = hypot(dx, dz)
      soupe.vx = doux(soupe.vx, dx * min(0.95, 4.2 / max(0.5, d)), 2, dt), soupe.vz = doux(soupe.vz, dz * min(0.95, 4.2 / max(0.5, d)), 2, dt)
      if (!s.dit && d < 5.5) s.dit = true, dis([['gorobei', 'Un bol chacun ! Vous vous taperez dessus après !', { mood: 'colère' }]]), b.joue(goro, 'crie', { fade: 0.2 })
      if (d < 0.35) soupe.vx = soupe.vz = 0, soupe.secoue(0.7), t.son.bois(5, 0.7), (s.etat = 'sert'), (s.t = 0)
    }
    if (s.etat === 'sert') {
      s.t += dt
      if (!s.f && s.t > 0.8) {
        const f = gue[1].filter(bon).sort((a, c) => hypot(a.p.x - 80.1, a.p.z - 26) - hypot(c.p.x - 80.1, c.p.z - 26))[0]
        if (!f) return
        s.f = f, f.pris = true, f.etat = 'scene', f.regard = { x: SOUPE.x, z: SOUPE.z }
        // He looks at his spear, he looks at the pot. It takes him one second.
        vole(f, 0, 1, 0.3, 0.4)
        f.but = { x: 80.15, z: 25.75, pace: 1.5, yaw: EST, stop: 0.1, arrive: () => { s.etat = 'donne', s.t = 0, b.joue(goro, 'tend', { fade: 0.2, tenir: true }), b.joue(f, 'recoit', { fade: 0.3, tenir: true, vite: 0.7 }) } }
      }
    }
    if (s.etat === 'donne' && (s.t += dt) > 1) {
      s.etat = 'mange', b.joue(goro, 'regarde', { fade: 0.4, tenir: true }), t.son.toc(4)
      // It is said low, and it is the first good news of the night: heads turn.
      t.apres(1.6, () => etape === 'vague' && dis([['Un soldat', 'Elle est chaude.', { mood: 'doute' }], ['gorobei', 'Bien sûr qu’elle est chaude !', { mood: 'colère' }]]))
      for (const f of gue.flat()) if (f.etat === 'garde' && hypot(f.p.x - 80, f.p.z - 26) < 4.5) f.regard = { x: 80.15, z: 25.75 }
    }
  }

  // ---- 6b. A door between them
  const mur = { on: false, g: null, z: 17.2, v: 0, gens: [] }
  function separe() {
    run.gue = 1
    for (const s of slots) rends(s)
    for (const m of signes.values()) m.clear()
    signes.clear()
    est.but = 0.62, est.vite = 0.02
    dresse(17.2)
    // Whoever stands in the way of a wall gets out of it.
    for (const f of [...gue[0], ...gue[1]]) if (f.etat === 'garde' && abs(f.p.x - P.x) < 1.5) f.but = { x: P.x + (f.p.x < P.x ? -1.75 : 1.75) - 0.3 * rnd(), z: f.p.z, pace: 2.4, yaw: f.camp ? NORD : SUD }
    plan(PORTE_(), lancer)
  }
  // The door, and the ten who carry it.
  function dresse(z) {
    if (vu) mur.g = mantelet(scene, celMat), (mur.g.rotation.y = PI / 2)
    mur.on = true, mur.z = z, mur.v = 0
    mur.gens = array(10, (i) => {
      const f = b.recrute({ camp: 0, x: P.x + (i % 2 ? 0.46 : -0.46), z: z + 0.56 * (((i / 2) | 0) - 2), yaw: SUD, kit: 'libre', extra: ['foulard'], couleur: TISSUS[0] })
      f.etat = 'scene', f.solide = false, f.sec = f.tient = true
      b.joue(f, 'pousse', { fade: 0, tenir: true, vite: 1.5 + 0.2 * rnd() })
      return f
    })
  }
  const PORTE_ = () => [
      { de: [78.75, 1.5, 19.6], vers: [78.25, 1.38, 16.9], de2: [78.7, 1.5, 19.25], fov: 36, s: 3.3, quand: [[0, () => { hatsuno.regard = null, (hatsuno.yaw = SUD + 0.35), colle(OUEST), b.joue(hatsuno, 'eclaire', { fade: 0.2 }) }]], dit: [[0.3, 'Hatsuno', 'Séparez-les ! On dirait une seule bête !', { mood: 'colère' }]] },
      { de: [80.3, 1.9, 27.1], vers: [P.x - 0.2, 0.05, 21.9], de2: [79.9, 1.5, 27], vers2: [P.x + 0.2, 0.1, 24.3], fov: 50, s: 4.2, dur: true, quand: [
        [0, () => { colle(OUEST), (mur.z = 17.6), (mur.v = 4.7), t.foule(1), T.regarde({ x: P.x, y: 0.6, z: 18 }), H.regarde({ x: P.x, y: 0.6, z: 18 }) }],
        [0.95, () => { D.libre = true, H.regarde(null), T.regarde(null), t.son.bois(0, 1), t.son.impact(0.7), t.secoue(1.4), gerbe(P.x, P.z, 1.8), H.tient(ENCAISSE, { vite: 26 }), T.tient(ENCAISSE, { vite: 26 }), (tour = 0.001) }],
        [1.3, () => t.crie('Une voix du sud', 'C’est ma porte, ça !', { mood: 'colère' })],
      ] },
      { de: [80.4, 0.55, 21.6], vers: [82.6, 0.35, 23.9], de2: [80.6, 0.6, 21.8], fov: 44, s: 2.2, dur: true, quand: [[0, () => { separes(), H.tient(GLISSE, { sec: true }), gerbe(LOIN.x - 0.4, LOIN.z, 1.8), soupe.secoue(1.4), t.son.bois(0, 0.8) }], [0.9, () => { H.tient(GARDE, { vite: 8 }), H.regarde({ x: SEUL.x, y: 0.6, z: SEUL.z }) }]] },
  ]
  // Where everybody is when there are seven metres between them.
  const pique = [], jet = { t: 0, k: 0, n: run.marmites ?? 0, tenu: false, etat: 'non', s: 0 }
  let maillet = null
  function separes() {
    D.libre = true, tour = 0
    la(H, LOIN.x, LOIN.z, OUEST, GARDE), la(T, SEUL.x, SEUL.z, OUEST, PARE_G)
    H.regarde(null), T.regarde(null), H.prend('g', null), H.prend('d', null)
    t.pose(LOIN.x, LOIN.z, OUEST)
    mur.v = 0, mur.z = max(mur.z, 28.4)
    if (!maillet) {
      const un = (camp, kit, x, z, yaw, body) => { const f = b.recrute({ camp, x, z, yaw, kit, body, extra: ['foulard'], couleur: TISSUS[camp] }); f.etat = 'scene', f.solide = false, f.sec = f.tient = true, f.place = { x, z: camp ? 28.6 : 19.2 }; return f }
      pique.push(un(0, 'lance', SEUL.x - 1.75, SEUL.z - 0.75, EST + 0.35, 1), un(1, 'lance', SEUL.x - 1.7, SEUL.z + 0.85, EST - 0.4, 3))
      maillet = un(0, 'maillet', FRAPPE.x, FRAPPE.z, atan2(FRAPPE.x - SEUL.x, FRAPPE.z - SEUL.z), 0)
    }
    // The line between the two is empty: that is the point of it.
    for (const f of tous) if (f.etat === 'garde' && abs(f.p.z - 23.6) < 2.6 && f.p.x > 73) f.p.z = f.camp ? 27.4 : 20.2
  }
  function lancer() {
    separes()
    etape = 'lancer'
    Object.assign(jet, { t: 0, k: 0, tenu: false, etat: 'arme', s: 0, coup: false })
    Pt.etat = 'mains', Pt.k = 0, Pt.t = 0, Pt.plein = 1, Cv.etat = 'pot'
    H.tient(MARMITE, { vite: 9 }), T.tient(PARE_G, { vite: 8 })
    b.joue(maillet, 'brandit', { fade: 0, tenir: true, vite: 1.6 })
    for (const f of pique) b.joue(f, 'hampe.garde', { fade: 0.2, tenir: true })
    D.lace.defait = 1
    b.tempo = 0.35
    t.foule(0.15)
    for (const s of [0.3, 1.75, 3.1]) t.apres(s, () => etape === 'lancer' && t.son.haleine(1))
    if (!jet.n) t.apres(0.5, () => etape === 'lancer' && t.crie('gorobei', 'Pas la marmite !', { mood: 'peur' }))
  }
  // The ears of the pot, wherever the pot is.
  const anse = (s, out) => { const c = cos(Pt.yaw), d = sin(Pt.yaw); return out.set(Pt.x + s * 0.352 * c, Pt.y + 0.3, Pt.z - s * 0.352 * d) }
  const AG = new Vector3(), AD = new Vector3(), tete = () => { const v = os(maillet, 'outil', [0, 0.62, 0]); return vu ? v : v.set(FRAPPE.x, 0.75, FRAPPE.z) }
  function lance_() {
    jet.etat = 'vol', jet.s = 0
    H.prend('g', null), H.prend('d', null)
    H.joue([[0, MARMITE_PART, 34, 0.75], [0.5, REGARDE, 6, 0.9]], { fin: 1.2 }), H.tient(REGARDE, { vite: 7 })
    b.tempo = 0.1
    const m = tete()
    Pt.etat = 'vol', Pt.t = 0
    Pt.chemin = [{ x: Pt.x, y: Pt.y, z: Pt.z }, { x: 79.55, y: EAU - 0.02, z: LOIN.z + 0.55 * (m.z - LOIN.z) }, { x: m.x + 0.12, y: m.y - 0.2, z: m.z + 0.02 }]
    t.son.souffle?.(0.5, 0.8), pluie.lance(Pt.x, Pt.y + 0.4, Pt.z, { vx: -2.4, n: 16, haut: 0.5, large: 0.7 })
    ricochet()
  }
  function rate() {
    jet.etat = 'rate', jet.s = 0, jet.n++, run.marmites = jet.n
    H.prend('g', null), H.prend('d', null)
    if (jet.k > 0.05 && jet.tenu !== null) {
      H.joue([[0, MARMITE_PART, 26, 0.8]], { fin: 0.7 })
      const l = 1.2 + 3 * jet.k
      Pt.etat = 'court', Pt.t = 0, Pt.chemin = [{ x: Pt.x, y: Pt.y, z: Pt.z }, { x: LOIN.x - l, y: EAU - 0.1, z: LOIN.z - 0.1 }]
    }
  }

  // ---- the longest note of the night
  function ricochet() {
    const merci = !!flags['rives.merci']
    const stop = () => { for (const f of [...tous, ...rangs.flat(), ...pique, ...mur.gens]) if (['garde', 'scene'].includes(f.etat) && f !== service.f) { f.but = null, f.alerte = false, (f.regard = Pt), f.v < 0.5 && b.joue(f, 'regarde', { fade: 0.5, tenir: f.etat === 'scene' }) } }
    plan([
      { de: [81.7, 0.72, 25.25], vers: [80.4, 0.3, 23.5], de2: [80.7, 0.4, 25.2], fov: 46, s: 1.25, vide: 0.25, dur: true, suit: () => ({ x: Pt.x, y: Pt.y, z: Pt.z }), haut: 0.2 },
      { de: [78.9, 0.05, 25.3], vers: [77.2, 0.75, 23.1], de2: [78.7, 0.0, 25.15], fov: 48, s: 3.3, dur: true, quand: [[0.12, () => sonne(stop)], [0.5, () => T.regarde(Pt)]] },
      { de: [81.6, 2.7, 25.9], vers: [77.4, -0.1, 22.9], de2: [80.9, 2.2, 25.7], fov: 46, s: 4.4, dur: true, quand: [[0, () => { b.tempo = 1, la(T, SEUL.x, SEUL.z, wrap(EST + 0.55), REGARDE), face(T, Pt, 0.4), canard.va(78.2, 22.6), (canard.mange = true), maillet.etat = 'scene', b.joue(maillet, 'regarde', { fade: 0.3, tenir: true }) }], [1.2, () => (gourmand = true)]] },
      ...(merci ? [{ de: [77.35, 0.9, 25.15], vers: [SEUL.x, 0.78, SEUL.z], de2: [77.25, 0.9, 25.1], fov: 27, s: 2.6, quand: [[0, () => face(T, H)], [0.5, () => t.son.marmite(196, 2.6, 0.55)]], dit: [[0.7, 'takeru', 'Mer…', { mood: 'doute' }]] }] : []),
      // Nobody moves. His lips have stopped: that is the first thing one hears.
      { de: [77.35, 0.9, 25.15], vers: [SEUL.x, 0.8, SEUL.z], de2: [77.1, 0.9, 25.0], fov: 30, s: 6.4, quand: [[0, () => { muet = false, (T.mot = 0), face(T, Pt, 0.3), t.foule(0) }], [1.2, () => face(T, maillet.p, 1.3)], [2.3, () => face(T, H)]], dit: [[3.6, 'takeru', 'Vous avez jeté une marmite.', { mood: 'doute' }]] },
      { de: [80.5, 0.85, 22.7], vers: [LOIN.x, 0.74, LOIN.z], de2: [80.65, 0.85, 22.75], fov: 32, s: 2.5, quand: [[0, () => { la(H, LOIN.x, LOIN.z, OUEST, REGARDE), face(H, T) }]], dit: [[0.5, 'hero', 'Elle était à portée.']] },
      { de: [77.1, 0.9, 25.0], vers: [SEUL.x, 0.8, SEUL.z], de2: [77.0, 0.9, 24.95], fov: 28, s: 2.1, quand: [[0, () => (T.humeur = 'colère')]], dit: [[0.25, 'takeru', 'Elle était pleine !']] },
      { de: [80.65, 0.85, 22.75], vers: [LOIN.x, 0.74, LOIN.z], de2: [80.75, 0.85, 22.8], fov: 30, s: 2.3, quand: [[0, () => (T.humeur = 'calme')], [1.6, () => H.va(77.05, 23.95, 1.7, OUEST)]], dit: [[0.45, 'hero', 'De haricots.']] },
      // One word has changed, and he is the last one to notice.
      { de: [77.5, 0.95, 26.4], vers: [76.25, 0.62, 23.7], de2: [77.35, 0.95, 26.15], fov: 38, s: 9, quand: [[0, () => { H.place(78.7, 23.95, OUEST), H.va(76.95, 23.85, 1.1, OUEST), face(H, T), face(T, H) }], [1.9, () => (T.humeur = 'joie')], [5.2, () => { H.humeur = 'peine' }], [7, () => (T.humeur = 'calme')]], dit: [[2, 'takeru', 'Tu as jeté une marmite de haricots sur un monsieur.', { mood: 'joie' }]] },
      { de: [75.35, 0.92, 22.55], vers: [76.95, 0.8, 23.85], de2: [75.42, 0.92, 22.6], fov: 33, s: 3.9, quand: [[0, () => { H.place(76.95, 23.85, OUEST), H.tient(REGARDE, { sec: true }), face(H, T), H.regarde({ x: maillet.p.x, y: 0.3, z: maillet.p.z }) }], [1.7, () => face(H, T)]], dit: [[0.3, 'hero', 'À côté.', { mood: 'doute' }], [1.8, 'hero', 'À côté du monsieur.', { mood: 'doute' }]] },
      { de: [79.2, 0.35, 23.7], vers: [maillet.p.x, 0.05, maillet.p.z], de2: [79.05, 0.35, 23.6], fov: 34, s: 2.6, quand: [[0, () => { maillet.regard = null, b.joue(maillet, 'oublie', { fade: 0.2, tenir: true }) }], [1.2, () => t.son.toc(1)]] },
      { de: [77.45, 0.95, 25.2], vers: [75.75, 0.82, 23.8], de2: [77.3, 0.95, 25.05], fov: 29, s: 4.2, quand: [[0, () => { la(T, SEUL.x, SEUL.z, EST + 0.5, REGARDE), face(T, H) }], [2.4, () => { T.regarde(null), T.tourne(EST), T.tient(GARDE, { vite: 6 }) }]], dit: [[1.1, 'takeru', 'Mets-toi à gauche.', { mood: 'calme' }]] },
      { de: [76.1, 1, 27.1], vers: [P.x, 0.66, P.z], de2: [76.05, 0.98, 26.5], fov: 33, s: 6.8, quand: [
        [0, () => { la(T, P.x + 0.17, P.z, EST, ADOSSE), la(H, P.x - 1.5, P.z + 0.35, OUEST, REGARDE), H.regarde(null), T.regarde(null), H.va(P.x - 0.17, P.z, 0.62, OUEST), (T.humeur = 'calme'), (H.humeur = 'calme') }],
        [2.7, () => { colle(OUEST, 7), (D.calme = 1), (D.bosse = 0.6), t.son.bois(0, 0.25), M.rond(P.x, P.z, 1) }],
        [4.2, () => (H.humeur = 'peine')],
      ], dit: [[4.5, 'hero', 'J’y suis.', { mood: 'peine' }]] },
    ], () => seul())
  }
  let gourmand = depart === 2
  function sonne(stop) {
    const m = tete(), y = min(1.1, m.y)
    t.son.marmite(196, 6.5, 1), t.son.impact(0.5), t.secoue(1.5)
    t.dust.choc(m.x, y, m.z, { n: 22, force: 5.5 })
    vole(maillet, -0.55, -0.85, 3, 1.5)
    b.joue(maillet, 'arme.touche', { fade: 0.03 })
    Pt.etat = 'tombe', Pt.t = 0, Pt.plein = 0.06, Pt.vx = 0.75, Pt.vz = -1.15, Pt.vy = 3.9
    pluie.lance(m.x, y + 0.1, m.z, { vx: -0.7, vz: 0.1, n: 120, haut: 3.4, large: 2.1, retard: 0.12 })
    pluie.lance(m.x, y, m.z, { vx: -1.6, n: 34, haut: 1.4, large: 2.6 })
    T.joue([[0, ENCAISSE, 20, 0.8]], { fin: 0.7 }), T.tient(REGARDE, { vite: 6 })
    t.foule(0)
    stop()
  }

  // ---- 6c. The one who is tired is not the one we were watching
  let porteur = null
  function seul(court = false) {
    run.gue = 2
    etape = 'seul', age = court ? 8 : 0
    colle(OUEST)
    t.pose(P.x, P.z, NORD)
    R.souffle = 1, R.vite = 110 * DEG, R.accord = 0.02, R.fini = false
    b.tempo = 1
    est.but = 0.85, est.vite = 0.012
    t.foule(0.6)
    for (const f of [...tous, ...rangs.flat(), ...mur.gens, ...pique, maillet].filter(Boolean)) if (f !== service.f && f.etat !== 'terre') b.libre(f)
    for (const f of [...pique, maillet].filter(Boolean)) f.tient = f.pris = false, (f.etat = 'garde'), (f.solide = true), gue[f.camp].push(f), (f.but = { ...f.place, pace: 1.4, yaw: f.camp ? NORD : SUD })
    for (const f of mur.gens) f.tient = false, f.etat = 'garde', f.solide = true, (f.but = { x: f.p.x + (f.p.x < P.x ? -1 : 1), z: 29.6, pace: 1, yaw: NORD })
    for (const f of [...tous, ...rangs.flat()]) f.regard = { x: P.x, z: P.z }
    for (const f of tous) if (f.etat === 'garde' && f !== service.f) f.but = { ...f.place, pace: 1.2, yaw: f.camp ? NORD : SUD }
    V_ = vagues(R, court ? [[1.2, 250], [4.4, 60]] : [[3.2, 285], [7.6, 80], [12.2, 250], [16.4, 110], [20.2, 275]], { fois: 0 })
    if (court) return
    dis([['Hatsuno', 'C’est une marmite. Avancez.', { mood: 'colère' }], ...(flags['coeur.banc'] === 'insulte'
      ? [['takeru', 'Tu tournes comme… Non. Je cherche encore.', { mood: 'ruse' }], ['hero', 'Prends ton temps.', { mood: 'joie' }]]
      : flags['rives.aveu'] === 'aveu'
        ? [['takeru', 'Tu cours comme une table, tu le sais, ça ?', { mood: 'ruse' }], ['hero', 'On me l’a déjà dit.', { mood: 'joie' }], ['takeru', 'Quelqu’un de bien.']]
        : [['takeru', 'Tu as les omoplates pointues.'], ['hero', 'Plains-toi.'], ['takeru', 'C’est ce que je fais.']])])
    t.apres(11.5, () => etape === 'seul' && dis({
      idiot: [['takeru', 'Ton idiot, il est toujours en retard ?', { mood: 'ruse' }], ['hero', 'Il arrive.', { mood: 'épuisé' }]],
      porte: [['takeru', 'Ta porte, elle tient ?'], ['hero', 'Elle tient.', { mood: 'épuisé' }]],
      epaule: [['takeru', 'Tu es toujours tiède.', { mood: 'calme' }]],
      tourne: [['takeru', 'Tourne, au lieu de causer.', { mood: 'ruse' }], ['hero', 'Je n’ai rien dit.', { mood: 'épuisé' }]],
    }[run.dos] ?? [['takeru', 'Tu es toujours tiède.', { mood: 'calme' }]]))
  }
  // It comes from where nobody stands any more, and he is already there.
  function porte() {
    etape = 'porte', age = 0
    porteur = R.menace({ cap: R.theta + 64 * DEG, delai: 2.1, arme: 'maillet' })
    D.bosse = 0.4
  }
  function plein() {
    etape = 'plein', age = 0, phi = 0, dphi = 0, appuis = 0, dernier = 0, tour = 0
    t.ui.etat.touche = null, (t.ui.etat.troupe = [])
    R.plein = true, R.accord = -0.15, R.vite = 220 * DEG, R.mene = OUEST, R.souffle = max(R.souffle, 0.6)
    est.but = 1, est.vite = 0.014
    suite.length = 0
    for (let i = 0, at = 2.2; i < 16; i++) {
      const deux = i === 4 || i === 9 || i === 14
      suite.push([at, i % 2 ? 1 : 0, i % 5 === 3 || i > 13 ? 'maillet' : 'lance'])
      at += deux ? 0.12 : 2.76
    }
    for (const s of slots) s.pas = min(s.pas, 0.4)
  }
  const suite = []
  function fin() {
    etape = 'film'
    for (const s of slots) rends(s)
    for (const m of signes.values()) m.clear()
    signes.clear()
    R.mene = null, D.libre = true
    const manche = gue[0].filter((f) => f.etat === 'garde' && f !== maillet).sort((a, c) => hypot(a.p.x - 78, a.p.z - 21.5) - hypot(c.p.x - 78, c.p.z - 21.5))[0]
    const las = () => { for (const f of [...gue.flat(), ...rangs.flat()]) if (f.etat === 'garde' && f !== manche) { f.but = null, f.alerte = false; if (f.arme && ['hampe', 'arme'].includes(f.style)) b.joue(f, f.style + '.repos', { fade: 0.8 }) } }
    las(), t.foule(0), (b.tempo = 1)
    run.repeches = max(run.repeches, 11)
    manche.etat = 'scene', manche.solide = false, manche.sec = true, b.depose(manche)
    plan([
      { de: [P.x + 5.4, 0.42, P.z + 3.6], vers: [P.x, 0.35, P.z - 0.3], de2: [P.x + 4.6, 0.3, P.z + 3.9], fov: 42, s: 5.2, dur: true, quand: [[0, () => { la(H, P.x, P.z - 0.17, NORD, ADOSSE), la(T, P.x, P.z + 0.17, SUD, ADOSSE), H.halete = T.halete = 0.05 }], [0.5, () => t.son.haleine(1)], [2.2, () => t.son.haleine(0.8)], [3.6, () => t.son.ploc?.(2)]] },
      { de: [73.75, 0.12, 22.95], vers: [74.75, -0.06, 20.95], de2: [73.85, 0.12, 22.85], fov: 40, s: 5.4, quand: [[0, () => { manche.p.set?.(74.75, manche.p.y, 20.95), (manche.but = null), (manche.yaw = SUD + 0.35), (manche.regard = null), b.joue(manche, 'essore', { fade: 0, tenir: true }), (verse = manche) }]], dit: [[0.9, 'Un soldat', 'On peut s’arrêter ? J’ai de l’eau dans les deux manches.', { mood: 'épuisé' }]] },
      // Nobody answers. One hears teeth, on both sides, and they rhyme.
      { de: [P.x - 3.2, 0.8, P.z + 0.15], vers: [P.x, 0.74, P.z], de2: [P.x - 2.8, 0.8, P.z + 0.1], fov: 34, s: 5.6, quand: [[0.4, () => t.son.dents?.(3, 1.4)], [1.5, () => { H.regarde({ x: P.x + 4, y: 0, z: 19.4 }), T.regarde({ x: P.x - 4, y: 0, z: 28.6 }) }], [2.3, () => t.son.dents?.(6, 1.6)], [3.6, () => { H.regarde({ x: P.x - 4, y: 0, z: 19.4 }), T.regarde({ x: P.x + 4, y: 0, z: 28.6 }) }]] },
      { de: [69.4, -0.3, 24.35], vers: [80, 0.95, 23.95], de2: [68.2, -0.16, 24.4], fov: 38, s: 6.4, dur: true, quand: [[0, () => { verse = null, canard.x = 73, canard.z = 25.1, canard.va(71.2, 25.35), H.regarde(null), T.regarde(null) }], [1.2, () => t.son.dents?.(8, 1.2)], [3.4, () => t.son.merle?.(20)]] },
    ], () => { run.gue = 0, (etape = 'fini') })
  }
  let verse = null

  // ---- one frame of everything that is not the rules
  function objets(dt, time) {
    const lent = dt * b.tempo
    for (const v of [...vols]) {
      v.t += etape === 'film' ? dt : lent
      const q = min(1, v.t / v.s)
      v.o.p.set(v.x0 + (v.x - v.x0) * q, v.y0 + (EAU - v.y0) * q + v.haut * 4 * q * (1 - q), v.z0 + (v.z - v.z0) * q)
      v.o.yaw = v.yaw + v.tour * q
      if (q >= 1) vols.splice(vols.indexOf(v), 1), gerbe(v.x, v.z, 0.5), t.son.plouf(4, 0.3), epaves.push({ o: v.o, x: v.x, z: v.z, yaw: v.o.yaw, ph: 6 * rnd() })
    }
    for (const e of epaves) {
      if (e.x > 66) e.x -= 0.16 * dt
      // What drifts goes round the two who stand there.
      if (hypot(e.x - P.x, e.z - P.z) < 1.5) e.z += (e.z < P.z ? -0.4 : 0.4) * dt
      e.o.p.set(e.x, EAU + 0.01 + 0.012 * sin(time * 1.7 + e.ph), e.z)
      e.o.yaw = e.yaw + 0.12 * sin(time * 0.4 + e.ph)
    }
    // The boat, its pole, what is on it.
    const bob = 0.02 * sin(time * 1.5 + soupe.phase)
    if (vu) {
      const long = (B.position.set(BARGE.x, EAU + 0.012 * sin(time * 1.2), BARGE.z), (B.rotation.y = EST), 3.4)
      amarre.tend({ x: BARGE.x + long, y: EAU + 0.62, z: BARGE.z - 0.5 }, { x: 100.4, y: EAU + 0.95, z: 21.4 })
      const n = soupe.lieu(-0.42, 1.35, 0.42), tenu = hypot(soupe.x - SOUPE.x, soupe.z - SOUPE.z) < 0.7
      noeud.visible = tenu
      if (tenu) noeud.tend(n, { x: 82.52, y: EAU + 0.66, z: 26.4 })
      bols.forEach((g, i) => { const p = soupe.lieu(0.24 - 0.02 * (i % 3), -1.05 - 0.17 * ((i / 3) | 0), 0.12 + 0.034 * (i % 3)); g.position.set(p.x, p.y + bob, p.z), g.rotation.set(0, i, soupe.roulis) })
      if (service.f && ['donne', 'mange'].includes(service.etat) && service.t > 0.45) {
        const a = os(service.f, 'mainG', [0.02, -0.07, 0]), c = os(service.f, 'mainD', [-0.02, -0.07, 0])
        servi.visible = true, servi.position.set((a.x + c.x) / 2, (a.y + c.y) / 2 - 0.02, (a.z + c.z) / 2)
      }
    }
    for (const q of bord) q.f.gy = EAU + 0.085, q.f.p.set?.(BARGE.x + q.a, q.f.gy, BARGE.z + q.z), (q.f.yaw = q.yaw)
    // The wall, and the ten under it.
    if (mur.on) {
      mur.z = min(28.4, mur.z + mur.v * dt)
      if (mur.v && mur.z >= 28.4) mur.v = 0, t.son.bois(4, 0.9), gerbe(P.x, 28.6, 1.4)
      if (mur.v && (mur.r = (mur.r ?? 0) - dt) < 0) mur.r = 0.07, sillon(P.x + 0.7 * (rnd() - 0.5), mur.z + 1.3, 0.7), t.son.ploc?.(3)
      if (mur.g) mur.g.position.set(P.x, -1.02 + 0.03 * sin(mur.z * 5) + bob, mur.z), (mur.g.rotation.z = 0.02 * sin(mur.z * 4))
      if (['film', 'lancer'].includes(etape)) mur.gens.forEach((f, i) => { if (f.etat === 'scene') f.p.x = P.x + (i % 2 ? 0.46 : -0.46), (f.p.z = mur.z + 0.54 * (((i / 2) | 0) - 2)), (f.yaw = SUD) })
    }
    // Thrown apart: both of them slide, on one knee, for as long as it lasts.
    if (tour > 0) {
      const q = rampe((tour = min(1, tour + dt / 1.5)))
      H.x = P.x + 0.17 + (LOIN.x - P.x) * q, H.z = P.z + (LOIN.z - P.z) * q, T.x = P.x - 0.17 + (SEUL.x - P.x) * q, T.z = P.z + (SEUL.z - P.z) * q
      H.yaw = OUEST - 5.2 * (1 - q) * q
      if (tour > 0.12 && !H.gl) H.gl = true, H.tient(GLISSE, { vite: 16 }), T.tient(GARDE, { vite: 8 })
      if ((H.r = (H.r ?? 0) - dt) < 0 && q < 0.97) H.r = 0.06, sillon(H.x, H.z, 0.6)
      if (tour >= 1) tour = 0
    }
    marmite_(dt, time, bob)
    if (verse && (flotteurs -= dt) < 0) { flotteurs = 0.05; const p = os(verse, 'mainD', [0.03, 0.02, 0]); t.dust.souffle(p.x, p.y - 0.05, p.z, { n: 1, r: 0.02, size: 0.1, colour: ECUME, force: 0.1, life: 0.5, alpha: 0.7 }), rnd() < 0.3 && M.rond(p.x, p.z, 0.4) }
    pluie.update(etape === 'film' && b.tempo < 0.5 ? dt * 0.55 : dt, time)
    if (gourmand) {
      const o = pluie.proche(canard.x, canard.z)
      if (o) { canard.va(o.x, o.z); if (hypot(o.x - canard.x, o.z - canard.z) < 0.62) pluie.mange(o), (canard.etat = 'mange'), (canard.t = 0.35), t.son.ploc?.(5) }
      // He has never been in a hurry before.
      const dx = canard.x0 - canard.x, dz = canard.z0 - canard.z, l = hypot(dx, dz)
      if (l > 0.6 && canard.etat !== 'plonge') canard.x += (dx / l) * 0.9 * dt, canard.z += (dz / l) * 0.9 * dt
      if (hypot(canard.x - P.x, canard.z - P.z) < 1.3) { const a = atan2(canard.x - P.x, canard.z - P.z); canard.x = P.x + 1.3 * sin(a), canard.z = P.z + 1.3 * cos(a) }
    }
  }
  function marmite_(dt, time, bob) {
    const p = Pt
    if (p.etat === 'bord') { const o = soupe.lieu(0, -0.12, 0.13); Object.assign(p, { x: o.x, y: o.y + bob, z: o.z, yaw: soupe.yaw + 0.3, tang: 0, roul: soupe.roulis }) }
    else if (p.etat === 'mains') {
      // From the belly to behind the right hip, and all the weight with it.
      p.t = min(1, p.t + dt / 0.45), p.k = doux(p.k, jet.k, 9, dt)
      const a = H.yaw + 0.15 - 1.35 * p.k, r = 0.5 - 0.02 * p.k, x = H.x - r * sin(a), z = H.z - r * cos(a), y = H.y + 0.62 + 0.14 * p.k + 0.012 * sin(time * 9) * p.k, o = soupe.lieu(0, -0.12, 0.13), q = rampe(p.t)
      Object.assign(p, { x: o.x + (x - o.x) * q, y: o.y + (y - o.y) * q + 0.25 * sin(PI * q), z: o.z + (z - o.z) * q, yaw: a, tang: 0.1 * p.k, roul: -0.12 * p.k })
      anse(-1, AG), anse(1, AD)
      H.prend('g', AG), H.prend('d', AD)
    } else if (p.etat === 'vol') {
      p.t += dt
      const [a, m, c] = p.chemin, un = p.t < 0.62, q = min(1, un ? p.t / 0.62 : (p.t - 0.62) / 0.7), d = un ? a : m, e = un ? m : c, h = un ? 0.42 : 0.36
      p.x = d.x + (e.x - d.x) * q, p.z = d.z + (e.z - d.z) * q, p.y = d.y + (e.y - d.y) * q + 4 * h * q * (1 - q)
      p.roul = un ? 0.5 * q : 0.5 + 1.5 * q, p.yaw += 2.4 * dt
      if (!un && !p.saute) {
        p.saute = true
        t.son.ricochet?.(0, 0), t.son.plouf(1, 0.9), t.son.marmite(294, 0.7, 0.35)
        for (const s of [0, 0.1, 0.22]) t.apres(s, () => gerbe(p.x, p.z, 1.6 - 3 * s))
        pluie.lance(m.x, m.y + 0.45, m.z, { vx: -2.6, n: 22, haut: 1, large: 0.9 })
        Object.assign(Cv, { etat: 'air', x: p.x, y: p.y + 0.4, z: p.z, vx: -0.6, vy: 4.4, vz: -1.5, w: 9 })
        p.plein = 0.75
      }
    } else if (p.etat === 'court') {
      p.t += dt * 0.75
      const [a, c] = p.chemin, q = min(1, p.t / 0.6)
      p.x = a.x + (c.x - a.x) * q, p.z = a.z + (c.z - a.z) * q, p.y = a.y + (c.y - a.y) * q + 0.9 * q * (1 - q), p.roul = 0.4 * q
      if (q >= 1) p.etat = 'coule', (p.t = 0), t.son.plouf(1, 1), t.son.marmite(150, 0.5, 0.4), gerbe(p.x, p.z, 2)
    } else if (p.etat === 'coule') p.t += dt, (p.y = EAU - 0.1 - 0.9 * p.t * p.t), (p.roul = 0.4 + 0.6 * p.t), rnd() < 6 * dt && M.rond(p.x + 0.2 * (rnd() - 0.5), p.z + 0.2 * (rnd() - 0.5), 0.5)
    else if (p.etat === 'tombe') {
      p.vy -= 7 * dt, p.y += p.vy * dt, p.x += p.vx * dt, p.z += p.vz * dt, p.roul = wrap(p.roul + 5.2 * dt)
      if (p.y < EAU - 0.1 && p.vy < 0) p.etat = 'flotte', (p.bob = 1), (p.x0 = p.x), t.son.plouf(2, 1), t.son.marmite(175, 1.6, 0.4), gerbe(p.x, p.z, 2.2)
    } else if (p.etat === 'flotte') {
      // It lands on its feet, like the ones who have been dropped before.
      p.bob = max(0.06, p.bob - 0.5 * dt), p.y = EAU - 0.17 - 0.12 * p.bob * cos(time * 6), p.yaw += (0.12 + 1.6 * max(0, p.bob - 0.06)) * dt
      p.roul = doux(wrap(p.roul), 0.5 * p.bob * sin(time * 5) + 0.05 * sin(time * 1.3), 5, dt), p.tang = 0.04 * sin(time * 1.1)
      if (p.x < 79.1) p.x += 0.12 * dt
      if (p.z > 20.6) p.z -= 0.1 * dt
      if ((p.r = (p.r ?? 0) - dt) < 0) p.r = 0.55 + 0.8 * (1 - p.bob), M.rond(p.x, p.z, 0.7 + 0.5 * p.bob)
    }
    const c = Cv
    if (c.etat === 'air') {
      c.vy -= 7 * dt, c.x += c.vx * dt, c.y += c.vy * dt, c.z += c.vz * dt, c.a += c.w * dt
      if (c.y < EAU && c.vy < 0) c.etat = 'eau', gerbe(c.x, c.z, 0.8), t.son.plouf(2, 0.4)
    }
    if (!vu) return
    pot.visible = p.etat !== 'coule' || p.t < 0.8
    pot.position.set(p.x, p.y, p.z), pot.rotation.set(p.tang, p.yaw, p.roul, 'YXZ'), pot.plein(p.plein)
    if (c.etat === 'pot') couvre.position.copy(W.set(0, 0.386, 0).applyEuler(pot.rotation).add(pot.position)), couvre.rotation.copy(pot.rotation), (couvre.visible = pot.visible)
    else if (c.etat === 'air') couvre.position.set(c.x, c.y, c.z), couvre.rotation.set(c.a, c.a * 0.3, 0)
    else couvre.visible = true, couvre.position.set(c.x, EAU - 0.005 + 0.01 * sin(time * 1.6), c.z), couvre.rotation.set(0.05 * sin(time * 1.2), 0.15 * time, 0.05 * cos(time), 'YXZ')
  }
  function levres_(dt) {
    for (const w of [H, T]) w.mot = (w.mot ?? 0) - dt, (w.parle = w.mot > 0 || (w === T && muet))
  }
  function rangees(d, on) {
    for (const s of slots) {
      if (!s.f) { if (on && (s.pas -= d) < 0) (s.pas = 0.9 + rnd()), appelle(s); continue }
      if (s.f.etat === 'terre') { s.f = null, (s.etat = 'vide'); continue }
      const q = lieu(s.deg, s.r)
      if (s.etat === 'vient' && hypot(s.f.p.x - q.x, s.f.p.z - q.z) < 0.7) s.etat = 'attend'
      if (s.etat === 'attend' && (s.pas -= d) < 0) s.pas = 1.6 + 2.4 * rnd(), (s.f.but = { ...lieu(s.deg + 14 * (rnd() - 0.5), s.r + 0.5 * (rnd() - 0.5)), pace: 0.8, stop: 0.15 })
    }
  }

  // ---- the opening
  const reprise = [
    () => t.pioche('gue.reprise', ['Elle est plus froide que tout à l’heure. Non. C’est la même.', 'On recommence debout ? Debout, c’est mieux.', 'J’ai encore du canard dans l’oreille.', 'Vous gardez le nord ? Je garde le reste.']),
    () => null,
    () => t.pioche('gue.reprise2', ['On était bien, assis. Debout, tu pèses moins.', 'Le canard a pris ta place. Reprends-la.', 'Tu dormais ? Moi aussi.']),
  ][depart]
  if (depart === 1) {
    // Where we were: seven metres of water, a door across it, and nothing in hand.
    dresse(28.4), separes()
    plan([
      { de: [81.9, 2.5, 27.3], vers: [78.4, 0.1, 23.6], de2: [81.5, 2.2, 26.9], fov: 46, s: 2.6, dur: true, quand: [[0, () => { separes(), b.joue(maillet, 'brandit', { fade: 0, tenir: true, vite: 0.7 }) }]] },
      { de: [80.65, 0.95, 22.4], vers: [LOIN.x + 0.1, 0.74, LOIN.z + 0.3], de2: [80.8, 0.95, 22.5], fov: 36, vide: 0.3, s: 3.6, quand: [[0, () => H.regarde({ x: SEUL.x, y: 0.6, z: SEUL.z })], [2.3, () => H.regarde(Pt)]], dit: [[0.3, 'hero', 'Sept mètres. Et rien sous la main.', { mood: 'peur' }]] },
    ], lancer)
  }
  else if (depart === 2) {
    const l = reprise()
    plan([{ de: [79, 1.3, 27.4], vers: [P.x, 0.45, P.z], de2: [78.6, 1.3, 27.2], fov: 40, s: 3.2, quand: [[0, () => { colle(OUEST), (R.souffle = 1) }]], dit: l ? [[0.4, 'takeru', l, { mood: 'ruse' }]] : [] }], () => seul(true))
  } else if (essai) {
    const l = reprise()
    voile.ouvre(P.x, P.z, 14, { vite: 5 })
    plan([{ de: [79, 1.3, 27.4], vers: [P.x, 0.45, P.z], de2: [78.6, 1.3, 27.2], fov: 40, s: 3.2, quand: [[0, () => { colle(NORD), avance() }]], dit: l ? [[0.4, 'takeru', l, { mood: 'épuisé' }]] : [] }], commence)
  } else plan([
    // The mist lifts in a ring, there first, over two people who are standing.
    { de: [85.6, 6.2, 24.5], vers: [P.x - 0.6, -0.5, P.z - 0.1], de2: [82.4, 2.7, 24.3], vers2: [P.x, 0.3, P.z], fov: 44, s: 6.4, dur: true, quand: [[0, () => { colle(EST), voile.ouvre(P.x, P.z, 14, { vite: 2.1 }), canard.va(78.8, 26.3) }], [2.4, () => t.son.cor?.(110, 3, 0.25)], [4.4, () => canard.crie(0.3)]] },
    // The same order, on both banks, in the same breath.
    { de: [77.2, 1.55, 19.7], vers: [78.3, 1.4, 16.9], de2: [77.35, 1.55, 19.4], fov: 30, s: 1.7, dur: true, quand: [[0, () => { hatsuno.regard = null, (hatsuno.yaw = SUD) }], [0.9, () => { avance(), t.foule(0.6), t.son.tambour?.(0.7) }]], dit: [[0.4, 'Hatsuno et Masuo', 'En avant.', { mood: 'colère' }]] },
    { de: [74.8, 1.55, 28.3], vers: [73.7, 1.4, 31.1], de2: [74.65, 1.55, 28.6], fov: 30, s: 1.9, dur: true, quand: [[0.7, () => t.son.tambour?.(0.7)]] },
    { de: [94.5, 1.5, 24.95], vers: [86, 0.35, 23.55], de2: [94.25, 1.5, 24.9], fov: 38, s: 3.6, quand: [[0, () => t.foule(0.9)], [0.2, () => b.joue(heita, 'crie', { fade: 0.2 })]], dit: [[0.4, 'heita', 'Ils traversent ! Les deux ! Au même endroit !', { mood: 'peur' }]] },
    { de: [76.45, 0.86, 20.95], vers: [P.x, 0.68, P.z], de2: [76.3, 0.86, 21.2], fov: 35, s: 12.4, quand: [[0, () => { colle(EST), canard.va(79, 25.7) }], [4.4, () => t.son.haleine(0.6)], [9.1, () => { D.bosse = 1, t.son.bois(0, 0.3) }]], dit: [[0.5, 'takeru', 'Il n’y a qu’un gué.'], [2.9, 'hero', 'Et il y a nous dessus.'], [5.5, 'takeru', 'Vous voulez vous asseoir ?', { mood: 'épuisé' }], [8.3, 'hero', 'Non.', { mood: 'épuisé' }], [10.1, 'takeru', 'Moi non plus.']] },
    { de: [75.35, 0.5, 29.75], vers: [P.x, 0.42, P.z], de2: [75.35, 0.42, 29.45], fov: 40, s: 7.6, dur: true, quand: [[0, () => { colle(NORD) }]], dit: [[0.5, 'Un soldat', 'Ils sont debout sur la rivière.', { mood: 'peur' }], [3.5, 'Un autre', 'C’est déloyal.'], [5.4, 'Le premier', 'C’est surtout haut.', { mood: 'doute' }]] },
  ], commence)
  function avance() { for (const f of tous) if (f.etat === 'garde') t.apres(0.5 * rnd(), () => (f.but = { ...f.place, pace: 0.9, yaw: f.camp ? NORD : SUD })) }

  return {
    get etat() { return { gue: true, etape, age, R, V: V_, jet, HEURE, ASSEZ, phi, appuis, repeches: run.repeches, reste: V_?.reste ?? 0 } },
    update(dt, time, input) {
      const vif = gel > 0 ? 0.06 : 1, d = dt * vif * b.tempo
      gel = max(0, gel - dt)
      levres_(dt), parole(dt), rail(image.view), objets(dt * (etape === 'film' ? 1 : vif), time)
      t.son.nappe?.(etape === 'plein' ? 0.4 : 0.26, 0.5)
      if (etape === 'fini') return { done: true, hold: true, view: image.view }
      if (etape === 'film') return (image = t.film ? { hold: true } : { hold: true, view: image.view })
      if (etape === 'lancer') return (image = tir(dt, time, input))
      const jeu = ['vague', 'seul', 'porte', 'plein'].includes(etape)
      if (jeu) {
        if (etape === 'porte' || etape === 'plein') mene(dt)
        const av = R.theta
        R.update(d, input)
        // Two people turning on a mirror: it says so.
        if ((dernier += abs(wrap(R.theta - av))) > 0.45) dernier = 0, M.rond(R.x, R.z, 0.85)
        if (input.pressed || input.strike) {
          appuis++
          const what = R.appuie()
          if (what === 'riposte') t.son.toc(0)
          else if (what === null) H.joue([[0, ARME, 30, 0.9], [0.1, RIPOSTE, 30, 0.8], [0.34, GARDE, 10]], { fin: 0.5 })
        }
      }
      // Crouched over their knees, two belts need an inch and a half more.
      D.ecart = 0.186 - 0.016 * D.calme
      D.update(d)
      for (const c of R.coups) trait(c)
      rangees(d, etape !== 'tombe')
      const seulement = R.trou.etat !== 'ferme' && etape === 'vague', cap = seulement ? R.place : R.theta
      phare.move(P.x - sin(cap) * 1.35, P.z - cos(cap) * 1.35, EAU)
      phare.force = doux(phare.force, etape === 'plein' || etape === 'tombe' ? 0 : seulement ? lu() < 1 ? 0.75 + 0.25 * sin(time * 7) : 0.5 : 0.36, 3, dt)
      age += etape === 'tombe' ? 0 : d
      cantine(dt)
      if (etape === 'tombe') {
        tombe += dt
        const a = 0.4 + 0.55 * tombe
        canard.x0 = P.x + 1.7 * sin(a), canard.z0 = P.z + 1.7 * cos(a)
        if (tombe > 4) return { failed: 'Assis dans l’eau, dos contre dos. Le canard vous a contournés.' }
        return (image = { hold: true, view: cadre(dt, time), meter: 0 })
      }
      if (etape === 'vague') return (image = vague(d, dt, time))
      if (etape === 'seul') return (image = las(d, dt, time))
      if (etape === 'porte') {
        // Half a second for him to feel it. We never see him decide.
        if (age > 0.75 && R.mene === null) R.mene = wrap(porteur.cap + PI), (R.vite = 250 * DEG), (R.accord = -0.15), (R.k = 1), T.joue([[0, EPAULE, 26, 0.8], [0.25, GARDE, 12]], { fin: 0.6 })
        if (age > 0.75 && age < 1.1) D.bosse = 1
        if (!R.coups.includes(porteur) && !porteur.dit) porteur.dit = true, dis([['takeru', 'Je l’ai.'], ['hero', 'De quoi ?', { mood: 'épuisé' }], ['takeru', 'Je ne sais pas. C’était ouvert.', { mood: 'doute' }]]), mots.push({ att: 1.3 }, { puis: () => plein() })
        return (image = { hold: true, meter: R.souffle, view: cadre(dt, time) })
      }
      // The round. Not a word, not a sign, nothing to learn any more.
      while (suite.length && age >= suite[0][0]) {
        const [, qui, arme] = suite.shift(), a = R.mene + 0.17 * 1.25 + (qui ? PI : 0) + 0.5 * (rnd() - 0.5)
        R.menace({ cap: a, delai: arme === 'maillet' ? 1.5 : 1.2, arme })
      }
      if (appuis) R.souffle = max(0.4, R.souffle)
      else if (age > 13) R.souffle = max(0, R.souffle - 0.075 * d), R.souffle <= 0 && !R.fini && ((R.fini = true), sur('assis', null))
      t.ui.etat.touche = !appuis && age > 8 ? { text: 'Avec lui', garde: false } : null
      if (!suite.length && !R.coups.length && phi >= TAU - 0.02 && age > 3 && (attends += dt) > 0.9) fin()
      return (image = { hold: true, view: cadre(dt, time) })
    },
    clear() {
      for (const m of signes.values()) m.clear()
      pluie.clear()
      scene.removeFromParent()
      scene.traverse((m) => m.geometry?.dispose())
    },
  }

  function vague(d, dt, time) {
    const occupe = secours(d), pret = R.coups.some((c) => c.etat === 'vient' && c.t < FEN + 0.2 && R.garde(c.cap) === 'hero')
    if (!occupe) V_.update(d)
    // Holding is not enough here either: the cold takes what one does not give back.
    if (R.trou.etat === 'ferme') R.souffle = max(0.02, R.souffle - (essai < 5 ? 0.011 : 0.006) * d)
    if (R.trou.etat === 'ferme' && !occupe && !R.genou && (horloge += d) >= 8) horloge = 0, R.fatigue(0.01, { long: 1 + (0.5 * min(4, manques)) / 2.6 })
    if (V_.fini && !R.coups.length && noyes.every((n) => n.etat === 'fait') && R.trou.etat === 'ferme') {
      if (lu() >= 2) {
        if (!parle() && !R.genou && ['mange', 'donne'].includes(service.etat) && (attends += dt) > 0.7) attends = 0, separe()
      } else if ((renfort -= d) < 0) renfort = 3, relance()
    }
    t.ui.etat.touche = R.ensemble ? { text: 'Ripostez ensemble !', garde: true } : essai || lu() < 1 ? { text: pret ? 'Maintenant !' : R.trou.etat !== 'ferme' ? 'Contre son épaule' : 'Rends le coup quand il part', garde: pret } : null
    t.ui.etat.troupe = [{ nom: R.double ? 'Double riposte' : 'Le gué', nombre: V_.reste + ' en face', valeur: V_.reste / enTout, bas: false }]
    return { hold: true, text: R.trou.etat !== 'ferme' ? 'Il faiblit. Contre son épaule droite, avant qu’il glisse.' : occupe ? 'Il en tire un de l’eau. Tenez bon.' : 'Toujours deux à la fois. Partagez-vous le cercle.', meter: R.souffle, view: cadre(dt, time) }
  }
  // Two more of them, for as long as his sleeve has not been read twice.
  function relance() {
    const deg = 360 * rnd()
    V_ = vagues(R, [[0, deg], [0.2, deg + 180 + 30 * (rnd() - 0.5)]], {})
    enTout = max(2, V_.reste)
  }
  function las(d, dt, time) {
    V_.update(d)
    const k = rampe((age - 6) / 12)
    D.lourd = k
    R.hero.g = (55 - 46 * k) * DEG
    R.souffle = max(0.32, min(R.souffle, 1 - 0.5 * k))
    if ((halte -= dt) < 0) halte = 2.3 - 0.9 * k, k > 0.1 && t.son.haleine(0.35 + 0.6 * k)
    if (V_.fini && !R.coups.length && !parle() && age > 21 && (attends += dt) > 0.8) attends = 0, porte()
    return { hold: true, text: k > 0.4 ? 'Ton bras gauche ne remonte plus.' : 'Ensemble.', meter: R.souffle, view: cadre(dt, time) }
  }
  // The axis goes round once, he sets the pace, and the eye goes with it.
  function mene(dt) {
    if (etape !== 'plein') return
    const plein_ = (TAU / (PLEIN - 5)) * (R.fini ? 0 : 1)
    dphi = doux(dphi, phi > TAU - 0.5 ? max(0.02, (TAU - phi) * 0.5) : plein_, 0.8, dt)
    phi = min(TAU, phi + dphi * dt)
    R.mene = wrap(OUEST + phi)
    orbite = doux(orbite, 1, 0.9, dt)
  }
  function tir(dt, time, input) {
    const j = jet, auto = j.n >= 2
    j.t += dt
    if (j.etat === 'arme') {
      const garde = auto ? j.t > 1 : input.held
      if (garde && Pt.t > 0.5) j.k = min(1, j.k + dt / 1.3), j.tenu = true
      const lache_ = auto ? j.k >= 0.95 : j.tenu && !input.held
      if (!j.coup && j.t > HEURE - 0.95) j.coup = true, b.joue(maillet, 'arme.haut', { fade: 0.2, vite: 1.15 })
      if (lache_ && j.k >= ASSEZ) return lance_(), { hold: true, view: vueTir() }
      if (lache_) rate()
      else if (j.t > HEURE) (j.tenu = null), rate(), encaisse()
      // Takeru, who has two hands and three problems.
      if ((j.b = (j.b ?? 0) - dt) < 0) j.b = 1.5, T.tient(T.pg ? PARE_G : PARE_D, { vite: 5 }), (T.pg = !T.pg)
    } else if (j.etat === 'rate') {
      j.s += dt
      if (!j.touche && j.t > HEURE) encaisse()
      if (j.touche && !j.dit && j.t > j.touche + 0.7) j.dit = true, t.crie('gorobei', j.n > 1 ? 'Celle-là, c’était la deuxième ! Il n’y en aura pas de troisième !' : 'Il y a une deuxième louche, mais pas de deuxième marmite !', { mood: 'peur' })
      if (j.touche) t.voile = rampe((j.t - j.touche - 2.4) / 0.7)
      if (j.touche && j.t > j.touche + 3.3) t.voile = 0, (j.touche = 0), (j.dit = false), lancer()
    }
    t.ui.etat.touche = j.etat === 'arme' && !auto ? { text: j.k >= ASSEZ ? 'Lâche !' : 'Garde appuyé', garde: j.k < ASSEZ } : null
    trace(dt)
    return { hold: true, text: j.etat === 'arme' ? 'Il a quelqu’un derrière lui. Prends ce que tu as.' : '', meter: j.k, view: vueTir() }
  }
  function encaisse() {
    jet.touche = jet.t
    T.joue([[0, ENCAISSE, 24, 0.7], [0.5, GENOU, 9, 0.8]], { fin: 3 })
    t.son.impact(0.8), t.secoue(1.2), gerbe(SEUL.x, SEUL.z, 1.6)
  }
  // The way it would go, drawn on the water: up to where, not whether.
  function trace(dt) {
    traces ??= [t.marque({ kind: 2, x: 80, z: 23.5, y: EAU, w: 1, d: 0.2, colour: [1, 0.86, 0.55], value: 1, force: 0 }), t.marque({ kind: 1, x: FRAPPE.x, z: FRAPPE.z, y: EAU, w: 0.75, colour: [1, 0.86, 0.55], value: 1, force: 0 })]
    const [l, o] = traces, on = jet.etat === 'arme' && jet.k > 0.02, q = min(1, jet.k / ASSEZ), dx = FRAPPE.x - LOIN.x, dz = FRAPPE.z - LOIN.z, n = hypot(dx, dz), w = max(0.1, (q * n - 0.7) / 2)
    Object.assign(l, { x: LOIN.x + (dx / n) * (0.7 + w), z: LOIN.z + (dz / n) * (0.7 + w), w, yaw: atan2(-dz, dx), dirty: true })
    l.force = doux(l.force, on ? 0.9 : 0, 12, dt), o.force = doux(o.force, on ? (q >= 1 ? 1 : 0.35) : 0, 10, dt)
  }
  function vueTir() {
    const k = rampe(jet.t / 5), x = 86.3 - 0.35 * k
    return { from: { x, y: 0.98, z: 22.45 + 0.05 * k }, to: { x: 77, y: 0.42, z: 23.75 }, fov: 38 }
  }
  // North is up. There is one hole between the two trees of the south bank and
  // the eye stays in it; it leans to the east for as long as the soup arrives.
  function cadre(dt, time) {
    const g = (glisse = doux(glisse, etape === 'vague' && (R.trou.k > 0.05 || R.genou > 0) ? 1 : 0, 2.2, dt)), c = (zoom = doux(zoom, etape === 'tombe' || etape === 'porte' ? 1 : etape === 'seul' ? 0.85 : 0, 1.2, dt)), r = 0.03 * sin(time * 0.6)
    const l = (penche = doux(penche, etape === 'vague' && soupe.x < 91 && ['vient', 'sert', 'donne'].includes(service.etat) ? 1 : 0, 1.5, dt))
    const ex = 0.6 * cos(R.tak) * g, ez = -0.6 * sin(R.tak) * g, x = P.x + 0.25 + 1.2 * (1 - c) - 2.9 * l + r, y = 3.4 - 0.85 * c, z = P.z + 4.2 - 0.45 * c
    const a = { x: x + (P.x + 2.5 * cos(R.tak) - x) * g, y: y + (1.45 - y) * g, z: z + (P.z + 4.1 - z) * g }, v = { x: P.x + (0.6 * (1 - c) + 1.1 * l) * (1 - g) + ex, y: 0.3 + 0.1 * c, z: P.z - 0.35 + ez }, f = 58 - 5 * c - 15 * g
    if (orbite < 0.001) return { from: a, to: v, fov: f }
    const o = rampe(orbite), rr = 5.4, h = 1.6 - 0.35 * sin(phi / 2) ** 2, m = (p, q) => p + (q - p) * o
    return { from: { x: m(a.x, P.x + rr * sin(phi)), y: m(a.y, h), z: m(a.z, P.z + rr * cos(phi)) }, to: { x: m(v.x, P.x), y: m(v.y, 0.42), z: m(v.z, P.z) }, fov: m(f, 47) }
  }
})
