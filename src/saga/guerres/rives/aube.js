import { Group, Matrix4, Vector3 } from 'three'
import { Batch, CLOTH, METAL, TAU, V, WOOD, array, tint } from '../../../geo.js'
import { table } from '../armee/cuisine.js'
import { OS, corps } from '../armee/corps.js'
import { couteau, sabre } from '../armee/lames.js'
import { DEBOUT, double, pose } from '../double.js'
import { acte } from '../theatre.js'
import { barge } from './barge.js'
import { brume } from './brume.js'
import { pansement } from './canard.js'
import { lacet } from './duo.js'
import { CORPS } from './gens.js'
import { aube } from './est.js'
import { EAU, EST, GUE, NORD, OUEST, PONT, PONT2, RIVE_N, RIVE_S, SUD, TISSUS, facade, quelqu_un, riviere, ruelle } from './lieu.js'
import { chaudron, mantelet } from './marmite.js'
import { glace } from './miroir.js'
import { ASSIS, DORT, GARDE, GENOU, RETIENT, TETE } from './poses.js'
import { soleil } from './soleil.js'

// 7. Nothing. Two people asleep on their feet, back against back, eighty-eight
// others who hold their breath, and a river that would like to be a mirror.
// Everything the night has taught is what must not be done any more.
const { sin, cos, abs, min, max, exp, hypot, atan2, PI } = Math
const P = GUE, DUR = 0.0085
const COLS = array(22, (i) => 77.9 + 0.94 * i), CHEF = 6, SANS = [2, 6, 9, 12, 15, 18, 21] // who has no bow, in the first rank
const FOND = array(30, (i) => 77.4 + 0.84 * i).filter((x) => abs(x - COLS[CHEF]) > 1.4 && abs(x - 86.3) > 0.7 && abs(x - 90) > 0.6).slice(0, 22)
const NID = { x: 73.1, z: 25.1 }, CHUTE = { x: 74.05, z: 24.98 }, MARCHE = { x: 66.45, z: 31.02, y: 0.17 }, PLACE = { x: 65.79, z: 30.93 }
const doux = (a, b, k, dt) => a + (b - a) * (1 - exp(-dt * k)), rampe = (x) => { const t = min(1, max(0, x)); return t * t * (3 - 2 * t) }, mix = (a, b, k) => a + (b - a) * k
const mele = (a, b, k, out) => { for (let i = 0; i < 45; i++) out[i] = mix(a[i], b[i], k); return out }
// On the edge of the quay: the hips on the stone, the legs over the river.
const BORD = pose(ASSIS, {
  hanches: [0, 0.77, 0.03, 0.05, 0.04, 0.02], torse: [-0.24, 0.04, 0.05], tete: [-0.42, 0.06, 0.16],
  d: [0.16, 0.13, -0.3, 0.7, -0.5, 0.6, 0.3, 0.3, 0.15], g: [-0.17, 0.12, -0.32, -0.7, -0.5, 0.6, -0.3, 0.3, 0.15],
  pg: [-0.12, -0.27, -0.42, 0.1, -0.25], pd: [0.12, -0.25, -0.4, -0.12, -0.3], yeux: 1,
})
const PUISE = pose(BORD, { hanches: [0.02, 0.77, 0.03, 0.02, -0.3, -0.04], torse: [-0.3, -0.34, -0.12], tete: [-0.3, 0.1, 0.2] })
const COUVRE = pose(BORD, { hanches: [-0.02, 0.77, 0.03, 0.03, 0.34, 0.05], torse: [-0.34, 0.4, 0.14], tete: [-0.34, -0.12, 0.1] })
// One hand on the hip of a wounded man, the other for talking.
const VEILLE = pose(TETE, { torse: [-0.3, 0.1, 0], tete: [-0.12, 0, 0], d: [0.14, 0.12, -0.42, 0.9, -0.6, 0.2, 0.5, 0.4, 0.2], g: [-0.15, 0.1, -0.4, -0.9, -0.6, 0.2, -0.5, 0.4, 0.2] })
const PENCHE = pose(DEBOUT, { hanches: [0, 0.1, 0.03, -0.12, 0, 0], torse: [-0.22, 0, 0], tete: [-0.1, 0, 0], d: [0.2, 0.02, -0.18, 0.7, -0.4, 0.6, 0.2, 0.4, 0.3], g: [-0.2, 0, -0.14, -0.7, -0.4, 0.6, -0.2, 0.4, 0.3] })
const FOUILLE = pose(DEBOUT, { hanches: [0, 0.05, -0.02, -0.03, 0.05, 0], torse: [-0.12, 0.1, 0], tete: [-0.24, 0, 0], d: [0.1, 0.24, -0.46, 0.8, -0.8, 0.2, 0.6, 0.2, 0.5], g: [-0.24, 0, -0.12, -0.7, -0.4, 0.6, -0.2, 0.4, 0.3] })
const MONTRE = pose(FOUILLE, { torse: [-0.06, 0, 0], tete: [-0.16, 0, 0], d: [0.09, 0.42, -0.33, 0.9, -1, 0.1, 0.5, 0.35, 0.7], g: [-0.09, 0.38, -0.33, -0.9, -1, 0.1, -0.5, 0.35, 0.5] })

// ---- things
// The last arrows of everybody, planted in front of whoever will have to shoot them.
function plantees(parent, celMat, xs, z, s) {
  const b = new Batch(), g = new Group()
  xs.forEach((x, n) => { for (let k = 0; k < 3; k++) b.place(x + 0.13 * (k - 1) + 0.02 * sin(n * 7 + k), 0, z + 0.05 * sin(n * 3 + k * 2), [-0.12 * s + 0.07 * sin(n + k * 4), k + n, 0.09 * (k - 1)], () => {
    b.pipe([V(0, -0.03, 0), V(0, 0.68, 0)], 0.0065, 0xc7a878, WOOD, 5)
    for (let i = 0; i < 3; i++) b.place(0, 0.58, 0, [0, i * 2.094, 0], () => b.box(0.02, 0, 0, 0.034, 0.13, 0.002, i ? 0xe8e0cc : 0xb5452f, 0, CLOTH))
  }) })
  b.mesh(g, celMat)
  parent.add(g)
  return g
}
// One arrow, along -Z, its middle at the origin.
function fleche(parent, celMat) {
  const b = new Batch(), g = new Group()
  b.pipe([V(0, 0, 0.37), V(0, 0, -0.34)], 0.0068, 0xcfb183, WOOD, 7)
  b.place(0, 0, -0.34, [-PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[-0.02, 0.008], [0, 0.011], [0.045, 0.0004]], 0x59616a, METAL, 7))
  b.pipe(array(15, (i) => V(0.0085 * cos(i * 1.2), 0.0085 * sin(i * 1.2), 0.215 + 0.0016 * i)), 0.0022, 0x9a2f24, CLOTH, 4)
  for (let i = 0; i < 3; i++) { const a = i * 2.094, w = (y, r) => V(r * sin(a), r * cos(a), y); b.skin([[0.225, 0.007], [0.25, 0.03], [0.33, 0.034], [0.355, 0.012]].map(([y, r]) => [w(y, 0.004), w(y, r)]), i ? 0xf1e8d6 : 0xb5452f, CLOTH, true, false) }
  b.mesh(g, celMat)
  parent.add(g)
  return g
}
// What the pot has left on the river, and what keeps the duck where it is.
function graines(parent, celMat) {
  const b = new Batch(), g = new Group()
  for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 0.16 * Math.sqrt(i + 1); b.place(NID.x + 0.1 + r * cos(a), 0.004, NID.z + 0.85 * r * sin(a), [0, i * 1.9, 0], () => b.ball(0, 0, 0, 0.019, 0.011, 0.0125, tint(0x8c2c22, 0.8 + 0.5 * abs(sin(i * 3))), CLOTH, 7)) }
  b.mesh(g, celMat)
  parent.add(g)
  return g
}
// A thumb, and what is left of the hand it belongs to: that hand is a mitten.
function pouce(parent, celMat, peau) {
  const g = new Group(), haut = new Group(), a = new Batch(), b = new Batch()
  a.pipe([V(0, 0, 0), V(0.004, 0.012, -0.004), V(0.007, 0.026, -0.008)], 0.0125, peau, CLOTH, 9)
  b.lathe(0, 0, 0, [[-0.004, 0.0118], [0.008, 0.0122], [0.02, 0.0126], [0.03, 0.0102], [0.036, 0.004], [0.0365, 0.0003]], (i, j) => tint(peau, j > 3 ? 1.06 : 1), CLOTH, 12)
  b.box(0, 0.024, -0.0112, 0.011, 0.013, 0.003, tint(peau, 1.24), 0.0014, CLOTH)
  a.mesh(g, celMat), b.mesh(haut, celMat)
  haut.position.set(0.007, 0.026, -0.008)
  g.add(haut)
  parent.add(g)
  return Object.assign(g, { plie: (k) => haut.rotation.set(-0.95 * k, 0, 0.35 * k) })
}
// Folded in three, with the red stitch of the drying room.
function mouchoir(celMat, sorte) {
  const b = new Batch(), g = new Group(), c = sorte === 'manche' ? 0xe9dfc6 : 0xf3eee0
  for (let k = 0; k < 3; k++) b.box(0.0012 * k, 0.009 * (k - 1), 0.0016 * k, 0.128 - 0.003 * k, 0.0082, 0.082 - 0.002 * k, tint(c, 0.93 + 0.04 * k), 0.0035, CLOTH)
  b.pipe([V(-0.061, 0.0142, 0.034), V(0.061, 0.0142, 0.034)], 0.0014, 0xb03a2c, CLOTH, 4)
  b.pipe([V(-0.052, 0.0142, -0.03), V(-0.046, 0.0146, -0.018), V(-0.052, 0.0142, -0.008)], 0.0013, 0xb03a2c, CLOTH, 4)
  b.mesh(g, celMat)
  return g
}
// The scarf, rinsed and wrung: a red roll with its two ends.
function roulee(celMat) {
  const b = new Batch(), g = new Group()
  b.pipe(array(41, (i) => { const a = i * 0.47, r = 0.012 + 0.0011 * i; return V(0.045 * sin(i * 0.8) * 0.3, r * sin(a), r * cos(a)) }), 0.013, 0xb4462c, CLOTH, 7)
  for (const s of [-1, 1]) b.skin(array(9, (j) => { const q = j / 8; return [-0.034, 0, 0.034].map((w) => V(s * 0.012 + w * (0.6 + 0.4 * q), -0.03 - 0.17 * q, -0.045 - 0.012 * sin(q * 6 + s) + 0.006 * cos(w * 60))) }), (i, j) => tint(0xb4462c, 0.9 + 0.12 * sin(j * 2 + s)), CLOTH, true, false)
  b.mesh(g, celMat)
  return g
}
// Takeru's bag: two rations, two blankets, everything he owns in one strap.
function sac(parent, celMat) {
  const b = new Batch(), g = new Group(), toile = 0x6f6a4c, cuir = 0x6d4527
  b.skin(array(8, (j) => { const y = j / 7, w = 0.15 + 0.035 * sin(y * 2.6) - 0.03 * y, d = 0.095 + 0.03 * sin(y * 2.9); return array(21, (i) => { const a = (i * TAU) / 20, c = cos(a), s = sin(a); return V(w * Math.sign(c) * abs(c) ** 0.6 + 0.004 * sin(i * 2 + j), 0.3 * y, d * Math.sign(s) * abs(s) ** 0.6) }) }), (i, j) => tint(toile, 0.88 + 0.1 * sin(i * 1.3 + j * 2)), CLOTH, true, true)
  b.box(0, 0.004, 0, 0.29, 0.016, 0.18, tint(cuir, 0.8), 0.006, CLOTH)
  for (const x of [-0.075, 0.075]) b.pipe([V(x, 0.29, 0.1), V(x, 0.2, 0.132), V(x, 0.08, 0.13)], 0.009, cuir, CLOTH, 5), b.box(x, 0.13, 0.137, 0.034, 0.028, 0.008, 0xb08a46, 0.003, METAL)
  b.pipe(array(9, (i) => { const u = i / 8; return V(-0.1 + 0.2 * u, 0.29 + 0.13 * sin(u * PI), -0.1) }), 0.011, cuir, CLOTH, 6)
  // Two rations in their leaf, tied with the string of the menus.
  for (const s of [-1, 1]) b.place(0.07 * s, 0.315, 0.02, [0.3, 0.4 * s, 0.1 * s], () => { b.box(0, 0, 0, 0.1, 0.05, 0.075, 0x5c7a45, 0.018, CLOTH), b.pipe([V(0, -0.028, -0.04), V(0, 0.028, -0.04), V(0, 0.028, 0.04), V(0, -0.028, 0.04)], 0.003, 0xd8c396, CLOTH, 4) })
  b.mesh(g, celMat)
  const r = new Batch(), rabat = new Group()
  r.skin(array(7, (j) => { const a = (j / 6) * 1.5; return array(9, (i) => V(-0.165 + 0.33 * (i / 8), 0.075 * sin(a) * 1.1, 0.2 * (1 - cos(a)) + 0.09 * a)) }), (i, j) => tint(toile, 0.96 + 0.06 * sin(i + j)), CLOTH, true, false)
  r.mesh(rabat, celMat)
  rabat.position.set(0, 0.292, -0.105)
  g.add(rabat)
  parent.add(g)
  return Object.assign(g, { ouvre: (k) => rabat.rotation.set(-2.85 * k, 0, 0) })
}
// A folded blanket: four thicknesses of wool that lie on one another, two
// stripes, and a corner that never stays in.
function couverture(parent, celMat, teinte = 0x8a6f4a) {
  const b = new Batch(), g = new Group(), N = 26
  const raie = (u) => (abs(u - 0.17) < 0.02 || abs(u - 0.29) < 0.02 ? 0xe6dcc0 : abs(u - 0.76) < 0.05 ? 0x9a3226 : teinte)
  const couche = (y, w, d, e, x0, z0, k) => b.skin(array(N + 1, (i) => {
    const u = i / N, bout = min(1, min(u, 1 - u) * 9) ** 0.5, x = x0 + w * (2 * u - 1)
    return array(17, (j) => { const a = (j / 16) * TAU, c = cos(a), s = sin(a), mou = 0.0035 * sin(u * 9 + k * 2 + c * 2) - 0.006 * (1 - bout) * (k + 1) * 0.5; return V(x, y + mou + e * (0.35 + 0.65 * bout) * Math.sign(s) * abs(s) ** 0.75, z0 + (d - 0.012 * (1 - bout) + 0.003 * sin(u * 13 + k)) * Math.sign(c) * abs(c) ** 0.55) })
  }), (j, i) => tint(raie((i + 0.5) / N), 0.86 + 0.05 * sin(i * 1.9 + k) + 0.045 * k + 0.06 * sin((j / 16) * TAU)), CLOTH, false, true)
  for (let k = 0; k < 4; k++) couche(0.016 + 0.026 * k, 0.215 - 0.003 * k, 0.15 - 0.003 * (k % 2), 0.0165, 0.004 * sin(k * 3), 0.004 * cos(k * 2.4), k)
  // The turn of the cloth, in front then behind.
  for (let k = 0; k < 3; k++) { const s = k % 2 ? -1 : 1; b.pipe(array(15, (i) => { const u = i / 14; return V(0.205 * (2 * u - 1), 0.029 + 0.026 * k + 0.002 * sin(u * 8 + k), s * (0.137 + 0.002 * sin(u * 11))) }), 0.0235, tint(teinte, 0.9 + 0.04 * k), CLOTH, 8) }
  b.skin(array(6, (j) => array(5, (i) => { const u = i / 4, v = j / 5; return V(0.12 + 0.085 * u, 0.112 + 0.02 * sin(v * 3) * u * v - 0.05 * max(0, v - 0.6), 0.11 + 0.075 * v - 0.02 * u) })), () => tint(teinte, 1.08), CLOTH, true, false)
  b.mesh(g, celMat)
  parent.add(g)
  return g
}

export default acte({ heure: 2, sur: 'Six heures moins dix · canard : présent', nom: 'Ne bouge pas', gens: ['hatsuno', 'masuo', 'archer', 'yaichi', 'mineko', 'heita', 'gorobei', 'yaeko', 'tsuneo'].map((k) => CORPS[k]) }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard, r = (a, c) => a + (c - a) * rnd(), celMat = ctx.game?.celMat, vu = t.vu, essai = t.essai, scene = new Group(), W = new Vector3(), M4 = new Matrix4(), BARGE = { x: 67.9, z: 29.2, v: 0 }
  if (vu) ctx.root.add(scene)
  const bandage = run.bandage ?? 'donne', dits = (run.aube ??= []), neuf = (k) => !dits.includes(k) && !!dits.push(k)
  const debut = essai ? min(0.3, run.miroir ?? 0) : 0, dur = [1, 0.95, 0.9][min(2, essai)], prix = [0.08, 0.065, 0.05, 0.04, 0.035][min(4, essai)]
  t.pose(P.x, P.z, NORD)
  t.brise(0.05, 0.02, 0.1)
  const { M, canard } = riviere(t, { canard: [NID.x, NID.z] }), G = glace(t, M)
  const voile = brume(t, { force: essai ? 0.1 : 0.34, film: 7 }), est = aube(t, { k: 0.62, but: 0.62 }), feu = soleil(t, M)
  M.fin = 0.34 // the eye is a hand above the water
  voile.but = 0, voile.vite = essai ? 0.05 : 0.014
  voile.ouvre(P.x, P.z, 15, { sec: true })
  const rail = (v) => {
    t.flou = voile.force > 0.06 ? 0.7 / voile.force + 4 : null
    if (!v || voile.force < 0.01) return
    const dx = v.to.x - v.from.x, d = dx < 0 ? v.from.x - PONT.x - PONT.demi : PONT2.x - PONT.demi - v.from.x
    voile.fixe = abs(dx) > 0.4 * abs(v.to.z - v.from.z) && d > 8 ? voile.cale(d) : null
  }
  let etape = 'film', image = {}, age = 0, lisse = debut, haute = debut, penche = 0, appui = 0, sens = 0, vers = 0, tour = essai ? 1.6 : 2.6, hoche = 0, fort = 0, repit = 0, serre = 0, main = 0, sommeil = debut ? 1 : 0, chute = 0, s = 0, jour = 0.05, jourBut = 0.05, vue = debut, silence = 0, brisees = 0
  run.ronds ??= 0

  // ---- eighty-eight people, the same on both sides
  const archers = [], lampes = [], armees = [[], []], chefs = []
  for (const camp of [0, 1]) {
    const yaw = camp ? NORD : SUD, z1 = camp ? RIVE_S : RIVE_N, z2 = camp ? 32.14 : 15.76
    const un = (x, z, kit, o = {}) => {
      const f = b.recrute({ camp, x, z, yaw, kit, extra: ['foulard', ...(rnd() < 0.3 ? ['brassard'] : []), ...(o.lampe && camp ? ['ceinture'] : []), ...(o.extra ?? [])], couleur: TISSUS[camp], size: r(0.97, 1.04), ...(o.body !== undefined ? { body: o.body } : {}) })
      f.etat = 'scene', f.solide = false, f.basse = !!(o.lampe && camp), f.place = { x, z }
      if (o.lampe) lampes.push(f)
      armees[camp].push(f)
      return f
    }
    COLS.forEach((x, i) => {
      const z = z1 + (camp ? 1 : -1) * 0.12 * sin(i * 2.3)
      if (i === CHEF) return
      if (SANS.includes(i)) return void un(x, z, i % 6 ? (camp ? 'baton' : 'lanterne') : 'lance', { lampe: i % 6 > 0 })
      const f = un(x, z, 'arc', { body: !camp && i === 7 ? 4 : !camp && i === 8 ? 1 : [0, 1, 3, 4, 6, 7][(i * 5 + camp * 2) % 6] })
      f.col = i, f.bande = false
      archers.push(f)
    })
    FOND.forEach((x, i) => un(x, camp ? min(z2, facade(1, x)) : z2, i % 5 === 2 ? (camp ? 'lance' : 'lanterne') : ['lance', 'faux', 'baton', 'lance', 'maillet'][i % 5], { lampe: i % 5 === 2, extra: i % 7 === 3 ? ['cape'] : i % 7 === 5 ? ['chapeau'] : [] }))
    chefs.push(quelqu_un(t, camp ? 'masuo' : 'hatsuno', COLS[CHEF], z1, yaw))
    chefs[camp].etat = 'scene', chefs[camp].solide = false, chefs[camp].place = { x: COLS[CHEF], z: z1 }
    armees[camp].push(chefs[camp]), lampes.push(chefs[camp])
  }
  const [hatsuno, masuo] = chefs, elle = archers.find((f) => !f.camp && f.col === 7), voisin = archers.find((f) => !f.camp && f.col === 8), vis = (f) => archers.find((g) => g.camp !== f.camp && g.col === f.col)
  const bandes = () => archers.reduce((n, f) => n + (f.bande ? 1 : 0), 0)
  const bande = (f, sec) => { f.bande = true, sec ? b.joue(f, 'arc.bande', { fade: 0, tenir: true }) : b.joue(f, 'arc.arme', { fade: 0.25, puis: () => f.bande && b.joue(f, 'arc.bande', { fade: 0.12, tenir: true }) }) }
  const baisse = (f, vite = 1) => { if (!f.bande) return; f.bande = false, b.joue(f, 'arc.baisse', { fade: 0.1, vite, puis: () => b.joue(f, 'arc.repos', { fade: 0.3, tenir: true }) }) }
  const pose_ = () => { for (const f of [...armees[0], ...armees[1]]) f.p.x = f.place.x, f.p.z = f.place.z, f.but = null, f.yaw = f.camp ? NORD : SUD, f.regard = null }
  // The first rank has just come out of the river; it still runs down their legs.
  function remonte() {
    for (const camp of [0, 1]) for (const f of armees[camp]) if (abs(f.place.z - (camp ? RIVE_S : RIVE_N)) < 0.3 && !chefs.includes(f)) {
      f.p.z = camp ? r(28.4, 29.5) : r(18.5, 19.6), f.solide = false
      f.but = { x: f.place.x, z: f.place.z, pace: r(0.75, 1.15), yaw: camp ? NORD : SUD, stop: 0.06, arrive: () => { f.goutte = 5, f.kit === 'arc' && t.apres(r(0.2, 1.1), () => bande(f)) } }
    }
  }
  const arrows = vu ? [0, 1].map((camp) => plantees(scene, celMat, COLS.filter((_, i) => !SANS.includes(i)), camp ? 31.24 : 16.74, camp ? 1 : -1)) : []

  // ---- what the night has left along the south quay, behind us
  const B = vu ? barge(scene, celMat) : null, bord = []
  const aBord = (f, a, z, yaw, geste, h = 0.085) => { f.etat = 'scene', f.solide = false, f.sec = f.tient = true, bord.push({ f, a, z, yaw, h }), b.joue(f, geste, { fade: 0, tenir: true, vite: geste === 'couche' ? 0.8 : 1 }) }
  for (const [qui, z] of [['yaichi', -0.55], ['mineko', 0.55]]) aBord(quelqu_un(t, qui, BARGE.x, BARGE.z, OUEST), 0.95, z, OUEST, 'couche', 0.2)
  const archer = quelqu_un(t, 'archer', BARGE.x, BARGE.z, OUEST, { kit: 'libre' }), heita = quelqu_un(t, 'heita', BARGE.x + 2.4, BARGE.z, EST)
  aBord(archer, -1.25, 0, OUEST, 'couche', 0.2)
  heita.etat = 'scene', heita.solide = false, heita.sec = heita.tient = true, bord.push({ f: heita, a: 2.4, z: 0.1, yaw: EST, h: 0.085 })
  const goro = quelqu_un(t, 'gorobei', 63.75, 32.0, EST), yaeko = quelqu_un(t, 'yaeko', 73.2, 31.75, OUEST), tsuneo = quelqu_un(t, 'tsuneo', 71.2, 31.75, OUEST)
  for (const f of [goro, yaeko, tsuneo]) f.etat = 'scene', f.solide = false
  const pot = vu ? chaudron(scene, celMat) : null, tapis = vu ? table(scene, celMat, { menu: 4, seed: 5 }) : null, mur = vu ? mantelet(scene, celMat) : null, lames = vu ? [couteau(null, celMat), sabre(null, celMat)] : []
  if (vu) {
    pot.position.set(64.45, 0, 31.95), pot.plein(0.12), pot.couvercle.visible = false
    tapis.position.set(72.2, 0.02, 31.75)
    mur.position.set(62.6, EAU - 0.1, 30.3), mur.rotation.set(0.12, PI, 0)
    // Stuck in the same door, side by side. Nobody has asked for them back.
    lames.forEach((g, i) => { mur.add(g), g.position.set(-0.22 + 0.34 * i, 1.02 + 0.1 * i, -0.2), g.rotation.set(1.35, 0.3 - 0.5 * i, 0.4 - 0.7 * i) })
  }
  const linge = vu ? new Group() : null
  if (vu) pansement(bandage, archer.body).mesh(linge, celMat), (linge.matrixAutoUpdate = false), scene.add(linge)
  const doigt = vu ? pouce(scene, celMat, 0xe0ac84) : null, pluie = vu ? graines(scene, celMat) : null
  if (doigt) doigt.matrixAutoUpdate = false

  // ---- the three of us
  const H = double(t, 'hero', P.x, P.z - 0.17, NORD), T = double(t, 'takeru', P.x, P.z + 0.17, SUD), R = double(t, 'rino', BARGE.x - 0.4, BARGE.z + 0.62, OUEST)
  const lace = lacet(T, celMat)
  lace.defait = 1, lace.vent = 0.08
  t.props.add({ update: (dt, time) => lace.update(dt, time), clear: () => lace.clear() })
  const Hp = Float32Array.from(RETIENT), Tp = Float32Array.from(DORT), eveil = Float32Array.from(RETIENT)
  const la = (w, x, z, yaw, p, h) => (w.place(x, z, yaw, h), w.tient(p, { sec: true }))
  const face = (a, c, h = 1.42) => { const p = c.p ?? c; a.regarde({ get x() { return p.x }, get z() { return p.z }, get y() { return p.y + h - (c.n?.[1] ?? 0) } }) }
  la(R, BARGE.x - 0.45, BARGE.z + 0.62, OUEST - 0.5, VEILLE, EAU + 0.085)
  const MAIN = { x: P.x - 0.33, y: EAU + 0.83, z: P.z }, poing = () => W.set(MAIN.x + 0.02 * serre, MAIN.y + 0.012 * serre, MAIN.z)
  const prises = (on) => { H.prend('g', on ? () => poing().clone().add({ x: 0, y: -0.012, z: -0.02 }) : null), T.prend('d', on ? () => poing().clone().add({ x: 0, y: 0.014, z: 0.02 }) : null) }
  // One mast with four feet. He goes, we go with him: the backs never part.
  function tiennent(dt, time) {
    const a = 0.27 * penche, sn = sin(a), c = 1 - cos(a), z = 0.94 * sn
    sommeil = doux(sommeil, etape === 'tombe' ? 0 : rampe((lisse - 0.015) / 0.2), 0.8, dt)
    mele(eveil, DORT, sommeil, Tp)
    // The head goes first, always, and the rest of him follows it.
    const k = hoche * (0.35 + 0.65 * sommeil)
    // It rests on our left shoulder, the side the river can see.
    const pose_t = (1 - 0.75 * abs(k)) * sommeil
    Tp[9] = mix(-0.06, k > 0 ? -0.55 : 0.3, abs(k)) - 0.02 * sin(time * 1.1), Tp[10] = -0.55 * pose_t, Tp[11] = -0.36 * pose_t, Tp[0] += 0.12 * sommeil, Tp[8] -= 0.07 * pose_t
    Tp[2] -= z, Tp[1] += 0.94 * c + 0.02 * abs(k), Tp[3] -= a, Tp[6] -= 0.1 * max(0, k)
    Tp[44] = sommeil * (1 - 0.2 * max(0, sin(time * 0.37) - 0.9) * 10)
    Hp.set(RETIENT)
    Hp[2] += z, Hp[1] += 0.94 * c, Hp[3] += a + 0.05 * appui, Hp[6] += 0.04 * appui, Hp[9] -= 0.5 * a + 0.14 * sommeil, Hp[0] += 0.09 * sommeil, Hp[11] += 0.16 * sommeil
    T.tient(Tp, { vite: 13, mou: 0.95 }), H.tient(Hp, { vite: 13, mou: 0.95 })
    T.halete = mix(0.014, 0.03, sommeil), T.souffle_ = mix(2, 1.15, sommeil)
    MAIN.z = P.z + 0.83 * sn, serre = max(0, serre - dt * 1.6)
  }
  function colle(cap = 0) {
    if (cap === 0) la(H, P.x, P.z - 0.17, NORD, Hp), la(T, P.x, P.z + 0.17, SUD, Tp)
    H.regarde(null), T.regarde(null)
    R.montre(true)
  }

  // ---- words
  const voix = { hero: H, takeru: T, rino: R }, levres = (qui, d) => { if (voix[qui]) voix[qui].mot = d }, lire = (x) => 0.6 + x.length / 17
  let mots = []
  const dis = (list, puis = null) => { mots.push(...list.map((l) => (typeof l === 'number' ? { att: l, puis: () => {} } : typeof l === 'function' ? { puis: l } : { l })), ...(puis ? [{ puis }] : [])) }
  const parle = () => t.parle || mots.length > 0
  function parole(dt) {
    if (!mots.length || t.parle || t.film) return
    if (mots[0].att > 0) return void (mots[0].att -= dt)
    const m = mots.shift()
    if (m.puis) return m.puis()
    levres(m.l[0], lire(m.l[1]))
    t.dis([m.l])
  }
  const haut = (p) => p && [p[0], p[1] - t.sol(p[0], p[2]), p[2]], au = (p) => ({ x: p[0], y: p[1], z: p[2] }), tenue = (q) => ({ from: au(q.de2 ?? q.de), to: au(q.vers2 ?? q.vers), fov: q.fov })
  const plan = (shots, puis, reste = null) => { mots = [], etape = 'film', t.ui.etat.touche = null, (t.ui.etat.troupe = []), t.plan(shots.map((q) => ({ ...q, de: haut(q.de), vers: haut(q.vers), de2: haut(q.de2), vers2: haut(q.vers2), quand: [...(q.quand ?? []), ...(q.dit ?? []).map(([a, w, x]) => [a, () => levres(w, lire(x))])] })), () => { const q = shots.at(-1); puis(), t.film || (image.view = reste?.() ?? tenue(q)) }) }
  const os = (f, nom, l = [0, 0, 0]) => { const i = OS.indexOf(nom); return new Vector3(...l).applyMatrix4(t.army.bone(f, i, M4).multiply(corps(f.body).rest[i])) }

  // ---- the only frame of the phase. It settles into the axis of the river, and
  // half of the picture ends up being the other half.
  function cadre() {
    const q = rampe(vue / 0.8), x = mix(69.8, 69, q) - 2.9 * rampe(s / 9), y = EAU + 0.5
    return { from: { x, y, z: mix(24.62, P.z, q) }, to: { x: 77.4, y: mix(0.14, y, q), z: P.z }, fov: mix(38, 40, q) + 6 * rampe(s / 9) }
  }

  // ---- a foot moves, a ring leaves, and thirty strings hear it
  function rond(cote, k = 1) {
    if (repit > 0) return
    repit = 1.25
    run.ronds++, brisees++
    M.rond(P.x - 0.1, P.z + 0.3 * cote, 1.5 * k), t.apres(0.16, () => M.rond(P.x - 0.12, P.z + 0.34 * cote, 0.9 * k))
    t.son.ploc?.(0), t.apres(0.22, () => t.son.bande?.(7))
    lisse = max(0, lisse - prix)
    for (const f of archers) if (f.bande && rnd() < 0.5) f.yaw += r(-0.05, 0.05), t.apres(0.7, () => (f.yaw = f.camp ? NORD : SUD))
    // Whoever keeps splashing gets there too: so many rings end up looking like somebody.
    if (lisse <= 0 && (haute >= 0.15 || brisees > 4)) volee()
  }
  function tombe() {
    etape = 'tombe', chute = 0, mots = []
    const av = penche > 0
    prises(false)
    T.tient(av ? GENOU : ASSIS, { vite: 7, mou: 0.75 }), T.humeur = 'peur'
    H.tient(GARDE, { vite: 9 }), t.apres(0.5, () => { H.va(P.x - 0.1, P.z - 0.32, 1.2, SUD - 0.3), H.tient(PENCHE, { vite: 6 }) })
    if (av) T.z += 0.5
    for (const d of [0.12, 0.3, 0.5]) t.apres(d, () => M.rond(P.x + r(-0.2, 0.2), P.z + (av ? 0.8 : 0.3), 1.9))
    t.son.plouf(0, 1), t.dust.souffle(P.x, EAU + 0.12, P.z + (av ? 0.8 : 0.3), { n: 12, r: 0.4, size: 0.5, colour: 0xe4f0f2, force: 3, life: 0.8, alpha: 0.55 })
    t.apres(0.35, () => t.son.bande?.(6)), t.apres(0.9, () => canard.crie(0.8)), canard.regarde({ x: P.x, z: P.z + 0.6 }, 3)
    lisse = 0
  }
  // Too many rings: somebody thought he had seen somebody move.
  function volee() {
    etape = 'volee', chute = 0, mots = []
    prises(false)
    T.tient(GARDE, { vite: 14 }), H.tient(GARDE, { vite: 14 }), T.humeur = 'peur'
    canard.plongeon(), t.foule(0.5)
    for (const f of archers) if (f.bande) t.apres(0.25 * rnd(), () => b.joue(f, 'arc.echappe', { fade: 0.05, puis: () => b.joue(f, 'arc.repos', { fade: 0.3, tenir: true }) })), (f.bande = false)
    for (const camp of [0, 1]) t.apres(0.15 + 0.2 * camp, () => { t.son.corde?.(294, 0, 1), t.volee({ x: camp ? 80.4 : 79.6, z: camp ? 22.6 : 25.6, r: 2.9, de: { x: 85, y: 1.4, z: camp ? 31 : 17 }, n: 15, life: 1.25, high: 3.2, eau: EAU, impact: () => { t.secoue(0.6), t.son.plouf(3, 0.8); for (let i = 0; i < 6; i++) M.rond(r(77.4, 82), r(21, 27), r(0.7, 1.3)) } }) })
  }

  // ---- what happens while nothing moves
  const trait = { g: vu ? fleche(scene, celMat) : null, etat: 'non', t: 0, a: null, x: 0, y: 0, z: 0 }
  const signe = t.marque({ kind: 2, x: 80, z: 28, y: EAU, w: 1, d: 0.17, yaw: 0, colour: [1, 0.46, 0.2], value: 1, force: 0 }), cible = t.marque({ kind: 1, x: CHUTE.x, z: CHUTE.z, y: EAU, w: 0.5, colour: [1, 0.46, 0.2], value: 0, force: 0 })
  if (trait.g) trait.g.visible = false
  function part() {
    const f = archers.filter((f) => f.camp && f.bande).sort((a, c) => abs(a.p.x - 82.6) - abs(c.p.x - 82.6))[0]
    if (!f) return
    f.bande = false
    b.joue(f, 'arc.echappe', { fade: 0.04, puis: () => b.joue(f, 'arc.repos', { fade: 0.4, tenir: true }) })
    t.son.corde?.(247, 0, 1.2), t.son.fleche(6)
    Object.assign(trait, { etat: 'vol', t: 0, a: { x: f.p.x - 0.3, y: 1.42, z: f.p.z - 0.8 } })
    silence = 1
    const encore = !neuf('fleche')
    dis([0.35, ['Une voix du sud', encore ? 'C’est encore la corde ! J’ai déjà dit pardon !' : 'Pardon ! C’est la corde ! C’est parti tout seul !', { mood: 'peur' }], 0.5, ['Une voix du nord', encore ? 'Et lui ?' : 'Il l’a eu ?', { mood: 'peur' }], 3.4, ['Une voix du nord', encore ? 'Il mange encore.' : 'Non. Il mange.', { mood: 'calme' }]], () => (silence = 0))
  }
  function vole(dt, time) {
    const o = trait
    if (o.etat === 'non') return
    o.t += dt
    if (o.etat === 'vol') {
      const q = min(1, o.t / 1.75), H_ = 3.1, y1 = EAU + 0.05
      o.x = mix(o.a.x, CHUTE.x, q), o.z = mix(o.a.z, CHUTE.z, q), o.y = mix(o.a.y, y1, q) + 4 * H_ * q * (1 - q)
      const dx = CHUTE.x - o.a.x, dz = CHUTE.z - o.a.z, dy = y1 - o.a.y + 4 * H_ * (1 - 2 * q)
      o.yaw = atan2(-dx, -dz), o.tang = atan2(dy, hypot(dx, dz))
      // The sign of the whole night: something is coming, turn round.
      const l = hypot(dx, dz), w = max(0.1, (q * l) / 2)
      Object.assign(signe, { x: o.a.x + (dx / l) * w, z: o.a.z + (dz / l) * w, w, yaw: atan2(-dz, dx), dirty: true }), signe.force = 0.9 * min(1, o.t * 5), cible.value = q, cible.force = 0.9 * q
      if (q >= 1) o.etat = 'eau', o.t = 0, M.rond(CHUTE.x, CHUTE.z, 1.3), t.son.plouf(1, 0.45), t.dust.souffle(CHUTE.x, EAU + 0.1, CHUTE.z, { n: 6, r: 0.12, size: 0.26, colour: 0xe4f0f2, force: 2.4, life: 0.6, alpha: 0.5 }), canard.regarde({ x: CHUTE.x, z: CHUTE.z }, 5.6), canard.haut = 1
    } else {
      // Down, up again like a cork, then flat, and it points at nobody.
      const u = o.t
      o.y = EAU - 0.42 * exp(-u * 1.4) * abs(cos(u * 2.6)) - 0.004 + 0.005 * sin(time * 1.4)
      o.tang = mix(o.tang0 ??= o.tang, 0.02 * sin(time * 1.1), rampe((u - 0.7) / 1.3)), o.yaw += 0.05 * dt * exp(-u * 0.05)
      if (u > 0.55 && !o.saute) o.saute = true, M.rond(CHUTE.x, CHUTE.z, 0.8), t.son.ploc?.(2)
      signe.force = doux(signe.force, 0, 7, dt), cible.force = doux(cible.force, 0, 7, dt)
      if (u > 5.6 && !o.mange) o.mange = true, canard.etat = 'mange', canard.t = 1.6
    }
    if (o.g) o.g.visible = true, o.g.position.set(o.x, o.y, o.z), o.g.rotation.set(o.tang, o.yaw, 0, 'YXZ')
  }
  const eteint = (f) => { if (f.eteint) return; f.eteint = true, t.son.meche?.(6) }
  const EVENTS = [
    [0.06, 'appuie', () => neuf('appuie') && dis([['takeru', 'Appuie-toi, si tu veux.', { mood: 'épuisé' }], ['hero', 'C’est toi qui t’appuies.'], ['takeru', 'Je ne m’appuie pas. Je te retiens.', { mood: 'épuisé' }]])],
    [0.17, 'bras', (sec) => {
      const deux = () => { baisse(elle, 0.8), t.apres(2.2, () => baisse(vis(elle), 0.8)) }
      if (sec) return [elle, vis(elle)].forEach((f) => { f.bande = false, b.joue(f, 'arc.repos', { fade: 0, tenir: true }) })
      neuf('bras') ? dis([['Une archère du nord', 'J’ai mal au bras.', { mood: 'épuisé' }], ['Son voisin', 'Baisse-le.'], ['Une archère du nord', 'Eux, ils ne l’ont pas baissé.', { mood: 'doute' }], ['Son voisin', 'Ils ont mal aussi.', { mood: 'peine' }]], deux) : deux()
    }],
    [0.3, 'main', (sec) => {
      const tient = () => { main = 1, prises(true), t.son.semelle?.(0.4, 0) }
      if (sec || !neuf('main')) return tient()
      dis([['takeru', 'Si je m’endors, tu me réveilles.', { mood: 'épuisé' }], ['hero', 'Non.', { mood: 'calme' }]], tient)
    }],
    [0.42, 'eau', () => neuf('eau') && dis([['Une voix du sud', 'On se voit, dans l’eau.', { mood: 'doute' }], ['Une autre', 'Qui ?'], ['Une voix du sud', 'Nous. Et eux dessous, à l’envers. On se tient par les pieds.', { mood: 'peine' }]])],
    [0.55, 'fleche', part],
    [0.7, 'lanterne', () => {
      const souffle = () => { eteint(hatsuno), t.apres(1.3, () => eteint(masuo)), lampes.filter((f) => !chefs.includes(f)).sort((a, c) => a.p.x - c.p.x).forEach((f, i) => t.apres(2.6 + 0.42 * i, () => eteint(f))) }
      neuf('lanterne') ? dis([['Masuo', 'Il y a dix ans, ici. Qui tenait la lanterne, de votre côté ?', { mood: 'doute' }], ['Hatsuno', 'Moi. Je l’ai posée sur un caillou, et je suis partie.'], ['Masuo', 'Je l’ai éteinte. D’une flèche. C’est mon métier.', { mood: 'peine' }], ['Hatsuno', 'Il y avait du monde sur l’eau.'], ['Masuo', 'On n’y voyait plus rien.', { mood: 'peine' }], 0.8], souffle) : souffle()
    }],
    // Two by two, from the furthest to the nearest, and each one waits to see
    // his reflection do it.
    [0.885, 'arcs', () => [...new Set(archers.map((f) => f.col))].sort((a, c) => c - a).forEach((col, i) => { for (const camp of [0, 1]) { const f = archers.find((f) => f.col === col && f.camp === (i + camp) % 2); t.apres(0.55 * i + 0.8 * camp, () => { f.bande && t.son.arcs?.(max(4, f.p.x - 74)), baisse(f, 0.85) }) } })],
  ]
  const faits = new Set()
  function passe() {
    for (const [seuil, nom, fn] of EVENTS) if (lisse >= seuil && !faits.has(nom)) return faits.add(nom), void fn(false)
  }

  // ---- things that follow somebody
  let bouton = null, pris = null
  function objets(dt, time) {
    if (vu) {
      B.position.set(BARGE.x, EAU + 0.012 * sin(time * 1.2), BARGE.z), B.rotation.y = EST
      pluie.position.y = EAU + 0.004 * sin(time * 1.3)
    }
    BARGE.x += BARGE.v * dt
    if (BARGE.v) R.x = BARGE.x - 0.45
    for (const o of bord) o.f.gy = EAU + o.h, o.f.p.set?.(BARGE.x + o.a, o.f.gy, BARGE.z + o.z), (o.f.yaw = o.yaw)
    if (vu) {
      os(archer, 'buste'), linge.matrix.copy(M4), linge.matrixWorldNeedsUpdate = true
      os(archer, 'mainD'), doigt.matrix.copy(M4).multiply(POUCE), doigt.matrixWorldNeedsUpdate = true
      doigt.plie(0.5 + 0.5 * sin(max(0, remue - 0.4) * 3.6) * rampe(remue) * rampe((5 - remue) / 0.8))
    }
    if (remue > 0) remue += dt
    vole(dt, time), porte_(dt), rends(dt), pose2(dt)
    for (const f of armees[0]) goutte(f, dt)
    for (const f of armees[1]) goutte(f, dt)
    voile.teinte.forEach((_, i) => (voile.teinte[i] = J.gain[i] ** 0.92))
  }
  const POUCE = new Matrix4().makeRotationFromEuler({ isEuler: true, x: 0.2, y: 0.5, z: 0.5, order: 'XYZ' }).setPosition(0.03, -0.05, -0.02)
  let remue = 0
  function goutte(f, dt) {
    if (!(f.goutte > 0) || (f.goutte -= dt) <= 0 || rnd() > dt * 1.3) return
    M.rond(f.p.x + r(-0.2, 0.2), f.camp ? 30.6 : 17.4, 0.25), rnd() < 0.3 && t.son.ploc?.(8)
  }
  let J = t.heure(0)
  function ciel(dt) {
    if (jour > 1) return
    jour = min(jourBut, jour + 0.02 * dt * (etape === 'soleil' ? 1.4 : 1))
    J = t.heure(jour)
    est.force = 1 - rampe((jour - 0.07) / 0.27)
    M.eclat = 1 - 0.86 * rampe((jour - 0.2) / 0.6)
    if (M.uniformes) M.uniformes.teinte.value = [0.55, 0.72, 0.95].map((c, i) => mix(c, [0.4, 0.34, 0.3][i], rampe((jour - 0.15) / 0.5)))
    M.lisse = etape === 'matin' ? 0.5 : doux(M.lisse, 0.12 + 0.88 * lisse, 2.5, dt)
  }

  // ---- morning
  const convoi = { x: 0, on: false }, lampe = { k: 0, on: false, l: null, de: null, a: null }, couv = { g: null, k: 0, on: false, s: null, x: MARCHE.x + 0.4, y: 0.5, z: MARCHE.z }
  function porte_(dt) {
    if (convoi.on) convoi.x -= 0.62 * dt
    const x = 72.2 + convoi.x
    if (convoi.on) for (const [f, dx, geste] of [[tsuneo, -1.05, 'porteurAvant'], [yaeko, 1.05, 'porteur']]) f.p.x = x + dx, f.p.z = 31.78, f.yaw = OUEST, f.gy = 0, f.g_ !== geste && ((f.g_ = geste), b.joue(f, geste, { fade: 0, tenir: true, vite: 0.52 }))
    if (tapis) tapis.position.set(x, convoi.on ? 0.74 : 0.3, 31.78)
  }
  // One lamp goes back to where it came from, with its handle first.
  function rends(dt) {
    if (!lampe.on) return
    lampe.k += dt
    const { de, a, l } = lampe
    if (lampe.k > 1.5 && !lampe.tend) lampe.tend = true, b.joue(de, 'tend', { fade: 0.25, tenir: true, vite: 0.7 }), t.apres(0.55, () => b.joue(a, 'recoit', { fade: 0.25, tenir: true, vite: 0.7 }))
    if (lampe.k > 3.4 && !lampe.rendu) lampe.rendu = true, t.son.toc(5), b.joue(de, 'salue', { fade: 0.4 })
    const m = os(lampe.k > 2.9 ? a : de, 'mainD', [-0.024, -0.082, 0])
    l.x = doux(l.x, m.x, 9, dt), l.y = doux(l.y, m.y - 0.22, 9, dt), l.z = doux(l.z, m.z, 9, dt)
  }
  // The second blanket. His hands know the way; he does not wake up for it.
  function pose2(dt) {
    if (!couv.on) return
    couv.k += dt
    // Out of the bag, onto his knees, then from there to the stone.
    const k = couv.k, A = [MARCHE.x + 0.4, 0.5, MARCHE.z + 0.1], L = [MARCHE.x - 0.02, 0.45, MARCHE.z - 0.33], C = [PLACE.x, 0.226, PLACE.z], u = rampe((k - 1.5) / 0.9), q = rampe((k - 2.7) / 1.1)
    couv.s?.ouvre(rampe((k - 0.5) / 0.8))
    const at = A.map((a, i) => mix(mix(a, L[i], u), C[i], q)), x = at[0], y = at[1] + 0.1 * sin(u * PI) + 0.13 * sin(q * PI), z = at[2]
    if (couv.g) couv.g.visible = k > 1.4, couv.g.position.set(x, y, z), couv.g.rotation.set(0, 0.7 * (1 - u) + 0.05, 0.12 * sin(u * PI) - 0.16 * sin(q * PI))
    if (k > 0.35 && !couv.a) couv.a = true, T.tient(PUISE, { vite: 5, mou: 1 }), T.prend('d', () => ({ x: couv.x + 0.17, y: couv.y + 0.1, z: couv.z + 0.02 }))
    if (k > 2.1 && !couv.b) couv.b = true, T.tient(BORD, { vite: 5, mou: 1 }), T.prend('g', () => ({ x: couv.x - 0.13, y: couv.y + 0.1, z: couv.z + 0.03 }))
    if (k > 2.75 && !couv.e) couv.e = true, T.tient(COUVRE, { vite: 4, mou: 1 }), T.prend('d', null)
    Object.assign(couv, { x, y, z })
    // Flattened with the palm, twice. It has to be good, for somebody.
    if (k > 4 && !couv.c) couv.c = true, T.prend('g', () => ({ x: PLACE.x + 0.04, y: 0.35 + 0.05 * max(0, sin((couv.k - 4) * 5.4)) * (couv.k < 5.4 ? 1 : 0), z: PLACE.z + 0.04 }))
    if (k > 5.7 && !couv.d) couv.d = true, T.prend('g', null), T.tient(BORD, { vite: 3, mou: 1 })
  }
  // Out of the ranks one by one, and home by the lane they came from.
  function rentrent() {
    for (const f of [...armees[0], ...armees[1]]) {
      if (chefs.includes(f)) continue
      const q = ruelle(f.camp, f.p.x), bout = { x: q.x + q.w * (rnd() - 0.5), z: q.coin + (f.camp ? 0 : 0.4) }, d = abs(f.p.x - q.x) * 0.55 + r(0, 3), pace = r(0.85, 1.35)
      f.bande = false, f.eteint = true, b.libre(f), f.solide = false, f.etat = 'garde'
      b.joue(f, rnd() < 0.16 ? 'salue' : rnd() < 0.12 ? 'merci' : 'regarde', { fade: 0, tenir: true })
      t.apres(max(0, d - 2.4), () => { if (!b.tous.includes(f)) return; b.libre(f), f.but = { ...bout, pace, stop: 0.6, arrive: () => (f.but = { x: bout.x + r(-0.3, 0.3), z: q.fond, pace, stop: 0.8, arrive: (g) => b.renvoie(g) }) } })
    }
  }
  function matin() {
    etape = 'film', jour = 1.55, s = 0
    J = t.heure(jour)
    est.clear(), feu.clear()
    G.force = 0.7, M.lisse = 0.55, M.eclat = 0.05, voile.force = voile.but = 0, silence = 0
    for (const g of arrows) g.visible = false
    prises(false), T.humeur = 'calme'
    T.montre(true), la(T, MARCHE.x, MARCHE.z, NORD, BORD, MARCHE.y)
    lace.defait = 1
    la(H, 67.3, 30.98, NORD + 0.35, GENOU, 0.21), H.regarde(null)
    rentrent()
    convoi.on = true, convoi.x = 1.4
    const un = (camp, x, z, yaw, body) => { const f = b.recrute({ camp, x, z, yaw, kit: 'libre', body, extra: ['foulard'], couleur: TISSUS[camp] }); f.etat = 'scene', f.solide = false, f.sec = true; return f }
    lampe.de = un(0, 72.9, 25.72, SUD, 3), lampe.a = un(1, 72.9, 27.1, NORD, 6)
    lampe.l = t.lanterne({ sorte: 1, x: 73.1, y: 0.3, z: 26.2, taille: 0.85, feu: 0.02, force: 0 }), lampe.on = true, lampe.k = 0
    for (const [f, z, yaw] of [[hatsuno, 27.35, SUD], [masuo, 28.75, NORD]]) f.eteint = true, b.libre(f), f.etat = 'scene', f.sec = true, f.but = null, f.gy = f.p.y = lampe.de.gy, f.p.x = 76.6, f.p.z = z, f.yaw = yaw, b.joue(f, f === hatsuno ? 'eclaire' : 'regarde', { fade: 0, tenir: true })
    if (vu) couv.s = sac(scene, celMat), couv.s.position.set(MARCHE.x + 0.5, 0.2, MARCHE.z + 0.12), couv.s.rotation.y = 0.35, couv.g = couverture(scene, celMat), (couv.g.visible = false)
    canard.va(75.2, 24.6)
  }

  // ---- films
  const CHOIX = { de: [82.5, 1.42, 19.7], vers: [83.5, 1.36, 16.5], fov: 31 }
  const TROIS = { de: [84.15, 1.5, 19.2], vers: [84.98, 1.2, 16.5], de2: [84.35, 1.48, 18.95], fov: 33, s: 7.2, quand: [[0, () => { pose_(); for (const f of archers) f.bande || bande(f, true) }]], dit: [[0.4, 'Une archère du nord', 'Il te reste combien de flèches ?', { mood: 'épuisé' }], [3.4, 'Son voisin', 'Trois.'], [5, 'Une archère du nord', 'Eux aussi. J’ai compté.', { mood: 'peine' }]] }
  function question() {
    etape = 'choix'
    image.view = tenue(CHOIX)
    t.choix([{ nom: 'Pour le canard.', note: 'il était là avant' }, { nom: 'Pour ceux qui tombent dedans.', note: 'il en tombe des deux' }, { nom: 'Ne pas bouger', note: 'quelqu’un dort' }, { nom: 'Aucune. On a les pieds mouillés.', note: 'dire vrai' }], (i) => {
      run.rive = ['canard', 'tombes', 'silence', 'pieds'][i] ?? 'silence'
      const h = { de: [82.75, 1.4, 19], vers: [83.52, 1.38, 16.5], de2: [82.85, 1.4, 18.75], fov: 29 }
      plan([[
        { ...h, s: 2.6, quand: [[0.2, () => (hatsuno.regard = { x: NID.x, z: NID.z })]], dit: [[0.5, 'Hatsuno', 'Il n’a pas voté.', { mood: 'doute' }]] },
      ], [
        { de: [82.6, 1.4, 28.9], vers: [83.52, 1.36, 31.45], de2: [82.7, 1.4, 29.1], fov: 31, s: 3.4, dit: [[0.5, 'Masuo', 'Alors vous n’avez pas fini.', { mood: 'peine' }]] },
      ], [
        { de: [71.9, 0.6, 19.3], vers: [76.25, 0.4, 24.1], de2: [72.3, 0.56, 19.9], fov: 29, s: 6.4, dit: [[0.6, 'Une voix du nord', 'Pas de réponse.', { mood: 'doute' }], [2.8, 'Son voisin', 'Ils dorment ?', { mood: 'doute' }], [4.7, 'Une voix du nord', 'Un sur deux.', { mood: 'calme' }]] },
      ], [
        { ...h, s: 7.4, dit: [[0.5, 'Hatsuno', 'Nous aussi. La dernière fois, je n’ai réveillé personne pendant un mois. Personne ne dormait.', { mood: 'peine' }]] },
      ]][i].concat(TENU()), commence, cadre)
    // Not answering is one of the answers, and nobody has to press for it.
    }, { tait: [2, 16] })
  }
  const TENU = () => { const c = cadre(), p = (q) => [q.x, q.y, q.z]; return [{ de: [c.from.x - 0.5, c.from.y - 0.05, c.from.z + 0.1], vers: p(c.to), de2: p(c.from), fov: c.fov, s: 2.4, quand: [[0, () => { colle(), pose_(), (hatsuno.regard = null), canard.va(NID.x, NID.z) }]] }] }
  function commence() {
    etape = 'jeu', age = 0
    pose_()
    for (const f of archers) if (!f.bande && !(faits.has('bras') && f.col === 7)) bande(f, true)
    t.lentille(), t.foule(0)
  }
  const REPRISES = [
    [['takeru', 'Je ne dormais pas.', { mood: 'épuisé' }], ['hero', 'Tu ronflais.'], ['takeru', 'Je réfléchissais. Fort.', { mood: 'épuisé' }]],
    [['takeru', 'J’ai rêvé que j’étais assis.', { mood: 'épuisé' }], ['hero', 'Tu l’étais.']],
    [['hero', 'Ça va ?', { mood: 'doute' }], ['takeru', 'J’ai de l’eau dans une oreille. L’autre va très bien.', { mood: 'épuisé' }]],
    [['takeru', 'Remets-toi où tu étais. J’avais fait ma place.', { mood: 'épuisé' }]],
  ]
  const rino_ = () => {
    // What is in the pocket, if something is.
    const plein = bandage !== 'donne', o = vu ? mouchoir(celMat, bandage) : null, e = vu && bandage === 'echarpe' ? roulee(celMat) : null
    for (const g of [o, e]) g && (scene.add(g), (g.visible = false))
    return { plein, o, e, k: 0 }
  }
  let poche = null
  function fin() {
    const c = { de: [73.6, 0.74, P.z], vers: [P.x, 0.6, P.z], de2: [73.85, 0.74, P.z], fov: 34, s: 4.4, dur: true, quand: [[0, () => { for (const w of [H, T]) w.regarde(null) }], [2.2, () => H.regarde({ x: 140, y: 0.4, z: 24 })]] }
    const F = [c,
      { de: [67.6, 1.9, 28.2], vers: [76, 0.2, 25.6], de2: [68.1, 1.7, 27.8], fov: 50, s: 6.6, dur: true, quand: [[0, matin], [1.2, () => t.son.merle?.(8)], [5, () => t.son.merle?.(14)]] },
      { de: [73.4, 0.22, 27.86], vers: [76.6, 0, 28.05], de2: [73.65, 0.2, 27.9], fov: 36, s: 8.6, quand: [[0, () => { convoi.on = lampe.on = false, lampe.l.clear(), tapis && (tapis.visible = false); for (const f of [yaeko, tsuneo, lampe.de, lampe.a]) b.renvoie(f) }], [7.2, () => { b.joue(hatsuno, 'eclaireMarche', { fade: 0.4, tenir: true }), hatsuno.but = null, (tourne = 1) }]], dit: [[0.4, 'Hatsuno', 'Pour la lanterne. Il faudra qu’on en reparle.', { mood: 'calme' }], [4.5, 'Masuo', 'Pas la nuit.', { mood: 'doute' }], [6.3, 'Hatsuno', 'Non. Pas la nuit.', { mood: 'calme' }]] },
      ...soins(),
      // The barge has left for the hospital, one stroke at a time.
      { de: [65.7, 0.64, 28.2], vers: [66.05, 0.5, 31.1], de2: [65.78, 0.6, 28.5], fov: 38, s: 6.9, quand: [[0, () => { couv.on = true, couv.k = 0, H.montre(false), Object.assign(BARGE, { x: 88, z: 26.6, v: 0.35 }), la(R, BARGE.x - 0.45, BARGE.z + 0.62, EST, VEILLE, EAU + 0.085) }]] },
      { de: [63.75, 0.95, 32.3], vers: [71, -0.1, 27.2], de2: [63.95, 0.88, 32.16], fov: 36, s: 6.2, dur: true, quand: [[0, () => { b.renvoie(goro), canard.va(75.2, 24.6), t.son.merle?.(10) }], [2.4, () => canard.crie(0.35)], [4.2, () => (noir = 0.001)]] },
    ]
    plan(F, () => { etape = 'fini', t.voile = 1, t.pose(64, 32.1, NORD) })
  }
  const conseil = { n: 0, t: 0, x: '' }
  let tourne = 0, noir = 0
  function soins() {
    const X = BARGE.x, Z = BARGE.z, plein = bandage !== 'donne', ech = bandage === 'echarpe', Q = { h: [64.72, 31.8], r: [65.38, 31.84] }
    const quai = () => {
      poche = rino_()
      la(H, ...Q.h, EST, DEBOUT, 0), la(R, ...Q.r, OUEST, DEBOUT, 0), face(H, R), face(R, H), H.regarde(null)
      R.humeur = 'doute', goro.p.x = 62.8, b.joue(goro, 'regarde', { fade: 0, tenir: true })
    }
    const l = plein
      ? [[1.5, 'rino', 'Montre ta poche. Propre. Plié en trois. Je vais pleurer pour raisons médicales.', { mood: 'peine' }]]
      : [[1.5, 'rino', 'Il était pour toi.', { mood: 'doute' }], [3.7, 'hero', 'Il était propre.', { mood: 'calme' }], [5.7, 'rino', 'Il est bien où il est.', { mood: 'peine' }]]
    let a = plein ? 7.6 : 8
    if (ech) l.push([a, 'rino', 'Et ça. Rincée. Elle est à lui ou à toi ?', { mood: 'doute' }], [a + 4, 'hero', 'Ça dépend des semaines.', { mood: 'calme' }]), (a += 7)
    l.push([a, 'rino', 'Quatre des nôtres. Kiyose peut garder son fil.', { mood: 'calme' }])
    return [
      { de: [X - 1.85, 0.5, Z - 0.72], vers: [X - 0.95, -0.3, Z - 0.06], de2: [X - 1.42, 0.14, Z - 0.7], vers2: [X - 0.97, -0.38, Z - 0.32], fov: 34, s: 4.2, quand: [[0, () => { for (const f of chefs) b.renvoie(f) }], [1.3, () => (remue = 0.001)]], dit: [[0.6, 'rino', 'Celui du gué. Il a ouvert un œil.', { mood: 'calme' }]] },
      { de: [X - 3.45, 1.25, Z - 0.8], vers: [X - 0.7, 0.72, Z + 1.1], de2: [X - 3.22, 1.23, Z - 0.75], fov: 43, s: 8.4, quand: [[0, () => { face(R, H), face(H, R) }], [5.8, () => (R.humeur = 'joie')]], dit: [[0.4, 'rino', 'Il a demandé si le canard avait fini.', { mood: 'calme' }], [3.8, 'hero', 'Pas encore.', { mood: 'calme' }], [5.7, 'rino', 'C’est ce que je lui ai dit.', { mood: 'joie' }]] },
      { de: [65.3, 1.5, 29.6], vers: [65.16, 1.22, 31.85], de2: [65.24, 1.48, 29.8], fov: 35, s: a + 4.3, quand: [[0, quai], [0.4, () => (R.tient(FOUILLE, { vite: 7 }), R.prend('d', () => ({ x: H.x + 0.17, y: 1.18, z: H.z + 0.03 })), (poche.k = 1))], [1.5, () => { R.prend('d', null), R.tient(plein ? MONTRE : DEBOUT, { vite: 7 }), (poche.k = plein ? 2 : 0) }], ...(ech ? [[7.2, () => (poche.k = 3)], [13.2, () => { poche.k = 4, R.tient(DEBOUT, { vite: 6 }) }]] : [[a - 0.4, () => { poche.k = plein ? 4 : 0, R.tient(DEBOUT, { vite: 6 }) }]])], dit: l },
      { de: [66.2, 1.36, 29.9], vers: [64.08, 0.95, 32], de2: [66.05, 1.34, 30], fov: 38, s: 6.7, vide: 0.3, quand: [[0, () => { goro.p.x = 63.75, R.montre(false), la(H, 65.35, 32.05, OUEST, DEBOUT, 0), face(H, goro, 1.56) }], [0.5, () => b.joue(goro, 'cogne', { fade: 0.2 })], [1.15, () => t.son.marmite(262, 2.6, 0.5)]], dit: [[1.9, 'gorobei', 'Elle sonne plus haut. Il manque combien de haricots ?', { mood: 'doute' }]] },
      // The only witness, who has not finished.
      { de: [74.15, -0.32, 25.75], vers: [75.2, -0.52, 24.6], de2: [74.25, -0.34, 25.65], fov: 27, s: 3.4, quand: [[0, () => { canard.x = canard.x0 = 75.2, canard.z = canard.z0 = 24.6, canard.yaw = 1.35, canard.etat = 'mange', canard.tete = 1, (canard.t = 1.7) }], [1.6, () => canard.regarde({ x: 74.2, z: 25.7 }, 3)], [2.3, () => canard.crie(0.4)]], dit: [[0.3, 'hero', 'Demande au canard.', { mood: 'calme' }]] },
    ]
  }
  function mains(dt) {
    if (tourne) hatsuno.yaw += (NORD - hatsuno.yaw) * (1 - exp(-dt * 2.2)), hatsuno.p.z -= 0.32 * dt * min(1, tourne += dt)
    if (noir) t.voile = min(1, (noir += dt) / 1.7)
    if (!poche?.o) return
    const d = R.os('d', W, [0, -0.1, -0.02]).clone(), { k, o, e } = poche
    o.visible = k === 2 || k === 1.5, o.position.set(d.x - 0.03, d.y + 0.03, d.z), o.rotation.set(0.5, PI / 2, 0.15)
    if (e) e.visible = k === 3, k === 3 && e.position.set(d.x - 0.03, d.y + 0.01, d.z)
  }

  // ---- the opening
  for (const [seuil, nom, fn] of EVENTS) if (seuil <= debut) faits.add(nom), fn(true)
  if (essai) {
    colle(), pose_()
    for (const f of archers) if (!(faits.has('bras') && f.col === 7)) bande(f, true)
    const l = REPRISES[(essai - 1) % REPRISES.length]
    let a = 0.4
    const dit = neuf('reprise' + ((essai - 1) % REPRISES.length)) ? l.map(([q, x, m]) => { const v = [a, q, x, m]; a += 1.5 + x.length / 16; return v }) : []
    plan([{ ...TENU()[0], s: max(2.2, dit.length ? a + 0.2 : 0), dit }], commence, cadre)
  } else if (run.rive) remonte(), plan([{ de: [68, -0.32, 24], vers: [P.x, 0.2, P.z], de2: [69.2, -0.28, 24.25], fov: 42, s: 5.4, dur: true, quand: [[0, colle]] }, TROIS, ...TENU()], commence, cadre)
  else {
    remonte()
    plan([
      { de: [68, -0.32, 24], vers: [P.x, 0.2, P.z], de2: [69.2, -0.28, 24.25], fov: 42, s: 5.6, dur: true, quand: [[0, () => { colle(), t.foule(0.12) }], [0.6, () => t.son.plouf(9, 0.5)], [1.7, () => t.son.plouf(12, 0.4)], [3.3, () => t.son.bande?.(6)], [4.5, () => { t.son.bande?.(9), t.foule(0) }]] },
      TROIS,
      { de: [82.3, 1.45, 20], vers: [83.5, 1.36, 16.5], de2: CHOIX.de, vers2: CHOIX.vers, fov: 31, s: 4.6, dit: [[0.4, 'Hatsuno', 'Vous, au milieu. Vous êtes pour quelle rive ?', { mood: 'doute' }]] },
    ], question, () => tenue(CHOIX))
  }

  return {
    get etat() { return { dort: true, etape, lisse, penche, appui, sens, s, ronds: run.ronds, bandes: bandes(), jour } },
    update(dt, time, input) {
      for (const w of [H, T, R]) w.mot = (w.mot ?? 0) - dt, w.parle = w.mot > 0
      parole(dt), rail(image.view), ciel(dt), objets(dt, time), mains(dt)
      t.son.nappe?.(silence ? 0 : 0.16 + 0.12 * lisse, 0.35)
      const dos = jour <= 1 && !['tombe', 'volee'].includes(etape)
      if (dos) tiennent(dt, time)
      if (etape === 'fini') return { done: true, hold: true, view: image.view }
      if (etape === 'film') return (image = t.film ? { hold: true } : { hold: true, view: image.view })
      if (etape === 'choix') return (image = { hold: true, view: image.view })
      if (etape === 'tombe' || etape === 'volee') {
        chute += dt
        if (chute > 2.7) t.voile = min(1, (chute - 2.7) / 0.6)
        if (chute > 3.4) return { failed: etape === 'tombe' ? 'Il s’est réveillé. Il dit que le canard l’a poussé.' : 'Trente flèches pour un rond dans l’eau. Le canard est ressorti un mètre plus loin. Il en a vu d’autres.' }
        return (image = { hold: true, view: cadre(), meter: 0 })
      }
      age += dt
      if (etape === 'soleil') return (image = leve(dt, input))
      return (image = veille(dt, time, input))
    },
    clear() {
      signe.clear(), cible.clear()
      scene.removeFromParent()
      scene.traverse((m) => m.geometry?.dispose())
    },
  }

  function veille(dt, time, input) {
    repit = max(0, repit - dt)
    // A key is all or nothing: the weight behind it is not.
    const x = max(-1, min(1, input.x ?? 0))
    appui += max(-2.5 * dt, min(2.5 * dt, x - appui))
    if ((tour -= dt) < 0.8 && !vers) vers = sens ? -sens : rnd() < 0.5 ? 1 : -1
    if (tour < 0) sens = vers, (vers = 0), tour = r(3, 5)
    hoche = doux(hoche, vers || sens, vers ? 4.2 : 2.4, dt)
    // Pushing him the way he already falls does much less than catching him.
    penche += (sens * mix(0.1, 0.28, lisse) * dur + 0.12 * penche + 0.55 * appui * (appui * penche > 0 ? 0.35 : 1)) * dt
    fort = abs(appui) > 0.8 ? fort + dt : 0
    conseil.t -= dt
    const dit = (x) => { if (repit <= 0 && conseil.n < 4) conseil.n++, conseil.t = 3.4, (conseil.x = x) }
    if (fort > 0.35) dit('Plus doucement. Par petits coups.'), rond(appui > 0 ? 1 : -1), (fort = 0)
    else if (abs(penche) > 0.6) dit('Il s’en va. Retiens-le de l’autre côté.'), rond(penche > 0 ? 1 : -1)
    if (etape === 'jeu' && abs(penche) > 1) tombe()
    if (etape !== 'jeu') return { hold: true, view: cadre(), meter: 0 }
    if (input.pressed) serre = 1
    lisse = min(1, lisse + DUR * dt)
    haute = max(haute, lisse), run.miroir = max(run.miroir ?? 0, lisse)
    vue = doux(vue, max(vue, lisse), 0.8, dt)
    jourBut = max(jourBut, 0.05 + 0.87 * lisse)
    if (!parle()) passe()
    if (lisse >= 1 && !parle() && !bandes()) etape = 'soleil', s = 0, jourBut = 1
    const n = bandes()
    t.ui.etat.troupe = [{ nom: 'Par-dessus vous', nombre: n > 1 ? n + ' arcs bandés' : n ? 'un arc bandé' : 'plus un arc', valeur: n / 30 }]
    return { hold: true, view: cadre(), meter: lisse, text: conseil.t > 0 ? conseil.x : age < 9 && !debut ? 'Il s’endort debout. À petits coups, du côté où il ne tombe pas.' : '' }
  }
  // It comes in under the wall, and it takes its time.
  function leve(dt, input) {
    const av = s
    s += dt
    const a = (x) => av < x && s >= x
    penche = doux(penche, 0, 0.9, dt), appui = doux(appui, 0, 2, dt), hoche = doux(hoche, 0, 0.8, dt)
    if (input.pressed) serre = 1
    t.ui.etat.troupe = []
    feu.k = rampe(s / 5.5), feu.front = rampe((s - 2) / 5.4), feu.corps = 0.95 * rampe((s - 4.6) / 3.4)
    if (a(1.2) || a(5.6)) t.son.merle?.(9)
    if (a(7.2)) M.rond(P.x - 0.1, P.z, 0.25)
    if (a(9)) dis([['heita', 'Six heures cinq. Il fait jour. Canard : présent. Je n’arrive pas à écrire le reste.', { mood: 'peine' }]])
    if (s > 10 && !parle()) fin()
    return { hold: true, view: cadre(), meter: 1 }
  }
})
