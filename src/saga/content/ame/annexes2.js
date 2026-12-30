// Annexes 5 à 8 : un air troué, une boîte sans adresses, des bottes gauches, une lanterne qui fatigue.
import { L } from './lieux.js'
import { porter, rompre } from './oubli.js'

const arrive = { all: [{ done: 'ame.arrivee' }, { not: porter }] } // rien ne s'ouvre après la fin « porter »
const retrouve = { any: [{ is: ['ame.choix', 'dire'] }, { is: ['coeur.parents', 'dits'] }, rompre] }
const est = (fait, valeur) => ({ is: [fait, valeur] })

// Bunta avait tout entendu. La même fin sert aux deux bals.
const rappel = { say: [
  ['ame.bunta', 'Au fait. La première fois, tu m’as demandé si je jouais si mal que ça. J’avais très bien entendu.', { mood: 'ruse', if: est('ame.bal.mot', 'mal') }],
  ['hero', 'Et le carnaval ?', { if: est('ame.bal.mot', 'mal') }],
  ['ame.bunta', 'Au fait. La première fois, tu n’avais pas le temps, tu avais du courrier. J’avais très bien entendu.', { mood: 'ruse', if: est('ame.bal.mot', 'temps') }],
  ['hero', 'Vous avez répondu à côté.', { if: est('ame.bal.mot', 'temps') }],
  ['ame.bunta', 'Je suis sourd, pas malpoli !', { mood: 'joie' }],
] }

export const talks = {
  // 5. Le trou dans la chanson
  'ame.bunta.bal': { who: 'ame.bunta', start: 'a', nodes: {
    a: {
      say: [
        ['ame.bunta', 'Tiens ça ! Des deux mains ! Si tu lâches, on recommence à hier !', { mood: 'joie' }],
        ['hero', 'C’est quoi ?'],
        ['ame.bunta', 'Au bois ? Non, au kiosque ! Je joue de la trompe au bal du soir, avec trois retraités !'],
        ['ame.bunta', 'On a un trou dans l’air. Quatre mesures vides, toujours les mêmes, depuis dix ans ! Les danseurs restent le pied levé. On a eu deux entorses et un mariage.'],
        ['hero', 'Je peux lâcher ?'],
        ['ame.bunta', 'Fâchés ? Pas encore. Mais hier, la flûte m’a pris à part. Elle dit que l’air est bien plus beau les soirs où je ne viens pas.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous jouez si mal que ça ?', to: 'mal', do: [{ set: ['ame.bal.mot', 'mal'] }, { start: 'ame.bal' }] },
        { text: 'Je n’ai pas le temps, j’ai du courrier.', to: 'temps', do: [{ set: ['ame.bal.mot', 'temps'] }, { start: 'ame.bal' }] },
      ],
    },
    mal: { say: [['ame.bunta', 'Au carnaval ? Non, toute l’année !']], to: 'fin' },
    temps: { say: [['ame.bunta', 'Dans le temps, oui ! Dans le temps, il était entier, cet air !']], to: 'fin' },
    fin: { say: [
      ['ame.bunta', 'Prends ma trompe, joue à ma place, et reviens me dire ce qu’ils ont de mieux sans moi. Moi, je reste ici. J’ai de quoi taper.', { mood: 'doute' }],
      ['ame.bunta', 'Tu peux lâcher. C’était fini depuis le mariage.', { mood: 'joie' }],
    ] },
  } },
  'ame.hisa.kiosque': { who: 'hisa', start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'Doucement, ma belle. Voilà. Dis-moi tout.'],
        ['hero', 'C’est à moi que tu…'],
        ['hisa', 'À la gouttière. Toi, ne bouge plus, tu fais grincer la planche.'],
        ['hero', 'On a joué l’air. Il y a un trou.'],
        ['hisa', 'Il y a un trou si on écoute avec les oreilles. Donne ta main. Là, sur la tôle.', { mood: 'ruse' }],
        ['hero', 'Ça cogne.'],
        ['hisa', 'Quatre mesures. Puis ça s’arrête, poliment, et ça attend le refrain suivant.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'C’est une fuite.', to: 'fuite', do: { set: ['ame.bal.tole', 'fuite'] } },
        { text: 'C’est quelqu’un.', to: 'quelquun', do: [{ set: ['ame.bal.tole', 'quelquun'] }, { bond: ['hisa', 1] }] },
      ],
    },
    fuite: { say: [['hisa', 'Une fuite qui compte jusqu’à seize. N’écoute pas, Anatole. Les gens disent ça sans savoir.', { mood: 'colère' }]], to: 'fin' },
    quelquun: { say: [
      ['hisa', 'Oui. Et il n’a pas raté un seul temps. Toi, tu en as raté deux.', { mood: 'joie' }],
      ['hisa', 'Avec beaucoup de cœur. J’aurais dû commencer par le cœur.', { mood: 'doute' }],
    ], to: 'fin' },
    fin: { say: [['hisa', 'Ça monte par ce tuyau-là. On le suit jusqu’au bout, et tu poses tes pieds comme si tu les empruntais.']] },
  } },
  'ame.bunta.marteau': { who: 'ame.bunta', start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'Tiens. Ta fuite porte un tablier.', { mood: 'ruse', if: est('ame.bal.tole', 'fuite') }],
        ['hisa', 'Ton quelqu’un. Regarde son talon.', { if: est('ame.bal.tole', 'quelquun') }],
        ['ame.bunta', 'Te voilà ! Alors, qu’est-ce qu’ils ont de mieux, sans moi ? Vas-y, je peux tout entendre !', { mood: 'peur' }],
        ['hero', 'Votre marteau.'],
        ['ame.bunta', 'En bateau ? Avec ce vent ?', { mood: 'doute' }],
        ['hero', 'Le tambour, c’est vous !'],
        ['ame.bunta', 'Le beau jour, c’est août ? Il pleut aussi, en août !'],
        ['hisa', 'On y sera encore, en août.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: '[Frapper les quatre mesures sur l’enclume]', to: 'frappe', do: { set: ['ame.bal', 'dire'] } },
        { text: '[Lui rendre sa trompe sans rien dire]', to: 'taire', do: { set: ['ame.bal', 'taire'] } },
      ],
    },
    frappe: { say: [
      ['ame.bunta', 'Refais voir.', { mood: 'doute' }],
      ['ame.bunta', 'Ça, c’est mon bras. Il fait ça tout seul, le soir, quand le plancher me chatouille les bottes. Je croyais que c’était l’arthrose.'],
      ['hero', 'C’est l’orchestre. Il passe par le tuyau.'],
      ['ame.bunta', 'Alors je joue mieux quand je ne viens pas. Elle avait raison, cette vieille flûte !', { mood: 'joie' }],
      ['ame.bunta', 'La chaise du fond, au kiosque. Je dis à tout le monde qu’elle est bancale. Elle n’est pas bancale.', { mood: 'peine', shot: 'close' }],
    ] },
    taire: { say: [
      ['ame.bunta', 'Ah. Bon. À ce point-là.', { mood: 'peine', shot: 'close' }],
      ['hero', 'Non ! C’est très bon !'],
      ['ame.bunta', 'Du jambon ? Non merci. Je n’ai pas faim.', { mood: 'peine' }],
      ['hisa', 'Tu ne lui dis pas ?', { mood: 'doute' }],
      ['hero', 'S’il le sait, il va compter. S’il compte, il va rater.'],
      ['hisa', 'Et aux trois autres, tu leur dis quoi ?'],
      ['hero', 'Que le kiosque prend l’eau. Et qu’il fait sec devant la forge.'],
    ] },
  } },
  'ame.bunta.kiosque': { who: 'ame.bunta', start: 'a', nodes: {
    a: {
      say: [
        ['ame.bunta', 'J’ai apporté l’enclume ! Tout seul ! Avec Daigen ! C’est surtout Daigen !', { mood: 'joie' }],
        ['hero', 'Et les quatre mesures ?'],
        ['ame.bunta', 'Ratées ! Je savais que c’était à moi, alors j’ai compté. J’ai tapé sur mon pouce et sur un danseur.'],
        ['hisa', 'C’était très… vaste.', { mood: 'ruse' }],
        ['ame.bunta', 'Au troisième refrain, la flûte a fait un canard. J’ai ri, et mon bras est parti sans moi.'],
        ['ame.bunta', 'Ils ont tous reposé le pied en même temps. Les lampes ont sauté. Il y a une dame qui s’est mise à demander pardon, elle ne savait pas à qui.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Qui s’asseyait là, avant ?', to: 'qui', do: { set: ['ame.bal.chaise', 'demandee'] } },
        { text: '[S’asseoir sur la chaise du fond]', to: 'chaise', do: { set: ['ame.bal.chaise', 'prise'] } },
      ],
    },
    qui: { say: [
      ['ame.bunta', 'Quelqu’un qui mordillait ses baguettes. J’en ai trouvé une dans la housse. Elle me pique la cuisse depuis ce matin, et je la laisse faire.', { mood: 'peine', if: { not: { done: 'ame.trois-sacs' } } }],
      ['ame.bunta', 'Senkichi. Daigen a lu le nom à la halle, et mon pied est parti. Il tapait si fort que même moi, je l’entendais.', { mood: 'peine', if: { done: 'ame.trois-sacs' } }],
    ], to: 'rappel' },
    chaise: { say: [
      ['ame.bunta', 'Pas là, elle est ban…', { mood: 'peur' }],
      ['ame.bunta', 'Non. Reste. Garde-la-moi jusqu’au prochain refrain.', { mood: 'joie' }],
    ], to: 'rappel' },
    rappel,
  } },
  'ame.bunta.devant': { who: 'ame.bunta', start: 'a', nodes: {
    a: {
      say: [
        ['ame.bunta', 'Ils jouent devant chez moi ! Il paraît que le kiosque prend l’eau ! Un kiosque en tôle ! Que j’ai soudé !', { mood: 'colère' }],
        ['hero', 'Ça vous gêne ?'],
        ['ame.bunta', 'La neige ? En cette saison ?'],
        ['hisa', 'Il n’a pas raté une mesure. Et il ronchonne dans le ton.', { mood: 'joie' }],
        ['ame.bunta', 'La flûte est venue me serrer la main. « Surtout, ne changez rien. » Je n’ai rien fait ! J’ai redressé une gouttière !', { mood: 'doute' }],
        ['hero', 'Elle est finie ?'],
        ['ame.bunta', 'Depuis une heure. C’est bête. Mon bras ne veut pas rentrer.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Prendre l’autre bout de la gouttière]', to: 'tenir', do: { set: ['ame.bal.chaise', 'gouttiere'] } },
        { text: 'Ils reviennent demain.', to: 'demain', do: { set: ['ame.bal.chaise', 'demain'] } },
      ],
    },
    tenir: { say: [['ame.bunta', 'Des deux mains. Voilà. On va la refaire, tiens. Elle était un peu trop droite.']], to: 'rappel' },
    demain: { say: [
      ['ame.bunta', 'Un bain ? Je sens si fort que ça ?', { mood: 'doute' }],
      ['ame.bunta', 'Je laisserai la porte ouverte, alors. Pour l’odeur.', { mood: 'ruse' }],
    ], to: 'rappel' },
    rappel,
  } },

  // 6. Les lettres à personne
  'ame.sanae.lettres': { who: 'ame.sanae', start: [{ if: retrouve, to: 'dit' }, 'a'], nodes: {
    a: { say: [
      ['ame.sanae', 'Vous avez de la boue sur un seul genou. Vous ramassez ce qui tombe. Approchez.', { if: { not: { done: 'ame.chambre' } } }],
      ['ame.sanae', 'Il y a de la boue dans mon escalier, une marche sur deux, toujours du même genou. Vous ramassez ce qui tombe. Approchez.', { mood: 'ruse', if: { done: 'ame.chambre' } }],
      ['ame.sanae', 'Ce parapluie, dans votre dos, sort de chez mon mari. Il ne vend jamais ceux-là. Les autres non plus, remarquez.', { mood: 'ruse', if: { all: [{ item: 'parapluie-dix' }, { not: { done: 'ame.chambre' } }] } }],
      ['ame.sanae', 'J’ai deux cents lettres à faire porter. Deux cent quatorze. Pardon, j’arrondissais.', { mood: 'doute' }],
    ], to: 'boite' },
    dit: { say: [
      ['ame.sanae', 'Assieds-toi. Pas là, tu gouttes sur un testament.', { mood: 'joie' }],
      ['ame.sanae', 'J’ai deux cent quatorze lettres à faire porter. Je ne sais pas si on a le droit de donner du travail à quelqu’un qu’on vient de retrouver.', { mood: 'doute' }],
      ['hero', 'C’est payé ?'],
      ['ame.sanae', 'Ça, c’est ton père.', { mood: 'joie' }],
    ], to: 'boite' },
    boite: {
      say: [
        ['hero', 'Il n’y a aucune adresse.'],
        ['ame.sanae', 'Les gens s’assoient, ils dictent, ils paient. Je demande : et c’est pour qui ? Là, ils regardent leurs mains.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Et elles restent ici.'],
        ['ame.sanae', 'Classées. Enfin, dans une boîte. Ne soulevez pas le couvercle, il tient les autres.', { mood: 'doute', if: { not: retrouve } }],
        ['ame.sanae', 'Classées. Enfin, dans une boîte. Ne soulève pas le couvercle, il tient les autres.', { mood: 'doute', if: retrouve }],
      ],
      pick: [
        { text: 'Sans adresse, ça s’appelle du papier.', to: 'papier', do: [{ set: ['ame.lettres.mot', 'papier'] }, { start: 'ame.lettres' }] },
        { text: 'On les donne à ceux à qui elles vont.', to: 'manteau', do: [{ set: ['ame.lettres.mot', 'manteau'] }, { start: 'ame.lettres' }] },
      ],
    },
    papier: { say: [['ame.sanae', 'Et un manteau sans nom, on le jette ? On cherche qui a froid, c’est tout.', { mood: 'colère' }]], to: 'fin' },
    manteau: { say: [['ame.sanae', '« À ceux à qui. » C’est lourd, c’est laid, et je cherche cette phrase depuis dix ans.', { mood: 'joie' }]], to: 'fin' },
    fin: { say: [['ame.sanae', 'Il faut d’abord les trier. J’ai un système. Il a tenu jusqu’à la dix-neuvième.', { mood: 'épuisé' }]] },
  } },
  'ame.sanae.tri': { who: 'ame.sanae', start: 'a', nodes: {
    a: {
      say: [
        ['ame.sanae', 'Deux, pour commencer. Je lis une phrase, on cherche quelqu’un. Et je ne dis jamais qui a dicté.'],
        ['ame.sanae', '« Je laisse encore la lampe. L’huile a augmenté. Rentre. »'],
        ['hero', 'C’est court.'],
        ['ame.sanae', 'Il y avait deux pages. On m’a tout fait barrer, sauf ça.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Tetsu. Il marche seul toute la nuit.', to: 'deux', do: { set: ['ame.lettres.lampe', 'tetsu'] } },
        { text: 'Yae. La nuit, elle est la seule debout.', to: 'deux', do: { set: ['ame.lettres.lampe', 'yae'] } },
      ],
    },
    deux: {
      say: [
        ['ame.sanae', 'Tetsu. Il faudra d’abord vaincre un article.', { mood: 'ruse', if: est('ame.lettres.lampe', 'tetsu') }],
        ['ame.sanae', 'Yae. Il faudra la réveiller sans qu’elle s’en aperçoive.', { mood: 'ruse', if: est('ame.lettres.lampe', 'yae') }],
        ['ame.sanae', 'La deuxième. « Ton bateau est encore dans mon évier. Je fais la vaisselle autour. »'],
        ['hero', 'Depuis combien de temps ?'],
        ['ame.sanae', 'Je n’ai pas osé. J’ai regardé les mains. Elles étaient d’une propreté terrible.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Mugi. Elle a toujours un bateau en papier.', to: 'trois', do: { set: ['ame.lettres.bateau', 'mugi'] } },
        { text: 'Nagi. Les bateaux, c’est son métier.', to: 'trois', do: { set: ['ame.lettres.bateau', 'nagi'] } },
      ],
    },
    trois: { say: [
      ['hero', 'Et celle-là ?'],
      ['ame.sanae', 'Laquelle ?', { mood: 'peur' }],
      ['hero', 'La troisième. Là, sous le coude.'],
      ['ame.sanae', 'Elle a dû se glisser. Le papier est très mince, en ce moment.', { mood: 'doute', shot: 'close' }],
      ['ame.sanae', 'Puisqu’elle est là, qu’elle parte avec les autres. J’ai une virgule à finir.'],
    ] },
  } },
  'ame.tetsu.lampe': { who: 'ame.tetsu', start: 'a', nodes: {
    a: { say: [
      ['ame.tetsu', 'Article 14. Un garde en service ne reçoit pas de courrier personnel.'],
      ['hero', 'Elle n’est pas à vous.'],
      ['ame.tetsu', 'Alors l’article ne s’applique pas. Donnez.', { mood: 'ruse' }],
      ['ame.tetsu', 'Votre signature est encadrée, au registre. Le cadre fait trois lignes de trop. J’ai déclaré un débordement.', { mood: 'joie', if: est('ame.ronde.registre', 'nom') }],
      ['ame.tetsu', 'Au registre, quelqu’un a ajouté une flamme à votre petite lanterne. L’enquête conclut que c’est moi.', { mood: 'doute', if: est('ame.ronde.registre', 'lanterne') }],
      ['ame.tetsu', '« Je laisse encore la lampe. » La fenêtre au-dessus de la cantine. Je la note chaque nuit : lumière tardive, rien à signaler.', { mood: 'doute' }],
      ['hero', 'Quelqu’un attend.'],
      ['ame.tetsu', 'Le rideau bouge quand je passe. Je croyais qu’on me surveillait. J’ai changé de trottoir.', { mood: 'peine', shot: 'close' }],
      ['hero', 'Et ce soir ?'],
      ['ame.tetsu', 'Je reprends l’ancien trottoir. Avec un salut, deux doigts, trois secondes. Qu’on voie tout de suite que ce n’est que moi.'],
    ] },
  } },
  'ame.yae.lampe': { who: 'ame.yae', start: 'a', nodes: {
    a: { say: [
      ['ame.yae', 'Pose ça sur la pile. Je le lirai en dormant.', { mood: 'épuisé' }],
      ['hero', 'Quelle pile ?'],
      ['ame.yae', 'Celle qui va tomber.'],
      ['hero', 'J’ai une lettre. Elle n’est pas vraiment pour vous.'],
      ['ame.yae', '« Je laisse encore la lampe. » Oh. C’était donc ça.', { mood: 'doute' }],
      ['ame.yae', 'De là-haut, la ville s’éteint fenêtre par fenêtre. Il en reste toujours une. Je me disais : quelqu’un lit. Quel pavé, quand même.', { mood: 'peine', shot: 'close' }],
      ['hero', 'Vous la regardez depuis longtemps ?'],
      ['ame.yae', 'Au grenier, tu as dit « plus ma taille ». Je ne l’ai répété à personne. Sauf au chat.', { mood: 'peine', if: est('ame.heron.don', 'plus') }],
      ['ame.yae', 'Assez pour savoir qui veille. Et mon colis patient, il patiente bien ?', { mood: 'doute', if: est('ame.heron.don', 'colis') }],
      ['ame.yae', 'Assez pour savoir qui veille. Tu as toujours les bottes jaunes ? Ne réponds pas, je dors mieux sans savoir.', { mood: 'doute', if: est('ame.heron.don', 'taille') }],
      ['ame.yae', 'Je lui dis bonne nuit. Ce soir, j’allume en face, deux fois. Ça voudra dire bonsoir, ou que j’ai marché sur le chat.', { mood: 'joie' }],
    ] },
  } },
  'ame.mugi.bateau': { who: 'ame.mugi', start: 'a', nodes: {
    a: { say: [
      ['ame.mugi', 'C’est pour moi ? J’ai jamais eu de lettre ! Lis. Non, attends, je m’assois. Lis.', { mood: 'joie' }],
      ['hero', '« Ton bateau est encore dans mon évier. Je fais la vaisselle autour. »'],
      ['ame.mugi', 'Mon bateau, il est dans ma poche. C’est quel évier ? Il est grand ? Pourquoi on l’enlève pas ?', { mood: 'doute' }],
      ['hero', 'Pour que quelqu’un puisse venir le chercher.'],
      ['ame.mugi', 'Et tu paries qu’il vient ?'],
      ['hero', 'Je ne parie pas là-dessus.'],
      ['ame.mugi', 'Moi non plus.', { mood: 'peine', shot: 'close' }],
      ['ame.mugi', 'Bon. J’en plie un deuxième et je le mets à côté. Mais la vaisselle, c’est fini. Là, ça devient un port.', { mood: 'joie' }],
    ] },
  } },
  'ame.nagi.bateau': { who: 'ame.nagi', start: 'a', nodes: {
    a: { say: [
      ['ame.nagi', 'Un ryô la traversée. Deux si tu commentes.', { mood: 'ruse' }],
      ['hero', 'J’ai une lettre.'],
      ['ame.nagi', '« Ton bateau est encore dans mon évier. » Tu te moques du mien ? Il est petit, mais il a deux rames et un sale caractère.', { mood: 'colère' }],
      ['hero', 'Lis la suite.'],
      ['hero', 'Nagi ? Tu ne parles plus.'],
      ['ame.nagi', 'Je compte. Je livre du poisson dans soixante cuisines. Il y en a une où l’évier est toujours couvert d’un torchon. Je croyais que c’était sale dessous.', { mood: 'peine', shot: 'close' }],
      ['ame.nagi', 'Demain, je lui apporte un poisson énorme. Il faudra bien vider l’évier.', { mood: 'ruse' }],
      ['hero', 'Ou trouver une bassine.'],
      ['ame.nagi', 'Évidemment, une bassine. Tu me prends pour qui ? J’apporte la bassine.', { mood: 'joie' }],
    ] },
  } },
  'ame.sanae.chertoi': { who: 'ame.sanae', start: [{ if: retrouve, to: 'dit' }, 'a'], nodes: {
    a: {
      say: [
        ['ame.sanae', 'Posons-la ici. L’eau fait du bruit, on s’entend mal. C’est un bon endroit.', { mood: 'doute' }],
        ['hero', '« Cher toi, il pleut. »'],
        ['ame.sanae', 'Il y a une faute.', { mood: 'peur' }],
        ['hero', 'Où ça ?'],
        ['ame.sanae', 'Je ne l’ai pas trouvée. Je la relis depuis quatre ans.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Après, il n’y a plus d’encre.'],
        ['ame.sanae', 'J’étais venue faire les comptes. Je m’en suis aperçue en bas de la page. C’est la seule chose que j’aie écrite sans une rature.'],
        ['ame.sanae', 'Du papier sans adresse. On m’a déjà fait la remarque.', { mood: 'ruse', if: est('ame.lettres.mot', 'papier') }],
        ['ame.sanae', '« À ceux à qui elles vont. » J’ai essayé celle-là sur toute la rue. Elle est trop petite pour tout le monde.', { mood: 'doute', if: est('ame.lettres.mot', 'manteau') }],
      ],
      pick: [
        { text: '[Passer le doigt sur les lignes sans encre]', to: 'doigt', do: { set: ['ame.lettre', 'lue'] } },
        { text: '[La refermer]', to: 'sac', do: { set: ['ame.lettre', 'fermee'] } },
        { text: 'Je connais quelqu’un à qui elle irait.', to: 'sait', if: { flag: 'ame.sait' }, do: { set: ['ame.lettre', 'promise'] } },
      ],
    },
    doigt: { say: [
      ['hero', '« …que tu manges, et que quelqu’un regarde tes ourlets. »'],
      ['ame.sanae', 'Un peu moins fort que l’eau, s’il vous plaît.', { mood: 'peine' }],
      ['ame.sanae', 'J’appuie trop. Mon mari dit que je n’écris pas, je laboure.', { mood: 'joie' }],
    ], to: 'fin' },
    sac: { say: [
      ['ame.sanae', 'Vous ne la lisez pas ?', { mood: 'doute' }],
      ['hero', 'Un courrier ne lit pas.'],
      ['ame.sanae', 'Vous venez de m’en réciter quatre mots.', { mood: 'ruse' }],
      ['hero', 'Ceux-là dépassaient.'],
    ], to: 'fin' },
    sait: { say: [
      ['ame.sanae', 'Ah.', { mood: 'peur' }],
      ['ame.sanae', 'Et cette personne a de quoi se couvrir ?', { mood: 'doute' }],
      ['hero', 'Un parapluie. Pile à sa taille.', { if: { item: 'parapluie-dix' } }],
      ['hero', 'On lui a proposé un parapluie. Pile à sa taille.', { if: { not: { item: 'parapluie-dix' } } }],
      ['ame.sanae', 'Alors la moitié de la lettre est périmée. Tant mieux. C’était la moins bien écrite.', { mood: 'joie' }],
    ], to: 'fin' },
    fin: {
      say: [
        ['ame.sanae', 'Gardez-la dans votre sac. Vous croisez plus de monde que moi.'],
        ['ame.sanae', 'Et lavez-vous les mains avant de la relire. Vous lisez avec les doigts.', { mood: 'ruse', if: est('ame.lettre', 'lue') }],
        ['ame.sanae', 'Au sec, je vous prie. Fermée, elle gondole.', { mood: 'ruse', if: est('ame.lettre', 'fermee') }],
        ['ame.sanae', 'Et ne me dites pas qui. Pas aujourd’hui. Je voudrais corriger, et je la gâcherais.', { mood: 'peine', if: est('ame.lettre', 'promise') }],
        ['ame.sanae', 'Regardez-moi ça. Cette dame vient d’en prendre trois. Trois ! Il faut une pancarte.', { mood: 'colère' }],
      ],
      do: { give: 'lettre-sanae' },
    },
    dit: {
      say: [
        ['ame.sanae', 'Tu as reconnu l’écriture.', { mood: 'doute' }],
        ['hero', 'Elle traverse les menus.'],
        ['ame.sanae', 'J’étais venue faire les comptes. C’était il y a quatre ans. La plume était vide, je ne m’en suis aperçue qu’en bas de la page.'],
        ['hero', 'Ce n’est pas signé.'],
        ['ame.sanae', 'Je suis restée devant la place jusqu’au matin. Je connais tous les mots, et je ne trouvais pas ce que j’étais.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Passer le doigt sur les lignes sans encre]', to: 'ourlets', do: { set: ['ame.lettre', 'lue'] } },
        { text: '[Lui tendre une plume pleine]', to: 'plume', do: { set: ['ame.lettre', 'signee'] } },
      ],
    },
    ourlets: { say: [
      ['hero', '« …que tu manges, et que quelqu’un regarde tes ourlets. »'],
      ['ame.sanae', 'Je les ai regardés ce matin. Ils sont affreux. Donne-moi ce manteau.', { mood: 'joie' }],
    ], to: 'livree' },
    plume: { say: [
      ['ame.sanae', 'Maintenant ? Devant tout le monde ?', { mood: 'peur' }],
      ['hero', 'Il n’y a qu’une fontaine.'],
      ['ame.sanae', 'Un seul mot, alors. Tourne-toi. Je vais appuyer.', { mood: 'joie' }],
    ], to: 'livree' },
    livree: {
      say: [['ame.sanae', 'Voilà. Il en reste deux cent onze. Et cette dame, là, vient d’en prendre trois d’un coup. Tu cours vite ?', { mood: 'ruse' }]],
      do: { give: 'lettre-sanae' },
    },
  } },

  // 7. Le voleur de bottes
  'ame.yae.bottes': { who: 'ame.yae', start: 'a', nodes: {
    a: {
      say: [
        ['ame.yae', 'Moins fort.', { mood: 'épuisé' }],
        ['hero', 'Je n’ai rien dit.'],
        ['ame.yae', 'Tu as inspiré pour.'],
        ['ame.yae', 'L’autre nuit, aux archives, quelqu’un a remis une chaise droite. J’ai dormi de travers toute la journée.', { mood: 'ruse', if: { done: 'ame.annexe' } }],
        ['ame.yae', 'On me vole. Au grenier des objets trouvés, la nuit. Des bottes d’enfant, une par une, jamais la paire.', { mood: 'doute' }],
        ['hero', 'Qui vole une seule botte ?'],
        ['ame.yae', 'J’ai enquêté. Deux personnes en ville n’ont qu’une jambe. Elles chaussent du quarante-trois, et elles l’ont mal pris.'],
        ['ame.yae', 'Kinta jure que ce n’est pas lui. Il s’est excusé quand même.', { if: est('ame.pilleurs', 'laisser') }],
      ],
      pick: [
        { text: 'C’est peut-être seulement mal rangé.', to: 'range', do: [{ set: ['ame.heron.mot', 'range'] }, { start: 'ame.heron' }] },
        { text: 'Quelqu’un a froid aux pieds, alors.', to: 'froid', do: [{ set: ['ame.heron.mot', 'froid'] }, { start: 'ame.heron' }] },
      ],
    },
    range: { say: [['ame.yae', 'C’est rangé par date, par odeur et par chagrin. Déplace un gant, et je le saurai en dormant.', { mood: 'colère' }]], to: 'fin' },
    froid: { say: [['ame.yae', 'J’y ai pensé. J’ai laissé un mot : « Prends la paire. » Le mot a disparu. Pas la paire.', { mood: 'peine' }]], to: 'fin' },
    fin: { say: [['ame.yae', 'Monte voir. Si tu touches quelque chose, remets-le de travers.']] },
  } },
  'ame.yae.nid': { who: 'ame.yae', start: 'a', nodes: {
    a: {
      say: [
        ['ame.yae', 'C’est haut, c’est sale, et tout est à sa place. Je veux vivre là.', { mood: 'joie' }],
        ['hero', 'Un héron dans une grue. Je vous laisse l’écrire dans le rapport.'],
        ['ame.yae', 'Que des gauches. Elles tournent toutes du même côté. Avec les droites, il n’aurait pas eu son rond.', { mood: 'doute' }],
        ['ame.yae', 'Mal rangé, tu disais. Regarde-le. Il a classé par pied.', { mood: 'ruse', if: est('ame.heron.mot', 'range') }],
        ['ame.yae', 'Mon mot est là, sous le plus petit. Il a gardé le papier et ignoré le conseil.', { mood: 'ruse', if: est('ame.heron.mot', 'froid') }],
        ['hero', 'Les petits sont au sec.'],
        ['ame.yae', 'Dans toute la ville, il n’y a qu’eux. Seulement, on vient toujours me réclamer une botte le lendemain du jour où je l’ai perdue.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'On lui laisse tout.', to: 'laisser', do: { set: ['ame.heron', 'laisser'] } },
        { text: 'On échange, botte par botte, contre de la toile huilée.', to: 'echanger', do: { set: ['ame.heron', 'echanger'] } },
      ],
    },
    laisser: { say: [['ame.yae', 'Il me faut onze étiquettes. « Prêtée. Voir avec l’oiseau. »', { mood: 'joie' }]], to: 'fin' },
    echanger: { say: [['ame.yae', 'Onze fois, sans qu’il se réveille. Tu tiens la toile. Moi, je sais bouger près de quelqu’un qui dort. D’habitude, c’est moi.', { mood: 'ruse' }]], to: 'fin' },
    fin: { say: [['ame.yae', 'Repasse au grenier, après. J’ai une chose à te confier. Si je dors, ne tousse pas. Attends.', { mood: 'doute' }]] },
  } },
  'ame.yae.jaunes': { who: 'ame.yae', start: 'a', nodes: {
    a: {
      say: [
        ['ame.yae', 'Une mère est venue. Je lui ai montré la grue. Elle est restée une heure, son fils sur les épaules, et elle a laissé la botte droite. Au cas où il s’agrandit.', { mood: 'joie', if: est('ame.heron', 'laisser') }],
        ['ame.yae', 'J’en ai récupéré neuf. Pour les deux dernières, il a fait valoir son bec. On a trouvé un accord.', { mood: 'ruse', if: est('ame.heron', 'echanger') }],
        ['ame.yae', 'Tiens. Celles-là, il n’a jamais pu. Elles sont attachées l’une à l’autre, c’est trop lourd pour lui.'],
        ['hero', 'Elles sont minuscules.'],
        ['ame.yae', 'Un couple du quai les a déposées, il y a dix ans. Trouvées chez eux, dans leur propre entrée. Ils étaient très gênés.', { mood: 'doute' }],
        ['hero', 'Gênés de quoi ?'],
        ['ame.yae', 'Qu’elles soient sèches. Il pleuvait à verse, et le mari répétait : alors il y a quelqu’un dehors, pieds nus.', { mood: 'peine', shot: 'close' }],
        ['ame.yae', 'Ils sont revenus trois fois voir si on les avait réclamées. La dame a corrigé mon étiquette. Le point d’interrogation est d’elle.'],
      ],
      pick: [
        { text: 'Pourquoi me les donner ?', to: 'colis', do: { set: ['ame.heron.don', 'colis'] } },
        { text: 'Ce n’est pas ma taille.', to: 'taille', if: { not: 'ame.sait' }, do: { set: ['ame.heron.don', 'taille'] } },
        { text: 'Ce n’est plus ma taille.', to: 'plus', if: { flag: 'ame.sait' }, do: { set: ['ame.heron.don', 'plus'] } },
      ],
    },
    colis: { say: [
      ['ame.yae', 'Parce qu’elles m’empêchent de dormir. Et que tu es courrier. C’est un colis.', { mood: 'épuisé' }],
      ['hero', 'Sans adresse.'],
      ['ame.yae', 'Sanae m’a dit que ça ne t’arrêtait pas.', { mood: 'ruse', if: { done: 'ame.lettres' } }],
      ['ame.yae', 'Alors c’est un colis patient.', { mood: 'peine', if: { not: { done: 'ame.lettres' } } }],
    ], to: 'fin' },
    taille: { say: [['ame.yae', 'Mugi les a essayées. Elles lui vont. Elle les a retirées tout de suite. Elle dit qu’il y a déjà quelqu’un dedans.', { mood: 'doute' }]], to: 'fin' },
    plus: { say: [
      ['ame.yae', 'Tu as dit « plus ».', { mood: 'doute' }],
      ['hero', 'J’ai mal articulé.'],
      ['ame.yae', 'Sûrement. Et puis je dors, moi. Je n’entends rien, quand je dors.', { mood: 'peine' }],
    ], to: 'fin' },
    fin: {
      say: [['ame.yae', 'La ficelle, je n’ai jamais su la défaire. C’est un nœud de parapluie. Il faut être du métier.']],
      do: { give: 'bottes-six-ans' },
    },
  } },

  // 8. La seconde lanterne
  'ame.tetsu.ronde': { who: 'ame.tetsu', start: 'a', nodes: {
    a: {
      say: [
        ['ame.tetsu', 'Halte. Levez un pied. L’autre. Semelles acceptables.'],
        ['hero', 'C’est un contrôle ?'],
        ['ame.tetsu', 'Un recrutement. Article 9 : toute ronde de nuit se fait à deux gardes. Je suis en infraction depuis dix ans.', { mood: 'épuisé' }],
        ['hero', 'Et personne n’a rien dit ?'],
        ['ame.tetsu', 'Si. Moi. Je me dresse un procès-verbal chaque matin. Je me suis accordé un délai.'],
        ['ame.tetsu', 'On m’a bien affecté un collègue. Il marche derrière, il est très correct. Cette nuit, il est dispensé. Il a un mot de sa mère.', { mood: 'épuisé', if: { flag: 'cloche.ame' } }],
        ['ame.tetsu', 'Pour votre visite aux archives, c’est oublié. C’est noté, mais c’est oublié.', { mood: 'ruse', if: { done: 'ame.annexe' } }],
        ['ame.tetsu', 'Une nuit. Une seule, en règle. La conversation n’est pas exigée.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous êtes seul, et vous portez deux lanternes ?', to: 'lanternes', do: [{ set: ['ame.ronde.mot', 'lanternes'] }, { start: 'ame.ronde' }] },
        { text: 'C’est payé ?', to: 'paye', do: [{ set: ['ame.ronde.mot', 'paye'] }, { start: 'ame.ronde' }] },
      ],
    },
    lanternes: { say: [['ame.tetsu', 'Une par garde. Article 9, alinéa 2. Rien ne précise que le garde doit être présent.', { mood: 'ruse' }]], to: 'fin' },
    paye: { say: [['ame.tetsu', 'Une demi-solde et une soupe. Depuis dix ans, personne ne les réclame. La solde est au coffre. La soupe, il a bien fallu la manger.', { mood: 'peine' }]], to: 'fin' },
    fin: { say: [
      ['ame.tetsu', 'Depuis le bal de Bunta, je marche en mesure. J’ai demandé si c’était permis. J’attends la réponse. C’est moi qui dois la rédiger.', { mood: 'doute', if: { done: 'ame.bal' } }],
      ['ame.tetsu', 'Au kiosque, la chaise du fond porte un écriteau : « occupée ». J’ai contrôlé. Personne dessus. J’ai laissé l’écriteau.', { mood: 'peine', if: est('ame.bal.chaise', 'prise') }],
      ['ame.tetsu', 'Au kiosque, on a posé une baguette mordillée sur la chaise du fond. Objet abandonné. Je l’ai signalé, mais tout bas.', { mood: 'peine', if: est('ame.bal.chaise', 'demandee') }],
      ['ame.tetsu', 'Il tape sur la même gouttière tous les soirs. C’est un tapage nocturne. J’attends la fin du morceau pour intervenir.', { mood: 'ruse', if: est('ame.bal.chaise', 'gouttiere') }],
      ['ame.tetsu', 'Et il dort la porte ouverte. C’est interdit. Je la referme, il la rouvre. Nous sommes très en mesure.', { mood: 'ruse', if: est('ame.bal.chaise', 'demain') }],
      ['ame.tetsu', 'Ici, à la nuit. Lacets doubles. Et on ne siffle pas, les gens croiraient que c’est gai.'],
    ] },
  } },
  // Tetsu ne se bat pas : il lui faudrait poser la seconde lanterne.
  'ame.tetsu.sommation': { who: 'ame.tetsu', start: 'a', nodes: {
    a: {
      say: [
        ['ame.tetsu', 'Halte ! Au nom des écluses ! Ils ne s’arrêtent jamais. Je le dis pour le registre.', { mood: 'colère' }],
        ['hero', 'Tenez-moi la lanterne.'],
        ['ame.tetsu', 'J’ai déjà la sienne. Avec la vôtre, je n’ai plus de main.', { mood: 'doute' }],
        ['hero', 'Posez-en une.'],
        ['ame.tetsu', 'Laquelle ?', { mood: 'peine' }],
        ['hero', 'Gardez les deux. Et levez-les bien.'],
        ['ame.tetsu', 'On vous éclaire. Attention, la sienne tire un peu à gauche.', { mood: 'joie' }],
      ],
    },
  } },
  'ame.tetsu.banc': { who: 'ame.tetsu', start: 'a', nodes: {
    a: {
      say: [
        ['ame.tetsu', 'Halte. Cinq minutes.'],
        ['hero', 'Vous êtes fatigué ?'],
        ['ame.tetsu', 'Pas du tout. Asseyez-vous. Pas là !', { mood: 'peur' }],
        ['hero', 'Vous avez mis votre écharpe sous la lanterne.'],
        ['ame.tetsu', 'Le banc est froid.'],
        ['hero', 'Et vous lui avez dit qu’on était bientôt rentrés.'],
        ['ame.tetsu', 'C’était un rapport oral. Article 27.', { mood: 'doute' }],
        ['hero', 'Elle a répondu quoi ?'],
        ['ame.tetsu', 'Rien à signaler.', { mood: 'ruse' }],
        ['ame.tetsu', 'L’autre nuit, un héron nous est passé dessus avec une botte. J’ai cherché l’article jusqu’à l’aube. Elle, ça l’a fait vaciller de rire.', { mood: 'joie', if: { done: 'ame.heron' } }],
        ['ame.tetsu', 'On a salué la fenêtre de la cantine, tout à l’heure. Le rideau a répondu. Je l’ai mis au registre, à la page des faits graves.', { mood: 'joie', if: est('ame.lettres.lampe', 'tetsu') }],
        ['ame.tetsu', 'Depuis votre page, je m’assois un cran plus à droite. Article 9. Il pourrait arriver en retard.', { mood: 'peine', if: { done: 'ame.annexe' } }],
        ['ame.tetsu', 'Ça monte raide, après la vanne. Il faut la laisser souffler. Je sais bien qu’une lanterne n’a pas de genoux.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[S’asseoir à l’autre bout du banc]', to: 'libre', do: { set: ['ame.ronde', 'libre'] } },
        { text: '[Prendre la lanterne sur tes genoux]', to: 'genoux', do: { set: ['ame.ronde', 'genoux'] } },
      ],
    },
    libre: { say: [
      ['ame.tetsu', 'Merci. Une fois, quelqu’un l’a poussée pour s’asseoir. Il a eu une amende.'],
      ['hero', 'De combien ?'],
      ['ame.tetsu', 'Tout ce qu’il avait sur lui.', { mood: 'ruse' }],
    ], to: 'fin' },
    genoux: { say: [
      ['ame.tetsu', 'Non, elle… Personne ne la porte, à part moi.', { mood: 'peur' }],
      ['hero', 'C’est vrai qu’elle tire à gauche.'],
      ['ame.tetsu', 'Ah ! Vous voyez !', { mood: 'joie' }],
    ], to: 'fin' },
    fin: { say: [
      ['ame.tetsu', 'Sept minutes. On a dépassé, je me mettrai un blâme. Au bout de la digue, vous poserez votre sac, et moi mon insigne.'],
      ['hero', 'Pour quoi faire ?'],
      ['ame.tetsu', 'Article 28. On vérifie que le second sait se battre. Je vous préviens, je n’ai pas perdu depuis dix ans. Je m’entraîne seul.', { mood: 'ruse' }],
    ] },
  } },
  'ame.tetsu.registre': { who: 'ame.tetsu', start: 'a', nodes: {
    a: {
      say: [
        ['ame.tetsu', 'Vous frappez fort. J’écris de la main gauche, excusez les pâtés.', { mood: 'joie' }],
        ['ame.tetsu', 'Le registre. À gauche, le premier garde. À droite, le second.'],
        ['hero', 'Il y a un point d’encre à chaque ligne.'],
        ['ame.tetsu', 'Je pose la plume, et je ne sais plus ce que j’allais écrire. Trois mille six cents points. Je les ai comptés, un soir de calme.', { mood: 'peine', shot: 'close' }],
        ['ame.tetsu', 'Quand Daigen a lu les noms, j’étais au fond de la halle, en civil. À un moment, la lanterne a baissé. Il y avait du vent. Il y avait sûrement du vent.', { mood: 'doute', if: { done: 'ame.trois-sacs' } }],
      ],
      pick: [
        { text: '[Signer {nom}]', to: 'signe', do: { set: ['ame.ronde.registre', 'nom'] } },
        { text: '[Dessiner une petite lanterne]', to: 'dessin', do: { set: ['ame.ronde.registre', 'lanterne'] } },
      ],
    },
    signe: { say: [
      ['ame.tetsu', '{nom}. Une nuit conforme. Je vais la faire encadrer.', { mood: 'joie' }],
      ['hero', 'C’est un registre.'],
      ['ame.tetsu', 'Un tout petit cadre. Juste autour de la ligne.'],
    ], to: 'fin' },
    dessin: { say: [
      ['ame.tetsu', 'Ce n’est pas une signature. Alinéa 4 : « un signe propre au garde ».', { mood: 'doute' }],
      ['hero', 'Je l’ai faite un peu penchée.'],
      ['ame.tetsu', 'À gauche. Oui. C’est conforme. C’est très conforme.', { mood: 'peine' }],
    ], to: 'fin' },
    fin: { say: [
      ['ame.tetsu', 'Demain, même banc. Il a deux bouts et un milieu. En se serrant.', { mood: 'joie', if: est('ame.ronde', 'libre') }],
      ['ame.tetsu', 'Demain, elle réclamera vos genoux. Elle prend vite des habitudes.', { mood: 'joie', if: est('ame.ronde', 'genoux') }],
      ['ame.tetsu', 'Et votre soupe. J’y ai seulement goûté. Deux fois.', { mood: 'ruse', if: est('ame.ronde.mot', 'paye') }],
      ['ame.tetsu', 'Et rendez-moi la lanterne. Non. L’autre.', { mood: 'ruse', if: est('ame.ronde.mot', 'lanternes') }],
    ] },
  } },
}

export const quests = {
  'ame.bal': {
    kind: 'side', rank: 'D', title: 'Le trou dans la chanson', hook: 'Bunta cherche quelqu’un qui a de bonnes oreilles.', if: arrive,
    from: { who: 'ame.bunta', talk: 'ame.bunta.bal' },
    steps: [
      {
        kind: 'find', goal: 'Cherche ce qui manque à l’orchestre du kiosque.',
        spots: [
          { at: L.kiosque, name: 'Pupitre du kiosque', note: 'Quatre mesures blanches. En marge, trois écritures : « compter jusqu’à seize », « ne pas tousser », « sourire ».' },
          { at: L.clochettes, name: 'Vieille affiche du bal', note: '« Grand bal, cinq musiciens. » Sur le dessin, ils sont quatre. Le peintre a laissé un blanc au fond, large comme deux coudes.' },
          { at: L.ferraille, name: 'Housse ronde', note: 'De la toile cirée, ronde comme une marmite, trop plate pour en être une. Au fond traîne une baguette, une seule, toute mordillée.' },
        ],
      },
      { kind: 'trial', game: 'music', at: L.kiosque, goal: 'Joue l’air du bal avec les trois retraités.' },
      { kind: 'talk', who: 'hisa', talk: 'ame.hisa.kiosque', at: L.kiosque, goal: 'Hisa a l’oreille collée au kiosque. Demande-lui pourquoi.' },
      {
        kind: 'walk', who: 'hisa', at: L.kiosque, to: L.chaudiere, goal: 'Remonte le tuyau avec Hisa.',
        lines: [
          ['hisa', 'Lui, c’est Anatole. Quarante ans de service, un coude refait. Il porte très bien les graves.'],
          ['hero', 'Et là, il porte quoi ?'],
          ['hisa', 'Du fer sur du fer. Un bras lourd, qui retombe un peu tôt. Quelqu’un de triste, ou quelqu’un qui a faim.', { mood: 'doute' }],
          ['hero', 'C’est la même note ?'],
          ['hisa', 'De loin, oui. De près, la faim est plus aiguë.', { mood: 'joie' }],
          ['hero', 'Les trois du kiosque, ils l’entendent ?'],
          ['hisa', 'Ils ont deux cent trente ans à eux trois. Ils trouvent l’air plus beau certains soirs, et ils ont cherché qui n’était pas là.'],
          ['hero', 'Et c’était la trompe.'],
          ['hisa', 'Baisse la… Voilà. Tu viens de rencontrer son coude refait.', { mood: 'ruse' }],
          ['hisa', 'Tiens. Anatole fait le tour de la chaudière et repart d’où on vient. Droit sur la forge.', { mood: 'doute' }],
        ],
      },
      { kind: 'talk', who: 'ame.bunta', talk: 'ame.bunta.marteau', at: L.forge, goal: 'Va voir qui se trouve au bout du tuyau.' },
      { kind: 'wait', hour: 2, at: L.kiosque, goal: 'Reviens à la nuit. C’est l’heure du bal.' },
      { kind: 'talk', who: 'ame.bunta', talk: 'ame.bunta.kiosque', at: L.kiosque, if: est('ame.bal', 'dire'), goal: 'Retrouve Bunta au kiosque.' },
      { kind: 'talk', who: 'ame.bunta', talk: 'ame.bunta.devant', at: L.forge, if: est('ame.bal', 'taire'), goal: 'Retrouve Bunta devant sa forge.' },
    ],
    reward: [{ xp: 80 }, { money: 30 }, { bond: ['ame.bunta', 2] }],
  },
  'ame.lettres': {
    kind: 'side', rank: 'D', title: 'Les lettres à personne', hook: 'Sanae a du courrier en retard, et aucune adresse.', if: arrive,
    from: { who: 'ame.sanae', talk: 'ame.sanae.lettres' },
    steps: [
      { kind: 'trial', game: 'scrolls', at: L.ecritoire, goal: 'Trie la boîte de Sanae.' },
      { kind: 'talk', who: 'ame.sanae', talk: 'ame.sanae.tri', at: L.ecritoire, goal: 'Devine à qui iraient les premières lettres.' },
      { kind: 'talk', who: 'ame.tetsu', talk: 'ame.tetsu.lampe', at: L.ronde, if: est('ame.lettres.lampe', 'tetsu'), goal: 'Porte la lettre de la lampe à Tetsu.' },
      { kind: 'talk', who: 'ame.yae', talk: 'ame.yae.lampe', at: L.guet, if: est('ame.lettres.lampe', 'yae'), goal: 'Porte la lettre de la lampe à Yae.' },
      { kind: 'talk', who: 'ame.mugi', talk: 'ame.mugi.bateau', at: L.ecole, if: est('ame.lettres.bateau', 'mugi'), goal: 'Porte la lettre du bateau à Mugi.' },
      { kind: 'talk', who: 'ame.nagi', talk: 'ame.nagi.bateau', at: L.barques, if: est('ame.lettres.bateau', 'nagi'), goal: 'Porte la lettre du bateau à Nagi.' },
      {
        kind: 'find', goal: 'Ouvre la troisième enveloppe, puis cherche la même écriture en ville.',
        spots: [
          { at: L.fontaine, name: 'À l’abri de la fontaine', note: '« Cher toi, il pleut. » Puis toute une page sans encre. La plume a continué à sec : les mots sont là, sous le doigt, et l’œil ne voit rien.' },
          { at: L.panneau, name: 'Panneau des horaires', note: '« Fermé pour averse. » Les mêmes t, barrés comme on ferme un tiroir. Sur l’affiche voisine, la même main a corrigé une faute qui n’était pas la sienne.' },
          { at: L.cantine, name: 'Menu de la cantine', note: '« Soupe du jour : navets. » Encore elle. Elle a tellement appuyé que les navets traversent la page des desserts.' },
        ],
      },
      {
        kind: 'walk', who: 'ame.sanae', to: L.bassin, goal: 'Porte la boîte à la fontaine avec Sanae.',
        lines: [
          ['ame.sanae', 'La boîte sera mieux près de la fontaine. Les gens y attendent que leur seau se remplisse. Ça leur fera de la lecture.'],
          ['hero', 'Les deux premières sont arrivées.'],
          ['ame.sanae', 'Je sais. On est déjà venu m’acheter de quoi répondre. J’ai dû prendre un air détaché.', { mood: 'joie' }],
          ['ame.sanae', 'Cette enseigne. « Réparation de gouttière. » Au singulier. Il en répare donc une. Neuf ans que je me retiens.', { mood: 'colère' }],
          ['hero', 'Pour la troisième…'],
          ['ame.sanae', 'Attention à la marche.', { mood: 'peur' }],
          ['hero', 'Il n’y a pas de marche.'],
          ['ame.sanae', 'Il devrait y en avoir une. On tombe si mal, sans marche.', { mood: 'doute' }],
          ['hero', 'J’ai lu le menu de la cantine.'],
          ['ame.sanae', 'La boîte penche. De ce côté. Non, de l’autre.', { mood: 'peine' }],
        ],
      },
      { kind: 'talk', who: 'ame.sanae', talk: 'ame.sanae.chertoi', at: L.bassin, goal: 'Parle à Sanae de la troisième lettre.' },
    ],
    reward: [{ xp: 90 }, { money: 25 }, { bond: ['ame.sanae', 2] }],
  },
  'ame.heron': {
    kind: 'side', rank: 'C', title: 'Le voleur de bottes', hook: 'On vole des bottes à la tour. Une à la fois.', if: arrive,
    from: { who: 'ame.yae', talk: 'ame.yae.bottes' },
    steps: [
      {
        kind: 'find', goal: 'Cherche par où passe le voleur.',
        spots: [
          { at: L.trouves, name: 'Étagère des bottes', note: 'Onze bottes droites, au garde-à-vous. Les gauches sont parties. Tout au bout, une paire jaune tient encore ensemble par une ficelle.' },
          { at: L.copies, name: 'Palier de la tour', note: 'Une botte rouge, abandonnée sur une marche. Le bord porte une marque de pince, nette et fine. Un outil, ou un très mauvais caractère.' },
          { at: L.gouttiere, name: 'Sous la lucarne', note: 'Une flaque, une écaille de poisson, trois traits dans la vase comme un coup de fourchette. Le voleur dîne avant de travailler.' },
        ],
      },
      { kind: 'wait', hour: 2, at: L.trouves, goal: 'Attends la nuit au grenier.' },
      { kind: 'trial', game: 'stealth', at: L.trouves, goal: 'Approche de la lucarne sans faire craquer le plancher.' },
      { kind: 'trial', game: 'hunt', at: L.gouttiere, goal: 'Rattrape la botte. Elle est déjà sur les toits.' },
      {
        kind: 'find', goal: 'Suis les bottes tombées jusqu’aux docks.',
        spots: [
          { at: L.mouchoirs, name: 'Botte tombée du ciel', note: 'Une botte gauche, plantée entre deux piles de mouchoirs. Otama l’a déjà étiquetée : deux ryôs, ou cinq la paire si l’autre tombe.' },
          { at: L.grue, name: 'Crochet de la grue', note: 'Des bottes gauches en rond, serrées comme des tuiles. Au milieu, un héron et trois petits. Il te regarde comme si tu venais pour le loyer.' },
        ],
      },
      { kind: 'talk', who: 'ame.yae', talk: 'ame.yae.nid', at: L.grue, goal: 'Montre le crochet de la grue à Yae.' },
      { kind: 'wait', hour: 0, at: L.guet, goal: 'Laisse finir la nuit, et dormir un peu Yae. Attends le matin au pied de la tour.' },
      { kind: 'talk', who: 'ame.yae', talk: 'ame.yae.jaunes', at: L.trouves, goal: 'Repasse au grenier. Yae a quelque chose à te confier.' },
    ],
    reward: [{ xp: 80 }, { money: 30 }, { bond: ['ame.yae', 2] }],
  },
  'ame.ronde': {
    kind: 'side', rank: 'C', title: 'La seconde lanterne', hook: 'Tetsu est en infraction, et il insiste.', if: arrive,
    from: { who: 'ame.tetsu', talk: 'ame.tetsu.ronde' },
    steps: [
      { kind: 'wait', hour: 2, at: L.ronde, goal: 'Retrouve Tetsu au chemin de ronde, à la nuit.' },
      {
        kind: 'walk', who: 'ame.tetsu', to: L.vanne, goal: 'Fais la ronde avec Tetsu.',
        lines: [
          ['ame.tetsu', 'Vous prenez la droite, et cette lanterne. Non. L’autre.'],
          ['hero', 'Ce sont les mêmes.'],
          ['ame.tetsu', 'Celle-ci tire un peu à gauche. Il faut l’habitude.'],
          ['ame.tetsu', 'Attention, c’est bas.'],
          ['hero', 'Je passe.'],
          ['ame.tetsu', 'Très bien. Ce n’était pas pour vous.', { mood: 'doute' }],
          ['ame.tetsu', 'On a mangé, ce soir ?'],
          ['hero', 'C’est à moi que vous parlez, cette fois ?'],
          ['ame.tetsu', 'Cette fois, oui. Une boule de riz par garde. Elle vous laisse la sienne. Elle n’a jamais très faim.', { mood: 'peine' }],
        ],
      },
      { kind: 'trial', game: 'defend', at: L.duelVanne, goal: 'Des voleurs de cuivre visent la grande vanne. Tiens la place.' },
      { kind: 'fight', foe: 'ame.voleur', with: ['ame.voleur2'], at: L.duelVanne, goal: 'Deux voleurs de cuivre ont passé la digue. Barre-leur la route.' },
      { kind: 'talk', who: 'ame.tetsu', talk: 'ame.tetsu.banc', at: { ...L.puisard, name: 'Banc du puisard' }, leave: true, goal: 'Rejoins Tetsu. Il s’est arrêté à un banc.' },
      { kind: 'fight', foe: 'ame.tetsu', at: L.digue, goal: 'Duel amical au bout de la digue. Tetsu a posé son insigne et ses lanternes.' },
      { kind: 'talk', who: 'ame.tetsu', talk: 'ame.tetsu.registre', at: L.ronde, goal: 'Signe le registre de la ronde.' },
    ],
    reward: [{ xp: 100 }, { money: 40 }, { bond: ['ame.tetsu', 2] }],
  },
}
