// What the player reads on the panel, and what Gontrande says while one works.
// The scenes between two rooms are in recits.js.
//   Gontrande   a stone door, three hundred and twelve years old. « vous ». Precise,
//               worldly, corrects herself, hates noise, has a sister-in-law.
//   Targette    her daughter, forty years old, a very small door. « tu ». Counts,
//               asks short questions. On her first evening she is called « Le vent ».
export const labels = {
  place: 'Le sanctuaire', patience: 'Patience', sand: 'Sablier', candle: 'Bougie', scratches: 'Éraflures :', talk: 'Parler à la porte', talkWind: 'Parler au vent', talkChild: 'Parler à Targette',
  storm: 'Le temps s’en mêle', help: 'Un coup de main', wind: 'Le vent', child: 'Targette',
}
export const hands = { drop: 'Lâcher', sweep: 'Balayer les feuilles', plain: 'Un indice, s’il vous plaît. Vite.', skip: 'Passer' }
export const phases = [
  ['Première salle', 'Ouvre le premier volet de la porte.'],
  ['Deuxième salle', 'Ouvre le deuxième volet de la porte.'],
  ['Troisième salle', 'Fais glisser la barre de bronze.'],
  ['Le cœur', 'Règle les trois roues avant que la porte s’endorme.'],
]
export const gate = { goal: 'Un anneau de bronze dépasse du sol. Frappe.', knock: 'Frapper' }
// Shown when one stays in the same half of a room for a minute.
export const helps = {
  gaze: ['Suis son regard : elle ne sait pas garder un secret.', 'Regarde où elle regarde : elle connaît la réponse.', 'Va là où ses yeux se posent.'],
  flatter: ['Flatte la porte : elle te donnera la réponse.', 'Dis-lui un mot gentil : elle soufflera la suite.'],
  night: ['Suis la veilleuse : elle éclaire la bonne roue.'],
  wait: ['Attends le ronflement, puis tourne la roue éclairée.'],
}
const s = (n) => (n > 1 ? 's' : '')

// Compliments work when they show that one has looked, or listened.
// about: what she, then her daughter, remember of it.
export const compliments = [
  { say: 'Vos sourcils de mousse sont très bien taillés.', about: 'Mes sourcils', reply: 'Je les frotte au vent. Un côté l’hiver, un côté l’été.' },
  { say: 'On n’entend pas du tout grincer vos charnières.', about: 'Mes charnières', reply: 'N’est-ce pas. C’est même étonnant.', mood: 'ruse' },
  { say: 'Ces boucles d’oreilles, c’est du bronze d’origine ?', about: 'Mes boucles d’oreilles', reply: 'D’origine. Les autres s’habillent en cuivre. Je ne dis rien.' },
  { say: 'Vous fermez avec beaucoup d’autorité.', about: 'Mon autorité', reply: 'Certaines portes claquent. Moi, je conclus.' },
  { say: 'Votre voûte tient sans une goutte de mortier.', about: 'Ma voûte', reply: 'Neuf pierres, et chacune croit que c’est elle qui porte.' },
  { say: 'Ce toit vous va mieux qu’un chapeau.', about: 'Mon toit', reply: 'Je l’ai pris pour les coins. Ils remontent.' },
  { say: 'Vous devez en savoir, des secrets.', about: 'Mes secrets', reply: 'Le boulanger, la nièce, le canoë. Je ne répète jamais rien.', mood: 'ruse' },
  { say: 'J’aime bien votre serrure, au milieu du visage.', about: 'Mon nez', reply: 'Mon nez. On y a mis des clés, un crayon, une carotte. Il a gardé sa ligne.' },
  { say: 'Vos joues ont une très jolie couleur.', about: 'Mes joues', reply: 'C’est naturel. Ce pot de peinture n’est pas à moi.', mood: 'ruse' },
  { say: 'On se sent en sécurité, devant vous.', about: 'Ma carrure', reply: 'Devant, oui. Derrière aussi, j’espère.', mood: 'doute' },
]
export const blunders = [
  { say: 'Pour un mur, vous êtes très expressive.', about: 'Un mur', reply: 'Un mur. Je ne parle plus. Comptez jusqu’à longtemps.' },
  { say: 'Vous ne faites pas vos cinq cents ans.', about: 'Cinq cents ans', reply: 'Cinq cents. Je vais fixer cet arbre, et vous allez réfléchir.' },
  { say: 'Un coup de pied au bon endroit, et ça s’ouvre ?', about: 'Un coup de pied', reply: 'Au bon endroit de qui ? Je ne vous connais plus.' },
  { say: 'J’ai vu un portail à deux battants. C’était autre chose.', about: 'Autre chose', reply: 'Ma belle-sœur. Tout le monde adore ma belle-sœur. Silence.' },
  { say: 'Vous avez un truc vert, là, au-dessus des yeux.', about: 'Un truc vert', reply: 'Ce sont mes sourcils. Depuis avant votre village.' },
  { say: 'Vous n’avez pas peur des termites ?', about: 'Des termites', reply: 'Je suis en pierre. Visiblement en pierre. Je me tais.' },
]

// Short lines, said while the player is busy. A kind is a list, or two of them:
// first, before one has met her daughter, and then, afterwards.
export const lines = {
  cause: ['Oui ?', 'Approchez. On ne touche pas au nez.', 'Vous vouliez me dire quelque chose.', 'Encore vous. Je n’ai pas bougé.', 'Choisissez vos mots. J’ai de la mémoire.', 'Je vous écoute. J’ai une serrure pour ça.'],
  blasee: ['Vous m’avez déjà tout dit. Redites, pour voir.', 'Celle-là, je la connais. Je la reprendrais bien quand même.', 'Vous vous répétez. Continuez.'],
  indice: ['Bon. Approchez l’oreille.', 'Je ne vous ai rien dit.', 'Entre nous.', 'Vous avez du goût. Écoutez.', 'Une bonne parole en vaut une autre.'],
  fiere: ['Un indice. Même pas bonsoir. Non.', 'Dites-moi d’abord une chose vraie sur moi.', 'Je ne suis pas un panneau. Regardez-moi, un peu.'],
  franc: ['Vous, au moins, on sait où on va.', 'Pas de détour. Bien. Écoutez.', 'Vite, alors.'],
  francFini: ['Un par salle. Je ne suis pas une fontaine.', 'Déjà donné. Essayez d’être aimable, pour voir.'],
  boude: ['Je boude.', 'Il n’y a personne.', 'Un mur, ça ne répond pas.', 'Revenez quand je serai polie.', 'La porte n’est pas là. Laissez un message.'],
  insiste: ['Vous insistez. Pendant que je boude.', 'Plus vous appuyez, plus je ferme.', 'Encore une fois, et je change de côté.'],
  traine: {
    first: ['Ne vous pressez pas. Personne ne m’attend.', 'Vous dormez ? Quelle chance.', 'J’ai recompté mes pavés. Il y en a un fendu.', 'Je respire fort, c’est tout.', 'Ma belle-sœur aurait déjà claqué.', 'De mon temps, on se trompait plus vite.'],
    then: ['Prenez votre temps. Elle a emprunté un livre.', 'Vous réfléchissez ? Elle demande si ça fait mal.', 'Trois cents ans que j’attends. Je peux finir la soirée.', 'J’ai recompté mes pavés. Ils sont tous là.', 'Je ne dis rien. Je remarque.', 'Elle parie sur vous. Un noyau de prune.'],
  },
  vide: ['Là, c’est de l’air.', 'Très beau geste. Il n’y avait rien.', 'Rapprochez-vous de quelque chose. Pas de moi.', 'Vous frappez le vide. Il n’ouvre pas non plus.'],
  videFini: ['Je ne dis plus rien. Aérez.', 'Continuez. Ça fait un courant d’air.'],
  loin: ['Le sanctuaire, c’est ici. Là-bas, c’est la rue.', 'Vous partez ? Déjà ?', 'Revenez. Je crie tout bas.'],
  derriere: { first: ['Pas derrière ! Devant !', 'Il n’y a rien, derrière. Et marchez doucement.', 'Personne ne passe derrière moi.'], then: ['Devant, s’il vous plaît. Elle est en chaussons.', 'On passe par devant. C’est toute l’idée.'] },
  lasse: ['Vous frappez, oui ? Je retiens mon souffle depuis une minute.'],
  baisse: ['Je bâille. Ce n’est pas bon signe.', 'Dépêchez-vous. Je sens que je ferme.', 'Vous m’endormez debout.'],
  retour: ['Vous revoilà. Même salle, même vous.', 'On reprend. Personne n’a rien vu.', 'J’ai tout remis en place. Ça m’a occupée.'],
  allege: ['J’ai allégé la salle. Officiellement, je n’ai touché à rien.'],
  retour2: ['Encore vous. Je commence à reconnaître vos pas.', 'Vous auriez pu partir. Je note que non.', 'Une vraie tête de pierre. Je sais de quoi je parle.'],
  // Her daughter breathes a hint. Her mother pretends that nobody spoke.
  entendu: { first: ['Qui a parlé ? Personne. Continuez.', 'Il y a un courant d’air, ici. Très bien renseigné.'], then: ['Targette. On ne souffle pas.', 'Je n’entends rien. Je suis la seule porte sourde du pays.'] },
  // Light
  lumiere: {
    first: ['La salle de la lumière. Des miroirs sacrés. Ne vous recoiffez pas dedans.'],
    then: ['Les miroirs. Elle s’en sert pour regarder sous mon toit.', 'La lumière. Elle l’attrape le matin et me la met dans l’œil.', 'Des miroirs. J’en ai retourné un. Il m’avait mal prise.'],
  },
  ombreToc: ['C’est bien. Mais on frappe, avant d’entrer. Trois coups, avec votre ombre.', 'Joli. Et on entre comme ça ? Trois coups. Avec votre ombre.', 'Vous oubliez quelque chose. Trois coups, dans la lumière.'],
  oeilDort: { first: ['J’ai tout remis en désordre. Un œil dort, au milieu. Ne me l’éclairez pas.'], then: ['L’œil a fini par s’endormir. Contournez-le.', 'J’ai tout mélangé. Et l’œil dort. Pour une fois.', 'L’œil fait la sieste. Un rayon dessus, et on est bons pour la soirée.'] },
  oeil: ['L’œil ! Il venait de s’endormir !', 'Pas dans l’œil !', 'Mettez-vous devant, si vous ne savez pas viser.', 'Encore ! Il va avoir des cernes en pierre.'],
  // Water
  eau: {
    first: ['La salle de l’eau. Et ceci est un instrument de mesure. La forme de canard est voulue.'],
    then: ['La salle de l’eau. Son bain, si vous préférez.', 'L’eau. Le canard vous a réclamé deux fois.', 'Les vasques. Pas une goutte sur moi, je viens de sécher.'],
  },
  verse: ['Doucement. On verse, on ne se venge pas.', 'Ça fait glouglou. Moins de glou.', 'Le canard vous regarde.', 'Vous me rappelez une fuite que j’ai connue.'],
  gaspille: ['Ça m’éclabousse.', 'Vous lavez du linge ?', 'Encore une vanne. Le canard a le mal de mer.'],
  flotte: ['Il flotte. On dirait un caillou qui a réussi.', 'Pile au trait. Il est content. Ça ne se voit pas.', 'Il flotte. Ne dites rien, il croit que c’est naturel.'],
  fuite: ['Une fissure. Ce n’est pas moi. Moi, je suis au sec.', 'Ça fuit. Un litre à chaque vanne. Vous pouvez compter dessus.', 'Encore cette fissure. Elle est ponctuelle, au moins.'],
  siphon: ['Le siphon. Il vole, mais toujours la même chose.', 'Ah, le siphon. J’avais oublié qu’il avait soif.', 'Le siphon. Un litre à chaque vanne. C’est son prix.'],
  chasse: ['La chaîne ! On vous entend jusqu’au moulin !', 'Moins fort ! Tirez moins fort !', 'Encore la chaîne ! Il y en a une, et il faut que ce soit vous.'],
  // Weight
  poids: {
    first: ['La salle du poids. Des gardiens sacrés. Celui-là s’appelle {qui}. C’est un nom très ancien.'],
    then: ['Ses poupées. L’une d’elles est fausse. Ne le dites pas à {qui}.', 'Les petits. Ils ont fait un pari sur vous. {qui} est contre.', 'La balance. {qui} a repris du poids. On n’en parle pas.'],
  },
  monte: ['{qui} a le vertige. N’en parlez pas.', '{qui} retient son souffle. Ça ne change rien.', '{qui} croit que c’est un carrosse.', 'Doucement avec {qui}. Ça se vexe.', '{qui} salue. Répondez, au moins.', '{qui} a mangé. Ça ne compte pas.'],
  pese: ['Elle réfléchit. Laissez-la réfléchir.', 'Doucement avec les chapeaux.', 'Ils adorent ça. C’est leur manège.'],
  trop: ['J’avais dit deux.', 'La balance a soupiré. Vous avez entendu ?', 'Encore ! Ce n’est pas un marché.'],
  accuse: ['{qui} ? {qui} était là avant la montagne.', 'Raté. Et {qui} est susceptible.', 'Faux coupable, vrai chagrin. {qui} vous tourne le dos.'],
  fausse: { first: ['Papier mâché. J’ai cassé le vrai en fermant trop fort. Vous n’avez rien vu.'], then: ['Celui-là est creux. Je l’ai fait un dimanche.', 'Du liège. Il voulait apprendre à nager.', 'Du pain d’épice. Voilà pourquoi il maigrissait.'] },
  fausse2: ['Celui-là, je l’ai bourré de noyaux de prune. Pour compenser.', 'Du plomb. Il s’envolait, les jours de vent.', 'Il a avalé une clé. Je ne veux pas savoir laquelle.'],
  vousPesez: ['La balance s’ennuie. Je vous accroche à gauche. Vous pesez trois statues.', 'À gauche, vous. Trois statues tout rond. C’est un compliment.', 'Montez. Vous faites trois statues, je l’ai vu à vos pas.'],
  plateaux: ['Vous pesez du vide. Il est très léger.'],
  // Echo
  echo: {
    first: ['La salle de l’écho. Cette conque vient des grands fonds. Enfin. De la plage.'],
    then: ['Son coquillage. J’ai réussi à le lui cacher trois jours.', 'L’écho. Il répète tout. Il a dit des choses sur ma belle-sœur.', 'Soufflez, marchez. Et ne faites rien que vous n’aimeriez pas revoir.'],
  },
  passe: ['Marchez bien. Vous allez vous revoir.', 'C’est ressemblant.', 'Il a votre démarche. Je suis désolée.', 'Vous étiez là. Vous voilà.', 'Ne vous grattez pas. Il le refera.'],
  rate: ['Encore un souffle. J’ai mal au crâne.', 'Vous et vous, parlez-vous.', 'Vous vous attendez au mauvais endroit.', 'L’écho commence à me plaindre.', 'Soufflez moins. Marchez mieux.'],
  duo: ['Très joli. Lequel fait la vaisselle ?', 'On dirait deux personnes qui s’entendent.', 'Vous êtes bien, ensemble.'],
  trois: ['Trois dalles. Donc trois fois vous. Je m’assois.', 'Encore un. Il faudra bientôt des chaises.', 'Trois dalles. Je vais finir par vous confondre.'],
  // Shadow
  ombre: {
    first: ['La salle de l’ombre. Mon portrait officiel. Quelqu’un y met des chapeaux. J’ignore qui.'],
    then: ['Mon portrait. Je pose. Elle m’habille. Vous éclairez.', 'La salle de l’ombre. Le chapeau me va. Pour le reste, on discute.'],
  },
  colle: ['Oh. Ça me va. Personne ne bouge.', 'Voilà. J’ai toujours su que j’avais une tête à ça.', 'Pile au bon endroit. Je me trouve très en place.'],
  noirci: ['Ceux-là marchent quand on ne les voit pas. Couvrez la lampe.', 'Cette fois, ils bougent. Dans le noir, et chacun son tour.'],
  marche: ['Toc, toc, toc. Il avance.', 'Il se cogne toujours au bout.', 'Dans le noir, ils chantent. Faux.'],
  // Weather
  pierre: ['Un bout de mon toit. Gardez-le.', 'Regardez par terre ! L’ombre !', 'Je perds un peu du haut. Bougez, aussi.'],
  ventTenu: ['Bien tenu.', 'J’ai vu des volets faire moins bien.', 'Il est vexé.'],
  ventPerdu: ['Et voilà. Il a tout remis de travers.', 'Il fallait tenir.', 'Il range. Mal, mais il range.'],
  crue: ['L’eau change de côté. Faites pareil.', 'Encore la crue. Ne regardez pas mes gonds.', 'Elle monte. Elle est à l’heure.', 'Je n’avais pas demandé de bain.', 'Il y a toujours un côté sec. Il se promène, c’est tout.'],
  tourne: ['On tourne. Moi, non.', 'Le sol fait son petit tour.'],
  encore: ['Il en reste une. Je les ai comptées vite.', 'Encore une salle. Vous n’aviez rien de prévu ?'],
  // The heart
  lien: ['L’un tourne, l’autre suit. C’est de famille.', 'Doucement. Tout se tient.', 'Regardez l’autre. Toujours l’autre.'],
  ronfle: ['Rrrron.', 'Rrrron. Les deux battants. Rrrron.', 'Rrrron. Le coq. Non. Rrrron.', 'Rrrron. Trois cent {age}. Rrrron.'],
  sursaut: ['Qui va là !', 'Le coq ! Ah. C’est vous.', 'Je ne dormais pas !', 'Qui a grincé ? Pas moi. Je ne grince pas.'],
  // Her daughter, while she sleeps, then behind the curtain.
  souffle: ['La bougie. Au pied de mon pilier.', 'Un petit souffle. Pas une tempête.', 'Allez-y. Elle ne mord pas, c’est de la cire.'],
  garde: ['Elle dort. C’est moi, la porte.', 'Moins fort. J’ai regardé.', 'Je dis rien. Enfin, si.'],
  compte: ['Attends. Je compte ses ronflements.', 'Deux secondes. Je réfléchis.', 'Je t’ai déjà dit. Regarde les roues.'],
  surveille: ['Vas-y.', 'Elle a dit coq. Elle dit toujours coq.', 'Ça dure trois, à peu près. Je compte.', 'Quand elle se tait, elle écoute.', 'Moi, je dors pas non plus.'],
  rendort: ['Bouge pas. Elle repart.', 'Attends. Elle fait toujours ça.', 'Compte jusqu’à deux. Voilà.'],
  viens: ['Tu viens ?', 'T’es encore loin ?', 'Je ferme les yeux. Ça va plus vite ?', 'J’entends plus rien. T’as encore des pieds ?'],
  chut: { first: ['Chut ! Vous allez réveiller le vent !', 'Moins de talon !', 'La montagne marche moins fort !'], then: ['Chut !', 'Moins de talon !', 'Vous avez mis vos sabots de fête ?', 'La montagne marche moins fort !'] },
}
export const moods = {
  traine: 'doute', boude: 'colère', insiste: 'colère', loin: 'peine', derriere: 'peur', lasse: 'colère', baisse: 'épuisé', oeil: 'peur', chasse: 'peur', lumiere: 'ruse', eau: 'ruse', poids: 'ruse', echo: 'ruse', ombre: 'ruse',
  flotte: 'joie', fausse: 'peur', fausse2: 'ruse', duo: 'joie', colle: 'joie', sursaut: 'peur', chut: 'peur', entendu: 'peur', cause: 'doute', fiere: 'colère', surveille: 'ruse', monte: 'ruse', viens: 'doute', crue: 'doute', retour: 'ruse', allege: 'ruse', retour2: 'joie', videFini: 'épuisé', compte: 'doute', blasee: 'ruse', rate: 'épuisé',
}
// Under the goal, while the phase starts again.
export const lost = {
  lumiere: ['Gontrande a rangé le soleil. Elle dit qu’il était à elle.', 'La porte et l’œil se ferment ensemble. Il fait noir.'],
  eau: ['Le canard a coulé. Gontrande baisse les yeux une minute.', 'Tout est par terre, l’eau, le canard et le reste.'],
  poids: ['Les petits gardiens se rassoient de dos. Tous. Même le faux.', 'La balance penche toute seule. Du côté de la sortie.'],
  echo: ['Ton écho est parti sans toi. Il connaît la suite.', 'Gontrande a bouché la conque. Avec une chaussette.'],
  ombre: ['La lampe s’éteint. Dans le noir, quelqu’un en pierre rit.', 'Gontrande s’est vue avec le chapeau sous le nez. On ferme.'],
  coeur: ['La bougie est morte. Gontrande dort debout, fermée.', 'Trop tard. La porte est couchée. Debout, mais couchée.'],
}

export const light = {
  title: 'Salle de la lumière',
  rule: 'Tourne les miroirs : le rayon doit toucher la lentille.',
  knockRule: 'Coupe le rayon trois fois avec ton corps : toc, toc, toc.',
  eyeRule: 'Ne laisse pas le rayon toucher l’œil qui dort.',
  goal: 'Amène le rayon à la lentille.', knock: 'Traverse le rayon trois fois devant la lentille.',
  knocked: (n) => ['Personne n’a frappé.', 'Toc.', 'Toc, toc.', 'Toc, toc, toc.'][n],
  see: { lens: 'La lentille brille.', eye: 'Le rayon est dans l’œil !', pillar: 'Le rayon s’écrase sur une colonne.', body: 'Le rayon s’arrête sur toi.', out: 'Le rayon se perd dehors.' },
  body: 'Ton corps arrête la lumière : fais écran.',
  take: (n) => `Prendre le miroir ${n}`, turn: 'Tourner',
  lens: 'La lentille', toc: ['Toc.', 'Toc.', 'Toc.'], who: 'Qui est là ?',
  // after: what she says of the sleeping eye, according to the answer.
  whoami: [
    { say: 'La lumière.', reply: 'La lumière ne frappe pas. Elle se faufile.', after: 'Un œil dort, au milieu. La lumière, il déteste ça.' },
    { say: 'Moi.', reply: 'Moi, c’est moi. Trouvez autre chose. Enfin, entrez.', after: 'Un œil dort, au milieu. S’il ouvre, ce sera vous. Pas moi.' },
    { say: 'Personne. C’est une ombre.', reply: 'Une ombre polie. C’est plus rare que vous ne croyez.', after: 'Un œil dort, au milieu. Restez une ombre, il ne dira rien.' },
  ],
  advice: (n, k, right) => `Miroir ${n}. ${['Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept'][k - 1]} cran${s(k)} à ${right ? 'droite' : 'gauche'}.`,
  still: 'Plus rien à tourner. Il faut juste sortir du rayon.', cross: 'Laisser les miroirs. Passer dans le rayon, trois fois.',
}

const basinNames = ['grande', 'moyenne', 'petite'], de = (i) => 'la ' + basinNames[i]
export const water = {
  title: 'Salle de l’eau',
  rule: 'Verse d’une vasque à l’autre jusqu’au trait rouge.',
  how: 'Une vanne coule jusqu’à ce qu’une vasque soit vide, ou l’autre pleine.',
  leakRule: (i) => `Compte la fuite : ${de(i)} perd 1 litre par vanne.`,
  siphonRule: (a, b) => `Compte le siphon : 1 litre de ${de(a)} à ${de(b)}.`,
  goal: (i, n) => `Il faut ${n} litre${s(n)} dans ${de(i)}.`,
  pour: (a, b) => `Verser : ${basinNames[a]} → ${basinNames[b]}`,
  empty: (a) => `La ${basinNames[a]} est vide`, full: (b) => `La ${basinNames[b]} est pleine`,
  level: (i, n, cap, goal) => `${n} / ${cap}${goal === null ? '' : ` · il en faut ${goal}`}`,
  row: (i, n, cap) => `La ${basinNames[i]} : ${n} sur ${cap}`,
  leakRow: (i) => `Après chaque vanne : ${de(i)} perd 1 litre.`,
  siphonRow: (a, b) => `Après chaque vanne : 1 litre de ${de(a)} à ${de(b)}.`,
  count: (n, max) => `Vannes : ${n} sur ${max}, puis une éraflure chacune.`,
  lost: 'Plus de solution avec cette eau : tire la chaîne.', chain: 'Tirer la chaîne (une éraflure, tout recommence)',
  advice: (a, b) => `De ${de(a)} à ${de(b)}.`, spoilt: 'C’est fichu, cette eau. Il faut tirer la chaîne.',
}

export const weight = {
  title: 'Salle du poids',
  // In the order of their hats, see guardian() in decor.js.
  names: ['Crêpe', 'Paille', 'Lapin', 'Pompon', 'Abricot', 'Gland', 'Tuile', 'Brioche', 'Pâquerette'],
  rule: 'Trouve le faux gardien, plus léger, en deux pesées.',
  youRule: 'Trouve le faux, plus lourd. Toi, tu pèses trois statues.',
  goal: ['Trouve le gardien trop léger, puis va le désigner.', 'Trouve le gardien trop lourd, puis va le désigner.'],
  youRow: 'Toi : trois statues, toujours à gauche.',
  count: (n) => `Pesées : ${n} sur 2, puis une éraflure chacune.`,
  open: 'Remplir la balance', move: 'Choisir', weigh: 'Peser', leave: 'Quitter la balance',
  send: (side) => (side === null ? 'Poser à gauche' : side === 0 ? 'Passer à droite' : 'Remettre au sol'),
  tag: (name, side) => name + (side === undefined ? ' ?' : side === null ? '' : side ? ' · à droite' : ' · à gauche'),
  level: ['Bas : peser. Bas deux fois : quitter.', 'Action : la balance se décide. Haut : revenir.', 'Action : quitter la balance. Haut : revenir.'],
  go: 'Une idée ? Va devant le faux et désigne-le.',
  accuse: (name) => `Désigner ${name}`,
  scale: 'La balance', result: (side) => (side ? (side > 0 ? 'Clong. La gauche est plus lourde.' : 'Clong. La droite est plus lourde.') : 'Ding. Égalité.'),
  record: (n, a, side, b, you) => `${n}. ${[you ? 'toi' : '', a].filter(Boolean).join(', ') || 'rien'} ${side ? (side > 0 ? '>' : '<') : '='} ${b || 'rien'}`,
  sure: (name) => `Il n’en reste qu’un. ${name}.`,
  advice: (a, b) => `À gauche, ${a || 'personne de plus'}. À droite, ${b || 'personne'}.`,
}

export const echo = {
  title: 'Salle de l’écho', plates: ['Soleil', 'Lune', 'Vague', 'Feuille'],
  rule: 'Souffle, puis marche : ton écho refera le même chemin.',
  threeRule: 'Enregistre deux échos, puis tiens trois dalles avec eux.',
  goal: ['Va souffler dans la conque, au milieu.', 'Souffle, et prévois le chemin de tes deux échos.'],
  running: (n, left) => `Coup ${n}. Encore ${left} s.`, pass: 'Parcours',
  need: (n) => (n === 2 ? 'Deux dalles tenues ensemble, coup après coup :' : 'Trois dalles tenues ensemble, coup après coup :'),
  beat: (i, names) => `Coup ${i} : ${names}`,
  echoes: (n, max) => `Échos enregistrés : ${n} sur ${max}`,
  count: (n, max) => `Souffles : ${n} sur ${max}, puis une éraflure chacun.`,
  advice: (names) => `Au prochain souffle : ${names}. L’écho fait le reste.`,
  play: 'Souffler et jouer avec l’écho', blow: 'Souffler et enregistrer',
}

const nouns = { chapeau: 'Le chapeau', moustache: 'La moustache', fleur: 'La fleur' }
const drift = (c, goal) => [c.k > goal.k * 1.085 && 'en trop grand', c.k < goal.k * 0.915 && 'en trop petit', c.x - goal.x > 0.2 && 'trop à droite', c.x - goal.x < -0.2 && 'trop à gauche'].filter(Boolean).join(', ')
export const shade = {
  title: 'Salle de l’ombre', gauge: 'Ressemblance',
  rule: 'Déplace la lampe : l’ombre doit remplir le contour rouge.',
  near: 'Lampe près d’une statue : son ombre grandit.',
  darkRule: 'Garde l’action pour cacher la lampe : ils marcheront.',
  goal: ['Place la lampe : l’ombre du chapeau dans son contour.', 'Place la lampe, puis fais marcher les porteurs dans le noir.'],
  cover: 'Couvrir la lampe (garder)', take: 'Prendre la lampe au bout de sa perche', drop: 'Raccrocher la lampe', move: 'Déplacer la lampe', first: 'D’abord, décrocher la lampe.',
  state: (name, c, goal, ok) => `${nouns[name]} : ${ok ? 'en place' : c ? drift(c, goal) || 'presque' : 'pas d’ombre'}`,
  next: (name) => `Dans le noir, le prochain à marcher : ${nouns[name].toLowerCase()}`,
  advice: (right, back) => `La lampe. Un peu plus ${Math.abs(back) > Math.abs(right) ? (back < 0 ? 'près des statues' : 'loin des statues') : right > 0 ? 'à droite' : 'à gauche'}.`,
  walk: (name, left) => `${nouns[name]}. Encore un peu vers la ${left ? 'gauche' : 'droite'}, dans le noir.`,
  how: 'Alors ? De quoi j’ai l’air ?',
  looks: [
    { say: 'D’une porte qui part en voyage.', about: 'Une porte en voyage', reply: 'En voyage. Moi. Je n’irai pas, mais je garde le chapeau.', mood: 'joie' },
    { say: 'De quelqu’un de très important.', about: 'Très important', reply: 'Vous aussi, vous le voyez. Je me retenais de le dire.', mood: 'ruse' },
    { say: 'De ma tante Oda.', about: 'Votre tante Oda', rude: true, reply: 'Est-ce qu’elle est belle, votre tante Oda ? Ne répondez pas. J’ai vu votre visage.', mood: 'colère' },
  ],
}

export const heart = {
  title: 'Le cœur',
  rule: 'Règle les trois roues : chacune en entraîne une autre.',
  snoreRule: 'Tourne quand elle ronfle, jamais pendant les silences.',
  goal: ['Mets les trois roues sur leur repère avant la fin de la bougie.', 'Tourne quand elle ronfle. Pas un geste pendant les silences.'],
  names: { lumiere: 'Le rayon', eau: 'L’eau', poids: 'La balance', echo: 'L’écho', ombre: 'L’ombre' },
  take: (name) => `Prendre la roue : ${name.toLowerCase()}`, move: 'Tourner', drop: 'Lâcher la roue',
  sign: (v, goal) => (v === goal ? `${v + 1} · en place` : `${v + 1} → ${goal + 1}`),
  row: (name, v, goal) => `${name} : ${v === null ? 'trop loin pour lire' : v === goal ? 'en place' : `cran ${v + 1}, il faut ${goal + 1}`}`,
  effect: (name, by) => `Un cran à droite : ${name.toLowerCase()} ${by > 0 ? 'avance' : 'recule'} aussi d’un cran.`,
  snoring: 'Elle ronfle : tourne.', silent: 'Silence. Ne touche à rien.', snore: 'Ronflement', zed: 'Rrrron',
  curtain: 'Tirer le rideau', curtainGoal: 'Va tirer le rideau, à petits pas.',
  tiptoeRule: 'Avance à petits pas, et laisse retomber le bruit.',
  rug: 'Sur le tapis, deux fois moins de bruit.',
  wickRule: 'Va souffler la bougie sans faire de bruit.', wickGoal: 'Souffle la bougie, à petits pas.', listenGoal: 'Elles parlent encore. Écoute, ou souffle la bougie.', wick: 'Souffler la bougie', wake: 'Elle a ouvert un œil. Attends.',
  noise: 'Bruit', loud: 'Trop de bruit : arrête-toi.', soft: 'On ne t’entend presque pas.',
  advice: (name, right) => `${name}. Un cran à ${right ? 'droite' : 'gauche'}.`,
}

// The extra rule a quest can ask for.
export const storms = {
  feuilles: { rule: 'Balaie les feuilles avant de toucher un mécanisme.', note: 'Feuilles : balaie avant de toucher.', say: 'Les feuilles tombent sur ce qu’on oublie. Balayez avant de toucher.' },
  sable: { rule: 'Réussis avant que le sable ait fini de couler.', note: 'Sable restant :', say: 'Quand le tas de sable est fait, je ferme. Chaque réussite m’en enlève un peu.' },
  eboulement: { rule: 'Écarte-toi dès qu’une ombre rouge t’entoure.', note: 'Une ombre au sol : écarte-toi.', say: 'Mon toit s’effrite. Il vise les gens qui ne bougent pas. Il est vieux.' },
  vent: { rule: 'Garde l’action enfoncée quand la rafale arrive.', note: 'Rafale : elle défait ton dernier geste.', soon: 'Rafale dans {n} : garde l’action enfoncée !', say: 'Il y a de la rafale. Elle défait ce qu’on vient de faire. Tenez bon.' },
  brume: { rule: 'Approche-toi pour lire : la brume cache le reste.', note: 'Brume : approche pour lire.', say: 'Je ne vois plus mes pieds. Je n’ai pas de pieds. Approchez-vous pour lire.' },
  pluie: { rule: 'Reste aimable : fautes et compliments comptent double.', note: 'Pluie : fautes et compliments comptent double.', say: 'Il pleut. Je rouille du caractère. Un mot de travers compte double. Un mot gentil aussi.' },
  crue: { rule: 'Travaille du côté sec : l’eau change de côté.', note: 'Crue : l’eau va changer de côté.', soon: 'L’eau monte !', high: 'Un côté sous l’eau, encore {n} s.', under: 'Sous l’eau, encore {n} s', say: 'L’eau prend un côté, puis l’autre. Elle est très méthodique. Restez au sec.' },
  tour: { rule: 'Recale-toi : le sol tourne d’un quart de tour.', note: 'Tour : le sol va encore tourner.', soon: 'Le sol tourne dans {n} !', say: 'Vous êtes en haut d’une tour enterrée. Elle tourne. Vous, non.' },
}
