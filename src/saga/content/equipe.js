// Les trois missions de Kotoha se jouent à pied, avant même le premier bandeau.
// Elle tient les rendez-vous pour que chaque invité reste libre de rejoindre le joueur.
const rue = (x, z, name, r = 3) => ({ site: 'konoha', x, z, name, r })
const relais = rue(-1.2, 80.6, 'Muret du relais')
const atelier = rue(3.8, 6.6, 'Atelier du menuisier')
const banc = rue(-4, 90, 'Banc de la cour')
const lanterne = rue(0.6, 124, 'Sous la lanterne')
const passage = rue(0.4, 9.4, 'Rue des étals')
const signal = (mot) => ({ is: ['shinobi.signal', mot] })
const prive = { is: ['shinobi.envoi', 'prive'] }
const afficher = { is: ['shinobi.envoi', 'place'] }

export const people = {
  kotoha: { name: 'Kotoha', role: 'Apprentie imprimeuse', body: { kind: 5, seed: 136 }, voice: 'Lit à l’envers plus vite qu’à l’endroit. Ne supporte pas les fautes.' },
  'plume-grise': { name: 'Plume Grise', role: 'Faux courrier', body: { kind: 7, seed: 72 }, voice: 'Demande un reçu, même pour une gifle.' },
  'taille-douce': { name: 'Taille-Douce', role: 'Graveuse de faux cachets', body: { kind: 6, seed: 156 }, voice: 'Évalue ce que vaut une signature avant de dire bonjour.' },
  'maitre-plomb': { name: 'Maître Plomb', role: 'Patron des faussaires', body: { kind: 8, seed: 175 }, voice: 'Parle des gens comme de ses meilleures ventes.' },
}

export const quests = {
  'shinobi.releve': {
    kind: 'side', rank: 'D', title: 'La fausse relève', auto: true, if: { done: 'feuille.matin' },
    hook: 'Mission d’équipe avec Gaï et Lee. Dans Journal → Équipe, choisis jusqu’à deux alliés pour les combats.',
    steps: [
      { kind: 'talk', who: 'kotoha', at: relais, talk: 'shinobi.tampon', goal: 'Parle à Kotoha au muret du relais. Gaï et Lee ont reçu un ordre suspect.' },
      { kind: 'find', goal: 'Suis les traces des faux courriers entre le relais et le pont.', spots: [
        { at: rue(3.8, 79, 'Boîte bleue'), name: 'Empreinte retournée', note: 'Une semelle imprimée sur la boîte. Le talon est en haut. Quelqu’un a pris appui ici pour sauter le mur.' },
        { at: rue(-4.6, 59, 'Maison au volet'), name: 'Feuille froissée', note: 'Au recto, le faux ordre. Au dos, une lettre qui commence par « Maman, je rentre bientôt ». Une petite grenouille est dessinée dans la marge.' },
      ] },
      { kind: 'fight', foe: 'shinobi.plume', with: ['shinobi.sac'], at: rue(0, 54, 'Allée du pont'), goal: 'Arrête les deux faux courriers au pont et reprends le sac de lettres.' },
      { kind: 'talk', who: 'kotoha', at: rue(3.8, 51.8, 'Cercles de tonneau'), talk: 'shinobi.pli', goal: 'Ouvre le sac avec Kotoha et Lee au bord du pont.' },
    ],
    reward: [{ xp: 45 }, { money: 15 }, { start: 'shinobi.encre' }],
  },
  'shinobi.encre': {
    kind: 'side', rank: 'D', title: 'Le crapaud dans la marge',
    hook: 'Mission d’équipe avec Jiraiya. Un auteur reconnaît sa prose sur une lettre qu’il n’a jamais écrite.',
    steps: [
      { kind: 'talk', who: 'kotoha', at: passage, talk: 'shinobi.auteur', goal: 'Retrouve Kotoha, Jiraiya et Naruto dans la rue des étals.' },
      { kind: 'trial', game: 'code', at: rue(2.8, 12, 'Bac à copeaux'), goal: 'Ouvre le coffre des faussaires en trouvant les trois cloches du mot de passe.' },
      { kind: 'fight', foe: 'shinobi.graveuse', with: ['shinobi.gomme'], at: rue(0.4, -14, 'Haut de l’avenue'), goal: 'Protège le coffre de Taille-Douce et de son complice sur l’avenue.' },
      { kind: 'talk', who: 'kotoha', at: atelier, talk: 'shinobi.freres', goal: 'Montre les lettres à Sasuke et Itachi chez le menuisier. Kotoha y a installé sa presse.' },
    ],
    reward: [{ xp: 55 }, { money: 20 }, { start: 'shinobi.eclair' }],
  },
  'shinobi.eclair': {
    kind: 'side', rank: 'C', title: 'L’éclair et la lettre',
    hook: 'Mission d’équipe avec Minato et Kakashi. Neuf sacs de courrier vont quitter le village sous de fausses adresses.',
    steps: [
      { kind: 'talk', who: 'kotoha', at: banc, talk: 'shinobi.marque', goal: 'Rejoins Kotoha, Minato et Kakashi sur le banc de la cour du relais.' },
      { kind: 'trial', game: 'seal', at: rue(0.5, 109, 'Coin des chats'), goal: 'Relie les neuf sceaux à la marque centrale de Minato.' },
      { kind: 'fight', foe: 'shinobi.plomb', with: ['shinobi.encrier', 'shinobi.rouleau'], at: rue(0, 117.5, 'Allée de la porte', 5), goal: 'Bloque Maître Plomb et ses deux gardes avant la grande porte.' },
      { kind: 'talk', who: 'kotoha', if: prive, at: lanterne, talk: 'shinobi.porte', goal: 'Sous la lanterne de la porte, retrouve Kotoha et Naruto pour la première livraison.' },
      { kind: 'talk', who: 'kotoha', if: afficher, at: passage, talk: 'shinobi.affiche', goal: 'Rejoins Kotoha et Naruto dans la rue des étals pour afficher la liste des envois.' },
    ],
    reward: [{ xp: 75 }, { money: 30 }, { give: 'timbre-releve' }],
  },
}

export const items = {
  'timbre-releve': { kind: 'key', name: 'Timbre de la relève', text: 'Le premier timbre imprimé par Kotoha. Dans la marge, Naruto a fait pousser des sourcils au crapaud de Jiraiya.' },
}

export const foes = {
  'shinobi.plume': { name: 'Plume Grise', person: 'plume-grise', school: 'messenger', level: 1, fate: 'vide ses poches et réclame un reçu' },
  'shinobi.sac': { name: 'Le passeur de sacs', school: 'porter', level: 1, wave: true, fate: 'abandonne le sac et détale' },
  'shinobi.graveuse': { name: 'Taille-Douce', person: 'taille-douce', school: 'doublures', level: 2, fate: 'pose son burin sur le couvercle' },
  'shinobi.gomme': { name: 'Le gratteur', school: 'scribe', level: 2, wave: true, fate: 'recrache un morceau de papier' },
  'shinobi.plomb': { name: 'Maître Plomb', person: 'maitre-plomb', school: 'crieurs', level: 3, fate: 'rend les neuf clés en comptant à voix basse' },
  'shinobi.encrier': { name: 'L’encreur', school: 'scout', level: 2, wave: true, fate: 'jette son pot d’encre et recule' },
  'shinobi.rouleau': { name: 'Le rouleur', school: 'patrol', level: 2, wave: true, fate: 'se cache derrière son chariot' },
}

export const talks = {
  'shinobi.tampon': { who: 'kotoha', start: 'ordre', nodes: {
    ordre: {
      say: [
        ['shinobi.guy', 'Lee ! Combien de fois t’ai-je ordonné de prendre un jour de repos ?', { mood: 'colère' }],
        ['shinobi.lee', 'Une fois, maître Gaï. Ce matin. J’ai encadré la lettre.', { mood: 'joie' }],
        ['kotoha', 'Tu as surtout encadré une contrefaçon. Montre le cachet à la lumière.'],
        ['hero', 'La feuille est à l’envers.'],
        ['kotoha', 'Mon premier tampon. J’avais huit ans. Je l’ai jeté hier, avec un tas de brouillons.'],
        ['shinobi.guy', 'Deux courriers ont pris la relève de Lee pendant sa sieste. Ils sont partis avec tout le courrier du pont.'],
        ['shinobi.lee', 'J’étais réveillé, maître. J’avais trop peur de mal me reposer.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Ils ont laissé des traces ?'],
        ['kotoha', 'De l’encre rouge, jusqu’à la boîte bleue. Après, elle disparaît.'],
        ['shinobi.guy', 'Lee et moi, on couvre les toits. Pour le pont, tu commandes. Comment ton équipe saura que c’est toi qui donnes les ordres ?'],
      ],
      pick: [
        { text: 'Deux coups sur la sacoche, un sur le cœur.', to: 'coups' },
        { text: 'Je dirai « repos ». Lee saura que c’est une ruse.', to: 'repos' },
      ],
    },
    coups: { say: [
      ['shinobi.lee', 'Deux coups ici et un là. Vous avez entendu, maître ?'],
      ['shinobi.guy', 'Oui. Et si possible, la prochaine fois, sur ton propre cœur.', { mood: 'épuisé' }],
    ], do: { set: ['shinobi.signal', 'coups'] }, to: 'fin' },
    repos: { say: [
      ['shinobi.lee', 'Je ne me laisserai plus avoir. Je ferai deux cents pompes en guise de sieste !'],
      ['shinobi.guy', 'Lee. Tu avais le droit de dormir.', { mood: 'peine' }],
    ], do: { set: ['shinobi.signal', 'repos'] }, to: 'fin' },
    fin: { say: [
      ['shinobi.guy', 'Un dernier détail. Dans ton journal, ouvre « Équipe ». Tu peux appeler jusqu’à deux alliés. À toi de choisir qui te couvrira.'],
      ['kotoha', 'Et rapporte-moi le sac, même vide. J’ai cousu mon adresse à l’intérieur.'],
    ] },
  } },
  'shinobi.pli': { who: 'kotoha', start: 'sac', nodes: {
    sac: {
      say: [
        ['shinobi.lee', 'Deux coups, puis un. J’ai sauté du toit juste à temps pour barrer la ruelle à un troisième homme.', { if: signal('coups') }],
        ['shinobi.lee', 'À « repos », j’ai sauté du toit. Un troisième homme filait par la ruelle.', { if: signal('repos') }],
        ['shinobi.lee', 'Le guet le tient. Il avait ça sous sa veste.'],
        ['kotoha', 'Une liasse de lettres à ma mère. Toutes signées de mon frère.'],
        ['hero', 'Lui aussi dessine des grenouilles dans la marge ?'],
        ['kotoha', 'Mon frère a perdu deux doigts. Pour écrire « Maman », il lui faut la largeur d’une feuille.', { mood: 'peine' }],
        ['shinobi.kakashi', 'Quelqu’un semble lui avoir rendu ses doigts. Et prêté le style de mon auteur préféré.'],
      ],
      pick: [
        { text: 'Vous connaissez la suite ?', to: 'suite' },
        { text: 'Kotoha, ta mère en a reçu combien ?', to: 'prix' },
      ],
    },
    suite: { say: [
      ['shinobi.kakashi', 'Par cœur. Mais à partir de la troisième ligne, ça devient très difficile à lire à voix haute.', { mood: 'ruse' }],
      ['shinobi.lee', 'Je veux bien essayer !'],
      ['shinobi.kakashi', 'Non.'],
    ], to: 'rancon' },
    prix: { say: [
      ['kotoha', 'Une par mois. Le port augmente chaque fois. Hier elle a vendu son métier à tisser.'],
    ], to: 'rancon' },
    rancon: { say: [
      ['shinobi.kakashi', 'Les frais de port sont au dos. Trente ryôs pour une lettre qui n’a jamais quitté cette rue.'],
      ['kotoha', 'Et si mon frère a vraiment écrit, qu’est-ce qu’ils ont fait de ses lettres ?', { mood: 'peur' }],
      ['shinobi.kakashi', 'Va voir Jiraiya. Dis-lui que quelqu’un vend son chapitre douze à la page. Il viendra en courant.'],
    ] },
  } },
  'shinobi.auteur': { who: 'kotoha', start: 'marge', nodes: {
    marge: {
      say: [
        ['shinobi.jiraiya', 'Trois fautes dans la première phrase. Et ils ont coupé la meilleure partie !', { mood: 'colère' }],
        ['shinobi.naruto', 'Tu peux lui expliquer la grenouille avant de te mettre à corriger ?'],
        ['shinobi.jiraiya', 'Un crapaud. Je le dessine sur les épreuves que je confie à l’imprimeur. Sur les livres, il disparaît.'],
        ['kotoha', 'Maître Plomb me fait ranger ces feuilles au grenier. Vous lui avez vendu le droit de les recopier ?'],
        ['shinobi.jiraiya', 'Pour trente ryôs la page ? Il peut déjà commencer à courir.'],
        ['shinobi.naruto', 'Un de mes clones a suivi votre patron jusque chez le menuisier. Il y a un coffre dans les copeaux. Trois petites cloches sur le couvercle.'],
        ['kotoha', 'Cinq. Il faut en faire sonner trois. Si je vous aide, je perds mon apprentissage.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Tu pourrais imprimer autre chose. Un livre de Jiraiya, par exemple.', to: 'livre' },
        { text: 'On peut signer la plainte ensemble.', to: 'plainte' },
      ],
    },
    livre: { say: [
      ['shinobi.jiraiya', 'Mon prochain manuscrit aura besoin de quelqu’un qui sache compter jusqu’à cinq.'],
      ['shinobi.naruto', 'Et repérer les fautes !'],
      ['kotoha', 'Je prends le double pour les fautes.', { mood: 'ruse' }],
    ], do: { set: ['shinobi.metier', 'livre'] }, to: 'coffre' },
    plainte: { say: [
      ['shinobi.naruto', 'Moi aussi, je signe !'],
      ['kotoha', 'Une fois, Naruto. Je vois tes clones faire la queue.', { mood: 'joie' }],
    ], do: { set: ['shinobi.metier', 'plainte'] }, to: 'coffre' },
    coffre: { say: [
      ['kotoha', 'Je vais chercher Sasuke et son frère. Dès que tu as ouvert le coffre, éloigne les faussaires de l’atelier.'],
      ['shinobi.jiraiya', 'Je garde les épreuves. Pour le procès. Naruto, lâche le chapitre douze.'],
    ] },
  } },
  'shinobi.freres': { who: 'kotoha', start: 'papier', nodes: {
    papier: {
      say: [
        ['shinobi.sasuke', 'Itachi, tu as pris la même feuille deux fois.'],
        ['shinobi.itachi', 'Regarde le bord, juste là où tu tiens le papier.'],
        ['shinobi.sasuke', 'Deux épaisseurs. Ils collent leurs faux sur les originaux.'],
        ['kotoha', 'La vapeur de la bouilloire devrait suffire. Doucement.'],
        ['hero', 'Il y a quelque chose dessous ?'],
        ['kotoha', 'Un M. Un A. Un… Il a écrit « Maman ». Ça prend toute la ligne.', { mood: 'joie', shot: 'close' }],
        ['shinobi.sasuke', 'Tu savais quoi chercher.'],
        ['shinobi.itachi', 'Petit, tu collais tes bonnes notes sur les mauvaises. Mère gardait les deux.', { mood: 'peine' }],
        ['shinobi.sasuke', 'Passe-moi la bouilloire.'],
        ['kotoha', 'Le bordereau du coffre indique neuf sacs de lettres. Tous à bord du chariot de Plomb. Si on les reprend, il faudra prévenir les familles.'],
      ],
      pick: [
        { text: 'On rend chaque lettre en main propre. Ta mère d’abord.', to: 'prive' },
        { text: 'On affiche la liste des envois pour que chacun puisse réclamer son dû.', to: 'place' },
      ],
    },
    prive: { say: [
      ['kotoha', 'À cette heure-ci, elle allume les lanternes près de la porte. Je lui porterai la lettre moi-même.'],
    ], do: { set: ['shinobi.envoi', 'prive'] }, to: 'course' },
    place: { say: [
      ['shinobi.itachi', 'Garde le contenu sous enveloppe. Il y a des choses qu’on écrit pour une seule personne.'],
      ['kotoha', 'Les numéros de reçu et les sommes à rendre. Ça, je peux l’imprimer en grand.'],
    ], do: { set: ['shinobi.envoi', 'place'] }, to: 'course' },
    course: { say: [
      ['shinobi.sasuke', 'Le chariot a déjà passé le pont.'],
      ['hero', 'Qui peut encore le rattraper ?'],
      ['shinobi.itachi', 'À voir la marque sur le couvercle, quelqu’un est déjà passé devant.'],
    ] },
  } },
  'shinobi.marque': { who: 'kotoha', start: 'sceaux', nodes: {
    sceaux: {
      say: [
        ['shinobi.minato', 'J’ai marqué les neuf sacs à l’atelier. Je viens de rattraper le chariot. Ils ont remplacé le courrier par des sacs de sable.'],
        ['shinobi.kakashi', 'Neuf porteurs ont quitté le chariot. Ils se sont séparés au pont.'],
        ['kotoha', 'Vous les avez suivis tous les neuf ?'],
        ['shinobi.kakashi', 'Ils sentent l’encre fraîche. Pakkun suit leur piste. Il exige une prime pour son nez.'],
        ['hero', 'Et la marque sur le coffre ?'],
        ['shinobi.minato', 'C’est le centre. Relie les neuf sceaux et je pourrai rejoindre chaque sac en un éclair.'],
        ['kotoha', 'Si vous tombez sur celui de ma mère, il y a un ruban vert sur la poignée.'],
        ['shinobi.kakashi', 'Plomb a deux gardes dans l’allée de la porte. Ton équipe doit les retenir. Quel signal pour la relève ?'],
      ],
      pick: [
        { text: '[Frapper deux fois la sacoche et une fois le cœur]', if: signal('coups'), to: 'coups' },
        { text: 'Repos !', if: signal('repos'), to: 'repos' },
        { text: 'Quand le dernier sac sera là, appelez-moi par mon nom.', to: 'nom' },
      ],
    },
    coups: { say: [['shinobi.minato', 'Deux coups, puis un. Lee me l’a répété tout le long du pont.', { mood: 'joie' }]], to: 'fin' },
    repos: { say: [['shinobi.kakashi', 'Gaï a réussi à faire de « repos » un ordre de combat. J’aurais dû m’en douter.', { mood: 'ruse' }]], to: 'fin' },
    nom: { say: [['shinobi.minato', '{nom}. D’accord. Même si je dois crier pour couvrir le bruit des roues.']], do: { set: ['shinobi.signal', 'nom'] }, to: 'fin' },
    fin: { say: [
      ['shinobi.minato', 'Je vous rendrai les lettres une par une sous la lanterne.', { if: prive }],
      ['shinobi.minato', 'Je livre les neuf sacs à ta presse, Kotoha. Prépare les reçus.', { if: afficher }],
      ['shinobi.kakashi', 'Commence par le sceau du milieu. Si tu as un doute, regarde les traits qui s’interrompent.'],
    ] },
  } },
  'shinobi.porte': { who: 'kotoha', start: 'mere', nodes: {
    mere: {
      say: [
        ['shinobi.naruto', 'Le sac au ruban vert ! Il est arrivé le dernier. Papa l’a tenu ouvert pendant que je cherchais la lettre.'],
        ['kotoha', 'Ma mère a voulu la lire toute seule. Je l’ai attendue ici, sous la lanterne.'],
        ['hero', 'Et ton frère ?'],
        ['kotoha', 'Il rentre avec les marchands de sel. Il demande si ses sandales sont encore à la maison.'],
        ['shinobi.naruto', 'Ta mère est partie en courant.'],
        ['kotoha', 'Elle lui a acheté une paire à chaque anniversaire. Elle veut lui donner la bonne.', { mood: 'joie', shot: 'close' }],
      ], to: 'timbre',
    },
  } },
  'shinobi.affiche': { who: 'kotoha', start: 'liste', nodes: {
    liste: {
      say: [
        ['shinobi.naruto', 'J’ai collé cent huit affiches. Enfin, moi, deux. Le reste, c’est les clones.'],
        ['kotoha', 'Le premier de la file a refusé son remboursement. Il a dit que sa lettre lui suffisait.'],
        ['hero', 'Et ta mère ?'],
        ['kotoha', 'Elle a repris jusqu’au dernier ryô. Elle va racheter son métier à tisser.'],
        ['shinobi.naruto', 'Et elle a demandé neuf sièges au guet. Un pour chaque porteur qui va devoir raconter son histoire.'],
        ['kotoha', 'Mon frère rentre avec les marchands de sel. Cette fois, la nouvelle est de sa main.', { mood: 'joie', shot: 'close' }],
      ], to: 'timbre',
    },
  } },
}

for (const id of ['shinobi.porte', 'shinobi.affiche']) {
  talks[id].nodes.timbre = { say: [
    ['shinobi.minato', 'Deux coups sur le sac, un sur le cœur. Le compte y est.', { if: signal('coups') }],
    ['shinobi.minato', 'Repos ! Pour de bon, cette fois.', { if: signal('repos'), mood: 'joie' }],
    ['shinobi.minato', '{nom} ! Tu m’as entendu, de l’autre bout de l’allée ?', { if: signal('nom') }],
    ['kotoha', 'Jiraiya m’a déjà envoyé son manuscrit. Il paie à la faute. Je crois qu’on va pouvoir agrandir l’atelier.', { if: { is: ['shinobi.metier', 'livre'] }, mood: 'ruse' }],
    ['kotoha', 'La plainte est signée. J’ai laissé les empreintes des clones dans la marge. Le juge n’a pas osé me les faire enlever.', { if: { is: ['shinobi.metier', 'plainte'] }, mood: 'ruse' }],
    ['kotoha', 'Tiens. Le premier timbre que j’imprime à mon compte.'],
    ['shinobi.naruto', 'Attends, ils sont où, ses sourcils ? Donne-moi ton pinceau.'],
    ['hero', 'Gaï va se reconnaître.', { mood: 'joie' }],
  ] }
}
