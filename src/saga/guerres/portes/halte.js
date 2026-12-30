import { Group } from 'three'
import { Batch, V, WOOD, tint } from '../../../geo.js'
import { chemin, colonne, croise, rencontre } from '../armee/colonne.js'
import { RONDE } from '../armee/lanternes.js'
import { belier, echelle } from '../armee/siege.js'
import { soufflet } from '../armee/soufflet.js'
import { DEBOUT, double, pose } from '../double.js'
import { acte } from '../theatre.js'
import { visages } from '../visages.js'
import { NORD, SUD, VILLES, habitant, monte, toile } from './lieu.js'
import { ETAGE, chou, craie, echafaudage, jalon } from './objets.js'

// « Halte ». Five armies come out of one wood at the same hour, in the wrong
// order, and every one of them has to cross the same twelve metres. Somebody
// stands there with a hand up, like on a market day. Two columns that touch
// fight for good: they hate each other much more than they hate the gate.
//
// Nothing is scripted but the end. Rows follow backs, roads cross where they
// cross, and the forecast of a meeting is read on the lanterns of both columns.
const { min, max, abs, sin, cos, hypot, atan2, exp, floor, sqrt, PI } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), wrap = (a) => atan2(sin(a), cos(a)), pas = (k, dt) => 1 - exp(-k * dt)
const CENTRE = { x: -3, z: 171 }, VOIX = 14, TAS = 3, LASSE = 14

// ---- one gesture for each thing a crossroads needs --------------------------
const HALTE = pose(DEBOUT, { hanches: [0, 0.05, -0.02, -0.04, -0.1, 0], torse: [-0.03, -0.16, 0.02], tete: [0.06, 0.14, 0], d: [0.17, 0.6, -0.4, 0.9, -0.5, 0.1, 0, -0.95, 0], g: [-0.26, -0.02, -0.02, -0.7, -0.3, 0.6, 0, 0.1, 0.7], pg: [-0.17, 0, -0.14, 0.2, 0], pd: [0.17, 0, 0.12, -0.3, 0] })
const PASSE = [
  pose(DEBOUT, { hanches: [0, 0.04, 0, -0.02, 0.2, 0], torse: [-0.03, 0.2, 0], tete: [0.04, 0.35, 0], g: [-0.66, 0.36, -0.12, -0.6, -0.7, 0.2, 0, 0, 0.05], d: [0.02, 0.22, -0.4, 0.8, -0.5, 0.3, 1.4, 0, 0.1] }),
  pose(DEBOUT, { hanches: [0, 0.05, 0, -0.03, 0.34, 0], torse: [-0.05, 0.34, 0.03], tete: [0.02, 0.42, 0], g: [-0.68, 0.38, -0.05, -0.6, -0.7, 0.2, 0, 0, 0.05], d: [-0.24, 0.3, -0.42, 0.7, -0.6, 0.3, 1.4, 0, 0.1] }),
]
const MILIEU = pose(DEBOUT, { hanches: [0, 0.13, 0, -0.02, 0, 0], torse: [0.02, 0, 0], tete: [0.03, 0, 0], g: [-0.68, 0.34, -0.1, -0.5, -0.8, 0.3, 0, -0.95, 0], d: [0.68, 0.34, -0.1, 0.5, -0.8, 0.3, 0, -0.95, 0], pg: [-0.3, 0, -0.06, 0.4, 0], pd: [0.3, 0, 0.06, -0.4, 0] })
const PETIT = pose(HALTE, { torse: [0.05, 0, 0], tete: [0.02, 0, 0], g: [-0.2, 0.5, -0.34, -0.9, -0.5, 0.1, 0, -0.95, 0] })
const TRACE = pose(DEBOUT, { hanches: [0, 0.34, 0.16, -0.62, 0, 0], torse: [-0.5, 0.1, 0], tete: [0.34, 0, 0], d: [0.12, -0.3, -0.5, 0.7, -0.4, 0.4, 0, 0.3, 0.8], g: [-0.24, -0.12, -0.2, -0.8, -0.2, 0.5, 0, 0.1, 0.6], pg: [-0.2, 0, -0.18, 0.25, 0], pd: [0.18, 0, 0.16, -0.25, 0] })
const COMPTE = pose(DEBOUT, { torse: [0.02, -0.14, 0], tete: [0.02, 0.05, 0], d: [0.18, 0.4, -0.46, 0.8, -0.6, 0.2, 0, 0.1, 0.35], g: [-0.2, 0.08, -0.24, -0.8, -0.4, 0.4, 0.6, 0.1, 0.5] })
const GENOUX = pose(DEBOUT, { hanches: [0, 0.46, 0.04, -0.1, 0, 0], torse: [-0.3, 0, 0], tete: [-0.2, 0, 0], g: [-0.17, 0.02, -0.42, -0.7, -0.5, 0.4, 0, -0.6, 0.05], d: [0.17, 0.02, -0.42, 0.7, -0.5, 0.4, 0, -0.6, 0.05], pg: [-0.15, 0, -0.25, 0.05, 0], pd: [0.13, 0.075, 0.35, -0.1, -1.15] })
const HISSE_ = pose(DEBOUT, { hanches: [0, 0.06, 0.03, 0.06, 0, 0], torse: [-0.16, 0, 0], tete: [-0.16, 0, 0], g: [-0.13, 0.22, -0.38, -0.8, -0.5, 0.3, 0, 0.1, 1], d: [0.13, 0.05, -0.34, 0.8, -0.4, 0.4, 0, 0.1, 1] })
const CHOU = pose(DEBOUT, { torse: [-0.06, 0, 0.03], tete: [-0.05, 0, 0], g: [-0.23, 0.02, -0.13, -0.7, -0.3, 0.6, 0.3, 0.15, 0.4] })

// ---- the five of them --------------------------------------------------------
// Roads go between the real trunks of the wood, then all through one place.
const ROUTES = {
  kiri: [[-27, 216], [-27, 208], [-26.5, 200], [-26.3, 192], [-22, 183], [-12, 175.4], [-3, 171], [6, 166], [13, 162.6], [14, 160]],
  ame: [[-11, 216], [-11.6, 208], [-12.2, 202], [-10.3, 192], [-10, 184], [-7, 176.6], [-3, 171], [2, 166.4], [4.9, 162.6], [5, 160]],
  iwa: [[2, 216], [2.4, 206], [4.6, 199], [5.2, 192], [9.6, 185.4], [7.4, 177.4], [-1, 171.6], [-4.4, 166], [-5, 162.6], [-5, 160]],
  kumo: [[8.4, 216], [8.6, 208], [10.6, 202], [11.4, 191], [12.4, 184], [7, 175.6], [-3, 170.6], [-13, 167], [-22, 163.2], [-23, 160]],
  suna: [[17.5, 216], [18.4, 202], [19.8, 191], [16, 182], [8, 174.2], [-2, 170.4], [-9, 167], [-13.6, 163], [-14, 160]],
}
const ARMEES = {
  iwa: { k: 1, x: -5, qui: visages.isokichi, voix: 'Isokichi', nom: 'La Pierre', pace: 1.75, freine: 0.7 },
  suna: { k: 0, x: -14, qui: 'gonza', voix: 'gonza', nom: 'Le Verre', pace: 2.1, freine: 4 },
  kiri: { k: 3, x: 14, qui: 'kiri.oshima', voix: 'oshima', nom: 'La Brume', pace: 2, freine: 1.4, derive: 0.34 },
  ame: { k: 4, x: 5, qui: 'ame.daigen', voix: 'daigen', nom: 'La Pluie', pace: 1.8, freine: 0.9, aveugle: 5.2 },
  kumo: { k: 2, x: -23, qui: 'kumo.densuke', voix: 'densuke', nom: 'Les Cimes', pace: 5, freine: 0.05, raide: true, fige: true },
}
const ORDRE = ['kumo', 'suna', 'iwa', 'ame', 'kiri'], VAGUES = [['iwa'], ['kiri', 'suna'], ['ame', 'kumo']]

export default acte({ heure: 2, sur: 'Vingt heures, devant la grande porte', nom: 'Halte' }, (t, ctx) => {
  const { b, army, run, son, vu } = t, h = t.hasard, mat = ctx.game?.celMat
  const depart = min(3, max(0, (run.halte ?? 0) - 1))
  const P = monte(t, { lance: false })
  let etape = run.halte ? 'jeu' : 'film', temps = 0, age = 0, vague = depart, fini = false, cam = null, silence = 0, bagarres = 0, tenu = false, choisi = null, geste = null, annonce = 0, muet = false
  const patience = LASSE + 2 * min(3, t.essai)

  // ---- the squares, and the old man who draws the last side of one of them ---
  const carres = Object.fromEntries(ORDRE.map((id) => [id, craie(t, ARMEES[id].x, 155, 4, 4, VILLES[ARMEES[id].k].teinte)]))
  const feux = Object.fromEntries(ORDRE.map((id) => [id, t.lampes.pose({ sorte: RONDE, x: ARMEES[id].x + (ARMEES[id].x < 0 ? -4.4 : 4.4), y: 1.05, z: 159.4, taille: 0.9, feu: 0.12, force: 0.8 })]))
  let trait = depart ? 1 : 0.74
  // Two lanterns tell everybody where the only crossing is.
  const jalons = [jalon(t, -0.9, 177.2, 0.5), jalon(t, -1.35, 164.7, PI + 0.4)]
  const E = echafaudage(t)

  // ---- a column for each city -------------------------------------------------
  const routes = Object.fromEntries(Object.entries(ROUTES).map(([id, p]) => [id, chemin(p)]))
  const cols = Object.entries(ARMEES).map(([id, A]) => {
    const w = routes[id], sort0 = w.pres(...{ iwa: [5, 193.5], suna: [19.8, 192.5], kiri: [-26.3, 193], ame: [-10.4, 193.5], kumo: [11.2, 195] }[id])
    const c = colonne(t, {
      ...A, chemin: w, tete: sort0,
      recrute: (l, r) => habitant(t, A.k, A.x, 210, NORD, l === 1 && r % 5 === 0 ? { kit: 'lanterne' } : id === 'ame' ? { kit: (r * 3 + l) % 4 === 1 ? 'parapluie' : 'libre' } : {}),
      sort: (w, gens) => gens.forEach((g) => range(c, g)),
    })
    Object.assign(c, { id, A, etat: 'attend', refus: 0, vus: 0, centre: w.pres(CENTRE.x, CENTRE.z), n: 0, toux: 1.4 })
    if (id === 'ame') for (const g of c.gens) if (g.f.kit === 'parapluie') g.toile = toile(t, g.f)
    // Whoever speaks for them walks in front, a stride before the first row.
    const D = double(t, A.qui, A.x, 200, NORD), p = {}, o = { s: 0, x: 0, z: 0, yaw: NORD, neuf: true }
    D.marche = true
    D.porte = (dt) => {
      let x, z, cap
      if (c.rows[0].sorti) x = A.x + 0.9, z = 150.35, cap = NORD
      else { w.at(c.rows[0].s + 1.5, p); const e = c.lateral; x = p.x - p.dz * (e + 0.35), z = p.z + p.dx * (e + 0.35), cap = atan2(-p.dx, -p.dz) }
      if (c.melee) { const q = c.melee; x = q.x + (x < q.x ? -2.1 : 2.1), z = q.z + 0.6, cap = atan2(x - q.x, z - q.z) }
      if (o.neuf) o.neuf = false, o.x = x, o.z = z, o.yaw = cap
      const dx = x - o.x, dz = z - o.z, d = hypot(dx, dz), q = min(d, dt * (c.rows[0].sorti || c.melee ? min(max(2.2, A.pace), 0.3 + 3 * d) : 7)), v = q / max(dt, 1e-3)
      o.x += d ? (dx / d) * q : 0, o.z += d ? (dz / d) * q : 0
      o.yaw += wrap((v > 0.6 && !(c.recule > 0) ? atan2(-dx, -dz) : cap) - o.yaw) * pas(8, dt)
      return { x: o.x, z: o.z, y: t.sol(o.x, o.z), yaw: o.yaw, v: c.recule > 0 ? 0 : v }
    }
    c.D = D
    return c
  })
  const par = Object.fromEntries(cols.map((c) => [c.id, c]))
  // Seven by seven in a square of chalk, first come furthest in.
  function range(c, g, tout = false) {
    const n = c.gens.indexOf(g), x = c.A.x - 3.3 + 1.1 * (n % 7) + 0.14 * (h() - 0.5), z = 151.8 + 1.08 * floor(n / 7) + 0.14 * (h() - 0.5), { f } = g
    if (!g.libre) c.rend(g)
    if (tout) f.p.x = x, f.p.z = z, f.yaw = NORD, b.pose(f)
    else f.but = { x, z, pace: c.A.fige ? 3.6 : 1.7, stop: 0.12, arrive: () => (f.regard = { x, z: 120 }) }
    if (tout) f.regard = { x, z: 120 }
  }
  function placee(c) {
    if (c.etat === 'place') return
    c.etat = 'place'
    feux[c.id].but = 1
    const n = cols.filter((c) => c.etat === 'place').length
    son.clochette?.(3)
    monteYorie(n)
    if (!muet && PLACES[n - 1]) t.dis([PLACES[n - 1]])
  }
  for (const id of VAGUES.slice(0, depart).flat()) {
    const c = par[id]
    for (const w of c.rows) w.s = c.chemin.long + 1, w.sorti = true
    for (const g of c.gens) range(c, g, true)
    c.etat = 'place', feux[id].feu = feux[id].but = 1
  }

  // ---- the ones of the village --------------------------------------------------
  const H = { x: CENTRE.x, z: CENTRE.z, yaw: SUD, v: 0 }, D = double(t, 'hero', H.x, H.z, SUD), G = double(t, 'genjiro', -9, 157, NORD), K = double(t, 'kaede', 0.1, 161.3, SUD), Y = double(t, 'yorie', -14.4, 139.5, SUD)
  D.marche = true
  D.porte = () => ({ x: H.x, z: H.z, y: t.sol(H.x, H.z), yaw: H.yaw, v: H.v })
  K.tient(COMPTE, { vite: 6 })
  const lampeY = t.lampes.pose({ x: -14, y: 3.1, z: 139.6, taille: 0.7, feu: 1, force: 1 })
  let etageY = 1, tire = 0
  function monteYorie(n) { etageY = min(5, max(1, n)), (tire = 0) }
  monteYorie(VAGUES.slice(0, depart).flat().length)
  if (depart) tire = 1
  // Around the square of the Stone, walking backwards, one hand on the ground.
  let pose_ = null
  G.porte = (dt) => {
    if (pose_) return { ...pose_, y: t.sol(pose_.x, pose_.z), v: 0 }
    const A = ARMEES.iwa, u = clamp((trait - 0.75) * 4), bas = trait < 1
    const x = bas ? A.x - 4 : -1.15, z = bas ? 159 - 8 * u - 0.75 : 150.6, dx = x - G.x, dz = z - G.z, d = hypot(dx, dz), q = min(d, dt * (bas ? 3 : 1.7))
    G.tient(bas && etape !== 'film' ? TRACE : DEBOUT, { vite: 8 })
    const nx = G.x + (d ? (dx / d) * q : 0), nz = G.z + (d ? (dz / d) * q : 0)
    return { x: nx, z: nz, y: t.sol(nx, nz), yaw: G.yaw + wrap((bas ? SUD : d > 0.3 ? atan2(-dx, -dz) : SUD) - G.yaw) * pas(7, dt), v: bas ? 0 : q / max(dt, 1e-3) }
  }
  G.marche = true

  // ---- who says what -------------------------------------------------------------
  // The people of the other cities are called by a short name in the subtitles.
  const levres = { oshima: par.kiri.D, daigen: par.ame.D, densuke: par.kumo.D }
  t.props.add({ entend(who, text) { const o = levres[who]; o?.entend(o.who, text) } })
  function crie(cle, list, delai = 5) {
    if (temps < silence || muet) return false
    const l = t.pioche('halte.' + cle, list)
    if (!l) return false
    silence = temps + delai
    // Once they are apart there is time: whoever was speaking finishes.
    cle === 'separes' && t.parle ? t.dis([l]) : t.crie(...l)
    return true
  }

  // ---- orders ----------------------------------------------------------------------
  function arrete(c, moi = true) {
    c.ordre = 'halte'
    c.tient = 0
    if (!c.A) return void (son.sifflet?.(3), crie('convoi', [['Une voix', 'Ça ne s’arrête pas, ça ! Ça roule !', { mood: 'peur' }], ['Une voix', 'Les freins ? Quels freins ?', { mood: 'peur' }]], 4))
    if (c.A.fige) c.fige = true
    if (moi) {
      c.vus++
      son.sifflet?.(3)
      if (c.vus === 1 && c.id === 'iwa') t.crie('hero', 'Halte !'), silence = temps + 1.2
      else crie(c.id + '.halte', DITS[c.id].halte, 6)
    }
  }
  function passe(c, moi = true) {
    c.ordre = 'va'
    if (!c.A) return
    c.fige = false
    c.etat = 'marche'
    if (moi) geste = { quoi: 'passe', reste: 1.1 }
  }
  function appuie() {
    const c = choisi
    if (!c) return void (geste = { quoi: 'halte', reste: 0.7 })
    if (c.ordre === 'halte') return passe(c), void son.semelle?.(0.8, 1)
    if (c.loin) return geste = { quoi: 'halte', reste: 0.8 }, void crie('aveugle', AVEUGLES, 5)
    geste = { quoi: 'halte', reste: 1.2 }
    if (c.refus > 0) return void crie('refus', REFUS, 5)
    arrete(c)
  }

  // ---- where they will meet, and what the lanterns say about it ----------------------
  const zones = new Map(), treves = new Map(), cle = (a, c) => a.id + c.id
  for (let i = 0; i < cols.length; i++) for (let j = i + 1; j < cols.length; j++) zones.set(cle(cols[i], cols[j]), croise(cols[i].chemin, cols[j].chemin))
  const enJeu = () => cols.filter((c) => c.etat === 'marche' && !c.fini)
  const zone = (a, c) => { const z = zones.get(cle(a, c)); return z ? rencontre(a.corps, c.corps, z) : (({ dans, ou }) => ({ dans, ou: ou && [ou[1], ou[0]] }))(rencontre(c.corps, a.corps, zones.get(cle(c, a)))) }
  // What would happen if this one went now. The people who test ask, not the player.
  const prevoit = (c) => { const o = c.ordre; c.ordre = 'va'; const d = min(...enJeu().filter((a) => a !== c).map((a) => zone(c, a).dans), Infinity); c.ordre = o; return d }
  const danger = t.marque({ kind: 1, ...CENTRE, w: 2.6, colour: [1, 0.5, 0.26], value: 0, force: 0 }), halo = t.marque({ kind: 3, ...CENTRE, w: 1.9, colour: [1, 0.88, 0.56], force: 0 })
  const pouls = [0, 1, 2].map(() => t.marque({ kind: 1, ...CENTRE, w: 1.25, colour: [0.72, 0.9, 1], value: 0, force: 0 }))
  let proche = Infinity
  const lieu = {}
  function prevois(dt) {
    proche = Infinity
    const L = enJeu()
    for (const c of L) c.vise = 0
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], c = L[j], k = cle(a, c)
      if (treves.has(k)) continue
      const { dans, ou } = zone(a, c)
      if (dans < 4) for (const o of [a, c]) o.vise = max(o.vise, 1 - dans / 4)
      if (dans < proche) proche = dans, ou && a.chemin.at(ou[0], lieu)
    }
    for (const c of cols) {
      c.alerte += ((c.vise ?? 0) - c.alerte) * pas(6, dt)
      // The lanterns blink faster and faster: nobody has to read a dial.
      const noir = c.alerte > 0.08 && sin(temps * (9 + 13 * c.alerte)) > 0.1
      for (const g of c.gens) if (g.f.kit === 'lanterne') g.f.eteint = noir
    }
    danger.force += ((proche < 4 ? 0.9 : 0) - danger.force) * pas(7, dt)
    if (proche < 4) danger.value = 1 - proche / 4, danger.move(lieu.x, lieu.z)
  }

  // ---- two columns that touch ----------------------------------------------------------
  let F = null, repit = 0
  function touche() {
    const L = enJeu()
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], c = L[j], k = cle(a, c)
      let best = 1e9, x = 0, z = 0, ra = 0, rc = 0
      for (const p of a.rows) if (!p.sorti) for (const q of c.rows) if (!q.sorti) { const d = hypot(p.x - q.x, p.z - q.z); if (d < best) best = d, x = (p.x + q.x) / 2, z = (p.z + q.z) / 2, ra = p.r, rc = q.r }
      const T = treves.get(k)
      if (T !== undefined) { if (best > 2.9 || T < temps - 16) treves.delete(k); continue }
      if (best < 2.02 && !F && temps > repit) return bagarre(a, c, x, z, ra <= rc ? a : c)
    }
  }
  // Pairs, face to face, inside a disc: whoever is nearest goes first.
  function dispute(a, c, x, z, large, n = 18) {
    const gens = (o) => o.gens.filter((g) => !g.libre && !g.mode).map((g) => ({ g, d: hypot(g.f.p.x - x, g.f.p.z - z) })).filter((o) => o.d < large).sort((p, q) => p.d - q.d).slice(0, n).map((o) => o.g)
    const p = gens(a), q = gens(c), m = min(p.length, q.length), out = []
    for (let i = 0; i < m; i++) {
      const r = 0.55 + 0.72 * sqrt(i) * 1.05, w = i * 2.39996, o = { i, x: x + r * sin(w), z: z + r * cos(w), a: h() * 6.28, sens: h() < 0.5 ? -1 : 1, calme: 0, t: h() * 3 }
      ;[p[i], q[i]].forEach((g, s) => {
        const autre = [q[i], p[i]][s]
        g.mode = {
          o, ou: () => { const l = 0.43 + 1.15 * o.calme, w = o.a + s * PI; return { x: o.x + l * sin(w), z: o.z + l * cos(w) } },
          regard: () => autre.f.p, geste: () => (o.calme > 0.3 ? 'regarde' : COUPS[s][floor(o.t + 0.37 * i) % COUPS[s].length]),
        }
        out.push(g)
      })
    }
    return { gens: out, duos: out.filter((_, i) => i % 2 === 0).map((g) => g.mode.o) }
  }
  function bagarre(a, c, x, z, fautif) {
    bagarres++
    for (const o of [a, c]) arrete(o, false), (o.fige = false), (o.melee = { x, z })
    F = { a, c, x, z, t: 0, k: 0, fautif, bruit: 0, ...dispute(a, c, x, z, 7) }
    t.secoue(0.35)
    son.bois(3, 1), son.acier?.(4)
    t.foule(1)
    if (bagarres >= TAS + (t.essai > 1 ? 1 : 0)) return tas()
    silence = 0
    crie('bagarre', BAGARRES, 5)
  }
  function separe(dt, i) {
    const d = hypot(H.x - F.x, H.z - F.z), ici = d < 3.6
    F.t += dt
    F.k = clamp(F.k + (ici && i.held ? dt / (3 - 0.3 * min(3, t.essai)) : -0.4 * dt))
    F.tenu = ici && i.held
    F.duos.forEach((o, n) => {
      o.t += dt * 1.15
      o.a += o.sens * dt * (0.5 + 0.4 * sin(temps * 1.3 + n)) * (1 - o.calme)
      // The nearest to the raised hands stop first, and look at their feet.
      o.calme += ((F.k * 1.25 > n / F.duos.length ? 1 : 0) - o.calme) * pas(3.5, dt)
    })
    if ((F.bruit -= dt) < 0) {
      F.bruit = 0.16 + 0.3 * h()
      const o = F.duos[floor(h() * F.duos.length)]
      if (o && o.calme < 0.4) t.dust.souffle(o.x, 0.4, o.z, { n: 3, r: 0.5, size: 0.75, life: 1, alpha: 0.32, colour: 0xc9b797 }), h() < 0.5 ? son.bois(d, 0.55) : son.semelle?.(0.4, d)
    }
    if (F.k >= 1) {
      const { a, c, fautif } = F
      for (const g of F.gens) g.mode = null
      a.melee = c.melee = null
      treves.set(zones.has(cle(a, c)) ? cle(a, c) : cle(c, a), temps)
      fautif.recule = 3.3
      F = null
      // Everybody needs a moment to find their own hat again.
      repit = temps + 5
      t.foule(0.5)
      silence = 0
      crie('separes', SEPARES, 5)
    } else if (F.t > 24) { F.t = 0; if (++bagarres >= TAS + (t.essai > 1 ? 1 : 0)) tas() }
  }
  // The third time, nobody knows any more who is from where.
  function tas() {
    etape = 'tas'
    age = 0
    muet = true
    t.foule(1)
    const L = cols.filter((c) => c.etat !== 'place'), gens = L.flatMap((c) => c.gens.filter((g) => !g.libre && hypot(g.f.p.x - CENTRE.x, g.f.p.z - CENTRE.z) < 24))
    gens.forEach((g, i) => {
      const r = 0.5 + 6.6 * sqrt((i + 0.5) / gens.length), w = i * 2.39996, x = CENTRE.x + r * sin(w), z = CENTRE.z + r * cos(w), n = i % 2, u = h() * 3
      g.mode = { ou: () => ({ x, z }), regard: () => (age > 4.4 ? H : { x: x + sin(w * 3), z: z + cos(w * 3) }), geste: () => (age > 6.1 ? 'brasSeul' : age > 3.6 ? 'regarde' : COUPS[n][floor(age * 1.2 + u) % COUPS[n].length]) }
    })
    for (const c of L) c.ordre = 'halte', c.fige = false, c.melee = { ...CENTRE }
    t.apres(4.1, () => t.crie('gonza', 'Qui était prioritaire ?', { mood: 'colère' }))
    t.apres(6.1, () => { t.crie('Trois cents voix', 'Nous.'); t.foule(0.2) })
  }

  // ---- what has wheels ------------------------------------------------------------------
  // A convoy is a column whose rows are things: { s, yaw, crew }.
  // Three lanes side by side at the crossing, and where each of them stops there, in
  // front of a man with a cabbage: nothing on wheels goes through anything else.
  const VOIES = { iwa: { e: -2.4, fin: -6.2, elan: 2.8, frein: 1.1 }, kumo: { e: 0, fin: -7.4, elan: 9, frein: 2.6 }, suna: { e: 3.5, fin: -6, elan: 3, frein: 1.3 } }
  const convois = []
  function engins() {
    const fais = (id, pace, freine, pieces) => {
      const w = routes[id], c = { id, nom: ARMEES[id].nom, w, pace, freine, v: 0, ordre: 'va', refus: 0, s: 0, pieces, vus: 0, centre: par[id].centre, part: 0, t: 0 }
      // They all leave so as to be here at the same moment.
      c.s = max(-6, c.centre - 7 - pace * 13)
      c.part = max(0, 13 - (c.centre - 7 - c.s) / pace)
      convois.push(c)
    }
    const equipe = (k, lieux) => lieux.map((o, i) => {
      const f = habitant(t, k, 0, 230, NORD, { kit: 'libre', ...(o.belier && { body: [2, 1, 7, 0, 5, 1, 2, 7, 0, 1, 2, 4][i % 12] }) })
      f.etat = 'scene', f.solide = false, f.fige = 1e9
      return { f, ...o, i, at: null }
    })
    const poutre = vu ? belier(ctx.root, mat) : { prises: Array.from({ length: 12 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * 0.72, z: -1.95 + 0.78 * (i >> 1), side: i % 2 ? 1 : -1 })) }
    fais('iwa', 2.2, 1.6, [{ g: poutre.g ?? (vu ? poutre : null), y: 0.72, ds: 0, long: 5.6, crew: equipe(1, poutre.prises.map((p) => ({ x: p.x, z: p.z, belier: p.side > 0 ? 'G' : 'D' }))) }])
    const litieres = [0, 1].map((q) => {
      let g = null
      if (vu) {
        g = new Group()
        const e = new Group()
        // Four ladders laid flat on two pairs of poles, and eight people to run.
        echelle(e, mat, { long: 8, lieux: [0, 1, 2, 3].map((i) => ({ x: 0.03 * (i % 2 ? 1 : -1), y: 0.06 * i, z: 0.09 * i })) })
        e.rotation.x = -PI / 2
        e.position.set(0, 0.08, 4)
        g.add(e)
        const w = new Batch()
        for (const z of [-3.1, -1.05, 1, 3.05]) w.pipe([-0.86, -0.3, 0.3, 0.86].map((x) => V(x, 0.03, z)), 0.027, tint(0x7a5530, 0.9 + 0.05 * z), WOOD, 8)
        w.mesh(g, mat)
        ctx.root.add(g)
      }
      return { g, y: 0.86, ds: 9.4 * q, long: 8.2, crew: equipe(2, [-3.1, -1.05, 1, 3.05].flatMap((z) => [-1, 1].map((s) => ({ x: s * 0.72, z, belier: s > 0 ? 'G' : 'D' })))) }
    })
    fais('kumo', 4.4, 0.3, litieres)
    fais('suna', 1.75, 3, [0, 1, 2, 3, 4].map((q) => {
      const m = vu ? soufflet(ctx.root, mat, { teinte: [0xc98a3a, 0xb5653a, 0xd3a94e, 0x9c6b3c, 0xc77f52][q] }) : null
      return { g: m?.g ?? null, m, y: 0, ds: 7.3 * q, long: 6.4, crew: equipe(0, [[-0.55, 3.75], [0, 3.95], [0.55, 3.75], [-1.9, 2.5], [1.9, 2.5], [-1.75, -0.6], [1.75, -0.6]].map(([x, z]) => ({ x, z, pousse: true }))) }
    }))
    for (const c of convois) c.pieces.forEach((o, i) => {
      o.crew.forEach((p) => (p.f.nom = ''))
      // What rolls at night hangs a light in front, and a small one behind.
      const [x, y, z] = { iwa: [0, 0.62, -2.9], kumo: [i ? -0.6 : 0.6, 0.55, -4.2], suna: [i % 2 ? 0.62 : -0.62, 1.5, -2.5] }[c.id]
      o.feu = { x, y, z, l: t.lampes.pose({ sorte: RONDE, x: 0, y: -9, z: 230, taille: 0.72, feu: 1, force: 0.8 }) }
    })
  }
  const Q = {}
  function roulent(dt) {
    for (const c of convois) {
      c.t += dt
      const V = VOIES[c.id], reste = c.centre + V.fin - c.s
      const but = c.gele || c.t < c.part ? 0 : c.arrive ? min(c.pace, sqrt(2 * V.frein * max(0, reste))) : c.ordre === 'va' ? c.pace * (c.refus ? 1.12 : 1) : 0
      const a = c.gele || c.arrive ? 9 : but > c.v ? 1.4 : (c.pace * c.pace) / (2 * c.freine)
      c.v += clamp(but - c.v, -a * dt, a * dt)
      c.s += c.v * dt
      // Nobody wants to be the one whose engine arrives second.
      if (c.ordre === 'halte' && (c.tient += dt) > 2.4) c.ordre = 'va', c.refus = 1, crie('engins', ENGINS, 4)
      for (const o of c.pieces) {
        const s = c.s - o.ds
        c.w.at(s, Q)
        const yaw = atan2(-Q.dx, -Q.dz)
        o.yaw = o.net ? yaw : (o.yaw ?? yaw) + wrap(yaw - (o.yaw ?? yaw)) * pas(c.id === 'suna' ? 1.8 : 4, dt)
        const e = V.e * clamp((s - c.centre + 22) / 8)
        o.x = Q.x - Q.dz * e, o.z = Q.z + Q.dx * e, o.net = false
        const C = cos(o.yaw), S = sin(o.yaw), y = t.sol(o.x, o.z), secoue = 0.012 * sin(c.s * 5.1 + o.ds) * min(1, c.v)
        if (o.g) o.g.position.set(o.x, y + o.y + secoue * (o.m ? 0.8 : 2), o.z), o.g.rotation.set(secoue, o.yaw, 0.6 * secoue, 'YXZ'), (o.g.visible = o.z < 214)
        if (o.feu) Object.assign(o.feu.l, { x: o.x + o.feu.x * C + o.feu.z * S, y: y + o.y + o.feu.y + secoue * 2, z: o.z - o.feu.x * S + o.feu.z * C, yaw: o.yaw })
        if (o.m) o.m.ouvert = 0.24 + 0.05 * sin(c.s * 1.9 + o.ds)
        for (const p of o.crew) {
          const { f } = p, x = o.x + p.x * C + p.z * S, z = o.z - p.x * S + p.z * C, d = p.at ? hypot(x - p.at.x, z - p.at.z) : 0
          p.at = { x, z }
          f.p.x = x, f.p.z = z, f.pas = c.v
          const cap = p.pousse && abs(p.x) > 1 ? o.yaw : o.yaw
          f.yaw = c.gele && f.regard ? f.yaw + wrap(atan2(x - f.regard.x, z - f.regard.z) - f.yaw) * pas(4, dt) : cap
          if (c.gele && p.pousse) army.play(f, 'regarde', { fade: 0.4 })
          else if (p.pousse) army.play(f, c.v > 0.2 ? 'pousse' : 'regarde', { fade: 0.25, speed: 0.6 + 0.4 * c.v })
          else { const n = c.v > 3 ? 'belier' : c.v > 0.25 ? 'belierMarche' : 'belierAttend'; army.play(f, n + p.belier, { fade: 0.2, at: (p.i * 0.17) % 1 }); if (c.v > 0.05) army.advance(f, 0, d) }
          b.pose(f)
        }
      }
    }
  }

  // ---- a man with a cabbage --------------------------------------------------------------
  const route = chemin([[-11.5, 189], [-9.4, 183.5], [-6.4, 177.6], [-1.75, 172], [-0.2, 166], [0, 158], [0, 147], [0.35, 140.7], [0.35, 133]])
  let M = null, sM = 0, vM = 0, porteOuverte = 0
  function mamezo() {
    M = double(t, visages.mamezo, -11.5, 189, NORD)
    M.tient(CHOU, { vite: 9 })
    M.marche = true
    M.porte = (dt) => {
      const p = route.at(sM += vM * dt)
      return { x: p.x, z: p.z, y: t.sol(p.x, p.z), yaw: atan2(-p.dx, -p.dz), v: vM }
    }
    if (vu) M.objet('g', chou(mat), { p: [0.06, 0.02, -0.12], tour: [0.4, 0.3, 0.9] })
    levres.mamezo = M
  }
  // Feet stop from the east to the west, and everybody looks at a cabbage.
  function gele() {
    const L = [...convois].sort((a, c) => (c.pieces[0].x ?? 0) - (a.pieces[0].x ?? 0))
    L.forEach((c, i) => t.apres(0.35 + 0.55 * i, () => { c.gele = true; son.semelle?.(0.5, 4 + 3 * i); for (const o of c.pieces) for (const p of o.crew) p.f.regard = M }))
    t.foule(0)
    for (const f of b.tous) if (!f.regard || f.etat === 'libre') t.apres(0.4 + 0.02 * abs(f.p.x + 24) + 0.4 * h(), () => (f.regard = M))
  }
  function filmM() {
    etape = 'film'
    muet = true
    t.ui.etat.troupe = []
    mamezo()
    D.tient(PETIT, { vite: 12 })
    Object.assign(H, { x: CENTRE.x - 0.25, z: CENTRE.z - 0.5, yaw: SUD, v: 0 })
    for (const m of [danger, halo, ...pouls]) m.force = 0
    const ouvre = (k) => (porteOuverte = k)
    // Wherever they were, they come in together and brake in front of him.
    for (const c of convois) {
      const V = VOIES[c.id]
      Object.assign(c, { s: c.centre + V.fin - V.elan, v: c.pace, part: 0, ordre: 'va', refus: 0, gele: false, arrive: true })
      for (const o of c.pieces) { o.net = true; for (const p of o.crew) p.at = null }
    }
    t.plan([
      { de: [-7.5, 9.5, 156], vers: [-1, 0.5, 176], de2: [-6, 7.6, 158.5], fov: 48, s: 4.2, quand: [[0.1, () => (t.foule(1), t.secoue(0.3))]], dit: [[0.5, 'genjiro', 'Il n’a que deux mains !', { mood: 'peur' }]] },
      { de: [-8.3, 0.55, 169.4], vers: [-3.6, 1.2, 177.4], de2: [-7.5, 0.6, 170], vers2: [-2.2, 1.2, 177], fov: 42, s: 6.4, vide: 2, quand: [[0, () => { sM = route.pres(-7.6, 180); vM = 1.05 }], [0.7, gele]], dit: [[1.6, 'mamezo', 'Pardon.', { mood: 'peur' }], [3.3, 'mamezo', 'Pardon, messieurs-dames. J’habite là.', { mood: 'peur' }]] },
      { de: [-1.9, 1.5, 168.3], vers: [-3, 1.35, 172], fov: 30, s: 4.8, suit: () => ({ x: M.x, y: M.y, z: M.z }), haut: 1.22, vide: 2, quand: [[0, () => { sM = route.pres(-4.2, 175) }], [1.6, () => D.regarde(M)]] },
      { de: [2.6, 6.2, 146.5], vers: [-0.2, 0.6, 160], de2: [2.2, 5.4, 147.5], fov: 44, s: 5.2, quand: [[0, () => { sM = route.pres(-0.2, 163.5); vM = 1.25; G.regarde(M); K.regarde(M) }]] },
      { de: [1.35, 1.5, 148.2], vers: [-0.55, 1.38, 151.2], de2: [1.2, 1.5, 148], fov: 34, s: 6.6, vide: 1.6, quand: [[0, () => { sM = route.pres(0, 152.6); vM = 0.4 }], [4.4, () => (vM = 1.2)]], dit: [[0.6, 'genjiro', 'Mamezo. Tu rentres tard.'], [2.9, 'mamezo', 'Il y a du monde, sur la route.', { mood: 'épuisé' }]] },
      { de: [-1.5, 1.55, 146.2], vers: [0.4, 1.4, 139.6], de2: [-1.1, 1.55, 145], fov: 38, s: 9, vide: 1.6, quand: [[0, () => { sM = route.pres(0.2, 142.4); vM = 1; ouvre(0.2) }], [1.9, () => son.bois(4, 0.4)], [6.8, () => ouvre(0)]], dit: [[2.4, 'Une voix, derrière la porte', 'Il est froid. Je l’ai réchauffé deux fois, il est froid.', { mood: 'colère' }], [6.4, 'mamezo', 'J’ai le chou.']] },
      { de: [-3.1, 1.52, 147.8], vers: [-4.1, 1.42, 150.3], de2: [-3.25, 1.52, 148], fov: 30, s: 7.4, vide: 1.6, net: false, quand: [[0, () => par.iwa.D.regarde({ x: 0.3, y: 1.4, z: 139 })], [3.2, () => par.iwa.D.regarde({ x: -3, y: 1.5, z: 147.8 })]], dit: [[1, 'Isokichi', 'C’est tout ?', { mood: 'peine' }], [3.6, 'Isokichi', 'Il suffit d’habiter là ?', { mood: 'peine' }]] },
    ], () => { run.halte = 0; fini = true }, { noir: 0.5 })
  }

  // ---- twenty hours -----------------------------------------------------------------------
  const T = etape === 'film' ? double(t, 'takeru', -1.15, 126.2, NORD) : null, ronds = []
  if (T) {
    T.tient(GENOUX, { vite: 9, sec: true })
    t.marque({ kind: 0, x: -1.15, z: 125.45, w: 0.62, d: 0.5, colour: [0.05, 0.09, 0.15], value: 1, force: 0.85 })
    for (let i = 0; i < 2; i++) ronds.push(t.marque({ kind: 1, x: -1.1, z: 125.45, w: 0.5, colour: [0.62, 0.78, 0.92], value: 1, force: 0.7 }))
  }
  function film0() {
    const ami = ctx.save?.flags?.['liens.takeru.retour'] !== undefined
    t.plan([
      { de: [0, 1.2, 147], vers: [0, 2, 197], de2: [0, 3.4, 150], fov: 38, s: 9, quand: [[0.2, () => t.foule(0.3)]], dit: [[0.7, 'heita', 'Vingt heures. Cinq bannières. Tanpopo, Gorota, Tsuruji, Onami, et Kikue.', { mood: 'peur' }], [5.6, 'heita', 'Kikue est la plus petite. Elle a des clochettes.', { mood: 'peur' }]] },
      { de: [2.1, 1.5, 154.9], vers: [0, 1.4, 151.6], de2: [1.8, 1.5, 154.6], fov: 34, s: 11.5, quand: [[0, () => { K.place(0.25, 151.8, SUD + 0.25); pose_ = { x: -1.25, z: 151.2, yaw: SUD - 0.3 }; Object.assign(H, { x: 1.5, z: 151.3, yaw: SUD - 0.5 }); D.regarde(null) }]], dit: [[0.5, 'kaede', 'Trois cents.'], [1.9, 'hero', 'C’est beaucoup.'], [3.5, 'kaede', 'C’est trois cents. On nous en avait promis soixante autres. Où sont les soixante ?', { mood: 'doute' }]] },
      { de: [-3, 1.52, 154], vers: [-1.1, 1.42, 151.3], de2: [-2.8, 1.52, 153.8], fov: 32, s: 13.2, dit: [[0.4, 'genjiro', 'Une catastrophe à la fois. J’ai tracé des places à la craie, comme au marché. Ils vont croire que c’était prévu.', { mood: 'ruse' }], [7.8, 'genjiro', 'Le mot, c’est « halte ». Une seule fois, sans crier, avec l’air d’avoir déjà mangé.']] },
      { de: [-10.2, 2.4, 146.5], vers: [-14.3, 3.4, 139.5], de2: [-10.8, 2.9, 145.6], fov: 36, s: 8.6, quand: [[0.4, () => (tire = 0.001)]], dit: [[0.5, 'yorie', 'Je monte. Non, garde tes mains. Si tu m’aides, j’arriverai à l’heure, et ils croiront que j’ai peur.', { mood: 'ruse' }]] },
      { de: [0.15, 0.62, 123.9], vers: [-1.1, 0.5, 126], de2: [-0.05, 0.62, 124.1], fov: 36, s: 9.2, dit: [[0.5, 'takeru', 'Ma flaque fait des ronds. Il n’y a pas de vent.', { mood: 'doute' }], [4.1, 'hero', 'C’est toi qui trembles.'], [6.1, 'takeru', ami ? 'C’est aussi ce que je me suis dit.' : 'Je n’osais pas te le proposer.', { mood: 'doute' }]] },
      { de: [-1.2, 1.9, 163.5], vers: [-3, 1.6, 190], de2: [-1.7, 2.3, 165.4], fov: 40, s: 6, quand: [[0, () => { K.place(0.1, 161.3, SUD); pose_ = null; G.place(-9, 157, NORD); Object.assign(H, { x: CENTRE.x, z: CENTRE.z, yaw: SUD }); par.iwa.etat = 'marche'; passe(par.iwa, false) }], [3.6, () => D.tient(HALTE, { vite: 14 })]] },
    ], () => { etape = 'jeu'; run.halte = 1; age = 0; T?.clear(), t.props.delete(T); for (const m of ronds) m.force = 0 })
  }

  // ---- the hours ----------------------------------------------------------------------------
  function lance(n) {
    vague = n
    age = 0
    run.halte = max(run.halte ?? 0, n + 1)
    if (n < 3) {
      for (const id of VAGUES[n]) if (id === 'kumo') t.apres(5, () => passe(par.kumo, false)); else passe(par[id], false)
      if (n) t.dis([ANNONCES[n]])
    } else engins(), t.dis([ANNONCES[3]])
  }
  if (depart) lance(depart)
  function regle(dt) {
    age += dt
    const p = par.iwa
    if (vague === 0) {
      // He draws one side of the square, on all fours, in front of an army.
      if (age > 3) trait = min(1, trait + dt * (p.ordre === 'halte' ? 0.055 : 0.011))
      if (!annonce && age > 6) annonce = 1, t.crie('genjiro', 'Pas encore ! Il me reste un côté ! Fais-les tenir debout !', { mood: 'peur' }), silence = temps + 3
      if (trait >= 1 && annonce === 1) annonce = 2, p.attend && passe(p, false), t.dis([['genjiro', 'C’est bon. Qu’ils ne marchent pas sur le trait.']])
      if (trait < 1 && p.ordre === 'va' && p.tete > p.chemin.long - 2.6) arrete(p, false), p.attend = true, crie('quatre', [['Isokichi', 'On attend. Il y a un monsieur à quatre pattes.', { mood: 'doute' }]])
      if (trait >= 1 && p.tete > p.centre - 2 || age > 60) lance(1)
    } else if (vague === 1) { if (age > 12 && VAGUES[1].some((id) => par[id].queue > par[id].centre - 5 || par[id].fini) && !F) lance(2) }
    else if (vague === 2) { if (cols.every((c) => c.etat === 'place') && !t.parle) lance(3) }
    else if (convois.length && (convois.filter((c) => c.s > c.centre - 8.5).length > 1 || age > 22)) filmM()
    for (const c of enJeu()) {
      if (c.refus > 0) c.refus -= dt
      // Kept waiting, they leave, and they have something to say about it.
      if (c.ordre === 'halte' && !c.melee && !c.attend && !(c.recule > 0) && c.tient > patience) passe(c, false), c.refus = 3, silence = 0, crie(c.id + '.vexe', DITS[c.id].vexe, 5)
      if (c.id === 'iwa' && c.ordre === 'halte' && c.v < 0.1 && (c.toux -= dt) < 0) {
        c.toux = 0.35 + 0.8 * h()
        const g = c.gens[floor(h() * c.gens.length)]
        if (!g.libre && !g.mode) son.reponse?.('toux', clamp((H.x - g.f.p.x) / 8, -1, 1), 6), (g.mode = { ou: () => ({ x: g.f.p.x, z: g.f.p.z }), geste: () => 'eternue' }), t.apres(1.6, () => g.mode?.o === undefined && (g.mode = null))
      }
    }
    for (const c of cols) if (c.etat === 'marche' && c.fini) placee(c)
  }

  // ---- the hand, and who it speaks to ---------------------------------------------------------
  const p_ = {}
  function designe(i) {
    const l = hypot(i.x, i.y), cap = l > 0.3 ? atan2(i.x, -i.y) : H.yaw
    let best = null, prix = 1e9
    for (const c of vague === 3 ? convois.filter((c) => !c.gele && !c.refus) : enJeu()) {
      if (c.melee) continue
      let d, x, z
      if (c.rows) {
        // The head as long as it has not gone by, then whatever row is nearest.
        c.front(p_)
        x = p_.x, z = p_.z, d = hypot(x - H.x, z - H.z)
        for (const w of c.rows) if (!w.sorti && d > 5) { const q = hypot(w.x - H.x, w.z - H.z); if (q < d - 4) x = w.x, z = w.z, d = q }
      } else x = c.pieces[0].x ?? 0, z = c.pieces[0].z ?? 230, d = hypot(x - H.x, z - H.z)
      if (d > VOIX) continue
      const a = abs(wrap(atan2(H.x - x, H.z - z) - cap))
      c.loin = !!c.A?.aveugle && d > c.A.aveugle && c.ordre === 'va'
      const q = d / VOIX + a * 0.95 - (c === choisi ? 0.22 : 0) - 0.35 * (c.alerte ?? 0)
      if (a < 1.5 && q < prix) prix = q, best = c, (best.ou = { x, z })
    }
    choisi = best
    halo.force += ((best ? 0.75 : 0) - halo.force) * pas(9, 0.016)
    if (best) halo.move(best.ou.x, best.ou.z)
  }
  function marche(dt, i) {
    const l = hypot(i.x, i.y), v = F?.tenu ? 0 : 3.6 * min(1, l), px = H.x, pz = H.z
    if (l > 0.12) {
      const cap = atan2(i.x, -i.y)
      H.yaw += wrap(cap - H.yaw) * pas(11, dt)
      H.x += (-i.x / l) * v * dt, H.z += (i.y / l) * v * dt
    } else if (choisi) H.yaw += wrap(atan2(H.x - choisi.ou.x, H.z - choisi.ou.z) - H.yaw) * pas(4, dt)
    else if (F) H.yaw += wrap(atan2(H.x - F.x, H.z - F.z) - H.yaw) * pas(4, dt)
    H.x = clamp(H.x, -21, 14), H.z = clamp(H.z, 161.4, 180.3)
    H.v = hypot(H.x - px, H.z - pz) / max(dt, 1e-3)
    if (geste && (geste.reste -= dt) < 0) geste = null
    D.tient(F?.tenu ? MILIEU : geste?.quoi === 'passe' ? PASSE[geste.reste > 0.72 ? 0 : 1] : geste ? HALTE : H.v < 0.3 && choisi?.ordre === 'halte' ? HALTE : DEBOUT, { vite: geste ? 18 : 10 })
  }
  const calme = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  function vue(dt) {
    const k = F ? 1 : etape === 'tas' ? 0.4 : 0, m = F ?? H
    const vers = { x: H.x * 0.62 - 0.6 + 0.3 * k * (m.x - H.x), y: 0.4, z: 175.6 + 0.42 * (H.z - CENTRE.z) - 2.4 * k }, de = { x: H.x * 0.72 - 0.4, y: 10.6 - 2.6 * k, z: H.z - 12.2 + 2.2 * k }
    const q = cam ? pas(calme ? 1.4 : 2.6, dt) : 1
    cam ??= { from: { ...de }, to: { ...vers } }
    for (const a of 'xyz') cam.from[a] += (de[a] - cam.from[a]) * q, cam.to[a] += (vers[a] - cam.to[a]) * q
    return { from: { ...cam.from }, to: { ...cam.to }, fov: 47 }
  }
  function decor(dt, time) {
    carres.iwa.trace(trait)
    P.ouvert = P.battants[0].ouvert + (porteOuverte - P.battants[0].ouvert) * pas(3.4, dt)
    if (tire > 0 && tire < 1) tire = min(1, tire + dt / 3.2)
    const y = etageY * ETAGE + 0.05
    E.monte(etageY, tire * tire * (3 - 2 * tire))
    Y.place(etageY % 2 ? -14.35 : -12.75, 139.15, SUD, y)
    Y.tient(tire > 0 && tire < 1 ? HISSE_ : DEBOUT, { vite: 7 })
    if (tire === 0 && etape !== 'film') tire = 0.001
    Object.assign(lampeY, { x: Y.x + 0.7, y: y + 0.95, z: 139.3 })
    ronds.forEach((m, i) => (m.value = 1 - ((time * 0.7 + i * 0.5) % 1)))
    for (const g of par.ame.gens) if (g.toile) {
      // Umbrellas shut one row after the other, like an answer.
      const c = par.ame, haut = c.ordre === 'va' || c.etat === 'attend' ? 1 : 0
      if (g.toile.voulu !== haut) g.toile.voulu = haut, t.apres(0.07 * g.w.r + 0.05 * g.l, () => (g.toile.but = haut))
    }
    let n = 0
    for (const c of enJeu()) if (c.ordre === 'halte' && !c.melee && !c.attend && n < 3) { const m = pouls[n++]; c.front(p_); m.force = 0.75, m.value = clamp(c.tient / patience), m.move(p_.x + p_.dx * 0.9, p_.z + p_.dz * 0.9) }
    while (n < 3) pouls[n++].force = 0
    if (hypot(t.hero().x - H.x, t.hero().z - H.z) > 0.6) t.pose(H.x, H.z, H.yaw)
  }

  t.foule(0.3)
  if (etape === 'film') film0()

  return {
    get etat() { return { halte: true, etape, vague, age, H, F, cols, convois, choisi, proche, bagarres, trait, prevoit, zone, enJeu, CENTRE } },
    update(dt, time, i) {
      temps += dt
      if (fini) return { done: true, hold: true, view: cam ? vue(dt) : undefined }
      for (const c of cols) c.update(dt, etape === 'film' ? null : H)
      if (convois.length) roulent(dt)
      if (M && vM === 0) M.regarde(null)
      decor(dt, time)
      if (t.film) return {}
      if (etape === 'tas') {
        age += dt
        if (h() < dt * 5 && age < 3.6) t.dust.souffle(CENTRE.x + 10 * (h() - 0.5), 0.5, CENTRE.z + 10 * (h() - 0.5), { n: 4, r: 0.9, size: 1, life: 1.2, alpha: 0.34, colour: 0xc9b797 }), son.bois(5, 0.6)
        if (age > 8.6) return { failed: true, hold: true, view: vue(dt) }
        return { hold: true, view: vue(dt) }
      }
      regle(dt)
      if (t.film) return {}
      prevois(dt)
      touche()
      if (F && etape === 'jeu') separe(dt, i)
      designe(i)
      if (i.pressed && !F?.tenu && !(F && hypot(H.x - F.x, H.z - F.z) < 3.6)) appuie()
      marche(dt, i)
      const c = choisi, pres = F && hypot(H.x - F.x, H.z - F.z) < 3.6
      t.ui.etat.touche = pres ? { text: F.tenu ? 'Reste entre eux' : 'Tiens : sépare-les', garde: !!F.tenu } : F ? null
        : c ? { text: c.ordre === 'halte' ? `${c.A?.nom ?? c.nom} peut passer` : c.loin ? 'Trop loin : la Pluie ne te voit pas' : `Arrête ${(c.A?.nom ?? c.nom).replace(/^L/, 'l')}`, garde: false } : null
      t.ui.etat.troupe = [{ nom: 'À leur place', nombre: cols.filter((c) => c.etat === 'place').length + ' sur 5', valeur: cols.reduce((s, c) => s + c.rows.filter((w) => w.sorti).length / 16, 0) / 5 }, ...(bagarres ? [{ nom: 'Bagarres', nombre: bagarres + ' sur ' + TAS, valeur: bagarres / TAS, bas: true }] : [])]
      return { hold: true, view: vue(dt), target: F ? { name: 'La bagarre', x: F.x, z: F.z } : undefined }
    },
    clear() {
      for (const j of jalons) j.clear()
      for (const c of convois) for (const o of c.pieces) { if (o.m) o.m.clear(); else if (o.g) o.g.removeFromParent(), o.g.traverse((m) => m.geometry?.dispose()) }
    },
  }
})
const COUPS = [['pousse', 'crie', 'tire', 'pousse', 'crie'], ['tire', 'pousse', 'crie', 'tire', 'pousse']]
const PLACES = [
  ['kaede', 'Un carré plein. Ils restent derrière le trait. Pourquoi ils restent derrière le trait ?', { mood: 'doute' }],
  ['kaede', 'Deux. Ne baisse pas la main.'],
  ['kaede', 'Trois. Il y en a un qui demande s’il faut un ticket.'],
  ['kaede', 'Quatre. C’est bien rangé. C’est affreux.', { mood: 'peur' }],
  ['kaede', 'Cinq. Cinq carrés. Et le bois fait encore du bruit.', { mood: 'peur' }],
]
const ANNONCES = [null,
  ['kaede', 'Deux d’un coup ! La Brume à droite, elle s’est perdue. Le Verre à gauche, il ne sait pas s’arrêter court.'],
  ['kaede', 'La Pluie, à droite ! Ils marchent sous leurs toiles, ils ne voient que leurs pieds. Va leur montrer ta main de près.'],
  ['genjiro', 'Ils ont des roues. Personne ne m’a parlé de roues.', { mood: 'peur' }],
]
const DITS = {
  iwa: { halte: [['Isokichi', 'On allait s’arrêter. C’est l’heure de tousser.', { mood: 'épuisé' }], ['Isokichi', 'Encore ? On n’a plus de quoi tousser.', { mood: 'épuisé' }]], vexe: [['Isokichi', 'On a toussé. On y va.'], ['Isokichi', 'Debout, on s’enrhume. En marche.', { mood: 'épuisé' }]] },
  suna: { halte: [['gonza', 'Je m’arrête parce que je l’avais prévu !', { mood: 'colère' }], ['gonza', 'Deuxième arrêt. Il est sur mon tableau. Qui a mon tableau ?', { mood: 'colère' }]], vexe: [['gonza', 'Neuf ! J’ai compté jusqu’à neuf ! On repart !', { mood: 'colère' }], ['gonza', 'Un four, ça n’attend pas ! Nous non plus !', { mood: 'colère' }]] },
  kiri: { halte: [['oshima', 'Oshima, quatre-vingt-deux ans, hanche gauche ! On devait être à l’est ! Qui a déplacé l’est ?', { mood: 'colère' }], ['oshima', 'On ne dérive pas, mon petit. On cherche.']], vexe: [['oshima', 'À mon âge, debout, on prend racine ! Avancez !', { mood: 'colère' }], ['oshima', 'Il a baissé le bras. Si, il l’a baissé. Avancez.', { mood: 'ruse' }]] },
  ame: { halte: [['daigen', 'Pardon. On ne voit rien, là-dessous. Pardon. C’était votre pied ?', { mood: 'peur' }], ['daigen', 'Je suis arrêté ? Dites-moi si je suis arrêté.', { mood: 'peur' }]], vexe: [['daigen', 'Pardon. Ça pousse, derrière. Pardon.', { mood: 'peur' }]] },
  kumo: { halte: [['densuke', 'Plus un geste ! Toi, repose ton pied. Non. Garde-le. C’est très bien.', { mood: 'colère' }], ['densuke', 'Encore ? J’ai un homme sur une jambe !', { mood: 'colère' }]], vexe: [['densuke', 'Ses crampes nous regardent ! En avant !', { mood: 'colère' }]] },
}
const AVEUGLES = [['genjiro', 'De près ! La Pluie ne voit que ses pieds !'], ['kaede', 'Plus près. Mets ta main sous leur nez.']]
const REFUS = [['Une voix', 'On a déjà attendu, nous ! Demandez aux autres !', { mood: 'colère' }], ['Une voix', 'Votre main, on l’a vue tout à l’heure !', { mood: 'colère' }]]
const BAGARRES = [
  ['densuke', 'Ils ont commencé !', { mood: 'colère' }],
  ['gonza', 'On n’a pas commencé, on était prioritaires !', { mood: 'colère' }],
  ['kaede', 'Mets-toi au milieu ! Au milieu, les deux bras !', { mood: 'peur' }],
]
const SEPARES = [
  ['Une voix', 'Il m’a marché sur l’ombre. — Vous n’aviez pas d’ombre, il fait nuit.'],
  ['Une voix', 'Rendez-moi mon foulard. Celui-là est à vous. Alors le mien est où ?'],
  ['oshima', 'Vous êtes venus pour la porte, ou pour vous coiffer ?', { mood: 'colère' }],
]
const ENGINS = [['gonza', 'Ils ont démarré ! Poussez ! Le Verre ne passera pas après une poutre !', { mood: 'colère' }], ['densuke', 'Une course ? Personne n’a dit que c’était une course ! Courez !', { mood: 'colère' }]]
