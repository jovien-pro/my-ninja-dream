import { poussee } from '../armee/poussee.js'
import { double, pose } from '../double.js'
import { acte } from '../theatre.js'
import { BOIS, FEND, NORD, SUD, ami, armure, choix, devant, habitant, monte, porteur, toile } from './lieu.js'
import { dresse, poches as villes, voisin } from './poches.js'

// « Faites de la place ». Three hundred people ran to the only shelter they
// know, and the last ones push because of the sand. Nobody is wicked, and it
// has never been so dangerous. One umbrella opens a hole in the crowd; held
// while the swell goes by, the hole stays. From hole to hole, to the wood.
const FOYER = { x: 0, z: BOIS, large: 1.32 }
const TOUTES = 6, BRAS = 7, REPRISES = [0, 3, BRAS]
const { min, max, hypot, abs, sin, cos, sqrt, PI } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
// Holding on to the sleeve of whoever opens the way.
const SUIT = pose(FEND, { torse: [-0.16, 0.05, 0], hanches: [0, 0.04, -0.02, -0.06, 0, 0], tete: [0.02, 0.1, 0], d: [0.2, -0.05, -0.2, 0.8, -0.4, 0.5, 0, 0.2, 0.6], g: [-0.12, 0.2, -0.42, -0.8, -0.6, 0.3, 0, 0.1, 1] })

// One foot against the wood, the other arm far out.
const HISSE = pose(FEND, { torse: [-0.34, 0.3, 0], hanches: [0, 0.2, 0.05, -0.1, 0.2, 0], pg: [-0.24, 0, -0.42, 0.2, 0], pd: [0.24, 0, 0.36, -0.5, 0], g: [-0.3, 0.3, 0.2, -1, -0.4, 0.4, 0, 0.2, 1] })

export default acte({ heure: 2, sur: 'Contre la grande porte', nom: 'Faites de la place' }, (t, ctx) => {
  const { b, run, son } = t, h = t.hasard
  const depart = run.houle ?? 0, droites = armure(ctx) ? 5 : 3, tordues = 10 - droites
  const P = monte(t, { planches: 10, droites, entailles: Math.max(6, run.entailles ?? 14) })
  P.bombe = 0.5
  const F = poussee(t, { mur: devant(P), foyer: FOYER, centre: { x: 0, z: 146 }, envie: 0.55 })
  // Three hundred people in half a circle around the seam of the door.
  // The pockets on the edge call their own people to close the ring: nine each, more or less.
  const PORTEE = 12.6, N = 296 - 9 * ['suna', 'iwa', 'kumo', 'kiri', 'ame'].filter((v) => choix(ctx, v)).length
  for (let i = 0; i < N; i++) {
    const r = PORTEE * sqrt((i + 0.5) / N), a = ((i * 0.618034) % 1) * PI - PI / 2, x = FOYER.x + (r * sin(a)) / FOYER.large, z = FOYER.z + 0.3 + r * cos(a)
    // Cities ran together: a colour is a drift, not a block.
    const k = (((a / PI + 0.5) * 5 + 1.5 * (h() - 0.5)) | 0) % 5
    const f = habitant(t, voisin(x, z) ?? max(0, k), x, z, NORD + 0.8 * (h() - 0.5), { presse: true })
    f.eteint = true
    F.ajoute(f)
  }
  const etat = { rang: depart, sauves: run.sauves ?? 0, bras: [], rates: 0 }
  let etape = 'film', R = null, attente = 2.6, vague = null, compte = 0, dernier = null, bois = null, temps = 0, tombes = 0, recule = 0, cam = null, fini = null, dit = 0, prochain = 1.5
  const debut = { x: 0, z: FOYER.z + PORTEE - 1.1 }
  const pris = [], H = porteur(t, debut.x, debut.z, NORD)
  const K = double(t, 'kaede', debut.x + 0.1, debut.z + 0.6, NORD).tient(SUIT)
  K.porte = (dt) => {
    // Always on the side the hero comes from, one step behind, never lost.
    const dx = K.x - H.x, dz = K.z - H.z, d = hypot(dx, dz) || 1, but = 0.62, q = 1 - Math.exp(-dt * 7)
    const x = K.x + (H.x + (dx / d) * but - K.x) * q, z = K.z + (H.z + (dz / d) * but - K.z) * q, v = hypot(x - K.x, z - K.z) / max(dt, 1e-3)
    return { x, z, y: t.sol(x, z), yaw: K.yaw + Math.atan2(sin(H.yaw - K.yaw), cos(H.yaw - K.yaw)) * q, v }
  }
  K.prend('g', () => ({ x: H.x + 0.17 * sin(H.yaw) - 0.12 * cos(H.yaw), y: t.sol(H.x, H.z) + 1.12, z: H.z + 0.17 * cos(H.yaw) + 0.12 * sin(H.yaw) }))
  // The two who stayed inside. From above, only their arms through the gap.
  const T = double(t, 'takeru', 0.9, 134.6, SUD), Q = double(t, 'rino', -1.7, 133.4, SUD)
  F.heros = H
  H.r = 0.4

  // ---- the cities that turned round each keep a pocket of air
  const poches = villes(t, F)

  // ---- a hole
  function ouvre() {
    // At the wood it is one's own hole that counts, even next to another.
    if (etape !== 'planches' && pris.some((o) => hypot(o.x - H.x, o.z - H.z) < o.r + 0.5)) return void parle('deja', DEJA)
    R = F.rond(H.x, max(H.z, BOIS + 0.9), { but: 2.2, vite: 1.3 })
    R.r = 0.45
    R.tenue = 0
    son.papier?.(0, 1)
  }
  function lache() {
    if (!R) return
    if (!R.pris) R.ferme()
    R = null
  }
  // It holds: arms link, a lit umbrella comes to stand in the middle.
  function prend(a) {
    a.prend(clamp(a.r, 1.7, 2.1))
    pris.push(a)
    dernier = a
    // The hands are free again, even if the button is still down.
    R = null
    son.clochette?.(0)
    t.secoue(0.25)
    lumiere(a)
    for (const k of etat.bras) if (k.etat === 'leve' && hypot(k.g.f.p.x - a.x, k.g.f.p.z - a.z) < a.r + 0.9) sauve(k, a)
  }
  function lumiere(a) {
    const g = F.pres(a.x, a.z, 3.4, (g) => g.f.kit === 'parapluie' && !g.dedans) ?? F.pres(a.x, a.z, 5, (g) => g.f.kit === 'libre' && !g.dedans && !etat.bras.some((k) => k.g === g))
    if (!g) return
    const f = g.f
    b.depose?.(f)
    F.geste(g, 'ombrelleMarche', { fade: 0.3 })
    Object.assign(g, { dedans: a, lourd: 0.4, but: { x: a.x + 0.55, z: a.z + 0.5, pace: 2.1, stop: 0.2, arrive: () => { F.geste(g, 'ombrelle'); g.ancre = { x: a.x + 0.55, z: a.z + 0.5 } } } })
    a.porte = toile(t, f)
  }

  // ---- somebody has no air left
  function leve(rang) {
    const de = dernier ?? { x: debut.x, z: debut.z }, pas = clamp((de.z - BOIS - 1.6) / max(1, BRAS - rang), 1.2, 2.3), cote = rang % 2 ? 1 : -1
    // The one we would like: a stride nearer to the wood, on the other side.
    const z = max(BOIS + 0.9, de.z - pas), large = min(4.6, 0.62 * (z - BOIS) + 1.6), x = clamp(de.x + cote * (1.6 + 1.7 * h()), -large, large)
    let g = null, prix = 1e9
    for (const o of F.gens) {
      const p = o.f.p
      if (o.f.kit !== 'libre' || o.rond || o.dedans || o.impose || o.but || p.z > de.z + 0.6 || abs(p.x) > 5.4) continue
      let q = hypot(p.x - x, p.z - z) + 0.7 * o.f.grain
      for (const a of pris) q += 9 * max(0, a.r + 1.2 - hypot(a.x - p.x, a.z - p.z))
      for (const a of poches) q += 6 * max(0, 2.7 - hypot(a.x - p.x, a.z - p.z))
      for (const k of etat.bras) if (k.etat === 'leve') q += 5 * max(0, 2.6 - hypot(k.g.f.p.x - p.x, k.g.f.p.z - p.z))
      q += 1.5 * max(0, hypot(p.x - de.x, p.z - de.z) - 4.4)
      if (q < prix) prix = q, g = o
    }
    if (!g) return false
    const T = (rang ? 14.5 : 17) * (1 + 0.16 * min(3, t.essai))
    F.geste(g, 'brasSeul', { fade: 0.35, speed: 10 / T, at: 0 })
    etat.bras.push({ g, rang, t: 0, T, etat: 'leve' })
    son.reponse?.('toux', clamp((g.f.p.x - H.x) / 6, -1, 1), 4)
    // Kaede reads the crowd: a side, never a number of metres.
    const dx = g.f.p.x - H.x, dz = g.f.p.z - H.z
    t.crie('kaede', rang ? `${abs(dx) < 1.1 ? 'Un bras, droit devant.' : dx < 0 ? 'Un bras, à gauche.' : 'Un bras, à droite.'}${abs(dz) > 4 ? ' Loin.' : ''}` : 'Un bras. Là. Il n’y a que le bras.')
    return true
  }
  function sauve(k, a) {
    k.etat = 'sauve'
    etat.sauves++
    etat.rang = max(etat.rang, k.rang + 1)
    const c = REPRISES.filter((r) => r <= etat.rang).at(-1)
    if (c > (run.houle ?? 0)) run.houle = c
    run.sauves = etat.sauves
    const { g } = k, w = Math.atan2(g.f.p.x - a.x, g.f.p.z - a.z), d = max(0.35, a.r - 1)
    F.geste(g, 'soutenu', { fade: 0.4 })
    Object.assign(g, { dedans: a, lourd: 0.3, but: { x: a.x + d * sin(w), z: a.z + d * cos(w), pace: 0.8, stop: 0.15, arrive: () => { g.ancre = { x: a.x + d * sin(w), z: a.z + d * cos(w) } } } })
    son.haleine?.(1)
    if (etat.sauves === 4) dit = temps + 4.5, t.apres(0.5, () => t.dis([['kaede', 'Quatre lampes. On peut presque lire le chemin.']]))
    else parle('sauve', SAUVES, 'Une voix', 0.5)
  }
  // The arm went down by itself. Everybody stops at once: this crowd was never cruel.
  function tombe(k) {
    k.etat = 'tombe'
    run.bras = (run.bras ?? 0) + 1
    tombes++
    recule = 4.2
    F.calme = 0
    F.houles.length = 0
    vague = null
    attente = 5
    t.foule(0.05)
    const { x, z } = k.g.f.p
    for (const g of F.gens) {
      const dx = g.f.p.x - x, dz = g.f.p.z - z, d = hypot(dx, dz)
      if (g === k.g || d > 5 || g.rond || g.dedans || g.impose) continue
      g.regard = { x, z }
      g.recule = true
      g.but = { x: g.f.p.x + (dx / (d || 1)) * 0.9, z: g.f.p.z + (dz / (d || 1)) * 0.9 + 0.5, pace: 1.1, stop: 0.12 }
    }
    F.geste(k.g, 'soutenu', { fade: 0.3 })
    const l = t.pioche('houle.tombe', TOMBES)
    if (l) t.dis(l)
  }
  function parle(cle, liste, qui = null, apres = 0) {
    if (temps < dit) return
    const l = t.pioche('houle.' + cle, liste)
    if (!l) return
    dit = temps + 4.5
    t.apres(apres, () => t.dis([Array.isArray(l) ? l : [qui ?? 'Une voix', l]]))
  }

  // ---- the swell
  function houle(force) {
    vague = F.houle({ force, vite: 4, large: 2.9, de: -(PORTEE + 1.5), fin: 0.6 })
    compte++
    son.souffle?.(3.4, 0.55 + 0.4 * force)
    if (compte === 1) t.crie('yorie', 'Ça vient du fond ! Tenez-vous !')
    else if (compte % 3 === 0) parle('houle', HOULES)
  }
  function passe(dt) {
    const w = vague
    // A swell that ended while the hands were busy is not owed to anybody.
    if (R?.brave && !F.houles.includes(R.brave)) R.brave = null
    if (!w) return
    const ici = F.long(H.x, H.z)
    t.foule(0.25 + 0.55 * clamp(1 - abs(w.s - w.large / 2 - ici) / 5))
    if (R && !R.pris) {
      if (!R.brave && w.s > F.long(R.x, R.z) - R.r && w.s < F.long(R.x, R.z) + 0.6 && R.r > 1.05) R.brave = w
      if (R.brave === w && w.s - w.large > F.long(R.x, R.z) - 0.4) {
        R.brave = null
        // At the wood nothing takes by itself: it is this one, swell after swell.
        if (etape === 'planches') tient()
        else prend(R)
      }
    }
    // Shut, one is carried by the crowd like everybody else.
    const q = (w.s - ici) / w.large
    H.houle = q > 0 && q < 1 ? sin(PI * q ** 0.7) * w.force : 0
    H.tremble += ((R && H.houle ? H.houle : 0) - H.tremble) * (1 - Math.exp(-dt * 8))
    if (H.houle > 0.4 && R) t.secoue(0.35 * H.houle)
    if (!F.houles.includes(w)) vague = null, (H.houle = 0)
  }

  // ---- against the wood
  function auBois() {
    etape = 'bois'
    bois = { frappes: 0, reponse: 0, planches: 0, droites: 0, rates: 0, ouvert: 0, passent: 0, file: 0 }
    t.crie('kaede', 'Le bois. On y est.')
  }
  function frappe() {
    bois.frappes++
    P.coup(0.02)
    son.toc(0)
    if (bois.frappes < 3) return
    etape = 'attend'
    t.apres(0.9, () => [0, 0.34, 0.68].forEach((s) => t.apres(s, () => son.toc(3))))
    t.apres(2.1, () => t.dis([
      ['takeru', 'C’est qui ?'],
      ['hero', 'Moi.'],
      ['takeru', ami(ctx) ? 'Je tire !' : 'Je tire. Reste là. Enfin, ne bouge pas.', { mood: 'joie' }],
    ], () => { etape = 'planches'; attente = 1.2; saute(false) }))
  }
  // The baker's planks come off by themselves. The carpenters' each hold one more swell.
  function saute(droite) {
    const c = droite ? P.clous.find((c) => c.tient && c.droite) : P.clous.find((c) => c.tient && !c.droite)
    if (!c) return false
    P.declouer(c.i, h)
    droite ? bois.droites++ : bois.planches++
    son.craque?.(1, 2)
    son.bois(2, 1)
    t.dust.copeaux(0, c.y, BOIS, { n: 6, force: 1.4 })
    bois.but = 0.34 * ((bois.droites + bois.planches) / 10) ** 1.6
    return true
  }
  function tient() {
    if (!saute(true)) saute(false)
    bois.tenues = (bois.tenues ?? 0) + 1
    if (bois.droites >= droites) return void ((etape = 'dernier'), t.apres(1.4, sable))
    parle('planche', PLANCHES)
  }
  function manque() {
    bois.rates++
    P.ouvert *= 0.3
    P.coup(0.1)
    son.bois(1, 1.2)
    t.secoue(0.5)
    if (bois.rates < 3) t.crie('takeru', bois.rates === 1 ? 'Ça se referme ! Il me faut de la place, devant !' : 'Mes doigts ! Non, ça va. Il m’en reste. De la place !', { mood: 'peur' })
    else recule = 3.6, (tombes = 3), (F.calme = 0), (F.houles.length = 0), (vague = null), t.dis([['Une voix', 'Reculez. Tous. Doucement. On recommence.', { mood: 'peine' }]])
  }
  // Takeru in the gap: an arm goes out, takes a sleeve, brings somebody in.
  function dedans(time) {
    const ouvre_ = P.jour > 0.6, a = ouvre_ ? 0.5 + 0.5 * sin(time * 3.1) : 0
    T.tient(ouvre_ ? HISSE : FEND, { vite: 8 })
    T.va(0.55 * (ouvre_ ? 1 : 1.6), ouvre_ ? 135.4 : 136.2, 1.4, SUD)
    T.prend('d', ouvre_ ? { x: 0.1, y: 1.15, z: 137.2 - 1.3 * a } : null)
    Q.regarde({ x: 0, y: 1.3, z: 137 })
  }
  function passage(dt) {
    P.ouvert += ((bois.but ?? 0) - P.ouvert) * (1 - Math.exp(-dt * 3))
    P.bombe += ((etape === 'fin' ? 0.1 : 0.55 + 0.35 * (H.houle ?? 0)) - P.bombe) * (1 - Math.exp(-dt * 6))
    if (P.jour < 0.75 || recule > 0) return
    // Whoever the swell carried into the gap is pulled in, not left in it.
    for (const g of [...F.gens]) if (!g.but && g.f.p.z < BOIS - 0.15) entre(g)
    if ((bois.file -= dt) > 0) return
    bois.file = 0.42
    const g = F.pres(0, BOIS + 1.2, 3.2, (g) => !g.rond && !g.dedans && g.f.kit === 'libre')
    if (g) entre(g)
  }
  function entre(g) {
    // Backwards at first, then a hand pulls them in.
    g.recule = bois.passent < 6
    g.lourd = 0.3
    g.dedans = R ?? dernier
    g.but = { x: 0.18 * (h() - 0.5), z: BOIS - 0.1, pace: 1.7, stop: 0.3, arrive: () => { g.recule = false; g.but = { x: 3.4 * (h() - 0.5), z: 130 - 2 * h(), pace: 2.6, stop: 0.6, arrive: () => { bois.passent++; F.retire(g); b.renvoie(g.f) } } } }
  }

  function sable() {
    etape = 'sable'
    fini = 0
    lache()
    vague = null
    t.brise(0, -1, 1)
    for (let i = 0; i < 5; i++) t.apres(0.25 * i, () => t.dust.voile?.(3 * (i - 2), 0.6, 158 - 2 * i, 7, { n: 9, size: 5, life: 5, alpha: 0.2, vz: -4.2 }))
    son.souffle?.(4.5, 0.7)
    t.apres(1.8, () => { F.calme = 0; t.foule(0.05) })
    for (let i = 0; i < 9; i++) t.apres(2.2 + 0.28 * i + 0.2 * h(), () => { son.reponse?.('toux', 2 * h() - 1, 6); const g = F.pres(9 * (h() - 0.5), 141 + 7 * h(), 3); g && F.geste(g, 'essuie' in t.army.table ? 'essuie' : 'regarde') })
    t.apres(3.6, () => t.dis([
      ['densuke', 'C’est tout ?', { mood: 'doute' }],
      ['Une voix', 'On s’est écrasés pour ça.', { mood: 'peine' }],
      ['asae', 'Je ne poussais pas. J’étais devant.', { mood: 'peur' }],
    ], () => t.apres(0.7, fend)))
  }
  function fend() {
    // In that calm, the spear lets go. Nobody touched it.
    P.casse(h)
    P.bombe = 0
    son.craque?.(1.4, 1)
    t.secoue(0.6)
    t.apres(1.4, () => t.dis([['genjiro', 'Rentrés. Tous rentrés. Ça ne fait rien.', { mood: 'peine' }]], () => (etape = 'fini')))
  }

  // ---- the picture: from the sky, then lower and lower
  function vue(dt) {
    const pres = etape === 'bois' || etape === 'attend' || etape === 'planches' || etape === 'dernier' ? 1 : etape === 'sable' || etape === 'fini' ? 1.35 : 0
    const de = { x: H.x * 0.55 + 1.6 * pres, y: 12.6 - 5.6 * pres, z: H.z + 10.2 - 0.6 * pres }, vers = { x: H.x * 0.75 - 0.4 * pres, y: 0.2 + 1.5 * min(1, pres), z: H.z - 2.4 + 0.9 * min(1, pres) }
    const q = cam ? 1 - Math.exp(-dt * 2.2) : 1
    cam ??= { from: { ...de }, to: { ...vers } }
    for (const a of 'xyz') cam.from[a] += (de[a] - cam.from[a]) * q, cam.to[a] += (vers[a] - cam.to[a]) * q
    return { from: { ...cam.from }, to: { ...cam.to }, fov: 42 }
  }
  function marche(dt, i) {
    const tenu = !!R, serre = F.serre(H.x, H.z, 1.1), v = tenu || recule > 0 ? 0 : 1.95 * (1 - 0.35 * serre), l = max(1, hypot(i.x, i.y))
    let vx = (i.x / l) * v, vz = (-i.y / l) * v
    if (hypot(vx, vz) > 0.1) { const a = Math.atan2(-vx, -vz); H.yaw += Math.atan2(sin(a - H.yaw), cos(a - H.yaw)) * (1 - Math.exp(-dt * 8)) }
    const pousse = (H.houle ?? 0) * (tenu ? 0.1 : 0.8), dx = FOYER.x - H.x, dz = FOYER.z - H.z, d = hypot(dx, dz) || 1
    const px = H.x, pz = H.z
    H.x += (vx + (dx / d) * pousse) * dt
    H.z += (vz + (dz / d) * pousse) * dt
    H.x = clamp(H.x, -8.6, 8.6)
    H.z = clamp(H.z, BOIS + 0.75, debut.z + 1.5)
    H.v = hypot(H.x - px, H.z - pz) / max(dt, 1e-3)
    H.u += ((R ? clamp(0.25 + R.r / 2) : 0) - H.u) * (1 - Math.exp(-dt * 9))
    H.penche.x = -0.05 * vz - 0.12 * (H.houle ?? 0) * (dz / d), H.penche.z = 0.05 * vx + 0.12 * (H.houle ?? 0) * (dx / d)
  }

  if (depart) dernier = { x: 0, z: FOYER.z + PORTEE - 1.1 - (depart / BRAS) * (PORTEE - 2.6), r: 0 }, (H.x = dernier.x, H.z = dernier.z), (K.x = H.x), (K.z = H.z + 0.6)
  F.tasse(4)
  for (const o of poches) dresse(t, o)
  etape = 'jeu'

  return {
    get etat() { return { etape, H, R, bras: etat.bras, rang: etat.rang, sauves: etat.sauves, vague, attente, tombes, pris, bois, F, P, BOIS, compte, poches } },
    update(dt, time, i) {
      temps += dt
      if (etape === 'fini') return { done: true, hold: true, view: vue(dt) }
      if (t.film) return {}
      if (recule > 0 && (recule -= dt) <= 0) {
        F.calme = 1
        for (const g of F.gens) if (g.recule) g.recule = false, (g.regard = null), (g.but = null)
        for (const k of etat.bras) if (k.etat === 'tombe') F.geste(k.g, null), (k.etat = 'parti')
        if (tombes >= 3) return { failed: 'La foule entière recule de cinq mètres en se demandant pardon. Personne n’est blessé. Tout est à refaire.', hold: true, view: vue(dt) }
      }
      marche(dt, i)
      if (etape !== 'sable' && etape !== 'dernier') {
        if (i.pressed && !R && recule <= 0) {
          if (etape === 'bois' && hypot(H.x, H.z - BOIS) < 2.1) frappe()
          else ouvre()
        }
        if (R && !i.held) lache()
        if (recule <= 0 && (attente -= dt) <= 0 && !vague) attente = TOUTES * (etape === 'planches' ? 0.82 : 1), houle(min(1.15, 0.75 + 0.05 * etat.rang + (etape === 'planches' ? 0.1 : 0)))
      }
      passe(dt)
      // One walks past what a city left there.
      for (const p of poches) if (!p.vu && temps > max(dit, 16) && !R && hypot(p.x - H.x, p.z - H.z) < (p.seul ? 2.9 : 3.1) && !t.parle) p.vu = true, (dit = temps + 6), t.dis(p.dit)
      // Arms: one, then another; two at once from the fourth.
      const leves = etat.bras.filter((k) => k.etat === 'leve')
      if (etape === 'jeu' && recule <= 0) {
        const suivant = etat.rang + leves.length
        if (suivant < BRAS && (prochain -= dt) <= 0 && (!t.parle || prochain < -3.4) && leves.length < (etat.rang >= 3 ? 2 : 1) && (compte > 0 || depart)) prochain = leve(suivant) ? (etat.rang >= 3 ? 5.6 : 1.2) : 0.4
        for (const k of leves) {
          // Inside an open hole there is air again: the arm waits for the hands.
          const air = R && R.r > 0.9 && hypot(R.x - k.g.f.p.x, R.z - k.g.f.p.z) < R.r + 0.7
          if (!air) k.t += dt
          k.g.f.speed = air ? 0.05 : 10 / k.T
          k.g.f.flash = 0.07 + 0.06 * sin(time * (5 + 5 * (k.t / k.T)))
          const p = poches.find((o) => o.libre && hypot(o.x - k.g.f.p.x, o.z - k.g.f.p.z) < o.portee)
          if (p && k.t > 5) p.libre = false, (p.vu = true), sauve(k, p.a), (dit = temps + 6), t.apres(0.4, () => t.dis(p.dit))
          else if (pris.some((o) => hypot(o.x - k.g.f.p.x, o.z - k.g.f.p.z) < o.r + 0.5)) sauve(k, pris.find((o) => hypot(o.x - k.g.f.p.x, o.z - k.g.f.p.z) < o.r + 0.5))
          else if (k.t > k.T) tombe(k)
        }
        if (etat.rang >= BRAS && !leves.length) auBois()
      }
      if (etape === 'planches') {
        // A swell that finds no hole here pushes the leaves shut again.
        if (vague && !vague.vu && vague.s > -1.3) {
          vague.vu = true
          if (!R || (R.r < 1.05 && R.brave !== vague) || hypot(R.x, R.z - BOIS) > 3.4) manque()
        }
        if ((bois.saute = (bois.saute ?? 2) - dt) <= 0 && bois.planches < tordues) bois.saute = 1.7 + 1.4 * h(), saute(false)
      }
      if (bois) passage(dt), dedans(time)
      const texte = etape === 'bois' && hypot(H.x, H.z - BOIS) < 2.1 ? 'Frapper à la porte' : R ? 'Garder ouvert pendant la houle' : etape === 'sable' || etape === 'attend' || etape === 'dernier' ? null : 'Tenir : ouvrir le parapluie'
      t.ui.etat.touche = texte && { text: texte, garde: !!R && !!vague }
      const cible = leves.sort((p, q) => p.T - p.t - (q.T - q.t))[0]
      return {
        hold: true, view: vue(dt),
        target: cible ? { name: 'Un bras levé', x: cible.g.f.p.x, z: cible.g.f.p.z } : etape === 'bois' ? { name: 'La porte', x: 0, z: BOIS } : undefined,
      }
    },
    clear() {},
  }
})

const DEJA = [['kaede', 'Ici, il y a déjà de la place. Plus loin.'], ['Une voix', 'On respire, ici. Allez voir les autres.']]
const SAUVES = [
  'J’ai retrouvé mes pieds. Les deux.',
  ['Une voix', 'Vous me teniez le coude. Depuis quand vous me tenez le coude ?'],
  ['asae', 'Pardon, monsieur. C’est votre manche que je mords depuis tout à l’heure.', { mood: 'peur' }],
  ['Une voix', 'Je suis de Gorota. — Moi, de Tsuruji. — Serrez quand même.'],
  ['Une voix', 'J’ai perdu une sandale. Je ne la cherche pas.'],
]
const HOULES = [
  ['gonza', 'Tanpopo, on recule ! — Où ? — Je n’ai pas de tableau pour ça.', { mood: 'peur' }],
  ['oshima', 'Mon petit, enlève ton coude de ma hanche. Non. Laisse-le. Il me tient debout.'],
  ['daigen', 'Pardon. Pardon. Ce n’est pas moi, c’est derrière. Pardon.', { mood: 'peur' }],
  ['Une voix', 'Qui pousse ? — Personne. — Alors pourquoi j’avance ?'],
]
const PLANCHES = [
  ['takeru', 'Une droite ! C’est du beau travail. Je la déteste.', { mood: 'joie' }],
  ['Une voix', 'Les miennes viennent toutes seules ! — Tu es boulanger. — Et alors, c’est cuit !'],
  ['rino', 'Le premier qui passe s’assoit par terre. Je ne veux voir personne debout et fier.'],
]
const TOMBES = [
  [['Une voix', 'Arrêtez. Arrêtez tout. Il y a quelqu’un par terre.', { mood: 'peur' }], ['Une voix', 'De l’eau. Pardon, madame. On ne savait pas que vous étiez là.', { mood: 'peine' }]],
  [['Une voix', 'Encore un pas en arrière. Encore un. Voilà. Il respire.', { mood: 'peine' }], ['kaede', 'Il s’excuse. C’est lui qui s’excuse.', { mood: 'colère' }]],
  [['Une voix', 'On était dix sur son dos. Dix. Et personne ne l’a senti.', { mood: 'peine' }]],
]
