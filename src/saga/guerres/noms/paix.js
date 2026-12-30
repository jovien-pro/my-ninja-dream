import { BufferAttribute, BufferGeometry, Matrix4, Mesh, Quaternion, Vector3 } from 'three'
import { acte } from '../theatre.js'
import { double, DEBOUT, LIBRE } from '../double.js'
import { bandes } from '../armee/bande.js'
import { nao } from '../../cast/nao.js'
import { CORPS, quelqu_un } from './gens.js'
import { REVENANTS } from './mains.js'
import { amis, clamp, lisse, loin, mix, xy } from './amis.js'
import { bol, bols, casserole, couverture, gourde } from './objets.js'
import { capitaines } from './capitaines.js'
import { BOL, CIEL, DORT, ENROULE, HERBE, MANGE } from './herbe.js'
import { ombre } from './ombre.js'
import { tamis } from '../armee/nuancier.js'
import { EST, FALAISES, NORD, OUEST, R, SUD, W, cap, ici, libre, local, monte, oeil, plans, soldat } from './lieu.js'

// Fifth moment. The seventh stroke went over empty hands: they had put the bandages
// down to eat. Three hundred people sit in the golden grass, and nobody is missing
// anybody. It is very beautiful, and it is what she wants. Those who come near with
// names in their arms make them get up and walk away, hands over their ears. So one
// becomes a sheepdog: it is by running away from us that they reach whoever calls.
const { hypot, sin, cos, min, max, abs, floor, atan2, exp, PI } = Math
const DEPART = { x: 1.6, z: 59.4, yaw: SUD }, FIN = 155, ILFAUT = 3
const POT = { x: 6.6, z: 63.8 }, TOKUE = { x: -22, z: 81 }, NOUS = { x: -8.4, z: 59.6 }
const COMPTE = { kaede: { id: 'kaede', x: -2.7, z: 64.2 }, rino: { id: 'rino', x: -4.1, z: 64.9 } }
const wrap = (a) => atan2(sin(a), cos(a))

// Who has to go where. `ouvre`: when somebody starts calling them.
const QUI = [
  // The first one is on the straight line between us and who calls him: whoever runs at
  // him like a fool sends him where he should go, and has understood.
  { id: 'sakubei', de: [4.2, 67.4], vers: [8, 77], ouvre: 0 },
  { id: 'pere', de: [12, 84], vers: [-4, 92], ouvre: 24, droit: true },
  { id: 'gombei', de: [-12, 84], vers: [-32, 88], ouvre: 46, porte: true },
  { id: 'masue', de: [20, 91], vers: [35, 89], ouvre: 68, soeur: 'kimie' },
  { id: 'kimie', de: [35, 89], vers: [20, 91], ouvre: 68, soeur: 'masue' },
]
export const CEUX = {
  sakubei: { ...REVENANTS.sakubei, kit: 'libre', affiche: 'Sakubei', syl: 'Sa…', cri: 'Sakubei !', par: 'Chika' },
  gombei: { ...REVENANTS.gombei, affiche: 'Gombei', syl: 'Gom…', cri: 'Gombei ! Je vous dois deux tabourets !', par: 'Tokichi' },
  pere: { nom: 'Papa', kit: 'libre', camp: 0, body: 7, size: 1.05, extra: ['foulard', 'ceinture'], habits: { haut: 0x4c5570, bas: 0x2c3040, cheveux: 0xdcd8cc, peau: 0xe6b894 }, affiche: 'Le vieux monsieur', syl: 'Mon…', cri: 'Papa !', par: 'Sa fille' },
  masue: { nom: 'Masue', kit: 'libre', camp: 1, body: 3, size: 0.98, extra: ['foulard'], habits: { haut: 0xb06a42, bas: 0x4a3830, cheveux: 0x2b201b, peau: 0xe6b894 }, affiche: 'Masue', syl: 'Ma…', cri: 'La la la la la.', par: 'Kimie' },
  kimie: { nom: 'Kimie', kit: 'libre', camp: 0, body: 3, size: 0.94, extra: ['foulard'], habits: { haut: 0x5f7196, bas: 0x4a3830, cheveux: 0x2b201b, peau: 0xe6b894 }, affiche: 'Kimie', syl: 'Ki…', cri: 'La la la la la.', par: 'Masue' },
}
export const APPELLENT = {
  sakubei: { ...REVENANTS.chika, kit: 'libre' },
  pere: { nom: 'Sa fille', kit: 'libre', camp: 1, body: 4, size: 0.97, extra: ['foulard', 'ceinture'], habits: { haut: 0xa8573a, bas: 0x4a3830, cheveux: 0x3a2a22, peau: 0xe6b894 } },
  gombei: { nom: 'Tokichi', kit: 'libre', camp: 0, body: 0, size: 1.02, extra: ['foulard'], habits: { haut: 0x5d6f58, bas: 0x3f4650, cheveux: 0x33261f, peau: 0xd9a27a } },
}

// ---- What is said when a name arrives, one picture each
const RETROUVE = {
  sakubei: [['Chika', 'Sakubei.', 0.4], ['Sakubei', 'J’ai mangé avec des gens charmants. Je ne sais pas qui c’était.', 2.1], ['Chika', 'Prends l’autre poignée.', 5.9], ['Sakubei', 'J’avais oublié que c’était lourd.', 7.8, { mood: 'peine' }]],
  pere: [['Sa fille', 'Papa.', 0.4], ['Le vieux monsieur', 'On ne crie pas.', 1.9], ['Le vieux monsieur', 'Je t’ai demandé si tu attendais quelqu’un.', 4.2], ['Sa fille', 'Oui.', 7.6]],
  gombei: [['Tokichi', 'Gombei ! Je vous dois deux tabourets !', 0.3], ['Gombei', 'Il n’y a personne.', 2.8], ['Gombei', 'Trois.', 5.4], ['Tokichi', 'Vous voyez bien que vous êtes là.', 6.8]],
  masue: [['Masue', 'Aïe. Kimie ?', 0.4], ['Kimie', 'C’est toi qui m’as marché dessus, Masue.', 2.2], ['Masue', 'J’étais si bien, sans toi.', 4.9], ['Kimie', 'Moi aussi. Ne lâche pas.', 7]],
}
const ASSIS = [
  [['Une dame assise', 'On est bien.'], ['Un monsieur assis', 'On est qui ?'], ['Une dame assise', 'On est bien.']],
  [['Un monsieur assis', 'J’ai un petit chausson, dans ma poche.'], ['Une dame assise', 'C’est peut-être le vôtre.'], ['Un monsieur assis', 'Il est vraiment tout petit.']],
  [['Un monsieur assis', 'On s’est déjà vus.'], ['Son voisin', 'Oui. Vous me teniez par le col.'], ['Un monsieur assis', 'On dansait ?'], ['Son voisin', 'Sûrement.']],
  [['Une dame assise', 'Il paraît qu’il y a deux armées.'], ['Sa voisine', 'Où ça ?'], ['Une dame assise', 'Je ne sais pas. On devrait leur garder du riz.']],
  [['Un monsieur assis', 'C’est votre cuillère ?'], ['Son voisin', 'Non, la vôtre.'], ['Un monsieur assis', 'Alors gardez-la.']],
  [['Une dame assise', 'Vous pleurez.'], ['Un monsieur assis', 'Ah bon ? C’est de l’eau. Ça ne fait pas mal.']],
]
const FUIENT = ['Des noms plein les bras ! N’approchez pas, ça s’attrape !', 'La la la la la.', 'Je n’y suis pas !', 'Gardez-le ! Je n’en veux pas !', 'On était si bien !', 'Je n’entends rien, je n’entends rien.']
const TRAVERSE = ['Mon riz !', 'Attention, il y a quelqu’un sous ces noms !', 'Levez-vous ! Ça vient par ici !', 'On mange, nous !']
const PROMENE = ['Je ne fuis pas. Je me promène.', 'Ne courez pas. Il n’y a pas le feu.', 'J’allais justement par là.', 'Après vous. Ah, vous êtes derrière.']
const PORTE = ['Il n’y a personne.', 'C’est fermé.', 'Repassez demain.', 'La porte est juste là. Elle est fermée.']
const TAKERU = [['takeru', 'Ils voulaient savoir comment je m’appelle. J’ai dit : « Takeru. »'], ['hero', 'Et alors ?'], ['takeru', 'Ils sont tous partis. J’ai le riz pour moi.', { mood: 'peine' }]]
const RINO = [['rino', 'Chez moi, il manque un nom. Je le cherche depuis que je sais lire.', { mood: 'peine' }], ['rino', 'Tout à l’heure, pendant une minute, je ne le cherchais plus. C’était reposant.', { mood: 'peine' }], ['hero', 'Je n’ai rien entendu.'], ['rino', 'Merci. J’ai honte.', { mood: 'peine' }]]
// Whoever has looked for that name with her knows it. It is her brother's.
const ITSUKI = [['rino', 'Chez moi, il y a une assiette pour Itsuki.', { mood: 'peine' }], ['rino', 'Tout à l’heure, pendant une minute, j’ai cru qu’elle était de trop. C’était reposant.', { mood: 'peine' }], ...RINO.slice(2)]
// A tune for one string. Nobody knows who has kept it.
const AIR = [[294, 1.1], [349, 0.55], [392, 1.6], [349, 0.55], [294, 0.55], [262, 1.9], [294, 1.1], [392, 0.55], [440, 1.6], [392, 1.1], [349, 2.6], [220, 1.1], [262, 0.55], [294, 2.2], [262, 0.55], [220, 3.4]]

export default acte({ sur: 'La bataille des noms', nom: 'Ne me le dites pas', heure: 1, gens: Object.values(CORPS) }, (t, ctx) => {
  const { b, run, son, ui } = t, S = monte(t), h = t.hasard, mat = ctx.game?.celMat, froid = ombre(t, ctx)
  const memoire = (run.paix ??= { la: [], tokue: false })
  if (!t.essai) memoire.la = [], (memoire.tokue = false)
  run.ramenes = memoire.la.length
  S.loi.coups = t.essai ? 7 : 6
  S.fort = 0.1
  b.ardeur = 0

  // ---- The meadow: rings of people round a bandage somebody has used as a tablecloth
  const garde = [[DEPART.x, DEPART.z, DEPART.x, DEPART.z + 5, 2.2], [POT.x, POT.z, POT.x, POT.z, 3.4], [-3.2, 64.4, -3.2, 64.4, 2.4], [TOKUE.x, TOKUE.z, TOKUE.x, TOKUE.z, 2.8], [NOUS.x, NOUS.z, NOUS.x, NOUS.z, 5.4], ...QUI.map((q) => [...q.de, ...q.vers, 2.2])]
  const pris = (x, z, r) => garde.some(([a, c, a2, c2, l]) => { const dx = a2 - a, dz = c2 - c, u = clamp(((x - a) * dx + (z - c) * dz) / (dx * dx + dz * dz || 1)); return hypot(x - a - dx * u, z - c - dz * u) < l + r })
  const groupes = [], assis = [], tous = []
  let num = 0
  const GESTES = ['assis.mange', 'assis.mange', 'assis.rit', 'assis.tend', 'assis.mange', 'assis.ouvert']
  const pioche = (l) => l[floor(l.length * h())]
  function assoit(f) {
    Object.assign(f, { etat: 'scene', solide: false, assise: true, but: null, regard: null, arme: false, style: '', tenue: pioche(GESTES), retour: null })
    f.tempo = 0.8 + 0.4 * f.grain
  }
  function cercle(x, z, n, trou = null) {
    const g = { i: groupes.length, x, z, gens: [], a: h() * 6.28 }
    for (let i = 0; i < n; i++) {
      const a = (trou ?? g.a) + ((trou === null ? i : i + 1) * 2 * PI) / (trou === null ? n : n + 1) + 0.16 * (h() - 0.5), r = 1.3 + 0.16 * h(), px = x + r * sin(a), pz = z + r * cos(a)
      const f = soldat(t, num & 1, num++, px, pz, cap({ x: px, z: pz }, { x, z }), { kit: 'libre' })
      S.loi.inscrit(f, 'x')
      assoit(f)
      f.place = { x: px, z: pz, yaw: f.yaw }
      f.cercle = g
      g.gens.push(f)
      assis.push(f)
      tous.push(f)
    }
    groupes.push(g)
    return g
  }
  const nous = cercle(NOUS.x, NOUS.z, 5, SUD * 0.75)
  for (const [x0, x1, z0, z1] of [[-13.5, 12.6, 56, 76.5], [-46, 46, 80.6, 100], [-3.6, 3.6, 11, 49]]) {
    const pas = x1 - x0 < 10 ? 7.2 : 6.7
    for (let z = z0; z <= z1 + 0.1; z += pas) for (let x = x0 + (floor(z) & 1 ? 1.6 : 0); x <= x1 + 0.1; x += pas) {
      const u = x + 1.3 * (h() - 0.5), w = z + 1.3 * (h() - 0.5)
      if (pris(u, w, 1.7) || [[-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6], [0, 0]].some(([a, c]) => !libre(u + a, w + c)) || groupes.some((g) => hypot(g.x - u, g.z - w) < 4.6)) continue
      cercle(u, w, 5 + floor(2.6 * h()))
    }
  }
  if (S.g) {
    const B = bandes(S.g, mat, groupes.length)
    t.props.add(B)
    groupes.forEach((g, i) => { const c = 0.95 * cos(g.a), s = 0.95 * sin(g.a); B.pose_(i, { x: g.x - c, z: g.z - s }, { x: g.x + c, z: g.z + s }, { serpente: 0.3 }) })
    vaisselle(S.g)
  }
  // Two bowls for two people, a pot for two rings: one mesh for the whole meadow.
  function vaisselle(parent) {
    const lire = (o) => { let g = null; o.traverse((m) => m.geometry && (g ??= m.geometry)); return g }
    const deux = lire(bols(mat)), pot = lire(casserole(mat)), pose = [], P = new Vector3(), Q = new Quaternion(), U = new Vector3(0, 1, 0), un = new Vector3(1, 1, 1)
    for (const g of groupes) {
      for (let i = 0; i < 3; i++) { const a = g.a + 0.5 + i * 2.1, r = 0.62 + 0.12 * h(); pose.push([deux, new Matrix4().compose(P.set(g.x + r * sin(a), 0, g.z + r * cos(a)), Q.setFromAxisAngle(U, a + h()), un)]) }
      if (g.i & 1) pose.push([pot, new Matrix4().compose(P.set(g.x + 0.12, 0, g.z - 0.1), Q.setFromAxisAngle(U, 6 * h()), un)])
    }
    const noms = Object.keys(deux.attributes), geo = new BufferGeometry(), n = pose.reduce((s, [g]) => s + g.attributes.position.count, 0), index = []
    for (const k of noms) {
      const m = deux.attributes[k], out = new m.array.constructor(n * m.itemSize)
      let at = 0
      for (const [g, M] of pose) {
        const a = g.attributes[k].clone()
        if (k === 'position') a.applyMatrix4(M)
        if (k === 'normal') a.transformDirection(M)
        out.set(a.array, at)
        at += a.array.length
      }
      geo.setAttribute(k, new BufferAttribute(out, m.itemSize, m.normalized))
    }
    let base = 0
    for (const [g] of pose) { if (g.index) for (const i of g.index.array) index.push(base + i); base += g.attributes.position.count }
    if (index.length) geo.setIndex(index)
    parent.add(new Mesh(geo, mat))
  }

  // ---- Those who kept theirs: they stand all round, hands in front of the mouth
  const cris = []
  const bord = [[-44, 101, 44, 101, 34], [-46.5, 82, -46.5, 98, 6], [46.5, 82, 46.5, 98, 6], [-15.4, 56, -15.4, 76, 6], [13.6, 60, 13.6, 78, 6]]
  for (const [x0, z0, x1, z1, n] of bord) for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, x = mix(x0, x1, u) + 0.9 * (h() - 0.5), z = mix(z0, z1, u) + 0.9 * (h() - 0.5)
    if (!libre(x, z) || groupes.some((g) => hypot(g.x - x, g.z - z) < 2.1) || pris(x, z, 0.4)) continue
    const f = soldat(t, i & 1, 150 + num++, x, z, 0, { kit: h() < 0.7 ? 'libre' : 'baton' })
    S.loi.inscrit(f, 'x')
    const g = groupes[floor(h() * groupes.length)]
    Object.assign(f, { etat: 'scene', solide: true, dit: 1e4, tenue: i % 4 === 3 ? 'ecoute' : i % 7 === 5 ? 'regarde' : 'cornet', yaw: cap({ x, z }, g), tempo: 0.8 + 0.5 * f.grain })
    cris.push(f)
    tous.push(f)
  }
  // Three couples, each round their own picnic, for ever: one flees, one follows.
  const rondes = groupes.filter((g) => abs(g.x) > 12 || g.z > 84).filter((g, i, l) => [2, floor(l.length / 2), l.length - 3].includes(i) && !pris(g.x, g.z, 3.4)).map((g) => {
    const un = (gris, a) => {
      const f = soldat(t, gris ? 0 : 1, 150 + num++, g.x + 3.1 * sin(a), g.z + 3.1 * cos(a), 0, { kit: 'libre', body: gris ? 1 : 4 })
      S.loi.inscrit(f, 'x')
      Object.assign(f, { etat: 'scene', solide: false, ...(gris ? { porte: null, gris: 1, cendre: 1, style: 'oreilles', arme: true, tenue: 'oreilles.repos' } : { dit: 1e4 }) })
      tous.push(f)
      return f
    }
    return { g, a: 0, fuit: un(true, 0), suit: un(false, -1) }
  })

  // ---- The five, and those who call them
  const met = ({ geste, ...d }, [x, z], yaw) => { const f = b.recrute({ ...ici(x, z), yaw, ...d }); S.loi.inscrit(f, d.nom); return Object.assign(f, { etat: 'scene', vedette: true, solide: true }) }
  const F = QUI.map((q) => {
    const d = CEUX[q.id], f = met(d, q.de, cap({ x: q.de[0], z: q.de[1] }, DEPART))
    Object.assign(f, { porte: null, gris: 1, cendre: 1 })
    return { ...q, ...d, f, etat: q.porte || q.droit ? 'debout' : 'assis', w: 0, a: f.yaw, cap: f.yaw, saut: 0, calme: 0, dit: 0, peine: 0, appel: 1 + 3 * h(), avec: null, vers: { x: q.vers[0], z: q.vers[1] } }
  })
  const un = (id) => F.find((o) => o.id === id)
  for (const o of F) {
    if (o.soeur) o.avec = un(o.soeur).f
    else {
      const p = o.vers
      o.avec = met(APPELLENT[o.id], [p.x, p.z], cap(p, { x: o.de[0], z: o.de[1] }))
      Object.assign(o.avec, { dit: 1e4, tenue: 'cornet', solide: false })
    }
    o.but = o.soeur ? () => local(un(o.soeur).f.p) : () => local(o.avec.p)
    if (o.etat === 'assis') assoit(o.f), (o.f.tenue = 'assis.mange')
  }
  const tokue = quelqu_un(t, 'tokue', ...xy(TOKUE.x, TOKUE.z), cap(TOKUE, { x: 0, z: 78 }), { kit: 'libre' })
  S.loi.inscrit(tokue, 'Tokue')
  Object.assign(tokue, { etat: 'scene', solide: false, vedette: true, porte: null, gris: 1, cendre: 1, tenue: 'assis.ouvert' })

  // ---- The hero and their friends. Only we have too many names: they may sit down.
  const A = amis(t, ctx, tous, { depart: DEPART }), { H, moi, C } = A
  for (const c of A.eux) c.couleur.met(true, true), (c.occupe = 'pre')
  const N = double(t, { id: 'nao', name: 'nao', look: 'nao', person: nao }, ...xy(0.2, 59.2), SUD)
  if (t.vu) N.objet('d', gourde(mat), { p: [0, -0.1, 0.012], tour: [-1.3, 0, 0] })
  const place = { x: NOUS.x + 1.34 * sin(SUD * 0.75), z: NOUS.z + 1.34 * cos(SUD * 0.75) }
  const Cinq = capitaines(t, ctx, { ...POT, ouvre: OUEST + PI, parent: S.g })
  const drap = S.g && couverture(mat)
  if (drap) drap.visible = false, drap.scale.set(1.04, 1.3, 1.22), S.g.add(drap)
  // What they eat from. Ours is not there until somebody brings it.
  const mien = t.vu ? bol(mat, 0x4f6a6e) : null, TIENS = { p: [0.02, -0.085, -0.02] }
  if (mien) {
    const sien = bol(mat), q = new Quaternion()
    moi.objet('g', mien, TIENS)
    C.takeru.d.objet('g', sien, TIENS)
    mien.visible = false
    // Whatever the wrist does, a bowl of rice stays level.
    t.props.add({ update() { for (const o of [mien, sien]) if (o.visible && o.parent) o.quaternion.copy(o.parent.getWorldQuaternion(q)).invert() }, clear() {} })
  }
  function installe() {
    C.takeru.d.place(...xy(place.x, place.z), cap(place, NOUS)).tient(BOL, { sec: true })
    C.rino.d.place(...xy(COMPTE.rino.x, COMPTE.rino.z), SUD + 0.5).tient(ENROULE(0), { sec: true })
    C.kaede.d.place(...xy(COMPTE.kaede.x, COMPTE.kaede.z), SUD).tient(DEBOUT, { sec: true })
    N.place(...xy(0.2, 59.2), SUD).tient(HERBE, { sec: true })
  }
  installe()

  let etape = 'jeu', temps = 0, k = 0, derniere = null, vite = 0, avant = null, pause = null, vue = null, choisi = null, propos = 6, brouhaha = 2, note = 0, silence = 1, leve_ = 0, conseil = 0, nuit = null, image = 0
  const dits = new Set(), dune = (c, fn) => { if (!dits.has(c)) dits.add(c), fn() }
  const rendus = () => F.filter((o) => o.etat === 'la').length
  const pan = (p) => A.pan(p.x, p.z)

  // ---- Getting up, going back to one's rice
  function debout(f) {
    f.assise = false
    f.solide = true
    f.arme = true
    f.style = 'oreilles'
    f.tenue = 'oreilles.repos'
    f.tempo = undefined
  }
  function leve(f, dans = 0) {
    if (!f.assise || f.leve) return
    f.leve = true
    t.apres(dans, () => {
      f.leve = false
      if (!f.assise || etape === 'film') return
      debout(f)
      const p = local(f.p), a = atan2(p.x - H.x, p.z - H.z) + 0.7 * (h() - 0.5), l = 2.6 + 1.8 * h()
      f.but = { ...ici(p.x + l * sin(a), p.z + l * cos(a)), pace: 2 + 2.4 * h() * min(1, vite / 9), stop: 0.2 }
      f.retour = 4.5 + 4 * h()
    })
  }
  function prés(d) {
    leve_ -= d
    const r = vite > 7 ? 2.3 : 1.25
    for (const g of groupes) {
      const l = hypot(g.x - H.x, g.z - H.z)
      if (l > 26) continue
      if (l < 4.5 && etape === 'jeu' && !pause) {
        for (const f of g.gens) if (f.assise && !f.leve && loin(local(f.p), H) < r) {
          leve(f)
          // Running through the middle of a meal: everybody is up.
          if (vite > 7) for (const o of g.gens) if (o !== f) leve(o, 0.1 + 0.5 * h())
          if (leve_ < 0 && !t.parle) { leve_ = 7; const mot = t.pioche('traverse', TRAVERSE); if (mot) t.crie('Quelqu’un qui mangeait', mot); son.reponse?.('casserole', pan(g), l) }
        }
      }
      for (const f of g.gens) if (f.retour !== null && !f.assise && (f.retour -= d) < 0) {
        f.retour = null
        f.but = { ...ici(f.place.x, f.place.z), yaw: f.place.yaw, pace: 1.3, stop: 0.12, arrive: () => { assoit(f); f.yaw = f.place.yaw } }
      }
    }
    // One of them changes their mind about what to do with a spoon.
    if ((image++ & 7) === 0) { const f = assis[floor(h() * assis.length)]; if (f.assise) f.tenue = pioche(GESTES) }
    for (const q of rondes) {
      const { g } = q, a = (q.a += (d * 1.45) / 3.1), sur = (w) => ici(g.x + 3.1 * sin(w), g.z + 3.1 * cos(w))
      q.fuit.but = { ...sur(a + 0.5), pace: 1.5 }
      q.suit.but = { ...sur(a - 0.6), pace: 1.5 }
    }
  }

  // ---- The sheepdog -------------------------------------------------------------------------
  // Somewhere a body can go: neither a rock, nor the end of the meadow, nor a soup.
  // (and not along the cliffs: from behind them one would see nothing but stone).
  const ouvert = (x, z) => abs(x) < 47.5 && !FALAISES.some(([a, c]) => hypot(a - x, c - z) < 15.6) && z > 52.5 && z < 100 && libre(x, z) && !groupes.some((g) => hypot(g.x - x, g.z - z) < 1.95)
  const TOURNE = [0, 0.4, 0.8, 1.2, 1.7]
  function passe(p, a, cote) {
    for (const k of TOURNE) for (const s of k ? [cote, -cote] : [1]) {
      const u = a + s * k, dx = -sin(u), dz = -cos(u)
      if (ouvert(p.x + 1.1 * dx, p.z + 1.1 * dz) && ouvert(p.x + 2.1 * dx, p.z + 2.1 * dz)) return u
    }
    return a + cote * 2.2
  }
  // Nobody says the same thing twice.
  const crieFuite = (o, l) => { if (o.dit < 0 && !t.parle) { o.dit = 7 + 3 * h(); const mot = t.pioche('fuit' + l[0].slice(0, 9), l); if (mot) t.crie(o.affiche_ ?? 'Quelqu’un qui s’éloigne', mot) } }
  const VENT = ['Courant d’air !', 'Qui est entré ?', 'Par là, il n’y a pas de porte !'], LOURD = ['Une seconde. Elle est lourde.', 'Je souffle. N’en profitez pas.', 'Entrez, à la fin. Non, n’entrez pas.']
  function mene(o, d) {
    const { f } = o, p = local(f.p), dh = hypot(p.x - H.x, p.z - H.z) || 0.01, court = vite > 7, bouge = vite > 0.5
    o.dit -= d
    o.d = dh
    if (o.etat === 'la') return
    if (o.etat === 'assis') {
      if (dh > (court ? 8 : 4.8)) return
      o.etat = 'debout'
      debout(f)
      crieFuite(o, FUIENT)
      return
    }
    const fuite = cap(H, p), but = o.but(), reste = loin(p, but)
    let want = 0, tourne = 5, loupe = fuite
    if (o.saut > 0) o.saut -= d, (want = 5.6), (tourne = 0)
    else if (o.droit) {
      // He does not run. He never has.
      tourne = 2.6
      if (dh < 5.2 && (bouge || dh < 3.6)) want = 1.5, crieFuite(o, PROMENE)
    } else if (o.porte) {
      // Behind his door. He turns it towards us, not very fast: only his back can be
      // pushed, so one has to go round him quicker than he does.
      // And it weighs what a door weighs: he is slower and slower, then he puts it down.
      if (o.souffle > 0) o.souffle -= d
      else if (dh < 7 && (o.las = (o.las ?? 0) + d) > 14) {
        o.souffle = 5
        o.las = 4
        son.toc?.(1), son.metier?.('planche', A.pan(p.x, p.z), dh, 0.7)
        t.dust?.souffle(f.p.x - 0.4 * sin(o.cap), 0.05, f.p.z - 0.4 * cos(o.cap), { n: 6, r: 0.4, size: 0.4, life: 0.9, alpha: 0.3 })
        const mot = !t.parle && t.pioche('lourd', LOURD)
        if (mot) t.crie('Derrière la porte', mot), (o.dit = 5)
      }
      const v = o.souffle > 0 ? 0 : 0.78 - 0.36 * clamp((o.las ?? 0) / 14)
      o.cap += clamp(wrap(cap(p, H) - o.cap), -v * d, v * d)
      const vu = abs(wrap(cap(p, H) - o.cap))
      // While he gets his breath back, any side will do; and what he runs from is behind him.
      if (o.souffle > 0 && o.w > 0.5) o.cap = o.a
      o.protege = !(o.souffle > 0) && vu < 1.85
      f.regard = { x: f.p.x - 3 * sin(o.cap), z: f.p.z - 3 * cos(o.cap) }
      if (dh < 5.4) o.protege ? crieFuite(o, PORTE) : (want = court ? 2.9 : 2.5), !o.protege && crieFuite(o, VENT)
    } else if (dh < (court ? 8.5 : 5.2)) want = court ? 5.2 : bouge || dh < 3.1 ? 2.15 : 0, want && crieFuite(o, FUIENT)
    // Somebody is saying something, over there. It is almost for them.
    if (want && reste < (o.porte ? 13 : 7) && !o.saut) loupe = fuite + clamp(wrap(cap(p, but) - fuite), -0.9, 0.9) * (o.droit ? 0.35 : o.porte ? 0.85 : 0.6)
    o.w += (want - o.w) * (1 - exp(-d * (want > o.w ? 7 : 4)))
    if (o.saut <= 0) o.a += clamp(wrap(loupe - o.a), -tourne * d * (o.w < 0.4 ? 3 : 1), tourne * d * (o.w < 0.4 ? 3 : 1))
    if (o.w > 0.3) {
      o.calme = 0
      o.flane = null
      const u = passe(p, o.a, wrap(cap(p, but) - o.a) > 0 ? 1 : -1)
      f.but = { x: f.p.x - 3 * sin(u), z: f.p.z - 3 * cos(u), pace: o.w, stop: 0.05 }
      f.tenue = o.porte ? null : o.droit ? 'regarde' : 'oreilles.repos'
      if (!o.porte) f.regard = null
    } else {
      f.but = o.flane ? { ...ici(o.flane.x, o.flane.z), pace: 1.25, stop: 0.3 } : null
      o.calme += d
      if (o.droit && dh < 9) f.regard = { x: R.x + H.x, z: R.z + H.z }
      // Nobody after them for a while: they sit down where they are.
      if (!o.porte && !o.droit && o.calme > 7 && ouvert(p.x, p.z)) assoit(f), (o.etat = 'assis'), (o.calme = 0)
    }
    if (reste > 6) o.loin = true
    if (o.loin && reste < (o.droit ? 2.5 : o.soeur ? 2.4 : 3.1) && !t.film && etape === 'jeu') retrouve(o)
  }
  // The first syllable, and nothing more. They jump straight ahead.
  function syllabe(o) {
    t.crie('hero', o.syl)
    moi.joue([[0, DEBOUT, 20], [0.35, LIBRE, 8]], { fin: 0.6 })
    if (o.droit) return void t.apres(0.5, () => t.crie('Le vieux monsieur', t.pioche('sourcil', ['Plaît-il ?', 'Articulez, je vous prie.', 'Oui ? Non ? Bien.']) ?? 'Hm.'))
    if (o.porte && o.protege) return void t.apres(0.5, () => t.crie('Derrière la porte', 'C’est occupé.'))
    if (o.etat === 'assis') o.etat = 'debout', debout(o.f)
    o.saut = 0.72
    o.a = cap(H, local(o.f.p))
    o.w = 4
    son.reponse?.('mot', 0, 1)
    if (h() < 0.5) t.apres(0.35, () => !t.parle && t.crie('Quelqu’un qui s’éloigne', ['Non !', 'Pas ça !', 'La la la !'][floor(3 * h())]))
  }

  // ---- A name, said by somebody who has been looking for its owner ---------------------------
  function retrouve(o) {
    etape = 'film'
    t.tais()
    const s = o.soeur ? un(o.soeur) : null, g = s ? s.f : o.avec, f = o.f
    const p = local(f.p), q = local(g.p), l = loin(p, q) || 1, m = { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 }, u = { x: (p.x - q.x) / l, z: (p.z - q.z) / l }
    for (const v of s ? [o, s] : [o]) {
      v.etat = 'la'
      v.w = 0
      if (!memoire.la.includes(v.id)) memoire.la.push(v.id)
    }
    run.ramenes = memoire.la.length
    // Face to face, at arm's length, in the middle of the picture.
    const e = o.id === 'sakubei' ? 0.72 : 0.5, pf = { x: m.x + u.x * e, z: m.z + u.z * e }, pg = { x: m.x - u.x * e, z: m.z - u.z * e }
    const mets = (v, a, c, tenue) => { Object.assign(v, { but: null, regard: null, assise: false, solide: false, arme: false, style: '', tenue, tempo: undefined }); Object.assign(v.p, ici(a.x, a.z)); b.pose(v); v.yaw = cap(a, c) }
    const nomme = (v) => { const { tenue } = v; S.loi.rends(v, v.vrai, { propage: false }); v.tenue = tenue; v.dit = 1e4 }
    // From the side where one sees the sky, if there is no stone there.
    let cote = [1, -1].find((c) => [2.4, 3.6].every((r) => libre(m.x + u.z * c * r, m.z - u.x * c * r))) ?? 1
    if (cote === 1 && hypot(m.x + u.z * 3 - H.x, m.z - u.x * 3 - H.z) < 1.4 && libre(m.x - u.z * 3.6, m.z + u.x * 3.6)) cote = -1
    const n = { x: u.z * cote, z: -u.x * cote }
    const de = [m.x + n.x * 3.3 - u.x * 0.55, 1.45, m.z + n.z * 3.3 - u.z * 0.55], vers = [m.x + u.x * 0.06, 1.22, m.z + u.z * 0.06], de2 = [m.x + n.x * 2.7 + u.x * 0.2, 1.42, m.z + n.z * 2.7 + u.z * 0.2]
    const loge = { x: m.x + n.x * 4.6, z: m.z + n.z * 4.6 }, L = RETROUVE[s ? 'masue' : o.id], dernier = L.at(-1)
    const avant_ = o.porte ? 'porte.repos' : o.droit ? 'regarde' : 'oreilles.repos', apres = { sakubei: 'scie', pere: 'mene.repos', gombei: 'etreinte' }[o.id] ?? 'etreinte'
    A.fixe({ ...(libre(loge.x, loge.z) ? loge : { x: H.x, z: H.z }), yaw: cap(loge, m) })
    moi.montre(false)
    plans(t, [{
      de, vers, de2, fov: 37, s: dernier[2] + 1.5 + dernier[1].length / 15, net: true, vide: 1,
      quand: [
        [0, () => { mets(f, pf, pg, avant_); if (o.porte) f.arme = true, f.style = 'porte', (f.tenue = null); mets(g, pg, pf, s ? 'oreilles.repos' : 'cornet'); A.degage(de, [m.x - n.x * 3.2, 1.2, m.z - n.z * 3.2], 1.15)() }],
        // The hands come down first; the colour, then the weight of it.
        [s ? 0.3 : 1.1, () => { if (!o.porte) f.tenue = 'ecoute'; g.tenue = s ? 'ecoute' : 'regarde'; son.metier?.('chanvre', 0, 3, 0.4) }],
        [s ? 0.6 : o.porte ? 5.2 : 1.8, () => { nomme(f); if (s) nomme(g) }],
        [o.porte ? 6 : dernier[2] - 1.6, () => { if (o.porte) b.depose(f), (f.style = ''), son.metier?.('planche', 0, 2, 1), son.toc?.(1); f.tenue = apres; g.tenue = apres === 'scie' ? 'scie' : apres === 'mene.repos' ? 'etreinte' : 'etreinte' }],
      ],
      dit: L.map(([who, text, at, extra]) => [at, who, text, extra]),
    }], () => {
      A.rends()
      moi.montre(true)
      A.lache()
      etape = 'jeu'
      propos = 4
      const r = rendus()
      if (r === 1) dune('un', () => t.apres(0.6, () => t.dis([['kaede', 'Un. Ça lui fait mal.', { mood: 'peine' }], ['hero', 'Oui.'], ['kaede', 'Il faut vraiment le faire ? Non. Ne réponds pas. Continue.', { mood: 'doute' }]])))
    })
  }

  // ---- Tokue ----------------------------------------------------------------------------------
  const T = { id: 'tokue', ...TOKUE }, face = { x: TOKUE.x - 1.5 * sin(cap(TOKUE, { x: 0, z: 78 })), z: TOKUE.z - 1.5 * cos(cap(TOKUE, { x: 0, z: 78 })) }
  const sienne = () => (rendus() >= ILFAUT && !memoire.tokue)
  function elle() {
    etape = 'film'
    memoire.tokue = true
    t.tais()
    const u = { x: (face.x - T.x) / 1.5, z: (face.z - T.z) / 1.5 }, n = { x: -u.z, z: u.x }
    const pt = (a, c, y) => [T.x + u.x * a + n.x * c, y, T.z + u.z * a + n.z * c]
    const Elle = 'Une dame assise', sur = (o) => ({ de: pt(2.9, 0.95, 0.96), vers: pt(0.05, 0, 0.66), de2: pt(2.6, 0.84, 0.92), fov: 38, vide: 0.8, net: true, ...o }), hero = (o) => ({ de: pt(-0.75, 0.62, 0.98), vers: pt(1.5, 0, 0.98), de2: pt(-0.68, 0.56, 0.98), fov: 36, vide: 0.8, net: true, ...o })
    const mains = { de: pt(1.02, -0.62, 1.22), vers: pt(0.2, 0.02, 0.4), de2: pt(0.9, -0.5, 1.12), fov: 34, vide: 0.5, net: true }
    const loins = { de: pt(-3.6, 0.9, 1.5), vers: pt(9, -0.8, 0.5), de2: pt(-4.2, 1, 1.62), fov: 46, vide: 1, net: true }
    A.fixe({ ...face, yaw: cap(face, T) })
    moi.tient(HERBE, { sec: true })
    tokue.tenue = 'assis.paumes'
    const libere = () => { A.rends(); moi.tient(LIBRE); A.lache(); etape = 'jeu'; choisi = null; propos = 5 }
    plans(t, [
      { ...sur({ s: 6.3 }), quand: [[0, () => { A.degage(pt(2.9, 0.95, 1), pt(0, 0, 1), 1)() }]], dit: [[0.8, Elle, 'Vous avez le mien. Je le vois à votre bouche.'], [3.9, Elle, 'Ne me le dites pas.']] },
      { ...hero({ s: 1.6 }), dit: [[0.3, 'hero', 'Pourquoi ?']] },
      { ...mains, s: 7.4, dit: [[0.4, Elle, 'Depuis ce matin, elles berçaient. Je ne sais pas qui.'], [4.2, Elle, 'Regardez. Elles se reposent.']] },
    ], () => {
      etape = 'choix'
      choisi = oeil(mains.de2, mains.vers, mains.fov)
      tamis.value = 0 // so near, the crowd would melt away, and she is all we look at
      t.choix(['« Tokue. »', '[S’asseoir à côté d’elle]', '« Quelqu’un vous cherche. »', '« Je vous le garde ? »'].map((nom) => ({ nom })), (i) => {
        run.tokue = ['dire', 'assis', 'cherche', 'garde'][i]
        etape = 'film'
        const cote = pt(-0.1, 0.95, 0)
        plans(t, i === 0 ? [
          { ...hero({ s: 1.5 }), dit: [[0.3, 'hero', 'Tokue.']] },
          { ...sur({ s: 9.6 }), quand: [[0.8, () => { S.loi.rends(tokue, 'Tokue', { propage: false }); tokue.tenue = 'assis.paumes'; tokue.dit = 1e4 }], [2.4, () => { tokue.tenue = 'assis.berce' }]], dit: [[0.9, 'Tokue', 'Ah. Voilà.', { mood: 'peine' }], [3, 'Tokue', 'Vous voyez. Elles recommencent.', { mood: 'peine' }], [5.8, 'Tokue', 'Restez un peu. C’est la moindre des choses.']] },
        ] : i === 1 ? [
          { ...loins, s: 11.5, quand: [[0, () => { A.fixe({ x: cote[0], z: cote[2], yaw: cap(T, face) }); moi.tient(HERBE, { sec: true }); A.degage(loins.de, loins.vers, 0.9)(); silence = 7 }]], dit: [[6.6, Elle, 'Vous ne dites rien.'], [8.6, Elle, 'C’est rare, chez les gens qui savent.']] },
        ] : i === 2 ? [
          { ...hero({ s: 2 }), dit: [[0.3, 'hero', 'Quelqu’un vous cherche.']] },
          { ...sur({ s: 1.7 }), dit: [[0.4, Elle, 'Qui ?']] },
          { ...hero({ s: 2.3 }), dit: [[0.4, 'hero', 'Je ne sais pas encore.']] },
          { ...sur({ s: 4.4 }), dit: [[0.4, Elle, 'Qu’il se dépêche, alors. J’ai froid.']] },
        ] : [
          { ...hero({ s: 1.9 }), dit: [[0.3, 'hero', 'Je vous le garde ?']] },
          { ...sur({ s: 2.5 }), dit: [[0.4, Elle, 'Vous n’allez pas le perdre ?']] },
          { ...hero({ s: 2.2 }), dit: [[0.4, 'hero', 'Je ne perds rien.']] },
          { ...sur({ s: 3.4 }), dit: [[0.4, Elle, 'Alors jusqu’à la nuit.']] },
        ], () => { libere(); if (nuit === 'apres') soir() })
      }, { tait: [1, 12] })
    })
    return {}
  }

  // ---- To sit down as well -------------------------------------------------------------------
  function sAssoit() {
    pause = { t: 0, riz: 0 }
    A.fixe({ x: H.x, z: H.z, yaw: H.yaw })
    moi.marche = false
    moi.tient(HERBE, { vite: 7 })
    const a = H.yaw, de = [H.x + 2.7 * sin(a) + 1.1 * cos(a), 1.5, H.z + 2.7 * cos(a) - 1.1 * sin(a)]
    vue = { k: 0, dep: A.objectif(), la: { de, vers: [H.x - 3.2 * sin(a), 0.75, H.z - 3.2 * cos(a)], fov: 50 } }
    if (!memoire.assis) memoire.assis = true, t.apres(1.5, () => pause && !t.parle && t.crie('hero', 'Une minute.'))
  }
  function seLeve() {
    pause = null
    A.lache()
    if (mien) mien.visible = false
    moi.marche = true
    moi.tient(LIBRE, { vite: 9 })
  }
  function repose(d) {
    pause.t += d
    if (pause.t > 20 && !pause.riz) {
      pause.riz = 1
      const f = assis.filter((o) => o.assise && !o.leve).sort((p, q) => loin(local(p.p), H) - loin(local(q.p), H))[0], a = H.yaw + 0.9
      Object.assign(f, { assise: false, solide: true, tenue: 'regarde', tempo: undefined })
      f.but = { ...ici(H.x - 0.95 * sin(a), H.z - 0.95 * cos(a)), yaw: cap({ x: H.x - sin(a), z: H.z - cos(a) }, H), pace: 1.6, stop: 0.12, arrive: () => {
        if (!pause) return
        b.joue(f, 'genou', { fade: 0.4, tenir: true })
        run.riz = true
        if (mien) mien.visible = true
        moi.tient(BOL, { vite: 7 })
        t.dis([['Quelqu’un', 'Vous n’avez rien mangé.'], ['hero', 'Merci.'], ['Quelqu’un', 'De rien. Vous vous appelez comment ? Non. Ne me le dites pas.']], () => { b.libre(f); f.retour = 0.5 })
      } }
    }
    if (run.riz && pause.riz) moi.tient(floor(pause.t / 1.4) % 3 === 0 ? MANGE : BOL, { vite: 6 })
  }

  // ---- What one hears ------------------------------------------------------------------------
  function ambiance(d) {
    // One string, somewhere.
    if ((silence -= d) < 0) { const [f, s] = AIR[note++ % AIR.length]; silence = s * 0.92; son.corde?.(f, 0, 0.5); if (h() < 0.25) son.corde?.(f / 2, 0.02, 0.22) }
    if ((brouhaha -= d) < 0) {
      brouhaha = 1.6 + 3 * h()
      const g = groupes[floor(h() * groupes.length)], l = loin(g, H)
      if (l < 34) son.rire?.(l, 0.6, h() < 0.5)
      if (h() < 0.4 && cris.length) { const f = cris[floor(h() * cris.length)], p = local(f.p); son.reponse?.('mot', pan(p), loin(p, H)) }
    }
    if (etape !== 'jeu' || pause) return
    // Those who call do it for us: that is how we know where to push.
    for (const o of F) if (o.ouvert && o.etat !== 'la' && (o.appel -= d) < 0) {
      o.appel = 7 + 4 * h()
      const p = o.but(), l = loin(p, H)
      if (!o.soeur) son.reponse?.('mot', pan(p), l)
      if (!t.parle && !o.soeur && l < 34 && (o.d ?? 99) < 16) t.crie(o.par, o.cri)
    }
    if (t.parle || (propos -= d) > 0) return
    if (hypot(H.x - POT.x, H.z - POT.z) < 5.6) { const l = Cinq.parle(); if (l) return (propos = 9), t.dis(l) }
    if (loin(H, place) < 4.6 && !run.dits?.ta) return t.pioche('ta', [1]), (propos = 6), t.dis(TAKERU)
    if (loin(H, COMPTE.rino) < 4.4 && temps > 22 && !run.dits?.ri) return t.pioche('ri', [1]), (propos = 6), t.dis(ctx.save?.quests?.['liens.rino']?.done ? ITSUKI : RINO)
    const g = groupes.find((q) => loin(q, H) < 5.2 && q.gens.every((f) => f.assise)), l = g && F.every((o) => o.etat === 'la' || (o.d ?? 99) > 6) && t.pioche('assis', ASSIS)
    if (l) propos = 8, t.dis(l)
    else propos = 0.6
  }
  // The lines of whoever is watching us do it the wrong way.
  function conseille(d) {
    const g = un('gombei')
    if (g.ouvert && g.etat !== 'la' && g.d < 6 && g.protege && (g.bute = (g.bute ?? 0) + d) > 2.2 && !t.parle) dune('porte', () => t.crie('kaede', 'Il tourne sa porte vers toi ! Tourne plus vite que lui !', { mood: 'peur' }))
    const o = F.filter((q) => q.ouvert && q.etat === 'debout' && q.d < 8 && !q.soeur).sort((p, q) => p.d - q.d)[0]
    if (!o || o.w < 0.5) return void (conseil = 0)
    const reste = loin(local(o.f.p), o.but())
    if (reste > (o.record ??= reste) + 3.5) { conseil += d; if (conseil > 0.6 && !t.parle) { o.record = reste + 6; conseil = 0; const l = t.pioche('conseil', ['De l’autre côté ! Il te fuit. Sers-t’en !', 'Tu l’éloignes ! Fais le tour, sans courir !', 'Mets-toi derrière, et marche.']); if (l) t.crie('kaede', l, { mood: 'peur' }) } } else o.record = min(o.record, reste)
  }

  // ---- The eighth: the sun behind the rocks ----------------------------------------------------
  function soir() {
    etape = 'film'
    nuit = 'film'
    t.tais()
    if (pause) seLeve()
    froid.va(0.8, 5.5)
    silence = 1e3
    const g = groupes.filter((q) => q !== nous && q.z < 78 && q.z > 53).sort((p, q) => loin(p, { x: -8, z: 72 }) - loin(q, { x: -8, z: 72 }))[0] ?? groupes[0]
    const [un_, deux, trois] = g.gens, X = g.x, Z = g.z
    const paires = F.filter((o) => o.etat === 'la' && o.id !== 'kimie'), reste = paires.map((o) => [o, o.soeur ? un(o.soeur).f : o.avec])
    const froids = () => {
      for (const f of assis) if (f !== un_ && f !== deux && f !== trois) t.apres(5 * h(), () => { if (f.assise) f.assise = false, (f.solide = true), (f.tenue = f.grain < 0.45 ? 'oublie' : 'regarde'), (f.tempo = undefined) })
    }
    const trio = () => {
      const pose = (f, x, z, vers, tenue) => { Object.assign(f, { assise: false, solide: false, but: null, regard: null, arme: false, style: '', tenue, tempo: undefined, vedette: true }); Object.assign(f.p, ici(x, z)); b.pose(f); f.yaw = cap({ x, z }, vers) }
      pose(un_, X - 0.62, Z, { x: X + 0.62, z: Z }, 'regarde'), pose(deux, X + 0.62, Z, { x: X - 0.62, z: Z }, 'oublie'), pose(trois, X + 0.1, Z - 1.05, { x: X, z: Z + 1 }, 'regarde')
      for (const f of g.gens.slice(3)) f.shown = false
    }
    const cam = [[X + 1.1, 1.42, Z + 3.4], [X, 1.24, Z - 0.1], [X + 0.6, 1.4, Z + 2.9]]
    let coup = null
    // Two by two, by the sleeve, and behind them everybody who still had a name.
    const serre = () => {
      A.rends()
      for (const f of assis) { const p = local(f.p); if (abs(p.x) < 9 && p.z > 72 && p.z < 92) f.shown = false }
      Cinq.montre(false)
      reste.forEach(([o, g_], i) => {
        const x = (i - (reste.length - 1) / 2) * 2.05, z = 88 - 0.9 * (i & 1)
        for (const [f, s] of [[o.f, -1], [g_, 1]]) { Object.assign(f, { but: null, regard: null, assise: false, solide: false, arme: false, style: '', tenue: s < 0 && o.id === 'pere' ? 'mene.repos' : 'etreinte', dit: 1e4 }); Object.assign(f.p, ici(x + 0.25 * s, z)); b.pose(f); f.yaw = SUD + (s > 0 ? 1.3 : -1.3) }
      })
      cris.slice(0, 30).forEach((f, i) => { const x = -8.6 + 1.95 * (i % 10) + 0.7 * h(), z = 84.8 - 3.1 * floor(i / 10) - h(); Object.assign(f, { dit: 0, regard: null, but: null, tenue: ['regarde', 'cornet', 'ecoute'][i % 3] }); Object.assign(f.p, ici(x, z)); b.pose(f); f.yaw = SUD + 0.6 * (h() - 0.5) })
      for (const f of cris.slice(30)) f.dit = 0
    }
    const NOMS = { sakubei: [['Chika', 'Sakubei !'], ['Sakubei', 'Chika ! Tire !']], gombei: [['Tokichi', 'Gombei !'], ['Gombei', 'Tokichi ! Trois tabourets !']], masue: [['Masue', 'Kimie !'], ['Kimie', 'Masue ! Mon pied !']], pere: [['Sa fille', 'Papa !'], ['Le vieux monsieur', 'On ne crie pas.'], ['Le vieux monsieur', 'Continue.']] }
    const cri = [...paires].sort((p, q) => (p.id === 'pere') - (q.id === 'pere')).flatMap((o) => NOMS[o.id]), dit = cri.map(([w, x], i) => [0.4 + (i * 6.4) / cri.length, w, x])
    plans(t, [
      { de: [-13.5, 1.5, 77.5], vers: [2, 0.6, 66], de2: [-13.2, 2.6, 78.5], fov: 50, s: 5.4, vide: 1, quand: [[0, () => { A.fixe(DEPART), moi.montre(false) }], [0, A.degage([-13.5, 1.5, 77.5], [-9.5, 1.4, 74.6], 1.5)], [1.4, froids]], dit: [[0.5, 'Une dame assise', 'Le soleil est tombé derrière les rochers.'], [3, 'Un monsieur assis', 'On devrait rentrer. Où ça ?']] },
      { de: cam[0], vers: cam[1], de2: cam[2], fov: 40, s: 9.6, vide: 0.9, net: true, quand: [[0, trio], [0, A.degage(cam[0], cam[1], 1.2)]], dit: [[0.4, 'Un indigo', 'C’est ma veste.'], [1.9, 'Un brique', 'Non.'], [3.1, 'Une dame', 'Elle est à qui, alors ?'], [5.6, 'Un indigo', 'Pourquoi vous avez un foulard rouge, vous ?']] },
      { ...A.sur(COMPTE.rino, COMPTE.kaede, { s: 2.6, sens: 1, dit: [[0.9, 'kaede', 'Huit.', { mood: 'peur' }]] }), quand: [[0, () => { C.rino.d.tient(DEBOUT, { sec: true }).tourne(cap(COMPTE.rino, COMPTE.kaede)); C.kaede.d.tient(DEBOUT, { sec: true }).tourne(cap(COMPTE.kaede, COMPTE.rino)) }], [0, A.degage([-4.9, 1.6, 65.4], [-2.7, 1.5, 64.2])], [0.1, () => { coup = S.coup({ vite: 17, dans: 1.2 }) }]] },
      { de: [4.9, 1.8, 93.4], vers: [-0.5, 1.15, 86], de2: [3.5, 1.55, 91.6], fov: 45, s: 8.6, vide: 0.7, net: true, quand: [[0, serre]], dit },
    ], () => { derniere = oeil([3.5, 1.55, 91.6], [-0.5, 1.15, 86], 45); etape = 'fini' })
    return {}
  }

  // ---- Too comfortable
  function perdu() {
    etape = 'perdu'
    k = 0
    t.tais()
    pause = vue = null
    froid.va(0.55, 5)
    A.fixe({ x: H.x, z: H.z, yaw: H.yaw })
    moi.marche = false
    moi.tient(HERBE, { vite: 5 })
    t.apres(0.9, () => moi.tient(DORT, { vite: 3.2, mou: 1 }))
    if (drap) t.apres(2.7, () => { const c = cos(H.yaw), s = sin(H.yaw); drap.position.set(H.x + 0.19 * c - 0.14 * s, 0.02, H.z - 0.19 * s - 0.14 * c); drap.rotation.y = H.yaw; drap.visible = true })
    t.apres(2.9, () => t.dis([['Une dame', 'Vous dormiez si bien.'], ['Une dame', 'On a mis une couverture.']]))
    return { hold: true, view: dessus() }
  }
  const dessus = () => { const e = lisse(k / 5); return oeil([H.x + 1.9, 2.5 + 0.9 * e, H.z + 2.6 + 0.4 * e], [H.x, 0.32, H.z], 44) }

  // ---- How it begins ---------------------------------------------------------------------------
  function commence() {
    etape = 'jeu'
    A.rends()
    A.fixe(DEPART)
    A.lache()
    moi.montre(true)
    moi.tient(LIBRE, { sec: true })
    installe()
  }
  const grise = () => { for (const f of assis) f.porte = null, (f.gris = 1) }
  // Those who came back the first time have not left each other.
  for (const o of F) if (memoire.la.includes(o.id)) {
    o.etat = 'la'
    const g = o.soeur ? un(o.soeur).f : o.avec, p = o.soeur ? { x: 26, z: 88 } : o.vers, s = o.id === 'kimie' ? -1 : 1
    for (const [f, c] of o.soeur ? [[o.f, s]] : [[o.f, 1], [g, -1]]) Object.assign(f, { but: null, assise: false, solide: false, arme: false, style: '', porte: f.vrai, gris: 0, cendre: 0, dit: 1e4, tenue: 'etreinte' }), Object.assign(f.p, ici(p.x + 0.5 * c, p.z)), b.pose(f), (f.yaw = c > 0 ? OUEST : EST)
    if (o.porte) b.depose(o.f), (o.f.style = '')
  }
  if (t.essai) {
    for (const f of assis) f.porte = null, (f.gris = f.cendre = 1)
    commence()
  } else {
    etape = 'film'
    const P = un('pere'), fille = P.avec, K = COMPTE.kaede, Ri = COMPTE.rino
    const deuxAssis = () => {
      const a = { x: P.vers.x - 0.45, z: P.vers.z }, c = { x: P.vers.x + 0.45, z: P.vers.z }
      for (const [f, p] of [[P.f, a], [fille, c]]) Object.assign(f.p, ici(p.x, p.z)), b.pose(f), (f.yaw = NORD + (f === fille ? 0.5 : -0.12)), (f.tenue = f === fille ? 'assis.tend' : 'assis.mange')
    }
    // He gets up afterwards, and goes for a walk. She stays there with two bowls.
    P.flane = { x: P.de[0], z: P.de[1] }
    P.etat = 'debout'
    P.f.porte = null
    let berce = 0
    t.props.add({ update: (dt) => { if (berce > 0) berce -= dt, (tokue.tempo = max(0.02, lisse(berce / 3.4) * 1.05)) }, clear() {} })
    A.fixe({ ...DEPART, yaw: SUD })
    moi.tient(HERBE, { sec: true })
    N.place(...xy(-1.7, 57.4), SUD).tient(DEBOUT, { sec: true })
    C.rino.d.place(...xy(Ri.x, Ri.z), cap(Ri, K)).tient(DEBOUT, { sec: true })
    C.kaede.d.place(...xy(K.x, K.z), cap(K, Ri)).tient(DEBOUT, { sec: true })
    const D = [DEPART.x, DEPART.z], HH = { x: D[0], z: D[1] }, NN = { x: D[0] - 0.95, z: D[1] + 0.05 }
    const bas = groupes.filter((g) => g.z > 80 && g.z < 90 && abs(g.x) < 14).sort((p, q) => abs(p.x) - abs(q.x))[0] ?? groupes[3], [gx, gz] = [bas.x, bas.z]
    let sept = null
    plans(t, [
      // At the height of a bowl, between two meals.
      { de: [gx + 3.4, 0.5, gz + 2.9], vers: [gx - 0.4, 0.5, gz - 0.2], de2: [gx + 1.5, 0.58, gz + 3.5], vers2: [gx - 0.6, 0.52, gz - 0.4], fov: 46, s: 7, vide: 0.5, quand: [[0, () => { moi.montre(false); for (const f of assis) f.dit = 0 }], [0, A.degage([gx + 3.4, 0.5, gz + 2.9], [gx + 0.4, 0.5, gz + 1.7], 0.7)]], dit: [[0.6, 'Un brique', 'Qui a gagné, finalement ?'], [2.7, 'Un indigo', 'La corde. Vous reprendrez du riz ?']] },
      A.sur(Ri, K, { sens: 1, s: 2.9, dit: [[0.3, 'kaede', 'Combien de mains, sur les bandes ?', { mood: 'doute' }]] }),
      { ...A.sur(K, Ri, { sens: -1, s: 6.6, dit: [[0.4, 'rino', 'Aucune. Ils mangent.', { mood: 'calme' }], [2.6, 'rino', 'C’est la première fois de la journée que j’ai les miennes vides.', { mood: 'joie' }]] }) },
      { ...A.sur(Ri, K, { sens: 1, s: 3.6, recul: 0.75, dit: [[0.4, 'kaede', 'Rinô.', { mood: 'peur' }], [2.1, 'rino', 'Kaede.', { mood: 'peur' }]] }), quand: [[0, A.degage([-4.9, 1.6, 65.4], [-2.7, 1.5, 64.2])], [0.1, () => { sept = S.coup({ vite: 17, dans: 0.2 }) }]] },
      // It goes over them like the shadow of a cloud. Nobody stops chewing.
      { de: [15, 11, 104], vers: [-1, 0, 70], de2: [13, 12.6, 107], fov: 52, s: 6.8, dit: [[4.4, 'kaede', 'Sept.', { mood: 'calme' }]] },
      { de: [T0(1.7, 0.5)[0], 1.5, T0(1.7, 0.5)[1]], vers: [TOKUE.x, 1.12, TOKUE.z], de2: [T0(1.5, 0.36)[0], 1.42, T0(1.5, 0.36)[1]], fov: 38, s: 4.6, vide: 0.6, net: true, quand: [[0, () => { berce = 3.4; tokue.tenue = 'metier.berce' }], [0, A.degage([T0(1.7, 0.5)[0], 1.5, T0(1.7, 0.5)[1]], [TOKUE.x, 1.1, TOKUE.z], 1)]] },
      { de: [T0(2.1, -1.3)[0], 0.62, T0(2.1, -1.3)[1]], vers: [TOKUE.x, 0.4, TOKUE.z], de2: [T0(1.9, -1.05)[0], 0.56, T0(1.9, -1.05)[1]], fov: 38, s: 3.4, vide: 0.6, net: true, quand: [[0, () => { berce = 0; tokue.tempo = 0.7; tokue.tenue = 'assis.paumes'; b.libre(tokue) }]] },
      { de: [D[0] + 0.5, 1.25, D[1] - 3.1], vers: [D[0] - 0.7, 0.85, D[1] + 6], de2: [D[0] + 0.3, 1.2, D[1] - 2.7], fov: 48, s: 5.6, vide: 0.8, quand: [[0, () => { moi.montre(true); grise(); N.va(...xy(NN.x, NN.z), 1.7, SUD) }], [0, A.degage([D[0] + 0.5, 1.25, D[1] - 3.1], [D[0] - 0.7, 0.85, D[1] + 3], 0.7)], [1.5, () => N.place(...xy(NN.x, NN.z), SUD).tient(HERBE, { vite: 5 })]], dit: [[2.4, 'nao', 'Regarde. Personne ne pleure.', { mood: 'calme' }]] },
      { ...A.sur(NN, HH, { sens: 1, s: 2.8, ht: 1, vise: 0.88, recul: 0.35, large: 0.95, fov: 40, dit: [[0.4, 'hero', 'On pourrait les laisser.']] }), quand: [[0, () => { A.fixe({ ...HH, yaw: cap(HH, NN) + 0.5 }); moi.tient(HERBE, { sec: true }) }]] },
      { ...A.sur(HH, NN, { sens: -1, s: 2.6, ht: 1, vise: 0.82, recul: 0.35, large: 0.95, fov: 38, dit: [[0.4, 'nao', 'On pourrait.', { mood: 'peine' }]] }), quand: [[0, () => { N.tourne(cap(NN, HH) - 0.5) }]] },
      { de: [P.vers.x + 1.5, 1.02, P.vers.z - 3.3], vers: [P.vers.x, 0.66, P.vers.z], de2: [P.vers.x + 1.1, 0.98, P.vers.z - 2.8], fov: 42, s: 7.6, vide: 0.8, net: true, quand: [[0, deuxAssis], [0, A.degage([P.vers.x + 1.5, 1.02, P.vers.z - 3.3], [P.vers.x, 0.66, P.vers.z], 1.2)]], dit: [[0.5, 'nao', 'Le monsieur, là-bas. Il est assis à côté de sa fille.', { mood: 'peine' }], [4, 'nao', 'Il lui a demandé si elle attendait quelqu’un.', { mood: 'peine' }]] },
    ], () => {
      grise()
      for (const f of assis) f.cendre = 1
      fille.tenue = 'cornet'
      P.f.tenue = 'regarde'
      Object.assign(P.f.p, ici(P.vers.x + 1, P.vers.z - 0.5)), b.pose(P.f)
      commence()
      t.apres(0.8, () => t.dis([['nao', 'Alors on fait comment ?'], ['hero', 'On les rend à ceux qui les cherchent.']]))
    })
  }
  function T0(a, c) { const y = tokue.yaw, u = { x: -sin(y), z: -cos(y) }, n = { x: -u.z, z: u.x }; return [TOKUE.x + u.x * a + n.x * c, TOKUE.z + u.z * a + n.z * c] }

  let tic = 0
  return {
    get etat() { return { paix: true, etape, F, H, A, S, T: sienne() ? TOKUE : null, temps, pause, vite, k, run, groupes, rendus } },
    update(dt, time, i) {
      A.suis(dt)
      const d = dt * b.tempo, p = { x: H.x, z: H.z }
      if (avant && dt > 0) vite += (min(16, hypot(p.x - avant.x, p.z - avant.z) / dt) - vite) * (1 - exp(-dt * 12))
      avant = p
      S.rumeur = etape === 'fini' || nuit === 'film' ? max(0.05, S.rumeur - 0.05 * dt) : 0.2
      Cinq.update(d, time)
      prés(d)
      if ((tic += d) > 0.5) {
        tic = 0
        const e = floor(time * 1.1) % 4
        if (etape !== 'film') C.takeru.d.tient(e === 0 ? MANGE : BOL, { vite: 6 }), C.rino.d.tient(ENROULE(e & 1 ? 1 : 0), { vite: 6 }), C.kaede.d.tourne(cap(COMPTE.kaede, H)), N.tient(floor(time / 6) % 3 ? HERBE : CIEL, { vite: 4 })
      }
      if (etape === 'fini') return { done: true, hold: true, view: derniere }
      ambiance(d)
      if (t.film) return {}
      if (etape === 'choix') return { hold: true, view: choisi }
      if (etape === 'perdu') {
        k += dt
        if (k > 6.6) return { hold: true, failed: 'Tout le monde est bien, ici. C’est exactement ce qu’elle voulait.' }
        return { hold: true, view: dessus() }
      }
      if (etape !== 'jeu') return { hold: true, ...(derniere ? { view: derniere } : {}) }
      temps += d
      const n = rendus()
      F.forEach((o, j) => { o.ouvert ||= temps > o.ouvre || n >= (o.soeur ? 3 : j) })
      for (const o of F) if (etape === 'jeu') mene(o, d)
      if (etape !== 'jeu' || t.film) return {}
      conseille(d)
      if (n === 5 && memoire.tokue && !t.parle) temps = max(temps, FIN - 6)
      if (temps > FIN - 1 && !t.parle) {
        if (n < ILFAUT) return perdu()
        if (!memoire.tokue) return (nuit = 'apres'), elle()
        return soir()
      }

      // ---- What is in front of us
      ui.etat.touche = null
      const vus = F.filter((o) => o.ouvert && o.etat !== 'la').sort((a, c) => a.d - c.d), pres = vus[0], t_ = sienne(), dT = loin(H, TOKUE)
      if (pause) {
        repose(d)
        vue.k = min(1, vue.k + dt / 1.1)
        if (i.pressed || ((abs(i.x) > 0.5 || abs(i.y) > 0.5) && pause.t > 0.8)) seLeve()
        ui.etat.touche = pause ? { text: 'Appui : te relever' } : null
        return { hold: true, view: A.vue(vue.dep, vue.la, vue.k), text: 'On est bien, ici.', meter: 1 - temps / FIN }
      }
      if (vue) {
        if ((vue.k -= dt / 0.35) > 0) return { hold: true, view: A.vue(vue.dep, vue.la, vue.k), text: '', meter: 1 - temps / FIN }
        vue = null
      }
      if (t_ && dT < 3.4 && !t.parle) return elle()
      if (t_) dune('voit', () => t.apres(1, () => !t.parle && t.crie('kaede', 'Près des rochers. La dame qui berçait. Regarde ses bras.', { mood: 'peine' })))
      const cible = vus.find((o) => o.d < 6.5 && !(o.porte && o.protege && o.d > 5))
      if (cible) ui.etat.touche = { text: cible.droit ? 'Appui : l’appeler' : 'Appui : dis la première syllabe, il bondira' }
      else if (!pres || pres.d > 11) ui.etat.touche = temps > 30 ? { text: 'Appui : t’asseoir un moment' } : null
      if (i.pressed) {
        if (cible) syllabe(cible)
        else if ((!pres || pres.d > 6.5) && !(t_ && dT < 7)) sAssoit()
      }
      // The mark is on the one to push, and as soon as we push, on where to push them.
      const pousse = vus.find((o) => o.d < 9 && o.etat === 'debout' && o.calme < 2.5)
      const target = t_ && (!pousse || dT < 14) ? { name: 'La dame qui berçait', ...ici(TOKUE.x, TOKUE.z) } : pousse ? { name: pousse.soeur ? 'Sa sœur' : pousse.par + ' appelle', ...ici(pousse.but().x, pousse.but().z) } : pres ? { name: pres.affiche, x: pres.f.p.x, z: pres.f.p.z } : null
      const text = temps < 14 && !n ? 'Ils s’éloignent de toi. Passe derrière, et pousse-les vers ceux qui les appellent.' : temps > FIN - 30 && n < ILFAUT ? `Le soleil descend. Ramenés : ${n} sur 5, il en faut trois.` : `Marche, ils marchent. Cours, ils courent. Ramenés : ${n} sur 5.`
      return { text, meter: 1 - temps / FIN, ...(target ? { target } : {}) }
    },
    clear() {
      if (t.b) b.tempo = 1, (b.ardeur = 1)
      A.clear()
      ui.etat.prenom = ui.etat.touche = null
    },
  }
})
