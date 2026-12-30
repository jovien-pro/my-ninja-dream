// Takeru again, at the last fair of the story. By then the hero has either come back
// into his memory, or is a stranger who knows him too well. Same man, same style, no
// line of the first fair. Wants the afternoon to last, and calls that a rematch.
const later = {
  tone: {
    calme: ['Trois fois que je te cherche, et tu es déjà là. C’est déstabilisant.', 'doute'],
    vexe: ['Tu mords, aujourd’hui. Continue. Les gens sont venus pour ça.', 'colère'],
    flatte: ['Encore un mot gentil et je tombe dans la foule. Exprès.', 'joie'],
  },
  recall: {
    vu: ['Tu as vu tout de suite. Les autres mettent une heure. C’est vexant, pour la qualité.', 'colère'],
    aveugle: ['J’ai triché devant toi, lentement, avec les deux mains. Rien. Tu penses à quoi ?', 'peine'],
    tort: ['J’étais honnête. J’étais même beau. Il n’y a pas de justice, dans cette fête.', 'colère'],
    montre: ['Tu as levé {chose} comme un trophée. Des gens ont demandé le prix.', 'peine'],
  },
  claim: { anneaux: 'Une moitié ment, et c’est moi qu’on surveille ?', lanternes: 'Je souffle doucement. Sinon, il faudrait reconstruire.', bras: 'Interdit de rire. J’ai répété devant une poule.' },
  tease: ['Je n’ai rien dit. J’ai pensé très fort.', 'Il est parti où, celui-là ? Il avait un rendez-vous ?', 'On raconte que tu joues bien. On raconte beaucoup de choses.'],
  grudge: ['D’accord. Celui-là, oui.', 'Tu t’entraînes en cachette ? C’est sale.', 'Je n’ai pas vu. Je me recoiffais.', 'Bien. C’est tout. Bien. N’insiste pas.'],
  gloat: ['Un point pour la beauté.', 'Même mon ombre était bien placée.', 'Applaudis. Discrètement. Avec les yeux.'],
  excuse: ['On m’a bousculé. C’était moi.', 'Une mouche m’a demandé un autographe.', 'C’était mon mauvais bras. J’en ai deux.', ['Je l’ai laissé passer. Par politesse.', 'ruse']],
  slipped: ['Sous ton nez. Il est très bien, ton nez.', 'Je triche de mieux en mieux. J’ai un excellent professeur. C’est moi.'],
  wrong: [['Honnête ! J’étais honnête ! Regarde, j’en tremble !', 'colère'], ['Un jour, je serai gentil exprès, pour me venger.', 'peine']],
  slow: ['Prends ton temps. J’ai repoussé ma vieillesse.', 'Il y a un escargot, là, qui me regarde avec espoir.'],
  got: {
    anneaux: [['C’est une canne. C’est pour m’appuyer. Je me sens très fatigué.', 'ruse'], ['Elle rentre dans ma manche. Toute. Admire au moins ça.', 'joie']],
    lanternes: [['Cette ficelle me suit depuis ce matin.', 'ruse'], ['Je la promène. Elle a besoin d’air.', 'ruse']],
    bras: [['La brique ? C’est mon porte-bonheur. Il pèse deux kilos.', 'ruse'], ['Je l’ai appelée Modestie. Elle est lourde à porter.', 'peine']],
  },
  proof: { montre: ['Plus haut. De derrière, on voit mal le travail.', 'colère'], rend: ['Dis quelque chose. Le silence, c’est déloyal.', 'doute'], garde: ['Dans ta poche ? À côté de quoi ? Il y a des choses à moi, là-dedans ?', 'colère'] },
  quits: ['Attends. J’allais tricher. Tu m’avais rendu {chose} sans un mot, et ça me gratte. On est quittes.', 'colère'],
  filch: ['C’est {chose} ! Après tout ce qu’on a vécu !', 'colère'],
  swap: {
    offer: ['On échange nos points ? Je n’ai pas regardé le panneau. Je pense à ton bien.', 'ruse'],
    lu: [['Qui a mis un panneau là ? Il bouche la vue.', 'colère'], ['Ah. Je mène. Je retire ma gentillesse.', 'ruse']],
    cede: [['Tu donnes, comme ça, sans crier ? Reprends. J’en ai des frissons.', 'doute'], ['Tu prends ? On avait dit qu’on refusait ! Je ne l’ai pas dit, mais ça s’entendait !', 'peur']],
    bluffe: ['Je mène. Ne me regarde pas comme quelqu’un qui sait. Je déteste les gens qui savent.', 'peur'],
  },
  crow: ['Gagné ! Prévenez ma statue !', 'Encore gagné. Il me faut un deuxième salut. J’ai usé le premier.'],
  sore: [['Perdu. C’est pour te laisser de la place dans le cadre.', 'ruse'], ['Deux. Tu pourrais faire semblant de transpirer.', 'doute'], ['Trois. J’aimerais écrire à quelqu’un. On écrit à qui, pour ça ?', 'peine']],
  poli: ['« Tu n’as pas froid ? »', '« Prends ma place, on voit mieux. »', '« C’est une belle journée, avec toi. »', '« Reste. Il y a des beignets. »'],
  rude: ['« Tu respires trop fort. »', '« Même ton ombre s’ennuie. »', '« Recule, tu gâches ma lumière. »', '« On m’attend. Perds vite. »'],
  jokes: [
    { text: 'Un arbre me regarde. Je le regarde. Il perd ses feuilles. J’ai gagné.', stay: 'Penser à un caillou.', lose: ['Voir la tête de l’arbre.', 'Se demander combien de mois ça a pris.'] },
    { text: 'J’ai posé trois jours pour un sculpteur. À la fin, il a fait un pot. Un beau pot.', stay: 'Penser à de la terre. Sèche.', lose: ['Chercher la ressemblance.', 'Demander où sont les anses.'] },
    { text: 'J’ai prêté un parapluie à un poisson. Il me l’a rendu. Il m’a dit : « Ça va, je me débrouille. »', stay: 'Penser à une marche d’escalier.', lose: ['Voir le poisson sous l’averse.', 'Refaire la voix du poisson.'] },
  ],
  laughed: [['Je l’ai vu, ce sourire. Il est sorti. Il ne rentrera plus.', 'joie'], ['Encore ! J’arrête les combats. Je fais les mariages.', 'joie']],
  straight: [['Rien ? Je l’ai racontée à un mur, hier. Il s’est fendu.', 'doute'], ['Un visage pareil, c’est du marbre. Je connais un sculpteur.', 'peine']],
  cracked: ['Non ! Arrête ! Ah ah ah ! Je vais devoir me recoiffer !', 'joie'], stony: ['Elle m’a fait rire, quand j’étais jeune. Hier.', 'calme'],
  recount: ['Recomptez. Et ajoutez l’élégance.', 'colère'],
  foot: ['Assis. Sur moi. Tu gagnes des courses, et maintenant tu gagnes des pieds.', 'peur'],
  gift: { garde: ['Il m’a choisi. Moi. Écrivez-le quelque part. En grand.', 'joie'], partage: ['Un jour sur deux, et pendant combien de temps ? Longtemps ? D’accord. Longtemps.', 'joie'] },
  gagne: [['J’ai gagné, et tu souris. Arrête. Ça gâche.', 'doute'], ['On ne m’avait jamais laissé gagner. C’est très mauvais. Refais-le.', 'joie']],
}

// Everything has come back to him.
export const friend = {
  ...later,
  open: [['Aujourd’hui, je ne triche pas. C’est ma nouvelle triche.', 'ruse'], ['S’il y a un canard là-dessous, je ne dis rien. J’ai grandi.', 'doute']],
  talks: [
    {
      text: 'Tu te souviens de l’autre fête ? Moi, oui. Maintenant, oui.', mood: 'doute',
      calme: ['Tu parlais, et tu t’es arrêté.', 'J’ai arrêté de parler ? Moi ? Ça devait être grave.', 'peine'],
      vexe: ['J’ai eu le temps de t’oublier aussi.', 'C’est petit. C’est mérité, et c’est petit. Joue.', 'peine'],
      flatte: ['Tu m’as manqué. Un peu.', 'Un peu ? Un peu comment ? Montre avec les doigts.', 'joie'],
    },
    {
      text: 'J’ai toujours mon sifflet. Le canard. Je n’ai jamais soufflé dedans. Enfin, une fois.', mood: 'doute',
      calme: ['J’arrivais.', 'Personne n’a rien entendu, il faisait nuit. Tu arrivais ?', 'peine'],
      vexe: ['C’était donc toi, ce bruit.', 'C’était un très beau bruit ! On aurait dit mon oncle !', 'colère'],
      flatte: ['J’ai l’autre. Je le garde.', 'Bien. Ne le perds pas. Enfin, fais comme tu veux. Ne le perds pas.', 'joie'],
    },
    {
      text: 'L’autre fois, j’avais un truc à te dire. J’en ai trouvé un autre.', mood: 'ruse',
      calme: ['Je t’écoute.', 'Tu lances de travers depuis qu’on t’applaudit. Voilà. C’était ça. Joue.', 'ruse'],
      vexe: ['Garde-le, celui-là.', 'Je le garde. Il est trop gentil. Il te ferait rater.', 'colère'],
      flatte: ['Dis-le devant tout le monde.', 'Devant tout le monde, je dis que tu triches. Après, je dirai que non.', 'joie'],
    },
  ],
  stake: { what: 'sa version des faits', say: ['Je mets ma version des faits. Tu gagnes, et c’est toi qui racontes aujourd’hui.', 'colère'], paid: ['Vas-y, raconte. Je te préviens : dans ma tête, je corrige.', 'joie'] },
  end: { doux: ['File. On va te chercher partout. Je garde ta place.', 'joie'], dur: ['Bien joué. C’est tout ce que tu auras. Garde-le au sec.', 'colère'] },
}

// Nothing has. He is kind to a stranger, and does not know why it is so easy.
export const stranger = {
  ...later,
  open: [['Je préviens tout le monde : je triche. On se connaît ? Non ? Dommage pour toi.', 'ruse'], ['Si c’est un canard, je m’en vais. Ça n’a aucun rapport avec un canard.', 'peur']],
  talks: [
    {
      text: 'Ta tête me dit quelque chose. Elle me dit que tu vas perdre.', mood: 'ruse',
      calme: ['On en reparle après.', 'Après quoi ? Tu parles comme quelqu’un qui a l’habitude.', 'doute'],
      vexe: ['C’est ce que tu dis toujours.', 'Toujours ? Depuis ce matin, tu veux dire ?', 'doute'],
      flatte: ['La tienne, on ne l’oublie pas.', 'C’est la plus belle du marché. J’ai fait le tour.', 'joie'],
    },
    {
      text: 'Tu tiens ta main comme moi. C’est moi qui t’ai appris ? Je plaisante.', mood: 'ruse',
      calme: ['Je t’ai regardé faire.', 'Depuis combien de temps ? Non. Ne réponds pas. Joue.', 'doute'],
      vexe: ['On m’a dit de ne surtout pas faire comme toi.', 'Qui ça, on ? Je vais lui parler, moi, à on.', 'colère'],
      flatte: ['Un peu, oui.', 'Ça m’étonne. Je m’en souviendrais. J’aurais demandé une statue.', 'peine'],
    },
    {
      text: 'C’est bizarre. Je n’ai pas envie que ça finisse. D’habitude, les gens m’ennuient.', mood: 'doute',
      calme: ['On pourra rejouer.', 'On pourra. Voilà. C’est simple, avec toi.', 'calme'],
      vexe: ['Tu dis ça parce que tu perds.', 'Je perds très bien ! Demande à n’importe qui ! Demande à… à qui ?', 'colère'],
      flatte: ['Moi non plus.', 'Ne dis pas ça pendant que je vise.', 'peur'],
    },
  ],
  stake: { what: 'un après-midi, en entier', say: ['Je mets mon après-midi. Tu gagnes, je te le donne en entier.', 'ruse'], paid: ['Un après-midi, donc. Il est à toi. D’habitude, tu fais quoi, avec les gens ?', 'doute'] },
  end: { doux: ['On remet ça quand tu veux. J’allais dire « comme d’habitude ». Ça n’a pas de sens.', 'doute'], dur: ['Bien joué. Je retiendrai ta tête. C’est une menace.', 'colère'] },
}
