import { acte } from '../theatre.js'
import { batteur } from './batteur.js'
import { OUEST, C, LONG, NOMS, TAMBOUR, bannieres, compagnon, gombei, lesTambours, ligne, route } from './lieu.js'
import { CAMPS } from '../bataille.js'

// 1. The dust. A column climbs to the meadow under volleys of arrows. Five
// people carry their front doors: tell them where a roof is needed.
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const VOLEES = [
  { a: 5, cibles: [[2, 0]], sur: true },
  { a: 21, cibles: [[5, -0.6], [-4, 0.4]] },
  { a: 38, cibles: [[9, 0.5], [1, 0], [-7, -0.4]] },
  { a: 55, cibles: [[12, 0], [6, 0.8]], sur: true },
  { a: 72, cibles: [[13, 0], [4, -0.5], [-3, 0.6]], sur: true },
]
const MOTS = [
  [
    ['Gombei', 'Reste dessous. C’est du cèdre. Ma femme voulait du pin.'],
    ['hero', 'C’est la porte de chez vous ?'],
    ['Gombei', 'C’était. Elle ferme plus, depuis que je l’ai sortie.'],
  ],
  [
    ['rino', 'Des flèches de pêche. Ça a des plumes de canard et un crochet au bout. Ça se retire en tournant, jamais en tirant.'],
    ['takeru', 'Ils nous pêchent.'],
    ['rino', 'Lève ta sandale. L’autre. Tu saignes, imbécile.'],
  ],
  [
    ['kiyose', 'J’ai raté une boucle au dernier prénom. Si elle file, il s’appellera « Ken ».'],
    ['hero', 'On peut s’arrêter. Le temps de la refaire.'],
    ['kiyose', 'C’est gentil. Regarde derrière toi. Ils sont soixante à marcher dans mes pas, et moi je suis le mât.'],
  ],
  [
    ['Gombei', 'Si je tombe, la clef tourne deux fois à gauche. Il faut soulever un peu.'],
    ['takeru', 'Personne tombe. J’ai pris une chaise.'],
    ['rino', 'Il a pris une chaise. C’est ça, le plan. Je voulais que tu l’apprennes de lui.'],
  ],
]

export default acte({ sur: 'Au pied du col', nom: 'La poussière' }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard
  const ici = route(11.6, 5.6)
  t.pose(ici.x, ici.z, ici.yaw)
  t.brise(0.9, 0.25, 0.9)
  // The column: four abreast, sixty people who sold vegetables last week.
  const colonne = [], N = 56
  let tete = 26
  for (let i = 0; i < N; i++) {
    const row = i >> 2, col = (i % 4) - 1.5, q = route(tete - 2.6 - row * 1.55, col * 1.15)
    const f = b.recrute({ camp: 0, x: q.x, z: q.z, yaw: q.yaw })
    Object.assign(f, { row: row * 1.55 + 2.6 + 0.3 * (rnd() - 0.5), col: col * 1.15 + 0.25 * (rnd() - 0.5), etat: 'marche' })
    colonne.push(f)
  }
  const portes = [gombei(t, ...xz(route(16, 3.4)))]
  for (const [row, col] of [[3, 3.1], [9, -3.1], [15, 3.1], [21, -3.1]]) {
    const q = route(tete - row, col)
    portes.push(Object.assign(b.recrute({ camp: 0, x: q.x, z: q.z, yaw: q.yaw, kit: 'porte' }), { row, col }))
  }
  Object.assign(portes[0], { row: 19, col: 2.6 })
  for (const f of portes) f.etat = 'marche'
  const porteurs = [[-0.4, 0], [6, -2.4]].map(([row, col], i) => {
    const q = route(tete - row, col), f = b.recrute({ camp: 0, x: q.x, z: q.z, yaw: q.yaw, kit: 'etendard', extra: ['foulard'] })
    Object.assign(f, { row, col, etat: 'marche' })
    t.etendard({ names: [...NOMS[i ? 'indigo2' : 'indigo']], camp: CAMPS[0], x: q.x, z: q.z, open: 1, porteur: f })
    return f
  })
  const tous = [...colonne, ...portes, ...porteurs]
  const kiyose = compagnon(t, 'kiyose', ...xz(route(tete - 1.4, 1.5))), takeru = compagnon(t, 'takeru', ...xz(route(12.4, 6.4))), rino = compagnon(t, 'rino', ...xz(route(11.6, 4.6)))
  const tambours = lesTambours(t)
  const oren = batteur(t, tambours.oren, { garde: 0.5 })
  let face = null, leurs = []

  let temps = 0, etape = 'film', volee = -1, alerte = 0, halte = 0, coups = 0, blesses = 0, sauves = 0, appels = 0, prochain = 0, marque = null
  const discs = [], battue = { next: 0 }
  t.foule(0.12)

  t.plan([
    { de: film1(33.5, 0.5, 0.22), vers: film1(24, 0.2, 2.1), de2: film1(35.5, 0.7, 0.3), vers2: film1(26, 0.2, 2.2), fov: 50, s: 6.4, dur: true, dit: [[1.6, 'kiyose', 'Le nœud est fait.']], quand: [[0.2, () => t.son.cor(147, 3)], [0.5, () => nuage(30)]] },
    { de: [C.x + 66.6, 1.35, C.z + 12.6], vers: [C.x + 69.4, 1.3, C.z + 12.8], de2: [C.x + 63.9, 1.35, C.z + 11.7], vers2: [C.x + 66.7, 1.3, C.z + 11.9], fov: 38, s: 5, dur: true, vide: 2.5, dit: [[0.3, 'Gombei', 'Pardon. Pardon. C’est une porte, ça se tourne pas comme ça.']] },
    { de: [C.x + 55.7, 1.75, C.z + 15.3], vers: [C.x + 62.4, 1.3, C.z + 13.5], de2: [C.x + 53.2, 1.7, C.z + 14.6], vers2: [C.x + 59.6, 1.3, C.z + 12.6], fov: 48, s: 5.6, dit: [[0.2, 'takeru', 'On monte au milieu, on dit stop, ils s’arrêtent.'], [3, 'rino', 'Et sinon ?']] },
  ], () => {
    etape = 'marche'
    t.dis([['takeru', 'Sinon on le dit plus fort.']])
  })

  function nuage(n) {
    for (let i = 0; i < n; i++) {
      const q = route(tete - 24 * rnd(), 5 * (rnd() - 0.5))
      t.dust.voile(q.x, t.sol(q.x, q.z), q.z, 2.5, { n: 1, size: 4.2, life: 7, alpha: 0.24 })
    }
  }
  // Everyone keeps a place in the column; whoever is seated stays behind.
  function marche(dt) {
    if (halte > 0) halte -= dt
    else if (tete < LONG) tete += dt * 0.5
    for (const f of tous) {
      if (f.etat !== 'marche') continue
      if (f.abri) {
        f.but = f.abri
        f.tenue = 'couvert'
        continue
      }
      f.tenue = null
      const q = route(tete - f.row, f.col)
      f.but = { x: q.x, z: q.z, yaw: q.yaw, pace: f.arme && f.style === 'porte' ? 2.4 : 1.9, stop: 0.16 }
    }
    const k = route(tete - 1.4, 1.6), s = Math.max(6, tete - 14)
    kiyose.va(k.x, k.z, 1.9, k.yaw)
    if (!soin) {
      const a = route(s, 3.6), c = route(s - 2, -3.8)
      takeru.va(a.x, a.z, 2.6, a.yaw)
      rino.va(c.x, c.z, 2.6, c.yaw)
    }
  }
  let soin = null
  const toit = (f) => f.pose === 'porte.toit' && { x: f.p.x - 0.25 * Math.sin(f.yaw), y: f.p.y + 1.72, z: f.p.z - 0.25 * Math.cos(f.yaw), porteur: f }
  const abri = (x, z) => { for (const f of portes) if (dist(f.p, { x, z }) < 1.05) { const d = toit(f); if (d) return d } return null }
  const couvert = (p) => portes.some((f) => f.pose === 'porte.toit' && dist(f.p, p) < 2.15)

  function annonce(k) {
    const v = VOLEES[k], h = t.hero()
    halte = 4.6
    alerte = 3.4
    const lieux = v.cibles.map(([row, col]) => route(tete - row - 2, col))
    if (v.sur) lieux.push({ x: h.x, z: h.z })
    // Never two discs on the same heads.
    const libres = lieux.filter((p, i) => lieux.slice(0, i).every((o) => dist(o, p) > 4.2))
    t.crie(k ? ['Gombei', 'takeru', 'rino', 'kiyose'][k % 4] : 'Gombei', ['Ça siffle. Dessous, dessous !', 'Encore !', 'En l’air ! Regardez en l’air !', 'Baissez la bannière. Pas elle !', 'Celle-là est grosse !'][k])
    t.son.cor(196, 0.9, 0.12)
    for (const p of libres) discs.push(Object.assign(t.volee({ ...p, r: 3.1, de: { x: C.x - 34, y: t.sol(C.x, C.z) + 14, z: C.z - 26 }, n: 30, life: 3.4, high: 17, abri, impact: tombe })))
    // Without a word from anyone, a carrier only covers their own head.
    for (const f of portes) {
      if (libres.some((p) => dist(p, f.p) < 2.9)) appelle(f, f.p.x, f.p.z)
      else if (f.nom === 'Gombei' && k === 0) appelle(f, h.x - 0.7, h.z - 0.5)
    }
    for (const f of tous) if (f.etat === 'marche' && f.style !== 'porte') {
      const near = portes.filter((q) => dist(q.p, f.p) < 4)[0]
      if (near && libres.some((p) => dist(p, f.p) < 3.6)) f.sous = near
    }
  }
  function appelle(f, x, z) {
    if (f.etat === 'terre') return
    b.libre(f)
    f.etat = 'appel'
    f.but = { x, z, pace: 6.2, stop: 0.35, yaw: OUEST, arrive: () => {
      b.joue(f, 'porte.toit', { fade: 0.16, tenir: true })
      t.son.bois(dist(f.p, t.hero()), 0.7)
      f.leve = 1
    } }
  }
  function tombe(v) {
    discs.splice(discs.indexOf(v), 1)
    const h = t.hero()
    let bas = 0
    for (const f of tous) {
      if (f.etat === 'terre' || dist(f.p, v) > v.r) continue
      if (f.pose === 'porte.toit' || couvert(f.p)) sauves++
      else if (rnd() < 0.62) {
        b.assied(f)
        bas++
      }
    }
    blesses += bas
    if (bas && !soin) soin = colonne.find((f) => f.etat === 'terre' && dist(f.p, v) < v.r) ?? null
    if (dist(h, v) < v.r) {
      if (couvert(h)) sauves++
      else {
        coups++
        t.ui.etat.choc = 1
        t.son.impact(0.7)
        t.crie('rino', ['Ta manche est clouée. La manche, pas le bras. La prochaine fois, ce sera le bras.', 'Deux. J’ai compté. Je n’ai pas apporté assez de bandages pour ta fierté.', 'Couche-toi. C’est fini pour l’instant.'][Math.min(2, coups - 1)])
      }
    }
    t.secoue(0.5)
  }

  function finale() {
    etape = 'final'
    face = ligne(t, 1, { n: 48, cols: 16, recul: 14 })
    leurs = bannieres(t, 1, 0.02, C.x - 19)
    // Our side deploys behind the curtain of dust.
    const e = b.escouade({ x: C.x + 13, z: C.z, yaw: OUEST, cols: 16, ecart: 1.8, rang: 1.6 })
    const G = portes[0]
    if (G.etat === 'terre') b.releve(G)
    for (const f of [...colonne, ...portes]) if (f.etat !== 'terre' || f === G) {
      b.libre(f)
      f.tenue = f.abri = null
      if (f !== G) e.ajoute(f)
    }
    for (const [f, i] of (e.range(), e.places)) {
      const q = e.spot(i, e.nombre)
      f.p.set(q.x, t.sol(q.x, q.z), q.z)
      f.yaw = q.yaw
      b.pose(f)
    }
    porteurs.forEach((f, i) => {
      f.p.set(C.x + 11, 0, C.z + (i ? -6 : 1.5))
      f.yaw = OUEST
      f.etat = 'garde'
      f.but = null
      b.pose(f)
      f.p.y = f.gy
    })
    kiyose.place(C.x + 10.2, C.z + 2.6, OUEST)
    takeru.place(C.x + 9.6, C.z - 1.5, OUEST)
    rino.place(C.x + 10, C.z - 4, OUEST)
    // He came to the front, next to the one who carries the chair.
    G.etat = 'garde'
    G.but = null
    G.p.set(C.x + 9.9, t.sol(C.x + 9.9, C.z - 2.75), C.z - 2.75)
    G.yaw = OUEST
    b.pose(G)
    t.pose(C.x + 9, C.z, OUEST)
    for (let i = 0; i < 9; i++) t.dust.voile(C.x - 6 + 5 * rnd(), t.sol(C.x, C.z), C.z - 12 + i * 3, 3, { n: 5, size: 6, life: 7.5, alpha: 0.5, vx: 0.5 })
    t.foule(0)
    const nez = [...face.membres].filter((f) => f.style === 'hampe')[3] ?? [...face.membres][3]
    const charge = () => {
      t.foule(1)
      t.son.cor(147, 3.4)
      for (const f of b.tous) if (f.etat === 'rang') b.charge(f, C.x + (f.camp ? 12 : -12), f.p.z)
    }
    t.plan([
      { de: [C.x + 18.4, 2.5, C.z - 1.6], vers: [C.x - 10, 2.1, C.z + 0.4], de2: [C.x + 14.6, 2.1, C.z - 0.9], fov: 46, s: 6.2, quand: [[2, () => (leurs[1].goal = 1)], [2.8, () => (leurs[0].goal = 1)], [3.5, () => (leurs[2].goal = 1)]] },
      { de: [C.x + 7.4, 1.5, C.z + 4.6], vers: [C.x + 10.3, 1.45, C.z + 2.5], fov: 34, s: 4.4, dit: [[0.3, 'kiyose', 'Ils ont cousu quelque chose, eux aussi. C’est trop loin. Je n’arrive pas à lire.']] },
      { de: [C.x + 6.7, 1.4, C.z - 1.3], vers: [C.x + 9.8, 1.34, C.z - 2.2], de2: [C.x + 7.2, 1.4, C.z - 1.5], fov: 40, s: 7.6, dit: [[0.3, 'Gombei', 'Si personne commence, on a le droit de rentrer ?'], [3.6, 'takeru', 'Personne va commencer. Regarde-les. Il y en a un qui a une louche.']] },
      { de: [C.x - 8.4, 1.6, nez.p.z + 1.4], vers: [nez.p.x, 1.45, nez.p.z], fov: 30, s: 3.3, dur: true, suit: () => nez.p, haut: 1.42, quand: [[0.5, () => b.joue(nez, 'eternue', { fade: 0.3 })], [1.5, () => t.crie('Quelqu’un', 'Tchiii !')]] },
      { de: [TAMBOUR.x - 0.1, 1.3, TAMBOUR.z + 1.95], vers: [TAMBOUR.x - 1.15, 1.36, TAMBOUR.z], de2: [TAMBOUR.x - 0.3, 1.34, TAMBOUR.z + 1.7], fov: 36, s: 4.6, quand: [[0.25, () => { tape(1); oren.leve(1); oren.regarde({ x: TAMBOUR.x + 0.4, y: t.sol(TAMBOUR.x, TAMBOUR.z) + 1.5, z: TAMBOUR.z + 3 }) }]], dit: [[1.7, 'oren', 'Non. Non, c’était pas… J’ai sursauté.']] },
      { de: [C.x + 0.4, 0.8, C.z + 14.5], vers: [C.x, 1.6, C.z - 2], de2: [C.x + 0.2, 1.1, C.z + 13.4], fov: 62, s: 5, dur: true, quand: [[0, charge], [3.1, () => { t.son.impact(1); t.secoue(1); for (let i = 0; i < 12; i++) t.dust.souffle(C.x + 3 * (rnd() - 0.5), t.sol(C.x, C.z), C.z - 11 + 2 * i, { n: 8, r: 1.2, size: 1.8 }) }]] },
    ], () => (etape = 'fini'))
    run.blesses = (run.blesses ?? 0) + blesses
    run.coups = (run.coups ?? 0) + coups
    run.poussiere = { blesses, coups, appels, sauves }
  }
  function tape(k = 1) {
    oren.frappe()
    t.son.tambour(k, etape === 'final' ? 0 : dist(t.hero(), TAMBOUR) * 0.35)
  }
  return {
    get etat() { return { etape, tete, temps, discs, portes, coups, blesses, sauves, volee } },
    update(dt, time, input) {
      // Far away, a drum gives the step.
      if ((battue.next -= dt) < 0 && etape !== 'final') {
        battue.next = 1.08
        tape(0.7)
      }
      if (etape === 'fini') return { done: true }
      if (etape !== 'marche') {
        if (etape === 'film') marche(dt)
        return {}
      }
      temps += dt
      marche(dt)
      if (volee + 1 < VOLEES.length && temps > VOLEES[volee + 1].a) annonce(++volee)
      if (alerte > 0) alerte -= dt
      const h = t.hero()
      // Under a door: crouch and huddle.
      for (const f of tous) if (f.etat === 'marche' && f.style !== 'porte' && f.style !== 'etendard') {
        const danger = discs.length && (f.sous || discs.some((d) => dist(d, f.p) < d.r + 0.8))
        const p = danger && portes.filter((q) => q.etat !== 'terre' && dist(q.p, f.p) < 5.5).sort((a, c) => dist(a.p, f.p) - dist(c.p, f.p))[0]
        if (danger && !f.abri) f.abri = p ? { x: p.p.x + 1.05 * Math.sin(f.grain * 40), z: p.p.z + 1.05 * Math.cos(f.grain * 40), pace: 4.6, stop: 0.35, yaw: f.yaw } : { x: f.p.x, z: f.p.z, stop: 0.6, yaw: f.yaw }
        else if (danger && p && p.pose === 'porte.toit') Object.assign(f.abri, { x: p.p.x + 1.05 * Math.sin(f.grain * 40), z: p.p.z + 1.05 * Math.cos(f.grain * 40) })
        else if (!discs.length && f.abri) f.abri = f.sous = null
      }
      for (const f of portes) if (f.etat === 'appel' && f.leve && !discs.length && (f.leve -= dt) <= 0) {
        f.leve = 0
        b.libre(f)
        f.etat = 'marche'
      }
      if (soin) {
        rino.va(soin.p.x + 0.8, soin.p.z + 0.5, 4.4, Math.atan2(0.8, 0.5))
        if (dist(rino, soin.p) < 1.1 && (soin.panse = (soin.panse ?? 0) + dt) > 3) {
          b.releve(soin, { garder: true })
          soin.etat = 'marche'
          soin.row = Math.max(8, tete - 4)
          soin = colonne.find((f) => f.etat === 'terre') ?? null
        }
      }
      // The hero calls the nearest door that still has its hands free.
      const besoin = discs.length > 0
      const dispo = besoin && portes.filter((f) => f.etat === 'marche' || (f.etat === 'appel' && dist(f.p, h) > 2.4 && !discs.some((d) => dist(d, f.p) < d.r))).sort((a, c) => dist(a.p, h) - dist(c.p, h))[0]
      t.ui.etat.touche = besoin && dispo && !couvert(h) ? { text: 'Une porte, ici !' } : null
      if (input.pressed && dispo && !couvert(h)) {
        appels++
        appelle(dispo, h.x + 0.35, h.z + 0.35)
        // The first calls cut in. After that nobody loses the end of a sentence for them.
        if (time > prochain && (appels < 3 || !t.parle)) {
          prochain = time + 5
          t.crie('hero', ['Une porte, par ici !', 'Ici ! Au-dessus d’eux !', 'Le toit, là !'][appels % 3])
        }
      }
      if (!marque) marque = t.marque({ kind: 1, x: h.x, z: h.z, w: 2.1, colour: [1, 0.78, 0.34], value: 1, force: 0 })
      marque.force = besoin && couvert(h) ? 0.9 : 0
      marque.move?.(h.x, h.z)
      // They talk between two volleys, as people do.
      if (!discs.length && alerte <= 0 && volee >= 0 && !MOTS[volee]?.dit && MOTS[volee]) {
        MOTS[volee].dit = true
        t.dis(MOTS[volee])
      }
      if (coups >= 3) return { failed: 'Trois flèches dans la même manche. Rinô te tire à l’abri par le col.' }
      if (blesses > 22) return { failed: 'La colonne s’est couchée. Personne ne monte plus.' }
      if (volee === VOLEES.length - 1 && !discs.length && alerte <= 0 && (tete >= LONG - 0.5 || temps > 84)) finale()
      const but = discs.length ? discs.slice().sort((a, c) => dist(a, h) - dist(c, h))[0] : kiyose
      return {
        text: discs.length ? 'Les ombres au sol disent où ça tombe. Appelle une porte au-dessus des gens.' : 'Monte avec la colonne.',
        meter: Math.min(1, tete / LONG), target: { name: discs.length ? 'La volée' : 'Kiyose', x: but.x, z: but.z },
      }
    },
    clear() { for (const m of MOTS) delete m.dit },
  }
})
const xz = (q) => [q.x, q.z, q.yaw]
const film1 = (s, side, h) => { const q = route(s, side); return [q.x, h, q.z] }
