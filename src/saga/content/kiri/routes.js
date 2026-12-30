// Au feu de camp ou sur le pont d'un bateau : cinq conversations autour du port de brume. Chacune se joue une fois.
const joie = { mood: 'joie' }, peine = { mood: 'peine' }, doute = { mood: 'doute' }, peur = { mood: 'peur' }, ruse = { mood: 'ruse' }, colere = { mood: 'colère' }, epuise = { mood: 'épuisé' }
const pres = (mood) => ({ mood, shot: 'close' })
const route = (who, conditions, nodes) => ({ who, road: true, if: { all: [{ flag: 'feuille.routes' }, { not: 'coeur.fin' }, ...conditions] }, start: 'a', nodes })

export const talks = {
  'kiri.route.annonce': route('rino', [{ done: 'kiri.brume' }, { not: 'cloche.kiri' }], {
    a: {
      say: [
        ['rino', 'Ici Rinô, je passe derrière toi, je prends le sel.'],
        ['hero', 'On n’est plus au port.'],
        ['rino', 'Je sais. C’est ridicule. J’arrête.', epuise],
        ['rino', 'Ici Rinô, je m’assois.', colere],
        ['rino', 'Ça repose, tu sais ? Là-bas, personne ne te tombe dessus sans dire son nom. Ici, il y a des arbres, et ils ne préviennent pas.', joie],
        ['rino', 'Tu l’as entendue, toi, la voix du quai neuf ? Elle dit « ici », et après, il n’y a rien. Un trou de la taille d’un nom.', doute],
        ['rino', 'J’ai répondu bonsoir. Dans la brume, quelqu’un s’est mouché.', peine],
      ],
      pick: [
        { text: 'Ici {nom}. Je suis à ta gauche.', to: 'gauche', do: { bond: ['rino', 1] } },
        { text: 'Tu as peut-être été la première à répondre.', to: 'premiere', do: { bond: ['rino', 1] } },
      ],
    },
    gauche: { say: [['rino', 'Bien reçu. Ici Rinô, à ta droite.', joie], ['rino', 'Voilà. On est au complet. Passe-moi le sel, je l’ai reposé chez toi.', joie]] },
    premiere: { say: [['rino', 'Alors on y retournera, et je répondrai mieux que « bonsoir ». C’est maigre, « bonsoir », pour quelqu’un qui attend.', peine], ['hero', 'Tu dirais quoi ?'], ['rino', 'Je ne sais pas. « Tu as mangé ? »', pres('peine')]] },
  }),

  'kiri.route.garde': route('rino', [{ done: 'kiri.quai' }, { not: 'cloche.kiri' }], {
    a: {
      say: [
        ['rino', 'Tu l’as retrouvé, et tu as la tête de quelqu’un qui vient de perdre son sac.', doute],
        ['hero', 'Il ne rentrera pas sans les autres.'],
        ['rino', 'Il a raison.'],
        ['hero', 'Je sais.'],
        ['rino', 'Et tu lui en veux.', ruse],
      ],
      pick: [
        { text: 'Un peu. Beaucoup, entre midi et le soir.', to: 'peu', do: { set: ['kiri.route.tete', 'colere'] } },
        { text: 'J’ai peur de redescendre sur ce quai et d’appeler un seau.', to: 'peur', do: { set: ['kiri.route.tete', 'peur'] } },
      ],
    },
    peu: { say: [['rino', 'Alors le matin, tu es de bonne humeur. J’organiserai les retrouvailles le matin.', joie], ['rino', 'Donne-moi une raison de le trouver bien, ton Nao. Une vraie. Je pars de zéro, moi.', doute]], to: 'betise' },
    peur: { say: [['rino', 'On va prendre de l’avance, alors. Chaque soir, tu me racontes une bêtise à lui. Je la garde aussi.', peine], ['rino', 'À deux, ça fait deux endroits où il est.', peine]], to: 'betise' },
    betise: {
      say: [
        ['hero', 'Il a livré une lettre de rupture à la mauvaise sœur.'],
        ['rino', 'Non.', joie],
        ['hero', 'Elle a épousé le facteur.'],
        ['rino', 'Non ! Quel facteur ? Lui ?', joie],
        ['hero', 'Le vrai. Nao a tenu les fleurs. Il éternuait.'],
        ['rino', 'D’accord. Celle-là, on ne me la reprendra pas. Même si on me la fait oublier, je me réveillerai en riant sans savoir pourquoi.', pres('joie')],
      ],
      do: [{ set: 'kiri.garde' }, { bond: ['rino', 1] }],
    },
  }),

  'kiri.route.chaussettes': route('nao', [{ done: 'kiri.debarquer' }], {
    a: {
      say: [
        ['nao', 'Ici Nao, je m’incruste jusqu’au prochain croisement !', joie],
        ['rino', 'Enlève tes chaussures.'],
        ['nao', 'On se connaît à peine.', ruse],
        ['rino', 'Je commence toujours par les pieds. Elles sont à qui, ces chaussettes ?', doute],
        ['nao', 'À un monsieur qui n’avait plus de nom et qui avait deux paires.'],
        ['nao', 'J’ai voulu les lui rendre. Il a dit : « Je vous en prie, elles sont à votre nom. » Regarde, à l’intérieur. Il l’a écrit.', peine],
        ['hero', 'N, A, O. L’encre a tenu ?'],
        ['nao', 'Elle s’en allait tous les matins. Il repassait dessus tous les soirs. Je faisais semblant de dormir.', pres('peine')],
        ['nao', 'Tu pleures ?', doute],
        ['rino', 'Oui. Et ça sent le hareng. Remets tes chaussures.', peine],
      ],
      pick: [
        { text: 'Raconte-lui la mauvaise sœur, pour la peine.', to: 'soeur' },
        { text: 'Tu les laves, au moins ?', to: 'laver' },
      ],
    },
    soeur: {
      say: [
        ['nao', 'Ah ! Alors, j’avais deux enveloppes, la même rue, et un gros rhume…', joie],
        ['rino', 'Elle a épousé le facteur. Tu tenais les fleurs. Tu éternuais.', { if: { flag: 'kiri.garde' }, mood: 'joie' }],
        ['nao', 'Comment tu sais ça ?', { if: { flag: 'kiri.garde' }, mood: 'doute' }],
        ['rino', 'On te gardait à deux.', { if: { flag: 'kiri.garde' }, mood: 'peine', shot: 'close' }],
        ['nao', 'Elle a épousé le facteur ! Et devine qui tenait les fleurs. Devine qui y est allergique.', { if: { not: 'kiri.garde' }, mood: 'joie' }],
        ['rino', 'D’accord. Tu peux rester jusqu’au croisement d’après.', { if: { not: 'kiri.garde' }, mood: 'joie' }],
      ],
      to: 'fin', do: { bond: ['nao', 1] },
    },
    laver: {
      say: [
        ['nao', 'À l’envers. Pour ne pas abîmer les lettres.', peine],
        ['nao', 'Bon, et aussi parce que je ne sais pas les laver à l’endroit.', ruse],
      ],
      to: 'fin', do: { bond: ['nao', 1] },
    },
    fin: { say: [['nao', 'Je prends à gauche, au croisement. J’ai trente-deux lettres et un gâteau. Le gâteau n’a pas d’adresse. On le mange ?', joie]] },
  }),

  'kiri.route.osen': route('rino', [{ any: [{ is: ['kiri.choix', 'quai'] }, { is: ['kiri.choix', 'large'] }] }], {
    a: {
      say: [
        ['rino', 'Un pli d’Osen. Elle appuie tellement qu’on lit au dos.', joie],
        ['kiri.osen', '« Ici Osen ! Je vous écris du bout du quai ! Il fait humide ! »', joie],
        ['kiri.osen', '« Avant-hier, purée complète ! Cent douze lanternes dans la rue, une par personne ! On aurait dit que le ciel s’était trompé d’étage ! »', { if: { is: ['kiri.choix', 'quai'] }, mood: 'joie' }],
        ['kiri.osen', '« Samedi, ils avaient une heure de retard ! Tout le port faisait semblant de pêcher ! Puis on a vu le canard sur la voile ! Je n’ai même pas eu à crier ! »', { if: { is: ['kiri.choix', 'large'] }, mood: 'joie' }],
        ['kiri.osen', '« Dites-moi, comment on chuchote, par écrit ? »', pres('doute')],
        ['rino', 'Elle attend une réponse. Il y a une enveloppe, un timbre, et une flèche vers le timbre.', ruse],
      ],
      pick: [
        { text: '« On écrit plus petit. »', to: 'petit', do: { bond: ['kiri.osen', 1] } },
        { text: '« On écrit à une seule personne. »', to: 'seule', do: { bond: ['kiri.osen', 1] } },
      ],
    },
    petit: { say: [['rino', 'Elle va s’acheter une plume fine et percer la table.', joie], ['rino', 'Je lui dessine la taille. Comme ça. Une fourmi qui aurait un secret.', joie]] },
    seule: { say: [['rino', 'Oh.', peine], ['rino', 'Je l’écris. Et je signe pour nous deux, sinon elle va l’annoncer au marché.', joie]] },
  }),

  'kiri.route.cafe': route('rino', [{ done: 'kiri.passeur' }], {
    a: {
      say: [
        ['rino', 'Goûte. C’est le café de ton rameur. Il m’a noté la recette. Onze lignes, numérotées.'],
        ['hero', 'Il manque quelque chose.'],
        ['rino', 'J’ai suivi les onze lignes !', colere],
        ['hero', 'Il sucre en cachette.'],
        ['rino', 'Ce n’est pas… Attends. Ligne douze, au dos, minuscule. « Une cuillère. Ne le dites pas. »', joie],
        ['rino', 'Il m’a demandé ton âge, aussi. Il a compté sur ses doigts, et il a refermé la main.', doute],
        ['hero', 'Il a attendu quelqu’un, tout un hiver, près d’un pont. Quelqu’un de six ans.'],
        ['rino', 'Et personne n’est venu.', peine],
      ],
      pick: [
        { text: 'Il pleuvait. J’étais déjà sous la porte de Genjirô.', to: 'porte', do: { set: ['kiri.route.pont', 'porte'] } },
        { text: 'J’aurais pu grandir sur ce navire.', to: 'navire', do: { set: ['kiri.route.pont', 'navire'] } },
      ],
    },
    porte: {
      say: [
        ['rino', 'Alors il a passé un hiver dehors parce que quelqu’un d’autre avait ouvert.', peine],
        ['hero', 'Il gardait une couverture. Il l’avait mise à sécher tous les soirs.'],
        ['rino', 'Dis-le-lui. Qu’on t’avait ouvert. Je suis sûre qu’il a une case pour ça, dans son carnet, et qu’elle est vide.', pres('peine')],
      ],
    },
    navire: {
      say: [
        ['rino', 'Tu aurais fait un marin épouvantable.', joie],
        ['hero', 'Merci.'],
        ['rino', 'Tu serais là-bas, à râler dans les cordages. Et un soir, on t’aurait amené Nao, tout trempé.', doute],
        ['rino', 'Tu l’aurais eu quand même. C’est bizarre. J’ai retourné ça dans tous les sens, et vous finissez toujours à côté.', pres('peine')],
      ],
    },
  }),
}
