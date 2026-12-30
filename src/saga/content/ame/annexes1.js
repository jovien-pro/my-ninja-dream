// Quatre rencontres de la ville sous la pluie : les casiers, les mouchoirs, les larmes, les poissons.
import { L } from './lieux.js'
import { porter } from './oubli.js'

const muette = { flag: 'cloche.ame' }, sonne = { not: 'cloche.ame' }
const noms = { done: 'ame.trois-sacs' }, sansNoms = { not: noms } // les quarante et un noms ont été lus, ou pas encore
const plein = { not: { done: 'ame.vanne' } }, vide = { done: 'ame.vanne' } // l’eau du réservoir
// Après la fin « porter », plus personne ne connaît le héros : aucune annexe ne s'ouvre, et la scène d'oubli.js passe devant.
const ici = { all: [{ done: 'ame.arrivee' }, { not: porter }] }

export const talks = {
  // 1. Quarante et un casiers
  'ame.daigen.casiers': { who: 'ame.daigen', start: 'a', nodes: {
    a: {
      say: [
        ['ame.daigen', 'Tu tombes bien. Tu pourrais frapper ? Moi, quand je frappe, elles rentrent.', { mood: 'doute' }],
        ['hero', 'C’est un casier.'],
        ['ame.daigen', 'Il y en a quarante et un. Je graisse les charnières tous les mois, au cas où quelqu’un reviendrait. En dix ans, elles sont devenues très souples.', { if: sansNoms }],
        ['ame.daigen', 'Il y en a quarante et un. Maintenant qu’on a les noms, je n’ai plus d’excuse pour ne pas ouvrir. Tu n’en aurais pas une ?', { mood: 'peine', if: noms }],
        ['hero', 'Vous pourriez les forcer avec le pouce.'],
        ['ame.daigen', 'J’ai forcé une porte, une fois. Celle du conseil. Elle était ouverte.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: 'Donnez-moi une pince, on n’en parle plus.', to: 'pince', do: { set: 'ame.casiers.pince' } },
        { text: 'Je trouverai comment ouvrir sans rien casser.', to: 'doux', do: { bond: ['ame.daigen', 1] } },
      ],
    },
    pince: { say: [
      ['ame.daigen', 'Pas la pince ! Et s’ils reviennent demain ? Je leur dis quoi, moi ?', { mood: 'peur' }],
      ['hero', 'Bon. Sans pince.'],
    ], to: 'fin' },
    doux: { say: [['ame.daigen', 'Sans rien casser. On peut faire ça ?', { mood: 'joie' }]], to: 'fin' },
    fin: { say: [['ame.daigen', 'Commence sans moi, j’ai des bols à compter. Ils n’ont pas bougé depuis midi, mais on ne sait jamais.', { mood: 'peur' }]], do: { start: 'ame.casiers' } },
  } },
  'ame.bunta.cadenas': { who: 'ame.bunta', start: 'a', nodes: {
    a: {
      say: [
        ['ame.bunta', 'Ah, c’est la verrue ! Entre !', { mood: 'joie', if: { flag: 'ame.forge' } }],
        ['ame.bunta', 'T’as deux mains ? Tiens-moi cette gouttière ! Plus haut ! Et ne respire pas, ça bouge !'],
        ['hero', 'Je viens pour des cadenas.'],
        ['ame.bunta', 'Des canards, ici ? Avec le bruit que je fais ? Ils ne sont pas fous !'],
      ],
      pick: [
        { text: '[Dessiner un cadenas dans la suie, du bout du pied]', to: 'suie', do: { set: 'ame.casiers.poulet' } },
        { text: '[Lui glisser le cadenas dans la main]', to: 'main', do: { bond: ['ame.bunta', 1] } },
      ],
    },
    suie: { say: [
      ['ame.bunta', 'Un poulet ! Très ressemblant !', { mood: 'joie' }],
      ['hero', 'C’est un cadenas.'],
      ['ame.bunta', 'Avec une crête ? Non, pousse-toi, un cadenas, ça se fait comme ça. Tiens. J’ai même fait mon poinçon. Oh.', { mood: 'doute' }],
    ], to: 'b' },
    main: { say: [['ame.bunta', 'Fallait commencer par là ! Le métal, au moins, ça articule ! Oh. Mais c’est un des miens.', { mood: 'doute' }]], to: 'b' },
    b: { say: [
      ['ame.bunta', 'J’en ai livré quarante et un ! Le même chiffre pour tous ! Une équipe qui oublie son chiffre, elle me massacre mes cadenas !'],
      ['hero', 'C’était quoi, le chiffre ?'],
      ['ame.bunta', 'Huit heures et quart !'],
      ['hero', 'Pas l’heure. Le chiffre.'],
      ['ame.bunta', 'Huit heures et quart, je te dis ! Huit, un, cinq ! L’heure du bain ! Ils auraient oublié leur tête, mais pas le bain !', { mood: 'joie' }],
      ['hero', 'Qui c’était ?'],
      ['ame.bunta', 'L’été ? Bien trop chaud pour la forge !'],
      ['hero', 'L’équipe. Leurs noms.'],
      ['ame.bunta', 'Ah. J’ai écrit « l’équipe », sur la facture. On m’a payé, j’ai rangé la facture.', { mood: 'doute' }],
      ['ame.bunta', 'Dix ans, et pas un seul revenu pour une réparation. C’est du bon travail, ça. Hein ? C’est du bon travail.', { mood: 'doute', shot: 'close', if: sansNoms }],
      ['ame.bunta', 'Pas un seul n’est revenu pour une réparation. Je m’en suis vanté pendant dix ans. À tout le monde.', { mood: 'peine', shot: 'close', if: noms }],
      ['ame.bunta', 'Ils embarquaient au ponton ! Vois ça avec la gamine, elle a les papiers du vieux passeur ! Et lâche cette gouttière, elle est soudée depuis longtemps !'],
    ] },
  } },
  'ame.nagi.carnet': { who: 'ame.nagi', start: 'a', nodes: {
    a: {
      say: [
        ['ame.nagi', 'C’est toi, le poulet chez Bunta ? Il le montre à tous ses clients.', { mood: 'joie', if: { flag: 'ame.casiers.poulet' } }],
        ['ame.nagi', 'Passe-moi l’étoupe, ma barque boit. Tu veux traverser ?'],
        ['hero', 'Je veux les papiers de l’ancien passeur.'],
        ['ame.nagi', 'Le carnet ? Il cale ma table. Si tu le prends, c’est toi qui tiens la soupe.', { mood: 'ruse' }],
        ['ame.nagi', 'Il notait tout, le vieux. Les disputes, les canes, qui sentait l’oignon. Dernière page. « Équipe de nuit, quarante et un allers. » Et en face, t’as les retours.'],
        ['hero', 'Il n’y a rien, en face.'],
        ['ame.nagi', 'Il comptait mal. Ou ils sont rentrés à la nage. J’en sais rien, moi, fais pas cette tête.', { mood: 'doute', if: sansNoms }],
        ['ame.nagi', 'Je sais. Ça fait deux ans que je pose ma soupe dessus.', { mood: 'peine', if: noms }],
        ['hero', 'Et ça, au-dessus, le même matin ?'],
        ['ame.nagi', '« Un passager à l’eau. Cause : tape amicale dans le dos, par un très grand. Repêché. Une botte neuve perdue. Exige des excuses. »', { mood: 'joie' }],
        ['ame.nagi', 'Un très grand. Daigen, il me serre la main avec deux doigts. On dirait qu’il ramasse un œuf.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Il faudra que je lui dise.', to: 'dire', do: { set: ['ame.casiers.tape', 'dite'] } },
        { text: 'Il n’a pas besoin d’apprendre ça.', to: 'taire', do: { set: ['ame.casiers.tape', 'tue'] } },
      ],
    },
    dire: { say: [['ame.nagi', 'Assieds-le d’abord. Pas sur un truc à moi.']], to: 'fin' },
    taire: { say: [['ame.nagi', 'Comme tu veux. Mais traîne pas. Un secret, moi, je le tiens jusqu’au goûter.']], to: 'fin' },
    fin: { say: [
      ['ame.nagi', 'Et le carnet, tu me le rends. Ma soupe penche.', { if: sansNoms }],
      ['ame.nagi', 'Garde le carnet. Je calerai ma table avec autre chose.', { if: noms }],
    ] },
  } },
  'ame.daigen.ouverts': { who: 'ame.daigen', start: 'a', nodes: {
    a: {
      say: [
        ['ame.daigen', 'Quarante et un clics. Je les ai comptés d’ici. Pour une fois, je tombe juste.'],
        ['ame.daigen', 'Et pas un coup de pince. Merci. Je sais que ça te démangeait.', { mood: 'joie', if: { flag: 'ame.casiers.pince' } }],
        ['ame.daigen', 'Et rien de cassé. C’est donc ça, le bruit d’une porte qui va bien.', { mood: 'joie', if: { not: 'ame.casiers.pince' } }],
        ['ame.daigen', 'Ouvre, toi. Moi, je tiens la lampe. Je tiens très bien les lampes.'],
        ['hero', 'Une serviette.'],
        ['ame.daigen', 'Et dans le deuxième ?'],
        ['hero', 'Une serviette. Pliée. Sèche.'],
        ['ame.daigen', 'Et le troisième ?'],
        ['hero', 'Votre lampe tremble.'],
        ['ame.daigen', 'C’est le mur. Et le troisième ?', { mood: 'peur' }],
        ['hero', 'Ils en ont tous une.'],
        ['ame.daigen', 'On la pose en arrivant, on la reprend pour le bain. Ce n’est pas compliqué, une serviette.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'On étale tout. Quelqu’un reconnaîtra peut-être.', to: 'etale', do: { set: ['ame.casiers.table', 'etale'] } },
        { text: 'On regarde, et on remet chaque chose à sa place.', to: 'remet', do: { set: ['ame.casiers.table', 'remis'] } },
      ],
    },
    etale: { say: [['ame.daigen', 'J’ai des tables. J’ai beaucoup trop de tables, je me demandais pourquoi.']], to: 'fin' },
    remet: { say: [['ame.daigen', 'Au pli près. Les noms, je les perds, mais les places, jamais.']], to: 'fin' },
    fin: { say: [['ame.daigen', 'Je porte, tu déboutonnes. Moi, les boutons, je les rends en poudre.', { mood: 'joie' }]] },
  } },
  'ame.daigen.mot': { who: 'ame.daigen', start: 'a', nodes: {
    a: { say: [
      ['ame.daigen', 'Il reste celui du bout. Quand je passe devant, je rentre les épaules. Je n’ai jamais su pourquoi.', { mood: 'doute' }],
      ['hero', 'Une serviette. Et une botte.'],
      ['ame.daigen', 'Une seule ?'],
      ['hero', 'La droite. Neuve.'],
      ['hero', 'La gauche est sortie du réservoir. Nagi la prenait pour un poisson.', { if: { flag: 'ame.botte' } }],
      ['ame.daigen', 'Il faudra les présenter.', { if: { flag: 'ame.botte' } }],
      ['ame.daigen', 'Il y a un papier plié dedans. Lis, toi. C’est écrit petit, et j’ai la main qui bouge.', { mood: 'peur' }],
      ['hero', '« Daigen me doit un bain et une excuse. »', { shot: 'close' }],
      ['ame.daigen', 'C’est moi, Daigen.', { mood: 'peur' }],
      ['ame.daigen', 'Quelqu’un me connaissait assez pour être fâché contre moi.', { mood: 'peine', shot: 'close' }],
      ['ame.daigen', 'Le casier du bout, c’est celui du contremaître. Hayato. J’ai lu son nom devant toute la halle, et il ne m’a même pas disputé.', { mood: 'peine', if: noms }],
    ], to: 'dite' },
    dite: { if: { is: ['ame.casiers.tape', 'dite'] }, else: 'tue', say: [
      ['hero', 'Vous lui avez tapé dans le dos, au ponton. Il est tombé à l’eau avec ses bottes neuves.'],
      ['ame.daigen', 'Je lui ai tapé dans le dos pour quoi ?'],
      ['hero', 'Pour dire bonjour. Le carnet précise « amicale ».'],
      ['ame.daigen', 'Amicale. Alors c’était un copain.', { mood: 'peine' }],
    ], to: 'b' },
    tue: { say: [
      ['ame.daigen', 'Qu’est-ce que j’ai bien pu lui faire ?', { mood: 'peur' }],
      ['hero', 'Quelque chose qu’un bain répare.'],
      ['ame.daigen', 'Un seul bain ? Alors ce n’était pas si grave.', { mood: 'joie' }],
    ], to: 'b' },
    b: {
      say: [
        ['ame.daigen', 'Le bain, je peux le payer. Mais l’excuse, je la fais à qui ?', { mood: 'doute', if: sansNoms }],
        ['ame.daigen', 'Le bain, je peux le payer. Mais l’excuse à Hayato, je la porte où ?', { mood: 'peine', if: noms }],
      ],
      pick: [
        { text: 'Payez deux entrées. La seconde, on la laisse couler.', to: 'coule', do: { set: ['ame.casiers.bain', 'coule'] } },
        { text: 'Offrez la seconde à la première personne qui passe.', to: 'passant', do: { set: ['ame.casiers.bain', 'passant'] } },
      ],
    },
    coule: { say: [['ame.daigen', 'Un bain pour personne, bien chaud. Ça, je sais faire. Viens.']] },
    passant: { say: [
      ['ame.daigen', 'Et si c’est quelqu’un que je n’aime pas ?'],
      ['hero', 'Ça fera une meilleure excuse.', { mood: 'ruse' }],
    ] },
  } },
  'ame.daigen.bain': { who: 'ame.daigen', start: 'a', nodes: {
    a: {
      say: [
        ['ame.daigen', 'J’ai payé deux entrées. Le caissier a demandé pour qui était la seconde. J’ai dit : « Il arrive. »', { mood: 'doute' }],
        ['ame.daigen', 'Son bassin est plein à ras bord. J’ai essayé l’eau avec le coude, comme pour les bébés.', { mood: 'joie', if: { is: ['ame.casiers.bain', 'coule'] } }],
        ['ame.daigen', 'C’est un marchand de clous qui est passé le premier. Il a cru à un piège. Il se lave tout habillé.', { mood: 'joie', if: { is: ['ame.casiers.bain', 'passant'] } }],
        ['hero', 'Et l’excuse ?'],
        ['ame.daigen', 'Je vais la faire à la vapeur. Elle passe sous les portes, elle trouvera bien.'],
        ['ame.daigen', 'Pardon pour la tape. Pardon pour la botte. C’était amical, mais c’était fort.', { mood: 'peine', shot: 'close', if: { is: ['ame.casiers.tape', 'dite'] } }],
        ['ame.daigen', 'Pardon. Je ne sais pas de quoi, alors je m’excuse large.', { mood: 'peine', shot: 'close', if: { is: ['ame.casiers.tape', 'tue'] } }],
      ],
      pick: [
        { text: '[Attendre avec lui]', to: 'attend', do: { bond: ['ame.daigen', 1] } },
        { text: '[Lui taper dans le dos, doucement]', to: 'dos', do: { bond: ['ame.daigen', 2] } },
      ],
    },
    attend: { say: [
      ['ame.daigen', 'Il ne répond pas.'],
      ['hero', 'Il se rince.'],
      ['ame.daigen', 'Ah ! Oui. On n’entend rien, quand on se rince.', { mood: 'joie' }],
    ], to: 'fin' },
    dos: { say: [
      ['ame.daigen', 'C’est cette force-là, la bonne ?', { mood: 'doute' }],
      ['hero', 'À peu près.'],
      ['ame.daigen', 'Refais voir. Je voudrais la retenir.', { mood: 'joie' }],
    ], to: 'fin' },
    fin: { say: [
      ['ame.daigen', 'J’ai laissé les tables dressées. Une dame s’est arrêtée devant le gilet. Elle ne l’a pas pris. Elle a recousu un bouton, et elle est repartie.', { mood: 'peine', if: { is: ['ame.casiers.table', 'etale'] } }],
      ['ame.daigen', 'J’ai tout remis en place. J’ai juste changé les serviettes. Dix ans, ce n’était plus correct.', { mood: 'peine', if: { is: ['ame.casiers.table', 'remis'] } }],
      ['ame.daigen', 'À Hayato, je lui ai pris un bol plus grand que les autres. Il disait toujours que… Non. Je ne sais plus. Mais plus grand.', { mood: 'joie', if: noms }],
    ] },
  } },

  // 2. La guerre des mouchoirs
  'ame.otama.guerre': { who: 'ame.otama', start: 'a', nodes: {
    a: {
      say: [
        ['ame.otama', 'Toi. Tu prends combien, pour espionner quelqu’un ?', { mood: 'ruse' }],
        ['ame.otama', 'Et ne me réponds pas « comme vous voulez ». La dernière fois, je n’en ai pas dormi.', { if: { is: ['ame.prix', 'paye'] } }],
        ['hero', 'Je porte le courrier.'],
        ['ame.otama', 'C’est le même métier, mais sans frapper. Touche ça.'],
        ['hero', 'C’est doux.'],
        ['ame.otama', 'Évidemment que c’est doux ! Il a déjà servi !', { mood: 'colère' }],
        ['ame.otama', 'Quelqu’un vend à mes clients des mouchoirs « déjà pleurés ». Moitié prix. Il leur explique que le plus gros du travail est fait.', { mood: 'colère' }],
        ['ame.otama', 'L’averse est finie, les ventes ont fondu, et ce voyou me prend les trois nez qui me restent.', { mood: 'épuisé', if: muette }],
      ],
      pick: [
        { text: 'Et si les vôtres étaient moins raides ?', to: 'raide', do: { set: 'ame.mouchoirs.raide' } },
        { text: 'Trente ryôs, et vous saurez qui c’est.', to: 'prix', do: [{ set: 'ame.mouchoirs.prix' }, { bond: ['ame.otama', 1] }] },
      ],
    },
    raide: { say: [['ame.otama', 'Un mouchoir raide, on réfléchit avant de pleurer dedans. C’est de l’éducation.']], to: 'fin' },
    prix: { say: [['ame.otama', 'Vingt. Et je t’apprends à négocier, ce qui en vaut quinze. Tu me dois presque de l’argent.', { mood: 'joie' }]], to: 'fin' },
    fin: { say: [['ame.otama', 'Il a planté des pancartes partout. Va les lire. Lire, c’est encore gratuit, profites-en.']], do: { start: 'ame.mouchoirs' } },
  } },
  'ame.tetsu.panier': { who: 'ame.tetsu', start: 'a', nodes: {
    a: {
      say: [
        ['ame.tetsu', 'Article 8, on ne marche pas sur la ligne blanche. Je viens de la repeindre.'],
        ['hero', 'Quelle ligne blanche ?'],
        ['ame.tetsu', 'Celle que vous emportez sous votre semelle.', { mood: 'épuisé' }],
        ['hero', 'Pardon. Le vendeur de mouchoirs, vous l’avez contrôlé ?'],
        ['ame.tetsu', 'Article 33, tout marchand ambulant présente son panier. J’ai interpellé le panier. Il est parti en courant.', { mood: 'doute' }],
        ['hero', 'Et la personne dessous ?'],
        ['ame.tetsu', 'L’article ne parle que du panier.'],
        ['ame.tetsu', 'J’ai établi un signalement. « Panier : osier, grand. Jambes : deux, courtes. Voix : grave, par moments. »', { mood: 'joie' }],
        ['hero', 'Par moments ?'],
        ['ame.tetsu', 'Elle montait dès qu’il vendait quelque chose.'],
      ],
      pick: [
        { text: 'Qu’est-ce qui dépasse de votre manche ?', to: 'manche', do: { set: 'ame.mouchoirs.client' } },
        { text: 'Des jambes courtes. Ça ne vous a rien dit ?', to: 'jambes', do: { set: 'ame.mouchoirs.jambes' } },
      ],
    },
    manche: { say: [
      ['ame.tetsu', 'Une pièce à conviction.', { mood: 'peur' }],
      ['hero', 'Il y en a six.'],
      ['ame.tetsu', 'C’est une grosse affaire.'],
      ['ame.tetsu', 'Ils sont très doux.', { mood: 'peine' }],
    ], to: 'fin' },
    jambes: { say: [['ame.tetsu', 'Article 21, aucune remarque sur la taille des administrés. Je l’ai réclamé par écrit. J’avais douze ans.']], to: 'fin' },
    fin: { say: [['ame.tetsu', 'Le suspect traverse les halles après le repas. Je ne peux pas le suivre, ma ronde tourne dans l’autre sens.']] },
  } },
  'ame.mugi.recyclage': { who: 'ame.mugi', start: 'a', nodes: {
    a: {
      say: [
        ['ame.mugi', 'Le magasin est fermé. Le vendeur est sorti.', { mood: 'ruse' }],
        ['hero', 'Mugi.'],
        ['ame.mugi', 'Il est sorti avec Mugi.', { mood: 'ruse' }],
        ['hero', 'Je vois tes bottes sous le panier.'],
        ['ame.mugi', 'C’est les jambes, hein ? Je savais que ce serait les jambes.', { mood: 'colère', if: { flag: 'ame.mouchoirs.jambes' } }],
        ['ame.mugi', 'Tu m’as suivie sans faire de bruit ? Même dans les flaques ? Tu me montres ?', { mood: 'joie', if: { is: ['epreuve.ame.mouchoirs', 3] } }],
        ['ame.mugi', 'Je t’ai fait coucou quatre fois. Un poteau, c’est moins large que des gens.', { mood: 'joie', if: { is: ['epreuve.ame.mouchoirs', 1] } }],
        ['ame.mugi', 'Mamie les vend, les gens les jettent, je les lave, je les étends ici, je les revends. Ils ont qu’à pas jeter. Tiens-moi les pinces.'],
        ['ame.mugi', 'Pas ceux du fond. Y a des chats dessous, ils repassent.', { if: { flag: 'ame.chats' } }],
        ['ame.mugi', 'Le garde en a pris six, il voulait un reçu. Je lui ai dessiné un chien.', { mood: 'joie', if: { flag: 'ame.mouchoirs.client' } }],
        ['hero', 'Et l’argent, tu en fais quoi ?'],
        ['ame.mugi', 'J’achète des mouchoirs à mamie.'],
        ['ame.mugi', 'Quand j’aurai tout acheté, elle aura plus rien à vendre, donc elle brodera plus la nuit, donc elle dormira. J’ai calculé.', { mood: 'joie' }],
        ['hero', 'Elle en brodera d’autres.'],
        ['ame.mugi', 'Ah.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Je vais devoir lui dire qui c’est.', to: 'dit', do: { set: ['ame.mouchoirs.verdict', 'dit'] } },
        { text: 'Moi, je n’ai vu qu’un panier.', to: 'panier', do: { set: ['ame.mouchoirs.verdict', 'panier'] } },
      ],
    },
    dit: { say: [['ame.mugi', 'Alors je viens. Si on me dispute, je veux être là pour répondre.']], to: 'fin' },
    panier: { say: [['ame.mugi', 'Un grand panier. Avec une moustache. J’en ai une, attends, elle est dans ma poche.', { mood: 'joie' }]], to: 'fin' },
    fin: { say: [
      ['ame.mugi', 'T’as vu, dans le coin, ils ont tous les mêmes lettres. J et N. Moi, c’est M. Mamie, c’est O.'],
      ['hero', 'Alors c’est qui ?'],
      ['ame.mugi', 'Elle dit que c’est joli. Moi, je trouve qu’un J, on dirait un hameçon.', { mood: 'doute' }],
    ] },
  } },
  'ame.otama.initiales': { who: 'ame.otama', start: [{ if: { is: ['ame.mouchoirs.verdict', 'dit'] }, to: 'dit' }, 'panier'], nodes: {
    dit: { say: [
      ['ame.otama', 'Un nom, une adresse, et je m’occupe du reste.'],
      ['hero', 'C’est Mugi.'],
      ['ame.mugi', 'C’est moi.', { mood: 'joie' }],
      ['ame.otama', 'Je sais bien que c’est toi. Tu fais sécher ton stock sur mon lit.', { mood: 'épuisé' }],
      ['ame.otama', 'Et toi, je te payais pour que ce soit quelqu’un d’autre.'],
    ], to: 'b' },
    panier: { say: [
      ['ame.otama', 'Un nom, une adresse, et je m’occupe du reste.'],
      ['hero', 'C’est ce monsieur, là, sous le panier.'],
      ['ame.mugi', 'Bonjour madame. Je suis un monsieur.', { mood: 'ruse' }],
      ['ame.otama', 'Vous avez une bien belle moustache, monsieur.', { mood: 'ruse' }],
      ['ame.mugi', 'Merci madame, elle gratte.'],
      ['ame.otama', 'C’est la frange de mon châle. J’ai froid à gauche depuis mardi.', { mood: 'épuisé' }],
    ], to: 'b' },
    b: {
      say: [
        ['hero', 'Elle veut tout vous racheter. Pour que vous dormiez.'],
        ['ame.otama', 'Avec l’argent de mes propres mouchoirs ? À six ans ?', { mood: 'joie' }],
        ['ame.otama', 'Mugi, va voir devant si on me vole. Quelqu’un d’autre que toi, je veux dire.'],
        ['ame.otama', 'Passe-moi celui-là, que je vérifie l’ourlet.'],
        ['hero', 'C’est qui, J. N. ?'],
        ['ame.otama', 'Personne. C’est joli.'],
        ['hero', 'Le J a l’air pénible à faire.'],
        ['ame.otama', 'Une plaie ! Un O, c’est un rond, j’aurais fini tous les jours à midi. Je commence un O, et ma main tourne.', { mood: 'colère' }],
        ['ame.otama', 'Tiens. Regarde. Elle vient de le refaire.', { mood: 'doute', shot: 'close', if: sansNoms }],
        ['ame.otama', 'Quand Daigen a lu ses noms, à la halle, je cousais. Il y en a un où je me suis piquée. Je n’ai pas osé lui demander lequel.', { mood: 'peine', shot: 'close', if: noms }],
      ],
      pick: [
        { text: 'Ne changez pas. C’est vrai que c’est joli.', to: 'joli', do: { bond: ['ame.otama', 2] } },
        { text: 'Pour Mugi, vous pourriez broder un lapin.', to: 'lapin', do: { set: 'ame.mouchoirs.lapin' } },
      ],
    },
    joli: { say: [['ame.otama', 'Les compliments, d’habitude, je les facture deux ryôs. Celui-là, je te le laisse.', { mood: 'peine' }]], to: 'fin' },
    lapin: { say: [['ame.otama', 'Un lapin. Alors de jour, il me faudra de la lumière pour les oreilles. Elle le revendra avant le soir.', { mood: 'joie' }]], to: 'fin' },
    fin: { say: [
      ['ame.otama', 'Et j’ai mis moins d’amidon, ce matin. Aucun rapport avec toi.', { if: { flag: 'ame.mouchoirs.raide' } }],
      ['ame.otama', 'Tes vingt ryôs. J’ai recompté trois fois, j’espérais me tromper.', { if: { flag: 'ame.mouchoirs.prix' } }],
      ['ame.otama', 'Vingt ryôs. Tu as travaillé sans demander de prix. Ne refais jamais ça, j’en ai mal pour toi.', { if: { not: 'ame.mouchoirs.prix' } }],
      ['ame.otama', 'Mugi ! Je t’embauche ! Un tiers pour toi, et tu libères mon lit !', { if: { is: ['ame.mouchoirs.verdict', 'dit'] } }],
      ['ame.otama', 'Monsieur ! Je vous embauche ! Un tiers pour vous, et vous me rendez ma frange !', { mood: 'joie', if: { is: ['ame.mouchoirs.verdict', 'panier'] } }],
      ['ame.mugi', 'La moitié !', { mood: 'ruse' }],
    ] },
  } },

  // 3. Le concours de larmes
  'ame.mugi.larmes': { who: 'ame.mugi', start: 'a', nodes: {
    a: {
      say: [
        ['ame.mugi', 'Tu chausses du combien ? T’as quel âge, en mois ? Tu veux apprendre à pleurer avec moi ?'],
        ['hero', 'Dans quel ordre ?'],
        ['ame.mugi', 'Le soir, ils se font des câlins, avec la morve et tout. Et moi, je tiens les parapluies.', { mood: 'peine', if: sonne }],
        ['ame.mugi', 'J’ai vérifié, les pigeons pleurent pas non plus. Mais un pigeon, ça m’aide pas.', { if: { all: [sonne, { is: ['ame.secs', 'enquete'] }] } }],
        ['ame.mugi', 'Ils ont arrêté l’averse juste avant que j’y arrive ! J’étais presque prête ! Maintenant, faut que j’apprenne sans les autres.', { mood: 'colère', if: muette }],
      ],
      pick: [
        { text: 'On n’est pas si mal, au sec.', to: 'sec', do: { bond: ['ame.mugi', 1] } },
        { text: 'Qu’est-ce que j’y gagne ?', to: 'billes', do: { set: 'ame.larmes.billes' } },
      ],
    },
    sec: { say: [['ame.mugi', 'À deux, ça va. Mais toi, t’as déjà ton sac sur le dos.', { mood: 'peine' }]], to: 'fin' },
    billes: { say: [['ame.mugi', 'Trois billes. Non, deux. La troisième, je l’ai regardée, elle est trop belle.', { mood: 'ruse' }]], to: 'fin' },
    fin: { say: [['ame.mugi', 'La maîtresse, elle sait tout expliquer. Demande-lui, toi. Moi, j’ai déjà posé quatorze questions, j’ai plus le droit avant demain.']], do: { start: 'ame.larmes' } },
  } },
  'ame.hibari.larmes': { who: 'ame.hibari', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Mugi veut apprendre à pleurer.'],
        ['ame.hibari', 'Très bien. Exercice un, l’oignon. Exercice deux, l’histoire triste. Exercice trois, le petit orteil contre un meuble.'],
        ['ame.hibari', 'On ne fait jamais le trois juste après le un. On ne voit plus le meuble.'],
        ['hero', 'Et vous, vous pleurez facilement ?'],
        ['ame.hibari', 'En dehors des heures, jamais. Sauf hier. Un élève avait taillé tous les crayons. Même le mien.', { mood: 'peine' }],
        ['ame.hibari', 'Excuse-moi. Où en étions-nous ? Un problème. L’an dernier, à l’averse, les moins de neuf ans restaient secs. Cette année, les moins de dix.', { mood: 'calme', if: sonne }],
        ['ame.hibari', 'Excuse-moi. Un problème, que l’averse a emporté sans me donner la solution. Il y a un an, les moins de neuf ans restaient secs. Cette année, les moins de dix.', { if: muette }],
        ['hero', 'Et l’an prochain, les moins de onze.'],
        ['ame.hibari', 'C’est ce que je trouve aussi. Chaque année, l’âge du chagrin prend un an. J’ai refait le calcul trois fois.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Et la solution, d’après vous ?', to: 'solution', do: { bond: ['ame.hibari', 1] } },
        { text: 'Ils sont peut-être nés trop tard pour ça.', to: 'tard', do: { set: 'ame.larmes.calcul' } },
      ],
    },
    solution: { say: [['ame.hibari', 'L’inspecteur a répondu que je devrais dormir. Il l’a écrit avec deux fautes, je les ai encadrées.', { mood: 'ruse' }]], to: 'fin' },
    tard: { say: [
      ['ame.hibari', 'Trop tard pour quoi ?', { mood: 'peur', shot: 'close' }],
      ['ame.hibari', 'Non, ne réponds pas. Je n’ai pas la place, dans la marge.'],
    ], to: 'fin' },
    fin: { say: [['ame.hibari', 'L’oignon est à la cantine. L’histoire triste, chez l’écrivaine. Quant au meuble, toute la ville connaît le meuble.']] },
  } },
  'ame.mugi.essai': { who: 'ame.mugi', start: 'a', nodes: {
    a: {
      say: [
        ['ame.mugi', 'La maîtresse a souligné ta réponse en rouge. Ça veut dire que c’est juste et que ça l’embête.', { mood: 'ruse', if: { flag: 'ame.larmes.calcul' } }],
        ['ame.mugi', 'Donne l’oignon.'],
        ['hero', 'Normalement, on le coupe.'],
        ['ame.mugi', 'C’est croquant. Pourquoi tu pleures ?', { mood: 'joie' }],
        ['hero', 'C’est l’oignon.', { mood: 'épuisé' }],
        ['ame.mugi', 'Du premier coup ? Mais c’est même pas toi qui le manges !', { mood: 'colère' }],
        ['hero', 'Exercice deux. « Il l’attendit vingt ans au mauvais quai. »'],
        ['ame.mugi', 'Il mangeait quoi ?'],
        ['hero', 'Ce n’est pas écrit.'],
        ['ame.mugi', 'Vingt ans, et on dit pas ce qu’il mangeait. C’est pas triste, c’est mal expliqué.'],
      ],
      pick: [
        { text: '[Montrer l’exercice trois]', to: 'orteil', do: { set: 'ame.larmes.orteil' } },
        { text: 'On va sauter l’exercice trois.', to: 'saute', do: { bond: ['ame.mugi', 1] } },
      ],
    },
    orteil: { say: [
      ['hero', 'Aïe.', { mood: 'épuisé' }],
      ['ame.mugi', 'Elle est où, la larme ?'],
      ['hero', 'Elle est restée dans l’orteil.'],
    ], to: 'fin' },
    saute: { say: [
      ['ame.mugi', 'T’as peur pour ton orteil ?', { mood: 'ruse' }],
      ['hero', 'Oui.'],
      ['ame.mugi', 'Bon. De toute façon j’ai les bottes de mon cousin, y a la place pour une pomme.'],
    ], to: 'fin' },
    fin: { say: [
      ['ame.mugi', 'J’ai une autre idée. Quand on perd, on est triste. Donc faut que tu me battes. Mais je ferai pas exprès de perdre, sinon ça compte pas.', { mood: 'ruse' }],
      ['ame.mugi', 'Y a les stands, au pied de la grue. J’y ai jamais perdu. C’est sûrement pour ça que je suis sèche.', { mood: 'joie' }],
    ] },
  } },
  'ame.mugi.colere': { who: 'ame.mugi', start: [{ if: { is: ['epreuve.ame.larmes', 1] }, to: 'gagne' }, 'perd'], nodes: {
    gagne: { say: [
      ['ame.mugi', 'J’ai gagné. C’est fichu, je suis super contente.', { mood: 'peine' }],
      ['hero', 'J’ai fait de mon mieux.'],
      ['ame.mugi', 'Je sais. J’ai vu.', { mood: 'joie' }],
    ], to: 'b' },
    perd: { say: [
      ['ame.mugi', 'J’ai perdu.', { mood: 'doute' }],
      ['ame.mugi', 'Même au tambour ! Personne me bat au tambour !', { mood: 'colère', if: { is: ['epreuve.ame.larmes', 3] } }],
      ['ame.mugi', 'Et tu boitais, en plus !', { mood: 'colère', if: { flag: 'ame.larmes.orteil' } }],
      ['hero', 'Alors ?'],
      ['ame.mugi', 'Chut. Ça monte.'],
      ['ame.mugi', 'Non. C’est de la colère. C’est pas le même tuyau.', { mood: 'colère' }],
    ], to: 'b' },
    b: {
      say: [['ame.mugi', 'Donne l’histoire du monsieur au quai. Elle marche pas, je la plie en bateau.']],
      pick: [
        { text: 'Mets le monsieur dedans. Il ira au bon quai.', to: 'monsieur', do: { set: ['ame.larmes.bateau', 'monsieur'] } },
        { text: 'Un bateau, ça porte un nom.', to: 'sec', do: { set: ['ame.larmes.bateau', 'sec'] } },
      ],
    },
    monsieur: { say: [['ame.mugi', 'D’accord. Et je lui mets une miette de brioche. Comme ça, on saura ce qu’il mange.', { mood: 'joie' }]], to: 'fin' },
    sec: { say: [['ame.mugi', 'Il s’appelle Le Sec. Comme moi, mais en bateau.', { mood: 'joie' }]], to: 'fin' },
    fin: { say: [['ame.mugi', 'Au ponton, y a du courant. Je te parie une bille qu’il va jusqu’au réservoir.', { mood: 'ruse' }]] },
  } },
  'ame.mugi.naufrage': { who: 'ame.mugi', start: 'a', nodes: {
    a: { say: [
      ['ame.mugi', 'Ça y est, ils pleurent tous. Regarde le pêcheur, il pleure et il remonte sa ligne en même temps. Il est fort.', { if: sonne }],
      ['ame.mugi', 'Lâche-le. Doucement ! Il flotte. Il flotte super bien !', { mood: 'joie' }],
      ['ame.mugi', 'Une bille qu’il passe le poteau ! Il l’a passé ! Une bille qu’il passe la barque !', { mood: 'joie' }],
      ['hero', 'Attention à la gouttière.'],
      ['ame.mugi', 'Quelle gouttière ?'],
      ['ame.mugi', 'C’est rien. Il penche. C’est pour tourner.', { mood: 'doute' }],
      ['ame.mugi', 'Il est passé dessous. Il va ressortir de l’autre côté.', { mood: 'doute' }],
      ['ame.mugi', 'Il ressort quand ?', { mood: 'peur', shot: 'close' }],
      ['ame.mugi', 'Il avait même pas commencé sa miette.', { mood: 'peine', if: { is: ['ame.larmes.bateau', 'monsieur'] } }],
      ['ame.mugi', 'Il s’appelait Le Sec.', { mood: 'peine', if: { is: ['ame.larmes.bateau', 'sec'] } }],
      ['hero', 'Mugi. Touche ta joue.'],
      ['ame.mugi', 'C’est ça ?', { mood: 'peine' }],
      ['hero', 'C’est ça.'],
      ['ame.mugi', 'Mais c’est nul.', { mood: 'peine' }],
    ],
    pick: [
      { text: '[Lui tendre le second mouchoir d’Otama]', to: 'mouchoir', if: { item: 'mouchoirs-otama' }, do: { bond: ['ame.mugi', 2] } },
      { text: 'Oui. C’est complètement nul.', to: 'nul', do: { bond: ['ame.mugi', 1] } },
      { text: 'On en refera un. En papier huilé.', to: 'huile', do: { bond: ['ame.mugi', 1] } },
    ] },
    mouchoir: { say: [
      ['ame.mugi', 'Il coûte combien ?'],
      ['hero', 'Rien. Il était pour quelqu’un qui pleurerait à ma place.'],
      ['ame.mugi', 'Tiens, je te le rends. Il est déjà pleuré, ça fait moitié prix.', { mood: 'joie' }],
    ], to: 'fin' },
    nul: { say: [['ame.mugi', 'Ça coule dans la bouche. Personne m’avait dit que ça coulait dans la bouche.', { mood: 'colère' }]], to: 'fin' },
    huile: { say: [
      ['ame.mugi', 'Avec un toit. Et on mettra plus personne dedans.', { mood: 'peine', if: { is: ['ame.larmes.bateau', 'monsieur'] } }],
      ['ame.mugi', 'Avec un toit. Et on l’appellera pas Le Sec. Ça lui a porté malheur.', { mood: 'peine', if: { is: ['ame.larmes.bateau', 'sec'] } }],
    ], to: 'fin' },
    fin: { say: [
      ['ame.mugi', 'Prends. C’est la troisième bille, la très belle. La regarde pas trop, sinon je la reprends.', { if: { flag: 'ame.larmes.billes' } }],
      ['ame.mugi', 'T’avais raison. On n’était pas si mal, au sec.', { if: { not: 'ame.larmes.billes' } }],
      ['ame.mugi', 'Mamie m’a brodé un lapin. Celui-là, je le vends pas, je le garde pour les vraies fois.', { if: { flag: 'ame.mouchoirs.lapin' } }],
      ['ame.mugi', 'Et eux, là, ils font ça tous les soirs, et ils savent même pas quel bateau c’était ?', { mood: 'peine', shot: 'close', if: sonne }],
      ['ame.mugi', 'Faut que quelqu’un leur dise d’arrêter.', { if: sonne }],
      ['ame.mugi', 'Et les grands, ils ont fait ça dix ans, et ils savaient même pas quel bateau c’était ?', { mood: 'peine', shot: 'close', if: muette }],
    ] },
  } },

  // 4. Les poissons au garde-à-vous
  'ame.nagi.poissons': { who: 'ame.nagi', start: 'a', nodes: {
    a: {
      say: [
        ['ame.nagi', 'Excellence, tes carpes désobéissent.', { mood: 'ruse', if: { rank: 3 } }],
        ['ame.nagi', 'Du pain de ce matin ! Du bon ! Et regarde-les, ils me tournent le dos !', { mood: 'colère' }],
        ['hero', 'Ils n’ont pas faim.'],
        ['ame.nagi', 'Un poisson, ça a toujours faim. C’est un tuyau avec des yeux.'],
        ['ame.nagi', 'Et au réservoir, c’est pire. Ils sont en rang. Je leur ai raconté toute ma semaine, y en a pas un qui s’est retourné.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'C’est le courant.', to: 'courant', do: { set: ['ame.poissons.avis', 'courant'] } },
        { text: 'Ils attendent peut-être quelqu’un.', to: 'attendent', do: { set: ['ame.poissons.avis', 'attendent'] } },
      ],
    },
    courant: { say: [['ame.nagi', 'Dans un réservoir ? C’est un seau qui a réussi. Y a pas de courant, dans un seau.', { mood: 'ruse' }]], to: 'fin' },
    attendent: { say: [['ame.nagi', 'Dis pas des choses comme ça au bord de l’eau.', { mood: 'peur' }]], to: 'fin' },
    fin: { say: [
      ['ame.nagi', 'Fais le tour, et dis-moi si je suis folle. Et si tu croises Le Vieux, tu siffles.'],
      ['hero', 'Le Vieux ?'],
      ['ame.nagi', 'Un poisson long comme ma barque, avec une moustache. Je l’ai vu trois fois. Presque.', { mood: 'joie' }],
    ], do: { start: 'ame.poissons' } },
  } },
  'ame.nagi.boussole': { who: 'ame.nagi', start: 'a', nodes: {
    a: {
      say: [
        ['ame.nagi', 'Mets-la dans mon seau. Maintenant, tourne le seau.'],
        ['hero', 'Elle se remet dans le même sens.'],
        ['ame.nagi', 'Alors ? C’est le courant ? Dans mon seau ?', { mood: 'ruse', if: { is: ['ame.poissons.avis', 'courant'] } }],
        ['ame.nagi', 'T’as dit qu’ils attendaient quelqu’un. Retire-le.', { mood: 'peur', if: { is: ['ame.poissons.avis', 'attendent'] } }],
        ['hero', 'Je le retire.', { if: { is: ['ame.poissons.avis', 'attendent'] } }],
        ['ame.nagi', 'Une boussole qui sent la vase. Je pourrais en vendre.', { mood: 'joie' }],
        ['hero', 'Elle montre le milieu. Il y a quoi, au milieu ?'],
        ['ame.nagi', 'De l’eau. Et en dessous, encore de l’eau.'],
        ['ame.nagi', 'Le vieux passeur coupait jamais par là. Même en retard, il faisait le tour. Il m’a appris à faire le tour. Il m’a pas appris pourquoi.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'On coupe par le milieu, alors ?', to: 'milieu', do: { set: 'ame.poissons.milieu' } },
        { text: 'Tu as peur ?', to: 'peur', do: { bond: ['ame.nagi', 1] } },
      ],
    },
    milieu: { say: [['ame.nagi', 'Toi, coupe. Moi, je fais le tour. C’est meilleur pour les bras.', { mood: 'doute' }]], to: 'fin' },
    peur: { say: [['ame.nagi', 'Moi ? J’ai peur de rien. Du silence et des guêpes, et c’est tout.', { mood: 'colère' }]], to: 'fin' },
    fin: { say: [
      ['ame.nagi', 'On fait la course jusqu’à l’échelle. Qui perd embrasse la carpe. Trois, deux…', { mood: 'ruse' }],
      ['hero', 'Tu es déjà partie.'],
    ] },
  } },
  'ame.nagi.vieux': { who: 'ame.nagi', start: 'a', nodes: {
    a: {
      say: [
        ['ame.nagi', 'Égalité.'],
        ['hero', 'J’ai eu le temps de m’asseoir.'],
        ['ame.nagi', 'T’as coupé par le milieu, ça compte pas.', { mood: 'ruse', if: { flag: 'ame.poissons.milieu' } }],
        ['ame.nagi', 'Bouge plus. Ma ligne est tendue. C’est lui ! C’est Le Vieux !', { mood: 'joie' }],
        ['hero', 'Elle est coincée sous l’échelle. Il faut plonger.'],
        ['ame.nagi', 'Vas-y, je garde la barque.'],
        ['hero', 'Elle est attachée.'],
        ['ame.nagi', 'Alors je garde le nœud.'],
        ['hero', 'Nagi. Tu sais nager ?', { shot: 'close' }],
        ['ame.nagi', 'Je suis passeuse. Je passe dessus. Si j’avais envie d’être dedans, j’aurais pas pris une barque.', { mood: 'doute' }],
        ['ame.nagi', 'Si tu le répètes, je te pousse à l’eau. Et je pourrai pas venir te chercher, alors réfléchis.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Je n’ai rien entendu.', to: 'secret', do: { set: ['ame.poissons.nage', 'secret'] } },
        { text: 'Je t’apprendrai. Ici, on a pied.', to: 'lecon', do: { set: ['ame.poissons.nage', 'lecon'] } },
      ],
    },
    secret: { say: [['ame.nagi', 'Bien. T’es la première tombe avec qui je m’entends.', { mood: 'joie' }]], to: 'fin' },
    lecon: { say: [['ame.nagi', 'On a pied ? Depuis tout ce temps, ici, on a pied ?', { mood: 'peur' }]], to: 'fin' },
    fin: { say: [['ame.nagi', 'Je tiens l’échelle, tu tires la ligne. Et s’il mord, vise la moustache !', { mood: 'joie' }]] },
  } },
  'ame.nagi.botte': { who: 'ame.nagi', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Ce sont des lacets.', { shot: 'close' }],
        ['ame.nagi', 'C’est une moustache.', { mood: 'colère' }],
        ['hero', 'C’est une botte, Nagi.'],
        ['ame.nagi', 'Deux ans que je raconte Le Vieux aux clients. Y en a un qui a commandé son portrait.', { mood: 'peine' }],
        ['hero', 'Pied gauche. Cousue main. Elle a dû servir deux fois.'],
        ['ame.nagi', 'Qui perd une botte neuve et vient pas la réclamer ?', { mood: 'doute', if: { not: 'ame.casiers.tape' } }],
        ['ame.nagi', '« Une botte neuve perdue. » C’était dans le carnet. C’est la sienne.', { mood: 'peur', if: { flag: 'ame.casiers.tape' } }],
        ['hero', 'La droite l’attend aux halles.', { if: { done: 'ame.casiers' } }],
        ['ame.nagi', 'Et les autres, là, ils ont même pas bougé. On leur sort une botte sous le nez, ils regardent toujours en bas.', { mood: 'peur' }],
        ['hero', 'Tu ne dis plus rien.'],
        ['ame.nagi', 'Je sais. C’est horrible. Dis un truc, toi.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: '[Poser la botte au bord, lacets noués]', to: 'bord', do: { set: ['ame.botte', 'bord'] } },
        { text: 'Il y a un goujon dedans.', to: 'goujon', do: { set: ['ame.botte', 'gardee'] } },
      ],
    },
    bord: { say: [
      ['ame.nagi', 'Tu la laisses là ? Pour qui ?'],
      ['hero', 'Pour la personne qui a froid au pied gauche.'],
      ['ame.nagi', 'Tourne-la vers le quai, au moins. Qu’elle ait pas l’air de vouloir y retourner.', { mood: 'peine' }],
    ], to: 'fin' },
    goujon: { say: [
      ['ame.nagi', 'Il habitait là ? On vient d’expulser un goujon ?', { mood: 'joie' }],
      ['hero', 'Je garde la botte. Trouve-lui autre chose.'],
      ['ame.nagi', 'J’ai une théière. Il va monter en gamme.', { mood: 'joie' }],
    ], to: 'fin' },
    fin: { say: [
      ['ame.nagi', 'Demain, tu m’apprends à nager. Au bord. Et tu te moques pas.', { mood: 'doute', if: { is: ['ame.poissons.nage', 'lecon'] } }],
      ['hero', 'Je me moquerai un peu.', { if: { is: ['ame.poissons.nage', 'lecon'] } }],
      ['ame.nagi', 'Demain, je m’entraîne à nager. Dans une bassine. Et toi, t’es au courant de rien.', { mood: 'doute', if: { is: ['ame.poissons.nage', 'secret'] } }],
      ['hero', 'De quoi ?', { if: { is: ['ame.poissons.nage', 'secret'] } }],
      ['ame.nagi', 'Et si on te demande, Le Vieux s’est échappé. Il était encore plus gros que ce que je disais.', { mood: 'ruse' }],
    ] },
  } },
  // Si le réservoir se vide en cours de route, la quête finit au ponton.
  'ame.nagi.asec': { who: 'ame.nagi', start: 'a', nodes: {
    a: { say: [
      ['ame.nagi', 'Assieds-toi pas là, c’est Gisèle. Là non plus, c’est son mari. Et là, je sais pas, elles ont toutes la même tête.', { mood: 'épuisé' }],
      ['hero', 'Tu as soixante carpes dans ta barque.'],
      ['ame.nagi', 'Je les ai remontées au seau, quand l’eau est partie. Elles sont plus en rang du tout. Y en a même une qui me regarde. J’ose plus manger devant.', { mood: 'joie' }],
      ['hero', 'Et Le Vieux ?'],
      ['ame.nagi', 'Au pied de l’échelle, dans la vase. Avec sa moustache.', { mood: 'peine' }],
      ['hero', 'Ce sont des lacets.', { shot: 'close' }],
      ['ame.nagi', 'Je vois bien que c’est des lacets ! Deux ans que je raconte une botte aux clients ! Y en a un qui a commandé son portrait !', { mood: 'colère' }],
      ['hero', 'La droite l’attend aux halles.', { if: { done: 'ame.casiers' } }],
      ['ame.nagi', 'Je l’ai posée sur le bord, tournée vers le quai. Si quelqu’un a froid au pied gauche.', { mood: 'peine' }],
    ], to: 'nage', do: { set: ['ame.botte', 'bord'] } },
    nage: {
      if: { not: 'ame.poissons.nage' }, else: 'fin',
      say: [
        ['hero', 'Tu as descendu l’échelle toute seule, pour les carpes ?'],
        ['ame.nagi', 'À pied sec, j’ai peur de rien.'],
        ['hero', 'Nagi. Tu sais nager ?', { shot: 'close' }],
        ['ame.nagi', 'Je suis passeuse. Je passe dessus. Si j’avais envie d’être dedans, j’aurais pas pris une barque.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Je n’ai rien entendu.', to: 'fin', do: { set: ['ame.poissons.nage', 'secret'] } },
        { text: 'Je t’apprendrai. Au bord, on a pied.', to: 'fin', do: { set: ['ame.poissons.nage', 'lecon'] } },
      ],
    },
    fin: { say: [
      ['ame.nagi', 'Demain, tu m’apprends. Les carpes regarderont ailleurs, je leur ai demandé.', { mood: 'doute', if: { is: ['ame.poissons.nage', 'lecon'] } }],
      ['ame.nagi', 'Demain, je m’entraîne dans une bassine. T’es au courant de rien, et Gisèle non plus.', { mood: 'doute', if: { is: ['ame.poissons.nage', 'secret'] } }],
      ['ame.nagi', 'Bon. Je les relâche où, moi ? Gisèle veut une chambre avec vue.', { mood: 'ruse' }],
    ] },
  } },
}

export const quests = {
  'ame.casiers': {
    kind: 'side', rank: 'D', title: 'Quarante et un casiers', hook: 'Un géant n’ose pas ouvrir une porte.',
    if: ici, from: { who: 'ame.daigen', talk: 'ame.daigen.casiers' },
    steps: [
      {
        kind: 'find', goal: 'Fais le tour de la halle et des casiers.',
        spots: [
          { at: L.casiers, name: 'Quarante et une portes', note: 'Ni nom ni numéro. Sur chaque porte, un petit carré de peinture plus claire, là où il y avait une étiquette.' },
          { at: L.cantine, name: 'Étagère du bas', note: 'Quarante et un bols retournés, très propres. Dans la poussière du bord, la trace d’une main immense qui vient vérifier.' },
          { at: L.panneau, name: 'Vieux tableau des équipes', note: 'Équipe du matin, équipe du soir. Entre les deux, une ligne grattée si fort que le bois est creux.' },
          { at: { ...L.halles, name: 'Table de Daigen' }, name: 'Cadenas sur un coussin', note: 'Il est tombé tout seul, un hiver. Daigen lui a cousu un coussin. Au dos, un poinçon : une clochette et un B.' },
        ],
      },
      { kind: 'talk', who: 'ame.bunta', talk: 'ame.bunta.cadenas', goal: 'Montre le cadenas à Bunta, à la forge.' },
      { kind: 'talk', who: 'ame.nagi', talk: 'ame.nagi.carnet', goal: 'Demande à Nagi les papiers de l’ancien passeur.' },
      { kind: 'trial', game: 'code', at: L.casiers, goal: 'Ouvre les cadenas.' },
      { kind: 'talk', who: 'ame.daigen', talk: 'ame.daigen.ouverts', at: L.casiers, goal: 'Ouvre les portes avec Daigen.' },
      {
        kind: 'find', goal: 'Regarde ce que gardaient les casiers.',
        spots: [
          { at: L.casiers, name: 'Jeu de cartes', note: 'Il manque un as. Dans le casier d’à côté, il y a une veste, et dans la manche de la veste, un as.' },
          { at: { ...L.halles, name: 'Première table' }, name: 'Boîte à déjeuner', note: 'Fermée depuis dix ans. Daigen propose de ne pas l’ouvrir. C’est la meilleure idée de la journée.' },
          { at: { ...L.cantine, name: 'Deuxième table' }, name: 'Gilet à carreaux', note: 'Une liste dans la poche : « Riz. Clous. Fleurs, un gros bouquet. » Seuls les clous sont barrés.' },
          { at: { ...L.panneau, name: 'Troisième table' }, name: 'Casquette d’apprenti', note: 'Du journal plié dans le fond pour qu’elle tienne. Quelqu’un comptait bien finir par la remplir.' },
        ],
      },
      { kind: 'talk', who: 'ame.daigen', talk: 'ame.daigen.mot', at: L.casiers, goal: 'Rejoins Daigen devant le dernier casier.' },
      {
        kind: 'walk', who: 'ame.daigen', at: L.casiers, to: { ...L.chaudiere, name: 'Bains de la chaudière', r: 5 }, goal: 'Accompagne Daigen aux bains.',
        lines: [
          ['ame.daigen', 'Il faut apporter du savon, quand on s’excuse ?', { mood: 'doute' }],
          ['hero', 'Ça ne peut pas nuire.'],
          ['ame.daigen', 'J’y vais le jeudi, aux bains. À huit heures et quart.'],
          ['hero', 'Pourquoi huit heures et quart ?'],
          ['ame.daigen', 'C’est l’heure. Il n’y a jamais personne, d’ailleurs.', { mood: 'doute' }],
          ['ame.daigen', 'Je me mets dans le coin, tout serré, pour laisser de la place.'],
          ['hero', 'De la place pour combien de monde ?'],
          ['ame.daigen', 'Ne me fais pas compter. Je viens juste de tomber juste.', { mood: 'peine' }],
        ],
      },
      { kind: 'talk', who: 'ame.daigen', talk: 'ame.daigen.bain', at: L.chaudiere, goal: 'Reste avec Daigen pendant qu’il paie sa dette.' },
    ],
    reward: [{ xp: 90 }, { money: 30 }],
  },
  'ame.mouchoirs': {
    kind: 'side', rank: 'D', title: 'La guerre des mouchoirs', hook: 'Otama a un concurrent, et un tarif pour les espions.',
    if: ici, from: { who: 'ame.otama', talk: 'ame.otama.guerre' },
    steps: [
      {
        kind: 'find', goal: 'Lis les pancartes du concurrent.',
        spots: [
          { at: L.panneau, name: 'Première pancarte', note: 'Elle est clouée à la hauteur de ton genou. Le concurrent est modeste, ou il n’avait pas d’échelle.' },
          { at: L.fontaine, name: 'Deuxième pancarte', note: '« Déja pleurés, déja séchés. » Quelqu’un a rajouté les deux accents à l’encre rouge, et une note : six sur dix.' },
          { at: L.grue, name: 'Troisième pancarte', note: '« Un ryô. Ou trois billes. Ou une seule si elle est très belle. » On sent une vraie politique de prix.' },
        ],
      },
      { kind: 'talk', who: 'ame.tetsu', talk: 'ame.tetsu.panier', goal: 'Demande à Tetsu s’il a contrôlé le vendeur.' },
      { kind: 'trial', game: 'filature', at: L.halles, goal: 'Suis le vendeur au panier jusqu’à sa réserve.', with: { suspect: 'ame.panier', twist: 'pluie' } },
      { kind: 'talk', who: 'ame.mugi', talk: 'ame.mugi.recyclage', at: L.chaudiere, goal: 'Parle au panier, près de la chaudière.' },
      {
        kind: 'walk', who: 'ame.mugi', at: L.chaudiere, to: { ...L.mouchoirs, r: 5 }, goal: 'Retourne à l’étal d’Otama avec Mugi.',
        lines: [
          ['ame.mugi', 'Je parie deux billes qu’elle crie.'],
          ['hero', 'Elle ne crie pas. Elle facture.'],
          ['ame.mugi', 'Je parie deux billes qu’elle facture.', { mood: 'ruse' }],
          ['hero', 'Tu ne perds jamais, toi.'],
          ['ame.mugi', 'Une fois, elle s’est endormie sur sa chaise, et ses doigts ont continué. J’ai mis ma main dessous. Ils brodaient ma main.', { mood: 'doute' }],
          ['hero', 'Toujours les mêmes lettres ?'],
          ['ame.mugi', 'Toujours. J’avais demandé un lapin. Elle a commencé un lapin, et à la fin c’était un J.', { mood: 'peine' }],
          ['ame.mugi', 'Si je te donne une bille, tu portes le panier ?'],
          ['hero', 'Elle est très belle ?', { mood: 'ruse' }],
        ],
      },
      { kind: 'talk', who: 'ame.otama', talk: 'ame.otama.initiales', goal: 'Fais ton rapport à Otama.' },
    ],
    reward: [{ xp: 90 }, { money: 20 }],
  },
  'ame.larmes': {
    kind: 'side', rank: 'D', title: 'Le concours de larmes', hook: 'Une élève de six ans cherche des cours de chagrin.',
    if: ici, from: { who: 'ame.mugi', talk: 'ame.mugi.larmes' },
    steps: [
      { kind: 'talk', who: 'ame.hibari', talk: 'ame.hibari.larmes', goal: 'Demande à Hibari comment on apprend à pleurer.' },
      {
        kind: 'find', goal: 'Rassemble de quoi pleurer.',
        spots: [
          { at: L.cantine, name: 'Oignon de concours', note: 'La cuisinière te le tend au bout d’une louche, en tournant la tête. « Celui-là a eu un percepteur. »' },
          { at: L.ecritoire, name: 'Histoire triste, une page', note: '« Il l’attendit vingt ans au mauvais quai. » Dans la marge, l’écriture de Sanae : « Pourquoi n’a-t-il pas demandé ? »' },
          { at: L.panneau, name: 'Le meuble', note: 'Un banc à pieds de fonte, en plein passage. Le coin brille, poli par dix ans d’orteils.' },
        ],
      },
      { kind: 'talk', who: 'ame.mugi', talk: 'ame.mugi.essai', goal: 'Fais les exercices avec Mugi.' },
      { kind: 'trial', game: 'tournoi', at: L.grue, goal: 'Bats Mugi aux stands de la grue.', with: { rival: 'ame.mugi', stands: ['anneaux', 'tambour', 'lanternes'] } },
      { kind: 'talk', who: 'ame.mugi', talk: 'ame.mugi.colere', at: L.grue, goal: 'Demande à Mugi si ça vient.' },
      {
        kind: 'walk', who: 'ame.mugi', at: L.grue, to: { ...L.barques, r: 5 }, goal: 'Va mettre le bateau à l’eau avec Mugi.',
        lines: [
          ['ame.mugi', 'Toi, quand t’avais six ans, t’avais un bateau ?'],
          ['hero', 'Peut-être. De mes six ans, il me reste surtout un bruit de pluie sur du papier.'],
          ['ame.mugi', 'C’est pas un souvenir, ça. C’est la météo.'],
          ['hero', 'C’est tout ce que j’ai.'],
          ['ame.mugi', 'Mais moi, j’ai six ans. Alors après, je me souviendrai pas de toi ?', { mood: 'peur' }],
          ['hero', 'Moi, je me souviendrai. Tu as croqué dans un oignon.'],
          ['ame.mugi', 'C’est vrai que c’était bien.', { mood: 'joie' }],
          ['ame.mugi', 'Kôsei dit qu’un bateau en papier, faut l’huiler, sinon ça boit. J’ai pas le temps, moi, d’huiler.', { mood: 'ruse' }],
        ],
      },
      { kind: 'wait', hour: 1, at: L.barques, if: sonne, goal: 'Attends la tombée du jour au ponton.' },
      { kind: 'talk', who: 'ame.mugi', talk: 'ame.mugi.naufrage', at: L.large, goal: 'Lance le bateau avec Mugi.' },
    ],
    reward: [{ xp: 90 }, { money: 20 }],
  },
  'ame.poissons': {
    kind: 'side', rank: 'D', title: 'Les poissons au garde-à-vous', hook: 'Nagi soupçonne les carpes de comploter.',
    if: { all: [ici, { not: { done: 'ame.vanne' } }] }, from: { who: 'ame.nagi', talk: 'ame.nagi.poissons' },
    steps: [
      {
        kind: 'find', if: plein, goal: 'Observe les poissons depuis trois bords du réservoir.',
        spots: [
          { at: L.parapet, name: 'Vue du parapet', note: 'Soixante carpes en rang, le nez vers le milieu. Tu tousses. Aucune ne se retourne.' },
          { at: L.margelle, name: 'Vue de la margelle', note: 'D’ici aussi, elles visent le milieu. Ce n’est donc ni le nord, ni le soleil, ni ta tête.' },
          { at: L.echelle, name: 'Vue de l’échelle', note: 'Sur un barreau, une grenouille regarde le même endroit que les carpes. Elle aussi fait une drôle de tête.' },
        ],
      },
      { kind: 'trial', game: 'fishing', if: plein, at: L.margelle, goal: 'Attrape une carpe sans la vexer.' },
      { kind: 'talk', who: 'ame.nagi', talk: 'ame.nagi.boussole', if: plein, at: L.margelle, goal: 'Apporte la carpe à Nagi.' },
      { kind: 'trial', game: 'race', if: plein, at: L.margelle, goal: 'Rejoins l’échelle avant la barque de Nagi.' },
      { kind: 'talk', who: 'ame.nagi', talk: 'ame.nagi.vieux', if: plein, at: L.echelle, goal: 'Attends Nagi au pied de l’échelle.' },
      {
        kind: 'find', if: plein, goal: 'Tire sur la ligne.',
        spots: [{ at: { ...L.echelle, name: 'Ligne tendue' }, name: 'Ligne tendue', note: 'C’est lourd, et ça ne se débat pas. Nagi hurle des conseils. Deux longues moustaches noires crèvent la surface.' }],
      },
      { kind: 'talk', who: 'ame.nagi', talk: 'ame.nagi.botte', if: plein, at: L.echelle, goal: 'Montre ta prise à Nagi.' },
      { kind: 'talk', who: 'ame.nagi', talk: 'ame.nagi.asec', if: { all: [vide, { not: 'ame.botte' }] }, at: L.barques, goal: 'Le réservoir est vide. Demande à Nagi où sont passées les carpes.' },
    ],
    reward: [{ xp: 80 }, { money: 25 }],
  },
}
