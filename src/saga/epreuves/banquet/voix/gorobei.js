// Gorobei, of the village. Talks to his pots, takes offence and gets over it within
// the same breath, always finds one bowl too many. Three evenings, three voices.
//   the feast    wants one guest, Ofuku, and has the whole village. Hides that he
//                looks at the end of the counter every two minutes. Never thinks of
//                offering a seat: the story keeps that for later.
//   the flood    wants three hundred people dry. Hides that his shop is under water.
//   the council  wants nobody to get up. Hides that he does not dare turn round.
// From the second evening on, he knows that Bidu writes, and thinks it is over.
const always = {
  montre: ['Là ! Le soufflet ! Il ne mord pas, il souffle !', 'Viens, je te présente. Feu, voici des bras. Bras, voici le feu.', 'Elle attend, ma marmite. Elle est polie, mais elle attend !'],
  feu: 'Gonfle, lâche, gonfle ! Et si ça couine, ce n’est pas moi, c’est le soufflet !',
  marmite: 'Elle fait des bulles quand on l’ignore. Crève-les. Gentiment. C’est une dame.',
  planche: 'Je tiens, tu coupes quand je m’écarte ! Quand je m’écarte ! On est d’accord ?',
  vide: ['Mes radis ! J’en avais cinq ! Qui mange cinq radis ? Crus ?', 'colère'],
  voisin: ['{voisin} ! Des années qu’il renifle mon comptoir ! Jamais rien commandé ! Pas un bol !', 'colère'],
  radis: {
    gout: ['On lui demande son avis, maintenant ! Et moi, on me le demande ?', 'colère'], dette: ['Il ne paiera pas. Le monde entier me doit des radis !', 'peine'], moustache: ['Regarde-moi ça. La mienne, au moins, elle est propre. Elle est propre ?', 'doute'],
  },
  etuve: 'Une bouchée, à la vapeur ! Avec ça sous le nez, il traverserait la rivière à pied !',
  appat: 'Sur la tête, la bouchée ! Marche devant lui. Pas vite. Il est comme mon four !',
  seme: 'Il ne sent plus rien ! Retourne lui mettre ça sous le nez !',
  deborde: ['Ma marmite ! Elle se sauve ! Pas elle aussi !', 'peur'],
  sauvee: ['Elle a craché un bol. Elle est vexée. Je la comprends.', 'doute'],
  reprise: 'Et {voisin} qui attend toujours ! Une vraie moule !',
  epices: 'Fais-m’en une, à moi ! Assaisonne ! Que je sache avec qui je partage mes casseroles.',
  dressage: 'Donne-lui une figure. Une assiette qui fait la tête, ça se voit !',
  gout: ['Donne. Et regarde ma moustache. Elle, elle ne sait pas mentir.', 'doute'],
  lent: ['C’est tiède ! Tu as fait le tour du village avec ?', 'colère'],
  verdict: [['Elle pend. Tu vois comme elle pend. Tant pis ! Ça nourrit ! On ouvre !', 'peine'], ['Elle n’a pas bougé. C’est bien. C’est bien, hein ? On ouvre !', 'joie'], ['Elle a frémi. Tu l’as vue ? Tu n’as rien vu ! On ouvre !', 'peur']],
  encore: ['On recommence ! J’ai déjà tout oublié ! Sauf ça !', 'Allez ! Les casseroles ne t’en veulent pas. Moi, un peu !'],
  bien: [
    'Tu as vu ça ? Pas toi. Je parle à la casserole.', 'Trente ans pour trouver ce geste ! Et toi, hop !', 'Je ne dis rien. Regarde comme je ne dis rien !',
    'Encore un bol de trop ! Je ne sais pas d’où ils viennent !', 'Ça, c’est du poignet ! C’est le mien, en plus jeune.', 'Voilà ! Voilà ! Pardon. J’ai crié.',
  ],
  mal: ['Ne la regarde pas. La marmite. Elle est gênée pour toi.', 'Vexé ! Je suis vexé ! C’est passé.', 'Ça se rattrape avec du bouillon. Tout se rattrape avec du bouillon !', 'Aïe. Je le dis tout bas, elle nous écoute.', 'Hop, chez {voisin}, et on n’en parle plus !'],
  doigts: ['Mon pouce ! C’est mon pouce à goûter !', 'Quand je m’écarte ! Je m’étais écarté, là ?', 'Le radis est blanc ! Moi, je suis rose !', 'Dix. Ouf. Non, attends. Dix.'],
  secours: ['Pousse-toi ! Là ! C’est tout dans l’épaule ! L’autre épaule !', 'colère'],
  inutile: ['Pas là ! Celle-là dort.', 'Les mains vides ? On ne va pas voir une casserole les mains vides !', 'Il n’y a rien à faire ici. J’ai cherché aussi.'],
  crie: ['Tu as entendu, la marmite ? {Plat} !', '{Plat} ! Ça, je sais faire !', '{Plat} ? Encore ! D’où ils sortent ?', 'Bon, bon, {unplat} ! Ne me bouscule pas !'],
  pret: ['{Plat} ! Avant que je change d’avis !', '{Plat}, au comptoir ! Et ne dis pas que c’est moi !', 'C’est prêt ! C’est beau ! {Plat} !', '{Plat} ! Vite, ça me fait de la peine de voir partir tout ça !'],
  ouvre: 'Va les voir ! Écoute-les, et regarde ce qu’ils ont posé sur la table. Moi, je ne peux pas, je m’attache !',
  verse: ['C’est du bouillon de trente ans, ça ! Sur tes cheveux !', 'Droite ! Tiens-la droite ! On dirait moi, le soir de mes noces !', 'Et qui va laver la rue ? Hein ? Bon. Moi.'],
  noye: ['De l’eau ! Dans mon bouillon ! Par le haut !', 'colère'],
  perdu: ['Par terre ! Mon… Non. Je ne crie pas. {voisin}, à table.', 'peine'],
  mort: ['Il est parti ! Le feu ! Sans un mot ! Ils font tous ça !', 'peur'],
  revit: ['Te revoilà, toi ! On ne claque pas la porte comme ça !', 'joie'],
  seul: ['Fais ! Fais ! J’ai gardé la bonne louche dans ma manche. Je ne la donnerai pas !', 'colère'],
  approche: ['Attends, attends ! Je te l’apporte ! Elle a des pieds, cette cuisine !', 'joie'],
  silence: ['Chut. Personne ne respire. Même toi, la marmite.', 'peur'],
  carnet: ['Un carnet ! Elle en a un ! Comment est ma moustache ? Ne me dis pas. Si !', 'peur'],
  retour: {
    seul: ['Tu ne m’as pas remplacé. Tu m’as gardé la place. Tiens. La bonne louche.', 'joie', 'donne'],
    voisin: ['Il a mangé dans ma louche ! Pousse-toi, {voisin}. Et merci. Pousse-toi !', 'colère'],
    clients: ['Ils ont mis des fleurs sur mes nouilles. C’est joli. Je suis furieux que ce soit joli !', 'doute'],
  },
  refait: 'J’en fais toujours un de trop ! Tu vois que ça sert !',
  foule: ['Écarter des gens qui regardent un plat ? Autant demander au chat !', 'doute'],
  tables: ['Des tables ! J’ai ciré ma moustache pour des tables !', 'colère'],
  quoi: ['{voisin} ? Mais {voisin}, il a mangé tout ce qu’on…', 'peur'],
  commande: ['Il commande ! Que personne ne bouge ! Des radis ? Des radis !', 'joie'],
}
const feast = {
  accueil: [
    ['J’ai invité une personne ! Une ! Et regarde la rue ! Ils ont leurs cuillères !', 'peur'],
    ['Le bol, là-haut, sur l’étagère, personne n’y touche. Même toi. Surtout si on te demande pour qui.', 'doute', 'non'],
    ['Et quelqu’un écrit sur les comptoirs, ce soir ! Alors ce qui rate, on ne l’a jamais vu !', 'peur'],
  ],
  gong: ['Les voilà ! Ce qui rate, hop, chez {voisin}. Il mange tout, il ne dit jamais rien. L’homme idéal !', 'ruse', 'montre'],
  traine: ['Elle refroidit, ma marmite ! Et quand elle refroidit, elle boude !', 'Tu rêves ? Moi aussi, j’ai rêvé, un jour. Ça a collé au fond.', 'Il y a des gens qui ont faim ! Il y a moi, par exemple !', 'J’ai dit que je ne crierais pas. Regarde-moi ne pas crier !', 'Tu vois quelqu’un, au bout du comptoir ? Non ? Alors remue !'],
  depart: {
    rates: ['{N} bols ratés ! Chez moi ! Je rends mon tablier. À moi-même. Et je le prends très mal !', 'colère'],
    une: ['Un bol renvoyé. Trente ans que je n’en avais pas vu revenir. Le dernier, on l’avait claqué. Laisse-moi.', 'peine'],
    parfait: ['Ils te demandent ton nom. Moi, en trente ans, on m’a appelé « patron ». Continue. Ne t’occupe pas de moi !', 'peine'],
  },
  caisse: [['Je ne boude pas ! Je suis assis avec force !', 'colère'], ['Elle disait qu’il manquait quelque chose. J’ai essayé le laurier, le gingembre, et la colère.', 'peine'], ['Dis. Au bout du comptoir. Il n’y a toujours personne ?', 'peur']],
  signe: {
    nom: ['« Chez Gorobei ». Et laisse de la place à côté. Pour un autre nom. On ne sait jamais !', 'peine'],
    vrai: ['Même le bouillon par terre ? Bon. Écris. On est partie de chez moi pour moins que ça.', 'peine'],
    rien: ['Voilà ! On mange, et on n’écrit pas ! Je le répète à mes casseroles depuis trente ans !', 'joie'],
  },
  chute: ['Tout le monde a mangé. Et le bol, là-haut, il est froid. Elle n’est pas venue, hein ? Ne dis rien. Remue.', 'peine'],
}
const flood = {
  accueil: [
    ['Trois cents personnes mouillées, et une marmite ! J’ai traversé dedans ! La louche, c’était pour ramer.', 'épuisé'],
    ['Tout le monde me demande de la soupe. Personne ne me demande comment va la boutique. Toi non plus. Merci.', 'peine'],
    ['Et le conseil envoie quelqu’un qui note tout. Ce soir ! Avec un crayon ! Alors rien de raté, compris ?', 'peur'],
  ],
  gong: ['Ils arrivent ! Ça goutte ! Ce qui rate, chez {voisin}. Il ne dit jamais rien, et il est déjà trempé !', 'ruse', 'montre'],
  traine: ['Ils ont froid ! Remue, ça réchauffera au moins quelqu’un !', 'Tu dors debout ? Moi aussi. Mais moi, je remue !', 'Il y en a trois cents ! J’en vois deux cent quatre-vingt-dix-neuf qui attendent !', 'J’ai dit que je ne crierais pas. Regarde-moi ne pas crier !', 'Elle refroidit, ma marmite ! Elle a eu une dure journée, elle aussi !'],
  depart: {
    rates: ['{N} bols ratés ! Avec ce qu’ils ont pris sur la tête aujourd’hui ! Je vais m’asseoir et je me gronde.', 'colère'],
    une: ['Un bol renvoyé. Ce soir. Quelqu’un a tout perdu, et mon bol en plus. Laisse-moi une minute.', 'peine'],
    parfait: ['Ils rient. Tu les fais rire, un soir pareil. Moi, j’ai juste envie de voir ma boutique. Continue, toi.', 'peine'],
  },
  caisse: [['Je ne boude pas ! Je sèche !', 'colère'], ['J’ai vu passer mes baguettes, dans la grand-rue. Deux par deux. Toujours deux par deux.', 'peine'], ['La boutique a de l’eau jusqu’à l’enseigne. Voilà. Tu me l’as demandé. Non ? Bon. Tu allais le faire.', 'peine']],
  signe: {
    nom: ['Pas « chez Gorobei ». Il est sous l’eau, chez Gorobei. Mets « chez nous ».', 'peine'],
    vrai: ['Mets qu’il y avait de l’eau dans la soupe. Il y en avait partout ! Mais mets que c’était chaud.', 'peine'],
    rien: ['Range ça, il va prendre l’eau. Et tiens le bol à deux mains, ça chauffe les doigts !', 'joie'],
  },
  chute: ['Compte-les, toi, les bols. Moi, j’en trouve plus que de monde. Ça doit être mes yeux, ils ont pris l’eau.', 'peine'],
}
const council = {
  accueil: [
    ['Des conseillers ! Ils commandent comme ils votent ! Chacun attend le voisin !', 'colère'],
    ['Et personne ne se lève avant ta page. Ils ont fini, tu les ressers. Ils dorment, tu les ressers !', 'doute', 'non'],
    ['Et il y en a un qui écrit tout. On ne sait pas lequel ! Alors rien de raté !', 'peur'],
  ],
  gong: ['Ils s’installent ! Ce qui rate, chez {voisin}. Il mange, il ne dit jamais rien. Il n’est pas du conseil, lui !', 'ruse', 'montre'],
  traine: ['Il y en a un qui regarde sa veste ! Quand ils regardent leur veste, ils s’en vont !', 'Tu délibères ? Ça suffit, d’un conseil !', 'Elle refroidit, ma marmite ! Et c’est la dernière qui sonne juste !', 'J’ai dit que je ne crierais pas. Regarde-moi ne pas crier !', 'Une assiette pleine, c’est un conseiller assis ! Allez !'],
  depart: {
    rates: ['{N} bols ratés ! Ils vont voter contre moi ! À l’unanimité ! Je démissionne !', 'colère'],
    une: ['Un bol renvoyé. Avec un petit mot. Un petit mot, dans un bol ! Je démissionne.', 'colère'],
    parfait: ['Ils t’ont applaudi avec le petit marteau. Moi, on m’a demandé le sel. Continue. Je démissionne.', 'peine'],
  },
  caisse: [['Je ne boude pas ! Je m’abstiens !', 'colère'], ['J’ai encore un couteau à poires. Je n’achète plus de poires. Va savoir. Ça me travaille.', 'peine'], ['Ils sont assis ? Tous ? Compte-les, toi. Je n’ose pas me retourner.', 'peur']],
  signe: {
    nom: ['Pas de nom ! Au conseil, moins on a de nom, plus on garde sa louche !', 'ruse'],
    vrai: ['La vérité ? Écris qu’ils sont restés assis. C’est ça, l’événement !', 'joie'],
    rien: ['Oui, range ! On a assez de papiers décousus, dans cette maison !', 'doute'],
  },
  chute: ['Les bols sont vides, et personne ne s’est levé ! Personne ! Prends ta page. Va. Avant qu’ils digèrent !', 'peur'],
}
// He has already found out, once, who the one who writes is. He has drawn the wrong
// conclusion from it.
const evenings = ['feuille.a-banquet', 'coeur.crue', 'coeur.conseil']
const fooled = {
  voisin: ['Encore {voisin} ! Il a commandé des radis, une fois ! Une fois ! Ça ne fait pas un client !', 'colère'],
  gong: ['Ils arrivent ! Ce qui rate, chez {voisin}. Il a déjà écrit sa page, lui. Il est inoffensif !', 'ruse', 'montre'],
  ecrit: ['Pardon. C’est encore moi.', 'doute'],
  quoi: ['{voisin} ? Mais tu l’as déjà écrite, ta page ! Tu en écris combien ?', 'peur'],
  commande: ['Il recommande ! Deux fois ! C’est un habitué ! J’ai un habitué !', 'joie'],
}
const playing = (save, id) => {
  const q = save?.quests?.[id]
  return !!q && !q.done && !q.closed
}
export default (save) => ({
  ...always, ...(playing(save, 'coeur.crue') ? flood : playing(save, 'coeur.conseil') ? council : feast),
  ...(evenings.some((id) => save?.quests?.[id]?.done) && fooled),
})
