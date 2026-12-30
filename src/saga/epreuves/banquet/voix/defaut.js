// Any cook without a voice of their own. Never given a gender.
// Wants a good word in that notebook. Hides why the second left: told on Tuesday
// that the soup was worth nothing, when it was the better one. Says « chaud » each
// time the word that comes is « bon », until the very last line.
//   accueil  the first minute: something planted, and somebody who writes
//   montre   when the player stands still in front of the first fire
//   radis    the answer to the first choice   depart  why the cook walks out
//   secours  finishes a gesture that has gone wrong six times
//   caisse   from the crate, one after each impossible guest
//   retour   comes back, by who kept the kitchen meanwhile
//   signe    the word at the bottom of the page   chute  the last line of the trial
// {Plat} {unplat} a dish, {N} {n} a number, {voisin} the neighbour.
export default {
  accueil: [
    ['Tu es en avance. Ou c’est moi qui suis en retard. Mets ce tablier.', 'doute'],
    'Le tablier, c’est celui de mon second. Parti chercher du sel. Mardi.',
    ['Écoute bien. Quelqu’un écrit sur les cuisines, et ce soir, c’est la mienne. Rien de raté ne sort d’ici.', 'peur', 'non'],
  ],
  montre: ['Là. La poignée. Je ne vais pas te la présenter.', 'C’est le noir, là-bas, qui devrait être rouge.', 'Je pointe. Tu vois mon doigt ? C’est au bout.'],
  feu: 'Le feu d’abord. Tu gonfles, tu lâches. S’il couine, c’est trop tard.',
  marmite: 'La marmite. Chaque bulle que tu laisses grandir finit sur mon mur.',
  planche: 'Je tiens le radis, tu coupes. J’ai dix doigts. C’est un chiffre auquel je tiens.',
  vide: ['Cinq radis. Coupés au cordeau. Où sont-ils ?', 'doute'],
  voisin: ['Lui, c’est {voisin}. Des années qu’il passe devant ma porte. Jamais rien commandé.', 'colère'],
  radis: {
    gout: ['Tu lui demandes son avis ? À lui ?', 'colère'], dette: ['Fais-toi payer, tiens. Personne n’y est jamais arrivé.', 'ruse'], moustache: ['Ne le fais pas rire, il en met partout.', 'doute'],
  },
  etuve: 'Fais une bouchée vapeur. L’odeur, il la suivrait jusqu’au bout de la rue.',
  appat: 'Pose-la sur ta tête et marche devant lui. Doucement. Il pense avec le nez.',
  seme: 'Il a perdu l’odeur. Retourne la lui montrer.',
  deborde: ['La marmite ! Elle s’en va ! Laisse {voisin}, il sait attendre !', 'peur'],
  sauvee: ['Une louche par terre. Si on te demande, elle y était déjà.', 'ruse'],
  reprise: 'Bon. Le nez t’attend.',
  epices: 'Une assiette pour moi, maintenant. Assaisonne. Je veux savoir qui tient ma cuisine.',
  dressage: 'Fais-la sourire. L’assiette. Moi, ce n’est pas la peine.',
  gout: ['Donne.', 'doute'],
  lent: ['Tu as rêvé, entre la planche et ici. Au moins deux fois.', 'doute'],
  verdict: [['On ouvre quand même. Retiens bien « quand même ».', 'peine'], ['C’est… chaud. C’est bien chaud.', 'doute'], ['Je vais m’asseoir. Non. C’est chaud, voilà. C’est très, très chaud.', 'peur']],
  gong: ['Les voilà. Ce qui rate, tu le mets chez {voisin}. Il ne répète jamais rien.', 'ruse', 'montre'],
  encore: ['On reprend. Ce tablier a vu pire. Pas souvent.', 'Encore. Et cette fois, respire par le nez.'],
  bien: [
    'Mon second mettait dix minutes. Dont huit à soupirer.', 'Qui t’a appris ça ? Ne réponds pas, je vais m’en vouloir.', 'Continue. Je ne regarde pas. Si, je regarde.',
    'Mon second faisait pareil. En moins bien. Non. Pareil.', 'J’ai failli dire quelque chose de gentil.', 'Même la marmite s’est tue.',
  ],
  mal: ['Mon second ratait mieux.', 'Je respire. Regarde comme je respire bien.', 'J’ai une phrase prête, pour ça. Je l’ai déjà trop dite.', 'On dira que c’est régional.', 'Le mur en a aussi. Il avait déjà mangé.'],
  doigts: ['Mon pouce ! Enfin, le dé en bois autour.', 'Le radis, c’est le blanc. Moi, je suis derrière.', 'Dix. Toujours dix. Je recompte.', 'J’en ai besoin pour pointer, de ceux-là.'],
  traine: ['Tu attends quoi ? Le sel ?', 'Je compte les secondes. J’arrive à un chiffre vexant.', 'Mon second faisait cette tête, mardi matin.', 'La soupe ne va pas se remuer de chagrin.', 'Prends ton temps. Prends le mien aussi, il est sur la caisse.'],
  secours: ['Donne. Regarde mes mains. Voilà. On n’en parlera pas.', 'doute'],
  inutile: ['Rien à faire ici. Savoure, c’est rare.', 'Avec quoi ? Avec de l’air ?', 'Pas ce poste. Suis la flèche, elle est plus patiente que moi.'],
  crie: ['{Plat}. J’y suis.', '{Plat} ? Reviens dans un instant.', 'Encore {unplat}. Ils se sont passé le mot.', '{Plat}, compris.'],
  pret: ['{Plat}, au comptoir !', '{Plat}. C’est chaud. Cours.', 'Ça part quand, {unplat} ? Hier ?', '{Plat} ! Et droit, cette fois !'],
  ouvre: 'Va les écouter. Et regarde ce qu’ils ont posé sur la table, c’est souvent plus clair.',
  verse: ['Une louche de moins. Elle est dans ton col.', 'Ça coule. Pas dans la bonne assiette.', 'Pour les cheveux, je ne sais pas ce que ça vaut.'],
  noye: ['Il y a plus de ciel que de soupe, là-dedans.', 'peine'],
  perdu: ['Par terre ! Ramasse, et chez {voisin}. Personne n’a rien vu.', 'colère'],
  mort: ['Le feu est mort. Évidemment. Ce soir.', 'colère'],
  revit: 'Il respire. Moi aussi.',
  depart: {
    rates: ['{N} assiettes ratées. Tu sais ce que je dis, d’habitude ? Je vais plutôt m’asseoir. Avant de le dire.', 'colère'],
    une: ['Une assiette renvoyée. Une seule, et j’ai déjà la phrase au bord des lèvres. Je sors.', 'colère'],
    parfait: ['Ils applaudissent. Et c’est toi qu’ils regardent. Continue, alors. Toi non plus, tu n’as pas besoin de moi.', 'peine'],
  },
  seul: ['Comme tu veux. Moi, je suis sur une caisse.', 'colère'],
  caisse: [['Je ne regarde pas. À gauche, ça brûle.', 'colère'], ['Mardi, je lui ai dit que sa soupe ne valait rien. Elle était meilleure que la mienne.', 'peine'], ['Du sel, il y en avait. Il y en a toujours eu. Trois sacs.', 'peine']],
  approche: ['Ne bouge pas. C’est le poste qui vient.', 'ruse'],
  ciel: {
    feuilles: 'Il tombe des feuilles dans les assiettes. Glisse-toi entre deux.', sable: 'Le sable use ma lame : deux coupes de plus. Et souffle sur l’assiette avant de dresser.',
    eboulement: 'Si tu cherches la planche et que tu trouves le feu, c’est la montagne. Pas toi.', vent: 'La lampe se couche, tu t’arrêtes. Elle se relève, tu repars.',
    brume: 'On n’y voit rien. Ils vont se tromper de table et t’appeler. Va vers celui qui crie.', pluie: 'Une fois dressée, tu as dix secondes. Après, c’est de la pluie avec un légume.',
    crue: 'Les tables s’en vont. Ne cours pas après, cours devant.', tour: 'Tout penche. Ce que tu poses descend. Pose plus haut.',
  },
  silence: ['Chut. Elle.', 'peur'],
  carnet: ['Un carnet. Un crayon. Elle compte quelque chose. Je ne sens plus mes genoux.', 'peur'],
  retour: {
    seul: ['Tu as gardé ma place chaude. Pousse-toi un peu. Un peu seulement.', 'doute'],
    voisin: ['{voisin} a mis un doigt dans ma marmite. Rends-moi ce tablier. Non, garde-le. Je tiens un bout.', 'colère'],
    clients: ['Ils ont décoré leurs assiettes eux-mêmes. C’est affreux. On en parlera pendant des mois. Pousse-toi.', 'doute'],
  },
  refait: 'J’en avais préparé deux. Les mains des gens, tu sais.',
  foule: ['La foule ? Elle ne s’écarte pas. Elle demande si c’est pour elle.', 'doute'],
  tables: ['Des tables. J’ai eu peur toute la soirée d’une loueuse de tables.', 'peine'],
  quoi: ['Toi ? Mais tu as mangé tout ce qu’on…', 'peur'],
  ecrit: ['Pardon. Celui qui écrit, c’est moi.', 'peur'],
  signe: {
    nom: ['Pas le mien tout seul. Mets aussi celui de mon second. Il viendra peut-être vérifier.', 'peine'],
    vrai: ['Avec les taches. Bien. Et ajoute qu’il restait du sel.', 'peine'],
    rien: ['Tu lui donnes à manger au lieu de le laisser écrire. Mon second aurait fait ça.', 'peine'],
  },
  commande: ['Il commande. Des années, et c’est pour des radis.', 'doute'],
  chute: ['C’était bon. Voilà. Ce soir, tout, c’était bon. Ce n’était pas si long à dire.', 'joie'],
}
