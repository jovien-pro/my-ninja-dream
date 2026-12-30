import { clamp, mix } from '../../../geo.js'
import { acte } from '../theatre.js'
import { DEBOUT, double, pose as pose_ } from '../double.js'
import { ecarte, enchaine, vide } from './cadres.js'
import { filin } from './epaves.js'
import { heros } from './heros.js'
import { pose } from './objets.js'
import { cap, tour } from './portes.js'
import { ASSIS_EAU, DOS, PERCHEE, PORTE_KAEDE, SUR_DOS } from './poses.js'
import { POIRIER } from './terre.js'
import { ROLES, fait, monte, placesTalus, signes } from './lieu.js'
import { NOMMES, TAKERU } from './gens.js'

// 7. « Rue des Tanneurs, pardon ». Two people on one pair of feet, and the only
// road is made of shoulders. Under the lamp one runs. Then the tree breaks, the
// lamp leaves with it, and the postmistress does in the dark what she has done
// all her life: she calls an address, and somebody answers « here ».
const { min, max, hypot, sin, cos, exp, atan2, PI, abs } = Math
const doux = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }
const d = (a, b) => hypot(a.x - b.x, a.z - b.z)
const PORTEE = 2.65, RENTRES = 203, DEPART = 158, BORD = { x: 37.1, z: 510.5 }
// From her tree to the hour she counts again, the lake goes on rising.
const NIVEAU = { arbre: 1.2, lampe: 1.35, noir: 1.7 }

// ---- What is written on the envelopes. `ici`: who answers; `puis`: on landing.
const RUES = [
  { rue: 'Rue des Tanneurs ?', ici: 'Ici !', puis: 'Pardon.' },
  { rue: 'Rue des Cordiers, au fond ?', ici: 'Au fond, c’est ma voisine ! Moi, c’est devant !', puis: 'Pardon, devant.' },
  { rue: 'Le lavoir ?', ici: 'Présent ! Jamais vu autant d’eau !' },
  { rue: 'Troisième étage ?', ici: 'Plus maintenant !' },
  { rue: 'La forge ?', ici: 'Éteinte ! Mais je suis là !', puis: 'Bonsoir.' },
  { rue: 'Vous, vous me devez un port.', ici: 'Bonsoir, madame Kaede.' },
  { rue: 'Rue du Puits, côté pair ?', ici: 'Il n’y a plus de côtés ! Venez !' },
  { rue: 'La maison qui penche ?', ici: 'Elle ne penche plus !', puis: 'Toutes mes condoléances.' },
  { rue: 'Le marchand de parapluies ?', ici: 'Ne dites rien !', puis: 'Je n’ai rien dit.' },
  { rue: 'L’atelier du tonnelier ?', ici: 'Je flotte, merci !' },
  null, // the eleventh. See `four`.
  { rue: 'La grange aux foins ?', ici: 'Qui a mouillé mon foin ?', puis: 'Pas moi.' },
  { rue: 'Rue des Lanternes ?', ici: 'Allumée !', puis: 'Enfin quelqu’un.' },
  { rue: 'L’école ?', ici: 'Absente ! Pardon, présente !' },
  { rue: 'Le grand portail, sonnette cassée ?', ici: 'Criez, comme tout le monde !' },
  { rue: 'La dernière maison avant la montagne ?', ici: 'Depuis ce soir, c’est la première !', puis: 'Bonsoir. Et merci.' },
]
const LOIN = [['Trop loin ! Faites le tour !'], ['Je vous entends ! Je ne vous porte pas !'], ['Pas d’ici ! Suivez la rue !']]
const DEJA = ['J’ai déjà donné !', 'Encore ? Mon épaule n’est pas remise !']
const APPELS = ['Il y a quelqu’un ?', 'Et de ce côté ?', 'Quelqu’un, par là ?', 'Bonsoir ? C’est la poste.']
const PERSONNE = ['Il n’y a personne, par là.', 'Pas de réponse. Une autre rue.']
const COULE = ['Il s’enfonce. Vite.', 'Nous abusons.', 'On ne s’installe pas chez les gens.']
const COURSE = ['Pardon.', 'Pardon.', 'Bonsoir. Pardon.', 'Ne vous levez pas.']

// ---- Two on one pair of feet
const SOUS = pose_(PORTE_KAEDE, { jambes: 1, hanches: [0, 0.14, 0.02, -0.12, 0, 0], pg: [-0.11, 0, -0.04, 0.12, 0], pd: [0.11, 0, 0.05, -0.12, 0] })
const PLIE = pose_(SOUS, { hanches: [0, 0.34, 0.05, -0.3, 0, 0], torse: [-0.46, 0, 0], tete: [0.44, 0, 0] })
const VOL = pose_(SOUS, { hanches: [0, 0.03, -0.05, -0.2, 0, 0], torse: [-0.34, 0, 0], tete: [0.34, 0, 0], pg: [-0.12, 0.22, -0.46, 0.05, 0.35], pd: [0.12, 0.26, 0.42, -0.05, -0.95] })
const RECU = pose_(SOUS, { hanches: [0, 0.38, 0.04, -0.2, 0, 0.03], torse: [-0.5, 0, 0.02], tete: [0.42, 0, 0], pg: [-0.13, 0, -0.06, 0.2, 0], pd: [0.13, 0, 0.07, -0.2, 0] })
const VACILLE = pose_(SOUS, { hanches: [0.06, 0.16, 0.02, -0.12, 0.06, 0.12], torse: [-0.36, 0.05, -0.16], tete: [0.34, 0, 0.08] })
const TEND_PIED = pose_(SOUS, { hanches: [0.03, 0.2, 0.1, -0.02, 0, 0], torse: [-0.3, 0, 0], tete: [0.2, 0, 0], pd: [0.12, 0.2, -0.46, 0, 0.3] })
// Kaede asks from where she is, with one finger, like at her counter.
const DOS_APPELLE = pose_(SUR_DOS, { torse: [-0.06, -0.12, 0], tete: [0.04, 0.06, 0], d: [0.26, 0.6, -0.6, 0.7, -0.7, 0, 0.1, -0.1, 0.35] })
const DOS_VOL = pose_(SUR_DOS, { torse: [-0.1, 0, 0], tete: [-0.1, 0, 0], g: [-0.13, 0.4, -0.42, -0.8, -0.6, 0, -0.2, 0.3, 1], d: [0.13, 0.4, -0.42, 0.8, -0.6, 0, 0.2, 0.3, 1], yeux: 0.9 })
// On the bank: his back, her back, the hands that wait.
const S_OFFRE = pose_(DEBOUT, {
  hanches: [0, 0.44, 0.04, -0.3, 0, 0], torse: [-0.46, 0.05, 0], tete: [0.24, 0.5, 0],
  g: [-0.3, 0.02, 0.24, -0.9, -0.2, 0.5, 0, 0.4, 0], d: [0.3, 0.02, 0.24, 0.9, -0.2, 0.5, 0, 0.4, 0], pg: [-0.17, 0, -0.24, 0.15, 0], pd: [0.17, 0.05, 0.26, -0.2, -0.7],
})
const DROITE = pose_(DEBOUT, { hanches: [0, 0.01, 0, 0.02, 0, 0], torse: [0.03, 0, 0], tete: [0.02, 0, 0], g: [-0.1, -0.02, -0.24, -0.9, -0.5, 0.5, 0.6, 0.5, 0.4], d: [0.09, 0, -0.27, 0.9, -0.5, 0.5, -0.6, 0.5, 0.4], pg: [-0.08, 0, 0, 0.1, 0], pd: [0.08, 0, 0.01, -0.1, 0] })
const RECOIFFE = pose_(ASSIS_EAU, { torse: [0.02, 0, 0], tete: [0.08, 0.1, 0.06], g: [-0.13, 0.76, -0.02, -1, 0.3, 0.2, 0.4, -0.4, 0.4], d: [0.16, 0.8, 0.04, 1, 0.3, 0.2, -0.4, -0.4, 0.3] })
const OUVRE = pose_(DEBOUT, { hanches: [0, 0.22, -0.02, -0.12, 0, 0], torse: [-0.16, 0, 0], tete: [0.06, 0, 0], g: [-0.42, 0.42, -0.42, -0.7, -0.7, 0.2, -0.6, 0, 0.1], d: [0.42, 0.44, -0.42, 0.7, -0.7, 0.2, 0.6, 0, 0.1], pg: [-0.24, 0, -0.18, 0.3, 0], pd: [0.24, 0, 0.16, -0.3, 0] })
const TIRE = pose_(OUVRE, { hanches: [0, 0.3, 0.16, 0.16, 0, 0], torse: [0.1, 0.12, 0], g: [-0.12, 0.2, -0.46, -0.8, -0.6, 0.2, 0, 0, 1], d: [0.12, 0.16, -0.3, 0.8, -0.5, 0.4, 0, 0, 1] })
const CHAUSSURES = pose_(PERCHEE, { hanches: [0, 0.2, 0.06, -0.3, 0, 0], torse: [-0.5, 0, 0], tete: [-0.1, 0, 0], d: [0.12, -0.44, -0.3, 0.8, 0, 0.4, 0, 0.2, 0.8], pd: [0.13, 0.3, -0.16, 0, 0.4] })

export default acte({ sur: 'La vallée · deux heures après', nom: 'Rue des Tanneurs, pardon', heure: 2, gens: NOMMES }, (t, ctx) => {
  const { b, run, son } = t, rnd = t.hasard, vu = t.vu, encore = t.essai > 0, las = min(3, t.essai), page = vu && typeof document !== 'undefined'
  const dit = (cle) => (run.dits?.['adresses.' + cle] ?? 0) > 0, une = (cle) => !dit(cle) && !!t.pioche('adresses.' + cle, [true])
  const casse = encore && dit('crac')
  const L = monte(t, 'adresses', { place: false }), { foule: F, amis } = L, H = heros(t), S = signes(t), G = F.epaules
  const eau = (x, z) => max(L.eau.surface(x, z), t.sol(x, z)), flot = (x, h, z) => [x, eau(x, z) + h - t.sol(x, z), z]
  let niveau = casse ? NIVEAU.noir : NIVEAU.arbre, but_eau = niveau
  L.eau.tient(niveau)
  let etape = 'fourche', T = 0, garde = null, fini = null, vue = null, ici = -1, rentres = DEPART, noir = false, allume = null, appel = null

  // ---- Takeru at the end of the rope, and the two others by themselves
  t.props.delete(amis.takeru), amis.takeru.clear()
  const Tk = (amis.takeru = double(t, TAKERU, BORD.x - 0.9, BORD.z - 0.3, cap(BORD, { x: 60, z: 509 })))
  Tk.tient(OUVRE, { sec: true })
  t.props.delete(amis.kaede), amis.kaede.clear()
  const K = (amis.kaede = double(t, 'kaede', POIRIER.x, POIRIER.z, PI))
  const perchee = () => { const f = L.arbre.fourche; return { x: f.x, y: f.y, z: f.z, yaw: K.yaw, v: 0 } }
  K.porte = perchee, K.tient(PERCHEE, { sec: true })
  for (const p of [BORD, { x: 35.4, z: 509.6 }]) vide(t, p, 1.9)
  const corde = pose(t, filin, { x: 0, y: -50, z: 0 }, { r: 0.02 })
  corde.visible = false
  let laisse = false
  t.props.add({ update() {
    if (!laisse && corde.visible) corde.visible = false
    if (laisse) corde.tend?.(Tk.os('g'), { x: moi.x - 0.16 * sin(moi.yaw), y: moi.y + 0.86, z: moi.z - 0.16 * cos(moi.yaw) })
  }, clear() {} })

  // ================================================================ a road made of people
  // Where the feet of somebody are, and the two shoulders one lands on.
  const socle = (f) => max(t.sol(f.x0, f.z0), L.eau.surface(f.x0, f.z0) - 1.26 * f.scale)
  const dessus = (f) => ({ x: f.p.x, y: f.p.y + 1.36 * f.scale, z: f.p.z })
  function geste(f, nom, fade = 0.25) {
    if (f.main_ === nom) return
    f.main_ = nom, b.joue(f, nom, { fade, tenir: true, vite: 0.85 + 0.3 * f.grain })
  }
  G.forEach((f, i) => {
    Object.assign(f, { x0: f.p.x, z0: f.p.z, a0: i * 1.7, k: 0, libre_: true, shown: true, etat: 'scene', sec: true, nage: false, tient: true, solide: false, but: null, regard: null, passe_: 0 })
    if (casse && i < 9) f.shown = false
  })
  function flottent(dt) {
    for (const [i, f] of G.entries()) {
      if (f.parti || f.shown === false) continue
      const porte = i === ici && etape !== 'arrive', fond = eau(f.x0, f.z0) - t.sol(f.x0, f.z0)
      if (!porte) f.k = max(0, f.k - dt * 1.1)
      const s = socle(f), y = max(s - 0.6 * doux(0, 1, f.k), t.sol(f.x0, f.z0) - 0.34) - 0.05 * (porte ? 1 : 0) + (fond > 0.9 ? 0.035 * sin(T * 1.9 + f.a0) : 0)
      f.p.set(f.x0 + 0.05 * sin(T * 0.7 + f.a0), y, f.z0 + 0.05 * cos(T * 0.6 + f.a0)), Object.assign(f, { gy: y, hx: f.p.x, hz: f.p.z, vx: 0, vz: 0, saut: 0 })
      f.yaw += tour(cap(f.p, moi) - f.yaw) * (1 - exp(-dt * 2.5))
      geste(f, porte ? 'couvert' : allume?.f === f ? 'acclame' : fond > 0.9 ? 'nage' : i < 10 ? 'farandole' : 'regarde')
      f.eteint = !(allume?.f === f || (porte && noir))
      // Once behind us they go home, on the other side of the lamps.
      if (f.passe_ && !porte && (f.passe_ -= dt) <= 0) rentre(f)
    }
  }
  const places = placesTalus(t, 190).filter((p) => F.talus.every((f) => d(f.p, p) > 0.7) && d(p, BORD) > 2.6)
  let rang = 0
  function rentre(f) {
    const p = places[rang++ % max(1, places.length)] ?? { x: 33, z: 500 }
    Object.assign(f, { parti: true, passe_: 0, main_: null, k: 0, eteint: true }), b.libre(f)
    Object.assign(f, { etat: 'libre', sec: false, tient: false, solide: true, but: { x: min(f.x0, 46), z: 501.6, pace: 1.5, stop: 0.8, arrive: (q) => { q.but = { x: p.x, z: p.z, pace: 1.5, stop: 0.3, arrive: (r) => b.assied(r, { doux: true }) } } } })
  }

  // ================================================================ him, and her on his back
  const moi = { x: L.hero.x, y: 0, z: L.hero.z, yaw: cap(L.hero, POIRIER), v: 0 }
  moi.y = eau(moi.x, moi.z) - 0.05
  H.d.porte = () => moi
  // Her weight comes a little after his: she is a parcel that thinks.
  const dos = { y: 0, v: 0 }
  const surDos = () => { const c = cos(moi.yaw), s = sin(moi.yaw); return { x: moi.x - s * DOS.f, y: moi.y + DOS.h + dos.y, z: moi.z - c * DOS.f, yaw: moi.yaw, v: 0 } }
  function charge(on = true) {
    H.prend(on ? SOUS : S_OFFRE, true), (H.d.marche = false), H.d.prend('g', null), H.d.prend('d', null)
    if (on) K.porte = surDos, K.tient(SUR_DOS, { sec: true }), (K.humeur = 'calme'), K.regarde(null)
    t.pose(moi.x, moi.z, moi.yaw)
  }
  let vol = null, attente = 0, elan = 0, vides = -1
  // Time to read. A button pressed too early is kept, and leaves as soon as the last
  // answer has been up long enough. The jump never waits for anybody.
  const lire = (s) => max(0.95, 0.5 + s.length / 18), demande_ = (s) => max(0.8, 0.3 + s.length / 22)
  let lu = 0, voulu = null, suite = null
  const parle_ = (texte) => { t.crie('kaede', texte), K.entend('kaede', texte), (lu = lire(texte)) }
  function saute(f, i, dur = null) {
    const a = { x: moi.x, y: moi.y, z: moi.z }, l = d(a, f.p)
    vol = { a, f, i, k: 0, dur: dur ?? mix(0.26, 0.4, clamp((l - 1.2) / 1.3)), h: 0.2 + 0.12 * l }
    const q = G[ici]
    if (q) q.passe_ = noir ? 7 : 99, (q.k = min(q.k, 0.6))
    H.d.joue([[0, PLIE, 34], [0.07, VOL, 26]], { fin: vol.dur + 0.1 }), K.tient(DOS_VOL, { vite: 18 })
    son.glisse?.(0.2, 0.25), son.plouf(1, 0.25)
    ici = -1
  }
  function deux(dt) {
    dos.v += (-190 * dos.y - 15 * dos.v) * dt, (dos.y += dos.v * dt)
    if (vol) {
      const o = vol, k = clamp((o.k += dt / o.dur)), q = dessus(o.f)
      moi.x = mix(o.a.x, q.x, k), (moi.z = mix(o.a.z, q.z, k)), (moi.y = mix(o.a.y, q.y, k) + 4 * o.h * k * (1 - k))
      moi.yaw += tour(cap(o.a, q) - moi.yaw) * (1 - exp(-dt * 12))
      if (k >= 1) atterrit(o)
    } else if (ici >= 0) {
      const q = dessus(G[ici]), e = 1 - exp(-dt * 26)
      moi.x += (q.x - moi.x) * e, (moi.z += (q.z - moi.z) * e), (moi.y += (q.y - moi.y) * e)
    }
    t.pose(moi.x, moi.z, moi.yaw)
  }
  function atterrit(o) {
    vol = null, (ici = o.i), (attente = 0), (elan = 0), (dos.v = -1.5)
    const f = o.f
    f.k = 0.16
    H.d.joue([[0, RECU, 30], [0.16, SOUS, 14]], { fin: 0.4 }), H.d.tient(SOUS, { vite: 13 }), K.tient(SUR_DOS, { vite: 12 })
    son.plouf(1, 0.45), son.bois?.(1, 0.25), t.secoue(0.12)
    t.dust.souffle?.(f.p.x, eau(f.p.x, f.p.z) + 0.05, f.p.z, { n: 6, r: 0.45, size: 0.36, colour: 0xe4ece8, force: 1.4, life: 0.6, alpha: 0.45 })
    allume = null
    if (!noir) return marche_(o.i)
    rentres = min(RENTRES, rentres + 3)
    const r = RUES[o.i - 10]
    suite = r?.puis ?? (o.i === 20 ? 'Merci.' : null)
  }
  // The picture turns the stick.
  const monde_ = (i) => { const a = page && vue ? vue.cap : 0, x = i?.x ?? 0, y = i?.y ?? 0; return { x: cos(a) * x - sin(a) * y, z: -sin(a) * x - cos(a) * y, f: hypot(x, y) } }
  const ecart_ = (v, a, p) => abs(tour(atan2(p.x - a.x, p.z - a.z) - atan2(v.x, v.z)))

  // ================================================================ where one looks from
  // At the height of a head, behind him, and in front the lamps of the bank.
  const oeil_ = { x: null, z: 0, k: 0 }
  function oeil(dt, vers = null) {
    if (oeil_.x === null) oeil_.x = moi.x, (oeil_.z = moi.z), (oeil_.k = noir ? 1 : 0)
    const q = 1 - exp(-dt * 3.2)
    oeil_.x += (moi.x - oeil_.x) * q, (oeil_.z += (moi.z - oeil_.z) * q), (oeil_.k += ((noir || moi.x < 56 ? 1 : 0) - oeil_.k) * (1 - exp(-dt * 1.3)))
    const { x, z, k } = oeil_, y = L.H + niveau, u = vers ? 0.3 : 0
    const from = { x: x + mix(2.6, 4.5, k), y: y + mix(2.05, 2.1, k), z: z + mix(-4.1, 0.55, k) }, to = { x: x - mix(1.6, 3.4, k) + u * ((vers?.x ?? x) - x), y: y + mix(0.75, 0.72, k), z: z + mix(0.5, 0, k) + 2 * u * ((vers?.z ?? z) - z) }
    from.y = max(from.y, t.sol(from.x, from.z) + 0.6)
    vue = { from, to, fov: mix(50, 54, k), cap: atan2(from.x - to.x, from.z - to.z) }
    return vue
  }
  const anneau = S.pose({ kind: 1, x: 0, z: 0, w: 1.15, colour: [1, 0.86, 0.5], value: 1, force: 0 })
  // Whoever is asked holds a lamp over his head. There is only one: they take turns.
  const lueur = t.lanterne({ sorte: 1, x: 0, y: -50, z: 0, taille: 0.5, feu: 0, force: 1.05, rang: 0.15 })
  t.props.add({ update() {
    const f = allume?.f
    lueur.but = f ? min(1, 0.35 + allume.s * 2) : 0
    if (f) Object.assign(lueur, { x: f.p.x + 0.26 * cos(f.yaw), y: f.p.y + 1.78 * f.scale, z: f.p.z - 0.26 * sin(f.yaw) })
  }, clear() {} })
  const jauge = () => (ici >= 0 ? clamp(1 - G[ici].k) : 1)
  function ecran(touche) {
    t.ui.etat.touche = touche
    t.ui.etat.troupe = [{ nom: 'L’épaule', valeur: jauge(), bas: jauge() < 0.4 }, { nom: 'Rentrés', nombre: rentres }]
  }

  // ================================================================ 1. under the lamp
  function pars() {
    etape = 'lampe', (T = 0), (but_eau = NIVEAU.lampe), (oeil_.x = null)
    charge(true)
    saute(G[0], 0, 0.42)
  }
  function marche_(i) {
    if (i === 2) t.crie(ROLES.okatsu, 'Pas sur l’écharpe !')
    else if (i === 4) t.crie(ROLES.magoichi, 'Vous pesez lourd, pour une seule personne.'), t.dis([['kaede', 'Nous sommes deux.']])
    else if ((i === 3 || i === 6 || i === 7) && !t.parle) { const l = t.pioche('adresses.course', COURSE); if (l) t.crie('kaede', l), K.entend('kaede', l) }
    if (i === 6) L.arbre.fremit?.(1), son.craque?.(0.5, 9), t.secoue(0.3), t.apres(0.5, () => { if (etape === 'lampe') t.crie('kaede', 'Ne te retourne pas. C’est seulement un arbre.'), K.entend('kaede', 'Ne te retourne pas. C’est seulement un arbre.') })
    if (i === 9) t.apres(0.55, craque)
  }
  function sousLampe(dt, input) {
    const v = monde_(input), f = G[ici + 1], patient = ici <= 0 ? 7 : 1.35 + 0.5 * las
    if (!vol && ici >= 0 && ici < 9) {
      attente += dt
      G[ici].k = clamp(max(G[ici].k, (attente - 0.3 * patient) / (0.7 * patient)))
      if (v.f > 0.35 && attente > 0.12 && ecart_(v, moi, f.p) < 1.25) saute(f, ici + 1)
      else if (G[ici].k >= 1) return perdre('installe')
    }
    anneau.force += ((f && ici < 9 ? 0.8 : 0) - anneau.force) * (1 - exp(-dt * 8))
    if (f && ici >= 0) anneau.move(f.p.x, f.p.z), anneau.colour([1, 0.86, 0.5])
    ecran(null)
    return { hold: true, view: oeil(dt), text: 'Cours d’épaule en épaule. Chacune ne porte qu’un instant.', ...(f && { target: { name: 'L’épaule suivante', x: f.x0, z: f.z0 } }), meter: clamp((ici + 1) / 10) }
  }

  // ================================================================ 2. it breaks (film F)
  function craque() {
    if (etape !== 'lampe') return
    etape = 'crac', une('crac')
    anneau.force = 0, ecran(null), (t.ui.etat.troupe = [])
    H.d.tient(SOUS, { vite: 12 }), H.d.regarde(null)
    // Those behind him are pushed aside, and swim away in twos.
    const q = G[9], rue = { x: q.x0, z: q.z0 }
    L.arbre.rompt((quoi) => {
      if (quoi === 'balaie') G.slice(0, 4).forEach((f) => { f.x0 -= 0.7 + rnd(), (f.z0 += 0.9 + 0.8 * rnd()), (f.k = 0.9), son.plouf(3, 0.5) })
      if (quoi === 'tombe') noir = true, (but_eau = NIVEAU.noir), t.foule(0.5)
    })
    const x = rue.x, z = rue.z
    moi.yaw = PI / 2
    ecarte(t, { x: x - 3.4, z: z - 1.5 }, { x, z }, 1.1, G)
    const pres = (a, h, c) => [a, moi.y + h - t.sol(a, c), c]
    const bas = (s, texte) => [s, 'kaede', texte, { mood: 'calme' }]
    t.plan([
      { de: flot(x - 3.3, 1.55, z - 1.7), vers: flot(x + 0.9, 1.75, z + 0.35), de2: flot(x - 3.5, 1.5, z - 1.8), vers2: flot(x + 1.6, 1.8, z + 0.4), fov: 48, fov2: 44, s: 5.6, dur: true, quand: [[1.2, () => t.secoue(0.6)], [2.2, () => { H.d.humeur = 'peur', H.d.regarde({ x: 60, y: L.H + 2, z: 512 }) }]] },
      { de: pres(x - 1.6, 1.5, z - 0.78), vers: pres(x + 0.25, 1.42, z + 0.02), de2: pres(x - 1.45, 1.5, z - 0.98), fov: 34, s: 6.2, dit: [bas(1, 'De quel côté il est tombé ?'), [3.6, 'hero', 'Entre les deux.', { mood: 'peine' }]], quand: [[1, () => K.entend('kaede', 'De quel côté il est tombé ?')], [3.6, () => H.d.entend('hero', 'Entre les deux.')]] },
      { de: flot(x - 1.2, 4.3, z - 3.4), vers: flot(x + 9, 0.6, z + 9), de2: flot(x - 1.5, 4.6, z - 3.8), vers2: flot(x + 9.5, 0.3, z + 16), fov: 46, s: 6.4, sourd: 0.4, quand: [[0.2, () => H.d.regarde(null)], [4.4, () => (L.lampe.but = 0)]] },
    ], nuit)
    return enchaine()
  }

  // ================================================================ 3. addresses
  function nuit() {
    etape = 'noir', (noir = true), (T = 0), (but_eau = NIVEAU.noir)
    L.lampe.but = 0, (oeil_.x = null), (vue = null)
    anneau.force = 0
    for (let i = 0; i < 9; i++) if (!G[i].parti && G[i].shown !== false) t.apres(0.4 * i, () => rentre(G[i]))
    G[9].k = 0, (ici = 9), (attente = -2.5), (vol = null), (voulu = suite = null)
    charge(true)
    const q = dessus(G[9])
    Object.assign(moi, q, { yaw: PI / 2 })
    if (encore) t.crie('kaede', 'On recommence. Tu tends le bâton, j’appelle, tu sautes.'), (lu = 1.4)
    else lu = 3.7, t.apres(0.3, () => { t.dis([['kaede', 'Je connais la rue. Montre-moi par où, je demande chez qui.']]), K.entend('kaede', 'Je connais la rue. Montre-moi par où, je demande chez qui.') })
  }
  // Who hears, when she asks that way?
  function entend(v) {
    const sans = v.f < 0.3, l = G.slice(10).map((f, k) => ({ f, i: k + 10, l: d(moi, f.p), a: sans ? 0 : ecart_(v, moi, f.p) })).filter((o) => o.i !== ici)
    const pres = l.filter((o) => o.l < PORTEE && !o.f.parti)
    // Nobody shows the way: she takes the one who lives closest to the bank.
    const neuf = pres.filter((o) => !o.f.fait_).sort((p, q) => (sans ? q.i - p.i : p.a - q.a))[0]
    if (neuf && neuf.a < 0.95) return { ...neuf, quoi: 'ici' }
    const vieux = pres.filter((o) => o.f.fait_ && o.a < 0.8)[0]
    if (vieux) return { ...vieux, quoi: 'deja' }
    const loin = l.filter((o) => o.l < 5 && o.l >= PORTEE && !o.f.fait_ && o.a < 0.45).sort((p, q) => p.l - q.l)[0]
    return loin ? { ...loin, quoi: 'loin' } : null
  }
  const voix = (f, texte, force = 1) => { t.crie('Une voix', texte), (lu = lire(texte)), son.reponse?.('mot', clamp((f.p.z - moi.z) / 4, -1, 1), 4 / force) }
  const lampe_ = () => 1.5 + (las ? 0.7 : 0) + (ici < 12 ? 0.5 : 0)
  function appelle(v) {
    if (appel || vol) return
    const o = entend(v)
    K.joue([[0, DOS_APPELLE, 20], [0.7, SUR_DOS, 9]], { fin: 1 })
    if (o?.quoi === 'ici' && o.i === 20 && !dit('four')) return four(o)
    const r = o?.quoi === 'ici' ? RUES[o.i - 10] ?? { rue: 'L’impasse, à côté ?', ici: 'Ici !' } : null
    if (r) {
      t.tais(), t.crie('kaede', r.rue), K.entend('kaede', r.rue)
      // Whoever reads the answer before jumping still finds the lamp lit.
      appel = { s: demande_(r.rue), fn: () => { voix(o.f, r.ici), (allume = { f: o.f, i: o.i, s: lampe_() + max(0, lire(r.ici) - 1.1) }), son.clochette?.(6) } }
    } else if (o?.quoi === 'loin') {
      t.crie('kaede', 'Plus loin, là-bas ?'), K.entend('kaede', 'Plus loin, là-bas ?')
      appel = { s: 1, fn: () => { voix(o.f, t.pioche('adresses.loin', LOIN.flat()) ?? 'Trop loin !', 0.6), (allume = { f: o.f, i: o.i, s: 0.9, loin: true }) } }
    } else if (o) appel = { s: 0.3, fn: () => voix(o.f, t.pioche('adresses.deja', DEJA) ?? 'Encore ?') }
    else { const l = APPELS[(vides += 1) % APPELS.length]; t.crie('kaede', l), K.entend('kaede', l), (appel = { s: 1.3, fn: () => { const l = t.pioche('adresses.personne', PERSONNE); if (l) parle_(l) } }) }
  }
  // The eleventh. She knows what she is asking, and she waits too long.
  function four(o) {
    une('four')
    t.tais()
    const dire = (s, texte) => t.apres(s, () => { if (etape === 'noir') t.crie('kaede', texte), K.entend('kaede', texte) })
    dire(0, 'Rue du Four ?'), dire(2.7, 'La porte bleue ?'), dire(5.9, 'L’impasse, à côté ?')
    t.apres(0.5, () => t.foule(0.05))
    appel = { s: 7.1, calme: true, fn: () => { t.foule(0.4), voix(o.f, 'Ici !'), (allume = { f: o.f, i: o.i, s: 3 }), son.clochette?.(6) } }
  }
  const candidat = (v) => { const o = v.f > 0.3 ? entend(v) : null; return o?.quoi === 'ici' ? o : null }
  function dansLeNoir(dt, input) {
    const v = monde_(input), calme = appel?.calme
    if (appel && (appel.s -= dt) <= 0) { const { fn } = appel; appel = null, fn() }
    if (allume && (allume.s -= dt) <= 0) allume = null
    lu = max(0, lu - dt)
    if (suite && lu <= 0 && !appel) parle_(suite), (suite = null)
    if (input.pressed && !t.choisit && !allume && !appel) voulu = v
    // While somebody is speaking, nobody is wasting time: the shoulder tires slowly.
    const lent = !!(appel || voulu || suite || lu > 0)
    if (!vol && ici >= 0) {
      const f = G[ici], patient = (ici < 14 ? 5 : 4.1) + 1.2 * las
      if (!calme) attente += dt * (lent ? 0.3 : 1)
      const avant = f.k
      f.k = clamp(max(f.k - (attente < 0 ? dt : 0), (attente - 0.35 * patient) / (0.65 * patient)))
      if (avant < 0.62 && f.k >= 0.62) { const l = t.parle || lent ? null : t.pioche('adresses.coule', COULE); if (l) parle_(l) }
      if (f.k >= 1) return perdre('installe')
      if (voulu && lu <= 0 && !suite && !appel && !allume) { const w = v.f > 0.3 ? v : voulu; voulu = null, appelle(w) }
      if (v.f > 0.35 && !calme) {
        moi.yaw += tour(atan2(-v.x, -v.z) - moi.yaw) * (1 - exp(-dt * 9))
        const o = allume
        if (o && !o.loin && ecart_(v, moi, o.f.p) < 0.95) { o.f.fait_ = true, saute(o.f, o.i); if (o.i === 25) son.houra?.(6, 0.4, 0.5, 5) }
        // No lamp over there: one foot goes out, and there is nothing under it.
        else if (!lent) elan += dt * (entend(v)?.quoi === 'ici' || ici > 9 ? 1 : 0.5)
      } else elan = max(0, elan - dt * 2)
      if (elan > 0.45 && !vol) H.d.tient(elan > 1.1 ? VACILLE : TEND_PIED, { vite: 8 })
      else if (!vol) H.d.tient(f.k > 0.7 ? VACILLE : SOUS, { vite: 9 })
      if (elan > 1.9 + 0.7 * las) return perdre('noir')
    }
    const c = candidat(v), g = allume && !allume.loin ? allume.f : c?.f
    anneau.force += ((g && !vol ? (allume ? 0.95 : 0.34) : 0) - anneau.force) * (1 - exp(-dt * 9))
    if (g) anneau.move(g.p.x, g.p.z), anneau.colour(allume ? [1, 0.86, 0.5] : [0.75, 0.88, 1])
    ecran(calme ? null : { text: 'Appeler une adresse', garde: !allume && !appel && !vol })
    K.regarde(g ? { x: g.p.x, y: g.p.y + 1.5, z: g.p.z } : null)
    const suit = G[max(10, (ici < 0 ? vol?.i ?? 9 : ici) + 1)]
    return { hold: true, view: oeil(dt, suit?.p), target: { name: 'Takeru', x: BORD.x, z: BORD.z }, meter: clamp(((ici < 0 ? vol?.i ?? 9 : ici) - 9) / 16),
      text: calme ? '' : allume && !allume.loin ? 'Saute vers la lampe avant qu’elle s’éteigne.' : elan > 0.45 ? 'Personne ne t’attend par là. Fais d’abord appeler Kaede.' : 'Tends le bâton vers quelqu’un, et appelle.' }
  }

  // On the last shoulder: she thanks the last house, then he looks up.
  function dernier(dt) {
    attente += dt, (lu = max(0, lu - dt)), (anneau.force *= 1 - min(1, dt * 9)), ecran(null)
    if (suite && lu <= 0) parle_(suite), (suite = null)
    return attente > 0.3 && lu <= 0 && !suite ? arrive() : { hold: true, view: oeil(dt, G[25].p), target: { name: 'Takeru', x: BORD.x, z: BORD.z }, meter: 1, text: '' }
  }

  // ================================================================ 4. the end of the rope
  function arrive() {
    etape = 'arrive', (run.rentres = RENTRES), (laisse = true)
    allume = null, (anneau.force = 0), (t.ui.etat.touche = null), (t.ui.etat.troupe = [])
    const q = G[25], sol = (x, z) => t.sol(x, z), P = { x: BORD.x - 0.05, z: BORD.z }, A = { x: 35.3, z: 509.7 }
    ecarte(t, { x: BORD.x - 2.9, z: BORD.z - 1.4 }, q.p, 1.1, [q]), vide(t, A, 1.7), vide(t, { x: 34.4, z: 508.2 }, 1.1), vide(t, { x: BORD.x + 1.5, z: BORD.z - 1.15 }, 0.9)
    Tk.regarde({ x: moi.x, y: moi.y + 1.2, z: moi.z })
    let marche = null
    t.props.add({ update(dt) {
      if (!marche) return
      const o = marche, k = clamp((o.k += dt / o.dur)), e = o.saut ? k : doux(0, 1, k)
      moi.x = mix(o.a.x, o.b.x, e), (moi.z = mix(o.a.z, o.b.z, e)), (moi.y = o.saut ? mix(o.a.y, sol(o.b.x, o.b.z), k) + 1.1 * k * (1 - k) : max(sol(moi.x, moi.z), eau(moi.x, moi.z) - 0.35))
      moi.v = o.saut || k >= 1 ? 0 : d(o.a, o.b) / o.dur, (H.d.marche = !o.saut)
      if (k >= 1) marche = null, moi.v = 0, o.fn?.()
    }, clear() {} })
    const va = (p, dur, fn, saut) => (marche = { a: { x: moi.x, y: moi.y, z: moi.z }, b: p, k: 0, dur, fn, saut })
    const descend = () => {
      // He kneels, she takes her time, and she is standing as if nothing happened.
      laisse = false, H.d.tient(S_OFFRE, { vite: 6 })
      t.apres(0.55, () => { K.porte = null, K.place(A.x + 0.42, A.z - 0.62, cap(A, { x: 60, z: 511 })), K.tient(DROITE, { sec: true }), H.d.tient(DEBOUT, { vite: 5 }) })
    }
    t.plan([
      { de: flot(BORD.x + 1.5, 1.35, BORD.z - 1.15), vers: [BORD.x - 0.9, 1.35, BORD.z - 0.2], de2: flot(BORD.x + 1.35, 1.35, BORD.z - 1.1), fov: 40, s: 3.4, dit: [[0.4, 'takeru', 'Et moi, c’est quoi, mon adresse ?', { mood: 'joie' }]], quand: [[0.4, () => Tk.entend('takeru', 'Et moi, c’est quoi, mon adresse ?')]] },
      { de: flot(q.x0 - 0.9, 2.5, q.z0 - 1.95), vers: flot(q.x0 + 0.05, 2.45, q.z0), fov: 34, s: 3.1, dit: [[0.3, 'kaede', 'Le bout de la corde. Tire.']], quand: [[0.3, () => K.entend('kaede', 'Le bout de la corde. Tire.')], [2.3, () => { Tk.tient(TIRE, { vite: 12 }), son.corde?.(147, 0, 0.8) }]] },
      { de: [BORD.x - 1.2, 1.5, BORD.z - 3.6], vers: [BORD.x - 0.2, 1.35, BORD.z], de2: [BORD.x - 2, 1.5, BORD.z - 3.8], vers2: [BORD.x - 1.4, 1.3, BORD.z - 0.6], fov: 42, s: 5.4, dit: [[1, 'kaede', 'Repose-moi. Pas ici, c’est mouillé.']], quand: [[0.05, () => { ici = -1, H.d.joue([[0, VOL, 24], [0.42, RECU, 26], [0.7, SOUS, 10]], { fin: 1 }), va(P, 0.45, () => { son.plouf(2, 0.5), t.secoue(0.2), (dos.v = -1.6), Tk.tient(DEBOUT, { vite: 7 }) }, true) }], [1, () => K.entend('kaede', 'Repose-moi. Pas ici, c’est mouillé.')], [2.4, () => { H.d.tient(PORTE_KAEDE, { vite: 9 }), va(A, 2.6, () => H.d.tient(SOUS, { vite: 9 })) }]] },
      { de: [A.x - 1.6, 1.6, A.z + 2], vers: [A.x + 0.2, 1.38, A.z - 0.2], de2: [A.x - 1.45, 1.6, A.z + 2.1], fov: 42, s: 3.8, dit: [[0.4, 'kaede', 'Un peu plus loin. Voilà.']], quand: [[0, () => { marche = null, Object.assign(moi, { x: A.x, z: A.z, y: sol(A.x, A.z), yaw: cap(A, { x: 34, z: 511 }), v: 0 }), (H.d.marche = false) }], [0.4, () => K.entend('kaede', 'Un peu plus loin. Voilà.')], [1.7, descend]] },
      { de: [A.x + 2.3, 1.55, A.z - 1.5], vers: [A.x + 0.4, 1.38, A.z - 0.6], de2: [A.x + 2.15, 1.55, A.z - 1.45], fov: 32, s: 9.6, sourd: 0.35, dit: [[2.2, 'kaede', 'Il a toujours été mal placé.', { mood: 'peine' }], [5.8, 'kaede', 'Compte jusqu’à dix avant de me parler.', { mood: 'peine' }]], quand: [[0, () => { K.humeur = 'peine', K.regarde({ x: 61, y: L.H + 2, z: 511 }), H.d.regarde({ x: K.x, y: K.y + 1.4, z: K.z }) }], [2.2, () => K.entend('kaede', 'Il a toujours été mal placé.')], [5.2, () => K.regarde({ x: 52, y: L.H + niveau, z: 505 })], [5.8, () => K.entend('kaede', 'Compte jusqu’à dix avant de me parler.')], [8.2, () => H.d.regarde({ x: 61, y: L.H + 2, z: 511 })]] },
    ], () => { fini = 'gagne' })
    return enchaine()
  }

  // ================================================================ under water, and back
  const ECHEC = { noir: 'On n’entre pas chez les gens sans appeler.', installe: 'On ne s’installe pas chez les gens. On passe, on dit pardon.' }
  let echec = ECHEC.noir
  function perdre(pourquoi) {
    if (etape === 'perdu') return enchaine()
    echec = ECHEC[pourquoi], (etape = 'perdu'), (allume = null), (appel = null), (anneau.force = 0)
    t.ui.etat.touche = null, (t.ui.etat.troupe = [])
    son.plouf(2, 1.2), t.secoue(0.5), t.dust.souffle?.(moi.x, eau(moi.x, moi.z) + 0.1, moi.z, { n: 22, r: 0.9, size: 0.6, colour: 0xe4ece8, force: 2.6, life: 1, alpha: 0.6 })
    ici = -1, (vol = null)
    const P = { x: BORD.x + 0.75, z: BORD.z + 0.55 }, Q = { x: BORD.x + 0.15, z: BORD.z + 1.35 }, y = (p) => max(t.sol(p.x, p.z), eau(p.x, p.z) - 0.3)
    t.plan([{ de: [BORD.x - 0.7, 1.45, BORD.z + 3.6], vers: [BORD.x + 0.1, 0.85, BORD.z + 0.6], de2: [BORD.x - 0.55, 1.4, BORD.z + 3.4], fov: 44, s: 4.8, dur: true, dit: [[1.5, 'kaede', echec]], quand: [
      [0, () => {
        Object.assign(moi, { x: P.x, z: P.z, y: y(P), yaw: cap(P, Tk), v: 0 }), t.pose(P.x, P.z, moi.yaw)
        H.prend(S_OFFRE, true), (H.d.marche = false), (H.d.humeur = 'peine')
        K.porte = () => ({ x: Q.x, y: y(Q), z: Q.z, yaw: cap(Q, { x: 37, z: 515 }), v: 0 }), K.tient(RECOIFFE, { sec: true }), (K.humeur = 'calme'), K.regarde(null)
        Tk.tient(TIRE, { sec: true }), Tk.regarde({ x: P.x, y: y(P) + 0.8, z: P.z })
        laisse = true
      }], [0.6, () => son.souffle?.(0.4, 0.4)], [1.5, () => K.entend('kaede', echec)],
    ] }], () => {
      garde = { from: { x: BORD.x - 0.55, y: t.sol(BORD.x - 0.55, BORD.z + 3.4) + 1.4, z: BORD.z + 3.4 }, to: { x: BORD.x + 0.1, y: t.sol(BORD.x + 0.1, BORD.z + 0.6) + 0.85, z: BORD.z + 0.6 }, fov: 44 }
      fini = 'perdu'
    })
    return enchaine()
  }

  // ================================================================ 0. the fork
  function fourche() {
    etape = 'fourche'
    H.prend(DEBOUT, true), (H.d.marche = false), H.d.regarde({ x: POIRIER.x, y: L.arbre.fourche.y + 1.45, z: POIRIER.z })
    K.yaw = cap(POIRIER, { x: 59.4, z: 513 }), K.regarde({ x: 45, y: L.H + 2, z: 520 }), (K.humeur = 'calme')
    ecarte(t, OE, POIRIER, 1.2, G), vide(t, { x: 61.9, z: 512.6 }, 1), vide(t, { x: 60, z: 509.6 }, 1)
    const texte = 'Je reste. D’ici, je vois tout le monde.'
    t.plan([
      { de: flot(56.6, 1.9, 505.6), vers: flot(61.6, 1.3, 510.2), de2: flot(57.2, 1.8, 506.2), fov: 46, s: 3.4 },
      { de: [60.5, 2.6, 513.5], vers: [61.8, 2.2, 510.4], de2: [60.65, 2.58, 513.35], fov: 36, s: 3.6, dit: [[0.5, 'kaede', texte]], quand: [[0.5, () => K.entend('kaede', texte)]] },
    ], () => {
      etape = 'choix'
      t.choix([{ nom: '« Vous ne savez pas nager. »' }, { nom: '« Il en manque une, sur le talus. »' }, { nom: '[S’asseoir à côté d’elle]' }, { nom: '« Il vous retient ? »' }], repond, { tait: [2, 14] })
    })
  }
  const OE = { x: 60.6, z: 513.4 }
  const crac = (k = 1) => { L.arbre.fremit(k), son.craque?.(0.45 * k, 6), t.secoue(0.3 * k) }
  function repond(i) {
    etape = 'reponse'
    run.kaede = ['nage', 'compte', 'assis', 'retient'][i] ?? 'assis'
    run.faits = { ...run.faits, 'crue.kaede': run.kaede }
    const yeux = { x: moi.x, y: moi.y + 1.5, z: moi.z }, loin = { x: 45, y: L.H + 2, z: 520 }, elle = { de: [61.9, 2.6, 512.6], vers: [61.95, 2.36, 510], fov: 32 }, lui = { de: [59.95, 2.5, 509.75], vers: [61, 2.52, 511.4], fov: 33 }
    const kaede = (s, texte, o = {}) => ({ ...elle, s, dit: [[0.4, 'kaede', texte, { mood: o.mood ?? 'calme' }]], quand: [[0.4, () => K.entend('kaede', texte)], ...(o.quand ?? [])] })
    const heros_ = (s, texte) => ({ ...lui, s, dit: [[0.35, 'hero', texte]], quand: [[0.35, () => H.d.entend('hero', texte)]] })
    const suite = {
      nage: () => [heros_(2.4, 'Vous ne savez pas nager.'), kaede(5.6, 'Non. C’est pour ça que je suis dans un arbre.', { quand: [[0, () => K.regarde(yeux)], [3.7, () => { crac(), K.regarde({ x: 62, y: L.H + 1, z: 510 }) }]] }), kaede(2, 'Bon.')],
      compte: () => [heros_(2.6, 'Il en manque une, sur le talus.'), kaede(1.9, 'Qui ?', { quand: [[0, () => K.regarde({ x: 42, y: L.H + 2.1, z: 513 })]] }), heros_(1.5, 'Vous.'), kaede(2.9, 'Je ne me compte pas.', { mood: 'peine', quand: [[0, () => K.regarde(yeux)]] }), heros_(1.9, 'Moi, si.'), { ...elle, fov: 28, s: 2.6, quand: [[1, () => crac(0.6)], [1.4, () => K.regarde({ x: 62, y: L.H + 0.8, z: 510.6 })]] }],
      retient: () => [heros_(2.1, 'Il vous retient ?'), kaede(3.6, 'C’est moi qui le retiens.', { mood: 'peine', quand: [[0, () => K.regarde(yeux)], [2.7, () => crac()]] }), kaede(3, 'Il n’aime pas qu’on insiste.')],
      assis: () => [
        { de: flot(60.7, 1.5, 513.9), vers: flot(62.4, 0.95, 510.2), de2: flot(60.8, 1.45, 513.6), fov: 40, s: 5, sourd: 0.25, quand: [[0, () => {
          const y = L.arbre.fourche.y
          Object.assign(moi, { x: 62.72, y: y + 0.16, z: 510.12, yaw: PI + 0.12 }), H.prend(ASSIS_EAU, true), H.d.regarde(loin), K.regarde(loin), (K.yaw = PI)
        }]] },
        { de: flot(60.9, 1.35, 512.6), vers: flot(62.25, 1, 510.1), fov: 36, s: 6.4, dit: [[0.4, 'kaede', 'J’en suis tombée à six ans. Je ne lui ai pas parlé pendant une semaine.', { mood: 'peine' }]], quand: [[0.4, () => K.entend('kaede', 'J’en suis tombée à six ans. Je ne lui ai pas parlé pendant une semaine.')], [1.5, () => H.d.regarde({ x: K.x, y: K.y + 1.4, z: K.z })]] },
        { de: flot(60.9, 1.35, 512.6), vers: flot(62.2, 1.1, 510.1), fov: 33, s: 3.6, dit: [[0.4, 'kaede', 'On y va, avant qu’il recommence.']], quand: [[0, () => crac(0.7)], [0.4, () => { K.regarde({ x: 52, y: L.H + 2, z: 519 }), K.entend('kaede', 'On y va, avant qu’il recommence.') }]] },
      ],
    }[run.kaede]()
    // In her house one takes off one's shoes to go into the tree. Out of it, too.
    const nus = fait(ctx, 'hameau') === 'poirier' ? [{ ...elle, de: [61.4, 2.3, 513.2], vers: [61.95, 1.85, 510], fov: 36, s: 4.2, dit: [[0.9, 'kaede', 'Attends. On n’y monte pas avec ses chaussures.']], quand: [[0.2, () => K.tient(CHAUSSURES, { vite: 5 })], [0.9, () => K.entend('kaede', 'Attends. On n’y monte pas avec ses chaussures.')]] }] : []
    t.plan([...suite, ...nus,
      { de: flot(57.6, 1.45, 511.6), vers: flot(61, 1.1, 510.9), de2: flot(57.9, 1.42, 511.5), fov: 38, s: 5.6, dur: true, dit: [[1.9, 'kaede', 'À deux, l’eau ne te portera plus. Prends les épaules. Pas les têtes.']], quand: [[0, () => {
        Object.assign(moi, { x: 61, z: 510.75, y: eau(61, 510.75) - 0.05, yaw: PI / 2 + 0.1, v: 0 }), charge(true), H.d.joue([[0, PLIE, 40], [0.7, SOUS, 5]], { fin: 1.4 }), (dos.v = -1.2), H.d.regarde(null)
      }], [1.9, () => K.entend('kaede', 'À deux, l’eau ne te portera plus. Prends les épaules. Pas les têtes.')]] },
    ], pars)
  }

  // ================================================================
  if (casse) {
    L.arbre.accroche(null), L.arbre.parti(), L.lampe.clear()
    nuit()
  } else if (encore) Object.assign(moi, { x: 61, z: 510.75, yaw: PI / 2 }), (moi.y = eau(61, 510.75) - 0.05), pars()
  else fourche()

  function etape_(dt, time, input) {
    if (fini === 'perdu') return { hold: true, view: garde, failed: echec }
    if (fini) return { done: true, hold: true, view: garde }
    if (abs(but_eau - niveau) > 1e-3) niveau += clamp(but_eau - niveau, -dt * 0.03, dt * 0.03), L.eau.tient(niveau)
    L.eau.pousse(0.1), (T += dt)
    flottent(dt), son.nappe(noir ? 0.3 : 0.42, noir ? 0.25 : 0.5)
    if (etape === 'lampe' || etape === 'noir' || etape === 'crac') deux(dt)
    else t.pose(moi.x, moi.z, moi.yaw)
    if (t.film) return enchaine()
    if (etape === 'choix' || etape === 'fourche' || etape === 'reponse') return { hold: true, view: garde }
    if (etape === 'lampe') return sousLampe(dt, input)
    if (etape === 'noir') return ici === 25 && !vol ? dernier(dt) : dansLeNoir(dt, input)
    return { hold: true, view: vue ?? garde }
  }
  return {
    get etat() {
      const n = ici < 0 ? vol?.i ?? 9 : ici, f = G[n + 1]
      return { jeu: 'adresses', etape, ici: n, vol: !!vol, sur: { x: moi.x, z: moi.z }, suivante: f && (etape === 'lampe' ? n < 9 : n < 25) ? { x: f.x0, z: f.z0 } : null, allume: allume && !allume.loin ? allume.s : 0, attend: !!appel, lampe: etape === 'lampe', cap: page && vue ? vue.cap : 0, rentres, tient: jauge() }
    },
    update(dt, time, input) {
      const r = etape_(dt, time, input)
      if (r?.view) garde = r.view
      return r
    },
    clear() {},
  }
})
