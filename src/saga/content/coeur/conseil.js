// Après cinq cloches : le conseil, la porte, Kuzuri, puis le sommet de la tour.
// L'avant et l'après de la guerre `portes` sont ici. Les quatre autres sont dans guerres.js.
import { villesFinies } from './villes.js'

const village = (x, z, name, more) => ({ site: 'konoha', x, z, name, ...more })
const quartier = (ward, ahead, side, name, more) => ({ site: 'konoha', ward, ahead, side, name, ...more })

// Takeru peut avoir retrouvé le héros (quête de lien) : chaque scène a ses deux états.
const oubli = { not: 'liens.takeru.retour' }
const retour = { flag: 'liens.takeru.retour' }
const si = (fait, valeur) => ({ is: [fait, valeur] })
// Ce que dit Takeru pendant le combat du treuil : très court, on se bat.
const treuil = [
  { if: retour, who: 'takeru', lines: {
    start: ['Ta droite, c’est moi. Même en face.', 'Tu prends Banri. Je prends l’élan.', 'Compte tes coups. Je compte les miens.'],
    stop: ['Je passe devant !', 'Pas touche à mon équipe !', 'Celle-là, je la voulais !', 'Trop tard, je suis là !'],
    first: ['J’avais dit avec l’épaule !'],
    strike: ['Question suivante !', 'Mets ça sur la facture !', 'Bonsoir, c’est encore moi !'],
    join: ['Toi et moi, comme avant !', 'Enfin, tu me suis !', 'À deux, ça va vite !'],
    late: ['Ah. Tu l’avais.', 'C’était pour m’étirer.', 'J’ai couru pour le style.'],
    win: ['Égalité. Je compte large.', 'Je n’ai presque rien fait. Presque.'],
  } },
  { who: 'takeru', lines: {
    start: ['Ta droite est prise. Même d’ici.', 'On a déjà fait ça ?', 'Commence. Mes pieds te suivent déjà.'],
    stop: ['Je passe devant !', 'C’est parti tout seul !', 'Je connais ce coup !'],
    first: ['J’avais dit avec l’épaule !'],
    strike: ['Mon épaule a des idées !', 'Tiens, je savais faire ça !', 'Question suivante !'],
    join: ['Je savais ! D’où je savais ?', 'On dirait qu’on a répété !', 'À deux, ça va vite !'],
    late: ['Pardon. Vieille habitude. Laquelle ?', 'Ah. Tu l’avais.', 'Mes pieds sont partis sans moi.'],
    win: ['Rappelle-moi de te connaître.', 'J’étais à ma place, là.'],
  } },
]
const siOubli = (fait, valeur) => ({ all: [oubli, si(fait, valeur)] })
const siRetour = (fait, valeur) => ({ all: [retour, si(fait, valeur)] })
const ordre = (nom) => ({ flag: 'chapitre.13.' + nom })
const sansOrdre = (nom) => ({ not: 'chapitre.13.' + nom })

export const people = {
  'coeur.banri': {
    name: 'Banri', role: 'Chef d’équipe des vannes', at: village(-4, 104, 'Chariot des éclusiers'), body: { kind: 9, seed: 52 },
    if: { done: 'coeur.siege' },
    voice: 'Compte les heures, surtout les siennes. Très poli avec les machines, moins avec les gens. Avoue les choses en retard.',
    chat: [
      { if: { is: ['coeur.fin', 'porter'] }, talk: 'coeur.banri.heure' },
      { if: { done: 'coeur.sommet' }, talk: 'coeur.banri.gouter' },
      { talk: 'coeur.banri.pause' },
    ],
  },
}

export const talks = {
  'coeur.banri.pause': { who: 'coeur.banri', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.banri', 'Je suis en pause. C’est ma première depuis onze ans.', { mood: 'doute' }],
        ['hero', 'Et ça va ?'],
        ['coeur.banri', 'Je ne sais pas où on met les mains.', { mood: 'peur' }],
      ],
    },
  } },
  'coeur.banri.gouter': { who: 'coeur.banri', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.banri', 'J’ai monté un goûter, là-haut. Pour rembourser. Le petit au cartable a une moustache, maintenant.', { mood: 'joie' }],
        ['hero', 'Il l’a pris ?'],
        ['coeur.banri', 'Il a dit qu’il l’attendait depuis trois ans. Et il a vérifié la taille de la tartine.', { mood: 'peine' }],
      ],
    },
  } },

  // ——— 13 · Le poids d'un ordre ———
  // Yorie veut que quelqu'un d'autre ouvre ce livre. Elle refuse de dire qu'il lui fait peur.
  'coeur.yorie.chaise': { who: 'yorie', start: 'a', nodes: {
    a: {
      say: [
        ['yorie', 'Trois lignes au rabat, et pas de coussin. J’avais pourtant dit : un coussin.', { mood: 'ruse' }],
        ['yorie', 'Je te tutoie depuis ton examen, j’ai pris de l’avance. Au conseil, on tutoie les nouveaux. C’est la seule règle que tout le monde applique.'],
        ['yorie', 'Ta chaise. Elle boite. J’ai siégé trente ans dessus, alors ne te plains pas avant le printemps.'],
        ['hero', 'Celle d’en face est vide.', { shot: 'wide' }],
        ['yorie', 'Kuzuri s’excuse. Motif : la pluie. Il a joint un tableau.', { mood: 'ruse' }],
        ['yorie', 'Quand une chaise change de dos, on lit à voix haute le procès-verbal le plus ennuyeux de l’armoire. C’est la tradition. Ça trie.'],
        ['hero', 'Lequel est-ce ?'],
        ['yorie', 'Celui d’il y a dix ans. Rien que d’en parler, j’ai envie de m’asseoir. Et je suis assise.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous en avez peur.', to: 'peur' },
        { text: 'Je vais m’endormir avant la fin ?', to: 'dormir' },
        { text: '[Retourner la chaise pour regarder dessous]', to: 'dessous' },
      ],
    },
    peur: {
      say: [
        ['yorie', 'À mon âge, on n’a pas peur. On a des courants d’air.'],
        ['hero', 'Vous tricotez à l’envers depuis tout à l’heure.'],
        ['yorie', 'Tu as l’œil de Kaede. C’est très désagréable, continue.', { mood: 'peur' }],
      ],
      to: 'fin', do: { set: ['conseil.seance', 'peur'] },
    },
    dormir: {
      say: [
        ['yorie', 'Tout le monde s’endort. Moi la première. La nuit qui a suivi, j’ai dormi onze heures.'],
        ['yorie', 'Le conseil entier avait dormi onze heures. On s’est félicités de notre bonne santé.', { mood: 'doute', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['conseil.seance', 'dormir'] },
    },
    dessous: {
      say: [
        ['yorie', 'Qu’est-ce que tu fabriques ?'],
        ['hero', 'On grave toujours quelque chose sous une chaise.'],
        ['yorie', '« Vivement midi. » C’est ma main. J’avais quarante ans, et j’étais drôle.', { mood: 'joie' }],
      ],
      to: 'fin', do: { set: ['conseil.seance', 'dessous'] },
    },
    fin: {
      say: [
        ['yorie', 'L’armoire est à la cour du greffe. Elle ne ferme pas. Personne n’a jamais volé un procès-verbal.'],
        ['hero', 'Il paraît que quelqu’un a commencé.'],
        ['yorie', 'Dans ce cas, il a laissé des traces. Les voleurs de papier ne balaient jamais. Et prends un coussin au passage.', { mood: 'ruse' }],
      ],
    },
  } },
  'coeur.gorobei.conseil': { who: 'gorobei', start: 'a', nodes: {
    a: {
      say: [
        ['gorobei', 'Toi, tu remues trop vite. Donne cette louche. Non, garde-la. Remue moins vite.', { mood: 'colère' }],
        ['gorobei', 'Onze conseillers. Ils commandent comme ils votent : chacun attend de voir ce que prend le voisin.'],
        ['hero', 'Il faut qu’ils restent assis jusqu’à la lecture d’une page.'],
        ['gorobei', 'Elle est longue, ta page ?'],
        ['hero', 'Lourde.', { mood: 'peine' }],
        ['gorobei', 'Alors on vise juste. Un conseil qui a faim vote pour rentrer. Un conseil qui a trop mangé vote pour dormir.', { mood: 'ruse' }],
        ['gorobei', 'Et pas cette marmite-là. C’est la dernière qui sonne juste. Les autres ont sauvé le quartier, depuis elles font « ploc ».', { mood: 'peine', if: si('coeur.alerte', 'marmites') }],
      ],
      pick: [
        { text: 'Vous étiez au courant, pour la vallée ?', to: 'poires' },
        { text: '[Nouer le tablier et se taire]', to: 'tablier' },
        { text: 'Et s’il y en a un qui se lève ?', to: 'os' },
      ],
    },
    poires: {
      say: [
        ['gorobei', 'Moi, je sais qui mange quoi. C’est tout ce que je sais.'],
        ['gorobei', 'Il y a dix ans, j’ai cessé d’acheter des poires dures. Du jour au lendemain. Je me suis dit : tiens, la mode a changé.', { mood: 'peine', shot: 'close' }],
      ],
      do: { set: ['conseil.cuisine', 'poires'] },
    },
    tablier: { say: [['gorobei', 'Voilà quelqu’un qui comprend la cuisine. Le nœud derrière. Devant, c’est pour les gens qui ont le temps.', { mood: 'joie' }]], do: [{ set: ['conseil.cuisine', 'tablier'] }, { bond: ['gorobei', 1] }] },
    os: { say: [['gorobei', 'On lui sert un os. Personne n’a jamais quitté une table avec un os à moitié rongé. Et après, on me dit que je ne fais pas de politique.', { mood: 'ruse' }]], do: { set: ['conseil.cuisine', 'os'] } },
  } },
  // Yorie veut que ce soit la faute d'un autre. À la fin, c'est elle qui compte.
  'coeur.yorie.signature': { who: 'yorie', start: 'a', nodes: {
    a: {
      say: [
        ['yorie', 'Personne n’a demandé l’heure depuis une heure. C’est un record. Donne-moi cette page, tant qu’ils mâchent.'],
        ['yorie', 'Celui du bout ronge encore son os. Gorobei devrait siéger.', { mood: 'ruse', if: si('conseil.cuisine', 'os') }],
        ['yorie', 'Tu as gardé le tablier. Laisse-le. On se méfie moins de quelqu’un qui vient de servir la soupe.', { if: si('conseil.cuisine', 'tablier') }],
        ['yorie', 'Gorobei m’a servi une poire. Dure. Il m’a regardée mâcher comme s’il attendait des aveux.', { mood: 'doute', if: si('conseil.cuisine', 'poires') }],
        ['hero', 'Vous devriez vous asseoir.'],
        ['yorie', 'Je suis assise depuis trente ans. Donne.', { shot: 'close' }],
        ['yorie', '« Les conseils des cinq villes conviennent que le chagrin est un danger pour la paix. » C’est bien tourné. Je me méfie de ce qui est bien tourné.'],
        ['hero', 'Il y a une annexe par ville. Je connais celle de la ville de pluie.', { mood: 'peine', if: { flag: 'cloche.ame' } }],
        ['yorie', 'Tu la connais, ou tu es dedans ?', { mood: 'doute', if: { flag: 'cloche.ame' } }],
        ['hero', 'Dernière ligne.', { mood: 'peine', if: { flag: 'cloche.ame' } }],
        ['yorie', '« Annexe du village. Une vallée, en amont. Habitants : néant. Adopté à l’unanimité. » Tiens. Il y a donc eu une deuxième fois.', { mood: 'ruse' }],
        ['yorie', 'Kuzuri a signé. Un trait bien droit, il n’a même pas appuyé. Et au-dessous…', { mood: 'doute' }],
        ['yorie', 'Non.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'C’est votre écriture.', to: 'ecriture' },
        { text: 'On a pu vous imiter.', to: 'imiter' },
        { text: '[Regarder ailleurs]', to: 'ailleurs' },
      ],
    },
    ecriture: { say: [['yorie', 'C’est mon Y. J’ai mal au poignet quand je fais cette boucle. Alors je la garde pour les choses importantes.', { mood: 'peine', shot: 'close' }]], to: 'jour', do: { set: ['conseil.signature', 'ecriture'] } },
    imiter: { say: [['yorie', 'Merci. Non. On imite une signature. On n’imite pas un mal de poignet. Cette boucle, je ne me l’inflige que pour les choses importantes.', { mood: 'peine', shot: 'close' }]], to: 'jour', do: { set: ['conseil.signature', 'imiter'] } },
    ailleurs: { say: [['yorie', 'Tu regardes le plafond. C’est gentil. C’est bien pire. Oui, c’est mon Y, avec la boucle qui me fait mal au poignet.', { mood: 'peine', shot: 'close' }]], to: 'jour', do: { set: ['conseil.signature', 'ailleurs'] } },
    jour: {
      say: [
        ['hero', 'Vous vous rappelez quoi, de ce jour-là ?'],
        ['yorie', 'Qu’il pleuvait. Que le thé sentait le citron. Que j’avais mal au poignet, justement, et que je n’ai pas cherché pourquoi.', { mood: 'peur' }],
        ['yorie', 'Et qu’il faisait froid. J’ai pensé : un courant d’air. Tu vois, je les collectionne.', { mood: 'peur', if: si('conseil.seance', 'peur') }],
        ['yorie', 'Et qu’ensuite, j’ai dormi onze heures. Je te l’ai raconté tout à l’heure comme une bonne histoire.', { mood: 'peine', if: si('conseil.seance', 'dormir') }],
        ['yorie', 'Et que j’avais faim. « Vivement midi. » Je l’ai gravé sous ma chaise. Je l’ai peut-être voté aussi.', { mood: 'peine', if: si('conseil.seance', 'dessous') }],
        ['yorie', 'Des semaines que je fais vider les armoires. J’ai fait pleurer un greffier. Je cherchais qui nous avait volé ce livre.', { mood: 'colère' }],
        ['hero', 'C’était dans votre panier, à la cour du greffe.'],
        ['yorie', 'Qu’est-ce que c’est que cette horreur ?', { mood: 'doute' }],
        ['hero', 'Une écharpe. Avec un nœud tous les trois doigts.'],
        ['yorie', 'Un rang par discours, c’est ma règle. Un nœud, je n’en fais que pour compter. Tiens le bout. Tire.'],
        ['yorie', 'Trente. Soixante. Ne me parle pas. Cent.', { mood: 'peur' }],
        ['hero', 'Il en reste douze.'],
        ['yorie', 'Cent douze.', { shot: 'wide' }],
        ['yorie', '« Habitants : néant. » J’ai levé la main, et pendant ce temps-là, mes doigts comptaient les gens.', { mood: 'peine', shot: 'close' }],
      ],
      do: { set: 'coeur.pacte' },
      pick: [
        { text: 'Une partie de vous n’était pas d’accord.', to: 'accord' },
        { text: 'Cent douze personnes, et il en reste un tricot.', to: 'dur' },
        { text: '[Lui passer l’écharpe autour du cou]', to: 'cou' },
      ],
    },
    accord: { say: [['yorie', 'Alors quelqu’un m’avait prévenue, et c’était moi. Je ne me suis pas écoutée.', { mood: 'peine' }]], to: 'table', do: { set: ['conseil.echarpe', 'accord'] } },
    dur: { say: [['yorie', 'Oui. Parle-moi encore comme ça. Les autres vont être gentils, et je ne saurai plus où me mettre.', { mood: 'peine' }]], to: 'table', do: { set: ['conseil.echarpe', 'dur'] } },
    cou: {
      say: [
        ['yorie', 'Elle gratte.'],
        ['yorie', 'Elle gratte énormément.', { mood: 'peine' }],
      ],
      to: 'table', do: [{ set: ['conseil.echarpe', 'cou'] }, { bond: ['yorie', 1] }],
    },
    table: {
      say: [
        ['yorie', 'Ils ont fini. Ils nous regardent. Celui du fond a de la soupe au menton. C’est devant ce menton-là que je vais devoir le dire.', { mood: 'ruse', shot: 'wide' }],
      ],
      pick: [
        { text: 'C’est à vous de le faire.', to: 'seule' },
        { text: 'Restez assise. Je vais lire.', to: 'lire' },
        { text: 'On peut aussi ranger la page.', to: 'ranger' },
      ],
    },
    ranger: {
      say: [
        ['yorie', 'C’est un piège ?', { mood: 'doute' }],
        ['hero', 'C’est une vraie question. La dernière fois, on ne vous a pas laissé le temps d’en poser.'],
        ['yorie', 'Huit minutes. C’est noté en haut à droite. Huit minutes, thé compris. Pousse-toi.', { mood: 'colère', shot: 'close' }],
      ],
      to: 'seule',
    },
    seule: {
      say: [
        ['yorie', 'Aide-moi à me lever. Non, laisse. Si tu m’aides, ils croiront que je tombe.'],
        ['yorie', 'Conseillers. Posez vos bols. J’ai signé une chose affreuse, et j’ai très bien dormi.', { mood: 'peine', shot: 'wide' }],
        ['yorie', 'Voilà. Le plus difficile, c’était « posez vos bols ».', { mood: 'épuisé', shot: 'close' }],
      ],
      to: 'fin', do: [{ set: ['coeur.aveu', 'yorie'] }, { bond: ['yorie', 1] }],
    },
    lire: {
      say: [
        ['yorie', 'Lis lentement. Et quand tu arriveras à mon nom, ne baisse pas la voix.'],
        ['hero', 'Je n’allais pas la baisser.'],
        ['yorie', 'Si. Tu respirais déjà de travers. J’entends très bien ce qu’on veut m’épargner.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['coeur.aveu', 'hero'] },
    },
    fin: {
      say: [
        ['yorie', 'Maintenant, ils ont honte. Chez les meilleurs, ça tient une demi-journée. Trouve-moi quelqu’un qui revient de cette vallée avant qu’ils aient des excuses.'],
        ['hero', 'Et vous ?'],
        ['yorie', 'Moi, je recompte.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
  // Kaede veut parler de la boîte aux lettres pour ne pas parler de la dame.
  'coeur.kaede.boite': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Pas là, je viens de laver. Et puis si. Marche où tu veux.', { mood: 'doute' }],
        ['hero', 'Vous avez de la boue jusqu’aux genoux.'],
        ['kaede', 'Le sentier du moulin. À gauche à la souche, et puis tout droit. Plus haut que l’eau.'],
        ['kaede', 'D’habitude, je m’arrête à la pierre plate. Je pense au dîner, et je rentre. Cette fois, j’ai pensé au dîner et j’ai continué.'],
        ['kaede', 'J’avais mon coupe-papier dans la poche. Je l’ai serré tout du long. Contre une montagne, c’est idiot.', { mood: 'ruse', if: si('kaede.plis', 'ouvre') }],
        ['hero', 'Et là-haut ?'],
        ['kaede', 'Des cheminées.', { mood: 'peine', shot: 'wide' }],
        ['kaede', 'Quand l’eau a pris le hameau, ils ont démonté les maisons et ils les ont remontées au-dessus. L’eau a grimpé. Ils ont recommencé. Trois fois.', { mood: 'peine' }],
        ['kaede', 'La boîte aux lettres aussi. Trois fois. Elle déborde. Ils croient que le courrier a du retard.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Qui vous a ouvert ?', to: 'dame' },
        { text: 'Ils sont combien ?', to: 'compte' },
        { text: 'De la boue aux genoux, et les semelles propres.', to: 'semelles' },
      ],
    },
    semelles: { say: [['kaede', 'Tu deviens pénible, comme élève.', { mood: 'ruse' }]], to: 'dame' },
    dame: {
      say: [
        ['kaede', 'Une vieille dame. Elle a dit : « Te voilà. Essuie tes pieds. » J’ai essuyé mes pieds.'],
        ['hero', 'Et ensuite ?'],
        ['kaede', 'Je l’ai appelée madame. Elle n’a rien répondu. Elle est allée surveiller une casserole. Il n’y avait rien dedans.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin', do: [{ set: ['conseil.hameau', 'dame'] }, { bond: ['kaede', 1] }],
    },
    compte: {
      say: [
        ['kaede', 'Cent douze. J’ai compté deux fois. Les poules à part. Elles l’ont mal pris.', { mood: 'joie' }],
        ['hero', 'Quelqu’un vous a parlé ?'],
        ['kaede', 'Une dame. J’ai dit que j’étais pressée.', { mood: 'peur' }],
        ['hero', 'Vous n’êtes jamais pressée. Vous êtes à l’heure.'],
        ['kaede', 'Voilà. Elle aussi, elle a fait cette tête-là.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['conseil.hameau', 'compte'] },
    },
    fin: {
      say: [
        ['kaede', 'Le poirier m’est revenu. Mon grand-père aussi. Et dans la cuisine, il y a quelqu’un de dos, qui couche des poires dans la paille.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Elle finira par se retourner.'],
        ['kaede', 'Il faudrait que l’eau lui en laisse le temps.', { mood: 'peur' }],
        ['hero', 'Si Kuzuri ferme la grande vanne ?'],
        ['kaede', 'L’eau prend encore vingt pieds. J’ai regardé au-dessus de leurs maisons. Il n’y a plus de montagne.', { mood: 'colère', shot: 'wide' }],
        ['kaede', 'Va lui parler, toi. En face, pas à côté. Moi, je crierais, et il me dirait merci.', { mood: 'colère' }],
      ],
    },
  } },
  // Kuzuri veut qu'on trouve une erreur dans son calcul. Il ne l'avouera pas.
  'coeur.kuzuri.preavis': { who: 'kuzuri', start: 'a', nodes: {
    a: {
      say: [
        ['kuzuri', 'En face. Très bien. Les gens qui viennent se plaindre s’assoient à côté.', { mood: 'ruse' }],
        ['kuzuri', 'Du thé ? Il est tiède. Je t’attendais il y a vingt minutes.'],
      ],
      pick: [
        { text: '[Poser la page sur ses règles]', to: 'page' },
        { text: '[Boire le thé sans le quitter des yeux]', to: 'the' },
        { text: 'Cent douze personnes.', to: 'direct' },
      ],
    },
    page: { say: [['kuzuri', 'Merci. Attention, tu les tords. Je me demandais combien de temps il te faudrait. J’avais parié sur quatre cloches.', { mood: 'doute' }]], to: 'b', do: { set: ['conseil.table', 'page'] } },
    the: { say: [['kuzuri', 'Tu le bois. D’habitude, on le repose sans y toucher, pour me faire comprendre quelque chose.', { mood: 'doute' }]], to: 'b', do: { set: ['conseil.table', 'the'] } },
    direct: { say: [['kuzuri', 'Cent douze. Merci. En général, on me dit « des gens ». Ça ne m’aide pas.', { mood: 'calme' }]], to: 'b', do: { set: ['conseil.table', 'direct'] } },
    b: {
      say: [
        ['kuzuri', 'Je vais te répondre avec des chiffres. Ils ne haussent jamais la voix.'],
        ['kuzuri', 'Neuf jours de pluie en montagne. La grande digue cède demain soir. L’eau ira quelque part. Ici, neuf mille quatre cents personnes. Là-haut, cent douze.'],
        ['hero', 'Vous avez écrit « néant ».', { mood: 'colère' }],
        ['kuzuri', 'Avec le vrai chiffre, le conseil n’aurait pas voté. Avec celui-là, il a pu dormir.'],
        ['kuzuri', 'Il y a onze ans, je tenais la perche. On repêche par les vêtements, c’est plus solide. Trois cent quarante, dans les quartiers du bas.', { mood: 'peine' }],
        ['kuzuri', 'Depuis, zéro. Je suis très attaché à ce zéro.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Et dans la vallée, le jour de la bataille ?', { mood: 'colère', if: { flag: 'guerre.crue' } }],
        ['kuzuri', 'J’avais prévenu. Par écrit, avec l’heure. Le conseil a classé le pli sans l’ouvrir. Je les ai comptés quand même, dans une autre colonne.', { mood: 'peine', shot: 'close', if: { flag: 'guerre.crue' } }],
        ['kuzuri', 'Dix ans de cloches, aucune guerre. Depuis que tu les fais taire, trois. Je ne reproche rien. Je note.', { if: { all: [{ flag: 'guerre.col' }, { flag: 'guerre.rives' }, { flag: 'guerre.crue' }] } }],
      ],
      pick: [
        { text: 'Ils se battent parce qu’on leur avait volé leurs morts.', to: 'paix' },
        { text: 'Il reste un jour. Prévenez la vallée.', to: 'messagers' },
        { text: 'Comment s’appellent-ils ?', to: 'noms' },
      ],
    },
    paix: { say: [['kuzuri', 'C’est exact. Et quatre mille enfants ont grandi sans voir une armée. Je ne sais pas comment on pèse l’un contre l’autre. J’ai essayé avec une vraie balance.', { mood: 'doute' }]], to: 'canaux', do: { set: ['conseil.chiffres', 'paix'] } },
    messagers: { say: [['kuzuri', 'J’ai envoyé sept messagers en dix ans. Ils sont revenus avec du pain et aucun souvenir. Maintenant, ce serait possible. Il faut deux jours, et l’eau m’en laisse un.', { mood: 'épuisé' }]], to: 'canaux', do: { set: ['conseil.chiffres', 'messagers'] } },
    noms: {
      say: [
        ['kuzuri', 'Qui ?'],
        ['hero', 'Les cent douze.'],
        ['kuzuri', 'Ah. Il n’y a pas de colonne.', { mood: 'doute', shot: 'close' }],
      ],
      to: 'canaux', do: { set: ['conseil.chiffres', 'noms'] },
    },
    canaux: {
      say: [
        ['hero', 'Il existe une autre solution. Vous calculez tout. Vous l’avez calculée.'],
        ['kuzuri', 'En dix ans, personne ne me l’avait demandé.', { mood: 'doute', shot: 'close' }],
        ['kuzuri', 'Quatre canaux, sous le village. On les ouvre ensemble, et l’eau se partage. Un pied dans chaque maison, pendant une nuit. Quatre mille tapis.'],
        ['hero', 'Alors ouvrons-les.'],
        ['kuzuri', 'Ils n’ont jamais servi. Une chance sur cinq que l’un d’eux crève. Je sais même lequel. Celui qui passe sous l’école.', { mood: 'peur' }],
        ['kuzuri', 'Voici une plume. Tu signes ?', { shot: 'close' }],
      ],
      pick: [
        { text: '[Prendre la plume et signer]', to: 'signer' },
        { text: 'Je poserais d’abord la question à l’école.', to: 'ecole' },
        { text: '[Reposer la plume]', to: 'reposer' },
      ],
    },
    signer: { say: [['kuzuri', 'Quatre secondes. Moi aussi, la première fois, j’ai mis quatre secondes.', { mood: 'peine' }]], to: 'preavis', do: { set: ['conseil.canaux', 'signer'] } },
    ecole: { say: [['kuzuri', 'Leur poser la question. Je n’y ai pas pensé. Ce n’est écrit nulle part, que je n’y ai pas pensé.', { mood: 'peine' }]], to: 'preavis', do: { set: ['conseil.canaux', 'ecole'] } },
    reposer: { say: [['kuzuri', 'Voilà. Maintenant, tu sais à quoi j’occupe mes nuits.', { mood: 'épuisé' }]], to: 'preavis', do: { set: ['conseil.canaux', 'reposer'] } },
    preavis: {
      say: [
        ['kuzuri', 'Alors, le préavis. À la nuit, mes équipes viendront tourner la grande vanne, sous la porte. J’ai prévu une heure. Pensez à rentrer les pots de fleurs.'],
        ['hero', 'On peut vous arrêter tout de suite.', { mood: 'colère' }],
        ['kuzuri', 'Vous pouvez. La clé est déjà en bas, avec soixante personnes qui savent lire un plan.'],
        ['hero', 'Et si on refuse ?'],
        ['kuzuri', 'Alors deux heures. Merci d’avoir prévenu.', { shot: 'close' }],
      ],
    },
  } },
  'coeur.yorie.ordres': { who: 'yorie', start: 'a', nodes: {
    a: {
      say: [
        ['yorie', 'Assieds-toi. Doucement. Elle penche à gauche quand on a donné un ordre.'],
        ['yorie', 'Rokuro monte à la vallée avec toutes ses charrettes. Il dit que ses deux Patience n’ont jamais autant mérité leur nom.', { mood: 'joie', if: ordre('bank') }],
        ['yorie', 'Les charpentiers clouent la porte. Le boulanger aussi. Il cloue très mal, mais personne n’ose toucher à sa conviction.', { mood: 'joie', if: ordre('armor') }],
        ['yorie', 'Deux éclaireuses sont descendues dans les conduites avec une lampe et douze boulettes. Elles ont précisé que les boulettes étaient indispensables.', { mood: 'ruse', if: ordre('spy') }],
        ['yorie', 'Et le troisième ordre ?', { shot: 'close' }],
        ['hero', 'La vallée. Je n’ai envoyé personne.', { mood: 'peine', if: sansOrdre('bank') }],
        ['hero', 'La porte. Ils la tiendront avec ce qu’ils ont.', { mood: 'peine', if: sansOrdre('armor') }],
        ['hero', 'Les conduites. Il sera tranquille, en bas.', { mood: 'peine', if: sansOrdre('spy') }],
      ],
      pick: [
        { text: 'Dites-moi que c’était le bon choix.', to: 'bon' },
        { text: 'Comment on dort, après ?', to: 'dormir' },
        { text: '[Caler le pied de la chaise avec un papier]', to: 'caler' },
      ],
    },
    bon: { say: [['yorie', 'Non. On me l’a beaucoup dit, dans cette pièce. Regarde où ça m’a menée.', { mood: 'peine' }]], to: 'fin', do: { set: ['conseil.chaise', 'bon'] } },
    dormir: { say: [['yorie', 'Mal, si tout va bien.', { mood: 'peine', shot: 'close' }]], to: 'fin', do: { set: ['conseil.chaise', 'dormir'] } },
    caler: {
      say: [
        ['yorie', 'Enlève ça.', { mood: 'colère' }],
        ['yorie', 'On me l’a réparée, il y a dix ans. Je l’ai recassée la même semaine, à coups de talon. Je viens de comprendre pourquoi.', { mood: 'doute', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['conseil.chaise', 'caler'] },
    },
    fin: { say: [['yorie', 'Va à la porte. Genjirô demande si le conseil a prévu des chaises pour les assiégés. Je lui ai répondu qu’elles boitaient.', { mood: 'ruse' }]] },
  } },

  // ——— 14 · Tenir la porte ———
  // Genjirô veut avoir l'air occupé. Il graisse pour ne pas regarder la route.
  'coeur.genjiro.graisse': { who: 'genjiro', start: 'a', nodes: {
    a: {
      say: [
        ['genjiro', 'Passe-moi la graisse. Non, le petit pot. Le grand, c’est mon déjeuner.'],
        ['hero', 'Vous graissez les gonds ?'],
        ['genjiro', 'Vingt ans qu’elle grince. Si elle doit tomber ce soir, je veux qu’elle tombe proprement.', { mood: 'ruse' }],
        ['hero', 'Kuzuri a prévu une heure. Soixante personnes.'],
        ['genjiro', 'Soixante. Oui. Soixante, ce serait bien.', { mood: 'peur' }],
        ['genjiro', 'Regarde la route. Non, toute la route.', { mood: 'peur', shot: 'wide' }],
        ['genjiro', 'Cinq colonnes. Une par ville. Toutes ce soir, à la même heure. Même les mariages ne sont pas aussi bien organisés.', { mood: 'peur' }],
        ['hero', 'Elles viennent chercher la page.'],
        ['genjiro', 'La page, et quelqu’un à qui crier dessus. J’en ai vu un qui répétait ses phrases en marchant. Il s’arrêtait toujours au même mot.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Il est à quoi, le beignet ?', if: si('col.attente', 'beignet'), to: 'beignet' },
        { text: 'De quoi avez-vous besoin ?', to: 'banc' },
        { text: 'Vous avez le droit de rentrer chez vous.', to: 'rentrer' },
        { text: 'Vous tremblez.', to: 'trembler' },
      ],
    },
    beignet: {
      say: [
        ['genjiro', 'Quel beignet ?'],
        ['genjiro', 'Ah.', { mood: 'peine' }],
        ['genjiro', 'Patate douce. Tu l’avais donc gardée, cette question.', { mood: 'joie', shot: 'close' }],
      ],
      to: 'fin', do: [{ set: ['porte.genjiro', 'beignet'] }, { bond: ['genjiro', 1] }],
    },
    banc: { say: [['genjiro', 'De corde, de tapis, et d’un banc. Le banc, c’est pour après. On oublie toujours qu’il y a un après.', { mood: 'calme' }]], to: 'fin', do: { set: ['porte.genjiro', 'banc'] } },
    rentrer: { say: [['genjiro', 'Rentrer chez soi, c’est passer ici. Si je m’en vais, plus personne ne rentre. Moi compris.', { mood: 'joie' }]], to: 'fin', do: { set: ['porte.genjiro', 'rentrer'] } },
    trembler: { say: [['genjiro', 'Oui. Ça tient chaud. Passe-moi le chiffon.', { mood: 'peur' }]], to: 'fin', do: { set: ['porte.genjiro', 'trembler'] } },
    fin: { say: [['genjiro', 'Fais le tour des quartiers, et prends ce qu’on te donne. Les gens donnent n’importe quoi, ces soirs-là. On finit toujours par s’en servir.']] },
  } },
  // Ce que Heita voit dépend des cinq choix de ville.
  'coeur.heita.colonnes': { who: 'heita', start: 'a', nodes: {
    a: {
      say: [
        ['heita', 'Qui va là ? Ah, c’est toi. Tu as vu ? J’ai attendu la réponse.', { mood: 'joie' }],
        ['heita', 'Trois cents personnes, cinq bannières. J’ai donné un prénom à chacune, comme pour les canards. Ça m’aide à tenir le crayon.', { mood: 'peur' }],
        ['shinobi.shikamaru', 'Les chefs regardent nos archers. Les autres regardent les bannières. Naruto, tu peux me prêter cinq clones ?'],
        ['shinobi.naruto', 'Je t’en fais cent si tu veux !'],
        ['shinobi.shikamaru', 'Cinq. Un par bannière. Et chacun revient avec les premiers mots qu’il entend. Si tu parles avant eux, on aura cinq fois ton avis.', { mood: 'ruse' }],
        ['shinobi.naruto', 'D’accord, d’accord. Hé, Heita, t’as déjà noté qui est devant ?'],
        ['hero', 'Lis-moi ça.'],
        ['heita', 'La ville de verre avance d’un seul bloc, en parlant fort. Toute la place est venue. Il y en a un qui a apporté sa chaise.', { if: si('suna.choix', 'foule') }],
        ['heita', 'La ville de verre marche par familles. Celles des puisatiers sont devant, et personne n’ose les doubler.', { if: si('suna.choix', 'familles') }],
        ['heita', 'La ville de pierre est grise jusqu’aux sourcils. C’est de la poussière de mine. Quand l’un tousse, les autres l’attendent.', { if: si('iwa.choix', 'ouvrir') }],
        ['heita', 'La ville de pierre traîne un bloc gravé, à douze. Ils le posent à chaque pause, et ils le relisent.', { if: si('iwa.choix', 'graver') }],
        ['hero', 'Respire, Heita.'],
        ['heita', 'En tête de la ville des cimes, une championne. Elle porte deux gourdes et ne boit que dans une.', { if: si('kumo.choix', 'avant') }],
        ['heita', 'La championne de la ville des cimes ferme la marche. Elle regarde ses pieds comme s’ils lui devaient une explication.', { if: si('kumo.choix', 'apres') }],
        ['heita', 'Le port de brume est à pied. Ils tanguent. L’un d’eux a le mal de terre, je l’ai écrit avec un point d’interrogation.', { if: si('kiri.choix', 'quai') }],
        ['heita', 'Le port de brume remonte la rivière avec un navire beaucoup trop grand pour elle. Il a déjà emporté une corde à linge.', { if: si('kiri.choix', 'large') }],
        ['heita', 'Et la ville de pluie, sous des parapluies. Un monsieur a demandé à notre éclaireur si tu avais bien pris le tien.', { shot: 'close', if: si('ame.choix', 'dire') }],
        ['heita', 'Et la ville de pluie, sous des parapluies. Un monsieur en porte deux. Il n’a pas su dire pour qui était l’autre.', { shot: 'close', if: si('ame.choix', 'taire') }],
      ],
      pick: [
        { text: 'Écris que ce ne sont pas des monstres.', to: 'monstres' },
        { text: 'Descends de cette échelle, Heita.', to: 'echelle' },
        { text: '[Regarder longtemps la cinquième bannière]', if: { flag: 'cloche.ame' }, to: 'banniere' },
      ],
    },
    monstres: { say: [['heita', 'C’est fait. Page trois. Juste avant « j’ai très envie d’aller aux toilettes ».', { mood: 'joie' }]], do: { bond: ['heita', 1] } },
    echelle: { say: [['heita', 'La dernière fois que j’ai quitté mon poste, c’était pour un beignet, et quelqu’un est passé. Je reste. J’ai apporté le beignet.', { mood: 'ruse' }]], do: { bond: ['heita', 1] } },
    banniere: {
      say: [
        ['heita', 'Tu connais quelqu’un, là-dedans ?', { mood: 'doute' }],
        ['hero', 'Je connais un parapluie.', { mood: 'peine', shot: 'close' }],
        ['heita', 'Je n’écris pas ça, hein ? Ou je l’écris au crayon.', { mood: 'peine' }],
      ],
      do: { bond: ['heita', 1] },
    },
  } },
  // Takeru veut qu'on lui promette de ne pas l'oublier. Il parle de sa place.
  'coeur.takeru.poste': { who: 'takeru', start: [{ if: retour, to: 'ami' }, 'inconnu'], nodes: {
    ami: {
      say: [
        ['takeru', 'Tu es en retard. J’ai déjà pris la meilleure place.', { mood: 'ruse' }],
        ['hero', 'Laquelle ?'],
        ['takeru', 'Celle à ta droite. Elle est en plein vent et il y a une flaque. C’est parfait.', { mood: 'joie' }],
        ['hero', 'Ils sont trois cents, Takeru.'],
        ['takeru', 'Je sais compter. Je suis allé jusqu’à trente, et puis j’ai regardé tes pieds. Ils ne bougeaient pas, alors j’ai arrêté.', { mood: 'peur' }],
      ],
      to: 'nom',
    },
    inconnu: {
      say: [
        ['takeru', 'Ta droite est prise. C’est moi. J’ai posé mon sac pour garder la place.'],
        ['hero', 'Quelqu’un la voulait ?'],
        ['takeru', 'Non. J’ai quand même posé mon sac.', { mood: 'doute' }],
        ['takeru', '{nom}. Je l’ai redit en venant. Toujours rien derrière. Mais il me fait marcher plus vite, c’est curieux.', { mood: 'peine', if: { flag: 'coeur.promesse' } }],
        ['hero', 'Ferme ta garde à droite quand tu fatigues.'],
        ['takeru', 'Tu me dis ça comme on dit « mets ton écharpe ».', { mood: 'joie' }],
      ],
      to: 'nom',
    },
    nom: {
      say: [['takeru', 'S’ils passent, écris mon nom quelque part. En grand. Sur un truc qui ne brûle pas.', { mood: 'peur', shot: 'close' }]],
      pick: [
        { text: 'C’est déjà écrit. Au dos de ma sacoche.', to: 'sacoche' },
        { text: 'Tu l’écriras toi-même demain.', to: 'demain' },
        { text: '[Nouer un ruban à sa manche]', to: 'ruban' },
      ],
    },
    sacoche: {
      say: [
        ['takeru', 'Au dos ? Je mérite le devant. Je suis obligé de rentrer pour qu’on en discute.', { mood: 'joie', if: retour }],
        ['takeru', 'Déjà ? Depuis quand ?', { mood: 'doute', if: oubli }],
        ['hero', 'Depuis avant.', { mood: 'peine', if: oubli }],
        ['takeru', 'Alors il va falloir que je rentre le lire.', { mood: 'peine', shot: 'close', if: oubli }],
      ],
      do: { set: ['porte.takeru', 'sacoche'] },
    },
    demain: {
      say: [
        ['takeru', 'Avec une faute, exprès. Pour t’entendre râler.', { mood: 'joie', if: retour }],
        ['takeru', 'Tu parles de demain comme quelqu’un qui l’a déjà visité. Ça me va.', { mood: 'calme', if: oubli }],
      ],
      do: { set: ['porte.takeru', 'demain'] },
    },
    ruban: {
      say: [
        ['takeru', 'C’est quoi, ça ?'],
        ['hero', 'C’est pour te retrouver dans le tas.'],
        ['takeru', 'Tu m’as déjà cherché dans un tas. J’ai trouvé ça un peu long, si tu veux mon avis.', { mood: 'joie', if: retour }],
        ['takeru', 'On ne m’a jamais cherché dans un tas. Serre bien le nœud.', { mood: 'peine', shot: 'close', if: oubli }],
      ],
      do: { set: ['porte.takeru', 'ruban'] },
    },
  } },
  // Les dix minutes de calme. Mio veut une promesse, et sait qu'on ne promet pas.
  'coeur.mio.soupe': { who: 'mio', start: 'a', nodes: {
    a: {
      say: [
        ['mio', 'Pousse-toi. Non, dans l’autre sens. Voilà. Comme ça, on a chaud à deux.'],
        ['mio', 'Gorobei en a fait pour tout le mur. Il dit que si on perd, il ne veut pas leur laisser les restes.', { mood: 'ruse' }],
        ['hero', 'Kaede sait que tu es là ?'],
        ['mio', 'Elle sait que je suis quelque part.', { mood: 'ruse' }],
        ['mio', 'Ils sont combien, dehors ?'],
        ['hero', 'Trois cents.'],
        ['mio', 'Et ils ont mangé ?', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Je ne crois pas.', to: 'corde' },
        { text: 'Ils sont en colère, Mio.', to: 'colere' },
        { text: 'Et toi, tu as peur ?', to: 'peur' },
      ],
    },
    corde: { say: [['mio', 'Alors c’est normal qu’ils soient fâchés. Kaede aussi, avant midi. Je vais demander une corde et la grande marmite.', { mood: 'joie' }]], to: 'nuit', do: { set: ['porte.soupe', 'dehors'] } },
    colere: {
      say: [
        ['mio', 'Moi aussi, quand j’ai faim et qu’il manque quelqu’un. Kaede me donne un bol et elle s’assoit à côté. Elle ne dit rien.', { mood: 'peine' }],
        ['mio', 'Il nous faudrait une corde. Et une très grande marmite.', { mood: 'doute' }],
      ],
      to: 'nuit', do: { set: ['porte.soupe', 'dehors'] },
    },
    peur: { say: [['mio', 'Oui. Mais je tiens les bols. Comme ça, ça ne tremble que dans la soupe.', { mood: 'peur' }]], to: 'nuit', do: [{ set: ['porte.soupe', 'peur'] }, { bond: ['mio', 1] }] },
    nuit: {
      say: [
        ['mio', 'Tu entends ? Il n’y a même plus les grenouilles.', { shot: 'wide' }],
        ['hero', 'Elles attendent.'],
        ['mio', 'J’ai allumé la lampe de la cour. Je l’ai posée en haut, cette fois. Comme ça, on voit l’adresse depuis le mur.'],
        ['mio', 'Bois la moitié. L’autre moitié, c’est pour après.'],
        ['hero', 'Elle sera froide.'],
        ['mio', 'Je m’en fiche. Je veux que tu aies un bol à finir.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
  // Le silence.
  'coeur.yorie.mur': { who: 'yorie', start: 'a', nodes: {
    a: {
      say: [
        ['yorie', 'Aide-moi à descendre. Cette fois, je veux bien.', { mood: 'épuisé' }],
        ['yorie', 'Écoute.', { shot: 'wide' }],
        ['hero', 'On n’entend rien.'],
        ['yorie', 'Trois cents personnes, et quelqu’un qui se mouche au dernier rang. Je n’ai jamais obtenu ça au conseil.', { mood: 'épuisé' }],
        ['yorie', 'Je leur ai lu la page. La deuxième fois, on avoue mieux. On sait où respirer.', { mood: 'peine', if: si('coeur.aveu', 'yorie') }],
        ['yorie', 'Au conseil, tu l’avais lue à ma place. Ce soir, c’était mon tour. Ma voix a tenu. Mes genoux, non.', { mood: 'peine', if: si('coeur.aveu', 'hero') }],
        ['yorie', 'Tu leur as crié de me laisser finir. De tout là-haut, je n’ai entendu que ça.', { mood: 'peine', if: si('portes.cinq', 'finir') }],
        ['yorie', 'Tu leur as dit que personne ne nous avait forcés. C’était à moi de le dire. Tu m’as volé ma phrase, et je t’en remercie.', { mood: 'peine', if: si('portes.cinq', 'avoue') }],
        ['yorie', 'Tu te tenais au milieu, les bras écartés. Ils passaient des deux côtés en s’excusant. D’en haut, on aurait dit un rocher très poli.', { mood: 'joie', if: si('portes.cinq', 'milieu') }],
        ['hero', 'Qu’est-ce qu’ils ont répondu ?'],
        ['yorie', 'Un homme a crié un prénom. Puis une femme, un autre. Ça a duré longtemps. Pour une fois, personne ne criait contre quelqu’un.', { mood: 'peine', shot: 'close' }],
        ['shinobi.naruto', 'Mes clones viennent de disparaître. J’ai tout entendu d’un coup.', { mood: 'épuisé' }],
        ['hero', 'Qu’est-ce qu’ils disaient, au premier rang ?'],
        ['shinobi.naruto', 'Les cinq premiers mots ? Cinq prénoms. J’ai cru que ça allait me fendre la tête. T’as de quoi écrire ?', { mood: 'peine', shot: 'close' }],
        ['yorie', 'Le premier, il paraît que tu as attendu à côté de lui, sans rien dire. Moi, je lui aurais demandé de parler plus fort.', { mood: 'peine', if: si('portes.gants', 'attendre') }],
        ['yorie', 'Le premier a retiré ses gants. Tu lui avais dit qu’ils étaient grands. Ils étaient à Umeji. Il les tient par les doigts, maintenant.', { mood: 'peine', if: si('portes.gants', 'dire') }],
        ['yorie', 'Le premier avait les bras en l’air. On m’a dit que tu lui tenais l’échelle. Il n’y avait pas d’échelle. J’ai trouvé ça très raisonnable.', { mood: 'joie', if: si('portes.gants', 'echelle') }],
        ['yorie', 'Et une marmite est descendue du mur, au bout d’une corde. Il est très difficile de finir un siège avec un bol dans les mains.', { mood: 'joie', if: si('porte.soupe', 'dehors') }],
      ],
      pick: [
        { text: 'Il y a des gens qui ne se relèvent pas.', to: 'liste' },
        { text: 'Vous tremblez.', to: 'trembler' },
        { text: '[S’asseoir par terre à côté d’elle]', to: 'terre' },
      ],
    },
    liste: { say: [['yorie', 'Je veux leurs noms. Tous, des deux côtés, avant l’aube. J’ai dit au greffier que je vérifierais lettre par lettre. Il a compris que je ne plaisantais plus.', { mood: 'peine' }]], to: 'fin', do: { set: ['porte.mur', 'liste'] } },
    trembler: { say: [['yorie', 'C’est le mur. Il tremble, et je n’ai pas voulu le laisser faire tout seul.', { mood: 'ruse' }]], to: 'fin' },
    terre: { say: [['yorie', 'Il y a un mur entier pour s’adosser, et tu choisis la flaque. Bon. C’est notre flaque. On l’a gardée.', { mood: 'épuisé' }]], to: 'fin', do: { bond: ['yorie', 1] } },
    fin: { say: [
      ['hero', 'Tiens, Naruto. Écris sur ma manche.'],
      ['shinobi.naruto', 'Tu vas en avoir plein le dos. Après les cinq premiers, j’ai continué d’écouter.'],
      ['yorie', 'Ils veulent savoir qui a fondu ces cloches. Moi aussi. Ils camperont ici jusqu’à la réponse. Je leur ai prêté les couvertures du conseil. Elles n’avaient jamais servi.', { mood: 'ruse' }],
    ] },
  } },
  // Le coût. Genjirô refuse de lâcher ce qu'il tient, parce qu'il devrait le regarder.
  'coeur.genjiro.lance': { who: 'genjiro', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Vous pouvez la lâcher, maintenant.'],
        ['genjiro', 'Non. Si je la lâche, je verrai ce qu’il en reste.', { mood: 'peine', shot: 'close' }],
        ['genjiro', 'Je l’ai mise en travers de la porte. Elle a tenu deux heures. La porte, un peu plus.', { mood: 'épuisé' }],
        ['hero', 'Asseyez-vous.'],
        ['genjiro', 'J’ai gardé la moitié du beignet. Elle est plate. Mange quand même.', { mood: 'joie', if: si('porte.genjiro', 'beignet') }],
        ['genjiro', 'Tu m’avais dit de rentrer chez moi. Je suis rentré. C’est ici.', { mood: 'épuisé', if: si('porte.genjiro', 'rentrer') }],
        ['genjiro', 'J’ai tremblé tout du long. Je confirme, ça tient chaud.', { mood: 'ruse', if: si('porte.genjiro', 'trembler') }],
        ['genjiro', 'Quand tu as levé la main devant eux, le coude était parfait. Je voulais te le redire quand il y aurait moins de monde.', { mood: 'joie', if: si('portes.accueil', 'main') }],
        ['genjiro', '« Un par un, s’il vous plaît. » Et ils ont attaqué en file. Vingt ans que je garde cette porte, et je n’y avais jamais pensé.', { mood: 'joie', if: si('portes.accueil', 'ordre') }],
        ['genjiro', 'Vingt ans d’entailles. Le haut est dehors, en petit bois. Quelqu’un se chauffe avec. Je n’ai pas eu le cœur de réclamer.', { mood: 'peine', shot: 'wide' }],
      ],
      pick: [
        { text: '[Ouvrir ses doigts, un par un]', to: 'doigts' },
        { text: 'On vous en taillera une autre.', to: 'autre' },
        { text: 'Celles-là étaient polies. Elles étaient rentrées.', to: 'rentrees' },
      ],
    },
    doigts: { say: [['genjiro', 'Doucement avec celui-là. Il est d’avant la porte.', { mood: 'épuisé' }]], to: 'reste', do: { bond: ['genjiro', 1] } },
    autre: { say: [['genjiro', 'Bien sûr. Et le bois neuf me demandera à qui sont tous ces gens.', { mood: 'peine' }]], to: 'reste' },
    rentrees: { say: [['genjiro', 'C’est vrai. Ça se tient. Répète-le-moi demain. Ce soir, je suis trop vieux pour que ça marche.', { mood: 'peine' }]], to: 'reste' },
    reste: {
      say: [
        ['genjiro', 'J’ai retrouvé un morceau dans la boue. Celui de la petite d’Isao. Il est dans ma poche, contre moi. Il ne faut pas qu’il brûle, celui-là.', { mood: 'peine', if: { done: 'coeur.maitre' } }],
        ['genjiro', 'Et il me reste le bas. Avec une seule marque dessus. Le hasard n’a vraiment aucune délicatesse.', { mood: 'peine', shot: 'close' }],
        ['hero', 'C’est celle qui ne part pas.'],
        ['genjiro', 'Tu as pensé au banc ! Assieds-toi. C’est la seule partie de la bataille que j’avais préparée.', { mood: 'joie', if: si('porte.genjiro', 'banc') }],
        ['genjiro', 'La petite Mio t’a gardé ton bol sous sa veste. C’est froid et il y a de la laine dedans. Finis-le. Elle regarde.', { mood: 'joie' }],
        ['hero', 'C’est bon. Il y a vraiment de la laine.'],
        ['genjiro', 'Je n’ai tiré de couverture sur aucun visage. Pas une, des deux côtés. J’ai recompté.', { mood: 'joie', if: si('epreuve.coeur.siege', 3) }],
        ['genjiro', 'L’hôpital est plein. On les couche tête-bêche, un des nôtres, un des leurs. Rinô leur interdit de se parler avant demain.', { mood: 'peine', if: { not: si('epreuve.coeur.siege', 3) } }],
        ['genjiro', 'Chut.', { mood: 'peur' }],
        ['genjiro', 'Sous les pavés. C’est le treuil de la grande vanne. Personne n’y touche depuis que j’ai des cheveux blancs.', { mood: 'peur', shot: 'close' }],
        ['genjiro', 'Emmène Takeru. Il est encore là-haut, à garder ta droite. Personne n’a osé lui dire que c’était fini.', { mood: 'joie' }],
      ],
    },
  } },
  // Banri veut qu'on lui pose la bonne question, et prie pour qu'on l'oublie.
  'coeur.banri.sommation': { who: 'coeur.banri', start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'C’était fini depuis une heure, et personne ne me dit rien. Et toi, tu prends une trappe sans moi.', { mood: 'ruse', if: retour }],
        ['takeru', 'C’était fini depuis une heure ? J’ai quand même gardé ta droite. Elle va très bien.', { if: oubli }],
        ['coeur.banri', 'Bonsoir. Banri, chef d’équipe. L’équipe, c’est eux deux.'],
        ['hero', 'On nous en avait promis soixante.', { mood: 'doute' }],
        ['coeur.banri', 'On était soixante, au début. Tous des gens qui savent lire un plan. Ils l’ont lu.', { mood: 'peine', shot: 'close' }],
        ['coeur.banri', 'Bref. Avant de vous taper dessus, je dois vous lire ceci. C’est la procédure.'],
        ['hero', 'Il y a eu une bataille, là-haut.'],
        ['coeur.banri', 'J’ai entendu. On nous avait prévenus : du bruit pendant deux heures, n’y faites pas attention.', { mood: 'doute' }],
        ['coeur.banri', '« Merci de laisser la manœuvre libre. Tout dégât sera remboursé sur facture. » Voilà. Il y a un moment prévu pour les questions.'],
      ],
      pick: [
        { text: 'Vous savez qui habite la vallée.', to: 'vallee' },
        { text: 'On vous paie combien, la nuit ?', to: 'paie' },
        { text: '[Poser la main sur le treuil]', to: 'treuil' },
      ],
    },
    vallee: {
      say: [
        ['coeur.banri', 'Question suivante.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Vous le savez.'],
        ['coeur.banri', 'Je tourne une roue. Elle est lourde, elle est ronde. Question suivante.', { mood: 'colère' }],
      ],
      to: 'fin', do: { set: ['porte.banri', 'vallee'] },
    },
    paie: { say: [['coeur.banri', 'Double et demi, plus un bouillon. Très franchement, j’aurais préféré mon lit.', { mood: 'épuisé' }]], to: 'fin', do: { set: ['porte.banri', 'paie'] } },
    treuil: { say: [['coeur.banri', 'N’y touchez pas, elle pince. Elle m’a pris un ongle en mars. On a des rapports compliqués.', { mood: 'peur' }]], to: 'fin', do: { set: ['porte.banri', 'treuil'] } },
    fin: {
      say: [
        ['coeur.banri', 'Fin des questions. J’ai une manivelle de quarante livres, et je m’excuse d’avance pour vos orteils.', { mood: 'ruse' }],
        ['takeru', 'Moi, il m’en reste une.', { mood: 'ruse' }],
        ['coeur.banri', 'C’est fermé.'],
        ['takeru', 'Tant pis. Je la poserai avec l’épaule.', { mood: 'joie' }],
      ],
    },
  } },
  'coeur.banri.cle': { who: 'coeur.banri', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.banri', 'Bon. J’avais dit une heure. On en est à deux, et je n’ai plus de manivelle.', { mood: 'épuisé' }],
        ['coeur.banri', 'Et mes deux aides ont pointé. À la minute. Je ne peux pas leur en vouloir, c’est moi qui leur ai appris.', { mood: 'peine' }],
        ['takeru', 'Je m’assois sur le treuil. Comme ça, il ne tourne plus.', { mood: 'joie' }],
        ['takeru', 'Aïe.', { mood: 'peur', if: si('porte.banri', 'treuil') }],
        ['coeur.banri', 'Et le bouillon était froid, si vous voulez tout savoir.', { mood: 'ruse', if: si('porte.banri', 'paie') }],
        ['coeur.banri', 'Vous avez remarqué ? Elle n’a pas essayé de vous pincer. Onze ans que je la graisse, moi.', { mood: 'peine', if: si('porte.banri', 'treuil') }],
        ['coeur.banri', 'Votre première question, tout à l’heure. J’ai une réponse. Elle a pris du retard.', { mood: 'peine', if: si('porte.banri', 'vallee') }],
        ['coeur.banri', 'Vous ne m’avez pas demandé qui habite la vallée. D’habitude, on me le demande, et je dis « question suivante ».', { mood: 'peine', if: { not: si('porte.banri', 'vallee') } }],
        ['coeur.banri', 'Il y a trois ans, au pied de la digue, j’ai repêché un cartable. Il y avait un goûter dedans. Frais.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Frais. Au milieu de rien.'],
        ['coeur.banri', 'J’ai reposé le cartable sur la berge. Le lendemain, il n’y était plus. Je n’ai rien dit. Trois ans que je ne dis rien, au tarif de nuit.', { mood: 'peine' }],
        ['hero', 'Où est Kuzuri ?'],
        ['coeur.banri', 'Dans les conduites. Il finit à la main, par l’autre bout. Moi, j’étais le bruit. Les cinq armées aussi. C’est lui qui leur a donné l’heure. Cinq lettres, timbre compris.', { mood: 'ruse' }],
        ['coeur.banri', 'Pas par votre relais. Il a dit que la dame posait des questions, maintenant.'],
        ['hero', 'Elle a gardé un timbre.', { if: si('portes.accueil', 'lettres') }],
        ['coeur.banri', 'Alors il est cuit. Il les colle tous à un demi-doigt du bord. À la règle.', { mood: 'ruse', if: si('portes.accueil', 'lettres') }],
        ['coeur.banri', 'Et il m’a laissé ça. « Si je me trompe, il faudra que quelqu’un puisse rouvrir. » Il a dit « si ». Lui. Ça m’a glacé.', { mood: 'peur', shot: 'close' }],
      ],
      do: { give: 'cle-vanne' },
      pick: [
        { text: 'Rentrez dormir, Banri.', to: 'maison' },
        { text: 'Il nous faudra quelqu’un qui connaît les vannes.', to: 'aide' },
        { text: 'Et le goûter, il est devenu quoi ?', to: 'gouter' },
      ],
    },
    maison: { say: [['coeur.banri', 'Avant la fin du service ? Je vais dire à ma femme que j’ai perdu. Elle va me le faire répéter, tellement ça lui fera plaisir.', { mood: 'joie' }]], do: { set: ['coeur.eclusier', 'maison'] } },
    aide: { say: [['coeur.banri', 'Comptez-moi avec vous. Au tarif de jour. Celle-là, je ne veux pas qu’on puisse dire que je l’ai faite pour le bouillon.', { mood: 'calme' }]], do: { set: ['coeur.eclusier', 'aide'] } },
    gouter: {
      say: [
        ['coeur.banri', 'Je l’ai mangé.', { mood: 'peur', shot: 'close' }],
        ['coeur.banri', 'C’est ça, en fait, que je n’arrivais pas à dire. Montrez-moi une vanne à tenir. N’importe laquelle.', { mood: 'peine' }],
      ],
      do: { set: ['coeur.eclusier', 'aide'] },
    },
  } },

  // ——— 15 · Le maître des écluses ———
  'coeur.rino.regard': { who: 'rino', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Donne la main. L’autre. Celle qui n’est pas en train d’étrangler une clé.'],
        ['rino', 'Tu sens les bains. C’est presque un progrès.', { mood: 'ruse' }],
        ['rino', 'Et il pleut. Ça fait neuf jours qu’elle tombait en montagne. Elle a fini par descendre.', { mood: 'doute', shot: 'wide' }],
        ['hero', 'Il est passé par ici ?'],
        ['rino', 'Mes éclaireuses avaient dévissé trois boulons, en bas. Il les a revissés. Il a laissé un mot pour dire que c’était du travail soigné.', { mood: 'colère', if: ordre('spy') }],
        ['rino', 'Il courait. Il s’est arrêté pour éteindre une lampe qu’on avait oubliée, et il est reparti en courant.', { mood: 'doute', if: sansOrdre('spy') }],
        ['rino', 'Fais voir tes yeux. Tu penses. Arrête, tu saignes du coude et tu penses.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Et s’il avait raison ?', to: 'raison' },
        { text: 'Je n’ai plus de souffle.', to: 'souffle' },
        { text: '[Se laisser glisser contre le mur]', to: 'mur' },
      ],
    },
    raison: {
      say: [
        ['rino', 'Pour les chiffres, sûrement.'],
        ['rino', 'Mais ma mère met une assiette de trop parce qu’elle ne sait pas. Lui, il sait qui manque à table, et il dit que le compte est bon.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['ecluses.doute', 'raison'] },
    },
    souffle: { say: [['rino', 'Si. Il est coincé en bas du dos, là où tu te tiens de travers. Ne bouge pas. Voilà. Ça fera deux ryôs, ou une boulette.', { mood: 'joie' }]], to: 'fin', do: { bond: ['rino', 1] } },
    mur: { say: [['rino', 'Trente secondes. Je compte. À trente et une, je te porte jusqu’en haut de l’avenue, et je raconte à tout le monde que tu as crié.', { mood: 'ruse' }]], to: 'fin', do: { bond: ['rino', 1] } },
    fin: {
      say: [
        ['rino', 'Bon. Kaede veut monter à la tour, avec un sac de courrier. Ce soir. Sous cette pluie. Accompagne-la.'],
        ['hero', 'Qu’est-ce qu’il y a dans le sac ?'],
        ['rino', 'J’ai demandé. Elle a répondu : « Dix ans. » J’ai regardé ses mains, et je n’ai pas insisté.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
  // Kuzuri veut finir. Il laisse trois fois une chance de l'en empêcher.
  'coeur.kuzuri.intro': { who: 'kuzuri', start: 'a', nodes: {
    a: {
      say: [
        ['kuzuri', 'Attention à la troisième dalle, elle glisse. Je l’ai signalée en mars.', { shot: 'wide' }],
        ['kuzuri', 'Merci d’avoir tenu la porte. Il me fallait une heure. Tu m’en as donné deux.'],
        ['hero', 'Vous avez fait venir cinq armées.', { mood: 'colère' }],
        ['kuzuri', 'Elles venaient. J’ai seulement proposé une heure commune. Séparément, elles tombaient un jour de marché.'],
        ['kuzuri', 'Tes charrettes en ont sorti soixante. Merci. Il en reste cinquante-deux. J’ai refait le calcul. Il tombe du même côté, en plus petit.', { mood: 'épuisé', if: ordre('bank') }],
        ['kuzuri', 'J’ai refait le calcul trois fois, cette nuit. J’espérais une erreur. J’en fais si peu, c’est presque un défaut.', { mood: 'épuisé', if: sansOrdre('bank') }],
        ['kuzuri', 'J’ai envoyé un huitième messager. Celui-là se souvient. Il m’a rapporté du pain et une insulte. L’insulte était juste.', { mood: 'peine', if: si('conseil.chiffres', 'messagers') }],
        ['kuzuri', 'Tu m’as parlé de leurs morts. J’y ai réfléchi en tournant la vanne. Je l’ai tournée quand même.', { mood: 'peine', if: si('conseil.chiffres', 'paix') }],
        ['kuzuri', 'Tu m’as demandé leurs noms. J’ai cherché dans tous mes carnets. J’ai trouvé le poids de leurs affaires.', { mood: 'peine', shot: 'close', if: si('conseil.chiffres', 'noms') }],
        ['hero', 'J’ai demandé à une amie si vous aviez raison.', { if: si('ecluses.doute', 'raison') }],
        ['kuzuri', 'Et qu’a-t-elle dit ?', { mood: 'doute', if: si('ecluses.doute', 'raison') }],
        ['hero', 'Elle m’a parlé d’une assiette.', { if: si('ecluses.doute', 'raison') }],
        ['kuzuri', 'Il reste un quart de tour. Ensuite, le village dort au sec.'],
      ],
      pick: [
        { text: 'On ne compte pas les gens comme ça.', to: 'compter' },
        { text: 'Vous parlez de la vallée comme d’une case.', to: 'case' },
        { text: 'Depuis quand n’avez-vous pas dormi ?', to: 'dormi' },
      ],
    },
    compter: {
      say: [
        ['kuzuri', 'Si. En remèdes, en sacs de riz, en sentinelles. Hier, tu as donné deux ordres alors qu’il en fallait trois. Tu les as comptés, toi aussi.', { shot: 'close' }],
        ['hero', 'Oui. Et je peux vous dire à qui j’ai fait du tort.'],
      ],
      to: 'fin', do: { set: ['ecluses.duel', 'compter'] },
    },
    case: {
      say: [
        ['kuzuri', 'J’y avais ma maison. Au pied de la digue. Avec un prunier.', { mood: 'peine' }],
        ['kuzuri', 'C’est la première que j’ai rayée. Je tenais à ce que la règle soit la même pour tout le monde.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['ecluses.duel', 'case'] },
    },
    dormi: {
      say: [
        ['kuzuri', 'Merci.', { mood: 'doute' }],
        ['kuzuri', 'On me demande si j’ai raison. On ne me demande jamais si j’ai dormi. Dix ans et quatre mois. Ça ne change rien à l’addition.', { mood: 'épuisé', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['ecluses.duel', 'dormi'] },
    },
    fin: {
      say: [
        ['kuzuri', 'Je ne suis pas en colère. Je te demande seulement de t’écarter. S’il te plaît.'],
        ['kaede', 'Non.', { mood: 'colère' }],
        ['kuzuri', 'Madame. Il y a dix ans, vous avez livré cinq plis en avance. Je ne vous ai jamais remerciée.'],
        ['kaede', 'Surtout, ne le faites pas.', { mood: 'colère', shot: 'close' }],
        ['kuzuri', 'Bien. J’avais prévu douze minutes pour ce passage.'],
      ],
    },
  } },
  'coeur.kuzuri.half': { who: 'kuzuri', start: 'a', nodes: {
    a: {
      say: [
        ['kuzuri', 'Douze coups portés sur quinze. C’est mieux que mes canaux.', { mood: 'épuisé' }],
        ['hero', 'Cent douze. Dites-moi un nom. Un seul.', { shot: 'close' }],
        ['kuzuri', 'Je n’en ai gardé aucun. C’était plus propre.', { mood: 'peine' }],
        ['kuzuri', 'Et toi, ton troisième ordre ? Tu y penses en te battant. Ça se voit à ton appui. Ne perds jamais ça.', { mood: 'calme', if: si('ecluses.duel', 'compter') }],
        ['kuzuri', 'Le prunier, je l’avais compté dans les pertes. Un prunier. Les gens, je les ai mis dans « divers ».', { mood: 'peine', if: si('ecluses.duel', 'case') }],
        ['kuzuri', 'Quand tu m’as demandé si j’avais dormi, j’ai failli m’asseoir. C’était très adroit, ou très gentil.', { mood: 'doute', if: si('ecluses.duel', 'dormi') }],
        ['kuzuri', 'Laisse-moi finir. J’ai presque fini. Ça fait dix ans que j’ai presque fini.', { mood: 'épuisé', shot: 'close' }],
      ],
    },
  } },
  'coeur.kuzuri.lose': { who: 'kuzuri', start: 'a', nodes: {
    a: {
      say: [
        ['kuzuri', 'Respire. Rien de cassé, j’ai regardé. Je ne tourne pas une vanne avec quelqu’un par terre à côté. Règlement, article quatre.'],
        ['kaede', 'Il s’est assis pour attendre. Il a sorti un petit pain.', { mood: 'colère' }],
        ['kuzuri', 'Vous en voulez la moitié ?', { mood: 'calme' }],
        ['kaede', 'Relève-toi. Vite. Je vais finir par l’accepter.', { mood: 'colère' }],
      ],
    },
  } },
  // Un nom dit à voix haute devant quelqu'un qui aimait la personne : la règle des cloches, sans que personne l'explique.
  'coeur.kuzuri.win': { who: 'kuzuri', start: 'a', nodes: {
    a: {
      say: [
        ['kuzuri', 'Quatorze minutes. J’avais mal évalué.', { mood: 'épuisé' }],
        ['kuzuri', 'Ne touche pas à la roue, elle ne tournera plus sans moi. Il faudrait que je me relève. Je n’en ai aucune envie, c’est nouveau.', { mood: 'épuisé' }],
        ['hero', 'Un nom.', { shot: 'close' }],
        ['kuzuri', 'J’ai dit que je n’en avais gardé aucun. Merci de ne pas m’avoir cru.', { mood: 'peine' }],
        ['kuzuri', 'Fusae. Elle m’offrait des poires quand je venais mesurer l’eau. Petites, très dures. Je l’ai inscrite en premier. Après celle-là, les autres ne coûtaient plus rien.', { mood: 'peine', shot: 'close' }],
        ['kaede', 'Redites-le.', { mood: 'peur', shot: 'wide' }],
        ['kuzuri', 'Fusae.'],
        ['kaede', 'Fusae met les poires dans la paille. Fusae crie « essuie tes pieds » à des gens qui sont encore au portail.', { mood: 'peine' }],
        ['kaede', 'Fusae écrit « tu sais bien » sur les enveloppes, parce que c’est idiot de signer quand on est la mère.', { mood: 'peine', shot: 'close' }],
        ['kaede', 'Je l’ai appelée madame.', { mood: 'peine', if: si('conseil.hameau', 'dame') }],
        ['kaede', 'Je lui ai dit que j’étais pressée.', { mood: 'peine', if: { not: si('conseil.hameau', 'dame') } }],
        ['kuzuri', 'Je ne savais pas. Il n’y avait pas de colonne pour ça.', { mood: 'peine' }],
      ],
      pick: [
        { text: '[Prendre le bras de Kaede]', to: 'bras' },
        { text: 'Regardez-la, Kuzuri.', to: 'regarder' },
        { text: '[Ramasser les lettres tombées dans l’eau]', to: 'lettres' },
      ],
    },
    bras: {
      say: [
        ['kaede', 'Ne me lâche pas tout de suite. Compte jusqu’à dix. À voix haute.', { mood: 'peine' }],
        ['hero', 'Un. Deux.', { shot: 'close' }],
      ],
      do: [{ set: ['ecluses.fusae', 'bras'] }, { bond: ['kaede', 2] }],
    },
    regarder: {
      say: [
        ['kuzuri', 'Je regarde.', { mood: 'peur' }],
        ['kuzuri', 'C’est beaucoup plus long que de lire.', { mood: 'peine', shot: 'close' }],
      ],
      do: { set: ['ecluses.fusae', 'regarder'] },
    },
    lettres: {
      say: [
        ['kaede', 'Laisse, elles sont trempées. Non. Ramasse. Il y en a quarante. Compte-les, je n’y arrive pas.', { mood: 'peine' }],
        ['hero', 'Quarante.', { shot: 'close' }],
      ],
      do: [{ set: ['ecluses.fusae', 'lettres'] }, { bond: ['kaede', 1] }],
    },
  } },
  'coeur.kuzuri.canaux': { who: 'kuzuri', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Comment on ouvre les canaux ?'],
        ['kuzuri', 'D’en haut. Il y a un sceau au sommet de la tour, et la clé de secours le libère. Tous ensemble, ou aucun.'],
        ['kuzuri', 'Je n’ai plus de thé à t’offrir. Je le regrette. Tu es la seule personne qui l’ait bu.', { mood: 'peine', if: si('conseil.table', 'the') }],
        ['kuzuri', 'Tu avais posé la page sur mes règles. Elles ont pris le pli. Je n’ai pas réussi à tirer un trait droit depuis.', { mood: 'doute', if: si('conseil.table', 'page') }],
        ['kuzuri', 'Tu avais dit « cent douze » avant même de t’asseoir. Dans d’autres circonstances, je t’aurais proposé une place.', { mood: 'peine', if: si('conseil.table', 'direct') }],
        ['hero', 'Et votre chance sur cinq ?'],
        ['kuzuri', 'Avec Banri en bas pour écouter les parois, une sur douze. Il a l’oreille. Je ne le lui ai jamais dit, ce n’était pas dans sa fiche.', { if: si('coeur.eclusier', 'aide') }],
        ['kuzuri', 'Tu as renvoyé Banri chez lui. C’est bien. J’irai écouter les parois moi-même. Une sur douze. Si l’une crève, je serai le premier au courant.', { mood: 'calme', if: si('coeur.eclusier', 'maison') }],
        ['kuzuri', 'Tu avais signé en quatre secondes. Cette fois, tu as jusqu’au crépuscule. Prends-les toutes.', { if: si('conseil.canaux', 'signer') }],
        ['kuzuri', 'Va poser ta question à l’école. C’est un bon ordre : d’abord les gens, ensuite l’eau.', { if: si('conseil.canaux', 'ecole') }],
        ['kuzuri', 'Tu avais reposé la plume. Tu peux encore. Personne ne te le reprochera, à part toi, toutes les nuits.', { mood: 'peine', if: si('conseil.canaux', 'reposer') }],
        ['hero', 'Pourquoi n’avoir rien dit au conseil ?'],
        ['kuzuri', 'C’était écrit. Page neuf, en petits caractères. Ils ont voté à la page quatre.'],
        ['kuzuri', 'Je savais qu’ils s’arrêteraient à la quatre. C’est moi qui ai numéroté.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous écrirez les cent douze noms. À la main.', to: 'ecrire' },
        { text: 'Vous porterez les réponses là-haut. À pied.', to: 'porter' },
        { text: 'Kaede. Qu’est-ce qu’on fait de lui ?', to: 'kaede' },
      ],
    },
    kaede: {
      say: [
        ['kaede', 'Je ne veux pas qu’on le punisse. Je veux qu’il sache.', { mood: 'colère', shot: 'close' }],
        ['kaede', 'Il a une belle écriture. Qu’il s’en serve.'],
      ],
      to: 'ecrire',
    },
    ecrire: {
      say: [
        ['kuzuri', 'Je n’ai pas les noms.'],
        ['kaede', 'Moi, si. Ils sont au dos des enveloppes. Taillez votre plume, il y en a pour la nuit.', { mood: 'colère' }],
        ['kuzuri', 'Merci. C’est un tarif honnête.', { mood: 'épuisé' }],
      ],
      do: { set: ['coeur.peine', 'ecrire'] },
    },
    porter: {
      say: [
        ['kuzuri', 'Dix ans de courrier. Trois heures de montée. Et là-haut, tout le monde me reconnaîtra.', { mood: 'peur' }],
        ['kaede', 'C’est l’idée.', { mood: 'colère' }],
        ['kaede', 'Vous essuierez vos pieds.', { mood: 'colère', shot: 'close' }],
      ],
      do: { set: ['coeur.peine', 'porter'] },
    },
  } },

  // ——— 16 · Plus haut que la crue ———
  'coeur.isao.marche': { who: 'isao', start: 'a', nodes: {
    a: {
      say: [
        ['isao', 'Dix-neuf. Vingt. Ne me parle pas. Vingt et un.'],
        ['hero', 'Bonjour.'],
        ['isao', 'Vingt et… Merci. Je recommence.', { mood: 'colère' }],
        ['isao', 'L’escalier de la tour est noyé jusqu’au premier étage. Alors je compte les marches du dehors, pour me calmer. J’en trouve vingt-trois.', { mood: 'peur' }],
        ['hero', 'Il y en a vingt-deux. Vous le dites à tout le monde.'],
        ['isao', 'Un élève m’a juré le contraire, une fois. Je l’ai laissé chercher tout un hiver. Je trouvais ça très drôle.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Nao dit toujours vingt-trois.', to: 'nao' },
        { text: '[Taper du pied sur la dernière marche]', to: 'creux' },
        { text: 'Vous vous êtes trompé.', to: 'trompe' },
      ],
    },
    nao: { say: [['isao', 'Il a dû le dire deux cents fois. Je lui dois un point en calcul. Avec les intérêts, il devient premier de la classe.', { mood: 'joie' }]], to: 'marche', do: { set: ['sommet.marche', 'nao'] } },
    creux: {
      say: [
        ['hero', 'Elle sonne creux.', { shot: 'wide' }],
        ['isao', 'Je passe dessus depuis trente ans. J’ai même glissé dessus, un matin. Je l’ai insultée devant toute une classe.', { mood: 'joie' }],
      ],
      to: 'marche', do: { set: ['sommet.marche', 'creux'] },
    },
    trompe: { say: [['isao', 'Je ne me trompe pas. J’enseigne l’erreur avec beaucoup de constance. Baisse la voix, il y a des élèves aux fenêtres.', { mood: 'ruse' }]], to: 'marche', do: { set: ['sommet.marche', 'trompe'] } },
    marche: {
      say: [
        ['isao', 'Elle s’ouvre sur l’échelle des couvreurs, et l’échelle mène aux toits. Voilà par où tu montes.'],
        ['hero', 'Si un canal crève, ce sera sous l’école.', { mood: 'peur' }],
        ['isao', 'Je le leur ai dit. J’ai fait un schéma. J’ai demandé qui était pour. Toutes les mains, sauf une.'],
        ['hero', 'Laquelle ?'],
        ['isao', 'La mienne. J’ai peur de l’eau. Ils ont été très gentils avec moi.', { mood: 'peine', shot: 'close' }],
        ['isao', 'Quatre grilles à ouvrir, avant de grimper. Et préviens les gens. On supporte très bien d’être mouillé, quand on a eu le temps d’enlever ses chaussettes.', { mood: 'ruse' }],
      ],
      do: { bond: ['isao', 1] },
    },
  } },
  'coeur.yorie.vote': { who: 'yorie', start: 'a', nodes: {
    a: {
      say: [
        ['yorie', 'Depuis que j’ai avoué, ils me regardent comme un carreau cassé. Mais ils écoutent, à cause du courant d’air.', { mood: 'ruse', if: si('coeur.aveu', 'yorie') }],
        ['yorie', 'Tu as lu mon nom sans baisser la voix. Je t’en ai voulu jusqu’à midi. À midi cinq, ça allait mieux.', { mood: 'ruse', if: si('coeur.aveu', 'hero') }],
        ['hero', 'Vous avez les yeux rouges.'],
        ['yorie', 'Tu m’avais demandé comment on dort. Je n’ai pas fermé l’œil. C’est bon signe, je suis épuisée.', { mood: 'joie', if: si('conseil.chaise', 'dormir') }],
        ['yorie', 'J’ai passé la nuit à me demander si c’était le bon choix. Comme toi. On devrait se faire servir la même tisane.', { mood: 'épuisé', if: si('conseil.chaise', 'bon') }],
        ['yorie', 'C’est la sciure. J’ai raccourci un pied à chaque chaise. Elles boitent toutes, maintenant. C’est plus juste.', { mood: 'ruse', if: si('conseil.chaise', 'caler') }],
        ['yorie', 'La liste est affichée. Tous les noms, des deux côtés. Deux portent le même. On les a mis dans des lits voisins, ils se disputent la couverture.', { mood: 'peine', if: si('porte.mur', 'liste') }],
        ['yorie', 'J’ai fait revoter. Un pied d’eau dans chaque maison, la mienne comprise. J’ai lu la page neuf. Toute la page neuf. J’ai dit : levez la main, ou levez vos meubles.'],
        ['hero', 'Et ils ont levé quoi ?'],
        ['yorie', 'Les deux. Onze voix. Il y a dix ans, on avait mis huit minutes. Là, trois. Kuzuri aurait aimé le chiffre.', { mood: 'joie' }],
        ['hero', 'Et vous avez signé ?'],
        ['yorie', 'Avec la boucle. Ça m’a fait mal au poignet. Cette fois, je sais pourquoi.', { mood: 'peine', if: si('conseil.signature', 'ecriture') }],
        ['yorie', 'Avec la boucle, et devant deux témoins. Que personne ne puisse être gentil et parler d’imitation.', { mood: 'ruse', if: si('conseil.signature', 'imiter') }],
        ['yorie', 'Avec la boucle. Tu peux regarder, cette fois.', { mood: 'peine', if: si('conseil.signature', 'ailleurs') }],
        ['yorie', 'Il en manque une. Le conseil est à douze, maintenant.', { shot: 'wide' }],
        ['yorie', 'La dernière personne qui s’est assise sur la douzième chaise nous a proposé cinq cloches. J’aimerais bien que quelqu’un change l’air.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Lever la main]', to: 'main' },
        { text: 'Il y aura de l’eau au relais aussi ?', to: 'relais' },
        { text: '[Lever la main, et la sienne avec]', to: 'deux' },
      ],
    },
    main: { say: [['yorie', 'Douze. Tu vois, ça n’a pas grincé.', { mood: 'joie' }]], to: 'fin', do: { bond: ['yorie', 1] } },
    relais: { say: [['yorie', 'Surtout au relais. Kaede a déjà mis ses clés sur l’armoire, et la petite sur les clés. Lève la main, je fatigue.', { mood: 'ruse' }]], to: 'fin', do: { bond: ['kaede', 1] } },
    deux: { say: [['yorie', 'J’avais déjà voté. Lâche ma manche. Bon. Alors deux fois.', { mood: 'joie' }]], to: 'fin', do: { bond: ['yorie', 1] } },
    fin: {
      say: [
        ['yorie', 'Et prends mon écharpe pour monter. Je sais. Elle gratte.', { if: si('conseil.echarpe', 'cou') }],
        ['yorie', 'Et prends mon écharpe pour monter. Il y a du vent, là-haut.', { if: { not: si('conseil.echarpe', 'cou') } }],
        ['yorie', 'Tu me la rendras quand ils auront tous répondu.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
  'coeur.takeru.toits': { who: 'takeru', start: [{ if: retour, to: 'ami' }, 'inconnu'], nodes: {
    ami: {
      say: [
        ['takeru', 'Je ne t’attendais pas. Je m’étire. Je m’étire souvent au pied des tours.', { mood: 'ruse' }],
        ['takeru', 'Enfin, d’un seul côté. L’autre épaule est restée au treuil.', { mood: 'joie' }],
        ['takeru', 'J’ai gardé ton ruban. Personne n’a eu à me chercher. J’étais presque vexé.', { mood: 'joie', if: siRetour('porte.takeru', 'ruban') }],
        ['takeru', 'J’ai corrigé ta sacoche. Mon nom est devant, maintenant. Ne me remercie pas.', { mood: 'joie', if: siRetour('porte.takeru', 'sacoche') }],
        ['takeru', 'On est demain. J’ai écrit mon nom sur la porte. Avec deux fautes, j’étais ému.', { mood: 'joie', if: siRetour('porte.takeru', 'demain') }],
        ['takeru', 'Le pli pour la tour, les feuilles mouillées, toi devant, moi derrière. Je m’en souviens très bien. Je le dis, parce que maintenant, c’est un exploit.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Moi devant ? Tu es sûr ?', to: 'sur' },
        { text: 'Le dernier en haut essore les tapis de l’avenue.', to: 'tapis' },
        { text: '[Partir en courant]', to: 'courir' },
      ],
    },
    sur: { say: [['takeru', 'Pas du tout. Mais je viens de le récupérer, ce souvenir. Je le traite bien.', { mood: 'joie' }]], do: { bond: ['takeru', 1] } },
    tapis: { say: [['takeru', 'Quatre mille tapis. D’accord. Je te prêterai mes gants.', { mood: 'ruse' }]], do: { bond: ['takeru', 1] } },
    courir: {
      say: [
        ['takeru', 'Hé !', { mood: 'colère', shot: 'wide' }],
        ['takeru', 'Ça aussi, je m’en souviens !', { mood: 'joie' }],
      ],
      do: { bond: ['takeru', 1] },
    },
    inconnu: {
      say: [
        ['takeru', 'Je ne t’attendais pas. Je m’étire. Il paraît que je m’étire souvent au pied des tours.', { mood: 'ruse' }],
        ['takeru', 'J’ai un bleu à l’épaule. Rinô voulait l’effacer. J’ai dit non. Celui-là, je sais d’où il vient.', { mood: 'peine', shot: 'close' }],
        ['takeru', 'J’ai gardé ton ruban. Personne n’a eu à me chercher. Je l’ai regretté un peu, c’est idiot.', { mood: 'peine', if: siOubli('porte.takeru', 'ruban') }],
        ['takeru', 'J’ai regardé ta sacoche. Mon nom y est. L’encre est passée. Il est là depuis longtemps.', { mood: 'peine', shot: 'close', if: siOubli('porte.takeru', 'sacoche') }],
        ['takeru', 'On est demain. Je n’ai pas encore écrit mon nom. J’attendais que tu me prêtes un crayon.', { mood: 'joie', if: siOubli('porte.takeru', 'demain') }],
        ['takeru', 'Rinô dit qu’on a déjà fait la course sur ces toits, toi et moi. Qui a gagné ?', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Toi.', to: 'toi' },
        { text: 'Moi.', to: 'moi' },
        { text: 'On se dispute encore là-dessus.', to: 'dispute' },
      ],
    },
    toi: { say: [['takeru', 'Tu mens pour me faire plaisir. C’est toi. Personne ne laisse gagner quelqu’un avec cette tête-là.', { mood: 'peine' }]], to: 'crier', do: { set: ['sommet.course', 'toi'] } },
    moi: { say: [['takeru', 'Impossible. Je me souviendrais d’une chose pareille. Enfin, normalement.', { mood: 'peine' }]], to: 'crier', do: { set: ['sommet.course', 'moi'] } },
    dispute: { say: [['takeru', 'Ça, je veux bien le croire. Alors on recommence. Et cette fois, je retiens.', { mood: 'joie' }]], to: 'crier', do: { set: ['sommet.course', 'dispute'] } },
    crier: { say: [['takeru', 'Si tu tombes, crie ton nom. Que je sache qui j’attrape.', { shot: 'close' }]] },
  } },
  // Kaede veut que la vallée réponde. Elle a peur du nombre.
  'coeur.kaede.cloches': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Vous avez mis le temps. J’ai pris l’escalier.'],
        ['hero', 'Il est noyé.'],
        ['kaede', 'J’ai enlevé mes chaussures.', { mood: 'ruse' }],
        ['takeru', 'Elle a pris l’escalier.', { mood: 'épuisé' }],
        ['kaede', 'Isao est en bas. Il a écrit « 23 » à la craie, et dessous : « Nao, un point ».', { mood: 'joie', if: si('sommet.marche', 'nao') }],
        ['kaede', 'Isao est en bas. Il s’excusait auprès d’une marche. Je n’ai pas voulu les déranger.', { mood: 'ruse', if: si('sommet.marche', 'creux') }],
        ['kaede', 'Isao est en bas. Il a écrit « 23 » à la craie, sous les fenêtres de l’école. On l’applaudit.', { mood: 'joie', if: si('sommet.marche', 'trompe') }],
        ['takeru', 'Trois longueurs. Trois ! Je dirai partout que j’étais blessé.', { mood: 'ruse', if: si('epreuve.coeur.sommet', 3) }],
        ['takeru', 'Bon. C’était peut-être vrai, que tu avais gagné, la première fois.', { mood: 'peine', if: siOubli('sommet.course', 'moi') }],
        ['takeru', 'Tu disais que j’avais gagné, la première fois. Je viens de regarder tes sauts. Tu mentais très gentiment.', { mood: 'peine', if: siOubli('sommet.course', 'toi') }],
        ['takeru', 'J’étais en haut avant toi. D’un orteil. Voilà, on peut recommencer à se disputer.', { mood: 'joie', if: siOubli('sommet.course', 'dispute') }],
        ['kaede', 'Voilà le sceau. Une tour pareille, et le trou fait la taille d’une noisette.'],
      ],
      to: 'nao',
    },
    nao: {
      if: { item: 'clochette-nao' }, else: 'neuve',
      say: [
        ['hero', 'La clochette de Nao.', { shot: 'close' }],
        ['hero', 'Le battant est usé d’un seul côté. Il marchait toujours à ma gauche.'],
        ['kaede', 'C’est ce côté-là qui accroche. Une neuve aurait glissé. Il dort en bas, et il trouve quand même le moyen d’ouvrir une porte sans demander.', { mood: 'joie' }],
      ],
      to: 'eau',
    },
    neuve: {
      say: [
        ['kaede', 'Tiens. Nao a gardé la sienne. J’en ai fondu une du même moule, et j’ai limé le battant d’un seul côté, comme il marche.', { shot: 'close' }],
        ['kaede', 'Une neuve aurait glissé. Il faut qu’elle ait l’air d’avoir accompagné quelqu’un.', { mood: 'peine' }],
      ],
      to: 'eau',
    },
    eau: {
      say: [
        ['kaede', 'L’école. L’hôpital. Le marché. Les bains. Rien n’a crevé. J’entends Gorobei courir après ses casseroles.', { mood: 'joie', shot: 'wide' }],
        ['kaede', 'Et là-haut, ça descend. Regarde. On revoit le toit du moulin.', { mood: 'peine' }],
        ['hero', 'Ils savent que c’est fini ?'],
        ['kaede', 'Comment veux-tu qu’ils sachent ? Personne ne leur a jamais rien dit.', { mood: 'peur' }],
        ['kaede', 'Je n’entends rien.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Comment le courrier s’annonce, chez vous ?', to: 'courrier' },
        { text: '[Faire tinter la clochette vers la vallée]', to: 'tinter' },
        { text: '[Attendre avec elle]', to: 'attendre' },
      ],
    },
    courrier: {
      say: [
        ['kaede', 'Il sonne en bas du chemin. Une fois. Et chaque porte…', { mood: 'doute' }],
        ['kaede', 'Donne-moi cette clochette.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'une',
    },
    tinter: { say: [['kaede', 'Plus fort. Tu livres du courrier, tu ne demandes pas pardon.', { mood: 'peur' }]], to: 'une' },
    attendre: {
      say: [
        ['kaede', 'Tu attends très mal. Moi aussi.', { mood: 'peur', shot: 'wide' }],
        ['kaede', 'Donne. Je vais sonner. Comme en bas du chemin.', { mood: 'doute' }],
      ],
      to: 'une',
    },
    une: {
      say: [
        ['kaede', 'Une.', { mood: 'peur', shot: 'wide' }],
        ['takeru', 'C’est l’écho.', { mood: 'doute' }],
        ['kaede', 'Trois. Vingt. Ce n’est pas l’écho.', { mood: 'peine' }],
        ['kaede', 'Le courrier sonne en bas du chemin, et chaque porte répond. Une clochette par personne qui part. Et moi qui ne savais plus où j’avais pris cette manie.', { mood: 'peine', shot: 'close' }],
        ['kaede', 'Il y en a la moitié sur la route. Elles sonnent depuis les charrettes. Rokuro doit être insupportable.', { mood: 'joie', if: ordre('bank') }],
        ['kaede', 'Compte avec moi. À voix haute. Pour le plaisir, cette fois.', { mood: 'joie', if: si('ecluses.fusae', 'bras') }],
        ['hero', 'Cent neuf. Cent dix. Cent onze.'],
        ['hero', 'Il en manque une.', { mood: 'peur' }],
        ['kaede', 'Attends.', { mood: 'peine' }],
        ['kaede', 'Elle est en retard. Elle a toujours été en retard. À son mariage, mon père avait commencé à manger.', { mood: 'peine', shot: 'close' }],
        ['kaede', 'Cent douze.', { mood: 'joie', shot: 'close' }],
        ['takeru', 'Je n’ose plus bouger. J’ai peur d’en faire taire une.', { mood: 'peine' }],
        ['kaede', 'En bas, Kuzuri a posé sa règle. Il écoute. Il compte sur ses doigts, comme tout le monde.', { mood: 'calme', shot: 'wide', if: si('ecluses.fusae', 'regarder') }],
        ['kaede', 'J’ai ouvert une des quarante. Elle me demande si je mange.', { mood: 'peine', if: si('ecluses.fusae', 'lettres') }],
      ],
      pick: [
        { text: 'Allez la voir. Je garde le relais.', to: 'aller' },
        { text: 'Elle attend une réponse depuis dix ans.', to: 'ecrire' },
        { text: '[Lui tendre le pépin de poire]', if: si('vallee.veille', 'poire'), to: 'pepin' },
      ],
    },
    aller: { say: [['kaede', 'Après la tournée. Dans trois jours. Demain. Demain très tôt, avant que tu sois debout et que tu me regardes faire.', { mood: 'joie' }]], do: [{ set: ['coeur.reponse', 'aller'] }, { bond: ['kaede', 1] }] },
    ecrire: { say: [['kaede', 'Je porte des lettres depuis toujours. Je n’en ai jamais écrit une. On commence comment ? Non, ne dis rien. Il me faut du papier.', { mood: 'peur' }]], do: [{ set: ['coeur.reponse', 'ecrire'] }, { bond: ['kaede', 1] }] },
    pepin: {
      say: [
        ['kaede', 'Il est resté au sec ?', { mood: 'doute' }],
        ['hero', 'Deux batailles et une inondation.'],
        ['kaede', 'Alors je ne peux plus reculer. Un poirier, ça ne s’envoie pas par la poste.', { mood: 'joie', shot: 'close' }],
      ],
      do: [{ set: ['coeur.reponse', 'pepin'] }, { bond: ['kaede', 2] }],
    },
  } },
  'coeur.kuzuri.charbon': { who: 'kuzuri', start: 'a', nodes: {
    a: {
      say: [
        ['kuzuri', 'Aucune paroi n’a crevé. Quatre mille tapis, zéro noyé. J’ai gardé mon zéro, et je ne le méritais pas. C’est très inconfortable.', { mood: 'doute' }],
        ['kuzuri', 'J’en suis au soixante-quatrième nom. Fumi vérifie. Elle chuchote « encore » chaque fois que mon trait est trop droit.', { mood: 'épuisé', if: si('coeur.peine', 'ecrire') }],
        ['kuzuri', 'Je pars demain avec le premier sac. On m’a donné la liste des chiens. Il y a un nom souligné deux fois.', { mood: 'peur', if: si('coeur.peine', 'porter') }],
        ['hero', 'Vous vouliez me voir.'],
        ['kuzuri', 'Je rends mes comptes. Tout tombe juste, sauf une ligne. Le charbon. Chaque automne, je paie quarante sacs pour le vieux Refuge, à la frontière.'],
        ['hero', 'Il n’y a plus personne au Refuge.'],
        ['kuzuri', 'Non. Il y a trois poêles. Quarante sacs, c’est beaucoup trop pour se chauffer.'],
        ['kuzuri', 'C’est juste assez pour fondre du bronze.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous le saviez.', to: 'savoir' },
        { text: 'Merci de me l’avoir dit.', to: 'merci' },
        { text: '[Compter les reçus]', to: 'recus' },
      ],
    },
    savoir: { say: [['kuzuri', 'Je savais le prix. Je n’ai jamais demandé l’usage. C’est ma façon de mentir : je suis très précis, juste à côté.', { mood: 'peine' }]], to: 'fin' },
    merci: {
      say: [
        ['kuzuri', 'Pardon ?', { mood: 'doute' }],
        ['kuzuri', 'C’est donc ça que ça fait.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin', do: { set: 'sommet.merci' },
    },
    recus: { say: [['kuzuri', 'Il y en a dix. Tu comptes avec le doigt, comme la dame du relais. Je me suis longtemps demandé à quoi servait le doigt.', { mood: 'doute' }]], to: 'fin' },
    fin: {
      say: [
        ['hero', 'Qui signe ?'],
        ['kuzuri', 'Une main très douce. Elle ajoute un mot gentil pour le livreur, et le poids exact. En dix ans, elle n’a pas triché d’un gramme.', { mood: 'doute' }],
        ['kuzuri', 'Prends-les. J’aimerais autant ne plus les avoir. Et mets un manteau, il y a du vent, là-bas. Trois courants d’air au rez-de-chaussée. Je les ai signalés.', { mood: 'peine' }],
      ],
      do: { give: 'facture-charbon' },
    },
  } },
  // Genjirô veut le dire depuis dix ans. Il cherche encore une autre conversation.
  'coeur.genjiro.entaille': { who: 'genjiro', start: 'a', nodes: {
    a: {
      say: [
        ['genjiro', 'Tu tombes bien. Je ne sais pas où poser ce bâton. Trop court pour m’appuyer, trop long pour le jeter.'],
        ['genjiro', 'Kaede est sortie avant l’aube. Elle m’a dit que c’était pour une livraison. Elle n’avait pas de sac.', { mood: 'joie', if: si('coeur.reponse', 'aller') }],
        ['genjiro', 'Kaede est sortie avant l’aube, avec sa lettre. Onze brouillons. Il reste deux mots : « J’arrive. » Elle la livre elle-même, pour être sûre.', { mood: 'joie', if: si('coeur.reponse', 'ecrire') }],
        ['genjiro', 'Kaede est sortie avant l’aube, le poing fermé. J’ai demandé ce qu’elle transportait. Elle a dit : « Un arbre. »', { mood: 'joie', if: si('coeur.reponse', 'pepin') }],
        ['hero', 'Et les armées ?'],
        ['genjiro', 'Elles plient les tentes. Le bruit court qu’on sait où est le four. Elles vont marcher vite, et elles ne vont pas chanter.', { mood: 'peur', shot: 'wide' }],
        ['genjiro', 'Azu est rentrée tard, les mains vides. J’étais assis. J’ai poli sa marque, sur le montant. Elle aura duré une soirée. C’est la durée que je préfère.', { mood: 'joie', if: { flag: 'passation.porte' } }],
        ['genjiro', 'Bon.', { mood: 'doute' }],
        ['genjiro', 'Un bout de bâton, une seule marque. C’est fâcheux. Je ne peux même plus changer de sujet.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Alors n’en changez pas.', to: 'rester' },
        { text: '[Passer le doigt sur l’entaille]', to: 'doigt' },
        { text: 'Vous n’êtes pas obligé.', to: 'oblige' },
      ],
    },
    rester: { say: [['genjiro', 'Tu parles comme Kaede. Elle aussi, elle ferme les portes derrière les gens.', { mood: 'ruse' }]], to: 'mensonge' },
    doigt: { say: [['genjiro', 'Tu la trouves du premier coup. Isao a fait pareil, avec la sienne.', { mood: 'peine' }]], to: 'mensonge' },
    oblige: { say: [['genjiro', 'Si. J’ai cassé ma lance et laissé entrer cinq armées. Il ne me reste que ça à rater.', { mood: 'ruse' }]], to: 'mensonge' },
    mensonge: {
      say: [
        ['genjiro', 'Le premier soir, tu l’as regardée. J’ai dit que je ne gravais jamais si bas. C’était la moitié d’une phrase.', { mood: 'peine', if: { flag: 'entaille.vue' } }],
        ['genjiro', 'Le premier soir, tu m’as demandé qui n’était pas rentré. J’ai dit que je n’en avais pas la moindre idée.', { mood: 'peine', if: { not: 'entaille.vue' } }],
        ['hero', 'Vous disiez que vous la polissiez depuis dix ans, et qu’elle ne partait pas.'],
        ['genjiro', 'Je n’ai jamais essayé. Je sors la pierre, je regarde, et je range la pierre.', { mood: 'peine', shot: 'close' }],
        ['genjiro', 'Hier soir encore, Azu t’a demandé comment on t’avait laissé passer. J’ai répondu : moi non plus. Trois mots, et pas un de vrai.', { mood: 'peine', if: { flag: 'passation.porte' } }],
        ['genjiro', 'Je mens très mal. Alors j’ai fait comme tout le monde ici : j’ai dit que j’avais oublié.', { mood: 'peine' }],
        ['hero', 'Et vous n’aviez rien oublié.'],
        ['genjiro', 'Un matin de pluie. J’avais les chaussettes bleues, celles qui grattent. J’entends une petite cloche sur la route. Je crie : halte.'],
        ['genjiro', 'Et tu as fait halte. On ne m’avait jamais obéi aussi bien.', { mood: 'joie' }],
        ['hero', 'J’avais quel âge ?', { mood: 'doute' }],
        ['genjiro', 'Six ans, à peu près. De l’eau plein les poches. Tu m’as demandé si j’avais vu passer tes parents.', { mood: 'peine' }],
        ['genjiro', 'J’ai regardé derrière toi. La route était vide, très loin.', { mood: 'peine', shot: 'wide' }],
      ],
      pick: [
        { text: 'Qu’est-ce que vous avez répondu ?', to: 'repondu' },
        { text: 'Pourquoi ne pas me l’avoir dit ?', to: 'dit' },
        { text: 'Vous gravez pour les gens qui partent. Moi, j’arrivais.', to: 'arrivais' },
      ],
    },
    repondu: {
      say: [
        ['genjiro', '« Pas encore. »', { mood: 'peine', shot: 'close' }],
        ['genjiro', 'C’est sorti tout seul. Tu as hoché la tête, tu as pris mon tabouret, et tu as attendu jusqu’au soir. Très poliment.', { mood: 'peine' }],
      ],
      to: 'pour', do: { set: ['coeur.entaille', 'repondu'] },
    },
    dit: {
      say: [
        ['genjiro', 'À six ans, tu aurais repris la route sous la pluie. À dix ans aussi.'],
        ['genjiro', 'À seize, j’ai eu peur que tu la reprennes. Tu l’as reprise quand même. Cinq fois. J’aurais pu m’épargner dix ans de mauvais sommeil.', { mood: 'ruse' }],
      ],
      to: 'pour', do: { set: ['coeur.entaille', 'dit'] },
    },
    arrivais: { say: [['genjiro', 'Tu partais bien de quelque part. Là-bas, quelqu’un aurait dû faire une marque, ce matin-là. Personne ne l’avait faite. Moi, j’avais un couteau.', { mood: 'peine', shot: 'close' }]], to: 'pour', do: { set: ['coeur.entaille', 'arrivais'] } },
    pour: {
      say: [
        ['genjiro', 'Elle est pour toi. C’est la seule que j’aie jamais faite pour quelqu’un qui entrait.', { mood: 'peine', shot: 'close' }],
        ['genjiro', 'Tu m’as raconté, pour la ville de pluie. Là-bas aussi, maintenant, on se demande à quelle heure tu rentres. C’est bien. Ça fait deux lampes.', { mood: 'joie', if: si('ame.choix', 'dire') }],
        ['genjiro', 'Tu m’as raconté, pour la ville de pluie. Tu les as vus, et tu as gardé ça pour toi. C’est un métier, garder. Ça fait mal toujours au même endroit.', { mood: 'peine', if: si('ame.choix', 'taire') }],
        ['hero', 'Sortez la pierre.', { mood: 'doute' }],
        ['genjiro', 'Non. Tu as ciré tes sandales.', { mood: 'peine' }],
      ],
      do: { bond: ['genjiro', 2] },
      pick: [
        { text: 'C’est au Refuge. Je n’en ai pas pour longtemps.', to: 'refuge' },
        { text: 'Et si je ne repasse pas ?', to: 'repasse' },
        { text: '[Poser sa main sur la sienne]', to: 'main' },
      ],
    },
    refuge: { say: [['genjiro', 'C’est ce qu’ils disent tous. J’ai une poutre pleine de gens qui n’en avaient pas pour longtemps.', { mood: 'peine' }]], to: 'fin' },
    repasse: { say: [['genjiro', 'Alors je garderai un bâton trop court pour m’appuyer. Je préférerais que tu m’évites ça, j’ai déjà mauvaise allure.', { mood: 'peur' }]], to: 'fin' },
    main: {
      say: [
        ['genjiro', 'Oui. Bon. Oui.', { mood: 'peine' }],
        ['genjiro', 'Quelle pluie. On n’y voit rien.', { mood: 'peine' }],
        ['hero', 'Il ne pleut pas.'],
        ['genjiro', 'Je sais.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['genjiro', 'On la polit quand la personne est rentrée pour de bon. Dépêche-toi. Je n’ai plus les genoux pour attendre dix ans.', { mood: 'ruse', shot: 'close' }],
        ['genjiro', 'Halte.', { shot: 'wide' }],
        ['genjiro', 'C’est bien. Toujours aussi bien. Va.', { mood: 'joie' }],
      ],
    },
  } },

  // ——— Hors quête ———
  // À brancher en tête de kuzuri.chat (feuille/prologue.js) sous { done: 'coeur.sommet' }.
  'coeur.kuzuri.apres': { who: 'kuzuri', start: [{ if: si('coeur.peine', 'porter'), to: 'p' }, 'a'], nodes: {
    a: {
      say: [
        ['kuzuri', 'Kasuke, du moulin. Il boite de la jambe gauche. Je l’ai noté à côté de son nom. Ça ne sert à rien. Je l’ai noté quand même.', { mood: 'doute' }],
        ['hero', 'La rivière est à combien ?'],
        ['kuzuri', 'Je n’ai pas regardé.', { mood: 'peur' }],
        ['kuzuri', 'Tu m’as dit merci, l’autre soir. Je l’ai noté. Puis j’ai barré la note. Je m’en souviens très bien sans.', { mood: 'peine', if: { flag: 'sommet.merci' } }],
      ],
    },
    p: {
      say: [
        ['kuzuri', 'Première tournée. Un chien, deux portes claquées, un bol de soupe. Je ne sais pas dans quelle colonne mettre la soupe.', { mood: 'doute' }],
        ['hero', 'Vous l’avez finie ?'],
        ['kuzuri', 'Elle avait un goût de paille. Oui.', { mood: 'peine' }],
        ['kuzuri', 'La dame du bol m’a dit merci. J’ai pensé à toi. C’est la deuxième fois, je commence à reconnaître.', { mood: 'peine', if: { flag: 'sommet.merci' } }],
      ],
    },
  } },
  // À brancher en tête de yorie.chat (coeur/gens.js) sous { done: 'coeur.conseil' }.
  'coeur.yorie.apres': { who: 'yorie', start: [{ if: { done: 'coeur.sommet' }, to: 'b' }, 'a'], nodes: {
    a: {
      say: [
        ['yorie', 'Je ne tricote plus pendant les séances. Je regarde mes mains. Elles s’ennuient, mais elles sont franches.', { mood: 'doute' }],
        ['hero', 'Et l’écharpe ?'],
        ['yorie', 'Je la porte. Ça gratte à peu près toutes les trois minutes. C’est le bon rythme.', { mood: 'peine' }],
      ],
    },
    b: {
      say: [
        ['yorie', 'On m’a invitée là-haut. Une dame m’écrit que j’ai cent douze excuses à faire, et qu’elle sert à midi.', { mood: 'peur' }],
        ['hero', 'Vous y allez ?'],
        ['yorie', 'J’ai commencé des gants. Pour cent douze personnes, il faut s’y prendre tôt.', { mood: 'joie' }],
      ],
    },
  } },
}

export const quests = {
  'coeur.conseil': {
    kind: 'main', rank: 'A', title: 'Le poids d’un ordre', auto: true, if: { all: [{ done: 'coeur.trois' }, { bells: 5 }, villesFinies] },
    steps: [
      { kind: 'wait', hour: 0, at: village(0, -19, 'Haut de l’avenue', { r: 5 }), goal: 'Le conseil se réunit au matin. Rejoins le haut de l’avenue.' },
      { kind: 'talk', who: 'yorie', talk: 'coeur.yorie.chaise', goal: 'Le conseil t’a gardé une chaise. Va voir Yorie, près de la tour.' },
      {
        kind: 'find', goal: 'Cherche le procès-verbal d’il y a dix ans à la cour du greffe.', do: { give: 'echarpe-noeuds' },
        spots: [
          { at: quartier('court', -7, 7, 'Armoire des séances'), name: 'Registre des séances', note: 'Onze pages sur la largeur des caniveaux. Puis une page décousue, et un fil coupé net, aux ciseaux de couture.' },
          { at: quartier('court', -2, 24, 'Table du greffier'), name: 'Reçu de chaises', note: 'Douze chaises louées pour la séance. Le conseil compte onze personnes. Le greffier n’a pas osé écrire qui s’était assis sur la douzième.' },
          { at: quartier('court', -2, -24, 'Banc du tricot'), name: 'Panier oublié', note: 'Une écharpe grise, très longue, avec un nœud tous les trois doigts. Elle gratte. Elle ne sert à rien, sauf à compter.' },
        ],
      },
      { kind: 'trial', game: 'seal', at: quartier('court', -7, -7, 'Coffre du greffe'), goal: 'Ouvre le coffre scellé où l’on a rangé la page décousue.', do: { give: 'page-pacte' } },
      { kind: 'talk', who: 'gorobei', at: village(3.2, -9.5, 'Fourneau du conseil'), talk: 'coeur.gorobei.conseil', goal: 'Gorobei cuisine pour le conseil, et ça se passe mal. Va l’aider.' },
      {
        kind: 'trial', game: 'banquet', at: village(0, -8, 'Cuisine du conseil', { r: 4 }), goal: 'Nourris onze conseillers sans qu’aucun se lève avant la lecture.',
        with: {
          cook: 'gorobei',
          guests: [
            'Une soupe qui ne m’engage à rien.',
            'La même chose que mon voisin. Ne lui dites pas que je le copie.',
            'Un bol tiède. En mars, j’ai voté tiède, et je m’y tiens.',
            'Ce que commanderait quelqu’un de courageux. En petite portion.',
            'Une boulette par opinion. Donc une.',
            'Rien pour moi, merci. Enfin, un peu de tout, dans deux bols.',
            'Des nouilles courtes. Les longues me rappellent les séances.',
            'Quelque chose de léger. Avec du lard.',
          ],
        },
      },
      { kind: 'talk', who: 'yorie', talk: 'coeur.yorie.signature', goal: 'Les bols sont vides. Apporte la page à Yorie.' },
      { kind: 'talk', who: 'kaede', talk: 'coeur.kaede.boite', goal: 'Trouve quelqu’un qui revient de la vallée. Kaede a de la boue jusqu’aux genoux.' },
      { kind: 'talk', who: 'kuzuri', talk: 'coeur.kuzuri.preavis', goal: 'Va entendre les chiffres de Kuzuri, à la table des écluses.' },
      { kind: 'chapter', n: 13, at: village(0, -24, 'Carte du conseil', { r: 5 }), goal: 'Rejoins la carte du conseil. Tu as de quoi donner deux ordres, pas trois.' },
      { kind: 'talk', who: 'yorie', talk: 'coeur.yorie.ordres', goal: 'Rends compte à Yorie de ce que tu as choisi.' },
    ],
    reward: [{ xp: 190 }, { money: 60 }],
  },
  'coeur.siege': {
    kind: 'main', rank: 'S', title: 'Tenir la porte', auto: true, if: { done: 'coeur.conseil' },
    steps: [
      { kind: 'talk', who: 'genjiro', talk: 'coeur.genjiro.graisse', goal: 'Genjirô s’affaire autour de la porte. Va voir ce qui arrive.' },
      {
        kind: 'find', goal: 'Rassemble de quoi tenir la porte dans trois quartiers.',
        spots: [
          { at: quartier('hospital', -7, -7, 'Entrée des soins'), name: 'Caisse de Rinô', note: 'Des bandes, du fil, et une étiquette : « Moitié pour nous, moitié pour eux. Si quelqu’un proteste, me l’envoyer. »' },
          { at: quartier('bazaar', -7, -7, 'Arrière-boutique des fleurs'), name: 'Filets de la fleuriste', note: 'Trente brasses, encore pleines de pétales. Un mot dit : « Rendez-les propres, ou rendez-les victorieux. »' },
          { at: quartier('arena', -7, 7, 'Réserve du stade'), name: 'Tapis de chute', note: 'Douze tapis, un banc, et un mannequin d’entraînement au sourire peint. Il tombe depuis des années sans se plaindre. On l’emmène aussi.' },
        ],
      },
      { kind: 'talk', who: 'heita', at: village(3.4, 113, 'Échelle du rempart'), talk: 'coeur.heita.colonnes', goal: 'Heita guette en haut de l’échelle. Demande-lui ce qu’il voit.' },
      { kind: 'trial', game: 'dispatch', at: village(0, 109.5, 'Barricade de la porte', { r: 4 }), goal: 'Place chaque équipe là où elle sait tenir.' },
      { kind: 'talk', who: 'takeru', at: village(-3, 115, 'Milieu du rempart'), talk: 'coeur.takeru.poste', goal: 'Takeru garde une place avec son sac. Va voir laquelle.' },
      { kind: 'talk', who: 'mio', at: village(3.4, 117.5, 'Marche au sec'), talk: 'coeur.mio.soupe', goal: 'Il reste dix minutes. Mio monte avec deux bols. Assieds-toi.' },
      { kind: 'wait', hour: 2, at: village(0, 119.5, 'Derrière la grande porte', { r: 5 }), goal: 'Attends la nuit. La soupe est encore chaude.' },
      { kind: 'chapter', n: 14, at: village(0, 127, 'Grande porte', { r: 5 }), goal: 'Tiens la porte face aux cinq armées, et ne perds personne, d’aucun côté.', with: { war: 'portes', captain: 'coeur.capitaine' }, do: { set: 'guerre.portes' } },
      { kind: 'talk', who: 'yorie', at: village(-0.5, 123.5, 'Pied du mur'), talk: 'coeur.yorie.mur', goal: 'On n’entend plus rien. Yorie est encore en haut du mur.' },
      { kind: 'talk', who: 'genjiro', talk: 'coeur.genjiro.lance', goal: 'Genjirô est toujours debout contre la porte. Va le voir.' },
      { kind: 'fight', foe: 'coeur.capitaine', with: ['coeur.aide-vannes', 'coeur.aide-vannes2'], ally: treuil, at: village(-1.8, 127, 'Trappe du treuil', { r: 4 }), goal: 'Quelqu’un tourne le treuil sous les pavés. Takeru vient avec toi. Va l’arrêter.' },
    ],
    reward: [{ xp: 220 }, { money: 70 }],
  },
  'coeur.kuzuri': {
    kind: 'main', rank: 'S', title: 'Le maître des écluses', auto: true, if: { done: 'coeur.siege' },
    steps: [
      { kind: 'go', at: quartier('bath', -9, 0, 'Étuves du bas', { r: 5 }), goal: 'Les conduites passent sous les bains. Rejoins les étuves.' },
      {
        kind: 'find', goal: 'Trouve par où Kuzuri est descendu.',
        spots: [
          { at: quartier('bath', -2, -17, 'Local des chaudières'), name: 'Cadenas scié', note: 'À côté, onze ryôs en pile et un mot : « Pour le cadenas. Merci. » C’est le prix exact, sans la remise.' },
          { at: quartier('bath', -7, -6, 'Bassin vidé'), name: 'Trois baigneurs', note: 'Trois vieux messieurs dans un bassin sans eau, serviette sur la tête. Ils ont payé jusqu’à minuit, ils resteront jusqu’à minuit.' },
          { at: quartier('bath', -2, -30, 'Vestiaire du fond'), name: 'Sandales alignées', note: 'Des sandales de ville, bien parallèles au bord d’un puits. Il en a brossé les semelles avant de descendre dans la boue.' },
        ],
      },
      { kind: 'trial', game: 'sanctuaire', at: quartier('bath', 4, 4, 'Puits des conduites', { r: 4 }), goal: 'Traverse les trois chambres de l’écluse avant que l’eau les remplisse.', with: { rooms: ['eau', 'poids', 'echo'], twist: 'crue' } },
      { kind: 'talk', who: 'rino', at: village(-3.4, 60, 'Grille de l’avenue'), talk: 'coeur.rino.regard', goal: 'Remonte par la grille de l’avenue. Quelqu’un te tend la main.' },
      {
        kind: 'walk', who: 'kaede', to: village(0, -13, 'Haut de l’avenue', { r: 5 }), goal: 'Monte l’avenue avec Kaede et son sac de lettres.',
        lines: [
          ['kaede', 'J’ai vidé leur boîte. Je n’ai rien ouvert. J’ai lu les noms, au dos.'],
          ['kaede', 'Kasuke, du moulin. Hisako et Oume, la maison aux volets verts. Le petit Tomeji, qui écrit à la mer. Il n’a pas mis d’adresse, il a dessiné des vagues.', { mood: 'joie' }],
          ['hero', 'Vous les avez tous appris ?'],
          ['kaede', 'Je les ai déjà vus une fois. Sans prénom, ça ne compte pas. Alors j’apprends.'],
          ['kaede', 'Il m’en manque un. Quarante lettres pour le relais, de la même main. À la place du nom, elle a mis « tu sais bien ».', { mood: 'doute' }],
          ['hero', 'Et vous ne savez pas.'],
          ['kaede', 'Non. Marche. Il pleut sur le courrier.', { mood: 'peine' }],
        ],
      },
      { kind: 'fight', foe: 'coeur.kuzuri', at: village(0, -26.5, 'Parvis de la tour', { r: 5 }), goal: 'Kuzuri tourne la dernière roue, au pied de la tour. Arrête-le.', do: { set: 'chapitre.15' } },
      { kind: 'talk', who: 'kuzuri', at: village(2.8, -25.5, 'Roue du parvis'), talk: 'coeur.kuzuri.canaux', goal: 'Demande à Kuzuri comment on ouvre les quatre canaux.' },
    ],
    reward: [{ xp: 300 }, { money: 80 }],
  },
  'coeur.sommet': {
    kind: 'main', rank: 'S', title: 'Plus haut que la crue', auto: true, if: { done: 'coeur.kuzuri' },
    steps: [
      { kind: 'wait', hour: 0, at: village(2, -27, 'Bas de la tour', { r: 5 }), goal: 'Kuzuri vous laisse jusqu’au crépuscule. Attends que le jour se lève sur l’eau.' },
      { kind: 'talk', who: 'isao', talk: 'coeur.isao.marche', goal: 'L’escalier de la tour est noyé. Isao compte les marches du dehors.' },
      {
        kind: 'find', goal: 'Ouvre les quatre grilles, et préviens les gens pour leurs tapis.',
        spots: [
          { at: quartier('school', -7, 14, 'Grille de l’école'), name: 'Première grille', note: 'Les élèves ont voulu sauver le règlement. Ils l’ont porté à six, très lentement, au-dessus de l’eau. Il est tombé. Ils en parlent avec un grand sérieux.' },
          { at: quartier('hospital', 6, 5, 'Grille de l’hôpital'), name: 'Deuxième grille', note: 'Les blessés du bas sont montés chez ceux du haut. Une partie de cartes a commencé entre deux armées. On mise des pansements.' },
          { at: quartier('bazaar', 5, 6, 'Grille du marché'), name: 'Troisième grille', note: 'La fleuriste a rangé ses pots par ordre de courage. Les iris sont devant. Ils ont l’air de savoir nager.' },
          { at: quartier('bath', -7, -6, 'Bassin vidé'), name: 'Quatrième grille', note: 'Les trois vieux messieurs sont toujours dans leur bassin vide. On leur annonce de l’eau. Ils répondent que ce n’est pas trop tôt.' },
        ],
      },
      { kind: 'talk', who: 'yorie', talk: 'coeur.yorie.vote', goal: 'Le conseil revote. Va chercher la réponse auprès de Yorie.' },
      { kind: 'wait', hour: 1, at: village(0, -12, 'Haut de l’avenue', { r: 5 }), goal: 'Attends que les dernières lampes du bas soient montées à l’étage.' },
      { kind: 'talk', who: 'takeru', at: village(0.4, -21.5, 'Bas de l’échelle'), talk: 'coeur.takeru.toits', goal: 'Takeru s’étire au pied de l’échelle, comme si de rien n’était.' },
      { kind: 'chapter', n: 16, at: village(-0.8, -27.5, 'Vingt-troisième marche', { r: 4 }), goal: 'Monte au sommet par les toits, plus vite que l’eau et que Takeru.', with: { rival: 'takeru', twist: 'crue' } },
      { kind: 'talk', who: 'kaede', at: village(-3.8, -29, 'Terrasse du sceau'), talk: 'coeur.kaede.cloches', goal: 'Kaede t’attend devant le sceau, pieds nus.' },
      { kind: 'wait', hour: 0, at: village(0, 92, 'Seuil du relais', { r: 5 }), goal: 'Rentre dormir au relais. Les couvertures sont sur l’armoire, au sec.' },
    ],
    reward: [{ xp: 220 }, { money: 60 }],
  },
}

export const items = {
  'echarpe-noeuds': { name: 'Écharpe à nœuds', kind: 'key', text: 'Cent douze nœuds, un tous les trois doigts. Yorie jure qu’elle ne l’a jamais tricotée. Ses mains disent le contraire.' },
  'page-pacte': { name: 'Page du Pacte', kind: 'key', text: 'Le papier est beau, l’écriture aussi. Il faut arriver à la troisième ligne pour avoir froid.' },
  'cle-vanne': { name: 'Clé de secours', kind: 'key', text: 'Kuzuri l’a fait tailler au cas où il se tromperait. Les dents n’ont jamais servi, mais l’anneau est usé. Il la tenait souvent.' },
  'facture-charbon': { name: 'Reçus de charbon', kind: 'key', text: 'Quarante sacs, dix automnes, livrés au Refuge. En bas de chacun, le poids exact et un mot gentil pour le livreur.' },
}

export const foes = {
  'coeur.aide-vannes': { name: 'Éclusier', school: 'mechanic', level: 9, wave: true, fate: 'pose sa clé, regarde l’heure et rentre chez lui' },
  'coeur.aide-vannes2': { name: 'Éclusière', school: 'porter', level: 9, wave: true, fate: 'retire ses gants et demande qui signe sa feuille' },
  'coeur.capitaine': { name: 'Banri, chef d’équipe des vannes', person: 'coeur.banri', school: 'mechanic', level: 9, bulk: 1.4, fury: 1, intro: 'coeur.banri.sommation', win: 'coeur.banri.cle' },
  'coeur.kuzuri': {
    name: 'Kuzuri, maître des écluses', person: 'kuzuri', school: 'master', level: 12, boss: true,
    intro: 'coeur.kuzuri.intro', half: 'coeur.kuzuri.half', win: 'coeur.kuzuri.win', lose: 'coeur.kuzuri.lose',
  },
}

export const secrets = {
  'coeur.page-neuf': {
    at: quartier('court', -2, -30, 'Corbeille du greffe'), if: { flag: 'coeur.pacte' }, name: 'Page neuf',
    text: 'Des caractères si petits qu’il faut coller le nez dessus. « Autre solution : mouiller tout le monde. » Un bol de thé a été posé sur la phrase. Le rond sent encore le citron.',
  },
  'coeur.tapis': {
    at: village(3.9, 54.6, 'Fenêtres de l’avenue'), if: { done: 'coeur.sommet' }, name: 'Quatre mille tapis',
    text: 'Ils sèchent à toutes les fenêtres. Le village n’a jamais eu autant de couleurs. Une dame a accroché le sien à l’envers et répond aux compliments.',
  },
  'coeur.prunier': {
    at: quartier('bath', 6, -5, 'Cour des étuves'), if: { done: 'coeur.kuzuri' }, name: 'Prunier en pot',
    text: 'Un tout petit prunier, avec une étiquette tracée à la règle : « Hauteur, le premier du mois. » Quelqu’un le mesure depuis dix ans. Il n’a jamais noté qu’il fleurissait.',
  },
}
