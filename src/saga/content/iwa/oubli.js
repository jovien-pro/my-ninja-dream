// La fin « porter » : le nom du héros est passé dans la grande cloche. La ville de pierre se souvient de tout, sauf de lui.
// Personne ne le reconnaît, mais une main, un objet ou une habitude sait encore. Le héros, lui, n'a rien oublié.
// Sauf Dôgo : il est sourd, la grande cloche ne lui est pas entrée dans les oreilles. C'est le seul, dans tout le jeu.
// À ce moment-là, l'histoire de la ville est toujours finie (coeur/villes.js) et le poignet du héros est nu.
export const porter = { is: ['coeur.fin', 'porter'] }

const si = (fait, valeur) => ({ is: ['iwa.' + fait, valeur] })
const pas = (condition) => ({ not: condition })
const ouvert = si('choix', 'ouvrir')
const grave = si('choix', 'graver')

// Une scène sans choix : une liste de répliques. Les autres donnent leurs nœuds.
const scenes = {
  // Dans toute l'histoire, c'est lui qui demandait qu'on lui récite les noms. Cette fois, c'est lui qui récite.
  dogo: {
    a: {
      say: [
        ['dogo', 'Bassine.', { shot: 'close' }],
        ['hero', 'Tu sais qui je suis ?', { mood: 'peur' }],
        ['dogo', 'La grande cloche, je l’ai eue dans les genoux. Pas dans les oreilles.'],
        ['dogo', 'Toute la rue me demande qui tu es. J’ai dit : quelqu’un qui a faim. Assieds-toi.', { mood: 'ruse' }],
        ['dogo', 'Ton poignet ne fait plus rien. Avant, quand tu passais le portail, je voyais les chats se retourner.', { mood: 'peine' }],
        ['hero', 'Elle a fondu.'],
        ['dogo', 'Alors tape du pied en entrant. Je le sentirai.'],
      ],
      pick: [
        { text: 'Dis-moi mon nom. Le vrai.', to: 'nom' },
        { text: '[Lui prendre la main et écrire dedans]', to: 'paume' },
      ],
    },
    nom: {
      say: [
        ['dogo', '{nom}.'],
        ['hero', 'Encore.', { mood: 'peine' }],
        ['dogo', '{nom}. Je le dis bien ? Je l’ai seulement lu, tu sais. Jamais entendu.', { shot: 'close' }],
        ['hero', 'Tu le dis bien.'],
        ['dogo', 'Bon. Tu reviendras me le demander. Un matin sur deux, je préfère Bassine.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    paume: {
      say: [
        ['dogo', '« Merci. » Tu as oublié une lettre.', { mood: 'ruse' }],
        ['hero', 'J’ai la main qui tremble.'],
        ['dogo', 'Je sais. C’est pour ça que je ne te l’ai pas rendue.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['dogo', 'Regarde le mur, derrière toi. Les vivants, je les fais à la craie. Celui-là, je repasse dessus quand il pleut.'],
        ['dogo', 'Il est à la place de Nao. Tu avais frotté comme un cochon, on lit encore le N.', { if: { flag: 'iwa.nao.efface' }, mood: 'ruse' }],
        ['hero', 'Les autres vont le lire.'],
        ['dogo', 'C’est fait pour. Hier, Gôra est restée devant un bon moment. Elle m’a demandé combien il pesait.', { mood: 'doute' }],
        ['dogo', 'Tiens. La pomme. Je t’avais dit que j’en gardais une de trop.', { mood: 'joie', shot: 'close' }],
      ],
    },
  },

  // Sa main va toute seule à son épaule gauche quand elle a oublié quelqu'un. Elle connaît ce geste, maintenant.
  gora: {
    a: {
      say: [
        ['gora', 'Monte, caillou ! C’est gratuit pour les nouveaux !', { mood: 'joie' }],
        ['gora', 'Quarante-neuf kilos et…'],
        ['hero', 'Et rien. C’est juste.'],
        ['gora', 'Non. J’ai dit « et ». Je ne dis jamais « et » pour rien.', { mood: 'doute' }],
        ['gora', 'Regarde ma main. Elle est montée à l’épaule. Ça faisait longtemps.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Vous cherchez un mot.'],
        ['gora', 'La dernière fois, ce n’était pas un mot. C’était mon fils.', { mood: 'peine' }],
      ],
      pick: [
        { text: '[Siffler deux notes, fausses toutes les deux]', to: 'siffler' },
        { text: '[Prendre l’œuf qu’elle a mis de côté]', to: 'oeuf' },
      ],
    },
    siffler: {
      say: [
        ['gora', 'C’est faux !', { mood: 'joie' }],
        ['gora', 'C’est même faux exactement comme il faut. Qui t’a appris ça ?', { mood: 'doute' }],
        ['hero', 'Une dame qui chantait très mal.'],
        ['gora', 'Elle devait être bien, cette dame.', { mood: 'peine' }],
        ['gora', 'Et voilà, les mules sont parties. Laisse. Refais.', { shot: 'close' }],
      ],
    },
    oeuf: {
      say: [
        ['gora', 'Baveux. C’est infect, hein ?', { mood: 'ruse' }],
        ['hero', 'C’est infect.'],
        ['gora', 'Voilà !', { mood: 'joie' }],
        ['gora', 'Les gens, par politesse, ils disent que c’est bon. Toi, tu savais ce qu’il fallait répondre.', { mood: 'peine', shot: 'close' }],
      ],
    },
  },

  // Il a toujours mesuré la distance à laquelle on se tenait derrière lui.
  enju: {
    a: {
      say: [
        ['enju', 'Pardon. Reculez un peu. Non, avancez. Voilà. Un pas et demi.', { mood: 'doute' }],
        ['hero', 'C’est la bonne distance pour quoi ?'],
        ['enju', 'Pour vous. Je l’ai donnée sans sortir la règle. Je ne donne jamais rien sans sortir la règle.', { mood: 'peur' }],
        ['enju', 'Voilà, je la sors. Un pas et demi. Au millimètre.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: '[Retenir ta respiration]', to: 'souffle' },
        { text: '[T’éloigner d’un pas]', to: 'pas' },
      ],
    },
    souffle: {
      say: [
        ['enju', 'Dix. Onze. Douze.'],
        ['hero', 'J’ai encore de l’air.', { mood: 'ruse' }],
        ['enju', 'Non. J’ai posé la plume avant que vous respiriez. Je savais que ce serait douze.', { mood: 'peur', shot: 'close' }],
      ],
    },
    pas: {
      say: [
        ['enju', 'Ah non. Là, ça ne va plus du tout.', { mood: 'peur' }],
        ['hero', 'C’est un pas.'],
        ['enju', 'Justement ! La carte est fausse, tout d’un coup. Revenez, s’il vous plaît. C’est pour l’échelle.', { mood: 'peine', shot: 'close' }],
      ],
    },
  },

  // Elle tricotait une manche, longueur normale, sans dire pour qui.
  isuzu: {
    a: {
      say: [
        ['isuzu', 'Tendez le bras. L’autre. Au fait, qui êtes-vous ?'],
        ['hero', 'Un bras, apparemment.'],
        ['isuzu', 'J’ai tricoté une manche de longueur normale. Je n’ai personne de cette longueur-là. Mon mari avait les bras interminables.', { mood: 'doute' }],
        ['isuzu', 'Elle vous va.', { mood: 'peur', shot: 'close' }],
        ['hero', 'C’est une longueur normale.'],
        ['isuzu', 'Rien n’est normal, dans cette ville. J’en ai la preuve en quatre volumes.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'J’ai traduit pour quelqu’un, autrefois.', to: 'traduire' },
        { text: 'Il n’y en a qu’une ?', to: 'autre' },
      ],
    },
    traduire: {
      say: [
        ['isuzu', 'Voyons cela. Traduisez.', { mood: 'épuisé' }],
        ['hero', 'Un soupir. Vous n’avez pas dormi, et il vous reste une séance.'],
        ['isuzu', 'Et le second ?', { mood: 'doute' }],
        ['hero', 'Vous n’avez pas soupiré deux fois.'],
        ['isuzu', 'C’est exact. La dernière me l’aurait facturé.', { mood: 'ruse' }],
        ['isuzu', 'Revenez jeudi. Je n’ai pas de poste, mais j’ai un tabouret, et il est temps que quelqu’un écoute les soupirs.', { mood: 'peine', shot: 'close' }],
      ],
    },
    autre: {
      say: [
        ['isuzu', 'Une seule. Je ne savais plus quoi faire de mes soirées.', { mood: 'épuisé' }],
        ['isuzu', 'Vous avez deux bras. C’est contrariant. Gardez l’autre au chaud, j’ai jusqu’à l’hiver.', { mood: 'ruse', shot: 'close' }],
      ],
    },
  },

  mitsu: {
    a: {
      say: [
        ['mitsu', 'C’est fermé.'],
        ['hero', 'C’est une table.'],
        ['mitsu', 'C’est une table fermée. Eh ! Comment tu connais la réponse ?', { mood: 'colère' }],
        ['hero', 'J’ai dû l’entendre quelque part.'],
        ['mitsu', 'Alors c’est deux ryôs. Elle est à moi.', { mood: 'ruse' }],
        ['mitsu', 'Et Dôgo te parle. Je traduis pas, et il te parle. Il a jamais fait ça avec quelqu’un qui passe.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'On m’a appris à me mettre en face.', to: 'face' },
        { text: '[Poser un caillou sur la table]', to: 'caillou' },
      ],
    },
    face: {
      say: [
        ['mitsu', 'Qui ça, « on » ? C’est moi qui apprends ça aux gens. Cinq ryôs.', { mood: 'colère' }],
        ['hero', 'C’était compris dans les cinq ryôs.'],
        ['mitsu', 'Celle-là, je l’ai sortie une fois. Une seule. J’en étais très fière.', { mood: 'peur' }],
        ['mitsu', 'Bon. Assieds-toi là. Je te fais rien payer, mais tu bouges pas. Je réfléchis.', { mood: 'doute', shot: 'close' }],
      ],
    },
    caillou: {
      say: [
        ['mitsu', 'Un caillou. Ici.', { mood: 'colère' }],
        ['mitsu', 'Il est moche. J’en avais un pareil, un monsieur m’en a donné trois ryôs. Depuis, il me manque. C’est idiot, un caillou.', { if: { flag: 'iwa.mitsu.caillou' }, mood: 'doute' }],
        ['mitsu', 'Il est moche. D’habitude, je discute. Là, j’ai pas envie. C’est idiot, un caillou.', { if: pas('iwa.mitsu.caillou'), mood: 'doute' }],
        ['hero', 'Tu le revends combien ?'],
        ['mitsu', 'Celui-là, je le vends pas.', { mood: 'peine', shot: 'close' }],
      ],
    },
  },

  // Il tape sur tout ce qui résonne, et il écoute ce que les gens tapent sans le savoir.
  kota: {
    a: {
      say: [
        ['kota', 'Tu tapes.'],
        ['hero', 'Moi ?'],
        ['kota', 'Avec le doigt, sur ton sac. Trois coups, un trou, trois coups. Les gens de dehors, ils savent pas ça.', { mood: 'doute' }],
        ['kota', 'Et ton trou est juste. Au début, tout le monde le fait trop court.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Et ça veut dire quoi ?', to: 'quoi' },
        { text: 'Si on répond dix ans après, ça compte ?', to: 'compte' },
      ],
    },
    quoi: {
      say: [
        ['kota', '« On est là. »'],
        ['hero', 'Même quand on est tout seul ?'],
        ['kota', 'Surtout. C’est la règle. Sinon, celui qui écoute, il s’inquiète.', { mood: 'joie' }],
        ['kota', 'Vas-y, recommence. Moi, je fais celui qui écoute.', { mood: 'peine', shot: 'close' }],
      ],
    },
    compte: {
      say: [
        ['kota', 'Ça compte. J’ai demandé, déjà.', { mood: 'joie' }],
        ['kota', 'On m’a parlé d’une dame. Elle a crié, et après elle a fait du thé. Je sais plus qui me l’a racontée, la dame.', { if: { flag: 'iwa.kota.the' }, mood: 'doute' }],
        ['kota', 'Je sais plus à qui. À quelqu’un qui a recommencé jusqu’à ce que le trou soit bon.', { if: pas('iwa.kota.the'), mood: 'doute' }],
        ['hero', 'Et toi, tu réponds à qui ?'],
        ['kota', 'Là ? À toi.', { mood: 'peine', shot: 'close' }],
      ],
    },
  },

  // Elle prévient toujours quand un pot fuit.
  sayo: {
    a: {
      say: [
        ['sayo', 'Celui-là fuit.'],
        ['hero', 'Et l’autre est laid.'],
        ['sayo', 'Tu ne me laisses même pas finir. C’est reposant.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Vous en avez un de réussi. Vous le cachez.', to: 'reussi' },
        { text: '[Lui montrer ta gamelle]', if: { done: 'iwa.gamelles' }, to: 'gamelle' },
      ],
    },
    reussi: {
      say: [
        ['sayo', 'Qui t’a dit ça ?', { mood: 'peur' }],
        ['sayo', 'Bon. Tiens. À deux mains. Il ne fuit pas, il n’est pas laid, et je ne le montre à personne.'],
        ['hero', 'Il est beau.'],
        ['sayo', 'Je sais. Ça m’embête assez. Je viens de le sortir pour quelqu’un que je n’ai jamais vu, et je n’ai même pas réfléchi.', { mood: 'peine', shot: 'close' }],
      ],
    },
    gamelle: {
      say: [
        ['sayo', 'C’est une des miennes. Trente-neuvième de la série. J’en ai fait trente-huit.', { mood: 'peur' }],
        ['hero', 'Regardez sous le couvercle.'],
        ['sayo', 'Il n’y a rien. C’est tout lisse. Je ne laisse jamais un dessous lisse, j’y mets au moins un nom.', { mood: 'doute' }],
        ['sayo', 'Passe-moi la pointe. Tu t’appelles comment ?'],
        ['hero', '{nom}.', { mood: 'peine' }],
        ['sayo', 'Voilà. J’appuie trop, ça se voit de l’autre côté. Au cas où.', { shot: 'close' }],
      ],
    },
  },

  hachiro: {
    a: {
      say: [
        ['hachiro', 'On ne passe pas.'],
        ['hero', 'Je ne passais pas.'],
        ['hachiro', 'Alors ne passe pas plus…'],
        ['hachiro', 'J’ai la main au front. Tu as vu ça ? Elle est partie toute seule. Je ne salue que sur ordre.', { mood: 'peur', shot: 'close' }],
        ['hero', 'C’est l’épaule ?'],
        ['hachiro', 'L’épaule va très bien. C’est ça qui m’inquiète.', { mood: 'épuisé' }],
        ['hachiro', 'La sergente s’est arrêtée de mâcher. Elle te regarde. Elle n’a jamais fait ça pour un vivant.', { if: { flag: 'iwa.biquette' }, mood: 'doute' }],
      ],
      pick: [
        { text: 'Vous dormez, des fois ?', to: 'dormir' },
        { text: '[Regarder le rond propre, à côté du pavé]', if: si('nom', 'cote'), to: 'rond' },
        { text: '[Saluer aussi]', to: 'saluer' },
      ],
    },
    dormir: {
      say: [
        ['hachiro', 'À sept heures quarante. Douze minutes.'],
        ['hachiro', 'Et voilà, je l’ai dit. Je ne le dis à personne.', { mood: 'colère' }],
        ['hero', 'On viendrait vous voir.'],
        ['hachiro', 'On viendrait me… Exactement. Ne reste pas là. Enfin, si. Il y a un banc.', { mood: 'peine', shot: 'close' }],
      ],
    },
    rond: {
      say: [
        ['hachiro', 'Contourne ! J’en ai frotté cinq autres pour que ça ait l’air exprès. Exprès de quoi, je ne sais plus.', { mood: 'colère' }],
        ['hero', 'Pourquoi vous le gardez ?'],
        ['hachiro', 'Parce que ce n’est pas mon coup de brosse. Le mien tourne à droite. Et je n’aime pas perdre les gens qui frottent.', { mood: 'peine', shot: 'close' }],
      ],
    },
    saluer: {
      say: [
        ['hachiro', 'Trop bas, le coude. On dirait que tu cherches le soleil.', { mood: 'épuisé' }],
        ['hachiro', 'Garde-le comme ça. C’est affreux. Ça me rappelle quelque chose de très bien.', { mood: 'doute', shot: 'close' }],
      ],
    },
  },

  // Elle répète toujours ses phrases avant de les dire à un adulte.
  chisa: {
    a: {
      say: [
        ['chisa', 'Bonjour ! Belle matinée !', { mood: 'joie' }],
        ['hero', 'Bonjour.'],
        ['chisa', 'Attendez. Je l’ai dit du premier coup.', { mood: 'peur' }],
        ['hero', 'C’était très bien.'],
        ['chisa', 'Je ne dis jamais bonjour du premier coup à quelqu’un que je ne connais pas ! Il me faut trois essais et un pilier !', { mood: 'peur' }],
        ['chisa', 'Et mes mains vous l’ont dit aussi. Regardez-les. Elles ne font ça qu’avec une personne au monde.', { if: { done: 'iwa.signes' }, mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Reposez ce lézard.', to: 'lezard' },
        { text: '[Faire le signe de la chèvre en feu]', if: { done: 'iwa.signes' }, to: 'chevre' },
      ],
    },
    lezard: {
      say: [
        ['chisa', 'Il a une famille.'],
        ['chisa', 'Oh. Vous enseignez ?', { mood: 'joie' }],
        ['hero', 'J’ai eu une très bonne maîtresse. Derrière un pilier.'],
        ['chisa', 'Elle a eu de la chance. Je veux dire, vous. Je veux dire, bonjour.', { mood: 'joie', shot: 'close' }],
      ],
    },
    chevre: {
      say: [
        ['chisa', 'C’est une chèvre. Elle brûle.'],
        ['chisa', 'Pourquoi est-ce que je ris ? Ce n’est pas drôle du tout, une chèvre qui brûle !', { mood: 'joie' }],
        ['hero', 'Il comprendra ce que vous voulez dire.'],
        ['chisa', 'Il a compris. Il m’a donné une pomme. Je ne sais plus qui je dois remercier, et je cherche tous les soirs.', { mood: 'peine', shot: 'close' }],
      ],
    },
  },

  // Il répète son enterrement. Les gens de passage vont au quatrième rang.
  mokichi: {
    a: {
      say: [
        ['mokichi', 'Tu tombes bien, je répète ! Toi, mets-toi au…'],
        ['hero', 'Au quatrième rang. Celui des gens de passage.'],
        ['mokichi', 'Il est secret, mon plan de table !', { mood: 'colère' }],
        ['mokichi', 'Et puis non. Le quatrième, ça ne te va pas. Je te regarde dedans, et je trouve que c’est loin.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: '[Sangloter]', to: 'sanglot' },
        { text: 'Vous avez bonne mine, pourtant.', to: 'mine' },
      ],
    },
    sanglot: {
      say: [
        ['mokichi', 'Ah ! Un peu sec au début, et on se mouche à la fin ! C’est ma méthode ! Où tu as pris ça ?', { mood: 'joie' }],
        ['hero', 'À une répétition.'],
        ['mokichi', 'De qui ?'],
        ['hero', 'De quelqu’un qui n’est toujours pas mort.', { mood: 'joie' }],
        ['mokichi', 'Amateur.', { mood: 'colère' }],
        ['mokichi', 'Premier rang. Et ne discute pas, c’est mon enterrement.', { mood: 'peine', shot: 'close' }],
      ],
    },
    mine: {
      say: [
        ['mokichi', 'C’est d’un goût.', { mood: 'colère' }],
        ['hero', 'Je vous la refais ?'],
        ['mokichi', 'J’allais te le demander !', { mood: 'joie' }],
        ['mokichi', 'C’est curieux. J’ai quatre-vingt-deux ans, je ne ris plus qu’aux plaisanteries que je connais. Celle-là, je la connais.', { mood: 'doute', shot: 'close' }],
      ],
    },
  },

  // Celui qui l'a fait tomber n'a plus de visage. Son dos, lui, a de la mémoire.
  tetsuma: {
    a: {
      if: { done: 'iwa.defaite' }, else: 'jamais',
      say: [
        ['tetsuma', 'Tu veux lutter ? Non ? Ce n’est…'],
        ['tetsuma', 'Je suis par terre.', { mood: 'peur' }],
        ['hero', 'Je n’ai pas bougé.'],
        ['tetsuma', 'Je sais ! J’ai vu tes mains, et mon dos s’est couché. Il a dû les reconnaître. Il ne me dit pas tout, mon dos.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'On est bien, hein, quand on a perdu ?', to: 'bien' },
        { text: '[T’allonger dans le sable, à côté]', to: 'sable' },
      ],
    },
    bien: {
      say: [
        ['tetsuma', 'Oh, oui. On ne s’en lasse pas.', { mood: 'joie' }],
        ['tetsuma', 'La première fois que j’ai perdu, il y avait quelqu’un en face. Forcément. J’ai demandé à maman. Elle m’a dit : « Des petites mains. »', { mood: 'peine' }],
        ['tetsuma', 'Montre. Oui. Petites.', { mood: 'peine', shot: 'close' }],
      ],
    },
    sable: {
      say: [
        ['tetsuma', 'Regarde en haut. Il y a des nids. Le meilleur, c’est celui de gauche.', { mood: 'joie' }],
        ['hero', 'Ils ont refait le toit.'],
        ['tetsuma', 'Oui, après l’orage. Tu es déjà…', { mood: 'doute' }],
        ['tetsuma', 'Non. Debout, on ne les voit pas, ces nids. Il faut avoir perdu ici. Reste un peu.', { mood: 'peine', shot: 'close' }],
      ],
    },
    jamais: {
      say: [
        ['tetsuma', 'Tu veux lutter ? Non ? Ce n’est pas grave.'],
        ['hero', 'Je regardais le sable.'],
        ['tetsuma', 'D’habitude, c’est là que les gens ont un rendez-vous. Toi, tu n’as pas bougé.', { mood: 'doute' }],
        ['tetsuma', 'Et je n’ai pas eu peur de te faire peur. C’est nouveau. Enfin, il me semble que c’est nouveau.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Votre maman a raison. Souriez en entrant.'],
        ['tetsuma', 'Je souris, là ?', { mood: 'joie' }],
      ],
    },
  },

  // Elle rattrape toujours les gens au tournant.
  kinu: {
    a: {
      say: [
        ['kinu', 'Tout est à vendre. Sauf le miroir.'],
        ['hero', 'Combien, le miroir ?'],
        ['kinu', 'Douze.', { mood: 'peur' }],
        ['hero', 'Vous allez me rattraper au tournant.'],
        ['kinu', 'Qui t’a dit ça ?', { mood: 'colère' }],
        ['kinu', 'Vas-y. Pars avec, pour voir. Je te regarde.', { mood: 'doute' }],
        ['kinu', 'Tu vois mes jambes ? Elles courent après tout le monde. Là, elles ne bougent pas.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: '[Reposer le miroir à sa place]', to: 'poser' },
        { text: 'Et si je ne revenais pas ?', to: 'partir' },
      ],
    },
    poser: {
      say: [
        ['kinu', 'Au bon endroit, et dans le bon sens. Personne ne le remet dans le bon sens.', { mood: 'peine' }],
        ['kinu', 'Elles savaient, mes jambes. Elles auraient pu prévenir.', { mood: 'joie', shot: 'close' }],
      ],
    },
    partir: {
      say: [
        ['kinu', 'Alors il me manquerait un miroir.', { mood: 'épuisé' }],
        ['kinu', 'Ça me changerait. En ce moment, il me manque quelque chose, et j’ai beau faire l’inventaire, tout est là.', { mood: 'peine', shot: 'close' }],
      ],
    },
  },

  // Peu de mots. Le soufflet a deux poignées, et une seule bonne.
  yone: [
    ['yone', 'Prends le soufflet. Mon apprenti est au lit.'],
    ['yone', 'T’as pris la poignée haute.', { mood: 'doute' }],
    ['hero', 'La basse brûle.'],
    ['yone', 'Tout le monde prend la basse. Une fois.'],
    ['hero', 'Moins vite. Plus long.'],
    ['yone', 'C’est moi qui dis ça.', { mood: 'colère' }],
    ['hero', 'Je me le disais à moi.'],
    ['yone', 'Et le dos. Tu t’en plains pas, du dos.', { mood: 'doute' }],
    ['hero', 'Si.'],
    ['yone', 'Ah. Quand même.', { mood: 'joie' }],
    ['yone', 'Il fume, ce matin.', { mood: 'peine' }],
    ['hero', 'La fumée part de l’autre côté.'],
    ['yone', 'Elle va où elle veut, la fumée.', { mood: 'peine', shot: 'close' }],
  ],

  // Il voit le bon côté de tout, même de quelqu'un que personne ne connaît.
  wataru: {
    a: {
      say: [
        ['wataru', 'Bienvenue ! Vous cherchez du plat, ou du penché ?', { mood: 'joie' }],
        ['hero', 'Du plat.'],
        ['wataru', 'Quel dommage ! Vous avez le cou du penché. Un rien à gauche. On n’attrape ça que chez moi, il faut au moins une visite.', { mood: 'doute' }],
        ['hero', 'Je suis de passage.'],
        ['wataru', 'Le passage ! Excellent quartier ! Très demandé ! Aucun voisin !', { mood: 'joie' }],
        ['wataru', 'Enfin. Aucun voisin. Le soir, ça doit être un peu grand.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Un peu, oui.', to: 'soir' },
        { text: '[Poser la bille par terre]', if: { done: 'iwa.bille' }, to: 'bille' },
      ],
    },
    soir: {
      say: [
        ['wataru', 'Alors restez dîner. C’est de la soupe. On enlève ses chaussures, on mange, et on ne parle pas trop fort. C’est pour ceux du dessous.', { if: grave, mood: 'joie' }],
        ['wataru', 'Alors restez dîner. Chez le voisin. C’est de la soupe, et elle est à plat. Il n’est pas encore au courant.', { if: { all: [ouvert, pas('iwa.bille.remise')] }, mood: 'joie' }],
        ['wataru', 'Alors restez dîner. J’ai une remise, quatre degrés et demi. C’est de la soupe. Elle est à droite dans tous les bols.', { if: { all: [ouvert, { flag: 'iwa.bille.remise' }] }, mood: 'joie' }],
        ['wataru', 'Ce n’est pas dans la brochure. C’est de ma part.', { mood: 'peur', shot: 'close' }],
      ],
    },
    bille: {
      say: [
        ['wataru', 'Ma bille ! Je l’avais donnée !', { mood: 'joie' }],
        ['wataru', 'Moi, donner ? Je vends, je loue, j’offre la visite. Je n’ai donné qu’une fois. À quelqu’un de très bien situé, sûrement.', { mood: 'doute' }],
        ['hero', 'Elle roule vers la mine.'],
        ['wataru', 'Toujours ! C’est son grand défaut, elle est franche. Regardez, elle part, elle part…'],
        ['wataru', 'Elle s’est arrêtée contre votre pied.', { mood: 'peur', shot: 'close' }],
      ],
    },
  },

  // Il a perdu son premier duel contre « une force majeure ».
  teppei: {
    a: {
      say: [
        ['teppei', 'Il n’y a plus que neuf articles. Posez-moi une question, je réponds en moins d’une heure.', { mood: 'joie' }],
        ['teppei', 'Tiens. Mon œil gauche vient de se fermer. Tout seul. Il prend de l’avance.', { mood: 'peur' }],
        ['hero', 'De l’avance sur quoi ?'],
        ['teppei', 'Je me suis cogné dans une force majeure, un jour. J’ai eu l’œil noir à un mariage. Je ne revois pas du tout sa tête.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: '[T’incliner, comme après un combat]', to: 'saluer' },
        { text: 'On voulait la rencontrer, il paraît.', to: 'rencontrer' },
      ],
    },
    saluer: {
      say: [
        ['teppei', 'Dix heures vingt.'],
        ['hero', 'Pardon ?'],
        ['teppei', 'J’ai noté l’heure. Quand on s’incline comme ça, je note l’heure. C’est l’heure de quelque chose.', { mood: 'peur' }],
        ['teppei', 'Je la garde. Je trouverai quoi mettre en face.', { mood: 'peine', shot: 'close' }],
      ],
    },
    rencontrer: {
      say: [
        ['teppei', 'Trois personnes ! J’ai promis de faire les présentations.', { mood: 'joie' }],
        ['teppei', 'Si vous la croisez, dites-lui que mon œil n’a rien contre elle. Il voudrait seulement savoir où regarder.', { mood: 'peine', shot: 'close' }],
      ],
    },
  },

  // Elle soigne par les pieds. Elle avait fait refaire les semelles du héros, à plat.
  'rino-iwa': {
    a: {
      say: [
        ['rino', 'Retire tes sandales.'],
        ['hero', 'Bonjour.'],
        ['rino', 'Bonjour. Elles ont été refaites. À plat. Par le cordonnier d’ici, je reconnais son point.', { mood: 'doute' }],
        ['rino', 'Personne ne lui commande ça. Il m’a demandé deux fois si j’étais sûre. Je me rappelle son tablier, je me rappelle le prix.'],
        ['rino', 'Je ne me rappelle pas les pieds.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Elles vont très bien.', to: 'bien' },
        { text: 'Et ton talon droit ?', if: si('pas', 'aiguille'), to: 'talon' },
      ],
    },
    bien: {
      say: [
        ['rino', 'Évidemment, qu’elles vont bien. Je sais ce que je commande.', { mood: 'colère' }],
        ['rino', 'Use-les. Des deux côtés pareil. Et repasse, que je voie.', { mood: 'doute' }],
        ['hero', 'Quand ?'],
        ['rino', 'Souvent.', { mood: 'peine', shot: 'close' }],
      ],
    },
    talon: {
      say: [
        ['rino', 'Quoi, mon talon ? Personne n’est au courant, pour mon talon.', { mood: 'colère' }],
        ['hero', 'Par le côté. Moins profond.'],
        ['rino', 'C’est très bien dit.', { mood: 'doute' }],
        ['hero', 'On me l’a appris en criant.', { mood: 'joie' }],
        ['rino', 'Alors on te l’a bien appris. Donne ton pied. Il n’a rien. Donne quand même, ça m’aide à réfléchir.', { mood: 'peine', shot: 'close' }],
      ],
    },
  },

  // Elle ne note que ce qu'elle a vérifié. Lui n'arrondit jamais.
  tsuji: [
    ['tsuji', 'Cent douze.'],
    ['hero', 'Vérifié.'],
    ['tsuji', 'C’est moi qui dis « vérifié ». En haut du phare, je le disais toute seule. Il n’y avait que la mer, et elle ne vérifie rien.', { mood: 'doute' }],
    ['hero', 'Vous avez recommencé vingt-neuf fois.'],
    ['tsuji', 'À cause d’un bruit, derrière moi. Quelqu’un montait. Je l’ai écrit : « Un bruit. S’essouffle au quarantième. Ne renonce pas. »', { mood: 'peine' }],
    ['tsuji', 'Alors c’était vous, le bruit.', { shot: 'close' }],
    ['tsuji', 'Je viens d’affirmer une chose que je ne peux pas démontrer.', { mood: 'peur' }],
    ['enju', 'Arrondissez, Tsuji.', { mood: 'peine' }],
    ['tsuji', 'Vous n’avez jamais dit ça de votre vie.', { mood: 'joie', shot: 'close' }],
  ],
}

export const talks = Object.fromEntries(Object.entries(scenes).map(([who, scene]) =>
  ['iwa.oubli.' + who, { who, start: 'a', nodes: Array.isArray(scene) ? { a: { say: scene } } : scene }]))
