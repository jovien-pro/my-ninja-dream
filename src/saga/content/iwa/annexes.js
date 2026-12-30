// Les huit annexes de la ville de pierre. Presque tout le monde y perd quelque
// chose de ridicule, et tombe sur quelqu'un qui manque.
// `avant`, `apres` : la cloche sonne encore, ou elle s'est tue. Ça suffit pour savoir les faits.
// `vide`, `rendu` : pour se rappeler quelqu'un, il faut qu'on ait dit les noms (iwa.montagne).
import { L } from './lieux.js'
import { porter } from './oubli.js'

const avant = { not: 'cloche.iwa' }
const apres = { flag: 'cloche.iwa' }
const rendu = { done: 'iwa.montagne' }
const vide = { not: rendu }
// Après le grand choix, plusieurs annexes se racontent autrement. `ouvert` : la mine est ouverte, la pompe
// s'est tue, plus rien ne tremble et le Quartier Neuf est parti. `grave` : il est étayé, il ne penche plus.
const ouvert = { is: ['iwa.choix', 'ouvrir'] }
const grave = { is: ['iwa.choix', 'graver'] }
const debout = { not: ouvert }
const penche = { not: { any: [ouvert, grave] } }
// Les trente-huit sont remontés et tout le monde le sait : plus rien ne tape sous la ville.
const remontes = { all: [ouvert, rendu] }
const pasRemontes = { not: remontes }
// L'histoire principale est finie dans le jeu entier : l'homme aux gants n'achète plus rien.
const libre = { flag: 'coeur.fin' }
// Après la fin « porter », plus personne ne connaît le héros : aucune annexe ne s'ouvre, et la scène d'oubli.js passe devant.
const offerte = (quete) => ({ all: [{ done: 'iwa.' + quete }, { not: porter }] })
// Entre le grand choix et la fin de la dernière quête, la rue a autre chose à faire.
const offerteHorsChoix = (quete) => ({ all: [{ done: 'iwa.' + quete }, { any: [{ not: 'iwa.choix' }, rendu] }, { not: porter }] })

export const talks = {
  // 1. Payé d'avance ---------------------------------------------------------
  'iwa.gamelles.sayo': { who: 'sayo', start: [{ if: rendu, to: 'tard' }, 'a'], nodes: {
    // Les noms sont dits : elle sait enfin pour qui elle cuit, et la commande est revenue quand même.
    tard: {
      say: [
        ['hero', 'Trente-huit gamelles. Vous savez pour qui, maintenant.'],
        ['sayo', 'Oui. Et la commande est revenue quand même. Payée, comme tous les ans. « Garnies. Chaudes. »', { mood: 'peine' }],
        ['hero', 'Personne ne l’a arrêtée ?'],
        ['sayo', 'On m’a donné un papier. Je n’ai qu’à signer sous « annulé ». J’ai pris la plume, et puis j’ai fait une fournée.', { mood: 'épuisé' }],
        ['sayo', 'Les vieilles, les familles les ont prises. Vides. Elles m’ont dit merci. Celles-ci, personne n’ose.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Ils ne viendront pas les manger.', to: 'mangent' },
        { text: 'Remplissez-les.', to: 'remplir' },
        { text: 'Pas aujourd’hui. C’est trop frais.', to: 'frais' },
      ],
    },
    mangent: { say: [['sayo', 'Je sais. Il m’en faut d’autres. Qui mâchent.', { mood: 'colère' }]], to: 'fin-tard' },
    frais: { say: [['sayo', 'C’est ce que je dis de mes pots. Reviens quand ça aura séché.', { mood: 'peine' }]] },
    'fin-tard': {
      say: [['sayo', 'Je ne livre plus du vide. Cette année, je livre ce qui est écrit. Trouve-moi qui a faim. Et passe au hangar, voir s’il en reste. Moi, je n’y vais plus.', { mood: 'peur' }]],
      do: { start: 'iwa.gamelles' },
    },
    a: {
      say: [
        ['hero', 'Trente-huit gamelles.'],
        ['sayo', 'Trente-neuf. J’en fais toujours une de trop. Ne t’appuie pas, c’est frais.', { mood: 'épuisé' }],
        ['hero', 'Vous attendez du monde ?'],
        ['sayo', 'Personne. La même commande, tous les ans, payée d’avance. On ne vient jamais les chercher.'],
        ['hero', 'Jetez-les.'],
        ['sayo', 'C’est payé. J’ai loué un hangar. Il me coûte plus cher que les gamelles.', { mood: 'épuisé' }],
        ['sayo', 'Et je suis une voleuse. Tiens, lis.', { mood: 'peine', shot: 'close' }],
        ['hero', '« Trente-huit gamelles, garnies. Chaudes. »'],
        ['sayo', 'Garnies. Tous les ans, j’encaisse du plein et je livre du vide.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Personne ne s’est plaint.', to: 'plaint' },
        { text: 'Remplissez-les, cette fois.', to: 'remplir' },
        { text: 'Votre client peut attendre encore un peu.', to: 'non' },
      ],
    },
    plaint: { say: [['sayo', 'C’est bien ce qui m’embête. Un client qui ne râle pas, c’est qu’il n’a pas ouvert.', { mood: 'doute' }]], to: 'fin' },
    remplir: { say: [['sayo', 'Je cuis trois jours et deux nuits, moi. Il paraît que pour du riz, c’est trop.', { mood: 'doute' }]], to: 'quand' },
    quand: { if: vide, else: 'fin-tard', to: 'fin' },
    non: { say: [['sayo', 'Il fait ça très bien. C’est même tout ce qu’il fait.', { mood: 'épuisé' }]] },
    fin: {
      say: [['sayo', 'Cette année, je livre ce qui est écrit. Trouve-moi qui a faim. Le hangar est ouvert. Si tu retournes les vieilles, ne me raconte pas.', { mood: 'peur' }]],
      do: { start: 'iwa.gamelles' },
    },
  } },
  'iwa.gamelles.caisse': { who: 'isuzu', start: 'a', nodes: {
    a: {
      say: [
        ['isuzu', 'Au fait.', { if: vide }],
        ['isuzu', 'Au f… Non. Prenez votre temps. Je m’entraîne.', { mood: 'peur', if: rendu }],
        ['hero', 'Bonjour. Je viens pour un compte qui…'],
        ['isuzu', 'Le numéro.'],
        ['hero', 'Je n’ai que des gamelles. Trente-huit.'],
        ['isuzu', 'Registre gris. « Caisse de secours. » Ouverte il y a dix ans. Titulaire, néant. Objet : nourrir trente-huit personnes pendant la durée des secours.', { mood: 'doute' }],
      ],
      to: 'page',
    },
    page: {
      if: avant, else: 'dette',
      say: [
        ['hero', 'Quels secours ?'],
        ['isuzu', 'J’ai tourné deux pages ensemble.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Là, à l’instant ?'],
        ['isuzu', 'Chaque année. Je passe de la caisse des routes à celle des veuves. Celle-ci est entre les deux. Je l’apprends en même temps que vous.', { mood: 'peur' }],
      ],
      to: 'croix',
    },
    dette: {
      say: [
        ['isuzu', 'Allez-y, demandez-moi quels secours.', { mood: 'colère' }],
        ['hero', 'Je sais lesquels.'],
        ['isuzu', 'Alors vous savez combien de jours. Dans la marge, il y a dix-neuf bâtons. C’est mon écriture, si on peut dire ça d’un bâton.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'croix',
    },
    croix: {
      say: [
        ['isuzu', 'Pour fermer, il faut une croix. « Secours réussis » ou « secours échoués ». Personne n’a coché. Donc, dans mes papiers, on est en train de sauver quelqu’un.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Alors ne les arrêtez pas.', to: 'ouverte' },
        { text: 'Fermez-la. Il doit bien y avoir une troisième case.', to: 'close' },
      ],
    },
    ouverte: {
      say: [
        ['isuzu', 'Motif du maintien ?'],
        ['hero', 'On n’a pas fini de chercher.', { if: vide }],
        ['hero', 'Il reste des gens qui ont faim.', { if: rendu }],
        ['isuzu', 'C’est mal rédigé. Je signe.', { mood: 'ruse' }],
      ],
      to: 'fin', do: { set: ['iwa.gamelles.caisse', 'ouverte'] },
    },
    close: {
      say: [
        ['isuzu', 'Il n’y en a pas. Passez-moi la règle.'],
        ['isuzu', 'Voilà, il y en a trois. J’ai coché la mienne. Teppei va nous faire de la fièvre.', { mood: 'ruse' }],
      ],
      to: 'fin', do: { set: ['iwa.gamelles.caisse', 'close'] },
    },
    fin: { say: [['isuzu', 'Si vous cherchez des bouches, montez à l’école. Elles sont toutes ouvertes en même temps. Au suivant.']] },
  } },
  'iwa.gamelles.classe': { who: 'chisa', start: 'a', nodes: {
    a: {
      say: [
        ['chisa', '« Bonjour, entrez donc. » Plus souriant. « Entrez donc. »', { mood: 'doute' }],
        ['hero', 'Bonjour.'],
        ['chisa', 'Ah. Vous êtes déjà dedans.', { mood: 'peur' }],
        ['hero', 'Il me faut trente-huit personnes qui aient faim.'],
        ['chisa', 'J’ai vingt-neuf élèves, et ce serait avec… Troisième rang, recrache cette craie !', { mood: 'colère' }],
        ['chisa', 'Avec plaisir. La phrase, c’était « avec plaisir ».', { mood: 'peur' }],
        ['kota', 'Neuf mangeront deux fois. On a voté.', { mood: 'joie' }],
        ['chisa', 'Quand ça ?'],
        ['kota', 'Pendant « entrez donc ». On vote avec le genou, sous la table.'],
      ],
      pick: [
        { text: 'Ils sont difficiles, à table ?', to: 'table' },
        { text: '[Donner un coup de genou sous la table]', to: 'genou' },
      ],
    },
    table: { say: [['chisa', 'Pas du tout. Ils mangent de tout. La craie, les boutons, une fois un devoir.', { mood: 'doute' }]] },
    genou: {
      say: [
        ['kota', 'Huit, alors. Toi aussi, tu manges.', { mood: 'joie' }],
        ['chisa', 'Vous les encouragez. Prenez la tête du rang. C’est une punition.', { mood: 'joie' }],
      ],
    },
  } },
  'iwa.gamelles.sel': { who: 'sayo', start: 'a', nodes: {
    a: {
      say: [
        ['sayo', 'Trente-huit pleines, trente-huit chaudes. Je cherche ce que j’ai raté. Je ne trouve pas.', { mood: 'joie', if: { is: ['epreuve.iwa.gamelles', 3] } }],
        ['sayo', 'Il y a du riz collé au fond du four. Je le cuirai avec les vases. Je dirai que c’est un décor.', { mood: 'épuisé', if: { is: ['epreuve.iwa.gamelles', 1] } }],
        ['kota', 'Ça manque de sel.'],
        ['chisa', 'On dit d’abord merci.', { mood: 'colère' }],
        ['kota', 'Merci. Ça manque de sel.'],
      ],
      to: 'eux',
    },
    eux: {
      if: vide, else: 'su',
      say: [
        ['sayo', 'Eux aussi, ils se plaignaient. Le riz trop cuit, le couvercle qui coince, et le radis, toujours coupé trop gros, le radis…', { mood: 'joie' }],
        ['kota', 'Qui, eux ?', { mood: 'doute', shot: 'wide' }],
        ['sayo', 'Quoi, eux ?', { mood: 'peur', shot: 'close' }],
        ['kota', 'Dans l’histoire de Dôgo aussi, ils râlent sur le repas. Le premier soir.', { if: { done: 'iwa.dogo' } }],
        ['chisa', 'Kota, finis ton riz.', { mood: 'peur', if: { done: 'iwa.dogo' } }],
      ],
      pick: [
        { text: 'Vous aviez le sourire, en le disant.', to: 'sourire' },
        { text: '[Lui passer le sel]', to: 'sel' },
      ],
    },
    sourire: { say: [['sayo', 'Je sens bien. J’ai encore la joue qui tire, et rien pour aller avec.', { mood: 'peine' }]], to: 'fin' },
    sel: { say: [['sayo', 'Une pincée par couvercle, deux pour les grands. C’est ma main qui compte. Moi, je n’ai jamais cuisiné pour personne.', { mood: 'doute' }]], to: 'fin' },
    su: {
      say: [
        ['sayo', 'Eux aussi, ils se plaignaient. Tu ne demandes pas qui ?', { mood: 'joie' }],
        ['hero', 'Non.'],
        ['sayo', 'Trente-huit clients qui ne râlent jamais. On croit que c’est reposant. Continuez, les enfants. Le radis, il est comment, le radis ?', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['sayo', 'La caisse reste ouverte ? Alors l’an prochain : garnies, chaudes, salées. Je l’écris sur le four.', { mood: 'joie', if: { is: ['iwa.gamelles.caisse', 'ouverte'] } }],
        ['sayo', 'La caisse est fermée ? Bon. L’an prochain, c’est moi qui paie. J’ai encaissé neuf ans de vide, j’ai de l’avance.', { mood: 'joie', if: { is: ['iwa.gamelles.caisse', 'close'] } }],
        ['sayo', 'Tiens, celle en trop. J’ai gravé ton nom sous le couvercle. Au cas où.'],
        ['hero', 'Au cas où quoi ?'],
        ['sayo', 'Au cas où tu aurais faim, andouille.', { mood: 'joie', shot: 'close' }],
      ],
      do: { give: 'gamelle-iwa' },
    },
  } },

  // 2. Caporal Biquette ------------------------------------------------------
  'iwa.caporal.hachiro': { who: 'hachiro', start: [{ if: remontes, to: 'case' }, 'a'], nodes: {
    // Les hommes sont remontés. Le poste a retrouvé son caporal, et personne n'a prévenu la chèvre.
    case: {
      say: [
        ['hachiro', 'Halte. Motif de la visite. Je préviens, mon caporal est en fuite avec le registre.', { mood: 'épuisé' }],
        ['hero', 'La chèvre.'],
        ['hachiro', 'Le caporal. Et cette fois, c’est ma faute. Je lui ai lu la case.', { mood: 'doute' }],
        ['hero', 'Quelle case ?'],
        ['hachiro', 'La sienne. Avant elle, il y avait un homme. On m’a rendu son nom, et je l’ai dit tout haut, pour l’essayer. Elle a arrêté de mâcher. Elle est partie.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Elle le connaissait ?', to: 'sucre' },
        { text: 'Vous lui avez dit ça comment ?', to: 'comment' },
        { text: 'Je ne me mêle pas de la hiérarchie.', to: 'non' },
      ],
    },
    sucre: { say: [['hachiro', 'Il me devait neuf livres de sucre. Je me suis toujours demandé où il le mettait. J’ai regardé la chèvre, ce matin. Elle a détourné la tête.', { mood: 'doute' }]], to: 'fin' },
    comment: { say: [['hachiro', 'Comme un rapport. Nom, grade, rentré tel jour. J’ai demandé si elle avait des questions.', { mood: 'peur' }]], to: 'fin' },
    a: {
      say: [
        ['hachiro', 'Halte. Motif de la visite. Je préviens, je n’ai le droit de rien autoriser.', { mood: 'épuisé', if: { not: { rank: 2 } } }],
        ['hachiro', 'Halte. Ah, un galon. Voilà, je suis debout. Je n’ai toujours le droit de rien autoriser.', { mood: 'épuisé', if: { rank: 2 } }],
        ['hero', 'Qui l’a, le droit ?'],
        ['hachiro', 'Mon caporal. En fuite depuis six heures, avec le registre.', { mood: 'colère' }],
        ['hero', 'La chèvre a pris le registre.'],
        ['hachiro', 'Le caporal a pris le registre. Le début est encore sur son bureau. La suite est dedans.'],
        ['hero', 'Qui a nommé une chèvre caporal ?'],
        ['hachiro', 'Il y a dix ans, il manquait un nom dans la case. Le scribe a demandé « et ça, dehors, c’est qui ? ». Un imbécile a répondu « Biquette ».', { mood: 'colère' }],
        ['hero', 'Quel imbécile ?'],
        ['hachiro', 'On cherche encore.', { mood: 'ruse', shot: 'close' }],
      ],
      pick: [
        { text: 'Et personne n’a corrigé ?', to: 'corriger' },
        { text: 'Elle commande bien ?', to: 'commande' },
        { text: 'Je ne me mêle pas de la hiérarchie.', to: 'non' },
      ],
    },
    corriger: { say: [['hachiro', 'Pour casser un caporal, il faut la signature du caporal. Je lui ai présenté le formulaire. Elle l’a mangé. On m’a expliqué que ça valait refus.', { mood: 'colère' }]], to: 'fin' },
    commande: { say: [['hachiro', 'J’ai servi sous quatre caporaux. C’est la seule qui ne m’ait jamais réveillé. Garde ça pour toi, j’ai mis des années à me plaindre correctement.', { mood: 'ruse' }]], to: 'fin' },
    non: { say: [['hachiro', 'C’est ce que je disais, au début. Et puis un matin tu salues, et c’est fichu.', { mood: 'épuisé' }]] },
    fin: {
      say: [
        ['hachiro', 'Teppei inspecte ce soir. Sans caporal, le poste revient au garde le plus ancien.'],
        ['hero', 'C’est qui, le plus ancien ?'],
        ['hachiro', 'Cherche la chèvre.', { mood: 'peur' }],
      ],
      do: { start: 'iwa.caporal' },
    },
  } },
  'iwa.caporal.dalle': { who: 'hachiro', start: [{ if: remontes, to: 'bas' }, 'a'], nodes: {
    bas: {
      say: [
        ['hachiro', 'Caporal, votre poste vous attend.'],
        ['hachiro', 'Elle a cligné. C’est un non.', { mood: 'épuisé' }],
        ['hero', 'Elle regarde quoi ?'],
        ['hachiro', 'En bas. L’entrée de la mine. Depuis ce matin.', { mood: 'doute' }],
        ['hero', 'On la porte ?'],
        ['hachiro', 'Porter un supérieur, c’est huit jours de cachot. Et il mord.'],
        ['hachiro', 'Ça, c’est Teppei. On reconnaît ses bottes, il cire aussi le dessous. Va l’occuper.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Ce serait si grave, vous en caporal ?', to: 'fourrure' },
        { text: 'Je lui dis quoi ?', to: 'quoi' },
      ],
    },
    fourrure: { say: [['hachiro', 'Le dernier est descendu à la mine pour se payer un manteau. J’aime mieux servir quelqu’un qui a déjà sa fourrure. File.', { mood: 'peine', shot: 'close' }]] },
    a: {
      say: [
        ['hachiro', 'Caporal, votre poste vous attend.'],
        ['hachiro', 'Elle a cligné. C’est un non.', { mood: 'épuisé' }],
        ['hero', 'On la porte ?'],
        ['hachiro', 'Porter un supérieur, c’est huit jours de cachot. Et il mord.'],
        ['hero', 'Elle vient souvent, ici ?'],
        ['hachiro', 'Toutes les nuits. Elle fait trente pas, elle se plante là et elle dort debout. J’ai tout noté. C’est toujours la même ligne.', { mood: 'peine' }],
        ['hachiro', 'Ça, c’est Teppei. On reconnaît ses bottes, il cire aussi le dessous. Va l’occuper.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Ce serait si grave, vous en caporal ?', to: 'grave' },
        { text: 'Je lui dis quoi ?', to: 'quoi' },
      ],
    },
    grave: {
      say: [
        ['hachiro', 'Le dernier qui a tenu ce poste…', { mood: 'doute' }],
        ['hero', 'Oui ?'],
        ['hachiro', 'Je ne sais pas. Qu’est-ce que je disais ? File.', { mood: 'peur', shot: 'close', if: vide }],
        ['hachiro', 'Il me devait du sucre. J’ai retrouvé le compte, dans le registre des clés. Je ne réclame rien, hein. File.', { mood: 'peine', shot: 'close', if: rendu }],
      ],
    },
    quoi: { say: [['hachiro', 'Que tout est en ordre. Dis-le vite, et en marchant.', { mood: 'ruse' }]] },
  } },
  'iwa.caporal.inspection': { who: 'teppei', start: 'a', nodes: {
    a: {
      say: [
        ['teppei', 'Article 114 : un poste de caporal contient un caporal. Je vois un lit et un seau.', { mood: 'doute' }],
        ['hero', 'Le caporal est en ronde.'],
        ['teppei', 'Article 31 : le registre se présente entier. Celui-ci s’arrête à la lettre F. Il est humide.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Elle a commencé l’archivage.', to: 'archive' },
        { text: 'Elle a mangé le reste.', to: 'mange' },
      ],
    },
    archive: {
      say: [
        ['teppei', 'Et où sont les archives ?'],
        ['hero', 'À l’intérieur.'],
        ['teppei', 'Au sec ?', { mood: 'doute' }],
        ['hero', 'Pas vraiment.'],
      ],
      to: 'b', do: { set: ['iwa.caporal.rapport', 'archive'] },
    },
    mange: { say: [['teppei', 'Vous avouez ? Tout de suite ? D’habitude les gens inventent, et moi je barre. Je n’ai pas de colonne pour ça.', { mood: 'peur' }]], to: 'b', do: { set: ['iwa.caporal.rapport', 'mange'] } },
    b: {
      say: [
        ['teppei', 'Alors j’annule tout ce que ce caporal a signé depuis dix ans. Les tours de garde. Les permissions. Les nominations aux scellés.', { mood: 'colère' }],
        ['teppei', 'Les nominations aux scellés.', { mood: 'peur', shot: 'close' }],
        ['hero', 'La vôtre, elle est signée comment ?'],
        ['teppei', 'Un cachet. En deux morceaux. Un peu crotté. Je l’ai fait encadrer.', { mood: 'peur' }],
        ['hero', 'Le caporal reçoit, sur le chemin de ronde.'],
        ['teppei', 'J’y vais. Est-ce que j’ai l’air d’un homme nommé par un sabot ? Ne répondez pas.', { mood: 'peur' }],
      ],
    },
  } },
  'iwa.caporal.sergente': { who: 'hachiro', start: [{ if: remontes, to: 'avis' }, 'a'], nodes: {
    // Devant l'entrée de la mine : une notification officielle, à un supérieur.
    avis: {
      say: [
        ['hachiro', 'Elle est devant le trou. Elle n’en bouge pas.', { shot: 'wide' }],
        ['teppei', 'Mes respects, caporal. Vous avez un beau… Elle ne m’écoute pas.', { mood: 'peur' }],
        ['hero', 'Ils sont tous remontés, Hachiro.'],
        ['hachiro', 'Elle, on ne l’a pas prévenue.', { mood: 'peine', shot: 'close' }],
        ['hachiro', 'Les veuves, les cousins, j’ai porté les plis moi-même. J’ai oublié ma hiérarchie.', { mood: 'peine' }],
        ['teppei', 'Il y a un formulaire. Pour les proches.', { mood: 'doute' }],
        ['hachiro', 'Donne. « Caporal Biquette. J’ai le regret de vous informer qu’il est rentré. »', { mood: 'peine' }],
        ['hachiro', 'Il vous donnait son sucre. C’était le mien.', { mood: 'peine' }],
        ['hero', '[Elle mange le formulaire. Jusqu’au tampon.]', { shot: 'wide' }],
        ['teppei', 'Est-ce que ça vaut accusé de réception ?', { mood: 'peur' }],
        ['hachiro', 'Oui. Note l’heure.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Saluer la chèvre]', to: 'salut-avis' },
        { text: 'Ça mérite un galon.', to: 'galon-avis' },
      ],
    },
    'salut-avis': { say: [['hachiro', 'Elle t’a répondu. De l’oreille gauche. Moi, j’ai attendu deux hivers.', { mood: 'colère' }]], to: 'case' },
    'galon-avis': {
      say: [
        ['teppei', 'Pour passer sergent, il faut une action d’éclat.'],
        ['hachiro', 'Elle a tenu le poste de quelqu’un, tous les jours, et elle n’a jamais demandé jusqu’à quand. Trouve-moi plus éclatant.', { mood: 'colère' }],
      ],
      to: 'case',
    },
    case: {
      say: [
        ['hachiro', 'Le caporal, c’est lui. Je l’ai remis dans sa case, à l’encre. Elle, par ordre de moi, qui n’en ai pas le droit, elle est sergente.', { mood: 'joie' }],
        ['teppei', 'J’ai mis le formulaire avec le registre. « Archivé, humide. »', { if: { is: ['iwa.caporal.rapport', 'archive'] } }],
        ['teppei', 'Dans mon rapport, j’ai écrit « elle a mangé la nouvelle ». Je n’ai pas trouvé plus exact.', { mood: 'peine', if: { is: ['iwa.caporal.rapport', 'mange'] } }],
        ['hero', 'Vous n’avez plus de manteau.'],
        ['hachiro', 'Je l’ai mis sur lui. Il me l’avait demandé.', { mood: 'peine', shot: 'close' }],
        ['hachiro', 'Rentre, toi. Cette nuit, je monte la garde avec elle.', { mood: 'épuisé' }],
      ],
      do: { set: 'iwa.biquette' },
    },
    a: {
      say: [
        ['teppei', 'Mes respects, caporal. Vous avez un beau… Vous avez tout très beau.', { mood: 'peur' }],
        ['hachiro', 'Alors, c’est moi ? Dis-le d’un coup.', { mood: 'peur' }],
        ['hero', 'Enlevez vos bottes.'],
        ['hachiro', 'Et alors ? Ça tremble partout.', { mood: 'doute', if: debout }],
        ['hachiro', 'Et alors ? Ça ne tremble plus nulle part.', { mood: 'doute', if: ouvert }],
        ['hero', 'Montez sur sa dalle.'],
        ['hachiro', 'Oh.', { shot: 'close', if: debout }],
        ['hachiro', 'Je dors avec deux oreillers sur la tête. J’en use quatre par hiver. Je croyais que c’étaient mes dents.', { mood: 'peine', if: avant }],
        ['teppei', 'Moi, on m’avait dit que c’était l’ambition.', { mood: 'doute', if: avant }],
        ['hachiro', 'Trois coups, un trou, trois coups. Toutes les nuits, sous mon oreiller. J’en ai usé quatre par hiver. Je disais que c’étaient mes dents.', { mood: 'peine', if: { all: [apres, debout] } }],
        ['teppei', 'Article 12 : en cas de bruit sous le plancher, on descend voir. Je l’ai écrit hier.', { mood: 'peine', if: { all: [apres, debout] } }],
        ['hachiro', 'Elle est creusée.', { shot: 'close', if: ouvert }],
        ['hero', 'Quatre creux. C’était la seule pierre de la ville qui ne tremblait pas.', { if: ouvert }],
        ['hachiro', 'Moi, je dormais avec deux oreillers sur la tête. Elle, elle a cherché. Et j’ai fait un rapport pour abandon de lit.', { mood: 'peine', if: ouvert }],
        ['teppei', 'Mais à présent, tout est calme. Elle pourrait rentrer.', { mood: 'doute', if: ouvert }],
        ['hachiro', 'Article combien, « elle pourrait rentrer » ? C’est son poste.', { mood: 'colère', if: ouvert }],
      ],
      pick: [
        { text: '[Saluer la chèvre]', to: 'salut' },
        { text: 'Ça mérite un galon.', to: 'galon' },
      ],
    },
    salut: { say: [['hachiro', 'Elle t’a répondu. De l’oreille gauche. Moi, j’ai attendu deux hivers.', { mood: 'colère' }]], to: 'fin' },
    galon: {
      say: [
        ['teppei', 'Pour passer sergent, il faut une action d’éclat.'],
        ['hachiro', 'Elle dort. Dans cette ville. Toutes les nuits. Trouve-moi plus éclatant.', { mood: 'colère', if: debout }],
        ['hachiro', 'Dix ans qu’elle tient une dalle que personne ne lui a demandé de tenir. Trouve-moi plus éclatant.', { mood: 'colère', if: ouvert }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['hachiro', 'Caporal Biquette, par ordre de moi, qui n’en ai pas le droit, vous êtes sergente.', { mood: 'joie' }],
        ['teppei', 'J’ai écrit « registre archivé, humide ». Il faudrait qu’elle signe là.', { if: { is: ['iwa.caporal.rapport', 'archive'] } }],
        ['teppei', 'J’ai écrit « elle a mangé le reste ». C’est mon premier rapport où tout est vrai. Il faudrait qu’elle signe là.', { mood: 'joie', if: { is: ['iwa.caporal.rapport', 'mange'] } }],
        ['hachiro', 'Elle mâche lentement. Ça, c’est un oui.', { mood: 'joie' }],
        ['hachiro', 'Ce matin, avant de filer, elle a marché sur ma demande de permission. Trois jours. Je l’avais posée l’année de la nouvelle porte.', { mood: 'doute' }],
        ['hero', 'Vous partez où ?'],
        ['hachiro', 'Ici. Elle me laisse une demi-dalle. J’ai pris la vieille capote du dortoir. Elle est à quelqu’un, je ne sais pas à qui. Alors j’ai demandé tout haut.', { mood: 'peine', shot: 'close', if: vide }],
        ['hachiro', 'Ici. Elle me laisse une demi-dalle. J’ai pris la vieille capote du dortoir. La sienne. Je la lui ai demandée tout haut. C’était mon tour d’avoir froid.', { mood: 'peine', shot: 'close', if: rendu }],
      ],
      do: { set: 'iwa.biquette' },
    },
  } },

  // 3. Votre chèvre est en feu -----------------------------------------------
  'iwa.signes.chisa': { who: 'chisa', start: 'a', nodes: {
    a: {
      say: [
        ['chisa', '[Seule à la fenêtre, elle agite les doigts. Elle se retourne. Les mains filent dans le dos.] Je chassais une guêpe.', { mood: 'peur' }],
        ['hero', 'Elle vous a répondu ?'],
        ['chisa', 'J’apprends à parler avec les mains. C’est pour l’école.', { mood: 'peur' }],
        ['hero', 'Vous avez un élève sourd ?'],
        ['chisa', 'Non. Enfin, pas un élève.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Il taille des pierres, votre pas-élève ?', to: 'pierre' },
        { text: 'Vous n’avez pas à me le dire.', to: 'dire' },
        { text: 'Je porte des lettres, pas des déclarations.', to: 'non' },
      ],
    },
    pierre: {
      say: [
        ['chisa', 'Il y a énormément de gens qui taillent des pierres.'],
        ['hero', 'Sourds ?'],
        ['chisa', 'Moins.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    dire: { say: [['chisa', 'Merci. C’est monsieur Dôgo. Oh, non. J’allais si bien.', { mood: 'peur' }]], to: 'fin' },
    non: { say: [['chisa', '« Je comprends tout à fait, bonne journée. » Celle-là, je n’ai même plus besoin de la répéter.', { mood: 'peine' }]] },
    fin: {
      say: [
        ['chisa', 'Tous les matins, mon tableau est lavé. Jusque dans les coins. Personne ne lave les coins.', { mood: 'joie', shot: 'close' }],
        ['chisa', 'Kinzô passait deux fois devant l’école. J’attendais toujours la deuxième pour lui parler, pour avoir l’air de rien. Cette fois, je n’attends pas.', { mood: 'peine', if: rendu }],
        ['chisa', 'Je veux l’inviter à dîner. Dans sa langue. Mitsu et Kota m’ont appris six phrases. Allez voir leur leçon. Dites-moi si j’ai l’air d’une dame.', { mood: 'peur' }],
      ],
      do: { start: 'iwa.signes' },
    },
  } },
  'iwa.signes.lecon': { who: 'mitsu', start: 'a', nodes: {
    a: {
      say: [
        ['mitsu', 'Leçon de mains, deux ryôs. Avec les compliments, trois.', { mood: 'ruse', if: vide }],
        ['mitsu', 'Leçon de mains, c’est gratuit. Je traduis plus que du vrai, faut bien que je m’entretienne.', { mood: 'ruse', if: rendu }],
        ['hero', 'Montre-moi « voulez-vous dîner avec moi ».'],
        ['mitsu', '[Deux poings sur le front, deux doigts qui pointent. Puis les mains montent en frétillant.] C’est très élégant.', { mood: 'ruse' }],
        ['kota', 'Ça, c’est « chèvre ».'],
        ['mitsu', 'Kota.', { mood: 'colère' }],
        ['kota', 'Et ça, c’est « feu ».'],
        ['hero', 'Elle va lui dire que sa chèvre est en feu.'],
        ['mitsu', 'Ça dépend des régions.', { mood: 'ruse' }],
        ['hero', 'Et ses cinq autres phrases ?'],
        ['kota', 'Dans la deuxième, elle a des genoux en bois.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Pourquoi vous lui faites ça ?', to: 'pourquoi' },
        { text: 'Et quand Dôgo verra ça ?', to: 'quand' },
      ],
    },
    pourquoi: {
      say: [
        ['mitsu', 'Parce que c’est drôle.', { mood: 'ruse' }],
        ['kota', 'Parce que si elle sait lui parler, il n’a plus besoin d’interprète.'],
        ['mitsu', 'T’es viré.', { mood: 'colère', shot: 'close' }],
        ['kota', 'De quoi ?'],
        ['mitsu', 'De l’affaire.', { mood: 'peine' }],
      ],
      do: { set: ['iwa.signes.mitsu', 'place'] },
    },
    quand: {
      say: [
        ['mitsu', 'Il rira. Il rit une fois par an, ça lui fera du bien.', { mood: 'ruse' }],
        ['kota', 'Il rira pas. Il se coiffe, les jours d’école.'],
        ['mitsu', 'Il a pas de peigne.', { mood: 'doute' }],
        ['kota', 'Il en a un. Il est caché sous les pommes.'],
      ],
      do: { set: ['iwa.signes.mitsu', 'peigne'] },
    },
  } },
  'iwa.signes.miroir': { who: 'chisa', start: 'a', nodes: {
    a: {
      say: [
        ['chisa', 'Je l’ai fait trente fois devant l’armoire. Regardez : « voulez-vous dîner avec moi ».', { mood: 'joie' }],
        ['chisa', 'C’est joli, « dîner ». On dirait un feu de camp.', { mood: 'joie' }],
        ['chisa', 'Vous avez fait une tête.', { mood: 'peur' }],
        ['hero', 'Quelle tête ?'],
        ['chisa', 'Celle du troisième rang, le jour de la grenouille dans mon tiroir. Je connais cette tête. Je l’envoie au tableau.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Vos signes sont faux. Celui-là, c’est « chèvre ».', to: 'franc', do: { set: ['iwa.signes.dit', 'franc'] } },
        { text: 'Il comprendra ce que vous voulez dire.', to: 'flou', do: { set: ['iwa.signes.dit', 'flou'] } },
      ],
    },
    franc: {
      say: [
        ['chisa', 'Chèvre.', { mood: 'peine' }],
        ['hero', 'En feu.'],
        ['chisa', 'Et les genoux ?'],
        ['hero', 'En bois.'],
        ['chisa', 'Trois semaines. Je l’ai montré au boulanger. Il a applaudi.', { mood: 'épuisé' }],
        ['chisa', 'Ces deux-là feront des dictées jusqu’à leur mariage. Le leur. Je n’ai pas dit « mariage ».', { mood: 'colère' }],
        ['hero', 'On peut demander les vrais signes à Kota.'],
        ['chisa', 'Pour quand ? J’ai mis trois ans à arriver à ce soir.', { mood: 'peur' }],
      ],
    },
    flou: {
      say: [
        ['chisa', 'Ça, je l’écris en marge quand je n’ai rien compris à une rédaction.', { mood: 'doute' }],
        ['hero', 'Il lit sur les lèvres, sinon.'],
        ['chisa', 'Mes lèvres tremblent. Mes mains, non. Alors ce soir. Allez voir s’il est de bonne humeur. Et s’il ne l’est pas, ne revenez pas.', { mood: 'peur' }],
      ],
    },
  } },
  'iwa.signes.dogo': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'De face. Tu parles à mon évier.'],
        ['hero', 'Chisa veut vous parler. Avec ses deux mains.', { if: vide }],
        ['hero', 'Chisa veut te parler. Avec ses deux mains.', { if: rendu }],
        ['dogo', 'Demain, je ne peux pas. Je livre.'],
        ['hero', 'Ses. Deux. Mains.'],
        ['dogo', 'J’avais lu. Je voulais te le revoir dire. Tu fais une très belle carpe.', { mood: 'ruse' }],
        ['dogo', 'Elle s’entraîne. Je la vois d’ici, par la fenêtre. Hier, elle a dit à l’armoire qu’elle avait les genoux en bois.', { mood: 'joie' }],
        ['hero', 'Et vous ne lui dites rien.', { if: vide }],
        ['hero', 'Et tu ne lui dis rien.', { if: rendu }],
        ['dogo', 'En trois semaines, elle n’a pas bafouillé une fois. Qu’est-ce que tu veux que je corrige ?'],
        ['dogo', 'D’habitude, les gens cherchent Mitsu. Ou alors ils crient.', { mood: 'peine', shot: 'close' }],
        ['dogo', 'D’ici la fin de la semaine, je suis peut-être sur la route avec un sac. Elle le sait, ça ?', { mood: 'doute', if: { all: [{ done: 'iwa.audience' }, avant] } }],
        ['hero', 'Elle repasse une nappe.', { if: { all: [{ done: 'iwa.audience' }, avant] } }],
      ],
      pick: [
        { text: 'Elle est morte de peur.', to: 'peur' },
        { text: 'Elle a remarqué, pour les coins du tableau.', to: 'coins' },
      ],
    },
    peur: { say: [['dogo', 'Ah. Bien. J’avais peur d’être le seul.', { mood: 'joie' }]], to: 'fin' },
    coins: {
      say: [
        ['dogo', 'Elle écrit jusqu’au bord. Il faut bien que quelqu’un…', { mood: 'peur' }],
        ['dogo', 'Elle a remarqué ?', { mood: 'joie', shot: 'close' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['dogo', 'J’ai de la poussière où ?'],
        ['hero', 'Partout.'],
        ['dogo', 'Il me faut une heure. Dis-lui de se perdre un peu en chemin.', { mood: 'peur' }],
      ],
    },
  } },
  'iwa.signes.soir': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'Bonsoir.', { mood: 'peur' }],
        ['mitsu', 'Tu cries.', { mood: 'épuisé' }],
        ['mitsu', 'Je traduis ? Ce soir, c’est gratuit.', { mood: 'ruse', if: vide }],
        ['mitsu', 'Je traduis ? Tout, ou gentiment ?', { mood: 'ruse', if: rendu }],
        ['chisa', 'Non. Merci, Mitsu. Je le fais.', { mood: 'peur' }],
        ['chisa', 'Je sais très bien ce que ça veut dire. Mais c’est la seule phrase que j’aie jamais répétée jusqu’au bout.', { mood: 'peur', if: { is: ['iwa.signes.dit', 'franc'] } }],
        ['chisa', 'Restez derrière moi. Si je tombe, dites que ça fait partie de la phrase.', { mood: 'peur', if: { is: ['iwa.signes.dit', 'flou'] } }],
        ['mitsu', 'Les coudes, maîtresse.', { mood: 'doute' }],
        ['chisa', '[Les poings, les cornes, les flammes. Elle n’en rate pas une. « Votre chèvre est en feu. »]', { mood: 'peine', shot: 'close' }],
        ['kota', 'Elle l’a super bien dit.', { shot: 'wide' }],
        ['dogo', '[Il pose son ciseau. Il s’essuie les mains. Les poings, les cornes, les flammes : « La mienne aussi. »]', { mood: 'joie', shot: 'close' }],
        ['mitsu', 'Il dit…', { mood: 'doute' }],
        ['mitsu', 'Il dit oui.', { mood: 'peine' }],
        ['kota', 'Il a pas dit ça.'],
        ['chisa', 'Il a dit oui ? J’ai été claire, alors.', { mood: 'joie', if: { is: ['iwa.signes.dit', 'flou'] } }],
        ['chisa', 'J’ai compris toute seule, Mitsu. Merci. Dictée demain, huit heures.', { mood: 'joie', if: { is: ['iwa.signes.dit', 'franc'] } }],
      ],
      pick: [
        { text: '[Tirer Mitsu et Kota par la manche]', to: 'partir' },
        { text: 'Il y a combien de bols, sur l’établi ?', to: 'bols' },
      ],
    },
    partir: {
      say: [
        ['mitsu', 'On peut y aller. Ils ont plus besoin de moi.', { mood: 'peine' }],
        ['dogo', 'Mitsu. Où tu vas ?'],
      ],
      to: 'fin',
    },
    bols: {
      say: [
        ['kota', 'Cinq. Il les a lavés deux fois.', { mood: 'joie' }],
        ['mitsu', 'Ils ont pas besoin d’interprète pour manger de la soupe.', { mood: 'peine' }],
        ['dogo', 'Je t’ai vue, là. Tourne-toi.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['dogo', 'J’ai peur de cette femme et je vais avoir la bouche pleine. Assieds-toi. Je double ton salaire.', { mood: 'joie', assis: { mitsu: 'sol' } }],
        ['mitsu', 'Il me paie en pommes.', { mood: 'ruse', shot: 'close' }],
        ['kota', 'Alors demande le peigne.', { mood: 'joie', if: { is: ['iwa.signes.mitsu', 'peigne'] } }],
        ['kota', 'Je suis encore viré, moi ?', { if: { is: ['iwa.signes.mitsu', 'place'] } }],
        ['mitsu', 'On verra au dessert.', { mood: 'joie', if: { is: ['iwa.signes.mitsu', 'place'] } }],
      ],
      do: { bond: ['dogo', 1] },
    },
  } },

  // 4. Mourir sérieusement ---------------------------------------------------
  'iwa.testament.mokichi': { who: 'mokichi', start: 'a', nodes: {
    a: {
      say: [
        ['mokichi', 'Entre. Essuie tes pieds, c’est presque une chambre mortuaire.', { mood: 'joie' }],
        ['hero', 'Vous êtes malade ?'],
        ['mokichi', 'Je meurs. Ne dis pas « encore ? », tout le monde me la fait.'],
        ['hero', 'Je peux m’asseoir ?'],
        ['mokichi', 'Pas en face. Prends le seau.', { mood: 'colère' }],
        ['hero', 'La chaise est libre.'],
        ['mokichi', 'Non. Elle est prise. Depuis l’autre jour, je sais même par qui.', { mood: 'peine', if: rendu }],
        ['mokichi', 'Et le seau est très bien. Au travail. « Je lègue ma cane à Tetsuma. » Un n ou deux ?', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Deux, si c’est pour marcher.', to: 'deux' },
        { text: 'Ça dépend. Elle a des plumes ?', to: 'plumes' },
        { text: 'Appelez-moi quand vous serez mort.', to: 'non' },
      ],
    },
    deux: { say: [['mokichi', 'Deux ? Sur sa lettre, mardi, j’en ai mis un seul. Il n’a pas répondu. Il doit être ému.', { mood: 'doute' }]], to: 'fin' },
    plumes: { say: [['mokichi', 'De l’insolence, au chevet d’un mourant ! Reviens tous les jours. Et laisse le n tranquille, la lettre est partie mardi.', { mood: 'joie' }]], to: 'fin' },
    non: { say: [['mokichi', 'C’est ce que disait mon médecin. À son enterrement, j’ai repris du gâteau.', { mood: 'joie' }]] },
    fin: {
      say: [
        ['mokichi', 'Trois legs à porter. D’abord l’urne, chez Sayo. Doucement, elle est pleine.'],
        ['hero', 'Pleine de qui ?'],
        ['mokichi', 'De radis. Je n’allais pas la laisser vide en attendant.', { mood: 'joie' }],
      ],
      do: { start: 'iwa.testament' },
    },
  } },
  'iwa.testament.sayo': { who: 'sayo', start: 'a', nodes: {
    a: {
      say: [
        ['sayo', 'Ne dis rien. C’est l’urne.', { mood: 'épuisé' }],
        ['hero', 'Il vous la lègue.'],
        ['sayo', 'C’est ma sixième. Il me fait graver « mort au printemps », et l’été il me la rend, parce que la date est fausse.'],
        ['hero', 'Celle-ci est pleine de radis.'],
        ['sayo', 'Assez salés ? Je demande. On m’a fait une remarque, l’autre jour.', { mood: 'doute', if: { done: 'iwa.gamelles' } }],
        ['sayo', 'Et elle est réussie, en plus. La seule de l’année. Je rate les bols, je rate les vases, et ses urnes à lui, jamais.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Ratez-en une. Il sera bien embêté.', to: 'rater' },
        { text: 'Il vous la rapporte toujours lui-même ?', to: 'rapporte' },
      ],
    },
    rater: { say: [['sayo', 'La quatrième, je l’ai faite de travers, exprès, avec une bosse. Il a dit que c’était tout à fait lui. Il l’a montrée à la rue entière.', { mood: 'colère' }]], to: 'fin' },
    rapporte: { say: [['sayo', 'Sous le bras, tous les étés. Il dit « encore raté ». Je le regarde traverser la rue avec, sur ses deux jambes, et je lui fais une remise.', { mood: 'joie' }]], to: 'fin' },
    fin: { say: [['sayo', 'Je refuse. Laisse, je vais lui dire moi-même. Il va encore me garder jusqu’à la nuit. Je prends mon châle.', { mood: 'joie' }]] },
  } },
  'iwa.testament.tetsuma': { who: 'tetsuma', start: 'a', nodes: {
    a: {
      say: [
        ['tetsuma', 'Elle est là ? Elle est dans ton sac ? Elle respire ?', { mood: 'joie' }],
        ['hero', 'Qui ?'],
        ['tetsuma', 'La cane ! Il m’a écrit mardi : « Je lègue ma cane à Tetsuma. » J’ai creusé une mare.', { mood: 'joie' }],
        ['hero', 'C’est une canne. En bois. Avec deux n.'],
        ['tetsuma', 'Ah.', { mood: 'peine', shot: 'close' }],
        ['tetsuma', 'J’avais gardé du pain.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Elle est grande, la mare ?', to: 'mare' },
        { text: 'Rebouchez-la, personne ne saura.', to: 'boucher' },
      ],
    },
    mare: { say: [['tetsuma', 'J’en ai jusqu’aux genoux. Toi, il faudrait savoir nager.', { mood: 'peine' }]], to: 'fin', do: { set: ['iwa.testament.mare', 'grande'] } },
    boucher: { say: [['tetsuma', 'Il y a déjà une grenouille. Elle a l’air installée. Je ne peux pas la mettre dehors.', { mood: 'peur' }]], to: 'fin', do: { set: ['iwa.testament.mare', 'grenouille'] } },
    fin: { say: [['tetsuma', 'Et lui, il marche comment, sans ? Je la lui rapporte. Je dirai non, très gentiment. Et je demanderai s’il connaît quelqu’un qui a une cane.', { mood: 'doute' }]] },
  } },
  'iwa.testament.isuzu': { who: 'isuzu', start: 'a', nodes: {
    a: {
      say: [
        ['isuzu', 'Posez. Qu’est-ce qu’il me laisse, cette fois ?', { mood: 'épuisé' }],
        ['hero', '« À Isuzu, je lègue le dernier mot. »'],
        ['isuzu', 'Refusé. On ne lègue pas ce qu’on n’a jamais eu.', { mood: 'ruse' }],
        ['hero', 'Je peux le lui répéter ?'],
        ['isuzu', 'Certainement pas. J’irai en personne. Je veux voir sa tête.'],
        ['hero', 'Et ces chaussettes, sur vos aiguilles ?'],
        ['isuzu', 'Pour l’enterrer avec. Il me les a commandées il y a six ans. Il en use une paire par hiver, à force de ne pas mourir.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: 'Vous savez qu’il se porte très bien.', to: 'bien' },
        { text: 'C’est la laine la plus chaude du panier.', to: 'laine' },
      ],
    },
    bien: { say: [['isuzu', 'Je préside. Je sais aussi ce qu’on ne met pas à l’ordre du jour.', { mood: 'ruse' }]] },
    laine: { say: [['isuzu', 'Le cercueil sera humide. Sortez.', { mood: 'colère' }]] },
  } },
  'iwa.testament.chaise': { who: 'mokichi', start: 'a', nodes: {
    a: {
      say: [
        ['mokichi', 'L’urne, refusée. La canne, refusée. Et Isuzu avait préparé une phrase, je l’ai entendue répéter dans l’escalier. Quelle semaine !', { mood: 'joie' }],
        ['hero', 'Il y a quatorze traits de craie sur votre mur.'],
        ['mokichi', 'Mes crises.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'C’est aussi le nombre de gens qui sont passés.', to: 'passes' },
        { text: '[Prendre la craie et ajouter un trait]', to: 'trait' },
      ],
    },
    passes: { say: [['mokichi', 'Moins fort. L’année où j’allais bien, il en est venu trois. Dont une qui cherchait la mercerie.', { mood: 'peine', shot: 'close' }]], to: 'b' },
    trait: { say: [['mokichi', 'Quinze. Appuie, ça s’efface avec la vapeur de la soupe.', { mood: 'joie', shot: 'close' }]], to: 'b' },
    b: {
      say: [
        ['mokichi', 'L’ennui, c’est que je n’ai plus rien à donner. Jusqu’à l’été, il me faut douze objets. Regarde autour de toi.', { mood: 'doute' }],
        ['hero', 'Le seau.'],
        ['mokichi', 'À Hachiro ! Il refusera par écrit, puis il viendra vérifier que j’ai reçu l’écrit. Deux visites.', { mood: 'joie' }],
        ['mokichi', 'Ma toux, à Teppei. Il cherchera l’article. Je l’ai jusqu’au dégel.', { mood: 'joie' }],
        ['mokichi', 'Et la dernière ligne. « La chaise d’en face, à… »'],
      ],
      to: 'ligne',
    },
    ligne: {
      if: vide, else: 'crayon',
      say: [
        ['hero', 'À qui ?', { shot: 'wide' }],
        ['mokichi', 'Attends. Il est court. Je l’ai sur la langue depuis… Il est tout court.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Laissez un blanc.', to: 'blanc' },
        { text: '[Se lever du seau et épousseter la chaise]', to: 'chiffon' },
      ],
    },
    blanc: { say: [['mokichi', 'Un blanc, c’est une faute. Bon. Je la laisse. On viendra me le reprocher.', { mood: 'peine' }]], to: 'fin' },
    chiffon: {
      say: [
        ['mokichi', 'Pas avec ta manche ! Le chiffon bleu, dans le tiroir du bas.', { mood: 'colère' }],
        ['mokichi', 'Tiens. J’ai un chiffon exprès pour cette chaise.', { mood: 'doute', shot: 'close' }],
      ],
      to: 'fin',
    },
    crayon: {
      say: [
        ['mokichi', 'Sa place, je l’ai mise au crayon. À l’encre, j’aurais l’air de m’en débarrasser.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Et en attendant, qui s’assoit dessus ?'],
        ['mokichi', 'Personne. Mais ton seau, tu peux l’approcher.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    fin: { say: [['mokichi', 'Repasse mardi, je meurs à cinq heures. Et apporte quelque chose, que je le refuse.', { mood: 'joie' }]] },
  } },

  // 5. Perdre proprement -----------------------------------------------------
  'iwa.defaite.tetsuma': { who: 'tetsuma', start: [{ if: rendu, to: 'tard' }, 'a'], nodes: {
    // Les noms ont ramené vingt élèves en colère. Il ne veut plus perdre pour lui, mais pour leur montrer.
    tard: {
      say: [
        ['tetsuma', 'Tu viens pour la leçon ? Il n’y a plus de place. Ils sont vingt.', { mood: 'peur' }],
        ['hero', 'Ils ont l’air appliqués.'],
        ['tetsuma', 'Ils demandent où ça fait mal. Il y en a un, douze ans, il note tout dans un carnet. Pas un ne demande comment on tombe.', { mood: 'peur' }],
        ['hero', 'Montrez-leur.'],
        ['tetsuma', 'Il faudrait que je tombe. Pour de vrai, devant tout le monde.', { mood: 'peine', shot: 'close' }],
        ['tetsuma', 'Trois cent douze victoires. Hier, j’ai essayé de me pousser moi-même. Je me suis résisté.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: 'Tombez exprès. Qui le saura ?', to: 'expres' },
        { text: 'Vous savez ce que ça fait, au moins ?', to: 'sable-tard' },
        { text: 'Cherchez quelqu’un de votre taille.', to: 'non' },
      ],
    },
    'sable-tard': {
      say: [['tetsuma', 'Ça me revient depuis l’autre jour. Petit, je perdais tous les soirs. J’étais très bon. Je voudrais voir si je sais encore.', { mood: 'doute' }]],
      to: 'fin', do: { set: 'iwa.defaite.sable' },
    },
    a: {
      say: [
        ['tetsuma', 'Non, non, ne t’allonge pas. S’il te plaît.', { mood: 'peur' }],
        ['hero', 'Je n’en avais pas l’intention.'],
        ['tetsuma', 'Oh, merci. Les gens se couchent dès que j’arrive. Pour gagner du temps.', { mood: 'joie' }],
        ['tetsuma', 'Trois cent douze victoires. La dernière, c’était contre un monsieur qui a éternué. Il est tombé, on m’a donné une coupe.', { mood: 'épuisé' }],
        ['hero', 'Ça doit faire une belle étagère.'],
        ['tetsuma', 'Ma mère y range ses oignons.'],
        ['tetsuma', 'Je voudrais perdre. Pour de vrai, devant tout le monde. Je n’ose pas demander, on croit que je me moque.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Tombez exprès. Qui le saura ?', to: 'expres' },
        { text: 'Vous savez ce que ça fait, au moins ?', to: 'sable' },
        { text: 'Cherchez quelqu’un de votre taille.', to: 'non' },
      ],
    },
    expres: { say: [['tetsuma', 'Au printemps, je l’ai fait. Ils ont applaudi. Ils ont cru que c’était une prise.', { mood: 'épuisé' }]], to: 'fin' },
    sable: {
      say: [
        ['tetsuma', 'Oui. Le sable est froid, et le ciel arrive d’un seul coup.'],
        ['tetsuma', 'Enfin, je suppose. Je n’ai jamais perdu.', { mood: 'doute', shot: 'close' }],
      ],
      to: 'fin', do: { set: 'iwa.defaite.sable' },
    },
    non: { say: [['tetsuma', 'De ma taille, il y a le mur des loges. J’ai gagné. J’ai payé les briques.', { mood: 'peine' }]] },
    fin: {
      say: [['tetsuma', 'Il faut qu’Isuzu arbitre. Elle va dire non. Demande-le-lui de loin.', { mood: 'peur' }]],
      do: { start: 'iwa.defaite' },
    },
  } },
  'iwa.defaite.isuzu': { who: 'isuzu', start: 'a', nodes: {
    a: {
      say: [
        ['isuzu', 'Refusé.'],
        ['hero', 'Bonjour, madame la présidente.'],
        ['isuzu', 'Vous sortez des loges et vous tenez debout. Vous voulez donc vous battre. Il gagne en quarante secondes. Regardez ce pull.', { mood: 'épuisé' }],
        ['hero', 'Il n’a qu’une manche.'],
        ['isuzu', 'Un demi-rang par combat. Trois cent douze victoires, et j’ai toujours froid à un bras.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Avec moi, vous finirez la deuxième.', to: 'manche' },
        { text: 'Il est malheureux.', to: 'malheureux' },
      ],
    },
    manche: { say: [['isuzu', 'De la prétention. Ça tient chaud aussi.', { mood: 'ruse' }]], to: 'fin' },
    malheureux: { say: [['isuzu', 'Je suis au courant. Après chaque victoire, il vient me demander pardon. J’ai dû fixer des horaires.', { mood: 'épuisé' }]], to: 'fin' },
    fin: {
      say: [
        ['isuzu', 'Il y a les stands. Battez-le à un jeu, un seul, et j’arbitre. S’il tombe exprès, je vous condamne tous les deux.'],
        ['hero', 'À quoi ?'],
        ['isuzu', 'À recommencer.', { mood: 'ruse' }],
      ],
    },
  } },
  'iwa.defaite.cote': { who: 'wataru', start: 'a', nodes: {
    a: {
      say: [
        ['wataru', 'Places assises, un ryô ! Places debout, un ryô aussi, mais avec vue sur les places assises !', { mood: 'joie' }],
        ['hero', 'C’est moi qui me bats.'],
        ['wataru', 'Alors c’est offert. De toute l’arène, c’est vous qui le verrez du plus près.', { mood: 'joie' }],
        ['wataru', 'Votre cote ? Depuis les stands, elle s’effondre. J’ai entendu un « pourquoi pas ». Dans mon métier, ça ruine.', { mood: 'doute', if: { is: ['epreuve.iwa.defaite', 3] } }],
        ['wataru', 'Vous êtes à quatre-vingt-dix contre un. Voyez le bon côté. Il y a un un.', { mood: 'joie' }],
        ['hero', 'Quelqu’un a parié sur moi ?'],
        ['wataru', 'Toutes ses économies. C’était posé sur ma caisse, dans une coupe. Elle sentait l’oignon.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Rapportez-lui sa coupe. Tout de suite.', to: 'rendre', do: { set: ['iwa.defaite.mise', 'rendue'] } },
        { text: 'Gardez-la. Et ne dites rien à Isuzu.', to: 'garder', do: { set: ['iwa.defaite.mise', 'gardee'] } },
      ],
    },
    rendre: { say: [['wataru', 'Rendre. Attendez. C’est comme vendre, mais à l’envers ? Bon. Je garde les oignons.', { mood: 'peine' }]] },
    garder: { say: [['wataru', 'Trop tard. Elle a parié contre.', { mood: 'peur' }]] },
  } },
  'iwa.tetsuma.intro': { who: 'tetsuma', start: 'a', nodes: {
    a: {
      say: [
        ['isuzu', 'On se bat, on s’arrête quand je le dis, et personne ne demande pardon. Je pense à quelqu’un.'],
        ['tetsuma', 'Pardon.', { mood: 'peur' }],
        ['isuzu', 'Voilà. Exactement ça.', { mood: 'colère' }],
        ['hero', 'La coupe aux oignons, c’était vous.'],
        ['tetsuma', 'Il fallait bien que quelqu’un y croie. Quand personne n’y croit, on entend les gens mâcher.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Si vous tombez exprès, je m’en vais.', to: 'expres' },
        { text: 'Alors frappez fort. Moi aussi, j’ai un public.', to: 'fort' },
      ],
    },
    expres: { say: [['tetsuma', 'Si je tombe exprès, demain, je me lève encore invaincu. Tu te rends compte ?', { mood: 'peur' }]], to: 'fin' },
    fort: {
      say: [
        ['tetsuma', 'Fort comment ? Comme pour une porte, ou comme pour un clou ?', { mood: 'doute' }],
        ['hero', 'Comme pour une porte.'],
        ['tetsuma', 'D’accord. Oh, là là. D’accord.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    fin: { say: [['isuzu', 'J’ai enfilé ma laine. Allez.']] },
  } },
  'iwa.tetsuma.perd': { who: 'tetsuma', start: 'a', assis: { tetsuma: 'sol' }, nodes: {
    a: {
      say: [
        ['tetsuma', 'Oh.', { shot: 'wide' }],
        ['isuzu', 'Tetsuma. Tu es par terre.', { mood: 'doute' }],
        ['tetsuma', 'Oui.', { mood: 'joie' }],
        ['isuzu', 'Exprès ?', { mood: 'colère' }],
        ['tetsuma', 'Non. J’ai tout mis. Tout. Et je suis là quand même.', { mood: 'joie', shot: 'close' }],
        ['tetsuma', 'Il y a des hirondelles, sous la corniche. Trois cent douze combats, et personne ne m’a parlé des hirondelles.', { mood: 'joie' }],
        ['isuzu', 'Tu as fini ?'],
        ['tetsuma', 'Encore un peu.'],
        ['tetsuma', 'Tu vois, je te l’avais dit. Le sable froid, le ciel d’un seul coup. Comment je le savais ?', { mood: 'doute', if: { all: [vide, { flag: 'iwa.defaite.sable' }] } }],
        ['tetsuma', 'Mon grand frère me jetait par terre tous les soirs. Le sable froid, le ciel d’un seul coup. Et puis sa tête, là-haut, qui vérifiait si je pleurais.', { mood: 'peine', if: rendu }],
        ['tetsuma', 'Trois cent douze victoires. Et contre lui, au moins mille défaites.', { mood: 'joie', if: rendu }],
      ],
      pick: [
        { text: '[Lui tendre la main]', to: 'main' },
        { text: '[S’allonger à côté de lui]', to: 'sol' },
      ],
    },
    main: { say: [['tetsuma', 'Doucement. Dans ce sens-là, je n’ai jamais fait.', { mood: 'joie', assis: { tetsuma: 'debout' } }]], to: 'fin' },
    sol: { say: [['tetsuma', 'Pousse-toi un peu, tu me caches le nid de gauche. Là. On est bien, hein, quand on a perdu ?', { mood: 'joie', assis: { hero: 'sol' } }]], to: 'fin' },
    fin: {
      say: [
        ['isuzu', 'Le combat est pour {nom}. Treize minutes. J’ai fini la manche et attaqué le col.', { mood: 'joie' }],
        ['isuzu', 'Et la coupe pleine de ryôs, sous le banc de Wataru, je la confisque. Il me faut des coussins.', { mood: 'ruse', if: { is: ['iwa.defaite.mise', 'gardee'] } }],
        ['tetsuma', 'J’avais parié tout mon argent sur toi, et on me l’a rendu juste avant. Il paraît que j’étais presque riche.', { mood: 'joie', if: { is: ['iwa.defaite.mise', 'rendue'] } }],
      ],
    },
  } },
  'iwa.defaite.file': { who: 'tetsuma', start: 'a', nodes: {
    a: {
      say: [
        ['tetsuma', 'Neuf. Ils sont neuf, et il y en a un qui a apporté son déjeuner.', { mood: 'peur', if: vide }],
        ['tetsuma', 'Vingt. Ils sont revenus tous les vingt, et il y en a un qui a apporté son déjeuner.', { mood: 'peur', if: rendu }],
        ['hero', 'Ils veulent quoi ?'],
        ['tetsuma', 'Tomber ! Ils veulent que je leur montre ! Et ma mère est dans la file. Et le boulanger. Il m’a demandé à quelle heure je m’entraîne. J’ai dit six heures. Il a dit « moi aussi ».', { mood: 'joie', if: rendu }],
        ['tetsuma', 'Me battre ! Trois carriers, une dame que je ne connais pas, ma mère. Et le boulanger. Il m’a demandé à quelle heure je m’entraîne. J’ai dit six heures. Il a dit « moi aussi ».', { mood: 'joie', if: vide }],
      ],
      pick: [
        { text: 'Votre mère ?', to: 'mere' },
        { text: 'Vous vous entraînez à six heures ?', to: 'boulanger' },
      ],
    },
    mere: { say: [['tetsuma', 'Elle veut récupérer l’étagère pour les pommes de terre. Elle s’échauffe depuis l’aube.', { mood: 'peur' }]], to: 'suivante' },
    boulanger: { say: [['tetsuma', 'Depuis demain, oui. On ne m’avait jamais dit « moi aussi ».', { mood: 'joie' }]], to: 'suivante' },
    suivante: {
      say: [
        ['isuzu', 'Suivante. Six ans, vingt-deux kilos. Déclare avoir déjà battu son frère. En place. Allez.'],
        ['isuzu', 'Tetsuma. Tu es par terre.', { assis: { tetsuma: 'sol' }, mood: 'épuisé', shot: 'wide' }],
        ['tetsuma', 'Elle m’a eu à la cheville.', { mood: 'joie' }],
        ['isuzu', 'Elle refaisait son lacet.', { mood: 'colère' }],
        ['tetsuma', 'C’était honnête. Je le jure sur ma mère.', { mood: 'ruse', shot: 'close' }],
        ['hero', 'Elle est juste derrière vous.'],
        ['tetsuma', 'Je le jure sur le boulanger.', { mood: 'peur' }],
      ],
      to: 'lecon',
    },
    lecon: {
      if: rendu,
      say: [
        ['tetsuma', 'Vous avez vu ? On plie le genou, on garde le menton, et on ne casse rien à personne.', { mood: 'joie' }],
        ['tetsuma', 'Il y en a un qui a rangé son carnet. Celui de douze ans. Il s’est allongé tout seul, pour voir les hirondelles.', { mood: 'peine', shot: 'close' }],
      ],
      do: { set: 'iwa.defaite.chute' },
    },
  } },

  // 6. Trois cordes ----------------------------------------------------------
  'iwa.koto.kinu': { who: 'kinu', start: [{ if: remontes, to: 'blanc' }, 'a'], nodes: {
    // Le sol s'est tu : ses trois notes n'ont plus personne à qui répondre.
    blanc: {
      say: [
        ['wataru', 'Quatre-vingts ryôs pour trois cordes ! Mon client dit que c’est le dernier endroit où on entend ça.', { mood: 'joie' }],
        ['kinu', 'Vendu.', { mood: 'joie' }],
        ['kinu', 'Non.', { mood: 'peur' }],
        ['wataru', 'Elle a dit vendu.'],
        ['kinu', 'Depuis qu’on les a remontés, le plancher se tait. Toute la rue dort mieux. Moi, je ne sais plus jouer mon air.', { mood: 'peur' }],
        ['hero', 'Il n’a que trois notes.'],
        ['kinu', 'Et un blanc ! Les notes, je les ai. C’est le blanc que j’ai perdu. Avant, je n’avais qu’à attendre, ça repartait sous mes pieds.', { mood: 'colère', shot: 'close' }],
        ['wataru', 'Cent vingt, si les treize cordes y sont. Un homme délicieux, il paie sans ôter ses gants.', { mood: 'joie', if: { not: libre } }],
        ['wataru', 'Cent vingt, si les treize cordes y sont. Un homme délicieux, il met du coton dans tout ce qu’il achète.', { mood: 'joie', if: libre }],
      ],
      pick: [
        { text: 'Dix cordes, ça se retrouve.', to: 'cordes' },
        { text: 'Kota sait combien ça dure, un blanc.', to: 'kota' },
        { text: 'Je n’ai pas l’oreille.', to: 'non' },
      ],
    },
    kota: {
      say: [['kinu', 'Le petit qui tape partout ? Amène-le. Je paie en tasses. Et trouve-moi mes cordes, que je sache au moins ce que je perds.', { mood: 'ruse' }]],
      do: { start: 'iwa.koto' },
    },
    a: {
      say: [
        ['wataru', 'Quatre-vingts ryôs pour trois cordes ! Vous n’en trouverez pas de plus heureuses.', { mood: 'joie' }],
        ['kinu', 'Vendu.', { mood: 'joie' }],
        ['kinu', 'Non.', { mood: 'peur' }],
        ['wataru', 'Elle a dit vendu.'],
        ['kinu', 'Il a sorti la bourse et j’ai eu froid aux dents. Toi, là, avec ta tête à ne rien acheter. Dis-lui que je suis fermée.', { mood: 'peur' }],
        ['kinu', 'Et ce verre bleu, dans ta poche, il est à vendre ? Tu vois. Toi aussi, tu as froid aux dents.', { mood: 'ruse', if: { item: 'grain-bleu' } }],
        ['hero', 'Il manque dix cordes à ce koto.'],
        ['kinu', 'Il ne manque rien. Je ne connais qu’un air, et il tient sur trois. [Trois notes. Un silence. Trois notes.]', { mood: 'colère' }],
        ['hero', 'Qui vous l’a appris ?', { shot: 'wide' }],
        ['kinu', 'Personne. Je ne sais pas jouer du koto.', { mood: 'doute', shot: 'close' }],
        ['wataru', 'Mon client achète l’air avec la caisse. Cent vingt, si les treize cordes y sont. Un homme délicieux, il paie sans ôter ses gants.', { mood: 'joie', if: { not: libre } }],
        ['wataru', 'Mon client achète l’air avec la caisse. Cent vingt, si les treize cordes y sont. Un homme délicieux, il met du coton dans tout ce qu’il achète.', { mood: 'joie', if: libre }],
      ],
      pick: [
        { text: 'Dix cordes, ça se retrouve.', to: 'cordes' },
        { text: 'Et il en ferait quoi, de cet air ?', to: 'faire' },
        { text: 'Je n’ai pas l’oreille.', to: 'non' },
      ],
    },
    cordes: { say: [['kinu', 'Cherche bien. Et plus bas : ne trouve pas trop vite.', { mood: 'ruse' }]], do: { start: 'iwa.koto' } },
    faire: {
      say: [
        ['wataru', 'Il ne dit jamais rien, il écrit. Un client muet, vous n’imaginez pas le repos.', { mood: 'joie' }],
        ['kinu', 'Va voir où sont passées les dix autres. Si je les revois et que ça ne me fait rien, je signe.', { mood: 'peur' }],
      ],
      do: { start: 'iwa.koto' },
    },
    non: { say: [['kinu', 'Moi non plus. C’est bien ce qui m’inquiète.', { mood: 'peur' }]] },
  } },
  'iwa.koto.sol': { who: 'kinu', start: [{ if: remontes, to: 'virgule' }, { if: ouvert, to: 'muet' }, 'a'], nodes: {
    virgule: {
      say: [
        ['kinu', '[Trois notes. Un blanc. Trois notes.] Voilà. C’est faux.', { mood: 'colère' }],
        ['kota', 'C’est pas un blanc, ça. C’est une virgule.'],
        ['kinu', 'Et il en faut combien, de virgules ?', { mood: 'doute' }],
        ['kota', 'Je sais pas. Eux, ils attendaient, c’est tout.'],
        ['kinu', 'Ils attendaient quoi ?', { mood: 'doute' }],
        ['kota', 'Ben. Nous.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Montre-lui.', to: 'montre' },
        { text: '[Poser la main sur les cordes et attendre avec eux]', to: 'attendre' },
      ],
    },
    montre: {
      say: [
        ['kota', '[Il ferme les yeux. Il compte sur ses doigts, il arrive au bout, il recommence.] Là.', { shot: 'wide' }],
        ['kinu', 'Tout ça ?', { mood: 'peur' }],
        ['kota', 'Des fois plus. Quand ils avaient entendu un bruit.', { mood: 'peine' }],
      ],
      to: 'clients',
    },
    attendre: {
      say: [
        ['kinu', 'C’est long.', { mood: 'peur', shot: 'wide' }],
        ['kota', 'Oui.'],
        ['kinu', 'On a envie de dire quelque chose.', { mood: 'peur' }],
        ['kota', 'C’est ça, le blanc.', { mood: 'joie' }],
      ],
      to: 'clients',
    },
    muet: {
      say: [
        ['kota', 'Vous jouez le sol.'],
        ['kinu', 'Non, mon chou, c’est plus haut. Un la, je dirais.', { mood: 'joie' }],
        ['kota', 'Pas la note. Le sol d’avant. Enlevez vos chaussures.'],
        ['kinu', 'J’en vends. Je ne vais pas commencer à les enlever.', { mood: 'peur' }],
        ['hero', '[Un pied nu sur le carrelage.] Rien.', { shot: 'wide' }],
        ['kota', 'Ben oui. En bas, c’est fini. Y a plus que vous.', { mood: 'peine' }],
      ],
      to: 'clients',
    },
    a: {
      say: [
        ['kota', 'Vous jouez le sol.'],
        ['kinu', 'Non, mon chou, c’est plus haut. Un la, je dirais.', { mood: 'joie' }],
        ['kota', 'Pas la note. Le sol. Enlevez vos chaussures.'],
        ['kinu', 'J’en vends. Je ne vais pas commencer à les enlever.', { mood: 'peur' }],
        ['hero', '[Un pied nu sur le carrelage.] Trois. Rien. Trois.', { shot: 'wide' }],
        ['kota', 'Vous, vous jouez un peu trop vite, c’est tout.'],
      ],
      to: 'tuyaux',
    },
    tuyaux: {
      if: avant, else: 'clients',
      say: [
        ['kinu', 'C’est la maison penchée qui travaille. C’est les tuyaux. Ces tasses sont à moitié prix, quelqu’un veut des tasses ?', { mood: 'peur', shot: 'close' }],
        ['kota', 'C’est comme dans l’histoire de…'],
        ['hero', 'Kota.', { mood: 'peur' }],
        ['kota', 'Quoi ? C’est qu’une histoire.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'C’est le même air.', to: 'dit', do: { set: ['iwa.koto.sol', 'dit'] } },
        { text: '[Remettre sa sandale]', to: 'tu', do: { set: ['iwa.koto.sol', 'tu'] } },
      ],
    },
    dit: { say: [['kinu', 'On ne dit pas ça dans une boutique. Après, il faut coller une étiquette dessus.', { mood: 'colère' }]], to: 'fin' },
    tu: {
      say: [
        ['kinu', 'Voilà. On est très bien, chaussés.', { mood: 'peur' }],
        ['kota', 'Votre main, elle joue encore.', { mood: 'doute' }],
      ],
      to: 'fin',
    },
    fin: { say: [['kinu', 'Je vends. C’est décidé. Un air qui sort du plancher, je n’en veux pas chez moi. Prends la caisse. Non, le bout lourd.', { mood: 'colère' }]] },
    clients: {
      say: [
        ['kinu', 'Dix-neuf jours, on l’a entendu dans toute la rue. Et moi, je l’ai joué aux clients qui hésitaient. Pour l’ambiance.', { mood: 'peine', shot: 'close' }],
        ['kota', 'Ça marchait ?'],
        ['kinu', 'Très bien.', { mood: 'peine' }],
        ['kinu', 'Et j’ai dit oui à ce monsieur. Je dis oui à tout le monde, après je cours. Prends la caisse. Non, le bout lourd.', { mood: 'peur' }],
      ],
    },
  } },
  'iwa.koto.vente': { who: 'wataru', assis: { wataru: 'chaise', kinu: 'sol' }, start: [{ if: remontes, to: 'rue' }, 'a'], nodes: {
    // Le banc est en face de la balance de Gôra.
    rue: {
      say: [
        ['wataru', 'Treize cordes, cent vingt ryôs ! Jouez-le une dernière fois, que je sache ce que je livre.', { mood: 'joie' }],
        ['kinu', '[Trois notes. Elle attend, aussi longtemps que Kota l’a dit.]'],
        ['hero', '[Dans le blanc, le pied de Wataru tape trois coups.]', { shot: 'wide' }],
        ['hero', 'Votre pied.'],
        ['wataru', 'Quel pied ? Ah, lui. Il fait ça depuis des années. J’ai changé de chaussures, il continue.', { mood: 'peur' }],
        ['kinu', '[Trois notes. Elle attend encore.]'],
        ['hero', '[En face, un muletier, du bout de son bâton. Puis Gôra, de l’ongle, sur sa balance. Trois coups.]', { shot: 'wide' }],
        ['kinu', 'Ils répondent.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Votre client n’achète que la moitié.', to: 'moitie' },
        { text: '[Attendre le blanc suivant]', to: 'suivant' },
      ],
    },
    moitie: {
      say: [
        ['wataru', 'La moitié ? Et l’autre, elle est où ?', { mood: 'colère' }],
        ['kinu', 'Dans votre chaussure. Elle est à vendre ?', { mood: 'ruse' }],
      ],
      to: 'refus',
    },
    suivant: { say: [['wataru', 'Cent quarante. Cent soixante. Dites un chiffre, n’importe lequel, ne me laissez pas dans ce trou.', { mood: 'peur' }]], to: 'refus' },
    refus: {
      say: [
        ['kinu', 'Non.', { mood: 'joie' }],
        ['kinu', 'Tu as entendu ? Sans sourire. Et je n’ai même pas couru.', { mood: 'joie' }],
        ['wataru', 'Et moi, je lui dis quoi, à mon client ?', { mood: 'épuisé' }],
        ['kinu', 'Qu’il vienne. Avec ses pieds.', { mood: 'ruse' }],
      ],
    },
    a: {
      say: [
        ['wataru', 'Treize cordes, cent vingt ryôs ! Mon client a laissé un mot pour la livraison. « À ranger. »', { mood: 'joie' }],
        ['kinu', 'À ranger où ?', { mood: 'doute' }],
        ['wataru', 'Mais qui range encore, de nos jours ? Ouvrez la main, je compte. Vingt. Quarante. Soixante. Quatre-vingts…', { mood: 'joie' }],
        ['kinu', 'Non.', { mood: 'peur', shot: 'close' }],
        ['kinu', 'On m’a dit que c’était le même air. J’ai dormi assise, les pieds sur une chaise.', { mood: 'peine', if: { is: ['iwa.koto.sol', 'dit'] } }],
        ['kinu', 'Quelqu’un a remis sa sandale très vite, dans ma boutique. Je n’ai pas fermé l’œil, et je n’ai pas posé le pied.', { mood: 'peine', if: { is: ['iwa.koto.sol', 'tu'] } }],
        ['wataru', 'Mais c’est trois notes ! Il n’y a même pas de refrain ! [Il les chantonne. Son pied tape les trois suivantes.]', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Votre pied connaît la suite.', to: 'pied' },
        { text: '[Lui remettre la bourse dans la main]', to: 'bourse' },
      ],
    },
    pied: {
      say: [
        ['wataru', 'Quel pied ?', { mood: 'peur', shot: 'close' }],
        ['wataru', 'Ah, lui. Il fait ça depuis des années. J’ai changé de chaussures, il continue.', { mood: 'doute' }],
      ],
      to: 'fin',
    },
    bourse: {
      say: [
        ['wataru', 'Cent quarante. Cent soixante. Dites un chiffre. N’importe lequel, ne me laissez pas comme ça.', { mood: 'peur' }],
        ['kinu', 'Non. Tu as vu ? Sans sourire.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kinu', 'On n’achète pas la musique de quelqu’un.'],
        ['wataru', 'De qui ?', { mood: 'colère' }],
        ['kinu', 'Je ne sais pas. S’il revient la chercher et que je l’ai vendue, je lui dis quoi, moi ?', { mood: 'peine', shot: 'close', if: avant }],
        ['kinu', 'De trente-huit personnes. Descendez leur demander un prix.', { mood: 'peine', shot: 'close', if: apres }],
      ],
    },
  } },

  // 7. Fondre ou pas ---------------------------------------------------------
  'iwa.wagon.yone': { who: 'yone', start: 'a', nodes: {
    a: {
      say: [
        ['yone', 'Tais-toi.'],
        ['hero', 'Je n’ai rien dit.'],
        ['yone', 'Pas toi. Le feu. Il est prêt depuis ce matin, il insiste.', { mood: 'épuisé' }],
        ['hero', 'Vous devez fondre quoi ?'],
        ['yone', 'Un wagonnet. Ordre du conseil.', { if: avant }],
        ['yone', 'Un wagonnet. Le conseil a retiré son ordre. C’est pire.', { mood: 'peine', if: apres }],
        ['hero', 'Il y a dix papiers sur ce clou.'],
        ['yone', 'Dix ans, dix ordres. Derrière, dix excuses. Lis.'],
        ['hero', '« Charbon humide. » « Vent d’est. » « Deuil du chat. » Vous avez un chat ?'],
        ['yone', 'Non.', { mood: 'épuisé', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous ne voulez pas le fondre.', to: 'veut' },
        { text: 'Et cette année, l’excuse ?', to: 'excuse' },
        { text: 'Je ne me mets pas entre un feu et sa patronne.', to: 'non' },
      ],
    },
    veut: { say: [['yone', 'J’ai pas dit ça. J’ai dit le chat.', { mood: 'colère' }]], to: 'fin' },
    excuse: { say: [['yone', 'J’ai cherché toute la nuit. Il reste « rage de dents », et j’ai plus celle-là.', { mood: 'épuisé' }]], to: 'fin' },
    non: { say: [['yone', 'Bien. Il mord.', { mood: 'ruse' }]] },
    fin: {
      say: [['yone', 'Regarde-le, toi. Dessus, dessous. Si c’est de la ferraille, j’allume et on n’en parle plus.']],
      do: { start: 'iwa.wagon' },
    },
  } },
  'iwa.wagon.craie': { who: 'yone', start: 'a', nodes: {
    a: {
      say: [
        ['yone', 'Alors ? De la ferraille.'],
        ['hero', 'Couchez-vous.'],
        ['yone', 'Pardon ?', { mood: 'colère' }],
        ['hero', 'Dessous.'],
        ['yone', '[Elle se couche comme pour un essieu. On ne voit plus que ses bottes.] Il a un casque.', { shot: 'wide' }],
        ['yone', 'Il tient quelqu’un par la main.', { mood: 'peine' }],
        ['hero', 'Ça va ?'],
        ['yone', 'C’est la fumée.', { mood: 'peine' }],
        ['hero', 'Le feu est éteint.'],
        ['yone', 'C’est celle d’hier.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[S’asseoir contre la roue]', to: 'roue' },
        { text: 'Drôle d’endroit pour dessiner.', to: 'endroit' },
      ],
    },
    roue: { say: [['yone', 'T’assieds pas sur la craie. C’est la mienne. Celle pour marquer les pièces. Je la prête à personne.', { mood: 'doute' }]], to: 'fin' },
    endroit: { say: [['yone', 'Non. Moi, petite, je me mettais sous la charrette de mon père. Pour qu’elle parte pas.', { mood: 'peine' }]], to: 'fin' },
    fin: {
      say: [
        ['yone', 'Les frères Kanamono passent cette nuit. Ce que je fonds pas, ils le prennent.', { mood: 'colère', if: { not: { done: 'iwa.armure' } } }],
        ['yone', 'Les frères Kanamono passent cette nuit. On a sorti l’aîné de sous le gong, il a dit merci. C’est pas avec ça qu’on remplit une charrette.', { mood: 'colère', if: { done: 'iwa.armure' } }],
        ['hero', 'Ils ont le droit ?'],
        ['yone', 'Ils ont une charrette.'],
      ],
    },
  } },
  'iwa.wagon.feu': { who: 'yone', start: 'a', nodes: {
    a: {
      say: [
        ['yone', 'Tu saignes du nez.'],
        ['hero', 'Eux aussi.'],
        ['yone', 'L’aîné a dit « ferraille ». Il dit jamais plus. Le cadet venait de la prendre sur le pied. Il était pas d’accord.', { mood: 'joie' }],
        ['yone', 'Bon. Le feu tire bien. Le charbon est sec. Le chat se porte à merveille.', { mood: 'épuisé' }],
        ['yone', 'Je t’ai éteint dix fois, toi, je sais. Mais une fois que c’est fondu, je me couche sous quoi, moi ?', { mood: 'doute' }],
        ['hero', 'Vous l’avez recopié, le dessin ?'],
        ['yone', 'Je sais pas dessiner. J’ai essayé sur le mur. On dirait deux clous.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Gardez-le. Mais qu’il serve à quelque chose.', to: 'garde', do: { set: ['iwa.wagon.sort', 'garde'] } },
        { text: 'Fondez-le. Mais qu’on l’entende.', to: 'fonte', do: { set: ['iwa.wagon.sort', 'fonte'] } },
      ],
    },
    garde: {
      say: [
        ['yone', 'Il sait que rouler.'],
        ['hero', 'C’est déjà ça.'],
        ['yone', 'Toi, tu peux dormir. Pas toi. Le feu. Toi, tu vas me chercher de la terre.', { mood: 'joie' }],
      ],
    },
    fonte: {
      say: [
        ['yone', 'Doucement, toi. C’est pas du clou.'],
        ['yone', 'Retourne-toi.', { mood: 'peine' }],
        ['hero', 'Pourquoi ?'],
        ['yone', 'Il fond mal quand on le regarde. Compte jusqu’à cent. Pas vite.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
  'iwa.wagon.initiales': { who: 'yone', start: [{ if: { is: ['iwa.wagon.sort', 'fonte'] }, to: 'cloche' }, 'fleurs'], nodes: {
    fleurs: {
      say: [
        ['yone', 'Capucines. Le matin je le roule au soleil, le soir je le rentre. Comme une vache.', { mood: 'joie' }],
        ['hero', 'Et le dessin ?'],
        ['yone', 'Dessous. J’arrose à côté.'],
        ['hero', 'Vous direz quoi au conseil ?', { if: avant }],
        ['yone', 'Que je peux pas fondre des capucines.', { mood: 'ruse', if: avant }],
        ['hero', 'Et si le conseil change d’avis ?', { if: apres }],
        ['yone', 'On fond pas des capucines.', { mood: 'ruse', if: apres }],
      ],
      to: 'signe',
    },
    cloche: {
      say: [
        ['yone', 'Pousse la porte.'],
        ['hero', '[On l’entend jusqu’au rempart.] C’est… bien.', { mood: 'peur' }],
        ['yone', 'C’est trop fort.', { mood: 'joie' }],
        ['hero', 'Teppei est sorti en chemise.'],
        ['yone', 'Regarde dedans. J’ai pris l’empreinte avant de couler. Couche-toi, ça se voit que d’en bas.', { mood: 'joie' }],
        ['hero', 'Le casque. Et la main.', { shot: 'close' }],
      ],
      to: 'signe',
    },
    signe: {
      say: [
        ['hero', 'Vous avez signé. Deux lettres.'],
        ['yone', 'Je signe toujours.'],
        ['hero', 'Il n’y a pas de Y.'],
        ['yone', 'Tiens.', { mood: 'peur', shot: 'close', if: vide }],
        ['yone', 'Il signait jamais, lui. Il disait : moi, je tire le soufflet, je fais que le vent.', { mood: 'peine', shot: 'close', if: rendu }],
      ],
      pick: [
        { text: 'Vous voulez les limer ?', to: 'limer' },
        { text: 'C’est peut-être le chat.', to: 'chat' },
      ],
    },
    limer: {
      say: [
        ['yone', 'Non.', { mood: 'colère' }],
        ['yone', 'J’ai appuyé. Ça partira pas.', { mood: 'peine' }],
      ],
    },
    chat: {
      say: [
        ['yone', 'Voilà. C’est le chat.', { mood: 'joie' }],
        ['yone', 'Laisse la porte ouverte en partant. Il y a une fumée, ici.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },

  // 8. La maison à billes ----------------------------------------------------
  'iwa.bille.wataru': { who: 'wataru', start: [{ if: grave, to: 'droite' }, { if: ouvert, to: 'partie' }, 'a'], nodes: {
    // Étayée : la bille ne roulait plus, et on l'a prise quand même.
    droite: {
      say: [
        ['wataru', 'Bienvenue à la Maison qui… On pose la bille au milieu du salon, et elle y reste. C’est gratuit, je ne suis pas un voleur.', { mood: 'épuisé' }],
        ['hero', 'Et les visiteurs ?'],
        ['wataru', 'Polis. Il y en a un qui m’a demandé à quelle heure elle partait.', { mood: 'peine' }],
        ['hero', 'Et là, elle est où ?'],
        ['wataru', 'Partie ! Cette nuit !', { mood: 'joie' }],
        ['wataru', 'On me l’a volée. Elle n’a pas pu se sauver, la pauvre, c’est à plat dans toutes les directions.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Une bille, ça se remplace.', to: 'noix-droite' },
        { text: 'Votre maison tient. C’est plutôt bien, non ?', to: 'tient' },
        { text: 'Les objets immobiles, je ne sais pas faire.', to: 'non-droite' },
      ],
    },
    'noix-droite': { say: [['wataru', 'J’ai mis une noix. Elle n’a pas bougé non plus. Elle avait l’air de me le reprocher.', { mood: 'peine' }]], to: 'fin-droite' },
    tient: { say: [['wataru', 'J’ai du chêne jusque dans la baignoire. Je me couche droit, je me lève droit. Je ne sais plus de quel côté du lit je suis fâché.', { mood: 'épuisé' }]], to: 'fin-droite' },
    'non-droite': { say: [['wataru', 'Moi non plus. Ça fait trois semaines que j’apprends.', { mood: 'peine' }]] },
    'fin-droite': {
      say: [['wataru', 'Trouvez-moi qui a fait ça. Et demandez-lui comment il s’y est pris pour la faire bouger.', { mood: 'ruse' }]],
      do: { start: 'iwa.bille' },
    },
    // Ouverte : plus de maison. Il n'avait sauvé que la bille.
    partie: {
      say: [
        ['wataru', 'Bienvenue à la Maison qui…', { mood: 'joie' }],
        ['wataru', 'Pardon. C’est la bouche. Elle n’est pas au courant.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Vous dormez chez le voisin ?'],
        ['wataru', 'Par terre. À plat. Tous les soirs, je pose ma bille à côté du matelas. Tous les matins, elle est au même endroit. Moi aussi.', { mood: 'épuisé' }],
        ['hero', 'Et ce matin ?'],
        ['wataru', 'Moi, oui.', { mood: 'peur' }],
        ['wataru', 'Les gens ont sorti des matelas, des chaises, une grand-mère. Moi, j’avais les mains prises. J’applaudissais. Je n’ai que la bille.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Une bille, ça se remplace.', to: 'remplace' },
        { text: 'Elle a pu rouler.', to: 'oeuf' },
        { text: 'Je ne cherche pas les billes.', to: 'non-partie' },
      ],
    },
    remplace: { say: [['wataru', 'C’est ce que j’ai dit des volets. Après, de la porte. Après, il a fallu trouver un autre mot.', { mood: 'peine' }]], to: 'fin-partie' },
    oeuf: { say: [['wataru', 'Chez mon voisin ? J’ai posé un œuf sur sa table. Il a eu le temps de refroidir.', { mood: 'épuisé' }]], to: 'fin-partie' },
    'non-partie': { say: [['wataru', 'Deux ryôs. C’est la première fois que c’est moi qui paie la visite. Réfléchissez, c’est historique.', { mood: 'joie' }]] },
    'fin-partie': {
      say: [['wataru', 'Retrouvez-la. Sans bruit, si possible. Le voisin trouve que je vais mieux, je ne voudrais pas le vexer.', { mood: 'ruse' }]],
      do: { start: 'iwa.bille' },
    },
    a: {
      say: [
        ['wataru', 'Bienvenue à la Maison qui Roule ! Deux ryôs. On pose la bille dans l’entrée, elle traverse le salon toute seule. Les enfants hurlent. Les mères, c’est plus tard, dans la rue.', { mood: 'joie' }],
        ['hero', 'Et la bille, elle est où ?'],
        ['wataru', 'Ah ! C’est l’énigme du jour. Comprise dans le prix.', { mood: 'joie' }],
        ['hero', 'On vous l’a volée.'],
        ['wataru', 'On me l’a volée.', { mood: 'peine', shot: 'close' }],
        ['wataru', 'Et la même nuit, la maison s’est mise à pencher de l’autre côté. L’avantage, c’est que tout le monde doit revenir.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Une bille, ça se remplace.', to: 'noix' },
        { text: 'Et ça ne vous inquiète pas ?', to: 'gratuit' },
        { text: 'Deux ryôs pour voir une pente, non.', to: 'non' },
      ],
    },
    noix: { say: [['wataru', 'J’ai mis une noix. Le public n’a pas suivi. La noix non plus.', { mood: 'peine' }]], to: 'fin' },
    gratuit: { say: [['wataru', 'S’inquiéter, c’est gratuit. J’évite ce qui est gratuit, ça attire n’importe qui.', { mood: 'peur' }]], to: 'fin' },
    non: { say: [['wataru', 'Un et demi, et je vous prête la noix.', { mood: 'joie' }]] },
    fin: {
      say: [['wataru', 'Trouvez-moi qui a fait ça. Discrètement. Enfin, pas trop : une bonne rumeur, c’est trente entrées.', { mood: 'ruse' }]],
      do: { start: 'iwa.bille' },
    },
  } },
  'iwa.bille.temoin-wataru': { who: 'wataru', start: [{ if: grave, to: 'droite' }, { if: ouvert, to: 'partie' }, 'a'], nodes: {
    droite: {
      say: [
        ['wataru', 'Interrogez-moi ! Attendez que les visiteurs s’approchent. Non, celui-là dort. Allez-y.', { mood: 'joie' }],
        ['hero', 'Vous avez vu la bille quand, pour la dernière fois ?'],
        ['wataru', 'À la fermeture. Elle était au milieu. Comme à midi. Comme la veille. On n’a jamais eu un témoin aussi sûr.', { mood: 'épuisé' }],
        ['hero', 'Et la nuit, vous n’avez rien entendu ?'],
        ['wataru', 'La maison ne craque plus. Avant, elle m’aurait prévenu.', { mood: 'peine' }],
      ],
    },
    partie: {
      say: [
        ['wataru', 'Interrogez-moi ! Attendez que les visiteurs… Il n’y a que vous. Allez-y.', { mood: 'peine' }],
        ['hero', 'Vous avez vu la bille quand, pour la dernière fois ?'],
        ['wataru', 'Hier soir. Je l’ai bordée. J’ai dit bonne nuit à la pièce en général.', { mood: 'peine' }],
        ['hero', 'Et la nuit, vous n’avez rien entendu ?'],
        ['wataru', 'Quelqu’un m’a remonté la couverture. J’ai pensé que c’était compris dans la chambre.', { mood: 'peur' }],
      ],
    },
    a: {
      say: [
        ['wataru', 'Interrogez-moi ! Attendez que les visiteurs s’approchent. Voilà. Allez-y.', { mood: 'joie' }],
        ['hero', 'Vous avez vu la bille quand, pour la dernière fois ?'],
        ['wataru', 'À la fermeture. Je l’ai bordée. Ce matin, plus de bille, et je me suis réveillé contre l’autre mur.', { mood: 'peine' }],
        ['hero', 'Une maison, ça ne se retourne pas dans son sommeil.'],
        ['wataru', 'Celle-ci n’a jamais bougé d’un cheveu. Demandez à n’importe qui. Pas aux voisins.', { mood: 'peur' }],
      ],
    },
  } },
  'iwa.bille.temoin-enju': { who: 'enju', start: [{ if: grave, to: 'droite' }, { if: ouvert, to: 'partie' }, 'a'], nodes: {
    droite: {
      say: [
        ['enju', 'La maison de monsieur Wataru ? Je n’y mets jamais les pieds. Je n’ai aucune idée de sa pente, qui est de zéro. De zéro ! Vous vous rendez compte ?', { mood: 'peur' }],
        ['hero', 'C’est vous qui l’avez étayée.'],
        ['enju', 'De jour ! La nuit, je regarde par la fenêtre. Assez longtemps. Pardon.', { mood: 'peur' }],
      ],
    },
    partie: {
      say: [
        ['enju', 'Monsieur Wataru ? Il va bien ? Il dort ? Je n’en sais rien, notez. Et je n’ai jamais vu cette bille.', { mood: 'peur' }],
        ['hero', 'Je n’ai pas parlé de bille.'],
        ['enju', 'Je vais aller tailler un crayon. Pardon.', { mood: 'peur' }],
      ],
    },
    a: {
      say: [
        ['enju', 'La maison de monsieur Wataru ? Celle où je vous ai envoyé ? Je n’y suis jamais entré. Sa pente est de quatre degrés et demi. De mémoire.', { mood: 'peur' }],
        ['hero', 'La mémoire de qui ?'],
        ['enju', 'Du papier. Pardon, papier.', { mood: 'peur' }],
      ],
    },
  } },
  'iwa.bille.temoin-kinu': { who: 'kinu', start: 'a', nodes: {
    a: {
      say: [
        ['kinu', 'Tu la retrouves, je te la rachète, je la lui revends. Tout le monde y gagne. Moi un peu plus.', { mood: 'ruse' }],
        ['hero', 'On vous a proposé une bille ?'],
        ['kinu', 'Non. Mais on m’a acheté du velours pour en emballer une. Il a recompté sa monnaie trois fois, et il m’a demandé pardon d’avoir raison.', { mood: 'doute' }],
        ['hero', 'Il s’appelle comment ?'],
        ['kinu', 'Un nom, c’est deux ryôs. Je ne l’ai pas écouté, alors un et demi.', { mood: 'ruse' }],
      ],
    },
  } },
  'iwa.bille.temoin-hachiro': { who: 'hachiro', start: 'a', nodes: {
    a: {
      say: [
        ['hachiro', 'Toute la nuit, j’ai regardé droit devant moi. Je n’ai rien vu, et je l’ai fait dans les règles.', { mood: 'épuisé' }],
        ['hero', 'La maison est sur votre gauche.', { if: debout }],
        ['hero', 'La maison du voisin est sur votre gauche.', { if: ouvert }],
        ['hachiro', 'Voilà.', { mood: 'ruse' }],
        ['hachiro', 'Demande au caporal. Elle non plus n’a rien vu, mais elle est mieux payée.', { mood: 'colère', if: { not: 'iwa.biquette' } }],
        ['hachiro', 'Demande à la sergente. Elle dormait. Elle, elle a le droit, je l’ai signé.', { mood: 'joie', if: { flag: 'iwa.biquette' } }],
      ],
    },
  } },
  'iwa.bille.enju': { who: 'enju', start: [{ if: grave, to: 'droite' }, { if: ouvert, to: 'partie' }, 'a'], nodes: {
    droite: {
      say: [
        ['enju', 'Vous avez soulevé le paillasson. Personne ne le soulève. J’étais assez fier du ticket.', { mood: 'peine', if: { is: ['epreuve.iwa.bille', 3] } }],
        ['enju', 'Vous avez soupçonné toute la rue avant moi. J’ai eu le temps de préparer du thé. Il est froid.', { mood: 'épuisé', if: { is: ['epreuve.iwa.bille', 1] } }],
        ['enju', 'Je l’ai empruntée. À trois heures quatre. Arrondissons : volée.', { mood: 'peur' }],
        ['hero', 'Elle ne bougeait même plus.'],
        ['enju', 'Voilà ! Vingt nuits. Je la pose, je tiens la lampe, j’attends. Rien. Une maison à moi qui ne tombe pas, ce n’est jamais arrivé.', { mood: 'peur' }],
        ['enju', 'Alors j’ai pensé : la bille est cassée.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Et elle est cassée ?', to: 'cassee' },
        { text: 'Vous ne pouviez pas être content, tout simplement ?', to: 'content' },
      ],
    },
    cassee: { say: [['enju', 'Elle roule dans l’escalier. Elle roule sur la place. Elle a roulé jusque chez le boulanger, j’ai été obligé d’acheter un pain. Elle va très bien.', { mood: 'peine' }]], to: 'fin-droite' },
    content: { say: [['enju', 'J’ai essayé, mardi. J’ai tenu jusqu’à midi. Ensuite j’ai eu un doute sur le plafond.', { mood: 'épuisé' }]], to: 'fin-droite' },
    'fin-droite': {
      say: [
        ['enju', 'Donc c’est la maison. Elle est droite. Il faut que je le lui dise, et je n’ai jamais annoncé que l’inverse.', { mood: 'peur' }],
        ['hero', 'Dites-le comme ça vient.'],
        ['enju', 'J’ai sept brouillons. Ils finissent tous par « pardon ». Venez. On passera devant les autres maisons, et je prends un chapeau. Il faut que j’aie quelque chose à tenir.', { mood: 'peur' }],
      ],
    },
    partie: {
      say: [
        ['enju', 'Vous avez soulevé la soucoupe. Personne ne la soulève. J’étais assez fier du ticket.', { mood: 'peine', if: { is: ['epreuve.iwa.bille', 3] } }],
        ['enju', 'Vous avez soupçonné toute la rue avant moi. J’ai eu le temps de préparer du thé. Il est froid.', { mood: 'épuisé', if: { is: ['epreuve.iwa.bille', 1] } }],
        ['enju', 'Je l’ai empruntée. À trois heures quatre. Arrondissons : volée. À un homme qui dort par terre.', { mood: 'peur' }],
        ['hero', 'Vous cherchiez quoi, chez le voisin ?'],
        ['enju', 'La pente. Il n’y en a pas. Il dort sur zéro. Je l’ai regardé à la lampe, il se tenait au matelas.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Et vous êtes parti avec la bille.'],
        ['enju', 'C’est pour les visites. J’entre, je la pose, je la regarde, je dis merci. J’en suis à dix-huit maisons.', { mood: 'doute' }],
        ['hero', 'Vous lui cherchez une maison bien droite.'],
        ['enju', 'De travers ! Quatre degrés et demi ! Et qui tienne ! C’est introuvable. Ou c’est droit, ou ça tombe.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'La sienne, c’est vous qui l’avez fait tomber.', to: 'signe' },
        { text: 'Et la dix-huitième ?', to: 'derniere' },
      ],
    },
    signe: { say: [['enju', 'Les cent quatre. J’ai relu l’ordre avant de signer. Il n’y avait pas une faute. J’aurais préféré en trouver une.', { mood: 'peine' }]], to: 'fin-partie' },
    derniere: { say: [['enju', 'Au fond de la ruelle. Une remise, posée sur le rocher. Le maçon avait bu. Quatre degrés et demi. Je me suis assis dans l’entrée et je n’ai plus pu me lever.', { mood: 'joie' }]], to: 'fin-partie' },
    'fin-partie': {
      say: [
        ['enju', 'Venez voir la dix-huitième, je voudrais la revérifier. Après, il faut le lui dire. Je n’ai jamais annoncé que l’inverse.', { mood: 'peur' }],
        ['hero', 'C’est la même chose, avec un sourire.'],
        ['enju', 'Un sourire. Je prends un chapeau. Il faut que j’aie quelque chose à tenir.', { mood: 'peur' }],
      ],
    },
    a: {
      say: [
        ['enju', 'Vous avez soulevé le paillasson. Personne ne le soulève. J’étais assez fier du ticket.', { mood: 'peine', if: { is: ['epreuve.iwa.bille', 3] } }],
        ['enju', 'Vous avez soupçonné toute la rue avant moi. J’ai eu le temps de préparer du thé. Il est froid.', { mood: 'épuisé', if: { is: ['epreuve.iwa.bille', 1] } }],
        ['enju', 'Je l’ai empruntée. À trois heures quatre. Arrondissons : volée.', { mood: 'peur' }],
        ['hero', 'Pourquoi la bille ? Vous avez des instruments.'],
        ['enju', 'Un chiffre, ça se discute. La bille est partie dans l’autre sens, tranquillement, sous mon nez. Je l’ai rattrapée avant le mur.', { mood: 'peur' }],
        ['enju', 'S’il voyait ça, il comprendrait. Alors dans la poche. Le fil à plomb autour du cou, une lampe entre les dents. Et il me restait une lampe à la main.', { mood: 'peine' }],
        ['hero', 'Elle est pour qui, la deuxième ?'],
        ['enju', 'Pour éclairer la première.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Il comprendrait quoi ?', to: 'quoi' },
        { text: 'Vous comptiez le prévenir un jour ?', to: 'jour' },
      ],
    },
    quoi: { say: [['enju', 'Qu’elle tombe. Dans cent vingt-six jours. J’ai refait le calcul quatre fois. Je suis très bon, hélas.', { mood: 'peine' }]], to: 'fin' },
    jour: {
      say: [
        ['enju', 'J’ai une lettre. J’en suis au septième brouillon. « Cher monsieur, excellente nouvelle pour vos volets. »', { mood: 'doute' }],
        ['hero', 'Et ensuite ?'],
        ['enju', 'Ensuite la maison tombe. Dans cent vingt-six jours. Je n’arrive pas à faire la transition.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['enju', 'Venez avec moi. Il faut aussi que je vous montre les autres.', { mood: 'peur' }],
        ['hero', 'Quels autres ?'],
        ['enju', 'Je prends un chapeau. Il faut que j’aie quelque chose à tenir.', { mood: 'peur' }],
      ],
    },
  } },
  'iwa.bille.prix': { who: 'wataru', start: [{ if: grave, to: 'droite' }, { if: ouvert, to: 'partie' }, 'a'], nodes: {
    droite: {
      say: [
        ['wataru', 'Ma bille ! Elle a voyagé ! Et chez moi, elle faisait semblant de dormir !', { mood: 'joie' }],
        ['enju', 'Monsieur Wataru. J’ai une nouvelle. Je ne sais pas la faire.', { mood: 'peur' }],
        ['wataru', 'Combien de jours ?', { mood: 'peur', shot: 'close' }],
        ['enju', '{nom}, s’il vous plaît. Moi, je tiens le mouchoir.', { mood: 'peur' }],
      ],
      pick: [
        { text: '[Poser la bille au milieu du salon, et attendre]', to: 'attendre' },
        { text: 'Aucun. Elle ne tombera pas.', to: 'aucun' },
      ],
    },
    attendre: {
      say: [
        ['wataru', 'Elle ne bouge pas.', { shot: 'wide' }],
        ['enju', 'Non.', { mood: 'peur' }],
        ['wataru', 'Laissez-lui le temps. Elle est timide, devant du monde.', { mood: 'peur' }],
        ['enju', 'Je lui ai laissé vingt nuits, monsieur Wataru.', { mood: 'peine' }],
      ],
      to: 'valise',
    },
    aucun: {
      say: [
        ['wataru', 'Pas cette année, vous voulez dire.', { mood: 'doute' }],
        ['enju', 'Ni la suivante. J’ai refait le calcul quatre fois. Je ne trouve pas la date.', { mood: 'peine' }],
      ],
      to: 'valise',
    },
    valise: {
      say: [
        ['wataru', 'Ah.', { shot: 'wide' }],
        ['wataru', 'Je n’ai jamais défait ma valise.', { mood: 'peine', shot: 'close' }],
        ['enju', 'Je peux vous aider. J’ai mesuré l’armoire. Elle ferme.', { mood: 'peine' }],
        ['wataru', 'Et ceux d’en dessous ? Ça tient aussi, pour eux ?', { mood: 'peur' }],
        ['enju', 'Ça tient aussi. Je reviendrai chaque printemps, pour les poutres. J’ai noté tous les printemps.', { mood: 'peine' }],
        ['wataru', 'Gardez la bille, vous. Elle s’ennuie, ici. Moi, je vais avoir du rangement.', { mood: 'joie' }],
        ['wataru', '[Il décroche la pancarte, gratte, écrit, souffle sur l’encre.] « Maison qui tient. Entrée libre. »', { mood: 'joie' }],
        ['hero', 'Ça n’attirera pas les foules.'],
        ['wataru', 'Non. Quelle horreur. Je vais pouvoir dormir.', { mood: 'joie' }],
      ],
      do: { give: 'bille-iwa', set: 'iwa.bille.valise' },
    },
    partie: {
      say: [
        ['wataru', 'Ma bille ! Elle a maigri. Où est-ce qu’on est ?', { mood: 'joie' }],
        ['enju', 'Dans une remise, monsieur Wataru. C’est petit. C’est humide. On ne peut pas dire qu’il y ait une rampe.', { mood: 'peur' }],
        ['wataru', 'J’ai déjà un voisin, vous savez. Il est très bien. Il ne parle pas.', { mood: 'doute' }],
        ['enju', '{nom}, s’il vous plaît. Moi, je tiens le mouchoir.', { mood: 'peur' }],
      ],
      pick: [
        { text: '[Poser la bille sur le plancher]', to: 'rouler' },
        { text: 'Quatre degrés et demi.', to: 'degres' },
      ],
    },
    rouler: {
      say: [
        ['wataru', 'Elle roule.', { mood: 'peur', shot: 'close' }],
        ['wataru', 'Elle roule ! Vers la cour ! Je vous l’avais dit, qu’elle aimait la cour !', { mood: 'joie' }],
      ],
      to: 'rocher',
    },
    degres: {
      say: [
        ['wataru', 'Et demi ?', { mood: 'peur', shot: 'close' }],
        ['enju', 'J’ai visité dix-huit maisons.', { mood: 'peine' }],
      ],
      to: 'rocher',
    },
    rocher: {
      say: [
        ['wataru', 'Et elle tombe quand ?', { mood: 'joie' }],
        ['enju', 'Elle ne tombe pas. Elle est posée sur le rocher. Je suis désolé.', { mood: 'peur' }],
        ['wataru', 'De travers, et pour toujours ? Mais je ne peux rien vendre, avec ça ! Qu’est-ce qu’on fait, dans une maison qui reste ?', { mood: 'peur' }],
        ['hero', 'On y dort.'],
        ['wataru', 'Ah.', { shot: 'wide' }],
        ['wataru', 'Mettez le lit contre le mur du bas. C’est là que je finis, de toute façon.', { mood: 'peine', shot: 'close' }],
        ['wataru', 'Et la bille, gardez-la, vous. Pour savoir où ça penche, maintenant, j’ai mon dos.', { mood: 'joie' }],
      ],
      do: { give: 'bille-iwa', set: 'iwa.bille.remise' },
    },
    a: {
      say: [
        ['wataru', 'Ma bille ! Elle a voyagé. Elle a pris de la valeur.', { mood: 'joie' }],
        ['enju', 'Monsieur Wataru, votre maison… Votre rampe. Vous avez une rampe magnifique.', { mood: 'peur' }],
        ['wataru', 'Et elle penche toute seule !', { mood: 'joie' }],
        ['enju', '{nom}, s’il vous plaît. Moi, je tiens le mouchoir.', { mood: 'peur' }],
      ],
      pick: [
        { text: '[Poser la bille sur le plancher]', to: 'poser' },
        { text: 'Votre maison va tomber.', to: 'tomber' },
      ],
    },
    poser: {
      say: [
        ['wataru', 'Tiens, elle va vers la rue. Elle qui aimait tant la cour.', { mood: 'doute' }],
        ['enju', 'Oui. Le salon aussi.', { mood: 'peine' }],
      ],
      to: 'b',
    },
    tomber: {
      say: [
        ['wataru', 'Tomber, tomber ? Ou tomber à pic ?', { mood: 'joie' }],
        ['enju', 'Par terre, monsieur Wataru.', { mood: 'peine' }],
      ],
      to: 'b',
    },
    b: {
      say: [
        ['enju', 'Dans cent vingt-six jours. En fin de matinée.', { mood: 'peine' }],
        ['wataru', 'Ah.', { shot: 'wide' }],
        ['wataru', 'C’est là que je dors.', { mood: 'peur', shot: 'close' }],
        ['enju', 'Je vous aiderai pour le lit. J’ai mesuré la porte. Il passe, de biais.', { mood: 'peine' }],
        ['wataru', 'Vous êtes sûr de la date ?', { mood: 'doute' }],
        ['enju', 'À la demi-journée près. Je suis désolé.', { mood: 'peine' }],
        ['wataru', 'Ne vous excusez pas, laissez-moi réfléchir. Et vous, gardez cette bille. Il m’en faut une neuve, celle-là en sait trop.', { mood: 'ruse' }],
        ['wataru', '[Il décroche la pancarte, gratte, écrit, souffle sur l’encre.] « Quatre ryôs. Derniers mois. »', { mood: 'joie' }],
        ['hero', 'Et le dernier jour ?'],
        ['wataru', 'Dix. Petit déjeuner compris, servi dans la rue.', { mood: 'joie' }],
      ],
      to: 'autres', do: { give: 'bille-iwa' },
    },
    autres: {
      say: [
        ['wataru', 'Et les autres, vous leur avez dit ?', { mood: 'doute' }],
        ['enju', 'J’ai commencé. « Bonjour, je ».', { mood: 'peine' }],
        ['wataru', 'Donnez-moi la craie. Une mauvaise nouvelle, c’est de la vente, monsieur Enju. On sourit, on parle de la rampe, et on pose la date sur la table.', { mood: 'joie' }],
        ['enju', 'Et s’ils pleurent ?', { mood: 'peur' }],
        ['wataru', 'Vous avez le mouchoir. On commence par le berceau.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
}

// Les quatre mêmes personnes déposent dans les trois versions du vol de la bille.
const temoins = [
  { who: 'wataru', talk: 'iwa.bille.temoin-wataru' },
  { who: 'enju', talk: 'iwa.bille.temoin-enju' },
  { who: 'kinu', talk: 'iwa.bille.temoin-kinu' },
  { who: 'hachiro', talk: 'iwa.bille.temoin-hachiro' },
]

// Quelques points de fouille ne changent pas d'une version à l'autre.
const fournee = { at: L.sechoir, name: 'Fournée de l’année', note: 'Trente-huit, plus une. Celle-là n’est pas sur le bon de commande. Quand on demande à Sayo pour qui elle est, elle va chercher du bois.' }
const tas = { at: L.ferraille, name: 'Tas trié', note: 'Clous avec clous, gonds avec gonds. Dans une bassine, le premier wagonnet, en morceaux gros comme la main. Le ciseau est resté planté dans le dernier.' }
const dessin = { at: L.wagon, name: 'Dessin à la craie', note: 'Sous le châssis, un bonhomme casqué donne la main à un plus court. Il faut se coucher pour le voir, ou mesurer un mètre.' }

export const quests = {
  'iwa.gamelles': {
    kind: 'side', title: 'Payé d’avance', rank: 'D', if: offerte('arrivee'),
    hook: 'Sayo a trente-huit gamelles sur les bras. C’est payé d’avance, comme tous les ans, et il y a un mot de trop sur la commande.',
    from: { who: 'sayo', talk: 'iwa.gamelles.sayo' },
    steps: [
      {
        kind: 'find', if: rendu, goal: 'Va voir ce qui reste dans le hangar de Sayo.',
        spots: [
          fournee,
          { at: L.s4, name: 'Hangar loué', note: 'Il ne reste que des ronds dans la poussière, neuf rangées de trente-huit. On a balayé tout autour. Pas dedans.' },
          { at: L.muretFours, name: 'Dernière vieille', note: 'Une seule n’est pas partie. Sous le fond, un prénom gravé, puis gratté. Quelqu’un l’a repassé à la craie, lettre par lettre. La même main a fait les trois.' },
        ],
      },
      {
        kind: 'find', if: vide, goal: 'Fouille le hangar de Sayo et retourne les vieilles gamelles.',
        spots: [
          fournee,
          { at: L.s4, name: 'Hangar loué', note: 'Neuf piles de trente-huit, une par année. Les araignées ont pris les étages du haut.' },
          { at: L.muretFours, name: 'Fond gratté', note: 'Sous les plus vieilles, un prénom gravé, puis gratté. Une seule main a fait les deux : celle qui a écrit « frais, ne pas toucher » sur le séchoir.' },
        ],
      },
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.guichet, goal: 'Le guichet est fermé. Attends qu’il ouvre, derrière trois personnes qui attendent depuis hier.' },
      { kind: 'talk', who: 'isuzu', talk: 'iwa.gamelles.caisse', at: L.guichet, goal: 'Demande au guichet du conseil qui paie ces repas.' },
      { kind: 'talk', who: 'chisa', talk: 'iwa.gamelles.classe', at: L.ecole, goal: 'Trouve trente-huit bouches. L’école en a presque assez.' },
      {
        kind: 'walk', who: 'chisa', to: L.fours, goal: 'Descends aux fours avec Chisa et toute la classe, sans en perdre.',
        lines: [
          ['chisa', 'Par deux ! Vous trois, là, ça ne fait pas deux.', { mood: 'colère' }],
          ['hero', 'Ils vous obéissent.'],
          ['chisa', 'Eux, oui. Le boulanger, je lui montre du doigt. J’ai mangé des brioches au sésame pendant un an. Je n’aime pas le sésame.', { mood: 'peur' }],
          ['hero', 'Je peux le lui dire.'],
          ['chisa', 'Surtout pas. Il a l’air si content de m’en mettre deux.', { mood: 'peine' }],
          ['chisa', 'On ne lèche pas le mur. Même s’il est tiède.', { mood: 'colère' }],
        ],
      },
      {
        kind: 'trial', game: 'banquet', at: L.fours, goal: 'Aide Sayo à nourrir toute une classe avant que ça refroidisse.',
        with: {
          cook: 'sayo',
          guests: [
            'Sans oignon. L’oignon à côté. Pas si près.',
            'Comme chez ma grand-mère, mais bon.',
            'La même chose que lui, sauf si lui il change.',
            'Je suis allergique au vert. Depuis ce matin.',
            'Bien chaud, mais que je le mange froid, parce que je parle beaucoup.',
          ],
        },
      },
      { kind: 'talk', who: 'sayo', talk: 'iwa.gamelles.sel', at: L.fours, goal: 'Demande à Sayo si le client serait content.' },
    ],
    reward: [{ xp: 80 }, { money: 25 }],
  },
  'iwa.caporal': {
    kind: 'side', title: 'Caporal Biquette', rank: 'D', if: offerteHorsChoix('arrivee'),
    hook: 'Au Bastion, le supérieur de Hachiro a disparu avec le registre. Le signalement comporte des cornes.',
    from: { who: 'hachiro', talk: 'iwa.caporal.hachiro' },
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.guerite, goal: 'On ne cherche pas un caporal pareil dans le noir. Attends le jour à la guérite.' },
      {
        kind: 'find', goal: 'Fouille les quartiers du caporal.',
        spots: [
          { at: L.caporal, name: 'Registre entamé', note: 'Il reste les lettres A à F et une moitié de règlement. Elle a commencé par les punitions.' },
          { at: L.s9, name: 'Lit du caporal', note: 'Fait au carré, jamais défait. Au pied, un seau plein de solde : elle n’a mangé que les enveloppes. Derrière la porte, une capote d’homme, si usée qu’on voit le jour à travers.' },
          { at: L.s8, name: 'Trois poils blancs', note: 'Coincés dans la meurtrière, près d’un tampon encreur renversé. Elle a marché dedans, puis sur tout le courrier de la semaine.' },
        ],
      },
      { kind: 'trial', game: 'hunt', at: L.rempart, goal: 'Rattrape le caporal sur le chemin de ronde, avec le respect dû à son grade.' },
      { kind: 'talk', who: 'hachiro', talk: 'iwa.caporal.dalle', at: L.rempart, goal: 'Aide Hachiro à convaincre sa supérieure de rentrer.' },
      { kind: 'talk', who: 'teppei', talk: 'iwa.caporal.inspection', at: L.caporal, goal: 'Reçois l’inspection de Teppei à la place du caporal.' },
      {
        kind: 'walk', who: 'teppei', at: L.caporal, to: L.bastion, goal: 'Emmène Teppei présenter ses respects.',
        lines: [
          ['teppei', 'Comment salue-t-on une chèvre ?', { mood: 'peur' }],
          ['hero', 'Vous avez bien un numéro pour ça.'],
          ['teppei', 'Les numéros, je les choisis. Les gens se calment, quand il y a un numéro.', { mood: 'peur' }],
          ['hero', 'Et le 114 ?'],
          ['teppei', 'C’est le nombre de marches jusque chez moi.', { mood: 'peine' }],
        ],
      },
      {
        kind: 'find', if: ouvert, goal: 'Pose la main sur les dalles du rempart, et cherche ce que la sienne a de plus.',
        spots: [
          { at: L.bastion, name: 'Dalle du Bastion', note: 'Plus rien. Depuis que ça s’est tu, les gardes marchent sur la pointe des pieds, comme dans une chambre où quelqu’un vient de s’endormir.' },
          { at: L.borne, name: 'Pied de la borne', note: 'Plus rien ici non plus. L’herbe est haute, grasse, et il n’y a toujours pas une trace de sabot.' },
          { at: L.rempart, name: 'Dalle du caporal', note: 'Quatre creux usés dans la pierre, un par sabot, profonds d’un bon doigt. La dalle est encore tiède.' },
        ],
      },
      {
        kind: 'find', if: debout, goal: 'Pose la main sur les dalles du rempart. Finis par celle qu’elle refuse de quitter.',
        spots: [
          { at: L.bastion, name: 'Dalle du Bastion', note: 'Un tremblement régulier, jusque dans le coude. Le drapeau pend. Il n’y a pas de vent.' },
          { at: L.borne, name: 'Pied de la borne', note: 'Ça bourdonne jusque dans les dents. L’herbe est haute, grasse, et il n’y a pas une trace de sabot.' },
          { at: L.rempart, name: 'Dalle du caporal', note: 'Rien. Pas un frisson. Quatre creux y sont usés, un par sabot.' },
        ],
      },
      { kind: 'talk', if: pasRemontes, who: 'hachiro', talk: 'iwa.caporal.sergente', at: L.rempart, goal: 'Annonce à Hachiro s’il est caporal.' },
      { kind: 'talk', if: remontes, who: 'hachiro', talk: 'iwa.caporal.sergente', at: { ...L.puitsMine, name: 'Entrée de la Douce' }, goal: 'Le caporal est à l’entrée de la mine. Rejoins Hachiro, et ne fais pas de bruit.' },
    ],
    reward: [{ xp: 80 }, { money: 25 }],
  },
  'iwa.signes': {
    kind: 'side', title: 'Votre chèvre est en feu', rank: 'D', if: offerte('dogo'),
    hook: 'Chisa apprend à parler avec les mains. Elle dit que c’est pour l’école. Elle a rougi avant de le dire.',
    from: { who: 'chisa', talk: 'iwa.signes.chisa' },
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.ecole, goal: 'Des mains, la nuit, ça ne dit plus rien. Attends le jour près de la classe.' },
      { kind: 'talk', who: 'mitsu', talk: 'iwa.signes.lecon', at: L.etabli, goal: 'Assiste à une leçon de mains de Mitsu et Kota.' },
      { kind: 'trial', game: 'mudra', at: L.ecole, goal: 'Répète les six phrases avec Chisa, sans rire.' },
      { kind: 'talk', who: 'chisa', talk: 'iwa.signes.miroir', at: L.ecole, goal: 'Dis à Chisa ce que tu penses de sa déclaration.' },
      { kind: 'talk', who: 'dogo', talk: 'iwa.signes.dogo', at: L.dogo, goal: 'Sonde Dôgo, l’air de rien. Il lit sur les lèvres : choisis bien tes mots.' },
      { kind: 'wait', hour: 1, at: L.s7, goal: 'Attends le soir sur le banc des apprentis.' },
      {
        kind: 'walk', who: 'chisa', to: L.dalles, goal: 'Fais faire un détour à Chisa. Un long.',
        lines: [
          ['chisa', 'On passe devant chez lui, et on ne s’arrête pas. Pour voir.', { mood: 'peur' }],
          ['hero', 'On vient de le faire.'],
          ['chisa', 'Encore une fois, mais moi à gauche. Je suis mieux à gauche.', { mood: 'doute' }],
          ['hero', 'Il s’est coiffé.'],
          ['chisa', 'Oh, non. Je rentre.', { mood: 'peur' }],
          ['hero', 'Chez vous, c’est de l’autre côté.'],
          ['chisa', 'Je sais très bien où c’est.', { mood: 'peur' }],
        ],
      },
      { kind: 'talk', who: 'dogo', talk: 'iwa.signes.soir', at: L.dogo, goal: 'Conduis Chisa jusqu’à la cour de Dôgo.' },
    ],
    reward: [{ xp: 80 }, { money: 25 }],
  },
  'iwa.testament': {
    kind: 'side', title: 'Mourir sérieusement', rank: 'D', if: offerte('arrivee'),
    hook: 'Mokichi se meurt et cherche quelqu’un pour porter ses legs. Il a une mine superbe.',
    from: { who: 'mokichi', talk: 'iwa.testament.mokichi' },
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.mokichi, goal: 'Mokichi veut bien mourir, mais de jour, qu’on voie quelque chose. Attends le matin à sa porte.' },
      { kind: 'trial', game: 'escort', at: L.marche, goal: 'Traverse la ville avec l’urne de Mokichi sans perdre un seul radis.' },
      { kind: 'talk', who: 'sayo', talk: 'iwa.testament.sayo', at: L.poterie, goal: 'Remets l’urne à Sayo.' },
      { kind: 'talk', who: 'tetsuma', talk: 'iwa.testament.tetsuma', at: L.loges, goal: 'Porte à Tetsuma ce que Mokichi lui a promis par lettre.' },
      { kind: 'talk', who: 'isuzu', talk: 'iwa.testament.isuzu', at: L.conseil, goal: 'Lis à Isuzu la part qui lui revient.' },
      { kind: 'wait', hour: 1, at: L.mokichi, goal: 'Laisse les héritiers défiler chez Mokichi jusqu’au soir.' },
      { kind: 'talk', who: 'mokichi', talk: 'iwa.testament.chaise', at: L.mokichi, goal: 'Vois si Mokichi a survécu à toutes ces visites.' },
    ],
    reward: [{ xp: 70 }, { money: 20 }],
  },
  'iwa.defaite': {
    kind: 'side', title: 'Perdre proprement', rank: 'C', if: offerte('dogo'),
    hook: 'Tetsuma n’a jamais perdu un combat. Il cherche quelqu’un d’assez poli pour l’aider.',
    from: { who: 'tetsuma', talk: 'iwa.defaite.tetsuma' },
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.loges, goal: 'On ne perd pas la nuit : personne ne regarde. Attends le jour près des loges.' },
      { kind: 'talk', who: 'isuzu', talk: 'iwa.defaite.isuzu', at: L.juge, goal: 'Demande à Isuzu d’arbitrer. Elle a déjà dit non.' },
      { kind: 'trial', game: 'tournoi', at: L.arene, goal: 'Bats Tetsuma à un jeu de foire, un seul, devant témoins.', with: { rival: 'tetsuma', stands: ['bras', 'tambour', 'anneaux'] } },
      { kind: 'talk', who: 'wataru', talk: 'iwa.defaite.cote', at: L.gradins, goal: 'Quelqu’un vend des places au premier rang. Va voir ce que tu vaux.' },
      { kind: 'fight', foe: 'iwa.tetsuma', at: L.arene, goal: 'Bats Tetsuma pour de vrai.' },
      { kind: 'wait', hour: 1, at: L.gradins, goal: 'Laisse les gradins se vider. Tetsuma ne veut pas qu’on range le sable.' },
      { kind: 'wait', hour: 0, at: L.gradins, goal: 'Reviens au matin voir comment se réveille un vaincu.' },
      { kind: 'talk', who: 'tetsuma', talk: 'iwa.defaite.file', at: L.arene, goal: 'Remonte la file jusqu’à Tetsuma.' },
    ],
    reward: [{ xp: 100 }, { money: 40 }],
  },
  'iwa.koto': {
    kind: 'side', title: 'Trois cordes', rank: 'C', if: offerteHorsChoix('dogo'),
    hook: 'On offre une fortune à Kinu pour un vieux koto. Elle a dit oui, puis non, dans la même phrase.',
    from: { who: 'kinu', talk: 'iwa.koto.kinu' },
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.koto, goal: 'Kinu ne cherche rien, et surtout pas la nuit. Attends le jour devant la boutique.' },
      {
        kind: 'find', goal: 'Retrouve les dix cordes que Kinu jure n’avoir jamais perdues.',
        spots: [
          { at: L.s11, name: 'Paniers ficelés', note: 'Quatre cordes de soie nouées autour des paniers. Coupées net, à la même longueur, en une seule fois.' },
          { at: L.epices, name: 'Fil à gingembre', note: 'L’épicier tranche son gingembre avec une corde de koto. Kinu la lui a donnée. Donnée. Il a cru qu’elle était malade.' },
          { at: L.s12, name: 'Corde à linge', note: 'Cinq cordes tressées, deux chemises. La voisine était là quand Kinu les a distribuées : « Elle disait que trois, ça suffit pour se faire entendre. »' },
        ],
      },
      { kind: 'trial', game: 'music', at: L.koto, goal: 'Joue l’air de Kinu, sur ses trois cordes et pas une de plus.' },
      { kind: 'talk', who: 'kinu', talk: 'iwa.koto.sol', at: L.koto, goal: 'Rends les cordes à Kinu. Kota écoute à la porte depuis un moment.' },
      {
        kind: 'walk', who: 'kinu', to: L.banc, goal: 'Porte le koto avec Kinu jusqu’au rendez-vous.',
        lines: [
          ['kinu', 'Elle est à vendre, ta clochette ?', { mood: 'ruse' }],
          ['hero', 'Non.'],
          ['kinu', 'Cinquante.'],
          ['hero', 'Non.'],
          ['kinu', 'Comment tu fais ? Tu as à peine bougé le menton.', { mood: 'doute' }],
          ['kinu', 'Non. Comme ça ? Non. Non !', { mood: 'peur' }],
          ['hero', 'Moins fort. Et ne souriez pas.'],
          ['kinu', 'J’ai vendu le lit de ma mère avec ce sourire.', { mood: 'peine' }],
        ],
      },
      { kind: 'talk', who: 'wataru', talk: 'iwa.koto.vente', at: L.banc, goal: 'Assiste à la vente, tout près de Kinu.' },
      {
        kind: 'find', if: remontes, goal: 'Rapporte le koto à la boutique, par le bout lourd.',
        spots: [{ at: L.koto, name: 'Étiquette neuve', note: '« Pas à vendre. Se joue à plusieurs. Taper dans le blanc. » Quelqu’un a déjà posé une chaise devant.' }],
      },
      {
        kind: 'find', if: pasRemontes, goal: 'Rapporte le koto à la boutique, par le bout lourd.',
        spots: [{ at: L.koto, name: 'Étiquette neuve', note: '« Pas à vendre. » Dessous, plus petit, d’une encre encore fraîche : « Proposer quand même. »' }],
      },
    ],
    reward: [{ xp: 90 }, { money: 30 }],
  },
  'iwa.wagon': {
    kind: 'side', title: 'Fondre ou pas', rank: 'C', if: offerte('carte'),
    hook: 'Yone doit fondre un wagonnet. Le fourneau est chaud, le charbon est sec, et elle a encore éteint.',
    from: { who: 'yone', talk: 'iwa.wagon.yone' },
    steps: [
      {
        kind: 'find', if: rendu, goal: 'Examine le wagonnet, dessus, dessous, et ce qu’il y a autour.',
        spots: [
          tas,
          { at: L.crochets, name: 'Dernier crochet', note: 'Trente-huit vestes. La dernière est boutonnée jusqu’en haut. Devant, le sol garde deux creux. C’est la pointure de Yone.' },
          dessin,
        ],
      },
      {
        kind: 'find', if: vide, goal: 'Examine le wagonnet, dessus, dessous, et ce qu’il y a autour.',
        spots: [
          tas,
          { at: L.crochets, name: 'Dernier crochet', note: 'Trente-huit crochets vides, astiqués comme de l’argenterie. Devant le dernier, le sol garde deux creux. C’est la pointure de Yone.' },
          dessin,
        ],
      },
      { kind: 'talk', who: 'yone', talk: 'iwa.wagon.craie', at: L.wagon, goal: 'Montre à Yone ce qu’il y a sous le wagonnet.' },
      { kind: 'wait', hour: 2, at: L.wagon, goal: 'Attends la charrette des frères Kanamono, à la nuit.' },
      { kind: 'trial', game: 'defend', at: L.wagon, goal: 'Garde le wagonnet sur son rail.' },
      { kind: 'fight', foe: 'iwa.recuperateurs', with: ['iwa.kanamono'], at: L.ferraille, goal: 'Les frères Kanamono sont descendus de la charrette. Explique-leur que ce n’est pas de la ferraille.' },
      { kind: 'talk', who: 'yone', talk: 'iwa.wagon.feu', at: L.forge, goal: 'Rejoins Yone devant le feu. Elle n’a plus d’excuse.' },
      { kind: 'wait', hour: 0, at: L.forge, goal: 'Laisse-la travailler jusqu’au matin.' },
      { kind: 'talk', who: 'yone', talk: 'iwa.wagon.initiales', at: L.forge, goal: 'Viens voir ce que Yone en a fait.' },
    ],
    reward: [{ xp: 100 }, { money: 35 }],
  },
  'iwa.bille': {
    kind: 'side', title: 'La maison à billes', rank: 'C', if: offerteHorsChoix('carte'),
    hook: 'On a volé la bille de Wataru. C’est une bille ordinaire. Il en parle comme de quelqu’un, et il a ses raisons.',
    from: { who: 'wataru', talk: 'iwa.bille.wataru' },
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.penchee, goal: 'La nuit, Wataru ne fait pas visiter. Attends le jour devant chez lui.' },
      {
        kind: 'find', if: penche, goal: 'Fais la visite complète de la Maison qui Roule.',
        spots: [
          { at: L.penchee, name: 'Soucoupe vide', note: 'La bille y dormait sur un carré de velours. On a brossé le velours et on l’a recentré au millimètre.' },
          { at: L.fissure, name: 'Douze cales', note: 'Glissées sous le mur, de plus en plus épaisses. Wataru a doré la dernière. Sur la brochure, c’est « le balcon ».' },
          { at: L.neuf, name: 'Façade', note: 'Hier, la maison penchait côté cour. Ce matin, elle regarde chez la voisine. La voisine a fermé ses volets.' },
        ],
      },
      {
        kind: 'find', if: grave, goal: 'Fais la visite, gratuite, d’une maison qui ne penche plus.',
        spots: [
          { at: L.penchee, name: 'Soucoupe vide', note: 'Un carré de velours, au milieu exact du salon. Tout autour, des marques de genoux : des gens ont attendu là qu’elle se décide.' },
          { at: L.fissure, name: 'Poutres neuves', note: 'Du chêne tous les deux pas. Wataru a cloué ses douze vieilles cales au-dessus, en rang, comme des poissons dont il serait fier.' },
          { at: L.neuf, name: 'Façade', note: 'Droite comme un i. La voisine a rouvert ses volets. Elle ne sait plus quoi surveiller, elle s’est mise au tricot.' },
        ],
      },
      {
        kind: 'find', if: ouvert, goal: 'Fais le tour de ce qui reste à Wataru.',
        spots: [
          { at: L.neuf, name: 'Pancarte', note: 'Plantée dans la terre retournée, au bord des poireaux : « Ici, salon. Attention à la marche. » Il n’y a plus de marche.' },
          { at: L.fissure, name: 'Seuil', note: 'Le seuil est resté. Il ne mène nulle part. Quelqu’un l’a balayé ce matin.' },
          { at: L.penchee, name: 'Soucoupe vide', note: 'Chez le voisin, au pied d’un matelas. La bille y dormait sur un carré de velours. On a brossé le velours et on l’a recentré au millimètre.' },
        ],
      },
      {
        kind: 'trial', if: penche, game: 'enquete', at: L.penchee, goal: 'Découvre qui a pris la bille, et pourquoi la maison a tourné.',
        with: {
          question: 'Qui a pris la bille de Wataru ?',
          witnesses: temoins,
          clues: [
            { id: 'craie', at: L.fissure, name: 'Trait de craie daté', note: 'Au ras du mur, une marque par mois, soulignée à la règle. La dernière dit « cette nuit, 3 h 04 ». Le trois a tremblé.' },
            { id: 'sacoche', at: L.s12, name: 'Sacoche oubliée', note: 'Un compas, un mouchoir plié en huit, et la bille, emmitouflée comme un œuf. Le rabat porte un mot : « Pardon. »' },
            { id: 'ticket', at: L.penchee, name: 'Ticket numéro zéro', note: 'Les tickets de Wataru commencent au un. Celui-ci, écrit à la plume fine, attend sous le paillasson avec deux ryôs.' },
          ],
          lies: [
            { who: 'wataru', clue: 'craie', reply: 'Bon. Elle glisse d’un doigt par mois. Mais je le dis aux visiteurs ! Revenez dans un mois, ce sera encore mieux.' },
            { who: 'hachiro', clue: 'craie', reply: 'Trois heures, oui. Une lanterne est entrée chez Wataru. J’ai consulté ma supérieure. Elle a bêlé. J’ai interprété.' },
            { who: 'enju', clue: 'ticket', reply: 'On n’entre pas sans payer. Il dormait, j’ai fait le ticket moi-même. J’ai seulement touché les murs. Et le plancher. Un peu le plafond.' },
          ],
          culprits: [
            { who: 'wataru', text: 'Il l’a cachée lui-même, pour qu’on parle de sa maison.' },
            { who: 'kota', text: 'Il ramasse tout ce qui fait du bruit en roulant.' },
            { who: 'hachiro', text: 'Il n’a rien vu, et il en est un peu trop fier.' },
            { who: 'enju', text: 'Il connaît par cœur une maison où il n’est jamais entré.' },
          ],
          truth: 'enju',
        },
      },
      {
        kind: 'trial', if: grave, game: 'enquete', at: L.penchee, goal: 'Découvre qui a pris une bille qui ne roulait plus.',
        with: {
          question: 'Qui a pris une bille qui ne roulait plus ?',
          witnesses: temoins,
          clues: [
            { id: 'craie', at: L.fissure, name: 'Traits de craie datés', note: 'Au ras du mur, une marque par nuit depuis les travaux. Toutes au même endroit. La dernière, à 3 h 04, a été repassée six fois.' },
            { id: 'sacoche', at: L.s12, name: 'Sacoche oubliée', note: 'Un compas, un mouchoir plié en huit, et la bille, emmitouflée comme un œuf. Dans le carnet : « Escalier, roule. Place, roule. Donc, ce n’est pas elle. »' },
            { id: 'ticket', at: L.penchee, name: 'Ticket numéro zéro', note: 'La visite est gratuite. Quelqu’un a quand même glissé deux ryôs sous le paillasson, avec un ticket écrit de sa main, à la plume fine.' },
          ],
          lies: [
            { who: 'wataru', clue: 'craie', reply: 'Bon. Je me relève la nuit pour la regarder ne pas bouger. Mais les traits, ce n’est pas moi. Moi, je ne sais tracer que des prix.' },
            { who: 'hachiro', clue: 'craie', reply: 'Trois heures, oui. Une lanterne est entrée chez Wataru. J’ai consulté ma supérieure. Elle a bêlé. J’ai interprété.' },
            { who: 'enju', clue: 'ticket', reply: 'On n’entre pas sans payer, même quand c’est gratuit. J’ai seulement touché les murs. Ils n’ont pas bougé. J’ai recommencé.' },
          ],
          culprits: [
            { who: 'wataru', text: 'Il l’a cachée lui-même, pour qu’il se passe enfin quelque chose.' },
            { who: 'kota', text: 'Il ramasse tout ce qui fait du bruit en roulant.' },
            { who: 'hachiro', text: 'Il n’a rien vu, et il en est un peu trop fier.' },
            { who: 'enju', text: 'Il connaît par cœur une maison où il n’est jamais entré.' },
          ],
          truth: 'enju',
        },
      },
      {
        kind: 'trial', if: ouvert, game: 'enquete', at: L.penchee, goal: 'Découvre qui prend une bille à un homme qui n’a plus qu’elle.',
        with: {
          question: 'Qui a pris la bille de Wataru ?',
          witnesses: temoins,
          clues: [
            { id: 'craie', at: L.fissure, name: 'Trait de craie daté', note: 'Au ras du plancher du voisin : une date, 3 h 04, et un grand zéro. En dessous, très petit, souligné deux fois : « Le pauvre. »' },
            { id: 'sacoche', at: L.s12, name: 'Sacoche oubliée', note: 'Un compas, un mouchoir plié en huit, et la bille, emmitouflée comme un œuf. Dans le carnet, dix-huit adresses, dix-huit pentes. Toutes sont barrées, sauf la dernière.' },
            { id: 'ticket', at: L.penchee, name: 'Ticket numéro zéro', note: 'Wataru ne vend plus de tickets. Quelqu’un en a fait un quand même, à la plume fine, et l’a laissé sous la soucoupe avec deux ryôs.' },
          ],
          lies: [
            { who: 'wataru', clue: 'craie', reply: 'Bon. Je ne dormais pas. Je fais semblant, pour le voisin. J’ai vu une lampe, et j’ai fermé les yeux plus fort.' },
            { who: 'hachiro', clue: 'craie', reply: 'Trois heures, oui. Une lanterne est entrée chez le voisin. J’ai consulté ma supérieure. Elle a bêlé. J’ai interprété.' },
            { who: 'enju', clue: 'ticket', reply: 'On n’entre pas sans payer. Il dormait, j’ai fait le ticket moi-même. J’ai seulement touché le plancher. Et la couverture. Il faisait froid.' },
          ],
          culprits: [
            { who: 'wataru', text: 'Il l’a perdue exprès, pour avoir quelque chose à chercher.' },
            { who: 'kota', text: 'Il ramasse tout ce qui fait du bruit en roulant.' },
            { who: 'hachiro', text: 'Il n’a rien vu, et il en est un peu trop fier.' },
            { who: 'enju', text: 'Il parle d’une bille avant qu’on lui en parle.' },
          ],
          truth: 'enju',
        },
      },
      { kind: 'talk', who: 'enju', talk: 'iwa.bille.enju', at: L.cartes, goal: 'Demande à Enju ce qu’il fait la nuit chez les autres.' },
      {
        kind: 'walk', if: grave, who: 'enju', to: L.neuf, goal: 'Accompagne Enju au Quartier Neuf. Il répète.',
        lines: [
          ['enju', '« Monsieur Wataru, votre maison ne tombera pas. » C’est brutal, non ?', { mood: 'peur' }],
          ['hero', 'C’est une bonne nouvelle.'],
          ['enju', 'Je n’en ai jamais donné. On fait quelle tête ?', { mood: 'doute' }],
          ['hero', 'Pas celle-là.'],
          ['enju', 'S’il pleure, j’ai un mouchoir. Trente et un sur trente.', { mood: 'peur' }],
          ['hero', 'Il ne va pas pleurer.'],
          ['enju', 'C’est surtout pour moi.', { mood: 'peine' }],
        ],
      },
      {
        kind: 'walk', if: ouvert, who: 'enju', to: L.neuf, goal: 'Accompagne Enju à la dix-huitième maison. Il répète.',
        lines: [
          ['enju', '« Monsieur Wataru, je vous ai trouvé un trou. » Non. Un toit. « Un toit. »', { mood: 'peur' }],
          ['hero', 'C’est bien, un toit.'],
          ['enju', 'Après, il va demander combien de temps ça tient. Tout le monde demande.', { mood: 'peur' }],
          ['hero', 'Et ça tient combien de temps ?'],
          ['enju', 'Je n’ai pas de chiffre. J’ai cherché toute la nuit. Elle ne tombe pas.', { mood: 'doute' }],
          ['hero', 'Alors dites-lui ça.'],
          ['enju', 'Sans chiffre ? Devant des gens ?', { mood: 'peur' }],
        ],
      },
      {
        kind: 'walk', if: penche, who: 'enju', to: L.neuf, goal: 'Accompagne Enju au Quartier Neuf. Il répète.',
        lines: [
          ['enju', '« Monsieur Wataru, votre maison a de l’avenir. » C’est exact. Cent vingt-six jours.', { mood: 'peur' }],
          ['hero', 'Plus court.'],
          ['enju', '« Monsieur Wataru, bonjour. » Ça, c’est bien. Ensuite je m’évanouis.', { mood: 'doute' }],
          ['hero', 'Donnez-lui la date, c’est tout.'],
          ['enju', 'S’il pleure, j’ai un mouchoir. Pour les autres cas, je n’ai rien prévu.', { mood: 'peur' }],
          ['hero', 'Vous êtes en train de le mesurer.'],
          ['enju', 'Trente et un sur trente. Il n’est pas carré. Même lui.', { mood: 'peine' }],
        ],
      },
      {
        kind: 'find', if: ouvert, goal: 'Inspecte la dix-huitième maison avec Enju.',
        spots: [
          { at: L.neuf, name: 'Rangs de poireaux', note: 'Un piquet par maison disparue. Sur chacun, un nom et une nouvelle adresse, à la plume fine. Un seul piquet n’a pas encore d’adresse.' },
          { at: L.s12, name: 'Clé dans un mouchoir', note: 'Il l’a cachée sous la troisième marche, avec un mot : « Au cas où je n’oserais pas. »' },
          { at: L.fissure, name: 'Plancher de la remise', note: 'Quatre degrés et demi, tracés à la craie. À l’endroit où il écrit toujours une date, il a dessiné une loutre.' },
        ],
      },
      { kind: 'talk', if: ouvert, who: 'wataru', talk: 'iwa.bille.prix', at: L.fissure, goal: 'Rends la bille à Wataru, sur un plancher de travers.' },
      {
        kind: 'find', if: grave, leave: true, goal: 'Regarde ce qu’Enju a effacé, au bas des autres murs.',
        spots: [
          { at: L.neuf, name: 'Volets verts', note: 'La date à la craie est barrée. Derrière les volets, quelqu’un chante faux au-dessus d’un berceau. Le mur ne bouge pas.' },
          { at: L.s12, name: 'Escalier neuf', note: 'Il avait effacé la date. Les enfants l’ont récrite un peu plus loin : il leur manquait une case pour la marelle.' },
          { at: L.fissure, name: 'Fond de la ruelle', note: 'Devant chaque seuil, deux genoux dans la poussière. Sur la dernière porte, il a fini sa phrase : « Bonjour, je crois que ça va. »' },
        ],
      },
      {
        kind: 'find', if: penche, leave: true, goal: 'Regarde ce qu’Enju n’a dit à personne, au bas des autres murs.',
        spots: [
          { at: L.neuf, name: 'Volets verts', note: 'Un trait de craie, une date. Cette maison-là a jusqu’à l’automne. On est en train d’y monter un berceau.' },
          { at: L.s12, name: 'Escalier neuf', note: 'Même trait, même écriture. Des enfants ont ajouté un soleil et une marelle, et sautent par-dessus la date.' },
          { at: L.fissure, name: 'Fond de la ruelle', note: 'Devant chaque seuil, deux genoux dans la poussière. Sur la dernière porte, il a commencé un mot à la craie : « Bonjour, je ».' },
        ],
      },
      { kind: 'talk', if: debout, who: 'wataru', talk: 'iwa.bille.prix', at: L.penchee, goal: 'Rends la bille à Wataru, et aide Enju à finir sa phrase.' },
    ],
    reward: [{ xp: 100 }, { money: 40 }],
  },
}
