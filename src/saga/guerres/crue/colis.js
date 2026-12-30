import { Matrix4, Quaternion, Vector3 } from 'three'
import { clamp } from '../../../geo.js'
import { PARURES } from '../armee/attirail.js'
import { OS, corps } from '../armee/corps.js'
import { acte } from '../theatre.js'
import { compagnon } from '../compagnon.js'
import { DEBOUT, double, pose as pose_ } from '../double.js'
import { cadre, ecarte, vide } from './cadres.js'
import { cle, couverture, dent, facture, lunettes, moule, parapluie, savon } from './contenus.js'
import { faisceau } from './faisceau.js'
import { COLIS, TENEZ, heros } from './heros.js'
import { brique, chaussette, chaussettes, colis, lampe, paquetJihei, poire, pose, sachet, scie } from './objets.js'
import { NORD, POIRIER, ROLES, SUD, fait, horsTronc, monte, soldat, tenu } from './lieu.js'
import { NOMMES } from './gens.js'

// 2. « De main en main ». Sixty people hit each other around a pear tree, and
// the relay has its round to finish. Nobody hits somebody who holds a parcel:
// so each parcel calms two people, and each person served, a whole circle.
const { min, max, hypot, abs, PI, atan2, sin, cos, sign, floor } = Math
const TAU = 2 * PI, EST = -PI / 2, OUEST = PI / 2
const d = (a, b) => hypot(a.x - b.x, a.z - b.z)
const cap = (de, vers) => atan2(de.x - vers.x, de.z - vers.z)
const ecartCap = (a, b) => abs(atan2(sin(a - b), cos(a - b)))
// The heat stands still while somebody opens a parcel: it climbs faster the rest
// of the time than on paper, so that six pairs make the difference all the same.
const DEPART = 40, REPRISE = 60, MONTE = 1, PAIRE = 4.5, LIVRE = 8
const PERIODE = 2.4, LEVE = 0.9, LECTURE = 1.6, SAUT = 0.28, MAINS = 4, DISQUE = 3
// Where Sakubei sat down, with room for somebody behind him.
const DOS_A_DOS = { x: 57.05, z: 510.4 }
// The place of the scene has a big trunk right behind the hero: from here one
// sees Kaede, her lamp and the man it falls on.
const DEBUT = { x: 65, z: 513.2 }

// The round, in the order of the bag. Whoever runs straight from one to the next
// does not run into the big trunk (70.6, 510): one climbs trunks, at that speed.
const TOURNEE = [
  { qui: 'sakubei', x: 57.6, z: 510.4, forme: ['mou', 'Sakubei', 'deuxième rang', 3], appel: 'Sakubei. Deuxième rang, sans chapeau. Des chaussettes.' },
  { qui: 'chika', x: 69.2, z: 519.2, forme: ['mou', 'Chika', 'au couvercle', 8], appel: 'Chika. Elle tape avec un couvercle. Chaussettes aussi. Même taille, même magasin.' },
  { qui: 'osan', x: 73.6, z: 504.4, forme: 'sachet', appel: 'Osan, rue du Four. Graines de radis. Elle va dire que ce n’est pas la bonne variété.' },
  { qui: 'tomezo', x: 50.8, z: 514.2, forme: ['boite', 'Tomezo', 'lunettes, fragile', 5], appel: 'Tomezo. Des lunettes.' },
  { qui: 'jihei', x: 61.8, z: 521.4, forme: 'jihei', appel: 'Jihei, le veilleur. De sa sœur.' },
  { qui: 'okatsu', x: 56.2, z: 501.4, forme: ['mou', 'Okatsu', 'teinturerie', 13], appel: 'Okatsu, la teinturière. Une facture. Je suis désolée.' },
  { qui: 'magoichi', x: 75.6, z: 515.8, forme: ['boite', 'Magoichi', 'urgent', 21], appel: 'Le grand, avec la brique dans la poche. Un savon. Il a écrit « urgent ».' },
  { qui: 'dame', x: 68.8, z: 500.6, forme: ['mou', 'La dame', 'au vieux gué', 34], appel: 'La dame à la rame. Elle n’a jamais voulu donner son nom.' },
  { qui: null, forme: ['boite', 'À celui', 'd’en face', 55], appel: 'Celui-là n’a pas de nom. « À celui d’en face. »' },
]
// The second evening, the bag of Kaede is not the same. Two parcels never change.
const AUTRES = {
  okatsu: [
    { make: parapluie, appel: 'Okatsu, la teinturière. Un parapluie. Elle l’a commandé pendant la sécheresse.', dit: 'On ne sait jamais.' },
    { make: cle, appel: 'Okatsu, la teinturière. Une clé. Il n’y a pas la serrure.', dit: 'J’ai la serrure.' },
  ],
  magoichi: [
    { make: moule, appel: 'Le grand, avec la brique dans la poche. Un moule à gâteau.', dit: 'C’est la bonne taille.' },
    { make: dent, appel: 'Le grand, avec la brique dans la poche. Une dent de lait. Il n’y a pas d’expéditeur.', dit: '… Merci.' },
  ],
}
const NOMS = { sakubei: 'Sakubei', chika: 'Chika', osan: 'Osan', tomezo: 'Tomezo', jihei: 'Jihei', okatsu: 'Okatsu', magoichi: 'Magoichi', dame: 'La dame à la rame' }
// Two enemies and a label, once each. 'a' took it, 'b' still had his arm up.
// The very first pair has a film of its own, `premiere`.
const LECTURES = [
  [['a', 'Et ma lance ?'], ['b', 'Posez-la. Je vous la garde.']],
  [['a', 'Je n’arrive pas à lire.'], ['b', 'C’est écrit en courant.'], ['kaede', 'J’ai entendu.']],
  [['b', 'Vous avez les mains sales.'], ['a', 'Vous aussi.'], ['b', 'Alors par les coins.']],
  [['a', 'Ce n’est pas pour moi.'], ['b', 'Moi non plus. On ne m’écrit jamais.'], ['a', 'Donnez-moi votre nom.']],
  [['b', 'Doucement. J’ai entendu craquer.'], ['a', 'C’est mon genou.']],
  [['a', 'On en était où ?'], ['b', 'Je ne sais plus. Asseyez-vous, ça va revenir.']],
  [['a', 'Et si c’était pour nous ?'], ['b', 'Ça se saurait.']],
]
const CHEMIN = [['Un soldat brique', 'Attention, dessus.'], ['Un soldat indigo', 'À vous.'], ['Un soldat brique', 'Pas par là, c’est plus long !'], ['Un soldat indigo', 'Si on passait par chez nous, aussi !']]

// Kaede in her fork: a lamp in one hand, a branch or a parcel in the other.
const VEILLE = pose_(DEBOUT, {
  hanches: [0, 0.03, 0, -0.04, -0.05, 0], torse: [-0.1, 0.04, 0], tete: [-0.12, 0, 0],
  d: [0.25, 0.36, -0.44, 0.9, -0.7, 0.2, -0.2, 0.25, 1], g: [-0.36, 0.42, -0.12, -0.8, -0.6, 0.2, 0, 0.2, 0.9], pg: [-0.13, 0, -0.03, 0.2, 0], pd: [0.13, 0, 0.03, -0.2, 0],
})
const PRESENTE = pose_(VEILLE, { torse: [-0.22, -0.12, 0], tete: [-0.2, 0.1, 0], g: [-0.16, 0.2, -0.5, -0.8, -0.8, 0.1, 0, -0.3, 0.6] })
const LACHE = pose_(PRESENTE, { torse: [-0.3, -0.14, 0], g: [-0.17, 0.06, -0.55, -0.8, -0.6, 0.1, 0, -0.5, 0] })
const FERME = pose_(VEILLE, { torse: [0.02, 0, 0], tete: [0.04, 0, 0], d: [0.26, -0.02, -0.12, 0.8, -0.4, 0.5, 0, 0.1, 1], g: [-0.12, 0.05, -0.27, -0.9, -0.4, 0.4, 0, 0.3, 0.8] })

export default acte({ sur: 'Autour du poirier · le ciel rosit', nom: 'De main en main', heure: 1, gens: NOMMES }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard, vu = t.vu, rejeu = fait(ctx, 'guerre.crue')
  const L = monte(t, 'colis'), { foule: F, amis } = L, N = F.nommes, H = heros(t), bas = chaussettes(t, 48), M = new Matrix4(), V = new Vector3(), Q = new Quaternion(), S = new Vector3()
  if (rejeu) run.tirage ??= 1 + floor(Math.random() * 9000)
  const autre = (qui, k) => (rejeu ? AUTRES[qui][floor(run.tirage / k) % 2] : null), sac = TOURNEE.map((c) => ({ ...c, ...(c.qui === 'okatsu' ? autre('okatsu', 1) : c.qui === 'magoichi' ? autre('magoichi', 2) : null) }))
  // A bone of somebody in the crowd, in world metres.
  const os = (f, nom, l = [0, 0, 0], tour = null) => {
    if (!vu) return V.set(f.p.x - 0.3 * sin(f.yaw), f.p.y + 1, f.p.z - 0.3 * cos(f.yaw))
    const i = OS.indexOf(nom)
    t.army.bone(f, i, M).multiply(corps(f.body).rest[i])
    if (tour) M.decompose(S, tour, S)
    return V.set(...l).applyMatrix4(M)
  }
  const mains = (f) => { const a = os(f, 'mainG'), x = a.x, y = a.y, z = a.z, c = os(f, 'mainD'); return { x: (x + c.x) / 2, y: (y + c.y) / 2, z: (z + c.z) / 2 } }
  const pied = (x, z) => t.sol(x, z)
  const pose_a = (f, x, z, yaw = f.yaw) => { f.p.set(x, pied(x, z), z), b.pose(f), (f.p.y = f.gy), (f.yaw = yaw), (f.vx = f.vz = 0), (f.but = { x, z, yaw, stop: 0.14, pace: 1.7 }) }

  // ---- who is where
  const duos = []
  for (const c of sac) if (c.qui) { const f = N[c.qui]; f.etat = 'scene'; pose_a(f, c.x, c.z, cap(c, POIRIER)); c.f = f }
  // The lid of Chika: she holds it with both hands, and it is all she needs.
  Object.assign(N.chika, { style: 'porte', arme: true, gear: N.chika.gear | (1 << PARURES.couvercle) })
  for (const [qui, camp, k, a] of [['sakubei', SUD, 310, 2.5], ['chika', NORD, 311, 0.4], ['tomezo', NORD, 312, 1.9], ['osan', SUD, 313, -0.6]]) {
    const f = N[qui], o = soldat(t, camp, k, f.p.x + 1.3 * sin(a), f.p.z + 1.3 * cos(a), 0)
    o.etat = 'scene'
    f.regard = o.p, (o.regard = f.p)
    o.but = { x: o.p.x, z: o.p.z, stop: 0.14 }
    duos.push({ gens: [f, o], t: rnd() * PERIODE, tour: 0, fait: 2, qui, calme: false })
  }
  N.okatsu.regard = N.magoichi.p, (N.magoichi.regard = N.okatsu.p)
  tenu(t, () => ({ x: N.magoichi.p.x, y: N.magoichi.p.y, z: N.magoichi.p.z, yaw: N.magoichi.yaw }), pose(t, brique, { x: 0, y: -50, z: 0 }), { d: 0.23, h: 0.79, f: 0.03, tz: PI / 2, ty: 0.2 })
  // Thirty pairs. One is held by hand, not by the rules of the crowd: its arms go
  // up on the beat, and one can learn to read them.
  const nus = [...sac.filter((c) => c.f).map((c) => ({ x: c.x, z: c.z, r: 2.3 })), { ...POIRIER, r: 2.7 }, { ...DEBUT, r: 1.8 }, { x: N.yahei.p.x, z: N.yahei.p.z, r: 1.4 }]
  const paires = F.paires.map((gens, i) => {
    const [a, z] = gens, p = { i, gens, x: (a.p.x + z.p.x) / 2, z: (a.p.z + z.p.z) / 2, cap: atan2(z.p.x - a.p.x, z.p.z - a.p.z), t: rnd() * PERIODE, tour: i % 2, fait: 2, etat: 'bat', calme: false, leve: false }
    for (let k = 0; k < 6; k++) for (const q of nus) { const l = d(p, q) || 0.01; if (l < q.r) p.x = q.x + ((p.x - q.x) * q.r) / l, p.z = q.z + ((p.z - q.z) * q.r) / l }
    Object.assign(p, horsTronc(p.x, p.z, 1.1))
    p.ox = p.x, p.oz = p.z
    // Whoever has nothing in his hands never starts.
    if (!a.arme) p.tour = 1, (p.seul = true)
    else if (!z.arme) p.tour = 0, (p.seul = true)
    for (const f of gens) f.etat = 'scene', (f.rival = null)
    a.regard = z.p, (z.regard = a.p)
    return p
  })
  const cote = (p, k) => ({ x: p.x + 0.66 * k * sin(p.cap), z: p.z + 0.66 * k * cos(p.cap) })
  const tient_place = (p) => p.gens.forEach((f, k) => { const q = cote(p, k ? 1 : -1); f.but = { x: q.x, z: q.z, pace: p.etat === 'vient' ? 3.6 : 2.2, stop: 0.12 } })
  for (const p of paires) p.gens.forEach((f, k) => { const q = cote(p, k ? 1 : -1); pose_a(f, q.x, q.z, p.cap + (k ? 0 : PI)) })
  for (const f of F.cercle) f.alerte = true

  // ---- Kaede, her lamp, and what it lights
  t.props.delete(amis.kaede), amis.kaede.clear()
  const K = (amis.kaede = double(t, 'kaede', POIRIER.x, POIRIER.z, 0)), phare = { x: 57.6, z: 510.4 }
  K.porte = () => { const f = L.arbre.fourche; return { x: f.x, y: f.y, z: f.z, yaw: cap(f, K.vise ?? phare), v: 0 } }
  K.tient(VEILLE, { sec: true })
  const feu = pose(t, lampe, { x: 0, y: -50, z: 0 }), oeil = { x: 62, y: L.H + 2, z: 510 }
  t.props.add({ update() {
    const m = K.os('d', V), c = cap(K, phare)
    if (!vu) return
    feu.position.set(m.x, m.y - 0.27, m.z)
    feu.rotation.set(-0.24, c, 0, 'YXZ')
    Object.assign(oeil, { x: m.x - 0.12 * sin(c), y: m.y - 0.2, z: m.z - 0.12 * cos(c) })
  }, clear() {} })
  const rayon = faisceau(t, { de: () => oeil, large: 1.55, force: 0, teinte: [1, 0.88, 0.64] })
  const parle = (texte) => { K.parle = true; t.apres(0.6 + texte.length / 17, () => (K.parle = false)) }
  const kaede = (texte) => { t.dis([['kaede', texte]]); t.apres(0.2, () => parle(texte)) }

  // ---- the parcel: on the ground, in arms, in the air, in somebody's hands
  const P = { x: 0, y: -50, z: 0, yaw: 0, g: null, mode: 'rien', a: null, v: null, forme: null }
  function modele(c) {
    P.g?.retire()
    const f = c.forme
    P.g = f === 'sachet' ? pose(t, sachet, { y: -50 }) : f === 'jihei' ? pose(t, paquetJihei, { y: -50 }) : pose(t, colis, { y: -50 }, { forme: f[0], nom: [f[1], f[2]], seed: f[3] })
    P.haut = f === 'sachet' ? 0.09 : 0.07
  }
  const vole_vers = (but, s, h, puis) => { P.mode = 'vol'; P.a = null; P.v = { t: 0, s, h, x: P.x, y: P.y, z: P.z, yaw: P.yaw, but, puis } }
  t.props.add({ update(dt) {
    if (P.mode === 'vol') {
      const v = P.v, k = min(1, (v.t += dt * max(0.3, b.tempo)) / v.s), q = v.but()
      P.x = v.x + (q.x - v.x) * k, P.z = v.z + (q.z - v.z) * k
      P.y = v.y + (q.y - v.y) * k + 4 * v.h * k * (1 - k)
      P.yaw = v.yaw + v.h * 2.2 * k
      P.tour = v.h > 0.5 ? k * TAU * (v.h > 3 ? 3 : 1) : 0
      if (k >= 1) P.mode = 'arrive', (P.tour = 0), v.puis?.()
    } else if (P.mode === 'mains' && P.a) { const q = mains(P.a); P.x = q.x, P.y = q.y - P.haut, P.z = q.z, P.yaw = P.a.yaw }
    else if (P.mode === 'bras') { const h = H.la ? H : t.hero(), tendu = P.tend ?? 0, a = 0.36 + 0.2 * tendu; P.x = h.x - a * sin(h.yaw), P.z = h.z - a * cos(h.yaw), P.y = h.y + 0.98 + 0.1 * tendu, P.yaw = h.yaw }
    if (P.g) P.g.visible = P.mode !== 'rien', P.g.position.set(P.x, P.y, P.z), P.g.rotation.set(P.tour ?? 0, P.yaw, 0, 'YXZ')
  }, clear() {} })

  // ---- the state of the evening
  const reprise = t.essai ? clamp(run.colis ?? 0, 0, 8) : 0
  let i = reprise - 1, ardeur = t.essai ? REPRISE : DEPART, etape = 'jeu', age = 0, cible = null, fige = 0, donne = null, fini = false, main = null, papier = 3, nLu = run.lectures ?? 0, garde = null
  // Whoever has lost already gets a crowd that is slower to boil.
  const monte_ = MONTE * (1 - 0.12 * min(3, t.essai))
  const disques = [], signaux = [0, 1].map(() => t.marque({ kind: 1, x: POIRIER.x, z: POIRIER.z, w: 1.25, colour: [1, 0.5, 0.2], value: 0, force: 0 }))
  if (!t.essai) run.calmes = []
  const calmes = () => paires.reduce((n, p) => n + (p.calme ? 1 : 0), 0)

  function repose(p) {
    p.calme = true, (p.etat = 'calme'), (p.leve = false)
    for (const f of p.gens) if (f.etat !== 'terre') b.libre(f), b.depose(f), (f.alerte = false), (f.tenue = null)
    if (p.i < 30 && !run.calmes.includes(p.i)) run.calmes = [...run.calmes, p.i]
  }
  // A circle of quiet around somebody who opens something. It stays.
  function disque(x, z) {
    disques.push({ x, z, sign: disques.length < 8 ? t.marque({ kind: 3, x, z, w: DISQUE, colour: [1, 0.88, 0.6], value: 1, force: 0 }) : null })
    for (const q of [...paires, ...duos]) {
      const m = q.gens.map((f) => f.p).reduce((a, p) => ({ x: a.x + p.x / 2, z: a.z + p.z / 2 }), { x: 0, z: 0 })
      if (hypot(m.x - x, m.z - z) > DISQUE + 0.6 || q.calme) continue
      if (q.qui) q.calme = true, b.libre(q.gens[1]), b.depose(q.gens[1])
      else repose(q)
      // One of the two sits down; the other one looks at what was in the paper.
      const [un, deux] = rnd() < 0.5 ? q.gens : [...q.gens].reverse()
      if (!un.qui && un.etat !== 'terre') t.apres(0.3 + rnd(), () => un.etat !== 'terre' && b.assied(un, { doux: true }))
      if (!deux.qui) deux.regard = { x, z }
    }
    for (const f of F.cercle) if (hypot(f.p.x - x, f.p.z - z) < 7.5) f.alerte = false
  }

  // ---- the arms go up, the arms come down
  function bat(p, dt) {
    if ((p.t += dt * b.tempo) >= PERIODE) { p.t -= PERIODE, (p.fait = 0); if (!p.seul && !p.qui) p.tour ^= 1; if (p.qui) p.tour = rnd() < 0.6 ? 0 : 1 }
    const f = p.gens[p.tour], o = p.gens[1 - p.tour], lid = f.style === 'porte'
    p.leve = p.t < LEVE
    if (!f.arme || f.etat !== 'scene') return
    if (!p.fait) p.fait = 1, lid || b.joue(f, 'brandit', { fade: 0.16, vite: 1.5 })
    if (p.fait === 1 && p.t >= LEVE) {
      p.fait = 2
      b.joue(f, (f.style || 'arme') + '.coup1', { fade: 0.08, vite: 1.25, au: 0.5, quand: () => {
        if (o.etat !== 'scene') return
        const l = d(o.p, t.hero())
        if (o.arme && o.style) b.joue(o, o.style + '.pare', { fade: 0.06 })
        if (l < 26 && rnd() < (l < 11 ? 0.9 : 0.35)) t.son.bois(l, 0.6)
        if (l < 18) t.dust.copeaux((f.p.x + o.p.x) / 2, f.p.y + 1.2, (f.p.z + o.p.z) / 2, { n: 2, force: 1.8, size: 0.06 })
      } })
    }
  }
  // Sixty people do not make way for a postman: three pairs drift across his road.
  // They give him a few seconds after a fall, and make way if he stays stuck.
  let treve = 0, colle = 0, la = { x: 0, z: 0 }
  function barre(dt, h) {
    treve = max(0, treve - dt)
    colle = P.mode === 'bras' && !donne && d(h, la) < 0.5 * dt ? colle + dt : max(0, colle - 2 * dt)
    la = { x: h.x, z: h.z }
    const l = P.mode === 'bras' && cible ? d(h, cible.p) : 0, u = l ? { x: (cible.p.x - h.x) / l, z: (cible.p.z - h.z) / l } : null, veut = new Map()
    if (colle > 3) for (const p of paires) { const w = d(p, h) || 0.01; if (p.etat === 'bat' && w < 3) veut.set(p, { x: h.x + ((p.x - h.x) * 4) / w, z: h.z + ((p.z - h.z) * 4) / w }) }
    if (l > 3.6 && !treve && colle < 3) for (const q of paires.filter((p) => p.etat === 'bat').map((p) => ({ p, a: (p.x - h.x) * u.x + (p.z - h.z) * u.z, w: abs((p.x - h.x) * u.z - (p.z - h.z) * u.x) })).filter((q) => q.a > 1.9 && q.a < l - 2 && q.w < 5).sort((m, n) => m.w + 0.25 * m.a - n.w - 0.25 * n.a).slice(0, 3)) veut.set(q.p, { x: h.x + u.x * q.a, z: h.z + u.z * q.a })
    for (const p of paires) {
      if (p.etat === 'vient') { tient_place(p); if (p.gens.every((f, k) => d(f.p, cote(p, k ? 1 : -1)) < 0.5) || (p.age += dt) > 6) p.etat = 'bat'; continue }
      if (p.etat !== 'bat') continue
      bat(p, dt)
      // Nobody walks with his arms up.
      if (!p.leve) {
        const q = veut.get(p) ?? { x: p.ox, z: p.oz }, x = q.x - p.x, z = q.z - p.z, n = hypot(x, z), v = min(1, n) * (veut.has(p) ? 2.1 : 0.7) * dt * b.tempo
        const nx = p.x + (n && (x / n) * v), nz = p.z + (n && (z / n) * v)
        if (n > 0.06 && hypot(nx - p.ox, nz - p.oz) < 4.6 && hypot(nx - POIRIER.x, nz - POIRIER.z) > 2.3 && !sac.some((c) => c.f && d(c.f.p, { x: nx, z: nz }) < 1.9)) p.x = nx, p.z = nz
      }
      tient_place(p)
    }
    for (const q of duos) if (!q.calme) bat(q, dt)
  }

  // The circle behind did not come to watch: when two people stop, two others
  // find that there is room.
  function renfort(n) {
    for (let k = 0; k < n; k++) {
      let q = null
      for (let e = 0; e < 14 && !q; e++) {
        const a = rnd() * TAU, R = 5 + 6 * rnd(), o = horsTronc(POIRIER.x + R * cos(a), POIRIER.z + R * sin(a), 1.1)
        if (!disques.some((m) => d(m, o) < DISQUE + 1.4) && !paires.some((m) => d(m, o) < 2.4) && !sac.some((c) => c.f && d(c.f.p, o) < 2.4)) q = o
      }
      if (!q) return
      const gens = [NORD, SUD].map((camp) => F.cercle.filter((f) => f.camp === camp && f.arme && f.etat === 'garde').sort((m, o) => d(m.p, q) - d(o.p, q))[0])
      if (!gens[0] || !gens[1]) return
      const p = { i: paires.length, gens, x: q.x, z: q.z, ox: q.x, oz: q.z, cap: rnd() * TAU, t: rnd() * PERIODE, tour: k % 2, fait: 2, etat: 'vient', age: 0, calme: false, leve: false }
      for (const [j, f] of gens.entries()) f.etat = 'scene', (f.alerte = true), (f.regard = gens[1 - j].p), (f.tenue = null)
      paires.push(p)
    }
  }

  // ---- « Tenez. »
  function tenez(p, f, h) {
    const g = p.gens[p.gens[0] === f ? 1 : 0], u = cible ? { x: cible.p.x - p.x, z: cible.p.z - p.z } : { x: p.x - h.x, z: p.z - h.z }, l = hypot(u.x, u.z) || 1
    p.etat = 'tenez', p.leve = false
    donne = { p, f, g, t: 0, pas: 0, sortie: { x: p.x + (u.x / l) * 1.5, z: p.z + (u.z / l) * 1.5 } }
    fige = 0.34
    H.d.yaw = cap(h, f.p)
    H.prend(TENEZ), (P.tend = 1)
    b.libre(f), b.depose(f)
    f.regard = { x: h.x, z: h.z }
    b.joue(f, 'recoit', { fade: 0.1, tenir: true })
    // His arm stays up: one does not hit somebody who is holding a parcel.
    b.libre(g), (g.regard = f.p), g.arme && b.joue(g, 'brandit', { fade: 0.16, vite: 1.2 })
    f.but = g.but = null
    t.son.toc(0)
    if (nLu < LECTURES.length) {
      const nom = (k) => (k === 'a' ? f : g).camp === NORD ? 'Un soldat indigo' : 'Un soldat brique'
      attente = { age: 0, l: LECTURES[nLu].map(([w, x]) => [w === 'a' || w === 'b' ? nom(w) : w, x]) }
    }
  }
  // Kaede is still calling a name: the two of them wait for their turn, not for long.
  let attente = null
  function lecture(dt) {
    if (!attente) return
    if (!t.parle) t.dis(attente.l), (run.lectures = ++nLu), (attente = null)
    else if ((attente.age += dt) > 5) attente = null
  }
  // The first « Tenez. »: a man with his arms up, and what a parcel does to him.
  function premiere(p, f, h) {
    const g = p.gens[p.gens[0] === f ? 1 : 0], noms = [f, g].map((o) => (o.camp === NORD ? 'Soldat indigo' : 'Soldat brique')), a = cap(f.p, h), H2 = horsTronc(f.p.x - 1.15 * sin(a), f.p.z - 1.15 * cos(a), 0.3)
    if (noms[0] === noms[1]) noms[1] = 'Son voisin'
    const but = cible?.p ?? POIRIER, u = { x: but.x - p.x, z: but.z - p.z }, l = hypot(u.x, u.z) || 1, S2 = horsTronc(p.x + (1.7 * u.x) / l, p.z + (1.7 * u.z) / l, 0.4), milieu = { x: (f.p.x + H2.x) / 2, y: f.p.y, z: (f.p.z + H2.z) / 2 }
    run.premiere = 1
    etape = 'film'
    p.etat = 'tenez', (p.leve = false), (scene = [f, g])
    f.nom = noms[0], (g.nom = noms[1])
    t.ui.etat.touche = null
    for (const s of signaux) s.force = 0
    t.pose(H2.x, H2.z, a + PI), Object.assign(H.d, { x: H2.x, z: H2.z, yaw: a + PI }), H.prend(TENEZ, true), (P.mode = 'bras'), (P.tend = 1)
    // The other one is behind, his arms up too: he was next.
    b.libre(f), b.libre(g), (f.but = g.but = null), (f.yaw = a), (f.regard = { x: H2.x, z: H2.z }), (g.regard = f.p)
    pose_a(g, f.p.x + 0.95 * sin(a) + 0.5 * cos(a), f.p.z + 0.95 * cos(a) - 0.5 * sin(a)), (g.but = null), (g.yaw = cap(g.p, f.p))
    for (const o of [f, g]) if (o.arme) b.joue(o, 'brandit', { fade: 0, vite: 0.22 })
    const c = cadre(t, milieu, { yaw: a + PI / 2, r: 2.6, h: 1.5, vise: 1.2, cotes: [0.12, PI - 0.12, 0.4, PI - 0.4, -0.2, PI + 0.2], sauf: scene })
    t.plan([
      { de: c.de, vers: c.vers, fov: 44, s: 5.8, dit: [[0.3, 'hero', 'Tenez.'], [1.7, noms[0], 'Je suis occupé.'], [3.7, noms[0], 'C’est lourd. C’est pour qui ?']], quand: [
        [0, () => (vide(t, milieu, 2, scene), ecarte(t, c, milieu, 0.95, scene))],
        [2.7, () => { b.libre(f), b.depose(f), b.joue(f, 'recoit', { fade: 0.22, tenir: true }) }],
        [3, () => { t.son.toc(0), vole_vers(() => { const m = mains(f); return { ...m, y: m.y - P.haut } }, 0.2, 0.04, () => { P.mode = 'mains', (P.a = f) }) }],
        [3.3, () => (H.lache(), (P.tend = 0))],
      ] },
      voir(f, a, 4.6, [[0.6, noms[1], 'Montre. Ce n’est pas toi, toi c’est avec un « h ».']], { quand: [[0, () => {
        H.lache(), (P.tend = 0), (P.mode = 'mains'), (P.a = f)
        if (f.pose !== 'recoit') b.libre(f), b.depose(f), b.joue(f, 'recoit', { fade: 0, tenir: true })
        b.libre(g), b.depose(g)
        pose_a(g, f.p.x - 0.3 * sin(a) + 0.8 * cos(a), f.p.z - 0.3 * cos(a) - 0.8 * sin(a), a + 1.2), (g.but = null), (g.regard = { x: f.p.x - 0.35 * sin(a), z: f.p.z - 0.35 * cos(a) })
        t.pose(S2.x, S2.z, cap(S2, f.p))
      }], [0.3, () => b.joue(g, 'lorgne', { fade: 0.2, tenir: true })], [3.7, () => (b.joue(f, 'tend', { fade: 0.2, tenir: true }), (f.regard = g.regard = { x: S2.x, z: S2.z }))]] }, { cotes: [-0.35, -0.6, 0.25, -0.85, 0.5], r: 2.2, h: 1.45, vise: 1.15 }),
    ], () => {
      etape = 'jeu'
      f.regard = g.regard = null
      f.nom = g.nom = null
      ardeur = max(0, ardeur - PAIRE)
      repose(p)
      cible = sac[i].f ?? null
      prend()
    })
  }
  function lit(dt, h) {
    const q = donne, { p, f, g } = q
    q.t += dt * b.tempo
    if (q.pas === 0 && q.t > 0.16) q.pas = 1, vole_vers(() => { const m = mains(f); return { ...m, y: m.y - P.haut } }, 0.14, 0.05, () => { P.mode = 'mains', (P.a = f) })
    if (q.pas === 1 && q.t > 0.36) q.pas = 2, H.lache(), (P.tend = 0)
    if (q.pas === 2 && q.t > 0.62) {
      q.pas = 3
      b.libre(g), b.depose(g)
      const a = f.yaw, x = f.p.x - 0.62 * sin(a) + 0.42 * cos(a), z = f.p.z - 0.62 * cos(a) - 0.42 * sin(a)
      g.but = { x, z, pace: 2, stop: 0.1 }, (g.regard = f.p), (g.tenue = 'lorgne')
    }
    if (q.pas === 3 && q.t > 1.14) q.pas = 4, (f.regard = q.sortie), (g.tenue = null), (g.regard = q.sortie), b.joue(f, 'tend', { fade: 0.12, tenir: true })
    if (q.pas === 4 && q.t > LECTURE) {
      // Given back on the other side, as soon as there is somebody there.
      f.regard = h
      if (d(h, f.p) < 2.5) {
        ardeur = max(0, ardeur - PAIRE)
        repose(p)
        f.regard = g.regard = null
        for (const o of p.gens) o.but = { x: o.p.x, z: o.p.z, stop: 0.3 }
        donne = null
        prend()
      }
    }
  }
  function prend() {
    H.prend(COLIS), (P.tend = 0)
    vole_vers(() => { const o = t.hero(); return { x: o.x - 0.36 * sin(o.yaw), y: o.y + 0.98, z: o.z - 0.36 * cos(o.yaw) } }, 0.14, 0.06, () => (P.mode = 'bras'))
    t.son.papier?.(0, 0.35)
  }
  // An arm that was already up, and a parcel that was already there.
  function percute(p, h) {
    const f = p.gens[p.tour], o = p.gens[1 - p.tour], a = atan2(h.x - p.x, h.z - p.z) + 1.1 * (rnd() - 0.5)
    let x = h.x + 4 * sin(a), z = h.z + 4 * cos(a)
    const l = hypot(x - POIRIER.x, z - POIRIER.z)
    if (l > 13) x = POIRIER.x + ((x - POIRIER.x) * 13) / l, z = POIRIER.z + ((z - POIRIER.z) * 13) / l
    if (l < 1.8) x += 2.4
    const q = horsTronc(x, z, 0.8)
    H.lache()
    P.y = h.y + 1.1
    vole_vers(() => ({ x: q.x, y: pied(q.x, q.z), z: q.z }), 0.85, 1.5, () => { P.mode = 'sol'; t.son.toc(d(P, t.hero())); t.dust.souffle(P.x, P.y, P.z, { n: 5, r: 0.4, size: 0.5 }) })
    bas.jette(h.x, h.y + 1.1, h.z, 3, 1)
    t.son.impact(0.45), t.secoue(0.35), (t.ui.etat.choc = 0.7)
    p.t = LEVE, (p.leve = false), (treve = 4)
    run.chutes = (run.chutes ?? 0) + 1
    if (!run.percute) {
      run.percute = 1
      t.crie(f.camp === NORD ? 'Un soldat indigo' : 'Un soldat brique', 'Pardon ! C’était pour lui.')
      t.dis([[o.camp === NORD ? 'Un soldat indigo' : 'Un soldat brique', 'Merci bien.'], ['kaede', 'Passe quand ils baissent les bras. Ou donne-leur à tenir.']])
    }
  }

  // ---- hands that reach out: a parcel goes faster than a postman
  const debout = () => paires.filter((p) => p.calme).flatMap((p) => p.gens).filter((f) => f.etat === 'scene')
  // From one person to the next, always nearer, never further than one can throw.
  // The file that ends the closest, and among those the one with the most hands.
  function files(but) {
    // The circle behind has been watching: whoever stands near the end helps too.
    const l = [...debout(), ...F.cercle.filter((f) => f.etat === 'garde' && d(f.p, but) < 4.6)].map((f) => ({ f, d: d(f.p, but) })).sort((a, c) => a.d - c.d)
    for (const [k, a] of l.entries()) {
      a.fin = a.d, (a.n = 1), (a.suite = null)
      if (a.d > 2.6) for (const c of l.slice(0, k)) if (c.d < a.d - 0.8 && d(c.f.p, a.f.p) < 6.4 && max(3, c.fin) - 0.3 * c.n - 0.3 < max(3, a.fin) - 0.3 * a.n) a.fin = c.fin, (a.n = c.n + 1), (a.suite = c)
    }
    return l
  }
  let cherche = 0, connues = []
  function tendent(h, dt) {
    if (i < MAINS || P.mode !== 'bras' || !cible || d(h, cible.p) < 3.4) return null
    if ((cherche -= dt) < 0) cherche = 0.15, (connues = files(cible.p))
    let mieux = null
    for (const a of connues.filter((q) => q.suite && d(q.f.p, h) < 5).sort((m, n) => d(m.f.p, h) - d(n.f.p, h)).slice(0, 5)) {
      const { f } = a
      f.regard = h
      if (f.pose !== 'tend') b.joue(f, 'tend', { fade: 0.2, tenir: true })
      f.appelle = 0.5
      if (!mieux && d(f.p, h) < 2) for (let q = a, l = (mieux = []); q; q = q.suite) l.push(q.f)
    }
    return mieux
  }
  function passe(l, arrive) {
    main = { l, k: 0, arrive }
    H.prend(TENEZ), (P.tend = 1), (fige = 0.3)
    t.apres(0.3, () => (H.lache(), (P.tend = 0)))
    saute()
  }
  function saute() {
    const f = main.l[main.k], suite = main.l[main.k + 1]
    f.regard = suite?.p ?? null
    if (f.etat !== 'terre') b.joue(f, 'recoit', { fade: 0.08, tenir: true, vite: 1.6 })
    vole_vers(() => { const m = mains(f); return { ...m, y: m.y - P.haut } }, SAUT, 0.32 + 0.09 * hypot(f.p.x - P.x, f.p.z - P.z), () => {
      P.mode = 'mains', (P.a = f)
      t.son.toc(d(f.p, t.hero()))
      main.k++
      if (main.k < main.l.length) { b.joue(f, 'tend', { fade: 0.06, vite: 2.4 }), saute(); return }
      const { arrive } = main
      main = null
      arrive(f)
    })
  }

  // ---- the round
  function suivant() {
    i++
    run.colis = min(i, 8)
    etape = 'jeu'
    if (i >= sac.length) return calme()
    const c = sac[i]
    // A round object for what follows: whoever is lit, or nobody in particular.
    cible = c.f ?? null
    modele(c)
    P.mode = 'rien'
    // The first time, she says why before she lets go of anything.
    const tard = i || t.essai ? 0 : 3.4
    if (tard) kaede('J’ai ma tournée. Qui tient un paquet ne tient pas autre chose.')
    else if (t.essai && i === reprise) kaede('Je rouvre la sacoche. On en était là.')
    kaede(c.appel)
    if (i === MAINS && !run.mains) run.mains = 1, kaede('Ceux qui ont tenu un colis tendent les mains. Laisse-les faire, ils ont compris le métier.')
    const but = cible?.p ?? { x: 56, z: 515 }, a = atan2(but.x - POIRIER.x, but.z - POIRIER.z) + 0.35
    K.joue([[0, PRESENTE, 12], [tard + 1.05, LACHE, 26], [tard + 1.6, PRESENTE, 9]], { fin: tard + 2 })
    t.apres(tard + 1.08, () => {
      const s = { x: POIRIER.x + 1.95 * sin(a), z: POIRIER.z + 1.95 * cos(a) }, m = K.os('g', V)
      P.x = m.x, P.y = m.y - 0.2, P.z = m.z, P.yaw = a
      if (!vu) P.x = POIRIER.x, P.z = POIRIER.z
      vole_vers(() => ({ x: s.x, y: pied(s.x, s.z), z: s.z }), 0.5, 0.25, () => { P.mode = 'sol'; t.son.toc(d(P, t.hero())); t.dust.souffle(P.x, P.y, P.z, { n: 4, r: 0.3, size: 0.45 }) })
    })
    rayon.force = 1
  }
  // The one who hands it over: the hero, or the last pair of hands of the file.
  let scene = []
  function remet(f, par = null) {
    scene = par ? [f, par] : [f]
    const h = t.hero(), de = par?.p ?? h, a = d(de, f.p) > 0.2 ? atan2(de.x - f.p.x, de.z - f.p.z) : 0, q = horsTronc(f.p.x + 1.12 * sin(a), f.p.z + 1.12 * cos(a), 0.3)
    b.libre(f), b.depose(f)
    f.arme = false, (f.alerte = false), (f.tenue = null)
    f.regard = null, (f.yaw = a + PI), (f.but = { x: f.p.x, z: f.p.z, yaw: a + PI, stop: 0.3 })
    if (par) pose_a(par, q.x, q.z, a), (par.regard = f.p), b.joue(par, 'tend', { fade: 0, tenir: true }), (P.mode = 'mains'), (P.a = par)
    else t.pose(q.x, q.z, a), H.prend(TENEZ, true), Object.assign(H.d, { x: q.x, z: q.z, yaw: a }), (P.mode = 'bras'), (P.tend = 1)
    b.joue(f, 'recoit', { fade: 0, tenir: true })
    vole_vers(() => { const m = mains(f); return { ...m, y: m.y - P.haut } }, 0.34, 0.03, () => { P.mode = 'mains', (P.a = f) })
    return { yaw: a + PI, par, q }
  }
  const rend = (par) => { H.lache(), (P.tend = 0); if (par) b.libre(par), (par.regard = null), (par.but = { x: par.p.x + 0.5, z: par.p.z + 0.4, pace: 1.2, stop: 0.2 }) }
  // What one finds under the paper: in both hands, then, once seated, in the left
  // one. `f` and `h`: a little further, a little higher.
  const garnis = []
  function met(f, make, { f: loin = 0, h = 0, d: cote_ = 0, tx = 0, ty = 0, une = false } = {}, options) {
    const g = pose(t, make, { x: 0, y: -50, z: 0 }, options), p = { f, g, update() {
      if (!vu) return
      const assise = une || f.etat === 'terre', m = assise ? { ...os(f, 'mainG', [0, -0.05, 0]) } : mains(f), c = cos(f.yaw), n = sin(f.yaw)
      g.position.set(m.x + c * cote_ - n * loin, m.y + h - (assise ? 0 : 0.03), m.z - n * cote_ - c * loin)
      g.rotation.set(tx, f.yaw + ty, 0, 'YXZ')
      g.visible = f.shown !== false
    }, clear() {} }
    t.props.add(p), garnis.push(p)
    return p
  }
  const paire_ = (f) => { met(f, chaussette, { d: -0.04, f: 0.02 }), met(f, chaussette, { d: 0.05, f: -0.01, h: 0.02, ty: 0.25 }) }
  function ouvre() { t.son.papier?.(0, 0.9), (P.mode = 'rien') }
  // Glasses go where the eyes are, and follow the head.
  function chausse(f) {
    const g = pose(t, lunettes, { x: 0, y: -50, z: 0 })
    t.props.add({ update() { if (vu) os(f, 'tete', [0, 0.11, -0.125], Q), g.position.copy(V), g.quaternion.copy(Q) }, clear() {} })
    return g
  }
  const oteTout = (f) => { for (const p of [...garnis]) if (p.f === f) p.g.retire(), t.props.delete(p), garnis.splice(garnis.indexOf(p), 1) }
  const LUE = (c) => (c.make ? {} : { h: 0.1, f: 0.02, tx: 1.05 })
  // One arm still up: she reads first, and she will see about the rest later.
  const leve_ = (f, c) => { met(f, c.make ?? facture, { ...LUE(c), une: true }), b.libre(f), b.joue(f, 'brasSeul', { fade: 0.25, tenir: true, vite: 0.03 }) }
  // The same people, as they are found again when the round starts in the middle.
  const etat = {
    sakubei(f) { pose_a(f, DOS_A_DOS.x + 0.56, DOS_A_DOS.z, EST), assis(f, 'enfile') },
    chika(f) { pose_a(f, DOS_A_DOS.x - 0.56, DOS_A_DOS.z, OUEST), assis(f, 'enfile') },
    osan(f) { assis(f), met(f, sachet) },
    tomezo(f) { assis(f), chausse(f) },
    jihei(f) { b.joue(f, 'recoit', { fade: 0, tenir: true }), met(f, paquetJihei, { h: -0.04 }) },
    okatsu(f, c) { leve_(f, c) },
    magoichi(f, c) { assis(f), met(f, c.make ?? savon) },
    dame(f) { b.joue(f, 'recoit', { fade: 0, tenir: true }), met(f, couverture, { h: -0.06 }) },
  }
  function assis(f, geste = 'assis') { b.libre(f), b.depose(f), (f.etat = 'terre'), (f.but = f.regard = null), (f.solide = true), b.joue(f, geste, { fade: 0, tenir: true }) }
  // After the film: eight points off the heat, and a quiet place in the noise.
  function servi() {
    disque(sac[i].x, sac[i].z)
    ardeur = max(0, ardeur - LIVRE)
    P.mode = 'rien'
    P.g?.retire(), (P.g = null)
    renfort(max(0, min(3, 15 - paires.filter((p) => p.etat !== 'calme').length)))
    suivant()
  }
  // The role goes on the body too: the drawing tool looks for whoever speaks.
  const nomme = (f) => (f.nom = ROLES[f.qui])
  // One person, seen from the side of whoever gives. The others step back.
  function voir(f, yaw, s, dit, plus = {}, o = {}) {
    const sauf = [f, ...scene, ...(o.sauf ?? [])], c = cadre(t, f.p, { yaw, r: 2.35, h: 1.42, vise: 1.02, cotes: [0.84, -0.84, 1, -1, 1.18, -1.18], ...o, sauf })
    return { de: c.de, vers: c.vers, fov: 44, s, dit, ...plus, quand: [[0, () => (vide(t, f.p, 1.7, sauf), ecarte(t, c, f.p, o.large ?? 0.75, sauf))], ...(plus.quand ?? [])] }
  }
  function livre(par = null) {
    const c = sac[i], { f } = c
    etape = 'film'
    t.ui.etat.touche = null
    cible = null
    for (const s of signaux) s.force = 0
    scenes[c.qui](f, c, remet(f, par))
  }
  const scenes = {
    sakubei(f, c, r) {
      t.plan([
        voir(f, r.yaw, 5, [[1.6, nomme(f), 'Elles sont sèches. Excusez-moi, vous. Deux minutes.']], { quand: [[1, () => rend(r.par)], [1.25, () => (ouvre(), paire_(f))]] }, { sauf: [duos[0].gens[1]] }),
        { de: [58.7, 0.75, 512.7], vers: [57.55, 0.45, 510.4], de2: [58.5, 0.7, 512.4], fov: 40, s: 3.2, quand: [[0, () => (rend(r.par), oteTout(f), t.pose(60.3, 513.6, 0.9), etat.sakubei(f), ecarte(t, { x: 58.7, z: 512.7 }, f.p, 0.8, [f]))]] },
      ], servi)
    },
    chika(f, c, r) {
      const s = N.sakubei
      t.plan([
        voir(f, r.yaw, 3.8, [[1.6, nomme(f), 'Enfin quelque chose à ma taille.']], { quand: [[1, () => rend(r.par)], [1.25, () => (ouvre(), paire_(f))]] }, { sauf: [duos[1].gens[1]] }),
        // The quietest place of the valley is behind Sakubei.
        { de: [57.4, 0.95, 513.8], vers: [57.05, 0.42, 510.4], de2: [57.2, 0.8, 513.2], fov: 44, s: 5, quand: [[0, () => { rend(r.par), oteTout(f), etat.sakubei(s), etat.chika(f), ecarte(t, { x: 57.4, z: 513.8 }, DOS_A_DOS, 1.3, [s, f]) }], [0.5, () => t.son.papier?.(1, 0.3)]] },
      ], servi)
    },
    osan(f, c, r) {
      t.plan([voir(f, r.yaw, 4.8, [[1.4, nomme(f), 'Ce n’est pas la bonne variété.']], { quand: [[0.9, () => rend(r.par)]] }, { h: 1.35 })], () => { P.mode = 'rien', met(f, sachet), b.assied(f, { doux: true }), servi() })
    },
    tomezo(f, c, r) {
      const o = duos[2].gens[1]
      let g = null
      t.plan([
        voir(f, r.yaw, 4, [[2.7, nomme(f), 'Ah.']], { quand: [[1, () => rend(r.par)], [1.25, ouvre], [1.7, () => { b.libre(f), (g = chausse(f)) }], [3.3, () => (f.regard = o.p)]] }),
        voir(f, cap(f.p, o.p), 4.8, [[0.4, nomme(f), 'Bonjour, monsieur. Je vous prenais pour un arbre.']], { quand: [[0, () => { rend(r.par), (g ??= chausse(f)), b.libre(f), b.libre(o), b.depose(o), (f.yaw = cap(f.p, o.p)), (f.regard = o.p), (o.yaw = f.yaw + PI) }], [2.4, () => b.joue(o, 'salue', { fade: 0.2 })]] }, { sauf: [o], gene: [{ x: t.hero().x, z: t.hero().z }], cotes: [0.72, -0.72, 0.95, -0.95, 1.2, -1.2], r: 2.6 }),
      ], () => { b.assied(f, { doux: true }), servi() })
    },
    jihei(f, c, r) {
      t.plan([voir(f, r.yaw, 7.6, [[1, nomme(f), 'Merci. Pas maintenant. Je l’ouvrirai au sec, assis, avec une lampe. J’ai prévu comment.']], { fov2: 36, quand: [[1, () => rend(r.par)]] }, { r: 2.2, vise: 1.18 })], () => { met(f, paquetJihei, { h: -0.04 }), servi() })
    },
    okatsu(f, c, r) {
      t.plan([voir(f, r.yaw, 4.8, [[2.3, nomme(f), c.dit ?? 'Deux fois le port ?']], { quand: [[1, () => rend(r.par)], [1.25, () => { ouvre(), leve_(f, c) }]] }, { vise: 1.2 })], servi)
    },
    magoichi(f, c, r) {
      t.plan([voir(f, r.yaw, 5, [[2, nomme(f), c.dit ?? 'C’est pour les mains. Ça ne part pas.']], { quand: [[1, () => rend(r.par)], [1.25, () => { ouvre(), met(f, c.make ?? savon) }]] }, { vise: 1.15 })], () => { b.assied(f, { doux: true }), servi() })
    },
    dame(f, c, r) { renvoie(f, r) },
  }

  // ---- the blanket goes away, and comes back
  const LOIN = 15.6, ANGLE = 2.72
  function renvoie(f, r) {
    const l = retourne(f), un = l[0], but = un.p, dos = cap(but, f.p), oeil_ = { x: f.p.x - 3.2 * sin(dos) + 1.5 * cos(dos), z: f.p.z - 3.2 * cos(dos) - 1.5 * sin(dos) }
    let parti = false
    t.plan([
      voir(f, r.yaw, 3.4, [[1.1, nomme(f), 'Je n’ai rien commandé !']], { quand: [[0.9, () => rend(r.par)]] }, { vise: 1.15, large: 1.35 }),
      { de: [oeil_.x, 1.7, oeil_.z], vers: [f.p.x, 1.4, f.p.z], fov: 50, fov2: 24, s: 4.4, suit: () => (parti ? P : { x: f.p.x, y: f.p.y + 0.9, z: f.p.z }), haut: 0.3, quand: [
        [0, () => {
          rend(r.par), b.libre(f), (f.yaw = cap(f.p, but)), (f.regard = but)
          Object.assign(f, { style: 'hampe', arme: true, gear: f.gear | (1 << PARURES.rame) })
          un.regard = f.p
          ecarte(t, oeil_, f.p, 1.1, [f, un]), ecarte(t, oeil_, but, 0.9, [f, un])
          // The hero watches it go, on the other side of her.
          const x = f.p.x - 1.7 * cos(dos), z = f.p.z + 1.7 * sin(dos)
          t.pose(x, z, cap({ x, z }, but))
          P.x = f.p.x - 0.5 * sin(f.yaw), P.y = f.p.y + 1.1, P.z = f.p.z - 0.5 * cos(f.yaw)
          vole_vers(() => ({ x: f.p.x - 0.95 * sin(f.yaw), y: f.p.y + 1.15, z: f.p.z - 0.95 * cos(f.yaw) }), 0.44, 0.35, () => {
            parti = true
            t.son.bois(0, 1.2), t.secoue(0.4)
            vole_vers(() => { const m = mains(un); return { ...m, y: m.y - P.haut } }, 2.5, 5.4, () => { P.mode = 'mains', (P.a = un) })
          })
          b.joue(f, 'hampe.coup2', { fade: 0.1, vite: 0.82 })
        }],
        [2.2, () => b.joue(un, 'recoit', { fade: 0.3, tenir: true })],
        [3, () => t.son.toc(12)],
      ] },
    ], () => {
      etape = 'retour'
      age = 0
      cible = f
      f.regard = null
      for (const o of l) o.alerte = false, b.depose(o)
      main = { l, k: 1, arrive: () => reprend(f) }
      b.joue(un, 'tend', { fade: 0.1, vite: 2.4 })
      saute()
      t.dis(CHEMIN)
    })
  }
  // Along the edge of the crowd, by the side that everybody advises against:
  // forty people of both camps, and the first of them is the furthest.
  function retourne(f) {
    const l = [], tous = [...F.cercle, ...paires.filter((p) => p.calme).flatMap((p) => p.gens)].filter((o) => o.etat === 'scene' || o.etat === 'garde'), arc = ANGLE - atan2(f.p.z - POIRIER.z, f.p.x - POIRIER.x)
    for (let k = 0; k < 38; k++) {
      const a = ANGLE - (arc * k) / 38, R = LOIN - 0.9 * (k % 2), q = { x: POIRIER.x + R * cos(a), z: POIRIER.z + R * sin(a) }
      const o = tous.filter((m) => !l.includes(m) && d(m.p, q) < 3.4).sort((m, n) => d(m.p, q) - d(n.p, q))[0]
      if (o) l.push(o)
    }
    return l
  }
  function reprend(f) {
    etape = 'film'
    const de = P.a
    f.regard = de?.p ?? null
    b.libre(f), b.depose(f), (f.yaw = de ? cap(f.p, de.p) : f.yaw)
    const c = cadre(t, f.p, { yaw: f.yaw, r: 2.7, h: 1.45, vise: 1.1, sauf: [f] }), u = { x: (c.x - f.p.x) / 2.7, z: (c.z - f.p.z) / 2.7 }
    t.plan([{ de: c.de, vers: c.vers, fov: 44, fov2: 38, s: 4.4, quand: [
      [0, () => { const h = { x: f.p.x - 1.1 * u.x + 1.9 * u.z, z: f.p.z - 1.1 * u.z - 1.9 * u.x }; vide(t, f.p, 1.9, [f]), ecarte(t, c, f.p, 0.85, [f]), t.pose(h.x, h.z, cap(h, f.p)), (P.x = f.p.x - 1.5 * sin(f.yaw)), (P.z = f.p.z - 1.5 * cos(f.yaw)), (P.y = f.p.y + 1.3), b.joue(f, 'recoit', { fade: 0.1, tenir: true }); vole_vers(() => { const m = mains(f); return { ...m, y: m.y - P.haut } }, 0.35, 0.2, () => { P.mode = 'mains', (P.a = f) }) }],
      [1.1, () => { ouvre(), met(f, couverture, { h: -0.06 }) }],
      [2.6, () => (f.regard = { x: 80, z: 490 })],
    ] }], () => { f.regard = null, servi() })
  }

  // ---- the last one: anybody will do, on condition of having somebody in front
  function dernierColis(p, f) {
    const g = p.gens[p.gens[0] === f ? 1 : 0], noms = [f, g].map((o) => (o.camp === NORD ? 'Soldat indigo' : 'Soldat brique'))
    if (noms[0] === noms[1]) noms[1] = 'Son voisin'
    etape = 'film'
    for (const s of signaux) s.force = 0
    t.ui.etat.touche = null
    p.etat = 'tenez', (p.leve = false)
    for (const o of p.gens) if (o.etat === 'terre') o.etat = 'scene'
    f.nom = noms[0], (g.nom = noms[1])
    remet(f)
    // They face each other, and the hero steps out of the picture.
    const k = f === p.gens[0] ? 1 : -1
    b.libre(g), b.depose(g), pose_a(g, f.p.x + 0.92 * k * sin(p.cap), f.p.z + 0.92 * k * cos(p.cap)), (g.yaw = cap(g.p, f.p)), (g.regard = f.p)
    const face = cap(f.p, g.p), milieu = { x: (f.p.x + g.p.x) / 2, y: f.p.y, z: (f.p.z + g.p.z) / 2 }
    let demi = null
    const c = cadre(t, milieu, { yaw: face + PI / 2, r: 2.3, h: 1.4, vise: 1.08, cotes: [0, PI, 0.3, -0.3, PI + 0.3, PI - 0.3], sauf: [f, g] }), u = { x: c.x - milieu.x, z: c.z - milieu.z }
    t.plan([
      { de: c.de, vers: c.vers, fov: 42, s: 4.4, dit: [[2.3, noms[0], 'Elle est dure.']], quand: [
        // This one is between the two of them: the postman is behind the camera.
        [0, () => { vide(t, milieu, 2.3, [f, g]), ecarte(t, c, milieu, 0.95, [f, g]), (f.yaw = face), (f.regard = g.p), t.pose(c.x + 0.7 * u.x, c.z + 0.7 * u.z, cap({ x: c.x + u.x, z: c.z + u.z }, milieu)) }],
        [0.6, () => rend(null)],
        [1, () => { ouvre(), (demi = met(f, poire, { h: 0.03 }, { moitie: true })) }],
      ] },
      { de: c.de, vers: c.vers, fov: 38, s: 2.6, dit: [[0.3, noms[1], 'Donnez quand même.']], quand: [[0.2, () => b.joue(g, 'recoit', { fade: 0.25, tenir: true })]] },
      // Cut in two again: there was only a half to begin with.
      { de: [milieu.x + 0.62 * u.x, 1.45, milieu.z + 0.62 * u.z], vers: [milieu.x, 1, milieu.z], fov: 30, fov2: 26, s: 3.4, quand: [
        [1.1, () => {
          t.son.toc(0)
          demi?.g.retire(), t.props.delete(demi)
          met(f, poire, { h: 0.03 }, { quart: true }), met(g, poire, { h: 0.03 }, { quart: true })
        }],
      ] },
    ], () => {
      P.mode = 'rien'
      repose(p)
      for (const o of [f, g]) b.joue(o, 'recoit', { fade: 0, tenir: true }), (o.regard = o === f ? g.p : f.p)
      ardeur = max(0, ardeur - LIVRE)
      i++
      calme()
    })
  }

  // ---- it is over, one way or the other
  function calme() {
    etape = 'calme'
    age = 0
    cible = null
    run.colis = 8
    rayon.force = 0
    t.foule(0)
    for (const p of paires) if (!p.calme) repose(p)
    for (const p of paires) for (const f of p.gens) if (f.etat === 'scene' && f.pose !== 'recoit') t.apres(0.2 + 2.2 * rnd(), () => f.etat === 'scene' && (rnd() < 0.55 ? b.assied(f, { doux: true }) : (f.regard = N.sakubei.p)))
    for (const f of F.cercle) f.alerte = false
    for (const k of [0.4, 1.5, 2.3]) t.apres(k, () => t.son.papier?.(4 * k, 0.8))
  }
  function suspend() {
    etape = 'suspendue'
    age = 0
    cible = null
    rayon.force = 0
    H.lache()
    P.mode = P.mode === 'bras' ? 'rien' : P.mode
    t.foule(1), t.secoue(0.8)
    K.tient(FERME), (K.vise = { x: 67, z: 514.5 })
    for (const q of disques) q.sign && (q.sign.but = 0)
    for (const p of paires) for (const f of p.gens) {
      if (f.etat === 'terre') b.releve(f)
      f.regard = null, (f.souffle = 5)
      t.apres(0.6 * rnd(), () => b.charge(f, POIRIER.x + 5 * (rnd() - 0.5), POIRIER.z + 5 * (rnd() - 0.5)))
    }
    t.crie('kaede', 'Tournée suspendue. Je déteste dire ça.'), parle('Tournée suspendue. Je déteste dire ça.')
  }

  // ---- a turn of the game
  function jeu(dt, input) {
    const h = t.hero(), c = sac[i]
    if (i || P.mode !== 'rien') ardeur += monte_ * dt * b.tempo
    if (ardeur >= 100) return suspend(), { hold: true }
    barre(dt, h)
    if (donne) lit(dt, h)
    lecture(dt)
    fige = max(0, fige - dt)
    for (const f of debout()) if (f.appelle && (f.appelle -= dt) <= 0) f.appelle = 0, b.libre(f), (f.regard = null)
    // No name on it: the light goes from one face to the next.
    if (i === 8 && P.mode === 'bras') { const p = paires.filter((q) => q.etat === 'bat' || (q.calme && q.gens.every((f) => f.etat === 'scene'))).sort((m, n) => d(m, h) + (m.calme ? 5 : 0) - d(n, h) - (n.calme ? 5 : 0))[0]; donne || (cible = p ? { p, paire: p } : null) }
    // Walk on it, and it is in your arms.
    if (P.mode === 'sol' && d(h, P) < 1.05) prend()
    let touche = null, target = null, text = ''
    const nomQui = c.qui ? NOMS[c.qui] : 'N’importe qui'
    if (P.mode === 'bras' && !donne) {
      const pres = cible && !cible.paire && d(h, cible.p) < 1.9, tourne = (f) => d(f.p, h) + 0.4 * ecartCap(h.yaw, cap(h, f.p))
      const p = pres ? null : paires.filter((q) => q.etat === 'bat').map((q) => ({ q, f: d(q.gens[0].p, h) < d(q.gens[1].p, h) ? q.gens[0] : q.gens[1] })).filter((o) => d(o.f.p, h) < 2.1).sort((m, n) => tourne(m.f) - tourne(n.f))[0]
      const file = pres || p || i === 8 ? null : tendent(h, dt)
      const tard = i === 8 && !p && cible?.paire?.calme && d(cible.paire, h) < 2 ? cible.paire : null
      touche = pres ? 'Donner à ' + (c.qui === 'dame' ? 'la dame' : nomQui) : p || tard ? 'Tenez' : file ? 'Faire passer' : null
      if (input.pressed && fige <= 0) {
        if (pres) livre()
        else if (i === 8 && (p || tard)) dernierColis(p?.q ?? tard, p?.f ?? tard.gens[0])
        else if (p) (run.premiere ? tenez : premiere)(p.q, p.f, h)
        else if (file) passe(file, (f) => (d(f.p, c.f.p) < 3.6 ? livre(f) : ((etape = 'attend'), (main = null), b.joue(f, 'tend', { fade: 0.15, tenir: true }), (f.regard = h))))
        if (etape === 'film') return { hold: true }
      }
      if (P.mode === 'bras' && !donne && !treve) {
        const q = paires.find((o) => o.etat === 'bat' && o.leve && o.t > 0.14 && (o.gens.some((f) => d(f.p, h) < 0.92) || d(o, h) < 0.95))
        if (q) percute(q, h)
      }
      if (cible) target = { name: nomQui, x: cible.p.x, z: cible.p.z }
      text = i === 8 ? 'Celui-là est pour n’importe qui, pourvu qu’il ait quelqu’un en face.' : i >= MAINS && file ? 'Donne à qui tend les mains : le colis saute jusqu’au bout.' : i === 0 ? 'Porte-le à Sakubei. Si on te barre la route : « Tenez. »' : `Porte le colis à ${c.qui === 'dame' ? 'la dame à la rame' : nomQui}.`
    } else if (donne) {
      const q = donne
      text = 'Passe de l’autre côté : ils vont te le rendre.'
      target = { name: 'Le colis', x: q.t > 1.1 ? q.f.p.x : q.sortie.x, z: q.t > 1.1 ? q.f.p.z : q.sortie.z }
    } else {
      text = P.mode === 'sol' ? 'Ramasse le colis.' : P.mode === 'vol' && treve ? 'Le colis ! Et les chaussettes…' : main ? 'Il saute de main en main.' : 'Kaede cherche dans sa sacoche.'
      if (P.mode === 'sol') target = { name: 'Le colis', x: P.x, z: P.z }
    }
    t.ui.etat.touche = touche ? { text: touche } : null
    signale(h)
    if (ardeur > 82) text = 'La mêlée va tout recouvrir. Calme ceux que tu croises : « Tenez. »'
    return { text, meter: clamp(ardeur / 100), ...(target && { target }), ...(fige > 0 && { hold: true }) }
  }
  // A ring under the two nearest pairs whose arms are up, while there is something to lose.
  function signale(h) {
    const l = P.mode === 'bras' && !donne ? paires.filter((p) => p.etat === 'bat' && p.leve && d(p, h) < 7.5).sort((a, c) => d(a, h) - d(c, h)) : []
    signaux.forEach((s, k) => { const p = l[k]; s.force = p ? 0.85 : 0; if (p) s.value = clamp(p.t / LEVE), s.move?.(p.x, p.z) })
  }
  function retour(dt, input) {
    const h = t.hero()
    ardeur += monte_ * dt * b.tempo
    if (ardeur >= 100) return suspend(), { hold: true }
    barre(dt, h)
    age += dt
    t.ui.etat.touche = null
    return { text: age < 4 ? 'La couverture est au fond. Rattrape-la !' : 'Elle revient toute seule, par le chemin le plus long.', meter: clamp(ardeur / 100), target: { name: 'La couverture', x: P.x, z: P.z } }
  }
  // The end of the file has it and nobody is near enough: one goes and takes it.
  function attend(dt) {
    const h = t.hero(), f = P.a
    ardeur += monte_ * dt * b.tempo
    if (ardeur >= 100) return suspend(), { hold: true }
    barre(dt, h)
    if (f && d(h, f.p) < 2) { b.libre(f), (f.regard = null), (etape = 'jeu'), prend(); return {} }
    return { text: 'Au bout de la file, on t’attend avec le colis.', meter: clamp(ardeur / 100), target: { name: 'Le colis', x: P.x, z: P.z } }
  }

  // ---- the second half of the film: the first thing they agree on
  function filmB() {
    etape = 'film'
    const s = N.sakubei, c = N.chika, O = { x: 61.7, z: 508.3 }, G = { x: 62.3, z: 511.8 }
    // And later, side by side, with the tree in front of them.
    const O2 = { x: 64.1, z: 510.7 }, G2 = { x: 63.6, z: 512.3 }
    etat.sakubei(s), etat.chika(c)
    for (const q of ['okatsu', 'magoichi']) oteTout(N[q]), (N[q].shown = false)
    const ok = compagnon(t, ROLES.okatsu, O.x, O.z, cap(O, G)), ma = compagnon(t, ROLES.magoichi, G.x, G.z, cap(G, O))
    // From here one has to see two old people lean.
    const eux = [s, c], place = () => { vide(t, POIRIER, 4.4, eux), vide(t, DOS_A_DOS, 2.4, eux) }
    place()
    const net = (x, z, p, r) => [0, () => ecarte(t, { x, z }, p, r, eux)]
    t.pose(58.2, 514.9, cap({ x: 58.2, z: 514.9 }, DOS_A_DOS))
    K.vise = { x: 58, z: 511 }
    // To the same side, both of them, each time. Slow enough to keep their faces
    // turned to the tree: above 0.4 m/s a companion looks where he goes.
    const penche = (k) => { ok.va(O.x + 0.62 * k, O.z + 0.1, 0.4, cap(O, G)), ma.va(G.x + 0.62 * k, G.z - 0.1, 0.4, cap(G, O)) }
    const lame = pose(t, scie, { x: 0, y: -50, z: 0 }), bouts = [c, s]
    let marche = false
    t.plan([
      { de: [58, 1.2, 514], vers: [57.05, 0.62, 510.4], de2: [56.75, 1.05, 513.3], vers2: [57.05, 0.95, 510.4], fov: 40, s: 8, quand: [[0, () => (place(), t.pose(60.4, 514.8, 0.8), ecarte(t, { x: 58, z: 514 }, DOS_A_DOS, 1.4, eux))], [7.2, () => (K.vise = { x: 60, z: 515.4 })]], dit: [[1.3, nomme(s), 'Vous les payez combien ?'], [4, nomme(c), 'Quatre pièces.'], [6.1, nomme(s), 'Nous, cinq.']] },
      { de: [60.6, 1.75, 513.5], vers: [62.1, 2.12, 510], fov: 30, s: 3.4, dit: [[0.7, 'kaede', 'Le port n’est pas le même.']], quand: [net(60.6, 513.5, POIRIER, 0.8), [0.7, () => parle('Le port n’est pas le même.')]] },
      { de: [60.1, 1.5, 510.9], vers: [61.9, 1.2, 508.4], fov: 34, s: 4.9, dit: [[0.6, ROLES.okatsu, 'Approchez, que je vous dise ce que je pense.']], quand: [net(60.1, 510.9, O, 0.9), [0, () => (K.vise = { x: 58, z: 511 })], [0.2, () => penche(1)]] },
      { de: [60.3, 1.5, 509.1], vers: [62.2, 1.35, 511.7], fov: 36, s: 4.4, dit: [[0.6, ROLES.magoichi, 'Je ne vous vois pas. Il y a un arbre.']], quand: [net(60.3, 509.1, G, 0.9), [0.2, () => penche(-1)]] },
      { de: [66, 1.35, 510.15], vers: [62, 1.2, 510.05], fov: 46, s: 5, quand: [net(66, 510.15, POIRIER, 2.4), [0, () => penche(1)], [2.3, () => penche(-1)]] },
      { de: [60.1, 1.5, 510.9], vers: [61.7, 1.25, 508.4], fov: 30, s: 2.6, dit: [[0.5, ROLES.okatsu, 'Il gêne.']], quand: [net(60.1, 510.9, O, 0.9), [0, () => { ok.place(O.x, O.z, cap(O, G)), ma.place(G.x, G.z, cap(G, O)) }]] },
      { de: [60.3, 1.5, 509.1], vers: [62.3, 1.5, 511.8], fov: 32, s: 2.6, dit: [[0.3, ROLES.magoichi, 'Il gêne.']], quand: [net(60.3, 509.1, G, 0.9)] },
      { de: [66, 1.35, 510.15], vers: [62, 1.2, 510.05], fov: 42, fov2: 38, s: 3.4, quand: [net(66, 510.15, POIRIER, 2.4)] },
      { de: [61.7, 1.62, 511.5], vers: [63.6, 1.42, 512.3], fov: 38, s: 4, dit: [[0.3, ROLES.magoichi, 'On vous le coupe proprement, madame.']], quand: [[0, () => { ma.place(G2.x, G2.z, cap(G2, POIRIER)), ok.place(O2.x, O2.z, cap(O2, POIRIER)), (K.vise = { x: 64.2, z: 512 }), ecarte(t, { x: 61.7, z: 511.5 }, G2, 0.9, eux) }]] },
      { de: [63.9, 1.6, 512.4], vers: [62, 2, 510], fov: 32, s: 2.6, dit: [[0.3, 'kaede', 'Je suis dedans.']], quand: [[0, () => { ma.place(64.9, 513.4, cap({ x: 64.9, z: 513.4 }, POIRIER)), ecarte(t, { x: 63.9, z: 512.4 }, POIRIER, 0.8, eux) }], [0.3, () => parle('Je suis dedans.')]] },
      { de: [62.2, 1.42, 511.5], vers: [64.1, 1.3, 510.7], fov: 36, s: 4.4, dit: [[0.2, ROLES.okatsu, 'Ça ne prendra pas longtemps, on est deux cents.']], quand: [net(62.2, 511.5, O2, 0.9)] },
      { de: [63.9, 1.6, 512.4], vers: [62, 2, 510], fov: 32, fov2: 27, s: 3.6, dit: [[0.3, 'kaede', 'Moi, j’ai mis six ans à y monter.']], quand: [net(63.9, 512.4, POIRIER, 0.8), [0.3, () => parle('Moi, j’ai mis six ans à y monter.')]] },
      // One camp at each end, and in step for the first time.
      { de: [62.6, 1.1, 517.6], vers: [61.2, 1.15, 511.6], fov: 40, s: 5, quand: [[0, () => {
        marche = true
        vide(t, { x: 60, z: 514.4 }, 3.2, eux), ecarte(t, { x: 62.6, z: 517.6 }, POIRIER, 1.6, eux)
        t.pose(59, 511.4, cap({ x: 59, z: 511.4 }, { x: 60, z: 514.4 }))
        for (const [k, f] of bouts.entries()) {
          b.releve(f), b.libre(f), (f.etat = 'scene'), (f.solide = false), (f.but = null)
          pose_a(f, 55.7 + 1.9 * k, 514.6 - 0.1 * k, EST), (f.but = null)
          b.joue(f, k ? 'porteurAvant' : 'porteur', { fade: 0, tenir: true })
        }
      }]] },
    ], () => { finiFilm = true, (fini = true) })
    t.props.add({ update(dt) {
      if (!marche) return
      const [a, z] = bouts.map((f) => f.p)
      // The gesture holds the feet: the two walkers are moved by hand.
      for (const f of bouts) f.p.x += 1.1 * dt, b.pose(f), (f.p.y = f.gy), t.army.advance(f, 0, 1.1 * dt)
      // The blade hangs from its two handles, teeth down.
      lame.position.set((a.x + z.x) / 2, (a.y + z.y) / 2 + 0.76, (a.z + z.z) / 2), lame.rotation.set(PI / 2, 0, atan2(z.y - a.y, z.x - a.x), 'YZX')
    }, clear() {} })
  }
  let finiFilm = false

  // ---- where the round starts
  for (const k of t.essai ? run.calmes ?? [] : []) if (paires[k]) repose(paires[k])
  for (let k = 0; k < reprise; k++) { const c = sac[k]; etat[c.qui](c.f, c), disque(c.x, c.z) }
  suivant()
  t.foule(0.6)
  t.pose(DEBUT.x, DEBUT.z, cap(DEBUT, POIRIER))

  // The noise is what is left: a circle after the other, one hears paper.
  function bruit(dt) {
    const n = disques.length
    if (etape !== 'calme' && !finiFilm && etape !== 'suspendue') t.foule(clamp((0.28 + 0.62 * (ardeur / 100)) * (1 - 0.085 * n), 0.05, 1))
    for (const q of disques) if (q.sign) q.sign.force += ((q.sign.but ?? 0.42) - q.sign.force) * min(1, dt * 1.6)
    if (n > 1 && (papier -= dt) < 0) { papier = 6.5 - 0.5 * n + 2 * rnd(); const q = disques[floor(rnd() * n)]; t.son.papier?.(d(q, t.hero()), 0.3 + 0.06 * n) }
  }
  const vise = () => {
    const c = i === 8 && !cible?.paire ? { x: 62 + 6 * cos(age * 0.8), z: 511 + 6 * sin(age * 0.8) } : cible?.p
    if (c) phare.x += (c.x - phare.x) * 0.12, (phare.z += (c.z - phare.z) * 0.12), rayon.vise(c.x, c.z)
  }
  let sortie = {}
  function tour(dt, time, input) {
    age += dt
    garde = sortie.view ?? garde
    bruit(dt)
    vise()
    if (fini) return { done: true, hold: true, view: garde }
    if (t.film) return barre(dt * 0.6, t.hero()), { hold: true }
    if (etape === 'jeu') return jeu(dt, input)
    if (etape === 'retour') return retour(dt, input)
    if (etape === 'attend') return attend(dt)
    if (etape === 'calme') { if (age > 3) filmB(); return { text: 'On entend du papier.', meter: clamp(ardeur / 100) } }
    // Kaede closes her bag, and the melee closes under her. No higher: the leaves.
    if (etape === 'suspendue') return age > 3.8 ? { hold: true, failed: 'Tournée suspendue. Je déteste dire ça.' } : { hold: true, view: { from: { x: 67.2 - 0.3 * age, y: pied(66.6, 514.2) + 2.3, z: 514.6 - 0.2 * age }, to: { x: 62, y: L.arbre.fourche.y + 0.75, z: 510 }, fov: 48 } }
    return { hold: true }
  }
  return {
    get etat() {
      const h = t.hero()
      return {
        jeu: 'colis', etape, i, ardeur, calmes: calmes(),
        colis: P.mode === 'rien' || P.mode === 'vol' || main ? null : { x: donne ? donne.sortie.x : P.x, z: donne ? donne.sortie.z : P.z, porte: P.mode === 'bras' && !donne },
        cible: cible ? { x: cible.p.x, z: cible.p.z } : null, paires: paires.map((p) => ({ x: p.x, z: p.z, leve: p.leve, calme: p.calme })), rend: !!donne,
        mains: i >= MAINS && P.mode === 'bras' ? debout().filter((f) => f.appelle && d(f.p, h) < 5).map((f) => ({ x: f.p.x, z: f.p.z })) : [],
      }
    },
    update: (dt, time, input) => (sortie = tour(dt, time, input)),
    watch() {},
    clear() { H.lache(), P.g?.retire() },
  }
})
