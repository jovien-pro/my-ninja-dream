import { Group } from 'three'
import { Batch, CLOTH, METAL, WOOD, V, tint } from '../../../geo.js'
import { double } from '../double.js'
import { BOL, CIEL, DOIGT, DROIT, ECRIT, HERBE, MANGE, SERT } from './herbe.js'
import { balai, bols, casserole } from './objets.js'
import { cap, ici } from './lieu.js'

// The five captains. They were given the same table by the story, and they have all
// read article twelve: nobody leaves it before the others. So they are still there,
// round a pot, and they do not know who they are. Each of them goes on doing, with
// great care, the one thing the player saw them do. Nobody here says a name.
const { sin, cos, floor } = Math
export const LES_CINQ = {
  gonza: { id: 'gonza', label: 'L’homme au crayon' },
  hachiro: { id: 'hachiro', label: 'L’homme au balai' },
  kinji: { id: 'kumo.kinji', label: 'L’homme qui regarde le ciel' },
  gennai: { id: 'kiri.gennai', label: 'L’homme aux articles' },
  daigen: { id: 'ame.daigen', label: 'L’homme à la louche' },
}
const PLACES = ['daigen', 'gonza', 'gennai', 'hachiro', 'kinji']

// ---- What they say. The first one is always the first; the others as they come. Those
// with a condition only exist if the player did that, over there.
const PREMIER = [['gonza', 'Restez là. Vous avez des noms plein les bras.'], ['hero', 'Et vous, vous ne partez pas ?'], ['gonza', 'On est de service. Je ne sais plus lequel.'], ['daigen', 'Moi, je sers. C’est déjà ça.']]
const TOUJOURS = [
  [['gennai', 'Article premier. On passe le riz vers la droite.'], ['kinji', 'C’est un vrai article ?'], ['gennai', 'Depuis que je l’ai dit.']],
  [['kinji', 'Pourquoi je regarde tout le temps le ciel ?'], ['gonza', 'Ciel dégagé. C’est noté, avec l’heure.'], ['kinji', 'Ah. Ça va mieux. Je ne sais pas ce que j’avais.']],
  [['daigen', 'J’ai sorti un bol de trop. J’ai compté trois fois.'], ['gennai', 'C’est pour qui ?'], ['daigen', 'Je ne sais pas. Mais je ne le range pas.']],
  [['gennai', 'Article douze. On ne quitte pas la table avant les autres.'], ['gonza', 'Nous sommes cinq. Qui se lève en premier ?'], ['gennai', 'C’est tout le problème de l’article douze.']],
]
const SELON = [
  ['suna.attestation', 'signee', [['gonza', 'J’ai un papier dans la veste. « Battu dans les règles. » Battu par qui ?'], ['hero', 'Quelqu’un de très bien.'], ['gonza', 'C’est souligné. Deux traits. Personne ne met deux traits.']]],
  ['suna.attestation', 'courant', [['gonza', 'D’après ma feuille, j’ai perdu contre un courant d’air.'], ['hero', 'De deux mètres.'], ['gonza', 'Vous étiez là ?'], ['hero', 'Je passais.']]],
  ['iwa.mur', 'hachiro', [['hachiro', 'Quelqu’un m’a demandé, un jour : « On fait comment ? » À moi.'], ['hero', 'Et vous avez répondu ?'], ['hachiro', 'Oui. Je ne sais plus quoi. J’en ai encore le dos droit.']]],
  ['iwa.mur', 'gong', [['hachiro', 'Quelqu’un a frappé avant l’heure. Je suis encore fâché.'], ['daigen', 'Contre qui ?'], ['hachiro', 'Ça, c’est parti. La colère est restée.']]],
  ['iwa.mur', 'enju', [['hachiro', 'Je cherche quelqu’un de petit. Des cornes. Plus de galons que moi.'], ['daigen', 'Votre femme ?'], ['hachiro', 'Non. Ma supérieure, je crois.']]],
  ['kumo.pointes.place', 'chaise', [['kinji', 'J’aimerais bien une chaise. Juste au bord. On m’en a dit beaucoup de bien.'], ['gennai', 'Qui ?'], ['kinji', 'Je ne sais pas. Mais je l’ai cru.']]],
  ['kumo.pointes.place', 'porte', [['kinji', 'Je tiens un parapluie.'], ['gennai', 'Il n’y a pas de parapluie.'], ['kinji', 'Je sais. Mais si je le lâche, quelqu’un sera trempé.']]],
  ['kiri.aveu', 'dit', [['gennai', 'Ceux qui viennent du large passent d’abord. C’est à nous d’attendre.'], ['gonza', 'Quel article ?'], ['gennai', 'Celui-là n’a pas de numéro. On me l’a dit en face.']]],
  ['kiri.aveu', 'envoye', [['gennai', 'J’ai une question à poser à une dame. Elle tient une barre.'], ['daigen', 'Laquelle, de question ?'], ['gennai', 'Je l’ai oubliée. J’ai toujours peur de la réponse.']]],
  ['ame.louche', 'servir', [['daigen', 'Demain, à midi, je dirai non à quelqu’un.'], ['kinji', 'À qui ?'], ['daigen', 'Je ne sais plus. Mais elle y sera, et moi aussi.']]],
  ['ame.louche', 'debout', [['daigen', 'Il y a une dame debout contre un mur, dans ma tête.'], ['gonza', 'Vous la servez ?'], ['daigen', 'Non. Ça m’énerve beaucoup. Reprenez du riz.']]],
  ['ame.louche', 'louche', [['daigen', 'Elle penche, ma louche. Ceux de gauche en ont plus.'], ['kinji', 'Qui l’a tordue ?'], ['daigen', 'Moi. Quelqu’un l’a redressée. Presque.']]],
]
const nomme = (l) => l.map(([who, text, extra]) => (who === 'hero' ? [who, text, extra] : [LES_CINQ[who].label, text, extra]))

// The one he bent himself: it still leans to the left.
function louche(mat) {
  const b = new Batch(), m = 0x8f8676
  b.pipe([V(0, 0.04, 0), V(0, -0.14, 0.004), V(0.012, -0.27, 0.006), V(0.055, -0.35, 0)], [0.011, 0.009, 0.008, 0.008], tint(m, 0.9), METAL, 7)
  b.lathe(0.085, -0.4, 0, [[0.001, 0], [0.03, 0.006], [0.05, 0.03], [0.054, 0.05], [0.049, 0.05], [0.026, 0.014], [0.001, 0.01]], () => tint(m, 1.05), METAL, 14)
  const g = new Group()
  b.mesh(g, mat)
  return g
}
function carnet(mat, page = 0xf0e9d8, dos = 0x6a4a36) {
  const b = new Batch()
  b.box(0, 0, 0, 0.13, 0.012, 0.17, dos, 0.003, CLOTH)
  b.box(0.002, 0.009, 0, 0.12, 0.008, 0.16, page, 0.001, CLOTH)
  const g = new Group()
  b.mesh(g, mat)
  return g
}
function crayon(mat) {
  const b = new Batch()
  b.pipe([V(0, 0.05, 0), V(0, -0.07, -0.02), V(0, -0.09, -0.024)], [0.006, 0.006, 0.001], tint(0xa5482c, 1), WOOD, 6)
  const g = new Group()
  b.mesh(g, mat)
  return g
}

// They sit in a ring round (x, z). `ouvre`: the side left open, for the camera and us.
export function capitaines(t, ctx, { x, z, ouvre = 0, r = 1.32, parent }) {
  const mat = ctx.game?.celMat, flags = ctx.save?.flags ?? {}, moi = { x, z, D: {}, objets: null }
  PLACES.forEach((qui, i) => {
    const a = ouvre + 0.72 + ((2 * Math.PI - 1.44) * i) / 4, px = x + r * sin(a), pz = z + r * cos(a), p = ici(px, pz)
    const d = (moi.D[qui] = double(t, LES_CINQ[qui].id, p.x, p.z, cap({ x: px, z: pz }, { x, z })))
    d.tient({ daigen: SERT(0), gonza: ECRIT, gennai: DOIGT, hachiro: DROIT, kinji: CIEL }[qui], { sec: true })
  })
  if (t.vu) {
    moi.D.daigen.objet('d', louche(mat), { p: [0, -0.06, 0], tour: [0.5, 0, 0] })
    moi.D.gonza.objet('g', carnet(mat), { p: [0, -0.05, -0.02], tour: [-0.4, 0, 0] })
    moi.D.gonza.objet('d', crayon(mat), { p: [0, -0.06, 0], tour: [0.3, 0, 0] })
    moi.D.gennai.objet('g', carnet(mat, 0xe4dcc4, 0x3a4258), { p: [0, -0.05, -0.02], tour: [-0.4, 0, 0] })
  }
  if (parent) {
    const g = (moi.objets = new Group()), pot = casserole(mat), b = balai(mat)
    pot.position.set(x, 0, z), pot.scale.setScalar(1.7), (pot.rotation.y = 2.1)
    for (let i = 0; i < 3; i++) { const o = bols(mat), a = ouvre + 1.2 + i * 1.9; o.position.set(x + 0.62 * sin(a), 0, z + 0.62 * cos(a)), (o.rotation.y = a), g.add(o) }
    // His broom, asleep in the grass behind him.
    const h = moi.D.hachiro
    b.position.set(h.x - ici(0, 0).x + 0.35, 0.05, h.z - ici(0, 0).z + 0.1), b.rotation.set(Math.PI / 2, 0, 0.9)
    g.add(pot, b)
    parent.add(g)
  }
  let horloge = 0
  const libres = [...TOUJOURS]
  // What the player did comes before what everybody hears.
  const siens = SELON.filter(([f, v]) => flags[f] === v).map(([, , l]) => l)
  const file = []
  for (let i = 0; i < Math.max(siens.length, libres.length); i++) { if (siens[i]) file.push(siens[i]); if (libres[i]) file.push(libres[i]) }
  moi.file = file
  // Next thing they have to say, or null. What has been said stays said after a fall.
  moi.parle = () => {
    for (const [i, l] of [PREMIER, ...file].entries()) if (t.pioche('capitaines' + i, [l])) return nomme(l)
    return null
  }
  moi.update = (dt, time) => {
    horloge += dt
    const k = floor(horloge / 1.5), D = moi.D, u = (n, m) => (k + n) % m === 0
    D.daigen.tient(SERT((k % 4) / 3), { vite: 6 })
    D.hachiro.tient(u(2, 5) ? MANGE : DROIT, { vite: 6 })
    D.gonza.tient(u(3, 9) ? HERBE : ECRIT, { vite: 7 })
    D.gennai.tient(u(1, 4) ? MANGE : u(0, 3) ? DOIGT : BOL, { vite: 6 })
    D.kinji.tient(u(4, 7) ? BOL : CIEL, { vite: 5 })
  }
  moi.montre = (on) => { for (const d of Object.values(moi.D)) d.montre(on); if (moi.objets) moi.objets.visible = on }
  return moi
}
// Every line, for whoever reads the war without playing it.
export const TOUT = [PREMIER, ...TOUJOURS, ...SELON.map(([, , l]) => l)].map(nomme)
