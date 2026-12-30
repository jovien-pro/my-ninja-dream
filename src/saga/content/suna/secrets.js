// Quatorze recoins. Le jeu donne déjà 20 XP pour chaque secret : « plus » porte le total à 25 ou 30.
import { L } from './lieux.js'

const plus = (xp) => ({ xp })
const avant = { not: 'cloche.suna' }

export const secrets = {
  'suna.s-orniere': {
    at: L.s1, name: 'Ornière à deux profondeurs',
    text: 'À l’aller, la roue s’est enfoncée d’une main. Au retour, un scarabée traverse la trace sans ralentir. On a livré ici une chose énorme, puis on a planté un chardon au milieu, pour faire naturel.',
  },
  'suna.s-brouillon': {
    at: L.s2, name: 'Cahier sous le troisième panier', do: { set: 'suna.brouillon' },
    text: '« Règlement de la porte. Articles à ajouter. 31 : on ne dit pas que la verseuse est petite. 32 : elle n’a pas fini. 33 : trouver un 33. »',
  },
  'suna.s-bequille': {
    at: L.s3, name: 'Dos d’une béquille', do: [plus(5), { set: 'suna.score' }],
    text: 'Deux colonnes gravées au couteau : « Sawa » et « Moi ». Moi mène, cent douze à neuf. Dessous, une écriture de médecin a ajouté : « Les pieds ne comptent pas. »',
  },
  'suna.s-piment': {
    at: L.s4, name: 'Pied de piment', if: avant, do: plus(5),
    text: 'Seul au milieu des menthes, avec son étiquette : « Pour la gorge du foreur. Un par semaine. » La ville n’a pas de foreur. L’infirmier continue de l’arroser, et de ne pas en parler à Sawa.',
  },
  'suna.s-marche': {
    at: L.s5, name: 'Dernière marche', if: avant, do: plus(10),
    text: 'Tout en haut, deux creux côte à côte, usés par des gens qui s’asseyaient là le soir. Une seule personne vient encore. Elle prend toujours celui de gauche, et garde son sac sur les genoux pour ne pas gêner.',
  },
  'suna.s-tuyau': {
    at: L.s6, name: 'Tuyau qui parle', do: [plus(10), { set: 'suna.tuyau' }],
    text: 'Un enfant à chaque bout, et tout un code. Un coup : « attends ». Deux coups : « non ». Trois coups : « vas-y ». Ils ne savent pas qui l’a inventé. Ils l’ont toujours connu, et leurs parents aussi.',
  },
  'suna.s-cadeaux': {
    at: L.s7, name: 'Dix paquets empilés', do: plus(5),
    text: 'Un cadeau par hiver, jamais offert. « Pour l’autre côté de la rue. » Sur les neuf premiers, on a barré et écrit : « Qu’elle s’excuse d’abord. » Sur le dixième, on a barré et écrit : « Bon. »',
  },
  'suna.s-reserve': {
    at: L.s8, name: 'Réserve de Tobio', do: [plus(5), { set: 'suna.caillou' }],
    text: 'Quarante cailloux peints, avec prix et origine. « Dent de géant. » « Œil de dragon, le gauche. » Le plus petit est roulé dans un chiffon propre : « Caillou. Vrai. Pas à vendre. »',
  },
  'suna.s-gobelet': {
    at: L.s9, name: 'Gobelet jaune', if: { done: 'suna.galerie' }, do: [plus(10), { set: 'suna.gobelet' }],
    text: 'De travers, trop épais, jaune comme un chien. Sous le pied, au diamant : « Neri, six ans. Défense de fondre. » L’écriture penche du côté des gauchers. En dix ans de rebut, personne ne l’a fondu.',
  },
  'suna.s-compliments': {
    at: L.s10, name: 'Mur derrière les moules', do: plus(5),
    text: 'Un titre gravé au diamant : « Compliments du maître. » Dessous, huit traits. Sept sont profonds. Le huitième est tout petit, comme quand on triche.',
  },
  'suna.s-sieste': {
    at: L.s11, name: 'Pancarte de la sieste',
    text: '« Silence, on dort. » Dessous, une autre main : « Qui ? » Dessous : « Moi. » Dessous : « Et là ? » Dessous, très appuyé : « Non. »',
  },
  'suna.s-cadran': {
    at: L.s12, name: 'Aiguille neuve', if: { flag: 'cloche.suna' }, do: plus(5),
    text: 'Le cadran attendait une aiguille depuis dix ans. Quelqu’un y a planté une vieille canne à souffler. Il est midi et demi. Trois vieux sont venus vérifier, avec des coussins.',
  },
  'suna.s-figuier': {
    at: L.s13, name: 'Figuier dans la fente', if: { done: 'suna.tasses' }, do: plus(10),
    text: 'Il t’arrive à l’épaule. Il ne pleut jamais ici. Mais chaque soir, depuis dix ans, quelqu’un vide vingt-trois tasses au même endroit.',
  },
  'suna.s-carnet': {
    at: L.s14, name: 'Carnet de jauge', if: { done: 'suna.tasses' }, do: [plus(10), { set: 'suna.carnet' }],
    text: '« Niveau : bon. Pression : bonne. Maître Kanbei : n’a pas ri de la journée. Lui rapporter un beignet demain. » La page date de la nuit des cloches. Les suivantes sont blanches.',
  },
}
