import { Group, Vector3 } from 'three'
import { Batch, LIGHT, WOOD, tint } from '../../../geo.js'
import { MINEUR, RONDE } from '../armee/lanternes.js'
import { belier, dalles } from '../armee/siege.js'
import { DEBOUT, double, pose } from '../double.js'
import { acte } from '../theatre.js'
import { visages } from '../visages.js'
import { bol } from '../rives/marmite.js'
import { CROCHETS } from '../armee/porte.js'
import { BOIS, GOND, NORD, SUD, armure, choix, habitant, monte } from './lieu.js'
import { banc, gant, tapis } from './objets.js'

// « Ouvrez ». Twelve people and a beam against a gate. Held, the bar takes the
// blow; let go, the gate opens and the blow has nowhere to go: they cross the
// yard at full speed and end up in the mats of the stadium, very embarrassed.
//
// Everything follows from the door. Held it is shut, let go it is open. A beam
// that finds it shut breaks notches; an open door with nobody in it lets the
// crowd in. The light between the two leaves tells who is coming.
const { min, max, abs, sin, cos, asin, hypot, atan2, exp, floor, sqrt, PI } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), wrap = (a) => atan2(sin(a), cos(a)), pas = (k, dt) => 1 - exp(-k * dt)
const TOUR = 1.154, LARGE = 9.55, POINTE = 2.8, VITE = 7, DEPART = 178, FIN = { x: 3, z: 113.5 }, CAM = { x: -0.5, y: 2.6, z: 121.2 }
const CHOC = BOIS + POINTE, PASSE = 0.37, OUVERT = 0.5, SOIRS = 3, PASSAGES = 4

// ---- how a body leans on a leaf --------------------------------------------
const POUSSE = pose(DEBOUT, {
  hanches: [0, 0.12, 0.08, -0.16, 0, 0], torse: [-0.2, 0, 0], tete: [0.3, 0, 0],
  g: [-0.23, 0.52, -0.46, -0.8, -0.8, 0.1, 0, -0.9, 0], d: [0.23, 0.52, -0.46, 0.8, -0.8, 0.1, 0, -0.9, 0],
  pg: [-0.15, 0, -0.16, 0.2, 0], pd: [0.16, 0, 0.5, -0.35, -0.4], jambes: 1,
})
// Pushed back by the wood, on both heels.
const GLISSE = pose(POUSSE, { hanches: [0, 0.2, 0.18, 0.2, 0, 0], torse: [-0.12, 0, 0], tete: [0.1, 0, 0], pg: [-0.17, 0.03, -0.26, 0.2, 0.35], pd: [0.17, 0.03, -0.34, -0.2, 0.35], jambes: 1 })
const COURT = pose(POUSSE, { hanches: [0, 0.08, 0, -0.1, 0, 0], jambes: 0 })
const MAIN = pose(DEBOUT, { torse: [0.02, 0.35, 0], tete: [0, 0.5, 0], g: [-0.2, 0.42, -0.4, -0.8, -0.8, 0.1, 0, -0.9, 0], d: [0.26, -0.04, -0.06, 0.5, -0.3, 0.7, 0, 0.12, 0.25] })
const LANCE_ = pose(DEBOUT, { torse: [0, -0.1, 0], d: [0.3, 0.2, -0.24, 0.8, -0.5, 0.3, 0, 0, 1], g: [-0.16, 0.05, -0.16, -0.8, -0.3, 0.3, 0, 0.1, 0.3] })
const PORTE_ = pose(DEBOUT, { torse: [-0.1, 0, 0.05], g: [-0.3, 0.12, -0.14, -0.7, -0.2, 0.4, 0, 0.1, 0.6], jambes: 0 })
// Three fingers, held up for people who are about to count wrong.
const COMPTE = pose(DEBOUT, { torse: [0.02, -0.16, 0], tete: [0.03, -0.3, -0.05], g: [-0.24, 0.24, -0.34, -0.8, -0.8, 0.1, 0.2, -0.3, 0.45] })
const FRAPPE = [
  pose(DEBOUT, { hanches: [0, 0.05, 0, -0.03, 0.16, 0], torse: [-0.1, 0.12, 0], tete: [-0.12, 0.1, 0.06], d: [0.13, 0.44, -0.34, 0.8, -0.7, 0.2, 0, -0.1, 1], g: [-0.24, -0.04, -0.1, -0.5, -0.3, 0.7, 0, 0.12, 0.25] }),
  pose(DEBOUT, { hanches: [0, 0.05, 0, -0.03, 0.16, 0], torse: [-0.13, 0.16, 0], tete: [-0.12, 0.1, 0.06], d: [0.12, 0.45, -0.44, 0.8, -0.7, 0.2, 0, 0.1, 1], g: [-0.24, -0.04, -0.1, -0.5, -0.3, 0.7, 0, 0.12, 0.25] }),
]
const ECOUTE = pose(DEBOUT, { hanches: [0, 0.05, 0, -0.03, 0.16, 0], torse: [-0.1, 0.06, 0.06], tete: [-0.02, -0.5, 0.2], d: [0.14, 0.42, -0.42, 0.8, -0.7, 0.2, 0, -0.9, 0], g: [-0.24, -0.04, -0.1, -0.5, -0.3, 0.7, 0, 0.12, 0.25] })
const BOLS = pose(DEBOUT, { torse: [0.03, 0, 0], tete: [-0.06, 0, 0], g: [-0.24, 0.02, -0.33, -0.8, -0.5, 0.3, 1.5, 0.1, 0.55], d: [0.24, 0.02, -0.33, 0.8, -0.5, 0.3, 1.5, 0.1, 0.55] })

export default acte({ heure: 2, sur: 'Derrière la grande porte', nom: 'Ouvrez' }, (t, ctx) => {
  const { b, army, run, son, vu } = t, h = t.hasard, pierre = choix(ctx, 'iwa')
  run.entailles ??= 24
  const P = monte(t, { ouverte: false, entailles: run.entailles })
  const B = banc(t, -1.8, 126.6, NORD), M = tapis(t, FIN.x, FIN.z)
  let etape = run.belier ? 'attend' : 'film', temps = 0, age = 0, k = 0, vk = 0, bombe = 0, tenu = false, avant = false, force = 0, aide = true, libre = 0, polis = 0
  let rang = run.belier ? max(0, run.belier - 1) : 0, coups = 0, fautes = 0, saute = 0, oeil = 0, ecoute = 0, theta = 0, suit = 0, fini = false, laisse = 0, glisse = 0, muet = 0
  const suite = (e) => {
    etape = e
    age = 0
    if (e === 'coups' || e === 'saute') Object.assign(R, { z: e === 'saute' ? 170 : coups ? 160 : 163, x: 0, yaw: 0, v: 0, arriere: false, ouvre: e === 'saute', recul: 0 })
    if (e === 'saute') aide_auto = true
  }
  const fenetre = () => (armure(ctx) ? 0.9 : 0.7) + (fautes || t.essai ? 0.3 : 0) + (pierre === 'ouvrir' && rang > 0 ? 0.35 : 0) + 0.12 * min(4, t.essai)

  // ---- a place against a leaf, `L` metres from its hinge and `d` off its middle
  const contre = (s, L, d) => { const a = TOUR * k; return { x: s * (GOND.x - L * cos(a) + d * sin(a)), z: GOND.z - L * sin(a) - d * cos(a), yaw: atan2(s * sin(a), -cos(a)) } }
  const peau = (s, L, y) => { const q = P.peau(s < 0 ? 0 : 1, clamp(L / LARGE), y), o = contre(s, L, GOND.z - q.z + 0.02); return { x: o.x, y, z: o.z } }

  // ---- the ones who hold it ------------------------------------------------
  const appuis = [['hero', -1, 8.75, 1.5], ['genjiro', 1, 7.7, 1.52], ['takeru', -1, 7.1, 1.56]].map(([who, s, L, y]) => {
    const q = contre(s, L, 1), D = double(t, who, q.x, q.z, SUD), o = { D, s, L, y, d: 1, x: q.x, z: q.z, yaw: SUD, v: 0, sens: 0 }
    D.marche = true
    D.porte = (dt) => {
      const n = contre(s, L, o.d), v = hypot(n.x - o.x, n.z - o.z) / max(dt, 1e-3), av = (n.x - o.x) * -sin(n.yaw) + (n.z - o.z) * -cos(n.yaw)
      o.v += (v - o.v) * pas(18, dt)
      o.sens += (Math.sign(av) * min(1, v / 1.4) - o.sens) * pas(16, dt)
      Object.assign(o, { x: n.x, z: n.z, yaw: n.yaw })
      return { x: n.x, z: n.z, y: t.sol(n.x, n.z), yaw: n.yaw, v: o.sens > 0.2 ? o.v : 0 }
    }
    return o
  })
  const [H, G, T] = appuis, M_ = double(t, 'mio', 5.75, 114.5, 1.15)
  M_.tient(BOLS)
  // Six bowls on a tray that was a drawer this morning.
  const plateau = vu ? new Group() : null, bols = []
  if (vu) {
    const q = new Batch()
    q.box(0, 0, 0, 0.5, 0.018, 0.33, 0x8a5b36, 0.004, WOOD)
    for (const c of [-1, 1]) q.box(0, 0.022, c * 0.158, 0.5, 0.045, 0.014, tint(0x8a5b36, 0.8), 0.003, WOOD), q.box(c * 0.243, 0.022, 0, 0.014, 0.045, 0.302, tint(0x8a5b36, 0.86), 0.003, WOOD)
    q.mesh(plateau, ctx.game.celMat)
    for (let i = 0; i < 6; i++) bols.push(bol(plateau, ctx.game.celMat)), bols[i].position.set(-0.155 + 0.155 * (i % 3), 0.01, i < 3 ? -0.075 : 0.075)
    ctx.root.add(plateau)
  }
  const pg = new Vector3(), pd = new Vector3()
  function sert() {
    if (!plateau) return
    const a = M_.yaw
    M_.os('g', pg, [0, -0.06, 0])
    M_.os('d', pd, [0, -0.06, 0])
    plateau.position.set((pg.x + pd.x) / 2 - 0.1 * sin(a), (pg.y + pd.y) / 2 + 0.045, (pg.z + pd.z) / 2 - 0.1 * cos(a))
    plateau.rotation.y = a
  }
  // A bowl leaves the tray and waits beside whoever got it.
  function donne(i, x, z) { const g = bols[i]; if (g) ctx.root.add(g), g.position.set(x, t.sol(x, z) + 0.09, z) }
  function tiennent() {
    for (const o of appuis) {
      const { D, s, L, y } = o, moi = tenu || aide || force > 0
      const mou = 0.3 * bombe
      if (o.sens < -0.3) D.tient(GLISSE, { vite: 20 })
      else if (o.sens > 0.3) D.tient(COURT, { vite: 16 })
      else if (moi) D.tient(POUSSE, { vite: 14 })
      else D.tient(o === G ? LANCE_ : MAIN, { vite: 9 })
      o.d += ((moi || o.sens < -0.3 ? 0.99 + mou : 1.12) - o.d) * 0.2
      // Hands lie on the wood wherever the wood went. Genjirô's right one has the spear.
      const plat = moi || abs(o.sens) > 0.3, e = 0.23, dr = s < 0 ? -e : e
      D.prend('d', o === G && saute > 0.4 ? () => prise : plat ? peau(s, L + dr, y) : null)
      D.prend('g', plat || o !== G ? peau(s, L - dr, y) : null)
      D.regarde(etape === 'dedans' || etape === 'sortie' ? { x: R.x, y: 1, z: R.z } : null)
    }
  }
  // The spear: across the two hooks, or upright in the fist of its owner.
  let prise = { x: 0, y: 1.3, z: 137 }
  function lance(dt) {
    const but = k > 0.04 ? 1 : 0
    saute += clamp(but - saute, -dt / 0.34, dt / 0.26)
    if (saute <= 0) return P.lance(null)
    const e = saute * saute * (3 - 2 * saute), a = G.yaw, dx = 0.36, dz = -0.3
    const pied = { x: G.x + dx * cos(a) + dz * sin(a), z: G.z - dx * sin(a) + dz * cos(a) }, haut = t.sol(pied.x, pied.z) + 1.97
    prise = { x: pied.x, y: haut - 0.72, z: pied.z }
    P.lance({ x: pied.x * e, y: CROCHETS.y + (haut - CROCHETS.y) * e + 0.55 * sin(PI * e), z: CROCHETS.z + (pied.z - CROCHETS.z) * e - 0.5 * sin(PI * e), ry: 0, rz: (PI / 2) * e })
  }

  // ---- the beam, and the twelve of them ------------------------------------
  const poutre = vu ? belier(ctx.root, ctx.game.celMat) : { prises: Array.from({ length: 12 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * 0.72, z: -1.95 + 0.78 * (i >> 1), side: i % 2 ? 1 : -1 })) }
  const bois = poutre.g ?? poutre
  const R = { x: 0, z: DEPART, y: 0.72, yaw: 0, v: 0, sol: 0, tangue: 0 }
  const V = visages.isokichi, I = double(t, V, -0.72, DEPART - 1.95, NORD)
  if (vu) for (const s of [-1, 1]) I.objet(s > 0 ? 'd' : 'g', gant(ctx.game.celMat, s), { p: [0, 0, 0] })
  const porteurs = poutre.prises.map((p, i) => {
    const o = { ...p, i, m: p.side > 0 ? 'G' : 'D', geste: '', at: { x: 0, z: 0 }, lache: 0, assis: 0 }
    // The first one on the near side is Isokichi.
    if (i) Object.assign((o.f = habitant(t, 1, p.x, DEPART + p.z, NORD, { kit: 'libre', body: [2, 1, 7, 0, 5, 1, 2, 7, 0, 1, 2, 4][i] })), { etat: 'scene', solide: false, fige: 1e9 })
    return o
  })
  // On the shoulders of the crowd, over the yard, and on its own again.
  const chemin = (z) => { const u = clamp((BOIS - z) / (BOIS - FIN.z)); return FIN.x * u * u * (3 - 2 * u) }
  const prend = (o, nom, extra) => { if (o.geste !== nom) (o.geste = nom), army.play(o.f, nom, { fade: 0.16, at: (o.i * 0.17) % 1, ...extra }) }
  let lacheur = false, X = { x: -2, z: 134, yaw: 0.577 }
  // Outside, a step from the leaf, where one stands to knock. It follows the leaf.
  const place_ = () => { const L = 8.95, a = TOUR * k, q = P.peau(0, L / LARGE, 1.3, true), o = contre(-1, L, GOND.z - q.z - 0.52); Object.assign(X, { x: o.x, z: o.z, yaw: atan2(sin(a), cos(a)) }) }
  function ensemble(dt) {
    const c = cos(R.yaw), s = sin(R.yaw), marche = R.v > 0.3, court = R.v > 4.4
    for (const o of porteurs) {
      const x = R.x + o.x * c + o.z * s, z = R.z - o.x * s + o.z * c, d = hypot(x - o.at.x, z - o.at.z)
      Object.assign(o.at, { x, z })
      if (o.assis) { assis(o, dt); continue }
      if (!o.f) {
        if (lacheur) continue
        I.montre(vus())
        continue
      }
      const { f } = o
      f.p.x = x, f.p.z = z, f.yaw = R.yaw + (R.arriere ? PI : 0)
      f.v = R.v
      f.shown = vus()
      if (R.arriere) prend(o, court ? 'belier' + (o.m === 'G' ? 'D' : 'G') : marche ? 'belierMarche' + (o.m === 'G' ? 'D' : 'G') : 'belierAttend' + (o.m === 'G' ? 'D' : 'G'))
      else prend(o, court ? 'belier' + o.m : marche ? 'belierMarche' + o.m : 'belierAttend' + o.m)
      if (d < 1) army.advance(f, 0, d)
      b.pose(f)
    }
    R.sol = t.sol(R.x, R.z)
    R.y += ((porteurs[0].assis ? 0.37 : 0.72) - R.y) * pas(porteurs[0].assis ? 11 : 6, dt)
    R.tangue += (((court ? 0.05 : 0.015) * sin(temps * (court ? 10.4 : 6)) * min(1, R.v)) - R.tangue) * pas(12, dt)
    if (vu) bois.position.set(R.x, R.sol + R.y + 0.4 * R.tangue, R.z), bois.rotation.set(0.35 * R.tangue, R.yaw + (R.arriere ? PI : 0), 0, 'YXZ'), (bois.visible = vus())
  }
  // Nobody pays for what a shut gate hides.
  const vus = () => R.z < 140 || k > 0.02 || t.film
  I.porte = (dt) => {
    const o = porteurs[0]
    if (lacheur) {
      place_()
      const dx = X.x - I.x, dz = X.z - I.z, d = hypot(dx, dz), q = min(d, dt * min(3.4, 0.4 + 3 * d))
      const x = I.x + (d ? (dx / d) * q : 0), z = I.z + (d ? (dz / d) * q : 0)
      return { x, z, y: t.sol(x, z), yaw: I.yaw + wrap((d > 0.3 ? atan2(-dx, -dz) : X.yaw) - I.yaw) * pas(8, dt), v: q / max(dt, 1e-3) }
    }
    const { x, z } = o.assis ? o.but : o.at, yaw = R.yaw + (R.arriere ? PI : 0)
    return { x, z, y: t.sol(x, z) + (o.assis ? 0.02 : 0), yaw: o.assis ? o.cap : yaw, v: o.assis ? 0 : R.v }
  }
  I.marche = true
  const CHUTE = pose(DEBOUT, { hanches: [0, 0.72, 0.24, 0.5, 0, 0], torse: [-0.24, 0, 0], tete: [0.12, 0, 0], g: [-0.36, -0.12, 0.2, -0.6, -0.2, 0.8, 0, -0.7, 0], d: [0.36, -0.12, 0.2, 0.6, -0.2, 0.8, 0, -0.7, 0], pg: [-0.17, 0.02, -0.5, 0.2, 0.4], pd: [0.18, 0.02, -0.42, -0.3, 0.3], jambes: 1 })
  function isokichi() {
    const o = porteurs[0], main = 'd'
    if (lacheur || o.assis) return I.prend('g', null), I.prend('d', null), void (o.assis ? I.tient(CHUTE, { vite: 13 }) : I.v > 0.4 && I.tient(DEBOUT, { vite: 9 }))
    // The grip is on his right going in, and still on the beam's own side going out.
    const c = cos(R.yaw), s = sin(R.yaw), gx = -0.585, x = R.x + gx * c + o.z * s, z = R.z - gx * s + o.z * c, cote = R.arriere ? 'g' : main
    I.tient(etape === 'film' ? COMPTE : PORTE_, { vite: etape === 'film' ? 5 : 12 })
    I.prend(cote === 'd' ? 'd' : 'g', { x, y: R.sol + R.y + 0.17, z }).prend(cote === 'd' ? 'g' : 'd', null)
  }
  // Twelve people in the mats: each one keeps the way they fell.
  function assis(o, dt) {
    if (!o.f) return
    const { f } = o, q = pas(9, dt)
    f.p.x += (o.but.x - f.p.x) * q, f.p.z += (o.but.z - f.p.z) * q
    f.yaw += wrap(o.cap - f.yaw) * pas(7, dt)
    f.lift = M.dur * 0.9
    f.v = 0
    b.pose(f)
  }
  function tombe() {
    M.pousse(rang > 1 ? 0.7 : 1)
    son.chute(4), son.bois(5, 0.8), son.souffle(0.7, 0.5)
    t.secoue(0.35)
    t.dust.souffle(FIN.x, 0.1, FIN.z - 1.5, { n: 14, r: 2.2, size: 0.8, life: 1.6, alpha: 0.32, colour: 0xd8cda8 })
    for (const o of porteurs) {
      if (lacheur && !o.f) continue
      const c = o.side, u = h()
      Object.assign(o, { assis: 1, but: { x: R.x + c * (1.02 + 0.35 * u), z: R.z + o.z - 0.35 + 0.4 * (h() - 0.5) }, cap: c > 0 ? 0.9 - 1.6 * u : -0.9 + 1.6 * u })
      if (o.f) t.apres(0.05 * o.i * u, () => { if (o.assis) prend(o, 'chute', { fade: 0.1, again: true, at: 0.2 }), t.apres(0.85, () => o.assis && prend(o, 'assis', { fade: 0.3 })) })
    }
  }
  function debout_() {
    for (const o of porteurs) { o.assis = 0; if (o.f) (o.f.lift = 0), (o.geste = '') }
  }

  // ---- the crowd outside, polite by nature, curious by trade ---------------
  const foule = [], dedans = []
  for (let i = 0; i < 118; i++) {
    const c = i % 2 ? 1 : -1, r = floor(i / 14)
    let x = c * (2.15 + 1.02 * (floor(i / 2) % 7) + 0.4 * h())
    const z = 141.6 + 2.3 * r + 0.9 * h()
    if (z > 156.5 && abs(x) < 4.6) x += c * 2.6
    const f = habitant(t, (floor(r * 0.8) + (c > 0 ? 1 : 0)) % 5, x, z, NORD, { kit: i % 11 === 3 ? 'lanterne' : 'libre' })
    Object.assign(f, { etat: 'scene', solide: false, fige: 1e9 })
    foule.push({ f, x, z, hx: x, hz: z, etat: 'place', geste: '', v: 0, rang: i })
  }
  function va(g, x, z, vit, dt, cap = null) {
    const { f } = g, dx = x - f.p.x, dz = z - f.p.z, d = hypot(dx, dz), q = min(d, vit * dt)
    if (d > 1e-3) f.p.x += (dx / d) * q, f.p.z += (dz / d) * q
    g.v += (q / max(dt, 1e-3) - g.v) * pas(10, dt)
    f.v = g.v
    if (q > 1e-4) army.advance(f, 0, q)
    const lampe = f.kit === 'lanterne', nom = d > 0.12 ? (g.v > 2.4 ? (lampe ? 'eclaireCourse' : 'courseLibre') : lampe ? 'eclaireMarche' : 'marcheLibre') : g.repos ?? (lampe ? 'eclaire' : 'regarde')
    if (g.geste !== nom) (g.geste = nom), army.play(f, nom, { fade: 0.2 })
    f.yaw += wrap((d > 0.3 ? atan2(-dx, -dz) : cap ?? atan2(f.p.x, f.p.z - 137)) - f.yaw) * pas(9, dt)
    return d
  }
  const SIEGES = Array.from({ length: 30 }, (_, i) => ({ x: 3.7 + 0.98 * (i % 3) + 0.2 * h(), z: 131.2 - 1.15 * floor(i / 3) + 0.2 * h() }))
  function monde(dt) {
    const voit = k > 0.02 || t.film
    for (const g of foule) {
      if (g.etat === 'place') {
        g.f.shown = voit
        if (!voit) { g.f.p.x = g.x, g.f.p.z = g.z; continue }
        va(g, g.x, g.z, 1.6, dt)
      } else if (g.etat === 'court') {
        g.f.shown = voit || g.f.p.z < 139
        // The wood is back before them: they stop with their nose on it.
        va(g, g.tx, max(g.tz, k < 0.16 ? BOIS + 0.5 + g.recul : g.tz), 5.6, dt)
        if (k < 0.02 && g.f.p.z > BOIS) g.etat = 'place'
      } else if (g.etat === 'entre') {
        g.f.shown = true
        // Up to the gap, through it, and only then to a seat.
        const but = [{ x: g.par, z: 140.3 }, { x: g.par, z: 132.9 }, g.siege][g.etape]
        if (va(g, but.x, but.z, 5.2, dt, atan2(g.siege.x, g.siege.z - 128)) < (g.etape < 2 ? 0.4 : 0.15) && g.etape++ === 2) (g.etat = 'assis'), (g.repos = 'assis'), (g.geste = '')
      } else if (g.etat === 'assis') va(g, g.siege.x, g.siege.z, 1, dt, atan2(g.siege.x - 0.6, g.siege.z - 124))
      else if (g.etat === 'file') { g.f.shown = true; const passe = g.f.p.z > 134.2; if ((g.part -= dt) < 0) va(g, passe ? clamp(g.f.p.x, -1.3, 1.3) : g.siege.x, passe ? 133.8 : g.siege.z, 5, dt, g.cap) }
      b.pose(g.f)
    }
  }
  // Those who were nearest run after the beam, and hope.
  function courent() {
    const pres = foule.filter((g) => g.etat === 'place').sort((p, q) => p.f.p.z + abs(p.f.p.x) - q.f.p.z - abs(q.f.p.x)).slice(0, 22)
    pres.forEach((g, i) => Object.assign(g, { etat: 'court', tx: (i % 3 - 1) * 0.72 + 0.2 * h(), tz: 136 + 0.8 * floor(i / 3), recul: 0.75 * floor(i / 3), repos: null }))
  }
  function entrent(n) {
    const list = foule.filter((g) => g.etat === 'court' || g.etat === 'place').sort((p, q) => abs(p.f.p.x) + p.f.p.z - abs(q.f.p.x) - q.f.p.z).slice(0, n)
    for (const g of list) { g.etat = 'entre', (g.etape = g.f.p.z < 140.6 ? 1 : 0), (g.par = 1.5 * (h() - 0.5)), (g.siege = SIEGES[dedans.length % 30]), (g.repos = null); dedans.push(g) }
    son.gravier(0.8)
  }

  // ---- light: what the slit says, and the lamps on both sides ---------------
  const lames = [[0.06, 1.34], [1.34, 1.84], [1.84, 6.4]].map(([a, c]) => {
    if (!vu) return { s: 1, but: 1 }
    const q = new Batch(), g = new Group()
    q.box(0, (a + c) / 2, 0, 0.13, c - a, 0.02, 0xffd08a, 0, LIGHT)
    q.mesh(g, ctx.game.celMat)
    g.position.set(0, 0, GOND.z + 0.12)
    ctx.root.add(g)
    return { g, s: 1, but: 1 }
  })
  const trait = t.marque({ kind: 4, x: 0, z: 133.2, w: 0.9, d: 4.6, yaw: 0, colour: [1, 0.74, 0.38], force: 0.55 })
  const seuil = [-1, 1].map((s) => t.lampes.pose({ x: 1.5 * s, y: 1.7, z: 140.4, taille: 0.001, feu: 0, force: 1.1 }))
  t.lampes.pose({ sorte: RONDE, x: -9.35, y: 2.5, z: 130.4, taille: 1.1, force: 1 })
  t.lampes.pose({ sorte: MINEUR, x: -3.2, y: t.sol(-3.2, 125.9), z: 125.9, yaw: 0.4, taille: 1.15, force: 0.95 })
  t.lampes.pose({ sorte: MINEUR, x: 6.4, y: t.sol(6.4, 112.4), z: 112.4, yaw: 2, taille: 1.15, force: 1.1 })
  t.lampes.pose({ sorte: MINEUR, x: 0.4, y: t.sol(0.4, 110.6), z: 110.6, yaw: 1, taille: 1.1, force: 1 })
  // The lamp somebody holds beside the lens, for the one who speaks.
  const visageur = t.lampes.pose({ x: -2.6, y: 2.3, z: 160.4, taille: 0.001, feu: etape === 'film' ? 0.8 : 0, force: 1 })
  const HAIE = pierre === 'ouvrir' ? 10 : pierre === 'graver' ? 2 : 1, haie = []
  const lampes_ = () => { for (let i = 0; i < HAIE; i++) { const c = i % 2 ? 1 : -1, z = 143.6 + 2.7 * (i >> 1), x = HAIE === 1 ? 0.95 : c * 1.75; haie.push(t.lampes.pose({ sorte: MINEUR, x, y: t.sol(x, z), z, yaw: c, taille: 1.15, feu: 0, force: 1.1 })), (haie.at(-1).but = 1) } }
  let murs = null
  function renfort() {
    if (haie.length) return
    lampes_()
    if (pierre === 'ouvrir') t.crie('gora', 'Éclairez-leur la route, mes cailloux ! Tant qu’à entrer, qu’ils voient où ils mettent les pieds !', { mood: 'joie' })
    else if (pierre === 'graver') {
      if (vu) murs = dalles(ctx.root, ctx.game.celMat, { lieux: Array.from({ length: 12 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * 2.05, z: 142.4 + 1.5 * (i >> 1), yaw: (i % 2 ? 1 : -1) * (PI / 2) })) })
      t.dis([['dogo', 'On les avait apportées pour vous. Vous, vous les avez déjà lues. On les retourne.'], ['teppei', 'Article douze : un mur se lit du côté de celui qui pousse. Je viens de le trouver.', { mood: 'ruse' }]])
    } else t.dis([['genjiro', 'Quelqu’un a laissé une lampe sur la route. On ne laisse pas une lampe allumée pour rien.', { mood: 'doute' }]])
  }
  function lumiere(dt) {
    const reste = etape === 'vient' || etape === 'coups' || etape === 'saute' ? (R.z - CHOC) / max(1, R.v) : 9, f = fenetre()
    // Their shadow shuts the slit from the bottom, all at once.
    const noir = R.v > 3 && reste < f && reste > -0.5
    lames[0].but = lames[1].but = noir ? 0 : 1
    lames[2].but = noir ? 0.32 : 1
    if (oeil > 0) lames[1].but = 0
    for (const l of lames) {
      l.s += (l.but - l.s) * pas(l.but < l.s ? 26 : 9, dt)
      if (l.g) (l.g.visible = l.s > 0.03 && k < 0.05), (l.g.scale.x = max(0.02, l.s))
    }
    const clair = k > 0.05 ? 1 : 0.2 + 0.8 * lames[0].s
    trait.force = 0.5 * clair * (1 + 0.5 * min(1, k * 3))
    if (trait.w !== undefined && abs(trait.w - (0.9 + 5 * k)) > 0.12) (trait.w = 0.9 + 5 * k), (trait.dirty = true)
    for (const l of seuil) (l.but = 0.45 * lames[0].s + 0.55 * min(1, k * 4)), (l.x = Math.sign(l.x) * (1.5 + 0.8 * k))
    return noir
  }

  // ---- the door -------------------------------------------------------------
  const passage = () => R.z - POINTE < BOIS + 0.2 && R.z + POINTE + 0.5 > GOND.z - LARGE * sin(TOUR * k) - 0.2 && R.ouvre
  function porte_(dt) {
    let but = tenu || aide || force > 0 ? 0 : OUVERT
    if (etape === 'film' || etape === 'coups') but = 0
    let min_ = 0
    // Somebody stands on the threshold with a hand on the wood: it does not shut on him.
    if (lacheur || laisse > 0) min_ = 0.44
    if (passage()) {
      // Its tip rides on the two leaves, then the shoulders of twelve people do.
      const e = clamp((BOIS - (R.z - POINTE)) / LARGE, 0, 0.999)
      min_ = max(min_, min(0.46, asin(e) / TOUR))
      but = max(but, 0.4)
    }
    const vite = but > k ? 0.9 : 0.62
    vk += (clamp((but - k) * 9, -vite, vite) - vk) * pas(14, dt)
    const k0 = k
    k = clamp(max(k + vk * dt, min_), 0, 0.6)
    if (k > 0 && k < 0.012 && but === 0) k = 0
    if (k0 > 0.02 && k <= 0.02) son.bois(2, 0.9), (bombe = max(bombe, 0.18))
    if (k0 <= 0.02 && k > 0.02) son.craque(0.25, 3)
    if (k - k0 > 0.004 && (glisse -= dt) < 0) { glisse = 0.05; for (const o of appuis) t.dust.souffle(o.x, 0.06, o.z, { n: 1, r: 0.15, size: 0.4, life: 0.7, alpha: 0.28, colour: 0xc9bb98 }) }
    bombe *= exp(-3.2 * dt)
    P.ouvert = k
    P.bombe = bombe
  }
  function choc(fort) {
    bombe = fort
    muet = 0.3
    t.foule(0)
    t.secoue(1)
    son.impact(1), son.tambour(0.9, 2), son.bois(0, 1.5)
    P.coup(0.06)
    for (let i = 0; i < 2; i++) { const q = P.saute(h); if (q) t.dust.copeaux(q.x, q.y, q.z, { n: 6, force: 1.6, size: 0.05, colour: 0xe3b981 }) }
    run.entailles = P.reste
    t.dust.voile?.(0, 3.2, 137.4, 3.2, { n: 5, size: 1.6, life: 1.8, alpha: 0.2 })
    // Eleven metres of dust fall off the lintel, on everybody.
    for (let i = 0; i < 6; i++) t.dust.souffle(-4 + 8 * h(), 5 + 3 * h(), 137.2, { n: 2, r: 0.4, size: 0.5, life: 1.8, alpha: 0.22, colour: 0xcdbf9d, force: 0.2 })
  }

  // ---- a mistake, and what everybody says about it --------------------------
  function erreur(cle, list) {
    fautes++
    run.erreurs = (run.erreurs ?? 0) + 1
    if (fautes >= SOIRS) return void deborde()
    const l = t.pioche(cle, list)
    if (l) t.dis([l])
  }
  function deborde() {
    suite('foule')
    run.failures = (run.failures ?? 0) + 1
    force = 0
    aide = false
    t.foule(0.7)
    let i = 0
    for (const g of foule) if (g.etat !== 'assis' && g.etat !== 'entre' && i < 62) {
      // A queue, because it is a queue that people do when nobody knows.
      const r = floor(i / 13), u = i % 13, c = r % 2 ? 12 - u : u
      Object.assign(g, { etat: 'file', repos: null, siege: { x: -7.6 + 1.02 * c, z: 130.6 - 1.25 * r }, part: 0.045 * i, cap: r % 2 ? PI / 2 : -PI / 2 })
      i++
    }
    t.dis([['Une voix', 'C’est par où, la page ?'], ['Une autre', 'On ne sait pas. Il y a quelqu’un devant.'], ['Une voix', 'Alors on se met derrière.'], ['takeru', 'Ils font la queue. On vient de perdre la porte et ils font la queue.', { mood: 'doute' }], ['genjiro', 'Par ici la sortie, s’il vous plaît. On recommence, et cette fois on se quitte bons amis.']])
  }

  // ---- the beam goes where the phase says -----------------------------------
  function cours(dt) {
    age += dt
    const x0 = R.x, z0 = R.z
    if (etape === 'film') { R.z = 166; R.x = 0; R.v = 0 }
    else if (etape === 'coups' || etape === 'saute') {
      if (R.recul > 0) {
        R.z += 1.1 * dt
        R.v = 0
        if ((R.recul -= dt) <= 0) return (attente = coups < 2 ? 4.4 : 6.6), suite('souffle')
      }
      else if (R.z > CHOC || R.ouvre) R.v += (VITE - R.v) * pas(2.4, dt), (R.z -= R.v * dt)
      if (R.z <= CHOC && !(R.recul > 0) && etape === 'coups') {
        const seul = !tenu
        choc(seul ? 1 : 0.75)
        if (seul && coups === 0) t.dust.copeaux(0, 2.1, 137.4, { n: 8, force: 1.4 })
        R.recul = 1.4
        coups++
        t.apres(0.75, () => t.crie('Isokichi', coups === 1 ? 'Et un.' : 'Et deux.'))
        if (coups === 1) t.apres(1.9, () => t.dis([['genjiro', 'Ça, c’était le marchand de peignes. Rentré le lendemain, avec un rhume.']]))
        else t.apres(1.9, () => t.dis([['takeru', 'Et l’autre, celle avec un trou ?'], ['genjiro', 'Un garçon qui comptait les grenouilles. Il en était à neuf cents.']]))
      }
      if (etape === 'saute' && !R.sauta && R.z <= CHOC + 0.6) {
        R.sauta = true
        aide = false
        t.crie('takeru', 'La barre ! Elle a sauté toute seu…', { mood: 'peur' })
        vk = 0.9
        k = max(k, 0.05)
        son.clef(), son.craque(0.4, 1)
      }
      if (etape === 'saute' && R.z < CHOC - 0.4) suite('passe')
    } else if (etape === 'souffle') {
      R.z = DEPART
      if (age > attente) suite(coups < 2 ? 'coups' : 'saute')
    } else if (etape === 'attend') {
      Object.assign(R, { z: DEPART, x: 0, yaw: 0, v: 0, arriere: false, ouvre: false })
      if (k < 0.02 && force <= 0 && !t.parle) {
        attente -= dt
        if (rang === 2 && !run.oeil && attente < 1.6) regard()
        if (attente <= 0 && oeil <= 0) suite('vient')
      }
      if (attente < 1.2 || !aide) aide = aide && attente > 0.9
    } else if (etape === 'vient') {
      const v = VITE + 0.35 * min(3, rang)
      R.v += (v - R.v) * pas(2.2, dt)
      R.z -= R.v * dt
      if (R.stop) { R.v = 0; if (age > R.stop) R.stop = 0, (attente = 1), suite('attend') }
      else if (R.z <= CHOC) {
        // A tenth of a second of mercy: hands are slower than eyes.
        if (!tenu && force <= 0) R.ouvre = true, suite('passe')
        else if (R.z < CHOC - 0.75 || (R.dur = (R.dur ?? 0) + dt) > 0.1) {
          R.dur = 0
          R.z = CHOC
          choc(1)
          R.v = 0
          R.stop = age + 1.3
          erreur('belier.tard', TARD)
        } else R.z = CHOC
      }
    } else if (etape === 'passe') {
      // Twelve people carried by a beam, and not one of them can stop it.
      R.v += (VITE - R.v) * pas(1.5, dt)
      if (R.z < FIN.z + 5) R.v = max(2.4, sqrt(max(4, 2 * 6.4 * (R.z - FIN.z) + 4)))
      R.z -= R.v * dt
      R.x = chemin(R.z)
      if (R.z > 100) R.yaw += wrap(atan2(-(R.x - x0), -(R.z - z0)) - R.yaw) * pas(9, dt)
      if (!R.frole && R.z < 136) R.frole = true, son.souffle(0.8, 0.7), salut()
      if (rang === PASSAGES - 1 && !lacheur && !aide_auto && R.z < 137.6) (lacheur = true), (polis = 1e9)
      if (!R.suivis && R.z + POINTE < 141) R.suivis = true, courent()
      if (R.z <= FIN.z) { R.z = FIN.z; R.v = 0; R.frole = R.suivis = R.sauta = false; tombe(); suite('dedans'); scene() }
    } else if (etape === 'dedans') {
      if (age > duree && !t.parle) { debout_(); suite('sortie'); R.arriere = true; R.v = 0 }
    } else if (etape === 'sortie') sort(dt)
    R.pas = (R.pas ?? 0) + hypot(R.x - x0, R.z - z0)
    if (R.pas > (R.v > 4 ? 1.25 : 0.7) && R.pas < 6) R.pas = 0, pied()
    else if (R.pas >= 6) R.pas = 0
  }
  let attente = run.belier ? 2.4 : 0, duree = 3, aide_auto = false
  const pied = () => { const d = hypot(R.x - H.x, R.z - H.z), q = d * (k > 0.05 || R.z < 137 ? 0.55 : 0.8); son.chute(q); if (R.v > 4 && R.z > 138) (ecoute = 1 - ecoute) && son.haleine(clamp(1.3 - d / 40)) }
  // They back out with the beam, at a walk, and thank the people at the door.
  function sort(dt) {
    const but = R.z < 131.6 || k > PASSE ? 3.5 : max(0, min(3.5, (133.4 - R.z) * 2.2))
    R.v += (but - R.v) * pas(4, dt)
    R.z += R.v * dt
    R.x = chemin(R.z)
    R.yaw += wrap(0 - R.yaw) * pas(3, dt)
    // The two who hold the gate leave it to us as soon as they are close.
    if (aide && R.z > 127.5) aide = false
    R.ouvre = k > PASSE - 0.06
    if (R.v < 0.3 && R.z > 131 && age > 3) {
      R.attend = (R.attend ?? 0) + dt
      if (R.attend > 1.6) R.attend = -9, t.crie('Un porteur', t.pioche('belier.poli', ['On peut sortir ? C’est pour rentrer.', 'Excusez-moi. C’est encore nous.', 'Prenez votre temps. La poutre est lourde, mais prenez votre temps.']) ?? 'S’il vous plaît ?')
    }
    if (R.z > 144.5) {
      if (polis === 0) polis = 1.7 + (pierre === 'graver' ? 1.2 : 0)
      R.attend = 0
    }
    if (R.z > 152) { rang++; run.belier = rang + 1; attente = 1.5 + h() + (run.accueil === 'ordre' && rang === 1 ? 4 : 0); suite('attend'); R.ouvre = false; if (rang === 1) renfort() }
  }
  // An eye against the slit: the light goes, but nobody is running.
  function regard() {
    run.oeil = 1
    oeil = 2.6
    t.dis([['Un curieux', 'Il y a quelqu’un ? Je vois un œil.'], ['genjiro', 'C’est le mien. Reculez, vous me faites de l’ombre.']])
  }
  function salut() {
    const l = [['Une porteuse', 'Pardon ! Pardon, on ne fait que…'], ['Un porteur', 'Re-bonsoir !'], ['Un porteur', 'Ne vous dérangez pas, on connaît !'], null][aide_auto ? 0 : min(3, rang + (rang > 0 ? 0 : 1))]
    if (l) t.crie(...l)
  }
  function scene() {
    duree = 2.6
    if (aide_auto) {
      aide_auto = false
      duree = 3.4
      t.dis([['Un porteur', 'On est dedans, là ?', { mood: 'doute' }], ['mio', 'Oui. Essuyez vos pieds. Vous avez mangé ?'], ['Isokichi', 'On pourrait ravoir notre poutre ?', { mood: 'peur' }], ['genjiro', 'Par ici. Attention à la marche, elle est traître.', { mood: 'joie' }], ['genjiro', 'Vingt ans que je la garde. On ne m’avait jamais demandé d’ouvrir.']])
      rang = -1
      return
    }
    if (rang === 0) t.dis([['mio', 'Rebonsoir.'], ['Une porteuse', 'Rebonsoir. C’est nous, on revient de dehors.'], ['takeru', 'Ils ont pris de l’élan. Ils ont pris de l’élan pour venir ici, dans des coussins.']])
    if (rang === 1) t.dis([['Un porteur', 'Quelqu’un a refait les tapis ?'], ['mio', 'C’est moi. Tenez, il est chaud. Rendez le bol en repassant.']]), t.apres(2.2, () => donne(2, 4.35, 115.1))
    if (rang === 2) t.dis([['Isokichi', 'Dites. Si on frappait normalement, vous ouvririez ?'], ['genjiro', 'Essayez.']]), donne(2, 4.3, 114.6), donne(5, 1.8, 112.2)
    if (rang === 3) duree = 1e9, seuil_()
  }

  // ---- the fourth time: eleven of them, and a knock too many ----------------
  function seuil_() {
    aide = false
    polis = 1e9
    t.foule(0)
    const at = (s) => [s, () => { son.toc(1.2); I.joue([[0, FRAPPE[1], 30], [0.12, FRAPPE[0], 22]], { fin: 0.3 }) }]
    I.tient(FRAPPE[0], { vite: 10 }).regarde(null)
    Object.assign(visageur, { x: 0.9, y: 2.2, z: 131.6, but: 0.8 })
    t.plan([
      { de: [2.3, 1.45, 130.4], vers: [-1.75, 1.28, 134.1], de2: [1.95, 1.45, 130.6], fov: 34, s: 7.2, quand: [[0.9, () => son.toc(9)], at(2.1), at(2.62), at(3.14), [3.7, () => I.tient(ECOUTE, { vite: 6 })]], dit: [[4.4, 'Isokichi', 'Quatre coups. J’en ai donné trois.', { mood: 'peur' }]] },
      { de: [-2.1, 1.5, 129.4], vers: [-3.2, 1.4, 132.9], fov: 32, s: 2.6, dit: [[0.4, 'takeru', 'C’est l’écho.']] },
      { de: [1.5, 1.52, 131.5], vers: [-1.8, 1.45, 134.2], fov: 25, s: 5, quand: [[0.1, () => I.regarde({ x: 0.4, y: 1.5, z: 131.6 })]], dit: [[0.5, 'Isokichi', 'L’écho vient après. Celui-là est venu avant.', { mood: 'doute' }]] },
      { de: [-0.7, 1.05, 123.7], vers: [-1.75, 0.98, 126.6], de2: [-0.95, 1.05, 123.9], fov: 36, s: 9.5, quand: [[0.1, () => (B.amplitude = 2.2)]], dit: [[1.2, 'mio', 'Il dit oui, votre bonhomme.', { mood: 'doute' }], [3.6, 'hero', 'C’est les coups.'], [5.6, 'mio', 'Il dit oui aussi entre les coups.']] },
    ], () => { B.amplitude = 1; run.belier = 0; fini = true; suite('fini') }, { noir: 0.2 })
  }

  function filmB() {
    t.plan([
      { de: [2.5, 0.75, 173.6], vers: [-0.3, 2.3, 160], de2: [1.9, 0.85, 172.4], fov: 42, s: 3.4, vide: 2, dit: [[0.7, 'Un porteur', 'On part sur trois, ou après trois ?']] },
      { de: [-2.3, 1.5, 160.6], vers: [-0.6, 1.36, 164.1], de2: [-2.05, 1.5, 160.9], fov: 34, s: 5.4, vide: 2, dit: [[0.3, 'Isokichi', 'Après trois, c’est quatre. J’ai sonné les heures assez longtemps pour le savoir.']] },
      { de: [0.9, 1.5, 133.7], vers: [-0.2, 1.75, 137.6], de2: [0.4, 1.55, 134.2], fov: 44, s: 8.2, quand: [[0.05, () => (visageur.but = 0)]], dit: [[0.4, 'genjiro', 'Une entaille par soir où il a manqué quelqu’un. Ils sont tous rentrés. La lance ne le sait pas.'], [6.8, 'takeru', 'Ils arrivent.']] },
    ], () => { aide = true; attente = 2.2; coups = 0; suite('souffle') })
  }

  // ---- the picture ----------------------------------------------------------
  const calme = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  function vue(dt) {
    const loin = R.z < 125 && (etape === 'passe' || etape === 'dedans' || etape === 'sortie') && (aide || tenu || aide_auto || force > 0 || etape === 'dedans')
    const but = loin ? atan2(R.x - CAM.x, R.z - CAM.z) : 0
    // It turns by the side they pass on, never through the wall behind us.
    theta += clamp((but - theta) * pas(calme ? 60 : 5.5, dt), -9 * dt * (calme ? 99 : 1), 9 * dt * (calme ? 99 : 1))
    suit += ((loin ? 1 : 0) - suit) * pas(4, dt)
    const y = CAM.y - 0.35 * suit, d = 10
    return { from: { x: CAM.x, y, z: CAM.z }, to: { x: CAM.x + d * sin(theta) + 0.35 * (1 - suit), y: y - 0.42 - 1.35 * suit, z: CAM.z + d * cos(theta) }, fov: 30 + 8 * suit + 9 * k * (1 - suit) }
  }

  t.foule(0.35)
  if (etape === 'film') filmB()
  else fautes = 0

  return {
    get etat() { return { etape, rang, k, R, fautes, tenu, aide, force, oeil, reste: (R.z - CHOC) / max(1, R.v), fenetre: fenetre(), libre, polis, dedans: dedans.length, H, P, noir: lames[0].but < 0.5 } },
    update(dt, time, i) {
      temps += dt
      if (fini) return { done: true, hold: true, view: vue(dt) }
      avant = tenu
      tenu = !!i.held && !t.film
      if (force > 0) force -= dt
      if (laisse > 0) laisse -= dt
      if (oeil > 0) oeil -= dt
      if ((muet -= dt) < 0 && muet > -0.1) t.foule(0.35)
      if (tenu && !avant && k > 0.05) son.bois(3, 0.4)
      if (etape === 'passe' && aide_auto && R.z < 131.5) aide = true
      if (etape === 'foule') {
        age += dt
        k += (0.9 - k) * pas(2.2, dt)
        P.ouvert = k
        if (age > 13 && !t.parle) return { failed: true, hold: true, view: vue(dt) }
      } else if (etape !== 'fini') {
        cours(dt)
        porte_(dt)
        // An open door with nobody in it: they count to one, and come in.
        if (polis > 0) polis = max(0.001, polis - dt)
        const jeu = etape === 'vient' || etape === 'attend' || etape === 'passe' || etape === 'dedans' || etape === 'sortie'
        const vide = jeu && !tenu && !aide && force <= 0 && k > 0.14 && !passage() && polis <= 0.001 && lacheur === false && !(etape === 'vient' && (R.z - CHOC) / VITE < 0.45) && etape !== 'sortie'
        const apres = etape === 'passe' || etape === 'dedans' || (etape === 'attend' && attente > 0.8)
        libre = vide ? libre + dt : 0
        if (libre > (apres ? 1.3 * (pierre === 'graver' ? 2 : 1) : 0.6) + 0.25 * min(3, t.essai)) {
          libre = 0
          entrent(9)
          laisse = 1.7
          force = 3.4
          if (etape === 'vient') R.stop = age + 2.7
          erreur(apres ? 'belier.lent' : 'belier.tot', apres ? LENT : TOT)
        }
        if (etape === 'attend' && k < 0.02) polis = 0
      }
      lance(dt)
      ensemble(dt)
      isokichi()
      sert()
      tiennent()
      monde(dt)
      const noir = lumiere(dt)
      if (hypot(t.hero().x - H.x, t.hero().z - H.z) > 0.6) t.pose(H.x, H.z, SUD)
      if (t.film) return {}
      const ouvre_ = etape === 'sortie' && !aide && R.z > 128 && k < PASSE, ferme = !tenu && !aide && k > 0.1 && !passage() && etape !== 'sortie' && etape !== 'fini'
      t.ui.etat.touche = etape === 'foule' || etape === 'fini' || etape === 'saute' || aide_auto ? null
        : etape === 'coups' || etape === 'souffle' ? { text: tenu ? 'Tenir' : 'Pèse sur la porte', garde: tenu }
        : noir && etape === 'vient' ? { text: tenu ? 'Lâche !' : 'Oui, comme ça', garde: false }
        : ouvre_ ? { text: tenu ? 'Lâche, ils veulent sortir' : 'Laisse-les passer', garde: false }
        : ferme || !tenu && !aide ? { text: 'Tiens la porte', garde: false }
        : aide && etape !== 'attend' ? null : { text: tenu ? 'Tenir, et regarder la fente' : 'Tiens la porte', garde: tenu }
      t.ui.etat.troupe = etape === 'coups' || etape === 'souffle' ? [] : [{ nom: 'Entrés par erreur', nombre: dedans.length || 'personne', valeur: fautes / SOIRS, bas: fautes >= SOIRS - 1 }]
      return { hold: true, view: vue(dt) }
    },
    clear() {
      if (vu) {
        for (const g of [bois, plateau, ...bols, murs?.g ?? murs, ...lames.map((l) => l.g)]) if (g) g.removeFromParent?.(), g.traverse?.((o) => o.geometry?.dispose())
      }
      for (const l of [...seuil, ...haie, visageur]) l.clear?.()
    },
  }
})

const TOT = [['genjiro', 'Trop tôt. Ceux-là n’avaient pas de poutre, ils avaient juste envie.'], ['takeru', 'Encore des gens ! Regarde la fente. Tant qu’elle est claire, il n’y a personne au bout.']]
const TARD = [['genjiro', 'Trop tard. Deux de moins. Quand la fente s’éteint, ouvrez, et poliment.'], ['Isokichi', 'Vous auriez pu ouvrir ! On avait pris l’habitude !']]
const LENT = [['takeru', 'La porte ! Derrière eux, il y a toujours quelqu’un qui a vu de la lumière !'], ['Une dame', 'C’était ouvert. Je m’assois où ?']]
