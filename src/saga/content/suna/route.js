// Six feux de camp avec Rinô, avant ou après la ville de verre. Le plus avancé vient en premier.
const feu = (conditions, talk) => ({ who: 'rino-suna', road: true, if: { all: [{ flag: 'feuille.routes' }, { not: 'coeur.fin' }, ...conditions] }, start: 'a', ...talk })
const sansNao = { not: 'cloche.kiri' }
const foule = { is: ['suna.choix', 'foule'] }
const ficelle = { is: ['suna.route.fil', 'ficelle'] }

export const talks = {
  'suna.route.battant': feu([{ item: 'battant-suna' }], { nodes: {
    a: {
      say: [
        ['rino', 'Tu tournes à gauche depuis midi. Je te suis, donc je tourne aussi. On a croisé deux fois la même vache.', { mood: 'épuisé' }],
        ['hero', 'C’est le battant.'],
        ['rino', 'On avait dit un jour chacun.', { mood: 'colère' }],
        ['hero', 'Je n’ai pas mal.'],
        ['rino', 'Je n’ai pas demandé. On devrait le jeter au fond d’un puits.'],
        ['hero', 'D’un puits.'],
        ['rino', 'Oui. Bon. Je l’ai entendu en le disant.', { mood: 'épuisé' }],
        ['hero', 'La nuit, je colle l’oreille dessus. Pour voir si j’y suis.', { if: { not: 'cloche.ame' }, mood: 'peur', shot: 'close' }],
        ['rino', 'Et ça dit quoi ?', { if: { not: 'cloche.ame' }, mood: 'peur' }],
        ['hero', 'C’est froid.', { if: { not: 'cloche.ame' } }],
      ],
      pick: [
        { text: '[Pousser le sac vers elle]', to: 'donner' },
        { text: 'Je le garde encore un peu.', to: 'garder' },
      ],
    },
    donner: {
      say: [
        ['rino', 'Voilà. C’était si… Ah. Ah oui. Attends. Ne m’aide pas.', { mood: 'épuisé' }],
        ['hero', 'On avait dit un jour chacun.'],
        ['rino', 'Va regarder la vache.', { mood: 'colère' }],
      ],
      to: 'fil', do: [{ set: ['suna.route.sac', 'rino'] }, { bond: ['rino', 1] }],
    },
    garder: {
      say: [
        ['rino', 'Combien, un peu ?'],
        ['hero', 'Vingt-trois jours.'],
        ['rino', 'Alors je prends le vingt-quatrième.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fil', do: [{ set: ['suna.route.sac', 'garde'] }, { bond: ['rino', 1] }],
    },
    fil: {
      say: [
        ['rino', 'La ficelle entre nos sacs est presque sciée. Je l’enlève ?', { if: ficelle }],
        ['hero', 'Non.', { if: ficelle }],
        ['rino', 'Non. J’en ai racheté, de toute façon.', { if: ficelle, mood: 'joie' }],
      ],
    },
  } }),

  'suna.route.choix': feu([{ done: 'suna.eau' }, { flag: 'suna.choix' }], { start: [{ if: foule, to: 'place' }, 'portes'], nodes: {
    place: {
      say: [
        ['rino', 'Je t’avais dit porte par porte.', { mood: 'colère' }],
        ['hero', 'Je sais.'],
        ['rino', 'Quatre points, à midi, en plein soleil. Et le soir, l’eau était gratuite, et ils chantaient tous. J’étais furieuse. Ils chantaient très bien.', { mood: 'colère' }],
        ['hero', 'Tu aurais préféré quoi ?'],
        ['rino', 'Avoir raison. J’avais raison. Ça n’a servi à personne.', { mood: 'épuisé' }],
      ],
      to: 'choix',
    },
    portes: {
      say: [
        ['rino', 'C’est moi qui voulais les portes. Tu m’as écoutée.', { mood: 'peine' }],
        ['rino', 'Je tenais une dame par les épaules, et ça sentait le papier brûlé. J’ai cru que c’était du pain. J’ai eu faim.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Ils s’étaient assis avant de l’apprendre. Tous.'],
        ['rino', 'Oui. Et maintenant ils paient l’eau, assis.', { mood: 'colère' }],
      ],
      to: 'choix',
    },
    choix: {
      say: [['rino', 'Alors ? Ne me laisse pas parler toute seule, je finis toujours par gagner.', { mood: 'doute' }]],
      pick: [
        { text: 'La prochaine fois, c’est toi qui décides.', to: 'decide' },
        { text: 'On a eu tort à deux.', to: 'deux' },
        { text: '[Lui servir son bol en premier]', to: 'bol' },
      ],
    },
    decide: {
      say: [
        ['rino', 'Ah non.', { mood: 'peur' }],
        ['hero', 'Tu vois.'],
        ['rino', 'Je vois. C’est très désagréable, comme argument.'],
      ],
      to: 'fin',
    },
    deux: { say: [['rino', 'À deux. C’est commode, ça fait moitié moins lourd. Bon. Donne-moi ma moitié.', { mood: 'épuisé' }]], to: 'fin' },
    bol: {
      say: [
        ['rino', 'Ne me soigne pas. C’est mon métier.', { mood: 'colère' }],
        ['rino', 'Il est bon. C’est agaçant.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['rino', 'Et dors sur le dos, cette nuit. Tu as porté ce battant toute la semaine. Je ne dis rien. Je regarde ton épaule, et je ne dis rien.', { if: { is: ['suna.route.sac', 'garde'] } }],
        ['rino', 'Et passe-moi la pommade. Pour l’épaule. Oui, la mienne. Pas un mot.', { if: { is: ['suna.route.sac', 'rino'] }, mood: 'épuisé' }],
        ['rino', 'J’ai mis du piment dans la soupe. Une pointe. Je voulais comprendre.', { if: { not: 'suna.route.sac' }, mood: 'peine' }],
        ['hero', 'Et ?', { if: { not: 'suna.route.sac' } }],
        ['rino', 'C’est dégoûtant.', { if: { not: 'suna.route.sac' }, mood: 'joie' }],
      ],
    },
  } }),

  'suna.route.question': feu([{ done: 'suna.tasses' }, sansNao], { nodes: {
    a: {
      say: [
        ['hero', 'Tu dors ?'],
        ['rino', 'Oui.', { mood: 'épuisé' }],
        ['hero', 'Pose-moi une question sur Nao.', { mood: 'peur' }],
        ['rino', 'Il trouve normal de réveiller les gens ?', { mood: 'colère' }],
        ['hero', 'Oui. Une autre.'],
        ['rino', 'Bon. Il éternue comment ?'],
        ['hero', 'Il…'],
        ['hero', 'Je ne sais plus.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Kanbei sait comment chacun soufflait sur sa tasse.', to: 'kanbei' },
        { text: '[Chercher encore, les yeux fermés]', to: 'chercher' },
      ],
    },
    kanbei: {
      say: [
        ['rino', 'Je bois quoi, le matin ?'],
        ['hero', 'Du thé.'],
        ['rino', 'Je déteste le thé. C’est toi qui m’en fais. Je le vide derrière la charrette depuis le premier jour.', { mood: 'ruse' }],
        ['hero', 'Tu aurais pu me le dire.'],
        ['rino', 'Tu le servais avec une tête. Je n’ai pas eu le cœur. Tu vois, tu as un trou, et aucune cloche n’est passée par là.', { mood: 'joie' }],
      ],
      to: 'fin', do: { set: ['suna.route.nao', 'the'] },
    },
    chercher: {
      say: [
        ['hero', 'En trois fois. Il dit pardon entre la deuxième et la troisième.', { mood: 'joie' }],
        ['rino', 'Il s’excuse avant d’avoir fini ?'],
        ['hero', 'Il dit que sinon, il oublie.', { mood: 'peine' }],
      ],
      to: 'fin', do: { set: ['suna.route.nao', 'eternue'] },
    },
    fin: { say: [['rino', 'Une question par soir. Une. Demain, ce sera ses chaussettes. Prépare tes réponses et laisse-moi mourir.', { mood: 'épuisé' }]] },
  } }),

  'suna.route.tapis': feu([{ done: 'suna.arrivee' }], { nodes: {
    a: {
      say: [
        ['hero', 'C’est quoi, ça ?'],
        ['rino', 'Un petit tapis.'],
        ['hero', 'Il dépasse de la charrette. Des deux côtés.'],
        ['rino', 'Elle m’a dit qu’il était petit.', { mood: 'doute' }],
        ['hero', 'Et celui du dessous ?'],
        ['rino', 'Celle d’en face m’a vue acheter le premier. Elle n’a rien dit. Elle a plié un tapis, très lentement, en me regardant.', { mood: 'peur' }],
        ['hero', 'Combien ?'],
        ['rino', 'On ne parle pas d’argent devant un malade.'],
        ['hero', 'Qui est malade ?'],
        ['rino', 'Toi, dans une minute.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'On en laisse un ici.', to: 'laisser' },
        { text: '[S’allonger dessus]', to: 'allonger' },
      ],
    },
    laisser: {
      say: [
        ['rino', 'Lequel ? Vas-y, choisis. Je leur écrirai à toutes les deux que c’est toi.', { mood: 'colère' }],
        ['hero', 'On garde les deux.', { mood: 'peur' }],
        ['rino', 'Voilà. C’est exactement comme ça que ça s’est passé.'],
      ],
      to: 'fin',
    },
    allonger: {
      say: [
        ['hero', 'Il gratte. Et il y a un trou.'],
        ['rino', 'C’est l’aération.'],
        ['hero', 'Rinô.'],
        ['rino', 'J’ai défendu cette aération vingt minutes au bureau d’octroi. Ne me lâche pas maintenant.', { mood: 'colère' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['rino', 'Vingt-quatre ryôs. Voilà, c’est dit. Tu te sens comment ?', { mood: 'peur' }],
        ['hero', 'Pâle.'],
        ['rino', 'Allonge-toi. On a des tapis.', { mood: 'joie' }],
      ],
    },
  } }),

  'suna.route.soif': feu([{ done: 'suna.arrivee' }, sansNao], { nodes: {
    a: {
      say: [
        ['rino', 'Tu marches à côté, comme convenu. C’est pratique. De profil, je vois ta gorge. Elle ne bouge pas quand tu bois.', { if: { is: ['suna.route.fil', 'cote'] }, mood: 'ruse' }],
        ['rino', 'Ta gorge ne bouge pas quand tu bois.', { if: { not: { is: ['suna.route.fil', 'cote'] } }, mood: 'ruse' }],
        ['hero', 'J’ai bu.'],
        ['rino', 'Tu as penché la gourde. Un petit de quatre ans m’a fait le coup la semaine dernière, avec un sirop.'],
        ['hero', 'J’en laisse un fond.'],
        ['rino', 'Pour qui ?'],
        ['hero', 'Au cas où on le croise. Il oublie toujours la sienne.', { mood: 'peine', shot: 'close' }],
        ['rino', 'Elle est de mardi, cette eau. Tu traverses cinq pays pour retrouver ton ami, et tu veux l’empoisonner.', { mood: 'doute' }],
      ],
      pick: [
        { text: '[Boire le fond]', to: 'boire' },
        { text: '[Le verser par terre]', to: 'verser' },
      ],
    },
    boire: {
      say: [
        ['rino', 'Là, elle bouge.', { mood: 'joie' }],
        ['rino', 'Demain, on remplit, et on lui laisse un fond du jour. Et ça, on ne le raconte pas à Takeru.', { mood: 'peine' }],
      ],
      do: { bond: ['rino', 1] },
    },
    verser: {
      say: [
        ['rino', 'Et ça, c’était pour qui ?', { mood: 'doute' }],
        ['hero', 'L’article ne précise pas.'],
        ['rino', 'Voilà que tu parles comme la verseuse. Donne-moi cette gourde avant d’ouvrir un registre.', { mood: 'joie' }],
      ],
    },
  } }),

  'suna.route.sable': feu([{ not: { done: 'suna.arrivee' } }], { nodes: {
    a: {
      say: [
        ['hero', 'Il y a du sable dans ma couverture.', { mood: 'colère' }],
        ['rino', 'Une poignée par soir. Je t’habitue. Quand on prendra la route de la ville de verre, tu ne sentiras plus rien.', { mood: 'ruse' }],
        ['hero', 'Tu l’as trouvé où ?'],
        ['rino', 'Rokuro m’en a vendu un sac.'],
        ['hero', 'Rokuro t’a vendu du sable.'],
        ['rino', 'Il m’a dit le prix en me regardant dans les yeux. Je crois qu’il attendait que je refuse.', { mood: 'épuisé' }],
        ['hero', 'Pourquoi tu n’as pas refusé ?'],
        ['rino', 'Je voulais m’entraîner. Je sais lire la boue, la neige, l’herbe couchée. J’ai marché dans son sac. Ça s’est refermé derrière moi.', { mood: 'peur' }],
        ['rino', 'Si tu pars devant, là-bas, je te perds en dix pas.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Je marcherai derrière toi.', to: 'cote' },
        { text: '[Nouer une ficelle entre vos deux sacs]', to: 'ficelle' },
      ],
    },
    cote: { say: [['rino', 'Et là, c’est toi qui me perds, et tu ne sais même pas lire la boue. À côté. Tu marches à côté, et tu fais du bruit.', { mood: 'colère' }]], to: 'fin', do: { set: ['suna.route.fil', 'cote'] } },
    ficelle: {
      say: [
        ['rino', 'C’est ridicule. On dirait deux chèvres.', { mood: 'colère' }],
        ['rino', 'Fais un double nœud.', { mood: 'peine' }],
      ],
      to: 'fin', do: [{ set: ['suna.route.fil', 'ficelle'] }, { bond: ['rino', 1] }],
    },
    fin: { say: [['rino', 'Et secoue ta couverture au-dessus du sac. Il est encore à moitié plein, je ne vais pas en racheter.']] },
  } }),
}
