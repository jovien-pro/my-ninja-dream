// L'examen Genin, « Le nom de l'autre ».
//
// Faits laissés dans la sauvegarde, lus ailleurs dans l'histoire :
//   genin.nom     à qui était le nom porté : takeru, setsu, yuzu, gonta, jubei, nene, ritsu
//   genin.arret   pour qui le héros s'est arrêté entre deux manches : gonta, jubei, les-deux, personne
//   genin.corde   'tenue' ou 'denouee'
//   genin.nao     'porte' ou 'sacoche' : où est la neuvième plaquette
//   genin.premier qui a passé la porte en premier : hero, takeru, ensemble
//   genin.sosie   vrai si le héros sait que Nene est deux
// La médaille est le fait habituel epreuve.feuille.porte.

export const people = {
  'examen.takeru': { name: 'Takeru', role: 'Candidat, troisième essai', body: { look: 'examen.takeru' }, voice: 'Fanfaron, phrases courtes. Fait le bien en cachette et se fâche si on le remarque.' },
  'examen.isao': { name: 'Isao', role: 'Examinateur', body: { look: 'examen.isao' }, voice: 'Taquin. Enseigne sans le vouloir et nie l’avoir fait.' },
  'examen.genjiro': { name: 'Genjirô', role: 'Gardien de la porte', body: { look: 'examen.genjiro' }, voice: 'Lent, lourd, tendre. Prend tout au pied de la lettre, surtout lui-même.' },
  'examen.setsu': { name: 'Setsu', role: 'Candidate, cinquième génération', body: { look: 'examen.setsu' }, voice: 'Vouvoie tout le monde. Polie comme on ferme une porte. Dit la vérité seulement quand elle est essoufflée.' },
  'examen.yuzu': { name: 'Yuzu', role: 'Candidate, la plus petite', body: { look: 'examen.yuzu' }, voice: 'Compte tout, en secondes. Ne comprend pas l’ironie et la corrige.' },
  'examen.gonta': { name: 'Gonta', role: 'Candidat, fils du boulanger', body: { look: 'examen.gonta' }, voice: 'Doux, immense, s’excuse auprès des meubles. Parle de pain quand il a peur.' },
  'examen.jubei': { name: 'Jubei', role: 'Candidat, vingt-sixième essai', body: { look: 'examen.jubei' }, voice: 'Connaît toutes les règles, y compris celles qui n’existent plus. Sec, jamais amer.' },
  'examen.nene': { name: 'Nene', role: 'Candidate', body: { look: 'examen.nene' }, voice: 'Répond trop vite, ou à une question posée à quelqu’un d’autre.' },
  'examen.nono': { name: 'Nene', role: 'Candidate', body: { look: 'examen.nono' }, voice: 'La même que Nene, avec une demi-seconde de retard et un nœud de l’autre côté.' },
  'examen.ritsu': { name: 'Ritsu', role: 'Candidat, éleveur', body: { look: 'examen.ritsu' }, voice: 'Ne parle qu’à sa poule, Capitaine. Les autres peuvent écouter.' },
}

const T = 'examen.takeru', I = 'examen.isao', G = 'examen.genjiro', S = 'examen.setsu', Y = 'examen.yuzu', B = 'examen.gonta', J = 'examen.jubei', N = 'examen.nene', O = 'examen.nono', R = 'examen.ritsu', H = 'hero'
const porte = (who) => ({ is: ['genin.nom', who] })
const seul = (list, do_) => ({ say: list, ...(do_ && { do: do_ }) })

export const talks = {
  // ---------------------------------------------------------------- Départ
  'examens.genin.regles': { who: I, start: 'a', nodes: {
    a: {
      say: [
        [I, 'Vous êtes huit. J’ai compté deux fois, et la deuxième fois j’en ai trouvé neuf. On va dire huit.', { mood: 'doute', shot: 'wide' }],
        [Y, 'Vous avez quatre minutes de retard. Quatre minutes douze, maintenant.'],
        [J, 'L’année de la grande neige, on avait attendu deux heures. On a fait du feu avec les dossiers.', { mood: 'joie' }],
        [I, 'Avec le tien, Jubei. Il était épais.', { mood: 'ruse' }],
        [S, 'Ma mère a réussi à onze ans. Ma grand-mère aussi. Je ne dis pas cela pour vous presser, monsieur.', { shot: 'close' }],
        [I, 'J’ai gravé vos noms. Je les lance. Vous en attrapez un, et vous le gardez jusqu’à ce que le gong ait sonné trois fois.'],
        [B, 'Et si on attrape le sien ?', { mood: 'peur' }],
        [I, 'Tu le relances. Ici, personne ne porte son propre nom. C’est trop facile, on le connaît par cœur.', { mood: 'ruse' }],
      ],
      do: { set: ['genin.arret', 'personne'] },
      pick: [
        { text: 'Et ceux qui n’attrapent rien ?', to: 'rien' },
        { text: 'Il y a neuf plaquettes dans ce panier.', to: 'neuf' },
        { text: '[Regarder le nœud de Nene]', to: 'noeud' },
      ],
    },
    rien: {
      say: [
        [I, 'Ils rentrent chez eux. C’est un endroit charmant, chez soi.'],
        [J, 'Vingt-cinq fois charmant.', { mood: 'épuisé', shot: 'close' }],
      ], to: 'fin',
    },
    neuf: {
      say: [
        [I, 'Huit. Je les ai payées de ma poche, j’ai le compte dans la… Tiens.', { mood: 'doute' }],
        [I, 'C’est mon couteau. C’est ma main. Je ne me rappelle pas celle-là.', { mood: 'peur', shot: 'close' }],
        [H, 'Il y a quoi, dessus ?', { mood: 'peur' }],
        [I, 'Attrape-la, et tu me le diras. Je vois mal de loin, et là, de près aussi.', { mood: 'ruse' }],
      ], to: 'fin', do: { set: 'genin.compte' },
    },
    noeud: {
      say: [
        [N, 'Quoi ?'],
        [H, 'Ton nœud. Il était de l’autre côté, tout à l’heure.', { mood: 'doute' }],
        [N, 'Il se promène. C’est un nœud vivant. Regarde la tour, plutôt, elle est très droite.', { mood: 'ruse', shot: 'close' }],
      ], to: 'fin', do: { set: 'genin.noeud' },
    },
    fin: {
      say: [
        [R, 'Capitaine, ne fais pas attention. Ils ont tous peur. Toi, tu as juste faim.'],
        [T, 'Moi, je n’ai pas peur. Je bouge pour rendre service aux moustiques.', { mood: 'ruse' }],
        [I, 'Trois volées. Au dernier coup de gong, je veux huit mains et huit noms. Gonta, pose ce pain.', { shot: 'wide' }],
      ],
    },
  } },

  // ------------------------------------------- La corde se noue, selon le nom
  'examens.genin.noeud.takeru': { who: I, start: 'a', nodes: {
    a: {
      do: { set: ['genin.nom', 'takeru'] },
      say: [
        [I, 'Qui as-tu là ? Takeru. Tends le bras. L’autre bout, c’est pour lui.', { mood: 'ruse' }],
        [T, 'Non. Refais le tirage. Le vent a soufflé de travers.', { mood: 'colère' }],
        [I, 'Sept mètres de corde. Vous traversez la rivière. Tous les deux, ou aucun.'],
        [T, 'Tu as lu mon nom à voix haute. Devant tout le monde. Tu aurais pu tousser.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [{ text: 'Je passe devant.', to: 'devant' }, { text: 'Passe devant. Je regarde comment tu tombes.', to: 'derriere' }],
    },
    devant: seul([[T, 'Très bien. Si tu tombes, je ne tirerai pas. Je resterai debout, bien campé, sans bouger. Ce n’est pas pareil.', { mood: 'ruse' }]], { set: ['genin.tete', 'hero'] }),
    derriere: seul([[T, 'Alors ouvre grand les yeux. Ça va être très court, et tu voudras le raconter.', { mood: 'joie' }]], { set: ['genin.tete', 'autre'] }),
  } },
  'examens.genin.noeud.setsu': { who: I, start: 'a', nodes: {
    a: {
      do: { set: ['genin.nom', 'setsu'] },
      say: [
        [I, 'Setsu. Voilà une corde qui ne va pas s’ennuyer.', { mood: 'ruse' }],
        [S, 'Sept mètres. C’est un peu court, monsieur, pour ne pas se parler.'],
        [H, 'J’essaierai de tomber sans bruit.'],
        [S, 'Je vous en saurais gré. Avez-vous déjà fait cela ? Non, ne répondez pas. Vos chaussures ont répondu.', { shot: 'close' }],
      ],
      pick: [{ text: 'Je passe devant.', to: 'devant' }, { text: 'Après vous.', to: 'derriere' }],
    },
    devant: seul([[S, 'Naturellement. On met toujours devant ce qui risque de tomber. Cela évite de se retourner.', { mood: 'ruse' }]], { set: ['genin.tete', 'hero'] }),
    derriere: seul([[S, 'Merci. C’est la première phrase bien élevée que j’entends aujourd’hui. Ne la gâchez pas.', { mood: 'doute' }]], [{ set: ['genin.tete', 'autre'] }, { bond: ['examen.setsu', 1] }]),
  } },
  'examens.genin.noeud.yuzu': { who: I, start: 'a', nodes: {
    a: {
      do: { set: ['genin.nom', 'yuzu'] },
      say: [
        [I, 'Yuzu. Le bras. Non, plus bas. Encore. Voilà, je me mets à genoux.', { mood: 'joie' }],
        [Y, 'La corde pèse six kilos. Moi, vingt-huit. Si vous tombez, je pars avec vous pendant une seconde et demie, et après on est deux à l’eau.'],
        [H, 'Et si c’est toi qui tombes ?'],
        [Y, 'Je ne tombe pas. J’ai compté.', { shot: 'close' }],
      ],
      pick: [{ text: 'Compte à voix haute, je te suis.', to: 'derriere' }, { text: 'Reste derrière moi.', to: 'devant' }],
    },
    devant: seul([[Y, 'D’accord. Mais vous faites des pas de quatre-vingts centimètres. C’est trop. Je vais courir tout le temps.', { mood: 'doute' }]], { set: ['genin.tete', 'hero'] }),
    derriere: seul([[Y, 'Personne ne me dit jamais de compter plus fort.', { mood: 'joie' }]], [{ set: ['genin.tete', 'autre'] }, { bond: ['examen.yuzu', 1] }]),
  } },
  'examens.genin.noeud.gonta': { who: I, start: 'a', nodes: {
    a: {
      do: { set: ['genin.nom', 'gonta'] },
      say: [
        [I, 'Gonta. Il me faut plus de corde. Pour le tour de ventre, pas pour la rivière.', { mood: 'ruse' }],
        [B, 'Pardon. C’est haut, de l’autre côté ?', { mood: 'peur' }],
        [H, 'C’est haut au milieu. De l’autre côté, c’est par terre.'],
        [B, 'Par terre, j’aime bien. J’ai des petits pains au sésame. Tu en veux un avant ? Si on tombe, ils seront mouillés.', { shot: 'close' }],
      ],
      pick: [{ text: 'On le mangera de l’autre côté.', to: 'devant' }, { text: 'Donne. Et passe devant, je te vois mieux.', to: 'derriere' }],
    },
    devant: seul([[B, 'De l’autre côté. D’accord. Je vais penser au pain. Il est de l’autre côté. Il m’attend.', { mood: 'peur' }]], [{ set: ['genin.tete', 'hero'] }, { bond: ['examen.gonta', 1] }]),
    derriere: seul([[B, 'Tu vas voir mon dos, alors. Il est large. On ne voit pas l’eau, derrière. C’est une bonne place.', { mood: 'doute' }]], { set: ['genin.tete', 'autre'] }),
  } },
  'examens.genin.noeud.jubei': { who: I, start: 'a', nodes: {
    a: {
      do: { set: ['genin.nom', 'jubei'] },
      say: [
        [I, 'Jubei. Toi, je ne t’explique pas.'],
        [J, 'Nœud de chaise, deux tours, le bout long vers la rivière. Tu l’as mis à l’envers, Isao. Comme l’année des moustiques.', { mood: 'ruse' }],
        [H, 'Vous avez combien de traversées ?'],
        [J, 'Dix-neuf départs. Trois arrivées. Je connais surtout très bien le milieu.', { mood: 'joie', shot: 'close' }],
      ],
      pick: [{ text: 'Votre genou tient ?', to: 'devant' }, { text: 'Montrez-moi le milieu.', to: 'derriere' }],
    },
    devant: seul([[J, 'Il tient jusqu’à ce qu’on en parle. Va devant. Et quand je dis stop, ce n’est pas de la conversation.', { mood: 'doute' }]], { set: ['genin.tete', 'hero'] }),
    derriere: seul([[J, 'Voilà vingt-six ans que j’attends qu’on me demande une visite.', { mood: 'joie' }]], [{ set: ['genin.tete', 'autre'] }, { bond: ['examen.jubei', 1] }]),
  } },
  'examens.genin.noeud.nene': { who: I, start: 'a', nodes: {
    a: {
      do: { set: ['genin.nom', 'nene'] },
      say: [
        [I, 'Nene. Tiens, tu es essoufflée. Tu étais assise.', { mood: 'doute' }],
        [N, 'Je respire d’avance.'],
        [I, 'La corde fait sept mètres. J’en ai coupé dix, et il n’en reste pas. Je vieillis.', { mood: 'ruse' }],
        [H, 'Il y a un deuxième nœud, derrière toi. Il tire sur le buisson.', { mood: 'doute' }],
        [N, 'C’est un buisson qui m’aime beaucoup.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [{ text: '[Ne rien dire à Isao]', to: 'taire' }, { text: 'Bonjour, le buisson.', to: 'buisson' }],
    },
    taire: seul([[N, 'Merci. On… Je te revaudrai ça.', { mood: 'joie' }]], [{ set: ['genin.tete', 'autre'] }, { set: 'genin.sosie' }, { bond: ['examen.nene', 1] }]),
    buisson: seul([[O, 'Bonjour.', { mood: 'peur' }], [N, 'Elle s’appelle Nono. Une seule inscription, c’était déjà trois mois de linge. Ne le dis pas. S’il te plaît.', { mood: 'peine', shot: 'close' }]], [{ set: ['genin.tete', 'hero'] }, { set: 'genin.sosie' }]),
  } },
  'examens.genin.noeud.ritsu': { who: I, start: 'a', nodes: {
    a: {
      do: { set: ['genin.nom', 'ritsu'] },
      say: [
        [I, 'Ritsu. Et la poule. Je n’ai pas de règle sur la poule. J’ai cherché toute la nuit.', { mood: 'ruse' }],
        [R, 'Capitaine, voici la personne qui va nous tenir. Elle a l’air honnête. Elle a de grands pieds.'],
        [H, 'Bonjour, Capitaine.'],
        [R, 'Elle aime tes manières. Elle ne le dit pas à tout le monde. Elle l’a pensé d’Isao, puis elle a changé d’avis.', { shot: 'close' }],
      ],
      pick: [{ text: 'Demande-lui si elle veut passer devant.', to: 'derriere' }, { text: 'Dis-lui de rester derrière moi.', to: 'devant' }],
    },
    devant: seul([[R, 'Tu as entendu, Capitaine ? Oui. Moi aussi, je trouve que c’est mal parti.', { mood: 'doute' }]], { set: ['genin.tete', 'hero'] }),
    derriere: seul([[R, 'Elle dit que c’est la première question intelligente de la journée. Elle dit aussi qu’elle a faim.', { mood: 'joie' }]], [{ set: ['genin.tete', 'autre'] }, { bond: ['examen.ritsu', 1] }]),
  } },

  // -------------------------------------------- Entre les épreuves, la pause
  'examens.genin.pause': { who: I, start: 'a', nodes: {
    a: {
      say: [
        [I, 'Huit noms. Personne ne pleure. Je suis presque déçu.', { mood: 'ruse', shot: 'wide' }],
        [I, 'Rendez-vous au bord de la rivière. Prenez votre temps. Il ne se passe rien, maintenant. Rien du tout.'],
        [J, 'Il a dit « rien » deux fois.', { mood: 'doute', shot: 'close' }],
      ],
    },
  } },
  'examens.genin.toit': { who: B, start: 'a', nodes: {
    a: {
      say: [
        [B, 'Je ne suis pas coincé. J’apprécie la vue.', { mood: 'peur' }],
        [H, 'Tu as les yeux fermés.'],
        [B, 'Je l’apprécie de mémoire.'],
        [B, 'Monter, ça allait. J’avais les yeux sur la plaquette. Après, je l’ai eue, et j’ai regardé où j’étais.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Raconte-moi comment tu fais tes petits pains.', to: 'pain' },
        { text: 'Pose ton pied sur le mien. On descend ensemble.', to: 'pied' },
        { text: 'Je préviens Isao.', to: 'isao' },
      ],
    },
    pain: { say: [[B, 'La nuit, on réveille le levain. On lui parle tout bas. Après on… Ah. On descend, là ?', { mood: 'doute' }], [H, 'On descend. Et après le levain ?'], [B, 'Après on attend. C’est le plus dur.', { mood: 'joie' }]], to: 'fin', do: { bond: ['examen.gonta', 2] } },
    pied: { say: [[B, 'Je pèse cent dix kilos. Pardon pour ton pied.', { mood: 'peur' }], [H, 'J’en ai un autre.']], to: 'fin', do: { bond: ['examen.gonta', 1] } },
    isao: { say: [[B, 'Non. Il l’écrirait. Mon père lit tout ce qu’il écrit, il emballe le pain avec.', { mood: 'peur' }], [H, 'Alors donne-moi la main.']], to: 'fin' },
    fin: { say: [[B, 'Dis quand c’est fini.', { mood: 'peur', shot: 'close' }]] },
  } },
  'examens.genin.toit.bas': { who: B, start: 'a', nodes: {
    a: { to: 'fait', say: [
      [B, 'C’est fini ?', { mood: 'peur' }],
      [H, 'Depuis tout à l’heure. Tu es debout sur un pavé.'],
      [B, 'Il est très bien, ce pavé.', { mood: 'joie', shot: 'close' }],
    ] },
    fait: { if: { is: ['genin.arret', 'jubei'] }, else: 'seul', do: { set: ['genin.arret', 'les-deux'] } },
    seul: { do: { set: ['genin.arret', 'gonta'] } },
  } },
  'examens.genin.sangle': { who: J, start: 'a', nodes: {
    a: {
      say: [
        [J, 'Avance, ne te mets pas en retard pour moi. C’est une sangle. Je la recouds tous les ans, et tous les ans elle me fait ça ici.'],
        [H, 'Vous n’avez plus de fil.'],
        [J, 'J’en avais pour vingt-cinq ans. J’ai mal compté d’une année.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Couper un bout de la lanière de ma sacoche]', to: 'laniere' },
        { text: 'Pourquoi vous revenez ?', to: 'pourquoi' },
        { text: 'Bon courage.', to: 'bon' },
      ],
    },
    laniere: { say: [[J, 'C’est la lanière d’un courrier, ça. Tu vas porter de travers toute l’année.', { mood: 'doute' }], [H, 'Je porte déjà de travers.'], [J, 'Trois tours. Le bout sous la boucle. Voilà. Tu sais, personne n’a jamais regardé ce genou sans me dire de rentrer.', { mood: 'joie', shot: 'close' }]], to: 'fait', do: [{ bond: ['examen.jubei', 2] }, { set: ['genin.sangle', 'laniere'] }] },
    fait: { if: { is: ['genin.arret', 'gonta'] }, else: 'seul', do: { set: ['genin.arret', 'les-deux'] } },
    seul: { do: { set: ['genin.arret', 'jubei'] } },
    pourquoi: {
      say: [
        [J, 'La première fois, pour être Genin. La dixième, pour ne pas avoir raté neuf fois pour rien.'],
        [J, 'Maintenant ? Je connais les prénoms de tous ceux qui ont eu peur devant cette porte. Il faut bien que quelqu’un les sache.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [{ text: '[Couper un bout de la lanière de ma sacoche]', to: 'laniere' }, { text: 'Bon courage.', to: 'bon' }],
    },
    bon: { say: [[J, 'C’est gentil. On me l’a déjà dit, tu penses. Mais c’est gentil.', { mood: 'épuisé' }]], do: { set: ['genin.sangle', 'passe'] } },
  } },
  'examens.genin.buisson': { who: O, start: 'a', nodes: {
    a: {
      say: [
        [O, 'Je suis Nene.', { mood: 'peur' }],
        [H, 'Nene est en train de courir sur le toit d’en face.', { mood: 'doute' }],
        [O, 'Elle court vite. Elle court tellement vite qu’elle est restée ici.', { shot: 'close' }],
        [O, 'On a une seule inscription. On devait se relayer. Moi, je suis pour les moments où on se cache. Je suis très bonne. Enfin, j’étais.', { mood: 'peine' }],
      ],
      pick: [{ text: 'Rentre ton nœud. Il dépasse.', to: 'noeud' }, { text: 'Et les moments où il ne faut pas se cacher ?', to: 'cache' }],
    },
    noeud: { say: [[O, 'Merci. De l’autre côté non plus, il ne dépasse pas ? Bien. Tu ne m’as pas vue.', { mood: 'joie' }]], do: [{ set: 'genin.sosie' }, { bond: ['examen.nene', 1] }] },
    cache: { say: [[O, 'Il y en a ?', { mood: 'doute', shot: 'close' }]], do: { set: 'genin.sosie' } },
  } },
  'examens.genin.poule': { who: R, start: 'a', nodes: {
    a: {
      say: [
        [R, 'Elle ne picore pas. Elle réfléchit, avec le bec.'],
        [H, 'Elle réfléchit à quoi ?'],
        [R, 'Au pain de Gonta. Elle y pense depuis ce matin. C’est elle qui a voulu s’inscrire, tu sais. Moi, j’accompagne.', { mood: 'joie', shot: 'close' }],
      ], do: [{ set: 'genin.poule' }, { bond: ['examen.ritsu', 1] }],
    },
  } },
  'examens.genin.neuvieme': { who: H, start: 'a', nodes: {
    a: {
      say: [
        [H, 'Dans la gouttière. Elle a roulé là toute seule.', { mood: 'doute' }],
        [H, 'N. A. O. Le N fait comme une échelle.', { mood: 'peur', shot: 'close' }],
        [H, 'Personne ne l’a cherchée. Il en manquait une, et personne ne l’a cherchée.', { mood: 'peine' }],
      ], do: { set: 'genin.neuvieme' },
    },
  } },

  // --------------------------------------------------- Sur l'autre rive
  'examens.genin.rive': { who: I, start: 'tenue', nodes: {
    tenue: {
      do: { set: ['genin.corde', 'tenue'] },
      say: [
        [I, 'Pas trop d’eau dans les chaussures. Et vous êtes deux.', { mood: 'joie', shot: 'wide' }],
        [T, 'On avait autre chose à faire.', { mood: 'épuisé', if: porte('takeru') }],
        [S, 'Je n’ai pas crié. Vous avez entendu un oiseau.', { mood: 'épuisé', if: porte('setsu') }],
        [Y, 'Cent quatre-vingt-onze secondes. J’en avais prévu cent soixante. Il y a eu des sentiments.', { if: porte('yuzu') }],
        [B, 'On a traversé. Le pain aussi. Tiens, prends le plus gros.', { mood: 'joie', if: porte('gonta') }],
        [J, 'Quatre arrivées. Il va falloir que je change mes chiffres.', { mood: 'joie', if: porte('jubei') }],
        [N, 'On a eu peur. Enfin, moi. J’ai eu peur deux fois.', { mood: 'joie', if: porte('nene') }],
        [R, 'Capitaine dit que tu peux la caresser. Une fois. Entre les ailes.', { mood: 'joie', if: porte('ritsu') }],
      ], to: 'fin',
    },
    fin: {
      say: [
        [I, 'Séchez-vous. La suite se passe sur la route du sud, et elle se passe avec Genjirô. Il a demandé à choisir le jeu.', { mood: 'ruse' }],
        [J, 'Ah non. Pas ça.', { mood: 'peur', shot: 'close' }],
      ],
    },
  } },
  'examens.genin.rive.denouee': { who: I, start: 'denouee', nodes: {
    denouee: {
      do: { set: ['genin.corde', 'denouee'] },
      say: [
        [I, 'Te voilà. Il y avait quelqu’un au bout de cette corde, il me semble. J’ai la mémoire qui flanche, en ce moment.', { mood: 'doute', shot: 'wide' }],
        [H, 'Il y a toujours quelqu’un. On a fini ensemble. Presque ensemble.', { mood: 'peine' }],
        [I, 'J’ai vu. J’ai vu les deux moitiés. Je note la deuxième en plus gros.', { shot: 'close' }],
      ], to: 'fin',
    },
    fin: {
      say: [
        [I, 'Séchez-vous. La suite se passe sur la route du sud, et elle se passe avec Genjirô. Il a demandé à choisir le jeu.', { mood: 'ruse' }],
        [J, 'Ah non. Pas ça.', { mood: 'peur', shot: 'close' }],
      ],
    },
  } },
  'examens.genin.kaede': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Je ne suis pas venue. Je livre une couverture. Le comptoir est fermé dix minutes, c’est écrit sur la porte.'],
        ['hero', 'Vous avez écrit « dix minutes » en gros. Il y a une heure.', { mood: 'joie' }],
        ['kaede', 'J’écris gros. Essuie-toi le cou.', { mood: 'colère', shot: 'close' }],
      ],
    },
  } },

  // ------------------------------------------------- Un, deux, trois
  'examens.genin.jeu': { who: G, start: 'a', nodes: {
    a: {
      say: [
        [G, 'Bonjour. C’est un jeu de guet. Je me retourne, vous ne bougez plus. Celui que je vois bouger retourne à la craie.'],
        [Y, 'C’est « un, deux, trois, soleil ».'],
        [G, 'Non. C’est « un, deux, trois, Genjirô ». C’est très différent. C’est moi, à la fin.', { mood: 'ruse' }],
        [S, 'On nous demande de jouer, monsieur ?', { mood: 'doute' }],
        [G, 'J’ai raté quelqu’un, une nuit. Il passait à deux pas. Alors maintenant, je m’entraîne à regarder. Et vous, à passer.', { mood: 'peine', shot: 'close' }],
        [T, 'Et si je bouge très vite ?', { mood: 'ruse' }],
        [G, 'Je vois lentement. Mais je vois longtemps.', { shot: 'wide' }],
      ],
    },
  } },
  'examens.genin.epaule': { who: G, start: 'a', nodes: {
    a: {
      say: [
        [G, 'Ah.'],
        [G, 'Tu m’as touché l’épaule. La mauvaise. Tu y es allé doucement.', { mood: 'doute', shot: 'close' }],
        [H, 'Vous aviez dit qu’elle était mauvaise.'],
        [G, 'Je l’ai dit à tout le monde. Bon. On passe à ce qui fait mal.', { mood: 'ruse' }],
      ],
    },
  } },

  // ------------------------------------------------------------- Le duel
  'examens.genin.prix': { who: G, start: 'a', nodes: {
    a: {
      say: [
        [I, 'Dernière épreuve. Un par un, contre lui. Il ne s’agit pas de gagner. Si, un peu quand même.', { shot: 'wide', mood: 'ruse' }],
        [G, 'Les autres sont passés. Setsu m’a dit merci avant de me faire tomber. J’ai trouvé ça froid.', { mood: 'épuisé' }],
        [T, 'C’est à nous. Il en reste deux. Je passe avant. Je connais la fin, je l’ai ratée deux fois.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Vas-y. Je t’attends de ce côté.', to: 'takeru' },
        { text: 'Laisse-moi passer. Tu regarderas comment on fait.', to: 'hero' },
        { text: 'Quatre mètres de large. On passe tous les deux.', to: 'ensemble', if: { is: ['takeru.examen', 'deux'] } },
      ],
    },
    takeru: { say: [[T, 'Tu… D’accord. Ne t’assieds pas. Ça va être court.', { mood: 'peur', shot: 'close' }]], do: [{ set: ['genin.premier', 'takeru'] }, { bond: ['takeru', 1] }] },
    hero: { say: [[T, 'Si tu tombes, je dis que je ne te connais pas.', { mood: 'ruse' }], [H, 'Tu l’as déjà dit.'], [T, 'Je le redirai plus fort.', { shot: 'close' }]], do: { set: ['genin.premier', 'hero'] } },
    ensemble: { say: [[G, 'Un par un. C’est la règle.'], [T, 'On se mettra de profil.', { mood: 'joie' }], [G, 'Ah. De profil. Ça, la règle ne le dit pas.', { mood: 'doute', shot: 'close' }]], do: [{ set: ['genin.premier', 'ensemble'] }, { bond: ['takeru', 1] }] },
  } },

  // ---------------------------------------------------- Les noms rendus
  'examens.genin.noms.pose': { who: 'hero', start: 'a', nodes: {
    a: {
      say: [
        [H, 'Voilà. Le mien est lourd, mais le tien m’a tenu chaud.', { if: { any: [porte('gonta'), porte('ritsu'), porte('yuzu')] } }],
        [H, 'Je l’ai porté droit. Presque tout le temps.', { if: { any: [porte('takeru'), porte('jubei')] } }],
        [H, 'Il est resté sec. C’est déjà ça.', { if: { any: [porte('setsu'), porte('nene')] } }],
      ],
    },
  } },
  'examens.genin.noms': { who: I, start: 'a', nodes: {
    a: {
      say: [
        [I, 'Huit clous sur cette porte. Vous portez un nom qui n’est pas à vous depuis ce matin. Rendez-le. À voix haute, que la porte l’entende.', { shot: 'wide' }],
        [I, 'À toi. Qui as-tu porté ?', { shot: 'close' }],
      ],
      to: 'rendre',
    },
    rendre: {
      say: [
        [H, 'Takeru. Il tire trop fort, et il ne lâche pas.', { if: porte('takeru') }],
        [T, 'Répète la fin.', { mood: 'peur', shot: 'close', if: porte('takeru') }],
        [H, 'Setsu. Elle dit « après vous » et elle garde les deux mains sur la corde.', { if: porte('setsu') }],
        [S, 'C’était pour l’équilibre.', { mood: 'doute', shot: 'close', if: porte('setsu') }],
        [H, 'Yuzu. Elle a compté jusqu’au bout, même quand elle avait peur.', { if: porte('yuzu') }],
        [Y, 'Surtout quand.', { shot: 'close', if: porte('yuzu') }],
        [H, 'Gonta. Il a traversé une rivière en pensant à du pain.', { if: porte('gonta') }],
        [B, 'Au sésame.', { mood: 'joie', shot: 'close', if: porte('gonta') }],
        [H, 'Jubei. Vingt-six fois.', { if: porte('jubei') }],
        [J, 'Une seule. Les autres, c’étaient des répétitions.', { mood: 'joie', shot: 'close', if: porte('jubei') }],
        [H, 'Nene. Et il manque un clou.', { if: porte('nene') }],
        [N, 'Chut.', { mood: 'peur', shot: 'close', if: porte('nene') }],
        [H, 'Ritsu. Et Capitaine. C’est elle qui commandait.', { if: porte('ritsu') }],
        [R, 'Tu entends ça ? On va encore devoir lui agrandir le panier.', { mood: 'joie', shot: 'close', if: porte('ritsu') }],
      ],
      to: 'jumelle',
    },
    jumelle: {
      if: { flag: 'genin.sosie' }, else: 'mien',
      say: [
        [I, 'Nene. J’ai une question. Combien de mains gauches as-tu ?', { mood: 'ruse', shot: 'wide' }],
        [N, 'Une.'],
        [O, 'Une aussi.', { mood: 'peur' }],
        [I, 'Voilà le neuf de ce matin. Je ne perds donc pas la tête. Une seule inscription. Je n’ai pas de case pour ça.'],
        [J, 'Article onze. « Une plaquette, un candidat, avec ce qu’il porte. » On l’a écrit pour les bébés, l’année du dégel. Personne ne l’a barré.', { mood: 'ruse', shot: 'close' }],
        [I, 'Alors écrivons petit. Nene, et ce qu’elle porte.', { mood: 'joie' }],
      ],
      to: 'mien',
    },
    mien: {
      say: [
        [I, 'Il reste un clou. Qui porte {nom} ?', { shot: 'wide', mood: 'doute' }],
        [T, 'Personne ? Quelqu’un a bien dû l’attraper. Je l’ai cherché toute la matinée. Pour me moquer.', { mood: 'colère' }],
        [S, 'Il est ici.', { shot: 'close' }],
        [S, 'Je l’ai eu à la première volée. Je l’avais dans la manche. Je comptais dire que je l’avais perdu. Un candidat sans plaquette, cela fait une place de plus.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Pourquoi le rendre, alors ?', to: 'pourquoi' },
        { text: 'Je le savais. Votre manche était lourde.', to: 'manche' },
        { text: '[Tendre la main]', to: 'main' },
      ],
    },
    pourquoi: {
      say: [
        [S, 'Parce que vous avez aidé Gonta pendant la pause. Personne ne vous regardait. Moi, je vous regardais.', { mood: 'doute', shot: 'close', if: { any: [{ is: ['genin.arret', 'gonta'] }, { is: ['genin.arret', 'les-deux'] }] } }],
        [S, 'Parce que vous avez abîmé votre sacoche pour un homme que tout le monde enjambe. Je l’avais enjambé aussi.', { mood: 'doute', shot: 'close', if: { is: ['genin.arret', 'jubei'] } }],
        [S, 'Parce qu’il est lourd. Je ne pensais pas qu’un nom pouvait peser, dans une manche. Vous, vous n’avez rien fait pour. N’allez pas croire.', { mood: 'colère', shot: 'close', if: { is: ['genin.arret', 'personne'] } }],
      ], to: 'nao',
    },
    manche: { say: [[S, 'Et vous n’avez rien dit.', { mood: 'peur' }], [H, 'J’attendais de voir ce que vous en feriez.'], [S, 'C’est très mal élevé. J’aurais fait pareil.', { mood: 'ruse', shot: 'close' }]], to: 'nao', do: { bond: ['examen.setsu', 1] } },
    main: { say: [[S, 'Vous ne demandez rien. C’est pire.', { mood: 'peine', shot: 'close' }]], to: 'nao', do: { bond: ['examen.setsu', 1] } },
    nao: {
      if: { flag: 'genin.neuvieme' }, else: 'takeru',
      say: [
        [I, 'Huit sur huit. Et toi, tu gardes la main dans ta sacoche.', { mood: 'doute' }],
        [H, 'J’en ai une autre. Elle était dans la gouttière.', { mood: 'peine' }],
        [I, 'Nao. C’est donc ça, que j’ai gravé.', { mood: 'peur', shot: 'close' }],
        [G, 'Je peux planter un clou de plus. J’en ai toujours un dans la poche. On ne sait jamais qui rentre.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Plantez-le. Tout en bas, là où il se penchait.', to: 'clou' },
        { text: 'Je la garde. Il la prendra lui-même.', to: 'garde' },
      ],
    },
    clou: { say: [[G, 'Voilà. Il tient. Je le vérifierai le matin, en même temps que les gonds.', { mood: 'joie', shot: 'close' }]], to: 'takeru', do: { set: ['genin.nao', 'porte'] } },
    garde: { say: [[I, 'Alors je l’inscris absent. Absent, c’est très bien. On ne marque absents que les gens qui existent.', { mood: 'joie', shot: 'close' }]], to: 'takeru', do: { set: ['genin.nao', 'sacoche'] } },
    takeru: {
      say: [
        [I, 'Bon. Ce matin, j’avais huit candidats qui savaient leur nom. Ce soir, j’en ai huit qui en savent deux. C’est tout ce que je vérifie. Ne le dites pas aux prochains.', { shot: 'wide', mood: 'joie' }],
        [T, 'C’est tout ? Il fallait juste…', { mood: 'colère' }],
        [I, 'Oui. Tu l’as réussi il y a un an, avec un gamin sur le dos. Tu étais reparti avant que je le dise.', { mood: 'peine', shot: 'close' }],
        [T, 'J’avais mal lu l’heure.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        [R, 'Capitaine demande si on mange, à la fin.', { if: { flag: 'genin.poule' } }],
        [B, 'J’ai gardé le pain.', { mood: 'joie' }],
        [G, 'Mettez-vous devant la porte, tous. Isao veut un dessin. Non, plus serrés. On doit voir les noms.', { mood: 'joie', shot: 'wide' }],
      ],
    },
  } },
}

// ------------------------------------------------------------ Ce qui se crie
// Sous-titres pendant l'action. Une ligne à la fois, jamais deux fois la même.
// He fights with the left arm. The right one belongs to the gate.
export const foes = {
  'examens.genjiro': { name: 'Genjirô', role: 'Gardien de la porte', school: 'sentry', level: 3, person: 'examen.genjiro', bulk: 2.1, fury: 0.75 },
}

export const cris = {
  envol: {
    volees: [
      ['Première volée. Celles-là tombent comme des feuilles. Des feuilles en bois.', 'Les faciles. Après, je m’amuse.'],
      ['Deuxième volée. Je leur ai collé des ailes. Le vent fera le reste.', 'Papier, colle, et beaucoup d’heures de cours ennuyeuses. Admirez.'],
      ['Troisième volée. Il y a des fausses. Regardez les rubans, pas les noms.', 'La moitié ment. Comme dans la vie, mais en plus joli.'],
    ],
    gong: ['Premier coup. Rapprochez-vous.', 'Deuxième coup. Les noms, dans la main, bien en vue.', 'Troisième coup. On ne court plus.'],
    faux: ['Celle-là était fausse. L’encre part au lavage. Au bout d’une semaine.', 'Le ruban était rayé, pourtant.', 'Bien attrapé. Mal choisi.'],
    prise: { hero: ['Bien. Ne la lâche pas, ils ont tous vu.', 'Une main, un nom. Garde l’autre pour te défendre.'] },
    vole: {
      'examen.takeru': ['Je te l’emprunte. Pour toujours.', 'Tu la tenais comme un éventail.', 'Merci. Tu l’avais bien tiédie.'],
      'examen.setsu': ['Je vous débarrasse.', 'Vous permettez. Non ? Trop tard.', 'Elle vous gênait pour courir.'],
      'examen.yuzu': ['Vous l’avez gardée onze secondes.', 'Votre main s’ouvre quand vous tournez.', 'Pardon. J’avais compté.'],
      'examen.gonta': ['Pardon. Pardon. Elle est tombée dans ma main.', 'Je te la rends après. Non, je ne peux pas. Pardon.'],
      'examen.jubei': ['Prise de l’année des moustiques.', 'Tu regardes devant. Regarde à gauche, la prochaine fois.'],
      'examen.nene': ['Par ici.', 'Non, par là.', 'Tu regardais ailleurs ? Tant mieux.'],
      'examen.ritsu': ['Capitaine, dis merci.', 'Elle t’a fait un clin d’œil. Tu as répondu. Voilà.'],
    },
    perd: {
      'examen.takeru': ['C’est l’épaule. Elle a voulu te laisser une chance.', 'Rends-la. Je plaisante. Rends-la.'],
      'examen.setsu': ['Quelle vigueur.', 'Je vois qu’on ne demande plus.'],
      'examen.yuzu': ['Dix-neuf secondes. C’était mon record.', 'Ce n’est pas juste, vous avez de grands bras.'],
      'examen.gonta': ['Tu la voulais ? Il fallait le dire.', 'Aïe. Prends-la, prends-la.'],
      'examen.jubei': ['Bien vu. À ton âge, je visais plus bas.', 'Ah. Ça, c’est nouveau.'],
      'examen.nene': ['Ce n’est pas grave, j’en ai une au… Rien.', 'Hé. Ma main gauche l’aimait bien.'],
      'examen.ritsu': ['Capitaine est très déçue.', 'On nous vole, Capitaine. Ne regarde pas.'],
    },
    don: ['Tiens. J’en ai attrapé vingt-cinq dans ma vie, je sais comment ça se tient. Prends-la.', 'Et vous ?', 'Il en traîne une dans l’herbe. Il en traîne toujours une. C’est l’expérience.'],
    sien: 'C’est ton nom, là-dessus. Relance. Personne ne porte le sien.',
  },
  // Between two rounds, for whoever walks past.
  pause: {
    takeru: ['Je regarde l’eau. C’est tout. Elle coule.', 'Tu prends ton temps. Moi aussi. Je le prends plus vite.', 'Ne me suis pas. Je vais dans la même direction, c’est différent.'],
    setsu: ['Je ne vous regardais pas.', 'Continuez. Faites comme si j’étais une lanterne.', 'Vous avez de la poussière sur le genou. Le gauche. Je n’ai rien remarqué d’autre.'],
    yuzu: ['Gonta est monté sur ce toit il y a onze minutes. Il n’est pas redescendu. Je le dis comme un chiffre.', 'Neuf plaquettes dans le panier, ce matin. Huit clous sur la porte. J’ai recompté trois fois.', 'Deux cent douze pas jusqu’à la rivière. Cent soixante avec vos jambes.'],
    gonta: ['Il y a quelqu’un ? Non, ne montez pas. Enfin. Si.', 'On voit très loin, d’ici. On voit surtout très bas.', 'Bonjour, le nuage.'],
    jubei: ['Ne t’arrête pas pour moi.', 'Vingt-cinq ans que cette boucle me déteste.'],
    nene: ['Je me repose. Toute seule. Ici. Seule.', 'Si un coin de mur te parle, ne réponds pas. C’est le vent.'],
    ritsu: ['Doucement. Elle choisit ses cailloux.', 'Par là, Capitaine. Non ? Alors par là.'],
    isao: ['Déjà ? Il ne se passe rien ici non plus. Regarde comme c’est bien fait.', 'Les autres ? Quelque part. Je ne surveille pas. Je n’ai jamais dit que je surveillais.'],
  },
  // On the way to the south road, side by side.
  sud: {
    mouille: [[T, 'Tu fais un bruit d’éponge.'], [H, 'Et toi, un bruit de grenouille.']],
    sec: [[T, 'Pas une goutte. C’est presque vexant.'], [H, 'Il t’en reste assez pour deux.']],
    denoue: [[T, 'Tu as dénoué.'], [H, 'Oui.'], [T, 'Je l’ai fait, l’année dernière. Ça m’a suivi jusqu’à la porte.']],
    jeu: [
      [T, 'Genjirô a choisi le jeu. Il choisit toujours le même.'],
      [H, 'Et la dernière fois ?'],
      [T, 'J’étais à trois pas. J’ai voulu finir en courant.'],
      [T, 'Il a une épaule cassée et des yeux de taupe. Mais il entend les pieds. Je ne t’ai rien dit.'],
    ],
    gonta: ['J’ai mis le pain sous ma chemise. Il est mouillé d’un seul côté.'],
    setsu: ['Vos chaussures parlent, à vous aussi ?'],
    yuzu: ['Vingt et une empreintes d’eau, puis dix-neuf, puis onze. On sèche.'],
    kaede: ['Le comptoir est fermé. Ne regarde pas l’heure.'],
  },
  corde: {
    depart: 'Quatre cordées, un seul chemin. Celui qui dénoue passe plus vite. Je dis ça, je ne dis rien.',
    tendu: {
      takeru: ['Tu dors ? La corde, elle, travaille.', 'Je ne tire pas. Je propose.'],
      setsu: ['Vous êtes au bout de votre laisse.', 'La corde vous prie de ralentir.'],
      yuzu: ['Six mètres quatre-vingts. Sept. Stop.', 'Un pas. Un seul.'],
      gonta: ['Pas si loin. S’il te plaît. Je te vois tout petit.', 'Reste là. Reste là où tu es gros.'],
      jubei: ['Du mou.', 'Stop. Ce n’est pas de la conversation.'],
      nene: ['Attends-nous. Attends-moi.', 'Ça tire des deux côtés.'],
      ritsu: ['On nous presse, Capitaine. Marche normalement.', 'Elle n’avance pas quand on tire. C’est une question de principe.'],
    },
    tombe: {
      takeru: ['Tout va bien. J’inspecte le dessous.', 'Ne dis rien. Tire.'],
      setsu: ['Ne regardez pas. Tirez.', 'Je vous prie de vous dépêcher un petit peu.'],
      yuzu: ['Je tombe depuis une seconde. C’est long.', 'Vous me tenez ? Vous me tenez.'],
      gonta: ['C’est l’eau, en bas ? C’est l’eau. Je le savais.', 'Farine. Levain. Sel. Tire. Tire.'],
      jubei: ['Voilà. Le milieu. Je te présente.', 'Doucement. Le bois est vieux, et moi aussi.'],
      nene: ['Prends-la d’abord. Moi d’abord. La première.', 'On est lourde, hein.'],
      ritsu: ['Vole, Capitaine. Non, moi je reste.', 'Capitaine dit que c’est de ta faute. Je lui dis que non.'],
    },
    hisse: {
      takeru: ['J’allais remonter tout seul.', 'On n’en parle pas.'],
      setsu: ['Merci. Je crois que c’est le mot.', 'Vous avez de la force. Je ne l’avais pas noté.'],
      yuzu: ['Neuf secondes. C’est mieux que ma mère.', 'On recommence de la jambe gauche.'],
      gonta: ['Tu m’as tenu. Moi. Avec tes petits bras.', 'Je te ferai un pain de la taille de ta tête.'],
      jubei: ['D’habitude, à ce moment-là, je nage.', 'Le genou te salue.'],
      nene: ['Merci. Merci.', 'Tu n’as même pas demandé pourquoi c’était lourd.'],
      ritsu: ['Elle t’autorise à continuer.', 'Capitaine, on ne pince pas la personne qui tire.'],
    },
    toi: {
      takeru: ['Je te tiens. Ne t’habitue pas.', 'Balance-toi, au moins. Rends-toi utile.'],
      setsu: ['Je vous tiens. J’ignore pourquoi, mais je vous tiens.', 'Remontez, je vous prie. J’ai une réputation.'],
      yuzu: ['Vous pesez le double de moi. Montez vite.', 'Je tiens. Je tiens dix secondes. Neuf.'],
      gonta: ['Je te tiens. Je suis très lourd. Pour une fois, c’est bien.', 'Remonte. On est mieux en haut. Non. On est mieux en bas. Remonte quand même.'],
      jubei: ['Je t’ai. Les pieds contre le bois, et marche.', 'Regarde-moi, pas l’eau. L’eau, je la connais.'],
      nene: ['Tiens bon, on te… je te tiens.', 'Tire à gauche. Pas toi. Toi, monte.'],
      ritsu: ['Remonte. Elle s’inquiète. Elle fait semblant de picorer.', 'On te tient. Surtout elle.'],
    },
    confidence: {
      takeru: ['L’an dernier, il y avait un gamin, là-bas. Il s’était tordu la cheville. Je n’avais rien demandé.', 'Raconte ça, et je coupe la corde.'],
      setsu: ['Chez moi, il y a quatre portraits dans l’entrée. Il reste un crochet.', 'Je le regarde en mettant mes chaussures. Tous les matins.'],
      yuzu: ['Quand je compte, je n’entends plus les gens dire que je suis petite.', 'J’en suis à douze mille, depuis ce matin.'],
      gonta: ['Mon père est venu. Il est au premier rang. Il a fermé la boulangerie.', 'Il ne l’a pas fermée pour ma naissance.'],
      jubei: ['La première fois, Isao tenait déjà la liste. Il avait les cheveux noirs.', 'Il avait parié que j’aurais ma plaque avant son premier cheveu blanc. Je lui dois un repas.'],
      nene: ['À la maison, il y a une seule paire de bonnes chaussures. On les met un jour sur deux.', 'Aujourd’hui, on a tiré au sort. Personne n’a gagné, alors on est venues.'],
      ritsu: ['Avant, je parlais aux gens. Il y a longtemps. Capitaine, elle, n’a jamais fini mes phrases à ma place.', 'C’est à toi que je dis ça. Pas à elle.'],
    },
    denoue: ['La corde est par terre. Tu vas beaucoup plus vite. Tu vas voir comme c’est long.', 'La dernière planche est lourde. Elle a été pesée. Il faut être deux pour la faire tomber.'],
    deux: { appel: ['Par ici. Par ici, on glisse.', 'Quelqu’un ? Ce n’est pas une question polie, c’est un cri.'], merci: ['On vous doit une rivière.', 'Vous étiez devant. Vous étiez devant, et vous avez fait demi-tour.'], passe: ['Ils ne se sont pas arrêtés.', 'Laisse. Ils ont raison. C’est un examen.'] },
  },
  soleil: {
    compte: ['Un', 'deux', 'trois'],
    vu: {
      hero: ['Toi. Le coude.', 'Tu as cligné du genou. À la craie.', 'J’ai vu. Je vois lentement, mais j’ai vu.'],
      'examen.takeru': ['Takeru. Tu poses.', 'Je pose parce que je ne bouge pas.'],
      'examen.setsu': ['Setsu. Le ruban.', 'C’est le vent, monsieur.'],
      'examen.yuzu': ['Yuzu. Tu comptes avec les doigts.', 'Oh.'],
      'examen.gonta': ['Gonta. Le ventre.', 'Il a fait du bruit tout seul.'],
      'examen.jubei': ['Jubei. Le genou.', 'Il a parlé sans moi.'],
      'examen.nene': ['Nene. Tu étais à gauche.', 'J’y suis encore.'],
      'examen.ritsu': ['La poule.', 'Capitaine. Assise.'],
    },
    triche: ['Un, deux… trois-Genjirô. J’ai raccourci. C’est mon nom, j’en fais ce que je veux.', 'Un. Trois. Je me suis trompé. Pas toi ?', 'Un, deux, deux et demi, deux trois quarts.'],
    marche: ['Maintenant, je me promène. J’adore les statues.', 'Celle-ci est ratée. On dirait qu’elle respire.', 'Il y a une statue avec un pain. C’est moderne.', 'Celle-là me rappelle quelqu’un. Tiens. Non.'],
    bruit: ['Ça, c’étaient des pieds.', 'Quelqu’un court. Je me retourne, c’est normal.', 'Mes oreilles vont très bien. C’est l’épaule qui est mauvaise.'],
    souffle: ['Une statue qui souffle. C’est nouveau.', 'J’ai senti du vent. Il n’y a pas de vent.'],
    poule: ['Une poule. Elle, elle a le droit.', 'Elle te picore. Et toi, tu ne dis rien. C’est bien, ça.'],
    fin: 'Tu n’as pas couru.',
    pres: ['Encore quatre pas. Je les entends, tes quatre pas.', 'Il y a quelqu’un, derrière moi. Ça fait longtemps que ça ne m’était pas arrivé.'],
  },
  duel: {
    // Who shouts what, when the hero lands a blow, takes one, nears the line.
    touche: [
      ['examen.takeru', 'Il fatigue du côté droit.'], ['examen.yuzu', 'Un. Je compte seulement les vôtres.'], ['examen.setsu', 'C’était correct. Je n’ai pas crié.'],
      ['examen.gonta', 'Pardon, monsieur Genjirô !'], ['examen.ritsu', 'Tu as vu, Capitaine ? Non, elle dormait.'], ['examen.nene', 'Encore ! Non, pas encore. Si.'],
    ],
    recu: [
      ['examen.jubei', 'Le genou. Je ne dis rien. Le genou.'], ['examen.gonta', 'Tu veux du pain ?'], ['examen.takeru', 'C’est rien. C’est comme ça que ça commence.'],
      ['examen.setsu', 'Respirez. C’est ce que je ferais.'], ['examen.isao', 'Oh. Ça, je vais devoir l’écrire.'], ['examen.yuzu', 'Il attend deux secondes après chaque coup. Deux et un dixième.'],
    ],
    bord: [['examen.jubei', 'La corde ! Derrière toi !'], ['examen.nene', 'Attention au vide. Au bord. Il n’y a pas de vide.'], ['examen.takeru', 'Pas par là. Par là, c’est moi l’an dernier.']],
    calme: [['examen.isao', 'Prends ton temps. Moi, j’ai froid, mais prends ton temps.'], ['examen.ritsu', 'Capitaine a parié sur toi.'], ['examen.yuzu', 'Cent quarante secondes.'], ['examen.setsu', 'Allez. Ce n’est pas moi qui l’ai dit.']],
    // What he says himself, a third and two thirds of the way.
    palier: {
      hero: [['examen.genjiro', 'Tu frappes à la porte. C’est poli. On n’ouvre pas au premier coup.'], ['examen.genjiro', 'Voilà. Là, j’ai entendu quelqu’un.']],
      takeru: [['examen.genjiro', 'Ton ami est passé en marchant. Toi, tu frappes. Chacun sa porte.'], ['examen.genjiro', 'Vous êtes fatigants, tous les deux. C’est un compliment.']],
      ensemble: [['examen.genjiro', 'Je tiens la porte à deux personnes avec une épaule. Laisse-moi compter.'], ['examen.takeru', 'Il a reculé ! Un demi-pas ! Je le vois de profil !']],
    },
    // The seat of the front row, for the name given to Isao when signing up. `avant`
    // before the fight, `crie` once it has begun, `calme` when nothing happens.
    place: {
      nao: {
        avant: [['examen.isao', 'Il est en retard.'], ['hero', 'Il est toujours en retard.'], ['examen.isao', 'Alors je crie à sa place. J’ai répété toute la matinée.']],
        crie: [['examen.isao', 'Genjirô ! Votre lance a pris du ventre !'], ['examen.genjiro', 'Qui a dit ça ?'], ['examen.isao', 'Quelqu’un qui est en retard !']],
        calme: [['examen.isao', 'Frappe à gauche ! Ton autre gauche !'], ['examen.isao', 'Hé, la porte ! Vous grincez !']],
      },
      kaede: {
        avant: [['examen.isao', 'Votre tabouret. La paille est neuve.'], ['kaede', 'Je ne m’assieds pas. Je repars tout de suite.'], ['hero', 'Vous avez mis vos belles épingles.']],
        crie: [['kaede', 'Monsieur ! C’est mon courrier ! Vous me le rendez entier !'], ['examen.genjiro', 'Bonjour, Kaede.'], ['kaede', 'Regardez devant vous !']],
        calme: [['kaede', 'Tes pieds. Je ne dis rien d’autre. Tes pieds.'], ['kaede', 'Je repars dans une minute.']],
      },
      personne: {
        avant: [['examen.isao', 'La place de Personne. Avec une majuscule.'], ['hero', 'Elle est vide.'], ['examen.isao', 'Personne est au fond, avec une chaussette qui tombe. Personne n’ose pas approcher.']],
        crie: [['mio', 'Vas-y ! C’est Personne qui crie !', { name: 'Personne' }], ['kaede', 'Moins fort.'], ['mio', 'Personne a une grosse voix !', { name: 'Personne' }]],
        calme: [['mio', 'Personne t’a gardé une boulette !', { name: 'Personne' }], ['kaede', 'Je n’ai rien crié. J’ai toussé.']],
      },
    },
    // Takeru against the man who sent him home twice.
    passe: {
      un: [['examen.genjiro', 'Tu cours toujours.'], ['examen.takeru', 'Je sais.']],
      deux: [['examen.genjiro', 'Encore ?'], ['examen.takeru', 'J’ai pas fini de me relever, attendez.']],
      trois: [['examen.takeru', 'Vous m’avez laissé passer.'], ['examen.genjiro', 'Non. Tu marchais. Je n’arrête pas les gens qui marchent.']],
      profil: [['examen.takeru', 'De profil. Rentre le ventre.'], ['hero', 'C’est ta sacoche qui dépasse.'], ['examen.genjiro', 'J’ai vu une seule personne. Assez large.']],
    },
    gagne: ['Bon. C’est ma bonne épaule que tu as eue, cette fois. J’en ai plus.', 'Passe. Et ne dis merci à personne, tu vas me vexer.'],
    perdu: 'Genjirô te tend la main gauche. « Debout. La porte a le temps. Moi aussi. »',
  },
  // The board by the gate, then the drawing.
  nom: {
    pose: [['examen.gonta', 'Je l’ai mis droit ? Il penche ? C’est moi qui penche.'], ['examen.yuzu', 'Trois sur huit.'], ['examen.setsu', 'Après vous.'], ['examen.jubei', 'Vingt-cinq ans que je la vois de dos, cette planche.']],
    sien: [['examen.takeru', 'Alors ? Ça fait quoi ?'], ['hero', 'C’est plus léger que le tien.']],
    dessin: ['Ne bougez plus. Non, respirez. Vous êtes bleus.', 'Dites votre nom. Tous ensemble, ça fait les bouches ouvertes.'],
    rate: 'Raté. La poule a bougé. Je le garde.',
  },
}
