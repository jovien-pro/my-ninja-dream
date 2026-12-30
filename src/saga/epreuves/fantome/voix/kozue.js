import { figurant } from '../../ruse/figurants.js'

// Kozue, button seller on the road, who takes the next room at the inn every rainy
// season. For the child of the back room, who is the hero.
// Wants three ryôs off her bill. Will not say why she sleeps badly beside an empty
// room, nor who paid her for a button with a pebble she has never dared to throw
// away. Whispers: it is two in the morning. Everything has a price, except that.
// She says « vous » to the lodger, and « tu » to the child, once she knows.
export default {
  who: figurant('fantome.kozue', 'Kozue', {
    sex: 'f', age: 66, bulk: 'mince', trade: 'voyageur', tones: 'lagune', tall: 1.06, freckles: true, hair: { cut: 'natte', color: 'cendre', fringe: 'droite' }, extras: ['hotte', 'perles'],
  }, { kind: 7, seed: 66, color: 0x4f8f8a }),
  token: 'button', mark: 'au bouton', basket: 'dans la hotte de Kozue',
  volumes: ['Tout bas', 'À peine plus haut', 'Assez pour le couloir'],

  open: [
    ['her', 'Chut. Il est deux heures. Si Sanae se réveille, elle me compte la bougie.', 'peur'],
    ['her', 'Je négocie. Chambre voisine vide, trop calme, moins trois ryôs. Vous confirmez qu’elle est vide ?', 'ruse'],
    ['hero', 'Il y a des marques de meubles, par terre.'],
    ['her', 'Moins deux ryôs.', 'doute'],
  ],
  again: [['her', 'Vous revoilà. Moi non plus, je ne dors pas. Je ne facture pas.', 'calme']],
  pieces: {
    wall: ['Un petit rectangle clair, le long du mur. Trop court pour dormir. À moins d’être en promotion.', 'Des traits au crayon, très bas. Une facture de souris.'],
    window: ['Sanae lève le pied, ici. Je l’ai imitée, une fois. On a l’air bête, toutes les deux.', 'Cette fenêtre est trop haute. Pour qui ? Pour personne, elle est parfaite.'],
    bed: ['Un fil au plafond. J’en vends. Celui-là, il est noué par des doigts pressés.', ['On entend rouler, la nuit. J’ai demandé une remise pour les souris.', 'doute']],
    door: ['Ouverte de trois doigts. J’ai négocié pour deux. Sanae n’a pas cédé.', 'Une porte ouverte, la nuit, c’est pour quelqu’un qui a peur du noir. Pas moi. J’ai une bougie.'],
  },
  kept: [['Ça, c’est gratuit ? Je me méfie de ce qui est gratuit.', 'doute'], 'Bon. Je prends note. Au crayon.'],
  lies: [
    'J’ai vendu douze boutons dépareillés à un homme qui n’avait pas de manteau.',
    'J’ai dans ma caisse un caillou, à la place d’un sou. Je n’ose pas le rendre.',
    'J’ai recousu ma poche de l’intérieur. Je suis restée coincée un quart d’heure.',
    'Je marchande en dormant. Je me suis eue deux fois.',
  ],
  sent: [['Moins fort ! C’est à moi, ça. Reprise au prix d’achat.', 'peur'], 'À moi. Vous avez l’œil. Vous feriez un bouton très correct.'],
  fooled: [['Affaire conclue ! Vous avez pris du mien pour du sien.', 'ruse'], 'Ça, c’est ma marchandise. Pas d’échange.'],
  insists: ['Il revient. On n’a pas dû s’entendre sur le prix.', 'Il marchande. Il me plaît.', 'Il redescend l’escalier. Il a oublié de dire au revoir.'],
  close: ['Un pas en arrière. On ne tâte pas la marchandise.', 'Trop près. Vous allez l’éteindre.'],
  murmuresIdle: ['À cette heure-ci, le temps est moins cher, mais quand même.', 'Vous écoutez la pluie ? Je la vends pas, elle est fournie.', 'Vous restez là, au milieu. C’est drôle. Quelqu’un restait là.'],
  lapsus: {
    say: ['Une chambre vide, ça ne ronfle pas. C’est mon seul argument.', 'J’en ai vu, des auberges. Celle-ci est la plus humide.', 'Et on ne répond pas à « pourquoi » soixante fois de suite, à mon âge.'], right: 2,
    wrong: ['Non, ça, c’est du commerce.', 'Humide, oui. Mes boutons de cuir font des bulles.'],
    doux: ['Vous avez répondu soixante fois ?', 'Soixante et une. La dernière, c’était : « Pourquoi vous partez ? » Je n’avais plus de réponse en stock.', 'peine'],
    franc: ['Qui demande « pourquoi » ?', 'Les douaniers ! Des douaniers tout petits. Baissez la voix.', 'colère'],
    tait: ['[Compter les marques au sol avec elle]', 'Une, deux. Là, on s’asseyait. Là, on renversait. Je vous fais ça gratuit, je ne sais pas ce que j’ai.', 'doute'],
  },
  murmuresEnd: ['Elle n’est pas vide, cette chambre. Je perds trois ryôs. Je m’en fiche. C’est très inquiétant.'],

  placeOpen: ['Ne traînez rien sur le parquet. Ça grince à la troisième latte. J’ai demandé une remise, pour la latte.'],
  recall: {
    doux: ['Soixante et une fois. J’ai recompté dans le noir. Allez, je vous retire une mauvaise réponse. Cadeau.', 'joie'],
    franc: ['Des douaniers, oui. Ne me regardez pas comme ça, vous avez le même regard qu’eux.', 'colère'],
    tait: ['On a compté ensemble. Ça crée un crédit. Une erreur, et je n’ai rien entendu.', 'ruse'],
  },
  placeAgain: ['Tout a glissé. La maison penche. Moins un ryô.'],
  cough: ['C’est le parquet. C’est toujours le parquet. Essayez à côté.', 'ruse'],
  hands: ['J’ai les mains dans mes boutons. Écoutez : clic, clic. Je ne range rien.', 'colère'],
  take: ['Soulevez, ne traînez pas. Il y a des gens qui font semblant de dormir.', 'C’est petit. Tout est petit, ici.', ['Pas à moi. Dommage, j’en tirais un bon prix.', 'ruse'], 'Doucement. Vous avez trouvé la prise tout de suite. Comment ?'],
  wrong: ['Chut ! Et non.', 'Pas là. Kôsei a déjà son bleu ailleurs.', ['Non. Mes chevilles s’en souviennent, moi pas.', 'doute'], 'Mauvais bouton, mauvaise boutonnière.'],
  placed: [['Clic. Ça ferme.', 'joie'], 'Voilà. Je ne me serais plus cognée, avant. Avant quoi ?', ['Vous n’avez pas cherché. Vos pieds y vont tout droit.', 'doute'], 'Au millimètre. Ça ne s’achète pas.'],
  slipping: [['Derrière vous ! Ça s’en va, sans payer !', 'peur'], 'Regardez vos affaires. Enfin, les siennes.'],
  lost: ['« {o} » est dans ma hotte. C’est le métier, tout y finit.', 'J’ai retrouvé « {o} » entre deux cartons de nacre.'],
  decoy: [['Dans ma hotte ? Vendu. « {o} », jamais existé. Bonne affaire.', 'joie'], 'Je prends. À la prochaine foire, on n’y pensera plus.'],
  habitFound: [['Attendez. Ce geste. On le faisait en tirant la langue. Refaites.', 'doute']],
  fixed: [['Voilà ! Et juste après, on demandait pourquoi !', 'joie'], ['Je l’ai dit à voix haute ? J’ai dit « encore » ? À mon âge.', 'peine'], 'Ça tient. Bien cousu.', ['Il pleuvait pareil. J’étais assise là. On me payait en cailloux.', 'peine'], 'Il manque la langue tirée. Le reste y est.'],
  fumbled: ['Vous tirez. Un fil, ça s’accompagne.', 'Moins fort. Ça se faisait à moitié endormi.', 'Raté, et bruyant. Le double tarif.'],
  claims: {
    blanket: 'À moi. Je dors pliée, c’est moins cher.', stool: 'À moi. Pour les clients qui manquent de hauteur.', boat: 'À moi. Livraison par gouttière.', lamp: 'À moi. Sanae ne sait pas que je l’ai, baissez-la.', box: 'À moi. C’est ma caisse. Oui, elle roule.',
    bundle: 'À moi. Lot non détaillé, vendu en l’état.',
  },
  prove: '« {o} » ? {c} Faites une offre, avec une raison.',
  proofWrong: ['Votre raison est trouée.', 'Non. Ça, ça vaut pour autre chose.', 'Je ne vends pas à ce prix-là.'],
  proofRight: [['Adjugé. Je n’ai jamais été aussi contente de perdre.', 'joie'], ['Prenez. Zéro ryô. Ne le répétez pas, j’ai une réputation.', 'doute'], ['C’est vrai. Oh, que c’est vrai. Prenez ça, et ne lâchez plus.', 'peine']],
  strike: 'Kozue couvre une réponse avec un bouton.',
  tidy: ['Je mets « {o} » à l’abri. Des frais de garde s’appliquent.', 'Je ramasse « {o} ». Ça traîne, et je ne dors pas.'],
  foiled: ['C’est cousu. Bon. Je sais reconnaître un point solide.', 'Ça ne part plus. Pour une fois que quelque chose reste.'],
  last: {
    ask: '« {o} ». On m’a montré la place, une fois, en me tirant par la manche. Je crois que je saurais.',
    elle: ['Je vous regarde faire.', 'Regardez, alors. Et si je me trompe, je ne rembourse pas.', 'ruse'],
    moi: ['Donnez. Ça doit être à moi de le faire.', 'À vous ? Pourquoi à vous ? Tiens. C’est moi qui demande pourquoi, maintenant.', 'doute'],
    deux: ['On porte ça à deux.', 'Tenez ma manche. Non, plus bas. Voilà, comme ça. C’est bizarre, comme ça.', 'peine'],
  },
  helped: ['Posé. Sans un bruit. Presque au bon endroit, je le sens.'],
  shown: [['Ici. On m’a tirée par la manche jusqu’ici.', 'doute']],
  placeIdle: ['Je trie mes boutons. Par taille. Par couleur. Par ennui.', 'Vous êtes comme moi : vous regardez une chambre, et vous ne partez pas.', 'La pluie redouble. On peut se dépêcher un peu, elle couvre.'],
  placeEnd: [['C’était donc ça. Quelqu’un de haut comme ça. J’ai la main posée sur rien, regardez.', 'peine']],
  cups: ['J’ai chipé deux tasses à la cuisine. Deux. Et j’en veux toujours une plus petite.'],

  also: ['La vieille dame aux radis ? Elle m’achète du fil rouge. Toujours trop. Elle ne sait pas pour qui.', 'doute'],

  heureOpen: [['On sort. À cette heure ? Par cette pluie ? Sans boutonner ?', 'peur']],
  heureAgain: ['Il recommence. On m’a posé la même question soixante fois, je connais.'],
  near: ['Vous marchez dessus. Un si petit écho.', 'Un peu d’avance, laissez-lui. Il a de petites jambes.'],
  far: [['Il file ! Ça filait toujours !', 'peur'], 'Plus vite. Sur la pointe des pieds, mais vite.'],
  copied: ['Pareil. Exactement pareil. Vous avez répété ?', ['On jurerait que c’est à vous, ce geste.', 'doute']],
  miscopied: ['Non. L’autre manche.', 'Vous avez grandi trop vite, là.', 'Il vous remontre. C’est lui, le professeur.'],
  points: [['Celui qui regarde ses pieds. Il cherche un caillou.', 'peur']],
  refuses: [['« À moi de le faire », vous avez dit. Alors faites. Je n’ose plus rien dire.', 'doute']],
  forkRight: ['Voilà. Celui qui prend le chemin le plus long.', 'Oui. L’autre ne demandait rien à personne.'],
  forkWrong: ['Article d’imitation.', 'Non. Celui-là est trop sage. Ça se paie cher, un enfant trop sage.'],
  caught: [['Il regarde ! Faites le portemanteau !', 'peur'], 'La latte ! Je vous avais dit, la latte.', 'On ne bouge plus. J’ai gagné des fortunes, à ce jeu. En cailloux.'],
  still: ['Pas un craquement. Kôsei ronfle toujours.', 'Très bien. On vous dirait à vendre.'],
  mirrored: [['Il lève la main. Il a froid, il n’a pas de manteau. Répondez, voyons.', 'peine']],
  heureStill: ['Dites bonjour. Sans le dire. Avec la main.', 'Il attend. Il attend très bien. Trop bien, pour son âge.'],
  heureIdle: ['Il descend. Suivez, sans allumer.', 'Vous n’osez pas. Moi, je n’ai pas osé non plus.'],
  heureEnd: [['Cette petite voix. C’est la vôtre. Avec moins de pluie dedans.', 'peur']],

  nomOpen: {
    reste: ['Vous avez dit « reste ». À vous. Personne ne vous l’avait dit. Elles s’accrochent à la porte, les flammes tremblent.', 'peine'],
    va: ['Vous avez dit « va ». Il fallait bien, sinon vous ne seriez pas là. Regardez comme ça brûle droit.', 'doute'],
    ouvre: ['Vous lui avez tenu la porte. Elle gonfle, quand il pleut, il faut être deux. Voyez, elles sortent sans lutter.', 'joie'],
  },
  nomFirst: [['Des lettres. On n’a jamais su son vrai nom. On disait comme ça, faute de mieux.', 'doute']],
  nomAgain: ['Tout s’est éteint. C’est le courant d’air des trois doigts.'],
  caughtLetter: ['Une. Je l’avais écrite sur un sachet de boutons.', 'Elle vous suit comme si elle vous connaissait.', 'Ça sonne petit. Ça sonne trempé.'],
  hers: [['Pas celle-là, c’est mon enseigne !', 'colère'], 'À moi. Laissez, elle ne vaut rien sans les autres.'],
  unhooked: ['Ma lettre a boutonné la vôtre. Pardon, réflexe.', 'Contournez les miennes, elles vendent.'],
  guesses: [['« {j} ». Je l’aurais retenu, à ce prix-là.', 'ruse'], ['« {j} » ? Non. C’était plus court, dans la bouche de Sanae.', 'doute']],
  nomIdle: ['Elles attendent un acheteur.', 'Prenez-les. Elles sont déjà à vous, je crois.'],
  shuffle: ['Le jeu des trois gobelets. J’y ai perdu ma première hotte.'],
  misplaced: ['Boutonné de travers.', 'Recommencez par le bas. Comme un manteau.', 'Non. Et chut.'],
  voice: {
    ask: 'Il faut le dire. Tout bas, pour Sanae. Et j’ai peur que ce soit vous qui répondiez.',
    ensemble: ['On le dit en même temps.', 'Ensemble. Et si vous répondez « présent », je m’évanouis. Sans bruit.', 'peur'],
    elle: ['Vous d’abord. Tout bas.', 'Je chuchote depuis deux heures. Je suis en voix.', 'peur'],
    moi: ['Je commence. Vous finirez.', 'Je termine toujours les additions. C’est comme ça que je gagne.', 'ruse'],
  },
  whispered: [['{N}.', 'peur'], ['Votre tête a tourné. Au nom. Votre tête vient de tourner. À vous.', 'peur']],
  said: [['Un peu plus haut. Il faut que ça descende l’escalier.', 'peine'], ['Levez la tête. Dans la lumière. Oh. Le deuxième bouton. Vous avez encore perdu le deuxième bouton.', 'peur'], ['{N}. C’est toi.', 'joie']],
  shouted: ['{N}. C’est toi. Tu as mis le temps.', 'joie'],
  hoarse: ['Trop ! Le marchand de sel a grogné.', 'Vous allez réveiller la facture.'],
  faint: ['Même la pluie n’a pas entendu.', 'Un peu plus. On a droit au couloir.'],

  memory: [['Tu voulais un bouton. Tu n’avais pas un sou. Tu as fouillé dans ta boîte, et tu m’as payée avec ton plus beau caillou.', 'peine'], ['Je l’ai toujours. On me l’a refusé dans onze villes.', 'joie']],
  tea: {
    ask: 'Kozue verse deux fonds de thé froid, sans faire tinter la rouge.',
    replies: [
      ['Prendre la rouge.', 'Oui. Celle-là. Elle est à toi, je te la gardais sans le savoir.', 'joie'],
      ['Demander pour qui est la rouge.', 'Pour {n}. Tu veux que je te le répète soixante fois ?', 'joie'],
      ['Demander : « Pourquoi vous partiez ? »', 'Pour revenir. C’est ma soixante et unième réponse. Je l’ai cherchée dans toutes les foires.', 'peine'],
    ],
  },
  // The chipped cup: for a careful guest, a clumsy one, or one who mixed two lives up.
  third: {
    careful: 'Et l’ébréchée, pour moi. J’ai obtenu un prix.',
    clumsy: 'Et l’ébréchée, pour moi. Vous en avez renversé, des choses. On m’avait habituée à pire. À toi, je veux dire.',
    mixed: 'Et l’ébréchée, pour moi. Tu as laissé mes boutons au milieu de ta chambre. Garde-les. Il t’en manque toujours.',
  },
  farewell: {
    doux: ['Je ne leur dirai rien, à Sanae et Kôsei. C’est à toi. Ça ne se marchande pas.', 'calme'],
    franc: ['La douane, avec des bottes trop grandes. C’était toi. Je ne leur dirai rien. C’est à toi de le dire.', 'joie'],
    tait: ['Tu comptais les marques avec moi. Tu savais déjà lesquelles étaient les tiennes. Je ne dirai rien en bas.', 'peine'],
  },
  end: ['Tiens. Un bouton. Le deuxième. Un caillou, c’était le tarif, et tu as déjà payé. Va dormir. Et ne fais pas grincer la latte.', 'joie'],
}
