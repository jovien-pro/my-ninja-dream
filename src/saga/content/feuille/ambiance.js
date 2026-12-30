// La vie du village entre deux étapes : huit habitants, dix feux de camp, quatorze choses à remarquer.
// Dans chaque « start », l’état le plus avancé vient en premier.
const village = (x, z, name, more) => ({ site: 'konoha', x, z, name, ...more })
const quartier = (ward, ahead, side, name, more) => ({ site: 'konoha', ward, ahead, side, name, ...more })

const porter = { is: ['coeur.fin', 'porter'] }
const garder = { is: ['coeur.fin', 'garder'] }
const rompre = { is: ['coeur.fin', 'rompre'] }
const oublieur = { not: 'liens.takeru.retour' }
const retrouve = { flag: 'liens.takeru.retour' }

export const people = {
  wasuke: {
    name: 'Wasuke', role: 'Garde de la tour', at: village(-4.2, -13.4, 'Guichet de la tour'), body: { kind: 2, seed: 58 },
    voice: 'Récite le règlement, puis l’applique de travers. Salue trop tôt, trop tard, ou avec la mauvaise main.',
    chat: [{ talk: 'feuille.wasuke.guichet' }],
  },
  shige: {
    name: 'Shige', role: 'Lavandière', at: village(7.5, 32.4, 'Lavoir du pont'), body: { kind: 5, seed: 46 },
    voice: 'Parle fort, par-dessus l’eau. Lit la journée des gens sur leurs taches et ne se trompe pas.',
    chat: [{ talk: 'feuille.shige.lavoir' }],
  },
  tokubei: {
    name: 'Tokubei', role: 'Allumeur de lanternes', at: village(-3.6, 56, 'Escabeau des lanternes'), body: { kind: 8, seed: 23 },
    voice: 'Siffle entre deux phrases. Parle des lanternes comme d’élèves inégales.',
    chat: [{ talk: 'feuille.tokubei.escabeau' }],
  },
  otoki: {
    name: 'Otoki', role: 'Sage-femme', at: quartier('hospital', -2, 16, 'Banc des veilleuses'), body: { kind: 6, seed: 84 },
    voice: 'Tutoie tout le monde, elle l’a vu naître. Compte en naissances, dort debout, ne s’attendrit que sur les oreilles.',
    chat: [{ talk: 'feuille.otoki.noeuds' }],
  },
  kichibei: {
    name: 'Kichibei', role: 'Graveur de cartes', at: quartier('bazaar', -2, 20, 'Étal aux cartes'), body: { kind: 1, seed: 35 },
    voice: 'S’excuse des distances comme d’une faute personnelle. N’a jamais voyagé, à cause des charrettes.',
    chat: [{ talk: 'feuille.kichibei.etal' }],
  },
  omitsu: {
    name: 'Omitsu', role: 'Patronne des bains', at: quartier('bath', -2, -14, 'Fourneau des bains'), body: { kind: 4, seed: 91 },
    voice: 'Crie à cause de la vapeur, même dehors. Reconnaît les gens de dos et garde leurs secrets à voix haute.',
    chat: [{ talk: 'feuille.omitsu.vapeur' }],
  },
  zenroku: {
    name: 'Zenroku', role: 'Gardien du stade', at: quartier('arena', -2, 14, 'Enclos de Caporal'), body: { kind: 7, seed: 17 },
    voice: 'Traduit ce que pense son oie. Ne dit jamais ce qu’il pense, lui.',
    chat: [{ talk: 'feuille.zenroku.ronde' }],
  },
  komaki: {
    name: 'Komaki', role: 'Huit ans, cheffe de bande', at: quartier('court', -2, -18, 'Marelle du vieux mur'), body: { kind: 9, seed: 29 },
    voice: 'Négocie tout. Invente les règles pendant la partie et les défend comme si elles étaient gravées.',
    chat: [{ talk: 'feuille.komaki.marelle' }],
  },
}

export const talks = {
  'feuille.wasuke.guichet': {
    who: 'wasuke',
    start: [
      { if: porter, to: 'inconnu' }, { if: { rank: 4 }, to: 'maison' }, { if: { all: [{ rank: 3 }, { done: 'coeur.conseil' }] }, to: 'seance' },
      { if: { flag: 'coeur.oubli' }, to: 'fiche' }, { if: { rank: 2 }, to: 'salut' }, { if: { rank: 1 }, to: 'paillasson' }, 'barre',
    ],
    nodes: {
      barre: {
        say: [
          ['wasuke', 'Les élèves, c’est la petite porte. La petite porte est fermée. Je n’invente rien, c’est écrit là, et c’est moi qui l’ai écrit.'],
        ],
        pick: [
          { text: 'J’ai un pli pour en haut.', to: 'pli' },
          { text: 'Il manque un T à « interdit ».', to: 'faute' },
        ],
      },
      pli: { say: [['wasuke', 'Alors tu le tends, je le prends, je le monte, je redescends et je te dis merci. Vingt-deux marches. Évite d’en apporter deux.', { mood: 'épuisé' }]], do: { set: ['feuille.wasuke', 'pli'] } },
      faute: { say: [['wasuke', 'Où ça ? Ah. Le peintre m’en a facturé deux, pourtant.', { mood: 'colère' }]], do: { set: ['feuille.wasuke', 'faute'] } },
      paillasson: {
        say: [
          ['wasuke', 'Fais voir ton rabat. Une ligne cousue. Avec une ligne, tu as droit au paillasson. Pas à la porte. Au paillasson.', { mood: 'joie' }],
          ['wasuke', 'Il gratte. J’en ai demandé un plus doux. On m’a répondu « merci », et on a gardé la demande.'],
          ['wasuke', 'J’ai corrigé la pancarte. Depuis, les gens arrivent à la lire, et ils discutent. C’était mieux avant.', { if: { is: ['feuille.wasuke', 'faute'] }, mood: 'épuisé' }],
          ['wasuke', 'Et si tu as un pli, monte-le toi-même. Mes genoux ont entendu parler de toi.', { if: { is: ['feuille.wasuke', 'pli'] } }],
        ],
      },
      salut: {
        say: [
          ['wasuke', 'Devant deux lignes, c’est moi qui salue. Je tiens combien de temps ? On m’a dit : jusqu’à ce que tu répondes.'],
          ['hero', 'Repos, Wasuke.'],
          ['wasuke', 'Merci. J’avais commencé quand tu étais au pont. Et c’était la mauvaise main, j’ai bien vu ta tête.', { mood: 'épuisé' }],
          ['hero', 'Ça tinte, derrière votre soupirail.', { if: { flag: 'feuille.bache' } }],
          ['wasuke', 'Des pièces de vanne. C’est écrit dessus. On m’a dit de ne pas les secouer, alors je retiens ma respiration en passant.', { if: { flag: 'feuille.bache' }, mood: 'doute' }],
        ],
      },
      fiche: {
        say: [
          ['wasuke', 'Takeru est venu demander qui tu étais. J’ai lu ta fiche à voix haute. Il hochait la tête, comme on écoute la météo d’une autre ville.', { if: oublieur, mood: 'peine' }],
          ['wasuke', 'Takeru est repassé. Il a pris ta fiche et il a corrigé ta taille. À la baisse. J’en ai conclu que ça allait mieux.', { if: retrouve, mood: 'joie' }],
        ],
      },
      seance: {
        say: [
          ['wasuke', 'Ta chaise est la quatrième en partant de la fenêtre. Elle boite. Yorie dit que ça évite de s’endormir.'],
          ['wasuke', 'C’est moi qui annonce les arrivées. J’ai répété ton nom toute la nuit. Ma femme m’a demandé qui c’était.'],
          ['wasuke', '{nom} ! Voilà. Celui-là, c’était pour m’échauffer.', { mood: 'joie' }],
        ],
      },
      maison: {
        say: [
          ['wasuke', 'Sans pli, personne ne monte. C’est le règlement. Il est signé par… Ah.', { mood: 'peur' }],
          ['wasuke', 'Bonjour. Donc c’est vous qui signez, maintenant. Pour le paillasson, on en est où ?', { mood: 'ruse', shot: 'close' }],
        ],
      },
      inconnu: {
        say: [
          ['wasuke', 'Nom, et motif de la visite.'],
          ['hero', '{nom}. Je travaille ici.', { if: { rank: 4 } }],
          ['wasuke', 'Le nom est sur la grande porte, c’est vrai. Je l’ai astiqué ce matin sans savoir à qui il était.', { if: { rank: 4 }, mood: 'doute' }],
          ['hero', '{nom}. Je suis du village.', { if: { not: { rank: 4 } } }],
          ['wasuke', 'Regardez mon bras. Il s’est levé tout seul. Je salue qui, au juste ?', { mood: 'peine', shot: 'close' }],
        ],
      },
    },
  },

  'feuille.shige.lavoir': {
    who: 'shige',
    start: [
      { if: porter, to: 'tache' }, { if: rompre, to: 'prenoms' }, { if: garder, to: 'volet' },
      { if: { rank: 3 }, to: 'piquet' }, { if: { item: 'sabot-roux' }, to: 'sabot' }, { if: { bells: 2 }, to: 'mesure' }, { if: { done: 'feuille.hameau' }, to: 'rend' }, 'lire',
    ],
    nodes: {
      lire: { say: [['shige', 'Encre au poignet, sucre à l’ourlet, boue du pont aux genoux. Ne me raconte pas ta journée, je viens de la lire.', { mood: 'ruse' }]] },
      rend: {
        say: [
          ['shige', 'La rivière me rend des choses que je ne lui ai pas prêtées. Hier, un volet. Bleu. Personne n’a de volets bleus, ici.', { mood: 'doute' }],
          ['shige', 'Deux sabots d’enfant, aussi. Deux pieds gauches. J’attends la suite.', { if: { not: { is: ['feuille.shige', 'sabots'] } } }],
          ['shige', 'Ça vient d’en amont. En amont, il n’y a rien, tout le monde le dit. Eh bien, il a de jolis volets, le rien.', { mood: 'ruse' }],
        ],
      },
      sabot: {
        say: [
          ['hero', 'C’était coincé dans votre grille.'],
          ['shige', 'Un pied droit ! J’ai déjà deux pieds gauches. Ça nous fait une paire, et un gamin qui rentre à cloche-pied.', { mood: 'joie' }],
          ['shige', 'Je les mets à sécher en haut. Quelqu’un pourrait descendre les réclamer.', { mood: 'peine' }],
        ],
        do: [{ take: 'sabot-roux' }, { set: ['feuille.shige', 'sabots'] }],
      },
      mesure: {
        say: [
          ['shige', 'Kuzuri est venu mesurer mon lavoir. Il a dit merci, et il a planté un piquet rouge. Plus haut que ma tête.', { mood: 'peur' }],
        ],
      },
      piquet: {
        say: [
          ['shige', 'L’eau est montée à deux doigts du piquet rouge, et là, elle s’est arrêtée. Moi, quand l’eau est ponctuelle, je me demande qui l’attendait.', { mood: 'colère' }],
          ['shige', 'Les sabots sont saufs. Je me les étais attachés autour du cou. On m’a prise pour une fanfare.', { if: { is: ['feuille.shige', 'sabots'] }, mood: 'joie' }],
          ['shige', 'Elle a emporté mes deux sabots. Elle me les avait rendus, elle les a repris. Je ne la salue plus.', { if: { not: { is: ['feuille.shige', 'sabots'] } }, mood: 'peine' }],
        ],
      },
      prenoms: {
        say: [
          ['shige', 'Une femme est arrivée par le chemin de l’eau, à pied. Elle a vu le volet bleu au-dessus de mon étendoir. Elle s’est assise dans l’herbe mouillée.', { mood: 'peine' }],
          ['shige', 'Elle a pris les sabots un par un et elle a dit trois prénoms. J’ai lavé la même chemise pendant une heure pour ne pas la regarder.', { if: { is: ['feuille.shige', 'sabots'] }, shot: 'close' }],
          ['shige', 'Elle m’a demandé si j’avais trouvé des sabots. J’ai dit que la rivière les avait repris. Elle a hoché la tête, et elle a mesuré dans l’air la taille d’un pied.', { if: { not: { is: ['feuille.shige', 'sabots'] } }, shot: 'close' }],
        ],
      },
      volet: {
        say: [
          ['shige', 'J’ai accroché le volet bleu chez moi. Il ne va avec rien. Ma sœur dit que c’est laid.'],
          ['shige', 'Et toi, tu le regardes comme si tu connaissais la maison.', { mood: 'doute', shot: 'close' }],
          ['hero', 'Il est bien, là. Laissez-le.', { mood: 'peine' }],
        ],
      },
      tache: {
        say: [
          ['shige', 'La boue de cinq routes sur la même sandale. Une couture du relais. Et ça, sur la manche, c’est mon savon.', { mood: 'doute' }],
          ['shige', 'D’habitude je lis les gens en entier. Toi, il me manque le début. On se connaît d’où ?', { mood: 'peine', shot: 'close' }],
        ],
      },
    },
  },

  'feuille.tokubei.escabeau': {
    who: 'tokubei',
    start: [
      { if: porter, to: 'passage' }, { if: garder, to: 'voix' }, { if: rompre, to: 'retour' },
      { if: { rank: 3 }, to: 'crue' }, { if: { flag: 'coeur.oubli' }, to: 'attente' }, { if: { bells: 1 }, to: 'porte' },
      { if: { flag: 'feuille.matin' }, to: 'silence' }, 'soir',
    ],
    nodes: {
      soir: { say: [['tokubei', 'Toi et Nao, vous passez toujours du côté que je n’ai pas encore allumé. Je le prends pour moi.', { mood: 'ruse' }]] },
      silence: {
        say: [
          ['tokubei', 'Je siffle un air à deux voix. Je fais la première, et je laisse un trou pour l’autre. Hier, le trou est resté vide, et je me suis senti bête sur mon escabeau.', { mood: 'doute' }],
        ],
        pick: [
          { text: '[Siffler la seconde voix]', to: 'siffler' },
          { text: 'Qui faisait l’autre voix ?', to: 'qui' },
        ],
      },
      siffler: { say: [['tokubei', 'C’est faux. C’est très faux. Continue.', { mood: 'joie' }]], do: { set: ['feuille.tokubei', 'siffle'] } },
      qui: { say: [['tokubei', 'Personne, voyons. On ne siffle pas à deux tout seul. Attends. Redis-moi ça lentement.', { mood: 'peur' }]], do: { set: ['feuille.tokubei', 'question'] } },
      porte: {
        say: [
          ['tokubei', 'Genjirô veut que j’allume la porte en premier, les soirs où tu es sur la route. Je lui ai dit que ça ne faisait rentrer personne plus vite.'],
          ['tokubei', 'Il m’a tenu l’escabeau. Il ne tient jamais l’escabeau.', { mood: 'peine' }],
          ['tokubei', 'La grosse lanterne a appris ta seconde voix. Elle grince faux au même endroit que toi.', { if: { is: ['feuille.tokubei', 'siffle'] }, mood: 'joie' }],
        ],
      },
      attente: {
        say: [
          ['tokubei', 'Takeru attend sous la troisième lanterne depuis hier. Il a rendez-vous pour une course. Il ne sait plus avec qui, alors il s’étire.', { if: oublieur, mood: 'peine' }],
          ['tokubei', 'Il a deux beignets. Il en a mangé un, et il monte la garde devant l’autre.', { if: { all: [oublieur, { is: ['feuille.reponse', 'beignets'] }] } }],
          ['tokubei', 'Il dit qu’on l’a traité de lent par courrier. Je ne l’avais pas vu aussi content depuis des semaines.', { if: { all: [oublieur, { is: ['feuille.reponse', 'vite'] }] }, mood: 'joie' }],
          ['tokubei', 'Takeru et toi, vous m’avez cassé une lanterne en courant. J’ai balayé le verre en sifflant. Ne recommencez pas trop tard.', { if: retrouve, mood: 'joie' }],
        ],
      },
      crue: {
        say: [
          ['tokubei', 'La nuit de l’eau, j’ai tout allumé, même celles qui fuient. Deux cents lumières et un incendie. Petit, l’incendie.', { mood: 'épuisé' }],
          ['tokubei', 'Des gens sont arrivés trempés, en disant qu’ils avaient marché vers la plus moche. J’ai mis un ruban à la plus moche.', { mood: 'joie' }],
        ],
      },
      retour: {
        say: [
          ['tokubei', 'Il est revenu, mon siffleur ! De l’autre côté du pont, et toujours faux. Tu ne pouvais pas me dire que c’était Nao ?', { mood: 'joie' }],
          ['hero', 'Je vous l’ai dit. Le lendemain, et tous les jours après.'],
          ['tokubei', 'Et moi, je t’ai répondu quoi ? Non. Ne me dis pas.', { mood: 'peine' }],
        ],
      },
      voix: {
        say: [
          ['tokubei', 'Un gars du relais a repris la seconde voix. Il l’a apprise du premier coup. Faux, mais du premier coup.', { mood: 'doute' }],
          ['tokubei', 'J’ai eu les yeux mouillés, là-haut. C’est dangereux, sur un escabeau. Tu crois que c’est la fumée ?'],
          ['hero', 'Sûrement la fumée.', { mood: 'peine' }],
        ],
      },
      passage: {
        say: [
          ['tokubei', 'Tu es de passage ? Attends, je t’éclaire. J’allume toujours la porte en premier. Ne me demande pas pour qui, j’ai cherché.', { mood: 'doute' }],
          ['tokubei', 'Et toi, tu siffles quoi ? C’est faux. C’est très faux. Continue.', { mood: 'peine', shot: 'close' }],
        ],
      },
    },
  },

  'feuille.otoki.noeuds': {
    who: 'otoki',
    start: [
      { if: porter, to: 'oreilles' }, { if: rompre, to: 'huit' }, { if: garder, to: 'compte' },
      { if: { rank: 3 }, to: 'toit' }, { if: { flag: 'coeur.oubli' }, to: 'tete' }, { if: { bells: 1 }, to: 'ficelle' },
      { if: { rank: 1 }, to: 'tablier' }, 'naissance',
    ],
    nodes: {
      naissance: { say: [['otoki', 'Ta naissance, ce n’était pas moi. J’aurais reconnu les oreilles. Tout le village m’est passé par les mains, sauf toi, Genjirô et une chèvre.']] },
      tablier: {
        say: [
          ['otoki', 'Un nœud au tablier par bébé. Quatre cent douze nœuds. Pour ma fête, j’ai voulu dire bonjour à tous. J’en ai trouvé quatre cent quatre.', { mood: 'doute' }],
          ['otoki', 'Les autres ont dû déménager. Huit d’un coup, sans me rendre les langes.'],
        ],
        pick: [
          { text: '[Compter les nœuds avec elle]', to: 'compter' },
          { text: 'Vous comptez les jumeaux pour deux ?', to: 'jumeaux' },
        ],
      },
      compter: { say: [['otoki', 'Quatre cent douze. Toi aussi. Bon. Donc ce n’est pas ma vue, et je le regrette.', { mood: 'peur' }]], do: { set: ['feuille.otoki', 'compte'] } },
      jumeaux: { say: [['otoki', 'Pour trois. On voit que tu n’en as jamais tenu.', { mood: 'joie' }]], do: { set: ['feuille.otoki', 'jumeaux'] } },
      ficelle: {
        say: [
          ['otoki', 'J’ai défait un nœud par erreur, l’autre soir. Un bout de ficelle. J’ai pleuré une heure, et je l’ai refait en double pour m’excuser.', { mood: 'peine' }],
          ['otoki', 'Tu avais compté avec moi. Alors dis-le à Genjirô, que je n’invente pas. Il hoche la tête trop vite.', { if: { is: ['feuille.otoki', 'compte'] } }],
          ['otoki', 'Tes jumeaux sont passés, au fait. Ils ont mordu le médecin. Un chacun.', { if: { is: ['feuille.otoki', 'jumeaux'] }, mood: 'joie' }],
        ],
      },
      tete: {
        say: [
          ['otoki', 'Takeru voulait savoir s’il était tombé sur la tête. J’ai été la première à l’attraper, cette tête. Elle va bien. C’est autour qu’il manque un morceau.', { if: oublieur, mood: 'peine' }],
          ['otoki', 'Takeru est venu me dire qu’il n’avait plus rien. Il a dit ton nom quatre fois dans la même phrase. Je l’ai déclaré guéri.', { if: retrouve, mood: 'joie' }],
        ],
      },
      toit: {
        say: [
          ['otoki', 'La nuit de l’eau, il en est née une sur un toit, entre deux seaux. Sa mère voulait lui donner ton nom. J’ai conseillé d’attendre que ça sèche.', { mood: 'joie' }],
        ],
      },
      huit: {
        say: [
          ['otoki', 'J’ai mes huit. Le plus grand me dépasse de deux têtes, et il s’est baissé pour que je vérifie les oreilles.', { mood: 'joie' }],
          ['otoki', 'Il y en a trois pour qui je suis allée au cimetière. Mais j’y suis allée avec un prénom. Ça change le chemin.', { mood: 'peine' }],
        ],
      },
      compte: {
        say: [
          ['otoki', 'Je ne compte plus mes nœuds. Je dormais mal. Toi, tu as la tête de quelqu’un qui connaît le bon chiffre et qui me laisse dormir.', { mood: 'doute' }],
          ['hero', 'Reposez-vous, Otoki.', { mood: 'peine' }],
        ],
      },
      oreilles: {
        say: [
          ['otoki', 'J’ai retrouvé mes huit. Et maintenant, toi. Ta naissance, ce n’était pas moi. J’aurais reconnu les oreilles.'],
          ['otoki', 'Tout le village m’est passé par les mains, sauf toi, Genjirô et… Tiens. J’ai déjà dit ça à quelqu’un.', { mood: 'peine', shot: 'close' }],
          ['hero', 'Et une chèvre.'],
        ],
      },
    },
  },

  'feuille.kichibei.etal': {
    who: 'kichibei',
    start: [
      { if: porter, to: 'prix' }, { if: rompre, to: 'vallee' }, { if: garder, to: 'planche' },
      { if: { rank: 3 }, to: 'facture' }, { if: { flag: 'coeur.oubli' }, to: 'courses' }, { if: { bells: 1 }, to: 'corriger' },
      { if: { done: 'feuille.hameau' }, to: 'cire' }, 'vendre',
    ],
    nodes: {
      vendre: { say: [['kichibei', 'Carte du village, deux ryôs. Carte exacte du village, six. À six, je laisse les impasses.', { mood: 'ruse' }]] },
      cire: {
        say: [
          ['kichibei', 'Regarde ma planche de la rivière. Un trou bouché à la cire, grand comme un ongle. Je ne bouche jamais. Quand je me trompe, je dessine un lac.', { mood: 'doute' }],
        ],
        pick: [
          { text: 'Grattez la cire.', to: 'gratter' },
          { text: 'Je prends la carte comme elle est.', to: 'acheter' },
        ],
      },
      gratter: { say: [['kichibei', 'Trois toits. Un puits. C’est ma gouge, elle a un défaut à gauche. Je ne suis jamais monté là-haut, pourtant. Les charrettes me rendent malade.', { mood: 'peur' }]], do: { set: ['feuille.kichibei', 'gratte'] } },
      acheter: { say: [['kichibei', 'Prix entier. Les trous, c’est ce qui m’a pris le plus de temps, on dirait.', { mood: 'peine' }]], do: { set: ['feuille.kichibei', 'trou'] } },
      corriger: {
        say: [
          ['kichibei', 'Tu reviens de loin. Dis-moi juste si la route tourne, là, ou si j’ai éternué en la gravant.'],
          ['kichibei', 'J’ai laissé les trois toits à l’air. J’en vends moins. Les gens posent le doigt dessus et me demandent qui habite là.', { if: { is: ['feuille.kichibei', 'gratte'] }, mood: 'doute' }],
        ],
        to: 'orties',
      },
      orties: {
        say: [
          ['hero', 'Une chèvre a mangé un morceau de ma carte.', { if: { flag: 'feuille.chevre' } }],
          ['kichibei', 'Et tu l’as suivie. Je le vois aux orties. Je le mettrai en pointillé : « passage pour chèvres et courriers ».', { if: { is: ['feuille.chevre', 'suivre'] }, mood: 'joie' }],
          ['kichibei', 'Et tu as discuté avec elle. Tout le monde me fait ça. Personne ne discute avec la carte.', { if: { is: ['feuille.chevre', 'rendre'] }, mood: 'ruse' }],
        ],
      },
      courses: {
        say: [
          ['kichibei', 'Takeru m’a pris une carte exacte. Il a entouré six endroits où il est sûr d’avoir perdu une course. Il cherche contre qui.', { if: oublieur, mood: 'peine' }],
          ['kichibei', 'Takeru m’a rendu sa carte. Il a écrit « ex aequo » sur les six endroits. Tu en penses quoi, de l’exactitude ?', { if: retrouve, mood: 'ruse' }],
        ],
        to: 'orties',
      },
      facture: {
        say: [
          ['kichibei', 'On m’avait commandé une carte avec une rivière plus large. J’ai livré avant la date. La rivière aussi.', { mood: 'peur' }],
          ['kichibei', 'Garde la facture, toi qu’on écoute en haut. Regarde le jour. Et regarde comme on me remercie : deux fois.', { mood: 'doute', shot: 'close' }],
        ],
      },
      vallee: {
        say: [
          ['kichibei', 'J’ai regravé la vallée. Trois toits, un puits, un poirier fendu. Kaede est venue vérifier, avec son air de ne rien vérifier.', { mood: 'joie' }],
          ['kichibei', 'Elle a poussé le puits de deux doigts. Puis elle a payé six ryôs, et elle ne l’a pas pliée.', { mood: 'peine' }],
        ],
      },
      planche: {
        say: [
          ['kichibei', 'Ma planche de la rivière s’est fendue, juste sur la cire. Je la mets au feu, ou tu la veux ? Tu n’as pas l’air de quelqu’un qui jette.', { mood: 'doute' }],
          ['hero', 'Je la prends.', { mood: 'peine' }],
          ['kichibei', 'Deux ryôs. Non, rien. Je ne sais pas ce que je te vends.'],
        ],
      },
      prix: {
        say: [
          ['kichibei', 'Première visite ? Carte du village, deux ryôs. Carte exacte du village, six.'],
          ['hero', 'À six, vous laissez les impasses.'],
          ['kichibei', 'Ma plaisanterie. Elle n’est pas gravée, celle-là. Qui te l’a dite ?', { mood: 'peur', shot: 'close' }],
        ],
      },
    },
  },

  'feuille.omitsu.vapeur': {
    who: 'omitsu',
    start: [
      { if: porter, to: 'dos' }, { if: rompre, to: 'enferme' }, { if: garder, to: 'encore' },
      { if: { rank: 3 }, to: 'lundi' }, { if: { rank: 2 }, to: 'bassin' }, { if: { bells: 1 }, to: 'pieds' },
      { if: { flag: 'feuille.matin' }, to: 'calme' }, 'heure',
    ],
    nodes: {
      heure: { say: [['omitsu', 'Dis à Nao que je ferme à l’heure ! Il chante pour gagner dix minutes, et il chante mal pour que je n’ose pas entrer !', { mood: 'colère' }]] },
      calme: {
        say: [
          ['omitsu', 'C’est calme, le soir. Je gagne dix minutes. Je les passe derrière la porte, à écouter si quelqu’un va commencer.', { mood: 'peine' }],
          ['hero', 'C’est qui, « le grand qui chante », sur votre tarif ?', { if: { flag: 'feuille.tarif' } }],
          ['omitsu', 'Quelqu’un à qui j’offrais le bain pour avoir la paix. Eh bien, je l’ai, la paix ! Elle n’en finit plus !', { if: { flag: 'feuille.tarif' }, mood: 'colère' }],
        ],
      },
      pieds: { say: [['omitsu', 'Montre ces pieds. Bassin tiède d’abord ! Le chaud, sur des ampoules de voyage, on t’entendrait jusqu’à la tour, et moi j’ai une réputation.', { mood: 'joie' }]] },
      bassin: {
        say: [
          ['omitsu', 'Deux lignes au rabat ? Alors tu as droit au bassin du fond. C’est la même eau. Ce qu’on paie, c’est que je ne crie pas à côté !', { mood: 'ruse' }],
          ['omitsu', 'J’ai eu des soldats du col, hier. Des deux camps. Sans uniforme, ils se sont prêté le savon.', { if: { flag: 'guerre.col' }, mood: 'peine' }],
        ],
      },
      lundi: {
        say: [
          ['omitsu', 'Le conseil se baigne le lundi. De dos, on dirait des sacs de riz qui se disputent.', { mood: 'joie' }],
          ['omitsu', 'Kuzuri, lui, plie sa serviette en quatre et remercie l’eau. J’ai rallumé le fourneau après. J’avais froid.', { if: { not: 'coeur.refuge' }, mood: 'peur' }],
        ],
      },
      enferme: {
        say: [
          ['omitsu', 'Il chante ! Ton Nao, il chante, dix minutes après l’heure, et c’est abominable !', { mood: 'joie' }],
          ['omitsu', 'J’étais si contente que j’ai fermé à clé avec lui dedans. Il en est à la troisième chanson. Je n’irai pas ouvrir avant la cinquième.', { mood: 'ruse' }],
        ],
      },
      encore: {
        say: [
          ['omitsu', 'Un gars du relais s’est mis à chanter, hier. Affreux ! J’ai ouvert la bouche pour crier, et j’ai dit « encore ». Tu y comprends quelque chose ?', { mood: 'doute' }],
          ['hero', 'Il chante mal exprès.', { mood: 'peine' }],
        ],
      },
      dos: {
        say: [
          ['omitsu', 'Ne te retourne pas ! Ce dos, je le connais. Le sac à droite, la nuque rentrée comme sous la pluie. Dos de courrier. Dix ans que je le vois passer.', { mood: 'joie' }],
          ['omitsu', 'Vas-y, tourne-toi. Ah. Non. De face, personne.', { mood: 'peine', shot: 'close' }],
        ],
      },
    },
  },

  'feuille.zenroku.ronde': {
    who: 'zenroku',
    start: [
      { if: porter, to: 'suivre' }, { if: rompre, to: 'frere' }, { if: garder, to: 'coussin' },
      { if: { rank: 3 }, to: 'canards' }, { if: { flag: 'coeur.oubli' }, to: 'virage' }, { if: { rank: 2 }, to: 'grille' },
      { if: { rank: 1 }, to: 'douze' }, 'caporal',
    ],
    nodes: {
      caporal: { say: [['zenroku', 'Elle s’appelle Caporal. Elle fait la ronde, moi je porte la lanterne. Ne la fixe pas, elle prend ça pour une inscription au tournoi.', { mood: 'ruse' }]] },
      douze: {
        say: [
          ['zenroku', 'Chaque soir, Caporal s’arrête devant la place douze et baisse la tête. Elle ne baisse la tête devant personne. J’ai vérifié : il n’y a personne.', { mood: 'doute' }],
        ],
        pick: [
          { text: '[Saluer la place douze]', to: 'saluer' },
          { text: 'Qui s’assoit là, d’habitude ?', to: 'qui' },
        ],
      },
      saluer: { say: [['zenroku', 'Elle t’a laissé tes deux mollets. Ici, c’est une médaille.', { mood: 'joie' }]], do: { set: ['feuille.zenroku', 'salut'] } },
      qui: { say: [['zenroku', 'Caporal dit que ça ne te regarde pas. Moi, je dis que je n’en sais rien. On a rarement été aussi d’accord.']], do: { set: ['feuille.zenroku', 'question'] } },
      grille: {
        say: [
          ['zenroku', 'Avec ces deux lignes-là, je dois t’ouvrir la grille des combattants. Caporal préfère que tu sautes par-dessus. Arrangez-vous.', { mood: 'ruse' }],
          ['zenroku', 'Deux balais ont servi, le soir de l’examen. Ils sont revenus plus propres qu’avant. Caporal a cherché une coquille partout. Elle est vexée.', { if: { is: ['chunin.silence', 'non'] }, mood: 'joie' }],
          ['zenroku', 'Le soir de l’examen, j’avais sorti deux balais. Ils sont restés contre le mur. Caporal a fait sa ronde devant, pour qu’ils ne se sentent pas inutiles.', { if: { is: ['chunin.silence', 'rien'] }, mood: 'joie' }],
          ['zenroku', 'Personne n’a balayé, le soir de l’examen. J’ai trouvé trois cornets de châtaignes sous le siège de Takeru. Je ne dénonce pas. C’est Caporal qui pointe.', { if: { is: ['chunin.silence', 'oui'] }, mood: 'ruse' }],
          ['zenroku', 'Elle t’a gardé une plume. Depuis ton salut à la place douze, elle te range avec le règlement.', { if: { is: ['feuille.zenroku', 'salut'] }, mood: 'joie' }],
          ['zenroku', 'Elle a réfléchi à ta question, pour la place douze. Elle a mangé le registre des abonnés. Je crois que c’était sa réponse.', { if: { is: ['feuille.zenroku', 'question'] } }],
          ['hero', 'Il y a un trou dans votre banderole.', { if: { flag: 'feuille.banderole' } }],
          ['zenroku', 'Un trou ourlé. J’ai demandé à Otsuru pour qui elle l’avait cousu. Elle m’a demandé pour qui je l’avais gardé. On a parlé du temps.', { if: { flag: 'feuille.banderole' }, mood: 'peine' }],
        ],
      },
      virage: {
        say: [
          ['zenroku', 'Takeru court sur ma piste, sans personne, et il regarde derrière lui à chaque virage. Caporal l’a pincé, pour qu’il ait quelqu’un à semer.', { if: oublieur, mood: 'peine' }],
          ['zenroku', 'Takeru dit qu’il t’a battu à plate couture. Caporal était juge. Caporal dit le contraire, et elle a mordu le chronomètre.', { if: retrouve, mood: 'joie' }],
        ],
      },
      canards: {
        say: [
          ['zenroku', 'Pendant la montée des eaux, Caporal a rassemblé les canards de Heita et les a fait marcher au pas jusqu’ici. Heita a pleuré.', { mood: 'joie' }],
        ],
      },
      frere: {
        say: [
          ['zenroku', 'Place douze. C’est mon frère. Il venait me voir perdre, et il criait plus fort que les gagnants.', { mood: 'peine', shot: 'close' }],
          ['zenroku', 'Dix ans que l’oie le salue à ma place. C’est moi qui le dis, cette fois. Elle, elle fait semblant de brouter.'],
        ],
      },
      coussin: {
        say: [
          ['zenroku', 'J’ai mis un coussin à la place douze. Caporal le trouve ridicule.'],
          ['zenroku', 'Tu as arrêté de sourire. C’est le coussin ?', { mood: 'doute', shot: 'close' }],
          ['hero', 'Non. Il est très bien, le coussin.', { mood: 'peine' }],
        ],
      },
      suivre: {
        say: [
          ['zenroku', 'Recule doucement. Elle n’aime pas les inconnus. Elle… Caporal ? Qu’est-ce que tu fais ?', { mood: 'peur' }],
          ['zenroku', 'Elle a baissé la tête. J’ai retrouvé mon frère, je sais ce que ça veut dire, maintenant. Assieds-toi. Dis-moi qui tu es.', { mood: 'peine', shot: 'close' }],
        ],
      },
    },
  },

  'feuille.komaki.marelle': {
    who: 'komaki',
    start: [
      { if: porter, to: 'nouveau' }, { if: rompre, to: 'couplet' }, { if: garder, to: 'arret' },
      { if: { flag: 'coeur.oubli' }, to: 'takeru' }, { if: { bells: 1 }, to: 'jeux' }, { if: { rank: 1 }, to: 'comptine' }, 'peage',
    ],
    nodes: {
      peage: { say: [['komaki', 'Pour passer, tu sautes. Pied gauche sur le trois. Si tu touches la ligne, tu donnes un bonbon. Si tu n’as pas de bonbon, tu dois un bonbon.', { mood: 'ruse' }]] },
      comptine: {
        say: [
          ['komaki', '« Suzu au puits, Goro au four, Sen dans la paille et Tatsu autour. Pierre plate, ôte tes souliers, le dernier dehors est oublié. » C’est toi qui colles.'],
          ['hero', 'C’est qui, Suzu ?'],
          ['komaki', 'Personne. On a pris des prénoms que personne n’a. Comme ça, il n’y a pas de jaloux.'],
        ],
        pick: [
          { text: 'Qui vous l’a apprise ?', to: 'mur' },
          { text: '[Sauter jusqu’au sept]', to: 'sept' },
        ],
      },
      mur: { say: [['komaki', 'Le mur. C’est gravé en bas, sous la mousse, à ma hauteur à moi. Les grands ne regardent jamais là.', { mood: 'joie' }]], do: { set: ['feuille.komaki', 'mur'] } },
      sept: { say: [['komaki', 'Tu as triché sur le six. C’est bien. Ça veut dire que tu joues pour de vrai.', { mood: 'joie' }]], do: { set: ['feuille.komaki', 'sept'] } },
      takeru: {
        say: [
          ['komaki', 'Takeru a demandé qui avait le record de la marelle. J’ai dit toi. Il a dit « connais pas », et il a sauté jusqu’à la nuit.', { if: oublieur, mood: 'peine' }],
          ['komaki', 'Takeru a triché sur le six, comme toi. Il dit que c’est toi qui lui as appris. Vous êtes nuls tous les deux.', { if: retrouve, mood: 'joie' }],
        ],
        to: 'jeux',
      },
      jeux: {
        say: [
          ['komaki', 'Quand on voyage, on rapporte un jeu. C’est la loi depuis ce matin.'],
          ['komaki', 'Celui de la ville de verre, faire semblant de ne pas avoir soif, on l’a essayé. Ça dure une minute.', { if: { flag: 'cloche.suna' } }],
          ['komaki', 'Celui de la ville de pierre, se parler avec les mains, on l’a gardé. On s’en sert en classe.', { if: { flag: 'cloche.iwa' }, mood: 'ruse' }],
          ['komaki', 'Celui de la ville des cimes, retenir son souffle en haut du mur, ma mère l’a interdit. Donc il est très bien.', { if: { flag: 'cloche.kumo' }, mood: 'joie' }],
          ['komaki', 'Celui du port de brume, cache-cache les yeux ouverts, c’est trop dur. On a perdu un petit jusqu’au goûter.', { if: { flag: 'cloche.kiri' } }],
          ['komaki', 'Celui de la ville de pluie, sauter la flaque sans dire laquelle, on y joue dans le bain. Omitsu crie.', { if: { flag: 'cloche.ame' }, mood: 'joie' }],
          ['komaki', 'J’ai regratté la mousse, sur le mur. Il y a encore des prénoms dessous. On va manquer d’enfants pour les jouer.', { if: { is: ['feuille.komaki', 'mur'] }, mood: 'doute' }],
          ['komaki', 'Et ton record tient toujours. Je l’ai mesuré avec mes pieds.', { if: { is: ['feuille.komaki', 'sept'] } }],
        ],
      },
      couplet: {
        say: [
          ['komaki', 'Une dame est venue de la vallée et elle a chanté la comptine avec nous. En entier ! Il y a un deuxième couplet, et elle est dedans.', { mood: 'joie' }],
          ['komaki', 'C’est elle, Suzu. Elle est vieille. Je lui ai laissé le puits quand même.', { mood: 'peine', shot: 'close' }],
        ],
      },
      arret: {
        say: [
          ['komaki', 'On ne chante plus la comptine. Les grands font une drôle de tête, et ils ne savent pas pourquoi.'],
          ['komaki', 'Toi, tu as l’air de savoir. Et tu ne dis rien.', { mood: 'doute', shot: 'close' }],
        ],
      },
      nouveau: {
        say: [
          ['komaki', 'Halte. Tu n’as jamais joué ici, toi. Pour passer, tu sautes. Pied gauche…'],
          ['hero', 'Sur le trois. Et on triche sur le six.'],
          ['komaki', 'C’est secret, ça. Bon. Tu peux rester. Mais tu dois un bonbon.', { mood: 'joie', shot: 'close' }],
        ],
      },
    },
  },
}

// Les feux de camp. Le jeu prend le premier dont la condition passe : du plus avancé au plus ancien.
const feu = (conditions, talk) => ({ who: 'rino', road: true, if: { all: [{ flag: 'feuille.routes' }, { not: 'coeur.fin' }, ...conditions] }, start: 'a', ...talk })

Object.assign(talks, {
  'feuille.route.inconnu': feu([{ flag: 'coeur.oubli' }, oublieur], { nodes: {
    a: {
      say: [
        ['rino', 'Un pli de Takeru. Il l’a adressé à « Rinô, et la personne qui marche à côté ». Je lis. Tu m’arrêtes quand tu veux.', { mood: 'peine' }],
        ['takeru', '« Question sérieuse. Cette personne, elle court vite ? J’ai une crampe au mollet chaque fois qu’on dit {nom}. »', { mood: 'doute' }],
        ['takeru', '« J’avais une lettre pliée en huit dans ma botte. Elle dit merci. Ça ne me ressemble pas de garder ça. »', { if: { is: ['feuille.courrier', 'merci'] }, mood: 'doute' }],
        ['takeru', '« J’avais une lettre dans ma botte. Elle se moque de moi et d’une poule. J’ai ri tout seul, et je ne sais pas avec qui. »', { if: { is: ['feuille.courrier', 'poule'] }, mood: 'doute' }],
        ['rino', 'Il attend une réponse. Moi, j’ai déjà cassé deux crayons.', { mood: 'colère' }],
      ],
      pick: [
        { text: '« Plus vite que toi. »', to: 'vite' },
        { text: '« Achète deux beignets et attends sous la lanterne. »', to: 'beignets' },
      ],
    },
    vite: { say: [['rino', 'Il va détester. Il va la relire dix fois.', { mood: 'joie' }]], do: { set: ['feuille.reponse', 'vite'] } },
    beignets: { say: [['rino', 'Il va surveiller le deuxième toute la soirée.'], ['hero', 'Oui. Il fait ça très bien, surveiller.', { mood: 'peine' }]], do: { set: ['feuille.reponse', 'beignets'] } },
  } }),

  'feuille.route.apres': feu([{ bells: 4 }], { nodes: {
    a: {
      say: [
        ['rino', 'Quand ce sera fini, tu feras quoi ? Interdit de répondre « dormir ».'],
        ['hero', 'Porter une facture. À quelqu’un qui râle parce que c’est une facture.'],
        ['rino', 'Moi, je veux un dispensaire à deux portes. Une pour les malades, une pour ceux qui viennent « pour un cousin ».', { mood: 'joie' }],
        ['rino', 'Après le col, tu m’avais dit oui. J’y ai repensé toutes les nuits. Donne-m’en la moitié, de ce oui. Il est lourd.', { if: { is: ['feuille.col', 'oui'] }, mood: 'peine' }],
        ['rino', 'Tu me dois une réponse depuis le riz brûlé. On vient de faire un vrai repas. J’ai vérifié.', { if: { is: ['feuille.col', 'repas'] }, mood: 'ruse' }],
        ['hero', 'Oui. Je recommencerais.', { if: { is: ['feuille.col', 'repas'] } }],
        ['rino', 'On pose toujours la troisième part de l’autre côté du feu, tu as vu ? Aucun renard n’en a voulu. Ma cuisine me vexe.', { if: { is: ['feuille.part', 'poser'] } }],
        ['rino', 'Je coupe encore en trois. Tu recoupes encore en deux. Ma mère nous mettrait dehors, et elle garderait le pain.', { if: { is: ['feuille.part', 'partager'] }, mood: 'joie' }],
      ],
      do: { bond: ['rino', 1] },
    },
  } }),

  'feuille.route.bol': feu([{ done: 'kiri.debarquer' }], { nodes: {
    a: {
      say: [
        ['rino', 'C’est donc lui, Nao. Je l’imaginais plus grand. Et moins fier de ses blagues.', { mood: 'joie' }],
        ['rino', 'Il a rangé ses oignons en rond au bord du bol. J’ai failli pleurer devant des oignons, et je n’avais même pas l’excuse de les couper.', { if: { is: ['feuille.detail', 'oignon'] }, mood: 'peine' }],
        ['rino', 'Il a sifflé en rinçant son bol. J’ai râlé. Il a sifflé plus fort. J’ai su avant d’avoir vu sa tête.', { if: { is: ['feuille.detail', 'siffle'] }, mood: 'joie' }],
        ['rino', 'Il m’a demandé mon nom, et il l’a répété tout bas jusqu’à la porte. Il fait ça avec tout le monde ?', { mood: 'peine' }],
        ['hero', 'Non. C’est nouveau.', { mood: 'peine' }],
        ['rino', 'Alors on répondra chaque fois. À la dixième, ce sera sûrement une blague, et on répondra quand même.'],
      ],
    },
  } }),

  'feuille.route.chaussures': feu([{ flag: 'guerre.col' }], { nodes: {
    a: {
      say: [
        ['rino', 'Dans la tente du col, j’ai compté soixante-deux chaussures. Au matin, la moitié est repartie avec celles d’en face.'],
        ['hero', 'Personne n’a réclamé ?'],
        ['rino', 'Un seul. Il avait gagné au change, il voulait remercier. On ne savait plus de quel côté le chercher.', { mood: 'peine' }],
        ['rino', 'On fait taire des cloches, et voilà ce qui se réveille. Tu recommencerais ?', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Oui.', to: 'oui' },
        { text: 'Demande-moi après un vrai repas.', to: 'repas' },
      ],
    },
    oui: { say: [['rino', 'Moi aussi. J’avais besoin de l’entendre dans une autre bouche que la mienne.', { mood: 'épuisé' }]], do: [{ set: ['feuille.col', 'oui'] }, { bond: ['rino', 1] }] },
    repas: { say: [['rino', 'D’accord. Il reste du riz. Je l’ai brûlé, ça ne compte pas comme un repas. Tu as encore un peu de temps.', { mood: 'joie' }]], do: { set: ['feuille.col', 'repas'] } },
  } }),

  'feuille.route.chevre': feu([{ bells: 1 }], { nodes: {
    a: {
      say: [
        ['rino', 'Ne te retourne pas. Elle nous suit depuis le gué.', { mood: 'peur' }],
        ['hero', 'Qui ?'],
        ['rino', 'Une chèvre. Elle a mangé la carte. Pas toute la carte. Le morceau où on est.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: 'Suivons-la. Elle l’a étudiée de près.', to: 'suivre' },
        { text: '[Tendre la main vers la chèvre] Rends ça.', to: 'rendre' },
      ],
    },
    suivre: { say: [['rino', 'Elle va droit dans les orties. Bon. J’ai de la pommade. Pour nous, pas pour elle, elle a l’air ravie.', { mood: 'joie' }]], do: { set: ['feuille.chevre', 'suivre'] } },
    rendre: { say: [['rino', 'Tu négocies avec une chèvre. Retire au moins la main, elle croit que c’est un acompte.', { mood: 'joie' }]], do: { set: ['feuille.chevre', 'rendre'] } },
  } }),

  'feuille.route.cloture': feu([{ done: 'feuille.hameau' }, { bells: 2 }, { not: 'guerre.crue' }], { nodes: {
    a: {
      say: [
        ['rino', 'Un pli de Kaede. Elle a signé « K., en forme ». Elle a barré « en forme ».', { mood: 'doute' }],
        ['kaede', '« J’ai remonté la rivière, dimanche. Je me suis arrêtée au moulin. Il y a une clôture neuve, et un écriteau qui me remercie de ma compréhension. »'],
        ['kaede', '« J’ai rapporté de la paille. Ne posez pas de questions. Si vous trouvez des poires dures, gardez-les. »', { if: { is: ['hameau', 'poirier'] }, mood: 'peine' }],
        ['kaede', '« La clôture est droite, sans un défaut. J’ai pensé à ta règle, {nom}. J’ai enlevé un clou. Un seul. »', { if: { is: ['hameau', 'regle'] }, mood: 'colère' }],
        ['rino', 'Kaede, un dimanche, au moulin. Elle ne va pas au puits sans une raison écrite.', { mood: 'doute' }],
      ],
    },
  } }),

  'feuille.route.detail': feu([{ not: 'cloche.kiri' }, { flag: 'feuille.part' }], { nodes: {
    a: {
      say: [
        ['rino', 'Je ne l’ai jamais vu, ton Nao. Ou alors si, et on me l’a pris. Si je le croise, je le reconnais à quoi ? Pas sa taille. Tout le monde a une taille.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Il range ses oignons en rond, au bord du bol.', to: 'oignon' },
        { text: 'Il siffle faux, exprès.', to: 'siffle' },
      ],
    },
    oignon: { say: [['rino', 'En rond. Bien. Dans chaque auberge, je regarderai les bols avant les gens. Ça ne me changera pas beaucoup.']], to: 'gourde', do: { set: ['feuille.detail', 'oignon'] } },
    siffle: { say: [['rino', 'Exprès ? Alors il écoute si on râle. Je râlerai tous les soirs, s’il le faut.', { mood: 'ruse' }]], to: 'gourde', do: { set: ['feuille.detail', 'siffle'] } },
    gourde: { say: [['rino', 'Je l’écris sur ma gourde. Mes carnets, je les perds. Ma gourde, je l’ai perdue une fois, et j’ai couru deux jours pour la retrouver.']] },
  } }),

  'feuille.route.poule': feu([{ bells: 1 }, { not: 'coeur.oubli' }], { nodes: {
    a: {
      say: [
        ['rino', 'Takeru écrit. « Urgent » trois fois sur l’enveloppe. Le cachet est à l’envers.'],
        ['takeru', '« Tout va bien au village, grâce à moi. J’ai arrêté un voleur. C’était une poule, mais elle était très décidée. »', { mood: 'ruse' }],
        ['takeru', '« Mio m’a battu onze fois aux osselets. Je la laisse gagner. Ne le lui répète pas, elle m’a déjà mordu. »'],
        ['rino', 'Il y va tous les soirs. Il a oublié de le dire, alors il l’a écrit en tout petit, au dos.', { mood: 'joie' }],
      ],
      pick: [
        { text: '« Merci de passer voir Mio. »', to: 'merci' },
        { text: '« Onze fois ? Et la poule, elle a gagné aussi ? »', to: 'poule' },
      ],
    },
    merci: { say: [['rino', 'Tu vas le vexer. Il fait le bien comme d’autres volent des pommes.']], do: [{ set: ['feuille.courrier', 'merci'] }, { bond: ['takeru', 1] }] },
    poule: { say: [['rino', 'Il va courir jusqu’ici pour te répondre. Je range la nourriture.', { mood: 'ruse' }]], do: [{ set: ['feuille.courrier', 'poule'] }, { bond: ['takeru', 1] }] },
  } }),

  'feuille.route.compte': feu([{ bells: 1 }], { nodes: {
    a: {
      say: [
        ['rino', 'Kaede. Une page, sans marge. Elle économise le papier et les compliments.'],
        ['kaede', '« Draps lavés. Courrier en retard. Mio a perdu une dent et l’a rangée dans le casier de {nom}. Ne criez pas en l’ouvrant. »'],
        ['kaede', '« Je compte tout le monde chaque soir. Je tombe juste, parce que je vous compte aussi. »', { mood: 'peine' }],
        ['rino', 'Il y a une ligne barrée. Attends, devant le feu… « Rentrez. » Elle a écrit « Couvrez-vous » par-dessus.', { mood: 'peine', shot: 'close' }],
      ],
      do: { bond: ['kaede', 1] },
    },
  } }),

  'feuille.route.premier-feu': feu([], { nodes: {
    a: {
      say: [
        ['rino', 'Tu as mal au pied gauche, et tu attends que je m’en rende compte. C’est fait depuis la porte. Assieds-toi. Ça va piquer.'],
        ['hero', 'Ça brûle !'],
        ['rino', 'J’ai dit « piquer » pour te mettre à l’aise.', { mood: 'joie' }],
        ['rino', 'Si je me réveille en disant que j’ai merveilleusement dormi, secoue-moi, et demande-moi ton nom.', { mood: 'peur' }],
        ['hero', 'Tu as coupé le pain en trois.'],
        ['rino', 'Je sais compter. C’est ma main qui coupe comme ça. Chez nous, tout le monde coupe comme ça.', { mood: 'peine' }],
      ],
      pick: [
        { text: '[Poser la troisième part de l’autre côté du feu]', to: 'poser' },
        { text: '[La recouper en deux]', to: 'partager' },
      ],
    },
    poser: { say: [['rino', 'Si un renard la prend, on dira que c’était pour lui.', { mood: 'peine' }]], do: [{ set: ['feuille.part', 'poser'] }, { bond: ['rino', 1] }] },
    partager: { say: [['rino', 'Tes deux moitiés ne sont pas égales. Je prends la grande. Pour le principe.', { mood: 'ruse' }]], do: [{ set: ['feuille.part', 'partager'] }, { bond: ['rino', 1] }] },
  } }),
})

export const quests = {}
export const items = {
  'sabot-roux': { name: 'Sabot d’enfant', kind: 'key', text: 'Un pied droit, taillé dans du poirier. De la terre rousse sous le talon. Au village, la terre est noire.' },
}
export const foes = {}

// Le jeu donne déjà 20 XP pour chaque secret. « plus » porte le total à 25 ou 30.
const plus = (xp) => ({ xp })
export const secrets = {
  'feuille.s-charniere': {
    at: village(-4, 129.8, 'Charnière de la porte'), name: 'Page de garde pliée en cale', if: { flag: 'feuille.matin' },
    text: '« Pluie. Entrées : une. Nom : néant. Porte restée fermée jusqu’à midi : elle grince, et ça dort contre. Les marchands ont râlé. » L’écriture est celle de Genjirô. La page a dix ans.',
    do: plus(10),
  },
  'feuille.s-borne': {
    at: village(3.9, 114, 'Marche du grenier à foin'), name: 'Borne couchée', do: plus(5),
    text: 'On s’en sert de marche. Il faut s’allonger dans la poussière pour lire dessous : « Moulin, une demi-heure. Poirier, une heure. » La troisième ligne a été martelée, avec soin, par quelqu’un de payé à l’heure.',
  },
  'feuille.s-lampe': {
    at: village(-4.1, 80, 'Lampe de la cour'), name: 'Pot à mèches', if: { all: [{ done: 'feuille.chambre' }, { bells: 1 }] },
    text: 'Vingt mèches brûlées jusqu’au bout. Sur l’étiquette, Kaede a écrit « Qui laisse cette lampe allumée ? » Dessous, une petite écriture a répondu « le vent ». Kaede a remis de l’huile.',
  },
  'feuille.s-soupirail': {
    at: village(3.7, -10.5, 'Soupirail de la tour'), name: 'Bâche qui tinte', if: { all: [{ rank: 1 }, { not: 'coeur.refuge' }] },
    text: 'Derrière la grille, des dizaines de petites bosses rondes sous une toile. Une charrette passe, et tout tinte, très bas, pas tout à fait ensemble. Une étiquette dit : « Pièces de vanne. Ne pas secouer. Merci. »',
    do: [plus(10), { set: 'feuille.bache' }],
  },
  'feuille.s-sabot': {
    at: village(9, 31.6, 'Grille du lavoir'), name: 'Sabot coincé', if: { all: [{ done: 'feuille.hameau' }, { not: { rank: 3 } }] },
    text: 'Un sabot d’enfant, pris dans la grille par le courant. Quelqu’un a gravé un poisson dessus, puis un deuxième, mieux réussi. L’eau arrive de la vallée, où il n’y a personne.',
    do: [plus(5), { give: 'sabot-roux' }],
  },
  'feuille.s-poirier': {
    at: quartier('shrine', -2, 15, 'Poirier contre le mur'), name: 'Poires dans la paille', if: { done: 'feuille.hameau' },
    text: 'Un arbre maigre, planté beaucoup trop près du mur. À son pied, six poires dures, couchées dans la paille, la queue vers la rivière. La ficelle du tuteur est nouée comme les paquets du relais.',
    do: plus(10),
  },
  'feuille.s-tuiles': {
    at: quartier('fan', -2, 18, 'Toit raccommodé'), name: 'Carré de tuiles rousses',
    text: 'Un toit gris, avec une grande pièce rousse au milieu. La facture est restée clouée sous la gouttière : « Lot de tuiles, trois maisons, très peu servi. Merci de votre commande. »',
    do: plus(5),
  },
  'feuille.s-avis': {
    at: quartier('fan', -2, -20, 'Passage muré'), name: 'Boîte aux lettres sans maison', if: { rank: 1 },
    text: 'La boîte est encore là. La porte, non. Dedans, sept avis de passage signés Kaede : « Absents. Repasserai. » Le dernier dit : « Repassée. Je ne sais plus chez qui. »',
    do: plus(10),
  },
  'feuille.s-fresque': {
    at: quartier('court', -2, 22, 'Mur de la fête'), name: 'Fresque au grand ciel',
    text: 'Une fête, peinte il y a douze ans. Tout le monde rit en regardant un carré de ciel bleu, plus frais que le reste. Une dame a le bras posé sur l’épaule du ciel. Un chien lui apporte un bâton.',
  },
  'feuille.s-escalier': {
    at: quartier('school', -2, 18, 'Dessous de l’escalier'), name: 'Tas de poussière du jeudi', if: { flag: 'feuille.matin' },
    text: 'Au tableau des corvées, le jeudi n’a pas de nom. Jeudi dernier, la cour a pourtant été balayée, et tout a été poussé sous l’escalier. Au milieu du tas, des écorces de graines de courge.',
    do: plus(5),
  },
  'feuille.s-ardoise': {
    at: quartier('bazaar', -2, -20, 'Arrière-boutique aux beignets'), name: 'Ardoise des dettes', if: { rank: 1 },
    text: 'Onze clients qui devaient des beignets, tous soldés la même semaine, il y a dix ans. D’une seule main, onze fois : « Payé. Merci. » À côté, le marchand a noté : « Et eux, ils ne viennent plus ? »',
    do: plus(10),
  },
  'feuille.s-banderole': {
    at: quartier('arena', -2, -16, 'Dessous des gradins'), name: 'Banderole roulée',
    text: '« ALLEZ », en lettres rouges, puis un trou découpé aux ciseaux. Quelqu’un est revenu l’ourler, à petits points de fil bleu, pour qu’il ne s’agrandisse pas.',
    do: { set: 'feuille.banderole' },
  },
  'feuille.s-fiche': {
    at: quartier('hospital', -2, -14, 'Armoire des vieux dossiers'), name: 'Fiche d’entrée sans nom', if: { done: 'feuille.lettre' },
    text: '« Six ans, environ. Dix-neuf ampoules. Refuse de lâcher sa clochette, on a pansé autour. Nom demandé trois fois. Amené par le garde de la porte, qui est resté debout toute la nuit et qui gênait tout le monde. »',
    do: plus(10),
  },
  'feuille.s-tarif': {
    at: quartier('bath', -2, 18, 'Tableau des prix'), name: 'Tarif spécial', if: { flag: 'feuille.matin' },
    text: '« Adulte, quatre. Enfant, deux. Chien, dehors. Le grand qui chante : gratuit s’il se tait. » La dernière ligne est la plus récente. On n’entend que les gouttes.',
    do: { set: 'feuille.tarif' },
  },
}
