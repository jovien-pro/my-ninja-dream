// The scenes between the rooms. One tale per evening: the story of the game
// sends the player to the same door eight times, in different places. Over the
// eight, a mother who had silenced a whole village learns what noise is for.
//
//   G(text, mood)   Gontrande       T(text, mood)   Targette
//   a number        a silence, in seconds
//   { who, text, keep, options: [{ say, gift, reply }] }   a question
//
// A tale: hello, then first, second and third while the shutters open, heart,
// doze and guide in the last room, slide, curtain, then wick. From there the
// player walks again: end is told meanwhile, early if the light goes out before
// the last word, dark once it is out, and bye according to the first answer.
//
// Every question is an attitude. What it gives comes back later in the play:
//   spare    the first clumsy move leaves no scratch
//   plain    she gives one hint per room to whoever asks without a compliment
//   whisper  her daughter breathes a hint when one is stuck
//   candle   the candle of the heart lasts longer
//   rug      a rug in front of the curtain, where steps are quiet
//   cough    her daughter covers the first noise
//
// m, what they remember: visits (past evenings), last (medal of the last one),
// marks (scratches), slip (the worst move of this room), praise (the last compliment),
// insult, look, hurt (the last insult), failures, slow, word (the answer at the curtain), alone, toy, sand
const G = (text, mood = 'calme') => ({ who: 'G', text, mood })
const T = (text, mood = 'calme') => ({ who: 'T', text, mood })
const count = ['Zéro', 'Une', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix', 'Onze', 'Douze']
const few = (n) => `${count[n] ?? n} éraflure${n > 1 ? 's' : ''}`
const times = (m) => String(count[m.visits + 1] ?? m.visits + 1).toLowerCase() + ' fois'
const yours = (about) => about.replace(/^M/, 't')

// What she says of the room, while a shutter opens: her pride, or the worst move.
export const recall = {
  lumiere: ['Il dort toujours. Vous avez fait ça très bien.', 'Pas un cil n’a bougé.', 'Un rayon bien élevé. Il est entré sans rien toucher.'],
  eau: ['Le canard est à flot. Et sans bruit.', 'Pas une goutte à côté. J’en ai connu qui nageaient.', 'Il flotte encore. Il va être insupportable.'],
  poids: ['Pas un innocent accusé. C’est rare.', 'Ils vous aiment bien. Ils ne bougent pas, mais je les connais.', 'Deux pesées. Ma belle-sœur en est à onze.'],
  echo: ['Vous vous entendez bien, tous.', 'Il répète encore, tout au fond. Il ne dit que du bien.', 'Une belle équipe. Vous et vous.'],
  ombre: ['On ne touche plus à rien. Je suis très bien comme ça.', 'La moustache aussi. Pour les grands jours.', 'Laissez la lampe. Je me regarde encore un peu.'],
}
export const grudge = {
  eye: ['Vous l’avez réveillé, lui. Il va m’en vouloir.', 'L’œil ne ferme plus. Ça nous fait un point commun, dans la maison.'],
  spill: ['Toute cette eau. On va nous entendre.', 'Le canard est propre. C’est déjà ça.'],
  chain: ['La chaîne. Le moulin a répondu.', 'J’ai encore la chaîne dans les gonds.'],
  weigh: ['La balance penche toute seule. Elle vous cherche.', 'J’avais dit deux pesées. Elle demande à s’asseoir.'],
  accuse: ['Ils vous tournent le dos. Ça leur passera. Dans un siècle.', 'Il y en a un qui pleure. C’est de la pierre, mais quand même.'],
  pass: ['J’ai encore votre souffle dans les oreilles.', 'L’écho demande si c’est fini. Moi aussi.'],
  rock: ['Vous avez un bout de mon toit dans les cheveux. Ne bougez pas. Ça vous va.', 'Mon toit vous a visé. C’est affectueux.'],
  nag: ['Vous insistez bien. J’ai connu un courant d’air comme ça.'],
}
export const opening = (kind, m, pick) => {
  // An insult is what she keeps, before any wet floor.
  if (m.slip === 'rude') return G(`${m.hurt}. Et maintenant, on me demande d’ouvrir.`, 'colère')
  const sore = grudge[m.slip]
  return sore ? G(pick(sore, 'rancune ' + m.slip), 'colère') : G(pick(recall[kind], 'souvenir ' + kind), 'joie')
}

// What stays with her when the bronze bar slides: the strongest thing first.
export function memory(m) {
  if (m.insult && m.slip !== 'rude') return G(`${m.insult}. J’y pense encore.`, 'colère')
  if (m.failures > 0) return G(`On s’y est repris à ${m.failures > 1 ? 'plusieurs' : 'deux'} fois. Je n’ai rien dit à personne.`, 'ruse')
  if (m.look && m.slip !== 'rude') return G(`${m.look}. Ça m’est resté.`, 'doute')
  if (m.marks > 4) return G(`${few(m.marks)}. Vous avez des pouces partout.`, 'colère')
  if (m.praise) return G(`${m.praise}. Personne ne m’en avait jamais parlé.`, 'joie')
  if (m.slow) return G('Vous avez pris votre temps. Je ne m’en plains pas. Je ne dis pas pourquoi.', 'doute')
  if (!m.marks) return G('Je cherche une éraflure depuis tout à l’heure. C’est vexant.', 'doute')
  return G(`${few(m.marks)}. Je commence à m’y faire.`)
}
// Said once at the start, by a door that has met the player before. Not every evening.
const last = {
  3: [G('La dernière fois, je n’ai presque rien eu à frotter. Continuez.'), null, G('Et proprement. Vous m’avez donné de mauvaises habitudes.', 'ruse')],
  1: [G('Et doucement. J’ai encore vos marques de la dernière fois.', 'doute'), G('Il m’en reste une, de la dernière fois. Elle a la forme de votre pouce.', 'doute'), null],
}
const again = (m) => [last[m.last]?.[(m.visits - 1) % 3]].filter(Boolean)

// Her toys, in the order in which they give her mother away.
export const toys = {
  eau: { joy: 'T’as joué avec mon canard !', lie: 'C’est un instrument de mesure.', truth: 'C’est mon canard, maman.' },
  poids: { joy: 'T’as pesé Brioche !', lie: 'C’est un gardien sacré.', truth: 'C’est Brioche, maman.' },
  echo: { joy: 'T’as soufflé dans mon coquillage !', lie: 'C’est une conque des grands fonds.', truth: 'C’est mon coquillage, maman. De la plage.' },
  ombre: { joy: 'T’as fait les ombres !', lie: 'C’est mon portrait officiel.', truth: 'C’est moi qui ai fait la moustache, maman.' },
  lumiere: { joy: 'T’as fait toc, toc, toc !', lie: 'C’est un rite très ancien.', truth: 'C’est une blague, maman.' },
}

export const tales = [
  // THE WIND. She wants silence for her daughter, and will not say that she has
  // one. Her daughter wants company, and will not say which noise is left.
  {
    hello: ({ alone }) => [
      ...(alone
        ? [G('Vous comptiez me regarder toute la nuit ?', 'colère'), 0.9, G('Moins fort. Il y en a qui dorment. Moi. Moi, je dors.', 'peur')]
        : [G('Un coup, j’entends. Deux coups, vous réveillez.', 'colère'), 0.9, G('Moi. Vous me réveillez, moi.', 'peur')]),
      { who: 'G', text: alone ? 'Qui attend comme ça, sans frapper ?' : 'Qui frappe comme ça ?', keep: 'hello', options: [
        { say: 'Excusez-moi. Je repasse plus tard ?', gift: 'spare', reply: [G('Non !', 'peur'), 0.6, G('Personne ne repasse jamais. Restez. Vous êtes là, vous êtes là.')] },
        { say: 'J’ai à faire de l’autre côté. Ouvrez.', gift: 'plain', reply: [G('Ma belle-sœur s’ouvre comme ça, elle. Des deux battants. Pour n’importe qui.', 'colère')] },
        { say: 'Pardon. J’ai cru à un mur.', gift: 'whisper', reply: [T('Hi.', 'joie'), 0.5, G('C’est le vent.', 'peur'), 0.9, G('Un mur n’a pas de charnières. Regardez-les. De loin.', 'colère')] },
      ] },
      G('Trois salles sacrées, et je m’ouvre. Chaque maladresse me fait une éraflure. Je les compte.'),
      G('Et on ne touche pas aux charnières. Elles sont d’époque.', 'ruse'),
    ],
    first: () => [
      T('Maman ? C’est qui ?', 'doute'), 1.2, G('C’est le vent.', 'peur'), T('C’est pas le vent. C’est moi.'), 0.4,
      { who: 'G', text: 'Vous n’avez rien entendu.', keep: 'wind', options: [
        { say: 'Rien du tout. Il fait doux.', gift: 'candle', reply: [G('Très doux. Vous avez de l’éducation.', 'joie'), T('Moi non plus, j’ai rien entendu.', 'ruse')] },
        { say: 'Il y a quelqu’un derrière vous.', gift: 'rug', reply: [G('Derrière moi, il y a un trésor.', 'peur'), T('C’est quoi, un trésor ?'), 1, G('C’est quelqu’un qui dort.', 'peine')] },
        { say: 'Bonsoir, le vent.', gift: 'cough', reply: [T('Bonsoir ! Fffff.', 'joie'), G('Ne lui parlez pas. Après, il ne retombe plus.', 'colère')] },
      ] },
    ],
    second: () => [
      G('Écoutez.'), 2.2, G('Rien. C’est moi qui l’ai fait.', 'joie'),
      G('Le coq, le boulanger, la rivière. Je leur ai parlé à tous. Le coq a déménagé.', 'joie'),
      T('Et la nuit, ça gronde.'), 0.9, G('Qu’est-ce qui gronde ?', 'doute'), 1.1, T('Rien, maman.', 'peine'),
    ],
    third: () => [G('Ma barre. Quarante ans que je la tiens.', 'épuisé'), G('Il ne reste que mon cœur. Après, les gens passent. C’est le problème, avec les gens.', 'peine')],
    heart: G('Mon cœur. Si la bougie meurt, je m’endors. Et je dors fermée.', 'épuisé'),
    doze: G('Je ferme les yeux. Je ne ronfle pas. Je respire avec autorité.', 'épuisé'),
    guide: [T('Tu vois. Ça gronde.'), T('Quand elle gronde, elle entend rien. Quand ça s’arrête, touche plus.', 'ruse')],
    slide: () => [G('Déjà fini ?', 'peine'), 0.6, G('Bon. Je coulisse. Les charnières, c’est pour le style.', 'ruse'), G('Reste un rideau. Allez-y sur la pointe des pieds. Ne réveillez pas le vent.', 'peur')],
    spared: G('Celle-là, je ne l’ai pas vue. Vos excuses sont arrivées avant.'),
    candle: ({ sand }) => G(sand ? 'Il fait doux, vous disiez. J’ai remis une poignée de sable.' : 'Il fait doux, vous disiez. J’ai pris la grande bougie.', 'ruse'),
    rug: G('J’ai mis un tapis. Pour le quelqu’un, derrière moi.', 'doute'),
    cough: [T('Kof. Kof.'), G('C’est le vent. Il s’enrhume.', 'épuisé')],
    curtain: ({ toy }) => [
      T('Je dors.'), 0.9, G('Vous voyez. Targette dort.'), 1.1, { eyes: 1 },
      T(toy.joy, 'joie'), G(toy.lie, 'peur'), T(toy.truth), 0.6,
      G('Elle dormait.', 'colère'), T('J’ai jamais dormi.', 'épuisé'), 1.4,
      G('J’ai tout fait taire. Il reste un bruit. Je ne le trouve pas.', 'peine'), T('Dis pas.', 'peur'), 0.4,
      { who: 'G', text: 'Vous, vous l’avez entendu. Qu’est-ce qui gronde ?', keep: 'word', options: [
        { say: 'C’est vous. Vous ronflez.', reply: [1.4, G('Je respire avec autorité.', 'colère'), T('On dirait la montagne qui cherche ses clés.'), 1.2, G('Et c’est le coq que j’ai grondé.', 'peine')] },
        { say: 'Un orage. Il revient toutes les nuits.', reply: [G('Je lui parlerai.', 'colère'), 0.9, T('L’orage, il parle de tata, maman. Et des deux battants.', 'doute'), 1.6, G('Ah.', 'peine')] },
        { say: 'Demandez au vent.', reply: [G('Il n’y a pas de vent, ce soir.', 'doute'), 1, T('C’est toi, maman. Quand tu dors.', 'peine'), 1.6, G('Devant du monde.', 'peine')] },
      ] },
      G('Tu aurais pu le dire.', 'peine'), T('T’étais tellement fière, pour le coq.', 'peine'), 1.4,
      T('Quand tu parles, tu grondes pas. Ce soir, j’ai presque dormi.'),
    ],
    wick: [0.7, G('La bougie. Soufflez-la, vous. Moi, quand je souffle, ça claque.')],
    end: ({ marks, praise }) => [
      0.8, G('Et je parle de quoi ?', 'doute'), T(praise ? `De ${yours(praise)}.` : 'De tes éraflures.', 'ruse'),
      praise ? G(`${praise}. C’est une longue histoire.`, 'joie') : marks ? G(marks > 1 ? `${few(marks)}. J’en ai jusqu’au printemps.` : 'Une seule éraflure. Je la ferai durer.', 'joie') : G('Pas une éraflure. Je vais devoir inventer.', 'doute'),
      { eyes: 0 }, 1.1, T('Rrrron.'), 1.2, G('Elle respire avec autorité.', 'joie'),
    ],
    early: [T('Il fait noir, maman.', 'peur'), G('Je suis là. Je ne bouge jamais.', 'joie')],
    dark: ({ word }) => [0.9, [G('Il faudra que je m’excuse auprès du coq.', 'peine'), G('Un orage. C’était gentil, ça, l’orage.', 'joie'), G('Demandez au vent. En quarante ans, je n’y avais pas pensé.', 'peine')][word]].filter(Boolean),
    bye: { spare: G('Repassez plus tard. C’était votre idée.'), plain: G('Vous aviez à faire de l’autre côté. C’est ouvert. J’ai fait durer, je l’avoue.', 'ruse'), whisper: G('Et dites-leur, de l’autre côté. Un mur n’a pas d’enfants.', 'joie'), none: G('Passez. Sur la pointe des pieds, tout de suite.') },
  },

  // THE FIRST DAY. Targette is the closed door tonight, and wants to be feared.
  // Her mother asks for a little fear, and does not say that she is afraid too.
  {
    hello: (m) => [
      m.alone ? G('On ne frappe plus. On attend. C’est nouveau.', 'doute') : G('Un seul coup. Vous apprenez.', 'joie'),
      T('On entre pas !', 'colère'), G('C’est son premier jour. Faites comme si c’était dur.', 'ruse'),
      { who: 'T', text: 'C’est fermé. T’as peur ?', keep: 'hello', options: [
        { say: 'Très peur. J’en tremble.', gift: 'spare', reply: [T('Maman ! Ça tremble !', 'joie'), G('Merci.', 'peine')] },
        { say: 'J’ai vu des portes plus hautes.', gift: 'plain', reply: [T('Plus haut, c’est pas plus fermé.', 'colère'), G('Elle a trouvé ça toute seule.', 'joie')] },
        { say: 'Ça dépend. Tu gardes quoi ?', gift: 'whisper', reply: [T('Un secret.', 'ruse'), 1.1, T('Maman, je garde quoi ?', 'doute')] },
      ] },
      G('On cache quelque chose quelque part, on m’appelle. Ce soir, elle a voulu venir.', 'peine'),
      G('Trois salles, avec ses jouets. On ne va plus se mentir. Et je compte les éraflures.'), ...again(m),
    ],
    first: ({ failures }) => [
      0.6,
      { who: 'T', text: failures ? 'T’as mis longtemps. C’était trop dur ?' : 'T’es déjà là ? C’était trop facile ?', keep: 'wind', options: [
        { say: 'J’ai failli repartir.', gift: 'candle', reply: [T('Maman. Failli !', 'joie'), G('J’ai entendu. Failli.')] },
        { say: 'Un peu facile, oui.', gift: 'rug', reply: [T('Attends. Je vais mettre un piège.', 'colère')] },
        { say: 'On peut tricher, chez toi ?', gift: 'cough', reply: [T('Non.', 'colère'), 1, T('Un peu.', 'ruse')] },
      ] },
    ],
    second: () => [
      T('Et si quelqu’un fait le tour ?', 'peur'), 0.9, G('On peut toujours faire le tour. Personne n’essaie. C’est tout le métier.'),
      T('Et si j’ai envie de m’ouvrir ?', 'doute'), G('Tu m’appelles.'), T('Et si t’es pas là ?', 'peur'), 1.6, G('On passe à la suivante.', 'peine'),
    ],
    third: () => [G('Elle ne m’a pas appelée. Pas une fois. J’étais prête.', 'peine')],
    heart: G('Mon cœur. La bougie d’abord. L’émotion, après.', 'peine'),
    doze: G('Je ferme les yeux. C’est elle qui garde.', 'épuisé'),
    guide: [T('C’est moi qui garde !', 'joie'), T('Elle gronde, vas-y. Elle s’arrête, touche plus. Je surveille.')],
    slide: () => [G('Fini ? Je dormais à peine.', 'doute'), 0.5, G('Elle veut qu’on passe sans qu’elle entende. C’est son examen.', 'ruse'), G('Le vôtre aussi. Petits pas.', 'peur')],
    spared: T('Celle-là compte pas. Il faut pas faire mal aux gens qui tremblent.', 'calme'),
    candle: ({ sand }) => G(sand ? 'Vous avez dit failli. Je vous ai remis du sable.' : 'Vous avez dit failli. Elle vous a choisi la grande bougie.', 'joie'),
    rug: T('J’ai mis mon piège. Il est doux.', 'ruse'),
    cough: [T('Kof. Kof.', 'ruse'), T('C’est moi qui ai toussé, maman.', 'ruse')],
    curtain: () => [
      { eyes: 1 }, T('C’est fermé.', 'colère'), 1.5, G('Très fermé.', 'peine'), 0.8,
      { who: 'T', text: 'J’étais dure ?', keep: 'word', options: [
        { say: 'La plus dure de la journée.', reply: [T('De la journée, maman !', 'joie'), G('Il est tard. Ça compte.', 'joie')] },
        { say: 'Tu donnes envie de frapper.', reply: [T('C’est mieux que dure ?', 'doute'), 0.7, G('C’est beaucoup mieux.', 'joie')] },
        { say: 'Demande à ta mère.', reply: [T('Maman ?', 'doute'), 1.6, G('J’attendais que tu m’appelles.', 'peine')] },
      ] },
      0.8, T('Demain, je garde toute seule.'), 1.7, G('Toute seule.', 'peine'), 0.8, G('Et moi, je me mets où ?', 'peur'),
      T('Derrière. Y a de la place.'),
    ],
    wick: [0.8, T('Souffle la bougie, toi. Une porte, ça a pas peur du noir.')],
    end: ({ marks }) => [
      1, G('C’est bien, derrière ?', 'doute'), T('On entend tout.', 'joie'), 0.9, G('Alors tu entendras si je ronfle.', 'ruse'), T('Avec autorité.', 'joie'), 0.6,
      T(marks ? `${few(marks)}. Demain, c’est moi qui compte.` : 'Zéro éraflure. J’ai rien à frotter.', 'ruse'),
    ],
    early: [T('Eh ! J’étais pas prête !', 'peur')],
    dark: () => [1, T('T’as peur, maman ?'), 0.9, G('Un peu.', 'peine'), 0.8, T('Va pas trop loin.', 'peur'), G('Je suis scellée, ma chérie.', 'joie')],
    bye: { spare: T('Tu peux arrêter de trembler.'), plain: T('C’est ouvert. Mais c’était fermé.', 'ruse'), whisper: T('Le secret, c’est qu’il y a rien. Dis-le pas.', 'ruse'), none: T('Vas-y. Passe.') },
  },

  // THE WINDOW. Targette wants to look outside. Her mother wants her to stay a
  // wall, and will not say what she had wanted to be herself.
  {
    hello: (m) => [
      G('Ne dites pas le mot.', 'colère'), 0.8, T('Fenêtre.', 'ruse'), 1, G('Depuis lundi.', 'peine'),
      { who: 'G', text: 'Vous qui passez partout. Dites-lui que ce n’est pas un métier.', keep: 'hello', options: [
        { say: 'C’est fragile, une fenêtre.', gift: 'spare', reply: [G('Merci.'), T('Toi aussi, t’es fragile. Et on te laisse sortir.', 'colère')] },
        { say: 'Ça ne regarde qu’elle.', gift: 'plain', reply: [T('Ça regarde ! Voilà ! Moi, je veux regarder !', 'joie'), G('Bravo.', 'colère')] },
        { say: 'Moi, j’aime bien les fenêtres.', gift: 'whisper', reply: [T('Raconte !', 'joie'), G('Ne racontez pas.', 'peur')] },
      ] },
      G('Trois salles. Sans ouverture. Et je compte les éraflures.', 'colère'), ...again(m),
    ],
    first: () => [
      0.6,
      { who: 'T', text: 'C’est comment, dehors ?', keep: 'wind', options: [
        { say: 'Grand. On s’y perd.', gift: 'candle', reply: [G('Voilà. On s’y perd.', 'joie'), T('Et on voit quoi, quand on se perd ?', 'joie')] },
        { say: 'Ça sent le pain, le matin.', gift: 'rug', reply: [T('C’est quoi, le matin ?'), 1.1, G('C’est quand je m’ouvre.', 'peine')] },
        { say: 'Viens voir.', gift: 'cough', reply: [1.2, T('Je tiens au mur.', 'peine'), G('C’est la plus belle chose que tu m’aies dite.', 'joie')] },
      ] },
    ],
    second: () => [
      G('Moi, je voulais être un pont.', 'peine'), T('Hein ?'), G('Rien.', 'peur'), 1.1, T('Un pont, c’est une porte couchée.'),
      G('C’est ce que je m’étais dit.', 'doute'), 1.4, G('J’avais le vertige.', 'peine'),
    ],
    third: () => [G('Un pont, on lui marche dessus et personne ne frappe. J’ai bien fait.'), 1.3, G('J’ai bien fait.', 'peine')],
    heart: G('Mon cœur. Fermé, lui aussi. Avant la fin de la bougie.'),
    doze: G('Je ferme les yeux. Si elle demande, dehors, il pleut.', 'épuisé'),
    guide: [T('Il pleut pas. Les gens marchent lentement.', 'doute'), T('Elle gronde, tu tournes. Elle s’arrête, on fait le mur.', 'ruse')],
    slide: () => [G('Il pleut toujours ?', 'épuisé'), 0.6, G('Je coulisse. Elle trouve que ça manque de vue.', 'peine'), G('Doucement. Au rideau, elle regardera, et moi je ne saurai pas quoi dire.', 'peur')],
    spared: G('Je ne l’ai pas sentie. Vous avez dit fragile, ça oblige.'),
    candle: ({ sand }) => G(sand ? 'On s’y perd, dehors. Je vous ai remis du sable.' : 'On s’y perd, dehors. Alors j’ai pris la grande bougie.'),
    rug: T('J’ai sorti le tapis. Pour qu’il voie.', 'joie'),
    cough: [T('Kof. Kof.'), T('C’est l’air. J’ai pas l’habitude.', 'ruse')],
    curtain: () => [
      { eyes: 1 }, 1.4, T('C’est ça, dehors ?', 'doute'), G('Non. Ça, c’est quelqu’un.'), 1.4, T('C’est bien.', 'joie'), 0.6,
      T('Pousse-toi, maman.'), G('Je suis poussée.', 'peine'),
      { who: 'G', text: 'Une fenêtre. À son âge. Dites quelque chose.', keep: 'word', options: [
        { say: 'Une porte avec un carreau, ça existe.', reply: [1, G('Un petit.', 'doute'), T('Un grand.'), G('Un moyen. Avec un rideau.', 'joie')] },
        { say: 'Et ce pont ?', reply: [1.3, G('Il faisait deux marches de haut. J’ai regardé en bas.', 'peine'), T('Et après ?'), G('Après, j’ai fait porte.', 'peine')] },
        { say: 'Laissez-la ouverte, ce soir.', reply: [G('Ouverte. Et si quelqu’un l’entend ?', 'peur'), T('Tu diras que c’est le vent.', 'ruse')] },
      ] },
      1, T('Un pont, ça voit que des pieds.'),
    ],
    wick: [0.8, T('Souffle la bougie. Dehors, on voit mieux quand c’est noir.', 'joie'), G('En plus, elle a raison.', 'peine')],
    end: ({ marks }) => [
      1, G('Et une porte, ça voit quoi ?', 'doute'), T('Des têtes.', 'joie'), 1.3, G('Des têtes.', 'joie'), 0.5, G('La vôtre n’est pas mal. Je ne m’étais jamais arrêtée dessus.', 'joie'),
      T(marks ? `Maman, t’as ${few(marks).toLowerCase()}. On voit presque au travers.` : 'T’as pas une éraflure. On voit rien au travers.', 'ruse'),
    ],
    early: [T('Attends ! Je regardais !', 'colère')],
    dark: () => [1.3, T('Y a des lumières, là-bas.', 'joie'), G('C’est chez les gens.')],
    bye: { spare: G('Passez doucement. C’est fragile, ici.'), plain: G('Ça ne regarde qu’elle. Elle vous regarde partir.', 'joie'), whisper: T('Reviens par devant. Que je voie ta tête.', 'joie'), none: G('Passez. On vous regarde.') },
  },

  // A DAY LIKE ANY OTHER. Three hundred and thirteen today. This time it is her
  // daughter who hides something, and she who is hurt.
  {
    hello: (m) => [
      G('Un jour comme les autres. Ne dites rien.', 'épuisé'), T('Oui ! Comme les autres ! Il se passe rien !', 'peur'), 1, G('Vous voyez. Même elle.', 'peine'),
      { who: 'G', text: 'Vous me regardez bizarrement.', keep: 'hello', options: [
        { say: 'Moi ? Non. On est quel jour ?', gift: 'spare', reply: [G('Un jour.', 'peine'), T('Psst. Bien joué.', 'ruse')] },
        { say: 'Vous attendez quelqu’un.', gift: 'plain', reply: [G('À trois cent douze ans, on n’attend plus.', 'colère'), 0.8, G('Et des poussières.', 'peine')] },
        { say: 'Il y a quelque chose de changé. La mousse ?', gift: 'whisper', reply: [G('Vous trouvez ?', 'joie'), T('Rien a changé ! Elle vieillit même pas !', 'peur')] },
      ] },
      G('Trois salles. Je compterai les éraflures. Ça me fera quelque chose à compter.', 'épuisé'), ...again(m),
    ],
    first: () => [
      T('Maman ! Regarde ton toit !', 'peur'), G('Qu’est-ce qu’il a, mon toit ?', 'doute'),
      { who: 'T', text: 'Vite. C’est son anniversaire. On lui offre quoi ?', keep: 'wind', options: [
        { say: 'Quelque chose qui dure.', gift: 'candle', reply: [T('Une bougie ! Une grande !', 'joie'), G('Quelle bougie ?', 'doute'), T('Rien, maman.', 'peur')] },
        { say: 'Quelque chose de doux.', gift: 'rug', reply: [T('J’ai un tapis. C’est moi qui ai fait les trous.', 'joie')] },
        { say: 'Dis-lui un mot gentil.', gift: 'cough', reply: [T('Devant tout le monde ?', 'peur'), 0.8, T('Je vais tousser.', 'peur')] },
      ] },
      G('Il n’a rien, mon toit.', 'peine'),
    ],
    second: () => [
      G('Ma belle-sœur, on lui a offert une marquise.', 'peine'), T('C’est quoi ?'), G('Un chapeau en verre.'), 0.9,
      G('Moi, l’an dernier, de l’huile. Pour les charnières.', 'épuisé'), 0.9, T('T’en as pas.'), G('Personne n’est censé le savoir.', 'colère'),
    ],
    third: () => [G('Trois cent treize. Voilà. Il fallait bien que quelqu’un le dise.', 'peine'), T('Quoi ?', 'peur'), G('Rien.', 'peine')],
    heart: G('Mon cœur. Avant la fin de la bougie. Après, la journée sera passée.', 'peine'),
    doze: G('Je vais dormir. Demain, ce sera fini.', 'peine'),
    guide: [T('Enfin !', 'joie'), T('Elle gronde, on prépare. Elle s’arrête, on bouge plus.', 'ruse')],
    slide: () => [G('Pourquoi vous êtes si près ?', 'doute'), 0.5, T('Viens tirer le rideau ! Sur la pointe des pieds. Elle doit rien entendre.', 'joie')],
    spared: T('C’est moi qui ai cassé, maman ! C’est moi !', 'peur'),
    candle: ({ sand }) => T(sand ? 'J’ai trouvé que du sable. Ça dure aussi.' : 'C’est la grande bougie. Elle est pour après. Fais vite.', 'ruse'),
    rug: T('J’ai mis le tapis. Marche pas dans les trous.', 'joie'),
    cough: [T('Kof. Kof.', 'peur'), G('Tu vois. Personne ne s’occupe de personne, ici.', 'peine')],
    curtain: ({ praise }) => [
      { eyes: 1 }, T('Surprise !', 'joie'), 1.4, G('Où ça ?', 'peur'), T('Derrière toi.'), 0.9, G('Je ne me retourne pas, ma chérie. Je coulisse.', 'peine'),
      T('Je sais. C’est une surprise qui s’écoute.', 'joie'), T('J’ai fait la liste de ce que les gens aiment, chez toi.'), 0.5,
      T(praise ? `Un : ${yours(praise)}. C’est tout frais.` : 'Un : elle ferme bien. Celui-là, il est de moi.', 'joie'), 0.8,
      { who: 'T', text: 'T’en rajoutes un ?', keep: 'word', options: [
        { say: 'Elle tient compagnie.', reply: [1.4, G('Relis.', 'peine'), T('Elle tient compagnie.')] },
        { say: 'Elle parle beaucoup.', reply: [G('Ce n’est pas un compliment.', 'colère'), T('Moi, je dors, quand elle parle.'), 1.1, G('C’en est un.', 'joie')] },
        { say: 'Elle ne fait pas ses trois cent treize ans.', reply: [1, G('Qui vous a dit treize ?', 'peur'), T('Toi. Tu comptes en dormant.', 'ruse')] },
      ] },
      0.8, T('Y a un gâteau. Il est en pierre.', 'joie'), 0.8, G('Il me ressemble.', 'joie'),
    ],
    wick: [0.5, T('Et la bougie ! Souffle, maman !', 'joie'), G('Je suis en pierre. Je ne souffle que des volets.', 'peine'), G('Soufflez pour moi. Je m’occupe du vœu.', 'joie')],
    end: ({ marks }) => [
      0.8, T('Dis pas ton vœu !', 'peur'), G('Je n’ai rien dit.'), T('T’as bougé les sourcils.', 'ruse'), 0.8,
      G(marks ? `${few(marks)}. À mon âge, on appelle ça des bougies.` : 'Et pas une éraflure. C’était votre cadeau ?', 'joie'),
      0.6, G('Les trois salles. C’était pour m’occuper.', 'joie'), T('Fallait que quelqu’un te parle. C’est tombé sur {nom}.', 'ruse'),
    ],
    early: [G('Trop tôt. J’étais au milieu du vœu.', 'doute'), T('Garde le milieu, maman.', 'joie')],
    dark: () => [1.2, G('C’est fait. Et on ne demande pas lequel.', 'ruse')],
    bye: { spare: G('Un jour comme les autres. Passez.', 'joie'), plain: G('J’attendais quelqu’un. Ça se voyait tant que ça ?', 'joie'), whisper: G('C’était bien la mousse. Merci.', 'joie'), none: G('Passez. Prenez du gâteau. Attention aux dents.', 'joie') },
  },

  // THE KEY. Her daughter gets attached. Gontrande wants it over quickly, and
  // will not say who once told her « je repasse ».
  {
    hello: (m) => [
      G('Vite. Trois salles, vous passez, on ne se dit rien.', 'peur'), T('C’est {nom} ?', 'joie'), G('Non.', 'peur'), T('C’est ses pieds !', 'joie'), 0.5,
      { who: 'G', text: 'Elle s’attache. Et vous, vous passez.', keep: 'hello', options: [
        { say: 'Je ne promets jamais rien.', gift: 'spare', reply: [G('Bien.'), 1.1, G('C’est triste. Mais bien.', 'peine')] },
        { say: 'C’est vous qui vous attachez.', gift: 'plain', reply: [1.7, G('Première salle.', 'colère')] },
        { say: 'C’est trop tard.', gift: 'whisper', reply: [T('C’est trop tard, maman !', 'joie'), G('J’ai entendu.', 'peine')] },
      ] },
      G('Les éraflures, je les compte. Le reste, non.', 'peine'), ...again(m),
    ],
    first: () => [
      0.6,
      { who: 'T', text: 'T’as une maman, toi ?', keep: 'wind', options: [
        { say: 'J’ai grandi devant une porte.', gift: 'candle', reply: [1.3, T('Elle parlait ?'), 0.8, G('Laisse, Targette.', 'peine')] },
        { say: 'J’ai tout un village. Ça crie beaucoup.', gift: 'rug', reply: [T('Maman aussi.'), G('Je ne crie pas. Je porte.', 'colère')] },
        { say: 'Et toi, t’as un père ?', gift: 'cough', reply: [T('Un portail.'), G('Targette.', 'colère'), T('Il est parti avec un courant d’air.', 'peine')] },
      ] },
    ],
    second: () => [
      T('J’ai trouvé une clé, maman.', 'joie'), 0.8, G('Repose ça.', 'peur'), T('Elle ouvre quoi ?'), G('Rien.', 'ruse'), T('Alors pourquoi tu la gardes ?'), 1.6, G('On essuie ses pieds, pour la suivante.', 'peine'),
    ],
    third: (m) => [G(`Ça fait ${times(m)} que vous venez. Je ne compte pas.`, 'doute'), T('Elle compte.', 'ruse')],
    heart: G('Mon cœur. Dépêchez-vous. Une bougie, ça ne repasse pas.', 'peine'),
    doze: G('Je ne dors pas. Je surveille la clé.', 'épuisé'),
    guide: [T('Elle dort.', 'ruse'), T('Elle gronde, tourne. Elle s’arrête, touche plus. Tu sais.')],
    slide: () => [G('Je sais où elle l’a mise. Je fais semblant.', 'peine'), 0.6, G('Allez au rideau. Doucement. Elle croit que je n’ai rien vu.', 'doute')],
    spared: G('Je n’ai rien vu. Moi non plus, je ne promets rien.', 'ruse'),
    candle: ({ sand }) => G(sand ? 'Devant une porte, vous disiez. Prenez du sable. Prenez votre temps.' : 'Devant une porte, vous disiez. J’ai pris la grande bougie.', 'peine'),
    rug: T('J’ai mis mon tapis. C’est pour quand tu viens.', 'joie'),
    cough: [T('Kof. Kof.'), T('C’est rien, maman. Un courant d’air.', 'ruse')],
    curtain: (m) => [
      { eyes: 1 }, T('Tiens. C’est la clé.', 'joie'), 0.9, G('Elle est vieille. Elle n’ouvre plus rien.', 'peine'), T('Je sais. C’est pour revenir.'),
      { who: 'T', text: 'Tu la mets où ?', keep: 'word', options: [
        { say: 'Dans ma poche. Je la rapporterai.', reply: [1.3, G('On m’a déjà dit ça.', 'peine'), T(`Oui. Mais {nom}, ça revient. Ça fait ${times(m)}.`, 'colère')] },
        { say: 'Garde-la. Moi, je frappe.', reply: [T('Un coup. Pas deux.', 'joie'), 0.8, G('Un coup, j’entends.', 'joie')] },
        { say: 'Je vais la perdre, je me connais.', reply: [T('Alors perds-la ici. Tu reviendras la chercher.', 'ruse'), G('Elle est forte.', 'doute')] },
      ] },
      0.9, T('Elle ouvrait quoi, maman ?'), 1.5, G('Moi. J’avais une vraie serrure, avant.', 'peine'),
    ],
    wick: [0.9, G('Soufflez la bougie, en partant. Comme quelqu’un de la maison.')],
    end: ({ marks }) => [
      1, T('Et la personne a pas frappé ?', 'peine'), G('Elle a dit : je repasse.', 'peine'), 1.7, T('On laisse un peu ouvert, alors.'), 0.7, G('Un peu.', 'peur'), T('De quoi passer un pied.'), 0.9, G('Un pied, ça va.', 'joie'),
      G(marks ? `${few(marks)}. Je ne frotterai pas.` : 'Pas une éraflure. Je n’aurai rien pour me souvenir de vous.', 'peine'),
    ],
    early: [T('On parlait.', 'colère'), G('On parlera dans le noir. C’est plus facile.', 'peine')],
    dark: () => [1, T('Bonne nuit, {nom}.'), 0.6, G('Elle l’a dit avant moi.', 'peine')],
    bye: { spare: G('Ne promettez rien. Repassez.', 'joie'), plain: G('Je ne m’attache pas. Je suis scellée. Filez.', 'ruse'), whisper: T('Un coup ! Pas deux !', 'joie'), none: G('Passez. Et repassez.') },
  },

  // THE END OF THE STORY. Her daughter wants a story from somebody else. She is
  // jealous, says that her own are very good, and that nobody ever hears the end.
  {
    hello: (m) => [
      G('Ne lui racontez rien.', 'colère'), T('C’est {nom} ! Tu racontes quoi ?', 'joie'), G('Rien. On vient pour mes salles.', 'colère'),
      { who: 'G', text: 'Elle dit que mes histoires, elle les connaît.', keep: 'hello', options: [
        { say: 'Elles sont sûrement très bien.', gift: 'spare', reply: [G('Il y a une porte, dedans.', 'joie'), T('Toujours. La même.', 'épuisé')] },
        { say: 'Changez-les un peu.', gift: 'plain', reply: [G('J’en ai une avec un volet.', 'colère'), T('Il claque. C’est la fin.', 'ruse')] },
        { say: 'Targette, tu connais celle du canard ?', gift: 'whisper', reply: [T('Non ! Quel canard ?', 'joie'), G('Voilà. C’est fait. Elle ne dormira plus.', 'colère')] },
      ] },
      G('Trois salles. Et je compte les éraflures. Ça, au moins, ça ne se raconte pas.'), ...again(m),
    ],
    first: () => [
      0.6,
      { who: 'T', text: 'Tu m’en racontes une après ? Une à toi ?', keep: 'wind', options: [
        { say: 'S’il nous reste du temps.', gift: 'candle', reply: [T('Il en restera.', 'ruse'), 0.8, G('Repose cette bougie, Targette.', 'colère')] },
        { say: 'Seulement si tu t’assois.', gift: 'rug', reply: [T('J’ai un tapis. Assieds-toi, toi. Moi, je peux pas.', 'joie')] },
        { say: 'Ta mère raconte mieux que moi.', gift: 'cough', reply: [1.1, G('Vous dites ça.', 'joie'), T('Tu mens bien.', 'ruse')] },
      ] },
    ],
    second: () => [
      G('Il était une fois une porte.', 'ruse'), T('Fermée.'), G('Comment tu le sais ?', 'doute'), T('Elle s’ouvre ?'), 1.3, G('À la fin.'), T('Je l’ai jamais entendue, la fin.', 'peine'), 1.1, G('C’est que tu dors.', 'doute'),
    ],
    third: () => [G('J’en ai préparé une neuve. Il y a un pont, dedans.', 'ruse'), T('T’as le vertige.'), G('C’est pour ça qu’elle est courte.', 'peine')],
    heart: G('Mon cœur. Vous connaissez le chemin. La bougie aussi.'),
    doze: G('Je répète mon histoire. Dans ma tête. Les yeux fermés.', 'épuisé'),
    guide: [T('Elle répète. La montagne qui cherche ses clés.', 'ruse'), T('Elle gronde, tourne. Elle s’arrête, touche plus.')],
    slide: () => [G('Alors. Vous lui racontez laquelle ?', 'doute'), 0.6, G('Sur la pointe des pieds. Elle croit que je ne suis pas jalouse.', 'peine')],
    spared: G('Je n’ai rien vu. Je cherchais un adjectif.', 'ruse'),
    candle: ({ sand }) => G(sand ? 'Elle a remis du sable. Elle veut son histoire.' : 'Elle a sorti la grande bougie. Elle veut son histoire.', 'colère'),
    rug: T('J’ai mis le tapis. C’est pour s’asseoir, quand on raconte.', 'joie'),
    cough: [T('Kof. Kof.', 'ruse'), T('C’était dans l’histoire, maman.', 'ruse')],
    curtain: () => [
      { eyes: 1 }, T('Vas-y. J’écoute.', 'joie'), 0.8,
      { who: 'T', text: 'C’est l’histoire de qui ?', keep: 'word', options: [
        { say: 'D’une clé qui cherche sa serrure.', reply: [T('Elle essaie toutes les portes ?', 'joie'), 1, G('Toutes. Elles sont très polies.', 'ruse'), T('Maman ! C’est pas ton histoire !', 'colère')] },
        { say: 'D’une porte qui n’avait peur de rien.', reply: [T('C’est qui ?'), 1.3, G('Je ne vois pas.', 'peur'), T('Elle avait peur de deux marches, maman. Je la connais.', 'ruse')] },
        { say: 'De quelqu’un que tout le monde avait oublié.', reply: [T('Même sa porte ?', 'peine'), 1.4, G('Une porte, ça n’oublie personne. On nous a trop frappé dessus.', 'peine'), T('Alors y avait qu’à frapper.')] },
      ] },
      1.1, T('Et après ?'), 1.3, G('Après, on a frappé.', 'doute'), T('Un coup ?'), G('Un coup.', 'joie'), 0.8, T('C’est mieux à deux.', 'joie'),
    ],
    wick: [0.8, G('La bougie, s’il vous plaît. La suite se raconte dans le noir.', 'ruse')],
    end: ({ marks }) => [
      0.9, T('C’était qui ?'), G('Quelqu’un avec de la boue aux pieds et une bonne tête.', 'joie'), T('C’est {nom} !', 'joie'), G('Ne gâche pas.', 'colère'),
      T(marks ? `Et ça a fait ${few(marks).toLowerCase()}.` : 'Et ça a pas fait une éraflure.', 'ruse'), 0.9, T('Et la fin, maman ?', 'épuisé'), 1.2, { eyes: 0 }, 0.8, T('Rrrron.'),
    ],
    early: [G('Pas déjà. J’avais un effet, avec la bougie.', 'colère')],
    dark: () => [1.4, G('La fin, c’est qu’elle s’ouvre.', 'joie'), 0.9, G('Elle dort toujours, à ce moment-là.', 'joie')],
    bye: { spare: G('Très bien, mes histoires. Vous l’aviez dit avant de les entendre.', 'joie'), plain: G('Je l’ai un peu changée. Vous avez remarqué ?', 'joie'), whisper: G('Et le canard, finalement ? Non. La prochaine fois.', 'doute'), none: G('Passez. Ne lui dites pas la fin.', 'joie') },
  },

  // DEAR AUNT. Her daughter has written to the famous sister-in-law. She would
  // give anything to avoid saying why nobody will come.
  {
    hello: (m) => [
      G('Si on vous demande, elle est malade.', 'peur'), T('Qui est malade ?', 'doute'), G('Ta tante. Un peu.', 'peur'), T('Mais je lui ai écrit ! Elle vient ce soir !', 'joie'),
      { who: 'G', text: 'Ma belle-sœur. Les deux battants. Vous la connaissez, vous.', keep: 'hello', options: [
        { say: 'Elle grinçait beaucoup, la dernière fois.', gift: 'spare', reply: [G('Merci.', 'joie'), T('T’as vu tata ? Elle est comment ?', 'joie'), 1.1, G('Enrhumée.', 'peur')] },
        { say: 'Je ne l’ai jamais vue.', gift: 'plain', reply: [G('Elle sort peu.', 'peur'), T('T’as dit qu’elle sortait tout le temps.', 'doute')] },
        { say: 'Je peux aller la chercher.', gift: 'whisper', reply: [T('Elle habite où, maman ?', 'joie'), 1.3, G('Loin. Après le loin.', 'peur')] },
      ] },
      G('Trois salles. Vite. Qu’on soit couchées avant. Les éraflures, on verra.', 'peur'), ...again(m),
    ],
    first: () => [
      0.6,
      { who: 'T', text: 'Tu crois que je lui plairai, à tata ?', keep: 'wind', options: [
        { say: 'Laisse-lui le temps d’arriver.', gift: 'candle', reply: [T('Je laisse la lumière, alors.', 'joie'), G('Elle a une très mauvaise vue.', 'peur')] },
        { say: 'Mets-lui un tapis. Ça détend.', gift: 'rug', reply: [T('J’ai que le mien.', 'doute'), 0.7, T('Je lui prête.', 'joie')] },
        { say: 'Et si elle ne vient pas ?', gift: 'cough', reply: [1.3, T('Je tousserai. Quand je tousse, on vient.', 'peine')] },
      ] },
    ],
    second: () => [
      T('Elle a les yeux de quelle couleur ?'), G('Bronze.', 'peur'), T('Hier, t’as dit qu’elle en avait pas.', 'doute'), 1.2, G('Ça dépend des jours.', 'peur'), T('Et des volets ?'), G('Quatre. Cinq. Va te coucher.', 'peur'),
    ],
    third: () => [G('Il faudra que je lui parle. À la petite. Un autre siècle.', 'peine')],
    heart: G('Mon cœur. Ne regardez pas trop dedans. C’est mal rangé.', 'peur'),
    doze: G('Je ferme les yeux. Si elle arrive, réveillez-moi. Elle n’arrivera pas.', 'épuisé'),
    guide: [T('Écoute. Même en dormant, elle parle de tata.', 'doute'), T('Elle gronde, tourne. Elle s’arrête, touche plus.')],
    slide: () => [G('Elle est là ?', 'peur'), 0.7, G('Non. Évidemment. Je coulisse.', 'peine'), G('Sur la pointe des pieds. Elle attend quelqu’un, et ce n’est pas vous.', 'peine')],
    spared: G('Celle-là, on dira que c’est ma belle-sœur.', 'ruse'),
    candle: ({ sand }) => T(sand ? 'Tata est en retard. J’ai remis du sable.' : 'Tata est en retard. J’ai pris la grande bougie.', 'doute'),
    rug: T('J’ai mis le tapis de tata. Tu peux l’essayer.', 'joie'),
    cough: [T('Kof. Kof.'), G('Elle tousse comme sa tante.', 'épuisé')],
    curtain: () => [
      { eyes: 1 }, T('C’est pas tata.', 'peine'), 1.1, G('Elle a eu un empêchement. Un gond.', 'peur'), T('Ma lettre est revenue. Y a écrit dessus : pas de porte à cette adresse.', 'peine'), 1.4,
      G('C’est un nouveau facteur.', 'peur'), T('Maman.'), 1.6,
      G('Avant toi, il y avait la montagne et moi. La montagne ne répond pas. J’ai fini par avoir une belle-sœur.', 'peine'), 0.8,
      T('Elle t’énervait tout le temps.', 'doute'), G('Ça faisait du bruit.', 'peine'), 1,
      { who: 'T', text: 'T’en as une, toi, de tata ?', keep: 'word', options: [
        { say: 'Un ami. On m’a juré qu’il n’existait pas.', reply: [1.3, T('Il grinçait ?', 'doute'), 0.9, G('Tout le monde grince, Targette. C’est comme ça qu’on reconnaît les vrais.', 'peine')] },
        { say: 'La tienne me plaît. On la garde ?', reply: [T('On la garde. Mais elle arrête d’être mieux que toi.', 'colère'), 1.2, G('Elle va être vexée.', 'joie')] },
        { say: 'Elle m’a écrit, à moi. Elle va bien.', reply: [1.2, T('Tu mens bien.', 'ruse'), G('Elle a une très belle écriture.', 'joie')] },
      ] },
      0.8, T('J’ai fait une autre lettre.', 'ruse'),
    ],
    wick: [0.6, T('Souffle la bougie. Je sais écrire dans le noir.', 'joie'), G('Ça explique l’orthographe.', 'ruse')],
    end: ({ marks }) => [
      1, T('Chère tata. Ce soir, on a eu {nom}.'), 0.5, T(marks ? `Maman a ${few(marks).toLowerCase()}.` : 'Maman a pas une éraflure.'), G('Ne lui dis pas ça. Elle va se vanter.', 'colère'), 0.7,
      T('Elle demande si ça va, toi.', 'doute'), 1.5, G('Dis-lui que j’ai du monde.', 'joie'),
    ],
    early: [T('J’avais pas mis le point !', 'colère')],
    dark: () => [1, T('Elle répondra pas, hein.'), 0.8, G('Elle est très prise.', 'ruse')],
    bye: { spare: G('Si elle grince encore, dites-lui bonsoir de ma part.', 'joie'), plain: G('Vous ne l’aviez jamais vue. Vous auriez pu le dire moins fort.', 'ruse'), whisper: T('Si tu passes après le loin, va voir quand même.', 'ruse'), none: G('Passez. Et grincez un peu. Ça fait vrai.', 'joie') },
  },

  // A PLACE OF HER OWN. Targette leaves tomorrow. Her mother forbids it out loud,
  // and will not say who wrote the letter that got her the place.
  {
    hello: ({ alone }) => [
      ...(alone ? [G('Voilà. On ne frappe plus. On a compris qu’il fallait me ménager.', 'peine')] : [G('Ce soir, vous ne passez pas.', 'colère'), 0.8, T('Maman. C’est {nom}.', 'doute'), G('Justement.', 'peine')]),
      { who: 'G', text: 'Elle part demain. On lui a trouvé une place.', keep: 'hello', options: [
        { say: 'Je peux repasser demain.', gift: 'spare', reply: [1, G('Demain, il n’y aura plus personne derrière moi.', 'peine')] },
        { say: 'Elle a quarante ans.', gift: 'plain', reply: [G('C’est un bébé.', 'colère'), T('Quarante et demi.', 'colère')] },
        { say: 'Une place où, Targette ?', gift: 'whisper', reply: [T('Porte de chambre ! Avec des petits lits !', 'joie'), G('Au rez-de-chaussée. C’est déjà ça.', 'peine')] },
      ] },
      G('Trois salles. Les éraflures, je les compte. Celles-là, je les garderai.', 'peine'),
    ],
    first: () => [
      0.6,
      { who: 'T', text: 'C’est dur, de partir ?', keep: 'wind', options: [
        { say: 'Au début. Après, on marche.', gift: 'candle', reply: [T('J’ai pas de pieds.', 'doute'), G('Voilà. On en reparlera.', 'ruse')] },
        { say: 'Emporte un bout de la maison.', gift: 'rug', reply: [T('Mon tapis !', 'joie'), 1, G('Ça va faire un rond plus clair, par terre.', 'peine')] },
        { say: 'Demande à ta mère.', gift: 'cough', reply: [1.3, G('Je n’ai jamais bougé. Je ne suis pas un exemple.', 'peine'), T('Un peu quand même.', 'joie')] },
      ] },
    ],
    second: () => [
      T('Et si un petit fait un cauchemar ?', 'peur'), 0.8, G('Tu grinces. Doucement. Qu’il sache que tu es là.'), T('T’as toujours dit de pas grincer.', 'doute'), 1.5, G('J’ai dit beaucoup de choses.', 'peine'),
    ],
    third: () => [G('Il paraît qu’on l’a recommandée. Une lettre. Très bien tournée.', 'ruse'), T('C’est tata !', 'joie'), G('De quoi elle se mêle.', 'peine')],
    heart: G('Mon cœur. Ne vous pressez pas. Enfin, si. La bougie.', 'peine'),
    doze: G('Je ferme les yeux. Demain, ce sera très calme.', 'peine'),
    guide: [T('Demain, elle va gronder pour personne.', 'peine'), T('Elle gronde, tourne. Elle s’arrête, touche plus. C’est la dernière fois que je le dis.')],
    slide: () => [G('Non. Je ne coulisse pas.', 'colère'), 1.8, G('Bon.', 'peine'), G('Sur la pointe des pieds. Elle fait son sac.', 'peine')],
    spared: G('Celle-là, je ne la compte pas. Je la garde quand même.', 'peine'),
    candle: ({ sand }) => G(sand ? 'Après, on marche, vous disiez. J’ai remis du sable. Pour l’avant.' : 'Après, on marche, vous disiez. J’ai pris la grande bougie. Pour l’avant.', 'peine'),
    rug: T('C’est la dernière fois que je le mets ici.', 'doute'),
    cough: [T('Kof. Kof.'), G('Tu te couvriras, là-bas. Le soir.', 'peine')],
    curtain: (m) => [
      { eyes: 1 }, T('Maman. Y avait un brouillon, sous le tapis.', 'doute'), 1, G('Quel brouillon ?', 'peur'), T('La lettre de tata. C’est ton écriture.'), 1.5, G('Elle me l’a dictée.', 'peur'),
      T('T’as écrit que j’étais la porte la plus douce du pays.', 'peine'), 0.9, G('C’est elle qui le pense.', 'peine'), 1.2,
      T('Alors tu veux que je parte ?', 'peine'), 1.4, G('Non.', 'peine'), 1, G('C’est pour ça que c’est ta tante qui a écrit.', 'peine'), 0.8,
      { who: 'T', text: 'Et toi, tu passeras me voir ?', keep: 'word', options: [
        { say: 'Je frapperai un coup. Pas deux.', reply: [1, T('Un coup, j’entends.', 'joie')] },
        { say: 'Et ta mère, qui s’en occupe ?', reply: [T('Toi.', 'ruse'), 0.8, G('Je suis devant vous. Je vous entends.', 'colère')] },
        { say: 'Je ne promets rien.', reply: [T('Tu dis ça. Et tu reviens.', 'joie'), G(`${times(m).replace(/^./, (c) => c.toUpperCase())}. Je ne compte pas.`, 'joie')] },
      ] },
    ],
    wick: [0.8, G('La bougie. C’est vous qui soufflez. C’est devenu comme ça.', 'joie')],
    end: ({ marks }) => [
      1, T('Je te laisse le canard.', 'joie'), 1, G('C’est un instrument de mesure.', 'peine'), 0.8, T('C’est ton canard, maman.'), 1.4,
      G(marks ? `${few(marks)}. Celles-là, je ne les frotterai pas.` : 'Pas une éraflure. Il a fallu que ce soit ce soir.', 'peine'),
    ],
    early: [T('Attends. J’avais un truc à te laisser.', 'peine')],
    dark: () => [1.2, T('Maman ? On entend rien.', 'peur'), 1.4, G('Attends.', 'joie'), 1, G('Rrrron.', 'joie'), 1.1, T('Voilà. Là, je peux dormir.', 'joie')],
    bye: { spare: G('Repassez demain. Il y aura du silence. Venez faire du bruit.', 'joie'), plain: G('Quarante ans. J’ai vérifié. C’est vrai.', 'peine'), whisper: T('Là-bas, frappe doucement. Y en a qui dorment.', 'joie'), none: G('Passez. Et grincez un peu, en partant.', 'joie') },
  },
]
// Whoever comes back after the last evening meets them on an ordinary one.
export const tale = (visits) => tales[visits < tales.length ? visits : 3 + (visits % 4)]
