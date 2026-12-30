// L'examen Jônin, « Rendre tout le monde ».
//
// Yorie prête huit enfants de la vallée noyée. Ils ont peur de l'eau, ils croient
// jouer, et il faut les rendre tous. Consigne : « J'en prête huit, j'en veux huit. »
//
// Faits lus : trois.yorie, trois.banc, liens.takeru.retour.
// Faits laissés :
//   jonin.gue     qui tenait la main de Koma au gué : koma (toi), takeru
//   jonin.lui     au milieu de la crue, ce que tu as crié à Takeru : couvrir, rappeler
//   jonin.sucre   le dernier sucre du sac : isao, koma, takeru
//
// Le compte. Un numéro, une note : l'air monte, revient, et s'arrête une marche
// avant la maison. Azu dit deux fois son numéro dans la manche 5 : personne ne
// ment mieux qu'une grande sœur.
const T = 'examen.takeru', I = 'examen.isao'
const A = 'examen.azu', D = 'examen.daigo', K = 'examen.toki', B = 'examen.kobo', P = 'examen.piro', M = 'examen.moko', S = 'examen.yatsu', O = 'examen.koma'

const enfant = (id, name, role, voice) => [id, { name, role, body: { look: id }, voice }]
export const people = Object.fromEntries([
  enfant(A, 'Azu', 'Numéro un, onze ans', 'Donne des ordres pour ne pas trembler. Finit les phrases des autres, surtout de sa sœur.'),
  enfant(D, 'Daigo', 'Numéro deux, une casserole', 'N’a pas peur, n’a pas envie. Les deux phrases veulent dire la même chose.'),
  enfant(K, 'Toki', 'Numéro trois, compte tout', 'Des chiffres exacts, dits très vite quand ça va mal.'),
  enfant(B, 'Kobo', 'Numéro quatre, des poches', 'Offre à manger avant de dire bonjour. Parle la bouche pleine.'),
  enfant(P, 'Piro', 'Numéro cinq, déjà parti', 'Commence bien ses phrases. Ne revient jamais les finir.'),
  enfant(M, 'Moko', 'Numéro six, tape dans ses mains', 'Rien, depuis la rivière. Deux coups dans les mains.'),
  enfant(S, 'Yatsu', 'Numéro sept, et ça le rend fou', 'Son nom veut dire huit. Il le précise.'),
  enfant(O, 'Koma', 'Numéro huit, cinq ans', 'Prend tout au pied de la lettre. Petite voix, réponses énormes.'),
])

export const talks = {}
export const foes = {
  // Deux fois le même : d'abord il joue, ensuite il ne joue plus.
  'examens.heron': { name: 'Takeru', role: 'Le héron', school: 'traveller', level: 5, person: 'examen.takeru', bulk: 6.4, fury: 0.17 },
  'examens.passeur': { name: 'Takeru', role: 'Il ne joue plus', school: 'traveller', level: 8, boss: true, person: 'examen.takeru', bulk: 5.6, fury: 0.3 },
}

// Une phrase : [qui, texte, humeur].
export const cris = {
  // ------------------------------------------------- 1. Au voleur !
  vol: {
    ouvre: [
      [I, 'Huit enfants, seize chaussures. Et des lacets qui traînent. Aidez-moi, s’il vous plaît, je n’ai que deux mains.', 'calme'],
      [I, 'Vous partez de la barrière, vous touchez le grand saule, de l’autre côté de l’eau, et vous revenez.', 'calme'],
      [K, 'De l’eau.', 'peur'],
      [D, 'J’y vais pas. J’ai pas peur. J’ai pas envie.', 'colère'],
      [S, 'Moi, on m’a donné le sept. Mon nom veut dire huit. Tant que c’est pas réparé, je ne bouge pas.', 'colère'],
      [O, 'C’est moi, huit.', 'joie'],
      [I, 'Ça fait une heure. J’ai montré le plan, j’ai même souri. Le sourire les a fait reculer.', 'épuisé'],
      [T, 'Il est à combien de pas de toi, son sac de sucre ?', 'ruse'],
    ],
    butLacets: 'Refais les lacets avant le départ.',
    noue: { gauche: 'Boucle de gauche', droite: 'Boucle de droite', serre: 'Serrer' },
    prends: 'Prendre le sucre',
    but: 'Prends le sac de sucre d’Isao.',
    cri: [
      [I, 'Mon sucre ! On a pris mon… Au voleur !', 'colère'],
      [I, 'Oh, non. Mon sucre. Qui donc pourrait courir assez vite. Je me le demande.', 'ruse'],
      [A, 'Piro, tout droit ! Moko, aux draps ! Les voleurs, ça tourne toujours au coin de la rue. Moi, je prends les coins.', 'ruse'],
      [P, 'Et moi, je…', 'joie'],
    ],
    regle: 'Laisse-toi attraper par les huit. Sans qu’ils voient que tu fais exprès.',
    // Ce que Takeru crie depuis le puits, pour celui qui reste.
    aide: {
      0: 'Azu attend derrière un coin ! Prends tes virages au ras du mur, elle adore ça !',
      1: 'Daigo bloque le passage, là-bas ! Il attend qu’on lui rentre dedans ! Prends de l’élan !',
      2: 'Toki fait dix pas, et elle s’arrête pour les noter ! Reste devant elle, mais marche !',
      3: 'Kobo ne se lèvera pas tant qu’il a un biscuit ! Alors occupe-toi du biscuit !',
      4: 'Piro sait courir, il ne sait pas tourner ! Va tout droit !',
      5: 'Tu entends les mains ? Moko est dans les draps ! Passe tout près !',
    },
    pris: {
      0: [[A, 'Toujours à la corde, les voleurs. Toujours.', 'joie']],
      1: [[D, 'C’est la casserole qui a gagné. Moi, j’étais juste dessous.', 'joie']],
      2: [[K, 'Quarante-six pas ! J’aurais dit quarante-quatre, mais tu triches avec les jambes.', 'joie']],
      3: [[B, 'Je t’ai ! Rends mon… Non, garde. Coupe-le en deux. Voilà. On est quittes.', 'joie']],
      4: [[P, 'Je t’ai ! Attends. On jouait à quoi, déj…', 'joie']],
      5: [[A, 'Deux coups, ça veut dire : « Tu es à moi. » Elle parle très bien. Il faut écouter plus fort, c’est tout.', 'calme']],
    },
    daigo: [[D, 'Plus vite que ça. Là, ça compte pas.', 'colère'], [D, 'T’as freiné. J’ai vu tes pieds.', 'colère']],
    kobo: { prends: 'Chiper le biscuit', cri: [B, 'Hé ! C’était le dernier ! De cette poche !', 'colère'], las: [B, 'Trop loin. J’en ai un autre, de toute façon.', 'calme'] },
    expres: [
      [K, 'Tu as ralenti. J’ai compté tes pas. Tu as ralenti exprès.', 'doute'],
      [A, 'On n’est pas des bébés. Cours pour de vrai.', 'colère'],
      [S, 'C’est pas du jeu, si c’est toi qui décides de perdre !', 'colère'],
    ],
    toits: [S, 'Descends ! Sur les murs, ça compte pas !', 'colère'],
    compris: 'Ils ont compris que tu te laissais faire. Ils sont repartis s’asseoir.',
    piro: [[P, 'Je t’avais ! J’ai juste… continué !', 'joie'], [P, 'Bouge pas ! Enfin, si ! Enf…', 'joie']],
    // La chaussure.
    chausse: {
      perdue: [O, 'Attends ! Ma chaussure est restée !', 'peine'],
      but: 'Koma a perdu sa chaussure. Rapporte-la-lui.',
      ramasse: 'Ramasser la chaussure', rends: 'La lui remettre', enfile: 'maintenir : enfiler la chaussure', but2: 'Remets-lui sa chaussure.',
      scene: [
        [O, 'Elle est à Azu. Elle est trop grande exprès. C’est pour quand je serai grande.', 'calme'],
        [O, 'Y a de la paille dedans pour attendre.', 'joie'],
      ],
      loin: [O, 'Je peux pas courir avec toi si t’es plus là.', 'peine'],
    },
    haut: { 3: [S, 'Trois ! Encore quatre et c’est à moi !', 'joie'], 5: [S, 'Cinq ! Dépêchez-vous, un peu !', 'joie'] },
    deux: [
      [S, 'Six ! Alors le suivant, c’est sept, et après c’est huit. Vas-y, Koma. Attrape.', 'ruse'],
      [O, 'Non. C’est moi, huit. Vas-y toi.', 'colère'],
      [T, 'Ils veulent tous les deux finir. Débrouille-toi pour qu’ils t’attrapent en même temps !', 'joie'],
    ],
    but2: 'Fais-toi attraper par Yatsu et Koma. Les deux en même temps.',
    ensemble: [
      [S, 'Huit !', 'joie'],
      [O, 'Huit !', 'joie'],
      [S, 'Bon. Il peut y en avoir deux. Mais moi, c’est écrit dans mon nom.', 'doute'],
    ],
    puits: [
      [B, 'Il fond pas, le tien ? Le mien, il fond.', 'joie'],
      [I, 'Je les vois ! Ils sont au puits ! Rendez-moi ce sac, ou je cours !', 'colère'],
      [A, 'Il court ! Par le portail ! Tous !', 'joie'],
    ],
    but3: 'Cours ! Tout droit, vers le portail !',
    // La flaque. Personne n'explique rien.
    flaque: [
      [T, 'Alors ? Qui est le premier à me mouiller les…', 'joie'],
      [D, 'J’ai pas envie.', 'peur'],
      [O, 'Toi, tu passerais où ?', 'peur'],
    ],
  },

  // ------------------------------------------------- 2. À la queue leu leu
  file: {
    ouvre: [
      [A, 'Dans l’ordre. Un devant, huit derrière, et personne ne lâche le manteau de personne.', 'calme'],
      [O, 'Moi, je mets mes pieds où il y avait les tiens. S’il y a de l’eau, je m’arrête.', 'doute'],
      [I, 'Et mon sucre ?', 'épuisé'],
      [B, 'Il est en sécurité, monsieur. Il est dans nous.', 'joie'],
    ],
    ferme: {
      oubli: [T, 'Passe devant, je ferme avec la lampe. S’ils s’assoient, je m’assois. J’ai de l’expérience.', 'ruse'],
      retour: [T, 'Passe devant, je ferme avec la lampe. On a dit les huit. Alors je les compte aussi, par la fin.', 'calme'],
    },
    but0: 'Passe devant chacun. Ils s’accrochent.',
    butFin: 'Compte les pierres du gué.',
    pierre: 'regarder plus loin',
    but: 'Contourne l’eau par les jardins. Ils marchent exactement où tu marches.',
    compte: '« Comptez-vous ! »',
    main: 'Tendre la main',
    // Une phrase par endroit, dite une seule fois.
    route: {
      depart: [K, 'Douze, treize, quatorze. Un pas à toi, c’est deux à moi et trois à Koma.', 'calme'],
      flaque: [D, 'Elle me regarde, cette flaque.', 'doute'],
      porte: [B, 'Des haricots. On peut en prendre un ? C’est pas voler, si on dit merci au champ.', 'joie'],
      saut: [S, 'On a sauté tous pareil ! Encore !', 'joie'],
      bonsoir: [T, 'Il garde les choux tout seul depuis que le fermier est parti. Dites-lui bonsoir.', 'calme'],
      bonsoir2: [O, 'Il a pas répondu.', 'doute'],
      bonsoir3: [D, 'Il est mouillé. Il boude.', 'calme'],
      leger: [K, 'Trente et un, trente-deux. On fait moins de bruit, non ?', 'doute'],
      force: [T, 'Attends. Fais-les compter, pour voir.', 'doute'],
      pont: { oubli: [T, 'Ils savent tous qui est devant. C’est reposant.', 'calme'], retour: [T, 'De derrière, on voit tout le monde. J’aurais dû essayer avant.', 'calme'] },
    },
    // Celui qui s'arrête devant l'eau.
    stop: [
      [A, 'De l’eau. On s’arrête. Tout le monde s’arrête.', 'peur'],
      [D, 'J’ai pas envie.', 'peur'],
      [K, 'Quatre centimètres de fond. Non.', 'peur'],
      [B, 'Mes biscuits sont dans mes poches du bas.', 'peur'],
      [P, 'Je pourrais sauter. Je pourrais. J…', 'peur'],
      [A, 'Moko ne passe pas ! Reviens la chercher !', 'peur'],
      [S, 'Vas-y d’abord, toi. Ah non. C’est déjà fait.', 'peur'],
      [O, 'Tu as marché dedans. Moi, je peux pas.', 'peur'],
    ],
    vite: [A, 'Trop vite ! Le manteau a glissé !', 'colère'],
    haut: [B, 'C’est plus haut que moi, ça.', 'doute'],
    noeud: [[S, 'On est un nœud ! Personne ne bouge ! Qui a ma jambe ?', 'joie'], [O, 'C’est la mienne.', 'calme']],
    assis: 'Ils se sont assis tous les huit. On repart du dernier endroit sec.',
    trou: [
      [A, 'Cinq. Où est cinq ? Il était là, sa main était là !', 'peur'],
      [K, 'Moko le tenait par la ceinture. Elle a encore la ceinture.', 'doute'],
    ],
    perdu: ['Longe les maisons, vers la droite. Il y a un portillon au bout.', 'Coupe en travers, vers les planches. Les choux, on les saute.', 'La clôture est ouverte, là, juste avant les planches.', 'Tout droit, sur les planches. La rivière est au bout.'],
    but2: 'Piro a suivi un chat, de l’autre côté des haricots. Va le chercher, avec toute la file.',
    piro: [
      [P, 'Chut. Regarde. Elle en a que quatre, et elle les recompte tout le temps.', 'calme'],
    ],
    but3: 'Ressors par le trou de la clôture. Doucement, la file se retourne derrière toi.',
    but4: 'Suis les planches jusqu’à la rivière.',
    fin: [
      [K, 'Treize pierres.', 'peur'],
      [B, 'Elle est plus petite que l’autre fois.', 'peine'],
      [O, 'Elle dort, la rivière ?', 'peur'],
      [A, 'Oui. Alors on parle doucement.', 'calme'],
    ],
  },

  // ------------------------------------------------------------ 3. Les tortues
  gue: {
    ouvre: [
      [T, 'Deux mains, deux enfants. Tu en passes deux, j’en passe deux, et on revient chercher les autres.', 'calme'],
      [K, 'Il y en a treize, et trois qui bougent. Je les ai comptées, l’autre fois.', 'doute'],
      [D, 'Et si ça gronde ?', 'peur'],
      [T, 'On fait la tortue. Dos rond, tête dedans, et on attend que ça passe.', 'ruse'],
      [D, 'Elles savent nager, les tortues.', 'doute'],
      [T, 'Voilà. Tu vois bien.', 'calme'],
    ],
    butTortue: 'Montre-leur la tortue.',
    butLache: 'Ils sont de l’autre côté. Rends-leur leurs mains.',
    lacher: 'Lui lâcher la main',
    butNombre: 'Compte-les.',
    compter: 'Comptez-vous !',
    pieds: 'Regarder ses pieds',
    butAssis: 'Assieds-les sur le tronc, dos à la rivière.',
    asseoir: 'L’asseoir',
    but: 'Choisis les deux enfants que tu fais traverser.',
    but1: 'Encore une main de libre.',
    prendre: 'Prendre la main',
    // Ce que dit chacun quand tu lui prends la main. Moko, elle, serre deux fois.
    prend: [
      [A, 'Je peux passer toute seule. Mais si ça t’aide, d’accord.', 'calme'],
      [D, 'La casserole, je la garde. Si je tombe, je flotte.', 'doute'],
      [K, 'Tu as la main froide. Moi aussi. Ça s’annule.', 'calme'],
      [B, 'Attends, je change mon biscuit de poche. Voilà. Celle-là est pour toi.', 'joie'],
      [P, 'On court ? On court pas. D’accord. Mais on pourrait.', 'joie'],
      [A, 'Elle a serré deux fois. Ça veut dire oui.', 'calme'],
      [S, 'Si je glisse, tu glisses ? Bon. Alors on glisse pas.', 'doute'],
      [O, 'J’ai mes deux chaussures. C’est pas la peine de regarder.', 'doute'],
    ],
    regle: [T, 'Quand une main tremble, tu serres. Pas trop fort. C’est tout ce que je sais faire, et ça marche.', 'calme'],
    but2: 'Serre la main qui tremble, puis saute quand les deux sont calmes.',
    sauter: 'Sauter',
    tortue: 'La tortue',
    // En chemin, quand tout va bien.
    route: [
      [A, 'Toki dit que la troisième bouge. Je préfère prévenir. Pas pour moi.', 'calme'],
      [D, 'Tu peux tenir la queue de la casserole, aussi. Ça fait une main de plus.', 'calme'],
      [K, 'Quatre. Cinq. Si je parle, c’est que je compte. Si je me tais, c’est grave.', 'doute'],
      [B, 'On est au milieu. C’est là qu’on goûte, normalement.', 'joie'],
      [P, 'J’ai vu un poisson. Il m’a vu aussi. On a rien dit.', 'joie'],
      null,
      [S, 'Fais une tête drôle. Non, pas celle-là. Celle-là, c’est la tienne.', 'joie'],
      [O, 'Elles sont froides, tes pierres.', 'doute'],
    ],
    // Quand la main tremble trop fort.
    peur: [
      [A, 'J’ai pas peur. Je regarde très fort, c’est tout.', 'peur'],
      [D, 'Elle passe juste sous mon pied. Là. Juste dessous.', 'peur'],
      [K, 'J’ai perdu mon compte. Je sais plus où on est.', 'peur'],
      [B, 'Quand je mâche, j’ai moins peur. J’ai plus rien à mâcher.', 'peur'],
      [P, 'Ça bouge ! C’est moi, ou c’est la pierre ?', 'peur'],
      null,
      [S, 'Je rigole, mais c’est pour de faux.', 'peur'],
      [O, 'J’ai un pied qui glisse. Un seul.', 'peur'],
    ],
    serre: [
      [A, 'Aïe. Je suis pas une corde.', 'colère'], [D, 'Mes doigts ! J’en ai besoin, pour la casserole.', 'colère'], [K, 'Cinq doigts. Il m’en faut cinq.', 'colère'], [B, 'Tu écrases le biscuit.', 'peine'],
      [P, 'Aïe ! J’allais pas m’envoler.', 'colère'], null, [S, 'Aïe. Ha ! Aïe.', 'joie'], [O, 'Pas si fort. J’ai rien dit.', 'peur'],
    ],
    arrive: [
      [A, 'Voilà. J’espère que je t’ai aidé un peu.', 'calme'],
      [D, 'On dira à ma mère que c’était facile. Avec la casserole.', 'joie'],
      [K, 'Treize. Il y en avait bien treize.', 'joie'],
      [B, 'On peut goûter, de ce côté ?', 'joie'],
      [P, 'Encore ! Non. Pas encore.', 'joie'],
      [A, 'Moko demande si on la reprend au retour.', 'calme'],
      [S, 'J’ai presque pas crié. Toi non plus, d’ailleurs.', 'joie'],
      [O, 'Elles sont sèches. Toutes les deux.', 'doute'],
    ],
    gronde: [T, 'Ça gronde ! La tortue !', 'peur'],
    passee: [[T, 'Tout le monde a sa tête ?', 'calme'], [T, 'Encore une de moins.', 'calme'], [T, 'Je suis trempé jusqu’aux oreilles. Vous aussi ? Parfait.', 'ruse']],
    refus: [T, 'Il ne veut pas y aller. Attends-le. Serre un peu.', 'calme'],
    bouge: [T, 'La prochaine bouge. Ne restez pas dessus.', 'doute'],
    seul: { oubli: [T, 'J’en ai fait des dizaines, des gués. Toujours les mains vides. On s’ennuie, en fait.', 'calme'], retour: [T, 'La dernière fois que j’ai passé une rivière la nuit, personne ne m’a tenu la main. Je ne recommande pas.', 'calme'] },
    encore: [
      [T, 'Elle a pris deux doigts depuis tout à l’heure. On voit encore les pierres, mais il faut bien vouloir.', 'doute'],
    ],
    but3: 'Encore deux. L’eau passe par-dessus les pierres.',
    lampe: [[T, 'Plus de lampe. Bon. On fait à la main.', 'peur'], [T, 'Le moulin est allumé, là-bas. C’est tout droit vers le moulin.', 'calme']],
    mouille: 'Vous êtes tous les trois dans l’eau jusqu’au ventre. On retourne au bord, et on respire.',
    fin: [
      [A, 'Koma. Montre tes pieds.', 'doute'],
      [O, 'Ils sont dans l’herbe. Ils sont bien, là.', 'doute'],
      [T, 'Huit. Asseyez-vous sur le tronc, dos à la rivière. Je la surveille, moi.', 'calme'],
      [S, 'Le héron et la grenouille ! Tu avais promis, pour après la rivière !', 'joie'],
      [T, 'J’ai promis ça, moi ?', 'ruse'],
      [B, 'Tu avais juré sur mon biscuit.', 'calme'],
    ],
  },

  // --------------------------------------------- 4. Le héron et la grenouille
  heron: {
    ouvre: [
      [S, 'Il était une fois un héron qui avait très faim.', 'joie'],
      [P, 'Et une grenouille qui voulait pas.', 'joie'],
      [B, 'On a accroché un lampion chacun, ce matin. Ils s’allument quand c’est bien.', 'calme'],
      [T, 'Donc le héron, c’est moi. Évidemment. Viens, la grenouille, et tape fort. Ils adorent quand j’ai mal.', 'ruse'],
    ],
    but0: 'Fais la grenouille : saute, et les lampions s’allument.',
    saute: 'Sauter',
    butRecule: 'Recule. Il ne sait plus qui tu es.',
    butTourne: 'Recule. Il regarde derrière toi.',
    main: 'Prendre sa main',
    butSalue: 'Souris aux enfants. Ils n’ont rien vu.',
    saluer: 'Saluer',
    titre: 'Huit coups de suite, sans en prendre un : un lampion par coup.',
    but: 'Allume les huit lampions, deux fois.',
    // Le public, pendant qu'on se bat.
    public: [
      [S, 'Le héron lève la patte ! Il a des pattes partout !', 'joie'],
      [D, 'Mange-la, la grenouille ! Non, attends. On est pour qui ?', 'doute'],
      [K, 'Trois. Quatre. C’est bien, mais c’est pas huit.', 'calme'],
      [B, 'S’il tombe, on lui donne un biscuit. C’est dans la règle.', 'joie'],
      [A, 'Il fait exprès de rater. Je le vois. Ne le dites pas aux petits.', 'ruse'],
      [O, 'Elle saute bien, pour une grenouille.', 'joie'],
    ],
    pris: [
      [K, 'Raté. On recommence à un.', 'doute'],
      [P, 'Aïe ! La grenouille a mangé la patte !', 'joie'],
      [O, 'Mon lampion ! Il s’est éteint !', 'peine'],
      [S, 'Le héron a mordu ! Les hérons, ça mord !', 'joie'],
    ],
    un: [[S, 'Huit ! La grenouille est devenue énorme !', 'joie'], [T, 'Elle triche, votre grenouille. Encore.', 'joie']],
    deux: [S, 'Huit ! Et là, le héron, il s’envole !', 'joie'],
    pouce: [T, 'Pouce. Elle est fatiguée, cette grenouille. Je finis tout seul.', 'ruse'],
    // Il retombe, et les huit lampions s'éteignent.
    noir: {
      oubli: [
        [T, 'Bonsoir. C’est vous, qui avez laissé ces enfants dehors ?', 'calme'],
        [S, 'Ça, c’est pas dans l’histoire.', 'doute'],
        [B, 'C’est encore mieux.', 'joie'],
        [T, 'Derrière moi, les petits. Vous, vous reculez.', 'colère'],
      ],
      retour: [
        [T, 'Et là, le héron regarde derrière la grenouille. Longtemps.', 'peur'],
        [S, 'Ça, c’est pas dans l’histoire.', 'doute'],
        [B, 'C’est encore mieux.', 'joie'],
        [T, 'Alors il tape pour de vrai. Pour qu’elle tourne.', 'colère'],
      ],
    },
    titre2: { oubli: 'Il ne sait plus qui tu es. Tiens bon.', retour: 'Il ne joue plus. Suis son regard.' },
    but2: { oubli: 'Tiens bon. Il ne sait plus qui tu es.', retour: 'Il veut que tu regardes derrière toi.' },
    vrai: {
      oubli: [
        [T, 'Je ne vous connais pas.', 'colère'],
        [D, 'Il a changé la voix et tout.', 'joie'],
        [T, 'Il y en a huit. Je les ai comptés. Vous n’en aurez pas un.', 'colère'],
        [A, 'Moko veut partir. Attends, Moko. Ça finit bien, d’habitude.', 'doute'],
        [T, 'Comptez-vous, derrière !', 'peur'],
      ],
      retour: [
        [T, 'Tourne. Encore. Mets-toi où je suis.', 'colère'],
        [D, 'Il a changé la voix et tout.', 'joie'],
        [T, 'Souris. Ils nous regardent.', 'peur'],
        [A, 'Moko veut partir. Attends, Moko. Ça finit bien, d’habitude.', 'doute'],
        [T, 'Il en manque dix, des pierres. Tourne-toi, bon sang.', 'peur'],
      ],
    },
    nom: 'Crier son nom',
    noms: ['Takeru.', 'Takeru ! C’est moi, {nom} !', 'Takeru. Tu avais dit que tu tournerais la tête.'],
    voir: 'Regarder derrière toi',
    vu: 'Bien joué, le héron.',
    rend: {
      oubli: [
        [T, 'Quoi ?', 'doute'],
        [T, 'Pourquoi je te tiens comme ça ?', 'peur'],
        [T, 'Elle était là, la dernière fois, l’eau ? Aussi haut ?', 'peur'],
      ],
      retour: [
        [T, 'Depuis le premier lampion. Si je l’avais dit, ils auraient couru. Et là-dedans, on ne court pas.', 'peur'],
      ],
    },
    bravo: [S, 'Bravo ! Il est trop fort, en méchant !', 'joie'],
    salue: [T, 'Merci, merci. Le héron rentre chez lui. Tout le monde debout, tout doux, et on ne se retourne pas.', 'calme'],
    moko: [A, 'Elle, elle s’est déjà retournée.', 'peur'],
  },

  // ------------------------------------------------------ 5. Le compte est bon
  compte: {
    ouvre: [
      [P, 'On est dans du lait.', 'joie'],
      [K, 'Je vois plus mes pieds. Je les sens, mais je les vois plus.', 'doute'],
      [T, 'Chacun tient le manteau de devant. On compte, et on remonte au moulin.', 'calme'],
      [S, 'Derrière moi, c’est Koma. Elle tire tout le temps.', 'calme'],
    ],
    but0: 'Longe la file. Chacun doit tenir le manteau de devant.',
    donne: 'Lui donner le manteau de devant',
    but: 'Fais-les compter avant de partir.',
    compter: 'Comptez-vous !',
    bon: [T, 'Huit. Le compte est bon. On y va.', 'calme'],
    but1: 'Ils ont dit huit. Quelque chose cloche. Interroge la file.',
    demander: 'Demander',
    // Ce que répond chacun, dans la brume. Azu avoue, Moko montre du doigt.
    dit: [
      null,
      [D, 'Moi, je suis deux. Devant moi, ça a parlé deux fois.', 'doute'],
      [K, 'Le huit, il était tout près du un. C’est pas sa place.', 'doute'],
      [B, 'J’avais la bouche pleine. J’ai dit quatre quand même.', 'calme'],
      [P, 'Moi, je suis là. C’est rare, hein ?', 'joie'],
      null,
      [S, 'Elle me tenait le manteau. Ça tire plus. J’ai cru qu’elle était devenue légère.', 'peur'],
    ],
    encore: [T, 'Tu as entendu comme moi. Huit voix. Qu’est-ce qui ne va pas ?', 'doute'],
    aveu: [A, 'Elle m’a demandé de dire huit à sa place. Juste le temps d’aller et de revenir.', 'peine'],
    butAzu: 'Ne la gronde pas.',
    tete: 'maintenir : la main sur son épaule',
    pied: {
      koma: [A, 'Elle a laissé sa chaussure de l’autre côté. Elle a dit que tu avais senti son pied nu, et que tu n’avais rien dit.', 'peine'],
      vu: [A, 'Elle a laissé sa chaussure de l’autre côté. Elle a dit que tu avais regardé ses pieds, et que tu n’avais rien dit.', 'peine'],
      takeru: [A, 'Elle a laissé sa chaussure de l’autre côté. Elle a dit que Takeru avait vu son pied, et qu’il n’avait rien dit.', 'peine'],
    },
    garde: {
      oubli: [
        [T, 'Vas-y, toi. Moi, si je les perds de vue, je ne saurai plus qui je cherche.', 'peur'],
        [T, 'Je les fais compter. Tant que tu nous entends, tu sais où est le bord.', 'calme'],
      ],
      retour: [
        [T, 'Je l’ai vu, ce pied. J’ai cru qu’elle jouait. Vas-y.', 'peur'],
        [T, 'Je les fais compter sans arrêt. Tant que tu nous entends, tu sais où est le bord.', 'calme'],
      ],
    },
    but2: 'Appelle Koma, et avance vers sa voix.',
    appeler: 'Koma !',
    appels: ['Koma !', 'Koma ! Compte !', 'Koma, où tu es ?'],
    azu: [[T, 'Azu. Non.', 'colère'], [A, 'C’était pour aider.', 'peine']],
    loin: [
      [O, 'Elle flotte ! Elle flotte, je la vois !', 'joie'],
      [O, 'Attends-moi ! Pas toi. La chaussure.', 'doute'],
      [O, 'Elle va vers la roue.', 'peur'],
    ],
    presque: [O, 'Bouge pas. Je l’ai presque.', 'doute'],
    attraper: 'Attraper sa main',
    gauche: [
      [O, 'C’était la gauche.', 'peine'],
      ['hero', 'Tu es combien ?', null],
      [O, 'Huit.', 'peur'],
      ['hero', 'Alors monte.', null],
    ],
    but4: 'Parle-lui.',
    but3: 'Retrouve le bord à l’oreille. Ils comptent pour toi.',
    dos: [[O, 'Ils comptent jusqu’à sept.', 'peine'], [O, 'Tu vas le dire à Yorie, pour la chaussure ?', 'peur']],
    perdue: 'Le courant t’a rejeté au bord, sans elle. Elle appelle encore.',
    huit: [O, 'Huit ! Je suis là ! Huit !', 'joie'],
    cours: [T, 'Cours ! Ne regarde pas, cours !', 'peur'],
    but5: 'Saute sur la rive !',
  },

  // --------------------------------------------------------------- 6. La chaîne
  crue: {
    but: 'Tiens la corde. Tiens Koma.',
    ouvre: [O, 'Je tiens. Toi aussi, tu tiens ?', 'peur'],
    esquive: 'Penche-toi',
    tortue: 'Tortue !',
    passe: [
      [O, 'C’était une porte.', 'peur'],
      [O, 'Il y avait des traits dessus. Pour les grands et les petits.', 'peine'],
    ],
    gronde: [O, 'Ça gronde. On fait la tortue ?', 'peur'],
    touche: [
      [O, 'Tu tiens plus fort que ça, d’habitude.', 'peur'],
      [O, 'Me lâche pas. Je suis pas lourde.', 'peur'],
      [O, 'J’ai bu. C’est pas bon.', 'peine'],
    ],
    arrive: {
      oubli: [T, 'Je ne sais plus pourquoi je te connais. J’arrive quand même !', 'peur'],
      retour: [T, 'Je te l’avais dit, que je ne continuerais pas sans toi !', 'peur'],
    },
    but1: 'Takeru a laissé les sept sur la berge. Décide.',
    rappeler: 'Le renvoyer vers les sept',
    couvrir: 'Droite : lui tendre la main',
    rappel: {
      oubli: [
        ['hero', 'Retourne les tenir ! C’est un ordre !', null],
        [T, 'De qui ? Je ne sais même pas de qui !', 'colère'],
        [T, 'J’y vais. Ne lâche rien.', 'peine'],
      ],
      retour: [
        ['hero', 'Takeru ! Il y en a sept derrière toi !', null],
        [T, 'Tu fais exprès de compter juste.', 'colère'],
        [T, 'J’y vais. Ne lâche rien.', 'peine'],
      ],
    },
    couvre: {
      oubli: [['hero', 'Ta main !', null], [T, 'Je prends le haut. Ce qui arrive par la gauche, c’est pour moi.', 'colère']],
      retour: [['hero', 'Ta main !', null], [T, 'Si tu tombes, je tombe. C’est plus simple à retenir. La gauche, c’est pour moi.', 'ruse']],
    },
    but2: 'Donne la mesure : un numéro, un pas.',
    entrent: [
      [A, 'Il a dit : on ne sort pas de la file.', 'peur'],
      [D, 'On n’en sort pas. On avance.', 'peur'],
      [A, 'Donnez-vous la main. Un !', 'colère'],
    ],
    eau: [
      [D, 'Pas peur. Pas envie. Mais pas peur.', 'peur'],
      [K, 'Elle est à ma ceinture. J’en suis à deux cents gouttes.', 'peur'],
      [P, 'Regardez, je suis resté dans la file !', 'joie'],
      [S, 'Je suis sept ! Personne ne me prend pour huit, là !', 'peur'],
    ],
    six: [
      [B, 'Elle peut pas taper ! On lui tient les mains !', 'peur'],
      [P, 'Six ! Je l’ai dit pour elle !', 'joie'],
      [A, 'Non. C’est à elle.', 'peine'],
    ],
    vite: [K, 'Pas si vite ! J’ai qu’un pied par terre !', 'peur'],
    lent: [D, 'Et après ? C’est quoi, après ?', 'peur'],
    presque: [A, 'Koma ! Donne ta main ! Il me manque un pas !', 'peur'],
    casse: [O, 'La corde, elle fait un bruit.', 'peur'],
    trou: [A, 'Six ! Moko, c’est à toi !', 'peur'],
    moko: [M, 'Six !', 'colère'],
    sept: [S, 'Sept !', 'joie'],
    huit: [O, 'Huit !', 'joie'],
    butSix: 'Laisse-lui le temps. Tiens.',
    tiens: 'maintenir : tiens la corde',
    butTends: 'Il manque un bras. Le tien.',
    tends: 'Tendre Koma vers Azu',
    but3: 'Ils te tiennent. Remontez, à l’envers : sept, six, cinq.',
    butLeve: 'Relève-les, un par un.',
    leve: 'Lui tendre la main',
    lache: 'La corde t’a échappé. Koma n’a pas lâché, elle.',
    froid: [M, 'J’ai froid.', 'calme'],
    apres: [
      [B, 'Tu veux mon biscuit ? Il est devenu de la soupe.', 'peine'],
      [K, 'L’eau baisse. Je voyais quatre cailloux, j’en vois six.', 'calme'],
    ],
    lui: {
      rappeler: [T, 'Je t’ai obéi. Ne me redemande jamais ça.', 'peine'],
      couvrir: [T, 'J’avais un ordre. Il doit être arrivé à la mer.', 'ruse'],
    },
    rentre: [T, 'Debout. On rentre en file, et on compte à chaque caillou.', 'calme'],
  },

  // --------------------------------------------------------------- 7. Huit sont partis
  huit: {
    ouvre: [
      [I, 'Halte. Nom, nombre, et motif.', 'calme'],
      [A, 'Azu. On est ceux du sucre.', 'épuisé'],
      [I, 'Le nombre.', 'doute'],
      [D, 'On est fatigués. C’est pas un nombre ?', 'épuisé'],
      [I, 'J’ai entendu huit voix, à la rivière. Il y en avait une qui servait deux fois. Alors ce soir, on me les compte à la main.', 'doute'],
      [I, 'Je tiens la barre à hauteur d’enfant. Une main par tête, un numéro par main. Allez.', 'calme'],
    ],
    but0: 'Ramène-les jusqu’à la barre.',
    avance: 'Haut : marcher',
    but: 'Une main sur chaque tête, dans l’ordre.',
    touche: 'La main sur la tête',
    un: [A, 'Un. Je passe la première, et je les regarde arriver.', 'calme'],
    deux: [D, 'Ça, c’est la casserole. Moi, je suis en dessous.', 'joie'],
    ordre: [K, 'Trois, c’est moi. Quatre, c’est lui. Il faut un trois avant un quatre.', 'doute'],
    trois: [K, 'Cinq cent douze pas depuis le moulin. Treize avec celui-là.', 'joie'],
    quatre: [B, 'Doucement, j’ai mis le biscuit sous le calot. Il sèche.', 'doute'],
    lourd: [I, 'Pressez-vous un peu. C’est lourd, la rigueur.', 'épuisé'],
    rate: [P, 'Raté !', 'joie'],
    cinq: [P, 'Bon. Cinq. Mais je me suis laissé faire.', 'épuisé'],
    six: [
      [M, 'Six.', 'calme'],
      [M, 'Tu as la main froide.', 'calme'],
    ],
    encore: [
      [P, 'Cinq ! Encore cinq !', 'joie'],
      [I, 'J’ai un cinq de trop. Reprenez-le-moi.', 'épuisé'],
    ],
    sept: [S, 'Sept. Juste avant elle. C’est une bonne place, j’ai vérifié.', 'joie'],
    but1: 'Il en manque une.',
    manque: [
      [K, 'Sept.', 'doute'],
      [I, 'Il m’en faut huit.', 'peur'],
    ],
    rient: [B, 'Faut pas le dire. C’est trop bien.', 'joie'],
    souffle: {
      oubli: [T, 'Tu comptes avec les yeux. Essaie avec le dos.', 'ruse'],
      retour: [T, 'Ne te retourne pas d’un coup. Tu vas la réveiller.', 'ruse'],
    },
    dos: 'Passer la main derrière ton épaule',
    huit: [O, 'Huit.', 'calme'],
    trouve: [
      [A, 'Elle dort depuis le troisième caillou. Tu ne la sentais pas ?', 'joie'],
      ['hero', 'Si. J’ai cru que c’était la fatigue.', null],
      [I, 'Huit partis. Huit rentrés.', 'calme'],
      [I, 'Ma mine est cassée. Ne me regardez pas, je cherche ma mine.', 'peine'],
    ],
    but2: 'Takeru ferme la marche.',
    leve: 'maintenir : lever la barre',
    neuf: 'Neuf',
    entendu: [
      [T, 'Tu as dit quelque chose ?', 'doute'],
      ['hero', 'Non.', null],
      [T, 'Ah.', 'calme'],
    ],
    butPose: 'Pose-la. Ne la réveille pas.',
    pose: 'maintenir : la poser',
    butNappe: 'Une bannière pour huit.',
    tire: 'Droite : tirer la bannière',
    butPaires: 'Les chaussures, deux par deux.',
    paire: 'Ranger une paire',
    couche: [
      [I, 'La bannière des vainqueurs. Elle ne servait à personne.', 'calme'],
      [P, 'Dis, Takeru. Est-ce que l’eau, elle…', 'doute'],
      [T, 'Elle quoi ?', 'doute'],
      [T, 'Piro. Elle quoi ?', 'peur'],
    ],
    but3: 'Il reste un sucre au fond du sac.',
    donne: { isao: 'Le rendre à Isao', koma: 'Le glisser dans la main de Koma', takeru: 'Le donner à Takeru' },
    sucre: {
      isao: [
        [I, 'Un sur quarante. Je note : restitution partielle.', 'ruse'],
        [I, 'Merci. J’en prends un par examen, d’habitude. Pour tenir la main droite.', 'calme'],
      ],
      koma: [
        [O, 'C’est moi, huit.', 'calme'],
        [A, 'Je ne dors pas. Je ne dirai rien.', 'calme'],
      ],
      takeru: [
        [T, 'Toute la nuit que je cours derrière toi, et c’est ça, mon salaire ?', 'ruse'],
        [T, 'Je n’ai plus de main. Mets-le-moi dans la bouche, et on n’en parle jamais.', 'joie'],
      ],
    },
  },
}

export default { people, talks, foes }
