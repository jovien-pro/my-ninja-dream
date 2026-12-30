// Every line of the race, as told in Konoha. {rival}, {meme} and {chat} are
// replaced by names. The other towns tell it their own way: see affaires/.
//
// One rule runs through all of it, and the player can learn it: the rival
// SHOUTS what is false and MUTTERS, in brackets, what is true. Even warnings
// come out that way: « Il n’y a aucun tonneau » means barrels. It saves the
// player at both forks, among the decoys, when the ribbon is really offered,
// and under the tower. So no line of the rival may end with an exclamation
// mark unless it is untrue. Neither the rival nor the hero has a gender here.

// Who is there besides the rival, and what the screen says. A town may give them
// other names; a role given to somebody of the book takes the name of the book.
export const names = {
  meme: 'Mémé Fusae', chat: 'Plume', foule: 'La foule', paille: 'Une voix sous la paille',
  livreur: 'Un livreur de navets', passant: 'Un passant', passante: 'Une passante',
}
export const phases = [
  { id: 'depart', name: 'Le faux départ', goal: 'Sonne les lanternes dans l’ordre, par la rue ou par les toits. Méfie-toi des conseils criés.' },
  { id: 'tuiles', name: 'Les tuiles de Mémé Fusae', goal: 'Sonne les cloches des toits. Deux secondes au même endroit, et le toit cède.' },
  { id: 'ruban', name: 'Le ruban volé', goal: 'Reprends le ruban d’arrivée, morceau par morceau.' },
  { id: 'finale', name: 'La règle numéro trois', goal: 'Rejoins la grande cloche.' },
]
// Names of the things to reach.
export const aims = {
  red: 'L’arche rouge, selon {rival}', fake: 'Lanterne', stolen: 'La lanterne, sur le dos de {rival}', voice: 'La voix de {rival}', bag: 'Le sac de {meme}', lantern: 'Lanterne {i}',
  bell: 'Cloche {i}', lastBell: 'Dernière cloche',
  thief: 'Le voleur de ruban', straw: 'Un voleur en paille', square: 'La place aux parasols', jumper: 'Le sauteur', offer: '{rival} te tend le ruban', band: 'Le ruban', steps: 'Des pas, par là',
  big: 'La grande cloche', knot: 'Le nœud', under: '{rival}, sous la tour', rope: 'La corde',
}
export const text = {
  lie: 'Deux arches, une rouge, une blanche. {rival} crie que c’est la rouge.', truth: 'Deux arches. {rival} marmonne que c’est la rouge.',
  fake: 'Une lanterne, là-bas. Elle a l’air de t’attendre.', rung: 'Toutes les lanternes ont sonné.', counts: '{rival} compte : {n}.', stolen: 'Rattrape-la avant qu’elle déménage.',
  rush: 'Passe en courant dans la lanterne {i} · {n} pour toi', fog: 'On n’y voit rien. Suis {rival} jusqu’à la lanterne.', ring: 'Lanterne {i} sur {of} · {n} pour toi',
  fell: 'Le toit a cédé.', give: 'Descends rendre {chat} à {meme}.', given: '{chat} est remonté.', still: 'Reste. Exprès.', last: 'Monte sur le dernier toit, et n’en bouge plus.',
  rusty: 'Cloche rouillée. Insiste.', below: 'Ne bouge plus, la cloche vient.', cracks: 'Ça craque : bouge.', late: 'Ça s’écroule juste derrière toi.', heavy: '{chat} est lourd : les toits tiennent moins longtemps.', cat: 'Le chat est sur le toit. Va le chercher.', twins: 'Les jumelles, chacune son tour · {n} sur 4', bells: '{name} sur {of} · {holes}',
  stitch: 'Point de côté. C’est le moment.', chase: 'Rattrape {rival}. Méfie-toi des demi-tours.', straw: 'Trois voleurs. Écoute qui crie, et qui marmonne.',
  stopped: 'Le gong. Qui s’est arrêté ?', walks: 'Le gong. Qui marche encore ?', check: 'Reste collé pour vérifier.', square: 'Un parasol cache le voleur. Attends le gong.',
  flies: 'Cours sous le saut.', jumps: 'Approche. Au bond, vise le rond.', taken: 'Il est à toi. Normalement.', offer: 'Approche en marchant. Doucement.', looks: 'Il te regarde. Ne bouge plus.', asleep: '{chat} dort. Reprends le ruban en marchant.', prowl: 'Avance en marchant, tant que {chat} regarde ailleurs.', pieces: '{n} sur cinq.', hurry: 'Le ruban file à l’arrivée : {n}.',
  yawns: 'La foule commence à bâiller. Rejoins {rival}.', waves: 'Saute les haies, et les vagues.', barrels: 'Des tonneaux. Encore.', final: 'Dernière ligne. Saute les haies.', going: 'La cloche est à toi. {rival} est toujours dessous.', knots: 'Trois nœuds pour dégager {rival}, ou la cloche, juste là. Encore {n} s.', two: 'Il faut être deux. Va chercher {rival}, ou attends.', rolls: 'La tour vous suit. Cours jusqu’à la cloche.', both: 'Ensemble, jusqu’à la cloche.', rides: '{rival} arrive, debout sur ce qui reste de la tour.', listen: 'Écoute la règle, pour une fois.', pull1: 'Tirez ensemble. Reste près de la corde.', pull2: 'Encore. Elle a bougé.', pull3: 'Une dernière fois.',
}
// What a town draws its own way. cat: a coat of formes.js. loot: what the rival carries off.
export const looks = { cat: 'roux', loot: null }

// ---- First phase: the false start
export const start = {
  rules: 'Les règles sont simples, il y en a neuf. Règle numéro un : on part au gong, jamais avant.',
  gong: 'Le gong est encore dans mon sac.',
  third: 'Règle numéro deux : les lanternes sonnent dans l’ordre. Règle numéro trois, la plus importante de toutes…',
  later: 'La trois ? Aucune importance !',
  again: 'On reprend. Règle numéro un, tu connais. La trois, toujours pas.',
}
// Said in order, over the whole race. The third one never comes.
export const rules = [
  [['rival', 'Règle numéro quatre : pas de coups bas. Je la trouve sévère.']],
  [['hero', 'Et la trois ?'], ['rival', 'La trois, c’est un sujet délicat.']],
  [['rival', 'Règle numéro cinq : le public a toujours raison. Sauf ce monsieur, là.']],
  [['rival', 'Règle numéro six : on ne parle pas en courant. Elle n’est pas de moi.']],
]
export const ahead = [
  'Je ralentis, hein. C’est de la politesse.',
  'Tu cours joliment. Lentement, mais joliment.',
  'Je t’entends souffler d’ici. Ça me donne le rythme.',
  'J’ai eu le temps de composer un poème. Il parle de toi, vu de devant.',
  'Prends ton temps. La lanterne, elle, ne va nulle part. Normalement.',
]
export const behind = [
  'C’est voulu ! J’étudie ton dos !',
  '(Comment tu fais pour tourner aussi court ?)',
  'J’ai un caillou dans la chaussure ! Dans les deux chaussures !',
  'Cette avance ne compte pas, la rue descend !',
  '(Bon. Là, il va falloir courir.)',
]
export const slow = [
  'Tu poses pour une statue ? Il reste des lanternes.',
  'Si tu t’assieds, je commande à manger.',
  'On m’avait parlé d’une course. J’ai dû mal comprendre.',
  'Je compte jusqu’à mille, et après je m’inquiète.',
]
export const onRoof = [
  'Les toits, c’est interdit ! C’est la règle numéro dix !',
  'Mémé Fusae va entendre tes pas jusque dans sa soupe.',
  '(Belle ligne, par les toits. Je la note.)',
]
export const hopping = [
  'Tu sautilles beaucoup. C’est de la tactique, ou c’est la joie ?',
  'Encore un bond ? Il y a un oiseau dans ta famille ?',
]
export const posing = [
  'Je refais mon lacet. Je n’ai pas de lacets, mais je refais.',
  'Bonsoir, bonsoir. Oui, c’est moi. Non, je ne signe pas les parasols.',
  '(Je t’attends. Ne le répète pas.)',
  'Regarde, je marche. C’est très humiliant pour toi.',
  'J’ai croisé une connaissance. On a parlé de ta façon de courir.',
]
export const youRang = [
  'Celle-là, je te l’offrais !',
  'Tu l’as touchée avec la manche. Ça compte, mais c’est laid.',
  '(Zut.)',
  'Je l’ai laissée exprès, elle sonne faux !',
  '(Joli. Je n’ai rien dit.)',
]
export const theyRang = [
  'Ding. J’adore ce bruit quand c’est le mien.',
  'Cette lanterne avait une préférence. Je n’y peux rien.',
  'Tu entends ? De ton côté, c’est le son de la deuxième place.',
  'Et une. Ou deux. J’ai arrêté de compter, par délicatesse.',
]
// One sentence for the weather of the day. Loud ones lie here too.
export const sky = {
  feuilles: '(Les lanternes sont pleines de feuilles. Passe en courant, le vent les nettoie.)',
  sable: 'Les tourbillons de sable ne mordent pas !',
  eboulement: 'Il ne tombe jamais rien du ciel, par ici !',
  vent: '(J’ai mis des roulettes aux lanternes pour les ranger plus vite. Je n’avais pas pensé au vent.)',
  brume: '(On n’y voit rien. Colle-moi de près. Si tu sonnes juste derrière, je dirai que c’était toi.)',
  pluie: '(Les mèches sont mouillées, il faut insister. Les tuiles aussi sont mouillées. Là, n’insiste pas.)',
  crue: '(La rivière est sortie de son lit. Elle non plus n’a pas attendu le gong.)',
  tour: 'Aujourd’hui, j’ai mis toutes les lanternes en bas !',
}
export const moved = {
  take: 'Cette lanterne est mal rangée, je lui cherche un mur !',
  hero: 'On avait dit pas de coups bas.',
  answer: 'On avait surtout dit que la règle était sévère.',
  dropped: 'Elle est tombée toute seule !',
  planted: 'Voilà. Ici, elle a une belle vue.',
}
export const barrels = {
  warn: 'Il n’y a aucun tonneau dans cette rue !',
  clean: '(Tu les as tous passés. J’avais pourtant mis le plus vicieux en dernier.)',
}
export const barrelHit = [
  'Tiens. Celui-là, je ne l’avais pas compté.',
  'Il t’a dit bonjour. Réponds.',
  'C’est du vinaigre. Ça part à l’eau froide.',
  'Aïe. J’ai eu mal pour toi. Pas longtemps.',
]
export const fork = {
  lie: 'L’arche rouge, c’est un raccourci ! Mon cousin y habite !',
  trapped: 'De la farine ? Tiens. Mon cousin a déménagé.',
  lesson: '(Un conseil. Quand je crie, vérifie.)',
  avoided: 'C’est de la poudre de vitesse ! C’est très cher !',
  flour: 'C’est ma farine. Je la mets sur l’ardoise.',
  truth: '(L’arche rouge. Cette fois, c’est vraiment plus court.)',
  trusted: '(Tu m’as fait confiance. C’est très gênant.)',
  doubted: '(Je l’avais dit tout bas. Quand c’est vrai, je n’ai plus de voix.)',
}
export const last = {
  near: 'Dernière lanterne ! Après, c’est fini, promis !',
  more: '(Il en reste une. Je l’ai cachée dans un sac, ce matin. Pas dans le mien.)',
  bag: 'Qui a mis une lanterne dans mon sac, avec le gong ?',
  count: 'Je compte jusqu’à dix, par bonté. Un. Deux. Trois.',
  slowly: 'Sept. Sept et demi. Je peux étirer encore, mais ça va se voir.',
  won: '(D’accord. Tu cours vraiment vite.)',
  lost: 'À moi la lanterne, à toi le courage. C’est lourd, le courage.',
}

// ---- What falls, rolls and splashes
export const rockHit = [
  'Le ciel t’a fait un cadeau. Il fallait ouvrir les mains.',
  'Quand le rond est plein, on n’est plus dedans. C’est toute l’astuce.',
  'Ça tombe de haut, hein ? Comme mes conseils.',
]
export const waveWarn = [
  'La rue est parfaitement sèche !',
  'Aucune vague en vue ! Zéro vague !',
  'L’eau, c’est derrière nous, tout ça !',
  'Ce bruit ? C’est quelqu’un qui fait la vaisselle !',
  'Garde les pieds bien au sol ! C’est très sain !',
  'La rivière est rentrée chez elle ! Je l’ai vue rentrer !',
  'Ça descend ! Dans l’autre sens ! Loin d’ici !',
  'Mes chaussettes sont sèches, donc tout va bien !',
  'Surtout, ne saute pas !',
  'Rien à signaler ! Je signale qu’il n’y a rien !',
  'C’était la dernière ! Celle-ci est après la dernière !',
]
export const waveHit = [
  'Il fallait sauter. Ou naître en hauteur.',
  'Au moins, tu sens le propre.',
  'Un poisson te cherche. Il a l’air sincère.',
]
export const devilHit = [
  'Tu danses bien. Un peu rond.',
  'Tu as encore du sable là. Et là. Partout, en fait.',
  'Le sable voulait te montrer la rue sous tous les angles.',
]
export const hurdleHit = [
  'C’était une haie. On passe au-dessus.',
  'Elle ne t’avait rien fait.',
  'Compte tes genoux. Deux ? C’est bon, repars.',
  'Par-dessus, j’ai dit. Tu as pris « à travers ».',
  'Le bambou se redresse toujours. Fais pareil.',
  'Tu l’as saluée très bas, celle-là.',
]
export const wheelHit = [
  '(Elle a la priorité.)',
  '(Pousse-toi, pas elle. Elle n’écoute pas.)',
]
export const beamHit = [
  '(Je t’avais dit au-dessus. Enfin, je l’ai pensé très fort.)',
  '(Laisse tomber les poutres. Non, mauvaise formule.)',
]

// ---- Second phase: the old tiles
export const roofs = {
  old: 'Ces tuiles ont deux cents ans. On ne s’y installe pas. On s’excuse et on file.',
  solid: 'Elles sont très solides ! On peut danser dessus !',
  rule: 'Plus de deux secondes au même endroit, et tu visites le grenier. Allez, sonnez-moi ces cloches.',
  stacks: 'Il n’y a pas assez de toits, alors j’ai empilé les tuiles. Plus de deux secondes dessous, et tu les portes.',
  again: 'J’ai recollé ce que j’ai pu. Ne regarde pas de trop près.',
  seven: 'Règle numéro sept : une tuile cassée appartient à la personne qui passait derrière.',
  debt: 'Ce n’est pas une règle, ça. C’est une dette.',
  rust: 'Celle-ci est rouillée. Il faut la tenir un peu. J’ai dit un peu.',
  sure: 'Moi, les toits, je les sens. Celui-ci tiendra cent ans !',
  choice: 'C’est un choix. La rue est très bien aussi.',
  rice: '(Il y avait une famille à table. On m’a donné du riz.)',
  twins: 'Les deux qui viennent sont jumelles. Quatre coups, chacune son tour, sinon elles boudent.',
  cross: ['Bonjour.', 'Rebonjour.', '(On se voit beaucoup, en ce moment.)'],
  cat: 'Tant que tu es là-haut, prends mon chat. Il s’appelle Plume.',
  plume: 'Plume ?',
  bones: 'Onze kilos. Il a de gros os.',
  snore: ['(Il ronfle. Il ronfle pendant une course.)', 'Donne-le-moi, je n’ai pas du tout peur des chats !'],
  here: 'Je suis en bas. Doucement, il n’aime pas les secousses.',
  thin: 'Mon pauvre trésor. Tu as maigri.',
  back: 'Il remonte tous les jours. Merci quand même.',
  row: 'Vous avez réveillé toute la rangée. Courez, mes tuiles n’attendent personne.',
  decor: 'Ça s’écroule derrière nous, mais c’est décoratif !',
  packed: 'Celui-là, je l’ai bien tassé pour toi ! Il ne bougera plus !',
  stay: 'La dernière cloche est sous le toit, pas dessus. Alors, pour une fois, reste.',
  worst: 'Attendre sans bouger ? C’est le pire moment de ma vie.',
  never: 'Ça ne casse jamais quand on en a besoin.',
  all: 'Voilà. Elle sonne très bien, avec du plâtre dedans.',
}
export const cracks = [
  'Elle a soupiré, la tuile. Bouge.',
  'J’entends mon toit d’ici.',
  'Ça craque. Je ne dis plus rien, je note.',
  'Un pied, oui. Deux pieds, c’est un loyer.',
  'Là, tu as entendu ? C’est mon plafond qui te parle.',
  'Ne réfléchis pas dessus. Va réfléchir ailleurs.',
  'Celle-là, c’est mon grand-père qui l’a posée. Doucement avec lui.',
]
export const fell = [
  'Alors, c’était comment, le grenier ?',
  'Il y avait du monde, là-dedans ?',
  'Tu me diras, l’escalier, c’est surfait.',
  'La rue t’a manqué ?',
  'On passe par la porte, d’habitude. Mais c’est original.',
  'Tu as salué, au moins, en traversant ?',
  'Le toit a dit non. Les toits disent rarement non.',
]
export const close = [
  '(Ne te retourne pas. Vraiment.)',
  '(C’est juste derrière toi. Je ne plaisante pas.)',
]
export const bill = (n) => [
  number(n) + ' tuiles. Continue, j’ai de l’encre.',
  'On en est à ' + number(n).toLowerCase() + '. Je les connaissais toutes.',
  number(n) + '. Tu as une préférence pour les anciennes.',
]

// ---- Third phase: the ribbon
export const ribbon = {
  safe: 'Le ruban d’arrivée. Quelqu’un devrait le mettre à l’abri.',
  put: 'Repose ça.',
  air: 'Je ne le vole pas, je l’aère !',
  eight: 'Règle numéro huit : le ruban est à la personne qui l’a en main. Regarde ma main.',
  again: 'Je l’ai raccroché exprès pour le reprendre. C’est une question de style.',
  straight: [
    'Je vais tout droit ! Toujours tout droit !',
    'Je ne me retourne jamais ! C’est un principe !',
    'Encore tout droit ! Regarde comme c’est droit !',
    'Je file à la rivière ! Dans cette direction-là !',
  ],
  stood: '(Tu m’attendais. Personne ne m’attend jamais.)',
  stitch: '(Attends. Point de côté.)',
  help: 'J’ai fait venir trois cents hommes !',
  custom: 'Au gong, les honnêtes gens s’arrêtent. C’est la coutume. Les voleurs ne connaissent pas les coutumes.',
  normal: 'Bonjour ! Je suis quelqu’un de tout à fait normal !',
  sneeze: '(Atchoum. Pardon. C’est le parasol du voisin.)',
  found: '(Comment tu as su ?)',
  how: 'Tu marchais pendant que tout le monde écoutait.',
  learn: 'Cette fois, au gong, je m’arrête aussi. J’apprends vite.',
  paid: 'On nous a promis deux brochettes si on continuait de marcher.',
  only: '(Je suis la seule personne honnête de cette place. C’est nouveau.)',
  stay: [
    'Regarde bien où je suis, je n’en bouge plus !',
    'J’ai les deux pieds collés par terre ! Vérifie !',
    'Je ne sauterai plus jamais ! J’ai le vertige !',
    'Avance, avance ! Je t’attends ici ! Exactement ici !',
  ],
  bounce: 'Le premier bond, c’était pour goûter.',
  flight: 'En plein vol ? (Ça, c’était beau.)',
  offer: '(Tiens. Prends-le.)',
  doubt: '(Il n’y a pas de piège. Je sais, c’est louche.)',
  leave: 'Tu vois ? Même honnête, ça rate.',
  trap: 'Où est le piège ?',
  none: '(Il n’y en a pas. Courir sans personne derrière, c’est juste être en retard.)',
  notme: '(Ça, ce n’est pas moi. Je te le jure.)',
  drop: 'Plume. Lâche ça.',
  method: 'Je m’en occupe ! Tous les chats m’adorent !',
  furniture: '(D’accord. En marchant, alors. Et quand il te regarde, tu es un meuble.)',
  scared: [
    '(Un meuble, j’ai dit. Un meuble, ça ne court pas.)',
    '(Trop vite. Il croit que c’est un jeu. Il a raison.)',
    '(Recommence. Il adore ça, lui.)',
  ],
  asleep: '(Il dort. Onze kilos, ça fatigue vite.)',
  both: 'On l’a eu à deux.',
  once: '(Ça restera entre nous. Et le chat.)',
  time: 'J’ai le temps de le nouer à l’arrivée, de le dénouer et de recommencer.',
  hurry: '(Encore un peu et je gagne sans toi. Ce n’est pas drôle, sans toi.)',
  knots: 'Cinq morceaux, cinq nœuds. C’est encore un ruban. C’est même un peu plus un ruban qu’avant.',
}
export const uturns = [
  'Demi-tour. C’est ma spécialité.',
  'Trop tard, j’étais déjà derrière.',
  'Tu vas où ? C’est par ici.',
  'Et hop. J’ai toujours aimé te voir de face.',
]
export const pieces = [
  'Un morceau, ce n’est pas un ruban. C’est un mouchoir.',
  'Deux. Ça commence à faire une écharpe.',
  'Trois. Rends-moi au moins l’ourlet.',
  'Quatre. Il me reste de quoi faire un nœud. Un petit.',
]
// Three straw capes, one voice each. Only the loud ones lie.
export const loud = [
  'C’est moi, le vrai !',
  'Non, c’est moi ! Je cours mal exprès !',
  'Le ruban est ici ! Il gratte !',
  'Personne ne m’a payé pour dire ça !',
  'Je suis le seul ici qui n’a pas chaud !',
]
export const low = [
  '(Ne regarde surtout pas par ici.)',
  '(Ça sent le poney, là-dessous.)',
  '(Ils jouent bien, quand même.)',
  '(J’ai un brin de paille dans l’oreille. Dans le fond de l’oreille.)',
  '(Continue de les regarder, eux. Voilà. Très bien.)',
]
export const unmasked = [
  'On m’a promis deux brochettes. Je ne les ai pas encore vues.',
  'D’habitude, je livre des navets. Là, j’ai tout donné.',
]
export const passers = [
  'Vous cherchez un ruban ? Moi, je cherche ma belle-mère. On échange ?',
  'C’est mon parasol. Il est dans ma famille depuis mardi.',
  'Je vous arrête tout de suite, je ne vends rien.',
  'Vous êtes la troisième personne à me sauter dessus aujourd’hui.',
  'Si c’est pour la chorale, c’est non.',
  'Je marche. J’ai le droit de marcher. J’ai un parasol.',
  'Mon parasol, d’accord. Mais rendez-moi ma main.',
  'Un voleur ? Moi ? Merci. Ça me rajeunit.',
]
export const over = [
  'Jolie coiffure, vue d’en haut.',
  'Tu as levé la tête trop tard. Ou trop tôt. En tout cas, pas au milieu.',
  'Le ciel, c’est une rue comme une autre.',
  'Tu étais là ? Pardon. D’en haut, tout le monde se ressemble.',
]

// ---- Fourth phase: the last line
export const line = {
  bell: 'La grande cloche. Elle n’a pas sonné depuis mon mariage. Depuis, j’ai dit. Pas pendant.',
  promise: 'Dernière ligne droite, et sans tricher ! Promis !',
  barrels: 'Et cette fois, plus un seul tonneau !',
  slope: 'Tu habites chez un tonnelier ?',
  far: ['Prends ton temps ! Il fait très bon, ici !', 'Je ne pense pas du tout à toi !'],
  sing: ['On peut chanter, en attendant ?', 'C’est l’entracte ?', 'Moi, j’ai une soupe sur le feu.'],
  nine: 'Règle numéro neuf : il n’y en a que huit. J’avais dit neuf pour faire sérieux.',
  again: 'On a redressé la tour. Elle est très motivée.',
  rolls: '(On a tout détaché. Vraiment tout. Cours.)',
  wheels: 'Elle roule mieux qu’avant.',
  ride: '(Je n’ai pas de freins.)',
  sky: '(Par le ciel, c’est plus court.)',
  surprise: 'Et voici ma surprise ! Elle est parfaitement stable !',
  tied: 'Elle n’est pas attachée, ta surprise.',
  fine: 'Tout va bien ! Je me repose !',
  foot: '(Je ne peux plus bouger le pied. Et ça craque, là-haut.)',
  why: '(Tu t’arrêtes ? Mais tu allais gagner.)',
  knots: [
    '(Le nœud, là. Non, l’autre. Pardon. C’est moi qui les ai faits.)',
    '(Je serre toujours trop. On me le dit depuis l’école.)',
    '(Merci.)',
  ],
  never: 'Bon ! On dira que ça n’est jamais arrivé !',
  above: '(Au-dessus de toi.)',
  leans: '(Ça penche. Ça penche vraiment.)',
  go: 'C’est ça, cours ! Je ne t’en veux pas du tout !',
  small: '(Ça va aller. Je crois.)',
  back: '(Tiens. Un demi-tour. C’était ma spécialité.)',
  stuck: 'Elle ne bouge pas.',
  two: 'Évidemment. Elle se sonne à deux. On ne te l’a pas dit ?',
  crawl: '(J’ai mangé une lanterne. Ne demande pas.)',
  third: 'Règle numéro trois, la plus importante de toutes : la cloche se sonne à deux.',
  late: '(J’allais te le dire au départ. J’ai démarré trop vite.)',
  race: 'Alors on courait contre qui ?',
  heave: ['Oh…', 'Hisse…', 'Et hisse !'],
  // What stays between them, according to what was done under the tower.
  aide: '(On dira égalité. Et on dira que c’est moi qui l’ai proposé.)',
  retour: '(Tu as couru deux fois la même rue. Pour moi. C’est du temps perdu, ça. Garde-le.)',
  seul: '(La prochaine fois, arrête-toi. Même juste pour demander l’heure.)',
  tile: (n) => number(n) + '.',
  cat: 'Plume. Descends de là.',
}

// ---- Failures, by number of tries. Short, and never cruel.
export const fails = {
  depart: [
    ['{rival} a sonné la dernière lanterne, compté jusqu’à dix et salué le public. Deux fois.', 'La dernière lanterne a sonné sans toi. {rival} lui a tenu compagnie.'],
    ['Encore une rue de retard. {rival} propose de courir à reculons.'],
    ['{rival} a gagné, et commence à trouver ça triste.'],
  ],
  tuiles: [
    ['La rue a mangé le toit suivant. Il restait des cloches, et beaucoup d’espoir.', 'Le quartier s’est écroulé dans le bon ordre, mais sans toi.'],
    ['Mémé Fusae a dû acheter une deuxième ardoise.'],
    ['Il ne reste qu’une tuile. Elle te regarde.'],
  ],
  ruban: [
    ['{rival} a noué le ruban, l’a coupé et s’est applaudi, le tout en même temps.', 'Le ruban a passé l’arrivée sans toi. Il paraît que c’était émouvant.'],
    ['{rival} a gagné avec le ruban sur la tête. Le public a trouvé ça élégant.'],
    ['Le ruban est à l’arrivée. {rival} a laissé un bout dépasser, au cas où.'],
  ],
  finale: [
    ['{rival} t’attend à la cloche depuis assez longtemps pour avoir une chaise.', 'Le public a applaudi la cloche par politesse, puis il est rentré dîner.'],
    ['La foule s’est endormie. Un enfant a demandé si c’était fini.'],
    ['Même la cloche commence à regarder ailleurs.'],
  ],
  tour: ['La tour s’est couchée. {rival} va bien, mais ne parle plus aux tours.', 'Trop tard d’un nœud. {rival} dit que c’était le meilleur des trois.'],
}

// Named rivals have habits of their own.
export const habits = {
  takeru: [
    'Si je gagne, tu me dois douze ryôs. Si je perds, on n’a jamais parlé d’argent.',
    'Je ne m’appuie pas aux murs en tournant. Je les retiens.',
    'Je cours devant pour protéger le village. Surtout de toi.',
  ],
  sena: [
    'Quatre respirations par rue. Je te bats avec le reste.',
    'J’ai classé tous les bancs du parcours. Celui-ci est troisième.',
    'D’habitude, je parle peu. Profite.',
  ],
  nao: [
    'J’ai un truc à te dire. Mais il faut me rattraper, c’est mieux en courant.',
    'Je connais tous les raccourcis. J’ai livré des factures ici.',
    'Ma clochette sonne plus vite que la tienne. Écoute.',
  ],
}

const small = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf']
const tens = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt']
// Tiles are counted aloud, so in words. Feminine, below a thousand.
export function number(n) {
  const words = (k) => {
    if (k < 20) return small[k]
    if (k < 100) {
      const d = Math.floor(k / 10), base = d === 7 || d === 9 ? d - 1 : d, u = k - base * 10
      if (!u) return tens[d] + (d === 8 ? 's' : '')
      return tens[d] + ((u === 1 || u === 11) && base < 8 ? ' et ' : '-') + small[u]
    }
    const c = Math.floor(k / 100), u = k % 100
    return (c > 1 ? small[c] + ' ' : '') + 'cent' + (c > 1 && !u ? 's' : '') + (u ? ' ' + words(u) : '')
  }
  const text = words(Math.max(0, Math.min(999, Math.round(n))))
  return text[0].toUpperCase() + text.slice(1)
}

// Everything a town may tell its own way, key by key.
export const words = {
  names, phases, aims, text, looks, start, rules, ahead, behind, slow, onRoof, hopping, posing, youRang, theyRang, sky, moved, barrels, barrelHit, fork, last,
  rockHit, waveWarn, waveHit, devilHit, hurdleHit, wheelHit, beamHit, roofs, cracks, fell, close, bill, ribbon, uturns, pieces, loud, low, unmasked, passers, over, line, fails, habits,
}
