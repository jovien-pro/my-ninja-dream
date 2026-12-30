// Qui se tient où pendant les scènes à plusieurs. Sans ces fiches, seule la personne que l'étape
// appelle est là : les autres parleraient depuis chez elles, à l'autre bout de la ville.
// Une fiche sous condition d'étape est un séjour : pendant ce temps, la personne n'est pas chez elle.
// Les étapes se comptent à partir de zéro. En ajouter une au milieu d'une quête décale celles d'ici.
import { spotOf } from '../../places.js'
import { people as gens } from './gens.js'

export const people = {}
const lieu = (ward, ahead, side, name) => ({ site: 'kumo', ward, ahead, side, name })
const base = (qui) => (['sena', 'tsubame'].includes(qui) ? qui : 'kumo.' + qui)
const pendant = (quete, etapes) => ({ any: etapes.map((n) => ({ step: [quete, n] })) })
const suite = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
// Quelqu'un ailleurs que chez lui, le temps de quelques étapes. Il se tait, sauf si une scène l'appelle.
const ailleurs = (qui, scene, at, si, plus) => (people['kumo.' + qui + '-' + scene] = { as: base(qui), at, if: si, ...plus })
// Une silhouette sans réplique, tournée vers un point.
const face = (at, vers) => { const p = spotOf(at), c = spotOf(vers); return { ...at, yaw: Math.atan2(p.x - c.x, p.z - c.z) } }
const muet = (id, name, role, kind, seed, at, si) => (people['kumo.' + id] = { name, role, voice: 'Muet.', body: { kind, seed }, at, if: si })
// Autour d'un lieu, tournés vers son centre : { qui: [mètres vers le fond, mètres vers la droite] }.
// `reste` : la personne parle de là où elle est, la mise en scène ne la fait pas entrer dans le cercle.
function autour(centre, scene, quete, etapes, places, plus) {
  const c = spotOf(centre)
  for (const [qui, [ahead, side]] of Object.entries(places)) {
    const at = { ...centre, ahead: centre.ahead + ahead, side: centre.side + side }, p = spotOf(at)
    if (ahead || side) at.yaw = Math.atan2(p.x - c.x, p.z - c.z)
    people['kumo.' + qui + '-' + scene] = { as: base(qui), at, if: { any: etapes.map((n) => ({ step: [quete, n] })) }, ...plus }
  }
}

// Le combat 213, vu des gradins : Tsubame à droite, le meunier à gauche, comme Tetsuji les annonce depuis le bord.
autour(lieu('arena', 0, 1, 'Milieu de la piste'), 'combat-213', 'kumo.deuxieme', [7, 8], { tsubame: [-1.2, 0], tetsuji: [1.6, 3.6] }, { reste: true })
const piste = lieu('arena', 1.2, 1, 'Milieu de la piste')
muet('magoroku', 'Magoroku', 'Meunier, décharge signée', 4, 213, face(piste, people['kumo.tsubame-combat-213'].at), pendant('kumo.deuxieme', [7, 8, 9]))

// On l'entend courir sur les toits : elle ne peut pas être sur la piste. Elle s'en va par le coin de la rue.
ailleurs('tsubame', 'gouttiere', lieu('arena', -25, 16, 'Coin de la gouttière'), pendant('kumo.gauche', [7, 8]))
// Fumie parle de sa fille : sa fille n'est pas là.
ailleurs('masae', 'sejour', lieu('arena', 0, 1.5, 'Bord de la piste'), pendant('kumo.gant', [7]))
ailleurs('sena', 'cote', lieu('arena', -66, -6, 'Dernier banc avant la côte'), pendant('kumo.gant', [4, 5, 6, 7]))
// Le secret des combats arrangés : Tsubame est chez elle du matin de l'inscription au matin suivant.
const logis = { ...lieu('sky', -12, -4, 'Seuil du logis'), n: 1 }
ailleurs('tsubame', 'chez-elle', logis, pendant('kumo.classement', suite(1, 11)))
muet('gonta', 'Gonta', 'Portier de l’arène', 2, 19, lieu('arena', -2, -1, 'Porte des adversaires'), pendant('kumo.classement', [3, 4, 5]))
muet('rokuzo', 'Rokuzo', 'Boiteux, selon les jours', 8, 47, lieu('arena', -2, 0, 'Milieu de la piste'), pendant('kumo.classement', [6]))
// L'aveu que personne n'écoute : les gradins se sont levés, et ils applaudissent. Ils crient de leur place.
autour(lieu('arena', -15, 1, 'Bord de la piste'), 'aveu', 'kumo.classement', [10, 11], {
  bunzo: [3.6, -1.8], densuke: [2.2, -3.8], mume: [4.8, -3.2], omatsu: [5.2, 0.5], kiku: [0, -5],
}, { reste: true })
// « Par qui ? » : la voix vient de l'escalier, et l'intendante n'a pas bougé quand on se retourne.
autour(lieu('court', 15, 6.7, 'Bureau de l’intendante'), 'escalier', 'kumo.nacelle', [4], { masae: [0, 0] })
// Elle descend en courant, et tourne le coin pendant que sa mère compte les marches.
ailleurs('sena', 'descend', lieu('court', 17.4, -11.2, 'Bas de l’escalier'), pendant('kumo.nacelle', [5]))
// Le dîner se prépare : Tsubame est à sa marmite, Sena garde le banc d'en face, Mumé répond depuis son comptoir.
const avantDiner = { all: [{ done: 'kumo.nacelle' }, { not: { done: 'kumo.diner' } }] }
ailleurs('tsubame', 'marmite', logis, { any: [{ step: ['kumo.nacelle', 9] }, { all: [avantDiner, { not: pendant('kumo.diner', [7, 8]) }] }] })
// Après le dîner, Sena parle d'elle sur le banc : Tsubame est passée derrière le logis, on ne la voit plus.
ailleurs('tsubame', 'nuit', { ...lieu('sky', -25, -16, 'Derrière le logis'), n: 1 }, pendant('kumo.diner', [7, 8]))
ailleurs('sena', 'en-face', lieu('arena', -13, -1, 'Banc d’en face'), avantDiner, { chat: gens.sena.chat })
ailleurs('sena', 'banc-tour', { ...lieu('sky', -5, -3.8, 'Banc du pied de la tour'), n: 1 }, pendant('kumo.diner', [8]))
ailleurs('mume', 'miel', lieu('center', -76, 4.6, 'Comptoir de Mumé'), { step: ['kumo.diner', 1] }, { reste: true })
// Le jour du combat 214, Fumie est au premier rang, à côté d'une chaise vide.
ailleurs('masae', 'rang', lieu('arena', 6.5, 0.5, 'Premier rang'), { any: [
  { all: [{ done: 'kumo.diner' }, { not: { active: 'kumo.cloche' } }, { not: { done: 'kumo.cloche' } }] }, pendant('kumo.cloche', suite(0, 6)),
] })
// La tempête sur l'arène : Yasuke avec ses cordes, Riku qui compte, puis le combat 214 et ses gradins.
// Le public crie depuis le bord : ce que Tsubame dit au milieu de la piste n'est que pour nous.
autour(lieu('arena', -3, 1.6, 'Porte des gradins'), 'tempete', 'kumo.cloche', [2, 3, 4, 5, 6], { yasuke: [-2.5, 1.5], riku: [1.5, 3.2] })
ailleurs('kinji', 'tempete', lieu('arena', -7.4, 2.2, 'Porte des gradins'), pendant('kumo.cloche', [3, 4, 5, 6]))
ailleurs('kinji', 'guerite', { ...lieu('sky', -5, 3.6, 'Guérite des pointes'), n: 1 }, pendant('kumo.cloche', [6, 7, 8]))
// « Trois cent douze. Je m'arrête. » Sena souffle sur le palier pendant qu'on lie le battant.
ailleurs('sena', 'palier', { ...lieu('sky', -6, 0, 'Escalier de la tour des orages'), n: 1 }, pendant('kumo.cloche', [7, 8]))
autour(lieu('arena', -1, 0, 'Milieu de la piste'), 'combat', 'kumo.cloche', [4, 5, 6], {
  bunzo: [2.5, -5.4], densuke: [-1.2, -5.6], mume: [5.6, -1.4], omatsu: [0.4, 5.7], okinu: [-5.8, 0.6], tetsuji: [2.6, 4.6],
}, { reste: true })
// La craie : Okinu apporte le gant.
autour(lieu('court', -5, 0.2, 'Devant le grand Tableau'), 'craie', 'kumo.cloche', [8], { okinu: [1.5, -2.6] })
// « Il a été décidé. » Toute la ville au pied du perron. Sena s'éclipse, et revient avec une chaise.
autour(lieu('court', 3, -4.6, 'Perron de l’intendance'), 'perron', 'kumo.cloche', [8, 9, 11, 12], { sena: [-2.2, 0.3] })
autour(lieu('court', 3, -4.6, 'Perron de l’intendance'), 'perron', 'kumo.cloche', [8, 9, 10, 11, 12], {
  tetsuji: [2, 2.1], yasuke: [-1.2, 3.2], bunzo: [3.6, 2.8], mume: [4.8, 1.6], riku: [0.1, 4.4],
  kinji: [-3.2, 2.2], omatsu: [2.6, 4.6], gin: [-2.4, 4.2], densuke: [-4.4, 3.4], tokuji: [-4.6, 1],
})
autour(lieu('court', 3, -4.6, 'Perron de l’intendance'), 'liste', 'kumo.cloche', [9, 10, 11, 12], { tsubame: [1.4, 3.4], okinu: [4.6, 4] })
// Personne ne veut rentrer le premier : ils s'en vont pendant que la nuit tombe.
autour(lieu('court', 3, -4.6, 'Perron de l’intendance'), 'liste', 'kumo.cloche', [12], { masae: [0, 0] })

// Les quêtes annexes.
// Sena redescend de mi-escalier, sans courir. À minuit, elle dort : le banc se déplace en cachette.
ailleurs('sena', 'descente', lieu('arena', 3, 3, 'Bas des gradins'), pendant('kumo.bancs', [8]))
ailleurs('sena', 'nuit-bancs', lieu('court', 4.5, -5.6, 'Porte de l’intendance'), pendant('kumo.bancs', [9]))
// La réponse du tonnerre se fabrique en cachette de Riku. Ensuite, il file chez lui.
const basBelvedere = lieu('sky', 17.5, -3.7, 'Bas du belvédère')
ailleurs('riku', 'attente', basBelvedere, pendant('kumo.tonnerre', [3, 4]))
ailleurs('riku', 'maison', lieu('sky', 60, 3, 'Porte de Riku'), pendant('kumo.tonnerre', [6]))
// « Je suis attendu ! » : Densuke file par la rue. Avec Omatsu, il reste devant la vitrine, à regarder le Tableau.
const apresMot = (verite) => ({ all: [{ step: ['kumo.moustache', 8] }, { is: ['kumo.moustache.verite', verite] }] })
ailleurs('densuke', 'depart', lieu('court', -60, 0, 'Rue de l’intendance'), apresMot('voleur'))
ailleurs('densuke', 'vitrine', lieu('court', -12, -3.5, 'Vitrine du barbier'), apresMot('elle'))
ailleurs('omatsu', 'vitrine', lieu('court', -11.6, -2.2, 'Vitrine du barbier'), apresMot('elle'))
// Le soir, il a fermé boutique : il est sur la terrasse au linge.
ailleurs('densuke', 'terrasse', lieu('sky', 4.6, -3.2, 'Terrasse au linge'), pendant('kumo.moustache', [9]))
// Nobu ne bouge plus de son auvent, de dos, tant qu'Asa n'est pas remontée.
autour(lieu('center', -114, -6, 'Auvent rouge'), 'auvent', 'kumo.passerelle', [3, 5, 6, 7], { nobu: [0, 2] })
// Ils ont leurs lettres. On leur laisse l'auvent, et l'averse.
autour(lieu('center', -114, -4, 'Auvent rouge'), 'averse', 'kumo.passerelle', [9], { nobu: [0, -0.7], asa: [0, 0.7] })
// Les chèvres de Gin. Une, Trois et Quatre sont à l'enclos ; Deux n'y est que tant qu'elle ne s'est pas sauvée.
const chevre = (id, name, ahead, side, si, plus) => (people['kumo.' + id] = { name, role: 'Chèvre de Gin', voice: 'Mâche.', body: { look: 'chevre' }, at: lieu('shrine', ahead, side, 'Enclos des chèvres'), if: si, ...plus })
const enFuite = { all: [{ done: 'kumo.deuxieme' }, { not: { done: 'kumo.chevre' } }, { not: pendant('kumo.chevre', [5, 6, 9]) }] }
const surLaRoute = { not: pendant('kumo.cordee', [5]) } // elles sont dans l'épreuve
chevre('une', 'Une', -10.2, -5.8, surLaRoute)
chevre('trois', 'Trois', -13.4, -3.4, surLaRoute)
chevre('quatre', 'Quatre', -11, -2.6, surLaRoute)
chevre('deux', 'Deux', -13.8, -6, { not: enFuite })
// Debout sur la corniche, elle regarde ailleurs pendant que Gin lui parle.
{
  const at = lieu('shrine', 15, 6.8, 'Corniche'), a = spotOf(at), gin = spotOf(lieu('shrine', 13.4, 5.8))
  ailleurs('deux', 'corniche', { ...at, yaw: Math.atan2(gin.x - a.x, gin.z - a.z) }, pendant('kumo.chevre', [3, 4]), { turns: false })
}
// Le soir de la cordée, elles s'arrêtent au bord et regardent en bas.
for (const [id, ahead, side] of [['une', -14.2, 0], ['trois', -14.5, 1.5], ['quatre', -14.6, 3]])
  ailleurs(id, 'bord', lieu('shrine', ahead, side, 'Bord du col'), pendant('kumo.cordee', [6, 7]), { turns: false })
// Le soir où on les rentre, elles attendent derrière la barrière. À l'étape 9, chacune rentre à pied.
for (const [id, ahead, side] of [['une', -5.5, 1.2], ['deux', -4.4, 0], ['trois', -6, 2.6], ['quatre', -4.6, 2.4]])
  ailleurs(id, 'barriere', face(lieu('shrine', ahead, side, 'Barrière réparée'), lieu('shrine', -8, -4)), pendant('kumo.chevre', [7, 8]))
// La noce : quelques invités, la mariée qui attend au bout de la cour, puis qui court vers son frère.
const table = lieu('school', 13, 6.8, 'Table de la noce'), noce = pendant('kumo.pointes', suite(3, 9)) // en place avant qu'on arrive avec Kinji
muet('invite-1', 'Cousin de la mariée', 'Invité', 9, 72, face(lieu('school', 15, 1.5, 'Cour de la noce'), table), noce)
muet('invite-2', 'Tante de la mariée', 'Invitée', 5, 73, face(lieu('school', 12, 1.6, 'Cour de la noce'), table), noce)
muet('invite-3', 'Voisin de la mariée', 'Invité', 3, 74, face(lieu('school', 9.6, 6, 'Cour de la noce'), table), noce)
muet('mariee', 'La mariée', 'Sœur de Kinji', 7, 71, face(lieu('school', 0, -1, 'Bout de la cour'), table), pendant('kumo.pointes', [8]))
people['kumo.mariee-court'] = { as: 'kumo.mariee', at: face(lieu('school', 14.2, 5, 'Cour de la noce'), lieu('school', 13, 5.8)), if: pendant('kumo.pointes', [9]) }
ailleurs('densuke', 'noce', face(lieu('school', 16.8, 5, 'Fond de la cour'), table), { all: [{ done: 'kumo.moustache' }, noce] })
// La revanche de Tokuji : sa mère au premier rang, et quelques-uns des onze spectateurs.
const milieu = lieu('arena', 0.4, -0.4, 'Milieu de la piste'), revanche = pendant('kumo.revanche', [5])
muet('mere-tokuji', 'Mère de Tokuji', 'Premier rang', 5, 47, face(lieu('arena', -3.6, -2, 'Premier rang'), milieu), revanche)
for (const [i, [kind, ahead, side]] of [[3, 5.8, -2.8], [8, 5, -4.4], [4, -2.6, 5], [9, -5, 1.2]].entries())
  muet('spectateur-' + (i + 1), 'Habitué des gradins', 'Spectateur', kind, 480 + i, face(lieu('arena', ahead, side, 'Gradins du bas'), milieu), revanche)
