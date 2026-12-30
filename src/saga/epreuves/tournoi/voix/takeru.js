import { check } from '../../../state.js'
import { friend, stranger } from './takeru-retour.js'

// The hero's rival. Boasts in short sentences, does good behind people's backs and is
// furious when it shows. Announced that he would cheat. Has something to say, and
// says it is nothing. Lost a race against a duck once, and has not recovered.
const takeru = {
  open: [['Je préviens : je vais tricher. Le dire, c’est honnête. Donc je suis honnête.', 'ruse'], ['Qui dort ? Ce n’est pas un canard, au moins ? Je demande ça comme ça.', 'peur']],
  talks: [
    {
      text: 'Tu vas perdre devant du monde. Tu veux que je leur demande de se retourner ?', mood: 'ruse',
      calme: ['Qu’ils regardent.', 'Voilà. J’aime ça. C’est agaçant, mais j’aime ça.', 'joie'],
      vexe: ['Finis déjà de te recoiffer.', 'C’est le vent qui me recoiffe. Il a du goût.', 'colère'],
      flatte: ['Avec toi en face, ils regarderont ailleurs.', 'C’est vrai. Une fois, j’ai essayé d’être moins beau. Un mardi.', 'joie'],
    },
    {
      text: 'Un gamin m’a demandé de rater. Je ne pouvais pas dire non. Ne cherche pas lequel.', mood: 'ruse',
      calme: ['Je ne cherche pas.', 'Tant mieux. Il n’existe pas. Enfin, il est parti. Joue.', 'doute'],
      vexe: ['Et il s’appelle comment, ton excuse ?', 'Il s’appelle… Il est petit. Il a perdu une chaussure. Joue !', 'colère'],
      flatte: ['Tu lui as donné ton lot. J’ai vu.', 'Tu as vu un vol. On m’a volé un lot. En me disant merci. Joue !', 'colère'],
    },
    {
      text: 'J’avais un truc à te dire. Rien. Un truc. Après.', mood: 'doute',
      calme: ['Après, alors.', 'Après. Voilà. Il y a toujours un après. Joue.', 'calme'],
      vexe: ['Dis-le ou joue.', 'Je joue ! Tu vois, je joue ! Je ne fais que ça !', 'colère'],
      flatte: ['Pour toi, j’ai tout mon temps.', 'Ne dis pas ça pendant que je vise.', 'peur'],
    },
  ],
  tone: {
    calme: ['Mes trois meilleures provocations. Et toi, rien. Tu les as rangées où ?', 'doute'],
    vexe: ['Tu m’as cherché trois fois. Ça tombe bien, j’étais là.', 'colère'],
    flatte: ['Trois compliments. Arrête ça tout de suite. Encore un, et je souris.', 'joie'],
  },
  recall: {
    vu: ['Tu m’as pris la main dans le sac. C’était mon sac. Je fais ce que je veux, dans mon sac.', 'colère'],
    aveugle: ['J’avais annoncé que je tricherais. Tu as cherché ? Tu n’as pas cherché. Je me suis senti seul.', 'peine'],
    tort: ['Là, j’étais honnête. Retiens la date. C’est rare.', 'colère'],
    montre: ['Tu as montré {chose} à tout le marché. Une dame m’a donné une pomme. Par pitié.', 'peine'],
  },
  claim: { anneaux: 'La moitié ment ? Je reconnais mon public.', lanternes: 'Mon souffle est légendaire. Demande à n’importe quelle bougie.', bras: 'Interdit de rire ? Contre moi ? C’est cruel.' },
  tease: ['C’était quoi ? Non, vraiment. C’était quoi ?', 'Tu veux que je me retourne ? Je peux me retourner.', 'Splendide. Raté, mais splendide.'],
  grudge: ['Mouais.', 'Refais-le. Non. Ne le refais pas.', 'C’est mon style, ça. Tu me copies.', 'J’ai vu. J’ai fait semblant de ne pas voir, mais j’ai vu.'],
  gloat: ['Et sans me décoiffer !', 'Je dédie ce point à moi.', 'Tu peux pleurer un peu. Pour l’ambiance.'],
  excuse: [['C’était voulu.', 'ruse'], 'J’ai pensé à un canard.', 'Quelque chose m’a regardé de travers.', ['Je prends de l’élan. Beaucoup d’élan.', 'ruse']],
  slipped: ['Et personne n’a rien vu. C’est triste, l’art.', 'Je l’avais annoncé, en plus. Je l’avais annoncé !'],
  wrong: [['Là, non ! Là, j’étais pur comme une théière !', 'colère'], ['Tu m’accuses pile les fois où je suis gentil.', 'peine']],
  slow: ['Préviens-moi quand tu commences. Je vais vieillir un peu.', 'Je connais une statue qui joue plus vite.'],
  got: {
    anneaux: [['Une canne ? Où ça ? C’est un bras. Très mince.', 'ruse'], ['D’accord, une canne. Mais tu as vu le geste ?', 'joie']],
    lanternes: [['C’est une ficelle de secours. Au cas où le ciel lâche.', 'ruse'], ['Elle m’a demandé de lui tenir la main. Je suis galant.', 'ruse']],
    bras: [['C’est une brique. Elle voulait participer.', 'ruse'], ['Encore elle. C’est la seule ici qui croie en moi.', 'peine']],
  },
  proof: { montre: ['Allez-y, regardez. C’est de la belle triche. Faite à la main.', 'colère'], rend: ['Tu ne cries pas ? Crie. On a l’air de deux amis.', 'doute'], garde: ['Rends-moi ça. C’est une pièce unique.', 'colère'] },
  quits: ['Stop. J’allais tricher. Tu m’avais rendu {chose} sans rien dire. Je déteste ça. On est quittes.', 'colère'],
  filch: ['C’est {chose} ! Bien joué. Je suis furieux. Bien joué.', 'colère'],
  swap: {
    offer: ['Je mène. Largement. On échange nos points ? C’est mon côté généreux. Il est à gauche.', 'ruse'],
    lu: [['Ce panneau est jaloux.', 'colère'], ['Tu vois, je mène. Je ne mentais même pas. Je vieillis.', 'doute']],
    cede: [['Accepté ! Attends. Tu avais plus que moi. Reprends ça. Reprends ça tout de suite !', 'colère'], ['Quoi ? Non ! On refuse, normalement ! Par politesse !', 'peur']],
    bluffe: ['Je mène. Arrête. J’ai de très beaux yeux, il n’y a rien dedans.', 'peur'],
  },
  crow: ['Victoire ! Une fleur ? Une statue ? Un beignet ?', 'Encore ! Quelqu’un note ? Toi, tu notes ? Note !'],
  sore: [['Le premier, je l’offre. C’est de l’éducation.', 'ruse'], ['Deux. Je te prépare une remontée qu’on racontera aux enfants.', 'doute'], ['Trois. Bon. Il paraît que perdre, c’est bon pour les cheveux.', 'peine']],
  poli: ['« Joli coup. Sincèrement. »', '« Après toi. »', '« Tu as bonne mine. »', '« Content que tu sois là. »'],
  rude: ['« Tu joues comme une chaise. »', '« Pousse-toi, j’arrive. »', '« Va t’asseoir, j’ai fini. »', '« Dors, je m’occupe de tout. »'],
  jokes: [
    { text: 'Un canard et moi, on fait la course. Il gagne. C’est tout. C’est une histoire vraie, et je vais bien.', stay: 'Penser à un mur.', lose: ['Voir le canard à l’arrivée.', 'Le croire quand il dit qu’il va bien.'] },
    { text: 'Mon oncle chante. Les voisins ont déménagé. Après, c’est la rivière.', stay: 'Penser à une bassine.', lose: ['Voir la rivière et ses valises.', 'Imaginer le refrain.'] },
    { text: 'Je suis resté enfermé une heure. La porte disait « tirez ». Je ne reçois d’ordres de personne.', stay: 'Penser à du riz. Nature.', lose: ['Le voir pousser.', 'Se demander qui l’a sorti de là.'] },
  ],
  laughed: [['Ah ! Tu as ri ! Celui-là, il est à moi, je le garde !', 'joie'], ['Et de deux. Je commence une collection.', 'joie']],
  straight: [['Rien ? C’est de la pierre, dessous ? Moi, j’aurais ri.', 'doute'], ['Rien. Je connais un canard qui rit plus que ça.', 'peine']],
  cracked: ['Non, non, non… ah ah ah ! Pas devant les gens !', 'joie'], stony: ['Je ris à l’intérieur. C’est plus chic.', 'calme'],
  stake: { what: 'ses revanches, toutes', say: ['Je mets toutes mes revanches. Tu gagnes, je ne t’en demande plus jamais.', 'colère'], paid: ['Plus de revanche. C’est fini. Dis. Demain, tu fais quoi ?', 'doute'] },
  recount: ['Recomptez. Avec le cœur.', 'colère'],
  foot: ['Toi. Je te reconnais. L’autre fois, ça ne t’a pas suffi ?', 'peur'],
  gift: { garde: ['Ah non. Non ! Bon. Un soir. Il dort dehors. Il dort dans l’entrée. Il dort où il veut.', 'joie'], partage: ['Un jour sur deux. Ça nous oblige à nous revoir. C’est bien calculé, de la part du canard.', 'joie'] },
  end: { doux: ['Ne dis à personne que c’était une bonne journée. J’ai une réputation.', 'joie'], dur: ['Tu as gagné. Savoure. Moi, je vais bouder avec élégance.', 'colère'] },
  gagne: [['J’ai gagné ! Dis-le plus fort. Dis-le à la dame, là-bas.', 'joie'], ['Tu pouvais la rejouer, et tu m’as laissé ça. Ne recommence pas.', 'doute']],
}
// The story has two fairs with him in it. The last one comes after the end: either
// everything has come back to him, or he has never seen the hero before.
export default (save) => {
  if (!save || !check(save, { flag: 'coeur.fin' })) return takeru
  const knows = check(save, { all: [{ not: { is: ['coeur.fin', 'porter'] } }, { any: [{ is: ['coeur.fin', 'rompre'] }, { flag: 'liens.takeru.retour' }] }] })
  return knows ? friend : stranger
}
