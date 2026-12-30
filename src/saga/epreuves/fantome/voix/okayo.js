import { figurant } from '../../ruse/figurants.js'

// Okayo, who keeps the small furnace beside Ikue's room, under the Refuge. For Ito.
// The only neighbour who has forgotten nothing. Wants the hero out before Ikue sees
// the mess. Will not say the name: she promised, ten years ago, and she has watched
// Ikue tidy a dead girl's room every day since. Degrees, metal, silence. She lies on
// purpose, badly, and her patience has a melting point.
export default {
  who: figurant('fantome.okayo', 'Okayo', {
    sex: 'f', age: 60, bulk: 'costaud', trade: 'forgeron', tones: 'nuit', tall: 1.02, hair: { cut: 'court', color: 'gris', fringe: 'balayee' }, extras: ['cuir', 'poignets'],
  }, { kind: 8, seed: 60, color: 0x3a4660 }),
  token: 'coal', mark: 'au charbon', basket: 'dans le coffre à charbon',

  open: [
    ['her', 'Ici, c’est rangé. C’est le seul ordre qu’on m’ait donné.', 'calme'],
    ['hero', 'Rangé pour qui ?'],
    ['her', 'Pour personne. Il fait dix-huit degrés, chez personne. Je charge le poêle deux fois par nuit.', 'doute'],
    ['her', 'Remettez ce drap droit et remontez. J’ai une coulée à surveiller.', 'colère'],
  ],
  again: [['her', 'Vous insistez. Le métal aussi, au début.', 'calme']],
  pieces: {
    door: ['La poignée ? Je la frotte. Je frotte tout. Ça m’occupe les mains.', ['Le milieu du passage est vide. C’est bien, un passage vide. On s’y cogne quand même.', 'doute']],
    bed: ['Lavé onze fois. À quatre-vingt-dix degrés. Ça tient, une tache de soupe.', ['Ne soulevez pas l’oreiller. Il n’y a rien dessous. Ne le soulevez pas.', 'peur']],
    floor: ['Le poêle a roussi le plancher. Ça arrive. Deux fois, côte à côte, en forme de pieds.', 'On a mis un tapis. On l’a retiré. On ne se met pas d’accord, avec Ikue.'],
  },
  kept: [['Qui vous a raconté ça ? Ils devaient se taire. On devait tous se taire.', 'colère'], 'C’est encore chaud, ce que vous dites. Posez-le.'],
  lies: [
    'J’ai un sourcil en moins. L’alliage avait un avis.',
    'Je dors à côté du four. Je suis bien cuite d’un côté.',
    'J’ai fondu ma louche avec la soupe dedans. On a mangé les deux.',
    'Je siffle, quand le bronze est à point. Les autres sortent.',
  ],
  sent: [['À moi. Rendez. Ça ne brûle que moi.', 'colère'], 'Ça, c’est de la suie à moi. Vous avez l’œil.'],
  fooled: [['Merci. Mettez du mien partout, on ne verra plus ce qui manque.', 'peine'], 'Mauvais tri. Ça va faire une soudure bizarre.'],
  insists: ['Il revient. On ne jette pas ça comme une scorie.', 'Il tient. C’est du bon métal.', 'Il retombe à la même place. Écoutez mieux le son.'],
  close: ['Reculez. À cette distance, tout fond.', 'Pas si près. On juge une cloche à trois pas.'],
  murmuresIdle: ['Vous refroidissez.', 'Je ne parle pas en travaillant. Je ne parle pas en m’arrêtant non plus.', 'Si vous attendez que je parle, prévoyez du charbon.'],
  lapsus: {
    say: ['Le jeudi, on coule du bronze. Ça couvre les autres bruits.', 'Personne n’a jamais chanté ici.', 'La pièce sert d’entrepôt. À du vide.'], right: 1,
    wrong: ['C’est vrai. Le jeudi, on fait le plus de bruit possible.', 'Un entrepôt, oui. On entrepose du vide depuis dix ans. J’ai les comptes.'],
    doux: ['Je ne vous ai pas parlé de chant.', 'Non. C’est moi. Dix ans que je tiens ma langue, et elle fond pour une phrase.', 'peine'],
    franc: ['Qui chantait ?', 'Mal ! Ça, je peux le dire. Très mal. Le reste, je l’ai promis.', 'colère'],
    tait: ['[Remettre une pelletée dans le poêle]', 'Dix-neuf degrés. C’est ce qu’il fallait, le jeudi. Vous avez la main.', 'peine'],
  },
  murmuresEnd: ['Je ne nie plus. Je me tais. Ce n’est pas la même température.'],

  placeOpen: ['Ikue a tout rangé. Dix ans qu’elle range. Si vous dérangez, dérangez juste.'],
  recall: {
    doux: ['Vous écoutez bien. Alors écoutez : je peux écarter une bêtise. Une. Pas le reste.', 'calme'],
    franc: ['Vous avez voulu un aveu. Vous aurez du travail. Je garde mes mains pour moi.', 'colère'],
    tait: ['Dix-neuf degrés. Ça tient toujours. Si vous vous trompez, je regarde le four.', 'ruse'],
  },
  placeAgain: ['C’est de nouveau en ordre. Oui. C’est horrible. Recommencez.'],
  cough: ['Le four a claqué. J’ai regardé ailleurs. Cherchez mieux.', 'ruse'],
  hands: ['J’ai promis de ranger. Pas tout de suite. J’ai du charbon plein les mains.', 'colère'],
  take: ['Elle s’est cognée dessus vingt fois. Allez-y.', 'À deux mains. Comme un moule.', ['Je connais le poids. Pas besoin de me le montrer.', 'peine'], 'Ne l’essuyez pas.'],
  wrong: ['Trop propre, ici. Personne ne vivait aussi proprement.', 'Non. Ça sonne creux.', ['C’est là qu’Ikue l’aurait mis. Donc non.', 'ruse'], 'Refroidissez, et recommencez.'],
  placed: [['En plein milieu. Voilà. Quelle plaie, cette enfant.', 'joie'], 'C’est mal mis. C’est donc parfait.', ['Dix ans que je fais le tour sans regarder.', 'peine'], 'Ça prend.'],
  slipping: [['Derrière vous ! Le rangement revient !', 'peur'], 'Tournez-vous. L’ordre repousse, dans cette pièce.'],
  lost: ['« {o} » est revenu dans mon coffre. J’ai l’habitude de tout remettre.', 'J’ai repris « {o} ». Mes mains obéissent encore à Ikue.'],
  decoy: [['Au charbon ? Ikue n’y a jamais eu le courage. Moi non plus. Allez.', 'peine'], 'Dans le coffre. On ferme. On ne dit rien. On sait faire.'],
  habitFound: [['Ça, elle le faisait sans y penser. Moi, j’y pense. Montrez.', 'peine']],
  fixed: [['Ça tombait à chaque passage. Avec un mot, toujours le même, que je tairai aussi.', 'joie'], ['Ça y est. C’est soudé. On ne rangera plus ça.', 'peine'], 'Trois degrés de plus. Je n’ai pas touché au poêle.', ['Laissez-moi une minute. C’est la fumée.', 'peine'], 'Voilà. Le bon bruit. Pas joli, mais bon.'],
  fumbled: ['Vous martelez. Laissez couler.', 'Plus lent. On ne force pas un moule.', 'Froid. Recommencez à chaud.'],
  claims: {
    stool: 'Au feu. Il boite. On brûle ce qui boite.', sash: 'À moi. Chiffon de four.', book: 'C’est du papier. Ça prend à deux cents degrés. Donnez.', sandals: 'À moi. Je chausse grand en dedans.', bowl: 'À moi. Il est vide, je suis à jeun.',
    bundle: 'À moi. Ne me demandez pas de détailler, je mens mal.',
  },
  prove: '« {o} » ? {c} Contredisez-moi. J’aimerais autant.',
  proofWrong: ['Non. Et pourtant, je vous aurais laissé gagner.', 'À côté. Écoutez mieux ceux qui l’ont aimée.', 'Mauvais alliage.'],
  proofRight: [['Prenez. J’avais mis ça de côté. Ikue croit que c’est au feu.', 'peine'], ['Oui. Voilà. Je mentais. Vous avez vu comme je mens mal ?', 'doute'], ['C’est ça. Gardez-moi ça loin du four. Et loin de moi.', 'peine']],
  strike: 'Okayo tisonne le feu, et fait non.',
  tidy: ['Je range « {o} ». J’ai promis. Empêchez-moi.', '« {o} » dépasse. Ikue va descendre. Je reprends ça.'],
  foiled: ['Ça tient. Bon sang, ça tient.', 'Je n’arrive plus à ranger ça. Quel soulagement idiot.'],
  last: {
    ask: '« {o} ». C’est moi qui ai ramassé ça, il y a dix ans. Je peux.',
    elle: ['Allez-y. À vous de le reposer.', 'Je sais la place exacte. C’est bien le problème, je vais viser à côté.', 'peur'],
    moi: ['Donnez. Vous avez assez porté ça.', 'Dix ans. Ça ne pèse rien, et j’en ai mal aux épaules. Tenez.', 'peine'],
    deux: ['On porte ça à deux.', 'Comme une cloche, alors. Une de chaque côté, et on ne lâche pas.', 'joie'],
  },
  helped: ['Là. Vous voyez. C’est propre. C’est faux.'],
  shown: [['Ici. Je n’ai jamais eu besoin de chercher.', 'peine']],
  placeIdle: ['Ça va durcir, si vous attendez.', 'Je pourrais tout ranger pendant ce temps. Ne me tentez pas.', 'Ikue monte et descend. Pressez-vous un peu.'],
  placeEnd: [['Quel fouillis. Quel beau fouillis.', 'joie']],
  cups: ['Deux tasses. Ikue en sort une et la remet. Moi, je sors les deux. En cachette.'],

  also: ['Alors allez lui dire qu’elle n’est pas folle. Quelqu’un aurait dû venir me le dire, à moi.', 'peine'],

  heureOpen: [['C’est ce soir-là. Je le sens dans le plancher.', 'peur']],
  heureAgain: ['Elle recommence. Elle aussi, elle insistait.'],
  near: ['Laissez-lui la place. Elle a dix-sept ans, elle en prend.', 'Reculez. Vous lui faites de l’ombre, elle fait déjà la sienne.'],
  far: [['Elle court ! Elle a toujours couru !', 'peur'], 'Ne la perdez pas. C’est fait, ça.'],
  copied: ['Oui.', ['C’est elle. Jusque dans le coude.', 'peine']],
  miscopied: ['Non. Trop soigné.', 'L’autre bras. Elle était gauchère pour les bêtises.', 'Elle vous le remontre. Elle montrait bien. Elle chantait mal.'],
  points: [['Celle qui va se cogner au tabouret. Regardez. Voilà.', 'peur']],
  refuses: [['Vous m’avez dit que j’avais assez porté. Je pose. À vous de choisir.', 'calme']],
  forkRight: ['C’est bien elle. L’autre a refermé la porte derrière lui.', 'Oui. Celle qui laisse tout ouvert.'],
  forkWrong: ['Non. Celle-là range. C’est comme ça qu’Ikue voudrait s’en souvenir.', 'Faux. Pas un faux pas, donc faux.'],
  caught: [['Elle a vu. Ne respirez plus !', 'peur'], 'Raté. Elle a l’oreille. Pas pour chanter, mais elle l’a.', 'Devenez une enclume.'],
  still: ['Du bronze. Bien.', 'Pas un tintement.'],
  mirrored: [['Elle me disait au revoir. J’avais les pinces dans les mains, j’ai fait un signe du menton. Vous, faites mieux.', 'peine']],
  heureStill: ['Levez la main. Pas le menton. La main.', 'Répondez-lui. Moi, j’attendais d’avoir fini.'],
  heureIdle: ['Suivez-la. Je l’ai regardée partir, moi. Ça ne suffit pas.', 'Elle marche. Marchez.'],
  heureEnd: [['Elle a dit jeudi. Elle a dit jeudi à tout le monde.', 'peine']],

  nomOpen: {
    reste: ['Vous lui avez demandé de rester. Nous, on n’a pas osé. Voilà les lettres collées à la porte, et le feu qui baisse.', 'peine'],
    va: ['Vous l’avez laissée y aller. Ils étaient onze à l’attendre. Le feu est bon. Il est très bon.', 'peine'],
    ouvre: ['Vous avez tenu la porte. Regardez-les sortir, sans bousculer. Elle, elle bousculait.', 'joie'],
  },
  nomFirst: [['Ne me regardez pas. J’ai promis de ne jamais le dire. Je n’ai pas promis de vous empêcher.', 'ruse']],
  nomAgain: ['Éteint. Je rallume. Une promesse de rallumer, ça, je tiens.'],
  caughtLetter: ['Gravée sur dix moules. Je les ai tous retournés, pour ne plus lire.', 'Celle-là, je la vois quand je ferme les yeux.', 'Tiède. Elles sont restées tièdes.'],
  hers: [['Pas la mienne ! La mienne n’a servi à rien !', 'colère'], 'C’est à moi. Laissez-la dans la suie.'],
  unhooked: ['Ma lettre a pris la vôtre. Je couvre tout, c’est une habitude.', 'Évitez les miennes. Elles étouffent.'],
  guesses: [['« {j} ». Voilà. Vous pouvez remonter. Je mens. Je vous l’ai dit, que je mens mal.', 'ruse'], ['« {j} ». Presque. J’ai failli avoir peur.', 'doute']],
  nomIdle: ['Elles refroidissent.', 'Attrapez-les. Moi, je n’ai pas le droit.'],
  shuffle: ['Regardez bien. Moi, je ne regarde pas : je le sais par cœur.'],
  misplaced: ['Mal coulé.', 'Ça ne sonne pas.', 'Non. Et ça me fait mal, à chaque fois un peu moins faux.'],
  voice: {
    ask: 'Dix ans que je tiens ma promesse. Elle me tient, plutôt.',
    ensemble: ['On le dit en même temps.', 'Alors on sera deux à l’avoir rompue. À la prochaine étincelle.', 'peur'],
    elle: ['Vous d’abord. Tout bas.', 'Tout bas. Le four fait du bruit. Il ne dira rien.', 'peur'],
    moi: ['Je commence. Vous finirez.', 'Je finis les pièces que les autres commencent. Allez. Commencez.', 'calme'],
  },
  whispered: [['{N}.', 'peur'], ['Voilà. C’est rompu. Ça n’a pas fait de bruit. Faites-en, vous.', 'peine']],
  said: [['Encore. Plus fort que les cloches.', 'peine'], ['Le métal vibre. Vous entendez ? Toute la réserve répond. Encore !', 'joie'], ['{N} !', 'joie']],
  shouted: ['{N} ! Tu chantes faux, et tu nous manques !', 'joie'],
  hoarse: ['Trop chaud. Ça a claqué.', 'Un souffle régulier. Comme pour le feu.'],
  faint: ['Trop froid. Ça ne coule pas.', 'Plus. Soufflez du ventre.'],

  memory: [['Elle chantait en portant le charbon. Je me mettais de la cire dans les oreilles. De la vraie, de moulage. Je l’ai encore. Je ne l’ai jamais jetée.', 'peine'], ['Je n’ai rien oublié, moi. Je me suis tue. C’est moins propre.', 'peine']],
  tea: {
    ask: 'Okayo pose deux tasses sur l’enclume. La rouge est déjà chaude.',
    replies: [
      ['Prendre la rouge.', 'Non. Celle-là, on la laisse brûler.', 'colère'],
      ['Demander pour qui est la rouge.', 'Pour {n}. Le jeudi. Vingt degrés de trop, elle soufflait dessus en chantant.', 'joie'],
      ['Renverser une goutte sur la nappe propre.', 'Oui. Voilà. Il manquait la tache.', 'joie'],
    ],
  },
  // The chipped cup: for a careful guest, a clumsy one, or one who mixed two lives up.
  third: {
    careful: 'La vôtre est ébréchée. C’est la seule que je n’ai pas refondue.',
    clumsy: 'La vôtre est ébréchée. Vous avez presque tout raté une fois. Elle aussi. C’est comme ça qu’on apprend la fonte.',
    mixed: 'La vôtre est ébréchée. Et il reste mon charbon au milieu de sa chambre. Ikue va hurler. Ça lui fera du bien.',
  },
  farewell: {
    doux: ['Vous n’avez pas tiré sur la phrase. Vous l’avez laissée venir. C’est comme ça qu’on démoule.', 'joie'],
    franc: ['Vous demandiez qui chantait. {N}. À pleine voix, à côté de la note. Une bonne note, d’ailleurs, à côté.', 'joie'],
    tait: ['Dix-neuf degrés, depuis votre pelletée. Je ne redescendrai pas en dessous.', 'peine'],
  },
  end: ['Maintenant, montez. Ikue va descendre dans le noir et se cogner au tabouret. Ne la prévenez pas. Il faut qu’elle se cogne.', 'peine'],
}
