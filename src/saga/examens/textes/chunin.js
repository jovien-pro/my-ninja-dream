import { talks as stade, foes as combats } from '../../content/coeur/stade.js'
// L'examen Chûnin, « Ce qui manquera ».
//
// Règle donnée la veille par Yorie : voler, cette nuit, ce qui manque au conseil,
// et le garder sur soi jusqu'au verdict.
//
// Faits lus : yorie.regle, tane.nuit, coeur.encrier, et ceux du Genin.
// Faits laissés :
//   chunin.pied     comment le héros est entré dans la tour : manque, douze, dernier
//   chunin.corde    qui a tenu la corde la deuxième fois : takeru, rino
//   chunin.quart    l'épaule choisie pour dormir : takeru, rino, setsu
//   chunin.veillee  ce qu'on a fait aux rivaux endormis : couvert, pris, rien
//   chunin.col      les prénoms appris au col, dans l'ordre : tomoe shinta ryota ginji
//   chunin.camp     l'écharpe de celui qu'on visait quand le cor a sonné : brique, indigo
// La table du conseil a douze places. Personne ne dit à qui est la douzième.

const T = 'examen.takeru', I = 'examen.isao', S = 'examen.setsu', Y = 'examen.yuzu', B = 'examen.gonta', J = 'examen.jubei', N = 'examen.nene', O = 'examen.nono', C = 'examen.ritsu', Q = 'rino', X = 'examen.voix', A = 'coeur.tane'
const M = 'coeur.tomoe', R = 'coeur.ryota', H = 'examen.shinta', G = 'examen.ginji', K = 'examen.kenta', L = 'examen.kenta2'
// Au stade : l'arbitre, et le Kenta qui n'est pas en face. 'K' et 'A' : celui d'en face, et l'autre.
const W = 'yorie', A2 = 'A'

// Les deux dernières manches jouent des scènes de l'histoire (content/coeur/stade.js) :
// les phrases viennent de là-bas, jamais recopiées. Une manche dit [qui, texte, humeur].
const corps = { takeru: T, isao: I }
const scene = (id, noeud) => stade[id].nodes[noeud].say.map(([who, text, o = {}]) => [corps[who] ?? who, text, o.mood ?? 'calme', o.if])
// Certaines phrases ne se disent que selon la soirée qu'on a eue. `fait` : ce qu'on sait d'elle.
const parle = (id, tenue) => ({ who: I, start: 'a', nodes: { a: { say: stade[id].nodes.a.say.filter(([, , o = {}]) => !o.if || o.if.is?.[1] === tenue).map(([who, text, { if: _, ...o } = {}]) => [corps[who] ?? who, text, o]) } } })
export const selon = (phrases, fait) => phrases.filter(([, , , si]) => !si || (si.is ? fait(si.is[0]) === si.is[1] : si.flag ? fait(si.flag) != null : si.not ? fait(si.not) == null : true))
const choix = (id, noeud = 'a') => Object.fromEntries(stade[id].nodes[noeud].pick.map((p) => [p.to, p.text]))

export const people = {
  // Dans le noir, on ne sait pas toujours qui parle.
  'examen.voix': { name: 'Quelqu’un', role: 'Une voix dans le noir', body: { kind: 2, seed: 7 }, voice: 'Celle de n’importe lequel des douze.' },
  // Ceux d'en face, au col. Tomoe et Ryôta ont leur fiche dans l'histoire.
  'examen.shinta': { name: 'Shinta', role: 'Candidat d’en face', body: { look: 'examen.shinta' }, voice: 'Rit d’abord, cherche la raison après. Ment pour rien, et le reconnaît aussitôt.' },
  'examen.ginji': { name: 'Ginji', role: 'Candidat d’en face', body: { look: 'examen.ginji' }, voice: 'Un mot, quand il n’y a pas moyen de faire sans.' },
  'examen.kenta': { name: 'Kenta', role: 'Candidat d’en face, écharpe brique', body: { look: 'examen.kenta' }, voice: 'Sérieux, pressé, agacé qu’on rie de son prénom.' },
  'examen.kenta2': { name: 'Kenta', role: 'Candidat prêté à ceux d’en face, écharpe indigo', body: { look: 'examen.kenta2' }, voice: 'Bon public. Trouve que six Kenta dans une rue, c’est plutôt pratique.' },
}

export const talks = {
  // Au milieu du duel contre Isao, selon ce qu'on lui a dit avant de commencer.
  ...Object.fromEntries(['mal', 'franc', 'perds'].map((t) => ['examens.isao.' + t, parle('coeur.isao.moitie', t)])),
  // ------------------------------------------------- Deux heures du matin
  'examens.chunin.pied': { who: J, start: 'a', nodes: {
    a: {
      say: [
        [J, 'Une équipe, c’est trois. Article un. On l’a réécrit deux fois, et c’est resté trois.', { shot: 'wide' }],
        [C, 'Tu entends, Capitaine ? On est trois. Le troisième n’est pas encore sorti.', { mood: 'joie' }],
        [S, 'Nous avons trouvé l’échelle hier. Nous ne pensions pas que tout le monde l’avait trouvée hier.', { mood: 'doute' }],
        [T, 'Moi, c’était avant-hier. J’ai rien dit, par politesse.', { mood: 'ruse' }],
        [Q, 'Avant-hier, tu dormais dans une charrette.'],
        [I, 'Je ne suis pas là. Je mange une poire sur une marche, et je ne suis pas là.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Qu’est-ce qui manque au conseil, d’après toi ?', to: 'manque', do: { set: ['chunin.pied', 'manque'] } },
        { text: '[Compter tout le monde]', to: 'douze', do: { set: ['chunin.pied', 'douze'] } },
        { text: 'Le dernier en haut tient la corde.', to: 'dernier', do: { set: ['chunin.pied', 'dernier'] } },
      ],
    },
    manque: { say: [
      [T, 'Quelque chose de gros. On ne réveille pas trois équipes pour une cuillère.', { mood: 'ruse' }],
      [Q, 'Ma mère a réveillé la rue entière pour une cuillère.'],
    ], to: 'barreaux' },
    douze: { say: [
      [Y, 'Douze. J’ai compté la poule. Et l’œuf, parce qu’il a insisté.'],
      [C, 'Il ne parle pas encore. Il regarde.', { mood: 'joie' }],
      [Y, 'Vous êtes le douzième. Ou la première personne. Cela dépend par où on commence.'],
    ], to: 'barreaux' },
    dernier: { say: [
      [T, 'Le dernier en haut, c’est toujours celui qui l’a dit.', { mood: 'joie' }],
      [B, 'Je veux bien être le dernier en bas.', { mood: 'peur' }],
    ], to: 'barreaux' },
    barreaux: { say: [
      [J, 'Les barreaux neufs ne disent rien. Les vieux grincent. Un sur deux, toujours du même pied.', { shot: 'close' }],
      [B, 'Lequel ?', { mood: 'peur' }],
      [J, 'Le bon.'],
    ] },
  } },

  // ------------------------------------------------ Celui qui descend, après
  'examens.chunin.atoi': { who: T, start: 'a', nodes: {
    a: {
      say: [
        [T, 'Voilà. Une chaise. Il leur manque une chaise, maintenant.', { mood: 'joie', shot: 'close' }],
        [Q, 'Il leur manque une chaise parce que tu l’as prise.', { mood: 'doute' }],
        [T, 'C’est ce que je dis. Elle est à moi. Je ne la lâche pas, donc je ne descends plus.'],
        [Q, 'Onze places avec des lunettes, de la laine, des dés. Et une avec rien.', { shot: 'close' }],
        [Q, 'Dessus, une assiette. Quelqu’un vient d’y manger.', { mood: 'doute', shot: 'close' }],
        [Q, 'Il faut quelqu’un pour descendre. Moi, je sais tourner une manivelle.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Tourne doucement.', to: 'doux', do: { set: ['chunin.corde', 'rino'] } },
        { text: 'Takeru, c’est toi qui tiens la corde.', to: 'takeru', do: { set: ['chunin.corde', 'takeru'] } },
      ],
    },
    doux: { say: [[Q, 'Je tourne juste. Doucement, c’est pour les gens qui hésitent.', { mood: 'ruse' }]] },
    takeru: { say: [
      [T, 'D’une main, alors. L’autre est sur la chaise.', { mood: 'joie' }],
      [Q, 'Deux mains, Takeru. Assieds-toi dessus, si tu as peur qu’on te la vole.'],
    ] },
  } },
}

// La seconde partie, sur le sable du stade.
export const foes = {
  // Le même que dans l'histoire, avec le corps qu'il a pendant l'examen.
  'examens.isao': { name: combats['coeur.isao'].name, role: 'Maître de l’école', school: 'master', level: combats['coeur.isao'].level, boss: true, person: I, guardian: 'isao' },
  'examens.tomoe': { name: 'Tomoe', role: 'Candidate d’en face', school: 'traveller', level: 5, person: 'coeur.tomoe', bulk: 3.8, fury: 0.42, logs: 0 },
}

export const cris = {
  // Pas de sous-titre ici : ce sont des gens qui chuchotent au plafond.
  pince: {
    gestes: { hisse: 'Te hisser', avance: 'Avancer', redresse: 'maintenu : te redresser', devide: 'Tirer la corde', passe: 'La passer autour de toi', serre: 'Serrer le nœud', rino: 'Donner la corde à Rinô', takeru: 'Donner la corde à Takeru' },
    buts: { monte: 'Grimpe. Une main, puis l’autre.', poutre: 'Rejoins le treuil par la poutre.', devide: 'Récupère la corde. Takeru est au bout.', noeud: 'Cette corde ne doit pas traîner.', choix: 'Qui tiendra la corde ?' },
    lampes: [Q, 'Elle éteint les fenêtres. Ici, elle laisse. Elle dit que le conseil a peur du noir.'],
    poutres: [[S, 'Pardon.'], [J, 'Je vous en prie. Poutre de l’année du dégel. Elle penche à gauche.'], [B, 'Je ne regarde pas. Vous me direz quand c’est fini.']],
    apprend: ['Descends-moi. J’ai une réputation, là-haut et en bas.', 'Tu tournes, moi j’attrape. Lâche la manivelle quand j’y suis.'],
    descend: ['Doucement.', 'Encore. J’ai dit encore.', 'Je sens la cire. C’est bon signe.', 'Plus bas. Je touche presque un ancêtre.'],
    balance: ['Attends que je m’arrête.', 'Je balance. C’est toi, ou c’est moi ?', 'Mon estomac arrive. Il est en retard.'],
    rien: ['J’ai attrapé de l’air. Il est frais.', 'Presque. Dans ma famille, on dit presque.', 'Trop à côté. Je dis ça pour toi.', 'Remonte. On va dire que je visitais.'],
    table: ['C’était la table. Elle te salue.', 'Mon genou a signé un registre.', 'Ça, c’était mon nez.'],
    coussin: ['Je l’ai. C’est mou. Ça ne manque à personne, ça s’écrase.', 'Bon. Plus gros. La chaise de la doyenne, au bout.'],
    chaise: ['Je l’ai. Elle m’a aussi. Monte.', 'Elle est lourde. C’est une chaise qui a des opinions.'],
    laine: [Q, 'La laine. Takeru. Tu as pris la laine avec.'],
    noeud: [['Pardon.', 'Non, c’est moi.'], ['Vous permettez ?', 'Après vous.'], ['On se connaît, je crois.', 'De vue. À l’endroit.']],
    chut: ['Les tasses bougent. Arrête de respirer par les coudes.', 'Tu as fait trembler une lampe. Elle va croire à une visite.'],
    sosie: [O, 'On est deux. Depuis toujours. Tu n’avais pas demandé.'],
    // La corde se coince : il reste où il est, et il devient un meuble.
    meuble: [[Q, 'La corde est coincée. Fais quelque chose qui ne bouge pas.'], [T, 'Un meuble. Je sais faire meuble.', 'peur']],
    repart: [T, 'C’est le sien. Il sent la soupe. Je le garde pour la mission, c’est tout.'],
    pied: ['Attends. Je l’amène avec le pied. Ne regarde pas mon pied.', 'Il vient. Il est timide, il vient.'],
    pied2: ['Avec le bout du pied. Voilà. Elle glisse.'],
    donne: [Q, 'Donne-moi la manivelle. Regarde mes mains. Non, regarde la corde.'],
    donne2: [Q, 'Ne fais plus rien. Je te pose dessus, comme une théière.'],
    rivaux: {
      [Y]: ['Quarante-deux secondes de corde. À gauche. Votre autre gauche.', 'Je l’ai. Le sablier des débats. Il est réglé trop long.'],
      [N]: ['Oui, oui, je l’ai. Quoi ?', 'On l’a. Le marteau des débats. Moi le manche, elle le reste.'],
      [C]: ['Vas-y, Capitaine. Dignement.', 'Elle s’est assise dessus. On prend le coussin et elle.'],
    },
    tane: {
      nez: ['Pfrrrt.', 'Pfrrt. Pfrrrt.'],
      nez2: ['Pfrrrt. Et l’autre. Pfrrt.', 'Pfrrt. Il est propre, celui-là. Il l’était.'],
      vide: ['Personne. Huit ans que je le dis.', 'Quelle tour vide. On s’entend moucher.', 'Bonsoir la table. Bonsoir les chaises. Tiens. Les chaises.'],
      haut: ['Des chauves-souris. Grandes. Je n’ai rien vu.', 'Ça grince. C’est le bois qui pense.'],
      manteau: ['Encore lui. Je ne me souvenais pas des oreilles.', 'Celui-là, je crois qu’il respire. Je vais fermer les yeux jusqu’à dix. Un.'],
      patere: ['Il a grandi, ce portemanteau.', 'Et il grelotte. Tiens. Tu me le rendras en mars.'],
      vent: ['Le vent, le vent. Il rentre ses chaises, le vent.', 'Encore le vent. Je ne monte plus pour du vent.'],
      lampes: ['Une. On n’éclaire pas une table qui dort.', 'Et une. Et une.', 'Onze.', 'Et celle de personne.'],
    },
    prevenus: ['Elle monte. Plus un geste.', 'C’est elle. On remonte et on ne bouge plus.'],
    rino: ['Un pas à gauche. J’ai dit un pas.', 'À droite. Non. Ta droite de quand tu es debout.', 'Stop. Laisse-toi finir de balancer.', 'Encore un mètre. Tends les bras, pas les idées.'],
    citron: [['hero', 'Trois rondelles de citron. Elles sont encore mouillées.'], [Q, 'Alors quelqu’un vient de finir. Donne. Celle-là, elle est à moi. J’ai une question à lui poser.']],
    coince: [Q, 'Ça coince. Ne bouge plus. Elle est là.'],
    eternue: [B, 'Atch'],
    glisse: [Q, 'Oh non.'],
  },
  tatons: {
    gestes: { compte: 'Tourner la lumière', tourne: 'Éclairer qui parle', souffle: 'Souffler l’encre' },
    buts: { compte: 'Fais le tour de la table avec la lumière. Compte.', douze: 'Une table complète.' },
    chute: [[X, 'Personne ne bouge.'], [X, 'Qui a dit ça ?'], [X, 'Moi. J’ai pas bougé.'], [X, 'Alors c’est à qui, ce coude ?']],
    apprend: [Q, 'Avance avec les mains. La table fait tout le tour. Cherche une place qui n’est à personne.'],
    paume: [Q, 'Pose la paume, bien à plat. On sent plus loin.'],
    plaque: ['Un nom, en relief. Quelqu’un s’assoit ici.', 'Encore un nom. Celui-là est gravé deux fois.', 'Un nom. Les lettres sont usées par une manche.'],
    // Rencontres : la première phrase vient d'une voix, la suite de la personne.
    gonta: [[X, 'Ça, c’est du pain.'], ['hero', 'C’est tiède.'], [B, 'Alors c’est moi. Pardon. Le pain est à côté.']],
    jubei: [[X, 'C’est mon nez.'], ['hero', 'Pardon.'], [J, 'Il n’y a pas de mal. Il a vu pire. Continuez à gauche.']],
    poule: [['hero', 'Une plume. Un plumeau ?'], [X, 'Cot.'], [C, 'Elle préfère qu’on demande avant.']],
    nene: [[X, 'Oui, oui, c’est ma main.'], ['hero', 'La gauche ?'], [N, 'J’en ai une seule. Enfin. Une gauche.']],
    nono: [[X, 'Oui, oui, c’est ma main.'], ['hero', 'Encore la gauche ?'], [O, 'Je l’ai déplacée.']],
    takeru: [[X, 'Doucement. C’est mes cheveux, ça se coiffe pas tout seul.'], ['hero', 'Tu es assis sur quoi ?'], [T, 'Sur ma chaise. J’ai trouvé un trou à sa taille. Pratique.']],
    vide: [[ 'hero', 'Pas de nom. Deux trous de vis, et du bois tout lisse.'], [Q, 'La tasse ?'], ['hero', 'Tiède.'], [Q, 'Il y a quelqu’un, ici. Enfin. Il y a eu.']],
    sec: ['Cloc. Sec.', 'Cloc. Vide depuis des années.', 'Cloc. Il y a une mouche dedans. Il y a eu.'],
    lourd: [['hero', 'Celui-là pèse.'], [Q, 'Penche-le. Doucement.']],
    lueur: [[X, 'Oh.'], [X, 'C’est quoi, cette lumière ?'], [X, 'C’est bleu.'], [X, 'C’est à moi. J’ai rien vu, mais c’est à moi.']],
    dessous: [Q, 'Il y a un papier, dessous. Laisse. On ne retourne pas un encrier plein.'],
    // Une main se referme dans le noir, sur autre chose.
    rate: [[T, 'Je l’ai ! Non. C’est un nez. Je le connais.'], [Y, 'J’ai quatre doigts. Ce ne sont pas les miens.'], [S, 'Vous tenez ma manche.'], [B, 'J’ai trouvé un croûton. Ah. C’est le mien.'], [C, 'Tu l’as, Capitaine ? Elle dit que c’est moi.'], [N, 'Je l’ai. Je t’ai. Qui tu es ?']],
    glisse: [['hero', 'Il a glissé. Il est tout près.'], [X, 'C’était pas moi. J’ai rendu.']],
    encore: [Q, 'Plus de mains. Vas-y. Penche-le jusqu’au bout.'],
    tasse: ['Ça, c’était une tasse.', 'Encore une. Il en reste.', 'Tu les comptes, ou tu les casses ?'],
    chut: [X, 'Elle monte. Sous la table. Tous.'],
    tane: [[A, 'Pfrrrt.'], [A, 'Quelle tour vide.']],
    dessousTable: [[T, 'Quelqu’un est assis sur mon pied.'], [C, 'Elle s’excuse. Non. Elle ne s’excuse pas.']],
    douze: [[Y, 'Onze assis. Un debout, avec la lumière.'], [J, 'Douze.'], [C, 'L’œuf a pris la place sans nom. Il la garde au chaud.'], [S, 'Je n’avais jamais vu cette table complète.']],
    souffle: [A, 'Pfrrrt.'],
    cours: [X, 'Souffle !'],
  },
  // Trois personnes dans un manteau. Personne ne ment : on ne leur demande rien.
  monsieur: {
    gestes: { pousse: 'Pousser la porte', ouvre: 'Ouvrir le sac', tire: 'Tirer', porte: 'maintenu : te redresser', boutonne: 'Boutonner', droit: 'Retenir la pile', hoche: 'Hocher la tête', bas: 'maintenu : saluer jusqu’en bas', reste: 'maintenu : saluer, et rester en bas', salue: 'maintenu : saluer', bonsoir: 'Saluer', glisse: 'Te glisser', tend: 'maintenu : tendre les bras', pose: 'Poser le bol', ecarte: 'Écarter le drap', debout: 'Te relever', leve: 'maintenu : tirer le drap', souleve: 'Soulever le drap', etends: 'Étendre un drap', pince: 'Pincer' },
    buts: { fouille: 'Une blouse, dans le sac. Elle est longue.', dessous: 'Tu fais les jambes. Porte-les tous les deux.', vue: 'Retiens la pile. Un monsieur ne penche pas.', sous: 'Sors des draps.', mur: 'Il y a quelque chose sous ce drap.', souche: 'Sous celui-là aussi.', corde: 'Ils étaient propres. Étends-les.' },
    penchez: [A, 'Vous penchez, docteur. C’est vous, ou c’est le plancher ?', 'doute'],
    serrure: [[Q, 'La serrure du troisième. Referme-la, doucement.'], [T, 'Elle s’est rouverte.'], [T, 'Laisse. C’est de naissance.']],
    blouse: [[Q, 'Elle est en bas de l’escalier. Il n’y a qu’une sortie, et c’est sa cuisine.'], ['hero', 'J’ai une blouse de soigneur, dans le sac.'], [Q, 'Elle est trop grande.'], [T, 'Pour une personne.', 'ruse']],
    rideau: [[T, 'Qui fait la tête ?'], [Q, 'Celui qui en a une.'], [T, 'Merci.'], [Q, 'Je n’ai pas dit laquelle.']],
    debout: [[T, 'Je vois très loin, d’ici.'], [Q, 'Marche lentement. Un monsieur n’est jamais pressé.']],
    porte: [Q, 'Porte basse. Salue-la, sinon elle te salue.'],
    passe: [['Elle ne m’a pas rendu mon salut.', 'Je commence à aimer les portes.'], ['Propre.', 'On a gardé le chapeau.']],
    linteau: ['Linteau.', 'Encore lui.', 'Bon. J’ai compris, je me baisse.'],
    penche: [[Q, 'Ça penche.'], [T, 'C’est le bâtiment.'], [Q, 'Arrête-toi. Laisse finir la chaise.'], [T, 'Je regarde un ancêtre de trop près.'], [Q, 'Mon coude et moi, on n’est plus d’accord.']],
    attend: [[Q, 'On y va, les jambes ?'], [T, 'Il réfléchit. C’est très docteur.']],
    chute: [[[X, 'C’est ma main.'], [X, 'C’est mon pied.'], [X, 'Alors à qui est ce genou ?'], [X, 'À la chaise.']], [[X, 'Qui respire dans mon oreille ?'], [X, 'C’est la tienne.']], [[X, 'Personne n’est mort ?'], [X, 'Parle pour ton chapeau.']]],
    craque: [A, 'La tour craque. Je raccompagne un craquement.'],
    remonte: [[Q, 'On recommence. En monsieur.'], [T, 'Elle est entière. Je parle de la chaise.'], [Q, 'Je garde une main au mur. Avance.']],
    // La rencontre, en haut de l'escalier.
    monte: [A, 'Il y a quelqu’un ?'],
    docteur: [A, 'C’est vous, docteur ?'],
    reponds: [Q, 'Dis quelque chose. Grave, et court.'],
    hum: [T, 'Hum.'],
    voix: [[A, 'Vous avez la voix prise. C’est l’escalier, il enrhume tout le monde.', 'peine'], [A, 'La tour est vide, docteur. Je le dis à tout le monde, et tout le monde est soulagé.']],
    salue: [Q, 'Elle attend un salut. Un vrai, jusqu’en bas.'],
    visite: [[A, 'Vous ne comptez pas, bien sûr. Un docteur, ce n’est pas quelqu’un. C’est une visite.', 'joie']],
    mouchoir: [[A, 'Regardez. Un propre. On me l’a donné à moi, sans que je demande.', 'joie'], [A, 'Regarder, docteur. Avec les yeux.', 'doute']],
    tasse: [[A, 'Quelqu’un tousse derrière les portes, la nuit. Je monte une tasse de plus. Il faudrait l’examiner, un jour.', 'doute']],
    suivez: [[A, 'Je vous éclaire. Attention à la septième marche, elle ment.']],
    septieme: [T, 'Sept.'],
    pieds: [[A, 'Vous avez de grandes jambes et de petits pieds, docteur.', 'doute'], [T, 'Hum.']],
    soupe: [[A, 'Je descends remettre la soupe. Prenez votre temps, vous êtes vieux.']],
    nez: [A, 'Pfrrrt.'],
    nez2: [A, 'Pfrrrt. Et l’autre. Pfrrt.'],
    // La galerie de la lune : un autre monsieur, très poli.
    encore: [[A, 'Encore vous, docteur ? Vous descendez vite, pour votre âge.'], [S, 'Hum.', 'ruse']],
    autre: [[T, 'Il y a un monsieur.'], [Q, 'Il y en a déjà un, c’est nous.'], [T, 'Un autre. Il a des cils.', 'doute']],
    bonsoir: [[S, 'Bonsoir, monsieur.'], [T, 'Bonsoir, monsieur. Vous montiez ?'], [S, 'Je descendais. Par le haut.'], [T, 'Après vous.'], [S, 'Je n’en ferai rien.', 'ruse']],
    regle: [Q, 'Salue, et reste en bas. Le premier qui se relève a perdu. C’est ça, la politesse.'],
    tiens: [['Pardon.', B], ['Dix-neuf secondes que vous êtes sur mes épaules.', Y], ['Je sens du pain. Ah non. C’est moi.', B]],
    ruse: [S, 'Voilà.'],
    gagne: [[S, 'Vous saluez très bien. Vous avez dû beaucoup vous excuser.'], [Y, 'Elle recule. Donc je recule.']],
    perd: [[T, 'Il a un dos, ce monsieur.'], [S, 'Vous vous êtes relevé. Je l’ai vu avec le front.', 'ruse']],
    atchoum: [B, 'Atch'],
    cede: [[S, 'Passez. J’insiste.'], [Y, 'Elle insiste. Moi, je fatigue.']],
    ventre: [[Q, 'Cette main compte mes doigts. Bonsoir, Yuzu.'], [Y, 'Cinq. C’est bien. Bonsoir, Rinô.'], [B, 'Moi, c’est les pieds. Bonsoir.', 'peur'], [S, 'Nous cherchions la sortie.', 'doute'], [T, 'Elle est de l’autre côté.'], [S, 'Alors nous ferons le tour.']],
    // Une porte que personne ne tient.
    merci: [[T, 'Merci.']],
    qui: [[Q, 'Tu as dit merci à qui ?'], [T, 'À celui qui tenait la porte.'], [Q, 'Personne ne tenait la porte.', 'doute'], [T, 'Alors il a de l’éducation.', 'ruse']],
    tousse: [X, 'Hm.'],
    // La loge.
    repete: [[A, 'Halte. Non. Bonsoir, halte.'], [A, 'Halte, vous avez dîné ? Voilà. C’est ferme, et c’est poli.', 'joie'], [A, 'Douze bols. Si je les attrape un jour, ils auront froid.']],
    tenez: [[A, 'Ah, docteur. Vous qui avez les bras longs, portez-moi celui-là au bout. Sans en perdre, il est compté.']],
    plein: [Q, 'Il est plein. Il est très plein. Doucement, les jambes.'],
    linge: [Q, 'Un fil à linge. Salue, et garde le bol droit.'],
    deborde: [[A, 'Elle déborde. Elle a toujours été généreuse. Je vous remets ça.'], [A, 'Vous tremblez, docteur. Vous devriez voir quelqu’un.', 'peine']],
    couvre: [Q, 'Je mets l’autre main dessus. Elle est chaude. Avance vite.'],
    pose: [[A, 'Celui-là, je ne sais jamais pour qui c’est. Je le remplis quand même.', 'peine'], [A, 'C’est toujours à ce bout-là qu’il fait froid.', 'doute']],
    derniere: [Q, 'La dernière porte. Elle a le dos tourné. Salue quand même.'],
    nuit: [A, 'Bonne nuit, docteur.'],
    nuit2: [T, 'Bonne nuit, madame.'],
    // Dehors.
    linges: [[X, 'On est dehors ?'], [X, 'On est dans des draps.'], [X, 'Des propres ?'], [X, 'Plus maintenant.']],
    chaise: [T, 'Elle, elle ne s’est pas plainte.', 'joie'],
    craie: [['hero', '« Refuge des fagots, sous le col. Gardez tout. »'], [Q, 'C’est écrit petit. Elle savait qu’on tomberait.']],
    isao: [[I, 'Je ne suis toujours pas là.', 'joie'], [I, 'Le verdict se rend là-haut, à la fin de la nuit, avec ceux d’en face.'], [I, 'Une fois par an, on se prête nos candidats. Deux coups de cor, et c’est l’heure.'], [T, 'Et la chaise ?'], [I, 'Tu sais lire. « Gardez tout. »', 'ruse'], [I, 'Prenez un manteau. Un chacun.']],
  },
  // Le refuge des fagots. On dort tous ensemble, et chacun garde son larcin.
  veillee: {
    arrive: [
      [J, 'Entrez, c’est ouvert. Vingt-six ans que je dors ici une fois par an. Tenez, je fais un trait.', 'joie'],
      [Y, 'Sept, une poule, un œuf, et vous trois. Treize tasses. Il y a une tasse de trop.', 'doute'],
      [S, 'Le règlement dit : « Gardez tout jusqu’au matin. » Il ne dit pas : « Laissez tout aux autres. »', 'ruse'],
      [Q, 'Un fil par larcin, et les trois fils à ton poignet. S’ils tirent, tu le sauras.'],
      [T, 'J’ai retourné les étagères. Des cuillers, de la farine, des pois. C’est presque un repas.', 'ruse'],
    ],
    gestes: { noue: 'Enrouler le fil', tire: 'Tirer sur les fils', pose: 'Poser ', ferme: 'maintenu : fermer les yeux', ficelle: 'Tirer la ficelle', epaule: 'Dormir sur cette épaule', ouvre: 'maintenu : garder un œil ouvert', borde: 'Poser une couverture', moufle: 'Enfiler ta moufle', sortir: 'Sortir' },
    buts: { noue: 'Trois larcins, trois fils. Enroule-les autour de ton poignet.', ferme: 'Le mur blanc. Ferme les yeux, mais pas tout à fait.', pain: 'Quelqu’un marche. Garde un œil ouvert.', moufle: 'Dehors, c’est encore l’hiver.' },
    // Trois chemins jusqu'au lit. Chacun dit de lui-même ce qui le trahira.
    chemins: {
      gonta: [[B, 'La nuit, je ne vois plus mes pieds. Le jour non plus, remarque.', 'peine']],
      jumelles: [[N, 'Nous, on dort en hauteur. C’est propre.', 'joie'], [O, 'Très propre. On a frotté la poutre. Des deux côtés.', 'joie']],
      yuzu: [[Y, 'Vingt boutons sur cinq manteaux. Je recompte. Je ne peux pas dormir sur un compte pas sûr.', 'doute']],
    },
    noms: { gonta: 'le long des fagots', jumelles: 'sur la poutre', yuzu: 'sous les manteaux' },
    pieges: { cuillers: 'les cuillers', farine: 'la farine', pois: 'les pois' },
    pose: { cuillers: [T, 'Des cuillers sur un fil. Ma grand-mère n’avait pas d’autre serrure.', 'joie'], farine: [Q, 'Un bol en équilibre. Ne respire plus par ici.'], pois: [T, 'Et les pois là où il reste de la place. Là, même moi je tomberais.', 'ruse'] },
    extinction: [J, 'J’éteins. Le feu, lui, a payé pour la nuit.', 'calme'],
    mur: [Q, 'Tourne-toi vers le mur blanc. Ferme les yeux, mais pas tout à fait. Le feu te peindra le reste.'],
    // Pris trop tôt : on fait semblant d'être autre chose.
    fige: { gonta: [B, 'Je suis un fagot.', 'peur'], jumelles: [N, 'On est la poutre.', 'peur'], yuzu: [Y, 'Je suis un manteau. Petit.', 'calme'] },
    // Pendant l'ombre, puis la lumière revenue. voleur : { piège : [dans l'ombre], [pris] }
    nuit: {
      gonta: {
        cuillers: [[X, 'Ting. Ting. Ting.'], [[B, 'Mes pieds, je ne les vois pas. Mais maintenant, je les entends.', 'peine']]],
        pois: [[B, 'Oh non. Oh non non non.'], [[B, 'Je venais dire bonsoir. J’ai pris de la vitesse.', 'peur']]],
        farine: [[B, 'De la farine de montagne. Ça se pétrit à la main, ça.'], [[B, 'Je n’ai pas touché à la chaise. J’ai fait trois petits pains. Il manque le sel.', 'joie']]],
      },
      jumelles: {
        farine: [[N, 'Atch'], [[N, 'Laquelle de nous deux est encore propre ?', 'doute'], [O, 'L’autre.', 'peine']]],
        cuillers: [[O, 'C’est toi qui sonnes ?'], [[N, 'C’est elle.', 'doute'], [O, 'C’est elle. Enfin. C’est moi.', 'peine']]],
        pois: [[N, 'Il pleut.'], [[O, 'Il pleut vers le haut.', 'doute'], [N, 'On est à l’envers. Il pleut normalement.', 'calme']]],
      },
      yuzu: {
        pois: [[Y, 'Quarante et un. Quarante-deux. Quarante-trois.'], [[Y, 'Cent trente. Et un sous le banc. Vous ne dormiez pas ?', 'joie']]],
        cuillers: [[Y, 'Sept.'], [[Y, 'Sept cuillers, aucune de la même famille. Comment voulez-vous que je dorme ?', 'peine']]],
        farine: [[Y, 'Pouf.'], [[Y, 'Un bol. Sur ma tête. Un seul. Je l’avais compté, pourtant.', 'doute']]],
      },
    },
    vole: { gonta: [B, 'Pardon, la chaise. Pardon, le plancher. Pardon.', 'peine'], jumelles: [N, 'On l’a. Chut, on l’a.', 'joie'], yuzu: [Y, 'Une assiette. Merci, bonne nuit.', 'joie'] },
    sec: { chaise: 'La ficelle de la chaise est coupée.', encrier: 'La ficelle de l’encrier est coupée.', assiette: 'La ficelle de l’assiette est coupée.' },
    // Il faut bien dormir un peu, et quelqu'un doit veiller à sa place.
    tombe: [Q, 'Tu tombes. Il reste deux heures de nuit. Choisis une épaule, quelqu’un veillera pour toi.'],
    epaules: {
      takeru: [T, 'La mienne. Elle est osseuse, mais elle ne bouge pas. Si je ronfle, c’est que je veille.', 'joie'],
      setsu: [S, 'Aucun article n’interdit une épaule. J’ai vérifié. Deux fois. Pour quelqu’un d’autre.', 'doute'],
      rino: [Q, 'Viens. Je compte les bruits jusqu’au matin, de toute façon.'],
    },
    dors: { takeru: [T, 'Dors. Je tiens la chaise. Elle me tient aussi.', 'calme'], setsu: [S, 'Je ne prendrai rien. Jusqu’au matin. Après, nous redevenons adversaires.', 'calme'], rino: [Q, 'Dors. J’ai les trois fils.', 'calme'] },
    pain: [[B, 'Farine. Levain. Sel. Je l’ai retrouvé, le sel.'], [B, 'C’est pour demain. Ne le dis pas à ma mère, elle dirait qu’il est trop cuit.']],
    // Au réveil, plus personne ne garde rien.
    reveil: ['hero', 'Ils dorment tous. Même Jubei, et lui, il a les yeux ouverts.'],
    dormeurs: { gonta: 'Gonta et Yuzu dorment sur leur sablier.', jumelles: 'Nene et Nono tiennent leur marteau à deux.', ritsu: 'Ritsu dort. Capitaine couve leur coussin.', porte: 'La porte. Dehors, la nuit finit.' },
    objets: { gonta: 'prendre le sablier', jumelles: 'prendre le marteau', ritsu: 'prendre le coussin' },
    rends: { chaise: 'reprendre ta chaise', encrier: 'reprendre ton encrier', assiette: 'reprendre ton assiette' },
    couvre: { gonta: [B, 'Merci, maman.', 'joie'], jumelles: [O, 'C’est la mienne. Non. Prends-la. Non, toi.', 'calme'], ritsu: [C, 'Elle dit merci. Moi, je dors.', 'calme'] },
    prend: { gonta: [Y, 'Moins un.', 'peine'], jumelles: [N, 'C’est toi qui l’as ? C’est elle qui l’a.', 'calme'], ritsu: ['hero', 'Capitaine a ouvert un œil. Un seul.'] },
    rapporte: [S, 'Votre larcin est resté chez nous. Il n’était pas intéressant. Le voilà.', 'ruse'],
    regarde: [[C, 'Regarde.', 'joie'], [Y, 'Douze.', 'joie']],
    isao: [[I, 'Laissez-les dormir. Jubei les redescendra au jour, par l’autre versant.', 'joie'], [I, 'Vous trois, dehors. Mettez vos moufles. Ici, l’hiver ne part qu’en mai.', 'calme']],
    bilan: { couvert: [T, 'Tu les as bordés. On est venus voler, je te rappelle. Bon. Moi aussi, j’ai remonté la couverture de Gonta.', 'joie'], pris: [Q, 'On devait voler ce qui manque au conseil. Eux, ils ne manquaient à personne.', 'doute'], rien: [Q, 'Tu les as laissés dormir. C’est déjà quelque chose.', 'calme'] },
  },
  // Le col, avant l'aube. Des bardanes, six inconnus, et une seule règle.
  prenoms: {
    arrive: [
      [I, 'Voilà ceux d’en face. Ils ont marché toute la nuit. Pas un mot sur leurs cernes.', 'joie'],
      [Q, 'Ils sont six. On est trois.', 'doute'],
      [I, 'Vous, vous avez dormi.', 'ruse'],
      [I, 'Une seule règle : on ne lance pas sans appeler. L’an dernier, je suis rentré avec onze bardanes dans le dos, sans savoir de qui.', 'calme'],
      [T, 'Il a boudé jusqu’à midi.', 'ruse'],
      [I, 'Jusqu’à une heure.', 'peine'],
      [Q, 'On ne connaît pas leurs prénoms.', 'doute'],
      [I, 'Demandez-les. On ne monte pas ici pour autre chose.', 'calme'],
    ],
    // On lance avant de savoir. C'est comme ça que la règle s'apprend.
    essai: [M, 'Eh, le petit camp ! Vous dormez encore ?', 'ruse'],
    gestes: { cueille: 'Cueillir une bardane', essai: 'Lancer', visage: 'Lui faire un visage', nom: 'Crier ton prénom', appelle: 'Appeler ', demande: 'Demander son prénom', baisse: 'Te baisser', reprends: 'Reprendre ta bardane', croque: 'Croquer', passe: 'Passer la poire', un: '« Un. »', trois: '« Trois. »', choix: 'Celui-là' },
    buts: { cueille: 'Remplis tes poches de bardanes.', visage: 'Le bonhomme de neige n’a pas de visage. Vise, et lance.', croque: 'Une bouchée, et tu passes.' },
    louche: [[T, 'Il louche.', 'joie'], [Q, 'Il te ressemble.', 'calme']],
    poire: [I, 'Une bouchée chacun, et elle me revient. Elle n’est pas mûre. Elle ne le sera jamais.', 'ruse'],
    montre: [T, 'Regarde bien. C’est dans le poignet.', 'ruse'],
    pourTous: [M, 'Ça ne compte pas ! Appelle d’abord !', 'joie'],
    // Pendant qu'on regarde les murets.
    vide: [I, 'Le tabouret, c’est pour leur juge. Elle est en retard. Ça ne lui ressemble pas.', 'doute'],
    indigo: [[Q, 'Cinq écharpes brique, une indigo.', 'doute'], [I, 'L’indigo est à nous, on le leur prête. D’habitude, c’est cinq et cinq. Les autres traînent.', 'calme']],
    // Tomoe commence. Elle a toujours commencé.
    tomoe: [[M, 'Moi, c’est Tomoe ! Et toi ?', 'joie'], ['hero', '{nom} !'], [M, 'Bienvenue, {nom}. Tu la tiens à l’envers.', 'ruse'], ['hero', 'Il y a un endroit ?'], [M, 'Non.', 'joie']],
    ecrit: [Q, 'Tomoe. C’est écrit. Appelle-la : quand on est appelé, on doit se montrer.'],
    // Ce que dit celui qui se lève quand on l'appelle.
    leve: {
      [M]: ['Oui ?', 'Encore ?', 'Je suis là, vise !'], [R]: ['Présent.', 'Ici.', 'Oui, {nom} ?'], [H]: ['Qui me demande ?', 'Moi ? Jamais !', 'Tu y as cru ?'],
      [K]: ['Quoi ?', 'Quoi encore ?', 'Lequel ?'], [L]: ['Oui ?', 'C’est pour qui ?', 'Lequel ?'],
    },
    // Raté.
    rate: { [M]: ['À côté. Rappelle, je t’en prie.', 'Tu as touché un caillou.'], [R]: ['Un peu plus à gauche. Je suis large, pourtant.', 'Presque.'], [H]: ['Même pas froid !', 'Elle est passée, elle m’a dit bonjour !'], [K]: ['Raté !', 'Raté, et c’est tant mieux !'], [L]: ['Raté ! Mais bien lancé.', 'J’ai senti le vent !'] },
    tard: ['Trop tard.', 'Il s’est déjà caché.'],
    compte: { [M]: 'Ça ne compte pas ! Appelle d’abord !', [R]: 'Pardon, mais ça ne compte pas. Tu ne m’as pas appelé.', [H]: 'Ça ne compte pas ! Tu ne sais même pas comment je m’appelle !', [K]: 'Ça ne compte pas !', [L]: 'Sans appeler ? Ça ne compte pas !', [G]: null, connu: 'Ça ne compte pas ! Mon prénom, d’abord !' },
    // Touché, on va s'asseoir.
    touche: {
      [M]: [[M, 'Eh ! Je viens de te le donner !', 'joie'], ['hero', 'C’est le seul que j’avais.'], [M, 'Touchée. Je vais m’asseoir. J’avais mal aux pieds de toute façon.', 'ruse']],
      [R]: [[R, 'Touché. Bien visé, {nom}.', 'joie']],
      [H]: [[H, 'Dans les cheveux ! Elle est dans les cheveux ! Tomoe, ne ris pas !', 'peur']],
      [G]: [[G, 'Bien.', 'joie'], [M, 'Il a parlé. Tout le monde a entendu ? Il a parlé.', 'peur']],
      [K]: [[K, 'C’est lui que tu voulais ! Avoue que c’est lui !', 'colère']],
      [L]: [[L, 'C’est pour moi, je la garde.', 'joie']],
      deux: [[K, 'Une chacun.', 'doute'], [L, 'C’est équitable.', 'joie']],
    },
    // « Comment tu t'appelles ? »
    demande: ['Comment tu t’appelles ?', 'Et toi, là ? Ton prénom ?', 'Tu es qui ?'],
    personne: [Q, 'Il n’y a personne derrière celui-là.'],
    deja: [Q, 'Lui, on l’a déjà. Tiens, il est là, sur l’ardoise. Appelle-le.'],
    dejaElle: [Q, 'Elle, on l’a déjà. Tiens, elle est là, sur l’ardoise. Appelle-la.'],
    ryota: [[R, 'Toi d’abord.', 'calme'], ['hero', '{nom}.'], [R, 'Ryôta. Pardon, chez nous, celui qui demande commence.', 'joie']],
    shinta: [[H, 'Kenta !', 'ruse'], ['hero', 'Pourquoi tu ris ?'], [H, 'Pour rien ! C’est un prénom très drôle, Kenta !', 'joie']],
    // Ginji écrit son prénom sur la pierre, penché par-dessus : à l'envers.
    ginji: [[Q, 'Il écrit. C’est à l’envers.', 'doute'], [Q, 'Ginji. Il a une très belle écriture.', 'calme']],
    kenta: [[K, 'Kenta.', 'calme'], [L, 'Kenta aussi.', 'joie'], ['hero', 'Vous vous moquez de moi.'], [K, 'On nous le dit souvent.', 'peine']],
    // Le mensonge de Shinta ne tient pas longtemps.
    trahi: [[K, 'C’est Shinta qui t’a dit Kenta ? Il donne mon prénom à tout le monde !', 'colère'], [H, 'Il est pratique, ce prénom ! Il y a toujours quelqu’un dedans !', 'joie']],
    trahi2: [[H, 'Kenta !', 'ruse'], [K, 'Il s’appelle Shinta ! C’est moi, Kenta !', 'colère'], [L, 'C’est moi aussi.', 'calme']],
    // Un prénom qui s'échappe, quand on ne demande plus.
    echappe: { [H]: [M, 'Shinta, baisse la tête, on ne voit que tes cheveux !', 'joie'], [R]: [M, 'Ryôta, tu dépasses. Tu dépasses toujours, Ryôta.', 'joie'], [G]: [H, 'Ginji, dis quelque chose, on dirait que je joue tout seul !', 'joie'], [K]: [H, 'Kenta ! Non, l’autre ! Non, les deux !', 'joie'] },
    echappeG: [M, 'Ginji, dis quelque chose, on va croire que tu es parti !', 'joie'],
    // Takeru encourage. Fort.
    takeru: [[T, 'Vas-y, {nom} ! Tu les auras, {nom} ! Allez, {nom} !', 'joie'], [Q, 'Takeru.', 'calme'], [T, 'Quoi ?', 'joie'], [Q, 'Tu viens de leur donner son prénom. Trois fois.', 'peine'], [R, 'Merci, Takeru !', 'joie'], [Q, '{nom}, quand on t’appelle, montre-toi aussi. Et dès que ça part, baisse-toi.', 'calme']],
    attends: 'J’attends. Montre-toi !',
    esquive: { [R]: 'Bien joué, {nom}.', [H]: 'Oh ! {nom} a une tête amovible !', [G]: null, [K]: 'Même pas juste !', [L]: 'Elle est partie loin, celle-là.' },
    appel: ['{nom} !', '{nom} ! Par ici !', 'Eh, {nom} !'],
    appelG: '{nom} ! De la part de Ginji !',
    // Le tour de Takeru.
    pris: [[R, 'Takeru !', 'ruse'], [T, 'Quoi ?', 'joie'], [T, 'Ah. C’est malin. Qui leur a donné mon prénom ?', 'colère'], [Q, 'Moi. Tout à l’heure.', 'peine']],
    // Touché à son tour : le banc, et celui qui s'y trouve déjà.
    banc: {
      premier: [[I, 'Assieds-toi. Il fait meilleur ici. Il y a même un toit, par endroits.', 'joie']],
      [M]: { [H]: 'Celui qui rit, c’est Shinta. Il t’a dit autre chose, je suppose.', [G]: 'Le muet, c’est Ginji. Il n’est pas muet, il économise.', [R]: 'Le grand, c’est Ryôta. Il viendra s’excuser. Laisse-le faire.', [K]: 'Le bonnet, c’est Kenta. L’indigo aussi. Je n’invente rien.', rien: 'Tourne-toi, tu en as une dans le dos. Voilà. Je te la rends ?' },
      [R]: { [H]: 'Shinta, c’est celui qui rit. Il a un cousin qui rit pareil. Les repas sont longs.', [G]: 'Il s’appelle Ginji. Il m’a dit bonjour, une fois. En automne.', [K]: 'Le petit au bonnet, c’est Kenta. Appelle-le doucement, ils sont deux.', rien: 'Pardon pour tout à l’heure. J’ai visé le mur. Je vise mal quand j’aime bien les gens.' },
      autre: { [H]: 'Le rieur, c’est Shinta. Ne lui demande jamais l’heure.', [G]: 'Lui, c’est Ginji.', [R]: 'Le grand s’appelle Ryôta.', [K]: 'Ces deux-là, c’est Kenta et Kenta.', rien: 'Tu veux une poire ? Moi non plus.' },
    },
    lent: [Q, 'Regarde où ils courent. Un prénom ne sert à rien si tu vises le mauvais mur.'],
    // Tout le monde sur le banc.
    encore: [M, 'On dira que tu m’as appelée. Voilà, je suis debout, je ne bouge plus. Lance !', 'joie'],
    presse: [I, 'Encore une bardane chacun, et on mange !', 'joie'],
    fin: [I, 'Assez ! Tout le monde s’assoit, et chacun reprend ses bardanes.', 'joie'],
    finTous: [I, 'Plus personne derrière les murs. Je n’avais jamais vu ça. Chacun reprend ses bardanes.', 'joie'],
    banquet: [
      ['hero', 'C’est ton prénom, là, sur ta manche ?'],
      [M, 'Ma mère coud tout. Les manches, les sacs. Même les chaussettes. J’ai un pied gauche qui s’appelle Tomoe.', 'joie'],
      [L, 'Moi, c’est ma mère qui a choisi Kenta.', 'joie'],
      [K, 'La mienne aussi.', 'calme'],
      [L, 'On est six dans ma rue. Quand on appelle, on se retourne tous. C’est joli à voir.', 'joie'],
      [R, 'Chez nous, on affûte les faucilles, en ce moment. Tout le village.', 'calme'],
      ['hero', 'En plein hiver ?'],
      [R, 'C’est ce que j’ai dit.', 'doute'],
      [H, 'Une dernière ! Une vraie ! Sans muret ! {nom} contre Kenta !', 'joie'],
      ['hero', 'Lequel ?'],
    ],
    // Chacun reprend les siennes, dans les cols et dans les cheveux.
    reprise: {
      [G]: [[G, 'Merci.', 'joie'], [M, 'Deux fois dans la même nuit. Il est malade.', 'peur']],
      [H]: [[H, 'Aïe ! Doucement ! C’est ma tête, dessous !', 'peur'], [R, 'On n’a jamais vérifié.', 'joie']],
      [R]: [[R, 'Tiens. Je te l’ai réchauffée.', 'joie']],
    },
    choix: { brique: [K, 'Moi. J’ai une bardane à te rendre.', 'joie'], indigo: [L, 'Moi. On rentrera ensemble, après, on aura de quoi parler.', 'joie'] },
    trois: { un: ['hero', 'Un.'], deux: 'Deux.', regle: 'À trois.' },
  },
  // ================================================== Seconde partie, au stade
  // Yorie arbitre. Elle tricote, et on s'arrête quand elle pose son tricot.
  // Quelques sièges sont gardés par un objet. Personne ne dit pour qui.
  trois: {
    siege: [
      [T, 'Je pose mon cornet sur la place vide.', 'joie'],
      [Q, 'Elle est prise.', 'calme'],
      [T, 'Par qui ?', 'doute'],
      [Q, 'Par l’écharpe.', 'calme'],
      [T, 'Bon. Je le garde sur les genoux. Bonsoir, l’écharpe.', 'calme'],
    ],
    reprise: [
      [W, 'Asseyez-vous. L’examen reprend là où il s’est arrêté, c’est écrit. Quelqu’un se rappelle où nous en étions ?', 'calme'],
      ['K', 'À deux.', 'calme'],
      [W, 'Pardon ?', 'doute'],
      ['K', 'On avait compté jusqu’à deux. Et j’ai toujours la bardane. Ma poche ne s’en remettra pas.', 'joie'],
    ],
    marche: { but: 'Retrouve ta place, près du poteau.', frere: [['A', 'Vas-y, Kenta !', 'joie'], ['K', 'Merci, Kenta.', 'joie']], loin: [W, 'À votre marque, s’il vous plaît. Il y avait cinq pas. J’ai recompté.', 'ruse'] },
    leve: ['K', 'Voilà. C’est comme ça qu’on était. On lâche à trois, pas avant.', 'calme'],
    un: 'Un.', deux: 'Deux.', trois: 'Trois.',
    tot: ['K', 'À trois ! Déjà là-haut, tu voulais partir avant.', 'ruse'],
    cor: [W, 'Deux coups. J’ai compté, moi aussi. Il sonne pour nous.', 'calme'],
    souffle: [['K', 'Je n’ai plus de salive.', 'peur'], ['hero', 'On recommence à un ?'], ['K', 'À un.', 'calme']],
    ensemble: [['K', 'Elles se sont attrapées.', 'doute'], ['hero', 'En plein vol.'], ['K', 'Alors qui a gagné ?', 'doute'], [W, 'Personne. Notez-le, Yuzu, c’est rare.', 'joie'], [Y, 'Comment écrit-on personne ? Avec une majuscule ?', 'doute']],
    quittes: [['K', 'Touché.', 'joie'], ['hero', 'Pareil.'], ['K', 'J’y pense depuis le col. Je croyais que ça ferait plus de bruit.', 'calme'], ['hero', 'Quel bruit ?'], ['K', 'Je ne sais pas. Un bruit de fin.', 'doute']],
    tard: [['K', 'Tu attendais quoi ?', 'doute'], ['hero', 'Qu’il sonne encore.'], ['K', 'Moi aussi. J’ai lancé pour ne plus attendre.', 'calme']],
    aide: [T, 'La main, {nom} ! Plus haut ! Il ne va pas te mordre !', 'joie'],
    gestes: { decroche: 'Décrocher la bardane', tire: 'maintenu : tirer', leve: 'maintenu : lever la main' },
    buts: { decroche: 'Ta bardane s’est accrochée à ta manche. Un coup à gauche, un coup à droite.', colle: 'Elle s’est accrochée à ta manche. Un coup à gauche, un coup à droite.', tire: 'Elles se tiennent. Tire de ton côté, il tire du sien.', leve: 'Lève la main, comme au col.', compte: 'Lancez ensemble.' },
  },
  dort: {
    appel: [
      [W, 'Première manche. Elle se joue en deux fois : la première, on frappe. La seconde, on s’arrête. Shinta.', 'calme'],
      [H, 'J’arrive ! J’arrive. Ma sandale. Je fais un nœud, et je vous bats.', 'joie'],
      [M, 'Shinta ?', 'doute'],
      [G, 'Chut.', 'calme'],
    ],
    dort: [
      [M, 'Viens. Tu sais marcher sans faire de bruit, il paraît. Moi aussi.', 'ruse'],
      ['hero', 'On le réveille ?'],
      [M, 'Il n’a pas fermé l’œil depuis le col. Il dit qu’il monte la garde. Personne ne le lui a demandé.', 'peine'],
    ],
    place: [
      [W, 'On ne déplace pas un candidat qui est déjà sur le sable. Page neuf. Rien ne l’oblige à être debout.', 'calme'],
      [M, 'Alors je prends son tour. Il me le rendra.', 'ruse'],
      [W, 'On ne vise pas les bandages, et on s’arrête quand je pose mon tricot.', 'calme'],
    ],
    // Le voisin de banc a un bravo tout prêt, et plus personne à qui le donner.
    bravo: [['K', 'Pardon ! C’est parti tout seul.', 'peur']],
    // Avant le duel, on ramasse à quatre pattes. Ses ronflements couvrent le bruit.
    ramasse: [M, 'On ramasse d’abord. Pendant qu’il ronfle, il n’entend rien.', 'ruse'],
    gestes: { bravo: 'Applaudir', retient: 'maintenu : lui retenir le bras', ramasse: 'Ramasser', agite: 'Agiter le mouchoir' },
    buts: { bravo: 'Shinta se bat le premier. Applaudis-le.', retient: 'Kenta va applaudir.', ramasse: 'Ramasse les coquilles pendant qu’il ronfle.', agite: 'On ne peut pas applaudir. On peut agiter un mouchoir.' },
    // En traversant le sable : tout le monde a mangé des châtaignes.
    coquilles: [[T, 'C’est moi, les coquilles. Je m’ennuyais.', 'peine'], [Q, 'Trois cornets.', 'calme']],
    debout: [[H, 'C’est mon tour ?', 'doute'], [M, 'Pas encore. Dors.', 'calme']],
    regle: [W, 'Qui le réveille balaie les gradins. Allez-y. Doucement.', 'ruse'],
    // Dit à la place, si la traversée l'a déjà réveillé.
    deja: [W, 'Une fois déjà. À partir de maintenant, qui le réveille balaie les gradins.', 'ruse'],
    titre: 'Ne réveille pas Shinta. Les coups lourds, les chutes et les gardes brisées font du bruit.',
    // Pendant le combat, à voix basse.
    takeru: [[T, 'Vas-y, {nom} !', 'joie'], [Q, 'Takeru.', 'calme'], [T, 'Je chuchote !', 'joie']],
    calme: [
      [A2, 'Je n’ose plus avaler.', 'peur'], [M, 'Tu frappes comme on ferme une porte, la nuit.', 'ruse'], [I, 'Tiens. On entend les drapeaux.', 'calme'],
      [R, 'Il sourit. Il doit être en train de gagner.', 'joie'], [Q, 'Ton pied gauche. Moins fort.', 'calme'], [M, 'Tu respires trop fort. Moi aussi.', 'joie'],
    ],
    bruit: [[A2, 'Il a bougé !', 'peur'], [Q, 'Doucement !', 'peur'], [R, 'Il fronce les sourcils. Il fronce les sourcils !', 'peur']],
    pres: [[A2, 'Pas si près de lui !', 'peur'], [T, 'Son pied ! Attention à son pied !', 'peur']],
    reveil: [
      [[H, 'C’est fini ?', 'doute'], [M, 'Oui. Dors.', 'calme']],
      [[H, 'Qui est-ce qui gagne ?', 'doute'], [M, 'Toi.', 'calme'], [H, 'Ah. Bien.', 'joie']],
      [[H, 'On dirait la pluie.', 'joie']],
    ],
    glisse: [M, 'Le sable… Non, non, non.', 'peur'],
    tenue: [[M, 'Ne me lâche pas.', 'peur'], ['hero', 'Tu pèses un âne et demi.'], [M, 'Ce sont les chaussettes. Chut.', 'joie']],
    tombee: [[M, 'Personne n’a rien entendu.', 'peine'], [H, 'C’est fini ?', 'doute'], [M, 'Oui, Shinta. C’est fini.', 'joie']],
    portee: [[M, 'Je te tiens. Ne tombe pas, ça ferait un bruit épouvantable.', 'ruse'], ['hero', 'Tu as gagné.'], [M, 'Chut. Je sais.', 'joie']],
    mouchoirs: [
      [T, 'On ne peut même pas applaudir ?', 'peine'],
      [Q, 'Tiens. Avec ça.', 'calme'],
    ],
    note: { gagne: [[Y, 'J’inscris quel nom ?', 'doute'], [W, '{nom}. En petit.', 'calme']], perdu: [[Y, 'J’inscris quel nom ?', 'doute'], [W, 'Tomoe. En petit.', 'calme']] },
    // Celui qui le réveille balaie les gradins.
    balai: [[W, 'Il a ouvert un œil. Les balais sont derrière la porte nord. Il y en a deux.', 'ruse'], ['hero', 'Deux ?'], [W, 'Je n’ai pas vu qui c’était.', 'joie']],
    silence: [[W, 'Et il dort encore. Personne ne balaie.', 'joie'], [I, 'J’ai donné trente ans de cours sans jamais obtenir ce silence.', 'ruse']],
    // Pour qui a passé le duel les bras ballants : ce silence-là ne vaut rien.
    muet: [[M, 'Tu n’as pas levé la main une seule fois. C’est tricher, un peu.', 'ruse'], [W, 'Il dort, personne ne balaie. Je n’écris pas « bravo » pour autant.', 'calme']],
  },
  cheveu: {
    regle: [
      [W, 'La seconde fois, maintenant. Vous frappez, et vous vous arrêtez. Au plus près. Qui touche a perdu son coup.', 'calme'],
      [T, 'C’est une manche, ça ?', 'doute'],
      [W, 'C’est la plus vieille. On la jouait quand il n’y avait pas d’infirmerie.', 'ruse'],
      [Y, 'J’ai apporté ma règle d’école. Elle commence à un. Le zéro est cassé.', 'calme'],
      [Y, 'Et un fil. S’il bouge, c’est bien. Si c’est le nez qui bouge, c’est raté.', 'calme'],
    ],
    tremble: [['hero', 'Tu trembles.'], [M, 'J’ai froid.', 'doute'], ['hero', 'Il ne fait pas froid.'], [M, 'Frappe. Je ne bouge pas, moi.', 'calme']],
    pars: [T, 'Vas-y, elle ne va pas te mordre !', 'joie'],
    // Ce que Yuzu lit sur sa règle, et ce qu'en dit Tomoe.
    mesure: {
      loin: { yuzu: '{n}. C’est une distance, ce n’est pas un coup.', hors: '{n}. Je manque de règle.', tomoe: ['C’est mon village que tu vises ?', 'Il y a quelqu’un derrière moi ?'] },
      moyen: { yuzu: '{n}. Le fil s’ennuie.', tomoe: ['Un oiseau aurait la place de passer.', 'Avance. Je ne mords pas.'] },
      bien: { yuzu: '{n}. Il a bougé.', tomoe: ['J’ai senti la manche.', 'Celle-là, je l’ai sentie venir.'] },
      pres: { yuzu: ['{n}. Je n’avais jamais eu de {n}.', '{n}. Encore. Je vérifie la règle.', '{n}. Je vais manquer de place pour la glisser.'], tomoe: ['Tu sens la poire.', 'Tu as les mains froides, toi aussi.'] },
      touche: { aie: 'Aïe.', yuzu: ['Contact. Cela vous a fait mal ?', 'Contact. Je n’ai rien à écrire.', 'Contact. Le nez a bougé. C’est raté.'], tomoe: ['Non. Je dis « aïe » par politesse.', 'Encore. Il est solide, mon nez.'] },
    },
    aToi: [[W, 'À Tomoe.', 'calme'], [M, 'Tu peux reculer un peu, si tu veux.', 'peur']],
    elle: [
      [[Y, '{n}.', 'doute'], [T, 'Elle a peur de quoi ?', 'doute'], [Q, 'Mange ton beignet.', 'calme']],
      [[Y, '{n}.', 'calme'], [M, 'Recule, je te dis.', 'colère'], ['hero', 'Non.']],
    ],
    // Si le visage s'est éloigné, au deuxième coup.
    recule: [[Y, '{n}.', 'calme'], [M, 'Tu recules. Tu as raison.', 'peine'], ['hero', 'D’un pas. Pas de deux.']],
    avance: 'Avance ou recule : c’est ton visage qui bouge.',
    aveu: [[M, 'Au col, quand tout le monde a couru, j’avais la faucille de ma tante. Quelqu’un s’est retourné.', 'peine'], [M, 'Là-haut, je ne me suis pas arrêtée.', 'peine'], ['hero', 'Je ne bouge pas.'], [M, 'Tu devrais.', 'peur']],
    chiffre: [[Y, 'Je ne trouve pas où la glisser. C’est avant le un.', 'doute'], [W, 'Alors qu’est-ce que vous écrivez ?', 'calme'], [Y, 'Rien. Il n’y a pas de chiffre.', 'joie']],
    esquive: [[M, 'Ce n’est rien. On me le fait souvent, maintenant.', 'peine'], ['hero', 'Regarde où elle est, ta main.'], [M, 'Elle s’est arrêtée. Il n’y avait plus personne, et elle s’est arrêtée.', 'doute'], [Y, 'Avant le un. J’ai regardé.', 'calme']],
    main: [['hero', 'Tu ne trembles plus.'], [M, 'Il ne fait plus froid.', 'joie']],
    // Qui a tendu le visage au lieu d'attendre.
    offert: [[M, 'Tu as avancé. Ça arrivait, et tu as avancé.', 'doute'], [M, 'Il ne fait plus froid, du coup.', 'joie']],
    fin: [[H, 'J’ai gagné ?', 'doute'], [M, 'Largement.', 'joie'], [W, 'Fin de la manche.', 'calme']],
    gestes: { tendre: 'Tendre le bras', reste: 'Ne pas reculer', tenir: 'maintenu : tenir son poing', baisser: 'maintenu : baisser son poing', accroupi: 'T’accroupir près de lui', laine: 'maintenu : remonter la laine' },
    buts: { mesure: 'Tends le bras doucement, jusqu’au fil rouge.', touche: 'Voilà jusqu’où aller. Pas plus loin.', garde: 'Arrête ton poing au plus près de son nez, sans toucher.', elle: 'C’est à elle de frapper.', repond: 'Elle te dit de reculer.', tenir: 'Son poing tremble. Tiens-le.', dernier: 'Elle frappe pour de bon. Fais-lui confiance.', baisser: 'C’est fini. Baisse son poing.', avec: 'Rejoins Tomoe près de Shinta.', laine: 'Couvre-le, sans le réveiller.' },
  },
  // Deuxième et troisième manches : un qui ne veut plus, un qui n'est pas venu.
  // Pendant qu'on parle, l'oie du stade passe sous la barrière, va seule jusqu'à la
  // place de Sadao et baisse la tête. Personne n'en dit un mot.
  place: {
    a: scene('coeur.yorie.forfait', 'a'), choix: choix('coeur.yorie.forfait'),
    non: scene('coeur.yorie.forfait', 'non'), place: scene('coeur.yorie.forfait', 'place'), attendre: scene('coeur.yorie.forfait', 'attendre'),
    fin: scene('coeur.yorie.forfait', 'fin'), manches: scene('coeur.stade.tomoe', 'a')[0],
    // Selon qu'on a frappé ou non celui qui ne lève plus la main.
    poing: [R, 'Ton poing s’est arrêté tout seul. Le mien, il a fallu une marmite.', 'doute'],
    mains: [R, 'Toi non plus ? Alors on est deux.', 'doute'],
    // Il faut enlever le poteau du milieu.
    poteau: [['K', 'À trois ?', 'calme'], [A2, 'À trois, Kenta.', 'joie']],
    buts: { bande: 'Bande ton poing.', defait: 'Personne ne se battra. Défais ta bande.', cherche: 'Cherche Sadao des yeux.', suis: 'Isao descend sur le sable.', poteau: 'Aide les deux Kenta à sortir le poteau.', tire: 'Tire avec eux, à trois.', face: 'Deuxième manche : Ryôta.', marche: 'Accompagne Ryôta jusqu’à sa place.', loin: 'Il t’attend. Il n’ose pas traverser sans toi.', regard: 'Troisième manche : Sadao.', choix: 'Réponds à Yorie.', voix: 'Quelqu’un a parlé, derrière toi.' },
    aide: 'Tourne la tête à gauche ou à droite. Tu réponds à ce que tu regardes.',
    gestes: { bande: 'Enrouler', noue: 'Nouer, avec les dents', defait: 'Dérouler', tend: 'Lui tendre la main', cherche: 'Chercher', suis: 'Le suivre des yeux', prend: 'Prendre le poteau', tire: 'Tirer' },
  },
  // Troisième manche. Il demande les mains, puis le souffle, puis les deux.
  isao: {
    a: scene('coeur.isao.garde', 'a'), choix: choix('coeur.isao.garde'),
    mal: scene('coeur.isao.garde', 'mal'), franc: scene('coeur.isao.garde', 'franc'), perds: scene('coeur.isao.garde', 'perds'),
    fin: scene('coeur.isao.garde', 'fin'), gagne: scene('coeur.isao.gagne', 'a'), tombe: scene('coeur.isao.tombe', 'a'),
    titre: 'Isao, devant tout le stade',
    but: 'Troisième manche : Isao.', main: 'Il a la main levée. Il est tout seul.',
    aide: 'Gauche et droite : ce que disent tes mains.',
    // Ce qu'on entend du bord, pendant le duel. Jamais deux fois.
    mains: [[Q, 'Tu as encore la première manche dans les jambes. Lui, il a bu un thé. Ménage-toi.', 'doute'], [Y, 'Il demande les mains. Quand on répond avec une technique, il raye. Je le vois d’ici.', 'calme']],
    souffle: [Y, 'Le souffle, maintenant. Les coups, il ne les lit même pas.', 'calme'],
    touche: [[T, 'Il l’a senti passer ! Pardon, Isao !', 'joie'], [I, 'Bavardage, au troisième rang.', 'ruse']],
    fort: [Q, 'Là, c’est un bleu. Là aussi. Je prends des notes.', 'calme'],
    bas: [Q, 'Respire par le nez. Tu auras mal après, c’est moi qui m’en occupe.', 'peur'],
    presque: [R, 'Il a mal au dos. Il se tient droit exprès.', 'peine'],
    encore: [T, 'Encore une ! Il a dit qu’on avait le droit !', 'joie'],
    relever: 'te relever', rester: 'en rester là',
    gestes: { suis: 'Suivre sa main', dos: 'Te retourner', revient: 'Revenir à lui', assoit: 'maintenu : l’aider à s’asseoir', leve: 'maintenu : lever la main' },
    buts: { mains: 'Il te demande tes mains. Reste au contact de la sienne.', dos: 'On t’appelle, derrière toi.', revient: 'Isao attend.', assoit: 'Il n’en peut plus. Soutiens-le.' },
    seul: [[T, 'Il s’arrête ? Mais il gagnait !', 'doute'], [Q, 'Regarde ses genoux, et répète-moi ça.', 'calme']],
  },
}
