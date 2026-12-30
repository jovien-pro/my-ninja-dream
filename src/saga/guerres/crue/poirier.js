import { Matrix4, Vector3 } from 'three'
import { clamp } from '../../../geo.js'
import { PARURES } from '../armee/attirail.js'
import { OS, corps } from '../armee/corps.js'
import { canard, porte, rame } from '../armee/flotte.js'
import { acte } from '../theatre.js'
import { compagnon } from '../compagnon.js'
import { DEBOUT, LIBRE, double, pose as pose_ } from '../double.js'
import { ecarte, enchaine, vide } from './cadres.js'
import { caisse } from './epaves.js'
import { heros } from './heros.js'
import { poire, pose, scie } from './objets.js'
import { beche, couteauPain, cuillere, deuxMains, enMain, hache, rateau, secateur } from './outils.js'
import { LEVEE, SERRE } from './poses.js'
import { OEIL_GARDE, PAS_SEUIL, POIRIER, ROLES, SEUILS, civil, cote, fait, laVallee, monte, signes, tenu } from './lieu.js'
import { NOMMES } from './gens.js'

// 3. « L'arbre gêne ». The two armies agree at last, and it is about cutting down
// a tree with somebody in it. One guards a trunk as one guards a goal, except
// that this goal is round. Behind, from « un » to « onze », the river comes back
// one doorstep at a time, in full view.
const { min, max, hypot, abs, PI, atan2, sin, cos, floor, exp } = Math
const TAU = 2 * PI, OUEST = PI / 2
const d = (a, b) => hypot(a.x - b.x, a.z - b.z)
const cap = (de, vers) => atan2(de.x - vers.x, de.z - vers.z)
const tour = (a) => atan2(sin(a), cos(a))
const angle = (p) => atan2(p.z - POIRIER.z, p.x - POIRIER.x)
const rayon = (r, a) => ({ x: POIRIER.x + r * cos(a), z: POIRIER.z + r * sin(a) })
const NOMBRES = ['', 'Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix', 'Onze']
const FIN = 11 * PAS_SEUIL, PERDU = 10, REPRISE = 5
// The arm stays up long enough to run half way round. Nobody is hit: one pushes.
const LEVE = 1.8, CRACHE = 0.8, VEXE = 4, POIRE = 2, SCIE = 3, HESITE = 2.6, PORTEE = 1.75, COURSE = 5.4, BORD = 4.8
const FEUILLES = [0xb5652c, 0xc98a34, 0x8f4a26, 0xa87a30]

// What the hero does with his arms while his legs run.
const POUSSE = pose_(DEBOUT, { hanches: [0, 0.1, -0.08, -0.12, 0, 0], torse: [-0.3, 0, 0], tete: [0.14, 0, 0], g: [-0.15, 0.32, -0.56, -1, -0.4, 0.1, 0, -0.9, 0], d: [0.15, 0.32, -0.56, 1, -0.4, 0.1, 0, -0.9, 0], jambes: 0, buste: 0.9 })
const PRET = pose_(DEBOUT, { hanches: [0, 0.16, 0.03, -0.1, 0, 0], torse: [-0.12, 0, 0], tete: [0.1, 0, 0], g: [-0.42, 0.3, -0.26, -0.9, -0.7, 0.2, 0, -0.4, 0.1], d: [0.42, 0.3, -0.26, 0.9, -0.7, 0.2, 0, -0.4, 0.1], pg: [-0.24, 0, -0.06, 0.25, 0], pd: [0.24, 0, 0.08, -0.25, 0] })
const BAISSE = pose_(DEBOUT, { hanches: [0, 0.52, 0.06, -0.3, 0, 0], torse: [-0.6, 0, 0], tete: [0.1, 0, 0], g: [-0.13, 0.62, -0.12, -1, -0.1, -0.4, 0, 0.4, 0.2], d: [0.13, 0.62, -0.12, 1, -0.1, -0.4, 0, 0.4, 0.2], pg: [-0.2, 0, -0.1, 0.2, 0], pd: [0.2, 0.04, 0.2, -0.2, -0.6] })
// Against the trunk, both palms behind him flat on the bark.
const ADOSSE = pose_(DEBOUT, { hanches: [0, 0.1, 0.06, 0.1, 0, 0], torse: [0.06, 0, 0], tete: [0.02, 0, 0], g: [-0.32, -0.06, 0.16, -0.8, -0.3, 0.6, 0, 0.8, 0], d: [0.32, -0.06, 0.16, 0.8, -0.3, 0.6, 0, 0.8, 0], pg: [-0.16, 0, -0.2, 0.15, 0], pd: [0.17, 0, -0.1, -0.2, 0], buste: 1 })
// Kaede: one hand on the branch, the other one counts. She is looking at the
// old street, and nobody asks what is so interesting over there.
const COMPTE = pose_(DEBOUT, { hanches: [0, 0.03, 0, -0.03, 0.05, 0], torse: [-0.1, -0.04, 0], tete: [-0.1, 0, 0], g: [-0.36, 0.5, -0.12, -0.8, -0.6, 0.2, 0, 0.2, 0.9], d: [0.2, 0.32, -0.36, 0.9, -0.8, 0.2, -0.2, -0.3, 0.35], pg: [-0.13, 0, -0.03, 0.2, 0], pd: [0.13, 0, 0.03, -0.2, 0] })
const POINTE = pose_(COMPTE, { torse: [-0.16, 0.08, 0], tete: [-0.2, 0, 0], d: [0.18, 0.3, -0.56, 0.9, -0.7, 0.1, 0, -0.1, 0.2] })
const PENCHEE = pose_(COMPTE, { hanches: [-0.06, 0.1, 0, -0.05, 0.05, 0.3], torse: [-0.06, 0, 0.16], tete: [-0.05, 0, -0.3], g: [-0.3, 0.6, -0.06, -0.8, -0.4, 0.2, 0, 0.2, 1], d: [0.2, 0.0, -0.22, 0.9, -0.5, 0.5, 0, 0.2, 1] })

// What a soldier brought for something else.
const ARMES = ['lance', 'faux', 'maillet', 'sabre', 'hachoir', 'baton', 'couvercle', 'seau', 'lampe'].reduce((m, k) => m | (1 << PARURES[k]), 0)
// Whoever sits in the leaves has something to say about it.
const VEXES = {
  tomezo: ['On m’a poussé. Vous avez vu ? On m’a poussé.', 'J’avais presque fini de commencer.', 'C’est mon dos qui a sonné, ou c’est l’arbre ?'],
  cuisinier: ['Je voulais l’aérer un peu.', 'Avec une bêche, on ne coupe pas. On insiste.'],
  osan: ['À mon âge. Dans les feuilles.', 'Vous préférez qu’il soit mal taillé ?'],
  magoichi: ['Je n’ai même pas d’outil.', 'Je m’assieds parce que je le veux bien.'],
  okatsu: ['Je me relève seule, merci.'],
  soldat: ['Je suis d’accord avec eux, pour une fois.', 'C’est l’ordre des deux camps.', 'Vous poussez pour lequel ?', 'On me l’a demandé gentiment, à moi.'],
  scie: ['C’est lui qui est tombé, moi j’ai suivi.', 'On est tombés ensemble. C’est déjà ça.'],
}
const TETES = { tomezo: 'Aïe. Elle n’est même pas mûre.', cuisinier: 'Celle-là, elle était visée.', osan: 'Il se défend, dites donc.', magoichi: 'C’est dur, une poire.', okatsu: 'Je ne dirai rien.', soldat: 'Elle a visé le grade.' }

export default acte({ sur: 'Sous le poirier · la dernière lumière', nom: 'L’arbre gêne', heure: 1, gens: NOMMES }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard, vu = t.vu, rejeu = fait(ctx, 'guerre.crue'), encore = t.essai > 0
  // Each time she goes back to four, they are a little less sure of themselves.
  const las = min(4, t.essai), LENT = 1 + 0.45 * las
  // She goes back to four, and the wood keeps five notches.
  let temps = encore ? 4 * PAS_SEUIL : 0, n = encore ? REPRISE : 0, dit = encore ? 4 : 0
  const L = monte(t, 'poirier', { s: temps, entailles: n }), { foule: F, amis } = L, N = F.nommes, H = heros(t), M = new Matrix4(), V = new Vector3()
  // Whoever lifts an arm stands in a ring. It fills up as the blow gets ready, on
  // a paler ring that is whole from the first instant, over a glow in the grass.
  const Z = signes(t, { fixe: true, haut: 0.06 }), anneau = (x, z, o) => Z.pose({ kind: 1, x, z, w: 0.82, colour: [1, 0.58, 0.18], value: 0, force: 0, ...o })
  const fonds = Array.from({ length: 5 }, () => ({ but: 0, piste: anneau(POIRIER.x, POIRIER.z, { colour: [1, 0.8, 0.55], value: 1 }), lueur: anneau(POIRIER.x, POIRIER.z, { kind: 3, w: 1.15, colour: [1, 0.5, 0.16], value: 1 }) }))
  const eteint = () => { for (const o of tous) if (o.sign) o.sign.force = 0; for (const q of fonds) q.but = q.piste.force = q.lueur.force = 0 }
  const une = (cle) => t.pioche('poirier.' + cle, [true])
  const sol = (p) => t.sol(p.x, p.z)
  let etape = 'film', age = 0, fini = false, garde = null, gel = 0

  // ---- the circle. To the north it stops where the ground goes down to the old
  // street: the last rank has its heels on the edge of the bed, and its back to it.
  {
    const bas = -1.65, loin = [...F.cercle, ...F.civils].filter((f) => f.p.z < 512 && cote(t, f.p.x, f.p.z) < bas), libres = []
    for (let r = 12.4; r < 24 && libres.length < loin.length; r += 1.5) for (let a = -0.12 * PI; a < 1.12 * PI && libres.length < loin.length; a += 1.35 / r) {
      const p = rayon(r + 0.4 * (rnd() - 0.5), a + 0.02 * rnd())
      if (cote(t, p.x, p.z) > -1.55 && [...F.cercle, ...F.civils].every((f) => loin.includes(f) || hypot(f.p.x - p.x, f.p.z - p.z) > 0.95)) libres.push(p)
    }
    loin.forEach((f, i) => { const p = libres[i]; if (p) f.p.set(p.x, 0, p.z), (f.yaw = cap(p, POIRIER)), b.pose(f), (f.p.y = f.gy), (f.anneau = 5) })
  }
  // The old street has to be seen, over the hats and between them.
  const BORDS = F.cercle.filter((f) => f.p.z < 508)
  for (const f of [...F.cercle, ...F.civils]) f.sec = true, (f.but = null)
  function trouee(x0, z0, x1, z1, r) { ecarte(t, { x: x0, z: z0 }, { x: x1, z: z1 }, r, Object.values(N)) }
  trouee(OEIL_GARDE.from.x, OEIL_GARDE.from.z + 1.5, POIRIER.x, POIRIER.z, 2.1)
  vide(t, OEIL_GARDE.from, 2.2)
  for (const f of [...F.cercle, ...F.civils]) {
    // Between the lens and the clearing, the ones who are tall enough to hide it.
    const u = (OEIL_GARDE.from.z - f.p.z) / 12, x = OEIL_GARDE.from.x + (POIRIER.x - OEIL_GARDE.from.x) * u
    if (f.p.z > 513 && f.p.z < OEIL_GARDE.from.z + 1 && abs(f.p.x - x) < 2.4 + 5 * u) f.p.x += (f.p.x < x ? -1 : 1) * (2.6 + 5 * u - abs(f.p.x - x)), b.pose(f), (f.p.y = f.gy)
  }
  // The eight who stand lowest are the first to notice something about their feet.
  const dernier = F.cercle.filter((f) => f.p.z < 508).sort((p, q) => cote(t, p.p.x, p.p.z) - cote(t, q.p.x, q.p.z)).slice(0, 8)

  // ---- Kaede
  t.props.delete(amis.kaede), amis.kaede.clear()
  const K = (amis.kaede = double(t, 'kaede', POIRIER.x, POIRIER.z, 0)), rue = { x: 66, z: 499.5 }
  K.vise = rue
  K.porte = () => { const f = L.arbre.fourche; return { x: f.x, y: f.y, z: f.z, yaw: K.cap_ = (K.cap_ ?? cap(f, K.vise)) + tour(cap(f, K.vise) - (K.cap_ ?? cap(f, K.vise))) * 0.12, v: 0 } }
  K.tient(COMPTE, { sec: true })

  // ---- the hero, seen from a window that does not move: up is away from us
  const moi = { x: L.hero.x, z: L.hero.z, yaw: L.hero.yaw, v: 0, vx: 0, vz: 0 }
  let pose0 = { x: moi.x, z: moi.z }, attend = 0, elan = 0, baisse = 0
  H.d.porte = () => ({ x: moi.x, y: sol(moi), z: moi.z, yaw: moi.yaw, v: moi.v })
  H.prend(LIBRE, true)
  H.d.marche = true
  const met = (x, z, yaw = moi.yaw) => { Object.assign(moi, { x, z, yaw, v: 0, vx: 0, vz: 0 }), (pose0 = { x, z }), t.pose(x, z, yaw) }
  met(moi.x, moi.z, moi.yaw)
  const REGARD = { x: OEIL_GARDE.to.x - OEIL_GARDE.from.x, z: OEIL_GARDE.to.z - OEIL_GARDE.from.z }
  { const l = hypot(REGARD.x, REGARD.z); REGARD.x /= l, (REGARD.z /= l) }
  function court(dt, input) {
    const h = t.hero()
    // Somebody else moved him (a test, a step of the game): he goes on from there.
    if (d(h, pose0) > 0.02) moi.v = hypot(h.x - pose0.x, h.z - pose0.z) / dt, moi.yaw = atan2(pose0.x - h.x, pose0.z - h.z), (moi.x += h.x - pose0.x), (moi.z += h.z - pose0.z), (pose0 = { x: h.x, z: h.z })
    const l = hypot(input.x ?? 0, input.y ?? 0), k = l > 0.15 && baisse <= 0 ? min(1, l) / l : 0, X = (input.x ?? 0) * k, Y = (input.y ?? 0) * k
    const vx = (-REGARD.z * X + REGARD.x * Y) * COURSE, vz = (REGARD.x * X + REGARD.z * Y) * COURSE, q = 1 - exp(-dt * 11)
    moi.vx += (vx - moi.vx) * q, (moi.vz += (vz - moi.vz) * q)
    if (k || hypot(moi.vx, moi.vz) > 0.05) {
      moi.x += moi.vx * dt, (moi.z += moi.vz * dt)
      moi.v = hypot(moi.vx, moi.vz)
      if (moi.v > 0.5) moi.yaw += tour(atan2(-moi.vx, -moi.vz) - moi.yaw) * (1 - exp(-dt * 13))
    } else moi.v *= exp(-dt * 12)
    // Around the trunk, never through it, and not into the front rank.
    const r = hypot(moi.x - POIRIER.x, moi.z - POIRIER.z), R = clamp(r, 0.82, BORD)
    if (r !== R) Object.assign(moi, rayon(R, angle(moi)))
    for (const o of tous) for (const f of o.gens) if (f.etat !== 'terre') { const l = d(moi, f.p) || 0.01; if (l < 0.52) moi.x += ((moi.x - f.p.x) / l) * (0.52 - l), (moi.z += ((moi.z - f.p.z) / l) * (0.52 - l)) }
    if ((attend -= dt) < 0 && d(moi, pose0) > 0.12) attend = 0.1, (pose0 = { x: moi.x, z: moi.z }), t.pose(moi.x, moi.z, moi.yaw)
    // He never turns his back on all of them at once: standing, he is ready.
    if (elan <= 0 && baisse <= 0) H.d.tient(moi.v > 0.6 ? LIBRE : PRET, { vite: 12 })
  }

  // ---- whoever comes with something in his hands
  const cuisinier = civil(t, 1, 906, 69.2, 507.6, OUEST, { kit: 'libre' })
  cuisinier.sec = true
  const tous = []
  function assaillant(qui, f, des, a, r, make = null) {
    const o = { qui, f, gens: [f], des, a, r, make, etat: 'dehors', t: 0, k: 0, hes: 0, coups: 0, chutes: 0, sign: anneau(f.p.x, f.p.z) }
    f.etat = 'scene', (f.solide = false), (f.sec = true)
    f.gear &= ~ARMES
    // The tool goes on the shoulder, and comes down when it has to.
    if (make) o.outil = enMain(t, f, make), (f.style = 'arme'), (f.arme = true)
    else f.arme = false
    f.but = { ...rayon(max(6.6, d(f.p, POIRIER)), angle(f.p)), yaw: cap(f.p, POIRIER), pace: 1.6, stop: 0.2 }
    tous.push(o)
    return o
  }
  const T = assaillant('tomezo', N.tomezo, 1, 1.25, 1.42, hache)
  assaillant('cuisinier', cuisinier, 5, -0.3, 1.62, rejeu ? rateau : beche)
  assaillant('osan', N.osan, 7, -0.8, 1.02, secateur)
  assaillant('magoichi', N.magoichi, 9, 1.5, 0.95)
  assaillant('okatsu', N.okatsu, 10, -1.7, 1.12, rejeu ? cuillere : couteauPain)
  // And three soldiers of the first rank, since everybody seems to agree.
  for (const [des, camp, kit, a] of [[4, 0, 'hachoir', 2.5], [6, 1, 'maillet', 0.3], [8, 0, 'hachoir', -2.6]].slice(0, max(0, 3 - 2 * las))) {
    const p = rayon(7.6, a), f = F.cercle.filter((q) => q.camp === camp && q.anneau === 0 && !tous.some((o) => o.f === q)).sort((x, y) => d(x.p, p) - d(y.p, p))[0]
    if (!f) continue
    assaillant('soldat' + des, f, des + 0.15, a, 1.36, null)
    f.gear |= 1 << PARURES[kit], (f.style = 'arme'), (f.arme = true)
  }
  // The saw: two people, two camps, and one direction at a time.
  const S = { qui: 'scie', gens: [N.chika, N.sakubei], f: N.chika, des: 3, a: PI, etat: 'dehors', t: 0, k: 0, chutes: 0, coups: 0, sign: anneau(62, 511.6) }
  for (const f of S.gens) f.etat = 'scene', (f.solide = false), (f.sec = true)
  S.lame = pose(t, scie, { x: 0, y: -50, z: 0 })
  tous.push(S)
  // A bone of somebody in the crowd, in world metres.
  const os = (f, nom) => { const i = OS.indexOf(nom); t.army.bone(f, i, M).multiply(corps(f.body).rest[i]); return V.set(0, 0, 0).applyMatrix4(M) }
  const mains = (f) => { const a = os(f, 'mainG'), x = a.x, y = a.y, z = a.z, c = os(f, 'mainD'); return { x: (x + c.x) / 2, y: (y + c.y) / 2, z: (z + c.z) / 2 } }
  // Which side of the trunk is being sawn: always the one we see.
  const cote_ = () => { const p = { x: -sin(S.a), z: cos(S.a) }; return p.z < 0 ? { x: -p.x, z: -p.z } : p }
  const bout = (k) => { const s = k ? -1 : 1, p = cote_(), e = 0.34 - 0.012 * n; return { x: POIRIER.x + s * 1.33 * cos(S.a) + e * p.x, z: POIRIER.z + s * 1.33 * sin(S.a) + e * p.z } }
  t.props.add({ update() {
    if (!vu) return
    const [A, B] = S.gens, tombe = S.etat === 'assis' || S.etat === 'debout'
    S.lame.visible = A.shown !== false
    if (tombe) { if (!S.sol) { const p = cote_(); S.sol = { x: POIRIER.x + 0.75 * p.x, z: POIRIER.z + 0.75 * p.z } } S.lame.position.set(S.sol.x, sol(S.sol) + 0.13, S.sol.z), S.lame.rotation.set(0, -S.a + 0.2, 0); return }
    S.sol = null
    if (S.etat === 'scie') {
      const a = mains(A), c = mains(B), p = cote_()
      S.lame.position.set((a.x + c.x) / 2, (a.y + c.y) / 2 - 0.03, (a.z + c.z) / 2)
      S.lame.rotation.set(0, atan2(p.x, p.z), 0)
    } else {
      // On her shoulder, teeth to the sky, and everybody behind keeps his distance.
      const a = A.p, c = cos(A.yaw), s = sin(A.yaw)
      S.lame.position.set(a.x + 0.19 * c + 0.12 * s, a.y + 1.4, a.z - 0.19 * s + 0.12 * c), S.lame.rotation.set(-PI / 2, A.yaw + PI / 2, 0.1, 'YXZ')
    }
  }, clear() {} })

  const enAir = () => tous.filter((o) => ['crache', 'leve', 'scie'].includes(o.etat)).length
  const places = () => (temps < 8 * PAS_SEUIL ? 2 : 3) - (las > 1 ? 1 : 0)
  const debout = (o) => ['vient', 'attend', 'crache', 'leve', 'scie'].includes(o.etat)
  // Never where somebody already is, and rather where the hero is not.
  function choisit(o) {
    const h = angle(moi)
    let mieux = o.a, note = -1e9
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU - PI + 0.2 * rnd(), loin = abs(tour(a - h))
      let k = 0.9 * min(loin, 2.4) + 0.7 * rnd() - 0.25 * abs(tour(a - angle(o.f.p)))
      for (const q of tous) if (q !== o && q.etat !== 'dehors') for (const c of q === S ? [S.a, S.a + PI] : [q.a]) k -= max(0, 1.05 - abs(tour(a - c))) * 4
      if (o === S) for (const q of tous) if (q !== o && debout(q)) k -= max(0, 1 - abs(tour(a + PI - q.a))) * 4
      // One does not saw with one's back to the trunk of the picture.
      if (o === S) k -= 1.6 * abs(sin(a))
      if (k > note) note = k, mieux = a
    }
    o.a = tour(mieux)
  }
  // Goes to an angle and a distance, by the outside.
  function guide(f, but, pace) {
    const a = angle(f.p), r = d(f.p, POIRIER), ab = angle(but), rb = d(but, POIRIER), da = tour(ab - a)
    if (abs(da) < 0.3 || r > 5) f.but = { x: but.x, z: but.z, yaw: cap(but, POIRIER), pace, stop: 0.09 }
    else { const p = rayon(max(2.5, rb + 0.7), a + clamp(da, -0.6, 0.6)); f.but = { x: p.x, z: p.z, pace, stop: 0.05 } }
    return d(f.p, but) < 0.14
  }
  function entre(o) {
    o.etat = 'vient', (o.t = 0), (o.hes = 0), (o.k = 0)
    o.pace = 3
    if (o !== S && d(o.f.p, POIRIER) < 5) choisit(o)
  }
  function crache(o) {
    o.etat = 'crache', (o.t = 0)
    b.joue(o.f, 'crache', { fade: 0.18, tenir: true })
    if (o.f.shown !== false) t.apres(0.24, () => t.son.toc(0.6 * d(moi, o.f.p) + 6))
  }
  function leve(o) {
    o.etat = 'leve', (o.t = o.k = o.hes = 0), (o.dit = false)
    b.joue(o.f, 'brandit', { fade: 0.14, tenir: true })
  }
  // Between him and the trunk: he hesitates, he is polite.
  const gene = (o) => { const p = rayon(max(0.85, o.r * 0.62), o.a); return d(moi, p) < 0.78 }
  function frappe(o) {
    o.etat = 'frappe', (o.t = 0)
    o.coups++
    b.joue(o.f, 'cogne', { fade: 0.05, au: 0.27, quand: () => { entaille(o.f.p); t.apres(0.22, () => tombePoire(o)) } })
  }
  function assis(o, duree) {
    o.etat = 'assis', (o.t = 0), (o.duree = duree)
    for (const f of o.gens) if (f.etat !== 'terre') b.libre(f), (f.regard = null), b.assied(f)
  }
  function vit(o, dt) {
    const { f } = o
    o.t += dt
    if (o.etat === 'dehors') { if (temps >= o.des * PAS_SEUIL) entre(o); return }
    if (o.etat === 'assis') {
      if (o.t > o.duree) { for (const g of o.gens) b.releve(g); o.etat = 'debout', (o.t = 0) }
      return
    }
    if (o.etat === 'debout') {
      if (o.t > 0.7) { for (const g of o.gens) b.libre(g), (g.etat = 'scene'); choisit(o), entre(o) }
      return
    }
    if (o === S) return sciage(dt)
    const but = rayon(o.r, o.a)
    if (o.etat === 'vient') { if (guide(f, but, o.pace) || o.t > 9) o.etat = 'attend', (o.t = 0) }
    else if (o.etat === 'attend') { f.but = { ...but, yaw: cap(but, POIRIER), pace: 1.4, stop: 0.09 }; if (enAir() < places() && o.t > 0.12) crache(o) }
    else if (o.etat === 'crache') { f.but = null, (f.yaw += tour(cap(f.p, POIRIER) - f.yaw) * min(1, dt * 9)); if (o.t > CRACHE) leve(o) }
    else if (o.etat === 'leve') {
      f.yaw += tour(cap(f.p, POIRIER) - f.yaw) * min(1, dt * 9)
      if (gene(o)) {
        o.hes += dt
        if (!o.dit) { o.dit = true; if (!t.parle) t.crie(nom(o), une('hesite') ? 'Poussez-vous.' : ['Poussez-vous.', 'Vous êtes devant.', 'Encore ?'][floor(rnd() * 3)]) }
        // He has thought about it: a tree has another side.
        if (o.hes > HESITE) b.libre(f), choisit(o), entre(o)
      } else o.k += dt / (LEVE * LENT * (!encore && temps < 3 * PAS_SEUIL ? 1.18 : 1))
      if (o.k >= 1) frappe(o)
    }
  }
  function sciage(dt) {
    const [A, B] = S.gens
    if (S.etat === 'vient') {
      const p = bout(0), q = bout(1), x = guide(A, p, S.pace), y = guide(B, q, S.pace)
      if ((x && y) || S.t > 9) S.etat = 'attend', (S.t = 0)
    } else if (S.etat === 'attend') {
      for (const [k, f] of S.gens.entries()) { const p = bout(k); f.but = { ...p, yaw: cap(p, bout(1 - k)), pace: 1.4, stop: 0.09 } }
      if (S.t > 0.3 && enAir() < places()) {
        S.etat = 'scie', (S.t = S.k = 0), (S.va = 0)
        for (const [k, f] of S.gens.entries()) { const p = bout(k); f.but = null, f.p.set(p.x, f.p.y, p.z), b.pose(f), (f.p.y = f.gy), (f.yaw = cap(p, bout(1 - k))), b.joue(f, 'scie', { fade: 0.2, tenir: true }); if (k) f.t = 12 }
      }
    } else if (S.etat === 'scie') {
      S.k += dt / (SCIE * LENT)
      if ((S.va -= dt) < 0) {
        S.va = 0.575
        const p = cote_(), e = { x: POIRIER.x + 0.3 * p.x, z: POIRIER.z + 0.3 * p.z }
        t.son.gravier?.(d(moi, e) * 0.6, 0.5)
        t.dust.copeaux(e.x, sol(e) + 0.74, e.z, { n: 3, force: 0.9, colour: 0xe2c48a, size: 0.035, life: 0.9 })
      }
      if (S.k >= 1) { S.k = 0, S.coups++; const p = cote_(); entaille({ x: POIRIER.x + p.x, z: POIRIER.z + p.z }), tombePoire(null) }
    }
  }
  const nom = (o) => (o.qui === 'cuisinier' ? 'Un cuisinier' : o.qui.startsWith('soldat') ? 'Un soldat' : ROLES[o.qui === 'scie' ? (S.chutes % 2 ? 'chika' : 'sakubei') : o.qui])
  function vexe(o, texte) { if (texte && !t.parle) t.apres(0.7, () => !t.parle && etape === 'jeu' && t.crie(nom(o), texte)) }
  function pousse() {
    const c = tous.filter((o) => debout(o) && o.gens.some((f) => d(moi, f.p) < PORTEE)).sort((p, q) => min(...p.gens.map((f) => d(moi, f.p))) - min(...q.gens.map((f) => d(moi, f.p))) - (p.etat === 'leve' ? 0.5 : 0) + (q.etat === 'leve' ? 0.5 : 0))[0]
    elan = 0.34
    H.d.joue([[0, POUSSE, 40, 0.9], [0.2, moi.v > 0.6 ? LIBRE : PRET, 14]], { fin: 0.34 })
    t.son.semelle?.(1, 0)
    if (!c) return
    const f = c.gens.slice().sort((p, q) => d(moi, p.p) - d(moi, q.p))[0]
    moi.yaw = cap(moi, f.p)
    c.chutes++
    assis(c, VEXE)
    for (const g of c.gens) t.dust.copeaux(g.p.x, g.p.y + 0.25, g.p.z, { n: 9, force: 1.9, colour: FEUILLES[floor(rnd() * 4)], size: 0.11, life: 1.7 })
    t.son.bois(1, 0.35)
    gel = 0.05
    // Everybody finds it very funny, as long as it is somebody else.
    rit(f.p)
    const qui = c.qui.replace(/\d+$/, '')
    vexe(c, t.pioche('vexe.' + qui, VEXES[qui]))
  }
  function rit(p) { for (const f of F.cercle) if (f.fige <= 0 && f.etat === 'garde' && d(f.p, p) < 9 && rnd() < 0.16) t.apres(0.1 + 0.5 * rnd(), () => f.etat === 'garde' && f.fige <= 0 && etape === 'jeu' && b.joue(f, 'acclame', { fade: 0.25 })) }

  // ---- the wood
  const poires = []
  function entaille(p) {
    const e = L.arbre.entaille(p.x, p.z) ?? { x: POIRIER.x, y: L.H + 0.7, z: POIRIER.z }
    n++
    run.entailles = min(9, n)
    t.dust.copeaux(e.x, e.y, e.z, { n: 15, force: 2.7, colour: 0xe2c48a, size: 0.065, life: 1.2 })
    for (const c of FEUILLES) t.dust.copeaux(POIRIER.x + 1.5 * (rnd() - 0.5), L.H + 3, POIRIER.z + 1.5 * (rnd() - 0.5), { n: 4, force: 0.7, colour: c, size: 0.1, life: 2.8 })
    t.son.bois(0.5 * d(moi, p), 1.1), t.son.craque?.(0.12 + 0.03 * n, 2)
    t.secoue(0.16)
    t.ui.etat.choc = 0.35
    if (n >= PERDU && etape === 'jeu') perd()
  }
  // A hard one, on the head of whoever struck.
  function tombePoire(o) {
    if (etape !== 'jeu') return
    const but = o ? o.f.p : rayon(0.9 + 0.7 * rnd(), rnd() * TAU), f = L.arbre.fruits[floor(rnd() * L.arbre.fruits.length)], g = pose(t, poire, { x: 0, y: -50, z: 0 }), haut = o ? 1.62 * (o.f.scale ?? 1) : 0.03
    const q = { x: but.x + 0.25 * (rnd() - 0.5), y: max(L.H + 2.3, L.arbre.y + (f?.y ?? 1.3) + 0.9), z: but.z + 0.25 * (rnd() - 0.5), v: 0, vx: 0, vz: 0, a: 0, touche: false }
    const p = { update(dt) {
      if (q.pose) return
      q.v -= 9.8 * dt, (q.y += q.v * dt), (q.x += q.vx * dt), (q.z += q.vz * dt), (q.a += dt * 7)
      const s = sol(q)
      if (!q.touche && q.y < s + haut) {
        q.touche = true, (q.v = 1.7), (q.vx = 0.9 * sin(q.x * 9)), (q.vz = 0.9 * cos(q.z * 9))
        if (o) { t.son.toc(0.4 * d(moi, but)); if (o.etat === 'frappe') assis(o, POIRE), vexe(o, !t.parle && une('tete.' + o.qui) ? TETES[o.qui.replace(/\d+$/, '')] : null) }
      } else if (q.touche && q.y < s + 0.03) q.v < -1 ? ((q.v *= -0.3), (q.vx *= 0.5), (q.vz *= 0.5)) : ((q.pose = true), (q.y = s + 0.03))
      g.position.set(q.x, q.y, q.z), g.rotation.set(q.a, q.a * 0.7, 0)
    }, clear() {} }
    t.props.add(p)
    poires.push({ g, p })
    if (poires.length > 9) { const v = poires.shift(); t.props.delete(v.p), v.g.retire() }
  }

  // ---- what comes up behind them
  const CHEMIN = [[63.6, 498.6], [65.6, 502.6], [66.1, 505.6], [65.6, 508.2], [66.4, 511], [68.6, 513.4], [73, 515]]
  const oiseau = { g: null, i: 0, x: CHEMIN[0][0], z: CHEMIN[0][1], yaw: PI, a: 0, dit: 3 }
  function marcheCanard(dt) {
    const c = oiseau, q = CHEMIN[c.i + 1]
    if (!c.g) c.g = pose(t, canard, { x: c.x, z: c.z }), t.son.canard?.(d(c, moi), 0.7)
    if (!q) return
    const x = q[0] - c.x, z = q[1] - c.z, l = hypot(x, z), v = 0.52
    if (l < 0.12) return c.i++
    c.x += (x / l) * v * dt, (c.z += (z / l) * v * dt), (c.yaw += tour(atan2(-x, -z) - c.yaw) * min(1, dt * 3)), (c.a += dt * 9.5)
    c.g.position.set(c.x, sol(c) + 0.085 + 0.012 * abs(sin(c.a)), c.z)
    c.g.rotation.set(0.05, c.yaw + 0.09 * sin(c.a), 0.13 * sin(c.a), 'YXZ')
    if (c.g.tete) c.g.tete.rotation.set(0.1 * sin(c.a * 2), 0.35 * sin(c.a * 0.13), 0)
    if ((c.dit -= dt) < 0) c.dit = 7 + 5 * rnd(), t.son.canard?.(d(c, moi), 0.45)
  }

  // Oren, the dame, and the oar between them: they go through a war as one goes
  // through a market.
  const fuite = { oren: null, dame: null, oar: null, tambour: null }
  function passe(points, { retard = 0.75 } = {}) {
    const p = points.map(([x, z]) => ({ x, z }))
    ote()
    const o = (fuite.oren = compagnon(t, ROLES.oren, p[0].x, p[0].z, cap(p[0], p[1]))), a = { ...p[0] }
    o.route = p.slice(1)
    fuite.tambour = pose(t, caisse, { x: o.x, y: -50, z: o.z })
    fuite.sangle = tenu(t, () => ({ x: o.x, y: o.y, z: o.z, yaw: o.cap ?? o.yaw }), fuite.tambour, { h: 1.0, f: 0.3, tx: 0.2 })
    t.apres(retard, () => {
      if (!fuite.oren) return
      const w = (fuite.dame = compagnon(t, ROLES.dame, a.x, a.z, cap(p[0], p[1])))
      w.route = p.slice(1)
      fuite.oar = pose(t, rame, { x: a.x, y: -50, z: a.z })
      fuite.tenue = tenu(t, () => ({ x: w.x, y: w.y, z: w.z, yaw: w.cap ?? 0 }), fuite.oar, { d: 0.05, h: 2.02, f: -0.15, ty: PI / 2 })
    })
  }
  function ote() {
    for (const k of ['oren', 'dame']) if (fuite[k]) t.props.delete(fuite[k]), fuite[k].clear(), (fuite[k] = null)
    for (const k of ['tenue', 'sangle']) fuite[k]?.lache?.(), (fuite[k] = null)
    for (const k of ['oar', 'tambour']) fuite[k]?.retire(), (fuite[k] = null)
  }
  function courent() {
    for (const k of ['oren', 'dame']) {
      const w = fuite[k]
      if (!w || w.but) continue
      const q = w.route?.shift()
      if (q) w.va(q.x, q.z, k === 'oren' ? 4.1 : 3.9)
      else if (k === 'dame' || !fuite.dame) return ote()
    }
    // The front rank opens: it has seen her with that oar before.
    const w = fuite.oren
    if (w) for (const f of F.cercle) { const l = d(f.p, w); if (l < 1.1) f.p.x += ((f.p.x - w.x) / (l || 1)) * 0.07, (f.p.z += ((f.p.z - w.z) / (l || 1)) * 0.07) }
  }

  // ---- the count
  const AGENDA = [
    [25.4, () => une('compte') && t.dis([[ROLES.tomezo, 'Elle compte quoi, la dame ?'], [ROLES.chika, 'Les coups.'], [ROLES.sakubei, 'Alors on en est à quatre.']])],
    [26, () => { oiseau.va = true }],
    [34.2, () => une('scie') && t.dis([[ROLES.sakubei, 'Pousse !'], [ROLES.chika, 'C’est toi qui pousses !'], [ROLES.sakubei, 'Avec une scie, il y en a toujours un qui tire !']])],
    [43.2, () => une('osan') && t.crie(ROLES.osan, 'Je taille, seulement.')],
    [46.9, () => une('osan2') && t.dis([[ROLES.osan, 'Cette branche-là, déjà, on se demande.']])],
    [50.6, () => passe([[73.5, 508.6], [67.6, 506.4], [63.4, 505.2], [58.4, 505.6], [55.4, 508.4], [52, 512]])],
    [51.1, () => une('dame') && t.dis([[ROLES.dame, 'Tu me donnes mal à la tête depuis cinq heures !'], [ROLES.oren, 'Pardon ! C’est mon travail !']])],
    [60, () => { const p = rayon(2.6, angle(moi)); passe([[53, 511.4], [57.4, 512.6], [p.x - 0.8, p.z], [p.x + 1.4, p.z + 0.3], [67.4, 513.6], [73, 515.6]], { retard: 0.55 }) }],
    [60.7, () => une('manteau') && t.crie('hero', 'Oren ! Ton m…')],
    [61.8, () => { if (!fuite.dame) return; une('rame') && t.crie(ROLES.dame, 'Baisse-toi !'); plonge() }],
    [65.7, () => une('okatsu') && t.crie(ROLES.okatsu, 'Ne me regardez pas comme ça. C’est tout ce qu’il restait.')],
  ].filter(([a]) => a >= temps - 0.7)
  function plonge() { baisse = 0.85, (moi.vx = moi.vz = 0), H.d.joue([[0, BAISSE, 30, 0.9], [0.66, PRET, 13]], { fin: 0.95 }); t.son.volee?.(0.4) }
  function parleK(texte) { K.entend?.('Kaede', texte), K.joue([[0, POINTE, 20], [0.55, COMPTE, 8]], { fin: 1 }) }
  // The word is alone on the screen, and the whole field holds its breath.
  function compte(i) {
    dit = i
    t.ui.etat.prenom = { text: NOMBRES[i], reste: 1.7 }
    silence = 0.4
    parleK(NOMBRES[i])
    K.vise = SEUILS[min(10, i)]
    if ((i === 5 && une('cinq')) || (i === 7 && une('sept'))) t.crie('kaede', NOMBRES[i] + '.')
    if (i === 8) for (const f of dernier) t.apres(2.2 * rnd(), () => f.etat === 'garde' && ((f.tenue = 'pietine'), b.libre(f)))
    if (i === 9 && fait(ctx, 'vallee.veille') === 'eau') H.d.regarde({ x: 60, y: L.H - 1.6, z: 496 }), t.apres(1, () => H.d.regarde(null))
  }
  let silence = 0, pas = -1, cri = 2, ambiance = 0.6
  function bruit(dt) {
    // Ten players, one less at each number; at ten there is the voice, and a lap.
    const q = floor(temps / (PAS_SEUIL / 16))
    if (q !== pas) pas = q, dit < 10 && etape !== 'penche' && t.son.ensemble?.(q, 10 - dit, 0.5 * (silence > 0 ? 0.4 : 1))
    if (dit < 6 && (cri -= dt) < 0) cri = 0.5 + 0.9 * rnd(), t.son.grillon?.(5 + 12 * rnd(), 1)
    silence = max(0, silence - dt)
    ambiance = 0.62 - 0.02 * dit
    t.foule(silence > 0 ? 0 : ambiance)
    t.son.nappe?.(clamp((dit - 2) / 9) * 0.34, 0.25 + 0.05 * dit)
  }

  // ---- the picture: a high window, to the south, that does not move
  const OEIL = { from: { ...OEIL_GARDE.from, y: L.H + OEIL_GARDE.from.y }, to: { ...OEIL_GARDE.to, y: L.H + OEIL_GARDE.to.y } }
  const vue = { x: 0, k: 0 }
  function oeil(dt) {
    vue.x += (clamp((moi.x - POIRIER.x) * 0.1, -0.5, 0.5) - vue.x) * (1 - exp(-dt * 2))
    return { from: { x: OEIL.from.x + 0.06 * sin(age * 0.31), y: OEIL.from.y + 0.03 * sin(age * 0.47), z: OEIL.from.z }, to: { x: OEIL.to.x + vue.x, y: OEIL.to.y, z: OEIL.to.z }, fov: 50 }
  }
  function perd() {
    etape = 'penche', (age = 0)
    eteint()
    ote()
    L.arbre.penche(1), t.son.craque?.(0.8), t.secoue(0.4)
    K.vise = { x: 63.6, z: 514 }
    K.tient(PENCHEE, { vite: 7 })
    t.apres(0.9, () => { K.entend?.('Kaede', 'Je redescends à quatre. Ne me faites pas recompter trois fois.'), t.crie('kaede', 'Je redescends à quatre. Ne me faites pas recompter trois fois.') })
  }
  function jeu(dt, time, input) {
    const vif = gel > 0 ? 0.05 : 1, D = dt * vif
    gel = max(0, gel - dt)
    temps = min(FIN + 0.01, temps + D)
    elan -= dt, (baisse -= dt)
    L.eau.a(temps)
    court(D, input)
    if (input.pressed && elan <= 0 && baisse <= 0) pousse()
    for (const q of fonds) q.but = 0
    let nb = 0
    for (const o of tous) {
      vit(o, D)
      const on = o.etat === 'leve' || o.etat === 'scie'
      o.sign.force += ((on ? 1 : 0) - o.sign.force) * min(1, dt * 12)
      o.sign.value = on ? clamp(o.k) : 0
      if (on) {
        const p = o === S ? { x: POIRIER.x + 0.7 * cote_().x, z: POIRIER.z + 0.7 * cote_().z } : o.f.p, q = fonds[nb++]
        o.sign.move(p.x, p.z)
        if (q) (q.but = 1), q.piste.move(p.x, p.z), q.lueur.move(p.x, p.z)
      }
      if (etape !== 'jeu') return { hold: true, view: oeil(dt) }
    }
    for (const q of fonds) { const k = min(1, dt * 12); q.piste.force += (0.4 * q.but - q.piste.force) * k, (q.lueur.force += (0.5 * q.but - q.lueur.force) * k) }
    while (AGENDA.length && temps >= AGENDA[0][0]) AGENDA.shift()[1]()
    if (oiseau.va) marcheCanard(dt)
    courent()
    if (floor(temps / PAS_SEUIL) > dit) { const i = floor(temps / PAS_SEUIL); i < 11 ? compte(i) : onze() }
    const pres = tous.some((o) => (o.etat === 'leve' || o.etat === 'scie') && o.gens.some((f) => d(moi, f.p) < PORTEE))
    t.ui.etat.touche = pres && tous.reduce((s, o) => s + o.chutes, 0) < 5 ? { text: 'Pousse-le', garde: true } : null
    return { hold: true, view: oeil(dt), meter: clamp(n / PERDU), text: dit < 3 ? 'Un bras se lève : cours jusqu’à lui et pousse-le.' : dit < 5 ? 'La scie coupe toute seule. Assieds-en un, l’autre suivra.' : 'Plusieurs bras levés ? Va d’abord au cercle le plus plein.' }
  }

  // ---- « Un. »
  function filmUn() {
    etape = 'film'
    const h = { x: 62.05, z: 511.05 }, p = { x: 62.35, z: 512.75 }
    met(h.x, h.z, cap(h, p)), H.d.tient(DEBOUT, { sec: true }), (H.d.marche = false)
    T.f.p.set(p.x, 0, p.z), b.pose(T.f), (T.f.p.y = T.f.gy), (T.f.yaw = cap(p, h)), (T.f.but = null), (T.a = angle(p))
    T.f.shown = false
    const to = compagnon(t, ROLES.tomezo, p.x, p.z, cap(p, h)), g = pose(t, hache, { x: 0, y: -50, z: 0 })
    // The axe waits on its head, like somebody who has all the time in the world.
    const appuie = tenu(t, () => ({ x: to.x, y: to.y, z: to.z, yaw: to.cap ?? to.yaw }), g, { d: 0.36, h: 0.69, f: 0.12, tx: PI, tz: 0.06 })
    const autres = [T.f]
    t.plan([
      { de: [60.9, 2.35, 505.6], vers: [62, 1.9, 510], de2: [61, 2.25, 505.9], fov: 40, s: 4.4, quand: [[0, () => { ecarte(t, { x: 60.9, z: 505.6 }, POIRIER, 1.3, autres), (K.vise = { x: 61, z: 500 }) }], [1, () => { temps = PAS_SEUIL, L.eau.a(temps), compte(1) }]], dit: [[1, 'kaede', 'Un.']] },
      { de: [64.9, 1.5, 511.5], vers: [62.1, 1.25, 511.9], de2: [64.7, 1.5, 511.5], fov: 40, s: 7.6, quand: [[0, () => { ecarte(t, { x: 64.9, z: 511.5 }, { x: 61, z: 512 }, 1.4, autres), (K.vise = SEUILS[1]) }]], dit: [[0.4, ROLES.tomezo, 'Poussez-vous.'], [2, 'hero', 'Non.'], [3.3, ROLES.tomezo, 'Vous êtes devant l’arbre.'], [5.6, 'hero', 'Oui.']] },
      { de: [61.2, 1.62, 511.05], vers: [62.35, 1.42, 512.75], de2: [61.25, 1.6, 511.1], fov: 36, s: 2.8, quand: [[0, () => ecarte(t, { x: 61.2, z: 511 }, { x: 63.6, z: 515 }, 1.3, autres)]], dit: [[0.4, ROLES.tomezo, 'Ça ne m’aide pas.']] },
    ], () => {
      t.props.delete(to), to.clear(), appuie.lache?.(), g.retire()
      T.f.shown = true
      commence()
    })
  }
  function commence() {
    etape = 'jeu', (H.d.marche = true)
    H.d.tient(PRET, { vite: 14 })
    if (!encore) temps = PAS_SEUIL, dit = 1, T.etat = 'attend', (T.t = 0)
    // After four, those who were already there are there again, in the leaves.
    else { met(62, 512.6, 0); T.etat = 'dehors', (T.des = 4.15), (S.des = 4.5) }
    ambiance = 0.6
  }

  // ---- « Onze. »
  function fige() {
    for (const o of tous) for (const f of o.gens) {
      if (o.etat === 'dehors') continue
      if (f.etat === 'terre') f.etat = 'scene'
      f.but = null
      if (o !== S && o.etat !== 'leve') {
        const p = rayon(o.r + 0.05, o.a)
        f.p.set(p.x, f.p.y, p.z), b.pose(f), (f.p.y = f.gy), (f.yaw = cap(p, POIRIER))
      }
      f.yaw = cap(f.p, POIRIER)
      if (o !== S) b.joue(f, 'brandit', { fade: 0.1, tenir: true, vite: 3 })
      f.etat = 'scene'
    }
  }
  function onze() {
    etape = 'onze', (dit = 11)
    ote()
    t.ui.etat.touche = null
    eteint()
    K.vise = { x: 60, z: 513 }
    fige()
    b.tempo = 0.1
    t.foule(0)
    run.entailles = min(9, n)
    filmOnze()
  }
  function filmOnze() {
    const eux = tous.flatMap((o) => o.gens), h = { x: 61.1, z: 512.3 }
    met(h.x, h.z, cap(h, { x: 61, z: 516 })), H.d.tient(DEBOUT, { sec: true }), (H.d.marche = false)
    // Their own faces for the last lines of the evening.
    const rangee = [], qui = {}
    let onde = null, front = -60, lent = 0
    const tourneOuest = () => { for (const f of [...F.cercle, ...F.civils]) if (f.etat === 'garde') t.apres(0.5 + 1.1 * rnd() + 0.05 * abs(f.p.x - 58), () => { f.regard = { x: f.p.x - 30, z: f.p.z - 22 }, (f.tenue = null), b.libre(f) }) }
    const cor3 = () => { for (let k = 0; k < 3; k++) t.apres([0.7, 2.6, 4.7][k], () => t.son.cor(147, 1.1, 0.42)) }
    const vague = () => {
      if (onde) return
      onde = L.eau = laVallee(t, { front, rue: L.eau, trouble: 0.9 })
      for (const f of BORDS) f.sec = true
    }
    const O = { x: 63.5, z: 505.3 }, W = { x: 64.35, z: 504.2 }
    let bois = null, flot = null
    t.props.add({ update(dt) {
      if (onde && lent) { front += dt * lent; onde.vague(front) }
      if (flot && vu) {
        // Flat, turning, on the face of the wave: nobody has looked behind yet.
        flot.a += dt * lent
        const q = -9 * front - 1.4, x = POIRIER.x - 0.6 * q + 0.8 * 2.2, z = POIRIER.z - 0.8 * q - 0.6 * 2.2
        bois.position.set(x, max(t.sol(x, z) + 0.2, (t.b.eau?.surface(x, z) ?? 0) + 0.12), z)
        bois.rotation.set(0.34, 0.9 + 1.1 * flot.a, 0.16, 'YXZ')
      }
    }, clear() {} })
    const shots = [
      { de: [60, 1.7, 514], vers: [61.8, 2.05, 510.3], de2: [60.1, 1.7, 513.8], fov: 46, s: 3, quand: [
        [0, () => { vide(t, { x: 60, z: 514 }, 1.6, eux), ecarte(t, { x: 60, z: 514 }, POIRIER, 0.9, eux) }],
        [0.4, () => { t.ui.etat.prenom = { text: 'Onze', reste: 2 }, parleK('Onze.') }], [1.5, () => H.d.regarde({ x: 62, y: L.arbre.fourche.y + 1.5, z: 510 })], [1.7, () => { moi.yaw = cap(moi, POIRIER) }],
      ], dit: [[0.4, 'kaede', 'Onze.']] },
      { de: [62.25, 1.85, 510.75], vers: [61.1, 1.5, 512.3], de2: [62.2, 1.85, 510.85], fov: 40, s: 2.3, quand: [[0, () => ecarte(t, { x: 62.25, z: 510.75 }, { x: 60.4, z: 513.6 }, 0.8)]], dit: [[0.4, 'hero', 'Onze quoi ?']] },
      { de: [60.6, 2.5, 512.9], vers: [62, 2.45, 510], de2: [60.75, 2.5, 512.6], fov: 34, s: 4.2, quand: [[0, vague], [0.4, () => parleK('Onze marches. Il n’y en a pas d’autre.')]], dit: [[0.4, 'kaede', 'Onze marches. Il n’y en a pas d’autre.']] },
      { de: [58.6, 2.6, 513.4], vers: [60.6, -1.2, 498], de2: [58.8, 3.2, 512], vers2: [60.8, -0.9, 497], fov: 50, s: 4.4, quand: [
        [0, () => { b.tempo = 0.35, cor3(), H.d.regarde(null), ecarte(t, { x: 58.6, z: 513.4 }, { x: 60.6, z: 503 }, 1.2), (moi.yaw = cap(moi, { x: 60, z: 498 })) }],
      ] },
      // The third one: he is the only one here who knows what three of them mean.
      { de: [52.9, 1.5, 505.7], vers: [54.6, 1.42, 507.4], de2: [53.1, 1.5, 505.9], fov: 34, s: 3, quand: [[0, () => {
        const f = N.yahei
        f.shown = false, (qui.yahei = compagnon(t, ROLES.yahei, f.p.x, f.p.z, cap(f.p, { x: 57, z: 498 })))
        ecarte(t, { x: 52.9, z: 505.7 }, f.p, 0.9), vide(t, f.p, 1.2, [f])
      }]], dit: [[1.2, ROLES.yahei, 'Ah.']] },
      ...(fait(ctx, 'vallee.veille') === 'avant' ? [{ de: [SEUILS[6].x + 1.6, 1.4, SEUILS[6].z + 2.4], vers: [SEUILS[6].x, 0.1, SEUILS[6].z], fov: 34, s: 1.1, quand: [[0, () => vide(t, { x: SEUILS[6].x + 1, z: SEUILS[6].z + 1.4 }, 2.4)]] }] : []),
      { de: [60.6, 1.55, 512.9], vers: [60.9, 1.35, 517.6], de2: [66, 1.55, 513.1], vers2: [65.6, 1.35, 517.8], fov: 44, s: 8.4, dur: true, quand: [
        [0, () => { b.tempo = 1, qui.yahei && (t.props.delete(qui.yahei), qui.yahei.clear(), (qui.yahei = null)), (N.yahei.shown = true), aligne(rangee, qui, eux), tourneOuest(), t.son.crue?.(9, 0.8), t.foule(0.02) }],
      ], dit: [[1.2, 'Un soldat', 'C’est la rivière.'], [3.6, ROLES.magoichi, 'C’est à vous, ça.'], [6, ROLES.okatsu, 'Finalement, gardez-la.']] },
      { de: [44, 14, 506], vers: [30, 1, 476], de2: [45.5, 12.6, 507], vers2: [38, 1, 486], fov: 52, s: 6.6, dur: true, quand: [[0, () => { vague(), (front = -12.4), (lent = 1), t.son.crue?.(8, 1.2), t.secoue(0.2) }]] },
      { de: [66.3, 1.3, 507.5], vers: [63.9, 1.3, 504.9], de2: [66.15, 1.3, 507.4], fov: 35, s: 5, dur: true, quand: [[0, () => {
        vague(), (front = -3.2), (lent = 0.2), (b.tempo = 0.2)
        vide(t, O, 3.4), ecarte(t, { x: 66.3, z: 507.5 }, { x: 52, z: 495 }, 3)
        for (const q of Object.values(qui)) q && (t.props.delete(q), q.clear())
        const o = (fuite.oren = double(t, ROLES.oren, O.x, O.z, cap(O, { x: 65.9, z: 506.4 }))), w = (fuite.dame = double(t, ROLES.dame, W.x, W.z, cap(W, { x: 63.7, z: 505.6 })))
        o.tient(SERRE, { sec: true }), (o.humeur = 'peur'), w.tient(LEVEE, { sec: true }), (w.humeur = 'colère')
        fuite.oar = pose(t, rame, { x: W.x, y: -50, z: W.z }), (fuite.tenue = deuxMains(t, w, fuite.oar, { prise: 0.95 }))
        fuite.tambour = pose(t, caisse, { x: O.x, y: -50, z: O.z }), (fuite.sangle = tenu(t, () => ({ x: o.x, y: o.y, z: o.z, yaw: o.yaw }), fuite.tambour, { h: 0.86, f: 0.37, tx: 0.42 }))
        if (vu) bois = pose(t, porte, { x: 40, y: -50, z: 480 }, { seed: 4, teinte: 0x7f5a3c })
        flot = { a: 0 }
      }]] },
      { de: [58.4, 1.15, 505.6], vers: [61.5, 1.3, 509.3], de2: [58.9, 1.2, 506.2], fov: 40, s: 4, dur: true, quand: [[0, () => {
        ote(), (flot = null), bois?.retire(), (front = -3.4), (lent = 0.25)
        const p = { x: 61.45, z: 509.25 }
        met(p.x, p.z, cap(p, { x: 52, z: 496 })), H.d.tient(ADOSSE, { sec: true })
        ecarte(t, { x: 58.4, z: 505.6 }, p, 1.3)
      }]] },
    ]
    t.plan(shots, () => { fini = true })
  }
  // The first rank to the south, face to us; two of them have their own face.
  function aligne(rangee, qui, eux) {
    vide(t, { x: 63.3, z: 513.4 }, 3.3, eux)
    for (const f of eux) f.shown = false
    const rang = F.cercle.filter((f) => f.p.z > 514 && abs(f.p.x - 63.5) < 7 && f.anneau < 2).sort((p, q) => p.p.x - q.p.x)
    rang.forEach((f, i) => {
      const x = 58.4 + (11.6 * i) / max(1, rang.length - 1), z = 517.2 + 0.05 * (x - 60) ** 2 * 0.4 + (i % 2 ? 0.75 : 0)
      f.p.set(x, 0, z), b.pose(f), (f.p.y = f.gy), (f.yaw = cap(f.p, POIRIER)), (f.but = null), b.libre(f)
      rangee.push(f)
    })
    for (const [k, x, z] of [['magoichi', 62.4, 516.5], ['okatsu', 64.4, 516.4]]) {
      for (const f of rang) if (d(f.p, { x, z }) < 0.8) f.p.x += f.p.x < x ? -0.5 : 0.5, b.pose(f), (f.p.y = f.gy)
      const q = (qui[k] = compagnon(t, ROLES[k], x, z, cap({ x, z }, POIRIER)))
      t.apres(1.1 + rnd(), () => q.regarde({ x: x - 9, z: z - 7 }))
    }
  }

  if (encore) commence()
  else filmUn()
  let sortie = {}
  function etape_(dt, time, input) {
    age += dt
    garde = sortie.view ?? garde
    if (fini) return { done: true, hold: true, view: garde }
    bruit(dt)
    if (t.film) return enchaine()
    if (etape === 'jeu') return jeu(dt, time, input)
    if (etape === 'penche') return age > 4.6 ? { hold: true, failed: 'Je redescends à quatre. Ne me faites pas recompter trois fois.' } : { hold: true, meter: 1, view: { from: { x: 64.1 - 0.12 * age, y: L.H + 1.55, z: 513.9 - 0.14 * age }, to: { x: 62, y: L.arbre.fourche.y + 1.15, z: 510 }, fov: 44 } }
    return { hold: true, view: garde }
  }
  return {
    get etat() {
      return { jeu: 'poirier', etape, temps, n, dit, assauts: tous.flatMap((o) => (o.etat === 'dehors' ? [] : o.gens.map((f) => ({ x: f.p.x, z: f.p.z, reste: o.etat === 'scie' ? SCIE * LENT * (1 - o.k) : o.etat === 'leve' ? LEVE * LENT * (1 - o.k) : o.etat === 'crache' ? LEVE + CRACHE - o.t : 6, assis: !debout(o), qui: o.qui })))) }
    },
    update: (dt, time, input) => (sortie = etape_(dt, time, input)),
    watch() {},
    clear() { H.lache() },
  }
})
