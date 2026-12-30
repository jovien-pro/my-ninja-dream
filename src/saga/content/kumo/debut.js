// La deuxième ligne, le côté ouvert, dix gants gauches, quatrième sur quatre.
const lieu = (ward, ahead, side, name, more) => ({ site: 'kumo', ward, ahead, side, name, ...more })

export const talks = {
  // 1. La deuxième ligne
  'kumo.bunzo.reclamation': { who: 'kumo.bunzo', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.bunzo', 'Toi, avec le sac ! Tu es courrier. Ne nie pas, la bretelle t’a creusé l’épaule.'],
        ['kumo.bunzo', 'Goûte. Oignon doux, os de chèvre, quatre heures de patience. Les gens ferment les yeux, d’habitude.', { mood: 'ruse' }],
        ['hero', 'C’est bon.'],
        ['kumo.bunzo', 'C’est bon ! Et tu sais ce que tu viens d’avaler ? La troisième soupe de la ville.', { mood: 'colère' }],
        ['hero', 'Troisième, c’est déjà bien.'],
        ['kumo.bunzo', 'Première, Mumé. Soit. Je mâche, j’avale. Troisième, Bunzo. Et au milieu ? Vas-y, lis l’ardoise. Qui est deuxième ?'],
        ['hero', 'Je ne vois personne.', { mood: 'doute' }],
        ['kumo.bunzo', 'Personne ! J’ai été battu par une marmite vide ! Tu imagines le goût que ça a, une marmite vide ?', { mood: 'colère' }],
        ['kumo.bunzo', 'Je veux une réclamation, portée par un courrier. Quand je l’apporte moi-même, la dame du Tableau appelle ça une visite.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'J’écris « scandale » en haut ?', to: 'scandale' },
        { text: 'On pourrait commencer par « s’il vous plaît ».', to: 'politesse' },
        { text: 'Mon sac est plein, aujourd’hui.', to: 'refus' },
      ],
    },
    scandale: { say: [['kumo.bunzo', 'En haut, en bas, et dans la marge. Avec deux n. Avec deux n, ça mijote plus longtemps.', { mood: 'joie' }]], to: 'sac', do: [{ set: ['kumo.plainte', 'scandale'] }, { start: 'kumo.deuxieme' }] },
    politesse: { say: [['kumo.bunzo', 'S’il vous… Tu crois ? Bon. Mais tout petit. Comme le sel : on doit le deviner, pas le voir.', { mood: 'doute' }]], to: 'sac', do: [{ set: ['kumo.plainte', 'politesse'] }, { start: 'kumo.deuxieme' }] },
    sac: {
      say: [
        ['kumo.bunzo', 'Je la range moi-même. Tiens, tu en as déjà une, au fond. « À », un trou, « arène des cimes ». Tu as renversé ta gourde dessus ?'],
        ['hero', 'Elle dormait au relais, dans la boîte des adresses impossibles. Le cachet a dix ans.'],
        ['kumo.bunzo', 'Un mot, un trou, un mot. C’est mon ardoise, ça.', { mood: 'peur' }],
        ['kumo.bunzo', 'Va lire les autres tableaux. Les escaliers, l’arène. Si je suis le seul à qui on fait ce coup-là, je ferme. Je le dis chaque année, mais là, j’ai un témoin.', { mood: 'ruse' }],
      ],
      do: { give: 'kumo-pli-blanc' },
    },
    refus: { say: [['kumo.bunzo', 'Plein de quoi ? De lettres d’amour, je parie. Elles tiennent chaud moins longtemps que ma soupe. Repasse. Je serai encore troisième.', { mood: 'peine' }]] },
  } },

  'kumo.kiku.saute': { who: 'kumo.kiku', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.kiku', 'Recule. Encore un peu. Ton ombre mord sur le concours des ombres, et elle est en train de le gagner.', { mood: 'colère' }],
        ['hero', 'Vous classez les ombres ?'],
        ['kumo.kiku', 'De midi à midi et quart. Après, elles trichent. Bonjour ! Kiku, craieuse. Le Tableau est à tout le monde, les fautes d’orthographe sont à moi.', { mood: 'joie' }],
        ['hero', 'J’apporte une réclamation. De Bunzo.'],
        ['kumo.kiku', '« Troizième soupe. » Avec un z. Il sait que ça me fait mal, il le fait exprès.', { mood: 'peine' }],
        ['kumo.kiku', 'Et « scandale », trois fois, avec deux n. À la troisième, la plume a traversé.', { if: { is: ['kumo.plainte', 'scandale'] } }],
        ['kumo.kiku', 'Et là, sous la tache de bouillon, tout petit… « s’il vous plaît » ? Bunzo ? Il est malade ?', { mood: 'peur', if: { is: ['kumo.plainte', 'politesse'] } }],
      ],
      to: 'saute',
    },
    saute: {
      say: [
        ['hero', 'J’ai lu trois tableaux. Il n’y a de deuxième nulle part.'],
        ['kumo.kiku', 'Évidemment. On saute le deux.'],
        ['hero', 'Pourquoi ?'],
        ['kumo.kiku', 'Parce qu’on l’a toujours sauté. Toi, dans un escalier, tu touches toutes les marches ?'],
        ['hero', 'Toujours depuis quand ?'],
        ['kumo.kiku', 'Depuis que j’ai la clé de la réserve. J’ai usé trois ardoises, depuis. Des ardoises, pas des craies. Les craies, je leur dis à peine bonjour.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'À l’arène, il y a un tas de craie sous la ligne vide.', to: 'tas' },
        { text: 'Et si on y écrivait « personne » ?', to: 'personne' },
      ],
    },
    tas: { say: [['kumo.kiku', 'Défaut d’ardoise. La craie glisse, elle ne prend pas. J’ai changé la craie, j’ai changé l’ardoise. J’ai essayé au blanc d’œuf, j’ai eu des fourmis.']], to: 'pomme', do: { set: ['kumo.craie', 'tas'] } },
    personne: { say: [['kumo.kiku', '« Personne », avec deux n, sur mon Tableau ? Et puis la craie ne prend pas, sur cette ligne-là. J’ai essayé au blanc d’œuf, j’ai eu des fourmis.']], to: 'pomme', do: { set: ['kumo.craie', 'personne'] } },
    pomme: {
      say: [
        ['hero', 'Vous vouliez y mettre quel nom ?'],
        ['kumo.kiku', 'J’avais l’échelle. La craie neuve. Le bras levé. Et je suis redescendue manger une pomme.', { mood: 'peur', shot: 'close' }],
        ['kumo.kiku', 'Elle était bonne. Ne me regarde pas comme ça, j’ai de la craie dans les cils, je le vois quand même.', { mood: 'doute' }],
        ['hero', 'Et la réclamation ?'],
        ['kumo.kiku', 'Il faut un rang pour réclamer. Un rang en quelque chose. Même pour s’asseoir à l’arène, il en faut un.'],
        ['hero', 'J’ai une belle ombre.'],
        ['kumo.kiku', 'Une ombre donne droit à un verre d’eau. L’épreuve des escaliers part dans dix minutes, juste là. Cours, et ne regarde pas la chèvre dans les yeux.', { mood: 'ruse' }],
      ],
    },
  } },

  'kumo.kiku.rang': { who: 'kumo.kiku', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.kiku', 'Quatrième sur quatre ! Félicitations ! C’est beau, c’est carré, ça se trace tout seul.', { mood: 'joie' }],
        ['kumo.kiku', 'Et sans vomir. Le dernier courrier a vomi. Premier de sa catégorie, d’ailleurs.', { if: { is: ['epreuve.kumo.deuxieme', 3] } }],
        ['kumo.kiku', 'Tu as fini sur les mains. J’ai failli ouvrir une catégorie.', { if: { is: ['epreuve.kumo.deuxieme', 1] } }],
        ['hero', 'On était trois.'],
        ['kumo.kiku', 'Oui.'],
        ['hero', 'La chèvre, la vieille dame, et moi. Trois.'],
        ['kumo.kiku', 'Première, la chèvre. Troisième, madame Otoyo, elle connaît la rampe. Quatrième, toi. Un, trois, quatre. Où est le problème ?'],
      ],
      pick: [
        { text: 'Entre le un et le trois.', to: 'trou', do: { set: ['kumo.escalier', 'trou'] } },
        { text: 'Nulle part. Quatrième, ça me va.', to: 'prend', do: { set: ['kumo.escalier', 'prend'] } },
      ],
    },
    trou: { say: [['kumo.kiku', 'Tu ne vas pas t’y mettre aussi.', { mood: 'peur' }]], to: 'essai' },
    prend: { say: [['kumo.kiku', 'Enfin quelqu’un de raisonnable ! Bunzo devrait en prendre de la graine.', { mood: 'joie' }], ['kumo.kiku', 'Tu l’as dit en regardant l’ardoise. Entre le un et le trois. Ne fais plus ça.', { mood: 'doute' }]], to: 'essai' },
    essai: {
      say: [
        ['kumo.kiku', 'J’ai demandé au balayeur de l’arène, pour ton tas de craie. Il en sort un seau par mois. C’est beaucoup, un seau, pour un défaut d’ardoise.', { mood: 'doute', shot: 'close', if: { is: ['kumo.craie', 'tas'] } }],
        ['kumo.kiku', 'Pendant que tu courais, j’ai essayé ton « personne ». En minuscules, dans la colonne de l’arène. Même « personne », ça ne tient pas.', { mood: 'peur', shot: 'close', if: { is: ['kumo.craie', 'personne'] } }],
        ['hero', 'Et Bunzo ?'],
        ['kumo.kiku', 'Réclamation enregistrée, corrigée, refusée. Dis-le-lui doucement, c’est l’heure où il goûte.'],
        ['kumo.kiku', 'Voilà ton carton. Le combat deux cent treize est ce soir. Au dernier banc avant la côte, il y a une petite qui les a tous vus. Pose-lui ta question. À moi, tu me donnes faim.', { mood: 'ruse' }],
      ],
    },
  } },

  'kumo.sena.banc': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [
        ['sena', 'Tu l’as vue aussi.'],
        ['hero', 'Pardon ?'],
        ['sena', 'La ligne. Assieds-toi. Deuxième planche. La première pince.'],
        ['sena', 'Au tableau de l’arène. Les gens lisent le nom du haut. Toi, tu lisais dessous. Longtemps.', { mood: 'doute' }],
        ['hero', 'Dessous, il n’y a rien.'],
        ['sena', 'Voilà. Moi, c’est Sena. Je classe les bancs. Celui-ci est douzième. Vue sur un mur, un clou. Mais c’est le dernier avant la côte.', { mood: 'ruse' }],
        ['hero', '{nom}. Je porte le courrier. Et j’en ai un qui ressemble à ta ligne.'],
      ],
      to: 'pli',
    },
    pli: {
      say: [
        ['sena', '« À », rien, « arène des cimes ». Pose-le bien à plat.'],
        ['sena', 'Sept lettres.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Comment tu sais ?'],
        ['sena', 'Avec l’ongle. Tiens, essaie. Non, l’autre bord.'],
        ['hero', 'Comme Tsubame.'],
        ['sena', 'Le sien ne risque rien. Il est écrit partout. Même sur les assiettes.'],
        ['hero', 'Chez moi, un matin, un pupitre était vide. On m’a dit qu’il l’avait toujours été.', { mood: 'peine' }],
        ['sena', 'Et c’était vrai ?'],
        ['hero', 'L’encre était fraîche. Il s’appelait Nao. Je le cherche.', { if: { not: { done: 'kiri.quai' } } }],
        ['hero', 'L’encre était fraîche. Il s’appelait Nao. Je l’ai retrouvé, depuis. Sur le registre, la ligne est toujours blanche.', { if: { done: 'kiri.quai' } }],
        ['sena', 'Alors ce n’est pas moi qui suis bizarre.', { mood: 'joie', shot: 'close' }],
      ],
      to: 'cote',
    },
    cote: {
      say: [['sena', 'Viens voir un combat. Il commence dans quarante minutes. Il m’en faut trente-cinq pour monter.']],
      pick: [
        { text: 'Donne, je porte ton carnet.', to: 'carnet' },
        { text: 'On ira à ton rythme.', to: 'rythme' },
      ],
    },
    carnet: { say: [['sena', 'Le carnet, oui. Moi, non. Et tu ne l’ouvres pas.']], to: 'fin', do: { set: ['kumo.marche', 'carnet'] } },
    rythme: { say: [['sena', 'Mon rythme, c’est assise. Mais c’est gentil.', { mood: 'ruse' }]], to: 'fin', do: { set: ['kumo.marche', 'rythme'] } },
    fin: { say: [['sena', 'Dans la montée, je parle court. En haut, je me rattrape. Et ne me demande pas si ça va.']] },
  } },

  'kumo.sena.gradins': { who: 'sena', start: 'a', assis: { hero: 'sol', sena: 'sol' }, nodes: {
    a: {
      say: [
        ['kumo.tetsuji', 'Article six, silence. Combat deux cent treize. À droite, Tsubame, championne. À gauche, Magoroku, meunier, qui a signé la décharge.'],
        ['sena', 'Il a de la fièvre. Regarde ses oreilles. Elle tombe toujours sur des gens fatigués, c’est vexant pour elle.', { mood: 'doute' }],
        ['sena', 'Bon. Elle va reculer d’un pas. Pied gauche.'],
        ['hero', 'Elle recule.'],
        ['sena', 'Elle va lui dire bonsoir.'],
        ['tsubame', 'Bonsoir. On va vous faire tomber du côté du sable. Le gravier laisse des marques.'],
        ['hero', 'Elle le prévient ?'],
        ['sena', 'Elle prévient tout le monde. Ça n’a jamais aidé personne. Épaule, hanche, et il tape dans rien. Là.', { mood: 'ruse' }],
        ['hero', 'Tu l’as dit avant elle.'],
        ['sena', 'Deux cent douze combats dans mes carnets. À force, c’est une chanson.', { mood: 'joie' }],
        ['shinobi.bee', 'Et toi, tu connais le refrain. File-moi ton crayon.'],
        ['sena', 'Bee, si tu écris encore dans la marge…'],
        ['shinobi.bee', 'Je tape sur le banc. Épaule, hanche, esquive. Épaule, hanche, esquive. Épaule…'],
        ['hero', 'Tu t’arrêtes ?'],
        ['shinobi.bee', 'C’est là qu’il me manque une main. Écoute.'],
        ['sena', 'Attention, troisième échange. Ne la regarde pas, elle. Regarde à côté. À gauche.', { shot: 'wide' }],
        ['sena', 'Maintenant.', { mood: 'peur', shot: 'close' }],
        ['hero', 'C’est ouvert. Tout le côté. On y passerait une charrette.', { mood: 'peur' }],
        ['sena', 'Une demi-seconde. À chaque combat. Et elle n’a pas peur, de ce côté-là. Elle fait comme si c’était fermé.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'On dirait que quelqu’un doit passer par là.', to: 'attend' },
        { text: 'Elle a peut-être mal appris.', to: 'appris' },
      ],
    },
    attend: { say: [['sena', 'Qui ? Elle ne regarde jamais la porte. Quand on attend quelqu’un, on regarde la porte.', { mood: 'doute' }]], to: 'fin', do: { set: ['kumo.trou', 'attend'] } },
    appris: { say: [['sena', 'Une erreur, ça bouge. Celle-là est toujours au même endroit. Comme une marche.', { mood: 'doute' }]], to: 'fin', do: { set: ['kumo.trou', 'appris'] } },
    fin: {
      say: [
        ['hero', 'Pourquoi ils ne disent rien ?'],
        ['sena', 'Ils attendent qu’il se relève. Il met longtemps, celui-là.', { mood: 'doute' }],
        ['kumo.tetsuji', 'Victoire de Tsubame. Article sept, on applaudit debout. Article huit, les chèvres sortent les premières.', { assis: { hero: 'debout', sena: 'debout' } }],
        ['tsubame', 'Merci, monsieur Magoroku. On a passé un bon moment. Buvez du tilleul.'],
        ['sena', 'Elle salue devant. Et maintenant ?'],
        ['hero', 'Elle salue à gauche. Il n’y a personne, à gauche.', { mood: 'doute' }],
        ['sena', 'Deux cent treize.', { mood: 'peine' }],
        ['sena', 'C’est fini. Bunzo lui fait porter sa soupe à la porte. Regarde ses mains.'],
        ['hero', 'Deux bols.'],
        ['sena', 'Elle vit toute seule.', { mood: 'peine', shot: 'close' }],
      ],
      do: { bond: ['sena', 1] },
    },
  } },

  'kumo.bunzo.bols': { who: 'kumo.bunzo', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.bunzo', 'Alors ? Elle a pleuré, la craieuse ?'],
        ['hero', 'Enregistrée, corrigée, refusée.'],
        ['kumo.bunzo', 'Corrigée ?', { mood: 'peur' }],
        ['hero', 'Le z.'],
        ['kumo.bunzo', 'Il était exprès, le z.', { mood: 'peine' }],
        ['kumo.bunzo', 'Trois scandales, et elle n’a pas tremblé. J’aurais dû en mettre quatre.', { mood: 'colère', if: { is: ['kumo.plainte', 'scandale'] } }],
        ['kumo.bunzo', 'Et le « s’il vous plaît » ? Rien ? Je le savais. La politesse, ça allonge la sauce, c’est tout.', { mood: 'colère', if: { is: ['kumo.plainte', 'politesse'] } }],
      ],
      to: 'tabouret',
    },
    tabouret: {
      say: [
        ['kumo.bunzo', 'Assieds-toi. Pas sur ce tabouret. C’est celui des bols de la championne.'],
        ['hero', 'Elle en a pris deux, en sortant de l’arène.'],
        ['kumo.bunzo', 'Deux tous les soirs. Le plateau revient le lendemain. Un bol vide. Et un plein, froid, avec sa peau dessus.', { mood: 'doute' }],
        ['kumo.bunzo', 'Dix ans qu’on me rend un bol plein. Tu sais ce que ça fait, à un cuisinier ?', { mood: 'colère' }],
        ['hero', 'Vous lui avez demandé pourquoi ?'],
        ['kumo.bunzo', 'Elle a répondu : « On l’a trouvée très bonne. » On. C’est qui, on ? J’ai regardé derrière elle.', { mood: 'peur' }],
        ['kumo.bunzo', 'Et la cuillère du bol plein ? Propre. Posée à gauche. Toujours. Elle mange de la main droite, cette femme.', { mood: 'doute' }],
      ],
      pick: [
        { text: '[Goûter le bol plein]', to: 'goute' },
        { text: '[Laisser la cuillère où elle est]', to: 'laisse' },
      ],
    },
    goute: { say: [['kumo.bunzo', 'Froide, hein ? Et un peu fade. Ne fais pas cette tête, je ne rate jamais une soupe.']], to: 'fin', do: { set: ['kumo.bol', 'goute'] } },
    laisse: { say: [['kumo.bunzo', 'Moi non plus, je n’ose pas. Je lave la table autour.']], to: 'fin', do: { set: ['kumo.bol', 'laisse'] } },
    fin: {
      say: [
        ['kumo.bunzo', 'Tiens-moi le plateau, que je te montre. Deux bols, comme tous les soirs.'],
        ['hero', 'Deux pincées dans le premier. Une seule dans l’autre.', { mood: 'doute' }],
        ['kumo.bunzo', 'Quoi ? Où ça ? Tiens-le droit, tu me noies l’oignon.', { mood: 'peur' }],
      ],
    },
  } },

  // 2. Le côté ouvert
  'kumo.sena.carnets': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [
        ['sena', 'Attends. Six. Sept. Huit. Voilà. Bonjour.'],
        ['hero', 'Tu comptes quoi ?'],
        ['sena', 'Mes respirations. Dix-neuf par minute. Toi, dix-sept. Je sais, c’est impoli de compter chez les autres.', { mood: 'ruse' }],
        ['sena', 'Tu as dit que quelqu’un devait passer par là. À gauche. J’ai très mal dormi. Merci.', { if: { is: ['kumo.trou', 'attend'] } }],
        ['sena', 'Tu as dit « mal appris ». J’ai relu quatre carnets dans la nuit. Merci.', { if: { is: ['kumo.trou', 'appris'] } }],
        ['hero', 'Tu as trouvé quelque chose ?'],
        ['sena', 'Tiens. Onze carnets. Deux cent treize combats. Le premier est en dessins, j’avais six ans. Le gros patapouf, c’est l’arbitre.'],
        ['hero', 'Tu me les confies ? Tous ?'],
        ['sena', 'L’autre jour, tu as porté celui-ci sans l’ouvrir. J’avais mis un cheveu dedans. Il y est encore.', { mood: 'ruse', if: { is: ['kumo.marche', 'carnet'] } }],
        ['sena', 'L’autre jour, dans la côte, tu n’as pas soupiré. Les gens soupirent à la huitième marche. Même les gentils.', { mood: 'joie', if: { is: ['kumo.marche', 'rythme'] } }],
      ],
      to: 'calque',
    },
    calque: {
      say: [
        ['sena', 'J’ai décalqué ses pas. Un combat par feuille. Puis tous les combats sur une seule. Tiens-la contre le ciel.'],
        ['hero', 'À droite, c’est noir.'],
        ['sena', 'Et à gauche ?'],
        ['hero', 'Un blanc. Presque rond. Elle n’y a jamais posé le pied.', { mood: 'doute' }],
        ['sena', 'J’ai mesuré. Pour me contourner, moi, elle laisserait deux pieds. Pour toi, trois.'],
        ['hero', 'Et là ?'],
        ['sena', 'Deux et demi. Sur les deux cent treize.', { mood: 'peur', shot: 'close' }],
        ['sena', 'Elle s’entraîne dans la petite cour, derrière le sac de sable. Moi, avec mes carnets, on me voit venir. Vas-y pour moi.'],
      ],
      pick: [
        { text: 'Qu’est-ce que je cherche, là-bas ?', to: 'cherche' },
        { text: 'Pourquoi tu ne lui demandes pas, à elle ?', to: 'demande' },
        { text: 'Une autre fois. Mes jambes ne veulent plus.', to: 'refus' },
      ],
    },
    cherche: { say: [['sena', 'Ce qui est usé. C’est comme ça que j’ai appris les bancs.']], to: 'fin', do: [{ set: ['kumo.carnets', 'cherche'] }, { start: 'kumo.gauche' }] },
    demande: { say: [['sena', 'Je lui ai parlé, une fois. J’ai dit bonjour. Elle a dit : « On te salue. » J’ai mis trois jours à m’en remettre.', { mood: 'joie' }]], to: 'fin', do: [{ set: ['kumo.carnets', 'demande'] }, { start: 'kumo.gauche' }] },
    fin: {
      say: [
        ['sena', 'On ne les corne pas. On ne mange pas dessus. Le cinq est tombé dans une soupe, il est resté susceptible.'],
        ['sena', 'Et lis le combat 47 en dernier. J’ai écrit « Tokuji a glissé ». Depuis, je me demande. On ne glisse pas sur du sable sec.', { mood: 'doute' }],
      ],
      do: { give: 'kumo-carnets' },
    },
    refus: { say: [['sena', 'Les miennes non plus. On ferait un beau duo. Repasse.', { mood: 'ruse' }]] },
  } },

  'kumo.tokuji.mannequin': { who: 'kumo.tokuji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.tokuji', 'Je ne, je ne pleure pas. C’est la sueur. Elle sort par là, chez moi.', { mood: 'colère' }],
        ['hero', 'Vous êtes Tokuji ? Combat 47 ?'],
        ['kumo.tokuji', 'Qui t’a, qui t’a donné ce numéro ?', { mood: 'peur' }],
        ['hero', 'Sena. C’est écrit que vous avez glissé.'],
        ['kumo.tokuji', 'Voilà. Glissé. C’est, c’est exactement le mot. Très traître, le sable.', { mood: 'ruse' }],
        ['hero', 'Il paraît qu’il était sec.'],
        ['kumo.tokuji', 'Tu veux quoi, à la fin ?', { mood: 'colère' }],
        ['hero', 'Que vous me tapiez dessus. Du côté gauche. Au troisième échange.'],
        ['kumo.tokuji', 'Au troisième.', { mood: 'peur', shot: 'close' }],
        ['kumo.tokuji', 'Personne ne me, ne me demande jamais de service. J’espérais un meuble à porter. Bon. En garde.'],
      ],
    },
  } },
  'kumo.tokuji.releve': { who: 'kumo.tokuji', start: 'a', nodes: {
    a: { say: [['kumo.tokuji', 'Ah, pardon, pardon ! J’ai tapé où tu, où tu m’as dit. Bois un coup d’eau. On reprend dès que tu ne vois plus qu’un seul Tokuji.', { mood: 'peur' }]] },
  } },
  'kumo.tokuji.chaise': { who: 'kumo.tokuji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.tokuji', 'Tu vois ? Tu vois ? Elle ne tient pas, cette garde. J’ai crevé quatre, quatre sacs dessus. J’ai essayé devant une glace. Même la glace, elle me touche.', { mood: 'épuisé' }],
        ['hero', 'Tsubame la tient, elle.'],
        ['kumo.tokuji', 'Elle ne la tient pas. Elle la, elle la laisse. Bouge plus. Reste comme elle. Moi, je me mets là. À ta gauche.'],
        ['hero', 'Vous me marchez sur le pied.'],
        ['kumo.tokuji', 'C’est, c’est exprès. Elle ne met jamais le coude plus loin que ça. Un demi-bras. On se touche, à cette distance-là.', { mood: 'doute' }],
        ['kumo.tokuji', 'Et maintenant ? Qui veut entrer ?', { mood: 'joie' }],
        ['hero', 'Personne. C’est fermé.', { mood: 'doute' }],
        ['kumo.tokuji', 'Deux cent treize combats, elle les gagne avec, avec la moitié d’une garde.', { mood: 'peur' }],
        ['hero', 'Vous l’avez vu au combat 47.'],
        ['kumo.tokuji', 'J’ai glissé.'],
        ['hero', 'Tokuji.'],
      ],
      to: 'poing',
    },
    poing: {
      say: [
        ['kumo.tokuji', 'Troisième échange. Tout le côté ouvert. J’avais le poing parti. C’était, c’était gagné. Ma mère s’était levée.', { mood: 'joie' }],
        ['kumo.tokuji', 'Et j’ai arrêté ma main. On ne, on ne tape pas dans une chaise vide. Des fois que la personne soit juste allée se, se laver les mains.', { mood: 'peine', shot: 'close' }],
        ['kumo.tokuji', 'J’ai dit pardon. Tout haut. À côté d’elle. Et elle m’a couché par terre, très poliment.'],
        ['hero', 'Et vous avez raconté que vous aviez glissé.'],
        ['kumo.tokuji', 'Tu sais ce qu’ils auraient fait ? Ils auraient ouvert un tableau des fous. Et je l’aurais, je l’aurais gagné.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Sena corrigerait la page, si je lui disais.', to: 'corrige' },
        { text: '« Glissé », c’est très bien comme ça.', to: 'glisse' },
      ],
    },
    corrige: { say: [['kumo.tokuji', 'Non. Non ! Enfin. Qu’elle écrive petit. Et qu’elle mette que le, que le sable était sec.', { mood: 'joie' }]], to: 'fin', do: { set: ['kumo.page', 'corrige'] } },
    glisse: { say: [['kumo.tokuji', 'Oui. C’est un joli mot. Ça fait, ça fait patinage. Merci.', { mood: 'peine' }]], to: 'fin', do: { set: ['kumo.page', 'glisse'] } },
    fin: { say: [['kumo.tokuji', 'Si tu veux lui parler, y a que la nuit. Elle court là-haut. Elle ne répond qu’à ceux qui, qui suivent. Moi, j’ai suivi un quart de toit. J’ai gardé la tuile.', { mood: 'ruse' }]] },
  } },

  'kumo.tsubame.tuiles': { who: 'tsubame', start: 'a', nodes: {
    a: {
      say: [
        ['tsubame', 'On est essoufflée.', { mood: 'joie' }],
        ['tsubame', 'C’est très désagréable. On recommencera demain.', { mood: 'ruse' }],
        ['tsubame', 'Tu as tenu jusqu’au dernier toit. On a dû allonger la foulée. On a retrouvé un muscle qu’on croyait perdu.', { mood: 'joie', if: { is: ['epreuve.kumo.gauche', 3] } }],
        ['tsubame', 'Tu as traversé plusieurs toits. De haut en bas. On enverra un mot aux familles.', { if: { is: ['epreuve.kumo.gauche', 1] } }],
        ['hero', 'Vous m’avez laissé la gauche. Sur tous les toits.'],
        ['tsubame', 'La tuile est moins bonne, à gauche.'],
        ['hero', 'J’ai couru dessus. Elle est très bonne.'],
        ['tsubame', 'On laisse une place. C’est de la politesse.'],
        ['hero', 'Pour qui ?'],
        ['tsubame', 'Pour le vent.', { mood: 'doute' }],
        ['tsubame', 'Assieds-toi. Pour retrouver son souffle : trois inspirations, une pincée de silence, et on remue doucement.'],
        ['hero', 'Ça marche ?'],
        ['tsubame', 'Non. Mais on a l’air occupée.'],
      ],
      to: 'bol',
    },
    bol: {
      say: [
        ['tsubame', 'Bunzo dit que tu as goûté le deuxième bol. On a failli se fâcher. C’est curieux. Ce n’est qu’un bol.', { mood: 'doute', if: { is: ['kumo.bol', 'goute'] } }],
        ['tsubame', 'Bunzo dit que tu n’as pas touché à la cuillère. On t’en remercie. On ne sait pas pourquoi, mais on t’en remercie.', { mood: 'doute', if: { is: ['kumo.bol', 'laisse'] } }],
        ['tsubame', 'Tiens. Riz, sel, une prune au milieu. Celle-là est pour toi.'],
        ['hero', 'Vous en avez emporté deux. Vous saviez que je suivrais ?'],
        ['tsubame', 'Non.'],
        ['tsubame', 'On en emporte toujours deux. Une nature, une à la prune.'],
        ['hero', 'Vous aimez la prune ?'],
        ['tsubame', 'On déteste la prune.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Et les autres nuits, qui la mange ?'],
        ['tsubame', 'Les pigeons. Ils font la grimace aussi.', { mood: 'ruse' }],
      ],
      to: 'notes',
    },
    notes: {
      say: [
        ['tsubame', 'On siffle trois notes. La dernière monte. Voilà. Et maintenant, on se tait un peu.', { shot: 'wide' }],
        ['hero', 'On attend quoi ?'],
        ['tsubame', 'Que ça réponde.'],
        ['hero', 'Et ça répond ?'],
        ['tsubame', 'Jamais. C’est un écho mal élevé.', { mood: 'peine' }],
        ['hero', 'Au port de brume, quelqu’un siffle ça en haut d’un mât. Une gauchère. Elle laisse toujours son côté droit ouvert.', { mood: 'doute', if: { flag: 'kiri.voile' } }],
        ['tsubame', 'Dis-lui de fermer. On prend froid, par là.', { mood: 'doute', shot: 'close', if: { flag: 'kiri.voile' } }],
      ],
      pick: [
        { text: 'Vous vous entraînez avec qui, dans la journée ?', to: 'question' },
        { text: '[Venir s’asseoir à sa gauche]', to: 'gauche' },
      ],
    },
    question: {
      say: [
        ['tsubame', 'Avec un poteau. Il est ponctuel. On est sans rivale, c’est écrit au Tableau.'],
        ['hero', 'Et avant d’être sans rivale ?'],
        ['tsubame', 'Avant, on se disputait le poteau.'],
        ['hero', 'Avec qui ?'],
        ['tsubame', 'On a dit ça ?', { mood: 'peur', shot: 'close' }],
        ['tsubame', 'On dort mal. On se réveille toujours au bord, du côté où on tombe. Ça fait dire des choses.', { mood: 'doute' }],
      ],
      to: 'fin', do: { set: ['kumo.toit', 'question'] },
    },
    gauche: {
      say: [
        ['tsubame', 'Personne ne s’assoit là.'],
        ['hero', 'C’est pris ?'],
        ['tsubame', 'Non. Reste. C’est tiède.', { mood: 'joie' }],
        ['tsubame', 'L’épaule est trop haute.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Plus haute que quoi ?'],
        ['tsubame', 'On ne sait pas. Plus haute.', { mood: 'peine' }],
      ],
      to: 'fin', do: { set: ['kumo.toit', 'gauche'] },
    },
    fin: {
      say: [
        ['tsubame', 'On remonte par la gouttière. Tu reviendras. C’était une question, on n’a pas l’habitude du ton.'],
        ['hero', 'Je reviendrai.'],
        ['tsubame', 'Bien. On ne dira rien aux pigeons.', { mood: 'joie' }],
      ],
      do: { bond: ['tsubame', 1] },
    },
  } },

  'kumo.sena.lanterne': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [
        ['sena', 'Elle parle ? Elle dit quoi ? Elle sent quoi ? Raconte tout !', { mood: 'joie' }],
        ['sena', 'Non. Attends. Trop vite, moi. Voilà. Dans l’ordre.', { mood: 'épuisé' }],
        ['hero', 'Elle déteste la prune. Elle en emporte une chaque nuit.'],
        ['sena', 'Pour qui ?'],
        ['hero', 'Pour les pigeons.'],
        ['sena', 'J’ai entendu passer deux paires de pieds, là-haut. J’ai failli avaler ma lanterne.', { mood: 'joie' }],
        ['hero', 'Tu viens ici toutes les nuits ?'],
        ['sena', 'Seulement quand je dors mal. Je m’arrange pour mal dormir.', { mood: 'ruse' }],
        ['sena', 'Tu m’as dit de lui demander. J’ai voulu la suivre, une fois. J’ai fait quatre tuiles. C’est mon record.', { mood: 'peine', if: { is: ['kumo.carnets', 'demande'] } }],
        ['sena', 'Tu as regardé ce qui était usé ? Tu as l’œil. Si tu restes, je te laisse les tabourets.', { mood: 'joie', if: { is: ['kumo.carnets', 'cherche'] } }],
      ],
      to: 'cour',
    },
    cour: {
      say: [
        ['hero', 'Dans sa cour, il y a deux clous pour les vestes. Deux creux dans la marche. Deux hauteurs sur le poteau.'],
        ['sena', 'Ça fait beaucoup de deux. Pour une ville qui le saute.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Et au 47, Tokuji n’a pas glissé. Il a arrêté son poing. Il a dit pardon.', { if: { is: ['kumo.page', 'corrige'] } }],
        ['sena', 'À qui ? Non. Ne dis rien. J’écris « a dit pardon ». En petit.', { mood: 'peine', if: { is: ['kumo.page', 'corrige'] } }],
        ['hero', 'Et au 47, Tokuji a glissé.', { if: { is: ['kumo.page', 'glisse'] } }],
        ['sena', 'Tu mens très mal. Je laisse « glissé ». J’ajoute un point d’interrogation.', { mood: 'ruse', if: { is: ['kumo.page', 'glisse'] } }],
      ],
      to: 'siffle',
    },
    siffle: {
      say: [
        ['sena', 'Chut. Écoute. Elle recommence.', { shot: 'wide' }],
        ['hero', 'Trois notes. Elle attend que ça réponde.'],
        ['sena', 'Depuis longtemps ?'],
        ['hero', 'Elle ne dit pas « longtemps ». Elle dit « jamais ».', { mood: 'peine' }],
        ['sena', 'Pousse-toi. Je vais essayer.', { mood: 'peur' }],
        ['sena', 'Deux. Je n’ai que deux notes en réserve.', { mood: 'épuisé' }],
        ['hero', 'Elle s’est arrêtée de courir.', { shot: 'wide' }],
      ],
      pick: [
        { text: '[Siffler la dernière note]', to: 'note' },
        { text: '[Ne plus respirer]', to: 'silence' },
      ],
    },
    note: { say: [['sena', 'Elle rit. Je crois. Je ne l’avais jamais entendue rire, je ne peux pas comparer.', { mood: 'joie', shot: 'close' }]], to: 'fin', do: { set: ['kumo.sifflet', 'note'] } },
    silence: { say: [['sena', 'Elle est sur la pointe des pieds. J’en suis sûre. On lui doit une note, maintenant.', { mood: 'peine', shot: 'close' }]], to: 'fin', do: { set: ['kumo.sifflet', 'silence'] } },
    fin: {
      say: [
        ['sena', 'Ne lui dis pas que c’était moi.', { mood: 'peur' }],
        ['hero', 'Je dirai que l’écho a fait des progrès.'],
      ],
      do: [{ take: 'kumo-carnets' }, { bond: ['sena', 1] }],
    },
  } },

  // 3. Dix gants gauches
  'kumo.okinu.pli': { who: 'kumo.okinu', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.okinu', 'Tes mains. Montre. Allez, je n’ai pas la journée, j’ai quatre-vingts ans au printemps.'],
        ['kumo.okinu', 'La droite travaille, la gauche regarde. Comme chez tout le monde. Et ça, qui dépasse du sac ?'],
        ['hero', 'Un pli sans nom. Personne n’a jamais pu le livrer.'],
        ['kumo.okinu', 'C’est ma pliure.', { mood: 'doute' }],
        ['kumo.okinu', 'Les gens plient en deux. Moi en trois, ça tient dans un gant. Je l’ai posté là-bas, à trois cents pas d’ici.'],
        ['hero', 'Il y a dix ans.'],
        ['kumo.okinu', 'Il a fait le tour du pays pour revenir par ma porte. J’appelle ça du travail consciencieux.', { mood: 'ruse' }],
        ['hero', 'Vous l’aviez écrit à qui ?'],
        ['kumo.okinu', 'À…', { mood: 'peur', shot: 'close' }],
        ['kumo.okinu', 'Ouvre, toi. Moi, j’ai les doigts gras.'],
        ['hero', '« Votre gant est prêt. Le gauche, comme d’habitude. Okinu. »'],
        ['kumo.okinu', 'Comme d’habitude. Je n’écris ça qu’aux gens que j’aime. Aux autres, je mets « dépêchez-vous ».', { mood: 'peine', shot: 'close' }],
      ],
      to: 'gants',
    },
    gants: {
      say: [
        ['kumo.okinu', 'Passe derrière. Baisse la tête. Messieurs, un peu de tenue, on a du monde.'],
        ['hero', 'À qui vous parlez ?'],
        ['kumo.okinu', 'Aux gauches. Ils sont dix. Vous, celui de la troisième année, vous bâillez.', { mood: 'colère' }],
        ['kumo.okinu', 'Chaque printemps, je fais une paire pour la championne. Le droit lui va comme une peau. Le gauche est trop petit d’un doigt. Elle me le rend, bien poliment.'],
        ['hero', 'Vous vous trompez de mesure.'],
        ['kumo.okinu', 'Moi ? J’ai ganté toute cette ville. J’ai ganté un manchot, il n’a jamais eu à se plaindre.', { mood: 'colère' }],
        ['kumo.okinu', 'L’an dernier, je l’ai cousu les yeux fermés, pour voir. Le même. Au point près.', { mood: 'doute' }],
        ['hero', 'C’est une main de quel âge ?'],
        ['kumo.okinu', 'Seize ans, dix-sept. L’os n’a pas fini. Et un petit doigt cassé, remis de travers par quelqu’un de pressé. Tu vois ? Je te dis tout ça, et je n’ai pas la tête.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Cette main existe. Je vais trouver à qui elle est.', to: 'vivante' },
        { text: 'Et si cette main n’existait plus ?', to: 'morte' },
        { text: 'Gardez-les au sec. Je repasserai.', to: 'refus' },
      ],
    },
    vivante: { say: [['kumo.okinu', 'Alors dépêche-toi. Un cuir, ça attend. Une Okinu, j’ai des doutes.', { mood: 'ruse' }]], to: 'fin', do: [{ set: ['kumo.okinu', 'vivante'] }, { start: 'kumo.gant' }] },
    morte: { say: [['kumo.okinu', 'Alors je voudrais une adresse, pour les condoléances. Je mettrai le gant dans le paquet.', { mood: 'peine' }]], to: 'fin', do: [{ set: ['kumo.okinu', 'morte'] }, { start: 'kumo.gant' }] },
    fin: {
      say: [
        ['kumo.okinu', 'Prends celui de cette année. Fouille le tiroir, les patrons, la doublure. Je couds toujours le nom dans la doublure.'],
        ['kumo.okinu', 'Vous, le dixième, vous suivez. Et vous dites bonjour aux gens.', { mood: 'ruse' }],
      ],
      do: { give: 'kumo-gant' },
    },
    refus: { say: [['kumo.okinu', 'Au sec ! On m’apprend mon métier, maintenant. File. Et surveille ta bretelle, elle lâche jeudi.', { mood: 'colère' }]] },
  } },

  'kumo.yasuke.noeud': { who: 'kumo.yasuke', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.yasuke', 'Tiens ça. Tire. Pas fort. Voilà. Lâche.'],
        ['hero', 'Je viens pour un nœud.'],
        ['kumo.yasuke', 'On vient toujours pour un nœud.'],
        ['hero', 'Celui-là. Dans la doublure. Okinu le coud chaque année et elle ne sait pas ce que c’est.'],
        ['kumo.yasuke', 'Retourne-le, toi. Mes doigts vont le casser.', { mood: 'peur' }],
        ['kumo.yasuke', 'C’est une famille.', { mood: 'doute' }],
        ['kumo.yasuke', 'Ici, chacune a le sien. On le met sur les sacs, sur les berceaux. L’encre, ça coule. Le chanvre, ça reste.'],
        ['kumo.yasuke', 'Boucle. Contre-boucle. Un tour mort. C’est Tsubame.'],
        ['hero', 'Le gant ne lui va pas.'],
        ['kumo.yasuke', 'Non. Il est à l’envers.', { mood: 'doute' }],
        ['hero', 'Mal fait ?'],
        ['kumo.yasuke', 'Mal fait, ça flotte. Lui, il est tendu. Il est retourné, comme dans une glace. Pour le serrer comme ça, faut tirer de la main gauche. Tous les jours. Longtemps.', { shot: 'close' }],
      ],
      to: 'parents',
    },
    parents: {
      say: [
        ['hero', 'Tsubame est droitière.'],
        ['kumo.yasuke', 'Oui.'],
        ['hero', 'Dans le registre d’Okinu, il y a deux paires. Commandées ensemble, payées ensemble. Un seul nom.'],
        ['kumo.yasuke', 'J’ai fait les cordes de leurs parents.'],
        ['hero', 'Leurs parents ?'],
        ['kumo.yasuke', 'Ses parents.', { mood: 'peur' }],
        ['kumo.yasuke', 'J’ai dit « leurs ».', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Dites-le encore. Doucement.', to: 'encore' },
        { text: '[Reprendre l’autre bout de la corde]', to: 'corde' },
      ],
    },
    encore: {
      say: [
        ['kumo.yasuke', 'Leurs parents.'],
        ['kumo.yasuke', 'Ils m’avaient commandé une balançoire. Large.'],
        ['hero', 'Pour une seule petite ?'],
        ['kumo.yasuke', 'J’ai pas demandé. J’ai fait large.', { mood: 'peine' }],
      ],
      to: 'fin', do: { set: ['kumo.leurs', 'encore'] },
    },
    corde: {
      say: [
        ['kumo.yasuke', 'Merci. À deux, ça va droit. D’habitude, j’accroche l’autre bout à un clou.'],
        ['kumo.yasuke', 'Avant le clou, je sais plus.', { mood: 'peine' }],
      ],
      to: 'fin', do: { set: ['kumo.leurs', 'corde'] },
    },
    fin: {
      say: [
        ['hero', 'Vos mains n’ont pas arrêté.'],
        ['kumo.yasuke', 'L’hiver, elles font des boucles. Je les laisse faire.'],
        ['kumo.yasuke', 'Vas-y doucement, avec elle. Un vieux nœud, on le mouille d’abord. Si tu tires à sec, c’est la corde qui part.'],
      ],
    },
  } },

  'kumo.tsubame.gant': { who: 'tsubame', start: 'a', nodes: {
    a: {
      say: [
        ['tsubame', 'Madame Okinu. On n’a rien commandé.'],
        ['kumo.okinu', 'Justement. Main gauche. Tends.'],
        ['tsubame', 'On connaît la suite. On essaie, c’est trop petit d’un doigt, on s’excuse.'],
        ['kumo.okinu', 'Cette année, personne ne s’excuse. On regarde.', { mood: 'colère' }],
        ['tsubame', 'On enfile. On tasse au creux du pouce, comme une pâte. On tire sans forcer. Voilà. Trop petit d’un doigt.'],
        ['hero', 'Retournez-le. Regardez la doublure.'],
        ['tsubame', 'C’est notre nœud.', { mood: 'doute' }],
        ['hero', 'À l’envers.'],
        ['tsubame', 'Serré de la main gauche. On le reconnaît. On l’a défait cent fois, il coinçait les tiroirs.'],
        ['kumo.okinu', 'Quels tiroirs ?'],
        ['tsubame', 'On ne sait pas.', { mood: 'peur' }],
      ],
      to: 'leurs',
    },
    leurs: {
      say: [
        ['hero', 'Yasuke a dit « leurs parents ». Deux fois. La deuxième, il a eu peur.', { if: { is: ['kumo.leurs', 'encore'] } }],
        ['hero', 'Yasuke a dit « leurs parents ». Et puis il a tiré très fort sur sa corde.', { if: { is: ['kumo.leurs', 'corde'] } }],
        ['tsubame', 'On n’avait que les nôtres.', { mood: 'doute' }],
        ['tsubame', 'Après les toits, tu as pris la gauche. L’épaule était trop haute. Celle qui va avec ce gant serait à la bonne hauteur.', { mood: 'peine', if: { is: ['kumo.toit', 'gauche'] } }],
        ['tsubame', 'Après les toits, tu as demandé avec qui on se disputait le poteau. On y a réfléchi en mangeant. On a oublié de manger.', { mood: 'peine', if: { is: ['kumo.toit', 'question'] } }],
        ['kumo.okinu', 'Toi, tu as oublié de manger ?', { mood: 'peur', if: { is: ['kumo.toit', 'question'] } }],
        ['tsubame', 'Et l’autre nuit, ça a répondu. Trois notes. On n’a pas dormi. On était très contente.', { mood: 'joie', if: { is: ['kumo.sifflet', 'note'] } }],
        ['tsubame', 'Et l’autre nuit, ça a répondu. Deux notes. On a attendu la dernière jusqu’au matin. On avait froid. On n’est pas rentrée.', { mood: 'peine', if: { is: ['kumo.sifflet', 'silence'] } }],
      ],
      to: 'main',
    },
    main: {
      say: [
        ['kumo.okinu', 'Cette tête de mule dit que la main existe quelque part. Et moi, je crois les têtes de mule.', { if: { is: ['kumo.okinu', 'vivante'] } }],
        ['kumo.okinu', 'Cette tête de mule dit que la main n’existe peut-être plus. J’ai une carte toute prête dans ma manche.', { mood: 'peine', if: { is: ['kumo.okinu', 'morte'] } }],
        ['tsubame', 'Quelle main ?'],
        ['kumo.okinu', 'Celle que je gante chaque printemps, en même temps que la tienne.'],
      ],
      pick: [
        { text: 'Ce gant, vous l’avez perdu quand ?', to: 'je', do: { set: ['kumo.question', 'gant'] } },
        { text: 'Il vous manque quelqu’un, à gauche.', to: 'manque' },
      ],
    },
    manque: {
      say: [
        ['tsubame', 'Non. On est au complet. On vérifie tous les soirs, à table.', { mood: 'doute' }],
        ['kumo.okinu', 'Et ce gant, alors ? Tu l’as perdu où ?'],
      ],
      to: 'je', do: { set: ['kumo.question', 'gauche'] },
    },
    je: {
      say: [
        ['tsubame', 'Je ne l’ai pas perdu.', { mood: 'colère', shot: 'close' }],
        ['kumo.okinu', 'Répète.', { mood: 'peur' }],
        ['tsubame', 'Je ne l’ai pas perdu. On me l’a…', { mood: 'peur' }],
        ['tsubame', 'L’intendante arrive. On se tient droite.'],
      ],
    },
  } },

  'kumo.masae.sejour': { who: 'kumo.masae', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.masae', 'Quel beau travail, madame Okinu. Toujours la même finesse.'],
        ['kumo.okinu', 'Toujours les mêmes semelles, Fumie. On ne t’entend jamais venir.'],
        ['kumo.masae', 'Et voici notre courrier. Quatrième d’escalier, m’a-t-on dit. Toutes nos félicitations.'],
        ['kumo.masae', 'Kiku m’a rapporté votre remarque, sur le un et le trois. Elle a été classée sans suite.', { mood: 'ruse', if: { is: ['kumo.escalier', 'trou'] } }],
        ['kumo.masae', 'Kiku vous trouve raisonnable. C’est une qualité que nous encourageons. Elle se perd vite.', { mood: 'ruse', if: { is: ['kumo.escalier', 'prend'] } }],
        ['kumo.masae', 'Et vous portez un insigne. C’est ennuyeux. Il faudra deux signatures, au lieu d’une.', { mood: 'doute', if: { rank: 2 } }],
        ['hero', 'Deux signatures pour quoi ?', { if: { rank: 2 } }],
        ['kumo.masae', 'Nous y viendrons.', { if: { rank: 2 } }],
        ['hero', 'Vous roulez quelque chose, dans votre manche.'],
        ['kumo.masae', 'Une habitude.'],
        ['kumo.masae', 'Vous lui demandiez quand elle avait perdu ce gant. Curieuse question. D’ordinaire, un courrier apporte.', { if: { is: ['kumo.question', 'gant'] } }],
        ['kumo.masae', 'Vous lui disiez qu’il lui manquait quelqu’un. On ne dit pas cela à une personne qui doit dormir.', { mood: 'colère', if: { is: ['kumo.question', 'gauche'] } }],
        ['kumo.masae', 'Vous disiez quelque chose, Tsubame, quand je suis entrée.'],
        ['tsubame', 'On disait que c’était trop petit.', { mood: 'doute' }],
        ['kumo.masae', 'Non. Avant.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Votre manche s’est arrêtée.'],
      ],
      to: 'decide',
    },
    decide: {
      say: [
        ['kumo.masae', 'La championne doit manger, dormir, et ne pas être troublée. Il a été décidé que votre séjour s’achevait.'],
        ['hero', 'Décidé par qui ?'],
        ['kumo.masae', 'Il a été décidé.'],
        ['kumo.okinu', 'Mon mari parlait comme ça. « Il a été cassé une assiette. »', { mood: 'ruse' }],
        ['kumo.masae', 'Une place est retenue dans la nacelle de demain matin, côté vallée. La vue y est plus agréable que de l’autre côté.'],
        ['kumo.masae', 'Votre amie soigneuse pourra rester. Il a été décidé qu’elle était utile.'],
        ['hero', 'Qu’est-ce qu’il y a, de l’autre côté ?'],
        ['kumo.masae', 'Du vent.', { mood: 'peine' }],
        ['kumo.masae', 'Le gant, je vous prie. Les objets sans propriétaire vont au dépôt.'],
      ],
      pick: [
        { text: '[Ranger le gant dans le sac]', to: 'garde' },
        { text: '[Refermer la main de Tsubame sur le gant]', to: 'donne' },
      ],
    },
    garde: {
      say: [
        ['hero', 'Il a un propriétaire. Je cherche encore l’adresse.'],
        ['kumo.masae', 'Un courrier qui garde ce qu’on lui a confié. Voilà un sac qui va peser.', { mood: 'ruse' }],
        ['tsubame', 'On aimerait savoir à qui il va. Si ça ne dérange personne.', { mood: 'doute' }],
        ['kumo.masae', 'Cela dérange, Tsubame.'],
      ],
      to: 'fin', do: { set: ['kumo.gant', 'garde'] },
    },
    donne: {
      say: [
        ['tsubame', 'On le prend. On ne le mettra pas. On le prend.'],
        ['kumo.masae', 'Vous avez déjà une main gauche, Tsubame.'],
        ['tsubame', 'Oui. C’est ce qu’on se disait.', { mood: 'doute' }],
        ['kumo.masae', 'Vous, vous partirez. Elle, elle le gardera.', { mood: 'colère' }],
      ],
      to: 'fin', do: [{ set: ['kumo.gant', 'donne'] }, { take: 'kumo-gant' }],
    },
    fin: {
      say: [
        ['kumo.masae', 'Ma fille parle de vous. Hier, cinq phrases d’affilée. Je les ai comptées.', { mood: 'peine' }],
        ['kumo.masae', 'Faites-lui vos adieux près d’un banc. Celui de mi-escalier est à l’abri du vent.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },

  // 4. Quatrième sur quatre
  'kumo.sena.challenger': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [
        ['sena', 'Nacelle de sept heures, côté vallée. C’est sa façon d’être polie.'],
        ['hero', 'Les nouvelles vont vite.'],
        ['sena', 'Ma chambre est sous son bureau. J’entends tout. Surtout quand elle ne dit rien.', { mood: 'peine' }],
        ['sena', 'Tu as gardé le gant. Elle a cherché un article sur les gants jusqu’à minuit. J’entendais les pages. Il n’y en a pas.', { mood: 'ruse', if: { is: ['kumo.gant', 'garde'] } }],
        ['sena', 'Je suis passée sous la fenêtre de Tsubame. Le gant est posé sur la table. À la place d’en face. Devant le deuxième bol.', { mood: 'peine', shot: 'close', if: { is: ['kumo.gant', 'donne'] } }],
      ],
      to: 'article',
    },
    article: {
      say: [
        ['sena', 'Donc. Article vingt-deux. On ne renvoie pas un challenger inscrit. Jamais avant son combat.', { mood: 'ruse' }],
        ['hero', 'Tu veux que je me batte contre elle.'],
        ['sena', 'Je veux que tu restes. Se battre, c’est le formulaire.'],
        ['sena', 'Et il y a la tour des orages. Pour y monter, il faut avoir battu la championne. Donc personne n’y monte.', { mood: 'doute' }],
        ['hero', 'Qu’est-ce qu’il y a, tout en haut ?', { if: { not: { bells: 1 } } }],
        ['sena', 'Une cloche. Elle sonne les soirs d’orage. On dort très bien, après.', { if: { not: { bells: 1 } } }],
        ['hero', 'Chez moi aussi, une nuit, tout le monde a très bien dormi. Le lendemain, il manquait quelqu’un.', { mood: 'peur', if: { not: { bells: 1 } } }],
        ['hero', 'Il y a une cloche, tout en haut.', { mood: 'peur', if: { bells: 1 } }],
        ['sena', 'Comment tu le sais ?', { if: { bells: 1 } }],
        ['hero', 'J’en ai déjà rencontré. On dort très bien après, et il manque quelqu’un.', { mood: 'peine', if: { bells: 1 } }],
      ],
      to: 'cloche',
    },
    cloche: {
      say: [
        ['sena', 'Tu l’as déjà entendue, toi ?'],
        ['hero', 'Non. Les autres en parlent. Moi, je n’entends jamais rien.', { mood: 'doute', shot: 'close' }],
        ['sena', 'Alors il faut que tu montes. Moi, là-haut, j’en ai pour l’hiver.'],
      ],
      pick: [
        { text: 'Et si je perds ?', to: 'perds' },
        { text: 'Et si je gagne ?', to: 'gagne' },
        { text: 'Je plie mes affaires, et je réfléchis.', to: 'refus' },
      ],
    },
    perds: { say: [['sena', 'Deux cent treize l’ont fait. On leur donne un bouillon et une couverture.', { mood: 'ruse' }]], to: 'fin', do: [{ set: ['kumo.pari', 'perds'] }, { start: 'kumo.classement' }] },
    gagne: { say: [['sena', 'Personne n’a jamais posé la question. Je n’ai pas de colonne pour ça.', { mood: 'doute' }]], to: 'fin', do: [{ set: ['kumo.pari', 'gagne'] }, { start: 'kumo.classement' }] },
    fin: { say: [['sena', 'Tetsuji tient le guichet. Il va te dire que c’est complet. Réponds « vingt-deux bis ». Il déteste le bis.', { mood: 'joie' }]] },
    refus: { say: [['sena', 'Plie lentement. Je relis le règlement en attendant. Il y a de belles phrases.']] },
  } },

  'kumo.tetsuji.inscription': { who: 'kumo.tetsuji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.tetsuji', 'Guichet fermé. Article cinq.', { mood: 'peur' }],
        ['hero', 'Vous êtes dedans.'],
        ['kumo.tetsuji', 'Alors c’est complet.'],
        ['hero', 'Combien d’inscrits ?'],
        ['kumo.tetsuji', 'Zéro. C’est complet à zéro.'],
        ['hero', 'Article vingt-deux bis.'],
        ['kumo.tetsuji', 'Qui vous a dit qu’il y avait un bis ?', { mood: 'colère' }],
        ['kumo.tetsuji', '« Tout candidat classé, fût-ce en escalier, est recevable. » On l’avait écrit un soir de fête. Personne ne devait le lire.', { mood: 'épuisé' }],
        ['kumo.tetsuji', 'Et l’article dix-huit m’oblige à dire « très honoré » devant un insigne comme le vôtre. Très honoré. Voilà. Je le note, sinon ça ne compte pas.', { if: { rank: 2 } }],
      ],
      to: 'questions',
    },
    questions: {
      say: [
        ['kumo.tetsuji', 'Questionnaire. Êtes-vous en vie ?'],
        ['hero', 'Oui.'],
        ['kumo.tetsuji', 'Depuis longtemps ?'],
        ['hero', 'Seize ans, à peu près.'],
        ['kumo.tetsuji', '« À peu près » n’est pas un âge. J’écris seize et je regarde ailleurs. Avez-vous mangé une soupe classée ces trois derniers jours ?'],
        ['hero', 'La troisième.'],
        ['kumo.tetsuji', 'Mes condoléances. Famille ?'],
      ],
      pick: [
        { text: '[Laisser un blanc]', to: 'blanc' },
        { text: 'Relais des courriers.', to: 'relais' },
      ],
    },
    blanc: {
      say: [
        ['kumo.tetsuji', 'Un blanc, ça ne se classe pas.'],
        ['hero', 'Il y en a un sur votre tableau. Deuxième ligne.'],
        ['kumo.tetsuji', 'Celui-là, on m’a dit de ne pas le voir. Bon. Un blanc. Je le trace à la règle.', { mood: 'peur' }],
      ],
      to: 'regle', do: { set: ['kumo.famille', 'blanc'] },
    },
    relais: {
      say: [
        ['kumo.tetsuji', 'C’est un métier, pas une famille.'],
        ['hero', 'Il y a treize clés au mur. Le soir, quelqu’un nous compte.'],
        ['kumo.tetsuji', 'Ça ne rentre pas dans la case. J’écris petit.', { mood: 'peine' }],
      ],
      to: 'regle', do: { set: ['kumo.famille', 'relais'] },
    },
    regle: {
      say: [
        ['hero', 'Et la dernière ligne du règlement ? L’encre n’est pas la même.'],
        ['kumo.tetsuji', '« Pour monter à la tour des orages, il faut battre la championne. » Ajoutée il y a dix ans. Un matin, en ouvrant. Elle séchait encore.', { mood: 'doute', shot: 'close' }],
        ['kumo.tetsuji', 'Enfin ! Qualifications : anneaux, tambour, bras de fer. Oui, c’est une fête foraine. Le comité avait commandé trop de fanions.'],
        ['kumo.tetsuji', 'Ensuite le portier. Ensuite un adversaire tiré au sort. C’est moi qui suis le sort. Signez ici. Non, ça, c’est ma manche.', { mood: 'peur' }],
      ],
    },
  } },

  'kumo.tetsuji.portier': { who: 'kumo.tetsuji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.tokuji', 'Battu aux, battu aux trois stands ! J’avais préparé un discours de vainqueur. Tu le veux ? Il n’a jamais servi.', { mood: 'peine', if: { is: ['epreuve.kumo.classement', 3] } }],
        ['kumo.tokuji', 'J’ai perdu de peu. De très, de très peu. Il faudra l’écrire quelque part.', { mood: 'colère', if: { is: ['epreuve.kumo.classement', 2] } }],
        ['kumo.tokuji', 'J’ai gagné presque, presque partout. Qu’est-ce qu’on fait, quand on gagne ? On se serre la main ? Les deux ?', { mood: 'peur', if: { is: ['epreuve.kumo.classement', 1] } }],
        ['hero', 'Vous aviez l’air content, au tambour.'],
        ['kumo.tokuji', 'C’est que la petite a réécrit ma page. « A dit pardon. » Ma mère la, ma mère la récite aux voisins.', { mood: 'joie', if: { is: ['kumo.page', 'corrige'] } }],
        ['kumo.tokuji', 'C’est que la petite a mis un point d’interrogation après « glissé ». Je le, je le trouve élégant.', { mood: 'joie', if: { is: ['kumo.page', 'glisse'] } }],
      ],
      to: 'gonta',
    },
    gonta: {
      say: [
        ['kumo.tetsuji', 'Article dix-neuf. Le portier. Voici Gonta. Gonta, voici quelqu’un.'],
        ['hero', 'Bonjour.'],
        ['kumo.tetsuji', 'Il vous salue.'],
        ['hero', 'Il n’a pas bougé.'],
        ['kumo.tetsuji', 'Il a cligné. Venant de lui, c’est une accolade.'],
        ['hero', 'Il ne parle jamais ?'],
        ['kumo.tetsuji', 'Il a parlé une fois. Il y a eu une avalanche. Depuis, il évite.', { mood: 'peur' }],
        ['kumo.tokuji', 'Vise pas, vise pas les genoux. Il est gentil.', { mood: 'peine' }],
        ['kumo.tetsuji', 'Faites-le reculer d’un pas et la porte est à vous. Je précise que la porte a été construite autour.'],
      ],
    },
  } },
  'kumo.tetsuji.releve': { who: 'kumo.tetsuji', start: 'a', nodes: {
    a: { say: [['kumo.tetsuji', 'Il s’excuse. Si, si, deux clignements. Il a même choisi le côté où le sable est mou. Reprenez quand vous voulez, il attend. C’est son métier.']] },
  } },
  'kumo.tetsuji.cle': { who: 'kumo.tetsuji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.tetsuji', 'Il a reculé. Gonta ! Remettez-vous ! Qu’est-ce que vous lui donnez ? Pas cette clé.', { mood: 'peur' }],
        ['hero', 'C’est la clé de quoi ?'],
        ['kumo.tetsuji', 'Des balais.', { mood: 'ruse' }],
        ['hero', 'Il fait non de la tête.'],
        ['kumo.tetsuji', 'Il ne dit rien ! C’est tout l’intérêt de Gonta !', { mood: 'colère' }],
        ['hero', 'Les adversaires de Tsubame passent tous par ici ?'],
        ['kumo.tetsuji', 'Tous. Il leur tient la porte. Il leur tient le bras, quelquefois.', { mood: 'peine' }],
        ['kumo.tetsuji', 'Je n’ai pas dit le bras. Je vais aller transpirer ailleurs.', { mood: 'peur' }],
      ],
    },
  } },

  'kumo.tetsuji.boiteux': { who: 'kumo.tetsuji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.tetsuji', 'Le sort a désigné… Un instant, je tiens le sort à l’envers. Rokuzo !'],
        ['sena', 'Il est déjà venu trois fois. Avec trois moustaches.', { mood: 'doute' }],
        ['kumo.tetsuji', 'Un homme diminué. Voyez cette pauvre jambe. L’article vingt et un recommande la pitié.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Je ferai attention à sa jambe.', to: 'pitie' },
        { text: 'Laquelle ?', to: 'laquelle' },
      ],
    },
    pitie: { say: [['kumo.tetsuji', 'C’est très noble. C’est même un peu gênant.', { mood: 'peur' }]], to: 'fin', do: { set: ['kumo.boiteux', 'pitie'] } },
    laquelle: { say: [['kumo.tetsuji', 'La… Celle qui boite. Ne m’interrompez pas pendant le sort.', { mood: 'peur' }]], to: 'fin', do: { set: ['kumo.boiteux', 'laquelle'] } },
    fin: {
      say: [
        ['sena', 'Tout à l’heure, il boitait de l’autre.', { mood: 'colère' }],
        ['kumo.tetsuji', 'C’est une boiterie qui voyage. C’est médical.'],
        ['sena', 'Et là, il ne boite plus du tout.', { mood: 'peur', shot: 'wide' }],
      ],
    },
  } },
  'kumo.sena.sable': { who: 'sena', start: 'a', nodes: {
    a: { say: [['sena', 'Tu respires. J’ai compté. Bois, crache le sable, et recommence. Il fatigue du genou qui va bien.', { mood: 'peur' }]] },
  } },

  'kumo.tetsuji.liste': { who: 'kumo.tetsuji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.tetsuji', 'Article vingt-neuf. Le greffier ne répond pas aux questions pendant qu’il mange.', { mood: 'peur' }],
        ['hero', 'Vous ne mangez pas.'],
        ['kumo.tetsuji', 'J’allais commencer.'],
        ['hero', 'Une ordonnance, des reçus, une béquille à rendre après le combat. On range de tout, avec les balais.'],
        ['kumo.tetsuji', 'Où est Rokuzo ?', { mood: 'peur' }],
        ['hero', 'Il est parti en courant. D’habitude, on le paie pour tomber. Aujourd’hui, c’était pour que je tombe, moi. Il dit que c’est plus fatigant.'],
        ['kumo.tetsuji', 'Quarante ryôs. Il a négocié la jambe.', { mood: 'épuisé' }],
        ['kumo.tetsuji', 'Et vous, vous vouliez la ménager, cette jambe. J’ai failli tout arrêter. J’ai failli.', { mood: 'peine', if: { is: ['kumo.boiteux', 'pitie'] } }],
        ['kumo.tetsuji', 'Et vous qui me demandez « laquelle ». Devant tout le monde. J’en ai eu mal à la bonne.', { mood: 'peine', if: { is: ['kumo.boiteux', 'laquelle'] } }],
      ],
      to: 'fiche',
    },
    fiche: {
      say: [
        ['kumo.tetsuji', 'J’ai relu votre fiche. À « famille », il y a un blanc. C’est la seule ligne honnête de tout mon registre.', { mood: 'peine', shot: 'close', if: { is: ['kumo.famille', 'blanc'] } }],
        ['kumo.tetsuji', 'J’ai relu votre fiche. « Quelqu’un nous compte, le soir. » Moi aussi, on me compte. Avec les chaises.', { mood: 'peine', shot: 'close', if: { is: ['kumo.famille', 'relais'] } }],
        ['hero', 'Qui choisit les adversaires ?'],
        ['kumo.tetsuji', 'Le greffier ne choisit pas. Le greffier recopie. La veille, je trouve un carton dans la boîte du guichet.'],
        ['kumo.tetsuji', '« Il a été décidé que l’adversaire serait enrhumé. » « Il a été décidé que l’adversaire aurait mal dormi. » Et je cherche quelqu’un qui a mal dormi.', { mood: 'épuisé' }],
        ['hero', '« Il a été décidé. »', { mood: 'peur', shot: 'close' }],
        ['kumo.tetsuji', 'Je n’ai rien dit. J’ai cité.'],
        ['hero', 'Combien de fois ?'],
        ['kumo.tetsuji', 'Tsubame croit qu’elle gagne. À chaque combat, elle passe au guichet. « On vous remercie pour l’organisation, monsieur Tetsuji. »', { mood: 'peine' }],
      ],
      to: 'carton',
    },
    carton: {
      say: [
        ['hero', 'Pourquoi faire ça ?'],
        ['kumo.tetsuji', 'On m’a dit : si elle perd, la tour s’ouvre. Et si la tour s’ouvre, tout le monde retombe. Je n’ai pas demandé d’où. Je suis greffier.', { mood: 'peur' }],
        ['kumo.tetsuji', 'Tenez. Celui de ce matin. Il est pour vous. Il parle de vous, en tout cas. Ne dites pas que c’est moi.'],
      ],
      pick: [
        { text: 'Les gens des gradins ont le droit de savoir. Je leur dirai.', to: 'parle' },
        { text: 'Je ne dirai pas d’où il vient.', to: 'promis' },
      ],
    },
    parle: { say: [['kumo.tetsuji', 'Article cinquante, trahison du guichet. C’est moi qui l’ai rédigé, il est très sévère. Alors je peux défaire mon col ? C’est celui de mon premier jour. Le cou a changé de taille.', { mood: 'épuisé' }]], to: 'fin', do: { set: ['kumo.tetsuji', 'parle'] } },
    promis: { say: [['kumo.tetsuji', 'C’est gentil. C’est affreux, aussi. Il va falloir que je continue à dormir avec.', { mood: 'peine' }]], to: 'fin', do: { set: ['kumo.tetsuji', 'promis'] } },
    fin: {
      say: [
        ['kumo.tetsuji', 'Votre nom est sur l’ardoise. Combat deux cent quatorze. Et cette fois, la boîte est vide.', { mood: 'peur' }],
        ['kumo.tetsuji', 'Je ne sais pas comment on fait. Je n’ai jamais organisé un vrai combat.', { mood: 'doute' }],
      ],
      do: { give: 'kumo-carton' },
    },
  } },

  'kumo.sena.ecriture': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [['sena', 'Assieds-toi. Dis-le vite. Tu respires comme quelqu’un qui a une longue phrase à dire.', { mood: 'peur' }]],
      pick: [
        { text: 'Les adversaires de Tsubame étaient choisis. Presque tous.', to: 'dit' },
        { text: '[Poser les reçus et le carton sur ses genoux]', to: 'carton' },
      ],
    },
    dit: {
      say: [
        ['sena', 'Choisis comment ?'],
        ['hero', 'Malades. Fatigués. Payés.', { mood: 'peine' }],
      ],
      to: 'note', do: { set: ['kumo.annonce', 'dit'] },
    },
    carton: {
      say: [
        ['sena', '« Chute simple, vingt ryôs. Chute avec roulade, trente. » C’est quoi ? Un menu ?', { mood: 'doute' }],
        ['hero', 'Ce sont ses adversaires.', { mood: 'peine' }],
      ],
      to: 'note', do: { set: ['kumo.annonce', 'carton'] },
    },
    note: {
      say: [
        ['sena', 'Non. J’étais là. J’ai tout noté.', { mood: 'colère' }],
        ['sena', 'Le combat 88. La moustache rousse. J’ai écrit « magnifique roulade ».', { mood: 'doute' }],
        ['hero', 'Trente ryôs.'],
        ['sena', 'Elle les valait.', { mood: 'peine' }],
        ['sena', 'Et l’autre soir, le meunier. J’ai mis quelque chose dans la marge.'],
        ['sena', '« Elle tombe toujours sur des gens fatigués. C’est vexant pour… »', { mood: 'peine', shot: 'close' }],
        ['hero', 'Tu me l’avais dit. J’ai regardé ses oreilles, et j’ai regardé le combat.', { mood: 'peine' }],
        ['sena', 'Donne la suite. Le carton, là.', { mood: 'colère' }],
        ['sena', '« Il a été décidé que le courrier tomberait sans se faire mal. »'],
        ['sena', 'C’est ses d.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Ses quoi ?'],
        ['sena', 'Ses d. Ils font le dos rond. Attends. Dans ma poche.'],
        ['sena', '« Sena. Doucement dans les escaliers. » J’en ai un par manteau. Depuis mes six ans.', { mood: 'peine' }],
        ['hero', 'Les mêmes d.'],
        ['sena', 'Le même papier. Elle a dû les écrire à la suite.', { mood: 'peine' }],
      ],
      to: 'compte',
    },
    compte: {
      say: [
        ['sena', 'Les pieds, les angles, l’heure. Tout recopié au propre. J’ai noté des gens malades qui…', { mood: 'épuisé' }],
        ['hero', 'Respire.'],
        ['sena', 'Je sais respirer.', { mood: 'colère' }],
        ['hero', 'Le trou, à gauche. Lui, personne ne l’a commandé.'],
        ['sena', 'Non. Lui, il est à elle.', { mood: 'doute' }],
        ['hero', 'Et il n’y a pas de reçu pour le 47.'],
        ['sena', 'Tokuji. Il allait bien, alors.', { mood: 'doute' }],
        ['sena', 'Tetsuji se promène le col ouvert, toute la rue se retourne. Tu vas le dire aux gradins, alors. Laisse-moi un peu d’avance. Tsubame doit l’apprendre avant eux.', { if: { is: ['kumo.tetsuji', 'parle'] } }],
        ['sena', 'Tetsuji m’a dit bonsoir trois fois. Tu lui as promis de te taire. Tiens ta promesse. Moi, j’ai lu toute seule.', { if: { is: ['kumo.tetsuji', 'promis'] } }],
        ['hero', 'On va voir ta mère ?'],
        ['sena', 'Pas ce soir. En colère, j’ai de l’air pour une phrase. Je veux trouver la bonne.', { mood: 'colère' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['sena', 'Merci de l’avoir dit en entier. D’habitude, on me coupe les phrases en deux. Pour m’économiser.', { mood: 'peine', if: { is: ['kumo.annonce', 'dit'] } }],
        ['sena', 'Merci de n’avoir rien dit. J’avais besoin de tout l’air.', { mood: 'peine', if: { is: ['kumo.annonce', 'carton'] } }],
        ['sena', 'Tu m’avais demandé : et si je perds ? À part Tokuji, personne n’a perdu contre elle pour de vrai. Tu serais… troisième.', { mood: 'ruse', if: { is: ['kumo.pari', 'perds'] } }],
        ['sena', 'Tu m’avais demandé : et si je gagne ? J’ai tracé la colonne. À la règle.', { mood: 'ruse', if: { is: ['kumo.pari', 'gagne'] } }],
        ['sena', 'Combat 214. Le premier, en fait.', { shot: 'close' }],
      ],
      do: { bond: ['sena', 1] },
    },
  } },

  // Seulement si l'on a promis de parler. Le rappel vient au perron (kumo.masae.decide).
  'kumo.tetsuji.aveu': { who: 'kumo.tetsuji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.tetsuji', 'Avant le combat des apprentis, le courrier a demandé la parole. Article neuf, on écoute assis.', { mood: 'peur' }],
        ['hero', 'Les adversaires de Tsubame étaient malades. On les choisissait la veille.'],
        ['kumo.bunzo', 'Ha !', { mood: 'joie' }],
        ['hero', 'Le meunier avait de la fièvre. J’ai l’ordonnance.'],
        ['kumo.densuke', 'L’ordonnance ! Il y a même l’ordonnance !', { mood: 'joie' }],
        ['hero', 'Ce n’est pas un numéro.', { mood: 'colère' }],
        ['kumo.bunzo', 'Encore ! Avec la même tête !', { mood: 'joie' }],
        ['hero', '« Chute simple, vingt ryôs. Chute avec roulade… »'],
        ['kumo.densuke', 'Avec roulade ! Debout ! Tout le monde debout !', { mood: 'joie', shot: 'wide' }],
        ['kumo.tetsuji', 'Ils applaudissent. Je ne peux pas les faire asseoir. C’est l’article sept.', { mood: 'peur' }],
        ['hero', 'Sena, dis-leur, toi.'],
        ['sena', 'Arrête. Regarde-les. Ils sont tellement contents.', { mood: 'peine', shot: 'close' }],
        ['kumo.tetsuji', 'Je vais refermer mon col.', { mood: 'peine' }],
      ],
    },
  } },
}

// Le soir ou la nuit : une attente du matin ne se montre que dans ce cas.
const tard = { hour: [1, 2] }
export const quests = {
  'kumo.deuxieme': {
    kind: 'main', rank: 'C', title: 'La deuxième ligne', hook: 'Bunzo agite sa louche en direction de ton sac.', if: { flag: 'feuille.routes' },
    from: { who: 'kumo.bunzo', talk: 'kumo.bunzo.reclamation' },
    steps: [
      { kind: 'wait', hour: 0, if: tard, at: lieu('center', -71, 0, 'Entre les deux marmites', { r: 5 }), goal: 'De nuit, la craie ne se lit pas. Attends le jour entre les deux marmites.' },
      {
        kind: 'find', goal: 'Lis les trois tableaux de la ville : les soupes, les escaliers, l’arène.',
        spots: [
          { at: lieu('center', -71, 3.5, 'Ardoise des soupes'), name: 'Ardoise des soupes', note: '1. Mumé. 3. Bunzo. 4. L’auberge du Palier. 5. La cantine de l’école, « pour le courage ». Entre le 1 et le 3, l’ardoise est propre. Rien n’a été effacé. Rien n’a été écrit.' },
          { at: lieu('school', -12, 4, 'Ardoise des escaliers'), name: 'Ardoise des escaliers', note: '1. La Grande Raide. 3. L’escalier du barbier. 4. Celui qui ne mène nulle part, « belle rampe ». Un escargot dort sur la deuxième ligne. Il a toute la place.' },
          { at: lieu('arena', -9, -1, 'Ardoise de l’arène'), name: 'Ardoise de l’arène', note: '1. Tsubame, 212 victoires. Puis une ligne nue. Au pied du mur, juste dessous, la craie tombée fait un petit tas, haut comme une main.' },
        ],
      },
      { kind: 'talk', who: 'kumo.kiku', talk: 'kumo.kiku.saute', goal: 'Porte la réclamation de Bunzo à Kiku, au pied du grand Tableau.' },
      { kind: 'trial', game: 'race', at: lieu('court', -12, 2, 'Pied de la Grande Raide', { r: 5 }), goal: 'Monte la Grande Raide avant la fin du sablier. Il te faut un rang.' },
      { kind: 'talk', who: 'kumo.kiku', talk: 'kumo.kiku.rang', goal: 'Va chercher ton rang auprès de Kiku.' },
      { kind: 'talk', who: 'sena', talk: 'kumo.sena.banc', at: lieu('arena', -66, -6, 'Dernier banc avant la côte'), goal: 'Quelqu’un a vu tous les combats. Cherche le dernier banc avant la côte de l’arène.' },
      {
        kind: 'walk', who: 'sena', at: lieu('arena', -66, -6, 'Dernier banc avant la côte'), to: lieu('arena', 0, -8, 'Gradins du haut', { r: 4 }), goal: 'Monte aux gradins avec Sena. C’est elle qui règle le pas.',
        lines: [
          ['sena', 'Huit marches. Une pause. C’est la règle.'],
          ['hero', 'Qui l’a faite ?'],
          ['sena', 'Mes poumons.'],
          ['sena', 'Ne ralentis pas. Ça m’énerve.', { mood: 'colère' }],
          ['hero', 'Je refaisais ma sandale.'],
          ['sena', 'Elle va bien, ta sandale.', { mood: 'ruse' }],
          ['sena', 'Banc huit. Il penche. J’aime bien.'],
          ['hero', 'Et ton deuxième, il est comment ?'],
          ['sena', 'Mon deuxième ?', { mood: 'doute' }],
          ['sena', 'Quarante-trois bancs. Un. Trois. Quatre.', { mood: 'peur' }],
          ['sena', 'Moi aussi.', { mood: 'peur' }],
          ['hero', 'On s’assoit ?'],
          ['sena', 'Non. Là, je préfère monter.'],
        ],
      },
      { kind: 'wait', hour: 1, at: lieu('arena', 0, -8, 'Gradins du haut', { r: 5 }), goal: 'Garde le banc avec Sena jusqu’à l’heure du combat. Les gens s’assoient large.' },
      { kind: 'talk', who: 'sena', talk: 'kumo.sena.gradins', at: lieu('arena', 0, -8, 'Gradins du haut'), goal: 'Regarde le combat 213 avec Sena et Killer Bee.' },
      { kind: 'talk', who: 'kumo.bunzo', talk: 'kumo.bunzo.bols', leave: true, goal: 'Annonce la nouvelle à Bunzo. Doucement.' },
      { kind: 'wait', hour: 0, if: tard, at: lieu('center', -71, 0, 'Près de la marmite', { r: 5 }), goal: 'Les nuits sont froides, ici. Attends le matin près de la marmite de Bunzo.' },
    ],
    reward: [{ xp: 140 }, { money: 35 }, { give: 'kumo-rang' }],
  },
  'kumo.gauche': {
    kind: 'main', rank: 'C', title: 'Le côté ouvert', hook: 'Sena a sorti onze carnets et les recompte.', if: { done: 'kumo.deuxieme' },
    from: { who: 'sena', talk: 'kumo.sena.carnets' },
    steps: [
      { kind: 'wait', hour: 0, if: tard, at: lieu('arena', -16, 5, 'Petite cour', { r: 5 }), goal: 'La nuit, tout a l’air usé. Attends le jour dans la petite cour.' },
      {
        kind: 'find', goal: 'Fouille la cour où Tsubame s’entraîne. Regarde ce qui est usé.',
        spots: [
          { at: lieu('arena', -16, 8, 'Mur de la cour'), name: 'Deux clous', note: 'Deux clous pour deux vestes. Le plus haut brille. Sur le plus bas, une araignée a fait sa toile, et quelqu’un passe le chiffon tout autour sans la déranger.' },
          { at: lieu('arena', -20, 3, 'Poteau de frappe'), name: 'Poteau de frappe', note: 'Usé des deux côtés. À droite, les coups sont à hauteur d’épaule. À gauche, une main plus bas, et plus vieux. Les deux séries ne se croisent jamais.' },
          { at: lieu('arena', -19, -6, 'Marche des sandales'), name: 'Marche creusée', note: 'On s’assoit ici pour nouer ses sandales. La pierre a deux creux, côte à côte. Celui de droite est tiède. L’autre garde l’eau de la dernière pluie.' },
        ],
      },
      { kind: 'fight', foe: 'kumo.tokuji', at: lieu('arena', -11, 2, 'Sac de sable', { r: 4 }), goal: 'Lis le combat 47, puis demande à Tokuji de viser ton côté gauche.' },
      { kind: 'talk', who: 'kumo.tokuji', talk: 'kumo.tokuji.chaise', goal: 'Demande à Tokuji ce qu’il a vraiment vu au combat 47.' },
      { kind: 'wait', hour: 2, at: lieu('arena', -8, 0, 'Pied des gouttières', { r: 5 }), goal: 'Attends la nuit au pied des gouttières.' },
      { kind: 'trial', game: 'toits', at: lieu('arena', -8, 0, 'Pied des gouttières', { r: 5 }), goal: 'Suis la championne sur les toits. Elle ne parle qu’à ceux qui tiennent la cadence.', with: { rival: 'tsubame', twist: 'vent' } },
      { kind: 'talk', who: 'tsubame', talk: 'kumo.tsubame.tuiles', at: lieu('arena', -19, 7, 'Petite cour, sous le dernier toit'), goal: 'Tsubame a repris pied dans la petite cour. Rejoins-la, si tu trouves de l’air.' },
      { kind: 'talk', who: 'sena', talk: 'kumo.sena.lanterne', goal: 'Une lanterne attend sur le banc de l’arène. Raconte tout à Sena.' },
      { kind: 'wait', hour: 0, if: tard, at: lieu('arena', -7, 0, 'Pied des gradins', { r: 5 }), goal: 'Sena te laisse sa lanterne. Attends le jour. Là-haut, on court encore.' },
    ],
    reward: [{ xp: 160 }, { money: 40 }],
  },
  'kumo.gant': {
    kind: 'main', rank: 'B', title: 'Dix gants gauches', hook: 'Okinu regarde tes mains, puis ce qui dépasse de ton sac.', if: { done: 'kumo.gauche' },
    from: { who: 'kumo.okinu', talk: 'kumo.okinu.pli' },
    steps: [
      { kind: 'wait', hour: 0, if: tard, at: lieu('school', 1, 0, 'Atelier d’Okinu', { r: 5 }), goal: 'À la lampe, toutes les mains se ressemblent. Attends le jour dans l’atelier.' },
      {
        kind: 'find', goal: 'Fouille l’atelier d’Okinu. À qui va ce gant ?',
        spots: [
          { at: lieu('school', 13, 6, 'Meuble aux tiroirs'), name: 'Tiroir des gauches', note: 'Neuf gants dans du papier de soie, un par printemps, et la place du dixième. Le cuir du premier a jauni. La taille n’a pas bougé d’un point.' },
          { at: lieu('school', 0, -5, 'Pile de patrons'), name: 'Patron de papier', note: 'Le contour d’une main gauche, au crayon. Le petit doigt part de travers. Elle ne tenait pas en place : le trait a bavé deux fois. En haut, l’encre du nom est partie. Un blanc, sept lettres.' },
          { at: lieu('school', -11, 3, 'Fenêtre de l’atelier'), name: 'Doublure du gant', note: 'À contre-jour, on voit un nœud de fil rouge, là où Okinu coud le nom des clients. Elle l’a cousu dix fois. Elle jure qu’elle ne sait pas faire de nœuds.' },
        ],
      },
      { kind: 'trial', game: 'scrolls', at: lieu('school', 1, 0, 'Étagère aux registres'), goal: 'Retrouve la première commande de ce gant dans les registres d’Okinu.' },
      { kind: 'talk', who: 'kumo.yasuke', talk: 'kumo.yasuke.noeud', goal: 'Montre le nœud à Yasuke, le cordier. C’est le métier de ses mains.' },
      {
        kind: 'walk', who: 'kumo.okinu', to: lieu('arena', -1, -2, 'Bord de la piste', { r: 4 }), goal: 'Accompagne Okinu jusqu’à l’arène. Tiens la cadence.',
        lines: [
          ['kumo.okinu', 'Plus vite. Tu marches comme une moufle.'],
          ['kumo.okinu', 'Regarde celui-là, le boulanger. Pouce rongé. Il doit de l’argent.', { mood: 'ruse' }],
          ['hero', 'Vous voyez ça à ses mains ?'],
          ['kumo.okinu', 'À une seule. L’autre est amoureuse, elle ne sait rien.'],
          ['kumo.okinu', 'Cinquante-huit ans de métier, et je n’ai jamais livré un gant. On vient les chercher. On fait la queue. On dit merci.'],
          ['hero', 'Pourquoi celui-là, alors ?'],
          ['kumo.okinu', 'Parce que personne ne vient.', { mood: 'peine' }],
          ['kumo.okinu', 'Vous êtes bien, là-dedans ? On arrive. Ne vous froissez pas.'],
          ['hero', 'Il a répondu ?'],
          ['kumo.okinu', 'C’est un gant. Tu me prends pour qui ?', { mood: 'colère' }],
          ['kumo.okinu', 'La première année, j’ai cru que je vieillissais. La deuxième, j’en étais sûre. La troisième, je me suis dit : et si c’étaient les autres ?', { mood: 'doute' }],
          ['hero', 'Vous en avez parlé à quelqu’un ?'],
          ['kumo.okinu', 'À l’intendante. Elle m’a servi un thé. Quand tu poses une question et qu’on te sert un thé, compte tes cuillères en partant.', { mood: 'ruse' }],
          ['kumo.okinu', 'Elle a des mains de cordier, Fumie. Des cals en travers. Elle dit que c’est le repassage.', { mood: 'doute' }],
          ['kumo.okinu', 'Ralentis. Je n’ai pas dit que je fatiguais. J’ai dit ralentis.'],
          ['kumo.okinu', 'Si personne n’en veut, j’arrête. Ma nièce dit que je ne pourrai pas. Que je coudrai des doigts aux rideaux.', { mood: 'peine' }],
          ['kumo.okinu', 'On y est. Comment je suis ? Non, ne réponds pas. Donne-moi le gant. C’est moi qui le présente.'],
        ],
      },
      { kind: 'talk', who: 'tsubame', talk: 'kumo.tsubame.gant', goal: 'Regarde Tsubame essayer le gant gauche.' },
      { kind: 'talk', who: 'kumo.masae', talk: 'kumo.masae.sejour', at: lieu('arena', 0, 1.5, 'Bord de la piste'), goal: 'L’intendante est là. Tiens-toi comme tu peux.' },
      { kind: 'wait', hour: 2, at: lieu('arena', -7, 0, 'Pied des gradins', { r: 5 }), leave: true, goal: 'Ta place est retenue pour demain matin. Attends la nuit au pied des gradins.' },
    ],
    reward: [{ xp: 170 }, { money: 45 }, { give: 'kumo-mitaines' }],
  },
  'kumo.classement': {
    kind: 'main', rank: 'B', title: 'Quatrième sur quatre', hook: 'Sena a trouvé un article qui t’arrange.', if: { done: 'kumo.gant' },
    from: { who: 'sena', talk: 'kumo.sena.challenger' },
    steps: [
      { kind: 'wait', hour: 0, if: tard, at: lieu('arena', -7, 0, 'Pied des gradins', { r: 5 }), goal: 'Le guichet ouvre avec le jour. C’est sûrement un article. Attends au pied des gradins.' },
      { kind: 'talk', who: 'kumo.tetsuji', talk: 'kumo.tetsuji.inscription', goal: 'Demande ton inscription à Tetsuji, au guichet de l’arène.' },
      { kind: 'trial', game: 'tournoi', at: lieu('arena', 0, 0, 'Fête des qualifications', { r: 5 }), goal: 'Bats Tokuji aux trois stands des qualifications.', with: { rival: 'kumo.tokuji', stands: ['anneaux', 'tambour', 'bras'] } },
      { kind: 'fight', foe: 'kumo.portier', at: lieu('arena', -2, -1, 'Porte des adversaires', { r: 4 }), goal: 'Fais reculer Gonta d’un pas.' },
      { kind: 'go', at: lieu('arena', 0, -8, 'Dessous des gradins', { r: 3 }), goal: 'Descends sous les gradins avec la clé de Gonta.' },
      {
        kind: 'find', goal: 'Fouille le vestiaire des adversaires de Tsubame.',
        spots: [
          { at: lieu('arena', 1, -9, 'Crochets du vestiaire'), name: 'Tablier du meunier', note: 'Il est encore blanc de farine. Dans la poche, une ordonnance : « Forte fièvre. Trois semaines au lit. » Elle est datée de la veille du combat 213.' },
          { at: lieu('arena', -3, -9, 'Casier sans cadenas'), name: 'Liasse de reçus', note: '« Chute simple, vingt ryôs. Chute avec roulade, trente. Boiterie, à discuter. » En bas, des croix, des initiales, et un « merci » très appliqué.' },
          { at: lieu('arena', 5, -1.5, 'Banc des vaincus'), name: 'Béquille neuve', note: 'L’étiquette est nouée à la poignée : « À rendre après le combat. » Le bout est usé tout droit, comme par quelqu’un qui n’en avait pas besoin.' },
        ],
      },
      { kind: 'fight', foe: 'kumo.boiteux', at: lieu('arena', -2, 0, 'Milieu de la piste', { r: 4 }), goal: 'Affronte l’adversaire tiré au sort. Garde un œil sur sa jambe.' },
      { kind: 'talk', who: 'kumo.tetsuji', talk: 'kumo.tetsuji.liste', goal: 'Montre à Tetsuji ce que tu as trouvé avec les balais.' },
      { kind: 'wait', hour: 1, at: lieu('arena', -7, 0, 'Pied des gradins', { r: 5 }), goal: 'Attends que les gradins se vident.' },
      { kind: 'talk', who: 'sena', talk: 'kumo.sena.ecriture', goal: 'Sena est restée sur son banc. Montre-lui le carton.' },
      { kind: 'talk', who: 'kumo.tetsuji', talk: 'kumo.tetsuji.aveu', at: lieu('arena', -15, 1, 'Bord de la piste'), if: { is: ['kumo.tetsuji', 'parle'] }, goal: 'Les gradins se remplissent. Dis-leur ce que tu as trouvé.' },
      { kind: 'wait', hour: 0, if: tard, at: lieu('arena', -7, 0, 'Pied des gradins', { r: 5 }), goal: 'Tetsuji compte ses chaises. Attends le matin au pied des gradins.' },
    ],
    reward: [{ xp: 190 }, { money: 55 }],
  },
}

export const items = {
  'kumo-pli-blanc': { name: 'Pli sans destinataire', kind: 'key', text: '« À », un blanc, « arène des cimes ». Le blanc a exactement la longueur d’un nom.' },
  'kumo-carnets': { name: 'Carnets de Sena', kind: 'key', text: 'Onze carnets, 213 combats. L’arbitre du premier est un patapouf à trois doigts. Aucune page n’est cornée.' },
  'kumo-gant': { name: 'Gant gauche', kind: 'key', text: 'Un cuir souple, le petit doigt un peu de travers, un nœud rouge dans la doublure. Personne n’est venu le chercher.' },
  'kumo-carton': { name: 'Carton d’ordre', kind: 'key', text: '« Il a été décidé que le courrier tomberait sans se faire mal. » Les d ont le dos rond.' },
  'kumo-rang': { name: 'Carton de quatrième', kind: 'gear', slot: 'charme', stats: { elan: 8 }, text: 'Il donne droit à une place assise, une réclamation et un demi-ressemelage. La chèvre a le même, mâché.' },
  'kumo-mitaines': { name: 'Mitaines d’Okinu', kind: 'gear', slot: 'mains', stats: { garde: 2, vie: 8 }, text: 'Elles sont à ta taille. Okinu n’a rien demandé, elle avait pris les mesures en te disant bonjour.' },
}

export const foes = {
  'kumo.tokuji': { name: 'Tokuji', school: 'voltige', level: 5, person: 'kumo.tokuji', intro: 'kumo.tokuji.mannequin', lose: 'kumo.tokuji.releve', fate: 's’assoit dans le sable et demande si c’était bien le côté gauche' },
  'kumo.portier': { name: 'Gonta, le portier', person: 'kumo.gonta', school: 'porter', level: 6, intro: 'kumo.tetsuji.portier', win: 'kumo.tetsuji.cle', lose: 'kumo.tetsuji.releve', fate: 'recule d’un pas, et regarde ce pas avec étonnement' },
  'kumo.boiteux': { name: 'Rokuzo, le boiteux', person: 'kumo.rokuzo', school: 'doublures', level: 7, intro: 'kumo.tetsuji.boiteux', lose: 'kumo.sena.sable', fate: 'rend sa boiterie, sa moustache, et s’en va en courant' },
}
