// Les retours au village. Après une cloche : cent douze colis payés d'avance.
// Après deux : un vol autorisé, puis la seule signature qu'Isao refuse de donner.
import { PISTE } from './stade.js'

const village = (x, z, name, more) => ({ site: 'konoha', x, z, name, ...more })
const quartier = (ward, ahead, side, name, more) => ({ site: 'konoha', ward, ahead, side, name, ...more })
// La cloche du port se tait une quête avant que Nao descende du navire.
const naoRentre = { done: 'kiri.debarquer' }

export const people = {
  'coeur.benzo': {
    name: 'Benzo', role: 'Ancien trieur, chauffeur des bains', at: quartier('bath', -3, 12, 'Chaufferie des bains'), body: { kind: 7, seed: 52 },
    if: { flag: 'feuille.routes' },
    voice: 'Donne le poids des gens avant de dire bonjour. Triche à tous les jeux, jamais sur une balance.',
    chat: [{ if: { all: [{ done: 'coeur.feuilles' }, { not: { is: ['coeur.fin', 'porter'] } }] }, talk: 'coeur.benzo.apres' }, { talk: 'coeur.benzo.poids' }],
  },
  'coeur.tane': {
    name: 'Tane', role: 'Veilleuse de la tour', at: village(-2.2, -28, 'Guérite de la tour'), body: { kind: 0, seed: 53 },
    if: { rank: 1 },
    voice: 'Enrhumée toute l’année, se mouche en guise de sommation. Très fière de n’avoir jamais attrapé personne.',
    chat: [{ if: { all: [{ done: 'coeur.examen' }, { not: { is: ['coeur.fin', 'porter'] } }] }, talk: 'coeur.tane.apres' }, { talk: 'coeur.tane.garde' }],
  },
}

export const talks = {
  // Conversations hors quête
  'coeur.benzo.poids': { who: 'coeur.benzo', start: 'a', nodes: {
    a: { say: [['coeur.benzo', 'Fagot sec, onze kilos. Fagot mouillé, treize. Un client qui trouve l’eau trop chaude, ça ne pèse rien, mais ça prend une place folle.', { mood: 'ruse' }]] },
  } },
  'coeur.benzo.apres': { who: 'coeur.benzo', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.benzo', 'J’ai reçu une burette d’huile du relais, sans un mot. Cent quatre-vingts grammes. C’est la plus longue lettre que Kaede m’ait écrite.', { mood: 'joie', if: { is: ['benzo.balance', 'dire'] } }],
        ['coeur.benzo', 'La balance te remercie. Elle ne sait pas signer, alors je transmets.', { mood: 'ruse', if: { is: ['benzo.balance', 'taire'] } }],
      ],
    },
  } },
  'coeur.tane.garde': { who: 'coeur.tane', start: 'a', nodes: {
    a: { say: [['coeur.tane', 'Je garde l’entrée. Le reste de la tour se garde tout seul, il a des escaliers.', { mood: 'joie' }]] },
  } },
  'coeur.tane.apres': { who: 'coeur.tane', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.tane', 'Je te salue, maintenant, c’est dans le règlement. Attends, je me mouche d’abord. Voilà. Salut.', { mood: 'joie', if: { rank: 2 } }],
        ['coeur.tane', 'Ton mouchoir est au coffre. C’est mon seul objet de valeur. Je n’ai jamais rien gardé d’aussi près.', { mood: 'joie', if: { is: ['tane.nuit', 'mouchoir'] } }],
        ['coeur.tane', 'Hier, j’ai monté onze tasses, pour voir. Quelqu’un a toussé derrière la porte jusqu’à ce que je redescende chercher la douzième.', { mood: 'peur', if: { is: ['tane.nuit', 'tasse'] } }],
      ],
    },
  } },

  // 1 cloche : les feuilles de route
  'coeur.kaede.souches': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Un. Voilà, le compte y est. Pose ton sac, il penche.', { mood: 'joie' }],
        ['kaede', 'Une cloche s’est tue, quelque part. Ici, rien n’a bougé. La treizième clé est au mur et personne ne la réclame.', { mood: 'doute', if: { all: [{ not: naoRentre }, { not: { bells: 2 } }] } }],
        ['kaede', 'Les cloches se taisent, et ici rien ne bouge. La treizième clé est au mur et personne ne la réclame.', { mood: 'doute', if: { all: [{ not: naoRentre }, { bells: 2 }] } }],
        ['kaede', 'La treizième clé est sortie du mur. Son garçon me dit bonjour comme si on se connaissait. Hier, j’ai failli répondre pareil.', { mood: 'peine', if: naoRentre }],
        ['kaede', 'Quand je ne comprends pas, je fais l’inventaire. Regarde ce qui dormait sous les bâches de l’hiver.'],
        ['hero', 'Des feuilles de route. Il ne reste que les souches.'],
        ['kaede', 'Cent douze colis pour un seul client. Aucun nom, nulle part. Fumi s’est arrêtée de compter à quarante. Moi, je n’ai pas réussi à m’arrêter.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Qu’est-ce qu’on envoyait ?', to: 'quoi' },
        { text: 'Combien ça a coûté ?', to: 'combien' },
      ],
    },
    quoi: { say: [['kaede', 'Un bonnet. Une pipe. Une pantoufle, une seule. Rien qui se vende. Que des choses qu’on a sur soi.', { mood: 'peine' }]], to: 'fin', do: { set: ['coeur.souches', 'contenu'] } },
    combien: { say: [['kaede', 'Trente-sept ryôs la course. Il en a laissé quarante, cent douze fois, sans jamais reprendre sa monnaie. Je connais les clients. Personne ne fait ça.', { mood: 'doute' }]], to: 'fin', do: { set: ['coeur.souches', 'prix'] } },
    fin: { say: [['kaede', 'Les souches d’un côté, les talons de l’autre. Il me faut tes yeux. Les miens relisent la même depuis midi et ils commencent à inventer.', { mood: 'épuisé' }]] },
  } },
  'coeur.kaede.gourde': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Cent onze en une semaine, il y a dix ans. Et la dernière, partie la veille de la nuit des cloches.'],
        ['kaede', '« Une gourde de courrier, cabossée. » À la ligne du nom, le papier est blanc. L’encre est partie. La bosse est restée.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Nao l’a cherchée toute la semaine. Il accusait les canards de Heita.', { mood: 'peine' }],
        ['kaede', 'Il est dans la cour. Je ne lui ai pas montré la souche. Je ne sais pas annoncer ça à quelqu’un que je viens de rencontrer.', { mood: 'peine', if: naoRentre }],
        ['hero', 'Rokuro a vu des gants blancs payer d’avance.', { if: { flag: 'gants.connus' } }],
        ['kaede', 'Des gants, ça se loue à la journée. Je veux celui qui paie les gants.', { mood: 'colère', if: { flag: 'gants.connus' } }],
        ['kaede', 'La bosse, c’est moi. Je l’ai tamponnée ici, sur ce comptoir, et j’ai dit « bon voyage ». À une gourde. Avec le sourire et le reçu.', { mood: 'colère', shot: 'close' }],
        ['shinobi.kakashi', 'Kaede, qui a signé le reçu à l’autre bout ?'],
        ['kaede', 'Personne. Les reçus revenaient pliés, le cachet intact.'],
        ['shinobi.kakashi', 'Voilà le trajet à refaire, {nom}. Celui du papier qui revient. On oublie souvent de surveiller le retour.', { mood: 'doute' }],
        ['kaede', 'Trois souches ont gardé leur adresse de départ. Va voir ce qu’il y a, à la place. Et vas-y doucement avec les voisins. Ils ne savent pas qu’ils ont un trou à côté d’eux.'],
      ],
    },
  } },
  'coeur.mio.glouglou': { who: 'mio', start: 'a', nodes: {
    a: {
      say: [
        ['mio', 'Tu cherches une gourde ? J’en ai une dans l’oreille.'],
        ['mio', 'Le soir, dans l’escalier. Glou, glou, glou, puis la porte. Ça s’est arrêté juste avant que tout le monde dorme bien.', { mood: 'doute' }],
        ['mio', 'J’ai essayé avec la théière. Ça fait glou, mais ça ne monte pas les marches.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Je te la rapporterai.', to: 'rapporter' },
        { text: 'Refais-moi le bruit.', to: 'bruit' },
      ],
    },
    rapporter: { say: [['mio', 'Et si elle ne fait plus glou ? Alors rapporte-la quand même. On mettra de l’eau.']], do: [{ set: ['mio.gourde', 'promesse'] }, { bond: ['mio', 1] }] },
    bruit: { say: [['mio', 'Glou, glou, glou. Tu ris. C’est bien, il fallait rire au troisième.', { mood: 'joie' }]], do: [{ set: ['mio.gourde', 'bruit'] }, { bond: ['mio', 1] }] },
  } },
  'coeur.benzo.defi': { who: 'coeur.benzo', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.benzo', 'Un sac et demi de riz, dont un bon kilo de soucis. Toi, tu viens du relais. J’y ai trié vingt ans. L’œil reste, c’est le dos qui démissionne.', { mood: 'ruse' }],
        ['hero', 'Cent onze colis en une semaine. Vous vous en souvenez ?'],
        ['coeur.benzo', 'Je me souviens de tout ce qui se pèse. Mais chez moi, une histoire, ça se gagne. Les anneaux, les lanternes, le bras de fer.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Et si je perds ?', to: 'perds' },
        { text: 'Vous avez une tête à tricher.', to: 'triche' },
      ],
    },
    perds: { say: [['coeur.benzo', 'Tu charries mon bois jusqu’à dimanche. J’ai déjà choisi la brouette. Le dernier qui a perdu a fini par épouser ma fille.', { mood: 'joie' }]], do: { set: ['benzo.jeu', 'perds'] } },
    triche: { say: [['coeur.benzo', 'Aux jeux, toujours. Sur une balance, jamais. Il faut bien que les gens sachent où me trouver honnête.', { mood: 'ruse' }]], do: { set: ['benzo.jeu', 'triche'] } },
  } },
  'coeur.benzo.histoire': { who: 'coeur.benzo', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.benzo', 'La brouette va être très déçue.', { mood: 'épuisé', if: { is: ['benzo.jeu', 'perds'] } }],
        ['coeur.benzo', 'Tu as surveillé mes mains du début à la fin. C’est vexant. C’est professionnel, mais c’est vexant.', { mood: 'épuisé', if: { is: ['benzo.jeu', 'triche'] } }],
        ['coeur.benzo', 'Et pas une faute. Mon gendre en parlera ce soir, et mon gendre ne parle pas.', { mood: 'joie', if: { is: ['epreuve.coeur.feuilles', 3] } }],
        ['coeur.benzo', 'Tes colis. Du vieux, du porté, du reprisé. Je pesais, je n’ouvrais pas. Mais une pantoufle toute seule, ça se sent à travers le papier.', { mood: 'peine' }],
        ['coeur.benzo', 'Le bonnet était encore tiède. Je me suis dit : voilà un client pressé. Je me suis dit ça, et j’ai tamponné.', { mood: 'peine', if: { is: ['coeur.souches', 'contenu'] } }],
        ['coeur.benzo', 'Trois ryôs de trop à chaque fois. Je les ai tous remis dans la caisse. Cent onze fois. Personne ne m’a jamais dit bravo.', { mood: 'ruse', if: { is: ['coeur.souches', 'prix'] } }],
        ['hero', 'Qui les déposait ?'],
        ['coeur.benzo', 'Des gants blancs. Et un petit mot pour le trieur, toujours le même. J’en ai gardé un, il cale le pied de ma balance.', { mood: 'doute' }],
        ['hero', '« Merci. Gardez la monnaie. »'],
        ['coeur.benzo', 'Penche-le vers le four. Tu vois, l’encre brille. On dirait un fond de rivière.', { mood: 'doute', shot: 'close' }],
      ],
      to: 'plis', do: { give: 'mot-merci' },
    },
    plis: {
      say: [
        ['coeur.benzo', 'Et une semaine avant les colis, il y a eu les plis. Cinq, même cire, même poids au gramme près. Ta patronne les a portés elle-même. Elle courait bien, à l’époque.'],
        ['hero', 'Elle savait ce qu’il y avait dedans ?'],
        ['coeur.benzo', 'Elle n’a pas demandé. Moi non plus. C’était un relais très bien tenu.', { mood: 'peine' }],
        ['coeur.benzo', 'Dis. La balance, derrière la bassine. Elle vient de là-bas. Tu comptes lui en parler ?', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Oui. Aujourd’hui, on se dit tout.', to: 'dire' },
        { text: 'Quelle balance ?', to: 'taire' },
      ],
    },
    dire: { say: [['coeur.benzo', 'Bon. Dis-lui qu’elle retarde de deux grammes et que je la couvre l’hiver.', { mood: 'peine' }]], do: { set: ['benzo.balance', 'dire'] } },
    taire: { say: [['coeur.benzo', 'Un sac et demi, j’ai dit ? J’ai mal pesé. Tu vaux bien les deux.', { mood: 'joie' }]], do: { set: ['benzo.balance', 'taire'] } },
  } },
  'coeur.kaede.cinq': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Celle-là. Le même bois, la même place, la même vue sur la rivière.', { mood: 'peur', shot: 'close' }],
        ['kuzuri', 'Bonsoir. Merci de marcher sur le bord, la chaussée est fraîche. L’eau est à quatre pieds tout ronds.'],
        ['kaede', 'Ce soir-là, je ne sais plus qui tenait la théière. Je regarde les paquets, jamais les mains. C’est mon métier. J’en étais fière.', { mood: 'peine' }],
        ['kaede', 'Cinq plis, cinq villes, cinq cloches. C’est moi qui ai livré la commande, {nom}. Et je suis arrivée en avance partout.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous ne saviez pas.', to: 'pardon' },
        { text: 'Vous auriez pu demander.', to: 'question' },
      ],
    },
    pardon: { say: [['kaede', 'Non. Et je m’en félicitais. Garde ton pardon au sec. On verra s’il me va encore quand on saura tout.', { mood: 'épuisé' }]], to: 'fin', do: [{ set: ['kaede.pacte', 'pardon'] }, { bond: ['kaede', 1] }] },
    question: { say: [['kaede', 'Oui. « Qu’est-ce que c’est ? » J’aurais perdu deux minutes sur l’horaire. J’ai préféré l’horaire.', { mood: 'peine' }]], to: 'fin', do: [{ set: ['kaede.pacte', 'question'] }, { bond: ['kaede', 1] }] },
    fin: {
      say: [
        ['kaede', 'Deux grammes de retard, ma balance ? Neuf ans que je pèse à la main à cause de ce vieux voleur. Je vais lui envoyer de l’huile.', { mood: 'ruse', if: { is: ['benzo.balance', 'dire'] } }],
        ['kaede', 'Tu ne me caches rien ? Tu as cligné des yeux quand j’ai dit « peser ».', { mood: 'ruse', if: { is: ['benzo.balance', 'taire'] } }],
        ['kaede', 'Il y a une souche que je ne t’ai pas lue. « Affaires d’enfant, six ans. » L’adresse de départ a pris l’eau.', { mood: 'doute' }],
        ['hero', 'Elles m’iraient ?', { if: { not: 'cloche.ame' } }],
        ['kaede', 'Plus maintenant.', { mood: 'peine', shot: 'close', if: { not: 'cloche.ame' } }],
        ['hero', 'Je connais la maison. Il y a un crochet de trop dans l’entrée.', { mood: 'peine', if: { flag: 'cloche.ame' } }],
        ['kaede', 'Tu me raconteras. Demain. Ce soir, je n’ai plus de place où le mettre.', { mood: 'peine', shot: 'close', if: { flag: 'cloche.ame' } }],
        ['kaede', 'À partir de demain, au relais, on demande ce qu’on porte. Je vais perdre la moitié des clients. La mauvaise moitié, j’espère.', { mood: 'ruse' }],
      ],
      do: [{ set: 'coeur.feuilles' }, { give: 'souche-gourde' }],
    },
  } },

  // 2 cloches : le vol autorisé
  'coeur.yorie.regle': { who: 'yorie', start: 'a', nodes: {
    a: {
      say: [
        ['yorie', 'Approchez. Vous aussi, le grand qui fait semblant de regarder les oiseaux.', { mood: 'ruse' }],
        ['takeru', 'Il y en avait un rare.'],
        ['yorie', 'C’était un pigeon. Asseyez-vous. Pas sur mon tricot.'],
        ['rino', 'Vous nous convoquez tous les trois. C’est bon signe, ou c’est un tarif de groupe ?', { mood: 'doute' }],
        ['yorie', 'La ligne que vous demandez n’a jamais aidé personne à mieux se battre. Elle vous autorise à emmener des gens. Alors on regarde d’abord comment vous vous tenez entre vous.', { shot: 'close' }],
        ['yorie', 'Il faut trois signatures. Kaede a donné la sienne sans lire. Elle a dit : « Je sais compter. » Isao se fera prier. Et moi, je veux un service.'],
        ['yorie', 'Cette nuit, volez-nous quelque chose.', { mood: 'ruse' }],
        ['rino', 'Dans la tour ?'],
        ['yorie', 'Dans la tour, comme trois autres équipes. Elle sera gardée comme d’habitude, donc assez mal. Je veux ce qui manque au conseil.', { mood: 'ruse', shot: 'close' }],
        ['takeru', 'Des coussins.'],
        ['yorie', 'Vous brûlez, jeune homme. Par le mauvais bout.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Si ça manque, comment le voler ?', to: 'comment' },
        { text: 'Et si on se fait prendre ?', to: 'prendre' },
        { text: 'Vous savez déjà ce qui manque.', to: 'savoir' },
      ],
    },
    comment: { say: [['yorie', 'C’était ma question, et vous me la rendez pliée. Je note que vous rendez les choses.', { mood: 'ruse' }]], to: 'fin', do: { set: ['yorie.regle', 'comment'] } },
    prendre: { say: [['yorie', 'On vous raccompagne, on vous sert la soupe de Tane, et vous revenez dans un an. L’année passe plus vite que la soupe.', { mood: 'ruse' }]], to: 'fin', do: { set: ['yorie.regle', 'soupe'] } },
    savoir: { say: [['yorie', 'Si je le savais, je n’enverrais pas des enfants dans un escalier à deux heures du matin. J’irais moi-même. En chaussons.', { mood: 'doute' }]], to: 'fin', do: { set: ['yorie.regle', 'chaussons'] } },
    fin: {
      say: [
        ['yorie', 'Une règle. Chacun garde son larcin sur soi jusqu’à mon verdict. Les autres équipes essaieront de vous le prendre, la fatigue aussi. Vous le gardez, quoi qu’il arrive.'],
        ['takeru', 'Même si c’est lourd ?'],
        ['yorie', 'Surtout.', { mood: 'ruse', shot: 'close' }],
        ['yorie', 'Allez. J’ai une manche à finir, et vous me faites perdre des mailles.'],
      ],
    },
  } },
  'coeur.tane.ronde': { who: 'coeur.tane', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.tane', 'Halte ! Ou pas halte, il fait jour. Reviens ce soir, je crierai mieux.', { mood: 'joie' }],
        ['hero', 'On vous a dit, pour cette nuit ?'],
        ['coeur.tane', 'On me le dit chaque année. Huit ans de tour, et jamais attrapé personne ! Je me mouche à chaque palier. On m’entend venir, c’est plus poli.', { mood: 'joie' }],
        ['coeur.tane', 'Ce qui leur manque, là-haut ? Pas le thé. Ils sont onze et je monte douze tasses. La douzième redescend vide, avec un petit mot. « Merci. »', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Qui boit la douzième ?', to: 'tasse' },
        { text: '[Lui donner ton mouchoir]', to: 'mouchoir' },
      ],
    },
    tasse: { say: [['coeur.tane', 'Je ne vois qu’une manche qui la prend par la porte. Une manche très propre. J’ai toujours pensé que c’était quelqu’un de timide.', { mood: 'doute' }]], do: { set: ['tane.nuit', 'tasse'] } },
    mouchoir: { say: [['coeur.tane', 'Un propre ! Alors cette nuit, je me moucherai deux fois par palier. Une fois pour le rhume, une fois pour toi.', { mood: 'joie' }]], do: [{ set: ['tane.nuit', 'mouchoir'] }, { bond: ['coeur.tane', 1] }] },
  } },
  // Ce que chacun a pris : une chaise, une assiette, un encrier. Kaede, Kuzuri et Yorie en reparlent.
  'coeur.rino.larcin': { who: 'rino', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Trois rouleaux. L’heure de chaque ronde, et le palier où Tane se mouche. Sans toi, on se croisait tous dans l’escalier.', { mood: 'ruse' }],
        ['takeru', 'La mienne est derrière la guérite. C’est une chaise. Un barreau sur deux m’en veut encore.', { mood: 'épuisé' }],
        ['coeur.tane', 'Je n’ai rien vu ! J’ai tourné le dos exprès, et la chaise m’a dit pardon.', { mood: 'joie' }],
        ['rino', 'Moi, une assiette. Ne me demandez pas pourquoi. Je n’ai pas encore la réponse.', { mood: 'peine', shot: 'close' }],
        ['rino', 'Et toi, là-haut ?'],
      ],
      pick: [
        { text: 'Onze encriers secs. Et celui-là, plein.', to: 'plein' },
        { text: 'Un encrier. Ma main a choisi toute seule.', to: 'main' },
        { text: '[Montrer tes doigts tachés d’encre]', to: 'doigts' },
      ],
    },
    plein: { say: [['rino', 'Onze personnes qui n’écrivent plus, et une qui n’arrête pas. J’espère que c’est une bonne nouvelle.', { mood: 'doute' }]], to: 'fin' },
    main: { say: [['rino', 'Une chaise, une assiette, un encrier. Trois voleurs, et pas un qui sache ce qu’il a pris. On fait une belle équipe.', { mood: 'joie' }]], to: 'fin', do: { bond: ['rino', 1] } },
    doigts: { say: [['takeru', 'Un encrier ! Tu as volé de l’encre, et c’est elle qui te tient.', { mood: 'joie' }]], to: 'fin', do: { bond: ['takeru', 1] } },
    fin: {
      say: [
        ['rino', 'Les juges nous attendent au col avant l’aube, avec les autres équipes. Et on garde tout sur nous.'],
        ['takeru', 'Même la chaise ?', { mood: 'peur' }],
        ['rino', 'Elle a dit : « Surtout. »', { mood: 'ruse' }],
        ['takeru', 'J’aurais dû prendre une petite cuillère.', { mood: 'épuisé', shot: 'close' }],
      ],
    },
  } },
  'coeur.isao.cor': { who: 'isao', start: 'a', nodes: {
    a: {
      say: [
        ['isao', 'On arrête. Baisse les mains.', { mood: 'peur' }],
        ['hero', 'On n’a pas fini.'],
        ['isao', 'Nos cors sonnent deux fois. Écoute. Celui-là ne s’arrête plus.', { mood: 'peur', shot: 'wide' }],
        ['rino', 'Ce n’est pas un cor d’examen. C’est quelqu’un qui appelle.', { mood: 'doute' }],
        ['takeru', 'Il y a du monde en bas. Beaucoup. Ils ont cousu des prénoms sur leurs bannières. Cette nuit, ça se voit, les fils pendent encore.', { mood: 'peur' }],
        ['shinobi.neji', 'Byakugan ! Deux groupes se cachent dans le ravin, sous la ligne de tir.'],
        ['hero', 'Une embuscade ?'],
        ['shinobi.neji', 'Des brancardiers. Des deux camps. Ils se passent les blessés par-dessus les pierres.', { mood: 'doute', shot: 'close' }],
        ['shinobi.neji', 'Je descends les guider. Qu’on ne tire pas dans le ravin.'],
        ['isao', 'Je suis déjà venu ici. Je ne sais plus quand, et je connais chaque pierre.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Signez. Vous nous avez regardés toute la nuit. Signez, et on descend.'],
        ['isao', 'Non.'],
      ],
      pick: [
        { text: 'On n’a pas le temps de discuter.', to: 'temps' },
        { text: 'Alors on descend sans.', to: 'sans' },
        { text: '[Lui tendre la main]', to: 'main' },
      ],
    },
    temps: { say: [['isao', 'C’est ce qu’on m’a dit, la dernière fois. Mot pour mot. Et j’ai signé.', { mood: 'peine', shot: 'close' }]], to: 'fin', do: { set: ['isao.cor', 'temps'] } },
    sans: { say: [['isao', 'Je sais. C’est la seule chose que je n’arrive pas à noter.', { mood: 'peine' }]], to: 'fin', do: { set: ['isao.cor', 'sans'] } },
    main: { say: [['isao', 'Pas maintenant. On se serre la main à la fin, et ce n’est pas la fin.', { mood: 'doute' }]], to: 'fin', do: { set: ['isao.cor', 'main'] } },
    fin: {
      say: [
        ['isao', 'L’examen est suspendu. J’ai dit suspendu. Tu me dois la suite, au stade, avec du monde. J’apporterai une poire.'],
        ['hero', 'Et si je ne reviens pas ?', { mood: 'peur' }],
        ['isao', 'Alors j’aurai une copie de plus que je ne pourrai pas rendre. Ne me fais pas ça.', { mood: 'peine', shot: 'close' }],
        ['takeru', 'Et moi, la chaise, j’en fais quoi ?', { mood: 'doute' }],
        ['rino', 'Elle a dit : « quoi qu’il arrive ».'],
        ['takeru', 'Elle ne pensait pas à une guerre.'],
        ['rino', 'Tu crois ?', { mood: 'doute', shot: 'close' }],
        ['takeru', 'Bon. Je prends la chaise.', { mood: 'épuisé' }],
      ],
    },
  } },

  // Après le col : l'encre
  'coeur.kaede.encre': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Un. Deux. Trois.', { shot: 'close' }],
        ['kaede', 'Et une chaise. C’est elle que j’ai vue en premier, dans la brume. Quatre pattes en l’air, et personne dessous. J’ai eu très peur.', { mood: 'épuisé' }],
        ['hero', 'Takeru la portait sur la tête.'],
        ['kaede', 'Pose ton sac. Pas là. {nom}, il coule.', { mood: 'peur' }],
        ['hero', 'L’encrier. On devait garder son larcin sur soi. C’était la règle.'],
        ['kaede', 'Tu as traversé une guerre avec un encrier plein.', { mood: 'doute' }],
        ['kaede', 'Le mouchoir est fichu. Le pain est bleu. Et approche ça de la lampe, le pain brille.', { mood: 'doute' }],
        ['kaede', 'Donne le mot de Benzo. Là, juste à côté. Et ne respire pas dessus.'],
        ['kaede', 'Ça brille pareil. Il délaie son encre à l’eau de rivière, et le limon reste dans le papier.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Il y a une étiquette sous l’encrier. « Écluses. »', { mood: 'peur' }],
        ['kaede', 'J’ai bu son thé.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Et s’il nie tout ?', to: 'nier' },
        { text: '[Goûter le pain bleu]', to: 'pain' },
        { text: 'Venez avec moi, demain.', to: 'venir' },
      ],
    },
    nier: { say: [['kaede', 'Il ne niera pas. Il dira merci. C’est à ça qu’on le reconnaît, quand on y pense.', { mood: 'colère' }]], to: 'fin', do: { set: ['encre.pain', 'nier'] } },
    pain: {
      say: [
        ['kaede', 'Ne mange pas ça. Il est bon ?', { mood: 'doute' }],
        ['hero', 'Il a un goût de rivière.'],
        ['kaede', 'Fais voir. Pouah. Bon. Au moins, on l’aura fait à deux.', { mood: 'joie' }],
      ],
      to: 'fin', do: [{ set: ['encre.pain', 'pain'] }, { bond: ['kaede', 1] }],
    },
    venir: { say: [['kaede', 'Si j’y vais, je lui casse sa table, et on n’aura plus que des morceaux de table. Vas-y, toi. Moi, je garde la lampe.', { mood: 'colère' }]], to: 'fin', do: { set: ['encre.pain', 'venir'] } },
    fin: {
      say: [
        ['kaede', 'Demain, tu lui rends son encrier, et tu demandes. Tu m’as reproché de ne pas l’avoir fait. Montre-moi comment on fait.', { if: { is: ['kaede.pacte', 'question'] } }],
        ['kaede', 'Demain, tu lui rends son encrier. Moi, tu m’as pardonné en trois secondes. Avec lui, prends la matinée.', { if: { is: ['kaede.pacte', 'pardon'] } }],
        ['kaede', 'Mio a planté un clou dans la cour, à la hauteur d’une gourde. Elle dit que tu es au courant.', { mood: 'doute', if: { is: ['mio.gourde', 'promesse'] } }],
        ['kaede', 'Mio fait « glou » dans l’escalier tous les soirs. Hier, j’ai ri au troisième. Je ne sais pas pourquoi au troisième.', { mood: 'doute', if: { is: ['mio.gourde', 'bruit'] } }],
        ['kaede', 'Et mange avant. On n’accuse pas quelqu’un le ventre vide. On a l’air de lui en vouloir pour le petit déjeuner.', { mood: 'ruse' }],
      ],
    },
  } },
  'coeur.kuzuri.encrier': { who: 'kuzuri', start: 'a', nodes: {
    a: {
      say: [
        ['kuzuri', 'Merci. Je le cherche depuis trois jours. J’ai dû écrire au crayon, j’avais l’impression de mentir.'],
        ['kuzuri', 'La dernière fois, tu m’as parlé d’une pluie qui n’était pas tombée. Aujourd’hui il fait sec, tu remarqueras.', { mood: 'ruse', if: { is: ['kuzuri.pli', 'mensonge'] } }],
        ['kuzuri', 'La dernière fois, tu m’as demandé ce que disait un feuillet. J’ai mis ta question dans un tiroir. Elle y est toujours.', { mood: 'ruse', if: { is: ['kuzuri.pli', 'question'] } }],
      ],
      pick: [
        { text: '[Poser le mot « Merci » à côté de l’encrier]', to: 'montrer' },
        { text: '[Rendre l’encrier et garder le mot]', to: 'cacher' },
      ],
    },
    montrer: {
      say: [
        ['kuzuri', 'C’est ma main. J’ai réglé le port de cent douze colis, et le conseil m’a remboursé. J’ai les reçus. Tu veux les voir ? Ils sont très bien classés.'],
        ['hero', 'C’était trente-sept ryôs. Vous en laissiez quarante.', { mood: 'colère' }],
        ['kuzuri', 'On dort mieux avec des chiffres ronds.'],
        ['hero', 'Dans le dernier, il y avait une gourde. Il s’appelle Nao.', { mood: 'colère', shot: 'close' }],
        ['kuzuri', 'Merci de me l’apprendre. Mes colonnes s’arrêtent au poids.', { shot: 'close' }],
      ],
      to: 'fin', do: { set: ['coeur.encrier', 'montrer'] },
    },
    cacher: {
      say: [
        ['kuzuri', 'Tu rapportes un objet et tu ne demandes rien. Merci. Dans mon métier, c’est ce qui m’inquiète le plus.', { mood: 'doute' }],
        ['hero', 'Vous avez une tache au pouce. Elle brille.', { mood: 'ruse' }],
        ['kuzuri', 'C’est la rivière. Il paraît que ça part au citron.', { shot: 'close' }],
      ],
      to: 'fin', do: { set: ['coeur.encrier', 'cacher'] },
    },
    fin: {
      say: [
        ['kuzuri', 'Tu reviens du col. Trente et un blessés. La semaine dernière, ces gens dormaient la nuit. J’ai les deux chiffres, si tu veux comparer.'],
        ['hero', 'Ils dormaient parce qu’on leur avait volé quelqu’un.', { mood: 'colère' }],
        ['kuzuri', 'C’est exact. J’ajoute une colonne.', { shot: 'close' }],
        ['kuzuri', 'Tu diras à Yorie que la serrure du troisième étage ferme mal. Je la signale depuis huit mois. Merci d’avoir vérifié.', { mood: 'ruse' }],
      ],
    },
  } },
  'coeur.yorie.verdict': { who: 'yorie', start: 'a', nodes: {
    a: {
      say: [
        ['yorie', 'Par ordre d’arrivée. Jeune homme, ceci est une chaise.'],
        ['takeru', 'La vôtre. Il vous manquait quelqu’un pour la porter.', { mood: 'ruse' }],
        ['yorie', 'Elle a de la boue jusqu’au siège.'],
        ['takeru', 'Il y avait des gens fatigués.', { mood: 'peine' }],
        ['yorie', 'Des deux côtés ?'],
        ['takeru', 'On a fait la queue. Un par un. Personne n’a doublé.', { mood: 'peine', shot: 'close' }],
        ['rino', 'Moi, j’ai pris une assiette. Vous en sortez douze pour onze. Ma mère fait pareil, à la maison. Je voulais voir si la vôtre servait.', { mood: 'peine' }],
        ['yorie', 'Et ?'],
        ['rino', 'Elle sert. Il y avait du citron dessus.', { mood: 'doute' }],
        ['yorie', 'Et vous, un encrier que vous avez déjà rendu. Une chaise, une assiette, de l’encre. Expliquez-moi ce qui me manque.'],
        ['hero', 'Un nom, sur la liste des gens qui s’assoient avec vous.', { shot: 'close' }],
        ['yorie', 'J’ai lâché une maille. Ça ne m’était pas arrivé depuis dix ans.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Vous êtes onze, ou vous êtes douze ?', to: 'compter' },
        { text: 'Qui s’assoit à côté de vous ?', to: 'voisin' },
      ],
    },
    compter: {
      say: [
        ['yorie', 'Onze. Je les compte à chaque séance. Onze. J’ai toujours trouvé qu’on était serrés.', { mood: 'peur' }],
      ],
      to: 'suite', do: { set: ['yorie.verdict', 'compter'] },
    },
    voisin: {
      say: [
        ['yorie', 'À ma gauche, le mur. À ma droite, quelqu’un de très poli, qui ramasse ma pelote quand elle tombe. Je lui dis merci sans tourner la tête.', { mood: 'peur' }],
      ],
      to: 'suite', do: { set: ['yorie.verdict', 'voisin'] },
    },
    suite: {
      say: [
        ['yorie', 'Et vous avez tout posé devant lui, preuve comprise. C’est très courageux et très bête. Je lui trouverai une occupation pour la semaine.', { mood: 'ruse', if: { is: ['coeur.encrier', 'montrer'] } }],
        ['yorie', 'Et vous ne lui avez rien montré. Vous me le montrez à moi. Je cherche encore si je dois me sentir flattée.', { mood: 'ruse', if: { is: ['coeur.encrier', 'cacher'] } }],
        ['yorie', 'Un encrier, ça se prête. Il me faut le livre où cette encre a servi. Je siège ici depuis trente ans, et je ne sais pas où il est. Ça aurait dû me faire peur plus tôt.', { mood: 'peur' }],
        ['yorie', 'Vous avez échappé à la soupe. Tane en avait fait pour douze. Soyez aimable, dites-lui que vous avez eu très peur.', { mood: 'ruse', if: { is: ['yorie.regle', 'soupe'] } }],
        ['yorie', 'Vous m’avez rendu ma question, vous avez rendu l’encrier. Si vous trouvez ce livre, ne le rendez à personne.', { if: { is: ['yorie.regle', 'comment'] } }],
        ['yorie', 'Vous pensiez que je savais. J’aurais préféré. J’ai mis mes chaussons, cette nuit, et je suis montée voir. J’ai compté douze patères.', { mood: 'peur', if: { is: ['yorie.regle', 'chaussons'] } }],
        ['yorie', 'Tane jure que la tour était vide. Elle s’est mouchée pour rien toute la nuit, elle en est très affectée.', { mood: 'joie', if: { is: ['epreuve.coeur.examen', 3] } }],
        ['yorie', 'On me signale aussi quelqu’un qui borde ses adversaires pendant qu’ils dorment. Je n’ai pas de ligne pour ça, dans le règlement. Je vais en tracer une.', { mood: 'joie', if: { is: ['chunin.veillee', 'couvert'] } }],
        ['yorie', 'On me signale aussi un larcin pris à des gens qui dormaient. C’est permis. J’ai relu le règlement deux fois, j’espérais me tromper.', { mood: 'doute', if: { is: ['chunin.veillee', 'pris'] } }],
        ['yorie', 'Voici ma signature. La troisième est sur les marches et cire ses sandales depuis l’aube. Isao n’a jamais ciré une sandale de sa vie.', { mood: 'doute' }],
      ],
    },
  } },

  // Isao et la fille de la fondeuse
  'coeur.isao.refus': { who: 'isao', start: 'a', nodes: {
    a: {
      say: [
        ['isao', 'Non.'],
        ['hero', 'Je n’ai rien demandé.'],
        ['isao', 'Tu as monté les marches en me regardant. C’est une question.', { mood: 'ruse' }],
        ['hero', 'Vous aviez dit « suspendu ». Je suis là.'],
        ['isao', 'Vous êtes partis à combien ?'],
        ['hero', 'Trois.'],
        ['isao', 'Et rentrés ?', { mood: 'peur' }],
        ['hero', 'Trois. Et une chaise.'],
        ['isao', 'Bien. J’avais besoin de l’entendre. Je vous ai comptés depuis l’école, avec la longue-vue des petits, et je ne me suis pas cru.', { mood: 'joie' }],
        ['isao', 'Avec cette ligne, des gens marcheront derrière toi. Tu sais courir, tu sais frapper aux portes. Je n’ai jamais trouvé la question qui vérifie si on sait rentrer.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Posez-la quand même.', to: 'pose' },
        { text: 'Qui n’est pas rentré ?', to: 'qui' },
        { text: 'Le col, ça ne compte pas ?', to: 'compte' },
      ],
    },
    pose: { say: [['isao', 'Bien. Combien de clochettes dans mon armoire ? Compte jusqu’au bout. Il y a toujours quelqu’un pour répondre trop vite, et c’est toujours quelqu’un que j’aime bien.', { mood: 'ruse' }]], do: { set: ['isao.refus', 'pose'] } },
    qui: { say: [['isao', 'Cette question-là n’est pas au programme. Va compter les clochettes de mon armoire. Et laisse-moi finir cette sandale, elle ne m’a rien fait.', { mood: 'peine' }]], do: { set: ['isao.refus', 'qui'] } },
    compte: { say: [['isao', 'Ça compte pour une fois. Moi, je signe pour toutes les autres. Va plutôt compter les clochettes de mon armoire, et reviens me dire ce qui ne va pas.', { mood: 'peine' }]], do: { set: ['isao.refus', 'compte'] } },
  } },
  'coeur.fumi.ito': { who: 'fumi', start: 'a', nodes: {
    a: {
      say: [
        ['fumi', 'Ito. Elle est à sa place, à sa date, avec toutes ses lettres. Personne n’y a touché. Sur cette étagère, c’est presque reposant.'],
        ['fumi', 'Sortie pour la frontière : signée. Retour : rien. Elle avait dix-sept ans.', { mood: 'peine' }],
        ['hero', 'Signée par qui ?'],
        ['fumi', 'Vous connaissez ses N en échelle. Voici ses I.', { mood: 'peine', shot: 'close' }],
        ['fumi', 'Sa mère a fondu toutes les clochettes de l’école. Et la cloche de midi, qui retarde. Ikue Tamori. L’atelier est au bout du quartier de la forêt, muré.'],
        ['hero', 'On m’a déjà dit ce nom. Au fond de l’eau.', { mood: 'doute', if: { flag: 'cloche.ame' } }],
      ],
      pick: [
        { text: 'Qui l’a muré ?', to: 'truelle' },
        { text: 'Vous y êtes allée ?', to: 'murs' },
      ],
    },
    truelle: { say: [['fumi', 'Elle. Le lendemain de l’enterrement, toute seule. Elle a rendu la truelle au voisin, lavée.', { mood: 'peine' }]], do: { set: ['fumi.atelier', 'truelle'] } },
    murs: { say: [['fumi', 'On dit que les murs y répondent quand on parle. Je travaille avec des registres pour éviter exactement ça.', { mood: 'peur' }]], do: { set: ['fumi.atelier', 'murs'] } },
  } },
  'coeur.isao.ito': { who: 'isao', start: 'a', nodes: {
    a: {
      say: [
        ['isao', 'Tu as pris ton temps. J’ai pu regretter d’être venu, ne plus regretter, et éplucher une poire.', { mood: 'ruse' }],
        ['hero', 'Il y a une clochette de trop dans l’armoire.'],
        ['isao', 'Tu as compté jusqu’au bout. Elle, elle levait la main avant la fin de mes phrases. Pour donner la fin.', { mood: 'peine', if: { is: ['isao.refus', 'pose'] } }],
        ['isao', 'Tu me l’as demandé tout droit, sur les marches. Elle faisait ça aussi. J’ai ciré deux fois la même sandale.', { mood: 'peine', if: { is: ['isao.refus', 'qui'] } }],
        ['isao', 'Tu voulais que le col compte. Elle aussi, elle avait déjà fait ses preuves. Trois fois. J’avais mis « excellent » partout.', { mood: 'peine', if: { is: ['isao.refus', 'compte'] } }],
        ['isao', 'Ito. Elle voulait sa ligne avant l’hiver. J’ai signé entre deux copies, sans lever la tête. Je crois même que je mangeais.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Vous étiez pressé ?'],
        ['isao', 'Elle l’était. Moi, j’avais faim.', { mood: 'peine' }],
        ['isao', 'Sa mère m’a apporté des gâteaux pour fêter ça. Trois semaines après, elle est revenue chercher le plat.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous auriez dû refuser ?', to: 'refuser' },
        { text: 'Elle serait partie sans votre signature.', to: 'partie' },
        { text: '[Couper la poire en deux]', to: 'poire' },
      ],
    },
    refuser: { say: [['isao', 'Je m’entraîne à refuser depuis dix ans. Tu m’as vu faire, au bas de la tour. Je suis devenu très bon. Elle n’est pas rentrée pour autant.', { mood: 'peine', shot: 'close' }]], to: 'garde', do: { set: ['isao.poire', 'refuser'] } },
    partie: { say: [['isao', 'Oui. Par la fenêtre, avec un mot d’excuse sans une faute. Mais en bas de la feuille, ce ne serait pas mon écriture.', { mood: 'peine' }]], to: 'garde', do: { set: ['isao.poire', 'partie'] } },
    poire: { say: [['isao', 'Elle me laissait toujours le côté abîmé. Elle disait que c’était le plus sucré. J’ai mis des années à vérifier : elle avait raison, la peste.', { mood: 'joie' }]], to: 'garde', do: [{ set: ['isao.poire', 'poire'] }, { bond: ['isao', 1] }] },
    garde: {
      say: [
        ['isao', 'La truelle lavée, c’était la mienne. Depuis, chez moi, le mur de la cuisine a un trou. Je mets un calendrier devant.', { mood: 'peine', if: { is: ['fumi.atelier', 'truelle'] } }],
        ['isao', 'Ils t’ont répondu, les murs de l’atelier ? Moi, ils m’ont répété mon « bonjour ». J’ai trouvé ça très correct de leur part.', { mood: 'ruse', if: { is: ['fumi.atelier', 'murs'] } }],
        ['isao', 'Le maître des écluses est au troisième rang. Il a apporté un coussin et de quoi écrire. Tu as dû lui dire quelque chose d’intéressant.', { mood: 'doute', if: { is: ['coeur.encrier', 'montrer'] } }],
        ['isao', 'Le maître des écluses n’est pas venu. Il paraît que tu lui as très bien caché quelque chose. Continue.', { mood: 'ruse', if: { is: ['coeur.encrier', 'cacher'] } }],
        ['isao', 'Il y aura des sièges vides, tout à l’heure. Des gens encore couchés, des gens qui ne veulent plus jamais lever la main sur personne. Regarde-les quand même.', { mood: 'peine', shot: 'wide' }],
        ['hero', 'Et vous, vous regarderez quoi ?'],
        ['isao', 'Toi. Jusqu’au bout, la tête levée. J’ai laissé mes copies à la maison.', { shot: 'close' }],
      ],
    },
  } },
  'coeur.isao.veste': { who: 'isao', start: 'a', nodes: {
    a: {
      say: [
        ['isao', 'Non, ne m’aide pas. Je vérifie d’abord que tout ça est encore à moi.', { mood: 'épuisé' }],
        ['hero', 'Alors ?'],
        ['isao', 'Tu m’avais prévenu que je me ferais mal. Je te compte un point pour la prévision.', { mood: 'ruse', if: { is: ['isao.duel', 'mal'] } }],
        ['isao', 'Tu m’as dit de ne pas te ménager. Demain, en montant l’escalier de l’école, j’aurai une pensée pour toi. À chaque marche.', { mood: 'ruse', if: { is: ['isao.duel', 'franc'] } }],
        ['isao', '« Et si je perds ? » Ito ne m’a jamais posé cette question. J’aurais dû trouver ça bizarre.', { mood: 'peine', if: { is: ['isao.duel', 'perds'] } }],
        ['isao', 'J’avais promis de regarder jusqu’au bout. Quand Tomoe a frappé, j’ai fermé les yeux. Une seconde. Toi, tu n’as pas bougé. Je préfère que tu l’apprennes par moi.', { mood: 'peine', if: { is: ['chunin.tomoe', 'tenu'] } }],
        ['isao', 'Devant le poing de Tomoe, tu as reculé. Je n’ai rien dit, mais j’étais content. Ito ne reculait jamais.', { mood: 'peine', shot: 'close', if: { is: ['chunin.tomoe', 'esquive'] } }],
        ['isao', 'Trois fois par terre. À la fin, tu as levé la main. Ito ne l’a jamais levée. C’est la seule réponse que j’avais envie d’entourer.', { mood: 'peine', shot: 'close', if: { is: ['chunin.isao', 'leve'] } }],
        ['isao', 'Il me manque un bouton. Et je crois que j’ai trouvé ma question.', { mood: 'joie' }],
        ['isao', 'Le premier jour, au bas de la tour, tu regardais la porte. Tout à l’heure, avant de lever les bras, tu as regardé derrière toi. Tu vérifiais qui était là.', { mood: 'doute' }],
        ['hero', 'Je n’ai pas fait exprès.'],
        ['isao', 'J’espère bien. Si tu l’avais fait exprès, je te mettais zéro.', { mood: 'ruse', shot: 'close' }],
        ['isao', 'Donne la feuille. Attends. Cette fois, je m’assieds, et je ne mange rien.', { mood: 'peine' }],
        ['isao', 'Voilà. Le I est un peu gros. Je n’en avais plus fait depuis longtemps.', { mood: 'peine', shot: 'close' }],
        ['isao', 'Et prends ma veste. Il y a une craie dans la poche gauche et une punaise dans la droite. Un élève m’en voulait. Il avait raison.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Ce n’est pas vous qui l’avez perdue.', to: 'pasvous' },
        { text: 'Qu’est-ce que vous auriez voulu lui dire ?', to: 'reviens' },
      ],
    },
    pasvous: { say: [['isao', 'Je le sais. Je le sais tous les matins, pendant l’appel, à peu près jusqu’à la lettre H.', { mood: 'peine', shot: 'close' }]], to: 'fin', do: [{ set: ['isao.ito', 'pasvous'] }, { bond: ['isao', 1] }] },
    reviens: { say: [['isao', '« Reviens. » Un mot, sept lettres, je l’aurais corrigé sans lunettes. Tiens, je te le donne. Reviens.', { mood: 'peine', shot: 'close' }]], to: 'fin', do: [{ set: ['isao.ito', 'reviens'] }, { bond: ['isao', 1] }] },
    fin: {
      say: [
        ['hero', 'Quelqu’un est retourné à l’atelier. Il manque une cloche sur l’établi, et le rond est tout propre.'],
        ['isao', 'Petite, la cloche ? Alors c’est celle d’Ito. Personne ne l’a jamais entendue sonner.', { mood: 'peur' }],
        ['isao', 'Ikue est vivante, et elle n’est pas loin. Si tu la croises, laisse-la parler la première. Et n’apporte pas de gâteaux.', { mood: 'peine', shot: 'close' }],
      ],
      do: { give: 'veste-isao' },
    },
  } },
  'coeur.kaede.ligne': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'La sacoche. Et ôte-moi cette veste, elle sème de la craie sur mon comptoir.', { mood: 'ruse' }],
        ['hero', 'Isao a signé.'],
        ['kaede', 'Je sais. Il est passé acheter un bouton. Je ne vends pas de boutons.', { mood: 'joie' }],
        ['kaede', 'Tu as une bardane accrochée à la bandoulière. Je ne l’ai pas enlevée. Elle tient mieux que ma couture.', { mood: 'ruse', if: { any: [{ is: ['chunin.trois', 'quittes'] }, { is: ['chunin.trois', 'tard'] }] } }],
        ['kaede', 'Celle-ci, je la couds des deux côtés. Dehors, pour les gardes. Dedans, pour toi, le jour où tu ne sauras plus qui envoyer où.'],
        ['kaede', 'J’ai glissé un papier dans l’ourlet. « Qu’est-ce que c’est ? » Ta question. Tu la liras avant chaque départ, et moi aussi.', { mood: 'peine', if: { is: ['kaede.pacte', 'question'] } }],
        ['kaede', 'J’ai mis du fil double. Tu pardonnes vite, ça tire sur les coutures.', { mood: 'ruse', if: { is: ['kaede.pacte', 'pardon'] } }],
        ['kaede', 'La longueur déjà coupée est toujours dans la boîte. J’ai pris le fil ailleurs.', { mood: 'peine', if: { all: [{ is: ['couture.fil', 'nao'] }, { not: naoRentre }] } }],
        ['kaede', 'Maintenant, quand tu pars, il y a des gens derrière. Tu ralentis pour le dernier. Jamais pour le premier.', { shot: 'close' }],
      ],
      pick: [
        { text: 'Et si quelqu’un ne rentre pas ?', to: 'compter' },
        { text: 'Vous en avez perdu combien, vous ?', to: 'perdus' },
        { text: '[Compter tout haut : un, deux, trois]', to: 'haut' },
      ],
    },
    compter: { say: [['kaede', 'Le lendemain, tu comptes quand même, à voix haute, et tu t’arrêtes au bon chiffre. Je n’ai rien trouvé de mieux.', { mood: 'peine', shot: 'close' }]], do: [{ set: ['ligne.compte', 'compter'] }, { bond: ['kaede', 1] }] },
    perdus: { say: [['kaede', 'Dans mon registre, aucun. En dix-neuf ans. Avant, j’en étais fière. Maintenant, c’est ce chiffre-là qui me réveille.', { mood: 'peur', shot: 'close' }]], do: [{ set: ['ligne.compte', 'perdus'] }, { bond: ['kaede', 1] }] },
    haut: { say: [['kaede', 'Plus fort. Il faut que celui du fond t’entende. Et il faut que moi, je t’entende d’ici.', { mood: 'joie' }]], do: [{ set: ['ligne.compte', 'haut'] }, { bond: ['kaede', 1] }] },
  } },
  'coeur.genjiro.salut': { who: 'genjiro', start: 'a', nodes: {
    a: {
      say: [
        ['genjiro', 'Halte. Le rabat. Tourne-le vers la lumière.'],
        ['genjiro', 'Attends que je me lève. Je ne me lève que pour trois personnes. Tu fais quatre, et mon genou réclame un vote.', { mood: 'joie' }],
        ['hero', 'Vous m’avez barré cette porte.', { mood: 'ruse' }],
        ['genjiro', 'Avec cette lance-ci. Regarde, maintenant je la tiens droite. C’est un salut. Il faut le dire, sinon les gens croient que je m’étire.', { mood: 'joie', shot: 'close' }],
        ['genjiro', 'On m’a raconté le stade. Deux cents mouchoirs en l’air, et pas un bruit. Moi, à ma porte, j’ai cru que je devenais sourd.', { mood: 'ruse', if: { flag: 'chunin.dort' } }],
        ['genjiro', 'Tu voulais passer en force, au début. La porte n’a rien oublié. Elle est très flattée.', { mood: 'ruse', if: { flag: 'genjiro.force' } }],
        ['genjiro', 'Isao est venu à l’aube. Il a cherché une entaille de dix ans, du bout du doigt. Il l’a trouvée tout de suite.', { mood: 'peine' }],
        ['hero', 'Qu’est-ce qu’il a fait ?'],
        ['genjiro', 'Il lui a dit : « Ce n’est pas moi. » Deux fois. La seconde fois, il avait l’air d’essayer d’y croire.', { mood: 'peine', if: { is: ['isao.ito', 'pasvous'] } }],
        ['genjiro', 'Il lui a dit : « Reviens. » À un bout de bois. Je n’ai pas fait de remarque. Je parle bien à ma lance.', { mood: 'peine', if: { is: ['isao.ito', 'reviens'] } }],
        ['genjiro', 'Désormais, tu passes en tête et tu me dis combien vous êtes. Je graverai une entaille par personne. Ramène-moi le compte.', { shot: 'close' }],
      ],
      pick: [
        { text: '[Lui rendre son salut]', to: 'salut' },
        { text: 'Et la chaise, vous l’avez gravée ?', to: 'chaise' },
      ],
    },
    salut: { say: [['genjiro', 'Le coude plus haut. Voilà. Maintenant, on a l’air de deux idiots très corrects.', { mood: 'joie' }]], do: [{ set: ['genjiro.salut', 'salut'] }, { bond: ['genjiro', 1] }] },
    chaise: { say: [['genjiro', 'Quatre pieds, quatre petits traits, tout en bas. Je les ai polis au retour. Isao a protesté, il dit que ça fausse les statistiques.', { mood: 'joie' }]], do: [{ set: ['genjiro.salut', 'chaise'] }, { bond: ['genjiro', 1] }] },
  } },
}

export const quests = {
  'coeur.feuilles': {
    kind: 'main', rank: 'C', title: 'Cent douze colis', auto: true, if: { all: [{ done: 'feuille.depart' }, { bells: 1 }] },
    steps: [
      { kind: 'wait', hour: 0, at: village(0, 92, 'Seuil du relais', { r: 5 }), goal: 'Rentre au relais. Kaede t’attend au lever du jour.' },
      { kind: 'talk', who: 'kaede', talk: 'coeur.kaede.souches', goal: 'Kaede veut te compter. Ne bouge pas.' },
      { kind: 'trial', game: 'scrolls', at: village(3.6, 88, 'Grande table du relais'), goal: 'Remets chaque souche en face de son talon.' },
      { kind: 'talk', who: 'kaede', talk: 'coeur.kaede.gourde', goal: 'Montre à Kaede la dernière souche de la pile.' },
      { kind: 'talk', who: 'mio', talk: 'coeur.mio.glouglou', goal: 'Mio t’attend dans la cour. Elle a entendu le mot « gourde ».' },
      {
        kind: 'find', goal: 'Va voir les trois adresses d’où les colis sont partis.',
        spots: [
          { at: quartier('hospital', -2, 33, 'Cour des convalescents'), name: 'Souche 61 : une pipe', note: 'Un banc, brûlé en rond toujours au même endroit. Un écriteau tout neuf interdit de fumer à quelqu’un que personne n’a jamais vu.' },
          { at: quartier('bazaar', -3, -10, 'Étal sans toile'), name: 'Souche 14 : un tablier à fleurs', note: 'Les voisins balaient devant cet étal chaque matin et se disputent leur tour. Aucun ne sait dire à qui il est.' },
          { at: quartier('bath', -2, 33, 'Vestiaire des bains'), name: 'Souche 88 : un peigne', note: 'Le casier 9 est vide, la serrure est graissée de frais. Une étiquette dit : « Pour toute réclamation, voir Benzo. Il pèsera. »' },
        ],
      },
      { kind: 'talk', who: 'coeur.benzo', talk: 'coeur.benzo.defi', goal: 'Trouve Benzo, à la chaufferie des bains.' },
      { kind: 'trial', game: 'tournoi', at: quartier('bath', -6, -10, 'Cour de la chaufferie', { r: 5 }), goal: 'Gagne l’histoire de Benzo à ses trois jeux.', with: { rival: 'coeur.benzo', stands: ['anneaux', 'lanternes', 'bras'] } },
      { kind: 'talk', who: 'coeur.benzo', talk: 'coeur.benzo.histoire', goal: 'Réclame ton histoire à Benzo.' },
      { kind: 'wait', hour: 1, at: village(0, 92, 'Seuil du relais', { r: 5 }), goal: 'Rentre au relais avant que Kaede baisse le rideau.' },
      {
        kind: 'walk', who: 'kaede', to: village(0, -12, 'Haut de l’avenue', { r: 5 }), goal: 'Kaede quitte son comptoir. Remonte l’avenue avec elle.',
        lines: [
          ['kaede', 'J’ai baissé le rideau. Ne fais pas cette tête. Un relais tient une heure sans moi. Il paraît.', { mood: 'peur' }],
          ['hero', 'Benzo dit que vous avez porté cinq plis, juste avant les colis.'],
          ['kaede', 'Mes pieds s’en souviennent mieux que moi. Laisse-les faire, ne leur parle pas.', { mood: 'doute' }],
          ['kaede', 'Cinq plis du même poids. J’ai trouvé ça joli. J’ai pensé à un mariage.', { mood: 'peine' }],
          ['kaede', 'Je les ai pris de la main gauche. Dans la droite, j’avais une tasse. On m’avait servi du thé. Personne ne sert du thé aux courriers.', { mood: 'doute' }],
          ['hero', 'Qui vous l’a servi ?'],
          ['kaede', 'Attends. C’est plus haut. Il y avait une table.', { mood: 'peur' }],
        ],
      },
      { kind: 'talk', who: 'kaede', talk: 'coeur.kaede.cinq', at: village(0, -12, 'Haut de l’avenue'), goal: 'Kaede s’est arrêtée. Demande-lui ce qu’elle regarde.' },
    ],
    reward: [{ xp: 160 }, { money: 45 }],
  },
  'coeur.examen': {
    kind: 'main', rank: 'B', title: 'Volez-nous quelque chose', auto: true, if: { all: [{ done: 'coeur.feuilles' }, { bells: 2 }] },
    steps: [
      { kind: 'wait', hour: 0, at: village(0, -19, 'Haut de l’avenue', { r: 5 }), goal: 'La doyenne Yorie te convoque au matin, sur le banc du conseil.' },
      { kind: 'talk', who: 'yorie', talk: 'coeur.yorie.regle', goal: 'Yorie compte ses mailles sur le banc du conseil. Va la voir.' },
      { kind: 'talk', who: 'coeur.tane', talk: 'coeur.tane.ronde', goal: 'Demande à Tane, la veilleuse, comment se passe une nuit dans la tour.' },
      {
        kind: 'find', goal: 'Prépare ta nuit : une entrée, un plan, un déguisement.',
        spots: [
          { at: village(4.2, -29, 'Pied de l’échelle'), name: 'Échelle de service', note: 'Un barreau sur deux est neuf. Quelqu’un monte par ici depuis des années, toujours du même pied, sans jamais prendre l’escalier.' },
          { at: quartier('school', -4.6, 12, 'Cour des petits'), name: 'Plan de la tour', note: 'Dessiné par une classe de sept ans. Il y a les étages, un dragon, et une petite porte dont les adultes ne parlent jamais.' },
          { at: quartier('hospital', -3, 12, 'Séchoir des soigneurs'), name: 'Blouse grise', note: 'Trop grande, sans nom. Dans la poche, un horaire de ronde et un noyau de prune emballé avec beaucoup de soin.' },
        ],
      },
      {
        kind: 'walk', who: 'takeru', to: village(0, -8, 'Montée de la tour', { r: 5 }), goal: 'Retrouve Takeru au pont et montez ensemble vers la tour.',
        lines: [
          ['takeru', 'On y va ensemble, mais on ne vole pas ensemble. Un larcin, c’est personnel.', { mood: 'ruse' }],
          ['hero', 'Tu sais ce que tu vas prendre ?'],
          ['takeru', 'Un truc énorme. S’il manque une petite cuillère, personne ne se pose de questions.', { mood: 'ruse' }],
          ['takeru', 'Tes cent douze, là. Il manquait cent douze personnes, et pas un voisin ne s’est gratté la tête. Ça me reste en travers.', { mood: 'peine' }],
          ['takeru', 'Si c’était moi, tu te gratterais la tête, toi ?', { mood: 'peur' }],
          ['hero', 'Jusqu’à l’os.'],
          ['takeru', 'Bien. Moi aussi, pour toi. Sauf que moi, je suis coiffé.', { mood: 'joie' }],
        ],
      },
      { kind: 'wait', hour: 2, at: village(0, -25, 'Pied de la tour', { r: 5 }), leave: true, goal: 'Attends que la tour éteigne ses lampes.' },
      // L'examen part d'ici et finit au col, avant l'aube, à deux pas d'Isao. S'il tombe en panne, le
      // jeu joue une courte ronde à sa place : Rinô raconte alors les larcins, au pied de la tour.
      { kind: 'trial', game: 'examen', at: village(0, -25, 'Pied de la tour', { r: 5 }), goal: 'Entre dans la tour. Trouve ce qui manque au conseil, et garde-le.', with: { exam: 'chunin' } },
      { kind: 'talk', if: { not: { flag: 'chunin.col' } }, who: 'rino', talk: 'coeur.rino.larcin', at: village(1.8, -23.6, 'Pied de la tour'), goal: 'Rinô et Takeru sont redescendus de la tour. Montrez-vous vos larcins.' },
      { kind: 'talk', who: 'isao', talk: 'coeur.isao.cor', at: village(-1212, -1086, 'Abri des juges, au col'), goal: 'Un cor sonne au nord et ne s’arrête plus. Rejoins Isao au col.' },
    ],
    reward: [{ xp: 180 }, { money: 50 }],
  },
  'coeur.encrier': {
    kind: 'main', rank: 'C', title: 'Le pain bleu', auto: true, if: { done: 'coeur.col' },
    steps: [
      { kind: 'talk', who: 'kaede', talk: 'coeur.kaede.encre', goal: 'Rentre au relais. Kaede compte sur le seuil.' },
      { kind: 'wait', hour: 0, at: village(0, 92, 'Seuil du relais', { r: 5 }), goal: 'Kaede a dit de manger avant d’accuser quelqu’un. Dors aussi.' },
      { kind: 'talk', who: 'kuzuri', talk: 'coeur.kuzuri.encrier', goal: 'Rapporte l’encrier à Kuzuri, à la table des écluses.' },
      { kind: 'talk', who: 'yorie', talk: 'coeur.yorie.verdict', goal: 'Va entendre l’avis de Yorie sur les trois larcins.' },
    ],
    reward: [{ xp: 140 }, { money: 40 }],
  },
  'coeur.maitre': {
    kind: 'main', rank: 'B', title: 'La troisième signature', auto: true, if: { done: 'coeur.encrier' },
    steps: [
      { kind: 'talk', who: 'isao', talk: 'coeur.isao.refus', goal: 'Demande sa signature à Isao, sur les marches de la tour.' },
      {
        kind: 'find', goal: 'Compte les clochettes d’Isao, à l’école.',
        spots: [
          { at: quartier('school', -3, -12, 'Armoire aux clochettes'), name: 'Une clochette de trop', note: 'Trente et un élèves, trente-deux clochettes. L’étiquette de la dernière est bien lisible, à l’encre violette. Elle dit « Ito ».' },
          { at: quartier('school', -2, 33, 'Banc des retenues'), name: 'Banc gravé', note: 'Une cloche au canif, avec sa hauteur, son épaisseur et sa note. Dessous, une autre main a gravé : « Pas pendant mon cours. »' },
          { at: quartier('school', -7, -20, 'Bureau d’Isao'), name: 'Copie jamais rendue', note: '« Que fais-tu si la porte est fermée ? » Réponse : « Je fonds une autre clé. » En marge : « Insolente. Juste. Vingt. »' },
        ],
      },
      { kind: 'talk', who: 'fumi', talk: 'coeur.fumi.ito', goal: 'Demande à Fumi qui était Ito.' },
      { kind: 'trial', game: 'sanctuaire', at: quartier('shrine', -2, -33, 'Atelier muré', { r: 5 }), goal: 'Traverse l’atelier muré de la fondeuse.', with: { rooms: ['echo', 'poids', 'lumiere'] } },
      {
        kind: 'find', goal: 'Regarde ce que la fondeuse a laissé derrière elle.',
        spots: [
          { at: quartier('shrine', -6, -26, 'Établi de la fondeuse'), name: 'Rond sans poussière', note: 'Dix ans de poussière partout, sauf un rond net, large comme un bol. Une petite cloche attendait là. On est venu la reprendre.' },
          { at: quartier('shrine', -3, -20, 'Four froid'), name: 'Moule d’argile', note: 'Deux tailles de pouces dans la terre, côte à côte. Le plus petit a glissé, et le grand a rattrapé la bosse sans l’effacer.' },
          { at: quartier('shrine', -4.8, -11.4, 'Clou aux commandes'), name: 'Bon de commande', note: '« Cinq cloches, hautes comme une porte. » Pas de nom. En bas, un « merci » qui brille quand on penche la feuille.' },
        ],
      },
      { kind: 'wait', hour: 1, at: quartier('arena', -7, 14, 'Barrière du stade', { r: 5 }), goal: 'Rejoins le stade. Isao a laissé un mot : « L’examen reprend au crépuscule. J’ai la poire. »' },
      { kind: 'talk', who: 'isao', talk: 'coeur.isao.ito', at: quartier('arena', -3, -12, 'Vestiaire du stade'), goal: 'Isao épluche une poire au vestiaire. Assieds-toi avec lui.' },
      // Trois manches (stade.js), devant le stade plein. La troisième est le grand duel contre Isao.
      { kind: 'trial', game: 'examen', at: PISTE, goal: 'Entre dans le stade et finis ce que le cor a coupé. Kenta a gardé sa bardane.', with: { exam: 'chunin', act: 2 } },
      { kind: 'talk', who: 'isao', talk: 'coeur.isao.veste', at: quartier('arena', -3, -12, 'Vestiaire du stade'), goal: 'Va voir comment se porte Isao.' },
      { kind: 'talk', who: 'kaede', talk: 'coeur.kaede.ligne', goal: 'Porte ta sacoche à Kaede. Elle a déjà enfilé l’aiguille.' },
      { kind: 'talk', who: 'genjiro', talk: 'coeur.genjiro.salut', goal: 'Montre le rabat de ta sacoche à Genjirô.' },
    ],
    reward: [{ rank: 2 }, { xp: 200 }, { money: 60 }],
  },
}

export const items = {
  'mot-merci': { name: 'Mot du payeur', kind: 'key', text: '« Merci. Gardez la monnaie. » L’encre brille quand on la penche, comme du sable mouillé.' },
  'souche-gourde': { name: 'Souche 112', kind: 'key', text: '« Une gourde de courrier, cabossée. » Le nom est parti. La bosse est restée.' },
  'veste-isao': { name: 'Veste d’Isao', kind: 'gift', text: 'De la craie dans une poche, une punaise dans l’autre. Il a raccourci les manches avant le duel, sans le dire.' },
}
export const foes = {}
export const secrets = {}
