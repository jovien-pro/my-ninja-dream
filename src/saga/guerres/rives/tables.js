import { Group, Vector3 } from 'three'
import { Batch, CLOTH, V, WOOD, array } from '../../../geo.js'
import { acte } from '../theatre.js'
import { compagnon } from '../compagnon.js'
import { PARURES } from '../armee/attirail.js'
import { table } from '../armee/cuisine.js'
import { DEBOUT, LIBRE, double } from '../double.js'
import { CORPS } from './gens.js'
import { lacet } from './duo.js'
import { DEPOSE, HALE, HISSE, TABLE, TIRE } from './poses.js'
import { barge } from './barge.js'
import { COURANT, EAU, EST, NORD, OUEST, SUD, armee, bateau, heros, nous, quelqu_un, riviere } from './lieu.js'

// 3. Setting the table. People drift in the dark; the restaurant lent five
// tables; cedar floats. One of us sets, the other pulls.
const { sin, cos, abs, hypot, min, max, exp, PI, atan2 } = Math
const PILE = { x: 62.7, z: 22.4 }, BARGE = { x: 65.2, z: 28.35 }, POSTE = { x: 62.5, y: EAU + 0.09, z: 28.5 }, QUAI = { x: 64.6, z: 26.35 }
const PRISE = 1.3, NAGE = 4.2, PILES = 61.3, FOND = EAU - 1.5
const doux = (a, b, k, dt) => a + (b - a) * (1 - exp(-dt * k))
// Second, who, middle of the path, sway, phase.
const VENUS = [
  { a: 5, nom: 'Yaichi', qui: 'yaichi', z: 22, amp: 1.2, ph: 0.4 },
  { a: 30, nom: 'Mineko', qui: 'mineko', z: 26, amp: 1.5, ph: 2.2 },
  { a: 55, nom: 'Un grand du nord', qui: 'grand', z: 20.2, amp: 0.9, ph: 1 },
  { a: 56.5, nom: 'Michio', qui: 'michio', z: 27.8, amp: 0.9, ph: 4 },
  { a: 95, nom: 'chapeau', chapeau: true, z: 24, amp: 1.6, ph: 3 },
  // Nine metres apart, one of each bank, and a single table left.
  { a: 115, nom: 'Yaeko', qui: 'yaeko', z: 19.7, amp: 0.7, ph: 5.2 },
  { a: 116, nom: 'Tsuneo', qui: 'tsuneo', z: 28.3, amp: 0.7, ph: 2 },
]
const TABLES = 5
const chemin = (v, x) => max(18.4, min(29.6, v.z + v.amp * sin(x * 0.24 + v.ph)))

// A rope that is always taut: somebody pulls on it, that is the whole idea.
export function corde(parent, celMat) {
  const b = new Batch(), g = new Group(), d = new Vector3()
  b.pipe(array(9, (i) => V(0.003 * sin(i * 2), 0.003 * cos(i * 2), -i / 8)), 0.014, 0xd2bd8c, CLOTH, 6)
  b.mesh(g, celMat)
  parent.add(g)
  return Object.assign(g, { tend(p, q) { d.set(q.x - p.x, q.y - p.y, q.z - p.z); const l = d.length(); g.position.set(p.x, p.y, p.z); g.rotation.set(atan2(d.y, hypot(d.x, d.z)), atan2(-d.x, -d.z), 0, 'YXZ'); g.scale.set(1, 1, l) } })
}
// Three arrows that found the dish of the day.
export function plantees(parent, celMat, n = 3) {
  const b = new Batch(), g = new Group()
  for (let k = 0; k < n; k++) b.place(-0.5 + 0.46 * k + 0.1 * sin(k * 5), 0.05, 0.22 * sin(k * 7 + 1), [0.5 + 0.2 * sin(k * 3), k, 0.28 * cos(k * 4)], () => {
    b.pipe([V(0, -0.05, 0), V(0, 0.62, 0)], 0.0065, 0xc7a878, WOOD, 6)
    for (let i = 0; i < 3; i++) b.place(0, 0.53, 0, [0, i * 2.094, 0], () => b.box(0.021, 0, 0, 0.034, 0.12, 0.002, 0xe8e0cc, 0, CLOTH))
  })
  b.mesh(g, celMat)
  parent.add(g)
  return g
}

export default acte({ heure: 2, sur: 'Minuit moins dix · canard : présent, ne lève pas la tête', nom: 'Mettre la table', gens: ['yaichi', 'mineko', 'grand', 'michio', 'yaeko', 'tsuneo'].map((k) => CORPS[k]) }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard, celMat = ctx.game?.celMat, vu = t.vu, flags = ctx.save?.flags ?? {}
  // Whoever is out of the water stays out of the water, even after a fall.
  // The last two came together: they come back together, and their scene with them.
  const debut = min(5, run.tableRang ?? 0), scene = new Group()
  if (debut === 5) run.menu = run.reste = 0
  if (vu) ctx.root.add(scene)
  t.pose(60.6, 26, EST)
  t.brise(0.7, 0.3, 0.6)
  const { M, canard } = riviere(t), arrives = new Set()
  let etape = 'film', temps = 0, porte = null, piles = 0, sauves = debut > 4 ? 4 : min(debut, 4), volee = 9, glisse = 0, pose_ = 0, attente = 0

  // ---- the banks, and what floats between them
  armee(t, 0, { n: 42 })
  armee(t, 1, { n: 42 })
  nous(t, [[62.2, 31.8, NORD, 'baton'], [63.4, 32.5, NORD, 'lance']])
  const porte_bateau = bateau(t, M, { x: PILE.x, z: PILE.z, yaw: EST + 0.12, seed: 5, camp: 2, teinte: 0x3a4a78 })
  const B = vu ? barge(scene, celMat, { murs: min(4, debut) }) : null
  if (B) B.position.set(BARGE.x, EAU, BARGE.z), (B.rotation.y = EST)
  const rino = compagnon(t, 'rino', POSTE.x, POSTE.z, NORD), gorobei = compagnon(t, 'gorobei', 60.1, 25.3, EST)
  const T = double(t, 'takeru', 66.5, 23.4, EST), H = heros(t), lace = lacet(T, celMat)
  rino.monte = () => POSTE
  H.tient(LIBRE)
  T.pas = H.pas = (x, z) => M.rond(x, z, 0.4)
  // On the barge, side and along: three stretchers, then the floor between them.
  const places = [[-0.55, 0.9], [0.55, 0.9], [0, -1.2], [-0.78, -0.75], [0.8, -1.15], [0, 2.75]]
  const aBord = (i) => { const [s, l] = places[i % 6]; return { x: BARGE.x + l, z: BARGE.z + s, y: EAU + (i < 3 ? 0.22 : 0.09) } }

  // ---- five tables, and every one that saved somebody becomes a wall of the barge
  let murs = min(4, debut)
  const tables = Array.from({ length: TABLES }, (_, i) => ({
    i, g: vu ? table(scene, celMat, { menu: i, seed: i + 1 }) : null, etat: i < murs ? 'mur' : 'pile', x: PILE.x, y: 0, z: PILE.z, yaw: 0, roulis: 0, w: 0, tangue: 0, gens: [], fleches: 0, t: 0,
  }))
  const pile = () => tables.filter((o) => o.etat === 'pile')
  const range = () => pile().forEach((o, k) => {
    const p = porte_bateau.lieu(0.05 * sin(k * 9), 0.35 + 0.04 * sin(k * 5), 0.42 + 0.13 * k)
    Object.assign(o, p, { yaw: EST + PI / 2 + 0.12 + 0.09 * sin(k * 7), roulis: 0, tangue: 0 })
  })
  const amarre = vu ? corde(scene, celMat) : null
  if (amarre) amarre.visible = false

  // Pieces of boats with a lantern still alive on them: this is what they aim at.
  const epaves = []
  function epave(x, z) {
    const g = vu ? new Group() : null
    if (g) {
      const w = new Batch()
      w.place(0, 0.02, 0, [0.05, 0, 0.07], () => { w.box(0, 0, 0, 0.9, 0.035, 0.24, 0x5a4636, 0.006, WOOD); w.box(0.25, 0.03, 0.04, 0.07, 0.05, 0.5, 0x463629, 0.008, WOOD) })
      w.mesh(g, celMat)
      scene.add(g)
    }
    epaves.push({ g, x, z, z0: z, ph: rnd() * 6, l: t.lampes.pose({ x, y: EAU + 0.05, z, taille: 0.8, feu: 1, force: 1 }) })
  }

  // ---- people in the water
  const gens = [], traits = [0, 1].map(() => array(3, () => t.marque({ kind: 2, x: 0, z: 0, y: EAU, w: 1, d: 0.13, colour: [0.75, 0.93, 1], value: 1, force: 0 })))
  const ici = t.marque({ kind: 1, x: 0, z: 0, y: EAU, w: PRISE, colour: [1, 0.86, 0.5], value: 1, force: 0 })
  const cote = t.marque({ kind: 1, x: 0, z: 0, y: EAU, w: 0.62, colour: [0.4, 0.95, 0.85], value: 1, force: 0 })
  function vient(v) {
    const x = 93.5, z = chemin(v, x)
    if (v.chapeau) {
      const f = t.army.enlist?.({ body: 0, x, y: EAU - 1.62, z, yaw: 0, gear: 1 << PARURES.chapeau, geste: 'regarde' })
      gens.push({ v, f: f ?? { p: { x, y: 0, z, set(a, b_, c) { this.x = a, this.y = b_, this.z = c } }, yaw: 0 }, x, z, etat: 'derive', chapeau: true, trait: traits[0] })
      return
    }
    const f = quelqu_un(t, v.qui, x, z, OUEST, { kit: 'libre' })
    f.etat = 'scene'
    f.solide = false
    gens.push({ v, f, x, z, etat: 'derive', tient: 0, trait: traits[gens.filter((g) => g.etat === 'derive').length % 2] })
    t.son.plouf(20, 0.5)
  }
  // Whoever was pulled out before a fall is still sitting there after it.
  for (let i = 0; i < sauves; i++) {
    const p = aBord(i), v = VENUS[i], f = quelqu_un(t, v.qui, p.x, p.z, NORD + 1.6 * (rnd() - 0.5), { kit: 'libre' })
    Object.assign(f, { etat: 'scene', solide: false, sec: true, tient: true, gy: p.y })
    f.p.set?.(p.x, p.y, p.z)
    b.joue(f, 'assis', { fade: 0, tenir: true })
    gens.push({ v, f, x: p.x, z: p.z, etat: 'bord' })
  }
  const libres = () => gens.filter((g) => g.etat === 'derive')
  const accroches = () => gens.filter((g) => g.etat === 'tient')

  let retenu = null

  // ---- what is said
  const CRIS = {
    Yaichi: [['Yaichi', 'Il y a écrit quoi, sous ma main ? Radis farcis ?', { mood: 'épuisé' }], ['takeru', 'Ne commandez pas. Respirez.']],
    Mineko: [['Mineko', 'J’ai perdu une sandale.', { mood: 'peine' }], ['rino', 'Tu as gardé le pied. On fera avec.']],
    'Un grand du nord': [['Un grand du nord', 'Lâchez-moi, je suis de l’autre camp !', { mood: 'colère' }], ['takeru', 'Dites-le à la table. C’est elle qui vous porte.', { mood: 'épuisé' }]],
    Michio: [['Michio', 'Je tenais la lanterne. On m’a dit : tiens-la bien haut.', { mood: 'épuisé' }], ['takeru', 'Vous l’avez tenue.'], ['Michio', 'Jusqu’au bout. C’est après que j’ai coulé.']],
  }
  const APPELS = {
    Yaichi: 'Par ici ! Je sais nager ! Pas longtemps !', Mineko: 'Il y a du fond, quelque part ?', 'Un grand du nord': 'Je n’ai besoin de personne ! De personne qui soit loin !',
    Michio: 'Hé ! Ceux de la table !', Yaeko: 'Je vois un meuble ! Je vois vraiment un meuble ?', Tsuneo: 'Madame ! Est-ce que vous avez pied ?',
  }

  // ---- the hero sets
  const devant = (d = 0.95) => { const h = t.hero(); return { x: h.x - d * sin(h.yaw), z: h.z - d * cos(h.yaw), h } }
  function prend(o) {
    if (o.etat !== 'pile') t.son.plouf(1, 0.4), M.rond(o.x, o.z, 0.8)
    o.etat = 'portee'
    porte = o
    t.son.bois(0, 0.9)
    H.tient(TABLE, { vite: 14, mou: 0.7 })
    if (flags['rives.aveu'] === 'aveu' && !run.pense) run.pense = 1, t.dis([['rino', 'Je n’ai rien dit. Mais je l’ai pensé très fort.', { mood: 'ruse' }]])
  }
  function met() {
    const { x, z, h } = devant()
    if (x > 92 || x < 61.5 || z < 17.9 || z > 30) return t.son.faux?.()
    const o = porte
    porte = null
    Object.assign(o, { etat: 'ancree', x, z, y: EAU + 0.5, yaw: 0.16 * (rnd() - 0.5), w: 1.4, t: 0, gens: [] })
    o.chute = { de: { x: h.x, y: h.y + 1.7, z: h.z, yaw: h.yaw + PI / 2 }, k: 0 }
    H.joue([[0, DEPOSE, 22, 0.75]], { fin: 0.45 }).tient(LIBRE)
    pose_ = 0.42
    run.tables = (run.tables ?? 0) + 1
    if (run.tables === 1) t.dis([['takeru', 'Vous courez comme une…', { mood: 'doute' }], ['hero', 'Comme une quoi ?'], ['takeru', 'Non. Ça ne se dit pas à quelqu’un qu’on vouvoie.']])
  }

  // ---- Takeru pulls
  // The first two times I am on his left. Then his right lace comes undone.
  const tk = { etat: 'suit', o: null, k: 0, cote: -0.9 }
  function takeru(dt, h) {
    if (tk.etat === 'suit') {
      const o = tables.filter((o) => o.etat === 'ancree' && !o.chute && o.gens.length).sort((p, q) => q.gens[0].tient - p.gens[0].tient)[0]
      if (o) return Object.assign(tk, { etat: 'court', o, k: 0 })
      // He stays near whoever will need him next.
      const g = libres().filter((g) => !g.chapeau).sort((p, q) => p.x - q.x)[0], x = g ? max(66, min(86, g.x - 8)) : 68, z = g ? chemin(g.v, x) - 1.6 : 23
      if (hypot(T.x - x, T.z - z) > 1.6 || T.but) T.va(x, z, 3.4, EST)
      T.regarde(g ? { x: g.x, z: g.z } : { x: h.x, z: h.z, y: h.y + 1.4 })
      return
    }
    const { o } = tk
    if (tk.etat === 'court') {
      if (o.etat !== 'ancree' || !o.gens.length) return void (tk.etat = 'suit')
      T.va(o.x - 0.98, o.z, 4.6, EST)
      if (hypot(T.x - o.x + 0.98, T.z - o.z) < 0.12) {
        tk.etat = 'tire', tk.cote = sauves >= 2 ? 0.9 : -0.9
        T.tient(TIRE, { vite: 12 }), T.regarde(null), t.son.bois(hypot(h.x - T.x, h.z - T.z), 0.5)
        if (tk.cote > 0 && !run.lacet) run.lacet = 1, t.dis([['takeru', 'De l’autre côté, cette fois ! À droite, j’ai un lacet qui pend. C’est celui que j’ai noué.', { mood: 'épuisé' }]])
      }
      return
    }
    if (tk.etat === 'tire') {
      T.place(o.x - 0.98, o.z, EST)
      const deux = hypot(h.x - (o.x - 0.55), h.z - (o.z + tk.cote)) < 1.05 && !porte
      tk.aide = deux
      tk.k += dt / (deux ? 4.5 : 9) / (o.gens.length > 1 ? 1.25 : 1)
      const eff = sin(tk.k * (deux ? 34 : 40))
      if (eff > 0.6 && !tk.coup) tk.coup = true, T.joue([[0, HISSE, 9, 0.8]], { fin: 0.4 }), o.w += 0.5, t.son.souffle(0.35), M.rond(o.x + 0.8, o.z, 0.7)
      if (eff < 0) tk.coup = false
      if (tk.k >= 1) hisse(o)
      return
    }
    if (tk.etat === 'hale') {
      const d = hypot(T.x - QUAI.x, T.z - QUAI.z)
      T.va(QUAI.x, QUAI.z, 1.75, EST)
      T.tient(HALE, { vite: 9 })
      // The table comes behind, at the end of its rope.
      const dx = o.x - T.x, dz = o.z - T.z, l = hypot(dx, dz), L = 1.75
      if (l > L) o.x = T.x + (dx / l) * L, o.z = T.z + (dz / l) * L
      o.yaw = doux(o.yaw, atan2(-dz, dx), 1.4, dt)
      if (d < 0.1) debarque(o)
    }
  }
  function hisse(o) {
    tk.etat = 'hale'
    tk.k = 0
    tk.aide = false
    o.etat = 'halee'
    t.son.plouf(6, 0.7)
    o.w += 1.6
    couche(o)
    if (amarre) amarre.visible = true
    const { nom } = o.gens[0].v
    if (CRIS[nom]) t.dis(CRIS[nom])
  }
  function couche(o) {
    o.etat = 'halee'
    for (const [i, g] of o.gens.entries()) {
      g.etat = 'couche'
      g.t = 0
      g.i = i
      g.f.nage = false
      g.f.sec = g.f.tient = true
      b.joue(g.f, o.gens.length > 1 ? 'surChaise' : 'couche', { fade: 0.35, tenir: true })
      t.dust.souffle(g.f.p.x, EAU + 0.2, g.f.p.z, { n: 6, r: 0.4, size: 0.4, colour: 0xdfeaec, force: 1.4, life: 0.7, alpha: 0.5 })
    }
  }
  function debarque(o, autre = false) {
    if (!autre) tk.etat = 'suit', T.tient(DEBOUT), amarre && (amarre.visible = false)
    for (const g of o.gens) Object.assign(g, { etat: 'monte', t: 0, de: { x: g.f.p.x, y: g.f.p.y, z: g.f.p.z }, vers: aBord(sauves++) })
    run.repeches = max(run.repeches ?? 0, sauves)
    run.tableRang = max(run.tableRang ?? 0, ...o.gens.map((g) => VENUS.indexOf(g.v) + 1))
    o.gens = []
    mure(o)
    t.son.clochette?.(4)
    rino.geste('talk')
    if (murs === 1) t.dis([['rino', 'Debout, contre le bord. On me tire dessus, figure-toi. Il me faut des murs.']])
  }
  function mure(o) {
    o.etat = 'mur'
    t.son.bois(4, 0.7)
    if (B?.murs[murs]) B.murs[murs].visible = true
    murs++
  }

  // ---- the films
  function film_b() {
    const a = bateau(t, M, { x: 90.6, z: 26.75, yaw: NORD + 0.4, seed: 2, table: false, teinte: 0x3a4a78, camp: 2, equipage: 2 })
    const n = bateau(t, M, { x: 88.1, z: 20.05, yaw: SUD - 0.35, seed: 3, camp: 0, equipage: 2, teinte: 0x4a4038 }), s = bateau(t, M, { x: 93.9, z: 21.5, yaw: OUEST + 0.3, seed: 4, camp: 1, equipage: 2, teinte: 0x5a4a3c })
    a.vz = -0.54, n.vz = 0.42, n.vx = 0.24, s.vx = -0.68, s.vz = 0.18
    // Whoever was rowing is thrown over the side, goes under, and drifts out of the picture.
    const loups = [], rames = []
    const verse = (q) => q.gens.splice(0).forEach((m, i) => {
      const { f } = m, a = q.yaw + (m.cote > 0 ? -PI / 2 : PI / 2)
      f.sec = false, f.tenue = null
      loups.push({ f, x: f.p.x, z: f.p.z, dx: -1.35 * sin(a), dz: -1.35 * cos(a), t: -0.16 * i, y: f.p.y })
      t.apres(max(0.01, 0.16 * i), () => { const o = b.depose(f); o && rames.push(o), b.joue(f, 'chute', { fade: 0.08 }) })
    })
    const nageurs = { update(dt) {
      for (const l of loups) {
        const avant = l.t
        if ((l.t += dt) < 0) continue
        const q = min(1, l.t / 0.62)
        if (q < 1) l.f.p.set?.(l.x + l.dx * q, l.y + 0.55 * sin(q * PI) - 0.25 * q, l.z + l.dz * q), (l.f.gy = l.f.p.y)
        else {
          if (avant < 0.62) t.son.plouf(5, 0.9), M.rond(l.x + l.dx, l.z + l.dz, 1.1), t.dust.souffle(l.x + l.dx, EAU + 0.1, l.z + l.dz, { n: 10, r: 0.4, size: 0.5, colour: 0xe4f0f2, force: 2.2, life: 0.7, alpha: 0.6 })
          l.f.gy = FOND
          l.f.p.x += COURANT * 0.4 * dt, l.f.yaw = OUEST + 0.3 * sin(l.t + l.x)
        }
      }
    }, clear() {} }
    t.props.add(nageurs)
    fini_b = () => {
      for (const l of loups.splice(0)) b.renvoie(l.f)
      for (const o of rames.splice(0)) if (b.objets.includes(o)) b.objets.splice(b.objets.indexOf(o), 1), t.army.dismiss?.(o)
    }
    const o = tables[0]
    o.etat = 'film'
    if (o.g) o.g.visible = false
    const saute = { k: -1, update(dt) {
      if (saute.k < 0 || saute.bas) return
      saute.k = min(1, saute.k + dt / 0.95)
      const q = saute.k
      Object.assign(o, { x: 90.1 - 0.9 * q, y: EAU + 0.2 + 4.6 * q * (1 - q), z: 24.2 + 0.6 * q, yaw: 0.5 * (1 - q), roulis: 6.283 * q, tangue: 0.7 * sin(q * PI) })
      if (q >= 1 && !saute.bas) saute.bas = true, t.son.plouf(3, 1), t.son.bois(3, 1), M.rond(o.x, o.z, 1.6), t.secoue(0.2), o.etat = 'eau', t.dust.souffle(o.x, EAU + 0.1, o.z, { n: 16, r: 0.8, size: 0.55, colour: 0xe4f0f2, force: 2.4, life: 0.8, alpha: 0.6 })
    }, clear() {} }
    t.props.add(saute)
    const choc = () => {
      for (const q of [a, n, s]) q.vx = q.vz = 0, q.secoue(3.2 * (rnd() < 0.5 ? 1 : -1)), q.etat = 'coule', verse(q)
      t.son.eboulement?.(0.5), t.son.bois(5, 1), t.son.acier?.(6, 0.4), t.secoue(0.5)
      t.dust.copeaux(90, EAU + 0.5, 23.6, { n: 26, force: 4, size: 0.14 })
      o.g && (o.g.visible = true)
      saute.k = 0
      for (const [x, z] of [[89.2, 22.6], [91, 25.2], [88, 24.6]]) epave(x, z)
    }
    t.props.add({ update(dt) { for (const q of [a, n, s]) if (q.etat === 'coule') q.coule = min(1.5, q.coule + dt * 0.085), q.tangue = min(0.3, q.tangue + dt * 0.02), q.vx = -0.12, q.vu = q.coule < 1.2 }, clear() {} })
    return [
      { de: [85.6, 0.75, 26.4], vers: [90, 0.4, 23.2], de2: [86.4, 0.7, 26], fov: 44, s: 6, dur: true, dit: [[0.2, 'Une barque', 'Il y a quelqu’un, devant ? — Il y a quelqu’un, derrière ? — Il y a…', { mood: 'peur' }]], quand: [[4.4, choc]] },
      { de: [91.4, 2.2, 26.2], vers: [89.6, 0.3, 24.4], de2: [90.4, 1.5, 25.9], vers2: [89.2, 0.05, 24.8], fov: 42, s: 4.6, quand: [[2.6, () => canard.crie(0.6)]] },
      { de: [65.2, 2.5, 27.6], vers: [61.3, 1.8, 25], de2: [64.8, 2.5, 27.3], fov: 40, s: 9.2, quand: [[0, () => { H.place(62.4, 24.9, OUEST - 0.2), H.regarde({ x: 60.2, y: 2.4, z: 25.3 }), gorobei.place(60.2, 25.3, EST), gorobei.regarde({ x: 62.5, y: 1, z: 24.9 }), gorobei.geste('talk') }]], dit: [
        [0.2, 'gorobei', 'Ma table ! La six !', { mood: 'colère' }], [2.1, 'hero', 'Elle flotte !'], [3.6, 'gorobei', 'Évidemment qu’elle flotte ! C’est du cèdre ! Elle a porté trente ans de coudes !', { mood: 'colère' }]] },
      { de: [64.2, 1.35, 21.6], vers: [64.6, 1.1, 24.6], de2: [64.4, 1.3, 21.8], fov: 38, s: 3.8, quand: [[0, () => { H.place(63.7, 24.7, EST + 0.7), T.place(65.6, 24.4, OUEST - 0.7), T.regarde({ x: 63.7, y: 1, z: 24.7 }), H.regarde({ x: 65.6, y: 1, z: 24.4 }) }]], dit: [[0.3, 'takeru', 'Vous posez, je tire ?'], [2.1, 'hero', 'Je pose, tu tires.']] },
    ]
  }
  let fini_b = () => {}
  const commence = () => {
    etape = 'jeu'
    fini_b()
    H.regarde(null), T.regarde(null)
    t.lentille()
    t.foule(0.18)
    temps = VENUS[debut].a - (debut ? 4 : 1.5)
    if (tables[0].etat === 'film' || tables[0].etat === 'eau') tables[0].etat = 'ancree'
    if (!debut) return
    for (const [x, z] of [[84, 21], [88, 26], [79, 23]]) epave(x, z)
  }
  const suivre = H.porte
  H.porte = () => (etape !== 'jeu' && t.film ? { v: 0 } : suivre())
  if (debut || t.essai) t.plan([{ de: [58.4, 2.6, 27.2], vers: [70, 0.2, 23.6], fov: 46, s: 2, dit: ((l) => (l ? [[0.2, l[0], l[1]]] : []))(t.pioche('tables.reprise', [['gorobei', 'Les tables sont essuyées. On reprend le service.'], ['takeru', 'Vous posez, je tire. Comme avant. Mais mieux.'], ['gorobei', 'J’en ai vu, des services ratés. Jamais deux fois avec les mêmes clients.']])) }], commence)
  else t.plan(film_b(), commence)

  // The tall one from the north comes back with the table that saved him. He
  // has been told to rest. He is up to his chest where others would be under.
  const gr = { f: null, o: null, etat: 'rien', x: 0, z: 0, y: 0 }
  function bascule(A, B2) {
    etape = 'menu'
    const o = A.o, p = tables.find((q) => q.etat === 'mur') ?? tables.find((q) => q.etat === 'pile') ?? tables.find((q) => !q.gens.length), cote_ = B2.z > A.z ? 1 : -1
    if (p === porte) porte = null, H.tient(LIBRE)
    if (tk.o === o && tk.etat !== 'hale') tk.etat = 'suit'
    for (const m of [...traits[0], ...traits[1], ici, cote]) m.force = 0
    const deja = gens.find((g) => g.v.nom === 'Un grand du nord')
    if (deja) gens.splice(gens.indexOf(deja), 1)
    const f = deja?.f ?? quelqu_un(t, 'grand', 66, 28, EST, { kit: 'libre' })
    f.etat = 'scene', f.solide = false, f.sec = f.tient = true
    const pose = () => {
      if (p.etat !== 'grand') return
      p.etat = 'ancree'
      Object.assign(p, { x: gr.x + 1.5, z: gr.z, yaw: 0.08, w: 1, t: 0, gens: [] })
      p.chute = { de: { x: gr.x, y: gr.y + 2.2, z: gr.z, yaw: EST }, k: 0 }
      b.joue(f, 'repeche', { fade: 0.2 })
    }
    t.foule(0)
    B2.x = max(69, min(88, B2.x))
    if (murs > 0 && p.etat === 'mur') B?.murs[--murs] && (B.murs[murs].visible = false)
    Object.assign(gr, { f, o: p, etat: 'porte', x: B2.x - 5.2, z: B2.z, y: EAU - 1.12 * (f.scale ?? 1), va: 0.45 })
    p.etat = 'grand'
    // Arms up under his own table, a little bent.
    b.joue(f, 'porteHaut', { fade: 0, tenir: true, vite: 0.0001 })
    f.t = 5
    const avant = [T.x, T.z, T.yaw]
    T.place(gr.x + 1, gr.z + 1.5 * cote_, cote_ > 0 ? NORD + 0.4 : SUD - 0.4), T.regarde({ x: gr.x, y: 1.1, z: gr.z })
    t.plan([
      { de: [gr.x + 3.5, 1.1, gr.z - 3.3 * cote_], de2: [gr.x + 3.7, 1.05, gr.z - 3.2 * cote_], vers: [gr.x + 0.5, 0.85, gr.z + 0.2 * cote_], vers2: [gr.x + 1.2, 0.6, gr.z], fov: 40, s: 6.2, quand: [[4, pose]], dit: [[0.3, 'Un grand du nord', 'C’est la mienne. Je la mets où ?'], [2.9, 'takeru', 'Devant. Pas dessus.']] },
      { de: [o.x - 2.5, 1, o.z + 0.45 * cote_], vers: [o.x + 0.7, 0.2, o.z + 0.45 * cote_], de2: [o.x - 2.2, 0.85, o.z + 0.45 * cote_], fov: 40, s: 13.4, quand: [
        [0, () => {
          pose()
          p.chute = p.vue = null
          Object.assign(p, { x: o.x + 1.9, z: o.z + 0.96 * cote_, y: EAU, yaw: 0.02, roulis: 0, glisse: o })
          if (B2.etat === 'derive') agrippe(B2, p)
          B2.x = B2.f.p.x = p.x + 0.78, B2.z = B2.f.p.z = p.z
          o.yaw = 0
          A.cap = 0.62 * cote_, B2.cap = -0.62 * cote_
          gr.etat = 'attend', gr.x = o.x + 4.2, gr.z = p.z + 0.5 * cote_
          T.place(o.x - 4.4, o.z - 1.8 * cote_, EST), T.regarde(null)
          const h = t.hero()
          if (hypot(h.x - o.x + 1.4, h.z - o.z) < 2.2) H.place(o.x + 0.4, o.z - 2.4 * cote_, NORD)
        }], [1.1, () => (o.w += 1.3, t.son.bois(1, 0.9), M.rond(o.x, p.z, 1.1))], [10.8, () => (o.w += 0.8)]],
        dit: [[1.8, A.v.nom, 'Cette table est prise.'], [3.7, B2.v.nom, 'J’ai la mienne.'], [5.3, A.v.nom, 'Vous êtes de quelle rive ?', { mood: 'doute' }], [7.3, B2.v.nom, 'De celle-là.'], [8.9, A.v.nom, 'Moi, de l’autre.'], [10.7, B2.v.nom, 'Poussez-vous, je ne vois pas le menu.']] },
      { de: [min(o.x, 80) - 4, 1.5, 21.2], vers: [min(o.x, 80) - 1, 1.35, 15.8], de2: [min(o.x, 80) - 3.2, 1.5, 21], fov: 40, s: 4.4, dit: [[0.5, 'Une voix du nord', 'Ce sont les nôtres ou les leurs ?', { mood: 'doute' }]], quand: [[0.2, () => b.tous.forEach((f) => { if (f.etat === 'garde') f.regard = { x: o.x, z: o.z } })]] },
      { de: [POSTE.x + 1.7, 2.1, POSTE.z - 3], vers: [POSTE.x + 0.1, 1.45, POSTE.z], de2: [POSTE.x + 1.6, 2.05, POSTE.z - 2.8], fov: 36, s: 3.8, quand: [[0, () => { rino.regarde({ x: 66, z: 15 }), rino.geste('talk') }]], dit: [[0.3, 'rino', 'Ils sont mouillés ! C’est tout ce que je regarde !', { mood: 'colère' }]] },
    ], () => {
      etape = 'jeu'
      A.cap = B2.cap = 0
      p.glisse = null
      couche(p)
      gr.etat = 'hale'
      if (tk.etat !== 'suit') T.place(...avant)
      t.lentille()
    })
  }
  function grand(dt, time) {
    const { f, o } = gr
    if (!f) return
    if (gr.etat === 'porte' && o.etat === 'grand') gr.x += gr.va * dt
    if (gr.etat === 'hale') {
      const X = QUAI.x + 1.2, Z = QUAI.z + 1.1, dx = X - gr.x, dz = Z - gr.z, l = hypot(dx, dz)
      if (l > 0.1) gr.x += (dx / l) * min(l, 1.6 * dt), gr.z += (dz / l) * min(l, 1.6 * dt)
      const ax = o.x - gr.x, az = o.z - gr.z, d = hypot(ax, az)
      if (d > 1.7) o.x = gr.x + (ax / d) * 1.7, o.z = gr.z + (az / d) * 1.7
      if (l <= 0.1) gr.etat = 'fini', debarque(o, true)
      f.yaw = doux(f.yaw, l > 0.2 ? atan2(-dx, -dz) : SUD, 4, dt)
    } else if (gr.etat !== 'fini') f.yaw = gr.etat === 'porte' ? EST : OUEST
    f.gy = gr.y + 0.03 * sin(time * 3)
    f.p.set?.(gr.x, f.gy, gr.z)
    if ((gr.rond = (gr.rond ?? 0) - dt) < 0) gr.rond = 0.7, M.rond(gr.x, gr.z, 0.8)
    if (o.etat === 'grand') Object.assign(o, { x: gr.x + 0.1, y: gr.y + 1.97 * (f.scale ?? 1), z: gr.z, yaw: EST + PI / 2, roulis: PI, tangue: 0.02 * sin(time * 3) })
    if (o.glisse) o.x = doux(o.x, o.glisse.x + 0.03, 3.4, dt)
  }

  function fin() {
    etape = 'fin'
    for (const m of [...traits[0], ...traits[1], ici, cote]) m.force = 0
    if (porte) porte.etat = 'pile', porte = null, H.tient(LIBRE)
    t.plan([
      { de: [61.4, 2.3, 24.6], vers: [65.4, 0.6, 28.2], de2: [61.9, 2, 24.9], fov: 42, s: 5, dur: true, quand: [[0, () => { H.place(63.3, 25.5, SUD + 0.5), T.place(64.5, 25.6, SUD - 0.4), T.tient(DEBOUT), T.regarde({ x: BARGE.x, y: 0.6, z: BARGE.z }), H.regarde({ x: BARGE.x, y: 0.6, z: BARGE.z }) }]] },
      { de: [63.9, 1.4, 22.6], vers: [63.9, 1.25, 25.6], de2: [63.9, 1.4, 22.9], fov: 36, s: 11.2, quand: [[0, () => { H.tourne(NORD - 0.5), T.tourne(NORD + 0.4) }], [0.4, () => (T.humeur = 'doute')], [3.4, () => T.regarde({ x: H.x, y: 1, z: H.z })]], dit: [[0.5, 'takeru', 'Six. Vous comptez, vous aussi ?', { mood: 'doute' }], [3.2, 'hero', 'Non.'], [4.6, 'takeru', 'Moi, oui. Ça m’est venu cette semaine. J’ai l’impression qu’il en manque toujours un.', { mood: 'doute' }]] },
    ], () => (etape = 'fini'))
  }

  return {
    get etat() { return { etape, service: true, temps, porte, tables, gens, tk, piles, sauves, PILE, chemin } },
    update(dt, time, input) {
      const h = t.hero()
      if (etape === 'fini') return { done: true }
      range()
      if (etape === 'jeu') temps += dt

      // ---- everything afloat
      for (const e of epaves) {
        e.x += COURANT * 0.42 * dt
        if (e.x < 60) e.x = 94, e.l.but = 1
        e.z = e.z0 + 0.5 * sin(time * 0.23 + e.ph)
        Object.assign(e.l, { x: e.x, z: e.z, y: EAU + 0.06 + 0.02 * sin(time * 1.4 + e.ph) })
        e.g?.position.set(e.x, EAU + 0.012 * sin(time * 1.4 + e.ph), e.z)
        if (e.g) e.g.rotation.set(0.03 * sin(time * 1.1 + e.ph), e.ph + 0.1 * sin(time * 0.2), 0.03 * cos(time * 1.3 + e.ph))
      }
      for (const o of tables) {
        if (o === porte) {
          const s = H.v > 1 ? 0.03 * abs(sin(time * 9)) : 0
          Object.assign(o, { x: h.x, y: h.y + 1.75 + s, z: h.z, yaw: h.yaw + PI / 2, roulis: PI + 0.03 * sin(time * 9), tangue: 0.04 * sin(time * 4.5) })
        } else if (o.chute) {
          const c = o.chute
          c.k = min(1, c.k + dt / 0.38)
          const q = c.k, u = 1 - q
          o.vue = { x: c.de.x * u + o.x * q, y: c.de.y * u + EAU * q + 0.25 * sin(q * PI), z: c.de.z * u + o.z * q, yaw: c.de.yaw * u + o.yaw * q, roulis: PI * u }
          if (q >= 1) {
            o.chute = o.vue = null
            o.y = EAU
            t.son.plouf(hypot(h.x - o.x, h.z - o.z), 0.9), t.son.bois(2, 0.5), M.rond(o.x, o.z, 1.5)
            t.dust.souffle(o.x, EAU + 0.06, o.z, { n: 9, r: 0.7, size: 0.42, colour: 0xe4f0f2, force: 1.6, life: 0.6, alpha: 0.55 })
          }
        } else if (!['pile', 'film', 'grand', 'mur'].includes(o.etat)) {
          const poids = o.etat === 'halee' ? 0.4 : o.gens.length
          o.w += (-(o.roulis - 0) * 22 - o.w * 2.4) * dt
          o.roulis += o.w * dt
          o.tangue = doux(o.tangue, -0.085 * min(1.5, poids), 3, dt)
          o.y = EAU + 0.015 * sin(time * 1.6 + o.i) - 0.03 * min(2, poids)
          if ((o.t -= dt) < 0) o.t = 0.9 + 0.4 * rnd(), M.rond(o.x + 0.8, o.z, 0.4)
        }
        const v = o.vue ?? o
        if (o.g) {
          const libre = o.etat === 'film' || o.etat === 'grand' || o === porte
          o.g.visible = o.etat !== 'mur' && (o.etat !== 'film' || o.g.visible)
          o.g.position.set(v.x, v.y, v.z)
          o.g.rotation.set(libre ? o.tangue : 0, v.yaw, (v.roulis ?? 0) + (libre ? 0 : o.tangue), 'YXZ')
        }
      }

      // ---- people
      for (const g of [...gens]) {
        const { f } = g
        // Out of their depth wherever they are: near the quays the bed is only a metre down.
        if (!g.chapeau && (g.etat === 'derive' || g.etat === 'tient')) f.gy = FOND
        if (g.etat === 'derive') {
          // The current decides, except when a table is close enough to believe in.
          let but = null
          if (!g.chapeau) for (const o of tables) if (o.etat === 'ancree' && !o.chute && !o.gens.length && o.x < g.x + 0.7) {
            const d = hypot(o.x + 0.75 - g.x, o.z - g.z)
            if (d < NAGE && (!but || d < but.d)) but = { o, d }
          }
          const v0 = COURANT * (0.95 + 0.06 * sin(time * 0.9 + g.v.ph))
          // The last one waits for the end of what is being said.
          if (g === retenu) but = null
          g.x += (g === retenu ? 0.12 : 1) * v0 * dt
          if (but) {
            const dz = but.o.z - g.z
            g.z += max(-0.62, min(0.62, dz * 1.6)) * dt
            g.v.z += g.z - chemin(g.v, g.x)
            if (but.d < PRISE - 0.45 || (hypot(but.o.x - g.x, but.o.z - g.z) < PRISE)) agrippe(g, but.o)
          } else g.z = doux(g.z, chemin(g.v, g.x), 1.6, dt)
          if (g.chapeau) f.p.set?.(g.x, EAU - 1.62 * (f.scale ?? 1) + 0.02 * sin(time * 2), g.z), (f.yaw += dt * 0.5)
          else {
            f.p.x = g.x, f.p.z = g.z, f.yaw = OUEST + 0.5 * sin(time * 0.5 + g.v.ph)
            if ((g.appel = (g.appel ?? 2.5) - dt) < 0) {
              // Nobody cuts anybody: they wait for a hole in the talk, or give up.
              g.appel = t.film || t.parle ? 0.4 : 60
              if (g.appel === 60 && g.x > 74) t.crie(g.v.nom, APPELS[g.v.nom], { mood: 'peur' })
            }
          }
          const chez = hypot(h.x - g.x, h.z - g.z) < 1.7 || tables.some((o) => o.etat === 'ancree' && !o.chute && hypot(o.x - g.x, o.z - g.z) < 1.3)
          if (g.chapeau && (chez || g.x < PILES)) {
            gens.splice(gens.indexOf(g), 1)
            t.army.dismiss?.(f)
            run.tableRang = max(run.tableRang ?? 0, 5)
            if (chez) t.dis(run.chapeaux ? [['hero', 'C’est le chapeau de son père.'], ['takeru', 'Je le mets au sec. Quelqu’un va en parler toute sa vie, de ce chapeau.']] : [['hero', 'Il n’y a personne dessous.', { mood: 'peur' }], ['takeru', 'Tant mieux. Je le garde au sec. Il y a quelqu’un, quelque part, qui a froid à la tête.']])
          } else if (g.x < PILES) crochete(g)
        } else if (g.etat === 'tient') {
          const { o } = g, k = o.gens.indexOf(g), duo = o.gens.length > 1
          g.tient += dt
          // At the end of the wood, elbows on it. Two of them share the end.
          const px = o.x + 1.02, pz = o.z + (duo ? (k ? 0.36 : -0.36) : 0)
          g.x = f.p.x = doux(f.p.x, px, 5, dt)
          g.z = f.p.z = doux(f.p.z, pz, 5, dt)
          f.yaw = doux(f.yaw, OUEST + (duo && etape !== 'jeu' ? (k ? -(g.cap ?? 0) : (g.cap ?? 0)) : 0), 5, dt)
          if (g.tient > 30 && !(tk.o === o && tk.etat === 'tire') && !t.film && !t.parle) {
            g.etat = 'derive'
            f.tient = false
            o.gens.splice(k, 1)
            g.tient = 0
            g.x -= 1.9
            g.v.z += g.z - chemin(g.v, g.x)
            t.crie(g.v.nom, t.pioche('glisse', ['Je n’ai plus de doigts ! Je repars !', 'Pardon ! La table est très bien ! C’est moi !']) ?? 'Je lâche !', { mood: 'peur' })
          }
        } else if (g.etat === 'couche') {
          const { o } = g, duo = o.gens.length > 1
          g.t = min(1, g.t + dt / 0.9)
          const c = cos(o.yaw), s = sin(o.yaw), along = duo ? (g.i ? 0.42 : -0.38) : 0.1
          f.gy = o.y + 0.07
          f.p.x = doux(f.p.x, o.x + along * c, 7, dt), f.p.z = doux(f.p.z, o.z - along * s, 7, dt), (f.p.y = doux(f.p.y, f.gy + 0.25 * sin(g.t * PI), 9, dt))
          f.yaw = duo ? o.yaw + (g.i ? OUEST : EST) : o.yaw - PI / 2
        } else if (g.etat === 'monte') {
          g.t = min(1, g.t + dt / 1.1)
          const q = g.t * g.t * (3 - 2 * g.t)
          f.gy = g.de.y + (g.vers.y - g.de.y) * q + 0.9 * sin(q * PI)
          f.p.set?.(g.de.x + (g.vers.x - g.de.x) * q, f.gy, g.de.z + (g.vers.z - g.de.z) * q)
          if (g.t >= 1) g.etat = 'bord', f.gy = g.vers.y, (f.yaw = NORD + 1.6 * (rnd() - 0.5)), b.joue(f, 'assis', { fade: 0.4, tenir: true })
        }
      }

      if (amarre?.visible && tk.o) {
        const p = T.os('d', new Vector3()), o = tk.o
        amarre.tend(p, { x: o.x - 0.72 * cos(o.yaw), y: o.y + 0.03, z: o.z + 0.72 * sin(o.yaw) })
      }
      grand(dt, time)
      lace.defait = doux(lace.defait, tk.cote > 0 ? 1 : 0, 4, dt)
      lace.update(dt, time)
      if (etape === 'jeu') takeru(dt, h)
      if (etape !== 'jeu') return { hold: true }

      // ---- who comes, and what falls
      for (let i = debut; i < VENUS.length; i++) if (temps >= VENUS[i].a && !arrives.has(i)) arrives.add(i), vient({ ...VENUS[i] })
      if (glisse > 0) glisse -= dt
      if (pose_ > 0) pose_ -= dt
      if ((volee -= dt) < 0 && etape === 'jeu' && !run.menu) {
        volee = 7.5 + 3 * rnd()
        const e = epaves.filter((e) => e.l.but > 0 && e.x < 90).sort((p, q) => hypot(p.x - h.x, p.z - h.z) - hypot(q.x - h.x, q.z - h.z))[0]
        if (e) tire(e, rnd() < 0.5 ? 0 : 1)
      }

      // ---- one button: take, set, take back
      const { x: ax, z: az } = devant()
      const pres = !porte && (hypot(h.x - PILE.x, h.z - PILE.z) < 2.3 && pile().length ? pile().at(-1) : tables.filter((o) => o.etat === 'ancree' && !o.chute && !o.gens.length && hypot(h.x - o.x, h.z - o.z) < 1.9).sort((p, q) => hypot(h.x - p.x, h.z - p.z) - hypot(h.x - q.x, h.z - q.z))[0])
      const bon = porte && ax < 92 && ax > 61.5 && az > 17.9 && az < 30
      if (input.pressed && glisse <= 0 && pose_ <= 0) {
        if (porte) met()
        else if (pres) prend(pres)
      }
      ici.move(ax, az, EAU)
      ici.force = doux(ici.force, porte ? (bon ? 0.75 : 0.15) : 0, 10, dt)
      const o = tk.o, tire_ = tk.etat === 'tire'
      cote.move(tire_ ? o.x - 0.55 : 0, tire_ ? o.z + tk.cote : 0, EAU)
      cote.force = doux(cote.force, tire_ && !porte ? (tk.aide ? 1 : 0.55 + 0.25 * sin(time * 5)) : 0, 8, dt)
      // Where the river takes them: six metres of it, drawn on the water.
      for (const set of traits) {
        const g = libres().find((g) => g.trait === set)
        set.forEach((m, k) => {
          if (!g) return void (m.force = doux(m.force, 0, 8, dt))
          const x0 = g.x - 1 - 2.1 * k, x1 = x0 - 1.7, z0 = chemin(g.v, x0), z1 = chemin(g.v, x1)
          Object.assign(m, { x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: hypot(x1 - x0, z1 - z0) / 2, yaw: atan2(-(z1 - z0), x1 - x0), dirty: true })
          m.force = doux(m.force, 0.8 - 0.2 * k, 6, dt)
        })
      }
      // Only one table must be left for the last two. Rinô sees to it.
      if (temps > 107 && !run.reste) {
        run.reste = 1
        const l = tables.filter((o) => o !== porte && !o.gens.length && !o.chute && (o.etat === 'pile' || o.etat === 'ancree')).sort((p, q) => (p.etat === 'pile') - (q.etat === 'pile')), trop = l.slice(0, max(0, l.length + (porte && !porte.gens.length ? 1 : 0) - 1))
        for (const o of trop) mure(o)
        t.dis(trop.length ? [['rino', 'Celle-là, je la garde ! J’ai un mur à finir !'], ['gorobei', 'C’était la dernière ! Enfin, l’avant-dernière !', { mood: 'colère' }]] : [['gorobei', 'C’est la dernière ! Après, je n’ai plus que le comptoir !', { mood: 'peur' }]])
      }
      // One of the two has a table. The other one has a tall stranger.
      const paire = ['Yaeko', 'Tsuneo'].map((n) => gens.find((g) => g.v.nom === n)), un = paire.find((g) => g?.etat === 'tient' && g.tient > 0.7), autre = paire.find((g) => g?.etat === 'derive')
      retenu = null
      if (un && autre && !run.menu) t.parle ? (retenu = autre) : ((run.menu = 1), bascule(un, autre))

      if (piles >= 3) return { failed: 'Trois personnes dans les piles. Elles vont bien. Elles ont demandé l’addition.' }
      const reste = VENUS.slice(debut).some((v, i) => !arrives.has(debut + i)) || gens.some((g) => ['derive', 'tient', 'couche', 'monte'].includes(g.etat))
      if (!reste && (attente += dt) > 1.6 && !t.parle) fin()

      const l = libres().filter((g) => !g.chapeau).sort((p, q) => p.x - q.x)[0]
      t.ui.etat.troupe = [{ nom: 'Repêchés', nombre: `${sauves} sur 6`, valeur: sauves / 6 }, ...(piles ? [{ nom: 'Dans les piles', nombre: `${piles} sur 3`, valeur: piles / 3, bas: true }] : [])]
      t.ui.etat.touche = porte ? { text: bon ? 'Poser la table' : 'Trop près du bord' } : pres ? { text: pres.etat === 'pile' ? 'Prendre une table' : 'Reprendre la table' } : null
      const text = tire_ && !porte && !tk.aide ? `Mets-toi à la ${tk.cote > 0 ? 'droite' : 'gauche'} de Takeru : à deux, ça va deux fois plus vite.` : porte ? 'Pose la table là où le courant va les amener.' : l ? 'Prends une table. Vise où ils seront, pas où ils sont.' : 'Prends une table et remonte le courant.'
      return { hold: glisse > 0 || pose_ > 0, text, meter: tire_ ? tk.k : undefined, target: l ? { name: l.v.nom, x: l.x, z: l.z } : !porte && !accroches().length ? { name: 'Les tables', x: PILE.x, z: PILE.z } : undefined }
    },
    clear() {
      lace.clear()
      scene.removeFromParent()
      scene.traverse((m) => m.geometry?.dispose())
    },
  }

  function agrippe(g, o) {
    g.etat = 'tient'
    g.o = o
    g.f.tient = 'attable'
    g.tient = 0
    o.gens.push(g)
    o.w += 1.8
    t.son.plouf(hypot(t.hero().x - g.x, t.hero().z - g.z), 0.5)
    t.son.bois(4, 0.6)
    M.rond(o.x + 0.7, o.z, 1)
  }
  // Our people have hooks at the piles: nobody is lost, but it is not elegant.
  function crochete(g) {
    g.etat = 'bord'
    piles++
    run.piles = (run.piles ?? 0) + 1
    sauves++
    g.f.nage = false
    g.f.sec = g.f.tient = true
    g.f.gy = t.sol(61.2, 31.6)
    g.f.p.set?.(61 + 0.9 * piles, g.f.gy, 31.4)
    b.joue(g.f, 'assis', { fade: 0, tenir: true })
    t.son.bois(8, 0.8)
    t.crie('heita', t.pioche('piles', [`${g.v.nom.startsWith('Un') ? 'Quelqu’un' : g.v.nom}, dans les piles ! On l’a au crochet ! Ça va, il y a du monde !`, 'Encore dans les piles ! On commence à avoir la main !', 'Les piles sont complètes !']) ?? 'Dans les piles !', { mood: 'peur' })
  }
  function tire(e, camp) {
    t.son.arcs?.(12)
    t.volee({ x: e.x - 0.6, z: e.z, r: 3, eau: EAU, de: { x: e.x + 2, y: 2, z: camp ? 34 : 13 }, n: 18, life: 1.9, high: 9, impact: (v) => {
      for (const q of epaves) if (hypot(q.x - v.x, q.z - v.z) < v.r) q.l.but = 0, t.son.meche?.(6)
      canard.vu && hypot(canard.x - v.x, canard.z - v.z) < 3.4 && canard.plongeon()
      const h = t.hero()
      if (hypot(h.x - v.x, h.z - v.z) > v.r) return
      if (porte) {
        // The table takes them all. It is what tables are for.
        if (vu) plantees(porte.g, celMat)
        t.son.bois(0, 1), t.secoue(0.35)
        t.dust.copeaux(h.x, h.y + 1.8, h.z, { n: 12, force: 2.6 })
        if (!run.plat) run.plat = 1, t.dis([['hero', 'Ils ont eu le plat du jour.'], ['gorobei', 'Il n’y en a plus depuis midi !', { mood: 'colère' }]])
      } else {
        run.touchees = (run.touchees ?? 0) + 1
        glisse = 0.8
        t.secoue(0.5), t.son.plouf(0, 0.8), t.son.impact?.(0.6)
        M.rond(h.x, h.z, 1.4)
        H.joue([[0, DEPOSE, 26, 0.7]], { fin: 0.75 })
      }
    } })
  }
})
