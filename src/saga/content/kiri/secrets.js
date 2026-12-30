// Quatorze choses que la brume cache mal. Le jeu donne déjà 20 XP par secret, « plus » complète.
const plus = (xp) => ({ xp })
const port = (ward, ahead, side, name) => ({ site: 'kiri', ward, ahead, side, name })

export const secrets = {
  'kiri.s-pateres': {
    at: port('center', -32, 3, 'Vestiaire du port'), name: 'Vingt-six patères', if: { flag: 'cloche.kiri' },
    text: 'Vingt-cinq crochets rouillés, chacun avec l’ombre d’un caban sur le mur. On vient d’en visser un vingt-sixième, tout neuf, à hauteur d’enfant. Il y pend une serviette. Elle est encore mouillée.',
    do: plus(10),
  },
  'kiri.s-plaque': {
    at: port('center', -94, -3.7, 'Plaque usée par les mains'), name: '« Encore trois pas »', do: plus(5),
    text: 'La rue est écrite en creux, pour être lue du bout des doigts. Dessous : « Encore trois pas et vous y êtes. » Au troisième pas, il y a le canal. Quelqu’un a ajouté, au burin : « Deux. Pardon. »',
  },
  'kiri.s-almanach': {
    at: port('center', -104, 3.7, 'Carnet sur le muret'), name: 'Bulletin des brouillards', do: plus(5),
    text: '« Brume du mardi : timide, doit prendre sa place. Brume du port : bavarde. Purée d’octobre : renvoyée. Revenue le lendemain avec un mot de la mer. » Les notes d’Uméko sont sévères, mais justes.',
  },
  'kiri.s-credit': {
    at: port('fish', 13, 6, 'Mur derrière le four'), name: 'Ardoise d’Oyone', if: { done: 'kiri.brume' },
    text: 'Vingt-cinq colonnes de petits pains à crédit. Plus un seul nom en haut. La plus longue en compte quarante et un. Orin repasse les traits à la craie chaque printemps. Tout en bas, sa mère avait écrit : « Paieront en rentrant. »',
    do: plus(10),
  },
  'kiri.s-bols': {
    at: port('fish', 13, -6, 'Marche aux bols'), name: 'Quinze bols pour un chat',
    text: 'Quatorze bols en rang, quatorze noms peints, quatorze poissons intacts. Le quinzième est ébréché, sans nom, un peu à l’écart. C’est le seul qui soit vide. Le chat a fait son choix.',
    do: plus(5),
  },
  'kiri.s-alphabet': {
    at: port('forge', 13, 6, 'Cloison de l’échoppe'), name: 'Alphabet de semelles', if: { done: 'kiri.noms' },
    text: 'Vingt-six semelles clouées au mur, une lettre sur chacune, pour ne pas se tromper de client. Il manque le H. Son ombre est restée sur le bois, bien nette. Tasuké accroche son manteau juste à côté, jamais dessus.',
    do: plus(10),
  },
  'kiri.s-mannequin': {
    at: port('forge', 13, -6, 'Arrière-boutique d’Ofuji'), name: 'Mannequin puni',
    text: 'Il est tourné contre le mur, une pelote d’épingles à la place du cœur. Un papier dans le dos : « Ne te retourne pas, elle n’a pas fini de se changer. » Le papier a jauni. Il n’a pas bougé.',
    do: plus(5),
  },
  'kiri.s-bouteille': {
    at: port('light', 13, -6, 'Laisse de haute mer'), name: 'Bouteille cachetée', if: { done: 'kiri.quai' },
    text: 'Onze ryôs et un reçu, à l’abri du sel. « Trop-perçu, gué du village, un passager, de nuit. A payé en tremblant et n’a pas attendu sa monnaie. Prière de lui rendre. » L’écriture est droite comme un registre.',
    do: { money: 11 },
  },
  'kiri.s-copeau': {
    at: port('light', 13, 6, 'Rochers du phare'), name: 'Éclat de bois verni',
    text: 'Un A, et le début d’une aile. Le reste a été raboté. La mer l’a rapporté trois fois, il y a trois lignes de sel dans le vernis. Quelqu’un l’essuie, et le repose toujours à l’abri du vent.',
    do: plus(10),
  },
  'kiri.s-pupitre': {
    at: port('school', 13, 6, 'Préau des pilotes'), name: 'Pupitre mis dehors', if: { done: 'kiri.brume' },
    text: '« O. a triché. » « O. ne triche pas. O. sait. » « Alors qu’elle le dise moins fort. » Et, en travers, d’un canif d’adulte : « O., laisse répondre les autres. » Le pupitre penche. On y a glissé une carte pliée, qui est fausse.',
    do: plus(5),
  },
  'kiri.s-lignes': {
    at: port('school', 13, -6, 'Bas de la porte interdite'), name: 'Pages d’écriture', if: { done: 'kiri.chaine' },
    text: 'Vingt feuilles glissées dessous, pour que personne ne les voie. La même ligne, de mieux en mieux : « Défense d’entrer. » Sur la dernière, on lit très bien : « Défense d’entrer, s’il vous plaît. »',
    do: plus(5),
  },
  'kiri.s-clef': {
    at: port('shrine', 13, -6, 'Socle de lanterne'), name: 'Clef et billet', if: { done: 'kiri.brume' },
    text: '« Je rentre tard. Ne m’attends pas pour l’huile. » Pas de signature. Le papier a été déplié si souvent qu’il ne tient plus que par le milieu. La clef est graissée. La serrure de la maison d’en face aussi.',
    do: plus(10),
  },
  'kiri.s-galets': {
    at: port('shrine', 13, 6, 'Muret face à la passe'), name: 'Un galet par tempête', if: { done: 'kiri.brume' },
    text: 'Cent dix-sept galets blancs, alignés au cordeau. Une tasse retournée, encore tiède. Des pas viennent de la guérite du capitaine, pieds nus. Ils repartent très droits, comme ceux de quelqu’un qui dort.',
    do: plus(10),
  },
  'kiri.s-hamac': {
    at: port('crane', 5, 0, 'Filets à sécher'), name: 'Hamac de poche', if: { done: 'kiri.quai' },
    text: 'Il a été rallongé onze fois, avec onze fils différents. Voile, filet, lacet, et une manche de robe de mariée. À chaque raccord, un trait et une date : on y mesurait quelqu’un. Le dernier trait est de samedi.',
    do: plus(10),
  },
}
