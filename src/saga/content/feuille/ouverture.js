// Modèle de ton et de format pour tous les paquets : le premier soir et le matin d'après.
import { tour } from './tour.js'

const konoha = (x, z, more) => ({ site: 'konoha', x, z, ...more })

export const people = {
  kaede: {
    name: 'Kaede', role: 'Maîtresse du relais', at: konoha(3.4, 96, { name: 'Relais des courriers' }), body: { squad: 'kaede' },
    voice: 'Parle peu, finit rarement ses reproches. Compte tout, surtout les gens.',
    chat: [
      { if: { done: 'coeur.feuilles' }, talk: 'coeur.kaede.comptoir' },
      { if: { done: 'feuille.porte' }, talk: 'feuille.kaede.equipe' },
      { if: { flag: 'feuille.matin' }, talk: 'feuille.kaede.registre' },
      { talk: 'feuille.kaede.relais' },
    ],
  },
  nao: {
    name: 'Nao', role: 'Courrier', at: konoha(-2.6, 98, { name: 'Relais des courriers' }), body: { look: 'nao' },
    if: { not: 'feuille.nuit' },
    voice: 'Plaisante pour éviter une question. Dit la vérité en marchant, jamais assis.',
  },
  genjiro: {
    name: 'Genjirô', role: 'Garde de la porte', at: konoha(4.12, 130.3), body: { resident: 4 },
    voice: 'Lent, précis. Chaque souvenir est attaché à un objet.',
    chat: [{ if: { done: 'coeur.col' }, talk: 'coeur.genjiro.gond' }, { if: { flag: 'feuille.matin' }, talk: 'feuille.genjiro.entailles' }],
  },
}

export const talks = {
  'feuille.kaede.relais': {
    who: 'kaede', start: 'a',
    nodes: {
      a: { say: [['kaede', 'Le sac est plus léger que d’habitude. Ça ne veut pas dire que tu as fini plus tôt.']] },
    },
  },
  'feuille.kaede.depart': {
    who: 'kaede', start: 'a',
    nodes: {
      a: {
        say: [
          ['shinobi.naruto', 'Nao ! {nom} ! Demain midi, chez Ichiraku. J’ai trois bons pour des ramen !', { mood: 'joie', shot: 'close' }],
          ['nao', 'Tu as gagné trois bols et tu en partages deux ? Kaede, notez la date.', { direction: { to: 'kaede', action: 'interroge', reaction: 'ruse', shot: 'over' } }],
          ['shinobi.naruto', 'J’en ai gagné six.', { mood: 'ruse' }],
          ['kaede', '{nom}. Trois plis, trois portes. Le dernier est pour Genjirô, il attend depuis ce matin.', { direction: { action: 'plis', shot: 'wide' } }],
          ['nao', 'Il attend depuis vingt ans, Genjirô. C’est son métier.', { mood: 'joie', direction: { to: 'kaede', action: 'rire', shot: 'close' } }],
          ['kaede', 'Toi, tu l’accompagnes. Hier, tu as livré une lettre de rupture à la mauvaise sœur.', { mood: 'ruse', direction: { to: 'nao', action: 'montre', listen: 'recul', reaction: 'peur', cut: true } }],
          ['nao', 'Elles ont la même porte !', { direction: { to: 'kaede', action: 'élan', shot: 'over' } }],
          ['kaede', 'Elles n’ont pas le même mari.', { direction: { action: 'non', shot: 'close', reaction: 'ruse' } }],
        ],
        pick: [
          { text: 'Elle a dit merci, pourtant.', to: 'merci' },
          { text: 'On prend le chemin du pont ?', to: 'pont' },
          { text: '[Compter les plis devant elle]', to: 'compter' },
        ],
      },
      merci: {
        say: [
          ['nao', 'Elle a même offert le thé !', { mood: 'joie' }],
          ['kaede', 'Elle a surtout fait ses bagages. Sa sœur aussi. J’ai deux familles qui ne me saluent plus.'],
          ['nao', 'Et une qui nous adore.'],
        ],
        to: 'cire', do: { bond: ['kaede', 1] },
      },
      pont: {
        say: [
          ['nao', 'Le pont, oui. L’eau fait du bruit. On s’y entend mieux parler à voix basse.', { mood: 'doute' }],
          ['kaede', 'Alors marchez vite. Je ferme à la nuit.'],
        ],
        to: 'cire', do: { bond: ['nao', 1] },
      },
      compter: {
        say: [
          ['kaede', 'Un, deux, trois. Bien. Tu es la seule personne de ce relais qui vérifie.'],
          ['nao', 'Je vérifie aussi. Après.', { mood: 'joie' }],
        ],
        to: 'cire', do: { set: 'feuille.compte' },
      },
      cire: {
        say: [
          ['kaede', 'Nao. Tu as de la cire sur la manche.', { mood: 'doute', shot: 'close', direction: { to: 'nao', action: 'montre', cut: true, listen: 'recul', reaction: 'peur' } }],
          ['nao', 'J’ai fait tomber une bougie.'],
          ['kaede', 'On n’a pas de bougies. On a des lampes.'],
          ['nao', 'C’est bien pour ça que je l’ai fait tomber ailleurs.', { mood: 'ruse' }],
          ['shinobi.naruto', 'Je garde les bons. Sur le tien, {nom}, j’ai dessiné une clochette. Je mets quoi sur celui de Nao ?'],
        ],
        pick: [
          { text: 'Une tortue. C’est le plus rapide du relais.', to: 'tortue' },
          { text: 'Une couronne. C’est le roi des voleurs de prunes.', to: 'couronne' },
        ],
      },
      tortue: {
        say: [
          ['nao', 'J’exige des ailes.', { mood: 'joie' }],
          ['shinobi.naruto', 'Voilà. Une aile de chaque côté de la carapace. Et des sandales, pour l’atterrissage.', { mood: 'ruse' }],
        ],
        do: { set: ['shinobi.bon', 'tortue'] }, to: 'fin',
      },
      couronne: {
        say: [
          ['nao', 'Trois pointes, s’il te plaît. Une par prune.', { mood: 'ruse' }],
          ['hero', 'Tu en as pris trois ?'],
          ['shinobi.naruto', 'Attends, il vient de m’en passer une. Je dessine la quatrième pointe.', { mood: 'joie' }],
        ],
        do: { set: ['shinobi.bon', 'couronne'] }, to: 'fin',
      },
      fin: { say: [
        ['shinobi.naruto', 'Au fait, {nom}, tu peux déjà m’emmener en mission ! Ouvre ton journal et va dans « Équipe ». Tu peux choisir jusqu’à deux alliés.', { mood: 'joie' }],
        ['nao', 'Deux Naruto, ça compte ?'],
        ['shinobi.naruto', 'Un seul suffit. Pour le reste, je fais des clones.', { mood: 'ruse' }],
        ['kaede', 'Vos clochettes. Je veux les entendre toutes les deux au retour.'],
      ] },
    },
  },
  'feuille.nao.gagne': {
    who: 'nao', start: 'a',
    nodes: {
      a: {
        say: [
          ['nao', 'J’abandonne ! J’ai encore trois plis à livrer, et un seul nez.', { mood: 'joie' }],
          ['nao', 'Tu ne couvres jamais ta gauche. Pourquoi tu crois que je marche toujours de ce côté-là ?', { mood: 'calme', shot: 'close' }],
          ['hero', 'Ton truc à me dire, Nao.'],
          ['nao', 'Oui, bon. Au milieu du pont. Une promesse, ça se tient au-dessus de l’eau. Comme ça, si elle est mauvaise, on la lâche.', { mood: 'doute' }],
        ],
      },
    },
  },
  'feuille.nao.perdu': {
    who: 'nao', start: 'a',
    nodes: {
      a: {
        say: [
          ['nao', 'Debout. On dira que c’était au meilleur des trois. Personne n’a besoin de savoir qu’on en est à dix-sept.', { mood: 'joie' }],
          ['nao', 'Ta gauche. Encore ta gauche. Respire, et regarde mes mains, pas ma tête. Ma tête ment.', { mood: 'ruse' }],
        ],
      },
    },
  },
  'feuille.nao.lettre': {
    who: 'nao', start: 'a',
    nodes: {
      a: {
        say: [
          ['nao', 'Regarde l’eau, plutôt que moi, tu veux ?', { mood: 'doute', shot: 'wide' }],
          ['nao', 'J’ai lu une lettre. Je sais, on n’a pas le droit. Elle n’avait pas d’adresse, {nom}. Elle avait ton nom.', { mood: 'doute', shot: 'close' }],
        ],
        pick: [
          { text: 'Personne ne m’écrit.', to: 'personne' },
          { text: 'Tu l’as ouverte ?', to: 'ouverte' },
          { text: '[Regarder l’eau]', to: 'eau' },
        ],
      },
      personne: { say: [['nao', 'Justement. Moi, je reçois des factures et je me plains. Toi, une lettre en dix ans, et c’est moi qui l’ouvre.', { mood: 'peine' }]], to: 'date' },
      ouverte: { say: [['nao', 'Elle s’est laissé faire. Crie-moi dessus demain, d’accord ? Demain, j’aurai quelque chose à répondre.', { mood: 'peine' }]], to: 'date' },
      eau: { say: [['nao', 'Merci. Avec ta tête en face de moi, j’allais te parler du temps qu’il fait.', { mood: 'joie' }]], to: 'date', do: { bond: ['nao', 1] } },
      date: {
        say: [
          ['nao', 'Il y a une date, dessus. Trois semaines avant que Genjirô te trouve devant la porte.', { mood: 'peur', shot: 'close' }],
          ['hero', 'Où est-elle ?'],
          ['nao', 'Dans un endroit sec. Je te la donne demain. Laisse-moi vérifier une chose, et je te la donne avec la réponse.'],
        ],
        pick: [
          { text: 'Vérifier quoi ?', to: 'quoi' },
          { text: 'Demain. Sans faute.', to: 'demain' },
        ],
      },
      quoi: { say: [['nao', 'Si je te le dis, tu ne dormiras pas. Il faut que l’un de nous deux dorme, et je ronfle mieux que toi.', { mood: 'ruse' }]], to: 'fin' },
      demain: { say: [['nao', 'Sans faute. Je l’écris sur ma main. L’autre main, celle qui n’a pas de cire.', { mood: 'joie' }]], to: 'fin' },
      fin: { say: [['nao', 'Et si c’est une mauvaise nouvelle, on la lira en mangeant. J’ai tout prévu. Surtout le repas.', { mood: 'joie' }]] },
    },
  },
  'feuille.genjiro.pli': {
    who: 'genjiro', start: 'a',
    nodes: {
      a: {
        say: [
          ['genjiro', 'Pose-le là. Non, pas sur la lance. Elle porte déjà assez de monde.'],
          ['nao', 'Vous ne l’ouvrez pas ? On a couru.'],
          ['genjiro', 'C’est ma sœur. Elle m’écrit qu’il pleut. Je le lirai demain, ça me fera une surprise.', { mood: 'joie' }],
          ['hero', 'Vous en avez gravé une nouvelle ?'],
          ['genjiro', 'Une par équipe qui sort. Je la polis quand elle rentre. Celle-ci, je la polis depuis dix ans et elle ne part pas.', { mood: 'peine' }],
        ],
        pick: [
          { text: 'Qui n’est pas rentré ?', to: 'qui' },
          { text: '[Regarder l’entaille de près]', to: 'voir' },
        ],
      },
      qui: {
        say: [
          ['genjiro', 'C’est bien ça le pire. Je n’en ai pas la moindre idée.', { mood: 'peur' }],
          ['genjiro', 'J’ai demandé à tout le monde. On m’a répondu que je vieillissais. C’est vrai aussi, mais ce n’est pas une réponse.'],
        ],
        to: 'nuit',
      },
      voir: {
        say: [
          ['genjiro', 'Elle est basse, hein. Il faut se pencher. Je ne grave jamais si bas.', { mood: 'doute' }],
          ['nao', 'C’est la taille d’un enfant.', { mood: 'peur', shot: 'close' }],
          ['genjiro', 'Les enfants ne partent pas en équipe.'],
        ],
        to: 'nuit', do: { set: 'entaille.vue' },
      },
      nuit: {
        say: [
          ['nao', 'Il fait nuit, {nom}. Kaede va recompter les clochettes. Je passe devant ?', { mood: 'calme' }],
          ['hero', 'Tu ne passes jamais devant.'],
          ['nao', 'Ce soir, si. J’ai une petite course. Garde-moi ma clochette, elle me trahit dès que je bouge.', { mood: 'ruse' }],
          ['nao', 'Demain, je te raconte. Et je te rends ta prune.', { shot: 'close' }],
        ],
      },
    },
  },
  'feuille.kaede.matin': {
    who: 'kaede', start: 'a',
    nodes: {
      a: {
        say: [
          ['kaede', 'Tu es debout avant les coqs. Il y a du riz. Un seul bol, je n’attendais personne.'],
          ['hero', 'Nao n’est pas rentré. Son lit est fait. Il ne fait jamais son lit.', { mood: 'peur' }],
          ['kaede', 'Qui ça ?'],
          ['hero', 'Nao.'],
          ['kaede', 'Tu as pris froid sur le pont. Assieds-toi.', { mood: 'doute' }],
        ],
        pick: [
          { text: 'Il était là hier, à côté de vous !', to: 'colere' },
          { text: 'Ce n’est pas drôle. C’est lui qui vous a demandé de faire ça ?', to: 'blague' },
          { text: '[S’asseoir et manger, pour réfléchir]', to: 'manger' },
        ],
      },
      colere: {
        say: [
          ['kaede', 'Hier, je t’ai donné trois plis et tu as pris le pont. Il n’y avait personne à côté de toi. Personne.', { mood: 'peur' }],
          ['hero', 'Vous lui avez parlé de la cire sur sa manche.'],
          ['kaede', 'Je ne t’ai parlé de rien. Je t’ai regardé la manche, et je me suis demandé ce que je cherchais.', { mood: 'doute' }],
        ],
        to: 'preuve', do: { set: ['matin.ton', 'colere'] },
      },
      blague: {
        say: [
          ['kaede', 'Je ne fais pas de blagues avant midi. Ni après.'],
          ['hero', 'Je sais. C’est pour ça que j’ai peur.', { mood: 'peur' }],
        ],
        to: 'preuve', do: { set: ['matin.ton', 'blague'] },
      },
      manger: {
        say: [
          ['kaede', 'Voilà. Mange. Tu as poussé le bol vers la gauche. Il n’y a personne, à gauche.', { mood: 'doute' }],
          ['hero', 'Il me vole toujours les prunes.'],
          ['kaede', 'Je mets deux prunes par bol. Depuis des années, j’en mets quatre dans le tien.', { mood: 'peur' }],
        ],
        to: 'preuve', do: { set: ['matin.ton', 'manger'] },
      },
      preuve: {
        say: [
          ['kaede', 'Écoute. Je compte douze courriers tous les soirs. Hier j’en ai compté douze, et j’ai dormi.'],
          ['hero', 'Et avant-hier ?'],
          ['kaede', 'Avant-hier…', { mood: 'doute' }],
        ],
        pick: [
          { text: '[Poser la seconde clochette sur la table]', to: 'cloche' },
          { text: '[Faire tinter les deux clochettes ensemble]', to: 'tinter' },
        ],
      },
      tinter: {
        say: [
          ['kaede', 'Arrête. Arrête ça. Je connais cet accord. Je l’entends tous les soirs et je pose mon crayon.', { mood: 'peur' }],
        ],
        to: 'cloche', do: { bond: ['kaede', 1] },
      },
      cloche: {
        say: [
          ['kaede', 'Je fonds une clochette par courrier. Je n’en ai jamais fait deux pour la même personne.'],
          ['kaede', 'Alors explique-moi pourquoi celle-ci porte ma marque.', { mood: 'peur', shot: 'close' }],
          ['hero', 'Parce qu’il s’appelle Nao, qu’il ronfle, et que vous l’aimez bien.'],
          ['kaede', 'Je ne le connais pas.', { mood: 'peine' }],
          ['shinobi.naruto', 'Hé, {nom}… Hier, chez Ichiraku, j’ai réservé trois places. Tu sais qui on attend ?', { mood: 'doute', shot: 'close' }],
          ['hero', 'Retourne le dernier bon. Une tortue avec des ailes et des sandales.', { if: { is: ['shinobi.bon', 'tortue'] } }],
          ['hero', 'Retourne le dernier bon. Une couronne à quatre pointes.', { if: { is: ['shinobi.bon', 'couronne'] } }],
          ['hero', 'On attend Nao. Tu l’as invité hier, ici même.'],
          ['shinobi.naruto', 'C’est bien mon dessin. Pourquoi j’arrive pas à voir sa tête ?', { mood: 'peur', if: { flag: 'shinobi.bon' } }],
          ['shinobi.naruto', 'Nao… Pourquoi j’arrive pas à voir sa tête ?', { mood: 'peur', if: { not: 'shinobi.bon' } }],
          ['shinobi.naruto', 'Écoute, je vais prévenir le vieux Teuchi. Si ce type passe chez lui, il aura son bol. Même dans dix ans.'],
          ['shinobi.naruto', 'Gaï cherche aussi quelqu’un pour une mission près du relais. Si tu veux venir, regarde dans ton journal. Ça s’appelle « La fausse relève ».'],
          ['kaede', 'File à ton cours, Isao fait l’appel. Et laisse la clochette. Non. Garde-la. Ne la pose nulle part.', { mood: 'peur' }],
        ],
        do: [{ set: 'feuille.matin' }, { give: 'clochette-nao' }],
      },
    },
  },
  'feuille.kaede.registre': tour('feuille.tour.registre', 'kaede',
    ['J’ai relu le registre trois fois. Il y a une ligne blanche entre toi et la suivante. Je ne laisse jamais de ligne blanche.', 'doute'],
    ['Je ferme la fenêtre du fond tous les soirs. Tous les matins, je la trouve ouverte. Et c’est moi qui la rouvre.', 'peur'],
    ['Tu as mangé ? Ne réponds pas. J’ai compté les bols.']),
  'feuille.kaede.equipe': tour('feuille.tour.equipe', 'kaede',
    ['Ton nom a changé de colonne, dans le registre. Maintenant, c’est celle des gens que j’attends debout.', 'peine'],
    ['Mon équipe rentre avant la nuit. J’ai écrit la règle ce matin. Pour l’instant, mon équipe, c’est toi.', 'ruse'],
    ['Quelqu’un a planté un treizième crochet près de la porte. À ma hauteur. Avec mon marteau.', 'doute']),
  'feuille.genjiro.entailles': tour('feuille.tour.genjiro', 'genjiro',
    ['Deux clochettes sont passées sous cette porte, l’autre soir. Je les ai entendues. Mais je n’ai vu que toi, et ça, ça m’empêche de dormir.', 'peur'],
    ['Ma sœur m’écrit qu’il pleut. J’ai répondu qu’ici aussi. C’est faux, mais ça lui fait de la compagnie.', 'joie'],
    ['Une porte, ça s’use par le milieu. Celle-ci s’use des deux côtés. Les gens se serrent, pour passer à deux.', 'doute']),
}

export const quests = {
  'feuille.tournee': {
    kind: 'main', title: 'La tournée du soir', auto: true, minutes: 14,
    steps: [
      { kind: 'talk', who: 'kaede', talk: 'feuille.kaede.depart', goal: 'Retrouve Naruto et Nao au relais. Parle à Kaede pour prendre les plis.' },
      {
        kind: 'walk', who: 'nao', to: konoha(0, 50, { name: 'Allée du pont', r: 6 }), goal: 'Marche avec Nao jusqu’au pont.',
        lines: [
          ['nao', 'J’ai un truc à te dire. Je ne sais le dire qu’en marchant, alors ne t’arrête pas.', { mood: 'doute' }],
          ['nao', 'Tu sais ce que je préfère, dans ce travail ? Les gens nous attendent. Même quand c’est une facture.'],
          ['hero', 'C’est ça, ton truc ?'],
          ['nao', 'Non. Ça, c’est l’échauffement.', { mood: 'ruse' }],
          ['nao', 'Mio a perdu une dent. Elle l’a mise dans ma chaussure. J’ai marché toute la journée sur ma sœur.', { mood: 'joie' }],
          ['hero', 'Nao.'],
          ['nao', 'D’accord. On fait comme d’habitude. Si tu me bats, je te dis tout. Si je te bats, tu portes mon sac jusqu’au printemps.', { mood: 'ruse' }],
        ],
      },
      { kind: 'fight', foe: 'feuille.nao', at: konoha(0, 48, { name: 'Devant le pont', r: 5 }), goal: 'Bats Nao à la loyale. Il a promis de tout te dire.' },
      { kind: 'talk', who: 'nao', talk: 'feuille.nao.lettre', at: konoha(-2.4, 24, { name: 'Milieu du pont' }), goal: 'Rejoins Nao au milieu du pont.' },
      {
        kind: 'find', goal: 'Glisse les deux plis sous les portes de la rue commerçante.',
        spots: [
          { at: konoha(-4.2, 16), name: 'Porte au rideau bleu', note: 'Le pli glisse. De l’autre côté, quelqu’un rit déjà en reconnaissant l’écriture.' },
          { at: konoha(3.8, 6.6), name: 'Atelier du menuisier', note: 'Un copeau de cèdre t’attend sous la porte. C’est son pourboire, il sent bon toute la nuit.' },
        ],
      },
      {
        kind: 'walk', who: 'nao', to: konoha(0, 116, { name: 'Allée de la porte', r: 6 }), goal: 'Le dernier pli est pour la grande porte, de l’autre côté du relais. Vas-y avec Nao.',
        lines: [
          ['nao', 'Après-demain, c’est l’examen. Je vise la deuxième place. Le premier doit faire un discours.', { mood: 'ruse' }],
          ['hero', 'Et si c’est moi qui dois le faire ?'],
          ['nao', 'Alors je crierai des bêtises au bon moment. J’en ai déjà noté six.', { mood: 'joie' }],
          ['nao', 'Au fait. Si Takeru te parle de douze ryôs, tu ne sais rien.', { mood: 'doute' }],
          ['hero', 'Tu lui dois douze ryôs ?'],
          ['nao', 'Tu vois, tu en sais déjà trop.', { mood: 'ruse' }],
        ],
      },
      { kind: 'wait', hour: 2, at: konoha(0, 120, { name: 'Allée de la porte', r: 5 }), goal: 'Genjirô salue chaque charrette qui rentre. Attends ton tour devant la porte.' },
      { kind: 'talk', who: 'genjiro', talk: 'feuille.genjiro.pli', goal: 'Apporte le dernier pli à Genjirô.', do: [{ set: 'feuille.nuit' }] },
    ],
    reward: [{ xp: 60 }, { money: 20 }, { start: 'feuille.matin' }],
  },
  'feuille.matin': {
    kind: 'main', title: 'La ligne blanche', minutes: 6,
    steps: [
      { kind: 'wait', hour: 0, goal: 'Rentre dormir au relais. Nao a promis de tout raconter demain.', at: konoha(0, 96, { name: 'Relais des courriers', r: 6 }) },
      { kind: 'talk', who: 'kaede', talk: 'feuille.kaede.matin', goal: 'Demande à Kaede où est passé Nao.' },
    ],
    reward: [{ xp: 80 }],
  },
}

export const foes = {
  // Le premier duel du jeu : il apprend à parer, et il doit donner envie de garder Nao.
  'feuille.nao': { name: 'Nao', school: 'messenger', level: 1, fixed: true, person: 'nao', win: 'feuille.nao.gagne', lose: 'feuille.nao.perdu', fate: 's’assoit par terre et se tient le nez en riant' },
}

export const items = {
  'clochette-nao': { name: 'Clochette de Nao', kind: 'key', text: 'Le battant est usé d’un seul côté. Nao marchait toujours à ta gauche.' },
}
