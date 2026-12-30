// Le port de brume, au coin des quais : avant la cloche, pendant l'histoire, après.
import { rue } from '../kumo/voix.js'
const joie = { mood: 'joie' }, peine = { mood: 'peine' }, doute = { mood: 'doute' }, peur = { mood: 'peur' }, ruse = { mood: 'ruse' }, colere = { mood: 'colère' }, epuise = { mood: 'épuisé' }
const pres = (mood) => ({ mood, shot: 'close' })
const quai = { is: ['kiri.choix', 'quai'] }, large = { is: ['kiri.choix', 'large'] }
const medaille = (quete, n) => ({ is: ['epreuve.' + quete, n] })

export const talks = {
  ...rue('kiri.rue.nao.bord', 'nao', [
    [
      ['nao', 'Ici Nao, je passe à droite.', joie],
      ['nao', 'Tu as vu ? Le monsieur a dit « pardon, madame » à la bitte d’amarrage derrière moi.', ruse],
      ['hero', 'Tu progresses.'],
      ['nao', 'Hier, il avait salué un seau.', peine],
    ],
    [
      ['nao', 'À bord, on m’appelle Courrier. Le chat du cuisinier s’appelle Courrier aussi.'],
      ['hero', 'Et quand on appelle, qui vient ?'],
      ['nao', 'On a eu une discussion. Il a gagné. Il a de meilleurs arguments aux pattes.', ruse],
    ],
    [
      ['nao', 'Elle triche toujours avec le rouge, Mio ?', doute],
      ['hero', 'Contre le mur.'],
      ['nao', 'Pauvre mur. Il ne sait pas dans quoi il s’est lancé.', peine],
    ],
  ], [
    [{ is: ['kiri.lettre', 'laisse'] }, [['nao', 'L’autre soir, pour la lettre, je changeais de sujet.', doute], ['hero', 'J’avais remarqué.'], ['nao', 'Et tu as quand même regardé la lanterne.', peine], ['hero', 'Elle avait le menton.', joie]]],
    [{ is: ['kiri.lettre', 'insiste'] }, [['nao', 'Ne me demande rien, je m’entraîne. J’ai essayé de le dire au chat, en marchant, pour la lettre.', doute], ['hero', 'Et ?'], ['nao', 'Il est parti au milieu. Je ne lui en veux pas, c’était le mauvais bout.', peine]]],
    [{ is: ['kiri.nao', 'colere'] }, [['nao', 'Tu m’en veux encore ?', doute], ['hero', 'Encore un peu.'], ['nao', 'D’accord. Préviens-moi quand ça passe. Je marche à côté en attendant, je ne ferai pas de bruit.', peine], ['nao', 'Enfin. Un peu de bruit.', ruse]]],
    [{ is: ['kiri.nao', 'clochette'] }, [['nao', 'Fais-la tinter. Un seul coup.', doute], ['hero', 'Comme ça ?'], ['nao', 'Comme ça. C’est bête, un bruit qui te connaît.', pres('peine')]]],
  ]),
  ...rue('kiri.rue.nao.muette', 'nao', [
    [
      ['nao', 'J’ai dit mon nom au poissonnier, hier. Ce matin, il l’avait encore.', joie],
      ['nao', 'Il l’a gardé toute la nuit ! Avec les maquereaux ! Je sens un peu, tu ne trouves pas ?', joie],
    ],
    [
      ['nao', 'On m’a bousculé et on m’a dit « pardon, Nao ». J’ai rebousculé trois personnes, pour vérifier.', joie],
      ['hero', 'Et alors ?'],
      ['nao', 'La troisième m’a mis une tape. En m’appelant par mon nom. Meilleure tape de ma vie.', joie],
    ],
  ]),
  ...rue('kiri.rue.nao.fini', 'nao', [
    [
      ['nao', 'J’avais des sacs entiers de lettres sans adresse. Maintenant, derrière chacune, il y a une porte. Je fais la navette avec le relais.', joie],
      ['nao', 'Kaede appelle ça une corvée. Elle a cousu mon nom sur le sac. Avec le fil qui restait.', peine],
    ],
    [
      ['nao', 'J’ai livré une carte d’anniversaire de sept ans de retard. La dame l’a lue debout, dans sa farine.'],
      ['hero', 'Elle a pleuré ?'],
      ['nao', 'Elle m’a fait goûter le gâteau. Il était de ce matin. Elle en fait un tous les ans, à la même date, et elle ne savait pas pour qui.', peine],
    ],
    [
      ['nao', 'À bord, le chat s’appelle toujours Courrier. On a signé un accord. Il garde le nom, je garde les lettres.', joie],
      ['hero', 'Il a signé ?'],
      ['nao', 'Avec la patte. En plein sur mon paragraphe des sardines.', ruse],
    ],
  ], [
    [quai, [['nao', 'Gohei et Mankichi se sont regardés deux heures sans rien trouver à dire.', doute], ['nao', 'Puis ils se sont disputés sur le sel. C’est reparti comme si de rien n’était. J’ai failli applaudir.', joie]]],
    [large, [['nao', 'J’ai regardé la voile jusqu’à ce que ce soit un point. Après, un point que j’inventais.', peine], ['nao', 'Ils reviennent samedi. Exprès. Tu te rends compte ? Personne ne revenait jamais exprès.', joie]]],
  ]),

  ...rue('kiri.rue.passeur.ponton', 'passeur', [
    {
      say: [
        ['passeur', 'Trois pas sur votre gauche, je vous prie. La planche est pourrie. Je l’ai notée il y a quatre ans.'],
        ['hero', 'Merci. Vous travaillez ici ?'],
        ['passeur', 'J’y passe.'],
      ],
      pick: [
        { text: 'Et comment on vous appelle ?', to: 'nom', do: { set: ['kiri.ponton', 'nom'] } },
        { text: 'Quatre ans, et personne ne l’a réparée ?', to: 'planche', do: { set: ['kiri.ponton', 'planche'] } },
      ],
      suites: {
        nom: { say: [['passeur', 'Doucement, si possible. La brume répète tout.', doute]] },
        planche: { say: [['passeur', 'Il faudrait signaler la chose à quelqu’un, et que ce quelqu’un s’en souvienne. J’ai préféré rester à côté.', ruse]] },
      },
    },
    [
      ['passeur', 'Ce bouton est à vous. Quatre trous, fil bleu. Vous l’avez perdu près de la troisième bitte.'],
      ['hero', 'Vous ramassez tout ce qui tombe ?'],
      ['passeur', 'Tout ce que personne ne cherche.'],
    ],
  ]),
  ...rue('kiri.rue.passeur.compte', 'passeur', [
    [
      ['passeur', 'Il y a du café. Vous le prenez sans sucre, et vous faites semblant d’aimer ça.'],
      ['hero', 'Ça se voit ?'],
      ['passeur', 'J’ai sucré.', ruse],
    ],
    [
      ['passeur', 'Vingt-six lignes par page. Je n’ai pas choisi ce carnet exprès.'],
      ['passeur', 'Je crois. Il faudrait que je sache qui l’a acheté.', doute],
    ],
  ], [
    [{ is: ['kiri.ponton', 'planche'] }, [['passeur', 'Quelqu’un a réparé la planche, cette nuit. Quatre clous, dont un de travers.'], ['hero', 'Je n’ai jamais su planter un clou.'], ['passeur', 'Non. Mais il tient. Je l’ai noté.', joie]]],
    [{ is: ['kiri.ponton', 'nom'] }, [['passeur', 'Le premier soir, vous m’avez demandé comment on m’appelle.'], ['passeur', 'J’ai cherché, depuis. On m’appelle « s’il vous plaît ». On m’appelle « là, la barque ». C’est déjà bien.', peine]]],
  ]),
  ...rue('kiri.rue.eikichi.seuil', 'kiri.eikichi', [
    [
      ['kiri.eikichi', 'Eikichi. Bonjour. Pardon, je l’ai peut-être déjà dit. Eikichi.', joie],
      ['hero', 'Bonjour, Eikichi.'],
      ['kiri.eikichi', 'Oui. Voilà. Comme ça. Vous pourriez, si ça ne vous ennuie pas… Non. Une fois, c’est très bien.', pres('peine')],
    ],
    [
      ['kiri.eikichi', 'Je connais tous les courants de la côte. Ce matin, j’ai demandé mon chemin pour aller à la cuisine.', doute],
      ['hero', 'Elle vous l’a indiqué ?'],
      ['kiri.eikichi', 'Elle m’a pris par la manche. La maison est petite, vous savez. Nous avons mis longtemps.', joie],
    ],
    [
      ['kiri.eikichi', 'J’avais préparé une phrase pour chacun des vingt-cinq. Au premier, j’ai lu celle du quatrième.', peur],
      ['kiri.eikichi', 'Il a ri. J’ai rangé les phrases.', peine],
    ],
  ], [
    [{ all: [{ not: 'cloche.suna' }, { not: 'cloche.iwa' }] }, [
      ['kiri.eikichi', 'J’ai dit aux deux du palier que la porte était ouverte. Ils m’ont répondu que, chez eux, elle ne l’était pas encore.', peine],
      ['kiri.eikichi', 'Alors ils réparent l’escalier. Je n’avais pas remarqué qu’il était cassé.', doute],
    ]],
    [{ flag: 'cloche.suna' }, [
      ['kiri.eikichi', 'Le jeune homme du palier est rentré chez lui. Il a plié sa couverture, et corrigé mon registre. Neuf fautes.'],
      ['kiri.eikichi', 'La dixième, il l’a seulement entourée. C’était mon nom. Il me manquait un i.', joie],
    ]],
    [quai, [['kiri.eikichi', 'Je les salue dans l’ordre de la liste. Certains ferment la porte.'], ['kiri.eikichi', 'Je passe au suivant. Et je reviens le lendemain, à la même heure. Je suis un homme de registre.', peine]]],
    [large, [['kiri.eikichi', 'Compas a laissé un mot, avant d’appareiller. « On t’a gardé un banc. Rame d’abord ici. »'], ['kiri.eikichi', 'J’ai répondu par écrit. J’ai signé. J’ai raté le K. J’ai recommencé onze fois, pour le plaisir.', joie]]],
  ]),

  ...rue('kiri.rue.osen.annonce', 'kiri.osen', [
    [
      ['kiri.osen', 'Je vais te confier un secret !', ruse],
      ['kiri.osen', 'Pourquoi tout le marché s’est arrêté ?', doute],
    ],
    [
      ['kiri.osen', 'Le cabillaud baisse ! La marée monte ! Kansuke a mis son manteau à l’envers !', joie],
      ['hero', 'C’est une annonce, ça ?'],
      ['kiri.osen', 'La dernière était gratuite !', ruse],
    ],
    [
      ['kiri.osen', 'Ici Osen, je m’arrête, je mange, et je suis de mauvaise humeur jusqu’au coin !', colere],
    ],
  ], [
    [medaille('kiri.brume', 3), [['kiri.osen', 'On me dit que tu as suivi un géant dans la purée sans te cogner une seule fois ! J’ai dû l’annoncer !', joie], ['hero', 'C’était censé être discret.'], ['kiri.osen', 'C’est ce que j’ai annoncé !', joie]]],
    [medaille('kiri.brume', 1), [['kiri.osen', 'Quatorze personnes m’ont signalé quelqu’un qui demandait pardon à des poteaux !', ruse], ['kiri.osen', 'J’ai crié ta description. Avec tendresse !', joie]]],
    [{ rank: 2 }, [['kiri.osen', 'Place à l’insigne !', joie], ['hero', 'Un peu moins fort, peut-être.'], ['kiri.osen', 'Place à l’insigne ! Qui est timide !', ruse]]],
  ]),
  ...rue('kiri.rue.osen.fini', 'kiri.osen', [
    [
      ['kiri.osen', 'Vingt-cinq noms. J’ai cru que la voix lâcherait au douzième.', epuise],
      ['kiri.osen', 'Elle a lâché au dernier. Je venais de finir. Elle est bien élevée.', peine],
    ],
    [
      ['kiri.osen', 'Les soirs de purée, tiens ta lanterne à hauteur du front ! Que les autres voient qu’il y a quelqu’un dessous !', joie],
      ['kiri.osen', 'C’est la nouvelle consigne ! C’est moi qui l’ai trouvée ! Je l’ai criée deux fois !', ruse],
    ],
    [
      ['kiri.osen', 'Le capitaine veut que j’annonce qu’il a ri ! J’ai demandé un témoin !', joie],
      ['hero', 'Il y en avait un ?'],
      ['kiri.osen', 'Une mouette ! C’est maigre ! Je l’annonce sous réserve !', ruse],
    ],
  ], [
    [{ done: 'kiri.voix' }, [['kiri.osen', 'Hier soir, au coin des tonneaux, quelqu’un a crié « Ici, bonsoir Osen ! » Je n’ai pas reconnu la voix.', joie], ['kiri.osen', 'Je n’ai pas répondu tout de suite. J’avais quelque chose dans le brouillard.', peine]]],
  ]),

  ...rue('kiri.rue.tamae.et', 'kiri.tamae', [
    [
      ['kiri.tamae', 'Ici Tamae, et… Attention à l’escabeau.'],
      ['hero', 'Et quoi ?'],
      ['kiri.tamae', 'Et rien. C’est une toux. Elle attend poliment que j’aie fini mon nom.', doute],
    ],
    [
      ['kiri.tamae', 'La septième fume. La neuvième boude. Celle du coin n’éclaire aucune porte, et je l’allume quand même.'],
      ['hero', 'Pourquoi ?'],
      ['kiri.tamae', 'Quelqu’un paie l’huile. On ne laisse pas une lanterne payée dans le noir.', doute],
    ],
  ], [
    [{ done: 'kiri.lanterne' }, [['kiri.tamae', 'Ce matin, la lanterne de trop débordait. Six personnes y ont mis de l’huile dans la nuit.'], ['kiri.tamae', 'J’ai dû éponger la bonté du quartier avec un seau.', joie]]],
  ]),
  ...rue('kiri.rue.tamae.fini', 'kiri.tamae', [
    [
      ['kiri.tamae', 'Ici Tamae, et Eikichi.', joie],
      ['hero', 'Il n’y a personne au coin.'],
      ['kiri.tamae', 'Je sais. C’est pour le mur. Il en a supporté, des moitiés.', pres('peine')],
    ],
    [
      ['kiri.tamae', 'Il range les tasses par ordre d’arrivée. Il plie le linge comme un procès-verbal.'],
      ['kiri.tamae', 'Et dans le couloir, il me dit « après vous ». Dix ans que j’attends, et il me dit « après vous ».', peine],
      ['kiri.tamae', 'Alors je passe. Il faut bien que quelqu’un commence.', joie],
    ],
    [
      ['kiri.tamae', 'Il m’a classé mes mèches. Par longueur, et puis par mérite.', doute],
      ['hero', 'Par mérite ?'],
      ['kiri.tamae', 'La septième a reçu un avertissement écrit. Depuis, elle fume beaucoup moins.', joie],
    ],
  ]),

  ...rue('kiri.rue.gennai.reglement', 'kiri.gennai', [
    [
      ['kiri.gennai', 'Nom. Côté. Motif.'],
      ['hero', '{nom}. À droite. Je me promène.'],
      ['kiri.gennai', 'Ce n’est pas un motif.', colere],
      ['kiri.gennai', 'Mettez « inspection des pavés ». Je n’ai rien dit.', ruse],
    ],
    [
      ['hero', 'Vous avez mal aux mains ?'],
      ['kiri.gennai', 'Elles sont en règle.', doute],
    ],
  ], [
    [{ rank: 3 }, [['kiri.gennai', 'Insigne reconnu. Vous circulez sans motif, désormais.'], ['kiri.gennai', 'Gardez-en un quand même, sur vous. Certains soirs, un motif, ça tient chaud.', peine]]],
  ]),
  ...rue('kiri.rue.gennai.mains', 'kiri.gennai', [
    [
      ['kiri.gennai', 'J’ai mis des gants. Puis des gants par-dessus. La nuit, elles tournent quand même.', epuise],
      ['hero', 'Elles tournent quoi ?'],
      ['kiri.gennai', 'Vous le savez. Moi, je suis obligé de vous croire.', peine],
    ],
    [
      ['kiri.gennai', 'J’ai relu le journal du port, à la page de la tempête. Belle écriture. Pas une rature.'],
      ['kiri.gennai', 'J’ai pensé : ce jeune homme ira loin. Puis j’ai vu que c’était la mienne.', pres('peine')],
    ],
  ]),
  ...rue('kiri.rue.gennai.fini', 'kiri.gennai', [
    [
      ['kiri.gennai', 'J’ai proposé trois dates pour mon jugement. On m’a répondu de tenir la lanterne pendant le déchargement.', doute],
      ['kiri.gennai', 'Je l’ai tenue jusqu’au matin. Personne n’est venu me la reprendre. C’était peut-être ça.', peine],
    ],
    [
      ['kiri.gennai', 'Nom. Côté.'],
      ['hero', 'Et le motif ?'],
      ['kiri.gennai', 'Supprimé. On passe parce qu’on passe.', joie],
    ],
    [
      ['kiri.gennai', 'J’ai raccourci le règlement. Il tient sur une demi-page.'],
      ['hero', 'Et l’autre moitié ?'],
      ['kiri.gennai', 'Je l’ai encadrée. Elle est très propre.', joie],
    ],
  ], [
    [quai, [['kiri.gennai', 'La chaîne reste au fond. J’apprends à Kansuke à s’en servir. Seulement dans un sens.'], ['kiri.gennai', 'La tendre, il a su tout de suite. La baisser vite, ça se travaille. Nous le faisons tous les matins.', peine]]],
    [large, [['kiri.gennai', 'J’ai signé leur sortie. C’est le premier papier dont j’aie relu la signature avec plaisir.', joie], ['kiri.gennai', 'Samedi, je signe l’entrée. J’ai déjà taillé la plume.', joie]]],
  ]),

  ...rue('kiri.rue.compas.brasses', 'kiri.compas', [
    [
      ['kiri.compas', 'Tu es à deux brasses et demie. À deux, je te donne un seau.'],
      ['hero', 'Et à trois ?'],
      ['kiri.compas', 'À trois, tu es du port, et on ne se parle pas.', peine],
    ],
    [
      ['kiri.compas', 'Par les arêtes du hareng, qui a noué cette horreur ?', colere],
      ['kiri.compas', 'C’est moi. À mieux y regarder, c’est du beau travail.', ruse],
    ],
    [
      ['kiri.compas', 'Tous les matins, la Mâchoire vient vérifier que notre nœud est réglementaire. Tous les soirs, j’en change.', ruse],
      ['hero', 'Pourquoi ?'],
      ['kiri.compas', 'Il a l’air de s’ennuyer, ce garçon.', joie],
    ],
  ]),
  ...rue('kiri.rue.compas.nom', 'kiri.compas', [
    [
      ['kiri.compas', 'Otaké. Je le dis le matin, juste avant de lire le baromètre.'],
      ['hero', 'Il tient ?'],
      ['kiri.compas', 'Mieux que le baromètre. Mais il n’y a que toi et la mouette pour l’avoir entendu.', peine],
    ],
    [
      ['kiri.compas', 'J’ai voulu signer le livre de bord. « O », et puis ma main a écrit « Compas ». Elle a pris des habitudes, la carpe.', doute],
    ],
  ]),
  ...rue('kiri.rue.compas.fini', 'kiri.compas', [
    [
      ['kiri.compas', 'À l’école, ils ont remis mon nom sur le cahier des pilotes. Première de classe.', joie],
      ['kiri.compas', 'J’ai corrigé la note. Elle était d’un point trop basse. Uméko a boudé jusqu’à la marée.', ruse],
    ],
    [
      ['kiri.compas', 'De ma porte au quai, il y a quarante et une brasses. Il y en avait trente-neuf.'],
      ['hero', 'La rue a grandi ?'],
      ['kiri.compas', 'Mes jambes ont raccourci, morue. Mais merci.', joie],
    ],
    [
      ['kiri.compas', 'Le bottier m’a dit bonjour par mon nom, ce matin. En fixant ma botte.', ruse],
      ['hero', 'Et vous avez répondu ?'],
      ['kiri.compas', 'À son marteau. Il ne faut pas brusquer ces bêtes-là.', joie],
    ],
  ], [
    [quai, [['kiri.compas', 'Je dors à terre. Rien ne bouge. C’est effrayant.', peur], ['kiri.compas', 'La voisine m’a entendue tourner. Elle a posé le lit sur une planche ronde. Je ne lui avais rien demandé.', joie]]],
    [large, [['kiri.compas', 'On appareille ce soir, on revient samedi. Je l’ai écrit au tableau. « Samedi. »'], ['kiri.compas', 'Par les arêtes. Je n’avais jamais eu à calculer un retour.', joie]]],
    [{ done: 'kiri.robe' }, [['kiri.compas', 'La robe tire bien, en foc. Un peu de dentelle au vent. L’autre navire a cru qu’on se mariait.', joie]]],
  ]),

  ...rue('kiri.rue.cuisine.radis', 'kiri.cuisine', [
    [
      ['kiri.cuisine', 'Ne t’inquiète pas. C’est les radis.', peine],
      ['hero', 'Ça ne pique pas, un radis.'],
      ['kiri.cuisine', 'Non. Mais il a une petite racine toute seule. Regarde-la.', peine],
    ],
    [
      ['kiri.cuisine', 'Goûte. Il manque quelque chose. J’ai essayé le citron, le gingembre, la prière.', doute],
      ['hero', 'Et ?'],
      ['kiri.cuisine', 'Le citron, c’était bien.', joie],
    ],
    [
      ['kiri.cuisine', 'Le chat gris a goûté ma soupe. Il a réfléchi, et il a poussé le bol vers Compas.', doute],
      ['hero', 'C’est mauvais signe ?'],
      ['kiri.cuisine', 'Elle l’a fini. Je ne sais plus lequel des deux croire.', joie],
    ],
  ], [
    [medaille('kiri.noms', 3), [['kiri.cuisine', 'Ton service, l’autre soir. Pas un bol en retard. J’ai pleuré dans l’évier, mais de fierté.', joie]]],
    [medaille('kiri.noms', 1), [['kiri.cuisine', 'La dame au turbot a reçu le bol du monsieur aux huîtres. Le monsieur a reçu l’éponge.', doute], ['kiri.cuisine', 'Il en a redemandé. On ne saura jamais.', ruse]]],
  ]),
  ...rue('kiri.rue.cuisine.fini', 'kiri.cuisine', [
    [
      ['kiri.cuisine', 'Ce qui manquait, dans la soupe, c’était quelqu’un pour me dire qu’elle est trop salée.', joie],
      ['kiri.cuisine', 'On me l’a dit onze fois depuis ce matin. J’ai repris du poids.', joie],
    ],
    [
      ['kiri.cuisine', 'Je m’appelle Gohei. Ça me fait drôle dans la bouche. Comme un noyau.'],
      ['hero', 'On s’habitue ?'],
      ['kiri.cuisine', 'Je ne le recrache pas, en tout cas.', joie],
    ],
    [
      ['kiri.cuisine', 'J’ai repris une anguille chez Oshima. Quatre la pièce, comme avant. J’ai crié au vol.', joie],
      ['hero', 'Elle l’a mal pris ?'],
      ['kiri.cuisine', 'Elle m’a embrassé sur les deux joues, et c’est passé à cinq.', joie],
    ],
  ], [
    [quai, [['kiri.cuisine', 'Mankichi m’appelle toute la journée. « Gohei ! » Je sors, je dis quoi. Il dit : « Rien ! »', joie], ['kiri.cuisine', 'J’épluche plus vite, comme ça je suis libre pour le prochain rien.', peine]]],
    [large, [['kiri.cuisine', 'J’ai deux cuisines, maintenant. Une qui bouge et une qui m’attend.'], ['kiri.cuisine', 'Je me trompe de tiroir dans les deux.', joie]]],
  ]),

  ...rue('kiri.rue.mousse.mots', 'kiri.mousse', [
    {
      say: [
        ['kiri.mousse', 'Donne un mot de la terre ferme. Un que je n’ai pas.', joie],
      ],
      pick: [
        { text: 'Escalier.', to: 'escalier', do: { set: ['kiri.mousse.mot', 'escalier'] } },
        { text: 'Voisin.', to: 'voisin', do: { set: ['kiri.mousse.mot', 'voisin'] } },
        { text: 'Grenier.', to: 'grenier', do: { set: ['kiri.mousse.mot', 'grenier'] } },
      ],
      suites: {
        escalier: { say: [['kiri.mousse', 'Je connais. C’est une échelle qui a peur.', ruse]] },
        voisin: { say: [['hero', 'Quelqu’un qui habite à côté, et qu’on n’a pas choisi.'], ['kiri.mousse', 'Ah, ça. On en a vingt-cinq.', joie]] },
        grenier: { say: [['hero', 'La pièce du haut. On y met ce qu’on ne veut ni garder ni jeter.'], ['kiri.mousse', 'Nous, on appelle ça le navire.', peine]] },
      },
    },
    [
      ['kiri.mousse', 'J’ai essayé « chaussée ». J’ai dit à un monsieur : je suis très bien chaussée.'],
      ['hero', 'Tu es pieds nus.'],
      ['kiri.mousse', 'Il a dit ça aussi. Il est revenu avec des bottes. J’aime bien ce mot.', joie],
    ],
    [
      ['kiri.mousse', 'Toi, ton nom, on te l’a donné quand ? Dès le début ? Direct ?', doute],
      ['hero', 'Je crois, oui.'],
      ['kiri.mousse', 'La chance.', pres('peine')],
    ],
  ]),
  ...rue('kiri.rue.mousse.mikan', 'kiri.mousse', [
    [
      ['kiri.mousse', 'Ici Mikan, je passe à gauche !', joie],
      ['hero', 'Tu vas où ?'],
      ['kiri.mousse', 'Nulle part. C’était pour le dire.', joie],
    ],
    [
      ['kiri.mousse', 'Orin dit que c’est un fruit. J’en ai mangé un. C’était bizarre. Mais poli.', doute],
      ['kiri.mousse', 'J’ai gardé la peau. Il y a mon nom dedans, d’une certaine façon.', joie],
    ],
    [
      ['kiri.mousse', 'J’ai signé le livre de bord. Compas dit que les lettres débordent.'],
      ['kiri.mousse', 'C’est exprès. Comme ça, si on l’efface, il restera les bords.', ruse],
    ],
    [
      ['kiri.mousse', 'À l’école des brouillards, la dame m’a mise au troisième rang, à côté de Stratus.', joie],
      ['hero', 'Stratus, c’est le chat.'],
      ['kiri.mousse', 'Il a de meilleures notes que moi. Il ne fait pas grincer sa craie.', ruse],
    ],
  ], [
    [{ is: ['kiri.mousse.mot', 'voisin'] }, [['kiri.mousse', 'J’en ai un, de voisin ! Un vrai ! Il a tapé sur le mur parce que je chantais !', joie], ['kiri.mousse', 'J’ai tapé aussi. On a tapé toute la soirée. Il est très gentil.', joie]]],
    [{ is: ['kiri.mousse.mot', 'grenier'] }, [['kiri.mousse', 'J’ai visité un grenier. Il y avait un berceau, une rame et un chapeau de quelqu’un.'], ['kiri.mousse', 'La dame a tout descendu. Elle a dit qu’elle avait besoin de la place. Elle pleurait, mais elle descendait.', peine]]],
    [{ is: ['kiri.mousse.mot', 'escalier'] }, [['kiri.mousse', 'J’ai dormi en haut d’un escalier. C’est une échelle qui a peur, mais on peut s’asseoir dessus. Je retire ce que j’ai dit.', joie]]],
  ]),
  ...rue('kiri.rue.mousse.fini', 'kiri.mousse', [
    [
      ['kiri.mousse', 'Ils ont tous retrouvé le leur. Moi, je n’en avais pas à perdre.'],
      ['hero', 'Tu voudrais lequel ?'],
      ['kiri.mousse', 'Je lis les étiquettes, au marché. J’ai failli prendre « Demi-tarif ».', ruse],
    ],
    [
      ['kiri.mousse', 'La terre, la nuit, ça ne fait aucun bruit. Je me lève pour vérifier qu’on n’a pas coulé.', doute],
    ],
    [
      ['kiri.mousse', 'J’ai appris « propriétaire ». C’est quelqu’un qui a une porte, et qui a peur pour elle.', ruse],
      ['hero', 'Qui t’a expliqué ça ?'],
      ['kiri.mousse', 'Le monsieur chez qui je suis entrée. Il criait, mais il articulait bien.', joie],
    ],
  ]),

  ...rue('kiri.rue.voile.mat', 'kiri.voile', [
    [
      ['kiri.voile', 'Nous, on va très bien ! Nous, c’est moi. Il n’y a que moi. On s’y fait !', joie],
    ],
    [
      ['hero', 'Quand tu te bats, tu laisses ton côté droit ouvert.'],
      ['kiri.voile', 'Toujours ! Il y a quelqu’un, là.', joie],
      ['kiri.voile', 'Il y avait quelqu’un. J’ai gardé la place, elle n’est pas grande.', pres('peine')],
    ],
    [
      ['kiri.voile', 'Trois notes, et la dernière monte. Chez nous, on répondait.'],
      ['hero', 'Et ici ?'],
      ['kiri.voile', 'Les mouettes essaient. Elles n’ont pas l’oreille, mais elles ont du cœur.', ruse],
    ],
  ]),
  ...rue('kiri.rue.tsugumi.prenom', 'kiri.tsugumi', [
    [
      ['kiri.tsugumi', 'Tsugumi ! Ça m’est revenu une nuit, debout sur la vergue. J’ai failli tomber de mon propre nom !', joie],
    ],
    [
      ['kiri.tsugumi', 'Nous avons… J’ai faim. Nous… Oh, et puis zut. Je mange pour deux, ça règle la question.', ruse],
    ],
    [
      ['kiri.tsugumi', 'Si mon nom est revenu, c’est que quelqu’un l’a dit, là-haut. À voix haute.', doute],
      ['kiri.tsugumi', 'Je n’arrête pas de me demander sur quel ton.', pres('peur')],
    ],
  ]),

  ...rue('kiri.rue.kansuke.porte', 'kiri.kansuke', [
    [
      ['kiri.kansuke', 'On ne passe pas. C’est écrit.'],
      ['hero', 'Où ça ?'],
      ['kiri.kansuke', 'Là. Par là. Dans ce coin-là. Il fait doux, non, pour la saison ?', peur],
    ],
    [
      ['kiri.kansuke', 'On m’a donné une pancarte neuve. Elle est bien. Elle a une belle forme.', joie],
      ['hero', 'Elle est à l’envers.'],
      ['kiri.kansuke', 'C’est pour les gens qui viennent de l’autre côté.', ruse],
    ],
    [
      ['kiri.kansuke', 'Un monsieur m’a demandé l’heure. J’ai répondu qu’on ne passait pas.', doute],
      ['hero', 'Il voulait passer ?'],
      ['kiri.kansuke', 'Non. Alors on a discuté. C’est la meilleure garde que j’aie faite.', joie],
    ],
  ]),
  ...rue('kiri.rue.kansuke.fini', 'kiri.kansuke', [
    [
      ['kiri.kansuke', 'Uméko m’apprend les lettres. Le B a deux ventres. Le D n’en a qu’un, il a moins mangé.', joie],
    ],
    [
      ['kiri.kansuke', 'J’ai lu « poisson frais » tout seul. Sur l’étal. Mankichi a dit que tout le monde le sait. Moi, je ne le savais pas par écrit.', joie],
    ],
    [
      ['kiri.kansuke', 'Hier soir, à l’auberge, j’ai lu le menu. En entier, à voix haute, les prix compris.', joie],
      ['hero', 'Et vous avez pris quoi ?'],
      ['kiri.kansuke', 'Rien. Quand j’ai eu fini, c’était fermé.', joie],
    ],
  ], [
    [{ is: ['kiri.kansuke', 'lu'] }, [['kiri.kansuke', 'Le papier que tu m’as lu, au treuil. J’ai voulu le relire moi-même. Ça m’a pris trois soirs.', peine], ['kiri.kansuke', 'C’est aussi affreux qu’avec ta voix. Mais maintenant, je sais ce que je garde.', pres('peine')]]],
    [{ is: ['kiri.kansuke', 'tu'] }, [['kiri.kansuke', 'Tu m’avais dit que le papier du treuil était long et ennuyeux. Uméko me l’a lu.', doute], ['kiri.kansuke', 'C’était gentil. Ne le refais pas.', peine]]],
  ]),

  ...rue('kiri.rue.mankichi.prix', 'kiri.mankichi', [
    [
      ['kiri.mankichi', 'Cabillaud, quatre ! Maquereau, deux !', joie],
      ['kiri.mankichi', '(Je ne dors pas très bien, en ce moment.)', pres('peine')],
      ['kiri.mankichi', 'Crevettes, trois la poignée !', joie],
    ],
    [
      ['hero', 'Et le gros, là ?'],
      ['kiri.mankichi', 'Pas à vendre ! Il est à quelqu’un !', colere],
      ['kiri.mankichi', '(Je ne sais pas à qui. Si tu trouves, tu me dis.)', doute],
    ],
    [
      ['kiri.mankichi', 'Bar, dix-huit ! Il vous regarde droit dans les yeux, ce bar !', colere],
      ['hero', 'Il est mort.'],
      ['kiri.mankichi', '(Ça ne l’a jamais gêné pour vendre.)', ruse],
    ],
  ]),
  ...rue('kiri.rue.mankichi.fini', 'kiri.mankichi', [
    [
      ['kiri.mankichi', 'Maquereau, deux ! Cabillaud, quatre !', joie],
      ['kiri.mankichi', '(J’ai dormi neuf heures.)', joie],
      ['kiri.mankichi', 'Neuf, les huîtres ! Pardon ! Six !', doute],
    ],
    [
      ['kiri.mankichi', '(Ma sœur gardait sa chaise. Elle disait : c’est pour poser le linge.)', peine],
      ['kiri.mankichi', 'Sardines ! Fraîches ! Elles ne savent pas encore qu’elles sont là !', joie],
    ],
    [
      ['hero', 'Ils sont frais, vos maquereaux ?'],
      ['kiri.mankichi', 'Frais ? Ils demandent encore l’heure !', joie],
      ['kiri.mankichi', '(Pas celui du bout. Il est d’hier. Je l’aime bien, je n’arrive pas à le vendre.)', doute],
    ],
  ], [
    [{ is: ['kiri.soupe', 'bol'] }, [['kiri.mankichi', '(Il a gardé mon bol. Celui du rideau. Il refuse de le laver.)', peine], ['hero', 'Il est propre, vous avez passé le pain.'], ['kiri.mankichi', '(C’est ce que je lui ai dit ! Il m’a répondu qu’il l’avait vu, et qu’il ne discuterait pas.)', joie]]],
    [{ is: ['kiri.soupe', 'rouget'] }, [['kiri.mankichi', 'Rouget, six ! Et pas deux pour six !', colere], ['hero', 'Quelqu’un a demandé ?'], ['kiri.mankichi', '(Lui. Tous les matins. Il fait la queue exprès.)', joie]]],
    [quai, [['kiri.mankichi', 'Gohei !', joie], ['hero', 'Un problème ?'], ['kiri.mankichi', '(Non. Je vérifie qu’il répond.)', peine]]],
    [large, [['kiri.mankichi', 'Le plus beau, je le garde pour samedi !', joie], ['kiri.mankichi', '(Samedi. Tu te rends compte ? Je sais quel jour. Je sais pour qui.)', joie]]],
  ]),

  ...rue('kiri.rue.orin.four', 'kiri.orin', [
    [
      ['kiri.orin', 'Un pain rond bien cuit mais pas trop, ça fera deux, et vous alliez dire que ça sent bon.', joie],
      ['hero', 'Ça sent…'],
      ['kiri.orin', 'Bon. Merci. Suivant !', ruse],
    ],
    [
      ['kiri.orin', 'Ma mère faisait une encoche par habitué, dans la planche. J’en nettoie une tous les matins et je ne sais pas à qui elle est.', doute],
      ['kiri.orin', 'C’est la plus profonde. Il devait avoir très faim.', peine],
    ],
    [
      ['kiri.orin', 'Vous, vous avez la tête de quelqu’un qui…', doute],
      ['hero', 'Qui a faim ?'],
      ['kiri.orin', 'C’est moi qui finis les phrases ici rendez-moi la mienne !', colere],
    ],
  ]),
  ...rue('kiri.rue.orin.fini', 'kiri.orin', [
    [
      ['kiri.orin', 'Le nom de ma mère est sur le four ! En grand ! Il y a toujours été ! C’était sous la farine !', joie],
      ['kiri.orin', 'Huit ans que je dis qu’il faut nettoyer. Ne riez pas.', peine],
    ],
    [
      ['kiri.orin', 'Ils viennent tous me demander « comme avant ». Je n’étais pas là, avant. J’avais douze ans, je mangeais la pâte.', doute],
      ['hero', 'Et vous faites comment ?'],
      ['kiri.orin', 'Je les laisse goûter, je regarde leur tête, j’ajuste. On y est presque.', joie],
    ],
    [
      ['kiri.orin', 'Le grand dit que ça manque de sel et le greffier a trouvé une faute sur mon enseigne et la navigatrice veut des croûtes plus droites, on n’a jamais eu autant de clients pénibles !', joie],
      ['hero', 'Vous avez l’air contente.'],
      ['kiri.orin', 'Je suis débordée !', joie],
    ],
  ], [
    [{ flag: 'kiri.mikan' }, [['kiri.orin', 'La petite entre, elle dit son nom, j’attends, je dis le mien. Après seulement, on parle pain.'], ['kiri.orin', 'C’est la seule cliente dont je ne finis pas les phrases.', pres('joie')]]],
  ]),

  ...rue('kiri.rue.nobue.jour', 'kiri.nobue', [
    [['kiri.nobue', 'Mmh. Qui a laissé le soleil allumé ?', epuise], ['hero', 'Il est midi.'], ['kiri.nobue', 'C’est bien ce que je lui reproche.', colere]],
    [['kiri.nobue', 'Je dors. Vous êtes un rêve, et vous parlez trop fort.', epuise]],
    [
      ['kiri.nobue', 'Depuis quelque temps, mon escalier se compte tout seul. À voix haute. Jusqu’à cent douze, et il recommence.', colere],
      ['kiri.nobue', 'Et la marée ronfle. Un ronflement jeune. Je n’ose pas me renseigner.', ruse],
    ],
  ]),
  ...rue('kiri.rue.nobue.nuit', 'kiri.nobue', [
    [
      ['kiri.nobue', 'Une longue, une courte. Ça veut dire : je vous vois.'],
      ['hero', 'Et la réponse ?'],
      ['kiri.nobue', 'Une courte, une longue. « Tant mieux. »', peine],
      ['kiri.nobue', 'Ils disent toujours « bien reçu ». Jamais « tant mieux ».', peine],
    ],
    [
      ['kiri.nobue', 'Hier, un caboteur m’a fait une courte. Juste une. J’ai rougi.', joie],
      ['kiri.nobue', 'C’était peut-être un marin qui fermait sa lanterne. Je ne veux pas le savoir.', ruse],
    ],
    [
      ['kiri.nobue', 'J’ai lu l’histoire d’une gardienne qui a épousé un capitaine à force de signaux, et un beau soir, il a fini par accoster.', joie],
      ['hero', 'Et c’était bien ?'],
      ['kiri.nobue', 'Il ne parlait qu’en courtes. Elle a rallumé.', ruse],
    ],
  ]),
  ...rue('kiri.rue.nobue.fini', 'kiri.nobue', [
    [
      ['kiri.nobue', 'J’ai tressé une mèche neuve. Plus grosse. Le port d’en face a protesté contre la lumière.', joie],
      ['kiri.nobue', 'C’est leur premier mot. Je les croyais éteints.', doute],
    ],
    [
      ['kiri.nobue', 'La salle du bas ne sonne plus. J’entends la mer, à la place. Elle a une voix plus grave que prévu.', joie],
    ],
    [
      ['kiri.nobue', 'On m’a invitée à dîner, en ville, à midi, avec du soleil partout. J’ai gardé ma lanterne, par prudence.', joie],
      ['hero', 'Et le repas ?'],
      ['kiri.nobue', 'Je me suis endormie dans la soupe. Il paraît que j’ai été charmante.', ruse],
    ],
  ], [
    [{ flag: 'cloche.iwa' }, [
      ['kiri.nobue', 'La demoiselle du palier est rentrée chez elle. Elle a laissé un mot sur la dernière marche : « Cent douze. Vérifié. »'],
      ['kiri.nobue', 'Je monte en comptant tout haut, maintenant. C’est moins raide.', peine],
    ]],
    [medaille('kiri.phare', 3), [['kiri.nobue', 'Le soir de la grande marée, vous teniez la barre d’une main. J’ai tout vu.', joie], ['kiri.nobue', 'J’ai fait trois longues. Ça ne veut rien dire du tout. C’était l’émotion.', joie]]],
    [medaille('kiri.phare', 1), [['kiri.nobue', 'Vous avez trouvé tous les rochers de la passe. Un par un.', doute], ['kiri.nobue', 'Je les croyais moins nombreux. J’ai corrigé la carte. Vous êtes en remerciement.', ruse]]],
  ]),

  ...rue('kiri.rue.tasuke.semelles', 'kiri.tasuke', [
    [
      ['kiri.tasuke', 'Bord intérieur usé. Tu reviens souvent sur tes pas.'],
      ['kiri.tasuke', 'Bonjour.', doute],
    ],
    [
      ['kiri.tasuke', 'Vingt-cinq paires au mur. Payées, cirées, jamais retirées.'],
      ['hero', 'Ils ont dû oublier.'],
      ['kiri.tasuke', 'On oublie un parapluie. On n’oublie pas ses pieds.', doute],
    ],
    [
      ['kiri.tasuke', 'Le monsieur, là-bas. Ses semelles descendent la rue tous les jours, et elles ne la remontent jamais.', doute],
      ['hero', 'C’est possible, ça ?'],
      ['kiri.tasuke', 'Il rentre avec Ichibei. Il y a de la vase sur le talon.', ruse],
    ],
  ], [
    [{ rank: 2 }, [['kiri.tasuke', 'Ta foulée a pris du poids. On t’a donné quelque chose à porter.'], ['kiri.tasuke', 'Je te mets un clou de plus au talon. Pour l’insigne.']]],
  ]),
  ...rue('kiri.rue.tasuke.fini', 'kiri.tasuke', [
    [
      ['kiri.tasuke', 'Vingt-quatre ressemelages en une semaine. Je cloue les initiales. J’appuie plus fort qu’avant.', epuise],
    ],
    [
      ['kiri.tasuke', 'Un marin s’est assis là. Il a posé ses bottes, il a retourné la gauche, il a passé le pouce sur les clous.'],
      ['kiri.tasuke', 'Il est resté tout l’après-midi. Je n’ai pas fait payer le tabouret.', peine],
    ],
    [
      ['kiri.tasuke', 'J’ai posé un miroir sur le comptoir, à hauteur de tête. Pour m’entraîner sur quelqu’un de patient.', doute],
      ['hero', 'Ça marche ?'],
      ['kiri.tasuke', 'Il baisse les yeux avant moi.', ruse],
    ],
  ], [
    [{ done: 'kiri.bottes' }, [['kiri.tasuke', 'Le mur est nu. Du coup, hier, j’ai regardé un visage. Quatre secondes.', doute], ['hero', 'Et ?'], ['kiri.tasuke', 'Il y avait des yeux.', pres('joie')]]],
  ]),

  ...rue('kiri.rue.ofuji.epingles', 'kiri.ofuji', [
    [['kiri.ofuji', 'Ne bouge pas j’ai sept épingles et une seule patience.', colere]],
    [['kiri.ofuji', 'Une maison une lanterne c’est la règle et il y en a une de trop et je ne dirai pas que je sais laquelle.', ruse], ['hero', 'Laquelle ?'], ['kiri.ofuji', 'Lève le bras.', doute]],
    [
      ['kiri.ofuji', 'Tu as pris un demi-doigt depuis l’autre jour et tu ne m’as rien dit et il faut que je l’apprenne par un ourlet.', colere],
    ],
  ]),
  ...rue('kiri.rue.ofuji.fini', 'kiri.ofuji', [
    [
      ['kiri.ofuji', 'Vingt-quatre manteaux à reprendre ils ont tous maigri des épaules, et le vingt-cinquième personne ne le réclame alors je l’ai repassé et je l’ai pendu devant.', peine],
    ],
    [
      ['kiri.ofuji', 'Une dame est venue faire élargir un manteau d’homme tout mangé aux mites et l’homme est entré derrière elle et le manteau allait.', joie],
      ['kiri.ofuji', 'J’ai avalé une épingle façon de parler.', ruse],
    ],
    [
      ['kiri.ofuji', 'Le bottier m’a dit bonjour en me regardant et j’ai cherché une heure ce que j’avais sur la figure.', doute],
      ['hero', 'Et c’était quoi ?'],
      ['kiri.ofuji', 'Rien c’était ma figure.', joie],
    ],
  ], [
    [large, [['kiri.ofuji', 'J’ai bordé la grande voile et Cuisine a peint l’oiseau dessus et il voulait une aigrette.'], ['hero', 'C’est réussi ?'], ['kiri.ofuji', 'C’est un canard on le voit de très loin et personne ne dira rien.', joie]]],
    [{ done: 'kiri.lanterne' }, [['kiri.ofuji', 'Pour l’huile de la lanterne ce n’est pas moi et si c’est moi c’était une fois par semaine et la règle est la règle.', ruse]]],
  ]),

  ...rue('kiri.rue.ichibei.barque', 'kiri.ichibei', [
    [['kiri.ichibei', 'Mon frère va dire que… Non ! Je ne veux pas l’entendre !', colere], ['hero', 'Il est à l’autre bout de la ville.'], ['kiri.ichibei', 'Il allait dire qu’il va pleuvoir. Il est insupportable.', ruse]],
    [['kiri.ichibei', 'On ne se parle plus. Il est au courant. Je le lui ai fait dire deux fois.', peine]],
  ]),
  ...rue('kiri.rue.ichibei.fini', 'kiri.ichibei', [
    [['kiri.ichibei', 'Au croisement, maintenant, on tire au sort. Il triche pour me laisser passer.', joie], ['kiri.ichibei', 'Je triche mieux que lui. On est restés vingt minutes.', joie]],
    [['kiri.ichibei', 'Il a dit qu’il… Vas-y, qu’est-ce qu’il a dit ?'], ['hero', 'Que tu avais raison pour la pluie.'], ['kiri.ichibei', 'Il ne peut pas me laisser être en colère cinq minutes !', joie]],
  ]),
  ...rue('kiri.rue.nihei.barque', 'kiri.nihei', [
    [['kiri.nihei', 'Non, Ichibei, ce n’est pas la lune, c’est la lanterne du marché.'], ['hero', 'Il n’est pas là.'], ['kiri.nihei', 'Il l’a dit hier. J’y ai réfléchi.', doute]],
    [['kiri.nihei', 'Dis-lui que je ne lui parle pas. Avec ce ton-là, s’il te plaît. Un peu plus triste, à la fin.', peine]],
  ]),
  ...rue('kiri.rue.nihei.fini', 'kiri.nihei', [
    [['kiri.nihei', 'Il t’a dit que je triche ? C’est faux. Je le laisse croire que je triche.', ruse], ['kiri.nihei', 'Comme ça, il triche aussi, et il est content. Ne lui dis pas.', joie]],
    [['kiri.nihei', 'Oui, Ichibei, il va pleuvoir.', joie], ['hero', 'Il l’a dit quand, ça ?'], ['kiri.nihei', 'Il va le dire demain. Je prends de l’avance.', joie]],
  ]),

  ...rue('kiri.rue.umeko.brouillards', 'kiri.umeko', [
    [['kiri.umeko', 'Celui-ci, c’est Coton. Bon élève, un peu épais. Derrière, c’est Traînard. Traînard, on ferme la porte !', colere]],
    [['kiri.umeko', 'Vous venez de marcher dans Buée.'], ['hero', 'Pardon, Buée.'], ['kiri.umeko', 'Elle boude. Elle s’évaporera dès que vous aurez le dos tourné. C’est son caractère.', joie]],
    [
      ['kiri.umeko', 'Un zéro. La brume de ce matin n’était pas prête, on voyait encore les toits d’en face. Je ne note pas les brouillons.', colere],
      ['hero', 'Je ne vois plus la porte.'],
      ['kiri.umeko', 'Voilà. Quand elle veut, elle peut.', joie],
    ],
  ], [
    [{ rank: 2 }, [['kiri.umeko', 'Un insigne. Très bien. Ici, tout le monde a la même appréciation en sortant : « doit se moucher ».', ruse]]],
  ]),
  ...rue('kiri.rue.umeko.fini', 'kiri.umeko', [
    [['kiri.umeko', 'Kansuke confond le B et le D. Le brouillard devient « drouillard ».', joie], ['kiri.umeko', 'J’ai regardé par la fenêtre. Certains matins, c’est assez juste.', ruse]],
    [['kiri.umeko', 'Il est venu un petit nouveau, au large. Très clair, très poli. On voyait la côte d’en face à travers.', doute], ['kiri.umeko', 'Il y avait des gens dessus. Debout. Ils nous regardaient aussi.', pres('peur')]],
  ], [
    [{ done: 'kiri.debarquer' }, [['kiri.umeko', 'Otaké est passée voir son nom dans le cahier. Elle est restée polie une minute.'], ['kiri.umeko', 'Puis elle a corrigé mes tables de marées. Toutes. À l’encre. J’étais furieuse, j’ai pleuré sur Coton, il s’est mis à pleuvoir.', joie]]],
  ]),

  ...rue('kiri.rue.oshima.hanche', 'kiri.oshima', [
    [['kiri.oshima', 'Oshima, quatre-vingt-un ans, hanche gauche. Le temps va changer.']],
    [['kiri.oshima', 'Oshima, toujours quatre-vingt-un ans. Tu cherches ton chemin ou tu me fais la cour ?', ruse], ['hero', 'Le phare, c’est par où ?'], ['kiri.oshima', 'Dommage. À droite.', joie]],
    [
      ['kiri.oshima', 'Oshima, quatre-vingt-un ans. J’ai six poids pour ma balance, et il y en a un d’honnête.', ruse],
      ['hero', 'Lequel ?'],
      ['kiri.oshima', 'Celui que je prends quand on me regarde.', joie],
    ],
  ], [
    [{ rank: 3 }, [['kiri.oshima', 'Oshima, quatre-vingt-un ans. J’ai connu trois insignes comme le tien. J’en ai épousé un.', joie], ['kiri.oshima', 'Très brave. Il rangeait mal.', ruse]]],
  ]),
  ...rue('kiri.rue.oshima.fini', 'kiri.oshima', [
    [['kiri.oshima', 'Oshima, quatre-vingt-un ans, et vingt-cinq voisins que j’avais sautés en comptant.'], ['kiri.oshima', 'Ça ne tire pas sur la hanche, tiens. C’est plus haut.', peine]],
    [['kiri.oshima', 'Oshima, quatre-vingt-deux ans depuis ce matin.', joie], ['hero', 'Joyeux anniversaire !'], ['kiri.oshima', 'Il y avait du monde. Ça faisait longtemps que la table n’avait pas été trop petite.', joie]],
  ]),

  ...rue('kiri.rue.rino.quai', 'rino', [
    [
      ['rino', 'Ils toussent tous du même côté. La brume entre par le quai, et ils tournent la tête.', doute],
      ['rino', 'Je leur ai conseillé de changer de trottoir. Ils ont tous annoncé leur changement de trottoir en même temps.', epuise],
    ],
    [
      ['rino', 'Les marins du bout, j’ai regardé leurs mains. Ils se recousent entre eux. Ils se coupent les cheveux entre eux.'],
      ['hero', 'C’est courant, en mer.'],
      ['rino', 'Ils sont à quai depuis des semaines. Il y a un barbier à vingt pas.', peine],
    ],
  ], [
    [{ done: 'kiri.quai' }, [['rino', 'Alors c’est lui, Nao. J’ai commencé par les chaussures. Il porte les chaussettes de quelqu’un d’autre.'], ['rino', 'Il m’a fait rire en moins d’une minute. Tu aurais pu prévenir.', joie]]],
    [{ done: 'kiri.passeur' }, [['rino', 'Ton rameur a une épaule qui ne guérira pas. Il rame depuis trop longtemps, et toujours tout seul.', peine], ['rino', 'Je lui ai laissé un baume. Il m’a rendu la monnaie. Je ne lui avais rien demandé.', doute]]],
    [{ any: [{ is: ['kumo.route.corde', 'coupe'] }, { is: ['kumo.route.corde', 'mains'] }, { is: ['kumo.route.corde', 'troisieme'] }] }, [
      ['rino', 'Il y a deux amarres, sur ce navire. Tu les as comptées en arrivant, et moi aussi.', peine],
      ['hero', 'Elles sont solides.'],
      ['rino', 'Oui. Et il n’y a personne au bout. J’ai vérifié quand même.', doute],
    ]],
  ]),
  ...rue('kiri.rue.rino.fini', 'rino', [
    [
      ['rino', 'Vingt-cinq pouls en une matinée. Tous trop rapides.'],
      ['hero', 'Tu as prescrit quoi ?'],
      ['rino', 'Rien. Il y avait quelqu’un qui leur tenait l’autre main. J’ai trouvé que ça suffisait.', peine],
    ],
    [
      ['rino', 'La doyenne m’a donné sa hanche à écouter. Je n’écoute pas les hanches. J’ai écouté quand même.', joie],
      ['hero', 'Elle disait quoi ?'],
      ['rino', 'Beau temps.', joie],
    ],
  ], [
    [{ not: { done: 'liens.rino' } }, [['rino', 'J’ai demandé au bottier s’il avait cloué d’autres initiales, il y a longtemps. Pour quelqu’un de passage.', doute], ['hero', 'Lesquelles ?'], ['rino', 'Je ne sais pas. Je voulais voir s’il allait hésiter.', peine]]],
  ]),
}
