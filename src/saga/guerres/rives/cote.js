import { Group } from 'three'
import { Batch, CLOTH, TAU, V, array, tint } from '../../../geo.js'
import { acte } from '../theatre.js'
import { compagnon } from '../compagnon.js'
import { PARURES } from '../armee/attirail.js'
import { caillou, marmite, panier } from '../armee/cuisine.js'
import { double } from '../double.js'
import { CORPS } from './gens.js'
import { haricots } from './marmite.js'
import { BANDE, LANCE, SUIT, VISE } from './poses.js'
import { EAU, EST, NORD, OUEST, SUD, armee, bateau, haut, lueur, nous, riviere } from './lieu.js'

// 1. Aim beside. Boats cross in the dark, and all we have is what children
// sorted by size: "the small ones are for aiming beside".
const { sin, cos, abs, hypot, min, max, exp, PI, atan2 } = Math
const MAIN = { x: 60.1, z: 24, y: 1.06 + 1.02 }
const BONDS = [6.4, 11.4, 15.9, 19.9, 23.5, 26.7] // metres, where a stone touches the water
// [seconds, x, crew, what sets it apart]
const VAGUES = [
  { besoin: 3, suite: [[0, 77, 3, 'lente'], [15, 80, 3]] },
  { besoin: 3, suite: [[0, 76.4, 3], [7, 82, 4, 'chapeau'], [15, 78, 3]] },
  { besoin: 2, suite: [[0, 82, 3], [6, 76.6, 4], [12, 80, 3], [18, 77.6, 4, 'archer']] },
]
const DEBIT = 0.41 // metres a second, across
// Where a boat that went home is tied, bow against the quay: never in the way of the next.
const PLACES = [72.4, 86.6, 69.9, 89.1, 67.4, 91.6, 64.9, 94.1, 62.4]
const DEPART = 18.1, AMARRE = 19.75, ARRIVEE = 28.4
const sac = (parent, celMat) => {
  const b = new Batch(), g = new Group()
  b.lathe(0, 0, 0, [[0, 0.09], [0.03, 0.15], [0.12, 0.17], [0.22, 0.13], [0.27, 0.06], [0.3, 0.05], [0.33, 0.085]], (i, j) => tint(0xb59b6a, 0.84 + 0.2 * abs(sin(i * 2.1 + j))), CLOTH, 16)
  b.pipe(array(13, (i) => V(0.06 * cos((i * TAU) / 12), 0.285, 0.06 * sin((i * TAU) / 12))), 0.011, 0x7a4a2c, CLOTH, 6)
  b.mesh(g, celMat)
  parent?.add(g)
  return g
}

export default acte({ heure: 2, sur: 'Neuf heures et demie · canard : présent', nom: 'Viser à côté', gens: [CORPS.archer] }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard, essai = t.essai, celMat = ctx.game?.celMat, vu = t.vu
  const depart = min(2, run.coteVague ?? 0), flags = ctx.save?.flags ?? {}
  t.pose(MAIN.x, MAIN.z, EST)
  t.brise(0.5, 0.4, 0.6)
  const { M, canard } = riviere(t, { canard: [77, 29.8] })
  canard.mange = false
  let etape = 'film', vague = depart, age = 0, arme = 0, vise = 0, cooldown = 0, quai = 0, jets = 0, fini = 0, duree = 0
  const boats = [], jet = [], choses = new Group(), flottants = []

  // ---- the banks
  // Eleven lanterns. Behind each of them there are three that nobody lit.
  const nord = armee(t, 0, { n: 44, lumiere: 1, kit: 'lanterne' })
  const caches = nord.filter((f, i) => i % 4 !== 1)
  for (const f of caches) f.eteint = true
  const notres = nous(t, [[70.4, 31.6, NORD, 'baton'], [71.6, 32.3, NORD, 'libre'], [73.2, 31.8, NORD, 'lance'], [74.6, 32.4, NORD, 'libre'], [69.2, 32.4, NORD, 'porte'], [75.8, 31.7, NORD, 'baton'], [55, 31.6, NORD, 'lance'], [57.4, 32.4, NORD, 'baton']])
  ;[[63.5, 29.8, 0.07], [68.6, 29.9, -0.05], [73.7, 29.8, 0.06]].forEach(([x, z, d], i) => bateau(t, M, { x, z, yaw: OUEST + d, seed: 3 + i, table: true, teinte: 0x3a4a78, camp: 2 }))
  const heita = compagnon(t, 'heita', 58.4, 27.4, EST), rino = compagnon(t, 'rino', 57.2, 29.8, EST)
  compagnon(t, 'gorobei', 57.6, 30.9, NORD)
  const hero = double(t, 'hero', MAIN.x - 0.35, MAIN.z, EST), takeru = double(t, 'takeru', 55.6, 14.8, SUD)
  let pierre = null
  if (vu) {
    ctx.root.add(choses)
    const y = t.sol(MAIN.x, MAIN.z)
    ;[[0.034, ['les petites, c’est', 'pour viser à côté'], 25.25], [0.058, ['les moyennes, c’est', 'pour que ça tienne'], 25.85], [0.1, ['les grosses, on n’a', 'pas pu les porter'], 26.5]].forEach(([r, mot, z], i) => {
      const p = panier(choses, celMat, { r, mot, seed: 2 + i })
      p.position.set(MAIN.x - 0.15, y, z)
      p.rotation.y = -PI / 2 - 0.2 + 0.2 * i
    })
    const m = marmite(choses, celMat)
    m.position.set(56.7, t.sol(56.7, 30.6), 30.6)
    pierre = caillou(null, celMat, { seed: 4 })
    hero.objet('d', pierre, { p: [0, -0.1, -0.02] })
  }
  const trait = t.marque({ kind: 2, x: MAIN.x + 8, z: MAIN.z, w: 6, d: 0.16, colour: [0.8, 0.95, 1], value: 1, force: 0 })
  const croissant = t.marque({ kind: 1, x: 77, z: 20, y: EAU, w: 1.05, colour: [1, 0.95, 0.72], value: 0.5, force: 0 })
  const ronds = BONDS.map(() => t.marque({ kind: 1, x: MAIN.x + 8, z: MAIN.z, y: EAU, w: 0.75, colour: [0.8, 0.95, 1], value: 1, force: 0 }))

  // A boat between the lantern and us puts its reflection out. That is how one
  // finds the boats: by what is missing.
  const clair = M.extra, oeil = { x: 57.4, z: 25.3 }
  M.extra = (met) => clair((x, y, z, force, teinte) => {
    let k = 1
    for (const o of boats) if (o.b.vu) {
      const dx = x - oeil.x, dz = z - oeil.z, l = hypot(dx, dz), s = ((o.b.x - oeil.x) * dx + (o.b.z - oeil.z) * dz) / l
      if (s > 2 && s < l) k *= 1 - 0.9 * max(0, 1 - max(0, abs(((o.b.x - oeil.x) * dz - (o.b.z - oeil.z) * dx) / l) - 1.6) / 0.8)
    }
    met(x, y, z, force * k, teinte)
  })

  function lancer(i) {
    const [, x, n, mot] = VAGUES[vague].suite[i]
    // It leaves the quay sideways, then turns its nose to us.
    const o = bateau(t, M, { x, z: DEPART, yaw: SUD + 1.35, seed: 7 * vague + i + 1, table: false, teinte: [0x4a4038, 0x5a4a3c, 0x3f4a48][i % 3], equipage: n, camp: 0, avec: mot === 'archer' ? 'archer' : null })
    const me = { b: o, mot, coups: 0, etat: 'va', vite: mot === 'lente' ? 0.5 : 1, besoin: VAGUES[vague].besoin, dit: 0, rame: rnd(), n: i, cap: SUD + 0.35 }
    for (const g of o.gens) if (g.f.kit === 'rame') g.f.tenue = 'godille'
    boats.push(me)
    return me
  }
  // Metres from the planks: 0 on the hull. `devant` is what the crew can see.
  function ecart(o, x, z) {
    const c = cos(o.yaw), s = sin(o.yaw), dx = x - o.x, dz = z - o.z, side = c * dx - s * dz, along = -s * dx - c * dz
    const u = max(-2.3, min(2.3, along)), w = 0.62 * (1 - 0.6 * max(0, abs(u) / 2.4) ** 3)
    return { d: max(0, hypot(along - u, max(0, abs(side) - w))), devant: along > 1.4 }
  }
  // What is said on a boat, at night, between people who row badly.
  const FACHES = [
    [['Une barque', 'Qui jette des cailloux ? On fait la guerre, ici !', { mood: 'colère' }]],
    [['Une barque', 'Il y a un trou ! — C’est la fenêtre. — Une barque n’a pas de fenêtre ! — Maintenant, si.', { mood: 'peur' }]],
    [['Une barque', 'On m’a visé ! — Mais non. Toi, on te raterait exprès.', { mood: 'colère' }]],
  ]
  const FROLES = [
    [['Une barque', 'Il a fait combien de ricochets ?'], ['La même barque', 'Cinq.'], ['La même barque', 'Ah oui. Quand même.']],
    [['Une barque', 'Rame ! — Je rame ! — Rame du même côté que moi !', { mood: 'colère' }]],
    [['Une barque', 'C’était un poisson ? — Un poisson pressé.', { mood: 'doute' }]],
    [['Une barque', 'Baisse la tête. — Je suis baissé. — Alors baisse la mienne.', { mood: 'peur' }]],
  ]
  const PARTIS = [
    [['Une barque', 'On rentre dire qu’on a rencontré l’ennemi. — Combien ? — Trois paniers.']],
    [['Une barque', 'Tu diras que c’est le courant. — Il va dans l’autre sens. — Tu diras qu’il a changé d’avis.', { mood: 'ruse' }]],
    [['Une barque', 'Mon fils fait six rebonds. — Alors recrute-le. — Il a sept ans. — Alors rentre le lui dire.']],
    [['Une barque', 'Je n’étais pas d’accord pour l’eau, moi. J’avais dit à pied.', { mood: 'colère' }]],
  ]
  function rebond(j, x, z, i) {
    const d = hypot(x - MAIN.x, z - MAIN.z)
    M.rond(x, z, 1.25)
    M.lumiere?.({ x, y: EAU + 0.5, z, force: 0.8, teinte: [0.8, 0.92, 1], suit: 1.2 })
    lueur(t, x, EAU + 0.7, z, 0.9, 1.2)
    t.son.ricochet(i, d)
    t.dust.souffle(x, EAU + 0.04, z, { n: 5, r: 0.12, size: 0.34, colour: 0xe4f0f2, force: 1.6, life: 0.55, alpha: 0.6 })
    for (const o of boats) {
      if (o.etat !== 'va') continue
      const e = ecart(o.b, x, z)
      if (e.d < 0.42) touche(o, j)
      else if (e.d < 1.95 && !j.fait.has(o)) j.fait.add(o), frole(o, e)
    }
    if (canard.vu && hypot(x - canard.x, z - canard.z) < 3) canard.regarde({ x, z })
  }
  function parle(cle, list) {
    if (t.parle) return
    const l = t.pioche(cle, list)
    if (l) t.dis(l)
  }
  function touche(o, j) {
    t.son.toc(hypot(o.b.x - MAIN.x, o.b.z - MAIN.z) * 0.4)
    t.dust.copeaux(j.x, EAU + 0.3, j.z, { n: 5, force: 2 })
    o.b.secoue(0.7)
    o.vite *= 1.25
    j.mort = true
    run.touchees = (run.touchees ?? 0) + 1
    parle('faches', FACHES)
  }
  function frole(o, e) {
    o.coups += e.devant ? 1.5 : 1
    run.frolees = (run.frolees ?? 0) + 1
    o.b.secoue((rnd() < 0.5 ? 1 : -1) * 1.9)
    for (const g of o.b.gens) if (g.f.kit !== 'rame') b.joue(g.f, 'couvert', { fade: 0.08 })
    t.son.plouf(12, 0.35)
    if (!run.rateDit) (run.rateDit = 1), t.dis([['takeru', 'Raté !'], ['hero', 'Non !'], ['takeru', 'C’est tombé à côté !'], ['hero', 'C’est écrit sur le panier !']])
    else if (o.coups < o.besoin && run.frolees % 3 === 0) parle('froles', FROLES)
    // Close enough to feel the wind of it, and the hat goes.
    if (o.mot === 'chapeau' && e.d < 0.95) return chapeau(o)
    if (o.coups >= o.besoin) demi(o)
  }
  function chapeau(o) {
    const f = o.b.gens[2]?.f
    run.chapeaux = (run.chapeaux ?? 0) + 1
    if (f && t.army.enlist) {
      f.gear &= ~(1 << PARURES.chapeau)
      const h = t.army.enlist({ body: f.body, x: f.p.x, y: f.p.y, z: f.p.z, yaw: f.yaw, gear: 1 << PARURES.chapeau, geste: 'regarde' })
      flottants.push({ h, t: 0, y: f.p.y, x: f.p.x, z: f.p.z })
    }
    t.crie('Une barque', 'Demi-tour ! C’est le chapeau de mon père !', { mood: 'peur' })
    demi(o)
  }
  function demi(o) {
    o.etat = 'demi'
    o.t = 0
    const libres = PLACES.filter((x) => !boats.some((q) => q.place === x))
    o.place = libres.sort((p, q) => abs(p - o.b.x) - abs(q - o.b.x))[0] ?? o.b.x
    if (!run.coteDit) (run.coteDit = 1), t.dis([['takeru', 'Ah. Vous visez très bien à côté.', { mood: 'joie' }]])
    else parle('partis', PARTIS)
  }

  // ---- the story
  function commence(i) {
    vague = run.coteVague = i
    etape = 'jeu'
    age = 0
    suite = VAGUES[i].suite.map((s, n) => ({ a: 2 + s[0], n }))
    // A second fall takes one boat away.
    if (essai > 1) suite.splice(1, 1)
    t.lentille()
    t.foule(0.12)
  }
  let suite = []
  const noue = flags['coeur.banc'] === 'manche', echarpe = flags['coeur.phrase'] === 'echarpe'
  const FILM0 = [
    { de: [58, 1.75, 27], vers: [92, 0.5, 21], de2: [59.6, 1.7, 26.9], fov: 44, s: 9.4, dur: true, dit: [[0.6, 'heita', 'Neuf heures et demie. Une lune, deux ninjas, trois paniers de cailloux. Et un canard. Je l’inscris. Nom : en attente.']] },
    { de: [57.6, 1.62, 17.4], vers: [55.7, 1.38, 14.9], de2: [57.2, 1.6, 17], fov: 38, s: 3.4, quand: [[0, () => { hero.place(56.2, 29.6, NORD), takeru.humeur = 'joie' }]], dit: [[0.3, 'takeru', 'Bonsoir ! Vous êtes au bon bout ?', { mood: 'joie' }]] },
    { de: [54.7, 1.8, 31.3], vers: [55.9, 1.2, 22], de2: [54.8, 1.75, 31], fov: 40, s: 6, dit: [[0.3, 'hero', 'Ça dépend ! C’est lequel ?'], [3, 'takeru', 'Celui où je ne suis pas !']] },
    ...(noue || echarpe ? [{ de: [56.9, 1.5, 16.7], vers: [55.6, 1.25, 14.8], de2: [56.7, 1.48, 16.4], fov: 38, s: noue ? 6.6 : 5.6, dit: [[0.3, 'takeru', noue ? 'Votre nœud tient toujours ! Celui de gauche ! L’autre, c’est moi qui l’ai fait !' : 'Gardez l’écharpe ! La nuit va être longue, et elle vous va !', { mood: 'joie' }]] }] : []),
    { de: [58.9, 1.55, 28.9], vers: [56.9, 1, 30.4], de2: [58.7, 1.5, 29.1], fov: 40, s: 11.8, quand: [[0, () => { hero.place(56.3, 29.9, EST) }]], dit: [[0.3, 'gorobei', 'Haricots rouges, quarante portions. Je veux revoir la marmite. Les gens aussi, si possible.', { mood: 'colère' }], [7.2, 'rino', 'Le bandage. Il est dans la poche ? Bien. Qu’il s’y ennuie.', { mood: 'peur' }]] },
    { de: [59.6, 1.75, 25.4], vers: [79, 0.4, 17.4], de2: [60, 1.7, 25.2], fov: 40, s: 5.6, quand: [[0, () => { hero.place(MAIN.x - 0.35, MAIN.z, EST), hero.tient(VISE, { sec: true }); vague = 0; const o = lancer(0); o.b.x = 77; montre = o }]], dit: [[0.7, 'takeru', 'Dites ! Il y a une lanterne qui vient de s’éteindre ! Dans l’eau !', { mood: 'doute' }]] },
    { de: [61.2, 3.3, 26.4], vers: [58.8, 1.4, 27.1], de2: [61, 3.3, 26.5], fov: 38, s: 4.6, dit: [[0.3, 'heita', 'Une barque sans lumière ? C’est interdit. Enfin, je crois.', { mood: 'peur' }]] },
  ]
  let montre = null
  hero.tient(VISE)
  if (depart || essai) t.plan([{ de: [57, 2.6, 26], vers: [72, 0, 22.5], fov: 46, s: 1.8, dit: ((l) => (l ? [[0.2, 'takeru', l]] : []))(t.pioche('cote.reprise', ['Ils en remettent ! Ils ont l’air vexés !', 'Encore eux ! Les mêmes, mais mouillés !', 'Vous n’avez plus de petites ? Prenez les moyennes !'])) }], () => commence(depart))
  else t.plan(FILM0, () => {
    commence(0)
    // The boat of the film is the first boat.
    if (montre) suite.shift()
  })

  function bascule() {
    etape = 'film'
    const o = boats.find((o) => o.mot === 'archer') ?? boats.at(-1), S = vu ? sac(ctx.root, celMat) : null, graines = haricots(t, M, { n: 70 })
    for (const m of [trait, croissant, ...ronds]) m.force = 0
    // Broadside, away from the others, and his face to the open water.
    Object.assign(o.b, { x: 78.6, z: 21.4, yaw: NORD - 1.15, vx: 0, vz: 0, vu: true })
    o.etat = 'pose'
    const lui = o.b.gens[2], main = lui?.f, X = 80.15, Z = 22.05
    if (lui) lui.tour = SUD - o.b.yaw, lui.cote = 0.16
    // Off the rail, one turn in the air, and it opens as it lands.
    const sacs = { q: -1, update(dt) {
      if (S) S.visible = sacs.q >= 0 && sacs.q < 1.6
      if (sacs.q < 0) return
      const avant = sacs.q, q = (sacs.q += dt / 0.8), a = min(1, q), fond = max(0, q - 1)
      S?.position.set(X - 0.32 * (1 - a), EAU + (0.42 + 0.75 * a) * (1 - a) - 0.12 * a - 0.7 * fond, Z - 0.6 * (1 - a))
      S?.rotation.set(1.9 * a, 0.4, 0.9 * a)
      if (avant < 1 && q >= 1) t.son.plouf(4, 0.8), M.rond(X, Z, 1.4), t.dust.souffle(X, EAU + 0.05, Z, { n: 9, r: 0.3, size: 0.4, colour: 0xe4f0f2, force: 1.8, life: 0.6, alpha: 0.55 }), graines.lance(X, EAU + 0.12, Z, { vx: -0.35, vz: 0.5, haut: 0.34, large: 0.62, n: 64 })
    }, clear() { S?.removeFromParent(), S?.traverse((m) => m.geometry?.dispose()) } }
    // Somebody is very interested.
    const faim = { on: false, repos: 0, update(dt) {
      if (!faim.on || (faim.repos -= dt) > 0) return
      const g = graines.proche(canard.x - 0.16 * sin(canard.yaw), canard.z - 0.16 * cos(canard.yaw), 6)
      if (!g) return
      canard.va(g.x + 0.1, g.z + 0.1)
      if (hypot(g.x - canard.x, g.z - canard.z) < 0.42) graines.mange(g), (faim.repos = 0.35), M.rond(g.x, g.z, 0.22), t.son.ploc?.(3)
    }, clear() {} }
    t.props.add(graines), t.props.add(sacs), t.props.add(faim)
    t.plan([
      { de: [81.4, 0.62, 25.3], vers: [79.8, 0.98, 21.3], de2: [81.2, 0.56, 25], fov: 40, s: 11.8, quand: [[0.5, () => { sacs.q = 0, o.b.secoue(1.6) }], [0.9, () => main && b.joue(main, 'tend', { fade: 0.15 })], [3.8, () => main && b.joue(main, 'repeche', { fade: 0.25 })]], dit: [[1.1, 'Un archer', 'Mon sac !', { mood: 'peur' }], [2.7, 'Une voix', 'Laisse.'], [4.1, 'Un archer', 'Il y a tout, dedans !', { mood: 'peur' }], [6.4, 'Une voix', 'Il y a des haricots, dedans.'], [9.3, 'Un archer', 'C’est ce que je dis !', { mood: 'peine' }]] },
      { de: [76.7, 0.36, 25.2], vers: [79.3, 0.1, 22.9], de2: [77.1, 0.32, 24.9], fov: 34, s: 5.6, quand: [[0, () => { canard.x = 78.2, canard.z = 23.4, canard.yaw = EST + 0.5, canard.va(79.4, 22.9), (canard.mange = true), (faim.on = true) }], [3.6, () => canard.crie(0.8)]] },
      { de: [63.1, 3.15, 23.1], vers: [59.8, 1.34, 23.12], de2: [62.8, 3.15, 23.1], fov: 36, s: 6.2, quand: [[0, () => { hero.place(59.8, 23.68, EST), hero.tient(SUIT, { sec: true }), takeru.place(59.85, 22.6, EST) }], [2.6, () => takeru.regarde({ x: hero.x, z: hero.z })]], dit: [[0.4, 'takeru', 'C’est à vous, ce canard ?', { mood: 'doute' }], [3.3, 'hero', 'À personne, je crois.']] },
      { de: [77.2, 0.34, 23.3], vers: [79.6, 0.08, 22.7], fov: 32, s: 3.8, dit: [[0.4, 'takeru', 'Il a l’air d’avoir rendez-vous.']], quand: [[0, () => takeru.regarde(null)]] },
      { de: [61.5, 1.95, 22.8], vers: [69, 1.5, 15.6], de2: [61.5, 1.6, 21.2], fov: 43, fov2: 38, s: 7.4, quand: [[0.8, () => { t.foule(0.5); caches.forEach((f, i) => t.apres(0.5 + 0.075 * i, () => { f.eteint = false; if (i % 6 === 0) t.son.toc(16) })) }], [3.4, () => t.son.cor(98, 3, 0.2)]], dit: [[0.2, 'heita', 'Onze lanternes. J’avais écrit onze.'], [3.7, 'heita', 'Derrière chacune, il y en avait trois.', { mood: 'peur' }]] },
    ], () => (etape = 'fini'))
  }

  return {
    get etat() { return { etape, vague, age, boats, vise, arme, quai, BONDS, MAIN, jets, DEBIT, libre: cooldown <= 0 } },
    update(dt, time, input) {
      if (etape === 'fini') return { done: true }
      // Boats live during the films too.
      for (const o of [...boats]) {
        const B = o.b
        const rame = (o.rame -= dt * o.vite) < 0
        if (rame) (o.rame = 1.15), o.etat !== 'pose' && t.son.rame(hypot(B.x - MAIN.x, B.z - MAIN.z)), M.rond(B.lieu(1.1, -0.5).x, B.lieu(1.1, -0.5).z, 0.35)
        const elan = 0.7 + 0.6 * exp(-3 * (1.15 - o.rame))
        if (o.etat === 'va') {
          B.vz = DEBIT * o.vite * elan, B.vx = 0
          B.yaw += (SUD + 0.35 + 0.04 * sin(time + o.n) - B.yaw) * (1 - exp(-dt * 0.6))
          if (B.z > ARRIVEE) {
            o.etat = 'quai'
            B.vx = B.vz = 0
            quai++
            if (hypot(canard.x - B.x, canard.z - B.z) < 3.4) canard.va(canard.x + (canard.x < B.x ? -2.6 : 2.6), 28.6)
            run.quai = (run.quai ?? 0) + 1
            t.son.bois(18, 1)
            t.crie('Une barque', t.pioche('quai', ['Pardon, monsieur. Le front, c’est à gauche ?', 'On est arrivés ! On fait quoi, maintenant ?', 'C’est ici, la guerre ? On nous a dit : après le ponton.', 'On vous rend la barque ? — Non, garde-la. Je ne remonte pas là-dedans.']) ?? 'Terre !')
          }
        } else if (o.etat === 'demi') {
          o.t += dt
          // Along the open water first, then straight in between two others.
          const dx = o.place - B.x, loin = abs(dx) > 0.5, dz = (loin ? max(23.8, min(25.4, B.z)) : AMARRE) - B.z
          const reste = ((a) => atan2(sin(a), cos(a)))((loin ? atan2(-dx, -dz) : 0.1 * sin(o.n * 3)) - B.yaw), v = min(1, o.t / 2.2) * elan * max(0, cos(reste))
          B.yaw += reste * (1 - exp(-dt * 1.3))
          B.vx = loin ? -sin(B.yaw) * v : dx * 0.8, B.vz = loin ? -cos(B.yaw) * v : max(-0.95, min(0.95, dz)) * v
          if (!loin && dz > -0.06) B.vz = B.vx = 0, (o.etat = 'parti')
        }
      }
      for (const f of flottants) {
        f.t += dt
        const q = min(1, f.t / 1.4)
        f.x -= 0.8 * dt * q, f.z += 0.5 * dt * (1 - q)
        f.h.p.set(f.x + 0.9 * q, f.y + 0.7 * sin(q * PI) * (1 - q) - 1.62 * q * q, f.z)
        f.h.yaw += dt * (6 * (1 - q) + 0.4)
        if (q >= 1 && !f.dit) (f.dit = 1), M.rond(f.x + 0.9, f.z, 0.8)
      }
      // The stone in flight: short flat arcs, one after the other.
      for (const j of [...jet]) {
        j.t += dt
        const a = j.i ? BONDS[j.i - 1] : 0.3, c = BONDS[j.i], T = (c - a) / 15, q = min(1, j.t / T), r = a + (c - a) * q
        j.x = MAIN.x + j.cx * r, j.z = MAIN.z + j.cz * r
        const y = j.i ? EAU + 0.05 + 0.52 * 0.86 ** j.i * 4 * q * (1 - q) : MAIN.y + (EAU + 0.03 - MAIN.y) * q ** 1.7
        j.g?.position.set(j.x, y, j.z)
        j.g && (j.g.rotation.y += dt * 40)
        if (j.i) for (const o of boats) if (!j.mort && o.etat === 'va' && q > 0.05 && q < 0.95 && ecart(o.b, j.x, j.z).d < 0.05) touche(o, j)
        if (q >= 1) {
          rebond(j, j.x, j.z, j.i)
          j.i++, (j.t = 0)
          if (j.i >= j.n) (j.mort = true), t.son.plouf(BONDS[j.n - 1], 0.2)
        }
        if (j.mort) jet.splice(jet.indexOf(j), 1), j.g?.removeFromParent(), j.g?.traverse((m) => m.geometry?.dispose())
      }
      if (etape !== 'jeu') return { hold: true }

      age += dt
      for (const s of [...suite]) if (age >= s.a) suite.splice(suite.indexOf(s), 1), lancer(s.n)
      cooldown = max(0, cooldown - dt)
      const lent = arme > 0 ? 0.55 : 1
      vise = max(-34, min(34, vise + (input.x ?? 0) * 34 * lent * dt))
      hero.tourne(EST - (vise * PI) / 180)
      const pret = cooldown <= 0
      if (pret && input.held) {
        if (arme === 0) hero.tient(BANDE, { vite: 9 }), t.son.gravier(0.12)
        const avant = Math.floor(arme * 5)
        arme = min(1, arme + dt / 0.95)
        if (Math.floor(arme * 5) > avant) t.son.toc(6)
      }
      // Kept at full stretch, the arm shakes and the stone goes by itself.
      const part = arme > 0 && (!input.held || (duree += dt) > 3.4)
      if (arme === 0) duree = 0
      if (part) {
        const a = (vise * PI) / 180, n = 1 + Math.min(5, Math.floor(arme * 5 + 0.02))
        hero.joue([[0, LANCE, 34, 0.72], [0.22, SUIT, 12, 0.85]], { fin: 0.62, puis: () => pierre && (pierre.visible = true) })
        hero.tient(VISE)
        if (pierre) pierre.visible = false
        t.apres(0.07, () => {
          const g = vu ? caillou(ctx.root, celMat, { seed: jets % 5 }) : null
          jet.push({ g, n, i: 0, t: 0, cx: cos(a), cz: sin(a), x: MAIN.x, z: MAIN.z, fait: new Set() })
        })
        t.son.souffle(0.25, 0.25)
        jets++
        arme = duree = 0
        cooldown = 0.75
      }
      // What the arm would do, drawn on the water before it does it.
      const a = (vise * PI) / 180, n = arme > 0 ? 1 + Math.min(5, Math.floor(arme * 5 + 0.02)) : 6, L = BONDS[n - 1], k = arme > 0 ? 1 : 0.34
      Object.assign(trait, { x: MAIN.x + cos(a) * (1.6 + L) / 2, z: MAIN.z + sin(a) * (1.6 + L) / 2, w: (L - 1.6) / 2, yaw: -a, dirty: true })
      trait.force = pret ? 0.42 * k : 0.05
      ronds.forEach((m, i) => { m.move(MAIN.x + cos(a) * BONDS[i], MAIN.z + sin(a) * BONDS[i], EAU), (m.force = pret && i < n ? (i === n - 1 && arme > 0 ? 0.95 : 0.5 * k) : 0) })

      const vifs = boats.filter((o) => o.etat === 'va')
      if (vague === 1 && age > 20 && !run.poli && !t.parle) (run.poli = 1), t.dis([['takeru', 'Vous voulez qu’on échange ? De ce côté, la vue est très bien !'], ['hero', 'Il y a quoi, à voir ?'], ['takeru', 'Vous !', { mood: 'joie' }]])
      if (quai >= 3) return { failed: 'Trois barques à quai. Ils ont demandé leur chemin à Heita. Heita l’a donné.' }
      if (!suite.length && !vifs.length && !jet.length && !boats.some((o) => o.etat === 'demi' && o.t < 2.4) && (fini += dt) > 1 && (vague < 2 || !t.parle)) {
        fini = 0
        if (vague < 2) commence(vague + 1)
        else bascule()
      }
      const near = vifs.sort((p, q) => q.b.z - p.b.z)[0], premiere = vifs.find((o) => o.mot === 'lente')
      // The first one shows where: a pale ring on the water, just ahead of the bow.
      if (premiere) { const p = premiere.b.lieu(0, 3.35); croissant.move(p.x, p.z, EAU), (croissant.force = 0.55 + 0.35 * sin(time * 4)) } else croissant.force = 0
      const reste = vifs.length + suite.length
      t.ui.etat.troupe = [{ nom: 'Barques', nombre: `${reste} à renvoyer`, valeur: reste / VAGUES[vague].suite.length, bas: !!near && near.b.z > 25.4 }]
      t.ui.etat.touche = { text: arme > 0 ? 'Relâche' : 'Garde la touche : armer le bras', garde: arme > 0 }
      const v = haut(t, [57.35 - 0.3 * arme, 3.05, 25.35]), w = { x: 60 + 18 * cos(a * 0.75), y: EAU + 0.35, z: 23.4 + 18 * sin(a * 0.75) }
      return { hold: true, text: vague === 0 ? 'Tourne-toi pour viser. Plus tu armes, plus la pierre va loin.' : quai ? `${quai === 1 ? 'Une barque' : 'Deux barques'} à quai. À la troisième, ils sont chez nous.` : 'Cherche les reflets qui s’éteignent.', meter: arme, view: { from: v, to: w, fov: 46 } }
    },
    clear() { choses.removeFromParent(), choses.traverse((m) => m.geometry?.dispose()), M.extra = clair },
  }
})
