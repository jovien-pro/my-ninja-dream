// Every French line of the night. {cible}, {mot} and the like are filled by dire().
// The hero has no gender: sentences turn around it.
export const gens = {
  capitaine: 'Capitaine Hatsuyo', dormeur: 'Nobuzô', allumeur: 'Shôbei', bavard: 'Bunkichi', oublieux: 'Kyûsaku', patient: 'Otokichi',
  oie: 'L’Adjudante', garde: 'Un garde', releve: 'La relève', guetteur: 'Le guetteur', escouade: 'Une escouade', linge: 'Un garde qui sèche',
}
export const majuscule = (s) => s.charAt(0).toUpperCase() + s.slice(1)
export const dire = (texte, mots = {}) => texte.replace(/\{([a-zA-Z]+)\}/g, (tout, cle) => mots[cle] ?? tout)

export const phases = [
  { name: 'Les semelles', goal: 'Observe les rondes, écoute le mot de passe, emprunte une cape.' },
  { name: 'Trois verrous', goal: 'La clé, les lanternes, la porte, dans l’ordre que tu veux.' },
  { name: 'Tout le monde debout', goal: 'La caisse sonne. Sors avant que le quartier te trouve.' },
]

// What the captain grows, names, and what her goose has eaten.
export const potager = {
  mots: ['Radis noir', 'Navet d’hiver', 'Poireau tordu', 'Citrouille timide', 'Oignon doux', 'Concombre amer', 'Chou farouche'],
  courges: ['Grand-Père', 'Monsieur Hiver', 'Petit Soleil'],
  repas: ['le chapeau', 'le rapport', 'la lettre d’amour'],
}

// Common to the three phases
export const rino = {
  doute: [
    'Il plisse les yeux. Recule.',
    'Il regarde vers toi. Deviens un mur.',
    'Il hésite entre toi et un chat. Aide-le à choisir le chat.',
    'Un pas de côté. Voilà. Maintenant, respire moins fort.',
    'Ne cours pas. Les gens honnêtes marchent, les autres courent.',
  ],
  alerte: [
    'Ils savent. Change de rue, change de toit, change d’air.',
    'Grimpe ! Un garde ne lève jamais la tête. C’est dans son contrat.',
    'Bon. On va appeler ça une diversion.',
    'File, et ne te retourne pas. C’est long et ça ne sert à rien.',
  ],
  passee: [
    'Ils ont conclu que c’était un chat. La prochaine fois, miaule.',
    'Ils rentrent dans le rang. Moi, j’ai vieilli de deux ans.',
    'Plus personne. Ils ont écrit « courant d’air » dans le rapport.',
  ],
  bruit: [
    'Je t’entends d’ici. Et je suis sur un toit.',
    'Cours loin d’eux, marche près d’eux. Dans cet ordre.',
    'Tes talons racontent toute ta vie. Marche.',
  ],
  chute: [
    'Plane avant de te poser. Là, on aurait dit une armoire.',
    'La rue a tremblé. Garde le saut appuyé, tu te poseras comme une plume.',
  ],
  plume: ['Joli. Même la poussière n’a rien remarqué.', 'Atterrissage de chat. Le chat est jaloux.'],
  toit: ['Les toits, très bien. Mais au pas. Les tuiles sont bavardes.', 'Bonne idée, les toits. Personne n’y range de garde.'],
  lent: [
    'Prends ton temps. Moi, je compte les pavés. Cent douze.',
    'Tu réfléchis ou tu dors ? Cligne une fois pour dormir.',
    'Ne reste pas là. Une ronde finit toujours par passer où l’on attend.',
  ],
  ronde: ['Quelqu’un vient de ton côté. Il a dit « j’ai un pressentiment ». Déplace-toi.', 'La ronde s’élargit vers toi. L’immobilité, ça intrigue.'],
  aube: 'Le ciel pâlit. On a une minute avant que les boulangers nous voient.',
  loin: 'Tu pars dans la mauvaise ville. Reviens vers les lanternes.',
  sorti: ['Il t’a mis à la porte par la manche. C’était presque tendre.', 'Dehors, avec un « et ne recommencez pas ». On recommence.'],
  phare: ['Le phare ! Sors de la lumière.', 'Celui-là voit aussi les toits. C’est le seul qui lève la tête.'],
  tonneau: 'Pas de toit convenable par ici. Je prends le tonneau. Ne le dis à personne.',
  // What the twist of the quest changes, said once. A story may keep quiet about it.
  regle: {
    feuilles: 'Des feuilles partout. Elles craquent sous le pied, et elles cachent qui ne bouge plus. À toi de voir.',
    sable: 'Le sable étouffe tes pas, et il les garde. Une trace fraîche, un garde la suit jusqu’au bout.',
    eboulement: 'Les tuiles ne tiennent plus à rien. Deux secondes par toit, pas trois.',
    vent: 'Écoute le vent. Quand la rafale passe, plus rien ne s’entend. Même toi.',
    brume: 'On ne voit pas à dix pas. Eux non plus. Mais dans la brume, un bruit va loin.',
    pluie: 'La pluie couvre tes pas. Pas les flaques. Les flaques racontent tout.',
    crue: 'Il y a de l’eau partout. Même au pas, tu clapotes. Garde tes distances.',
    tour: 'Ils ont sorti les phares, cette nuit. Ceux-là regardent aussi les toits.',
  },
}
export const garde = {
  curieux: [
    'Tiens. Un bruit.',
    'Qui va là ? Si c’est personne, qu’il réponde.',
    'Le vent n’a pas de talons, que je sache.',
    'Montre-toi, minou.',
    'J’ai entendu une semelle. Et les semelles, je connais.',
  ],
  rien: [
    'Rien. Comme tous les soirs. J’adore ce métier.',
    'C’était un chat. Grand, le chat.',
    'C’était mon ventre. Personne ne saura.',
    'Je note. Bruit : oui. Cause : la nuit.',
  ],
  alerte: [
    'Alerte ! Enfin, il se passe quelque chose !',
    'Un intrus ! C’est moi qui l’ai vu, notez-le !',
    'Par ici ! Non, par là ! Enfin, là où ça court !',
    'Halte ! J’ai dit halte ! Personne n’écoute jamais « halte ».',
  ],
  perdu: ['Envolé. On dira qu’ils étaient douze.', 'Perdu. Qui fait le rapport ? Pas moi, j’ai fait le dernier.', 'Il court vite, pour un chat.'],
  guetteur: ['Là ! Dans la lumière ! Quelqu’un de très éclairé !', 'Je l’ai ! Il est en plein dans mon rond !'],
  pris: ['Je te tiens ! Bon. Et maintenant, on fait quoi ?', 'Pris ! Quelqu’un a une corde ? Un lacet ?'],
  lacet: ['Maudit pavé. Non, pardon. Maudit lacet.', 'Rien vu, rien entendu. Sauf mon genou.'],
  traces: ['Des pas dans le sable. Et ils sont pressés, ces pas.', 'Une trace fraîche. On va voir qui est au bout.'],
}
export const echecs = {
  alertes: [
    'Les gardes te raccompagnent au coin de la rue. Poliment. C’est le pire.',
    'La capitaine a fait dessiner ton portrait. Il est flatteur. On recommence.',
    'Rinô ramasse ta sandale. « On reprend. Sans courir. »',
    'Trois sifflets et une oie. Même toi, tu te serais entendu venir.',
  ],
  aube: [
    'Le jour se lève sur un cambriolage très bien préparé et pas du tout commencé.',
    'Le boulanger ouvre et te dit bonjour. On reviendra ce soir.',
  ],
  loin: 'Rinô a attendu sur son toit. Puis il a plu. On recommence.',
  capitaine: 'La capitaine te rattrape, reprend sa caisse et corrige ta posture.',
}

// Phase 1
export const semelles = {
  ouverture: [
    'Le dépôt de la garde. {Cible}, c’est là-dedans. On entre les mains vides, on sort les mains pleines, et personne n’applaudit.',
    'Quatre rondes. Je ne connais pas leurs noms. Je connais leurs semelles, c’est plus honnête.',
    'Regarde-les d’abord. Un garde qu’on a bien regardé, c’est presque un ami. Un ami qui siffle.',
  ],
  encore: 'On reprend. Ils sont fatigués, tu es en pleine forme. Ne vérifie pas.',
  // One weakness per patrol, revealed by watching.
  marques: {
    clous: { nom: 'Le Clouté', dit: 'Semelles cloutées. Au bout de sa rue, il se tourne vers le mur et gratte un caillou. Trois secondes de dos, offertes.' },
    lacets: { nom: 'Les Lacets', dit: 'Lacets défaits. Il marche dessus toutes les vingt secondes et il insulte le pavé. Pendant ce temps, il ne voit rien.' },
    neuves: { nom: 'Les Sandales neuves', dit: 'Sandales neuves. Il ne regarde qu’elles. À huit pas, tu passerais avec une échelle.' },
    bottes: { nom: 'Les Grandes Bottes', dit: 'Les bottes de son grand frère. Elles couinent si fort qu’il n’entend plus rien. Même pas elles.' },
  },
  assez: 'Trois sur quatre, ça suffit pour travailler. Le dernier, ce serait pour l’honneur.',
  quatre: 'Quatre sur quatre. Tu viens de gâcher quatre carrières.',
  feu: 'Deux gardes, près du feu. Ils parlent, donc ils ne regardent pas. Approche au pas et retiens tout, même les bêtises. Surtout les bêtises.',
  frisson: ['Kyûsaku va se retourner. Il a froid dans le dos.', 'Le petit se retourne. Ne reste pas dans son regard.', 'Il a senti quelque chose. Lui, il sent tout, sauf quand c’est utile. Décale-toi.', 'Encore lui. Passe de l’autre côté.'],
  // The chat of the two guards: [who, line, effect]
  causerie: [
    ['patient', 'Mot de passe ?'],
    ['oublieux', 'On est de garde ensemble depuis six heures, Otokichi.'],
    ['patient', 'C’est exactement ce que dirait un intrus bien préparé.'],
    ['oublieux', '« {hier} ».'],
    ['patient', 'Ça, c’était hier.'],
    ['oublieux', '« {diner} », alors.'],
    ['patient', 'Ça, c’était ton dîner.'],
    ['oublieux', 'On change de feu ? Celui-là fume, et j’ai l’impression qu’il m’écoute.', 'marche'],
    ['patient', 'La capitaine choisit le mot dans son potager. Pense légumes.'],
    ['oublieux', 'Elle a donné un nom à sa courge. « {courge} ». Moi, elle m’appelle « vous, là ».'],
    ['patient', 'Et son oie a deux galons. Mardi, elle a mangé {repas} de Nobuzô. C’est lui qui s’est excusé.'],
    ['oublieux', 'Donc ce soir, c’est… Ça va me revenir. C’est vert ?'],
    ['patient', '« {mot} », Kyûsaku. « {mot} ». Je te l’écris dans la main ?'],
    ['oublieux', 'J’ai déjà la liste des courses, dans la main.'],
  ],
  fil: [['oublieux', 'Attends, j’ai perdu le fil.'], ['patient', 'Tu ne l’as jamais eu.']],
  suivre: 'Ils bougent. Suis-les au pas. On ne quitte pas une conversation pareille.',
  mot: '« {mot} ». Toute la sécurité du quartier tient dans un légume.',
  linge: 'Il te faut une cape. Trois sèchent par là. Avant de tirer, compte les pieds : un linge propre n’en a pas.',
  pinces: ['Les pinces à linge ont des grelots. Au pas.', 'Doucement. C’est la seule corde à linge musicale de la région.'],
  sechoir: ['Hé ! J’étais presque sec !', 'On ne tire pas sur les gens ! Enfin, pas par la cape !'],
  etendu: ['Il s’est étendu avec son linge. J’ai vu pire. Pas souvent.', 'Celui-là avait des bottes. Je dis ça, je regarde les chaussures.'],
  cape: 'Elle te va. Elle te va même un peu trop bien. Ne t’habitue pas.',
  recrue: 'Toi, là ! La recrue ! Tu es en retard et ta cape goutte. Au dépôt. Et le menton, plus haut.',
  hoche: 'Hoche la tête. Moins fort. On dirait que tu as dit oui à tout.',
}

// Phase 2
export const verrous = {
  ouverture: [
    'Trois verrous. La clé dort avec Nobuzô, les lanternes veillent avec Shôbei, la porte bavarde avec Bunkichi. Commence par qui tu veux.',
    'Avec la cape, tu fais une recrue. Une recrue marche. Si tu cours, tu redeviens un problème.',
    'Elle, la cape ne la trompe pas. Et l’oie a deux galons : elle est plus gradée que la moitié du quartier.',
  ],
  serment: 'Je connais mes recrues par leur prénom. Et mes prénoms, par cœur.',
  encore: 'La capitaine a recompté ses recrues. Elle en a une de trop. C’est nous.',
  grillee: 'La cape est grillée pour un moment. Reste loin des regards, ils oublient vite.',
  resteDeux: ['Un de moins. La suite ?', 'Un de moins. On respire, on continue.'], resteUn: 'Encore un, et la porte est à nous.',
  capitaine: [
    'Dos droit. Regard droit. Le reste, on verra.',
    'Qui a encore mis des pantoufles ?',
    'Une ronde, c’est un jardin. On passe, on arrache ce qui dépasse.',
  ],
  reconnue: ['Toi ! Je ne connais pas ton prénom !', 'Cette cape, oui. Cette tête, non.', 'Vingt-trois recrues. J’en compte vingt-quatre, et tu es la dernière.'],
  // The key
  dormeur: 'Nobuzô dort d’un œil. S’il ronfle, avance. S’il regarde, ne bouge plus. Ou plante-toi devant lui, sur les traces de pas, avec l’air de t’ennuyer : la relève, c’est ça.',
  ronfle: [
    'Rrrr… trois radis… quatre radis…',
    'Rrrr… je surveille… l’intérieur de mes paupières…',
    'Rrrr… non, capitaine… c’est le tabouret qui dormait…',
  ],
  regarde: ['Hein ? Je ne dormais pas. Je clignais longtemps.', 'Qui vive ? Personne ? Tant mieux.', 'J’ai tout vu. Rien, mais tout.'],
  gigote: ['Ça bouge ! La chose bouge !', 'Une recrue qui gigote ! Au garde-à-vous, la chose !'],
  tabouret: 'J’ai entendu. Je vais voir. Toi, tabouret, tu gardes la clé.',
  voila: 'Ah, la relève. Tiens, la clé. Le tabouret est tiède, profite.',
  cle: {
    vol: 'Tu lui as pris la clé et il a souri. Il doit rêver d’une augmentation.',
    leurre: 'Il a confié la clé à un tabouret. Le tabouret n’a pas résisté.',
    releve: 'Il t’a donné la clé, la place et son oreiller. Rends l’oreiller.',
  },
  // The lanterns
  allumeur: 'Quatre lanternes, et il faut les quatre éteintes. Shôbei les rallume, il y tient. Commence par le bout où il n’est pas. Ou vole sa burette d’huile, sur la caisse.',
  souffle: [
    'Le vent. Toujours le vent. Il a une dent contre moi.',
    'Ah non. Pas toi, petite. Tu étais la plus sérieuse.',
    'Encore ! Je vous avais pourtant parlé, mesdemoiselles !',
    'Deux fois la même ! Là, c’est personnel !',
  ],
  rallume: ['Voilà. Brille. Et ne me fais pas honte.', 'Doucement. Là. On y voit comme en plein jour, le jour en moins.', 'Ne pleure pas, c’est de l’huile.'],
  huile: 'Mon huile ? Où est mon huile ? Ne bougez pas, les filles, je reviens.',
  abandon: 'Très bien. Vivez dans le noir. Vous m’écrirez.',
  noir: { souffle: 'Noir complet. J’entends Shôbei leur demander pardon.', huile: 'Sans huile, un allumeur n’est qu’un homme triste. On lui rendra la burette.' },
  // The door
  bavard: 'Bunkichi garde la porte, et il parle. Approche au pas, écoute, et va te placer sur la bonne réponse. Ou fais du bruit plus loin : il adore aller voir.',
  questions: [
    'Ah, quelqu’un ! Halte. Enfin, bonsoir. Halte et bonsoir. Le mot de passe ?',
    'Dis, tu aides au potager ? Comment elle appelle sa courge, déjà, la capitaine ?',
    'Et mardi, l’Adjudante ! Qu’est-ce qu’elle a mangé à Nobuzô ? J’étais là, mais je parlais.',
    'Dernière question, personnelle. Est-ce que je parle trop ?',
  ],
  // The last question has no wrong answer: [answer, what he makes of it, 'bref'?]
  franchise: [
    ['Pas du tout', 'Ah, tu vois ! Alors il faut que je te raconte. Mon cousin avait une barque.'],
    ['Oui', 'Enfin quelqu’un d’honnête. Je vais être bref. Mon cousin avait une barque.', 'bref'],
    ['Pardon ?', 'Tu n’écoutais pas ? Mon cousin non plus. C’est comme ça qu’il a eu la barque.'],
  ],
  juste: ['Exact ! Tu vois, quand on discute.', 'Voilà. C’est agréable, quelqu’un qui suit.', 'C’est ça même. Je l’aurais dit plus longuement.'],
  faux: ['Ah non. Réfléchis, je t’attends, j’ai toute la nuit.', 'Faux. Mais dit avec aplomb. Recommence.', 'Curieux. Nobuzô a répondu pareil, et lui dormait.'],
  attend: ['Alors ? Je ne te presse pas. Enfin si, un peu.', 'Je peux répéter. J’aime bien répéter.'],
  souvenir: 'Le mot, c’était « {mot} ». Je l’ai écrit. Dans ma main à moi.',
  barque: [
    'Une barque, mais pas de rame. Alors il achète une rame. Et là, plus de barque.',
    'Bref, il épouse la rame. Enfin, la fille du marchand de rames. Oh, une étoile !',
    'On a tous une rame quelque part, au fond. Tiens, là-haut, tu la vois, celle qui clignote ?',
    'J’en étais où ? La soupe. Non, la barque. Regarde la lune, elle a sa tête.',
  ],
  partir: 'Le plus dur, avec lui, c’est de partir. Attends qu’il lève le nez, et recule.',
  vexe: ['Eh ! On ne part pas au milieu d’une barque !', 'Reste, j’arrive au passage avec la rame !'],
  poubelle: 'Un bruit ! Enfin quelqu’un !',
  porte: { mots: 'Il parle encore. Il ne sait pas que tu n’es plus là. Ne lui disons rien.', leurre: 'Il interroge un tonneau. Le tonneau l’écoute, lui.' },
  // The goose
  cou: ['L’Adjudante tend le cou. Ne bouge plus.', 'Plus un geste. Elle t’a dans l’oreille.'],
  onk: ['Onk !', 'Onk. Onk.', 'Onk onk onk !'],
  adoption: 'Elle s’assoit sur ton pied. Chez les gardes, ça vaut une médaille. Avec elle à côté, la capitaine ne te regardera même pas.',
  escorte: ['L’Adjudante est de sortie ? Bien. Qu’elle ne mange aucun rapport.', 'Adjudante. Recrue. Dans cet ordre.'],
  court: ['Elle n’aime pas courir. Elle le dit.', 'Doucement, elle a des petites jambes et une grande voix.'],
  // The parade
  releve: 'La relève ! Vingt-trois gardes, vingt-quatre places. Le trou est à ta taille. Glisse-toi dedans, ou disparais.',
  pas: ['Une, deux ! Une, deux ! Qui a dit trois ?', 'On chante ou on marche ? On marche. Dommage.', 'Le dernier rang, vous êtes combien ? On ne sait pas, chef !'],
  dedans: ['Gauche, droite. L’autre gauche.', 'Menton haut, œil vide. Parfait, tu as l’air d’avoir dix ans de métier.'],
  trottoir: ['Dans le rang, la recrue ! On ne visite pas !', 'Et celui-là, il regarde passer sa vie ?'],
  defile: 'Tu as défilé devant ton propre portrait. Avec le menton.',
  evite: 'Quarante-six bottes, et pas un nez en l’air. J’adore ce quartier.',
  coffre: 'La clé, le noir, la porte. Entre, et prends la caisse.',
  tic: '{Cible}. Enfin. C’est moi, ou la caisse fait tic ?',
  alarme: 'Ma caisse d’alarme. Quelqu’un a soulevé ma caisse d’alarme.',
}

// Phase 3
export const debout = {
  ordre: 'Debout ! Tous ! Et le mot de passe change : « {nouveau} » ! Pas dans la main, Kyûsaku. Dans la tête !',
  regle: 'Elle sonne toutes les {n} secondes. Entre deux coups, disparais. Sur le coup, sois à côté de plus bruyant que toi.',
  appel: 'Plus bruyant ? On m’appelle ?',
  inconnu: 'Rinô m’a promis un bol. Toi, je ne te connais pas, mais ta caisse me plaît.',
  encore: 'On reprend. La caisse est remontée, Takeru aussi.',
  trente: [
    'Nous sommes trente ! Trente et moi !',
    'Grosse voix : « Oui, chef ! » Petite voix : « Chef, j’ai peur ! » Tais-toi, le vingt-deux !',
    'Les archers à gauche ! Non, pas toi, tu n’as pas d’arc !',
    'Cent hommes, dites-vous ? Merci, je fais ce que je peux !',
  ],
  casseroles: 'J’ai accroché des casseroles un peu partout. Fonce dedans : elles crieront à ta place !',
  casse: ['Qui a laissé traîner une cuisine ?', 'On nous attaque à la casserole !', 'Ça vient de là-bas ! Ou alors, c’est prêt !'],
  vers: 'Takeru fait du bruit là-bas. Pour une fois, c’est utile.',
  couverte: [
    'Couverte. Personne n’entend une caisse à côté de Takeru.',
    'Le grand bruit a mangé le petit.',
    'Ils ont tous regardé Takeru. C’est le plus beau soir de sa vie.',
  ],
  couverteVent: ['Une rafale, pile dessus. Personne n’a rien entendu.', 'Le vent a emporté la sonnerie. On ne la réclame pas.'],
  onkCouvre: 'L’oie a répondu à la caisse. Ils cherchent une oie. On a une oie.',
  sonnee: ['Ils ont entendu. Ils viennent. Tous.', 'Ça a sonné. Change de rue, maintenant.', 'Elle a une belle voix, cette caisse. Dommage.'],
  bientot: ['Trois secondes. Trouve du bruit, ou prends de l’avance.', 'Elle va sonner. Je me bouche les oreilles.'],
  // Reversal: Takeru leads the crowd to the only way out.
  encoreUne: 'Ça marche ! Ils viennent voir ! Reste près de moi, cache-toi, et on leur refait le coup !',
  fuite: 'Ils arrivent ! Parfait ! Je les emmène loin d’ici ! Vers la sortie !',
  notre: 'C’est notre sortie, Takeru.',
  ah: 'Ah.',
  pleine: 'Bon. La sortie est pleine de gardes. Il va falloir les inviter ailleurs.',
  piege: 'Elle veut sonner ? Qu’elle sonne. Va sur la marque, attends le coup, et file avant qu’ils arrivent.',
  rondins: 'Moi, je ferme derrière. J’ai des rondins. Ne me demande pas pourquoi j’ai des rondins.',
  attends: ['Attends le coup. Attends.', 'Reste là. Oui, je sais que c’est bizarre.'],
  dehors: 'Maintenant ! Dehors, et sans dire au revoir !',
  dedans: 'Sors de là ! Moi, je ne vise pas, je lâche !',
  bois: 'Livraison de bois !',
  tas: ['On est combien, là-dessous ?', 'Quelqu’un est assis sur mon sifflet !', 'Ne bougez plus, je compte les jambes. Il y en a trop.'],
  ecrases: 'Quatre escouades sous un tas de rondins. Personne de blessé, à part l’orgueil.',
  rate: ['Ils ont changé d’avis en route. J’ai un deuxième tas. J’ai toujours un deuxième tas.', 'Raté. On refait. J’adore cette partie.'],
  barriere: 'La barrière. Ferme la cape, respire, et place-toi sur la bonne réponse. Vite, elle va sonner.',
  halte: 'Halte. Mot de passe.',
  toi: 'Toi d’abord',
  correct: 'Correct. C’est vexant, moi je ne l’avais pas.',
  avant: 'Ça, c’était avant la cloche. Cherche mieux, la recrue.',
  panique: 'Moi ? Euh. C’est vert. « {hier} » ? Passe. Et n’en parle à personne.',
  bruit: 'Et ça ? C’était quoi, ce bruit ?',
  // [answer, who replies, what they say, 'faux'?]
  ventre: [
    ['Mon ventre', 'oublieux', 'Ah, la soupe de la cantine. Moi, ça me fait pareil, mais plus grave.'],
    ['Quel bruit ?', 'oublieux', 'Tu vois, Otokichi, je ne suis pas le seul à ne rien entendre !'],
    ['L’alarme', 'patient', 'L’alarme ? Dans ton dos ? Reprends ta phrase depuis le début.', 'faux'],
  ],
  contenu: 'Dernière chose. Il y a quoi, dans la caisse ?',
  dedansCaisse: [
    ['Des radis', 'patient', 'Ceux de la capitaine ? Passe, passe. Et ne les secoue pas.'],
    ['La vérité', 'patient', '{Cible} ? Ha ! Elle est bonne. Allez, passe.'],
    ['Du linge', 'patient', 'Du linge qui sonne ? Je lave le mien autrement.', 'faux'],
  ],
  presse: ['On attend, la recrue. Kyûsaku a froid.', 'Réponds avant que j’oublie la question. Lui l’a déjà oubliée.'],
  file: 'Allez, file. Et mange quelque chose.',
  finale: 'La recrue ! C’est la recrue ! Fermez tout !',
  cours: 'Cours. Cette fois, tu as le droit.',
  frein: ['Poussez-vous ! Je ne trouve pas le frein !', 'Il n’y a pas de frein ! C’est pour ça qu’elle va vite !'],
  poursuite: ['Rends-moi cette caisse ! Et redresse-toi quand tu cours !', 'Ton prénom ! Donne-moi au moins ton prénom !', 'Belle foulée ! Arrête-toi !'],
  passager: ['Je peux marcher, vous savez.', 'Ça secoue. Je ne me plains pas, je décris.', 'C’est normal, que ça sonne ?', 'C’est encore loin ? Je demande pour mes genoux.'],
  // [who, line, what happens: cri, cloche, couve, table, rire]
  fin: [
    ['rino', 'Pose la caisse. Elle va sonner dans trois, deux…'],
    ['takeru', 'Elle s’est arrêtée. Pourquoi elle s’est arrêtée ?', 'cri'],
    ['rino', 'L’Adjudante a appuyé sur le bouton.', 'cloche'],
    ['takeru', 'Il y avait un bouton.'],
    ['rino', 'Dessous. En gros. C’est écrit « bouton ».', 'rire'],
  ],
  bilan: {
    parfait: 'Pas un sifflet de toute la nuit. Je ne le raconterai à personne, et ça va être très dur.',
    bien: 'Quelques sifflets. Ça fait une chanson. On a {cible}, c’est l’essentiel.',
    gros: 'On nous cherche dans cinq rues. Mais on a {cible}. Et une oie.',
  },
}

export const infos = {
  observe: 'Tu l’observes : {n} %', restent: 'Rondes observées : {n} sur {total}', ecoute: 'Tu entends tout. Reste hors de leur regard', sourd: 'Trop loin pour entendre. Entre dans le cercle', cherchent: 'Ils cherchent le bruit. Attends qu’ils reviennent', suis: 'Suis-les au pas jusqu’à l’autre feu',
  cape: 'Trois capes. Immobile devant celle sans pieds', grelots: 'Trois capes. Au pas, les pinces tintent',
  choisis: 'Choisis un verrou', cle: 'La clé : il ronfle, avance', bouge: 'La clé : il remue, arrête-toi', oeil: 'La clé : il regarde, ne bouge plus', debout: 'La clé : il est parti voir, prends-la',
  lanternes: 'Lanternes éteintes : {n} sur {total}', approche: 'Approche-toi de Bunkichi au pas', depart: 'Pars quand il lève le nez', nez: 'Il lève le nez. Recule !',
  rouge: 'Rouge : {a} · Bleu : {b} · Jaune : {c}', libre: 'Il est parti. Reste devant la porte pour l’ouvrir', defile: 'Le défilé : dans le trou, ou hors de vue', rang: 'Au pas, dans le trou', coffre: 'Reste devant la caisse pour la prendre',
  sonne: 'La caisse sonne dans {n}', takeru: 'Rejoins le vacarme de Takeru', attends: 'Reste sur la marque jusqu’au coup', sors: 'Sors de l’impasse !', barriere: 'Va à la barrière, au pas',
  reponds: 'Réponds : reste sur un rond', disTu: 'Tu dis : « {mot} »', cours: 'Cours jusqu’à la charrette', alertes: 'Alertes {n} sur {total}', rafale: 'Rafale : aucun bruit ne porte', cachette: 'Les feuilles te cachent',
}
export const reperes = {
  ronde: 'Ronde', feu: 'Le feu des gardes', linge: 'Corde à linge', cle: 'Nobuzô et la clé', lanterne: 'Lanterne', porte: 'La porte du dépôt', depot: 'Le dépôt',
  takeru: 'Takeru', piege: 'L’impasse', barriere: 'La barrière', sortie: 'La charrette', rang: 'La place vide',
}

// What a quest came to fetch: an id of the book, or plain words.
export function cible(options = {}, book = null) {
  const brut = String(options.target ?? 'la caisse').trim() || 'la caisse', qui = book?.people?.[brut], quoi = book?.items?.[brut]
  const nom = qui?.name ?? quoi?.name ?? brut
  return { nom, Nom: majuscule(nom), personne: qui ? brut : null }
}
// Everything a set of texts says aloud: [[role or null, line], …]. A line may be
// a plain sentence, or [role, sentence, effect]; an answer is not a line.
export function paroles(textes) {
  const out = [], role = (v) => typeof v === 'string' && /^[a-z]+$/.test(v)
  const lire = (v, cle) => {
    if (typeof v === 'string') { if (cle !== 'nom' && !role(v)) out.push([null, v]) } else if (Array.isArray(v)) {
      if (cle === 'franchise') v.forEach(([, texte]) => out.push([null, texte]))
      else if (cle === 'ventre' || cle === 'dedansCaisse') v.forEach(([, qui, texte]) => out.push([qui, texte]))
      else if (v.length > 1 && role(v[0])) out.push([v[0], v[1]])
      else v.forEach((x) => lire(x, cle))
    } else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) lire(x, k)
  }
  for (const bloc of ['rino', 'garde', 'semelles', 'verrous', 'debout']) lire(textes[bloc] ?? {}, bloc)
  return out
}

export const base = { phases, potager, rino, garde, echecs, semelles, verrous, debout, infos, reperes }
