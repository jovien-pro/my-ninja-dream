// Who comes to eat. One obsession each, and lines nobody else at the tables would say.
// A line is a text, or [text, mood].
//   arrive   comes in            attend  waits too long      parti   goes home hungry
//   trois, deux, une             what they say of three ladles, two, one
//   visite, suit, rentre         walks into the kitchen, follows you out, is back in place
//   porte    holds the last plate over the heads
// f: spoken of as « elle ». twin: the other one, who is not on speaking terms.
export const adults = {
  // Carries loads for a living. Weighs the world. Would like to put it down.
  tassu: {
    name: 'Tassu', twin: 'Tissou',
    arrive: 'Je pose tout. Voilà. Douze kilos de moins.', attend: 'Un ventre vide, ça ne pèse rien. C’est ça qui est lourd.', parti: ['Je repars à vide. D’habitude, j’aime bien.', 'peine'],
    trois: ['Quatre cents grammes. Je n’ai jamais rien porté d’aussi bon.', 'joie'], deux: 'Bon. Il manque vingt grammes de quelque chose.', une: ['C’est lourd. Je m’y connais, en lourd.', 'doute'],
    visite: 'Cette marmite, je vous la déplace. Où, je ne sais pas. Mais je la déplace.', suit: 'Je vous suis. Je prends la marmite ? Non. Bon.', rentre: 'Trente kilos, pleine. Je voulais savoir.', porte: 'Donnez ! Ça ne pèse rien !',
  },
  // Out without her husband, who has not left the conversation for one minute.
  fubo: {
    name: 'Madame Fubo', twin: 'Madame Fibo', f: true,
    arrive: 'Une place pour une. Mon mari dîne à la maison. Avec lui-même.', attend: 'Mon mari est lent aussi. Mais lui, il s’excuse.', parti: ['Je rentre manger ce qu’a fait mon mari. Pensez à moi.', 'peine'],
    trois: ['Vous avez une boîte ? C’est pour mon mari. Non. Laissez. Il ne saura rien.', 'joie'], deux: 'Mon mari aurait tout fini. Ce n’est pas une référence.', une: ['On dirait la sienne. Même la couleur.', 'peine'],
    visite: 'Je regarde seulement comment on remue. C’est pour le répéter à quelqu’un.', suit: 'J’arrive, j’arrive. Vous marchez comme quelqu’un que personne n’attend.', rentre: 'Un feu qui prend du premier coup. Ça existe, donc.', porte: 'Plus haut ! Mon mari l’aurait déjà lâchée !',
  },
  // Very old. Answers the question before.
  zunta: {
    name: 'Pépé Zunta', twin: 'Pépé Zunto',
    arrive: 'Soixante-dix-neuf ans. Ah. Vous disiez bonsoir.', attend: 'On m’a servi ? Non ? C’est bien ce que j’entendais.', parti: ['C’était très bon. Comment ça, pas encore ?', 'peine'],
    trois: ['Pardon ? Je n’entends rien. Je mange.', 'joie'], deux: 'Il va pleuvoir ? Oui. Oui, c’est ce que je goûte.', une: ['Si j’ai mal quelque part ? Maintenant, oui.', 'peine'],
    visite: 'C’est ici, les bains ?', suit: 'Vous me ramenez ? Moi aussi, je vous aime bien.', rentre: 'L’eau était trop chaude.', porte: 'Hein ? Quoi ? Je tiens quoi ?',
  },
  // Plays at weddings. Hears everything, and mostly what is wrong.
  moka: {
    name: 'Moka', twin: 'Mika', f: true,
    arrive: 'Votre marmite chante un peu faux. Ne changez rien.', attend: 'Vous entendez ? C’est moi. C’est mon ventre. En sol.', parti: ['Je sors pendant le silence. C’est plus propre.', 'peine'],
    trois: ['Chut. Il y a un refrain.', 'joie'], deux: 'Joli début. Le milieu parle trop.', une: ['Il y a quelqu’un qui tape, là-dedans. Et pas en mesure.', 'doute'],
    visite: 'Je cherche d’où vient ce petit bruit. C’est vous ?', suit: 'Je vous suis. Marchez un peu plus régulier.', rentre: 'C’était le couvercle. Il a de l’oreille.', porte: 'Et un, et deux, et hop !',
  },
  // Always about to leave. Has never once left on time.
  kippei: {
    name: 'Kippei', twin: 'Kappei',
    arrive: 'Je reste deux minutes. Mon bac part. Il part toujours.', attend: 'Là, il détache la corde. Je le sens.', parti: ['Je file. Mon bac. Adieu. Enfin, à demain.', 'colère'],
    trois: ['Le bac est parti. Tant pis. Tant mieux. Il en reste ?', 'joie'], deux: 'Vite mangé. De ma part, c’est un compliment.', une: ['Voilà. Je sais pourquoi je suis toujours pressé.', 'doute'],
    visite: 'C’est par là, la sortie ? Non ? Ça sentait la sortie.', suit: 'Vite, alors. Vite. Pourquoi on court ?', rentre: 'J’ai failli partir. J’étais déjà dans la cuisine.', porte: 'Vite, vite, vite, tenez !',
  },
  // Used to have a house with a staircase for the plates. Does not say « used to ».
  shoyu: {
    name: 'Dame Shoyu', twin: 'Dame Shayo', f: true,
    arrive: ['On m’avait dit que c’était pittoresque. On ne m’avait pas dit que ça tachait.', 'ruse'], attend: 'Chez nous, on prévenait les gens qu’ils attendraient. Par écrit.', parti: ['Je ne pars pas. Je me retire.', 'colère'],
    trois: ['Ne regardez pas. Je sauce.', 'joie'], deux: 'C’est touchant. Comme une lettre avec des fautes.', une: ['Nous avions un chien très poli. Il aurait fini.', 'peine'],
    visite: 'Et tout cela, vous le faites avec les mains ? Montrez.', suit: 'Votre bras. Non. L’autre, le propre.', rentre: ['J’ai touché une marmite. Je l’écrirai à ma sœur.', 'joie'], porte: 'Avec deux doigts. Voilà. Suivant.',
  },
  // A tailor, even at table.
  nobuzo: {
    name: 'Nobuzo', twin: 'Nobuza',
    arrive: 'Votre tablier tombe mal. Je dis ça, je viens dîner.', attend: 'À cette allure, je me reprends d’un cran.', parti: ['Je replie. Dans le sens du tissu.', 'peine'],
    trois: ['Pas une couture. J’ai cherché. Pas une.', 'joie'], deux: 'Bien coupé. Mal doublé.', une: ['Ça craque aux épaules.', 'doute'],
    visite: 'J’ai vu un fil qui dépassait. C’était une nouille.', suit: 'Je vous suis. Rentrez votre chemise.', rentre: 'Je voulais toucher la vapeur. C’est de la belle étoffe.', porte: 'À plat ! À plat, comme une soie !',
  },
  // Night watch. This is her morning. She is also the only one who counts the ladles.
  mirin: {
    name: 'Mirin', twin: 'Marin', f: true,
    arrive: ['Bonjour. Pour moi, c’est le matin. Ne criez pas.', 'épuisé'], attend: 'Je ferme un œil. L’autre vous regarde.', parti: ['Je reprends mon tour. Rien à signaler. Vraiment rien.', 'peine'],
    trois: ['Tiens. J’ai les deux yeux ouverts.', 'joie'], deux: 'C’est bien. J’ai failli ne pas m’endormir dessus.', une: ['Je vais faire comme si je dormais.', 'épuisé'],
    visite: 'Je fais ma ronde. Le feu, présent. La marmite, présente. Les louches…', suit: 'Je ne dormais pas. Passez devant.', rentre: 'Cuisine fouillée. Trois louches en fuite.', porte: 'Halte ! Ah non. Passez.',
  },
  // Nineteen. Somebody said « maybe ».
  potan: {
    name: 'Potan', twin: 'Pitan',
    arrive: ['On sera deux. Elle a dit peut-être. Ça veut dire oui, non ?', 'joie'], attend: 'Vite. Si elle arrive, je ne veux pas avoir l’air d’attendre.', parti: ['Elle ne viendra pas. Vous non plus.', 'peine'],
    trois: ['Je lui en garde la moitié. Le tiers. Elle n’aime sûrement pas ça.', 'joie'], deux: 'Je lui dirai que c’est moi qui ai choisi.', une: ['Heureusement qu’elle n’est pas là.', 'doute'],
    visite: 'Elle est passée par ici ? Grande. Un chapeau. Non ?', suit: 'Vous croyez qu’elle est à ma table ?', rentre: ['Personne. Mais ma place était encore tiède. Ah. C’était moi.', 'peine'], porte: 'Si elle me voyait !',
  },
  // Works iron. Speaks over a hammer that is no longer there.
  bekko: {
    name: 'Bekko', twin: 'Bikko', f: true,
    arrive: 'Je parle fort. C’est le métier. Vous, vous parlez bas. C’est louche.', attend: 'Ce bruit ? C’est mon ventre. On dirait l’atelier.', parti: ['Je vais mâcher un clou. Au moins, il est prêt.', 'colère'],
    trois: ['Qui a fait ça ? Que je lui serre la main. Doucement. Une fois.', 'joie'], deux: 'Solide. Un coup de lime, et on n’en parle plus.', une: ['C’est tiède. Chez moi, chaud, ça rougit.', 'colère'],
    visite: 'C’est ça que vous appelez un feu ? Poussez-vous.', suit: 'Je n’ai touché à rien. Si. Le couvercle. Un peu.', rentre: 'Votre feu manque d’autorité.', porte: 'Je ne serre pas ! Regardez, je ne serre pas !',
  },
  // Forty years a judge. Has not noticed that it is over.
  tonpo: {
    name: 'Tonpo', twin: 'Tanpo',
    arrive: 'Premièrement, bonsoir. Deuxièmement, j’ai faim. Il n’y a pas de troisièmement.', attend: 'Je note l’heure. À toutes fins utiles.', parti: ['Affaire classée. Faute de soupe.', 'colère'],
    trois: ['Innocent. Innocent sur toute la ligne. Qu’on m’en remette.', 'joie'], deux: 'Je retiens les circonstances atténuantes. Surtout au milieu.', une: ['Je fais appel.', 'colère'],
    visite: 'Simple visite des lieux. Qui était là quand ça s’est mis à bouillir ?', suit: 'Je vous suis. Sous réserve.', rentre: 'La marmite a refusé de répondre.', porte: 'Pièce suivante ! Attention, elle est chaude !',
  },
  // Sells roots. Everybody is a patient who has not asked yet.
  goma: {
    name: 'Goma', twin: 'Gamo', f: true,
    arrive: 'Vous avez le teint de quelqu’un qui goûte et qui ne mange pas.', attend: 'Mains froides, langue sèche. C’est grave. C’est la faim.', parti: ['Je rentre me faire une tisane. De rancune.', 'colère'],
    trois: ['Ça guérit quelque chose. Je cherche quoi. J’en reprends.', 'joie'], deux: 'À prendre deux fois par jour, sans trop y penser.', une: ['J’ai ce qu’il faut chez moi. Contre ça.', 'doute'],
    visite: 'Cette vapeur est très bonne pour le nez. Le vôtre en a besoin.', suit: 'Donnez le bras. Vous êtes tout en nerfs.', rentre: 'La marmite va bien. C’est vous qui m’inquiétez.', porte: 'Souples, les poignets ! Souples !',
  },
}

// When a whole class sits down.
export const kids = {
  popo: {
    name: 'Popo', twin: 'Pipo', f: true,
    arrive: 'Pourquoi c’est toi qui sers ?', attend: 'Pourquoi c’est long ? Pourquoi c’est toujours long ?', parti: ['Pourquoi j’ai rien eu ?', 'peine'],
    trois: ['Pourquoi c’est bon ?', 'joie'], deux: 'Pourquoi c’est presque bon ?', une: ['Pourquoi ?', 'peine'],
    visite: 'Pourquoi ça bout ?', suit: 'Pourquoi je dois retourner à ma place ?', rentre: 'Parce que c’est chaud. D’accord. Et pourquoi c’est chaud ?', porte: 'Pourquoi c’est moi qui l’ai ?',
  },
  dondon: {
    name: 'Dondon', twin: 'Dandan',
    arrive: 'J’échange ma place contre deux desserts.', attend: 'J’échange ma faim. Contre n’importe quoi.', parti: ['J’ai tout échangé. Il me reste rien.', 'peine'],
    trois: ['Celui-là, je l’échange pas.', 'joie'], deux: 'Je l’échange contre le même, en plus grand.', une: ['Quelqu’un le veut ? Contre rien ?', 'doute'],
    visite: 'La louche contre trois billes. Quatre.', suit: 'D’accord. Mais tu me dois une bille.', rentre: 'Il voulait rien échanger. C’est un feu. Il est pas commerçant.', porte: 'Je la garde deux secondes ! Allez, tiens !',
  },
  kinoko: {
    name: 'Kinoko', twin: 'Kinaka', f: true,
    arrive: 'Je me tiens bien, moi. Pas comme d’autres. Je dis pas qui.', attend: 'C’est long. Je vais le dire. Je sais pas encore à qui.', parti: ['Je le dirai à tout le monde !', 'colère'],
    trois: ['C’est trop bon. Je vais le dire.', 'joie'], deux: 'C’est bien. Mais y en a un qui met les doigts dans le sien.', une: ['Je dis rien. Mais je vais le dire.', 'ruse'],
    visite: 'C’est pas rangé, ici. Je vais le dire.', suit: 'Je venais voir si quelqu’un faisait une bêtise. J’ai vu.', rentre: 'Le feu fume. Je l’ai dénoncé.', porte: 'Il l’a gardée trop longtemps, lui ! J’ai vu !',
  },
  tochi: {
    name: 'Tochi', twin: 'Tacha',
    arrive: ['(à son écharpe) On peut s’en aller ?', 'peur'], attend: '(à son écharpe) Tu crois qu’on nous a vus ?', parti: ['(à son écharpe) Viens.', 'peine'],
    trois: ['(à son écharpe) Toi aussi, tu en veux ?', 'joie'], deux: '(à son écharpe) Ça va. Et toi ?', une: ['(à son écharpe) Mange-le, toi.', 'peur'],
    visite: 'C’est pas moi. C’est mon écharpe qui voulait voir.', suit: '(à son écharpe) On nous ramène. Dis merci.', rentre: ['(à son écharpe) T’as vu ? On a parlé à quelqu’un.', 'joie'], porte: 'Mon écharpe m’aide !',
  },
  yumi: {
    name: 'Yumi', twin: 'Yuma', f: true,
    arrive: 'Je surveille les petits. Si je mange, c’est pour l’exemple.', attend: 'À onze ans, on n’a plus faim. On a des responsabilités. Et faim.', parti: ['C’est pas grave. J’ai l’habitude. J’ai onze ans.', 'peine'],
    trois: ['Je pleure pas. C’est les petits qui pleurent.', 'joie'], deux: 'On sent que tu as fait un effort. Bravo. Vraiment.', une: ['L’important, c’est d’essayer. On nous le dit tout le temps. C’est faux.', 'doute'],
    visite: 'Je viens voir si vous avez besoin d’un adulte.', suit: 'Bon. Je te tiens la main. C’est pour toi.', rentre: 'Ils se débrouillent. Je repasserai.', porte: 'Reculez, les petits ! Je m’en occupe !',
  },
  pom: {
    name: 'Pom', twin: 'Pam',
    arrive: ['Regarde ! Elle bouge ! Attends. Regarde encore !', 'joie'], attend: 'Si j’attends trop, elle va tomber toute seule.', parti: ['Elle est tombée pendant que j’attendais.', 'peine'],
    trois: ['Elle est tombée dedans ! Je l’ai mangée ! C’était bon !', 'joie'], deux: 'Elle a tenu. Dommage.', une: ['J’ai mâché que d’un côté. L’autre a eu de la chance.', 'doute'],
    visite: 'Tu as pas vu une dent ? Petite. Blanche.', suit: 'Je peux pas donner la main. Je tiens ma dent.', rentre: 'Elle est pas dans la marmite. Enfin, je crois.', porte: 'Je la tiens ! Pas avec les dents !',
  },
}

// Those who can only be one person.
export const named = {
  // « J’ai trois ans. »
  nana: {
    name: 'Nana', twin: 'Nina', f: true,
    arrive: 'J’ai trois ans.', attend: 'J’ai trois ans et j’ai faim.', parti: ['J’ai trois ans et je m’en vais.', 'colère'],
    trois: ['Trois ! Comme moi !', 'joie'], deux: 'Moi, j’ai trois. Ça, c’est deux.', une: ['Un. J’ai compté.', 'colère'],
    visite: 'C’est chaud, ça ? Et ça ? Et ça ?', suit: 'Porte-moi.', rentre: 'C’était chaud.', porte: 'À moi ! À moi ! Oh. À toi.',
  },
  // From the ship. Announces herself before she remembers that she is hiding.
  'kiri.osen': {
    name: 'Osen', twin: 'Osan', f: true,
    arrive: 'Ici Osen, je n’arrive pas ! Je ne suis même pas là !', attend: ['Ici Osen, tout va bien ! Je n’attends rien ! Dépêchez-vous !', 'colère'], parti: ['Ici Osen, je descends ! Enfin, je remonte !', 'colère'],
    trois: ['Ici Osen, silence complet à bord !', 'joie'], deux: 'Ici Osen, ça tient à flot !', une: ['Ici Osen, j’écope !', 'doute'],
    visite: 'Ici Osen, je visite la cale ! Discrètement !', suit: 'Ici Osen, je suis en remorque !', rentre: 'Ici Osen, à quai ! Personne ne m’a vue !', porte: 'Ici Osen, je l’ai ! Je ne l’ai plus !',
  },
}

// Five people who dance past, and one lamp each.
export const dancers = {
  meneuse: { name: 'La dame qui mène', line: 'On ne s’arrête pas ! On ne s’arrête jamais !' },
  nouveau: { name: 'Celui qui suit', line: ['Pardon. Je suis le mouvement. C’est lui qui décide.', 'peur'] },
  valse: { name: 'La dame qui compte', line: 'Cinq, six, une soupe, huit !' },
  sueur: { name: 'Le monsieur en nage', line: 'C’est de la soupe ? Tant mieux. J’ai cru que c’était moi.' },
  petite: { name: 'La petite au bout', line: 'C’est quand, la fin ?' },
}
