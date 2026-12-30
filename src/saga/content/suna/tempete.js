// La vague de verre : les textes de la grande épreuve « tempete » quand elle se joue ici, dans suna.cloche.
// Même forme que epreuves/tempete/texte.js, mêmes clés de rôles. Une clé absente garde le texte d'origine.
// Deux guides qui ne voient rien : Shirabe compte les gens à l'oreille, Hokusen est presque aveugle et prête son char.
// On cherche Tobio, qui ment avec des chiffres. Cette nuit, il a crié la vérité à tout le souk, et on lui a donné deux ryôs.

// Rôle d'origine → qui le tient à Suna. L'ordre des quatre passagers est celui de la rue.
export const roles = {
  kaede: 'shirabe', gohachi: 'hokusen', hamano: 'fusa', tomeko: 'masae', kanroku: 'heikichi', sokabe: 'shigeto', ministre: 'ririka', kyuta: 'monpei',
}
// L'oiseau est celui d'Okume. Il corrige tout ce qu'il répète.
export const names = { cancan: 'Virgule' }

const phases = [
  { id: 'amarres', name: 'Les cordes', goal: 'Resserre les cordes avant que la rue descende sans toi.' },
  { id: 'radeau', name: 'La Fragile', goal: 'Penche-toi pour diriger le char à voile, et ramasse tout le monde.' },
  { id: 'voix', name: 'La voix qui ment', goal: 'Trouve Tobio dans le noir, puis ramène-le.' },
]

const twist = { sable: ['kaede', 'Ce vent porte du sable et du verre pilé. Debout au milieu, personne ne tient. Un mur ou un poteau, rien d’autre.'] }

const gusts = [
  'Ça siffle ! Un mur ou un poteau, vite !',
  'Du sable et du verre ! Dos au mur, les yeux fermés ! Fais comme moi !',
  'Elle prend son souffle ! Nous, on prend un mur !',
  'Encore une ! Attrape quelque chose de plus vieux que moi !',
  'Ça revient ! Un poteau ! Le premier que tu touches, c’est le bon !',
]

// ——— 1. Les cordes ———
const amarres = {
  film: [
    ['kaede', 'J’ai écouté toutes les maisons. Ça respire partout, sauf à un endroit. Il manque {X}.'],
    ['gohachi', 'Elle, c’est la Fragile. Ce n’est pas un nom. C’est ce qu’il y avait d’écrit sur les caisses, et je l’ai bâtie avec les caisses.'],
    ['kaede', 'On partira quand tout le reste tiendra. Les cordes d’abord. Et fais du bruit, toi. Quand tu te tais, je te perds.'],
  ],
  mode: 'Mets-toi contre le poteau et ne bouge plus : la corde se serre. Moi, je passerai le pouce dessus après.',
  names: { radeau: 'La Fragile', etal: 'Les tapis de Kichi', baignoire: 'La marmite de Masae', cloche: 'La grande dame-jeanne', armoire: 'Les registres du Comptoir' },
  warn: gusts,
  warnSand: gusts,
  tumble: [
    ['gohachi', 'J’ai entendu une clochette passer. Vers le haut.'],
    ['gohachi', 'Ce bruit-là, c’était un genou. Le tien.'],
    ['kaede', 'Fa, si, do. Ça, c’est quelqu’un qui roule. Debout.'],
    ['kaede', 'Lève-toi. Et parle, que je sache où.'],
    ['kichi', 'Tant que tu es par terre, regarde ce tapis ! Non ? Après, alors !'],
    ['gohachi', 'Le sable, ça se traverse. Pas en volant.'],
  ],
  braced: [
    ['gohachi', 'Pas bougé. Tu ferais un bon four.'],
    ['kaede', 'Bien. Je préfère quand je sais où tu es.'],
    ['kichi', 'Tu tiens mieux que mes clous !'],
    ['gohachi', 'Ça tient. Je le sens dans la dalle.'],
  ],
  knot: [
    ['gohachi', 'Hm. C’est noué comme un lacet. Ça tiendra comme un lacet. Continue.'],
    ['gohachi', 'Bien serré. Je n’ai rien dit.'],
    ['kaede', 'La corde est montée d’un ton. C’est qu’elle tient.'],
    ['gohachi', 'Une de faite. C’était quoi, au bout ? Que je m’y intéresse.'],
    ['gohachi', 'Hm.'],
  ],
  double: [
    ['gohachi', 'Un double. Neri fait ça, quand elle est en colère.'],
    ['kaede', 'Une quinte ! Tu l’as serrée jusqu’à la quinte !'],
    ['gohachi', 'Celui-là, il faudra le couper. Je prêterai les ciseaux.'],
  ],
  alarm: {
    radeau: 'La Fragile glisse, je l’entends ! Retiens-la, on n’en a qu’une !',
    etal: 'Les tapis de Kichi battent des ailes ! Elle va dire que c’était dans le prix !',
    baignoire: 'La marmite se balance ! Pense à Masae ! Pense à nous, après !',
    cloche: 'Ma dame-jeanne tire sur sa corde ! Neuf jours de travail !',
    armoire: 'Les registres du Comptoir s’agitent. Il faut les sauver. Je suppose.',
  },
  gone: {
    etal: 'Envolés, les tapis de Kichi. J’entends Fusa ne pas rire. Elle le fait très fort.',
    baignoire: 'La marmite est partie. Qui le dit à Masae ? Moi, je suis vieux.',
    cloche: 'Elle s’en va en chantant, ma dame-jeanne. Elle n’a jamais été aussi juste.',
    armoire: 'Les registres sont dans le désert. Toutes les dettes de la ville. Je n’ai rien vu.',
  },
  hamano: {
    come: [
      'Je prends celle-ci. C’est la meilleure corde de la rue, et elle attache n’importe quoi.',
      'Encore moi. Il m’en faut une deuxième. C’est très lourd, ce que je retiens.',
    ],
    alert: 'On défait une corde ! Un pas sec, des talons : c’est Fusa ! Va la voir !',
    caught: 'C’était pour attacher en face. Elle a laissé sa porte ouverte. Elle laisse toujours tout ouvert.',
    turned: 'Bon. Je vais la tenir, celle-ci. En face prétend que je ne sais que tirer. Nous verrons.',
    holds: [
      'C’est lourd. Ne dites pas à en face que j’ai dit que c’était lourd.',
      'Regardez-moi bien. On ne me reverra pas décoiffée.',
      'Je ne lâcherai pas. J’ai de bons doigts et un très mauvais caractère.',
    ],
    took: 'J’ai la corde. Le reste est parti. En face va encore dire que je tire trop fort.',
  },
  last: {
    call: ['kaede', 'Tout le monde tient une corde. Il ne reste que la Fragile, et elle tire comme une mule. À toi.'],
    three: 'Trois grosses, l’une derrière l’autre ! Au poteau, et ne lâche rien !',
    hold: [
      'Tiens ! C’est comme le verre : celui qui lâche ramasse !',
      'Tu tiens ? Réponds ! Je ne vois pas, moi !',
      'La corde chante ! Shirabe dit que c’est faux ! Tiens quand même !',
      'Encore une ! Pense à quelque chose de lourd !',
    ],
    // Dans l'ordre où ils arrivent : un meuble, une porte, un parasol.
    thrown: ['Un meuble ! Je l’entends grincer ! Décale-toi !', 'Une porte ! Elle claque toute seule ! Décale-toi !', 'Un parasol ! Fermé, le traître ! Bouge !'],
    hit: ['Il fallait bouger. Même moi, je l’avais vu.', 'Avec le front. Donne. Hm. Un bouchon de carafe. Ça dégonflera.'],
  },
  end: [
    ['gohachi', 'Ça tient. Tout tient. Je sens la rue qui tire, et tes nœuds qui disent non.'],
    ['gohachi', 'Le poteau, par contre. Il bouge. La rue aussi. Shirabe ? On s’en va.'],
    ['kaede', 'Alors reste à bord, et ramasse tout ce qui crie ! Moi, je prends l’escalier. Il est en ré, je le connais.'],
  ],
  failed: {
    ropes: [
      'Trop de cordes ont lâché. La rue s’en va par morceaux, et Hokusen les nomme au bruit.',
      'Plus de tapis, plus de marmite. Shirabe trouve que le silence sonne faux.',
      'Le souk vient de déménager sans laisser d’adresse.',
    ],
    raft: [
      'Le char descend la rue sans personne. Il évite très bien les murs.',
      'La Fragile est partie toute seule. Hokusen lui fait au revoir de la main, du mauvais côté.',
    ],
  },
  text: { thief: 'Fusa défait une corde : va la voir de près', last: 'Tiens la corde de la Fragile sans bouger' },
}

// ——— 2. La Fragile ———
const radeau = {
  film: [
    ['gohachi', 'Elle va du côté où on se penche. Je l’ai menée des années, les yeux dans le brouillard. Je n’ai touché que des murs.'],
    ['kaede', 'J’en entends quatre sur ta route. Une qui râle, un qui s’excuse, un qui compte, une qui récite. Après, il manquera encore {X}.'],
    ['gohachi', 'Moi, je tiens le mât. Enfin, j’espère que c’est le mât.'],
  ],
  mode: 'À droite du pont pour aller à droite, devant pour filer, derrière pour freiner. Et si on cogne, dis-moi dans quoi.',
  call: {
    tomeko: ['Par ici ! Trois jarres et une femme ! Dans cet ordre !', 'Arrête-toi ! J’ai du bouillon chaud et les pieds froids !'],
    kanroku: ['Pardon ! Si ça ne vous détourne pas ! Pardon, ça penche !', 'Ne vous dérangez pas ! Enfin, si ! Pardon !'],
    sokabe: ['Par ici, je vous prie ! Je paie le trajet ! Dites un prix !', 'Quelle voile ! Neuf ryôs la coudée ! Approchez, que je la touche !'],
    ministre: ['Il n’y a pas d’article pour les vagues ! Arrêtez-vous, je l’écris !', 'J’ai la cruche ! Je ne peux pas sauter, elle est pleine !'],
  },
  board: {
    tomeko: 'Je m’assois à gauche, avec mes trois jarres. Deux pour vous, une de trop. Ne me demande pas pour qui.',
    kanroku: 'Pardon. Je reste contre vous. Si je vous gêne, dites-le, je m’excuserai.',
    sokabe: 'Mon père disait : quand tout le monde penche d’un côté, asseyez-vous de l’autre. Il parlait d’argent.',
    ministre: 'Article 4 : on se tient du côté du mur. Il y a deux murs. Je vais faire les deux.',
  },
  rule: {
    tomeko: ['gohachi', 'Ça penche à gauche, je le sens dans le pouce. Tiens-toi un peu à droite, ou on entre chez les gens.'],
    kanroku: ['gohachi', 'Il te suit comme la goutte au bout de la canne. Chaque pas compte double, et le sien arrive en retard.'],
    sokabe: ['gohachi', 'Celui-là s’assoit toujours à l’opposé de toi. Penche-toi plus fort que lui.'],
    ministre: ['tomeko', 'La petite suit son règlement. Quand elle change d’article, elle change de côté.'],
  },
  ruleAlone: ['gohachi', 'La petite suit son règlement. Quand elle change d’article, elle change de côté. Tends l’oreille.'],
  missed: {
    tomeko: 'C’était moi, la soupe ! Je t’attends plus bas, et tu la mangeras froide !',
    kanroku: 'Pardon ! J’étais mal placé ! Je vais me mettre mieux !',
    sokabe: 'Vous m’avez dépassé ! Je double le prix ! Le mien, pas le vôtre !',
    ministre: 'J’avais levé la main !',
  },
  lost: ['kaede', 'Gonza s’en occupe, avec sa perche. Je l’entends prévenir avant de tirer. Toi, continue.'],
  hit: {
    gohachi: [
      'C’est écrit dessus, pourtant. Fragile.',
      'Moi aussi, j’aurais tapé dedans. Mais moi, j’ai une excuse.',
      'Ça, c’était du sapin. Tu veux que je te dise l’âge ?',
      'C’était quoi ? Non, laisse. Je préfère imaginer.',
    ],
    tomeko: ['Mon bouillon !', 'Refais ça, et tu manges debout !', 'Une jarre de fendue. Celle de trop. C’est toujours elle.'],
    kanroku: ['Pardon ! C’était moi ? C’était sûrement moi.', 'Je me suis cogné dans vous. Et vous dans la charrette. Pardon à la charrette.', 'Rien de cassé. D’habitude, c’est l’autre pied. Il est content.'],
    sokabe: ['C’était l’enseigne du tailleur. Quarante ryôs, sans les lettres.', 'Ne vous excusez pas. Dites-moi seulement combien, pour que ça s’arrête.', 'Mon père ne secouait jamais les gens. Il leur écrivait.'],
  },
  dodge: {
    gohachi: ['Au ras. J’ai senti l’odeur de la peinture.', 'Raté de peu. J’allais tendre la main.'],
    tomeko: ['Pas mal. Tu auras du pain avec.', 'Regarde devant. Je n’ai rien dit, mais regarde devant.'],
    kanroku: ['On est passés ? Pardon, j’avais fermé les yeux pour vous aider.', 'Bravo. Pardon. Bravo.'],
    sokabe: ['Quelle élégance ! Cela s’encadrerait !', 'Mon père aurait applaudi. Assis.'],
  },
  sheet: ['Ça claque, devant ! C’est du linge ! Saute !', 'Des draps ! Je les entends sécher ! Saute !', 'Encore une lessive ! Par ce temps ! Saute !'],
  over: [
    ['gohachi', 'Par-dessus. J’ai entendu la planche te dire au revoir, et bonjour.'],
    ['gohachi', 'Joli. Neri saute comme ça par-dessus mes reproches.'],
    ['gohachi', 'Et pas une chaussette de perdue. Je les aurais entendues tomber.'],
  ],
  under: [
    ['gohachi', 'Tu ne vois plus rien ? Moi non plus. Qui conduit ?'],
    ['gohachi', 'Enlève ça, ou donne-moi la barre. On ira aussi droit.'],
    ['gohachi', 'Un drap sur la tête. À l’odeur, c’est celui de Monpei.'],
  ],
  scrape: [
    ['gohachi', 'Le mur. Bonsoir. On se connaît.'],
    ['gohachi', 'Crépi à la chaux, refait au printemps. Décolle-nous de là.'],
    ['gohachi', 'Tu frottes. Le verre, ça se polit. Pas la Fragile.'],
  ],
  bath: [
    ['gohachi', 'J’entends une clochette dans le sable. C’est la tienne. Remonte.'],
    ['gohachi', 'Le pont, c’est le bois. Le reste coupe. Remonte.'],
    ['gohachi', 'Quelqu’un vient de tomber. Et plus personne ne conduit. J’en tire des conclusions.'],
  ],
  climb: ['On remonte la rue. C’est elle qui descend, et c’est nous qui montons. Ne réfléchis pas.', 'Ça grimpe. Du sable qui grimpe. Qu’on ne me le raconte pas.'],
  fast: 'Tout à l’avant, elle file. Elle n’a pas couru comme ça depuis que j’y voyais.',
  slow: 'Tout à l’arrière, on traîne. J’ai le temps de toucher les portes.',
  creak: 'Elle craque. Je connais ce bruit. C’est celui d’avant les morceaux.',
  wave: {
    kaede: 'Derrière toi. Un do, énorme. Ne te retourne pas. Tout le monde à l’arrière !',
    order: 'À l’arrière, tous ! Si elle pique du nez, on laboure, et ce qu’on laboure, c’est du verre !',
    tomeko: 'Moi, je ne bouge pas. J’ai du bouillon sur les genoux.',
    ride: [
      ['gohachi', 'Elle chante ! Tu entends ? Tout ce verre, et pas un vase ! Quel gâchis ! Encore !'],
      ['kanroku', 'C’est affreux, et c’est merveilleux ! Pardon ! Pardon !'],
      ['sokabe', 'Combien ? Dites-moi combien, pour recommencer !'],
    ],
    dip: ['Elle a le nez dedans ! Recule !', 'Elle boit du sable ! Recule, recule !'],
    after: ['gohachi', 'On est entiers ? Donnez vos mains, que je compte les doigts.'],
    clean: ['kaede', 'Pas une fausse note. Je ne savais pas qu’on pouvait passer une vague en mesure.'],
    count: ['sokabe', 'Je viens de nous compter. D’habitude, je compte de l’eau. C’est bien moins inquiétant, l’eau.'],
  },
  goat: ['Nouvel article ! Elle change de bord !', 'Ça trotte, à côté de moi. C’est la petite ! Redresse !', 'Elle vient de se rappeler quelque chose ! Penche de l’autre côté !'],
  // Ce que Ririka récite en changeant de côté. Le règlement ne prévoit pas les vagues : l'article 34 date de cette nuit.
  paris: ['Article 5 ! On s’éloigne du mur !', 'Article 8 ! On laisse sa place aux anciens !', 'Ah non, l’article 7 dit le contraire !', 'Article 22 ! On ne reste pas où l’on gêne !', 'Article 22 bis ! On ne gêne pas où l’on reste !'],
  end: [
    ['gohachi', 'Ça ne bouge plus. C’était bien. Et voilà, ça m’en fait deux cette année, et on est en été.'],
    ['kaede', 'Quatre souffles de plus. Assieds-toi. Non. Debout, il y en a un qui crie encore, au fond.', 'Il m’en manque. Gonza les a eus à la perche, je les entends se plaindre. C’est bon signe. Debout, ça crie encore, au fond.'],
  ],
  failed: {
    hull: [
      'La Fragile portait bien son nom. Hokusen ramasse les morceaux et les range par taille.',
      'Le char s’ouvre en deux au milieu de la rue. Shigeto propose de le racheter en l’état.',
      'Naufrage contre un mur. Heikichi demande pardon au mur.',
    ],
    empty: [
      'Le char arrive presque vide. Shirabe tend l’oreille derrière toi. Longtemps.',
      'Shirabe compte les souffles. Il s’arrête trop tôt.',
    ],
  },
  text: { go: 'Marche sur le pont : le char va où tu te penches' },
  wait: { tomeko: 'Masae et ses trois jarres', kanroku: 'Heikichi, qui s’excuse', sokabe: 'Shigeto', ministre: 'Ririka et sa cruche', end: 'Shirabe' },
}

// ——— 3. La voix qui ment ———
const voix = {
  film: [
    ['kaede', 'Les lampes s’éteignent une par une, j’entends les mèches. Il manque toujours {X}. On n’y voit plus rien. Bienvenue chez moi. Écoute.'],
    ['kaede', 'Le petit ment avec des chiffres. Une voix qui compte, c’est lui. Une voix qui fait des phrases correctes, ce n’est pas lui.'],
    ['kaede', 'Et parle un peu, de temps en temps. Tu n’as pas d’écho. Trois fois déjà, j’ai cru que tu n’étais plus là.'],
  ],
  mode: ['kaede', 'Arrête-toi pour écouter. Et quand ça siffle, attrape un poteau. Les gens courageux, ce vent-là les emporte en premier.'],
  calls: [
    'Y a quatorze vagues ! Non, une ! Une vraie !',
    'Je suis pas perdu ! J’ai trois rues d’avance !',
    'J’ai pas peur ! J’ai six bras et une épée !',
    'C’est par ici ! À deux cents pas ! Deux cent un, si tu boites !',
    'J’entends tes pieds ! T’en as trois !',
    'Huit cents ryôs à qui me trouve ! C’est moi qui les ai !',
    'Dépêche ! Je loue ce toit à l’heure !',
    'Je crie pas ! Je m’entraîne !',
    'Ça monte de quatre doigts par minute ! Ça, c’est vrai !',
    'Dis à ma sœur que mon toit est très haut ! Et très solide ! Dis-lui ça !',
  ],
  bird: ['Au secours ! Avec un s à la fin !', 'Bonjour ! On lève le doigt !', 'Venez ! Impératif ! Venez !', 'Par ici ! Adverbe de lieu !', 'Très bien ! Peut mieux faire !'],
  // L'oiseau apprend à mentir, mais il ne peut pas s'empêcher de corriger à la fin.
  mimic: [
    'Y a quatorze vagues ! On dit : il y a !',
    'Je suis pas perdu ! Et la négation ?',
    'J’entends tes pieds ! T’en as trois ! On dit : tu en as !',
    'Huit cents ryôs à qui me trouve ! En toutes lettres !',
    'Dépêche ! Je loue ce toit à l’heure ! On dit : dépêche-toi !',
  ],
  learnt: ['kaede', 'Ça, c’est l’oiseau d’Okume. Il s’est mis à mentir, lui aussi. Écoute jusqu’au bout : à la fin, il se corrige.'],
  barrel: ['Qui va là ? Non. Qui va… là ? Non plus.', 'Ô vague ! Tu entres une scène trop tôt !', 'Silence, dans la salle !', 'C’est complet ! Enfin, il reste des places ! Beaucoup !'],
  scraps: ['… par ici ! À deux cen…', '… secours ! Avec un…', '… pas peur ! J’ai si…', '… ô vag…', '… quatorze…', '… vrai ! Ça, c’est…'],
  names: { truth: 'La voix qui ment', bird: 'La voix qui corrige', barrel: 'La voix qui joue', none: 'Une voix' },
  late: ['Ça monte jusqu’à la gouttière ! Je dis ça, c’est pour discuter !', 'J’ai du sable dans la poche ! Celle du haut ! Dépêche !'],
  drift: {
    go: 'Te voilà ! Bouge pas, je descends… Ah non. Je m’en vais.',
    on: 'C’est pas moi ! C’est le toit ! Je le jure !',
    again: 'Il recommence ! Tiens-le ! Le potier va croire que je lui ai volé son toit !',
    along: ['Cours ! Je te paie !', 'À droite ! Ma droite ! Elle tourne !', 'Saute ! Par-dessus, ça va plus vite !', 'T’as vu ? On double la fontaine !'],
    missed: 'Raté ! De quatre doigts ! Allez, de mille !',
    there: 'J’ai déménagé ! Trois chambres, vue sur la dune !',
  },
  foundBird: [
    ['cancan', 'Bonjour ! On lève le doigt !'],
    ['hero', 'Un oiseau. J’ai traversé une vague de verre pour un oiseau.'],
    ['cancan', 'Pour un oiseau ! Complément de but ! Très bien !'],
  ],
  birdHelps: 'Quatorze vagues ! Par là ! Par là ! Adverbe de lieu !',
  foundBarrel: [
    ['kyuta', 'Occupé !'],
    ['hero', 'Il y a une vague de verre, monsieur Monpei.'],
    ['kyuta', 'Je l’entends. Elle joue très mal. Elle crie tout.'],
    ['kyuta', 'Le petit ? Par là-bas. Il a annoncé la catastrophe à tout le souk, et ils ont ri. C’est exactement mon public.'],
  ],
  warn: ['Ça siffle ! Attrape un poteau ! Le dernier qui a pas voulu, il est dans la mer !', 'Accroche-toi ! Deux mains ! Trois, si t’as !', 'Rafale ! Un poteau, vite ! Ça, je l’invente pas !'],
  warnBird: ['Au poteau ! Des poteaux, avec un x !', 'On se tait et on s’accroche !'],
  swept: ['C’était toi, ça ? J’ai vu passer une clochette !', 'J’ai dit par ici ! Pas par en l’air !', 'Joli ! Je raconterai que c’était exprès !'],
  sweptBird: ['Au revoir ! En deux mots !', 'Bon voyage ! Masculin singulier !'],
  held: ['T’as pas bougé ! Même moi, j’aurais pas osé le raconter !', 'Bien ! On dirait Kanbei devant une fontaine !'],
  found: {
    solo: [
      'C’est toi. Mince. J’avais préparé huit mensonges, pour quand on viendrait.',
      'J’ai prévenu tout le souk. En courant. Ils ont applaudi. Y en a un qui m’a donné deux ryôs.',
      'Alors je suis monté là, et j’ai crié la vérité. C’est long. Et ça paie pas.',
    ],
  },
  hero: 'On rentre. Shirabe t’entend d’ici.',
  follow: [
    'Moi, j’aurais pris l’autre rue. Celle avec l’escalier en or.',
    'J’ai pas mal au pied. J’ai mal au pied d’à côté.',
    'Le sol s’en va. Tu crois qu’il revient, après ?',
    'La maison d’avant, elle y est plus. Pour une fois, je rajoute rien. J’enlève.',
    'Si on te demande, y avait un requin. Je te laisse choisir la couleur.',
    'Ma sœur est restée là-haut ? Avec lui ?',
    'Quatre cent six pas. Je les compte pour de vrai. Ça m’occupe la tête.',
    'Le marchand de dattes m’a dit : « Et la semaine prochaine, c’est quoi ? » Il a commandé un thé.',
    'Tu cours bien. Je le dirai à personne, ils croiraient que j’invente.',
    'Crier la vérité, ça use la gorge. Le reste, ça glisse.',
  ],
  far: ['Attends ! J’ai des jambes de onze ans, moi !', 'Ohé ! T’as oublié un truc ! Moi !', 'Vas-y, cours ! Je dirai que c’est moi qui menais !'],
  hole: ['Le seul trou de la rue ! Je l’avais vu ! J’allais le dire !', 'T’as crié plus haut que ma sœur. Elle va être vexée.', 'Trouvé ! Avec le pied !'],
  dodged: ['Pas mal ! Je dirai que tu l’avais vu venir.', 'La rue t’en veut. T’aurais pas oublié de payer un truc ?', 'Et hop. Je le referai ce soir, avec les bras.'],
  cling: ['Je te tiens la manche. C’est pour toi. C’est toi qui trembles.', 'T’as rien senti, hein ? Ben moi non plus.'],
  gate: [
    ['X', 'Ce portique, il a quatre mille ans. Et hier, il tenait.'],
    ['hero', 'On ne l’a même pas touché !'],
    ['X', 'Le dis pas comme ça, on dirait un mensonge. Viens, on contourne.'],
  ],
  hat: {
    lost: 'Mon chapeau ! Bouge pas ! Non, bouge ! Viens !',
    found: 'C’est pas mon chapeau. J’en ai jamais eu.',
    keep: 'Maintenant, si. Viens.',
    wait: ['Viens voir ! C’est un chapeau de prince ! Au moins neuf cents ryôs !', 'Je pars pas sans lui ! C’est un souvenir de famille !'],
  },
  wave: {
    kaede: 'Elle arrive. En do. Cours !',
    lost: 'Celle-là, je l’avais dite ! Je l’avais dite !',
    near: ['Plus vite ! Elle a des milliers de dents, en verre, et ça, c’est vrai !', 'Cours ! Je rajoute rien ! Cours !'],
  },
  chain: [
    ['gohachi', 'Par ici ! Suivez les lampes ! Moi, elles ne me servent à rien, alors j’en tiens deux !'],
    ['tomeko', 'Attrape ! J’ai les mains pleines de sel, ça accroche !'],
    ['hamano', 'Prenez la mienne ! Celle d’en face est moite !'],
    ['kichi', 'Prends la mienne ! Celle de l’autre côté de la rue est glacée !'],
  ],
  end: {
    count: 'Taisez-vous, tous. Respirez. Voilà. Tout le souk y est. J’ai même un souffle de trop.',
    you: 'Ah. C’est toi. Toujours pas d’écho. Mais tu souffles comme un four, et ça, je l’entends très bien.',
    bird: 'Trois fois déjà, j’ai cru que tu n’étais plus là ! Fois ! Toujours avec un s !',
    last: 'Cet oiseau a trop d’oreille.',
  },
  failed: {
    breath: [
      'Le vent te dépose devant Shirabe. Il reconnaît ta clochette, puis ton genou.',
      'Plus de souffle. La vague, elle, n’a pas encore commencé le sien.',
      'Tu fais le tour du souk par les airs. Kichi essaie de te vendre un tapis au passage.',
    ],
    time: [
      'Trop tard. Sur un toit qui s’éloigne, quelqu’un crie que tout va bien. Pour une fois, ça s’entend qu’il ment.',
      'Le verre a gagné. Au loin, une voix annonce encore quarante vagues. Une seule a suffi.',
    ],
    wave: [
      'La vague vous ramasse et vous rend à l’entrée de la rue, avec trois cuillères qui ne sont pas à vous.',
      'Retour au point de départ. Tobio jure que c’était un raccourci.',
    ],
  },
}

// Tobio ne note pas. Il décide de ce qu'il ajoutera en le racontant. Moins il ajoute, mieux c'était.
function verdict(n) {
  if (n >= 9) return 'Je le raconterai exactement comme c’est arrivé. Personne va me croire. C’est la première fois que ça me fait plaisir.'
  if (n >= 8) return 'J’ajouterai juste un requin. Un petit.'
  if (n >= 6) return 'Je dirai qu’il y avait trois vagues. Une seule, ça fait pas sérieux.'
  if (n >= 4) return 'Je dirai que c’est moi qui suis venu te chercher. T’es d’accord ? Tope là.'
  return 'Bon. On s’est pas vus, il s’est rien passé, et tes cheveux sont comme ça depuis toujours.'
}

export const texts = { names, phases, twist, amarres, radeau, voix, verdict }
