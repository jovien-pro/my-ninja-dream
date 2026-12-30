import { Group, Vector3 } from 'three'
import { Batch, CLOTH, V, WOOD, array, tint } from '../../../geo.js'
import { acte } from '../theatre.js'
import { compagnon } from '../compagnon.js'
import { table } from '../armee/cuisine.js'
import { RONDE } from '../armee/lanternes.js'
import { DEBOUT, LIBRE, double, pose } from '../double.js'
import { CORPS } from './gens.js'
import { DEPOSE, ENCAISSE, GENOU, HALE, SOUFFLE } from './poses.js'
import { barge } from './barge.js'
import { lacet } from './duo.js'
import { corde } from './tables.js'
import { ABORD, COURANT, EAU, EST, GUE, NORD, OUEST, SUD, TISSUS, armee, heros, quelqu_un, riviere } from './lieu.js'

// 4. Emptying the quivers. One rule, and everybody obeys it: whatever shines is
// shot at. So the barge goes in the dark, and somebody else has to shine.
const { sin, cos, abs, hypot, min, max, exp, PI, floor } = Math
const DEPART = 66, BASCULE = 82.6, ARRIVEE = 91.8
const NOIR = 7 // metres of dark she needs around her
const TOTAL = 240, PAR = 15, VISE = 1.7, VOL = 1.5, R = 3
const CORDE = 6.1 // from her middle to whoever pulls
const EPAVES = [16, 41, 66, 90], LACETS = [70.5, 78.2]
const TABLE = { x: 79, z: 27.5 } // laid for a hat, two hours ago
const PAS = 0.92 // between two lanterns on their cord
const doux = (a, b, k, dt) => a + (b - a) * (1 - exp(-dt * k)), rampe = (x) => { const k = min(1, max(0, x)); return k * k * (3 - 2 * k) }
const couloir = (x) => 25.4 - 1.3 * rampe((x - 69) / 9)
// The same rope, one shoulder lower: the moment when she really moves.
const ARRACHE = pose(HALE, {
  hanches: [0, 0.27, -0.22, -0.3, -0.16, 0], torse: [-0.66, -0.16, 0], tete: [0.5, 0, 0],
  pg: [-0.12, 0, -0.42, 0.05, 0], pd: [0.13, 0, 0.44, -0.12, -0.4],
})
// The rope held in front, in both hands, by someone who was not ready for it.
const RECOIT = pose(DEBOUT, {
  hanches: [0, 0.08, 0.03, 0.03, 0, 0], torse: [-0.08, 0, 0], tete: [-0.22, 0, 0],
  d: [0.13, 0.2, -0.36, 0.9, -0.8, 0.2, 0.4, 0.2, 0.9], g: [-0.13, 0.17, -0.36, -0.9, -0.8, 0.2, -0.4, 0.2, 0.9],
})

// Five lanterns folded flat on their planks, tied with the cord that joins them.
function paquet() {
  const b = new Batch()
  for (let k = 0; k < 5; k++) {
    const y = 0.02 + 0.05 * k, d = 0.012 * sin(k * 4)
    b.box(d, y, 0, 0.46, 0.022, 0.3, tint(0x7a5530, 0.86 + 0.09 * k), 0.008, WOOD)
    b.box(d, y + 0.022, 0, 0.3, 0.02, 0.27, tint(0xf0dcae, 0.98 - 0.05 * (k % 2)), 0.006, CLOTH)
  }
  for (const x of [-0.12, 0.12]) b.pipe([V(x, -0.002, -0.16), V(x, 0.26, -0.165), V(x, 0.268, 0), V(x, 0.26, 0.165), V(x, -0.002, 0.16), V(x, -0.006, 0), V(x, -0.002, -0.16)], 0.007, 0xd2bd8c, CLOTH, 5)
  b.pipe(array(15, (i) => V(0.05 * sin(i * 0.9), 0.272 + 0.002 * i, 0.05 * cos(i * 0.9))), 0.006, 0xd2bd8c, CLOTH, 5)
  return b
}
function bois() {
  const w = new Batch()
  w.place(0, 0.02, 0, [0.05, 0, 0.07], () => { w.box(0, 0, 0, 0.9, 0.035, 0.24, 0x5a4636, 0.006, WOOD); w.box(0.25, 0.03, 0.04, 0.07, 0.05, 0.5, 0x463629, 0.008, WOOD) })
  return w
}

export default acte({ heure: 2, sur: 'Deux heures · canard : présent, sous les flèches', nom: 'Vider les carquois', gens: ['yaichi', 'mineko', 'grand', 'michio', 'yaeko', 'tsuneo', 'archer', 'tokumatsu', 'masuo'].map((k) => CORPS[k]) }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard, celMat = ctx.game?.celMat, vu = t.vu, flags = ctx.save?.flags ?? {}
  // 0 from the bridge, 1 from the ford, 2 alone with the rope.
  const reprise = min(2, run.bougies ?? 0), scene = new Group(), W = new Vector3()
  if (vu) ctx.root.add(scene)
  let bx = [DEPART, 73.6, BASCULE][reprise], bz = couloir(bx), etape = 'film', temps = [0, 48, 110][reprise], coups = 0
  let carquois = [TOTAL, 150, 30][reprise], reste = [12, 8, 0][reprise], portees = min(3, reste), occupe = 0, plongee = 0, noir = 0, force = 0, elan = 0, dernier = -9, maintenant = 0
  t.pose(bx - 5.4, bz - 1.6, EST)
  t.brise(0.5, 0.2, 0.6)
  const { M, canard } = riviere(t)
  // What was heard once is not said again after a fall.
  const une = (cle, list) => { const l = t.pioche('bougies.' + cle, [list]); if (l) t.dis(l) }

  // ---- the two banks: everybody behind, fifteen bows in front
  for (const camp of [0, 1]) {
    for (const f of armee(t, camp, { n: camp ? 17 : 18, x0: camp ? 70 : 62.5, x1: camp ? 90 : 82.5, lumiere: camp ? 0.5 : 0.34 })) f.p.z = camp ? Math.min(f.p.z + 0.95, f.p.x > 82.6 ? 31.95 : 32.6) : f.p.z - 1.15, f.hx = null
    armee(t, camp, { n: 9, recul: 1, lumiere: 0.3 })
  }
  const rives = [[0, 72], [1, 80]].map(([camp, cx]) => ({
    camp, cx, etat: 'attend', t: 2.5 + 2.6 * camp, vue: { x: cx, z: 24 }, cible: null, tir: null,
    gens: array(PAR, (i) => {
      const x = cx + (i - 7) * 1.26 + 0.16 * (rnd() - 0.5), z = (camp ? 31.32 : 16.6) + 0.14 * (rnd() - 0.5), yaw = camp ? NORD : SUD
      const f = !camp && i === 7 ? quelqu_un(t, 'archer', x, z, yaw) : b.recrute({ camp, x, z, yaw, kit: 'arc', extra: ['foulard', ...(rnd() < 0.3 ? ['chapeau'] : [])], couleur: TISSUS[camp] })
      f.etat = 'garde'
      f.alerte = true
      return f
    }),
  }))
  const archer = rives[0].gens[7], toku = quelqu_un(t, 'tokumatsu', 70.8, 15.5, SUD), masuo = quelqu_un(t, 'masuo', 80.6, 32.3, NORD)

  // ---- the barge, and who is in it
  const B = vu ? barge(scene, celMat) : null, amarre = vu ? corde(scene, celMat) : null, posee = vu ? corde(scene, celMat) : null
  if (posee) posee.visible = false
  const coque = { p: { x: bx, y: EAU, z: bz }, yaw: EST } // what an arrow stays on
  const gens = ABORD.map(([qui, a, z, geste, yaw]) => {
    const f = quelqu_un(t, qui, bx + a, bz + z, yaw)
    f.etat = 'scene'
    f.solide = false
    f.sec = f.tient = true
    b.joue(f, geste, { fade: 0, tenir: true })
    return { f, a, z, h: geste === 'couche' ? 0.2 : 0.085, yaw }
  })
  const rino = compagnon(t, 'rino', bx - 0.15, bz, OUEST)
  let rinoYaw = OUEST
  rino.monte = () => ({ x: bx - 0.15, y: EAU + 0.085, z: bz, yaw: rinoYaw })
  const piles = []
  if (vu) {
    const m = new Group()
    paquet().mesh(m, celMat)
    for (let i = 0; i < 12; i++) {
      const g = m.clone()
      scene.add(g)
      piles.push(g)
    }
  }
  const o79 = vu ? table(scene, celMat, { menu: 4, seed: 5 }) : null
  const epaveBois = vu ? new Group() : null
  if (vu) bois().mesh(epaveBois, celMat)

  const H = heros(t), T = double(t, 'takeru', bx + CORDE, bz, EST), lace = lacet(T, celMat)
  H.tient(LIBRE), T.tient(HALE)
  T.pas = H.pas = (x, z) => M.rond(x, z, 0.35)
  const traine = () => ({ x: bx + CORDE, y: EAU, z: bz + 0.1, yaw: EST, v: 0 })
  T.porte = traine
  const suivre = H.porte
  H.porte = () => (etape === 'hale' ? traine() : etape !== 'jeu' && t.film ? { v: 0 } : suivre())
  let main = null // the folded lanterns in the hand of the hero
  if (vu) main = new Group(), paquet().mesh(main, celMat), main.scale.setScalar(0.62), H.objet('g', main, { p: [0.02, -0.12, 0.03], tour: [0.2, 0.3, 1.35] })

  // ---- everything that shines on the water
  const feux = [], cordons = []
  const allume = (o) => {
    const f = { on: true, vx: COURANT * 0.62, ne: maintenant, ph: rnd() * 6, quoi: 'lanterne', ...o }
    f.l = t.lampes.pose({ x: f.x, y: f.y ?? EAU + 0.04, z: f.z, yaw: rnd() * 0.6 - 0.3, taille: 1, feu: f.on ? 1 : 0, force: 1, ...o.lampe })
    if (f.quoi === 'epave' && vu) f.g = epaveBois.clone(), scene.add(f.g)
    feux.push(f)
    return f
  }
  const loinBarge = (f) => hypot(max(0, abs(f.x - bx) - 1.2), f.z - bz)
  const vives = () => feux.filter((f) => f.on)
  function eteint(f, d = 6) {
    if (!f.on) return
    f.on = false
    f.l.but = 0
    t.son.meche(d)
    t.dust.souffle(f.x, EAU + 0.36, f.z, { n: 3, r: 0.05, size: 0.3, colour: 0xd8d4cc, force: 0.35, life: 1.5, alpha: 0.4 })
  }
  function epave(x = 102, z = 21 + 6 * rnd(), vx = COURANT) { return allume({ x, z, vx, quoi: 'epave', lampe: { taille: 0.8 } }) }
  // Too much dark for too long: somebody throws them a lantern to see by.
  function lance(camp) {
    const f = rives[camp].gens[camp ? 12 : 11], a = { x: f.p.x, y: 2.1, z: f.p.z }, q = { x: min(97, bx + NOIR + 2.6 + 1.5 * rnd()), z: bz + 3 * (rnd() - 0.5) }
    const l = allume({ ...a, quoi: 'jetee', vol: 0, de: a, vers: q, lampe: { sorte: RONDE, taille: 0.95 } })
    l.x = a.x, l.z = a.z
    if (!run.jetee) run.jetee = 1, t.dis(camp ? [['Masuo', 'On n’y voit rien. Prêtez-leur une lanterne.']] : [['Tokumatsu', 'Je n’y vois rien. Envoyez une lanterne.'], ['Un archer', 'C’est la mienne.']])
  }

  // ---- fifteen bows that think as one
  const bande = (r, f, delai) => t.apres(delai, () => {
    if (r.etat !== 'vise' && !r.scene) return
    f.regard = r.vue
    b.joue(f, 'arc.coup2', { fade: 0.22, vite: (1.7 * 0.615) / (VISE + 0.05), au: 0.615, quand: () => r.tir && decoche(r, f) })
  })
  function decoche(r, f) {
    const { tir } = r, d = hypot(tir.x - f.p.x, tir.z - f.p.z), a = 6.283 * rnd(), q = R * Math.sqrt(rnd()), s = r.camp ? 1 : -1
    const but = tir.barge ? { x: bx + 0.3 + 5.2 * (rnd() - 0.5), y: EAU + 0.62 + 0.62 * rnd(), z: bz + s * 1.27 } : { x: tir.x + q * sin(a), y: EAU - 0.5, z: tir.z + q * cos(a) }
    t.fleches?.tire({ x: f.p.x - 0.6 * sin(f.yaw), y: f.p.y + 1.75, z: f.p.z - 0.6 * cos(f.yaw) }, but, { life: VOL * (0.94 + 0.1 * rnd()), high: 1.6 + 0.16 * d + rnd(), stay: tir.barge ? 900 : 0.02, land: tir.barge ? (p) => (t.dust.copeaux(p.x, p.y, p.z, { n: 3, force: 1.8, size: 0.06 }), coque) : (p) => {
      if (rnd() < 0.35) M.rond(p.x, p.z, 0.45)
      t.dust.souffle(p.x, EAU + 0.05, p.z, { n: 2, r: 0.05, size: 0.26, colour: 0xe4f0f2, force: 1.9, life: 0.45, alpha: 0.55 })
      return null
    } })
  }
  const lache = (r, attend) => {
    for (const f of r.gens) if (f.pose === 'arc.coup2') b.libre(f)
    Object.assign(r, { etat: 'attend', t: attend, cible: null })
  }
  function cherche(r, autour = null) {
    const c = autour ?? { x: r.cx, z: 24 }, autre = rives[1 - r.camp].cible
    return vives().filter((f) => f.vol === undefined && f.x > 60.5 && f.x < 101 && (!autour || hypot(f.x - c.x, f.z - c.z) < 7)).sort((p, q) => hypot(p.x - c.x, p.z - c.z) + (p === autre ? 9 : 0) - hypot(q.x - c.x, q.z - c.z) - (q === autre ? 9 : 0))[0]
  }
  function rive(r, dt) {
    r.t -= dt
    if (r.etat === 'attend') {
      // Nobody bends a bow while a question is waiting for its answer.
      if (cause) return void (r.t = max(r.t, 0.8))
      if (r.t > 0 || carquois <= 0) return
      const c = cherche(r)
      if (!c) return void (r.t = 0.3)
      Object.assign(r, { etat: 'vise', cible: c, tir: null, t: VISE + 0.5 * min(1, t.essai) })
      Object.assign(r.vue, { x: c.x, z: c.z })
      t.son.bande(hypot(t.hero().x - r.cx, t.hero().z - (r.camp ? 32 : 16)))
      for (const f of r.gens) bande(r, f, r.t - VISE + 0.32 * rnd())
      return
    }
    // They follow the light, and lose it, and look for another one close by.
    if (!r.cible.on) {
      const c = cherche(r, r.vue)
      if (!c) {
        lache(r, 1.3 + rnd())
        const l = t.pioche('perdu' + r.camp, r.camp ? ['Elle était là !', 'Quelqu’un souffle. Je vous dis que quelqu’un souffle.'] : ['Elle était là, chef.', 'On tire sur le noir ?', 'J’ai une crampe pour rien.'])
        if (l && !t.parle && !cause) t.crie(r.camp ? 'Au sud' : 'Au nord', l)
        return
      }
      r.cible = c
    }
    const c = r.cible
    r.vue.x = doux(r.vue.x, c.x, 5, dt), r.vue.z = doux(r.vue.z, c.z, 5, dt)
    if (r.t > 0) return
    const touche = loinBarge(c) < NOIR
    r.tir = { x: c.x + c.vx * VOL, z: c.z, barge: touche }
    r.etat = 'attend'
    r.t = 5.2 + 1.2 * rnd()
    r.cible = null
    carquois = max(0, carquois - PAR)
    t.apres(0.2, () => t.son.arcs(8))
    t.volee({ x: r.tir.x, z: r.tir.z, r: R, n: 0, life: VOL + 0.2, eau: EAU, marque: !touche, impact: (v) => tombe(v, touche) })
  }
  function tombe(v, touche) {
    const h = t.hero(), d = hypot(h.x - v.x, h.z - v.z)
    t.son.plouf(d, 0.5)
    for (const f of feux) if (hypot(f.x - v.x, f.z - v.z) < R + 0.4) t.apres(0.25 * rnd(), () => eteint(f, d))
    if (hypot(canard.x - v.x, canard.z - v.z) < 3.6) canard.plongeon()
    if (touche) return percee()
    if (d < R - 0.2 && etape === 'jeu') {
      run.touchees = (run.touchees ?? 0) + 1
      plongee = 1.2
      t.secoue(0.5), t.son.plouf(0, 1), M.rond(h.x, h.z, 1.4)
      t.dust.souffle(h.x, EAU + 0.1, h.z, { n: 14, r: 0.5, size: 0.5, colour: 0xe4f0f2, force: 2.6, life: 0.7, alpha: 0.6 })
      H.joue([[0, DEPOSE, 30, 0.7]], { fin: 1.1 })
      if (portees) reste -= portees, portees = 0, t.crie('hero', t.pioche('mouille', ['Mouillées. Toutes.', 'Celles-là ne s’allumeront plus.']) ?? 'Mouillées !', { mood: 'colère' })
    } else if (!touche && !run.quinze && etape === 'jeu' && !cause && !t.parle) run.quinze = 1, t.dis([['takeru', 'Quinze flèches pour une bougie.', { mood: 'doute' }], ['hero', 'Il nous reste des bougies.']])
  }
  function percee() {
    coups++
    run.barge = (run.barge ?? 0) + 1
    force = 1
    t.secoue(0.6), t.son.bois(3, 1), t.apres(0.08, () => t.son.bois(4, 0.8)), t.son.clochette(4)
    if (coups < 3) une('percee' + coups, [
      [['rino', 'Une dans le bois, deux dans ma couverture ! Éloigne-moi ça !', { mood: 'colère' }]],
      [['Mineko', 'J’ai retrouvé ma sandale. Il y a une flèche dedans.', { mood: 'doute' }], ['rino', 'Encore une volée, et je les rends à l’envoyeur !', { mood: 'colère' }]],
    ][coups - 1])
  }

  // ---- one button: blow, or lay
  const poupe = () => ({ x: bx - 3.9, z: bz })
  function guirlande() {
    const h = t.hero(), s = -sin(h.yaw), c = -cos(h.yaw), l = [], p0 = { x: h.x + 0.9 * s, z: h.z + 0.9 * c }
    portees--, reste--, actes++
    occupe = 0.55
    run.guirlandes = (run.guirlandes ?? 0) + 1
    H.joue([[0, DEPOSE, 20, 0.8]], { fin: 0.85 })
    t.son.corde(240, 0, 0.4)
    for (let i = 0; i < 5; i++) {
      const x = min(101, max(60.9, p0.x + i * PAS * s)), z = min(30.1, max(18, p0.z + i * PAS * c))
      const f = allume({ x, z, on: false, glisse: { x: p0.x, z: p0.z, k: -0.13 * i } })
      l.push(f)
      t.apres(0.28 + 0.13 * i, () => { f.on = true, f.ne = maintenant, f.l.but = 1, t.son.allume(1 + i), M.rond(f.x, f.z, 0.5) })
    }
    if (vu) { const g = corde(scene, celMat); g.children.forEach((m) => m.scale.set(0.45, 0.45, 1)); cordons.push({ g, a: l[0], z: l[4] }) }
  }
  function souffle(f) {
    actes++
    occupe = 0.42
    run.soufflees = (run.soufflees ?? 0) + 1
    H.joue([[0, SOUFFLE, 24, 0.8]], { fin: 0.5 })
    t.apres(0.13, () => {
      t.son.souffle(0.5)
      for (const q of feux) if (q.on && hypot(q.x - f.x, q.z - f.z) < 1.5) eteint(q, 0)
    })
  }

  // ---- the films
  const deux = (hx, hz, hy, tx, tz, ty) => { H.place(hx, hz, hy), T.porte = null, T.place(tx, tz, ty) }
  const retour = () => { T.porte = traine, T.tient(HALE), T.regarde(null), H.regarde(null), H.tient(LIBRE), T.humeur = H.humeur = 'calme' }
  const ouverture = () => {
    const l = epave(79.5, 21.6, -0.5)
    for (const r of rives) r.scene = true
    // Rule of the night, told once by thirty people: something shines, it rains.
    const tous = () => rives.forEach((r) => {
      r.tir = { x: l.x - 0.9, z: l.z }
      Object.assign(r.vue, { x: l.x, z: l.z })
      r.gens.forEach((f) => bande(r, f, 0.3 * rnd()))
    })
    return [
      { de: [bx - 2.6, 1.2, bz - 6.5], vers: [bx - 2.05, 0.6, bz - 2.4], de2: [bx - 2.4, 1.15, bz - 5.9], fov: 38, s: 12.2, quand: [[0, () => { deux(bx - 2.75, bz - 2.35, EST + 0.4, bx - 1.45, bz - 2.45, OUEST - 0.3), T.tient(DEBOUT), T.regarde({ x: bx - 2.75, y: 1, z: bz - 2.35 }), H.regarde({ x: bx - 1.6, y: 1, z: bz - 2.5 }) }], [7.7, () => (H.humeur = 'peine')]], dit: [
        [0.4, 'takeru', 'Il en restait soixante, après la fête. Personne ne les a réclamées. Vous faites une drôle de tête.'], [7.7, 'hero', 'C’est la fumée.', { mood: 'peine' }], [9.9, 'takeru', 'Elles ne sont pas allumées.', { mood: 'doute' }]] },
      { de: [bx - 3.4, 1.75, bz - 2.3], vers: [bx - 0.3, 1.35, bz], de2: [bx - 3, 1.7, bz - 2.2], fov: 38, s: 6, quand: [[0, () => { retour(), H.place(bx + CORDE - 0.7, bz - 1.3, EST), (rinoYaw = PI / 2 - 0.5) }]], dit: [[0.3, 'rino', 'Je traverse avec six blessés et sans lumière. Si quelqu’un m’éclaire, je mords.', { mood: 'ruse' }]] },
      { de: [84.6, 1.5, 24.8], vers: [73, 1.1, 18.4], de2: [83.6, 1.35, 24.4], vers2: [72.6, 1.1, 18.6], fov: 48, s: 6.6, dur: true, quand: [[1, tous], [1, () => t.son.bande(6)], [2.85, () => t.son.arcs(6)], [2.8, () => t.volee({ x: l.x - 0.9, z: l.z, r: R, n: 0, life: VOL + 0.1, eau: EAU, marque: false, impact: (v) => tombe(v, false) })]], dit: [[0.3, 'Tokumatsu', 'Une lumière. Tirez.']] },
      { de: [bx + CORDE + 3, 1.08, bz - 2.3], vers: [bx + CORDE - 0.5, 0.72, bz - 0.55], fov: 40, s: 6.2, quand: [[0, () => { retour(), H.place(bx + CORDE - 0.7, bz - 1.3, EST - 0.1), H.regarde({ x: 79, y: 0.4, z: 21.6 }), T.regarde({ x: 79, y: 0.4, z: 21.6 }) }]], dit: [[0.3, 'takeru', 'Ils tirent sur tout ce qui brille.', { mood: 'peur' }], [3.6, 'hero', 'Alors on va briller ailleurs.']] },
    ]
  }
  function commence() {
    retour()
    for (const r of rives) r.scene = false, r.tir = null, lache(r, 2.2 + 2.4 * r.camp)
    for (const f of vives()) eteint(f, 20)
    t.lentille()
    t.foule(0.1)
    rinoYaw = OUEST
    etape = reprise === 2 ? 'hale' : 'jeu'
    if (etape === 'hale') seul()
  }

  // ---- the reversal: a lantern, a duck, somebody who puts his bow down
  function bascule() {
    etape = 'bascule'
    run.bougies = 2
    for (const r of rives) lache(r, 99), (r.scene = true), (r.tir = null)
    for (const f of vives()) eteint(f, 20)
    t.foule(0)
    portees = reste = 0
    bx = max(bx, BASCULE)
    bz = couloir(bx)
    canard.x = canard.x0 = GUE.x, canard.z = canard.z0 = GUE.z, canard.etat = 'nage', canard.t = 9
    const l = allume({ x: GUE.x + 1.25, z: GUE.z + 0.1, vx: -0.24, tete: true }), avec = (r, tir) => { r.tir = tir, Object.assign(r.vue, { x: GUE.x, z: GUE.z }), r.gens.forEach((f) => f !== archer && bande(r, f, 0.4 * rnd())) }
    const haut_ = () => rives.forEach((r) => r.gens.forEach((f) => { f.regard = r.vue, Object.assign(r.vue, { x: GUE.x, z: GUE.z }), b.joue(f, 'arc.bande', { fade: 0.5, tenir: true }) }))
    const tx = () => bx + CORDE
    // He is a farmer. Water does not carry him: he goes in up to the belt.
    const eau = () => {
      archer.etat = 'scene', archer.regard = null, archer.alerte = archer.solide = false, archer.sec = archer.tient = true
      b.depose(archer)
      b.joue(archer, 'chasse', { fade: 0.25, tenir: true })
      gue = { k: 0, x: archer.p.x, z: archer.p.z }
    }
    t.plan([
      { de: [GUE.x - 0.5, 0.42, GUE.z + 1.75], vers: [GUE.x + 0.25, 0.14, GUE.z], de2: [GUE.x - 0.35, 0.36, GUE.z + 1.45], fov: 34, s: 5, dur: true, quand: [[0, () => { haut_(), H.place(bx + CORDE - 0.4, bz - 1.2, EST) }], [2.6, () => { l.vx = 0, canard.regarde({ x: l.x, z: l.z }, 6), canard.crie(0.7), M.rond(GUE.x + 0.4, GUE.z, 0.6) }]] },
      { de: [72.2, 1.55, 20], vers: [71.6, 1.4, 16.2], de2: [72.05, 1.52, 19.5], fov: 34, s: 10, quand: [[0, () => { t.son.bande(8), (toku.regard = { x: archer.p.x, z: archer.p.z }) }], [7.5, () => (b.joue(archer, 'arc.baisse', { fade: 0.2, tenir: true }))]], dit: [
        [0.3, 'Tokumatsu', 'La lumière, au milieu. Tirez.'], [3.3, 'Un archer', 'Il y a un canard.'], [5.6, 'Tokumatsu', 'Et alors ?'], [7.5, 'Un archer', 'Il mange mes haricots.']] },
      { de: [71.2, 1.52, 19.2], vers: [71.9, 1.42, 16.6], de2: [71.3, 1.5, 18.8], fov: 32, s: 6.9, dit: [[0.3, 'Tokumatsu', 'C’est une lumière ennemie !', { mood: 'colère' }], [3, 'Un archer', 'C’est un canard. Attendez qu’il ait fini.']] },
      { de: [78.3, 0.16, 24.9], vers: [73.4, 0.3, 19.6], de2: [78.1, 0.1, 25.2], vers2: [75.1, -0.05, 22.8], fov: 40, s: 7.4, dur: true, quand: [[0, eau]], dit: [[2.6, 'Un archer', 'Allez. Va-t’en, toi. Tu vois bien que ce n’est pas un endroit.']] },
      { de: [84.6, 0.95, 18.2], vers: [GUE.x + 1.1, -0.05, GUE.z - 0.9], fov: 26, s: 4.6, quand: [[0, () => { T.regarde({ x: GUE.x, y: 0.6, z: GUE.z }), T.porte = null, T.place(tx(), bz + 0.1, OUEST - 0.35), T.tient(RECOIT, { sec: true }), avec(rives[1], { x: GUE.x, z: GUE.z }) }], [0.1, () => t.son.bande(12)], [1.85, () => t.son.arcs(12)],
        [3.2, () => { eteint(l, 14), canard.plongeon(), b.joue(archer, 'chute', { fade: 0.08, tenir: true }), t.son.plouf(12, 0.7) }], [3.75, () => { (archer.shown = false), M.rond(GUE.x + 0.5, GUE.z - 1.4, 1.2), (t.voile = 0.35) }]] },
      { de: [tx() + 2.1, 1.5, bz - 1.9], vers: [tx() - 0.1, 1.2, bz - 0.25], de2: [tx() + 1.95, 1.5, bz - 1.75], fov: 38, s: 10.8, quand: [[0, () => { t.voile = 0, H.place(tx() + 0.25, bz - 1.05, SUD + 0.15), T.place(tx(), bz + 0.12, OUEST - 0.3), T.humeur = 'peur' }], [2.8, () => { T.va(tx() - 0.05, bz - 0.05, 0.8, NORD), T.regarde({ x: tx() + 0.25, y: 1, z: bz - 1.05 }), H.tient(RECOIT), H.regarde({ x: tx(), y: 1, z: bz }) }], [4.2, () => { T.tient(DEBOUT), (tenue = 'hero'), t.son.corde(150, 0, 0.6) }], [9, () => { T.regarde(null), T.tient(LIBRE), T.va(GUE.x + 0.5, GUE.z - 0.4, 5.2) }], [9.4, () => (H.humeur = 'peur')]], dit: [
        [3.1, 'takeru', 'Tenez-moi ça.', { mood: 'peur' }], [4.9, 'hero', 'Tenir quoi ?', { mood: 'peur' }], [6.7, 'takeru', 'Tout le monde. J’arrive.']] },
    ], () => { t.voile = 0, (archer.shown = false), l.on && eteint(l, 20), genou(), (etape = 'hale'), seul() })
  }

  // ---- alone with the rope
  // Far behind, on his knees where the light went out, he feels about under the
  // water. The mist goes past him. Then there is only the duck.
  let gue = null, parti = 0
  function genou() {
    T.regarde(null)
    T.place(GUE.x + 0.4, GUE.z - 0.5, OUEST)
    T.tient(GENOU)
  }
  const S = { k: 0, tirees: 0, suite: 0, glisse: 0, dit: 0, reste: 0 }
  let tenue = reprise === 2 ? 'hero' : 'takeru'
  function seul() {
    etape = 'hale'
    tenue = 'hero'
    T.porte = null
    t.lentille()
    if (reprise === 2) genou(), (archer.shown = false)
    H.regarde(null), H.tient(HALE, { sec: true }), (H.humeur = 'calme')
    t.pose(bx + CORDE, bz, EST)
    for (const r of rives) r.scene = false
  }
  const VOIX = [
    [1, [['rino', 'Pourquoi on s’arrête ?'], ['hero', 'On ne s’arrête pas.', { mood: 'épuisé' }]]],
    [4, [['rino', 'C’est toi qui tires ? Takeru tire plus droit.', { mood: 'doute' }], ['hero', 'Je sais.', { mood: 'peine' }]]],
    [8, [['Masuo', 'À qui il reste des flèches ?'], ['Au sud', 'À moi. J’en ai dix-neuf.'], ['Masuo', 'Tu n’as pas tiré ?', { mood: 'doute' }], ['Au sud', 'Je regardais le canard.']]],
    [13, [['Un grand du nord', 'Je peux descendre. Je suis lourd.'], ['rino', 'Tu es couché. Reste lourd.', { mood: 'colère' }]]],
  ]
  function hale(dt, time, input) {
    const p = traine(), aide = t.essai > 1 && reprise === 2
    // The current never stops. The one who pulls does, between two breaths.
    S.k += dt / 1.85
    let v = aide && S.tirees ? 0.12 : -0.13
    if (elan > 0) elan -= dt, v = 0.82 * sin(PI * min(1, elan / 0.95))
    if (S.glisse > 0) S.glisse -= dt, v = -0.42
    if (input.pressed && elan <= 0.1 && S.glisse <= 0) {
      if (abs(S.k - 1) < 0.17) {
        elan = 0.95, S.k = 0, S.tirees++, S.suite++
        run.tirees = (run.tirees ?? 0) + 1
        H.joue([[0, ARRACHE, 13, 0.75]], { fin: 0.8 })
        t.son.corde(120 + 9 * min(8, S.suite), 0, 0.7), t.son.souffle(0.6), M.rond(bx + 3.4, bz, 1), M.rond(p.x - 0.3, p.z, 0.8)
        B && (B.elan = 0.05)
      } else {
        S.glisse = 0.6, S.k = 0.1, S.suite = 0
        H.joue([[0, ENCAISSE, 24, 0.7]], { fin: 0.55 })
        t.son.plouf(0, 0.6), t.secoue(0.15), M.rond(p.x, p.z, 1.2)
      }
    }
    if (S.k > 1.3) S.k = 0.12, S.suite = 0
    bx += v * dt
    bz = couloir(bx)
    if (S.dit < VOIX.length && S.tirees >= VOIX[S.dit][0] && !t.parle) une('voix' + S.dit, VOIX[S.dit++][1])
    const h = t.hero()
    if (hypot(h.x - p.x, h.z - p.z) > 1.4) t.pose(p.x, p.z, EST)
    if (bx >= ARRIVEE) return void arrivee()
    // The next bridge comes over us: the eye steps aside before it does.
    const y = EAU + 1.05, a = max(0, p.x + 4.3 - 98.4)
    return {
      hold: true, meter: (bx - BASCULE) / (ARRIVEE - BASCULE),
      text: S.tirees < 4 ? 'Tire quand le cercle se referme sur toi.' : 'Encore.',
      view: { from: { x: p.x + 4.3 - a, y: y + 0.25 + 0.03 * sin(time * 0.7), z: p.z - 2.1 - 0.8 * a }, to: { x: p.x - 1.7 - 0.12 * a, y: y - 0.25, z: p.z + 0.15 }, fov: 42 },
      failed: bx < BASCULE - 4 ? 'La barge est redescendue jusqu’au canard. Il s’est poussé. Il a trouvé ça normal.' : undefined,
    }
  }

  // ---- what he left in the rope
  const bout = vu ? new Group() : null
  if (vu) {
    const q = new Batch()
    for (const s of [-1, 1]) {
      q.pipe(array(13, (i) => { const a = (i / 12) * PI * 2; return V(s * (0.03 - 0.03 * cos(a)), 0.02 * sin(a), 0.016 + 0.006 * sin(a * 0.5)) }), 0.005, 0xf0e2bd, CLOTH, 5)
      q.skin(array(9, (j) => { const k = j / 8, x = s * (0.012 + 0.05 * k + 0.012 * sin(k * 5)), y = -0.008 - 0.19 * k; return [[0.013, 0.0014], [-0.013, 0.0014], [-0.013, -0.0014], [0.013, -0.0014], [0.013, 0.0014]].map(([u, w]) => V(x + u, y, 0.018 + w + 0.01 * sin(k * 6 + s))) }), () => tint(0xf0e2bd, 1), CLOTH, true, false)
    }
    q.ball(0, 0, 0.016, 0.012, 0.01, 0.01, 0xe6d3a4, CLOTH, 8)
    q.mesh(bout, celMat)
    bout.visible = false
    scene.add(bout)
  }
  // What the ford kept of him.
  const arcPerdu = vu ? new Group() : null
  if (vu) {
    const q = new Batch(), arc = array(15, (i) => { const k = i / 7 - 1; return V(0.92 * k, 0.01, 0.2 * (1 - k * k) - 0.1 + 0.05 * abs(k) ** 5) })
    q.pipe(arc, 0.014, 0x6b4a2e, WOOD, 6)
    q.pipe(array(5, (i) => arc[5 + i].clone().setY(0.012)), 0.019, 0x8e2f2a, CLOTH, 6)
    q.pipe([arc[0], arc[14]], 0.003, 0xe6d3a4, CLOTH, 4)
    q.mesh(arcPerdu, celMat)
    arcPerdu.visible = false
    scene.add(arcPerdu)
  }
  function arrivee() {
    etape = 'fin'
    bx = ARRIVEE, bz = couloir(bx)
    const p = traine()
    t.plan([
      { de: [bx - 3.4, 1.7, bz - 2.4], vers: [bx - 0.1, 1.3, bz - 0.5], fov: 40, s: 4.6, quand: [[0, () => { (tenue = 'sol'), H.place(bx - 0.6, bz - 1.75, SUD + 0.2), H.tient(DEBOUT, { sec: true }), H.regarde({ x: bx, y: 1.2, z: bz }), (rinoYaw = NORD + 0.35), t.pose(bx - 0.6, bz - 1.75, SUD) }]], dit: [[0.4, 'rino', 'Personne ne m’a éclairée. Je suis presque vexée.', { mood: 'joie' }]] },
      // Behind the hero, all the water they came by, and nobody on it.
      { de: [bx + 2.1, 1.25, bz - 2.9], vers: [bx - 0.75, 0.95, bz - 1.75], de2: [bx + 1.8, 1.24, bz - 2.75], fov: 34, s: 6.8, quand: [[0, () => { H.place(bx - 0.6, bz - 1.75, EST - 0.15), H.regarde({ x: bx + 1.4, y: 1.3, z: bz - 0.3 }), (H.humeur = 'peur') }], [4.9, () => H.regarde({ x: bx - 4, y: 0.7, z: bz - 2.6 })]], dit: [[0.3, 'hero', 'Takeru n’est pas revenu.', { mood: 'peur' }], [3.1, 'rino', 'Il a dit quoi ?'], [5, 'hero', '« J’arrive. »']] },
      { de: [bx - 2.5, 1.55, bz - 1.9], vers: [bx - 0.15, 1.34, bz - 0.1], de2: [bx - 2.35, 1.55, bz - 1.8], fov: 30, s: 3.4, dit: [[0.3, 'rino', 'Il le dit toujours très bien.', { mood: 'peine' }]] },
      { de: [p.x - 0.2, 1.15, p.z - 2.5], vers: [p.x - 0.95, 0.3, p.z + 0.2], de2: [p.x - 0.8, 0.8, p.z - 1.45], vers2: [p.x - 1, 0.05, p.z + 0.15], fov: 38, s: 5, dur: true, quand: [[0, () => { bout && (bout.visible = true), H.place(p.x - 0.95, p.z + 0.55, NORD), H.tient(GENOU, { sec: true }), H.regarde({ x: p.x - 1, y: -0.6, z: p.z }), t.son.clochette(3) }]] },
      { de: [GUE.x + 2, 0.12, GUE.z + 1.9], vers: [GUE.x - 0.1, -0.22, GUE.z - 0.1], de2: [GUE.x + 2.4, 0.2, GUE.z + 2.2], fov: 36, s: 5.6, dur: true, quand: [[0, () => { canard.x = canard.x0 = GUE.x, canard.z = canard.z0 = GUE.z, canard.crie(0.35), arcPerdu && (arcPerdu.visible = true), T.montre(false), (lace.montre = false) }], ...array(12, (i) => [0.25 * i, () => t.dust.souffle(GUE.x - 3 + 5 * rnd(), EAU + 0.4, GUE.z - 4 + 5 * rnd(), { n: 5, r: 2.4, size: 3.4, colour: 0xb9c4cc, force: 0.25, life: 6, alpha: 0.32 })]), [3.4, () => (brume = 1)]] },
    ], () => (etape = 'fini'))
  }
  let brume = 0

  // ---- the lace of his right sleeve, caught in the rope
  const N = { i: LACETS.findIndex((x) => x > bx), etat: 'tenu', k: 0, recul: 0, t: 0 }
  if (N.i < 0) N.i = 9
  function noeud(dt, h) {
    if (N.etat === 'tenu') {
      if (cause || t.parle || bx < (LACETS[N.i] ?? 1e3)) return
      Object.assign(N, { etat: 'defait', k: 0, recul: 0, t: 0 })
      t.son.haleine?.(3)
      T.tient(RECOIT)
      T.humeur = 'doute'
      if (N.i === 0) une('noeud', [['takeru', 'C’est mon nœud. Celui que j’ai fait moi. Il vient de lâcher dans la corde.', { mood: 'doute' }]])
      return
    }
    N.t += dt
    const pres = hypot(h.x - T.x, h.z - (T.z + 0.85)) < 1.25
    lace.defait = doux(lace.defait, 1, 6, dt)
    if (pres) {
      if (!N.k) t.son.bois(0, 0.3), T.tient(ARRACHE, { vite: 6 })
      N.k += dt / 2.4
    } else if (N.recul < 2) N.recul += 0.5 * dt, bx -= 0.5 * dt
    if (N.k < 1 && !(N.recul >= 2 && N.t > 5.5)) return
    const vite = N.t < 3.6, aide = N.k >= 1
    run[aide ? 'avant' : 'apres'] = (run[aide ? 'avant' : 'apres'] ?? 0) + 1
    N.etat = 'tenu'
    T.tient(HALE), (T.humeur = 'calme')
    if (N.i === 0) une('refait' + aide, aide ? [['takeru', 'À deux, elle ne pèse rien.'], ['hero', 'Elle pèse six personnes.'], ['takeru', 'Six personnes et Rinô.', { mood: 'ruse' }], ['rino', 'J’entends tout !', { mood: 'colère' }]] : [['takeru', 'Je l’ai refait avec les dents. Ça tient. Ça a le goût de rivière.', { mood: 'épuisé' }]])
    else if (aide && vite) t.dis([['takeru', 'Vous étiez déjà là.', { mood: 'doute' }]])
    N.i++
  }

  // While it is being asked, and until somebody has answered the answer, the war waits.
  let cause = false, actes = 0
  const rire = flags['coeur.fete'] === 'rire'
  function question() {
    cause = true
    t.dis([['takeru', 'À la fête, vous aviez perdu quelqu’un. Vous l’avez retrouvé ?', { mood: 'calme' }]], () => t.choix([
      { nom: 'À moitié.', note: 'dire vrai' },
      { nom: 'Il s’est trompé de stand.', note: 'esquiver' },
      { nom: 'Allumer la suivante', note: 'ne rien dire' },
      rire ? { nom: 'Il chantait. Faux.', note: 'piquer' } : { nom: 'Il m’a laissé un canard.', note: 'sourire' },
    ], (i) => {
      run.fete = ['moitie', 'stand', 'allume', rire ? 'chante' : 'canard'][i]
      t.dis([
        [['takeru', 'Laquelle ?', { mood: 'doute' }], ['hero', 'Celle qui râle.']],
        [['takeru', 'Aux beignets ? J’y étais. Il n’y avait personne.'], ['hero', 'Je sais.', { mood: 'peine' }]],
        [['takeru', 'Vous êtes bien, vous. Vous ne me demandez pas si je vais bien.']],
        rire ? [['takeru', 'Je chante très bien. Ce sont les gens…', { mood: 'colère' }], ['hero', '…qui écoutent mal.'], ['takeru', 'Voilà. Exactement. Comment vous savez la fin ?', { mood: 'doute' }]] : [['takeru', 'Ça mange quoi ?'], ['hero', 'Des haricots, on dirait.']],
      ][i], () => (cause = false))
    }, { tait: [2, 14] }))
  }

  const cercle = t.marque({ kind: 1, x: bx, z: bz, y: EAU, w: NOIR + 0.6, colour: [0.55, 0.75, 1], value: 1, force: 0 })
  const vise = t.marque({ kind: 1, x: 0, z: 0, y: EAU, w: 0.8, colour: [0.75, 0.93, 1], value: 1, force: 0 })
  const ferme = t.marque({ kind: 1, x: 0, z: 0, y: EAU, w: 2, colour: [1, 0.86, 0.5], value: 1, force: 0 })

  if (reprise || t.essai) {
    const [a, l] = reprise === 2 ? [[bx + CORDE + 3.6, 1.4, bz - 2.4], [bx + 1, 0.9, bz]] : [[bx - 8, 2, bz - 3], [bx + 2, 0.7, bz]]
    t.plan([{ de: a, vers: l, fov: 44, s: 2.4, quand: [[0, () => reprise === 2 && (seul(), (etape = 'film'))]], dit: ((q) => (q ? [[0.2, q[0], q[1], { mood: 'épuisé' }]] : []))(t.pioche('bougies.reprise', reprise === 2 ? [['rino', 'On recule ! Je le sens dans mes flacons !'], ['hero', 'Je la tiens. Je la tiens.']] : [['takeru', 'On l’a déjà remontée, cette rivière ? J’ai mal d’avance.'], ['rino', 'Cette fois, on évite les flèches. C’est un conseil médical.'], ['takeru', 'Dans le noir. Tout droit. Je sais faire.']])) }], commence)
    if (run.barge) for (let i = 0; i < min(18, 6 * run.barge); i++) { const s = i % 2 ? 1 : -1; t.fleches?.tire({ x: bx, y: EAU + 6, z: bz + 9 * s }, { x: bx + 5.2 * (rnd() - 0.5), y: EAU + 0.62 + 0.62 * rnd(), z: bz + s * 1.27 }, { life: 0.02, high: 0.1, stay: 900, land: () => coque }) }
  } else t.plan(ouverture(), commence)

  return {
    get etat() { return { etape, bougies: true, feux, portees, reste, bx, bz, NOIR, noeud: N, tk: T, S, carquois, coups, poupe: poupe() } },
    update(dt, time, input) {
      const h = t.hero()
      let out = {}
      maintenant = time
      if (etape === 'fini') return { done: true }
      if (etape === 'jeu') {
        // The wheel of answers slows the war down, and the river with it.
        dt *= max(0.3, b.tempo)
        if (!cause) temps += dt
        for (const r of rives) rive(r, dt)
        noeud(dt, h)
        // Slow, uneven: she comes by shoulders, not by metres.
        const e = sin(time * 3.1)
        if (N.etat === 'tenu') {
          bx += 0.2 * (0.45 + 0.86 * max(0, e) ** 0.8) * dt
          if (e > 0.55 && dernier < 0) dernier = 1, T.joue([[0, ARRACHE, 8, 0.9]], { fin: 0.62 }), M.rond(bx + 3.4, bz, 0.7), rnd() < 0.5 && t.son.corde(98, 0, 0.18)
          if (e < 0) dernier = -1
        }
        bz = couloir(bx)
        run.bougies = max(run.bougies ?? 0, bx > 75.5 ? 1 : 0)
        for (const [i, a] of EPAVES.entries()) if (!cause && temps >= a && temps - dt < a) epave(), i === 0 && une('epave', [['takeru', 'Devant ! Une épave, et sa lampe est restée allumée !', { mood: 'peur' }], ['hero', 'Je souffle.']])
        // Whoever does nothing sees the wrecks come straight at her, one after the other.
        if (!actes && !cause && temps > 30 && temps % 13 < (temps - dt) % 13) epave(min(101, bx + 17), bz + 1.5 * (rnd() - 0.5))
        noir = vives().length || cause ? 0 : noir + dt
        if (noir > 4.5) noir = 0, lance(rnd() < 0.5 ? 0 : 1)
        if (!run.fete && !cause && temps > 27 && !t.parle && N.etat === 'tenu' && rives.every((r) => r.etat === 'attend') && !vives().some((f) => loinBarge(f) < 11)) question()
        if (run.menu && !run.chapeauTable && bx > 74.5 && !cause && !t.parle) run.chapeauTable = 1, t.dis([['takeru', 'On n’a pas débarrassé la table du chapeau.'], ['hero', 'Laisse-la. Quelqu’un en voudra.']])
        // The duck moves over for a barge. For nothing else.
        const passe = abs(bx - GUE.x) < 6
        canard.va(GUE.x, passe ? GUE.z - 2.1 : GUE.z)
        if (coups >= 3) return { failed: 'La barge est arrivée avec plus de plumes qu’au départ. Rinô a mordu quelqu’un.' }
        if ((bx >= BASCULE || (carquois <= 30 && bx > 79)) && !t.parle && !cause && N.etat === 'tenu') bascule()
      } else if (etape === 'hale') out = hale(dt, time, input) ?? { hold: true }
      else out = { hold: true }

      // ---- what floats
      for (let i = feux.length - 1; i >= 0; i--) {
        const f = feux[i]
        if (f.vol !== undefined) {
          f.vol = min(1, f.vol + dt / 1.5)
          const k = f.vol
          f.x = f.de.x + (f.vers.x - f.de.x) * k, f.z = f.de.z + (f.vers.z - f.de.z) * k
          Object.assign(f.l, { x: f.x, z: f.z, y: f.de.y * (1 - k) + (EAU + 0.16) * k + 11 * k * (1 - k), tangage: 5.5 * k })
          if (k >= 1) f.vol = undefined, f.l.tangage = 0.35, t.son.plouf(hypot(h.x - f.x, h.z - f.z), 0.7), M.rond(f.x, f.z, 1.3)
          continue
        }
        f.x += f.vx * dt
        let { x, z } = f
        if (f.glisse) {
          f.glisse.k += dt / 0.4
          const k = rampe(f.glisse.k)
          x = f.glisse.x + (f.x - f.glisse.x) * k, z = f.glisse.z + (f.z - f.glisse.z) * k
          if (k >= 1) f.glisse = null
        }
        const y = EAU + (f.quoi === 'jetee' ? 0.13 : f.quoi === 'epave' ? 0.06 : 0.02) + 0.014 * sin(time * 1.6 + f.ph)
        Object.assign(f.l, { x, z: z + 0.05 * sin(time * 0.7 + f.ph), y, roulis: 0.05 * sin(time * 1.3 + f.ph) })
        if (f.g) f.g.position.set(x, EAU + 0.012 * sin(time * 1.6 + f.ph), f.l.z), f.g.rotation.set(0.03 * sin(time * 1.1 + f.ph), f.ph, 0.03 * cos(time * 1.3))
        if (f.x < 57.5) f.l.clear(), f.g?.removeFromParent(), (f.on = false), (f.parti = true), feux.splice(i, 1)
      }
      for (let i = cordons.length - 1; i >= 0; i--) {
        const { g, a, z } = cordons[i]
        if (a.parti || z.parti) g.removeFromParent(), cordons.splice(i, 1)
        else g.tend({ x: a.l.x, y: EAU + 0.03, z: a.l.z }, { x: z.l.x, y: EAU + 0.03, z: z.l.z })
      }

      // ---- the barge and everybody on it
      const bob = 0.02 * sin(time * 1.2), roulis = 0.014 * sin(time * 0.9) + 0.03 * force * sin(time * 9)
      force = max(0, force - dt * 1.4)
      Object.assign(coque.p, { x: bx, y: EAU + bob, z: bz })
      if (B) {
        B.elan = doux(B.elan ?? 0, 0, 3, dt)
        B.position.set(bx, EAU + bob, bz)
        B.rotation.set(-B.elan, EST, roulis, 'YXZ')
        B.cloche.rotation.z = 0.12 * sin(time * 1.7) + 0.5 * force * sin(time * 8)
      }
      for (const { f, a, z, h: haut, yaw } of gens) f.gy = EAU + bob + haut, f.p.set?.(bx + a, f.gy, bz + z), (f.yaw = yaw)
      piles.forEach((g, i) => { g.visible = i < reste - portees, g.position.set(bx - 2.3 - 0.33 * floor(i / 4) , EAU + bob + 0.09 + 0.28 * (i % 4), bz - 0.62 + 0.03 * sin(i * 5)), g.rotation.set(0, PI / 2 + 0.07 * sin(i * 3), 0) })
      if (main) main.visible = portees > 0 && etape !== 'hale' && etape !== 'fin'
      o79?.position.set(TABLE.x, EAU + 0.015 * sin(time * 1.6), TABLE.z)
      if (o79) o79.rotation.set(0, 0.1, 0.02 * sin(time * 1.1), 'YXZ')
      if (amarre) {
        const proue = { x: bx + 3.35, y: EAU + bob + 0.62, z: bz }
        if (tenue === 'sol') {
          // Nobody holds it any more: it hangs from the bow, then it floats.
          const y = EAU + 0.014 + 0.008 * sin(time * 1.4), q = { x: bx + 4.15, y, z: bz + 0.06 }
          amarre.tend(q, proue), posee.tend({ x: bx + 7.2, y, z: bz + 0.16 }, q), (posee.visible = true)
          if (bout?.visible) bout.position.set(bx + CORDE - 1, y + 0.012, bz + 0.1), bout.rotation.set(-PI / 2, 0, 0.1 + 0.05 * sin(time * 0.9))
        } else amarre.tend((tenue === 'hero' ? H : T).os('d', W), proue)
      }
      if (arcPerdu?.visible) arcPerdu.position.set(GUE.x + 0.9 - 0.05 * (time % 20), EAU + 0.015 + 0.012 * sin(time * 1.4), GUE.z + 0.55), arcPerdu.rotation.set(0.03 * sin(time), 0.5 + 0.02 * time, 0)
      if (N.etat === 'tenu') lace.defait = doux(lace.defait, 0, 4, dt)
      lace.update(dt, time)
      if (etape === 'hale' && S.tirees >= 9 && parti >= 0) {
        if (!parti) for (let i = 0; i < 9; i++) t.dust.souffle(GUE.x - 1 + 0.4 * i, EAU + 0.5, GUE.z - 1.2 + 1.6 * rnd(), { n: 3, r: 0.8, size: 2.6, colour: 0xb9c4cc, force: 0.3, life: 5, alpha: 0.5 })
        parti += dt
        if (parti > 1.6) parti = -1, T.montre(false), (lace.montre = false)
      }
      if (gue && archer.shown !== false) {
        const k = rampe((gue.k += dt / 4.6)), q = min(1, gue.k * 5)
        archer.p.x = gue.x + (GUE.x + 0.5 - gue.x) * k, archer.p.z = gue.z + 0.9 * rampe(q) + (GUE.z - 1.45 - gue.z - 0.9) * k
        archer.gy = -1.46 * q * q
        archer.p.y = archer.gy
        archer.yaw = Math.atan2(gue.x - GUE.x - 0.5 + 0.6 * k, gue.z - GUE.z + 1.45)
        if (q >= 1 && !gue.eau) gue.eau = 1, t.son.plouf(5, 0.7), M.rond(archer.p.x, archer.p.z, 1.1)
        if (gue.eau && (gue.r = (gue.r ?? 0) - dt) < 0) gue.r = 0.45, M.rond(archer.p.x, archer.p.z, 0.7)
      }

      // ---- signs on the water
      const proche = vives().filter((f) => f.vol === undefined).reduce((d, f) => min(d, loinBarge(f)), 99)
      cercle.move(bx, bz, EAU)
      cercle.force = doux(cercle.force, etape === 'jeu' ? (proche < NOIR ? 0.95 : proche < NOIR + 4 ? 0.55 : 0.16) : 0, 7, dt)
      cercle.colour(proche < NOIR ? [1, 0.32, 0.22] : proche < NOIR + 4 ? [1, 0.72, 0.35] : [0.55, 0.75, 1])
      const p = traine()
      ferme.move(p.x, p.z, EAU)
      ferme.w = ferme.d = 0.62 + 2.1 * max(0, 1 - S.k)
      ferme.dirty = true
      ferme.force = doux(ferme.force, etape === 'hale' && elan <= 0 && S.glisse <= 0 ? (abs(S.k - 1) < 0.17 ? 1 : 0.6) : 0, 14, dt)
      if (brume) t.voile = min(0.8, (t.voile ?? 0) + dt * 0.5)

      if (etape !== 'jeu') {
        vise.force = doux(vise.force, 0, 9, dt)
        t.ui.etat.troupe = null
        t.ui.etat.touche = etape === 'hale' ? { text: 'Tirer' } : null
        return out
      }

      // ---- the hand of the hero
      if (occupe > 0) occupe -= dt
      if (plongee > 0) plongee -= dt
      const q = poupe(), libre = occupe <= 0 && plongee <= 0
      if (libre && portees < 3 && reste > portees && hypot(h.x - q.x, h.z - q.z) < 2.3) portees = min(3, reste), t.son.bois(0, 0.5), t.son.corde(300, 0, 0.3)
      const feu = vives().filter((f) => f.vol === undefined && time - f.ne > 1).map((f) => [hypot(f.x - h.x, f.z - h.z), f]).filter(([d, f]) => d < (loinBarge(f) < NOIR + 5 && f.x > bx - 2 ? 2.2 : 1.25)).sort((a, b_) => a[0] - b_[0])[0]?.[1]
      const trop = hypot(max(0, abs(h.x - bx) - 1.2), h.z - bz) < NOIR + 0.6
      if (input.pressed && libre) {
        if (feu) souffle(feu)
        else if (portees && !trop) guirlande()
        else if (portees) t.son.faux(), run.tropPres || ((run.tropPres = 1), t.dis([['rino', 'Pas ici ! Plus loin ! Je suis censée être un secret !', { mood: 'colère' }]]))
      }
      if (feu) vise.move(feu.l.x, feu.l.z, EAU)
      vise.force = doux(vise.force, feu ? 0.9 : 0, 10, dt)

      const danger = vives().filter((f) => f.vol === undefined && f.x > bx - 2 && loinBarge(f) < NOIR + 6).sort((a, c) => loinBarge(a) - loinBarge(c))[0]
      t.ui.etat.troupe = [{ nom: 'Carquois', nombre: `${carquois} flèches`, valeur: carquois / TOTAL }, ...(coups ? [{ nom: 'Barge', nombre: `${coups} volée${coups > 1 ? 's' : ''} sur 3`, valeur: coups / 3, bas: true }] : [])]
      t.ui.etat.touche = feu ? { text: 'Souffler' } : portees ? { text: trop ? 'Trop près de la barge' : `Poser cinq lanternes (${portees})` } : null
      const text = N.etat === 'defait' ? 'Takeru a lâché la corde. Mets-toi à sa droite et pousse avec lui.' : danger ? 'Souffle cette lumière avant qu’elle n’arrive sur la barge.' : portees ? 'Pose des lanternes loin de la barge : ils tireront dessus.' : reste ? 'Repasse à la poupe : il y a d’autres lanternes.' : 'Plus de lanternes. Garde la barge dans le noir.'
      return {
        hold: occupe > 0.1 || plongee > 0.15, text,
        target: N.etat === 'defait' ? { name: 'Takeru', x: T.x, z: T.z + 0.85 } : danger ? { name: 'Lumière', x: danger.x, z: danger.z } : !portees && reste ? { name: 'La poupe', x: q.x, z: q.z } : undefined,
      }
    },
    clear() {
      lace.clear()
      scene.removeFromParent()
      scene.traverse((m) => m.geometry?.dispose())
      epaveBois?.traverse((m) => m.geometry?.dispose())
    },
  }
})
