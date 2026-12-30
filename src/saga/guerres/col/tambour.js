import { acte } from '../theatre.js'
import { batteur } from './batteur.js'
import { soutien } from './soutien.js'
import { visages } from '../visages.js'
import { C, EST, OUEST, TAMBOUR, bannieres, compagnon, connus, gombei, lesTambours, ligne } from './lieu.js'

// 3. The drum. Two armies strike when it strikes. Eight doors walk towards it,
// put down on every beat, up to the boy who no longer dares to stop.
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const LOIN = dist(C, TAMBOUR)
// Seconds between two great beats, metre after metre. Fear is not regular.
const MESURES = [[0, 2.7], [8, 2.35], [14, 2.05], [19, 1.8], [23, 2.2]]
// Where one talks to him: on his side of the drum.
const PRES = { x: TAMBOUR.x - 2.05, z: TAMBOUR.z + 1.3, yaw: -0.55 }
const RATE = [
  ['rino', 'Un de moins. On pose quand la peau tremble, pas quand on l’entend.'],
  ['Gombei', 'Posez avant ! Avant, pas pendant !'],
  ['takeru', 'J’ai rien ! C’est la chaise ! La chaise a rien non plus !'],
  ['rino', 'Regarde ses épaules. Il les lève, tu plies les genoux.'],
  ['Gombei', 'Celle-là, c’était la porte de ma belle-mère. Elle va me la redemander.'],
  ['takeru', 'J’ai fermé les yeux. Toi aussi, non ?'],
  ['rino', 'Encore un d’assis. Il me fait signe que ça va. Il ment, mais il me fait signe.'],
]
const LENT = [0.95, 1.2, 1.5, 1.9, 2.4, 3, 3.8]

export default acte({ sur: 'Au milieu de la mêlée', nom: 'Le tambour' }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard, dir = { x: (TAMBOUR.x - C.x) / LOIN, z: (TAMBOUR.z - C.z) / LOIN }, cote = { x: -dir.z, z: dir.x }, vers = Math.atan2(-dir.x, -dir.z)
  const loin = (p) => (p.x - C.x) * dir.x + (p.z - C.z) * dir.z, lieu = (s, w = 0) => ({ x: C.x + dir.x * s + cote.x * w, z: C.z + dir.z * s + cote.z * w })
  // After a fall the doors start again further on, and the boy strikes a little slower.
  const essai = t.essai, d0 = essai ? Math.min(0.5 * LOIN, 0.6 * (run.marche ?? 0)) : 0, aise = 1 + 0.07 * Math.min(4, essai), O = { x: C.x + dir.x * d0, z: C.z + dir.z * d0 }
  t.pose(O.x + 1, O.z, vers)
  t.brise(0.7, 0.4, 1)
  bannieres(t, 0, 1, C.x + 24)
  bannieres(t, 1, 1, C.x - 23)
  const { oren: caisse } = lesTambours(t), oren = batteur(t, caisse)
  // Everyone is in it now, on both sides of the road.
  for (const camp of [0, 1]) {
    const e = ligne(t, camp, { n: 44, cols: 22, recul: 6 })
    for (const f of e.membres) {
      const s = -4 + 30 * rnd(), w = (rnd() < 0.5 ? -1 : 1) * (4.6 + 11 * rnd()), q = lieu(s, w + (camp ? 0.8 : -0.8))
      f.p.set(q.x, t.sol(q.x, q.z), q.z)
      f.gy = f.p.y
      f.etat = 'lutte'
      f.elan = { x: q.x, z: q.z, stop: 2 }
      f.souffle = 2.5 + 3 * rnd()
    }
  }
  // The tortoise: four pairs of doors, the hero between them.
  const portes = []
  for (let i = 0; i < 8; i++) {
    const q = lieu(d0 + 1.7 - 1.15 * (i >> 1), i % 2 ? 1.2 : -1.2), f = i === 0 ? gombei(t, q.x, q.z, vers) : b.recrute({ camp: i % 3 === 2 ? 1 : 0, x: q.x, z: q.z, yaw: vers, kit: 'porte' })
    f.etat = 'tortue'
    f.solide = false
    f.range = i
    portes.push(f)
  }
  const G = portes[0], takeru = compagnon(t, 'takeru', O.x + 1.5, O.z + 0.7, vers), rino = compagnon(t, 'rino', O.x + 2, O.z - 0.6, vers)
  // The last circle: seven people of the age of the boy, holding hands.
  const garde = [], amis = connus(ctx), rang = [1, 5, 2, 4]
  for (let i = 0; i < 7; i++) {
    const a = -1.25 + (2.5 * i) / 6, x = TAMBOUR.x + 3.4 * Math.cos(a), z = TAMBOUR.z + 3.4 * Math.sin(a), yaw = Math.atan2(-Math.cos(a), -Math.sin(a)), f = i === 3 ? compagnon(t, visages.sumie, x, z, yaw) : b.recrute({ camp: 1, x, z, yaw, kit: 'libre', body: [2, 5, 3][i % 3], extra: ['foulard'], size: 0.94, nom: amis[rang.indexOf(i)] ?? ['Wakaba', 'Natsu', 'Kohei', '', 'Saku', 'Yasu', 'Ran'][i] })
    f.etat = 'scene'
    garde.push(f)
  }
  let etape = 'film', temps = 0, mesure = MESURES[0][1], avant = 1.2, baisse = false, tenu = 0, depuis = 0, tapes = 0, bons = 0, rates = 0, faux = false, dit = 0, pas = 0, lent = null, tapeur = 0
  // The doors have a pace of their own: nobody runs with a door.
  const milieu = { x: O.x + 1, z: O.z }, dedans = (h) => dist(h, milieu) < 2.3
  const debout = () => portes.filter((f) => f.etat !== 'terre')
  // An opening in the ranks lets the bearers catch up. They still need to
  // lower the doors on the beat, and never run ahead of their escort.
  const appui = soutien(t, portes)
  let passage = 0, releves = 0, renfort = 0
  function degage(touches, balaies = touches.length) {
    if (balaies < 2) return
    passage = 1.35
    // A wide opening gives a fallen bearer time to rejoin the column.
    if (balaies < 5 || renfort > 0) return
    const f = portes.find((f) => f.etat === 'terre' && dist(f.p, milieu) < 6)
    if (!f) return
    b.releve(f)
    f.etat = 'tortue'
    renfort = 5
    releves++
  }
  // Peel a wedge from the two armies already in the field. For a few
  // seconds they converge on the road instead of chasing their old rivals.
  function barre(s) {
    const pointe = lieu(s + 3.2, 0)
    const rang = b.tous.filter((f) => f.etat === 'lutte' && !f.envol && f.arme && !f.nom && loin(f.p) > s - 1.5 && dist(f.p, pointe) < 14)
      .sort((a, z) => dist(a.p, pointe) - dist(z.p, pointe)).slice(0, 8)
    rang.sort((a, z) => (a.p.x - z.p.x) * cote.x + (a.p.z - z.p.z) * cote.z)
    rang.forEach((f, i) => {
      const ecart = i - (rang.length - 1) / 2, q = lieu(s + 3.4 + Math.abs(ecart) * 0.4, ecart * 1.04)
      f.etat = 'vague'
      f.rival = f.regard = null
      f.assaut = true
      f.but = { ...q, pace: 5.2, yaw: vers + Math.PI, stop: 0.22 }
      t.apres(3.35, () => {
        if (f.etat === 'vague') b.charge(f, q.x, q.z)
      })
    })
  }
  t.foule(0.85)

  function tape(k = 1) {
    tapeur = 0.2
    oren.frappe()
    t.son.tambour(k, dist(t.hero(), TAMBOUR) * 0.22)
  }
  t.plan([
    { de: [TAMBOUR.x - 4.2, 2.6, TAMBOUR.z + 2.4], vers: [C.x, 1.2, C.z], de2: [TAMBOUR.x - 3.2, 2.2, TAMBOUR.z + 1.4], fov: 44, s: 5, dur: true, quand: [[0.3, () => tape(1)], [1.7, () => tape(1)], [3.1, () => tape(1)], [4.4, () => tape(1)]], dit: [[0.8, 'rino', 'Il tape, ils frappent. Il respire, ils respirent.']] },
    { de: [O.x - 4, 1.7, O.z - 1.7], vers: [O.x - 0.2, 1.25, O.z + 0.7], de2: [O.x - 3.5, 1.65, O.z - 1.3], fov: 42, s: 6.2, dit: [[0.2, 'Gombei', 'On marche entre deux coups, et on pose quand ça tombe. C’est comme rentrer un buffet.'], [4, 'takeru', 'Avec cent personnes contre le buffet.']] },
  ], () => {
    etape = 'marche'
    avant = 2.4
    t.lentille()
  })

  function coup() {
    tape(1)
    tapes++
    const h = t.hero(), s = loin(h), abri = baisse && tenu > 0.1 && dedans(h), juste = abri && tenu < 0.62
    // Everybody within sight strikes on the beat.
    for (const f of b.tous) if (f.etat === 'lutte' && f.fige <= 0 && f.style && f.style !== 'etendard' && f.arme && rnd() < 0.85) b.joue(f, f.style + (rnd() < 0.5 ? '.coup1' : '.coup2'), { fade: 0.08, vite: 1.25, au: 0.45, quand: () => f.rival && dist(f.p, f.rival.p) < 2.6 && b.impact(f, f.rival) })
    t.secoue(abri ? 0.35 : 0.9)
    t.ui.etat.peau && (abri ? (t.ui.etat.peau.bon = 1) : (t.ui.etat.peau.rate = 1))
    if (abri) {
      bons++
      for (let i = 0; i < 4; i++) t.apres(0.05 * i, () => t.son.bois(1, 0.9))
      for (const f of debout()) t.dust.copeaux(f.p.x, f.p.y + 1.1, f.p.z, { n: 1, force: 2, size: 0.06 })
      if (juste) {
        // Whoever leaned on the doors loses their balance.
        const tombe = b.tous.filter((f) => f.etat === 'lutte' && dist(f.p, h) < 5.4).slice(0, 3)
        tombe.forEach((f) => b.assied(f))
        const lui = debout().length < 8 && bons % 3 === 0 && portes.find((f) => f.etat === 'terre')
        if (lui) b.releve(lui), t.apres(1, () => (lui.etat = 'tortue'))
      }
    } else {
      rates++
      const f = debout()[Math.floor(rnd() * debout().length)]
      if (f && (essai < 2 || rates % 2)) {
        b.libre(f)
        b.assied(f)
      }
      t.ui.etat.choc = 1
      t.son.impact(0.9)
      // Seven of them, then the noise says it alone.
      const mot = b.time > dit && t.pioche('tambour.rate', RATE)
      if (mot) {
        dit = b.time + 5
        t.crie(...mot)
      }
    }
    mesure = (MESURES.filter(([at]) => at <= s).at(-1) ?? MESURES[0])[1] * aise
    // Half way, the boy misses a beat: he saw them coming.
    faux = s > 11 && tapes % 5 === 3
    avant = mesure * (faux ? 1.45 : 1)
    if (faux && !run.fauxDit) {
      run.fauxDit = true
      t.apres(mesure * 0.9, () => t.crie('rino', 'Il a hésité. Il nous a vus. Ne bouge pas, il va taper.'))
    }
  }
  const MOTS = [
    [5, [['takeru', 'Ça sent la soupe. Qui a de la soupe ?'], ['Gombei', 'C’est la porte. J’ai cuisiné devant pendant vingt ans.']]],
    [12, [['Une voix', 'Vous allez où, avec vos portes ?'], ['hero', 'Voir le tambour.'], ['Une voix', 'Dites-lui que j’ai mal au bras.']]],
    [19, [['rino', 'Ses mains. Regarde ses mains. Il a enroulé ses manches autour des baguettes.']]],
  ]
  function ronde() {
    etape = 'garde'
    baisse = false
    t.foule(0.5)
    b.ardeur = 0.6
    t.ui.etat.peau = null
    t.plan([
      { de: [TAMBOUR.x + 6.7, 1.62, TAMBOUR.z + 1.25], vers: [TAMBOUR.x + 3.2, 1.38, TAMBOUR.z - 0.15], fov: 42, s: 4.4, dur: true, dit: [[0.3, 'Sumie', 'Vous venez le frapper ?'], [2.4, 'hero', 'Lui parler.']], quand: [[0, () => t.pose(TAMBOUR.x + 5.5, TAMBOUR.z + 0.2, OUEST)], [0.8, () => tape(0.8)], [2.6, () => tape(0.8)]] },
      // Someone here already gave their name to the hero, on the ridge.
      ...(amis[0] ? [{ de: [TAMBOUR.x + 5.6 * Math.cos(-0.833), 1.4, TAMBOUR.z + 5.6 * Math.sin(-0.833)], vers: [TAMBOUR.x + 3.4 * Math.cos(-0.833), 1.32, TAMBOUR.z + 3.4 * Math.sin(-0.833)], fov: 36, s: 7.6, dit: [[0.3, amis[0], 'Toi, tu m’as demandé comment je m’appelais. Sur la crête. Personne ne demande ça avant un examen.'], [4, 'hero', amis[0] + '.'], [5.2, amis[0], 'Poussez-vous, vous autres. C’est de la visite.']], quand: [[1.4, () => tape(0.8)], [3.7, () => tape(0.8)], [6, () => tape(0.8)]] }] : []),
      { de: [TAMBOUR.x + 5.3, 1.35, TAMBOUR.z + 1.15], vers: [TAMBOUR.x + 3.2, 1.36, TAMBOUR.z + 0.05], fov: 38, s: 4.6, vide: 2, dit: [[0.2, 'Sumie', 'Il parle plus. Depuis ce matin, il tape. On lui a mis de l’eau dans la bouche à la cuillère.']], quand: [[1.2, () => tape(0.8)], [3.2, () => { for (const [i, f] of garde.entries()) f.but = { ...posOuverte(i), pace: 1.6 } }]] },
      { de: [TAMBOUR.x + 0.9, 1.5, TAMBOUR.z + 3.4], vers: [TAMBOUR.x - 0.9, 1.22, TAMBOUR.z + 0.4], de2: [TAMBOUR.x + 0.5, 1.45, TAMBOUR.z + 3], fov: 40, s: 5, dit: [[0.5, 'oren', 'Pardon. Je ne peux pas vous parler, je tape.'], [3.5, 'hero', 'Arrête-toi.']], quand: [[0, () => { t.pose(PRES.x, PRES.z, PRES.yaw); oren.regarde(null) }], [0.3, () => tape(0.9)], [2.4, () => tape(0.9)], [3.4, () => { oren.leve(0.55); oren.regarde({ ...PRES, y: t.sol(PRES.x, PRES.z) + 1.5 }) }]] },
      { de: [TAMBOUR.x - 0.1, 1.44, TAMBOUR.z + 1.72], vers: [TAMBOUR.x - 1.16, 1.42, TAMBOUR.z], de2: [TAMBOUR.x - 0.2, 1.44, TAMBOUR.z + 1.56], fov: 34, s: 5, dit: [[0.3, 'oren', 'J’ai fait un bruit et ils ont couru. Si je fais un silence, ils font quoi ?']], quand: [[3.9, () => { oren.regarde(null); tape(0.9) }]] },
    ], () => {
      t.pose(PRES.x, PRES.z, PRES.yaw)
      oren.regarde({ ...PRES, y: t.sol(PRES.x, PRES.z) + 1.5 })
      t.lentille()
      etape = 'parle'
      const beignet = run.beignet || ctx.save?.flags?.['col.attente'] === 'beignet'
      t.choix([
        { nom: 'C’est qui, le rhume ?', note: 'parler d’autre chose' },
        { nom: beignet ? 'Tes beignets, tu les aimes à quoi ?' : 'Tu as mangé ?', note: 'parler doucement' },
        null,
        { nom: 'Montre tes mains.', note: 'parler de lui' },
      ], (k) => {
        run.oren = ['rhume', beignet ? 'beignet' : 'faim', '', 'mains'][k]
        t.dis({
          rhume: [['oren', 'Wakaba. Elle est allergique à l’herbe. On lui a dit qu’on allait se battre dans un pré, elle a dit « ah ».'], ['Wakaba', 'J’ai dit « ah non ».'], ['oren', 'J’ai raté un coup. Là. Vous avez entendu ? J’ai raté un coup, et personne n’est tombé.']],
          beignet: [['oren', 'À… la patate douce. Pourquoi ?'], ['hero', 'On me l’a apprise, celle-là. Pour quelqu’un qui aurait très peur.'], ['oren', 'Ça se voit tant que ça ? J’ai raté un coup. Et personne n’est tombé.']],
          faim: [['oren', 'Une prune. Hier. Le noyau est encore dans ma joue. Je ne savais pas où le poser, tout le monde me regardait.'], ['hero', 'Donne.'], ['oren', 'Merci. Oh. J’ai raté un coup. Et personne n’est tombé.']],
          mains: [['oren', 'C’est le tambour, il est neuf. On m’a dit qu’il fallait le faire. Je ne savais pas que ça se faisait avec la peau des autres.'], ['rino', 'Des deux côtés, en plus. Tu continues, je te bande en marchant.'], ['oren', 'Vous m’avez fait rater un coup. Et personne n’est tombé.']],
        }[run.oren], () => t.dis([['hero', 'Alors tape moins vite. Juste moins vite.'], ['oren', 'Moins vite que quoi ?'], ['hero', 'Que moi.']], ralentit))
      })
    })
  }
  const posOuverte = (i) => { const a = -1.25 + (2.5 * i) / 6, k = i < 3 ? -0.55 : i > 3 ? 0.55 : 0.8; return { x: TAMBOUR.x + 3.7 * Math.cos(a + k), z: TAMBOUR.z + 3.7 * Math.sin(a + k), yaw: Math.atan2(Math.cos(a), Math.sin(a)) } }
  function ralentit() {
    etape = 'lent'
    lent = { i: 0, t: 0, faute: 0 }
    oren.leve(1)
    oren.regarde(null)
    tape(0.9)
    b.ardeur = 1
    t.foule(0.75)
  }
  // One hand on the wood: each beat of the hero comes later than the last one.
  function lenteur(dt, input) {
    const T = LENT[lent.i], k = (lent.t += dt) / T
    t.ui.etat.peau = Object.assign(t.ui.etat.peau ?? {}, { avance: Math.min(1, k) })
    t.ui.etat.touche = { text: lent.i ? 'Plus tard que la dernière fois' : 'Tape quand le cercle touche la peau', garde: k > 0.84 }
    const bon = k > 0.8 && k < 1.24
    if (input.pressed && bon) {
      t.ui.etat.peau.bon = 1
      lent.i++
      lent.t = 0
      tape(1 - 0.09 * lent.i)
      t.foule(0.7 * (1 - lent.i / LENT.length))
      const mot = { 2: ['oren', 'Ils ralentissent. Eux aussi, ils ralentissent.'], 4: ['Sumie', 'Regarde le grand, là-bas. Il attend le coup pour taper. Il l’attend.'], 6: ['oren', 'Et si je n’en fais plus du tout ?'] }[lent.i]
      if (mot) t.crie(...mot)
      if (lent.i >= LENT.length) return silence()
    } else if (input.pressed || k >= 1.24) {
      t.ui.etat.peau.rate = 1
      lent.t = 0
      lent.faute++
      lent.i = Math.max(0, lent.i - 1)
      tape(1)
      t.secoue(0.4)
      if (b.time > dit) {
        dit = b.time + 1.5
        t.crie('oren', input.pressed ? 'Ça, c’est plus vite. Je connais, « plus vite ».' : 'Vous n’avez rien fait. Alors j’ai tapé. Pardon.')
      }
    }
    const but = 1 - 0.94 * (lent.i / LENT.length)
    b.tempo += (but - b.tempo) * (1 - Math.exp(-dt * 2.2))
  }
  function silence() {
    etape = 'silence'
    oren.leve(0)
    oren.humeur = 'doute'
    oren.regarde({ x: PRES.x + 1.2, y: t.sol(PRES.x, PRES.z) + 1.5, z: PRES.z + 0.6 })
    run.tambour = { bons, rates }
    run.rompus = (run.rompus ?? 0) + rates
    t.ui.etat.peau = t.ui.etat.touche = null
    b.tempo = 0.045
    t.foule(0)
    const calme = () => {
      b.tempo = 1
      for (const f of b.tous) if (f.etat === 'lutte') {
        b.libre(f)
        f.etat = 'libre'
        f.rival = f.but = f.elan = null
        f.assaut = false
        f.regard = null
      }
    }
    const chercheurs = b.tous.filter((f) => f.etat === 'lutte' && dist(f.p, C) < 13)
    t.plan([
      { de: [TAMBOUR.x + 2.6, 1.9, TAMBOUR.z + 2.6], vers: [C.x - 6, 0.9, C.z], de2: [TAMBOUR.x + 6.4, 2.9, TAMBOUR.z + 3.2], fov: 50, s: 6, dur: true, dit: [[3.6, 'Quelqu’un', '…C’est la pause ?']], quand: [[4.8, calme]] },
      { de: [G.p.x - 2.5, 1.4, G.p.z - 0.7], vers: [G.p.x, 1.3, G.p.z], suit: () => G.p, haut: 1.28, fov: 38, s: 5, dit: [[0.3, 'Gombei', 'Personne ne bouge ! J’ai fait tomber ma clef !'], [3.2, 'Quelqu’un', 'Quel genre de clef ?']], quand: [[0.1, () => { if (G.etat === 'terre') b.releve(G); G.regard = null }]] },
      { de: [G.p.x - 1.3, 1.7, G.p.z + 5.2], vers: [G.p.x + 2.4, 1, G.p.z - 0.6], de2: [G.p.x - 0.6, 1.9, G.p.z + 4.4], fov: 46, s: 6.4, dur: true, quand: [[0, () => chercheurs.forEach((f, i) => t.apres(0.06 * i, () => (f.tenue = i % 3 ? 'cherche' : 'rendu')))]], dit: [[0.4, 'Gombei', 'Longue. Avec un ruban. Elle tourne deux fois à gauche.'], [3.4, 'rino', 'Cent trente personnes qui cherchent une clef dans l’herbe. Je n’ai rien donné à personne, je le jure.']] },
      { de: [TAMBOUR.x - 0.1, 1.3, TAMBOUR.z + 1.95], vers: [TAMBOUR.x - 1.15, 1.36, TAMBOUR.z], de2: [TAMBOUR.x - 0.3, 1.34, TAMBOUR.z + 1.75], fov: 36, s: 5.4, quand: [[1.2, () => t.son.gravier(0.5)], [2.9, () => (t.son.gravier(1), t.secoue(0.5))]], dit: [[0.3, 'oren', 'C’est long, un silence.'], [2.6, 'oren', 'Pardon. Ça, c’est pas moi.']] },
      { de: [C.x + 2, 1.6, C.z - 4], vers: [C.x - 6, 5, C.z - 26], de2: [C.x + 2.3, 1.4, C.z - 3.4], fov: 54, s: 3.6, dur: true, quand: [[0.2, () => (t.son.eboulement(4.5), t.secoue(1), t.foule(1))], ...[0, 1, 2, 3, 4, 5].map((i) => [0.3 + 0.45 * i, () => { t.secoue(1); for (let k = 0; k < 6; k++) t.dust.voile(C.x - 22 + 6 * k, t.sol(C.x - 22 + 6 * k, C.z - 24 + 3 * i), C.z - 24 + 3 * i, 3, { n: 2, size: 5.5, life: 6, alpha: 0.55, vz: 3 }) }])] },
      { de: [takeru.x - 2.4, 1.6, takeru.z - 0.3], vers: [takeru.x, 1.4, takeru.z], de2: [takeru.x - 2.1, 1.5, takeru.z], fov: 40, s: 2.8, dur: true, quand: [[0, () => takeru.regarde({ x: takeru.x - 3, z: takeru.z })], [0.4, () => t.secoue(1)], [1.5, () => t.secoue(1)]], dit: [[0.3, 'takeru', 'La pente ! Tout le monde dehors ! Vers moi !']] },
    ], () => (etape = 'fini'))
  }

  return {
    get etat() { return { etape, avant, mesure, baisse, tenu, s: loin(t.hero()), milieu, portes: debout().length, lent, LENT, bons, rates, tapes, appuis: appui.total, releves, passage } },
    update(dt, time, input) {
      if (etape === 'fini') return { done: true }
      if (tapeur > 0) tapeur -= dt
      const h = t.hero()
      if (etape === 'lent') {
        lenteur(dt, input)
        return { hold: true, text: 'Tape chaque fois un peu plus tard.', view: vue() }
      }
      if (etape === 'parle') {
        if ((avant -= dt) < 0) tape(0.7), (avant = 2.4)
        return { hold: true, view: { from: haut([TAMBOUR.x + 0.35, 1.5, TAMBOUR.z + 2.7]), to: haut([TAMBOUR.x - 1.2, 1.24, TAMBOUR.z + 0.4]), fov: 38 } }
      }
      if (etape !== 'marche') return {}
      temps += dt
      depuis = baisse ? 0 : depuis + dt
      const veut = input.held
      if (veut && !baisse) {
        baisse = true
        tenu = 0
        for (const f of debout()) b.joue(f, 'porte.mur', { fade: 0.09, tenir: true })
        t.son.bois(0, 1)
        t.dust.souffle(h.x, h.y, h.z, { n: 6, r: 1.6, size: 0.7 })
      } else if (!veut && baisse) {
        baisse = false
        for (const f of debout()) b.libre(f)
      }
      if (baisse) tenu += dt
      if ((avant -= dt) <= 0) coup()
      t.ui.etat.peau = Object.assign(t.ui.etat.peau ?? {}, { avance: Math.max(0, Math.min(1, 1 - avant / Math.min(mesure, 1.25))) })
      passage = Math.max(0, passage - dt)
      renfort = Math.max(0, renfort - dt)
      const mx = h.x - milieu.x, mz = h.z - milieu.z, md = Math.hypot(mx, mz)
      if (!baisse && md > 0.05) {
        const k = Math.min(1, ((passage ? 2.15 : 1.3) * dt) / md)
        milieu.x += mx * k
        milieu.z += mz * k
      }
      if (!baisse) for (const f of debout()) {
        const row = f.range >> 1, side = f.range % 2 ? 1 : -1
        f.but = { x: milieu.x + dir.x * (1.9 - 1.2 * row) + cote.x * side * 1.35, z: milieu.z + dir.z * (1.9 - 1.2 * row) + cote.z * side * 1.35, yaw: vers + (row === 0 ? 0 : -side * 1.1), pace: 3.4, stop: 0.12 }
        f.regard = null
      }
      const m0 = loin(milieu), hors = !dedans(h)
      const a = lieu(m0 - 0.9, 0.5), c = lieu(m0 - 1.6, -0.5)
      takeru.va(a.x, a.z, 4.6, vers)
      rino.va(c.x, c.z, 4.6, vers)
      // People come in the way, and lean on the doors.
      if ((pas -= dt * b.tempo) < 0) pas = 2.8, barre(m0)
      appui.update(dt * b.tempo, !baisse && avant > 0.55)
      const s = loin(h), ecart = Math.abs((h.x - C.x) * cote.x + (h.z - C.z) * cote.z)
      for (const m of MOTS) if (s > m[0] && !m.dit && !t.parle) {
        m.dit = true
        t.dis(m[1])
      }
      const n = debout().length
      t.ui.etat.troupe = [{ nom: renfort > 3.6 ? 'Porte relevée' : appui.actif ? 'Appui des portes' : 'La tortue', nombre: n + (n > 1 ? ' portes' : ' porte'), valeur: n / 8, bas: n < 4 }]
      t.ui.etat.touche = { text: baisse ? 'Relâche pour avancer' : 'Garde la touche : posez les portes', garde: avant < 0.75 && !baisse }
      run.marche = Math.max(run.marche ?? 0, +s.toFixed(1))
      if (n <= 1) return { failed: 'La tortue n’a plus de carapace. On recule, on ramasse les portes, on recommence.' }
      if (ecart > 9) return { failed: 'Tu es hors des portes, seul au milieu de la mêlée. Takeru te ramène par la ceinture.' }
      if (dist(milieu, TAMBOUR) < 7.4) ronde()
      const text = hors ? 'Tu es devant les portes. Reviens entre elles.' : baisse ? 'Tiens jusqu’au coup.'
        : passage && avant > 0.8 ? 'La voie est libre, avance !'
          : avant > 1.1 && t.ui.etat.front?.cible ? n < 8 && !renfort ? 'Balaie cinq adversaires pour relever une porte.' : 'Frappe deux assaillants à la fois pour accélérer.'
            : 'Avance entre deux coups. Pose les portes avant chaque coup.'
      return { front: degage, hold: baisse, text, meter: Math.max(0, Math.min(1, s / (LOIN - 7))), target: { name: 'Le tambour', x: TAMBOUR.x, z: TAMBOUR.z } }
    },
    clear() { for (const m of MOTS) delete m.dit; delete run.fauxDit },
  }
  function haut([x, y, z]) { return { x, y: t.sol(x, z) + y, z } }
  function vue() {
    const k = lent ? lent.i / LENT.length : 0
    return { from: haut([TAMBOUR.x - 3.4 - 1.2 * k, 2.1 + 1.6 * k, TAMBOUR.z + 2.2]), to: haut([TAMBOUR.x + 6, 1, TAMBOUR.z + 1.4]), fov: 48 }
  }
})
