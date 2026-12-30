// Ce que la ville dit quand on ne lui demande rien, ce qu'on se raconte en route, et ce qui traîne dans les coins.
import { L } from './lieux.js'
import { porter, rompre, inconnu } from './oubli.js'

const apres = { flag: 'cloche.ame' }
const fini = { done: 'ame.trois-sacs' }
// Les quarante et un noms ont été lus à la grande halle.
const lus = { flag: 'ame.louche' }
const part = (choix) => ({ is: ['ame.louche', choix] })
// Tant que Takeru reconnaît le héros.
const complet = { any: [{ not: 'coeur.oubli' }, { flag: 'liens.takeru.retour' }] }
// Kôsei et Sanae savent qui est le héros : on leur a dit ici, plus tard au village, ou la fin « rompre » leur a tout rendu.
const dit = { any: [{ is: ['ame.choix', 'dire'] }, { is: ['coeur.parents', 'dits'] }, rompre] }
const tait = { all: [{ is: ['ame.choix', 'taire'] }, { not: dit }] }
const novice = { not: { rank: 2 } }
const galon = { all: [{ rank: 2 }, { not: { rank: 3 } }] }
const insigne = { rank: 3 }
// Répliques valables avant comme après la cloche.
const tambour = [
  ['ame.bunta', 'Il paraît que je joue du tambour depuis dix ans ! On aurait pu me prévenir, j’aurais salué !', { if: { is: ['ame.bal', 'dire'] }, mood: 'joie' }],
  ['ame.bunta', 'Le kiosque me fait demander de taper un peu plus tard, le jeudi. De quoi ils se mêlent ? J’ai des gouttières, moi !', { if: { is: ['ame.bal', 'taire'] }, mood: 'colère' }],
]
const lanterne = ['ame.tetsu', 'La seconde lanterne vous salue. C’est elle qui a commencé.', { if: { done: 'ame.ronde' }, mood: 'joie' }]
// Une rencontre de rue : le jour, le soir pendant la petite averse, la ville d'après la cloche, et la fin où plus personne ne connaît le héros.
const rue = (who, avant, soir, suite, more = {}) => ({
  who, start: [{ if: porter, to: 'inconnu' }, { if: apres, to: 'apres' }, { if: { hour: 1 }, to: 'soir' }, ...(more.start || []), 'avant'],
  nodes: { avant: Array.isArray(avant) ? { say: avant } : avant, soir: { say: soir }, apres: { say: suite }, inconnu: { say: inconnu[who] }, ...more.nodes },
})

export const talks = {
  'ame.hisa.ambiance': rue('hisa', [
    ['hisa', 'Bonjour, Odette. Bonjour, Gaspard. Basile, tu réfléchis, et moi j’éponge.'],
    ['hisa', 'Ah. Bonjour, toi aussi. Tu attends depuis longtemps ?', { mood: 'doute' }],
    ['hero', 'Depuis Odette.'],
    ['hisa', 'Tu as une bonne tête. Enfin, une tête. Avec des oreilles de chaque côté. Je voulais dire que tu écoutes bien.', { mood: 'joie' }],
    ['hisa', 'Kinta m’a rendu ma clé de douze. Il s’est excusé auprès de la clé.', { if: { is: ['ame.pilleurs', 'laisser'] }, mood: 'ruse' }],
    ['hisa', 'Et tu as lu ma liste, à la cabane. Bon. Le numéro trois, je le gardais pour une grande occasion. Tu me fais penser à un joint neuf. Voilà, c’est dit.', { if: { flag: 'ame.fiches' }, mood: 'peur' }],
  ], [
    ['hisa', 'Vingt minutes sans voir mes cadrans. J’ai appris à les lire avec les doigts. Celui-là dit que je me suis brûlée.', { mood: 'peine' }],
    ['hisa', 'Toi qui ne sens rien, regarde la vanne à ma place. Ouverte ou fermée ?', { if: { is: ['ame.aveu', 'vrai'] }, mood: 'peine' }],
    ['hero', 'Ouverte.', { if: { is: ['ame.aveu', 'vrai'] } }],
    ['hisa', 'C’est donc ça, mes pieds.', { if: { is: ['ame.aveu', 'vrai'] }, mood: 'épuisé' }],
    ['hisa', 'Tiens, un chiffon, pour ton eau dans l’œil. Il est propre du côté droit. L’autre côté, c’est Gaspard.', { if: { is: ['ame.aveu', 'feinte'] }, mood: 'ruse' }],
  ], [
    ['hisa', 'Plus rien ne sonne juste. Gaspard fait des fa de canard. Je n’en dors plus, c’est merveilleux.', { mood: 'joie', if: { not: { done: 'liens.hisa' } } }],
    ['hisa', 'Toute la ville est juste, sauf la cantine. Mugi passe contrôler que je n’y touche pas. Elle a un carnet.', { mood: 'joie', if: { done: 'liens.hisa' } }],
    ['hisa', 'L’encre de ma main ne part pas. J’ai frotté. Enfin, j’ai regardé le savon.', { mood: 'doute' }],
    ['hisa', 'J’ai suspendu une gamelle sous ma gouttière. Elle goutte moins bien que toi.', { if: { is: ['ame.silence', 'goutte'] } }],
    ['hisa', 'J’ai écouté d’autres cœurs, depuis l’autre nuit. Ils sont tous faux. Ça m’a rassurée pour le tien.', { if: { is: ['ame.silence', 'coeur'] } }],
    ['hisa', 'Ton couvercle m’a écrit. Trois pages sur tous les gens qui mangent chaud grâce à lui.', { if: { is: ['ame.couvercle', 'chaud'] }, mood: 'ruse' }],
    ['hisa', 'Ton couvercle m’a écrit. Trois pages pour établir qu’il n’est pas tombé. Il a joint un plan.', { if: { is: ['ame.couvercle', 'chute'] }, mood: 'ruse' }],
  ]),

  'ame.kosei.ambiance': rue('ame.kosei', [
    ['ame.kosei', 'Tu sais pourquoi un parapluie ne ment jamais ? Parce qu’il est toujours ouvert.', { mood: 'joie', if: { not: 'ame.sait' } }],
    ['hero', 'Et quand il ne pleut pas ?', { if: { not: 'ame.sait' } }],
    ['ame.kosei', 'Il est fermé. Ça abîme la blague. Je la répare depuis onze ans, elle prend l’eau à la fin.', { if: { not: 'ame.sait' } }],
    ['ame.kosei', 'Touche à tout ce que tu veux, sauf à ce qui sèche. Tout sèche.', { mood: 'joie', if: { not: 'ame.sait' } }],
    ['ame.kosei', 'Tu regardes mes mains. J’ai de la colle ?', { if: { flag: 'ame.sait' }, mood: 'doute' }],
    ['hero', 'Un peu. Laissez, c’est bien.', { if: { flag: 'ame.sait' } }],
    ['ame.kosei', 'Sanae dit que j’en mets jusque dans le riz. Au moins, on mange ensemble : on ne peut plus se lever.', { if: { flag: 'ame.sait' }, mood: 'joie' }],
  ], [
    ['ame.kosei', 'Le papier n’aime pas le sel. Alors je recule d’un pas, je fais mon averse, et je reviens à la toile.', { mood: 'peine' }],
    ['ame.kosei', 'Je pleure en rythme, paraît-il. Sanae, elle, met la ponctuation.', { mood: 'peine' }],
    ['ame.kosei', 'Reste donc à côté, avec tes yeux secs. On dirait un auvent.', { if: { flag: 'ame.sait' }, mood: 'calme' }],
  ], [
    ['ame.kosei', 'L’eau est montée jusqu’au sixième parapluie. Je mesure en parapluies, maintenant, c’est plus parlant.', { if: { not: 'ame.choix' } }],
    ['ame.kosei', 'J’ai repêché neuf bottes et un tabouret. Le tabouret n’est pas à nous, mais il a l’air de se plaire.', { mood: 'joie', if: { not: 'ame.choix' } }],
    ['ame.kosei', 'Un client a redemandé le tout petit. D’habitude, je dis qu’il est percé. Cette fois, j’ai dit qu’il était pris.', { if: dit }],
    ['ame.kosei', 'Tu manges quoi, le matin ? Je demande ça à tout le monde. Non. Je ne le demande qu’à toi.', { if: dit, mood: 'peur', shot: 'close' }],
    ['ame.kosei', 'Cette année, je n’ai pas fait de parapluie en trop. Ça m’a laissé une journée. J’ai réparé le mien.', { if: tait, mood: 'calme' }],
    ['ame.kosei', 'Repasse quand il pleuvra. Il pleut toujours. C’était une invitation, je crois.', { if: tait, mood: 'joie' }],
    ['ame.kosei', 'Et le dixième, sous une vraie pluie de route ?', { if: { flag: 'ame.mesures' } }],
    ['hero', 'On y tient à trois.', { if: { flag: 'ame.mesures' } }],
    ['ame.kosei', 'À trois. Bon. Je vais recompter les baleines.', { if: { flag: 'ame.mesures' }, mood: 'peine' }],
  ]),

  'ame.sanae.ambiance': rue('ame.sanae', [
    ['ame.sanae', 'Une lettre simple, quatre ryôs. Une lettre d’amour, six, à cause des ratures.', { if: { not: 'ame.sait' } }],
    ['hero', 'Et une rupture ?', { if: { not: 'ame.sait' } }],
    ['ame.sanae', 'Deux. Les gens savent très bien ce qu’ils veulent dire.', { if: { not: 'ame.sait' }, mood: 'ruse' }],
    ['ame.sanae', 'L’échoppe d’en face est « fermée pour averce ». Avec un c. J’ai laissé une note. Puis deux. À la troisième, il a déménagé.', { if: { not: 'ame.sait' } }],
    ['ame.sanae', 'Vous tenez votre plume comme moi, trop près du bec. On a dû vous gronder pour ça.', { if: { flag: 'ame.sait' } }],
    ['hero', 'Personne n’a eu le temps.', { if: { flag: 'ame.sait' } }],
    ['ame.sanae', 'Alors reculez les doigts. Plus que ça. Voilà, c’est fait.', { if: { flag: 'ame.sait' }, mood: 'ruse' }],
  ], [
    ['ame.sanae', 'J’écris quand même. L’encre coule, alors je choisis des mots courts. Sel. Eau. Bol.', { mood: 'peine' }],
    ['ame.sanae', 'Le lendemain, je relis, et il manque toujours le sujet de la phrase. Je souligne en rouge et je laisse la place.', { mood: 'peine' }],
  ], [
    ['ame.sanae', 'L’eau a pris les lettres de la semaine. Je les ai étendues sur un fil. Les voisins lisent en passant. Je corrige ceux qui mettent le ton.', { if: { not: 'ame.choix' }, mood: 'ruse' }],
    ['ame.sanae', 'J’ai ouvert un cahier. À gauche, ce que je sais de toi. À droite, ce que je dois demander. La gauche a quatre lignes.', { if: dit }],
    ['hero', 'J’aime les nouilles trop cuites.', { if: dit }],
    ['ame.sanae', 'Cinq. C’est une erreur, mais je l’écris.', { if: dit, mood: 'joie' }],
    ['ame.sanae', 'La chambre est libre. Je ne la loue pas, je l’aère. Kôsei prétend que c’est pareil.', { if: tait }],
    ['ame.sanae', '{nom}. Je m’en sers comme exemple, dans mes modèles de lettres. C’est un nom qui tient bien la ligne.', { if: tait, mood: 'calme' }],
    ['ame.sanae', 'J’ai trouvé une chemise sur le lit du fond. Je l’ai reprisée. Elle n’était pas déchirée.', { if: { is: ['ame.cle', 'chemise'] }, mood: 'doute' }],
  ]),

  'ame.mugi.ambiance': rue('ame.mugi', {
    say: [
      ['ame.mugi', 'Tu viens d’où ? C’est loin ? Tu sais siffler ? T’as combien de dents ?'],
      ['ame.mugi', 'Je te parie une bille que le prochain qui passe a un parapluie.', { mood: 'ruse' }],
    ],
    pick: [
      { text: 'Tenu.', to: 'tenu', do: { set: ['ame.pari', 'tenu'] } },
      { text: 'Ici, tout le monde a un parapluie.', to: 'malin', do: { set: ['ame.pari', 'malin'] } },
    ],
  }, [
    ['ame.mugi', 'Le gros monsieur, je l’ai mis à quatre mouchoirs. La dame maigre, à six. C’est toujours les maigres qui surprennent.', { mood: 'ruse' }],
    ['ame.mugi', 'Moi, j’ai essayé de penser à un chien mort. Mais après, j’ai pensé à un chien.', { if: { not: { done: 'ame.larmes' } }, mood: 'joie' }],
    ['ame.mugi', 'Moi, je l’ai fait pour de vrai, une fois. Ça colle et on n’y voit rien. Je comprends pas qu’ils recommencent.', { if: { done: 'ame.larmes' } }],
  ], [
    ['ame.mugi', 'À six heures, ils viennent encore tous au parapet. J’ai demandé ce qu’ils attendaient. Ils m’ont dit : « Rien. » Et ils ont attendu.', { mood: 'doute' }],
    ['ame.mugi', 'Maintenant je parie sur le premier qui sourit. C’est beaucoup plus long.'],
    ['ame.mugi', 'Et toi, on en est à neuf billes. J’ai fait un trait par jour. Certains jours, deux.', { if: { is: ['ame.pari', 'tenu'] }, mood: 'ruse' }],
    ['ame.mugi', 'Avec toi je parie plus. Tu réfléchis avant. C’est de la triche.', { if: { is: ['ame.pari', 'malin'] } }],
  ], {
    start: [{ if: { flag: 'ame.pari' }, to: 'dette' }],
    nodes: {
      tenu: {
        say: [
          ['ame.mugi', 'Là-bas ! Parapluie ! Tu me dois deux billes.', { mood: 'joie' }],
          ['hero', 'On avait dit une.'],
          ['ame.mugi', 'Une pour le pari, une pour la leçon. C’est mamie qui m’a appris.'],
        ],
      },
      malin: { say: [['ame.mugi', 'Zut. Avec les gens de dehors, ça marche, d’habitude.', { mood: 'colère' }]] },
      dette: {
        say: [
          ['ame.mugi', 'Deux billes. Demain, ça fera trois.', { if: { is: ['ame.pari', 'tenu'] } }],
          ['hero', 'Pourquoi trois ?', { if: { is: ['ame.pari', 'tenu'] } }],
          ['ame.mugi', 'Parce que ce sera demain.', { if: { is: ['ame.pari', 'tenu'] }, mood: 'ruse' }],
          ['ame.mugi', 'J’ai un nouveau pari. Je te parie que tu vas me demander lequel.', { if: { is: ['ame.pari', 'malin'] } }],
          ['hero', 'Lequel ?', { if: { is: ['ame.pari', 'malin'] } }],
          ['ame.mugi', 'Gagné.', { if: { is: ['ame.pari', 'malin'] }, mood: 'joie' }],
        ],
      },
    },
  }),

  'ame.otama.ambiance': rue('ame.otama', [
    ['ame.otama', 'Un mouchoir, trois ryôs. Deux, quatre. Trois, douze.', { if: novice }],
    ['hero', 'Pourquoi douze ?', { if: novice }],
    ['ame.otama', 'Quand on en prend trois, c’est qu’on n’a plus la tête à discuter.', { if: novice, mood: 'ruse' }],
    ['ame.otama', 'Un galon tout neuf. Félicitations. Les prix ont suivi.', { if: galon, mood: 'joie' }],
    ['ame.otama', 'Il est cousu de travers. Donne. Le point est à un ryô, et je n’en fais jamais un seul.', { if: galon }],
    ['ame.otama', 'Avec un insigne pareil, on ne te vend plus, on te fournit. C’est le double, mais je m’incline.', { if: insigne, mood: 'ruse' }],
    ['ame.otama', 'Mange quelque chose. Le conseil est gratuit jusqu’à midi. Il est midi passé, tu me dois un ryô.'],
    ['ame.otama', 'Mon associée a six ans et réclame des congés. J’ai cédé sur la sieste.', { if: { done: 'ame.mouchoirs' }, mood: 'joie' }],
  ], [
    ['ame.otama', 'Je pleure aussi, qu’est-ce que tu crois. Les miens, je les passe en frais.', { mood: 'peine' }],
    ['ame.otama', 'Toi qui n’en uses pas, tiens-moi celui-là ouvert. Plus haut. Voilà, tu fais un très bon séchoir. Je te le déduirai.', { mood: 'ruse' }],
  ], [
    ['ame.otama', 'Quatre cents mouchoirs en stock, et plus un œil mouillé dans toute la ville.', { mood: 'colère' }],
    ['ame.otama', 'Je les ai teints. Ce sont des fanions, maintenant. Même prix, plus la teinture.', { mood: 'ruse' }],
    ['ame.otama', 'J’en ai descendu un carton à l’homme du réservoir. Il lit des noms toute la journée. J’ai joint la facture. J’ai oublié le montant.', { if: { is: ['ame.accordeur', 'reste'] }, mood: 'doute' }],
    ['ame.otama', 'Il y a un homme au bout de la digue qui ne m’a rien acheté. Je lui ai laissé un mouchoir sous une pierre. Tu lui diras que c’est un vol, il sera plus à l’aise.', { if: { is: ['ame.accordeur', 'part'] }, mood: 'doute' }],
    ['ame.otama', 'Redresse-moi cet insigne. On va croire que je fournis n’importe qui.', { if: insigne }],
  ]),

  'ame.shizu.ambiance': rue('ame.shizu', [
    ['ame.shizu', 'Courrier. Vous avez une minute. Il vous reste cinquante secondes.', { if: novice }],
    ['ame.shizu', 'Un galon. Bien. Vous avez deux minutes.', { if: galon }],
    ['ame.shizu', 'On me dit de me lever quand vous entrez. Voilà. Vous avez cinq minutes, et une chaise.', { if: insigne }],
    ['hero', 'Et si j’en prends six ?', { if: insigne }],
    ['ame.shizu', 'Je reprends la chaise.', { if: insigne, mood: 'ruse' }],
    ['ame.shizu', 'Ne touchez pas aux manettes sales, elles servent. Ne touchez pas aux manettes propres, elles sont propres.'],
    ['ame.shizu', 'Votre page est dans ce tiroir. Je l’ouvre toutes les heures. Je cherche une erreur de calcul.', { if: { is: ['ame.shizu', 'montrer'] }, mood: 'doute' }],
    ['ame.shizu', 'Aux halles, on me salue avec un temps de retard, depuis votre affiche. Quatre secondes en moyenne.', { if: { is: ['ame.shizu', 'afficher'] }, mood: 'doute' }],
  ], [
    ['ame.shizu', 'C’est l’humidité. Il y a un rapport. Je l’ai signé.', { mood: 'peine' }],
    ['ame.shizu', 'Restez derrière ma chaise. En dix ans, personne ne m’a vue de face à cette heure-ci. Ne me passez pas le mouchoir. Posez-le. Merci.', { mood: 'peine' }],
  ], [
    ['ame.shizu', 'J’ai commandé une plaque. Le graveur demande combien de place laisser. J’ai répondu : quarante et une lignes, et de bonnes marges.', { if: { not: lus } }],
    ['ame.shizu', 'Ma montre avance de cinq minutes. Tomo a proposé de la régler. Je la lui ai reprise des mains, et je suis arrivée partout trop tôt.', { if: lus, mood: 'peine', shot: 'close' }],
    ['ame.shizu', 'Daigen me dit non à midi. C’est un service très bien tenu. J’y retourne demain.', { if: part('servir'), mood: 'épuisé' }],
    ['ame.shizu', 'J’ai un tabouret à la grande halle. Je reste debout à côté. Hier, quelqu’un a posé son manteau dessus en me disant bonjour.', { if: part('debout'), mood: 'doute' }],
    ['ame.shizu', 'Daigen me sert avec la louche tordue. Il en tombe la moitié à côté. Je crois qu’il vise.', { if: part('louche'), mood: 'ruse' }],
  ]),

  'ame.bunta.ambiance': rue('ame.bunta', [
    ['hero', 'Jolie clochette.'],
    ['ame.bunta', 'Une omelette ? Jamais de la vie ! C’est une clochette !', { mood: 'colère' }],
    ['hero', 'C’est ce que je dis.'],
    ['ame.bunta', 'Samedi ? Elle sera prête samedi, oui !', { mood: 'joie' }],
    ['ame.bunta', 'Une par enfant, une note par rue ! Si un gosse se perd dans la brume, je l’entends tout de suite ! Enfin, les autres l’entendent.'],
    ['ame.bunta', 'Et qu’on arrête de crier dans mon tuyau ! Je n’ai pas de carottes !', { if: { flag: 'ame.bec' }, mood: 'colère' }],
    ...tambour,
  ], [
    ['ame.bunta', 'Je ne pleure pas ! C’est la vapeur !', { mood: 'peine' }],
    ['hero', 'Quelle vapeur ?'],
    ['ame.bunta', 'Ma sœur ? Elle pleure aussi, merci !', { mood: 'peine' }],
    ['ame.bunta', 'Je tape à côté, à cette heure-ci. Mes gouttières du soir sont toutes tordues. Ce sont les seules qu’on me redemande !'],
  ], [
    ['ame.bunta', 'Il paraît que la ville est devenue silencieuse ! Première nouvelle !', { mood: 'joie' }],
    ['ame.bunta', 'On m’a commandé quarante et une clochettes. Sans parapluie. J’ai demandé quelles notes. On m’a dit de choisir.', { mood: 'doute' }],
    ['ame.bunta', 'J’ai choisi fort !', { mood: 'peine' }],
    ...tambour,
  ]),

  'ame.daigen.ambiance': rue('ame.daigen', [
    ['ame.daigen', 'Je ne serre pas la main. La dernière que j’ai serrée, c’était une poignée de porte. En fer.', { mood: 'doute' }],
    ['ame.daigen', 'Dix-neuf bouches, soixante bols. Et je les ai comptés en faisant attention, aujourd’hui.', { if: { flag: 'ame.halles' }, mood: 'doute' }],
    ['ame.daigen', 'Assieds-toi là. Mange. Ça me fera une erreur de moins à remettre dans la pile.'],
  ], [
    ['ame.daigen', 'Recule un peu. Quand je renifle, les caisses du bas s’inquiètent.', { mood: 'peine' }],
    ['ame.daigen', 'Les gars se mettent dos à dos, à cette heure-ci. Personne ne voit personne, et personne ne tombe. C’est venu tout seul.', { mood: 'peine' }],
  ], [
    ['ame.daigen', 'On va lire des noms, à la grande halle. C’est moi qui lis. Je parle trop bas, alors je m’entraîne devant les sacs de riz.', { if: { not: lus }, mood: 'peur' }],
    ['ame.daigen', 'Les quarante et un bols sont restés au mur, retournés, à cause de la poussière. À midi, je compte. Soixante. Je n’ai plus rien à corriger.', { if: lus }],
    ['ame.daigen', 'Dame Shizu vient à midi pile, avec son bol. Je dis non. Hier, j’ai dit « pas encore ». Je ne sais pas d’où c’est sorti.', { if: part('servir'), mood: 'doute' }],
    ['ame.daigen', 'Dame Shizu est contre le mur, debout. J’ai servi toute la file, et j’avais la louche qui tremblait. Une louche !', { if: part('debout'), mood: 'colère' }],
    ['ame.daigen', 'J’ai servi Dame Shizu. À la louche tordue. Je n’ai pas dit pardon. Enfin, pas tout de suite.', { if: part('louche'), mood: 'doute' }],
    ['ame.daigen', 'Aux bains, je paie toujours deux entrées. La dame a fini par sortir deux serviettes. Sans rien dire. Elle a choisi la plus grande.', { if: { done: 'ame.casiers' }, mood: 'joie' }],
  ]),

  'ame.yae.ambiance': rue('ame.yae', [
    ['ame.yae', 'Pousse-toi. Tu me fais de la lumière.', { if: { not: { hour: 2 } }, mood: 'épuisé' }],
    ['hero', 'Ça, c’est le jour.', { if: { not: { hour: 2 } } }],
    ['ame.yae', 'Pousse-le aussi.', { if: { not: { hour: 2 } }, mood: 'épuisé' }],
    ['ame.yae', 'La nuit, tu peux me parler normalement. Non. Moins fort que normalement.', { if: { hour: 2 } }],
    ['ame.yae', 'Si tu ranges quoi que ce soit en passant, je le saurai. Je retrouve tout. Le dernier qui a fait des piles, on le cherche encore.', { mood: 'ruse' }],
    ['ame.yae', 'Depuis ta visite, il y a une trace de botte sur le registre des naissances. Je l’ai datée, mesurée et classée. À B.', { if: { done: 'ame.annexe' }, mood: 'ruse' }],
  ], [
    ['ame.yae', 'Depuis la tour, on les voit s’arrêter tous ensemble. Ils posent ce qu’ils ont dans les mains, doucement, comme si quelqu’un dormait à côté.', { mood: 'peine' }],
    ['ame.yae', 'Moi, j’ai un seau. Il est écrit « fuite » dessus. C’est pour les inspecteurs.', { mood: 'peine' }],
  ], [
    ['ame.yae', 'Je dors la nuit, maintenant. Comme les gens. C’est une catastrophe : le jour, ils sont tous là, et ils me parlent.', { mood: 'colère' }],
    ['ame.yae', 'L’eau a mélangé tout le rez-de-chaussée. Les actes de naissance avec les menus. C’est le plus beau classement que j’aie jamais vu.', { mood: 'joie' }],
    ['ame.yae', 'Le héron est passé rendre une botte. Elle n’est pas à nous. Je l’ai rangée à son nom.', { if: { done: 'ame.heron' }, mood: 'ruse' }],
  ]),

  'ame.tetsu.ambiance': rue('ame.tetsu', [
    ['ame.tetsu', 'Article 5 : le visiteur circule à droite.', { if: novice }],
    ['hero', 'La passerelle fait deux planches.', { if: novice }],
    ['ame.tetsu', 'Alors sur la planche de droite. À droite.', { if: novice }],
    ['ame.tetsu', 'Article 18 : tout galon est salué. Je salue. Article 19 : il rend le salut. J’attends.', { if: galon }],
    ['ame.tetsu', 'Article 44 : on ne contrôle pas un insigne de ce rang. Votre sac, s’il vous plaît. J’ai toujours trouvé l’article 44 imprudent.', { if: insigne, mood: 'ruse' }],
    ['ame.tetsu', 'L’article 9 exige deux gardes par ronde. J’ai deux lanternes. De loin, le règlement est respecté.'],
    ['ame.tetsu', 'Article 17 : l’agent battu rédige son rapport. J’ai écrit « a glissé ». Trois fois.', { if: { done: 'ame.annexe' }, mood: 'doute' }],
    ['ame.tetsu', 'Article 40 : aucun animal dans la chaudière. Je certifie n’avoir pas vu un chat. J’en ai vu onze.', { if: { flag: 'ame.chats' }, mood: 'ruse' }],
    lanterne,
  ], [
    ['ame.tetsu', 'Article 26 : un garde ne pleure pas en service. Je demande donc vingt minutes de pause. Je me les accorde.', { mood: 'peine' }],
    ['ame.tetsu', 'Tenez la seconde lanterne. Si, prenez-la. Elle n’aime pas qu’on la pose par terre.', { mood: 'peine' }],
  ], [
    ['ame.tetsu', 'L’article 26 ne sert plus. Il me reste vingt minutes par soir. Je les passe sur un banc, avec la lanterne. Rien ne l’interdit, j’ai vérifié.'],
    ['ame.tetsu', 'On m’envoie enfin un collègue. Je lui ai expliqué que la place était prise. Il marche derrière. Il est très correct.', { mood: 'joie' }],
    ['ame.tetsu', 'Et l’article 44 dit que je vous dois le passage. Passez donc. Lentement, on n’a pas souvent de visite.', { if: insigne }],
    lanterne,
  ]),

  'ame.nagi.ambiance': rue('ame.nagi', [
    ['ame.nagi', 'Deux ryôs la traversée. Trois, tu as regardé ma barque de travers.', { if: novice, mood: 'ruse' }],
    ['ame.nagi', 'Un galon, toi ? Ils les donnent avec le riz, maintenant.', { if: galon, mood: 'ruse' }],
    ['ame.nagi', 'Assieds-toi devant. De profil. Ça fait venir le client.', { if: galon }],
    ['ame.nagi', 'Dame Shizu veut que je t’appelle Excellence. Excellence, écope.', { if: insigne, mood: 'ruse' }],
    ['ame.nagi', 'On fait la course jusqu’à la grue ? Je pars. J’y suis. J’ai gagné.', { mood: 'joie' }],
    ['hero', 'Tu n’as pas bougé.'],
    ['ame.nagi', 'Toi non plus. On est à égalité, donc c’est moi.', { mood: 'ruse' }],
  ], [
    ['ame.nagi', 'Regarde ailleurs. Et parle ! Récite le prix du poisson, n’importe quoi. Je supporte pas d’entendre une ville entière renifler.', { mood: 'peine' }],
    ['hero', 'Carpe, six. Anguille, neuf.'],
    ['ame.nagi', 'Neuf ? Les voleurs. Continue.', { mood: 'peine' }],
  ], [
    ['ame.nagi', 'Dame Shizu m’interdit de raconter qu’on a repêché l’armoire avant son propriétaire. Donc voilà : on a repêché l’armoire avant son propriétaire.', { mood: 'ruse' }],
    ['ame.nagi', 'Et le soir, c’est calme. C’est affreux. On entend les poissons réfléchir.', { mood: 'peur' }],
    ['ame.nagi', 'Je transporte des gens pour rien, juste pour qu’ils toussent. Monte. Tousse.', { mood: 'ruse', if: { not: insigne } }],
    ['ame.nagi', 'Je t’emmène pour rien, Excellence. Tu montres l’insigne, et moi je passe les écluses sans payer. Ça s’appelle une escorte.', { mood: 'ruse', if: insigne }],
    ['ame.nagi', 'J’apprends à nager. Je sais déjà faire la pierre. Si tu le répètes, je la fais sur toi.', { if: { done: 'ame.poissons' }, mood: 'ruse' }],
  ]),

  'ame.hibari.ambiance': rue('ame.hibari', [
    ['ame.hibari', 'Exercice. Un élève a six flaques et un seul pantalon. Combien de flaques avant que sa mère vienne me voir ?'],
    ['hero', 'Une.'],
    ['ame.hibari', 'Exact. Les autres répondent trois. Ils n’ont pas rencontré la mère.', { mood: 'ruse' }],
    ['ame.hibari', 'Je suis très calme. Quelqu’un a sculpté ma dernière craie en forme de poisson. C’est un beau poisson. Je suis très calme.', { mood: 'colère' }],
  ], [
    ['ame.hibari', 'On inspire en comptant quatre. On souffle en comptant quatre. Ça n’arrête rien. Ça fait réviser le quatre.', { mood: 'peine' }],
    ['ame.hibari', 'Les petits me tendent des mouchoirs pliés en bateaux. Comment veux-tu que je me mouche dans un bateau ? Il y a un capitaine dessiné.', { mood: 'peine' }],
  ], [
    ['ame.hibari', 'Il me reste un trou dans l’emploi du temps, entre calcul et goûter. J’ai écrit « rien ». Ils ont adoré. J’en ai trois qui demandent des devoirs de rien.', { mood: 'joie' }],
    ['ame.hibari', 'Nouvelle dictée : chacun apporte un prénom que sa famille vient de retrouver. Je corrige l’orthographe. Je m’arrête souvent pour tailler ma craie.', { if: lus, mood: 'peine' }],
  ]),

  'ame.kinta.ambiance': rue('ame.kinta', [
    ['ame.kinta', 'Pardon. C’est pour votre boucle de ceinture. Ah non, elle est en fer. Pardon.', { mood: 'peur' }],
    ['hero', 'Tu étais en train de me voler ?'],
    ['ame.kinta', 'J’étais en train de m’excuser. Je n’arrive jamais à la suite.', { mood: 'épuisé' }],
  ], [
    ['ame.kinta', 'C’est la meilleure heure pour voler, personne ne voit rien. Moi non plus. Hier, j’ai volé une passoire. C’était la mienne.', { mood: 'peine' }],
  ], [
    ['ame.kinta', 'Je rapporte tout ce que j’ai pris. C’est beaucoup plus dur. Il faut rentrer chez les gens, et cette fois ils se réveillent.', { mood: 'épuisé' }],
    ['ame.kinta', 'Hier, une dame m’a surpris en train de reposer son robinet. Elle m’a fait réparer l’évier. J’ai dit pardon, elle a dit merci. On était gênés tous les deux.', { mood: 'joie' }],
  ]),

  'ame.accordeur.ambiance': { who: 'accordeur', start: [{ if: porter, to: 'inconnu' }, 'a'], nodes: {
    inconnu: { say: inconnu.accordeur },
    a: {
      say: [
        ['accordeur', 'Merci de descendre jusqu’ici. Prenez garde à la dernière marche, elle n’a pas l’habitude qu’on la voie.'],
        ['accordeur', 'Je lis chaque nom deux fois. Une fois pour la cloche. Une fois au cas où quelqu’un passerait là-haut, sur la margelle, avec son panier.'],
        ['accordeur', 'J’ai ôté la cire de mes oreilles. Figurez-vous que je tousse. Dix ans que je dérange, et personne ne m’a rien dit.', { mood: 'doute' }],
        ['hero', 'Un mardi, vous avez aussi éternué.', { if: { flag: 'ame.eternue' } }],
        ['accordeur', 'Deux minutes de retard. Toute une ville debout avec son mouchoir. J’y pense encore. Merci de ne pas l’ébruiter.', { if: { flag: 'ame.eternue' }, mood: 'peine' }],
        ['accordeur', 'Hisa ne descend pas. Elle a changé la mèche de ma lampe depuis le bord, avec une perche. Cela lui a pris quatre heures. J’ai fait semblant de dormir.', { if: { not: { done: 'liens.hisa' } }, mood: 'peine' }],
        ['accordeur', 'Hisa vient un jour sur deux. L’autre jour, elle cogne trois fois sur le tuyau, pour que je sache bien qu’elle ne vient pas.', { if: { done: 'liens.hisa' }, mood: 'joie' }],
      ],
    },
  } },
  'ame.accordeur.digue': { who: 'accordeur', start: [{ if: porter, to: 'inconnu' }, 'a'], nodes: {
    inconnu: { say: inconnu.digue },
    a: {
      say: [
        ['accordeur', 'Asseyez-vous, je vous en prie. Cette pierre n’est à personne, je me suis renseigné.'],
        ['accordeur', 'Il y a neuf canards le matin, sept le soir. Merci de me l’avoir demandé.'],
        ['hero', 'Je n’ai rien demandé.'],
        ['accordeur', 'Non. Personne. Je m’exerce, pour le jour où cela arrivera.', { mood: 'doute' }],
        ['accordeur', 'Une petite fille parie chaque matin que je serai parti. Elle perd, et elle me donne une bille. J’en ai onze. Je n’ai jamais rien possédé d’aussi encombrant.', { mood: 'joie' }],
        ['accordeur', 'La soupe d’hier était salée. Un peu. J’ai lavé le bol deux fois. Je ne savais plus quoi faire de mes mains.', { if: { done: 'liens.hisa' }, mood: 'peine' }],
      ],
    },
  } },

  // Sur la route. Une seule fois chacune, au campement ou sur le pont d'un bateau : ne rien dire qui trahisse l'un ou l'autre.
  'ame.route.oubli': { who: 'takeru', road: true, if: { all: [{ flag: 'coeur.oubli' }, { not: 'liens.takeru.retour' }] }, start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'Toi, là. Tu prends la couverture de gauche. Elle a un trou. Je préviens, vu qu’on ne se connaît pas.', { if: { not: 'guerre.rives' } }],
        ['takeru', 'Tu prends la couverture de gauche. Elle a un trou. Je préviens, vu qu’on se connaît depuis une bataille.', { if: { flag: 'guerre.rives' } }],
        ['hero', 'Je sais. Au niveau du pied.'],
        ['takeru', 'Comment tu sais ça ?', { mood: 'doute' }],
        ['hero', 'Tu me la refiles à chaque voyage.'],
        ['takeru', 'Ça ne me ressemble pas.'],
        ['takeru', 'Si. Ça me ressemble beaucoup.', { mood: 'peur' }],
        ['takeru', 'J’ai pensé au gingembre, ce soir. J’étais tout fier. Je me suis retourné pour le dire à quelqu’un.', { if: { is: ['ame.soupe', 'finie'] }, mood: 'peine' }],
        ['takeru', 'Ce soir, j’ai fouillé la carotte avant de servir. Pas d’aiguille. J’étais tout fier. Je me suis retourné pour le dire à quelqu’un.', { if: { is: ['ame.soupe', 'fouillee'] }, mood: 'peine' }],
      ],
      pick: [
        { text: 'On se battait souvent. Je gagnais.', to: 'gagner' },
        { text: 'Raconte-moi Takeru. J’ai toute la nuit.', to: 'liste' },
      ],
    },
    gagner: {
      say: [
        ['takeru', 'Alors là, je suis sûr que tu mens.', { mood: 'colère' }],
        ['hero', 'Sûr comment ?'],
        ['takeru', 'Sûr comme quelqu’un qui a vérifié souvent.', { mood: 'doute', shot: 'close' }],
      ],
      to: 'fin', do: [{ set: ['ame.presentations', 'gagner'] }, { bond: ['takeru', 1] }],
    },
    liste: {
      say: [
        ['takeru', 'Courageux. Rapide. Modeste. Il y a onze qualités, je ne les donne qu’aux gens importants.', { mood: 'ruse' }],
        ['hero', 'Dommage.'],
        ['takeru', 'Douze. J’oubliais « facile à convaincre ». Installe-toi.', { mood: 'joie' }],
      ],
      to: 'fin', do: [{ set: ['ame.presentations', 'liste'] }, { bond: ['takeru', 1] }],
    },
    fin: {
      say: [
        ['takeru', 'Donne cette couverture. Prends la mienne. Ne discute pas, je n’ai aucune raison de faire ça et ça m’énerve.', { mood: 'colère' }],
      ],
    },
  } },
  'ame.route.toile': { who: 'rino', road: true, if: { all: [{ flag: 'feuille.routes' }, { not: 'ame.parapluie' }] }, start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Tu as dormi.'],
        ['hero', 'C’est le principe.'],
        ['rino', 'Non. D’habitude, tu fais semblant jusqu’à minuit, puis tu comptes les sacs. Je le sais, je les compte avant toi.', { mood: 'ruse' }],
        ['rino', 'Il s’est mis à pleuvoir sur la toile. Trois gouttes, et tu ronflais.'],
        ['hero', 'Je ne ronfle pas.'],
        ['rino', 'Quelque chose a répondu, dehors. Vous aviez l’air d’accord.', { mood: 'joie' }],
      ],
      pick: [
        { text: '[Lui parler du papier huilé]', to: 'papier' },
        { text: 'C’était la fatigue.', to: 'fatigue' },
      ],
    },
    papier: {
      say: [
        ['hero', 'J’ai un seul souvenir d’avant. La pluie sur du papier huilé, et une odeur de colle.'],
        ['rino', 'Quelle colle ?'],
        ['hero', 'Je te raconte mon enfance et tu demandes la colle.'],
        ['rino', 'Colle de riz, colle d’os, colle de poisson. Ça fait trois métiers et trois rues où chercher. Tu voulais que je te tapote l’épaule ?', { mood: 'doute' }],
      ],
      to: 'fin', do: [{ set: ['ame.colle', 'dit'] }, { bond: ['rino', 1] }],
    },
    fatigue: {
      say: [
        ['rino', 'Bien. La prochaine fois qu’il pleut, je te réveille et on vérifie.'],
        ['hero', 'Ne fais pas ça.', { mood: 'peur' }],
        ['rino', 'Tu vois, ça, c’était une réponse.'],
      ],
      to: 'fin', do: { set: ['ame.colle', 'tait'] },
    },
    fin: { say: [['rino', 'Rendors-toi. J’ai laissé un coin de toile mal tendu, au-dessus de toi. Il goutte. C’est exprès.', { shot: 'close' }]] },
  } },
  'ame.route.gamelle': { who: 'takeru', road: true, if: { all: [{ flag: 'feuille.routes' }, { not: 'coeur.oubli' }] }, start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'Asseyez-vous. J’ai cuisiné.', { mood: 'joie' }],
        ['rino', 'On a entendu. On a cru qu’on nous attaquait.'],
        ['hero', 'C’est quoi, ce fil, dans mon bol ?'],
        ['takeru', 'De la nouille.'],
        ['hero', 'Elle a un nœud.'],
        ['takeru', 'C’est de la nouille faite main.', { mood: 'ruse' }],
        ['rino', 'C’est mon fil à recoudre. Takeru, où est l’aiguille ?', { mood: 'peur' }],
        ['takeru', 'Mangez lentement.', { mood: 'peur' }],
      ],
      pick: [
        { text: '[Vider le bol, lentement]', to: 'vider' },
        { text: '[Fouiller la marmite]', to: 'fouiller' },
      ],
    },
    vider: {
      say: [
        ['takeru', 'Tu as fini ? Même le fond ? Moi, le fond, je n’ai pas pu.', { mood: 'doute' }],
        ['hero', 'C’était chaud.'],
        ['takeru', 'Chaud. Je prends. Rinô, note « chaud ».', { mood: 'joie' }],
      ],
      to: 'fin', do: [{ set: ['ame.soupe', 'finie'] }, { bond: ['takeru', 1] }],
    },
    fouiller: {
      say: [
        ['rino', 'Je l’ai. Elle était dans la carotte.'],
        ['takeru', 'C’est pour qu’elle se tienne droite.'],
        ['rino', 'J’ai recousu un genou avec cette aiguille mardi. Bon appétit.', { mood: 'ruse' }],
      ],
      to: 'fin', do: [{ set: ['ame.soupe', 'fouillee'] }, { bond: ['rino', 1] }],
    },
    fin: {
      say: [
        ['takeru', 'Il manquait le gingembre. Les soirs de pluie, chez moi, on en mettait. J’y ai pensé tout le long, et puis j’ai cherché un couvercle.', { mood: 'peine' }],
        ['rino', 'Demain, tu épluches. Juste éplucher. On te dira à la fin ce que c’était.'],
      ],
    },
  } },
  'ame.route.veille': { who: 'kaede', road: true, if: { flag: 'feuille.routes' }, start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'C’est mon tour de garde.'],
        ['kaede', 'Je sais.'],
        ['hero', 'Depuis une heure.'],
        ['kaede', 'Je sais aussi.'],
        ['kaede', 'J’écoute qui dort. Rinô siffle. Takeru s’arrête, puis repart comme s’il venait de gagner.', { mood: 'ruse' }],
        ['hero', 'Et moi ?'],
        ['kaede', 'Toi, on n’entend rien. C’est pour toi que je me lève.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Je peux tousser de temps en temps.', to: 'tousser' },
        { text: 'Dormez. Je compte à votre place.', to: 'compter' },
      ],
    },
    tousser: {
      say: [
        ['kaede', 'Deux fois par nuit. Pas plus, je m’inquiéterais.'],
        ['hero', 'Je plaisantais.'],
        ['kaede', 'Pas moi.'],
      ],
      to: 'fin', do: [{ set: ['ame.veille', 'tousse'] }, { bond: ['kaede', 1] }],
    },
    compter: {
      say: [
        ['kaede', 'On commence par celui qui dort le plus loin. On touche les sacs, pas les gens. Et on se compte à la fin. Tout le monde oublie la fin.'],
        ['hero', 'Vous aussi ?'],
        ['kaede', 'Dix ans que je trouve un de moins.', { mood: 'épuisé' }],
      ],
      to: 'fin', do: [{ set: ['ame.veille', 'compte'] }, { bond: ['kaede', 1] }],
    },
    fin: { say: [['kaede', 'Il reste du thé. Il est mauvais. Je l’ai fait pour tenir debout.']] },
  } },
  'ame.route.gout': { who: 'rino', road: true, if: { all: [{ done: 'ame.arrivee' }, { not: apres }] }, start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'J’ai pleuré, dans leur ville, à la tombée du jour. Vingt minutes. Je n’étais pas triste, j’avais faim.', { mood: 'doute' }],
        ['rino', 'Alors j’ai goûté.'],
        ['hero', 'Tu as goûté tes larmes ?'],
        ['rino', 'Je soigne des gens. Les miennes sont normales. Celles de Takeru sont trop salées, il mange n’importe quoi.'],
        ['hero', 'Il s’est laissé faire ?'],
        ['rino', 'Il jure que c’était la pluie. J’ai goûté la pluie aussi.', { mood: 'ruse' }],
        ['rino', 'Ce qui m’embête, c’est mon bras. Ma main l’a tenu tout du long. Là, sur la vieille cicatrice. Comme on tient quelqu’un dans la foule.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Moi, je n’ai rien senti du tout.', to: 'rien' },
        { text: '[Poser ta main à côté de la sienne]', to: 'main' },
      ],
    },
    rien: { say: [['rino', 'J’ai vu. Tes yeux étaient secs et tes mains tremblaient. Les autres, c’était l’inverse.', { mood: 'doute' }]], to: 'fin', do: { set: ['ame.gout', 'rien'] } },
    main: {
      say: [
        ['rino', 'Tu as les doigts gelés. C’est un avis de soigneuse.'],
        ['hero', 'Je l’enlève ?'],
        ['rino', 'Je n’ai rien prescrit.'],
      ],
      to: 'fin', do: [{ set: ['ame.gout', 'main'] }, { bond: ['rino', 1] }],
    },
    fin: { say: [['rino', 'Si ça me reprend, compte les minutes. Je veux savoir combien on me prend, et pour qui.', { mood: 'colère' }]] },
  } },
  'ame.route.averse': { who: 'takeru', road: true, if: { all: [{ item: 'parapluie-dix' }, complet] }, start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'Ouvrez votre parapluie si vous voulez. Moi, la pluie, je l’ignore. Elle finit par se lasser.', { mood: 'ruse' }],
        ['rino', 'Tu as de l’eau dans les oreilles.'],
        ['takeru', 'Pardon ?'],
        ['rino', 'Voilà.', { mood: 'joie' }],
        ['hero', 'Il y a de la place.'],
        ['takeru', 'Je me rapproche pour garder ton côté droit. C’est tactique.'],
        ['rino', 'Fais voir ce manche. Il est à ta main, au doigt près. Qui a pris tes mesures ?', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Personne. C’est une erreur.', to: 'erreur' },
        { text: 'Quelqu’un qui se trompe depuis dix ans.', to: 'dix' },
      ],
    },
    erreur: { say: [['rino', 'Une erreur poncée trois fois, et vernie.', { mood: 'doute' }], ['takeru', 'Moi, mes erreurs, je ne les ponce pas.'], ['rino', 'On a mangé, on sait.', { mood: 'ruse' }]], to: 'fin', do: [{ set: ['ame.mesures', 'erreur'] }, { bond: ['rino', 1] }] },
    dix: {
      say: [
        ['takeru', 'Dix ans ? Moi, au bout de deux, j’arrête.'],
        ['rino', 'Toi, au bout de deux, tu dis que c’est un style.', { mood: 'ruse' }],
      ],
      to: 'fin', do: [{ set: ['ame.mesures', 'dix'] }, { bond: ['takeru', 1] }],
    },
    fin: {
      say: [
        ['takeru', 'Il fuit, ton parapluie.'],
        ['hero', 'Tu es encore dehors, Takeru.'],
        ['takeru', 'Ah. Alors poussez-vous.', { mood: 'épuisé' }],
      ],
    },
  } },
  'ame.route.chambre': { who: 'kaede', road: true, if: { flag: 'ame.sait' }, start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Tu as toussé deux fois, hier. J’ai dormi.', { if: { is: ['ame.veille', 'tousse'] } }],
        ['kaede', 'Hier, tu as compté tout le monde sauf toi. J’ai ajouté un.', { if: { is: ['ame.veille', 'compte'] } }],
        ['kaede', 'Ton sac est trop léger. J’y mets la marmite.'],
        ['hero', 'On en a déjà une.'],
        ['kaede', 'Celle-ci, il faudra la rapporter au relais.', { mood: 'ruse' }],
        ['hero', 'J’ai trouvé une chambre, là-bas.'],
        ['kaede', 'Elle est bien ?'],
        ['hero', 'Le lit m’arrive au genou.'],
        ['kaede', 'Je mets aussi la corde.', { mood: 'peine', shot: 'close' }],
        ['kaede', 'La tienne, je ne peux pas la louer. Il y a une fuite.'],
        ['hero', 'Depuis quand ?'],
        ['kaede', 'Je la fais en rentrant.'],
      ],
      pick: [
        { text: 'Je ne sais plus laquelle est chez moi.', to: 'chemise' },
        { text: 'Il y a mon nom, sur la clé du relais ?', to: 'dos' },
      ],
    },
    chemise: { say: [['kaede', 'Laisse une chemise dans chacune. Ici, il y a déjà onze chaussettes. Aucune ne va avec une autre, je les garde quand même.']], to: 'fin', do: [{ set: ['ame.cle', 'chemise'] }, { bond: ['kaede', 1] }] },
    dos: {
      say: [
        ['kaede', 'Un numéro. Le nom est au dos.'],
        ['hero', 'Depuis quand ?'],
        ['kaede', 'Dix ans. On lit toujours le dos d’un envoi. C’est la première chose que je t’ai apprise.', { mood: 'peine' }],
      ],
      to: 'fin', do: [{ set: ['ame.cle', 'dos'] }, { bond: ['kaede', 2] }],
    },
    fin: { say: [['kaede', 'Soulève, pour voir.'], ['hero', 'Je n’y arrive pas.'], ['kaede', 'Bien.', { mood: 'calme' }]] },
  } },
  'ame.route.boulettes': { who: 'rino', road: true, if: { flag: 'ame.choix' }, start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Quelqu’un a glissé un paquet dans mon sac. Huit boulettes de riz et un mot : « Pour la route. » Le point est souligné.'],
        ['hero', 'C’est Sanae.'],
        ['rino', 'Sept sont identiques. La huitième est grosse comme un pied.'],
        ['hero', 'Ça, c’est Kôsei.', { mood: 'joie' }],
        ['rino', 'L’homme qui se trompe depuis dix ans. Toujours vers le haut, je note.', { if: { is: ['ame.mesures', 'dix'] }, mood: 'ruse' }],
        ['rino', 'Encore une erreur, je suppose. Celle-là aussi, quelqu’un l’a arrondie trois fois.', { if: { is: ['ame.mesures', 'erreur'] }, mood: 'ruse' }],
        ['rino', 'Le mot est collé au riz. C’était donc la colle de riz. J’avais parié sur l’os.', { if: { is: ['ame.colle', 'dit'] }, mood: 'doute' }],
        ['rino', 'Il a plu, la nuit dernière. À la troisième goutte, tu ronflais. Je n’ai réveillé personne.', { if: { is: ['ame.colle', 'tait'] } }],
        ['rino', 'Au dos du mot, il y a ton nom. Sanae a appuyé si fort qu’on le lit aussi de l’autre côté.', { if: { is: ['ame.cle', 'dos'] } }],
        ['hero', 'On lit toujours le dos.', { if: { is: ['ame.cle', 'dos'] } }],
        ['rino', 'Donne tes mains. Encore gelées. Prends la grosse, elle se tient à deux mains.', { if: { is: ['ame.gout', 'main'] } }],
        ['rino', 'Tes mains ne tremblent plus. J’ai vérifié pendant que tu mâchais.', { if: { is: ['ame.gout', 'rien'] } }],
      ],
      pick: [
        { text: 'Ils savent. On fait connaissance.', if: dit, to: 'savent' },
        { text: 'Ils ne savent pas. Ils vont bien.', if: tait, to: 'ignorent' },
        { text: 'Mange, ça va refroidir.', to: 'mange' },
      ],
    },
    savent: {
      say: [
        ['rino', 'Et pourquoi huit ?'],
        ['hero', 'Elle a demandé combien de gens me surveillaient, en route. J’ai dit trois.'],
        ['rino', 'Tu as compté Takeru. Elle va croire qu’on est débordés.', { mood: 'joie' }],
      ],
      to: 'fin', do: { bond: ['rino', 1] },
    },
    ignorent: {
      say: [
        ['rino', 'Huit boulettes, pour quelqu’un qui a loué une chambre.'],
        ['hero', 'C’est une maison sérieuse.'],
        ['rino', 'Oui. Mâche.', { mood: 'peine' }],
      ],
      to: 'fin', do: { bond: ['rino', 1] },
    },
    mange: {
      say: [
        ['rino', 'C’est du riz d’hier. Tu changes de sujet avec du riz froid.'],
        ['hero', 'Ça marche ?'],
        ['rino', 'Avec moi, toujours.', { mood: 'ruse' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['rino', 'Il en reste une.'],
        ['hero', 'La dernière est pour toi. C’est ta règle.'],
        ['rino', 'J’ai mal au ventre. Depuis trois secondes. Prends-la avant que ça passe.', { shot: 'close' }],
      ],
    },
  } },
  'ame.route.silence': { who: 'hisa', road: true, if: fini, start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'C’est quoi, ce bruit ?', { mood: 'peur' }],
        ['hero', 'Quel bruit ?'],
        ['hisa', 'Voilà. Celui-là. Il dure depuis le coucher du soleil.'],
        ['hero', 'Il ne pleut pas, Hisa.'],
        ['hisa', 'Et les gens dorment, avec ça ?', { mood: 'peur' }],
        ['hisa', 'J’ai ouvert mon parapluie, par politesse. Il ne se passe rien dessous.', { mood: 'doute' }],
        ['hero', 'Regarde plutôt en haut. Tu as déjà vu des étoiles ?'],
        ['hisa', 'Évidemment. On en a eu trois, un mardi.', { mood: 'joie' }],
      ],
      pick: [
        { text: '[Faire goutter ta gourde dans la gamelle]', to: 'goutte' },
        { text: 'Il a une note, ce silence ?', to: 'coeur' },
      ],
    },
    goutte: {
      say: [
        ['hisa', 'Moins vite. Là. Un sol. C’est la gouttière de ma cabane !', { mood: 'joie' }],
        ['hisa', 'Tu vas tenir comme ça toute la nuit ?'],
        ['hero', 'Jusqu’à ce que tu ronfles.'],
        ['hisa', 'Je ronflerai en sol, alors. Par correction.', { mood: 'épuisé' }],
      ],
      to: 'fin', do: [{ set: ['ame.silence', 'goutte'] }, { bond: ['hisa', 1] }],
    },
    coeur: {
      say: [
        ['hisa', 'Aucune, c’est très mal élevé. Attends. Si. Ne bouge plus. C’est ton cœur. Il a un clapet qui traîne.'],
        ['hisa', 'Je veux dire, je suis contente qu’il soit là. Le cœur. Et ce qu’il y a autour.', { mood: 'peur' }],
        ['hero', 'Celle-là était presque bien.'],
        ['hisa', 'C’est le clapet qui m’a déconcentrée.', { mood: 'ruse' }],
      ],
      to: 'fin', do: [{ set: ['ame.silence', 'coeur'] }, { bond: ['hisa', 1] }],
    },
    fin: { say: [['hisa', 'Demain, j’écris à mes tuyaux. Je leur dirai que dehors, c’est très grand et que personne ne s’occupe du plafond.', { mood: 'joie' }]] },
  } },
  'ame.route.couvercle': { who: 'hisa', road: true, if: { all: [fini, complet] }, start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'Rinô, c’est un mi bien tendu. Votre Kaede, un la qui ne dépasse jamais.'],
        ['takeru', 'Et moi ? J’ai douze qualités, {nom} peut te les réciter.', { if: { is: ['ame.presentations', 'liste'] }, mood: 'ruse' }],
        ['takeru', 'Et moi ? Précise que je gagne. {nom} raconte le contraire.', { if: { is: ['ame.presentations', 'gagner'] }, mood: 'ruse' }],
        ['takeru', 'Et moi ? Sois franche. Je supporte très bien les compliments.', { if: { not: 'ame.presentations' }, mood: 'ruse' }],
        ['hisa', 'Toi, tu es un couvercle.'],
        ['takeru', 'C’est haut, comme note, couvercle ?', { mood: 'doute' }],
        ['hisa', 'Ça dépend d’où on le lâche.'],
        ['rino', 'Je l’aime beaucoup.', { mood: 'joie' }],
        ['hisa', 'Non, attends, je l’ai prise par le mauvais bout. Sans couvercle, tout le monde mange froid. C’est ça que je voulais dire en premier.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Elle a raison, on mange froid sans toi.', to: 'chaud' },
        { text: 'Lâche-le, qu’on entende la note.', to: 'chute' },
      ],
    },
    chaud: {
      say: [
        ['takeru', 'Vous êtes tous en train d’être gentils, là ?', { mood: 'peur' }],
        ['rino', 'Ça passera.'],
      ],
      to: 'fin', do: [{ set: ['ame.couvercle', 'chaud'] }, { bond: ['takeru', 1] }],
    },
    chute: {
      say: [
        ['takeru', 'On ne me lâche pas. J’ai un équilibre de…'],
        ['rino', 'Il est tombé.'],
        ['hisa', 'Si bémol ! Vous avez entendu comme il tient la note ?', { mood: 'joie' }],
      ],
      to: 'fin', do: [{ set: ['ame.couvercle', 'chute'] }, { bond: ['hisa', 1] }],
    },
    fin: { say: [['takeru', 'Couvercle. Vous me l’avez dit une fois, c’est la dernière. Et qui a laissé la soupe ouverte ?', { mood: 'colère' }]] },
  } },
}

export const quests = {}

export const secrets = {
  // Les docks.
  'ame.grue': {
    at: { ...L.grue, name: 'Crochet de la grue' }, name: 'En panne', do: { xp: 15 },
    text: 'Une pancarte pend à la grue : « En panne ». La grue marche très bien. Mais tout là-haut, sur le crochet, il y a un nid large comme une roue, bâti avec on ne sait quoi, et les dockers déchargent à la main depuis le printemps. Une seconde pancarte, minuscule, est tournée vers le nid : « Prenez votre temps. »',
  },
  'ame.course': {
    at: { ...L.barques, name: 'Planche aux scores' }, name: 'Cent soixante-dix à un', do: { xp: 15 },
    text: 'Sur la planche du ponton, Nagi tient les scores de ses courses. Nagi : cent soixante-dix. Les autres : un. La seule défaite est datée, et une petite écriture explique : « Il venait de perdre son chien. » La phrase a été barrée quatre fois, avec soin, de façon qu’on puisse encore la lire.',
  },
  'ame.crochets': {
    at: { ...L.quai, name: 'Septième porte du quai' }, name: 'Le crochet de trop', if: lus, do: { xp: 30 },
    text: 'Au crochet de trop, sur ce quai, on pendait un torchon, des clés, parfois le chat. Ce matin, les torchons ont disparu et le cuivre brille à toutes les portes. À la septième sèche un grand parapluie d’homme, ressorti d’une malle. Un mot est épinglé au manche : « Tu l’avais oublié, idiot. »',
  },
  // Les halles.
  'ame.reclamation': {
    at: { ...L.panneau, name: 'Bas du panneau' }, name: 'Réclamation', do: [{ xp: 25 }, { set: 'ame.eternue' }],
    text: 'Une plainte est punaisée sous les horaires : « Mardi, l’averse a commencé deux minutes en retard. J’étais au milieu de la halle avec mon mouchoir. J’ai eu l’air bête. » Le bureau des écluses a tamponné : « Sans objet. » Dessous, une troisième main, très droite, a écrit au crayon : « Pardon. J’ai éternué. »',
  },
  'ame.troisieme-bec': {
    at: { ...L.fontaine, name: 'Bec muet' }, name: 'Le troisième bec', do: [{ xp: 20 }, { set: 'ame.bec' }],
    text: 'Un bec donne l’eau froide, un autre l’eau tiède. Le troisième n’a jamais rien donné, alors les enfants y murmurent leurs secrets. Tu approches l’oreille. Quelqu’un avoue à l’instant un amour terrible pour une certaine Charlotte. Un long silence. Puis, du fond des tuyaux, une grosse voix répond : « Des carottes ? »',
  },
  // Le réservoir.
  'ame.boutons': {
    at: { ...L.margelle, name: 'Boutons de la margelle' }, name: 'Porte-bonheur', do: { xp: 25 },
    text: 'Ici, le premier jour de l’année, on jette un bouton dans le réservoir. Il paraît que ça porte chance. Il y en a des centaines contre la pierre, tous du même modèle : laiton, quatre trous, une petite ancre. Des boutons de veste de travail. En ville, tout le monde en a retrouvé un au fond d’un tiroir. Personne n’a retrouvé la veste.',
  },
  'ame.bottes': {
    at: { ...L.echelle, name: 'Dernière paire' }, name: 'Je repasserai', if: lus, do: { xp: 30 },
    text: 'Depuis que l’eau est descendue, les familles viennent chercher les bottes. Certaines repartent avec les bottes aux pieds, trop grandes, en claquant des talons. Il en reste une paire au pied de l’échelle. Quelqu’un l’a cirée. Un papier dépasse, d’une écriture trop grande : « Je repasserai. Aujourd’hui, elles sont lourdes. »',
  },
  // Les pompes.
  'ame.liste': {
    at: { ...L.cabane, name: 'Porte de la cabane' }, name: 'Phrases gentilles, à essayer', do: [{ xp: 20 }, { set: 'ame.fiches' }],
    text: 'Une liste est clouée à l’intérieur de la porte. « Phrases gentilles, à essayer. Un : tu es utile (non). Deux : tu es étanche (mal pris). Trois : tu me fais penser à un joint neuf (garder pour une grande occasion). » La quatrième est plus ancienne, d’une écriture d’enfant : « Reste. » À côté : « trop tard ».',
  },
  'ame.cadran': {
    at: { ...L.manometre, name: 'Dos du cadran' }, name: 'Relevés d’élève', if: apres, do: { xp: 30 },
    text: 'Au dos du cadran, quelqu’un a pris des notes au crayon. « Hisa, huit ans : tient la clé à deux mains. Dix ans : me corrige. Douze ans : a raison. Treize ans : n’a plus besoin de moi. » La dernière mesure est rayée, reprise, rayée encore. En dessous, plus petit : « Vérifier. J’ai pu mal lire. »',
  },
  // Les cheminées.
  'ame.banc': {
    at: { ...L.kiosque, name: 'Banc du kiosque' }, name: 'Contre la musique', do: { xp: 15 },
    text: 'Au dos d’un banc, on a gravé : « Réservé aux gens qui n’aiment pas la musique. » Il est installé au premier rang, avec un coussin. Dessous, une même main a noté tous les concerts depuis neuf ans. « Faux. » « Très faux. » « Pénible. » Le dernier avis date de cette semaine : « Insupportable. À jeudi. »',
  },
  'ame.chats': {
    at: { ...L.chaudiere, name: 'Dessus de la chaudière' }, name: 'Usure normale', do: [{ xp: 20 }, { set: 'ame.chats' }],
    text: 'Chaque nuit, quelqu’un règle cette chaudière un cran trop fort. On a mené trois enquêtes, sans trouver de coupable. La plaque du dessus est juste assez tiède pour un chat. Il y en a onze. Le rapport de la troisième enquête, signé Tetsu, conclut à une usure normale. Il est couvert de poils.',
  },
  // La tour.
  'ame.rideaux': {
    at: { ...L.gouttiere, name: 'Bout de la gouttière' }, name: 'Courrier du ciel', do: { xp: 20 },
    text: 'Le copiste du troisième étage envoie ses lettres d’amour à la lavandière par la longue gouttière. Il pleut, l’encre s’en va, et elle ne reçoit que des feuilles bleues. Il croit qu’elle ne répond pas par froideur. Lève la tête : à la fenêtre du lavoir, elle a cousu toutes les feuilles ensemble. Ça fait de très beaux rideaux.',
  },
  'ame.file': {
    at: { ...L.trouves, name: 'Cahier des réclamations' }, name: 'Objets retrouvés', if: lus, do: { xp: 25 },
    text: 'Le cahier du grenier était vide depuis des années. En deux jours, il s’est rempli. « Un peigne. J’ignore la couleur, je connais les cheveux. » « Une pipe. Elle me faisait tousser. » La dernière ligne dit : « Rien à réclamer. J’ai vu qu’il y avait la queue, je suis venu tenir compagnie aux gens. »',
  },
  // Les écluses.
  'ame.niveaux': {
    at: { ...L.puisard, name: 'Mur des crues' }, name: 'Hauteur d’eau', if: lus, do: { xp: 30 },
    text: 'Chaque crue a son trait sur ce mur, avec un commentaire. « Genoux. » « Ceinture. » Le plus frais dit : « Le chapeau de Tetsu. » Un trait vieux de dix ans n’a jamais rien eu à côté. Maintenant, on y lit à la craie : « Quarante et un. » La pluie l’efface chaque nuit. Chaque matin, c’est réécrit, jamais par la même main.',
  },
}
