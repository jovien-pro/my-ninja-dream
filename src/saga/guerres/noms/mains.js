import { acte } from '../theatre.js'
import { double, pose, DEBOUT, LIBRE } from '../double.js'
import { ordres } from '../ordres.js'
import { nao } from '../../cast/nao.js'
import { CORPS, MAIGRE, SIX, VOISINS, quelqu_un } from './gens.js'
import { CRI } from './bras.js'
import { amis, clamp, lisse, loin, mix, Nombre, nombre, xy } from './amis.js'
import { balai, gourde } from './objets.js'
import { EST, NORD, OUEST, R, SUD, TAMBOUR, W, armees, cap, ici, libre, local, monte, oeil, plans } from './lieu.js'

// Third moment. Everybody has forgotten, and everybody is fighting again. But the
// hands of twelve people have not: they saw, they cut, they cast, with tools that
// are not there. One finds them by ear. Look at the hands, and say the name.
// Until the bell, the trade is written under each name. After it, one has to have
// been listening this morning. And then it all comes back, and they fall into each
// other's arms, and nobody is calling anybody when the fourth one goes by.
const { hypot, sin, cos, min, max, abs, floor, PI } = Math
const DEPART = { x: 0, z: 61.4, yaw: NORD }
const COUP = 75, FIN = 172, PLEIN = 15, NEUF = 9, PRES = 2.9

// ---- What the hands do: the gesture, its seconds, and what is heard when
const GESTES = {
  sabotier: ['metier.sabot', 2.4, [[0.215, 'maillet'], [0.435, 'maillet'], [0.655, 'maillet'], [0.74, 'souffle']]],
  coiffeuse: ['metier.coiffe', 2.9, [[0.02, 'ciseaux'], [0.2, 'ciseaux'], [0.38, 'ciseaux']]],
  pecheur: ['metier.ligne', 4.2, [[0.14, 'ligne'], [0.71, 'ferre'], [0.84, 'moulinet']]],
  cordier: ['metier.cordier', 1.15, [[0.2, 'chanvre']]],
  vitres: ['metier.vitre', 3.4, [[0.03, 'vitre'], [0.6, 'buee'], [0.8, 'coin']]],
  nourrice: ['metier.berce', 3.5, []],
  porte: ['metier.porte', 3.6, [[0.14, 'gond']]],
  scie: ['scie', 1.15, [[0.1, 'scie'], [0.6, 'scie']]],
  brique: ['metier.brique', 4, [[0.29, 'brique'], [0.47, 'brique'], [0.9, 'poche']]],
  cloche: ['metier.sonne', 2.6, [[0.12, 'cordage']]],
}
// Where, and which way they look. On a second try the six have moved: `reprise`.
const PLACES = {
  tetsuzo: [0, 0, NORD], ranko: [-13, 57, NORD + 0.5], kumeji: [10.5, 59, SUD - 0.5], wahei: [-15, 66, OUEST], suekichi: [17.5, 76, NORD - 0.9], tokue: [5, 28, SUD + 0.4],
  gombei: [-3, 38, SUD], chika: [-29, 83, EST], sakubei: [-10, 81, OUEST], magoichi: [25, 85.5, NORD + 0.6], isokichi: [4, 12, NORD],
}
const REPRISE = { tetsuzo: [10.5, 59, NORD], ranko: [17.5, 76, SUD], kumeji: [5, 28, OUEST], suekichi: [-13, 57, OUEST], tokue: [0, 1, SUD] }
const VERS = [-15.5, 13] // how far the rope goes before he turns round: from one cliff to the other
// People of the other wars. Their trade is never written: they have their thing.
export const REVENANTS = {
  gombei: { nom: 'Gombei', geste: 'porte', camp: 0, kit: 'porte', body: 1, size: 1.07, extra: ['foulard'], habits: { haut: 0x8d6a3e, bas: 0x3f4650, cheveux: 0x2b201b, peau: 0xe0ac84 } },
  chika: { nom: 'Chika', geste: 'scie', camp: 1, kit: 'libre', body: 5, size: 0.96, extra: ['foulard', 'ceinture'], habits: { haut: 0xa8573a, bas: 0x3a2c2a, cheveux: 0x7a3a20, peau: 0xe0ac84 } },
  sakubei: { nom: 'Sakubei', geste: 'scie', camp: 0, kit: 'libre', body: 1, size: 0.97, extra: ['foulard', 'ceinture'], habits: { haut: 0x43557f, bas: 0x2c3040, cheveux: 0x33261f, peau: 0xf0c4a0 } },
  magoichi: { nom: 'Magoichi', geste: 'brique', camp: 1, kit: 'libre', body: 2, size: 1.09, extra: ['foulard', 'ceinture'], habits: { haut: 0x9c4a2e, bas: 0x3a2c2a, cheveux: 0x6d6862, peau: 0xc98f68 } },
  isokichi: { nom: 'Isokichi', geste: 'cloche', camp: 1, kit: 'libre', body: 7, size: 1.03, extra: ['foulard', 'ceinture'], habits: { haut: 0x85827c, bas: 0x4d4b49, cheveux: 0x8a8782, peau: 0xe0ac84 } },
}
const ENTENDU = {
  tetsuzo: 'Quelqu’un tape sur du bois', ranko: 'Des ciseaux', kumeji: 'Un moulinet', wahei: 'Du chanvre qu’on tord', suekichi: 'Un doigt sur une vitre', tokue: 'Quelqu’un qui berce',
  gombei: 'Un courant d’air', chika: 'Une scie', sakubei: 'Une scie, aussi', magoichi: 'Quelqu’un et sa brique', isokichi: 'Une corde qui grince',
}

// ---- Lines
const BON = {
  tetsuzo: [['Tetsuzô', 'Sabotier, oui ! Elles tapaient quoi, mes mains ? Un sabot ? Ah, les braves.']],
  ranko: [['Ranko', 'Et vous, qui vous a coupé les cheveux ? Non. Ne dites rien. Repassez me voir.']],
  kumeji: [['Kumeji', 'Chut.']],
  wahei: [['Wahei', 'Poussez-vous, derrière ! Je me souviens de tout, sauf de l’avant !']],
  suekichi: [['Suekichi', 'Il y avait une vitre, là. J’en suis presque sûr.']],
  tokue: [['Tokue', 'Oui. Merci.'], ['Tokue', 'Allez voir les autres.']],
  gombei: [['Gombei', 'C’est ma porte ! Entrez ou sortez, il y a un courant d’air !']],
  chika: [['Chika', 'Il y a quelqu’un, à l’autre bout ? Ça tire, mais ça ne pousse pas.']],
  sakubei: [['Sakubei', 'Elle est où ? Je scie depuis ce matin avec personne, et ça penche.']],
  magoichi: [['Magoichi', 'Vous vous souvenez de moi.'], ['hero', 'Vous avez une brique.'], ['Magoichi', 'Oui. C’est moi, la brique.']],
  isokichi: [['Isokichi', 'Je n’ai pas demandé mon nom. J’ai demandé l’heure. Leur cloche avance.']],
}
// The second time in the same day. They do not know that it is the second time.
const ENCORE = {
  tetsuzo: [['Tetsuzô', 'Sabotier ! Comment vous le savez ?'], ['hero', 'Vous me l’avez dit.'], ['Tetsuzô', 'Ça ne m’étonne pas de moi.']],
  ranko: [['Ranko', 'On se connaît ?'], ['hero', 'Vous m’avez dit de ne pas bouger la tête.'], ['Ranko', 'Et vous l’avez bougée.']],
  kumeji: [['Kumeji', 'J’en ai eu un, tout à l’heure ?'], ['hero', 'Non.'], ['Kumeji', 'Ah. Alors c’est bien moi.']],
  wahei: [['Wahei', 'Qui est derrière moi ?'], ['hero', 'Moi.'], ['Wahei', 'Alors j’y vais.']],
  suekichi: [['Suekichi', 'Vous avez une trace, là.'], ['hero', 'Je sais. Vous me l’avez dit.'], ['Suekichi', 'Et elle y est encore ?']],
  tokue: [['Tokue', 'Merci. Encore.'], ['hero', 'Encore ?'], ['Tokue', 'Je ne sais pas pourquoi j’ai dit ça.']],
  gombei: [['Gombei', 'Vous entrez, ou vous sortez ?'], ['hero', 'J’entre.'], ['Gombei', 'Ah ! Enfin quelqu’un.']],
  chika: [['Chika', 'Oui, c’est moi. Dites-lui de pousser.']],
  sakubei: [['Sakubei', 'Présent. Dites-lui de tirer.']],
  magoichi: [['Magoichi', 'Elle est revenue dans ma poche.'], ['hero', 'C’est vous qui l’y mettez.'], ['Magoichi', 'C’est qu’elle y est bien.']],
  isokichi: [['Isokichi', 'Elle a encore sonné. Trois coups. Il n’est pas trois heures.']],
}
const SCIEURS = [['Chika', 'Tire !'], ['Sakubei', 'Pousse !'], ['Chika', 'C’est toi ?'], ['Sakubei', 'Évidemment, que c’est moi !']]
// A touch, without holding: what one gets from a pair of hands at work.
const TAPE = {
  tetsuzo: ['Ne vous mettez pas devant. Je ne sais pas devant quoi, mais ne vous y mettez pas.', 'Trois coups, on souffle. Pourquoi trois ? Demandez-leur, à elles.'],
  ranko: ['Tournez la tête. Pas vous. L’air.', 'C’est plus court à gauche. De quoi, je l’ignore.'],
  kumeji: ['Ça ne mord pas. Je ne sais pas ce que c’est, mais ça ne mord pas.', 'Moins fort. Vous leur faites peur.'],
  wahei: ['Il y a un mur, derrière ? Non ? Alors ça va.', 'Ne coupez pas ! Je ne sais pas ce que je tiens, mais ne le coupez pas !'],
  suekichi: ['Là. Vous voyez ? Moi non plus. C’est bon signe.', 'Ne mettez pas les doigts.'],
  tokue: ['Chut. Il dort. Qui donc ? Je ne sais pas. Mais il dort.', 'Il n’est pas lourd.'],
  gombei: ['Je la tiens. Quelqu’un va bien finir par entrer.'],
  chika: ['Tire.', 'Mais tire !'], sakubei: ['Pousse.', 'Elle ne pousse jamais.'],
  magoichi: ['Une livre. Deux livres. Elle est bien.', 'Elle est à moi. Je ne l’ai jamais vue.'],
  isokichi: ['Rien. J’ai tiré, et rien n’a sonné.', 'Ils vont tous être en retard.'],
  maigre: ['Elle est propre. Je continue, on ne sait jamais.'],
}
const FAUX = [(n) => `${n} ? Bon. Et qu’est-ce que j’aime, dans la vie ?`, (n) => `${n}. J’aurais dit plus grand. Mais ça va.`, () => 'Ah, c’est moi ? On m’attend quelque part, alors ?', (n) => `${n}. Je prends. C’est mieux que rien.`, (n) => `${n}, c’est bien porté ? Alors ça ira.`, (n) => `Vraiment ? ${n}. J’ai une tête à ça ?`, (n) => `${n} ! J’avais peur que ce soit plus long.`, (n) => `Va pour ${n}. Ça se rend, si ça gratte ?`, (n) => `${n}. Je le dis pour voir. ${n}. Je ne me retourne pas.`]
const FAMILLE = [
  (n) => [['Une femme', `${n} ! Tu as changé de nez !`]],
  (n) => [['Un homme', `Viens, ${n}, c’est prêt !`], ['x', 'On se connaît ?'], ['Un homme', 'Pas du tout.']],
  (n) => [['Une femme', `Ah, ${n} ! On ne t’attendait plus.`]],
  (n) => [['Un homme', `${n} ! C’est ton tour de vaisselle !`], ['x', 'Déjà ?']],
  (n) => [['Une femme', `Voilà ${n}. Poussez-vous, ${n} prend de la place.`]],
]
const REPARE = ['Ah. Merci. Je commençais à m’y faire.', 'C’est mieux. L’autre me serrait un peu.', 'Je me disais, aussi. Ils étaient gentils, mais ils ne savaient rien de moi.']
const NON = ['Non. Désolé. J’aurais bien voulu.', 'Non plus. C’est gentil d’insister.', 'Celui-là, peut-être. Redites-le ? Non.', 'Ne vous excusez pas. Il ne vient à personne.']
const BAGARRE = [
  [['Un gris', 'On se bat pour quoi, déjà ?'], ['Un autre', 'Pour le foulard.'], ['Un gris', 'Il est bien, le mien.']],
  [['Un gris', 'Pardon ! Je vous ai pris pour un autre.'], ['Un autre', 'Lequel ?'], ['Un gris', 'Je ne sais pas. Un autre.']],
  [['Un gris', 'Je vous préviens, je suis quelqu’un !'], ['Un autre', 'Moi aussi ! Qui ?']],
  [['Un gris', 'Vous êtes avec moi ?'], ['Un autre', 'Je crois.'], ['Un gris', 'Alors tapez plus loin.']],
]
const PASLUI = ['Pas maintenant, je me bats.', 'Si vous savez qui je suis, dites-le à celui d’en face. Il cogne.', 'Vous tombez mal.', 'Moi ? Je ne travaille pas, moi. Je tape.']
const FILE = [
  [['nao', 'Votre nom ?'], ['Un monsieur, dans la file', 'Attendez. Je l’ai sur le bout de la langue.'], ['nao', 'Prenez votre temps.']],
  [['Une dame, dans la file', 'On attend quoi ?'], ['Un monsieur, dans la file', 'Je ne sais pas. J’étais là avant vous.']],
  [['nao', 'C’est pour descendre, ou pour rester ?'], ['Un monsieur, dans la file', 'Qu’est-ce que les gens prennent, d’habitude ?']],
]
// Friends whom nobody called at the last bell. They are fighting, and very sure of it.
const PERDU = {
  kaede: { x: -15, z: 71, vu: 'Quelqu’un qui tape bien', dit: 'Reculez. Je suis avec ceux-là. Je ne sais pas qui c’est, mais je suis avec.', bon: [['kaede', 'J’ai tapé longtemps ?', { mood: 'peur' }], ['hero', 'Trop.'], ['kaede', 'Sur qui ?', { mood: 'peine' }]] },
  rino: { x: 8, z: 84, vu: 'Des bandes qui volent', dit: 'Vous avez mal quelque part ? Non ? Alors poussez-vous, j’ai un camp à soigner.', bon: [['rino', 'J’ai soigné le mauvais côté, c’est ça ?', { mood: 'peur' }], ['hero', 'Il n’y en a pas de bon.'], ['rino', 'Alors ça va.', { mood: 'joie' }]] },
  takeru: { x: 9, z: 72, vu: 'Quelqu’un qui crie très fort', dit: 'Pour le foulard ! Lequel ? Les deux !', bon: [['takeru', 'Oui ! J’étais où ?', { mood: 'joie' }], ['hero', 'En face.'], ['takeru', 'En face de qui ?', { mood: 'doute' }], ['hero', 'De toi.']] },
}
const FAMILIER = { kaede: 'Kaede', rino: 'Rinô', takeru: 'Takeru' }

// ---- Bodies of the films
const GARDE = pose(DEBOUT, { hanches: [0, 0.1, 0.02, -0.1, 0.3, 0], torse: [-0.1, -0.1, 0], g: [-0.12, 0.45, -0.4, -0.9, -0.4, 0.2, 0, 0.1, 1], d: [0.16, 0.36, -0.26, 0.9, -0.4, 0.3, 0, 0.1, 1], pg: [-0.15, 0, -0.26, 0.1, 0], pd: [0.17, 0, 0.2, -0.5, 0] })
const COGNE = pose(GARDE, { hanches: [0, 0.1, -0.08, -0.16, -0.3, 0], torse: [-0.16, -0.3, 0], d: [0.04, 0.5, -0.6, 0.6, -0.4, 0.2, 0, 0.1, 1] })
const BALAIE = (k) => pose(DEBOUT, {
  hanches: [0, 0.12, 0.08, -0.3, 0.5 * k, 0], torse: [-0.3, 0.34 * k, 0], tete: [-0.1, -0.3 * k, 0],
  g: [-0.02 + 0.2 * k, -0.02, -0.42, -0.8, -0.2, 0.2, 0, 0.3, 0.95], d: [0.16 + 0.2 * k, 0.24, -0.34, 0.9, 0, 0.1, 0, 0.1, 0.95], pg: [-0.2, 0, -0.14, 0.3, 0], pd: [0.21, 0, 0.18, -0.4, 0],
})
const DROIT = pose(DEBOUT, { hanches: [0, 0.03, 0, 0, 0, 0], g: [-0.05, 0.2, -0.3, -0.9, -0.2, 0.2, 0, 0.3, 0.95], d: [0.12, 0.42, -0.26, 0.9, 0, 0.1, 0, 0.1, 0.95] })

export default acte({ sur: 'La bataille des noms', nom: 'Les mains se souviennent', heure: 0, gens: Object.values(CORPS) }, (t, ctx) => {
  const { b, run, son, ui } = t, S = monte(t), h = t.hasard, mat = ctx.game?.celMat, flags = ctx.save?.flags ?? {}
  const moiNom = ctx.save?.name || 'Toi'
  const memoire = (run.mains ??= { coup: false, la: [] }), reprise = t.essai > 0 && memoire.coup
  run.faux ??= []
  run.oren ??= 0
  S.loi.coups = reprise ? 3 : 2
  S.fort = 0

  // ---- The crowd: grey, and at it again. Both camps are everywhere now.
  const camps = armees(t, S, { lutte: 80, vide: 4, centre: { x: 0, z: 61 }, reste: 120 })
  for (let i = 1; i < camps.nef.length; i += 2) {
    const f = camps.nef[i], g = camps.file[i], p = { x: f.p.x, z: f.p.z }
    if (f.assise) continue
    f.p.x = g.p.x, f.p.z = g.p.z, g.p.x = p.x, g.p.z = p.z
    for (const o of [f, g]) b.pose(o), (o.p.y = o.gy)
  }
  const tous = [...camps.melee, ...camps.nef, ...camps.file]
  for (const f of tous) {
    f.porte = f.rival = f.but = f.regard = null
    f.gris = f.cendre = 1
    if (!f.assise) b.libre(f), b.charge(f, f.p.x, f.p.z)
  }
  b.aTerre = (f) => t.apres(5 + 7 * h(), () => { if (f.etat === 'terre' && !fige) b.releve(f), t.apres(1.4, () => f.etat === 'libre' && !f.porte && b.charge(f, f.p.x, f.p.z)) })
  let fige = false // a film where nobody fights

  // ---- The people whose hands remember
  const M = [], par = {}
  const pose_ = (id) => (reprise && REPRISE[id]) || PLACES[id]
  function poste(id, f, geste, more) {
    const [x, z, yaw] = pose_(id), c = { id, nom: f.nom, f, geste, x, z, yaw, etat: 'seul', horloge: 0, sens: 1, n: 0, choix: null, vu: 0, ...more }
    Object.assign(f, { etat: 'scene', ferme: true, vedette: true, ile: c, outil: false }), Object.assign(f.p, ici(x, z)), b.pose(f), (f.p.y = f.gy), (f.yaw = yaw)
    S.loi.inscrit(f, f.nom)
    f.porte = null
    f.gris = f.cendre = 1
    M.push((par[id] = c))
    travaille(c, 0)
    return c
  }
  for (const id of Object.keys(SIX)) {
    const { geste, metier, camp } = SIX[id], [x, z, yaw] = pose_(id)
    // On a second try even the scarf is another one. Only the hands are the same.
    poste(id, quelqu_un(t, id, x, z, yaw, { kit: 'libre', ...(reprise ? { camp: 1 - camp } : {}) }), geste, { metier })
  }
  for (const [id, { geste, ...o }] of Object.entries(REVENANTS)) poste(id, b.recrute({ ...ici(...pose_(id)), yaw: pose_(id)[2], ...o }), geste, { revenant: true })
  par.sakubei.horloge = 0.5 * 1.15

  function travaille(c, fondu = 0.35) {
    const [g, sec] = GESTES[c.geste]
    c.f.solide = c.id !== 'wahei'
    c.f.but = c.f.regard = null
    b.joue(c.f, g, { fade: fondu, tenir: true })
    c.sec = sec
    c.horloge = 0
  }
  function ouvre(c, dt) {
    const d = dt * b.tempo * (c.f.tempo ?? 1), [, , bruits] = GESTES[c.geste], avant = c.horloge
    c.horloge = (c.horloge + d) % c.sec
    const l = loin(c, H)
    if (l < 46) for (const [s, quoi] of bruits) if (avant <= s * c.sec !== c.horloge <= s * c.sec && (c.horloge > avant || s * c.sec > avant || s * c.sec <= c.horloge)) son.metier?.(quoi, A.pan(c.x, c.z), l, 1)
    // He goes backwards, from one cliff to the other and back.
    if (c.id === 'wahei' && c.f.fige > 1e6) {
      c.x += c.sens * 0.78 * d
      if (c.x < VERS[0] || c.x > VERS[1]) c.sens = c.x < 0 ? 1 : -1, (c.yaw = c.sens > 0 ? OUEST : EST)
      c.f.p.x = R.x + c.x
      c.f.yaw += Math.atan2(sin(c.yaw - c.f.yaw), cos(c.yaw - c.f.yaw)) * min(1, 5 * d)
    }
  }

  // ---- The hero, their friends, and the two who sweep and wait
  const absents = reprise ? [] : (run.perdus ?? []).filter((id) => PERDU[id] && !run[id])
  const A = amis(t, ctx, [...tous, ...M.map((c) => c.f)], { depart: DEPART, absents, ou: Object.fromEntries(absents.map((id) => [id, { x: PERDU[id].x, z: PERDU[id].z, yaw: h() * 6 }])) }), { H, moi, C } = A
  for (const id of absents) C[id].couleur.met(false, true), (C[id].arret = 1)
  const qui = (f) => ([3, 4, 5].includes(f.body) ? 'Une femme' : 'Un homme')
  const N = double(t, { id: 'nao', name: 'nao', look: 'nao', person: nao }, ...xy(0.05, -1.75), SUD), G = double(t, MAIGRE, ...xy(0, 48), OUEST)
  if (t.vu) G.objet('d', balai(mat), { p: [0, -0.09, 0], tour: [-0.35, 0, 0] }), N.objet('d', gourde(mat), { p: [0, -0.1, 0.012], tour: [-1.3, 0, 0] })
  const maigre = { id: 'maigre', nom: '', x: 0, z: 48, etat: 'seul', n: 0, d: G, balaie: true }
  N.tient(DEBOUT, { sec: true })
  G.vie = (o, time) => { if (maigre.balaie) { const p = BALAIE(sin(time * 2.1)); for (let i = 0; i < 40; i++) o[i] = p[i] } }
  const oren = { id: 'oren', nom: 'Oren', x: TAMBOUR.x, z: TAMBOUR.z, etat: 'seul', n: 0 }

  let etape = 'jeu', temps = reprise ? COUP + 6 : 0, cible = null, roue = null, vue = null, cri = 0, tape = null, recherche = 0, propos = 9, venue = 5, dernier = 0, k = 0, gardes = new Set()
  const dits = new Set(), dune = (c, fn) => { if (!dits.has(c)) dits.add(c), fn() }
  const seuls = () => M.filter((c) => c.etat !== 'la'), apres = () => temps > COUP

  // ---- A name comes back, and twenty people with it --------------------------------------
  const lachee = (f) => { for (const o of b.tous) if (o.rival === f) o.rival = null }
  function calme(f) {
    lachee(f)
    if (f.etat === 'terre' || f.assise) b.releve(f), (f.assise = false)
    else b.libre(f)
    Object.assign(f, { etat: 'scene', rival: null, elan: null, but: null, regard: null, tenue: null, assaut: false, alerte: false, solide: true })
  }
  // Two people, chest against chest. The tools are left in the grass.
  function serre(f, g) {
    const dx = g.p.x - f.p.x, dz = g.p.z - f.p.z, l = hypot(dx, dz) || 1, mx = (f.p.x + g.p.x) / 2, mz = (f.p.z + g.p.z) / 2
    for (const [o, s] of [[f, -1], [g, 1]]) {
      o.solide = false
      o.serre = o === f ? g : f
      o.but = { x: mx + (s * dx * 0.23) / l, z: mz + (s * dz * 0.23) / l, yaw: Math.atan2(s * dx, s * dz), pace: 1.5 + 0.5 * h(), stop: 0.06, arrive: () => {
        o.but = null
        o.yaw = Math.atan2(s * dx, s * dz)
        const avant = o.gear, objet = b.depose(o)
        if (objet) o.rendre = { gear: avant, objet }
        b.joue(o, 'etreinte', { fade: 0.3, tenir: true, vite: 0.85 + 0.3 * h() })
      } }
    }
  }
  function desserre(f) {
    f.solide = true
    f.serre = null
    if (f.rendre) {
      const i = b.objets.indexOf(f.rendre.objet)
      if (i >= 0) b.objets.splice(i, 1), t.army.dismiss(f.rendre.objet)
      f.gear = f.rendre.gear
      f.arme = true
      f.rendre = null
    }
  }
  const salut = (f) => (f.arme && ['arme', 'hampe', 'porte'].includes(f.style) ? f.style : 'libre') + '.salut'
  S.loi.reveil = (g, f) => {
    if (g.file) return
    calme(g)
    const c = (g.ile = f.ile)
    if (!c) return
    c.n++
    if (f !== c.f && !f.serre && !f.but && g.grain < 0.6 && f.etat === 'scene') return serre(f, g)
    // The others make a ring, and nod.
    const i = c.anneau = (c.anneau ?? 0) + 1, tour = floor(i / 9), a = (i % 9) * 0.7 + tour * 0.35 + 0.5, r = 2.5 + 1.05 * tour, x = c.x + r * sin(a), z = c.z + r * cos(a)
    const p = local(g.p), q = libre(x, z) ? { x, z } : { x: p.x + 0.4 * (c.x - p.x), z: p.z + 0.4 * (c.z - p.z) }
    g.but = { ...ici(q.x, q.z), yaw: cap(q, c), pace: 1.7 + 0.8 * h(), stop: 0.4, arrive: () => { g.but = null; if (h() < 0.7) b.joue(g, salut(g), { fade: 0.2 }) } }
  }
  // Round and round, so that two neighbours never answer the same thing.
  const tourne = (cle, l) => t.pioche(cle, l) ?? l[(run.dits[cle] - 1) % l.length]
  function sors(n) {
    for (const f of file.splice(max(0, file.length - n), n)) {
      f.file = false
      f.ferme = false
      S.loi.rends(f, true, { propage: false })
      calme(f)
      const p = local(f.p), s = h() < 0.5 ? -1 : 1
      f.but = { ...ici(s * (4.2 + 2 * h()), p.z + 5 + 9 * h()), pace: 1.9, stop: 0.4, arrive: () => (f.but = null) }
    }
  }
  function juste(c) {
    const encore = memoire.vus?.includes(c.id), avant = c.etat === 'adopte'
    c.etat = 'la'
    c.f.but = null
    c.n = 1
    c.anneau = 0
    c.choix = null
    c.f.tempo = undefined
    recherche = 0
    run.faux = run.faux.filter((q) => !q.startsWith(c.id + ':'))
    memoire.vus = [...new Set([...(memoire.vus ?? []), c.id])]
    if (apres() && !memoire.la.includes(c.id)) memoire.la.push(c.id)
    if (c.revenant) run.revenants = max(run.revenants ?? 0, M.filter((q) => q.revenant && q.etat === 'la').length)
    S.loi.rends(c.f, c.nom, { reste: c.revenant ? 39 : 24 })
    son.bruit?.('verre', A.pan(c.x, c.z), loin(c, H), 1)
    if (apres()) sors(5)
    const vers = () => { if (c.etat === 'la' && !c.serre) c.f.regard = { get x() { return R.x + H.x }, get z() { return R.z + H.z } } }
    c.f.solide = true
    t.tais()
    if (c.id === 'tokue') t.dis(encore ? ENCORE.tokue : BON.tokue)
    else if (c.id === 'kumeji' && !encore) b.joue(c.f, 'metier.ligne', { fade: 0.2, au: 0.8, quand: () => t.dis([['Kumeji', 'Raté.']]), puis: () => { b.joue(c.f, 'metier.mains', { fade: 0.3 }), vers() } }), t.dis(BON.kumeji)
    else {
      b.joue(c.f, 'metier.mains', { fade: 0.3, puis: vers })
      const autre = c.id === 'chika' ? par.sakubei : c.id === 'sakubei' ? par.chika : null
      if (autre?.etat === 'la') t.dis(SCIEURS, () => { if (c.etat === 'la' && autre.etat === 'la') calme(c.f), calme(autre.f), serre(c.f, autre.f) })
      else t.dis(avant ? [[c.nom, t.pioche('repare', REPARE) ?? REPARE[0]]] : (encore ? ENCORE : BON)[c.id])
    }
    // What the others make of it, once the ring is closed.
    t.apres(5.2, () => {
      if (etape !== 'jeu' || t.parle) return
      if (A.la('kaede')) dune('compte', () => t.dis([['kaede', `Un nom. Et ${nombre(min(69, c.n))} personnes.`], ...(A.la('rino') ? [['rino', 'Tu en connais combien, des noms ?', { mood: 'joie' }]] : [])]))
    })
  }
  // A wrong one sticks. They are polite, and somebody else's family is waiting.
  function colle(c, nom) {
    c.etat = 'adopte'
    c.porte = nom
    c.choix = null
    c.f.tempo = undefined
    recherche = 0
    run.faux = [...run.faux.filter((q) => !q.startsWith(c.id + ':')), c.id + ':' + nom]
    S.loi.rends(c.f, nom, { propage: false })
    son.faux?.()
    b.libre(c.f)
    c.f.solide = true
    b.joue(c.f, 'metier.mains', { fade: 0.3, puis: () => {
      if (c.etat !== 'adopte') return
      const l = tous.filter((f) => !f.porte && !f.file && f.etat !== 'terre' && !f.assise).sort((p, q) => loin(local(p.p), c) - loin(local(q.p), c)).slice(2, 4), lieu = l[0] ? local(l[0].p) : { x: c.x + 3, z: c.z }
      l.forEach((f) => { calme(f), S.loi.rends(f, true, { propage: false }), (f.regard = c.f.p), t.apres(1, () => f.etat === 'scene' && b.joue(f, 'salue', { fade: 0.2 })) })
      const q = { x: mix(c.x, lieu.x, 0.75), z: mix(c.z, lieu.z, 0.75) }
      c.f.but = { ...ici(q.x, q.z), pace: 1.5, stop: 0.3, arrive: () => (c.f.but = null) }
      t.dis(tourne('famille', FAMILLE)(nom).map(([w, s]) => [w === 'x' ? c.nom : w, s]))
    } })
    t.tais()
    t.dis([[nom, tourne('faux', FAUX)(nom)]])
  }

  // ---- The wheel ------------------------------------------------------------------------------
  const melange = (l) => { const r = [...l]; for (let i = r.length - 1; i > 0; i--) { const j = floor(h() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] } return r }
  const METIER = Object.fromEntries([...Object.values(SIX), ...VOISINS].map((o) => [o.nom, o.metier]))
  function mots(c) {
    if (c.id === 'oren') return [{ nom: 'Oren', note: 'le dernier de la liste' }]
    const six = Object.values(SIX).map((o) => o.nom), autres = VOISINS.map((o) => o.nom)
    if (c.ami) return melange([FAMILIER[c.id], ...melange([...Object.values(FAMILIER).filter((n) => n !== FAMILIER[c.id]), moiNom, ...six]).slice(0, 3)]).map((nom) => ({ nom }))
    if (c.id === 'maigre') return melange([...six, ...autres]).slice(0, 4).map((nom) => ({ nom }))
    // Somebody from this morning, and one whom we have only heard once.
    const l = melange([c.nom, ...melange(six.filter((n) => n !== c.nom)).slice(0, 2), ...melange(autres).slice(0, 1)])
    return l.map((nom) => ({ nom, note: c.revenant || apres() ? '' : METIER[nom] }))
  }
  function vise(c) {
    if (c === cible) return
    roue?.clear()
    cible = c
    roue = null
    if (!c) return
    c.choix ??= mots(c)
    roue = ordres(t, c.choix.map((o) => ({ ...o, fn: () => dis(c, o.nom) })))
  }
  // The camera goes to where the hands can be seen: in front of them, on our side.
  function regard(c) {
    const yaw = c.f?.yaw ?? c.d?.d?.yaw ?? c.d?.yaw ?? cap(c, H), bas = c.geste === 'sabotier' && c.etat === 'seul'
    let best = null
    // A door is seen from the side where there is no door.
    for (const s of c.geste === 'porte' && c.etat === 'seul' ? [1] : [-1, 1]) for (const a of [0.6, 0.9, 1.25, 1.6]) {
      const p = { x: c.x - 2.7 * sin(yaw + s * a), z: c.z - 2.7 * cos(yaw + s * a) }, u = clamp(((H.x - p.x) * (c.x - p.x) + (H.z - p.z) * (c.z - p.z)) / 7.29)
      // Never through ourselves: we may be at the edge of the picture, not in the middle.
      const nous_ = hypot(H.x - p.x - (c.x - p.x) * u, H.z - p.z - (c.z - p.z) * u), prix = loin(p, H) + (libre(p.x, p.z) ? 0 : 9) + 9 * max(0, 1.05 - nous_) + abs(a - 0.9)
      if (!best || prix < best.prix) best = { ...p, prix }
    }
    if (c.id === 'oren') best = { x: c.x + 1.6, z: c.z + 3.4 }
    const de = [best.x, bas ? 1.25 : 1.62, best.z], vers = [c.x, bas ? 0.78 : 1.2, c.z]
    A.degage(de, vers, 0.8)()
    return { de, vers, fov: 42 }
  }
  // Wahei walks while we are looking for his name, and he walks towards the lens.
  function suitLe(v) {
    const dx = v.c.x - v.x, dz = v.c.z - v.z
    if (!dx && !dz) return
    for (const p of [v.la.de, v.la.vers]) p[0] += dx, (p[2] += dz)
    v.x = v.c.x
    v.z = v.c.z
  }
  function dis(c, nom) {
    cri = 0.6
    t.crie('hero', nom + ' !')
    moi.joue([[0, CRI, 20], [0.7, LIBRE, 8]], { fin: 1 })
    t.secoue(0.08)
    t.apres(0.6, () => {
      if (etape !== 'jeu') return
      if (c.id === 'oren') return creve(c)
      if (c.id === 'maigre') return (c.choix = null), c.n++, (maigre.balaie = false), G.tient(DROIT, { vite: 6 }), G.regarde({ x: R.x + H.x, y: 1.6, z: R.z + H.z }), t.dis([['Le grand maigre', t.pioche('non', NON) ?? NON[0]]]), t.apres(4.5, () => { (maigre.balaie = true), G.regarde(null) })
      if (c.ami) return nom === FAMILIER[c.id] ? retrouve(c.ami) : t.dis([[c.id, c.id === 'takeru' ? 'Ça m’irait aussi. Pour le foulard !' : c.id === 'rino' ? 'Il est loin, votre ami. Ici, il n’y a que moi.' : 'Je ne sais pas qui c’est. Restez derrière.']])
      nom === c.nom ? juste(c) : colle(c, nom)
    })
  }
  // The burst drum. There is only one name for it, and nobody under it.
  function creve(c) {
    c.n++
    run.oren = min(2, run.oren + 1)
    son.tambour?.(0.2, 2)
    if (c.n === 1) t.apres(2.2, () => dune('oren', () => t.dis([['hero', 'Encore une fois.']])))
    else if (c.n === 2) t.apres(1.8, () => t.dis([[A.la('rino') ? 'rino' : 'Un gris', A.la('rino') ? 'Il n’est pas là.' : 'Il n’y a personne, là-dedans.'], ['hero', 'Il répond en retard.']]))
  }
  function retrouve(c) {
    c.etat = 'la'
    c.occupe = false
    run[c.id] = true
    if (c.id === 'takeru') run.takeru = 'cote'
    c.couleur.met(true)
    c.d.tient(DEBOUT).tourne(cap(c, H)).regarde({ x: R.x + H.x, y: 1.6, z: R.z + H.z })
    son.bruit?.('verre', A.pan(c.x, c.z), loin(c, H), 1)
    recherche = 0
    t.tais()
    t.dis(PERDU[c.id].bon, () => c.d.regarde(null))
  }
  // They have no name, and an opponent anyway: whoever is there.
  function convaincu(c, dt) {
    const p = PERDU[c.id]
    if ((c.arret -= dt * b.tempo) > 0) return
    c.arret = 1.5 + 1.3 * h()
    const f = b.proche(R.x + c.x, R.z + c.z, 5, (o) => o.etat === 'lutte')
    if (f) c.d.tourne(cap(c, local(f.p)))
    c.d.joue([[0, GARDE, 14], [0.4, COGNE, 26], [0.75, GARDE, 12]], { fin: 1.2 })
    if (loin(c, H) < 7) dune('perdu' + c.id, () => t.dis([[c.id, p.dit]]))
  }

  // ---- The queue at the stairs: people who want to forget properly --------------------------------
  const file = [], rang = (i) => ({ x: 2.05 + 0.3 * sin(i * 0.9), z: -0.6 + 0.9 * i })
  function vaRang(f, i) { const q = rang(i); f.but = { ...ici(q.x, q.z), yaw: NORD + 0.25, pace: loin(local(f.p), q) > 3 ? 2.1 : 1.1, stop: 0.14, arrive: () => (f.but = null) } }
  function entre() {
    const q = rang(file.length)
    let best = null, d = 1e9
    for (const f of tous) if (!f.porte && !f.file && !f.serre && f.gris === 1 && loin(local(f.p), q) < d) (d = loin(local(f.p), q)), (best = f)
    if (!best) return
    calme(best)
    best.file = best.ferme = true
    file.push(best)
    vaRang(best, file.length - 1)
  }
  function perdu() {
    etape = 'perdu'
    k = 0
    vise(null)
    t.tais()
    file.forEach((f, i) => { f.solide = false; const a = i * 2.4; f.but = { ...ici(0.42 * sin(a), -2.5 - 0.3 * (i % 5) + 0.2 * cos(a)), yaw: NORD + 0.8 * sin(a), pace: 2.6 + 0.8 * h(), stop: 0.1, arrive: () => (f.but = null) } })
    N.va(...xy(-1.5, -1.1), 2.2, OUEST + 0.6)
    t.apres(2.1, () => { son.chute?.(3), son.bois?.(3), t.dis([['nao', 'C’est complet.']]) })
  }

  // ---- The third bell ---------------------------------------------------------------------------
  let coup = null
  function corneilles() {
    dune('coup3', () => {
      coup = S.coup({ dans: 3, passe: touche })
      memoire.coup = true
      const nommes = tous.filter((f) => f.porte && f.etat === 'scene')
      // Those who are being called when it goes by. Nobody underlines it.
      gardes = new Set(nommes.sort((p, q) => loin(local(p.p), H) - loin(local(q.p), H)).slice(0, NEUF))
      run.neuf = gardes.size
      const e = [...gardes][0]
      if (e) t.apres(2.3, () => { t.crie(qui(e), 'Otane ! Reste avec moi, Otane !') })
      t.apres(2.8, () => { for (const f of gardes) S.loi.appelle(f, 7.5), b.libre(f), b.joue(f, 'brandit', { fade: 0.2 }) })
    })
  }
  function touche(f, tenu) {
    if (tenu) return
    const c = f.ile?.f === f ? f.ile : null
    if (c) {
      // The word that was about to be said goes with the rest.
      if (c === cible) vise(null)
      c.etat = 'seul'
      c.choix = null
      desserre(f)
      b.libre(f)
      const reprend = () => { if (c.etat === 'seul') c.x = pose_(c.id)[0], c.z = pose_(c.id)[1], (f.yaw = c.yaw), travaille(c) }
      f.regard = null
      // They had walked away from their work with somebody: they go back to it on foot.
      if (loin(local(f.p), { x: pose_(c.id)[0], z: pose_(c.id)[1] }) > 0.5) t.apres(1 + h(), () => c.etat === 'seul' && (f.but = { ...ici(pose_(c.id)[0], pose_(c.id)[1]), pace: 1.8, stop: 0.12, arrive: () => { f.but = null, reprend() } }))
      else t.apres(0.6 + 1.2 * h(), reprend)
      return
    }
    f.ile = null
    if (f.etat !== 'scene') return
    desserre(f)
    b.libre(f)
    f.etat = 'libre'
    f.but = f.regard = null
    f.tenue = f.grain < 0.35 ? 'oublie' : null
    // It takes them a moment to find somebody to be against.
    t.apres(5 + 6 * h(), () => { if (!f.porte && !f.file && f.etat === 'libre' && !fige) f.tenue = null, b.charge(f, f.p.x, f.p.z) })
  }
  function trois(dt) {
    const r = coup?.parti?.r ?? 0
    if (!r) return
    for (const c of A.eux) if (c.etat === 'la' && !c.passe && r > hypot(c.x - W.x, c.z - W.z)) c.passe = true, c.couleur.met(false), (c.d.humeur = 'doute')
    if (A.eux.every((c) => c.etat !== 'la' || c.passe)) dune('rappel', () => {
      const l = A.eux.filter((c) => c.etat === 'la')
      // Whoever is being called right now has to be called first.
      const rappelle = () => {
        if (!l.length || etape !== 'jeu') return
        if (roue?.ouvert || cri > 0) return t.apres(0.15, rappelle)
        t.crie('hero', l.map((c) => FAMILIER[c.id]).join('. ') + '.')
        cri = 1.5 // three names, and one breath for them
        l.forEach((c, i) => t.apres(0.5 + 0.45 * i, () => (c.couleur.met(true), (c.d.humeur = 'calme'))))
        t.apres(2.6, () => {
          const d = []
          if (A.la('kaede')) d.push(['kaede', 'Trois.', { mood: 'calme' }])
          if (A.la('takeru')) d.push(['takeru', 'Ils ont encore perdu leur métier ?', { mood: 'peine' }])
          if (A.la('rino')) d.push(['rino', 'Non. Regarde leurs mains.'])
          if (d.length) t.dis(d)
        })
      }
      t.apres(1.1, rappelle)
    })
  }

  // ---- What is said on the way ---------------------------------------------------------------------
  function propose() {
    if (t.parle || roue?.ouvert) return
    const pres = A.eux.filter((c) => c.etat === 'la'), d = loin(H, { x: 0, z: -1.75 })
    if (d < 12 && flags['coeur.promesse-nao'] === 'toi') return dune('promesse', () => t.dis([['nao', 'Je te surveille comme du lait. De loin.', { mood: 'ruse' }]])), (propos = 6)
    if (d < 16 && file.length > 1) {
      if (!dits.has('nao')) return dits.add('nao'), t.dis([['nao', 'Je leur demande leur nom, pour la liste. Ils cherchent. Ça prend un temps fou, c’est parfait.', { mood: 'ruse' }]]), (propos = 6)
      const l = t.pioche('file', FILE)
      if (l) return t.dis(l), (propos = 9)
    }
    if (temps > 38 && temps < COUP - 9 && A.la('kaede') && !dits.has('retiens')) return dits.add('retiens'), t.dis([['kaede', 'Retiens qui fait quoi. Elle peut repasser.', { mood: 'peur' }]]), (propos = 9)
    if (apres() && file.length > 5 && pres.length && !dits.has('queue')) return dits.add('queue'), t.dis([[pres[0].id, pres[0].id === 'kaede' ? `${Nombre(file.length)} devant l’escalier. Il ne va pas les faire patienter toute la journée.` : 'Ils font la queue devant l’escalier. Ils veulent descendre, sans savoir qui descend.']]), (propos = 9)
    const f = b.proche(R.x + H.x, R.z + H.z, 7, (o) => o.etat === 'lutte')
    const l = f && t.pioche('bagarre', BAGARRE)
    if (l) t.dis(l)
    propos = 11 + 5 * h()
  }

  // ---- Everybody at once -----------------------------------------------------------------------------
  function tout() {
    etape = 'film'
    vise(null)
    fige = true
    ui.etat.touche = null
    t.tais()
    file.splice(0).forEach((f) => (f.file = f.ferme = false))
    for (const c of A.eux) if (c.etat !== 'la') c.etat = 'la', (run[c.id] = true), c.couleur.met(true)
    run.takeru ??= 'cote'
    run.takeru === true && (run.takeru = 'cote')
    const O = { x: 0, z: 58 }, vus = new Set()
    // The noise goes out from here to the walls, and everybody hugs whoever they were hitting.
    const rallume = () => {
      for (const f of [...tous, ...M.map((c) => c.f)]) if (!vus.has(f)) {
        vus.add(f)
        const g = f.etat === 'lutte' && f.rival && !vus.has(f.rival) && !f.rival.ile ? f.rival : null
        if (g) vus.add(g)
        t.apres(0.15 + loin(local(f.p), O) / 17 + 0.4 * h(), () => {
          for (const o of g ? [f, g] : [f]) if (!o.porte) S.loi.rends(o, o.vrai || true, { propage: false }), o.ile?.f !== o && calme(o)
          if (g) return serre(f, g)
          const p = f.serre ? null : b.proche(f.p.x, f.p.z, 3.2, (o) => o !== f && !o.serre && o.porte && o.etat === 'scene' && !o.but)
          if (p && f.id !== 'tokue') calme(f), calme(p), serre(f, p)
        })
      }
    }
    A.fixe({ x: 0.2, z: 57.6, yaw: NORD })
    const lieu = { kaede: [0.15, 55.6, SUD], rino: [-0.95, 56.5, EST], takeru: [1.1, 56.7, OUEST] }
    for (const c of A.eux) (c.occupe = true), c.d.place(...xy(lieu[c.id][0], lieu[c.id][1]), lieu[c.id][2]).tient(DEBOUT, { sec: true }), c.d.regarde(null)
    G.place(...xy(0, 48), OUEST)
    const nous_ = [[0.1, 56.6, 2.7, 9]]
    garde = nous_
    plans(t, [
      { de: [3.4, 1.7, 61.8], vers: [0, 1.25, 57], de2: [10, 9.5, 77], vers2: [-1, 0, 56], fov: 46, s: 7.4, net: true, quand: [[0.3, rallume]], dit: [[0.8, 'Une femme', 'Otane ! C’est moi, Otane !'], [2.7, 'Un homme', 'J’ai cru que tu étais moi !'], [4.8, 'Un foulard rouge', 'On ne se lâche plus.']] },
      { de: [-6, 3.2, 70], vers: [2, 0.8, 56], de2: [-5.2, 2.9, 68.4], fov: 48, s: 9.6, net: true, sourd: 0, quand: [[0.5, () => { S.corneilles.revient?.(), S.coup({ dans: 1.6, passe: quatre }) }]], dit: [[1, 'Une femme', 'Tu m’as manqué.'], [2.5, 'Un homme', 'Toi aussi. Depuis ce matin.'], [8, 'kaede', 'Quatre.']] },
    ], bilan)
  }
  let garde = null
  // Nobody was speaking. The arms stay shut, around somebody.
  function quatre(f, tenu) {
    if (tenu) return
    f.ile = null
    if (f.serre && f.fige > 1e6) t.apres(3.5 + 4 * h(), () => { if (!f.porte) f.solide = true, b.libre(f), (f.serre = null), (f.tenue = f.grain < 0.5 ? 'oublie' : null), f.p.x += 0.12 * sin(f.yaw), f.p.z += 0.12 * cos(f.yaw) })
    else b.libre(f), (f.but = f.regard = null), (f.tenue = f.grain < 0.4 ? 'oublie' : null)
  }
  function bilan() {
    S.rumeur = 0
    const n = clamp(run.neuf ?? 0, 0, NEUF), P = (id) => (id === 'hero' ? { x: H.x, z: H.z, id } : C[id]), face = { rino: 'takeru', kaede: 'hero', hero: 'kaede', takeru: 'rino' }
    for (const c of A.eux) c.couleur.met(false, true)
    const un = (id, s, dit, more = {}) => A.sur(P(face[id]), P(id), { sens: id === 'takeru' || id === 'hero' ? -1 : 1, s, dit, ...more })
    plans(t, [
      un('hero', 2.9, [[0.3, 'hero', 'Kaede. Rinô. Takeru.']], { quand: [[0.8, () => C.kaede.couleur.met(true)], [1.3, () => C.rino.couleur.met(true)], [1.8, () => C.takeru.couleur.met(true)]] }),
      un('rino', 3.4, [[0.6, 'rino', 'Tout. Elle a tout repris.', { mood: 'peine' }]]),
      un('hero', 1.9, [[0.3, 'hero', 'Je recommence.']]),
      un('rino', 6, [[0.2, 'rino', 'Tu recommences quatre cents noms, et elle, elle tape une fois. Compte.', { mood: 'colère' }]]),
      ...(n ? [
        un('kaede', 3.2, [[0.4, 'kaede', `J’ai compté. Il en reste ${nombre(n)}.`, { mood: 'calme' }]]),
        un('rino', 1.9, [[0.2, 'rino', `${Nombre(n)} quoi ?`, { mood: 'doute' }]]),
        un('kaede', 8.6, [[0.2, 'kaede', `${Nombre(n)} en couleur, au troisième. Ceux qu’on appelait quand c’est passé.`], [5.2, 'kaede', 'Là, ils se faisaient des câlins. Zéro.', { mood: 'peine' }]], { recul: 0.05, fov: 31 }),
      ] : [
        un('kaede', 7.4, [[0.4, 'kaede', 'J’ai compté. Zéro. Personne n’appelait personne.', { mood: 'calme' }], [4.3, 'kaede', 'Ils se faisaient des câlins.', { mood: 'peine' }]]),
      ]),
      un('takeru', 2.9, [[0.4, 'takeru', 'C’étaient de bons câlins.', { mood: 'peine' }]]),
      un('rino', 6, [[0.3, 'rino', 'Il faudrait que tout le monde parle en même temps, à quelqu’un de précis.', { mood: 'doute' }]]),
      un('kaede', 2.7, [[0.6, 'kaede', 'Une dispute.', { mood: 'ruse' }]]),
    ], () => { A.rends(), (etape = 'fini') })
  }

  // ---- How it begins ---------------------------------------------------------------------------------
  function commence() {
    etape = 'jeu'
    A.lache()
    A.rends()
    for (const c of A.eux) c.occupe = false
    moi.tient(LIBRE)
  }
  if (reprise) {
    // Those who were found after the bell are still there, with the people they had called.
    for (const id of memoire.la) { const c = par[id]; c.etat = 'la'; b.libre(c.f); S.loi.rends(c.f, c.nom, { reste: c.revenant ? 39 : 24 }) }
    commence()
  } else if (!t.essai) {
    etape = 'film'
    const r = A.la('rino'), T = pose_('tetsuzo')
    plans(t, [
      { de: [15, 6.2, 86], vers: [-3, 0.8, 60], de2: [11.5, 4.6, 80], fov: 46, s: 6.6, net: true, dit: [[0.8, 'Un gris', 'On se bat pour quoi, déjà ?'], [2.9, 'Un autre', 'Pour le foulard.'], [4.6, 'Un gris', 'Ah oui.']] },
      { de: [T[0] + 1.75, 0.95, T[1] - 1.2], vers: [T[0], 0.72, T[1] - 0.28], de2: [T[0] + 1.5, 0.9, T[1] - 1.1], fov: 38, s: 5.6, vide: 1.2, dit: [[2.7, r ? 'rino' : 'hero', r ? 'Écoutez. Quelqu’un travaille.' : 'Quelqu’un travaille.']] },
      { de: [0.5, 1.52, 58.2], vers: [0.1, 1.36, 61.6], de2: [0.4, 1.5, 58.6], fov: 42, s: r || A.la('kaede') ? 6.4 : 3.6, vide: 1, quand: [[0, A.degage([0.5, 1.52, 58.2], [0.1, 1.36, 61.6], 1.5)]], dit: r ? [[0.5, 'rino', 'Un maillet. Sans maillet.', { mood: 'doute' }], [3.2, A.la('kaede') ? 'kaede' : 'rino', 'Et des ciseaux, à gauche.']] : [[0.5, A.la('kaede') ? 'kaede' : 'hero', 'Et des ciseaux, à gauche.']] },
    ], commence)
  } else commence()

  let sourd = 0
  const vacarme = (dt) => {
    if ((sourd -= dt) > 0) return
    sourd = 0.12
    let n = 0, m = 0
    for (const f of tous) { const w = 1 / (1 + loin(local(f.p), H) / 24); if (!f.porte && f.etat === 'lutte') n += w; else if (f.porte) m += w }
    if (!fige) S.rumeur = max(min(1, n / 62), 0.4 * min(1, m / 60))
    else if (etape === 'film') S.rumeur = 0.75 * min(1, m / 70)
  }

  return {
    get etat() { return { mains: true, etape, M, C, H, A, cible, roue, choix: cible?.choix, temps, file, perdus: A.eux.filter((c) => c.etat !== 'la'), S, k, run } },
    update(dt, time, i) {
      A.suis(dt)
      const d = dt * b.tempo
      cri = max(0, cri - dt)
      vacarme(dt)
      for (const c of M) if (c.etat === 'seul' && c.f.fige > 1e6) ouvre(c, dt)
      else if (c.etat !== 'la') { const p = local(c.f.p); (c.x = p.x), (c.z = p.z) }
      if (etape === 'fini') return { done: true, hold: true, view: oeil([0.45, 1.58, 58.4], [0.15, 1.5, 55.6], 33) }
      A.ecarte(garde ?? [...M.map((c) => [c.x, c.z, c.etat === 'seul' ? 2.2 : 1.1]), ...A.eux.filter((c) => c.etat === 'la').map((c) => [c.x, c.z, 0.8]), [H.x, H.z, 1.25], [0, 48, 1.9], [TAMBOUR.x, TAMBOUR.z, 1.8], [0, -1.6, 1.5]], dt)
      if (t.film) return {}
      if (etape === 'perdu') {
        k += dt
        if (k > 5) return { hold: true, failed: 'C’est complet. Quinze personnes sur trois marches, et aucune ne sait reculer.' }
        return { hold: true, view: oeil([mix(4.2, 3.4, lisse(k / 4)), 2.5, mix(5.2, 4, lisse(k / 4))], [0, 0.9, -2.6], 42) }
      }
      if (etape !== 'jeu') return { hold: true }
      A.suit(dt)
      for (const c of A.eux) if (c.etat === 'perdu') convaincu(c, dt)
      temps += d
      propos -= d
      if (propos < 0) propose()
      // The bell, and what it leaves in front of the stairs.
      if (temps > COUP - 3 && !reprise && !roue?.ouvert) corneilles()
      if (!reprise) trois(dt)
      if (temps > COUP + 6 && (venue -= d) < 0) venue = 4.7 + 1.3 * min(2, t.essai), entre() // slower after a fall
      for (let j = 0; j < file.length; j++) if (file[j].rg !== j) (file[j].rg = j), vaRang(file[j], j)
      if (file.length >= PLEIN && !roue?.ouvert) return perdu(), { hold: true, view: oeil([4.2, 2.5, 5.2], [0, 0.9, -2.6], 42) }
      if (temps > COUP + 14 && !roue?.ouvert && !t.parle && cri <= 0 && (temps > FIN || !seuls().length)) return tout(), {}

      // Who is in front of us?
      const l = [...M.filter((c) => c.etat !== 'la'), maigre, ...(oren.n < 2 ? [oren] : []), ...A.eux.filter((c) => c.etat === 'perdu').map((c) => (c.cible ??= { id: c.id, ami: c, d: c, get x() { return c.x }, get z() { return c.z }, etat: 'perdu' }))]
      const pres = l.map((c) => ({ c, d: loin(c, H) })).filter((q) => q.d < PRES).sort((p, q) => p.d - q.d)[0]?.c ?? null
      if (!roue?.ouvert && !i.held) vise(cri > 0 ? null : pres)
      else if (!roue?.ouvert && !cible) vise(cri > 0 ? null : pres)
      ui.etat.touche = null
      if (cible && roue) {
        const { tap, hold } = roue.update(dt, cri > 0 ? { x: 0, y: 0 } : i)
        // While we look at them, time only goes on in their hands.
        if (cible.f) cible.f.tempo = roue.ouvert ? 0.85 / 0.16 : undefined
        if (roue.ouvert) {
          vue ??= { k: 0, dep: A.objectif(), la: regard(cible), c: cible, x: cible.x, z: cible.z }
          vue.retour = false
          suitLe(vue)
          vue.k = min(1, vue.k + dt / 0.35)
          A.regarde(cap(H, cible))
          return { hold: true, view: A.vue(vue.dep, vue.la, vue.k), text: 'Bâton : choisir. Relâche : crier.' }
        }
        if (hold) return { hold: true }
        if (tap) tape = { c: cible, t: 0 }
        ui.etat.touche = { text: cible.id === 'oren' ? 'Garde appuyé pour l’appeler' : 'Garde appuyé pour dire un nom' }
      } else if (i.pressed && cri <= 0) {
        const f = b.proche(R.x + H.x, R.z + H.z, 3.4, (o) => o.etat === 'lutte'), s = f && t.pioche('pas', PASLUI)
        if (s) cri = 0.5, t.crie(qui(f), s)
      }
      // A touch that was not held is a hand on the shoulder.
      if (tape && !i.held) {
        const c = tape.c, s = !vue && c.etat === 'seul' && !t.parle && t.pioche('tape' + c.id, TAPE[c.id] ?? [])
        tape = null
        if (s) t.dis([[c.id === 'maigre' ? 'Le grand maigre' : ENTENDU[c.id] ?? c.nom, s]])
      }
      if (vue) {
        // On the way back nobody stands in the path of the camera either.
        if (!vue.retour) vue.retour = true, A.degage(vue.la.de, vue.dep.de, 0.95, true)()
        suitLe(vue)
        if ((vue.k -= dt / 0.3) <= 0) vue = null, A.rends(), A.regarde(null), t.pose(R.x + H.x, R.z + H.z, H.yaw)
        else return { hold: true, view: A.vue(vue.dep, vue.la, vue.k) }
      }
      if (!moi.joue_) moi.tient(LIBRE, { vite: 9 })
      recherche += d
      const but = recherche > 11 ? [...M.filter((c) => c.etat === 'seul'), ...A.eux.filter((c) => c.etat === 'perdu')].sort((p, q) => loin(p, H) - loin(q, H))[0] : null
      const text = apres() ? `Devant l’escalier : ${nombre(file.length)}. Plus de place à quinze.` : 'Écoute qui travaille. Regarde ses mains.'
      return { text, ...(temps > COUP + 6 ? { meter: 1 - file.length / PLEIN } : {}), ...(but && !cible ? { target: { name: but.d ? PERDU[but.id].vu : ENTENDU[but.id], ...ici(but.x, but.z) } } : {}) }
    },
    clear() {
      if (t.b) b.tempo = 1
      roue?.clear()
      A.clear()
      ui.etat.prenom = ui.etat.touche = null
      void PI
    },
  }
})
