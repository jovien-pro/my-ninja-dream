import { Matrix4, Vector3 } from 'three'
import { corps } from '../armee/corps.js'
import { RONDE } from '../armee/lanternes.js'
import { echelle } from '../armee/siege.js'
import { parapluie } from '../armee/toile.js'
import { DEBOUT, double, pose } from '../double.js'
import { acte } from '../theatre.js'
import { visages } from '../visages.js'
import { bout, casque, clochette, foyer, graisse, verre, veste } from './bruits.js'
import { GOND, NORD, OUEST, SUD, fait, habitant, monte } from './lieu.js'
import { ETAGE, banc, echafaudage } from './objets.js'

// « On ne s'entend plus ». The gate is on the ground, three hundred people have sat
// down wherever they were, and up there an old woman goes on reading. Every small
// noise eats one of her words. One walks between them, slowly, and does the right
// thing for each. The last noise is not one that should have been stopped.
const { min, max, abs, sin, cos, hypot, atan2, exp, PI } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), wrap = (a) => atan2(sin(a), cos(a)), pas = (k, dt) => 1 - exp(-k * dt), mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k)
const HAUTE = { x: -14.2, z: 139.5, y: 5 * ETAGE + 0.08 }, BANC = { x: -1.8, z: 126.42 }, SEUIL = { x: 3.4, z: 139.5 }
const PATIENCE = 32, MARCHE = 2.5, COURSE = 5

// ---- bodies -----------------------------------------------------------------
const COURT = pose(DEBOUT, { torse: [-0.14, 0, 0], tete: [0.12, 0, 0], jambes: 0, bras: 0.6 })
const PENCHE = pose(DEBOUT, { hanches: [0, 0.14, 0.12, -0.3, 0, 0], torse: [-0.4, 0, 0], tete: [0.3, 0, 0], g: [-0.2, 0.05, -0.34, -0.8, -0.5, 0.3, 0, 0.2, 0.4], d: [0.14, 0.1, -0.5, 0.8, -0.6, 0.2, 0, 0.2, 0.2], pg: [-0.15, 0, -0.26, 0.2, 0], pd: [0.16, 0, 0.16, -0.3, 0], jambes: 1 })
const GENOU = pose(DEBOUT, { hanches: [0, 0.47, 0.06, -0.24, 0, 0], torse: [-0.26, 0, 0], tete: [0.2, 0, 0], g: [-0.2, 0.02, -0.4, -0.8, -0.5, 0.3, 0, 0.2, 0.3], d: [0.16, 0.06, -0.48, 0.8, -0.6, 0.2, 0, 0.2, 0.2], pg: [-0.17, 0, -0.32, 0.2, 0], pd: [0.17, 0.02, 0.34, -0.3, -0.9], jambes: 1 })
const PORTE = pose(DEBOUT, { hanches: [0, 0.03, 0, -0.04, 0, 0], torse: [-0.05, 0.06, 0], tete: [-0.12, 0, 0], d: [0.12, 0.22, -0.36, 0.8, -0.6, 0.2, 0.2, 0.2, 0.8], g: [-0.08, 0.16, -0.34, -0.8, -0.6, 0.2, 0.2, 0.2, 0.3], jambes: 0 })
const RETIENT = pose(DEBOUT, { hanches: [0, 0.12, 0.1, 0.06, 0, 0], torse: [0.08, 0, 0], tete: [0.24, 0, 0], g: [-0.24, 0.62, -0.44, -0.9, -0.4, 0.1, 0, -0.5, 0.8], d: [0.24, 0.72, -0.44, 0.9, -0.4, 0.1, 0, -0.5, 0.8], pg: [-0.18, 0, -0.3, 0.2, 0], pd: [0.18, 0, 0.3, -0.3, 0], jambes: 1 })
const TERRE = pose(DEBOUT, { hanches: [0, 0.7, 0.12, 0.08, 0, 0], torse: [-0.2, 0, 0], tete: [-0.02, 0, 0], g: [-0.2, -0.18, -0.36, -0.8, -0.5, 0.4, 0, 0.4, 0.4], d: [0.2, -0.18, -0.36, 0.8, -0.5, 0.4, 0, 0.4, 0.4], pg: [-0.2, 0.02, -0.52, 0.3, 0.1], pd: [0.2, 0.02, -0.46, -0.3, 0.1], jambes: 1 })
const PAGE = pose(DEBOUT, { torse: [-0.04, 0, 0], tete: [-0.24, 0, 0], g: [-0.13, 0.24, -0.34, -0.8, -0.6, 0.2, 0.4, 0.2, 0.5], d: [0.2, 0.36, -0.3, 0.9, -0.5, 0.2, 0, 0.1, 0.8] })
const BASSE = pose(DEBOUT, { torse: [-0.02, 0, 0], tete: [0.02, 0, 0], g: [-0.2, 0.02, -0.22, -0.8, -0.5, 0.4, 0.2, 0.2, 0.6], d: [0.18, 0.04, -0.24, 0.8, -0.5, 0.4, 0.2, 0.2, 0.6] })
const APPEL = pose(DEBOUT, { hanches: [0, 0.02, 0, 0.04, 0, 0], torse: [0.1, 0, 0], tete: [0.22, 0, 0], g: [-0.3, -0.02, 0.02, -0.7, -0.3, 0.6, 0, 0.1, 0.9], d: [0.3, -0.02, 0.02, 0.7, -0.3, 0.6, 0, 0.1, 0.9] })
const CORDE = pose(DEBOUT, { hanches: [0, 0.7, 0.12, 0.08, 0, 0], torse: [0.02, 0, 0], tete: [0.3, 0, 0], g: [-0.06, 0.5, -0.3, -0.8, -0.5, 0.2, 0, -0.2, 0.9], d: [0.07, 0.68, -0.3, 0.8, -0.5, 0.2, 0, -0.2, 0.9], pg: [-0.2, 0.02, -0.52, 0.3, 0.1], pd: [0.2, 0.02, -0.46, -0.3, 0.1], jambes: 1 })
const DOS = pose(DEBOUT, { hanches: [0, 0.03, 0.03, 0.03, 0, 0], torse: [-0.02, 0, 0], tete: [-0.16, 0, 0], g: [-0.1, 0.12, -0.26, -0.8, -0.6, 0.2, 0.2, 0.2, 1], d: [0.12, 0.2, -0.26, 0.8, -0.6, 0.2, 0.2, 0.2, 1], yeux: 1 })

const EPAULES = new Matrix4().setPosition(0, 0.4, 0)

// ---- the noises -------------------------------------------------------------
// `tape`: one press. `tient`: as long as it takes. `porte`: held while walking.
// `vise`: at the right moment. `parle`: somebody to listen to.
const SORTES = {
  verre: { nom: 'Un verre qui tinte', mot: 'tintement', tous: 2.1, dit: 'Poser la main dessus', mode: 'tape', s: 1.5, corps: PENCHE },
  clochette: { nom: 'Une clochette par terre', mot: 'clochette', tous: 1.7, dit: 'Tiens-la dans ta main', mode: 'porte', corps: GENOU },
  echelle: { nom: 'Une échelle qui glisse', mot: 'craquement', tous: 2.4, dit: 'Attrape-la quand elle revient', mode: 'vise', s: 1.6, corps: RETIENT },
  hoquet: { nom: 'Un hoquet', mot: 'hic', tous: 2.3, dit: 'Tiens-lui la tête', mode: 'tient', s: 2.2, corps: GENOU },
  casque: { nom: 'Un caillou dans un casque', mot: 'caillou', tous: 1.9, dit: 'Prendre le caillou', mode: 'tape', s: 1.4, corps: GENOU },
  claque: { nom: 'Un parapluie qui claque', mot: 'clac', tous: 1.5, dit: 'Tiens, et ferme-le', mode: 'tient', s: 1.6, corps: PENCHE },
  ronfle: { nom: 'Un ronfleur', mot: 'ronflement', tous: 2.9, dit: 'Tiens, et tourne-le', mode: 'tient', s: 1.9, corps: GENOU },
  dents: { nom: 'Des dents qui claquent', mot: 'claquement', tous: 1.6, dit: 'Donner ta veste', mode: 'tape', s: 1.7, corps: PENCHE },
  braise: { nom: 'Un feu qui crépite', mot: 'crépitement', tous: 1.3, dit: 'Écarter les braises', mode: 'tape', s: 2, corps: GENOU },
  murmure: { nom: 'Quelqu’un qui répète', mot: 'murmure', tous: 2.4, dit: 'S’approcher', mode: 'parle', corps: DEBOUT },
}
// Where somebody can walk to. Two noises are never neighbours.
const LIEUX = [[5.4, 118.6], [-5.8, 116.4], [5.7, 130.4], [-5.2, 131.6], [9.4, 146.8], [-20.4, 149.6], [1.4, 151.6], [12.2, 156.2], [-12.4, 157.2], [-4.2, 146]]
const FEU = 4, PIED = { x: -9.5, z: 143.1 }
// What she reads. Each `*` can be eaten by a noise.
const PARTIES = [
  ['« Les * des * conviennent',  'que le * est un * pour la *. »'],
  ['« Annexe du *. Une *, en amont.', 'Habitants : *. Adopté à l’*. »'],
  ['En bas, il y a mon *.', 'J’ai appuyé très *.'],
  ['Et personne ne m’a *.'],
]
const MOTS = [['conseils', 'cinq villes', 'chagrin', 'danger', 'paix'], ['village', 'vallée', 'néant', 'unanimité'], ['nom', 'fort'], ['forcée']]

export default acte({ heure: 2, sur: 'De part et d’autre du seuil, vingt-deux heures passées', nom: 'On ne s’entend plus' }, (t, ctx) => {
  const { b, army, run, son, dust, vu } = t, h = t.hasard, calme = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const P = monte(t, { ouverte: false, lance: false })
  P.battants[0].ouvert = 0, P.battants[0].penche = 1, P.battants[1].ouvert = 0.92
  const bois = (x, z) => P.sur(x, z) ?? 0
  const E = echafaudage(t), B = banc(t, BANC.x, BANC.z, NORD)
  E.monte(5, 1)
  const deja = run.silence ?? 0
  let etape = 'film', temps = 0, patience = PATIENCE, faits = deja, coupures = 0, pages = 0, silence = 1.2, cam = null, loupe = 0, fini = false, prudence = 0, sandale = 0, final = 0, graisses = 0, suite = null

  // ---- the hero ----------------------------------------------------------------
  const H = { x: -1.4, z: 135.6, yaw: SUD, v: 0, y: 0 }, me = double(t, 'hero', H.x, H.z, SUD)
  me.porte = () => ({ x: H.x, y: H.y, z: H.z, yaw: H.yaw, v: H.v })
  const Y = double(t, 'yorie', HAUTE.x, HAUTE.z, SUD), flamme = t.lampes.pose({ sorte: RONDE, x: HAUTE.x - 0.66, y: HAUTE.y + 1.3, z: HAUTE.z + 0.34, taille: 0.9, feu: deja ? 1 : 0, force: 1.7, rang: 0.06 })
  Y.porte = () => ({ ...HAUTE, yaw: SUD, v: 0 })
  Y.tient(PAGE, { sec: true })
  const I = double(t, visages.isokichi, SEUIL.x, SEUIL.z, SUD + 0.35), K = double(t, visages.kokichi, LIEUX[FEU][0] + 0.95, LIEUX[FEU][1] + 0.2, OUEST)
  I.porte = () => ({ ...SEUIL, y: I.haut ?? 0, yaw: I.yaw, v: 0 })
  I.tient(TERRE, { sec: true }), K.tient(TERRE, { sec: true })
  I.humeur = 'peine'
  const TK = double(t, 'takeru', -0.4, 124.6, SUD - 0.2), KA = double(t, 'kaede', 6.6, 134.4, OUEST + 0.5), G = double(t, 'genjiro', 7.6, 126.6, OUEST)
  TK.tient(TERRE, { sec: true }), G.tient(DOS, { sec: true })

  // ---- three hundred people, wherever they stopped --------------------------------
  const gens = [], COINS = [[H.x, H.z, 1.5], [BANC.x, BANC.z, 1.4], [BANC.x + 1, BANC.z - 1.6, 1.4], [SEUIL.x, SEUIL.z, 1.5], [SEUIL.x + 1.1, SEUIL.z + 1, 1.2], [PIED.x + 0.4, PIED.z + 0.4, 1.6], [TK.x, TK.z, 1], [KA.x, KA.z, 0.9], [G.x, G.z, 0.9], ...LIEUX.map(([x, z], i) => [x, z, i === FEU ? 1.75 : 1.45])]
  const libre = (x, z, r = 0) => COINS.every(([a, c, q]) => hypot(x - a, z - c) > q + r)
  const dedans = (x, z) => (z < 137.4 ? abs(x) < 7.9 && z > 112 : z < 141.3 ? abs(x) < 8.4 : x > -24 && x < 15.5 && z < 161.5 && !(x < -10.6 && z < 142.2))
  function personne(x, z, geste) {
    const k = (h() * 5) | 0, f = habitant(t, k, x, z, 2 * PI * h(), { kit: 'libre' }), g = { f, haut: false, quand: 0, y: bois(x, z), cap: 0 }
    Object.assign(f, { etat: 'scene', solide: false, fige: 1e9 })
    f.p.y = g.y, f.gy = g.y
    army.play(f, geste ?? (h() < 0.5 ? 'assis' : h() < 0.42 ? 'dortAssis' : h() < 0.4 ? 'couche' : h() < 0.4 ? 'pleure' : 'assis'), { fade: 0, at: h(), speed: 0.8 + 0.4 * h() })
    gens.push(g)
    return g
  }
  for (const [x0, x1, z0, z1, k] of [[-7.6, 7.8, 112.6, 137.2, 0.86], [-8, 8, 137.8, 141, 0.6], [-23.4, 15.2, 142, 161.2, 0.82]])
    for (let z = z0; z < z1; z += 1.5) for (let x = x0; x < x1; x += 1.5) {
      const u = x + 0.75 * (h() - 0.5) + 0.7 * (Math.round(z / 1.5) % 2), w = z + 0.7 * (h() - 0.5)
      if (h() < k && dedans(u, w) && libre(u, w)) personne(u, w)
    }
  // Around a silence, heads come up and turn to the only lamp.
  function levent(x, z, n = 34) {
    const L = gens.filter((g) => !g.haut && !g.role).sort((p, q) => hypot(p.f.p.x - x, p.f.p.z - z) - hypot(q.f.p.x - x, q.f.p.z - z)).slice(0, n)
    for (const g of L) {
      const { p } = g.f, d = hypot(p.x - x, p.z - z), but = p.z < 138 ? { x: -2, z: 142 } : HAUTE
      g.haut = true
      g.cap = atan2(-(but.x - p.x), -(but.z - p.z)) + 0.3 * (h() - 0.5)
      t.apres(0.25 + 0.09 * d + 0.5 * h(), () => { g.tourne = true, army.play(g.f, 'assis', { fade: 0.6, at: h() }), (g.f.regard = { x: but.x, z: but.z }) })
    }
  }

  // ---- what makes noise ------------------------------------------------------------------
  const noms = Object.keys(SORTES).filter((n) => n !== 'braise' && n !== 'murmure'), bruits = []
  for (let i = noms.length - 1; i > 0; i--) { const j = (h() * (i + 1)) | 0; [noms[i], noms[j]] = [noms[j], noms[i]] }
  const libres = LIEUX.map((_, i) => i).filter((i) => i !== FEU)
  for (let i = libres.length - 1; i > 0; i--) { const j = (h() * (i + 1)) | 0; [libres[i], libres[j]] = [libres[j], libres[i]] }
  // « Let her finish », somebody said earlier: they were heard by one person at least.
  const total = run.cinq === 'finir' ? 7 : 8
  const choisis = noms.slice(0, total - 2)
  choisis.splice(2, 0, 'braise'), choisis.splice(5, 0, 'murmure')
  choisis.forEach((sorte, i) => {
    const s = SORTES[sorte], [x, z] = sorte === 'braise' ? LIEUX[FEU] : sorte === 'murmure' ? [SEUIL.x, SEUIL.z] : sorte === 'echelle' ? [PIED.x, PIED.z] : LIEUX[libres.pop()]
    bruits.push({ i, sorte, ...s, x, z, y: bois(x, z), fort: 1, but: 1, age: 1.6 * h(), k: 0, etat: i < deja ? 'tu' : 'bruit', rond: t.marque({ kind: 1, x, z, w: 1.5, colour: [0.82, 0.9, 1], value: 1, force: 0 }), anneau: 1.5, voix: sorte === 'murmure' })
  })
  // Three notes for a thrush that did not come home. Nobody asked for that one to stop.
  if (fait(ctx, 'kiri.grive')) bruits.push({ i: 9, sorte: 'grive', nom: 'Trois notes sifflées', mot: '', tous: 5.2, dit: 'Faire taire', mode: 'tape', s: 0.4, corps: DEBOUT, x: -17.4, z: 154.2, y: 0, fort: 1, but: 1, age: 2, k: 0, etat: 'bruit', piege: true, rond: t.marque({ kind: 1, x: -17.4, z: 154.2, w: 1.2, colour: [0.55, 0.85, 0.8], value: 1, force: 0 }), anneau: 1.2 })
  const FABRIQUE = {
    verre(o) { Object.assign(o, verre(t, o.x, o.z, 0.5)), (o.g.position.y = o.y), (o.a = personne(o.x - 0.95, o.z + 0.3, 'dortAssis')) },
    clochette(o) {
      o.g = clochette(t, o.x, o.z), (o.g.position.y = o.y + 0.065)
      const L = gens.filter((g) => !g.role && g.f.p.z > 114 && g.f.p.z < 159).map((g) => [abs(hypot(g.f.p.x - o.x, g.f.p.z - o.z) - 8.5) + ((g.f.p.z < 138.5) === (o.z < 138.5) ? 0 : 20), g]).sort((p, q) => p[0] - q[0])
      o.a = L[0][1], (o.a.role = true)
      army.play(o.a.f, 'cherche', { fade: 0, at: h() })
    },
    echelle(o) {
      o.g = vu ? echelle(ctx.root, ctx.game.celMat, { long: 5.4, lieux: [{ x: 0, y: 0, z: 0 }] }) : null
      if (o.g) o.g.rotation.order = 'YXZ', t.props.add({ update() {}, clear() { o.g.removeFromParent(), o.g.traverse((m) => m.geometry?.dispose()) } })
      o.penche = 0
    },
    hoquet(o) { o.a = personne(o.x, o.z, 'assis') },
    casque(o) { Object.assign(o, casque(t, o.x, o.z)), (o.g.position.y = o.y), (o.a = personne(o.x + 0.8, o.z - 0.35, 'assis')) },
    claque(o) {
      o.a = personne(o.x, o.z, 'pleure')
      o.p = vu ? parapluie(ctx.root, ctx.game.celMat, { teinte: 0x8f79c4, bande: 0x5a4a78, ourlet: 0x3a2c55 }) : null
      if (o.p) t.props.add({ update() {}, clear() { o.p.clear() } })
      o.ouvre = 1
    },
    ronfle(o) { o.a = personne(o.x, o.z, 'couche'), (o.b = personne(o.x + 1.05, o.z + 0.25, 'assis')) },
    dents(o) { o.a = personne(o.x, o.z, 'assis'), (o.g = veste(t)) },
    braise(o) { Object.assign(o, foyer(t, o.x, o.z)), (o.lampe = t.lampes.pose({ sorte: RONDE, x: o.x, y: 0.12, z: o.z, taille: 0.001, feu: 1, force: 1.5, rang: 0.3 })) },
    murmure() {}, grive() {},
  }
  for (const o of bruits) {
    FABRIQUE[o.sorte](o)
    for (const g of [o.a, o.b]) if (g) (g.role = true), (g.f.nom = '')
    if (o.a && o.sorte !== 'clochette') o.a.f.yaw = atan2(-(o.x - o.a.f.p.x) || -sin(1.3 * o.i), -(o.z - o.a.f.p.z) || -cos(1.3 * o.i))
    if (o.etat === 'tu') tait(o, true)
  }
  const pot = graisse(t)

  const loin = (o) => hypot(o.x - H.x, o.z - H.z), vifs = () => bruits.filter((o) => o.etat !== 'tu' && !o.piege), cote = (o) => clamp((o.x - H.x) / 9, -1, 1)
  const joue = (o, k = 1) => (o.sorte === 'grive' ? son.reponse?.('sifflet', cote(o), loin(o) * 1.4) : son.bruit?.(o.sorte, cote(o), loin(o), k))

  // A noise is gone: what it leaves behind.
  const p_ = new Vector3()
  function tait(o, sec = false) {
    o.etat = 'tu'
    o.but = 0
    if (sec) o.fort = 0
    if (o.sorte === 'ronfle') o.a.roule = 1, o.a.f.yaw += 0.5
    if (o.sorte === 'dents' && o.g) o.g.visible = true, o.mis = true
    if (o.sorte === 'hoquet' || o.sorte === 'dents') army.play(o.a.f, 'assis', { fade: 0.4 })
    if (o.sorte === 'claque') o.ouvre = 0, army.play(o.a.f, 'assis', { fade: 0.6 })
    if (o.sorte === 'casque' && o.caillou) o.caillou.visible = false
    if (o.sorte === 'clochette' && o.g) o.g.visible = false, army.play(o.a.f, 'merci', { fade: 0.4 })
    if (o.sorte === 'braise' && o.lampe) o.lampe.but = 0.45
    if (!sec) return
    levent(o.x, o.z)
  }
  function reussi(o) {
    tait(o)
    faits++
    patience = min(PATIENCE + 6, patience + 26)
    run.bruits = [...(run.bruits ?? []), o.sorte]
    son.signe(min(3, faits >> 1))
    levent(o.x, o.z)
    const l = t.lampes.pose({ sorte: RONDE, x: o.x + 0.5, y: o.y + 0.02, z: o.z + 0.55, taille: 0.8, feu: 0, force: 0.9, rang: 0.7 })
    l.but = 1
    if (FIN[o.sorte]) t.dis(FIN[o.sorte])
    silence = 1.1
  }

  // ---- one button, the right gesture -------------------------------------------------------
  let sur = null, duree = 0 // the noise in hand, and for how long
  const point = (o) => {
    if (o.sorte === 'verre' && vu) return o.disque.localToWorld(p_.set(0, -0.27, 0.02)).sub(ctx.root.position)
    return { x: o.x, z: o.z, y: o.y + { verre: 0.56, casque: 0.12, hoquet: 0.98, claque: 1.2, ronfle: 0.3, dents: 0.86, braise: 0.2, clochette: 0.08, echelle: 1.7 }[o.sorte] }
  }
  function saisit(o) {
    sur = o, duree = 0
    H.v = 0
    me.tient(o.corps, { vite: 9 })
    if (o.sorte === 'echelle') me.prend('g', () => ({ ...barre(o, 1.62), x: o.x - 0.22 })), me.prend('d', () => ({ ...barre(o, 1.9), x: o.x + 0.22 }))
    else if (o.mode !== 'parle') me.prend('d', () => point(o)), ['hoquet', 'ronfle', 'claque'].includes(o.sorte) && me.prend('g', () => { const q = point(o), c = cos(H.yaw), s = sin(H.yaw); return { x: q.x - 0.24 * c, y: q.y - 0.05, z: q.z + 0.24 * s } })
    if (TENU[o.sorte]) t.dis(TENU[o.sorte])
  }
  function lache() { sur = null, lache_ = false, me.prend('d', null).prend('g', null), me.tient(DEBOUT, { vite: 7 }) }
  // The foot of the ladder does not move; its top comes and goes against the scaffold.
  const angle = (o) => -0.2 + 0.34 * o.penche
  const barre = (o, l) => { const a = angle(o); return { x: o.x, y: l * cos(a), z: o.z + l * sin(a) } }
  function gestes(dt, i) {
    if (sur) {
      const o = sur
      duree += dt
      const cap = atan2(-(o.x - H.x), -(o.z - H.z))
      if (o.mode !== 'porte' && loin(o) > 0.2) H.yaw += wrap(cap - H.yaw) * pas(9, dt)
      if (o.mode === 'tient') {
        if (!i.held) { if (duree > 0.25) o.k = max(0, o.k - 0.3); return lache() }
        o.k = min(1, o.k + dt / o.s)
        o.but = 1 - 0.7 * o.k
        if (o.sorte === 'ronfle') o.a.roule = 0.55 * o.k
        if (o.sorte === 'claque') o.ouvre = 1 - o.k * (0.86 + 0.14 * sin(temps * 17))
        if (o.k >= 1) lache(), reussi(o)
      } else if (o.mode === 'porte') {
        // In a fist it says nothing. The fist has to stay shut.
        if (!i.held) { o.x = H.x - 0.4 * sin(H.yaw), o.z = H.z - 0.4 * cos(H.yaw), (o.y = bois(o.x, o.z)), (o.but = 1), (o.age = 9); if (o.g) o.g.position.set(o.x, o.y + 0.065, o.z); return lache() }
        o.but = 0.12
        o.x = H.x, o.z = H.z
        if (duree > 0.45) me.tient(PORTE, { vite: 8 }), me.prend('d', null)
        if (o.g && duree > 0.3) me.os('d', p_), o.g.position.copy(p_)
        const { p } = o.a.f
        if (hypot(p.x - H.x, p.z - H.z) < 1.35) o.x = p.x, o.z = p.z, lache(), reussi(o)
      } else if (o.mode === 'tape' || o.mode === 'vise') {
        o.but = 1 - ease(clamp(duree / o.s))
        if (o.sorte === 'dents' && duree > 0.8) o.mis = true, o.g && (o.g.visible = true)
        if (o.sorte === 'casque' && duree > 0.6 && o.caillou) o.caillou.visible = false
        if (duree >= o.s) lache(), reussi(o)
      }
      return
    }
    // The nearest one, if an arm can reach it.
    let o = null, far = 1.55
    for (const q of bruits) if (q.etat !== 'tu') { const d = loin(q); if (d < far + (q === proche ? 0.25 : 0)) far = d, o = q }
    proche = o
    if (!o || !(i.pressed || i.held && o.mode !== 'vise' && o.mode !== 'parle' && !tenait)) return
    if (o.piege) return offense(o)
    if (o.mode === 'parle') return isokichi(o)
    if (o.mode === 'vise') {
      if (o.phase > 0.62 && o.phase < 1) return (o.pris = 1), saisit(o)
      patience -= 3
      son.bruit?.('echelle', cote(o), 1, 1.2)
      if ((o.rates = (o.rates ?? 0) + 1) === 1) t.dis([['kaede', 'Attends qu’elle revienne vers toi.']])
      return
    }
    saisit(o)
  }
  let proche = null, tenait = false
  function offense(o) {
    o.etat = 'tu', o.but = 0
    patience -= 9
    t.apres(3.4, () => { o.etat = 'bruit', (o.but = 1) })
    t.crie('Des voix', 'Chut !', { mood: 'colère' })
    t.dis([['Une pêcheuse', 'Celle-là, on la laisse.', { mood: 'peine' }]])
    for (const g of gens) if (hypot(g.f.p.x - o.x, g.f.p.z - o.z) < 9) g.cap = atan2(-(H.x - g.f.p.x), -(H.z - g.f.p.z)), (g.tourne = true)
  }

  // ---- the sixth: the one who said yes to a bell --------------------------------------------
  function isokichi(o) {
    sur = o
    me.prend('d', null).prend('g', null)
    const va = { x: SEUIL.x - 1.05, z: SEUIL.z + 0.55 }
    t.dis([['isokichi', 'Au nom de ceux d’en bas, et au nom de. Au nom de.', { mood: 'peine' }]])
    t.apres(1.4, () => t.choix([{ nom: 'S’asseoir à côté, et attendre.', note: 'attendre' }, { nom: 'Ils sont grands, vos gants.', note: 'dire' }, null, { nom: 'Tenir une échelle qui n’est pas là.', note: 'l’aider' }], (i) => {
      const quoi = ['attendre', 'dire', null, 'echelle'][i] ?? 'attendre'
      run.gants = quoi
      Object.assign(H, { ...va, v: 0, yaw: quoi === 'dire' ? atan2(-(SEUIL.x - va.x), -(SEUIL.z - va.z)) : SUD + 0.15 })
      me.tient(quoi === 'attendre' ? TERRE : quoi === 'echelle' ? CORDE : DEBOUT, { vite: 5 })
      I.regarde(quoi === 'attendre' ? null : me)
      const plan = { de: [SEUIL.x + 1.4, 1.05, SEUIL.z + 2.7], vers: [SEUIL.x - 0.4, 0.86, SEUIL.z + 0.1], de2: [SEUIL.x + 0.9, 1, SEUIL.z + 2.4], fov: 36, vide: 1.3 }
      const finit = () => { sur = null, me.tient(DEBOUT, { vite: 5 }), I.regarde(null), reussi(o) }
      if (quoi === 'attendre') t.plan([{ ...plan, s: 7.4, dit: [[2.2, 'isokichi', 'C’est lui qui sonnait. Moi, je tenais l’échelle.', { mood: 'peine' }]] }], finit)
      else if (quoi === 'dire') t.plan([{ ...plan, s: 6.6, quand: [[1.4, () => I.tient(pose(TERRE, { tete: [-0.4, 0, 0], g: [-0.12, 0.1, -0.36, -0.8, -0.6, 0.2, 0.2, 0.5, 0.05], d: [0.12, 0.1, -0.36, 0.8, -0.6, 0.2, 0.2, 0.5, 0.05] }), { vite: 5 })], [6, () => I.tient(TERRE, { vite: 5 })]], dit: [[1.8, 'isokichi', 'Dix ans que je me dis que c’est moi qui rétrécis.', { mood: 'peur' }]] }], finit)
      // He looks at the hands, and lifts his own, as if a rope came down to them.
      else t.plan([{ ...plan, s: 7.6, quand: [[2.6, () => I.tient(CORDE, { vite: 2.6 })], [6.8, () => I.tient(TERRE, { vite: 3 })]] }], finit)
    }, { tait: [0, 9] }))
  }

  // ---- every noise, every image --------------------------------------------------------------
  function sonne(dt) {
    for (const o of bruits) {
      o.fort += (o.but - o.fort) * pas(5, dt)
      if (o.etat !== 'tu' || o.fort > 0.03) {
        o.age += dt
        if (o.age > o.tous) {
          o.age = o.age > 2 * o.tous ? 0 : o.age - o.tous
          if (o.fort > 0.08 && !t.film) joue(o, 0.3 + 0.7 * o.fort)
          if (o.sorte === 'hoquet' && o.a) o.hop = 0.24
        }
      }
      const u = o.age / o.tous, m = o.rond, pres = loin(o) < 12
      // Close by the ring opens with the sound; further away it only breathes.
      if (pres && o.fort > 0.03 && !t.film) (m.w = m.d = 0.5 + (o.anneau + 0.7) * ease(clamp(u * 1.5))), (m.dirty = true), (o.large = false)
      else if (!o.large) (m.w = m.d = o.anneau), (m.dirty = true), (o.large = true)
      m.move(o.x, o.z)
      m.force = t.film ? 0 : o.fort * (pres ? 0.85 * (1 - clamp(u * 1.35 - 0.2)) : 0.34 + 0.3 * exp(-4 * u))
      if (o === sur && o.mode === 'tient') m.value = max(0.02, o.k), (m.force = 0.9), (m.w = m.d = 1.15), (m.dirty = true)
      else if (o.sorte === 'echelle' && proche === o && !sur) m.value = clamp(o.phase / 0.62), (m.force = o.phase > 0.62 ? 1 : 0.7), m.colour(o.phase > 0.62 ? [1, 0.8, 0.36] : [0.82, 0.9, 1])
      else m.value = 1
      bouge(o, u, dt)
    }
  }
  function bouge(o, u, dt) {
    if (o.sorte === 'verre' && o.disque) o.disque.rotation.set(0.05 * o.fort * sin(u * 26) * exp(-3 * u), 0.5 * o.fort * sin(temps * 0.9), 0.16 * o.fort * sin(u * 21) * exp(-2.4 * u))
    else if (o.sorte === 'casque' && o.caillou) { const a = temps * 3.1; o.caillou.position.set(0.075 * o.fort * sin(a), 0.028 + 0.016 * abs(sin(a * 1.7)), 0.075 * o.fort * cos(a)) }
    else if (o.sorte === 'echelle') {
      // It slips towards us, hesitates, and goes back: a little more each time.
      o.phase = o.pris ? 1 : u
      o.penche += ((o.etat === 'tu' || o.pris ? (o.etat === 'tu' ? 0 : 0.5) : ease(clamp(u / 0.7)) * (1 - ease(clamp((u - 0.86) / 0.14)))) - o.penche) * pas(o.pris ? 6 : 13, dt)
      if (o.g) o.g.position.set(o.x, 0, o.z), o.g.rotation.set(angle(o), 0, 0)
    } else if (o.sorte === 'hoquet') { o.hop = max(0, (o.hop ?? 0) - dt); o.a.saut = o.etat === 'tu' ? 0 : 0.07 * sin(PI * (o.hop / 0.24)) }
    else if (o.sorte === 'claque') {
      if (o.etat !== 'tu' && o !== sur) o.ouvre += (1 - 0.34 * exp(-9 * u) - o.ouvre) * pas(12, dt)
      if (o.p) o.p.ouvert = clamp(o.ouvre), o.p.g.position.set(o.x + 0.12, o.y + 0.5, o.z + 0.06), o.p.g.rotation.set(0.24 + 0.08 * o.fort * sin(temps * 5), 0.4, 0.1 * o.fort * sin(temps * 6.3), 'YXZ')
    } else if (o.sorte === 'dents' && o.g) {
      const { f } = o.a
      if (vu) army.bone(f, 1, o.g.matrix), o.g.matrix.multiply(corps(f.body).rest[1]).multiply(EPAULES), (o.g.matrixAutoUpdate = false), (o.g.matrixWorldNeedsUpdate = true)
      if (o.etat !== 'tu') f.px = 0.012 * sin(temps * 47), f.pz = 0.01 * sin(temps * 39)
      else f.px = f.pz = 0
    } else if (o.sorte === 'braise') {
      if (o.feu) o.feu.scale.set(1, (0.5 + 0.5 * o.fort) * (0.9 + 0.12 * sin(temps * 9) + 0.08 * sin(temps * 23)), 1)
      if (o.fort > 0.3 && h() < dt * 5) dust.copeaux?.(o.x, 0.4, o.z, { n: 1, force: 0.8, size: 0.016, colour: 0xffa04a })
    }
  }
  function foule(dt) {
    for (const g of gens) {
      const { f } = g
      if (g.tourne) f.yaw += wrap(g.cap - f.yaw) * pas(2.2, dt)
      if (g.saut !== undefined) f.saut = g.saut
      if (g.roule) f.nx = 0.62 * g.roule * cos(f.yaw), f.nz = -0.62 * g.roule * sin(f.yaw)
      if (g.saut !== undefined || g.roule) f.p.y = g.y + (f.saut ?? 0), (f.gy = g.y)
    }
  }

  // ---- the page, with holes in it ---------------------------------------------------------------
  function lit(dt) {
    if (faits >= total || t.parle || t.choisit || sur?.mode === 'parle' || (silence -= dt) > 0) return
    const L = vifs(), n = L.length, k = faits < total - 5 ? 0 : faits < total - 2 ? 1 : faits < total - 1 ? 2 : 3
    if (k !== page) page = k, (pages = 0)
    const M = MOTS[k], manges = min(M.length, [[0, 0, 0, 0, 0, 0, 2, 4, 5][n] ?? 5, [0, 0, 0, 1, 2, 3, 4][n] ?? 4, n, n][k]), pres = [...L].sort((p, q) => loin(p) - loin(q))
    const partie = PARTIES[k][pages % PARTIES[k].length], avant = PARTIES[k].slice(0, pages % PARTIES[k].length).join('').split('*').length - 1
    let j = avant - 1
    // The holes begin with the last words: the sentence is won from its first one.
    const texte = partie.replace(/\*/g, () => (j++, j >= M.length - manges ? '[' + (pres[mange++ % pres.length]?.mot ?? 'bruit') + ']' : M[j]))
    t.crie('yorie', texte)
    if (k === 2 && !texte.includes('[')) appuye = true
    pages++
    silence = pages % PARTIES[k].length ? 0.5 : 2.6
  }
  let page = -1, mange = 0, appuye = false

  // ---- walking between people who are sitting down --------------------------------------------
  function marche(dt, i) {
    const l = min(1, hypot(i.x, i.y)), bloque = sur && sur.mode !== 'porte' || t.choisit
    if (!i.held) lache_ = true
    const vite = !bloque && l > 0.6 && i.held && lache_ && !proche && !sur, but = bloque ? 0 : l * (vite ? COURSE : sur ? 1.9 : MARCHE)
    H.v += (but - H.v) * pas(10, dt)
    if (l > 0.12 && !bloque) H.yaw += wrap(atan2(-i.x, i.y) - H.yaw) * pas(11, dt)
    if (H.v > 0.02) {
      let x = H.x - sin(H.yaw) * H.v * dt, z = H.z - cos(H.yaw) * H.v * dt
      for (const g of gens) { const dx = x - g.f.p.x, dz = z - g.f.p.z, d = hypot(dx, dz), r = 0.5; if (d < r && d > 1e-4) x += (dx / d) * (r - d), z += (dz / d) * (r - d) }
      for (const [a, c, r] of [[BANC.x, BANC.z, 0.85], [SEUIL.x, SEUIL.z, 0.55], [KA.x, KA.z, 0.45], [G.x, G.z, 0.45], [TK.x, TK.z, 0.5], [K.x, K.z, 0.5], [LIEUX[FEU][0], LIEUX[FEU][1], 0.72]]) { const dx = x - a, dz = z - c, d = hypot(dx, dz); if (d < r && d > 1e-4) x += (dx / d) * (r - d), z += (dz / d) * (r - d) }
      if (dedans(x, z)) H.x = x, H.z = z
      else if (dedans(x, H.z)) H.x = x
      else if (dedans(H.x, z)) H.z = z
    }
    H.y += (bois(H.x, H.z) - H.y) * pas(14, dt)
    if (!sur) me.tient(vite ? COURT : DEBOUT, { vite: 9 })
    // Sandals. Everybody hears them, and she loses a word.
    prudence += ((vite ? 1 : 0) - prudence) * pas(vite ? 6 : 3, dt)
    if (vite) {
      patience -= 1.5 * dt
      if ((sandale -= dt * H.v) < 0) sandale = 1.35, son.semelle?.(0.8, 0), son.toc?.(6)
      if (!courus && (courus = true)) t.dis([['Une voix', 'Chut ! Vos sandales !', { mood: 'colère' }]])
    }
    pasHero.move(H.x, H.z), (pasHero.force = 0.7 * prudence)
    if (prudence > 0.05) (pasHero.w = pasHero.d = 0.7 + 1.5 * ((temps * 2.2) % 1)), (pasHero.dirty = true)
    if (hypot(t.hero().x - H.x, t.hero().z - H.z) > 0.4) t.pose(H.x, H.z, H.yaw)
  }
  let courus = false, lache_ = true // a hand that has just worked is not a hand that runs
  const pasHero = t.marque({ kind: 1, x: H.x, z: H.z, w: 1, colour: [1, 0.66, 0.42], value: 1, force: 0 })

  // ---- the eye: behind and above, close to the hands for a gesture ---------------------------------
  const caches = []
  function vue(dt) {
    loupe += ((sur && sur.mode !== 'porte' ? 1 : 0) - loupe) * pas(sur ? 4.5 : 3, dt)
    const o = sur ?? { x: H.x, z: H.z, y: H.y }, k = calme ? 0.55 * ease(loupe) : ease(loupe), s = H.x > o.x ? 1 : -1
    let x = H.x * 0.94, z = H.z + 8.2
    if (z > 135.5 && z < 147) x = clamp(x, -7, 6.6)
    const large = { fx: x, fy: 5.3 + H.y, fz: z, tx: H.x, ty: 1.35 + H.y, tz: H.z - 2.6 }, serre = { fx: (H.x + o.x) / 2 + 1.9 * s, fy: 1.5 + H.y, fz: max(H.z, o.z) + 2.1, tx: (H.x + o.x) / 2, ty: 0.86 + H.y, tz: (H.z + o.z) / 2 }
    const v = {}
    for (const c in large) v[c] = mix(large[c], serre[c], k)
    if (!cam) cam = v
    for (const c in v) cam[c] += (v[c] - cam[c]) * pas(loupe > 0.05 ? 9 : 5, dt)
    for (const f of caches.splice(0)) f.shown = true
    if (k > 0.3) for (const g of gens) if (!g.role && g.f.shown !== false && hypot(g.f.p.x - cam.fx, g.f.p.z - cam.fz) < 0.95) g.f.shown = false, caches.push(g.f)
    return { from: { x: cam.fx, y: cam.fy, z: cam.fz }, to: { x: cam.tx, y: cam.ty, z: cam.tz }, fov: mix(52, 40, k) }
  }

  // ---- the films ------------------------------------------------------------------------------------
  function ouvre() {
    t.voile = 0.85
    me.regarde(HAUTE)
    t.plan([
      { de: [-11.9, 12.1, 143.4], vers: [-14.2, 11.95, 139.5], de2: [-12.4, 12.1, 142.5], fov: 34, s: 9.6, quand: [[2.6, () => { flamme.but = 1, (t.voile = 0), son.allume(1) }], [3.2, () => Y.regarde({ x: -4, y: 0, z: 150 })], [6, () => Y.regarde(null)]], dit: [[0.7, 'yorie', 'J’en étais à « paix ». Qui a éteint ?', { mood: 'épuisé' }], [4.4, 'yorie', 'Je lis lentement, et j’ai horreur qu’on tousse.', { mood: 'ruse' }]] },
      { de: [0.6, 6.4, 117], vers: [-0.6, 0.6, 143], de2: [0.4, 5.6, 121], fov: 48, s: 8.6, vide: 1.6, quand: [[0.8, () => son.bruit?.('ronfle', -0.6, 5)], [1.7, () => son.bruit?.('casque', 0.7, 6)], [2.6, () => son.bruit?.('verre', -0.3, 6)], [3.6, () => son.bruit?.('hoquet', 0.4, 4)], [4.6, () => son.bruit?.('clochette', 0.8, 7)]], dit: [[1.2, 'takeru', 'On n’entend rien de ce qu’elle dit.'], [4.6, 'kaede', 'On entend tout le reste.', { mood: 'ruse' }]] },
    ], () => { t.voile = 0, me.regarde(null), (etape = 'jeu') }, { noir: 0.6 })
  }
  // The eighth silence. What she says fits in five words, and nobody has an answer.
  let foules = null, O = null
  function aveu() {
    // What she wrote at the bottom has to be heard once, even by somebody very quick.
    const avant = appuye ? 0 : 4.4
    etape = 'film', cam = null
    for (const g of gens) if (!g.haut) levent(H.x, H.z, 400)
    for (const g of gens) if (g.role) g.cap = atan2(-(HAUTE.x - g.f.p.x), -(HAUTE.z - g.f.p.z)), (g.tourne = g.f.p.z > 138)
    const go = double(t, 'gonza', 0.4, 148.4, SUD + 0.5), os = double(t, visages.osei, -6.4, 151.2, NORD + 0.7)
    O = { go, os }
    go.tient(TERRE, { sec: true }), os.tient(TERRE, { sec: true })
    for (const g of gens) if (hypot(g.f.p.x - 0.4, g.f.p.z - 148.4) < 0.9 || hypot(g.f.p.x + 6.4, g.f.p.z - 151.2) < 0.9) g.f.shown = false
    Object.assign(H, { x: 1.7, z: 137.6, yaw: SUD, v: 0, y: bois(1.7, 137.6) })
    me.tient(DEBOUT, { sec: true })
    t.foule(0)
    foules = []
    const nomme = (qui, nom, x, z, mood = 'peine') => { lueur(x, z), t.crie(qui, nom, { mood }) }
    t.plan([
      { de: [-12.7, 12.05, 142.6], vers: [-14.2, 11.98, 139.5], de2: [-13.2, 12.05, 141.9], fov: 32, s: 12.6 + avant, quand: [[4.2 + avant, () => Y.tient(BASSE, { vite: 3 }).regarde({ x: -4, y: 0, z: 152 })]], dit: [...(avant ? [[0.8, 'yorie', 'En bas, il y a mon nom. J’ai appuyé très fort.']] : []), [1 + avant, 'yorie', 'Personne ne m’a forcée.', { mood: 'peine' }], [4.8 + avant, 'yorie', 'Il pleuvait, le thé sentait le citron. J’ai signé, et j’ai dormi onze heures.', { mood: 'peine' }]] },
      { de: [-2.4, 1.25, 157.6], vers: [-9.4, 5.6, 142], de2: [-2.9, 1.35, 156.4], fov: 44, s: 4.4, vide: 1.2 },
      { de: [1.8, 1.02, 150.7], vers: [0.4, 0.86, 148.4], de2: [1.55, 1.02, 150.4], fov: 34, s: 4.8, vide: 1.5, dit: [[0.9, 'gonza', 'Le nôtre dort très bien aussi.', { mood: 'peine' }]] },
      { de: [SEUIL.x + 1.5, 1.1, SEUIL.z + 2.7], vers: [SEUIL.x, 0.95, SEUIL.z], de2: [SEUIL.x + 1.1, 1.35, SEUIL.z + 2.5], vers2: [SEUIL.x, 1.42, SEUIL.z], fov: 34, s: run.cinq === 'avoue' ? 14.4 : 10.4, vide: 1.2, quand: [[run.cinq === 'avoue' ? 9 : 5, () => { I.tient(APPEL, { vite: 3.4 }) }], [run.cinq === 'avoue' ? 11.2 : 7.2, () => { lueur(SEUIL.x + 0.7, SEUIL.z + 0.5), son.houra?.(2, 0.4, 0.3, 1) }]], dit: [...(run.cinq === 'avoue' ? [[0.8, 'isokichi', 'Vous l’aviez dit. Et on vous a tapé dessus.', { mood: 'peine' }]] : []), [run.cinq === 'avoue' ? 5.4 : 1.4, 'isokichi', 'Au nom d’Umeji.', { mood: 'peine' }], [run.cinq === 'avoue' ? 11.3 : 7.3, 'isokichi', 'Umeji !', { mood: 'peine' }]] },
      { de: [-5.2, 1.3, 154], vers: [-6.4, 1.15, 151.2], de2: [-5.5, 1.35, 153.7], fov: 34, s: 4.2, vide: 1.1, quand: [[0.2, () => os.tient(APPEL, { vite: 5 }).tourne(SUD - 0.4)]], dit: [[1.3, 'osei', 'Sankichi !', { mood: 'peine' }]] },
      { de: [4, 9, 168], vers: [-2, 1.4, 147], de2: [2.4, 13.5, 172], fov: 46, s: 15.4, vide: 2, quand: [[0.2, () => lueur(-6.4, 151.8)], [1.2, () => nomme('Une voix', 'Kohana !', 8.4, 152)], [3.4, () => nomme('Une voix', 'Denzo !', -13, 149)], [5.4, () => nomme('Une voix', 'Omiyo !', 2.6, 145.6)], [7, () => (foules.vague = 0)]] },
    ], () => {
      etape = 'couic', (cam = null)
      for (const l of foules) l.but = 0.5
      I.tient(TERRE, { vite: 3 }), O.os.tient(TERRE, { vite: 3 })
      flamme.but = 0.7
    }, { noir: 0.5 })
  }
  // One light for each name, held at arm's length by whoever said it.
  function lueur(x, z) {
    const l = t.lampes.pose({ sorte: RONDE, x, y: bois(x, z) + 1.15, z, taille: 0.85, feu: 0, force: 0.9, rang: 0.6 })
    l.but = 1
    foules.push(l)
    son.allume(6)
  }
  function vagues(dt) {
    if (foules?.vague === undefined || !(foules.vague < 60)) return
    const avant = foules.vague | 0
    foules.vague += dt * 8.5
    for (let i = avant; i < min(60, foules.vague | 0); i++) { const { p } = gens[(i * 37) % gens.length].f; lueur(p.x + 0.2, p.z + 0.2) }
  }
  const battement = () => { const u = (temps % 2.4) / 2.4; return u }
  let couics = 0, dernier = 9
  // The ninth. It is very small, and it comes from below. It is taken for a spring.
  function couic(dt, i) {
    const u = battement(), d = hypot(H.x - BANC.x, H.z - BANC.z)
    if (u < dernier && graisses < 2) son.bruit?.('couic', clamp((BANC.x - H.x) / 9, -1, 1), d * 0.8, graisses ? 0.3 : 1), couics++
    dernier = u
    neuf.force = graisses > 1 ? 0 : (graisses ? 0.35 : 0.8) * (1 - clamp(u * 1.35 - 0.2)), (neuf.w = neuf.d = 0.4 + 1.1 * ease(clamp(u * 1.5))), (neuf.dirty = true)
    if (final) {
      final += dt
      if (final > 1.2 && final - dt <= 1.2) graisses = 2, pot.visible = false, me.prend('g', null).prend('d', null).tient(DEBOUT, { vite: 4 })
      if (final > 3.8) etape = 'film', depart()
      return
    }
    if (d < 1.75 && i.pressed && !sur) {
      if (!graisses) graisses = 1, main_(), t.dis([['hero', 'Un doigt de graisse.']]), son.papier?.(1, 0.3)
      else final = 0.001, me.regarde({ x: BANC.x, y: 1.15, z: BANC.z })
    }
  }
  function main_() {
    H.yaw = atan2(-(BANC.x - H.x), -(BANC.z - H.z)), (H.v = 0)
    me.tient(PENCHE, { vite: 6 })
    pot.visible = true
    me.prend('d', () => ({ x: BANC.x - 0.06 * sin(H.yaw), y: 1.08, z: BANC.z - 0.06 * cos(H.yaw) }))
    me.prend('g', () => ({ x: H.x - 0.34 * sin(H.yaw) - 0.2 * cos(H.yaw), y: 0.98, z: H.z - 0.34 * cos(H.yaw) + 0.2 * sin(H.yaw) }))
  }
  const neuf = t.marque({ kind: 1, x: BANC.x, z: BANC.z - 0.5, w: 1, colour: [1, 0.9, 0.66], value: 1, force: 0 })
  // How it ends: put the gate back, without a word, and leave one head nodding.
  let releve = null, flaque = null
  function depart() {
    cam = null
    const D = P.battants[0]
    // Twenty-four strangers, on three rows, under the wood.
    const L = gens.filter((g) => !g.role).sort((p, q) => hypot(p.f.p.x + 5, p.f.p.z - 131) - hypot(q.f.p.x + 5, q.f.p.z - 131)), equipe = L.slice(0, 24)
    for (const g of L.slice(24)) if (g.f.p.x < 1.4 && g.f.p.z > 124.6 && g.f.p.z < 139) g.f.shown = false
    for (const g of bruits.flatMap((o) => [o.a, o.b])) if (g && g.f.p.x < 1.4 && g.f.p.z > 124.6 && g.f.p.z < 139) g.f.shown = false
    equipe.forEach((g, i) => { Object.assign(g, { rang: (i / 8) | 0, col: -8.5 + 1.08 * (i % 8) + 0.4 * (((i / 8) | 0) % 2), role: true, tourne: false }), (g.saut = undefined), (g.roule = 0), Object.assign(g.f, { yaw: SUD, nx: 0, nz: 0, shown: true }) })
    releve = { t: 0, th: 24, equipe, D, on: false }
    const Q = [[1, 'Un inconnu', 'Dans ce sens ?'], [3.4, 'Une inconnue', 'L’autre.'], [7, 'genjiro', 'Le gond du bas d’abord. C’est lui qui a tout tenu.', { mood: 'épuisé' }]]
    const soupe = ctx.save?.flags?.['porte.soupe'] === 'dehors', M = double(t, 'mio', 3.4, 117.8, SUD - 0.3)
    M.tient(TERRE, { sec: true })
    for (const g of gens) if (hypot(g.f.p.x - 3.4, g.f.p.z - 117.8) < 0.85) g.f.shown = false
    flaque = [t.marque({ kind: 0, x: -1.15, z: 125.45, w: 0.62, d: 0.5, colour: [0.05, 0.09, 0.15], value: 1, force: 0 }), t.marque({ kind: 1, x: -1.1, z: 125.45, w: 0.5, colour: [0.62, 0.78, 0.92], value: 1, force: 0 })]
    t.plan([
      { de: [-12.4, 12.7, 142.9], vers: [-14.2, 11.7, 139.5], de2: [-12.8, 13, 142.3], fov: 36, s: 7.4, quand: [[0.4, () => { Y.tient(BASSE, { vite: 3 }), son.papier?.(1, 0.8) }], [2.4, () => Y.regarde({ x: -13, y: 0, z: 141.6 })]], dit: [[3, 'yorie', 'Personne ne m’avait dit qu’il faudrait redescendre.', { mood: 'épuisé' }]] },
      { de: [5.6, 2.2, 121.6], vers: [-4, 2.4, 134], de2: [4.6, 2.6, 122.8], vers2: [-4, 3.8, 135.4], fov: 46, s: 15.4, vide: 1.5, quand: [[0, () => { releve.on = true, G.place(1.1, 136.4, OUEST).tient(DEBOUT, { sec: true }).regarde({ x: -4, y: 3, z: 134 }) }], [13.4, () => son.craque?.(1, 2)]], dit: Q },
      { de: [2.4, 1.25, 119.4], vers: [3.4, 0.85, 117.8], de2: [2.6, 1.2, 119.2], fov: 34, s: 5.4, vide: 1.6, dit: soupe ? [[0.8, 'mio', 'Quarante bols à la fois ! Et on rend la marmite !', { mood: 'joie' }]] : [[1.2, 'mio', 'Il est encore tiède. Si on ne regarde pas dedans.', { mood: 'calme' }]] },
      { de: [5, 1.42, 127.6], vers: [7.3, 1.36, 130.4], de2: [5.7, 1.36, 128.4], fov: 32, s: 6.6, vide: 1.1, quand: [[0, () => { G.place(7.3, 130.4, OUEST + 0.6).tient(DOS, { sec: true }).regarde(null); if (vu) G.objet('d', bout(ctx.game.celMat), { tour: [0, 1.3, 0] }) }]] },
      { de: [0.3, 1.5, 122.2], vers: [-1.7, 0.72, 126.2], de2: [-0.9, 1.12, 124.4], vers2: [-1.75, 0.86, 126.3], fov: 34, s: 14, vide: 1.6, quand: [[0, () => { TK.montre(false), me.montre(false), flaque.forEach((m) => (m.force = 0.8)) }], [11.4, () => (flaque.noir = true)]] },
    ], () => { t.voile = 1, (run.silence = 0), (fini = true) }, { noir: 0.6 })
  }
  function sousLeBois(dt) {
    if (!releve?.on) return
    const R = releve
    R.t += dt
    // One heave, a rest, one heave: nobody counts, everybody hears the same breath.
    const k = clamp(R.t / 14.6), marche = k + 0.018 * sin(k * PI * 14)
    R.th = mix(24, 89.6, ease(clamp(marche)))
    R.D.penche = clamp((90 - R.th) / 90)
    const a = (R.th * PI) / 180
    for (const g of R.equipe) {
      const { f } = g, raide = R.th > 34, y = raide ? 1.62 : 1.96, z = GOND.z - y / Math.tan(a) - (raide ? 0.42 : 0) - (R.th > 62 ? 0.62 * g.rang : g.rang * min(1.5, 0.62 + 0.03 * (62 - R.th)))
      const d = z - f.p.z, q = R.t < 0.1 ? d : clamp(d, -3 * dt, 3 * dt)
      f.p.x += (g.col - f.p.x) * (R.t < 0.1 ? 1 : pas(4, dt)), f.p.z += q, (f.p.y = f.gy = 0), (f.saut = 0)
      const nom = raide ? 'penteHaut' : 'porteHaut'
      if (g.pose !== nom) g.pose = nom, army.play(f, nom, { speed: 0, fade: 0.25 })
      f.t = ((army.table[nom].frames ?? army.table[nom][1]) - 1) * (raide ? 0.4 : 0.2)
      army.advance(f, 0, abs(q))
    }
    if (((R.t * 1.4) | 0) !== R.coup) R.coup = (R.t * 1.4) | 0, son.craque?.(0.25 + 0.3 * k, 6)
  }
  function flaques() {
    if (!flaque) return
    // The head agrees. Nothing is heard. In the puddle, rings.
    const u = battement()
    if (t.plan_ === 4) (flaque[1].w = flaque[1].d = 0.12 + 0.42 * u), (flaque[1].dirty = true), (flaque[1].force = 0.75 * (1 - u)), flaque.noir && (t.voile = min(1, (t.voile ?? 0) + 0.02))
  }

  t.foule(0.06)
  if (deja) etape = 'jeu'
  else ouvre()

  return {
    get etat() { return { silence: true, etape, H, bruits, sur, proche, patience, faits, total, gens, vifs, BANC, graisses, final, coupures, foules, releve } },
    update(dt, time, i) {
      temps += dt
      foule(dt), sonne(dt), vagues(dt), sousLeBois(dt), flaques()
      B.amplitude = 1
      if (pot.visible) me.os('g', p_), pot.position.set(p_.x, p_.y + 0.03, p_.z)
      // What the story may remember: how the five were met, what the hero did when they quarrelled, whose gloves, who came. `non`: the phase was passed.
      if (fini) {
        run.faits = { ...run.faits, 'portes.accueil': run.accueil ?? 'non', 'portes.cinq': run.cinq ?? 'non', 'portes.gants': run.gants ?? 'non', 'portes.parents': run.parents ?? 'non' }
        return { done: true, hold: true, view: vue(dt) }
      }
      if (t.film) return {}
      if (etape === 'jeu') {
        if (!sur || sur.mode === 'porte') marche(dt, i)
        else H.v = 0
        gestes(dt, i)
        tenait = i.held
        lit(dt)
        if (!t.choisit && sur?.mode !== 'parle' && !t.film) patience -= dt * (sur ? 0.35 : 1)
        if (patience <= 0) {
          coupures++
          patience = PATIENCE * 0.8
          if (coupures > 2) { run.silence = faits >= 3 ? 3 : 0; return { failed: 'Yorie a sorti son tricot.', hold: true, view: vue(dt) } }
          t.crie('yorie', coupures === 1 ? 'Je recommence.' : 'Je recommence. Ma voix a soixante et onze ans, je vous le signale.', { mood: 'colère' })
          pages = 0, silence = 2
        }
        if (faits >= total && !sur && !t.parle && !suite) suite = true, t.apres(1.6, aveu)
      } else if (etape === 'couic') {
        if (!graisses) marche(dt, i)
        else H.v = 0
        couic(dt, i)
        if (graisses && !final) me.tient(PENCHE, { vite: 6 })
        if (etape !== 'couic') return {}
      }
      const L = vifs(), o = proche ?? L.sort((p, q) => loin(p) - loin(q))[0], porte = sur?.mode === 'porte' ? sur.a.f.p : null
      t.ui.etat.troupe = etape === 'jeu' ? [{ nom: 'On entend Yorie', nombre: faits + ' sur ' + total, valeur: clamp(patience / PATIENCE), bas: patience < 9 }] : []
      const dit = etape === 'couic' ? (hypot(H.x - BANC.x, H.z - BANC.z) < 1.75 && !final ? (graisses ? 'Encore un doigt' : 'Graisser le ressort') : null) : sur ? (sur.mode === 'porte' ? 'Garde-la, et rends-la' : sur.mode === 'tient' ? sur.dit : null) : proche ? proche.dit : null
      t.ui.etat.touche = dit ? { text: dit, garde: !!sur && i.held } : null
      const but = etape === 'couic' ? (graisses ? null : { name: 'Un tout petit bruit', x: BANC.x, z: BANC.z }) : porte ? { name: 'Celle qui la cherche', x: porte.x, z: porte.z } : o && !sur ? { name: o.nom, x: o.x, z: o.z } : null
      return { hold: true, view: vue(dt), target: but ?? undefined }
    },
    clear() { t.voile = 0; for (const f of caches) f.shown = true },
  }
})

// While it lasts, then once it is over.
const TENU = {
  hoquet: [['Un homme', 'Hic. Pardon.'], ['hero', 'Buvez à l’envers. Non, la tête.']],
  braise: [['kokichi', 'C’est du bon bois. Il y a des encoches partout. Quelqu’un a dû s’ennuyer.', { mood: 'joie' }], ['hero', 'Non.']],
}
const FIN = {
  verre: [['Un verrier', 'C’est un signal. Il veut dire « je suis là ».'], ['hero', 'On avait compris.']],
  clochette: [['Une femme', 'Je l’entendais partout. Je croyais que c’était moi.', { mood: 'joie' }]],
  echelle: [['Un cordier', 'Je l’avais attachée.'], ['hero', 'À quoi ?'], ['Un cordier', 'À une autre échelle.', { mood: 'doute' }]],
  hoquet: [['Un homme', 'C’est parti. J’attends un peu avant d’y croire.']],
  casque: [['Une tailleuse de pierre', 'Il tourne depuis ce matin. Je pensais que c’était dans ma tête.']],
  claque: [['Une voix, dessous', 'Il ne pleut pas, je sais. C’est pour qu’on ne me voie pas pleurer.', { mood: 'peine' }], ['hero', 'On vous entendait, surtout.']],
  ronfle: [['Sa voisine', 'Vingt ans de mariage. Je n’avais jamais pensé à le tourner.', { mood: 'joie' }]],
  dents: [['Un pêcheur', 'Je n’ai pas froid. C’est de m’être arrêté de courir.'], ['hero', 'Gardez-la quand même.']],
  braise: [['kokichi', 'Alors je garde les braises. Je n’en remets pas.', { mood: 'peine' }]],
}
