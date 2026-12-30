// Ce que la ville de pierre dit quand on ne lui demande rien, avant la cloche, après, et une fois la mine réglée.
// Après la fin « porter », c'est oubli.js qui parle.
// Chaque clé répond à un `chat` de gens.js. On peut les rejouer : ce qui ne doit servir qu'une fois pose un fait.
const muette = { flag: 'cloche.iwa' }
const fini = { done: 'iwa.montagne' }
const est = (fait, valeur) => ({ is: ['iwa.' + fait, valeur] })
const medaille = (quete, n) => ({ is: ['epreuve.iwa.' + quete, n] })
// La seconde épreuve de la quête donne toujours la médaille du milieu : la plus basse ne peut pas être gardée.
const imparfait = (quete) => ({ all: [{ flag: 'epreuve.iwa.' + quete }, { not: medaille(quete, 3) }] })
const ouvert = est('choix', 'ouvrir')
const grave = est('choix', 'graver')
const coupable = est('signe', 'coupable')
const innocent = est('signe', 'innocent')
const novice = { not: { rank: 2 } }
const galon = { all: [{ rank: 2 }, { not: { rank: 3 } }] }
const insigne = { rank: 3 }
// Nao est écrit à la craie sur le mur de Dôgo, et il est rentré : reste à passer l'éponge.
const aFrotter = { all: [{ flag: 'iwa.nao.craie' }, { flag: 'cloche.kiri' }, { not: 'iwa.nao.efface' }] }
const rentree = { all: [fini, { flag: 'cloche.kiri' }] }

export const talks = {
  // Dôgo. Tant qu'on ne sait pas qu'il est sourd, il a surtout l'air mal élevé.
  'iwa.dogo.avant': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Bonjour. C’est ici, le tailleur de pierre ?'],
        ['dogo', 'Ton ombre est sur ma pierre.'],
        ['hero', 'Je disais bonjour.'],
        ['dogo', 'Encore un pas à gauche.'],
      ],
      pick: [
        { text: '[Faire le tour et se planter devant lui]', to: 'face' },
        { text: '[Repartir sans faire de bruit]', to: 'part' },
      ],
    },
    face: {
      say: [
        ['dogo', 'Ah. Il y avait une tête au bout.', { mood: 'doute' }],
        ['dogo', 'Une marche, un évier ou une amende ? Les amendes, c’est dans le seau. Il est plein, tu tasseras.', { mood: 'ruse' }],
      ],
    },
    part: { say: [['dogo', 'Et ferme le portail à deux mains. Quand il claque, je le sens dans les genoux.']] },
  } },
  // Il sait déjà pour Nao : le héros le lui a écrit dans la paume.
  'iwa.dogo.ami': { who: 'dogo', start: [{ if: aFrotter, to: 'rentre' }, { if: { all: [{ flag: 'iwa.nao.craie' }, { not: 'cloche.kiri' }] }, to: 'craie' }, 'a'], nodes: {
    a: {
      say: [
        ['dogo', 'Regarde-moi. Dis-m’en un. N’importe lequel.'],
        ['hero', 'Rokuta. Il sifflait.'],
        ['dogo', 'Bien. Tu l’as encore.', { mood: 'joie' }],
        ['dogo', 'Un matin, tu me répondras « qui ça ? ». J’aime mieux l’apprendre à jeun.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Et vous, qui vous fait réciter ?', to: 'note' },
        { text: 'Nao.', if: { not: 'cloche.kiri' }, to: 'nao' },
      ],
    },
    note: { say: [['dogo', 'Mitsu. Elle met des notes. Hier, neuf sur dix. Un point en moins pour la diction.', { mood: 'ruse' }]] },
    nao: {
      say: [
        ['dogo', 'Celui des oignons.', { if: est('nao', 'oignon'), mood: 'joie' }],
        ['dogo', 'Celui qui marche derrière.', { if: est('nao', 'devant'), mood: 'joie' }],
        ['dogo', 'Je ne le grave toujours pas. Mais j’ai un bout de mur et une craie. Si tu te lèves un matin sans lui, tu sauras où regarder.', { shot: 'close' }],
        ['hero', 'Et quand il rentrera ?'],
        ['dogo', 'Tu passeras l’éponge. Toi. Je ne fais pas le ménage.', { mood: 'ruse' }],
      ],
      do: [{ set: 'iwa.nao.craie' }, { bond: ['dogo', 1] }],
    },
    craie: {
      say: [
        ['dogo', 'Regarde-moi. Dis-m’en un.'],
        ['hero', 'Nao.'],
        ['dogo', 'Il est écrit derrière moi. Tu lis sur le mur.', { mood: 'ruse' }],
        ['hero', 'Rokuta, alors.'],
        ['dogo', 'Voilà. Il a plu cette nuit, j’ai repassé ton Nao. J’ai raté le N, il s’en remettra.'],
      ],
    },
    rentre: {
      say: [
        ['hero', 'Nao. Il est rentré.'],
        ['dogo', 'Redis-le. Plus lentement.', { mood: 'doute' }],
        ['hero', 'Il est rentré.'],
        ['dogo', 'J’avais lu. C’était pour le plaisir. Tiens, l’éponge.', { mood: 'joie', shot: 'close' }],
      ],
      do: [{ set: 'iwa.nao.efface' }, { bond: ['dogo', 1] }],
    },
  } },
  'iwa.dogo.condamne': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'J’ai fait la liste, pour les enfants. Kota dort avec ses chaussures, on ne les lui enlève pas. Mitsu ne sait pas cuire un œuf, elle ne te le dira jamais.'],
        ['hero', 'Personne ne vous met dehors.'],
        ['dogo', 'Lève la tête quand tu parles. J’ai lu « personne ne promène d’ours ».', { mood: 'doute' }],
        ['dogo', 'Tu leur as rendu ma phrase telle quelle. J’ai regardé leurs figures, une par une. Ça valait trois jours.', { if: coupable, mood: 'joie' }],
        ['dogo', 'Mitsu me fait le signe « regrette » derrière le dos de Kota. J’ai voulu l’essayer, devant l’évier. Mes doigts ne plient pas dans ce sens-là.', { if: innocent, mood: 'peine' }],
      ],
      pick: [
        { text: 'Vous iriez où ?', to: 'gres' },
        { text: '[S’asseoir par terre, à côté de lui]', to: 'genou' },
      ],
    },
    gres: {
      say: [
        ['dogo', 'À quatre jours d’ici, il y a une carrière de grès.'],
        ['hero', 'C’est bien ?'],
        ['dogo', 'C’est mou. Autant tailler du pain.', { mood: 'épuisé' }],
      ],
    },
    genou: { say: [['dogo', 'Bon. Si la rue s’assoit, tape-moi sur le genou. De dos, je rate toujours le début.', { shot: 'close' }]] },
  } },
  'iwa.dogo.apres': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'Cette nuit, je me suis levé pour graver. J’ai pris la lampe, le ciseau, l’échelle. Et puis j’ai compté. J’avais fini.', { mood: 'doute' }],
        ['hero', 'Et le reste de la nuit ?'],
        ['dogo', 'J’ai refait un joint. Il n’en avait pas besoin.'],
        ['dogo', 'Mes mains vibrent encore. J’ai renversé deux bols de soupe. Kota dit que je sonne.', { mood: 'joie' }],
        ['dogo', 'On va les remonter. J’ai affûté les pics. Isuzu a voulu en porter un. Elle le tenait comme une aiguille.', { if: ouvert, mood: 'peur' }],
        ['dogo', 'Ils veulent des lettres hautes comme un homme. J’ai toujours gravé petit. À cause des amendes.', { if: grave, mood: 'ruse' }],
      ],
    },
  } },
  'iwa.dogo.reste': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'Ma peine est payée au mot. J’ai ressorti tous mes adjectifs.', { mood: 'ruse' }],
        ['hero', 'Et les gens te laissent faire ?'],
        ['dogo', 'Ils demandent « repose en paix ». Je propose « il comptait en mangeant ». C’est plus cher et personne ne discute.'],
        ['dogo', 'La dernière dalle, Gôra tenait le niveau. Elle a dit que c’était de travers. C’était de travers.', { if: ouvert, mood: 'peine', shot: 'close' }],
        ['dogo', 'On vient me signaler que le R de Rokuta est raté. Un curieux par jour. Je les envoie à Gôra. Ils ne reviennent pas.', { if: grave, mood: 'ruse' }],
      ],
      pick: [
        { text: 'Elle te parle, Gôra ?', to: 'oeuf' },
        { text: 'Et Nao, sur le mur ?', if: { all: [{ flag: 'iwa.nao.craie' }, { not: 'cloche.kiri' }] }, to: 'planche' },
        { text: 'Nao est rentré.', if: aFrotter, to: 'eponge' },
      ],
    },
    oeuf: { say: [['dogo', 'Elle m’a apporté un œuf. Je l’ai mangé. Elle est restée jusqu’au bout, des fois que je triche.', { mood: 'joie' }]] },
    planche: { say: [['dogo', 'Toujours à la craie. J’ai mis une planche au-dessus, pour la pluie.']] },
    eponge: {
      say: [
        ['dogo', 'J’ai vu. Ce matin, tu passes au milieu du portail. D’habitude, tu laisses la place à quelqu’un.', { mood: 'joie' }],
        ['dogo', 'Tiens, l’éponge. Et frotte bien le N, j’en ai honte depuis le début.', { mood: 'ruse' }],
        ['hero', 'Il reste une trace.'],
        ['dogo', 'C’est de la craie. Il reste toujours une trace.', { mood: 'peine', shot: 'close' }],
      ],
      do: { set: 'iwa.nao.efface' },
    },
  } },

  // Gôra pèse tout ce qui passe.
  'iwa.gora.avant': { who: 'gora', start: 'a', nodes: {
    a: {
      say: [
        ['gora', 'Quarante-neuf kilos et une clochette. Pareil qu’hier, caillou. On te nourrit à quoi, à la vapeur ?', { if: novice, mood: 'joie' }],
        ['gora', 'Cinquante tout rond ! Ça, c’est le galon. On croit que c’est du fil, et on finit chez le rebouteux.', { if: galon, mood: 'joie' }],
        ['gora', 'Cinquante-deux ! Et encore, je pèse le siège au conseil sans les pieds.', { if: insigne, mood: 'joie' }],
        ['gora', 'Ta question, pour l’œuf, m’a gâché deux petits déjeuners. J’ai fini par lui demander à lui. Il fait le mort.', { if: est('gora.sait', 'question'), mood: 'doute' }],
        ['gora', 'L’autre soir, tu regardais mon œuf et tu faisais comme si. Tu fais très mal comme si, caillou.', { if: est('gora.sait', 'silence'), mood: 'doute' }],
      ],
      pick: [
        { text: 'Et vous, vous pesez combien ?', to: 'armure' },
        { text: '[Poser seulement la clochette sur le plateau]', to: 'clochette' },
      ],
    },
    armure: {
      say: [
        ['gora', 'Avec l’armure ? La dernière fois, la balance a demandé pardon.', { mood: 'joie' }],
        ['hero', 'Et sans ?'],
        ['gora', 'Sans, je ne la quitte que pour dormir, et la balance ne monte pas l’escalier.', { mood: 'ruse' }],
      ],
    },
    clochette: {
      say: [
        ['gora', 'Eh bien. L’aiguille a bougé plus que pour toi.', { mood: 'doute' }],
        ['hero', 'Elle est fausse, votre balance.'],
        ['gora', 'Pas devant elle ! Et reprends ça. Ça me donne envie de m’asseoir.', { mood: 'peur' }],
      ],
    },
  } },
  'iwa.gora.vote': { who: 'gora', start: [{ if: muette, to: 'entre' }, 'a'], nodes: {
    a: {
      say: [
        ['gora', 'Tu m’en veux pour le vote. Ça se voit, tu as perdu deux livres.', { mood: 'doute' }],
        ['hero', 'Vous avez voté l’exil.'],
        ['gora', 'J’ai voté du repos ! Un homme qui grave la nuit, il lui faut un lit, une soupe et une autre ville.', { mood: 'colère' }],
        ['gora', 'Après, il m’a regardée. Longtemps. J’ai quelque chose sur la figure ?', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Un peu d’œuf. Là.', to: 'oeuf' },
        { text: 'Demandez-le-lui.', to: 'demander' },
      ],
    },
    oeuf: {
      say: [
        ['gora', 'Encore ? J’en jette un sur deux et j’en ai partout !', { mood: 'joie' }],
        ['gora', 'Ce n’était pas ça, hein, caillou.', { mood: 'doute' }],
      ],
    },
    demander: {
      say: [
        ['gora', 'C’est fait. Je me suis mise bien en face, j’ai articulé. Il m’a répondu : « Tu as l’air fatiguée, Gôra. »', { mood: 'doute' }],
        ['gora', 'Je dors dix heures ! Il a dû mal lire.', { mood: 'colère' }],
      ],
    },
    entre: {
      say: [
        ['gora', 'Descends du plateau. Je ne pèse personne aujourd’hui.', { mood: 'épuisé' }],
        ['gora', 'Ils voudraient que je vote. Ouvrir, ne pas ouvrir. J’ai déjà signé deux fois dans cette affaire. Tu as vu le travail.', { if: { not: 'iwa.choix' }, mood: 'colère' }],
        ['gora', 'Tu as voté à ma place. Je ne t’en veux pas. Si. Repasse tout à l’heure, ça change toutes les dix minutes.', { if: { flag: 'iwa.choix' }, mood: 'colère' }],
        ['hero', 'Vous avez mangé ?'],
        ['gora', 'Les deux. Froids. J’avais attendu qu’il descende.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
  'iwa.gora.apres': { who: 'gora', start: 'a', nodes: {
    a: {
      say: [
        ['gora', 'Je siffle, maintenant. Deux notes. Les mules croient que c’est pour elles, elles partent. Je n’ai pas fini une pesée depuis mardi.', { mood: 'joie' }],
        ['gora', 'La lettre de mon fils, toute la rue la connaît. Mitsu la récite au marché, avec le ton. Je lui fais recommencer la fin.', { if: est('lettre', 'lue'), mood: 'peine' }],
        ['gora', 'J’ai retrouvé ses mots d’excuse, de l’école. « Mal au ventre. » « Encore mal au ventre. » Il a toujours menti très mal, par écrit.', { if: est('lettre', 'gardee'), mood: 'peine' }],
        ['gora', 'Il est en haut, au vent, avec son écharpe. Un monsieur m’a dit que la laine ne lui servait plus à rien. J’ai proposé de peser ce monsieur.', { if: ouvert, mood: 'colère' }],
        ['gora', 'Les gens du Quartier Neuf m’apportent des tartes, parce que leur maison tient debout. J’en suis à neuf. Et elles sont bonnes, en plus.', { if: grave, mood: 'colère' }],
        ['gora', 'Toi, je t’en veux encore, si tu te demandes. Moins le matin.', { if: grave, mood: 'peine', shot: 'close' }],
        ['hero', 'Vous avez cuit deux œufs.'],
        ['gora', 'Toujours. Il y en a un qui cherche preneur.', { mood: 'ruse' }],
      ],
      pick: [
        { text: '[Manger l’œuf]', to: 'manger' },
        { text: 'Gardez-le-moi pour demain.', to: 'demain' },
      ],
    },
    manger: {
      say: [
        ['gora', 'Baveux. Il les voulait comme ça. C’est infect. Dis-moi que c’est infect.', { mood: 'peine' }],
        ['hero', 'C’est infect.'],
        ['gora', 'Voilà !', { mood: 'joie' }],
      ],
    },
    demain: { say: [['gora', 'Demain, il y en aura deux aussi, caillou. Tu ne t’en tireras pas avec des manières.', { mood: 'ruse' }]] },
  } },

  // Enju s'excuse auprès du papier.
  'iwa.enju.avant': { who: 'enju', start: 'a', nodes: {
    a: {
      say: [
        ['enju', 'Pardon. Non, pas vous. Le papier. Je l’ai plié dans le mauvais sens.', { mood: 'peur' }],
        ['enju', 'Vous avez hésité quatre secondes devant la porte. En général, c’est deux.'],
        ['hero', 'Je cherchais la poignée.'],
        ['enju', 'Je note. « Poignée. »'],
        ['enju', 'Vous avez lu le registre, au sentier. Il est exact. Je tombe parce que je regarde les distances.', { if: { flag: 'iwa.chutes' }, mood: 'épuisé' }],
        ['enju', 'Asseyez-vous, je vous en prie. Attendez, je l’essuie. Il est propre. Je l’essuie tous les matins.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'On s’assied souvent dessus ?', to: 'qui' },
        { text: '[Rester debout]', to: 'debout' },
      ],
    },
    qui: { say: [['enju', 'Jamais. C’est un tabouret de cabinet, quatre doigts plus bas que le mien. Je l’ai mesuré un soir, et puis j’ai rangé la règle très vite.', { mood: 'peur', shot: 'close' }]] },
    debout: { say: [['enju', 'Merci. C’est ridicule. Un tabouret, c’est fait pour ça. Merci.', { mood: 'doute' }]] },
  } },
  'iwa.enju.sait': { who: 'enju', start: 'a', nodes: {
    a: {
      say: [
        ['enju', 'J’ai repris toutes mes cartes. Deux oiseaux, une loutre, la chèvre. Je suis allé vérifier à pied. La loutre m’a mordu.', { mood: 'épuisé' }],
        ['hero', 'Donc elle existe.'],
        ['enju', 'C’est ma seule bonne nouvelle.', { mood: 'joie' }],
        ['enju', 'Et Wataru a imprimé ma date de chute sur ses billets d’entrée. En rouge. Avec une petite maison qui rit.', { if: { done: 'iwa.bille' }, mood: 'peur' }],
        ['enju', 'Vous alliez me dire que ce n’est pas ma faute. J’ai préparé une réponse.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'C’est un peu votre faute.', to: 'faute' },
        { text: 'Montrez-moi la loutre.', to: 'loutre' },
      ],
    },
    faute: { say: [['enju', 'Merci. Ah, merci. Depuis des jours, tout le monde m’apporte du thé.', { mood: 'peine', shot: 'close' }]] },
    loutre: { say: [['enju', 'Ici. Elle mange une truite. J’ai aussi vérifié la truite.', { mood: 'ruse' }]] },
  } },
  'iwa.enju.apres': { who: 'enju', start: [{ if: rentree, to: 'rentree' }, { if: fini, to: 'fini' }, 'a'], nodes: {
    // Tsuji est revenue du port : elle a sa propre conversation, à deux pas de lui.
    rentree: {
      say: [
        ['enju', 'L’autre matin, quelqu’un a monté l’escalier en comptant. Tout haut. J’ai ouvert avant la dernière marche.', { mood: 'peur' }],
        ['hero', 'Et elle a dit quoi ?'],
        ['enju', '« Vingt et un. » Il y en a vingt-deux.'],
        ['enju', 'J’ai arrondi.', { mood: 'joie', shot: 'close' }],
        ['enju', 'J’avais laissé une faute sur le plan du marché. Énorme. Exprès. Elle l’a corrigée avant d’ôter son manteau.', { mood: 'joie' }],
        ['enju', 'Le Quartier Neuf, je l’avais laissé en blanc. Elle a écrit au milieu : « Poireaux. Neuf rangs. » C’est exact. Je n’aurais pas osé.', { if: ouvert }],
        ['enju', 'J’ai mis les galeries en pointillé sous les rues. Elle a recompté tous les points. Il m’en manquait un.', { if: grave, mood: 'doute' }],
      ],
      pick: [
        { text: 'Et ses lunettes ?', to: 'lunettes' },
        { text: 'Elle compte toujours tout haut ?', to: 'compte' },
      ],
    },
    lunettes: { say: [['enju', 'J’écris plus gros. Elle n’a rien dit. Elle a rapproché sa règle de la mienne. De quatre millimètres.', { mood: 'peur', shot: 'close' }]] },
    compte: { say: [['enju', 'Hier, elle s’est arrêtée à six. J’ai attendu sept toute la matinée.', { mood: 'peine' }]] },
    a: {
      say: [
        ['enju', 'La carte des rues. La carte des galeries. Je les ai posées l’une sur l’autre, contre la vitre. C’est le plus beau raccord de ma carrière.', { mood: 'doute' }],
        ['hero', 'Vous êtes tout blanc.'],
        ['enju', 'Je vais sortir vomir. Pardon. Non, pas vous. Le papier.', { mood: 'épuisé' }],
      ],
    },
    fini: {
      say: [
        ['enju', 'Tsuji. Je le dis le matin en ouvrant, avant de dire bonjour à la règle.'],
        ['enju', 'Ses lunettes sont beaucoup plus fortes que les miennes. Elle ne m’avait pas dit qu’elle voyait si mal. J’aurais écrit plus gros.', { mood: 'peine', shot: 'close' }],
        ['enju', 'Le Quartier Neuf, je le laisse en blanc. Sans bête dedans. On y plante déjà des poireaux, il va falloir que j’apprenne le poireau.', { if: ouvert }],
        ['enju', 'J’ai mis les galeries en pointillé sous les rues. Depuis, des gens traversent la place en zigzag. Ils ne veulent pas marcher sur le leur.', { if: grave, mood: 'doute' }],
      ],
      pick: [
        { text: 'On la cherche, du côté de la mer.', if: { not: 'cloche.kiri' }, to: 'mer' },
        { text: 'Elle vous corrigerait quoi, aujourd’hui ?', to: 'faute' },
      ],
    },
    mer: { say: [['enju', 'À quelle distance ? Non. Ne dites rien. J’arrondirais.', { mood: 'peur' }]] },
    faute: { say: [['enju', 'J’ai laissé une erreur sur le plan du marché. Énorme. Exprès. Si elle passe devant, elle ne tiendra pas une minute.', { mood: 'ruse' }]] },
  } },

  // Tsuji, revenue du port. Trois ans à compter tout haut à côté d'un homme qui demandait le silence.
  'iwa.tsuji.retour': { who: 'tsuji', start: [{ if: { flag: 'iwa.tsuji' }, to: 'encore' }, 'a'], nodes: {
    a: {
      say: [
        ['tsuji', 'Quatre-vingt-huit, quatre-vingt-neuf. Ne parlez pas.'],
        ['hero', 'Je…'],
        ['tsuji', 'Et voilà. Je repars du coin de la rue.', { mood: 'colère' }],
        ['enju', 'Il y a deux cent six pas. Je vous l’ai dit mardi.', { mood: 'peur' }],
        ['tsuji', 'Deux cent six des vôtres. Vous trottinez.', { mood: 'ruse' }],
        ['hero', 'Cent douze. Vérifié.'],
        ['tsuji', 'Vous connaissez mon escalier.', { mood: 'peur' }],
        ['hero', 'Je montais derrière vous.'],
        ['tsuji', 'Alors c’était vous, le bruit. Vingt-neuf fois, j’ai recommencé. À la fin, je le faisais exprès. Tant que je comptais, je n’étais pas au bord de la mer.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'J’ai un message de monsieur Enju.', to: 'message' },
        { text: 'Et vos lunettes ?', to: 'lunettes' },
      ],
    },
    message: {
      say: [
        ['hero', 'Vous pouvez compter plus fort. Et la borne était bien à sept pas.'],
        ['tsuji', 'Il l’a dit comme ça ?', { mood: 'doute' }],
        ['hero', 'En regardant la table.'],
        ['tsuji', 'Sept. Je l’ai su au quatrième pas. Les trois autres, c’était pour le plaisir.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    lunettes: {
      say: [
        ['tsuji', 'Il les a nettoyées. À côté de mon nom, dans la branche, il y a un trait. Un trait de règle. Deux millimètres.', { mood: 'doute' }],
        ['tsuji', 'Il dit que c’est une rayure.', { mood: 'joie', shot: 'close' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['enju', 'En silence, Tsuji, je… Non. Continuez.', { mood: 'peur' }],
        ['tsuji', 'Un.'],
        ['enju', 'Plus fort.', { mood: 'peine', shot: 'close' }],
      ],
      do: { set: 'iwa.tsuji' },
    },
    encore: {
      say: [
        ['tsuji', 'Vous êtes à trois pas. Bonjour.'],
        ['hero', 'C’est vérifié ?'],
        ['tsuji', 'Au bruit. Il refuse que je mesure les clients. Alors je le fais de loin.', { mood: 'ruse' }],
        ['tsuji', 'J’ai fait le tour du creux, à pied. Deux cent soixante pas. Au milieu, on n’entend plus rien. Je l’ai noté : rien. Il a dit que c’était un chiffre.', { if: ouvert, mood: 'peine' }],
        ['tsuji', 'Il a mis les galeries en pointillé. Je les ai marchées par-dessus, une par une. Dans la rue, les gens se poussent. Il y en a qui comptent avec moi.', { if: grave, mood: 'peine' }],
      ],
      pick: [
        { text: 'Vous avez vu la chèvre, dans la marge ?', to: 'chevre' },
        { text: 'Et la mer ?', to: 'mer' },
      ],
    },
    chevre: { say: [['tsuji', 'Elle a mes lunettes. J’ai demandé pourquoi. Il m’a répondu que l’échelle le permettait.', { mood: 'joie' }]] },
    mer: { say: [['tsuji', 'Je l’ai mesurée. Un soir, depuis le palier, avec le pouce. Elle fait deux pouces. Ne le répétez pas, j’ai ma réputation.', { mood: 'ruse', shot: 'close' }]] },
  } },

  // Isuzu. Elle compte tout : les mailles, les rangs, les gestes.
  'iwa.isuzu.avant': { who: 'isuzu', start: 'a', nodes: {
    a: {
      say: [
        ['isuzu', 'Vous avez une question. Posez-la. Plus court.', { if: novice }],
        ['hero', 'Je voudrais…', { if: novice }],
        ['isuzu', 'C’était déjà long.', { if: novice, mood: 'colère' }],
        ['isuzu', 'Chef d’équipe, à présent. Vous découvrez donc les réunions. Toutes mes condoléances.', { if: galon }],
        ['isuzu', 'Vous siégez, m’a-t-on dit. Apprenez le tricot. Sans mes aiguilles, j’aurais tué quelqu’un vers la douzième année.', { if: insigne, mood: 'ruse' }],
        ['isuzu', 'Votre « je recommencerai » est au procès-verbal. Le greffier l’a souligné. Je ne lui avais rien demandé.', { if: coupable, mood: 'doute' }],
        ['isuzu', 'À l’audience, Dôgo remuait encore les mains quand vous aviez fini de parler. Il vous manquait sept gestes. Je compte tout.', { if: innocent, mood: 'ruse', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous tricotez quoi ?', to: 'quoi' },
        { text: 'Il est quelle heure ?', to: 'heure' },
      ],
    },
    quoi: { say: [['isuzu', 'La séance de ce matin. Quarante rangs. On n’a rien décidé, mais il y a de quoi faire un col.', { mood: 'épuisé' }]] },
    heure: { say: [['isuzu', 'L’heure de me demander autre chose. Cette ville perd déjà une minute par jour, et je ne retrouve pas qui l’a votée.', { mood: 'doute' }]] },
  } },
  'iwa.isuzu.apres': { who: 'isuzu', start: [{ if: fini, to: 'fini' }, 'a'], nodes: {
    a: {
      say: [
        ['isuzu', 'J’ai ressorti le procès-verbal d’il y a dix ans. Page quatre : « La présidente demande qu’on aille au fait. »'],
        ['isuzu', 'Page cinq, le greffier signale des bruits de tuyauterie sous la ville.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Vous ne pouviez pas…'],
        ['isuzu', 'Pas de gentillesse. J’ai une séance dans dix minutes.', { mood: 'colère' }],
      ],
    },
    fini: {
      say: [
        ['isuzu', 'Parlez. J’ai posé les aiguilles.'],
        ['hero', 'Ça risque d’être long.'],
        ['isuzu', 'J’ai jusqu’à moins vingt. Jeudi, je me suis convoquée. Je suis arrivée en retard et je me le suis fait remarquer.', { mood: 'épuisé' }],
        ['isuzu', 'Vous siégez aussi. Faites relire vos procès-verbaux par quelqu’un qui ne vous aime pas.', { if: insigne }],
        ['isuzu', 'J’héberge la grand-mère du numéro douze et ses six poules. Elle a voulu m’acheter des moufles. J’ai dit que les trente paires étaient prises.', { if: ouvert, mood: 'peine' }],
        ['isuzu', 'Vingt familles ne me saluent plus. Je les salue de loin, très fort. Hier, un garçon a répondu. Sa mère lui a repris la main.', { if: grave, mood: 'peine' }],
      ],
      pick: [
        { text: 'Et cette pile de papier ?', to: 'petition' },
        { text: 'Vous tricotez encore ?', to: 'encore' },
      ],
    },
    petition: {
      say: [
        ['isuzu', 'Une pétition, pour marcher sur les quatre autres villes. Six cents noms, et pas une faute d’orthographe. Ils se sont appliqués.', { mood: 'peur' }],
        ['isuzu', 'J’ai répondu que je la relisais. Je lis très lentement, quand je veux.', { mood: 'ruse' }],
      ],
    },
    encore: { say: [['isuzu', 'Une manche. Longueur normale. C’est très court, une manche. Je ne sais plus quoi faire de mes soirées.', { mood: 'peine', shot: 'close' }]] },
  } },

  // Mitsu négocie. Kota demande.
  'iwa.mitsu.avant': { who: 'mitsu', start: [{ if: { done: 'iwa.dogo' }, to: 'tarif' }, 'a'], nodes: {
    a: {
      say: [
        ['mitsu', 'C’est fermé.'],
        ['hero', 'C’est une table.'],
        ['mitsu', 'C’est une table fermée.', { mood: 'ruse' }],
        ['mitsu', 'Et l’autre jour, sur les toits, j’avais un point de côté. Un énorme. Sinon tu m’avais jamais.', { if: medaille('arrivee', 3), mood: 'colère' }],
        ['mitsu', 'La potière cherche qui a cassé neuf tuiles. J’ai dit que je savais pas. Ça fait neuf ryôs.', { if: medaille('arrivee', 1), mood: 'joie' }],
      ],
      pick: [
        { text: 'Tu connais le tailleur de pierre ?', to: 'prix' },
        { text: '[Poser un caillou sur la table]', if: { not: 'iwa.mitsu.caillou' }, to: 'caillou' },
      ],
    },
    prix: {
      say: [
        ['mitsu', 'Deux ryôs.'],
        ['hero', 'Pour la réponse ?'],
        ['mitsu', 'Pour la question. T’avais qu’à demander le prix avant.', { mood: 'ruse' }],
      ],
    },
    caillou: {
      say: [
        ['mitsu', 'Un caillou. Ici.', { mood: 'colère' }],
        ['mitsu', 'Bon. Il est tellement moche que personne d’autre l’aura. Mais ça ouvre pas la table.', { mood: 'joie' }],
      ],
      do: { set: 'iwa.mitsu.caillou' },
    },
    tarif: {
      say: [
        ['mitsu', 'Deux ryôs la phrase. Trois si tu veux la vraie.', { if: novice }],
        ['mitsu', 'T’as un galon. C’est quatre ryôs, alors. Les chefs, ça met des « néanmoins » partout.', { if: galon }],
        ['mitsu', 'Un siège au conseil ! Dix ryôs. Et tu fais interdire la soupe de poireaux.', { if: insigne, mood: 'joie' }],
        ['mitsu', 'À l’audience, t’as tout traduit juste. C’est nul, comme méthode. Il en a parlé toute la soirée.', { if: coupable, mood: 'doute' }],
        ['mitsu', 'Depuis que t’as changé la fin, à l’audience, il me fait tout répéter deux fois. À moi ! C’est mon métier, de mentir.', { if: innocent, mood: 'colère', shot: 'close' }],
      ],
      pick: [
        { text: 'Dis-lui que son mur est beau.', to: 'navet' },
        { text: 'Et si je te paie pour te taire ?', to: 'taire' },
      ],
    },
    navet: {
      say: [
        ['mitsu', 'Il dit que t’as une tête de navet.'],
        ['hero', 'Il n’a pas levé les yeux.'],
        ['mitsu', 'Il l’avait dit hier. J’ai gardé.', { mood: 'ruse' }],
      ],
    },
    taire: { say: [['mitsu', 'Dôgo a déjà essayé. On en est à deux pommes par repas. Et lui, il est sourd, hein. Alors toi, imagine.', { mood: 'ruse' }]] },
  } },
  'iwa.mitsu.apres': { who: 'mitsu', start: [{ if: fini, to: 'fini' }, 'a'], nodes: {
    a: {
      say: [
        ['mitsu', 'Je traduis rien aujourd’hui. C’est fermé.', { mood: 'épuisé' }],
        ['hero', 'C’est une table.'],
        ['mitsu', 'Arrête.', { mood: 'colère' }],
        ['mitsu', 'Kota relit sa ligne tout le temps. Je lui ai dit que l’encre allait s’user. Il m’a crue. Il lit d’un œil.', { mood: 'peine', shot: 'close' }],
      ],
    },
    fini: {
      say: [
        ['mitsu', 'Nouveau tarif. C’est gratuit.', { mood: 'ruse' }],
        ['hero', 'Où est le piège ?'],
        ['mitsu', 'Je traduis tout exactement comme il le dit. Les gens paient pour que j’arrête.', { mood: 'joie' }],
        ['mitsu', 'Il m’a raconté un truc sur ma mère. Elle a vendu deux fois la même pelle à Gôra.'],
        ['mitsu', 'Gôra dit trois.', { mood: 'joie', shot: 'close' }],
      ],
      pick: [
        { text: 'Et là, il dit quoi ?', to: 'mache' },
        { text: 'Et mon caillou ?', if: { flag: 'iwa.mitsu.caillou' }, to: 'vente' },
      ],
    },
    mache: { say: [['mitsu', 'Rien. Il mâche. Tu vois, avant, je t’aurais fait payer pour ça.', { mood: 'ruse' }]] },
    vente: { say: [['mitsu', 'Un monsieur m’en a proposé un ryô. J’ai dit deux. Il a dit d’accord. J’ai dit trois.', { mood: 'ruse' }]] },
  } },
  'iwa.kota.avant': { who: 'kota', start: [{ if: { done: 'iwa.dogo' }, to: 'coups' }, 'a'], nodes: {
    a: {
      say: [
        ['kota', 'Hier, j’ai mis un bâton dans mon pantalon. Pour rester debout, avant midi.'],
        ['hero', 'Ça a marché ?'],
        ['kota', 'Je me suis assis tout raide. Comme une échelle.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Et par terre, tu pensais à quoi ?', to: 'rien' },
        { text: 'Demain, je te tiens par les bras.', to: 'bras' },
      ],
    },
    rien: { say: [['kota', 'À rien. D’habitude, dans ma tête, il y a toujours du bruit. Là, c’était rangé.', { mood: 'peur', shot: 'close' }]] },
    bras: { say: [['kota', 'Mitsu a essayé. On s’est assis tous les deux. Après, elle a dit que c’était exprès.', { mood: 'ruse' }]] },
    coups: {
      say: [
        ['kota', 'Trois coups, un trou, trois coups. Dans l’histoire du soir, ça veut dire « on est là ».'],
        ['hero', 'Et qui répond ?'],
        ['kota', 'J’ai demandé à Dôgo. Il a regardé le mur.'],
        ['kota', 'Quand il regarde le mur, il peut plus voir ce qu’on dit. C’est pratique, quand même.', { mood: 'doute', shot: 'close' }],
      ],
    },
  } },
  'iwa.kota.apres': { who: 'kota', start: 'a', nodes: {
    a: {
      say: [['kota', 'Si on répond dix ans après, ça compte ?', { mood: 'peur', shot: 'close' }]],
      pick: [
        { text: 'J’ai livré des lettres plus en retard que ça.', to: 'lettres' },
        { text: '[Taper trois coups, attendre, trois coups]', to: 'taper' },
      ],
    },
    lettres: {
      say: [
        ['kota', 'Et les gens, ils disaient quoi ?'],
        ['hero', 'Une dame a crié. Après, elle a fait du thé.'],
        ['kota', 'Je sais faire le thé.', { mood: 'joie' }],
      ],
      to: 'suite', do: { set: 'iwa.kota.the' },
    },
    taper: { say: [['kota', 'Ton trou est trop court. Eux, ils attendaient plus longtemps que ça. Recommence.', { mood: 'peine' }]], to: 'suite' },
    suite: {
      say: [
        ['kota', 'En bas, ça tape encore. Je sais que c’est une pompe. Je tape la réponse quand même. C’est poli.', { if: { not: 'iwa.choix' } }],
        ['kota', 'Le trente-neuvième est dans la cour. Quand on lui verse un seau d’eau, il fait un coup. Un seul. Après, il est fatigué.', { if: ouvert, mood: 'peine' }],
        ['kota', 'Elle tape en haut de la falaise, maintenant. J’ai mis un caillou à côté du tuyau, pour ceux qui veulent répondre. Il est déjà usé.', { if: grave, mood: 'joie' }],
      ],
    },
  } },

  // La rue des pots.
  'iwa.sayo.avant': { who: 'sayo', start: 'a', nodes: {
    a: {
      say: [
        ['sayo', 'Celui-là fuit.'],
        ['hero', 'Je n’allais pas l’acheter.'],
        ['sayo', 'Je préfère le dire avant. L’autre tient l’eau, mais il est laid. Voilà, tu sais tout.', { mood: 'épuisé' }],
        ['sayo', 'Au dépôt, tu as soulevé le linge. Tu l’as remis à l’envers. Ce n’est rien. Je l’ai retourné.', { if: { flag: 'iwa.main' }, mood: 'peur' }],
        ['sayo', 'Les gosses demandent quand tu reviens servir. Moi, ils me demandent du sel.', { if: medaille('gamelles', 3), mood: 'joie' }],
        ['sayo', 'Au banquet, tu as servi une soupe dans un pot de fleurs. Il y a un trou, dans un pot de fleurs. On m’en parle beaucoup.', { if: medaille('gamelles', 1), mood: 'épuisé' }],
      ],
      pick: [
        { text: 'Vous n’en avez pas un de réussi ?', to: 'reussi' },
        { text: '[Prendre le laid à deux mains]', to: 'laid' },
      ],
    },
    reussi: { say: [['sayo', 'Un. Je le cache. On me demanderait d’en refaire.', { mood: 'ruse' }]] },
    laid: { say: [['sayo', 'Repose-le, tu vas t’attacher. J’en ai huit à la maison, c’est comme ça que ça commence.', { mood: 'peine' }]] },
  } },
  'iwa.sayo.apres': { who: 'sayo', start: [{ if: fini, to: 'fini' }, 'a'], nodes: {
    a: {
      say: [
        ['sayo', 'Isuzu a lu les noms à sa fenêtre, toute la soirée. Moi, j’étais au four. J’ai bouché les trous du mur avec de l’argile.', { mood: 'peur' }],
        ['hero', 'Pour ne pas entendre ?'],
        ['sayo', 'Les voisins sont rentrés avec un nom chacun. Et si moi, j’en ai deux ?', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Je peux y aller avec vous.', to: 'avec' },
        { text: '[Lui passer de l’argile]', to: 'argile' },
      ],
    },
    avec: { say: [['sayo', 'Après la fournée. Et après la suivante. Tu vois, je suis très prise.', { mood: 'peine' }]] },
    argile: { say: [['sayo', 'Merci. Il en reste un, là. Non. Laisse-le. Je m’assiérai à côté, sans écouter.', { mood: 'doute' }]] },
    fini: {
      say: [
        ['sayo', 'Je n’en avais qu’un. J’ai été soulagée. Tu te rends compte ? Soulagée.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Vous voulez me dire son nom ?'],
        ['sayo', 'Pas encore. Je le garde pour moi une fournée ou deux. Après, je partagerai.', { mood: 'doute' }],
        ['sayo', 'La main, dans l’argile, je l’ai cuite. Elle a fendu au pouce. J’ai mis la mienne dedans. Il reste de la place.', { if: { flag: 'iwa.main' }, mood: 'peine' }],
        ['sayo', 'Les familles viennent prendre une gamelle au hangar. Je leur dis que c’est payé depuis dix ans. Elles paient quand même. Je rends la monnaie, elles la laissent.', { mood: 'épuisé' }],
      ],
    },
  } },

  // La porte. Hachiro frottait le nom qu'il n'arrivait pas à effacer.
  'iwa.hachiro.avant': { who: 'hachiro', start: [{ if: { flag: 'iwa.biquette' }, to: 'sergente' }, 'a'], nodes: {
    a: {
      say: [
        ['hachiro', 'On ne passe pas.', { if: novice }],
        ['hero', 'Je ne passais pas.', { if: novice }],
        ['hachiro', 'Alors ne passe pas plus loin.', { if: novice, mood: 'colère' }],
        ['hachiro', 'Un galon. Je salue. C’est mon deuxième salut de la matinée, j’ai l’épaule qui tire.', { if: galon, mood: 'épuisé' }],
        ['hachiro', 'Un siège au conseil. Il paraît que je dois me lever. Je suis debout depuis vingt ans, fais comme si c’était pour toi.', { if: insigne, mood: 'épuisé' }],
        ['hachiro', 'Le caporal est toujours une chèvre, si on te demande.', { mood: 'épuisé' }],
        ['hachiro', 'Ton rond propre, à côté du pavé. Les gens s’arrêtent pour le regarder. J’ai dû en faire cinq autres, que ça ait l’air exprès.', { if: est('nom', 'cote'), mood: 'colère' }],
        ['hachiro', 'On m’a donné une brosse neuve. Je la frotte contre la caserne. Il faut qu’elle ait l’air usée avant le printemps.', { if: est('nom', 'pose'), mood: 'ruse' }],
        ['hachiro', 'J’ai fait un quatrième registre. Toujours pas de Shimeko. J’étais encore dans le quartier.', { if: est('nom', 'connue'), mood: 'doute' }],
      ],
      pick: [
        { text: 'Vous dormez, des fois ?', to: 'dormir' },
        { text: 'Et avant la chèvre, c’était qui ?', to: 'qui' },
      ],
    },
    dormir: { say: [['hachiro', 'À sept heures quarante. Douze minutes. Ne le dis à personne, on viendrait me voir.', { mood: 'épuisé' }]] },
    qui: {
      say: [
        ['hachiro', 'Un homme. Forcément. On ne commence pas par une chèvre.'],
        ['hachiro', 'Je ne sais plus s’il ronflait. On devrait savoir ça, après des années.', { mood: 'peur' }],
      ],
    },
    sergente: {
      say: [
        ['hachiro', 'La sergente a remarqué ton arrivée. Elle a cessé de mâcher. Venant d’elle, c’est une haie d’honneur.'],
        ['hachiro', 'Un siège au conseil, dis donc. Elle en a mangé un, de siège. En rotin.', { if: insigne, mood: 'ruse' }],
        ['hero', 'Dans la ville de verre, la directrice d’une caravane est une chamelle.', { if: { flag: 'suna.gonza.chamelle' } }],
        ['hachiro', 'Elle recrute ?', { if: { flag: 'suna.gonza.chamelle' }, mood: 'peur' }],
        ['hero', 'Vous dormez mieux, sur sa dalle ?'],
        ['hachiro', 'Quatre heures d’affilée. J’ai même rêvé. C’était Teppei, mais on ne choisit pas.', { mood: 'joie' }],
      ],
    },
  } },
  'iwa.hachiro.apres': { who: 'hachiro', start: [{ if: fini, to: 'fini' }, 'a'], nodes: {
    a: {
      say: [
        ['hachiro', 'Au rempart, tu as crié un ordre et j’ai obéi avant de râler. J’ai râlé ensuite. Je tiens à ce que ce soit noté.', { if: medaille('armure', 3), mood: 'joie' }],
        ['hachiro', 'Au rempart, tu m’as posté devant un mur plein. Je l’ai défendu une heure. Il n’a pas bougé.', { if: imparfait('armure'), mood: 'épuisé' }],
        ['hachiro', 'Des gens montent ici pour regarder la fissure. Je leur dis de circuler. Ils circulent en la regardant.'],
        ['hachiro', 'J’en ai un qui apporte sa chaise. Je l’ai verbalisé pour la chaise.', { mood: 'doute' }],
        ['hero', 'Et vous, vous la regardez ?'],
        ['hachiro', 'En service ? Jamais. Je lui tourne le dos. Je la sens qui me regarde, elle.', { mood: 'peur', shot: 'close' }],
      ],
    },
    fini: {
      say: [
        ['hachiro', 'Le lit vacant, on sait à qui il était. Il faisait des heures à la mine pour se payer un manteau. Il m’avait demandé le mien. J’avais froid.', { mood: 'peine', shot: 'close' }],
        ['hachiro', 'La sergente dort contre son sifflet. Je ne l’ai pas nommée pour ça. Un peu, si.', { if: { all: [{ flag: 'iwa.sifflet' }, { flag: 'iwa.biquette' }] }, mood: 'peine' }],
        ['hero', 'Et la file, devant la guérite ?'],
        ['hachiro', 'Douze volontaires. D’habitude, j’en ai un, et il s’est trompé de porte. Ils demandent tous de quel côté est la frontière.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Vous leur avez montré ?', to: 'cape' },
        { text: 'Mettez-les à la meurtrière.', if: { flag: 'iwa.meurtriere' }, to: 'pain' },
      ],
    },
    cape: {
      say: [
        ['hachiro', 'Je leur ai donné le manuel. Les trois premières semaines, on apprend à plier la cape.'],
        ['hero', 'Trois semaines pour une cape ?'],
        ['hachiro', 'J’ai rajouté un pli.', { mood: 'ruse' }],
        ['hachiro', 'Toi qui sièges, dépêche-toi un peu, là-haut. J’ai bientôt plus de cape.', { if: insigne, mood: 'épuisé' }],
      ],
    },
    pain: { say: [['hachiro', 'Douze hommes sur la boulangerie. Elle va se sentir importante. Bonne idée. Je dirai que c’est la mienne.', { mood: 'ruse' }]] },
  } },

  // L'école. Chisa s'entraîne à voix haute.
  'iwa.chisa.avant': { who: 'chisa', start: [{ if: { done: 'iwa.signes' }, to: 'signes' }, 'a'], nodes: {
    a: {
      say: [
        ['chisa', '« Bonjour, belle matinée. » « Belle matinée, bonjour. » Bonjour matinée.', { mood: 'peur' }],
        ['hero', 'Bonjour.'],
        ['chisa', 'Toi, derrière le pilier. Repose ce lézard. Il a une famille.', { mood: 'colère' }],
        ['hero', 'Je n’ai pas de lézard.'],
        ['chisa', 'Pas vous ! Vous, vous pouvez en avoir un ! Autant que vous voulez !', { mood: 'peur' }],
      ],
    },
    signes: {
      say: [
        ['chisa', 'Hier, je lui ai demandé le sel. Avec les bons signes. Il m’a passé la soupe. Il me regardait, au lieu de regarder mes mains.', { if: est('signes.dit', 'franc'), mood: 'joie' }],
        ['chisa', 'Vous m’aviez dit : « il comprendra ce que vous voulez dire ». J’ai vérifié dans le manuel, après. C’est une chèvre. Elle brûle.', { if: est('signes.dit', 'flou'), mood: 'colère' }],
        ['hero', 'Et il a compris ?', { if: est('signes.dit', 'flou') }],
        ['chisa', 'Il m’a donné une pomme. J’ai failli la noter.', { mood: 'peur' }],
        ['hero', 'Elle aurait eu combien ?'],
        ['chisa', 'Je ne l’ai pas mangée. Elle est dans mon bureau. Ne le dites pas. Même avec les mains.', { mood: 'joie', shot: 'close' }],
      ],
    },
  } },
  'iwa.chisa.apres': { who: 'chisa', start: 'a', nodes: {
    a: {
      say: [
        ['chisa', 'À onze heures quarante, toute la classe s’est levée d’un coup. Ils étaient déjà assis, vous comprenez. Ils voulaient pouvoir s’asseoir.', { mood: 'peine' }],
        ['chisa', 'L’an dernier, j’ai envoyé un mot à monsieur Dôgo. « Kota raconte en classe des histoires tristes, et il soutient qu’elles sont vraies. »', { mood: 'peur' }],
        ['hero', 'Qu’est-ce qu’il a répondu ?'],
        ['chisa', 'Il me l’a rendu signé.', { mood: 'peine', shot: 'close' }],
        ['chisa', 'Le soir, je pose toujours une brioche à la grille. J’en pose deux, maintenant. Dôgo mange la sienne. L’autre, on la laisse.', { if: { done: 'iwa.signes' }, mood: 'calme' }],
      ],
    },
  } },

  // Mokichi meurt depuis six ans.
  'iwa.mokichi.avant': { who: 'mokichi', start: 'a', nodes: {
    a: {
      say: [
        ['mokichi', 'Tu tombes bien, je répète. Mets-toi là, tu fais la foule.', { mood: 'joie' }],
        ['hero', 'La foule de quoi ?'],
        ['mokichi', 'De mon enterrement ! Quatrième rang. C’est celui des gens de passage.', { if: novice, mood: 'joie' }],
        ['mokichi', 'De mon enterrement ! Avec ton galon, tu porteras le coin gauche du cercueil. C’est celui qu’on voit de la rue.', { if: galon, mood: 'joie' }],
        ['mokichi', 'De mon enterrement ! Un siège au conseil, ça va au premier rang. Et tu arrives en retard, que tout le monde se retourne.', { if: insigne, mood: 'joie' }],
        ['mokichi', 'Hachiro a refusé le seau par écrit. Puis il est venu vérifier que j’avais reçu l’écrit. Je l’avais dit !', { if: { done: 'iwa.testament' }, mood: 'ruse' }],
      ],
      pick: [
        { text: '[Sangloter]', to: 'sanglot' },
        { text: 'Et si je ris ?', to: 'rire' },
      ],
    },
    sanglot: { say: [['mokichi', 'Un peu sec. On dirait que tu me connaissais de vue. Recommence, et mouche-toi à la fin.', { mood: 'doute' }]] },
    rire: { say: [['mokichi', 'Alors au fond, à côté d’Isuzu. Elle rira aussi. Elle dira qu’elle a perdu une maille.', { mood: 'ruse' }]] },
  } },
  'iwa.mokichi.apres': { who: 'mokichi', start: [{ if: fini, to: 'fini' }, 'a'], nodes: {
    a: {
      say: [
        ['mokichi', 'On ouvre la mine, on n’ouvre pas la mine ! Qu’ils se décident ! J’ai un enterrement à caser, moi.', { if: { not: 'iwa.choix' }, mood: 'colère' }],
        ['mokichi', 'Et voilà ! Toute la ville est prise jusqu’au printemps ! Et mon enterrement, je le mets où ?', { if: { flag: 'iwa.choix' }, mood: 'colère' }],
        ['hero', 'Vous avez bonne mine, pourtant.'],
        ['mokichi', 'C’est d’un goût.', { mood: 'colère' }],
        ['mokichi', 'Refais-la-moi.', { mood: 'joie' }],
      ],
    },
    fini: {
      say: [
        ['mokichi', 'On m’a dit le nom, pour la chaise. Tu sais ce qui est revenu en premier ? Que je perdais aux cartes.', { mood: 'peine' }],
        ['hero', 'Souvent ?'],
        ['mokichi', 'Tous les soirs ! Je mourais dignement, moi, je me croyais bon joueur !', { mood: 'colère' }],
        ['mokichi', 'Ça tombe mal, j’avais prévu jeudi. Seulement j’ai dix ans à lui raconter, et on n’en est qu’aux soupes.', { mood: 'joie', shot: 'close' }],
        ['mokichi', 'Sur le testament, il y a une faute dans son nom. Je la laisse. Ça le fera râler.', { if: { done: 'iwa.testament' }, mood: 'ruse' }],
      ],
    },
  } },

  // Tetsuma, qui n'avait jamais perdu.
  'iwa.tetsuma.avant': { who: 'tetsuma', start: [{ if: { done: 'iwa.defaite' }, to: 'perdu' }, 'a'], nodes: {
    a: {
      say: [
        ['tetsuma', 'Tu veux lutter ? Non ? Ce n’est pas grave.'],
        ['hero', 'Je regardais le sable.'],
        ['tetsuma', 'D’habitude, c’est là que les gens ont un rendez-vous.', { mood: 'peine' }],
        ['tetsuma', 'Maman dit que je devrais sourire en entrant. J’ai souri. Le premier rang est sorti par le haut.', { mood: 'peur' }],
      ],
    },
    perdu: {
      say: [
        ['tetsuma', 'J’ai encore perdu ce matin ! Contre un monsieur qui cherchait la sortie.', { mood: 'joie' }],
        ['hero', 'Félicitations.'],
        ['tetsuma', 'À la foire, tu m’as tout pris. Les bras, le tambour, les anneaux. Maman voudrait te voir. Mange avant. Enfin, non, surtout pas.', { if: medaille('defaite', 3), mood: 'joie' }],
        ['tetsuma', 'À la foire, tu as frappé à côté du tambour. Le monsieur du tambour va mieux.', { if: medaille('defaite', 1), mood: 'doute' }],
        ['tetsuma', 'Le boulanger vient à six heures, tous les matins. On s’entraîne. On parle surtout de levure.', { mood: 'joie' }],
      ],
    },
  } },
  'iwa.tetsuma.apres': { who: 'tetsuma', start: [{ if: { all: [fini, { flag: 'iwa.defaite.chute' }] }, to: 'tombent' }, { if: fini, to: 'fini' }, 'a'], nodes: {
    // Il leur a appris à tomber : annexe « La première défaite », version tardive.
    tombent: {
      say: [
        ['tetsuma', 'Vingt élèves, vingt bosses. Ce matin, la mère du petit au carnet est venue se plaindre. Il s’entraîne à tomber dans l’escalier.', { mood: 'joie' }],
        ['hero', 'Et le carnet ?'],
        ['tetsuma', 'Il dessine des hirondelles dedans. Elles sont ratées. J’ai demandé s’il m’en ferait une.', { mood: 'peine', shot: 'close' }],
        ['tetsuma', 'La grenouille de la mare a eu des petits. J’ai agrandi.', { if: est('testament.mare', 'grenouille'), mood: 'joie' }],
        ['tetsuma', 'Dans la mare, il y a une cane. Une vraie. Elle est venue toute seule. Mokichi dit que c’est l’orthographe.', { if: est('testament.mare', 'grande'), mood: 'joie' }],
      ],
    },
    a: {
      say: [
        ['tetsuma', 'Personne ne lutte, aujourd’hui. Les gens entrent, ils s’assoient dans les gradins, ils regardent le sable.', { mood: 'peine' }],
        ['hero', 'Et vous ?'],
        ['tetsuma', 'J’ai apporté des coussins. Je ne savais pas quoi apporter d’autre.'],
      ],
    },
    fini: {
      say: [
        ['tetsuma', 'J’ai vingt élèves. D’un coup. Il y en a un, il a douze ans. Il écrit tout dans un carnet.', { mood: 'peur' }],
        ['hero', 'Il écrit quoi ?'],
        ['tetsuma', 'Où ça fait mal. J’ai dit : partout. Il a souligné.', { mood: 'peur', shot: 'close' }],
        ['tetsuma', 'Heureusement, il y a la mare. La grenouille a eu des petits. J’ai agrandi.', { if: est('testament.mare', 'grenouille'), mood: 'joie' }],
        ['tetsuma', 'Heureusement, il y a la mare. Une cane s’y est installée. Une vraie. Mokichi dit que c’est l’orthographe.', { if: est('testament.mare', 'grande'), mood: 'joie' }],
      ],
      pick: [
        { text: 'Ils en veulent à qui ?', to: 'signature' },
        { text: 'Dites-leur que c’est fermé.', to: 'ferme' },
      ],
    },
    signature: {
      say: [
        ['tetsuma', 'À quatre signatures. La cinquième, c’est Isuzu. Ils n’en parlent pas, parce qu’elle arbitre.', { mood: 'doute' }],
        ['tetsuma', 'C’est petit, une signature. Je ne connais aucune prise pour ça.', { mood: 'peine' }],
      ],
    },
    ferme: {
      say: [
        ['tetsuma', 'C’est une arène. Il n’y a pas de porte.'],
        ['tetsuma', 'Je me suis mis debout dans l’entrée. Ça ferme bien, finalement.', { mood: 'joie' }],
      ],
    },
  } },

  // Kinu vend tout. Presque.
  'iwa.kinu.avant': { who: 'kinu', start: 'a', nodes: {
    a: {
      say: [
        ['kinu', 'Tout est à vendre. Sauf la théière. Et le miroir. Et ça. Non, ça, tu peux. Non.', { mood: 'doute' }],
        ['hero', 'Combien, la théière ?'],
        ['kinu', 'Douze. Quinze. Repose-la.', { mood: 'peur' }],
        ['kinu', 'Je l’ai déjà vendue quatre fois. Je rattrape les gens au tournant. Je connais tous les raccourcis.', { mood: 'épuisé' }],
        ['kinu', 'Et mon tabouret, il va bien ? Il pince toujours ?', { if: { done: 'iwa.trous' }, mood: 'peine' }],
        ['hero', 'Il pince.', { if: { done: 'iwa.trous' } }],
        ['kinu', 'Oh, le brave.', { if: { done: 'iwa.trous' }, mood: 'joie' }],
        ['kinu', 'Le koto, j’ai dit non. La théière, j’ai dit douze. Un non par semaine, c’est mon rythme.', { if: { done: 'iwa.koto' }, mood: 'épuisé' }],
      ],
    },
  } },
  'iwa.kinu.apres': { who: 'kinu', start: [{ if: fini, to: 'fini' }, 'a'], nodes: {
    a: {
      say: [
        ['kinu', 'J’ai vendu la théière.'],
        ['hero', 'Vous n’avez pas couru ?'],
        ['kinu', 'J’étais assise. Je me suis dit : si on peut oublier des gens, alors une théière.', { mood: 'épuisé' }],
        ['kinu', 'Il est parti par où, d’après toi ?', { mood: 'peur' }],
      ],
    },
    fini: {
      say: [
        ['kinu', 'Le premier hiver, toute la rue a vidé ses armoires. Des pipes, des rasoirs, on ne savait plus d’où ça venait. J’ai tout acheté. Au poids.', { mood: 'peine' }],
        ['hero', 'Et maintenant, ils reviennent.'],
        ['kinu', 'Un monsieur a reconnu une ceinture. J’ai dit : essayez. C’était celle de son frère. Il est parti avec, en la tenant à deux mains.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Et vous les rendez au poids ?', to: 'poids' },
        { text: 'Les bottes à crochets, c’est combien ?', to: 'bottes' },
      ],
    },
    poids: { say: [['kinu', 'Bien sûr. Je mets le doigt sur la balance. De leur côté.', { mood: 'ruse' }]] },
    bottes: {
      say: [
        ['kinu', 'Elles ne sont pas à vendre.'],
        ['kinu', 'Tu as entendu ? Du premier coup !', { if: { not: { done: 'iwa.koto' } }, mood: 'joie' }],
        ['kinu', 'Et de deux ! On dirait que ça s’attrape.', { if: { done: 'iwa.koto' }, mood: 'joie' }],
      ],
    },
  } },

  // Yone et le feu.
  'iwa.yone.avant': { who: 'yone', start: 'a', nodes: {
    a: {
      say: [
        ['yone', 'Tiens-moi ça.'],
        ['hero', 'C’est chaud !'],
        ['yone', 'C’est une forge.'],
        ['yone', 'Il crache depuis ce matin. Il voudrait du hêtre. Il aura du chêne, comme tout le monde.', { mood: 'colère' }],
        ['hero', 'Vous parlez du feu ?'],
        ['yone', 'Je parle au feu. De toi, il dit rien de mal.', { mood: 'ruse' }],
        ['yone', 'T’as lu mes étiquettes. La dernière clé, je l’astique le dimanche. Demande pas.', { if: { flag: 'iwa.etiquettes' }, mood: 'doute' }],
        ['yone', 'Mes capucines ont descendu toute la rue, cette nuit. J’avais mis le frein. Elles sont au marché. Je les ai arrosées là-bas.', { if: est('wagon.sort', 'garde'), mood: 'joie' }],
        ['yone', 'Ton wagon sonne à la porte. Les gens qui venaient juste se chauffer achètent un clou, maintenant. Par politesse.', { if: est('wagon.sort', 'fonte'), mood: 'joie' }],
      ],
    },
  } },
  'iwa.yone.apres': { who: 'yone', start: [{ if: fini, to: 'fini' }, 'a'], nodes: {
    a: {
      say: [
        ['yone', 'Elle était dans ma cheminée.', { mood: 'colère' }],
        ['hero', 'Vous ne saviez pas.'],
        ['yone', 'Je ramone deux fois par an. Regarde mon cahier.'],
        ['hero', '« Celle du fond, plus tard. » « Celle du fond, plus tard. » Il y en a vingt.'],
        ['yone', 'J’ai pas demandé pourquoi. Vingt fois.', { mood: 'peine', shot: 'close' }],
      ],
    },
    fini: {
      say: [
        ['yone', 'Tetsuma est venu acheter un clou. Il s’est couché sous mes capucines. Le plus court des deux, c’était lui.', { if: est('wagon.sort', 'garde'), mood: 'peine' }],
        ['yone', 'Tetsuma est venu acheter un clou. Il a vu les deux miens, sur le mur. Il m’a dit : « Le petit, c’est moi. » Il touche le plafond, maintenant.', { if: est('wagon.sort', 'fonte'), mood: 'peine' }],
        ['yone', 'Et là, quarante fers de lance, pour demain. Troisième commande de la matinée.', { mood: 'colère' }],
        ['hero', 'Et les casseroles ?'],
        ['yone', 'Zéro. J’ai dit que j’avais plus de fer.'],
        ['hero', 'Il y en a un tas derrière vous.'],
      ],
      pick: [
        { text: '[Tirer la bâche sur le tas de fer]', to: 'bache' },
        { text: 'Faites-les, et ratez-les.', to: 'rater' },
      ],
    },
    bache: { say: [['yone', 'Merci. Il mentait mal.', { mood: 'ruse' }]], to: 'crochets' },
    rater: { say: [['yone', 'Je les ai faits. Droits. Je sais pas faire autrement. Demain, je dirai non. Peut-être.', { mood: 'épuisé' }]], to: 'crochets' },
    crochets: {
      say: [
        ['yone', 'Regarde plutôt mes crochets. Trente-huit vestes. Dix sont neuves. Les gens avaient rien gardé, alors ils ont cousu.', { mood: 'peine' }],
        ['hero', 'C’est la fumée ?'],
        ['yone', 'Non.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },

  // La maison qui penche.
  'iwa.wataru.avant': { who: 'wataru', start: 'a', nodes: {
    a: {
      say: [
        ['wataru', 'Bienvenue ! Vue plongeante depuis toutes les pièces !', { mood: 'joie' }],
        ['hero', 'Elle penche.'],
        ['wataru', 'Elle se penche. Vers vous. C’est une maison attentionnée.', { mood: 'ruse' }],
        ['wataru', 'Depuis votre enquête, elle a une date de chute certifiée par un cartographe. J’ai dû acheter une corde pour la file d’attente.', { if: medaille('bille', 3), mood: 'joie' }],
        ['wataru', 'Votre enquête est à la visite, elle aussi. « Ici, on soupçonna le buffet. » Les gens adorent. Le buffet, moins.', { if: medaille('bille', 1), mood: 'ruse' }],
      ],
      pick: [
        { text: 'Vous dormez où, là-dedans ?', to: 'dormir' },
        { text: '[Regarder sous les meubles]', to: 'meubles' },
      ],
    },
    dormir: { say: [['wataru', 'Je m’endors au milieu, et j’arrive contre le mur vers deux heures. Un lit et un moyen de transport. C’est dans la brochure.', { mood: 'joie' }]] },
    meubles: { say: [['wataru', 'Zéro poussière ! Tout roule chez le voisin. Il est très propre, le voisin, mais il n’a pas de chance.', { mood: 'joie' }]] },
  } },
  'iwa.wataru.apres': { who: 'wataru', start: [{ if: { all: [fini, ouvert] }, to: 'ouvert' }, { if: { all: [fini, grave] }, to: 'grave' }, 'a'], nodes: {
    a: {
      say: [
        ['wataru', '« Dernière chance de visiter. » J’écris ça depuis des années.', { mood: 'joie' }],
        ['hero', 'Et là, c’est vrai.'],
        ['wataru', 'C’est un argument de vente. Ce n’est pas fait pour être vrai.', { mood: 'peur', shot: 'close' }],
      ],
    },
    ouvert: {
      say: [
        ['wataru', 'Regardez-moi ce terrain ! Dégagé ! Ensoleillé ! Un creux très franc !', { mood: 'joie' }],
        ['wataru', 'Elle a penché une dernière fois. J’ai applaudi. Il n’y avait que moi, alors j’ai applaudi plus fort.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Vous dormez où, maintenant ?'],
        ['wataru', 'Chez le voisin. À plat. C’est affreux. Je me réveille à l’endroit où je me suis couché.', { mood: 'épuisé', if: { not: 'iwa.bille.remise' } }],
        ['wataru', 'Dans une remise. Quatre degrés et demi. Je me couche à gauche, je me réveille à droite. Je voyage !', { mood: 'joie', if: { flag: 'iwa.bille.remise' } }],
      ],
    },
    grave: {
      say: [
        ['wataru', 'Étayée ! Du chêne ! La bille reste au milieu du salon. Les visiteurs sont très déçus.', { mood: 'épuisé', if: { not: 'iwa.bille.valise' } }],
        ['wataru', 'Étayée ! Du chêne ! J’ai défait ma valise. Dedans, il y avait une autre valise. J’étais très prudent.', { mood: 'joie', if: { flag: 'iwa.bille.valise' } }],
        ['hero', 'Ils viennent quand même ?'],
        ['wataru', 'Je leur dis qui est dessous. Ils enlèvent leurs chaussures. Ce n’était pas dans la brochure, le coup des chaussures.', { mood: 'peine' }],
        ['wataru', 'Je ne fais plus payer. Ne le répétez pas, j’ai une réputation.', { mood: 'peur', shot: 'close' }],
      ],
    },
  } },

  // Teppei et ses articles.
  'iwa.teppei.avant': { who: 'teppei', start: 'a', nodes: {
    a: {
      say: [
        ['teppei', 'Article 212 : tout visiteur déclare le contenu de ses poches.', { if: novice }],
        ['hero', 'Hier, c’était l’article 140.', { if: novice }],
        ['teppei', 'Il a été promu.', { if: novice, mood: 'peur' }],
        ['teppei', 'Un chef d’équipe. Il y a un article pour ça. Je l’écris cette nuit. Je veux dire, je le relis.', { if: galon, mood: 'peur' }],
        ['teppei', 'Vous siégez ? Donc vous votez ? J’ai quatorze articles tout prêts. Si vous aviez un petit vote de libre. Même usagé.', { if: insigne, mood: 'joie' }],
        ['hero', 'À la porte du désert, une fille en a écrit plus de trente.', { if: { done: 'suna.arrivee' } }],
        ['teppei', 'Plus de trente ! Et dans l’ordre ?', { if: { done: 'suna.arrivee' }, mood: 'peur' }],
        ['hero', 'Dans l’ordre.', { if: { done: 'suna.arrivee' } }],
        ['teppei', 'Il paraît que c’est plus commode.', { if: { done: 'suna.arrivee' }, mood: 'doute' }],
        ['hero', 'Et ce mariage, avec l’œil noir ?', { if: { done: 'iwa.carte' } }],
        ['teppei', 'Très réussi. J’ai dit que je m’étais cogné dans une force majeure. Trois personnes ont demandé à la rencontrer.', { if: { done: 'iwa.carte' }, mood: 'joie' }],
        ['teppei', 'J’ai reçu l’ordre d’accompagner monsieur Dôgo à la route du haut. Je l’ai perdu. L’ordre. Je le retrouve le soir, et le matin, je le reperds.', { if: { done: 'iwa.audience' }, mood: 'ruse' }],
      ],
    },
  } },
  'iwa.teppei.apres': { who: 'teppei', start: 'a', nodes: {
    a: {
      say: [
        ['teppei', 'J’ai lu le règlement. Le vrai. En entier. Il a neuf articles.', { mood: 'peur' }],
        ['hero', 'Et vous en appliquiez combien ?'],
        ['teppei', 'Quatre cent douze.', { mood: 'épuisé' }],
        ['teppei', 'Le neuvième dit : « À onze heures quarante, on s’assoit. » Pas de motif. En dessous, on a laissé une demi-page blanche.', { mood: 'doute' }],
        ['teppei', 'Monsieur Dôgo m’a dicté la suite. La demi-page n’a pas suffi. J’ai cousu une feuille.', { if: fini, mood: 'peine', shot: 'close' }],
        ['teppei', 'Et si on vous propose un dixième article, au conseil, ne votez pas. C’est de moi.', { if: insigne, mood: 'ruse' }],
      ],
    },
  } },

  // Rinô, à l'auberge.
  'iwa.rino.avant': { who: 'rino-iwa', start: [{ if: { done: 'iwa.dogo' }, to: 'sol' }, 'a'], nodes: {
    a: {
      say: [
        ['rino', 'Regarde leurs chaussures.'],
        ['hero', 'Bonjour, Rinô.'],
        ['rino', 'Bonjour. Toutes usées à gauche. Toute la rue. J’ai trouvé un seul homme qui marchait droit. Il venait d’arriver.', { mood: 'doute' }],
        ['rino', 'Le soigneur d’ici voit douze chevilles par jour. Il m’a dit que c’était l’humidité.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Et les tiennes, de chaussures ?', to: 'pieds' },
        { text: 'Tu te reposes, des fois ?', to: 'repos' },
      ],
    },
    pieds: { say: [['rino', 'Je n’ai pas regardé. Regarde, toi. Non. Ne me dis pas.', { mood: 'peur' }]] },
    repos: { say: [['rino', 'Je suis assise. J’ai regardé des pieds sans me lever. C’étaient mes vacances.', { mood: 'ruse' }]] },
    sol: {
      say: [
        ['rino', 'J’ai dormi par terre, une oreille sur la planche. Trois, rien, trois.', { mood: 'doute' }],
        ['hero', 'Rinô.'],
        ['rino', 'Ne me dis pas que c’est quelqu’un. Ne me dis pas que ce n’est personne. Passe-moi le sel.', { mood: 'peur', shot: 'close' }],
        ['rino', 'Et Mitsu m’a vendu deux cailloux contre le mal de pieds. Un par botte. Ça marche. J’ai mal au dos.', { mood: 'joie' }],
      ],
    },
  } },
  'iwa.rino.audience': { who: 'rino-iwa', start: [{ if: { done: 'iwa.douce' }, to: 'rendu' }, 'a'], nodes: {
    a: {
      say: [
        ['rino', 'J’ai plié huit couvertures.'],
        ['hero', 'Pour quoi faire ?'],
        ['rino', 'Pour rien. L’aubergiste n’en avait que huit.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Ça fait dix ans, Rinô.', to: 'dates' },
        { text: '[Poser la tienne sur la pile]', to: 'neuf' },
      ],
    },
    dates: { say: [['rino', 'Moi, je m’occupe des couvertures. Les dates, tu les gardes.', { mood: 'colère' }]] },
    neuf: { say: [['rino', 'Elle est trouée.'], ['rino', 'Neuf.', { mood: 'peine', shot: 'close' }]] },
    rendu: {
      say: [
        ['rino', 'J’ai rendu les couvertures. L’aubergiste n’a rien demandé. Elle a mis de l’eau à chauffer.', { mood: 'peine' }],
        ['hero', 'Tu t’en doutais.'],
        ['rino', 'Je les avais pliées en deux. En quatre, ça met plus de temps à s’ouvrir. Donc non, je ne m’en doutais pas.', { mood: 'colère', shot: 'close' }],
        ['rino', 'Montre tes mains. Tu as la moitié de la mine sous les ongles.', { mood: 'épuisé' }],
      ],
    },
  } },
  'iwa.rino.apres': { who: 'rino-iwa', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Ils vont te demander ton avis, à toi. Isuzu te cherche des yeux depuis ce matin. Mange d’abord.', { if: { not: 'iwa.choix' }, mood: 'doute' }],
        ['rino', 'Trente-huit. Dôgo disait le nom, et moi je nettoyais les ongles. À la fin, il disait le nom et il me passait l’eau.', { if: ouvert, mood: 'épuisé', shot: 'close' }],
        ['rino', 'Cinq familles sont venues me voir pour un mal de tête. J’ai donné de la menthe. Elles sont restées jusqu’au soir.', { if: grave, mood: 'peine' }],
        ['hero', 'Et toi, ça va ?'],
        ['rino', 'J’ai écrit à la maison. Trois mots. « Garde l’assiette. » Ma mère va croire que j’ai de la fièvre.', { mood: 'doute' }],
        ['rino', 'J’ai fait refaire tes semelles. À plat. Le cordonnier d’ici m’a demandé deux fois si j’étais sûre.', { mood: 'joie' }],
        ['rino', 'Et les miennes. Le talon droit. Note la date.', { if: est('pas', 'aiguille'), mood: 'ruse' }],
      ],
    },
  } },
}
