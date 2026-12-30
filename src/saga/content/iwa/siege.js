// La bataille du mur : les textes de la grande épreuve « siege » quand elle se joue ici, dans iwa.armure.
// Même forme que `words` dans epreuves/siege/texte.js, mêmes clés de rôles. Une clé absente garde le texte d'origine.
// On défend le gong du poste. Il sonne à six heures du soir, les gens sortent, regardent le bout de la rue, et rentrent.
// Personne ne sait plus qui ils attendent. À la fin, l'aîné des Kanamono est pris dessous, et il tape.

// Rôle d'origine → qui le tient à Iwa. Rinô reste Rinô. Le petit Kanamono n'a pas de page : son nom est dans `names`.
export const roles = { kaede: 'enju', takeru: 'teppei', hatsu: 'hachiro', kihachi: 'mokichi' }

const names = {
  boki: 'Le petit Kanamono',
  coureur: 'Un cousin pressé', bouclier: 'Un cousin derrière une porte', porteur: 'Un cousin sous le bélier',
  sapeur: 'Un cousin et son tonneau', guetteur: 'Le cousin d’en haut', espion: 'Un tonneau', taupe: 'Un cousin, sous la terre',
}

const twistLines = {
  eboulement: ['kaede', 'La falaise lâche des pierres. Sur eux, sur nous, elle ne regarde pas. Moi, si. Attirez-les dessous. Pardon. C’est affreux, ce que je viens de dire.'],
}

const lines = {
  // ——— 1. Avant le tambour ———
  'prep.film': [
    ['kaede', '{n}. Teppei en avait compté trente. Il comptait d’un œil.'],
    ['hatsu', 'Le gong du poste. Je l’astique le lundi. Personne n’y touche. Même moi, je mets des gants.'],
    ['boki', 'On achète le bronze ! Le fer ! Les casseroles ! Et ce soir, pour le gong, on n’achète pas ! On se sert !'],
    ['kaede', 'Deux minutes. Des pièges, trois personnes à placer. J’ai fait un plan. Il est faux, on a bougé la charrette. Choisissez vite.'],
  ],
  'prep.encore': { kaede: ['On recommence. J’ai gardé le plan. J’ai seulement gommé la fin.', 'Encore une fois. Ils ont reculé de quarante mètres. Quarante et un. Pardon. Quarante.'] },
  'prend.filet': { rino: ['Un filet à mulets. Un bout au mur de gauche, un bout au mur de droite. Et regarde où tu mets les pieds, pour une fois.'] },
  'prend.huile': { hatsu: ['C’est l’huile de la lanterne. Le poste est dans le noir jusqu’à la fin du mois. Verse en marchant, et signe-moi un reçu.'] },
  'prend.troncs': { takeru: ['Des étais de mine. Il faut un permis pour les déplacer. Je suis le permis. Allez-y.'] },
  'prend.trappe': { kaede: ['Une toile. J’ai peint les pavés d’après nature. J’ai mis la fissure aussi. Je n’ai pas pu m’en empêcher.'] },
  'pose.filet': { rino: ['Tendu. À hauteur de cheville. C’est la hauteur que je préfère.', 'Bon nœud. Il est laid, il tiendra.', 'Encore un. Ce soir, je vais voir des entorses.'] },
  'pose.huile': { hatsu: ['Et dire que je balaie cette rue tous les matins.', 'Ça brille. Si mon capitaine voyait ça. Je n’ai pas de capitaine.'] },
  'pose.troncs': { takeru: ['Article 160 : on crie « attention » avant de lâcher. Je crierai après. Il n’y a pas de délai.', 'Calés. J’ai signé pour vous. Vous écrivez très mal.'] },
  'pose.trappe': { kaede: ['On ne voit plus le trou. Moi non plus. Quelqu’un a noté où il est ?', 'C’est ma première carte entièrement fausse. Elle est très ressemblante.'] },
  'prep.colle': { hatsu: ['Il était pour eux, celui-là.'], kaede: ['Je l’avais noté, pourtant. « Ici, ne pas marcher. » J’ai écrit trop petit.', 'Deux fois au même endroit. C’est une mesure très fiable.'] },
  'prep.vide': { kaede: ['Plus une planche. J’ai proposé ma table à dessin. Rinô a dit non.'] },
  'suit.takeru': { takeru: ['Je vous suis. À une distance réglementaire. Voire un peu plus.'] },
  'suit.rino': { rino: ['Marche. Je regarde tes talons, ça me calme.'] },
  'suit.hatsu': { hatsu: ['Pas si vite. J’ai la marmite d’un bras et l’épaule de l’autre.'] },
  'poste.takeru.barricade': { takeru: ['Je m’appuie dessus. Si je tremble, c’est la barricade qui tremble.'] },
  'poste.takeru.hauteur': { takeru: ['D’ici, j’ai des tuiles. Jet d’objet sur la voie publique, article 90. Je me verbaliserai demain.'] },
  'poste.takeru.cloche': { takeru: ['J’en arrête trois. Après, il faut un deuxième carnet.'] },
  'poste.rino.barricade': { rino: ['Une planche qui bouge, c’est comme une cheville. On serre, et on ne pose pas de questions.'] },
  'poste.rino.hauteur': { rino: ['Je vois leurs arcs. Et leurs semelles. Usées à gauche, tous. Même les cousins.'] },
  'poste.rino.cloche': { rino: ['Je lui mettrai une bande entre deux coups. J’ai soigné des mules plus nerveuses que ça.'] },
  'poste.hatsu.barricade': { hatsu: ['Je leur montre la marmite. C’est l’heure de la relève. Un homme qui a faim, ça se relève tout seul.'] },
  'poste.hatsu.hauteur': { hatsu: ['Attention en dessous. C’est de la soupe de poste. Ça ne se mange pas, ça se lance.'] },
  'poste.hatsu.cloche': { hatsu: ['Ma place, c’est là. Ça fait vingt ans que je lui tourne le dos, à ce gong. Je peux bien lui faire face un soir.'] },
  'prep.espion': { kaede: ['Il y avait quatre tonneaux, sur mon plan. J’en compte cinq. Mon plan était juste.'] },
  'prep.sandales': { rino: ['Ce tonneau a des sandales. Et un oignon au pied gauche. Il avance quand tu regardes ailleurs.'] },
  'prep.pris': { espion: ['Je faisais une estimation ! C’est gratuit, l’estimation !'] },
  'prep.vole': { boki: ['Merci pour le piège ! C’est du bon matériel ! On vous le rachète à moitié prix !'] },
  'prep.lent': { kaede: ['Vous hésitez depuis six secondes. Je ne dis rien. Je note.'], hatsu: ['Dors pas debout. C’est mon travail.'] },
  'prep.minute': { boki: ['Plus qu’une minute ! Mon frère dit que vous pouvez encore le rendre gentiment ! Il ne l’a pas dit, mais je le connais !'] },
  'prep.vingt': { kaede: ['Vingt secondes. On finit. On ne mesure plus. Je pose la règle. Voilà. Je l’ai posée.'] },
  'prep.pret': { kaede: ['Tout est à sa place. D’habitude, c’est à ce moment-là que ça penche.'] },
  'prep.seul': {
    takeru: ['Et moi, je me mets où ? Je n’insiste pas. Je constate.'],
    rino: ['Tu m’as oubliée. Ce n’est pas grave. Si, un peu.'],
    hatsu: ['Personne ne me donne d’ordre ? Bien. Je reste debout au milieu. J’ai de l’entraînement.'],
  },
  'prep.fin': [
    ['boki', 'Allumez les torches ! Pas la charrette ! Les torches !'],
    ['kaede', '{n} lumières. Vu d’ici, c’est presque joli. Pardon.'],
  ],

  // ——— 2. Les coureurs ———
  'cours.film': [
    ['rino', 'Pas d’armes, des mollets de messager. Ceux-là ne sont pas venus se battre.'],
    ['boki', 'Allez, les cousins ! Le premier qui le touche a une part ! Le dernier a la charrette !'],
    ['kaede', 'S’il sonne, toute la rue sort. En chemise. Elle sort toujours. Rentrez-leur dedans avant.'],
  ],
  'cours.encore': { kaede: ['Coupez-leur la route plus haut. Au niveau de la gouttière. J’ai mis une croix.', 'Ils partent moins nombreux. Deux ont lu le panneau de Teppei.'] },
  'cours.touche': {
    kaede: ['Un de moins. {reste} debout.', '{reste}. Je les compte sans les regarder tomber.', 'Encore un. {reste}. Il a dit pardon. Moi aussi.'],
    rino: ['Il a de la cheville, celui-là. Il en avait.', 'Par terre, à plat. C’est la première fois ce soir que quelqu’un est à plat.'],
    takeru: ['Excès de vitesse. C’est noté.', 'Interpellé ! Enfin, par vous. J’assistais.'],
    coureur: ['On m’avait dit que c’était un déménagement !', 'Je suis un cousin par alliance ! Par alliance !', 'Ma sandale ! Combien vous m’en donnez ?', 'Je me rends ! Au prix du jour !', 'J’avais dit que je préférais le cuivre !', 'Dites à ma femme que j’étais devant !'],
  },
  'cours.cloche': {
    hatsu: ['Il n’est pas six heures !', 'Rentrez chez vous ! Ce n’est pas lui ! Enfin. Ce n’est personne !', 'Ils sortent encore. Regarde-les, ils regardent le bout de la rue.'],
    kaede: ['Un de passé. Le gong en supporte encore {reste}.', 'Il a sonné. Une porte s’est ouverte. Neuf. Vingt.'],
    coureur: ['Je l’ai touché ! Il est à moi ! Il est lourd !'],
  },
  'cours.cote': { rino: ['Par la ruelle ! Ils évitent la barricade !', 'La ruelle ! J’entends des sandales derrière le mur !', 'À côté ! Ils passent là où on étend le linge !', 'Ça court dans la ruelle ! Sur la pointe des pieds, en plus !'] },
  'cours.perche': { rino: ['Ils courent le long des murs ! Des deux côtés ! Et ils courent bien, en plus !'] },
  'cours.volee': { kaede: ['Une ombre par terre, ça veut dire une flèche en l’air. Deux secondes. Un peu plus. Sortez de l’ombre.'] },
  'cours.voisin': { kihachi: ['Laissez passer ! C’est pour mon enterrement ! On ne fait pas un repas sans poireaux !'] },
  'cours.voisin.passe': { kihachi: ['Merci, tu es bien urbain ! Tu gagnes un rang !'] },
  'cours.voisin.touche': { kihachi: ['Mes poireaux ! C’est jeudi, l’enterrement ! Jeudi ! On n’est pas à la minute !'] },
  'cours.voisin.compte': { kaede: ['Celui-là n’était pas dans mes chiffres. Il a quatre-vingt-deux ans. Il courait plus vite que les autres.'] },
  'cours.echelle': { boki: ['Laissez passer l’échelle ! Elle est déjà vendue !'], kaede: ['Une échelle, en travers, à hauteur de genou. Sautez, et cueillez les porteurs.'] },
  'cours.saute': { takeru: ['Franchissement d’échelle. Il n’y a pas d’article. C’était beau, pourtant.', 'Par-dessus ! Sans permis, sans élan, et sans me prévenir !', 'Joli ! Je n’ai rien vu, officiellement. Les porteurs !'], kaede: ['Soixante centimètres. Il en fallait cinquante. Les porteurs, maintenant.', 'Cinquante et un. J’ai fermé les yeux au cinquantième. Les porteurs !', 'Quatre-vingts ! C’est du gaspillage. Prenez les porteurs, vite.'] },
  'cours.barreaux': { hatsu: ['Entre deux barreaux. J’ai mis trois nuits à en sortir, moi, une fois.'], rino: ['Avec le front. Bon. Le front, ce n’est pas mon rayon.'] },
  'cours.dernier': { boki: ['Tout le monde ! Même toi, le beau-frère ! Lâche cette brioche !'] },
  'cours.fin': [['kaede', '{reste} coureurs. Il a sonné : {n}. Les gens sont rentrés. Ils ont laissé les lampes allumées.']],
  'cours.parfait': [['kaede', '{reste} coureurs, et il n’a pas sonné. Personne n’est sorti pour rien. Je crois que je suis content. Je vérifierai demain.']],

  // Le gong, quand le héros le frôle.
  'cloche.frole': { hatsu: ['Les mains dans les poches, toi !', 'Tu veux le frotter ? Il y a un chiffon. Lundi.'], kaede: ['Celui-là, je ne le compte pas. Personne n’est sorti. Si. Un.'] },

  // ——— Les pièges et les alliés ———
  'piege.filet': { hatsu: ['Bonne pêche. On les rend à qui, après ?', 'Restez tranquilles, là-dedans ! Vous abîmez le filet !'] },
  'piege.huile': { coureur: ['Qui a ciré la rue ?', 'Je m’en vaaais !', 'Poussez-vous ! Je n’ai plus de freins !', 'Je suis déjà passé ici ! Dans l’autre sens !'], hatsu: ['Voilà ce que c’est, une rue bien entretenue.', 'Vingt ans que je leur dis de ne pas courir.', 'Un mois de lanterne par terre. Ça valait le coup.'] },
  'piege.troncs': { takeru: ['Attention ! Voilà. Je l’ai dit.'], rino: ['Six troncs, douze chevilles. Je vais chercher mes bandes.'] },
  'piege.trappe': { kaede: ['Ils ont marché sur ma carte. Pardon ! Non. Pas pardon.'], coureur: ['La rue ! La rue est en tissu !'] },
  'allie.tuile': { takeru: ['Touché ! Je visais la sommation.', 'Une tuile. Ça fait un ryô d’amende. Je m’en dois quatre.', 'Elle m’a échappé. Elle a très bien visé.', 'Il a levé la tête. Il ne faut jamais lever la tête. C’est affiché en bas.', 'Chute de tuile. Cause : le vent. Il n’y a pas de vent. Je corrigerai.'] },
  'allie.garde': { takeru: ['Halte ! Il s’est arrêté ! Il s’est vraiment arrêté !', 'Deux ! Personne n’obéit jamais, d’habitude !', 'Trois. J’ai les jambes en coton. Quelqu’un a une chaise ?'] },
  'allie.recloue': { rino: ['C’est cloué. Droit. Tout le reste penche, je ne garantis rien.', 'Une planche de plus. C’était l’enseigne d’un cordonnier. Il comprendra.'] },
  'allie.bande': { rino: ['Le gong est bandé. Il résonnera un peu moins. Moi, ça me fait des vacances.'] },
  'allie.soupe': { hatsu: ['Soupe !', 'Un bol pour le grand maigre !', 'Et ça, c’est le fond !'] },
  'allie.gronde': { hatsu: ['Tu essuies cette trace de doigt. Tout de suite.', 'Matricule ? Tu n’en as pas ? Alors tu n’es pas là. Dehors.'] },
  'allie.deserte': { hatsu: ['Asseyez-vous. J’en fais toujours pour deux. Je n’ai jamais su pourquoi.'], coureur: ['Il y a une place ? Une vraie, avec un bol ? Moi, j’arrête.'] },
  'coup.fleche': { rino: ['C’est la manche. Tu saignes un peu, tu râles beaucoup. Tu vas bien.', 'Regarde par terre ! C’est tout ce que je demande aux gens, dans la vie !'], kaede: ['L’ombre d’abord, la flèche ensuite. Toujours dans cet ordre-là.'] },
  'coup.caillou': { kaede: ['Pardon ! C’est la falaise. C’est un peu moi. Reculez de deux pas.'] },
  'caillou.eux': { boki: ['La montagne nous jette des pierres ! On lui a rien acheté !'] },
  'souffle.bas': { rino: ['Tu respires par la bouche et tu boites des deux pieds. Recule. C’est un ordre de soigneuse.'] },

  // ——— 3. Les portes et l'oie ———
  'porte.film': [
    ['rino', 'Ce ne sont pas des boucliers. Ce sont des portes. Il y en a une avec son paillasson.'],
    ['boki', 'Du chêne ! Du plein ! Démontées ce matin dans le Quartier Neuf ! Avancez, les cousins ! Pas toi, la tienne s’ouvre !'],
    ['kaede', 'J’ai mesuré ces portes. Une par une. De face, elles tiennent. Passez derrière. Et faites attention aux gonds, ils sont d’origine.'],
  ],
  'porte.encore': { kaede: ['Une porte, ça n’a qu’un bon côté. Ils sont de l’autre.', 'Ils tournent moins vite. Quarante kilos chacune. Je les plains un peu.'] },
  'porte.toque': { bouclier: ['On est à table !', 'C’est la porte d’à côté !', 'Il n’y a que moi ! Et je dors !', 'On a déjà donné !', 'Si c’est pour le loyer, je suis mort !', 'Entrez pas !'] },
  'porte.conseil': { kaede: ['Vous frappez, ils ne vont pas ouvrir. Faites le tour.'] },
  'porte.dos': {
    bouclier: ['Ah ! Quelqu’un est entré !', 'Je la rends ! Elle grinçait, de toute façon !', 'C’est pas ma porte ! C’est pas mon dos !', 'Aïe ! J’ai la poignée dans les côtes !'],
    kaede: ['Une porte de moins. {reste}. Je sais à qui elle est. Je la rapporterai.', '{reste}. Personne n’a sonné avant d’entrer. C’est mieux.'],
    takeru: ['Violation de domicile. Dans la rue. C’est un cas très rare.'],
  },
  'belier.film': [
    ['boki', 'Le bélier ! On l’a eu au poids ! Reculez, c’est une pièce unique !'],
    ['takeru', 'C’est une oie.'],
    ['boki', 'C’était l’enseigne d’une rôtisserie ! Le vendeur a dit : c’est têtu, et ça fonce ! On n’a pas demandé de quoi il parlait !'],
  ],
  'belier.conseil': { kaede: ['Huit porteurs, quatre de chaque côté. Prenez-la par le côté. Ça lâche toujours par le côté. Je m’y connais.'] },
  'belier.tourne': { takeru: ['Elle fait demi-tour ! Dans une rue à sens unique ! Sautez !'], boki: ['On tourne ! À gauche ! L’autre gauche ! Baissez la tête !'] },
  'belier.coup': {
    kaede: ['La barricade tiendra encore {reste} coups. C’est une estimation. Non. C’est exact.', '{reste} coups. Ensuite, elle tombe vers nous.'],
    hatsu: ['Ma table ! La chèvre en avait déjà mangé un coin !'],
    boki: ['Encore un coup d’oie ! Doucement ! Elle est fragile du cou !'],
    takeru: ['Je n’ai pas bougé. Mes dents, si.'],
  },
  'porte.pousse': { kaede: ['Ils poussent. Elle glisse de quatre doigts. Prenez-les de dos !'], hatsu: ['On ne pousse pas ! On fait la queue, comme au rapport !'] },
  'belier.lache': { porteur: ['Je lâche ! J’ai une hernie !', 'Débrouille-toi, cousin !', 'Elle m’a regardé toute la journée !', 'Je voulais porter la soupe, moi !'] },
  'orage.annonce': { rino: ['Tout le ciel ! Il n’y a plus de par terre ! C’est de l’ombre partout !'] },
  'orage.encore': { rino: ['Ça recommence ! Il ne reste que deux portes debout ! Enfin, couchées !'] },
  'orage.abri': { kaede: ['Leurs portes sont par terre ! Dessous, vite ! C’est du chêne, trois doigts d’épaisseur !'] },
  'orage.seul': { kaede: ['Pas de porte ? Contre la barricade ! Collez-vous !'] },
  'orage.sauf': { kaede: ['Neuf flèches dans le bois. Aucune dans vous. Je préfère ce chiffre-là.', 'C’est la porte de la boulangère. Elle va demander, pour les trous.'], boki: ['Vous abîmez la marchandise ! On les revendait demain, ces portes !'] },
  'oie.tombe': { kaede: ['Elle est couchée ! Passez côté gong, et poussez-la vers eux. Ça descend de deux degrés, elle ira toute seule.'] },
  'oie.sens': { kaede: ['Pas vers le gong ! L’autre pente ! L’autre !'] },
  'oie.roule': [
    ['boki', 'Pourquoi elle revient ? Qui lui a dit de revenir ?'],
    ['takeru', 'Huit, neuf, dix. Couchés. Je n’ai pas assez de papier.'],
  ],
  'porte.fin': [['kaede', 'Plus de portes. Ce soir, il y a douze familles qui ne peuvent pas fermer chez elles. Personne ne s’est plaint. C’est nouveau.']],

  // ——— 4. La trêve, la poudre, la tour ———
  'treve.film': [
    ['boki', 'Pouce ! On fait une pause ! C’est quoi, cette odeur ?'],
    ['hatsu', 'La soupe du poste. Je l’ai mise à chauffer pour la relève. Il n’y a pas de relève.'],
    ['kaede', 'Une marmite entre deux camps. On ne frappe plus personne jusqu’à la dernière cuillère. Je surveille les cuillères.'],
  ],
  'treve.encore': { hatsu: ['Je la remets sur le feu. Asseyez-vous. Les mêmes places.', 'Encore ? Bon. J’ai ajouté de l’eau. Et le sac.'] },
  'treve.choix': { hatsu: ['Je la pose où ? Chez eux, ou chez nous ? Décide, c’est lourd.'] },
  'treve.presse': { hatsu: ['J’ai l’épaule qui part. Celle qui tient la soupe.'] },
  'treve.eux': [
    ['boki', 'Pour nous ? D’abord ? Il y en a un qui me demande si c’est un piège. Il a déjà fini son bol.'],
    ['kaede', 'Quatre se sont endormis. Dans une rue en pente. Au matin, ils seront tous contre le mur d’en bas. Comme tout ce qu’on pose dans cette ville.'],
  ],
  'treve.nous': [
    ['takeru', 'Je suis en service. Je ne mange pas en service. Remplissez-le bien.'],
    ['boki', 'On peut sentir ? On ne touche pas ! On sent !'],
  ],
  'treve.milieu': [['hatsu', 'Personne ne tranche. Au milieu, alors. Chacun se lève, chacun dit bonsoir.']],
  'treve.sel': { boki: ['Il y a du sel ? C’est pour mon frère. Il dit que non. C’est qu’il en veut.'] },
  'treve.sel.pris': { hatsu: ['Le sel du poste ? Il est sur l’inventaire. Rapporte la boîte. Et dis-leur de ne pas la vendre.'] },
  'treve.sel.donne': { boki: ['Merci. Il ne dira rien. Regardez ses oreilles. Là, il est content.'] },
  'treve.compte': [
    ['boki', '{n} bols ! Tous rendus ! On n’en a gardé aucun ! On a hésité !'],
    ['kaede', '{reste} assis.'],
    ['boki', '{n}. Je connais mes cousins.'],
    ['kaede', '{reste} assis. Et un que je sens dans les semelles. Il creuse. Personne ne creuse, ici. Personne !'],
  ],
  'treve.taupe': { kaede: ['Sous la rue ! Il va vers le gong ! Marchez-lui dessus ! Sortez-le de là !'] },
  'treve.taupe.prise': { taupe: ['Je sors ! Je sors ! Il fait noir, là-dedans !'] },
  'treve.taupe.passe': { taupe: ['Bonsoir. J’ai tapé, personne n’a répondu.'], boki: ['Ce n’est pas un cousin. Si. Mais du côté de ma mère.'] },
  'treve.rompue': { hatsu: ['Il a un bol dans les mains. On ne touche pas à un homme qui a un bol dans les mains.'] },
  'poudre.debut': [
    ['boki', 'Merci pour la soupe ! C’était très bon ! Et maintenant, la poudre !'],
    ['kaede', 'De la poudre de mine. Dans une ville qui se fend. Côté gong, et renvoyez-la-leur. Doucement. Non. Fort.'],
  ],
  'poudre.encore': { kaede: ['La mèche dure cinq secondes. Vous en perdez deux à réfléchir. Je vous comprends.', 'Côté gong, et poussez vers eux. J’ai tracé une flèche. Elle a sauté.'] },
  'poudre.pose': { sapeur: ['Livraison ! Pas de retour !', 'C’est allumé ! Je m’éloigne !', 'Tiens, cadeau de la famille !'] },
  'poudre.renvoi': { sapeur: ['J’avais dit : pas de retour !', 'Il me suit ! Pourquoi il me suit ?', 'Cousin ! C’est pour toi !'], takeru: ['Renvoyé. Avec accusé de réception.', 'Retour à l’expéditeur. Il n’a pas voulu signer.', 'Colis refusé. Motif : ça fume.', 'Marchandise non conforme. Rendue au propriétaire. Un peu vite.'] },
  'poudre.sens': { kaede: ['Vers eux ! Pas vers nous ! Nous, c’est ici !', 'Le gong derrière vous. Le tonneau devant. Pas l’inverse, je vous en supplie.'], hatsu: ['Ma soupe est par là !'] },
  'poudre.suie': { rino: ['Noirs des pieds à la tête. Je ne vois plus leurs semelles. C’est très reposant.'], sapeur: ['Qui a éteint ?', 'J’ai perdu un sourcil ! Je l’avais depuis toujours !'] },
  'poudre.mur': { hatsu: ['Le mur de la caserne ! Il ne tenait que par la peinture !'], kaede: ['Elle en supporte encore {reste}. La falaise, je ne sais pas. Je ne veux pas savoir.'] },
  'poudre.sapeur': { sapeur: ['Je l’ai lâché ! Il est allumé et je l’ai lâché !'], kaede: ['Il s’en va. Il a laissé son tonneau. À vous.'] },
  'tour.film': [
    ['boki', 'Et voilà la tour ! Tout en matériaux de récupération ! Il y a même une fenêtre !'],
    ['takeru', 'Ils n’ont pas de permis de construire.'],
    ['rino', 'Huit mètres, quatre roues. Toutes usées à gauche.'],
    ['kaede', 'Elle penche de trois degrés. Il me faut {reste} tonneaux dans les roues. Ensuite, je peux vous donner l’heure de la chute.'],
  ],
  'tour.touche': { kaede: ['Un degré de plus. Encore {reste}.'], guetteur: ['Ça bouge ! C’est normal, que ça bouge ?', 'Je voudrais redescendre ! Qui a l’échelle ? Vendue ? Comment ça, vendue ?', 'Ne riez pas ! Quand on rit, ça penche !'] },
  'tour.pres': { rino: ['Elle arrive ! Elle va nous poser sa fenêtre sur la tête !'], kaede: ['Onze mètres. Dix et demi. Elle ne doit pas toucher la barricade !'] },
  'tour.volee': { rino: ['Ils tirent d’en haut ! Les pieds hors de l’ombre !'] },
  'tour.chute': [
    ['kaede', 'Quatre. Trois. Deux. Un. Elle tient. Je me suis trompé.'],
    ['guetteur', 'Personne ne respire. Personne.'],
    ['rino', 'Oh. Un moineau.'],
  ],
  'tour.fin': [['kaede', 'Deux secondes de retard. J’avais oublié le moineau. Je le mettrai sur la carte.']],
  'tour.deux': { boki: ['Il y en a une autre ! C’était un lot !'] },

  // ——— 5. L'aîné des Kanamono ———
  'chef.film': [
    ['boki', 'Il y va lui-même ! Vous l’avez cherché ! Grand frère, pense à ton dos !'],
    ['capitaine', 'Le gong.'],
    ['boki', 'Il dit bonsoir. Il dit que c’est du beau bronze et que vous l’entretenez bien. Il ne dit pas tout ça. Mais je l’entends.'],
    ['kaede', 'Il charge droit, il a la tête basse, il ne regarde pas les meubles. Mettez un meuble entre vous deux.'],
  ],
  'chef.encore': { kaede: ['La ligne rougit, puis elle blanchit. Entre les deux, il y a une seconde. Elle est à vous.', 'Il a mal au genou droit depuis tout à l’heure. J’ai pris des notes.'], boki: ['Il veut bien recommencer ! Je crois qu’il s’est fait un ami !'] },
  'charge.meuble': {
    capitaine: ['Du pin. Ça ne vaut rien.', 'Encore une armoire.', 'Qui a mis ça là ?'],
    hatsu: ['Mon râtelier ! Il n’a jamais servi ! Il servait à ça !', 'Celui-là était bancal. C’est réglé.'],
    kaede: ['Il est sonné ! Frappez !'],
  },
  'charge.pile': { hatsu: ['En plein dans le placard à balais. Il y a une justice.'], boki: ['Il est tombé sur la commode ! Il tombe toujours sur les commodes !'] },
  'charge.rate': { capitaine: ['Je vérifiais le pavé.', 'C’est la rue qui penche.'], takeru: ['Un demi-pas. J’ai fermé les yeux, on m’a raconté.'], boki: ['Il voulait voir le quartier !'] },
  'charge.touche': { rino: ['Pas sur la ligne ! Combien de fois je l’ai dit, de regarder tes pieds ?', 'Assieds-toi. Non ! Debout ! Il revient !'], kaede: ['Rouge, elle prévient. Blanche, c’est trop tard. Partez au rouge.'], hatsu: ['Aïe. J’ai eu mal à l’épaule. La mienne.'] },
  'charge.feinte': { kaede: ['Il vise deux fois ! La première ligne ne compte pas !'], takeru: ['C’est une feinte ! C’est déloyal ! Je cherche l’article !'] },
  'charge.mur': { hatsu: ['Sors de derrière ma barricade ! C’est toi qu’il veut !'], boki: ['Il ne vous voit plus, alors il tape sur le mur ! Il est très direct !'] },
  'charge.vide': { takeru: ['Un autre meuble ! C’est la commode des amendes ! Prenez-la, prenez-la !'], hatsu: ['Le banc de la guérite ! Il était dur, de toute façon !'] },
  'chef.frappe': { capitaine: ['Bien.', 'C’est le genou. Il était déjà comme ça.', 'J’ai connu pire. En famille.'], boki: ['Aïe ! Non, pas moi ! Lui ! Mais aïe quand même !'], takeru: ['Coup porté dans les règles. Je le certifie.'] },
  'chef.manque': { boki: ['Il s’est relevé ! Je vous l’avais dit, qu’il se relève !'], kaede: ['Vous aviez trois secondes. Il en reste zéro. Éloignez-vous.'] },
  'anneau.film': [
    ['capitaine', 'Fini, les meubles.'],
    ['boki', 'Je lui avais dit de regarder devant lui ! Il m’a écouté ! C’est la première fois ! Pardon, c’est contre vous !'],
    ['kaede', 'Il frappe le sol, et ça court en rond, comme dans l’eau. Sautez l’onde. Attendez que la hampe se coince.'],
  ],
  'anneau.saute': { takeru: ['Et hop ! Je ne saute pas. J’accompagne.', 'Encore ! Très réglementaire !'], hatsu: ['Lève les pieds ! Il balaie moins bien que moi !'] },
  'anneau.touche': { hatsu: ['En cadence ! Une, deux ! Pas deux, une !'], rino: ['Tes chevilles ! Saute quand il est à deux pas, pas quand il est dessous !'] },
  'anneau.coince': { rino: ['C’est coincé ! Vas-y !'], capitaine: ['Ce pavé tire de son côté.', 'Une minute. Non. Je l’ai.'] },
  'anneau.rythme': { boki: ['Il va plus vite, maintenant ! Je n’ai rien dit ! Il va plus vite !'] },
  'oie.film': [
    ['boki', 'On a remis l’oie debout ! On lui a mis les roues de la charrette !'],
    ['capitaine', 'Tout droit.'],
    ['boki', 'Grand frère, elle n’a pas de freins ! Il s’est assis. Il s’est assis devant. Bon. Tout droit !'],
    ['kaede', 'Tout ce qui reste, en travers, du plus léger au plus lourd ! Courez ! Je mesure !'],
  ],
  // Le lit du fond : personne n'y dort depuis dix ans, et Hachiro refait le drap tous les matins.
  'oie.meubles': { hatsu: ['Videz la caserne ! Tout par la fenêtre ! Pas le lit du fond ! Je ne sais pas à qui il est, mais pas celui-là !'] },
  'oie.poireaux': { kihachi: ['Prends mes poireaux ! Une charrette entière ! Je mourrai plus tard !'] },
  'oie.sanspoireaux': { kihachi: ['Il me restait une charrette de poireaux ! Je la garde ! Tu sais très bien pourquoi !'] },
  'oie.arme': { kaede: ['Placé. À une main près. C’est mieux que mes maisons.', 'Bien. Plus bas. J’ai la distance. Je préfère ne pas vous la dire.', 'Ça tiendra. Un peu. Le suivant !'], rino: ['C’est tendu ! File ! Sur la pointe !'], takeru: ['Celui-ci est en règle ! Au suivant !'] },
  'oie.rate': { kaede: ['Tant pis pour celui-là. Il en reste. Courez.'], boki: ['On prend de la vitesse ! Ce n’était pas prévu, la vitesse !'] },
  'oie.roue': { boki: ['Il y a un poireau dans la roue ! Qui met un poireau dans une roue ?'] },
  'oie.freine': { boki: ['On ralentit ! Grand frère, on ralentit, on peut descendre !', 'C’était quoi, ça ? Une commode ? Encore une commode ?', 'Pardon, l’oie ! Pardon !'], capitaine: ['Plus vite.', 'Tiens-toi à moi.'] },
  'oie.sel': { boki: ['Je freine avec les pieds ! Ne le dites pas à mon frère ! C’est pour le sel !'] },
  'oie.corde': [
    ['capitaine', 'Il est à moi.'],
    ['kaede', 'Il a raison. Donnez-le-lui ! La corde !'],
  ],
  'oie.corde.presse': { kaede: ['La corde, contre le poteau ! Coupez !'] },
  // Dix-neuf jours, on a tapé sous cette ville. Personne ici ne s'en souvient encore. Leurs mains, si.
  'fin.film': [
    ['boki', 'Grand frère ?'],
    ['boki', 'Il ne dit rien. D’habitude, il ne dit rien, mais je l’entends.'],
    ['capitaine', 'Il fait noir.'],
    ['hatsu', 'Il est bien au chaud. Laissez-le réfléchir, je sers la soupe.'],
    ['boki', 'Il tape. Écoutez. Il tape, là-dessous !'],
    ['kaede', 'Soulevez-le ! Tout le monde ! Les leurs, les nôtres, ça m’est égal ! Soulevez !'],
    ['hatsu', 'On ne laisse pas quelqu’un taper. Je ne sais pas d’où je tiens ça.'],
  ],
}

const goals = {
  prep: ['Avant le tambour', 'Pose tes pièges et place tes alliés avant l’assaut.'],
  cours: ['Les cousins pressés', 'Arrête les coureurs avant qu’ils ne fassent sonner le gong.'],
  porte: ['Les portes des autres', 'Passe derrière les portes, et fais tomber le bélier.'],
  tour: ['La soupe et la poudre', 'Renvoie les tonneaux de poudre et renverse la tour.'],
  chef: ['Le poids du bronze', 'Ne cède pas le gong à l’aîné des Kanamono.'],
}

const failures = {
  traps: ['Le tambour a roulé. En face, ils ont regardé la rue vide, puis ta main vide, et ils ont pris leur temps.', 'Un seul piège pour soixante cousins. Ils l’ont contourné en se tenant la main.'],
  allies: ['Tout le monde attendait une consigne. Teppei en a écrit une. Elle disait d’attendre.', 'Le tambour a roulé. Au rempart, trois personnes se demandaient encore où se mettre.'],
  cours: ['Le gong a tellement sonné que toute la rue est dehors, en chemise. Elle regarde le bout de la rue. Il n’y vient personne.', 'Les cousins se disputent le gong. Ils en sont à qui portera quel bout.'],
  coursSouffle: ['Des gens qui ne te regardaient même pas t’ont marché dessus. L’un d’eux s’est excusé.', 'Entre l’échelle et les flèches, il fallait choisir. Tu as pris les deux.'],
  porte: ['La barricade a cédé. L’oie est entrée la première, le bec haut. Hachiro l’a saluée sans le vouloir.', 'La barricade est par terre. Enju mesure les morceaux, il ne sait pas quoi faire d’autre.'],
  porteSouffle: ['Tu as frappé à toutes les portes. La dernière s’est ouverte. Fort.', 'Une porte du Quartier Neuf t’a claqué au nez. C’est du bon chêne, rien à dire.'],
  poudre: ['La barricade est partie par morceaux. Le plus gros a traversé la rue sans regarder.', 'Tout a sauté. La table du poste est sur un toit. Hachiro demande qui va la verbaliser.'],
  tour: ['La tour a posé sa passerelle sur le mur. Ils sont descendus un par un, en remerciant Teppei, qui leur tenait la main.', 'La tour est arrivée. Elle penchait, elle grinçait, et elle est arrivée quand même.'],
  poudreSouffle: ['Ton tonneau et toi, vous ne vous êtes pas quittés à temps.', 'La mèche était courte. Rinô t’essuie la figure, et elle ne dit rien. C’est mauvais signe.'],
  mur: ['La barricade a cédé pendant que tu reprenais ton souffle derrière. {capitaine} t’a enjambé sans un mot.'],
  chef: ['Tu as arrêté {capitaine} avec les côtes. Il t’a aidé à te relever, puis il a continué.', 'La ligne était rouge, puis blanche. Tu étudiais encore la couleur.'],
  anneau: ['L’onde t’a pris les chevilles. Rinô a fait un bruit que tu ne lui connaissais pas.', 'Tu as très bien sauté. Une seconde trop tard, mais très bien.'],
  oie: ['L’oie a traversé la rue, la barricade, puis le gong. Les six heures ont sonné toutes en même temps.', 'On n’arrête pas une oie sans freins avec deux planches et un regard.'],
  corde: ['La corde est entière. Le gong est parti sur le dos de l’oie. À six heures, demain, personne ne sortira.', 'Tout le monde criait « la corde ». Le temps de trouver laquelle, il était chargé.'],
}

const s = (n) => (n > 1 ? 's' : '')
const hud = {
  goods: { filet: 'le filet à mulets', huile: 'l’huile de la lanterne', troncs: 'les étais', trappe: 'la rue en toile' },
  posts: { barricade: 'la barricade', hauteur: 'le poste en hauteur', cloche: 'le gong' },
  ready: 'Le gong : on est prêts',
  atBell: 'Au gong !',
  cours: (left, rings, breath) => `${left} coureur${s(left)} · le gong tient encore ${rings} coup${s(rings)} · souffle ${breath}`,
  coursOver: 'La rue est à nous, pour l’instant',
  moleTruce: 'Marche sur la bosse avant qu’elle n’arrive au gong',
  goRound: 'Passe côté gong',
  tourOver: 'La tour est tombée. Enju avait presque l’heure',
  bell: 'Le gong',
  cut: 'Coupe la corde du gong',
}

export const texts = { names, twistLines, lines, goals, failures, hud }
