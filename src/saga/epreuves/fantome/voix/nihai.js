import { figurant } from '../../ruse/figurants.js'

// Nihai, who lives on the other side of the partition.
// Wants the empty room for her jars, on Thursday. Will not say why she checks what
// day it is all the time: this morning she warmed water for two people, and she
// thinks she is losing her mind. A missing neighbour would be good news.
// Short sentences that fall one step beside the last one. Days, hands, radishes.
//
// A line is a text, or [text, mood]. A scene is a list of [who, text, mood], where
// who is 'her' (the neighbour, man or woman) or 'hero'. {N} {n} {de} {a} is the
// absent person, {o} the object (feminine or not, one or many: say « ça »), {j} the letters in the wrong order.
export default {
  who: figurant('fantome.nihai', 'Nihai', {
    sex: 'f', age: 76, bulk: 'rond', trade: 'hôte', tones: 'grenat', tall: 0.9, skin: 2, eyes: 'brun', hair: { cut: 'chignon', color: 'blanc', fringe: 'aucune' }, extras: ['châle'],
  }, { kind: 9, seed: -72, color: 0x7a3f4e }),
  token: 'radish', mark: 'au radis', basket: 'dans le panier de Nihai',

  open: [
    ['her', 'C’est un débarras. J’y mets mes bocaux jeudi.', 'calme'],
    ['hero', 'Il y a un lit.'],
    ['her', 'C’est un débarras fatigué.', 'ruse'],
    ['her', 'On est mardi. Hier, c’était lundi. J’ai toute ma tête, tu peux vérifier.', 'doute'],
  ],
  again: [['her', 'Tu reviens. Moi aussi, je reviens souvent, ici. Je ne sais pas pourquoi.', 'doute']],
  // Said when a memory folds itself away into a piece of the room.
  pieces: {
    window: ['Je lave cette fenêtre le jeudi. De mon côté. Bon. Des deux.', 'Cette fenêtre donne sur ma soupe. Quelqu’un dirait : exprès.'],
    bed: [['Qui a bordé ce lit comme ça ? Ça m’énerve depuis des années. Depuis ce matin.', 'colère'], 'Les balais aussi ont besoin de s’allonger.'],
    table: ['Un rond de tasse. Ça pousse tout seul, dans les pièces humides.', ['Encore un rond de tasse. Le même que chez moi.', 'doute']],
    shelf: ['Cette étagère penche. On se dispute, elle et moi, depuis… On vient de se rencontrer.', 'C’est là qu’on range le vide. Il prend de la place.'],
    door: ['Cette porte ne claque pas. On la retient du pied. Tout le monde sait ça.', ['Elle grince à minuit et demi. Si elle existait, je veux dire.', 'doute']],
    wall: ['Un clou, ça sert à tenir le mur.', 'Je n’ai jamais entendu personne planter ce clou un dimanche.'],
    partition: ['La cloison ? Je frappe dessus tous les matins. Pour la réveiller, elle.', ['Il y a un trou de doigt dans le papier. J’ai grondé quelqu’un. Le papier, sûrement.', 'doute']],
    floor: ['Le plancher grince au milieu. Je le sais parce que je n’y viens jamais.', 'De la poussière partout, sauf là où on marche. Elle est bien élevée.'],
  },
  kept: [['Ça ne me dit rien. Ça me serre la gorge, mais ça ne me dit rien.', 'peine'], 'Des on-dit. Ici, même les murs ont des cousins.'],
  // Her own memories, mixed with the others.
  lies: [
    'On a déplacé mon bocal de radis de deux doigts. J’ai vérifié avec les doigts.',
    'Toute la rue parle de mon balai. Surtout moi.',
    'Ma bouilloire siffle faux depuis l’hiver, et personne n’ose me le dire.',
    'J’ai prêté mon panier en mai. Il est revenu avec un trou et un grand sourire.',
  ],
  sent: [['Celui-là est à moi. Rends-le. Tu l’as tout froissé.', 'colère'], 'Mes affaires se promènent, maintenant ? À la maison.'],
  fooled: [['Et voilà mes radis au milieu de la chambre. Au milieu de rien, je veux dire.', 'ruse'], 'C’était à moi, ça. Merci pour la livraison.'],
  insists: ['Tu l’as renvoyé, il revient. Il a l’air de tenir à toi.', 'Il te contredit gentiment. Les souvenirs sont polis, à cet âge.', 'Il secoue la tête. Un papillon qui dit non, à mon âge.'],
  close: ['Recule un peu. On n’écoute pas avec le menton.', 'Tu vas l’avaler, ce papillon.'],
  murmuresIdle: ['Quand je ne sais pas quoi faire, je balaie. Ça n’arrange rien, mais c’est propre.', 'Tu prends racine dans mon débarras.', 'Si tu attends que le vide te parle, il est timide.'],
  // Three sentences to change the subject. One says more than it should.
  lapsus: {
    say: ['Vide depuis toujours. Même la poussière s’ennuie.', 'Moi, je dors de l’autre côté. Comme un bocal.', 'Et ce lit qui grince, dès qu’on rentre tard.'], right: 2,
    wrong: ['Ça ? C’est vrai. C’est bizarre, mais c’est vrai.', 'Cherche mieux. Enfin, non. Ne cherche pas.'],
    doux: ['Vous avez le sommeil léger.', 'Léger, voilà. C’est l’âge. Merci.', 'peine'],
    franc: ['Qui rentre tard ?', 'Personne ! Personne rentre tard, et personne ôte ses sandales en bas de l’escalier.', 'colère'],
    tait: ['[Ne rien dire, et retendre le drap]', 'Laisse. C’est moi qui le… Laisse.', 'doute'],
  },
  murmuresEnd: ['Bon. C’est une chambre. Je n’ai pas dit qu’elle avait servi.'],

  placeOpen: ['Ces affaires encombrent ma porte. J’ai demandé à qui c’était. Personne n’a répondu.'],
  // How you told her, and what she makes of it in the second phase.
  recall: {
    doux: ['Le sommeil léger. J’y ai repensé. Ça mérite un coup de main. Un petit.', 'joie'],
    franc: ['Et arrête de me regarder les mains. Depuis tout à l’heure, tu me regardes les mains.', 'colère'],
    tait: ['Tu ne dis rien, toi. C’est reposant. Si tu te trompes, je ne dirai rien non plus.', 'ruse'],
  },
  placeAgain: ['On recommence ? J’ai tout ressorti. Je veux dire : c’est ressorti tout seul.'],
  cough: ['Hum. J’ai toussé. Essaie donc ailleurs, il y a un courant d’air.', 'ruse'],
  hands: ['Tu vois ? Je ne range pas. J’ai les mains dans les manches. Regarde ailleurs.', 'colère'],
  take: ['Prends ça par la gauche. Ça préfère.', 'Tu portes ça comme si ça allait se réveiller.', 'Ça ne pèse rien. C’est la preuve que ce n’est à personne.', ['Jamais vu. Attention, il y a un coin qui accroche.', 'ruse']],
  wrong: ['Là ? On marcherait dessus en rentrant. Si on rentrait.', 'Non. Un peu de respect pour le désordre des autres.', ['Pas là. Ne me demande pas comment je le sais, je me le demande déjà.', 'doute'], 'Tu vas vexer la chambre.'],
  placed: [['Ah. J’ai failli dire « enfin ».', 'joie'], 'Là, oui. Je veux dire : si tu veux.', 'C’est agaçant, comme ça tombe juste.', ['Voilà pourquoi la poussière faisait le tour.', 'doute']],
  slipping: [['Derrière toi ! Ça s’efface dès que tu tournes le dos.', 'peur'], 'Tu regardes ailleurs, et la chambre en profite.'],
  lost: ['« {o} » ? C’est revenu dans ma manche. J’ai des manches accueillantes.', 'Tiens, « {o} ». Là, dans mon tablier. Je n’ai rien demandé.'],
  decoy: [['Dans mon panier ? Tu apprends vite. « {o} » n’a jamais existé.', 'joie'], 'Voilà quelqu’un de raisonnable. J’oublie tout de suite.'],
  habitFound: [['Tiens. Ma main vient de faire un drôle de geste. Fais-le, toi. Moi, je ne regarde pas.', 'doute']],
  fixed: [['Ce bruit ! Tous les matins, à travers la cloison. Je croyais que c’était mes genoux.', 'joie'], ['Ça ne bougera plus. J’ai les yeux qui piquent. C’est le radis.', 'peine'], ['Ce geste-là, je l’ai grondé cent fois. Je grondais qui ?', 'doute'], 'Pareil. Exactement pareil. Ne me demande pas à quoi.', ['Encore. Non. Une fois, c’est très bien.', 'peine']],
  fumbled: ['Plus doucement. Comme quelqu’un qui a toute la vie.', 'On ne force pas une habitude.', 'Tu y vas comme un huissier.'],
  claims: {
    stool: 'À moi. Il me sert à m’asseoir debout.', boat: 'À moi. J’ai fait le tour de la cuisine avec.', yarn: 'À moi. Je tricote surtout des débuts.', comb: 'À moi. Il connaît tous mes secrets, ils sont frisés.',
    mirror: 'À moi. La dame qui est dedans me connaît très bien.', plant: 'À moi. Je lui parle, elle me répond en poussant.', peg: 'À moi. C’est pour mon nez, les jours de radis.', sash: 'À moi. Ça tient mon ventre et mes opinions.',
    pillow: 'À moi. Ça me tient au courant, la nuit.', blanket: 'À moi. J’ai froid à des endroits que tu ne connais pas.', sandals: 'À moi. Pour le jour où j’aurai d’autres pieds.',
    lamp: 'À moi. J’en ai besoin pour ne pas voir cette chambre.', bag: 'À moi. J’y range mes épaules.', bones: 'À moi. Je joue contre moi, c’est très disputé.', book: 'À moi. Je l’ai lu. Il est rectangulaire.',
    letter: 'À moi. Je m’écris beaucoup. Je ne me réponds jamais.', hat: 'À moi. Il me va très bien, sauf sur la tête.', umbrella: 'À moi. Il ne pleut jamais quand je ne le sors pas.', box: 'À moi. Dedans, il y a le couvercle d’une autre.',
    bell: 'À moi. Je la sonne quand j’ai besoin de moi.', brush: 'À moi. J’écris des mots à mes radis.', jar: 'À moi. Tout ce qui a un ventre et un couvercle est à moi.', cup: 'À moi. J’en ai deux. C’est pour les deux mains.',
    bowl: 'À moi. Je mange là-dedans depuis toujours. Depuis ce matin.', toy: 'À moi. C’est pour mon enfance, elle n’est pas finie.', pole: 'À moi. C’est un balai chauve.', bundle: 'À moi. Je ne sais pas ce qu’il y a dedans, c’est dire si c’est intime.',
  },
  proofWrong: ['Quel rapport ? Un peu de sérieux, je suis en train de nier.', 'C’est joli. Ça ne prouve rien.', 'Non. Tu confonds avec autre chose qui n’est à personne non plus.'],
  proofRight: [['Bon. Prends. De toute façon, ça me regardait d’un drôle d’air.', 'doute'], ['Tu as raison, et c’est très désagréable. Tiens.', 'colère'], ['Prends ça avant que je me rappelle pourquoi je le gardais.', 'peur']],
  strike: 'Nihai fait non de la tête.',
  tidy: ['« {o} » traîne. Je range. Ne bouge pas.', 'Je passe juste ramasser « {o} ». Avec ma manche.'],
  foiled: ['Ah. C’est accroché. Très bien. Je n’avais pas envie de me baisser.', 'Bon. Je range autre chose. L’air, par exemple.'],
  // The last object: she has it in her hands, and she is not pretending any more.
  last: {
    ask: '« {o} », je m’en occupe. Je sais où ça va. Ça va… par là.',
    elle: ['Allez-y. Je vous regarde faire.', 'Regarde bien. Moi, je ne regarde pas.', 'ruse'],
    moi: ['Donnez. Vos mains tremblent.', 'C’est le plancher qui tremble. Tiens. Prends.', 'peine'],
    deux: ['On porte ça à deux.', 'À deux ? Bon. Toi devant. Et personne ne renifle.', 'joie'],
  },
  helped: ['Voilà. Impeccable. Ne me remercie pas, vérifie.'],
  shown: [['C’est là. Mes pieds se sont arrêtés tout seuls.', 'doute']],
  placeIdle: ['Je compte jusqu’à dix, et je ne range rien du tout.', 'Tu réfléchis, ou tu attends que ça se range ? J’ai essayé la deuxième méthode.', 'La chambre s’impatiente. Elle me l’a dit.'],
  placeEnd: [['Maintenant, on dirait que quelqu’un vient de sortir.', 'peine']],
  cups: ['Deux tasses. Je sors toujours deux tasses. Une pour moi, une pour la table.'],

  heureOpen: [['Qui a laissé la porte ouverte ? Il n’y a personne pour la laisser ouverte.', 'doute']],
  heureAgain: ['La porte s’est rouverte. L’écho recommence. Ça a de la patience, un écho.'],
  near: ['Tu lui marches sur les talons. Même un écho a des talons.', 'Laisse-lui de l’air. C’est tout ce qu’il a.'],
  far: [['Il s’en va sans toi !', 'peur'], 'Plus vite ! Il ne se retourne jamais, celui-là.'],
  copied: ['Mon poignet l’a fait aussi. Sans me demander.', ['Pareil. J’en ai des frissons dans le tablier.', 'joie']],
  miscopied: ['Non, l’autre gauche.', 'Tu danses très bien. Ce n’était pas une danse.', 'Il recommence. Il a tout son temps, lui.'],
  // At the second fork, for whoever did not refuse her help.
  points: [['Celui-là. Ne me demande rien. Celui-là.', 'peur']],
  refuses: [['« Donnez », tu as dit tout à l’heure. Eh bien, je donne. Débrouille-toi.', 'ruse']],
  forkRight: ['Bien sûr que c’est là. Où veux-tu que ce soit ?', 'Le vrai prend toujours le chemin le moins pratique.'],
  forkWrong: ['Raté. Tu as suivi quelqu’un de beaucoup trop bien rangé.', 'Celui-là marche droit. Personne ne marche droit dans cette chambre.'],
  caught: [['Il a senti quelque chose. Fais le meuble !', 'peur'], 'Un, deux, trois, perdu. J’y jouais avec… Avec le mur.', 'Comme un meuble. Pas comme un meuble qui court.'],
  still: ['Tu as l’air d’une chaise. C’est un compliment.', 'Pas un cil. Tu ferais un très bon débarras.'],
  mirrored: [['Il te salue. Réponds ! Moi, je n’ai pas répondu, l’autre soir. Quel autre soir ?', 'peine']],
  heureStill: ['Fais quelque chose avec tes bras. N’importe quoi. Il attend.', 'Je répondrais bien à ta place, mais moi, je ne vois personne.'],
  heureIdle: ['Un écho, ça se suit. Ça ne se commande pas au comptoir.', 'Il marche, là. Tu devrais marcher aussi.'],
  heureEnd: [['Ça m’a fait un courant d’air dans le dos. Avec des sandales.', 'peine']],

  // What the echo was told at the door, seen by her.
  nomOpen: {
    reste: ['Tu as dit « reste ». Regarde-les : elles s’accrochent à la porte. Les flammes, elles, n’en peuvent plus.', 'peine'],
    va: ['Tu as laissé partir ça sans pleurer. Les flammes en prennent de la graine. Elles tiennent.', 'doute'],
    ouvre: ['Tu as tenu la porte. Personne ne me tient la porte. Regarde, elles sortent bien sagement.', 'joie'],
  },
  nomFirst: [['Attends. Ce sont des lettres. Ne me dis rien, je l’ai sur le bout du balai.', 'doute']],
  nomAgain: ['Elles se sont éparpillées. Je n’ai pas soufflé. J’ai soupiré, ce n’est pas pareil.'],
  caughtLetter: ['Celle-là, je la connais. Elle est brodée sur un linge que je lave.', 'Elle te suit. On dirait un caneton qui sait lire.', 'Je l’ai écrite sur un bocal, un jour. « Ne pas toucher », et puis un nom.'],
  hers: [['Celle-là est à moi ! J’en ai besoin tous les jours.', 'colère'], 'Pose ça, c’est mon nom. Il est déjà assez court.'],
  unhooked: ['Ma lettre a décroché la tienne ! Elle est très sociable, ma lettre.', 'Cours moins droit, elles te suivent à l’odeur.'],
  guesses: [['« {j} » ! C’est ça, « {j} ». Non ? Ça sonnait bien, pourtant.', 'joie'], ['Ne me dis pas. « {j} ». Dis-moi.', 'peur']],
  nomIdle: ['Elles tournent. Moi aussi, je tournais, avant d’avoir mal au genou.', 'Les lettres ne vont pas se ranger par politesse.'],
  shuffle: ['Je connais ce jeu. J’y ai perdu une brouette.'],
  misplaced: ['Ça ne se prononce pas, ça. Ça s’éternue.', 'Non. J’ai essayé dans ma tête, je me suis fait mal.', 'Remets-la. On dirait un médicament.'],
  // Who says the name.
  voice: {
    ask: 'Je l’ai. Là, derrière les dents. Et si je me trompe ?',
    ensemble: ['On le dit en même temps.', 'À trois. Un. Deux. Non, attends. Bon. Un, deux.', 'peur'],
    elle: ['Vous d’abord. Tout bas.', 'Tout bas. Si c’est faux, tu n’as rien entendu.', 'peur'],
    moi: ['Je commence. Vous finirez.', 'Je finis toujours les phrases des autres. C’est mon pire défaut.', 'ruse'],
  },
  whispered: [['{N}.', 'peur'], ['C’est sorti. C’est moi qui l’ai dit ? À toi. Plus fort que moi.', 'peine']],
  said: [['Plus fort. Je n’ai pas entendu. Si, j’ai entendu. Mais plus fort.', 'peine'], ['Ma main vient de se tendre vers la deuxième tasse. Ce n’est pas moi, c’est ma main. Encore.', 'peur'], ['{N} !', 'joie']],
  shouted: ['{N} ! Ta soupe refroidit !', 'joie'],
  hoarse: ['Trop de souffle. Tu vas éteindre ma bouilloire.', 'Tu l’as crié à l’envers. Respire, et recommence.'],
  faint: ['Tes lèvres ont bougé. C’est déjà quelqu’un.', 'Plus d’air. On ne rappelle pas les gens du bout des dents.'],

  memory: [['Je n’ai pas le visage. Mais ça boit brûlant, dans ma tasse rouge, et ça ne la rapporte jamais.', 'peine'], ['Deux tasses. Alors je ne perds pas la tête. C’est seulement quelqu’un qui me manque.', 'joie']],
  tea: {
    ask: 'Nihai verse le thé. Une tasse bleue, une tasse rouge.',
    replies: [
      ['M’asseoir devant la rouge.', 'Pas là. C’est pris.', 'colère'],
      ['Demander pour qui est la rouge.', 'Pour {n}. Qui veux-tu que ce soit ?', 'joie'],
      ['Pousser la rouge vers la place vide.', 'Plus à gauche. Voilà. Tu connais les gens, toi.', 'peine'],
    ],
  },
  // The chipped cup: for a careful guest, a clumsy one, or one who mixed two lives up.
  third: {
    careful: 'La tienne, c’est celle-ci. Elle est ébréchée. On commence tous par l’ébréchée.',
    clumsy: 'La tienne, c’est l’ébréchée. Vu ce que tu as fait dans cette chambre, tu es de la famille.',
    mixed: 'La tienne, c’est l’ébréchée. Et rapporte-moi mes radis, ils sont restés au milieu de la chambre.',
  },
  farewell: {
    doux: ['Ce soir, je laisse ma porte ouverte. J’ai le sommeil léger, il paraît.', 'joie'],
    franc: ['Tu m’as demandé qui rentre tard. {N}. Voilà. Tu voulais une réponse, elle est en retard.', 'joie'],
    tait: ['Tu as retendu le drap sans rien dire. J’ai vu. Je vois tout, sauf quand je ne vois pas.', 'peine'],
  },
  end: ['Les bocaux iront ailleurs. On est mardi, il y a {n}, et demain, c’est mercredi. Tu peux vérifier.', 'joie'],
}
