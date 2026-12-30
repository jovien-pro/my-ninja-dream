// Les huit annexes du village : des gens qui ont un problème trop petit pour la grande histoire.
const village = (x, z, name, more) => ({ site: 'konoha', x, z, name, ...more })
const quartier = (ward, ahead, side, name, more) => ({ site: 'konoha', ward, ahead, side, name, ...more })
const un = (who, text, mood) => ({ who, start: 'a', nodes: { a: { say: [mood ? [who, text, { mood }] : [who, text]] } } })

// Ofuku quitte le marché le temps d'un seul soir.
const ofukuAuPont = { all: [{ flag: 'feuille.ofuku.venue' }, { active: 'feuille.a-banquet' }] }
// Takeru ne sait plus qui est le héros.
const takeruOublie = { all: [{ flag: 'coeur.oubli' }, { not: 'liens.takeru.retour' }, { not: { is: ['coeur.fin', 'rompre'] } }] }
const tabouretAuPont = { is: ['feuille.tabouret', 'comptoir'] }
// Nao a retrouvé sa place à l'école.
const rentre = { done: 'coeur.sommet' }
// Tout le monde a retrouvé ses morts : personne ne cherche plus de quoi il se souvient.
const rendus = { any: [{ is: ['coeur.fin', 'rompre'] }, { is: ['coeur.fin', 'porter'] }] }
// Plus personne ne connaît le héros : on ne lui confie plus ses petites affaires.
const porter = { is: ['coeur.fin', 'porter'] }

export const people = {
  sakichi: {
    name: 'Sakichi', role: 'Menuisier à neuf doigts', at: village(2.8, 8, 'Atelier aux copeaux'), body: { kind: 0, seed: 52 },
    voice: 'Mesure avant de répondre. Recompte ses doigts dès qu’on doute de lui. Fier de ses erreurs quand elles se vendent.',
    chat: [
      { if: { all: [porter, { done: 'feuille.a-tabouret' }] }, talk: 'coeur.sakichi.panne' },
      { if: { all: [{ rank: 3 }, { not: { done: 'coeur.conseil' } }] }, talk: 'feuille.sakichi.chaise' },
      { if: { all: [{ done: 'feuille.a-tabouret' }, { done: 'coeur.sommet' }] }, talk: 'feuille.sakichi.rendue' },
      { if: { done: 'feuille.a-tabouret' }, talk: 'feuille.sakichi.baguette' },
      { talk: 'feuille.sakichi.droite' },
    ],
  },
  hyoe: {
    name: 'Hyôe', role: 'Garde de la porte, dernier jour', at: village(-4, 115.6, 'Banc de la relève'), body: { kind: 8, seed: 58 },
    if: { not: { done: 'feuille.a-silence' } },
    voice: 'Répond « oui, oui » à tout, avec beaucoup d’assurance. Dit les choses vraies d’un seul coup, puis plaisante.',
    chat: [{ talk: 'feuille.hyoe.banc' }],
  },
  hanae: {
    name: 'Hanae', role: 'Chauffeuse des bains', at: quartier('bath', 6, 5, 'Chaufferie des bains'), body: { kind: 9, seed: 23 },
    voice: 'Parle fort à cause des chaudières. Se met en colère vite et bien, comme son père, et ne supporte pas qu’on le dise.',
    chat: [
      { if: { all: [{ done: 'feuille.a-robe' }, { is: ['feuille.robe', 'pere'] }] }, talk: 'feuille.hanae.phrase' },
      { if: { all: [{ done: 'feuille.a-robe' }, { is: ['feuille.robe', 'mule'] }] }, talk: 'feuille.hanae.bouquet' },
      { talk: 'feuille.hanae.chaudiere' },
    ],
  },
  tama: {
    name: 'Tama', role: 'Dix ans, cherche un emploi', at: village(3.4, 80.8, 'Muret du relais'), body: { look: 'tama' },
    voice: 'Dix ans, ton de guichet. Respecte tous les règlements, surtout ceux qu’elle vient d’inventer.',
    chat: [
      { if: { all: [porter, { done: 'feuille.a-tama' }] }, talk: 'coeur.tama.bonjour' },
      { if: { all: [{ done: 'feuille.a-tama' }, { bells: 1 }] }, talk: 'feuille.tama.guichet' },
      { if: { done: 'feuille.a-tama' }, talk: 'feuille.tama.clou' },
      { talk: 'feuille.tama.muret' },
    ],
  },
  gonroku: {
    name: 'Gonroku', role: 'Bienfaiteur autoproclamé', at: village(-4, -9, 'Banc du créancier'), body: { kind: 7, seed: 77 },
    if: { active: 'feuille.a-prets' },
    voice: 'Onctueux tant qu’on ne lui demande pas de chiffre. Parle de son grand cœur comme d’un placement.',
  },
  tomekichi: {
    name: 'Tomekichi', role: 'Vieux garçon, croit-il', at: village(3.6, -6, 'Maison à la fenêtre basse'), body: { kind: 1, seed: 66 },
    voice: 'Ronchon, méticuleux. Se dispute tout seul et tient honnêtement le compte de ses défaites.',
    chat: [
      { if: rendus, talk: 'coeur.tomekichi.oriku' },
      { if: { is: ['feuille.oriku', 'dit'] }, talk: 'feuille.tomekichi.manque' },
      { if: { is: ['feuille.oriku', 'garde'] }, talk: 'feuille.tomekichi.relit' },
      { talk: 'feuille.tomekichi.argument' },
    ],
  },
  // On ne l'entend que dans l'écho de sa chambre : elle n'a pas de place dans les rues.
  oriku: {
    name: 'Oriku', role: 'Brancardière', body: { kind: 4, seed: 37 },
    voice: 'Gaie, têtue, donne ses ordres comme des recettes.',
  },
  ofuku: {
    name: 'Ofuku', role: 'Marchande de ciboule', at: quartier('bazaar', 6, 5, 'Étal de ciboule'), body: { kind: 5, seed: 81 },
    if: { not: ofukuAuPont },
    voice: 'Petite, droite, vexée depuis longtemps. Ne se plaint jamais : elle constate.',
    chat: [
      { if: { all: [porter, { done: 'feuille.a-banquet' }] }, talk: 'coeur.ofuku.assise' },
      { if: { done: 'feuille.a-banquet' }, talk: 'feuille.ofuku.mardi' },
      { talk: 'feuille.ofuku.ficelle' },
    ],
  },
  'ofuku-soir': { as: 'ofuku', at: village(0.6, 17.6, 'Bout du comptoir'), if: ofukuAuPont },
}

export const talks = {
  // Tous les jours
  'feuille.sakichi.droite': un('sakichi', 'Un client voulait une table droite. J’ai demandé : droite par rapport à quoi ? Il est rentré chez lui pour réfléchir. C’était en mars.', 'ruse'),
  'feuille.sakichi.baguette': un('sakichi', 'J’ai gardé la vingt-troisième baguette. Elle est trop fine pour le feu. C’est ce que je dis à ma femme.', 'peine'),
  'feuille.sakichi.rendue': un('sakichi', 'On est venu me réclamer la vingt-troisième baguette. J’ai fait le tabouret dans la nuit. Il paraît que Nao dort déjà dessus.', 'joie'),
  'feuille.sakichi.chaise': un('sakichi', 'On m’a commandé une chaise de plus pour la salle du conseil. À ta taille. Je n’ai pas eu besoin de te mesurer.', 'joie'),
  'feuille.hyoe.banc': un('hyoe', 'Oui, oui. Belle journée.'),
  'feuille.hanae.chaudiere': un('hanae', 'La chaudière du fond boude, puis elle explose, puis elle regrette. Je la comprends très bien. Recule.', 'ruse'),
  'feuille.hanae.phrase': un('hanae', 'Il est resté une heure devant la porte. Et puis il a dit : « Elle est trop grande. » J’ai pleuré dans le charbon.', 'joie'),
  'feuille.hanae.bouquet': un('hanae', 'Patience a mangé mon bouquet pendant les vœux. C’étaient des chardons. Elle a trouvé la cérémonie très réussie.', 'joie'),
  'feuille.tama.muret': un('tama', 'Je ne traîne pas sur un muret. Je tiens une position.'),
  'feuille.tomekichi.argument': un('tomekichi', 'Repasse plus tard. Je me dispute, et je crois que je tiens un argument.', 'colère'),
  'feuille.tomekichi.manque': un('tomekichi', 'Ce matin, j’ai fermé la fenêtre. Personne n’a protesté. J’ai tenu jusqu’à midi.', 'peine'),
  'feuille.tomekichi.relit': un('tomekichi', 'J’ai relu la lettre. J’aurais voulu connaître ces gens-là. Surtout elle. Elle devait être impossible.', 'doute'),
  'feuille.ofuku.ficelle': un('ofuku', 'Deux bottes pour le prix de deux bottes. Je ne fais pas de cadeau, je fais de la ciboule.'),
  'feuille.ofuku.mardi': un('ofuku', 'Je mange au pont tous les mardis. Assise. Le bouillon a baissé, mais je ne me lève pas pour le dire.', 'joie'),
  'feuille.tama.clou': { who: 'tama', start: 'a', nodes: {
    a: { say: [
      ['tama', 'Le clou treize est propre, je l’ai frotté. Le jour où on me le redemande, il sera mieux qu’avant.', { if: { is: ['feuille.tama', 'treize'] } }],
      ['tama', 'Mon clou est de travers. C’est le mien, alors je penche la tête.', { if: { is: ['feuille.tama', 'quatorze'] }, mood: 'joie' }],
    ] },
  } },
  'feuille.tama.guichet': { who: 'tama', start: 'a', nodes: {
    a: { say: [
      ['tama', 'Trois personnes m’ont demandé de tes nouvelles. J’ai ouvert un registre. C’est deux ryôs la nouvelle.', { mood: 'ruse' }],
      ['tama', 'Et une carte pour Genjirô. « Ici aussi il y a une porte. Elle ne vaut pas la nôtre. Hyôe. » Il l’a lue debout.', { if: { done: 'feuille.a-silence' } }],
      ['tama', 'Heita te salue même quand tu n’es pas là. Je lui ai demandé un justificatif.', { if: { rank: 2 } }],
    ] },
  } },

  // Le vingt-troisième tabouret
  'feuille.sakichi.tabouret': { who: 'sakichi', start: 'a', nodes: {
    a: {
      say: [
        ['sakichi', 'L’école m’a commandé vingt-trois tabourets. Ce matin, on m’en rapporte un, avec un mot : « En trop. »'],
        ['sakichi', 'Je ne me trompe jamais dans un compte. J’ai neuf doigts, je fais très attention.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Il était pour qui ?', to: 'qui' },
        { text: 'Il penche, votre tabouret.', to: 'penche' },
      ],
    },
    qui: { say: [['sakichi', 'Pour quelqu’un. On ne taille pas un siège pour du vide. Demande à Isao, au bas de la tour. Moi, je recompte mes doigts.']], do: { start: 'feuille.a-tabouret' } },
    penche: {
      say: [
        ['sakichi', 'Exprès ! J’ai coupé un pied plus court. Je me souviens du geste. Je ne me souviens plus de la raison.', { mood: 'doute' }],
        ['sakichi', 'Demande à Isao, au bas de la tour. C’est lui qui a signé la commande.'],
      ],
      do: { start: 'feuille.a-tabouret' },
    },
  } },
  'feuille.isao.commande': { who: 'isao', start: [{ if: rentre, to: 'rentre' }, 'a'], nodes: {
    rentre: { say: [
      ['isao', 'Vingt-trois élèves, vingt-trois tabourets. Voilà le bon, de ma main. Tu vois, je le lis d’une traite.', { mood: 'joie' }],
      ['hero', 'Et celui qu’on a renvoyé ?'],
      ['isao', 'Le sien. J’avais ajouté : « Celui-là se penche toujours vers la place d’à côté. Taillez-le de travers, il sera droit. » J’avais tout écrit. Je ne me suis pas cru.', { mood: 'peine' }],
      ['hero', 'La place d’à côté, c’est la mienne.', { shot: 'close' }],
      ['isao', 'Alors dépêche-toi. Il dort par terre, et il dit que c’est exprès.', { mood: 'ruse' }],
    ] },
    a: { say: [
      ['isao', 'Vingt-deux élèves, vingt-deux tabourets. Tiens, voilà le bon, de ma main. Vingt-deux.'],
      ['hero', 'Il y a écrit vingt-trois.'],
      ['isao', 'Vingt-trois. Je viens de lire vingt-trois et j’ai dit vingt-deux. Ne me fais pas recommencer.', { mood: 'peur' }],
      ['isao', 'Et j’ai ajouté : « Celui-là se penche toujours vers la place d’à côté. Taillez-le de travers, il sera droit. »', { mood: 'doute' }],
      ['hero', 'La place d’à côté, c’est la mienne.', { mood: 'peine', shot: 'close' }],
    ] },
  } },
  'feuille.fumi.tabouret': { who: 'fumi', start: 'a', nodes: {
    a: {
      say: [
        ['fumi', 'Je vous entends depuis le portail. Vous, le menuisier et le meuble. Le meuble était le plus discret.'],
        ['fumi', 'C’est moi qui l’ai renvoyé. Je ne peux pas inscrire un siège sans élève. Ensuite, j’ai pleuré dans l’escalier. Je ne pleure pas pour des meubles.', { mood: 'peur', if: { not: rentre } }],
        ['fumi', 'C’est moi qui l’ai renvoyé. L’élève revient, et j’ai rendu sa chaise. Ne le lui dites pas. Il a déjà pardonné à une cloche, je ne voudrais pas abuser.', { mood: 'peur', if: rentre }],
      ],
      pick: [
        { text: 'Il reste ici, à côté de moi.', to: 'classe' },
        { text: 'Au comptoir du pont, il servirait à quelqu’un.', to: 'comptoir' },
      ],
    },
    classe: { say: [['fumi', 'J’écris : « Tabouret, un. Occupé. » Personne ne vérifie jamais cette colonne.', { mood: 'ruse' }]], do: { set: ['feuille.tabouret', 'classe'] } },
    comptoir: { say: [['fumi', 'J’écris : « Prêté à un bouillon. » C’est absurde, mais c’est classé.', { mood: 'ruse' }]], do: { set: ['feuille.tabouret', 'comptoir'] } },
  } },
  'feuille.gorobei.tabouret': { who: 'gorobei', start: 'a', nodes: {
    a: { say: [
      ['gorobei', 'Il penche vers la marmite. C’est un tabouret qui a de l’appétit. Je le mets au bout.', { mood: 'joie' }],
      ['gorobei', 'J’ai failli lui servir un bol. Ne me regarde pas comme ça, il penche comme quelqu’un qui a faim.', { mood: 'doute' }],
    ] },
  } },
  'feuille.sakichi.penche': { who: 'sakichi', start: [{ if: tabouretAuPont, to: 'comptoir' }, 'classe'], nodes: {
    classe: { say: [
      ['sakichi', 'Isao m’en commande un autre. Penché. Toute la classe se bat pour s’asseoir sur le premier.', { mood: 'joie' }],
      ['sakichi', 'Je lui ai avoué que c’était un défaut. Il m’a dit : alors mettez le défaut sur la facture.'],
    ], to: 'fin' },
    comptoir: { say: [
      ['sakichi', 'Gorobei m’en commande six. Penchés. Les clients basculent vers leur bol et ils en reprennent.', { mood: 'joie' }],
      ['sakichi', 'Trente ans que je travaille droit. Ma fortune était de travers.'],
    ], to: 'fin' },
    fin: { say: [
      ['sakichi', 'Pour celui qui manque, je garde la baguette de mesure. Si on me la réclame, on me trouvera ici, avec mes neuf doigts.', { mood: 'peine', if: { not: rentre } }],
      ['sakichi', 'La baguette, je l’ai rendue à son propriétaire. Il a grandi de deux doigts. Tout est à refaire. Je suis ravi.', { mood: 'joie', if: rentre }],
    ] },
  } },

  // Le premier qui parle
  'feuille.heita.arbitre': { who: 'heita', start: 'a', nodes: {
    a: {
      say: [
        ['heita', 'Ce soir, Genjirô et le vieux Hyôe se taisent l’un contre l’autre. Le premier qui parle a perdu. Et moi, je suis l’arb, hic. L’arbitre.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Pourquoi font-ils ça ?', to: 'pourquoi' },
        { text: 'Retiens ton souffle et pense à tes canards.', to: 'canards' },
      ],
    },
    canards: { say: [['heita', 'J’y ai pensé. Hic. Maintenant, ils l’ont aussi.', { mood: 'peine' }]], to: 'pourquoi' },
    pourquoi: { say: [
      ['heita', 'Vingt ans qu’ils gardent la même porte. Demain, Hyôe part vivre chez sa fille. Ils n’ont, hic, rien trouvé d’autre pour se dire au revoir.', { mood: 'peine' }],
      ['heita', 'Un arbitre qui a le hoquet, ça fausse tout. Prends ma place. La lanterne est fournie.'],
    ], do: { start: 'feuille.a-silence' } },
  } },
  'feuille.hyoe.oui': { who: 'hyoe', start: 'a', nodes: {
    a: {
      say: [['hyoe', 'Genjirô parle à sa lance, à la porte, à la pluie. Contre un bavard pareil, j’ai gagné avant minuit.', { mood: 'ruse' }]],
      pick: [
        { text: 'Il vous faut quelque chose pour cette nuit ?', to: 'besoin' },
        { text: '[Demander s’il pleut souvent des poissons]', to: 'poissons' },
      ],
    },
    besoin: { say: [
      ['hyoe', 'Oui, oui.'],
      ['hero', 'Une couverture ? Du thé ?'],
      ['hyoe', 'Oui, oui. Tu as bien raison.'],
    ], to: 'fin' },
    poissons: { say: [
      ['hyoe', 'Oui, oui. Tous les ans.'],
      ['hero', 'Des poissons.', { mood: 'doute' }],
      ['hyoe', 'Oui, oui. Couvre-toi bien.'],
    ], to: 'fin', do: { set: ['feuille.hyoe', 'poissons'] } },
    fin: { say: [['hyoe', 'Genjirô prétend que tout grince, autour de cette porte. Arrange-lui ça. Moi, rien ne me dérange.']] },
  } },
  'feuille.genjiro.perdu': { who: 'genjiro', start: 'a', nodes: {
    a: {
      say: [
        ['genjiro', 'Tu peux parler normalement. J’ai perdu.', { mood: 'épuisé' }],
        ['genjiro', 'À la première heure. Je lui ai dit qu’il allait me manquer. C’est sorti comme un clou d’une vieille planche.', { mood: 'peine' }],
        ['genjiro', 'Il n’a pas bougé. Il regarde droit devant. Je crois que je l’ai vexé.', { mood: 'peur' }],
        ['hero', 'Tout à l’heure, il m’a confirmé qu’il pleuvait des poissons.', { if: { is: ['feuille.hyoe', 'poissons'] }, mood: 'doute' }],
        ['hero', 'Je crois qu’il ne vous a pas entendu. Je crois qu’il n’entend plus personne.'],
        ['genjiro', 'Tout l’hiver, il m’a répondu « oui, oui ». Je pensais qu’il était enfin d’accord.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Gravez-le-lui. Vous gravez tout.', to: 'bois' },
        { text: 'Redites-le-lui en face, sous la lanterne.', to: 'face' },
      ],
    },
    bois: { say: [['genjiro', 'Prête-moi le couvercle de ta gourde. Et porte-le-lui, toi. Si je le vois lire, je ne réponds plus de ma figure.']], do: [{ set: ['feuille.silence', 'bois'] }, { give: 'planchette-manquer' }] },
    face: { say: [['genjiro', 'En face. Avec toute ma figure. Tu n’as aucune pitié pour les vieux.', { mood: 'peur' }]], do: { set: ['feuille.silence', 'face'] } },
  } },
  'feuille.hyoe.entend': { who: 'hyoe', start: [{ if: { is: ['feuille.silence', 'bois'] }, to: 'bois' }, 'face'], nodes: {
    bois: { say: [['hyoe', '« Tu va me manquer. » Vingt ans qu’il grave du bois, et il oublie le s.', { mood: 'peine', shot: 'close' }]], to: 'fin', do: { take: 'planchette-manquer' } },
    face: { say: [['hyoe', 'Il s’est planté sous la lanterne et il a articulé comme pour un cheval. J’ai tout lu. Même la moustache.', { mood: 'peine', shot: 'close' }]], to: 'fin' },
    fin: { say: [
      ['hyoe', 'Depuis l’automne, je n’entends plus que la grande porte, et c’est par les pieds.'],
      ['hyoe', 'J’ai dit oui à tout pour qu’on ne me plaigne pas. Je suis parrain de deux enfants. J’ai acheté une barque.', { mood: 'ruse' }],
      ['hero', 'Vous auriez pu le lui dire.'],
      ['hyoe', 'Et perdre ? Devant lui ?', { mood: 'joie' }],
    ] },
  } },
  'feuille.heita.verdict': { who: 'heita', start: 'a', nodes: {
    a: { say: [
      ['heita', 'Mon hoquet est passé. J’ai relu le règlement et j’ai tranché. Genjirô a parlé à la première heure. Hyôe, à la cinquième.'],
      ['hero', 'Alors Hyôe a gagné.'],
      ['heita', 'Le règlement dit : « le dernier présent qui n’a rien dit ». Depuis que tu l’as attrapée, c’est l’oie.', { mood: 'joie' }],
      ['heita', 'Hyôe l’emmène. Il avait justement une barque à remplir.'],
      ['heita', 'Il a cousu le couvercle dans son manteau. Il dit que c’est contre le vent.', { if: { is: ['feuille.silence', 'bois'] }, mood: 'peine' }],
      ['heita', 'Depuis, Genjirô s’entraîne à articuler. Il fait peur aux mules.', { if: { is: ['feuille.silence', 'face'] } }],
    ] },
  } },

  // Une robe sans personne
  'feuille.otsuru.robe': { who: 'otsuru', start: 'a', nodes: {
    a: {
      say: [
        ['otsuru', 'Une robe de mariée. Commandée par un mot sous ma porte, payée d’avance, finie ce matin. Et pas de nom.', { mood: 'doute' }],
        ['otsuru', 'La dernière fois qu’un vêtement m’a fait ça, j’ai rallongé les manches en attendant. Cette fois, je préfère demander.', { if: { is: ['manteau', 'garde'] }, mood: 'peine' }],
        ['otsuru', 'Et ces mesures ! Une encolure de tonneau, un dos qui n’en finit pas. Une femme remarquable.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Et si on l’avait oubliée, elle aussi ?', to: 'oubli' },
        { text: 'Qui paie sans signer ?', to: 'signer' },
      ],
    },
    oubli: { say: [['otsuru', 'C’est ce qui m’empêche de dormir. Une mariée qui attend quelque part, et personne qui sache l’heure.', { mood: 'peur' }]], to: 'fin' },
    signer: { say: [['otsuru', 'Quelqu’un qui a honte. Ça paie bien, la honte, ça paie même d’avance.']], to: 'fin' },
    fin: { say: [['otsuru', 'Trouve-moi cette personne. J’ai déjà repassé la robe trois fois. À la quatrième, il faudra une mariée plus petite.']], do: { start: 'feuille.a-robe' } },
  } },
  'feuille.robe.rokuro': un('rokuro', 'Une robe ? Je n’y connais rien. Le blanc, c’est salissant. Surtout l’ourlet, quand on descend d’une charrette.', 'doute'),
  'feuille.robe.hatsue': un('hatsue', 'On m’a demandé quelles fleurs vont avec une fille en colère. J’ai répondu des chardons. Il a pris tout le seau.', 'joie'),
  'feuille.robe.heita': un('heita', 'À l’aube, quelqu’un prenait les mesures d’une mule. J’ai noté : « mule très coquette ». Son visage ? Je regardais la mule.', 'peur'),
  'feuille.rokuro.fille': { who: 'rokuro', start: 'a', nodes: {
    a: { say: [
      ['rokuro', 'Hanae. Elle tient la chaufferie des bains. Au printemps, elle m’a dit qu’elle se mariait. Je lui ai répondu que l’avoine avait augmenté.', { mood: 'peine' }],
      ['hero', 'Et depuis ?'],
      ['rokuro', 'Depuis, c’est à vingt minutes à pied, et les mules refusent d’y aller.'],
      ['hero', 'Les mules.', { mood: 'doute' }],
      ['rokuro', 'Je ne connaissais pas ses mesures. Patience est grande et elle a bon caractère. Je me suis dit que ce serait proche.', { mood: 'peur', shot: 'close' }],
    ] },
  } },
  'feuille.hanae.essayage': { who: 'hanae', start: 'a', nodes: {
    a: {
      say: [
        ['hanae', 'Une livraison ? Si c’est encore du savon à la violette, remportez-le. Il est ressorti par la cheminée.', { mood: 'colère' }],
        ['otsuru', 'Levez les bras. Deux empans de trop dans le dos. Personne n’a ce dos-là.', { mood: 'ruse' }],
        ['hanae', 'Je n’ai rien commandé. J’allais me marier en tablier. Il a des poches.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'C’est votre père. Il n’a pas osé signer.', to: 'pere' },
        { text: 'On a pris vos mesures sur une mule.', to: 'mule' },
      ],
    },
    pere: { say: [
      ['hanae', 'Il passe des cols avec des brigands dedans, et il n’ose pas vingt minutes de chemin plat !', { mood: 'colère' }],
      ['hanae', 'Dites-lui que je la porterai s’il vient me dire en face qu’elle est trop grande.', { mood: 'peine' }],
    ], to: 'fin', do: { set: ['feuille.robe', 'pere'] } },
    mule: { say: [
      ['hanae', 'Sur une mule. Laquelle ?', { mood: 'doute' }],
      ['hero', 'Celle de gauche.'],
      ['hanae', 'Patience. Il m’a mesurée sur sa préférée. Dites-lui qu’il y a une place au premier rang. Et du foin.', { mood: 'joie', shot: 'close' }],
    ], to: 'fin', do: { set: ['feuille.robe', 'mule'] } },
    fin: { say: [['otsuru', 'Va porter ça à Rokuro. Moi, je reste. J’ai deux empans à reprendre et une mariée à faire parler.', { mood: 'ruse' }]] },
  } },
  'feuille.rokuro.noce': { who: 'rokuro', start: [{ if: { is: ['feuille.robe', 'mule'] }, to: 'mule' }, 'pere'], nodes: {
    pere: { say: [
      ['rokuro', 'Il faut que j’y aille et que je dise une phrase. J’en ai préparé quatre. Elles finissent toutes par l’avoine.', { mood: 'peur' }],
      ['hero', 'Dites seulement : « Elle est trop grande. »'],
      ['rokuro', 'La robe ?'],
      ['hero', 'Elle comprendra.'],
    ], to: 'fin' },
    mule: { say: [
      ['rokuro', 'Au premier rang. Et du foin. Elle a vraiment dit du foin ?', { mood: 'peine' }],
      ['rokuro', 'J’ai lavé Patience. L’autre Patience boude. Je vais la laver aussi, sinon on arrivera fâchés.'],
    ], to: 'fin' },
    fin: { say: [['rokuro', 'Otsuru a cousu deux voiles dans le tissu en trop. Les mules seront témoins. On n’a pas trouvé plus sérieux dans la famille.', { mood: 'joie' }]] },
  } },

  // Le clou numéro treize
  'feuille.tama.metier': { who: 'tama', start: 'a', nodes: {
    a: {
      say: [
        ['tama', 'Je suis courrier. J’ai les sandales, la sacoche et les horaires. Il me manque juste du courrier.'],
        ['tama', 'Alors je l’écris moi-même. « Chère madame, votre volet bat. Signé : votre volet. » Elle l’a huilé le soir même.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Qu’en pense Kaede ?', to: 'kaede' },
        { text: 'Il te reste des lettres à porter ?', to: 'reste' },
      ],
    },
    kaede: { say: [['tama', 'À moi, elle dit non très vite. À toi, elle dit non lentement. Vas-y, toi.', { mood: 'ruse' }]], to: 'fin' },
    reste: { say: [['tama', 'Trois. Dont une pour un chat. Il ne reçoit que sur rendez-vous.']], to: 'fin' },
    fin: { say: [['tama', 'Il y a un clou vide, au tableau des clés. Je l’ai vu par la fenêtre. Un clou vide, ça abîme le mur.']], do: { start: 'feuille.a-tama' } },
  } },
  'feuille.kaede.dix': { who: 'kaede', start: 'a', nodes: {
    a: { say: [
      ['kaede', 'Dix ans. Non.'],
      ['hero', 'J’avais quel âge, à ma première tournée ?'],
      ['kaede', 'Huit. Tu n’as pas demandé. Tu as pris le sac et j’ai couru derrière.', { mood: 'ruse' }],
      ['kaede', 'Une tournée. La sienne, avec toi dans son dos. Un seul pli perdu et elle rentre chez elle.'],
      ['kaede', 'Tu me réponds d’elle. C’est à ça que sert la dernière ligne cousue sur ton rabat.', { if: { rank: 2 } }],
    ] },
  } },
  'feuille.tama.derniere': { who: 'tama', start: 'a', nodes: {
    a: {
      say: [
        ['tama', 'J’étais devant du début à la fin. Sauf à la fin.', { mood: 'épuisé' }],
        ['hero', 'Il reste un pli au fond de ta sacoche.'],
        ['tama', 'C’est une erreur de tri.', { mood: 'peur' }],
        ['hero', '« Pour Tama, muret du relais. » C’est ton écriture.'],
        ['tama', 'Chez moi, tout le monde sait toujours où je suis. Alors personne ne m’écrit. Je voulais savoir ce que ça fait.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[La lui remettre à deux mains, dans les règles]', to: 'mains' },
        { text: '[La glisser au fond de la sacoche sans rien dire]', to: 'sac' },
      ],
    },
    mains: { say: [['tama', 'Il faut signer quelque part ? J’ai une très belle signature. Elle prend deux lignes.', { mood: 'joie' }]], do: { bond: ['tama', 1] } },
    sac: { say: [['tama', 'Merci. Je la recevrai demain. Il faut lui laisser le temps de voyager.']], do: { bond: ['tama', 1] } },
  } },
  'feuille.kaede.clou': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Trois plis, deux portes, un chat. Rien de perdu. C’est agaçant.'],
        ['kaede', 'Elle demande le clou vide. Le treizième.', { mood: 'doute' }],
        ['hero', 'Cette place est prise.'],
        ['kaede', 'Je sais. C’est pour ça que je te demande, à toi.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Prêtez-le-lui. Elle le rendra.', to: 'treize' },
        { text: 'Plantez-en un quatorzième.', to: 'quatorze' },
      ],
    },
    treize: { say: [['kaede', 'J’écris « prêté » sur l’étiquette. Au crayon. Le crayon, ça veut dire que quelqu’un revient.']], do: { set: ['feuille.tama', 'treize'] } },
    quatorze: { say: [['kaede', 'C’est fait. J’ai tapé sur mon pouce et je n’ai rien dit. Il y a des témoins.', { mood: 'épuisé' }]], do: { set: ['feuille.tama', 'quatorze'] } },
  } },
  'feuille.tama.tampon': { who: 'tama', start: 'a', nodes: {
    a: { say: [
      ['tama', 'Il y a une lettre à mon nom, dans le muret. Une vraie. Ce n’est pas mon écriture !', { mood: 'joie' }],
      ['tama', 'Mais je ne peux pas la distribuer. Il manque le tampon. Repassez demain, le guichet est fermé.'],
      ['hero', 'C’est toi, le guichet.'],
      ['tama', 'Alors vous voyez bien que je ne peux rien faire.', { mood: 'ruse' }],
      ['tama', 'Je l’ai quand même lue. Trois fois. Par sécurité.', { mood: 'peine' }],
    ] },
  } },

  // Paye quand tu peut
  'feuille.hatsue.pot': { who: 'hatsue', start: 'a', nodes: {
    a: {
      say: [
        ['hatsue', 'Au printemps, la grêle a pris mon étal. Le lendemain, il y avait la somme exacte sous un pot. Et un mot : « Paye quand tu peut. »'],
        ['hatsue', 'Avec un t. Et voilà qu’un monsieur Gonroku réclame le double. Il dit que le bienfaiteur, c’est lui.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Il a une preuve ?', to: 'preuve' },
        { text: 'Vous êtes seule dans ce cas ?', to: 'seule' },
      ],
    },
    preuve: { say: [['hatsue', 'Il a une moustache cirée. J’ai connu des juges qui demandaient moins.', { mood: 'ruse' }]], to: 'fin' },
    seule: { say: [['hatsue', 'Nous sommes sept dans la rue. Personne n’en parlait. On avait tous peur que ça s’arrête.', { mood: 'peine' }]], to: 'fin' },
    fin: { say: [['hatsue', 'Trouve celui qui écrit « tu peut ». Je veux lui rendre son argent, et son x.']], do: { start: 'feuille.a-prets' } },
  } },
  'feuille.gonroku.double': { who: 'gonroku', start: 'a', nodes: {
    a: {
      say: [
        ['gonroku', 'Mon grand cœur m’a coûté cher. Je ne réclame que le double, et un peu de gratitude.', { mood: 'ruse' }],
        ['hero', 'Combien avez-vous laissé à Hatsue ?'],
        ['gonroku', 'Une somme ronde. Généreuse. Cent.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Quatre-vingts. Et « tu peux », ça s’écrit comment ?', to: 'ecrit' },
        { text: 'Partez avant demain.', to: 'partez' },
      ],
    },
    ecrit: { say: [['gonroku', 'Ça s’écrit avec un avocat. Demain, j’encaisse toute la rue, et j’amène mes neveux.', { mood: 'colère' }]] },
    partez: { say: [['gonroku', 'Demain ? Ça tombe bien, demain j’encaisse. Toute la rue. J’amène mes neveux.', { mood: 'ruse' }]] },
  } },
  'feuille.takeru.carnet': { who: 'takeru', start: [{ if: takeruOublie, to: 'inconnu' }, 'a'], nodes: {
    inconnu: { say: [
      ['takeru', 'On ne se connaît pas, et tu me suis depuis trois rues. Tu marches bien. Qui t’a appris ?', { mood: 'doute' }],
      ['hero', 'Toi.', { mood: 'peine', shot: 'close' }],
      ['takeru', 'Alors j’ai bon goût. Bon. Tu as vu la bourse. Inutile de nier, je le fais mieux.'],
    ], to: 'suite' },
    a: { say: [
      ['takeru', 'Je promène une bourse. Elle a besoin d’air.', { mood: 'ruse' }],
      ['hero', '« Quand tu peux », ça prend un x.'],
      ['takeru', 'Je le savais. C’était pour brouiller les pistes.', { mood: 'colère' }],
    ], to: 'suite' },
    suite: {
      say: [
        ['takeru', 'Quand j’étais petit, on a trouvé du riz devant notre porte, tout un hiver. Je n’ai jamais su qui remercier. Alors je remercie tout le monde.', { mood: 'peine', shot: 'close' }],
        ['takeru', 'Je tiens un carnet. Pas pour l’argent. Si on m’oubliait un jour, il resterait sept personnes avec une somme inexplicable.', { mood: 'peur' }],
        ['takeru', 'Il y a une ligne que je ne comprends pas. « Nao, douze. » C’est ma main. C’est même ma faute à « douze ».', { if: { all: [{ not: 'coeur.oubli' }, { not: { done: 'kiri.debarquer' } }] }, mood: 'doute' }],
      ],
      pick: [
        { text: 'Je ne dirai rien à personne.', to: 'tu' },
        { text: 'Hatsue veut te remercier. Laisse-la faire.', to: 'dit' },
      ],
    },
    tu: { say: [['takeru', 'Si tu parles, je nie. Je nie très bien. J’ai de l’entraînement.', { mood: 'ruse' }]], to: 'fin', do: { set: ['feuille.prets', 'tu'] } },
    dit: { say: [['takeru', 'Elle va m’offrir des courges. Je déteste les courges. Dis-lui que j’accepte.', { mood: 'peine' }]], to: 'fin', do: { set: ['feuille.prets', 'dit'] } },
    fin: { say: [['takeru', 'Maintenant, parle-moi de ce Gonroku. Lentement. Je veux en profiter.', { mood: 'ruse' }]] },
  } },
  'feuille.gonroku.neveux': un('gonroku', 'Voilà mes neveux. Allez-y doucement. Leur mère les recompte ce soir.', 'ruse'),
  'feuille.hatsue.merci': { who: 'hatsue', start: [{ if: { is: ['feuille.prets', 'dit'] }, to: 'dit' }, 'tu'], nodes: {
    tu: { say: [
      ['hatsue', 'Tu ne me diras rien. Je vois. Tu serres les lèvres comme quelqu’un qui a promis.', { mood: 'ruse' }],
      ['hatsue', 'Un grand cœur qui fait des fautes, ça ne court pas les rues. Ou plutôt si. Ça court tous les soirs sur le pont.', { mood: 'joie' }],
    ], to: 'fin' },
    dit: { say: [
      ['hatsue', 'Je lui ai porté douze courges. Il a dit merci comme on avale une arête.', { mood: 'joie' }],
      ['hatsue', 'Ce matin, il y en avait onze devant onze portes. Avec un mot : « Tombé du ciel. » Sans faute. Il progresse.'],
    ], to: 'fin' },
    fin: { say: [['hatsue', 'La rue s’est cotisée. On a glissé la somme sous la rambarde du pont. On a mis une faute dans le mot, pour qu’il se sente chez lui.', { mood: 'joie' }]] },
  } },

  // Le casier du bas
  'feuille.kaede.casier': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Le casier du bas. Neuf lettres. Les adresses existent. Les noms, personne ne les connaît.'],
        ['kaede', 'Je ne les jette pas, je ne les livre pas. J’époussette. Ce n’est pas un métier.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Vous les gardez depuis quand ?', to: 'quand' },
        { text: 'Donnez-moi la plus ancienne.', to: 'ancienne' },
      ],
    },
    quand: { say: [['kaede', 'Dix ans, pour la plus ancienne. Je me disais que ces gens avaient déménagé. Tous la même semaine, et sans charrette.', { mood: 'doute' }]], to: 'fin' },
    ancienne: { say: [['kaede', 'Tu choisis toujours le sac le plus lourd. Celui-là pèse douze grammes.']], to: 'fin' },
    fin: { say: [
      ['kaede', '« Oriku, maison à la fenêtre basse. » Je passe devant tous les matins. Il y vit un vieux garçon.'],
      ['kaede', 'Va voir Fumi, d’abord. Elle dit que son registre se tient mieux, depuis quelques jours. Elle ne dit pas ça à la légère. Elle le dit en chuchotant.'],
    ], do: [{ start: 'feuille.a-lettres' }, { give: 'lettre-oriku' }] },
  } },
  'feuille.fumi.tient': { who: 'fumi', start: 'a', nodes: {
    a: { say: [
      ['fumi', 'Ces noms-là glissent. Je lis la ligne, et au bout je ne sais plus que j’ai lu. Mais celui-ci tient. Oriku. Vous voyez ? Encore là.', { mood: 'joie' }],
      ['hero', 'Une cloche s’est tue. C’était peut-être la sienne.'],
      ['fumi', '« Oriku, brancardière. Partie pour la frontière, il y a dix ans. Pas revenue. Époux : Tomekichi. »', { mood: 'peine', shot: 'close' }],
      ['fumi', 'Il est passé lundi pour faire certifier qu’il était célibataire. Il voulait un tampon. Je le lui ai donné.', { mood: 'peur' }],
      ['fumi', 'Ne dites pas ce nom sur le pas de sa porte. Il a mis dix ans à ne pas la pleurer. Il aurait tout à faire avant le dîner. Regardez d’abord comment il vit.'],
    ] },
  } },
  'feuille.tomekichi.fenetre': { who: 'tomekichi', start: 'a', nodes: {
    a: { say: [
      ['tomekichi', 'Du courrier ? Pas pour moi. Je suis vieux garçon. J’ai un tampon.'],
      ['tomekichi', 'Fais vite, je suis au milieu d’une dispute. C’est pour la fenêtre. Moi, je la veux fermée.', { mood: 'colère' }],
      ['hero', 'Vous vous disputez avec qui ?'],
      ['tomekichi', 'Tout seul. Tous les matins. Et je perds.', { mood: 'doute', shot: 'close' }],
      ['tomekichi', 'Je sors chercher de l’eau. Entre, si tu veux arbitrer. Moi, je ne peux plus la voir, cette fenêtre.', { mood: 'épuisé' }],
    ] },
  } },
  'feuille.tomekichi.choix': { who: 'tomekichi', start: 'a', nodes: {
    a: {
      say: [
        ['tomekichi', 'Encore toi, avec ton enveloppe. Il y a ton pouce sur le nom. C’est pour qui, à la fin ?'],
        ['hero', 'Elle est revenue de la frontière sans avoir été ouverte. C’est votre écriture.'],
        ['tomekichi', 'Mes barres de t, oui. Elles montent. On m’a toujours dit que j’écrivais comme on râle. Qui m’a dit ça ?', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: '[Retirer ton pouce et dire le nom]', to: 'dit' },
        { text: '[Garder le pouce dessus et lire seulement la lettre]', to: 'garde' },
      ],
    },
    dit: { say: [
      ['hero', 'Oriku.'],
      ['tomekichi', 'Elle ronflait.', { mood: 'peine', shot: 'close' }],
      ['tomekichi', 'Dix ans que je dors mal. J’ai changé trois fois de matelas.', { mood: 'peine' }],
      ['tomekichi', 'Et qu’est-ce que j’ai écrit, là ? « Tu avais raison pour la fenêtre. Ne le dis à personne. Rentre. » C’est un faux. Jamais je n’aurais signé ça.', { mood: 'peine' }],
      ['hero', 'C’est votre barre de t.'],
      ['tomekichi', 'Laisse-moi, maintenant. J’ai une fenêtre à ouvrir.', { mood: 'épuisé' }],
    ], do: [{ set: ['feuille.oriku', 'dit'] }, { take: 'lettre-oriku' }] },
    garde: { say: [
      ['hero', '« Tu avais raison pour la fenêtre. Ne le dis à personne. Rentre. »'],
      ['tomekichi', 'Le pauvre homme. Pour écrire ça, il devait vraiment vouloir qu’elle rentre.', { mood: 'doute' }],
      ['tomekichi', 'Je peux la garder ? Pour le jour où j’aurai quelqu’un à qui donner raison.', { mood: 'peine', shot: 'close' }],
    ], do: [{ set: ['feuille.oriku', 'garde'] }, { take: 'lettre-oriku' }] },
  } },
  'feuille.kaede.huit': { who: 'kaede', start: [{ if: { is: ['feuille.oriku', 'dit'] }, to: 'dit' }, 'garde'], nodes: {
    dit: { say: [
      ['kaede', 'Il est venu acheter un timbre. Il veut lui répondre. J’ai vendu le timbre.', { mood: 'peine' }],
      ['hero', 'Il allait comment ?'],
      ['kaede', 'Mal. Mais il m’a fait noter par écrit que c’était elle qui avait commencé, pour la fenêtre.'],
    ], to: 'fin' },
    garde: { say: [
      ['kaede', 'Il m’a apporté la lettre pour vérifier l’orthographe. Il la récite sans la regarder. Il ne sait pas pourquoi.', { mood: 'peine' }],
      ['hero', 'Vous auriez dit le nom, vous ?'],
      ['kaede', 'J’ai épousseté pendant dix ans. Je suis mal placée pour répondre.'],
    ], to: 'fin' },
    fin: { say: [['kaede', 'Il en reste huit. J’ai changé l’étiquette du casier. Avant, c’était « Inconnus ». Maintenant, c’est « En retard ». Ça, je sais faire.', { mood: 'ruse' }]] },
  } },

  // Ce soir, Gorobei invite
  'feuille.gorobei.enseigne': { who: 'gorobei', start: 'a', nodes: {
    a: {
      say: [
        ['gorobei', 'Trente ans de comptoir, ce soir. J’ai invité une personne. Une seule. Ofuku. On a allumé la première marmite ensemble.'],
        ['gorobei', 'Le peintre a manqué de place. Lis l’enseigne : « Ce soir, Gorobei invite ». Point. Il a trouvé la place pour le point.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Décrochez l’enseigne.', to: 'decroche' },
        { text: 'Combien de portions avez-vous ?', to: 'portions' },
      ],
    },
    decroche: { say: [['gorobei', 'J’ai essayé. Il y avait déjà une queue. Elle m’a applaudi.', { mood: 'épuisé' }]], to: 'fin' },
    portions: { say: [['gorobei', 'Douze. Et un œuf. Je comptais couper l’œuf.', { mood: 'peur' }]], to: 'fin' },
    fin: { say: [
      ['gorobei', 'Elle est partie il y a vingt-neuf ans, en claquant le couvercle. Elle a dit qu’il manquait quelque chose. Je cherche depuis.', { mood: 'peine' }],
      ['gorobei', 'Va la prévenir, au marché aux fleurs. Dis-lui que j’ai trouvé.'],
    ], do: { start: 'feuille.a-banquet' } },
  } },
  'feuille.ofuku.onze': { who: 'ofuku', start: 'a', nodes: {
    a: {
      say: [
        ['ofuku', 'Il a trouvé ce qui manquait ? C’est la onzième fois. La dernière, c’était de l’anis.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Et qu’est-ce qui manquait, en vrai ?', to: 'vrai' },
        { text: 'Il vous garde une place.', to: 'place' },
      ],
    },
    vrai: { say: [['ofuku', 'Il a posé la question au sel, au feu, à l’eau et à la lune. À moi, jamais.', { mood: 'peine' }]], to: 'fin' },
    place: { say: [['ofuku', 'Une place. Assise ? Non, rien. J’ai mal aux pieds, ça me fait dire des choses.', { mood: 'doute' }]], to: 'fin' },
    fin: { say: [['ofuku', 'Je passerai peut-être. Prends-lui de la ciboule, de la mienne. La sienne a un goût de ficelle.']] },
  } },
  'feuille.ofuku.debout': { who: 'ofuku', start: 'a', nodes: {
    a: {
      say: [
        ['ofuku', 'Soixante personnes assises. Et moi debout. Au moins, il est fidèle à lui-même.', { mood: 'colère' }],
        ['ofuku', 'J’ai tenu cette marmite un an avec lui. Goûte, sale, remue. Il ne m’a jamais dit de m’asseoir. Un soir, j’ai posé la louche.', { mood: 'peine' }],
        ['hero', 'C’était ça, ce qui manquait ?'],
        ['ofuku', 'Un tabouret. Le bouillon était très bon.', { shot: 'close' }],
      ],
      pick: [
        { text: 'Je vais vous en trouver un.', to: 'siege' },
        { text: 'Je vais lui dire de vous le proposer.', to: 'parole' },
      ],
    },
    siege: { say: [['ofuku', 'À ma taille, alors. Je refuse de balancer les jambes devant un ancien associé.']], do: { set: ['feuille.ofuku', 'siege'] } },
    parole: { say: [['ofuku', 'Bon courage. Il va croire que c’est une épice. Et trouve-moi le siège quand même.', { mood: 'ruse' }]], do: { set: ['feuille.ofuku', 'parole'] } },
  } },
  'feuille.sakichi.siege': { who: 'sakichi', start: 'a', nodes: {
    a: { say: [
      ['sakichi', 'Petite, fière, et qui ne doit pas balancer les jambes. J’ai ça. Je l’ai taillé un jour de colère, il est bas et il ne grince pas.'],
      ['sakichi', 'Ne me le rends jamais. C’est comme ça que je me fais connaître.', { mood: 'ruse' }],
    ] },
  } },
  'feuille.gorobei.sel': { who: 'gorobei', start: [{ if: { is: ['feuille.ofuku', 'parole'] }, to: 'parole' }, 'siege'], nodes: {
    parole: { say: [
      ['hero', 'Demandez-lui de s’asseoir.'],
      ['gorobei', 'S’asseoir ? C’est une racine ?', { mood: 'doute' }],
      ['gorobei', 'Oh. Ofuku. Assieds-toi. S’il te plaît. Il y a longtemps que tu devrais être assise.', { mood: 'peine', shot: 'close' }],
    ], to: 'fin' },
    siege: { say: [
      ['gorobei', 'Elle s’est assise. Elle mange. Elle ne dit rien. C’est bon signe, ou c’est la fin ?', { mood: 'peur' }],
      ['gorobei', 'Ce tabouret. Il n’était pas là avant. Il n’y en a jamais eu de ce côté. Vingt-neuf ans que je regarde dans la marmite.', { mood: 'peine', shot: 'close' }],
    ], to: 'fin' },
    fin: { say: [
      ['ofuku', 'Il manque du sel.'],
      ['gorobei', 'Du sel ! Ah. Du sel, je sais faire.', { mood: 'joie' }],
      ['gorobei', 'Pas un bol renversé de la soirée. Le chat est revenu trois fois, la dernière avec sa famille.', { if: { is: ['epreuve.feuille.a-banquet', 3] }, mood: 'joie' }],
      ['gorobei', 'On a servi le même œuf à deux personnes. Elles se sont mises à parler, elles sont parties ensemble. On dira que c’était voulu.', { if: { is: ['epreuve.feuille.a-banquet', 1] }, mood: 'ruse' }],
      ['gorobei', 'Le peintre est venu manger aussi. Je lui ai fait ajouter une ligne : « Demain, Gorobei fait payer. »', { mood: 'ruse' }],
    ] },
  } },

  // Trente-quatre lanternes de trop
  'feuille.mio.caisse': { who: 'mio', start: 'a', nodes: {
    a: {
      say: [
        ['mio', 'Dans la remise, il y a une caisse de lanternes. Une par personne, avec le nom dessus. J’ai compté. Il y en a plus que de personnes.', { mood: 'doute' }],
        ['mio', 'Avant, l’avenue avait sa fête à elle, comme le marché. Quand je demande pourquoi on a arrêté, les grands vont chercher du bois.'],
      ],
      pick: [
        { text: 'Tu voudrais qu’on la refasse ?', to: 'refaire' },
        { text: 'Combien en trop ?', to: 'trop' },
      ],
    },
    refaire: { say: [['mio', 'Celle du marché s’est mal finie. Je voudrais en voir une qui finit bien. Juste pour vérifier que ça existe.', { mood: 'doute' }]], to: 'fin' },
    trop: { say: [['mio', 'Trente-quatre. J’ai recompté à la place du dessert.', { mood: 'peine' }]], to: 'fin' },
    fin: { say: [['mio', 'Il faut l’accord de Yorie. Elle dit non avant de dire bonjour. Mais après, elle dit bonjour.', { mood: 'ruse' }]], do: { start: 'feuille.a-fete' } },
  } },
  'feuille.yorie.pari': { who: 'yorie', start: 'a', nodes: {
    a: { say: [
      ['yorie', 'Non. Bonjour.'],
      ['hero', 'Une fête de rue. Un seul soir.'],
      ['yorie', 'L’argent va aux digues. Cela dit, par curiosité. Il y aurait des anneaux ?', { mood: 'doute' }],
      ['hero', 'Des anneaux. Un tambour. Un bras de fer.'],
      ['yorie', 'Un bras de fer. Tiens ma laine. Non, attends. Un pari. Tu me bats, et la fête revient. Je gagne, et tu me sers de dévidoir tout un conseil. Le dernier a duré neuf heures.', { mood: 'ruse' }],
      ['yorie', 'On te salue à la porte, il paraît. Moi, je salue après la partie.', { if: { rank: 2 } }],
    ] },
  } },
  'feuille.mio.noms': { who: 'mio', start: 'a', nodes: {
    a: {
      say: [
        ['mio', 'J’ai vérifié. Ça existe.', { mood: 'joie' }],
        ['mio', 'Il reste les trente-quatre. On fait quoi des lanternes que personne ne vient chercher ?', { mood: 'doute' }],
      ],
      pick: [
        { text: 'On les allume, et on lit les noms tout haut.', to: 'lire' },
        { text: 'On les accroche éteintes, avec des allumettes.', to: 'eteintes' },
      ],
    },
    lire: { say: [
      ['mio', 'J’ai lu fort. Presque tout le monde a continué à manger. Quatre personnes se sont arrêtées.'],
      ['mio', 'Une dame a dit « mon Jun ». Elle a ri, et puis elle a pleuré, et puis elle a repris deux brochettes. Une pour lui.', { mood: 'peine', shot: 'close' }],
    ], to: 'fin', do: { set: ['feuille.lanternes', 'lues'] } },
    eteintes: { say: [
      ['mio', 'Un monsieur est resté longtemps devant. Il a pris une allumette, il l’a remise, il l’a reprise.'],
      ['mio', 'Je lui ai dit que la boîte restait là toute la nuit. Il m’a dit merci comme si c’était un cadeau.', { mood: 'peine', shot: 'close' }],
    ], to: 'fin', do: { set: ['feuille.lanternes', 'eteintes'] } },
    fin: { say: [['mio', 'Il y en avait une sans aucun nom. Je l’ai posée à côté de mon bol. Elle a l’air d’attendre son tour.']] },
  } },
  'feuille.tomekichi.lanterne': { who: 'tomekichi', start: [{ if: { is: ['feuille.oriku', 'dit'] }, to: 'dit' }, { if: { is: ['feuille.oriku', 'garde'] }, to: 'garde' }, 'a'], nodes: {
    dit: { say: [['tomekichi', 'J’ai mis la sienne à la fenêtre. Grande ouverte. La flamme s’éteint toutes les dix minutes et je la rallume. Elle serait ravie.', { mood: 'peine' }]] },
    garde: { say: [['tomekichi', 'J’en ai pris une au hasard, la plus petite. Elle va bien à la fenêtre. Je l’ai prévenue : pas de discussion.', { mood: 'doute' }]] },
    a: { say: [['tomekichi', 'Moi, je n’ai qu’une lanterne, et deux crochets. Je me suis disputé avec le deuxième crochet.', { mood: 'colère' }]] },
  } },
  'feuille.sakichi.fete': { who: 'sakichi', start: 'a', nodes: {
    a: { say: [
      ['sakichi', 'La fille de Rokuro a fait danser son père. Il comptait les pas tout haut, comme pour guider un attelage.', { if: { done: 'feuille.a-robe' }, mood: 'joie' }],
      ['sakichi', 'On a laissé une bourse sous mon établi. « Pour les clou. » J’ai rajouté le s.', { if: { is: ['feuille.prets', 'tu'] }, mood: 'ruse' }],
      ['sakichi', 'Takeru a tenu un stand de courges. Entrée gratuite, et interdiction de repartir sans une courge.', { if: { is: ['feuille.prets', 'dit'] }, mood: 'joie' }],
      ['sakichi', 'Il reste quatre lanternes allumées dehors. Leurs familles n’ont pas voulu que je les décroche. J’ai laissé l’échelle.', { if: { is: ['feuille.lanternes', 'lues'] }, mood: 'peine' }],
      ['sakichi', 'Ce matin, onze lanternes brûlaient. Personne n’a vu personne. La boîte d’allumettes était vide, et quelqu’un en a posé une neuve.', { if: { is: ['feuille.lanternes', 'eteintes'] }, mood: 'peine' }],
      ['sakichi', 'J’ai démonté les stands. Je les range devant l’atelier. Derrière, ça voudrait dire que c’est fini.'],
    ] },
  } },
  'feuille.yorie.decret': { who: 'yorie', start: 'a', nodes: {
    a: { say: [
      ['yorie', 'Le tambour était humide. Les anneaux, trop ronds. Et au bras de fer, j’avais le soleil dans les yeux.', { mood: 'colère' }],
      ['hero', 'Il faisait nuit.'],
      ['yorie', 'Justement. On ne s’y attend pas.'],
      ['yorie', 'Me battre d’aussi loin, à mon âge, c’est de l’impolitesse.', { if: { is: ['epreuve.feuille.a-fete', 3] } }],
      ['yorie', 'À un anneau près. Un seul. Je l’ai vu hésiter.', { if: { is: ['epreuve.feuille.a-fete', 1] }, mood: 'peine' }],
      ['yorie', 'Dans mon écharpe d’il y a dix ans, il y a une maille sautée. Une seule. Je ne saute jamais de maille.', { mood: 'peine', shot: 'close' }],
      ['yorie', 'Décret de ce matin : « La fête de l’avenue a lieu chaque année. Motif : revanche. » Voté à l’unanimité. J’avais fermé la porte à clé.', { mood: 'ruse' }],
    ] },
  } },
}

export const quests = {
  'feuille.a-tabouret': {
    kind: 'side', rank: 'D', title: 'Le vingt-troisième tabouret', hook: 'Le menuisier a taillé un tabouret pour personne.',
    if: { all: [{ done: 'feuille.place' }, { not: porter }] }, from: { who: 'sakichi', talk: 'feuille.sakichi.tabouret' },
    steps: [
      { kind: 'talk', who: 'isao', talk: 'feuille.isao.commande', goal: 'Demande à Isao combien de tabourets il a commandés.' },
      {
        kind: 'find', goal: 'Cherche ce que l’atelier de Sakichi sait de ce tabouret.',
        spots: [
          { at: village(3.6, 3.2, 'Baguettes de mesure'), name: 'Vingt-trois baguettes', note: 'Une par élève, du sol au coude. Sur la dernière, l’usure est à hauteur de menton : quelqu’un dormait en classe.' },
          { at: village(2.8, 12, 'Bac à copeaux'), name: 'Copeaux du pied court', note: 'Une écorce de graine de courge au milieu. Sakichi n’en mange jamais, ça se coince dans son dentier.' },
          { at: village(1.2, 4.6, 'Ardoise de l’atelier'), name: 'Bâtons à la craie', note: 'Le vingt-troisième a été effacé, refait, effacé. La manche de Sakichi est blanche jusqu’au coude.' },
        ],
      },
      {
        kind: 'walk', who: 'sakichi', to: quartier('school', -5, 0, 'Portail de l’école', { r: 5 }), goal: 'Rapporte le tabouret à l’école avec Sakichi.',
        lines: [
          ['sakichi', 'Je le porte sur la tête. Un menuisier qui porte un tabouret sous le bras, les gens croient qu’il l’a volé.'],
          ['hero', 'Une dame vient de vous demander le prix du chapeau.'],
          ['sakichi', 'Fumi refuse tout ce qui n’a pas de propriétaire. Une année, elle a refusé un poêle. On a eu froid dans les règles.', { mood: 'ruse' }],
          ['sakichi', 'Si elle nous voit, tu dis que c’est toi. Moi, elle me connaît.'],
        ],
      },
      { kind: 'trial', game: 'stealth', at: quartier('school', 3, -6, 'Couloir des classes'), goal: 'Glisse le tabouret dans la classe sans que Fumi t’entende.' },
      { kind: 'talk', who: 'fumi', talk: 'feuille.fumi.tabouret', goal: 'Fumi a tout entendu. Va t’expliquer.' },
      {
        kind: 'find', if: { is: ['feuille.tabouret', 'classe'] }, leave: true, goal: 'Pose le tabouret à côté de ta place.',
        spots: [{ at: quartier('school', 4, 0, 'Pupitre du fond'), name: 'Tabouret penché', note: 'Vide, il penche vers ton pupitre. Tu poses ta sacoche dessus pour le redresser. Il penche quand même. Tu n’insistes pas.' }],
      },
      { kind: 'talk', if: tabouretAuPont, leave: true, who: 'gorobei', talk: 'feuille.gorobei.tabouret', goal: 'Porte le tabouret au comptoir de Gorobei.' },
      { kind: 'talk', who: 'sakichi', talk: 'feuille.sakichi.penche', goal: 'Retourne à l’atelier de Sakichi. On l’entend rire depuis la rue.' },
    ],
    reward: [{ xp: 70 }, { money: 25 }],
  },
  'feuille.a-silence': {
    kind: 'side', rank: 'D', title: 'Le premier qui parle', hook: 'Deux vieux gardes se préparent à ne rien se dire.',
    if: { all: [{ done: 'feuille.place' }, { not: porter }] }, from: { who: 'heita', talk: 'feuille.heita.arbitre' },
    steps: [
      { kind: 'talk', who: 'hyoe', talk: 'feuille.hyoe.oui', goal: 'Va voir Hyôe, sur le banc de la relève.' },
      {
        kind: 'find', goal: 'Fais taire tout ce qui grince autour de la porte.',
        spots: [
          { at: village(3.8, 114.5, 'Coin de la girouette'), name: 'Coq en fer', note: 'Rouillé, vexé, bruyant. Une goutte d’huile de lampe, et il tourne comme s’il n’avait jamais rien dit.' },
          { at: village(0.5, 109, 'Coin des chats'), name: 'Gamelle unique', note: 'Trois chats, une gamelle, beaucoup d’opinions. Tu en poses deux autres. Le silence t’a coûté trois sardines.' },
          { at: village(-1, 127, 'Planche du seuil'), name: 'Planche qui gémit', note: 'On a gravé dessous, il y a longtemps : « Hyôe marche ici. » Et d’une autre main : « C’est toi qui marches ici. »' },
        ],
      },
      { kind: 'wait', hour: 2, at: village(0, 120, 'Allée de la porte', { r: 5 }), goal: 'Attends la nuit. Le concours commence à la dernière lanterne.' },
      { kind: 'trial', game: 'hunt', at: village(0, 117.5, 'Allée de la porte', { r: 4 }), goal: 'Une oie s’est échappée d’une charrette. Attrape-la avant qu’elle fasse parler quelqu’un.' },
      { kind: 'talk', who: 'genjiro', talk: 'feuille.genjiro.perdu', goal: 'Genjirô te fait signe. Approche sans bruit.' },
      { kind: 'talk', who: 'hyoe', at: village(0.6, 124, 'Sous la lanterne'), talk: 'feuille.hyoe.entend', goal: 'Retrouve Hyôe sous la lanterne.' },
      { kind: 'wait', hour: 0, at: village(0, 120, 'Allée de la porte', { r: 5 }), goal: 'Attends l’aube avec eux.' },
      { kind: 'talk', who: 'heita', talk: 'feuille.heita.verdict', goal: 'Va entendre le verdict de Heita.' },
    ],
    reward: [{ xp: 75 }, { money: 20 }, { bond: ['genjiro', 1] }],
  },
  'feuille.a-robe': {
    kind: 'side', rank: 'C', title: 'Une robe sans personne', hook: 'Une robe de mariée attend, et la commande n’est pas signée.',
    if: { all: [{ rank: 1 }, { not: porter }] }, from: { who: 'otsuru', talk: 'feuille.otsuru.robe' },
    steps: [
      {
        kind: 'find', goal: 'Examine la robe et la commande.',
        spots: [
          { at: village(-4.2, 16.9, 'Portant d’Otsuru'), name: 'Robe blanche', note: 'Quatre pinces dans le dos, aucune à la taille. Otsuru a ajouté une poche secrète, au cas où la mariée s’ennuierait.' },
          { at: village(-1.2, 8, 'Seuil d’Otsuru'), name: 'Mot sans signature', note: '« Faites beau. Payez-vous. » L’auteur a rayé trois fois le mot « mariée » avant de réussir à l’écrire.' },
        ],
      },
      {
        kind: 'trial', game: 'enquete', at: village(0.4, 9.6, 'Bout de la rue commerçante', { r: 5 }), goal: 'Trouve qui a commandé la robe.',
        with: {
          question: 'Qui a commandé cette robe sans laisser de nom ?',
          witnesses: [
            { who: 'rokuro', talk: 'feuille.robe.rokuro' },
            { who: 'hatsue', talk: 'feuille.robe.hatsue' },
            { who: 'heita', talk: 'feuille.robe.heita' },
          ],
          clues: [
            { id: 'sangle', at: village(-0.6, 119.5, 'Harnais au sol'), name: 'Sangle graduée', note: 'Des mesures à la craie, sur toute la longueur. Au garrot, on a écrit « épaules ». À la croupe, « traîne ».' },
            { id: 'ficelle', at: village(0.6, 25.5, 'Rigole de la rue'), name: 'Ficelle à monnaie', note: 'La robe a été payée en pièces percées, enfilées. On compte comme ça quand la route secoue.' },
            { id: 'chardons', at: village(3.2, 60.2, 'Coin de l’allée'), name: 'Seau de chardons', note: 'Un ruban blanc sur l’anse. Autour, des pas qui tournent en rond. Quelqu’un a répété un compliment ici, longtemps.' },
          ],
          lies: [{ who: 'rokuro', clue: 'sangle', reply: 'C’est pour une selle. Une selle blanche. Avec de la dentelle. Bon. C’est pour ma fille.' }],
          culprits: [
            { who: 'heita', text: 'Il rougit dès qu’on prononce le mot mariage.' },
            { who: 'sakichi', text: 'Il mesure tout ce qui passe, et sa lampe reste allumée la nuit.' },
            { who: 'rokuro', text: 'Il parle de ses mules à tout le monde et de sa fille à personne.' },
          ],
          truth: 'rokuro',
        },
      },
      { kind: 'talk', who: 'rokuro', talk: 'feuille.rokuro.fille', goal: 'Demande à Rokuro pourquoi il n’a pas signé.' },
      {
        kind: 'find', goal: 'Vérifie les mesures auprès de Patience.',
        spots: [{ at: village(-0.8, 123.4, 'Attelage de Rokuro'), name: 'Patience, celle de gauche', note: 'Même encolure, même dos. Elle regarde l’étoffe, puis toi. Elle trouve visiblement que le blanc la grossit.' }],
      },
      {
        kind: 'walk', who: 'otsuru', to: quartier('bath', -4, 0, 'Porche des bains', { r: 5 }), goal: 'Accompagne Otsuru jusqu’aux bains, avec la robe.',
        lines: [
          ['otsuru', 'Je retoucherai sur place. J’ai huit épingles, du fil et une opinion sur les pères.', { mood: 'ruse' }],
          ['otsuru', 'Celui-là a l’épaule droite plus haute : il porte un enfant. Celle-là rentre le ventre : elle sort de la pâtisserie.'],
          ['hero', 'Et moi ?'],
          ['otsuru', 'Toi, ta manche gauche est usée au coude. Quelqu’un te poussait toujours de ce côté-là, pour te faire rire.', { mood: 'peine' }],
          ['otsuru', 'Vingt minutes. Il fait des routes de trois semaines, et il cale devant vingt minutes.'],
        ],
      },
      { kind: 'talk', who: 'hanae', talk: 'feuille.hanae.essayage', goal: 'Apporte la robe à Hanae, à la chaufferie.' },
      { kind: 'talk', who: 'rokuro', leave: true, talk: 'feuille.rokuro.noce', goal: 'Rapporte la réponse de Hanae à Rokuro.' },
    ],
    reward: [{ xp: 95 }, { money: 35 }, { bond: ['otsuru', 1] }, { bond: ['rokuro', 1] }],
  },
  'feuille.a-tama': {
    kind: 'side', rank: 'D', title: 'Le clou numéro treize', hook: 'Une enfant très sérieuse cherche un emploi.',
    if: { all: [{ rank: 1 }, { not: porter }] }, from: { who: 'tama', talk: 'feuille.tama.metier' },
    steps: [
      { kind: 'talk', who: 'kaede', talk: 'feuille.kaede.dix', goal: 'Plaide la cause de Tama auprès de Kaede.' },
      {
        kind: 'find', goal: 'Suis la tournée de Tama et vérifie que rien ne se perd.',
        spots: [
          { at: village(-4.6, 59, 'Maison au volet'), name: 'Lettre du volet', note: '« Chère madame, merci pour l’huile. Je dors mieux. Votre volet. » À l’intérieur, on rit, puis on cherche une plume.' },
          { at: village(3.8, 79, 'Boîte bleue'), name: 'Lettre anonyme', note: '« Monsieur, votre chemise bleue vous va. La voisine est d’accord. » La voisine n’a rien signé. Elle a quand même relu.' },
          { at: village(1.6, 89, 'Caisse du chat'), name: 'Lettre au chat', note: '« Les grenouilles sont sous la troisième planche. » Le chat s’assoit sur la lettre. Tama note : reçu en main propre.' },
        ],
      },
      { kind: 'trial', game: 'toits', at: village(-0.6, 82.2, 'Muret du relais', { r: 4 }), goal: 'Tama te défie jusqu’au relais. Par les toits, évidemment.', with: { rival: 'tama', twist: 'vent' } },
      { kind: 'talk', who: 'tama', talk: 'feuille.tama.derniere', goal: 'Laisse Tama reprendre son souffle.' },
      { kind: 'wait', hour: 1, at: village(0, 91, 'Seuil du relais', { r: 5 }), goal: 'Attends que les courriers raccrochent leurs clés.' },
      { kind: 'talk', who: 'kaede', talk: 'feuille.kaede.clou', goal: 'Kaede regarde le tableau des clés. Va la rejoindre.' },
      {
        kind: 'find', goal: 'Écris une vraie lettre à Tama et cache-la dans le muret.',
        spots: [{ at: village(-1.2, 80.6, 'Creux du muret'), name: 'Pierre descellée', note: 'Tu écris trois lignes, tu en rayes deux. Il reste : « Demain, ta tournée passe devant moi. J’attends mon courrier. »' }],
      },
      { kind: 'wait', hour: 0, at: village(-0.6, 82.2, 'Muret du relais', { r: 5 }), goal: 'Attends le matin près du muret.' },
      { kind: 'talk', who: 'tama', talk: 'feuille.tama.tampon', goal: 'Tama tient une lettre à bout de bras. Va voir.' },
    ],
    reward: [{ xp: 80 }, { money: 25 }, { bond: ['tama', 1] }, { bond: ['kaede', 1] }],
  },
  'feuille.a-prets': {
    kind: 'side', rank: 'C', title: 'Paye quand tu peut', hook: 'Quelqu’un prête de l’argent en cachette, avec des fautes.',
    if: { all: [{ rank: 1 }, { not: porter }] }, from: { who: 'hatsue', talk: 'feuille.hatsue.pot' },
    steps: [
      {
        kind: 'find', goal: 'Compare les mots laissés avec l’argent.',
        spots: [
          { at: village(-0.6, 24.6, 'Pots de Hatsue'), name: 'Plus gros pot', note: 'Quatre-vingts ryôs, au ryô près. Pour savoir ça, il faut écouter Hatsue compter tout haut. Donc passer souvent.' },
          { at: village(1.2, 17.4, 'Tirelire du comptoir'), name: 'Mot encadré', note: '« C’est pour le toi. » Gorobei l’a mis sous verre. Le toit est réparé. La faute aussi, au crayon rouge.' },
          { at: village(0.6, -1, 'Seuil aux trois paires'), name: 'Sandales d’enfant', note: 'Neuves, en trois tailles. Le mot dit : « Trouvé dans la rivière. » Elles sont sèches et le prix est encore dessous.' },
        ],
      },
      { kind: 'talk', who: 'gonroku', talk: 'feuille.gonroku.double', goal: 'Interroge ce monsieur Gonroku sur son grand cœur.' },
      { kind: 'wait', hour: 2, at: village(0.4, 9.4, 'Rue des étals', { r: 5 }), goal: 'Attends la nuit. Le vrai bienfaiteur doit repasser.' },
      { kind: 'trial', game: 'filature', at: village(0.4, 9.4, 'Rue des étals', { r: 5 }), goal: 'Suis l’ombre qui dépose une bourse devant une porte.', with: { suspect: 'takeru' } },
      { kind: 'talk', who: 'takeru', talk: 'feuille.takeru.carnet', goal: 'L’ombre s’arrête à la rambarde du pont. Va lui parler.' },
      { kind: 'fight', foe: 'feuille.gonroku', with: ['feuille.neveu', 'feuille.neveu2'], at: village(0.4, -7, 'Milieu de l’avenue', { r: 5 }), goal: 'Empêche Gonroku et ses neveux d’encaisser la rue.' },
      { kind: 'wait', hour: 0, at: village(0.4, 9.4, 'Rue des étals', { r: 5 }), goal: 'Attends que la rue se réveille et ouvre ses volets.' },
      { kind: 'talk', who: 'hatsue', talk: 'feuille.hatsue.merci', goal: 'Dis à Hatsue qu’elle ne doit rien à Gonroku.' },
    ],
    reward: [{ xp: 95 }, { money: 30 }, { bond: ['takeru', 1] }],
  },
  'feuille.a-lettres': {
    kind: 'side', rank: 'C', title: 'Le casier du bas', hook: 'Kaede garde neuf lettres que personne ne réclame.',
    if: { all: [{ bells: 1 }, { not: porter }] }, from: { who: 'kaede', talk: 'feuille.kaede.casier' },
    steps: [
      { kind: 'talk', who: 'fumi', talk: 'feuille.fumi.tient', goal: 'Demande à Fumi si elle connaît le nom de l’enveloppe.' },
      { kind: 'talk', who: 'tomekichi', talk: 'feuille.tomekichi.fenetre', goal: 'Frappe à la maison à la fenêtre basse, sans dire le nom.' },
      {
        kind: 'find', goal: 'Regarde comment vit Tomekichi.',
        spots: [
          { at: village(3.6, -2.6, 'Fenêtre basse'), name: 'Fenêtre calée', note: 'Un carton la bloque grande ouverte. Dessus, une main nerveuse a écrit « Fermer ». Dessous, la même main : « Non. »' },
          { at: village(0.9, -4.6, 'Banc de la rue'), name: 'Banc à deux places', note: 'Il s’assoit toujours à droite. À gauche, le bois est usé aussi. Il l’essuie avant de s’asseoir de l’autre côté.' },
          { at: village(1.2, -9.4, 'Paillasson'), name: 'Deux creux', note: 'Deux paires de pieds, côte à côte. Dans le plus petit creux, il pose chaque soir l’arrosoir, bien au milieu.' },
        ],
      },
      {
        kind: 'trial', game: 'fantome', at: village(3.4, -11.6, 'Chambre du fond'), goal: 'Remets la chambre d’Oriku comme elle l’a laissée.',
        with: {
          name: 'Oriku',
          objects: [
            { name: 'Trousse de toile', hint: 'Fumi a lu « brancardière ». Une trousse pareille, ça se garde là où on l’attrape en courant.', spot: 'à côté de la porte' },
            { name: 'Châle', hint: 'Tomekichi accroche son manteau au deuxième clou. Il trouve le premier ridiculement bas.', spot: 'au premier clou' },
            { name: 'Pot de basilic', hint: 'Hatsue lui vend un plant chaque printemps. Il jure à chaque fois qu’il déteste ça et qu’il lui faut du soleil.', spot: 'sur le rebord de la fenêtre' },
            { name: 'Bol recollé', hint: 'Gorobei recolle ce bol tous les ans pour Tomekichi, qui boit pourtant dans l’autre, celui de droite.', spot: 'à gauche sur l’étagère' },
          ],
          echo: [
            ['oriku', 'Je laisse la fenêtre ouverte. Comme ça, je retrouverai la maison à l’odeur de ta soupe brûlée.', { mood: 'joie' }],
            ['oriku', 'Trois semaines. Ils manquent de bras pour porter les autres. Arrose le basilic, et sois poli avec lui.'],
            ['oriku', 'Et si jamais j’ai raison pour la fenêtre, tu me l’écriras. J’adorerais lire ça.', { mood: 'ruse' }],
          ],
        },
      },
      { kind: 'wait', hour: 1, at: village(0.9, -4.6, 'Banc de la rue', { r: 4 }), goal: 'Attends que Tomekichi vienne arroser.' },
      { kind: 'talk', who: 'tomekichi', talk: 'feuille.tomekichi.choix', goal: 'Montre l’enveloppe à Tomekichi.' },
      { kind: 'talk', who: 'kaede', talk: 'feuille.kaede.huit', goal: 'Raconte à Kaede ce que la lettre est devenue.' },
    ],
    reward: [{ xp: 100 }, { money: 30 }, { bond: ['kaede', 1] }],
  },
  'feuille.a-banquet': {
    kind: 'side', rank: 'C', title: 'Ce soir, Gorobei invite', hook: 'Gorobei a invité une personne. Le village entier a répondu oui.',
    if: { all: [{ bells: 1 }, { not: porter }] }, from: { who: 'gorobei', talk: 'feuille.gorobei.enseigne' },
    steps: [
      { kind: 'talk', who: 'ofuku', talk: 'feuille.ofuku.onze', goal: 'Porte l’invitation à Ofuku, au marché aux fleurs.' },
      {
        kind: 'find', goal: 'Trouve au marché de quoi nourrir bien plus de douze personnes.',
        spots: [
          { at: quartier('bazaar', 0, 8, 'Casier d’Ofuku'), name: 'Bottes de ciboule', note: 'Le nœud de la ficelle est celui de Gorobei. Aucun des deux ne sait plus qui l’a appris à l’autre.' },
          { at: quartier('bazaar', 6, -5, 'Étal du nouillier'), name: 'Sac de nouilles', note: 'Vingt kilos. Le marchand demande si c’est pour le dîner gratuit. Sa cuillère dépasse déjà de sa poche.' },
          { at: quartier('bazaar', 13, 5, 'Charrette aux œufs'), name: 'Soixante œufs', note: 'L’un d’eux fait du bruit. La fermière te le laisse au prix d’un œuf et te souhaite bon courage.' },
        ],
      },
      {
        kind: 'trial', game: 'banquet', at: village(1.2, 17.4, 'Comptoir du pont', { r: 4 }), goal: 'Tiens la cuisine avec Gorobei jusqu’au dernier client.', do: { set: 'feuille.ofuku.venue' },
        with: {
          cook: 'gorobei',
          guests: [
            'La même chose que la dernière fois. Je ne suis jamais venu.',
            'Un bol comme celui du monsieur, mais avant lui.',
            'Un œuf cuit d’un seul côté. Le gauche.',
            'Rien pour moi. Je viens vérifier que c’est vraiment gratuit.',
            'Quelque chose de tiède pour mon chat. Il vous regarde. Il sait.',
            'Des nouilles plus courtes, je suis en retard.',
            'Une demi-portion. L’autre moitié, vous me la racontez.',
            'Sans bouillon, mais qu’on sente que vous avez hésité.',
          ],
        },
      },
      { kind: 'talk', who: 'ofuku-soir', talk: 'feuille.ofuku.debout', goal: 'Ofuku est venue. Elle est restée debout, au bout du comptoir.' },
      {
        kind: 'find', if: tabouretAuPont, goal: 'Retrouve le tabouret penché dans la foule.',
        spots: [{ at: village(-2.6, 17.2, 'File d’attente'), name: 'Tabouret penché', note: 'Quelqu’un y a posé ses paquets. Il penche vers la marmite, juste assez pour que les pieds d’Ofuku touchent le sol.' }],
      },
      { kind: 'talk', if: { not: tabouretAuPont }, who: 'sakichi', talk: 'feuille.sakichi.siege', goal: 'Demande à Sakichi un tabouret à la taille d’Ofuku.' },
      { kind: 'talk', who: 'gorobei', talk: 'feuille.gorobei.sel', goal: 'Installe Ofuku et surveille la tête de Gorobei.' },
    ],
    reward: [{ xp: 100 }, { money: 40 }, { give: 'bouillon-gorobei' }],
  },
  'feuille.a-fete': {
    kind: 'side', rank: 'C', title: 'Trente-quatre lanternes de trop', hook: 'Mio a trouvé une caisse de lanternes, et le compte n’est pas bon.',
    if: { all: [{ bells: 3 }, { done: 'coeur.oubli' }, { not: porter }] }, from: { who: 'mio', talk: 'feuille.mio.caisse' },
    steps: [
      { kind: 'talk', who: 'yorie', talk: 'feuille.yorie.pari', goal: 'Demande à Yorie la permission de refaire la fête de l’avenue.' },
      {
        kind: 'find', goal: 'Rassemble les restes de la dernière fête.',
        spots: [
          { at: village(3.8, 51.8, 'Cercles de tonneau'), name: 'Anneaux poncés', note: 'Sakichi les avait gardés « pour le bois ». Ils sont emballés dans une veste de fête, repassée.' },
          { at: village(3.8, 86, 'Tambour à ficelles'), name: 'Tambour du relais', note: 'Kaede y range ses ficelles. Au fond, un vieux programme : trois manches, et Yorie en finale. Elle n’en a rien dit.' },
          { at: village(0.4, 80.5, 'Fil aux crochets'), name: 'Fil à lanternes', note: 'Otsuru l’a déjà reprisé. Elle a compté les crochets, elle aussi. Elle n’en a retiré aucun.' },
        ],
      },
      {
        kind: 'walk', who: 'tama', to: village(0.4, 9.4, 'Rue des étals', { r: 5 }), goal: 'Accroche les lanternes le long de l’avenue avec Tama.',
        lines: [
          ['tama', 'Moi je trie, toi tu accroches. C’est toi qui as les bras, c’est moi qui ai la méthode.'],
          ['tama', 'Celle-là, je ne connais pas. Celle-là non plus. J’ai demandé aux grands. Ils m’ont donné un bonbon.', { mood: 'doute' }],
          ['hero', 'Mets-les à part. Et ne lis pas les noms tout haut, pas encore.'],
          ['tama', 'Il y en a une avec un canard dessiné. Heita jure que ce n’est pas la sienne. Il l’a juré avant que je demande.', { mood: 'joie' }],
        ],
      },
      { kind: 'wait', hour: 1, at: village(3, 48.5, 'Place des stands', { r: 5 }), goal: 'Attends que la nuit tombe sur les stands.' },
      { kind: 'trial', game: 'tournoi', at: village(3, 48.5, 'Place des stands', { r: 5 }), goal: 'Bats Yorie aux trois stands. Surveille ses aiguilles.', with: { rival: 'yorie', stands: ['tambour', 'anneaux', 'bras'] } },
      { kind: 'talk', who: 'mio', leave: true, talk: 'feuille.mio.noms', goal: 'Demande à Mio ce qu’elle pense de sa première fête.' },
      { kind: 'talk', who: 'tomekichi', talk: 'feuille.tomekichi.lanterne', goal: 'Une lumière tremble à la fenêtre basse. Va voir Tomekichi.' },
      { kind: 'talk', who: 'sakichi', talk: 'feuille.sakichi.fete', goal: 'Aide Sakichi à ranger les stands.' },
      { kind: 'talk', who: 'yorie', talk: 'feuille.yorie.decret', goal: 'Va recevoir les félicitations de Yorie. Prends ton temps.' },
    ],
    reward: [{ xp: 100 }, { money: 40 }, { bond: ['mio', 1] }],
  },
}

export const items = {
  'planchette-manquer': { name: 'Couvercle gravé', kind: 'key', text: 'Quatre mots dans un couvercle de gourde. Genjirô a mis une heure à les graver et vingt ans à les trouver.' },
  'lettre-oriku': { name: 'Lettre revenue', kind: 'key', text: 'Partie vers la frontière, revenue fermée. Kaede l’époussette depuis dix ans. Le papier est plus propre que neuf.' },
  'bouillon-gorobei': { name: 'Bouillon du mardi', kind: 'food', text: 'La recette de Gorobei, corrigée par Ofuku. Il y a un grain de sel de plus. Un seul. Ils en parlent encore.' },
}

export const foes = {
  'feuille.neveu': { name: 'Le neveu', school: 'grocer', level: 5, wave: true, fury: 0.55, fate: 'rend son argent de poche et demande à rentrer' },
  'feuille.neveu2': { name: 'L’autre neveu', school: 'porter', level: 5, wave: true, fury: 0.55, fate: 'jure que c’était l’idée de l’autre' },
  'feuille.gonroku': { name: 'Gonroku', school: 'grocer', level: 5, elite: true, person: 'gonroku', intro: 'feuille.gonroku.neveux' },
}

export const secrets = {}
