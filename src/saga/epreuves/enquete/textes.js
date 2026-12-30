// Every word of the trial. Names and places come from the quest, so no sentence
// gives them a gender, and nobody knows the hero's either.
// The spaces before ? ! : ; » and after « are no-break ones: keep them.
// Gominosuke works in five towns: a player meets him up to six times. What he says
// at the turns of the trial is a list, one line for each investigation: the first
// meeting, the second, and so on; the last line serves for all that follow.
//   {n} the person concerned   {a} {b} two people   {i} a clue   {l} a place   {v} a watch
const ordinals = ['première', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième', 'septième', 'huitième']
export const watch = (n) => ordinals[n - 1] ?? n + 'e'
const vowel = /^[aeiouyâàéèêëîïôöûùœæh]/i
const elide = { de: 'd’', que: 'qu’', le: 'l’' }
// Fills a line, and writes « d’Oba » or « de Teki » as speech does.
export const fill = (text, words = {}) =>
  text.replace(/\b(de|que) \{(\w)\}/gi, (all, word, k) => (vowel.test(words[k] ?? '') ? elide[word.toLowerCase()] : word + ' ') + `{${k}}`)
    .replace(/\{(\w)\}/g, (all, k) => words[k] ?? all)

export const sweeperName = 'Gominosuke'
// Where a clue lies when the quest gives no name, and how warm the scent is.
export const where = {
  winds: ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'], side: 'Côté {l}',
  first: 'tout près', next: ['plus loin', 'encore plus loin'], metres: 'à {n} mètres', last: 'au loin',
}
export const degrees = ['glacé', 'froid', 'tiède', 'chaud', 'brûlant']
export const titles = { temoins: 'Les témoins', indices: 'Les indices', mensonge: 'Le mensonge', accusation: 'L’accusation' }
export const goals = {
  temoins: 'Fais parler les témoins. Chacun a sa façon de se taire.',
  indices: 'Trouve les indices avant que la rue soit propre.',
  mensonge: 'Arrête-toi sur la phrase qui ment, et montre ce qui la casse.',
  accusation: 'Remets la nuit dans l’ordre, puis reconnais l’ombre.',
  parade: 'Reconnais l’ombre, puis accuse.',
  fin: 'C’est dit. Le rideau tombe, les langues se délient.',
}
export const notebook = 'Carnet'
export const labels = {
  turn: 'Renversement', run: 'Course', tip: 'Conseil', alert: 'Attention', lunch: 'Boulettes', late: 'Trop tard', miss: 'Raté', night: 'La nuit, d’un seul trait',
  pour: 'Verser', yours: 'Ta tasse', theirs: 'Tasse de {n}', slap: 'Taper', hits: 'Coups placés', anger: 'Agacement', sees: 'te regarde', away: 'regarde ailleurs',
  unease: 'Malaise', press: 'Appuie !', person: '{n} · {a} sur {b}', sheet: 'Changer de phrase', stop: 'Arrêter ici', reading: '{n} · lecture {a}',
  pick: 'Choisir', send: 'Envoyer sur scène', watch: '{v} veille', unknown: 'veille ?', staged: 'en scène', last: 'Dernier témoin', suspects: 'Suspects', faceless: 'Elle n’a pas de visage. Elle a une démarche.', gait: 'Elle {g}.',
}

// ---------------------------------------------------------------- 1. witnesses
export const rules1 = {
  open: 'Regarde la personne, puis choisis ton ton.',
  talk: 'Les témoins se parlent. Soigne ta réputation.',
  turn: 'C’est à toi de répondre. Rappelle-toi ce qu’on t’a dit.',
  flee: 'Rattrape {n} avant le coin de la rue.',
  known: 'Truc déjà connu : la marge est plus petite.',
  rain: 'La pluie remplit les tasses. Verse moins.',
}
// The sweeper is there from the first minute. What you do with your feet will count.
export const feet = {
  ask: ['Levez les pieds.', 'Encore vous. Levez les pieds.', 'Bonjour. Les pieds.', 'Les pieds. Vous connaissez la chanson.'],
  back: 'Vous recommencez ? Moi aussi. Ce coin-là se resalit tout seul.',
  options: [{ text: 'Lever les deux pieds d’un coup' }, { text: '« Je travaille. »' }, { text: '« Et cette chaise vide, elle est pour qui ? »' }],
  reply: [
    [
      ['Les deux ! D’habitude on m’en lève un, et c’est le moins propre. Je vous en dois une.', 'joie'],
      ['Moi aussi, figurez-vous. Juste en dessous.', 'colère'],
      ['Pour quelqu’un qu’on a oublié d’appeler. Il y en a toujours un. Je la déplace, je balaie, je la remets.', 'doute'],
    ], [
      ['Les deux. Dans les autres villes, je raconte qu’il existe quelqu’un comme vous. On ne me croit pas.', 'joie'],
      ['Je sais. J’en vois passer, des gens qui travaillent. Je balaie derrière.', 'colère'],
      ['Vous savez très bien pour qui. Ne le dites pas. Il pourrait s’asseoir.', 'ruse'],
    ],
  ],
}
// He tries to say something, once. Somebody always has the next turn.
export const attempt = ['Au fait, moi, cette nuit-là, je', 'Pendant qu’on y est, si on me demandait, je', 'Cette fois, j’ai préparé une phrase. La voici. Je']
export const interrupts = 'Après, le balai. C’est à moi.'
export const looks = {
  craintif: [
    '{n} recule d’un pas et vérifie que la rue est vide. Elle l’est. Ça n’aide pas.',
    '{n} tient sa manche comme si quelqu’un allait la voler.',
    '{n} sursaute. C’était une feuille.',
    '{n} répond à ta question avant que tu la poses, très bas, puis demande pardon à la table.',
  ],
  fier: [
    '{n} s’approche jusqu’à toucher la table et regarde ton carnet de haut.',
    '{n} attend des excuses pour le dérangement, menton levé.',
    '{n} corrige ta façon de tenir le pinceau.',
    '{n} te laisse cinq secondes, et les compte.',
  ],
  bavard: [
    '{n} se balance d’un pied sur l’autre et ouvre déjà la bouche.',
    '{n} commence trois phrases et n’en finit aucune.',
    '{n} salue toute la rue et cherche une raison de rester.',
    '{n} regarde ton silence comme un bol vide qu’il faudrait remplir.',
  ],
}
export const choices = {
  rassurer: { text: 'Rassurer', note: 'Du thé, versé juste à la bonne hauteur.' },
  presser: { text: 'Presser', note: 'La main sur la table, quand le regard fuit.' },
  taire: { text: 'Se taire', note: 'Ne toucher à rien. Laisser venir.' },
}
export const bored = [
  'Prenez votre temps. Moi je vieillis, mais prenez votre temps.',
  'Vous dormez les yeux ouverts ? C’est une bonne technique.',
  'J’ai laissé une soupe sur le feu. C’était hier.',
]
export const leaves = 'Bon. Vous n’avez pas de question, je n’ai pas de réponse. On est quittes.'
export const tea = {
  first: 'Maintiens pour verser. Relâche dans la zone claire.',
  second: 'À toi, maintenant. Un peu moins que {n} : c’est la politesse.',
  good: ['Merci. Mes mains ne savaient pas quoi faire.', 'C’est la bonne hauteur. On peut parler sans en renverser.', 'Du thé chaud, et personne qui crie. Ça change.'],
  modest: ['Vous vous servez moins qu’à moi. Ma mère disait que ça se remarque.', 'Vous vous oubliez un peu. Je note.', 'Une demi-tasse pour vous ? D’accord. Je vous crois.'],
  low: ['C’est un thé, ou une promesse de thé ?', 'Je vois le fond. Le fond me regarde.', 'Pour qui on économise ?'],
  greedy: ['Vous vous êtes servi une cuve.', 'Je vois. Une tasse pour moi, un étang pour vous.'],
  spill: ['C’est chaud. C’est très chaud. C’est sur mon genou.', 'La table a soif, elle ? Parce que moi, je n’ai plus rien.', 'Ne bougez plus. Laissez-moi m’égoutter dignement.'],
  proud: ['Je ne bois pas avec les gens qui me plaignent.', 'Du thé. On me prend pour un rhume.', 'Gardez votre tasse. Je n’ai pas froid, j’ai raison.'],
}
export const slap = {
  rule: 'Tape trois fois, quand {n} regarde ailleurs.',
  hit: ['D’accord, d’accord. Pas la table.', 'Je regardais les oiseaux. C’est permis, les oiseaux.', 'Elle ne vous a rien fait, cette table.', 'Très bien. J’ai compris. Elle aussi.'],
  miss: ['Je vous regardais. Vous tapez quand on vous regarde ?', 'C’était à moi que vous parliez, ou au bois ?', 'Pas la peine de réveiller le meuble.'],
  shut: ['Cette table a plus de patience que moi. Bonsoir.', 'Interrogez-la, puisque vous l’aimez tant.'],
  chatty: ['Alors je reprends du début. Ma vie commence un mardi.', 'Vous m’avez fait perdre le fil. Donc, le mardi.', 'Ah, vous voulez les détails. Il y en a.'],
  fear: ['Je n’ai rien vu. Je n’ai jamais rien vu. Je n’ai même pas vu cette table.', 'Pardon. Pardon à vous, et pardon au bois.'],
}
export const hush = {
  rule: 'Ne touche à rien, quoi qu’on te propose.',
  chat: [
    ['Voilà. J’ai tout dit.', 'Enfin, presque tout.', 'Vous n’écrivez rien ? C’est mauvais signe, ça.', 'Ma belle-sœur faisait pareil. On a fini par lui donner la maison.', 'D’accord. D’accord !'],
    ['Il fait bon, non ? Pour la saison.', 'Je parle, je parle, et vous, rien.', 'C’est une technique ? Parce que ça marche.', 'J’ai une casserole sur le feu. Tant pis pour la casserole.', 'Bon. Penchez-vous.'],
    ['Vous avez de beaux sourcils. Très fermés.', 'On m’a dit que je parlais trop. C’est moi qui me le suis dit.', 'Un silence pareil, ça se facture.', 'J’ai livré une recette de famille pour moins que ça.', 'Je craque. Voilà. Je craque.'],
  ],
  scared: ['Pourquoi vous ne dites rien ?', 'C’est derrière moi ? C’est derrière moi, hein ?', 'Je vais compter jusqu’à dix. Dix.', 'Prenez ça, et laissez-moi partir.'],
  rival: ['Je sais me taire aussi.', 'J’ai gagné un concours. Personne ne l’a su.', 'Vous avez cligné.', 'Égalité. Je rentre.'],
  trap: 'Dire que ce n’est pas grave',
  trap2: 'Passer la scène',
  broken: ['Ah, vous parlez. Ouf. Où en étais-je ? Nulle part.', 'Vous avez bougé. Merci. J’allais tout avouer, même ce que je n’ai pas fait.', 'Voilà, une vraie conversation. Donc, je n’ai rien à dire.'],
}
export const gives = ['Bon. Notez.', 'Une chose, alors. Une seule.', 'Vous n’avez pas entendu ça de moi.', 'Approchez. Pas tant.']
export const nothing = ['C’est tout ce que tu auras de {n}.', '{n} s’en va en emportant le reste.', 'La page de {n} reste blanche.']
export const rumors = {
  bad: ['« Ça tape », souffle {a} à l’oreille de {b}.', '« Garde tes genoux sous la table », conseille {a} à {b}.', '{a} croise {b} et secoue la tête, très lentement.'],
  good: ['« C’est moins pire que l’arracheur de dents », dit {a} à {b}.', '{a} lève le pouce en croisant {b}.', '« Ça écoute », dit {a} à {b}. « Je t’assure. Ça écoute. »'],
  caught: ['Bon. Bon ! Je reviens. Mais je boude.', 'Vous courez vite, pour quelqu’un qui prend des notes.', 'J’avais oublié quelque chose. Mon courage. Il n’y est pas non plus.'],
  round: 'J’ai fait le tour. C’est tout petit, ici. Allez, je vous écoute.',
}
export const quiz = {
  ask: 'Avant de parler, je veux savoir si vous écoutez. Qu’est-ce que {a} vous a raconté ?',
  fake: ['Que la lune était tombée dans la soupe, et qu’on l’a mangée.', 'Que son âne sait lire, mais seulement les menus.', 'Que tout est la faute des canards, comme d’habitude.'],
  // The same, when the witnesses have no summary of their own.
  quoted: ['« La lune est tombée dans la soupe. On l’a mangée. »', '« Mon âne sait lire, mais seulement les menus. »', '« C’est la faute des canards, comme d’habitude. »'],
  good: ['Mot pour mot. Alors ça vaut la peine que je parle.', 'Vous écoutez. C’est rare. Je vais faire un effort.'],
  bad: ['Non. {a} n’aimerait pas ça, et moi non plus. Je vais répondre du bout des lèvres.', 'Vous avez noté la moitié d’une autre personne. On va faire court.'],
}
export const facts = {
  lieu: ['« {i} » ? Cherchez {h}. Je dis ça, je ne dis rien.', '« {l} », regardez {h}. Moi, je n’ai rien touché.', 'J’ai vu quelque chose dépasser, {h}. Ça ressemblait à « {i} ».'],
  heure: ['À la {v} veille, {n} traversait la rue avec ses chaussures à la main. On n’enlève pas ses chaussures pour rien.', 'J’ai vu {n} dehors à la {v} veille, contre le mur, en train de saluer personne.'],
  ordre: ['« {i} », c’était déjà là à la {v} veille. J’ai failli marcher dessus.', 'À la {v} veille, j’ai entendu quelqu’un poser « {i} ». Ou perdre. Le bruit est le même.'],
  alibi: ['{n} ? Non. Toute la nuit, {n} ronflait contre ma cloison. J’ai compté.', '{n} a réparé mon toit à la lampe. Mal, mais jusqu’au matin.', 'J’ai perdu quatorze parties d’osselets contre {n}, jusqu’à l’aube. Laissez {n} tranquille, et rendez-moi mes osselets.'],
}
export const under = { caisse: 'sous une caisse', panier: 'sous un panier', sac: 'sous un sac', jarre: 'dans une jarre', feuilles: 'sous des feuilles' }
// The same facts, as short rows of the notebook.
export const rows = {
  talk: '{n} : {t}', lieu: '{i} : {h}', heure: '{n} dehors, {v} veille', ordre: '{i} : {v} veille', alibi: '{n} : alibi', shut: '{n} : porte close',
  glance: '{n} lorgne vers « {l} »',
}
export const failed1 = 'Pas un seul témoin n’a parlé. Même ton carnet a fini par se refermer tout seul.'
export const hello = {
  all: [
    'Il paraît qu’il reste des indices par terre. Par terre ! Dans une rue que je viens de finir !',
    'Des indices, encore. Partout où je passe, c’est propre. Partout où vous passez, il y a des indices.',
    'J’ai fait la rue trois fois, exprès pour vous. Dites-moi qu’il n’en reste pas.',
    'Je sais, je sais. Il en reste. Je sors Duchesse.',
  ],
  // By what you did with your feet. Nobody asked him anything: the last one.
  feet: [
    [
      'Vous, vous levez les pieds. Je commence par l’autre bout. Lentement.',
      'Vous travaillez, je travaille. On verra bien qui ramasse le premier.',
      'Tenez, un papier. Il traînait. Je ne vous ai rien donné.',
      'Ce sera propre avant ce soir. Duchesse et moi, on ne fait pas de sentiment.',
    ], [
      'Je prends le bout le plus loin. C’est aussi le plus long. Quel dommage.',
      'Vous travaillez, je travaille. Je vous préviens, j’ai dormi.',
      'Un papier. Il traînait encore. C’est fou, ce qui traîne, autour de vous.',
      'Duchesse a une revanche à prendre. Ne me demandez pas laquelle.',
    ],
  ],
}

// ---------------------------------------------------------------- 2. clues
export const rules2 = {
  open: 'Fouille les tas. Plus tu es près, plus ça chauffe.',
  sweep: 'Passe avant le balai : ce qu’il ramasse est abîmé.',
  bait: 'Lâche un papier par terre pour attirer le balai.',
  decoy: 'Ton flair se trompe aussi. Fie-toi aux témoins.',
  cart: 'Vide le chariot avant qu’il arrive au feu.',
  lunch: 'Attire le balai deux fois plus loin du chariot.',
}
export const twists = {
  feuilles: 'Deux fois plus de tas, mais deux papiers par tas.',
  sable: 'Tout est sous le sable. Fouiller prend plus de temps.',
  eboulement: 'À chaque secousse, les tas changent de place.',
  vent: 'Le vent pousse tes papiers. Vise avant de lâcher.',
  brume: 'La brume coupe ton flair. Attends la bouffée.',
  pluie: 'La pluie lave les indices. Ne traîne pas.',
  crue: 'Les tas flottent. Suis-les en fouillant.',
  tour: 'D’en haut, il voit chaque papier, et son chariot.',
}
// What the weather does to a man with a broom.
export const skies = {
  feuilles: 'Elles attendent que je sois passé. Je les ai vues attendre.',
  sable: 'Sous le sable, il y a du sable. C’est moral, comme métier.',
  eboulement: 'La rue remue. Ne touchez à rien, elle essaie de se ranger.',
  vent: 'Le vent me refait la rue à l’envers. On se connaît, lui et moi.',
  brume: 'On n’y voit rien. C’est reposant. Tout a l’air propre.',
  pluie: 'Il pleut sur Duchesse. Je vais m’abriter. Souvent.',
  crue: 'Je balaie de l’eau. Ne dites rien.',
  tour: 'D’ici, je vois toute la rue. Le moindre papier. Pauvre de moi.',
}
export const search = {
  cart: 'Dans le chariot', swept: 'balayé', next: '{n} y va', bag: 'Papiers en poche : {a}', away: 'Éloigne {n} du chariot, puis fouille.', blind: 'Trop loin. D’ici, {n} ne verra pas un papier.', one: '{a} endroit à fouiller', many: '{a} endroits à fouiller',
  target: 'Chariot', washed: 'La pluie a lavé « {l} ».', hello: 'Oui ? Je travaille.',
}
export const flair = { name: 'Flair', detail: 'Le détail', cart: 'Chariot, jusqu’au feu', sweeping: 'Balayé' }
export const acts = { dig: 'Fouiller', bait: 'Lâcher un papier', talk: 'Parler', cart: 'Fouiller le chariot', look: 'Refermer', turn: 'Tourner l’indice', none: 'Plus de papier' }
export const junk = [
  { name: 'Sandale gauche', line: 'Une sandale gauche. Elle n’accuse personne. Elle attend.' },
  { name: 'Moustache', line: 'Une fausse moustache. Ou une vraie, tombée. Mieux vaut ne pas savoir.' },
  { name: 'Liste de courses', line: 'Une liste de courses. « Navets, navets, navets. » Quelqu’un va mal.' },
  { name: 'Peigne', line: 'Un peigne à deux dents. Son propriétaire a dû s’adapter.' },
  { name: 'Caillou', line: 'Un caillou. Tu le retournes. L’autre côté du caillou.' },
  { name: 'Bouchon', line: 'Un bouchon sans bouteille. Quelque part, une bouteille panique.' },
  { name: 'Dent de lait', line: 'Une dent de lait dans un papier. Elle vaut une pièce, au bon guichet.' },
  { name: 'Poème', line: 'Un poème d’amour. Il rime avec « poireau ». Tu le remets, par respect.' },
  { name: 'Grelot', line: 'Un grelot muet. Le chat a gagné.' },
  { name: 'Demi-galette', line: 'Une demi-galette. Tu cherches l’autre moitié un peu trop longtemps.' },
  { name: 'Cuillère', line: 'Une cuillère tordue. Elle a connu un pot de miel en hiver.' },
  { name: 'Ticket', line: 'Un ticket numéro 412. On en est au 9.' },
  { name: 'Plume', line: 'Une plume. L’oiseau nie tout.' },
  { name: 'Bouton', line: 'Un bouton de manteau. Encore très attaché à son fil.' },
]
// These smell as strongly as a clue.
export const stinkers = [
  { name: 'Fromage', line: 'Un fromage oublié. Ton flair te présente ses excuses.' },
  { name: 'Chaussette', line: 'Une chaussette. Elle tient debout. Elle a l’air de t’attendre depuis l’hiver.' },
  { name: 'Radis fermenté', line: 'Un radis fermenté, dans son jus. Tes yeux pleurent, mais pas de tristesse.' },
  { name: 'Hareng', line: 'Un hareng emballé avec soin. Quelqu’un comptait revenir. Quelqu’un a bien fait de renoncer.' },
  { name: 'Baume', line: 'Un baume pour les genoux. Il soigne aussi les murs, vu l’odeur.' },
  { name: 'Œuf', line: 'Un œuf de l’année dernière. Tu le reposes comme on repose un œuf de l’année dernière.' },
]
export const found = 'Trouvé'
export const wornLabel = 'Balayé avant toi'
export const freshness = 'D’après la poussière, ça date de la {v} veille.'
export const spoiledNote = 'Le reste est parti dans la pelle.'
export const sweeps = {
  zone: ['Cap sur « {l} ». Duchesse, au travail.', 'On m’a parlé de « {l} ». En mal. J’y vais.', '« {l} ». Je n’en dors plus. J’arrive.'],
  // Not such an accident: he says so at the very end.
  sali: ['Voilà. C’était par terre, ça faisait de la peine à voir. C’est propre.', 'Il y avait une chose, là. Elle allait mal tourner. Je l’ai tournée dans la pelle.', 'Oui, j’ai vu ce que c’était. Justement.'],
  papier: ['Un papier ! Qui jette encore des papiers ?', 'Ah non. Pas là. Pas après ce que je viens de faire.', 'Duchesse, demi-tour. C’est grave.', 'Il est tout froissé. Il a dû souffrir.', 'Blanc sur gris. On ne voit que lui.', 'Encore un. Ils se donnent le mot.', 'Je le sens d’ici. Il me regarde.'],
  propre: ['Même le dessous. Surtout le dessous.', 'Un tas, c’est de la poussière qui s’organise.', 'Propre. Vous pouvez manger là. Ne le faites pas.'],
  abri: ['Il pleut sur Duchesse ! Elle déteste ça. Pause.', 'La paille mouillée, ça pleure. On attend.'],
  secousse: ['Tout est à refaire. Tout. J’en suis presque content.', 'La rue a bougé. C’est de la mauvaise volonté.'],
  found: ['Vous ramassez aussi ? Méfiez-vous. On commence par un, et ça prend toute la vie.', 'Vous l’avez eu avant moi. Bon. J’accélère.'],
  rolling: ['Doucement, Duchesse. On transporte du fragile.', 'La roue grince. C’est sa façon de chanter.', 'Encore un peu, et ce sera comme s’il ne s’était rien passé.', 'Ne me suivez pas. C’est un convoi.'],
  slow: ['Vous cherchez, ou vous visitez ?', 'Si vous ne bougez plus, je balaie autour. Puis dessous.'],
  touche: ['Pas touche à la benne ! C’est une benne nommée !', 'On ne fouille pas dans mon chariot. On y dépose, avec émotion.'],
  feu: ['Tenez, il restait ça. Le feu n’en a pas voulu.'],
  cart: ['Celui-là, je l’ai eu le premier. Au feu, et on n’en parle plus.', 'Celui-là est dans la benne. Pendant que vous faisiez votre tête qui réfléchit.', 'Un de moins par terre. Ne courez pas, vous allez glisser, c’est propre.'],
  lunch: ['Mes boulettes. On a touché à mes boulettes.', 'Pas les boulettes. Pas deux fois dans une vie.', 'J’avais changé de couvercle, exprès. Vous avez trouvé quand même.'],
}
export const chats = [
  { text: '« C’est un très beau balai. »', reply: ['Duchesse. Paille de riz, manche en frêne. Elle a fait trois pluies de cendres et un mariage.', 'Regardez-moi cette paille. Souple, mais avec des opinions.'] },
  { text: '« Il y a une tache, là-bas. Une grosse. »', reply: ['Grosse comment ? Non. Ne dites rien. Je veux la découvrir.'] },
  { text: '« Et vous, cette nuit-là, vous avez vu quelque chose ? »', reply: ['Moi ? On me demande de me pousser. On ne me demande pas ça. Laissez-moi finir ma rue.'] },
]
export const busy = 'Plus le temps de bavarder. Regardez-moi ce trottoir.'
export const failed2 = 'La rue brille. Plus un indice, plus une miette. On te demande de t’essuyer les pieds.'
export const all = 'Tout est dans le carnet.'
export const intact = ['Et propre avec ça. Vous avez l’œil.', 'Vous les avez eus avant moi. Ça ne se reproduira pas.']

// ---------------------------------------------------------------- 3. the lie
export const rules3 = {
  open: 'Arrête-toi sur la phrase fausse, montre la preuve.',
  loop: 'Relis. Qui ment change un mot à chaque lecture.',
  again: 'Nouvelle version. Compare avec les témoins.',
  hiccup: 'Le hoquet ne désigne plus le mensonge.',
  blank: 'Les feuilles sont retournées. Lis-les une par une.',
  fast: 'La lecture va deux fois plus vite. Accroche-toi.',
  eaten: 'Une feuille honnête en moins. Relire coûte du crédit.',
  crossed: 'Une preuve ratée est rayée. Relis avant d’en montrer une.',
  lost: ['Cherche quel indice rend la phrase impossible.', 'Cherche qui était dehors, et à quelle veille.'],
}
export const drying = ['J’ai mis sa déposition à sécher. Un mensonge frais, ça bave.', 'J’ai apporté mes pinces. Les vôtres laissent des marques.', 'Lavée, pincée, alignée. Je prends goût à vos affaires.']
export const rewash = 'J’ai tout relavé, tout rependu. Ne me demandez pas si j’ai aimé.'
export const hedges = ['', ', je crois', ', disons', ', à peu près', ', si on veut']
// [before, [the word at each reading], after]
export const claims = {
  lie: [
    ['{l} ? ', ['Je n’y ai pas mis un pied', 'Je n’y ai presque pas mis un pied', 'J’y ai mis un pied, mais pas deux', 'J’y ai mis deux pieds, mais vite'], '.'],
    ['{l} ? ', ['Je ne connais pas', 'Je ne connais presque pas', 'Je connais de vue', 'Je connais, mais on ne se parle plus'], '.'],
    ['{l}, moi ? ', ['Je n’y vais jamais', 'Je n’y vais presque jamais', 'Je n’y vais que de dos', 'J’y vais, mais les yeux fermés'], '.'],
  ],
  other: ['{l}, oui, j’y passe ', ['tous les soirs', 'presque tous les soirs', 'un soir sur deux', 'quand il fait beau'], '. C’est mon chemin.'],
  calm: [
    ['J’ai bu ', ['un verre d’eau', 'deux verres d’eau', 'trois verres d’eau', 'toute l’eau'], ' et j’ai éteint la lampe.'],
    ['En rentrant, j’ai salué ', ['le chat', 'les deux chats', 'un chat ou un voisin', 'quelque chose de poilu'], '.'],
    ['J’ai dormi ', ['comme une pierre', 'comme un caillou', 'comme du gravier', 'comme du sable, par petits bouts'], '.'],
    ['Au réveil, ', ['tout était normal', 'tout était plutôt normal', 'tout avait l’air normal', 'j’ai évité de regarder'], '.'],
  ],
  second: ['Mais à la {v} veille, ', ['je ronflais', 'je ronflais déjà un peu', 'je m’entraînais à ronfler', 'je ronflais debout'], ', bien au chaud chez moi.'],
  after: [
    ['D’accord, j’ai mis le nez dehors ', ['une minute', 'cinq minutes', 'dix petites minutes', 'le temps qu’il fallait'], '.'],
    ['C’était pour prendre l’air. ', ['Je l’ai pris', 'Je l’ai rendu', 'Je l’ai emprunté', 'Il était à tout le monde'], '.'],
    ['Il faisait noir, j’ai compté ', ['mes pas', 'mes doigts', 'mes doigts deux fois', 'jusqu’à trois'], '.'],
    ['Et si j’ai couru, c’était ', ['pour le sport', 'pour la santé', 'pour voir', 'sans faire exprès'], '.'],
  ],
}
export const hic = ' Hic !'
export const tics = ['Hic ! Pardon. C’est le vent.', 'Hic ! Ça m’arrive quand il fait jour.', 'Hic ! On disait quoi ?']
export const water = 'Voilà. Un grand verre d’eau. Je n’ai plus rien à cacher. Hic. Zut.'
export const resume = 'Rien. Continue.'
export const verdicts = {
  close: ['Bonne preuve, mauvaise feuille.', 'C’est le bon objet. Cette phrase-là peut encore se tordre. Cherche celle qui casse net.'],
  tone: ['La phrase sonne faux, oui. Mais ça, ça ne le prouve pas.', 'Bonne feuille, mauvaise preuve.', 'Tu montres. On regarde. Il ne se passe rien.', 'Ça ne la fait même pas rougir, cette phrase.'],
  wrong: ['Et alors ? Moi aussi j’en ai un, chez moi. Continuez, je sèche.', 'Vous me montrez ça ? À moi ? C’est très joli.', 'Notez bien : la personne qui enquête se trompe. Avec un p. Ou deux.', 'Ça fait rire la rue. Pas fort. Mais elle rit.'],
  break: ['La feuille se déchire toute seule.', 'La pince lâche. La phrase tombe par terre.'],
  loops: ['La rue s’impatiente. Quelqu’un a sorti un tricot.', 'On entend un bâillement au troisième rang. Il n’y a que deux rangs.'],
  eaten: 'Celle-là ? Elle ne comptait pas. Mmf. Un peu sèche.',
  help: 'Attendez. J’ai vu {n} à la {v} veille. Je vous l’aurais dit avant. Si vous me l’aviez demandé autrement.',
  over: ['Bon. J’étais dehors. J’ai couru. Et je n’ai rien fait de plus que courir.', 'Voilà. Vous avez tout le linge. Il ne me reste que moi.'],
  honest: 'Personne n’a menti. C’est louche, mais c’est comme ça.',
  chain: '{n}, en voyant le fil, lève la main sans qu’on lui demande rien.',
  // From the bench: somebody you were good to, or somebody whose table you hit.
  friend: ['Non, pas « {i} ». Laissez. Vous avez été bien avec moi, tout à l’heure.', 'Psst. « {i} », rayez. Je vous devais bien ça.'],
  excuse: ['Laissez chercher. À moi, on a laissé le temps.', 'On se calme, là-dedans. Avec moi, c’était quelqu’un de poli.'],
  heckle: ['Tapez donc sur le fil. Ça marchait si bien, sur la table.', 'Et moi, on ne m’a même pas dit pardon, pour la table.'],
}
// The first torn sheet: what you do with it stays with both of them.
export const sheet = {
  ask: 'La feuille déchirée est à tes pieds. {n} ne la regarde pas. Très fort.',
  options: [{ id: 'plier', text: 'La plier sans la lire, et la rendre' }, { id: 'lire', text: 'La lire tout haut, jusqu’au bout' }, { id: 'balai', text: 'La pousser du pied vers le balai' }],
  row: { plier: 'Déposition rendue', lire: 'Déposition lue tout haut', balai: 'Déposition balayée' },
  // What the street, or the sweeper, makes of it.
  then: { lire: 'La rue adore. Elle en redemande.', balai: 'Vous me la donnez ? À moi ? Je vais la garder. Le papier, ça bouche les trous.' },
}
export const torn = {
  plier: 'Vous ne la lisez pas. Bon. Je m’en souviendrai.', lire: 'Jusqu’au bout ? Même la fin ? Très bien. Plus un mot.', balai: 'Au balai. J’ai mis une heure à l’écrire.',
  // In the theatre, when the second shadow crosses the screen.
  back: ['C’est moi, la deuxième ombre. Ne cherchez pas. Vous ne l’avez pas lue, ma feuille.', 'La deuxième ombre, c’était moi. Vous m’avez rendu ma feuille. Je vous rends ça.'],
  window: ['À la fenêtre, c’était {n}. Ne me demandez pas comment je le sais.', 'La fenêtre ? {n}. J’ai levé la tête au mauvais moment.'],
  absent: ['Le coussin vide, là, c’est {n}. On lit bien, chez vous. On lit fort.'],
  turned: ['{n} regarde le mur d’en face, là-bas. Toute la soirée. On lit fort, chez vous.'],
  patch: ['Personne n’a rien vu. J’ai bouché le trou avec votre feuille.'],
}
export const credit = 'Crédit'
export const failed3 = ['La rue applaudit la déposition. On demande même un rappel.', 'Plus personne ne t’écoute. Un enfant te propose de tenir ton pinceau.']
export const scraps = ['Tout ce papier par terre. Je vous entends casser, d’ici.', 'Ne jetez rien. Enfin si, jetez. Je suis là pour ça.']

// ---------------------------------------------------------------- 4. the accusation
export const rules4 = {
  open: 'Envoie en scène l’indice laissé à cette veille-là.',
  walk: 'Regarde bien comment l’ombre marche.',
  parade: 'Qui marche comme l’ombre ? Maintiens pour accuser.',
  bold: 'L’ombre vole un autre pas, sauf près des rideaux.',
  last: 'Choisis comment tu l’écoutes, celui-là.',
}
export const stageLines = {
  start: ['Asseyez-vous. Les grands derrière, les coupables devant.', 'J’ai retrouvé un vieil écran. J’ai fait la poussière. Longtemps.'],
  cue: ['L’ombre attend. Elle ne sait pas quoi faire de ses bras.', 'On vous écoute, à la mise en scène.', 'L’ombre regarde ses pieds. Elle improvise mal.'],
  right: ['Oui. Ça s’emboîte.', 'Voilà, ça coule tout seul.', 'Même les bâtons ont compris.', 'Ça, j’étais passé devant. Deux fois.', 'L’ombre respire mieux. Moi aussi.', 'Celui-là, il pesait. Je le sais, j’ai balayé autour.'],
  wrong: ['L’ombre glisse sur quelque chose qui n’était pas encore tombé.', 'L’ombre ramasse un objet qui n’existe pas, et le public le voit.', 'L’ombre entre par la fenêtre. Il n’y a pas de fenêtre.', 'Les bâtons s’emmêlent. On entend un gros mot derrière l’écran.'],
  junk: ['L’ombre tient {j} avec beaucoup de dignité. Ça ne prouve rien.', '{j} fait son entrée. Le public applaudit. L’enquête, non.'],
  patience: 'Public',
  bored: ['Un coussin vole. Un petit, pour prévenir.', 'Quelqu’un demande si on peut avoir la fin d’abord.'],
}
// Somebody else was up. Either they crossed the street, or they saw the shadow
// from a window, when the one who was seen and the one we look for are the same.
export const passer = {
  cross: {
    ask: '{v} veille. Une seconde ombre traverse la scène. Qui était dehors à ce moment-là ?',
    right: ['C’est bien {n}. L’ombre a même ses excuses toutes prêtes.', '{n}, oui. L’ombre passe vite et ne salue personne.'],
    wrong: ['{n} ? Avec ces épaules-là ? C’était {a}.', 'Elle s’arrête. On l’a prise pour {n}, elle est vexée. C’était {a}.'],
  },
  window: {
    ask: '{v} veille. Une fenêtre s’ouvre au-dessus de l’ombre. Qui t’a dit avoir vu quelqu’un ?',
    right: ['C’est bien {n}. Sans lumière, pour mieux voir.', '{n}, oui. J’ai entendu le volet. Il grince, je l’avais signalé.'],
    wrong: ['{n} ? Ce n’est pas son volet. C’était {a}.', 'La fenêtre claque. On ne confond pas {n} et {a}, là-haut.'],
  },
}
export const parade = {
  shadow: 'L’ombre de la nuit', accuse: 'Accuser', turn: 'Changer d’ombre', charge: 'Accusation',
  alibi: 'alibi', struck: 'hors de cause',
  hold: ['Attendez. On peut en discuter ?', 'Vous êtes en train d’appuyer, là ?', 'Ce bâton me tire dans le dos.'],
  slow: ['Encore un tour ? Très bien. J’ai des ampoules, mais très bien.', 'On marche, on marche, et personne n’applaudit.'],
}
// When nobody did it. {t}: the answer given by the quest.
export const nobody = {
  name: 'Pas de coupable', text: 'Chacun avait sa raison d’être dehors.',
  close: 'Classer l’affaire', charge: 'Affaire classée',
  rule: 'Qui marche comme l’ombre ? Personne, peut-être.',
  again: 'Compare encore, jusqu’à la dernière ligne.',
  hold: ['Attendez. Vous fermez ? Il me restait une chanson.', 'Sans coupable ? Et mes aveux, j’en fais quoi ?', 'Doucement. J’ai loué les coussins jusqu’à minuit.'],
  wrong: ['Raté. Je ne me moque pas, j’ai les deux mains prises.', 'Mes bâtons ne connaissent pas cette démarche-là.', 'Non. L’ombre est vexée, et moi aussi un peu.'],
  doll: 'La voilà, votre ombre. Du papier, de la colle, deux bâtons. Elle nie tout.',
  plain: 'Je lui ai essayé toutes les démarches de la rue. Aucune n’allait. J’ai cru que c’était la colle.',
  asked: 'Vous m’aviez demandé ce que j’ai vu, dans la rue. Des gens dehors, chacun pour son affaire. Et rien à ramasser derrière.',
  answer: 'C’est écrit dans votre carnet, tout en bas : « {t} »',
  pair: '{a} et {b} viennent de se regarder. Une seconde. Je n’avais jamais balayé ça.',
  last: 'J’avais écrit des aveux pour le coupable. Avec une excuse et une révérence. Je les garde, ça peut servir.',
}
export const gaitWords = {
  boite: 'boite d’une jambe', sautille: 'avance par petits bonds', traine: 'laisse traîner une jambe', recule: 'recule d’un pas tous les trois',
  penche: 'court penché en avant', balance: 'se balance comme une barque', pointe: 'lève les genoux très haut', guette: 'se retourne sans arrêt',
}
export const hurt = [
  'Je vous gardais une part de gâteau. Je vous la gardais.',
  'Je vais rentrer. Lentement, comme je marche. Vous aurez le temps de regretter.',
  'Demain, toute la rue me regardera les mains. Merci pour ça.',
]
export const bolder = ['Belle erreur. Continuez, on apprend beaucoup.', 'Applaudissez, voyons. C’était presque ça.', 'Prenez votre temps. J’ai toute la nuit. Enfin, je l’avais.']
export const coached = 'Regardez, elle {g}. Je le dis à vous. Les autres ne m’ont rien demandé.'
export const curtain = 'Une voix derrière l’écran'
export const failed4 = 'Le public est parti avec les coussins. Il ne reste que l’ombre, et elle s’ennuie.'
export const reactions = [
  'J’avais pensé au visage, à la voix, aux mains. Pas aux pieds.',
  'Trente ans que je marche comme ça. On ne me l’avait jamais fait remarquer.',
  'Bon. Je peux m’asseoir ? Maintenant qu’on sait comment je marche.',
]
// The last minute belongs to the man nobody called. The spare chair was his.
export const finale = {
  // By what you did with your feet, in the first minute.
  chair: [
    [
      'Vous aviez levé les deux pieds. J’ai dit que je vous en devais une. La voilà.',
      'Vous travailliez, alors je n’ai pas dérangé. Pourtant, la chaise était là.',
      'La chaise vide. Vous m’aviez demandé pour qui. Eh bien, c’était la mienne.',
      'Une chaise vide toute la journée. Tout le monde a tourné autour, vous aussi.',
    ], [
      'Deux pieds levés, ça se paie. Je garde tout pour la fin, comme les bons morceaux.',
      'Vous travailliez. Moi, j’ai épousseté la chaise. Quatre fois. Au cas où.',
      'Vous l’avez demandé, pour la chaise. J’ai fait semblant de réfléchir. Quel bonheur.',
      'Personne ne l’a prise, la chaise. Je surveillais. De loin, avec l’air de rien.',
    ],
  ],
  seat: ['Assieds-toi, Duchesse. Moi, je n’ai jamais su.', 'Assieds-toi, Duchesse. Moi, je m’entraîne chez moi. Je ne suis pas prêt.', 'Garde-moi la place, Duchesse. J’arrive. Dans une affaire ou deux.', 'Duchesse la première. Elle dit que c’est confortable. Je la crois.'],
  ask: ['Je balayais, cette nuit-là. D’un bout à l’autre. On commence comment ?', 'Cette nuit-là, je balayais. Je sais, je balaie toujours. À vous.', 'J’ai tout vu. J’ai même pris des notes, au dos d’un reçu. À vous de les mériter.'],
  options: { rassurer: 'Lui servir la dernière tasse de thé', presser: 'Taper du poing : « Et vous ne disiez rien ! »', taire: 'Poser le pinceau, et attendre' },
  reply: {
    rassurer: [['C’est froid. C’est très bien, froid. On ne m’a jamais rien servi, dans une rue.', 'joie'], ['Froid. Gardez-m’en une froide à chaque fois, si ça ne vous dérange pas.', 'joie']],
    presser: [['Je l’ai dit ! Trois fois ! On m’a répondu de repasser plus tard !', 'colère'], ['Allez-y, tapez ! Jamais personne ne m’a soupçonné de rien. C’est vexant, à force !', 'colère']],
    taire: [['Vous attendez. Vous êtes comme Duchesse, vous. On finit par tout lui dire.', 'peine'], ['Le silence, je travaille dedans. Vous allez perdre. Bon. Non.', 'ruse']],
  },
  // The same trick once more: he watched it work on somebody else.
  seen: {
    rassurer: 'Le coup du thé. Comme à {n}. J’étais derrière, avec la pelle. Ça marche même quand on le sait.',
    presser: 'Le coup de la table. Comme à {n}. J’étais derrière. J’ai compté : elle a pris moins fort que moi.',
    taire: 'Le coup du silence. Comme à {n}. J’étais derrière. Je me suis retenu de répondre à sa place.',
  },
  asked: 'Vous, vous m’aviez posé la question. Dans la rue. J’avais les deux mains prises.',
  why: ['Alors oui, j’ai balayé exprès. Pas tout. Juste ce qui allait faire mal pour rien.', 'Oui, j’ai encore balayé exprès. Un peu moins. Je vous voyais chercher.', 'Exprès, oui. J’en garde un peu dans ma bourse, à chaque affaire. Elle devient lourde.'],
  row: '{n} : témoin',
  keep: ['Celle-là, je la laisse.', 'Celle-là aussi. Ça commence à faire une collection.', 'Un peu à gauche. Voilà. Ne touchez plus à rien.'],
}
export const testimony = ['J’ai vu {n} passer deux fois. La deuxième, les mains vides.', 'J’ai levé mon balai pour laisser le passage. On ne m’a pas dit merci, alors je me souviens.']
// He never could leave a sheet of paper alone.
export const lastly = ['Et ces feuilles, là, en haut. Elles traînent, non ?', 'Vous en avez encore mis partout, en haut. Laissez. Je m’en occupe.', 'Ne bougez pas. Il y a de l’écriture sur vos nuages.']
export const tally = {
  title: 'Affaire classée',
  temoins: 'Témoins : {x} confidences sur {y}', indices: 'Indices : {x} intacts sur {y}', mensonge: 'Mensonge : crédit {x} %', fil: 'Fil de la nuit : {x} nœud', fils: 'Fil de la nuit : {x} nœuds',
  right: 'Accusation : juste du premier coup', none: 'Verdict : pas de coupable, du premier coup', wrong: 'Accusation : {x} personne blessée', wrongs: 'Accusation : {x} personnes blessées',
}
