// Tout sous l'eau : les textes de la grande épreuve « tempete » quand elle se joue ici, dans ame.gardien.
// Même forme que epreuves/tempete/texte.js, mêmes clés de rôles. Une clé absente garde le texte d'origine.
// L'idée qui tient tout : ce ne sont pas des rafales, c'est la cloche qui respire en grand, par toutes les gouttières.
// À chaque souffle la ville entière pleure en travaillant, sauf le héros. Kôsei compte, et il ne sait pas pourquoi il a peur.

// Rôle d'origine → qui le tient à Ame.
export const roles = {
  kaede: 'ame.kosei', gohachi: 'ame.nagi', hamano: 'ame.kinta', tomeko: 'ame.otama', kanroku: 'ame.hibari', sokabe: 'ame.tetsu', ministre: 'ame.mugi', kyuta: 'ame.bunta',
}
// L'oiseau reste un oiseau : celui d'Otama. Il a appris à parler derrière l'étal.
export const names = { cancan: 'Facture' }

const phases = [
  { id: 'amarres', name: 'Les cordes', goal: 'Resserre les cordes avant que la ville parte sans toi.' },
  { id: 'radeau', name: 'La Rancunière', goal: 'Penche-toi pour diriger la barque, et ramasse tout le monde.' },
  { id: 'voix', name: 'Ceux qui râlent', goal: 'Trouve la bonne voix dans le noir, puis ramène les gens des halles.' },
]

const twist = { crue: ['gohachi', 'L’eau monte plus vite que prévu. Et c’était déjà prévu trop vite.'] }

// ——— 1. Les cordes ———
const amarres = {
  film: [
    ['kaede', 'J’ai compté sous chaque parapluie. Tout le monde est à l’abri, sauf {X}.'],
    ['gohachi', 'Elle, c’est la Rancunière. Elle tire à gauche, elle mord, et on vient de lui mettre une armoire sur le dos. Lui parle pas de l’armoire.'],
    ['kaede', 'On n’ira chercher personne sans elle. Les cordes d’abord. C’est comme un parapluie : si on lâche le manche, il ne reste que le vent.'],
  ],
  mode: 'Colle-toi au poteau et bouge plus : la corde se serre. Quand les tuyaux sifflent, c’est la cloche qui souffle. C’est Hisa qui l’a dit, moi je répète !',
  names: { radeau: 'La Rancunière', etal: 'L’étal d’Otama', baignoire: 'Le grand parapluie', cloche: 'Les parapluies de l’école', armoire: 'La marmite des halles' },
  warn: [
    'Les tuyaux sifflent ! Bouge plus, ou colle-toi à un mur !',
    'Elle inspire ! Fais le poteau !',
    'Ça va souffler ! Fais comme moi, fais la pierre !',
    'Toutes les gouttières en même temps ! Plus un geste !',
    'Respire pas, elle le fait pour tout le monde !',
    'Encore une ! Le dernier qui a couru, il est sur le toit de l’école !',
    'Ça siffle en si bémol ! Hisa dit que c’est mauvais ! Bouge plus !',
  ],
  tumble: [
    ['gohachi', 'Beau vol. T’as pas payé la traversée, mais beau vol.'],
    ['gohachi', 'J’ai dit le poteau. T’as fait la mouette.'],
    ['gohachi', 'Les canards font ça aussi. Eux, ils font exprès.'],
    ['kaede', 'Tu vas te mouiller ! Ah. C’est fait. Alors tu vas attraper froid !'],
    ['kaede', 'Les pieds écartés ! Et le menton rentré ! Pardon. Je ne sais pas pourquoi je crie.'],
    ['ame.daigen', 'Je te tiens ! Pardon. Je te repose. Doucement. Comme un bol.'],
  ],
  braced: [
    ['gohachi', 'Pas un pas de côté ! Et même pas les yeux mouillés. C’est vexant.'],
    ['gohachi', 'Moi, je pleure pas. C’est la barque qui m’éclabousse. De l’intérieur.'],
    ['kaede', 'Bien. Le dos au mur, le menton rentré. Qui t’a appris ça ?'],
    ['ame.daigen', 'Tu tiens mieux que moi, et moi, je pèse une armoire.'],
  ],
  knot: [
    ['gohachi', 'Ça, c’est un nœud. Le vieux passeur aurait craché par terre. C’était son compliment.'],
    ['kaede', 'C’est un nœud de parapluie, ça. On ne l’apprend qu’à la maison. Enfin, à la mienne.'],
    ['gohachi', 'Serré ! Elle grogne. Si elle grogne, c’est bon.'],
    ['ame.daigen', 'C’est du beau travail. Moi, on ne me laisse plus faire. Je casse les poteaux.'],
    ['gohachi', 'Au suivant ! Y en a toujours un qui fait la tête.'],
  ],
  double: [
    ['gohachi', 'Un double ! Celle-là, faudra la couper le jour de mon enterrement.'],
    ['kaede', 'Un double. Je fais pareil. Sanae dit que c’est de l’inquiétude. Moi, je dis que c’est de la ficelle.'],
    ['gohachi', 'Double nœud. Tu fais confiance à personne, ça me plaît.'],
  ],
  alarm: {
    radeau: 'La Rancunière ! Elle part sans moi ! Elle en rêve depuis des années !',
    etal: 'L’étal d’Otama se sauve ! Si on le perd, elle nous le facture !',
    baignoire: 'Le grand parapluie ! Y a une dame dedans, elle tricote, elle a rien vu !',
    cloche: 'Les parapluies de l’école ! Écoute, ils sonnent tous ! On dirait la récré !',
    armoire: 'La marmite de Daigen ! Y a la soupe de demain dedans !',
  },
  gone: {
    etal: 'Adieu, l’étal. Quatre cents mouchoirs à la mer. Elle va pouvoir se moucher, la mer.',
    baignoire: 'Le grand parapluie est parti ! La dame avait sauté avant. Avec sa laine. Respect.',
    cloche: 'Les parapluies s’envolent en rang, par taille. Même là, Hibari serait contente.',
    armoire: 'La marmite a chaviré. C’est officiel : toute la ville est une soupe.',
  },
  hamano: {
    come: [
      'Pardon. C’est pour la corde. Juste la corde. Je vous laisse le nœud.',
      'Encore moi. Pardon. Tetsu m’a dit de me rendre utile. Je crois que j’ai mal compris.',
    ],
    alert: 'Kinta défait une corde ! Il s’excuse, mais il la défait ! Arrête-le !',
    caught: 'Pardon. Je croyais qu’elle n’était à personne. Elle est à tout le monde. C’est pire.',
    turned: 'Et si je la tenais ? Juste la tenir. Sans partir avec. Je n’ai jamais essayé.',
    holds: [
      'Ça tire ! Ça tire, et je reste ! Vous me voyez ? Je reste !',
      'Pardon, la corde. C’est moi qui te serre trop.',
      'Ma tante ne va jamais me croire. Tenir quelque chose, et le rendre !',
    ],
    took: 'Je l’ai. Pardon. Il n’y a plus rien au bout. C’est tout moi, ça.',
  },
  last: {
    call: ['kaede', 'Tout le quai tient une corde. Il reste la barque, et c’est la plus lourde. Je préférerais que ce soit… Non. Vas-y. Tu peux.'],
    three: 'Elle prend une grande inspiration ! Trois coups ! Au poteau, et lâche rien !',
    hold: [
      'Tiens bon ! Moi, je tiens l’armoire, et elle m’aide pas !',
      'La corde chante ! C’est quelle note ? Je m’en fiche ! Tiens !',
      'Regarde pas l’eau ! Regarde-moi ! Non, regarde la corde !',
      'Daigen pleure, Kôsei pleure, l’armoire suinte ! Y a que toi de sec ! Tiens !',
    ],
    // Dans l'ordre où ils arrivent : une armoire, une porte, un parapluie.
    thrown: ['Une armoire ! Pas la nôtre ! Décale-toi !', 'Une porte ! Fermée à clé, en plus ! Décale-toi !', 'Un parapluie, et personne dessous ! Bouge !'],
    hit: ['Fallait bouger ! Un meuble, ça freine pas !', 'Tu l’as arrêté avec le front. Maintenant, tu connais le modèle.'],
  },
  end: [
    ['gohachi', 'Ça a tenu ! Tes nœuds ont tenu ! Je retire ce que j’ai pensé !'],
    ['gohachi', 'Par contre, le poteau a lâché. Avec son morceau de quai. Avec nous.'],
    ['kaede', 'Alors ramasse tout ce qui appelle ! Je t’attends au bout de la rue ! Et… attention à la tête !'],
  ],
  failed: {
    ropes: [
      'Trop de cordes ont lâché. La rue déménage, un meuble à la fois.',
      'Plus rien n’est attaché. Otama poursuit ses mouchoirs avec une épuisette.',
      'Nagi compte sur ses doigts ce qui reste. Elle remet la main dans sa poche.',
    ],
    raft: [
      'La Rancunière est partie sans personne, l’armoire à la barre. Elle a l’air soulagée.',
      'La barque prend le large. Daigen nage derrière, en demandant pardon à l’armoire.',
    ],
  },
  text: {
    free: 'Cours à la corde la plus menacée', tie: 'Ne bouge plus : la corde se serre', twice: 'Encore un peu : double nœud', done: 'Double nœud. Aux autres !',
    warn: 'La cloche souffle ! Immobile, ou contre un mur', warnSand: 'La cloche souffle ! Contre un mur ou à un poteau', blow: 'Ne bouge pas !', back: 'Le souffle revient dans l’autre sens !',
    thief: 'Kinta défait une corde : va le voir de près', last: 'Tiens la corde de la barque sans bouger', dodge: 'Fais deux pas de côté !',
  },
}

// ——— 2. La Rancunière ———
const radeau = {
  film: [
    ['gohachi', 'La rame, c’est décoratif. Pour tourner, on se penche. Le vieux passeur m’a appris ça en deux mots et un coup de pied.'],
    ['kaede', 'Quatre personnes attendent sur des caisses. Après, il me manquera encore {X}. Va vite. Mais doucement. Vite, mais doucement.'],
    ['gohachi', 'Moi, je reste au milieu, contre l’armoire. C’est pas que j’ai peur. C’est elle.'],
  ],
  mode: 'À droite du pont pour aller à droite, devant pour filer, derrière pour freiner ! Et si tu tombes, tu te débrouilles. Moi, je plonge pas !',
  call: {
    tomeko: ['Ohé ! Une place assise, côté sec ! Je paie en mouchoirs !', 'Par ici ! Et ne mouille pas la marchandise ! Enfin, pas plus !'],
    kanroku: ['Je suis très calme ! Je suis sur une caisse, et je suis très calme !', 'Exercice ! Une institutrice, une caisse, beaucoup d’eau ! Combien de temps ?'],
    sokabe: ['Halte ! Embarcation sans feux ! Approchez, je vous prête les miens !', 'Contrôle ! Arrêtez-vous exactement ici ! Un peu plus ici !'],
    ministre: ['Moi en dernier, j’ai parié ! Bon, ça y est, c’est la fin ! Venez !', 'Je te vois ! Et toi, tu me vois ? Alors pourquoi tu viens pas ?'],
  },
  board: {
    tomeko: 'Je m’assois à gauche, avec mon stock. Sec, il pèse trente livres. Mouillé, j’aime mieux ne pas savoir.',
    kanroku: 'Merci. Je vais juste tenir ta manche. Comme ça. À deux mains. Je suis très calme.',
    sokabe: 'Article 36 : la charge se répartit. Vous allez à droite, je vais à gauche. La seconde lanterne reste neutre.',
    ministre: 'J’ai gagné, je suis la dernière ! Qui me doit une bille ? Tout le monde !',
  },
  rule: {
    tomeko: ['gohachi', 'Ça penche à gauche ! Reste un peu à droite, sinon on finit dans le salon de quelqu’un !'],
    kanroku: ['gohachi', 'Elle te lâche plus ! Chaque pas compte double, et le sien arrive en retard ! Une maîtresse !'],
    sokabe: ['gohachi', 'Il fait contrepoids ! Même trempé, il nous contrôle ! Penche-toi plus fort que lui !'],
    ministre: ['tomeko', 'Attention, elle parie. Et quand elle parie, elle court du côté où elle a parié. Je ne rembourse rien.'],
  },
  ruleAlone: ['gohachi', 'Quand elle parie, elle change de bord en courant ! Écoute-la, et penche de l’autre côté !'],
  missed: {
    tomeko: 'C’était moi, la cliente ! Je t’attends à la prochaine caisse, et je te compte le trajet !',
    kanroku: 'Ce n’est pas grave ! Je suis très calme ! Reviens ! Reviens tout de suite !',
    sokabe: 'Refus d’arrêt ! Je vous rattrape à la nage, et je verbalise en arrivant !',
    ministre: 'Tu m’as ratée ! J’avais parié que oui ! Une bille !',
  },
  lost: ['kaede', 'Sanae s’en occupe ! Elle repêche les gens au manche de parapluie ! Toi, continue, et regarde devant !'],
  hit: {
    gohachi: [
      'Je t’avais dit qu’elle mordait ! Mais d’habitude, elle choisit !',
      'Une planche en moins ! C’était ma préférée !',
      'Ça, ça se contourne ! C’est la base du métier ! C’est tout le métier !',
      'Refais ça, et je donne la rame à l’armoire !',
    ],
    tomeko: ['Deux ryôs de casse ! Non, trois, j’ai avalé de l’eau !', 'À mon âge, on ne me secoue pas sans devis.', 'Mes ourlets ! On voit bien que ce n’est pas toi qui les couds !'],
    kanroku: ['Je suis… C’était quoi ? Non. Je corrigerai plus tard.', 'On inspire quatre. On souffle quatre. On s’agrippe quatre.', 'C’est faux ! C’est à refaire ! Non ! Surtout pas !'],
    sokabe: ['Refus de priorité ! Il flottait à droite !', 'Je constate un choc. Je le constate surtout dans les genoux.', 'Je n’ai pas d’article pour ça. Je n’ai pas d’article !'],
  },
  dodge: {
    gohachi: ['À un doigt près ! J’ai recompté, je les ai tous !', 'Pas touché ! Je l’ai dit avant toi, ça me fait un point !'],
    tomeko: ['Bien joué. Je retire un ryô de la note. Un seul.', 'Quelqu’un conduisait comme ça, dans la famille. Je ne sais plus qui. Regarde devant.'],
    kanroku: ['Exact ! Dix sur dix ! Ne recommence pas, j’avais les yeux fermés !', 'C’est bien. C’est très bien. Je cherche mon pouls, il était là tout à l’heure.'],
    sokabe: ['Écart conforme. J’ai eu peur, mais d’une façon conforme.', 'Distance réglementaire : une lanterne. Vous y étiez. La seconde confirme.'],
  },
  sheet: [
    'Mouchoirs en travers ! Saute ! Nous, on se baisse !',
    'Une corde à mouchoirs ! Qui fait sécher ça un jour pareil ? Saute !',
    'Encore du linge ! Saute par-dessus, et te mouche pas dedans !',
  ],
  over: [
    ['gohachi', 'Par-dessus tout le chagrin de la rue ! Joli !'],
    ['gohachi', 'T’as même pas froissé un ourlet !'],
    ['gohachi', 'Ça, c’était un saut. Je dirai que c’est moi.'],
  ],
  under: [
    ['gohachi', 'T’as un mouchoir sur les yeux ! C’est bien la première fois que ça t’arrive !'],
    ['gohachi', 'Enlève ça ! On dirait le fantôme de la blanchisserie !'],
    ['gohachi', 'C’est un mouchoir, pas une voile ! On dirige plus rien !'],
  ],
  scrape: [
    ['gohachi', 'Le mur ! Le mur, c’est le truc qui bouge pas !'],
    ['gohachi', 'On vient d’arracher une gouttière. Kinta va être jaloux.'],
    ['gohachi', 'Frotte pas ! Elle adore ça, après elle en redemande !'],
  ],
  bath: [
    ['gohachi', 'Quelqu’un à l’eau ! C’est toi ! Remonte ! Moi, je… je garde la barque !'],
    ['gohachi', 'L’eau, c’est dessous ! Nous, on passe dessus ! C’est pour ça qu’on dit « passeuse » !'],
    ['ame.daigen', 'Je te pousse ! Voilà ! Et pendant que tu es là : les bols, ça va ?'],
  ],
  climb: ['On remonte une rue. En barque. Si quelqu’un demande, c’est normal.', 'Elle grimpe ! L’eau grimpe ! Je vais lui en dire deux mots, moi, à ce réservoir !'],
  fast: 'Tout devant, on vole ! C’est sûrement interdit ! Continue !',
  slow: 'Tout derrière, on traîne ! Daigen nous double ! Et il dit pardon !',
  creak: 'Elle craque ! Encore un choc, et c’est l’armoire qui nous porte !',
  wave: {
    kaede: 'Derrière toi ! Non, ne regarde pas derrière toi ! Tout le monde à l’arrière !',
    order: 'C’est la cloche, elle a soupiré ! Tout le poids à l’arrière ! Si on pique du nez, on laboure la rue !',
    tomeko: 'Moi, je reste assise. La vague prendra rendez-vous.',
    ride: [
      ['gohachi', 'On va plus vite que l’eau ! J’avais jamais battu l’eau ! J’ai gagné !'],
      ['kanroku', 'Je ne suis pas calme ! Je ne suis pas calme du tout ! Encore !'],
      ['sokabe', 'Excès de vitesse ! Je me dresse un procès-verbal ! Avec joie !'],
    ],
    dip: ['Elle boit par le nez ! Recule ! Recule !', 'Le nez sous l’eau ! Recule, ou on visite les caves !'],
    after: ['gohachi', 'On est vivants ? Que quelqu’un compte. Pas Daigen.'],
    clean: ['kaede', 'Tu ramais à l’envers ! Une vague entière, à l’envers ! Vous avez vu ça ? Vous avez vu, tous ?'],
    count: ['sokabe', 'Je constate : une vague, un excès de vitesse, zéro absent. J’ai relu trois fois le zéro.'],
  },
  goat: ['Nouveau pari ! Elle change de bord !', 'Mugi a changé d’avis ! Accrochez-vous !', 'Elle court ! Penche de l’autre côté !'],
  // En plus, si l'épreuve le permet : ce que Mugi crie elle-même en changeant de côté.
  paris: ['Je parie qu’on cogne de ce côté !', 'Une bille qu’il y a un poisson, là !', 'Je parie que d’ici, on voit l’école !', 'Deux billes que Tetsu tombe !', 'Je parie que ça penche ! Tu vois ? J’ai gagné !'],
  end: [
    ['gohachi', 'Terre ! Moi d’abord ! Non, l’armoire d’abord ! Sinon, il va pleurer !'],
    ['kaede', 'Quatre sur quatre. Et tu ramais à l’envers. Tout du long. Je n’ai rien vu d’aussi beau depuis… Je ne sais pas. Longtemps.', 'Sanae a repêché les autres. Tu ramais à l’envers, aussi. Assieds-toi. Ne dis rien, assieds-toi.'],
  ],
  failed: {
    hull: [
      'La Rancunière rend l’âme en mordant un mur. L’armoire flotte très bien sans elle.',
      'La barque s’ouvre en deux. Nagi serre l’armoire dans ses bras. Elle dira que c’était l’inverse.',
      'Naufrage. Daigen ramène tout le monde sur son dos, en s’excusant pour le confort.',
    ],
    empty: [
      'La barque arrive presque vide. Kôsei regarde derrière toi, sans rien dire. Il déplie un parapluie de plus.',
      'Kôsei compte les passagers. Il recommence, au cas où ce serait lui qui se trompe.',
    ],
  },
  text: {
    go: 'Marche sur le pont : la barque va où tu te penches', pick: 'Passe tout près : {W}', back: 'À l’arrière, vite !', ride: 'Reste à l’arrière', jump: 'Saute !', blind: 'Un mouchoir sur les yeux : ça répond mal', dodge: 'Obstacle : écarte-toi',
  },
  wait: { tomeko: 'Otama et son stock', kanroku: 'Hibari, très calme', sokabe: 'Tetsu et ses deux lanternes', ministre: 'Mugi, la dernière', end: 'Kôsei' },
}

// ——— 3. Ceux qui râlent ———
const voix = {
  film: [
    ['kaede', 'Les lampes s’éteignent, une par une. Il me manque toujours {X}. On n’y voit plus rien, alors écoute.'],
    ['kaede', 'Aux halles, ils râlent même quand tout va bien. Si on te parle gentiment, ce n’est pas eux. Si on te vend quelque chose, encore moins.'],
    ['kaede', 'Et… J’ai eu peur pour toi, tout à l’heure. C’est idiot, on se connaît depuis trois soupes. Ne le répète pas.'],
  ],
  mode: ['kaede', 'Arrête-toi pour écouter. Et quand les tuyaux sifflent, tu attrapes un poteau. À deux mains. Promis ?'],
  calls: [
    'Prenez votre temps ! La soupe est déjà froide, de toute façon !',
    'C’est par ici ! Non, ici ! Il vous en faut combien, des « ici » ?',
    'On ne crie pas au secours ! On fait une pause ! Nuance !',
    'Quelqu’un vient, ou on met la table pour nous ?',
    'Vous marchez fort, pour quelqu’un qui n’arrive pas !',
    'Cinq minutes, il avait dit, Daigen ! C’était à midi !',
    'Et l’éclairage ? C’est au menu, l’éclairage ?',
    'On entend vos pieds ! Ils hésitent ! Parlez-leur !',
    'Ne répondez pas « j’arrive » ! Arrivez !',
    'On ne pleure pas ! On épluche des oignons ! Depuis dix ans !',
    'Dites à Daigen qu’on est trois ! Trois ! Qu’il n’en cherche pas d’autres !',
  ],
  bird: ['Bonjour ! Un mouchoir ? Trois ryôs !', 'Merci, au revoir ! Trois ryôs !', 'Quelle belle averse ! Deux pour sept !', 'Par ici, par ici ! On regarde, on ne touche pas !', 'Très bon choix, madame ! Très bon choix, monsieur !'],
  // L'oiseau apprend à râler, mais il ne peut pas s'empêcher de vendre à la fin.
  mimic: [
    'Cinq minutes, il avait dit, Daigen ! C’était à midi ! Trois ryôs !',
    'Quelqu’un vient, ou on met la table pour nous ? Merci, au revoir !',
    'On ne crie pas au secours ! On fait une pause ! Deux pour sept !',
    'Et l’éclairage ? C’est au menu, l’éclairage ? Très bon choix, madame !',
    'Vous marchez fort, pour quelqu’un qui n’arrive pas ! On regarde, on ne touche pas !',
  ],
  learnt: ['kaede', 'C’est l’oiseau d’Otama. Il apprend vite, il râle, maintenant. Écoute jusqu’au bout : à la fin, il fait toujours payer.'],
  barrel: ['Un bain ? Mais j’y suis déjà !', 'Qui a dit samedi ? C’est complet, samedi !', 'Moins fort, la pluie ! J’écoute !', 'Une truite ? Où ça, une truite ?'],
  scraps: ['… ar ici !…', '… pause !… nuance…', '… trois ry…', '… cinq minu… midi…', '… oignons… dix ans…', '… une tru…'],
  names: { truth: 'La voix qui râle', bird: 'La voix qui vend', barrel: 'La voix qui répond à côté', none: 'Une voix', home: 'Vers les lanternes' },
  late: [
    'L’eau est à la ceinture ! On a mis la soupe sur la tête du plus grand ! Il dit rien, il goûte !',
    'L’eau est au menton ! On va bientôt râler avec des bulles, et vous n’y comprendrez plus rien !',
  ],
  drift: {
    go: 'Ah, quand même ! Attendez, on descend… Non. On part.',
    on: 'On ne se sauve pas ! C’est le toit ! Il n’a jamais été très attaché !',
    again: 'Il recommence ! Retenez-le ! C’est le toit de la cantine, il est à tout le monde !',
    along: ['Courez ! La soupe déborde !', 'À droite ! Notre droite ! Ça tourne, alors ça change !', 'Sautez ! En l’air, c’est moins profond !', 'Vous avez vu ? On double l’école !'],
    missed: 'Raté ! On vous garde une part, mais dépêchez-vous !',
    there: 'On a déménagé ! Vue sur l’eau, eau courante ! Très courante !',
  },
  foundBird: [
    ['cancan', 'Bonjour ! Un mouchoir ? Trois ryôs !'],
    ['hero', 'Un oiseau. J’ai traversé une crue pour un oiseau.'],
    ['cancan', 'Un oiseau, trois ryôs ! Merci, au revoir !'],
  ],
  birdHelps: 'Cinq minutes ! C’était à midi ! Par là ! Par là ! C’est gratuit !',
  foundBarrel: [
    ['kyuta', 'Occupé !'],
    ['hero', 'Bunta ! La ville est sous l’eau !'],
    ['kyuta', 'Sous le seau ? Quel seau ? C’est un tonneau !'],
    ['kyuta', 'Ceux des halles ? Par là-bas. Ceux-là, je les entends très bien. Dix ans que je fais semblant que non.'],
  ],
  warn: ['Les tuyaux sifflent ! Un poteau ! Prenez celui que vous voulez, ils se valent !', 'Ça souffle ! Accrochez-vous ! Nous, on s’accroche à la porte-parole !', 'Au poteau ! Le truc droit ! Là où vous n’êtes pas !'],
  warnBird: ['Au poteau ! Au poteau ! Offre limitée !', 'Ça souffle ! On ferme ! On ferme !'],
  swept: ['C’était vous, ça ? On a cru à un drap.', 'Par ici, on a dit ! Pas par-dessus !', 'Très joli. Maintenant, la même chose, mais vers nous.'],
  sweptBird: ['Merci, au revoir !', 'Bon voyage ! Ni repris, ni échangé !'],
  held: ['Voilà. Un poteau, deux bras. Vous voyez, quand vous voulez.', 'Bien tenu. On a voté : c’est bien tenu.'],
  found: {
    groupe: [
      'Ah. Une personne. Pour trois. Et les mains vides.',
      'On a voté : partir, ou finir la soupe. Deux voix contre une. La une, c’est moi. Du coup, je suis porte-parole.',
      'Pour l’instant, vous avez droit à un demi-bol. Ça peut descendre.',
    ],
  },
  hero: 'On rentre. Kôsei compte.',
  follow: [
    'Ce n’est pas la rue qu’on aurait prise.',
    'À gauche, il y avait un escalier. Avec une rampe. Tant pis.',
    'Vous courez toujours comme ça, ou c’est quand il y a du monde ?',
    'De l’eau dans la botte gauche. On a voté : on la garde.',
    'Le sol s’en va. C’est compris dans le trajet ?',
    'La maison qu’on vient de passer n’y est plus. On dit ça comme ça.',
    'Deux cuillères de plus, pour l’effort.',
    'Vous ne pleurez pas, vous. Nous, on n’arrête pas. C’est les oignons.',
    'Daigen sort soixante bols, et on est dix-neuf. On n’a jamais osé lui dire qu’on aimait bien les voir.',
    'On a déjà couru comme ça, une nuit. Tous ensemble. Vers quoi, ça, on ne sait plus.',
  ],
  far: ['Allez-y ! On vous écrira !', 'Ohé ! Vous avez oublié quelque chose ! Nous !', 'Le sauvetage, c’est derrière vous ! C’est nous, le sauvetage !'],
  hole: ['Le seul trou de la rue, et il est pour vous.', 'On enlève une cuillère. Pas pour le trou, pour le cri.', 'Trouvé avec le pied. C’est une méthode.'],
  dodged: ['Tiens, vous avez bougé. Une cuillère de plus.', 'Bien vu. Nous, on aurait voté avant.', 'Cette rue vous en veut. Vous lui avez livré une facture ?'],
  cling: ['On s’accroche à vous. Tous les trois. Il lui reste une manche, à votre manteau ?', 'Ne bougez pas. De nous quatre, c’est vous, le poteau.'],
  gate: [
    ['X', 'Le portique des halles. Daigen se cognait dedans tous les matins.'],
    ['hero', 'On ne l’a même pas touché !'],
    ['X', 'Lui, si. Trois mille fois. C’est le portique qui a cédé. On contourne, par la rue qu’on disait.'],
  ],
  hat: {
    lost: 'Mon chapeau ! Ne bougez pas ! Enfin si, venez !',
    found: 'Ce n’est pas le mien. C’est celui de Tetsu. Même tout seul, il flotte droit.',
    keep: 'Je le garde. Si l’eau monte encore, on saura jusqu’où.',
    wait: ['Venez voir ! Il flotte au garde-à-vous !', 'On ne repart pas sans lui ! On a voté !'],
  },
  // Dix ans plus tôt, trois sacs attendaient près d'une porte. Kôsei ne sait pas d'où ça lui vient. La quête suivante le dira.
  wave: {
    kaede: 'Cours ! Laisse les sacs ! Laisse tout, et cours !',
    lost: 'Quels sacs ? Personne n’a de… Ah. Elle est pour nous, celle-là.',
    near: ['Plus vite ! On retire ce qu’on a dit sur vos pieds !', 'Elle nous mouille les talons ! Sans même s’annoncer !'],
  },
  chain: [
    ['gohachi', 'Suivez les lanternes ! Qui arrive en premier a gagné ! C’est moi, j’y suis !'],
    ['tomeko', 'Prends ma main ! Elle est gratuite ! Dépêche-toi, ça ne durera pas !'],
    ['hamano', 'Pardon ! Je vous tiens ! Je ne vous prends rien, je vous tiens !'],
    ['kanroku', 'Exercice ! Dix pas, une porte, et tout le monde derrière ! La réponse est oui !'],
  ],
  end: {
    count: 'Trois des halles. Les petits. La dame, avec son tricot. Tout le monde y est. Et j’ai quelqu’un en trop.',
    you: 'Ah. Non. C’est toi. J’avais commencé par toi. Je ne sais pas pourquoi, j’ai commencé par toi.',
    bird: 'J’ai eu peur pour toi ! C’est idiot ! Ne le répète pas ! Trois ryôs !',
    last: 'Trois ryôs. C’est donné.',
  },
  failed: {
    breath: [
      'Le souffle te dépose devant Kôsei. Il te recoiffe du plat de la main. Puis il regarde sa main, l’air surpris.',
      'Plus de souffle. La cloche, elle, en a gardé.',
      'Tu as fait le tour du quartier par les airs. L’oiseau t’a compté le trajet.',
    ],
    time: [
      'Trop tard : on les entend partir à la nage, la soupe à bout de bras.',
      'L’eau a gagné. Une voix s’éloigne en répétant qu’elle l’avait bien dit.',
    ],
    wave: [
      'La vague vous ramasse, et repasse avec vous par toutes les rues déjà faites. Elle n’a pas voté.',
      'Vous voilà au point de départ, en plus propre. Quelqu’un propose de revoter.',
    ],
  },
  text: {
    listen: 'Arrête-toi pour écouter', chase: 'Rattrape le toit ! En sautant, tu vas plus vite', hear: '{V} : {way}, {far}', warn: 'Les tuyaux sifflent ! Tiens un poteau, ou colle-toi à un mur', blow: 'Ne lâche pas !',
    lead: 'Ne sème personne : {X}', wait: 'Trop loin ! Reviens en arrière', crack: 'Le sol rougit : écarte-toi', hat: 'Va le chercher par la manche', wave: 'La vague arrive : cours, mais pas sans {X}', chain: 'Vers les lanternes !', breath: 'Souffle : {n}',
  },
}

// Aux halles, on ne note pas sur dix. On sert.
function verdict(n) {
  if (n >= 9) return 'Un bol plein. À ras bord. Attention, c’est brûlant. C’est de l’estime.'
  if (n >= 8) return 'Un bol, moins une cuillère. La cuillère, c’est pour les commentaires. Les nôtres, d’accord, mais quand même.'
  if (n >= 6) return 'Un bol, sans les navets. Les navets, ça se mérite.'
  if (n >= 4) return 'Un demi-bol. L’autre moitié, on l’a bue en route. C’était de l’eau.'
  return 'Le bol, oui. Pour la soupe, on va revoter.'
}

export const texts = { phases, twist, amarres, radeau, voix, verdict }
