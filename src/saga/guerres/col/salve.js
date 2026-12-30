import { acte } from '../theatre.js'
import { C, CHEFS, NORD, OUEST, SUD, TENTE, bannieres, compagnon, gombei, laMarmite, laTente } from './lieu.js'

// 6. The army technique. The meadow burns towards the tent of the wounded. A
// hundred and twenty people who know four signs between them, and not the same.
const SIGNES = ['mont', 'riviere', 'vent', 'feu'] // up, right, down, left
const FLECHES = ['↑', '→', '↓', '←']
const X = C.x - 2, Z = C.z + 12.5, FEU0 = C.z - 9, LIMITE = Z - 3.2
const MANCHES = [
  { suite: [0, 1, 0, 2], mot: 'Quatre signes. Tout le monde les a appris à l’école.' },
  { suite: [2, 0, 3, 1, 2], mot: 'Cinq. Regardez votre voisin, pas vos pieds.' },
  // The last one is shown once, then it has to be known by heart.
  { suite: [1, 0, 2, 3, 0, 2], mot: 'Six. Je vous les montre une fois, et après c’est vous le tableau.', tete: 4.2 },
]
const AUTRES = [[1, 3, 0, 2], [0, 3, 2, 1, 2], [3, 2, 0, 1, 3, 2]] // after a fall, other signs

export default acte({ sur: 'Entre l’herbe et la tente', nom: 'Un seul souffle' }, (t) => {
  const { b, run } = t, rnd = t.hasard, essai = t.essai
  t.pose(X, Z - 1.2, NORD)
  t.brise(0.3, 1.9, 1.2)
  const flags = [...bannieres(t, 0, 0.75, C.x + 17), ...bannieres(t, 1, 0.75, C.x - 21)]
  flags.forEach((f) => { f.porteur.p.z += 14; f.porteur.yaw = NORD })
  laTente(t)
  const feu = t.feu({ x0: C.x - 21, x1: C.x + 15, z0: C.z - 17, z1: LIMITE + 3, count: 900 })
  feu.ligne = FEU0 - 3
  feu.force = 1
  // Six ranks, two camps side by side. They will have to mix.
  const rangs = b.escouade({ x: X, z: Z + 0.6, yaw: NORD, cols: 20, ecart: 1.42, rang: 1.32 }), gens = []
  for (let i = 0; i < 118; i++) {
    const q = rangs.spot(i, 118), camp = q.x > X ? 0 : 1, f = b.recrute({ camp, x: q.x + 0.3 * (rnd() - 0.5), z: q.z + 0.3 * (rnd() - 0.5), yaw: NORD + 0.2 * (rnd() - 0.5), kit: 'libre' })
    f.solide = false
    gens.push(rangs.ajoute(f))
  }
  const G = gombei(t, X + 2.6, Z - 0.6, NORD), rino = compagnon(t, 'rino', X - 1.9, Z - 0.9, NORD), takeru = compagnon(t, 'takeru', TENTE.x + 5.6, TENTE.z - 3.6, NORD), sadae = compagnon(t, CHEFS.sadae, X - 3.4, Z - 1.3, SUD), dojima = compagnon(t, CHEFS.dojima, X + 4.4, Z - 1.2, SUD)
  G.etat = 'scene'
  let etape = 'film', manche = 0, suite = [], ici = 0, neutre = true, faute = 0, souffle = 0, temps = 0, dit = 0, fumee = 0, chaleur = 0, vague = 0, brises = 0, reussis = 0, faux = 0, attente = 0, pause = 0, file = null, tete = 0
  t.foule(0.45)
  const halo = t.marque({ kind: 3, x: X, z: feu.ligne, w: 24, d: 9, colour: [1, 0.42, 0.1], value: 1, force: 0.5 })
  const face = { de: [X + 1.6, 2.7, Z - 8.2], vers: [X - 0.3, 1.2, Z + 3.5] }, dos = { de: [X + 5.5, 4.6, Z + 12], vers: [X - 1.5, 1, Z - 14] }

  t.plan([
    { de: [X + 4, 1.4, Z - 3.6], vers: [X - 1, 1.6, Z - 24], de2: [X + 3.4, 1.6, Z - 3.2], fov: 52, s: 2.6, dur: true },
    { de: [X + 3.4, 1.38, Z - 2.7], vers: [X + 2.6, 1.36, Z - 0.6], de2: [X + 3.2, 1.38, Z - 2.4], fov: 38, s: 4.6, dit: [[0.3, 'Gombei', 'Des seaux ! Il n’y a pas de seaux. On a apporté des portes et pas un seau.']] },
    { de: [X - 5, 1.32, Z - 3.9], vers: [X - 2.4, 1.34, Z - 1.3], de2: [X - 4.8, 1.34, Z - 3.7], fov: 40, s: 8.6, quand: [[0, () => (sadae.place(X - 3.6, Z - 1.5, NORD), rino.place(X - 2.4, Z - 1, NORD), dojima.place(X - 1.2, Z - 1.5, NORD))]], dit: [[0.2, 'rino', 'Une armée, ça a bien une technique d’armée.'], [2.8, 'Dojima', 'La nôtre, c’est crier.'], [4.6, 'Sadae', 'Tout le monde ici a appris quatre signes à huit ans. Mont, rivière, vent, feu. Quatre. Je le sais, j’ai corrigé les copies.']] },
    { ...face, fov: 48, s: 4.4, dit: [[0.3, 'hero', 'Alors regardez-moi. Et faites pareil.'], [2.4, 'Quelqu’un', 'Tu es de quel camp, toi ?']], quand: [[0, () => (sadae.place(X - 3.4, Z - 1.3, SUD), dojima.place(X + 4.4, Z - 1.2, SUD), rino.place(X - 1.9, Z - 0.9, NORD))], [2, () => t.foule(0.1)]] },
  ], () => prepare(0))

  function prepare(k) {
    manche = k
    etape = 'signe'
    suite = (essai ? AUTRES : MANCHES.map((m) => m.suite))[k]
    ici = 0
    faute = 0
    souffle = 0
    neutre = false
    attente = pause = 0
    file = null
    tete = MANCHES[k].tete ?? 0
    t.dis([['Sadae', MANCHES[k].mot]])
    peint()
  }
  // By heart: what comes next is hidden, unless it went wrong twice already.
  const cache = (i, faux_) => MANCHES[manche].tete && tete <= 0 && faute < 3 && i >= ici && i !== faux_
  const peint = (faux_ = -1) => { t.ui.etat.signes = suite.map((s, i) => ({ nom: cache(i, faux_) ? 'cache' : SIGNES[s], touche: cache(i, faux_) ? '' : FLECHES[s], etat: i === faux_ ? 'faux' : i < ici ? 'fait' : i === ici ? 'ici' : '' })) }
  // The sign runs through the ranks, from the front to the tent.
  function propage(s, juste = true) {
    const h = t.hero()
    t.son.signe(s)
    for (const f of gens) {
      const d = Math.hypot(f.p.x - h.x, f.p.z - h.z), miroir = manche === 0 && f.camp === 1 && s === 1, sien = juste || rnd() < 0.55 ? s : Math.floor(4 * rnd())
      t.apres(0.05 + 0.045 * d + 0.06 * rnd(), () => f.etat === 'rang' && b.joue(f, 'signe.' + SIGNES[sien] + (miroir && sien === 1 ? 'G' : ''), { fade: 0.13, tenir: true }))
    }
    t.apres(0.35, () => t.son.signe(s))
    if (manche === 0 && s === 1) t.apres(0.6, () => t.foule(0.3))
  }
  const relache = () => gens.forEach((f) => f.etat === 'rang' && f.pose && b.libre(f))
  function rate() {
    faux++
    faute++
    peint(ici)
    propage(suite[ici], false)
    t.son.faux()
    t.ui.etat.choc = 0.5
    feu.ligne += 0.9
    ici = 0
    attente = 0.9
    tete = MANCHES[manche].tete ? 3.4 : 0
    file = null
    if (b.time > dit) {
      dit = b.time + 5
      t.crie(...[['Quelqu’un', 'C’était pas ça ? J’avais fait pareil !'], ['Sadae', 'On efface. On reprend du début, sans soupirer.'], ['Gombei', 'Mes doigts font la porte, je crois. Je les ai trop serrés.']][faute % 3])
    }
  }
  function lache(k) {
    const force = k > 0.86 && k < 1.2 ? 1 : k > 0.6 && k <= 0.86 ? 0.45 : 0.2
    t.ui.etat.peau = t.ui.etat.signes = null
    etape = 'vague'
    vague = 0
    const h = t.hero()
    for (const f of gens) t.apres(0.02 * Math.hypot(f.p.x - h.x, f.p.z - h.z), () => f.etat === 'rang' && b.joue(f, force < 0.3 && rnd() < 0.2 ? 'eternue' : 'salve', { fade: 0.1 }))
    t.son.souffle(2.6, force)
    t.son.impact(force)
    t.foule(force)
    haleines({ croise: manche ? 0.05 : 0.5, fois: force < 1 ? 1 : 2, loin: force < 0.3 ? 6 : force < 1 ? 11 : 30, force: 0.35 + 0.35 * force })
    if (force < 1) {
      feu.ligne += force < 0.3 ? 1 : 0.3
      t.apres(1.4, () => { t.crie(...(k < 0.86 ? ['rino', 'Trop tôt. La moitié n’avait pas fini d’inspirer.'] : ['rino', 'Trop tard. Ils sont violets. Regarde Gombei, il est violet.'])); prepare(manche) })
      return
    }
    reussis++
    manche === 0 ? collision() : manche === 1 ? recul() : dernier()
  }
  function rafale(n = 26, large = 30, z = Z - 2) {
    t.brise(0.1, -5, 1.6)
    brises = 2.6
    for (let i = 0; i < n; i++) {
      const x = X + large * (rnd() - 0.5), y = t.sol(x, z)
      t.dust.voile(x, y + 0.2, z - 4 * rnd(), 0.8, { n: 1, size: 3.4, life: 1.9, alpha: 0.4, vz: -13 })
      t.dust.copeaux(x, y + 1, z, { n: 3, force: 6, size: 0.12, life: 1.6 })
    }
  }
  // What comes out of two hundred cheeks. Taught in front of a mirror, one camp
  // blows to the left and the other to the right, until they mix.
  function haleines({ croise = 0, fois = 1, loin = 30, force = 0.62, attend = 0.25 } = {}) {
    const h = t.hero(), list = []
    for (const f of gens) if (f.etat === 'rang') for (let i = 0; i < fois; i++) list.push({
      x: f.p.x, z: f.p.z - 0.3, y: 1.28 + 0.12 * rnd(), dx: (f.camp ? 1 : -1) * croise + 0.12 * (rnd() - 0.5), dz: -1, loin: loin * (0.8 + 0.4 * rnd()), vite: 14 + 6 * rnd(),
      long: 4 + 6 * rnd(), large: 0.05 + 0.09 * rnd() ** 2, attend: attend + 0.02 * Math.hypot(f.p.x - h.x, f.p.z - h.z) + 0.55 * i + 0.25 * rnd(), force: force * (0.6 + 0.4 * rnd()),
    })
    t.vent(list)
  }
  // Two winds learned in two schools meet above the flames.
  function collision() {
    rafale(10)
    t.plan([
      { ...dos, de: [X + 3, 3.4, Z + 7], fov: 52, s: 3.4, dur: true, quand: [[0.8, () => { t.secoue(1); t.son.impact(1); for (let i = 0; i < 20; i++) { const a = i * 0.7, q = 0.4 * i; t.dust.voile(X + q * Math.sin(a), t.sol(X, Z - 9) + 0.2 * i, Z - 9 + q * Math.cos(a), 0.8, { n: 1, size: 3.6, life: 2.4, alpha: 0.45, colour: 0x8a7a66, vx: 6 * Math.cos(a), vz: -6 * Math.sin(a) }) } }]], dit: [[1.6, 'Dojima', 'Il est parti où, le vent ?']] },
      { de: [X - 0.4, 1.7, Z - 4.4], vers: [X - 2, 1.4, Z + 1], fov: 44, s: 5.6, dit: [[0.2, 'Quelqu’un', 'La rivière, c’est à droite !'], [1.8, 'Quelqu’un d’autre', 'Chez nous, c’est à gauche. Elle est à gauche, la rivière. On la voit de la fenêtre !']] },
      { de: [X - 2.5, 1.5, Z + 0.3], vers: [X - 3.4, 1.38, Z - 1.3], fov: 38, s: 5.2, quand: [[0, () => dojima.place(X - 1.9, Z - 1.6, SUD)]], dit: [[0.3, 'Sadae', 'Ah. J’enseignais face aux élèves. C’est moi. Vous l’avez tous apprise à l’envers.']] },
      { de: [X - 2.3, 1.62, Z + 0.7], vers: [X - 2.65, 1.36, Z - 1.5], fov: 42, s: 8.4, dit: [[0.2, 'Dojima', 'Alors on fait quoi ? On vote ?'], [2.4, 'Sadae', 'On se mélange. Un d’ici, un de là-bas. Chacun regarde son voisin et fait comme lui.'], [6.4, 'Dojima', 'Et le voisin, il fait comme qui ?']], quand: [[0, () => { rino.place(X - 0.2, Z - 2, OUEST); sadae.place(X - 3.4, Z - 1.3, SUD) }], [3.4, melange]] },
    ], () => {
      feu.ligne = Math.max(feu.ligne, FEU0 + 1.5)
      rino.place(X - 1.9, Z - 0.9, NORD)
      prepare(1)
    })
  }
  // Every other person changes places with someone of the other camp.
  function melange() {
    const g = gens.filter((f) => f.camp === 0), d = gens.filter((f) => f.camp === 1), n = Math.min(g.length, d.length)
    relache()
    for (let i = 0; i < n; i += 2) {
      const a = rangs.places.get(g[i]), c = rangs.places.get(d[i])
      rangs.places.set(g[i], c)
      rangs.places.set(d[i], a)
    }
    t.foule(0.35)
    t.brise(0.2, 1.6, 1.2)
  }
  function recul() {
    rafale(26)
    t.plan([
      { ...dos, fov: 52, s: 5, dur: true, quand: [[0.5, () => (feu.recule = 6)], [0.6, () => t.secoue(0.8)], [2.2, () => t.foule(1)]], dit: [[2.4, 'Quelqu’un', 'Ça a marché ! Ça a marché, on recommence !']] },
      { de: [TENTE.x + 7.6, 1.7, TENTE.z - 6], vers: [TENTE.x + 4.6, 1.2, TENTE.z - 2.6], fov: 42, s: 8.6, quand: [[0.6, () => (t.brise(-0.6, 3.6, 1.7), t.son.souffle(3, 0.6))], [1.6, () => (feu.recule = -5.5)]], dit: [[0.4, 'takeru', 'Le vent tourne. Je le sens, il me rentre dans le dos.'], [3.2, 'Une voix sous la tente', 'On peut aider ? J’ai encore une main.'], [6, 'takeru', 'Asseyez-les. Tous. Ils ont tous une main.']] },
    ], () => {
      blesses()
      prepare(2)
    })
  }
  // The thirty-one, seated in front of the tent, make the signs too.
  function blesses() {
    for (let i = 0; i < 31; i++) {
      const f = b.recrute({ camp: i % 2, x: TENTE.x + 6 + 1.05 * (i % 9), z: TENTE.z - 3.4 + 1.1 * Math.floor(i / 9), yaw: NORD, kit: 'libre', extra: ['brassard'] })
      f.etat = 'scene'
      f.solide = false
      b.joue(f, 'rendu', { fade: 0, tenir: true })
      f.assis = true
    }
  }
  function dernier() {
    run.salve = { faux, reussis, temps: Math.round(temps) }
    rafale(60, 38)
    etape = 'final'
    halo.force = 0
    const B = flags[3].porteur?.p ?? { x: C.x - 21, z: C.z + 14 }, lit = () => compagnon(t, 'kiyose', B.x + 2.1, B.z + 0.3, OUEST)
    // Two of them went to look, right behind the fire.
    const soupe = () => {
      const pot = laMarmite(t, { x: X - 0.5, z: Z - 8.6, yaw: 0.5 })
      pot.couvercle?.position.set(0.62, 0.03, 0.1)
      gens.slice(0, 2).forEach((f, i) => {
        b.libre(f)
        f.etat = 'scene'
        f.p.set(X - 0.5 + (i ? 0.72 : -0.66), t.sol(X - 0.5, Z - 8.6), Z - 8.35 + 0.2 * i)
        f.regard = { x: X - 0.5, z: Z - 8.6 }
        b.pose(f)
        b.joue(f, 'cherche', { fade: 0, tenir: true })
      })
    }
    // Wet grass, no more flames: it goes up all along the slope, all at once.
    const vapeur = () => { for (let i = 0; i < 46; i++) { const x = feu.x0 + (feu.x1 - feu.x0) * ((i + rnd()) / 46), z = feu.ligne - 1 - 5 * rnd(); t.dust.voile(x, t.sol(x, z) + 0.3, z, 0.7, { n: 1, size: 4.6, life: 5, alpha: 0.5, colour: 0xd8d2c6, vz: -2.6 }) } }
    const eteint = () => { feu.recule = 14; feu.meurt = true }
    t.plan([
      { ...face, de: [X + 0.4, 2.2, Z - 6.4], fov: 46, s: 2.4, dur: true, quand: [[0.1, () => t.secoue(1)]] },
      // The lens is on their side: it sees them blow, then goes with the wind.
      { de: [X + 11, 1.2, Z - 3.9], vers: [X - 3, 1.6, Z + 1.5], de2: [X + 11.6, 1.5, Z - 3.4], vers2: [X - 3, 1.1, Z - 20.5], fov: 50, s: 6, quand: [[1.3, eteint], [0.1, () => { haleines({ fois: 3, loin: 36, force: 0.75, attend: 0 }); for (const f of flags) f.goal = 1, f.rage = 1 }], [1.7, vapeur], [0.3, () => rafale(60, 40, Z - 6)], [1.2, () => rafale(50, 40, Z - 13)], [2.1, () => (rafale(40, 40, Z - 20), t.son.impact(1))], [3.4, () => t.foule(0)]] },
      { de: [X - 1.4, 0.9, Z - 11.6], vers: [X - 0.5, 0.85, Z - 8.6], de2: [X - 1.8, 1.3, Z - 12.4], vers2: [X - 0.2, 1.15, Z - 6], fov: 46, s: 8.4, dit: [[0.8, 'Quelqu’un', 'La marmite est entière !'], [2.8, 'Quelqu’un d’autre', 'Elle est bonne ?'], [4.6, 'Quelqu’un', 'Elle est fumée.']], quand: [[0, soupe], [5.4, () => { t.foule(0.6); for (const f of gens) if (rnd() < 0.5) t.apres(rnd(), () => b.joue(f, 'acclame', { fade: 0.2 })) }]] },
      { de: [B.x + 4.3, 1.62, B.z + 1.5], vers: [B.x - 0.4, 2.3, B.z - 0.3], de2: [B.x + 3.9, 1.6, B.z + 1.35], fov: 44, s: 2.6, dur: true, quand: [[0, () => lit()]] },
      { de: [B.x + 0.5, 1.5, B.z + 1.05], vers: [B.x + 2.1, 1.42, B.z + 0.3], fov: 36, s: 5, dit: [[0.3, 'kiyose', 'Le vent a tout déplié. Je peux lire, d’ici. Il me faut juste mon nez.']] },
    ], () => (etape = 'fini'))
  }

  return {
    get etat() { return { etape, manche, suite, ici, souffle, neutre, attente, ligne: feu.ligne, LIMITE } },
    update(dt, time, input) {
      if (etape === 'fini') return { done: true }
      temps += dt
      if (brises > 0 && (brises -= dt) <= 0) t.brise(0.3, 1.9, 1.2)
      feu.plie += ((brises > 0 ? 1 : 0) - feu.plie) * (1 - Math.exp(-dt * 3))
      if (feu.recule) {
        const pas = Math.sign(feu.recule) * Math.min(Math.abs(feu.recule), dt * 4.5)
        feu.recule -= pas
        feu.ligne -= pas
        if (Math.abs(feu.recule) < 0.01) feu.recule = 0
      }
      if (feu.meurt) feu.force = Math.max(0, feu.force - dt * 0.6)
      halo.move?.(X, feu.ligne - 1)
      if ((fumee -= dt) < 0 && feu.force > 0.1) {
        fumee = 0.16
        const x = feu.x0 + (feu.x1 - feu.x0) * rnd(), z = feu.ligne - 1 - 3 * rnd()
        t.dust.voile(x, t.sol(x, z) + 1.2, z, 0.8, { n: 1, size: 4.4, life: 6, alpha: 0.42, colour: 0x3f3935 })
        for (let i = 0; i < 3; i++) t.dust.add(1, feu.x0 + (feu.x1 - feu.x0) * rnd(), t.sol(x, z) + 1, feu.ligne - 2 * rnd(), rnd() - 0.5, 2 + 2 * rnd(), 1.4, 1.6 + rnd(), 0.03, 0xffa040, { drag: 0.3, fall: -0.6 })
      }
      if (etape === 'final' || etape === 'film' || t.film) return {}
      if (etape === 'vague') return { hold: true, view: vue(dos, 52) }
      feu.ligne += dt * (0.13 + 0.045 * manche)
      chaleur = (feu.ligne - FEU0 + 3) / (LIMITE - FEU0 + 3)
      if (feu.ligne > LIMITE) return { failed: 'Les herbes du premier rang ont pris. On recule, on tape dessus avec les vestes, on recommence.' }
      if (attente > 0) {
        if ((attente -= dt) <= 0) peint()
        return { hold: true, view: vue(face, 48), text: 'On reprend du premier signe.', meter: Math.max(0, 1 - chaleur) }
      }
      if (ici < suite.length || pause > 0) {
        if (ici >= suite.length) {
          pause -= dt
          return { hold: true, view: vue(face, 48), text: 'Inspirez.', meter: Math.max(0, 1 - chaleur) }
        }
        const fort = Math.hypot(input.x, input.y) > 0.5
        if (tete > 0 && (tete -= dt) <= 0) peint()
        if (!fort) neutre = true
        else if (neutre) {
          neutre = false
          file = Math.abs(input.x) > Math.abs(input.y) ? (input.x > 0 ? 1 : 3) : input.y > 0 ? 0 : 2
        }
        // The next sign waits for the last one to reach the tent.
        if ((pause -= dt) <= 0 && file !== null) {
          const k = file
          file = null
          if (k === suite[ici]) {
            propage(k)
            ici++
            pause = 0.72
            peint()
            rino.geste('montre')
          } else rate()
        }
        t.ui.etat.touche = null
        return { hold: true, view: vue(face, 48), text: tete > 0 ? 'Retiens la suite.' : 'Fais les signes dans l’ordre, avec les directions.', meter: Math.max(0, 1 - chaleur) }
      }
      // Everyone breathes in as long as the button is held.
      if (input.held) {
        if (!souffle) {
          t.son.corde(147, 0, 1)
          t.foule(0)
        }
        souffle += dt
      } else if (souffle) return lache(souffle / 2.3), { hold: true, view: vue(face, 48) }
      const k = souffle / 2.3
      if (k > 1.45) return lache(k), { hold: true, view: vue(face, 48) }
      t.ui.etat.peau = Object.assign(t.ui.etat.peau ?? {}, { avance: Math.min(1, k) })
      if (k > 0.86 && k < 1.2) t.ui.etat.peau.bon = 1
      t.ui.etat.touche = { text: souffle ? (k > 0.84 ? 'Relâche !' : 'Tenez l’air…') : 'Garde la touche : inspirez', garde: !souffle || k > 0.84 }
      return { hold: true, view: vue(face, 48 - 5 * Math.min(1, k)), text: 'Garde appuyé. Relâche quand le cercle touche la peau.', meter: Math.max(0, 1 - chaleur) }
    },
  }
  function vue({ de, vers }, fov) {
    const [a, c] = [de, vers].map(([x, y, z]) => ({ x, y: t.sol(x, z) + y, z }))
    return { from: a, to: c, fov }
  }
})
