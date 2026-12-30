// Ce que les gens du village disent entre deux quêtes, à mesure que l'histoire avance.
// Les personnes sont définies dans « feuille » et dans gens.js : leur « chat » renvoie ici.
import { enTournee, tournee } from './villes.js'

const porter = { is: ['coeur.fin', 'porter'] }
const garder = { is: ['coeur.fin', 'garder'] }
const rompre = { is: ['coeur.fin', 'rompre'] }
const retrouve = { flag: 'liens.takeru.retour' }
const perdu = { all: [{ flag: 'coeur.oubli' }, { not: 'liens.takeru.retour' }] }

export const talks = {
  'coeur.yorie.attend': { who: 'yorie', start: 'a', nodes: {
    a: { say: [
      ['yorie', 'Ta chaise est prête. Toi, non. On t’attend encore ailleurs, et je n’aime pas passer devant les gens.', { mood: 'ruse' }],
      ['hero', 'Qui m’attend ?'],
      ['yorie', 'Demande à Kaede. Elle tient la liste. Moi, je tiens la chaise.', { mood: 'joie' }],
    ] },
  } },
  'coeur.kaede.comptoir': {
    who: 'kaede',
    start: [
      { if: porter, to: 'inconnu' }, { if: rompre, to: 'registres' }, { if: { all: [garder, { is: ['kaede.sait', 'confiance'] }] }, to: 'jeudi' }, { if: garder, to: 'papier' },
      { if: { done: 'coeur.passation' }, to: 'mere' }, { if: enTournee, to: 'tournee' }, { if: { done: 'coeur.vallee' }, to: 'bols' }, { if: perdu, to: 'brioche' }, 'plis',
    ],
    nodes: {
      plis: { say: [
        ['kaede', 'Un pli fermé, deux plis fermés, un colis qui sonne. Avant, je ne demandais rien.', { mood: 'doute' }],
        ['hero', 'Et maintenant ?'],
        ['kaede', 'Je demande si c’est lourd. C’est un début.', { mood: 'peine' }],
      ] },
      brioche: { say: [
        ['kaede', 'Takeru est passé. Il m’a demandé qui tu étais. J’ai dit : mon meilleur courrier. Il a répondu que ça se voyait.', { mood: 'peine' }],
        ['hero', 'C’est gentil.', { mood: 'peine' }],
        ['kaede', 'Il t’a laissé une brioche. « Pour la personne polie. » Mange-la vite, avant que je la lui fasse avaler avec le papier.', { mood: 'colère', shot: 'close' }],
      ] },
      tournee: { say: [
        ['kaede', 'Le conseil peut attendre. Ta tournée, non. Voilà ce qui reste.'],
        ...tournee,
        ['hero', 'Et après ?'],
        ['kaede', 'Après, tu rentres, et Yorie te donne une chaise.', { mood: 'joie' }],
      ] },
      bols: { say: [
        ['kaede', 'Dix-sept soupes, ce matin. Le premier jour, il m’en fallait deux cent douze. Les gens rentrent chez eux. C’est bien.', { mood: 'doute' }],
        ['hero', 'Vous avez l’air déçue.'],
        ['kaede', 'J’avais racheté des bols.', { mood: 'peine', shot: 'close' }],
        ['kaede', 'Okatsu m’en a pris un. Il est sur son étagère, à côté du colis de Jihei. Elle ne l’a pas ouvert non plus. On a dit un an.', { mood: 'peine', if: { flag: 'crue.silence' } }],
      ] },
      mere: { say: [
        ['kaede', 'Ma mère m’a écrit. Quatre pages sur la chèvre du voisin. Deux mots sur moi.'],
        ['hero', 'Lesquels ?'],
        ['kaede', '« Trop maigre. » C’est la plus belle lettre que j’aie reçue. Ne le répète pas.', { mood: 'joie', shot: 'close' }],
      ] },
      registres: { say: [
        ['kaede', 'J’ai manqué de pages. J’ai collé trois registres ensemble. Il ne ferme plus.', { mood: 'joie' }],
        ['kaede', 'Un monsieur est passé, avec de la cire sous les ongles. Il voulait s’envoyer une carte à lui-même. Juste pour voir son nom sur l’enveloppe.', { mood: 'peine' }],
        ['hero', 'C’était quoi, son nom ?'],
        ['kaede', 'Kisaburo. Il l’a écrit avec deux fautes. Il n’avait plus l’habitude.', { mood: 'peine', shot: 'close' }],
      ] },
      jeudi: { say: [
        ['kaede', 'Hier soir, c’était un monsieur qui collectionnait les bouchons. J’ai pleuré pour des bouchons.', { mood: 'peine' }],
        ['hero', 'On peut sauter une semaine.'],
        ['kaede', 'Non. Il n’a que nous.', { shot: 'close' }],
      ] },
      papier: { say: [
        ['kaede', 'Tu maigris, et ton manteau grossit.', { mood: 'doute' }],
        ['hero', 'C’est du papier.'],
        ['kaede', 'J’en porte depuis vingt ans, du papier. Il ne m’a jamais fait cette tête-là.', { mood: 'peine', shot: 'close' }],
      ] },
      inconnu: { say: [
        ['kaede', 'Bonjour. C’est pour un envoi ?'],
        ['hero', 'Je travaille ici.', { mood: 'peine' }],
        ['kaede', 'Je connais tous les miens. Attends. Page quatre. C’est mon écriture, et c’est souligné. Je ne souligne jamais.', { mood: 'peine', shot: 'close' }],
        ['kaede', 'Bon. Tu commences à quelle heure ?', { mood: 'doute' }],
        ['hero', 'Tout de suite.'],
        ['kaede', 'Tu es en avance. Ça me plaît. J’ai l’impression que je vais te le dire souvent.', { mood: 'joie' }],
      ] },
    },
  },

  'coeur.takeru.rambarde': {
    who: 'takeru',
    start: [{ if: porter, to: 'inconnu' }, { if: rompre, to: 'circulation' }, { if: { all: [garder, retrouve] }, to: 'ami' }, { if: garder, to: 'neuf' }, 'revenu'],
    nodes: {
      revenu: { say: [
        ['takeru', 'J’ai voulu compter les bonjours polis que je t’ai dits. J’ai arrêté à trente. J’avais honte.', { mood: 'peine' }],
        ['hero', 'Tu étais très courtois.'],
        ['takeru', 'C’est bien ce que je dis. Insulte-moi, qu’on soit quittes.', { mood: 'colère' }],
        ['hero', 'Ta rambarde est de travers.', { mood: 'joie' }],
        ['takeru', 'Merci.', { mood: 'joie', shot: 'close' }],
      ] },
      circulation: { say: [
        ['takeru', 'Ils s’arrêtent tous au milieu du pont. Ils se regardent, et ils se tombent dans les bras. Je fais la circulation.', { mood: 'joie' }],
        ['hero', 'Ça bouchonne ?'],
        ['takeru', 'J’ai levé la main pour dire stop. On me l’a serrée. Onze fois.', { mood: 'joie', shot: 'close' }],
      ] },
      ami: { say: [
        ['takeru', 'Tu as raté trois marches, hier. Tu connais cet escalier depuis tes six ans.', { mood: 'doute' }],
        ['hero', 'Je lis tard.'],
        ['takeru', 'Alors lis-le-moi. Je dormirai à la deuxième page, mais je serai là.', { mood: 'peine', shot: 'close' }],
      ] },
      neuf: { say: [
        ['takeru', 'Douzième jour de notre amitié. Tu sais déjà comment je prends mon thé et de quel côté je tombe. Je trouve que tu vas vite.', { mood: 'ruse' }],
        ['hero', 'J’ai pris de l’avance.'],
        ['takeru', 'Tu fais une drôle de tête, quand tu dis ça. Je finirai par savoir laquelle.', { mood: 'doute', shot: 'close' }],
      ] },
      inconnu: { say: [
        ['takeru', 'Tu t’appuies à gauche. C’est exactement là que je n’ai personne.', { mood: 'doute' }],
        ['hero', 'Je peux me pousser.'],
        ['takeru', 'Surtout pas. C’est quoi, ton nom ?', { mood: 'joie' }],
        ['hero', '{nom}.'],
        ['takeru', 'Tiens. J’ai déjà ce nom-là sous mon pont. Vous vous connaissez ?', { mood: 'ruse' }],
        ['hero', 'Un peu.', { mood: 'peine', shot: 'close' }],
      ] },
    },
  },

  'coeur.rino.trousse': {
    who: 'rino',
    start: [{ if: porter, to: 'inconnu' }, { if: rompre, to: 'riz' }, { if: garder, to: 'encre' }, { if: { done: 'coeur.convoi' }, to: 'merci' }, { if: perdu, to: 'pouls' }, 'talon'],
    nodes: {
      talon: { say: [
        ['rino', 'Talon gauche usé, talon droit neuf. Tu boites, ou tu hésites ?', { mood: 'ruse' }],
        ['hero', 'Je porte le sac à gauche.'],
        ['rino', 'Alors change d’épaule à chaque ville. Je ne soigne pas les gens qui penchent.', { mood: 'joie' }],
      ] },
      pouls: { say: [
        ['rino', 'J’ai regardé ses yeux, ses oreilles, son pouls. Takeru va très bien. C’est ça que je ne lui pardonne pas.', { mood: 'colère' }],
        ['hero', 'Ce n’est pas sa faute.'],
        ['rino', 'Je sais. Je me donne le droit d’être injuste jusqu’à midi.', { mood: 'peine', shot: 'close' }],
      ] },
      merci: { say: [
        ['rino', 'Trois personnes m’ont dit merci, ce matin. Il y en a une qui m’a demandé si je dormais. Celle-là, je la garde.', { mood: 'joie' }],
        ['hero', 'Et tu dors ?'],
        ['rino', 'Je plie des bandes. C’est pareil, avec les yeux ouverts.', { mood: 'épuisé' }],
      ] },
      riz: { say: [
        ['rino', 'Il a repris du riz. Trois fois. Ma mère compte ses cuillerées comme d’autres comptent leurs pièces.', { mood: 'joie' }],
        ['hero', 'Et toi ?'],
        ['rino', 'Moi, je lui fais la tête. Dix ans de retard au dîner. Il ne va pas s’en tirer avec un sourire.', { mood: 'joie', shot: 'close' }],
      ] },
      encre: { say: [
        ['rino', 'Tu te frottes les yeux. Montre tes mains. De l’encre. Encore de l’encre.', { mood: 'doute' }],
        ['hero', 'Je travaille tard.'],
        ['rino', 'Je t’ai mis de la camomille dans la poche. Dans l’autre. Celle-là est déjà prise.', { mood: 'peine', shot: 'close' }],
      ] },
      inconnu: { say: [
        ['rino', 'Assieds-toi. Ta tête ne me dit rien, mais je connais cette cheville.', { mood: 'doute' }],
        ['hero', 'Tu l’as bandée sept fois.'],
        ['rino', 'Huit, avec maintenant. Tu t’appelles comment ?', { mood: 'ruse' }],
        ['hero', '{nom}.'],
        ['rino', 'C’est joli. Ne bouge pas.', { mood: 'peine', shot: 'close' }],
      ] },
    },
  },

  'coeur.mio.cour': {
    who: 'mio',
    start: [
      { if: porter, to: 'inconnu' }, { if: rompre, to: 'gateaux' }, { if: garder, to: 'tomber' }, { if: { all: [{ done: 'coeur.siege' }, { is: ['porte.soupe', 'dehors'] }] }, to: 'marmite' },
      { if: { done: 'liens.nao' }, to: 'troisieme' }, 'lampe',
    ],
    nodes: {
      lampe: { say: [
        ['mio', 'Quand on oublie quelqu’un, est-ce qu’il le sait ?', { mood: 'doute' }],
        ['hero', 'Je crois que oui.', { mood: 'peine' }],
        ['mio', 'Alors je laisse la lampe allumée. C’est moins vexant.', { shot: 'close' }],
      ] },
      troisieme: { say: [
        ['mio', 'Il a mangé les deux bols. J’ai dû en sortir un troisième. Je n’en avais jamais eu besoin.', { mood: 'joie' }],
        ['mio', 'Tu en veux un quatrième ?', { mood: 'joie', shot: 'close' }],
      ] },
      marmite: { say: [
        ['mio', 'Ils ont rendu la marmite. Lavée. Avec un mot dedans : « Il restait une carotte. On vous l’a laissée. »', { mood: 'joie' }],
        ['hero', 'Qui ça, ils ?'],
        ['mio', 'Ceux qui nous attaquaient. Kaede a gardé le mot. Moi, j’ai mangé la carotte.', { mood: 'ruse' }],
      ] },
      gateaux: { say: [
        ['mio', 'Tout le monde est venu demander pardon à Nao. Un par un. Il a réclamé un gâteau à chacun.', { mood: 'joie' }],
        ['hero', 'Et il les a eus ?'],
        ['mio', 'Onze. On a eu mal au ventre. C’était bien.', { mood: 'joie', shot: 'close' }],
      ] },
      tomber: { say: [
        ['mio', 'Pourquoi tu regardes les gens comme s’ils allaient tomber ?', { mood: 'doute' }],
        ['hero', 'Je fais ça ?'],
        ['mio', 'Oui. Et Nao te regarde pareil.', { mood: 'peine', shot: 'close' }],
      ] },
      inconnu: { say: [
        ['mio', 'Tu es qui ?', { mood: 'doute' }],
        ['hero', '{nom}.'],
        ['mio', 'J’ai sorti trois bols. Il y a Nao, il y a moi, et je ne sais pas pour qui est le troisième.', { mood: 'doute' }],
        ['mio', 'Tu as faim ?', { shot: 'close' }],
        ['hero', 'Oui.', { mood: 'joie' }],
      ] },
    },
  },

  // Nao au relais, une fois la cloche tranchée. Sa présence est définie dans « liens ».
  'coeur.nao.apres': { who: 'nao-relais', start: [{ if: porter, to: 'inconnu' }, { if: rompre, to: 'bains' }, 'navets'], nodes: {
    bains: { say: [
      ['nao', 'Ils se souviennent tous de moi. Tous ! Omitsu m’a présenté la note des bains, avec un supplément pour le chant.', { mood: 'peur' }],
      ['hero', 'Tu vas payer comment ?'],
      ['nao', 'Je vais chanter jusqu’à ce qu’elle efface la dette.', { mood: 'ruse', shot: 'close' }],
    ] },
    navets: { say: [
      ['nao', 'La dame de la page onze m’a vendu des navets. Moi, je savais. Elle, non. J’ai laissé un pourboire énorme.', { mood: 'peine' }],
      ['hero', 'Elle a dit quoi ?'],
      ['nao', 'Que j’étais bizarre. Et elle a rajouté un navet.', { mood: 'peine', shot: 'close' }],
    ] },
    inconnu: { say: [
      ['nao', 'Salut ! Assieds-toi là, à ma droite. La place est toujours libre, je ne sais pas pourquoi, les gens se mettent à gauche.', { mood: 'joie' }],
      ['hero', 'Je te laisse mes oignons.'],
      ['nao', 'Comment tu sais que je les garde pour la fin ?', { mood: 'doute' }],
      ['hero', 'Une intuition.', { mood: 'peine' }],
      ['nao', 'Tu as des intuitions très précises. Reviens demain, on verra si ça marche avec le riz.', { mood: 'joie', shot: 'close' }],
    ] },
  } },

  'coeur.isao.appel': { who: 'isao', start: [
    { if: porter, to: 'inconnu' }, { if: rompre, to: 'chaises' }, { if: garder, to: 'pause' },
    { if: { is: ['jonin.sucre', 'isao'] }, to: 'tiroir' }, { if: { is: ['jonin.sucre', 'koma'] }, to: 'paille' }, { if: { is: ['jonin.sucre', 'takeru'] }, to: 'compte' }, 'copies',
  ], nodes: {
    // Le dernier sucre du sac, la nuit des huit enfants.
    tiroir: { say: [
      ['isao', 'Le sucre que tu m’as rendu est toujours dans mon tiroir.', { mood: 'calme' }],
      ['hero', 'Vous ne l’avez pas mangé ?'],
      ['isao', 'Il en est parti quarante, et un seul est revenu. On ne mange pas un sucre pareil.', { mood: 'peine', shot: 'close' }],
    ] },
    paille: { say: [
      ['isao', 'Koma garde un sucre dans sa chaussure, sous la paille. C’est pour la rivière, le jour où elle s’excusera.', { mood: 'joie' }],
      ['hero', 'Elle y croit ?'],
      ['isao', 'Elle a déjà préparé ce qu’elle lui dira. Ça commence par : « C’est moi, huit. »', { mood: 'peine', shot: 'close' }],
    ] },
    compte: { say: [
      ['isao', 'Il manque toujours un sucre à mon compte. Takeru m’a dit qu’il n’était au courant de rien. Je n’avais pas encore posé la question.', { mood: 'joie' }],
      ['hero', 'Il ment très mal.'],
      ['isao', 'C’est ce que je préfère chez lui. Ne le lui répète pas, il s’entraînerait.', { mood: 'ruse', shot: 'close' }],
    ] },
    copies: { say: [
      ['isao', 'Après ce que tu as montré là-haut, je devrais te vouvoyer. J’ai une meilleure idée : tu vas corriger mes copies.', { mood: 'ruse' }],
      ['hero', 'Il y en a combien ?'],
      ['isao', 'Trente et une. Ils ont tous copié sur le même. Et le même s’est trompé.', { mood: 'joie' }],
    ] },
    chaises: { say: [
      ['isao', 'J’ai fait l’appel. Il manquait des chaises. En trente ans, je n’avais jamais été content de manquer de chaises.', { mood: 'joie', shot: 'close' }],
      ['hero', 'Sakichi en taille ?'],
      ['isao', 'Il pleure dessus. Ça fait gonfler le bois. Je lui ai demandé de pleurer à côté.', { mood: 'ruse' }],
    ] },
    pause: { say: [
      ['isao', 'Pendant l’appel, je m’arrête toujours au même endroit. Les enfants croient que je reprends mon souffle.', { mood: 'doute' }],
      ['hero', 'Et vous faites quoi ?'],
      ['isao', 'J’attends que quelqu’un réponde. Tu ne dis rien ? D’habitude, tu te moques.', { mood: 'peine', shot: 'close' }],
    ] },
    inconnu: { say: [
      ['isao', 'Tu cherches la salle des retenues ? Deuxième porte, sous l’horloge arrêtée.', { mood: 'ruse' }],
      ['hero', 'Je connais.', { mood: 'joie' }],
      ['isao', 'Ah ? Je n’oublie jamais un cancre. J’en déduis que tu travaillais bien.', { mood: 'doute' }],
      ['hero', 'J’ai eu quatre sur vingt.'],
      ['isao', 'Avec moi ? Alors tu parlais à ton voisin. Il était drôle, au moins ?', { mood: 'joie', shot: 'close' }],
    ] },
  } },

  'coeur.genjiro.gond': { who: 'genjiro', start: [{ if: porter, to: 'inconnu' }, { if: rompre, to: 'halte' }, { if: garder, to: 'demain' }, { if: { done: 'coeur.siege' }, to: 'gond' }, 'beignet'], nodes: {
    beignet: { say: [
      ['genjiro', 'Il me reste un beignet du col, dans cette poche. Il est dur comme une charnière. Je ne le mange pas et je ne le jette pas.', { mood: 'doute' }],
      ['hero', 'Pourquoi ?'],
      ['genjiro', 'Je l’avais promis à quelqu’un d’en face. Il n’est pas repassé.', { mood: 'peine', shot: 'close' }],
    ] },
    gond: { say: [
      ['genjiro', 'Elle grince, depuis l’autre nuit. Ce n’est pas la porte, c’est le gond du bas. Il a tenu trois cents personnes. Il a le droit de se plaindre.', { mood: 'joie' }],
      ['hero', 'Vous allez le graisser ?'],
      ['genjiro', 'Quand il aura fini de raconter.', { mood: 'ruse', shot: 'close' }],
    ] },
    halte: { say: [
      ['genjiro', 'Je dis « halte », comme toujours. Et ils s’arrêtent, ils touchent la porte, et ils pleurent. Il va falloir que je change de mot.', { mood: 'peine' }],
      ['hero', 'Essayez « entrez ».', { mood: 'joie' }],
      ['genjiro', 'C’est plus long à dire. J’ai le temps.', { mood: 'joie', shot: 'close' }],
    ] },
    demain: { say: [
      ['genjiro', 'Un homme s’est arrêté sous la porte. Il m’a demandé s’il n’avait rien oublié. J’ai regardé ses mains. Il avait tout.', { mood: 'doute' }],
      ['hero', 'Vous avez répondu quoi ?'],
      ['genjiro', 'De repasser demain. Je le dis à beaucoup de monde, en ce moment. Tu as une idée, toi ?', { mood: 'peine', shot: 'close' }],
    ] },
    inconnu: { say: [
      ['genjiro', 'Bonsoir. Le banc est libre. Je le garde toujours libre à cette heure-là. Je ne sais plus pour qui.', { mood: 'doute' }],
      ['hero', 'Merci de l’avoir gardé.', { mood: 'peine' }],
      ['genjiro', 'Tu me dis ton nom ? J’aime bien commencer par là.', { mood: 'joie' }],
      ['hero', '{nom}.'],
      ['genjiro', 'C’est joli.', { mood: 'joie', shot: 'close' }],
    ] },
  } },

  'coeur.kuzuri.barre': { who: 'kuzuri', start: [{ if: { flag: 'sommet.merci' }, to: 'note' }, 'duel'], nodes: {
    note: { say: [
      ['kuzuri', 'Merci de vous arrêter. J’ai ici une ligne barrée. « Merci », et puis un nom, sous le trait. C’est mon écriture.', { mood: 'doute' }],
      ['hero', 'C’était important ?'],
      ['kuzuri', 'Je ne barre que ce que je suis certain de retenir. C’est la première erreur de ce carnet.', { mood: 'peine', shot: 'close' }],
    ] },
    duel: { say: [
      ['kuzuri', 'Merci de vous arrêter. Quelqu’un m’a battu, aux écluses. Tout le monde s’en souvient, et personne ne sait me dire qui.', { mood: 'doute' }],
      ['hero', 'Vous lui voulez quoi ?'],
      ['kuzuri', 'Lui demander si la rivière va bien. Je n’ose plus regarder.', { mood: 'peine', shot: 'close' }],
    ] },
  } },

  'coeur.yorie.laine': { who: 'yorie', start: 'a', nodes: {
    a: { say: [
      ['yorie', 'Vous portez une écharpe qui me ressemble.', { mood: 'doute' }],
      ['hero', 'Elle gratte.', { mood: 'joie' }],
      ['yorie', 'Alors c’est bien moi.', { mood: 'joie', shot: 'close' }],
    ] },
  } },

  'coeur.fumi.tiroir': { who: 'fumi', start: [{ if: porter, to: 'fiche' }, { if: rompre, to: 'crampe' }, 'levres'], nodes: {
    crampe: { say: [
      ['fumi', 'Je remplis les lignes blanches. Les gens viennent, ils disent leur nom, et j’écris. J’ai une crampe magnifique.', { mood: 'joie' }],
      ['hero', 'Il vous en reste ?'],
      ['fumi', 'Sept. Je ne me presse pas. J’aime bien attendre quelqu’un.', { mood: 'joie', shot: 'close' }],
    ] },
    levres: { say: [
      ['fumi', 'Vos lèvres bougent quand vous marchez. Vous récitez ?', { mood: 'doute' }],
      ['hero', 'Une liste de courses.'],
      ['fumi', 'Elle est longue. Et elle est par ordre d’arrivée. Je reconnais un registre, même à l’oreille.', { mood: 'peine', shot: 'close' }],
    ] },
    fiche: { say: [
      ['fumi', 'Chut. J’ai une fiche à votre nom. Très complète. Depuis que je l’ai relue, je n’arrive plus à fermer le tiroir.', { mood: 'peine' }],
      ['hero', 'Il force ?'],
      ['fumi', 'Non. C’est moi.', { mood: 'peine', shot: 'close' }],
    ] },
  } },

  'coeur.gorobei.trop': { who: 'gorobei', start: [{ if: porter, to: 'premiere' }, { if: rompre, to: 'avant' }, 'menu'], nodes: {
    avant: { say: [
      ['gorobei', 'Quarante couverts d’un coup ! Et ils le veulent tous « comme avant » ! J’ai changé trois fois de bouillon, moi, depuis avant !', { mood: 'colère' }],
      ['hero', 'Vous avez servi quoi ?'],
      ['gorobei', 'Le vieux. Le mauvais. Ils ont pleuré dedans, ça l’a rallongé.', { mood: 'joie', shot: 'close' }],
    ] },
    menu: { say: [
      ['gorobei', 'Tous les soirs, je sers un bol de trop. Alors je l’ai mis à la carte. « Bol de trop, moitié prix. » C’est ce qui part le mieux.', { mood: 'ruse' }],
      ['hero', 'Qui le prend ?'],
      ['gorobei', 'Les gens qui mangent seuls. Ils disent que ça tient compagnie.', { mood: 'peine', shot: 'close' }],
    ] },
    premiere: { say: [
      ['gorobei', 'Première fois chez moi ? Assieds-toi. Non, pas celui-là, il…', { mood: 'joie' }],
      ['gorobei', 'Tu as calé le pied sans regarder.', { mood: 'doute' }],
      ['hero', 'L’habitude.'],
      ['gorobei', 'Personne n’a l’habitude de ce tabouret. Mange. C’est offert, tu me fais peur.', { mood: 'joie', shot: 'close' }],
    ] },
  } },

  // ——— Après « porter » : plus personne ne connaît le héros, mais l'encre, les coutures et les entailles sont restées.
  'coeur.kiyose.place': { who: 'kiyose', start: 'a', nodes: {
    a: { say: [
      ['kiyose', 'J’ai cousu tous ceux du col sur la même bande. Entre le grand à la chaise et moi, j’ai laissé une place. Je ne laisse jamais de place.', { mood: 'doute' }],
      ['hero', 'C’était peut-être pour respirer.'],
      ['kiyose', 'J’ai fait un ourlet autour. On ne fait pas d’ourlet autour de rien.', { mood: 'peine', shot: 'close' }],
      ['kiyose', 'Tu ne trembles pas, toi. Tiens-moi donc la lampe.'],
    ] },
  } },
  'coeur.oren.silence': { who: 'oren', start: 'a', nodes: {
    a: { say: [
      ['oren', 'Pardon, une question. On s’est déjà fait la guerre, vous et moi ?', { mood: 'doute' }],
      ['hero', 'Un peu.'],
      ['oren', 'Ah. Et qui a gagné ?', { mood: 'peur' }],
      ['hero', 'Toi. Tu t’es arrêté de taper.'],
      ['oren', 'Alors c’était ça, le rythme. Je le cherchais depuis le début.', { mood: 'joie', shot: 'close' }],
    ] },
  } },
  'coeur.tomoyo.merci': { who: 'coeur.tomoyo', start: 'a', nodes: {
    a: { say: [
      ['coeur.tomoyo', 'Un jeton, une serviette, pas de chansons. Vous êtes de passage ?'],
      ['hero', 'J’habite à côté.'],
      ['coeur.tomoyo', 'Quelqu’un m’a rendu Benkichi. Je ne sais plus qui. Alors, dans le doute, je remercie tout le monde. C’est épuisant.', { mood: 'peine', shot: 'close' }],
      ['coeur.tomoyo', 'Merci. Voilà, c’est fait. Le jeton, vous le payez quand même.', { mood: 'ruse' }],
    ] },
  } },
  'coeur.banri.heure': { who: 'coeur.banri', start: 'a', nodes: {
    a: { say: [
      ['coeur.banri', 'J’ai une heure de trop dans ma semaine. Quelqu’un me l’a donnée, et je ne sais plus à qui la rendre.', { mood: 'doute' }],
      ['hero', 'Gardez-la.'],
      ['coeur.banri', 'Ce n’est pas réglementaire. Asseyez-vous. On la dépense à deux, et j’écris « panne ».', { mood: 'joie', shot: 'close' }],
    ] },
  } },
  'coeur.asagi.glisse': { who: 'coeur.asagi', start: 'a', nodes: {
    a: { say: [
      ['coeur.asagi', 'Toi, les gens te regardent, ils sourient, et ça glisse. Je connais. J’ai fait dix ans.', { mood: 'peine' }],
      ['hero', 'Et ça passe ?'],
      ['coeur.asagi', 'Non. Mais on entend des choses formidables. Viens, la dame au chapeau arrive.', { mood: 'ruse', shot: 'close' }],
    ] },
  } },
  'coeur.otsuru.facture': { who: 'otsuru', start: 'a', nodes: {
    a: { say: [
      ['otsuru', 'Ne bouge pas. Cet ourlet est de moi. Cette reprise au coude aussi. Et je n’ai pas une seule facture à ton nom.', { mood: 'doute' }],
      ['hero', 'Vous ne m’en avez jamais fait.'],
      ['otsuru', 'Moi ? Alors je t’aimais beaucoup.', { mood: 'peine', shot: 'close' }],
      ['otsuru', 'Tes manches sont trop courtes de deux doigts. Donne. On verra plus tard qui tu es.', { mood: 'joie' }],
    ] },
  } },
  'coeur.heita.retard': { who: 'heita', start: 'a', nodes: {
    a: { say: [
      ['heita', 'J’ai relu mon carnet. Tous les soirs, j’ai écrit : « Tout est calme, sauf {nom}, qui rentre tard. » Je ne sais pas qui c’est, et je m’inquiète.', { mood: 'peur' }],
      ['hero', 'C’est moi.'],
      ['heita', 'Ah.', { mood: 'doute' }],
      ['heita', 'Tu rentres tard.', { mood: 'joie', shot: 'close' }],
    ] },
  } },
  'coeur.tama.bonjour': { who: 'tama', start: 'a', nodes: {
    a: { say: [
      ['tama', 'Guichet. C’est pour quoi ?'],
      ['hero', 'Pour dire bonjour.'],
      ['tama', 'Attends, je cherche la case. « Bonjours. » Il y en a déjà quarante et un, tous de la même personne. C’est mon écriture, et personne ne m’a prévenue !', { mood: 'colère' }],
      ['tama', 'Quarante-deux. Signe là. Et reviens demain, sinon tu fausses la colonne.', { mood: 'joie', shot: 'close' }],
    ] },
  } },
  'coeur.ofuku.assise': { who: 'ofuku', start: 'a', nodes: {
    a: { say: [
      ['ofuku', 'Le mardi, je mange au pont. Assise. Quelqu’un m’a trouvé un siège, un soir. Gorobei jure que c’est lui, et il rougit jusqu’à la louche.', { mood: 'ruse' }],
      ['hero', 'Il doit avoir ses raisons.'],
      ['ofuku', 'Il a peur de ne pas savoir qui. Moi aussi. Prends une botte, va. Celle du dessus, elle est de ce matin.', { mood: 'peine', shot: 'close' }],
    ] },
  } },
  'coeur.sakichi.panne': { who: 'sakichi', start: 'a', nodes: {
    a: { say: [
      ['sakichi', 'Vingt-trois baguettes, et je ne sais mettre que vingt-deux noms dessus. J’ai déjà eu cette panne. Ce n’était pas la même baguette.', { mood: 'doute' }],
      ['hero', 'C’est laquelle, cette fois ?'],
      ['sakichi', 'Celle d’à côté. Approche. Mets-toi contre. Plus droit que ça.', { mood: 'peur' }],
      ['sakichi', 'Voilà. Neuf doigts, et je ne me trompe jamais.', { mood: 'joie', shot: 'close' }],
    ] },
  } },

  // ——— Quand tous les noms sont rentrés, dans « rompre » comme dans « porter ».
  'coeur.tomekichi.oriku': { who: 'tomekichi', start: 'a', nodes: {
    a: { say: [
      ['tomekichi', 'Oriku. J’ai retrouvé avec qui je me disputais. J’ai rouvert la fenêtre, et j’ai perdu trois fois avant midi.', { mood: 'peine' }],
    ] },
  } },
  'coeur.hatsue.poirier': { who: 'hatsue', start: 'a', nodes: {
    a: { say: [
      ['hatsue', 'Ces graines viennent de la vallée de Kaede. Je le dis à chaque client, maintenant. Même à ceux qui demandent des radis.', { mood: 'joie' }],
    ] },
  } },
}
