import { acte } from '../theatre.js'
import { ordres } from '../ordres.js'
import { soutien } from './soutien.js'
import { C, EST, OUEST, bannieres, compagnon, gombei, laSandale, lesTambours, ligne } from './lieu.js'

// 2. The first shock. Fourteen front doors, planted between two armies. Turn
// them the right way, hold when it hits, lift those who give way, and open
// when what comes is not an attack.
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const COTES = { ouest: 'la Brique', est: 'l’Indigo' }
const VAGUES = [
  { a: 2.5, camp: [1], n: 14, dit: ['Gombei', 'Ils courent. Pourquoi ils courent ? On est juste là.'] },
  { a: 12, camp: [0], n: 14, dit: ['takeru', 'Derrière ! Les nôtres chargent aussi !'] },
  { a: 21, camp: [1], n: 18, dit: ['rino', 'À l’ouest. Celui de devant a mis ses sandales à l’envers, il va tomber le premier.'] },
  { a: 31, camp: [0, 1], n: 13, dit: ['takeru', 'Les deux ! Dos à dos !'] },
  { a: 42, passage: true },
  { a: 54, toc: true },
  { a: 76, camp: [0], n: 18, dit: ['Gombei', 'C’est Tokichi, devant. Il me doit deux tabourets.'] },
  { a: 85, camp: [1], n: 20, dit: ['rino', 'Ouest. Plus nombreux. Plus fatigués, aussi.'] },
  { a: 94, camp: [0, 1], n: 20, dit: ['takeru', 'Tout le monde ! Des deux côtés !'] },
]
const VARIANTE = [[1, 0, 1], [0, 1, 0], [1, 1, 0]]

export default acte({ sur: 'Entre les deux', nom: 'Premier choc' }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard
  t.pose(C.x, C.z + 0.8, OUEST)
  t.brise(0.8, 0.4, 1)
  const plan = VAGUES.map((v) => ({ ...v, camp: v.camp?.slice() }))
  // After a fall the first waves may come from the other side.
  const essai = t.essai
  if (essai) VARIANTE[essai % 3].forEach((c, i) => (plan[i].camp = [c]))
  // Keep a reserve for the last two charges, only nine seconds apart. A man
  // still returning from one must not trigger the next shock at the doors.
  const lignes = [0, 1].map((camp) => ligne(t, camp, { n: 84, cols: 21, recul: 21, x: C.x, z: C.z }))
  bannieres(t, 0, 1, C.x + 25)
  bannieres(t, 1, 1, C.x - 25)
  lesTambours(t)
  const mur = b.escouade({ x: C.x, z: C.z, yaw: OUEST, cols: 14, ecart: 1.02, forme: 'ligne' })
  mur.pace = 4.4
  const portes = []
  for (let i = 0; i < 14; i++) {
    const x = C.x + 12 + 3 * rnd(), z = C.z + (i - 6.5) * 1.3, f = i === 6 ? gombei(t, x, z) : b.recrute({ camp: i % 3 === 2 ? 1 : 0, x, z, yaw: OUEST, kit: 'porte' })
    f.mur = true
    portes.push(mur.ajoute(f))
  }
  const G = portes[6], takeru = compagnon(t, 'takeru', C.x + 9, C.z - 3), rino = compagnon(t, 'rino', C.x + 9, C.z + 3)
  const appui = soutien(t, portes)
  let mode = 'ouest', temps = 0, etape = 'film', prete = 0, vagues = [], ruptures = 0, tenus = 0, cohesion = 1, dernier = -9, couloir = null, toc = null, suivante = 0, assis = 0, dit = 0, annonce = -9
  t.foule(0.5)

  const roue = ordres(t, [
    { nom: 'Face à l’ouest', note: 'la Brique', fn: () => tourne('ouest') },
    { nom: 'Ouvrez', note: 'laisse passer', fn: () => tourne('ouvert') },
    { nom: 'Face à l’est', note: 'l’Indigo', fn: () => tourne('est') },
    { nom: 'Dos à dos', note: 'moitié, moitié', fn: () => tourne('deux') },
  ])
  function tourne(m) {
    if (mode === m) return
    mode = m
    mur.change(m === 'deux' ? { forme: 'deux', yaw: OUEST } : m === 'ouvert' ? { forme: 'ouvert', yaw: OUEST } : { forme: 'ligne', yaw: m === 'ouest' ? OUEST : EST })
    // The order never eats the line that made it necessary.
    t.apres(Math.max(0, annonce + 2.4 - b.time), () => mode === m && t.crie('hero', { ouest: 'Tournez-vous ! Face à l’ouest !', est: 'Demi-tour ! Face à l’est !', deux: 'Dos à dos ! Une porte sur deux !', ouvert: 'Ouvrez ! Laissez le passage !' }[m]))
    for (let i = 0; i < 5; i++) t.apres(0.35 + 0.09 * i, () => t.son.bois(2, 0.8))
  }
  // Doors come down one after the other in the opening shot.
  t.plan([
    { de: [C.x - 2.8, 1.7, C.z + 2], vers: [C.x + 3.4, 1.25, C.z + 0.3], de2: [C.x - 3.6, 1.6, C.z + 2.2], fov: 46, s: 4.6, dur: true, dit: [[0.3, 'Gombei', 'On se met où ?'], [2, 'hero', 'Entre.']] },
    { de: [C.x + 1.25, 1.2, C.z - 5.2], vers: [C.x + 2.3, 1.3, C.z - 2.8], de2: [C.x + 1.25, 1.35, C.z - 4.7], fov: 48, s: 4.4, dur: true, quand: [[0, () => (takeru.place(C.x + 2.6, C.z - 2.8, OUEST), rino.place(C.x + 2.5, C.z - 1.2, OUEST))], ...[0, 1, 2, 3, 4, 5].map((i) => [0.4 + i * 0.28, () => (t.son.bois(3, 1), t.secoue(0.25))])], dit: [[2, 'takeru', 'Quatorze portes et une chaise. J’ai connu pire.']] },
    { de: [C.x + 1.1, 1.45, C.z + 0.3], vers: [C.x + 2.5, 1.4, C.z - 1.5], fov: 42, s: 3, dit: [[0.2, 'rino', 'Non. Tu n’as pas connu pire.']] },
  ], () => {
    etape = 'mur'
    t.lentille()
  })

  function lance(v) {
    for (const camp of v.camp) {
      // Three staggered ranks instead of one queue. The rear ranks run a
      // little faster but stop behind the first, within reach of a sweep.
      const e = lignes[camp], side = camp ? -1 : 1
      const dispo = e.debout().filter((f) => f.etat === 'rang' && (f.p.x - C.x) * side > 14)
        .sort((p, q) => dist(p.p, C) - dist(q.p, C)).slice(0, 2 * v.n)
      const w = { camp, side, gens: dispo, t: 0, choc: -1, fini: false, poids: v.n }
      dispo.sort((p, q) => p.p.z - q.p.z).forEach((f, i) => {
        const rang = i % 3, file = Math.floor(i / 3), largeur = Math.ceil((dispo.length - rang) / 3)
        f.etat = 'vague'
        f.souffle = 1
        f.assaut = true
        f.but = { x: C.x + side * (1.35 + rang * 1.15), z: C.z + ((file + 0.5) / largeur - 0.5) * 14 + (rang === 1 ? 0.38 : 0), pace: 4.2 + 0.26 * rang + 0.42 * rnd(), stop: 0.2 }
      })
      vagues.push(w)
      t.son.cor(camp ? 131 : 175, 1.6, 0.18)
    }
    if (v.dit) t.crie(...v.dit), (annonce = b.time)
  }
  const bonne = (camp) => mode === 'deux' || mode === (camp ? 'ouest' : 'est')
  function heurte(w) {
    w.fini = true
    const gens = w.gens.filter((f) => f.etat === 'vague')
    const tient = bonne(w.camp) && dist(t.hero(), C) < 10
    const parfait = !gens.length || (tient && Math.abs(dernier - w.quand) < 0.46)
    // Every landed blow eases the pressure. The order and its timing still
    // decide whether the doors hold against the rest of the wave.
    const force = gens.reduce((total, f) => total + Math.max(0, f.souffle), 0)
    const pression = force / Math.max(1, w.gens.length)
    const recule = (f, wait) => t.apres(wait, () => {
      if (f.etat === 'terre') b.releve(f)
      f.assaut = false
      lignes[w.camp].ajoute(f)
    })
    for (const f of w.gens) if (f.etat === 'terre') {
      assis++
      recule(f, 5 + 4 * rnd())
    }
    if (parfait) {
      tenus++
      cohesion = Math.min(1, cohesion + 0.07)
      gens.forEach((f, i) => {
        if (i % 5 < 4) b.assied(f), assis++
        else b.joue(f, f.style + '.touche', { fade: 0.05 })
        f.vx = w.side * 3.4
        recule(f, 5 + 4 * rnd())
      })
      t.secoue(1)
      t.son.impact(1)
      if (t.b.time > dit) {
        dit = t.b.time + 9
        t.apres(0.5, () => t.crie(...[['Gombei', 'Elle a tenu ! Vous avez vu ? Elle ferme mal, mais elle tient !'], ['takeru', 'C’est moi qui ai poussé.'], ['rino', 'Ils sont assis. Ils ont l’air soulagés, je trouve.']][tenus % 3]))
      }
    } else if (tient) {
      cohesion -= 0.06 * pression
      t.secoue(0.6)
      t.son.impact(0.6)
      flanche(w, Math.round(w.poids * pression / 7))
      gens.forEach((f, i) => {
        if (i % 3 === 0) b.assied(f), assis++
        else {
          f.but = { x: f.p.x, z: f.p.z }
          b.joue(f, f.style && f.style !== 'etendard' ? f.style + '.coup1' : 'pousse', { fade: 0.1, au: 0.5, quand: () => t.son.bois(3, 0.7) })
        }
        recule(f, 2.2 + 3 * rnd())
      })
    } else {
      ruptures++
      cohesion -= (essai ? 0.24 : 0.36) * pression
      t.ui.etat.choc = 1
      t.secoue(1)
      t.son.impact(1)
      flanche(w, Math.ceil(5 * pression))
      t.crie(...[['Gombei', 'Pas dans le dos ! Les gonds sont dans le dos !'], ['rino', 'Ils sont passés. Regarde d’où vient la poussière, pas d’où vient le bruit.'], ['takeru', 'De l’autre côté ! L’autre autre !']][ruptures % 3])
      gens.forEach((f) => {
        b.charge(f, C.x - w.side * 16, f.p.z)
        t.apres(6 + 3 * rnd(), () => {
          if (f.etat === 'terre') b.releve(f)
          f.etat = 'rang'
          f.rival = null
          f.assaut = false
          lignes[w.camp].ajoute(f)
        })
      })
    }
    for (let i = 0; i < 9; i++) t.dust.souffle(C.x + w.side * 0.9, t.sol(C.x, C.z), C.z + (i - 4) * 1.5, { n: 5, r: 0.7, size: 1.3 })
  }
  function flanche(w, n) {
    const dispo = portes.filter((f) => f.etat === 'rang')
    for (let i = 0; i < n && dispo.length; i++) {
      const f = dispo.splice(Math.floor(rnd() * dispo.length), 1)[0]
      f.etat = 'flanche'
      f.but = null
      f.depuis = 0
      f.vx = -w.side * 2.2
      b.joue(f, 'porte.touche', { fade: 0.06, puis: () => b.joue(f, 'rendu', { fade: 0.3, tenir: true }) })
    }
  }
  function releve(f) {
    b.libre(f)
    f.etat = 'rang'
    mur.sale = true
    cohesion = Math.min(1, cohesion + 0.05)
    t.son.bois(1, 0.8)
  }

  // Four people run towards the wall with someone lying on a shutter.
  function passage() {
    const z = C.z - 0.1, gens = [['porteurAvant', -1.14], ['porteur', 1.14]].map(([, dx]) => b.recrute({ camp: 1, x: C.x - 24 - dx * -1, z, yaw: EST, kit: 'libre', extra: ['brassard'] }))
    const couche = b.recrute({ camp: 1, x: C.x - 24, z, yaw: EST, kit: 'porte', extra: ['foulard'] }), amie = b.recrute({ camp: 1, x: C.x - 24, z: z + 1.3, yaw: EST, kit: 'libre', extra: ['foulard'] })
    couche.etat = 'scene'
    couche.solide = false
    b.joue(couche, 'couche', { fade: 0, tenir: true })
    for (const f of [...gens, amie]) f.etat = 'scene'
    couloir = { x: C.x - 24, z, gens, couche, amie, fait: false, v: 3.1, t: 0 }
    t.crie('Une voix', 'Pas nous ! On porte quelqu’un ! Laissez passer !')
    annonce = b.time
    t.son.cor(131, 1.2, 0.1)
  }
  function avance(dt) {
    const c = couloir
    if (!c || c.sorti) return
    c.t += dt
    const devant = C.x - c.x
    let v = c.v
    if (!c.fait && devant < 2.6) {
      if (mode === 'ouvert') {
        c.fait = true
        tenus++
        cohesion = Math.min(1, cohesion + 0.1)
        t.apres(0.6, () => t.dis([['Une voix', 'Merci. Il s’est planté sa propre faucille dans le pied. Ne le répétez pas.'], ['rino', 'Posez-le là. Derrière les portes. Fais voir ce pied. Ah oui. Bravo.']]))
      } else {
        v = 0
        c.attend = (c.attend ?? 0) + dt
        if (c.attend > 4.5 && !c.fait) {
          c.fait = c.perdu = true
          cohesion -= 0.12
          t.crie('rino', 'Il y avait quelqu’un sur ce volet. Je vais le chercher. Reste là, toi.')
          tourne('ouvert')
        }
      }
    }
    const fin = C.x + 5.2
    if (c.x < fin) c.x += v * dt
    else if (!c.sorti) {
      c.sorti = true
      c.couche.lift = 0
      c.couche.p.y = c.couche.gy
      for (const f of [...c.gens, c.amie]) b.libre(f), (f.tenue = 'soigne'), (f.but = null)
      rino.va(C.x + 6, C.z + 1.2, 3.4, 1.2)
    }
    const y = t.sol(c.x, c.z)
    c.gens.forEach((f, i) => {
      f.p.x = c.x + (i ? -1.2 : 1.25)
      f.p.z = c.z
      f.yaw = EST
      if (!c.sorti) f.tenue = i ? 'porteur' : 'porteurAvant', (f.but = null), t.army.advance(f, 0, v * dt)
    })
    if (!c.sorti) c.amie.but = { x: c.x - 0.4, z: c.z + 1.25, pace: 3.4 }
    c.couche.p.set(c.x, y + (c.sorti ? 0 : 0.68), c.z)
    c.couche.gy = c.couche.p.y
    c.couche.yaw = OUEST
  }

  // Nobody knocks during a battle. Somebody does.
  function frappe() {
    const x = C.x - 1.12, f = b.recrute({ camp: 1, x: C.x - 21, z: G.p.z, yaw: EST, kit: 'libre', extra: ['foulard'], body: 5, nom: 'Sute' })
    f.etat = 'scene'
    toc = { f, t: 0, pas: 0, ouvert: false }
    t.foule(0.06)
    f.but = { x, z: G.p.z, pace: 2.2, stop: 0.2, yaw: EST, arrive: () => (toc.pas = 1) }
    if (mode !== 'ouest') tourne('ouest')
  }
  function tocToc(dt) {
    const c = toc
    if (!c || c.pas === 9) return
    c.t += dt
    // The wall may still be turning when they arrive: they follow the door.
    if (c.pas === 0) {
      if (c.f.but) c.f.but.z = G.p.z
      if (c.t > 13 && Math.abs(c.f.p.x - C.x) < 3) c.pas = 1, (c.f.but = null)
    }
    if (c.pas === 1) {
      c.pas = 2
      b.joue(c.f, 'frappePorte', { fade: 0.2 })
      for (const s of [0.26, 0.55, 0.83]) t.apres(s, () => t.son.toc(1))
      t.apres(1.3, () => t.dis([['Gombei', '…On a frappé.'], ['takeru', 'Réponds pas.'], ['Gombei', 'On répond quand on frappe. C’est qui ?'], ['Sute', 'C’est Sute. Bonjour. Ma sandale est partie de votre côté.']], () => (c.pas = 3)))
    }
    if (c.pas === 3 && (c.attend = (c.attend ?? 0) + dt) > 9) {
      c.pas = 5
      t.dis([['Sute', 'Tant pis. Je rentre comme ça. Bonne journée.'], ['Gombei', 'On aurait pu ouvrir. On a la clef.']], () => finToc(false))
    }
    if (c.pas === 4) {
      c.pas = 5
      t.son.clef()
      const s = 1
      G.etat = 'scene'
      b.libre(G)
      G.but = { x: C.x + 0.9, z: G.p.z + 1.3, yaw: 0, pace: 1.4 }
      t.apres(0.9, () => (c.f.but = { x: C.x + 3.4, z: G.p.z - 1, pace: 1.5, arrive: () => {
        b.joue(c.f, 'genou', { puis: () => {
          t.dis([['Sute', 'Elle est là. Merci. Vous êtes assis à l’ombre, vous, derrière.'], ['rino', 'Il reste de la place. Montre ton pied.']], () => cogne([['Sute', 'Je peux dire aux autres que c’est ouvert ?'], ['Gombei', 'Dis-leur de s’essuyer les pieds.']]))
        } })
      } }))
      void s
    }
  }
  // His sandal has not stopped with him: over the doors, and down in the grass behind.
  function vole(p) {
    const g = laSandale(t, { x: C.x - 1.1, z: p.z, yaw: 1.2 }), h0 = t.sol(C.x - 1.1, p.z) + 1.3, fin = { x: C.x + 2.7, z: p.z + (G.p.z > p.z ? 0.9 : -0.9) }, h1 = t.sol(fin.x, fin.z) + 0.05
    let a = 0
    t.props.add({
      clear() {},
      update(dt) {
        if (a >= 1.25) return
        a = Math.min(1.25, a + dt)
        const u = a / 1.25
        g.position.x = C.x - 1.1 + (fin.x - C.x + 1.1) * u
        g.position.z = p.z + (fin.z - p.z) * u
        g.position.y = h0 + (h1 - h0) * u + 4 * 1.75 * u * (1 - u)
        g.rotation?.set(13 * (1 - u) * u * 4 * (1 - u), 1.2 + 5 * u, 0)
        if (u === 1) t.son.toc(2), t.dust.souffle(fin.x, h1, fin.z, { n: 3, r: 0.3, size: 0.4 })
      },
    })
  }
  // In the middle of all that good manners, one who has not heard that it is quiet.
  function cogne(suite) {
    const i = portes.map((f, i) => i).filter((i) => portes[i] !== G && portes[i].etat === 'rang').sort((p, q) => Math.abs(dist(portes[p].p, G.p) - 3) - Math.abs(dist(portes[q].p, G.p) - 3))[0]
    const P = portes[i], f = P && lignes[1].debout().filter((f) => f.etat === 'rang' && f.style !== 'etendard').sort((p, q) => dist(p.p, P.p) - dist(q.p, P.p))[0]
    if (!f) return t.dis(suite, () => finToc(true))
    let fait = false
    const choc = () => {
      if (fait) return
      fait = true
      f.but = null
      f.assaut = false
      f.vx = -3.6
      b.assied(f)
      b.joue(P, 'porte.pare', { fade: 0.05 })
      t.secoue(0.85)
      t.son.impact(0.9)
      for (let k = 0; k < 4; k++) t.dust.souffle(C.x - 0.9, t.sol(C.x, P.p.z), P.p.z + (k - 1.5) * 0.7, { n: 6, r: 0.6, size: 1.3 })
      vole(P.p)
      t.apres(1.5, () => t.dis([['Sute', 'Tiens. La sienne aussi.'], ['Quelqu’un d’assis', 'On m’a dit que c’était ouvert.'], ['Gombei', 'Celle d’à côté.'], ...suite], () => finToc(true)))
      t.apres(11, () => { if (f.etat === 'terre') b.releve(f), lignes[1].ajoute(f) })
    }
    f.etat = 'scene'
    f.assaut = true
    f.but = { x: C.x - 1.25, z: P.p.z, pace: 6.4, stop: 0.3, arrive: choc }
    t.son.cor(131, 0.9, 0.12)
    t.crie('Quelqu’un de pressé', 'Pour la Brique !')
    t.apres(6, choc)
  }
  function finToc(oui) {
    const c = toc
    c.pas = 9
    run.toc = oui
    if (oui) {
      b.assied(c.f, { doux: true })
      // The first three who prefer the shade to the war.
      const e = lignes[1]
      e.debout().slice(0, 3).forEach((f, i) => {
        f.etat = 'scene'
        f.but = { x: C.x + 3.6 + i * 1.1, z: C.z - 3.4 - 0.4 * i, pace: 2, arrive: () => b.assied(f, { doux: true }) }
        b.depose(f)
      })
      t.apres(3, () => { if (G.etat === 'scene') G.etat = 'rang', (mur.sale = true) })
    } else c.f.but = { x: C.x - 20, z: C.z, pace: 1.6, arrive: () => b.renvoie(c.f) }
    if (G.etat === 'scene' && !oui) G.etat = 'rang'
    t.foule(0.6)
    t.apres(1.6, () => (temps = Math.max(temps, plan[6].a - 1)))
  }
  function finale() {
    etape = 'final'
    t.foule(0.9)
    const bat = (i) => () => {
      t.son.tambour(1, 6)
      for (const e of lignes) for (const f of e.membres) if (f.etat === 'rang' && f.arme && f.style && f.style !== 'etendard') b.joue(f, f.style + '.coup1', { fade: 0.08, vite: 1.1 })
      t.secoue(0.35)
      void i
    }
    run.choc = { ruptures, tenus, assis }
    t.pose(C.x + 2.3, C.z + 1.7, OUEST)
    rino.place(C.x + 2.6, C.z - 0.4, OUEST)
    takeru.place(C.x + 3, C.z - 1.9, OUEST)
    run.rompus = (run.rompus ?? 0) + ruptures
    t.plan([
      { de: [C.x + 1.05, 1.45, C.z + 0.9], vers: [C.x + 2.7, 1.38, C.z - 0.8], fov: 42, s: 4, dit: [[0.2, 'rino', 'Taisez-vous. Écoutez.'], [2, 'takeru', 'Quoi ?']], quand: [[0.6, bat(0)], [1.7, bat(1)], [2.8, bat(2)]] },
      { de: [C.x + 5.4, 2.1, C.z + 1.4], vers: [C.x - 8, 1, C.z - 1.6], de2: [C.x + 4.4, 2, C.z + 0.9], fov: 48, s: 6, quand: [[0.1, bat(3)], [1.2, bat(4)], [2.3, bat(5)], [3.4, bat(6)], [4.5, bat(7)]], dit: [[0.5, 'rino', 'Ils tapent tous en même temps. Eux. Nous. Tout le monde.'], [3.7, 'hero', 'Sur le tambour.']] },
    ], () => (etape = 'fini'))
  }

  return {
    get etat() { return { etape, mode, temps, vagues, couloir, toc, cohesion, ruptures, tenus, portes, dernier, appuis: appui.total } },
    update(dt, time, input) {
      if (etape === 'fini') return { done: true }
      if (etape !== 'mur') return {}
      const lent = dt * b.tempo
      const calme = toc && toc.pas !== 9
      if (!calme) temps += lent
      const h = t.hero(), o = roue.update(dt, input)
      // The nearest carrier on their knees, or a shout for all of them.
      const aide = portes.filter((f) => f.etat === 'flanche' && f.pose === 'rendu').sort((p, q) => dist(p.p, h) - dist(q.p, h))[0], proche = aide && dist(aide.p, h) < 2.3
      if (o.tap) {
        if (toc?.pas === 3) toc.pas = 4
        else if (proche) releve(aide), (dernier = b.time)
        else {
          dernier = b.time
          for (const f of portes) if (f.etat === 'rang' && f.fige <= 0 && f.v < 0.6) b.joue(f, 'porte.pare', { fade: 0.08 })
          t.son.bois(0, 0.9)
          if (time > prete && !t.parle) {
            prete = time + 3.5
            ctx.say?.('hero', ['Tenez !', 'On tient !', 'Ensemble !'][Math.floor(time) % 3])
          }
        }
      }
      while (suivante < plan.length && temps > plan[suivante].a) {
        const v = plan[suivante++]
        v.passage ? passage() : v.toc ? frappe() : lance(v)
      }
      for (const w of vagues) {
        w.t += lent
        if (!w.gens.some((f) => f.etat === 'vague') || w.t >= 14) heurte(w)
        else if (w.choc < 0 && w.gens.some((f) => f.etat === 'vague' && Math.abs(f.p.x - C.x) < 2.3)) {
          w.choc = 0.34
          w.quand = b.time + 0.12
        } else if (w.choc >= 0 && !w.fini && (w.choc -= lent) < 0) heurte(w)
      }
      vagues = vagues.filter((w) => !w.fini && w.t < 14)
      appui.update(lent, !!vagues.length && !calme && !o.hold && mode !== 'ouvert')
      avance(lent)
      tocToc(dt)
      for (const f of portes) if (f.etat === 'flanche' && (f.depuis += lent) > 13) releve(f)
      // The two friends hold the ends of the line.
      if (!takeru.but) takeru.va(C.x + 0.9 * (mode === 'est' ? -1 : 1), C.z - 7.4, 3, mode === 'est' ? EST : OUEST)
      if (!rino.but && !couloir) rino.va(C.x + 1.4 * (mode === 'est' ? -1 : 1), C.z + 7.6, 3, mode === 'est' ? EST : OUEST)
      const vient = vagues[0]
      t.ui.etat.touche = toc?.pas === 3 ? { text: 'Ouvrir la porte de Gombei', garde: true }
        : proche ? { text: 'Relever', garde: true }
          : vient && bonne(vient.camp) ? { text: 'Tenez !', garde: vient.gens.some((f) => Math.abs(f.p.x - C.x) < 4.4) }
            : vient || (couloir && !couloir.fait) ? { text: 'Garde la touche : donner un ordre', garde: true } : { text: 'Garde la touche : donner un ordre' }
      t.ui.etat.troupe = [{ nom: appui.actif ? 'Appui des portes' : 'Les portes', nombre: portes.filter((f) => f.etat !== 'flanche').length + ' debout', valeur: cohesion, bas: cohesion < 0.4 }]
      if (cohesion <= 0.02 || (ruptures > 2 && !tenus)) return { failed: 'Le mur s’est couché. Gombei cherche encore sa clef dans l’herbe.' }
      if (suivante >= plan.length && !vagues.length && temps > plan.at(-1).a + 8) finale()
      const text = calme ? '' : couloir && !couloir.fait ? 'Ceux-là n’attaquent pas. Ouvre.'
        : vient ? 'Ça vient de ' + (vagues.length > 1 ? 'partout' : COTES[vient.camp ? 'ouest' : 'est']) + '.'
          : temps < 12 ? 'Frappe avant le choc pour protéger les portes.' : 'Regarde des deux côtés.'
      return { front: !calme && (!couloir || couloir.sorti), hold: o.hold, text, meter: Math.max(0, cohesion), target: vient ? { name: vient.camp ? 'La Brique' : 'L’Indigo', x: C.x + vient.side * 14, z: C.z } : undefined }
    },
    clear: () => roue.clear(),
  }
})
