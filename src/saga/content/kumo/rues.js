// Les cimes, au coin des passerelles : avant la cloche, pendant l'histoire, après.
import { rue } from './voix.js'
const joie = { mood: 'joie' }, peine = { mood: 'peine' }, doute = { mood: 'doute' }, peur = { mood: 'peur' }, ruse = { mood: 'ruse' }, colere = { mood: 'colère' }, epuise = { mood: 'épuisé' }
const pres = (mood) => ({ mood, shot: 'close' })
const si = (condition, extra) => ({ if: condition, ...extra })
const fait = (quete) => ({ done: quete }), pas = (quete) => ({ not: { done: quete } })
const avant = { is: ['kumo.choix', 'avant'] }, apres = { is: ['kumo.choix', 'apres'] }
const medaille = (quete, n) => ({ is: ['epreuve.' + quete, n] })

// Tsubame apprend où vit sa sœur. Une seule fois, qu'elle parle encore au héros ou presque plus.
const vue = { all: [{ any: [{ flag: 'kiri.voile' }, { flag: 'cloche.kiri' }] }, pas('kiri.grive'), { not: 'kumo.rue.soeur' }] }
const soeur = [
  [{ all: [vue, { not: 'kumo.mat' }] }, {
    say: [
      ['hero', 'Au port de brume, sur un navire, il y a une gauchère qui siffle trois notes.'],
      ['tsubame', 'La dernière monte ?', peur],
      ['hero', 'La dernière monte.'],
      ['tsubame', 'Un navire. Elle vomissait dans les charrettes.', pres('joie')],
    ],
    do: { set: 'kumo.rue.soeur' },
  }],
  [{ all: [vue, { flag: 'kumo.mat' }] }, {
    say: [
      ['tsubame', 'En haut d’un mât, tu disais. J’ai fait mon sac.'],
      ['hero', 'Vous partez quand ?'],
      ['tsubame', 'Je l’ai défait. J’avais emballé le vase. On n’emmène pas un vase en mer.', doute],
      ['tsubame', 'Et si elle me demande pourquoi j’ai mis dix ans ?', pres('peur')],
    ],
    do: { set: 'kumo.rue.soeur' },
  }],
]

export const talks = {
  ...rue('kumo.rue.sena.banc', 'sena', [
    [
      ['sena', 'Septième meilleur banc de la ville. La vue est bonne. Le clou, moins.'],
      ['hero', 'Qui a classé les bancs ?'],
      ['sena', 'Quelqu’un qui s’assoit beaucoup.', ruse],
    ],
    [
      ['sena', 'Attends. Je finis de respirer.', epuise],
      ['hero', 'Prends ton temps.'],
      ['sena', 'Je le prends. Vous autres, vous le semez dans les escaliers.', ruse],
    ],
    {
      say: [['sena', 'Devine en combien de temps elle va gagner, aujourd’hui.', ruse]],
      pick: [
        { text: 'Avant que tu aies repris ton souffle.', to: 'souffle', do: { set: ['kumo.sena.pari', 'souffle'] } },
        { text: 'Elle s’ennuie, non ?', to: 'ennui', do: { set: ['kumo.sena.pari', 'ennui'] } },
      ],
      suites: {
        souffle: { say: [['sena', 'Deux fois avant. J’ai compté.', joie], ['sena', 'Tu es la première personne à faire la blague devant moi. Reviens demain.', joie]] },
        ennui: { say: [['sena', 'J’ai onze carnets sur elle. Et je n’ai jamais écrit cette question.', doute], ['sena', 'Oui. À mourir.', peine]] },
      },
    },
  ]),
  ...rue('kumo.rue.sena.carnets', 'sena', [
    [
      ['sena', 'Carnet neuf, page douze. Elle éternue avant de frapper.'],
      ['hero', 'Souvent ?'],
      ['sena', 'C’est arrivé une fois.'],
      ['hero', 'Et c’est important ?'],
      ['sena', 'Je n’en sais rien. C’est pour ça que je l’ai noté.'],
    ],
    [
      ['sena', 'Ma mère croit que je dessine des hirondelles.', ruse],
      ['hero', 'Et tu dessines quoi ?'],
      ['sena', 'Une seule. Toujours la même. Techniquement, je ne mens pas.', ruse],
    ],
    [
      ['sena', 'Au fond de l’arène, il y a un mur de vieilles affiches. Regarde-les toutes ensemble. Sans lire.'],
      ['hero', 'Qu’est-ce qu’il faut voir ?'],
      ['sena', 'Je ne te le dis pas. Moi, j’ai mis quatre ans.', doute],
    ],
  ], [
    [medaille('kumo.gauche', 3), [['sena', 'Tu l’as suivie sur les toits. Jusqu’au bout. J’ai pris une page entière pour l’écrire en gros.', joie], ['hero', 'Tu as mis quoi ?'], ['sena', '« Enfin. »', joie]]],
    [medaille('kumo.gauche', 1), [['sena', 'On m’a raconté, pour la gouttière. Elle datait de ma grand-mère.', ruse], ['hero', 'Elle date toujours…'], ['sena', 'Datait.', joie]]],
    [{ is: ['kumo.sena.pari', 'ennui'] }, [['sena', 'Tu avais demandé si elle s’ennuyait. J’ai relu les carnets avec ça en tête.', doute], ['sena', 'Elle bâille au combat trente-huit. J’avais écrit « respiration ». J’ai corrigé.', peine]]],
    [{ rank: 2 }, [['sena', 'Ton insigne a changé. Ton pas, non.'], ['sena', 'Tant mieux. Je te reconnais aux marches, moi.', joie]]],
  ]),
  ...rue('kumo.rue.sena.nacelle', 'sena', [
    [
      ['sena', 'De la nacelle, je me rappelle le goûter.'],
      ['hero', 'Le goûter ?'],
      ['sena', 'Des gâteaux au miel, pour qu’on ne regarde pas en bas. Ils étaient très bons.', peine],
      ['sena', 'Je n’en ai jamais redemandé.', doute],
    ],
    {
      say: [
        ['sena', 'Elle pose un thé sur ma marche, le matin. Et elle s’en va avant que je descende.', doute],
        ['hero', 'Tu le bois ?'],
        ['sena', 'Froid. Sinon, elle croirait que j’attends derrière la porte.'],
        ['sena', 'J’attends derrière la porte.', pres('peine')],
      ],
      do: { set: 'kumo.sena.froid' },
    },
    [
      ['sena', 'J’ai voulu m’asseoir chez Gin. Il y avait déjà une chèvre sur le banc.'],
      ['hero', 'Et alors ?'],
      ['sena', 'Elle s’est poussée. Elle est mieux élevée que Densuke.', ruse],
    ],
  ], [
    [{ is: ['kumo.masae.the', 'dit'] }, [['sena', 'Tu lui as dit, pour la tasse.', colere], ['sena', 'Ce matin, il y avait un biscuit. Sec. Elle n’ose pas encore le miel.', peine]]],
    [{ is: ['kumo.masae.the', 'porte'] }, [['sena', 'Elle a frappé, hier soir. Trois coups. J’ai dit « entrez ». Elle avait déjà descendu l’escalier.', peine], ['hero', 'Elle recommencera.'], ['sena', 'J’ai laissé la porte entrebâillée. Pour l’air.', ruse]]],
    [{ is: ['kumo.masae.the', 'reste'] }, [
      ['sena', 'Elle était assise sur ma marche, ce matin. À côté de la tasse. Elle a dit « pardon », et elle est partie travailler.', doute],
      ['hero', 'Et toi ?'],
      ['sena', 'J’ai dit « pardon » aussi. On est très bien élevées.', peine],
    ]],
  ]),
  ...rue('kumo.rue.sena.fini', 'sena', [
    [
      ['sena', 'Une page par personne. Pour Hama, Yasuke m’en dicte deux par semaine.'],
      ['hero', 'Il a tant de choses à dire ?'],
      ['sena', 'On en est à sa façon de fermer les portes. Il y avait beaucoup de portes.', joie],
    ],
    [
      ['sena', 'Les combats, maintenant, je ne sais plus qui va gagner.', doute],
      ['hero', 'C’est mieux ?'],
      ['sena', 'C’est affreux. Je n’ai pas raté un soir.', joie],
    ],
    [
      ['sena', 'Une dame m’a laissée passer, dans l’escalier. Elle comptait tout bas.', doute],
      ['hero', 'Elle comptait quoi ?'],
      ['sena', 'Mes marches, j’espère.', ruse],
    ],
  ], [
    [{ all: [{ is: ['kumo.sermon', 'pont'] }, avant] }, [
      ['sena', 'Le passage avec le pont. Je te l’ai gardé. Assieds-toi, il est solennel.', ruse],
      ['sena', '« Tu m’as regardée traverser en souriant. Et tu savais qu’il manquait la planche du milieu. »'],
      ['hero', 'C’est très bien.'],
      ['sena', 'C’était pour si tu te taisais. Tu as parlé. Il m’est resté sur les bras.', doute],
      ['sena', 'Je l’ai dit à ma mère. Il lui allait mieux.', peine],
    ]],
    [{ all: [{ is: ['kumo.sermon', 'pont'] }, apres] }, [
      ['sena', 'Le passage avec le pont. Je te l’ai gardé. Assieds-toi, il est solennel.', ruse],
      ['sena', '« On ne crie pas à quelqu’un qu’il manque une planche quand il est au milieu. On le laisse finir de traverser. »'],
      ['hero', 'C’est ce que j’ai fait.'],
      ['sena', 'Je sais. C’était pour si tu parlais. Je l’ai relu à froid, et il te donne raison.', doute],
      ['sena', 'J’ai été contrariée toute la soirée.', ruse],
    ]],
    [{ is: ['kumo.sermon', 'encore'] }, [
      ['sena', 'Tu viens chercher ton insulte. Je l’ai travaillée.', ruse],
      ['hero', 'Je t’écoute.'],
      ['sena', 'Tabouret.', colere],
      ['hero', 'C’est tout ?'],
      ['sena', 'Ça n’a pas de dossier. On ne s’y repose jamais vraiment. Et on finit par l’emporter partout.'],
      ['sena', 'Zut. Elle a tourné en route.', joie],
    ]],
    [{ done: 'liens.sena' }, [
      ['sena', 'J’ai remonté les quatre cents marches, hier. Sans m’arrêter.', joie],
      ['hero', 'Vraiment ?'],
      ['sena', 'Non. Dix-sept arrêts. J’ai classé les dix-sept.', joie],
    ]],
    [avant, [['sena', 'On ne la salue plus, dans la rue. Alors je m’assois à côté d’elle.', colere], ['sena', 'Sur le pire banc de la ville. Au moins, on a de la place.', ruse], ['hero', 'Tu m’en veux, à moi ?'], ['sena', 'Le lundi. Aujourd’hui, on est jeudi.', ruse]]],
    [apres, [['sena', 'Elle m’a demandé si je savais que tu savais. J’ai dit oui.', doute], ['sena', 'Elle a fini son bol sans un mot. Puis elle m’a resservie. J’ai mangé pour trois, je n’osais pas m’arrêter.', peine]]],
    [{ done: 'kiri.grive' }, [['sena', 'Deux sœurs. Deux colonnes. Il a fallu que je refasse tous les carnets.', epuise], ['hero', 'Tous les onze ?'], ['sena', 'Je n’ai jamais été aussi contente d’avoir mal au poignet.', joie]]],
    [{ rank: 3 }, [['sena', 'Avec un insigne pareil, on te laisserait un fauteuil.', ruse], ['sena', 'Troisième de mon classement, le fauteuil de l’intendance. Trop mou. On n’ose plus se relever.']]],
  ]),

  ...rue('kumo.rue.tsubame.piste', 'tsubame', [
    [
      ['tsubame', 'Talon. Hanche. Épaule.'],
      ['hero', 'Bonjour.'],
      ['tsubame', 'Talon.'],
    ],
    [
      ['tsubame', 'On marche sur ton ombre. Décale-la.'],
      ['hero', 'Comme ça ?'],
      ['tsubame', 'Encore. Voilà. Elle gênait.'],
    ],
  ], [
    [{ rank: 2 }, [['tsubame', 'Ce métal, là. Il tire sur l’épaule droite.'], ['hero', 'C’est un insigne.'], ['tsubame', 'Il tire quand même.']]],
  ]),
  ...rue('kumo.rue.tsubame.toits', 'tsubame', [
    {
      say: [['tsubame', 'Le vent est bon, ce soir. On dit ça comme ça.', ruse]],
      pick: [
        { text: 'Je prendrai le côté droit.', to: 'droit', do: { set: ['kumo.tsubame.cote', 'droit'] } },
        { text: 'Vous cherchez quelqu’un qui vous suive.', to: 'suivre', do: { set: ['kumo.tsubame.cote', 'place'] } },
      ],
      suites: {
        droit: { say: [['tsubame', 'Le droit. Oui.'], ['tsubame', 'À gauche, c’est… Le droit, c’est très bien.', doute]] },
        suivre: { say: [['tsubame', 'On ne cherche personne. On laisse de la place. Les gens confondent.', doute]] },
      },
    },
    [
      ['tsubame', 'Talon. Hanche. Épaule. On laisse reposer. On sert chaud.'],
      ['hero', 'C’est une recette ?'],
      ['tsubame', 'C’est un homme de cent kilos. Mais on peut le faire avec des poireaux.', ruse],
    ],
    [
      ['tsubame', 'Encore deux bols, ce matin.'],
      ['hero', 'Vous aviez faim ?'],
      ['tsubame', 'On a accusé le placard. Il n’a rien dit pour sa défense.', doute],
    ],
  ]),
  ...rue('kumo.rue.tsubame.gant', 'tsubame', [
    [
      ['tsubame', 'Fumie est passée. Très polie. Elle a demandé si on dormait bien.'],
      ['hero', 'Vous avez répondu quoi ?'],
      ['tsubame', 'Que oui. C’est la première fois qu’on ment à quelqu’un d’aussi bien coiffé.', ruse],
    ],
    [
      ['tsubame', 'Tu boites.'],
      ['hero', 'Non.'],
      ['tsubame', 'Un peu, à gauche. Le clou de ta sandale est sorti. Assieds-toi, on a un marteau.'],
    ],
    [
      ['tsubame', 'On s’est entraînée devant le miroir. Il y avait la place pour deux.', doute],
      ['tsubame', 'C’est un tout petit miroir.', peur],
    ],
  ], [
    [{ is: ['kumo.gant', 'donne'] }, [['tsubame', 'Le gant est sur le clou de gauche. On ne l’a pas mis là. On l’a trouvé là, avec le marteau dans la main.', peur]]],
    [{ is: ['kumo.gant', 'garde'] }, [['tsubame', 'Tu l’as toujours, le gant ?'], ['hero', 'Au sec, dans mon sac.'], ['tsubame', 'Bien. Ici, quelqu’un le rangerait.', peur]]],
    [{ is: ['kumo.tsubame.cote', 'droit'] }, [['tsubame', 'L’autre soir, tu as pris le côté droit sans discuter. Les gens discutent, d’habitude.', doute], ['tsubame', 'On a bien dormi, cette nuit-là.']]],
  ]),
  // Le héros s'est tu jusqu'au dernier bol : elle l'aide, et elle ne dit pas bonjour.
  ...rue('kumo.rue.tsubame.froid', 'tsubame', [
    [
      ['tsubame', 'Le grand escalier est mouillé. Passe par l’échelle.'],
    ],
    [
      ['hero', 'Bonjour.'],
      ['tsubame', 'Tu as un lacet défait.'],
    ],
    [
      ['tsubame', 'Ta garde baisse au deuxième appui. Montre.'],
      ['hero', 'Comme ça ?'],
      ['tsubame', 'Plus haut. Voilà. Va-t’en, maintenant.'],
    ],
  ], [
    ...soeur,
    [{ flag: 'cloche.kumo' }, [
      ['tsubame', 'Tu viens pour quelque chose ?'],
      ['hero', 'Non.'],
      ['tsubame', 'Alors reviens quand ce sera pour quelque chose. Je ne plaisante pas. Je viendrai.', peine],
    ]],
  ]),
  ...rue('kumo.rue.tsubame.fini', 'tsubame', [
    [
      ['tsubame', 'Tsugumi trichait aux dés. Je viens de retrouver l’ardoise.'],
      ['hero', 'Elle gagnait beaucoup ?'],
      ['tsubame', 'Tout. J’étais ruinée, et personne ne me l’avait dit.', joie],
    ],
    [
      ['tsubame', 'J’ai commandé deux soupes, tout à l’heure. Exprès. J’avais préparé une phrase.'],
      ['hero', 'Et Bunzo ?'],
      ['tsubame', 'Il a dit : « Comme d’habitude. »', peine],
    ],
    [
      ['tsubame', 'Le mardi, j’apprends aux petits à tomber.'],
      ['hero', 'Ils y arrivent ?'],
      ['tsubame', 'Très bien. Je le leur dis. Ils ne me croient pas.', ruse],
    ],
  ], [
    [apres, [
      ['tsubame', 'Bonjour.', pres('joie')],
      ['tsubame', 'Ne fais pas cette tête. J’ai dit bonjour, je n’ai pas chanté.', ruse],
    ]],
    ...soeur,
    [avant, [['tsubame', 'Je me suis levée à midi. Il n’y avait rien à gagner.', epuise], ['hero', 'C’était comment ?'], ['tsubame', 'Affreux. Je recommence demain.', ruse]]],
    [avant, [['tsubame', 'Quelqu’un a craché devant ma porte, cette nuit.'], ['hero', 'Qui ?'], ['tsubame', 'Un monsieur qui avait parié. Je lui ai prêté la brosse. Il frotte très bien.', ruse]]],
    [{ done: 'kiri.grive' }, [['tsubame', 'Elle ronfle. Elle ronflait déjà.'], ['tsubame', 'J’ai ouvert la fenêtre, pour que la rue en profite. Kiku l’a classée deuxième.', joie]]],
    [{ rank: 3 }, [['tsubame', 'Un insigne pareil, ça se porte à gauche. À droite, il gêne la garde.'], ['hero', 'Et à gauche, il ne gêne pas ?'], ['tsubame', 'À gauche, on compte sur quelqu’un.', joie]]],
  ]),
  ...rue('kumo.rue.tsugumi', 'kiri.tsugumi', [
    [
      ['kiri.tsugumi', 'Toute une vie en haut d’un mât, et c’est ici que j’ai le vertige !', joie],
      ['kiri.tsugumi', 'Ne lui dis pas. Je lui ai raconté que je saluais les passants d’en bas.', ruse],
    ],
    [
      ['kiri.tsugumi', 'Cinq heures du matin. « On court ? » Elle a déjà mes sandales à la main.', epuise],
      ['hero', 'Et tu cours ?'],
      ['kiri.tsugumi', 'Je râle, je cours, je gagne. Dans cet ordre.', ruse],
    ],
    [
      ['kiri.tsugumi', 'Quelqu’un a scié le miroir en deux.'],
      ['hero', 'Il paraît que c’est toi.'],
      ['kiri.tsugumi', 'Il paraît. Quelle idée ! Tu sais ce que ça coûte, un miroir ?', joie],
    ],
  ], [
    [avant, [['kiri.tsugumi', 'Il paraît que tu lui as dit pour moi avant le combat. Et qu’elle a couvert sa gauche.', doute], ['hero', 'Très mal.'], ['kiri.tsugumi', 'Ça ! Elle n’avait jamais eu à le faire.', peine]]],
    [apres, [['kiri.tsugumi', 'Elle t’en veut encore un peu. Elle t’a gardé un bol. Débrouille-toi avec ça.', ruse]]],
  ]),

  ...rue('kumo.rue.masae.accueil', 'kumo.masae', [
    [
      ['kumo.masae', 'Il a été décidé que les visiteurs se plairaient ici. Le formulaire est au guichet.'],
      ['hero', 'Et si on ne s’y plaît pas ?'],
      ['kumo.masae', 'Il existe un second formulaire. Enfin. Un troisième.', doute],
    ],
    [
      ['hero', 'Qu’est-ce que vous roulez, dans votre manche ?'],
      ['kumo.masae', 'Une ficelle. Je fais un nœud par course à ne pas oublier.'],
      ['hero', 'Ça fait beaucoup de courses.'],
      ['kumo.masae', 'Je suis très distraite. Bonne journée, courrier.'],
    ],
    [
      ['kumo.masae', 'Le guichet des plaintes ferme à midi. Celui des remerciements ouvre à midi cinq.'],
      ['hero', 'Il y a du monde ?'],
      ['kumo.masae', 'Une dame est venue, un hiver. Elle s’était trompée de porte.', ruse],
    ],
  ], [
    [{ done: 'kumo.bancs' }, [['kumo.masae', 'On me dit que vous notez les bancs, avec ma fille.'], ['kumo.masae', 'Celui de mi-escalier est laid. Je le sais. Il a été acheté dans l’urgence.', peine], ['hero', 'C’est son préféré.'], ['kumo.masae', 'Il a été… Vous devez avoir du courrier à porter.', peine]]],
    [{ rank: 2 }, [['kumo.masae', 'Votre insigne donne droit à une chaise dans mon bureau. Il a été décidé laquelle.'], ['kumo.masae', 'Elle grince. Nous vous entendrons partir.', ruse]]],
  ]),
  // Elle vient de prier le héros de quitter la ville.
  ...rue('kumo.rue.masae.renvoi', 'kumo.masae', [
    [
      ['kumo.masae', 'Vous êtes encore là.', doute],
      ['hero', 'Oui.'],
      ['kumo.masae', 'Il y a un convoi pour la vallée à dix heures, à midi et à seize heures. Une place a été réservée. Dans les trois.'],
    ],
    [
      ['kumo.masae', 'Ma fille mange, avec vous ?'],
      ['hero', 'Des boulettes.'],
      ['kumo.masae', 'Combien ?', peur],
      ['hero', 'Quatre.'],
      ['kumo.masae', 'Quatre. Bien. C’est bien, quatre.', pres('joie')],
      ['kumo.masae', 'Je vous demande cela pour les stocks.'],
    ],
  ]),
  ...rue('kumo.rue.masae.nacelle', 'kumo.masae', [
    {
      say: [
        ['kumo.masae', 'Je pose un thé sur la marche de Sena, tous les matins. La tasse revient lavée.'],
        ['kumo.masae', 'Je ne sais pas si c’est elle, ou la pluie.', peine],
      ],
      pick: [
        { text: 'C’est elle. Elle le boit froid.', to: 'elle', if: { flag: 'kumo.sena.froid' }, do: { set: ['kumo.masae.the', 'dit'] } },
        { text: 'Frappez à sa porte.', to: 'porte', do: { set: ['kumo.masae.the', 'porte'] } },
        { text: 'Restez, une fois.', to: 'reste', do: { set: ['kumo.masae.the', 'reste'] } },
      ],
      suites: {
        elle: { say: [['kumo.masae', 'Froid.'], ['kumo.masae', 'Elle n’aime pas le thé froid.', doute], ['hero', 'Non.']] },
        porte: { say: [['kumo.masae', 'J’y suis allée. C’est une très jolie porte.', peur], ['hero', 'Et vous avez frappé ?'], ['kumo.masae', 'Je l’ai fait repeindre.', peine]] },
        reste: { say: [['kumo.masae', 'Rester. Assise ?', doute], ['hero', 'Sur la marche.'], ['kumo.masae', 'Il n’y a pas de dossier.', peur]] },
      },
    },
    [
      ['kumo.masae', 'Le bureau est ouvert. L’armoire aussi. Je ne ferme plus rien, c’est reposant et très mal vu.', epuise],
      ['hero', 'Vous pourriez parler la première.'],
      ['kumo.masae', 'Il n’y a pas de formulaire pour ça. J’ai cherché.', peine],
    ],
  ]),
  ...rue('kumo.rue.masae.fini', 'kumo.masae', [
    [
      ['kumo.masae', 'On m’a convoquée. Personne ne savait tourner la convocation. Je l’ai rédigée.'],
      ['hero', 'Et le motif ?'],
      ['kumo.masae', 'Je l’ai laissé en blanc. Je n’avais pas la place.', peine],
    ],
    [
      ['kumo.masae', 'J’ai écrit à chaque famille. Yasuke m’a rendu sa lettre sans l’ouvrir. Il avait fait un nœud autour.'],
      ['hero', 'Quel nœud ?'],
      ['kumo.masae', 'Je n’ai pas osé demander.', peur],
    ],
    [
      ['kumo.masae', 'Omatsu ne lave plus pour moi. Le panier est resté trois jours sur le perron. Elle passe, elle l’enjambe.'],
      ['hero', 'Et alors ?'],
      ['kumo.masae', 'J’apprends à laver un col. C’est très long, un col.', epuise],
    ],
  ], [
    [{ is: ['kumo.lecture', 'deux'] }, [
      ['kumo.masae', 'Madame Moku a fait demander qui avait lu ses garçons. J’ai répondu : le courrier.'],
      ['kumo.masae', 'Elle a fait dire qu’elle ne voulait pas vous voir non plus.', peine],
      ['hero', 'Je comprends.'],
      ['kumo.masae', 'Moi aussi. Prenez l’autre trottoir, le matin. Elle sort vers huit heures.'],
    ]],
    [{ is: ['kumo.lecture', 'seule'] }, [
      ['kumo.masae', 'J’ai la gorge qui fait mal, depuis.'],
      ['hero', 'Depuis les noms ?'],
      ['kumo.masae', 'On m’a prescrit du miel, et de parler moins. Il était temps qu’on me le demande.', ruse],
    ]],
    [{ done: 'kumo.nacelle' }, [['kumo.masae', 'Sena m’a apporté du thé. Brûlant. Elle est restée jusqu’à ce qu’il refroidisse.', joie], ['hero', 'Vous avez parlé de quoi ?'], ['kumo.masae', 'Nous n’avons rien dit. C’était très bien.', joie]]],
  ]),

  ...rue('kumo.rue.bunzo.louche', 'kumo.bunzo', [
    [
      ['kumo.bunzo', 'Goûte. Alors ? Troisième ? On dirait une troisième, ça ?', colere],
      ['hero', 'Ça brûle.'],
      ['kumo.bunzo', 'Voilà ! Ça a du caractère ! Une première, ça ne brûle pas, ça se la raconte.', joie],
    ],
    [
      ['kumo.bunzo', 'Elle a changé de poireau, Mumé. Je le sens d’ici.', si(pas('kumo.soupe'), doute)],
      ['hero', 'Vous vous parlez ?', si(pas('kumo.soupe'))],
      ['kumo.bunzo', 'Par vapeur.', si(pas('kumo.soupe'), peine)],
      ['kumo.bunzo', 'Elle arrive à cinq heures, tous les matins. Elle dit : « Pousse-toi. »', si(fait('kumo.soupe'))],
      ['hero', 'Et vous vous poussez ?', si(fait('kumo.soupe'))],
      ['kumo.bunzo', 'Jamais trop. Elle croirait que ça me gêne.', si(fait('kumo.soupe'), joie)],
    ],
    [
      ['kumo.bunzo', 'Tu montes à l’arène ? Mange avant. Là-haut, ils vendent des galettes. Rondes, plates, sans rien dedans. J’appelle ça une assiette !', colere],
    ],
  ], [
    [medaille('kumo.soupe', 3), [['kumo.bunzo', 'Il paraît que tu as tenu sa cuisine un jour de foule, sans rien renverser.', doute], ['kumo.bunzo', 'Chez moi, on renverse. C’est chaleureux.', ruse]]],
    [medaille('kumo.soupe', 1), [['kumo.bunzo', 'On m’a raconté, pour la grande marmite. J’ai ri. Après, je suis allé la voir. C’était une bonne marmite. Je la connaissais.', peine]]],
  ]),
  ...rue('kumo.rue.bunzo.fini', 'kumo.bunzo', [
    [
      ['kumo.bunzo', 'La deuxième ligne, tout le monde la veut, maintenant. Des gens perdent exprès !', joie],
      ['kumo.bunzo', 'J’ai vu une première place à vendre, ce matin. Bradée. Comme du navet.', ruse],
    ],
    [
      ['kumo.bunzo', 'La sœur de Toraji est venue payer les quatre bols.'],
      ['hero', 'Vous avez pris l’argent ?'],
      ['kumo.bunzo', 'J’ai dit que c’était cinq. Comme ça, il m’en doit encore un.', pres('peine')],
    ],
    [
      ['kumo.bunzo', 'Kinji ne sent plus le chou depuis sa quatrième foudre. C’est mon meilleur client. Je lui en mets partout. Il me dit que c’est délicat !', joie],
    ],
  ], [
    [avant, [
      ['kumo.bunzo', 'Je te sers. Je ne te parle pas.', colere],
      ['hero', 'D’accord.'],
      ['kumo.bunzo', 'On était premiers ! Moi, en face d’elle, j’étais le cuisinier de quelqu’un qui gagne ! Assieds-toi. Je ne te parle pas. Il y a du rab.', peine],
    ]],
    [{ done: 'kumo.soupe' }, [['kumo.bunzo', 'Deuxième. Kiku a mis un accent de trop et je l’ai laissé. C’est beau, un deuxième avec beaucoup d’accents.', joie]]],
  ]),

  ...rue('kumo.rue.mume.louche', 'kumo.mume', [
    [['kumo.mume', 'On s’assoit. On mange. On paie.'], ['hero', 'C’est délicieux.'], ['kumo.mume', 'Je sais. Souffle.']],
    [['hero', 'Vous ne souriez jamais ?'], ['kumo.mume', 'Si. Au-dessus de la marmite.'], ['kumo.mume', 'Ça sale.', ruse]],
    [['kumo.mume', 'Tu fouilles partout. Dans l’arrière-cour, il y a deux louches attachées. N’y touche pas.'], ['hero', 'Pourquoi ?'], ['kumo.mume', 'J’ai déjà essayé.', doute]],
  ], [
    [{ rank: 3 }, [['kumo.mume', 'L’insigne ne fait pas passer devant.'], ['hero', 'La faim non plus ?'], ['kumo.mume', 'La faim, on verra. Pousse-toi, Densuke.', ruse]]],
  ]),
  ...rue('kumo.rue.mume.fini', 'kumo.mume', [
    [['kumo.mume', 'Ta place est prise.'], ['hero', 'Par qui ?'], ['kumo.mume', 'Une dame. Elle ne mange pas. Elle regarde la porte. Mets-toi à côté.', peine]],
    [['kumo.mume', 'La queue est plus longue qu’avant. Et plus lente.'], ['kumo.mume', 'Ils se parlent. C’est mauvais pour la soupe. Laisse-les.', joie]],
    [['kumo.mume', 'J’ai souri, mardi.'], ['hero', 'Devant quelqu’un ?'], ['kumo.mume', 'Densuke. Il a cru que j’avais une rage de dents.', ruse]],
  ], [
    [{ done: 'kumo.soupe' }, [['kumo.mume', 'Bunzo sale trop quand il est heureux.'], ['kumo.mume', 'Depuis une semaine, c’est immangeable. Tu ne lui dis rien.', joie]]],
  ]),

  ...rue('kumo.rue.kiku.craie', 'kumo.kiku', [
    [
      ['kumo.kiku', 'Densuke m’a fait effacer « moustache » trois fois ! Il dit que le T penche. Mes T ne penchent pas. C’est lui qui marche de travers !', colere],
    ],
    {
      say: [['kumo.kiku', 'Tu n’es dans aucun classement, toi. C’est triste, un nom sans numéro. J’ai de la place en « appétit » et en « refus polis ».', joie]],
      pick: [
        { text: 'C’est très aimable, mais je ne voudrais pas déranger.', to: 'refus', do: { set: ['kumo.kiku.rang', 'refus'] } },
        { text: 'Appétit. J’ai des témoins.', to: 'appetit', do: { set: ['kumo.kiku.rang', 'appetit'] } },
      ],
      suites: {
        refus: { say: [['kumo.kiku', 'Quatrième ! Du premier coup ! Il y a de la retenue, il y a du velours. Travaille le regard.', joie]] },
        appetit: { say: [['kumo.kiku', 'Mumé m’a parlé de toi. Elle a dit « hum ». Venant d’elle, c’est un discours.', joie]] },
      },
    },
    [
      ['hero', 'Et si j’éternue ?'],
      ['kumo.kiku', 'Dehors, c’est la catégorie amateur. À l’intérieur, il faut un juge. Avec un chat dans les bras, on ne concourt plus, il y a eu un accident.', peur],
    ],
    [
      ['kumo.kiku', 'Tout au bout de l’avenue, il y a l’ardoise du plus long silence. J’y suis troisième, figure-toi !'],
      ['hero', 'Avec combien ?'],
      ['kumo.kiku', 'On m’avait posé une question !', colere],
    ],
  ]),
  ...rue('kumo.rue.kiku.fini', 'kumo.kiku', [
    [
      ['kumo.kiku', 'Elle tient ! La craie tient ! J’ai écrit « deuxième » partout. Deuxième nuage. Deuxième mardi. On m’a priée de rentrer me coucher.', joie],
    ],
    [
      ['kumo.kiku', 'Deux frères se sont battus pour l’accent de leur père. L’un le voulait grave, l’autre aigu.'],
      ['hero', 'Et vous l’avez mis comment ?'],
      ['kumo.kiku', 'Tout droit. Ça n’existe pas. J’ai honte, et ils sont repartis ensemble.', joie],
    ],
    [
      ['kumo.kiku', 'Madame Moku n’a pas ouvert. Alors ses garçons, je les ai mis tout en bas. Au crayon.'],
      ['hero', 'Pourquoi au crayon ?'],
      ['kumo.kiku', 'Si elle veut les effacer, elle peut.', pres('peine')],
    ],
  ], [
    [{ is: ['kumo.kiku.rang', 'refus'] }, [['kumo.kiku', 'Tu as perdu une place en « refus polis ». Le nouveau dit non en pleurant. C’est de la triche, mais c’est superbe.', ruse]]],
    [{ is: ['kumo.kiku.rang', 'appetit'] }, [['kumo.kiku', 'Tu es toujours en « appétit ». Une chèvre te talonne. Je ne dis pas laquelle, il y aurait des paris.', ruse]]],
  ]),

  ...rue('kumo.rue.okinu.points', 'kumo.okinu', [
    [
      ['kumo.okinu', 'Montre tes mains. Mmh. Tu serres les poings en dormant. Je ne demande pas pourquoi. J’élargis.'],
    ],
    [
      ['kumo.okinu', 'Vous, cessez de vous tortiller, vous serez fini ce soir.', colere],
      ['hero', 'Pardon ?'],
      ['kumo.okinu', 'Pas toi, mon chou. Le gant.', joie],
    ],
  ], [
    [{ done: 'kumo.gant' }, [['kumo.okinu', 'Un gauche trop petit d’un doigt, tous les ans, et je me croyais gâteuse.', doute], ['kumo.okinu', 'Tu m’as rajeunie de dix gants. Assieds-toi, je te recouds ce bouton. Il me nargue depuis l’hiver.', joie]]],
    [{ done: 'kumo.gant' }, [['kumo.okinu', 'J’ai mis un gant à sécher sous l’avant-toit. Je ne peux plus le reprendre. Il est loué.', doute], ['hero', 'Loué ?'], ['kumo.okinu', 'Va voir. Sur la pointe des pieds.', joie]]],
  ]),
  ...rue('kumo.rue.okinu.fini', 'kumo.okinu', [
    [
      ['kumo.okinu', 'Cette année, je monte le gauche de deux tailles. Une main, ça pousse.', si(pas('kiri.grive'))],
      ['hero', 'Et si elle ne vient pas l’essayer ?', si(pas('kiri.grive'))],
      ['kumo.okinu', 'Alors l’an prochain, trois.', si(pas('kiri.grive'), peine)],
      ['kumo.okinu', 'Je leur ai pris les mesures en même temps. Elles se sont battues pour le tabouret. Des championnes ! Quel âge ça a ?', si(fait('kiri.grive'), joie)],
    ],
    [
      ['kumo.okinu', 'Vous êtes magnifiques, vous deux.', joie],
      ['hero', 'Il n’y a que moi.'],
      ['kumo.okinu', 'La paire, mon chou. Je parlais à la paire.', joie],
    ],
    [
      ['kumo.okinu', 'J’ai cherché mon dé toute la matinée.'],
      ['hero', 'Il est sur votre pouce.'],
      ['kumo.okinu', 'Je sais. C’est le pouce que je ne trouvais plus.', ruse],
    ],
  ], [
    [{ done: 'kiri.grive' }, [['kumo.okinu', 'Elle est venue. Elle a enfilé le gauche. Trop grand ! Toute cette mer, et pas un doigt de plus !', colere], ['hero', 'Elle est repartie sans ?'], ['kumo.okinu', 'J’avais gardé le premier. Il lui va. J’ai fait semblant d’avoir un ourlet urgent.', peine]]],
  ]),

  ...rue('kumo.rue.gin.chevres', 'kumo.gin', [
    [['kumo.gin', 'Trois, dis-lui bonjour.'], ['hero', 'Elle n’a rien dit.'], ['kumo.gin', 'Trois, il y a des oreilles bouchées, ici.', ruse]],
    [['kumo.gin', 'Quatre, explique à cette personne que c’est ton herbe, sous sa sandale.'], ['hero', 'Oh. Pardon.'], ['kumo.gin', 'Tu vois, Quatre. Tu te fâches toujours trop tôt.', joie]],
    [['hero', 'Pourquoi elles regardent toutes en bas, vers le col ?'], ['kumo.gin', 'Une, pourquoi vous regardez toutes en bas ?', doute], ['kumo.gin', 'Elle ne veut pas en parler.', doute]],
  ]),
  ...rue('kumo.rue.gin.fini', 'kumo.gin', [
    [['hero', 'Elles ne regardent plus le col.'], ['kumo.gin', 'Une, tu aurais pu me dire que tu attendais quelqu’un.', peine]],
    [['kumo.gin', 'Trois, raconte-lui la fête. … Elle dit qu’on a mangé la nappe.', joie], ['hero', 'Qui ça, « on » ?'], ['kumo.gin', 'Trois, tais-toi.', ruse]],
    [['hero', 'L’intendante est passée devant l’enclos. Elle vous a salué.'], ['kumo.gin', 'Quatre n’a vu personne.', colere], ['hero', 'Et vous ?'], ['kumo.gin', 'Je suis de l’avis de Quatre.']],
  ], [
    [{ is: ['kumo.chevre.appel', 'crier'] }, [['kumo.gin', 'Tu as crié avec moi, l’autre soir, dans la pente. Trois t’imite. Elle se met au bord, et elle attend l’écho.', ruse]]],
    [{ is: ['kumo.chevre.appel', 'taire'] }, [['kumo.gin', 'L’autre soir, tu n’as pas crié. Tu as attendu. Quatre l’a remarqué.', joie], ['hero', 'Elle en pense quoi ?'], ['kumo.gin', 'Que tu ferais une chèvre très convenable.', ruse]]],
    [{ done: 'kumo.chevre' }, [['kumo.gin', 'Deux ! Viens là, Deux !', joie], ['kumo.gin', 'Tu as vu ? Elle fait celle qui n’entend pas. Elle veut que je le redise.', joie]]],
    [{ not: { any: [{ is: ['kumo.chevre.signe', 'anneau'] }, { is: ['kumo.chevre.signe', 'grave'] }] } }, [['kumo.gin', 'Une, trois, quatre… Il y en a une que je saute. C’est justement celle qui manque.', doute], ['kumo.gin', 'Trois, qu’est-ce que je fais ? … Elle dit que je sais compter.', peine]]],
  ]),

  ...rue('kumo.rue.yasuke.boucles', 'kumo.yasuke', [
    [
      ['kumo.yasuke', 'Tiens ce bout. Tends. Non. Moins.'],
      ['kumo.yasuke', 'Voilà. Comme la main de quelqu’un qui dort.'],
    ],
    [
      ['kumo.yasuke', 'Celle-là, je l’épisse l’hiver. Au printemps, je la défais.'],
      ['hero', 'Pour quoi faire ?'],
      ['kumo.yasuke', 'Je le lui ai demandé. Elle tend. Elle ne répond pas.', doute],
    ],
    [
      ['kumo.yasuke', 'Une chèvre a mangé un nœud, hier.'],
      ['hero', 'C’est grave ?'],
      ['kumo.yasuke', 'Pas pour le nœud. Il était bien serré.', ruse],
    ],
  ]),
  ...rue('kumo.rue.yasuke.nom', 'kumo.yasuke', [
    [
      ['kumo.yasuke', 'Rasée. Une corde ne se rase pas toute seule.', colere],
      ['hero', 'Vous dormez ?'],
      ['kumo.yasuke', 'Je tends. Je n’arrive plus à lâcher.', epuise],
    ],
    [
      ['kumo.yasuke', 'J’ai vérifié toutes les cordes de la ville. Deux fois. Elles tiennent.'],
      ['hero', 'C’est une bonne nouvelle.'],
      ['kumo.yasuke', 'Oui. Il faudra que je trouve autre chose à faire, la nuit.', peine],
    ],
  ], [
    [{ done: 'kumo.diner' }, [['kumo.yasuke', 'J’ai dit un mot, en lisant tes nœuds. Hama.'], ['kumo.yasuke', 'Je l’ai redit chez moi, à voix haute. Je ne sais pas ce que c’est. Mais la maison a eu l’air de connaître.', peine]]],
  ]),
  ...rue('kumo.rue.yasuke.fini', 'kumo.yasuke', [
    [
      ['kumo.yasuke', 'Hama chantait en épissant. Faux. Toujours au même endroit.'],
      ['kumo.yasuke', 'J’ai repris mes cordes. Elles ont toutes un petit défaut, à la même longueur. C’est le refrain.', pres('peine')],
    ],
    [
      ['kumo.yasuke', 'Fumie m’a écrit. J’ai fait un nœud d’attente autour. Un jour, je tirerai dessus.'],
      ['hero', 'Bientôt ?'],
      ['kumo.yasuke', 'Non.'],
    ],
    [
      ['kumo.yasuke', 'J’ai donné une corde par famille. J’ai montré comment on les lance.'],
      ['hero', 'Ils y arrivent ?'],
      ['kumo.yasuke', 'Les petits, oui. Les grands se regardent les mains.', peine],
    ],
    [
      ['kumo.yasuke', 'J’ai acheté un peigne.'],
      ['hero', 'Il est beau.'],
      ['kumo.yasuke', 'Il est entier. Je ne sais pas m’en servir.', doute],
    ],
  ]),

  ...rue('kumo.rue.riku.compte', 'kumo.riku', [
    [
      ['kumo.riku', 'Il court plus vite, le tonnerre, quand il est en retard ? Et toi ? Tu as déjà été en retard ? De combien ? On t’a crié dessus ?', joie],
    ],
    [
      ['kumo.riku', '…vingt-neuf, trente, trente et un.'],
      ['hero', 'Et trente-deux ?'],
      ['kumo.riku', 'Il n’y en a pas. Je sais compter jusqu’à mille, hein. Mais pas ici. Ici, ça s’arrête.', doute],
    ],
    [
      ['kumo.riku', 'C’est vrai que les courriers dorment debout ? Et ils tombent de quel côté ?', joie],
      ['hero', 'Du côté de la lettre.'],
      ['kumo.riku', 'Je le savais.', joie],
    ],
  ], [
    [{ rank: 2 }, [['kumo.riku', 'C’est un vrai, ton insigne ? Je peux mordre dedans ?', joie], ['hero', 'Non.'], ['kumo.riku', 'Alors c’est un vrai.', ruse]]],
  ]),
  ...rue('kumo.rue.riku.fini', 'kumo.riku', [
    [
      ['kumo.riku', '…trente et un, trente-deux, trente-trois ! Tu as entendu ? Ça continue ! Ça va jusqu’où ? Qui décide ?', joie],
    ],
    [
      ['kumo.riku', 'Mon papi avait une dent en or. Tu crois qu’il la prêtait ?', si(pas('kiri.grive'), doute)],
      ['hero', 'Seulement à la famille.', si(pas('kiri.grive'))],
      ['kumo.riku', 'Ah. Alors ça va.', si(pas('kiri.grive'), joie)],
      ['kumo.riku', 'La dent de papi, Maman dit qu’on la regarde et qu’on ne la met pas dans la bouche.', si(fait('kiri.grive'))],
      ['hero', 'Et tu l’as mise ?', si(fait('kiri.grive'))],
      ['kumo.riku', 'Ça a un goût de sou.', si(fait('kiri.grive'), joie)],
    ],
    [
      ['kumo.riku', 'Si tu livres une lettre à quelqu’un qui dort, tu la poses où ? Sur le front ? Et s’il se retourne ? Tu attends qu’il se retourne encore ?', joie],
    ],
  ], [
    [{ is: ['kumo.tonnerre.matin', 'repondu'] }, [
      ['kumo.riku', 'J’ai fait la grosse voix, hier. Maman a dit : « Rentre. » Et moi, j’ai dit : « J’arrive ! »', joie],
      ['hero', 'Elle a ri ?'],
      ['kumo.riku', 'Non. Elle a mis une assiette de plus. On a mangé sa part tous les deux, après.', doute],
    ]],
    [{ is: ['kumo.tonnerre.matin', 'vrai'] }, [
      ['kumo.riku', 'Tu m’avais dit que ce n’était pas à moi qu’elle parlait. C’était à papi. Elle me l’a dit.', peine],
      ['kumo.riku', 'Maintenant, elle dit les deux. « Rentre, papa. Rentre, Riku. » Moi, je rentre.', joie],
    ]],
    [{ done: 'kumo.tonnerre' }, [['kumo.riku', 'J’ai relu la lettre du tonnerre. Il fait des fautes.', doute], ['kumo.riku', 'Kinji dit que c’est parce qu’il tremble. Le pauvre. Je lui réponds plus gros.', joie]]],
  ]),

  ...rue('kumo.rue.densuke.moustache', 'kumo.densuke', [
    [['kumo.densuke', 'Elle ne reçoit pas avant midi.'], ['hero', 'Qui ça ?'], ['kumo.densuke', 'Elle. Elle sèche.']],
    [['kumo.densuke', 'Neuf années première. Je l’accompagne. Je tiens les portes.', joie]],
    [['kumo.densuke', 'Un peintre est venu de la vallée pour son portrait. Elle a posé trois jours. Moi, j’ai porté les pinceaux.', joie]],
  ], [
    [{ rank: 2 }, [['kumo.densuke', 'Elle salue votre insigne.'], ['kumo.densuke', 'Moi aussi. Un peu plus bas, forcément.', ruse]]],
  ]),
  ...rue('kumo.rue.densuke.nue', 'kumo.densuke', [
    [['kumo.densuke', 'Ne fixez pas ma lèvre. Elle n’a pas l’habitude du vent.', peine]],
    [['kumo.densuke', 'Omatsu m’embrasse du bon côté, désormais.'], ['hero', 'Il y a un bon côté ?'], ['kumo.densuke', 'Depuis quarante ans, paraît-il. On ne m’avait rien dit.', joie]],
  ]),
  ...rue('kumo.rue.densuke.fini', 'kumo.densuke', [
    [
      ['kumo.densuke', 'J’ai tenu l’échelle de Kiku, le jour où elle a écrit les noms.'],
      ['hero', 'C’était long ?'],
      ['kumo.densuke', 'Elle demandait à chacun d’épeler. Je n’avais jamais tenu quelque chose pour quelqu’un d’autre que nous.', peine],
    ],
    [
      ['kumo.densuke', 'La deuxième moustache de la ville m’a demandé conseil. Un jeune homme du bas. Trois poils, beaucoup d’avenir.', joie],
    ],
  ], [
    [{ done: 'kumo.moustache' }, [['kumo.densuke', 'Elle repousse. De travers. Omatsu interdit qu’on la redresse.', joie]]],
  ]),

  ...rue('kumo.rue.omatsu.linge', 'kumo.omatsu', [
    [['kumo.omatsu', 'Toi, tu dors en boule et tu manges des boulettes au sésame.', ruse], ['hero', 'Comment vous…'], ['kumo.omatsu', 'La manche. Tout le monde regarde les visages. Quelle perte de temps.', joie]],
    [['kumo.omatsu', 'Trente et une chemises. Chaque printemps. Personne ne les réclame, personne ne les paie, et moi, je les repasse.', doute], ['kumo.omatsu', 'J’ai dû perdre un pari.', ruse]],
    [['kumo.omatsu', 'Tetsuji ? Quand il dit la vérité, il transpire des bras. Quand il ment, c’est le dos.'], ['kumo.omatsu', 'J’ai beaucoup de dos, cette semaine.', ruse]],
  ]),
  // Elle sait maintenant que le cordier est venu regarder la corde à linge.
  ...rue('kumo.rue.omatsu.chemises', 'kumo.omatsu', [
    [
      ['kumo.omatsu', 'Il mange, ton cordier ?'],
      ['hero', 'Du pain.'],
      ['kumo.omatsu', 'Du pain ! Il a des mains comme des battoirs, et il mange du pain !', colere],
      ['kumo.omatsu', 'L’eau, ce printemps-là. Dis-lui qu’elle était assez chaude.', peine],
    ],
    [
      ['kumo.omatsu', 'Kiku m’apporte ses manches le mercredi. Je les bats à la fenêtre, et toute la rue croit qu’il neige.', joie],
    ],
  ]),
  ...rue('kumo.rue.omatsu.fini', 'kumo.omatsu', [
    [
      ['kumo.omatsu', 'Les chemises, il m’en reste trois. Deux pour madame Moku. Elle n’ouvre pas.'],
      ['hero', 'Et la troisième ?'],
      ['kumo.omatsu', 'Le monsieur m’a dit : « Gardez-la encore un peu, il rentre tard. »', pres('peine')],
    ],
    [
      ['hero', 'Il y a du linge, sur le perron de l’intendance.'],
      ['kumo.omatsu', 'Je l’ai vu.'],
      ['hero', 'Il est là depuis trois jours.'],
      ['kumo.omatsu', 'Qu’elle frotte.', colere],
    ],
    [['kumo.omatsu', 'Tetsuji transpire enfin des bras. Je lui ai fait un prix.', joie]],
  ], [
    [{ done: 'kiri.grive' }, [['kumo.omatsu', 'Deux paires de draps chez la grande, maintenant. L’une sent le sel. Je la rince moins, celle-là.', joie]]],
  ]),

  ...rue('kumo.rue.kinji.foudre', 'kumo.kinji', [
    [
      ['kumo.kinji', 'Sept fois ! La première, j’ai perdu les sourcils. La quatrième, le goût du chou. J’ai bien aimé la quatrième. Tu as des clous, sous tes semelles ?', joie],
      ['hero', 'Quelques-uns.'],
      ['kumo.kinji', 'Recule. Encore. Voilà. On était bien, là, non ?', joie],
    ],
    [
      ['hero', 'Il y a quoi, tout en haut de la tour ?'],
      ['kumo.kinji', 'Une cloche. Défense de monter, sauf à battre la championne. Elle ne garde pas la porte, remarque. Elle gagne, et ça ferme.', doute],
      ['kumo.kinji', 'Tu aimes le chou, toi ?', joie],
    ],
  ], [
    [{ done: 'kumo.pointes' }, [['kumo.kinji', 'Elle m’a raté ! Au mariage ! À trois mètres ! Je le raconte à tout le monde. Je crois que je t’ai déjà raconté. Le gâteau a fait « pouf ».', joie]]],
  ]),
  ...rue('kumo.rue.kinji.fini', 'kumo.kinji', [
    [
      ['kumo.kinji', 'On m’a commandé des pointes neuves, tout le long du rempart. Une par famille. Avec un ruban.'],
      ['hero', 'Il y en a une plus courte.'],
      ['kumo.kinji', 'Il était petit. Sa femme a dit : « Il ne faut pas exagérer. » J’ai recoupé.', peine],
    ],
    [
      ['kumo.kinji', 'Elle ne sonne plus, là-haut. La foudre est venue voir, hier. Elle a tourné, elle est repartie. Je l’ai trouvée polie.', joie],
    ],
  ], [
    [medaille('kumo.cloche', 3), [['kumo.kinji', 'Mes pointes, le soir de l’orage. Tu les as relevées comme si tu les avais plantées.', joie], ['kumo.kinji', 'Depuis, la foudre m’évite. Je crois qu’elle boude. C’est toi, maintenant.', ruse]]],
    [medaille('kumo.cloche', 1), [['kumo.kinji', 'Tu as monté la grande à l’envers, le soir de l’orage.', doute], ['kumo.kinji', 'Elle a tenu. Je ne sais pas pourquoi. Je n’y touche plus. Personne n’y touche.', peur]]],
  ]),

  ...rue('kumo.rue.tokuji.sac', 'kumo.tokuji', [
    [['kumo.tokuji', 'Je, je ne m’entraîne pas. Je tape. C’est, c’est le sac qui progresse.', ruse]],
    [['kumo.tokuji', 'Combat quarante-sept. C’est, c’est moi.'], ['hero', 'Je ne savais pas.'], ['kumo.tokuji', 'Per, personne. On retient le cinquante. J’ai raté de trois.', peine]],
  ], [
    [medaille('kumo.classement', 3), [['kumo.tokuji', 'Tu, tu m’as battu aux anneaux. Au tambour aussi. Aux bras, j’ai laissé faire.', colere], ['kumo.tokuji', 'J’ai laissé faire très, très fort.', ruse]]],
    [medaille('kumo.classement', 1), [['kumo.tokuji', 'J’ai, j’ai gagné la fête ! J’ai eu un poisson !', joie], ['kumo.tokuji', 'Il s’appelle Combat Quarante-Huit.', joie]]],
    [{ done: 'kumo.gauche' }, [['kumo.tokuji', 'Ton, ton épaule, ça va ? J’ai visé à côté. Enfin. J’ai visé. Et, et c’était à côté.', doute]]],
  ]),
  ...rue('kumo.rue.tokuji.fini', 'kumo.tokuji', [
    [['kumo.tokuji', 'Le, le sac a un nom, maintenant. Il s’appelle Deuxième.'], ['hero', 'Et le premier ?'], ['kumo.tokuji', 'Pas, pas encore trouvé. Je ne suis pas pressé. C’est nouveau.', joie]],
    [
      ['kumo.tokuji', 'Mon, mon cousin était dans la cordée. C’est lui qui m’avait dit de m’inscrire.', si(pas('kiri.grive'))],
      ['hero', 'Il croyait en vous ?', si(pas('kiri.grive'))],
      ['kumo.tokuji', 'Il, il voulait ma chambre.', si(pas('kiri.grive'), joie)],
      ['kumo.tokuji', 'J’ai, j’ai encadré le mot de mon cousin. « Il n’osera pas. » Je le lis avant de taper.', si(fait('kiri.grive'), joie)],
      ['hero', 'Ça vous donne du courage ?', si(fait('kiri.grive'))],
      ['kumo.tokuji', 'Ça, ça me vexe. C’est mieux.', si(fait('kiri.grive'), ruse)],
    ],
  ], [
    [avant, [['kumo.tokuji', 'On, on va la voir, le soir. Ceux qu’elle a battus. Okinu nous a coupé un gant chacun. Le gauche.'], ['kumo.tokuji', 'On s’assoit. Per, personne ne parle. Hier, elle a dit qu’on lui bouchait la vue. Elle a sorti des tabourets.', joie]]],
    [apres, [['kumo.tokuji', 'Elle s’entraîne à minuit. Je, je compte ses coups, derrière le mur.'], ['hero', 'Elle le sait ?'], ['kumo.tokuji', 'Elle, elle s’est mise à les compter plus fort.', joie]]],
    [{ is: ['kumo.revanche.fin', 'compter'] }, [
      ['kumo.tokuji', 'J’ai perdu, mardi. Et le mardi d’après. Tu, tu ne comptais pas. J’ai compté tout seul.', joie],
      ['hero', 'Jusqu’à combien ?'],
      ['kumo.tokuji', 'Quarante-huit. Et, et elle m’a dit que je sautais le douze.', joie],
    ]],
    [{ is: ['kumo.revanche.fin', 'asseoir'] }, [
      ['kumo.tokuji', 'La, la chaise. Tu étais dessus, l’autre soir. Depuis, il y a toujours quelqu’un qui s’y met.', joie],
      ['kumo.tokuji', 'Mardi, c’était ma mère. Elle, elle a donné des conseils. À Tsubame !', peur],
    ]],
  ]),

  ...rue('kumo.rue.nobu.pont', 'kumo.nobu', [
    [['kumo.nobu', 'Asa est une pluie de printemps. Elle arrive à l’heure, et elle a raison.', peine]],
    [['hero', 'Elle est à trois minutes d’ici.'], ['kumo.nobu', 'Trois minutes ! Elle aurait dit deux minutes quarante.', colere], ['kumo.nobu', 'C’est exactement ça qui me manque.', peine]],
  ]),
  ...rue('kumo.rue.nobu.fini', 'kumo.nobu', [
    [['kumo.nobu', 'Nous nous sommes retrouvés sous une averse de fin du monde.', joie], ['kumo.nobu', 'Elle a dit : « averse modérée ». J’ai pleuré. Elle a dit : « pas de quoi ».', joie]],
    [['kumo.nobu', 'Ce matin, je lui ai dit qu’elle était l’aube. Elle a demandé laquelle. J’ai répondu : celle de mardi, cinq heures cinquante-deux.'], ['kumo.nobu', 'Elle a rougi, courrier. Comme un… Non. Elle a rougi.', joie]],
  ], [
    [medaille('kumo.passerelle', 1), [['kumo.nobu', 'C’était donc toi, derrière moi, tous ces soirs. Je croyais à un très gros chat.', ruse]]],
    [medaille('kumo.passerelle', 3), [['kumo.nobu', 'Asa jure que tu m’as suivi. Je ne l’ai pas cru. Mon ombre est plus bruyante que toi.', joie]]],
  ]),
  ...rue('kumo.rue.asa.pont', 'kumo.asa', [
    [['kumo.asa', 'Il dit que je suis « comme l’aube ». À quelle heure ? En quelle saison ? On ne peut pas travailler avec ça.', colere]],
    [['kumo.asa', 'Cent quatre-vingt-deux marches, entre lui et moi. Il appelle ça un abîme.'], ['hero', 'Vous les avez comptées ?'], ['kumo.asa', 'Dans les deux sens. Plusieurs fois. Pour vérifier.', peine]],
  ], [
    [{ flag: 'cloche.kumo' }, [['kumo.asa', 'Mon oncle était dans la cordée. Né un neuf, parti un quatorze. J’ai enfin des dates.'], ['kumo.asa', 'Nobu a crié quelque chose, depuis son pont. Avec le vent, j’ai eu un mot sur trois. C’étaient les bons.', peine]]],
  ]),
  ...rue('kumo.rue.asa.fini', 'kumo.asa', [
    [['kumo.asa', 'Pour la noce, il proposait « un jour de lumière ». J’ai obtenu un mardi.', joie]],
    [['kumo.asa', 'Il a voulu m’offrir la lune. Je lui ai donné la distance. Il l’a brodée sur un mouchoir.', joie]],
  ], [
    [{ all: [{ flag: 'cloche.kumo' }, { not: 'rue.kumo.rue.asa.pont.0' }] }, [['kumo.asa', 'Mon oncle était dans la cordée. Né un neuf, parti un quatorze. J’ai enfin des dates.'], ['kumo.asa', 'Nobu m’a tenu la main tout l’après-midi. Il n’a rien comparé à rien.', peine]]],
  ]),

  ...rue('kumo.rue.tetsuji.article', 'kumo.tetsuji', [
    [['kumo.tetsuji', 'Article douze : il est interdit de courir, sauf en cas de poursuite. Article treize : il est interdit de poursuivre.'], ['hero', 'Et si quelqu’un court quand même ?'], ['kumo.tetsuji', 'On le rattrape en marchant. Article quatorze.', ruse]],
    [['kumo.tetsuji', 'Je ne transpire pas. C’est l’altitude. Article quarante : l’altitude.', peur]],
  ], [
    [{ is: ['kumo.tetsuji', 'parle'] }, [['kumo.tetsuji', 'Vous leur avez tout raconté, et ils ont applaudi. Debout. Article sept.', doute], ['hero', 'Vous avez dormi ?'], ['kumo.tetsuji', 'Neuf heures. Je ne vous dis pas merci. L’article est très long, et il faut un témoin.', ruse]]],
    [{ is: ['kumo.tetsuji', 'promis'] }, [['kumo.tetsuji', 'Vous n’avez rien dit. Moi non plus. À deux, ça fait un bruit épouvantable.', peur]]],
    [{ rank: 2 }, [['kumo.tetsuji', 'Votre insigne vous dispense des articles vingt à trente.'], ['hero', 'Ils disent quoi ?'], ['kumo.tetsuji', 'Qu’il faut un insigne.', ruse]]],
  ]),
  ...rue('kumo.rue.tetsuji.fini', 'kumo.tetsuji', [
    [['kumo.tetsuji', 'Article premier, nouvelle version : il y a un deuxième. Voté à main levée. Trois personnes ont levé les deux.', joie]],
    [['kumo.tetsuji', 'J’organise des combats honnêtes. Personne ne sait qui va gagner. C’est insupportable.', peur], ['hero', 'Et les gens ?'], ['kumo.tetsuji', 'Ils adorent. J’ai dû leur vendre les escaliers.', joie]],
  ]),

  ...rue('kumo.rue.rino.auberge', 'rino', [
    [
      ['rino', 'Vingt-deux entorses depuis hier. Tout est en escalier, et ils montent en parlant.', epuise],
      ['hero', 'Tu vas soigner toute la ville ?'],
      ['rino', 'Je pensais plutôt lui retirer des marches.', ruse],
    ],
    [
      ['rino', 'Regarde leurs mains. Presque tous la même brûlure, en travers de la paume. De la corde.', doute],
      ['rino', 'Je leur demande de quand ça date. Ils me parlent de la météo, et ils ferment le poing.', doute],
    ],
  ], [
    [{ done: 'kumo.gauche' }, [['rino', 'Il y avait une tuile dans ta capuche. Une tuile entière.', colere], ['rino', 'Je ne veux rien savoir. C’était bien ?', joie]]],
    [{ done: 'kumo.nacelle' }, [['rino', 'La brûlure des paumes. J’ai compris.', peine], ['hero', 'Ils tenaient la corde.'], ['rino', 'Tous. Le boulanger, la dame du guichet, le monsieur qui m’a demandé une crème. Je lui ai vendu une crème.', colere]]],
  ]),
  ...rue('kumo.rue.rino.fini', 'rino', [
    [
      ['rino', 'Ce matin, on m’a demandé d’écouter des poitrines. Douze, à la file.'],
      ['hero', 'C’est grave ?'],
      ['rino', 'Ils pleurent, donc ils respirent jusqu’au fond. Ils n’avaient plus l’habitude. Je leur ai dit de s’asseoir.', peine],
    ],
    [
      ['rino', 'Un monsieur m’a montré sa toux. Il voulait un rang.', doute],
      ['hero', 'Tu lui as donné quoi ?'],
      ['rino', 'Deuxième. Il m’a baisé les mains, et il a toussé dessus.', joie],
    ],
    [
      ['rino', 'Sena m’a laissé écouter ses poumons. Elle comptait à voix haute, pour m’aider.'],
      ['rino', 'Elle avait raison, au souffle près. C’est vexant. Je lui ai demandé si elle cherchait du travail.', joie],
    ],
  ]),
}
