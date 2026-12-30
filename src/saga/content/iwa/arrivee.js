// La ville de pierre, de la minute assise jusqu'au deuxième œuf : arriver, écouter, creuser, compter les places vides.
// Mineurs cités ici : Rokuta 17 ans, Shimeko 31 (lacets), Sahei 40 (compte en mangeant), Natsuno 26 (éternue par trois),
// Kinzô (deux fois le tour de l'école), Umekichi (second soufflet), Harue 29 (mère de Mitsu), Isoji 33 (père de Kota).
import { L } from './lieux.js'

// La nuit, Dôgo ne lit plus les lèvres : on lui écrit dans la main.
const paume = (mots, more) => ['hero', '[Dans sa paume : « ' + mots + ' »]', ...(more ? [more] : [])]
const si = (fait, valeur) => ({ is: [fait, valeur] })

export const talks = {
  // 1. Onze heures quarante
  'iwa.arrivee.gora': { who: 'gora', start: [{ if: { flag: 'iwa.minute' }, to: 'retour' }, { if: { all: [{ flag: 'iwa.nuit' }, { not: { hour: 0 } }] }, to: 'encore' }, { if: { not: { hour: 0 } }, to: 'nuit' }, 'a'], nodes: {
    // La minute se passe en plein jour. De nuit, Gôra ferme la balance et envoie dormir.
    nuit: {
      say: [
        ['gora', 'C’est fermé. La nuit, je ne pèse personne. Tout le monde est lourd.', { mood: 'épuisé' }],
        ['hero', 'Je cherche la ville.'],
        ['gora', 'Tu as les pieds dessus. Elle descend, elle tourne, et elle dort.', { mood: 'ruse' }],
        ['gora', 'Il y a un banc, en face. Celui du bout ne ronfle pas. Demain, tu passes sur ma balance, comme les mules.'],
      ],
      pick: [
        { text: '[S’asseoir au bout du banc]', to: 'banc', do: { start: 'iwa.arrivee' } },
        { text: 'Je vais marcher encore un peu.', to: 'marcher' },
      ],
    },
    banc: { say: [['gora', 'Et ne parle pas aux pavés. Il y a déjà quelqu’un qui s’en occupe.', { mood: 'doute' }]] },
    marcher: { say: [['gora', 'Marche au milieu. Les pavés du bord, on me les retourne.', { mood: 'épuisé' }]], do: { set: 'iwa.nuit' } },
    encore: {
      say: [['gora', 'Encore debout ? Le banc n’a pas bougé. Lui, au moins.', { mood: 'ruse' }]],
      pick: [
        { text: '[S’asseoir au bout du banc]', to: 'banc', do: { start: 'iwa.arrivee' } },
        { text: 'Encore un tour.', to: 'tour' },
      ],
    },
    tour: { say: [['gora', 'Tu fais le tour, je le sens. Ma balance bouge quand tu passes.', { mood: 'doute' }]] },
    a: {
      say: [
        ['gora', 'Bouge pas. Quarante-neuf kilos. Et une clochette.', { mood: 'joie' }],
        ['hero', 'Cinquante.'],
        ['gora', 'Quarante-neuf. Tu as un caillou dans la sandale gauche, je l’ai déduit.', { mood: 'ruse' }],
        ['gora', 'Gôra. Je pèse tout ce qui entre : les mules, les sacs, les menteurs. Tu n’as rien mangé depuis hier, ça s’entend. Tiens, un œuf. Il est salé.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Vous n’en voulez pas ?', to: 'trop' },
        { text: '[Le manger en deux bouchées]', to: 'mange' },
        { text: 'Vous donnez un œuf à tous les gens qui passent ?', to: 'tous' },
      ],
    },
    trop: { say: [['gora', 'J’en fais deux et j’en mange un. C’est la casserole. Elle est trop grande, un œuf tout seul s’y cogne.', { mood: 'ruse' }]], to: 'minute', do: { set: ['iwa.oeuf', 'trop'] } },
    mange: { say: [['gora', 'Deux bouchées ! Les gens qui grignotent autour du jaune, je ne leur confie pas un mur.', { mood: 'joie' }]], to: 'minute', do: { set: ['iwa.oeuf', 'mange'] } },
    tous: { say: [['gora', 'À tous, oui. Enfin, j’imagine. Je ne tiens pas de liste.', { mood: 'joie' }]], to: 'minute', do: { set: ['iwa.oeuf', 'tous'] } },
    minute: {
      say: [
        ['gora', 'Bon. La rue descend, elle tourne, et les pavés sont à moi. Alors si tu en vois un qui remue, surtout, tu'],
        ['hero', 'Je quoi ?', { mood: 'doute', assis: { gora: 'sol', 'iwa.marmites': 'sol', 'iwa.muletier': 'sol', 'iwa.ancienne': 'sol', 'iwa.porteur': 'sol', 'iwa.herbes': 'sol' } }],
        ['hero', 'Vous êtes par terre.'],
        ['hero', 'Toute la rue est par terre. Le marchand de marmites en a gardé une sur les genoux.', { mood: 'doute', shot: 'wide' }],
      ],
      pick: [
        { text: '[S’asseoir aussi]', to: 'assise' },
        { text: '[Rester debout et compter les secondes]', to: 'debout' },
        { text: 'Quelqu’un est mort ?', to: 'mort' },
      ],
    },
    assise: {
      say: [
        ['hero', 'Le pavé est tiède.', { assis: 'sol', shot: 'wide' }],
        ['gora', 'Chut.'],
        ['hero', 'Je l’ai dit tout bas.'],
        ['gora', 'Tu as une clochette, caillou. Respire moins.', { mood: 'épuisé' }],
      ],
      to: 'releve', do: { set: ['iwa.minute', 'assise'] },
    },
    debout: {
      say: [
        ['hero', 'Trente et un. Trente-deux. Les mules ont baissé la tête, elles aussi.', { shot: 'wide' }],
        ['gora', 'Baisse-toi. Tu fais de l’ombre à quelqu’un.', { mood: 'épuisé' }],
        ['hero', 'À qui ?'],
        ['gora', 'Chut.'],
      ],
      to: 'releve', do: { set: ['iwa.minute', 'debout'] },
    },
    mort: {
      say: [
        ['gora', 'Chut. Pas maintenant.', { mood: 'épuisé' }],
        ['hero', 'Quand, alors ?', { shot: 'wide' }],
        ['gora', 'Dans quarante secondes.'],
      ],
      to: 'releve', do: { set: ['iwa.minute', 'mort'] },
    },
    releve: {
      say: [
        ['gora', 'le remets en place d’un coup de talon. Voilà, tu sais tout.', { mood: 'joie', assis: { hero: 'debout', gora: 'debout', 'iwa.marmites': 'debout', 'iwa.muletier': 'debout', 'iwa.ancienne': 'debout', 'iwa.porteur': 'debout', 'iwa.herbes': 'debout' } }],
        ['hero', 'Vous venez de passer une minute par terre.'],
        ['gora', 'Il est onze heures quarante.'],
        ['hero', 'Et alors ?'],
        ['gora', 'Et alors on s’assoit, c’est le règlement. C’est à cause de…', { mood: 'doute', shot: 'close' }],
        ['gora', 'Non, je l’avais sur la langue. Demande à Teppei, il a un article pour tout.', { mood: 'joie' }],
        ['hero', 'Soixante-quatre secondes. J’ai compté.', { if: si('iwa.minute', 'debout') }],
        ['gora', 'Alors on déborde.', { if: si('iwa.minute', 'debout'), mood: 'ruse' }],
        ['gora', 'D’habitude, les étrangers cherchent ce qu’on a fait tomber. Toi, non. Ça me plaît.', { if: si('iwa.minute', 'assise') }],
        ['hero', 'Donc personne n’est mort.', { if: si('iwa.minute', 'mort') }],
        ['gora', 'Ici ? On meurt très peu. J’ai vu les registres, c’est presque vexant.', { if: si('iwa.minute', 'mort'), mood: 'ruse' }],
      ],
      to: 'demande',
    },
    demande: {
      say: [
        ['gora', 'Puisque tu regardes où tu marches, rends-moi service. Ma balance ne revient jamais à zéro, et la nuit, on me retourne mes pavés.'],
        ['hero', 'Il y en a un que tout le monde enjambe.'],
        ['gora', 'Où ça ?', { mood: 'doute' }],
        ['hero', 'Là. Vous venez de l’enjamber.'],
        ['gora', 'Ah, celui-là. C’est par politesse.'],
      ],
      pick: [
        { text: 'Je vais les voir de près, vos pavés.', to: 'part', do: { start: 'iwa.arrivee' } },
        { text: 'Je suis là pour une cloche.', to: 'cloche', do: { start: 'iwa.arrivee' } },
        { text: 'Je pose d’abord mon sac à l’auberge.', to: 'sac' },
      ],
    },
    part: { say: [['gora', 'Repasse me prendre après, je te fais la visite. J’ai trois histoires, dont une vraie.', { mood: 'joie' }]] },
    cloche: {
      say: [
        ['gora', 'Quelle cloche ?', { mood: 'doute', shot: 'close' }],
        ['hero', 'Je ne sais pas encore.'],
        ['gora', 'Alors commence par les pavés. C’est plus bas, et ça ne réveille personne.', { mood: 'ruse' }],
      ],
      do: { set: 'iwa.cloche.dite' },
    },
    sac: { say: [['gora', 'Pose, pose. La rue ne va pas s’en aller. Quoique.', { mood: 'joie' }]] },
    retour: {
      say: [['gora', 'Te revoilà, et toujours quarante-neuf. Mes pavés se retournent pendant que tu te promènes.', { mood: 'ruse' }]],
      pick: [
        { text: 'J’y vais. Lequel d’abord ?', to: 'part', do: { start: 'iwa.arrivee' } },
        { text: '[Fixer l’aiguille de la balance]', to: 'aiguille' },
      ],
    },
    aiguille: { say: [['gora', 'Ne la regarde pas comme ça. Elle sait qu’elle a tort.', { mood: 'doute' }]] },
  } },

  'iwa.arrivee.hachiro': { who: 'hachiro', start: 'a', nodes: {
    a: {
      say: [
        ['hachiro', 'On retire sa main du pavé. Doucement. L’autre aussi.', { mood: 'colère' }],
        ['hero', 'Je lisais.'],
        ['hachiro', 'Un nom gravé, une main dessus : dégradation. Vingt ryôs, ou tu frottes. Il y en a six dans la rue.'],
        ['hachiro', 'Et un galon, en plus. À quatre pattes dans la rue. Je vais très bien dormir.', { if: { rank: 2 }, mood: 'épuisé' }],
        ['hero', 'Je suis en ville depuis une heure.'],
        ['hachiro', 'Je sais bien que ce n’est pas toi. Mais toi, tu es là.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: 'Et si je refuse ?', to: 'refuse' },
        { text: 'Qui les grave, alors ?', to: 'qui' },
        { text: '[Prendre la brosse]', to: 'brosse' },
      ],
    },
    refuse: {
      say: [
        ['hachiro', 'Je fais un rapport. Je le remets à mon caporal. Mon caporal le mange.'],
        ['hero', 'Il le quoi ?'],
        ['hachiro', 'C’est une chèvre. Ne ris pas, elle a de l’ancienneté.', { mood: 'colère' }],
      ],
      to: 'brosse',
    },
    qui: {
      say: [
        ['hachiro', 'Quelqu’un qui ne dort pas. Moi non plus, je ne dors pas : je frotte. On doit se croiser.', { mood: 'épuisé' }],
        ['hero', 'Vous n’avez jamais guetté ?'],
        ['hachiro', 'Pour quoi faire ? Il faudrait l’arrêter. Et le lendemain, je frotterais quoi ?', { mood: 'ruse' }],
      ],
      to: 'brosse',
    },
    brosse: {
      say: [
        ['hero', '« Natsuno, vingt-six ans. Elle éternuait par trois. »'],
        ['hachiro', 'On ne lit pas. On frotte.'],
        ['hero', '« Sahei, quarante ans. Il comptait en mangeant. »'],
        ['hachiro', 'Qu’est-ce que je viens de dire ?', { mood: 'colère' }],
        ['hero', 'Trois. Quatre. Cinq.'],
        ['hachiro', 'Voilà. Quand on se tait, ça part très bien.'],
        ['hero', '« Shimeko, trente et un ans. Elle détestait les lacets. »', { mood: 'doute', shot: 'close' }],
        ['hachiro', 'Eh bien ? Frotte.'],
      ],
      pick: [
        { text: '[Poser la brosse par terre]', to: 'pose' },
        { text: '[Frotter avec soin, juste à côté]', to: 'cote' },
        { text: 'Vous l’avez connue ?', to: 'connue' },
      ],
    },
    pose: {
      say: [
        ['hachiro', 'Elle ne mord pas, cette pierre.'],
        ['hero', 'Alors faites-le.'],
        ['hachiro', 'J’ai mal au poignet.'],
        ['hero', 'Depuis quand ?'],
        ['hachiro', 'Depuis celui-là. Il est intact depuis le printemps. Dans le registre, j’écris que la brosse est usée.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'vol', do: { set: ['iwa.nom', 'pose'] },
    },
    cote: {
      say: [
        ['hachiro', 'Tu frottes à côté.'],
        ['hero', 'C’est sale, à côté.'],
        ['hachiro', 'C’est même répugnant.', { mood: 'joie' }],
        ['hachiro', 'Appuie un peu, qu’on y croie. Moi, j’y ai passé tout le printemps.', { mood: 'peine' }],
      ],
      to: 'vol', do: { set: ['iwa.nom', 'cote'] },
    },
    connue: {
      say: [
        ['hachiro', 'Elle n’existe pas. J’ai fait trois registres. Trente et un ans de rien du tout.', { mood: 'colère' }],
        ['hero', 'Trois registres, pour un pavé.'],
        ['hachiro', 'J’étais dans le quartier.', { mood: 'doute' }],
        ['hachiro', 'Et puis rends-moi ma brosse, tiens. Tu frottes mal.', { mood: 'colère' }],
      ],
      to: 'vol', do: { set: ['iwa.nom', 'connue'] },
    },
    vol: {
      say: [
        ['hero', 'Votre brosse. Je l’avais posée une seconde.', { mood: 'doute' }],
        ['hachiro', 'Elle est sur le toit du potier.', { mood: 'doute' }],
        ['hero', 'Avec deux jambes dessous.'],
        ['hachiro', 'C’est du matériel numéroté ! Cours ! Moi je ne peux pas, j’ai un poignet !', { mood: 'colère' }],
      ],
    },
  } },

  'iwa.arrivee.mitsu': { who: 'mitsu', start: 'a', nodes: {
    a: {
      say: [
        ['mitsu', 'T’avances, je la casse en deux.', { mood: 'colère' }],
        ['mitsu', 'Et personne passe par le séchoir ! J’avais tout calculé sauf le séchoir !', { if: si('epreuve.iwa.arrivee', 3), mood: 'doute' }],
        ['mitsu', 'T’as cassé neuf tuiles. Moi, zéro. Je dis ça comme ça.', { if: si('epreuve.iwa.arrivee', 1), mood: 'ruse' }],
        ['hero', 'C’est une brosse.'],
        ['mitsu', 'Il en a qu’une.', { mood: 'ruse' }],
        ['hero', 'Tu es qui ?'],
        ['mitsu', 'Otsuya. Vingt ans. Veuve. Je vends des brosses.'],
        ['kota', 'Mitsu. Onze et demi. Elle vend rien.'],
        ['hero', 'La boîte a parlé.', { mood: 'doute' }],
        ['mitsu', 'C’est une boîte. Ça ment tout le temps.', { mood: 'ruse' }],
        ['kota', 'Elle a encore une dent de lait.'],
        ['mitsu', 'Kota ! Je négocie !', { mood: 'colère' }],
        ['mitsu', 'Alors voilà. Je garde la brosse. Toi, tu racontes au garde que je me suis envolée. C’est ma dernière offre.'],
      ],
      pick: [
        { text: '[Lui laisser la brosse]', to: 'laisse' },
        { text: 'Ça me coûte vingt ryôs, ton offre.', to: 'prix' },
        { text: 'Tu sais ce qu’il y a, sous les pavés ?', to: 'sais' },
      ],
    },
    laisse: {
      say: [
        ['mitsu', 'C’est tout ? Tu demandes rien ?', { mood: 'doute' }],
        ['hero', 'Non.'],
        ['mitsu', 'Ça se fait pas ! Redemande-la un peu. J’étais prête à monter jusqu’à deux ryôs et un caramel.', { mood: 'colère' }],
      ],
      to: 'suite',
    },
    prix: {
      say: [
        ['mitsu', 'Donne-m’en dix, à moi.'],
        ['hero', 'Pour faire quoi ?', { mood: 'doute' }],
        ['mitsu', 'Pour rien. Mais lui, il en demande vingt. T’en économises dix. Les gens savent pas compter, c’est fou.', { mood: 'ruse' }],
      ],
      to: 'suite',
    },
    sais: {
      say: [
        ['mitsu', 'Des vers de terre.', { mood: 'ruse' }],
        ['kota', 'Quand elle ment, ses oreilles deviennent rouges. Regarde.'],
        ['mitsu', 'C’est le soleil ! Il tape, sur les toits !', { mood: 'peur' }],
      ],
      to: 'suite',
    },
    suite: {
      say: [
        ['kota', 'T’as pas effacé le dernier. J’ai regardé.', { mood: 'doute' }],
        ['kota', 'T’as fait un gros rond propre à côté.', { if: si('iwa.nom', 'cote') }],
        ['kota', 'T’as posé la brosse. C’est comme ça qu’elle l’a eue.', { if: si('iwa.nom', 'pose') }],
        ['mitsu', 'Comment ça, pas effacé ? Exprès ?', { mood: 'doute' }],
        ['kota', 'Et t’as demandé si on l’avait connue. Personne demande jamais ça.', { if: si('iwa.nom', 'connue') }],
        ['kota', 'Les gens qu’on efface, ils vont où ?', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Je ne sais pas. J’en cherche un.', to: 'cherche' },
        { text: '[Tousser]', to: 'tousse' },
      ],
    },
    cherche: {
      say: [
        ['kota', 'Tu tousses pas.'],
        ['hero', 'Pourquoi je tousserais ?'],
        ['kota', 'Les grands, quand je demande, ils toussent.'],
        ['mitsu', 'Et t’as une preuve qu’il existe, le tien ?', { mood: 'ruse' }],
        ['hero', 'Non.'],
        ['mitsu', 'Ben Dôgo non plus il en a pas, et ça l’empêche pas de… J’ai rien dit.', { mood: 'peur' }],
        ['kota', 'Elle a dit Dôgo.'],
      ],
      to: 'fin', do: { set: ['iwa.kota', 'dit'] },
    },
    tousse: {
      say: [
        ['kota', 'Ah. Toi aussi.', { mood: 'peine', shot: 'close' }],
        ['mitsu', 'Ils font tous ça. Il paraît que c’est la poussière.', { mood: 'épuisé' }],
        ['kota', 'Dôgo, il tousse pas.'],
        ['mitsu', 'Kota ! On avait dit pas son nom !', { mood: 'colère' }],
      ],
      to: 'fin', do: { set: ['iwa.kota', 'tousse'] },
    },
    fin: {
      say: [
        ['hero', 'Je le trouve où, Dôgo ?'],
        ['mitsu', 'Terrasses des carriers, la cour avec les dalles. Cinq ryôs l’entrée.', { mood: 'épuisé' }],
        ['mitsu', 'Et regarde-le quand tu parles. Sinon il croit que t’es une plante.'],
      ],
    },
  } },

  'iwa.arrivee.rino': { who: 'rino-iwa', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Retire tes sandales.'],
        ['hero', 'Bonjour.'],
        ['rino', 'Bonjour. Retire tes sandales.'],
        ['rino', 'Et le genou, après. Tu as un bout de tuile dedans. L’aubergiste m’a déjà facturé la tuile.', { if: si('epreuve.iwa.arrivee', 1), mood: 'épuisé' }],
        ['rino', 'Au comptoir, on dit que tu cours sur les toits mieux que les gens d’ici. Contre une enfant de onze ans. Je suis fière à moitié.', { if: si('epreuve.iwa.arrivee', 3), mood: 'ruse' }],
        ['hero', 'Pourquoi tu es pieds nus ?'],
        ['rino', 'J’ai changé trois fois de chambre. Ça ne vient pas de la chambre.', { mood: 'doute' }],
        ['rino', 'Pose le pied. Pas le talon. Attends.'],
      ],
      pick: [
        { text: '[Retirer ses sandales et attendre]', to: 'attendre' },
        { text: 'C’est la forge. On l’entend jusqu’ici.', to: 'forge' },
        { text: 'Toi, tu as peur.', to: 'peur' },
      ],
    },
    attendre: {
      say: [
        ['hero', 'Je ne sens rien.'],
        ['rino', 'Tu marches depuis des jours, tes pieds dorment. Moi, j’ai pris le pouls à quatre cents personnes.'],
        ['hero', 'Et c’en est un ?'],
        ['rino', 'Un pouls, ça continue. Là, ça tape, et ça s’arrête. Comme quand on frappe chez quelqu’un et qu’on écoute s’il vient.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'suite',
    },
    forge: { say: [['rino', 'La forge mange à midi. J’ai vérifié. Ça, ça ne mange pas.', { mood: 'peur', shot: 'close' }]], to: 'suite' },
    peur: {
      say: [
        ['rino', 'J’ai froid aux pieds. C’est du carrelage.', { mood: 'doute' }],
        ['hero', 'C’est du bois.'],
        ['rino', 'Alors j’ai peur, si tu y tiens. Mais je le soigne avec des chaussettes.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'suite',
    },
    suite: {
      say: [
        ['rino', 'Tu as du blanc plein les mains. C’est de la farine ?', { mood: 'doute' }],
        ['hero', 'C’est cinq personnes.', { mood: 'peine' }],
        ['rino', 'Pardon ?', { mood: 'peur' }],
        ['hero', 'Des noms, sous les pavés. On m’a mis une brosse dans la main.'],
        ['rino', 'C’est donc ça, le fou des terrasses. L’aubergiste m’en a parlé en calant ses tasses contre le mur, pour qu’elles ne glissent pas.'],
        ['hero', 'Elles glissent ?'],
        ['rino', 'Je lui ai posé la même question. Elle a regardé ses tasses, puis moi, puis elle m’a demandé si je prenais du sucre.', { mood: 'ruse' }],
        ['rino', 'Tu fais la même tête qu’avant l’autre cloche.', { if: { bells: 1 }, mood: 'peine' }],
        ['hero', 'Je monte aux terrasses. Tu viens ?'],
        ['rino', 'Demain. Cette nuit, je veux savoir si ça dort.', { mood: 'peur', shot: 'wide' }],
      ],
    },
  } },

  // 2. Regarde-moi quand tu parles
  'iwa.dogo.rencontre': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'Attends. Je finis le A.'],
        ['dogo', 'Voilà. Je prends mon sac.', { mood: 'épuisé' }],
        ['mitsu', 'C’est pas pour t’arrêter !', { mood: 'colère' }],
        ['dogo', 'Regarde-moi quand tu parles.'],
        ['mitsu', 'C’est pas pour t’arrêter. C’est quelqu’un avec une clochette.'],
        ['dogo', 'Avec une brouette ?', { mood: 'doute' }],
        ['hero', 'Une clochette.'],
        ['dogo', 'Ah. C’est moins pratique.', { mood: 'ruse' }],
        ['dogo', 'Il est prêt depuis des années, ce sac. Une cuillère, des chaussettes, un ciseau pour les murs de la cellule. D’ailleurs il me manque le ciseau.', { mood: 'doute' }],
      ],
      pick: [
        { text: '[Lui tendre le ciseau, manche en avant]', to: 'rendre' },
        { text: '[Cacher le ciseau dans son dos]', to: 'cacher' },
        { text: 'C’est vous, les noms sous les pavés ?', to: 'noms' },
      ],
    },
    rendre: { say: [['dogo', 'Par le manche. Les gardes me le rendent toujours par la pointe.', { mood: 'joie' }]], to: 'trad', do: [{ take: 'ciseau-dogo' }, { set: ['iwa.ciseau', 'rendu'] }] },
    cacher: {
      say: [
        ['dogo', 'Quand on cache quelque chose dans son dos, on lève les épaules. Tu as mon ciseau, ou un jambon.', { mood: 'ruse' }],
        ['hero', 'Ce n’est pas un jambon.'],
        ['dogo', 'Dommage.'],
      ],
      to: 'trad', do: [{ take: 'ciseau-dogo' }, { set: ['iwa.ciseau', 'cache'] }],
    },
    noms: { say: [['dogo', 'Tu me demandes ça avec mon ciseau à la main. Donne. S’il passe un garde, c’est toi qu’on emmène.', { mood: 'ruse' }]], to: 'trad', do: [{ take: 'ciseau-dogo' }, { set: ['iwa.ciseau', 'montre'] }] },
    trad: {
      say: [
        ['hero', 'Je voudrais savoir qui sont ces gens.'],
        ['dogo', 'Trop vite. Tu parles comme si on te courait après.', { mood: 'doute' }],
        ['mitsu', 'Laisse, je lui fais. « Bonjour, monsieur Dôgo. Vous êtes très beau. Voici dix ryôs. »', { mood: 'ruse' }],
        ['dogo', 'Ce n’est pas ce que j’ai vu passer.'],
        ['mitsu', 'J’ai arrangé.'],
        ['kota', 'Elle a tout inventé.'],
        ['hero', 'Les noms. C’est qui ?'],
        ['dogo', 'Des gens.'],
        ['hero', 'Des gens d’ici ?'],
        ['hero', 'Il ne me regarde plus.', { mood: 'doute', shot: 'wide' }],
        ['mitsu', 'C’est comme ça qu’il claque la porte.', { mood: 'peine' }],
      ],
      pick: [
        { text: '[Se glisser entre lui et sa dalle]', to: 'face' },
        { text: '[Poser la main à plat sur la dalle]', to: 'main' },
        { text: '[Faire tinter la clochette]', to: 'tinte' },
      ],
    },
    face: {
      say: [
        ['dogo', 'Tu es dans ma lumière.', { mood: 'colère' }],
        ['hero', 'Comme ça, vous me voyez.'],
        ['dogo', 'Je vois un bout de coquille sur ta manche. Gôra était à sa balance, alors.', { mood: 'peine' }],
      ],
      to: 'pomme',
    },
    main: {
      say: [
        ['dogo', 'Enlève ta… Non. Laisse-la. Appuie moins, tu ne l’empêches pas de tomber.', { mood: 'doute' }],
        ['hero', 'Elle est tiède.'],
        ['dogo', 'Oui. Les gens la frottent ou font un détour. Personne ne m’a jamais dit qu’elle était tiède.', { mood: 'peine' }],
      ],
      to: 'pomme',
    },
    tinte: {
      say: [
        ['mitsu', 'Il est sourd. C’était compris dans les cinq ryôs.', { mood: 'épuisé' }],
        ['dogo', 'Je la vois bouger. Elle dit quoi ?', { mood: 'doute' }],
        ['hero', 'Que vous ne m’avez pas répondu.'],
        ['dogo', 'Elle fait de longues phrases, pour une clochette.', { mood: 'ruse' }],
      ],
      to: 'pomme',
    },
    pomme: {
      say: [
        ['dogo', 'Tu as beaucoup marché.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Assez.'],
        ['dogo', 'Tiens.'],
        ['hero', 'Une pomme ?'],
        ['mitsu', 'Il en a toujours une de trop. Demande pas pour qui, il fait celui qui a pas lu.'],
        ['dogo', 'Je n’ai pas lu.', { mood: 'ruse' }],
        ['hero', 'En ville, on m’a dit que vous étiez fou.'],
        ['dogo', 'Que j’étais vous ?', { mood: 'doute' }],
        ['mitsu', 'Fou !'],
        ['dogo', 'Ah. Sur une bouche, c’est le même mot.', { mood: 'joie' }],
        ['dogo', 'Va à la grande paroi, pose tes deux mains, attends. Je te rejoins, tu me diras. Si tu ne sens rien, garde la pomme quand même.', { mood: 'calme' }],
      ],
      do: { give: 'pomme-dogo' },
    },
  } },

  'iwa.dogo.paroi': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'Alors.'],
        ['hero', 'Trois coups. Un silence. Trois coups.'],
        ['dogo', 'Recule, tu es à contre-jour. Redis.', { mood: 'peur' }],
        ['hero', 'Trois. Rien. Trois.'],
        ['dogo', 'Le médecin du conseil dit que c’est le chagrin. Il m’a donné une tisane.', { mood: 'ruse' }],
        ['hero', 'Ça tape encore.'],
        ['dogo', 'C’est moi qui la buvais. Pas la montagne.'],
      ],
      pick: [
        { text: 'Qui tape ?', to: 'qui' },
        { text: 'Vous l’avez dit au conseil ?', to: 'conseil' },
      ],
    },
    qui: { say: [['dogo', 'Ça, je ne le dis pas. Même la nuit, quand il n’y a que moi pour m’entendre. Façon de parler.', { mood: 'peur' }]], to: 'malade' },
    conseil: { say: [['dogo', 'Trois fois. La dernière, ils étaient neuf autour de la table. J’ai lu « repos » sur neuf bouches en même temps.', { mood: 'colère', shot: 'close' }]], to: 'malade' },
    malade: {
      say: [
        ['mitsu', 'Le conseil dit qu’il est malade.', { mood: 'colère' }],
        ['dogo', 'Je ne suis pas malade. Je me souviens. C’est différent, ça ne se soigne pas.'],
        ['hero', 'Moi aussi.'],
        ['dogo', 'Attends.', { mood: 'doute' }],
        ['dogo', 'Qu’est-ce que tu viens de dire ?', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: '[Répéter plus lentement : moi aussi]', to: 'aussi' },
        { text: 'Un ami a disparu de toutes les têtes. Sauf de la mienne.', to: 'ami' },
      ],
    },
    aussi: {
      say: [
        ['dogo', 'J’avais lu « moi assis ». Dans cette ville, on se fait avoir.', { mood: 'ruse' }],
        ['hero', 'Moi aussi, je me souviens.'],
        ['dogo', 'Oui. J’ai bien vu. Ne le redis pas tout de suite, je m’appuie un peu contre ce mur.', { mood: 'peine' }],
      ],
      to: 'nuit', do: { set: ['iwa.moiaussi', 'aussi'] },
    },
    ami: {
      say: [
        ['dogo', 'Un seul ?', { mood: 'doute' }],
        ['hero', 'Un seul.'],
        ['dogo', 'Moi, ils sont nombreux, ils se tiennent compagnie. Un seul, ça doit te parler toute la journée.', { mood: 'peine' }],
      ],
      to: 'nuit', do: { set: ['iwa.moiaussi', 'ami'] },
    },
    nuit: {
      say: [
        ['dogo', 'Viens cette nuit, au rang des dalles. Pas de lampe.', { mood: 'calme' }],
        ['hero', 'À quelle heure ?'],
        ['hero', 'Monsieur Dôgo ? À quelle heure ?', { shot: 'wide' }],
        ['mitsu', 'C’est fermé. Vers dix heures. Et mange ta pomme, tu la tiens comme une lettre.', { mood: 'joie' }],
      ],
    },
  } },

  'iwa.dogo.paume': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'J’ai le ciseau dans une main, le marteau dans l’autre. Pour t’écouter, il faut que j’en pose un. Alors pas de phrases.', { mood: 'ruse' }],
        ['dogo', 'Celui-ci, je l’ai gravé plus de deux cents fois. Ils le poncent le matin, je le refais la nuit. Le R, je commence à l’avoir.'],
        paume('pourquoi'),
        ['dogo', 'P, O, U, R, et ça continue. Ça chatouille. Trouve plus court.', { mood: 'joie' }],
      ],
      pick: [
        { text: '[Écrire « qui »]', to: 'qui' },
        { text: '[Écrire « combien »]', to: 'combien' },
        { text: '[Écrire « froid »]', to: 'froid' },
      ],
    },
    qui: { say: [['dogo', 'Qui. Bien. Trois lettres, trois coups de marteau en moins.']], to: 'mine', do: { set: ['iwa.paume', 'qui'] } },
    combien: { say: [['dogo', 'Sept lettres. Tu me ruines.', { mood: 'joie' }]], to: 'mine', do: { set: ['iwa.paume', 'combien'] } },
    froid: {
      say: [
        ['dogo', 'F, R, O. Moi aussi. Fouille mon sac, il y a des chaussettes propres. C’étaient celles de la prison.', { mood: 'joie' }],
        ['dogo', 'Tu pouvais demander n’importe quoi, et tu demandes des chaussettes. Bon. Je te donne le reste avec.', { mood: 'doute' }],
      ],
      to: 'mine', do: { set: ['iwa.paume', 'froid'] },
    },
    mine: {
      say: [
        ['dogo', 'Trente-huit mineurs. Il y a une mine, sous tes sandales. Ils ont limé son nom sur la plaque. Du travail propre, je leur aurais mis une bonne note.', { mood: 'peine' }],
        paume('ça tape enc'),
        ['dogo', 'J’ai fermé la main. Excuse-moi. Cette phrase-là, je ne la lis pas la nuit.', { mood: 'peur' }],
        ['dogo', 'Toute la ville creusait. Et un matin, j’étais sur la place, ils ont tous levé la tête du même côté. J’ai cherché l’oiseau.', { mood: 'doute' }],
        paume('et'),
        ['dogo', 'Pas d’oiseau. Une femme qui creusait depuis trois semaines a regardé ses ongles, et elle est rentrée faire la soupe.', { mood: 'peine', shot: 'close' }],
        ['dogo', 'J’ai couru partout. Je leur montrais le trou. Ils me demandaient quel trou.', { mood: 'colère' }],
      ],
      pick: [
        { text: '[Écrire « cloche »]', to: 'cloche' },
        { text: '[Lui toucher l’oreille]', to: 'oreille' },
      ],
    },
    cloche: {
      say: [
        ['dogo', 'C, L, O. Clou ? Ah, tu continues. C, H, E.', { mood: 'doute' }],
        ['dogo', 'Cloche.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'sourd',
    },
    oreille: {
      say: [
        ['dogo', 'Quoi, mon oreille ? Elle est là pour tenir le crayon.', { mood: 'ruse' }],
        paume('cloche'),
        ['dogo', 'Ils ont entendu une cloche. Et pas moi.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'sourd',
    },
    sourd: {
      say: [
        ['dogo', 'Trois mille réveils que je cherche ce que j’ai de plus solide que les autres. J’ai les oreilles cassées. Voilà ce que j’ai.', { mood: 'épuisé' }],
        paume('moi non plus'),
        ['dogo', 'Toi non plus, quoi ? Tu entends un garde tousser à cent pas.', { mood: 'doute' }],
        paume('pas elle'),
        ['dogo', 'Alors tu as quelque chose de cassé aussi, et ça ne se voit pas. C’est embêtant. Moi, au moins, les gens parlent plus fort.', { mood: 'doute' }],
        ['dogo', 'Et le tien, celui que tu gardes dans ta tête. Il a un nom ?', { if: si('iwa.moiaussi', 'ami') }],
        ['dogo', 'Et tu te souviens de qui ? Tu as dit « moi aussi » et je suis parti m’asseoir. C’était impoli.', { if: si('iwa.moiaussi', 'aussi') }],
        paume('Nao'),
        ['dogo', 'N, A, O. C’est fini ? Il tiendrait sur un galet.', { mood: 'joie' }],
        ['dogo', 'Il fait quoi, Nao ? Pas son métier. Une petite chose.'],
      ],
      pick: [
        { text: '[Écrire « il range ses oignons en rond »]', to: 'oignon' },
        { text: '[Écrire « il ne passe jamais devant »]', to: 'devant' },
      ],
    },
    oignon: {
      say: [
        ['dogo', 'Oignon. Il en mange ? Non. Il les range. En rond.', { mood: 'doute' }],
        ['dogo', 'C’est complètement idiot. Oui, il existe.', { mood: 'joie' }],
      ],
      to: 'point', do: { set: ['iwa.nao', 'oignon'] },
    },
    devant: {
      say: [
        ['dogo', 'Jamais devant. Alors il est derrière, et tu te fatigues à courir.', { mood: 'joie' }],
      ],
      to: 'point', do: { set: ['iwa.nao', 'devant'] },
    },
    point: {
      say: [
        paume('vous'),
        ['dogo', 'V, O, U, S. Mets « tu ». C’est deux lettres de moins, et il fait froid.', { mood: 'ruse' }],
        paume('tu le graves ?'),
        ['dogo', 'Non. Je grave ceux qui ont fini. Lui, des petites choses comme ça, il peut encore en faire d’autres.', { mood: 'peine', shot: 'close' }],
        ['dogo', 'Prends le ciseau. Fais-moi le point, au bout de la ligne. C’est là que je rate.', { mood: 'calme' }],
        ['dogo', 'Et tu me le rends sans faire le jambon.', { if: si('iwa.ciseau', 'cache'), mood: 'ruse' }],
        ['hero', '[Un coup, dans le noir.]'],
        ['dogo', 'À côté. Très bien. Hachiro va passer la matinée à se demander ce que ça veut dire.', { mood: 'joie' }],
        ['dogo', 'Va lire les autres. Avec les doigts, la lune est radine.'],
      ],
    },
  } },

  'iwa.dogo.histoire': { who: 'mitsu', start: 'a', assis: { hero: 'sol', mitsu: 'sol', kota: 'sol', dogo: 'sol' }, nodes: {
    a: {
      say: [
        ['mitsu', 'Dôgo s’assoit là. Kota fait les bruits. Toi, tu fais la montagne.', { mood: 'joie' }],
        ['hero', 'Elle fait quoi, la montagne ?'],
        ['mitsu', 'Rien. Elle écoute et elle se tait. C’est le rôle le plus dur, le dernier a pas tenu.', { mood: 'ruse' }],
        ['kota', 'Toc toc toc. Rien. Toc toc toc.'],
        ['mitsu', '« Il était une fois trente-huit personnes qui dormaient sous une ville. »'],
        ['kota', 'Avant, il disait pas « dormaient ».', { mood: 'doute' }],
        ['mitsu', 'Chut. « Un, deux, quatre. Qui m’a pris le trois ? » Ça, c’est Sahei qui mange. La grosse voix, c’est moi.', { mood: 'joie' }],
        ['kota', 'Et Shimeko enlève ses bottes sans les mains. Paf. Paf.'],
        ['mitsu', 'Et la dame que sa fille a mordue. Elle montre son pouce à tout le monde. « Quatre dents ! Regardez-moi ça, quatre ! »', { mood: 'joie' }],
        ['kota', 'Hier, c’était trois dents.'],
        ['mitsu', 'J’anticipe.', { mood: 'ruse' }],
        ['kota', 'Toi aussi, tu mordais.'],
        ['mitsu', 'Tous les bébés mordent, Kota. C’est bien fait, cette histoire, il y a que des trucs vrais.', { mood: 'ruse' }],
        ['kota', 'Après, le monsieur aux bras trop longs. Et celui qui tape sur la table en attendant la soupe. Toc toc. Toc.', { mood: 'joie', shot: 'close' }],
      ],
      pick: [
        { text: '[Faire la montagne]', to: 'montagne' },
        { text: 'Elle s’appelle comment, la dame au pouce ?', to: 'dame' },
        { text: 'Et Dôgo, il joue qui ?', to: 'joue' },
      ],
    },
    montagne: { say: [['mitsu', 'Tu fais bien la montagne. On entend même l’eau qui coule.', { mood: 'doute' }]], to: 'fin' },
    dame: {
      say: [
        ['mitsu', 'Harue. C’est un nom d’histoire. T’en connais, toi, des Harue ?', { mood: 'ruse' }],
        ['hero', 'Non.', { mood: 'peine', shot: 'close' }],
        ['kota', 'La montagne a parlé.'],
      ],
      to: 'fin',
    },
    joue: {
      say: [
        ['mitsu', 'Celui qui écoute. On lui a dit que c’était pas crédible.', { mood: 'ruse' }],
        ['kota', 'Il a rigolé. Pas longtemps.', { mood: 'doute' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['mitsu', '« Et en bas ils tapent, et en haut on creuse, et on creuse. Et le dix-neuvième jour, Rokuta siffle. »'],
        ['hero', 'Et le vingtième ?', { mood: 'peur' }],
        ['kota', 'Le vingtième, Dôgo a soif.'],
        ['mitsu', 'Tous les soirs. Il se lève, il va boire, il revient pas. Ça s’appelle une fin ouverte.'],
        ['kota', 'C’est une fin où il boit.', { mood: 'doute' }],
        ['kota', 'Et tousse pas, cette fois.', { if: si('iwa.kota', 'tousse') }],
        ['kota', 'Toi, tu la connais, la fin ?', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Demain, cachez-lui la cruche.', to: 'cruche' },
        { text: 'Moi, je suis une montagne.', to: 'muette' },
        { text: 'Non. Mais je crois qu’elle est vraie.', to: 'vraie' },
      ],
    },
    cruche: {
      say: [
        ['mitsu', 'Déjà fait. Il a bu à l’arrosoir.', { mood: 'joie' }],
        ['kota', 'Il avait même pas soif.', { mood: 'peine' }],
      ],
      to: 'soif', do: { set: ['iwa.histoire', 'cruche'] },
    },
    muette: {
      say: [
        ['mitsu', 'Ah, bien joué.', { mood: 'joie' }],
        ['kota', 'Une vraie montagne, elle aurait rien dit.', { mood: 'doute' }],
      ],
      to: 'soif', do: { set: ['iwa.histoire', 'muette'] },
    },
    vraie: {
      say: [
        ['mitsu', 'Vraie ? Trente-huit personnes que personne connaît ? Heureusement que t’es pas juge.', { mood: 'joie' }],
        ['hero', 'Kota ne tape plus.', { shot: 'wide' }],
      ],
      to: 'soif', do: { set: ['iwa.histoire', 'vraie'] },
    },
    soif: {
      say: [
        ['dogo', 'Ils en sont où ?'],
        paume('dix-neuf'),
        ['dogo', 'Alors j’ai soif.', { mood: 'épuisé', shot: 'wide', assis: { dogo: 'debout' } }],
      ],
    },
  } },

  // 3. Une chèvre à la place
  'iwa.carte.chevre': { who: 'enju', start: 'a', nodes: {
    a: {
      say: [
        ['enju', 'Ne respirez pas. L’encre est fraîche.', { mood: 'peur' }],
        ['enju', 'C’est bon. Douze secondes. Vous avez du coffre.', { mood: 'joie' }],
        ['enju', 'Asseyez-vous.', { assis: 'chaise' }],
        ['hero', 'Il est bas, votre tabouret.'],
        ['enju', 'Il est à la bonne hauteur. C’est vous qui… Non. Levez-vous. Pardon.', { mood: 'peur', assis: 'debout' }],
        ['hero', 'Je cherche ce qu’il y a sous la ville.'],
        ['enju', 'De la roche, sur quatre cents mètres. Et avant que vous me le demandiez : oui, elle est de moi.', { mood: 'joie' }],
        ['hero', 'La roche ?'],
        ['enju', 'La chèvre.'],
        ['enju', 'Approchez. La barbichette, c’est un pinceau d’un seul poil. J’ai fait deux oiseaux et une loutre, dans ma carrière. Aucun n’a ce regard.', { mood: 'joie' }],
        ['hero', 'Elle fait quoi, sur une carte ?'],
        ['enju', 'C’est l’usage. Là où un cartographe ne sait pas, il met une bête. C’est plus poli qu’un trou.'],
        ['hero', 'Donc là, vous ne saviez pas.', { mood: 'doute' }],
        ['enju', 'Quatre secondes. Je viens de mettre quatre secondes à ne pas vous répondre.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'C’est une très belle chèvre.', to: 'belle' },
        { text: '[Poser le doigt dessus]', to: 'doigt' },
        { text: 'Et vous n’êtes jamais retourné voir ?', to: 'voir' },
      ],
    },
    belle: {
      say: [
        ['enju', 'Merci. Les gens disent « tiens, une chèvre ». Jamais un mot sur les genoux.', { mood: 'joie' }],
        ['enju', 'Je suis content. Aux trois quarts.'],
        ['hero', 'Et le dernier quart ?'],
        ['enju', 'Il est dessous.', { mood: 'peur' }],
      ],
      to: 'regle', do: { set: ['iwa.chevre', 'belle'] },
    },
    doigt: {
      say: [
        ['enju', 'Pas dessus ! Pardon. Pardon, papier.', { mood: 'peur' }],
        ['hero', 'Le vôtre fait le tour. Il n’entre jamais.'],
        ['enju', 'C’est l’encre. Il ne faut pas toucher l’encre.'],
        ['hero', 'Elle est sèche depuis longtemps.'],
        ['enju', 'C’est une encre lente.', { mood: 'doute' }],
      ],
      to: 'regle', do: { set: ['iwa.chevre', 'doigt'] },
    },
    voir: {
      say: [
        ['enju', 'J’ai eu beaucoup de travail.'],
        ['hero', 'Depuis quand ?', { mood: 'doute' }],
        ['enju', 'Dix ans et quatre mois. Il y a eu la loutre.', { mood: 'peur' }],
      ],
      to: 'regle', do: { set: ['iwa.chevre', 'voir'] },
    },
    regle: {
      say: [
        ['enju', 'Il suffirait de mesurer. Où est ma règle ? Quelqu’un la range toujours du côté gauche.', { mood: 'doute' }],
        ['hero', 'Quelqu’un ?'],
        ['enju', 'Je travaille seul.'],
        ['hero', 'Avec deux tabourets.'],
        ['enju', 'Le second est pour les visiteurs. Il est réglé pour des visiteurs plus petits.', { mood: 'doute' }],
        ['enju', 'Et depuis quelques semaines, ma règle ne bouge plus. Je la cherche quand même à gauche.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Donnez-moi des points à vérifier.', to: 'points' },
        { text: 'Prenez votre manteau. On y va à deux.', to: 'manteau' },
      ],
    },
    manteau: {
      say: [
        ['enju', 'Moi ? Dehors ? Dans mon état ?', { mood: 'peur' }],
        ['hero', 'Quel état ?'],
        ['enju', 'Je suis assis.', { assis: { enju: 'chaise' } }],
      ],
      to: 'points',
    },
    points: {
      say: [
        ['enju', 'Quatre points. La borne du rempart, la fissure de la ruelle, la maison penchée, le vieux puits. S’ils sont là où je les ai mis, il n’y a que de la roche.'],
        ['hero', 'Et sinon ?'],
        ['enju', 'Sinon, vous me le direz doucement.', { mood: 'peur' }],
        ['shinobi.kurotsuchi', 'Commence par le rempart. J’ai dégagé le pied de la borne. Les racines du pin passent dessus.'],
        ['hero', 'Elle n’a pas bougé depuis que l’arbre a poussé.'],
        ['shinobi.kurotsuchi', 'Exact. Alors si tu trouves un écart, garde bien les pieds où tu es et regarde ce qui a bougé, en face.', { mood: 'doute' }],
      ],
    },
  } },

  'iwa.carte.lunettes': { who: 'enju', start: 'a', nodes: {
    a: {
      say: [
        ['enju', 'Une minute. Je ne trouve pas mes lunettes.', { mood: 'peur' }],
        ['hero', 'Elles sont sur votre nez.'],
        ['enju', 'Les autres.'],
        ['hero', 'La borne est à sept pas de sa place. La fissure a pris deux doigts. Le puits, on l’a bouché exprès.'],
        ['enju', 'J’avais dit doucement.', { mood: 'peine' }],
        ['hero', 'Et ça, c’était écrit dessus.'],
        ['enju', '« La Douce. » On dirait un nom de mule.', { mood: 'doute' }],
        ['enju', 'Un puits. Six galeries. Posez-le sur la carte. Non, pas là. Si. Là.', { mood: 'peur' }],
        ['enju', 'La patte. La patte. La patte. La patte. La queue. La tête.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Elle tombe pile dessus.'],
        ['enju', 'Alors ma main savait. Elle aurait pu m’en parler.', { mood: 'peine' }],
        ['hero', 'Il y a des maisons, au-dessus.'],
        ['enju', 'Vous l’avez trouvée belle. Moi aussi. Le pire, c’est qu’elle l’est encore.', { if: si('iwa.chevre', 'belle'), mood: 'peine' }],
        ['enju', 'Mon doigt faisait le tour. Vous l’aviez vu. J’ai parlé d’encre lente.', { if: si('iwa.chevre', 'doigt'), mood: 'peine' }],
        ['enju', 'Vous m’avez demandé si j’étais retourné voir, et moi, je vous ai répondu une loutre.', { if: si('iwa.chevre', 'voir'), mood: 'peine' }],
        ['hero', 'Combien de maisons ?'],
        ['enju', 'Cent quatre familles. J’ai mis une bête sur un trou, et ils ont bâti sur la bête. Il y en a sept rien que sur la barbichette.', { mood: 'peine' }],
        ['shinobi.onoki', 'J’arrive de la septième. Kurotsuchi a tracé un trait au sol, j’ai allégé la maison pour la remettre dessus.'],
        ['hero', 'Elle avait glissé de combien ?'],
        ['shinobi.onoki', 'Un pouce. Et encore un pouce, le temps que j’explique aux gens ce que je faisais dans leur cuisine.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Vous ne saviez pas.', to: 'savait' },
        { text: 'Il faut prévenir ces gens.', to: 'prevenir' },
        { text: '[Retourner la carte contre la table]', to: 'retourner' },
      ],
    },
    savait: { say: [['enju', 'Je savais que je ne savais pas. C’était dessiné. C’était même signé, en bas, avec un petit paraphe.', { mood: 'colère' }]], to: 'autres' },
    prevenir: { say: [['enju', 'Et je dis quoi ? « Bonjour, votre maison est posée sur une chèvre » ? Laissez-moi mesurer d’abord. Quand j’ai peur, je mesure.', { mood: 'peur' }]], to: 'autres' },
    retourner: {
      say: [
        ['enju', 'Merci.', { mood: 'épuisé' }],
        ['enju', 'Non. Remettez-la. Je la retourne tous les soirs avant de dormir. Le matin, elle est toujours là.', { mood: 'peine' }],
      ],
      to: 'autres',
    },
    autres: {
      say: [
        ['enju', 'Ah, les voilà. Elles étaient sur le rebord. On ne voit rien, avec. C’est tout flou.', { mood: 'doute' }],
        ['hero', 'Elles ne sont pas à vous.'],
        ['enju', 'Si, puisque je les cherche.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Quelqu’un lit tout haut, dans l’escalier.'],
        ['enju', 'C’est Teppei. Il relit son mandat à chaque palier. Hachiro a trouvé un point gravé sur la corniche, à deux doigts de la ligne. Dôgo ne rate jamais de deux doigts.', { mood: 'peur' }],
        ['enju', 'Donc ils sont deux. Et deux, au conseil, ça s’appelle une bande. Il s’en va l’arrêter.', { mood: 'peur' }],
        ['hero', 'Le point, c’est moi.', { mood: 'peur' }],
        ['enju', 'Ne me le dites pas. Je note tout.', { mood: 'peur' }],
        ['hero', 'Par où il passe ?'],
        ['enju', 'Par le rempart. C’est trois fois plus long. Il prend toujours par là quand il n’a pas envie.'],
      ],
    },
  } },

  'iwa.teppei.intro': { who: 'teppei', start: 'a', nodes: {
    a: {
      say: [
        ['teppei', 'Halte. Enfin, bonjour. Halte d’abord.', { mood: 'doute' }],
        ['hero', 'Vous allez arrêter Dôgo.'],
        ['teppei', 'J’ai un mandat. Il m’a taillé un cheval, quand j’avais neuf ans. J’ai cherché toute la nuit si le règlement en parlait.', { mood: 'peine' }],
        ['hero', 'Et ?'],
        ['teppei', 'Rien sur les chevaux.'],
        ['hero', 'Rentrez chez vous, alors.'],
        ['teppei', 'Refus d’ordre, article trente, je rends le casque. En revanche, si on m’empêchait de passer. Physiquement. Devant témoin.', { mood: 'ruse' }],
        ['hero', 'Il n’y a pas de témoin.'],
        ['teppei', 'Il y a le caporal, là-bas. Qui broute.', { if: { not: 'iwa.biquette' } }],
        ['teppei', 'Il y a la sergente Biquette. Elle note tout.', { if: { flag: 'iwa.biquette' } }],
      ],
      pick: [
        { text: 'Vous me demandez de vous battre ?', to: 'demande' },
        { text: 'Pas le visage, alors.', to: 'visage' },
        { text: '[Se mettre en travers du chemin]', to: 'travers' },
      ],
    },
    demande: { say: [['teppei', 'Je ne demande rien, je vous provoque. Article cinquante et un, à voix haute. Voilà. C’était ça, la provocation.', { mood: 'ruse' }]], to: 'garde' },
    visage: { say: [['teppei', 'C’est gentil. J’ai un mariage samedi.', { mood: 'joie' }]], to: 'garde' },
    travers: { say: [['teppei', 'Un peu plus à gauche. Là. Vous obstruez très bien.', { mood: 'joie' }]], to: 'garde' },
    garde: {
      say: [
        ['teppei', 'Avec un galon comme le vôtre, en plus, ma défaite sera très présentable.', { if: { rank: 2 }, mood: 'joie' }],
        ['teppei', 'Allez-y pour de vrai. Si vous faites semblant, je suis obligé de l’écrire.', { mood: 'calme' }],
      ],
    },
  } },

  'iwa.carte.enveloppe': { who: 'isuzu', start: 'a', nodes: {
    a: {
      say: [
        ['isuzu', 'Asseyez-vous. Non, restez debout, ça ira plus vite.'],
        ['isuzu', 'Mon gardien des scellés rentre sans prisonnier, avec un œil noir et l’air ravi. Il a écrit « force majeure ». C’est vous ?', { mood: 'doute' }],
        ['hero', 'Il a glissé.'],
        ['isuzu', 'Au fait.', { mood: 'colère' }],
        ['hero', 'Il y a une mine sous votre ville.'],
        ['isuzu', 'Il y a un dessin au charbon sur mon tricot. Chaque hiver, on m’apporte un trésor, un dragon ou un beau-frère. Au fait.'],
        ['hero', 'Les trente-huit noms que Dôgo grave. Ces gens travaillaient dedans.'],
        ['isuzu', 'J’ai trente-huit dégradations de pierre publique, mesurées, datées. Vos mineurs n’ont pas de dossier. J’ouvre donc l’affaire que j’ai.'],
        ['isuzu', 'Et en cherchant une plume pour l’ouvrir, j’ai trouvé ceci au fond de mon tiroir.', { mood: 'doute' }],
        ['hero', '« À n’ouvrir qu’en cas de Dôgo. »', { mood: 'doute' }],
        ['isuzu', 'Comme on dirait en cas d’incendie. J’ai la seule clé de ce tiroir. Je n’ai jamais vu cette enveloppe.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'On y est, en cas de Dôgo. Ouvrez.', to: 'ouvrez' },
        { text: 'Vous avez peur de ce qu’il y a dedans.', to: 'peur' },
        { text: '[Tendre la main vers l’enveloppe]', to: 'main' },
      ],
    },
    ouvrez: { say: [['isuzu', 'Je n’obéis pas au courrier. Elle attendra l’audience, comme tout le monde.', { mood: 'colère' }]], to: 'audience' },
    peur: {
      say: [
        ['isuzu', 'J’ai soixante-dix ans, j’ai peur des escaliers. L’enveloppe, je la range. Vous voyez ? Rangée.', { mood: 'ruse' }],
        ['hero', 'Vous avez sauté une maille.'],
        ['isuzu', 'Taisez-vous.', { mood: 'doute' }],
      ],
      to: 'audience',
    },
    main: { say: [['isuzu', 'J’ai une aiguille dans chaque main, et je vise bien.', { mood: 'ruse' }]], to: 'audience' },
    audience: {
      say: [
        ['isuzu', 'L’audience est dans deux jours, à l’arène, parce qu’il y a des gradins. Il a droit à un interprète.'],
        ['hero', 'Il en a une. Onze ans et demi.'],
        ['isuzu', 'La dernière fois, elle m’a facturé trois soupirs et un éternuement. Il me faut quelqu’un qui n’ait rien à vendre.', { mood: 'épuisé' }],
        ['hero', 'Pourquoi vous me regardez ?', { mood: 'peur' }],
        ['isuzu', 'Vous siégez au conseil, chez vous. Vous savez donc dormir les yeux ouverts. C’est la moitié du travail.', { if: { rank: 3 }, mood: 'ruse' }],
      ],
      pick: [
        { text: 'Alors je traduirai tout. Même ce qui vous fâche.', to: 'tout' },
        { text: 'Et si je traduis mal ?', to: 'mal' },
        { text: 'Je ne suis même pas d’ici.', to: 'dehors' },
      ],
    },
    tout: { say: [['isuzu', 'Vous êtes la première personne à me menacer aussi poliment. C’est noté.', { mood: 'ruse' }]], to: 'fin', do: { set: ['iwa.interprete', 'tout'] } },
    mal: { say: [['isuzu', 'On le condamnera pour votre grammaire. Dormez bien.', { mood: 'ruse' }]], to: 'fin', do: { set: ['iwa.interprete', 'mal'] } },
    dehors: { say: [['isuzu', 'C’est votre seule qualité. Ceux d’ici, dès qu’on prononce son nom, ils regardent l’heure.', { mood: 'épuisé' }]], to: 'fin', do: { set: ['iwa.interprete', 'dehors'] } },
    fin: {
      say: [
        ['isuzu', 'Et ne revenez pas avec du charbon. Un mort, ça laisse des gens derrière lui. Trente-huit, ça devrait gêner la circulation. Trouvez-moi à qui ils manquent.', { mood: 'calme' }],
        ['hero', 'Et si je ne trouve personne ?'],
        ['isuzu', 'Il aura gravé pour rien. Et moi, j’aurai fini cette manche.'],
      ],
    },
  } },

  // 4. La forme du trou
  'iwa.trous.liste': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['mitsu', 'Interprète, c’est mon métier. J’ai une pancarte !', { mood: 'colère' }],
        ['dogo', 'Isuzu a peur de tes factures.', { mood: 'ruse' }],
        ['mitsu', 'Et elle prend quelqu’un qui parle avec la bouche !', { mood: 'colère' }],
        ['dogo', 'Et qui fait les points de travers. À cause de toi, je suis une bande.', { mood: 'ruse' }],
        ['dogo', 'Il paraît que tu vas tout traduire. Même quand je jure ?', { if: si('iwa.interprete', 'tout'), mood: 'ruse' }],
        ['dogo', 'Il paraît qu’on me condamnera pour ta grammaire. Soigne les verbes.', { if: si('iwa.interprete', 'mal'), mood: 'ruse' }],
        ['dogo', 'Tu n’es pas d’ici. Isuzu a mis du temps à trouver quelqu’un avec ce défaut.', { if: si('iwa.interprete', 'dehors'), mood: 'ruse' }],
        ['mitsu', 'Et Kota dort plus, depuis que t’as dit que l’histoire était vraie. Bravo.', { if: si('iwa.histoire', 'vraie'), mood: 'colère' }],
        ['mitsu', 'On a caché l’arrosoir aussi. Il a bu la soupe de demain.', { if: si('iwa.histoire', 'cruche'), mood: 'épuisé' }],
        ['mitsu', 'Kota a demandé la fin de l’histoire à douze montagnes. Aucune a répondu. Il dit que les vraies, c’est pas mieux que toi.', { if: si('iwa.histoire', 'muette'), mood: 'épuisé' }],
        ['dogo', 'Rends-moi mes chaussettes avant l’audience. J’en aurai peut-être l’usage.', { if: si('iwa.paume', 'froid'), mood: 'ruse' }],
        ['hero', 'Isuzu veut savoir à qui ils manquent.'],
        ['dogo', 'À personne. C’est bien ce que je leur reproche.', { mood: 'colère' }],
        ['dogo', 'Tiens. Je ne les avais jamais mis sur du papier. C’est tout léger, ça m’inquiète.', { mood: 'peine' }],
        ['hero', '« Kinzô. Il faisait deux fois le tour de l’école. Umekichi. Il tirait le second soufflet après sa journée. »'],
        ['dogo', 'Je n’ai ni les dates ni les salaires. J’ai noté ce que j’avais.'],
      ],
      pick: [
        { text: 'Je vais frapper aux portes et dire les noms.', to: 'noms' },
        { text: 'Pourquoi vous ne leur avez jamais dit ?', to: 'jamais' },
      ],
    },
    noms: { say: [['dogo', 'Je l’ai fait, le premier hiver.', { mood: 'épuisé' }]], to: 'tarte' },
    jamais: {
      say: [
        ['dogo', 'Jamais ?', { mood: 'colère' }],
        ['mitsu', 'Oh là. T’as dit « jamais ».', { mood: 'peur' }],
      ],
      to: 'tarte',
    },
    tarte: {
      say: [
        ['dogo', 'Une femme de la rue des paniers. Je lui ai dit le nom de son mari. Elle a crié, elle a ri, et le soir elle m’a apporté une tarte.', { mood: 'joie' }],
        ['dogo', 'Le lendemain, elle m’a demandé très poliment pourquoi j’avais son plat.', { mood: 'peine', shot: 'close' }],
        ['hero', 'La cloche.'],
        ['dogo', 'Ta cloche, oui. Dès que quelqu’un se rappelle, ça me cogne dans les dents. Elle part toute seule, comme un chien qui entend le portail.', { mood: 'peur' }],
        ['hero', 'Personne ne tire la corde ?', { mood: 'doute' }],
        ['dogo', 'Je n’ai jamais vu personne courir. Alors moi, j’ai cru que c’était la dame. Je ne l’ai plus saluée pendant neuf ans.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Alors je ne dirai rien. Je regarderai ce qui manque.', to: 'regarder' },
        { text: 'Et si quelqu’un me demande un nom ?', to: 'tousser' },
        { text: 'Rendez-lui son plat.', to: 'plat' },
      ],
    },
    regarder: { say: [['dogo', 'Regarde ce qu’ils font de travers. Et ne leur dis pas que c’est de travers, ils te trouveraient une raison. Elle serait très bonne.', { mood: 'calme' }]], to: 'pouce' },
    tousser: { say: [['mitsu', 'Tu tousses.', { mood: 'épuisé' }]], to: 'pouce' },
    plat: { say: [['dogo', 'J’ai voulu, ce matin. Elle a cru que je le lui offrais. Elle m’a fait une tarte.', { mood: 'joie' }]], to: 'pouce' },
    pouce: {
      say: [
        ['hero', 'Il y a trente-sept lignes. Et votre pouce, sur la trente-deuxième.', { mood: 'doute' }],
        ['dogo', 'C’est un gros pouce.', { mood: 'ruse' }],
        ['mitsu', 'C’est qui, dessous ?'],
        ['dogo', 'Celui-là, tu ne le cherches pas. Pas avant l’audience.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Pourquoi ?'],
        ['mitsu', 'Laisse. Il a claqué la porte.', { mood: 'peine', shot: 'wide' }],
      ],
    },
  } },

  'iwa.trous.chisa': { who: 'chisa', start: 'a', nodes: {
    a: {
      say: [
        ['chisa', '« Bonsoir. Je vous ai vu passer. Voulez-vous une brioche. » Non. Trop long.'],
        ['hero', 'Bonsoir. Avec plaisir.'],
        ['chisa', 'Ah ! Non. Pas vous. « Je vous en prie, servez-vous. » Servez-vous.', { mood: 'peur' }],
        ['hero', 'C’était pour qui ?'],
        ['chisa', '« C’est un exercice de diction. » C’est un exercice de diction.'],
        ['chisa', 'Depuis que vous m’avez dit, pour mes signes, je fais tout deux fois.', { if: si('iwa.signes.dit', 'franc'), mood: 'doute' }],
        ['hero', 'Avec une vraie brioche.'],
        ['chisa', 'Tous les soirs, derrière la grille. Mais pas au premier passage. Au premier, on fait semblant de ne pas s’être vus.', { mood: 'joie' }],
        ['hero', 'Et au deuxième ?'],
        ['chisa', 'Au deuxième, je… Il ne passe personne, dans cette rue.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Faire deux fois le tour de l’école]', to: 'tour' },
        { text: 'Dites-la-moi comme au deuxième passage.', to: 'dire' },
      ],
    },
    tour: {
      say: [
        ['chisa', 'Vous êtes déjà… C’est la deuxième fois.', { mood: 'doute' }],
        ['hero', 'C’est grand, une école.'],
        ['chisa', '« Voulez-vous. » « Voulez-vous une. » Pourquoi est-ce que j’ai les mains moites ?', { mood: 'peur', shot: 'close' }],
      ],
      to: 'fin',
    },
    dire: {
      say: [
        ['chisa', '« Voulez-vous une brioche. »'],
        ['hero', 'On n’entend pas que c’est une question.'],
        ['chisa', 'C’est exprès. S’il dit non, je n’aurai rien demandé.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['chisa', 'Troisième rang ! Même en retenue, l’encrier sort de cette poche et retourne sur la table ! Et sans soupirer !', { mood: 'colère' }],
        ['chisa', '« Revenez quand vous voulez. » Tiens. Celle-là est sortie du premier coup.', { mood: 'joie' }],
      ],
    },
  } },

  'iwa.trous.kinu': { who: 'kinu', start: 'a', nodes: {
    a: {
      say: [
        ['kinu', 'Tout est à vendre ! Même ton tabouret. Surtout lui, il pince.', { mood: 'joie' }],
        ['hero', 'Les bottes, là-haut.'],
        ['kinu', 'Quatre ryôs. Elles ont à peine marché. C’est donné, je me dégoûte.', { mood: 'joie' }],
        ['hero', 'Voilà quatre ryôs.'],
        ['kinu', 'Quarante.'],
        ['hero', 'Vous avez dit quatre.'],
        ['kinu', 'Par orteil. Tu ne m’as pas laissé finir.', { mood: 'ruse' }],
        ['hero', 'Elles n’ont pas de lacets.'],
        ['kinu', 'Elle les déteste ! Regarde, elle a cousu les trous et mis deux crochets. Trois heures de couture pour gagner deux secondes le matin, quelle bourrique.', { mood: 'joie' }],
        ['hero', 'Qui ça, elle ?', { mood: 'doute' }],
        ['kinu', 'Quatre cents ryôs.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Quatre cents. Marché conclu.', to: 'paye' },
        { text: 'C’est votre pointure ?', to: 'taille' },
        { text: '[Les remettre exactement où elles étaient]', to: 'remettre' },
      ],
    },
    paye: {
      say: [
        ['kinu', 'Neuf cents ! Et je garde la gauche !', { mood: 'peur' }],
        ['hero', 'Vous ne voulez pas les vendre.'],
        ['kinu', 'Je vends tout, c’est écrit sur la porte. Seulement là, je ferme.', { mood: 'colère' }],
        ['hero', 'Vous veniez d’ouvrir.'],
        ['kinu', 'Et je suis déjà fatiguée. Tu vois comme c’est mal fait, le commerce.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    taille: {
      say: [
        ['kinu', 'Deux de moins. Je les essaie tous les hivers. Des fois que j’aurais changé, moi.', { mood: 'peine' }],
        ['hero', 'Et ça serre ?'],
        ['kinu', 'Ça serre. Je fais quand même le tour de la boutique.', { mood: 'épuisé' }],
      ],
      to: 'fin',
    },
    remettre: {
      say: [
        ['kinu', 'Merci. Non, la gauche devant. Elle partait toujours du…', { mood: 'doute' }],
        ['kinu', 'La gauche devant. C’est plus vendeur.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kinu', 'Prends le tabouret. Cadeau. Allez, ouste, avant que je m’en aperçoive.'],
        ['hero', 'Il pince.'],
        ['kinu', 'C’était dans l’annonce.', { mood: 'joie' }],
      ],
    },
  } },

  'iwa.trous.yone': { who: 'yone', start: 'a', nodes: {
    a: {
      say: [
        ['yone', 'Recule. Étincelles.'],
        ['hero', 'Vous avez deux soufflets.'],
        ['yone', 'Deux.'],
        ['hero', 'Et une corde au pied.'],
        ['yone', 'Pour le second. J’ai deux bras.'],
        ['hero', 'La poignée est trop haute pour vous.'],
        ['yone', 'C’est moi qui l’ai posée. Avec un mètre.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: '[Prendre la poignée haute et tirer]', to: 'tire' },
        { text: 'Vous n’avez jamais pris quelqu’un ?', to: 'pris' },
      ],
    },
    tire: {
      say: [
        ['yone', 'Moins vite. Plus long. Et tu te plains du dos.'],
        ['hero', 'J’ai mal au dos.'],
        ['yone', 'Voilà.', { mood: 'joie' }],
        ['yone', 'T’entends, toi ? On dirait.', { mood: 'peine', shot: 'close' }],
        ['hero', 'À qui vous parlez ?'],
        ['yone', 'Au feu. Tire.'],
        ['hero', 'Vous pleurez.'],
        ['yone', 'Fumée.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    pris: {
      say: [
        ['yone', 'Seize apprentis. Trop petits.', { mood: 'épuisé' }],
        ['hero', 'On peut baisser la poignée.'],
        ['yone', 'Non.', { mood: 'colère' }],
        ['hero', 'Pourquoi ?'],
        ['yone', 'Pousse-toi. Fumée.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin',
    },
    fin: { say: [['yone', 'Reviens mardi. Le mardi, c’est long.']] },
  } },

  'iwa.trous.repas': { who: 'gora', start: 'a', nodes: {
    a: {
      say: [
        ['gora', 'Entre, caillou. Les pieds. Les deux. Quarante-huit et demi, tu fonds.', { mood: 'joie' }],
        ['hero', 'Il y a déjà deux couverts. Vous m’attendiez ?'],
        ['gora', 'Non. Deux ? Tiens, oui. Les cuillères se collent, j’en sors toujours une de trop.', { mood: 'doute' }],
        ['gora', 'Pas celle-là. Rends. Je t’en sors une autre.'],
        ['hero', 'Elle avait quoi, celle-là ?'],
        ['gora', 'Rien. Elle est prise.', { mood: 'doute' }],
        ['hero', 'Et l’œuf, à côté ?'],
        ['gora', 'C’est pour le chien.'],
        ['hero', 'Vous avez un chien ?'],
        ['gora', 'Pas encore.', { mood: 'doute' }],
        ['gora', 'L’autre jour, tu m’as demandé si je n’en voulais pas, de cet œuf. J’y ai repensé à la vaisselle. J’ai lavé trois fois la même assiette.', { if: si('iwa.oeuf', 'trop'), mood: 'doute' }],
        ['gora', 'L’autre jour, quand tu as avalé mon œuf, j’ai eu le ventre plein jusqu’au soir. C’est bête, un ventre.', { if: si('iwa.oeuf', 'mange'), mood: 'joie' }],
        ['gora', 'Au fait, j’ai vérifié. Le marchand de marmites n’a jamais eu d’œuf. Personne n’en a eu. Il n’y a que toi.', { if: si('iwa.oeuf', 'tous'), mood: 'doute' }],
        ['hero', 'Et la soupe, c’est à quoi ?'],
        ['gora', 'À tout ce que j’avais. Elle est honnête, elle n’essaie pas d’être bonne. Tends ton bol.', { mood: 'joie' }],
        ['hero', 'Ça siffle.'],
        ['gora', 'C’est la bouilloire.'],
        ['hero', 'Elle déborde.'],
        ['gora', 'Je sais. Laisse-la.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Retirer la bouilloire du feu]', to: 'enlever' },
        { text: '[Manger sa soupe pendant que ça siffle]', to: 'attendre' },
        { text: 'Et vous, vous savez siffler ?', to: 'siffler' },
      ],
    },
    enlever: {
      say: [
        ['gora', 'Non !', { mood: 'colère' }],
        ['gora', 'Pardon. J’ai une voix de carrière. C’est que quand elle s’arrête, on entend la maison.', { mood: 'peur' }],
      ],
      to: 'dogo', do: { set: ['iwa.bouilloire', 'enlever'] },
    },
    attendre: {
      say: [
        ['gora', 'Les voisins cognent au mur, d’habitude, à ce moment-là. Tiens. Voilà.', { mood: 'ruse' }],
        ['gora', 'Les gens se lèvent toujours pour l’enlever. Toi, tu manges.', { mood: 'joie' }],
      ],
      to: 'dogo', do: { set: ['iwa.bouilloire', 'attendre'] },
    },
    siffler: {
      say: [
        ['gora', 'Moi ? J’ai essayé une fois, les pigeons ont déménagé.', { mood: 'joie' }],
        ['gora', 'Alors je chante. C’est pire, mais on voit que je le fais exprès.', { mood: 'ruse' }],
      ],
      to: 'dogo', do: { set: ['iwa.bouilloire', 'siffler'] },
    },
    dogo: {
      say: [
        ['gora', 'Et ta cloche, tu l’as trouvée ?', { if: { flag: 'iwa.cloche.dite' }, mood: 'doute' }],
        ['hero', 'Non.', { if: { flag: 'iwa.cloche.dite' } }],
        ['gora', 'Bon. Dommage. Mange.', { if: { flag: 'iwa.cloche.dite' }, mood: 'joie' }],
        ['hero', 'Vous connaissez bien Dôgo ?'],
        ['gora', 'Je lui dis bonjour tous les matins. Il me regarde comme si je lui devais de l’argent.', { mood: 'doute' }],
        ['gora', 'J’ai refait tous mes comptes, l’an dernier. Je ne lui dois rien.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Il regarde peut-être tout le monde comme ça.', to: 'monde' },
        { text: 'Vous pourriez lui demander.', to: 'demander' },
        { text: '[Reprendre de la soupe]', to: 'soupe' },
      ],
    },
    monde: { say: [['gora', 'Non. Le boulanger, il le regarde comme un boulanger.', { mood: 'doute' }]], to: 'porte' },
    demander: { say: [['gora', 'J’ai demandé. Il m’a dit « rien, Gôra », et il m’a donné une pomme. J’ai eu envie de le gifler. J’ai mangé la pomme.', { mood: 'colère' }]], to: 'porte' },
    soupe: {
      say: [
        ['gora', 'Tu en reprends ? De celle-là ?', { mood: 'doute' }],
        ['hero', 'Elle est honnête.'],
        ['gora', 'Ne te force pas. Si. Force-toi.', { mood: 'joie' }],
      ],
      to: 'porte',
    },
    porte: {
      say: [
        ['gora', 'Bon. Mes navets. Il me faudrait la passoire. Elle doit être derrière cette porte, c’est ma réserve, je range des choses.', { mood: 'ruse' }],
        ['hero', 'Il y a de la poussière sur la poignée.', { mood: 'doute' }],
        ['gora', 'Je range vite. L’air y est trop calme, là-dedans. J’entre en apnée, je pose, je ressors.', { mood: 'peur' }],
        ['gora', 'Vas-y, toi. Tu ne pèses rien, ça ne dérangera pas.'],
        ['hero', 'Vous ne venez pas ?'],
        ['gora', 'J’ai la soupe à surveiller.'],
        ['hero', 'On l’a finie.'],
        ['gora', 'Justement. Ça file vite.', { mood: 'peur', shot: 'wide' }],
      ],
    },
  } },

  'iwa.trous.passoire': { who: 'gora', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'J’ai remis les choses à leur place.', { mood: 'peine' }],
        ['gora', 'Je n’ai pas entendu un bruit. J’ai failli venir. J’étais presque debout.', { if: si('epreuve.iwa.trous', 3), mood: 'peur' }],
        ['gora', 'Tu en as mis, du temps, pour une passoire.', { if: si('epreuve.iwa.trous', 2), mood: 'doute' }],
        ['gora', 'J’ai entendu tomber trois choses. Dont une deux fois.', { if: si('epreuve.iwa.trous', 1), mood: 'ruse' }],
        ['hero', 'Il y a un lit.'],
        ['gora', 'Pour poser des choses.'],
        ['hero', 'Il est fait.'],
        ['gora', 'J’aime que ce soit net. Et ma passoire ?', { mood: 'peur' }],
        ['hero', 'Elle n’y est pas.'],
        ['gora', 'Elle est au clou, derrière toi. Je l’ai sous les yeux depuis le début. Qu’est-ce qui m’a pris ?', { mood: 'doute' }],
        ['gora', 'Tu as une drôle de tête. C’est celle que j’ai, moi, quand je ressors de là. Je n’ai jamais su pourquoi.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Vous n’avez pas de chien. À qui est l’autre œuf ?', to: 'question' },
        { text: '[Redresser l’œuf, devant la place vide]', to: 'silence' },
        { text: 'Elle était bonne, votre soupe.', to: 'soupe' },
      ],
    },
    question: {
      say: [
        ['gora', 'Quel autre œuf ?'],
        ['hero', 'Celui-là.'],
        ['gora', 'Un. Deux.', { mood: 'doute' }],
        ['gora', 'J’ai bon appétit. J’ai toujours eu bon appétit.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Vous n’en mangez qu’un.'],
        ['gora', 'Et alors ? Qu’est-ce que ça peut te faire, ce que je ne mange pas ?', { mood: 'colère' }],
        ['hero', 'Rien.', { mood: 'peine' }],
        ['gora', 'Pardon, caillou. J’avais un autre mot sur la langue. C’est celui-là qui est sorti.', { mood: 'épuisé' }],
      ],
      to: 'fin', do: { set: ['iwa.gora.sait', 'question'] },
    },
    silence: {
      say: [
        ['gora', 'Laisse. Il est mis de côté.'],
        ['gora', 'Tu ne demandes pas pour quand.', { mood: 'doute' }],
        ['hero', 'Non.'],
        ['gora', 'Demain, il ira au chien du voisin. Je me dis chaque fois que c’est le dernier. Et pendant que je me le dis, l’eau chauffe.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['iwa.gora.sait', 'silence'] },
    },
    soupe: {
      say: [
        ['gora', 'Ça, c’est un gros mensonge. Je le garde.', { mood: 'joie' }],
        ['gora', 'Et tu regardes encore l’œuf. Il ne va pas se sauver. Il est mis de côté.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['iwa.gora.sait', 'silence'] },
    },
    fin: {
      say: [
        ['gora', 'Repasse, un soir de bouilloire. On ne parlera pas.', { if: si('iwa.bouilloire', 'attendre'), mood: 'joie' }],
        ['gora', 'J’ai remis la bouilloire. N’y touche pas.', { if: si('iwa.bouilloire', 'enlever'), mood: 'ruse' }],
        ['gora', 'Et si je siffle à l’audience, tu m’arrêtes. Il y a des pigeons, à l’arène.', { if: si('iwa.bouilloire', 'siffler'), mood: 'ruse' }],
        ['hero', 'Vous y serez, demain ?'],
        ['gora', 'Au premier rang. Couvre-toi, ça souffle, dans les gorges.'],
        ['hero', 'Et vous ?'],
        ['gora', 'Moi, l’armure est rembourrée. À gauche seulement. Je ne sais pas avec quoi, mais c’est l’épaule qui n’a jamais froid.', { mood: 'joie', shot: 'close' }],
      ],
    },
  } },
}

export const quests = {
  'iwa.arrivee': {
    kind: 'main', rank: 'D', title: 'Onze heures quarante',
    hook: 'Une femme en armure de pierre pèse les voyageurs à l’œil, à l’entrée de la ville. Sa balance, elle, n’est jamais d’accord.',
    if: { flag: 'feuille.routes' }, from: { who: 'gora', talk: 'iwa.arrivee.gora' },
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.banc, goal: 'Attends le jour au bout du banc des caravaniers. Les mules ronflent, elles aussi.' },
      { kind: 'talk', who: 'gora', talk: 'iwa.arrivee.gora', at: L.balance, if: { not: 'iwa.minute' }, goal: 'Il fait jour. Passe sur la balance, comme les mules.' },
      {
        kind: 'find', goal: 'Fais la rue de Gôra : la balance, le bassin des bêtes, et le pavé que tout le monde enjambe.',
        spots: [
          { at: L.balance, name: 'Aiguille têtue', note: 'Le plateau est vide et l’aiguille indique quatre livres. Une noisette posée dessus roule toute seule vers le Bastion. La balance est juste : c’est la rue qui penche.' },
          { at: L.bassin, name: 'Dessous du bassin', note: 'Sous la margelle, il faut se coucher pour lire : « Natsuno, 26 ans. Elle éternuait par trois. » La pierre est trempée, mais les lettres sont pleines de poussière fraîche.' },
          { at: L.pave, name: 'Pavé qu’on enjambe', note: 'Il est posé à l’envers. En dessous, un prénom, un âge, une petite phrase. Trois passants viennent de lever le pied au même endroit sans s’arrêter de parler.' },
        ],
      },
      { kind: 'talk', who: 'hachiro', at: L.pave, talk: 'iwa.arrivee.hachiro', goal: 'Retire ta main du pavé et explique-toi avec le garde.' },
      { kind: 'trial', game: 'toits', at: L.fours, goal: 'Rattrape la brosse de Hachiro. Elle s’enfuit par les toits, avec deux jambes dessous.', with: { rival: 'mitsu', twist: 'eboulement' } },
      { kind: 'talk', who: 'mitsu', at: L.boites, talk: 'iwa.arrivee.mitsu', goal: 'La voleuse est coincée derrière une tour de boîtes. Va négocier.' },
      {
        kind: 'walk', who: 'gora', to: L.arene, goal: 'Gôra t’a promis une visite. Passe la prendre à sa balance et suis-la jusqu’à l’arène.',
        lines: [
          ['gora', 'À droite, le conseil. À gauche, l’endroit où j’ai soulevé un bœuf.', { mood: 'joie' }],
          ['hero', 'Vivant ?'],
          ['gora', 'Vexé. Là, j’ai battu cinq voituriers au bras, à la suite. Et mon armure, je l’ai taillée en une nuit, dans une seule pierre.'],
          ['hero', 'Laquelle est vraie ?'],
          ['gora', 'L’armure. Un matin, elle était finie et j’avais les mains en sang. Va savoir ce qui m’a pris.', { mood: 'doute' }],
          ['hero', 'Et la pierre, elle venait d’où ?'],
          ['gora', 'Tu causes comme un géomètre. Tu as quelqu’un à qui écrire, le soir ?', { mood: 'ruse' }],
          ['hero', 'Oui. Elle compte les lettres.'],
          ['gora', 'C’est bien, ça. Chez moi, c’est trop grand. J’ai acheté une deuxième table, pour meubler. Maintenant il me manque du monde à deux endroits.', { mood: 'peine' }],
        ],
      },
      { kind: 'talk', who: 'rino-iwa', talk: 'iwa.arrivee.rino', leave: true, goal: 'Retrouve Rinô à l’auberge. Elle a déjà changé trois fois de chambre.' },
    ],
    reward: [{ xp: 140 }, { money: 30 }, { start: 'iwa.dogo' }],
  },
  'iwa.dogo': {
    kind: 'main', rank: 'D', title: 'Regarde-moi quand tu parles',
    steps: [
      {
        kind: 'find', goal: 'Monte aux terrasses des carriers et cherche qui grave la nuit.', do: { give: 'ciseau-dogo' },
        spots: [
          { at: L.dalles, name: 'Dalles punies', note: 'On les a tournées contre le mur, comme des élèves. La poussière est encore blanche à leur pied : poncées ce matin. Trente-huit, si on compte celle qui sert de banc.' },
          { at: L.paroi, name: 'Deux paumes', note: 'À hauteur d’épaules, la roche brille. Deux mains s’y sont posées si souvent qu’elles y ont creusé leur place. Les tiennes y entrent presque.' },
          { at: L.etabli, name: 'Ciseau tiède', note: 'Quelqu’un vient de le lâcher. Trente-huit encoches sur le manche, et une gomme de pain à côté, avec des marques de dents. De petites dents.' },
        ],
      },
      {
        kind: 'walk', who: 'mitsu', to: L.dogo, goal: 'Suis la voleuse de brosse jusqu’à la cour de Dôgo. Elle a révisé ses tarifs.',
        lines: [
          ['mitsu', 'Ça, c’est à nous. Si tu viens l’arrêter, c’est non. Si tu viens lui parler, c’est cinq ryôs.', { mood: 'colère' }],
          ['hero', 'Les cinq ryôs, c’était pour l’entrée.'],
          ['mitsu', 'Ben oui. Là, c’est pour l’interprète.', { mood: 'ruse' }],
          ['hero', 'Il ne parle pas la langue ?'],
          ['mitsu', 'Il la parle mieux que toi. C’est dans l’autre sens que ça coince. Les gens parlent mou, on voit rien sur leur bouche. Alors je les refais avec les mains.'],
          ['hero', 'Tu traduis tout ?'],
          ['mitsu', 'Je traduis le mieux.', { mood: 'joie' }],
        ],
      },
      { kind: 'talk', who: 'dogo', at: L.dogo, talk: 'iwa.dogo.rencontre', goal: 'Mets-toi bien en face du tailleur de pierre, et parle-lui.' },
      { kind: 'trial', game: 'echo', at: L.paroi, goal: 'Pose tes deux paumes sur la grande paroi et écoute avec les mains.' },
      { kind: 'talk', who: 'dogo', at: L.paroi, talk: 'iwa.dogo.paroi', goal: 'Dis à Dôgo ce que tes mains ont entendu.' },
      { kind: 'wait', hour: 2, at: L.dalles, leave: true, goal: 'Attends la nuit au rang des dalles. Sans lampe.' },
      {
        kind: 'walk', who: 'dogo', to: L.corniche, goal: 'Suis Dôgo dans le noir. Il ne voit plus tes lèvres : il te tend la main.',
        lines: [
          ['dogo', 'Je ne vois plus ta bouche. Tiens, ma main. Écris dedans, en grand, une lettre à la fois.'],
          paume('oui'),
          ['dogo', 'O, U, I. Tu vois, on bavarde.', { mood: 'joie' }],
          ['dogo', 'Attention, marche ratée. Elle est de moi, je lui dis bonsoir. Je parle fort ?'],
          paume('oui'),
          ['dogo', 'Et là ?'],
          paume('oui'),
          ['dogo', 'Tant pis pour Hachiro.', { mood: 'ruse' }],
        ],
      },
      { kind: 'talk', who: 'dogo', at: L.corniche, talk: 'iwa.dogo.paume', goal: 'Tiens compagnie à Dôgo pendant qu’il grave. Chaque mot lui coûte un coup de marteau.' },
      {
        kind: 'find', leave: true, goal: 'Lis trois dalles du bout des doigts.',
        spots: [
          { at: L.corniche, name: 'Dalle de la corniche', note: '« ROKUTA, 17 ANS. IL SIFFLAIT. » La pierre est encore chaude du ciseau. Le point est de travers, à deux doigts de la ligne : c’est le tien.' },
          { at: L.paroi, name: 'Dalle de la paroi', note: '« HARUE, 29 ANS. SA FILLE L’A MORDUE AU POUCE. » Juste à côté, sur la même pierre, quelqu’un a gravé un arc de quatre petites dents, grandeur nature.' },
          { at: L.dalles, name: 'Dalle du banc', note: '« ISOJI, 33 ANS. IL TAPAIT SUR LES TABLES. » C’est la dalle qui sert de banc. Elle sonne très bien. Quelqu’un le sait : elle est usée au milieu, par de petits doigts.' },
        ],
      },
      {
        kind: 'walk', who: 'kota', to: L.etabli, goal: 'Quelqu’un tape dans le noir, du côté de la corniche. Va voir ce que Kota te veut.',
        lines: [
          ['kota', 'T’as lu avec les doigts ?'],
          ['hero', 'Trois. J’ai un ongle en moins.'],
          ['kota', 'Moi je tape. Toc toc, c’est « soupe ». Toc, toc toc, c’est « attention, Mitsu ».'],
          ['hero', 'Et trois coups, un blanc, trois coups ?'],
          ['kota', 'Ça, c’est le début de l’histoire. Viens, elle est en retard, Mitsu voulait du public.', { mood: 'joie' }],
        ],
      },
      { kind: 'talk', who: 'mitsu', at: L.etabli, talk: 'iwa.dogo.histoire', goal: 'Assieds-toi pour l’histoire du soir. On t’a gardé un rôle.' },
    ],
    reward: [{ xp: 150 }, { money: 35 }, { start: 'iwa.carte' }],
  },
  'iwa.carte': {
    kind: 'main', rank: 'C', title: 'Une chèvre à la place',
    steps: [
      { kind: 'wait', hour: 0, at: L.cartes, goal: 'Trente-huit personnes sous une ville, ça doit se voir sur une carte. Attends que le cartographe ouvre, au jour.' },
      { kind: 'talk', who: 'enju', at: L.cartes, talk: 'iwa.carte.chevre', goal: 'Retrouve Kurotsuchi chez Enju. Demande au cartographe ce qu’il y a sous la ville.' },
      {
        kind: 'find', goal: 'Vérifie les quatre points d’Enju : la borne, la fissure, la maison penchée, le puits.',
        spots: [
          { at: L.borne, name: 'Borne arasée', note: 'Elle est à sept pas de l’endroit prévu, et l’herbe est vieille tout autour. Personne n’a déplacé la borne. C’est le rempart qui a marché.' },
          { at: L.fissure, name: 'Traits de crayon', note: 'Chaque mois, une date et un trait, d’une écriture qui penche à gauche. Le dernier est de la veille des cloches. Depuis, la fissure a pris deux doigts sans que personne la félicite.' },
          { at: L.penchee, name: 'Bille en promenade', note: 'Elle traverse le salon, contourne un pied de table et s’arrête contre le mur, côté Bastion. Le propriétaire vend des billets. Il y a une file.' },
          { at: L.puitsMine, name: 'Puits comblé', note: 'Les gravats sont tassés, balayés, presque coquets. Au-dessus, une plaque limée au burin. De biais, il reste la moitié d’une lettre.' },
        ],
      },
      { kind: 'trial', game: 'code', at: L.puitsMine, goal: 'Frotte la plaque au charbon et tape dessus : trois notes sonnent encore creux. Trouve-les dans l’ordre.', do: { give: 'frottage-iwa' } },
      { kind: 'talk', who: 'enju', at: L.cartes, talk: 'iwa.carte.lunettes', goal: 'Rapporte le frottage à Enju. Doucement.' },
      { kind: 'fight', foe: 'iwa.teppei', at: L.rempart, goal: 'Rattrape Teppei sur le chemin de ronde avant qu’il soit obligé d’arrêter Dôgo.' },
      { kind: 'talk', who: 'isuzu', at: L.conseil, talk: 'iwa.carte.enveloppe', goal: 'La présidente du conseil veut voir la « force majeure ». C’est toi.' },
    ],
    reward: [{ xp: 170 }, { money: 45 }, { start: 'iwa.trous' }],
  },
  'iwa.trous': {
    kind: 'main', rank: 'C', title: 'La forme du trou',
    steps: [
      { kind: 'talk', who: 'dogo', at: L.dogo, talk: 'iwa.trous.liste', goal: 'Demande à Dôgo la liste des trente-huit.' },
      { kind: 'wait', hour: 1, at: L.ecole, goal: 'Kinzô passait là après sa journée. Attends le soir près de la grille, et regarde qui regarde.' },
      { kind: 'talk', who: 'chisa', at: L.ecole, talk: 'iwa.trous.chisa', goal: '« Il faisait deux fois le tour de l’école. » Va voir qui regardait par la grille.' },
      { kind: 'talk', who: 'kinu', at: L.koto, talk: 'iwa.trous.kinu', goal: '« Elle détestait les lacets. » Essaie d’acheter des bottes chez Kinu.' },
      { kind: 'talk', who: 'yone', at: L.forge, talk: 'iwa.trous.yone', goal: '« Il tirait le second soufflet. » Regarde qui le tire aujourd’hui, à la forge.' },
      {
        kind: 'find', goal: 'Trois noms, trois places vides. Va les poser sans rien dire.',
        spots: [
          { at: L.ecole, name: 'Banc sous la grille', note: 'Des miettes d’un côté, et l’autre côté bien balayé. Tu penses « Kinzô » très fort, sans bouger les lèvres. Ça rentre pile.' },
          { at: L.koto, name: 'Étagère du haut', note: 'Une paire de bottes, la gauche devant, tournée vers la porte. « Shimeko. » Il ne manque que les pieds.' },
          { at: L.forge, name: 'Second soufflet', note: 'La poignée du haut est usée par deux mains, et ce ne sont pas celles de Yone. « Umekichi. » Le cuir se gonfle un peu. C’est sûrement le vent.' },
        ],
      },
      { kind: 'talk', who: 'gora', at: L.gora, talk: 'iwa.trous.repas', goal: 'Gôra agite une louche à sa fenêtre. Va manger quelque chose.' },
      {
        kind: 'trial', game: 'fantome', at: L.chambre, goal: 'Trouve la passoire de Gôra dans la chambre du fond. L’air y est très calme.',
        with: {
          name: 'Rokuta',
          objects: [
            { name: 'Bottes neuves', hint: 'Yone a ferré un jour des bottes qui n’avaient jamais servi. « Posées à la porte, la pointe dehors. Pressées. »', spot: 'à gauche de la porte, la pointe dehors' },
            { name: 'Pelote rouge', hint: 'Isuzu a appris le tricot à quelqu’un qui sautait une maille tous les dix rangs, et qui cachait tout dans son lit dès qu’on entrait.', spot: 'sous l’oreiller' },
            { name: 'Coquetier', hint: 'Gôra pose le deuxième œuf du côté où le soleil se lève. Elle dit que c’est pour qu’il reste tiède.', spot: 'sur la tablette, sous la fenêtre' },
            { name: 'Lampe de mine', hint: 'Hachiro, en ronde, voyait une lumière s’allumer et s’éteindre en haut d’un mur, vingt fois de suite. Quelqu’un s’entraînait.', spot: 'au clou, au-dessus du lit' },
            { name: 'Carnet de paie', hint: 'Teppei a au guichet une fiche remplie cinq jours, puis plus rien. Elle garde un pli carré, comme si le carnet avait calé un meuble.', spot: 'sous le pied court de la table' },
          ],
          echo: [
            ['rokuta', 'Elle est belle, hein ?', { mood: 'joie' }],
            ['gora', 'On dirait qu’on l’a tricotée pendant un éboulement.', { mood: 'ruse' }],
            ['rokuta', 'C’est moi. Elle est pour toi. En bas, il fait chaud, et toi, tu attends dehors.', { mood: 'joie' }],
            ['gora', 'Elle est affreuse. Mange ton œuf.', { mood: 'joie' }],
            ['rokuta', 'En rentrant. Mets-le de côté.'],
            ['gora', 'Tu siffles. Tu as peur ?', { mood: 'doute' }],
            ['rokuta', 'N’importe quoi. C’est pour que tu saches où je suis.', { mood: 'ruse', shot: 'close' }],
            ['gora', 'Allez, file. Tu vas être en retard.', { mood: 'joie' }],
          ],
        },
      },
      { kind: 'talk', who: 'gora', at: L.gora, talk: 'iwa.trous.passoire', goal: 'Reviens à table. Gôra attend sa passoire.' },
    ],
    reward: [{ xp: 170 }, { money: 45 }, { start: 'iwa.audience' }],
  },
}
