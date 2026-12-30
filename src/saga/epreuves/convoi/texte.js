import { fill, label } from './regles.js'

// Who plays the convoy when the quest brings nobody. The words below only know
// roles: { roles: { driver: 'kiri.cuisine' } } and the same lines change mouth.
const as = (id) => ({ as: 'convoi.' + id })
export const company = {
  driver: { name: 'Denroku', body: as('conducteur') },
  scout: { name: 'Rinô', body: as('eclaireuse') },
  box: { name: 'Caisse nº 7', body: null },
  clerk: { name: 'Otohiko', body: as('otohiko') },
  window: { name: 'Une fenêtre', body: null },
  groom: { name: 'Le marié', body: as('marie') },
  bride: { name: 'La mariée', body: as('mariee') },
  aunt: { name: 'Tante Okiku', body: as('tante') },
  chief: { name: 'Tatsue', body: as('tatsue') },
  raku: { name: 'Raku', body: as('raku') },
  kanta: { name: 'Kanta', body: as('kanta') },
  spy: { name: 'Quelqu’un', body: as('espion') },
  walker: { name: 'Un passant', body: as('salueur') },
  lady: { name: 'Dame Umeko', body: as('umeko') },
  guard: { name: 'Le garde', body: as('garde') },
  zenta: { name: 'Zenta', body: as('zenta') },
  sota: { name: 'Sota', body: as('sota') },
  folk: { name: 'Des voisins', body: null },
}

// Everything said or shown during the convoy. {cargo}, {de}, {a} and <s|p> are
// filled once by script(); {nom} is left for the world. One line, one idea.
// An entry of a list is a sentence of the usual speaker, a pair [role, sentence],
// or a short exchange [[role, sentence], …]. No line is dealt twice in a game.
export const lines = {
  // ---- On the road
  start: [
    'Trente ans de route, {nom}. Jamais perdu une caisse. Enfin, jamais deux fois la même.',
    'Aujourd’hui, on emmène {cargo}. Parle doucement, ça se vexe.',
    'Kaede a écrit six caisses. J’en compte sept.',
    'La septième ? Elle était déjà là ce matin. Elle ronfle, mais elle ne mange rien.',
  ],
  restart: [
    'On recommence. J’ai tout rechargé pendant que tu regardais ailleurs.',
    'Troisième départ. {Cargo} <commence|commencent> à connaître le quartier.',
    'Encore un départ. Je vais finir par les réussir mieux que les arrivées.',
  ],
  twist: {
    feuilles: ['scout', 'Trop de feuilles. On cacherait dix personnes là-dessous. Des gens allongés et malhonnêtes.'],
    sable: ['driver', 'Le sable me mange les roues. Pousse derrière, {nom}, ou on passe l’hiver ici.'],
    eboulement: ['driver', 'La montagne a posé ses affaires au milieu de la route. Prends ton élan et fonce dedans, ça roule.'],
    vent: ['scout', 'Le vent couche le chargement. Dès que ça penche, va tenir le côté qui tombe.'],
    brume: ['driver', 'Je ne vois que ton dos. Reste près, ou je vais suivre le dos de quelqu’un d’autre.'],
    pluie: ['driver', 'Bois mouillé, mains mouillées. Ce qu’on lâche s’en va, et ce qu’on porte en courant aussi.'],
    crue: ['scout', 'Le caniveau déborde. Une caisse par terre, c’est une caisse qui navigue. Rattrape-la vite.'],
    tour: ['scout', 'Un guetteur, dans la tour. Il siffle à notre passage. Quelqu’un, quelque part, l’écoute.'],
  },
  fork: [
    'Rouge, c’est court et cahoteux. Bleu, c’est long et tranquille. J’ai peint les panneaux moi-même, alors méfie-toi.',
    'Encore deux panneaux. Rouge, ça secoue. Bleu, ça traîne. Je suis le même dans les deux cas.',
    'Deux panneaux. Court et calme. Court et calme. C’est mon jour de chance, j’en ai deux.',
  ],
  paint: [['scout', 'La peinture est fraîche. Et il y a une faute à « calme ».'], ['box', 'Deux fautes.']],
  hesitate: [
    'Rouge ou bleu. Ce n’est pas un mariage, on pourra encore se tromper après.',
    'Prends ton temps. Je tiens deux cents kilos à bout de bras, mais prends ton temps.',
    'Si on reste là, quelqu’un va nous réclamer un loyer.',
  ],
  pick: {
    linge: 'Le rouge ! Ma mère m’a toujours dit d’éviter le rouge. Elle n’a jamais rien livré, ma mère.',
    oies: 'Le bleu. Long, calme, rien à raconter en rentrant. J’aime déjà.',
    paves: 'Du rouge. Serre les dents, les pavés vont s’occuper du reste.',
    noce: 'Le bleu. Il ne se passe jamais rien sur le bleu. C’est tout le principe du bleu.',
    piege: 'Au hasard, alors. J’adore le hasard, il ne discute pas le prix.',
  },
  idle: [
    'J’ai eu un mulet, avant. On ne s’entendait pas. Il avait raison, mais le ton, {nom}, le ton.',
    'Le secret du métier, c’est les mollets. Regarde les miens. Non, ne regarde pas, tu vas te sentir mal.',
    'Je parle beaucoup {a}. Ça répond peu, mais ça écoute.',
    'Kaede m’a dit : « Denroku, parle moins. » On en a discuté toute la nuit.',
    'Dans les descentes je chante, dans les montées je prie. Sur le plat, je m’inquiète.',
    'On m’a proposé un bateau, une fois. Où sont les roues, sur un bateau ?',
    'Cette rue, je l’ai toujours prise dans l’autre sens. Elle est mieux de dos.',
    'Une caisse, c’est comme un enfant. On la porte, elle se cogne, et un jour elle part vivre chez un notaire.',
    'Le soir, je sors toujours deux bols. Je voyage seul. Va savoir.',
    '{Cargo}, ça dort debout. Comme les chevaux et ma belle-sœur.',
    'Je ne me perds jamais. Il m’arrive d’être en avance sur un autre endroit.',
    'La route, ça use les semelles et ça lave la tête. J’ai la tête très propre.',
  ],
  box: ['Toc.', 'Virage pris large. Noté.', 'Ne vous occupez pas de moi.', 'Le cocher parle. C’est noté aussi.', 'Quelqu’un a de l’encre ?'],
  wood: ['C’est le bois. Le bois travaille.', 'Cette caisse a un accent administratif.', 'Je n’ai rien entendu, et je l’ai entendu deux fois.'],
  far: [
    'Attends-moi ! J’ai signé pour une escorte, pas pour un souvenir.',
    'Pas si loin ! Sans toi, je suis juste un homme avec des caisses.',
    'Je m’arrête. {Cargo} n’<aime|aiment> pas te perdre de vue.',
  ],
  bored: ['On fait une pause ? C’est ça, une pause ?', 'Je compte jusqu’à cent et je rentre. J’en suis à soixante.', 'Quatre-vingt-dix. Et je compte vite.'],
  push: ['Oui, là, derrière ! Tu pousses comme une grande marée !', 'Continue ! On avance presque aussi vite que mon mulet !', 'On s’enfonce. Va derrière et pousse, le sable ne respecte que ça.'],
  rubble: ['Des cailloux partout ! C’est toi, le balai !', 'Voilà. La route est ouverte et tes genoux aussi.', 'La montagne réclamera peut-être. On dira que c’était comme ça.'],
  ground: ['Une caisse par terre ! Elle fait la morte.', 'Ramasse-la avant qu’elle prenne ses habitudes.', 'Elle est tombée du bon côté. Il n’y a pas de bon côté, mais c’est celui-là.'],
  back: ['Elle est rentrée. Celle-là, je l’appelle Ingrate.', 'Doucement. Voilà. On ne lui en parle plus.', 'Je la remets au milieu. Punition.'],
  behind: ['Une de moins à porter. Une de plus à expliquer.', 'On en a laissé une. Ne te retourne pas. Moi, je me retourne.', 'Elle nous regarde partir. Je ne peux pas, {nom}, je ne peux pas.'],

  linge: {
    rule: 'Des fils à linge en travers. Passe devant et saute dessous, la perche remonte.',
    owner: ['Mes draps ! Ils sont propres depuis midi !', 'Pas les chaussettes ! Elles vont par deux, elles !', 'Celui-là, c’est le drap de mon oncle ! Il est encore dedans ?', 'Je vous vois ! Et je vois très bien !'],
    good: ['Proprement fait. C’est le cas de le dire.', 'On aurait dit un rideau de théâtre. J’ai failli saluer.', 'Si tu cherches du travail, les teinturiers paient mieux que moi.'],
    bad: ['Qui a éteint le jour ?', 'Je ne vois plus rien et ça sent la lavande. C’est fini pour moi ?', 'Une taie ! Je me bats contre une taie !'],
    again: [['window', 'Vous décrochez ? Moi, je raccroche !'], ['scout', 'Elle les redescend derrière toi. Attends que la charrette soit tout près.']],
    giant: [['driver', 'Ça, c’est une voile ?'], ['scout', 'C’est un caleçon.'], ['driver', 'Respect.']],
    end: 'Le grand caleçon, gardez-le ! Mon mari est parti avec le petit !',
  },
  oies: {
    rule: 'Des oies. Marche doucement, elles te suivront. Si tu cours, elles croiront que tu caches quelque chose.',
    idle: ['L’oie est le seul animal qui te regarde comme un percepteur.', 'Ne leur montre pas {cargo}. Elles sont jalouses de tout.', 'Belle démarche. Elles t’ont pris pour une cousine riche.'],
    panic: ['Tu as couru ! Maintenant, elles ont un dossier sur toi.', 'Elles mordent la roue. Pourquoi la roue ?', 'Une oie vexée, c’est pour la vie. Et ça vit vingt ans.'],
    bored: 'Elles en ont assez de nous. Elles sont parties manger.',
    lost: ['Elles vont où, elles ? Reviens les chercher, et sans courir !', 'Tu les as semées. Elles vont le prendre pour elles.', 'Pas si vite devant. Une oie, ça suit une personne, pas un courant d’air.'],
    general: [['scout', 'La grosse vient de monter dans la remorque.'], ['driver', 'C’est la Générale. On ne discute pas, on lui fait de la place.']],
    escort: [['scout', 'Les autres nous escortent. Personne ne court jusqu’au bout de la rue.'], ['driver', 'Une garde d’honneur ! Ma mère va être insupportable.']],
  },
  paves: {
    rule: 'Là, ça va pencher. Va du côté où ça tombe et retiens tout. Moi, je crie.',
    left: ['À gauche !', 'Ça verse à gauche !', 'Gauche ! L’autre gauche ! Non, celle-là !', 'Côté cœur, vite !', 'Elle repart à gauche !'],
    right: ['À droite !', 'Droite, droite, droite !', 'À droite ! La main qui tient les baguettes !', 'Elle tombe de ton côté si tu es à droite !', 'Encore la droite ! Elle y prend goût !'],
    good: ['{Cargo} te <dit|disent> merci. Avec les planches.', 'Bien tenu ! On croirait que tu portes des armoires depuis l’enfance.', 'Mes dents ont bougé, mais elles sont revenues.'],
    bad: ['Et une caisse qui prend l’air.', 'Elle a sauté ! Toute seule ! Elle en rêvait !', 'Ramasse, ramasse, personne n’a rien vu.'],
    shift: [['box', 'Je me décale. Vous me remercierez.'], ['driver', 'Qui a parlé ?'], ['scout', 'La septième caisse vient de changer de côté. Ça va verser à l’envers.']],
    sorry: ['Pardon. Je me redécale.', 'C’était mieux avant. Je reviens.', 'Je cherche ma place. Ne m’aidez pas.'],
    end: 'Fini, les pavés. Compte mes vertèbres, il doit en rester.',
  },
  noce: {
    rule: [['aunt', 'Vous êtes en retard. Derrière, et en rythme.'], ['scout', 'Au gong, on s’incline et on ne bouge plus. Toute la rue regarde.']],
    bow: ['Dos plat, regard bas. Enfin quelqu’un d’élevé.', 'Acceptable. Presque de la famille.', 'Quelle colonne vertébrale. Mon neveu devrait prendre des notes.'],
    fidget: ['On ne gigote pas devant des ancêtres !', 'Mon neveu a mieux tenu, et il a bu.', 'Un coup de gong, on s’incline. Un poteau y arrive.'],
    turn: 'Deux coups, on danse ! Qui vous a appris les mariages ?',
    dance: ['Voilà ! Avec les genoux !', 'Ça, c’est de la hanche !', 'Encore ! Vous avez réveillé le grand-père !'],
    stiff: ['Vous dansez comme une armoire qu’on déménage.', 'Deux coups, c’est la danse ! Un coup, c’est le respect !', 'Même la charrette a plus bougé que vous !'],
    fine: ['Je prends une caisse. Pour l’affront.', 'Deuxième affront, deuxième caisse. Je suis très juste.', 'Encore une. À ce rythme, je marie aussi ma nièce.'],
    aside: ['Je ne connais pas ces gens. Je pleure quand même.', 'Elle a souri à nos caisses. Je n’aime pas qu’on sourie à mes caisses.', 'Le marié a l’air perdu. C’est bon signe, il réfléchit.'],
    end: [['aunt', 'Et quelle dot ! Toutes ces caisses ! À tout à l’heure !'], ['driver', 'Pourquoi elle dit « à tout à l’heure » ?']],
  },
  trap: [
    ['driver', 'Tu vois ? Rien. Pas un bruit. Trente ans que j’attends cette rue.'],
    ['scout', 'Quelqu’un nous compte, là-bas. Avec des sandales neuves.'],
    ['driver', 'Tu regardes trop les pieds des gens. Laisse-moi être heureux.'],
  ],
  creak: ['Ça grince. C’est normal, ça grince.', 'Ça grince un peu moins normalement.', 'Ça ne grince plus. Où est la roue ?'],

  // ---- Broken down
  stop: [
    ['driver', 'Une charrette à une roue. Ça s’appelle une brouette. J’ai toujours voulu une brouette.'],
    ['scout', 'Des ruelles partout, aucun témoin. C’est l’endroit que j’aurais choisi, à leur place.'],
    ['driver', 'La roue ! Elle s’en va ! Sans nous !'],
  ],
  restop: ['On reprend. La roue a encore filé, elle a pris goût à la liberté.', 'Troisième essai. Les voleurs demandent si on veut qu’ils arrivent un peu plus tard.', 'On se remet en place. Je connais déjà mon pouce et le marteau me connaît.'],
  wheel: ['Cours ! Elle prend mieux les virages que Denroku !', 'Elle ralentit. Ou elle hésite. Attrape-la !', 'Coupe par la gauche ! Une roue, ça ne sait pas reculer !'],
  greet: ['Votre roue m’a dit bonjour !', 'Elle est bien élevée, cette roue ! Elle tenait sa droite !', 'Encore elle ! Dites-lui que je garde la porte ouverte !'],
  caught: 'Tu l’as ! Ne la gronde pas, elle a eu peur.',
  hold: 'Tiens-la droite, je tape. Si je crie, c’est mon pouce.',
  hammer: ['Aïe. Ce n’était pas le clou.', 'Tu tiens bien. Tu as des mains de tabouret.', 'Un coup pour elle, un coup pour le clou, un coup pour moi.', 'Je répare tout, sauf mon caractère. C’est Kaede qui le dit.'],
  letgo: ['Reviens ! Sans toi, c’est moi la roue !', 'Va, va, je la tiens avec le menton !', 'Fais vite, elle pèse plus lourd quand tu n’es pas là !'],
  soap: ['Elle t’a filé des bras ! Marche, elle est plus mouillée que toi !', ['scout', 'On ne court pas avec du bois trempé. Je l’ai appris à mes dépens. Deux orteils.'], 'Encore ! C’est du bois ou un poisson ?', 'Doucement ! Porte-la comme une soupe !'],
  slip: ['Ça glisse ! Elle redescend ! Tiens-la !', 'Mouillée comme un savon ! Reviens dessus !', 'Tout ce qu’on a fait, elle le défait !'],
  band: 'Les Mains Douces, cambriolage de qualité ! Restez calmes, on connaît le métier.',
  wave: [
    'Deux sacs vides, sandales neuves. Rentre-leur dedans avant qu’ils se servent.',
    'Regarde ce qu’ils portent. Sac vide, voleur. Lanterne, honnêtes gens.',
    'Encore eux ! Ils ont dû prendre un goûter entre les deux.',
  ],
  swell: ['La Générale gonfle. Quand elle gonfle, c’est que quelqu’un vient.', 'Elle regonfle. J’ai arrêté de lui dire que c’était le vent.', 'Générale au double de sa taille. Prépare-toi.'],
  grab: ['C’est lourd ! Personne n’avait dit que ce serait lourd !', 'J’en ai une ! Je ne sais pas ce que c’est, mais j’en ai une !', ['kanta', 'Chef ! Elle a des échardes, celle-là !'], 'Je la prends délicatement ! C’est notre marque de fabrique !'],
  down: [['raku', 'J’ai mal, et en plus je suis gêné.'], ['chief', 'D’accord. D’accord. Message reçu.'], ['raku', 'Mon sac ! Il était neuf !'], ['kanta', 'Je fais ça pour payer mes études !'], ['chief', 'Doucement ! On a un règlement !'], ['kanta', 'Pas le genou ! C’est mon genou de travail !']],
  gone: ['Une caisse partie sans dire au revoir.', 'Elle est jeune. Elle reviendra. Non ?', 'Il court bien, pour quelqu’un qui a tort.'],
  helper: ['Un coup de main ? Ma femme est charronne, j’ai l’œil.', 'Poussez-vous un peu, je tiens la roue avec vous.', 'J’ai vu de la lumière et une roue. Je n’ai pas résisté.'],
  oops: ['Je venais aider !', 'Ma lanterne ! Mon épaule ! Ma bonne action !', 'La prochaine fois, je reste chez moi et je juge par la fenêtre !'],
  scold: ['Une lanterne, {nom}. Ça voulait dire honnêtes gens, la lanterne.', 'Encore un innocent. Il repart avec ta trace de semelle.', 'Regarde la lanterne avant l’épaule. Dans cet ordre.'],
  pin: ['La goupille a roulé jusqu’à la vieille dame, là-bas. Elle s’en est fait une épingle à chignon.', 'Donne-moi le bras jusqu’au coin et je te la rends. En marchant. On n’est pas des lapins.'],
  slow: ['Moins vite. À mon âge, on savoure.', 'Tu cours comme mon premier mari. Il a fini dans le canal.', 'Le coin de la rue ne va pas s’envoler. Moi, peut-être.'],
  gift: 'Tiens, ta goupille. Elle me vieillissait.',
  seventh: [['scout', 'La septième ! Ils emportent la septième !'], ['driver', 'Pas elle ! C’est la seule qui m’écoute !'], ['box', 'Les genoux, enfin. On soulève avec les genoux.']],
  returned: [['raku', 'Reprenez-la ! Elle critique tout !'], ['kanta', 'Elle a demandé notre patente ! On n’a pas de patente !']],
  chased: [['raku', 'Pas la peine de frapper ! On vous la rend !'], ['kanta', 'Elle nous a mis une note ! Quatre sur vingt !']],
  truce: [
    ['chief', 'Trêve. Votre caisse vient de relire notre plan. Il y avait onze erreurs.'],
    ['driver', 'Je te l’avais dit, qu’elle écoutait.'],
    ['chief', 'On vous aide à lever la charrette. Après, on reprend le vol. Chacun son métier.'],
  ],
  lever: 'Monte sur le levier et saute. Tu retombes dessus pile au « hop ».',
  three: [['kanta', 'Je sais compter jusqu’à trois, chef ! Un, deux, trois, hop !'], ['chief', 'Ne le contrariez pas. Il a appris hier.']],
  onTime: ['Joli ! Vous avez déjà travaillé en bande ?', 'Voilà ! Du rythme ! Kanta, regarde et apprends !', 'Dommage que ce soit honnête, vous seriez très bien chez nous.', 'Parfait ! J’ai senti la charrette hésiter !', 'Ça monte ! D’habitude, quand on soulève, on repart avec !', 'Encore comme ça et je vous présente à ma mère !'],
  early: ['Trop tôt. C’est « hop », pas « ho ».', 'Vous partez avant la musique !', 'Du calme. Même un coffre, on attend qu’il soit prêt.'],
  late: ['Trop tard. « Hop », c’est tout de suite.', 'Le « hop » est passé, il ne reviendra pas !', 'Vous avez sauté sur le silence d’après.'],
  work: ['C’est beau, des voleurs qui travaillent.', 'Ils ont mis leur graisse à eux. Celle qui ne fait pas de bruit. Tout le pot.'],
  fixed: 'Elle est en place. J’ai presque envie d’applaudir. Kanta, applaudis.',
  over: 'Fin de la trêve. On compte jusqu’à {n}, dos tourné. On n’est pas des sauvages.',
  corners: 'Ils se cachent aux coins de rue, là où ça brille. Ils ont oublié d’éteindre leurs lanternes.',
  fake: [['scout', 'Attention. Ceux-là ont une lanterne et un sac. Regarde les sacs, pas les sourires.'], ['raku', 'Nous sommes d’honnêtes gens ! Avec des sacs !']],
  watch: ['Les autres ne se battent pas. Ils ont sorti des biscuits.', 'Ils applaudissent. Je ne sais pas qui, mais ils applaudissent.', 'Le troisième du mur note les chutes. Il est sévère.'],
  charge: ['Rien de personnel !', 'Bon courage ! Enfin, pas trop !', 'C’était un plaisir de réparer avec vous !'],
  shame: 'J’ai ouvert la mienne. C’était {cargo}. J’ai refermé. J’ai honte.',
  friend: 'Moi, je ne prends rien. J’ai sympathisé.',
  leave: [
    ['chief', 'Beau travail. On garde un petit souvenir et on vous laisse.'],
    ['kanta', 'C’est joli, ce bout de bois. Ça sert à quoi ?'],
    ['driver', 'Roue neuve, essieu graissé. Plus rien ne pourra nous arrêter !'],
  ],

  // ---- No brake
  roll: [
    ['driver', 'Frein serré, vent dans le dos. Que veux-tu qu’il arrive ?'],
    ['kanta', 'Attendez ! Le bout de bois, c’était votre frein !'],
    ['driver', 'Quel frein ? Celui-ci ? Il vient de me rester dans la main.'],
  ],
  reroll: ['On la remet en haut de la rue. Elle tremble. Ah non, c’est moi.', 'Cette fois, j’ai mis un coussin. Pour les caisses.', 'Troisième descente. Je n’ai plus de peur, je l’ai finie.'],
  refinal: ['On reprend au dernier virage. Ils ont refait un gâteau. Ils sont très organisés.', 'Troisième gâteau. Le pâtissier commence à nous regarder bizarrement.', 'Encore un gâteau. Les invités ne posent même plus leur assiette.'],
  ahead: 'Cours devant et dégage la rue ! Eux, ils ne tourneront pas.',
  ride: [
    'On remonte la rue ! Comment on peut accélérer en montant ?',
    'C’est la graisse des voleurs ! Elle ne fait pas de bruit et elle ne connaît pas la peur !',
    'Je revois ma vie ! C’est surtout des rues !',
    '{Cargo} <rit|rient> ! Je te jure que ça rit !',
    'Dis à Kaede que c’était un virage ! Elle comprendra !',
    'Mes mollets ne servent plus à rien !',
    'Si je m’en sors, j’achète le bateau !',
    'Ne me regarde pas, regarde devant !',
    'J’ai essayé de freiner avec le pied ! Je n’ai plus de sandale !',
    'C’est grisant ! Non ! C’est horrible ! C’est les deux !',
  ],
  report: ['Vitesse excessive. Noté.', 'Absence de frein. Souligné deux fois.', 'Je rappelle que je suis dans une caisse.', 'Le cocher crie. Le cocher criait déjà à l’arrêt.'],
  gens: { rule: 'Des bavards en plein milieu ! Passe tout près d’eux, ils comprendront !', good: ['Un convoi ? Où ça ? Oh.', 'On parlait justement de vous !', 'Poussez-vous, le voilà !', 'Il n’a pas l’air de vouloir s’arrêter. Il ne veut pas s’arrêter !'] },
  foule: ['Les revoilà ! Et plus vite !', 'Deuxième tour ! J’ai parié sur la petite caisse !', 'Vous étiez plus élégants au premier passage !'],
  barils: { rule: 'Des tonneaux ! Fonce dedans sans ralentir !', slow: ['Plus vite ! Un tonneau, ça se convainc en courant !', 'De l’élan ! Il te prend pour un client !', 'Recule et charge ! Il n’a peur que de ça !'], good: ['Quel fracas ! On dirait ma belle-famille !', 'Tu les as tous eus ! Même celui qui n’avait rien fait !', 'Merci ! Les tonneaux, moins !', 'Le tonnelier va dormir debout, mais il va dormir riche !'] },
  barriere: { rule: 'La manivelle, sur le côté ! Reste dessus jusqu’en haut !', closed: ['Halte. Barrière fermée. C’est le règlement.', 'Personne ne passe sans formulaire. Vous avez le formulaire ?', 'Fermé. Ne me demandez pas pourquoi, je l’ai demandé avant vous.'], good: ['Ouverte à titre exceptionnel. Je note l’exception.', 'Le règlement prévoit aussi l’écrasement. Passez.', 'Allez. Mais je ferme les yeux d’un seul côté.'] },
  zele: { rule: 'Il a refermé ! Passe devant lui, qu’il te reconnaisse !', good: ['Encore vous ? Passez, passez. Je ne vous ai jamais vus.', 'C’est vous ? Le règlement et moi, on ferme les yeux.', 'Bonjour, moi. Enfin, vous. Passez !'] },
  mamie: {
    rule: ['Dame Umeko traverse. Marche à côté d’elle, elle déteste qu’on la presse.', 'Elle retraverse ! Même chose, au pas, à côté d’elle !'],
    good: ['Ah, ton bras. Merci. C’est bruyant, derrière nous, non ?', 'J’avais oublié mon parapluie. Il ne pleut pas, mais je l’avais oublié.'],
    slow: ['Pas si vite. J’ai enterré deux maris, une charrette peut attendre.', 'Si tu me bouscules, je m’assois.', 'On court quand on a oublié quelque chose. Je n’oublie que mon parapluie.'],
  },
  vitre: { rule: 'Une vitre en travers ! Saute devant eux, qu’ils la couchent !', good: [['zenta', 'À plat ! À plat ! À plat !'], ['sota', 'Ils sont passés dessus. Elle est entière. Elle est entière !']] },
  rocher: { rule: 'Un rocher ! Comme les tonneaux, en plus douloureux !', good: ['Tu lui as parlé ? Il s’est écarté !', 'Un de moins ! La montagne va finir par se vexer !', 'Celui-là était là avant la rue ! Il n’y est plus !'] },
  hit: ['Ça, c’était une caisse.', 'On vient de livrer quelqu’un par erreur.', 'Le choc m’a remis l’épaule en place. Continue !', 'Ma mère avait raison, pour le rouge !'],
  front: ['Devant, {nom} ! Reste devant !', 'Derrière, tu ne vois que mon dos ! Et mon dos ne sait rien !', 'Passe devant ! C’est là que ça va mal !'],
  lap: [['driver', 'Attends. On n’est pas déjà passés ici ?'], ['scout', 'Deuxième tour. La rue tourne en rond.'], ['driver', 'Alors on peut continuer toute la vie ?'], ['box', 'Non. J’ai un rendez-vous.']],
  last: [['driver', 'Au bout, c’est le mariage ! Il y a un gâteau de cinq étages en plein milieu !'], ['scout', 'Qui se marie au bout d’une rue ?']],
  // Said instead of the last one when the procession was met this morning.
  toldYou: 'Elle avait bien dit « à tout à l’heure ».',
  brake: {
    toile: { rule: 'La toile ! Attrape la corde, attache-la en face !', pants: 'Le grand caleçon ! Attache l’autre jambe !', good: 'On a une voile ! À l’envers !' },
    farine: { rule: 'La farine ! Renverse tout !', good: 'Je ne vois plus rien et ça sent le pain !' },
    filet: { rule: 'On vous doit bien ça ! Prenez un coin du filet !', good: 'Tirez ! Quelqu’un a une assurance ?' },
    oies: 'Les oies ! Elles mordent la roue ! Continuez, mesdames !',
    noce: 'Reculez le gâteau ! De trois pas ! Avec dignité !',
  },
  nerve: [['scout', 'Il manque encore un bout. Mets-toi devant, {nom}. Et ne bouge plus.'], ['driver', 'Ne bouge pas ! Ou bouge ! Non, ne bouge pas !']],
  end: {
    breath: 'Personne ne respire.',
    sneeze: 'Atchoum.',
    tier: ['Ce n’est rien. C’était l’étage de mon beau-frère.', 'Deux étages de moins. On fera croire que c’était prévu.'],
    out: ['Otohiko, contrôleur du relais. Inspection surprise.', 'Vous étiez là depuis quand ?'],
    spare: 'Depuis le départ. Au fait, j’étais assis sur un frein de rechange. Personne n’a demandé.',
    report: ['Mon rapport fait quatorze pages. Les treize premières sont des questions.', 'Mon rapport : « Livré. Décoiffé, mais livré. »', 'Mon rapport tient en un mot : « Encore. »'],
    bowls: ['Dernier point. Le registre prévoit deux cochers pour cette charrette. La deuxième ligne est blanche.', 'Ah. Alors c’est pour ça, les deux bols.'],
    glass: ['C’était le vent.', 'On n’a touché à rien.'],
  },

  failed: {
    wait: ['Denroku a attendu, puis il a fait demi-tour. Il a même salué.', 'La charrette est rentrée sans toi. Elle connaissait le chemin.', 'Denroku t’a laissé un mot sous un caillou : « Parti. Tu dormais bien. »'],
    choose: ['Denroku a fini par choisir tout seul. Il a choisi la soupe.', 'Deux panneaux, zéro décision. Denroku est allé s’asseoir entre les deux.', 'À force d’hésiter, la peinture a séché et la route a fermé.'],
    crates: ['Il manque trop de caisses. À ce stade, Denroku livre surtout de l’air.', 'Trop de caisses perdues. {Cargo} <voyage|voyagent> maintenant en ordre dispersé.', 'Une charrette vide, ça roule très bien. Ce n’était pas la question.'],
    robbed: ['Les Mains Douces ont laissé un mot : « Merci, c’était très bien rangé. »', 'Il ne reste presque rien. Denroku s’est assis dans une caisse vide pour réfléchir.', 'Les Mains Douces ont tout pris, balayé derrière elles et refermé la rue.'],
    crash: ['Denroku a volé. Pas longtemps, mais il a eu le temps de commenter.', 'La charrette a trouvé un mur. Ils ne se quittent plus.', 'Trop de chocs. Denroku affirme que la charrette a pris la fuite sans lui.'],
    cake: ['Le gâteau avait cinq étages. Avait.', 'La mariée porte maintenant le deuxième étage. Il lui va bien, mais ce n’était pas l’idée.', 'Il manquait un frein. Il manque aussi un gâteau, maintenant.'],
  },

  // ---- One short line under the goal
  text: {
    fork: 'Panneau rouge : court et cahoteux. Panneau bleu : long et tranquille. Va te placer devant l’un des deux.',
    twins: 'Deux panneaux identiques. Choisis quand même.',
    follow: 'Reste près de la charrette.', far: 'Trop loin : {driver} t’attend.', push: 'Pousse derrière la remorque.',
    crate: 'Ramasse la caisse tombée.', carry: 'Rapporte la caisse à la charrette.', slick: 'Rapporte la caisse au pas : mouillée, elle glisse des mains.', rubble: 'Fonce dans l’éboulis pour ouvrir la route.', lean: 'Le chargement penche : va retenir ce côté.',
    linge: 'Saute sous le fil avant la charrette.', back: 'Le fil redescend vite : saute au dernier moment.',
    oies: 'Approche des oies en marchant.', lead: 'Emmène-les jusqu’à l’auge, sans courir.', calm: 'Les oies escortent le convoi. Ne cours pas.',
    paves: 'Va du côté où ça penche.', noce: 'Suis le cortège.', gong: 'Le gong se lève.', bow: 'Un coup : ne bouge plus.', dance: 'Deux coups : saute, danse, bouge !',
    trap: 'Une rue calme. Très calme.',
    wheel: 'Rattrape la roue.', bring: 'Rapporte la roue à la charrette.', soaked: 'Rapporte la roue au pas : mouillée, elle glisse des mains.', hold: 'Tiens la roue dans le cercle.', thieves: 'Voleurs ! Fonce sur ceux qui ont un sac.', pin: 'Donne le bras à dame Umeko, au pas.',
    seventh: 'Ils ont pris la septième caisse !', lever: 'Un, deux, hop : retombe sur le levier au « hop ».', four: 'Un, deux, trois, hop : Kanta compte plus loin, maintenant.', fake: 'Lanterne et sac : voleur. Lanterne sans sac : honnêtes gens.', count: 'La trêve finit dans {n}.', last: 'Dernier assaut : protège les caisses.',
    rest: 'La charrette est réparée. Souffle un peu.', lap: 'Tour {n} sur 2.', final: 'Freine-la avant le gâteau.', gens: 'Passe tout près d’eux.', barils: 'Fonce dans les tonneaux.', barriere: 'Reste à la manivelle.', zele: 'Montre-toi au garde.', mamie: 'Marche à côté de dame Umeko.', vitre: 'Saute devant la vitre.', rocher: 'Fonce dans le rocher.', clear: 'La voie est libre. Cours devant.', near: 'Elle arrive !',
    toile: 'Prends la corde.', tie: 'Attache-la au poteau d’en face.', farine: 'Fonce dans les sacs de farine.', filet: 'Tiens le coin du filet.', nerve: 'Devant la charrette. Ne bouge plus.',
  },
  spot: {
    red: 'Panneau rouge', blue: 'Panneau bleu', twin: 'Panneau', cart: 'Charrette', line: 'Fil à linge', geese: 'Les oies', trough: 'L’auge', side: 'Côté qui penche', rubble: 'Éboulis', crate: 'Caisse', tail: 'Arrière de la remorque',
    wheel: 'La roue', hub: 'Moyeu', thief: 'Voleur', lady: 'Dame Umeko', lever: 'Levier', box: 'Septième caisse', gens: 'Des bavards', barils: 'Tonneaux', barriere: 'Manivelle', zele: 'Le garde', mamie: 'Dame Umeko', vitre: 'La vitre', rocher: 'Rocher', ahead: 'Devant',
    toile: 'La corde', tie: 'Le poteau', farine: 'Farine', filet: 'Le filet', nerve: 'Devant le gâteau',
  },

  phases: {
    route: { name: 'La bonne route', goal: 'Choisis le chemin à chaque croisement et amène la charrette au bout.' },
    panne: { name: 'La panne', goal: 'Répare la charrette et garde les caisses.' },
    frein: { name: 'Sans frein', goal: 'Cours devant la charrette et arrête-la avant la fin de la rue.' },
  },
}
const deep = (v, f) => (typeof v === 'string' ? f(v) : Array.isArray(v) ? v.map((x) => deep(x, f)) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x, f)])))
export function script(cargo, people, words = lines, driver = company.driver.name) {
  const name = label(cargo, people)
  return deep(words, (t) => fill(t, name).replaceAll('{driver}', driver))
}
// For the tests and for whoever reads everything aloud: [role or null, sentence].
export function spoken(book = lines) {
  const out = []
  const walk = (v) => {
    if (typeof v === 'string') out.push([null, v])
    else if (Array.isArray(v) && v.length === 2 && typeof v[0] === 'string' && /^[a-z]+$/.test(v[0])) out.push(v)
    else Object.values(v).forEach(walk)
  }
  for (const [key, v] of Object.entries(book)) if (!['text', 'spot', 'phases'].includes(key)) walk(v)
  return out
}
