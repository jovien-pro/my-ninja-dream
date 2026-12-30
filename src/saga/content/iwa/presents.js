// Qui se tient où pendant les scènes à plusieurs. Sans ces fiches, seule la personne que l'étape
// appelle est là : les autres parleraient depuis chez elles, à l'autre bout de la ville.
// Une fiche sous condition d'étape est un séjour : pendant ce temps, la personne n'est pas chez elle.
// Les étapes se comptent à partir de zéro. En ajouter une au milieu d'une quête décale celles d'ici.
// Le jeu rapproche du héros tous ceux qui parlent à moins de 48 m. `loin` les laisse à leur place : un
// public, une fenêtre, un cri. L'image va les chercher là où ils sont.
// Celui que l'étape appelle est déjà là : pas de fiche à cette étape-là, sinon le jeu hésite entre deux corps
// et le dialogue ne s'ouvre pas quand on arrive du mauvais côté.
import { spotOf } from '../../places.js'
import { L } from './lieux.js'
import { porter } from './oubli.js'

export const people = {
  // Ceux qu'on affronte. L'étape du combat les pose sur place, on les voit donc avant.
  'iwa.carrier': { name: 'Rikizo', role: 'Carrier', voice: 'Hurle, puis murmure. Quelqu’un d’autre traduit toujours.', body: { look: 'iwa.carrier', kind: 6, seed: 16 } },
  'iwa.recuperateurs': { name: 'Le petit Kanamono', role: 'Récupérateur', voice: 'Parle pour deux. Accuse toujours son frère.', body: { look: 'iwa.recuperateurs', kind: 2, seed: 3 } },
  'iwa.kanamono': { name: 'L’aîné des Kanamono', role: 'Récupérateur', voice: 'Laconique. Se frotte le dos.', body: { look: 'iwa.kanamono', kind: 2, seed: 7 } },
}
const loin = { reste: true }
// Autour d'un lieu, tournés vers son centre : { qui: [pas vers le fond, pas vers la droite, 'sol' ou 'chaise' s'il est assis] }.
// Quelqu'un d'assis reste à sa place. Si c'est lui que l'étape appelle, elle nomme sa fiche : who: 'iwa.isuzu-conseil'.
function autour(lieu, scene, quete, etapes, places, plus) {
  const centre = spotOf(lieu)
  for (const [qui, [ahead, side, assis]] of Object.entries(places)) {
    const at = { ...lieu, ahead: lieu.ahead + ahead, side: lieu.side + side }, p = spotOf(at)
    if (ahead || side) at.yaw = Math.atan2(p.x - centre.x, p.z - centre.z)
    people['iwa.' + qui + '-' + scene] = { as: qui, at, if: { any: etapes.map((n) => ({ step: [quete, n] })) }, ...(assis && { assis }), ...plus }
  }
}


// La foule : des voisins qu'on voit et qui ne parlent pas. { qui: [pas vers le fond, pas vers la droite, 'sol' ou 'chaise'] }.
// Les mêmes visages reviennent d'une scène à l'autre. `vers` : ce qu'ils regardent, si ce n'est pas le centre.
function foule(lieu, scene, si, places, vers = lieu) {
  const but = spotOf(vers)
  for (const [qui, [ahead, side, assis]] of Object.entries(places)) {
    const at = { ...lieu, ahead: lieu.ahead + ahead, side: lieu.side + side }, p = spotOf(at)
    at.yaw = Math.atan2(p.x - but.x, p.z - but.z)
    people['iwa.' + scene + '-' + qui] = { ...voisins[qui], at, if: si, reste: true, ...(assis && { assis }) }
  }
}
const pendant = (quete, ...etapes) => ({ any: etapes.map((n) => ({ step: [quete, n] })) })
const voisins = {
  petite: { name: 'La petite', role: 'Lutteuse', voice: 'Six ans, vingt-deux kilos, un lacet défait. Ne dit rien.', body: { look: 'iwa.petite' } },
  taille: { name: 'Voisin', role: 'Carrier', voice: 'Les mains blanches de poussière. Ne dit rien.', body: { kind: 6, seed: 7 } },
  hotte: { name: 'Voisin', role: 'Porteur de pierre', voice: 'Garde sa hotte même à l’arrêt. Ne dit rien.', body: { kind: 2, seed: 0 } },
  masse: { name: 'Voisin', role: 'Carrier', voice: 'S’appuie sur sa masse. Ne dit rien.', body: { kind: 6, seed: 2 } },
  dame: { name: 'Voisine', role: 'Dame du numéro neuf', voice: 'Très droite, très curieuse. Ne dit rien.', body: { kind: 7, seed: 5 } },
  mere: { name: 'La mère de Tetsuma', role: 'Mère d’un invaincu', voice: 'Les bras croisés. Elle attend son étagère. Ne dit rien.', body: { kind: 9, seed: 5 } },
  boulanger: { name: 'Le boulanger', role: 'Boulanger', voice: 'De la farine jusqu’aux sourcils. Ne dit rien.', body: { kind: 2, seed: 6 } },
  panier: { name: 'Voisin', role: 'Voyageur', voice: 'Il a apporté son déjeuner. Ne dit rien.', body: { kind: 8, seed: 0 } },
  vieux: { name: 'Voisin', role: 'Ancien des galeries', voice: 'Il compte sur ses doigts. Ne dit rien.', body: { kind: 3, seed: 9 } },
  poireaux: { name: 'Voisine', role: 'Marchande', voice: 'Un cabas de poireaux. Ne dit rien.', body: { kind: 1, seed: 3 } },
}
// L'audience : derrière les amis de Dôgo, la ville est venue voir.
foule(L.juge, 'gradins', pendant('iwa.audience', 3, 4, 5, 6), {
  taille: [-11, -2.5, 'chaise'], dame: [-11, 2.5, 'chaise'], vieux: [-11, 6, 'chaise'], hotte: [-7, -6.5, 'chaise'], mere: [-7, 6.5, 'chaise'], poireaux: [-3.6, 11.8, 'chaise'], panier: [-6.5, -10, 'chaise'], masse: [-13, 0, 'chaise'],
})
// Trois personnes attendent au guichet depuis hier.
foule(L.guichet, 'guichet', pendant('iwa.gamelles', 2, 3), { poireaux: [-1.5, 3], vieux: [-2.5, 4.2, 'sol'], panier: [-3.6, 5.3] })
// Le premier rang de Wataru, puis la file de ceux qui veulent tomber.
foule(L.gradins, 'premier-rang', pendant('iwa.defaite', 3, 4), {
  dame: [-2.4, 1.6, 'chaise'], taille: [3, -1, 'chaise'], boulanger: [-4.2, 1.8, 'chaise'], mere: [5, -0.5, 'chaise'], vieux: [-1.5, -3, 'chaise'], hotte: [2, -3, 'chaise'],
}, L.arene)
foule(L.arene, 'file', pendant('iwa.defaite', 7), {
  petite: [0.1, -3],
  mere: [2, 1.6], dame: [0.2, -4.2], taille: [-0.2, -5.4], hotte: [0.1, -6.6], masse: [-0.1, -7.8], boulanger: [0.2, -9], panier: [0, -10.2], vieux: [0.2, -11.4],
})
// Le conseil siège dehors : on s'arrête pour écouter. Puis la ville creuse, ou vient lire les noms.
foule(L.parvis, 'badauds', pendant('iwa.montagne', 4), { dame: [-11, 4], hotte: [-11, -4], poireaux: [5, 8], vieux: [5, -8] })
foule(L.puitsMine, 'equipes', pendant('iwa.montagne', 7, 8, 9), {
  taille: [-7, -2], masse: [-7, 2], dame: [-5.5, -5.5], mere: [-7, 4.7], boulanger: [6, -4.5], hotte: [6, 4.5],
})
foule(L.paroi, 'lecteurs', pendant('iwa.montagne', 13, 14), { mere: [-4, -1], vieux: [-4, 1], dame: [-5.5, 3], hotte: [-3.5, 4.5], poireaux: [-6, 0] })
foule(L.arrivee, 'rue', pendant('iwa.montagne', 17), {
  poireaux: [-6, -5], dame: [-6, 5], hotte: [5.5, -6], boulanger: [6, 5.5], vieux: [-10, -3], mere: [-10, 3],
})

// La classe : le jour, derrière Chisa, à l'opposé de la cour de Dôgo. Pendant l'histoire des gamelles, elle descend manger aux fours.
const enClasse = { any: [{ hour: 0 }, { step: ['iwa.gamelles', 4] }] }
const rangs = [[3.8, -2], [3.9, 0.6], [3.6, 2.7], [5.4, -3], [5.6, -0.6], [5.4, 1.8]]
const auMur = [[-4, -3.4], [-5.2, -1.6], [-5.4, 1.4], [-4.2, 3.2], [2.6, -3.9], [4.4, 3]]
rangs.forEach(([ahead, side], i) => {
  const id = 'iwa.eleve-' + (i + 1), tourne = (lieu, [a, s]) => {
    const at = { ...lieu, ahead: lieu.ahead + a, side: lieu.side + s }, p = spotOf(at), c = spotOf(lieu)
    return { ...at, yaw: Math.atan2(p.x - c.x, p.z - c.z) }
  }
  people[id] = { name: 'Élève', role: 'Élève de Chisa', voice: 'Lève la main avant d’avoir la réponse. Ne dit rien.', body: { look: id }, at: tourne(L.ecole, [ahead, side]), reste: true, assis: 'sol', if: enClasse }
  people[id + '-repas'] = { as: id, at: tourne(L.fours, auMur[i]), reste: true, assis: 'sol', if: pendant('iwa.gamelles', 5, 6, 7) }
})

// La rue de Gôra, le premier matin. À onze heures quarante, tout ce monde s'assoit par terre avec elle.
const matin = { all: [{ hour: 0 }, { not: { done: 'iwa.arrivee' } }] }
const passant = (id, ahead, side, body, name, role, voice, chat) => { people['iwa.' + id] = { name, role, voice, body, at: { ...L.balance, ahead, side, name: 'Rue de Gôra' }, if: matin, ...(chat && { chat }) } }
const deuxTemps = (id) => [{ if: { flag: 'iwa.minute' }, talk: 'iwa.' + id + '.apres' }, { talk: 'iwa.' + id + '.avant' }]
passant('marmites', 10, 0.5, { kind: 5, seed: 417 }, 'Senzô', 'Marchand de marmites', 'Compte ses marmites à voix haute et n’en trouve jamais le même nombre.', deuxTemps('marmites'))
passant('ancienne', 4, 0, { kind: 7, seed: 226 }, 'Otsune', 'Habituée de la rue', 'Vieille habitude, phrases courtes. Trouve tout normal.', deuxTemps('ancienne'))
passant('muletier', 13, 1, { kind: 8, seed: 339 }, 'Jinpachi', 'Muletier', 'Parle à ses mules, jamais aux gens.')
passant('porteur', 7, -2.5, { kind: 2, seed: 118 }, 'Kyûbei', 'Porteur de sacs', 'Ne pose jamais son sac pour parler.')
passant('herbes', 1, -1, { kind: 9, seed: 204 }, 'Oshige', 'Marchande d’herbes', 'Donne le prix avant le bonjour.')

// Mitsu et Kota vont par deux. Quand l'une est appelée, l'autre n'est pas loin.
autour(L.boites, 'boites', 'iwa.arrivee', [5], { kota: [-3, 0] })
autour(L.dogo, 'rencontre', 'iwa.dogo', [1, 2], { kota: [0, -3] })
// Il grave encore pendant qu'on lit les dalles, puis il vient s'asseoir pour l'histoire.
autour(L.corniche, 'ciseau', 'iwa.dogo', [8, 9], { dogo: [0, -3] })
autour(L.etabli, 'histoire', 'iwa.dogo', [10], { dogo: [-3, 0] })
// Enju n'est pas fier de ses traits à la craie : il attend chez Wataru.
autour(L.penchee, 'seuil', 'iwa.bille', [13, 14, 15], { enju: [0, -2.5] })
autour(L.dogo, 'liste', 'iwa.trous', [0], { mitsu: [-3, 0] })
// Le procès : la présidente en face, le greffe à sa droite, l'accusé seul, et la ville sur les gradins.
autour(L.juge, 'presidence', 'iwa.audience', [3, 4, 5, 6], { isuzu: [0, 2, 'chaise'] }, loin)
autour(L.juge, 'partie', 'iwa.audience', [3, 4, 5], { gora: [3, -2] }, loin)
autour(L.juge, 'proces', 'iwa.audience', [3, 4, 5, 6], {
  teppei: [-1, 3.4], dogo: [-1, -3.5], hachiro: [-4.5, 0, 'chaise'], mokichi: [-4, -3, 'chaise'], kinu: [-0.4, 6.9, 'chaise'],
  rino: [-9, 0], yone: [0, -9, 'chaise'], chisa: [0, 9, 'chaise'], sayo: [-8.5, -3, 'chaise'], enju: [-8.5, 3, 'chaise'],
}, loin)
autour(L.gorge, 'gorge', 'iwa.audience', [7], { dogo: [-3, 0] })
// La descente : Enju et Teppei tiennent la corde jusqu'à la remontée.
autour(L.puitsMine, 'descente', 'iwa.douce', [0, 1], { dogo: [-3, 0] })
autour(L.puitsMine, 'corde', 'iwa.douce', [0, 1, 2, 3, 4, 5, 6], { teppei: [4.5, 0] })
autour(L.puitsMine, 'treuil', 'iwa.douce', [1, 2, 3, 4, 5, 6], { enju: [0, 3] })
autour(L.puitsMine, 'remontee', 'iwa.douce', [6], { dogo: [-3, 0], kota: [0.6, -3.8] })
// Teppei crie d'en bas : il n'entre pas dans la cheminée.
autour(L.cloche, 'alarme', 'iwa.armure', [4], { teppei: [-2, -7] }, loin)
// Pendant qu'on défend le rempart, Dôgo et Gôra restent seuls avec la cloche.
autour(L.rempart, 'rempart', 'iwa.armure', [5, 6], { teppei: [-3, 0], enju: [0, -3], rino: [0, 3] })
autour(L.cloche, 'cloche', 'iwa.armure', [5, 6, 7, 8], { dogo: [-3, 0] })
autour(L.cloche, 'garde', 'iwa.armure', [5, 6, 7], { gora: [0, 3] })
// La nuit des noms : Isuzu lit, on écoute dessous.
autour(L.conseil, 'fenetre', 'iwa.montagne', [0, 1], { isuzu: [-6, 0] })
autour(L.conseil, 'lecture', 'iwa.montagne', [2], { isuzu: [-6, 0], teppei: [-6, 1.6] }, loin)
autour(L.conseil, 'ecoute', 'iwa.montagne', [2], { kota: [-3, 0], mitsu: [0, -3], gora: [0, 3] })
autour(L.parvis, 'conseil', 'iwa.montagne', [4], {
  isuzu: [0, 0, 'sol'], enju: [-3, 0, 'sol'], dogo: [0, -3, 'sol'], gora: [0, 3, 'sol'], wataru: [4, 0, 'sol'], teppei: [-2.5, -2.5, 'sol'],
  mitsu: [-4, 3, 'sol'], kota: [3, -4, 'sol'], hachiro: [-6, 0, 'sol'], yone: [-9, 0, 'sol'],
})
// Ouvrir : la ville creuse par équipes. Graver : Dôgo au pied de la falaise, Kota jamais loin.
autour(L.puitsMine, 'fouille', 'iwa.montagne', [7, 8, 9], {
  dogo: [-3, 0], kota: [1.5, -2.5], mitsu: [2.5, 1.5], enju: [0, 3], isuzu: [-3.5, 2], teppei: [4.5, 0],
})
autour(L.puitsMine, 'pelle', 'iwa.montagne', [7, 8], { gora: [3, -1] })
autour(L.corniche, 'falaise', 'iwa.montagne', [10, 11, 12, 13, 14], { dogo: [0, -3], kota: [-4, 3] })
// Le départ. Dôgo et Kota attendent en haut : Mitsu, elle, fait le chemin avec le héros.
autour(L.arrivee, 'depart', 'iwa.montagne', [16, 17], {
  dogo: [0, 0], isuzu: [-3, 0], teppei: [0, -3], hachiro: [-2, 3], gora: [2, 3], kota: [4, 0], rino: [0, 5], enju: [3, -4],
  yone: [-9, 0], chisa: [0, -9], sayo: [0, 9], mokichi: [9, 0],
})

// Annexes. Leur première étape attend le jour, quand on arrive de nuit.
autour(L.ecole, 'classe', 'iwa.gamelles', [4], { kota: [-3, 0] })
autour(L.fours, 'fours', 'iwa.gamelles', [5, 6, 7], { kota: [-3, 0] })
autour(L.etabli, 'lecon', 'iwa.signes', [1], { kota: [-3, 0] })
autour(L.dogo, 'cachette', 'iwa.signes', [6, 7], { mitsu: [-3, 0], kota: [0, -3] })
// Isuzu arbitre depuis le bord du sable, en tricotant.
autour(L.arene, 'arbitre', 'iwa.defaite', [4], { isuzu: [-7, 0, 'chaise'] }, loin)
autour(L.arene, 'file', 'iwa.defaite', [7], { isuzu: [-3, 0] })
autour(L.koto, 'porte', 'iwa.koto', [2, 3], { kota: [-4, 0] })
autour(L.banc, 'rendezvous', 'iwa.koto', [0, 1, 2, 3, 4], { wataru: [0, 0] })
// Wataru a deux adresses : sa maison, et la boutique où il marchande le koto. Il court de l'une à l'autre.
people['iwa.wataru-boutique'] = {
  as: 'wataru', at: { ...L.koto, side: L.koto.side + 3 }, if: { done: 'iwa.dogo' },
  chat: [{ if: porter, talk: 'iwa.oubli.wataru' }, { talk: 'iwa.wataru.boutique' }],
}
export const talks = {
  'iwa.marmites.avant': { who: 'iwa.marmites', start: 'a', nodes: { a: { say: [
    ['iwa.marmites', 'Neuf, dix, onze. Hier, j’en avais douze.', { mood: 'doute' }],
    ['hero', 'Il y en a une qui roule, là-bas.'],
    ['iwa.marmites', 'Laissez. Le bassin me l’arrête tous les matins. C’est la rue qui penche, la marmite n’y est pour rien.', { mood: 'joie' }],
  ] } } },
  'iwa.marmites.apres': { who: 'iwa.marmites', start: 'a', nodes: { a: { say: [
    ['iwa.marmites', 'Tenez, touchez. Elle est chaude. Une marmite vide, sans feu, vous trouvez ça normal ?', { mood: 'doute' }],
    ['hero', 'Vous l’avez gardée une minute sur les genoux.'],
    ['iwa.marmites', 'Moi ? Quand ça ?', { mood: 'peur' }],
  ] } } },
  'iwa.ancienne.avant': { who: 'iwa.ancienne', start: 'a', nodes: { a: { say: [
    ['iwa.ancienne', 'Pousse-toi un peu. Il me faut de la place pour les genoux.'],
    ['hero', 'Vous attendez quelqu’un ?'],
    ['iwa.ancienne', 'L’heure.', { mood: 'ruse' }],
  ] } } },
  'iwa.ancienne.apres': { who: 'iwa.ancienne', start: 'a', nodes: { a: { say: [
    ['hero', 'Pourquoi vous vous asseyez, tous ?'],
    ['iwa.ancienne', 'Pour se relever.', { mood: 'ruse' }],
    ['iwa.ancienne', 'Mon mari reste debout. Il dit qu’il a mieux à faire. Dix ans que j’attends de voir quoi.', { mood: 'joie' }],
  ] } } },
  'iwa.wataru.boutique': { who: 'wataru', start: 'a', nodes: {
    a: {
      say: [
        ['wataru', 'Je ne suis pas là. Je regarde les tasses.', { if: { not: { done: 'iwa.koto' } }, mood: 'ruse' }],
        ['wataru', 'Je reviens voir l’endroit. On m’a beaucoup refusé, ici. J’ai de l’affection.', { if: { done: 'iwa.koto' }, mood: 'joie' }],
        ['hero', 'Vous tenez la même depuis tout à l’heure.', { mood: 'doute' }],
        ['wataru', 'Je la pose, elle reste. Je la repose, elle reste. C’est très déroutant, un sol plat.', { mood: 'doute' }],
        ['wataru', 'Et vous, vous cherchez un logement ? Non ? Un peu ?', { mood: 'ruse' }],
        ['wataru', 'Remarquez, je n’ai plus de maison. J’ai gardé la brochure. Elle est très bien.', { if: { all: [{ is: ['iwa.choix', 'ouvrir'] }, { done: 'iwa.montagne' }] }, mood: 'joie' }],
      ],
    },
  } },
}
