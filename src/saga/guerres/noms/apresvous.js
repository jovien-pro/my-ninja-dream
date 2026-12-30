import { acte } from '../theatre.js'
import { double, pose, DEBOUT, LIBRE } from '../double.js'
import { bandes } from '../armee/bande.js'
import { tambour } from '../armee/decor.js'
import { ROLES } from '../crue/gens.js'
import { vrai } from '../crue/aube.js'
import { nao } from '../../cast/nao.js'
import { CORPS, MAIGRE, SIX, quelqu_un } from './gens.js'
import { BOSSE, SALUT } from './enchante.js'
import { REVENANTS } from './mains.js'
import { CEUX, APPELLENT } from './paix.js'
import { BANNIERE, TRENTE, QUI } from './trente.js'
import { AUTRES, MAT, NOTRES, PAS, RONDES_, place } from './douze.js'
import { amis, clamp, lisse, loin, mix, xy } from './amis.js'
import { balai, bobine, bol, gourde, hachoir, hampe, pansement, rouleau } from './objets.js'
import { HERBE } from './herbe.js'
import { NOTRE, RONDES } from './rondes.js'
import { NORD, SUD, OUEST, EST, W, cap, ici, local, monte, oeil, plans, soldat } from './lieu.js'

// Last moment. The bell goes on, all by itself, over people who pass each other rice:
// it is played with the rule of the last ring, and nobody looks up. Then it stops. This morning four hundred people wanted to go down first. They have
// made a lane, and there is one thing left to do in it: what was asked in the first
// moment, with the same button. It does not ward anything off any more.
const { hypot, sin, cos, min, max, abs, floor, exp, PI, atan2 } = Math, wrap = (a) => atan2(sin(a), cos(a))
const DEPART = 44, SEUIL = 1.3, HAIE = 2.35, LARGE = 1.5, FUT = { x: -3, z: 9 }
const TAKERU = 0, NOUS = 1, NAO = 2, RINO = 3, KAEDE = 4, OREN = 5, TOKUE = 6

// ---- Bodies
const TEND = pose(RONDES_[0], { torse: [0, 0, 0], tete: [0.16, 0.12, 0.1] })
const PAUME = pose(DEBOUT, { torse: [-0.06, 0, 0], tete: [-0.3, 0.05, 0], d: [0.04, 0.4, -0.3, 0.9, -0.6, 0.1, 1.2, 0.5, 0.5], g: [-0.24, 0, -0.06, -0.8, -0.2, 0.6, 0, 0, 0.2] })
const POCHE = pose(DEBOUT, { torse: [-0.05, -0.06, 0], tete: [-0.12, 0, 0], d: [0.2, 0.02, -0.12, 0.9, -0.1, 0.5, 0.4, 0, 0.8] })
// On the second step: the ground is where the feet are.
export const SUR_MARCHE = pose(HERBE, { hanches: [0, 0.47, 0.1, 0.02, 0, 0], torse: [-0.26, 0, 0], tete: [0.04, 0, 0], g: [-0.1, 0.1, -0.36, -1, -0.4, 0.3, 0, 0.3, 0.4], d: [0.1, 0.12, -0.36, 1, -0.4, 0.3, 0, 0.3, 0.4], pg: [-0.14, 0, -0.44, 0.2, 0], pd: [0.15, 0, -0.38, -0.2, 0] })

// ---- What they say when somebody bows to them. One line each, and it is theirs.
const SIEN = {
  Ranko: 'Ranko. Coiffeuse. Repassez, vraiment.', Kumeji: 'Kumeji. J’ai attendu, ça a mordu.', Wahei: 'Wahei. Cordier. Je recule, passez.', Suekichi: 'Suekichi. Vous n’avez plus de trace.',
  Chika: 'Chika. J’ai retrouvé l’autre bout de la scie.', Sakubei: 'Sakubei. L’autre bout, c’est moi.', Gombei: 'Gombei. J’ai rendu la porte. Il reste à trouver la maison.', Isokichi: 'Isokichi. Vous êtes à l’heure.', Magoichi: 'Magoichi. J’ai posé ma brique. Ne le répétez pas.',
  Kuni: 'Kuni. Potière. Je n’ai rien cassé.', Matsuzo: 'Matsuzo. La barrière est levée.', Otane: 'Otane. L’encre, ça ne part pas. Gardez-la.', Ginzo: 'Ginzo. Je vous avais dit que c’était lourd.', Kisaku: 'Kisaku. Finalement, je vous serre la main.',
  Teiji: 'Teiji. J’ai une lettre. Elle est pour moi.', Komako: 'Komako. Tenez, des graines. C’est du radis.', Torazo: 'Torazo. Je ne pousse plus personne.', Ohisa: 'Ohisa. Vous avez mangé, au moins ?', Kaneyo: 'Kaneyo. Le dos droit, même en bas.',
  Sutezo: 'Sutezo. Son balai, il le jette ?', Naoe: 'Naoe. Absente ce matin. Présente ce soir.', Hidezo: 'Hidezo ! Pardon. Hidezo.', Haruyo: 'Haruyo. Vous respirez mieux.', Masakichi: 'Masakichi. Le troisième pilier penche. Pas moi.',
  Shigezo: 'Shigezo. Cette fois, j’en suis sûr.', Tsuyako: 'Tsuyako. Vous saluez en mesure.', Kakichi: 'Kakichi, passeur. Allez-y. C’est mon métier.', Ryokichi: 'Ryokichi. Et vous, je sais.', Toyo: 'Toyo. Reposez cette voix, maintenant.',
  Heiji: 'Heiji. C’est le soir. J’allume.', Eizo: 'Eizo. J’ai fini ma ronde. J’en ai une autre.', Kimie: 'Kimie. Celle qui chante faux, c’est elle.', Masue: 'Masue. Celle qui chante faux, c’est moi.',
}
const CHERCHENT = [(n) => `${n}, je crois. On vérifie demain.`, (n) => `On m’a écrit ${n} sur la main. Je me fais confiance.`]
const APRES = [['Ranko', 'Après vous.'], ['Un soldat', 'Je n’en ferai rien.'], ['Kakichi', 'Mais si, mais si.'], ['Une soldate', 'Vous étiez là avant.'], ['Un soldat', 'Justement.']]

export default acte({ sur: 'La bataille des noms', nom: 'Après vous', heure: 2, gens: Object.values(CORPS) }, (t, ctx) => {
  const { b, run, son, ui } = t, S = monte(t, { tambour: false }), h = t.hasard, mat = ctx.game?.celMat, flags = ctx.save?.flags ?? {}, moiNom = ctx.save?.name || 'Toi'
  S.loi.coups = 12
  S.fort = 0
  const tous = [], dits = new Set(), dune = (c, fn) => { if (!dits.has(c)) dits.add(c), fn() }

  // ---- Who stands in the lane, from the forecourt to the stairs ---------------------------------
  const la = run.paix?.la ?? ['sakubei', 'gombei', 'masue', 'kimie'], tenus = run.trente?.tenus ?? ['Kuni', 'Otane', 'Kisaku', 'Komako', 'Kakichi', 'Ryokichi', 'Shigezo'], perdus = (run.trente?.perdus ?? []).filter((n) => QUI[n] && n !== 'Kenta')
  const kenta = !!(run.kenta || run.trente?.kenta), faux = Object.fromEntries((run.faux ?? []).map((q) => q.split(':'))), rentres = run.ronde_?.la ?? ['suekichi', 'wahei', 'kumeji', 'eizo']
  let melange = 0, cherche_ = 0
  const six = (id) => {
    const nom = SIX[id]?.nom ?? REVENANTS[id].nom, autre = faux[id], perdu = ['suekichi', 'wahei', 'kumeji'].includes(id) && !rentres.includes(id)
    // Whoever was given somebody else's name has to put it down first.
    return { id, nom, dit: autre ? (melange++ ? `${autre}. On me l’a prêté, je le rends. ${nom}.` : `${autre}. Non. Attendez. ${nom}.`) : perdu ? ['Je l’ai sur le bout de la langue. N’aidez pas.', 'Ça commence comme une toux. Demain, sûrement.', 'On m’attend dans une ronde. C’est déjà un renseignement.'][cherche_++ % 3] : SIEN[nom], muet: perdu && !autre }
  }
  const trente = (nom) => ({ nom, dit: SIEN[nom] }), ami = (qui, dit, mood) => ({ qui, dit, mood })
  // The best answers first: those who were waiting for this one since this morning.
  const mieux = ['Kisaku', 'Ryokichi', 'Kakichi', 'Otane', 'Masakichi', 'Shigezo', 'Hidezo', 'Naoe', 'Haruyo', 'Komako', 'Torazo', 'Teiji', 'Sutezo', 'Kuni', 'Matsuzo', 'Kaneyo', 'Ohisa', 'Tsuyako', 'Ginzo'].filter((n) => tenus.includes(n))
  const manques = perdus.slice(0, 2).map((nom, k) => ({ nom: '', dit: CHERCHENT[k](nom), corps: nom })), M = [...mieux]
  const retour = la.includes('pere') ? { nom: 'Le vieux monsieur', d: CEUX.pere, dit: 'On ne crie pas. Voilà. C’est mieux.' } : la.includes('kimie') || la.includes('masue') ? { nom: la.includes('kimie') ? 'Kimie' : 'Masue', d: la.includes('kimie') ? CEUX.kimie : CEUX.masue, dit: SIEN[la.includes('kimie') ? 'Kimie' : 'Masue'] } : { nom: 'Sa fille', d: APPELLENT.pere, dit: 'Je cherche un monsieur très poli. Il va vous saluer.' }
  const LISTE = [
    six('ranko'), { nom: 'Heiji', dit: SIEN.Heiji, corps_: [7, 1] }, trente(M.shift() ?? 'Toyo'), six('kumeji'), manques[0], trente(M.shift()), six('suekichi'), six(la.includes('gombei') ? 'magoichi' : 'isokichi'),
    trente(M.shift()), retour, six('wahei'), trente(M.shift()), run.revenants === undefined || run.revenants > 1 ? six('chika') : null, manques[1], trente(M.shift()),
    run.douze ? { nom: 'Quelqu’un', blanc: true, dit: 'Je ne sais toujours pas. Mais j’ai une place.' } : null, { ...six('tokue'), dit: 'Tokue. Nourrice.' },
    ami('rino', 'Rinô. Il reste du miel.', 'joie'), ami('takeru', `Takeru. Et toi, c’est ${moiNom}. Sans regarder.`, 'joie'), ami('kaede', 'Kaede. Ne t’arrête pas pour moi. Bon. Si.', 'ruse'), ami('oren', 'Oren. J’écoute, là.', 'calme'),
    ami('maigre', 'J’ai fini de balayer.', 'calme'), kenta ? { nom: 'Kenta', dit: 'Kenta.' } : null,
  ].filter((q) => q && (q.nom !== undefined || q.qui) && q.dit)
  // One on the left, one on the right. The drum keeps its own place, and its drummer.
  const pasZ = (DEPART - 3 - 3.2) / (LISTE.length - 1)
  LISTE.forEach((q, k) => { q.z = DEPART - 3 - k * pasZ; q.s = k % 2 ? 1 : -1; q.x = q.s * HAIE })
  const o_ = LISTE.find((q) => q.qui === 'oren'), voisin = LISTE.reduce((p, q) => (q !== o_ && q.s < 0 && abs(q.z - FUT.z) < abs(p.z - FUT.z) ? q : p), { z: 99 })
  if (o_) { if (o_.s > 0 && voisin.s) voisin.s = 1, voisin.x = HAIE; Object.assign(o_, { s: -1, x: -HAIE + 0.1, z: FUT.z - 0.75 }) }

  // ---- Four hundred people: a ring to begin with, and a place in the lane -------------------------
  const rondes = RONDES.map((r, i) => ({ ...r, i, gens: [], lampe: null }))
  const assied_ = (f, a) => { f.yaw = a; f.vx = f.vz = 0; b.joue(f, 'ronde.repos', { fade: 0.3, tenir: true, vite: 0.75 + 0.5 * f.grain }) }
  const cree = (q, x, z, yaw) => {
    if (q.id && SIX[q.id]) return quelqu_un(t, q.id, ...xy(x, z), yaw, { kit: 'libre' })
    const d = q.d ?? (q.id && REVENANTS[q.id])
    if (d) { const { affiche, syl, cri, par, geste, ...o } = d; return b.recrute({ ...ici(x, z), yaw, ...o, kit: 'libre' }) }
    if (q.blanc) return soldat(t, 1, 158, x, z, yaw, { kit: 'libre', body: 0, size: 1.02, extra: ['foulard'], habits: { haut: 0x96805e, bas: 0x4a4038, cheveux: 0x6d5a48, peau: 0xe0ac84 } })
    if (q.nom === 'Heiji') return soldat(t, 0, 156, x, z, yaw, { kit: 'libre', body: 7, nom: 'Heiji' })
    const nom = q.corps ?? q.nom, n = TRENTE.indexOf(nom), habits = nom === 'Toyo' ? { size: 0.88, extra: ['foulard', 'ceinture'], habits: { haut: 0x7a6f8c, bas: 0x4a4356, cheveux: 0xe9e4d8, peau: 0xe6b894 } } : nom === 'Kenta' ? { size: 1, habits: { haut: 0x5f7196, bas: 0x3f4650, cheveux: 0x2b201b, peau: 0xe6b894 } } : {}
    return soldat(t, n & 1, 180 + n, x, z, yaw, { kit: 'libre', body: QUI[nom][1][n % QUI[nom][1].length], nom, ...habits })
  }
  const debout = LISTE.filter((q) => !q.qui), PLACES = []
  // Five rows on each side, and nobody inside the drum, the pole or the lamps.
  for (let k = 0; PLACES.length < 372 && k < 60; k++) for (const s of [-1, 1]) for (let r = 0; r < 5; r++) {
    const z = DEPART - 1 - k * 1.02 + 0.3 * (h() - 0.5) + (r % 2) * 0.45, x = s * (HAIE + 0.12 + r * 0.86 + 0.16 * (h() - 0.5))
    if (z < 0.8 || (s < 0 && hypot(x - FUT.x, z - FUT.z) < 1.5) || hypot(x - MAT[0], z - MAT[1]) < 0.7 || (r === 0 && LISTE.some((q) => q.s === s && abs(q.z - z) < 0.62))) continue
    PLACES.push({ x, z, s, r })
  }
  const proches = rondes.map((r) => r.i).sort((p, q) => loin(rondes[p], NOTRE) - loin(rondes[q], NOTRE)), VOISIN = rondes.findIndex((r) => r.x === 4.7 && r.z === 53.6)
  let nD = 0, nP = 0
  for (const i of proches) for (let j = 0; j < 10; j++) {
    if (i === VOISIN && j === 2) continue // the tall man has been given a place there
    const r = rondes[i], p = place(r, j * PAS), nomme = (j === 1 || j === 9 || j === 6) && nD < debout.length ? debout[nD++] : null, file = nomme ?? PLACES[nP++]
    if (!file) continue
    const f = nomme ? cree(nomme, p.x, p.z, p.yaw) : soldat(t, nP & 1, floor(nP / 2) % 150, p.x, p.z, p.yaw, { kit: 'libre' })
    Object.assign(f, { etat: 'scene', solide: false, vedette: !!nomme, place: p, file })
    S.loi.inscrit(f, nomme?.nom || '')
    f.dit = 1e9
    if (nomme) nomme.f = f
    assied_(f, p.yaw)
    r.gens.push(f), tous.push(f)
  }
  const B = S.g ? bandes(S.g, mat, RONDES.length + 1) : null
  if (B) {
    t.props.add(B)
    let prenom = 0
    for (const r of rondes) B.rond(r.i, { x: r.x, y: 0.93, z: r.z, r: 2.06, a: -PAS / 2, creux: 0.03 }), B.ecris(r.i, r.gens.map((f) => (typeof f.porte === 'string' && f.porte) || AUTRES[prenom++ % AUTRES.length]))
    B.rond(RONDES.length, { x: NOTRE.x, y: 0.93, z: NOTRE.z, r: 2.06, a: -1.5 * PAS, creux: 0.03 })
    B.ecris(RONDES.length, ['Takeru', moiNom, 'Nao', 'Rinô', 'Kaede', 'Oren', 'Tokue', 'Gombei', 'Isokichi', 'Magoichi'])
  }
  for (const r of rondes) r.lampe = t.lanterne({ sorte: 1, ...ici(r.x, r.z), taille: 0.85, feu: 1, force: 0.75 })
  // One between each pillar. Somebody lights them in the evening: it is his trade.
  const allee = []
  for (let k = 0; k < 7; k++) for (const s of [-1, 1]) allee.push({ z: 39.2 - k * 5.9, l: t.lanterne({ sorte: 0, ...ici(s * 6.9, 39.2 - k * 5.9), taille: 1.1, feu: 0, force: 1.1, rang: 0.7 }) })

  // ---- Us
  const A = amis(t, ctx, tous, { depart: { ...NOTRES[NOUS] }, ou: { rino: NOTRES[RINO], kaede: NOTRES[KAEDE], takeru: NOTRES[TAKERU] } }), { H, moi, C } = A
  for (const c of A.eux) c.occupe = 'allee', c.couleur.met(true, true), c.d.tient(RONDES_[0], { sec: true })
  const N = double(t, { id: 'nao', name: 'nao', look: 'nao', person: nao }, ...xy(NOTRES[NAO].x, NOTRES[NAO].z), NOTRES[NAO].yaw)
  const O = flags['vallee.apres'] === 'manteau' && t.vu && typeof document !== 'undefined' ? vrai(t, ROLES.oren, ...xy(NOTRES[OREN].x, NOTRES[OREN].z)) : double(t, 'oren', ...xy(NOTRES[OREN].x, NOTRES[OREN].z), NOTRES[OREN].yaw)
  const K = double(t, 'kiyose', ...xy(4, -6), SUD + 0.5), siege = place(rondes[VOISIN], 2 * PAS), G = double(t, MAIGRE, ...xy(siege.x, siege.z), siege.yaw), bavard = rondes[VOISIN].gens.find((f) => f.place && abs(wrap(f.place.yaw - 3 * PAS)) < 0.01)
  O.place(...xy(NOTRES[OREN].x, NOTRES[OREN].z), NOTRES[OREN].yaw).tient(RONDES_[0], { sec: true }), N.tient(RONDES_[0], { sec: true }), G.tient(RONDES_[0], { sec: true })
  K.tient(HERBE, { sec: true })
  const DOUBLES = { rino: C.rino.d, takeru: C.takeru.d, kaede: C.kaede.d, oren: O, maigre: G }
  const tokueD = LISTE.find((q) => q.id === 'tokue'), tokue = tokueD.f
  const nos = [['gombei', 7], ['isokichi', 8], ['magoichi', 9]].map(([id, k]) => {
    const q = LISTE.find((v) => v.id === id)
    const f = q?.f ?? cree({ id }, NOTRES[k].x, NOTRES[k].z, NOTRES[k].yaw)
    if (!q) S.loi.inscrit(f, REVENANTS[id].nom), Object.assign(f, { etat: 'scene', solide: false, vedette: true, dit: 1e9, file: { x: (k - 8) * 1.1 + 4.4, z: 0.4, s: 1, r: 2 } }), tous.push(f)
    Object.assign(f.p, ici(NOTRES[k].x, NOTRES[k].z)), b.pose(f), assied_(f, NOTRES[k].yaw)
    return f
  })
  // She was in our ring. Somebody else can have the one she was given above.
  Object.assign(tokue.p, ici(NOTRES[TOKUE].x, NOTRES[TOKUE].z)), b.pose(tokue), assied_(tokue, NOTRES[TOKUE].yaw)
  const tetsuzo = quelqu_un(t, 'tetsuzo', ...xy(0, -3), SUD, { kit: 'libre' })
  S.loi.inscrit(tetsuzo, 'Tetsuzô'), tous.push(tetsuzo), Object.assign(tetsuzo, { etat: 'scene', solide: false, vedette: true, dit: 1e9, tenue: 'regarde' })

  let sec = null, tas = null, linge = null, bob = null
  if (S.g) {
    const fut = tambour(S.g, mat, { fendu: true }), noue = pansement(mat), bois = hampe(mat, TRENTE)
    fut.add(noue)
    fut.position.set(2.42, 0, 42.3), (fut.rotation.y = cap({ x: 2.42, z: 42.3 }, NOTRES[OREN]))
    sec = fut
    t.props.add({ update: (dt) => fut.battre?.(dt), clear() {} })
    bois.position.set(MAT[0], 0, MAT[1]), S.g.add(bois), t.props.add({ update() {}, clear() { bois.traverse((o) => o.userData.jette?.()) } })
    N.objet('d', gourde(mat), { p: [0, -0.1, 0.012], tour: [-1.3, 0, 0] })
    K.objet('g', hachoir(mat), { p: [0, -0.12, 0], tour: [1.2, 0, 0.2] })
    // Clean steps, and what cleaned them.
    tas = balai(mat), tas.position.set(1.5, 1.1, -3.12), (tas.rotation.x = -0.12), S.g.add(tas)
    linge = rouleau(mat), (linge.visible = false), S.g.add(linge)
    bob = bobine(mat), (bob.visible = false), bob.scale.setScalar(1.35), moi.objet('d', bob, { p: [-0.012, -0.118, -0.045], tour: [0.15, 0, 0.2] })
  }
  t.etendard({ names: BANNIERE, ...ici(...MAT), yaw: PI, open: 1 })

  // Rice goes round while the bell goes over. Nobody lets go of the cloth for it.
  const plats = S.g ? [[4.7, 53.6, 5], [10.9, 53.6, 1], [4.7, 60, 8], [-4.7, 53.6, 3]].map(([x, z, j], k) => { const g = bol(mat, [0x7f4a34, 0x4f6a6e, 0x8a6a3a, 0x6a4a5a][k]); S.g.add(g); return { g, r: rondes.find((r) => r.x === x && r.z === z), j, t: k * 0.4 } }) : []
  function riz(dt) {
    for (const q of plats) {
      if (!q.g.visible) continue
      q.t += dt
      if (q.t > 1.5) q.t = 0, q.j = (q.j + 1) % 10, son.bois?.(2.5)
      const a = (q.j + lisse((q.t - 0.9) / 0.6)) * PAS, l = 2.07 - 0.1 * sin(PI * clamp((q.t - 0.9) / 0.6))
      q.g.position.set(q.r.x + l * sin(a), 1.01 + 0.05 * sin(PI * clamp((q.t - 0.9) / 0.6)), q.r.z + l * cos(a))
      const f = q.r.gens.find((v) => abs(wrap(v.place.yaw - q.j * PAS)) < 0.01)
      if (f && q.t < dt * 1.5) b.joue(f, 'ronde.droite', { fade: 0.25, puis: () => !ouverte && assied_(f, f.place.yaw) })
    }
  }

  let etape = 'film', veille = false, T = 0, fini = null, derniere = null, ouverte = false, murmure = 0.12, vise = 0, salut = null, repos = 0, vit = 0, seul = false, salues = 0, k_ = 0, cote = 0, tic = 0, avance = 0
  const B_ = (n) => { const o = S.loi.sonne({ vite: 34, de: ici(W.x, W.z), loin: 175 }); if (o) o.n = n; return o }

  // ---- The rice ------------------------------------------------------------------------------------
  // Same question and same button as a moment ago: what comes from one side goes to the other.
  // This time the lens is across the ring, with all the others behind us: the bell goes over
  // their heads, and nobody puts anything down. Left and right are those of the picture.
  const oeilRiz = { de: [0.4, 2.1, 43.5], vers: [0, 1.04, 48.3], fov: 41 }, MEM = [C.takeru.d, moi, N, C.rino.d, C.kaede.d, O, tokue, ...nos]
  const plat = { g: S.g ? bol(mat, 0xb9d6c4) : null, de: 9, i: TAKERU, t: 0, sens: 0 }
  if (plat.g) plat.g.scale.setScalar(1.6), S.g.add(plat.g)
  const TOURS = [
    { de: TAKERU, vers: NAO, n: 13, dit: [['takeru', 'Tiens. C’est chaud. Je crois que c’est du riz.', { mood: 'doute' }]], compte: [['kaede', 'Treize.', { mood: 'calme' }], ['Un soldat', 'Treize heures ? Déjà ?'], ['Une soldate', 'Mange.']] },
    { de: NAO, vers: TAKERU, n: 14, dit: [['nao', 'Takeru l’a passé sans en prendre. Renvoie-le.', { mood: 'calme' }]], merci: ['takeru', 'Ah. C’était pour manger ?', { mood: 'joie' }], compte: [['kaede', 'Quatorze.', { mood: 'calme' }], ['oren', 'Elle a encore tapé. Je réponds ?', { mood: 'doute' }], ['kaede', 'Non. Laisse-la parler toute seule.', { mood: 'calme' }]] },
    { de: TAKERU, vers: NAO, n: 15, dit: [['takeru', 'C’est bien du riz.', { mood: 'joie' }]], compte: [['kaede', 'Quinze.', { mood: 'calme' }]] },
  ]
  let mets = null
  function donne(i) {
    const sens = wrap(NOTRES[i].yaw - NOTRES[plat.i].yaw) > 0 ? 1 : -1, m = MEM[plat.i]
    if (m.joue) m.joue([[0, RONDES_[-sens], 15], [0.6, RONDES_[0], 8]], { fin: 1 })
    else b.joue(m, sens > 0 ? 'ronde.droite' : 'ronde.gauche', { fade: 0.2, puis: () => !ouverte && assied_(m, m.yaw) })
    Object.assign(plat, { de: plat.i, i, t: 0 })
    son.bois?.(plat.i === NOUS || plat.de === NOUS ? 0.6 : 2)
  }
  function porte(dt) {
    plat.t += dt
    if (plat.sens && plat.t > 1.3) donne((plat.i + plat.sens + 10) % 10)
    if (!plat.g) return
    const e = lisse(plat.t / 0.55), a = NOTRES[plat.de].yaw + wrap(NOTRES[plat.i].yaw - NOTRES[plat.de].yaw) * e, l = 2.08 - 0.1 * sin(PI * e)
    plat.g.position.set(NOTRE.x + l * sin(a), 1.02 + 0.07 * sin(PI * e), NOTRE.z + l * cos(a))
  }
  function sert(n) {
    const q = TOURS[n]
    etape = 'table'
    mets = { ...q, k: n, T: 0, age: 0, la: false, fait: false, passee: false, onde: null }
    if (plat.i !== q.de) Object.assign(plat, { de: q.de, i: q.de, t: 1 })
    plat.sens = 0
    A.rends()
    A.degage(oeilRiz.de, oeilRiz.vers, 1)()
    for (const m of MEM) m.regarde?.(null)
    t.dis(q.dit)
  }
  function laTable(dt, i) {
    mets.T += dt
    if (!mets.onde && mets.T > 0.5) mets.onde = B_(mets.n) ?? { r: 1e9 }
    // Right over the bowl. The lamps feel it, and they are the only ones.
    if (!mets.passee && mets.onde && mets.onde.r > loin(W, NOTRE)) mets.passee = true, son.souffle?.(0.25), t.dis(mets.compte)
    if (!mets.la && !mets.fait && mets.T > 1.1 && plat.i === mets.de) donne(NOUS)
    if (!mets.fait && plat.i === NOUS && plat.t > 0.5) mets.la = true
    if (mets.la) {
      mets.age += dt
      const vers = i.x > 0.3 ? TAKERU : i.x < -0.3 ? NAO : mets.vers
      if (i.pressed && vers !== mets.vers) dune('rendu' + mets.k, () => mets.de === NAO ? t.crie('nao', 'Je viens de te le donner.', { mood: 'doute' }) : t.crie('takeru', 'Non, moi, c’est fait.', { mood: 'doute' }))
      if (mets.age > 5.5 && !t.parle) dune('froid', () => t.crie(mets.vers === NAO ? 'nao' : 'takeru', 'Ça refroidit.', { mood: 'calme' }))
      // Nobody keeps other people's rice: the hands end up doing it.
      if ((i.pressed && vers === mets.vers) || mets.age > 10) { mets.la = false; mets.fait = true; donne(mets.vers); if (mets.merci) t.dis([mets.merci]) }
    }
    // As far as Rinô, who does not hand it on: she is listening.
    if (mets.fait && mets.k === 0 && plat.i === NAO && plat.t > 1.2) donne(RINO)
    if (mets.fait && mets.k === 2 && plat.t > 1.2) plat.sens = 1
    ui.etat.touche = mets.la && mets.age > 0.2 ? { text: 'Passe le bol' } : null
    if (mets.fait && mets.passee && !t.parle && plat.t > 0.9 && (mets.k > 0 || plat.i === RINO)) {
      ui.etat.touche = null
      if (mets.k === 1) sert(2)
      else etape = 'film', (derniere = oeilRiz), mets.k ? plans(t, quinze, () => plans(t, entree, marche)) : plans(t, treize, () => sert(1))
      if (etape === 'film') return {}
    }
    return { hold: true, view: oeil(oeilRiz.de, oeilRiz.vers, oeilRiz.fov), text: 'Le bol vient d’un côté : passe-le de l’autre.' }
  }

  // ---- How the night goes on without it ------------------------------------------------------------
  const face = (i, r = 2, dy = 0) => { const p = NOTRES[i], l = loin(NOTRE, p), u = { x: (p.x - NOTRE.x) / l, z: (p.z - NOTRE.z) / l }; return { de: [p.x - u.x * r + 0.32 * u.z, 1.5, p.z - u.z * r - 0.32 * u.x], vers: [p.x, 1.42 + dy, p.z] } }
  const rino_ = face(RINO, 1.75), moi_ = face(NOUS, 1.9), kao = face(KAEDE, 1.95, 0.2), tak = face(TAKERU, 1.8, 0.02), lui = { de: [4.55, 1.6, 53.45], vers: [6.85, 1.62, 53.62] }, rang = { de: [6, 1.52, 53.1], vers: [2.7, 1.2, 54.5] }
  const treize = [
    { ...rino_, de2: [rino_.de[0] + 0.12, 1.5, rino_.de[2] + 0.06], fov: 30, s: 4.8, net: true, vide: 0.5, quand: [[0, () => { A.rends(); C.rino.d.tient(TEND, { sec: true }); C.rino.d.regarde({ ...ici(0, 12), y: 5 }) }], [0.4, () => son.cloche?.(58, 9, 1)]], dit: [[1.8, 'rino', 'C’est ça que tu n’entends pas.', { mood: 'peine' }]] },
    { ...moi_, fov: 32, s: 2.4, net: true, vide: 0.5, quand: [[0, () => { C.rino.d.regarde(null); moi.regarde({ ...ici(NOTRES[RINO].x, NOTRES[RINO].z), y: 1.5 }) }]], dit: [[0.4, 'hero', 'C’est comment ?', { mood: 'doute' }]] },
    { ...rino_, fov: 28, s: 4.4, net: true, vide: 0.5, quand: [[0, () => { moi.regarde(null); C.rino.d.tient(RONDES_[-1], { sec: true }) }]], dit: [[0.5, 'rino', 'C’est beau, en plus.', { mood: 'peine' }], [2.4, 'rino', 'C’est vexant.', { mood: 'colère' }]] },
  ]
  // The fifteenth was the last one. It takes everybody a while to notice.
  const quinze = [
    { ...kao, fov: 30, s: 4.8, net: true, vide: 0.5, quand: [[0, () => { A.rends(); murmure = 0.04; C.kaede.d.regarde({ ...ici(-5.3, 38.2), y: 4 }) }]], dit: [[2.3, 'kaede', 'Elle a mal au bras.', { mood: 'ruse' }]] },
    ...(run.takeru === 'rire' ? [{ ...tak, fov: 32, s: 6, net: true, vide: 0.5, quand: [[0, () => C.kaede.d.regarde(null)]], dit: [[0.4, 'takeru', 'Et le sabotier dit : après vous !', { mood: 'joie' }], [3.6, 'takeru', 'Attendez. Elle va servir.', { mood: 'doute' }]] }] : []),
    { ...lui, fov: 36, s: 5.6, net: true, vide: 0.5, quand: [[0, () => { murmure = 0.12; C.kaede.d.regarde(null); G.regarde({ ...ici(6.4, 53.5), y: 0.95 }); if (bavard) bavard.regard = ici(siege.x, siege.z), b.joue(bavard, 'ronde.gauche', { fade: 0, tenir: true }) }], [1.7, () => { if (bavard) b.joue(bavard, 'cornet', { fade: 0.3, tenir: true }); G.regarde(bavard ? { x: bavard.p.x, z: bavard.p.z, y: 1.45 } : null) }], [3.5, () => { bavard && assied_(bavard, bavard.place.yaw); G.regarde(null) }]], dit: [[3.6, 'Le grand maigre', 'Ah, oui.', { mood: 'calme' }]] },
    { ...rino_, fov: 32, s: 3.2, net: true, vide: 0.5, quand: [[0, () => C.rino.d.tient(RONDES_[0], { sec: true })]], dit: [[0.4, 'rino', 'Bon. Qui descend le premier ?', { mood: 'doute' }]] },
    { ...rang, de2: [5.85, 1.5, 53.17], fov: 44, s: 7.6, net: true, vide: 0.7, quand: [[0, () => { murmure = 0; A.degage(rang.de, rang.vers, 0.7)() }]], dit: [[1.1, 'Un soldat', 'Pas moi, en tout cas.'], [3.1, 'Une soldate', 'Ce matin, vous m’avez marché dessus pour y aller.'], [6.1, 'Un soldat', 'Ce matin, oui.']] },
  ]
  // Black, one second. When one can see again, they have made room.
  function ouvre() {
    ouverte = true
    A.rends()
    for (let i = 0; i <= RONDES.length; i++) B?.cache(i)
    for (const q of plats) q.g.visible = false
    if (plat.g) plat.g.visible = false
    for (const r of rondes) r.lampe.but = 0
    S.loi.ondes.length = 0
    S.onde.ferme()
    for (const f of tous) {
      if (f === tetsuzo) continue
      const q = f.file, serre = q.r === undefined ? 0.95 : 0.7
      b.libre(f)
      Object.assign(f, { regard: null, tenue: 'regarde', but: null })
      // They were all over the way: they step back.
      Object.assign(f.p, ici(q.x - q.s * serre * (0.6 + 0.8 * f.grain), q.z)), b.pose(f)
      f.yaw = q.s > 0 ? OUEST : EST
      f.but = { ...ici(q.x, q.z), yaw: f.yaw + 0.3 * (f.grain - 0.5), pace: 0.75 + 0.3 * f.grain, stop: 0.05 }
      f.recule = true
    }
    tokue.tenue = 'metier.berce'
    for (const q of LISTE) if (q.qui) DOUBLES[q.qui].place(...xy(q.x, q.z), q.s > 0 ? OUEST : EST).tient(DEBOUT, { sec: true }).regarde(null)
    N.place(...xy(2.25, -2.5), SUD + 0.35).tient(DEBOUT, { sec: true })
    if (sec) sec.position.set(FUT.x - 0.35, 0, FUT.z + 0.35), (sec.rotation.y = -PI / 2)
    A.fixe({ x: 0, z: DEPART, yaw: NORD })
    moi.tient(LIBRE, { sec: true })
    vise = 0
  }
  const LONG = { de: [0.35, 2.5, 48.9], vers: [0, 1.15, 26], fov: 42 }
  const entree = [{ ...LONG, de2: [0.55, 1.95, 47.4], s: 4.6, net: true, vide: 0.4, quand: [[0, () => { ouvre(); for (let k = 0; k < 5; k++) t.apres(0.2 + 0.35 * k, () => son.bruit?.('pas', 0.5 * (k % 2 ? 1 : -1), 3)) }]] }]
  const marche = () => { etape = 'marche'; T = 0; derniere = { ...LONG, de: LONG.de2 ?? [0.55, 1.95, 47.4] }; repos = 0 }
  if (t.essai) ouvre(), marche()
  else sert(0)

  // ---- The lane -----------------------------------------------------------------------------------------
  const qui = (q) => (q.qui === 'maigre' ? 'Le grand maigre' : q.qui ?? ((!q.muet && q.nom) || 'Quelqu’un')), P = (q) => ({ x: q.x, z: q.z })
  function incline(q) {
    salues++
    const pres = abs(q.x - H.x) < 0.98
    q.salue = true
    salut = { t: 0, q, pres }
    moi.joue(pres ? [[0, SALUT, 24], [0.2, BOSSE, 30], [0.85, DEBOUT, 10]] : [[0, SALUT, 17], [0.75, DEBOUT, 9]], { fin: pres ? 1.25 : 1.15 })
    if (salues === 1) t.dis([['hero', `${moiNom}.`]])
    else son.reponse?.('mot', 0, 0.5)
    t.apres(0.22, () => {
      if (q.qui) DOUBLES[q.qui].joue([[0, SALUT, 15], [0.9, DEBOUT, 9]], { fin: 1.3 }).regarde({ ...ici(H.x, H.z), y: 1.4 })
      else if (q.f) q.f.salue_ = true, b.joue(q.f, q.id === 'tokue' ? 'metier.berce.salue' : 'salue', { fade: 0.16 })
      if (pres) son.toc?.(0), t.secoue(0.08), (q.f && t.dust?.souffle(q.f.p.x, 1.5, q.f.p.z, { n: 3, r: 0.2, size: 0.25, life: 0.5, alpha: 0.4 }))
    })
    if (pres) dune('toc', () => t.dis([[qui(q), 'Aïe. De près, c’est moins poli.']]))
    t.dis([[qui(q), q.dit, q.mood ? { mood: q.mood } : undefined]])
    if (q.nom === 'Heiji') t.apres(0.9, allume)
    if (q.nom === 'Kenta') t.apres(1, () => son.cloche?.(784, 1.6, 0.16))
  }
  // Two by two, down to the stairs.
  function allume() { dune('lampes', () => { for (const o of allee) t.apres((39.2 - o.z) * 0.07, () => { o.l.but = 1; son.meche?.(max(1, H.z - o.z)) }) }) }
  function laMarche(dt, i) {
    T += dt
    // Those who made room turn round again.
    for (const f of tous) if (f.recule && !f.but) f.recule = false
    if (!dits.has('lampes') && H.z < 34) allume()
    const y = i.y > 0.25 ? min(1, i.y) : 0, x = abs(i.x) > 0.25 ? i.x : 0, parle = t.parle
    repos = y ? 0 : repos + dt
    // Nobody can stay here all night: the legs know the way.
    seul = repos > 7
    const but = salut ? 0 : seul ? 0.95 : y * (parle ? 0.62 : 1.75)
    vit += (but - vit) * (1 - exp(-dt * 6))
    H.x = clamp(H.x + (salut ? 0 : x * 1.35 * dt), -LARGE, LARGE)
    H.z -= vit * dt
    if (vit > 0.2) avance = 0
    if (!salut && x === 0) H.x += (0 - H.x) * (1 - exp(-dt * 0.35))
    const devant = LISTE.filter((q) => !q.salue && abs(q.z - (H.z - 0.35)) < 1.55), ch = abs(i.x) > 0.3 ? devant.filter((q) => q.s === (i.x > 0 ? 1 : -1)) : devant
    const q = (ch.length ? ch : devant).sort((p, r) => abs(p.z - H.z + 0.35) - abs(r.z - H.z + 0.35))[0]
    if (salut) {
      if ((salut.t += dt) > 1.05) salut = null
    } else if (i.pressed && (q || !seul)) {
      if (q) incline(q)
      else moi.joue([[0, SALUT, 17], [0.7, DEBOUT, 9]], { fin: 1.05 }), (salut = { t: 0.1, q: null }), !parle && dune('vide', () => t.crie('Une soldate', 'Il n’y a personne, là. C’est poli quand même.'))
    }
    // The lane bows as one goes by, whether one looks or not.
    for (const f of tous) if (!f.salue_ && f.file?.r !== undefined && abs(f.p.z + 45000 - H.z) < 1.1 + 0.8 * f.grain) f.salue_ = true, f.grain < 0.86 && b.joue(f, 'salue', { fade: 0.2, vite: 0.85 + 0.3 * f.grain })
    const v = salut?.q ? cap(H, P(salut.q)) : NORD
    A.fixe({ x: H.x, z: H.z, yaw: v })
    // Over the shoulder of whoever is bowing, at the face of the other one.
    cote = salut?.q ? salut.q.s : cote
    k_ += ((salut?.q ? 1 : parle && LISTE.some((r) => r.salue && abs(r.z - H.z) < 1.6) ? 0.55 : 0) - k_) * (1 - exp(-dt * 3.4))
    const e = lisse(k_), libre_ = { de: [H.x * 0.6 + 0.62, 1.72, H.z + 2.9], vers: [H.x * 0.7, 1.22, H.z - 4.2] }, vers_ = { de: [H.x * 0.6 - cote * 0.85, 1.62, H.z + 1.75], vers: [cote * 1.9, 1.32, H.z - 0.5] }
    const cible = { de: libre_.de.map((a, n) => mix(a, vers_.de[n], e)), vers: libre_.vers.map((a, n) => mix(a, vers_.vers[n], e)), fov: mix(48, 42, e) }, w = 1 - exp(-dt * (T < 1.6 ? 2.2 : 7))
    derniere = { de: derniere.de.map((a, n) => mix(a, cible.de[n], w)), vers: derniere.vers.map((a, n) => mix(a, cible.vers[n], w)), fov: mix(derniere.fov, cible.fov, w) }
    if (H.z < SEUIL && !salut && !parle) return seuil(), {}
    H.z = max(H.z, SEUIL - 0.3)
    ui.etat.touche = q && !salut && salues < 3 ? { text: 'Salue' } : null
    return { hold: true, view: oeil(derniere.de, derniere.vers, derniere.fov), text: salues < 3 && T < 14 ? 'Avance. À gauche, à droite, salue : c’est le même geste que ce matin.' : '' }
  }

  // They have sat down where they stood, on both sides of the way, and nobody has closed it.
  // One man is on his feet at the end of it: he knows how to queue.
  function veillee() {
    veille = true
    murmure = 0.2
    if (linge) linge.visible = false
    for (const f of tous) {
      if (f === tetsuzo) continue
      Object.assign(f, { but: null, regard: null, tenue: null })
      b.joue(f, f === tokue ? 'assis.paumes' : ['assis.mange', 'assis.rit', 'assis.tend', 'assis.mange', 'assis.ouvert'][floor(f.grain * 4.99)], { fade: 0, tenir: true, vite: 0.75 + 0.5 * h() })
    }
    for (const q of LISTE) if (q.qui) DOUBLES[q.qui].tient(HERBE, { sec: true }).regarde(null)
    Object.assign(tetsuzo, { but: null, tenue: 'regarde', gy: 0 }), Object.assign(tetsuzo.p, ici(-1.1, 1.1)), b.pose(tetsuzo), (tetsuzo.yaw = NORD)
  }

  // ---- The first of all ------------------------------------------------------------------------------------
  function seuil() {
    etape = 'film'
    ui.etat.touche = null
    salut = null
    const Hh = { id: 'hero', x: 0, z: -0.9 }, Tt = { id: 'tetsuzo', x: 0, z: -3 }, marches = { de: [-0.3, 1.45, 0.9], vers: [0.05, 0.55, -4.2] }, soi = { de: [0.75, 1.5, -2.5], vers: [0, 1.42, -0.9] }, haie = { de: [0.5, 1.75, -0.6], vers: [-0.1, 1.2, 12] }
    const main = { de: [0.05, 1.56, -0.4], vers: [0.07, 1.23, -0.98] }, banc = { de: [-1.75, 1.3, -0.35], vers: [0.52, 0.98, -3.15] }
    // From under the lintel, over their backs; then from above it, since the stone hides
    // them from there: everybody who was in front of them this morning.
    const porche = { de: [0.52, 1.42, -6], vers: [0.46, 1.19, 2] }, toit = { de: [0.55, 4.1, -5.2], vers: [0.1, 0.6, 14] }, haut = { de: [0.4, 6, -7.8], vers: [0.05, 0.2, 17] }
    const tk = LISTE.find((q) => q.qui === 'takeru')
    const nez = (n) => { for (const f of tous) if (f.file?.r === 0 && f.p.z + 45000 < 16 && h() < n) b.joue(f, 'salue', { fade: 0.15, vite: 0.9 + 0.5 * h() }) }
    plans(t, [
      { ...A.sur(Hh, Tt, { sens: 1, s: 7, ht: 1.6, vise: 1.5, fov: 32 }), quand: [[0, () => { A.rends(); A.fixe({ ...Hh, yaw: NORD }); moi.tient(DEBOUT, { sec: true }) }], [2.3, () => { tetsuzo.marche_ = null; tetsuzo.tenue = 'regarde'; tetsuzo.but = { ...ici(0.78, -2.25), yaw: SUD + 0.5, pace: 0.9, stop: 0.05 } }]], dit: [[0.6, 'Tetsuzô', 'J’étais premier.'], [4.2, 'Tetsuzô', 'Après vous.']] },
      { ...soi, fov: 32, s: 2.6, net: true, vide: 0.5, quand: [[0, () => { A.rends(); A.degage(soi.de, soi.vers, 0.6)() }]], dit: [[0.6, 'hero', 'Après vous.', { mood: 'joie' }]] },
      { de: [0.14, 1.54, -1.12], vers: [0.76, 1.42, -2.25], fov: 40, s: 2.8, net: true, vide: 0.4, dit: [[0.4, 'Tetsuzô', 'Ah non. Je sais faire la queue.']] },
      { ...haie, de2: [0.4, 1.7, 0], fov: 42, s: 8.4, net: true, vide: 0.6, quand: [[0, () => { A.rends(); A.fixe({ x: 1.05, z: -1.4, yaw: SUD + 0.3 }); A.degage(haie.de, haie.vers, 0.55)(); murmure = 0.3; nez(0.5) }], [2.4, () => nez(0.6)], [4.8, () => nez(0.7)]], dit: APRES.map(([a, l], k) => [0.5 + 1.55 * k, k === 2 && !tenus.includes('Kakichi') ? 'Un soldat' : a, l]) },
      ...(run.takeru === 'rire' ? [{ de: [tk.x - tk.s * 1.55, 1.5, tk.z - 1.05], vers: [tk.x, 1.42, tk.z], fov: 32, s: 3.2, net: true, vide: 0.5, quand: [[0, () => { A.rends(); C.takeru.d.tourne(cap(tk, { x: 0, z: tk.z - 3 })).regarde(null) }]], dit: [[0.4, 'takeru', 'Je l’avais dit. Elle a servi.', { mood: 'joie' }]] }] : []),
      { ...marches, de2: [-0.2, 1.3, 0.1], fov: 38, s: 4.6, net: true, vide: 0.4, quand: [[0, () => { A.rends(); murmure = 0.05; A.fixe({ x: 0, z: -1.25, yaw: SUD + 0.5 }); moi.montre?.(false); tetsuzo.but = null; Object.assign(tetsuzo.p, ici(-2.5, -0.6)); b.pose(tetsuzo); tetsuzo.yaw = SUD - 0.6; N.place(...xy(2.9, -1.6), SUD); A.degage(marches.de, marches.vers, 0.7)() }]] },
      { ...main, de2: [0.05, 1.54, -0.46], fov: 27, s: 6, net: true, vide: 0.4, quand: [[0, () => { A.rends(); moi.montre?.(true); moi.tient(POCHE, { sec: true }); A.degage(main.de, main.vers, 0.6)() }], [0.7, () => { if (bob) bob.visible = !!(ctx.save?.items?.['fil-rouge'] ?? 1); moi.tient(PAUME, { vite: 7 }) }], [4.4, () => moi.tient(POCHE, { vite: 7 })], [5.2, () => { if (bob) bob.visible = false }]] },
      { ...banc, de2: [-1.6, 1.26, -0.5], fov: 38, s: 9.6, net: true, vide: 0.4, quand: [[0, () => { A.rends(); if (bob) bob.visible = false; A.fixe({ x: 0, z: -3.32, yaw: SUD }); moi.tient(SUR_MARCHE, { sec: true }); moi.regarde({ ...ici(1.15, -2.7), y: 1.5 }); N.place(...xy(1.15, -2.7), cap({ x: 1.15, z: -2.7 }, { x: 0.1, z: -2.2 })).tient(DEBOUT, { sec: true }).regarde({ ...ici(0, -3.2), y: 1.1 }); A.degage(banc.de, banc.vers, 0.7)() }], [6.6, () => { N.regarde({ ...ici(0, 20), y: 1.5 }); moi.regarde({ ...ici(0, 20), y: 1.5 }) }]],
        dit: [[0.6, 'hero', 'Tu restes là ?', { mood: 'doute' }], [2.6, 'nao', 'Je garde l’escalier.', { mood: 'calme' }], [4.8, 'nao', 'Ça marche très bien : personne ne veut plus descendre.', { mood: 'joie' }]] },
      { ...porche, de2: [0.55, 1.27, -5.25], vers2: [0.5, 1.15, 2], fov: 45, s: 3.6, net: true, vide: 0.6, quand: [[0, () => { A.rends(); veillee() }]] },
      { ...toit, de2: haut.de, vers2: haut.vers, fov: 46, fov2: 50, s: 5.6, net: true, vide: 0.9 },
    ], () => {
      derniere = { ...haut, fov: 50 }
      // What the story will want to know.
      run.faits = { 'noms.tokue': run.tokue ?? 'non', 'noms.takeru': typeof run.takeru === 'string' ? run.takeru : 'non', ...(kenta ? { 'noms.kenta': true } : {}), ...(run.douze ? { 'noms.douze': true } : {}) }
      etape = 'fini'
    })
  }

  tetsuzo.marche_ = true
  return {
    get etat() { return { apres: true, etape, H, LISTE, salut, salues, T, tous, S, run, bol: etape === 'table' ? mets : null } },
    update(dt, time, i) {
      A.suis(dt)
      if (etape === 'marche') H.v = vit
      S.rumeur += (murmure - S.rumeur) * min(1, dt * 1.6)
      if (tetsuzo.marche_) tetsuzo.gy = 0.17
      if (!ouverte) {
        riz(dt)
        porte(dt)
        if ((tic += dt) > 0.3) {
          tic = 0
          const r = rondes[floor(h() * rondes.length)], f = r.gens[floor(h() * r.gens.length)]
          if (f?.fige > 1e8 && f.pose === 'ronde.repos') b.joue(f, 'ronde.droite', { fade: 0.25, puis: () => !ouverte && assied_(f, f.place.yaw) })
        }
      } else if (linge && !veille) {
        // What she rocks tonight is a bandage. Everybody has seen it, and nobody says it.
        const k = clamp(tokue.shown === false ? 0 : 1), q = salut?.q === tokueD ? sin(PI * clamp(salut.t / 1.05)) : 0, p = local(tokue.p), a = tokue.yaw
        linge.visible = !!k
        linge.position.set(p.x - sin(a) * (0.3 + 0.16 * q), 1.12 - 0.22 * q, p.z - cos(a) * (0.3 + 0.16 * q))
        linge.rotation.y = a
      }
      if (etape === 'fini') return { done: true, hold: true, view: A.vue(derniere, derniere, 1) }
      if (t.film) return {}
      if (etape === 'table') return laTable(dt, i)
      if (etape === 'marche') return laMarche(dt, i)
      return { hold: true, ...(derniere ? { view: A.vue(derniere, derniere, 1) } : {}) }
    },
    clear() {
      t.flou = 0
      A.clear()
      ui.etat.prenom = ui.etat.touche = null
    },
  }
})
