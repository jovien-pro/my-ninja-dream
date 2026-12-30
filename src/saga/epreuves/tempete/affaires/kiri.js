// The great tide of Kiri. In this port polite people say who they are at every
// corner, and which side they take. Tamae has taken down all the lanterns of the
// town to light the pass; down in the streets, nobody finds their door any more.
//
// Told so that both ends of the quest hold: Tamae said she would not leave the
// ramp, and will say she never did. She has reached thirty-one, not forty.
export const props = 'kiri'
export const crew = ['nao', 'kiri.compas', 'kiri.cuisine', 'kiri.mousse']
export const roles = {
  kaede: 'kiri.tamae', gohachi: 'kiri.ichibei', hamano: 'kiri.kansuke', tomeko: 'kiri.oshima', kanroku: 'kiri.orin', sokabe: 'kiri.tasuke', ministre: 'kiri.osen', kyuta: 'kiri.nihei',
}
const compas = 'kiri.compas', cuisine = 'kiri.cuisine', mousse = 'kiri.mousse'

const names = {
  kaede: 'Tamae', gohachi: 'Ichibei', hamano: 'Kansuke', tomeko: 'Oshima', kanroku: 'Orin', sokabe: 'Tasuké', ministre: 'Osen', kyuta: 'Nihei',
  // A gull. That is its name, and half of the town has been caught by it.
  cancan: 'Personne', porteparole: 'Nao',
}

const phases = [
  { id: 'amarres', name: 'Cinq cordes', goal: 'Attache le quai avant que le vent ne le jette sur le navire.' },
  { id: 'radeau', name: 'Après toi', goal: 'Penche-toi pour diriger la barque et ramasse ceux qui ne trouvent plus leur porte.' },
  { id: 'voix', name: 'Une réclamation', goal: 'Suis les voix qui se plaignent. Méfie-toi de la plus polie.' },
]

const twist = {
  brume: ['kaede', 'On appelle ça la purée. En marchant, tu n’entendras que tes pieds. Arrête-toi, et laisse les gens s’annoncer.'],
}

// ——— 1. The quay ———
const amarres = {
  film: [
    ['kaede', 'Ici Tamae, et… Oui, j’avais dit que je compterais de là-haut. De là-haut, on ne voit que de la purée.'],
    ['gohachi', 'Ichibei, batelier, l’aîné. J’ai l’épaule démise, alors je conseille. Et cette barque sans nom, moi, je l’appelle la Discrète.'],
    ['kaede', 'Leur navire tourne dans la passe. Tout ce que le vent arrache à ce quai lui arrivera dessus. On attache d’abord.'],
  ],
  mode: 'Mets-toi devant un poteau et ne bouge plus : la corde se serre. Nihei te dirait de tirer. Tais-toi, Nihei !',
  names: { radeau: 'La Discrète', etal: 'L’étal de Mankichi', baignoire: 'Le vivier d’Oshima', cloche: 'La corne d’Osen', armoire: 'Les bottes de Tasuké' },
  warn: [
    'Rafale ! Elle ne s’annonce jamais, celle-là ! Ne bouge plus !',
    'Ça siffle ! Ici, quand ça siffle, on s’arrête au milieu du pas !',
    'En voilà une autre ! Un mur, un poteau, n’importe quoi qui paie un loyer !',
    'Elle passe à gauche ! À droite ! Elle ne sait pas non plus ! Ne bouge plus !',
    'Rafale ! Fais comme mon frère quand on débarrasse la table : plus un geste !',
    'Celle-là vient du large ! Laisse-la passer, c’est plus poli !',
    'Encore ! Les deux pieds par terre, et on ne salue pas !',
  ],
  tumble: [
    ['gohachi', 'Tu as pris le coin sans t’annoncer. Voilà ce que ça donne.'],
    ['gohachi', 'Nihei aurait dit : « Je l’avais bien dit. » Il n’avait rien dit du tout !'],
    ['kaede', 'Une rafale, on la laisse passer. « Après vous. » Et on ne bouge plus.'],
    ['gohachi', 'Belle traversée ! Et sans barque !'],
    ['kaede', 'Debout. Je n’ai rien vu, et je le répéterai à tout le monde.'],
    ['gohachi', 'Pour voler dans le port, il faut un papier ! Demande au capitaine !'],
  ],
  braced: [
    ['gohachi', 'Elle est passée. On ne s’est pas salués. Tant mieux.'],
    ['kaede', 'Bien. Elle cherchait quelqu’un de pressé.'],
    ['kaede', 'Voilà. Comme quand tu tiens l’escabeau : tu ne bouges pas, et personne ne tombe.'],
    ['gohachi', 'Pas un cheveu ! Nihei, lui, bougeait toujours. Regarde où il en est ! Moi, je ne regarde pas.'],
  ],
  knot: [
    ['gohachi', 'Très laid, très solide. Un nœud de famille.'],
    ['gohachi', 'Deux tours, une boucle, et on tape dessus. Nihei oublie toujours de taper.'],
    ['kaede', 'Bien serré. La lanterne du poteau penche. Laisse-la, on la reconnaît mieux comme ça.'],
    ['gohachi', 'Bon. Je n’ai rien à redire, et ça m’agace.'],
    ['gohachi', 'Serré ! Au suivant. Dis-lui que tu arrives, il est de Kiri.'],
  ],
  double: [
    ['gohachi', 'Un double ! Un pour le vent, un pour Nihei !'],
    ['gohachi', 'Celui-là, pour le défaire, il faudra une scie. On en a une dans la famille.'],
    ['kaede', 'Deux nœuds. J’ai connu des mariages moins attachés.'],
  ],
  alarm: {
    radeau: 'La Discrète s’en va ! Elle n’a prévenu personne !',
    etal: 'L’étal de Mankichi lève un pied ! Rattrape-le, le crabe est encore dessus !',
    baignoire: 'Le vivier d’Oshima prend le large ! Les anguilles n’attendaient que ça !',
    cloche: 'La corne d’Osen tire sur sa corde ! Et elle s’annonce toute seule !',
    armoire: 'Les bottes de Tasuké s’en vont ! Sans personne dedans !',
  },
  gone: {
    etal: 'L’étal est parti. Je lui ai dit « après toi ». J’aurais dû me taire.',
    baignoire: 'Le vivier est à l’eau. Onze anguilles rentrent chez elles.',
    cloche: 'La corne a annoncé qu’elle passait à droite. Elle est passée à gauche.',
    armoire: 'Les bottes descendent la rue. Au pas. C’est assez beau, en fait.',
  },
  hamano: {
    come: ['Bonsoir. J’ai un ordre du bureau du port. C’est écrit : « détachez ». Je crois.', 'C’est encore moi. J’ai relu l’ordre. J’ai relu vite.'],
    alert: 'Kansuke défait une amarre ! Va le voir, il obéit à un papier !',
    caught: 'Ce n’est pas « détachez » ? Il a beaucoup plu sur ce mot-là. Il fait doux, non, pour la saison ?',
    turned: 'Donne-moi la corde. Une corde, au moins, on comprend tout de suite ce qu’elle veut.',
    holds: ['Je tiens ! C’est le meilleur ordre que j’aie jamais reçu !', 'Elle tire à droite ! Je tire à gauche ! On s’entend bien !', 'On ne passe pas ! Je parle au vent !'],
    took: 'Voilà, c’est détaché. Pourquoi est-ce que tout s’en va ?',
  },
  last: {
    call: ['kaede', 'J’ai trouvé du monde pour les autres cordes. Ils se disaient tous « après vous », j’ai dû trancher. La Discrète est à toi.'],
    three: 'Trois grosses arrivent ! Et aucune ne veut laisser passer l’autre ! Au poteau !',
    hold: ['Tiens bon ! Moi, je tirerais bien, mais j’ai un bras qui n’est pas d’accord !', 'La corde chante ! Faux, comme Nihei !', 'Encore une ! La plus mal élevée des trois !', 'Ne lâche pas ! Si elle part, je devrai dire où est la mienne !'],
    thrown: ['Une armoire ! Elle ne cédera pas le passage ! Décale-toi !', 'Une porte ! À cette heure-ci ! Décale-toi !', 'Un parasol ! Qui a acheté un parasol, à Kiri ? Bouge !'],
    hit: ['On se décale, quand un meuble passe ! C’est lui qui a la priorité !', 'Tu ne lui avais pas dit de quel côté tu passais !'],
  },
  end: [
    ['gohachi', 'Elle a tenu ! Tais-toi, Nihei, elle a tenu !'],
    ['gohachi', 'C’est le quai qui lâche. Je n’avais pas pensé à attacher le quai.'],
    ['kaede', 'Le navire a touché. Il tient, mais une lame lui a pris le rouf, et quatre personnes avec. Reste dans la barque.'],
  ],
  failed: {
    ropes: ['Deux amarres envolées. Le marché de Kiri file vers le navire, l’étal en tête.', 'Le quai s’est vidé en bon ordre. Chaque meuble a laissé passer l’autre.', 'Le vent a pris la moitié du quai. Tamae recompte depuis le début.'],
    raft: ['La Discrète est partie sans un mot. C’est bien son genre.', 'La barque file sans personne. Ichibei crie à son frère que c’est sa faute.'],
  },
  text: { thief: 'Kansuke défait une corde : va le voir de près', last: 'Tiens la corde de la Discrète sans bouger' },
}

// ——— 2. The boat ———
const radeau = {
  film: [
    ['gohachi', 'La Discrète va du côté où on se penche. Elle ne te le dira pas, alors je te le dis.'],
    ['kaede', 'Quatre personnes ne trouvent plus leur porte. J’ai décroché toutes les lanternes. C’est ma faute, alors c’est à toi de ramer.'],
    ['gohachi', 'Moi, je m’assois au milieu, avec mon épaule. Si quelque chose flotte devant nous, on lui dit : après toi.'],
  ],
  mode: 'À droite du pont pour aller à droite, devant pour aller vite ! Nihei fait l’inverse, c’est pour ça qu’il tourne en rond !',
  call: {
    tomeko: ['Oshima, quatre-vingt-un ans, hanche gauche ! Et de l’eau jusqu’à la droite !', 'Par ici ! J’ai ma balance, et elle ne sait pas nager !'],
    kanroku: ['Par ici ! Vous alliez me demander si je sais nager, et non, pas du tout !', 'Je suis pleine de farine et je prends l’eau ! Dépêchez-vous, je lève !'],
    sokabe: ['Ohé, de la barque ! Montre tes semelles ! Bon. Approche.', 'Quarante ans de métier, et les pieds mouillés ! Par ici !'],
    ministre: ['Ici Osen ! Je ne sais plus où j’habite ! Je l’annonce à tout le quartier !', 'Avis à la population ! Osen est dans l’eau !'],
  },
  board: {
    tomeko: 'Je m’assois à gauche, c’est ma hanche. La balance aussi. Les six poids aussi.',
    kanroku: 'Vous alliez dire « ne me collez pas », et c’est trop tard. La farine mouillée, ça prend.',
    sokabe: 'Je me mets en face de toi. D’ici, je vois tes semelles. Où elles vont, je vais de l’autre côté.',
    ministre: 'Osen monte à bord ! À gauche ! Ah non, il y a aussi des gens à droite !',
  },
  rule: {
    tomeko: ['gohachi', 'Avec ses poids, ça penche à gauche ! Garde un pied à droite, sinon on finit dans la vitrine !'],
    kanroku: ['gohachi', 'Orin te colle ! Quand tu bouges, elle bouge, un peu après ! Compte pour deux !'],
    sokabe: ['gohachi', 'Tasuké fait contrepoids ! Penche-toi plus que lui, et ne discute pas de tes talons !'],
    ministre: ['tomeko', 'Elle annonce d’un côté, et puis elle court annoncer de l’autre. Il faut avoir la hanche. Tiens-toi.'],
  },
  ruleAlone: ['gohachi', 'Osen crie d’un côté, et puis elle va crier de l’autre ! Quand elle change, penche-toi !'],
  missed: {
    tomeko: 'Quatre-vingt-un ans, et on me passe devant. J’ai compté double pour moins que ça !',
    kanroku: 'Vous alliez vous arrêter ! Si ! Vous alliez dire « montez » !',
    sokabe: 'Ta quille est usée du côté gauche ! Reviens, je te montre !',
    ministre: 'Avis à la population ! La barque vient d’oublier Osen !',
  },
  lost: ['kaede', 'Repêchage à la perche, celle des lanternes. Continue, et vise mieux les gens.'],
  hit: {
    gohachi: ['Tais-toi, Nihei, je l’avais vu !', 'On dit « après toi », et ensuite on passe ! Pas en même temps !', 'Il était là avant nous ! C’est toujours lui qui a raison !', 'Je le note pour la douane. Non, d’ailleurs, je ne le note pas.'],
    tomeko: ['Ma hanche ! La droite ! Maintenant j’en ai deux !', 'Six poids à bord, et c’est moi qui glisse !', 'J’ai connu des enterrements plus confortables.'],
    kanroku: ['Vous alliez dire « accrochez-vous » ? C’est fait !', 'C’était quoi ? Non, pour une fois, ne finissez pas !', 'On a encore un fond ? Vous alliez dire oui ? Dites oui !'],
    sokabe: ['Talon gauche. Toujours le talon gauche.', 'Un choc pareil, ça vous découd une botte.', 'Tu conduis comme tu marches. J’ai vu tes semelles.'],
  },
  dodge: {
    gohachi: ['Après toi, le gros ! Voilà. Tout le monde est passé.', 'Au ras ! On s’est presque serré la main !'],
    tomeko: ['Bien. À mon âge, on apprécie le vide.', 'Mon mari tournait moins bien que ça. Il rangeait mal, aussi.'],
    kanroku: ['On est passés ! J’allais le dire ! Pour une fois, c’était ma phrase !', 'Vous l’aviez vu depuis le… Oui. Moi aussi. Non. Pas du tout.'],
    sokabe: ['Joli appui. Bord extérieur.', 'Tes pieds savent ce qu’ils font. Toi, je ne sais pas.'],
  },
  sheet: ['Corde à linge ! Ce sont mes chemises ! Saute par-dessus mes chemises !', 'Nihei étend mon linge en travers de la rue ! Un soir de marée ! Saute !', 'Encore une corde ! J’ai douze chemises, et il les a toutes mouillées ! Saute !', 'Ma chemise de mariage ! Je n’ai jamais eu l’occasion ! Saute !', 'Une manche devant, une manche derrière ! C’est encore à moi ! Saute !'],
  over: [['gohachi', 'Pas une manche de froissée ! Tu vois, Nihei ? Comme ça !'], ['gohachi', 'Par-dessus la bleue ! C’est ma préférée !'], ['gohachi', 'Quel saut ! Le linge a failli applaudir !'], ['gohachi', 'Le col n’a pas bougé ! Tu ferais un bon tailleur !']],
  under: [['gohachi', 'Enlève ma chemise, tu ne vois plus rien ! Elle te va, remarque.'], ['gohachi', 'Ma chemise du dimanche ! Avec la figure !'], ['gohachi', 'Avec ça sur la tête, tu ressembles à mon frère. Enlève-la tout de suite.']],
  scrape: [['gohachi', 'Le mur ! On s’annonce, avant de frotter un mur !'], ['gohachi', 'Excusez-nous, madame ! C’était votre façade !'], ['gohachi', 'On repeint la coque en gris ! Enfin, c’est le mur qui la repeint !']],
  bath: [['gohachi', 'À l’eau ! Remonte ! Le batelier ici, c’est moi, et je suis assis !'], ['gohachi', 'La barque, c’est la partie sèche ! Enfin, la moins mouillée !'], ['gohachi', 'Nihei tombait du même côté ! Toujours du même côté !']],
  climb: ['On monte la rue. En barque. Trente ans que je rame, et c’est la première côte.', 'La marée grimpe ! Elle ne s’est même pas annoncée !'],
  fast: 'Tout à l’avant, on file ! Mon épaule est restée au coin de la rue !',
  slow: 'Tout à l’arrière, on traîne ! Même les anguilles nous disent « après vous » !',
  creak: 'Elle craque ! Elle qui ne dit jamais rien !',
  wave: {
    kaede: 'Derrière toi. Grosse. Tout le monde à l’arrière, et que personne ne dise « après vous ».',
    order: 'À l’arrière ! Tout le poids à l’arrière ! Si elle pique du nez, on ira saluer les anguilles !',
    tomeko: 'Moi, je reste à gauche. Je ne change pas de hanche pour une vague.',
    ride: [['gohachi', 'On vole ! Tais-toi, Nihei ! On vole !'], ['kanroku', 'J’allais dire que c’est affreux, et c’est… Encore !'], ['sokabe', 'Je vois le dessous de la ville ! Elle est bien usée !']],
    dip: ['Le nez ! Le nez est sous l’eau ! Recule !', 'À l’arrière, j’ai dit ! L’arrière, c’est là où elle ne coule pas !'],
    after: ['gohachi', 'On est entiers ? Que quelqu’un compte. Pas moi, je n’ai qu’un bras.'],
    clean: ['kaede', 'J’ai vu passer une vague, et puis une barque par-dessus. Je préfère dans cet ordre.'],
    count: ['sokabe', 'Je regarde les semelles. Elles vont toutes par deux. Personne ne manque.'],
  },
  goat: ['Osen change de bord ! Tiens-toi !', 'Elle va l’annoncer à ceux d’en face !', 'La voilà repartie ! De l’autre côté, vite !'],
  paris: ['Avis à ce côté-ci ! Tout va bien !', 'Ceux d’en face n’ont pas entendu ! J’y vais !', 'Je reviens ! J’ai oublié de leur dire bonsoir !', 'Osen change de place ! Que personne ne s’inquiète, je m’en charge !'],
  end: [
    ['gohachi', 'Un quai ! Un vrai ! Attaché à quelque chose !'],
    ['kaede', 'Quatre sur quatre. Tenez, une lanterne chacun. Vos portes sont toujours là, c’est vous qui aviez bougé.', 'Le compte est court. J’ai repêché le reste à la perche. La perche n’a pas plu.'],
  ],
  failed: {
    hull: ['La Discrète coule sans faire de bruit. Jusqu’au bout.', 'Il reste deux moitiés de barque. Ichibei dit que ça lui rappelle quelque chose.', 'Naufrage devant le guichet de la douane. Il est fermé.'],
    empty: ['La barque arrive presque vide. Tamae lève sa lanterne, et personne ne s’annonce.', 'Tamae compte les passagers. Elle recompte. Elle aimerait se tromper.'],
  },
  text: { go: 'Marche sur le pont : la barque va où tu te penches', blind: 'Une chemise sur la tête : ça répond mal' },
  wait: { tomeko: 'Oshima et sa balance', kanroku: 'Orin, boulangère', sokabe: 'Tasuké, bottier', ministre: 'Osen, crieuse de brume', end: 'Tamae' },
}

// ——— 3. The complaint ———
const voix = {
  film: [
    ['kaede', 'Quelque part dans cette purée, il y a le rouf d’un navire, un chat gris, et quatre personnes.'],
    ['kaede', 'Les gens d’ici sont polis. Ils s’annoncent et ils te laissent passer. Ceux qu’on cherche viennent du large : ils se plaignent.'],
    ['kaede', 'Et… J’ai eu peur, quand la barque a craqué. Ne le répète pas.'],
  ],
  mode: ['kaede', 'Arrête-toi pour écouter. Si quelqu’un se dispute tout seul, c’est Nihei. Et quand ça siffle, un poteau.'],
  calls: [
    'C’est pour une réclamation ! J’en ai plusieurs, je les ai classées !',
    [compas, 'On dérive de trois brasses ! Par les arêtes, c’est par ici !'],
    [cuisine, 'La soupe est froide ! Elle est froide, et elle est partout !'],
    [mousse, 'C’est quoi, le mot, quand on attend et que ça ne vient pas ?'],
    '« Attendez-moi là », on nous a dit ! « Là » est parti !',
    [compas, 'Tu marches comme une limande ! On t’entend d’ici !'],
    [cuisine, 'Je ne pleure pas ! C’est la mer qui m’est tombée dans les yeux !'],
    'Je signale que ce toit n’est pas un bateau ! Il se renseigne !',
    [mousse, 'On a crié quatre fois ! La cinquième, c’est plus cher !'],
    'Pas de guichet, pas de passerelle, pas de serviettes ! Je note !',
  ],
  bird: ['Bonsoir ! Je passe à droite ! Après vous !', 'Je vous en prie ! Prenez votre temps !', 'Quelle belle purée, ce soir ! Attention à la marche !', 'Ici Personne ! Je vous tiens la porte !', 'Je me range ! Passez, passez !'],
  // It has listened to the others, and cannot help holding the door.
  mimic: ['C’est pour une réclamation ! Prenez votre temps !', 'La soupe est froide ! Après vous !', 'On a crié quatre fois ! Je vous en prie !', 'Pas de guichet, pas de passerelle ! Je vous tiens la porte !', 'On dérive ! Je passe à droite !'],
  learnt: ['kaede', 'La voix polie a appris à se plaindre. Écoute la fin de la phrase : elle te tient toujours la porte.'],
  barrel: ['Si, Ichibei, j’ai tapé sur le nœud ! Deux fois !', 'Elles sèchent très bien, tes chemises ! Quand il ne pleut pas !', 'C’est toi qui tombes toujours du même côté !', 'Je ne tourne pas en rond, Ichibei ! Je fais le tour !', 'Je ne ronfle pas ! C’est la maison qui grince !'],
  scraps: ['… passe à dr…', '… réclama…', '… chibei, je n’ai p…', '… trois brass…', '… vous en pr…', '… soupe est fr…'],
  names: { truth: 'Les voix qui se plaignent', bird: 'La voix polie', barrel: 'La voix qui répond', none: 'Une voix', home: 'Le retour' },
  late: ['L’eau arrive au bord du toit. Le chat est monté sur ma tête. Je l’ajoute à la liste.', [compas, 'Il nous reste une brasse de toit ! Une petite !']],
  drift: {
    go: 'Ah ! C’est toi ! Attends, on descend… Non. On part.',
    on: [compas, 'Ce n’est pas nous qui fuyons, c’est le toit ! Morue de toit !'],
    again: [cuisine, 'Il repart ! Rattrape-nous ! Rattrape au moins la marmite !'],
    along: [[mousse, 'On va plus vite que toi ! Et on est assis !'], [compas, 'À droite ! À droite, limande ! Le large, c’est l’autre côté !'], 'Saute ! Le chat l’a fait, et sans élan !', 'On vient de doubler une porte ! Elle s’est ouverte !'],
    missed: 'Raté ! Je l’ajoute à la liste !',
    there: [mousse, 'On a déménagé ! C’est ça, le mot ? Déménagé ?'],
  },
  foundBird: [
    ['cancan', 'Ici Personne ! Je passe à droite !'],
    ['hero', 'Une mouette. Elle s’annonce mieux que moi.'],
    ['cancan', 'Après vous ! Après vous !'],
  ],
  birdHelps: 'Ici Personne ! Les réclamations, c’est par là ! Je vous tiens la porte !',
  foundBarrel: [
    ['kyuta', 'Non, Ichibei ! C’est moi qui l’ai vu le premier, ce tonneau !'],
    ['hero', 'Votre frère n’est pas là.'],
    ['kyuta', 'Je sais. Il l’a dit tout à l’heure. J’y ai réfléchi.'],
    ['kyuta', 'Des gens qui se plaignent ? Par là-bas. Je leur ai dit « après vous ». Ils l’ont mal pris.'],
  ],
  warn: ['Ça siffle ! Un poteau ! Le truc droit, là !', [compas, 'Un grain par le travers ! Accroche-toi à du bois, sardine !'], [cuisine, 'Tiens-toi ! J’ai déjà perdu une louche, ce soir !']],
  warnBird: ['Ici Rafale ! Je passe partout !', 'Un poteau ! Je vous en prie, après vous !'],
  swept: ['C’était toi, la chose qui vient de passer ?', [mousse, 'Refais-le !'], [compas, 'Six brasses sans toucher l’eau. J’ai vu des poissons moins doués.']],
  sweptBird: ['Bon voyage ! Attention à la marche !', 'Au revoir ! Je vous garde la place !'],
  held: ['Voilà. Comme ça. J’enlève une réclamation.', [compas, 'Bonne prise. On a engagé des gens pour moins que ça.']],
  found: {
    groupe: ['Tu as mis un temps fou. J’ai dix réclamations, et le chat en a une.', 'La première : on nous interdit de descendre à terre, et c’est la terre qui vient nous chercher. De nuit. Sans prévenir.', [mousse, 'Moi, je n’ai pas de réclamation. J’ai une question. On rentre comment ?']],
  },
  hero: 'À pied. Et vite : Tamae compte.',
  follow: [
    'Réclamation numéro quatre : l’état de la chaussée.',
    [mousse, 'La chaussée, c’est ce qu’on met aux pieds, ou ce qu’on met dessous ?'],
    [compas, 'Huit brasses jusqu’au coin. Et ça tangue plus qu’à bord.'],
    [cuisine, 'Il y a des radis qui flottent. Je ne m’arrête pas. Je les regarde, c’est tout.'],
    'Le chat est parti par les toits. C’est le seul qui ait réfléchi.',
    [compas, 'Une ville sans gouvernail. Par les arêtes, ça se voit.'],
    'Tu sais où tu vas, hein ? Dis oui, même si c’est faux.',
    [mousse, 'Ici, la petite ! Je passe au milieu !'],
    [cuisine, 'Toutes ces cuisines éteintes. Je ne pleure pas, je les compte.'],
    'Je retire la numéro six. C’était mon pied.',
  ],
  far: ['Eh ! Les réclamations, c’est derrière !', [mousse, 'Tu as oublié quatre personnes ! C’est beaucoup, quatre !'], [compas, 'Ralentis, hareng ! On n’a que des jambes !']],
  hole: ['Un trou. Je le mets à ton nom.', [compas, 'Une demi-brasse de fond. Tu as trouvé le seul port de la rue.'], [mousse, 'C’est ça, un raccourci ?']],
  dodged: ['Bien vu. Je retire la numéro trois.', [compas, 'Joli coup de barre !'], [mousse, 'Raté, le sol ! Essaie encore !']],
  cling: [[cuisine, 'Je me tiens à toi. Je pleure un peu sur ta manche. Elle était déjà mouillée.'], [mousse, 'On fait la chaîne ! La chaîne, ça, je connais !']],
  gate: [
    ['X', 'Ce portique tenait debout depuis trois cents ans. Il nous a vus, et il s’est couché.'],
    ['hero', 'À Kiri, même les portes cèdent le passage.'],
    ['X', 'En travers ! Il l’a cédé en travers ! On fait le tour !'],
  ],
  hat: {
    lost: [cuisine, 'Ma marmite ! Nao, rattrape ma marmite !'],
    found: 'Ce n’est pas la marmite de Cuisine.', keep: 'Mais c’est ma taille. Allons-y.',
    wait: ['Viens voir ! Elle flotte, elle brille, elle est presque à nous !', 'Je ne reviens pas sans marmite ! Cuisine pleure déjà assez !'],
  },
  wave: { kaede: 'Ici Tamae, et. Courez.', lost: [compas, 'Celle-là fait trois brasses. Et elle est pour nous.'], near: ['Plus vite ! Je retire tout ! Je retire toutes les réclamations !', [cuisine, 'Elle nous arrive aux mollets ! Elle est froide, et elle manque de sel !']] },
  chain: [
    ['gohachi', 'Les lanternes ! Suivez les lanternes ! Nihei, tu éclaires à l’envers !'],
    ['kanroku', 'Vous alliez glisser ! Donnez la main ! Voilà, ça colle !'],
    ['tomeko', 'Oshima, quatre-vingt-un ans ! Attrape ma main, pas ma hanche !'],
    ['hamano', 'Passez ! Ce soir, on passe ! C’est moi qui le dis !'],
  ],
  end: {
    count: 'Vingt et un à bord, quatre ici. C’est bon. Il ne manque personne.',
    you: 'Et toi. J’en étais à la trente et unième. Raccompagne-les. Moi, je remonte, et je n’ai jamais quitté la rampe.',
    bird: 'Ici Personne ! J’ai eu peur ! Ne le répète pas ! Je passe à droite !',
    last: 'Vous voyez. Personne a eu peur.',
  },
  failed: {
    breath: ['Le vent te repose aux pieds de Tamae. Elle t’avait gardé une place au sec. Enfin, au moins mouillé.', 'Plus de souffle. Dans la purée, quelqu’un te dit : « Après vous. »', 'Tu as fait le tour du port par les airs. Osen l’a annoncé.'],
    time: ['Trop tard. Le rouf a passé la dernière maison. On entend encore une réclamation, au large.', 'Le toit file vers la passe. Quelqu’un compte les brasses, de plus en plus fort.'],
    wave: ['La vague vous ramasse tous, et la marmite. Retour au bout de la rue.', 'La vague ne s’est pas annoncée. Elle vous a emmenés, et elle a pris à gauche.'],
  },
  text: { chase: 'Rattrape le rouf ! En sautant, tu vas plus vite', lead: 'Ne sème personne : l’équipage te suit', hat: 'Va chercher Nao par la manche', wave: 'La vague arrive : cours, mais pas sans l’équipage' },
}
// Ten complaints to begin with. What the hero has not repaired is still on the list.
function verdict(n) {
  const left = ['dix', 'neuf', 'huit', 'sept', 'six', 'cinq', 'quatre', 'trois', 'deux', 'une'][n]
  if (n >= 9) return 'J’avais dix réclamations. Il m’en reste une : c’est déjà fini.'
  if (n >= 8) return 'J’avais dix réclamations. Il m’en reste deux, et une seule est contre toi.'
  if (n >= 6) return `J’avais dix réclamations. Il m’en reste ${left}. Je les garde pour la marée suivante.`
  if (n >= 4) return `Il me reste ${left} réclamations. La dernière, c’est ta façon de prendre les virages.`
  return `Il me reste ${left} réclamations. Et j’ai perdu la feuille, alors je recommence à dix.`
}

export const texts = { names, phases, twist, amarres, radeau, voix, verdict }
