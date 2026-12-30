import { MINEUR, RONDE } from '../armee/lanternes.js'
import { Vector3 } from 'three'
import { DEBOUT, double, pose } from '../double.js'
import { acte } from '../theatre.js'
import { visages } from '../visages.js'
import { GOND, HAUT, NORD, SUD, abri, habitant, monte } from './lieu.js'
import { banc, bandelette, gant, moitie, pansement, rouleau } from './objets.js'

// « Quelqu'un dessous ». The west leaf comes down on the ones who opened it.
// The three hundred who were pushing it a minute ago run in and put their hands
// under it. Then it has to be laid down, all together, without a sound.
const { min, max, abs, sin, cos, tan, hypot, PI } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), RAD = PI / 180
const LARGE = 9.55, BAIES = [-7.62, -4.8, -1.75], CRAN = 8, FIN = 11.6
// Where it bends, how many people it takes, and the one that goes with it.
const SUITE = [[1, 4], [2, 5], [0, 5], [1, 10], [2, 10], [0, 12, 1], [2, 12], [1, 16, 1], [0, 16], [2, 18, 1], [1, 18]]
const PORTE = pose(DEBOUT, {
  hanches: [0, 0.05, 0.02, -0.02, 0, 0], torse: [0.04, 0, 0], tete: [0.3, 0, 0],
  g: [-0.21, 1.02, -0.13, -1, -0.3, -0.5, 0, -0.9, 0], d: [0.21, 1.02, -0.13, 1, -0.3, -0.5, 0, -0.9, 0],
  pg: [-0.16, 0, -0.14, 0.25, 0], pd: [0.16, 0, 0.14, -0.35, 0], jambes: 0,
})
const MUR = pose(DEBOUT, {
  hanches: [0, 0.1, 0.05, -0.08, 0, 0], torse: [-0.06, 0, 0], tete: [0.28, 0, 0],
  g: [-0.23, 0.66, -0.42, -0.8, -0.8, 0.1, 0, -0.9, 0], d: [0.23, 0.66, -0.42, 0.8, -0.8, 0.1, 0, -0.9, 0],
  pg: [-0.15, 0, -0.2, 0.2, 0], pd: [0.15, 0, 0.4, -0.35, -0.3], jambes: 1,
})
const COURT = pose(DEBOUT, { torse: [-0.14, 0, 0], tete: [0.3, 0, 0], jambes: 0 })
// On one knee, lower and lower: k is 0 at the height of the belt, 1 on the ground.
const GENOU = (k) => pose(PORTE, { hanches: [0, 0.47 + 0.08 * k, 0.06 + 0.1 * k, -0.3 - 0.42 * k, 0, 0], torse: [-0.24 - 0.42 * k, 0, 0], tete: [0.42 + 0.4 * k, 0, 0], pg: [-0.2, 0, -0.3, 0.25, 0], pd: [0.18, 0.02, 0.36, -0.3, -0.9], jambes: 1 })
// The film: a hand held out, two hands that wind, and somebody whose legs went.
const OFFRE = pose(DEBOUT, { hanches: [0, 0.46, 0.05, -0.04, 0, 0], torse: [-0.1, 0.1, 0], tete: [-0.1, 0, 0], g: [-0.06, 0.3, -0.42, -0.9, -0.7, 0.2, 0.2, 0.1, 0.1], d: [0.2, 0.0, -0.3, 0.8, -0.5, 0.5, 0.3, 0.6, 0.2], pg: [-0.15, 0, -0.27, 0.05, 0], pd: [0.13, 0.075, 0.37, -0.1, -1.15] })
const GUETTE = pose(OFFRE, { torse: [0.06, -0.5, 0], tete: [0.3, -0.7, 0] }), CRIE = pose(OFFRE, { hanches: [0, 0.4, 0, -0.1, -0.3, 0], torse: [-0.1, -0.55, 0], tete: [0.14, -0.6, 0], d: [0.13, 0.62, -0.24, 0.9, -0.8, 0.2, 0.4, 0.2, 0.1] })
const PANSE = pose(DEBOUT, { hanches: [0, 0.55, 0.1, -0.12, 0, 0], torse: [-0.3, 0, 0], tete: [-0.24, 0, 0], g: [-0.12, 0.27, -0.4, -0.9, -0.6, 0.2, -0.4, 0.2, 0.4], d: [0.12, 0.3, -0.38, 0.9, -0.7, 0.2, 0.4, 0.2, 0.8], pg: [-0.13, 0.075, 0.3, 0.1, -1.2], pd: [0.14, 0.075, 0.34, -0.1, -1.2] })
const AFFALEE = pose(DEBOUT, { hanches: [0, 0.8, 0.02, 0.26, 0, 0.04], torse: [-0.12, 0, 0.05], tete: [-0.12, 0.1, 0.08], g: [-0.1, 0.1, -0.3, -0.8, -0.6, 0.4, -0.3, 0.4, 0.5], d: [0.08, 0.12, -0.32, 0.8, -0.6, 0.4, 0.3, 0.4, 0.5], pg: [-0.12, 0, -0.66, 0.25, 0.1], pd: [0.13, 0, -0.6, -0.3, 0.1] })
const BRAS_DESSUS = pose(DEBOUT, { torse: [-0.12, 0, 0.06], tete: [-0.1, 0, 0], jambes: 0.15, bras: 1 })
const QUATRE = pose(DEBOUT, { hanches: [0, 0.5, 0.2, -1.2, 0, 0], torse: [-0.12, 0, 0], tete: [0.85, 0, 0], g: [-0.2, -0.38, -0.42, -0.7, 0.1, 0.6, 0, 0.9, 0], d: [0.2, -0.38, -0.42, 0.7, 0.1, 0.6, 0, 0.9, 0], pg: [-0.13, 0, 0.62, 0.1, -1.2], pd: [0.13, 0, 0.66, -0.1, -1.2], jambes: 0 })

export default acte({ heure: 2, sur: 'Sous le battant ouest', nom: 'Quelqu’un dessous' }, (t, ctx) => {
  const { b, run, son } = t, h = t.hasard, { army } = t
  const P = monte(t, { ouverte: false, lance: false }), D = P.battants[0], E = P.battants[1]
  const deja = run.battant ?? 0, B = banc(t, -1.8, 126.42, NORD)
  D.ouvert = 0, E.ouvert = deja ? 0.9 : 0.24
  let th = deja ? 46 : 90, etape = deja ? 'porter' : 'film', rang = deja, crans = 0, temps = 0, pause = deja ? 2.2 : 1.6, secousse = 0, cran = 0, vit = 0, aide = 0, dit = 0, fin = 0, chocs = 0, sol = 0, cam = null, couche = 0
  const baies = BAIES.map((x, k) => ({ k, x, etat: 'bien', t: 0, sag: 0, mains: 0, besoin: 0, ami: 0 }))

  // ---- the wood above a point of the ground, bends included
  const pose_ = () => (D.penche = clamp((90 - th) / 90))
  function dessous(x, z) {
    const d = GOND.z - z, u = clamp((x + GOND.x) / LARGE)
    let s = clamp(d / max(0.02, cos(th * RAD)), 0, HAUT), y = 0
    for (let i = 0; i < 2; i++) { const p = P.peau(0, u, s); y = p.y; s = clamp(s + (p.z - z) * cos(th * RAD), 0, HAUT) }
    return y
  }
  // Where the arms of a standing person just reach.
  const ligne = (y = 1.96) => min(y / tan(th * RAD), HAUT * cos(th * RAD) - 0.3)
  // Leaning over us, it is pushed like a wall, arms in front. Flat, it is worn
  // like a roof. Where a body stands, for the hands of its rank to be on it.
  const raide = () => th > 27
  const rang_ = (r) => (raide() ? ligne(1.66) + 0.42 : ligne() - 0.35) - 0.62 * r

  // ---- the ones who carry
  const gens = [], reserve = []
  const place = (k, r, c) => ({ x: BAIES[k] + (c - 2) * 0.62 + (r % 2 ? 0.14 : -0.14), r })
  const pris = [0, 1, 2].map(() => new Set())
  function libre(k) {
    const n = 1 + Math.floor((raide() ? 0.8 : 0.98) / tan(th * RAD) / 0.62)
    for (let r = 0; r < n; r++) for (const c of [2, 1, 3, 0, 4]) if (!pris[k].has(r * 5 + c) && !(k === 1 && r === 0 && c === 2)) return [r, c]
    return null
  }
  function geste(g, nom, o) { if (g.nom !== nom) g.nom = nom, army.play(g.f, nom, { fade: 0.22, ...o }) }
  // Whoever has no room yet waits by the way in, or against the pillar: never
  // between the wood and the eye. They walk backwards with everybody else.
  function arrive(f) {
    f.etat = 'scene'
    f.solide = false
    f.fige = 1e9 // its gestures are ours
    const g = { f, k: -1, etat: 'attend', x: f.p.x, z: f.p.z, wp: [], v: 0, nom: '', dos: h() < 0.3, ox: 3.1 + 5.6 * h(), oz: 5.4 * h() - 0.6 }
    gens.push(g)
    reserve.push(g)
    f.foule = g
    return g
  }
  function monteLa(k) {
    const l = libre(k)
    if (!l) return false
    // Whoever is nearest, even if they were still running in.
    let g = null, far = 1e9
    for (const o of reserve) { const d = hypot(o.f.p.x - BAIES[k], o.f.p.z - (GOND.z - ligne())); if (d < far) far = d, g = o }
    if (!g) return false
    reserve.splice(reserve.indexOf(g), 1)
    const [r, c] = l, p = place(k, r, c)
    pris[k].add(r * 5 + c)
    Object.assign(g, { k, r, c, x: p.x, etat: 'court' })
    return true
  }
  function bouge(g, x, z, v, dt) {
    const p = g.f.p, dx = x - p.x, dz = z - p.z, d = hypot(dx, dz), q = min(d, v * dt)
    if (d > 1e-4) p.x += (dx / d) * q, p.z += (dz / d) * q
    g.v += (q / max(dt, 1e-3) - g.v) * (1 - Math.exp(-dt * 9))
    g.f.v = g.v
    if (q > 1e-4) army.advance(g.f, 0, q)
    return d
  }
  const tourne = (f, but, dt, q = 8) => (f.yaw += Math.atan2(sin(but - f.yaw), cos(but - f.yaw)) * (1 - Math.exp(-dt * q)))
  function porteurs(dt) {
    const L = ligne()
    for (const g of gens) {
      const { f } = g
      if (g.etat === 'attend') {
        const oz = clamp(GOND.z - L + g.oz, 120, 136.6), d = bouge(g, g.ox, oz, 4.4, dt), lampe = f.kit === 'lanterne'
        geste(g, d > 0.5 ? (lampe ? 'eclaireMarche' : g.v > 2.2 ? 'courseLibre' : 'marcheLibre') : lampe ? 'eclaire' : 'regarde')
        tourne(f, d > 0.5 ? Math.atan2(-(g.ox - f.p.x), -(oz - f.p.z)) : Math.atan2(-(-4 - f.p.x), -(133 - f.p.z)), dt)
      } else if (g.etat === 'court') {
        // In by the open side, along the high part, then backwards to the place.
        const z = GOND.z - rang_(g.r), haut = max(125.2, GOND.z - L - 1.3), loin = abs(f.p.x - g.x) > 0.8
        const d = loin ? bouge(g, g.x, haut, 5.2, dt) + 1 : bouge(g, g.x, z, 3.2, dt)
        geste(g, 'courseLibre')
        tourne(f, loin ? Math.atan2(-(g.x - f.p.x), -(haut - f.p.z)) : SUD, dt, 10)
        if (d < 0.15) g.etat = 'porte', (g.arrivee = temps)
      } else if (g.etat === 'porte') {
        const z = GOND.z - rang_(g.r)
        bouge(g, g.x, z, 2.4, dt)
        mains(g)
        tourne(f, g.dos && !raide() ? NORD + 0.3 * (f.grain - 0.5) : SUD + 0.4 * (f.grain - 0.5), dt, 5)
      } else if (g.etat === 'sort') {
        // Low, then upright as soon as there is room for a head.
        const y = dessous(clamp(f.p.x, -9.4, -0.1), f.p.z), sous = f.p.z > GOND.z - HAUT * cos(th * RAD) && f.p.x < 0
        const d = bouge(g, g.sx, sous ? min(f.p.z, g.sz) - 1 : g.sz, sous && y < 1.7 ? 1.5 : 3, dt)
        geste(g, sous && y < 1.5 ? 'quatrePattes' : d > 0.4 ? 'marcheLibre' : 'regarde')
        tourne(f, d > 0.5 ? Math.atan2(-(g.sx - f.p.x), -(g.sz - f.p.z)) : Math.atan2(-(-4.6 - f.p.x), -(131 - f.p.z)), dt, 6)
      } else if (g.etat === 'bord') {
        const q = bord(g.s)
        const d = bouge(g, q.x, q.z, 3.4, dt)
        if (d > 0.5) geste(g, 'marcheLibre'), tourne(f, Math.atan2(-(q.x - f.p.x), -(q.z - f.p.z)), dt)
        else mains(g, q.y), tourne(f, q.yaw, dt)
      } else if (g.etat === 'pattes') geste(g, 'quatrePattes')
      b.pose(f)
    }
  }
  // Hands follow the wood: the time of the gesture is the height that is left.
  function mains(g, y = null) {
    const { f } = g, taille = f.scale ?? 1, mur = y === null && raide()
    y ??= dessous(f.p.x, f.p.z + (mur ? 0.42 * taille : 0.14))
    const q = (y - 0.02) / taille, bas = !mur && q < 0.97
    const nom = mur ? 'penteHaut' : bas ? 'poseBas' : 'porteHaut'
    geste(g, nom, { speed: 0 })
    f.t = ((army.table[nom].frames ?? army.table[nom][1]) - 1) * (mur ? clamp((1.72 - q) / 0.86, 0, 0.999) : bas ? clamp((0.98 - q) / 0.9, 0, 0.999) : clamp((2.02 - q) / 1.04, 0, 0.999))
    f.px = 0.02 * secousse * sin(temps * 31 + f.grain * 9), f.pz = 0.02 * secousse
  }
  // The free edges: the far one, then the side that looks at the way in.
  function bord(s) {
    const c = cos(th * RAD), y = max(0.03, HAUT * sin(th * RAD) - 0.06)
    if (s < 1) return { x: -9.35 + 9.0 * s, z: GOND.z - HAUT * c - 0.4, y, yaw: SUD }
    const d = (HAUT - 0.5 - 5.6 * (s - 1)) * c
    return { x: 0.42, z: GOND.z - d, y: max(0.03, d * tan(th * RAD) - 0.04), yaw: PI / 2 }
  }

  // ---- us, and the ones we know by name
  const H = { x: deja ? -4.9 : -3.4, z: 134, v: 0, porte: false }, me = double(t, 'hero', H.x, H.z, SUD), T = double(t, 'takeru', -7.4, 134, SUD), K = double(t, 'kaede', -0.9, 133, SUD), Q = double(t, 'rino', -2.6, 134.4, SUD), G = double(t, 'genjiro', -5.9, 133.6, SUD)
  const amis = [[T, -7.1, 0.1], [K, -0.75, 0.15], [Q, -3.3, 0.5], [G, -5.9, 0.12]]
  function bras(D_, y, dt) {
    if (y === null && raide()) {
      const z = D_.z + 0.4 * D_.scale, y_ = dessous(D_.x, z) - 0.03
      D_.tient(MUR, { vite: 14 })
      return D_.prend('g', { x: D_.x + 0.23, y: y_, z }), D_.prend('d', { x: D_.x - 0.23, y: y_, z })
    }
    y ??= dessous(D_.x, D_.z + 0.16)
    const bas = y < 0.98, q = clamp((1.98 * D_.scale - y) / 1.0)
    D_.tient(bas ? GENOU(clamp((0.98 - y) / 0.9)) : pose(PORTE, { hanches: [0, 0.05 + 0.44 * q, 0.02 + 0.06 * q, -0.02 - 0.3 * q, 0, 0], torse: [0.04 - 0.3 * q, 0, 0], pd: [0.17, 0, 0.14 + 0.2 * q, -0.35, -0.6 * q], jambes: clamp(q * 6) }), { vite: 14 })
    const s = sin(D_.yaw), c = cos(D_.yaw), at = (o) => ({ x: D_.x + o * c - 0.16 * s, y: y - 0.02, z: D_.z - o * s - 0.16 * c })
    D_.prend('g', at(-0.23)), D_.prend('d', at(0.23))
  }
  const lache = (D_, p = COURT) => (D_.prend('g', null), D_.prend('d', null), D_.tient(p, { vite: 11 }))
  me.marche = true
  me.porte = () => ({ x: H.x, y: t.sol(H.x, H.z), z: H.z, yaw: H.yaw, v: H.v })
  H.yaw = SUD
  for (const [d, x, r] of amis) d.place(x, GOND.z - rang_(0) - 0.35 + r, SUD)

  // The ones we pulled through the gap, and the carpenters who were inside.
  const dedans = clamp(4 * (run.sauves ?? 4), 14, 28)
  for (let i = 0; i < dedans; i++) { const g = arrive(habitant(t, i % 5, -9 + 9.4 * h(), 135 + 1.6 * h(), SUD, { kit: 'libre' })); Object.assign(g, { ox: g.f.p.x, oz: 0.2 - 1.1 * h() }) }
  // Outside, everybody has just heard it.
  const dehors = []
  for (let i = 0; i < 210; i++) {
    const f = habitant(t, (i * 5 / 210) | 0, 0.6 + 8.2 * h() - (i % 3 === 0 ? 8 * h() : 0), 140.4 + 14 * Math.sqrt(h()), NORD, { kit: i % 9 === 4 ? 'lanterne' : 'libre' })
    dehors.push(f)
  }
  dehors.sort((p, q) => p.p.z - q.p.z)
  if (deja) for (const [k, n] of [[0, 5], [1, 14], [2, 15]]) for (let i = 0; i < n; i++) { const f = dehors.shift(); Object.assign(f.p, { x: BAIES[k], z: 132 }); arrive(f); monteLa(k); const g = gens.at(-1); f.p.x = g.x, (f.p.z = GOND.z - rang_(g.r ?? 0)), (g.etat = g.k < 0 ? 'attend' : 'porte') }

  const poses = [], LIEUX = [[-6.3, 134.6], [-3, 133.2], [-8.6, 131.6], [-0.9, 131], [-5.2, 130.2], [-2.6, 128.4], [-7.6, 128.2], [-4.4, 126.3], [0.3, 126.6]]
  let lanternes = 0
  function pose_lampe(sec = false) {
    const [x, z] = LIEUX[poses.length], l = t.lampes.pose({ sorte: MINEUR, x, y: t.sol(x, z), z, yaw: 6 * h(), taille: 1.15, feu: sec ? 1 : 0, force: 1.05 })
    l.but = 1
    poses.push(l)
  }
  // Rinô's own, hung on the hinge pillar, was there before everybody.
  t.lampes.pose({ sorte: RONDE, x: -9.35, y: 2.5, z: 130.4, taille: 1.1, force: 1 })
  pose_lampe(true), pose_lampe(true)
  if (deja) while (poses.length < 7) pose_lampe(true)
  let entree = deja ? 0 : 8
  function entrent(dt) {
    if (etape !== 'porter' || (entree -= dt) > 0 || !dehors.length) return
    entree = 0.115
    if (E.ouvert < 1) aide = 1
    const f = dehors.shift(), g = arrive(f)
    // The ones with a light do not carry: they stand along the open side, and follow.
    if (f.kit === 'lanterne') reserve.pop(), Object.assign(g, { ox: 0.75 + 0.5 * h(), oz: -0.4 + 1.25 * (lanternes++ % 5) })
    // Gorota puts its lamps down on the paving, to have both hands.
    else if (f.camp === 1 && poses.length < 9 && gens.length % 4 === 0) pose_lampe()
    if (gens.length === dedans + 1) t.foule(0.7), t.crie('Une voix', 'Pardon. C’est nous qui poussions. On vient tenir.'), t.apres(3.2, () => t.crie('gonza', 'Tanpopo, on ne pousse plus ! On porte ! Par les côtés, et essuyez vos mains !'))
  }

  // ---- the three bays
  function plie(k, besoin, ami = 0) {
    Object.assign(baies[k], { etat: 'craque', t: 0, mains: 0, besoin, ami })
    son.craque?.(0.6 + 0.5 * h(), 1)
    const x = BAIES[k]
    for (let i = 0; i < 4; i++) t.apres(0.32 * i, () => t.dust.copeaux(x + 2.2 * (h() - 0.5), 2.2, GOND.z - ligne() + 0.6, { n: 3, force: 0.5, colour: 0xcbb78f, size: 0.05, life: 1 }))
  }
  function suite() {
    const s = SUITE[rang]
    if (!s) return
    plie(s[0], s[1])
    // Two at once: somebody we know takes the other one, and says so.
    if (s[2]) t.apres(0.7, () => {
      const k = [0, 1, 2].filter((k) => k !== s[0] && baies[k].etat === 'bien')[h() < 0.5 ? 0 : 1] ?? 0
      plie(k, 6, 1)
      const d = k === 0 ? T : k === 2 ? K : Q
      t.crie(d.who, d === T ? 'Celle-là, je la tiens !' : d === K ? 'La mienne attendra. Occupe-toi de la tienne.' : 'Mon côté tient. Je ne sais pas comment.')
    })
  }
  function tombe(o) {
    crans++
    Object.assign(o, { etat: 'bien', t: 0, sag: o.sag })
    cran = CRAN
    secousse = 1
    t.secoue(1)
    son.bois(1, 1.6), son.sabot?.(1)
    if (crans < 3) t.crie('genjiro', crans === 1 ? 'Un cran. Elle en a cinq. Ne la laissez pas compter.' : 'Encore un. Celui d’après, c’est nos genoux.', { mood: 'peur' })
    else etape = 'pattes', (fin = cran = 0), baies.forEach((o) => (o.etat = 'bien'))
    pause = 1.8
  }
  const pres = (o) => abs(H.x - o.x) < 1.75
  function travees(dt, tenu) {
    let mieux = null
    for (const o of baies) {
      o.t += dt
      if (o.etat === 'craque') { o.sag += (0.34 - o.sag) * (1 - Math.exp(-dt * 5)); if (o.t > 1.5) o.etat = 'plie', (o.t = 0) }
      const actif = o.etat !== 'bien', ici = actif && ((tenu && pres(o)) || (o.ami && o.etat === 'plie'))
      if (ici && !o.ami) mieux = o
      if (ici) {
        o.mains += dt * (rang < 3 ? 3 : 6) * (1 + 0.15 * min(3, t.essai))
        while (o.fait === undefined || o.fait < Math.floor(o.mains)) { o.fait = (o.fait ?? 0) + 1; if (o.fait <= o.besoin) monteLa(o.k) }
        o.sag += (0.3 * (1 - o.mains / o.besoin) - o.sag) * (1 - Math.exp(-dt * 6))
        if (o.mains >= o.besoin) {
          Object.assign(o, { etat: 'bien', t: 0, fait: 0 })
          son.bois(1, 0.7)
          if (!o.ami) rang++, (pause = rang < 4 ? 1.5 : 0.85), (run.battant = rang >= 3 ? 3 : run.battant ?? 0), tient()
        }
      } else if (o.etat === 'plie') {
        // Three seconds, seen, heard, and felt under the feet.
        o.sag += (1 - o.sag) * (1 - Math.exp(-dt * 1.1))
        if (o.t > 3 + 0.4 * min(3, t.essai)) tombe(o)
      }
      if (o.etat === 'bien') o.sag += (0.05 - o.sag) * (1 - Math.exp(-dt * 4)), (o.fait = 0)
      D.baies[o.k] = o.sag + 0.02 * secousse * sin(temps * 40 + o.k)
    }
    return mieux
  }
  function tient() {
    if (temps < dit) return
    const l = t.pioche('battant.tient', TIENT)
    if (l) dit = temps + 6, t.dis(l)
  }

  // ---- laying it down
  function coucher() {
    etape = 'sortir'
    fin = 0
    t.crie('genjiro', 'On ne la relèvera pas ce soir. On la couche. Ceux du milieu, dehors. Les bords, avec moi.')
    t.dis([['kaede', 'Personne ne lâche avant que je le dise. Personne. Même toi.']])
    let i = 0
    const N = 17, bords = [...Array.from({ length: N }, (_, k) => (k + 0.5) / N), ...Array.from({ length: 8 }, (_, k) => 1 + (k + 0.4) / 8)].filter((s) => { const x = -9.35 + 9 * s; return s > 1 || !(abs(x + 1.8) < 0.95 || abs(x + 4.9) < 0.5 || abs(x + 5.9) < 0.45 || abs(x + 7.1) < 0.45) })
    const par = [...gens].filter((g) => g.k >= 0).sort((p, q) => p.r - q.r)
    for (const g of gens) if (g.f.kit === 'lanterne') Object.assign(g, { etat: 'attend', ox: 1.3 + 0.5 * h(), oz: 0.8 + 9 * h() })
    else g.etat = 'sort', ([g.sx, g.sz] = h() < 0.42 ? [3 + 6 * h(), 125.6 + 9 * h()] : h() < 0.5 ? [-13 + 5 * h(), 117.6 + 6 * h()] : [h() < 0.6 ? 4.4 + 5 * h() : -10 + 5 * h(), 109 + 8 * h()])
    for (const s of bords) { const q = bord(s); let best = null, far = 1e9; for (const g of par) if (g.etat === 'sort') { const d = hypot(g.f.p.x - q.x, g.f.p.z - q.z); if (d < far) far = d, best = g } if (best) best.etat = 'bord', (best.s = s), i++ }
    H.but = -4.9
  }
  // Somebody who cannot, or who does not: three hundred people do it around them.
  let chutes = 0, reprises = 0
  function descend(dt, tenu) {
    // Held, it slows. Let go, it weighs four hundred kilos again.
    vit = tenu ? vit + (0.18 - vit) * (1 - Math.exp(-dt * 2.6)) : min(reprises > 1 ? 1.5 : 4, vit + 1.15 * dt)
    th -= vit * dt
    secousse += ((vit > 1.7 ? 0.7 : 0.12 * vit) - secousse) * (1 - Math.exp(-dt * 6))
    if (vit > 1.7 && temps > dit) dit = temps + 3.5, t.crie('genjiro', t.pioche('battant.doux', DOUX) ?? 'Doucement.')
    if (vit > 2.5) {
      vit = 0.1
      chocs++
      secousse = 1
      t.secoue(1)
      son.bois(1, 1.6)
      if (chocs >= 3) return void ((etape = 'remonte'), (chocs = 0), t.dis([['kaede', ++reprises > 1 ? 'Stop. On remonte. Cette fois, tu poses les mains, et c’est nous qui comptons.' : 'Stop. On remonte d’une main, et on recommence. Une, deux.']]))
      t.crie('rino', chocs === 1 ? 'Des doigts ! Il y a des doigts, là-dessous !' : 'J’ai douze brancards. Ne m’en faites pas chercher un treizième.', { mood: 'colère' })
    }
    if (th <= 0.12) th = 0, pose_(), touche()
  }
  function touche() {
    etape = 'sol'
    fin = 0
    vit = secousse = 0
    son.souffle?.(1.6, 1)
    lache(me), [T, K, Q, G].forEach((d) => lache(d, DEBOUT))
    for (const g of gens) if (g.etat === 'bord') geste(g, 'genou' in army.table ? 'genou' : 'regarde'), (g.etat = 'fini')
    // Its breath, out by the three free sides, and every flame it meets.
    for (let i = 0; i < 26; i++) { const s = i / 25, x = s < 0.6 ? -9.4 + 15.6 * s : 0.3, z = s < 0.6 ? 126.9 : 127 + 27 * (s - 0.6); t.dust.voile?.(x, 0.15, z, 0.8, { n: 2, size: 2.2, life: 3.6, alpha: 0.3, vx: s < 0.6 ? 0 : 3.4, vz: s < 0.6 ? -3.4 : 0 }) }
    t.brise(0, -1, 2)
    B.amplitude = 2.6
  }
  function eteint(dt) {
    const r = 16 * max(0, fin - 0.15)
    for (const l of t.lampes.all) if (hypot(l.x + 4, l.z - 130) < r) l.but = 0
    for (const f of b.tous) if (!f.eteint && hypot(f.p.x + 4, f.p.z - 130) < r) f.eteint = true
    t.voile = clamp((fin - 0.5) / 1.4) * 0.86
    B.amplitude += (1 - B.amplitude) * (1 - Math.exp(-dt * 0.7))
  }

  // ---- the picture: under it, looking at faces and hands
  function vue(dt) {
    const bas = etape === 'sortir' || etape === 'descend' || etape === 'remonte' || etape === 'sol'
    // It goes back at the pace of the hands, and stays as low as the shoulders.
    const L = GOND.z - ligne(), x = H.x
    const de = bas ? { x: 1.7, y: 1.35, z: 121.4 } : { x: 0.42 * x + 2.5, y: 1.15 + 0.004 * (70 - th), z: L - 5.4 }
    const vers = bas ? { x: -3.5, y: 0.55 + 0.07 * th, z: 127.6 } : { x: 0.9 * x - 0.2, y: 2.25 - 0.012 * (70 - th), z: L + 0.6 }
    const q = cam ? 1 - Math.exp(-dt * (bas ? 1.6 : 3)) : 1
    cam ??= { from: { ...de }, to: { ...vers } }
    for (const a of 'xyz') cam.from[a] += (de[a] - cam.from[a]) * q, cam.to[a] += (vers[a] - cam.to[a]) * q
    return { from: { ...cam.from }, to: { ...cam.to }, fov: bas ? 46 : 50 }
  }
  function court(dt, i, tenu) {
    // Everybody walks backwards with it: only left and right are ours.
    const l = max(1, hypot(i.x, i.y)), but = H.but ?? null, w = but !== null ? clamp((but - H.x) * 3, -4, 4) : tenu ? 0 : (-(i.x * 0.8 + i.y * 0.6) / l) * 5.4, x = H.x, z0 = H.z
    H.x = clamp(H.x + w * dt, -9.1, -0.4)
    const zb = etape === 'descend' || etape === 'sortir' || etape === 'remonte' ? bord(0.5).z : GOND.z - rang_(0) - (tenu ? 0.02 : 0.32)
    H.z += clamp(zb - H.z, -4 * dt, 4 * dt)
    H.v = hypot(H.x - x, H.z - z0) / max(dt, 1e-3)
    const cap = abs(w) > 0.6 ? (w > 0 ? -PI / 2 : PI / 2) : SUD
    H.yaw += Math.atan2(sin(cap - H.yaw), cos(cap - H.yaw)) * (1 - Math.exp(-dt * 11))
    if (hypot(t.hero().x - H.x, t.hero().z - H.z) > 0.3) t.pose(H.x, H.z, SUD)
  }
  function nommes(dt) {
    const bas = etape === 'descend' || etape === 'sortir' || etape === 'remonte'
    for (const [d, x, r] of amis) {
      if (etape === 'pattes') { lache(d, QUATRE); continue }
      if (etape === 'sol') continue
      if (bas && d === Q) { d.va(3.3, 126.4, 2, 0.95); lache(d, DEBOUT); continue }
      const q = bas ? { x: d === K ? -0.6 : x, z: bord(0.5).z, y: bord(0.5).y } : { x, z: GOND.z - rang_(0) - 0.35 + r, y: 0 }
      // From the knot to the wood, she runs like everybody.
      if (!bas && hypot(q.x - d.x, q.z - d.z) > 1) { d.va(q.x, q.z, 3.6, SUD), lache(d); continue }
      d.but = null
      d.x += clamp(q.x - d.x, -2 * dt, 2 * dt), d.z += clamp(q.z - d.z, -2.4 * dt, 2.4 * dt), d.y = t.sol(d.x, d.z)
      bras(d, bas ? q.y : null, dt)
    }
  }

  // ---- film F: somebody underneath
  // Rinô has a knot to finish, on the hand of the one who counts whatever knocks.
  const SOIN = { x: -4.5, z: 130.7 }, levres = { hero: me, takeru: T, kaede: K, rino: Q, genjiro: G }
  let I = null, A = null, bout = null, onde = -1, ta = 0, sortie = -1
  t.props.add({ entend(who, texte) { const o = levres[who]; o?.entend(o.who.name ?? o.who, texte) } })
  function film() {
    const { celMat } = ctx.game ?? {}, vu = t.vu && celMat
    I = double(t, visages.isokichi, SOIN.x - 0.52, SOIN.z, -PI / 2), A = double(t, visages.asae, SOIN.x - 0.62, SOIN.z + 1.15, -PI / 2 + 0.5)
    levres.isokichi = I, levres.asae = A
    const caisse = moitie(t, SOIN.x + 0.35, SOIN.z + 1.0, 0.35)
    t.lampes.pose({ sorte: MINEUR, x: SOIN.x + 0.62, y: caisse.position.y + 0.42, z: SOIN.z + 0.86, yaw: 1, taille: 1.1, feu: 1, force: 1.15 })
    Q.place(SOIN.x + 0.3, SOIN.z, PI / 2), Q.tient(PANSE, { sec: true }), I.tient(OFFRE, { sec: true }), A.tient(AFFALEE, { sec: true })
    Q.regarde({ x: SOIN.x - 0.15, y: 1, z: SOIN.z }), I.regarde({ x: SOIN.x - 0.1, y: 0.9, z: SOIN.z }), A.regarde({ x: SOIN.x, y: 1, z: SOIN.z })
    K.place(0.5, 137.4, NORD)
    Object.assign(H, { x: 0.2, z: 136.4, yaw: NORD })
    if (vu) {
      // The other glove is still on. The one that came off keeps the shape of a much larger hand.
      I.objet('d', gant(celMat, 1), { p: [0, 0, 0] }), I.objet('g', pansement(celMat), { p: [0, 0, 0] }), Q.objet('d', rouleau(celMat), { p: [0, 0, 0] })
      const vide = gant(celMat, -1), lin = bandelette(celMat), a = new Vector3(), c = new Vector3()
      vide.position.set(SOIN.x - 0.06, t.sol(SOIN.x, SOIN.z) + 0.055, SOIN.z - 0.36), vide.rotation.set(PI / 2, 0.2, 0.9)
      ctx.root.add(vide, lin)
      bout = { update() { I.os('g', a, [0, -0.07, 0]), Q.os('d', c, [0, -0.075, -0.012]), lin.userData.entre(a, c), (lin.visible = !I.fini) } }
      t.props.add({ update() {}, clear() { for (const g of [vide, lin]) g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) } })
    }
    // Hands go round the hand, one turn a second.
    const tour = (k) => Q.prend('g', () => { const w = ta * 5.2; return { x: SOIN.x - 0.13 + 0.05 * cos(w), y: 0.8 + 0.055 * sin(w), z: SOIN.z - 0.02 } }).prend('d', () => { const w = ta * 5.2 + PI; return { x: SOIN.x - 0.13 + 0.09 * cos(w), y: 0.8 + 0.09 * sin(w), z: SOIN.z + 0.03 } }) && k
    tour()
    I.prend('g', () => ({ x: SOIN.x - 0.13, y: 0.85, z: SOIN.z }))
    // Feet on the doorstep, right behind the seam.
    dehors.slice(0, 9).forEach((f, i) => { f.p.x = 0.1 + 0.42 * (i % 3) + 0.1 * h(), f.p.z = 139.05 + 0.46 * ((i / 3) | 0), f.yaw = NORD, b.pose(f) })
    for (const f of dehors) f.etat = 'scene', (f.solide = false), (f.fige = 1e9), army.play(f, 'pousse' in army.table ? 'pousse' : 'regarde', { at: h() })
    t.plan([
      { de: [2.6, 0.24, 141.4], vers: [-0.1, 0.12, 139], de2: [2.3, 0.3, 141.7], vers2: [-0.1, 0.2, 138.9], fov: 40, vide: 0.6, s: 7, quand: [
        [0.9, () => { P.seuil(0.06), son.bois(1, 1.4), son.craque?.(0.8, 1), t.secoue(0.7); for (let k = 0; k < 9; k++) t.dust.voile?.(-3.6 + 0.9 * k, 0.05, 138.3, 0.3, { n: 2, size: 0.5, life: 2, alpha: 0.4, vz: -0.5 }) }],
        [1.6, () => T.regarde({ x: 0.2, y: 0.1, z: 138.7 })], [4.1, () => G.regarde({ x: -4, y: 8, z: 138 })],
      ], dit: [[1.7, 'takeru', 'Le seuil est descendu. C’est normal ?', { mood: 'peur' }], [4.7, 'genjiro', 'Trois cents personnes dessus. Il a le droit.']] },
      { de: [2.6, 0.9, 124.6], vers: [-3.6, 4.6, 134.6], de2: [2.1, 0.8, 125.4], vers2: [-3.9, 3.6, 134], fov: 46, s: 5.4, quand: [
        // The upper hinge. It was the one that never creaked.
        [0.5, () => { (cible = 82), son.craque?.(1.6, 1), son.bois(1, 1.6), t.secoue(1); for (let k = 0; k < 14; k++) t.dust.copeaux(-9.2 + 2 * h(), 10.6 - 1.2 * h(), 137.6, { n: 3, force: 1.6, colour: 0xcbb78f, size: 0.07, life: 2 }) }],
        [1.2, () => { course = { x: -2.7, z: 132.6 }; K.va(-1.4, 133.2, 3.6, SUD) }], [2.2, () => { cible = 74, son.craque?.(1.1, 1) }],
      ], dit: [[1.9, 'hero', 'Rinô, la porte !', { mood: 'peur' }]] },
      { de: [SOIN.x - 0.12, 0.95, SOIN.z - 1.9], vers: [SOIN.x - 0.1, 0.86, SOIN.z + 0.1], de2: [SOIN.x - 0.12, 0.98, SOIN.z - 1.66], vers2: [SOIN.x - 0.12, 0.92, SOIN.z + 0.1], fov: 38, s: 9.4, quand: [
        [0, () => { course = { x: -2.4, z: 134.6 } }], [1.4, () => { cible = 71 }],
        [4.6, () => { I.regarde(null), I.tient(GUETTE, { vite: 7 }) }],
        // A knot, pulled tight. Then only does she look up.
        [6.2, () => { I.fini = true, Q.prend('g', null), Q.prend('d', null), I.prend('g', null), son.papier?.(0, 0.5) }],
        [6.9, () => { I.tient(CRIE, { vite: 14 }), I.humeur = 'peur', Q.tient(DEBOUT, { vite: 8 }), Q.regarde({ x: -4, y: 4, z: 134 }) }],
      ], dit: [[0.5, 'rino', 'Je n’ai pas fini.', { mood: 'colère' }], [2.3, 'takeru', 'Je la tiens !', { mood: 'peur' }], [4, 'kaede', 'Tu tiens un coin.'], [7.2, 'isokichi', 'Il y a quelqu’un dessous !', { mood: 'peur' }]] },
      // From face to face, as fast as the sentence goes.
      { de: [1.4, 1.9, 142.2], vers: [-0.6, 1.5, 138], de2: [2.6, 5.6, 160.5], vers2: [-0.8, 1.6, 141], fov: 48, s: 8.6, dur: true, vide: 1.3, quand: [
        [0.2, () => { onde = 0, son.reponse?.('mot', 0, 3), t.foule(0.25) }], [2.4, () => t.foule(0.6)], [5, () => t.foule(1)],
      ], dit: [[0.3, 'Une voix', 'Il y a quelqu’un dessous !', { mood: 'peur' }], [2.5, 'Dix voix', 'Il y a quelqu’un dessous !', { mood: 'peur' }], [4.9, 'Cent voix', 'Quelqu’un dessous ! Arrêtez ! Arrêtez de pousser !', { mood: 'peur' }]] },
    ], () => {
      etape = 'porter'
      th = min(th, 71)
      sortie = 0
      Object.assign(H, { x: -3.2, z: GOND.z - rang_(0) - 0.32, yaw: SUD })
      for (const [d, x, r] of amis) if (d !== Q) d.place(x, GOND.z - rang_(0) - 0.35 + r, SUD), d.regarde(null)
      for (const f of dehors) f.yaw = NORD + 0.5 * (h() - 0.5), army.play(f, 'regarde', { fade: 0.3, at: h() })
      Q.regarde(null)
      t.foule(0.4)
    })
  }
  let cible = 90, course = null
  function filme(dt) {
    ta += dt
    th += (cible - th) * (1 - Math.exp(-dt * (cible > 80 ? 5 : 1.3)))
    secousse *= Math.exp(-dt * 2)
    D.bombe = th > 88 ? 0.35 + 0.25 * sin(ta * 2.1) ** 2 : D.bombe * Math.exp(-dt * 3)
    pose_()
    bout?.update()
    if (course) {
      const dx = course.x - H.x, dz = course.z - H.z, d = hypot(dx, dz), q = min(d, 5.2 * dt)
      if (d > 0.05) H.x += (dx / d) * q, H.z += (dz / d) * q, (H.yaw += Math.atan2(sin(Math.atan2(-dx, -dz) - H.yaw), cos(Math.atan2(-dx, -dz) - H.yaw)) * (1 - Math.exp(-dt * 11)))
      else H.yaw += Math.atan2(sin(SUD - H.yaw), cos(SUD - H.yaw)) * (1 - Math.exp(-dt * 9))
      H.v = q / max(dt, 1e-3)
      if (d < 0.4) bras(me, null, dt)
    }
    porteurs(dt)
    for (const [d, x, r] of amis) if (d === T || d === G) d.x = x, (d.z = GOND.z - rang_(0) - 0.35 + r), (d.y = t.sol(d.x, d.z)), (d.yaw = SUD), bras(d, null, dt)
    if (onde < 0) return
    // It goes through them rank after rank: turn round, say it, turn back.
    const avant = onde
    onde += 2.35 * dt
    for (const f of dehors) {
      const d = f.p.z - 139.2 + 0.7 * (f.grain - 0.5)
      if (avant <= d && onde > d) army.play(f, 'crie', { fade: 0.12, speed: 0.8 + 0.4 * f.grain }), (f.tour = 0)
      if (f.tour === undefined) continue
      f.tour += dt
      const but = f.tour < 2.6 + 1.2 * f.grain ? SUD + 0.7 * (f.grain - 0.5) : NORD
      if (but === NORD && !f.revient) f.revient = true, army.play(f, 'regarde', { fade: 0.25, at: f.grain })
      f.yaw += Math.atan2(sin(but - f.yaw), cos(but - f.yaw)) * (1 - Math.exp(-dt * 7))
      b.pose(f)
    }
  }
  // Two of them leave on three legs, along the side where it is still high.
  function partent(dt) {
    if (sortie < 0 || !I) return
    const avant = sortie
    sortie += dt
    if (!avant) I.humeur = 'calme', I.tient(DEBOUT, { vite: 6 }), A.tient(DEBOUT, { vite: 4 }), A.regarde(null)
    if (avant < 1.1 && sortie >= 1.1) {
      I.tient(BRAS_DESSUS, { vite: 7 }), A.tient(pose(BRAS_DESSUS, { torse: [-0.2, 0, -0.08] }), { vite: 7 })
      A.va(-1.2, 126.2, 1.05), A.prend('g', () => ({ x: I.x + 0.14 * cos(I.yaw), y: I.y + 1.36, z: I.z - 0.14 * sin(I.yaw) }))
      I.porte = (d) => { const c = cos(A.yaw), s = sin(A.yaw), x = A.x - 0.44 * c, z = A.z + 0.44 * s, v = A.v; return { x, z, y: t.sol(x, z), yaw: A.yaw, v } }
      I.prend('d', () => ({ x: A.x + 0.02, y: A.y + 1.06, z: A.z + 0.1 }))
    }
    if (avant < 6 && A.x > -1.35 && !A.loin) A.loin = true, A.va(4.6, 121.4, 1.15, SUD)
  }

  const rond = t.marque({ kind: 1, x: BAIES[1], z: GOND.z - 1, w: 1.5, d: 0.9, value: 0, force: 0 })
  t.foule(0.3)
  pose_()
  if (!deja) film()

  return {
    get etat() { return { etape, H, th, rang, baies, crans, chocs, vit, gens, reserve, P, D, dessous, ligne, SUITE } },
    update(dt, time, i) {
      temps += dt
      if (t.film) return filme(dt), {}
      partent(dt)
      if (etape === 'fini') return { done: true, hold: true, view: vue(dt) }
      const tenu = !!i.held && etape !== 'pattes'
      secousse *= Math.exp(-dt * 2.4)
      if (cran > 0) { const q = min(cran, 26 * dt); cran -= q; th = max(FIN, th - q) }
      let mieux = null
      if (etape === 'porter') {
        // It comes down because it is heavy, and because nobody can stop that.
        const plient = baies.filter((o) => o.etat === 'plie').length, reste = SUITE.length - rang
        const cap = FIN + reste * 4.6, v = th > cap + 6 ? 1.15 : th > cap ? 0.8 : 0.32
        th = max(FIN, th - (v + 0.6 * plient) * dt)
        entrent(dt)
        if (aide) E.ouvert += (1 - E.ouvert) * (1 - Math.exp(-dt * 0.9))
        mieux = travees(dt, tenu)
        if (etape !== 'porter') mieux = null
        else if (baies.every((o) => o.etat === 'bien') && (pause -= dt) <= 0) { if (rang < SUITE.length) suite(), (pause = 9); else coucher() }
        else if (pause > 5 && baies.every((o) => o.etat === 'bien')) pause = 0.6
      } else if (etape === 'pattes') {
        // Nose to nose, five cities on all fours, and nobody hurt.
        const avant = fin
        fin += dt
        if (fin < 6.2) th += (7.5 - th) * (1 - Math.exp(-dt * 5))
        else th = min(46, th + 16 * dt)
        if (!avant) { for (const g of gens) if (g.etat === 'porte' || g.etat === 'court') g.etat = 'pattes'; t.dis([['Une voix', 'Bonsoir.'], ['Une voix', 'Bonsoir. On remonte ?'], ['kaede', 'On remonte.']]) }
        if (avant < 6.4 && fin >= 6.4) for (const g of gens) if (g.etat === 'pattes') g.etat = 'porte'
        if (fin > 9) etape = 'porter', (crans = 0), (rang = min(rang, 3)), (pause = 1.4), (run.failures = (run.failures ?? 0) + 1), baies.forEach((o) => (o.etat = 'bien')), ++chutes > 2 && coucher()
        baies.forEach((o) => (D.baies[o.k] = o.sag *= Math.exp(-dt * 3)))
      } else if (etape === 'sortir') {
        fin += dt
        th += (FIN - th) * (1 - Math.exp(-dt * 2))
        baies.forEach((o) => (D.baies[o.k] = o.sag *= Math.exp(-dt * 2)))
        if (fin > 6.5 && gens.every((g) => g.etat !== 'sort' || g.f.p.z < GOND.z - HAUT + 0.6 || g.f.p.x > 0.2) || fin > 9) etape = 'descend', (vit = 0), t.crie('genjiro', 'Elle descend quand on souffle. On retient, elle attend. Allez.')
      } else if (etape === 'remonte') {
        th = min(FIN, th + 5 * dt)
        if (th >= FIN) etape = 'descend', (vit = 0)
      } else if (etape === 'descend') descend(dt, tenu)
      else if (etape === 'sol') {
        const avant = fin
        fin += dt
        eteint(dt)
        if (avant < 2.2 && fin >= 2.2) t.dis([['genjiro', 'Elle n’a pas grincé.', { mood: 'épuisé' }]])
        if (fin > 6) etape = 'fini', (run.battant = 0)
      }
      if (etape !== 'sol') pose_()
      court(dt, i, tenu)
      porteurs(dt)
      nommes(dt)
      if (etape === 'pattes') lache(me, QUATRE)
      else if (etape === 'descend' || etape === 'remonte' || (etape === 'sortir' && fin > 1.4)) bras(me, bord(0.5).y, dt)
      else if (etape === 'porter') tenu ? bras(me, null, dt) : lache(me)
      const o = baies.find((o) => o.etat !== 'bien' && !o.ami), sous = o && pres(o)
      t.ui.etat.touche = etape === 'porter' ? (o ? { text: sous ? (mieux ? 'Tenir, ils arrivent' : 'Porter') : 'Va dessous, puis porte', garde: !!mieux } : null) : etape === 'descend' ? { text: tenu ? 'Retenir' : 'Elle descend. Tenir pour la freiner', garde: tenu } : null
      rond.force = o ? 0.8 : 0
      if (o) rond.move(o.x, GOND.z - ligne() - 0.1), (rond.value = o.etat === 'plie' ? clamp(o.t / 3) : 0)
      return { hold: true, view: vue(dt), target: o ? { name: 'Ça plie', x: o.x, z: GOND.z - ligne() } : undefined }
    },
    clear() { t.voile = 0 },
  }
})
void abri

const TIENT = [
  [['takeru', 'Je la tiens !'], ['kaede', 'Tu tiens un coin.']],
  [['Un porteur', 'C’est vous, le seau ?'], ['L’autre', 'C’est moi.'], ['Un porteur', 'À droite, ça plie.']],
  [['gonza', 'Vingt-deux heures.'], ['kaede', 'Vous avez votre montre dans la bouche.']],
  [['rino', 'Vos genoux, pas votre dos. Je ne soigne pas les fiers.']],
  [['Une voix', 'Je suis monté sur cette porte tout à l’heure. Elle était moins lourde.']],
]
const DOUX = ['Doucement. Elle a quarante ans, elle a le droit d’avoir mal.', 'Retenez. On ne la jette pas, on la couche.', 'Trop vite. Mes excuses, vieille dame.']
