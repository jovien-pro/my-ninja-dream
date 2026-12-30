import { Group, Matrix4, Mesh, MeshBasicMaterial, Vector3 } from 'three'
import { Batch, CLOTH, METAL, TAU, V, array, tint } from '../../../geo.js'
import { acte } from '../theatre.js'
import { PARURES } from '../armee/attirail.js'
import { OS, corps } from '../armee/corps.js'
import { table } from '../armee/cuisine.js'
import { MINEUR, RONDE } from '../armee/lanternes.js'
import { sifflet } from '../armee/lames.js'
import { DEBOUT, LIBRE, double, pose } from '../double.js'
import { ASSIS, DEPOSE, ENCAISSE, GARDE, HISSE, OREILLES, PARE_D, PARE_G, PORTE, RIPOSTE, SIFFLET, TETE } from './poses.js'
import { CORPS } from './gens.js'
import { barge } from './barge.js'
import { brume } from './brume.js'
import { corde } from './tables.js'
import { ABORD, EAU, EST, GUE, NORD, OUEST, SUD, TISSUS, armee, bateau, heros, lit, quelqu_un, riviere } from './lieu.js'

// 5. The whistle in the mist. Nobody gives him orders tonight: he comes where
// the duck calls, in a straight line, and never knows why. So the whole game is
// to choose the place one calls from. Then comes the call he does not answer.
const { sin, cos, abs, hypot, min, max, exp, PI, atan2, ceil } = Math
const BARGE = { x: 95.2, z: 24.05 }, QUAI = { x: 90.9, z: 24.2 }, INFIRMERIE = 5
const TABLE = { x: 79, z: 27.5 }, GENOUX = { x: 80.06, z: 27.52 } // laid for a hat; where he kneels
const SOUFFLE = 9, PRISE = 1.5, CHOC = 0.98, VITE = 6.2, REPOS = 1.5, FILE = 0.75
const BLEU = [0.32, 0.66, 1], PALE = [0.66, 0.86, 1], ROUGE = [1, 0.34, 0.24], OR = [1, 0.84, 0.46]
const RIEN = '\u00a0'.repeat(24) // his name, and nothing after it, long enough to be read
const doux = (a, b, k, dt) => a + (b - a) * (1 - exp(-dt * k)), rampe = (x) => { const k = min(1, max(0, x)); return k * k * (3 - 2 * k) }
const cap = (dx, dz) => atan2(-dx, -dz), tour = (a) => atan2(sin(a), cos(a))
const fond = (x, z) => EAU - (lit(x, z) ?? EAU)

// Four files of five, each on its loop of nine metres. They hold sleeves.
const BOUCLES = [
  { x: 76, z: 21.3, a: 1.5, c: 2.1, s: 1, au: 2 }, { x: 81.3, z: 26.2, a: 0.9, c: 1.8, s: -1, au: 7 },
  { x: 89.7, z: 28.7, a: 2.1, c: 0.75, s: 1, au: 4 }, { x: 91, z: 19.6, a: 2, c: 0.8, s: -1, au: 0 },
]
// Who still holds on to half a boat. `ronde` is where Takeru looks for them, on
// the wrong side; `perd` is where he is sure to find the infirmary.
const ACCROCHES = [
  { nom: 'Otose', qui: 'otose', camp: 2, x: 70, z: 20.5, yaw: NORD + 0.3, barque: { x: 69.6, z: 19.55, yaw: EST + 0.16, seed: 3, teinte: 0x3a4a78 }, ronde: [[65.4, 25.8], [66.6, 27.8]], perd: [[66.4, 25.2], [67.8, 27.2]], place: [-2.72, -0.52, SUD],
    cris: ['Il y a quelqu’un ? J’ai pied sur une moitié de bateau !', 'Je tiens le bateau ! Ou le contraire !', 'Dites, c’est quelle heure ? J’ai laissé du riz sur le feu !'] },
  { nom: 'Un gars du sud', qui: 'gars', camp: 1, x: 85, z: 28, yaw: SUD - 0.4, barque: { x: 85.3, z: 28.95, yaw: OUEST + 0.22, seed: 6, teinte: 0x5a4a3c }, ronde: [[84.2, 20.8], [86.2, 20.5]], perd: [[78.2, 29.3], [79.8, 29.7]], place: [-2.02, 0.56, NORD],
    cris: ['Par ici ! Enfin, par là ! Je ne sais pas d’où je parle !', 'Je compte jusqu’à cent ! J’en suis à quatre cents !', 'Je ne crie pas ! Je signale !'] },
]

// ---- bodies
const SIFFLE = pose(SIFFLET, { jambes: 0 })
const VISE = pose(DEBOUT, { torse: [-0.04, 0, 0], tete: [0.02, 0, 0], d: [0.09, 0.45, -0.27, 0.9, -1, 0.1, 0.6, 0.4, 0.6], g: [-0.1, 0.4, -0.28, -0.9, -1, 0.1, -0.7, 0.4, 0.3], jambes: 0 })
const PAUME = pose(DEBOUT, { hanches: [0, 0.04, 0, 0, 0, 0], torse: [-0.1, 0, 0], tete: [-0.34, 0.08, 0], d: [0.09, 0.32, -0.34, 0.8, -1, 0.2, 1.5, 0.25, 0.12], g: [-0.12, 0.25, -0.3, -0.8, -1, 0.2, -1.1, 0.3, 0.25] })
const NOUE = pose(DEBOUT, { hanches: [0, 0.11, -0.01, -0.12, 0, 0], torse: [-0.2, 0, 0], tete: [-0.22, 0, 0], d: [0.09, 0.33, -0.36, 0.9, -0.8, 0.2, 0.3, 0.2, 0.75], g: [-0.09, 0.31, -0.36, -0.9, -0.8, 0.2, -0.3, 0.2, 0.75], pg: [-0.14, 0, -0.16, 0.1, 0], pd: [0.14, 0, 0.1, -0.2, 0] })
const ACCROUPI = pose(DEBOUT, { hanches: [0, 0.44, 0.04, -0.08, 0, 0], torse: [-0.24, 0, 0], tete: [-0.12, 0, 0], d: [0.2, 0.13, -0.32, 0.7, -0.5, 0.5, 0.3, 0.4, 0.25], g: [-0.17, 0.09, -0.37, -0.7, -0.5, 0.5, -0.3, 0.4, 0.25], pg: [-0.15, 0, -0.27, 0.05, 0], pd: [0.13, 0.075, 0.37, -0.1, -1.15] })
const TEND = pose(ACCROUPI, { torse: [-0.42, 0, 0], d: [0.06, 0.12, -0.5, 0.8, -0.5, 0.3, 0.6, 0.2, 0.4], g: [-0.13, 0.1, -0.46, -0.8, -0.5, 0.3, -0.6, 0.2, 0.4] })
const DECHIRE = pose(ACCROUPI, { torse: [-0.3, 0.22, 0.05], tete: [-0.3, 0.4, 0], g: [-0.3, 0.32, -0.3, -1, -0.4, 0.2, -0.3, 0.2, 0.8], d: [-0.1, 0.36, -0.33, 0.7, -0.6, 0.3, 0.6, 0.2, 1] })
const TIENT = pose(TETE, { hanches: [0, 0.6, 0.02, -0.24, 0.03, 0], torse: [-0.58, 0.05, 0], tete: [-0.34, 0.06, 0.04] })
const SOIGNE = pose(TIENT, { torse: [-0.5, 0, 0], tete: [-0.2, 0, 0], d: [0.13, 0.14, -0.46, 0.9, -0.6, 0.2, 0.5, 0.3, 0.2], g: [-0.13, 0.14, -0.46, -0.9, -0.6, 0.2, -0.5, 0.3, 0.2] })

// The only blue light of the night: a miner's lamp whose glass was a medicine
// bottle, knotted between two shoulder blades with a strip of blanket.
export function lampeBleue(parent, celMat) {
  const g = new Group(), pivot = new Group(), b = new Batch(), brass = 0xb98a3c
  b.lathe(0, 0, 0, [[0, 0.001], [0, 0.05], [0.01, 0.056], [0.036, 0.053], [0.042, 0.038]], brass, METAL, 16)
  for (let i = 0; i < 4; i++) b.pipe([V(0.046 * sin((i * TAU) / 4 + 0.6), 0.036, 0.046 * cos((i * TAU) / 4 + 0.6)), V(0.043 * sin((i * TAU) / 4 + 0.6), 0.13, 0.043 * cos((i * TAU) / 4 + 0.6))], 0.0038, 0x8d6a30, METAL, 5)
  b.lathe(0, 0.126, 0, [[0, 0.045], [0.01, 0.049], [0.038, 0.027], [0.056, 0.022], [0.06, 0.001]], brass, METAL, 16)
  b.pipe(array(11, (i) => V(0.034 * cos((i / 10) * PI), 0.176 + 0.036 * sin((i / 10) * PI), 0)), 0.0036, 0x6d5226, METAL, 5)
  // Three turns of blanket round the handle, and the two ends of the knot.
  b.pipe(array(25, (i) => { const a = (i * TAU) / 8; return V(0.013 * cos(a), 0.2 + 0.0012 * i, 0.012 * sin(a) - 0.004) }), 0.0068, 0x93604a, CLOTH, 6)
  for (const s of [-1, 1]) b.skin(array(8, (j) => { const k = j / 7, x = s * (0.012 + 0.062 * k), y = 0.214 - 0.1 * k * k; return [[0, 0.014], [0, -0.014], [0.0022, -0.014], [0.0022, 0.014], [0, 0.014]].map(([q, w]) => V(x + q, y + w * 0.4, -0.014 + w + 0.008 * sin(k * 5 + s))) }), () => tint(0x93604a, 0.96), CLOTH, true, false)
  b.mesh(pivot, celMat)
  const v = new Batch(), verre = new Group()
  v.lathe(0, 0.042, 0, [[0, 0.03], [0.012, 0.036], [0.058, 0.037], [0.078, 0.03], [0.086, 0.028]], 0xffffff, METAL, 18)
  v.mesh(verre, celMat)
  const feu = new MeshBasicMaterial({ color: 0x9fd0ff })
  verre.traverse((o) => { if (o instanceof Mesh) o.material = feu, o.castShadow = false })
  pivot.add(verre)
  g.add(pivot)
  parent.add(g)
  // How bright: over one, the picture blooms.
  g.eclat = (k) => feu.color.setRGB(0.1 + 0.95 * k, 0.16 + 1.75 * k, 0.24 + 2.7 * k)
  g.eclat(0)
  // It hangs by its knot: the origin is where the strip is tied.
  pivot.position.y = -0.214
  g.vide = () => { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()), feu.dispose() }
  return g
}
// A straw hat that nobody wears any more: the one of the army, in two hands.
function chapeau() {
  const b = new Batch(), R = 0.262, straw = 0xc9a75c, rows = [[0, 1], [0.01, 0.985], [0.046, 0.72], [0.09, 0.44], [0.126, 0.2], [0.15, 0.05], [0.156, 0.008]]
  b.lathe(0, 0, 0, rows.map(([y, r]) => [y, r * R]), (i, j) => tint(straw, (i % 3 ? 1 : 0.8) * (j % 2 ? 0.93 : 1.05)), CLOTH, 30)
  b.pipe(array(31, (i) => V(R * sin((i * TAU) / 30), 0.002, R * cos((i * TAU) / 30))), 0.0062, tint(straw, 0.72), CLOTH, 5)
  for (let k = 0; k < 15; k++) b.pipe(rows.slice(1).map(([y, r]) => V(r * R * sin((k * TAU) / 15), y + 0.003, r * R * cos((k * TAU) / 15))), 0.0022, tint(straw, 0.66), CLOTH, 4)
  return b
}
// How far a taut band stands from the middle of a chest, all the way round.
function contour(body, bas, tilt, large, n) {
  const c = corps(body), g = c.level(0), at = (k) => g.attributes[k].array, P = at('position'), qui = at('os'), orne = at('parure'), v = new Vector3(), pts = []
  for (let i = 0; i < P.length / 3; i++) {
    if (qui[i * 4] !== 1 || orne[i * 4]) continue
    v.fromArray(P, i * 3).applyMatrix4(c.inverse[1])
    if (abs(v.y - bas - tilt * v.x) < large) pts.push([v.x, v.z])
  }
  const loin = array(n, (i) => { const s = sin((i * TAU) / n), k = cos((i * TAU) / n); return pts.reduce((m, [x, z]) => max(m, x * s + z * k), 0.09) })
  return array(n, (i) => loin.reduce((m, h, j) => { const k = cos(((i - j) * TAU) / n); return k > 0.2 ? min(m, h / k) : m }, 9))
}
// What goes round a wounded chest: three turns that do not quite follow each
// other, over the shoulder and under the arm, and the pad a hand is pressing.
// `body`: whose chest. It is wound on that very chest, clothes included.
export function pansement(sorte, body = 0) {
  const b = new Batch(), c = { donne: 0xf3eee0, manche: 0xe2c998, echarpe: 0xb4462c }[sorte], gros = sorte === 'echarpe', n = 34
  for (let k = 0; k < 3; k++) {
    const large = gros ? 0.052 : 0.034, tilt = 0.62 + 0.1 * k, bas = 0.235 + (gros ? 0.034 : 0.026) * (k - 1), torse = contour(body, bas, tilt, large + 0.02, n)
    b.skin([-1, -0.4, 0.4, 1].map((w) => array(n + 1, (i) => {
      const a = (i * TAU) / n, r = torse[i % n] + 0.004 + 0.004 * (1 - w * w) + 0.003 * k, x = r * sin(a)
      return V(x, bas + large * w + tilt * x + 0.004 * sin(a * 3 + k), r * cos(a))
    })), (i) => tint(c, 0.95 + 0.03 * (k % 2) + 0.02 * sin(i * 0.9)), CLOTH, false, false)
  }
  const devant = contour(body, 0.235, 0.62, 0.05, n)[Math.round((n * (PI - 0.6)) / TAU)]
  b.place(devant * sin(0.6), 0.235 + 0.62 * devant * sin(0.6), -devant * cos(0.6) - 0.014, [0.16, -0.36, 0.5], () => { b.box(0, 0, 0, 0.12, 0.092, 0.018, c, 0.007, CLOTH), b.box(0.006, 0.004, -0.013, 0.104, 0.08, 0.014, tint(c, 0.93), 0.006, CLOTH) })
  if (gros) for (const s of [0, 1]) b.skin(array(9, (j) => { const q = j / 8, x = -0.19 - 0.02 * sin(q * 5 + s), y = 0.12 - 0.27 * q; return [[0, 0.05], [0.007, 0], [0, -0.05], [-0.006, 0], [0, 0.05]].map(([u, w]) => V(x + u, y, w - 0.05 - 0.05 * s)) }), (i) => tint(c, 0.9 + 0.06 * (i % 2)), CLOTH, true, false)
  return b
}

export default acte({ heure: 2, sur: 'Quatre heures · canard : entendu, pas vu', nom: 'Le sifflet dans la brume', gens: ['yaichi', 'mineko', 'grand', 'michio', 'yaeko', 'tsuneo', 'otose', 'gars', 'archer'].map((k) => CORPS[k]) }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard, celMat = ctx.game?.celMat, vu = t.vu, flags = ctx.save?.flags ?? {}, scene = new Group(), W = new Vector3(), M4 = new Matrix4()
  if (vu) ctx.root.add(scene)
  // Who is already on the barge stays on it, whatever happens after.
  const sauves = [...(run.sauves ?? [])]
  run.repeches = max(run.repeches ?? 6, 6 + sauves.length)
  let etape = 'film', souffle = SOUFFLE, repos = 0, garde = 0, appels = 0, entendus = 0
  t.pose(89.4, 25.1, OUEST)
  t.brise(0.25, 0.1, 0.4)
  const { M, canard } = riviere(t), voile = brume(t, { force: 1, film: 4.6 })
  t.flou = 2

  // ---- thirty shapes on the banks: what is left of two armies at four o'clock
  for (const camp of [0, 1]) for (const f of armee(t, camp, { n: 15, x0: 66, x1: 92, lumiere: 0.4 })) if (rnd() < 0.4) b.joue(f, 'assis', { fade: 0, tenir: true }), (f.solide = false)

  // ---- the infirmary
  const B = vu ? barge(scene, celMat) : null, amarre = vu ? corde(scene, celMat) : null
  amarre?.children.forEach((m) => m.scale.set(1.5, 1.5, 1))
  const bord = []
  function aBord(f, [a, z, yaw], geste = 'assis') {
    f.etat = 'scene', f.solide = false, f.sec = f.tient = true
    b.joue(f, geste, { fade: 0.2, tenir: true })
    bord.push({ f, a, z, yaw, h: geste === 'couche' ? 0.2 : 0.085 })
  }
  for (const [qui, a, z, geste, yaw] of ABORD) aBord(quelqu_un(t, qui, BARGE.x + a, BARGE.z + z, yaw), [a, z, yaw], geste)

  // ---- the three of us
  const H = heros(t), T = double(t, 'takeru', 90.1, 24.1, OUEST), R = double(t, 'rino', BARGE.x - 0.15, BARGE.z, OUEST)
  H.tient(LIBRE), T.tient(LIBRE), R.tient(DEBOUT)
  T.pas = H.pas = R.pas = (x, z) => M.rond(x, z, 0.4)
  const suivre = H.porte, soigner = { x: BARGE.x - 0.15, y: EAU + 0.085, z: BARGE.z, yaw: OUEST, v: 0 }
  const LIBRES = new Set(['jeu', 'adieu', 'tourne'])
  const passe = (e) => { etape = e, (H.porte = LIBRES.has(e) ? suivre : null), LIBRES.has(e) && H.regarde(null) }
  const metier = () => (R.porte = () => soigner, R.tient(DEBOUT), R.prend('g', null), R.prend('d', null))
  const face = (a, b_) => a.regarde({ get x() { return b_.x }, get z() { return b_.z }, get y() { return b_.y + 1.42 - b_.n[1] } })
  metier(), passe('film')

  // Lips follow the words here, because one of them will soon speak for nobody.
  const voix = { hero: H, takeru: T, rino: R }, levres = (qui, s) => { if (voix[qui]) voix[qui].mot = s }
  // `bas`: what is only overheard. It is dropped as soon as something happens.
  let muet = false, mots = []
  const lire = (x) => 0.6 + x.length / 17, parle = () => t.parle || mots.length > 0
  const dis = (list, puis = null, bas = false) => { mots.push(...list.map((l) => ({ l, bas })), ...(puis ? [{ puis }] : [])) }
  const coupe = () => { mots = mots.filter((m) => !m.bas) }
  function parole() {
    if (!mots.length || t.parle || t.film) return
    const m = mots.shift()
    if (m.puis) return m.puis()
    levres(m.l[0], lire(m.l[1]))
    t.dis([m.l])
  }
  const plan = (shots, puis) => { mots = [], t.plan(shots.map((s) => ({ ...s, quand: [...(s.quand ?? []), ...(s.dit ?? []).filter((l) => l[2] !== RIEN).map(([a, q, x]) => [a, () => levres(q, lire(x))])] })), puis) }
  const une = (cle, list) => { const l = t.pioche('canard.' + cle, [list]); if (l) dis(l, null, true) }
  const silence = () => { entendus++, ctx.say?.('takeru', RIEN) }

  const duck = vu ? sifflet(null, celMat) : null
  if (duck) duck.scale.setScalar(1.7), H.objet('d', duck, { p: [0.005, -0.1, -0.035], tour: [0.3, 0.2, 0] })

  // ---- the lamp in his back
  const bleue = vu && T.rig ? lampeBleue(T.rig.chest, celMat) : null, lampe = { x: 90.3, y: 0.6, z: 24, feu: 0, but: 0, cote: 0 }
  voile.halo({ suit: lampe, teinte: BLEU, force: 1.5, taille: 1.25 })
  M.lumiere({ suit: lampe, x: 0, y: 0, z: 0, force: 0.9, teinte: BLEU })
  const esprit = vu && ctx.game?.celMat?.uniforms?.spiritLight ? ctx.game.celMat.uniforms : null
  function eclaire(dt, time) {
    lampe.feu = doux(lampe.feu, lampe.but, 5, dt)
    // With somebody on his back, she hangs at his hip.
    lampe.cote = doux(lampe.cote, tk.p ? 1 : 0, 5, dt)
    if (bleue) {
      bleue.position.set(0.02 + 0.2 * lampe.cote, 0.42 - 0.33 * lampe.cote, 0.212 - 0.17 * lampe.cote)
      bleue.rotation.set(0.12 + 0.05 * sin(time * 5.1) * min(1, T.v / 3), 0, 0.1 * sin(time * 4.3) * min(1, T.v / 3))
      bleue.eclat(lampe.feu * (0.93 + 0.07 * sin(time * 7) * sin(time * 2.3)))
      T.os('torse', W, [0.02 + 0.2 * lampe.cote, 0.29 - 0.33 * lampe.cote, 0.2 - 0.16 * lampe.cote])
      Object.assign(lampe, { x: W.x, y: W.y, z: W.z })
    } else Object.assign(lampe, { x: T.x + 0.25 * sin(T.yaw), y: T.y + 1.1, z: T.z + 0.25 * cos(T.yaw) })
    if (esprit) {
      const o = ctx.root.position
      esprit.spiritLight.value[1].set(lampe.x + o.x, lampe.y + o.y, lampe.z + o.z, 0.85 * lampe.feu)
      esprit.spiritColor.value[1].set?.(0.3, 0.62, 1)
    }
  }

  // ---- the table nobody cleared, and who found it
  const o79 = vu ? table(scene, celMat, { menu: 4, seed: 5 }) : null
  const archer = quelqu_un(t, 'archer', TABLE.x, TABLE.z, OUEST, { kit: 'libre' })
  archer.etat = 'scene', archer.solide = false, archer.sec = archer.tient = true, archer.shown = false
  b.joue(archer, 'couche', { fade: 0, tenir: true, vite: 0.8 })
  let linge = null
  // A point fixed to a bone of the crowd; M4 is left holding the joint itself.
  const os = (f, nom, l = [0, 0, 0]) => { const i = OS.indexOf(nom); return new Vector3(...l).applyMatrix4(t.army.bone(f, i, M4).multiply(corps(f.body).rest[i])) }
  const crane = () => os(archer, 'tete', [0, 0.08, 0]), plaie = () => os(archer, 'buste', [0.1, 0.36, -0.15])

  // ---- the files
  const nb = max(2, BOUCLES.length - t.essai)
  const groupes = BOUCLES.slice(0, nb).map((o, g) => {
    const pts = array(65, (i) => { const a = (i / 64) * TAU; return { x: o.x + o.a * cos(a), z: o.z + o.c * sin(a), l: 0 } })
    for (let i = 1; i < 65; i++) pts[i].l = pts[i - 1].l + hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z)
    const L = pts[64].l
    const au = (s) => {
      s = ((s % L) + L) % L
      let i = 1
      while (i < 64 && pts[i].l < s) i++
      const p = pts[i - 1], q = pts[i], k = (s - p.l) / (q.l - p.l)
      return { x: p.x + (q.x - p.x) * k, z: p.z + (q.z - p.z) * k, yaw: cap((q.x - p.x) * o.s, (q.z - p.z) * o.s) }
    }
    const gens = array(5, (i) => {
      const camp = i % 2, p = au(o.au - i * FILE * o.s), f = b.recrute({ camp, x: p.x, z: p.z, yaw: p.yaw, kit: ['lanterne', 'lance', 'baton', 'lance', 'faux'][i], body: g || i !== 1 ? [1, 0, 5, 7, 3][(i + 2 * g) % 5] : 7, extra: ['foulard', ...(i === 1 && !g || rnd() < 0.25 ? ['chapeau'] : [])], couleur: TISSUS[camp] })
      f.etat = 'scene', f.solide = false, f.sec = f.tient = true
      b.joue(f, 'file', { fade: 0, tenir: true, vite: 0.9 + 0.1 * (i % 3) })
      f.saitou = p
      return f
    })
    return { o, gens, au, dx: 0, dz: 0, s: o.au, v: 0.56 + 0.05 * (g % 2), halte: 0, calme: 0, L, scene: false }
  })
  function files(dt) {
    for (const g of groupes) {
      if (g.scene) continue
      g.calme -= dt
      if (g.halte > 0) {
        if ((g.halte -= dt) <= 0) for (const f of g.gens) b.joue(f, 'file', { fade: 0.35, tenir: true })
        continue
      }
      g.s += g.v * g.o.s * dt
      if (etape !== 'jeu' && g === groupes[1]) ecarte(g, dt * 0.55)
      g.gens.forEach((f, i) => {
        const p = g.au(g.s - i * FILE * g.o.s), x = f.p.x = p.x + g.dx, z = f.p.z = p.z + g.dz
        f.yaw += tour(p.yaw - f.yaw) * (1 - exp(-dt * 5))
        f.gy = EAU - min(0.95, fond(x, z))
        if ((f.ride = (f.ride ?? rnd()) - dt) < 0) f.ride = 1.1, M.rond(x, z, 0.45)
      })
    }
  }
  // Nobody walks through the last call: that file drifts off to the other bank.
  function ecarte(g, pas) {
    const a = 3.6 - g.dx, c = -5.4 - g.dz, d = hypot(a, c), k = d > 0.01 ? min(1, pas / d) : 0
    g.dx += a * k, g.dz += c * k
  }
  const contre = (x, z, r = CHOC) => groupes.find((g) => g.calme <= 0 && !g.scene && g.gens.some((f) => hypot(f.p.x - x, f.p.z - z) < r))

  // ---- two people and two halves of boats
  const gens = ACCROCHES.map((v) => {
    const f = quelqu_un(t, v.qui, v.x, v.z, v.yaw), o = bateau(t, M, { ...v.barque, camp: v.camp })
    o.coule = 0.36, o.tangue = 0.17
    f.etat = 'scene', f.solide = false, f.sec = f.tient = true
    const p = { v, f, o, etat: 'tient', connu: false }
    if (sauves.includes(v.nom)) p.etat = 'sauve', aBord(f, v.place)
    else b.joue(f, 'tenu', { fade: 0, tenir: true }), (f.gy = EAU - 1.32 * f.scale + 0.05)
    return p
  })
  const reste = () => gens.filter((p) => p.etat === 'tient'), cherche = () => reste()[0]

  // ---- the line he will follow, from where he is to where one calls
  function ligne(x, z) {
    const dx = x - T.x, dz = z - T.z, d = max(0.01, hypot(dx, dz)), u = dx / d, w = dz / d, sur = (p) => { const s = max(0, min(d, (p.x - T.x) * u + (p.z - T.z) * w)); return [s, hypot(T.x + u * s - p.x, T.z + w * s - p.z)] }
    let choc = null
    for (const g of groupes) if (g.calme <= 0 && !g.scene) for (const f of g.gens) { const [s, e] = sur(f.p); if (e < CHOC && s > 0.4 && (choc === null || s < choc)) choc = s }
    return { d, u, w, choc, gens: tk.p ? [] : reste().filter((p) => sur({ x: p.v.x, z: p.v.z })[1] < PRISE) }
  }
  const signe = (kind, colour, o = {}) => t.marque({ kind, x: 80, z: 24, y: EAU, w: 1, colour, value: 1, force: 0, ...o })
  const trait = signe(2, PALE, { d: 0.17 }), mauvais = signe(2, ROUGE, { d: 0.17 }), heurt = signe(1, ROUGE, { w: 1.5 }), pris = signe(1, OR, { w: 1.1 }), repere = signe(1, PALE, { w: 0.6 })
  function tire(m, l, a, c, force, dt) {
    const w = max(0.05, (c - a) / 2), k = (a + c) / 2
    Object.assign(m, { x: T.x + l.u * k, z: T.z + l.w * k, w, yaw: atan2(-l.w, l.u), dirty: true })
    m.force = doux(m.force, c - a > 0.3 ? force : 0, 14, dt)
  }
  function dessine(dt, h) {
    const l = ligne(h.x, h.z), on = garde > 0.02 ? garde : 0, fin = max(0.6, l.d - 0.7), stop = l.choc ?? fin
    tire(trait, l, 0.6, min(stop, fin), 0.95 * on, dt)
    tire(mauvais, l, stop + 0.2, fin, l.choc === null ? 0 : 0.8 * on, dt)
    if (l.choc !== null) heurt.move(T.x + l.u * l.choc, T.z + l.w * l.choc, EAU)
    heurt.force = doux(heurt.force, l.choc === null ? 0 : 0.85 * on, 12, dt)
    const p = l.gens[0]
    if (p) pris.move(p.v.x, p.v.z, EAU)
    pris.force = doux(pris.force, p ? 0.95 * on : 0, 12, dt)
    return l
  }

  // ---- the whistle, and the true duck, who always answers
  const echo = { k: 9 }
  function repond(k = 1) {
    const h = t.hero(), dx = canard.x - h.x, dz = canard.z - h.z, d = hypot(dx, dz) || 1, e = ctx.game?.camera?.matrixWorld?.elements
    const rx = e && !t.film ? e[0] : cos(h.yaw), rz = e && !t.film ? e[2] : -sin(h.yaw)
    canard.regarde({ x: h.x, z: h.z }, 1.8), (canard.haut = 1)
    t.son.coin(0.9 * (dx * rx + dz * rz) / d, d, k)
    const loin = d < 8 ? d : 4.6
    Object.assign(echo, { k: 0, x: h.x + (dx / d) * loin, z: max(17.6, min(30.4, h.z + (dz / d) * loin)) })
    M.rond(echo.x, echo.z, 1.1)
  }
  function pousse(jambes = true) {
    const h = t.hero()
    repos = REPOS
    H.joue([[0, jambes ? SIFFLET : SIFFLE, 26, 0.8]], { fin: 0.8 })
    t.son.sifflet(0)
    M.rond(h.x, h.z, 1.3), t.apres(0.16, () => M.rond(h.x, h.z, 1)), t.apres(0.34, () => M.rond(h.x, h.z, 0.7))
  }
  function appelle() {
    const h = t.hero()
    pousse(false), coupe()
    appels++
    run.appels = (run.appels ?? 0) + 1
    t.apres(0.9, () => repond())
    if (appels === 2) t.apres(1.5, () => une('vrai', [['hero', 'Ça, c’est le vrai. Il est au gué. Il répond toujours.']]))
    // Two steps away he has already forgotten who is standing there.
    const parti = tk.etat === 'la' && tk.t > 1.2 && pres(h) > 3.5
    if (etape !== 'jeu' || !(parti || ['cherche', 'rentre', 'court'].includes(tk.etat))) return
    if (tk.etat !== 'court') tk.gain = false, t.son.haleine?.(0.5)
    Object.assign(tk, { promis: ligne(h.x, h.z).gens[0] ?? null, etat: 'court', t: 0, seul: 0, vers: { x: h.x, z: h.z }, proche: hypot(h.x - QUAI.x, h.z - QUAI.z) < INFIRMERIE })
  }

  // ---- Takeru
  const tk = { etat: 'cherche', t: 0, seul: 0, p: null, vers: null, gain: false, proche: false, i: 0, g: null, coups: 0, suite: null }
  const pres = (h) => hypot(h.x - T.x, h.z - T.z)
  function prend(p) {
    p.etat = 'dos', p.k = 0
    tk.p = p, tk.gain = true, tk.etat = 'charge', tk.t = 0
    T.joue([[0, HISSE, 16, 0.75]], { fin: 0.5 })
    b.joue(p.f, 'dos', { fade: 0.3, tenir: true })
    t.son.plouf(pres(t.hero()), 0.8), M.rond(p.v.x, p.v.z, 1.4)
    t.dust.souffle(p.v.x, EAU + 0.2, p.v.z, { n: 8, r: 0.4, size: 0.42, colour: 0xdfeaec, force: 1.6, life: 0.7, alpha: 0.5 })
    p.o.secoue(1.6)
  }
  function heurte(g) {
    Object.assign(tk, { suite: tk.etat === 'court' ? 'court' : tk.p ? 'rentre' : 'cherche', etat: 'bat', t: 0, g, coups: 0 })
    T.but = null
    g.halte = 2.7, g.calme = 8
    const l = [...g.gens].sort((p, q) => hypot(p.p.x - T.x, p.p.z - T.z) - hypot(q.p.x - T.x, q.p.z - T.z))
    for (const f of l) f.yaw = cap(T.x - f.p.x, T.z - f.p.z)
    l.filter((f) => f.style === 'hampe').slice(0, 3).forEach((f, i) => { b.joue(f, 'hampe.garde', { fade: 0.15, tenir: true }), t.apres(0.12 + 0.6 * i, () => g.halte > 0 && b.joue(f, i % 2 ? 'hampe.coup2' : 'hampe.coup1', { fade: 0.1, puis: () => g.halte > 0 && b.joue(f, 'hampe.garde', { fade: 0.2, tenir: true }) })) })
    T.joue([[0, GARDE, 26, 0.8], [0.4, PARE_G, 34, 0.9], [0.75, GARDE, 20], [1.0, PARE_D, 34, 0.9], [1.3, RIPOSTE, 30, 0.8], [1.62, ENCAISSE, 32, 0.62], [2.15, GARDE, 10]], { fin: 2.5 })
    if (!parle()) dis(t.pioche('canard.choc', [
      [['Un du nord', 'Qui est là ?', { mood: 'peur' }], ['takeru', 'Pardon ! Je ne fais que passer !', { mood: 'peur' }]],
      [['Un du sud', 'C’est toi, chef ?'], ['takeru', 'Non ! Désolé ! Bonne nuit !', { mood: 'peur' }]],
      [['takeru', 'Encore vous ? C’est moi qui tourne, ou c’est vous ?', { mood: 'épuisé' }]],
      [['Un du nord', 'Il est passé où ?'], ['Un du sud', 'À travers.', { mood: 'doute' }]],
    ]) ?? [])
  }
  function bat(dt, h) {
    if (tk.coups < 3 && tk.t > 0.5 + 0.6 * tk.coups) {
      tk.coups++
      souffle -= 1
      const d = pres(h)
      t.son.bois(d, 0.9), tk.coups === 3 && t.son.impact?.(d)
      t.dust.choc?.(T.x - 0.4 * sin(T.yaw), T.y + 1.2, T.z - 0.4 * cos(T.yaw), { n: 7, force: 3 })
      M.rond(T.x, T.z, 1.2)
      if (d < 9) t.secoue(0.15)
    }
    if (tk.t > 2.6) tk.etat = tk.suite, tk.t = 0, tk.seul = 0
  }
  function arrive() {
    T.but = null
    tk.t = 0
    if (tk.p && tk.proche) return void (tk.etat = 'rend')
    tk.etat = 'la'
    if (!tk.gain) souffle -= 0.5
    const { p } = tk, oncle = flags['coeur.phrase'] === 'canard' ? 'Encore lui. On dirait mon oncle. Je l’ai déjà dit à quelqu’un, ça.' : 'C’est vous ? J’ai suivi un canard. Il est affreux. On dirait mon oncle.'
    if (!run.oncle) {
      run.oncle = 1
      dis([['takeru', oncle, { mood: 'épuisé' }], ['hero', 'Pourquoi tu te bouches les oreilles ?', { mood: 'peine' }], ['takeru', 'Je ne sais pas. J’étais debout avant d’y penser.', { mood: 'doute' }]])
    } else if (!tk.gain && !parle()) dis(t.pioche('canard.rien', [
      [['takeru', 'Vous l’avez entendu ? Ça venait d’ici.', { mood: 'doute' }], ['hero', 'Je n’ai rien entendu.']],
      [['takeru', 'Personne. Juste vous.', { mood: 'doute' }], ['hero', 'Juste moi.', { mood: 'peine' }]],
      [['takeru', 'Il se moque de moi, ce canard.', { mood: 'épuisé' }], ['hero', 'Il t’aime bien.']],
    ]) ?? [])
    if (p && !p.dit) {
      p.dit = true
      if (p.v.nom === 'Otose') dis([['Otose', 'Vous êtes des nôtres ?', { mood: 'doute' }], ['takeru', 'Aucune idée, je ne vois pas mes pieds.']])
      else dis([['Un gars du sud', 'C’était quoi, ce bruit ? Une bête ?', { mood: 'peur' }], ['takeru', 'C’est pour moi, je crois.', { mood: 'doute' }]])
    }
  }
  function depose(p) {
    tk.p = null
    p.etat = 'monte', p.t = 0, p.de = { x: T.x, y: p.f.p.y, z: T.z }
    sauves.push(p.v.nom)
    run.sauves = [...sauves]
    run.repeches = max(run.repeches ?? 6, 6 + sauves.length)
    souffle = min(SOUFFLE, souffle + 2)
    tk.etat = 'la', tk.t = 0, tk.gain = true
    t.son.clochette(3)
    T.joue([[0, DEPOSE, 14, 0.85]], { fin: 0.7 })
    coupe()
    if (reste().length) dis([['Otose', 'Il court droit. Il ne sait pas où, mais il court droit.'], ['rino', 'C’est déjà mieux que la moyenne. Assise.', { mood: 'ruse' }]].map((l) => (l[0] === 'Otose' && p.v.nom !== 'Otose' ? [p.v.nom, l[1]] : l[0] === 'rino' && p.v.nom !== 'Otose' ? ['rino', 'C’est déjà mieux que la moyenne. Assis.', l[2]] : l)))
    else adieu()
  }
  // He counts, and one is missing. Those are the last words anybody hears from him.
  function adieu() {
    passe('adieu')
    for (const m of [trait, mauvais, heurt, pris]) m.force = 0
    T.regarde({ x: QUAI.x + 1, y: 0.9, z: QUAI.z })
    dis([['rino', 'Huit. Tu bois ça, et tu t’assieds.', { mood: 'calme' }], ['takeru', 'Il en manque un. Foulard moutarde.', { mood: 'peur' }], ['hero', 'Takeru. Assieds-toi.', { mood: 'peur' }], ['takeru', 'J’arrive.']], part)
  }
  const S = { t: 0, n: 0, vus: 0, la: false, tu: 99 }
  function part() {
    archer.shown = true
    passe('tourne')
    Object.assign(S, { t: 0, n: 0, vus: 0, la: false, tu: 99 })
    T.regarde(null), T.tient(LIBRE), (T.humeur = 'peur')
    T.va(GENOUX.x, GENOUX.z, 6.4, OUEST)
    t.foule(0)
  }
  const TROP = 13 // seconds alone before he takes somebody else's light for ours
  function vit(dt, h) {
    tk.t += dt
    const { p } = tk
    T.halete = 0.012 + 0.04 * (1 - souffle / SOUFFLE)
    T.humeur = tk.etat === 'bat' ? 'peur' : souffle < 4 ? 'épuisé' : 'calme'
    if (tk.etat === 'cherche' || tk.etat === 'rentre') {
      const q = p?.v ?? cherche()?.v, r = p ? q.perd : q?.ronde
      tk.seul += dt
      T.tient(p ? PORTE : LIBRE), T.regarde(null)
      if (!r) return
      if (tk.seul > TROP) {
        // Nobody calls. Over there, somebody has a lantern.
        const g = groupes.filter((g) => g.calme <= 0).sort((a, c) => pres(a.gens[2].p) - pres(c.gens[2].p))[0]
        if (g) T.va(g.gens[2].p.x, g.gens[2].p.z, 3.6)
        if (g && !tk.lueur) tk.lueur = 1, parle() || dis([['takeru', 'Une lumière. C’est là, je crois.', { mood: 'doute' }]])
      } else {
        const [x, z] = r[tk.i % r.length], d = hypot(T.x - x, T.z - z)
        if (d < 0.4) tk.i++
        T.va(x, z, d > 4 ? (p ? 2.1 : 3.4) : 1.3)
      }
      const g = contre(T.x, T.z)
      if (g && (tk.seul > TROP || g.gens.some((f) => hypot(f.p.x - T.x, f.p.z - T.z) < 0.7))) heurte(g)
    } else if (tk.etat === 'court') {
      const dx = tk.vers.x - T.x, dz = tk.vers.z - T.z, d = hypot(dx, dz) || 1, ux = dx / d, uz = dz / d
      T.tient(OREILLES, { vite: 16 }), T.regarde(null)
      T.va(tk.vers.x - 1.15 * ux, tk.vers.z - 1.15 * uz, VITE)
      if ((tk.eau = (tk.eau ?? 0) - dt) < 0) tk.eau = 0.17, M.rond(T.x, T.z, 0.7), t.dust.souffle(T.x, EAU + 0.05, T.z, { n: 2, r: 0.1, size: 0.3, colour: 0xe4f0f2, force: 1.4, life: 0.5, alpha: 0.5 })
      const g = contre(T.x, T.z)
      if (g) return heurte(g)
      if (!p) for (const q of reste()) {
        const a = q.v.x - T.x, c = q.v.z - T.z, e = hypot(a, c)
        // The gold ring was a promise: whoever it was round is picked up.
        if ((e < PRISE && (a * ux + c * uz < 0.25 || d < 1.5)) || (q === tk.promis && d < 1.45)) return prend(q)
      }
      if (d < 1.4) arrive()
    } else if (tk.etat === 'charge') {
      T.va(p.v.x + 0.55 * (tk.vers.x - p.v.x) / (hypot(tk.vers.x - p.v.x, tk.vers.z - p.v.z) || 1), p.v.z + 0.55 * (tk.vers.z - p.v.z) / (hypot(tk.vers.x - p.v.x, tk.vers.z - p.v.z) || 1), 3)
      if (tk.t > 0.55) tk.etat = 'court', tk.t = 0
    } else if (tk.etat === 'bat') bat(dt, h)
    else if (tk.etat === 'la') {
      T.tient(p ? PORTE : DEBOUT)
      face(T, H)
      T.yaw += tour(cap(h.x - T.x, h.z - T.z) - T.yaw) * (1 - exp(-dt * 6))
      if ((tk.t > 1.7 && !parle()) || tk.t > 15 || (tk.t > 2.5 && pres(h) > 10)) {
        Object.assign(tk, { etat: p ? 'rentre' : 'cherche', t: 0, seul: 0, i: 0 })
        if (p) une('sur', [['takeru', 'La barge est par là. J’en suis sûr.'], ['hero', 'Takeru. Non.'], ['takeru', 'Sûr et certain.', { mood: 'ruse' }]])
      }
    } else if (tk.etat === 'rend') {
      T.tient(PORTE)
      T.va(QUAI.x, QUAI.z, 2.6, EST)
      if (hypot(T.x - QUAI.x, T.z - QUAI.z) < 0.15 || tk.t > 6) depose(p)
    }
  }

  // ---- people of the mist, overheard
  const EGARES = [
    [['Un du nord', 'On est où ?', { mood: 'doute' }], ['Un du sud', 'Dans l’eau.'], ['Un du nord', 'De quel côté ?'], ['Un du sud', 'Au milieu.'], ['Un du nord', 'Il y a un milieu ?', { mood: 'peur' }]],
    [['Un du sud', 'Qui me tient la manche ?'], ['Un du nord', 'Moi.'], ['Un du sud', 'Tu es qui ?', { mood: 'doute' }], ['Un du nord', 'Je tiens une manche, je ne vois rien d’autre.']],
    [['Un du nord', 'On est déjà passés ici.'], ['Un du sud', 'À quoi tu le vois ?'], ['Un du nord', 'Je ne le vois pas. C’est mouillé pareil.']],
  ]
  let ecoute = 5, cri = 2.5
  function rumeurs(dt, h) {
    ecoute -= dt, cri -= dt
    if (parle()) return
    if (ecoute <= 0 && groupes.some((g) => g.gens.some((f) => hypot(f.p.x - h.x, f.p.z - h.z) < 6.5))) {
      const l = t.pioche('canard.egares', EGARES)
      ecoute = l ? 20 : 1e3
      if (l) return dis(l, null, true)
    }
    const p = cherche()
    if (cri <= 0 && p && !tk.p && tk.etat === 'cherche') {
      const l = t.pioche('canard.cri.' + p.v.nom, p.v.cris)
      cri = 15
      p.connu = true
      if (l) dis([[p.v.nom, l, { mood: 'peur' }]], null, true)
    }
    if (hypot(h.x - TABLE.x, h.z - TABLE.z) < 3.2) une('table', [['hero', 'La table du chapeau. Personne.', { mood: 'doute' }]])
  }

  // ---- the films
  const la = (w, x, z, yaw, p = null) => { w.porte = null, w.place(x, z, yaw), p && w.tient(p, { sec: true }) }
  const ouverture = () => [
    { de: [88.95, 1.4, 21.5], vers: [89.75, 1.18, 24.2], de2: [89.15, 1.38, 21.75], fov: 41, s: 8.2, quand: [[0, () => {
      la(T, 90, 24.1, OUEST, DEBOUT), la(R, 90.66, 24.12, OUEST, NOUE), la(H, 88.8, 24.75, EST + 0.25, DEBOUT)
      R.prend('d', () => ({ x: lampe.x + 0.04, y: lampe.y + 0.13, z: lampe.z - 0.05 })), R.prend('g', () => ({ x: lampe.x + 0.04, y: lampe.y + 0.1, z: lampe.z + 0.06 }))
      R.regarde({ get x() { return lampe.x }, get y() { return lampe.y }, get z() { return lampe.z } }), T.regarde({ x: 82, y: 0.9, z: 24.6 }), face(H, T), (T.humeur = 'épuisé'), (R.humeur = 'colère')
    }], [5.3, () => (T.humeur = 'peur')]], dit: [[0.4, 'rino', 'Trois fois que tu reviens trempé, et tout seul. Tiens-toi droit.', { mood: 'colère' }], [5.4, 'takeru', 'Il y en a encore. Je les entends.', { mood: 'peur' }]] },
    { de: [90.2, 1.42, 22.25], vers: [90.32, 1.3, 24.1], de2: [90.34, 1.4, 22.4], fov: 37, s: 6.2, quand: [[0, () => H.place(87.3, 25.9, EST)], [0.5, () => { lampe.but = 1, t.son.allume(0), t.son.clef() }], [0.7, () => (R.humeur = 'ruse')]], dit: [[1, 'rino', 'Seule lampe bleue de la rivière. Perds-la, et je te recouds avec le verre.', { mood: 'ruse' }]] },
    { de: [88.55, 1.5, 22.7], vers: [89.35, 1.28, 24.45], fov: 40, s: 9.6, quand: [[0, () => { lampe.but = 1, la(H, 88.55, 24.6, EST + 0.12, DEBOUT), la(T, 89.95, 24.3, OUEST + 0.08, DEBOUT), face(T, H), face(H, T), metier() }], [6.6, () => (H.humeur = 'peine')]], dit: [[0.4, 'takeru', 'Et si c’est moi qui me perds ?', { mood: 'doute' }], [3.2, 'hero', 'Je te cherche.'], [5.1, 'takeru', 'Dans ça ?', { mood: 'doute' }], [6.7, 'hero', 'J’ai l’habitude.', { mood: 'peine' }]] },
    { de: [90.15, 1.52, 25.35], vers: [87.6, 1.12, 24.55], de2: [90.05, 1.5, 25.3], fov: 40, s: 6.6, quand: [[0, () => { la(H, 88.7, 24.75, OUEST + 0.1, DEBOUT), H.regarde({ x: 80, y: 0.9, z: 24.4 }), T.place(87.4, 24.5, OUEST), T.tient(LIBRE, { sec: true }), T.regarde(null), T.va(66, 25.9, 5) }], [2.6, () => { H.tient(PAUME, { vite: 7 }), H.regarde(null) }]], dit: [[1, 'heita', 'Quatre heures. Je ne vois plus mon crayon. J’écris de mémoire.', { mood: 'peur' }]] },
  ]
  function commence() {
    metier()
    t.lentille()
    lampe.but = 1
    H.humeur = 'calme', H.tient(LIBRE), T.humeur = 'calme', T.regarde(null), T.tient(LIBRE)
    t.foule(0.05)
    const p = cherche()
    if (!p) {
      T.place(QUAI.x, QUAI.z, OUEST)
      ecarte(groupes[1], 99)
      return part()
    }
    const [x, z] = p.v.ronde[0]
    T.place(x, z, EST)
    passe('jeu')
  }

  // The last call. He is there, and he is not.
  const RELEVE = { x: 81.15, z: 26.5 }
  // What was handed over last. A film leaves one empty picture behind it, and
  // the camera of the game would show through: the held view goes in there.
  let image = {}
  function trouve() {
    passe('film')
    for (const m of [trait, mauvais, heurt, pris, repere]) m.force = 0
    muet = true
    archer.shown = true
    la(T, GENOUX.x, GENOUX.z, OUEST, TIENT), T.regarde(null)
    tenir()
    t.pose(82.2, 26.6, OUEST)
    const manque = entendus < 2 && !S.vus
    plan([
      { de: [84.9, 1.4, 27.9], vers: [80.8, 0.7, 26.85], de2: [84.2, 1.3, 27.85], fov: 40, vide: 0.3, s: manque ? 4.4 : 3.2, dur: true, quand: [[0, () => { la(H, 82.8, 26, OUEST, DEBOUT), H.tient(LIBRE), H.va(81.5, 26.25, 0.9, OUEST + 0.5), face(H, T), (H.humeur = 'peur') }], ...(manque ? [[2, () => entendus++]] : [])], dit: manque ? [[0.4, 'hero', 'Takeru ?', { mood: 'peur' }], [2, 'takeru', RIEN]] : [] },
      { de: [78.4, 0.52, 26.2], vers: [79.95, 0.55, 27.5], de2: [78.62, 0.5, 26.38], fov: 33, vide: 0.3, s: 5.2, quand: [[0, () => (t.son.haleine?.(0.4))], [1.2, () => entendus++]], dit: [[1.2, 'takeru', RIEN]] },
      { de: [77.9, 0.62, 27], vers: [80.2, 0.6, 27.05], de2: [78.1, 0.6, 27], fov: 42, vide: 0.3, s: 9.4, quand: [[0, () => { la(H, 80.45, 26.5, SUD + 0.45, ACCROUPI), H.regarde({ x: T.x - 0.1, y: 0.25, z: T.z }) }], [3.3, () => (muet = false)], [8.6, () => (muet = true)]], dit: [[0.6, 'hero', 'Takeru. Tu dis quoi ?', { mood: 'peur' }], [3.6, 'takeru', 'Je tiens quelque chose. Si j’arrête, ça tombe.', { mood: 'peur' }]] },
    ], demande)
  }
  // His forearm goes where the head is, whatever the size of the head.
  function tenir() {
    T.prend('g', () => { const p = crane(); return { x: p.x + 0.09, y: p.y - 0.06, z: p.z + 0.11 } })
    T.prend('d', plaie)
  }
  const CHOIX = { from: { x: 78.1, y: EAU + 0.6, z: 27 }, to: { x: 80.2, y: EAU + 0.6, z: 27.05 }, fov: 42 }
  const REPONSES = {
    donne: { geste: TEND, dit: [['takeru', 'En trois ?', { mood: 'doute' }], ['hero', 'En quatre, on perd une seconde.'], ['takeru', 'Vous avez appris où ?'], ['hero', 'Au séchoir.']] },
    manche: { geste: DECHIRE, dit: [['takeru', 'Votre manche !', { mood: 'peur' }], ['hero', 'J’en ai une autre.']] },
    echarpe: { geste: TEND, dit: [['takeru', 'C’est votre écharpe.', { mood: 'peur' }], ['hero', 'C’est la tienne.'], ['takeru', 'Ah. Alors je sais qu’elle tient chaud.', { mood: 'calme' }]] },
  }
  function demande() {
    passe('choix')
    image.view = CHOIX
    muet = false
    dis([['takeru', 'Il lui faut du propre. Vous avez du propre ?', { mood: 'peur' }]], () => {
      muet = true
      t.choix([{ nom: 'Donner le bandage', note: 'plié en trois' }, { nom: 'Déchirer ta manche', note: 'la gauche' }, flags['coeur.phrase'] === 'echarpe' ? { nom: 'Donner l’écharpe', note: 'elle est à lui' } : null, null], (i) => {
        run.bandage = ['donne', 'manche', 'echarpe'][i] ?? 'donne'
        const r = REPONSES[run.bandage]
        muet = false
        H.joue([[0, r.geste, 10, 0.85]], { fin: 2.2 })
        if (run.bandage === 'manche') t.apres(0.5, () => t.son.souffle(0.8))
        t.apres(1.3, panse)
        dis(r.dit, rappel)
      })
    })
  }
  function panse() {
    if (!vu || linge) return
    linge = new Group()
    pansement(run.bandage ?? 'donne', archer.body).mesh(linge, celMat)
    linge.matrixAutoUpdate = false
    scene.add(linge)
  }

  // Standing, his back turned, he whistles for somebody else.
  const CADRE = { from: { x: 77.1, y: EAU + 1.08, z: 26.55 }, to: { x: 81.2, y: EAU + 1.04, z: 26.95 }, fov: 44 }
  const A = { n: 0, t: 0, repos: 0.6, lueurs: 0 }
  function rappel(reste_ = false) {
    passe('souffle')
    image.view = CADRE
    muet = true
    panse()
    la(H, RELEVE.x, RELEVE.z, EST - 0.2), H.tient(DEBOUT), H.regarde(null), (H.humeur = 'peur')
    t.pose(RELEVE.x, RELEVE.z, EST - 0.2)
    A.t = 0
    A.repos = reste_ ? 0.3 : 0.9
  }
  function rappelle(dt, input) {
    A.t += dt
    A.repos -= dt
    const pret = A.repos <= 0
    t.ui.etat.touche = pret ? { text: 'Souffler pour Rinô' } : null
    if (pret && (input.pressed || A.t > 8.5)) {
      A.n++
      A.t = 0
      A.repos = A.n === 2 ? 99 : 2.1
      run.appels = (run.appels ?? 0) + 1
      pousse()
      if (A.n < 3) t.apres(0.9, () => repond(0.6))
      if (A.n === 2) t.apres(2, sortent)
      if (A.n > 2) for (let k = 0; k < 3; k++) t.apres(0.5 + 0.35 * k, () => allume(A.lueurs + 1))
      if (A.n === 3) t.apres(1.1, () => dis([['rino', 'Qui fait ce bruit ? C’est affreux ! Continue !', { mood: 'colère' }]]))
      if (A.n === 5) A.repos = 99, t.apres(2.2, vient)
    }
    return { hold: true, view: CADRE, text: A.n > 2 ? 'Elle a entendu. Continue.' : '' }
  }

  // ---- shapes, spears low; then a hat comes off
  const egares = groupes.flatMap((g) => g.gens), chef = groupes[0].gens[1], paille = vu ? new Group() : null
  if (vu) chapeau().mesh(paille, celMat), (paille.visible = false), scene.add(paille)
  const QX = QUAI.x + 0.7, QZ = QUAI.z, PX = 81.2, PZ = 26.95, LX = hypot(QX - PX, QZ - PZ), UX = (QX - PX) / LX, UZ = (QZ - PZ) / LX
  // Two rows from the table to the barge, one of each bank facing one of the other.
  const file = [...egares].sort((p, q) => (p === chef ? -1 : q === chef ? 1 : 0)), rangs = Math.floor(file.length / 2)
  const nord = file.filter((f) => !f.camp), sud = file.filter((f) => f.camp && f !== chef), haie = []
  for (let i = 0; i < file.length; i++) {
    const c = i % 2 ? 1 : -1, f = i === 0 ? chef : (c > 0 ? (nord.shift() ?? sud.shift()) : (sud.shift() ?? nord.shift())), k = 0.4 + ((i >> 1) * (LX - 1.6)) / max(1, ceil(file.length / 2) - 1)
    haie.push({ f, rang: i >> 1, x: PX + UX * k - UZ * c * 1.2, z: PZ + UZ * k + UX * c * 1.2, yaw: cap(UZ * c, -UX * c), lampe: null })
  }
  const bas = (x, z) => EAU - min(0.72, fond(x, z))
  const pied = (f, x, z, yaw) => (f.p.set?.(x, bas(x, z), z), Object.assign(f, { gy: bas(x, z), yaw }), Object.assign(f.p, { x, z }))
  function sortent() {
    passe('film')
    for (const g of groupes) g.scene = true
    const cinq = [chef, ...groupes[0].gens.filter((f) => f !== chef)]
    for (const f of egares) if (!cinq.includes(f)) f.shown = false, (f.eteint = true)
    // They walk out of the grey side by side, and stop when they see who it is.
    const places = [[0, 0], [0.7, -1.25], [0.75, 1.2], [1.9, 0.65], [2.2, -0.6]], de = 5.2
    marche_ = { k: 0, vite: 1.05, gens: cinq.map((f, i) => ({ f, x: 84.6 + places[i][0], z: 26.1 + places[i][1], de })) }
    for (const { f, x, z } of marche_.gens) pied(f, x + de, z - 0.2 * de, OUEST - 0.2), (f.shown = true), b.joue(f, f.style === 'hampe' ? 'hampe.assaut' : 'eclaireMarche', { fade: 0, tenir: true, vite: 0.62 })
    plan([
      { de: [79.2, 1.3, 27.95], vers: [83.6, 0.95, 26.1], de2: [79.45, 1.28, 27.85], fov: 40, s: 6.4, dur: true, quand: [[0, () => la(H, RELEVE.x, RELEVE.z, EST - 0.05, DEBOUT)], [1.6, () => { H.tient(GARDE, { vite: 15 }), t.son.haleine?.(1) }], [5, () => { marche_.gens.forEach(({ f }) => b.joue(f, f.style === 'hampe' ? 'hampe.garde' : 'eclaire', { fade: 0.3, tenir: true })) }]] },
      { de: [80.2, 1.34, 24.6], vers: [84.1, 0.9, 26.5], de2: [80.45, 1.3, 24.7], fov: 38, s: 4.9, quand: [[0, () => { fige(), H.place(82.45, 26.35, EST - 0.05), H.tient(GARDE, { sec: true }), H.regarde({ x: 84.6, y: 1.1, z: 26.1 }) }], [0.8, () => { ote(), H.tient(DEBOUT, { vite: 5 }) }]], dit: [[2.2, 'Un soldat', 'Il est de chez nous ?', { mood: 'peur' }]] },
      { de: [80.65, 1.12, 25], vers: [82.75, 1.02, 26.3], de2: [80.75, 1.1, 24.95], fov: 40, s: 4, quand: [[0, () => { fige(), ote(), H.place(82.45, 26.35, OUEST + 0.42), H.tient(DEBOUT, { sec: true }), H.regarde({ x: 79.9, y: 0, z: 27.45 }), (H.humeur = 'peine') }], [2.7, () => H.regarde(null)]], dit: [[0.8, 'hero', 'Il a froid.', { mood: 'peine' }]] },
      { de: [82.45, 1, 26.75], vers: [84.6, 0.74, 26.1], de2: [82.5, 1, 26.8], fov: 42, s: 7.2, quand: [[0, () => { H.place(RELEVE.x, RELEVE.z, EST - 0.2), H.regarde(null), fige(), ote(), chef.regard = null }], [4.2, pose_], [5.2, () => { t.son.allume(2) }]], dit: [[0.4, 'Un soldat', 'Il vous faut de la lumière. On en a. On n’a plus que ça.', { mood: 'peine' }]] },
    ], () => { ote(), pose_(), range(), rappel(true) })
  }
  let marche_ = null, ot = false, posees = false, chape = 0
  const fige = () => { if (marche_) marche_.k = marche_.vite * 99, avance(0) }
  function avance(dt) {
    if (!marche_ || posees) return
    marche_.k += dt * marche_.vite
    for (const { f, x, z, de } of marche_.gens) {
      const r = max(0, de - marche_.k), a = x + r, c = z - 0.2 * r
      f.p.x = a, f.p.z = c, f.gy = bas(a, c)
      if (r > 0 && (f.ride = (f.ride ?? 0) - dt) < 0) f.ride = 0.4, M.rond(a, c, 0.6), t.son.plouf(6, 0.12)
      f.yaw = r > 0 ? OUEST - 0.2 : f.yaw + tour(cap(80.5 - f.p.x, 27.2 - f.p.z) - f.yaw) * min(1, dt * 4)
    }
  }
  function ote() {
    if (ot) return
    ot = true
    chape = 1
    chef.gear &= ~(1 << PARURES.chapeau)
    b.depose(chef)
    b.joue(chef, 'decouvert', { fade: 0.45, tenir: true })
    t.son.plouf(3, 0.4)
  }
  // Whatever they came with goes into the river, one after the other.
  function pose_() {
    if (posees) return
    posees = true
    groupes[0].gens.forEach((f, i) => t.apres(0.18 * i, () => { b.depose(f), t.son.plouf(3, 0.35), M.rond(f.p.x, f.p.z, 0.9), f !== chef && b.joue(f, 'regarde', { fade: 0.4, tenir: true }) }))
  }
  function range() {
    chape = 2
    haie.forEach((q) => {
      const { f, x, z, yaw } = q
      f.eteint = true
      b.depose(f)
      f.shown = q.rang < 1
      pied(f, x, z, yaw)
      b.joue(f, 'regarde', { fade: 0, tenir: true })
      q.lampe = t.lampes.pose({ sorte: f.camp ? MINEUR : RONDE, x, y: EAU + 1.1, z, yaw, taille: f.camp ? 1.25 : 0.62, feu: 0, force: 0.4 })
    })
    allume(1)
  }
  function allume(n) {
    A.lueurs = max(A.lueurs, n)
    haie.forEach((q, i) => {
      if (q.rang >= ceil((A.lueurs / 10) * (rangs + 0.5)) || q.on) return
      q.on = true
      q.f.shown = true
      t.apres(0.12 * (i % 2), () => { b.joue(q.f, 'leve', { fade: 0.5, tenir: true, vite: 0.8 + 0.1 * (i % 4) }), q.lampe && (q.lampe.but = 1), t.son.allume(3 + q.rang) })
    })
  }
  const VINGT = { 10: 'dix', 15: 'quinze', 20: 'vingt' }
  function vient() {
    passe('film')
    allume(10)
    voile.ouvre(QX, QZ, 2.5, { x2: TABLE.x, z2: TABLE.z, vite: 1.1 })
    plan([
      { de: [88.6, 3.1, 29.2], vers: [85.4, 0.35, 25.6], de2: [86.6, 2.7, 29.4], vers2: [83.4, 0.4, 26.4], fov: 46, s: 5.4, dur: true, quand: [[0, () => { la(R, 93.3, 24.1, OUEST, LIBRE), (R.humeur = 'peur') }], [0.7, () => R.va(80.25, 26.62, 3.2, SUD + 0.25)], [0.2, () => haie.forEach((q, i) => t.apres(0.16 * q.rang, () => (q.f.yaw += (i % 2 ? 1 : -1) * 0.18)))]] },
      { de: [77.6, 0.72, 27.6], vers: [81.4, 0.76, 26.9], de2: [77.75, 0.68, 27.6], vers2: [80.6, 0.68, 26.95], fov: 41, vide: 0.3, s: 4.2, quand: [[0, () => { la(R, 86.6, 25.4, OUEST, LIBRE), R.va(80.2, 26.62, 4.6, SUD + 0.25), la(H, 80.5, 25.35, EST - 0.3, DEBOUT), face(H, R) }], [1.7, () => R.tient(ACCROUPI, { vite: 9 })]] },
      { de: [77.85, 0.74, 28.05], vers: [80.2, 0.6, 27], de2: [78.1, 0.7, 27.95], fov: 40, vide: 0.3, s: 9.8, quand: [[0, () => { la(R, 80.22, 26.66, SUD + 0.3, SOIGNE), (muet = false), R.regarde({ x: T.x - 0.1, y: 0.25, z: T.z }), (R.humeur = 'peine'), R.prend('d', () => { const p = crane(); return { x: p.x + 0.02, y: p.y - 0.05, z: p.z - 0.12 } }) }], [3.2, () => (T.humeur = 'peur')], [4.8, () => R.prend('g', () => { const p = crane(); return { x: p.x + 0.1, y: p.y - 0.07, z: p.z - 0.02 } })]], dit: [[0.4, 'rino', 'Lâche, Takeru. Je l’ai.', { mood: 'peine' }], [3, 'takeru', 'Non.', { mood: 'peur' }], [4.6, 'rino', 'Je l’ai. Regarde mes mains. Je l’ai.', { mood: 'peine' }]] },
      // He lets go. His lips do not.
      { de: [78.45, 0.84, 28.5], vers: [80.05, 0.66, 27.35], de2: [78.62, 0.82, 28.38], fov: 32, vide: 0.3, s: 5.6, quand: [[0, () => (muet = true)], [0.9, () => { T.prend('g', null), T.prend('d', null), T.tient(ACCROUPI, { vite: 4 }), T.tient(SOIGNE, { vite: 4, mou: 0.95 }) }], [2.4, () => (T.humeur = 'peine')]] },
      { de: [92.6, 1.9, 24.9], vers: [84, 0.3, 26], de2: [93, 2.2, 24.95], fov: 44, s: 7.8, dur: true, quand: [[0, () => { canard.x = canard.x0 = 87.4, canard.z = canard.z0 = 25.25, (canard.mange = false), canard.va(83.4, 26.35), canard.crie(0.4), H.place(81.3, 26.2, OUEST - 0.6) }]], dit: [[1, 'heita', `Quatre heures et demie. Je vois une lumière. J’en vois ${VINGT[haie.length] ?? 'plein'}. J’ai retrouvé mon crayon.`, { mood: 'peine' }]] },
    ], () => { run.repeches = max(run.repeches ?? 6, 9), run.sauves = ACCROCHES.map((v) => v.nom), (etape = 'fini') })
  }

  // ---- one frame
  const texte = () => {
    if (tk.p && ['rentre', 'la'].includes(tk.etat)) return 'Rappelle-le depuis la barge de Rinô.'
    if (appels < 1) return 'Garde le bouton pour voir sa ligne. Relâche pour souffler.'
    if (appels < 3) return 'Il court droit sur toi. Le rond pâle dit où est le vrai canard.'
    return 'Choisis d’où tu l’appelles : il ramasse ceux qu’il frôle.'
  }
  function jeu(dt, input, h) {
    repos -= dt
    vit(dt, h)
    if (etape !== 'jeu') return {}
    rumeurs(dt, h)
    const peut = repos <= 0
    garde = doux(garde, input.held ? 1 : 0, 12, dt)
    dessine(dt, h)
    H.tient(input.held ? VISE : LIBRE)
    if (input.released && peut && !t.choisit) appelle()
    if (souffle <= 0) {
      T.but = null, T.tient(ASSIS, { vite: 7 })
      return { failed: 'Takeru s’est assis dans la brume. Il dit qu’il attend le canard.' }
    }
    const p = cherche()
    t.ui.etat.troupe = [{ nom: 'Souffle de Takeru', nombre: ceil(souffle), valeur: max(0, souffle) / SOUFFLE, bas: souffle <= 3 }]
    t.ui.etat.touche = { text: input.held ? 'Relâche pour souffler' : 'Souffler dans le sifflet', garde: input.held }
    return { text: texte(), meter: max(0, souffle) / SOUFFLE, target: tk.p ? { name: 'La barge de Rinô', x: QUAI.x, z: QUAI.z } : p?.connu ? { name: p.v.nom, x: p.v.x, z: p.v.z } : undefined }
  }
  // The blue stain has stopped. Whatever is blown into that whistle, it stays.
  function tourne(dt, input, h) {
    S.t += dt
    repos -= dt
    const la_ = hypot(T.x - GENOUX.x, T.z - GENOUX.z) < 0.12, d = pres(h)
    if (la_ && !S.la) S.la = true, T.tient(TIENT, { vite: 7 }), (T.yaw = OUEST), (muet = true), tenir()
    garde = doux(garde, input.held ? 1 : 0, 12, dt)
    dessine(dt, h)
    H.tient(input.held ? VISE : LIBRE)
    if (input.released && repos <= 0) S.n++, appelle(), (repos = 3.4), S.la && t.apres(2.1, () => etape === 'tourne' && silence())
    if (S.la && d < 6.2 && !S.vus) S.vus = 1, dis([['hero', 'Takeru ?', { mood: 'peur' }]], () => (silence(), (S.tu = S.t)))
    // Beside him, one stands in it a moment longer than one would like.
    if (S.la && ((d < 2.6 && !parle() && S.t > S.tu + 1.7) || S.t > 30)) trouve()
    t.ui.etat.troupe = []
    t.ui.etat.touche = repos <= 0 && d > 6.5 ? { text: input.held ? 'Relâche pour souffler' : 'Souffler dans le sifflet', garde: input.held } : null
    return { text: S.n ? 'La lumière bleue ne bouge plus.' : '' }
  }

  if (sauves.length || t.essai) {
    const l = t.pioche('canard.reprise', [['rino', 'Il s’était assis. Je l’ai remis debout. À toi de souffler.'], ['rino', 'Debout, debout. Il repart. Ne me l’appelle pas à travers les gens, cette fois.'], ['hero', 'Encore.']])
    lampe.but = lampe.feu = 1
    plan([{ de: [90.15, 1.52, 25.35], vers: [87.6, 1.12, 24.55], de2: [90.05, 1.5, 25.3], fov: 42, s: 3.6, quand: [[0, () => { la(H, 88.7, 24.75, OUEST + 0.1, DEBOUT), T.place(87.4, 24.5, OUEST), T.va(66, 25.9, 5) }]], dit: l ? [[0.2, l[0], l[1], { mood: 'épuisé' }]] : [] }], commence)
  } else plan(ouverture(), commence)

  return {
    get etat() { return { etape, sifflet: true, tk, gens, groupes, ligne, repos, souffle, S, A, T, QUAI, INFIRMERIE, GENOUX, cherche, crane, plaie } },
    update(dt, time, input) {
      const h = t.hero()
      let out = { hold: true }
      if (etape === 'fini') return { done: true }
      if (etape === 'jeu') out = jeu(dt, input, h)
      else if (etape === 'adieu') out = {}
      else if (etape === 'tourne') out = tourne(dt, input, h)
      else if (etape === 'choix') out = { hold: true, view: CHOIX }
      else if (etape === 'souffle') out = rappelle(dt, input)
      if (out.failed) return out

      files(dt), avance(dt), eclaire(dt, time), parole()
      for (const w of [H, T, R]) w.mot = (w.mot ?? 0) - dt, (w.parle = w.mot > 0 || (w === T && muet))
      t.son.nappe?.(etape === 'jeu' ? 0.32 : 0.14, 0.25)

      // The barge, tied to the bridge, and everybody on it.
      const bob = 0.02 * sin(time * 1.2)
      if (B) {
        B.position.set(BARGE.x, EAU + bob, BARGE.z)
        B.rotation.set(0, EST, 0.014 * sin(time * 0.9), 'YXZ')
        B.cloche.rotation.z = 0.1 * sin(time * 1.7)
        amarre.tend({ x: BARGE.x + 3.4, y: EAU + bob + 0.62, z: BARGE.z - 0.5 }, { x: 100.4, y: EAU + 0.95, z: 21.4 })
      }
      soigner.y = EAU + bob + 0.085
      if (etape === 'jeu') soigner.yaw = cap(h.x - soigner.x, h.z - soigner.z)
      for (const { f, a, z, h: haut, yaw } of bord) f.gy = EAU + bob + haut, f.p.set?.(BARGE.x + a, f.gy, BARGE.z + z), (f.yaw = yaw)
      for (const p of gens) {
        const { f, v } = p
        if (p.etat === 'tient') f.p.set?.(v.x, f.gy + 0.02 * sin(time * 1.5 + v.x), v.z), (f.p.x = v.x), (f.p.z = v.z), (f.yaw = v.yaw), (p.ride = (p.ride ?? 0) - dt) < 0 && ((p.ride = 1.3), M.rond(v.x, v.z, 0.6))
        else if (p.etat === 'dos') {
          const k = rampe(p.k = min(1, (p.k ?? 1) + dt / 0.55)), haut = T.y - 0.06 * T.n[1] + (T.v > 1 ? 0.025 * abs(sin(time * 9.5)) : 0)
          f.gy = (EAU - 1.32 * f.scale + 0.05) * (1 - k) + haut * k
          f.p.x = v.x + (T.x - v.x) * k, f.p.z = v.z + (T.z - v.z) * k
          f.p.set?.(f.p.x, f.gy, f.p.z)
          f.yaw = v.yaw + tour(T.yaw - v.yaw) * k
        }
        else if (p.etat === 'monte') {
          p.t = min(1, p.t + dt / 0.9)
          const k = rampe(p.t), [a, z] = v.place
          f.gy = p.de.y * (1 - k) + (EAU + 0.085) * k + 0.55 * sin(PI * k)
          f.p.set?.(p.de.x + (BARGE.x + a - p.de.x) * k, f.gy, p.de.z + (BARGE.z + z - p.de.z) * k)
          if (p.t >= 1) p.etat = 'sauve', aBord(f, v.place), t.son.bois(2, 0.5)
        }
      }

      // The table, and the head on it.
      const y79 = EAU + 0.012 * sin(time * 1.6) - (archer.shown === false ? 0 : 0.03), r79 = 0.02 * sin(time * 1.1)
      o79?.position.set(TABLE.x, y79, TABLE.z)
      o79?.rotation.set(0, 0.1, r79 - (archer.shown === false ? 0 : 0.02), 'YXZ')
      archer.gy = y79 + 0.04
      archer.p.set?.(TABLE.x - 0.05, archer.gy, TABLE.z)
      archer.yaw = OUEST + 0.1
      if (linge) os(archer, 'buste'), linge.matrix.copy(M4), (linge.matrixWorldNeedsUpdate = true)
      if (paille) {
        paille.visible = chape > 0
        if (chape === 1) {
          // Against his chest, by the brim.
          const a = os(chef, 'mainG', [0.024, -0.08, 0]), c = os(chef, 'mainD', [-0.024, -0.08, 0])
          paille.position.set((a.x + c.x) / 2, (a.y + c.y) / 2, (a.z + c.z) / 2), paille.rotation.set(-1.15, chef.yaw, 0, 'YXZ')
        } else if (chape) paille.position.set(82.1, EAU - 0.02 + 0.014 * sin(time * 1.5), 28.5), paille.rotation.set(0.07 * sin(time * 1.2), 0.1 * time, 0.06 * sin(time * 0.9), 'YXZ')
      }
      for (const q of haie) if (q.lampe) {
        const m = os(q.f, 'mainD', [-0.024, -0.082, 0])
        Object.assign(q.lampe, { x: m.x, y: m.y - (q.f.camp ? 0.335 : 0.2), z: m.z, roulis: 0.05 * sin(time * 1.4 + q.x) })
      }

      // One pale ring says where the true duck is, for whoever plays without sound.
      echo.k += dt / 2.2
      repere.force = echo.k < 1 ? 0.9 * (1 - echo.k) ** 0.7 : 0
      if (echo.k < 1) repere.move(echo.x, echo.z, EAU), (repere.w = repere.d = 0.35 + 1.5 * rampe(echo.k * 1.2)), (repere.dirty = true)
      if (!LIBRES.has(etape)) for (const m of [trait, mauvais, heurt, pris]) m.force = doux(m.force, 0, 14, dt)
      if (duck) duck.visible = garde > 0.15 || H.joue_ || etape === 'souffle' || (etape === 'film' && !tk.gain && !muet)
      return (image = out)
    },
    clear() {
      if (esprit) esprit.spiritLight.value[1].w = 0
      bleue?.vide()
      scene.removeFromParent()
      scene.traverse((m) => m.geometry?.dispose())
    },
  }
})
