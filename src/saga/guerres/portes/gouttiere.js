import { Group, Vector3 } from 'three'
import { Batch, CLOTH, LIGHT, V, array } from '../../../geo.js'
import { MINEUR, RONDE } from '../armee/lanternes.js'
import { belier } from '../armee/siege.js'
import { DEBOUT, double, pose } from '../double.js'
import { acte } from '../theatre.js'
import { visages } from '../visages.js'
import { EST, NORD, OUEST, SUD, choix, fait, habitant, monte } from './lieu.js'
import { BOUT, COUCHE, FILET, LEAN, PAN, PIED, PORTEURS, amarres, barreau, butee, echelles, filet, planche } from './muraille.js'
import { gant } from './objets.js'
import { nous } from './nous.js'

// « Le mur est complet ». Ladders hook the gutter, six people on each, and the
// gutter is full of grease. One pushes: the whole ladder leaves with everybody,
// touches the next one, takes it along, and at the end tips six people after six
// people into a net of petals. Nobody had thought of what happens up there: whoever
// arrives salutes, looks around, and sits down on the ridge.
//
// Every ladder has a speed and a place; everybody is on a rung, on a tile, in the
// air or in the net. Waves only say where a ladder hooks, never how it ends.
const { min, max, abs, sin, cos, hypot, atan2, exp, sqrt, PI } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), wrap = (a) => atan2(sin(a), cos(a)), pas = (k, dt) => 1 - exp(-k * dt), mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k)
const ECART = 1.72, PARC = 173, PLEIN = 24, MAIN = 0.72, HAUT = 13.12, VERS = 5.4, FREIN = 3.6
const RANGS = [30, 25, 20, 15, 10, 5].map(barreau)
const VAGUES = [[-36], [-34, -41, -47], [-33, -38, -43, -48, -52]]
const RENFORT = { avant: [-44, -48, -51, -52.6], apres: [-36, -41, -46, -51], seul: [-35, -40, -45, -50] }
// The roof, from the plank to the far side of the ridge.
const toit = (z) => (z >= 147 ? PAN.y : z >= PAN.faite ? PAN.tuile(z) : PAN.tuile(PAN.faite) - 0.44 * (PAN.faite - z))
const PLACES = Array.from({ length: 26 }, (_, i) => ({ x: -27.2 - 1.05 * i, z: 145.42, y: 13.6, a: null }))

// ---- bodies -----------------------------------------------------------------
const COURT = pose(DEBOUT, { hanches: [0, 0.05, 0, -0.06, 0, 0], torse: [-0.14, 0, 0], tete: [0.12, 0, 0], g: [-0.3, 0.1, -0.2, -0.7, -0.4, 0.5, 0, 0.1, 0.7], d: [0.3, 0.1, -0.2, 0.7, -0.4, 0.5, 0, 0.1, 0.7], jambes: 0, bras: 0.3 })
const POUSSE = pose(DEBOUT, { hanches: [0, 0.16, -0.06, -0.2, -0.12, 0], torse: [-0.24, -0.16, 0], tete: [0.34, 0.1, 0], g: [-0.12, 0.42, -0.5, -0.8, -0.6, 0.2, 0, -0.8, 0.5], d: [0.24, 0.3, -0.46, 0.8, -0.7, 0.2, 0, -0.8, 0.5], pg: [-0.13, 0, -0.34, 0.15, 0], pd: [0.14, 0.02, 0.44, -0.15, -0.6], jambes: 1 })
const ASSIS = pose(DEBOUT, { hanches: [0, 0.36, 0.05, 0.05, 0, 0], torse: [-0.1, 0, 0], tete: [0.02, 0, 0], g: [-0.16, -0.02, -0.34, -0.8, -0.5, 0.4, 0, 0.4, 0.3], d: [0.16, -0.02, -0.34, 0.8, -0.5, 0.4, 0, 0.4, 0.3], pg: [-0.13, -0.16, -0.44, 0.14, 0.2], pd: [0.14, -0.16, -0.4, -0.14, 0.2], jambes: 1 })
const GAUCHE = pose(DEBOUT, { torse: [0.02, 0.05, 0.03], tete: [0.12, 0, 0], g: [-0.26, 0.96, -0.12, -1, 0.2, 0.1, 0, 0, 0], d: [0.27, -0.08, -0.06, 0.5, -0.3, 0.7, 0, 0.12, 0.3], jambes: 0.6 })
const MONTRE = pose(DEBOUT, { hanches: [0, 0.04, 0, -0.03, 0.14, 0], torse: [-0.02, 0.14, 0], d: [0.34, 0.34, -0.42, 0.8, -0.6, 0.2, 0.3, 0, 0.1], jambes: 0.6 })
const ETALE = pose(DEBOUT, { hanches: [0, 0.4, 0.06, -0.3, 0, 0], torse: [-0.35, 0.1, 0], tete: [0.24, 0, 0], g: [-0.2, 0.06, -0.34, -0.8, -0.5, 0.3, 0, 0.3, 0.6], d: [0.2, -0.16, -0.5, 0.8, -0.5, 0.3, 0, 0.3, 0.8], pg: [-0.16, 0, -0.24, 0.1, 0], pd: [0.16, 0.05, 0.34, -0.2, -0.9], jambes: 1 })
const LANCE = pose(DEBOUT, { hanches: [0, 0.08, 0.02, -0.04, 0.3, 0], torse: [-0.06, 0.3, 0], tete: [0.04, -0.2, 0], g: [-0.2, 0.2, -0.4, -0.8, -0.5, 0.3, 0, 0, 0.9], d: [0.34, 0.56, 0.1, 0.8, -0.3, 0.4, 0, 0, 0.9], pg: [-0.18, 0, -0.26, 0.2, 0], pd: [0.18, 0, 0.28, -0.4, -0.2], jambes: 1 })

export default acte({ heure: 2, sur: 'Sur le rempart ouest', nom: 'Le mur est complet' }, (t, ctx) => {
  const { b, army, run, son, dust, vu } = t, h = t.hasard, cimes = choix(ctx, 'kumo') ?? 'seul', renfort = RENFORT[cimes] ? cimes : 'seul'
  monte(t, { ouverte: false, entailles: run.entailles ?? 24, mur: true })
  planche(t), butee(t)
  const N = filet(t), places = PLACES.map((p) => ({ ...p })), grive = fait(ctx, 'kiri.grive') ? 1 : 0
  const E = echelles(t, 8), patience = 1 - 0.12 * min(4, t.essai)
  let etape = 'jeu', temps = 0, age = 0, vague = run.gouttiere ?? 0, attente = vague ? 1.2 : 2.4, lancee = null, lent = 1, assis = 0, premier = !vague, dit = 0, cam = null, tombes = 0, versees = 0, fini = false, filme = null
  const reste = (v) => t.essai * 0.8 + (run.accueil === 'ordre' ? 4 : 0) + (v ? 1.6 : 0)

  // The old man left his lamps along the ridge; the florists hung theirs on the poles.
  for (const [i, x] of [-51.5, -41.5, -31].entries()) t.lampes.pose({ sorte: MINEUR, x, y: toit(145.12) + 0.02, z: 145.12, yaw: 0.6 * i, taille: 1.1, feu: 1, force: 1.5, rang: 0.35 })
  for (const [x, z] of [[FILET.x0 + 0.05, FILET.z1 + 0.1], [FILET.x1 - 0.05, FILET.z0 - 0.1]]) t.lampes.pose({ sorte: RONDE, x, y: 2.75, z, taille: 1.1, feu: 1, force: 1.7, rang: 0.4 })
  for (const x of [-46.6, -34.2]) t.lampes.pose({ sorte: MINEUR, x, y: 0, z: 165.5, taille: 1.2, feu: 1, force: 1.6, rang: 0.5 })

  // ---- a person, wherever they are ------------------------------------------
  const tous = [], p_ = {}, geste = (g, nom, o) => army.play(g.f, nom, { fade: 0.2, ...o })
  function pose_(g, x, y, z, sol = y) { const { f } = g; f.p.set(x, y, z), (f.gy = sol), (f.saut = y - sol) }
  const droit = (g) => (g.f.px = g.f.pz = 0)
  function personne(x, z) {
    const f = habitant(t, 2, x, z, NORD, { kit: 'libre' }), g = { f, etat: 'attend', x, z, E: null, l: 0, t: 0, dos: h() }
    Object.assign(f, { etat: 'scene', solide: false, fige: 1e9, gy: 0 })
    tous.push(g)
    return g
  }
  const tourne = (g, cap, dt, k = 9) => (g.f.yaw += wrap(cap - g.f.yaw) * pas(k, dt))
  // A step on the ground or on the tiles. Gives what is left to walk.
  function vers(g, x, z, v, dt, haut = null) {
    const { f } = g, dx = x - f.p.x, dz = z - f.p.z, d = hypot(dx, dz), q = min(d, v * dt)
    if (d > 1e-4) f.p.x += (dx / d) * q, f.p.z += (dz / d) * q
    const y = haut ? haut(f.p.z) : 0
    f.p.y = f.gy = y, f.saut = 0
    f.nz = haut && f.p.z < 147 ? 0.4 : 0, f.nx = 0
    if (d > 0.05) tourne(g, atan2(-dx, -dz), dt), geste(g, v > 2.25 ? 'courseLibre' : 'marcheLibre'), army.advance(f, 0, q)
    return d - q
  }

  // ---- on a ladder -----------------------------------------------------------
  function embarque(g, e, i, l = RANGS[i]) {
    Object.assign(g, { etat: 'monte', E: e, i, l, but: RANGS[i], vite: 0.92 + 0.16 * h() })
    g.f.yaw = NORD, g.f.nx = g.f.nz = 0
    e.gens.push(g)
    e.gens.sort((p, q) => q.l - p.l)
  }
  function surEchelle(g, dt) {
    const e = g.E, { f } = g, i = e.gens.indexOf(g), dessus = e.gens[i - 1], accroche = e.etat === 'accroche', file = accroche && abs(e.v) > 0.3
    let v = 0
    if (accroche && !file && !e.tenu && etape === 'jeu') v = g.vite * patience * (e.train ? 0.17 : e.t > 14 ? 0.37 : 0.2)
    else if (!accroche && g.l < g.but && e.etat === 'parc') v = 1.9
    if (dessus && g.l + v * dt > dessus.l - 1.3 || e.train === 1 && g.l > 10.45 - 1.3 * i) v = 0
    g.l += v * dt
    // Hands and feet are where the rungs are: the time of the gesture is the height.
    if (v) geste(g, 'grimpe', { speed: 0 }), (f.t = ((g.l / 0.67) % 1) * army.table.grimpe.frames)
    else if ((file && abs(e.v) > 1.4) || e.etat === 'verse') geste(g, 'passager', { speed: 0.8 + 0.4 * f.grain })
    else geste(g, 'agrippe', { speed: 0.8 + 0.4 * f.grain })
    const q = e.point(g.l, 0.36, 0, p_), a = e.axe()
    pose_(g, q.x, q.y - 0.09, q.z, 0)
    f.px = a.x, f.pz = a.z
    f.yaw = NORD
    if (accroche && g.l >= HAUT) arrive(g)
    // The first ones to go are the ones who are the highest.
    if (e.etat === 'verse' && e.phi > 0.36 + 0.11 * g.i) vole(g, e)
  }
  const quitte = (g) => { const e = g.E; if (e) e.gens.splice(e.gens.indexOf(g), 1); g.E = null }

  // ---- on the roof -------------------------------------------------------------
  function arrive(g) {
    const e = g.E
    quitte(g)
    droit(g)
    const s = places.filter((s) => !s.a).sort((p, q) => abs(p.x - e.x) - abs(q.x - e.x))[0] ?? places.at(-1)
    s.a = g
    Object.assign(g, { etat: 'saute', t: 0, s, de: { x: g.f.p.x, y: g.f.p.y, z: g.f.p.z }, a: { x: g.f.p.x + (h() < 0.5 ? -0.55 : 0.55), z: 147.36 } })
    if (!arrivees++) t.apres(2.6, () => t.dis([['Un grimpeur', 'Voilà. On y est. Et pour descendre ?'], ['takeru', 'Personne n’avait encore posé la question.', { mood: 'doute' }]]))
  }
  let arrivees = 0
  function surToit(g, dt) {
    const { f } = g
    g.t += dt
    if (g.etat === 'saute') {
      const k = min(1, g.t / 0.45), y = mix(g.de.y, PAN.y, k) + 0.9 * k * (1 - k)
      pose_(g, mix(g.de.x, g.a.x, k), y, mix(g.de.z, g.a.z, k), PAN.y)
      geste(g, 'envol')
      if (k === 1) g.etat = 'salue', (g.t = 0), army.play(f, 'salue', { again: true, fade: 0.15 }), son.bois(loin(f.p.x), 0.5)
    } else if (g.etat === 'salue') {
      tourne(g, atan2(f.p.x - H.x, f.p.z - H.z), dt, 6)
      if (g.t > 2.3) g.etat = 'cherche', (g.t = 0)
    } else if (g.etat === 'cherche') {
      // They look left, look right, and there is only one thing left to do.
      if (g.t < 1.3) return geste(g, 'regarde'), tourne(g, SUD + 1.1 * sin(g.t * 5), dt, 5)
      const loin_ = abs(f.p.x - g.s.x) > 0.12
      if (vers(g, g.s.x, loin_ ? 146.3 : g.s.z, 1.55, dt, toit) < 0.06 && !loin_) {
        g.etat = 'assis'
        pose_(g, g.s.x, g.s.y, g.s.z)
        geste(g, 'surChaise', { fade: 0.35 })
        assis++
        if (assis % 5 === 0) son.craque?.(0.5 + assis / PLEIN, loin(f.p.x))
        for (let i = 0; i < 2; i++) dust.copeaux?.(f.p.x, 13.7, 145.8, { n: 2, force: 0.6, size: 0.04, colour: 0x8a8078 })
        compte()
      }
    } else if (g.etat === 'assis') tourne(g, SUD + 0.5 * sin(temps * 0.4 + f.grain * 9), dt, 2)
  }
  const loin = (x) => abs(x - H.x)

  // ---- in the air, in the petals ---------------------------------------------
  function vole(g, e = null, dur = null) {
    quitte(g)
    droit(g)
    // A free place: nobody lands on somebody, or not quite.
    let but = null, best = -1
    for (let i = 0; i < 7; i++) {
      const p = { x: mix(FILET.x0 + 0.7, FILET.x1 - 0.7, h()), z: mix(FILET.z0 + 0.6, FILET.z1 - 0.5, h()) }
      let d = 9
      for (const o of tous) if (o.etat === 'filet' || (o.etat === 'vole' && o !== g)) d = min(d, hypot(o.a.x - p.x, o.a.z - p.z))
      if (d > best) best = d, but = p
    }
    const { p } = g.f
    Object.assign(g, { etat: 'vole', t: 0, de: { x: p.x, y: p.y, z: p.z }, a: but, T: dur ?? 0.62 + 0.045 * hypot(but.x - p.x, but.z - p.z) + 0.1 * h(), tour: (h() - 0.5) * 5 })
    void e
  }
  function enLair(g, dt) {
    const { f, a, de } = g
    g.t += dt
    const k = min(1, g.t / g.T), y1 = N.y(a.x, a.z), y = mix(de.y, y1, k) + 1.1 * g.T * 4 * k * (1 - k) * 0.55
    pose_(g, mix(de.x, a.x, k), y, mix(de.z, a.z, k), 0)
    f.yaw += g.tour * dt
    geste(g, 'envol', { fade: 0.12 })
    if (k < 1) return
    N.tombe(a.x, a.z, 0.34 + 0.2 * h())
    N.pese(a)
    son.chute(loin(a.x))
    tombes++
    Object.assign(g, { etat: 'filet', t: 0, T: etape === 'fete' ? 99 : (vague > 2 ? 3.4 : 6) + 4 * h() })
    f.nx = f.nz = 0
    geste(g, h() < 0.72 ? 'rit' : 'assis', { fade: 0.18, at: h() })
  }
  function dansFilet(g, dt) {
    const { f, a } = g
    g.t += dt
    if (g.t < g.T) return pose_(g, a.x, N.y(a.x, a.z), a.z)
    if (g.etat === 'filet') N.leve(a), (g.etat = 'sort')
    // Out by the south side, over the rope, and back in the queue.
    if (f.p.z < FILET.z1 + 0.15) {
      f.p.z += 1.5 * dt
      f.p.y = f.gy = f.p.z < FILET.z1 - 0.1 ? N.y(f.p.x, f.p.z) : f.p.y
      tourne(g, SUD, dt)
      geste(g, 'quatrePattes'), army.advance(f, 0, 0)
    } else {
      f.p.y = max(0, f.p.y - 4.2 * dt), f.p.z += 1.2 * dt, (f.gy = 0), (f.saut = f.p.y)
      geste(g, 'envol')
      if (f.p.y <= 0) g.etat = 'attend', (g.E = null), Object.assign(g, coin())
    }
  }
  const coin = () => ({ x: -51 + 34 * h(), z: 176 + 3.4 * h() })

  // ---- on the grass -------------------------------------------------------------
  function surHerbe(g, dt) {
    let e = g.E
    if (e && (e.etat !== 'parc' || etape !== 'jeu')) g.E = e = null
    if (!e) {
      let far = 1e9
      for (const o of E) if (o.etat === 'parc') {
        const n = o.gens.length + tous.reduce((s, q) => s + (q.etat === 'attend' && q.E === o), 0), d = hypot(o.x - g.f.p.x, o.z - g.f.p.z)
        if (n < 6 && d < far) far = d, e = g.E = o
      }
    }
    const x = e ? e.x : g.x, z = e ? e.z + 0.62 : g.z, d = e && abs(g.f.p.x - x) > 0.5 && g.f.p.z < z + 0.5 ? vers(g, x, z + 0.9, 4.6, dt) + 1 : vers(g, x, z, e ? 4.6 : 2.6, dt)
    if (!e) return d < 0.1 && (geste(g, 'regarde'), tourne(g, NORD + 0.6 * (g.f.grain - 0.5), dt, 3))
    if (d > 0.12) return
    const pris = new Set(e.gens.map((q) => q.i)), i = [0, 1, 2, 3, 4, 5].find((i) => !pris.has(i))
    if (i === undefined || (e.gens.at(-1)?.l ?? 9) < 1.7) return
    embarque(g, e, i, 0.3)
  }

  // ---- the ladders ---------------------------------------------------------------
  for (const [i, e] of E.entries()) {
    Object.assign(e, { px: -52 + 5.2 * i, etat: 'parc', gens: [], t: 0, tache: 0, va: false, train: 0, tenu: false, cordes: amarres(t, e, ECART), yaw: NORD, montre: true })
    e.x = e.px, e.z = PARC
    for (let k = 0; k < 6; k++) embarque(personne(e.x, PARC + 0.4), e, k)
    e.porteurs = PORTEURS.map(([x, z], k) => { const g = personne(e.x + x, PARC + z); tous.pop(); return Object.assign(g, { dx: x, dz: z, m: x > 0 ? 'G' : 'D', k }) })
  }
  for (let i = 0; i < 20; i++) { const c = coin(); Object.assign(personne(c.x, c.z), c) }
  // Where it will hook: a ring of light, thin as a thread, that closes on the place.
  const anneau = (q, r, l, teinte) => q.skin([[r - l, 0], [r, 0.007], [r + l, 0]].map(([k, y]) => array(40, (i) => V(k * sin((i * PI) / 20), y, k * cos((i * PI) / 20)))), teinte, LIGHT)
  const taches = vu ? array(3, () => { const q = new Batch(), g = new Group(); anneau(q, 0.42, 0.022, 0xc4e2e0), anneau(q, 0.3, 0.008, 0x9fc9cf), q.mesh(g, ctx.game.celMat); g.visible = false; ctx.root.add(g); return g }) : []
  const lueurs = array(3, () => t.lampes.pose({ x: -40, y: 13.3, z: 147.5, taille: 0.001, feu: 0, force: 0.8 }))
  const dehors = (e) => e.train || e.etat === 'vient' || e.etat === 'attend' || e.etat === 'pose' || e.etat === 'accroche', occupe = () => E.filter((e) => e.peigne)
  const pied = (o) => (o.etat === 'accroche' || o.peigne ? o.x : o.hx)
  const pres = (e, x, o) => o !== e && (o.etat === 'accroche' || o.etat === 'pose' || o.etat === 'attend' || o.peigne) && abs(pied(o) - x) < ECART + 0.12
  const gene = (e) => E.some((o) => pres(e, e.hx, o) && !(o.etat === 'attend' && o.i > e.i)), libre = (e, x) => !E.some((o) => pres(e, x, o))
  function roule(e, x, z, v, dt) {
    const dx = x - e.x, dz = z - e.z, d = hypot(dx, dz)
    // Two of them never pass through each other: the younger one waits.
    for (const o of E) if (o !== e && o.i < e.i && o.etat !== 'accroche') { const u = o.x - e.x, w = o.z - e.z, l = hypot(u, w); if (l < (e.train && o.train ? 1.5 : 1.9) && l > 0.01 && (u * dx + w * dz) / (l * d + 1e-6) > 0.35) return d }
    e.vr = (e.vr ?? 0) + (min(v, d * 2.4 + 0.2) - (e.vr ?? 0)) * pas(4, dt)
    const q = min(d, e.vr * dt)
    if (d > 1e-4) e.x += (dx / d) * q, e.z += (dz / d) * q
    if (d > 0.4) e.yaw += wrap(atan2(-dx, -dz) - e.yaw) * pas(3.4, dt)
    return d - q
  }
  function echelle_(e, dt) {
    e.t += dt
    const repos = 0.012 * sin(temps * 1.3 + e.i)
    if (e.etat === 'parc') {
      e.lean += (repos - e.lean) * pas(3, dt), (e.yaw += wrap(NORD - e.yaw) * pas(3, dt))
      if (e.train && e.gens.length === 6) Object.assign(e, { etat: 'vient', t: 0, vr: 0, v: 0, va: false })
    } else if (e.etat === 'avance') {
      e.lean += (repos - 0.03 - e.lean) * pas(3, dt), (e.yaw += wrap(NORD - e.yaw) * pas(5, dt))
      if (e.t > 0) e.z = mix(157.8, 154.6, ease(clamp(e.t / 0.9)))
      if (e.t > e.tache) e.etat = 'pose', (e.t = 0), (e.lean0 = e.lean)
    } else if (e.etat === 'vient') {
      e.lean += (repos - 0.03 - e.lean) * pas(3, dt)
      if (e.x !== e.hx || e.z > 158) { if (roule(e, e.hx, 157.8, 5.4, dt) < 0.05) e.x = e.hx, (e.z = 157.8) } else if (e.train) e.yaw += wrap(NORD - e.yaw) * pas(4, dt)
      else if (e.z > 154.7) {
        const libre = !E.some((o) => o !== e && o.z < 157 && o.etat !== 'parc' && abs(o.x - e.hx) < 1.85)
        if (libre) roule(e, e.hx, 154.6, 3, dt)
      } else if (temps >= suivante) {
        e.etat = 'attend', (e.t = 0), (e.tache = renforce === 'avant' ? 2.5 : 1.5)
        suivante = temps + 1.1 + 0.3 * min(3, t.essai)
        if (renforce === 'avant') t.crie('sena', t.pioche('gouttiere.sena', SENA) ?? 'Là.')
      }
    } else if (e.etat === 'attend') {
      e.yaw += wrap(NORD - e.yaw) * pas(5, dt)
      // Somebody pushed another one where this one was going: two steps aside.
      if (gene(e)) for (let d = 0.3; d < 12; d += 0.3) { const x = [e.hx - d, e.hx + d].find((x) => x > -52.7 && x < BOUT - 2.4 && libre(e, x)); if (x !== undefined) { e.hx = x, (e.t = min(e.t, e.tache - 0.5)); break } }
      e.x += clamp(e.hx - e.x, -3.4 * dt, 3.4 * dt)
      const arrive = E.some((o) => o.etat === 'accroche' && o.v > 0.4 && o.x < e.hx && o.x + 1.3 * o.v > e.hx - ECART)
      if (e.t > e.tache && abs(e.x - e.hx) < 0.03 && !arrive) e.etat = 'pose', (e.t = 0), (e.lean0 = e.lean)
    } else if (e.etat === 'pose') {
      // The last three metres at a run, and the top comes down on the wall.
      const k = min(1, e.t / 0.78)
      e.z = mix(154.6, PIED, 1 - (1 - k) ** 2), e.lean = mix(e.lean0, LEAN, k * k)
      if (k === 1) clac(e)
    } else if (e.etat === 'accroche') {
      e.yaw += wrap(EST - e.yaw) * pas(4, dt)
      e.lean = LEAN - 0.018 * exp(-e.t * 6) * abs(sin(e.t * 16))
      if (!e.gens.length && !e.train && abs(e.v) < 0.1 && (e.vide = (e.vide ?? 0) + dt) > 2.4) remonte(e)
    } else if (e.etat === 'verse') {
      const k = clamp(e.t / 1.62)
      e.phi = max(0, COUCHE * k ** 2.3)
      if (k === 1) e.etat = 'couche', (e.t = 0), son.bois(loin(BOUT), 1.2), e.chef && t.secoue(0.25)
    } else if (e.etat === 'couche') {
      e.phi = COUCHE - 0.09 * exp(-e.t * 4) * abs(sin(e.t * 11))
      for (const g of [...e.gens]) vole(g, e)
      if (e.t > (etape === 'fete' ? 99 : 1.1)) e.etat = 'releve', (e.t = 0)
    } else if (e.etat === 'releve') {
      const k = clamp(e.t / 1.25)
      e.phi = e.phi0 ? 0 : COUCHE * (1 - ease(k)), e.lean = LEAN * (1 - ease(clamp((e.t - 0.7) / 0.7)))
      if (e.t > 1.4) e.etat = 'part', (e.phi = 0), (e.phi0 = 0), (e.peigne = false)
    } else if (e.etat === 'part') {
      e.lean += (repos + 0.02 - e.lean) * pas(3, dt)
      if (e.z < 164 && !e.passe) roule(e, e.x, 165, 5.6, dt)
      else if ((e.passe = true) && roule(e, e.px, PARC, 5.6, dt) < 0.06) Object.assign(e, { etat: 'parc', x: e.px, z: PARC, passe: false, va: false, vide: 0, tenu: false })
    }
    e.cordes && (e.cordes.visible = e.train > 1 && ['accroche', 'verse', 'couche'].includes(e.etat))
    e.pose()
    for (const g of e.porteurs) porte(e, g, dt)
  }
  // Four of them under each sledge: they run below, not to lose their friends.
  function porte(e, g, dt) {
    const c = cos(e.yaw), s = sin(e.yaw), x = e.x + g.dx * c + g.dz * s, z = e.z - g.dx * s + g.dz * c, { f } = g, d = hypot(x - f.p.x, z - f.p.z), v = d / max(dt, 1e-3)
    g.v = (g.v ?? 0) + (v - (g.v ?? 0)) * pas(12, dt)
    pose_(g, x, 0, z)
    f.yaw = e.yaw
    f.pas = g.v
    geste(g, (g.v > 3 ? 'belier' : g.v > 0.25 ? 'belierMarche' : 'belierAttend') + g.m)
    if (g.v > 0.25) army.advance(f, 0, d)
  }
  function clac(e) {
    Object.assign(e, { etat: 'accroche', t: 0, v: 0, z: PIED, lean: LEAN, vide: 0 })
    son.acier?.(loin(e.x), 1), son.bois(loin(e.x), 0.9)
    dust.copeaux?.(e.x, 12.5, 148, { n: 6, force: 1.4, colour: 0xb79a55, size: 0.05 })
    if (e.train && !e.dit) t.secoue(0.18)
    if (renforce === 'apres' && !e.train && cordes.length < 3) attache(e)
  }
  function remonte(e) { Object.assign(e, { etat: 'releve', t: 0.6, phi0: 1, phi: 0 }) }
  let suivante = 0

  // ---- the gutter: who touches whom -----------------------------------------------
  const chaine = (L, i, s = 1) => { const c = [L[i]]; for (let j = i + s; L[j] && abs(L[j].x - L[j - s].x) < ECART + 0.03; j += s) c.push(L[j]); return c }
  const pousseurs = [] // the hero, and whoever came to help
  function graisse(dt) {
    const L = E.filter((e) => e.etat === 'accroche').sort((p, q) => p.x - q.x), pris = occupe(), lim = pris.length ? min(...pris.map((e) => e.x)) - ECART : BOUT
    if (!L.length) return son.glisse?.(0, 0)
    for (const e of L) e.pousse = 0
    for (const p of pousseurs) if (p.E?.etat === 'accroche' && p.force > 0 && !(p.E.train && !train.parti)) { const c = chaine(L, L.indexOf(p.E)); for (const e of c) e.pousse = max(e.pousse, p.v / (1 + 0.14 * (c.length - 1))) }
    if (train?.parti) { train.v = min(7, train.v + (0.45 + 1.5 * min(1.4, train.t)) * dt), (train.t += dt); for (const e of L) if (e.train) e.v = train.v }
    let avant = false
    for (const e of L) {
      if (e.train && train.parti) continue
      if (e.va && !pris.length) e.pousse = max(e.pousse, 3.4)
      e.v = e.pousse > 0 ? e.v + (e.pousse - e.v) * pas(3.4, dt) : max(0, e.v - FREIN * dt)
    }
    for (const e of L) e.x += e.v * dt
    // One that arrives takes the next one along: from now on they are one ladder.
    for (let i = 0; i < L.length - 1; i++) {
      const p = L[i], q = L[i + 1]
      if (p.x + ECART <= q.x) continue
      const choc = p.v - q.v
      q.x = p.x + ECART
      if (q.v < p.v) q.v = p.v * (choc > 0.8 && !p.train ? 0.86 : 1), (p.v = q.v)
      if (choc > 0.8) son.bois(loin(q.x), min(1.4, 0.4 + 0.2 * choc)), dust.copeaux?.(q.x - ECART / 2, 13.6, 147.8, { n: 4, force: 1.6, colour: 0xb79a55, size: 0.05 }), t.secoue(0.08 * choc), (p.lie = q.lie = 1)
    }
    for (let i = L.length - 1, m = lim; i >= 0; i--) { const e = L[i]; if (e.x > m) { e.x = m; if (i === L.length - 1 && !pris.length) avant = true; else if (i === L.length - 1) e.va = true; e.v = min(e.v, 0.6) } m = e.x - ECART }
    // The end of the gutter: everybody who touches goes over, like the teeth of a comb.
    if (avant || (!pris.length && L.at(-1).x >= BOUT - 0.004)) verse(chaine(L, L.length - 1, -1))
    const vite = max(...L.map((e) => e.v)), n = L.filter((e) => e.v > 0.3).length
    son.glisse?.(clamp(n / 5 + (n ? 0.35 : 0)), clamp(vite / 7))
    if (vite > 1 && h() < dt * 14) { const e = L[(h() * L.length) | 0]; if (e.v > 1) dust.souffle?.(e.x - 0.3, 12.45, 148.1, { n: 1, r: 0.1, size: 0.28, life: 0.5, alpha: 0.3, colour: 0xf4e6b8, force: 0.6 }) }
    // The first shout comes after three metres, when they understand.
    for (const e of L) if (e.v > 2 && !e.crie) e.crie = true, son.houra?.(loin(e.x), 0.6, 0.2, 3)
  }
  function verse(c) {
    c.forEach((e, k) => Object.assign(e, { etat: 'verse', peigne: true, t: -0.06 * k, v: 0, chef: !k, va: false, crie: false }))
    // They go home in the same order, not to cross on the grass.
    if (!c[0].train) { const px = c.map((e) => e.px).sort((p, q) => q - p); c.forEach((e, k) => (e.px = px[k])) }
    versees += c.length
    son.craque?.(0.7, loin(BOUT)), son.houra?.(loin(BOUT), 1, min(1, 0.3 + 0.16 * c.length), min(9, 3 + 2 * c.length))
    t.foule(0.7), t.apres(3.4, () => t.foule(0.25))
    for (const g of public_) if (h() < 0.5) army.play(g.f, 'acclame', { fade: 0.25, at: h() }), (g.joie = 2 + 2.4 * h())
    for (const p of pousseurs) if (c.includes(p.E)) p.E = null
    if (c[0].train) return void ((etape = 'fete'), (age = 0))
    if (temps > dit) { const l = c.length > 2 ? t.pioche('gouttiere.peigne', PEIGNE) : t.pioche('gouttiere.hop', HOP); if (l) dit = temps + 7, t.apres(2.1, () => etape === 'jeu' && t.dis(l)) }
  }

  // ---- waves --------------------------------------------------------------------
  let train = null, renforce = null
  function lance(hooks) {
    const L = E.filter((e) => e.etat === 'parc').sort((p, q) => q.gens.length - p.gens.length).slice(0, hooks.length).sort((p, q) => p.px - q.px), X = [...hooks].sort((p, q) => p - q).slice(-L.length)
    L.forEach((e, i) => Object.assign(e, { etat: 'vient', t: 0, hx: X[i], vr: 0, crie: false, va: false, train: 0, v: 0 }))
    lancee = L
    age = 0
    if (vague === 1) t.apres(3, () => t.crie('densuke', 'Un adversaire à la fois ! On se présente, on salue, on grimpe !', { mood: 'colère' }))
    if (vague === 2) t.apres(4, () => t.crie('takeru', 'Cinq ! Va derrière la dernière, tout à gauche. Elles se poussent entre elles !'))
  }
  function vagues(dt) {
    age += dt
    if (lancee && (lancee.every((e) => !dehors(e)) || age > 34)) {
      lancee = null
      attente = reste(vague)
      vague = min(4, vague + 1)
      run.gouttiere = vague
      if (vague === 3) secours()
    }
    if (lancee || (attente -= dt) > 0) return
    if (vague < 3) return E.filter((e) => e.etat === 'parc' && e.gens.length > 3).length >= VAGUES[vague].length || attente < -7 ? lance(VAGUES[vague]) : null
    if (vague === 3) { if (!renforce) secours(); return E.filter((e) => e.etat === 'parc').length >= 4 ? lance(RENFORT[renfort]) : null }
    // The last one takes everything that is left on the grass, and ties it.
    if (!train && !E.some((e) => dehors(e))) noue()
  }
  function noue() {
    if (!renforce) secours(true)
    const L = E.slice().sort((p, q) => p.px - q.px).slice(0, 8 - grive), x0 = -48.6
    train = { L, coups: 0, besoin: renforce === 'seul' ? 1 : 3, parti: false, v: 0, t: 0, essais: 0 }
    // They leave one after the other, as soon as they are full, and wait for the rest.
    L.forEach((e, k) => Object.assign(e, { hx: x0 + ECART * k, train: k + 1, crie: false }))
    lancee = L
    age = 0
    D.montre(true)
    t.crie('densuke', 'Toutes les échelles ! Ensemble ! Et personne ne salue avant les autres !', { mood: 'colère' })
  }
  // Eight of them in a row, and one word for all.
  function ensemble() {
    if (!train || train.pret || !train.L.every((e) => e.etat === 'vient' && e.x === e.hx && e.z < 157.9)) return
    train.pret = true
    train.L.forEach((e, k) => Object.assign(e, { etat: 'avance', t: -0.16 * k, tache: 0.9 }))
    t.apres(3.4, () => t.dis([['densuke', 'Nouez-les. Toutes. Et maintenant, poussez donc.', { mood: 'ruse' }], ['takeru', `${train.L.length === 8 ? 'Huit' : 'Sept'} échelles. ${train.L.length === 8 ? 'Quarante-huit' : 'Quarante-deux'} personnes. Une seule corde.`, { mood: 'peur' }]]))
  }

  // ---- who comes to help -----------------------------------------------------------
  // Somebody we know, walking on tiles: height is read on the roof, never below it.
  function surLeToit(who, x, z, yaw, visible = true) {
    const D = double(t, who, x, z, yaw), o = { D, x, z, yaw, v: 0, but: null, pace: 2, cap: null, E: null, force: 0, tz: z }
    D.marche = true
    D.montre(visible)
    D.porte = (dt) => {
      const q = o.but
      let v = 0
      if (q) {
        const dx = q.x - o.x, dz = q.z - o.z, d = hypot(dx, dz), s = min(d, o.pace * dt)
        if (d > 0.03) o.x += (dx / d) * s, (o.z += (dz / d) * s), (v = s / max(dt, 1e-3))
        else (o.but = null), q.puis?.()
        o.yaw += wrap((d > 0.3 && v > 1 ? atan2(-dx, -dz) : q.cap ?? o.yaw) - o.yaw) * pas(9, dt)
      } else if (o.cap !== null) o.yaw += wrap(o.cap - o.yaw) * pas(7, dt)
      o.v += (v - o.v) * pas(14, dt)
      return { x: o.x, y: toit(o.z), z: o.z, yaw: o.yaw, v: o.v }
    }
    o.va = (x, z, pace = 2, cap = null, puis = null) => ((o.but = { x, z, cap, puis }), (o.pace = pace), o)
    return o
  }
  const T = surLeToit('takeru', -25.5, 145.75, OUEST), G = premier ? surLeToit('genjiro', -30.4, 147.2, SUD) : null, amis = {}
  T.D.tient(DEBOUT, { sec: true })
  let gantG = null, lacets = []
  const cordes = []
  if (renfort === 'avant') for (const [i, who] of [['tokuji', 'kumo.tokuji'], ['tsubame', 'tsubame'], ['sena', 'sena']].map((q, i) => [i, q])) {
    // They have been sitting there for a while, among nobody.
    const o = (amis[who[0]] = surLeToit(who[1], [-49.9, -51.2, -52.5][i], 145.42, SUD))
    o.assis = true
    o.D.tient(ASSIS, { sec: true })
    for (const s of places) if (abs(s.x - o.x) < 0.8) s.a = o
  }
  if (renfort === 'apres') for (const [i, who] of [['yasuke', 'kumo.yasuke'], ['tsubame', 'tsubame'], ['kinji', 'kumo.kinji']].map((q, i) => [i, q])) amis[who[0]] = surLeToit(who[1], [-46, -49, -52][i], 142.2, SUD, false)
  function secours(sec = false) {
    if (renforce) return
    renforce = renfort
    const { tokuji, tsubame, sena, yasuke, kinji } = amis
    if (renfort === 'avant') {
      for (const [i, o] of [tokuji, tsubame, sena].entries()) t.apres(0.5 * i, () => { o.assis = false, o.va(o.x, 146.4, 1.2, SUD), o.D.tient(GAUCHE, { vite: 8 }) })
      if (!sec) t.dis([['tsubame', 'On n’avait pas la permission. On l’a demandée en partant, de dos.', { mood: 'ruse' }], ['tokuji', 'La, la gauche, c’est nous. On l’a perdue assez souvent pour la connaître.', { mood: 'joie' }]])
      t.apres(sec ? 0.8 : 5.4, () => { for (const o of [tokuji, tsubame, sena]) o.D.tient(DEBOUT); tokuji.libre = tsubame.libre = true })
    } else if (renfort === 'apres') {
      for (const [i, o] of [yasuke, tsubame, kinji].entries()) o.D.montre(true), o.va(o.x, 145.9, 1.7, SUD, () => o.D.tient(o === tsubame ? DEBOUT : LANCE, { vite: 9 })), (o.i = i)
      tsubame.cap = NORD
      if (!sec) t.dis([['yasuke', 'Trente et une. C’est une seule corde. Tiens.'], ['tsubame', 'On n’a pas salué. On a les mains prises.', { mood: 'peine' }], ['kinji', 'Écartez-vous des pointes ! Elle m’aime bien, mais elle vise mal !', { mood: 'joie' }]])
    } else {
      if (vu && !gantG) gantG = gant(ctx.game.celMat, -1), gantG.position.set(-49.4, toit(146.2) + 0.05, 146.2), gantG.rotation.set(PI / 2 - 0.41, 0.3, 0.6, 'YXZ'), ctx.root.add(gantG)
      if (!sec) t.dis([['takeru', 'Il y a un gant, là. Un gauche. Il est encore chaud.', { mood: 'doute' }]])
    }
  }
  // A rope from the ridge to the top of a ladder: whoever is on it stays on it.
  function attache(e) {
    const o = [amis.yasuke, amis.kinji, amis.tsubame][cordes.length % 3], g = vu ? new Group() : null
    if (g) { const q = new Batch(); q.pipe([V(0, 0, 0), V(0, 1, 0)], [0.016, 0.016], 0xd2bd8c, CLOTH, 6), q.mesh(g, ctx.game.celMat), ctx.root.add(g) }
    e.tenu = true
    cordes.push({ e, g, x: e.x, o, t: 0 })
    o.va(e.x + 0.4, 145.7, 3, SUD, () => o.D.tient(LANCE, { vite: 14 }))
    son.volee?.(0.3)
  }
  const haut_ = new Vector3(0, 1, 0), dir_ = new Vector3()
  function tend(dt) {
    for (const c of [...cordes]) {
      c.t += dt
      const k = clamp(c.t / 0.35), q = c.e.point(13.7, 0, 0, {}), a = { x: c.o.x, y: toit(c.o.z) + 1.05, z: c.o.z - 0.1 }
      if (c.g) dir_.set((q.x - a.x) * k, (q.y - a.y) * k, (q.z - a.z) * k), c.g.position.set(a.x, a.y, a.z), c.g.scale.set(1, max(0.01, dir_.length()), 1), c.g.quaternion.setFromUnitVectors(haut_, dir_.normalize())
      // It leaves: the rope is let go, not the ladder.
      if (c.e.etat !== 'accroche' || abs(c.e.x - c.x) > 1.6) cordes.splice(cordes.indexOf(c), 1), c.g?.removeFromParent(), c.g?.traverse((m) => m.geometry?.dispose()), (c.e.tenu = false), c.o.D.tient(DEBOUT)
    }
  }
  // Tokuji and Tsubame take the ladder that is the furthest from us.
  function aident(dt) {
    for (const o of [amis.tokuji, amis.tsubame]) if (o?.libre) {
      if (!pousseurs.includes(o)) pousseurs.push(Object.assign(o, { v_: 0 }))
      if (train) { suitTrain(o, o === amis.tokuji ? 1 : 2); continue }
      if (o.E && (o.E.etat !== 'accroche' || H.E === o.E || o.pris && o.E.lie)) o.E.lie = 0, (o.E = null), (o.pris = false), (o.force = 0), o.D.tient(DEBOUT), o.D.prend('g', null), o.D.prend('d', null)
      if (!o.E) o.E = E.filter((e) => e.etat === 'accroche' && e.v < 0.3 && e !== H.E && ![amis.tokuji, amis.tsubame].some((q) => q.E === e)).sort((p, q) => abs(q.x - H.x) - abs(p.x - H.x))[0] ?? null
      if (!o.E) { if (!o.but && abs(o.z - 146.4) > 0.05) o.va(o.x, 146.4, 1.6, SUD); continue }
      const x = o.E.x - MAIN - 0.02
      if (!o.pris) { o.va(x, abs(o.x - x) > 0.5 ? 146.45 : 147.3, 5, EST); if (hypot(o.x - x, o.z - 147.3) < 0.12) { o.pris = true; o.but = null } } else o.x = x, (o.z = 147.3), (o.cap = EST), tient(o.D, o.E), (o.v = o.E.v)
      o.force = o.pris ? 1 : 0
    }
  }
  for (const o of Object.values(amis)) o.vmax = 3.2
  function suitTrain(o, k) {
    // Behind us, at the same run, with the same shoulder.
    const x = clamp(H.x - 0.62 * k - 0.1, PAN.x0 + 0.25, -26)
    o.va(x, 147.05 + (k % 2 ? 0.12 : -0.18), 7.4, EST)
    o.D.tient(H.E ? POUSSE : COURT, { vite: 12 })
  }
  function tient(D_, e) {
    D_.tient(POUSSE, { vite: 14 })
    D_.prend('d', () => e.point(13.95, 0.02, -0.25)).prend('g', () => e.point(14.42, 0.02, -0.25))
  }

  // ---- us ---------------------------------------------------------------------------
  const H = { x: -39.4, z: 147.08, yaw: OUEST, v: 0, E: null, force: 0, vmax: VERS, elan: 0, assis: 0 }, me = double(t, 'hero', H.x, H.z, OUEST)
  pousseurs.push(H)
  me.marche = true
  me.porte = () => ({ x: H.x, y: H.y ?? toit(H.z), z: H.z, yaw: H.yaw, v: abs(H.v) })
  function court(dt, i) {
    const l = max(1, hypot(i.x, i.y)), k = clamp((i.y + 0.7 * i.x) / l, -1, 1), sens = abs(k) > 0.22 ? k : 0
    if (!H.E) {
      H.v += (sens * 6.8 - H.v) * pas(sens ? 7 : 12, dt)
      H.x = clamp(H.x + H.v * dt, PAN.x0 + 0.3, BOUT - MAIN)
      if (H.x === PAN.x0 + 0.3 || H.x === BOUT - MAIN) H.v = 0
      H.z += (147.06 - H.z) * pas(9, dt)
      H.yaw += wrap((H.v > 0.5 ? EST : H.v < -0.5 ? OUEST : H.proche ? EST : H.yaw) - H.yaw) * pas(12, dt)
      me.tient(abs(H.v) > 0.6 ? COURT : DEBOUT, { vite: 12 })
      me.prend('g', null).prend('d', null)
    }
    // The nearest one within reach of the arms, ahead rather than behind.
    let best = null, far = 1.3
    for (const e of E) if (e.etat === 'accroche' && (!e.train || e.train === 1)) { const d = e.x - MAIN - H.x, q = d < 0 ? -d * 1.15 : d; if (q < far) far = q, best = e }
    H.proche = best
    if (i.held && !H.E && best) prend(best)
    if (H.E && (!i.held && !(train?.parti && H.E.train) || H.E.etat !== 'accroche')) H.E = null, (H.force = 0)
    if (H.E) {
      const e = H.E
      H.x += clamp(e.x - MAIN - H.x, -9 * dt, 9 * dt), H.z += (147.32 - H.z) * pas(12, dt)
      H.v = e.v
      H.yaw += wrap(EST - H.yaw) * pas(14, dt)
      H.force = k < -0.35 ? 0 : 1
      tient(me, e)
    }
  }
  function prend(e) {
    const v = max(0, H.v)
    H.E = e
    if (!e.train) {
      // Whoever arrives running does not start from nothing.
      e.v = max(e.v, 0.45 * v / (1 + 0.2 * (chaine(E.filter((o) => o.etat === 'accroche').sort((p, q) => p.x - q.x), 0).length - 1)))
      if (premier && !pousse++) t.dis([['Un grimpeur', 'Excusez-moi ! Votre gouttière glisse !', { mood: 'peur' }], ['hero', 'C’est fait exprès !'], ['Un grimpeur', 'Ah ! C’est bien fait !', { mood: 'joie' }]])
      return
    }
    if (train.parti) return
    train.essais++
    if (v < 4.3) {
      son.craque?.(0.5, 0), dust.copeaux?.(e.x, 13.4, 147.8, { n: 3, force: 0.6, colour: 0xb79a55, size: 0.04 })
      if (temps > dit) dit = temps + 6, t.crie(...(t.pioche('gouttiere.elan', ELAN) ?? ['takeru', 'De l’élan ! Tout au bout, et cours !']))
      return
    }
    train.coups++
    t.secoue(0.35 + 0.15 * train.coups), son.bois(0, 1.5), son.craque?.(1, 0)
    for (const o of train.L) dust.copeaux?.(o.x, 13.4, 147.9, { n: 3, force: 1.4, colour: 0xb79a55, size: 0.05 })
    if (train.coups < train.besoin) {
      const d = [0.5, 1.1][train.coups - 1] ?? 1.1
      for (const o of train.L) o.v = sqrt(2 * FREIN * d)
      t.crie(...COUPS[train.coups - 1])
    } else {
      train.parti = true
      train.v = 0.5
      t.apres(1.5, () => { t.crie('Quarante-huit voix', 'Plus vite !', { mood: 'joie' }), son.houra?.(4, 1, 0.8, 9), t.foule(0.9) })
    }
  }
  let pousse = 0

  // ---- it is full --------------------------------------------------------------------
  function compte() {
    if (assis === 12 || assis === 18) t.crie('takeru', assis === 12 ? 'Ils sont douze, là-haut. La poutre du faîte vient de dire quelque chose.' : 'Dix-huit ! Elle le répète ! Ne laisse plus monter personne !', { mood: 'peur' })
    else if (assis === 6) t.dis([['Une grimpeuse', 'C’est libre, à côté ?'], ['Un grimpeur', 'C’est libre. On voit la mer ?'], ['Une grimpeuse', 'On voit des tuiles.']])
    if (assis < PLEIN || etape !== 'jeu') return
    etape = 'complet'
    age = 0
    H.E = null, (H.force = 0)
    me.prend('g', null).prend('d', null)
    son.craque?.(1.8, 0), t.secoue(1)
    t.crie('Tout le faîte', 'Oh.')
    // In line, from the end of the gutter, with us in the middle.
    const L = tous.filter((g) => ['assis', 'salue', 'cherche', 'saute'].includes(g.etat)).sort((p, q) => q.f.p.x - p.f.p.x)
    let n = 0
    L.forEach((g) => { if (n === 12) n++; Object.assign(g, { etat: 'glisse', t: -0.4 - 0.13 * n++, de: { x: g.f.p.x, z: g.f.p.z }, v: 1 }) })
    H.t = -0.4 - 0.13 * 12, (H.de = { x: H.x, z: H.z }), (H.v = 0)
  }
  // Down the tiles, along the plank, and over the end of it.
  function glissade(o, dt, x, z) {
    o.t += dt
    if (o.t < 0) return { x, z, y: toit(z) }
    o.v = min(10.5, o.v + 9 * dt)
    const k = clamp(o.t / 0.7)
    x = min(x + o.v * dt * (0.25 + 0.75 * k), PAN.x1 + 0.05), z = mix(o.de.z, 146.92, ease(k))
    return { x, z, y: toit(z), bord: x >= PAN.x1 }
  }
  function complet(dt) {
    age += dt
    for (const g of tous) if (g.etat === 'glisse') {
      const q = glissade(g, dt, g.f.p.x, g.f.p.z)
      pose_(g, q.x, q.y, q.z)
      if (g.t > 0) geste(g, 'assis', { fade: 0.25 }), tourne(g, EST + 0.25 * sin(g.t * 6 + g.f.grain * 9), dt)
      if (q.bord) vole(g, null, 0.85 + 0.2 * h())
    }
    if (H.vol === undefined) {
      const q = glissade(H, dt, H.x, H.z)
      Object.assign(H, { x: q.x, z: q.z, yaw: H.yaw + wrap(EST - H.yaw) * pas(8, dt) })
      if (H.t > 0) me.tient(ASSIS, { vite: 12 }), (H.y = q.y - 0.3 * clamp(H.t * 4))
      if (q.bord) H.vol = 0, (H.de = { x: H.x, y: H.y, z: H.z }), me.tient(pose(ASSIS, { bras: 1, g: [-0.6, 0.5, -0.1, -0.8, -0.3, 0.3, 0, 0, 0], d: [0.6, 0.5, -0.1, 0.8, -0.3, 0.3, 0, 0, 0] }), { vite: 14 })
    } else {
      const a = { x: -20.2, z: 154.2 }, avant = H.vol
      H.vol = min(1, H.vol + dt / 0.95)
      const k = H.vol, y = N.y(a.x, a.z) - 0.42
      Object.assign(H, { x: mix(H.de.x, a.x, k), z: mix(H.de.z, a.z, k), y: mix(H.de.y, y, k) + 2.4 * k * (1 - k) })
      if (avant < 1 && k === 1) N.tombe(a.x, a.z, 0.6), N.pese(a), me.tient(ASSIS, { vite: 9 }), son.chute(0)
    }
    return age > 8.4
  }

  // ---- who watches ---------------------------------------------------------------------
  const public_ = []
  for (let i = 0; i < 104; i++) {
    const k = [0, 1, 3, 4][i % 4], loin_ = i > 71, x = loin_ ? -46 + 40 * h() : -12.4 + 25 * h() ** 1.3, z = loin_ ? 182 + 7 * h() : 150.6 + 15 * h()
    const f = habitant(t, k, x, z, loin_ ? NORD : OUEST + 0.5 * (h() - 0.5), { presse: true, ...(loin_ && i % 2 ? { kit: 'lanterne' } : {}) })
    f.regard = { x: -30 + 6 * h(), z: 149 }
    public_.push({ f, joie: 0 })
  }
  function regardent(dt) { for (const g of public_) if (g.joie > 0 && (g.joie -= dt) <= 0) army.play(g.f, b.geste.repos(g.f), { fade: 0.3 }), (g.f.fige = 0); else if (g.joie > 0) g.f.fige = max(g.f.fige, 0.1) }

  // Densuke, on the last rung of the last ladder, giving orders to the wind.
  const D = double(t, 'kumo.densuke', -52, PARC, NORD)
  D.montre(false)
  D.porte = () => {
    const e = train?.L[0]
    if (!e) return { x: -52, z: PARC, y: 0, yaw: NORD, v: 0 }
    if (D.vol) { const o = D.vol, k = (o.t = min(1, o.t + o.dt / 1.15)); return { x: mix(o.de.x, o.a.x, k), z: mix(o.de.z, o.a.z, k), y: mix(o.de.y, N.y(o.a.x, o.a.z) - 0.42 * (k > 0.9), k) + 3.4 * k * (1 - k), yaw: NORD - 1.8 * k, v: 0 } }
    const q = e.point(11.72, 0.4, 0, {})
    return { x: q.x, y: q.y - 0.1, z: q.z, yaw: NORD, v: 0 }
  }
  const ACCROCHE = pose(DEBOUT, { hanches: [0, 0.05, 0.02, -0.12, 0, 0], torse: [-0.12, 0, 0], tete: [0.1, 0.5, 0], pg: [-0.13, 0, -0.26, 0.05, 0], pd: [0.13, 0.04, -0.24, -0.05, 0], jambes: 1 })
  D.tient(ACCROCHE, { sec: true })
  D.prend('g', () => train?.L[0].point(12.95, 0.02, -0.25) ?? { x: 0, y: 0, z: 0 }).prend('d', () => train?.L[0].point(13.3, 0.02, 0.25) ?? { x: 0, y: 0, z: 0 })
  const levres = { densuke: D, tokuji: amis.tokuji?.D, yasuke: amis.yasuke?.D, kinji: amis.kinji?.D }
  t.props.add({ entend(who, texte) { const o = levres[who]; o?.entend(o.who, texte) }, clear() { gantG?.removeFromParent(); for (const g of taches) g.removeFromParent(), g.traverse((m) => m.geometry?.dispose()); for (const c of cordes) c.g?.removeFromParent() } })

  // ---- the picture ----------------------------------------------------------------------
  const calme = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  function vue(dt) {
    const verse_ = occupe(), x = H.x
    let de = { x: max(-56.6, x - 7.5), y: 15.8, z: 150.5 }, vers_ = { x: x + 6, y: 10.5, z: 148.5 }
    if (train?.pret) {
      const m = train.L[3].x + 0.6
      de = { x: max(-57, m - 9), y: 17.5, z: 156.5 }, vers_ = { x: m + 5, y: 9.5, z: 149 }
      if (!train.parti && etape === 'jeu') de = { x: max(-56.8, x - 6.5), y: 16.6, z: 152.5 }, vers_ = { x: x + 7, y: 11, z: 148.6 }
      if (etape === 'fete') de = { x: -36.5, y: 13.5, z: 160.5 }, vers_ = { x: -21.5, y: 5.2, z: 152.4 }
    } else if (etape === 'complet') de = { x: mix(-44, -31, clamp(age / 4)), y: 15.4, z: 156.5 }, vers_ = { x: mix(-34, -21, clamp(age / 4)), y: mix(12.6, 5, clamp((age - 2) / 3)), z: 150 }
    // While six people fly, one looks at six people flying.
    else if (verse_.length && x > -40) { const k = 0.55; vers_ = { x: mix(vers_.x, -20.5, k), y: mix(vers_.y, 6, k), z: mix(vers_.z, 152, k) } }
    const q = cam ? pas(calme ? 1.6 : train?.parti ? 3.6 : 2.7, dt) : 1
    cam ??= { from: { ...de }, to: { ...vers_ } }
    for (const a of 'xyz') cam.from[a] += (de[a] - cam.from[a]) * q, cam.to[a] += (vers_[a] - cam.to[a]) * q
    return { from: { ...cam.from }, to: { ...cam.to }, fov: 50 }
  }
  function lumieres() {
    let n = 0
    for (const e of E) if ((e.etat === 'attend' || e.etat === 'pose' && !e.train) && n < 3) {
      const k = e.etat === 'pose' ? 1 : clamp(e.t / 0.3), g = taches[n]
      if (g) g.visible = true, g.position.set(e.hx, PAN.y + 0.03, 147.62), g.scale.setScalar((0.7 + 0.3 * k) * (1 + 0.1 * sin(temps * 14)))
      Object.assign(lueurs[n], { x: e.hx, but: 0.9 * k })
      n++
    }
    for (; n < 3; n++) { if (taches[n]) taches[n].visible = false; lueurs[n].but = 0 }
  }

  // ---- the beginning, and the film before it ----------------------------------------------
  function debut() {
    if (!G) return
    G.D.tient(ETALE, { sec: true })
    t.apres(0.6, () => t.dis([['genjiro', 'Le grand pot. Étale tout. C’était mon déjeuner.', { mood: 'peine' }]]))
    t.apres(5.4, () => { G.D.tient(DEBOUT, { vite: 7 }), G.va(G.x, 145, 1.3, null, () => G.va(G.x - 0.4, 142.3, 1.3, null, () => G.D.montre(false))) })
  }
  T.D.tient(MONTRE)
  t.foule(0.25)
  t.pose(H.x, 150.2, OUEST)
  if (vague >= 3) secours(true)
  // Before all that, five people have something to say in front of the door.
  if (!vague && run.nous === undefined) {
    for (const e of E) echelle_(e, 1e-3)
    for (const g of tous) if (g.etat === 'monte') surEchelle(g, 1e-3)
    const bleus = [...tous].sort((p, q) => (p.E ? p.E.i : -1) - (q.E ? q.E.i : -1)).map((g) => g.f)
    filme = nous(t, ctx, { gens: (k) => (k === 2 ? bleus : public_.map((g) => g.f).filter((f) => f.ville === k)), cache: (on) => montre(!on) }, () => { filme = null, (cam = null), t.pose(H.x, 150.2, OUEST), t.foule(0.25), debut() })
  } else debut()
  // The net is not hung yet, nobody is on the roof; the ladders are there, far behind.
  function montre(on) {
    N.montre(on)
    for (const o of [me, T.D, G?.D, ...(renfort === 'avant' ? Object.values(amis).map((o) => o.D) : [])]) o?.montre(on)
  }

  // The end: the net, somebody who laughs, and far away a beam.
  const O = {}
  function petales() {
    const osei = double(t, visages.osei, -18.4, 154.6, SUD - 0.15), y = () => N.y(osei.x, osei.z) - 0.42
    osei.porte = () => ({ x: osei.x, z: osei.z, y: y(), yaw: osei.yaw, v: 0 })
    osei.tient(ASSIS, { sec: true })
    osei.humeur = 'joie'
    osei.vie = (o, time) => { const k = O.triste ? 0 : 1; o[6] += k * (0.1 + 0.05 * sin(time * 15)), (o[9] += k * 0.16) }
    for (const g of tous) if (g.etat === 'filet') {
      // Nobody sits on her, nor between her and us.
      const k = clamp(((g.a.x + 18.4) * -1.5 + (g.a.z - 154.6) * 2.7) / 9.54)
      if (hypot(g.a.x + 18.4 + 1.5 * k, g.a.z - 154.6 - 2.7 * k) < 0.8 + 0.25 * k) g.f.shown = false
    }
    N.pese({ x: osei.x, z: osei.z })
    t.lampes.pose({ sorte: RONDE, x: -17.5, y: N.y(-17.5, 156.1) + 0.02, z: 156.1, taille: 0.75, feu: 1, force: 1.1 })
    // Far away, by the light of two lamps, twelve people bend over something long.
    const B = { x: 3, z: 171.5, yaw: -0.5, y: 0.3, but: 0.3 }, c = cos(B.yaw), s = sin(B.yaw), bois = vu ? belier(ctx.root, ctx.game.celMat) : { prises: [] }
    const equipe = [...public_].sort((p, q) => hypot(p.f.p.x - B.x, p.f.p.z - B.z) - hypot(q.f.p.x - B.x, q.f.p.z - B.z)).slice(0, bois.prises.length).map((g, i) => {
      const o = bois.prises[i], { f } = g
      g.joie = 0
      Object.assign(f, { etat: 'scene', solide: false, fige: 1e9, yaw: B.yaw, nom: '' })
      f.p.set(B.x + o.x * c + o.z * s, 0, B.z - o.x * s + o.z * c)
      army.play(f, 'genou', { fade: 0 })
      return { f, m: o.side > 0 ? 'G' : 'D' }
    })
    for (const k of [-3.6, 3.6]) t.lampes.pose({ sorte: RONDE, x: B.x + k * s, y: 0.35, z: B.z + k * c, taille: 1.2, feu: 1, force: 2 })
    const leve = () => { B.but = 0.72, son.bois(14, 1), equipe.forEach(({ f, m }) => t.apres(0.22 * h(), () => army.play(f, 'belierAttend' + m, { fade: 0.35 }))) }
    const place = () => vu && (bois.position.set(B.x, B.y, B.z), (bois.rotation.y = B.yaw))
    place()
    if (vu) t.props.add({ update(dt) { B.y += (B.but - B.y) * pas(5, dt), place() }, clear() { bois.removeFromParent(), bois.traverse((o) => o.geometry?.dispose()) } })
    t.plan([
      { de: [-19.8, 2.75, 157.2], vers: [-18.2, 2.3, 154.6], de2: [-19.5, 2.65, 156.7], fov: 36, s: 7.4, vide: 0.9, quand: [[3.4, () => { O.triste = true, osei.humeur = 'peine' }]], dit: [[0.7, 'osei', 'Je n’avais plus ri depuis la cloche.', { mood: 'joie' }], [4.2, 'osei', 'Il aurait adoré ça.', { mood: 'peine' }]] },
      { de: [-20.5, 15.2, 146.6], vers: [2.4, 0.9, 171], de2: [-19.6, 14.8, 147.2], fov: 25, s: 6.2, quand: [[2.5, leve]], dit: [[1.2, 'Une voix', 'Un. Deux. Levez !'], [3, 'takeru', 'Ils soulèvent quoi, là-bas ?', { mood: 'peur' }]] },
    ], () => { run.gouttiere = 0, (fini = true) })
  }

  return {
    get etat() { return { gouttiere: true, etape, vague, H, E, train, assis, places, tous, renforce, occupe: occupe().length, BOUT, MAIN, N, tombes, versees } },
    update(dt, time, i) {
      if (filme && t.film) return {}
      if (filme) return { hold: true, view: filme.vue ?? vue(dt) }
      temps += dt
      if (fini) return { done: true, hold: true, view: vue(dt) }
      // Forty-eight people in the air deserve a slower second.
      lent += ((etape === 'fete' && age > 0.7 && age < 2.6 && !calme ? 0.42 : 1) - lent) * pas(6, dt)
      const d = dt * lent
      if (etape === 'fete') {
        const avant = age
        age += dt
        if (avant < 1.05 && age >= 1.05) D.vol = { t: 0, dt: 0, de: { x: D.x, y: D.y, z: D.z }, a: { x: -17, z: 153.4 } }, D.prend('g', null).prend('d', null), D.tient(ASSIS, { vite: 9 }), (D.humeur = 'joie')
        if (avant < 2.9 && age >= 2.9) t.crie('densuke', 'Qui a donné cet ordre ? Encore ! Qui a donné cet ordre ?', { mood: 'joie' })
        if (age > 6.4 && !O.film) O.film = true, petales()
      }
      if (D.vol) D.vol.dt = d
      if (etape === 'jeu') vagues(dt), ensemble(), court(dt, i), aident(dt)
      if (etape === 'complet' && complet(dt)) return { failed: 'Le mur est complet.', hold: true, view: vue(dt) }
      if (etape !== 'jeu') H.E = null
      for (const o of pousseurs) o.v_ = o.vmax
      graisse_(d)
      for (const e of E) echelle_(e, d)
      tend(d)
      for (const g of tous) {
        if (g.etat === 'monte') surEchelle(g, d)
        else if (g.etat === 'vole') enLair(g, d)
        else if (g.etat === 'filet' || g.etat === 'sort') dansFilet(g, d)
        else if (g.etat === 'attend') surHerbe(g, d)
        else if (g.etat !== 'glisse') surToit(g, d)
      }
      regardent(dt)
      lumieres()
      if (etape === 'fete') me.tient(DEBOUT, { vite: 8 }), me.prend('g', null).prend('d', null), (H.v = 0)
      if (hypot(t.hero().x - H.x, t.hero().z - 150.2) > 0.5) t.pose(H.x, 150.2, H.yaw)
      if (t.film) return {}
      const L = E.filter((e) => e.etat === 'accroche' && e.v < 0.4 && (!e.train || e.train === 1)).sort((p, q) => p.x - q.x), but = L[0]
      t.ui.etat.troupe = [{ nom: 'Assis sur le toit', nombre: assis + ' sur ' + PLEIN, valeur: assis / PLEIN, bas: false }]
      t.ui.etat.touche = etape !== 'jeu' ? null : H.E ? { text: H.E.train && !train.parti ? 'Recule, et prends de l’élan' : 'Pousse', garde: !!H.force } : H.proche ? { text: H.proche.train ? 'Cours, puis tiens' : 'Tiens pour pousser', garde: false } : but ? { text: 'Cours derrière l’échelle', garde: false } : null
      return { hold: true, view: vue(dt), target: etape === 'jeu' && but && !H.E ? { name: but.train ? 'Les huit échelles' : 'Une échelle', x: but.x - MAIN, z: 147.4 } : undefined }
    },
    clear() { son.glisse?.(0, 0) },
  }
  // The speed of whoever pushes is written `v` for the ladder and for the runner.
  function graisse_(dt) { const v = pousseurs.map((o) => o.v); pousseurs.forEach((o) => (o.v = o.vmax)), graisse(dt), pousseurs.forEach((o, k) => (o.v = v[k])) }
})

const HOP = [
  [['Un grimpeur', 'On peut la refaire ?', { mood: 'joie' }]],
  [['takeru', 'Ils refont la queue. Ils refont vraiment la queue.', { mood: 'doute' }]],
  [['Une grimpeuse', 'J’ai perdu une botte là-haut. J’y retourne.', { mood: 'joie' }]],
  [['densuke', 'On ne rit pas pendant un assaut !', { mood: 'colère' }], ['Un grimpeur', 'On ne rit pas ! On tombe !', { mood: 'joie' }]],
]
const PEIGNE = [
  [['takeru', 'Trois d’un coup ! Recommence, je n’ai pas tout vu !', { mood: 'joie' }]],
  [['Une grimpeuse', 'C’était mon tour d’être en haut !', { mood: 'colère' }], ['Un grimpeur', 'On y retourne, tu passes devant.']],
]
const SENA = ['Cinquième crochet. Une seconde. Là.', 'À gauche. Deux respirations.', 'Encore à gauche. Ils sont fatigués, ils posent trop fort.', 'La dernière. Elle penche déjà.']
const ELAN = [
  ['takeru', 'Ça ne bouge pas d’un doigt. Recule jusqu’au bout, et cours !'],
  ['densuke', 'Quarante-huit ! Vous en voulez quarante-neuf ? Je monte aussi !', { mood: 'colère' }],
  ['takeru', 'Ce n’est pas les bras qu’il faut. C’est les jambes !'],
]
const COUPS = [
  ['densuke', 'On a bougé ? Qui a bougé ? Personne ne bouge !', { mood: 'peur' }],
  ['Une grimpeuse', 'Encore un ! Allez, encore un !', { mood: 'joie' }],
]
