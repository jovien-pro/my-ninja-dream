import { acte } from '../theatre.js'
import { compagnon } from '../compagnon.js'
import { duo } from './duo.js'
import { DEG, ronde, vagues, wrap } from './ronde.js'
import { barge } from './barge.js'
import { CORPS } from './gens.js'
import { ARME, EPAULE, GARDE, RIPOSTE } from './poses.js'
import { EAU, NORD, PONT, SUD, armee, nous, quelqu_un, rentre, riviere, ruelle, sort, villes } from './lieu.js'

// 2. Back to back. Two armies want the same bridge and the pair stands in the
// middle of it. One stick turns two people.
const { sin, cos, abs, hypot, min, max, exp, PI } = Math
const P = PONT, TABLIER = 1.06
const VAGUES = [
  { accord: 0.22, deux: false, list: [[1.5, 0], [5.5, 0], [9, 35], [12.5, 335], [16, 60, 'maillet'], [18.5, 300], [22, 20], [24.5, 0]] },
  { accord: 0.2, deux: false, trous: [[17, 1.55, true]], list: [[1, 0], [1.2, 180], [4.5, 50], [4.7, 225], [8.5, 310, 'maillet'], [8.7, 140], [12, 70], [14, 250], [17, 20], [17.2, 205], [20.5, 330], [20.7, 150]] },
  { accord: 0.16, deux: true, trous: [[14]], list: [[1, 15], [1.5, 150], [4, 295], [4.4, 170], [7.5, 60, 'maillet'], [7.8, 200], [10.5, 340], [12.5, 125], [12.8, 320], [16, 45], [16.3, 180, 'maillet'], [19, 245], [21, 10], [21.3, 140], [24.5, 70], [25, 215], [28, 300], [28.4, 165], [31.5, 30], [33, 190]] },
  { accord: 0.12, deux: true, trous: [[8], [26]], list: [[1, 0], [1.3, 180], [3.6, 60], [4, 235], [6.6, 320], [7, 125], [9.5, 30, 'maillet'], [10, 200], [12.5, 285], [12.9, 110], [15.5, 0], [16, 170, 'maillet'], [18.5, 65], [19, 240], [21.5, 335], [22, 150], [24.5, 20], [25, 205], [27.5, 300], [28, 115], [30.5, 45], [31, 190], [33.5, 10], [34, 170]] },
]
const ATTENTE = [-68, -34, 0, 34, 68] // where the next ones wait, around each front
const doux = (a, b, k, dt) => a + (b - a) * (1 - exp(-dt * k))

export default acte({ heure: 2, sur: 'Dix heures vingt · canard : présent, mange', nom: 'Dos contre dos', gens: [CORPS.hatsuno, CORPS.masuo] }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard, essai = t.essai
  const depart = min(3, run.dosVague ?? 0), ville = villes(ctx)
  t.pose(P.x, P.z, NORD)
  t.brise(0.9, 0.3, 0.8)
  riviere(t)
  let etape = 'film', k = depart, V = null, age = 0, gel = 0, pause = 0, tombe = 0, compte = 0, lent = false, chocs = 0, parti = false, zoom = 0, glisse = 0, ombre = 0, dernier = null
  const vols = [], slots = [], signes = new Map()

  // ---- who is there
  const fond = armee(t, 0, { n: 24 })
  const tete = armee(t, 0, { n: 20, x0: 50.8, x1: 61.6, lumiere: 0.36 })
  let bas = [], queue = []
  const hatsuno = quelqu_un(t, 'hatsuno', 61.2, 14.6, SUD)
  // Nobody stands in front of the one who commands.
  const seule = () => { for (const f of b.tous) if (f !== hatsuno && !f.camp && f.etat === 'garde' && f.p.x > 59.3 && f.p.x < 63.6 && hypot(f.p.x - 61.6, f.p.z - 15.4) < 2.4) f.p.x -= 2.6 + rnd(), f.but = null }
  seule()
  const amis = nous(t, [[53, 30.6, NORD, 'lance'], [54.6, 30.2, NORD, 'baton'], [56.4, 30.7, NORD, 'lance'], [58.2, 30.3, NORD, 'maillet'], [59.4, 31, NORD, 'baton'], [53.8, 32, NORD, 'porte'], [55.7, 32.2, NORD, 'lance'], [57.4, 32, NORD, 'porte'], [59, 32.1, NORD, 'libre'], [51.8, 31.1, NORD, 'baton'], [60.7, 31.1, NORD, 'libre'], [61.6, 32.2, NORD, 'lance']])
  const heita = compagnon(t, 'heita', 60.05, 25.6, OUEST_), gorobei = compagnon(t, 'gorobei', 52.2, 32.1, NORD), rino = compagnon(t, 'rino', 60.3, 32.5, NORD)

  // ---- the pair
  const FEN = 0.35 + 0.05 * min(2, essai)
  let enTout = 1
  const R = ronde({ x: P.x, z: P.z, cap: depart ? NORD : SUD, accord: VAGUES[k].accord, souffle: 1, poids: [1, 0.75, 0.55, 0.4][min(3, essai)], fenetre: FEN, repit: essai ? 0.5 : 0, sur })
  const D = duo(t, R)
  D.libre = true
  D.hero.place(P.x, P.z + 0.17, SUD)
  D.takeru.place(P.x + 0.1, P.z - 5.2, NORD)
  const phare = t.marque({ kind: 3, x: P.x, z: P.z - 1.3, w: 1, d: 1, colour: [0.35, 0.95, 0.85], value: 1, force: 0 })

  // ---- the ones who come
  const lieu = (deg, r) => ({ x: P.x + max(-3.85, min(3.85, sin(deg * DEG) * r)), z: P.z - cos(deg * DEG) * r })
  function range(deux) {
    const north = ATTENTE.map((d) => ({ deg: d, camp: 0 })), south = ATTENTE.map((d) => ({ deg: 180 + d, camp: deux ? 1 : 0 }))
    for (const s of slots) if (s.f && s.etat !== 'attaque') rends(s)
    slots.length = 0
    slots.push(...north, ...(deux || k > 0 ? south : []))
    for (const s of slots) Object.assign(s, { f: null, etat: 'vide', r: 3.7 + 0.5 * rnd(), pas: 1 + 3 * rnd() })
  }
  // Back to their own end of the bridge, without turning their back at once.
  function rends(s) {
    const f = s.f
    s.f = null
    s.etat = 'vide'
    if (!f || f.etat === 'terre' || f.etat === 'fuite') return
    f.etat = 'garde'
    f.regard = null
    f.alerte = false
    f.but = { ...chez(f.camp), pace: 2.2 }
  }
  // Their end of the bridge: the quay is narrow, and there are houses behind it.
  const chez = (camp) => ({ x: P.x + 7.6 * (rnd() - 0.5), z: camp ? 30.7 + 1.55 * rnd() : 16.7 - 2.1 * rnd(), yaw: camp ? NORD : SUD })
  const pool = (camp) => (camp ? queue : tete)
  const bon = (f) => f.etat === 'garde' && f.arme && f.style !== 'eclaire' && f.style !== 'etendard' && (f.camp ? f.p.z < 32.9 : f.p.z > 14)
  function appelle(s) {
    const q = lieu(s.deg, s.r)
    let best = null, far = 1e9
    for (const f of pool(s.camp)) if (bon(f)) {
      const d = hypot(f.p.x - q.x, f.p.z - q.z)
      if (d < far) far = d, best = f
    }
    if (!best) return
    s.f = best
    s.etat = 'vient'
    best.etat = 'scene'
    best.alerte = true
    best.regard = { x: P.x, z: P.z }
    best.but = { ...q, pace: far > 6 ? 4.6 : 3, stop: 0.2 }
    // Somebody takes the place left at the back of the queue.
    const camp = s.camp, r = ruelle(camp, P.x + (rnd() < 0.7 ? 7 : -7)), f = b.recrute({ camp, x: r.x + r.w * (rnd() - 0.5), z: r.fond, yaw: camp ? NORD : SUD, kit: ['lance', 'lance', 'baton', 'faux', 'maillet', 'sabre'][(rnd() * 6) | 0], extra: ['foulard', ...(camp && rnd() < 0.6 ? ['ceinture'] : [])], couleur: best.tissuDe ?? COUL[camp] })
    f.basse = !!camp && rnd() < 0.6
    f.etat = 'garde'
    sort(t, f, { ...chez(camp), pace: 2.4 })
    pool(camp).push(f)
  }
  function attaque(c) {
    const deg = -c.cap / DEG
    let best = null, note = 1e9
    for (const s of slots) if (s.f && (s.etat === 'attend' || s.etat === 'vient')) {
      const d = abs(wrap((s.deg - deg) * DEG)) + (s.etat === 'vient' ? 0.5 : 0) + (c.qui && s.f === c.qui ? -1.2 : 0)
      if (d < note) note = d, best = s
    }
    const m = t.marque({ kind: 2, x: P.x, z: P.z, w: 5, d: 0.26, yaw: 0, colour: c.arme === 'maillet' ? [1, 0.42, 0.2] : [1, 0.82, 0.5], value: 1, force: 0 })
    signes.set(c, m)
    if (!best) return
    const f = best.f, r = f.style === 'hampe' ? 2.1 : 1.6
    c.slot = best
    c.f = c.qui = f
    best.etat = 'attaque'
    f.but = { ...lieu(deg, r), pace: 3.6, stop: 0.08 }
    f.regard = { x: P.x, z: P.z }
  }
  function trait(c) {
    const m = signes.get(c)
    if (!m) return
    const f = c.f?.p ?? lieu(-c.cap / DEG, 3), dx = P.x - f.x, dz = P.z - f.z, d = hypot(dx, dz) || 1, q = 1 - max(0, c.t) / c.delai
    // It grows from the feet of whoever strikes, and touches when they do.
    const l = max(0.12, q) * (d - 0.35)
    Object.assign(m, { x: f.x + (dx / d) * (0.3 + l / 2), z: f.z + (dz / d) * (0.3 + l / 2), w: l / 2, yaw: Math.atan2(-dz, dx), dirty: true })
    m.force = 0.3 + 0.6 * q
  }
  function lache(c, etat = 'attend') {
    signes.get(c)?.clear()
    signes.delete(c)
    const s = c.slot
    if (!s || s.f !== c.f) return
    s.etat = etat
    if (etat === 'attend') s.f.but = { ...lieu(s.deg, s.r), pace: 2.1, stop: 0.2 }
  }
  // The tool leaves the hands, turns in the air, and stays on the planks.
  function vole(f, dx, dz) {
    const o = b.depose(f)
    if (!o) return
    compte++
    const side = rnd() < 0.5 ? 1 : -1, x = P.x + max(-4.2, min(4.2, f.p.x - P.x + dx * (1 + 1.4 * rnd()) - dz * side * 1.3)), z = f.p.z + dz * (1 + 1.4 * rnd()) + dx * side * 1.3
    vols.push({ o, t: 0, s: 0.62, x0: f.p.x, y0: f.p.y, z0: f.p.z, x, z, y: t.sol(x, z), yaw: o.yaw, tour: side * (7 + 5 * rnd()) })
  }
  function renvoie(c, fort) {
    const f = c.f, dx = -sin(c.cap), dz = -cos(c.cap), cx = P.x + dx * 1.1, cz = P.z + dz * 1.1, y = TABLIER + 1.15
    signes.get(c)?.clear(), signes.delete(c)
    t.dust.choc(cx, y, cz, { n: fort ? 16 : 8, force: fort ? 5 : 3 })
    t.son.acier(0, fort ? 1 : 0.6), t.son.bois(0, 0.9)
    if (!f) return
    vole(f, dx, dz)
    f.flash = 0.3
    b.assied(f)
    b.projette(f, dx * 6, dz * 6, R.double ? 1.95 : fort ? 1.16 : 0.85)
    const s = c.slot
    if (s?.f === f) s.f = null, s.etat = 'vide', s.pas = 0.8 + rnd()
    t.apres(2.2 + 1.5 * rnd(), () => t.alive && b.tous.includes(f) && b.joue(f, 'genou', { fade: 0.4, vite: 1.5, puis: () => { b.fuit(f, f.p.x, f.p.z, { sans: false }), rentre(t, f) } }))
  }
  function sur(type, c) {
    D?.vit(type, c)
    if (type === 'arme') attaque(c)
    else if (type === 'coup') {
      const f = c.f
      if (f && f.style && f.arme && f.etat === 'scene') {
        const nom = f.style + (rnd() < 0.5 ? '.coup1' : '.coup2')
        b.joue(f, nom, { fade: 0.07, vite: min(1.6, (0.5 * t.army.seconds(nom)) / 0.3) })
      }
    } else if (type === 'riposte') {
      gel = c.sur === 'takeru' ? 0.03 : 0.075
      t.secoue(c.sur === 'takeru' ? 0.4 : 0.75)
      renvoie(c, c.sur !== 'takeru')
    } else if (type === 'pare' || type === 'recule') {
      const f = c.f, dx = -sin(c.cap), dz = -cos(c.cap)
      t.son.bois(0, 0.85), t.dust.copeaux(P.x + dx * 1.1, TABLIER + 1.15, P.z + dz * 1.1, { n: 4, force: 2.2, size: 0.07 })
      t.secoue(type === 'recule' ? 0.7 : 0.3)
      if (f?.etat === 'scene') b.joue(f, f.style + '.touche', { fade: 0.05 }), (f.vx = dx * 3.4), (f.vz = dz * 3.4)
      lache(c)
    } else if (type === 'touche') {
      t.son.impact(0.55), t.secoue(1.2)
      gel = 0.06
      lache(c)
      ombre = 0.5
      if (c.trou) t.apres(0.9, () => mensonge())
    } else if (type === 'signe') {
      if (c.signe === 1) t.son.corde(520, 0, 0.18)
      else if (c.signe === 2) t.son.haleine(1)
      else {
        // His heels slide, three times, closer and closer.
        for (const s of [0, 0.22, 0.34]) t.apres(s, () => t.son.gravier(0.3 + s))
        t.apres(0.39, () => t.son.gravier(0.7))
      }
      // On his left he still parries like anyone. That is what makes it strange.
      if (c.signe === 2 && k > 1) R.menace({ cap: R.tak + 32 * DEG, delai: 1.3 })
    } else if (type === 'glisse') {
      t.son.bois(0, 0.7), t.son.chute(0), t.secoue(0.6)
      t.apres(0.9, () => mensonge())
    } else if (type === 'avant') {
      t.son.clochette(0), t.son.signe(3)
      run.avant = (run.avant ?? 0) + 1
      if (!run.avantDit) (run.avantDit = 1), t.dis([['takeru', 'Vous avez bougé avant que je glisse.', { mood: 'doute' }], ['hero', 'J’ai entendu ta semelle.'], ['takeru', 'Vous écoutez mes semelles ?'], ['hero', 'Seulement la droite.']])
    } else if (type === 'apres') {
      t.son.bois(0, 1), (run.apres = (run.apres ?? 0) + 1)
      if (!run.apresDit) (run.apresDit = 1), t.dis([['takeru', 'J’allais le faire.', { mood: 'épuisé' }], ['hero', 'Je sais.']])
    } else if (type === 'rate') run.rates = (run.rates ?? 0) + 1
    else if (type === 'assis') {
      etape = 'tombe'
      tombe = 0
      t.foule(0)
      t.son.chute(0)
      for (const s of slots) if (s.f) (s.f.alerte = false), (s.f.but = null)
      for (const m of signes.values()) m.clear()
      signes.clear()
      t.dis([['Un soldat', t.pioche('dos.assis', ['Vous voulez de l’eau ?', 'On vous attend, prenez votre temps.', 'Ils font une pause. On fait une pause ?', 'Il reste de l’eau. Elle est tiède, je préviens.']) ?? 'De l’eau ?', { mood: 'doute' }]])
    }
  }
  function mensonge() {
    if (run.humide) return
    run.humide = 1
    t.dis([['takeru', 'Ce n’est rien. J’ai glissé. Le pont est humide.', { mood: 'épuisé' }], ['hero', 'C’est un pont.', { mood: 'peine' }], ['takeru', 'Voilà.']])
  }

  // ---- the story of the phase
  function commence(i) {
    k = run.dosVague = i
    R.accord = VAGUES[i].accord
    if (i) R.souffle = max(R.souffle, 0.7)
    range(VAGUES[i].deux)
    // Three falls, and one in three of them stays home to look for his other shoe.
    V = vagues(R, VAGUES[i].list.filter((c, n) => essai < 3 || n % (essai < 5 ? 3 : 2) < (essai < 5 ? 2 : 1)), {})
    enTout = V.reste
    age = 0
    etape = 'vague'
    D.libre = false
    t.lentille()
    t.foule([0.4, 0.5, 0.75, 1][i])
    if (i === 2) t.apres(3, () => t.crie('Une voix du nord', ville.nord.plainte, { mood: 'colère' }))
    if (i === 3) {
      t.apres(2.5, () => t.crie('Une voix du sud', ville.sud.plainte, { mood: 'colère' }))
      // Around the pair the two fronts have found each other.
      const nord = tete.filter(bon).slice(0, 7), sud = queue.filter(bon).slice(0, 7)
      nord.forEach((f, n) => b.charge(f, P.x + (n % 2 ? 1 : -1) * (3.2 + rnd()), P.z + 4))
      sud.forEach((f, n) => b.charge(f, P.x + (n % 2 ? 1 : -1) * (3.2 + rnd()), P.z - 4))
      b.ardeur = 0.55
    }
  }
  function finVague() {
    etape = 'repos'
    pause = 1.4
    if (k === 0) t.dis([['takeru', 'Pardon. Excusez-moi. On ne va pas s’excuser toute la nuit.'], ['hero', 'Moi, je n’ai pas demandé pardon.', { mood: 'ruse' }]], () => (parti = true))
    else if (k === 1) bascule()
    else if (k === 2) t.dis([['takeru', 'Ils veulent se battre entre eux.', { mood: 'doute' }], ['hero', 'Oui.'], ['takeru', 'Et nous, on est sur le passage.'], ['hero', 'Tu étais pressé ?']], () => (parti = true))
    else fin()
  }
  // Ours come running back over the bump, and what pushes them is lit at the knees.
  function bascule() {
    etape = 'film'
    for (const s of slots) if (s.f) rends(s)
    bas = armee(t, 1, { n: 22, x0: 67.4 })
    queue = armee(t, 1, { n: 20, x0: 50.8, x1: 61.6, lumiere: 0.75, recul: 1 })
    // He comes to the corner of his lane, and nobody walks in front of him.
    const masuo = quelqu_un(t, 'masuo', 64.7, 33.3, OUEST_ - 0.75), tard = queue.filter((f) => f.p.x > 58)
    masuo.but = { x: 63.9, z: 32.3, pace: 0.7, yaw: OUEST_ - 0.75 }
    for (const f of queue) if (!tard.includes(f)) t.apres(1.6 + 2.4 * rnd(), () => sort(t, f, { ...chez(1), pace: 1.9 }))
    amis.forEach((f, i) => { f.but = { x: P.x - 3.1 - 0.5 * rnd(), z: P.z - 1.2 + 0.46 * i, pace: 3.2 + rnd(), stop: 0.2, yaw: OUEST_ } })
    rino.va(P.x - 2.1, P.z + 1.5, 4.4)
    gorobei.va(P.x - 2.2, P.z + 2.9, 3.8)
    t.foule(0.9)
    t.son.cor?.(110, 2.4, 0.2)
    t.plan([
      { de: [58.2, 2.1, 26.2], vers: [63.8, 0.9, 33.4], de2: [57.6, 2, 25.4], fov: 42, s: 7.4, dur: true, dit: [[0.4, 'heita', 'Dites ! Ceux de derrière ne sont pas avec ceux de devant !', { mood: 'peur' }], [5.2, 'takeru', 'Ils sont avec qui ?']] },
      { de: [61.3, 2.1, 30], vers: [63.9, 1.4, 32.6], de2: [61.7, 2.1, 30.4], fov: 36, s: 10.6, dur: true, dit: [[0.3, 'heita', 'J’ai demandé. Ils ont dit : contre.'], [3.4, 'Masuo', 'Éteignez-moi les lanternes d’en face. Une par une. On n’est pas pressés, on a dix ans de retard.']] },
      { de: [42.6, 1.7, 20.4], vers: [50.2, 1.2, 25.6], de2: [43.1, 1.65, 20.8], fov: 46, s: 6, dit: [[0.2, 'rino', 'Par la rambarde ! La barge est dessous ! On pousse, on ne discute pas !', { mood: 'colère' }]], quand: [[0, () => { bac(true), rino.geste('talk'), tard.forEach((f) => sort(t, f, { ...chez(1), pace: 2.2 })) }], [0.9, () => amis.forEach((f, i) => t.apres(0.01 + 0.24 * i, () => saute(f, i)))]] },
      { de: [62.2, 2.2, 18.2], vers: [61.2, 1.4, 14.6], de2: [62.1, 2.15, 17.9], fov: 22, s: 5.2, suit: () => hatsuno.p, haut: 1.5, quand: [[0, seule]], dit: [[0.3, 'Hatsuno', 'Le pont, je vous le laisse. C’est la rive d’après que je veux.', { mood: 'colère' }]] },
      { de: [P.x, 7.6, P.z + 0.6], vers: [P.x, 0.4, P.z - 0.1], de2: [P.x, 5.8, P.z + 0.5], fov: 60, s: 3.6, dur: true, quand: [[0.1, () => { for (const f of amis) b.renvoie(f); amis.length = 0; bac(false), abri() }]] },
    ], () => commence(2))
  }
  // Over the rail and down: the barge waits under the bridge.
  function saute(f, i) {
    if (!t.alive || !b.tous.includes(f)) return
    Object.assign(f, { solide: false, sec: true, etat: 'scene', but: null, regard: null, yaw: OUEST_ })
    b.joue(f, 'envol', { fade: 0.12, tenir: true })
    vols.push({ f, t: 0, s: 1.05, x0: f.p.x, y0: f.p.y, z0: f.p.z, x: BAC.x + 2.5 - 0.46 * i, y: EAU + 0.12, z: BAC.z + (i % 2 ? 0.72 : -0.72) })
  }
  // The barge itself, half under the bridge, bow to the west.
  const BAC = { x: 48.6, z: 25.1 }
  let coque = null
  function bac(on) {
    if (on && t.vu && !coque) {
      coque = barge(ctx.root, ctx.game.celMat, { murs: 0 })
      coque.position.set(BAC.x, EAU, BAC.z), (coque.rotation.y = OUEST_)
    }
    if (coque) coque.visible = on
  }
  // The two who do not fight stand against the rail, out of the way of both sides.
  const abri = () => { rino.place(59.9, 26.4, OUEST_), gorobei.place(59.8, 27.4, OUEST_) }
  function fin() {
    etape = 'film'
    b.ardeur = 1
    for (const s of slots) if (s.f) rends(s)
    for (const f of b.tous) if (f.etat === 'lutte') (f.etat = 'garde'), (f.rival = f.regard = null), (f.assaut = false)
    const loin_ = (f) => { if (f.etat !== 'garde' || abs(f.p.x - P.x) > 5.2) return; f.but = { ...chez(f.camp), pace: 1.3 + rnd() } }
    b.tous.forEach(loin_)
    t.foule(0.12)
    t.plan([
      { de: [58.4, 0.35, 26.4], vers: [55.4, 0.9, 23], de2: [57.6, 0.35, 26.8], fov: 46, s: 8.4, dur: true, vide: 1.6, quand: [[0, () => large(58.2, 26.6, 3.4)]], dit: [[0.6, 'takeru', 'Ils reculent.', { mood: 'épuisé' }], [2.5, 'hero', 'Ils prennent de l’élan.'], [5.2, 'takeru', 'Vous pourriez mentir, de temps en temps.']] },
      { de: [57.5, 1.66, 25.1], vers: [60, 1.46, 26.45], de2: [57.75, 1.64, 25.25], fov: 40, s: 6.2, vide: 1.6, quand: [[0, () => large(58.8, 26, 2.2)]], dit: [[0.3, 'heita', `${outils(compte)} par terre, et un casse-croûte entamé. Je mets « divers ».`, { mood: 'doute' }]] },
      { de: [P.x + 0.4, 3, P.z + 7.4], vers: [P.x, 1.4, P.z - 6], de2: [P.x + 0.4, 5.4, P.z + 8.6], fov: 52, s: 5.4, dur: true, dit: [[1, 'hero', 'Ils reculent.', { mood: 'ruse' }]] },
    ], () => (etape = 'fini'))
  }
  // Whoever is still in front of the lens has already gone a few steps.
  function large(x, z, r) {
    for (const f of [...b.tous]) if (!f.nom && hypot(f.p.x - x, f.p.z - z) < r) {
      if (f.etat === 'garde') f.p.z = f.camp ? max(f.p.z, z + r) : min(f.p.z, z - r)
      else b.renvoie(f)
    }
  }
  function question() {
    lent = run.dosDit = true
    ctx.say?.('takeru', 'Vous avez déjà fait ça avec quelqu’un. Vous me laissez la place avant que je la prenne.', { mood: 'doute' })
    t.choix([
      { nom: 'Avec un idiot. Le meilleur.', note: 'dire vrai' },
      { nom: 'Avec une porte.', note: 'esquiver' },
      { nom: 'Caler ton épaule contre la sienne', note: 'ne rien dire' },
      { nom: 'Tourne, au lieu de causer.', note: 'piquer' },
    ], (i) => {
      run.dos = ['idiot', 'porte', 'epaule', 'tourne'][i]
      if (i === 2) D.hero.joue([[0, EPAULE, 20, 0.8], [0.5, GARDE, 8, 0.9]], { fin: 0.9 }), t.son.bois(0, 0.3)
      t.dis([
        [['takeru', 'Il est où, votre idiot ?'], ['hero', 'Pas loin.', { mood: 'peine' }], ['takeru', 'Qu’il se dépêche.']],
        [['takeru', 'Elle s’en est sortie ?'], ['hero', 'Elle s’ouvrait toujours du même côté.'], ['takeru', 'Ça se répare.'], ['hero', 'Je la tiens.']],
        [['takeru', 'Vous êtes tiède. C’est bien. Le dernier mur que j’ai eu était glacé.', { mood: 'calme' }]],
        [['takeru', 'Ah ! Vous, vous n’êtes pas de l’hôpital.', { mood: 'joie' }]],
      ][i])
    })
  }

  // ---- first pictures
  if (depart || essai) t.plan([{ de: [58.6, 2, 27.6], vers: [P.x, 1.2, P.z], de2: [58, 2.1, 27.9], fov: 42, s: 2.6, quand: [[0, () => colle(depart ? NORD : SUD)]], dit: ((l) => (l ? [[0.2, 'takeru', l, { mood: 'doute' }]] : []))(t.pioche('dos.reprise', ['On l’a déjà faite, celle-là ? J’ai l’impression de connaître le bruit.', 'Encore vous. Tant mieux.', 'Cette fois, je tombe à gauche. Pour changer.', 'Vous avez un caillou dans le dos. Ah non. C’est mon sac.'])) }], () => {
    if (depart >= 2) { bas = armee(t, 1, { n: 22, x0: 67.4 }), (queue = armee(t, 1, { n: 20, x0: 50.8, x1: 61.6, lumiere: 0.75 })) }
    if (depart >= 2) {
      for (const f of amis.splice(0)) b.renvoie(f)
      abri(), quelqu_un(t, 'masuo', 63.9, 32.3, OUEST_ - 0.75)
    }
    commence(depart)
  })
  else t.plan([
    // Each lantern of the north opens into five.
    { de: [82, 1.4, 22], vers: [74, 1.4, 15.5], de2: [80.4, 1.5, 22.8], vers2: [72.4, 1.5, 15.5], fov: 46, s: 6.4, dur: true, quand: [[0.8, () => t.foule(0.35)], [1.4, () => fond.forEach((f, i) => t.apres(0.05 * i, () => b.joue(f, f.style === 'eclaire' ? 'eclaire' : f.style + '.garde', { fade: 0.3 })))]], dit: [[0.6, 'heita', 'Quarante-quatre lanternes ! Et personne n’est venu tenir la sienne tout seul !', { mood: 'peur' }]] },
    { de: [62.6, 1.95, 18], vers: [61.2, 1.4, 14.6], de2: [62.5, 1.9, 17.7], fov: 27, s: 3, suit: () => hatsuno.p, haut: 1.4, quand: [[0, seule]], dit: [[0.3, 'Hatsuno', 'Avancez. Ils sont deux.']] },
    { de: [P.x + 1.9, 2.3, P.z + 3.4], vers: [P.x - 0.5, 1.15, P.z - 6], de2: [P.x + 1.7, 2.1, P.z + 2.9], fov: 46, s: 4.4, dur: true, quand: [[0.1, () => { D.takeru.va(P.x, P.z - 0.62, 1.05, NORD); tete.forEach((f) => (f.but = { x: f.p.x + 0.35 * (P.x - f.p.x), z: f.p.z + 1.8, pace: 1, yaw: SUD })) }]], dit: [[0.8, 'hero', 'Derrière la rambarde ! Tous !', { mood: 'colère' }]] },
    { de: [58.9, 1.5, 25.2], vers: [P.x, 1.25, P.z - 0.1], de2: [58.5, 1.5, 24.9], fov: 34, s: 7.8, quand: [[0, () => { D.takeru.place(P.x + 0.04, P.z - 1.25, NORD); D.takeru.va(P.x, P.z - 0.17, 0.8, NORD) }], [1.5, () => { colle(SUD); t.son.bois(0, 0.35), t.secoue(0.3) }]], dit: [[1.6, 'takeru', 'Pardon.'], [3.2, 'hero', 'Pas de quoi.'], [4.9, 'takeru', 'Vous prenez de la place. Restez.']] },
  ], () => commence(0))
  function colle(cap) {
    R.theta = cap, R.tak = wrap(cap + PI)
    D.libre = false
  }

  return {
    get etat() { return { etape, k, age, R, V, etc: slots.map((s) => s.etat), compte, chocs, reste: V?.reste ?? 0 } },
    update(dt, time, input) {
      const vif = gel > 0 ? 0.06 : 1, d = dt * vif * b.tempo
      gel = max(0, gel - dt)
      for (const v of [...vols]) {
        v.t += dt * vif
        const q = min(1, v.t / v.s)
        if (v.f) {
          // Over the rail in one leap, and down among the stretchers.
          v.f.p.set?.(v.x0 + (v.x - v.x0) * q, v.y0 + (v.y - v.y0) * q + 7.4 * q * (1 - q), v.z0 + (v.z - v.z0) * q)
          v.f.gy = v.f.p.y
          if (q >= 1) b.joue(v.f, 'genou', { fade: 0.12, tenir: true }), t.son.bois(5, 0.7)
        } else {
          v.o.p.set(v.x0 + (v.x - v.x0) * q, v.y0 + (v.y - v.y0) * q + 1.7 * 4 * q * (1 - q) + (1 - q) * 0.9, v.z0 + (v.z - v.z0) * q)
          v.o.yaw = v.yaw + v.tour * q
          if (q >= 1) t.son.bois(3, 0.5), t.dust.souffle(v.x, v.y, v.z, { n: 3, r: 0.3, size: 0.4 })
        }
        if (q >= 1) vols.splice(vols.indexOf(v), 1)
      }
      if (etape === 'fini') return { done: true }
      if (etape === 'vague' || etape === 'repos' || etape === 'tombe') {
        const joue = etape === 'vague' && !t.choisit
        if (etape !== 'tombe') R.update(d, t.choisit ? null : input)
        if (joue && (input.pressed || input.strike)) {
          const what = R.appuie()
          if (what === 'riposte') t.son.toc(0)
          else if (what === null) D.hero.joue([[0, ARME, 30, 0.9], [0.1, RIPOSTE, 30, 0.8], [0.34, GARDE, 10]], { fin: 0.5 })
        }
      }
      D.update(d)
      for (const c of R.coups) trait(c)
      for (const s of slots) {
        if (!s.f) { if (etape === 'vague' && (s.pas -= d) < 0) (s.pas = 1.2 + rnd()), appelle(s); continue }
        if (s.f.etat === 'terre') { s.f = null; s.etat = 'vide'; continue }
        if (s.etat === 'vient' && hypot(s.f.p.x - lieu(s.deg, s.r).x, s.f.p.z - lieu(s.deg, s.r).z) < 0.7) s.etat = 'attend'
        // Those who wait never stand still: they look for an opening, like anyone.
        if (s.etat === 'attend' && (s.pas -= d) < 0) {
          s.pas = 1.6 + 2.4 * rnd()
          s.deg += (((s.camp || s.deg > 90 ? 180 : 0) + ATTENTE[slots.indexOf(s) % 5]) - s.deg) * 0.6 + 16 * (rnd() - 0.5)
          s.f.but = { ...lieu(s.deg, s.r + 0.5 * (rnd() - 0.5)), pace: 1, stop: 0.15 }
        }
      }
      // The fight around leaves the pair a circle of planks.
      if (k === 3) for (const f of b.tous) if (f.etat === 'lutte') {
        const x = f.p.x - P.x, z = f.p.z - P.z, l = hypot(x, z)
        if (l < 2.9 && l > 0.01) (f.vx += (x / l) * (2.9 - l) * 26 * d), (f.vz += (z / l) * (2.9 - l) * 26 * d)
        if (abs(f.p.x - P.x) > 4.2 && abs(z) < 9) f.vx -= Math.sign(x) * 14 * d
      }
      if (etape === 'tombe') {
        tombe += dt
        if (tombe > 3.6) return { failed: 'Vous êtes tombés assis en même temps. Un soldat d’en face demande si vous voulez de l’eau.' }
        return { hold: true, view: cadre(dt, time), meter: 0 }
      }
      if (etape === 'film' && !t.film) return {}
      if (etape === 'film') return { hold: true }
      // The light says where our eyes go; the first time he tires, where they should.
      const seul = R.trou.etat !== 'ferme' && R.trou.sans, cap = seul ? R.place : R.theta
      phare.move(P.x - sin(cap) * 1.35, P.z - cos(cap) * 1.35)
      phare.force = doux(phare.force, seul ? 0.75 + 0.25 * sin(time * 7) : k === 0 && age < 14 ? 0.7 : 0.34, 3, dt)
      if (etape === 'repos') {
        if (parti && !t.parle && (pause -= dt) < 0) (parti = false), commence(k + 1)
        t.ui.etat.touche = null
        return { hold: true, text: 'Tenez bon.', meter: R.souffle, view: cadre(dt, time) }
      }
      const avant = age
      age += d
      V.update(d)
      for (const [s, long = 1, sans = false] of VAGUES[k].trous ?? []) if (avant < s && age >= s) R.fatigue(0.01, { long, sans })
      if (k === 1 && !lent && !run.dos && !run.dosDit && age > 9.6 && !R.coups.length && !t.parle) question()
      if (V.fini && !R.coups.length && !t.choisit && !t.parle) finVague()
      // One hint, and only while one learns.
      const pret = R.coups.some((c) => c.etat === 'vient' && c.t < FEN + 0.2 && R.garde(c.cap) === 'hero')
      t.ui.etat.touche = R.ensemble ? { text: 'Ripostez ensemble !', garde: true } : k < 2 || essai ? { text: pret ? 'Maintenant !' : 'Rends le coup quand il part', garde: pret } : null
      t.ui.etat.troupe = [{ nom: R.double ? 'Double riposte' : 'Le pont', nombre: `${V.reste} en face`, valeur: V.reste / enTout, bas: false }]
      return { hold: true, text: k === 0 && age < 16 ? 'Pousse vers celui qui attaque : vous tournez ensemble.' : R.trou.etat !== 'ferme' && k < 2 ? 'Il ne tourne plus avec toi. Viens contre son épaule droite.' : k === 1 ? 'Chacun garde ce qu’il voit. Partagez-vous les côtés.' : k === 2 ? 'Des deux côtés à la fois.' : 'Tiens le milieu du pont.', meter: R.souffle, view: cadre(dt, time) }
    },
    clear() {
      for (const m of signes.values()) m.clear()
      coque?.removeFromParent(), coque?.traverse((m) => m.geometry?.dispose())
    },
  }
  // North is up, always. It comes closer when few are left, and leans to his
  // elbow when something is wrong there, without a word.
  function cadre(dt, time) {
    zoom = doux(zoom, etape === 'tombe' ? 1.5 : (V?.reste ?? 9) < 4 && etape === 'vague' ? 1 : 0, 1.4, dt)
    glisse = doux(glisse, R.trou.k > 0.05 || R.genou > 0 ? 1 : 0, 2.2, dt)
    ombre = max(0, ombre - dt)
    // Takeru's right elbow, from the middle of the pair.
    const ex = 0.6 * cos(R.tak) * glisse, ez = -0.6 * sin(R.tak) * glisse, h = TABLIER, r = 0.03 * sin(time * 0.6)
    // Close, and on the side of his sleeve: a loose lace has to be seen, not told.
    const g = glisse, x = P.x + 0.45 + r, z = P.z + 6.9 - 1.5 * zoom
    return {
      from: { x: x + (P.x + 2.5 * cos(R.tak) - x) * g, y: h + 3.55 - 0.9 * zoom + (2.35 - 3.55 + 0.9 * zoom) * g, z: z + (P.z + 4.1 - z) * g },
      to: { x: P.x + ex, y: h + 1.2 + 0.1 * zoom, z: P.z - 0.4 + ez },
      fov: 52 - 5 * zoom * (1 - g) - 10 * g,
    }
  }
})
const COUL = [0xe6dcc0, 0xa5482c], OUEST_ = PI / 2
const MOTS = ['Zéro', 'Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix', 'Onze', 'Douze', 'Treize', 'Quatorze', 'Quinze', 'Seize', 'Dix-sept', 'Dix-huit', 'Dix-neuf', 'Vingt']
const outils = (n) => (n > 39 ? 'Une quarantaine d’outils' : (n < 21 ? MOTS[n] : n % 10 === 0 ? 'Trente' : (n > 30 ? 'Trente' : 'Vingt') + (n % 10 === 1 ? ' et un' : '-' + MOTS[n % 10].toLowerCase())) + (n > 1 ? ' outils' : ' outil'))
