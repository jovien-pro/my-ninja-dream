// Lot K-B. De la corde coupée à la cloche qui se tait.
const lieu = (ward, ahead, side, name, more) => ({ site: 'kumo', ward, ahead, side, name, ...more })
const joie = { mood: 'joie' }, peine = { mood: 'peine' }, doute = { mood: 'doute' }, peur = { mood: 'peur' }, ruse = { mood: 'ruse' }, colere = { mood: 'colère' }, epuise = { mood: 'épuisé' }
const pres = (mood) => ({ mood, shot: 'close' })
const loin = (mood) => ({ mood, shot: 'wide' })
const est = (fait, valeur) => ({ is: ['kumo.' + fait, valeur] })
const si = (condition, more) => ({ ...more, if: condition })
const medaille = (quete, n) => ({ is: ['epreuve.kumo.' + quete, n] })
const avant = est('choix', 'avant'), apres = est('choix', 'apres')
const voile = { flag: 'kiri.voile' }

export const talks = {
  // ---------------------------------------------------------------- Trente et un anneaux
  'kumo.yasuke.poincon': { who: 'kumo.yasuke', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.yasuke', 'Passe à droite. Là, tu marches sur la sixième.'],
        ['hero', 'La sixième quoi ?'],
        ['kumo.yasuke', 'Boucle. Il y en a trente et une. C’est une seule corde.'],
        ['hero', 'Elle va d’un mur à l’autre.'],
        ['kumo.yasuke', 'Au printemps, je défais. Je balaie. L’hiver d’après, c’est revenu.', doute],
        ['hero', 'À quoi sert-elle ?'],
        ['kumo.yasuke', 'Ce matin, c’était le jour de défaire. J’ai pris le poinçon.'],
        ['hero', 'Et alors ?'],
        ['kumo.yasuke', 'Mes doigts se sont fermés dessus. Ils ne veulent plus lâcher.', pres('doute')],
        ['hero', 'Vous avez dormi avec le poinçon ?'],
        ['kumo.yasuke', 'Non. J’ai pas dormi.'],
        ['kumo.yasuke', 'Elle sert à rien, la corde. Tu demandais.'],
      ],
      pick: [
        { text: '[Suivre la corde du doigt, boucle après boucle]', to: 'laine', do: { set: ['kumo.boucle', 'laine'] } },
        { text: 'Qui attache-t-on, là-dedans ?', to: 'qui', do: { set: ['kumo.boucle', 'personne'] } },
      ],
    },
    laine: {
      say: [
        ['hero', 'Elles n’ont pas la même taille. Et la onzième est doublée de laine.'],
        ['kumo.yasuke', 'Elle est frileuse.'],
        ['hero', 'La corde ?'],
        ['kumo.yasuke', 'Oui. La corde.', doute],
        ['kumo.yasuke', 'C’est de la bonne laine. Une écharpe. Petite, bleue. Je sais pas ce qu’elle faisait dans mon armoire.', peine],
      ],
      to: 'demande',
    },
    qui: {
      say: [
        ['kumo.yasuke', 'Personne. Je les fais au jugé.'],
        ['hero', 'Il y en a une large, une étroite, et une pour quelqu’un qui a du ventre.'],
        ['kumo.yasuke', 'C’est au jugé.'],
        ['hero', 'Vous jugez qui ?'],
        ['kumo.yasuke', 'Lâche ce bout. Je sais pas ce qu’il y a derrière.', peur],
      ],
      to: 'demande',
    },
    demande: {
      say: [
        ['kumo.yasuke', 'Omatsu a trente et une chemises, chez elle. Elle les relave tous les printemps. Personne ne les porte. Elle en rit très fort.'],
        ['hero', 'Autant que vos boucles.'],
        ['kumo.yasuke', 'Demande-lui pourquoi. Moi, j’ose pas. Je reste devant, et elle essore.', doute],
      ],
      pick: [
        { text: 'Je vais aller les compter.', to: 'oui', do: { start: 'kumo.cordee' } },
        { text: 'Je repasserai avant la fin du printemps.', to: 'non' },
      ],
    },
    oui: { say: [['kumo.yasuke', 'Je serais bien venu. Mais avec le poinçon. Dans les escaliers, on me regarde la main.']] },
    non: { say: [['kumo.yasuke', 'Elle va pas s’envoler. C’est une corde.']] },
  } },
  'kumo.omatsu.chemises': { who: 'kumo.omatsu', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.omatsu', 'Toi, tu dors dans ta tunique. Et la tache, là, c’est de la soupe troisième. Elle colle plus que la première.', ruse],
        ['hero', 'Je viens pour les trente et une chemises.'],
        ['kumo.omatsu', 'Ah ! Ma corde à fantômes. Tous les printemps, la rue s’en moque. C’est moi qui ai commencé : on rit mieux quand on est devant.', joie],
        ['hero', 'À qui sont-elles ?'],
        ['kumo.omatsu', 'À des porteurs. L’épaule gauche râpée par la sangle, le dos cuit. Le linge avoue tout au premier rinçage. Tout, sauf les noms.'],
        ['hero', 'Il y a un nœud cousu sous chaque col.'],
        ['kumo.omatsu', 'Une coquetterie de porteur. Viens plutôt voir ma préférée. Là, au coude.', ruse],
      ],
      to: 'coude',
    },
    coude: {
      say: [
        ['kumo.omatsu', 'Reprisée à la ficelle. À la ficelle ! Faut-il aimer quelqu’un, et ne pas savoir coudre.', joie],
        ['hero', 'C’est une épissure.'],
        ['kumo.omatsu', 'Une quoi ?'],
        ['hero', 'Un travail de cordier.'],
        ['kumo.omatsu', 'Il n’y a qu’un cordier, ici.', doute],
        ['kumo.omatsu', 'Il est passé, un printemps, pour ses torchons. Il a vu la corde. Il n’a pas ri. Il m’a demandé si l’eau était assez chaude.', pres('peine')],
      ],
      pick: [
        { text: '[Décrocher les chemises et les plier avec elle]', to: 'pliees', do: { set: ['kumo.chemises', 'pliees'] } },
        { text: 'Laissez-les encore un peu au vent.', to: 'dehors', do: { set: ['kumo.chemises', 'dehors'] } },
      ],
    },
    pliees: {
      say: [
        ['kumo.omatsu', 'Pas comme ça ! Les manches dedans. On dirait que tu arrêtes quelqu’un.', ruse],
        ['hero', 'Elles sont tièdes.'],
        ['kumo.omatsu', 'C’est le soleil.', doute],
        ['kumo.omatsu', 'Une pile par chemise. On pourrait les rendre demain matin, si on savait à quelle porte.', peine],
      ],
      to: 'fin',
    },
    dehors: {
      say: [
        ['kumo.omatsu', 'Quand ça souffle du col, elles se gonflent. Des torses, partout. Je leur dis bonjour le matin, pour rire.'],
        ['hero', 'Elles répondent ?'],
        ['kumo.omatsu', 'Une fois. C’était Gin, derrière, qui cherchait une chèvre. J’ai pleuré jusqu’à midi. Il a cru que c’était pour la chèvre.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kumo.omatsu', 'Emmène-le voir le col, ton cordier. Moi, quand j’étends, je tourne le dos à ce côté-là. J’ai toujours dit que c’était à cause de la poussière.', doute],
        ['kumo.omatsu', 'Et laisse-moi cette tunique. Maintenant que je l’ai vue, je ne dormirai plus.', ruse],
      ],
    },
  } },
  'kumo.gin.troupeau': { who: 'kumo.gin', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.gin', 'Trois, demande ce qu’on nous veut.'],
        ['hero', 'Bonjour, Gin.'],
        ['kumo.gin', 'Trois dit bonjour. Quatre ne dit rien, Quatre mange ta sacoche. Quatre, on n’avale pas le courrier.', ruse],
        ['hero', 'Il paraît que le soir, elles s’arrêtent toutes au même endroit.'],
        ['kumo.gin', 'Qui a raconté ça, Une ? C’est toi ? Elle jure que non.'],
        ['kumo.yasuke', 'Gin. On cherche le bord.'],
        ['kumo.gin', 'Vous avez entendu, les filles ? Yasuke a fait une phrase.', joie],
        ['kumo.gin', 'Trois, explique-leur. Chaque soir, vous montez au même caillou. Pas un brin d’herbe. Vous vous mettez en rang, et vous regardez en bas.', doute],
        ['hero', 'Et vous, Gin, vous voyez quoi ?'],
        ['kumo.gin', 'Des derrières de chèvres. Je ne vais pas plus loin. Hein, Trois, qu’on ne va pas plus loin.', peur],
        ['kumo.yasuke', 'Les nuits d’orage, tu laisses la barrière ouverte. Je la vois d’en bas.'],
        ['kumo.gin', 'Trois, pourquoi on laisse la barrière ouverte, les nuits d’orage ? Elle dit que c’est pour aérer. Et tout ce lait sur le feu, c’est pour elle. L’orage lui donne très soif.', si({ not: { done: 'kumo.chevre' } }, doute)],
        ['kumo.gin', 'Le courrier est au courant. Pour la barrière, pour le lait. C’est Deux qui a tout raconté. Deux, tu parles trop.', si({ done: 'kumo.chevre' }, peine)],
        ['kumo.gin', 'Pour les rappeler, il faut trois notes. La dernière monte. Ce n’est pas moi qui leur ai appris.', pres('doute')],
      ],
      pick: [
        { text: '[Siffler les trois notes]', to: 'siffle', do: { set: ['kumo.notes', 'siffle'] } },
        { text: 'Ouvrez l’enclos. On marche derrière elles.', to: 'suivi', do: { set: ['kumo.notes', 'suivi'] } },
      ],
    },
    siffle: {
      say: [
        ['kumo.gin', 'En rang. Toutes. Même Quatre.', peur],
        ['kumo.yasuke', 'Ne recommence pas. J’ai ouvert la bouche pour répondre.', peur],
        ['kumo.gin', 'Trois, ouvre-leur la barrière. Et qu’ils emmènent leurs phrases avec eux.', doute],
      ],
    },
    suivi: {
      say: [
        ['kumo.gin', 'Elles vont vite et elles ne préviennent pas. Si tu tombes, crie. Si Quatre tombe, crie plus fort.', ruse],
        ['kumo.gin', 'Ce soir, je les rappellerai comme d’habitude. Avec les trois notes.', doute],
        ['kumo.yasuke', 'Je marcherai derrière les chèvres. C’est bien, derrière les chèvres.', peur],
      ],
    },
  } },
  'kumo.yasuke.coupe': { who: 'kumo.yasuke', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.yasuke', 'Attends avant de parler. Laisse-moi le tenir.'],
        ['kumo.yasuke', 'Quatre torons. Et au cœur, un fil bleu. J’en mets un dans toutes les miennes. Il faut couper la corde pour le voir, alors je ne l’ai jamais dit à personne.', doute],
        ['hero', 'On le voit.'],
        ['kumo.yasuke', 'Oui.', peur],
        ['kumo.yasuke', 'Elle a lâché, alors. Ma corde a lâché, et il y avait du monde au bout.', peine],
        ['hero', 'Regardez la coupe.'],
        ['kumo.yasuke', 'Une corde qui casse fait une barbe. Des brins partout, longs, sales. Elle se bat jusqu’au dernier.'],
        ['kumo.yasuke', 'Celle-là est rasée.', doute],
        ['hero', 'Elle n’a pas cassé.'],
        ['kumo.yasuke', 'Alors elle tenait. Deux charges sur un seul clou, et elle tenait ! Quatre torons ! Ma corde !', joie],
        ['kumo.yasuke', 'Pourquoi je suis content, moi ? Il y avait du monde au bout.', pres('peine')],
      ],
      to: 'lame',
    },
    lame: {
      say: [
        ['hero', 'Quelle lame fait une coupe pareille ?'],
        ['kumo.yasuke', 'Un seul geste, en biais, sans scier. Le couteau de la cheffe des cordages. Il n’y en a qu’un par ville.'],
        ['hero', 'Et la cheffe, c’était qui ?'],
        ['kumo.yasuke', 'Fumie. Avant le bureau. Un printemps, elle me l’a posé dans la main. « Il a été décidé qu’il serait mieux chez toi. »'],
        ['hero', 'Comme ça ?'],
        ['kumo.yasuke', 'Comme ça. Elle avait l’autre main derrière le dos. J’ai cru qu’elle cachait des fleurs.', doute],
        ['kumo.yasuke', 'Il coupe bien. Tous les matins, je coupe mon pain avec.', peine],
      ],
      pick: [
        { text: 'Rendez-le-lui.', to: 'rendu', do: { set: ['kumo.couteau', 'rendu'] } },
        { text: 'Gardez-le. Il parlera mieux que nous.', to: 'garde', do: { set: ['kumo.couteau', 'garde'] } },
      ],
    },
    rendu: { say: [['kumo.yasuke', 'Je le laverai d’abord. On ne rend pas un couteau avec des miettes.', peine]], to: 'fin' },
    garde: { say: [['kumo.yasuke', 'Dans le tiroir, alors. Fermé. Ce soir, je déchire mon pain à la main.', colere]], to: 'fin' },
    fin: {
      say: [
        ['kumo.yasuke', 'Trente et une encoches, sur la rambarde. J’aurais préféré que tu saches pas compter.', peine],
        ['kumo.yasuke', 'Je rentre. Donne-moi un peu d’avance. Je marche mal quand on me regarde.', epuise],
      ],
    },
  } },
  'kumo.yasuke.mains': { who: 'kumo.yasuke', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.yasuke', 'Reste sur le seuil. Elles travaillent.'],
        ['hero', 'Qui ça ?'],
        ['kumo.yasuke', 'Mes mains. Le poinçon est tombé tout seul, et elles ont pris le bout de la corde. Moi, je regarde.', doute],
        ['hero', 'C’est votre nœud ?'],
        ['kumo.yasuke', 'C’est celui de ma famille. Je suis tout seul, dans ma famille.'],
        ['hero', 'Alors c’est le vôtre.'],
        ['kumo.yasuke', 'Le mien est carré. Il tient et il est laid. Celui-là est plus petit, et il finit par un tour de trop, pour faire joli.', doute],
        ['kumo.yasuke', 'Ce tour-là, je viens de le serrer avec les dents. Je ne serre jamais avec les dents. Elles savaient où mordre.', pres('peur')],
        ['hero', 'Vous avez les paumes rouges.'],
        ['kumo.yasuke', 'Ça brûle. Comme quand on retient une corde, et qu’elle file quand même.', peine],
      ],
      pick: [
        { text: '[Prendre l’autre bout et tenir bon]', to: 'tenu', do: { set: ['kumo.noeud', 'tenu'] } },
        { text: '[Ne rien dire, et le laisser finir]', to: 'laisse', do: { set: ['kumo.noeud', 'laisse'] } },
      ],
    },
    tenu: { say: [['kumo.yasuke', 'Voilà. Comme ça. Tire quand je tire.', peine]], to: 'fin' },
    laisse: { say: [['kumo.yasuke', 'Merci. Les gens me disent que ça va passer. Je leur demande quoi.', peine]], to: 'fin' },
    fin: {
      say: [
        ['kumo.yasuke', 'Emporte-la. Toute la corde. Cette année, je ne défais pas. Et si elle reste ici, j’essaierai encore demain.'],
        ['hero', 'Elle est longue ?'],
        ['kumo.yasuke', 'Trente et une personnes.', pres('calme')],
        ['kumo.yasuke', 'Mètres. Je voulais dire mètres.', loin('doute')],
      ],
      do: [{ give: 'kumo-corde' }, { bond: ['kumo.yasuke', 1] }],
    },
  } },

  // ---------------------------------------------------------------- La nacelle
  'kumo.sena.ruban': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [
        ['sena', 'Assieds-toi à gauche. À droite, il y a le clou.'],
        ['sena', 'Et tu as un fil jaune qui sort du sac.', doute],
        ['hero', 'Je l’ai trouvé au col. Dans la poulie d’une nacelle.'],
        ['sena', 'Montre.'],
        ['sena', 'Il y a des dents dessus.', doute],
        ['hero', 'Des petites.'],
        ['sena', 'Les miennes. À six ans, je mâchais tout. Les rubans. Les crayons. Un décret.', ruse],
        ['sena', 'J’ai l’autre dans une boîte. Ma mère dit qu’il a été décidé que je n’aimais plus le jaune.', peine],
      ],
      to: 'tiroir',
    },
    tiroir: {
      say: [
        ['hero', 'Tu te souviens d’une nacelle ?'],
        ['sena', 'D’une couverture qui gratte. Et de chanter. Après, on m’a dit : hiver froid, poumons fragiles.'],
        ['sena', 'Moi, dans un panier, au-dessus du vide. On aurait pu m’en parler. À table, ou…', colere],
        ['hero', 'Respire.'],
        ['sena', 'Tiroir du bas. Ma chambre est dessous. Elle l’ouvre la nuit, je l’entends grincer. Elle ne sort aucun papier. Elle l’ouvre, c’est tout.', pres('doute')],
        ['hero', 'On y va ensemble ?'],
        ['sena', 'Je siffle en montant. On m’entendrait avant de me voir. Quatorze marches, trois gardes, j’ai compté.'],
      ],
      pick: [
        { text: 'Je te dirai tout ce que je trouve.', to: 'tout', do: [{ set: ['kumo.promesse', 'tout'] }, { start: 'kumo.nacelle' }] },
        { text: 'Je te dirai ce que tu as besoin de savoir.', to: 'tri', do: [{ set: ['kumo.promesse', 'tri'] }, { start: 'kumo.nacelle' }] },
        { text: 'Laisse-moi y réfléchir.', to: 'non' },
      ],
    },
    tout: { say: [['sena', 'Tout. Même ce qui est écrit petit.']], to: 'fin' },
    tri: { say: [['sena', 'Ça, c’est une phrase de ma mère.', colere]], to: 'fin' },
    fin: {
      say: [
        ['sena', 'Vas-y de nuit. Les gardes surveillent la porte, jamais le toit.'],
        ['sena', 'Le ruban, je le garde. J’ai l’autre, il s’ennuie.', peine],
        ['sena', 'Et après, fais comme pour les reçus. Pose tout sur mes genoux. Je lirai.', si(est('annonce', 'carton'))],
        ['sena', 'Et après, fais comme pour les reçus. Dis-le en entier. Sans me demander si je suis bien assise.', si(est('annonce', 'dit'))],
        ['sena', 'S’il n’y a rien dans ce tiroir, dis-le gentiment.', peur],
      ],
      do: { take: 'kumo-ruban' },
    },
    non: { say: [['sena', 'Réfléchis. Je ne bouge pas.']] },
  } },
  // Elle ne nie rien. Elle n'arrive pas à finir une phrase.
  'kumo.masae.dossier': { who: 'kumo.masae', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.masae', 'Soulevez en fermant. Le tiroir du bas accroche.'],
        ['hero', 'Vous n’appelez pas les gardes ?'],
        ['kumo.masae', 'Il faudrait un rapport. Et dans le rapport, il faudrait écrire ce que vous tenez à la main.'],
        ['kumo.masae', 'Mes gardes cherchent une mallette du côté de l’arène. Vous, vous êtes là depuis un quart d’heure. J’étais assise dans l’escalier.', si(medaille('nacelle', 3))],
        ['kumo.masae', 'J’ai entendu ma mallette. Toute la montagne a entendu ma mallette. J’ai envoyé les gardes voir plus loin.', si(medaille('nacelle', 1))],
        ['hero', 'Trente et un blancs. Et un dernier, tout en bas.'],
        ['kumo.masae', 'Le papier oublie aussi. J’ai essayé quatre encres.'],
        ['kumo.masae', 'J’ai trouvé mon couteau sur le perron. Lavé, dans un torchon. Avec une brioche.', si(est('couteau', 'rendu'), peine)],
        ['hero', 'Yasuke coupe son pain avec votre couteau.', si(est('couteau', 'garde'))],
        ['kumo.masae', 'Je sais. Je passe devant son hangar, à l’heure du goûter.', si(est('couteau', 'garde'), peine)],
        ['kumo.masae', 'Asseyez-vous. Pas cette chaise. C’est celle de ma fille.'],
      ],
      to: 'col',
    },
    col: {
      say: [
        ['kumo.masae', 'Il y avait une retraite. Un col, et de la tempête. On descendait les enfants dans une nacelle. Onze. Les porteurs descendaient à côté, sur leur corde.'],
        ['kumo.masae', 'Trente et un. En haut, toute la ville retenait. On a retenu jusqu’à la peau.', peine],
        ['hero', 'Deux charges sur le même piton.'],
        ['kumo.masae', 'Les autres avaient sauté. Un piton qui plie, ça chante. Assez joliment. J’étais cheffe des cordages, j’ai su à la note.', peur],
        ['kumo.masae', 'Il restait dix secondes. J’en ai passé neuf à chercher autre chose.', pres('peine')],
        ['hero', 'Et votre fille était dans la nacelle.'],
        ['kumo.masae', 'Elle chantait, elle aussi. Pour les petits. Très faux.', peine],
        ['kumo.masae', 'Il a été décidé de couper la corde.'],
        ['sena', 'Par qui ?', pres('calme')],
      ],
    },
  } },
  // On se retourne : elle est là.
  'kumo.sena.escalier': { who: 'sena', start: 'porte', nodes: {
    porte: {
      say: [
        ['kumo.masae', 'Sena. Il y a quatorze marches.', peur],
        ['sena', 'Je les ai montées. Il me reste de l’air pour une phrase. Je l’ai choisie courte. Par qui ?', pres('colère')],
        ['kumo.masae', 'Le piton cédait. Les circonstances imposaient que…', doute],
        ['sena', 'Elles ont un prénom, les circonstances ?', colere],
        ['kumo.masae', 'Vous. Vous qui ouvrez les tiroirs. Onze enfants, trente et un porteurs, dix secondes. Dites-lui, vous, ce qu’on fait.', peur],
      ],
      pick: [
        { text: 'La même chose que vous. Et je l’aurais dit.', to: 'dire', do: { set: ['kumo.dilemme', 'dire'] } },
        { text: 'Je ne sais pas.', to: 'ignore', do: { set: ['kumo.dilemme', 'ignore'] } },
      ],
    },
    dire: { say: [['kumo.masae', 'Dit. À trente et une portes.', peine], ['kumo.masae', 'J’y suis allée, figurez-vous.']], to: 'bois' },
    ignore: { say: [['kumo.masae', 'Merci. Moi, j’ai su, à la dixième seconde.', peine]], to: 'bois' },
    bois: {
      say: [
        ['kumo.masae', 'Le lendemain, je suis allée à la première porte. Une dame a ouvert, un bébé sur le bras. Je lui ai demandé si elle avait assez de bois pour l’hiver.'],
        ['sena', 'Et à la deuxième ?', peine],
        ['kumo.masae', 'Il n’y a pas eu de deuxième.', pres('peine')],
        ['sena', 'Tu m’as dit que c’était l’hiver.', colere],
        ['kumo.masae', 'C’était aussi l’hiver.', peine],
        ['sena', 'Par qui, maman ?', peine],
        ['kumo.masae', 'Il a été…', peur],
        ['sena', 'Je descends.', loin('colère')],
      ],
    },
  } },
  // Restée seule avec le héros, elle écoute l'escalier. Le reste sort sans qu'elle y pense.
  'kumo.masae.marches': { who: 'kumo.masae', start: 'marches', nodes: {
    marches: {
      say: [
        ['kumo.masae', 'Quatorze. Treize. Elle en saute.', peur],
        ['hero', 'Le dernier blanc, tout en bas. C’est la gagnante de la finale ?'],
        ['kumo.masae', 'La petite sœur de Tsubame. Elle est descendue chercher la cordée. Deux jours. Elle a remonté les anneaux, et elle avait vu le bout de la corde.'],
        ['kumo.masae', 'Elle a gagné la finale, elle est montée sur la marche, et elle a dit un nom. Un autre. Un troisième. Au quatrième, il a tonné.', peine],
        ['kumo.masae', 'Sept. Elle s’arrête.', pres('peur')],
        ['hero', 'Elle souffle.'],
        ['kumo.masae', 'Ce soir-là, une femme m’attendait ici. Très douce, les mains brûlées. Elle m’a proposé que plus personne n’ait mal.'],
        ['kumo.masae', 'Ikue Tamori, fondeuse. Elle a recopié chaque nom dans un carnet, en s’appliquant, avant de tout emporter.', si({ not: { bells: 1 } })],
        ['hero', 'Ikue Tamori. Et son carnet.', si({ bells: 1 })],
        ['kumo.masae', 'Vous la connaissez. Je lui avais demandé s’il y aurait d’autres villes. Elle a dit oui. J’ai fait comme si je n’avais rien demandé.', si({ bells: 1 }, peur)],
        ['kumo.masae', 'Moi, j’ai mis de la cire dans mes oreilles. Quelqu’un devait savoir pourquoi on ne regarde plus vers le col.', peine],
        ['kumo.masae', 'Trois. Deux. La porte.', peine],
      ],
      to: 'cordelette',
    },
    cordelette: {
      say: [
        ['hero', 'Vous avez laissé tomber quelque chose.'],
        ['kumo.masae', 'Trente-deux nœuds. Un par personne. L’encre s’en allait, alors j’ai appris les nœuds. Je les roule quand j’ai une phrase à ne pas dire.', epuise],
      ],
      pick: [
        { text: '[Ramasser la cordelette et la lui tendre]', to: 'tendue', do: { set: ['kumo.cordelette', 'tendue'] } },
        { text: '[Ramasser la cordelette et la garder]', to: 'prise', do: { set: ['kumo.cordelette', 'prise'] } },
      ],
    },
    tendue: { say: [['kumo.masae', 'Non. Si je la reprends, je vais encore être très polie. Gardez-la.', peine]], to: 'fin' },
    prise: { say: [['kumo.masae', 'Je pourrais réveiller les gardes. J’ai la bouche ouverte pour le faire. Vous voyez, il n’en sort rien.', peine]], to: 'fin' },
    fin: {
      say: [
        ['kumo.masae', 'Et rattrapez ma fille. Elle court. Elle ne sait pas courir. Je le lui ai interdit.', peur],
      ],
      do: { give: 'kumo-cordelette' },
    },
  } },
  'kumo.sena.souffle': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [
        ['sena', 'Une journée entière. Sur ce banc-là. Personne n’avait tenu.', epuise],
        ['hero', 'Il est mauvais ?'],
        ['sena', 'Dernier. Je l’ai toujours mal noté. Je ne savais pas pourquoi. Regarde ce qu’il a en face.'],
        ['hero', 'Le col.'],
        ['sena', 'Trente et un divisé par onze.'],
        ['hero', 'Sena.'],
        ['sena', 'Deux virgule huit. J’ai vérifié trois fois. Je vaux deux personnes virgule huit.', pres('peine')],
      ],
      pick: [
        { text: 'Tu as bien une tête de virgule huit.', to: 'rire', do: { set: ['kumo.calcul', 'rire'] } },
        { text: 'Personne ne t’a mise sur une balance.', to: 'balance', do: { set: ['kumo.calcul', 'balance'] } },
      ],
    },
    rire: { say: [['sena', 'Ne me fais pas rire. Ça coûte de…', joie], ['sena', 'Virgule huit. C’est mon meilleur côté.', epuise]], to: 'souffle' },
    balance: { say: [['sena', 'Si. Ma mère. Pendant dix secondes.', peine], ['hero', 'Elle n’a pas pesé. Elle a eu peur.'], ['sena', 'J’aurais préféré qu’elle pèse.', doute]], to: 'souffle' },
    souffle: {
      say: [
        ['sena', 'Je respire à la place de trente et une personnes. Et tu entends comme je…', epuise],
        ['hero', 'Ne parle pas.'],
        ['sena', 'Comme je le fais mal.', peine],
        ['hero', 'Prends ton temps. On n’attend personne.'],
        ['sena', 'Tu avais promis tout. Tu n’as même pas eu à le faire. On entend très bien, de l’escalier. Il manque juste les visages.', si(est('promesse', 'tout'))],
        ['sena', 'Tu voulais trier. Alors je suis montée. Tu aurais gardé pour toi la dame, le bébé et le bois.', si(est('promesse', 'tri'), colere)],
        ['hero', 'Peut-être bien.', si(est('promesse', 'tri'), peine)],
        ['hero', 'Tu rentres, ce soir ?'],
        ['sena', 'Elle aura laissé la lampe. Et de la soupe, avec un couvercle dessus. Je n’arrive pas à me fâcher contre un couvercle.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['sena', 'Montre la cordelette. Elle la roulait quand je toussais. Je croyais qu’elle s’ennuyait.', doute],
        ['hero', 'Je ne sais pas lire les nœuds.'],
        ['sena', 'Yasuke, si. Va le voir. Moi, je reste encore un peu.'],
        ['hero', 'Sur le dernier banc ?'],
        ['sena', 'Il est bien, en fait. Il n’y est pour rien. Je le remonte de deux places.', peine],
      ],
      do: { bond: ['sena', 2] },
    },
  } },

  // ---------------------------------------------------------------- Deux bols
  'kumo.tetsuji.diner': { who: 'kumo.tetsuji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.tetsuji', 'Article 61. La veille du combat, la championne nourrit son adversaire.'],
        ['hero', 'C’est une plaisanterie ?'],
        ['kumo.tetsuji', 'Alinéa deux : l’adversaire apporte la soupe. Alinéa trois : pas de poison. Il a fallu préciser.', peur],
        ['hero', 'On ne m’en avait rien dit.'],
        ['kumo.tetsuji', 'C’est que personne n’est jamais arrivé jusqu’à la veille en état d’avaler quelque chose.', peur],
        ['kumo.tetsuji', 'Depuis votre annonce, on me demande s’il y aura une matinée. Ils ont adoré la liste.', si(est('tetsuji', 'parle'), epuise)],
        ['kumo.tetsuji', 'Vous n’avez rien dit. J’ai cherché un formulaire de gratitude, il n’y en a pas. J’en ai rédigé un. Il est anonyme, par prudence.', si(est('tetsuji', 'promis'), joie)],
        ['kumo.tetsuji', 'J’attendais un ordre de l’intendance. Un report. Une fièvre. J’ai ouvert la boîte six fois. Rien.', doute],
        ['hero', 'C’est plutôt bon signe.'],
        ['kumo.tetsuji', 'C’est un signe ! Je ne supporte pas les signes ! Je supporte les formulaires !', peur],
        ['hero', 'Et la championne, elle en dit quoi ?'],
      ],
      to: 'bols',
    },
    bols: {
      say: [
        ['kumo.tetsuji', 'Elle m’a demandé combien de bols il fallait sortir. J’ai répondu : deux.'],
        ['kumo.tetsuji', 'Elle a dit : « Et la visite, elle mange dans quoi ? »', pres('peur')],
        ['hero', 'Donc trois.'],
        ['kumo.tetsuji', 'Elle a dit : « Donc trois. » Comme si c’était moi qui comptais mal.', doute],
      ],
      pick: [
        { text: 'J’apporterai la soupe.', to: 'oui', do: { start: 'kumo.diner' } },
        { text: 'Prévenez-la que je prendrai mon temps.', to: 'non' },
      ],
    },
    oui: { say: [['kumo.tetsuji', 'Et si elle vous parle des autres adversaires, de leur santé, parlez du temps. Il va pleuvoir. C’est vrai, en plus. J’ai vérifié.', peur]] },
    non: { say: [['kumo.tetsuji', 'Elle a déjà mis l’eau à chauffer. Je ne dis pas ça pour vous presser. Si. Article 62 : je vous presse.', peur]] },
  } },
  'kumo.yasuke.cordelette': { who: 'kumo.yasuke', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.yasuke', 'Éteins la lampe. Les nœuds, ça se lit mieux dans le noir. Les yeux, ça devine.'],
        ['kumo.yasuke', 'Tiens le bout, comme l’autre fois. J’ai enlevé le clou.', si(est('noeud', 'tenu'))],
        ['kumo.yasuke', 'Assieds-toi. Tu sais te taire, toi. Kiku, elle tient quatre nœuds.', si(est('noeud', 'laisse'), ruse)],
        ['hero', 'C’est Fumie qui l’a faite.'],
        ['kumo.yasuke', 'Je sais. C’est la même main partout. Un tour pour la famille, un tour pour la personne. Elle a triché sur rien. J’aurais aimé que ce soit mal fait.', colere],
        ['kumo.yasuke', 'Elle m’a renvoyé la moitié de la brioche. Je ne sais pas ce que ça veut dire. Je l’ai mangée.', si(est('couteau', 'rendu'), doute)],
        ['kumo.yasuke', 'Le couteau n’a pas bougé du tiroir. Mon pain, on dirait qu’un chien l’a ouvert.', si(est('couteau', 'garde'))],
        ['hero', 'Vous pouvez les lire ?'],
        ['kumo.yasuke', 'Toraji. Il tire trop à droite. Yohei, un radin, il économise la ficelle. Les deux Moku, le même nœud, un à l’endroit, un à l’envers. Ils ont dû se disputer.', doute],
        ['hero', 'Vous les connaissiez ?'],
        ['kumo.yasuke', 'Non. Je lis. Le onzième, c’est le nœud de chez moi. En petit. Il finit par un tour de trop, pour faire…'],
        ['kumo.yasuke', 'Hama.', pres('peine')],
      ],
      to: 'hama',
    },
    hama: {
      say: [
        ['hero', 'Pourquoi vous chuchotez ?'],
        ['kumo.yasuke', 'Je ne chuchote pas.'],
        ['kumo.yasuke', 'Pourquoi je chuchote ?', peur],
        ['hero', 'La onzième boucle, c’est celle qui a de la laine.', si(est('boucle', 'laine'))],
        ['kumo.yasuke', 'L’écharpe bleue. Elle m’arrive à peine au menton, cette écharpe.', si(est('boucle', 'laine'), peine)],
        ['kumo.yasuke', 'Ma onzième boucle, je la double de laine. Je te l’avais pas montrée. On met pas de laine à une corde. On aurait l’air de quoi.', si(est('boucle', 'personne'), peine)],
      ],
      pick: [
        { text: 'Je crois que c’était votre femme.', to: 'dit', do: { set: ['kumo.hama', 'dit'] } },
        { text: 'Il en reste vingt et un. Continuez.', to: 'tu', do: { set: ['kumo.hama', 'tu'] } },
      ],
    },
    dit: {
      say: [
        ['kumo.yasuke', 'Je n’ai pas de femme. J’ai un grand lit parce que je suis grand.', doute],
        ['kumo.yasuke', 'Et deux paires de gants. Les petits, c’est pour quand il fait moins froid.', peur],
        ['kumo.yasuke', 'Tu vois. Tu le dis, je tire dessus, et rien ne vient. L’autre bout n’est attaché nulle part.', pres('peine')],
      ],
      to: 'dernier',
    },
    tu: { say: [['kumo.yasuke', 'Oui. Continuons. Si je m’arrête à celui-là, je ne finis pas.', peine]], to: 'dernier' },
    dernier: {
      say: [
        ['kumo.yasuke', 'Le dernier est à l’écart. Celui-là, tu me l’as déjà mis dans les doigts. Il était dans la doublure du gant.'],
        ['hero', 'Le nœud de Tsubame, à l’envers. Et son nom ?'],
        ['kumo.yasuke', 'Tsugumi. C’est écrit serré, avec de l’élan. Elle devait parler vite.', doute],
        ['hero', 'Au port de brume, il y a une gauchère en haut d’un mât. Elle siffle trois notes. Je ne peux rien jurer.', si(voile, doute)],
        ['kumo.yasuke', 'Alors jure rien. Garde-le au sec.', si(voile)],
        ['kumo.yasuke', 'Quelqu’un devrait le dire à la championne. Elle dîne seule, avec deux bols. Moi, je ne saurais pas par où commencer.', peine],
        ['hero', 'Moi non plus.'],
        ['kumo.yasuke', 'Commence par la soupe.', ruse],
      ],
    },
  } },
  'kumo.bunzo.miel': { who: 'kumo.bunzo', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.bunzo', 'La soupe du dîner ? Chez elle ? Ne cherche plus ! Miel, gingembre, une larme de caramel. Elle aura l’impression de boire un câlin.', joie],
        ['kumo.mume', 'Une tarte.'],
        ['kumo.bunzo', 'Qui a parlé ? J’ai entendu une marmite vide.', si({ not: { done: 'kumo.soupe' } }, colere)],
        ['kumo.bunzo', 'Tu entends ? On partage de nouveau une marmite, et elle mord dedans.', si({ done: 'kumo.soupe' }, joie)],
        ['kumo.mume', 'Os. Sel. Huit heures.'],
        ['hero', 'C’est votre recette ?'],
        ['kumo.mume', 'C’est tout.'],
        ['kumo.bunzo', 'C’est une soupe de veuf ! On la boit et on range sa maison !', colere],
        ['kumo.mume', 'On la boit.'],
        ['kumo.bunzo', 'Je le dis avec tendresse, hein. Depuis le concours, je crie tout avec tendresse.', si({ done: 'kumo.soupe' }, ruse)],
      ],
      pick: [
        { text: 'Celle au miel. Elle a l’air d’en avoir besoin.', to: 'miel', do: { set: ['kumo.marmite', 'bunzo'] } },
        { text: 'Celle aux os. Elle n’aime pas les discours.', to: 'os', do: { set: ['kumo.marmite', 'mume'] } },
      ],
    },
    miel: {
      say: [
        ['kumo.bunzo', 'Ha ! Tu as entendu, toi, là-bas ?', joie],
        ['kumo.mume', 'J’ai entendu.'],
        ['kumo.bunzo', 'Par contre, il me faudrait un os. Une soupe heureuse, sans os, ça ne tient pas debout.', doute],
        ['kumo.mume', 'Dans ton panier. Depuis ce matin.'],
        ['kumo.bunzo', 'Je ne dirai pas merci.', pres('peine')],
        ['kumo.mume', 'Non.'],
      ],
      to: 'fin',
    },
    os: {
      say: [
        ['kumo.bunzo', 'Tu me brises le bouillon.', peine],
        ['kumo.mume', 'La louche.'],
        ['hero', 'Quoi, la louche ?'],
        ['kumo.mume', 'Prends-la. C’est toi qui cuis.'],
        ['kumo.bunzo', 'Sa louche ? Elle prête sa louche ? Du temps où on travaillait ensemble, je remuais avec une cuillère à dessert !', si({ not: { done: 'kumo.soupe' } }, colere)],
        ['kumo.bunzo', 'Sa louche ? Elle la prête ? La mienne, elle l’a clouée au Tableau !', si({ done: 'kumo.soupe' }, colere)],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kumo.bunzo', 'Combien de bols ?'],
        ['hero', 'Trois.'],
        ['kumo.bunzo', 'Vous serez deux.', doute],
        ['kumo.mume', 'Trois, on t’a dit.'],
        ['kumo.bunzo', 'Bon. Celui du milieu, je le sale moins. Comme d’habitude.', pres('peine')],
        ['kumo.mume', 'Je sais. Remue.', pres('peine')],
      ],
    },
  } },
  'kumo.tsubame.seuil': { who: 'tsubame', start: 'a', nodes: {
    a: {
      say: [
        ['tsubame', 'L’heure exacte. On apprécie. Les chaussures à droite.'],
        ['hero', 'Et à gauche ?'],
        ['tsubame', 'À gauche, c’est pris.'],
        ['hero', 'Il n’y a rien, à gauche.'],
        ['tsubame', 'Non.', pres('doute')],
        ['tsubame', 'On a rangé, pour ta visite. On a plié, empilé, aligné. C’est impeccable. Et depuis, on se cogne partout.', peur],
        ['tsubame', 'Le deuxième peigne, on l’a mis dans le tiroir, avec le premier. On n’a pas pu fermer le tiroir. Il y avait la place.', doute],
        ['hero', 'Les choses étaient mieux avant ?'],
        ['tsubame', 'Elles étaient où elles ont envie d’être. Remets-les. Toi, tu regardes une chose avant de la poser. Nous, on ne regarde plus, on habite.'],
        ['tsubame', 'On attend dehors. S’il faut casser quelque chose, casse le vase. Il est affreux, et on n’a jamais réussi à le jeter.', ruse],
      ],
    },
  } },
  'kumo.tsubame.diner': { who: 'tsubame', start: 'a', nodes: {
    a: {
      say: [
        ['tsubame', 'On est entrée dans le noir, et on ne s’est cognée nulle part. On est ressortie, et on est rentrée encore une fois.', si(medaille('diner', 3), joie)],
        ['tsubame', 'Il y a un peigne dans la marmite. On ne critique pas. C’est peut-être là qu’il avait envie d’être.', si({ not: medaille('diner', 3) }, ruse)],
        ['tsubame', 'Assieds-toi. On souffle trois fois sur son bol. On ne parle pas avant la moitié. C’est la règle de la maison.', { assis: { hero: 'chaise', tsubame: 'chaise' } }],
        ['hero', 'Qui l’a faite ?'],
        ['tsubame', 'Quelqu’un qui parlait trop, sûrement.', doute],
        ['tsubame', 'On avait dit la moitié. Mange.'],
        ['tsubame', 'Du miel. C’est Bunzo. On se bat mal, après Bunzo.', si(est('marmite', 'bunzo'), ruse)],
        ['tsubame', 'Il n’y a pas un mot, dans cette soupe. C’est Mumé.', si(est('marmite', 'mume'), ruse)],
        ['tsubame', 'L’autre jour, tu as dit qu’on cherchait quelqu’un qui nous suive. On n’avait pas pensé jusqu’à la soupe.', si({ is: ['kumo.tsubame.cote', 'place'] }, doute)],
        ['tsubame', 'Tu as pris le tabouret de droite. On n’a rien eu à dire.', si({ is: ['kumo.tsubame.cote', 'droit'] }, joie)],
        ['tsubame', 'Ton sac est mal fermé. Il y a un gant qui dépasse. Un gauche. On ne demande rien.', si(est('gant', 'garde'), doute)],
        ['hero', 'Vous voulez le voir ?', si(est('gant', 'garde'))],
        ['tsubame', 'Non. Mange.', si(est('gant', 'garde'))],
        ['tsubame', 'On ne savait pas où ranger ton gant. On l’a mis devant le troisième bol. Là, il ne gêne pas.', si(est('gant', 'donne'), doute)],
        ['tsubame', 'L’autre soir, ça a répondu, du côté du temple. Trois notes. On a ouvert la porte et on a sorti un bol. Il n’y avait qu’une chèvre.', si(est('notes', 'siffle'), peine)],
        ['tsubame', 'L’autre soir, Gin a rappelé ses chèvres avec trois notes. On s’est levée. Elles aussi.', si(est('notes', 'suivi'), peine)],
      ],
      to: 'bols',
    },
    bols: {
      say: [
        ['hero', 'Trois bols.'],
        ['tsubame', 'Un pour toi. Un pour ici. Et celui du milieu.'],
        ['hero', 'Il est pour qui ?'],
        ['tsubame', 'Pour le milieu. Première, troisième, et entre les deux on laisse la place. C’est comme ça au Tableau.'],
        ['tsubame', 'Tu ne tousses pas. Tu ne boites pas. Les autres, la veille, on venait nous dire qu’ils avaient quelque chose. On mangeait leur part.', doute],
        ['hero', 'On annonce de la pluie.', si(est('tetsuji', 'promis'))],
        ['tsubame', 'Tetsuji aussi parle du temps, quand on dit ça.', si(est('tetsuji', 'promis'), doute)],
        ['tsubame', 'Il paraît que tu as fait rire les gradins. On n’a pas demandé avec quoi. Sena est venue deux fois, une phrase toute prête. On lui a servi du thé, très vite. On a eu peur de la phrase.', si(est('tetsuji', 'parle'), peur)],
        ['hero', 'Elle reviendra.', si(est('tetsuji', 'parle'), peine)],
        ['tsubame', 'On a racheté du thé.', si(est('tetsuji', 'parle'))],
        ['tsubame', 'Tu en reveux ?'],
        ['hero', 'Un peu.'],
        ['tsubame', 'Demain, ce sera un vrai combat. On le sent dans les poignets. On était si contente qu’on a mis la table deux fois.', joie],
        ['hero', 'Deux fois ?'],
        ['tsubame', 'Il a fallu en défaire une. On ne voyait plus la soupe.', ruse],
        ['hero', 'Vous n’avez pas peur de perdre ?'],
      ],
      to: 'porte',
    },
    porte: {
      say: [
        ['tsubame', 'Passe-nous le sel.'],
        ['tsubame', 'On va te dire une chose, parce que tu manges ici. Au troisième échange, à gauche, il y a une porte ouverte. On ne sait pas la fermer.'],
        ['tsubame', 'On a demandé au médecin. On a demandé au menuisier.', pres('doute')],
      ],
      pick: [
        { text: '[Poser la cordelette contre le bol du milieu] Vous aviez une sœur.', to: 'avant', do: { set: ['kumo.choix', 'avant'] } },
        { text: '[Souffler trois fois sur le bol du milieu, et te taire]', to: 'apres', do: { set: ['kumo.choix', 'apres'] } },
      ],
    },

    avant: {
      say: [
        ['tsubame', 'On t’a déjà répondu. On est au complet. On vérifie tous les soirs, à cette table.', si(est('question', 'gauche'), doute)],
        ['tsubame', 'On n’a personne. On a un gant, et c’est déjà compliqué.', si(est('question', 'gant'), doute)],
        ['hero', 'Elle dormait côté mur. Elle sautait sur le lit pour se voir dans son miroir.'],
        ['tsubame', 'C’est un miroir cassé. On a accroché la moitié qui restait.'],
        ['hero', 'Les deux moitiés sont accrochées.'],
        ['tsubame', 'Oui.', doute],
        ['hero', 'Elle s’appelle Tsugumi.', { shot: 'close' }],
        ['tsubame', 'Tsugumi.'],
        ['tsubame', 'On l’a bien dit ? C’est l’accent de quelle région ?', doute],
        ['hero', 'C’est le vôtre.', peine],
        ['tsubame', 'Tsu. Gu. Mi. Attends. On attend que quelque chose bouge.', doute],
        ['tsubame', 'Rien ne bouge.', pres('peine')],
        ['tsubame', 'Finis ton bol. Ça refroidit.'],
      ],
      to: 'epaule',
    },
    epaule: {
      say: [
        ['tsubame', 'Elle se battait ?'],
        ['hero', 'Elle vous a battue. En finale. Au troisième échange.'],
        ['tsubame', 'Par où ?', doute],
        ['hero', 'Par la gauche.'],
        ['tsubame', 'Évidemment.', joie],
        ['tsubame', 'On ne surveille pas le côté où il y a quelqu’un.', peine],
        ['hero', 'Vous vous tenez l’épaule.'],
        ['tsubame', 'Ah. Oui. On aurait pu lui demander, à elle, avant d’aller voir le menuisier.', doute],
        ['tsubame', 'Donc on n’est pas invaincue.', doute],
        ['hero', 'Non.'],
        ['tsubame', 'C’est reposant.', pres('joie')],
      ],
      to: 'autres',
    },
    autres: {
      say: [
        ['tsubame', 'Et les autres ? Ceux qui toussaient ?', peur],
        ['hero', 'On les a choisis pour vous. Sauf le quarante-sept. Il était en pleine forme.'],
        ['tsubame', 'Tokuji. Il a vu la porte ouverte. Il a dit pardon, et il n’est pas entré.', peine],
        ['tsubame', 'Ne dis pas qui choisissait. Pas ce soir. Une chose à la fois, il y a de la soupe.', epuise],
        ['tsubame', 'Elle est morte ?', pres('peur')],
        ['hero', 'Je crois que je l’ai croisée. En haut d’un mât, au port de brume. Elle siffle vos trois notes. Je peux me tromper.', si(voile, doute)],
        ['tsubame', 'Une dame qui siffle. On la connaît autant que la soupière.', si(voile, peine)],
        ['hero', 'Je ne sais pas. J’ai un ami qu’on a effacé, lui aussi. Je le cherche vivant.', si({ all: [{ not: voile }, { not: { done: 'kiri.quai' } }] }, doute)],
        ['hero', 'Je ne sais pas. J’ai un ami qu’on a effacé, lui aussi. Je l’ai retrouvé. Il allait bien. Il avait faim.', si({ all: [{ not: voile }, { done: 'kiri.quai' }] }, doute)],
        ['tsubame', 'On devrait pleurer. Tu attends qu’on pleure ?', doute],
        ['hero', 'Je n’attends rien.'],
        ['tsubame', 'On cherche. On n’a rien sous la main. Pas un visage. Pas une dispute.', peine],
      ],
      pick: [
        { text: 'Vous avez deux peignes. C’est une dispute, ça.', to: 'peignes', do: { set: ['kumo.peigne', 'dispute'] } },
        { text: '[Finir ta soupe, sans rien ajouter]', to: 'silence', do: { set: ['kumo.peigne', 'silence'] } },
      ],
    },
    peignes: {
      say: [
        ['tsubame', 'Un peigne pour deux. Oui. Ça a dû crier.', doute],
        ['tsubame', 'Et on a fini par en acheter un autre. Donc on a perdu.'],
        ['hero', 'Ça aussi.'],
        ['tsubame', 'Ça aussi.', joie],
      ],
      to: 'nuit',
    },
    silence: {
      say: [
        ['tsubame', 'Tu manges sans bruit. On t’en remercie.'],
        ['tsubame', 'Elle mangeait sans bruit ?', doute],
        ['hero', 'Je ne crois pas.'],
        ['tsubame', 'Non. On s’en doutait.', joie],
      ],
      to: 'nuit',
    },
    nuit: {
      say: [
        ['tsubame', 'Laisse le bol du milieu. On va le remettre à chauffer.'],
        ['hero', 'Elle ne viendra pas ce soir.', peine],
        ['tsubame', 'On sait. Mais on vient d’apprendre pour qui on le chauffe.', pres('peine')],
        ['tsubame', 'Demain, on sera à l’heure. Tu aurais pu attendre un jour, {nom}. On ne dit pas que tu aurais dû.', epuise],
        ['tsubame', 'Tes chaussures sont à droite. Fais attention aux siennes.', loin('calme')],
      ],
      do: { bond: ['tsubame', 1] },
    },

    apres: {
      say: [
        ['tsubame', 'Qu’est-ce que tu fais ?', doute],
        ['hero', 'Il est chaud.', peine],
        ['tsubame', 'Il refroidit tout seul, d’habitude. Il y met la nuit. On n’avait jamais pensé à l’aider.', joie],
        ['hero', 'Il mange lentement.'],
        ['tsubame', 'Il savoure.', joie],
        ['tsubame', 'On vient de rire la bouche pleine. C’est interdit à cette table.', joie],
        ['hero', 'Je ne le dirai pas.'],
        ['tsubame', 'Mange. Il faut peser quelque chose, demain. Au premier échange, on te cherche. Au deuxième, on t’écoute. Au troisième…', joie],
        ['hero', 'Au troisième, il y a la porte.'],
        ['tsubame', 'Voilà. Si tu passes par là, on ne t’en voudra pas. On sera même curieuse de voir quelqu’un entrer.'],
        ['tsubame', 'Tu fais une tête.', doute],
        ['hero', 'C’est la soupe.', pres('peine')],
        ['tsubame', 'On ne ment pas sur une soupe.'],
        ['hero', 'Elle est chaude.'],
        ['tsubame', 'Ça, c’est vrai.', joie],
      ],
      to: 'bouilloire',
    },
    bouilloire: {
      say: [
        ['tsubame', 'On siffle, d’habitude, après la soupe. Ce soir, on n’attend pas que ça réponde. On a du monde à table.', joie],
        ['hero', 'Attendez quand même un peu.', peine],
        ['tsubame', 'Pour qui ?', doute],
        ['hero', 'Pour le vent.', peine],
        ['tsubame', 'On a préparé les bandages deux fois. Les tiens aussi. On a plié les tiens mieux que les nôtres.', joie],
        ['hero', 'Vous avez l’air heureuse.', peine],
        ['tsubame', 'On vérifie.', doute],
        ['tsubame', 'Oui. C’est bien ça.', pres('joie')],
        ['tsubame', 'Tu reviendras dîner, après le combat ? On a répété la question devant la soupière.', doute],
      ],
      pick: [
        { text: 'Oui.', to: 'revenir', do: { set: ['kumo.revenir', 'oui'] } },
        { text: 'Si vous voulez encore de moi.', to: 'encore', do: { set: ['kumo.revenir', 'si'] } },
      ],
    },
    revenir: { say: [['tsubame', 'Bien. On achètera un quatrième bol.', joie]], to: 'compte' },
    encore: { say: [['tsubame', 'C’est une drôle de phrase. On la met de côté. On la goûtera demain, à froid.', doute]], to: 'compte' },
    compte: {
      say: [
        ['tsubame', 'Finis donc celui du milieu, puisque tu l’as soufflé. Il y a une prune au fond. On déteste la prune.'],
        ['hero', 'C’est sa part.'],
        ['tsubame', 'La part de qui ?', doute],
        ['hero', 'Du milieu.', peine],
        ['tsubame', 'Il a bon dos, le milieu. Mange.', ruse],
        ['tsubame', 'Un, deux, trois. Trois bols vides. Bunzo va vouloir les encadrer.', joie],
        ['tsubame', 'Ne tombe pas malade cette nuit, {nom}. S’il te plaît. Ils tombent toujours malades.', pres('peur')],
      ],
      do: { bond: ['tsubame', 2] },
    },
  } },
  'kumo.sena.verdict': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [
        ['sena', 'Banc du pied de la tour. Étroit, glacé. On entend tout ce qui se dit chez elle. Neuf sur dix.', ruse],
        ['hero', 'Tu as écouté.'],
        ['sena', 'J’ai toussé deux fois. Vous parliez trop fort.'],
      ],
      to: 'avant',
    },
    avant: {
      if: avant, else: 'apres',
      say: [
        ['sena', 'Tu lui as dit. La veille.', colere],
        ['hero', 'Tu aurais attendu ?'],
        ['sena', 'Elle avait un combat. Un vrai. Son premier. Et toi, tu lui as servi une sœur avec la soupe.', colere],
        ['sena', 'Et elle n’a même pas mal. J’ai regardé par la fenêtre. Elle se tâte les côtes, pour trouver l’endroit.', pres('peine')],
        ['hero', 'Elle avait le droit de savoir.'],
        ['sena', 'Oui. Et de dormir, aussi. Et de…', colere],
      ],
      to: 'manteau',
    },
    apres: {
      say: [
        ['sena', 'Elle t’a montré sa porte. Elle t’a donné le bol du milieu. Et toi : « C’est la soupe. »', colere],
        ['hero', 'Elle était heureuse.'],
        ['sena', 'Ma mère aussi me trouvait heureuse.', colere],
        ['hero', 'Je lui dirai après.', peine],
        ['sena', 'C’est quel jour, après ? Elle avait déjà quelqu’un pour choisir ce qu’elle peut porter. Maintenant, vous êtes deux.', pres('peine')],
      ],
      to: 'manteau',
    },
    manteau: {
      say: [
        ['sena', 'Attends. J’en ai encore. C’est l’air qui…', epuise],
      ],
      pick: [
        { text: 'Vas-y. Je t’écoute.', to: 'pont', do: { set: ['kumo.sermon', 'pont'] } },
        { text: '[S’asseoir au bout du banc]', to: 'encore', do: { set: ['kumo.sermon', 'encore'] } },
      ],
    },
    pont: { say: [['sena', 'Après, il y avait un passage avec un pont. Il était très dur pour toi. Je l’ai perdu en route.', epuise]], to: 'laine' },
    encore: { say: [['sena', 'Pas cette planche. Elle pince.'], ['sena', 'Je n’ai pas fini d’être fâchée.', epuise]], to: 'laine' },
    laine: {
      say: [
        ['hero', 'Il est neuf, ce manteau.'],
        ['sena', 'Trouvé sur mon banc. Avec un mot dans la poche. « Il a été constaté qu’il fait froid. »', peine],
        ['hero', 'Et tu le portes.'],
        ['sena', 'Il fait froid.', pres('peine')],
        ['sena', 'Va dormir. Demain, je veux te voir debout.'],
      ],
      do: { bond: ['sena', 1] },
    },
  } },

  // ---------------------------------------------------------------- La sans-rivale
  'kumo.tetsuji.registre': { who: 'kumo.tetsuji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.tetsuji', 'C’est le matin. Je le lis sur l’horaire. Dehors, personne n’a prévenu le ciel.', peur],
        ['kumo.tetsuji', 'Article 9 : on se bat par tous les temps. Article 9 bis : sauf l’orage. Article 9 ter : c’est l’intendance qui dit si c’est un orage. Je hais les bis.'],
        ['hero', 'Et elle dit quoi ?'],
        ['kumo.tetsuji', 'Elle a regardé en l’air très longtemps. Il a été décidé que c’était une averse.', peur],
        ['kumo.tetsuji', 'Les gradins attendent la suite de votre numéro. J’ai annoncé qu’aujourd’hui, on tomberait pour de vrai. Ils ont applaudi ça aussi.', si(est('tetsuji', 'parle'), epuise)],
        ['kumo.tetsuji', 'Cette fois, je n’ai rien arrangé. Pas un billet, pas un médecin. Je n’ai pas dormi. C’est affreux, l’honnêteté, on ne sait jamais qui va gagner.', si(est('tetsuji', 'promis'), epuise)],
        ['kumo.tetsuji', 'Avec cet insigne, vous pouviez passer devant tout le monde. Vous avez fait la queue. Je l’ai noté. Deux fois.', si({ rank: 2 }, joie)],
        ['hero', 'Où est-ce que je signe ?'],
        ['kumo.tetsuji', 'Là. {nom}. À « famille », j’ai recopié votre blanc. À la règle. C’est la plus belle ligne de la page.', si(est('famille', 'blanc'), pres('peine'))],
        ['kumo.tetsuji', 'Là. {nom}. À « famille », j’ai mis : « Quelqu’un les compte, le soir. » Ça ne tenait pas dans la case. J’ai agrandi la case.', si(est('famille', 'relais'), pres('peine'))],
      ],
      pick: [
        { text: '[Signer, et reposer la plume bien droite]', to: 'oui', do: { start: 'kumo.cloche' } },
        { text: 'Il me faut encore un moment.', to: 'non' },
      ],
    },
    oui: { say: [['kumo.tetsuji', 'Combat 214. Bonne chance. C’est la première fois que je le dis sans connaître la suite.', pres('peur')]] },
    non: { say: [['kumo.tetsuji', 'Prenez votre temps. Il y a huit cents personnes sous la pluie, et l’article 33 interdit les parapluies. Mais prenez votre temps.', ruse]] },
  } },
  'kumo.sena.piste': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [
        ['sena', 'J’ai trois choses à te dire. Un : quand il pleut, elle part toujours du pied droit. Neuf combats sur neuf.'],
        ['hero', 'Et deux ?'],
        ['sena', 'On saute le deux. Trois : tu te bats comme quelqu’un qui s’excuse d’ouvrir une porte.', ruse],
        ['hero', 'Merci. Ça aide.'],
        ['sena', 'Rinô est au quatrième rang, avec des bandages pour deux. Elle dit que ce n’est pas un pronostic.', ruse],
        ['hero', 'Sena. C’était quoi, le deux ?'],
        ['sena', 'Si la cloche se tait, ils vont savoir. Ils vont me regarder. Et ils vont compter.', pres('peur')],
        ['hero', 'Deux virgule huit.', si(est('calcul', 'rire'))],
        ['sena', 'Toi, tu as le droit. Eux, ça ne les fera pas rire.', si(est('calcul', 'rire'), peine)],
        ['hero', 'Personne n’a de balance.', si(est('calcul', 'balance'))],
        ['sena', 'Ils auront perdu quelqu’un. Ils vont en fabriquer une.', si(est('calcul', 'balance'), peine)],
      ],
      pick: [
        { text: 'Je serai à côté de toi.', to: 'cote', do: { set: ['kumo.peur', 'cote'] } },
        { text: 'Tu comptes plus vite qu’eux.', to: 'vite', do: { set: ['kumo.peur', 'vite'] } },
      ],
    },
    cote: { say: [['sena', 'À gauche, alors.', joie]], to: 'fin' },
    vite: { say: [['sena', 'Ça, oui. Ça, je sais faire.', doute]], to: 'fin' },
    fin: {
      say: [
        ['sena', 'Ma mère est au premier rang. Il y a une chaise vide à côté d’elle. Avec un coussin.', doute],
        ['hero', 'Tu vas y aller ?'],
        ['sena', 'Je l’ai notée, de loin. Huit.', peine],
        ['shinobi.bee', 'Hé, {nom}. Épaule, hanche…', ruse],
        ['hero', 'Tu as trouvé la suite ?'],
        ['shinobi.bee', 'Ce matin elle a tapé deux fois dans sa paume gauche. Elle cherche le rythme de sa sœur, elle aussi.', si(avant, doute)],
        ['shinobi.bee', 'Elle fait toujours la pause. Si tu veux lui parler après le combat, va falloir tenir jusque-là.', si(apres)],
        ['shinobi.bee', 'Au troisième échange, laisse-la finir son geste. Et là, tu entres dans la danse.'],
        ['sena', 'File. Tiens debout jusqu’au bout, et je te raconte le passage avec le pont.', si(est('sermon', 'pont'), ruse)],
        ['sena', 'File. J’ai retrouvé un peu d’air. Il me reste une insulte pour toi. Petite. Viens la chercher après.', si(est('sermon', 'encore'), ruse)],
      ],
    },
  } },
  'kumo.kinji.couchees': { who: 'kumo.kinji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.kinji', 'Ah, toi ! Tu aimes les poires ? Laisse, plus tard. Mes pointes sont couchées !', peur],
        ['hero', 'Quelles pointes ?'],
        ['kumo.kinji', 'Celles des gradins ! Le vent les a pliées comme des cuillères. Ma sœur avait les mêmes, un cadeau. Huit cents personnes, assises sur du fer mouillé !', peur],
        ['hero', 'Il faut les faire sortir.'],
        ['kumo.kinji', 'Par où ? Les passerelles ont lâché. J’ai vu partir la dernière. On aurait dit un cerf-volant avec une rambarde.'],
        ['kumo.yasuke', 'J’ai apporté les cordes.'],
        ['kumo.kinji', 'Lesquelles ?'],
        ['kumo.yasuke', 'Toutes. On va les passer en travers. Mais les gens, c’est un par un. Ça sera long.', peur],
        ['shinobi.darui', 'Donne-moi la plus longue. Je m’occupe du dernier rang.'],
        ['hero', 'Tu montes avec ton épée ?'],
        ['shinobi.darui', 'Je vais la planter dans la roche pour y fixer la corde. Ça m’embête, je venais de l’aiguiser.', epuise],
        ['kumo.riku', 'Vingt-sept ! Vingt-huit !', peur],
        ['kumo.kinji', 'Le petit compte entre l’éclair et le bruit. Il y en a de moins en moins, entre les deux.', peur],
        ['kumo.kinji', 'D’habitude, c’est moi qu’elle choisit. Sept fois. On se connaît. Mais là, entre moi et huit cents chapeaux, je me fais peu d’illusions.', si({ not: { done: 'kumo.pointes' } }, ruse)],
        ['kumo.kinji', 'L’autre jour, elle m’a raté de trois mètres. Mais huit cents chapeaux ! Même en visant très mal, elle en aura un !', si({ done: 'kumo.pointes' }, peur)],
        ['hero', 'Comment on les relève ?'],
        ['kumo.kinji', 'Le poids tient le pied, la note dit si c’est droit, la lumière dit où ça tombe. Je n’ai jamais réussi les trois le même jour.', joie],
        ['kumo.kinji', 'Si tu sens un goût de fer, baisse-toi. Si tu sens un goût de poire, c’est moi, je t’en ai mis une dans la poche.', joie],
      ],
    },
  } },
  'kumo.tsubame.garde': { who: 'tsubame', start: 'a', nodes: {
    a: {
      say: [
        ['tsubame', 'Tu as relevé toutes les pointes, et tu n’as pas perdu une sandale. On applaudirait. On a des gants.', si(medaille('cloche', 3), joie)],
        ['tsubame', 'La foudre a hésité deux fois entre toi et le grand mât. Kinji est jaloux.', si(medaille('cloche', 1), ruse)],
        ['tsubame', 'Huit cents personnes, et on n’entend que la pluie.', loin('calme')],
      ],
      to: 'avant',
    },
    avant: {
      if: avant, else: 'apres',
      say: [
        ['tsubame', 'On n’a pas dormi. On a dit le mot toute la nuit. On a cherché un visage. On n’a trouvé qu’une pomme.', epuise],
        ['tsubame', 'Alors on s’est coiffée avec l’autre peigne. Il tire. On a râlé tout haut, pour voir. Personne n’a râlé plus fort.', si(est('peigne', 'dispute'), peine)],
        ['tsubame', 'Alors on a mangé le bol du milieu. En faisant du bruit, pour voir. Ça manquait de quelqu’un pour nous dire d’arrêter.', si(est('peigne', 'silence'), peine)],
        ['hero', 'On peut encore attendre.'],
        ['tsubame', 'Qui ça, « on » ?', doute],
        ['tsubame', 'C’est à ça qu’on a pensé, vers quatre heures. On dit « on ». On n’est pourtant pas mal élevée. Il devait y avoir du monde.', pres('peine')],
        ['tsubame', 'En garde, {nom}. Et ne fais pas semblant. On nous l’a assez fait.', colere],
      ],
    },
    apres: {
      say: [
        ['tsubame', 'Tu es là. Sans béquille. Sans écharpe.', joie],
        ['hero', 'Je n’ai pas toussé une seule fois.'],
        ['tsubame', 'On sait. On a guetté toute la matinée. On avait même préparé une tisane.', joie],
        ['tsubame', 'Merci d’être là. Merci de tenir debout. Tu n’imagines pas comme c’est rare. En garde !', pres('joie')],
      ],
    },
  } },
  'kumo.tsubame.porte': { who: 'tsubame', start: 'avant', nodes: {
    avant: {
      if: avant, else: 'apres',
      say: [
        ['tsubame', 'Troisième échange. Tu passes à gauche.'],
        ['tsubame', 'C’est fermé.', pres('colère')],
        ['hero', 'Qui la tient ?'],
        ['tsubame', 'Moi. Je la tiens moi-même. Je ne savais pas que c’était si lourd, une gauche.', pres('peine')],
      ],
    },
    apres: {
      say: [
        ['tsubame', 'Encore !', joie],
        ['hero', 'Vous riez ?'],
        ['tsubame', 'Quatrième échange ! On n’était jamais allée jusqu’au quatrième ! Il y en a un quatrième ! Viens !', pres('joie')],
      ],
    },
  } },
  'kumo.tsubame.tombee': { who: 'tsubame', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.tetsuji', 'Combat 214. La championne est… Un instant. Je n’ai pas le mot. Il n’est pas dans le règlement.', peur],
        ['kumo.riku', 'Elle est tombée !'],
        ['kumo.tetsuji', 'Ce n’est pas un terme officiel.', peur],
        ['tsubame', 'Battue.', pres('calme')],
        ['tsubame', 'C’est le mot. Écris-le, Tetsuji. Ça ne mord pas.', joie],
      ],
    },
  } },
  'kumo.tsubame.debout': { who: 'tsubame', start: 'avant', nodes: {
    avant: {
      if: avant, else: 'apres',
      say: [
        ['tsubame', 'Relève-toi. Tu nous as donné un mot, tu ne vas pas nous laisser seule avec.', colere],
        ['kumo.tetsuji', 'Article 52 : tant que personne ne quitte la piste, le combat continue. Écrit à l’instant. L’encre est humide.', ruse],
      ],
    },
    apres: {
      say: [
        ['tsubame', 'Relève-toi ! On n’était jamais allée aussi loin avec quelqu’un. On veut voir la suite !', joie],
        ['kumo.tetsuji', 'Article 52 : tant que personne ne quitte la piste, le combat continue. Écrit à l’instant. L’encre est humide.', ruse],
      ],
    },
  } },
  'kumo.tsubame.flaque': { who: 'tsubame', start: 'avant', nodes: {
    avant: {
      if: avant, else: 'apres',
      say: [
        ['tsubame', 'Laisse. On est bien, là. L’eau est tiède.', { ...epuise, assis: { tsubame: 'sol' } }],
        ['hero', 'Vous avez fermé la porte.'],
        ['tsubame', 'Et toi, tu prends la fenêtre. À droite. Personne n’essaie jamais la droite.', ruse],
        ['tsubame', 'Si tu n’avais rien dit, hier. J’aurais gagné ?', pres('doute')],
      ],
      pick: [
        { text: 'Je ne sais pas.', to: 'saitpas', do: { set: ['kumo.aveu', 'saitpas'] } },
        { text: 'Oui. Je crois que oui.', to: 'oui', do: { set: ['kumo.aveu', 'oui'] } },
      ],
    },
    saitpas: { say: [['tsubame', 'Moi non plus. Je ne le saurai jamais. Tu m’as donné une sœur, et tu m’as pris ça.', pres('peine')]], to: 'ceinture' },
    oui: { say: [['tsubame', 'Tu l’as dit vite. C’est gentil, ou c’est vrai, et je ne saurai jamais lequel. Tu m’as donné une sœur, et tu m’as pris ça.', pres('peine')]], to: 'ceinture' },
    ceinture: {
      say: [
        ['tsubame', 'Tiens. La clé de la tour est cousue dedans. J’ai fermé une porte pendant dix ans, et personne ne m’avait dit laquelle.', colere],
      ],
      to: 'foule', do: { give: 'kumo-ceinture' },
    },
    foule: {
      say: [
        ['kumo.bunzo', 'Elle lui donne la ceinture ! Hier soir, elle dîne avec le courrier. Ce soir, elle se bat comme un drap mouillé ! Qu’est-ce que tu lui as dit ?', colere],
        ['kumo.densuke', 'La moustache a vu. Pas un sourire, pas un merci au troisième échange. La moustache vous retire son estime.', si({ not: { done: 'kumo.moustache' } }, colere)],
        ['kumo.densuke', 'J’ai vu, moi aussi. Pas un sourire, pas un merci au troisième échange. Du temps de la moustache, on vous aurait retiré notre estime.', si({ done: 'kumo.moustache' }, colere)],
        ['kumo.bunzo', 'On était premiers, nous !', colere],
        ['tsubame', 'Ils ne t’aiment plus beaucoup. Moi, je n’ai pas fini de compter.', doute],
        ['tsubame', 'Monte. Et si elle sonne encore, là-haut, dis-lui que j’arrive.', { ...colere, assis: { tsubame: 'debout' } }],
      ],
    },
    apres: {
      say: [
        ['tsubame', 'Neuf échanges ! Neuf ! Tu as compté ?', joie],
        ['hero', 'Vous saignez du nez.'],
        ['tsubame', 'Oui ! C’est formidable !', joie],
        ['kumo.bunzo', 'Neuf ! Hou ! Bravo ! Non, hou ! On était premiers !', loin('colère')],
        ['kumo.tetsuji', 'Article sept, on applaudit debout. Rien n’interdit de huer en même temps. J’ai regardé.', doute],
        ['tsubame', 'C’était donc ça, un combat. On croyait que c’était l’autre chose, les autres soirs.', joie],
        ['hero', 'Tsubame. Il faut que je vous parle.', peine],
        ['tsubame', 'Tu fais une tête.', doute],
        ['tsubame', 'La même qu’hier.', doute],
        ['tsubame', 'Ce n’était pas la soupe.', pres('peur')],
      ],
      pick: [
        { text: 'Non. Ce n’était pas la soupe.', to: 'savait', do: { set: ['kumo.aveu', 'non'] } },
        { text: '[Baisser les yeux]', to: 'savait', do: { set: ['kumo.aveu', 'yeux'] } },
      ],
    },
    savait: {
      say: [
        ['tsubame', 'Le bol du milieu. Tu as soufflé dessus. Trois fois. Personne ne fait ça pour un bol.'],
        ['tsubame', 'Tu savais pour qui.', pres('peine')],
        ['hero', 'Oui.'],
        ['tsubame', 'Tu as mangé à ma table. Tu as compté les bols.', colere],
        ['tsubame', 'Je t’ai demandé si tu reviendrais dîner. J’avais répété. Et tu as dit oui, avec cette tête-là.', si(est('revenir', 'oui'), peine)],
        ['tsubame', '« Si vous voulez encore de moi. » Je l’avais mise de côté, cette phrase. Elle est froide. Je la comprends.', si(est('revenir', 'si'), peine)],
        ['hero', 'Je voulais que vous ayez ce combat.', peine],
        ['tsubame', 'Je l’ai eu. Merci. C’est le plus beau de ma vie, et j’ai envie de te jeter la soupière à la tête.', peine],
        ['tsubame', 'La clé de la tour est cousue dans la ceinture. Prends. Ne me dis rien ici. Tu me le diras quand ça pourra servir.', peine],
      ],
      do: { give: 'kumo-ceinture' },
    },
  } },
  'kumo.tsubame.craie': { who: 'tsubame', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.kiku', 'La deuxième ligne, elle glisse. Je te préviens. J’ai tout essayé, dessus.', peur],
        ['tsubame', 'Tu avais dit oui. J’aurais gagné. J’ai marché jusqu’ici avec ce oui, il fait un caillou dans la sandale.', si(est('aveu', 'oui'), doute)],
        ['tsubame', 'Tu avais dit : je ne sais pas. J’ai marché jusqu’ici avec. C’est moins lourd que je croyais.', si(est('aveu', 'saitpas'), doute)],
        ['tsubame', 'Tout à l’heure, tu as avoué, pour la soupe. Une phrase, toute droite. J’aurais préféré une excuse, on peut taper dans une excuse. Dis-moi l’autre, maintenant.', si(est('aveu', 'non'), peur)],
        ['tsubame', 'Tout à l’heure, tu as baissé les yeux. Regarde-moi, maintenant, et dis-le. Vite, avant que je baisse les miens.', si(est('aveu', 'yeux'), peur)],
        ['hero', 'Tsugumi.', { shot: 'close' }],
        ['tsubame', 'Je l’ai déjà dit cent fois, ce mot. Il ne…', si(avant, epuise)],
        ['tsubame', 'Le vase.', doute],
        ['hero', 'Quoi, le vase ?'],
        ['tsubame', 'C’est elle qui l’a fait. À huit ans. Il est affreux. Je lui ai dit qu’il était beau, et elle m’a crue. Elle m’en a promis un deuxième.', joie],
      ],
      to: 'revient',
    },
    revient: {
      say: [
        ['tsubame', 'Le miroir n’est pas cassé. Elle l’a scié en deux, elle en avait assez d’attendre son tour ! Elle a scié un miroir ! Elle ronfle ! Elle a les pieds gelés !', joie],
        ['tsubame', 'Elle mange les prunes et elle met les noyaux dans mes sandales. Elle triche aux dés. Elle ne se couche jamais sans… Attends. Attends.', joie],
        ['tsubame', 'Elle ne souffle pas sur sa soupe. Jamais. Elle se brûle. Et toi, hier, tu as soufflé.', si(apres, colere)],
        ['tsubame', 'Je l’ai laissée monter sur la marche. J’applaudissais. Elle disait des noms, il a tonné, et moi j’applaudissais.', peine],
        ['tsubame', 'Dix ans que je lui sers à manger. Et pas une fois je n’ai demandé pour qui.', pres('peine')],
      ],
      pick: [
        { text: 'Vous lui avez gardé sa place.', to: 'place', do: { set: ['kumo.place', 'place'] } },
        { text: '[Se mettre à sa droite, sans rien dire]', to: 'droite', do: { set: ['kumo.place', 'droite'] } },
      ],
    },
    place: { say: [['tsubame', 'Je mettais la table. C’est tout.', peine]], to: 'mat' },
    droite: { say: [['tsubame', 'À droite. Tu apprends.', joie]], to: 'mat' },
    // kumo.mat : elle sait déjà, pour le navire. rues.js choisit l'annonce ou la suite.
    mat: {
      if: voile, else: 'ligne',
      say: [
        ['hero', 'Je crois savoir où elle est.'],
        ['tsubame', 'Pas maintenant. Laisse-moi d’abord l’écrire quelque part où ça tient.', peur],
      ],
      to: 'ligne', do: { set: 'kumo.mat' },
    },
    ligne: {
      say: [
        ['tsubame', 'Hier, je n’avais rien sous la main. Maintenant, je ne sais plus où poser les choses.', si(avant, peine)],
        ['tsubame', 'Donne-moi la craie, Kiku.'],
        ['tsubame', 'Deuxième. Je sais, elle m’a battue, elle est première. Elle n’a qu’à venir réclamer.', joie],
        ['tsubame', 'Tsu. Gu. Mi.', loin('calme')],
        ['kumo.kiku', 'Elle tient.', pres('doute')],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['hero', 'J’ai un pli en retard. Il lui manquait un mot.'],
        ['tsubame', '« À », un trou, « arène des cimes ». Kiku, une plume.', doute],
        ['tsubame', 'Sept lettres. Ça rentre juste.', joie],
        ['kumo.okinu', '« Votre gant est prêt. » Un peu, qu’il est prêt. C’est offert.', ruse],
        ['hero', 'Et voilà le gant. Au sec.', si(est('gant', 'garde'))],
        ['tsubame', 'Il y a déjà sa ceinture, chez moi, au clou de gauche. C’est toi qui l’as remise là. Il ira par-dessus.', si(est('gant', 'garde'), peine)],
        ['tsubame', 'Le gant est déjà chez nous. Devant son bol.', si(est('gant', 'donne'), peine)],
        ['kumo.okinu', 'J’ai regardé leurs mains, à la sortie. Que des poings. Ils étaient premiers grâce à toi. Je vais recommander du cuir.', si(avant, doute)],
        ['tsubame', 'Pour quoi faire ?', si(avant)],
        ['kumo.okinu', 'Pour couvrir ta gauche, tiens. En attendant l’autre.', si(avant, joie)],
        ['tsubame', 'J’avais dit un quatrième bol. Je l’achèterai. Tu viendras, tu mangeras, et on n’entendra que la soupe.', si({ all: [apres, est('revenir', 'oui')] }, peine)],
        ['tsubame', 'Tu demandais si je voudrais encore de toi à table. Redemande au printemps.', si({ all: [apres, est('revenir', 'si')] }, peine)],
        ['tsubame', 'Demain, je ne te dirai pas bonjour. Après-demain non plus. Si tu as besoin de moi, je viendrai. Mais je ne dirai pas bonjour.', si(apres, peine)],
      ],
      do: [{ bond: ['tsubame', 2] }, { take: 'kumo-pli-blanc' }, { take: 'kumo-gant' }],
    },
  } },
  'kumo.masae.decide': { who: 'kumo.masae', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.masae', 'Mesdames, messieurs. Il a été…', peur],
        ['sena', 'Maman.'],
        ['kumo.masae', 'Les adversaires malades. C’était moi.', peine],
        ['kumo.tetsuji', 'Le courrier vous l’avait dit. Vous avez applaudi. Debout.', si(est('tetsuji', 'parle'), colere)],
        ['kumo.tetsuji', 'Et moi, je les trouvais. C’est dans le registre.', si(est('tetsuji', 'promis'), peine)],
        ['sena', 'Pas ça, maman. L’autre.', colere],
        ['kumo.masae', 'Quelqu’un m’a dit, dans mon bureau : j’aurais fait pareil, et je l’aurais dit. Je n’ai retenu que la fin de la phrase.', si(est('dilemme', 'dire'), peine)],
        ['kumo.masae', 'Quelqu’un m’a répondu, dans mon bureau : je ne sais pas. Moi, j’ai su. Vous auriez dû l’apprendre le lendemain.', si(est('dilemme', 'ignore'), peine)],
        ['kumo.masae', 'Il y a dix ans, au col, un seul piton tenait deux charges. La nacelle, et la cordée. J’avais dix secondes et un couteau.'],
        ['kumo.masae', 'J’ai décidé.', pres('peur')],
        ['kumo.masae', 'J’ai coupé la corde. Onze enfants ont vécu. Trente et une personnes sont tombées. Et je vous les ai prises encore une fois, pour ne pas avoir à frapper chez vous.', peine],
        ['kumo.kinji', 'Quelles personnes ?', loin('doute')],
      ],
      to: 'couteau',
    },
    couteau: {
      say: [
        ['kumo.yasuke', 'J’ai ton couteau dans la poche.', si(est('couteau', 'garde'), colere)],
        ['kumo.yasuke', 'Je l’ai lavé, ton couteau. Il fallait me le dire, en me le donnant.', si(est('couteau', 'rendu'), colere)],
        ['kumo.yasuke', 'Elle tenait, Fumie. Ma corde tenait.', colere],
        ['kumo.masae', 'Oui. Elle tenait.', peine],
        ['kumo.masae', 'Ma cordelette, je vous prie. Vous me l’aviez tendue et je n’en voulais pas. Aujourd’hui, je vais la lire à voix haute.', si(est('cordelette', 'tendue'))],
        ['kumo.masae', 'Ma cordelette, je vous prie. Vous avez bien fait de la garder. Aujourd’hui, je vais la lire à voix haute.', si(est('cordelette', 'prise'))],
      ],
      pick: [
        { text: '[La lui rendre]', to: 'noms', do: { set: ['kumo.lecture', 'seule'] } },
        { text: '[En garder un bout, et lire avec elle]', to: 'noms', do: { set: ['kumo.lecture', 'deux'] } },
      ],
    },
    noms: {
      say: [
        ['kumo.masae', 'Toraji.', loin('calme')],
        ['kumo.riku', 'C’est qui ?', doute],
        ['kumo.bunzo', 'Toraji.'],
        ['kumo.mume', 'Bunzo. Ta louche est par terre.', doute],
        ['kumo.masae', 'Yohei.'],
        ['kumo.omatsu', 'Le bouton de travers. Attendez. Je l’ai pliée, celle-là. Les manches dedans. Elle est sur la…', si(est('chemises', 'pliees'), peur)],
        ['kumo.omatsu', 'Le bouton de travers. Attendez. Elle est dehors, sur ma corde. C’est la troisième. Non. C’est la…', si(est('chemises', 'dehors'), peur)],
        ['kumo.masae', 'Moku. Moku. C’étaient des frères.', si(est('lecture', 'seule'))],
        ['hero', 'Moku. Et Moku. Un à l’endroit, un à l’envers.', si(est('lecture', 'deux'))],
        ['kumo.densuke', 'Madame Moku a dit non. Elle s’en va. Laissez-la passer.', peur],
        ['kumo.masae', 'Sae. Kichi, du pont. Ogen.', peine],
        ['kumo.riku', 'Huit. Neuf. Dix.', doute],
        ['kumo.masae', 'Hama.'],
        ['kumo.yasuke', 'Attends.', peur],
        ['kumo.yasuke', 'Dis-le plus fort. Elle n’entend pas bien de l’oreille droite.', peine],
        ['kumo.masae', 'Hama !', peine],
        ['kumo.yasuke', 'C’est ma femme. Elle a froid. Elle a toujours froid.', pres('peine')],
        ['kumo.yasuke', 'Tu me l’avais dit, dans le hangar, et je t’ai parlé de la taille du lit.', si(est('hama', 'dit'), peine)],
        ['kumo.yasuke', 'Tu le savais, dans le hangar. Tu m’as laissé lire les autres. J’ai eu une soirée de plus.', si(est('hama', 'tu'), peine)],
      ],
      to: 'papi',
    },
    papi: {
      say: [
        ['kumo.bunzo', 'Il me doit quatre bols, Toraji ! Il disait toujours demain, l’imbécile !', joie],
        ['kumo.riku', 'Vingt-sept. Vingt-huit.'],
        ['kumo.masae', 'Riku.', peine],
        ['kumo.riku', 'Oui ?'],
        ['kumo.masae', 'Pas toi. Celui d’avant. Il avait une dent en or. Tu avais trois semaines, et ta mère m’a ouvert avec toi sur le bras.', pres('peine')],
        ['kumo.riku', 'Alors c’est pour ça que je m’appelle comme ça.', doute],
        ['kumo.riku', 'Vingt-neuf. Trente. Trente et un. D’habitude, je m’arrête là.', doute],
        ['tsubame', 'Il en manque une.'],
        ['kumo.riku', 'Trente-deux !', joie],
        ['tsubame', 'Celle-là, je ne sais pas où elle est. Sa place, si.', si({ all: [est('place', 'place'), { not: 'kiri.voile' }] }, peine)],
        ['tsubame', 'Celle-là, je ne sais pas où elle est. Toi, reste à droite, en attendant.', si({ all: [est('place', 'droite'), { not: 'kiri.voile' }] }, peine)],
        ['tsubame', 'Celle-là, il paraît qu’elle habite en haut d’un mât. Sa place est restée en bas.', si({ all: [est('place', 'place'), voile] }, peine)],
        ['tsubame', 'Celle-là, il paraît qu’elle habite en haut d’un mât. Toi, reste à droite, en attendant.', si({ all: [est('place', 'droite'), voile] }, peine)],
      ],
    },
  } },
  // Une étape à part : elle doit arriver, avec sa chaise.
  'kumo.sena.chaise': { who: 'sena', start: 'chaise', nodes: {
    chaise: {
      say: [['sena', 'Pardon. Laissez passer. Une chaise.', epuise]],
      pick: [
        { text: '[Prendre l’autre bout de la chaise]', to: 'bout', do: { set: ['kumo.chaise', 'bout'] } },
        { text: '[Lui ouvrir un passage dans la foule]', to: 'passage', do: { set: ['kumo.chaise', 'passage'] } },
      ],
    },
    bout: { say: [['sena', 'Toi, tu portes. Moi, je dis où on la pose.', ruse]] },
    passage: { say: [['sena', 'Onze pas. Ne compte pas tout haut.', epuise]] },
  } },
  'kumo.masae.chaise': { who: 'kumo.masae', start: 'assise', nodes: {
    assise: {
      say: [
        ['sena', 'Assieds-toi, maman. Elle se plie.'],
        ['kumo.masae', 'Ce n’est pas à moi de m’asseoir. Il n’a pas été prévu…', peur],
        ['sena', 'Attention aux doigts.', { ...pres('épuisé'), assis: { 'kumo.masae': 'chaise' } }],
        ['kumo.masae', 'Vous n’avez pris qu’un bout, courrier. Moi, je lui aurais pris la chaise.', si(est('chaise', 'bout'), peine)],
        ['kumo.masae', 'Toute seule, depuis l’arène. J’avais « doucement » au bord des lèvres, courrier. Je l’ai avalé.', si(est('chaise', 'passage'), peine)],
        ['sena', 'Ils ont compté. Tu étais à côté. À gauche.', si(est('peur', 'cote'), peine)],
        ['sena', 'Ils ont compté. J’avais fini avant eux.', si(est('peur', 'vite'), peine)],
        ['kumo.yasuke', 'Il me reste une grande corde, au hangar. Je vais la couper en trente et une. Une par famille. Et je montrerai comment on les lance.', peine],
        ['kumo.yasuke', 'Tiens. C’est de la laine de la onzième. J’en avais gardé un brin, en la doublant. Hama dirait que tu vas prendre froid.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kumo.riku', 'Et ils fuyaient qui, les porteurs ?', doute],
        ['kumo.gin', 'Trois, demande-leur donc. Il y a dix ans, l’autre versant du col, qui est-ce qui le tenait ?', loin('doute')],
      ],
      do: [{ take: 'kumo-cordelette' }, { give: 'kumo-laine' }, { bond: ['sena', 2] }, { bond: ['kumo.yasuke', 1] }],
    },
  } },
}

const bord = lieu('shrine', -12, 1, 'Terrasse du col', { r: 4 })
const bancDernier = lieu('arena', -13, -1, 'Banc d’en face', { r: 5 })
const logis = lieu('sky', -12, -1, 'Logis de la championne', { n: 1, r: 5 })
const piste = lieu('arena', -1, 0, 'Milieu de la piste', { r: 5 })

// Le soir ou la nuit : une attente du matin ne se montre que dans ce cas.
const tard = { hour: [1, 2] }
export const quests = {
  'kumo.cordee': {
    kind: 'main', rank: 'B', title: 'Trente et un anneaux', hook: 'Le cordier n’arrive plus à lâcher son poinçon.', if: { done: 'kumo.classement' },
    from: { who: 'kumo.yasuke', talk: 'kumo.yasuke.poincon' },
    steps: [
      { kind: 'wait', hour: 0, if: tard, at: lieu('sky', 0, 0, 'Terrasse au linge', { r: 5 }), goal: 'Omatsu n’étend son linge qu’au soleil. Attends le jour sur la terrasse.' },
      { kind: 'talk', who: 'kumo.omatsu', talk: 'kumo.omatsu.chemises', goal: 'Compte les chemises d’Omatsu, à la terrasse au linge.' },
      {
        kind: 'walk', who: 'kumo.yasuke', to: bord, goal: 'Emmène Yasuke jusqu’à la terrasse d’où l’on voit le col.',
        lines: [
          ['kumo.yasuke', 'Je marche à côté. Je n’aime pas sentir du poids derrière moi.'],
          ['hero', 'Omatsu dit que vous lui avez demandé si l’eau était assez chaude.'],
          ['kumo.yasuke', 'Elle l’était ?'],
          ['hero', 'Elle ne l’a pas dit.'],
          ['kumo.yasuke', 'Ah.'],
          ['kumo.yasuke', 'D’ici, on a tout. Les pointes, le marché, les toits. Et par là, on voit… Tiens. Une chèvre.', doute],
          ['hero', 'Par là, il y a un col.'],
          ['kumo.yasuke', 'Ah bon.'],
          ['hero', 'Vous avez tourné la tête.'],
          ['kumo.yasuke', 'J’ai la nuque raide.'],
          ['hero', 'Omatsu aussi. Elle étend son linge en lui tournant le dos.'],
          ['kumo.yasuke', 'C’est le vent. Elle a les mains dans l’eau toute la journée.', peur],
          ['kumo.yasuke', 'J’aurais dû lui redemander, pour l’eau.'],
        ],
      },
      { kind: 'talk', who: 'kumo.gin', talk: 'kumo.gin.troupeau', goal: 'Demande à Gin où ses chèvres s’arrêtent, le soir. Ou demande aux chèvres.' },
      { kind: 'wait', hour: 1, at: lieu('shrine', -11, 4, 'Barrière ouverte', { r: 5 }), goal: 'Attends le soir à la barrière. Les chèvres savent l’heure mieux que Gin.' },
      { kind: 'trial', game: 'hunt', with: { proie: 'troupeau' }, at: lieu('shrine', -10.5, 1, 'Barrière ouverte', { r: 5 }), goal: 'Suis les chèvres de Gin jusqu’à l’endroit où elles regardent en bas.' },
      {
        kind: 'find', goal: 'Fouille le bord, là où les chèvres s’arrêtent.', do: { give: 'kumo-ruban' },
        spots: [
          { at: lieu('shrine', -12.6, -1.4, 'Dernier piton'), name: 'Piton du vide', note: 'Le seul encore planté. Il est tordu, et il porte deux traces d’usure : une fine, une large. Deux charges pendaient au même clou.' },
          { at: lieu('shrine', -9.4, 1.6, 'Anneau du rocher'), name: 'Bout de corde', note: 'Un mètre de chanvre gris, toujours noué au rocher. L’autre bout est net comme une tranche de pain.' },
          { at: lieu('shrine', -12.6, 5, 'Rambarde du col'), name: 'Rambarde entaillée', note: 'Trente et une encoches au couteau, toutes penchées du même côté : une main gauche. Entre la vingtième et la suivante, la pierre est usée. On a dormi là, un peu.' },
          { at: lieu('shrine', -5, 4.3, 'Potence de la nacelle'), name: 'Poulie grippée', note: 'Un ruban d’enfant, jaune, pris dans la gorge de la roue. Un des bouts a été longuement mâché.' },
        ],
      },
      { kind: 'talk', who: 'kumo.yasuke', talk: 'kumo.yasuke.coupe', at: lieu('shrine', -11, 4, 'Barrière ouverte'), goal: 'Montre le bout de corde à Yasuke.' },
      { kind: 'go', leave: true, at: lieu('shrine', 0.6, 1.4, 'Seuil du hangar aux cordes'), goal: 'Laisse un peu d’avance à Yasuke, puis rejoins-le au hangar aux cordes.' },
      { kind: 'talk', who: 'kumo.yasuke', talk: 'kumo.yasuke.mains', goal: 'Il y a de la lumière au hangar aux cordes. Entre doucement.' },
    ],
    reward: [{ xp: 150 }, { money: 40 }],
  },
  'kumo.nacelle': {
    kind: 'main', rank: 'B', title: 'La nacelle', hook: 'Sena fixe ton sac. Un fil jaune en dépasse.', if: { done: 'kumo.cordee' },
    from: { who: 'sena', talk: 'kumo.sena.ruban' },
    steps: [
      { kind: 'wait', hour: 2, at: lieu('court', -1, 0, 'Cour de l’intendance', { r: 5 }), goal: 'Attends que l’intendance éteigne ses lampes. Il en restera une.' },
      { kind: 'trial', game: 'infiltration', at: lieu('court', -1, 0, 'Cour de l’intendance', { r: 5 }), goal: 'Entre de nuit dans le bureau de l’intendante, sans réveiller ses gardes.', with: { target: 'le dossier du col', twist: 'vent' } },
      {
        kind: 'find', goal: 'Vide le tiroir du bas sur la table.',
        spots: [
          { at: lieu('court', 12, -6.8, 'Tiroir du bas'), name: 'Contrat de fonte', note: 'Une cloche, livrée de nuit. Fourni par la ville : des anneaux de corde, un bracelet d’entraînement. La fondeuse n’a pas signé. Elle a posé un pouce, et le pouce est brûlé.' },
          { at: lieu('court', 15, -5.2, 'Chemise cartonnée'), name: 'Liste des absents', note: 'Trente et un blancs, chacun de la longueur d’un nom. Un dernier en bas, tracé de travers. Épinglé derrière, un procès-verbal de finale : « Touchée à gauche, troisième échange. Battue : Tsubame. » À la ligne de la gagnante, le papier est propre.' },
          { at: lieu('court', 12, 5.2, 'Boîte à cachets'), name: 'Bouchon de cire', note: 'De la cire jaune, durcie. Elle a gardé l’intérieur d’une oreille, comme un moule. On l’a rangée avec les objets de valeur.' },
        ],
      },
      { kind: 'talk', who: 'kumo.masae', talk: 'kumo.masae.dossier', at: lieu('court', 15, 6.7, 'Bureau de l’intendante'), goal: 'Quelqu’un vient d’ouvrir la porte. Ne cache rien.' },
      { kind: 'talk', who: 'sena', talk: 'kumo.sena.escalier', at: lieu('court', 12, 4, 'Haut de l’escalier'), goal: 'La question venait de l’escalier. Retourne-toi.' },
      { kind: 'talk', who: 'kumo.masae', talk: 'kumo.masae.marches', at: lieu('court', 15, 6.7, 'Bureau de l’intendante'), goal: 'Sena descend les quatorze marches. Sa mère les compte. Reste avec elle.' },
      { kind: 'go', at: lieu('arena', -8.6, 0, 'Bas des gradins', { r: 5 }), goal: 'Sena est partie en courant. Elle ne court jamais. Retrouve-la du côté de l’arène.' },
      {
        kind: 'walk', who: 'sena', to: { ...bancDernier, r: 3 }, goal: 'Marche avec Sena jusqu’au banc d’en face. À son pas.',
        lines: [
          ['sena', 'Ne dis rien.', epuise],
          ['hero', 'Je n’ai rien dit.'],
          ['sena', 'Tu le pensais fort.', epuise],
          ['sena', 'Le banc d’en face. Douze pas.'],
          ['hero', 'Tu as couru depuis l’intendance.'],
          ['sena', 'Première fois. C’est affreux.', epuise],
          ['sena', 'Vous faites ça exprès, vous autres ?', ruse],
          ['hero', 'On compte ensemble ?'],
          ['sena', 'Un. Deux. Attends. Trois.', epuise],
          ['hero', 'Neuf. Dix. Onze.'],
          ['sena', 'Pas onze. Ne dis pas onze.', pres('peine')],
          ['hero', 'Dix et demi.'],
          ['sena', 'Dix et demi. Douze. On s’assoit.', peine],
        ],
      },
      { kind: 'wait', hour: 1, at: bancDernier, goal: 'Reste sur le banc, à côté de Sena, toute la journée s’il le faut.' },
      { kind: 'talk', who: 'sena', talk: 'kumo.sena.souffle', at: bancDernier, goal: 'Sena a retrouvé son souffle. Écoute ce qu’elle en fait.' },
    ],
    reward: [{ xp: 170 }, { money: 45 }],
  },
  'kumo.diner': {
    kind: 'main', rank: 'B', title: 'Deux bols', hook: 'Tetsuji agite l’article 61 comme s’il brûlait.', if: { done: 'kumo.nacelle' },
    from: { who: 'kumo.tetsuji', talk: 'kumo.tetsuji.diner' },
    steps: [
      { kind: 'talk', who: 'kumo.yasuke', talk: 'kumo.yasuke.cordelette', goal: 'Fais lire la cordelette de Fumie à Yasuke, au hangar aux cordes.' },
      { kind: 'talk', who: 'kumo.bunzo', talk: 'kumo.bunzo.miel', goal: 'Trouve une soupe pour ce soir, entre la marmite de Bunzo et le comptoir de Mumé.' },
      { kind: 'trial', game: 'ramen', at: lieu('center', -71, 0, 'Entre les deux marmites', { r: 5 }), goal: 'Prépare la soupe du dîner. Pour trois.' },
      { kind: 'wait', hour: 2, at: logis, goal: 'Attends la nuit devant le logis de la championne, au pied de la tour des orages.' },
      { kind: 'talk', who: 'tsubame', talk: 'kumo.tsubame.seuil', at: lieu('sky', -12, -4, 'Seuil du logis', { n: 1 }), goal: 'Frappe chez Tsubame. Laisse tes chaussures à droite.' },
      {
        kind: 'trial', game: 'fantome', at: logis, goal: 'Remets les choses de Tsubame là où elles ont envie d’être.',
        with: {
          name: 'Tsugumi',
          objects: [
            { name: 'Moitié de miroir', hint: 'Okinu dit que la championne se coiffe toujours en baissant la tête, comme si quelqu’un sautait derrière elle.', spot: 'au-dessus du lit, à hauteur de quelqu’un qui saute dessus' },
            { name: 'Deuxième peigne', hint: 'Kiku a vu la championne acheter un peigne, puis revenir en chercher un autre en disant qu’on allait encore se disputer.', spot: 'sur l’étagère de gauche, dents en l’air' },
            { name: 'Couverture rouge', hint: 'Omatsu lave deux couvertures par mois, et l’une des deux ne sent que l’armoire.', spot: 'côté mur, là où le lit n’est jamais défait' },
            { name: 'Ceinture d’élève', hint: 'Tokuji a remarqué deux clous près de la porte. La championne se sert de l’un et contourne l’autre.', spot: 'au clou de gauche' },
            { name: 'Vase affreux', hint: 'Bunzo a voulu le lui racheter pour égoutter des nouilles. Elle a répondu qu’il n’était pas à elle, et elle est restée la bouche ouverte.', spot: 'au milieu de la table, la bosse vers la fenêtre' },
          ],
          echo: [
            ['tsubame', 'Tu m’as eue au troisième échange. À gauche ! Évidemment. C’est toi qui la gardes, ma gauche.', joie],
            ['tsubame', 'Arrête de sauter sur le lit. Tu es championne depuis quatre heures, tiens-toi comme une championne.', joie],
            ['tsubame', 'Et tous ces noms, tout à l’heure ? Il a tonné, je n’ai eu que les trois premiers. Tu me diras la suite demain.', doute],
            ['tsubame', 'Je réchauffe la soupe. Deux bols. Et tu souffles sur le tien, cette fois. Trois fois ! Tu te brûles à tous les repas.'],
            ['tsubame', 'Tiens. On a sorti deux bols.', doute],
          ],
        },
      },
      { kind: 'talk', who: 'tsubame', talk: 'kumo.tsubame.diner', at: lieu('sky', -12, -4, 'Table de Tsubame', { n: 1 }), goal: 'La table est mise. Assieds-toi.' },
      { kind: 'talk', who: 'sena', talk: 'kumo.sena.verdict', at: lieu('sky', -5, -3.8, 'Banc du pied de la tour', { n: 1 }), goal: 'Quelqu’un tousse, dehors, sur un banc.' },
      { kind: 'wait', hour: 0, if: tard, at: logis, goal: 'Sena a dit d’aller dormir. Ferme les yeux jusqu’au matin, au pied de la tour.' },
    ],
    reward: [{ xp: 180 }, { money: 50 }],
  },
  'kumo.cloche': {
    kind: 'main', rank: 'A', title: 'La sans-rivale', hook: 'Combat 214. Tetsuji a taillé sa plume, et le ciel est noir.', if: { done: 'kumo.diner' },
    from: { who: 'kumo.tetsuji', talk: 'kumo.tetsuji.registre' },
    steps: [
      { kind: 'talk', who: 'sena', talk: 'kumo.sena.piste', goal: 'Sena a trois choses à te dire avant le combat.' },
      { kind: 'wait', hour: 1, at: { ...piste, name: 'Bord de la piste' }, goal: 'Le combat est retardé, le ciel descend. Attends ton tour au bord de la piste.' },
      { kind: 'talk', who: 'kumo.kinji', talk: 'kumo.kinji.couchees', at: lieu('arena', -3, 1.6, 'Porte des gradins'), goal: 'Darui prépare l’évacuation des gradins. Arrête Kinji au bord de la piste.' },
      { kind: 'trial', game: 'sanctuaire', at: { ...piste, name: 'Couronne des gradins' }, goal: 'Relève les pointes autour des gradins avant que la foudre choisisse quelqu’un.', with: { rooms: ['poids', 'echo', 'lumiere'], twist: 'tour' } },
      { kind: 'fight', foe: 'kumo.tsubame', at: piste, goal: 'Elle t’attend au milieu de la piste, sous la pluie. Combat 214.' },
      { kind: 'talk', who: 'tsubame', talk: 'kumo.tsubame.flaque', at: piste, goal: 'Tsubame n’a pas quitté la piste. Va la rejoindre.' },
      {
        kind: 'walk', who: 'sena', to: lieu('sky', -6, 0, 'Escalier de la tour des orages', { n: 1, r: 4 }), goal: 'Monte à la tour des orages avec Sena. Une respiration par palier.',
        lines: [
          ['sena', 'Attends. On passe après la dame au panier.'],
          ['hero', 'Ce sont les cordes de Yasuke.'],
          ['sena', 'Toutes. En travers. Il compte les gens tout bas, regarde sa bouche. Allez, à nous. Tiens-toi.', epuise],
          ['sena', 'Et je monte à la tour. Ne discute pas.'],
          ['hero', 'Quatre cents marches.'],
          ['sena', 'Un palier, une respiration.'],
          ['sena', 'Et un nom. Dis-m’en un.'],
          ['hero', 'Toraji. Il tirait trop à droite.'],
          ['sena', 'Toraji. Cinquante.', epuise],
          ['hero', 'Yohei. Il économisait la ficelle.'],
          ['sena', 'Yohei. Cent. Radin.', epuise],
          ['hero', 'Hama. Elle avait froid.'],
          ['sena', 'Hama. Cent… cinquante. Boutonne-toi.', epuise],
          ['hero', 'Tu es toute blanche.'],
          ['sena', 'C’est la craie. Tais-toi. Monte.', ruse],
          ['sena', 'Trois cent douze. Je m’arrête.', pres('épuisé')],
          ['hero', 'Il en reste quatre-vingt-huit.'],
          ['sena', 'Un autre jour. Vas-y. Serre fort.', pres('peine')],
        ],
      },
      {
        kind: 'find', leave: true, goal: 'Lie le battant avec la corde de Yasuke, avant le prochain coup de tonnerre.', do: [{ take: 'kumo-corde' }, { bell: 'kumo' }],
        spots: [
          { at: lieu('sky', 1, 0.4, 'Dernière marche', { n: 1 }), name: 'Anneaux dans le bronze', note: 'Des anneaux de corde affleurent sous le métal, comme des cailloux sous la glace. Au onzième, un brin de laine n’a pas fondu.' },
          { at: lieu('sky', -2.4, -4, 'Flanc gauche de la cloche', { n: 1 }), name: 'Bracelet à gauche', note: 'Un bracelet d’entraînement, un peu à l’écart. Quelqu’un a gravé dedans, au clou, un petit vase tout de travers.' },
          { at: lieu('sky', 4.4, -3.6, 'Sous la cloche', { n: 1 }), name: 'Battant', note: 'Trente et une boucles, passées une à une. À la dernière, il cesse de bouger. Dehors, l’orage continue, mais ce n’est plus que de la pluie et du bruit.' },
        ],
      },
      { kind: 'talk', who: 'tsubame', talk: 'kumo.tsubame.craie', at: lieu('court', -5, 0.2, 'Devant le grand Tableau'), goal: 'Tsubame attend devant le Tableau. Maintenant, un nom peut servir.' },
      { kind: 'talk', who: 'kumo.masae', talk: 'kumo.masae.decide', goal: 'Fumie est sortie sur son perron. Toute la ville est là.' },
      { kind: 'talk', who: 'sena', talk: 'kumo.sena.chaise', at: lieu('court', -5.5, -4, 'Bord de la foule'), goal: 'Sena fend la foule avec une chaise. Va au-devant d’elle.' },
      { kind: 'talk', who: 'kumo.masae', talk: 'kumo.masae.chaise', goal: 'La chaise est devant Fumie. Reste près d’elles.' },
      { kind: 'wait', hour: 2, at: lieu('court', -3, 0.6, 'Pied du grand Tableau', { r: 5 }), goal: 'Personne ne veut rentrer le premier. Reste avec eux jusqu’à la nuit.' },
    ],
    reward: [{ xp: 300 }, { money: 60 }],
  },
}

export const items = {
  'kumo-corde': { name: 'Corde aux trente et une boucles', kind: 'key', text: 'Trente et une tailles de gens. La onzième est doublée de laine.' },
  'kumo-ruban': { name: 'Ruban jaune', kind: 'key', text: 'Mâché à un bout. Il allait par deux.' },
  'kumo-cordelette': { name: 'Cordelette aux trente-deux nœuds', kind: 'key', text: 'Le pouce l’a rendue lisse. Le dernier nœud est à l’écart, et à l’envers.' },
  'kumo-ceinture': { name: 'Ceinture de la tour', kind: 'key', text: 'Une clé est cousue dans la doublure. Elle a marqué le cuir. Elle n’a jamais connu la serrure.' },
  'kumo-laine': { name: 'Brin de laine', kind: 'gear', slot: 'charme', stats: { vie: 12, garde: 1 }, price: 60, text: 'Un bout de la onzième boucle, noué par Yasuke. Avec un tour de trop, pour faire joli.' },
}

export const foes = {
  'kumo.tsubame': {
    name: 'Tsubame, la sans-rivale', person: 'tsubame', school: 'dance', level: 9, boss: true,
    fate: 'reste au milieu de la piste, les pieds dans l’eau, et trouve ça confortable',
    intro: 'kumo.tsubame.garde', half: 'kumo.tsubame.porte', win: 'kumo.tsubame.tombee', lose: 'kumo.tsubame.debout',
  },
}
