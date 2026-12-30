import { Group, Vector3 } from 'three'
import { Batch, LIGHT, V, WOOD, tint } from '../../../geo.js'
import { RONDE } from '../armee/lanternes.js'
import { echelle, grandeVoile } from '../armee/siege.js'
import { DEBOUT, double, pose } from '../double.js'
import { acte } from '../theatre.js'
import { GOND, NORD, SUD, armure, choix, fait, habitant, monte } from './lieu.js'
import { chaine, chaussette, gaffe, gouter, nappe, nasse, sacoche } from './match.js'

// « La passe ». A boathook fished Kaede's satchel out through the slit, and five
// armies believe that the page is in it. As long as they run after it, nobody
// leans on the gate, and somebody can nail ten planks across.
//
// One rule for everything: what counts is the time the satchel stays with us. Each
// city runs in its own way, tells how without meaning to, and has one hole in it.
const { min, max, abs, sin, cos, hypot, atan2, exp, floor, PI } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), mix = (a, b, k) => a + (b - a) * k, wrap = (a) => atan2(sin(a), cos(a)), pas = (k, dt) => 1 - exp(-k * dt)
const C = { x: -4.5, z: 165.5 }, RX = 17.2, RZ = 12.4, PLANCHES = 10, PORTE_Z = 138.5
const COURSE = 5.9, PORTEUR = 5.5, GARDE = 5, PRISES = 3
const SURPRISE = 75, RENFORT = 90
const loin = (a, b) => hypot(a.x - b.x, a.z - b.z)
// How far out of the field somebody is: 1 on the line.
const bord = (x, z) => hypot((x - C.x) / RX, (z - C.z) / RZ)

// ---- how one runs with a satchel ---------------------------------------------
const COURT = pose(DEBOUT, { torse: [-0.16, 0, 0], tete: [0.1, 0, 0], jambes: 0, bras: 0 })
const SAC = pose(DEBOUT, { torse: [-0.2, 0.1, 0], tete: [0.14, -0.1, 0], g: [-0.02, 0.12, -0.27, -0.9, -0.5, 0.2, 0.6, 0.3, 0.7], jambes: 0, bras: [1, 0] })
const SAC_ = pose(DEBOUT, { hanches: [0, 0.07, 0, -0.03, 0, 0], torse: [-0.08, 0.06, 0], tete: [0.06, -0.1, 0], g: [-0.02, 0.12, -0.27, -0.9, -0.5, 0.2, 0.6, 0.3, 0.7], d: [0.3, 0.08, -0.12, 0.8, -0.4, 0.4, 0, 0.1, 0.4], pg: [-0.17, 0, -0.1, 0.2, 0], pd: [0.18, 0, 0.12, -0.3, 0] })
const ARME = pose(DEBOUT, { hanches: [0, 0.06, 0.04, 0, 0.3, 0], torse: [0.02, 0.5, 0], tete: [0, -0.6, 0], g: [-0.16, 0.24, 0.02, -0.9, -0.2, 0.4, 0, 0.2, 0.8], d: [0.1, 0.2, 0.06, 0.8, -0.2, 0.6, 0, 0.2, 0.8], jambes: 0 })
const LANCE = pose(DEBOUT, { hanches: [0, 0.05, -0.06, -0.08, -0.2, 0], torse: [-0.16, -0.4, 0], tete: [0.1, 0.4, 0], g: [-0.06, 0.52, -0.5, -0.8, -0.5, 0.1, 0, -0.5, 0], d: [0.2, 0.5, -0.5, 0.8, -0.5, 0.1, 0, -0.5, 0], jambes: 0 })
const RECOIT = pose(DEBOUT, { torse: [0.03, 0, 0], tete: [0.2, 0, 0], g: [-0.12, 0.58, -0.36, -0.9, -0.4, 0.1, 0, -0.3, 0.1], d: [0.12, 0.58, -0.36, 0.9, -0.4, 0.1, 0, -0.3, 0.1], jambes: 0 })
const APPEL = pose(DEBOUT, { torse: [0, 0, 0], tete: [0.08, 0, 0], d: [0.24, 0.86, -0.12, 0.8, -0.2, 0.3, 0, -0.6, 0], jambes: 0, bras: [0, 1] })
const PLONGE = pose(DEBOUT, { hanches: [0, 0.3, -0.1, -0.5, 0, 0], torse: [-0.4, 0, 0], tete: [0.5, 0, 0], g: [-0.14, 0.46, -0.5, -0.9, -0.4, 0.1, 0, -0.4, 0], d: [0.14, 0.46, -0.5, 0.9, -0.4, 0.1, 0, -0.4, 0], pg: [-0.14, 0, -0.42, 0.1, 0], pd: [0.14, 0.05, 0.5, -0.1, -0.8], jambes: 1 })
const PANTE = pose(DEBOUT, { hanches: [0, 0.14, 0.12, -0.5, 0, 0], torse: [-0.34, 0, 0], tete: [0.24, 0, 0], g: [-0.15, -0.06, -0.24, -0.8, -0.2, 0.5, 0, -0.5, 0.2], d: [0.15, -0.06, -0.24, 0.8, -0.2, 0.5, 0, -0.5, 0.2], pg: [-0.2, 0, -0.08, 0.25, 0], pd: [0.2, 0, 0.02, -0.3, 0] })
const BRANDIT = pose(DEBOUT, { hanches: [0.02, 0.02, 0, 0.03, 0, 0], torse: [0.08, -0.06, 0], tete: [0.12, 0, 0], d: [0.18, 0.92, -0.18, 0.9, -0.3, 0.2, 0, -0.2, 1], g: [-0.24, 0.1, -0.02, -0.9, -0.3, 0.5, 0, 0.3, 0.5] })
const LIT = pose(DEBOUT, { torse: [-0.05, 0, 0], tete: [-0.3, 0, 0], g: [-0.12, 0.14, -0.33, -0.8, -0.6, 0.2, 0.3, 0.2, 0.5], d: [0.12, 0.15, -0.33, 0.8, -0.6, 0.2, -0.3, 0.2, 0.5] })
const PENCHE = pose(DEBOUT, { hanches: [0, 0.08, -0.04, -0.3, 0, 0], torse: [-0.22, 0, 0], tete: [0.12, 0, 0], g: [-0.3, 0.44, -0.3, -0.9, -0.5, 0.1, 0, -0.4, 0], d: [0.12, 0.3, -0.36, 0.9, -0.5, 0.1, 0, 0.2, 0.6] })
const TOMBE = pose(PENCHE, { hanches: [0, 0.12, -0.12, -0.7, 0, 0], torse: [-0.4, 0, 0], tete: [0.3, 0, 0], d: [0.2, 0.1, -0.56, 0.9, -0.5, 0.1, 0, -0.6, 0] })

export default acte({ heure: 2, sur: 'Dans la plaine, vingt et une heures', nom: 'La passe' }, (t, ctx) => {
  const { b, army, run, son, vu } = t, h = t.hasard, mat = ctx.game?.celMat, brume = choix(ctx, 'kiri'), sien = fait(ctx, 'porte.takeru')
  const TEMPS = armure(ctx) ? 10 : 13, DROITES = armure(ctx) ? 5 : 3, droite = (i) => (DROITES === 5 ? i % 2 === 0 : i % 4 === 1)
  const P = monte(t, { entailles: max(6, run.entailles ?? 14), planches: 0 })
  P.bombe = 0.06
  let etape = run.passe === undefined ? 'film' : 'jeu', faites = run.passe ?? 0, garde = 0, jeu = run.passe ? 48 : 0, temps = 0, age = 0, prises = 0, sauf = 2, fini = false, renfort = 0, silence = 0, marteau = 0, tour = run.passe ? 5 : 0, prochaine = 3.2, cri = 0
  const suite = (n) => { etape = n, age = 0 }
  for (let i = 0; i < faites; i++) P.cloue(i, droite(i), true)
  run.passe ??= undefined

  // ---- the slit: light from inside, and what covers it -------------------------
  const HAUTS = [0.62, 1.05, 1.5, 2.62, 3.05, 3.5, 3.92, 4.36, 0.34, 4.78], rangs = [...HAUTS].sort((a, c) => a - c)
  const lames = HAUTS.map((y) => {
    const i = rangs.indexOf(y), a = i ? (rangs[i - 1] + y) / 2 : 0.08, c = i < 9 ? (rangs[i + 1] + y) / 2 : 6.6, g = new Group()
    if (!vu) return { g, k: 1 }
    const q = new Batch()
    q.box(0, (a + c) / 2, 0, 0.2, c - a, 0.02, 0xffcf8a, 0, LIGHT)
    q.mesh(g, mat)
    g.position.set(0, t.sol(0, 139), PORTE_Z + 0.24)
    ctx.root.add(g)
    t.props.add({ update() {}, clear() { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) } })
    return { g, k: 1 }
  })
  const fente = (dt) => lames.forEach((l, i) => { l.k += ((i < faites ? 0 : 1) - l.k) * pas(18, dt); l.g.visible = l.k > 0.03; l.g.scale.x = max(0.02, l.k), i === 9 && lueurs.forEach((o) => (o.but = 1 - faites / PLANCHES)) })
  // What comes through falls on the first rows. Ten planks later, it does not.
  const lueurs = [1.1, 3.4].map((y) => t.lampes.pose({ x: 0, y: t.sol(0, 139.8) + y, z: 139.8, taille: 0.001, feu: 1, force: 1.5 }))

  // ---- a stadium: eight lanterns on poles ----------------------------------------
  const feux = [], N = 8
  {
    const q = vu ? new Batch() : null
    for (let i = 0; i < N; i++) {
      const a = (i + 0.5) * (2 * PI / N), x = C.x + (RX + 0.7) * cos(a), z = C.z + (RZ + 0.7) * sin(a), y = t.sol(x, z)
      q?.pipe([V(x, y - 0.1, z), V(x + 0.03, y + 1.6, z), V(x - 0.02, y + 3.1, z)], [0.05, 0.042, 0.034], tint(0x7d5a35, 0.85 + 0.1 * (i % 3)), WOOD, 8)
      q?.pipe([V(x, y + 3.02, z), V(x - 0.34 * cos(a), y + 3.1, z - 0.34 * sin(a))], 0.022, 0x6b4a2c, WOOD, 6)
      feux.push(t.lampes.pose({ sorte: RONDE, x: x - 0.34 * cos(a), y: y + 2.62, z: z - 0.34 * sin(a), yaw: a, taille: 1.35, feu: 1, force: 1.7, rang: 0.12 }))
    }
    if (q) { const g = new Group(); q.mesh(g, mat), ctx.root.add(g), t.props.add({ update() {}, clear() { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) } }) }
  }
  const B = nappe(t, { x: C.x, z: C.z, w: 27, d: 21.5 })
  B.feux = feux

  // ---- two hundred and forty people who came for a war ----------------------------
  const foule = []
  for (const [j, n] of [64, 70, 66, 40].entries()) for (let i = 0; i < n; i++) {
    const a = ((i + 0.5 * (j % 2) + 0.36 * (h() - 0.5)) / n) * 2 * PI, x = C.x + (RX + 1.9 + 1.12 * j) * cos(a), z = C.z + (RZ + 1.8 + 1.08 * j) * sin(a)
    // Nobody on the roof of the little shrine, nor on the mast.
    if (z < 142.4 || abs(t.sol(x, z) - t.sol(C.x, C.z)) > 1.2 || brume === 'large' && hypot(x - 12.7, z - 145.4) < 1.7) continue
    const f = habitant(t, floor(((a / (2 * PI)) * 5 + 0.4 * h() + 0.6 * (j % 2)) % 5), x, z, atan2(-(C.x - x), -(C.z - z)), j ? { kit: j === 3 && i % 3 === 0 ? 'lanterne' : i % 13 === 4 ? 'lanterne' : i % 9 === 2 ? 'parapluie' : 'libre' } : { kit: 'libre' })
    Object.assign(f, { etat: 'scene', solide: false, fige: 1e9 })
    const repos = j === 0 && h() < 0.7 ? 'assis' : b.geste.repos(f)
    army.play(f, repos, { fade: 0, at: h() })
    b.pose(f)
    foule.push({ f, j, repos, joie: 0, x, z })
  }
  let rang = 0
  const oeil = { x: C.x, z: C.z }
  function public_(dt) {
    // A sixth of them turn their heads at every image: nobody turns all at once.
    rang = (rang + 1) % 6
    for (let i = rang; i < foule.length; i += 6) {
      const { f } = foule[i]
      if (etape === 'vide') continue
      f.yaw += clamp(wrap(atan2(-(oeil.x - f.p.x), -(oeil.z - f.p.z)) - f.yaw), -1, 1) * pas(2.6, dt * 6)
    }
    for (const g of foule) if (g.joie > 0 && (g.joie -= dt) <= 0) army.play(g.f, g.repos, { fade: 0.3, at: h() })
  }
  function acclame(x, z, r, n = 34) {
    let k = 0
    for (const g of foule) if (k < n && g.joie <= 0 && g.f.kit === 'libre' && hypot(g.x - x, g.z - z) < r && h() < 0.7) k++, (g.joie = 0.9 + 1.1 * h()), t.apres(0.3 * h(), () => g.joie > 0 && army.play(g.f, 'acclame', { fade: 0.16, at: h() }))
    if (k) son.houra?.(8, 0.5 + 0.02 * k, 0.3 + 0.4 * h(), 5)
  }

  // ---- fifteen who run, three for each city ----------------------------------------
  const COINS = [0.12, -0.3, -0.7, 0.98, 0.6]
  const equipes = COINS.map((a, k) => {
    const x = C.x + RX * 0.86 * cos(a * PI), z = C.z + RZ * 0.86 * sin(a * PI)
    return { k, x, z, etat: 'place', age: 0, gens: Array.from({ length: k === 4 ? 5 : 3 }, (_, i) => {
      const u = 1.25 * (i - (k === 4 ? 2 : 1)), px = x - u * sin(a * PI), pz = z + u * cos(a * PI)
      const f = habitant(t, k, px, pz, atan2(-(C.x - px), -(C.z - pz)), { kit: ['verre', 'libre', 'libre', 'libre', 'parapluie'][k], body: k === 1 ? [2, 7, 1][i] : k === 2 ? [0, 5, 3][i] : undefined })
      Object.assign(f, { etat: 'scene', solide: false, fige: 1e9 })
      const g = { f, k, i, v: 0, geste: '', chez: { x: px, z: pz }, vx: 0, vz: 0, sol: 0 }
      Object.defineProperties(g, { x: { get: () => f.p.x, set: (v) => (f.p.x = v) }, z: { get: () => f.p.z, set: (v) => (f.p.z = v) } })
      return g
    }) }
  })
  const eux = equipes.flatMap((e) => e.gens)
  const joue = (g, nom, o = {}) => { if (g.geste !== nom || o.again) (g.geste = nom), army.play(g.f, nom, { fade: 0.14, ...o }) }
  // Runs there. Whoever fell stays down for a moment.
  function va(g, x, z, vit, dt, cap = null) {
    const { f } = g, dx = x - f.p.x, dz = z - f.p.z, d = hypot(dx, dz), q = min(d, vit * dt)
    if (g.sol > 0) { if ((g.sol -= dt) <= 0) g.geste = ''; return d }
    if (d > 1e-3) f.p.x += (dx / d) * q, f.p.z += (dz / d) * q
    g.v += (q / max(dt, 1e-3) - g.v) * pas(12, dt)
    f.v = g.v
    if (q > 1e-4) army.advance(f, 0, q)
    joue(g, g.v > 2.3 ? b.geste.course(f) : g.v > 0.25 ? b.geste.marche(f) : g.repos ?? b.geste.garde(f), { fade: 0.18 })
    f.yaw += wrap((d > 0.25 && g.v > 0.6 && cap === null ? atan2(-dx, -dz) : cap ?? atan2(-(S.x - f.p.x), -(S.z - f.p.z))) - f.yaw) * pas(10, dt)
    b.pose(f)
    return d
  }
  const chute = (g, s = 1.5) => { g.sol = s, g.v = g.f.v = 0; joue(g, 'chute', { again: true, fade: 0.08 }); son.chute(loin(g, H)); t.dust.souffle(g.x, t.sol(g.x, g.z) + 0.1, g.z, { n: 6, r: 0.5, size: 0.7, life: 1.1, alpha: 0.3, colour: 0xc9bb98 }) }

  // ---- four of us --------------------------------------------------------------------
  const levres = {}
  const joueur = (id, qui, x, z) => {
    const me = double(t, qui, x, z, SUD), o = { id, me, x, z, vx: 0, vz: 0, v: 0, yaw: SUD, lent: 1, but: null, sien: 0, libre: 9, nous: true }
    me.porte = () => ({ x: o.x, y: t.sol(o.x, o.z), z: o.z, yaw: o.yaw, v: o.v })
    me.marche = true
    levres[id] = me
    return o
  }
  const H = joueur('hero', 'hero', -3.5, 163), TK = joueur('takeru', 'takeru', 4.4, 163.4), RI = joueur('rino', 'rino', -12.2, 164), KA = joueur('kaede', 'kaede', -4.6, 156.6)
  const amis = [TK, RI, KA], nous = [H, ...amis], CASE = { takeru: [8.2, 0.6], rino: [-8.2, 0.9], kaede: [0.5, -7.6] }
  const GE = double(t, 'genjiro', -1.3, 136.5, NORD), OS = double(t, 'kiri.oshima', 0.5, 141.4, SUD), HX = { x: 4.6, z: 142.9 }, HE = double(t, 'heita', HX.x, HX.z, SUD)
  Object.assign(levres, { genjiro: GE, oshima: OS, heita: HE })
  t.props.add({ entend(who, texte) { const o = levres[who]; if (o && (o.who.name ?? o.who) !== who) o.entend(o.who.name ?? o.who, texte) } })
  // Heita, on a ladder against the frame of the gate: somebody has to keep the score.
  const ech = vu ? echelle(ctx.root, mat, { long: 5.6, lieux: [{ x: 0, y: 0, z: 0 }] }) : null, bois = ech?.g ?? ech
  if (bois) bois.position.set(HX.x, t.sol(HX.x, HX.z), HX.z + 1), (bois.rotation.x = -0.2), t.props.add({ update() {}, clear() { bois.removeFromParent(), bois.traverse?.((o) => o.geometry?.dispose()) } })
  HE.porte = () => ({ x: HX.x, z: HX.z + 0.1, y: t.sol(HX.x, HX.z) + 3.1, yaw: SUD, v: 0 })
  HE.tient(PENCHE, { vite: 7 })
  const livre = new Group()
  if (vu) {
    const q = new Batch()
    q.box(0, 0, 0, 0.15, 0.022, 0.21, 0x5b3a2a, 0.004, WOOD), q.box(0, 0.012, 0, 0.138, 0.014, 0.198, 0xf0e6cd, 0.003, WOOD)
    q.mesh(livre, mat)
    HE.objet('d', livre, { p: [-0.03, -0.1, -0.05], tour: [0.5, 0, -0.3] })
  }
  function pousse_(o, x, z, vmax, dt) {
    const l = hypot(x, z), k = l > 1 ? 1 / l : 1, r = pas(o === H ? 9 : 6, dt)
    o.vx += (x * k * vmax * o.lent - o.vx) * r, o.vz += (z * k * vmax * o.lent - o.vz) * r
    let nx = o.x + o.vx * dt, nz = o.z + o.vz * dt
    // The front row does not let anybody out: it pushes back, kindly.
    const e = bord(nx, nz)
    if (e > 1) nx = C.x + (nx - C.x) / e, nz = C.z + (nz - C.z) / e
    o.v = hypot(nx - o.x, nz - o.z) / max(dt, 1e-3)
    o.x = nx, o.z = nz
    if (o.v > 0.5) o.yaw += wrap(atan2(-o.vx, -o.vz) - o.yaw) * pas(12, dt)
    else if (S.qui !== o) o.yaw += wrap(atan2(-(S.x - o.x), -(S.z - o.z)) - o.yaw) * pas(6, dt)
    const mien = S.mode === 'main' && S.qui === o
    if (!o.me.joue_) o.me.tient(mien ? (o.v > 1.1 ? SAC : SAC_) : o.v > 1.1 ? COURT : DEBOUT, { vite: 12 })
    o.me.regarde(mien ? null : S)
  }

  // ---- the satchel ---------------------------------------------------------------------
  const cuir = sacoche(t, { nom: sien === 'sacoche' }), dedans = [gouter(t), chaussette(t)], main = new Vector3()
  const S = { mode: 'main', qui: H, x: H.x, y: 1.1, z: H.z, k: 0, dur: 1, de: null, haut: 1, tour: 0, ouvert: 0, garde: 0, sort: null }
  const notre = () => !!S.qui?.nous
  function suis(dt) {
    const f = S.qui
    if (S.mode === 'main' && f) {
      const g = f.nous || f.me ? f.me : null, y0 = t.sol(f.x, f.z)
      if (g) g.os(f.haut ? 'd' : 'g', main, f.haut ? [0, -0.1, 0] : [0.04, -0.07, -0.02])
      else { const s = sin(f.f.yaw), c = cos(f.f.yaw); main.set(f.x - 0.3 * s, y0 + (f.geste === 'genou' ? 0.4 : 1.12), f.z - 0.3 * c) }
      if (!Number.isFinite(main.x)) main.set(f.x, y0 + 1.1, f.z)
      const k = pas(30, dt)
      S.x += (main.x - S.x) * k, S.y += (main.y - 0.12 - S.y) * k, S.z += (main.z - S.z) * k
      S.yaw = (g ? f.yaw : f.f.yaw) + 0.4
      S.tour *= exp(-9 * dt)
    } else if (S.mode === 'vol') {
      S.k = min(1, S.k + dt / S.dur)
      const y1 = t.sol(f.x, f.z) + 1.25, k = S.k
      S.x = mix(S.de.x, f.x, k), S.z = mix(S.de.z, f.z, k), S.y = mix(S.de.y, y1, k) + S.haut * 4 * k * (1 - k)
      S.tour += 9 * dt, S.yaw += 5 * dt
      if (S.k >= 1) attrape(f)
    } else if (S.mode === 'sol') {
      const y = t.sol(S.x, S.z) + 0.14
      S.vy = (S.vy ?? 0) - 9 * dt, S.y = max(y, S.y + S.vy * dt), S.y === y && (S.vy = 0)
      S.tour *= exp(-6 * dt)
    }
    S.ouvert += ((S.mode === 'sol' && S.but ? 1 : 0) - S.ouvert) * pas(8, dt)
    S.taille = mix(S.taille ?? 1, t.film ? 1 : 1.4, t.film ? 1 : pas(5, dt)), cuir.scale.setScalar(S.taille)
    tapis.move(S.x, S.z), (tapis.force += ((t.film || etape === 'fini' ? 0 : etape === 'leur' ? 0 : 0.55) - tapis.force) * pas(6, dt))
    cuir.position.set(S.x, S.y, S.z), cuir.rotation.set(S.tour, S.yaw ?? 0, 0.2 * sin(S.tour)), (cuir.rabat.rotation.x = -2.1 * S.ouvert - 0.3 * abs(sin(S.tour)))
    for (const [i, g] of dedans.entries()) {
      const k = S.sort === i ? clamp((S.age_ += dt) / 0.7) : 0
      g.visible = k > 0
      if (k) g.position.set(S.x, S.y + 0.16 + 0.85 * k * (2 - k), S.z), (g.rotation.y = temps * 1.4), g.scale.setScalar(1.5)
    }
  }
  function lance(de, a) {
    const d = max(1, loin(de, a)), geste = de.me ? null : 'tend'
    Object.assign(S, { mode: 'vol', qui: a, de: { x: S.x, y: S.y + 0.1, z: S.z }, k: 0, dur: (de.nous ? 0.3 : 0.55) + d / (de.nous ? 21 : 15), haut: 0.7 + 0.13 * d, garde: 0 })
    if (geste) joue(de, geste, { again: true, fade: 0.06 })
    else de.me.joue([[0, ARME, 34], [0.06, LANCE, 34]], { fin: 0.3 }), de.nous && (de.yaw = atan2(-(a.x - de.x), -(a.z - de.z)))
    son.souffle?.(0.35, 0.5)
    if (a.me) a.me.joue([[max(0, S.dur - 0.3), RECOIT, 20]], { fin: S.dur + 0.18 })
  }
  function attrape(a) {
    S.mode = 'main', S.garde = 0
    son.bruit?.('claque', clamp((a.x - H.x) / 12, -0.8, 0.8), loin(a, H), 0.7)
    if (!a.nous) { a.f && joue(a, 'recoit', { again: true, fade: 0.08 }); return }
    passes++
    acclame(a.x, a.z, 11, 20)
    if (a !== H && passes > 1) appelle(a)
  }
  let passes = 0
  // Nobody is cut short for a « here ! »: the arm says it well enough. What has to
  // be heard now makes everybody else keep quiet, and does not let them start again.
  const appel = (who, text) => { if (!t.parle) t.crie(who, text) }
  const annonce = (who, text) => { t.tais(), t.crie(who, text) }

  // ---- who can be reached --------------------------------------------------------------
  const rond = t.marque({ kind: 1, x: 0, z: 0, w: 1.05, d: 1.05, colour: [0.72, 1, 0.8], value: 1, force: 0 }), cible = t.marque({ kind: 1, x: 0, z: 0, w: 1.3, d: 1.3, colour: [1, 0.62, 0.3], value: 1, force: 0 })
  // A warm stain follows the satchel: one never has to look for it.
  const tapis = t.marque({ kind: 3, x: 0, z: 0, w: 1.5, d: 1.5, colour: [1, 0.72, 0.36], force: 0 })
  let choisi = null
  const menace = (o) => { let d = 30; for (const g of eux) if (g.actif && g.sol <= 0) d = min(d, loin(g, o)); return d }
  function vise(i) {
    const l = hypot(i.x, i.y)
    let best = null, note = -1e9
    for (const a of amis) {
      const dx = a.x - H.x, dz = a.z - H.z, d = hypot(dx, dz) || 1, c = l > 0.3 ? (dx * i.x - dz * i.y) / (d * l) : 0
      // Without a direction it goes to whoever has the most room.
      const n = l > 0.3 ? c * 10 + min(3, a.libre * 0.3) - 0.05 * d + (a === choisi ? 1 : 0) : a.libre - 0.2 * d + (a === choisi ? 1.5 : 0)
      if (l > 0.3 && c < 0.17) continue
      if (n > note) note = n, (best = a)
    }
    return best ?? amis.reduce((p, a) => (a.libre > p.libre ? a : p))
  }
  function equipiers(dt) {
    for (const a of amis) {
      a.libre = menace(a)
      let x = 0, z = 0, vmax = COURSE - 0.5
      if (S.mode === 'main' && S.qui === a) {
        // With it in their arms they run from the nearest, and never into a corner.
        for (const g of eux) if (g.actif) { const d = loin(g, a); if (d < 8) x += ((a.x - g.x) / d) * (8 - d), z += ((a.z - g.z) / d) * (8 - d) }
        const e = bord(a.x, a.z)
        x += (C.x - a.x) * 0.25 * e ** 4, z += (C.z - a.z) * 0.34 * e ** 4
        vmax = PORTEUR - 0.6
      } else {
        const [ox, oz] = CASE[a.id], bx = clamp(H.x * 0.75 + C.x * 0.25 + ox, C.x - RX * 0.84, C.x + RX * 0.84), bz = clamp(H.z * 0.7 + C.z * 0.3 + oz, C.z - RZ * 0.8, C.z + RZ * 0.8)
        const dx = bx - a.x, dz = bz - a.z, d = hypot(dx, dz)
        if (d > 0.9 || a.marche_) a.marche_ = d > 0.3, x = dx * 0.5, z = dz * 0.5
        for (const g of eux) if (g.actif) { const l = loin(g, a); if (l < 3.4) x += ((a.x - g.x) / l) * (3.4 - l), z += ((a.z - g.z) / l) * (3.4 - l) }
        // Whoever is about to receive slows down and looks up.
        if (S.mode === 'vol' && S.qui === a) x *= 0.3, z *= 0.3
      }
      pousse_(a, x, z, vmax, dt)
    }
    if (S.mode === 'main' && notre() && S.qui !== H && etape === 'jeu') {
      const a = S.qui
      S.garde += dt
      if (S.garde > GARDE) appel(a.id, RENDS[a.id][floor(h() * RENDS[a.id].length)]), lance(a, H)
    }
  }

  // ---- five ways of running after somebody ------------------------------------------------
  const tache = t.marque({ kind: 3, x: 0, z: 0, w: 3, d: 3, colour: [0.62, 0.95, 1], force: 0 }), trait = t.marque({ kind: 2, x: 0, z: 0, w: 5, d: 0.42, colour: [0.75, 0.85, 1], force: 0 })
  const cible_ = () => (S.mode === 'ouvre' || !notre() ? null : S.qui)
  const actif = (e, on) => { for (const g of e.gens) g.actif = on }
  const touche = (g, o, r) => g.sol <= 0 && S.mode === 'main' && S.qui === o && o.nous && sauf <= 0 && loin(g, o) < r * (o === H ? 1 : 0.82) && (prise(g), true)
  const pan = (x) => clamp((x - H.x) / 9, -0.9, 0.9)
  const fin = (e) => { e.etat = 'rentre', e.age = 0, actif(e, false); for (const g of e.gens) g.f.shown = true, (g.repos = null), (g.geste = '') }
  const COURIR = [
    // Tanpopo: a stain of light. Inside it one runs half as fast.
    { debut(e) { Object.assign(e, { tx: e.x, tz: e.z, vu: 0 }), son.bruit?.('verre', pan(e.x), loin(e, H)) },
      suit(e, o, dt) {
        const dx = o.x - e.tx, dz = o.z - e.tz, d = hypot(dx, dz), q = min(d, 4.5 * dt)
        if (d > 0.01) e.tx += (dx / d) * q, e.tz += (dz / d) * q
        const dans = loin({ x: e.tx, z: e.tz }, o) < 2
        tache.move(e.tx, e.tz), (tache.force += ((dans ? 1 : 0.62) - tache.force) * pas(8, dt))
        if (dans) { o.lent = 0.46; if ((e.vu += dt) > 0.5) e.vu = 0, son.bruit?.('verre', pan(o.x), 6, 0.5) }
        for (const g of e.gens) {
          const a = 2.1 * (g.i - 1) + 0.5, r = dans ? 0 : 6.5
          va(g, o.x + r * sin(a), o.z + r * cos(a), dans ? 3.5 : 4.4, dt, atan2(-(e.tx - g.x), -(e.tz - g.z)))
          if (touche(g, o, 0.85)) return
        }
        if (e.age > 9.5) fin(e)
      }, fin() { tache.force = 0 } },
    // Gorota: three steps, one stop. They only turn while they are stopped.
    { debut(e, o) { Object.assign(e, { cx: e.x, cz: e.z, a: atan2(o.x - e.x, o.z - e.z), pas_: -0.7, n: 0 }) },
      suit(e, o, dt) {
        e.pas_ += dt
        const marche = e.pas_ > 0 && e.pas_ < 0.96
        if (e.pas_ > 1.85) e.pas_ = 0, e.n++
        if (marche) {
          e.cx += 6.7 * sin(e.a) * dt, e.cz += 6.7 * cos(e.a) * dt
          if (floor(e.pas_ / 0.32) !== e.k_) e.k_ = floor(e.pas_ / 0.32), son.tambour(0.32, 0), t.dust.souffle(e.cx, t.sol(e.cx, e.cz) + 0.08, e.cz, { n: 4, r: 1.4, size: 0.5, life: 0.8, alpha: 0.25, colour: 0xbdb3a0 })
        } else e.k_ = -1, (e.a += wrap(atan2(o.x - e.cx, o.z - e.cz) - e.a) * pas(9, dt))
        for (const g of e.gens) {
          const u = 1.06 * (g.i - 1)
          va(g, e.cx + u * cos(e.a), e.cz - u * sin(e.a), 9, dt, e.a + PI)
          if (marche && touche(g, o, 0.95)) return
        }
        if (bord(e.cx, e.cz) > 1.02 && marche) e.pas_ = 0.96
        if (e.n > 4) fin(e)
      } },
    // Tsuruji: one at a time, after a bow. Then it goes very fast, and very straight.
    { debut(e) { Object.assign(e, { n: 0, etape: 'salue', q: 0 }) },
      suit(e, o, dt) {
        const g = e.gens[e.n]
        e.q += dt
        for (const a of e.gens) if (a !== g) va(a, a.n_ ? a.x : a.chez.x, a.n_ ? a.z : a.chez.z, 3, dt)
        if (e.etape === 'salue') {
          if (e.q === dt) joue(g, 'salue', { again: true, speed: 2.1 })
          g.f.yaw += wrap(atan2(-(o.x - g.x), -(o.z - g.z)) - g.f.yaw) * pas(12, dt)
          if (e.q > 0.55 && !e.clap) e.clap = true, son.bruit?.('claque', pan(g.x), loin(g, H) * 0.5, 1.2)
          const X = o.x + 0.3 * o.vx, Z = o.z + 0.3 * o.vz, d = hypot(X - g.x, Z - g.z) || 1
          Object.assign(e, { dx: (X - g.x) / d, dz: (Z - g.z) / d })
          const l = min(13, d + 4) / 2
          trait.move(g.x + e.dx * l, g.z + e.dz * l), (trait.w = l), (trait.yaw = atan2(-e.dz, e.dx)), (trait.dirty = true), (trait.force = clamp(e.q * 1.6) * 0.8)
          if (e.q > 1.1) e.etape = 'file', e.q = 0, e.clap = false, son.souffle?.(0.6, 0.7)
        } else if (e.etape === 'file') {
          trait.force *= exp(-7 * dt)
          va(g, g.x + e.dx * 3, g.z + e.dz * 3, 12, dt)
          if (touche(g, o, 0.95)) return
          if (e.q > 1.15 || bord(g.x, g.z) > 1.03) e.etape = 'glisse', e.q = 0, (g.n_ = 1), chute(g, 1.1)
        } else if (e.q > 0.55) {
          if (++e.n > 2) return fin(e)
          e.etape = 'salue', e.q = 0
        }
      }, fin(e) { trait.force = 0; for (const g of e.gens) g.n_ = 0 } },
    // Onami: out of the mist. They would win every time if they could keep it to themselves.
    { debut(e) { Object.assign(e, { n: 0, etape: 'plonge', q: 0, c: 1 }) },
      suit(e, o, dt) {
        const voit = renfort && brume === 'quai'
        e.q += dt
        if (e.etape === 'plonge') {
          for (const g of e.gens) { va(g, g.x + (C.x - g.x) * 0.4, g.z + 1.4 * (g.i - 1), 4.4, dt); if (e.q > 0.75 && !voit && g.f.shown !== false) g.f.shown = false, t.dust.voile?.(g.x, 1, g.z, 1, { n: 3, size: 1.5, life: 1.4, alpha: 0.3, colour: 0xaebccc }) }
          // The first time, Heita is given the time to look for them.
          if (e.q > (t.parle ? 4.4 : 0.8)) e.etape = 'annonce', e.q = 0
        } else if (e.etape === 'annonce') {
          if (!e.dit) {
            e.c = o.x > C.x + 8 ? -1 : o.x < C.x - 8 ? 1 : h() < 0.5 ? -1 : 1, (e.dit = true)
            const s = e.c < 0 ? 'gauche' : 'droite'
            if (renfort && !brume) annonce('osen', OSEN[e.n % 3](s))
            else annonce('Une voix', ANNONCE[(e.n + tour) % ANNONCE.length](s))
          }
          if (voit) for (const g of e.gens) va(g, o.x + e.c * 6, o.z + 1.5 * (g.i - 1), 7, dt)
          if (e.q > 1.25) {
            e.etape = 'surgit', e.q = 0, e.dit = false
            for (const g of e.gens) {
              if (!voit) g.x = o.x + e.c * (4.7 + 0.4 * h()), g.z = o.z + 1.35 * (g.i - 1), (g.f.shown = true), (g.geste = ''), t.dust.voile?.(g.x, 1.1, g.z, 1, { n: 4, size: 1.7, life: 1.2, alpha: 0.34, colour: 0xaebccc })
              const d = loin(g, o) || 1
              g.dx = (o.x - g.x) / d, g.dz = (o.z - g.z) / d
            }
            son.souffle?.(0.5, 0.8)
          }
        } else if (e.etape === 'surgit') {
          for (const g of e.gens) { va(g, g.x + g.dx * 3, g.z + g.dz * 3, 8.6, dt); if (touche(g, o, 0.9)) return }
          if (e.q > 0.95) { e.etape = 'glisse', e.q = 0; for (const g of e.gens) chute(g, 1.2); const l = t.pioche('passe.embuscade', EMBUSCADE); l && t.dis(l) }
        } else {
          for (const g of e.gens) g.sol = max(g.sol, 0.1)
          if (e.q > (t.parle ? 7 : 1.3)) { for (const g of e.gens) (g.sol = 0), (g.geste = ''), !voit && (g.f.shown = false); if (++e.n > 2) return fin(e); e.etape = 'annonce', e.q = 0 }
        }
      }, fin(e) { e.dit = false } },
    // Kikue: a wall of umbrellas in a ring, one door in it, and the door turns.
    { debut(e, o) { Object.assign(e, { cx: o.x, cz: o.z, r: 6.4, a: 2 * PI * h(), s: h() < 0.5 ? -1 : 1, pour: o, seul: 0 }) },
      suit(e, o, dt) {
        const JOUR = 1.95, n = e.gens.length
        if (o !== e.pour) { if ((e.seul += dt) > 0.7) return fin(e) } else {
          const d = hypot(o.x - e.cx, o.z - e.cz)
          e.cx += (o.x - e.cx) * min(1, (1.5 * dt) / max(d, 0.01)), e.cz += (o.z - e.cz) * min(1, (1.5 * dt) / max(d, 0.01))
          if (e.age > 1.3) {
            e.r = max(1.2, e.r - 0.86 * dt)
            // Umbrellas push, and beg your pardon.
            const l = hypot(o.x - e.cx, o.z - e.cz), q = abs(wrap(atan2(o.x - e.cx, o.z - e.cz) - e.a))
            if (l > e.r - 0.6 && l < e.r + 0.5 && q > JOUR / 2) { const k = (e.r - 0.6) / l; o.x = e.cx + (o.x - e.cx) * k, o.z = e.cz + (o.z - e.cz) * k; if (!e.pardon) e.pardon = true, appel('Une dame de Kikue', 'Pardon. Vous êtes dedans. Pardon.') }
            else if (l > e.r + 0.6) { appel('Une dame de Kikue', 'Par la porte. Oui, c’est normal, il y en a une.'); return fin(e) }
            if (e.r < 1.5 && S.mode === 'main' && sauf <= 0) return prise(e.gens[2])
          }
        }
        e.a += 0.72 * e.s * dt
        for (const g of e.gens) {
          const a = e.a + JOUR / 2 + ((2 * PI - JOUR) * (g.i + 0.5)) / n
          va(g, e.cx + e.r * sin(a), e.cz + e.r * cos(a), e.age < 1.3 ? 9 : 5.2, dt, atan2(sin(a), cos(a)))
        }
      }, fin(e) { e.pardon = false } },
  ]
  // Fifteen heads over a satchel. The side of the camera is left free.
  function cercle(dt) {
    const T = S.tenu, CAP = SUD + 0.5
    let n = 0
    if (T.vers && va(T, T.vers.x, T.vers.z, 3.6, dt, CAP) < 0.05) T.vers = null, joue(T, 'genou', { again: true, fade: 0.2 })
    T.f.yaw += wrap(CAP - T.f.yaw) * pas(9, dt)
    for (const g of eux) if (g !== T) {
      if (g.f.kit === 'libre') g.repos = 'cherche'
      const i = n++, a = PI + 0.62 * PI * (2 * ((i * 5) % 14) / 13 - 1), r = i % 2 ? 2.1 : 3
      va(g, T.x + r * sin(a), T.z + r * cos(a), 4.4, dt, atan2(sin(a), cos(a)))
    }
  }
  function lancent(dt) {
    for (const o of nous) o.lent = 1
    if (etape === 'prise') return cercle(dt)
    const o = cible_()
    for (const e of equipes) {
      e.age += dt
      if (e.etat === 'chasse') { if (o && etape === 'jeu') COURIR[e.k].suit(e, o, dt), e.etat !== 'chasse' && COURIR[e.k].fin?.(e) }
      else if (e.etat === 'rentre') { let l = 0; for (const g of e.gens) l = max(l, va(g, g.chez.x, g.chez.z, 3.6, dt)); if (l < 0.3) e.etat = 'place' }
      else if (etape !== 'leur') for (const g of e.gens) va(g, g.chez.x, g.chez.z, 2, dt)
      if (etape !== 'jeu') break
    }
    if (etape !== 'jeu' || !o) return
    const dehors = equipes.filter((e) => e.etat === 'chasse').length, ensemble = tour >= 5 ? 2 : 1
    if (dehors < ensemble && (prochaine -= dt) < 0) {
      const e = equipes.map((_, i) => equipes[(tour + i) % 5]).find((e) => e.etat !== 'chasse' && (e.k !== 3 || !t.parle))
      if (!e) return
      tour++, (prochaine = tour > 5 ? 2.6 : 1.4)
      e.etat = 'chasse', e.age = 0, actif(e, true), COURIR[e.k].debut(e, o)
      // Heita has seen how they do it. He cannot keep that to himself either.
      const l = t.pioche('passe.ville.' + e.k, REGLES[e.k])
      if (l) t.dis(l)
    }
  }
  // Two people never stand in the same shoes.
  function ecarte() {
    for (let i = 0; i < eux.length; i++) for (let j = 0; j < i; j++) {
      const a = eux[i], c = eux[j], d = loin(a, c)
      if (d > 0.62 || a.f.shown === false || c.f.shown === false || pris.includes(a) || pris.includes(c) || a === S.tenu && etape === 'prise' || c === S.tenu && etape === 'prise') continue
      const k = d > 0.02 ? (0.62 - d) / (2 * d) : 0, x = d > 0.02 ? (a.x - c.x) * k : 0.06 * sin(i * 2.4 + j), z = d > 0.02 ? (a.z - c.z) * k : 0.06 * cos(i * 2.4 + j)
      a.x += x, a.z += z, c.x -= x, c.z -= z
    }
    for (const g of eux) if ((!g.actif || g.sol > 0) && g.f.shown !== false && g !== S.tenu) for (const o of nous) {
      const d = max(0.02, loin(g, o))
      if (d < 0.6) g.x += ((g.x - o.x) / d) * (0.6 - d) * 0.3, g.z += ((g.z - o.z) / d) * (0.6 - d) * 0.3
    }
  }
  const range = () => { for (const e of equipes) if (e.etat === 'chasse') fin(e), COURIR[e.k].fin?.(e) }

  // ---- caught ------------------------------------------------------------------------------
  function prise(g) {
    prises++
    run.prises = (run.prises ?? 0) + 1
    g.me?.tient?.(DEBOUT)
    range()
    suite('prise')
    Object.assign(S, { mode: 'main', qui: g, tenu: g })
    g.actif = false, g.f.shown = true, (g.sol = 0)
    // Two steps out of the heap, towards us, and down on one knee to have a look.
    const de = nous.reduce((p, o) => (loin(o, g) < loin(p, g) ? o : p))
    g.vers = { x: de.x + 0.25, z: min(de.z + 1.7, C.z + RZ) }
    son.bois(3, 0.6), t.foule(0.05)
    acclame(g.x, g.z, 30, 60)
    t.apres(0.85, () => { if (etape !== 'prise') return; Object.assign(S, { mode: 'sol', but: g, vy: 0, x: g.x - 0.5 * sin(g.f.yaw), z: g.z - 0.5 * cos(g.f.yaw), tour: 0 }) })
    t.apres(1.35, () => { if (etape === 'prise' && prises < PRISES) S.sort = prises - 1, (S.age_ = 0) })
    if (prises >= PRISES) return void t.dis(VIDE)
    const nom = sien === 'sacoche' && prises === 1
    t.dis([...PRISE[prises - 1], ...(nom ? NOM : [])])
  }
  function prise_(dt) {
    const g = S.tenu
    if (S.mode === 'sol') S.yaw = g.f.yaw
    if (prises >= PRISES) { if (age > 5.4) vide(); return }
    if (age > 4.6 && !t.parle || age > 12) {
      S.sort = null, S.but = null, S.mode = 'main', (S.qui = g)
      joue(g, 'regarde'), (g.geste = '')
      sauf = 3, prochaine = 2.4
      for (const e of equipes) e.etat = 'rentre', e.age = 0, e.gens.forEach((g) => (g.repos = null))
      t.foule(0.35)
      suite('jeu')
      lance(g, H)
    }
  }
  // Five armies remember that there was a gate.
  function vide() {
    suite('vide')
    run.failures = (run.failures ?? 0) + 1
    run.passe = floor(faites / 2)
    t.foule(0.2)
    for (const g of foule) { const d = 0.5 + 2.2 * h(); g.joie = 0; t.apres(d, () => { g.part = 1, army.play(g.f, b.geste.marche(g.f), { fade: 0.25, at: h() }) }) }
  }
  function partent(dt) {
    for (const g of foule) if (g.part) {
      const { f } = g, x = g.x * 0.35, dx = x - f.p.x, dz = 141 + 1.1 * g.j - f.p.z, d = hypot(dx, dz)
      if (d < 0.6) { if (g.part === 1) g.part = 2, f.v = 0, army.play(f, 'regarde', { fade: 0.3 }); continue }
      const q = 1.7 * dt
      f.p.x += (dx / d) * q, f.p.z += (dz / d) * q, (f.v = 1.7), army.advance(f, 0, q), (f.yaw += wrap(atan2(-dx, -dz) - f.yaw) * pas(5, dt)), b.pose(f)
    }
  }

  // ---- the five armies play together, and nobody tells them ----------------------------------
  const L = { n: 0, reste: 0, age: 0, coup: 0 }
  function vole() {
    range()
    suite('leur')
    run.ensemble = 1
    Object.assign(L, { n: 0, reste: 0.9, age: 0, coup: 0 })
    const dame = equipes[4].gens[2]
    dame.f.shown = true
    dame.x = mix(H.x, S.qui.x, 0.6), dame.z = mix(H.z, S.qui.z, 0.6) + 0.4
    S.qui = dame, S.dur = S.k * S.dur + 0.25
    joue(dame, 'recoit', { again: true })
    // They come out of the crowd on all sides, because it looks like fun.
    eux.forEach((g, i) => { const a = (i * 2 * PI * 7) / eux.length + 0.4, r = i % 2 ? 0.74 : 0.42; g.place = { x: C.x + RX * r * cos(a), z: C.z + RZ * r * sin(a) }, (g.actif = false), (g.repos = null) })
    dame.place = { x: dame.x, z: dame.z }
    t.dis(ENSEMBLE)
  }
  function leur(dt, i) {
    L.age += dt, L.coup -= dt
    for (const g of eux) va(g, g.place.x, g.place.z, 4.6, dt)
    const a = S.qui
    cible.move(a.x, a.z), (cible.force = 0.9), (cible.value = S.mode === 'vol' ? clamp(S.k) : 1)
    if (S.mode === 'main' && (L.reste -= dt) < 0) {
      // Another city each time. The longer it lasts, the more they admire each other.
      const list = eux.filter((g) => g !== a && g.k !== a.k && loin(g, a) > 5 && loin(g, a) < 15), g = list[floor(h() * list.length)] ?? eux.find((g) => g.k !== a.k)
      L.n++, (L.reste = 0.75 + 0.22 * L.n)
      lance(a, g)
      acclame(g.x, g.z, 13, 40)
      if (L.n === 3) t.dis([['takeru', 'Ils sont bons. Depuis quand ils sont bons ?', { mood: 'doute' }]])
      if (L.n === 7) t.dis([['rino', 'Ils réfléchissent avant de lancer, maintenant. Cours à celui qui réfléchit.']])
    }
    const d = loin(H, a), prete = L.n > 1 && (S.mode === 'main' || S.k > 0.5) // nobody ruins the best moment of the evening
    if (i.pressed && L.coup <= 0) {
      L.coup = 0.55
      if (d < 2.5 && prete) {
        H.me.joue([[0, PLONGE, 26]], { fin: 0.3 })
        Object.assign(S, { mode: 'main', qui: H, garde: 0 })
        cible.force = 0
        sauf = 2.2, prochaine = 2
        for (const e of equipes) e.etat = 'rentre'
        suite('jeu')
        t.tais?.()
        son.bruit?.('claque', 0, 2, 1), acclame(H.x, H.z, 40, 80)
        t.dis([['rino', 'Rendez ça. Merci.'], ['heita', 'Interception ! Je ne sais pas si ça se dit. Je l’écris.', { mood: 'joie' }]])
      } else H.me.joue([[0, PLONGE, 26]], { fin: 0.34 }), son.semelle?.(0.8, 1)
    }
    if (L.age > 34 && S.mode === 'main') cible.force = 0, prise(a)
  }

  // ---- what the harbour sends -----------------------------------------------------------------
  // Planted beside the gate: it is seen from everywhere, and the wind comes from there.
  const VOILE = { x: 12.7, z: 145.4, y: 0, yaw: 2.3 }
  let lien = null, filet = null, voile = null, prochain = 0, monteVoile = null, leve = -1
  // `la`: they were here before the last fall, and do not introduce themselves again.
  function aide(la = false) {
    renfort = 1, (run.renfort_passe = 1)
    const montre = (shots) => { range(), t.plan(shots, () => { sauf = 2.4, prochaine = 2 }, { noir: 0.2 }) }
    if (brume === 'quai') {
      // Twelve lanterns, one after the other, all around: Kiri has come to have a look.
      const L = foule.filter((g) => g.j < 3).map((g) => ({ g, a: atan2(g.z - C.z, g.x - C.x) })).sort((a, c) => a.a - c.a), n = 12
      const allume = (i) => { const { g } = L[floor(((i + 0.5) * L.length) / n)]; t.lampes.pose({ sorte: RONDE, x: g.x * 0.95 + C.x * 0.05, y: t.sol(g.x, g.z) + 2.05, z: g.z * 0.95 + C.z * 0.05, taille: 1, feu: 0, force: 1 }).but = 1, la || son.allume?.(3 + i * 0.6) }
      const tend = () => { lien = chaine(t, { x: -14.4, z: 158.6 }, { x: 3.6, z: 171.6 }), la || son.clef?.() }
      B.vue = 14, B.reste = 0.22
      if (la) { for (let i = 0; i < n; i++) allume(i); return tend() }
      return montre([
        { de: [-1.5, 4.6, 180.5], vers: [-5, 1.2, 163], de2: [-2.4, 3.9, 178.8], fov: 54, s: 5, quand: Array.from({ length: n }, (_, i) => [0.25 + 0.14 * i, () => allume(i)]), dit: [[0.4, 'osen', 'Ici Osen, je passe à droite ! À gauche, c’est les miens, je les entends respirer !', { mood: 'joie' }]] },
        { de: [-15.9, 1.25, 161.6], vers: [-8, 0.55, 163.4], de2: [-15.5, 1.05, 160.9], fov: 44, s: 4.8, quand: [[0.5, tend], [1.5, () => (lien.but = 0)], [2.6, () => ((lien.but = 0.34), son.clef?.())]], dit: [[0.6, 'gennai', 'Chaîne baissée pour les blessés. C’est au règlement. Je l’ai ajouté ce matin.', { mood: 'peine' }]] },
      ])
    }
    if (brume === 'large') {
      filet = nasse(t), prochain = 3
      const v = VOILE, hisse = (k) => { const g = voile?.g ?? voile; g && (g.position.set(v.x, t.sol(v.x, v.z) + v.y, v.z), g.scale.y = max(0.03, k)) }
      if (vu) voile = grandeVoile(ctx.root, mat), (voile.g ?? voile).rotation.set(0, v.yaw, 0), hisse(la ? 1 : 0)
      const ouvre = () => { B.couloir = 1, B.large = 4.6 }
      if (la) return ouvre()
      monteVoile = hisse
      return montre([
        { de: [-3.6, 1.4, 162.4], vers: [9.4, 2.4, 148.6], vers2: [10.8, 7.2, 147.2], de2: [-4.2, 1.4, 163], fov: 52, s: 6.4, quand: [[0.4, () => ((leve = 0), son.corde?.(1))], [2.4, () => (ouvre(), son.toile?.(1.2))]], dit: [[1.1, 'compas', 'Par tous les turbots, on n’y voit pas à une brasse ! Envoyez la toile ! Et repêchez-moi ça des deux bords !', { mood: 'ruse' }]] },
      ])
    }
    // Nobody lit anything for us. There is a voice, all the same, and it is never wrong.
    if (!la) t.dis([['osen', 'Ici Osen ! Je n’y suis pas ! Passez à droite quand même !', { mood: 'joie' }], ['takeru', 'Elle est où ?', { mood: 'doute' }], ['kaede', 'Pas là. Elle vient de le dire.']])
  }
  const pris = []
  function secours(dt) {
    if (leve >= 0 && leve < 1) leve = min(1, leve + dt / 3.2), monteVoile?.(leve * leve * (3 - 2 * leve))
    if (t.film) return
    if (lien) {
      // It lies down for us, for whoever limps, and for nobody else.
      lien.but = nous.some((o) => lien.cote(o.x, o.z) && lien.loin(o.x, o.z) < 1.5) ? 0 : 0.34
      for (const g of eux) {
        const c = lien.cote(g.x, g.z)
        if (g.actif && g.sol <= 0 && g.f.shown !== false && c && g.cote && c !== g.cote && lien.haut > 0.2) chute(g, 1.7), (lien.choc = 1), son.clef?.()
        g.cote = c
      }
    }
    if (filet) {
      const p = filet.position
      if (filet.etat) {
        filet.q += dt
        const q = filet.q
        if (q < 0.55) p.y = t.sol(p.x, p.z) + 15 * (1 - (q / 0.55) ** 2)
        else {
          if (!filet.pris_) {
            filet.pris_ = true, son.toile?.(1), t.secoue(0.2)
            for (const g of eux) if (g.actif && loin(g, p) < 2.6) pris.push(g), (g.actif = false), joue(g, 'assis', { fade: 0.1 }), (g.sol = 5)
            if (pris.length) t.dis([t.pioche('passe.filet', FILET) ?? ['compas', 'Et deux de plus ! Séchez-les !']])
          }
          if (q > 1.2) { p.y += 5 * dt * min(1, (q - 1.2) * 2); for (const [i, g] of pris.entries()) (g.x += (p.x + 0.7 * sin(i * 2.1) - g.x) * pas(3, dt)), (g.z += (p.z + 0.7 * cos(i * 2.1) - g.z) * pas(3, dt)), (g.f.saut = max(0, p.y - t.sol(p.x, p.z))) }
        }
        if (q > 3.6) { filet.etat = 0, filet.visible = false; for (const g of pris) (g.f.saut = 0), (g.x = g.chez.x), (g.z = g.chez.z), (g.sol = 0), (g.geste = ''), b.pose(g.f); pris.length = 0 }
      } else if ((prochain -= dt) < 0 && etape === 'jeu') {
        // Just before they arrive: a net is only funny at the last moment.
        const g = S.qui && eux.filter((g) => g.actif && g.f.shown !== false && loin(g, S.qui) > 2.9 && loin(g, S.qui) < 7).sort((a, c) => loin(a, S.qui) - loin(c, S.qui))[0]
        if (g) prochain = 14, Object.assign(filet, { etat: 1, q: 0, pris_: false, visible: true }), p.set(g.x + 2 * sin(g.f.yaw + PI), 15, g.z + 2 * cos(g.f.yaw + PI))
      }
    }
  }

  // ---- ten planks --------------------------------------------------------------------------------
  function cloue(dt) {
    if (!(notre() && (S.mode === 'main' || S.mode === 'vol'))) return
    garde += dt
    if ((marteau -= dt) < 0) {
      marteau = garde > TEMPS - 2 ? 0.27 : 0.56
      const d = 7 + 0.35 * hypot(H.x, H.z - 139)
      droite(faites) ? son.metier?.('maillet', pan(0), d, 1) : son.toc(d * 0.8)
    }
    if (garde < TEMPS) return
    garde = 0
    const i = faites++, bien = droite(i)
    P.cloue(i, bien)
    run.passe = faites, (run.droites = (run.droites ?? 0) + (bien ? 1 : 0)), (run.tordues = (run.tordues ?? 0) + (bien ? 0 : 1))
    son.bois(5, 1.1), bien || son.craque?.(0.25, 6)
    if (faites < PLANCHES && !t.parle) { const l = CLOUS[i]; l && t.dis(l) }
    if (faites >= PLANCHES) termine()
  }

  // ---- everybody out of breath ---------------------------------------------------------------------
  function termine() {
    range()
    suite('fini')
    t.foule(0.05)
    rond.force = cible.force = 0
    son.bois(2, 1.4), son.marmite?.(150, 1.6, 0.4)
    t.lampes.pose({ x: -6.4, y: t.sol(-6.4, 164.4) + 2.3, z: 164.4, taille: 0.001, feu: 1, force: 1.3, rang: 0 }), t.lampes.pose({ x: 3.6, y: t.sol(3.6, 145.4) + 3.4, z: 145.4, taille: 0.001, feu: 1, force: 1.2, rang: 0 })
    eux.forEach((g, i) => t.apres(0.12 * i, () => { g.f.shown = true, joue(g, i % 4 === 1 ? 'couche' : 'assis', { fade: 0.4 }) }))
    for (const g of foule) if (h() < 0.5) t.apres(1.2 * h(), () => army.play(g.f, 'assis', { fade: 0.4, at: h() }))
    t.plan([
      { de: [-9.5, 1.5, 166.8], vers: [-4, 0.9, 161.5], de2: [-8.9, 1.4, 166.3], fov: 40, s: 9.6, vide: 1.6, quand: [[0, () => {
        const pose_ = (o, x, z, yaw, p) => { Object.assign(o, { x, z, yaw, v: 0, vx: 0, vz: 0 }), o.me.place(x, z, yaw).tient(p, { vite: 9, sec: true }) }
        pose_(H, -4.6, 161.4, 2.5, PANTE), pose_(TK, -3.2, 160.9, 2.9, PANTE), pose_(KA, -5.4, 160.2, 2.4, DEBOUT), pose_(RI, -2.2, 162, 2.2, PANTE)
        for (const o of nous) o.me.regarde(null)
        Object.assign(S, { mode: 'main', qui: KA, but: null, sort: null })
      }], [3.6, () => KA.me.tient(LIT, { vite: 7 })], [0.6, () => son.haleine?.(1)], [2.2, () => son.haleine?.(0.8)]], dit: [[1, 'takeru', 'Dix planches. On a fait courir cinq armées pour dix planches.', { mood: 'épuisé' }], [6.2, 'kaede', 'Il manque ma chaussette.', { mood: 'doute' }]].map((l) => (l[1] === 'kaede' && prises < 2 ? [6.2, 'kaede', prises ? 'Elle est vraiment vide, maintenant.' : 'Personne n’a touché à mon goûter.', { mood: 'ruse' }] : l)) },
      { de: [1.6, 1.7, 151], vers: [HX.x, 4.3, HX.z], de2: [2.2, 1.9, 149.6], fov: 32, s: 7.4, quand: [[0, () => HE.regarde({ x: 0, y: 1, z: 160 })], [4.3, () => HE.tient(TOMBE, { vite: 8 })], [4.75, tombe]], dit: [[0.4, 'heita', 'Fin du match ! Cinq armées, une sacoche, dix planches ! Et les noms des joueurs, attendez, je les ai…', { mood: 'joie' }]] },
      { de: [1, 0.3, 141.35], vers: [1.85, 0.28, 143.4], de2: [0.7, 0.85, 140.2], vers2: [1.8, 0.75, 143.4], fov: 44, s: 7, vide: 1.15, quand: [[0, () => { for (const g of foule) { const d = hypot(g.x - PAGE.x, g.z - PAGE.z); if (d < 9) g.f.yaw = atan2(-(PAGE.x - g.x), -(PAGE.z - g.z)); if (d < 3.8 && g.f.kit === 'libre') t.apres(0.5 + 0.8 * h(), () => army.play(g.f, 'cherche', { fade: 0.35 })) } }], [1.7, accourent], [3.8, () => t.foule(0.5)]], dit: [[0.7, 'Une voix', 'Ça vient de tomber de la porte.'], [4, 'Trois cents voix', 'La page !', { mood: 'joie' }]] },
    ], () => { fini = true, (run.passe = undefined), delete run.renfort_passe }, { noir: 0.25 })
  }
  // On the paving of the gate: in the grass, nobody could see it land.
  const PAGE = { x: 1.7, z: 142.55 }
  // And then everybody wants to be the one who picks it up.
  let ruee = null
  function accourent() {
    const L = foule.filter((g) => g.f.kit === 'libre').sort((a, c) => hypot(a.f.p.x - PAGE.x, a.f.p.z - PAGE.z) - hypot(c.f.p.x - PAGE.x, c.f.p.z - PAGE.z)).slice(0, 22)
    // The nearest go furthest around, so that no two paths cross.
    ruee = L.sort((a, c) => a.f.p.x - c.f.p.x).map((g, i) => { const r = i % 2 ? 2.05 : 1.2, a = (i / (L.length - 1) - 0.5) * 2.7; return { g, x: PAGE.x + r * sin(a), z: PAGE.z + r * cos(a), part: 0.05 + 0.5 * h(), v: 0, fait: 0 } })
    ruee.forEach((o) => (o.g.joie = 0))
    Object.assign(oeil, PAGE)
  }
  function ruee_(dt) {
    if (ruee) for (const o of ruee) {
      const { f } = o.g, dx = o.x - f.p.x, dz = o.z - f.p.z, d = hypot(dx, dz)
      if ((o.part -= dt) > 0 || o.fait === 2) continue
      if (d < 0.12) { o.fait = 2, f.v = 0, army.play(f, o.g.f.grain > 0.5 ? 'cherche' : 'regarde', { fade: 0.25 }), b.pose(f); continue }
      if (!o.fait) o.fait = 1, army.play(f, b.geste.course(f), { fade: 0.15, at: h() })
      o.v = min(o.v + 9 * dt, 4.6, 0.5 + 3 * d)
      const q = min(d, o.v * dt), cap = d < 0.7 ? atan2(-(PAGE.x - f.p.x), -(PAGE.z - f.p.z)) : atan2(-dx, -dz)
      f.p.x += (dx / d) * q, f.p.z += (dz / d) * q, (f.v = o.v), army.advance(f, 0, q), (f.yaw += wrap(cap - f.yaw) * pas(8, dt)), b.pose(f)
    }
  }
  let vol = null
  function tombe() {
    if (!vu) return
    const p = HE.os('d', new Vector3())
    livre.removeFromParent()
    ctx.root.add(livre)
    livre.position.copy(p)
    vol = { x: p.x, y: p.y, z: p.z, vx: (PAGE.x - p.x) / 1.1, vz: (PAGE.z - p.z) / 1.1, t: 0 }
    son.papier?.(3)
  }
  function livre_(dt) {
    if (!vol || vol.t >= 1.1) return
    vol.t = min(1.1, vol.t + dt)
    const k = vol.t / 1.1, y1 = t.sol(PAGE.x, PAGE.z) + 0.05
    livre.position.set(vol.x + vol.vx * vol.t, mix(vol.y, y1, k * k) + 0.5 * sin(k * PI), vol.z + vol.vz * vol.t)
    livre.rotation.set(7 * (1 - k), 0.5 + 2 * k, 3 * (1 - k))
    if (vol.t >= 1.1) son.toc(3), t.dust.souffle(PAGE.x, y1, PAGE.z, { n: 3, r: 0.2, size: 0.3, life: 0.7, alpha: 0.25, colour: 0xc9bb98 })
  }
  t.props.add({ update() {}, clear() { livre.removeFromParent(), livre.traverse((o) => o.geometry?.dispose()) } })

  // ---- film C: the hook ---------------------------------------------------------------------------------
  const croc = gaffe(t), G = { z: 142, yaw: 0, y: 1.5, sac: false }
  croc.visible = false
  // It can only go in and out of the slit, and look left and right from there.
  const bec = () => { const l = PORTE_Z - G.z; return { x: -l * sin(G.yaw), z: PORTE_Z - l * cos(G.yaw) } }
  let vers = null
  function hameconne(dt) {
    if (!croc.visible) return
    if (vers) G.z += (vers.z - G.z) * pas(vers.v ?? 5, dt), (G.yaw += (vers.yaw - G.yaw) * pas(vers.v ?? 5, dt)), (G.y += ((vers.y ?? 1.5) - G.y) * pas(5, dt))
    const p = bec()
    croc.position.set(p.x, t.sol(0, 137) + G.y + 0.012 * sin(temps * 9), p.z), croc.rotation.set(0.02 * sin(temps * 6), G.yaw, 0)
    if (G.sac) Object.assign(S, { x: p.x, y: t.sol(0, 137) + G.y - 0.58, z: p.z - 0.04, yaw: G.yaw + 0.3 * sin(temps * 5) })
  }
  function filmC() {
    const la = (o, x, z, yaw, p = DEBOUT) => { Object.assign(o, { x, z, yaw, v: 0 }), o.me.place(x, z, yaw).tient(p, { vite: 9, sec: true }) }
    la(KA, 0.95, 135.7, NORD + 0.25, LIT), la(H, -2.3, 134.2, NORD - 0.6), la(TK, 2.5, 134.6, NORD + 0.9), la(RI, 3.4, 133.2, NORD + 1.2)
    GE.place(-1.05, 136.35, NORD - 0.15).tient(LIT, { sec: true }), OS.place(0.35, 141.7, SUD)
    Object.assign(S, { mode: 'pose', x: 1.12, y: t.sol(1, 135.7) + 0.72, z: 135.95, yaw: 0.6, qui: null })
    croc.visible = true
    B.but = 0.5
    const ici = [t.lampes.pose({ x: 1.4, y: 2.1, z: 133.4, taille: 0.001, feu: 0.9, force: 1 }), t.lampes.pose({ x: -0.9, y: 2, z: 144.6, taille: 0.001, feu: 0, force: 1.1 })]
    t.foule(0.3)
    const demain = sien === 'demain' ? [[5.1, 'takeru', 'On en reparle demain.', { mood: 'ruse' }]] : []
    t.plan([
      { de: [1.9, 1.55, 131.5], vers: [-0.05, 1.22, 136.6], de2: [1.6, 1.5, 132], fov: 38, s: 9.4, quand: [
        [0.5, () => (vers = { z: 136.9, yaw: 0, v: 4 })], [1.5, () => { vers = { z: 136.2, yaw: 0.42, v: 6, y: 1.52 }, son.metier?.('ferre', 0, 3) }], [2.4, () => son.toc(2)], [2.75, () => son.toc(2)],
        [4.6, () => (vers = { z: 137.4, yaw: 0, v: 5 })], [5.4, () => (vers = { z: 135.95, yaw: -0.43, v: 5, y: 1.3 })], [6.4, () => { G.sac = true, son.metier?.('ferre', 0, 2), (vers = { z: 136.2, yaw: -0.3, v: 6, y: 1.5 }) }], [7.1, () => { vers = { z: 142.6, yaw: 0, v: 3 }, KA.me.tient(DEBOUT, { vite: 14 }).regarde({ x: 0, y: 1.3, z: 138 }), (KA.yaw = 2.7) }],
      ], dit: [[2.9, 'genjiro', 'Un instant. Je compte.'], [7.5, 'kaede', 'Ma sacoche !', { mood: 'peur' }]] },
      { de: [1.35, 1.35, 145.4], vers: [0.2, 1.62, 141.6], de2: [1, 1.3, 144.9], fov: 38, quand: [[0, () => { ici[1].but = 1, (croc.visible = false), (G.sac = false), Object.assign(S, { mode: 'main', qui: { me: OS, x: OS.x, z: OS.z, yaw: SUD, haut: true } }), OS.tient(BRANDIT, { vite: 10, sec: true }), (OS.humeur = 'joie') }]], s: 3.7, dit: [[0.4, 'oshima', 'Oshima, hanche gauche, et une sacoche !', { mood: 'joie' }]] },
      // What she sees: everybody.
      { de: [1.5, 2.15, 139.7], vers: [-1.4, 1.75, 150], de2: [1.2, 2.35, 139.5], fov: 46, s: 3.4, vide: 0.4, quand: [[0.5, () => t.foule(0.7)], [0.7, () => { for (const g of foule) if (g.f.kit === 'libre' && h() < 0.8) t.apres(0.5 * h(), () => (g.joie = 2 + h(), army.play(g.f, 'acclame', { fade: 0.16, at: h() }))) }]], dit: [[0.7, 'Trois cents voix', 'La page !', { mood: 'joie' }]] },
      { de: [-0.75, 1.5, 132.4], vers: [-0.55, 1.42, 135.2], de2: [-0.7, 1.5, 132.7], fov: 36, s: 7.9, quand: [[0, () => { t.foule(0.25), la(KA, 0.2, 135.2, PI / 2 - 0.35), la(H, -1.35, 135.1, -PI / 2 + 0.35), KA.me.regarde({ x: -1.35, y: 1.5, z: 135.1 }), H.me.regarde({ x: 0.2, y: 1.5, z: 135.2 }), GE.montre(false) }], [5, () => (KA.me.humeur = 'ruse')]], dit: [[0.6, 'kaede', 'Elle est vide.'], [2.8, 'hero', 'Ils ne le savent pas.'], [5.1, 'kaede', 'Non.', { mood: 'ruse' }], ...demain.map((l) => [6.1, ...l.slice(1)])] },
      { de: [-3.4, 1.5, 146.6], vers: [0.3, 1.25, 141], de2: [-3, 1.5, 146.1], fov: 38, s: 13.6, quand: [
        [0, () => { P.ouvert = 0.16, la(TK, 1.5, 140.6, SUD + 0.7), la(RI, -0.2, 139.6, SUD), la(KA, 0.3, 137.6, SUD), la(H, -0.4, 136.4, SUD), TK.me.regarde(S), OS.tient(DEBOUT, { vite: 6 }).regarde({ x: 1.5, y: 1.6, z: 140.6 }) }],
        [0.5, () => TK.me.joue([[0, PLONGE, 18]], { fin: 0.5 })], [0.85, () => { Object.assign(S, { mode: 'main', qui: TK }), son.bruit?.('claque', 0, 3) }],
        [4.9, () => { for (const [o, x, z] of [[RI, -1.9, 142.4], [KA, 2.8, 144.2], [H, 0.3, 143.1]]) o.va_ = { x, z } }], [7.4, () => (lance(TK, H))], [8.3, () => { P.ouvert = 0, son.bois(2, 1.2), t.secoue(0.3) }],
      ], dit: [[1, 'takeru', 'Pardon, madame. C’est à elle.'], [4.2, 'oshima', 'Prends, mon petit. Je voulais voir si ça mordait.', { mood: 'joie' }], [8.7, 'genjiro', 'Dix planches ! Tenez-moi ça le temps que le boulanger apprenne à clouer !']] },
    ], () => {
      for (const l of ici) l.clear()
      croc.visible = false
      P.ouvert = 0
      B.but = 1
      Object.assign(S, { mode: 'main', qui: H })
      for (const [o, x, z] of [[H, -3.5, 163], [TK, 4.4, 163.4], [RI, -12.2, 164], [KA, -4.6, 156.6]]) la(o, x, z, SUD), (o.va_ = null)
      run.passe = 0
      suite('jeu')
      t.foule(0.4)
    }, { noir: 0.3 })
  }

  // ---- what they say while running ---------------------------------------------------------------------
  function appelle(a) {
    if (t.parle || (cri -= 1) > 0) return
    cri = 3
    const l = t.pioche('passe.a.' + a.id, RECU[a.id])
    if (l) t.dis([[a.id, ...[].concat(l)]])
  }

  // ---- the picture --------------------------------------------------------------------------------------
  const F = { x: H.x, z: H.z, h: 6.7, d: 10.6 }
  function vue(dt) {
    const loinS = etape === 'prise' ? 1 : etape === 'leur' ? 0.5 : S.qui === H ? 0 : 0.34, k = pas(etape === 'prise' ? 3 : 4.2, dt)
    F.x += (mix(H.x, S.x, loinS) - F.x) * k, F.z += (mix(H.z, S.z, loinS) - F.z) * k
    F.h += ((etape === 'leur' ? 8 : etape === 'vide' ? 9.5 : etape === 'prise' ? 3.1 : 6.7) - F.h) * pas(2.4, dt), F.d += ((etape === 'prise' ? 5.6 : 10.6) - F.d) * pas(2.4, dt)
    const x = clamp(F.x, C.x - RX + 5, C.x + RX - 5), y = t.sol(C.x, C.z)
    return { from: { x: x * 0.94 + C.x * 0.06, y: y + F.h, z: min(F.z + F.d, 186.5) }, to: { x, y: y + 1.1, z: F.z - 0.226 * F.d }, fov: 50 }
  }

  t.foule(0.4)
  if (run.renfort_passe) aide(true)
  if (etape === 'film') filmC()
  else GE.montre(false), OS.montre(false)
  return {
    get etat() { return { passe: true, filet, lien, B, S_: S, etape, H, S, amis, eux, equipes, leur: L, faites, prises, choisi, menace, garde, jeu, renfort, C, bord } },
    update(dt, time, i) {
      temps += dt, age += dt
      if (fini) return { done: true, hold: true, view: vue(dt) }
      for (const o of nous) if (o.va_ && t.film) { const dx = o.va_.x - o.x, dz = o.va_.z - o.z, l = hypot(dx, dz), q = min(l, 3.4 * dt); if (l > 0.05) o.x += (dx / l) * q, o.z += (dz / l) * q, (o.v = 3.4), (o.yaw = atan2(-dx, -dz)), o.me.tient(COURT); else o.v = 0 }
      if (!t.film) {
        if (etape === 'jeu') jeu += dt, sauf -= dt
        pousse_(H, etape === 'prise' || etape === 'vide' ? 0 : i.x, etape === 'prise' || etape === 'vide' ? 0 : -i.y, S.qui === H ? PORTEUR : COURSE, dt)
        lancent(dt), ecarte()
        equipiers(dt)
        if (etape === 'jeu') {
          choisi = S.mode === 'main' && S.qui === H ? vise(i) : null
          if (i.pressed && S.mode === 'main') {
            if (S.qui === H) {
              lance(H, choisi)
              // The first pass after a while finds somebody who did not mean to be there.
              if (jeu > SURPRISE && !run.ensemble) vole()
            } else if (notre()) H.me.joue([[0, APPEL, 24]], { fin: 0.35 }), appel('hero', ['À moi !', 'Ici !', 'Je suis là !'][floor(h() * 3)]), lance(S.qui, H)
          }
          if (etape === 'jeu') {
            cloue(dt)
            if (etape === 'jeu' && !renfort && jeu > RENFORT && !t.parle && equipes[3].etat !== 'chasse') aide(), prochaine = max(prochaine, 4)
          }
          const a = choisi ?? (S.mode === 'vol' && notre() ? S.qui : S.mode === 'main' && S.qui !== H && notre() ? H : null)
          rond.force += ((a && etape === 'jeu' ? 0.85 : 0) - rond.force) * pas(14, dt)
          if (a) rond.move(a.x, a.z), (rond.value = a === choisi ? 1 : S.mode === 'vol' ? clamp(S.k) : 0.999)
        } else if (etape === 'leur') rond.force = 0, leur(dt, i)
        else if (etape === 'prise') rond.force = 0, prise_(dt)
        else if (etape === 'vide') partent(dt)
        if ((silence += dt) > 0.3) silence = 0, t.pose(H.x, H.z, H.yaw)
      }
      secours(dt), suis(dt), hameconne(dt), livre_(dt), ruee_(dt), fente(dt), public_(dt)
      oeil.x = S.x, oeil.z = S.z
      B.ou = notre() && S.mode !== 'main' ? H : { x: mix(H.x, S.x, 0.3), z: mix(H.z, S.z, 0.3) }
      if (t.film) return {}
      if (etape === 'vide' && age > 7.5 && !t.parle) return { failed: 'La sacoche était vide. Cinq armées déçues se sont souvenues qu’il y avait une porte.', hold: true, view: vue(dt) }
      const u = t.ui.etat
      u.touche = etape === 'leur' ? { text: loin(H, S.qui) < 2.5 && L.n > 1 && (S.mode === 'main' || S.k > 0.5) ? 'Arrache-la' : 'Cours dessous', garde: false }
        : etape !== 'jeu' || S.mode !== 'main' ? null : S.qui === H ? { text: 'Passe à ' + { takeru: 'Takeru', rino: 'Rinô', kaede: 'Kaede' }[choisi?.id ?? 'kaede'], garde: false } : { text: 'Appelle la sacoche', garde: false }
      u.troupe = [{ nom: 'Planches', nombre: faites + ' sur ' + PLANCHES, valeur: (faites + min(1, garde / TEMPS)) / PLANCHES }, { nom: 'Ils y croient encore', nombre: ['oui', 'presque', 'à peine', 'non'][min(3, prises)], valeur: 1 - prises / PRISES, bas: prises >= PRISES - 1 }]
      return { hold: true, view: vue(dt) }
    },
    clear() { if (voile) { const g = voile.g ?? voile; g.removeFromParent?.(), g.traverse?.((o) => o.geometry?.dispose()) } },
  }
})

const ANNONCE = [(s) => 'Coin de la porte, à ' + s + ' !', (s) => 'Je passe à ' + s + ' ! Attention devant !', (s) => 'Embuscade ! À ' + s + ' !', (s) => 'Trois personnes, à ' + s + ' ! On arrive !']
const OSEN = [(s) => 'Ici Osen ! Ils sont trois à ' + s + ', et il y en a un qui a le hoquet !', (s) => 'À ' + s + ' ! Je n’y suis toujours pas, mais c’est à ' + s + ' !', (s) => 'Ici Osen ! Côté ' + s + ' ! Je le dirais bien moins fort, je ne sais pas faire !']
const REGLES = [
  [[['heita', 'Tanpopo sort les disques ! Dans la lumière, on court deux fois moins vite. C’est écrit nulle part, je viens de le voir !']], [['rino', 'Encore leur lampe. Reste pas dedans, on dirait une nappe.']]],
  [[['heita', 'Gorota arrive ! Trois pas, un arrêt ! Ils attendent celui qui tousse. Passez pendant qu’il tousse !']], [['Isokichi', 'Prends ton temps, Saburô. Elle ne va pas s’envoler, cette sacoche.']]],
  [[['heita', 'Tsuruji n’envoie qu’une personne ! Elle salue d’abord ! Après, je n’ai pas eu le temps d’écrire !']], [['densuke', 'Saluez plus bas. On nous regarde.']]],
  [[['heita', 'Onami a disparu ! Je les avais, et je ne les ai plus !', { mood: 'peur' }]]],
  [[['heita', 'Kikue ferme les parapluies autour ! Il reste une porte, et elle tourne ! Ou alors, lancez par-dessus !']], [['daigen', 'Nous serrons. Pardon. Dites-nous si nous serrons trop.', { mood: 'peine' }]]],
]
const EMBUSCADE = [[['takeru', 'Ils tendent une embuscade, et ils préviennent ?', { mood: 'doute' }], ['kaede', 'C’est très aimable.']]]
const PRISE = [
  [['gonza', 'Il y a un goûter.', { mood: 'doute' }], ['Isokichi', 'Rendez-lui. C’est son goûter.']],
  [['Une dame de Kikue', 'Une chaussette.', { mood: 'doute' }], ['densuke', 'Une seule ?'], ['Une dame de Kikue', 'Rendez-la-lui. L’autre doit s’inquiéter.']],
]
const NOM = [['Une voix', 'C’est écrit « Takeru », au dos !'], ['Trois cents voix', 'Takeru !', { mood: 'joie' }], ['takeru', 'Présent. Je ne pensais pas que ça porterait aussi loin.', { mood: 'peur' }]]
const VIDE = [['gonza', 'Il n’y a plus rien. J’ai retourné la doublure.', { mood: 'peine' }], ['Une voix', 'Alors la page est restée derrière la porte.'], ['Trois cents voix', 'Ah.']]
const ENSEMBLE = [['Une dame de Kikue', 'Je l’ai ! Je l’ai ? Prenez-la, prenez-la !', { mood: 'peur' }], ['heita', 'Kikue pour Tanpopo ! Tanpopo pour Tsuruji ! Attendez. Ils jouent ensemble. Personne ne leur dit !']]
const RENDS = { takeru: ['Reprends-la, j’en ai trois sur le dos !', 'Elle est à toi !'], rino: ['Tiens. J’ai fait ma part.', 'Attrape.'], kaede: ['Reprends-la, je n’ai plus de souffle !', 'À toi ! Doucement !'] }
const RECU = {
  takeru: ['Je l’ai ! Je cours où ?', ['Trois cents personnes me regardent. Trois cents.', { mood: 'peur' }], 'Encore ! Par ici !'],
  rino: ['Je l’ai. Elle pèse rien, votre secret.', 'Poussez-vous, je soigne personne avec les mains prises.', ['Vous savez que je déteste le sport ?', { mood: 'ruse' }]],
  kaede: ['Attention, c’est fragile ! C’est une très vieille sacoche !', ['Ne la lancez pas par la bretelle, je l’ai recousue deux fois.', { mood: 'colère' }], ['Ils ont l’air contents. Je ne m’y attendais pas.', { mood: 'joie' }]],
}
const CLOUS = [
  [['genjiro', 'Une !']],
  [['genjiro', 'Deux ! Celle du boulanger a rebondi !']],
  [['Le boulanger', 'C’est le mur qui penche !'], ['genjiro', 'Trois !']],
  [['genjiro', 'Quatre ! Il a planté le clou par la tête !']],
  [['genjiro', 'La moitié ! Tenez bon, il commence à les mettre dans le bois !']],
  [['Le boulanger', 'Elle est droite, celle-là !'], ['genjiro', 'Elle est droite en biais. Six !']],
  [['genjiro', 'Sept ! Qui a mis de la farine sur mes clous ?']],
  [['genjiro', 'Huit !']],
  [['genjiro', 'Neuf ! Encore une, et on dort !']],
]
const FILET = [['compas', 'Trois d’un coup ! On les rend par-derrière, secs et comptés !', { mood: 'ruse' }], ['Une voix', 'On voit très bien, d’ici.', { mood: 'joie' }]]
