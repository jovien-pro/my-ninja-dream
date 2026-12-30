// Quatorze recoins. Certains ne parlent qu'avant la cloche, d'autres seulement après.
import { L } from './lieux.js'

const avant = { not: 'cloche.iwa' }
const apres = { flag: 'cloche.iwa' }

export const secrets = {
  // Rue des caravanes.
  'iwa.ecurie': {
    at: { ...L.s1, name: 'Écurie vide' }, name: 'Foin de ce matin', do: { xp: 20 },
    text: 'L’aubergiste change ce foin tous les jours. Elle n’a pas d’âne. Celui du voisin a compris le système et vient dîner sans bruit. Il laisse chaque fois une poignée dans le coin gauche, et personne ne lui a appris ça.',
  },
  'iwa.melons': {
    at: { ...L.s2, name: 'Mur des voituriers' }, name: 'Petites annonces', do: { xp: 15 },
    text: '« Perdu quatorze melons dans la descente. » Une autre main répond, dessous : « Trouvé quatorze melons, en bas, à pleine vitesse. » Et une troisième, très tremblée : « Je vais mieux, merci. »',
  },
  // Place du Conseil.
  'iwa.creux': {
    at: { ...L.s3, name: 'Bas-côté du parvis' }, name: 'Places assises', do: { xp: 15 },
    text: 'La pierre est polie en rond tous les deux pieds : ceux du conseil s’assoient là chaque jour, une minute, chacun à sa place. Le sixième creux est deux fois plus large. Un numéro le désigne, et un mot : « Le 6 demande qu’on arrête de mesurer. »',
  },
  // Fours des potiers.
  'iwa.main': {
    at: { ...L.s4, name: 'Dépôt d’argile' }, name: 'La main', do: [{ xp: 25 }, { set: 'iwa.main' }],
    text: 'Un vieux bloc garde l’empreinte d’une grande main, doigts écartés, une farce faite à l’argile fraîche. Chaque hiver, Sayo annonce qu’elle va le recycler. Chaque soir, elle le couvre d’un linge humide pour qu’il ne fende pas.',
  },
  'iwa.four': {
    at: { ...L.s5, name: 'Four éteint' }, name: 'Causes du décès', do: { xp: 15 },
    text: 'Le four froid sert de cimetière aux pots ratés. Chacun a son étiquette. « Trop pressé. » « Courant d’air. » « Vexé, je crois. » Sur le plus petit, un seul mot, appuyé au point de percer le papier : « Kota. »',
  },
  // Terrasses des carriers.
  'iwa.chutes': {
    at: { ...L.s6, name: 'Sentier des chutes' }, name: 'Point de vue', do: [{ xp: 15 }, { set: 'iwa.chutes' }],
    text: 'Le panneau promet des chutes. On cherche l’eau un bon moment, avant de trouver le registre pendu dessous. « Lundi : Enju. Mardi : Enju. Mercredi : Enju, et la dame qui riait d’Enju. »',
  },
  'iwa.presque': {
    at: { ...L.s7, name: 'Banc des apprentis' }, name: 'Première pierre droite', do: { xp: 25 },
    text: 'Sous le banc, chaque apprenti gravait la date de sa première pierre droite. La dernière a dix ans. Plus bas, à hauteur d’enfant, un M et un K, à la craie. Entre les deux, au ciseau, d’une main sûre : « Presque. »',
  },
  // Bastion.
  'iwa.boulangerie': {
    at: { ...L.s8, name: 'Meurtrière' }, name: 'Point stratégique', do: [{ xp: 15 }, { set: 'iwa.meurtriere' }],
    text: 'L’architecte s’est trompé de côté : cette meurtrière donne sur la ville, droit sur la boulangerie. Un garde l’occupe jour et nuit depuis quarante ans. La boulangerie n’a jamais été prise.',
  },
  'iwa.sifflet': {
    at: { ...L.s9, name: 'Dortoir de la garde' }, name: 'Neuvième lit', do: [{ xp: 25 }, { set: 'iwa.sifflet' }],
    text: 'Huit lits en bataille, un neuvième au carré. Sous le matelas, un sifflet de garde et une liste : « manteau (doublé), sucre, demander si on peut payer en deux fois ». Il y a des poils de chèvre tout autour du lit. Pas un seul dessus.',
  },
  // Arène des gorges.
  'iwa.excuses': {
    at: { ...L.s10, name: 'Tunnel des lutteurs' }, name: 'Mur des excuses', if: { done: 'iwa.defaite' }, do: { xp: 25 },
    text: 'Les vaincus de Tetsuma ont tous écrit la leur. « Soleil dans l’œil. » (C’était de nuit.) « Il m’a demandé si ça allait. » Tout en bas, encore fraîche, la toute première de Tetsuma : « Elle avait six ans et elle était très forte. »',
  },
  // Marché de la falaise.
  'iwa.panier': {
    at: { ...L.s11, name: 'Cour aux paniers' }, name: 'Troisième étage', if: apres, do: { xp: 30 },
    text: 'Un panier pend dans la cour. Les voisins y posent une soupe, du fil, un dessin de cheval. Le soir, il remonte sans un mot chez la dame du troisième. Elle a retrouvé deux noms le même jour. Ce matin, le panier est redescendu avec les bols lavés.',
  },
  'iwa.marche': {
    at: { ...L.s12, name: 'Escalier neuf' }, name: 'La septième marche', if: avant, do: { xp: 25 },
    text: 'La septième marche sonne creux. Les enfants y tapent trois coups, collent l’oreille, et jurent que ça répond. C’est l’écho, disent les parents. Les enfants font remarquer que des fois, l’écho commence avant eux.',
  },
  // Grand fourneau.
  'iwa.boucles': {
    at: { ...L.s13, name: 'Fosse à scories' }, name: 'Dernier trou', if: apres, do: { xp: 30 },
    text: 'Des boucles de casque, jetées à part avant la fonte. Trente-huit. L’une est serrée au tout dernier trou, et on a bourré la sangle avec un bout de laine rouge : le casque était beaucoup trop grand.',
  },
  'iwa.etiquettes': {
    at: { ...L.s14, name: 'Étagère aux clés' }, name: 'Rangement', if: avant, do: [{ xp: 20 }, { set: 'iwa.etiquettes' }],
    text: 'Yone a étiqueté toutes ses clés. « Cave. » « Autre cave. » « Je ne sais pas. » « Vraiment, je ne sais pas. » La dernière dit : « Ne sert à rien. » C’est la seule qui brille.',
  },
}
