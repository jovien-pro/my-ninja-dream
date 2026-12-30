// Au feu de camp ou sur le pont d'un bateau : cinq conversations autour des cimes. Chacune se joue une fois.
const joie = { mood: 'joie' }, peine = { mood: 'peine' }, doute = { mood: 'doute' }, peur = { mood: 'peur' }, ruse = { mood: 'ruse' }, colere = { mood: 'colère' }
const pres = (mood) => ({ mood, shot: 'close' })
const route = (who, conditions, nodes) => ({ who, road: true, if: { all: [{ flag: 'feuille.routes' }, { not: 'coeur.fin' }, ...conditions] }, start: 'a', nodes })
const avantCloche = [{ done: 'kumo.deuxieme' }, { not: 'cloche.kumo' }]

export const talks = {
  'kumo.route.noeud': route('rino', avantCloche, {
    a: {
      say: [
        ['rino', 'Donne ton doigt. Non, l’autre. Voilà. Ne bouge plus.'],
        ['hero', 'Qu’est-ce que tu fais ?'],
        ['rino', 'Le nœud des gens d’en haut. Le cordier me l’a montré trois fois. J’ai dit que j’avais compris, les trois fois.', ruse],
        ['hero', 'Il serre.'],
        ['rino', 'C’est un nœud. Il serre beaucoup ?', doute],
        ['hero', 'Je ne sens plus le bout.'],
        ['rino', 'Bon. La soigneuse te conseille de rester calme. La personne qui a fait le nœud, elle, commence à transpirer.', peur],
      ],
      pick: [
        { text: '[Tirer d’un coup sec]', to: 'tirer', do: { set: ['kumo.route.doigt', 'tirer'] } },
        { text: 'Raconte-moi quelque chose pendant que tu cherches.', to: 'raconter', do: { set: ['kumo.route.doigt', 'raconter'] } },
      ],
    },
    tirer: {
      say: [
        ['rino', 'Non, surtout pas… Ah.'],
        ['rino', 'Il s’est défait. Yasuke avait dit : « Il tient au poids, il lâche à la main. » Je croyais que c’était de la poésie. C’était la notice.', joie],
        ['hero', 'Tu voulais t’en servir pour quoi ?'],
        ['rino', 'Pour attacher ma trousse à mon poignet. Depuis cette ville, j’ai peur de lâcher les choses.', pres('peine')],
      ],
    },
    raconter: {
      say: [
        ['rino', 'Là-haut, chaque famille a le sien. Sur les rideaux, les sacs, les berceaux. Il y en a que personne n’a su me nommer. On m’a dit : « C’est décoratif. »', doute],
        ['hero', 'Ils t’ont répondu quoi ?'],
        ['rino', '« Oh, ça, c’est un vieux. » Dans toutes les maisons, les mêmes mots. Et ils tiraient le rideau.', pres('peur')],
        ['rino', 'Voilà ton doigt. Il est bleu, mais il est à toi.', ruse],
      ],
    },
  }),

  'kumo.route.classement': route('rino', avantCloche, {
    a: {
      say: [
        ['rino', 'Pires bruits de la nuit. En quatrième : toi, quand tu mâches.'],
        ['hero', 'La nuit, je dors.'],
        ['rino', 'Tu mâches en dormant. En troisième, les grenouilles. En première, Rokuro qui chante à ses mules.', joie],
        ['hero', 'Et en deuxième ?'],
        ['rino', 'Il n’y en a pas.'],
        ['rino', 'J’ai dit ça comme on dit bonjour. J’ai passé quelques jours là-haut, et je saute le deux.', pres('peur')],
        ['hero', 'Ça s’attrape ?'],
        ['rino', 'On dirait. Comme un accent. Donne-moi un deuxième, vite, n’importe lequel.', peur],
      ],
      pick: [
        { text: 'Toi, quand tu recouds en fredonnant.', to: 'toi', do: { bond: ['rino', 1] } },
        { text: 'Laissons la place. Quelque chose va bien venir.', to: 'vide', do: { set: 'kumo.route.place' } },
      ],
    },
    toi: {
      say: [
        ['rino', 'Je ne fredonne pas. J’expire avec style.', colere],
        ['rino', 'Deuxième. Moi. Derrière un homme qui chante à des mules.', doute],
        ['rino', 'C’est très agréable, en fait. On voit quelqu’un devant.', pres('joie')],
      ],
    },
    vide: {
      say: [
        ['rino', 'On attend, alors. Un feu, deux andouilles et une place vide.'],
        ['rino', 'C’était quoi, ça ?', pres('peur')],
        ['hero', 'Je n’ai rien entendu.'],
        ['rino', 'Moi non plus. C’est horrible. Deuxième : quand tu réponds « rien ».', joie],
      ],
    },
  }),

  'kumo.route.mules': route('rokuro', avantCloche, {
    a: {
      say: [
        ['rokuro', 'Ne passe pas entre elles deux, courrier. Elles sont en froid.', doute],
        ['hero', 'Les mules ?'],
        ['rokuro', 'Aux cimes, une dame couverte de craie les a classées. Patience, première mule de la ville. Patience, troisième.', peine],
        ['hero', 'Laquelle est laquelle ?'],
        ['rokuro', 'Justement ! Elles ont le même nom ! Chacune croit que c’est elle, la troisième !', colere],
        ['rokuro', 'Et il y a autre chose. Celle de gauche tire en biais, maintenant. Comme si elle laissait de la place à quelqu’un, au milieu.', pres('doute')],
      ],
      pick: [
        { text: '[Dire à l’oreille de chacune qu’elle a gagné]', to: 'mentir', do: { bond: ['rokuro', 1] } },
        { text: '[Marcher entre elles deux]', to: 'milieu', do: { bond: ['rokuro', 1] } },
      ],
    },
    mentir: {
      say: [
        ['rokuro', 'Tu leur as dit la même chose ? À toutes les deux ?', doute],
        ['hero', 'Oui.'],
        ['rokuro', 'Regarde-moi ces oreilles. Droites comme des cierges. Et chacune plaint l’autre. C’est du grand art.', joie],
      ],
    },
    milieu: {
      say: [
        ['rokuro', 'Tiens. Elles tirent droit.', joie],
        ['rokuro', 'Tu vas devoir marcher là jusqu’au bout. Je suis désolé. Elles ont les flancs chauds, tu verras, et des opinions.', ruse],
      ],
    },
  }),

  'kumo.route.corde': route('rino', [{ done: 'kumo.cloche' }], {
    a: {
      say: [
        ['rino', 'Onze ou trente et un.'],
        ['hero', 'Quoi ?'],
        ['rino', 'Tu fais tourner ton couteau dans ta main depuis qu’on a posé les sacs. Moi, je le fais dans ma tête. Onze, ou trente et un.', peine],
        ['hero', 'On n’y était pas.'],
        ['rino', 'Elle, si. Dix secondes. Tout à l’heure, je les ai comptées en regardant l’eau bouillir. On a le temps de voir des visages, en dix secondes.', pres('peur')],
      ],
      pick: [
        { text: 'J’aurais coupé.', to: 'coupe', do: { set: ['kumo.route.corde', 'coupe'] } },
        { text: 'Mes mains n’auraient pas voulu.', to: 'mains', do: { set: ['kumo.route.corde', 'mains'] } },
        { text: 'J’aurais cherché une troisième corde.', to: 'troisieme', do: { set: ['kumo.route.corde', 'troisieme'] } },
      ],
    },
    coupe: {
      say: [
        ['rino', 'Moi aussi. Très vite, sans regarder qui était au bout.'],
        ['rino', 'Toi, tu aurais regardé. Tu aurais retenu tous les manteaux, et tu serais incapable d’en porter un.', pres('peine')],
      ],
      to: 'fin',
    },
    mains: {
      say: [
        ['hero', 'Alors les deux tombaient.'],
        ['rino', 'Alors les deux tombaient.', peine],
        ['rino', 'Je ne te gronde pas. Une fois, j’ai dû couper un doigt, pour sauver une main. J’ai demandé pardon au doigt. Devant le patient. Il m’a trouvée bizarre.', doute],
      ],
      to: 'fin',
    },
    troisieme: {
      say: [
        ['rino', 'Il n’y en avait pas.'],
        ['hero', 'J’aurais cherché.'],
        ['rino', 'Dix secondes.', colere],
        ['hero', 'J’aurais cherché quand même.'],
        ['rino', 'Je sais. Tu l’aurais trouvée à la onzième.', pres('peine')],
      ],
      to: 'fin',
    },
    fin: { say: [['rino', 'Range-moi ce couteau. Non. Attends. Coupe le pain avec, d’abord.']] },
  }),

  'kumo.route.carnet': route('rino', [{ done: 'kumo.cloche' }], {
    a: {
      say: [
        ['rino', 'Un pli des cimes. Les phrases font six mots, puis il y a une petite tache. Elle respire par écrit.', joie],
        ['sena', '« Carnet douze. Première page blanche. J’ai failli la numéroter troisième. »'],
        ['sena', '« Quarante gants gauches devant sa porte. Ceux qu’elle a battus. Elle a dit : “Vous me bouchez la vue.” Et elle a sorti des tabourets. »', { if: { is: ['kumo.choix', 'avant'] }, mood: 'peine' }],
        ['sena', '« À l’aube, elle va au rempart, et elle lance une corde dans le vide. Une par famille. Elle les remonte vides, et elle les plie. Elle dit que c’est pour son dos. »', { if: { is: ['kumo.choix', 'apres'] }, mood: 'peine' }],
        ['sena', '« Question sérieuse. Quand tu cours, tu penses à quoi ? Moi, c’est au banc suivant. »', doute],
        ['rino', 'Je tiens la plume. Dicte. Et ne mens pas, elle vérifie.', ruse],
      ],
      pick: [
        { text: '« Au prochain coin de rue, et à ce qu’il cache. »', to: 'coin', do: [{ set: ['kumo.route.lettre', 'coin'] }, { bond: ['sena', 1] }] },
        { text: '« À la tête de la personne qui attend la lettre. »', to: 'tete', do: [{ set: ['kumo.route.lettre', 'tete'] }, { bond: ['sena', 1] }] },
      ],
    },
    coin: { say: [['rino', '« …et à ce qu’il cache. » En général, c’est une vieille dame avec un panier. Je l’ajoute entre parenthèses.', joie]], to: 'fin' },
    tete: { say: [['rino', 'Elle va te demander quelle tête. Elle va vouloir une liste.', joie], ['hero', 'J’ai déjà commencé.'], ['rino', 'Vous allez vous entendre, vous deux. C’est épuisant.', pres('joie')]], to: 'fin' },
    fin: { say: [['rino', 'Il y a une dernière ligne, au dos. « Réponds vite. Mais assieds-toi pour écrire. »', pres('peine')]] },
  }),
}
