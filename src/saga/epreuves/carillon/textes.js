import { figurant } from '../ruse/figurants.js'

// Every word of the carillon, except those of whoever pulls the ropes: see voix/.
// {p} is that person, {b} and {a} a bell, {g} a delay, {t} a time.
//
// Mamie Coque wants everybody to believe she will boil her egg on the first good
// chord. She hides that it has been knocking since Tuesday, and that she would
// rather have a hundred bad chords. So she mourns your successes, and enjoys
// your mistakes. She calls in a goat and hangs a mattress to win some time.
// Her neighbour wants supper. He hides that he has parked next to her for eleven
// years on purpose. Whoever pulls the ropes wants something else again.
//
// Nothing here says whether the hero is a man or a woman, nor names the place:
// the carillon travels. Scenes are lists of [who, text, mood, gesture].
export const names = { boulotte: 'Boulotte', notaire: 'le Notaire', commere: 'la Commère', puce: 'la Puce' }
export const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1)
// Small and round under a knitted cap, in the colours of her caravan.
export const mamie = figurant('carillon.mamie', 'Mamie Coque', {
  sex: 'f', age: 76, bulk: 'rond', trade: 'herboriste', tones: { main: 0x6b4f86, band: 0x3a2a4c, under: 0xfaeed6, sash: 0xe0a23c, legs: 0x4a3a52 },
  hat: 'calot', hair: { cut: 'bas', color: 'blanc' }, extras: ['tablier'], tall: 0.93, glasses: true, freckles: false,
})
// Long and thin, a napkin always within reach. His name comes with the second visit.
export const neighbour = (been) => figurant('carillon.voisin', been > 1 ? 'Modeste' : 'Monsieur d’à côté', {
  sex: 'h', age: 71, bulk: 'mince', trade: 'charpentier', tones: 'pétrole', hair: { cut: 'couronne', color: 'gris', beard: 'moustache' }, tall: 1.05, glasses: false,
})
export const sleepers = ['Roulotte du fond', 'Quelqu’un dans un hamac'].map((name, seed) => ({ kind: 1, seed, name }))
export const goatName = 'Ficelle'

const comma = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',')
export const beats = (x) => comma(x) + ' temps'
export const seconds = (x) => comma(Math.abs(x)) + ' s'
const figures = ['aucune', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize']
export const count = (n) => figures[n] ?? String(n)

export const phases = {
  oreille: ['L’oreille', 'Découvre combien de temps chaque cloche met à arriver.'],
  ordre: ['L’ordre d’arrivée', 'Fais arriver les sons à la pierre dans l’ordre de la partition.'],
  deux: ['À deux', 'Fais sonner deux cloches par quelqu’un qui a ses humeurs.'],
  accord: ['L’accord', 'Tout doit tomber sur la pierre au même instant.'],
}
// Sixty characters at most, and something to do.
export const rules = {
  lent: 'Frappe, puis bats le son à la course',
  tape: 'Tape la pierre quand le rond la touche',
  un: 'Fais arriver deux sons ensemble',
  yeux: 'Compte une goutte par temps, puis tape',
  cordes: 'Tire quand la note passe sous son drapeau',
  arrivee: 'Fais arriver les notes dans l’ordre écrit',
  effacee: 'Joue de mémoire : les drapeaux ont disparu',
  echange: 'Suis les cordes des yeux, pas les étiquettes',
  fendue: 'Remplace la cloche fendue par deux autres',
  ailleurs: 'Essaie chaque cloche : les délais ont changé',
  appel: 'Crie en avance : {p} met du temps à tirer',
  voix: 'Crie encore plus tôt : ta voix voyage aussi',
  suivre: 'Regarde {p}, et arrive en même temps',
  ensemble: 'Fais tout tomber au même instant',
  chevre: 'Installe la chèvre sur le chemin du son',
  mur: 'Tire : le mur renvoie le son, plus tard',
  toi: 'Tape la pierre au moment où tout arrive',
  bonnet: 'Soulève le bonnet, doucement',
}
export const twists = {
  sable: ['Pars bien plus tôt : le sable freine les sons', 'Tout ce sable dans l’air ! Le son a les pieds lourds. Compte large, mon petit chou.'],
  vent: ['Regarde dériver les ronds : le vent les pousse', 'Le vent emporte les ronds. Une cloche te gâte, l’autre te fait attendre, et ma craie ne vaut plus rien.'],
  brume: ['Compte dans ta tête : la brume avale les ronds', 'La brume mange tout au bout de trois pas. Le rond avance encore, mais il ne te dit plus où il est.'],
  tour: ['Méfie-toi de la plus proche : elle sonne d’en haut', 'J’ai monté les cloches sur des tours, à cause de la chèvre. Le son doit descendre avant d’arriver.'],
  pluie: ['Garde la corde en main jusqu’au bout, elle glisse', 'La corde est trempée. Tire sans lâcher, sinon elle te file entre les doigts. La cloche part à la fin.'],
  crue: ['Vise une pierre qui s’éloigne : elle flotte', 'L’eau a monté, alors la pierre est sur un radeau. Elle s’en va doucement. Ne la vexe pas.'],
  feuilles: ['Ne réponds pas aux ronds pointillés', 'Les feuilles font de faux ronds, tout pointillés. Si tu leur réponds, elles s’installent.'],
  eboulement: ['Surveille la butte : un rocher s’impatiente', 'Tu entends ce craquement ? C’est le rocher. Il dit qu’il va tomber depuis trente ans.'],
}
export const turned = 'Recompte tout : le vent a tourné'

export const prompts = {
  taper: { move: 'Cours', act: 'Tape la pierre à l’arrivée' },
  yeux: { move: '', act: 'Tape quand le son arrive' },
  cordes: { move: 'Choisis la corde', act: 'Tire' },
  mouille: { move: 'Choisis la corde', act: 'Garde appuyé pour tirer' },
  appel: { move: 'Choisis la cloche', act: 'Tire, ou appelle' },
  chevre: { move: 'Elle marche à ta droite', act: 'Dis-lui de rester là' },
  final: { move: 'Choisis', act: 'Tire, appelle ou tape' },
  bonnet: { move: '', act: 'Soulève le bonnet' },
}
export const titles = {
  essai: 'Trois notes pour essayer', lente: 'Mesure 1 · avec les drapeaux', air: 'Mesure 2 · de mémoire', noeud: 'Mesure 3 · cordes mélangées', fendue: 'Mesure 3 · une cloche en moins',
  libre: 'Essaie chaque cloche une fois', ailleurs: 'Mesure 4 · la pierre a bougé', deux: 'À deux · mesure 1', voix: 'À deux · mesure 2', suivre: 'Suis {p}',
  accord: 'L’accord · trois sons', mur: 'L’accord · avec le mur', final: 'Le grand accord', encore: 'On la refait, avec les drapeaux',
}
// Over somebody’s head.
export const cries = { loin: 'Plus près !', tropLoin: 'Elle n’entend pas !', glisse: 'Glissé !', muette: 'Muette !', toc: 'Toc, toc.', tic: 'toc', hic: 'Hic !', ding: 'Hic. Ding.', siffle: 'Fuiit !', tire: 'Je tire !', cloche: '{B} !', compte: ['Trois', 'Deux', 'Un'] }
export const verdicts = { rien: 'Personne ?', pile: 'Pile !', bien: 'Bien. ', tot: 'Trop tôt de ', tard: 'Trop tard de ' }

// ---------------------------------------------------------------- scenes, heard once

// First carillon, then the next ones: she always swears that this egg is for eating.
export const intro = [
  {
    avant: [['mamie', 'Doucement ! Ici, le son va à pied.', 'calme', 'montre']],
    route: [['mamie', 'Il s’essuie les pieds.', 'ruse']],
    table: [['mamie', 'Un bel accord, et je plonge l’œuf. J’attends le bon depuis mardi.', 'calme', 'montre'], ['mate', '{cuilleres}', 'doute'], ['mamie', 'J’ai deux mains.', 'ruse']],
  },
  {
    avant: [['mamie', 'Toi ! Célestin a des plumes, maintenant. Il chante faux.', 'joie', 'salut']],
    route: [['mamie', 'Il s’essuie les pieds. Il est très bien élevé, dans cette région.', 'ruse']],
    table: [['voisin', 'J’ai mis la table, madame Coque !', 'joie'], ['mamie', 'Personne ne vous a rien demandé. Celui-là, c’est un œuf pour manger.', 'peur']],
  },
  {
    avant: [['mamie', 'Encore toi. J’ai changé d’œuf, de route et de bonnet.', 'joie', 'salut']],
    route: [['mamie', 'Il s’essuie les pieds. Laisse-lui le temps.', 'ruse']],
    table: [['voisin', 'Comme d’habitude, madame Coque ?', 'ruse'], ['mamie', 'Comme d’habitude, Modeste. Sauf que celui-là, je le mange.', 'peur']],
  },
]
export const scenes = {
  // Phase one, on foot.
  pari: [['mamie', 'Frappe {b}, puis cours à la pierre. Moi, je parie sur le son.', 'ruse', 'montre']],
  pari2: [['mamie', 'Frappe {b}, puis cours à la pierre. J’ai encore parié sur le son. Je n’apprends pas.', 'ruse', 'montre']],
  fond: [['mamie', 'L’autre, tout au fond. Et tape la pierre à l’instant où il la touche.', 'calme', 'montre']],
  sieste: [['voisin', 'Madame Coque ! Il est l’heure de rien du tout !', 'colère'], ['mamie', 'C’est monsieur d’à côté. Il dort pour le plaisir.', 'ruse']],
  sieste2: [['voisin', 'Plus fort, madame Coque ! Je me suis rendormi !', 'ruse']],
  deux: [['mamie', '{A} traîne, {b} se dépêche. Débrouille-toi pour que je n’entende qu’un seul dong.']],
  rond: [['voisin', 'Un seul dong ! Bravo ! On cuit, et bonne nuit !', 'joie'], ['mamie', 'Trop rond.', 'peur']],
  rond2: [['voisin', 'Un seul dong ! On cuit !', 'joie'], ['mamie', 'Vous dites ça à chaque dong.', 'peur']],
  coton: [['mamie', '{p} tire. J’ai mis du coton dans les cloches. Une goutte par temps. Ferme les yeux.']],
  coton2: [['mamie', '{p} tire. Le coton, tu connais. Une goutte par temps. Ferme les yeux.']],
  inconnue: [['mamie', 'Celle-là, tu ne l’as jamais mesurée. La craie, si : une marque par temps, de la cloche à la pierre.', 'ruse']],
  souffle: [['mamie', 'Celle-là, tu ne l’as jamais mesurée. Elle met {t}, aujourd’hui. Je souffle, c’est gratuit.', 'ruse']],
  pierre: [['mamie', 'C’était la pierre.', 'peur'], ['hero', 'Je n’ai rien dit.']],
  pierre2: [['mamie', 'C’était la pierre.', 'peur'], ['hero', 'Comme la dernière fois.'], ['mamie', 'C’est une autre pierre.', 'peur']],
  cordes: [['mamie', 'Assez couru. {p} a tendu quatre cordes jusqu’ici. Une par cloche. Les bras, c’est les tiens.', 'calme', 'montre']],

  // Phase two. How you got here, then a tune.
  propre: [['mamie', 'Pas une pantoufle. C’est très contrariant.', 'doute']],
  peu: [['mamie', 'Si peu de pantoufles. Tu te retiens, ou tu es comme ça ?', 'doute']],
  jonche: [['mamie', '{N} pantoufles. J’en cherche une à ma pointure, continue.', 'joie']],
  racine: [['mamie', 'Tu as pris racine en route. J’ai compté. Prends ton temps, surtout.', 'joie']],
  repas: [['mamie', 'Un air, maintenant. La plus lente part la première. Sinon, elle arrive au dessert.']],
  repas2: [['mamie', 'Un air, maintenant. La plus lente part la première. Elle n’a pas rajeuni.']],
  cheveu: [['voisin', 'Celui-là était très bien !', 'joie'], ['mamie', 'Il y avait un cheveu dans la troisième note.', 'peur']],
  cheveu2: [['voisin', 'Rien à redire, cette fois !', 'joie'], ['mamie', 'Un cheveu. Le même.', 'peur']],
  // Your answer about the knocks comes back as help, of three kinds.
  lavee: {
    tu: [['mamie', 'J’ai lavé la partition. Sauf un drapeau : {b}. C’est l’âge.', 'ruse']],
    dit: [['mamie', 'J’ai lavé la partition.'], ['voisin', 'On a frappé, paraît-il. Je suis venu avec ma casserole.', 'doute'], ['mamie', 'Personne ne vous a sonné.', 'colère'], ['voisin', 'Je bats le temps. Un coup par temps, ça ne réveille que les gens qui dorment.', 'ruse']],
    ri: [['mamie', 'J’ai lavé la partition. Et si l’œuf tape deux coups, ce n’est pas pour te dire de tirer.', 'ruse']],
  },
  planches: [['voisin', 'Elles sont prêtes, mes mouillettes. Depuis mardi.', 'calme', 'montre'], ['mamie', 'On dirait des planches.'], ['voisin', 'J’en ai réparé une chaise.', 'peine'], ['mamie', 'Onze ans qu’il se gare à côté de moi. Allez ailleurs !', 'colère', 'non'], ['voisin', 'C’est étroit, ailleurs.', 'doute']],
  planches2: [['voisin', 'J’ai coupé des mouillettes fraîches. Pour deux.', 'calme', 'montre'], ['mamie', 'Il n’y a qu’un œuf.', 'peur'], ['voisin', 'C’est ce que vous dites chaque fois.', 'ruse']],
  crochets: [['mamie', '{p} a rangé mes cordes, et les étiquettes n’ont pas suivi.', 'joie']],
  rocher: [['mamie', 'Le rocher ! Trente ans qu’il prévenait ! {B} ne sonne plus. Prends les deux autres, ensemble.', 'peur']],
  ombre: [['mamie', 'On nous regarde, ici. Je déménage.', 'ruse', 'montre']],
  ombre2: [['mamie', 'On nous regarde encore. Je déménage.', 'ruse', 'montre']],
  marmite: [['voisin', 'Madame Coque, la marmite est de ce côté !', 'doute'], ['mamie', 'Justement.', 'ruse']],
  marmite2: [['voisin', 'Je reste près de la marmite. Au cas où vous reviendriez.', 'ruse'], ['mamie', 'Je reviens toujours. C’est ma marmite.', 'doute']],
  marmiteVent: [['voisin', 'Madame Coque, la marmite est de ce côté !', 'doute'], ['mamie', 'Le vent a tourné, je tourne aussi.', 'ruse']],
  marmiteVent2: [['voisin', 'La marmite, elle, ne bouge pas.', 'ruse'], ['mamie', 'Le vent a tourné, je tourne aussi.', 'ruse']],
  heure: [['voisin', 'Là, c’était parfait. J’ai mis ma serviette.', 'joie'], ['mamie', 'Vous avez vu l’heure ?', 'peur'], ['voisin', 'Quelle heure ?', 'doute'], ['mamie', 'Voilà.', 'ruse']],
  heure2: [['voisin', 'Parfait. Et vous allez encore me demander l’heure.', 'ruse'], ['mamie', 'Il est trop tard pour ça.', 'ruse']],

  // Phase three.
  oreilles: [['mamie', 'Un mot gentil, ça tire plus tôt. Un mot dur, ça traîne. Tu verras à l’aiguille.', 'ruse']],
  oreilles2: [['mamie', 'L’aiguille, tu la connais. Un mot gentil, elle court. Un mot dur, elle traîne.', 'ruse']],
  merci: [['voisin', 'J’ai épluché des oignons. Pour les larmes, je veux dire.', 'peine']],
  merci2: [['voisin', 'Il me reste des oignons. J’en épluche un ?', 'peine']],

  // Phase four, by what your medal would be so far.
  espoir: {
    3: [['mamie', 'À ce train-là, on va y arriver.', 'peur'], ['voisin', 'C’est le but !', 'joie'], ['mamie', 'Oui. Oui, oui.', 'peur']],
    2: [['mamie', 'C’est presque bien. Si on en restait là ?', 'joie'], ['voisin', 'Ah non !', 'colère']],
    1: [['mamie', 'Courage. On a encore une chance de tout rater.', 'joie'], ['voisin', 'Je mange tard, moi. Je peux attendre.', 'ruse']],
  },
  espoir2: {
    3: [['voisin', 'À ce train-là, on va encore manger du riz.', 'joie'], ['mamie', 'De l’œuf.', 'peur'], ['voisin', 'J’aime beaucoup le riz.', 'ruse']],
    2: [['mamie', 'C’est presque bien. Si on en restait là ?', 'joie'], ['voisin', 'Vous me l’avez déjà faite.', 'ruse']],
    1: [['mamie', 'Courage. On a encore une chance de tout rater.', 'joie'], ['voisin', 'J’ai apporté un coussin. J’ai appris.', 'ruse']],
  },
  recette: [['mamie', 'La lente d’abord, la vive en dernier. C’est une recette, mais à l’envers.']],
  recette2: [['mamie', 'Même recette, toujours à l’envers. La lente d’abord, la vive en dernier.']],
  bout: [['voisin', 'Elle bout, madame Coque ! Elle bout !', 'joie'], ['mamie', 'Ficelle ! Oh non. Pas la corde. Quel malheur.', 'joie']],
  bout2: [['voisin', 'Elle bout ! Et aujourd’hui, la chèvre est attachée !', 'joie'], ['mamie', 'Ficelle ! Quelle surprise. Elle a mangé le nœud.', 'joie']],
  soupir: [['voisin', 'Vous l’avez sifflée !', 'colère', 'montre'], ['mamie', 'J’ai soupiré.', 'ruse']],
  soupir2: [['voisin', 'Vous avez soupiré, je suppose.', 'ruse'], ['mamie', 'Très fort.', 'ruse']],
  grelot: [['mamie', 'Elle a avalé le grelot avec. Un son la traverse, elle sonne. Pose-la entre {b} et la pierre.', 'ruse', 'montre']],
  grelot2: [['mamie', 'Et encore un grelot de moins. Pose-la entre {b} et la pierre, que le son la traverse.', 'ruse', 'montre']],
  matelas: [['mamie', 'Il est temps d’aérer mon matelas. Devant {b}, oui.', 'ruse']],
  matelas2: [['mamie', 'Mon matelas a encore besoin d’air. Devant {b}, tiens.', 'ruse']],
  mur: [['voisin', 'Alors moi, j’ai un mur ! Les enfants l’ont peint. Il répond à tout le monde, un peu en retard.', 'ruse', 'montre']],
  mur2: [['voisin', 'J’ai gardé mon mur ! Il prend la moitié du lit. Et il répond toujours en retard.', 'ruse', 'montre']],
  table: [['voisin', 'Tout y est. Un accord, et on dîne.', 'joie']],
  table2: [['voisin', 'Tout y est. Un accord, et on ne dîne pas. Je commence à connaître.', 'ruse']],
  frappe: {
    dit: [['mamie', 'La pierre.', 'peur'], ['voisin', 'C’est ce quelqu’un. Celui qui frappe depuis le début.', 'doute']],
    tu: [['mamie', 'Dis-lui, toi, que c’était la pierre.', 'peur'], ['hero', 'C’était la pierre.'], ['voisin', 'À deux, vous êtes presque crédibles.', 'ruse']],
    ri: [['hero', 'Il en est à trois. Il progresse.'], ['voisin', 'Qui, « il » ?', 'doute'], ['mamie', 'La pierre !', 'peur']],
  },
  aveu: [['mamie', 'Il tape depuis mardi. J’ai tricoté le bonnet pour ne plus l’entendre.', 'peine']],
  aveu2: [['mamie', 'Celui-là, je l’avais acheté. Pour le manger. J’ai encore le ticket.', 'peine']],
  // The last cast, said plainly once.
  place: [['mamie', '{p} sur ses cordes, Ficelle en chemin, et la dernière cloche, c’est toi : tape la pierre.', 'calme', 'montre']],
  grace: [['mamie', 'Celui-là, il était pour moi. Merci. Le vrai, maintenant.', 'peine']],
  // You had promised a false note, and rang true at once.
  parole: [['mamie', 'Tu avais dit faux.', 'peine'], ['hero', 'J’ai essayé.']],

  // The end. She says one word.
  sonne: [['voisin', 'C’est l’heure, madame Coque.', 'joie']],
  froide: [['voisin', 'L’eau est froide.', 'doute'], ['mamie', 'Tiens.', 'ruse']],
  non: {
    '': [['mamie', 'Non.', 'calme', 'non']],
    rate: [['mamie', 'Non. Et ce n’est pas la faute de l’accord.', 'calme', 'non']],
    juste: [['mamie', 'Non. C’est mon affaire, et c’est non.', 'calme', 'non']],
    feu: [['mamie', 'Et même chaude, c’est non.', 'calme', 'non']],
  },
  non2: [['mamie', 'Allez. À l’eau.', 'ruse'], ['voisin', 'Non !', 'peur', 'non'], ['mamie', 'Vous avez une mouillette à la main, Monsieur.', 'ruse'], ['voisin', 'C’est pour lui.', 'doute']],
  non3: [['mamie', 'Allez. À l’eau.', 'ruse'], ['voisin', 'Vous lui avez tricoté des chaussettes.', 'ruse'], ['mamie', 'Il fait frais, dans une marmite.', 'peur']],
  ose: [['mamie', 'Toi. Enlève-lui son bonnet. Moi, je n’ose pas.', 'peur']],
  ose2: [['mamie', 'Toi. Le bonnet. Moi, je ferme les yeux, comme d’habitude.', 'peur']],
  pain: [['voisin', 'Et mes mouillettes ?', 'peine'], ['mamie', 'Monsieur. J’ai du riz. Et deux cuillères.', 'doute'], ['voisin', 'Je vais me laver les mains.', 'joie']],
  pain2: [['mamie', 'Encore un. Je n’ai plus de prénoms. Comment vous appelez-vous, Monsieur ? Depuis onze ans.', 'doute'], ['voisin', 'Modeste.', 'joie']],
  pain3: [['mamie', 'Choisissez, vous. Moi, j’ai déjà tricoté.', 'joie'], ['voisin', '{c}. On est tombés dessus un {j}.', 'joie']],
  bravo: [['mamie', 'Et aux cordes, c’était {p} ! On applaudit les cordes !', 'joie', 'montre'], ['dormeur', 'Bravo, les cordes !', 'joie']],
}
// What the neighbour says of the mattress, and what she finds to answer.
export const matelas = {
  '': [['voisin', 'Devant la cloche ?', 'doute'], ['mamie', 'C’est là qu’il y a de l’air.', 'ruse']],
  brume: [['voisin', 'En pleine brume ?', 'doute'], ['mamie', 'Il aime qu’on ne le voie pas.', 'ruse']],
  pluie: [['voisin', 'Sous la pluie ?', 'doute'], ['mamie', 'Il avait soif.', 'ruse']],
  vent: [['voisin', 'Par ce vent ?', 'doute'], ['mamie', 'Ça le bat tout seul.', 'ruse']],
  sable: [['voisin', 'Dans tout ce sable ?', 'doute'], ['mamie', 'Ça gratte. C’est bon pour le dos.', 'ruse']],
  crue: [['voisin', 'Avec toute cette eau ?', 'doute'], ['mamie', 'Il sait nager.', 'ruse']],
  feuilles: [['voisin', 'Sous les feuilles mortes ?', 'doute'], ['mamie', 'Elles ont bien le droit de s’allonger.', 'ruse']],
  eboulement: [['voisin', 'Sous la butte ?', 'doute'], ['mamie', 'Si ça tombe, ça tombera sur du mou.', 'ruse']],
  tour: [['voisin', 'Au pied de la tour ?', 'doute'], ['mamie', 'Le jour où elle se couche, elle me remerciera.', 'ruse']],
}

// ---------------------------------------------------------------- three attitudes, twice

// With closed eyes, something knocked. id: what the trial remembers.
export const knocks = {
  ask: 'Bon. Les yeux fermés, tu as entendu quoi, au juste ?',
  encore: 'Bon. Et cette fois, les yeux fermés, tu as entendu quoi ?',
  options: [{ id: 'dit', text: 'Quelqu’un a frappé.' }, { id: 'tu', text: 'La pierre. Bien sûr.' }, { id: 'ri', text: 'Votre œuf compte mieux que moi.' }],
  effets: {
    dit: [['voisin', 'Qui ça, quelqu’un ?', 'doute'], ['mamie', 'Personne ! Rendormez-vous !', 'peur']],
    tu: [['mamie', 'Voilà. La pierre. Je te revaudrai ça, mon petit chou.', 'joie']],
    ri: [['mamie', 'Jusqu’à deux. Après, il s’embrouille.', 'joie'], ['mamie', 'Enfin. La pierre.', 'peur']],
  },
}
export const tone = { ask: 'Dites, {p}, aux cordes, ça donne quoi ?' }
export const pot = {
  ask: 'J’ai promis un œuf à tout le monde. Si tu joues juste, je fais quoi, moi ?',
  encore: 'J’ai encore promis un œuf. Et toi, tu vas encore jouer juste ?',
  options: [{ id: 'rate', text: 'Je peux jouer faux, si vous voulez.' }, { id: 'juste', text: 'Je joue juste. Le reste, c’est votre affaire.' }, { id: 'feu', text: '[Pousser le seau d’eau vers le feu]' }],
  effets: {
    rate: [['mamie', 'Tu ferais ça ?', 'joie'], ['mamie', 'Une fois, alors. Que je respire. Le premier ne comptera pas.', 'peine']],
    juste: [['mamie', 'Mon affaire.', 'doute'], ['mamie', 'Alors j’enlève mon matelas. Ça aussi, c’était moi.', 'peine'], ['voisin', 'Ah ! Je le savais !', 'joie']],
    feu: [['mamie', 'Je regarde les cloches. Je ne vois rien. Rien ne presse plus.', 'ruse']],
  },
}

// ---------------------------------------------------------------- said while playing

// Each line is heard once in the whole trial. When a pool is empty, she is quiet.
export const lines = {
  battu: ['J’ai gagné. Le son n’a même pas de jambes.', 'Le son est arrivé avant toi. Il a laissé un mot.', 'Encore gagné. Je devrais jouer de l’argent.'],
  mesure: ['{B}, {t}. J’ai perdu. Je l’écris dessus.', '{t} pour {b}. C’est noté. Je suis très mauvaise perdante.'],
  tape: ['Pile dessus. La pierre a presque souri.', 'À l’instant même. Tu as déjà cuit des œufs, toi.'],
  tapeRate: ['Tu as tapé {g}. La pierre ne se plaint pas, elle note.', 'Tu as tapé {g}. Regarde le rond, pas tes pieds.', 'Tapé {g}. J’en ai connu de pires. Des mariés, surtout.'],
  tapeRien: ['Tu n’as pas tapé. Le son attend encore qu’on lui ouvre.', 'Rien. Il a fait tout ce chemin pour rien.'],
  unRate: ['Deux dongs, à {g} d’écart. Deux dongs, c’est une dispute.', '{G} entre les deux. Même nous, on se coupe la parole plus vite.', 'J’en ai entendu deux. Je suis ravie. Recommence.'],
  unRien: ['La première est arrivée, la seconde dort encore.', 'Il en manquait un. Tu l’as laissé partir tout seul.'],
  yeuxBon: ['Les yeux fermés ! Ne fais jamais ça avec une poêle.', 'Exact. J’avais pourtant mis beaucoup de coton.', 'Pile. Même le coton est surpris.'],
  yeuxRate: ['Tapé {g}. Compte les gouttes, pas les moutons.', 'Tapé {g}. Une goutte, un temps. Rien d’autre.', 'Tapé {g}. Tu as rouvert un œil, avoue.'],
  yeuxRien: ['Tu dormais ? C’est permis. Mais tape quand même.', 'Le son est passé sur la pointe des pieds. Tape, la prochaine fois.'],

  // She has to say something nice, and it hurts.
  juste: ['Joli. Hélas.', 'Bien rond. Ça m’inquiète.', 'La pierre a ronronné.', 'Net comme un coup de cuillère.', 'Oh, le beau dong. Zut.', 'Ne progresse pas trop vite.', 'Juste. Personne ne t’a rien demandé.', 'Celui-là, je le garde pour l’hiver.', 'Pile. Tu n’as rien d’autre à faire ?', 'L’œuf s’est retourné. Enfin, il a roulé.', 'C’est presque trop propre.', 'Je n’ai rien à dire. C’est vexant.'],
  tot: ['Trop tôt de {g}. Quel dommage. Vraiment.', 'Trop tôt. L’œuf se recouche.', 'Trop tôt de {g}. Laisse approcher la note.', 'En avance. Il attendra dehors.', 'Trop tôt ! On n’est pas pressés, tu vois bien.', 'Trop tôt de {g}. Je ne dis rien. Je souris.'],
  tard: ['Trop tard de {g}. Pars plus tôt, le son va à pied.', 'Trop tard. La pierre s’était rendormie.', 'Trop tard de {g}. C’est affreux. On en refait ?', 'Trop tard. Même ma sœur arrive avant, et elle est fâchée.', 'Trop tard. La plus lente, on la tire presque hier.', 'Trop tard de {g}. Tire plus tôt. Si tu y tiens.'],
  oubli: ['Il manquait une note. Personne n’a vu ? Moi non plus.', 'Une note est passée sans qu’on la salue.', 'J’ai entendu le trou. Un très joli trou.', 'Et celle-là ? Elle attend toujours son tour.', 'Une de moins. On ne va pas en faire un œuf.'],
  perdu: ['Celle-là, personne ne l’avait commandée.', 'Un dong en trop. Garde-le pour demain.', 'C’était pour qui, ça ?', 'En voilà un qui s’est trompé de porte.'],
  feuille: ['Tu viens de répondre à une feuille.', 'C’était une feuille. Elle est très flattée.', 'Encore une feuille. Elles se passent le mot.'],
  // The only one that announces a rule: what comes next is a lost measure.
  crie: ['Doucement. {p} lâche les cordes quand on crie pour rien.'],
  glisse: ['La corde a filé. Garde-la en main jusqu’au bout.', 'Lâchée trop tôt. Elle n’attendait que ça.'],
  muette: ['Celle-là ne dit plus rien. Prends-en une autre.', 'Tu peux tirer. Il n’y a personne.'],
  encore: ['On la refait. Je remets les drapeaux.', 'On recommence. Rien ne presse. Rien.', 'Encore. Quel dommage. Avec les drapeaux.', 'Une autre ! L’œuf a tout son temps.'],
  large: ['J’ai élargi la pierre. Ne le dis à personne.', 'Je l’élargis encore un peu. Il faut bien que ça finisse.'],
  reprise: ['On reprend ici. Le début était bien, hélas.', 'Où en étions-nous ? Là. Oui. Malheureusement.', 'On reprend là où les pantoufles ont commencé.', 'Reprends. Je n’ai rien vu, j’avais une pantoufle sur les yeux.'],
  traine: ['Prends ton temps. Vraiment. Personne n’a faim.', 'Tu prends racine ? J’ai du terreau.', 'La cloche ne viendra pas à toi. Elle est scellée.', 'On ne bouge plus. C’est très bien aussi.', 'C’est par là. Non, l’autre là.'],
  chevreBon: ['Pile sur le chemin. Zut. Je veux dire : bravo.', 'Sur la ligne, elle n’est jamais en retard. C’est bien la seule.'],
  chevreRate: ['Elle a sonné {g} trop tard. Le son a fait un détour pour la trouver.', '{G} de retard. Rapproche-la de la ligne, elle broute à côté.', 'Encore {g} de détour. Elle aime voir du pays.'],
  // The neighbour applauds, she finds something wrong.
  bravo: ['Parfait ! On cuit ?', 'Là, madame Coque. Là !', 'J’ai entendu « à table » !', 'C’était ça ! Ne touchez plus à rien !', 'L’eau s’impatiente, madame Coque !'],
  excuse: ['Un peu salé.', 'Il manquait quelque chose. Au milieu.', 'La fin était trop à la fin.', 'Je l’ai trouvé froid.', 'J’ai cligné des yeux. Ça ne compte pas.'],
  // The slippers come with a word.
  voisins: ['Il y a des gens qui font la sieste !', 'Je travaille de nuit, moi !', 'Ça, c’était la gauche. J’en ai une droite !', 'Mon bébé joue mieux avec une casserole !', 'Je connais cet air. Non. Le vrai est mieux.', 'Visez la pierre, pas mes nerfs !', 'Rendez-moi la première, j’ai froid au pied !', 'Celle-là, elle était neuve !', 'Je comptais les moutons. Ils sont partis.', 'J’ai encore les chaussons de ma tante !'],
}
// How she feels about each: the better you play, the worse she takes it.
export const moods = { juste: 'doute', tape: 'doute', mesure: 'ruse', yeuxBon: 'doute', chevreBon: 'peur', excuse: 'peur', feuille: 'ruse', muette: 'calme', glisse: 'calme', reprise: 'doute', bravo: 'joie', voisins: 'colère' }
export const failures = {
  oreille: ['Plus personne n’a de pantoufles. On les rend, et on reprend où on en était.', 'Une pantoufle est tombée dans la marmite. On la repêche, et on reprend.'],
  ordre: ['Tout le monde est pieds nus. On ramasse, et on reprend à la même mesure.', 'La dernière pantoufle avait encore un pied dedans. On souffle, et on reprend là.'],
  deux: ['On ne voit plus la pierre sous les pantoufles. On déblaie, et on reprend là.', 'Même la chèvre a reçu une pantoufle. On lui présente des excuses, et on reprend.'],
  accord: ['Les pantoufles manquent. On nous jette des oreillers. On reprend au même endroit.', 'Ficelle a mangé trois pantoufles pour cacher les preuves. On reprend l’accord.'],
}
export const needle = { boude: 'boude : {t}', calme: 'répond en {t}', emballe: 's’emballe : {t}' }

// The last line, by the number of carillons already rung, then by medal.
const days = ['mardi', 'mercredi', 'jeudi']
export const birth = (been) => ({ c: cap(days[(been - 2) % 3] ?? days[0]), j: days[(been - 2) % 3] ?? days[0] })
export const chute = [
  { 3: 'Il s’appelle Célestin. Et celui-là, on l’applaudira.', 2: 'Il s’appelle Célestin. Il marche un peu de travers, comme l’accord.', 1: 'Il s’appelle Célestin. On a ramassé de quoi lui faire une maison. À étage.' },
  { 3: 'Modeste, alors. Toute la route t’a entendu naître.', 2: 'Modeste, alors. Il boude déjà, c’est ressemblant.', 1: 'Modeste, alors. Né sous les pantoufles.' },
  { 3: '{c}, alors. Il va me falloir une plus grande roulotte.', 2: '{c}, alors. Il va me falloir une cuillère de plus.', 1: '{c}, alors. Il va me falloir des pantoufles plus petites.' },
]
export const fill = (text, words) => text.replace(/\{(\w+)\}/g, (all, k) => {
  const low = k.toLowerCase()
  return k !== low && words[low] !== undefined ? cap(String(words[low])) : words[k] ?? all
})
