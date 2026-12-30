// Quatorze choses que personne ne montre, aux cimes. Le jeu donne déjà 20 XP par secret, « plus » complète.
const plus = (xp) => ({ xp })
const cimes = (ward, ahead, side, name, more) => ({ site: 'kumo', ward, ahead, side, name, ...more })

export const secrets = {
  'kumo.s-eternuement': {
    at: cimes('center', -52, 5, 'Cadre doré sous l’auvent'), name: 'Certificat d’éternuement', do: plus(5),
    text: '« Plus bel éternuement de la ville. Premier : Densuke, quatre salves. Troisième : sa moustache, qui a continué toute seule. » C’est encadré, sous verre, et dépoussiéré tous les jours.',
  },
  'kumo.s-louches': {
    at: cimes('center', -92, 5, 'Arrière-cour des soupes'), name: 'Deux louches attachées',
    text: 'Un B et un M, marqués au fer. La ficelle a pourri depuis longtemps, mais la rouille les a soudées par le manche. Il y a des traces de pince. Des deux côtés. Personne n’a tiré très fort.',
    do: plus(5),
  },
  'kumo.s-silence': {
    at: cimes('center', -112, 5, 'Ardoise oubliée'), name: 'Record du plus long silence', do: plus(5),
    text: '« Premier : Gonta, portier, huit ans et demi, série en cours. Troisième : Kiku, quatre secondes. » En dessous, à la craie rose : « On m’avait posé une question ! K. »',
  },
  'kumo.s-initiales': {
    at: cimes('center', -134, -5, 'Garde-corps gravé'), name: 'N + A, puis A + N', do: plus(5),
    text: 'Deux cœurs au couteau, à dix pas l’un de l’autre, datés du même jour. Entre les deux, une petite croix, et une mesure : « Milieu exact. J’ai vérifié. » On reconnaît celle qui n’a pas gravé la rime.',
  },
  'kumo.s-vestiaire': {
    at: cimes('court', 13, 6, 'Fenêtre du vestiaire'), name: 'Manteaux jamais réclamés', if: { done: 'kumo.deuxieme' },
    text: 'Une tringle entière de manteaux d’hiver, brossés, les cols relevés. À chacun son ticket. Une note du vestiaire : « Personne ne vient. Remettre des boules de cèdre. Ils vont avoir froid en rentrant. »',
    do: plus(10),
  },
  'kumo.s-ardoise': {
    at: cimes('sky', 13, 6, 'Creux du mur'), name: 'Ardoise de Riku',
    text: '« Question 1 : pourquoi je m’arrête à trente et un ? Question 2 : pourquoi maman sort de la pièce quand je compte ? » Une grande écriture a répondu à la première : « Parce que c’est déjà beaucoup. »',
    do: plus(10),
  },
  'kumo.s-gorges': {
    at: cimes('shrine', 13, -6, 'Parapet du vide'), name: 'Pierre sciée par les cordes', if: { done: 'kumo.gant' },
    text: 'Trente et une gorges lisses, creusées par des années de descentes. La trente-deuxième est étroite, à vif, creusée en deux jours. Au bout du piton pend encore un nœud d’écharpe : la corde était trop courte.',
    do: plus(10),
  },
  'kumo.s-lampes': {
    at: cimes('shrine', 13, 6, 'Margelle face au col'), name: 'Lampes du col', if: { flag: 'cloche.kumo' },
    text: 'Elles brûlent toutes, même en plein jour. Chacune a son nœud autour de l’anse. Une trente-deuxième est posée à part, tournée vers la mer. Pas de nœud. Un seul mot, à la craie, d’une main qui n’a pas l’habitude : « Rentre. »',
    do: plus(10),
  },
  'kumo.s-affiches': {
    at: cimes('arena', -18, 6, 'Mur aux affiches'), name: 'Dix championnats empilés', if: { done: 'kumo.deuxieme' },
    text: 'Sur les dix affiches, la championne est peinte tout à droite. La moitié gauche est vide. Au dos de la plus ancienne, le peintre a noté : « Payé pour deux portraits, livré un seul. Rendre l’argent, mais à qui ? »',
    do: plus(10),
  },
  'kumo.s-biscuits': {
    at: cimes('arena', -18, -6, 'Banc du dernier rang'), name: 'Boîte à biscuits de Tokuji', if: { done: 'kumo.gauche' },
    text: 'Quarante-sept billets d’entrée. Quarante-six pour le dernier rang, tout en haut. Le quarante-septième n’a pas de numéro de place : ce jour-là, il était sur la piste. Il avait quand même payé.',
    do: plus(5),
  },
  'kumo.s-nid': {
    at: cimes('school', 13, 6, 'Clou sous l’avant-toit'), name: 'Gant habité', if: { done: 'kumo.gant' },
    text: 'Une hirondelle a fait son nid dans un gant gauche mis à sécher. Trois becs dépassent, un par doigt. Okinu a laissé un mot : « Je vois que vous êtes occupé. Prenez votre temps. »',
    do: plus(5),
  },
  'kumo.s-banc': {
    at: cimes('school', 13, -6, 'Coin des petits'), name: 'Banc pour gens de six ans',
    text: 'Il arrive au genou. Sous l’assise, onze prénoms d’enfants, tous de la même année. « Sena » y est deux fois : la première, le S était à l’envers. Quelqu’un de très soigneux l’a laissée recommencer.',
    do: plus(5),
  },
  'kumo.s-dates': {
    at: cimes('sky', 13, 6, 'Volet de la guérite', { n: 1 }), name: 'Les sept foudres de Kinji',
    text: 'Sept dates au clou, sept commentaires. « Belle. » « Un peu courte. » « En plein dans la soupe. Adieu, chou. » La huitième ligne est déjà tracée. Il a prévu beaucoup de place pour le commentaire.',
    do: plus(5),
  },
  'kumo.s-lunette': {
    at: cimes('sky', 13, -6, 'Longue-vue du rempart', { n: 1 }), name: 'Vis bloquée à la cire',
    text: 'La longue-vue tourne partout, sauf vers le col : un bouchon de cire arrête la vis, avec un pouce imprimé dedans. Il a été décollé et recollé des centaines de fois. Quelqu’un interdit de regarder, et vient regarder.',
    do: plus(10),
  },
}
