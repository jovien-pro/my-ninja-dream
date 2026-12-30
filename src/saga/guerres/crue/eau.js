import { clamp, mix } from '../../../geo.js'
import { canard } from '../armee/flotte.js'
import { acte } from '../theatre.js'
import { compagnon } from '../compagnon.js'
import { DEBOUT, double } from '../double.js'
import { ecarte, enchaine, vide } from './cadres.js'
import { chapeau, filin } from './epaves.js'
import { chaussettes, copies } from './fil.js'
import { heros } from './heros.js'
import { brique, pose } from './objets.js'
import { dispute, takeru, yahei } from './passages.js'
import { NOIR, SEC, cap, radeaux, tour } from './portes.js'
import { AU_REVOIR, CHASSE, DRAPEAU, ELAN, EN_VOL, EQUILIBRE, PERCHEE, RETOMBE } from './poses.js'
import { vague } from './vague.js'
import { BRIQUE, CREUX, INDIGO, POIRIER, ROLES, decolore, flotte, monte, placesTalus, signes, tenu } from './lieu.js'
import { NOMMES } from './gens.js'

// 4. « Vers le large ». The wave everybody was afraid of goes by, and they laugh.
// Then the hollow fills from below, from the side nobody looks at. There are
// doors on the water. One stands on them, and to send people home one has to
// jump the wrong way: every rescue leaves the hero a little further out.
const { min, max, hypot, sin, cos, exp, atan2, floor, PI } = Math
const TAU = 2 * PI
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const doux = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }
const d = (a, b) => hypot(a.x - b.x, a.z - b.z)
const DEBUT = 45, FIN = 165, PERDUS = 14, SAUT = 5.5, BAIN = 3.2
const RENTRES = 20, TOUS = 64
// Eleven doors, and never a word about where they come from.
const BRECHE_N = { x: 83, z: 503 }, PASSE = { x: 80, z: 521.5, v: 3 }
const MERCIS = [
  'Et vous, vous rentrez comment ?', 'Il s’éloigne exprès ? — Il a l’air de savoir.', 'On vous garde une place au sec !', 'Je savais nager. Enfin, je le croyais.',
  'Vous repartez déjà ?', 'Celui de gauche n’est pas de chez nous. Gardez-le quand même.', 'C’est la première fois qu’on me pousse et que je remercie.',
]
const HISSE = ['Serrez-vous, c’est une porte, pas un pont.', 'Essuyez-vous les pieds. Pardon. L’habitude.', 'On ne frappe plus avant d’entrer ?', 'Il y a un nom sur la porte. Ce n’est pas le mien.', 'À quatre, on tient. À cinq, on nage.']
const LOIN = ['Il fait noir, par là ! — Alors n’y allez pas !', 'On est bien, ensemble ! On ne sait pas où, mais on est ensemble !']
const CONSEILS = ['À gauche, tous à gauche !', 'Ne bougez plus, on coule moins !', 'Au contraire, bougez !', 'Suivez-moi, je ne sais pas nager !']

export default acte({ sur: 'La vallée · la rivière est revenue', nom: 'Vers le large', heure: 1, gens: NOMMES }, (t, ctx) => {
  const { b, run, son } = t, rnd = t.hasard, vu = t.vu, encore = t.essai > 0, las = min(3, t.essai), tenace = min(5, t.essai)
  const L = monte(t, encore ? 'eau' : 'vague', encore ? { s: DEBUT } : { s: -6.7 }), { foule: F, amis } = L, N = F.nommes, H = heros(t)
  const une = (cle) => t.pioche('eau.' + cle, [true])
  let etape = 'vague', T = encore ? DEBUT : 0, age = 0, sauves = 0, perdus = 0, sortie = {}, garde = null, fini = false

  // ---- Kaede, in what is left of a tree
  t.props.delete(amis.kaede), amis.kaede.clear()
  const K = (amis.kaede = double(t, 'kaede', POIRIER.x, POIRIER.z, 0))
  K.vise = encore ? { x: 58, z: 524 } : { x: 52, z: 496 }
  K.porte = () => { const f = L.arbre.fourche, c = cap(f, K.vise); return { x: f.x, y: f.y, z: f.z, yaw: K.cap_ = (K.cap_ ?? c) + tour(c - (K.cap_ ?? c)) * 0.09, v: 0 } }
  K.tient(PERCHEE, { sec: true })
  const kaede = (texte, geste, dur = 2.6) => { K.tient(geste, { vite: 14 }), K.entend('Kaede', texte), t.crie('kaede', texte), t.apres(dur, () => K.tient(PERCHEE)) }

  // ---- what floats and does not weigh anything
  const bas = chaussettes(t, 60), paille = copies(t, chapeau, 13), chapeaux = Array.from({ length: 13 }, () => null)
  t.props.add({ update(dt) {
    let n = 0
    chapeaux.forEach((o, i) => { if (!o) return; o.va(dt), n++, paille.place(i, o.x, o.y + 0.01, o.z, o.yaw, o.tangage * 1.6, o.roulis * 1.6, 1) })
    if (n) paille.fin()
  }, clear: () => paille.clear() })

  let V = encore ? null : vague(t, L, { H, K, bas })

  // ================================================================ the doors
  let R = null, nageurs = [], rives = [], rang = 0, sur = null, vol = null, quitte = null, depuis = 9, dit = 0, noie = 0, corde_ = null, tuto = null, aide = 0, rive = null, vise = { x: 0, z: 1 }, cible = null, agenda = [], tk = null, gros = null, eux = null, ya = null, rit = 0, conseil = 0
  const moi = { x: 0, y: 0, z: 0, yaw: 0, v: 0 }, eau = (x, z) => max(L.eau.surface(x, z), t.sol(x, z)), prof = (p) => L.eau.surface(p.x, p.z) - t.sol(p.x, p.z)
  // Heights of a shot are above the ground, and the ground is five metres down.
  const flot = (x, h, z) => [x, eau(x, z) + h - t.sol(x, z), z]

  function versLeLarge() {
    etape = 'portes', (T = DEBUT), (age = 0), (V = null)
    H.lache()
    L.eau.retour(T)
    L.souffle.plein()
    b.tempo = 1
    t.foule(0)
    if (!encore) partage()
    // Everybody who swims is somewhere in the hollow, and goes round with it.
    nageurs = [...F.nageurs.slice(0, 58), N.osan, N.tomezo]
    nageurs.forEach((f, i) => {
      const r = mix(3.6, 14.2, Math.sqrt((i + 0.5) / 60)), a = i * 2.39996 + 0.4
      let x = CREUX.x + r * cos(a), z = CREUX.z + 1 + 0.82 * r * sin(a)
      for (let k = 0; k < 14 && prof({ x, z }) < 1.75; k++) x += (CREUX.x - x) * 0.12, z += (546 - z) * 0.16
      f.p.set(x, 0, z), b.pose(f)
      Object.assign(f, { shown: true, etat: 'eau', nage: true, sec: false, tient: false, solide: true, sauve: false, perdu: false, monte: null, but: null, regard: null, glisse: null, fin: 0, yaw: wave(i) * TAU, part: 1e9 })
      f.p.y = L.eau.surface(x, z) - 1.32 * f.scale, (f.gy = t.sol(x, z))
      b.libre(f), b.depose(f)
    })
    // One after the other they stop turning, and leave by the wrong side.
    const loin = [...nageurs].sort((p, q) => q.p.z - p.p.z + 9 * (wave(p.p.x) - wave(q.p.x)))
    loin.slice(0, 36).forEach((f, i) => (f.part = DEBUT + 7 + 2.3 * i + 3 * rnd()))
    // Whoever is on the bank already looks, and does not know what to do with his arms.
    for (const f of F.talus) f.sec = true
    const libres = placesTalus(t, 200).filter((p) => F.talus.every((f) => d(f.p, p) > 0.7))
    rives = libres.sort((p, q) => hypot(p.x - 36, p.z - 518) - hypot(q.x - 36, q.z - 518))
    for (const [i, k] of ['chika', 'sakubei', 'jihei'].entries()) { const f = N[k]; f.shown = true, (f.sec = true), (f.glisse = null), f.p.set(39.4 + 1.2 * i, 0, 509.6 + 0.8 * i), b.pose(f), (f.p.y = f.gy), f.etat === 'terre' && b.releve(f), b.libre(f), (f.etat = 'garde'), (f.but = null), (f.regard = { x: 56, z: 535 }) }
    for (const k of ['okatsu', 'magoichi', 'yahei']) N[k].shown = false

    R = radeaux(t, {
      monte(o, f) { if (o.gens.length === 4 && rnd() < 0.6 && o.hero) dits('hisse', HISSE, f) },
      touche(o) { if (d(o, moi) < 30) son.bois(5, 0.7) },
      debarque(f, o) { aTerre(f, o) },
      perd(f) { noir(f) },
    })
    // The first door is a gift: full, close to the bank, and it waits.
    const A = R.ajoute('porte', { x: 51.4, z: 536.6, yaw: 0.9, libre: 0.1, garde: true })
    const quatre = [...nageurs].sort((p, q) => d(p.p, A) - d(q.p, A)).filter((f) => !f.qui).slice(0, 4)
    for (const f of quatre) f.p.set(A.x, 0, A.z), R.pose(A, f)
    tuto = encore ? null : A
    if (encore) A.garde = false, (A.libre = 0.4)
    const B = R.ajoute('porte', { x: 65.4, z: 534.2, yaw: 2.2, libre: 0.5 })
    for (const f of [...nageurs].filter((q) => !q.monte && !q.qui).sort((p, q) => d(p.p, B) - d(q.p, B)).slice(0, 2)) f.p.set(B.x, 0, B.z), R.pose(B, f)
    R.ajoute('tonneau', { x: 58.5, z: 541 }), R.ajoute('tonneau', { x: 71, z: 538 }), R.ajoute('tonneau', { x: 60, z: 551 })
    const toit_ = R.ajoute('toit', { x: 66, z: 547.5, yaw: 1 })
    // The duck has found something that does not move by itself.
    const cane = pose(t, canard, { x: 0, y: -50, z: 0 })
    t.props.add({ update() { const c = cos(toit_.yaw), s = sin(toit_.yaw); cane.position?.set(toit_.x - s * 0.95, toit_.y + 0.45, toit_.z - c * 0.95), (cane.rotation.y = toit_.yaw + 0.6) }, clear() {} })
    toit_.coin = true

    const pas = encore ? 9 : 11
    agenda = Array.from({ length: 9 }, (_, i) => [DEBUT + pas * (i + 1), i === 4 && !encore ? lourde : i ? arrive : arriveSud])
    if (encore) agenda.push([DEBUT + 58, lourde])
    agenda.push([DEBUT + 33, passeYahei], [DEBUT + 80, passeOren])
    agenda.sort((p, q) => p[0] - q[0])

    // Sixty socks draw the current, hats follow, two colours meet and make mud.
    for (let i = 0; i < 60; i++) { const a = i * 2.39996, r = mix(4, 17, wave(i * 1.7)); bas.pose(CREUX.x + r * cos(a), CREUX.z + r * sin(a), a, 0) }
    for (let i = 0; i < 13; i++) chapeaux[i] = flotte(t, { x: 70 + 2.6 * (wave(i * 3) - 0.5) + 0.35 * i, z: 543 + 5 * (wave(i * 5) - 0.5), yaw: i }, { poids: 0.05, tour: 0.35 * (wave(i) - 0.5) })
    teinture()
    tk = takeru(t, amis.takeru, { x: 53.5, z: 530.5 })
    amis.takeru.place(56, 531)
    H.d.humeur = 'calme'
    if (encore) { const p = { x: 58, z: 522 }; t.pose(p.x, p.z, cap(p, { x: 56, z: 540 })) }
    else { const p = { x: 59.6, z: 521 }; t.pose(p.x, p.z, cap(p, A)) }
    L.appui = () => !!sur || !!vol || !!corde_
  }

  // The crowd of the wave becomes the one of the lake.
  function partage() {
    const tous = [...(F.cercle ?? []), ...(F.civils ?? [])], places = placesTalus(t, 110)
    F.nageurs = tous.slice(0, 60), (F.talus = tous.slice(60, 170))
    for (const f of tous.slice(170)) b.renvoie(f)
    F.talus.forEach((f, i) => {
      const p = places[i]
      if (!p) return (f.shown = false)
      Object.assign(f, { fin: 0, glisse: null, shown: true, etat: 'garde', solide: true, but: null, regard: null }), b.libre(f)
      f.p.set(p.x, 0, p.z), b.pose(f), (f.p.y = f.gy), (f.yaw = cap(p, { x: 58, z: 520 + 10 * rnd() }))
      decolore(t, f, 0.35)
      if (i % 4 === 1) b.assied(f, { doux: true })
    })
  }
  const S = signes(t)
  function teinture() {
    const c = (n, k = 1) => [((n >> 16) & 255) / 255 * k, ((n >> 8) & 255) / 255 * k, (n & 255) / 255 * k]
    const A = { x: 55, z: 536 }, B = { x: 69, z: 545 }, bleu = S.pose({ kind: 0, ...A, w: 9, d: 7, yaw: 0.4, colour: c(INDIGO), value: 0, force: 0 }), roux = S.pose({ kind: 0, ...B, w: 9, d: 7, yaw: -0.5, colour: c(BRIQUE), value: 0, force: 0 })
    t.props.add({ update() {
      // They turn with everything else, closer and closer, until there is one.
      const k = doux(DEBUT + 4, DEBUT + 60, T), fin = 1 - doux(DEBUT + 62, DEBUT + 95, T), a = 0.034 * (T - DEBUT), r = mix(8.4, 0.6, k)
      for (const [s, u] of [[bleu, PI + 0.4], [roux, 0.4]]) s.move(CREUX.x + r * cos(a + u), CREUX.z + r * sin(a + u)), (s.force = 0.62 * fin * doux(DEBUT, DEBUT + 3, T))
    }, clear() {} })
  }

  // ---- what comes through the breach
  // Whatever comes through the gap goes to where there are the most heads.
  const foyer = (k = 0.6) => { const l = nageurs.filter((f) => f.nage && !f.monte && !f.perdu && !f.sauve), f = l[floor(l.length * rnd())]; return f ? { x: mix(CREUX.x, f.p.x, k), z: min(554, mix(CREUX.z, f.p.z, k)), v: 2.6 } : { ...CREUX, v: 2.6 } }
  const arrive = () => R.ajoute('porte', { x: BRECHE_N.x + 2 * rnd(), z: BRECHE_N.z - 2 * rnd(), guide: PASSE, suite: [foyer()] })
  const arriveSud = () => R.ajoute('porte', { x: 84, z: 549, guide: foyer(0.85) })
  function lourde() {
    // Two people, and what one of them has in his arms.
    gros = R.ajoute('porte', { x: BRECHE_N.x, z: BRECHE_N.z, guide: PASSE, suite: [{ x: 70, z: 538, v: 1.7 }], lourde: 1, garde: false, places: 2 })
    for (const k of ['okatsu', 'magoichi']) { const f = N[k]; f.shown = true, f.p.set(gros.x, 0, gros.z), (f.glisse = null), decolore(t, f, 0.6), R.pose(gros, f) }
    // His arms are busy: he never waves, and never thanks anybody.
    const M = N.magoichi, g = pose(t, brique, { x: 0, y: -50, z: 0 })
    b.joue(M, 'soigne', { fade: 0, tenir: true, vite: 0.6 })
    tenu(t, () => ({ x: M.p.x, y: M.p.y, z: M.p.z, yaw: M.yaw }), g, { h: 0.43, f: 0.55 })
  }
  function passeYahei() { ya = yahei(t, N.yahei, { x: 78, z: 530 }) }
  function passeOren() { eux = dispute(t, { x: 92, z: 560, vers: { x: 24, z: 575 } }) }

  // ---- who swims, who is home, who is gone
  // People who wait on a door for somebody to come wait twenty seconds: then the
  // current has them too, all four.
  function derivent(dt) {
    const bout = repos < 9 ? 20 + 14 * tenace : 20
    for (const o of R.tous) {
      if (!o.gens.length || o.hero || o.garde || o.rame !== undefined || o === gros) { o.attend = 0; continue }
      const k = doux(bout, bout + 12, (o.attend = (o.attend ?? 0) + dt)), c = L.eau.courant(o.x, o.z)
      if (k > 0) o.x += (0.02 * (60 - o.x) - c.x) * 0.9 * k * dt, (o.z += (0.66 - 0.02 * las - c.z) * 0.9 * k * dt)
    }
  }

  function nagent(dt) {
    // Whoever sees somebody busy on the water swims a little better, and better
    // still each time the evening starts again.
    const h = t.hero()
    for (const f of nageurs) {
      if (f.monte) continue
      if (f.sauve) { if (f.nage && !f.but && f.rive) f.but = { ...f.rive, pace: 3 }; continue }
      if (f.perdu) {
        // They found each other in the dark, and hold on, and argue.
        const p = f.grappe
        f.tient = true
        f.p.x += clamp(p.x - f.p.x, -0.9 * dt, 0.9 * dt), (f.p.z += clamp(p.z - f.p.z, -0.9 * dt, 0.9 * dt))
        f.regard = { x: 60, z: 569 }
        continue
      }
      if (!f.nage && f.etat === 'libre') { aTerre(f, null); continue }
      if (!f.nage) continue
      const libre = (q) => q.S.places.length && q.rame === undefined && q.gens.length < (q.places ?? 4), o = (sur && libre(sur) && d(sur, f.p) < 10 ? sur : null) ?? R.proche(f.p, 6.5, libre), las_ = doux(f.part, f.part + 7, T) * (o ? 0.35 : repos < 9 && d(f.p, h) < 13 + 5 * tenace ? max(0.05, 0.5 - 0.14 * tenace) : 1)
      f.but = o ? { x: o.x, z: o.z, pace: 3, stop: 0.5 } : null
      if (las_ > 0) { const c = L.eau.courant(f.p.x, f.p.z), v = 0.63 - 0.03 * las; f.p.x += (0.1 * (60 - f.p.x) * 0.2 - c.x) * 0.9 * las_ * dt, (f.p.z += (v - c.z) * 0.9 * las_ * dt) }
      if (f.p.z > NOIR) f.perdu = true, noir(f)
    }
  }
  function noir(f) {
    const i = perdus++
    f.perdu = true
    f.but = null
    f.grappe = { x: 60 + (0.7 + 0.34 * Math.sqrt(i)) * cos(i * 2.4), z: 569 + (0.7 + 0.34 * Math.sqrt(i)) * sin(i * 2.4) }
    if (perdus === 5 || perdus === 10) { const l = t.pioche('eau.loin', LOIN); if (l) dits(null, l.split(' — '), f) }
  }
  function aTerre(f, o) {
    const p = rives[rang++ % max(1, rives.length)] ?? { x: 34, z: 512 }
    f.sauve = true, (f.monte = null), (f.rive = p)
    f.but = { x: p.x, z: p.z, pace: 2.1, stop: 0.3, yaw: cap(p, { x: 58, z: 530 }) }
    sauves++
    run.sauves = max(run.sauves ?? 0, sauves)
    son.clochette?.(6)
    // Somebody on the bank finds out what to do with his arms.
    const q = F.talus[(sauves * 7) % F.talus.length]
    if (q && q.etat === 'garde') b.joue(q, 'acclame', { fade: 0.2 }), t.apres(1.8, () => q.pose === 'acclame' && b.libre(q))
    if (o === tuto && o) tuto = null
  }
  // Somebody says something from a door: one voice, or two that answer.
  function dits(cle, l, f) {
    if (dit > 0 && cle) return
    const q = cle ? t.pioche('eau.' + cle, l) : null, mots = cle ? q?.split(' — ') : l
    if (!mots) return
    dit = 7
    t.dis(mots.map((m, i) => [i ? 'Une autre voix' : f?.qui ? ROLES[f.qui] : 'Une voix', m]))
  }

  // ---- on foot, on wood, in the air
  const monde = (i) => { const a = vu ? ctx.game?.yaw?.() ?? 0 : 0, x = i.x ?? 0, y = i.y ?? 0; return { x: cos(a) * x - sin(a) * y, z: -sin(a) * x - cos(a) * y, l: hypot(x, y) } }
  const pieds = (o) => ({ x: o.x, y: o.y + o.haut, z: o.z })
  function monteSur(o) {
    const h = t.hero()
    Object.assign(moi, { x: h.x, y: max(h.y ?? 0, eau(h.x, h.z)), z: h.z, yaw: h.yaw ?? moi.yaw, v: 0 })
    vol = { t: 0, dur: 0.3, de: { x: moi.x, y: moi.y, z: moi.z }, cible: o, haut: 0.28 }
    H.d.porte = () => moi
    H.prend(EN_VOL, false), (H.d.marche = false)
  }
  function saute(dir) {
    const o = sur, l = hypot(dir.x, dir.z) || 1, x = dir.x / l, z = dir.z / l, but = cible, arrivee = but ? pieds(but) : { x: moi.x + x * BAIN, y: 0, z: moi.z + z * BAIN }, loin = d(moi, arrivee)
    R.pousse(o, x, z)
    o.hero = false, (o.garde = false), (o.libre = 1)
    R.rame(o, x, z)
    quitte = o, (depuis = 0), (sur = null)
    vol = { t: 0, dur: 0.46 + 0.055 * loin, de: { x: moi.x, y: moi.y, z: moi.z }, cible: but, vers: arrivee, haut: 0.55 + 0.13 * loin }
    moi.yaw = atan2(-x, -z)
    H.d.tient(EN_VOL, { vite: 20 }), H.d.joue([[0, ELAN, 40], [0.09, EN_VOL, 18]], { fin: vol.dur })
    son.bois(0, 1), son.plouf(1, 0.45), t.secoue(0.18)
    t.dust.souffle?.(o.x, o.y + 0.1, o.z, { n: 8, r: 0.9, size: 0.5, colour: 0xe4ece8, force: 1.8, life: 0.7, alpha: 0.5 })
    if (o.gens.length) t.apres(0.7, () => remercie(o))
    if (o === gros) (gros.sauts = (gros.sauts ?? 0) + 1)
  }
  function remercie(o) {
    for (const [i, f] of o.gens.entries()) t.apres(0.25 * i + 0.3 * rnd(), () => { if (f.monte && f !== N.magoichi) b.joue(f, 'merci', { fade: 0.3, tenir: true }) })
    t.apres(3.4, () => { for (const f of o.gens) if (f.monte && f !== N.magoichi) b.joue(f, o.rame === undefined ? 'rendu' : 'pagaie', { fade: 0.4, tenir: true, vite: 0.85 + 0.3 * rnd() }) })
    if (o === gros) return
    if (une('merci')) { const f = o.gens[0]; f.nom = 'Une passagère', (dit = 6), t.crie('Une passagère', 'Merci ! Vous n’êtes pas du bon côté !'), t.apres(3.4, () => (f.nom = null)) }
    else if (rnd() < 0.75) dits('mercis', MERCIS, o.gens[0])
  }
  function voyage(dt) {
    vol.t += dt
    const k = clamp(vol.t / vol.dur), q = vol.cible ? pieds(vol.cible) : { x: vol.vers.x, y: eau(vol.vers.x, vol.vers.z), z: vol.vers.z }
    moi.x = mix(vol.de.x, q.x, k), (moi.z = mix(vol.de.z, q.z, k)), (moi.y = mix(vol.de.y, q.y, k) + 4 * vol.haut * k * (1 - k))
    t.pose(moi.x, moi.z, moi.yaw)
    if (k < 1) return
    const o = vol.cible, court = vol.dur < 0.35
    vol = null
    if (!o) {
      // In the water: it holds, for six seconds.
      H.lache(), son.plouf(0, 0.8), son.semelle?.(1)
      t.dust.souffle?.(moi.x, moi.y + 0.1, moi.z, { n: 12, r: 0.6, size: 0.55, colour: 0xe4ece8, force: 2, life: 0.8, alpha: 0.5 })
      return
    }
    sur = o, (o.hero = true), R.lache(o)
    o.vx += -sin(moi.yaw) * (court ? 0.3 : 0.9), (o.vz += -cos(moi.yaw) * (court ? 0.3 : 0.9))
    R.tape(o, 0.12, 0.3, court ? 0.8 : 1.6), son.bois(0, court ? 0.6 : 1), son.plouf(1, 0.3)
    H.d.joue([[0, RETOMBE, 30, 0.7], [0.22, EQUILIBRE, 10, 0.6]], { fin: 0.7 }), H.d.tient(EQUILIBRE, { vite: 10, mou: 0.6 })
    rive = R.rive(o), (attendu = T)
    if (o.coin && une('coin')) son.canard?.(1, 1)
  }
  let attendu = 0, bien = false, repos = 0
  function chevauche(dt, input) {
    const o = sur, p = pieds(o), i = monde(input), force = o === tuto
    // A stick says where. Without a stick, one jumps where one looks.
    if (i.l > 0.35 && !force) vise = { x: i.x / i.l, z: i.z / i.l }
    else if (force && rive) { const l = max(0.1, d(o, rive)); vise = { x: (o.x - rive.x) / l, z: (o.z - rive.z) / l } }
    else vise = { x: -sin(moi.yaw), z: -cos(moi.yaw) }
    moi.yaw += tour(atan2(-vise.x, -vise.z) - moi.yaw) * (1 - exp(-dt * 9))
    Object.assign(moi, { x: p.x, y: p.y + 0.01, z: p.z, v: 0 })
    H.d.regarde({ x: o.x + vise.x * 6, z: o.z + vise.z * 6, y: moi.y + 0.8 })
    if ((aide -= dt) < 0) aide = 0.2, (rive = R.rive(o)), (bien = o.gens.length > 0 && !!R.rive(o, { x: -vise.x, z: -vise.z }))
    t.pose(moi.x, moi.z, moi.yaw)
    // The nearest thing that floats, in front, within one jump.
    cible = null
    let note = 1e9
    for (const q of R.tous) if (q !== o && q.age > 0.5 && q.rame === undefined) { const l = d(q, moi), k = ((q.x - moi.x) * vise.x + (q.z - moi.z) * vise.z) / (l || 1), n = l * (1.9 - k); if (l < SAUT && l > 1 && k > 0.6 && n < note) note = n, (cible = q) }
    if (input.pressed && T - attendu > 0.25) saute(vise)
  }
  // Six seconds, and five more for whoever does not find anything: then a rope.
  function secours(dt) {
    noie = L.souffle.sous ? noie + dt : 0
    if (noie < 5 || corde_) return
    noie = 0
    // The hole he was standing in closes, and spits him out.
    L.souffle.plein()
    const h = t.hero(), o = R.proche(h, 40, (q) => q !== gros) ?? { x: 58, z: 518 }, p = { x: h.x + (POIRIER.x - 6 - h.x) * 0.25, z: h.z - 7.5 }
    corde_ = { t: 0, o, g: pose(t, filin, { x: 0, y: -50, z: 0 }), p }
    tk.tourne = false, amis.takeru.place(p.x, p.z, cap(p, h))
    Object.assign(moi, { x: h.x, y: eau(h.x, h.z) - 0.68, z: h.z, yaw: cap(h, p), v: 0 })
    H.d.porte = () => moi, H.prend(DRAPEAU, true), (H.d.marche = false)
    son.corde?.(120, 0, 0.7)
    if (une('corde')) t.crie('takeru', 'La corde ! Attrape la corde, pas la botte !')
  }
  function hale(dt) {
    const c = corde_, but = c.o, l = d(moi, but), T_ = amis.takeru
    c.t += dt
    const v = min(6, 1 + c.t * 5)
    if (l > 1.1) moi.x += ((but.x - moi.x) / l) * v * dt, (moi.z += ((but.z - moi.z) / l) * v * dt)
    moi.y = eau(moi.x, moi.z) - 0.68, (moi.yaw = cap(moi, but))
    t.pose(moi.x, moi.z, moi.yaw)
    // He pulls from the other side of whatever is being reached.
    const k = l || 1, q = { x: but.x + ((but.x - moi.x) / k) * 4.5, z: but.z + ((but.z - moi.z) / k) * 4.5 }
    if (c.t < 0.1) T_.place(q.x, q.z, cap(q, moi))
    c.g.tend?.({ x: T_.x, y: T_.y + 1.05, z: T_.z }, { x: moi.x - sin(moi.yaw) * 1.2, y: moi.y + 1, z: moi.z - cos(moi.yaw) * 1.2 })
    if (l > 1.1 && c.t < 9) return
    c.g.retire?.(), (corde_ = null), (tk.tourne = true), L.souffle.plein()
    if (R.tous.includes(but)) monteSur(but)
    else H.lache()
  }
  // Something always floats within nine metres: nobody has to know why.
  function hasards() {
    const h = t.hero()
    for (const o of R.tous) if (o.chance && (o.hero || d(o, h) < 5.5)) o.guide = null, (o.chance = false)
    if (sur || vol || prof(h) < SEC) return
    const o = R.proche(h, 60, (q) => q !== gros && !q.garde && q !== quitte && q.rame === undefined)
    if (o && d(o, h) > 9) (o.guide = { x: h.x, z: h.z, v: 2.1 }), (o.chance = true)
  }

  // ---- signs: where I go, where they go
  const anneau = S.pose({ kind: 1, x: 0, z: 0, w: 1.3, colour: [1, 0.86, 0.5], value: 1, force: 0 }), traine = S.pose({ kind: 2, x: 0, z: 0, w: 3, d: 0.42, colour: [0.8, 0.95, 1], value: 1, force: 0 })
  function montre(dt) {
    const on = !!sur && etape === 'portes', q = 1 - exp(-dt * 10)
    anneau.force += ((on ? 0.8 : 0) - anneau.force) * q, (traine.force += ((on && sur.gens.length ? 0.75 : on ? 0.3 : 0) - traine.force) * q)
    if (!on) return
    const a = cible ?? { x: moi.x + vise.x * BAIN, z: moi.z + vise.z * BAIN }, v = R.ira(sur, vise.x, vise.z)
    anneau.move(a.x, a.z), anneau.colour(cible ? [1, 0.86, 0.5] : [0.75, 0.9, 1])
    // The dashes run the way the door will run; gold when it ends on the bank.
    traine.yaw = atan2(vise.z, -vise.x), traine.move((sur.x + v.x) / 2 - vise.x * 0.6, (sur.z + v.z) / 2 - vise.z * 0.6)
    traine.colour(bien ? [1, 0.82, 0.36] : [0.8, 0.95, 1])
  }

  // ---- what is said while one runs
  function voix(dt) {
    dit -= dt
    const h = t.hero()
    if (tuto && sur === tuto && une('saute')) kaede('Saute ! Pas vers moi ! De l’autre côté !', CHASSE, 3.4)
    if (tuto && T > DEBUT + 26) tuto.garde = false, (tuto.libre = 1), (tuto = null)
    if (une_('takeru', sauves > 0 || T > DEBUT + 22) && T > DEBUT + 9) t.dis([...(ctx.save?.flags?.['liens.takeru.retour'] ? [] : [['takeru', 'Hé, toi !']]), ['takeru', 'Je cours sur l’eau, moi aussi ! Mais avec une botte, je tourne !']])
    if (ya && une_('yahei', d(ya.o, h) < 17 || T > DEBUT + 46)) t.dis([[ROLES.yahei, 'Je flotte ! C’est réglementaire !']])
    if (gros && une_('brique', d(gros, h) < 15 || T > gros.ne + 12)) t.dis([[ROLES.okatsu, 'Lâchez cette brique !'], [ROLES.magoichi, 'Non.'], [ROLES.okatsu, 'Qu’est-ce qu’elle a, cette brique ?'], [ROLES.magoichi, 'Une main.']])
    if (gros?.sauts && !dit_('brique2') && dit_('brique') && une('brique2')) t.apres(0.9, () => t.dis([[ROLES.okatsu, 'On la garde. Poussez plus fort.']]))
    if (eux && une_('oren', d(eux, h) < 34 || T > DEBUT + 92)) t.crie(ROLES.oren, 'Occupez-vous des autres, pardon ! Nous, ça va, on se dispute !')
    if (perdus > 8 && (conseil -= dt) < 0) { conseil = 3.4; const l = t.pioche('eau.conseils', CONSEILS); if (l) t.crie('Une voix, dans le noir', l) }
  }
  const dit_ = (cle) => (run.dits?.['eau.' + cle] ?? 0) > 0
  const une_ = (cle, si) => si && !dit_(cle) && (cle !== 'takeru' || T > DEBUT + 9) && !!une(cle)

  // On foot the legs are the ones of the game: only the place tells.
  const avant = { x: 0, z: 0 }
  const bouge = () => { const h = t.hero(), l = d(h, avant); avant.x = h.x, (avant.z = h.z); return !sur && l > 0.02 }
  function jeu(dt, time, input) {
    T = min(FIN, T + dt), (age += dt), (depuis += dt)
    L.eau.retour(T)
    son.nappe(0.12 + 0.34 * doux(DEBUT, FIN, T), 0.35 + 0.3 * doux(DEBUT, FIN, T))
    while (agenda.length && T >= agenda[0][0]) agenda.shift()[1]()
    if (gros && !gros.ne) gros.ne = T
    repos = input.pressed || hypot(input.x ?? 0, input.y ?? 0) > 0.3 || bouge() ? 0 : repos + dt
    R.update(dt, nageurs)
    nagent(dt), derivent(dt)
    K.vise = t.hero(), voix(dt)
    const h = t.hero()
    if (corde_) hale(dt)
    else if (vol) voyage(dt)
    else if (sur) chevauche(dt, input)
    else {
      const o = R.tous.filter((q) => (q !== quitte || depuis > 1.6) && q.rame === undefined && d(q, h) < q.r * 0.8 + 0.35 && prof(q) > 0.35).sort((p, q) => d(p, h) - d(q, h))[0]
      if (o) monteSur(o)
      hasards()
    }
    if (!sur && !vol && !corde_) secours(dt)
    const sous = L.souffle.update(dt, time, input)
    montre(dt)
    eclabousse(dt)
    run.rentres = RENTRES + sauves
    t.ui.etat.troupe = [{ nom: 'Rentrés', nombre: RENTRES + sauves }, { nom: 'Partis dans le noir', nombre: perdus, valeur: clamp(perdus / PERDUS), bas: perdus >= 9 }]
    t.ui.etat.touche = sur ? { text: cible ? 'Sauter dessus' : 'Sauter' } : null
    if (perdus >= PERDUS) return perdre()
    if (T >= FIN && !vol && !corde_) return finir()
    const p = sur ? null : tuto ?? R.proche(h, 60, (q) => q !== quitte && q.rame === undefined && q.gens.length > 0) ?? R.proche(h, 60, (q) => q.rame === undefined)
    return {
      hold: sous || !!sur || !!vol || !!corde_, meter: clamp(perdus / PERDUS), ...(p ? { target: { name: 'Une porte', x: p.x, z: p.z } } : {}),
      text: tuto ? (sur ? 'Saute vers le large : la porte partira de l’autre côté.' : 'Cours sur l’eau, tu as six secondes de souffle. Monte sur la porte.')
        : L.souffle.sous ? 'Plus de souffle. Trouve quelque chose qui flotte.' : sur ? (sur.gens.length ? 'Tourne le dos à la rive et saute : ils partiront vers elle.' : 'Personne encore. Laisse-les grimper, ou saute plus loin.') : 'Cours sur l’eau jusqu’à une porte chargée de monde.',
    }
  }
  // Arms and feet of people who have never swum with so many others.
  function eclabousse(dt) {
    if ((rit -= dt) > 0) return
    rit = 0.22
    const f = nageurs[floor(nageurs.length * rnd())]
    if (f?.nage && d(f.p, t.hero()) < 26) t.dust.souffle?.(f.p.x, f.p.y + 1.35, f.p.z, { n: 3, r: 0.35, size: 0.34, colour: 0xe4ece8, force: 1.2, life: 0.6, alpha: 0.45 }), son.ploc?.(d(f.p, t.hero()) + 4)
  }

  // ---- fourteen of them, on one rope
  function lacheTout() {
    if (sur) sur.hero = false
    sur = vol = null, corde_?.g.retire?.(), (corde_ = null)
    anneau.force = traine.force = 0, (t.ui.etat.touche = null), (t.ui.etat.troupe = [])
    H.lache()
  }
  function perdre() {
    etape = 'perdu', (age = 0)
    lacheTout()
    const eux_ = nageurs.filter((f) => f.perdu).slice(0, PERDUS), G = { x: 60, z: 566 }, n = eux_.length
    for (const f of eux_) if (f.monte) { const o = f.monte.o; o.gens.splice(o.gens.indexOf(f), 1), (f.monte = null) }
    for (const f of nageurs) if (!eux_.includes(f) && !f.monte && d(f.p, G) < 9) f.p.z -= 11
    for (const o of [...R.tous]) if (d(o, { x: 54, z: 560 }) < 11) R.retire(o)
    eux_.forEach((f, i) => { const r = 0.55 + 0.36 * Math.sqrt(i), a = i * 2.4; f.p.set(G.x + r * cos(a), 0, G.z + r * sin(a)), Object.assign(f, { etat: 'eau', nage: true, sec: false, tient: true, solide: false, but: null, shown: true, regard: { x: G.x + 6 * cos(i * 4), z: G.z + 6 * sin(i * 4) } }), b.pose(f), (f.p.y = eau(f.p.x, f.p.z) - 1.32 * f.scale) })
    const T_ = amis.takeru, texte = 'Quatorze d’un coup. Et ils me donnaient des conseils.'
    tk.tourne = false
    let x0 = 50, hale_ = false
    const cordes = Array.from({ length: n }, () => pose(t, filin, { x: 0, y: -50, z: 0 }))
    t.props.add({ update(dt) {
      if (!hale_) return
      // Takeru first, then fourteen people who all know a better way.
      x0 -= dt * 1.5
      T_.x = x0, (T_.z = 545), (T_.y = eau(x0, 545)), (T_.yaw = PI / 2), T_.va(x0 - 2, 545, 1.5)
      let p = { x: T_.x + 0.2, y: T_.y + 1.16, z: T_.z + 0.12 }
      eux_.forEach((f, i) => {
        const x = x0 + 2.3 + 0.98 * i, z = 545 + 0.25 * sin(i * 1.3 + x0)
        f.p.set(x, eau(x, z) - 1.32 * f.scale + 0.05, z), Object.assign(f, { hx: x, hz: z, yaw: PI / 2 + 0.5 * sin(i * 2 + x0 * 0.8), regard: null, vx: 0, vz: 0 })
        const q = { x: x - 0.05, y: eau(x, z) + 0.07, z: z + 0.18 * (i % 2 ? 1 : -1) }
        cordes[i].tend?.(p, q), (p = q)
      })
    }, clear() {} })
    const h = { x: 46.5, z: 547.2 }
    const c1 = flot(55.4, 1.5, 561), c2 = flot(46.6, 1.35, 549.9)
    t.plan([
      ...(t.essai ? [] : [{ de: c1, vers: flot(G.x, 0.25, G.z), de2: flot(55.8, 1.35, 561.6), fov: 40, s: 4.4, quand: [[0, () => { for (const f of eux_.slice(0, 2)) f.nom = 'Une voix' }]], dit: [[0.3, 'Une voix', 'À gauche !'], [1.3, 'Une voix', 'Ma gauche, ou la vôtre ?'], [2.7, 'Une voix', 'Elles se valent, dans le noir !']] }]),
      { de: c2, vers: flot(50.6, 0.75, 545), de2: flot(43.4, 1.35, 549.7), vers2: flot(46.6, 0.75, 545), fov: 46, s: 5.4, dur: true, quand: [[0, () => { for (const f of eux_) f.nom = null; hale_ = true, (T_.but = null) }], [0.1, () => t.pose(h.x, h.z, cap(h, { x: 47, z: 545 }))]], dit: [[0.7, 'takeru', texte, { mood: 'colère' }]] },
    ], () => { fini = 'perdu' })
    return enchaine()
  }

  // ---- the last door
  function finir() {
    etape = 'fin', (age = 0)
    lacheTout()
    run.sauves = max(run.sauves ?? 0, sauves), (run.rentres = TOUS)
    // Rinô counts what is left at the end of people's legs.
    const r = { x: 34.6, z: 513.4 }
    t.props.delete(amis.rino), amis.rino.clear()
    const Ri = (amis.rino = compagnon(t, 'rino', r.x, r.z, 0)), assis = F.talus.filter((f) => f.etat !== 'eau').slice(4, 7), places = assis.map((_, i) => ({ x: 32.6 + 0.12 * i, z: 511.6 + 1.25 * i }))
    vide(t, r, 1.6), places.forEach((p) => vide(t, p, 1, assis))
    assis.forEach((f, i) => { const p = places[i]; f.p.set(p.x, 0, p.z), b.pose(f), (f.p.y = f.gy), (f.yaw = cap(p, { x: r.x + 1.6, z: r.z - 0.6 })), (f.regard = null), (f.but = null), (f.sec = true), b.assied(f), b.joue(f, 'assis', { fade: 0, tenir: true }) })
    Ri.place(r.x + 0.9, 512.2, cap({ x: r.x + 0.9, z: 512.2 }, places[1]))
    const c = [34.2, 1.45, 515.5]
    ecarte(t, { x: c[0], z: c[2] }, { x: 34.6, z: 512 }, 1.3, assis)
    // The picture to keep: him, standing in the middle of a lake, and four people
    // who go away on their knees, saying thank you.
    const P = R.ajoute('porte', { x: 54.6, z: 541.8, yaw: 0.75, garde: true, libre: 0 }), h = { x: 58.4, z: 547.2 }
    let part = false
    const quatre = () => {
      const libres = nageurs.filter((f) => !f.perdu && !f.monte && !f.qui).sort((p, q) => (q.sauve ? 1 : 0) - (p.sauve ? 1 : 0)).slice(0, 4)
      for (const o of [...R.tous]) if (o !== P && (d(o, h) < 7 || d(o, P) < 6 || d(o, { x: 50, z: 535 }) < 7)) R.retire(o)
      for (const f of nageurs) if (!f.monte && !libres.includes(f) && d(f.p, { x: 55, z: 541 }) < 12) f.shown = false
      for (const f of libres) f.shown = true, R.pose(P, f), b.joue(f, 'merci', { fade: 0, vite: 0.8 + 0.3 * rnd(), tenir: true })
      tk.tourne = false, amis.takeru.place(30, 512)
      Object.assign(moi, { ...h, y: eau(h.x, h.z), yaw: cap(h, P), v: 0 })
      t.pose(h.x, h.z, moi.yaw), (part = true)
      if (vu) { H.d.porte = () => ({ ...moi, y: eau(h.x, h.z) }), H.prend(DEBOUT, true), H.d.regarde({ x: P.x, z: P.z }) }
    }
    t.props.add({ update(dt) { if (part) P.vx = -1, (P.vz = -0.9), R.update(dt, []) } , clear() {} })
    t.plan([
      { de: c, vers: [34.3, 0.8, 511.9], de2: [34.7, 1.3, 515], fov: 43, s: 8.6, dit: [[0.5, 'rino', 'Montrez vos mains. Les deux. Vos pieds. Gauche, gauche, gauche.'], [5, 'rino', 'Vous êtes trois à avoir sauvé la gauche.']] },
      { de: flot(61.7, 1.9, 549.9), vers: flot(55.2, 1.1, 542.4), de2: flot(62.9, 3.5, 550.3), vers2: flot(54, 1, 541), fov: 46, s: 7.6, quand: [[0, quatre], [3.2, () => { H.d.joue([[0, AU_REVOIR, 8]], { fin: 2.6 }) }]] },
    ], () => { fini = true })
    return enchaine()
  }

  if (encore) versLeLarge()
  function etape_(dt, time, input) {
    garde = sortie.view ?? garde
    if (fini === 'perdu') return { hold: true, view: garde, failed: 'Quatorze d’un coup. Et ils me donnaient des conseils.' }
    if (fini) return { done: true, hold: true, view: garde }
    if (V) {
      const o = V.update(dt, time, input)
      if (V.fini) { versLeLarge(); return { hold: true, view: garde } }
      if (t.film) return enchaine()
      return o ?? { hold: true, view: garde }
    }
    if (t.film) { L.eau.retour(T); return enchaine() }
    return jeu(dt, time, input)
  }
  return {
    get etat() {
      return {
        jeu: 'eau', etape: V ? V.etape : etape, vague: !!V && (V.etape === 'attend' || V.etape === 'dessous'), T: V ? V.T : T, niveau: L.eau.etat.niveau, sauves, perdus, prise: V?.vise ?? '',
        sur: sur ? { x: sur.x, z: sur.z, gens: sur.gens.length, sorte: sur.sorte, donnee: sur === tuto, depuis: T - attendu, lourde: !!sur.lourde } : null, rive, R,
        portes: R ? R.tous.filter((o) => (o !== quitte || depuis > 1.8) && o.rame === undefined).map((o) => ({ x: o.x, z: o.z, gens: o.gens.length, sorte: o.sorte, donnee: o === tuto })) : [], nageurs: nageurs.filter((f) => f.nage && !f.monte && !f.sauve && !f.perdu).map((f) => ({ x: f.p.x, z: f.p.z })),
      }
    },
    update: (dt, time, input) => (sortie = etape_(dt, time, input)),
    watch() {},
    clear() { H.lache() },
  }
})
