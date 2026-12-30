// La place vide, la porte, le hameau rayé, et l'ombre qui marche à deux pas.
import { tour } from './tour.js'

const village = (x, z, name, more) => ({ site: 'konoha', x, z, name, ...more })
const quartier = (ward, ahead, side, name, more) => ({ site: 'konoha', ward, ahead, side, name, ...more })

// La quête « Sortir par la porte », de l'inscription à l'examen compris.
const enFile = { any: [2, 3, 4].map((n) => ({ step: ['feuille.porte', n] })) }
const file = (x, z) => village(x, z, 'File des candidats', { yaw: Math.atan2(x - 1.65, z + 31.25) })

export const people = {
  // Le même pli pour deux : Takeru attend au comptoir, et la course part de là.
  'takeru-relais': { as: 'takeru', at: village(0.8, 95.4, 'Relais des courriers'), if: { any: [{ step: ['feuille.hameau', 1] }, { step: ['feuille.hameau', 2] }] } },
  // Le matin de l'examen, ils sont huit à attendre en file, du bas de la tour jusqu'à Takeru.
  'feuille.jubei-file': { as: 'examen.jubei', at: file(0.2, -28.2), if: enFile, chat: [{ talk: 'feuille.file.jubei' }] },
  'feuille.setsu-file': { as: 'examen.setsu', at: file(-0.4, -26.3), if: enFile, chat: [{ talk: 'feuille.file.setsu' }] },
  'feuille.yuzu-file': { as: 'examen.yuzu', at: file(-0.9, -24.4), if: enFile, chat: [{ talk: 'feuille.file.yuzu' }] },
  'feuille.nene-file': { as: 'examen.nene', at: file(-1.3, -22.4), if: enFile, chat: [{ talk: 'feuille.file.nene' }] },
  'feuille.ritsu-file': { as: 'examen.ritsu', at: file(-1.7, -20.3), if: enFile, chat: [{ talk: 'feuille.file.ritsu' }] },
  'feuille.gonta-file': { as: 'examen.gonta', at: file(-2.3, -18.1), if: enFile, chat: [{ talk: 'feuille.file.gonta' }] },
  'feuille.takeru-file': { as: 'takeru', at: file(-3, -15.9), if: { any: [{ step: ['feuille.porte', 2] }, { step: ['feuille.porte', 4] }] } },
  // Le jour de la place vide, Isao fait l'appel devant l'école, puis il range la cour du dojo.
  // Quand l'étape elle-même l'appelle (0 et 5), c'est elle qui donne le lieu : pas de fiche ici,
  // sinon il se tient à deux endroits, et celui de la fiche ne dit pas la scène.
  'feuille.isao-classe': { as: 'isao', at: quartier('school', 3, -3.5, 'Porte de la classe'), if: { step: ['feuille.place', 1] }, chat: [{ talk: 'feuille.isao.compte' }] },
  'feuille.isao-dojo': { as: 'isao', at: quartier('school', -2, 18, 'Cour du dojo'), if: { any: [3, 4].map((n) => ({ step: ['feuille.place', n] })) }, chat: [{ talk: 'feuille.isao.cible' }] },
  kuzuri: {
    name: 'Kuzuri', role: 'Maître des écluses', at: village(-2.7, -23.2, 'Table des écluses'), body: { kind: 1, seed: 88 },
    if: { rank: 1 },
    voice: 'Raisonnable, chiffré, jamais en colère. Remercie toujours avant de refuser.',
    chat: [
      { if: { is: ['coeur.fin', 'porter'] }, talk: 'coeur.kuzuri.barre' },
      { if: { done: 'coeur.sommet' }, talk: 'coeur.kuzuri.apres' },
      { talk: 'feuille.kuzuri.niveau' },
    ],
  },
  hatsue: {
    name: 'Hatsue', role: 'Marchande de graines', at: village(4.3, 28, 'Étal aux graines'), body: { kind: 5, seed: 19 },
    voice: 'Très vieille, très précise sur ce qui pousse, très vague sur le reste.',
    chat: [{ if: { any: [{ is: ['coeur.fin', 'rompre'] }, { is: ['coeur.fin', 'porter'] }] }, talk: 'coeur.hatsue.poirier' }, { talk: 'feuille.hatsue.graines' }],
  },
  heita: {
    name: 'Heita', role: 'Sentinelle du pont', at: village(-3.4, 47.4, 'Guérite du pont'), body: { kind: 2, seed: 34 },
    voice: 'Jeune, zélé, note tout. Rougit quand il invente.',
    chat: [{ if: { is: ['coeur.fin', 'porter'] }, talk: 'coeur.heita.retard' }, { if: { done: 'feuille.pas' }, talk: 'feuille.heita.apres' }, { talk: 'feuille.heita.carnet' }],
  },
}

export const talks = {
  // La file des candidats, avant l'examen. Le reste, ils se le disent pendant.
  'feuille.file.jubei': { who: 'examen.jubei', start: 'a', nodes: { a: { say: [
    ['examen.jubei', 'Première place, comme tous les ans. J’arrive la veille. Le pavé a pris la forme de mes sandales.', { mood: 'ruse' }],
  ] } } },
  'feuille.file.setsu': { who: 'examen.setsu', start: 'a', nodes: { a: { say: [
    ['examen.setsu', 'Vous êtes derrière moi ? C’est parfait. Restez-y. C’est une place qui vous va très bien.', { mood: 'ruse' }],
  ] } } },
  'feuille.file.yuzu': { who: 'examen.yuzu', start: 'a', nodes: { a: { say: [
    ['examen.yuzu', 'Cette file avance de onze centimètres par minute. Isao recevra Takeru dans une heure cinquante. Il lui a dit « tout de suite ».', { mood: 'doute' }],
  ] } } },
  'feuille.file.nene': { who: 'examen.nene', start: 'a', nodes: { a: { say: [
    ['examen.nene', 'Non, je ne viens pas de passer. Enfin, si. Mais je suis revenue. Regarde plutôt les autres, il y en a plein.', { mood: 'ruse' }],
  ] } } },
  'feuille.file.ritsu': { who: 'examen.ritsu', start: 'a', nodes: { a: { say: [
    ['examen.ritsu', 'Reste dans le panier, Capitaine. Oui, il y a quelqu’un. Non, on ne picore pas les gens avant l’examen.', { mood: 'calme' }],
  ] } } },
  'feuille.file.gonta': { who: 'examen.gonta', start: 'a', nodes: { a: { say: [
    ['examen.gonta', 'Tu veux passer devant ? Passe. Pardon. Je prends beaucoup de place, dans les files. Et dans les couloirs. Pardon.', { mood: 'peur' }],
  ] } } },
  'feuille.isao.compte': { who: 'isao', start: 'a', nodes: { a: { say: [
    ['isao', 'Commence sans moi. Je recompte les élèves. J’arrive toujours à un de trop, et ils sont tous très sages.', { mood: 'doute' }],
  ] } } },
  'feuille.isao.cible': { who: 'isao', start: 'a', nodes: { a: { say: [
    ['isao', 'Je décroche les cibles. La troisième résiste. Elle a dû voir quelque chose.', { mood: 'ruse' }],
  ] } } },
  'feuille.kuzuri.niveau': tour('feuille.tour.kuzuri', 'kuzuri',
    ['Merci de t’arrêter. La rivière est à quatre pieds deux. Je préfère quatre pieds. On dort mieux avec des chiffres ronds.'],
    ['Merci de ne pas courir près des vannes. Quelqu’un qui tombe, c’est deux heures de retard et un formulaire.'],
    ['On me reproche de tout compter. Merci de me le dire. C’est la onzième fois cette année.', 'ruse']),
  'feuille.hatsue.graines': tour('feuille.tour.hatsue', 'hatsue',
    ['Ces graines viennent d’une vallée, en amont. Elles poussent très bien. La vallée, je ne sais plus laquelle.', 'doute'],
    ['Trois graines par trou. Une pour la terre, une pour l’oiseau, une pour toi. L’oiseau n’a jamais dit merci.', 'joie'],
    ['Je te ferais bien un prix. Mais lequel ? Je ne me souviens que des grands froids et des petites fèves.', 'ruse']),
  'feuille.heita.carnet': tour('feuille.tour.heita', 'heita',
    ['Une charrette, deux canards, une dispute. Je note tout. Pour les canards, j’ai mis des prénoms.'],
    ['Un chat est passé deux fois. La deuxième, il avait l’air pressé. J’ai souligné.', 'doute'],
    ['Mon chef trouve que je note trop. Je l’ai noté.', 'joie']),
  'feuille.heita.apres': tour('feuille.tour.pas', 'heita',
    ['Maintenant j’écris aussi ce que j’entends sans le voir. Ça remplit vite une page.', 'peur'],
    ['Les canards vont bien. Je te le dis parce que c’est la seule bonne nouvelle de la page.', 'joie']),

  'feuille.isao.appel': { who: 'isao', start: 'a', nodes: {
    a: {
      say: [
        ['isao', 'Tu tombes bien. Une clochette par élève, une réponse par clochette. J’en ai une qui répond toute seule.', { mood: 'doute' }],
        ['isao', 'Regarde par la fenêtre. Le pupitre à côté du tien est vide. J’allais te demander pourquoi tu le regardes, mais je le regarde aussi.'],
      ],
      pick: [
        { text: 'C’est la place de Nao.', to: 'nao' },
        { text: 'Depuis quand est-il vide ?', to: 'quand' },
      ],
    },
    nao: { say: [['isao', 'Je connais mes élèves. Je connais même leurs excuses. Ce nom-là ne m’a jamais rendu un devoir en retard.', { mood: 'peur' }]], to: 'fin', do: { set: ['isao.place', 'nao'] } },
    quand: { say: [['isao', 'Depuis toujours. Et pourtant l’encrier est plein, et l’encre est d’hier.', { mood: 'peur' }]], to: 'fin', do: { set: ['isao.place', 'encre'] } },
    fin: {
      say: [
        ['shinobi.iruka', 'Attends, Isao. J’ai retrouvé un devoir dans le casier de ce pupitre. Regarde ma correction, en rouge.', { mood: 'doute' }],
        ['hero', '« Excellent lancer. À présent, essaie de toucher TA cible. »'],
        ['shinobi.iruka', 'J’ai mis deux fois « excellent ». Il fallait bien qu’il ait une bonne note à montrer chez lui.', { mood: 'peine', shot: 'close' }],
        ['isao', 'Tu sais à qui ?'],
        ['shinobi.iruka', 'Non. Je vais refaire l’appel dans toutes les classes. Cette fois, je compte aussi les bureaux.'],
        ['isao', 'On va faire la leçon, comme tous les matins. Toi, écoute ce qui répond à côté de toi. Moi, je vais avoir l’air calme. Il en faut un.'],
      ],
    },
  } },
  'feuille.isao.feuille': { who: 'isao', start: 'a', nodes: {
    a: {
      say: [
        ['isao', 'Il y avait une feuille clouée derrière la troisième cible. Avec un nom au dos. Nao.', { mood: 'doute' }],
        ['isao', 'C’est mon écriture. Je fais les N comme des échelles depuis l’enfance. Je n’ai pas écrit ça.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Vous l’avez écrit. Il visait mal, ce jour-là. Vous avez dit que la cible avait de la chance.'],
        ['isao', 'C’est bien une phrase à moi.', { mood: 'peine' }],
        ['shinobi.sakura', 'Ne frottez pas le papier. Là, sur le bord, il y a une empreinte de pouce dans le sang séché.'],
        ['hero', 'Il se piquait toujours en fixant les cibles.'],
        ['shinobi.sakura', 'Et moi, je découpais mes pansements en deux pour qu’il puisse plier le pouce. Regarde ma trousse.', { mood: 'doute' }],
        ['hero', 'Ils sont tous coupés.'],
        ['shinobi.sakura', 'Oui. Je vais voir combien de patients ont disparu de mes fiches.', { mood: 'peur', shot: 'close' }],
      ],
      do: [{ give: 'feuille-nao' }, { bond: ['isao', 1] }],
    },
  } },

  'feuille.genjiro.barre': { who: 'genjiro', start: 'a', nodes: {
    a: {
      say: [
        ['genjiro', 'Halte. Le rabat de ta sacoche.'],
        ['hero', 'Il est vide.'],
        ['genjiro', 'Un rabat vide, ça se lit vite. Ça dit : « Rentre dîner. »', { mood: 'ruse' }],
        ['hero', 'Nao est passé par ici, la nuit des cloches. Vous étiez à votre poste.'],
        ['genjiro', 'Je suis toujours à mon poste. C’est le principe du poste.'],
        ['genjiro', 'Regarde la hampe, à hauteur d’épaule. De la cire. Je n’ai pas de bougie.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Il en avait plein la manche.', { mood: 'peur' }],
        ['genjiro', 'Alors quelqu’un m’a frôlé, et j’ai dit bonsoir à personne. Et moi qui croyais que le plus lourd, ici, c’était la porte.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Laissez-moi le rattraper.', to: 'rattraper' },
        { text: 'Et si je passe quand même ?', to: 'force' },
        { text: '[Gratter la cire du bout de l’ongle]', to: 'cire' },
      ],
    },
    rattraper: { say: [['genjiro', 'On me dit ça une fois par mois. Toujours quelqu’un de pressé, toujours une bonne raison. Mes mauvaises nuits ont toutes commencé par une bonne raison.', { mood: 'peine' }]], to: 'fin' },
    force: { say: [['genjiro', 'Tu me trouveras debout. C’est à peu près tout ce que je sais faire, mais je le fais depuis vingt ans.', { mood: 'ruse' }]], to: 'fin', do: { set: 'genjiro.force' } },
    cire: { say: [['genjiro', 'Garde-la, si tu veux. Moi, je garde la lance. On surveille chacun ce qu’on a laissé passer.', { mood: 'doute' }]], to: 'fin', do: { set: 'genjiro.cire' } },
    fin: {
      say: [
        ['hero', 'Qu’est-ce qu’il vous faut, pour ouvrir ?'],
        ['genjiro', 'Dormir après. Ça n’a l’air de rien.'],
        ['genjiro', 'Isao fait passer l’examen aujourd’hui. Avec une ligne sur le rabat, la règle dit que j’ouvre. La règle est plus vieille que la porte, et la porte grince.'],
        ['hero', 'C’est quoi, la dernière épreuve ?', { mood: 'doute' }],
        ['genjiro', 'Elle est large, elle a une épaule et un genou qui se plaignent, et elle te parle.', { mood: 'ruse' }],
        ['genjiro', 'Va voir Isao, au bas de la tour. Et tout à l’heure, ne te retiens pas. Si tu passes parce que j’ai été gentil, je ne dormirai pas non plus.', { shot: 'close' }],
      ],
    },
  } },
  'feuille.genjiro.ouvre': { who: 'genjiro', start: 'a', nodes: {
    a: {
      say: [
        ['genjiro', 'Aide-moi avec la lance. Pour le dessin, tout le monde m’a relevé. Elle, personne n’y a pensé.', { mood: 'épuisé' }],
        ['hero', 'Je vous ai fait mal ?', { mood: 'peur' }],
        ['genjiro', 'Laisse-moi demander. L’épaule dit oui. Le genou dit oui. Ils ne sont jamais d’accord sur rien, alors je vais les écouter.', { mood: 'joie' }],
        ['genjiro', 'Vingt ans que je fais la dernière épreuve. Aujourd’hui, j’ai eu envie d’applaudir. Ne le raconte pas trop fort, j’ai une lance à faire respecter.', { mood: 'ruse', if: { is: ['epreuve.feuille.porte', 3] } }],
        ['genjiro', 'C’était laid. Vraiment laid. Et chaque fois que je levais la tête, tu étais encore là.', { mood: 'joie', if: { is: ['epreuve.feuille.porte', 1] } }],
        ['genjiro', 'Tu avais annoncé que tu passerais quand même. J’apprécie les gens qui préviennent.', { mood: 'ruse', if: { flag: 'genjiro.force' } }],
        ['genjiro', 'Tu as encore la cire sous l’ongle. Toute une journée, et tu ne l’as pas lâchée.', { mood: 'doute', if: { flag: 'genjiro.cire' } }],
        ['genjiro', 'Le neuvième clou, je l’ai déjà vérifié deux fois. Il tient. C’est moi qui n’étais pas tranquille.', { mood: 'peine', if: { is: ['genin.nao', 'porte'] } }],
        ['genjiro', 'Isao a inscrit quelqu’un absent, tout en bas. En vingt ans, c’est le premier absent que j’ai envie de voir arriver.', { mood: 'peine', if: { is: ['genin.nao', 'sacoche'] } }],
      ],
      to: 'takeru',
    },
    takeru: {
      say: [
        ['genjiro', 'Takeru a sa ligne aussi. Il est parti la montrer à la rambarde.', { mood: 'joie' }],
        ['hero', 'Alors le caillou, c’était un enfant.', { if: { is: ['takeru.examen', 'caillou'] } }],
        ['genjiro', 'Il a treize ans, maintenant. Il était dans la foule, il criait plus fort que tout le monde. Takeru m’a juré qu’il ne le connaissait pas.', { mood: 'joie', shot: 'close', if: { is: ['takeru.examen', 'caillou'] } }],
      ],
      to: 'ouvre',
    },
    ouvre: {
      say: [
        ['genjiro', 'Recule. Elle ouvre vers nous. Les gens l’oublient, et ils la prennent dans le nez.'],
        ['hero', 'Elle ne grince pas.', { mood: 'doute', shot: 'wide' }],
        ['genjiro', 'Je l’ai huilée ce matin.', { shot: 'close' }],
        ['hero', 'Il est parti de quel côté ?', { mood: 'peine' }],
        ['genjiro', 'C’est l’ennui, avec un dehors. Il y en a dans toutes les directions. Trouve d’abord laquelle.', { mood: 'doute' }],
      ],
      pick: [
        { text: '[Passer la porte, puis revenir]', to: 'passer' },
        { text: 'Laissez-la ouverte, cette nuit.', to: 'ouverte' },
      ],
    },
    passer: { say: [['genjiro', 'Un dehors. Un dedans. Tu vois, ce n’est pas compliqué, quand les gens y mettent du leur.', { mood: 'peine' }]], to: 'fin', do: { set: ['porte.seuil', 'passer'] } },
    ouverte: {
      say: [
        ['genjiro', 'Jusqu’à quelle heure ?'],
        ['hero', 'Jusqu’à ce qu’il rentre.'],
        ['genjiro', 'Alors il me faut une couverture.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin', do: [{ set: ['porte.seuil', 'ouverte'] }, { bond: ['genjiro', 1] }],
    },
    fin: { say: [['genjiro', 'File voir Kaede. Elle a sorti son fil avant la fin de la première épreuve. Elle prétend que c’était pour un bouton.', { mood: 'joie' }]] },
  } },

  'feuille.kaede.hameau': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Un pli pour la tour. Urgent. Takeru a le même. Je n’ai pas confiance dans la pluie, alors j’envoie deux paires de jambes.'],
        ['takeru', 'Elle dit la pluie, elle pense à toi.', { mood: 'ruse' }],
        ['kaede', 'Je pense à la pluie. Partez.'],
      ],
    },
  } },
  'feuille.kaede.carte': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Le cachet a fondu. C’est un morceau de carte. Une vallée, en amont, et un hameau rayé à la règle.'],
        ['shinobi.sasuke', 'Incline la carte. Encore. Le trait noir passe sous le sceau de la tour.', { shot: 'close' }],
        ['hero', 'Donc quand ils l’ont approuvée…'],
        ['shinobi.sasuke', 'Le hameau était déjà rayé. Je vais suivre la rivière. Où est le gué ?'],
        ['kaede', 'On prend le sentier du moulin, puis à gauche au poirier fendu. Il y a une pierre plate où on enlève ses chaussures.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Vous y êtes déjà allée ?'],
        ['kaede', 'Jamais.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Le poirier, il donne encore ?', to: 'poirier' },
        { text: 'Qui a rayé ce hameau ?', to: 'qui' },
      ],
    },
    poirier: { say: [['kaede', 'Des petites poires dures. On les mettait dans la paille. Sors d’ici, s’il te plaît. Dix minutes.', { mood: 'peine' }]], do: [{ set: ['hameau', 'poirier'] }, { bond: ['kaede', 1] }, { give: 'carte-rayee' }] },
    qui: { say: [['kaede', 'Quelqu’un qui possède une bonne règle. Le trait ne tremble pas. Le mien aurait tremblé.', { mood: 'colère' }]], do: [{ set: ['hameau', 'regle'] }, { give: 'carte-rayee' }] },
  } },

  'feuille.heita.deux': { who: 'heita', start: 'a', nodes: {
    a: {
      say: [
        ['heita', 'Cette nuit, une ombre sur le pont. Une seule. Et deux pas. J’ai compté trois fois, avec les doigts.', { mood: 'peur' }],
        ['heita', 'J’ai demandé qui va là. J’ai oublié d’attendre la réponse. Je ne sais pas pourquoi j’ai oublié.'],
        ['shinobi.kiba', 'Akamaru a suivi une odeur jusqu’au milieu du pont. Et là, il s’est couché aux pieds d’un type que je voyais même pas.', { mood: 'doute' }],
        ['shinobi.hinata', 'Je viens de le retrouver. Avec le Byakugan, je vois son chakra derrière la lanterne. Il se tient le poignet.', { shot: 'close' }],
        ['hero', 'Lequel ?'],
        ['shinobi.hinata', 'Le gauche. Oh… Il vient de retirer sa main. Il a vu qu’on le regardait.', { mood: 'peur' }],
        ['shinobi.kiba', 'Je couvre la sortie. Remonte sa piste avant que j’oublie pourquoi je suis là.'],
      ],
    },
  } },
  'feuille.temoin.heita': { who: 'heita', start: 'a', nodes: {
    a: { say: [['heita', 'J’étais à mon poste toute la nuit. Toute. Sans bouger. Même pas pour un beignet.', { mood: 'peur' }]] },
  } },
  'feuille.temoin.hatsue': { who: 'hatsue', start: 'a', nodes: {
    a: { say: [['hatsue', 'Quelqu’un m’a acheté des graines de courge à minuit. Il a payé juste, et il m’a dit « comme d’habitude ». Je n’ai pas d’habitué.', { mood: 'doute' }]] },
  } },
  'feuille.temoin.gorobei': { who: 'gorobei', start: 'a', nodes: {
    a: { say: [['gorobei', 'Un bol manquait, et la monnaie était dedans. Un voleur qui paie, ça me vexe. J’aurais ajouté un œuf.', { mood: 'colère' }]] },
  } },
  'feuille.heita.vu': { who: 'heita', start: 'a', nodes: {
    a: {
      say: [
        ['heita', 'Il était là ! Contre la troisième lanterne. Je l’ai regardé en face et j’ai pensé à mes canards.', { mood: 'peur' }],
        ['hero', 'Il m’a vu. Il a secoué la tête, et il a couru.', { mood: 'peine' }],
        ['shinobi.hinata', 'Il a fait demi-tour une fois. Au moment où tu as trébuché. Il a failli revenir te chercher.', { mood: 'peine' }],
        ['heita', 'On court quand on a peur de quelqu’un.'],
        ['hero', 'Ou pour quelqu’un.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: '[Garder la graine de courge tombée de sa poche]', to: 'graine' },
        { text: '[Faire sonner la clochette vers les toits]', to: 'sonner' },
      ],
    },
    graine: { say: [['heita', 'Il en a semé une tous les dix pas. On dirait qu’il voulait qu’on sache par où, mais pas trop vite.']], do: [{ set: ['nao.fuite', 'graine'] }, { give: 'graine-courge' }] },
    sonner: { say: [['heita', 'Ça a répondu. Loin, vers la forêt. Tu as entendu ? Dis-moi que je peux l’écrire.', { mood: 'peur' }]], do: { set: ['nao.fuite', 'reponse'] } },
  } },
}

export const quests = {
  'feuille.place': {
    kind: 'main', rank: 'D', title: 'Une place vide', auto: true, if: { done: 'feuille.matin' },
    steps: [
      { kind: 'talk', who: 'isao', at: quartier('school', 3, -3.5, 'Porte de la classe'), talk: 'feuille.isao.appel', goal: 'Rejoins Iruka à l’école et interroge Isao sur le pupitre vide.' },
      { kind: 'chapter', n: 1, at: quartier('school', 1, 0, 'Porte de la classe', { r: 5 }), goal: 'Fais la leçon du jour, et écoute la clochette qui répond à côté de toi.' },
      { kind: 'chapter', n: 2, who: 'isao', at: quartier('school', -4.5, 18, 'Cour du dojo', { r: 5 }), goal: 'Rejoins Isao au dojo et touche les cibles avant que les feuilles tombent.' },
      {
        kind: 'find', goal: 'Fais le tour de la classe. Nao a forcément laissé quelque chose.',
        spots: [
          { at: quartier('school', 4, 0, 'Fenêtre du fond'), name: 'Fenêtre ouverte', note: 'Le pupitre est juste derrière. L’encrier est plein. Deux initiales sont gravées dans le bois : la tienne, et un N en travers.' },
          { at: quartier('school', 6, 6, 'Casiers de l’entrée'), name: 'Casier à sandales', note: 'Tous les casiers portent une étiquette. Celui-ci garde seulement quatre trous de punaise.' },
          { at: quartier('school', 10, -6, 'Coin des billes'), name: 'Bille coincée', note: 'Entre deux pavés. Nao l’avait perdue en avril. Il t’accusait encore la semaine dernière.' },
        ],
      },
      { kind: 'wait', hour: 1, at: quartier('school', 3, 4, 'Banc de l’école', { r: 4 }), goal: 'Attends la fin des cours, sur le banc de l’école.' },
      { kind: 'talk', who: 'isao', at: quartier('school', -2, 18, 'Cour du dojo'), talk: 'feuille.isao.feuille', goal: 'Isao a trouvé quelque chose derrière la troisième cible. Rejoins-le au dojo.' },
    ],
    reward: [{ xp: 130 }, { money: 30 }],
  },
  'feuille.porte': {
    kind: 'main', rank: 'D', title: 'Sortir par la porte', auto: true, if: { done: 'feuille.sommeil' },
    steps: [
      { kind: 'wait', hour: 0, at: village(0, 92, 'Seuil du relais', { r: 5 }), goal: 'Genjirô n’ouvre à personne la nuit. Rentre dormir au relais.' },
      { kind: 'talk', who: 'genjiro', talk: 'feuille.genjiro.barre', goal: 'Nao a dû sortir par la grande porte. Demande à Genjirô de te l’ouvrir.' },
      { kind: 'talk', who: 'isao', talk: 'feuille.isao.epreuve', goal: 'Isao inscrit les candidats, au bas de la tour.' },
      { kind: 'talk', who: 'takeru', talk: 'feuille.takeru.troisieme', at: village(-3, -15.9, 'File des candidats'), goal: 'Takeru sautille au bout de la file. Demande-lui pourquoi.' },
      { kind: 'trial', game: 'examen', at: village(2, -27, 'Bas de la tour', { r: 5 }), goal: 'Rejoins les autres candidats au bas de la tour.', with: { exam: 'genin' } },
      { kind: 'talk', who: 'genjiro', talk: 'feuille.genjiro.ouvre', goal: 'Les autres sont partis finir le pain de Gonta. Aide Genjirô à ramasser sa lance.' },
      { kind: 'wait', hour: 2, at: village(0, 92, 'Seuil du relais', { r: 5 }), goal: 'Rentre au relais. La lampe de Kaede est encore allumée.' },
      { kind: 'talk', who: 'kaede', talk: 'feuille.kaede.couture', goal: 'Donne ta sacoche à Kaede.' },
    ],
    reward: [{ rank: 1 }, { xp: 180 }, { money: 50 }],
  },
  'feuille.hameau': {
    kind: 'main', rank: 'D', title: 'Le hameau rayé', auto: true, if: { done: 'feuille.archives' },
    steps: [
      { kind: 'wait', hour: 0, at: village(0, 92, 'Seuil du relais', { r: 5 }), goal: 'Dors au relais. Kaede distribue les plis urgents avant le petit déjeuner.' },
      { kind: 'talk', who: 'kaede', talk: 'feuille.kaede.hameau', goal: 'Kaede a un pli urgent pour la tour.' },
      { kind: 'chapter', n: 4, at: village(0, 92, 'Seuil du relais', { r: 5 }), goal: 'Porte le pli à la tour avant Takeru, par les toits.', with: { rival: 'takeru', twist: 'feuilles' } },
      { kind: 'talk', who: 'kuzuri', talk: 'feuille.kuzuri.pli', goal: 'Remets le pli à Kuzuri, le maître des écluses.' },
      {
        kind: 'find', goal: 'Cherche d’où vient le morceau de carte resté au fond de ta sacoche.',
        spots: [
          { at: village(5.6, 31.4, 'Sacs de graines'), name: 'Sac de toile', note: 'Le nom de la vallée est cousu sur le sac. Le fil a été tiré, lettre après lettre, très proprement.' },
          { at: village(-3.4, 24, 'Pierre des crues'), name: 'Repère de crue', note: 'Une marque récente, bien plus haute que toutes les autres. Personne n’a encore vu l’eau monter jusque-là.' },
          { at: village(3.4, 57, 'Panneau des sentiers'), name: 'Flèche dévissée', note: 'Quatre trous dans le bois, du côté de la vallée. La mousse a déjà commencé à les boucher.' },
        ],
      },
      { kind: 'wait', hour: 1, at: village(0, 88, 'Allée du relais', { r: 5 }), goal: 'Attends que le relais se vide.' },
      { kind: 'talk', who: 'kaede', talk: 'feuille.kaede.carte', goal: 'Montre le morceau de carte à Kaede.' },
    ],
    reward: [{ xp: 160 }, { money: 45 }],
  },
  'feuille.pas': {
    kind: 'main', rank: 'C', title: 'Le pas de trop', auto: true, if: { done: 'feuille.hameau' },
    steps: [
      { kind: 'wait', hour: 0, at: village(0, 92, 'Seuil du relais', { r: 5 }), goal: 'Va te coucher. Cette nuit, c’est Heita qui garde le pont.' },
      { kind: 'talk', who: 'heita', talk: 'feuille.heita.deux', goal: 'Écoute Heita au pont. Hinata et Kiba ont retrouvé une piste.' },
      {
        kind: 'chapter', n: 5, at: village(-1.5, 46, 'Entrée du pont', { r: 5 }), goal: 'Trouve qui a traversé le pont cette nuit.',
        with: {
          question: 'Qui a traversé le pont sans que personne s’en souvienne ?',
          witnesses: [
            { who: 'heita', talk: 'feuille.temoin.heita' },
            { who: 'hatsue', talk: 'feuille.temoin.hatsue' },
            { who: 'gorobei', talk: 'feuille.temoin.gorobei' },
          ],
          clues: [
            { id: 'beignet', at: village(-4, 50, 'Derrière la guérite'), name: 'Papier de beignet', note: 'Encore gras. Il porte le tampon d’une échoppe qui ferme à minuit, de l’autre côté du pont.' },
            { id: 'graines', at: village(2.8, 38, 'Troisième lanterne'), name: 'Graines de courge', note: 'Une tous les dix pas. Nao en grignote quand il réfléchit et il prétend que c’est pour les oiseaux.' },
            { id: 'bol', at: village(4, 22, 'Marche du comptoir'), name: 'Bol rincé', note: 'Double algue, sans oignon. L’oignon est rangé sur le bord, en rond, comme une petite cour.' },
          ],
          lies: [{ who: 'heita', clue: 'beignet', reply: 'Bon. Cinq minutes. Il était au sucre. J’ai laissé le pont tout seul et depuis je compte les pas des autres.' }],
          culprits: [
            { who: 'takeru', text: 'Il rôde sur le pont chaque soir et ne dit jamais pourquoi.' },
            { who: 'rokuro', text: 'Il part avant l’aube et ses mules font le bruit de deux personnes.' },
            { who: 'nao', text: 'Il mange sans oignon, il sème des graines, et personne ne l’a vu.' },
          ],
          truth: 'nao',
        },
      },
      { kind: 'trial', game: 'filature', at: village(0, 36, 'Troisième lanterne', { r: 5 }), goal: 'Suis l’ombre dans la foule sans la perdre.', with: { suspect: 'nao', twist: 'brume' } },
      { kind: 'go', at: village(0, 60, 'Fin du pont', { r: 5 }), goal: 'Rejoins l’endroit où les pas s’arrêtent.' },
      { kind: 'talk', who: 'heita', talk: 'feuille.heita.vu', goal: 'Heita l’a vu, lui aussi. Demande-lui avant qu’il oublie.' },
    ],
    reward: [{ xp: 180 }, { money: 45 }],
  },
}
talks['feuille.kuzuri.pli'] = { who: 'kuzuri', start: 'a', nodes: {
  a: {
    say: [
      ['kuzuri', 'Merci. Deux coureurs pour un seul pli, c’est une dépense. Je la note, je ne la reproche pas.'],
      ['kuzuri', 'Il manque un feuillet. Le papier pesait vingt grammes au départ.', { mood: 'doute' }],
    ],
    pick: [
      { text: 'La pluie, sans doute.', to: 'pluie' },
      { text: 'Que disait-il, ce feuillet ?', to: 'demande' },
    ],
  },
  pluie: { say: [['kuzuri', 'Il n’a pas plu. Merci quand même d’avoir cherché une réponse.', { mood: 'ruse' }]], do: { set: ['kuzuri.pli', 'mensonge'] } },
  demande: { say: [['kuzuri', 'Un niveau d’eau. Rien qui empêche de dormir. C’est même l’inverse.', { mood: 'calme' }]], do: { set: ['kuzuri.pli', 'question'] } },
} }

export const items = {
  'feuille-nao': { name: 'Feuille au nom de Nao', kind: 'key', text: 'Des N en forme d’échelle. La main d’Isao, sans le souvenir d’Isao.' },
  'carte-rayee': { name: 'Morceau de carte', kind: 'key', text: 'Un hameau barré à la règle. Au verso, le papier a gardé le relief du nom.' },
  'graine-courge': { name: 'Graine de courge', kind: 'key', text: 'Grillée, salée, à moitié grignotée. Une piste laissée par quelqu’un qui espérait être suivi.' },
}
