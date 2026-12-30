// The words that belong to the fair, whoever the rival is. {r}: the rival.
// {de r}: the same with its little word in front. {nom}: the hero. {chose}: what
// the rival cheats with. None of them is ever given a gender here. What the rival
// says is in voix/, one file per person.
// A line is a text, or [text, mood]. A banner holds in 60 characters.
// The fair travels: the hero meets it in nine quests. A list marked « tale » has the
// words of the first visit, then those of somebody who has seen you before, in turn.
// « d’Oba », « d’Ysée », but « de Yorie ».
const vowel = /^([aeiouàâéèêëîïôöùûüh]|y(?![aeiouàâéèêëîïôöùûü]))/i
export const fill = (text, r, nom, chose = '') => text
  .replaceAll('{r}', r).replaceAll('{nom}', nom).replaceAll('{chose}', chose)
  .replace(/\{de r\}/g, () => (vowel.test(r) ? 'd’' : 'de ') + r)
  .replace(/ ([:;!?»])/g, '\u00a0$1').replaceAll('« ', '«\u00a0')

// article: the second rule, read by Toupie. First as it was written, then what is
// left of it once the duck has been at the book.
export const stands = {
  kunai: {
    title: 'Le Lancer de Lames', trick: 'Un fil !', chose: 'mon fil', kept: 'un fil',
    welcome: ['Canard, un. Poisson, deux. Grelot, trois. Mon portrait, des ennuis.', 'Canard, un. Poisson, deux. Grelot, trois. J’ai refait mon portrait. Épargne-le, celui-là.'],
    rule: 'Vise, garde appuyé, lâche. Épargne les portraits !', more: 'Les planches accélèrent : vise devant elles.',
    article: ['Article douze : dos aux cibles, avec un miroir. Je ne juge pas, je lis.', 'Article douze. « Dos aux », et une trace de bec. Aux cibles, je suppose. Avec un miroir.'],
    twist: 'Dos aux cibles : dans le miroir, tout est inversé.',
    proof: { montre: 'Lever le fil bien haut, que tout le monde voie.', rend: 'L’enrouler et le rendre, sans un mot.', garde: 'Le glisser dans ta poche.' },
  },
  anneaux: {
    title: 'Le Lancer d’Anneaux', trick: 'Une canne à pêche !', chose: 'ma canne', kept: 'une canne à pêche',
    welcome: ['Plus c’est loin, plus c’est cher. C’est tout ce que je sais du commerce.', 'Plus rien n’est collé. J’ai passé la nuit à décoller.', 'Théière, un. Grenouille, deux. Bambou, trois. Le reste, c’est de l’amitié.', 'Le bambou vaut trois. Ne me demande pas pourquoi. Il est grand.'],
    rule: 'Garde appuyé, lâche quand la marque touche un lot.', more: 'Les lots se mettent à danser : lâche un peu plus tôt.',
    article: ['Article sept : on cache les étiquettes et la foule crie les prix. Une moitié ment.', 'Article sept : « on cache ». Les étiquettes, sûrement. La foule crie les prix. Une moitié ment.'],
    twist: 'Étiquettes cachées : crois ceux qui crient à gauche.',
    proof: { montre: 'La brandir au-dessus de la foule.', rend: 'La reposer sur le comptoir, sans un mot.', garde: 'La glisser dans ta manche.' },
  },
  tambour: {
    title: 'Le Gros Tambour', trick: 'Il y a quelqu’un dedans !', chose: 'mon cousin', kept: 'un rendez-vous',
    welcome: ['Il est vieux, il est sourd, il est à moi. Je parle du tambour.', 'Si quelqu’un répond de l’intérieur, tu ne m’en parles pas.', 'Mon père frappait dessus. Enfin, il s’appuyait.', 'Il ne dort que d’une oreille. Frappe doucement. Non. Frappe.'],
    rule: 'Écoute, puis frappe quand le marteau passe sur une perle.', more: 'Les perles vont se cacher : joue de mémoire.',
    article: ['Article neuf : {nom} invente un rythme, {r} le suit. Ou ne le suit pas.', 'Article neuf. Il reste « inventer ». Toi, {nom}, invente. {r} suivra.'],
    twist: 'Pose des perles. Chaque raté {de r} te rapporte.', last: 'Ça compte double, et à l’envers : pars de la fin.',
    proof: { montre: 'Ouvrir la trappe et faire applaudir.', rend: 'Refermer la trappe, doucement.', garde: 'Glisser un mot dans la trappe. « Demain, chez moi. »' },
  },
  lanternes: {
    title: 'Les Lanternes Volantes', trick: 'Une ficelle !', chose: 'ma ficelle', kept: 'une ficelle',
    welcome: ['Ça monte quand on chauffe, ça descend quand on oublie. Au-dessus, c’est mon toit. Il est en toile.', 'L’autre jour, il y en a une qui est partie. Elle m’écrit.', 'Ne brûle pas mon toit. Je n’en ai qu’un, et il est déjà un peu brûlé.', 'Si elle descend, souris. Les gens croient que c’est voulu.'],
    rule: 'Pousse vers le haut pour chauffer. Reste dans le cadre.', more: 'Le cadre va bouger en pleine partie : suis-le.',
    article: ['Article onze : on a le droit de souffler. Sur l’autre, de préférence.', 'Article onze. « Souffler », et un trou. Soufflez donc. Sur l’autre.'],
    twist: 'Droite : souffle sur l’autre. Gauche : protège-toi.',
    proof: { montre: 'Tirer dessus, que la lanterne salue la foule.', rend: 'Défaire le nœud et la rendre, sans un mot.', garde: 'L’enrouler autour de ton poignet.' },
  },
  bras: {
    title: 'Les Bras de Bois', trick: 'Une brique !', chose: 'ma brique', kept: 'une brique',
    welcome: ['Le masque montre ce que pense {r}. C’est gênant pour tout le monde.', 'Le masque ne sait pas mentir. C’est pour ça qu’on l’a mis sur un poteau.', 'Le masque pense comme {r}. Ce n’est jamais très long.', 'C’est du bois. C’est solide. C’était solide.'],
    rule: 'Réponds au masque et pousse quand l’anneau se ferme.', more: 'Le masque change d’avis : ne réponds pas trop vite.',
    article: ['Article trois : une blague chacun, interdit de rire. J’ai un article pour tout.', 'Article trois. « Une blague chacun. » La chute est mangée. Interdit de rire, en tout cas.'],
    twist: 'Ne ris pas : qui rit perd ses forces.',
    proof: { montre: 'La lever à deux mains, face à la foule.', rend: 'La reposer aux pieds {de r}, sans un mot.', garde: 'La mettre dans ton sac.' },
  },
}
export const order = ['Premier stand', 'Deuxième stand', 'Troisième stand', 'Quatrième stand', 'Cinquième stand']

// ---------------------------------------------------------------------- crowd
// Eight people who came for something else. They cross the plaza to be with
// whoever wins, and each has their own reason, once.
export const crowd = {
  vieux: { name: 'Le vieux monsieur', me: 'Je traverse. À mon âge, c’est un engagement.', them: 'Je retourne en face. J’ai oublié pourquoi j’étais venu.' },
  mange: { name: 'Une dame qui mange', me: 'J’arrive. Quelqu’un me tient ça ?', them: 'Rien de personnel. En face, il y a un banc.' },
  sait: { name: 'La connaisseuse', me: 'Je l’avais dit. Je l’ai toujours dit.', them: 'Ça aussi, je l’avais dit. Je dis beaucoup de choses.' },
  voisine: { name: 'La voisine du dessus', me: 'D’ici, je vois mieux chez moi.', them: 'C’est plus bruyant, en face. J’ai l’habitude.' },
  presse: { name: 'Un monsieur pressé', me: 'Cinq minutes. Après, je file.', them: 'Je file. Enfin, je me décale.' },
  tabourets: { name: 'Le marchand de tabourets', me: 'De ce côté, les gens sont debout. Ça m’arrange.', them: 'En face, ils fatiguent. Je le sens.' },
  note: { name: 'Un monsieur qui note', me: 'Pardon. J’ai changé de colonne.', them: 'J’avais mal noté. Pardon.' },
  fond: { name: 'La dame du fond', me: 'On ne voyait rien, là-bas.', them: 'On ne voit rien, ici.' },
}
export const cheerMe = ['Ouais, {nom} !', 'Encore !', 'Oh la la !', '{nom} ! {nom} !', 'Bravo !'], cheerThem = ['Allez {r} !', 'Magnifique !', 'Quelle élégance !', '{r} ! {r} !']

// ---------------------------------------------------------------------- signs
// What floats above the rival. Kind and unkind words come from voix/.
export const signs = {
  siffle: ['♪ sifflote ♪', '♪ siffle un petit air ♪', '♪ siffle faux ♪'],
  etire: ['s’étire en craquant', 'fait des moulinets', 'touche ses orteils, presque'],
  lacet: ['refait son lacet', 'refait l’autre lacet'], gratte: ['se gratte le nez', 'se gratte derrière l’oreille'],
  canard: ['regarde le canard'], vrai: ['regarde le canard'], rien: ['ne fait rien du tout'],
}
export const quack = ['Oh ! Un canard !', 'Là ! Un canard !', 'Regardez, un canard !', 'Un canard, je vous dis !']
// Somebody who knows whispers it, then the banner says what to do.
// Tale.
export const whisper = [
  ['Psst. {r} sifflote. Ce n’est pas la joie.', 'Psst. Il y a de la musique chez {r}. Ça couvre quelque chose.', 'Psst. {r} siffle. Je connais l’air, et je connais la suite.'],
  ['Psst. Fini, le petit air. Méfie-toi des gentillesses.', 'Psst. {r} devient aimable. Ça va te coûter cher.', 'Psst. Si on te dit merci, regarde les mains.'],
  ['Psst. Un canard, ça se vérifie.', 'Psst. On te crie « canard ». Demande à voir le canard.', 'Psst. Des canards, j’en ai compté trois. Il y en a un.'],
  ['Psst. Tant que {r} s’agite, tout va bien.', 'Psst. {r} ne bouge plus ? Personne ne se repose, ici.', 'Psst. Une finale, et rien à signaler ? C’est là qu’il faut regarder.'],
]
export const watch = ['{r} sifflote ? Appuie : c’est une triche.', 'Un mot gentil ? Appuie : c’est une triche.', 'Un canard, et tu n’en vois pas ? Appuie : ça triche.', '{r} ne fait rien du tout ? Appuie : ça triche.']
export const watchTitle = 'Ouvre l’œil'

// Above the rival, after an answer: what it has done to the way they play.
export const effects = { calme: 'joue au calme', vexe: 'a les mains qui tremblent', flatte: 'joue pour la galerie', nerveux: 'a la main qui colle' }
export const reminder = 'Rappel', counter = 'Avance jusqu’au comptoir.'

// --------------------------------------------------------------------- Toupie
// Runs the fair. Wants the day to end before anybody lifts the cloth. Hides that
// the prize walked out this morning, through a door that was left open for it.
export const counted = ['Trois stands', 'Quatre stands', 'Cinq stands']
export const toupie = {
  // Tales.
  hail: [
    ['Approche, approche ! {stands}, une finale, un grand prix !', 'joie'], ['Encore toi ! {stands}, une finale, un grand prix. J’ai vérifié. Deux fois.', 'joie'],
    ['Approche ! {stands}, une finale. Et un verrou. Je n’ai pas dit sur quoi.', 'ruse'], ['{stands}, une finale, un drap. Fais comme si tu ne connaissais pas.', 'joie'],
  ],
  // The rivals answer to « il dort » and to « rangé ».
  cloth: [
    ['On ne soulève pas le drap. Il dort. Enfin, il est rangé.', 'peur'], ['Personne ne touche au drap. Il dort. Il est sous clef. Enfin, il est rangé.', 'peur'],
    ['Le drap se regarde de loin. Il dort. Je l’ai entendu dormir. Enfin, il est rangé.', 'peur'], ['N’approche pas du drap. Il dort. La route l’a fatigué. Enfin, il est rangé.', 'peur'],
  ],
  dawdle: ['On commence, ou je rends les billets ? Il n’y a pas de billets. Je le dis comme ça.', 'J’ai déjà replié une chaise. Je ne menace pas. Je replie.', 'Ma brioche est froide. C’est toi qui la finiras.'],
  tired: ['{r} bâille. Gagner aussi, ça fatigue. Profites-en.', 'La main {de r} tremble. C’est le moment, je n’ai rien dit.', '{r} réclame une chaise. J’ai dit non. Joue.'],
  caught: [
    [['Je regardais ailleurs. Deux points.', 'doute'], 'Deux points. J’avais une miette dans l’œil.', ['Encore ? Deux points. Il faudrait que je me tourne de l’autre côté.', 'doute']],
    [['Deux points. Je refaisais mon lacet. Je n’ai pas de lacets.', 'doute'], 'Deux points. Il passait un nuage. Un beau.', ['Encore ? Deux points. Je vais finir par avoir une réputation.', 'doute']],
    [['J’éternuais. Longtemps. Deux points.', 'doute'], 'Deux points. Je regardais l’avenir. C’est de ce côté-là.', ['Deux points. C’est fou, ce qu’on rate en clignant des yeux.', 'doute']],
  ],
  wrong: [
    ['Non. Là, c’était honnête. Ça m’étonne autant que toi. Moins un.', 'Moins un. Pour la calomnie, j’ai un tampon.', 'Rien vu, rien entendu. Moins un.'],
    ['Honnête. Je sais. J’ai cherché aussi. Moins un.', 'Moins un. Les soupçons, c’est taxé.', 'Non. J’ai regardé, pour une fois. Moins un.'],
  ],
  // Nothing to take from the hero.
  broke: ['Honnête. Je t’enlèverais bien un point, tu n’en as pas. J’en donne un à {r}.', 'Encore honnête. Un point de plus pour {r}. Je me sers où je peux.'],
  mine: [
    [['C’est pour {nom}. C’est écrit, c’est tamponné.', 'joie'], '{nom}, encore. Je vais manquer d’encre.', '{nom}. Je ne l’écris plus. Je mets une croix.'],
    [['C’est pour {nom}. J’ai signé. Avec ma vraie signature.', 'joie'], '{nom}. Mon encrier vient de soupirer.', '{nom}. J’avais préparé le tampon à l’avance.'],
    [['{nom}. Je tamponne. J’avais réchauffé le tampon.', 'joie'], '{nom}, deux fois. Quelqu’un note, à part moi ?', '{nom}. Le tampon connaît le chemin.'],
  ],
  more: ['Celui-là, on le fait vite. J’ai une brioche au chaud.', 'Encore un stand. Je ne sens plus mes pieds, et je suis sur un podium.'],
  tieMe: ['Égalité. J’écoute la foule. À gauche, ça crie plus fort : {nom}.', 'Égalité. La gauche crie faux, mais elle crie plus fort : {nom}.'],
  tieThem: ['Égalité. J’écoute la foule. À droite, ça crie plus fort : {r}.', 'Égalité. À droite, quelqu’un a trouvé une casserole : {r}.'],
  portrait: [['Mon portrait ! Il m’a fallu quarante ans pour ce nez. Moins deux.', 'colère'], ['En plein front. J’ai senti passer quelque chose. Moins deux.', 'peine'], 'Moins deux, et tu nettoies le cadre.'],
  wet: ['Sous l’eau, ça ne compte plus.', 'L’eau garde ce qu’on lui donne. J’y ai laissé un tampon.'],
  leafy: ['C’est pour la feuille. Zéro.', 'Encore elle. Attends qu’elle passe.', 'La feuille mène.'],
  toll: ['Quelqu’un a crié, en bas. Moins un.', 'C’est tombé sur un parapluie. Ouvert, heureusement. Moins un.', 'On nous fait des gestes, d’en bas. Moins un.'],
  sand: ['Plus de sable. Au suivant.', 'Le sablier est vide. Moi aussi, un peu. Au suivant.'],
  short: ['Deux coups, c’est un voisin qui frappe. Je mets autre chose.', 'Trois perles au moins ! Tant pis, je compose.'],
}
// The first thing you catch: Toupie has nowhere to put it.
export const proofAsk = 'Pièce à conviction. Je n’ai pas de tiroir. Tu en fais quoi ?'
// Half time of the first stand. What you say about the duck is remembered.
export const duck = {
  // Tales: seen, deny and question go together.
  seen: [['presse', 'Il y a un canard, là. Non ?'], ['fond', 'Dites. C’est normal, le canard ?'], ['mange', 'Il y a un canard qui mange mon beignet.'], ['note', 'J’ai noté : un canard. Avec un point d’interrogation.']],
  deny: [['Où ça ? Non. Le règlement ne parle d’aucun canard.', 'peur'], ['Impossible. J’ai la clef dans ma poche. La clef de rien du tout.', 'peur'], ['C’est un pigeon. Un pigeon qui a bien mangé.', 'peur'], ['Effacez. On n’écrit rien sur les canards.', 'peur']],
  question: ['{nom}, tu étais devant. Tu as vu un canard, toi ?', '{nom}. On se connaît, maintenant. Tu as vu un canard, toi ?', '{nom}, réfléchis avant de parler. Tu as vu un canard, toi ?', '{nom}. Je sais que tu sais. Officiellement, tu as vu un canard ?'],
  answers: [
    { id: 'vu', text: 'Oui. Avec un ruban.', reply: [['Un ruban. Quelle idée. Qui mettrait un ruban à… Reprenons.', 'peur'], ['Il l’a gardé ? Enfin, qui ça, « il » ? Reprenons.', 'peur'], ['Les gens bien élevés ne voient pas le ruban. Reprenons.', 'peur'], ['Toute la vérité, comme ça, devant les gens. Reprenons.', 'peur']] },
    { id: 'couvert', text: 'Quel canard ?', reply: [['Voilà. Merci. Je te revaudrai ça. Je ne sais pas encore comment.', 'joie'], ['Exactement. Je te dois quelque chose. Ce n’est pas un canard.', 'joie'], ['Voilà quelqu’un de bien. Je m’en souviendrai au bon moment.', 'joie'], ['Aucun canard, donc. Ma dette augmente.', 'joie']] },
    { id: 'compte', text: 'Ça dépend. Ça vaut combien, un canard ?', reply: [['Deux points. Et tu as une poussière dans l’œil.', 'colère'], ['Deux points. C’est le tarif. Tu clignais des yeux.', 'colère'], ['Deux points. À ce prix-là, tu n’as même pas vu de pigeon.', 'colère'], ['Deux points. Et après, on dira que c’est moi, l’escroc.', 'colère']] },
  ],
  // vu: from then on, the whole square looks for it, and tells you when it is there.
  helped: ['On le cherche aussi, maintenant. On te dira.', 'joie'], here: 'Il y est ! Je le vois !', nowhere: 'Où ça ? Moi, je ne vois rien !',
  welcome: ['Toi qui vois des canards, vois donc la règle.', 'colère'],
  // couvert: one false accusation is forgotten. compte: the rival heard the price.
  forgiven: ['Je n’ai rien entendu. Comme toi, pour le canard.', 'ruse'], same: ['{r} a de bonnes oreilles. Deux points aussi. L’honneur, on verra demain.', 'peine'],
}
// Half time of the second stand.
export const chase = {
  // Tales, all six.
  lost: [['Une minute. Où est mon règlement ?', 'peur'], ['Je l’avais attaché. Où est mon règlement ?', 'peur'], ['Il était sous mon coude. Où est mon règlement ?', 'peur'], ['Mon règlement. Non. Non, non, non.', 'peur']],
  beak: [['fond', 'Dans le bec ! Il l’a dans le bec !'], ['voisine', 'D’ici, je vois un bec. Il y a des pages qui dépassent.'], ['tabourets', 'Sous mon tabouret ! Avec le livre ! Dans le bec !'], ['sait', 'Dans le bec. Je l’avais dit.']],
  deny: [['Quel bec ?', 'peur'], ['Personne n’a dit « bec ».', 'peur'], ['Qui ça, « il » ?', 'peur'], ['Disons que quelqu’un, quelque part, a un bec.', 'peine']],
  rule: 'Rattrape le canard : il court, puis il s’essouffle.', title: 'Le règlement s’enfuit',
  dodge: [['tabourets', 'Coupe-lui la route !'], ['mange', 'Par là ! Non, l’autre par là !'], ['vieux', 'Il se moque de toi. Je le comprends.'], ['presse', 'Il court mieux que moi, et moi, je suis en retard.']],
  caught: 'Attrapé ! Le règlement est un peu mouillé.', slow: 'Il s’ennuyait. Il l’a rapporté tout seul.', 
  back: [['Il en manque la moitié. Il a commencé par la page sur lui.', 'peine'], ['Il a mangé un article sur deux. Il sait compter, en plus.', 'peine'], ['Il m’en a laissé un peu. C’est de la politesse.', 'peine'], ['Il m’a rendu la couverture. Dedans, c’est de la salade.', 'peine']],
  asks: [['note', 'Il y avait une page sur lui ?'], ['note', 'Il sait compter ?'], ['mange', 'Vous lui donnez à manger, au moins ?'], ['vieux', 'Elle est bonne ?']],
  drop: [['Reprenons.', 'peur'], ['Reprenons.', 'peur'], ['Du pain, avec un peu de… Reprenons.', 'peur'], ['Un peu fade. Reprenons.', 'peine']],
}
// Half time of the third stand: the rival offers to swap the scores. The board
// says who is really ahead. Three attitudes, and a debt that comes back.
export const swap = {
  read: 'Toupie, le panneau. À voix haute.', readOut: 'Je lis. {nom}, {mine}. {r}, {theirs}.',
  give: { tu: 'Prends. Ça te fait plus plaisir qu’à moi.', vous: 'Prenez. Ça vous fait plus plaisir qu’à moi.' }, take: { tu: 'D’accord. Donne.', vous: 'D’accord. Donnez.' },
  stare: { tu: 'Regarde-moi dans les yeux et répète.', vous: 'Regardez-moi dans les yeux et répétez.' },
  owed: [
      'Un compte à solder. {r} doit deux points à {nom}, pour l’échange.', 'L’échange n’est pas payé. {r}, deux points pour {nom}. Je n’accepte pas les boutons.',
      'Avant la finale, les dettes. Deux points de {r} à {nom}. On ne joue pas à crédit.',
    ], owes: [
      'Un compte à solder. {nom} doit deux points à {r}, pour l’échange.', 'L’échange n’est pas payé. {nom}, deux points pour {r}. Je n’accepte pas les boutons.',
      'Avant la finale, les dettes. Deux points de {nom} à {r}. On ne joue pas à crédit.',
    ],
}
export const lost = {
  kunai: ['{r} gagne et signe déjà les cibles. On rejoue.', 'Les canards de bois ont choisi {r}. On rejoue avant qu’ils se retournent.'],
  anneaux: ['{r} repart avec une théière à chaque doigt. On rejoue.', '{r} a gagné le bambou. Le bambou ne dit rien. On rejoue.'],
  tambour: ['{r} gagne, et le tambour réclame des excuses. On rejoue.', '{r} gagne. Le tambour, lui, n’a rien entendu. On rejoue.'],
  lanternes: ['La lanterne {de r} s’incline devant la tienne, avec insolence. On rejoue.', 'Ta lanterne boude. Celle {de r} fait des ronds. On rejoue.'],
  bras: ['Ton bras de bois a dit « aïe ». Il ne parle pas, d’habitude. On rejoue.', '{r} gagne. Ton bras de bois demande une minute. On rejoue.'],
  final: ['{r} gagne la finale. Quelque part, un canard a ri. On la rejoue.', 'Toupie a perdu le compte, exprès. On rejoue la finale.', '{r} salue. C’est long. Avant la fin du salut, une revanche.'],
}

// --------------------------------------------------------------------- twists
// One banner per stand where the rule bends differently, and Toupie, once.
const throws = (text, others) => ({ kunai: text, anneaux: text, ...others })
export const twists = {
  vent: { title: 'Coup de vent', say: 'Il y a du vent. Le règlement dit qu’il n’y en a pas.', ...throws('Lis la jauge du vent et vise à contre-vent.', { tambour: 'Le vent pousse le marteau : fie-toi à tes yeux.', lanternes: 'Des rafales : chauffe dès qu’elles te rabattent.', bras: 'Le vent pousse les bras : résiste quand il tourne.' }) },
  pluie: { title: 'Il pleut', say: 'Il pleut. J’avais demandé qu’il ne pleuve pas. Par écrit.', kunai: 'Ça glisse : lâche vite, ou la lame part toute seule.', anneaux: 'Anneaux mouillés : la marque file bien plus vite.', tambour: 'La peau est mouillée : frappe pile sur la perle.', lanternes: 'Papier mouillé : elle monte mal, chauffe en avance.', bras: 'Les mains glissent : pousse pile sur le temps.' },
  sable: { title: 'Le sablier', say: 'On m’a offert un sablier. Il faut bien qu’il serve.', ...throws('Lance avant la fin du sablier : cinq secondes.', { tambour: 'Le sablier coule et le marteau court : anticipe.', lanternes: 'Le sablier coule : trouve ta hauteur plus vite.', bras: 'Le sablier coule : pousse plus vite.' }) },
  brume: { title: 'La brume', say: 'Je ne vois plus mes pieds. Je ne voyais déjà pas grand-chose.', ...throws('La brume passe : attends, ou lance de mémoire.', { tambour: 'La brume avale les perles : retiens-les.', lanternes: 'La brume cache le cadre : retiens la hauteur.', bras: 'Tant que la brume cache le masque, ne pousse pas.' }) },
  feuilles: { title: 'La grande feuille', say: 'Cette feuille fait le tour de la place depuis ce matin. Je crois qu’elle cherche quelqu’un.', ...throws('La feuille arrête tout : lance quand elle est passée.', { tambour: 'Ne frappe pas quand la feuille passe.', lanternes: 'La feuille étouffe le feu : chauffe avant.', bras: 'Ne pousse pas quand la feuille passe.' }) },
  eboulement: { title: 'Ça tremble', say: 'Ça tremble un peu. C’est compris dans le prix.', ...throws('Lance pendant la secousse : tout compte double.', { tambour: 'Frappe dans la secousse : ça efface une erreur.', lanternes: 'Reste au cadre pendant la secousse : temps doublé.', bras: 'Pousse pendant la secousse : ça compte double.' }) },
  crue: { title: 'L’eau monte', say: 'L’eau monte. Au premier rang, on aura les pieds propres.', kunai: 'L’eau noie les cibles du bas : vise plus haut.', anneaux: 'L’eau noie les lots de devant : vise plus loin.', tambour: 'L’eau monte : retiens une perle de plus.', lanternes: 'Reste au-dessus de l’eau : elle éteint le feu.', bras: 'La table est dans l’eau : ne rate aucun temps.' },
  tour: { title: 'Attention en bas', say: 'En dessous, il y a des gens. Ils ont des opinions.', ...throws('Ne rate pas : ça tombe sur des gens, un point de moins.', { tambour: 'Ne rate pas le rythme : ça coûte un point.', lanternes: 'Marque au moins un point, ou tu en perds un.', bras: 'Ne perds pas la manche : ça coûte un point.' }) },
}

// ---------------------------------------------------------------------- calls
export const lots = {
  theiere: 'La théière', bouteille: 'La bouteille', champignon: 'Le champignon', bonhomme: 'Le bonhomme', grenouille: 'La grenouille', bambou: 'Le bambou',
  canard: 'Le canard', poisson: 'Le poisson', grelot: 'Le grelot',
}
export const ranks = ['La première', 'La deuxième', 'La troisième', 'La quatrième', 'La cinquième', 'La sixième', 'La septième']
export const maskWords = { force: 'serre les dents', gauche: 'louche à gauche', droite: 'louche à droite', sourire: 'sourit gentiment' }
export const maskTitle = 'Le masque {de r}', draw = 'Personne ne bouge'
export const maskHelp = [['Serre les dents', 'pousse vers le haut'], ['Louche d’un côté', 'pousse du même côté'], ['Sourit gentiment', 'piège, ne touche à rien']]
export const cries = {
  worth: (lot) => lot + ' vaut trois !', fake: (rank) => rank + ' perle est fausse !',
  rung: (h) => 'Au barreau ' + (1 + Math.round(h * 7)) + ' !', mask: (face) => 'Le masque ' + maskWords[face] + ' !',
}

// ---------------------------------------------------------------------- jokes
// The only subject that makes this rival laugh. The neighbour upstairs hears it all.
export const tickles = [
  { word: 'chapeau', slip: 'Pas de chapeaux ! La dernière fois, {r} a ri deux jours !', joke: 'Celle du chapeau trop grand qui cherche une tête.' },
  { word: 'chèvre', slip: 'Pas un mot sur les chèvres ! {r} ne s’en remettrait pas !', joke: 'Celle de la chèvre qui donne des cours de maintien.' },
  { word: 'soupe', slip: 'Ne dites pas « soupe » ! {r} en pleure, ça traverse mon plancher !', joke: 'Celle de la soupe qui demande son chemin.' },
  { word: 'perruque', slip: 'Pas la perruque ! {r} en a ri trois heures, je ne dormais pas !', joke: 'Celle de la perruque qui voulait voir la mer.' },
]
export const yourTurn = 'À moi. Laquelle va faire craquer {r} ?'

// ------------------------------------------------------------------ the final
export const final = {
  gasp: ['Oh !', 'Non !', 'Pas ça !'],
  // What the hero puts in front of it. avance: the rival starts two points ahead, and
  // nobody forgets it. gagne: said aloud, it stings. canard: Toupie watches twice.
  note: 'Je note : {stake}. Et toi, {nom}, tu mets quoi ?',
  bets: [
    { id: 'avance', text: 'Deux points d’avance. Pour {r}.', reply: ['D’avance ? Attends, je cherche la case. Il n’y a pas de case.', 'doute'] },
    { id: 'gagne', text: 'Rien. Je vais gagner.', reply: ['Je l’écris comme ça ? Avec le point ? {r} a cassé mon crayon.', 'peur'] },
    { id: 'canard', text: 'Le canard. S’il revient.', reply: ['Quel can… D’accord. Je vais regarder. Pour de vrai. Ne touchez à rien.', 'peur'] },
  ],
  kept: {
    avance: ['Et avec deux points de retard. Je l’écris en gros.', 'Deux points offerts, et repris avec le reste. Mon carnet n’a pas de colonne pour ça.', 'Tu pars derrière et tu arrives devant. J’ai compté deux fois, je croyais à une tache.'],
    gagne: ['« Je vais gagner. » C’était dans la marge. C’est exact.', '« Je vais gagner. » Je le passe de la marge à la page.', '« Je vais gagner. » J’avais écrit ça au crayon. Je repasse à l’encre.'],
  },
  late: 'Il aura fallu s’y reprendre. J’écris « persévérance ». Avec deux fautes.',
  inPlay: ['Tu avais mis le canard en jeu. Il est en jeu. Quelque part.', 'peur'],
  broken: { avance: 'Tu lui avais donné deux points. ', gagne: 'J’avais écrit : « Je vais gagner. » ', canard: 'Tu avais mis le canard en jeu. ' },
  rule: 'Chaque stand prend la règle d’un autre : lis bien.', again: 'Revanche : on repart de zéro, et on remélange.', title: 'Tout ou rien',
  spin: ['Le manège tourne', 'Ça repart', 'Encore un tour', 'Et on change'], last: 'Dernier passage, il compte double',
  // Toupie has always been looking elsewhere. Not this time.
  sawSame: [['Vu aussi. En même temps que toi. Enfin, un peu après.', 'joie'], ['J’allais le dire. J’ouvrais la bouche.', 'joie'], ['Vu. À deux, on ferait un œil entier.', 'joie']], saw: ['Non. Là, j’ai vu.', 'colère'], sawToo: ['Ne me regardez pas comme ça. Ça m’étonne aussi.', 'doute'],
  both: [['Vu ! En entier. Deux points.', 'joie'], ['Deux points. J’y prends goût, à regarder.', 'joie'], 'Deux points. Demain, j’aurai mal aux yeux.'],
  sawAgain: ['Encore vu. Quand j’ai peur, je vois tout.', 'colère'],
  pocket: 'Et {chose}, tu comptais le dire quand ?',
  // Losing the final is an ending too, for whoever wants it.
  over: {
    question: '{r} gagne la finale. Je tamponne ?', more: 'Encore {r}. J’ai le tampon à la main, et une crampe. Je tamponne ?',
    answers: ['Rangez ce tampon. On la rejoue.', 'Une chaise pour {r}. Ensuite, on la rejoue.', 'Tamponnez. C’était bien joué.'],
    seat: ['Une chaise. J’en demande une depuis ce matin, moi.', 'peine'],
  },
  // Tales, from here to « chosen ». {qui}: whoever has won.
  won: [['{qui} gagne. Voilà. Bon. Le grand prix, donc. Je ne peux pas, j’ai les mains prises.', 'peur'], ['{qui} gagne. Le grand prix est sous le drap. À toi de tirer. Moi, je connais.', 'peur'], ['{qui} gagne. Tire doucement. On ne sait jamais qui dort.', 'peur'], ['{qui} gagne. C’est le moment du drap. Je vais regarder ailleurs.', 'peur']],
  pull: 'Tirer le drap', pullRule: 'Tire le drap.', pulled: ['Si tu ne le tires pas, il va tomber tout seul. Voilà.', 'peur'], gone: 'La cage est vide !', goneTitle: 'Le grand prix',
  empty: [['C’est une cage. C’est surtout une cage.', 'peur'], ['Il y était. J’ai dormi devant. Enfin, j’ai dormi.', 'peur'], ['Elle est très propre. C’est déjà un beau lot, une cage propre.', 'peur'], ['Voilà. Le grand prix, c’est la surprise.', 'peur']],
  // The door left open, told to whoever has said this or that about the duck.
  confess: { vu: 'Le ruban, c’est moi. ', couvert: 'Tu n’avais rien vu. Moi non plus. ', compte: 'Deux points, pour que tu te taises. ', rien: 'Bon. ' },
  door: ['Il me regardait. J’ai ouvert une minute.', 'J’avais mis un verrou. Il me regardait. J’ai ouvert une minute.', 'J’avais perdu la clef. Je l’ai cherchée toute la nuit, pour lui ouvrir.', 'Je ne ferme même plus. On gagne du temps, lui et moi.'],
  crowd: [['presse', 'Quel canard ?'], ['voisine', 'Et le canard ?'], ['vieux', 'C’est lui, le grand prix ?'], ['tabourets', 'Attention, derrière !']],
  here: [['fond', 'Celui qui arrive.'], ['mange', 'Il arrive. Il mâche quelque chose.'], ['sait', 'Non. Lui, c’est le canard. Enfin, oui.'], ['fond', 'Laissez-le passer. Il sait où il va.']],
  still: 'Ne bouge plus : il s’approche.', startled: 'Coin ?', shy: [['Doucement. Il a peur des gens qui gagnent.', 'peur']],
  chosen: ['Il ne s’assoit que sur les gens qu’il aime. Sur moi, jamais.', 'Hier, il s’est assis à côté de moi. À deux mètres. C’est un début.', 'Moi, il m’a mangé un lacet. Je l’ai pris pour un compliment.', 'La nuit, il dort sur mon règlement. Sur moi, toujours pas.'],
  question: 'Il est à toi, {nom}. J’en fais quoi ?',
  gifts: [
    { id: 'garde', text: 'Laissez-le où il est. Il a choisi.' }, { id: 'partage', text: 'On se le partage. Un jour sur deux.' },
    { id: 'arbitre', text: 'Nommez-le arbitre. Il a déjà avalé le règlement.', reply: [['Enfin quelqu’un de sérieux. Je lui laisse le podium. Moi, j’irai regarder.', 'joie'], ['Il fait déjà la moitié du travail. Autant qu’il ait le podium.', 'joie'], ['Arbitre ? Il ne regarde jamais du bon côté. Il est parfait.', 'joie'], ['Je lui prête mon tampon. Non. Il vient de le manger.', 'joie']] },
  ],
}
// The rule of one stand, played on another.
export const mixed = {
  mirror: { anneaux: 'Au miroir : tourne à gauche pour aller à droite.', tambour: 'À l’envers : frappe en partant de la fin.', lanternes: 'Au miroir : à gauche tu souffles, à droite tu protèges.', bras: 'Au miroir : réponds du côté opposé au masque.' },
  liars: { kunai: 'Crois la gauche : sa cible vaut trois de plus.', tambour: 'Une perle est fausse : crois la gauche, ne la frappe pas.', lanternes: 'Plus de cadre : crois la gauche, compte les barreaux.', bras: 'Le masque est couvert : crois la gauche.' },
  beat: { kunai: 'Lâche sur un coup de tambour : ça compte double.', anneaux: 'Lâche sur un coup de tambour : ça compte double.', lanternes: 'Suis le cadre : il saute à chaque coup de tambour.', bras: 'Pousse en rythme : le tambour accélère.' },
  gust: { kunai: 'Lis la jauge du vent et vise à contre-vent.', anneaux: 'Lis la jauge du vent et vise à contre-vent.', tambour: 'Le vent pousse le marteau : fie-toi à tes yeux.', bras: 'Les rafales poussent aussi : résiste.' },
  laugh: { kunai: 'Une blague d’abord. Ne ris pas, ou tu trembleras.', anneaux: 'Une blague d’abord. Ne ris pas, ou tu trembleras.', tambour: 'Une blague d’abord. Ne ris pas, ou tout s’emballe.', lanternes: 'Une blague d’abord. Ne ris pas, ou ta lanterne tombe.' },
}
export const last = 'Dernier tour : tout compte double.'
export const report = { title: 'Le carnet de Toupie', losses: 'Manches à rejouer : ', eye: 'Tricheries vues : ', wrong: 'Fausses accusations : ', pocket: 'Dans ta poche : ' }
