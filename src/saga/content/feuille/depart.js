// Du sommeil trop bon du village jusqu'aux cinq routes.
import { tour } from './tour.js'

const village = (x, z, name, more) => ({ site: 'konoha', x, z, name, ...more })
const quartier = (ward, ahead, side, name, more) => ({ site: 'konoha', ward, ahead, side, name, ...more })

export const people = {
  takeru: {
    name: 'Takeru', role: 'Protecteur, ton rival', at: village(-3.8, 34, 'Rambarde du pont'), body: { squad: 'takeru' },
    voice: 'Fanfaron, phrases courtes. Fait le bien en cachette et se fâche si on le remarque.',
    chat: [
      { if: { any: [{ flag: 'liens.takeru.retour' }, { is: ['coeur.fin', 'rompre'] }, { is: ['coeur.fin', 'porter'] }, { all: [{ flag: 'coeur.fin' }, { done: 'coeur.investiture' }] }] }, talk: 'coeur.takeru.rambarde' },
      { if: { flag: 'coeur.oubli' }, talk: 'coeur.takeru.poli' },
      { if: { flag: 'feuille.routes' }, talk: 'feuille.takeru.garde' },
      { talk: 'feuille.takeru.pont' },
    ],
  },
  rino: {
    name: 'Rinô', role: 'Éclaireuse et soigneuse', at: village(3.8, 122, 'Abri des caravanes'), body: { squad: 'rino' },
    if: { done: 'feuille.archives' },
    voice: 'Vive. Regarde les mains et les chaussures avant les visages. Ne s’excuse jamais d’avoir raison.',
    chat: [{ if: { bells: 1 }, talk: 'coeur.rino.trousse' }, { talk: 'feuille.rino.semelles' }],
  },
  fumi: {
    name: 'Fumi', role: 'Archiviste', at: quartier('school', 6.5, 2.8, 'Salle des registres'), body: { kind: 6, seed: 27 },
    voice: 'Classe tout, même les silences. Chuchote par habitude, y compris dehors.',
    chat: [
      { if: { flag: 'coeur.fin' }, talk: 'coeur.fumi.tiroir' },
      { if: { done: 'feuille.archives' }, talk: 'feuille.fumi.lignes' },
      { talk: 'feuille.fumi.chut' },
    ],
  },
  rokuro: {
    name: 'Rokuro', role: 'Caravanier', at: village(-3.9, 126, 'Attelage de Rokuro'), body: { kind: 7, seed: 63 },
    voice: 'Parle de ses bêtes comme d’associés. Ne ment jamais sur un prix, seulement sur la météo.',
    chat: [{ talk: 'feuille.rokuro.mules' }],
  },
  isao: {
    name: 'Isao', role: 'Maître de l’école', at: village(1.65, -31.25, 'Marches de la tour'), body: { resident: 2 },
    voice: 'Taquin. Enseigne sans le vouloir et nie l’avoir fait.',
    chat: [{ if: { done: 'coeur.maitre' }, talk: 'coeur.isao.appel' }, { talk: 'feuille.isao.marches' }],
  },
}

const un = (who, text, mood) => ({ who, start: 'a', nodes: { a: { say: [[who, text, mood && { mood }]].map((l) => l.filter(Boolean)) } } })

export const talks = {
  'feuille.takeru.pont': tour('feuille.tour.takeru', 'takeru',
    ['Je ne m’appuie pas à la rambarde. Je la retiens.', 'ruse'],
    ['Je regarde passer l’eau. C’est la seule qui a le droit de me passer devant.', 'ruse'],
    ['Tu passes souvent, en ce moment. Je dis ça, je ne compte pas. Quatre fois.', 'doute']),
  'feuille.takeru.garde': tour('feuille.tour.garde', 'takeru',
    ['Je garde le village pendant que tu te promènes. Si tu croises plus fort que moi, donne-lui l’adresse.', 'ruse'],
    ['Rien à signaler. J’ai signalé quand même. On m’a demandé d’arrêter.', 'joie']),
  'feuille.rino.semelles': un('rino', 'Tes semelles tiendront deux villes. Pas cinq. Je dis ça, je porte déjà le fil et l’aiguille.'),
  'feuille.fumi.chut': tour('feuille.tour.fumi', 'fumi',
    ['Plus bas. Non, pas pour les autres. Pour moi. J’écoute si les pages bougent.'],
    ['Montrez vos mains. Les deux. Elles sont propres. Bien. Maintenant, ne touchez à rien.', 'ruse'],
    ['Un registre, ça se referme doucement. Sinon il garde de l’air, et il soupire la nuit.', 'doute']),
  'feuille.fumi.lignes': tour('feuille.tour.lignes', 'fumi',
    ['J’ai compté les lignes blanches de l’étagère du fond. Je me suis arrêtée à quarante. C’était l’heure de manger et je n’avais plus faim.', 'peine'],
    ['Pour me reposer, je relis les pages pleines. Naissances, toitures, chèvres. C’est beau, une chèvre bien notée.', 'joie'],
    ['Je laisse une lampe sur l’étagère du fond. Dans le noir, les lignes blanches ont l’air d’attendre.', 'peur']),
  'feuille.rokuro.mules': tour('feuille.tour.rokuro', 'rokuro',
    ['Celle de gauche s’appelle Patience. Celle de droite aussi. C’est un vœu, pas un nom.', 'joie'],
    ['Patience ne recule jamais. Patience non plus. Dans une rue étroite, on rencontre des gens.', 'joie'],
    ['Il fera beau demain. Je le dis tous les jours. Le jour où j’aurai raison, on m’en parlera pendant des années.', 'ruse']),
  'feuille.isao.marches': tour('feuille.tour.isao', 'isao',
    ['Vingt-deux marches. Un élève m’en a compté vingt-trois. Je l’ai laissé chercher tout l’hiver.', 'ruse'],
    ['Un bon maître répond à toutes les questions. Un très bon maître a une course à faire juste avant. Excuse-moi.', 'ruse'],
    ['Je corrige debout. Quand je suis assis, je deviens gentil, et ça se voit dans les notes.', 'joie']),

  'feuille.gorobei.nuit': { who: 'gorobei', start: 'a', nodes: {
    a: {
      say: [
        ['gorobei', 'La nuit dernière ? Une merveille. Une cloche, au loin, bien grave, et hop. J’ai dormi comme une marmite.', { mood: 'joie' }],
        ['hero', 'Quelle cloche ?'],
        ['gorobei', 'Celle que tout le monde a entendue. Tu étais où, toi, au fond du puits ?'],
      ],
      pick: [
        { text: 'Je ne dormais pas. Je n’ai rien entendu.', to: 'rien' },
        { text: 'Et ce bol, il est pour qui ?', to: 'bol' },
      ],
    },
    rien: { say: [['gorobei', 'Elle a fait trembler mes couvercles. Si tu ne l’as pas entendue, c’est qu’elle ne te parlait pas.', { mood: 'doute' }]], to: 'fin', do: { set: ['gorobei.nuit', 'rien'] } },
    bol: { say: [['gorobei', 'Pour… Double algue, sans oignon. Personne n’aime ça. Je l’ai servi ce matin à une chaise vide, et j’ai attendu qu’elle paie.', { mood: 'peur' }]], to: 'fin', do: { set: ['gorobei.nuit', 'bol'] } },
    fin: { say: [['gorobei', 'Va voir Otsuru. Elle aussi, elle a trop bien dormi. À son âge, c’est suspect.']] },
  } },
  'feuille.otsuru.manteau': { who: 'otsuru', start: 'a', nodes: {
    a: {
      say: [
        ['otsuru', 'Ce manteau est fini, payé, et je n’ai pas de nom sur l’étiquette. Je n’oublie pas un nom. J’oublie les anniversaires, comme tout le monde.', { mood: 'doute' }],
        ['otsuru', 'Épaule gauche plus basse. Quelqu’un qui porte toujours son sac du même côté.'],
      ],
      pick: [
        { text: 'Il est à mon ami. Il reviendra le chercher.', to: 'garder' },
        { text: 'Il y a quelque chose dans la doublure.', to: 'doublure' },
      ],
    },
    garder: { say: [['otsuru', 'Alors je rallonge les manches. S’il met du temps, il aura grandi.', { mood: 'joie' }]], to: 'fin', do: [{ set: ['manteau', 'garde'] }, { bond: ['otsuru', 1] }] },
    doublure: { say: [['otsuru', 'Une poche cousue à la main, et mal. Ce n’est pas moi. Ça sent la cire. Qui cache un courrier à un courrier ?', { mood: 'ruse' }]], to: 'fin', do: { set: ['manteau', 'poche'] } },
    fin: { say: [['otsuru', 'Cette cloche, je l’ai dans les dents depuis ce matin. Si tu retrouves la note, joue-la ailleurs que chez moi.']] },
  } },
  'feuille.takeru.defi': { who: 'takeru', start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'Il paraît que tu cherches quelqu’un qui n’existe pas. Tu aurais pu choisir quelqu’un d’utile.', { mood: 'ruse' }],
        ['hero', 'Il s’appelle Nao. Il te doit douze ryôs.'],
        ['takeru', 'Personne ne me doit d’argent. Je ne prête pas. C’est une règle.'],
        ['takeru', 'Douze, tu dis ? Il me manque douze ryôs depuis hier.', { mood: 'doute', shot: 'close' }],
        ['shinobi.lee', 'Et deux cent quarante pompes ! Tu m’as demandé de les compter hier. Vingt par ryô.', { mood: 'joie', direction: { action: 'élan' } }],
        ['hero', 'Il a payé en pompes ?'],
        ['shinobi.lee', 'Juste les intérêts ! J’ai même noté son record. La ligne du nom est vide.', { mood: 'doute' }],
        ['takeru', 'Laisse-nous une minute, Lee.'],
      ],
      pick: [
        { text: 'Aide-moi à chercher.', to: 'aide' },
        { text: 'Tu as peur que ce soit vrai.', to: 'peur' },
      ],
    },
    aide: { say: [['takeru', 'Je n’aide pas les gens qui ne tiennent pas debout. Montre-moi que tu tiens debout.']], do: { bond: ['takeru', 1] } },
    peur: { say: [['takeru', 'Moi ? En garde. Tu vas voir comment ça tremble, quelqu’un qui a peur.', { mood: 'colère' }]], do: { set: 'takeru.peur' } },
  } },
  'feuille.takeru.apres': { who: 'takeru', start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'J’ai glissé. Le pont est humide. C’est un pont.'],
        ['takeru', 'Ton Nao, là. Si je l’avais oublié pour de vrai, il m’en voudrait ?', { mood: 'peur' }],
        ['hero', 'Il en ferait une blague. Longue.'],
        ['takeru', 'Alors dépêche-toi. Un courrier, ça sort par la porte, comme tout le monde. Demande à Genjirô. Il te dira non, mais il le dit bien.', { mood: 'ruse' }],
      ],
    },
  } },

  'feuille.fumi.registres': { who: 'fumi', start: 'a', nodes: {
    a: {
      say: [
        ['fumi', 'Une ligne blanche, ça n’existe pas. On écrit ou on n’ouvre pas le registre.'],
        ['fumi', 'Alors pourquoi mon doigt vient-il de s’arrêter sur celle-ci ?', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Passez la page à contre-jour.', to: 'jour' },
        { text: 'Il y en a d’autres ?', to: 'autres' },
      ],
    },
    jour: { say: [['fumi', 'Le papier est creusé. Quelqu’un a appuyé une plume ici. L’encre est partie, pas la main.', { mood: 'doute' }]], to: 'fin', do: { set: ['fumi.piste', 'plume'] } },
    autres: { say: [['fumi', 'Dans ce volume, trois. Dans celui d’il y a dix ans… Tournez vous-même. Je vais faire du thé très loin.', { mood: 'peur' }]], to: 'fin', do: { set: ['fumi.piste', 'nombre'] } },
    fin: {
      say: [
        ['shinobi.sai', 'Mon rat d’encre s’est arrêté ici. Il marche sur les lettres. Quand il y a un blanc, il saute.'],
        ['hero', 'Là, il écrit quelque chose avec sa queue.'],
        ['shinobi.sai', 'Il suit le creux de la plume. Tu vois la petite échelle ?'],
        ['hero', 'Le N d’Isao.', { mood: 'peur', shot: 'close' }],
        ['shinobi.shikamaru', 'Galère. Si on lit les noms un par un, on y sera encore cet hiver. Compare les dates. À partir de quel jour il manque quelqu’un partout ?'],
        ['fumi', 'Regardez les copies des cinq villes. Je les ai sorties prendre l’air, par poids. Oui, par poids. On m’a laissée seule ici longtemps.'],
      ],
    },
  } },
  'feuille.fumi.cinq': { who: 'fumi', start: 'a', nodes: {
    a: {
      say: [
        ['fumi', 'La même nuit. J’ai posé les cinq registres côte à côte. Regardez, la même ligne blanche, partout. Celle d’au-dessus m’a taché le doigt.', { mood: 'peur' }],
        ['hero', 'Il y a dix ans aussi ?'],
        ['fumi', 'Il y a dix ans, ce ne sont pas des lignes. Ce sont des pages.', { mood: 'peine', shot: 'close' }],
        ['shinobi.shikamaru', 'Cinq villes qui font la même erreur le même soir, ça demande une sacrée organisation. Qui leur a donné le signal ?', { mood: 'doute' }],
        ['fumi', 'Et ceci dormait dans la reliure. Une enveloppe vide, votre nom dessus, et de la boue d’une route que je ne connais pas. Le caravanier connaît toutes les boues.'],
      ],
      do: { give: 'enveloppe' },
    },
  } },

  'feuille.rokuro.boue': { who: 'rokuro', start: 'a', nodes: {
    a: {
      say: [
        ['rokuro', 'Grise, grasse, un peu de rouille. C’est la boue des bornes de l’est, sous les grands arbres. Patience y a laissé un fer.'],
        ['rokuro', 'L’autre Patience.'],
        ['shinobi.shino', 'Il y a une larve sous le rabat. Son nid est dans l’écorce d’une borne, à l’est.'],
        ['hero', 'Tu peux nous y conduire ?'],
        ['shinobi.shino', 'Elle le peut. Ouvre la main. La raison pour laquelle je te demande de ne pas bouger, c’est que sa mère arrive.', { mood: 'calme' }],
      ],
      pick: [
        { text: 'Qui est passé par là, l’autre nuit ?', to: 'qui' },
        { text: 'Combien pour m’y conduire ?', to: 'prix' },
      ],
    },
    qui: { say: [['rokuro', 'Quelqu’un avec des gants blancs, luisants comme des bougies. Il a payé d’avance et il n’a pas caressé les mules. On devrait arrêter les gens pour moins que ça.', { mood: 'colère' }]], to: 'fin', do: { set: 'gants.connus' } },
    prix: { say: [['rokuro', 'Pour toi, rien. Tu m’as porté la lettre de ma fille un jour de neige. Tu l’avais mise sous ta chemise.', { mood: 'joie' }]], to: 'fin', do: { bond: ['rokuro', 1] } },
    fin: { say: [['rokuro', 'Une éclaireuse suit déjà la piste. Rinô. Elle a regardé mes pieds avant de me dire bonjour.']] },
  } },
  'feuille.rino.lettre': { who: 'rino', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Assieds-toi. Pas là, tu saignes, et c’est mon sac.'],
        ['hero', 'Je ne saigne pas.'],
        ['rino', 'Coude gauche. Tu le sauras dans une minute, quand tu auras fini d’être en colère.'],
        ['rino', 'Fais voir tes mains. Rien de cassé, et tu serres encore ce bout de papier. Donne, avant de l’user.'],
      ],
      pick: [
        { text: '[Le lui donner]', to: 'lire' },
        { text: 'Je le lis en premier.', to: 'premier' },
      ],
    },
    premier: {
      say: [
        ['rino', 'Normal. Prends ton temps. Je regarde ailleurs, je suis très mauvaise à ça.'],
        ['hero', 'Je n’arrive pas à dépasser mon nom.', { mood: 'peur' }],
        ['rino', 'Alors on fait à deux. Toi tu tiens, moi je lis.'],
      ],
      to: 'lire', do: { bond: ['rino', 1] },
    },
    lire: {
      say: [
        ['rino', '« …six ans, une clochette au poignet, sous la pluie. Si cet enfant vit, dites-lui que son nom a été fondu avec les autres. Cinq cloches… »', { mood: 'doute', shot: 'close' }],
        ['rino', 'Le reste a brûlé. L’écriture est belle. Quelqu’un qui s’est appliqué et qui avait honte.'],
      ],
      pick: [
        { text: 'C’est de moi qu’on parle ?', to: 'moi' },
        { text: 'Nao a lu ça tout seul.', to: 'nao' },
        { text: '[Ne rien dire]', to: 'rien' },
      ],
    },
    moi: { say: [['rino', 'Je ne sais pas. Je sais que tu viens de cacher ton poignet.']], to: 'assiette', do: { set: ['lettre', 'moi'] } },
    nao: { say: [['rino', 'Et il est parti vérifier avant de te faire peur. C’est idiot. C’est ce que j’aurais fait.', { mood: 'peine' }]], to: 'assiette', do: { set: ['lettre', 'nao'] } },
    rien: { say: [['rino', 'D’accord. Je bande le coude pendant que tu ne dis rien. Je peux faire les deux longtemps.']], to: 'assiette', do: { set: ['lettre', 'rien'] } },
    assiette: {
      say: [
        ['rino', 'Je viens avec toi.'],
        ['hero', 'Tu ne me connais pas.'],
        ['rino', 'Tu as partagé ton eau avec une mule avant de boire. Je connais l’essentiel.', { mood: 'ruse' }],
        ['rino', 'Et chez nous, ma mère met une assiette de trop depuis dix ans. Elle appelle ça une habitude. J’ai demandé une fois pour qui. Elle a cassé l’assiette, et le soir il y en avait une autre.', { mood: 'peine' }],
      ],
      do: [{ give: 'lettre-brulee' }, { bond: ['rino', 1] }],
    },
  } },

  'feuille.kaede.non': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Non.'],
        ['hero', 'Je n’ai encore rien demandé.'],
        ['kaede', 'Tu as ciré tes sandales. Tu ne les cires que pour partir.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'S’il manquait quelqu’un, vous voudriez qu’on le cherche.', to: 'compte' },
        { text: 'Je partirai même sans votre accord.', to: 'sans' },
      ],
    },
    compte: { say: [['kaede', 'Il manque quelqu’un. J’ai treize clés.', { mood: 'peine' }]], to: 'fin', do: { bond: ['kaede', 2] } },
    sans: { say: [['kaede', 'Je sais. C’est pour ça que je préfère que tu partes avec.', { mood: 'épuisé' }]], to: 'fin' },
    fin: { say: [['kaede', 'Dis au revoir à la petite. Puis reviens me voir, je sors la grande carte. Je ne la déplie pas pour n’importe qui.']] },
  } },
  'feuille.isao.epreuve': { who: 'isao', start: 'a', nodes: {
    a: {
      say: [
        ['isao', 'Suivant. Ah, non. Pas toi. Suivant.', { mood: 'ruse' }],
        ['hero', 'C’est encore moi.'],
        ['isao', 'Je sais. Je m’entraîne à refuser, c’est tout un métier. Ton dossier, je l’ai refusé trois ans de suite.'],
        ['isao', 'Lieu de naissance : blanc. Parents : blanc. Il y avait plus de blanc que de papier. Et puis j’ai fini par lire ce que tu avais écrit en bas. « Je suis là quand même. »', { mood: 'peine', shot: 'close' }],
        ['hero', 'C’était une idée de Nao. Il voulait aussi mettre un dessin.', { mood: 'joie' }],
        ['isao', 'Nao. Oui. Je me le suis écrit dans la main, pour ne pas le perdre. Je me suis lavé les mains deux fois sans m’en servir.', { mood: 'doute' }],
        ['isao', 'Bon. Huit candidats, huit plaquettes, je les ai payées de ma poche et le compte est bon. Il me reste une case à remplir, et je n’ai pas le droit de la laisser vide. « Qui viendra regarder. »'],
        ['hero', 'Il avait promis. Il devait crier des bêtises au bon moment.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Écrivez Nao.', to: 'nao' },
        { text: 'Écrivez Kaede.', to: 'kaede' },
        { text: 'Personne. Je me débrouille.', to: 'personne' },
      ],
    },
    nao: { say: [['isao', 'N, A, O. Je fais garder une place devant la porte, au premier rang. S’il est en retard, je crierai les bêtises moi-même. J’ai du répertoire.', { mood: 'peine' }]], to: 'lettre', do: [{ set: ['porte.banc', 'nao'] }, { bond: ['isao', 1] }] },
    kaede: { say: [['isao', 'Kaede ne ferme jamais son comptoir. Le jour où le toit a brûlé, elle servait dans la cour. Je l’écris quand même. Elle va m’en vouloir.', { mood: 'ruse' }]], to: 'lettre', do: { set: ['porte.banc', 'kaede'] } },
    personne: { say: [['isao', 'Bien sûr. « Personne ». Avec une majuscule, ça passe pour un nom. J’espère que Personne a une bonne voix.', { mood: 'doute' }]], to: 'lettre', do: { set: ['porte.banc', 'personne'] } },
    lettre: {
      say: [
        ['isao', 'Kakashi, tu as eu toute la matinée pour préparer une question. J’espère qu’elle est bonne.'],
        ['shinobi.kakashi', 'J’ai même suivi un facteur pour vérifier une théorie. Il s’est perdu.', { mood: 'ruse', shot: 'close' }],
        ['shinobi.kakashi', 'On te confie une lettre. La porte est fermée, la personne a déménagé, et la lettre ment. Qu’est-ce que tu fais ?'],
      ],
      pick: [
        { text: 'Je la rapporte, et je demande pourquoi.', to: 'rendre' },
        { text: 'Je demande à la voisine.', to: 'voisine' },
        { text: 'Je l’ouvre.', to: 'ouvrir' },
      ],
    },
    rendre: {
      say: [
        ['isao', 'Et comment sais-tu qu’elle ment, si tu ne l’as pas lue ?', { mood: 'ruse' }],
        ['hero', 'À la tête de la personne qui me la donne.'],
        ['isao', 'Je note. Kaede déteste cette réponse. Elle dit qu’un courrier regarde les paquets, jamais les têtes.', { mood: 'doute' }],
      ],
      to: 'fin', do: { set: ['isao.lettre', 'rendre'] },
    },
    voisine: { say: [['isao', 'La seule bonne réponse en trente ans. Ne le dis pas aux autres, ils l’apprendraient par cœur.', { mood: 'joie' }]], to: 'fin', do: [{ set: ['isao.lettre', 'voisine'] }, { bond: ['isao', 1] }] },
    ouvrir: {
      say: [
        ['isao', 'On n’ouvre pas. C’est gravé au-dessus du relais. Kaede l’a fait au couteau à beurre, donc elle y tenait.', { mood: 'ruse' }],
        ['hero', 'Et si quelqu’un avait dû l’ouvrir ?'],
        ['isao', 'Je ne note pas. Je n’ai rien entendu. Ne change pas de réponse.', { mood: 'doute', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['isao.lettre', 'ouvrir'] },
    },
    fin: {
      say: [
        ['shinobi.kakashi', 'Tu m’as regardé dans les yeux en répondant. Ça devient gênant, un élève qui sait déjà lire son examinateur.', { mood: 'joie', direction: { action: 'rire' }, if: { is: ['isao.lettre', 'rendre'] } }],
        ['shinobi.kakashi', 'La voisine, hein ? C’est elle qui m’a remis cette lettre ce matin. Elle attend encore qu’on l’écoute.', { if: { is: ['isao.lettre', 'voisine'] } }],
        ['shinobi.kakashi', 'Si tu l’ouvres, signe ton nom sous le sceau brisé. La personne à qui tu sauves la vie voudra peut-être te retrouver.', { if: { is: ['isao.lettre', 'ouvrir'] } }],
        ['isao', 'Va te mettre dans la file. Il y en a un qui s’échauffe depuis l’aube en jurant qu’il ne s’échauffe pas.', { mood: 'joie' }],
        ['hero', 'Takeru ? Je croyais qu’il l’avait depuis longtemps, sa ligne.'],
        ['isao', 'Troisième essai. Il rate la fin, et il refuse de dire pourquoi. Ne lui répète pas que je te l’ai dit. Il me ferait la tête jusqu’au printemps.', { mood: 'ruse' }],
        ['isao', 'Un conseil, et après je redeviens impartial. Les épreuves, c’est pour le public. Moi, je regarde entre les épreuves.', { shot: 'close' }],
      ],
    },
  } },
  'feuille.takeru.troisieme': { who: 'takeru', start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'Je ne m’échauffe pas. J’ai froid.', { mood: 'ruse' }],
        ['hero', 'Il fait chaud.'],
        ['takeru', 'Froid de l’intérieur. C’est plus grave, et ça se soigne en sautillant.'],
        ['takeru', 'Isao t’a parlé. Ça se voit, tu regardes mes lacets au lieu de ma tête.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Il m’a dit que c’était ton premier essai.', to: 'mentir' },
        { text: 'Deux fois raté à la fin. Pourquoi ?', to: 'caillou' },
        { text: 'On pourrait passer tous les deux.', to: 'deux' },
      ],
    },
    mentir: { say: [['takeru', 'Tu mens comme une enclume. Merci.', { mood: 'joie', shot: 'close' }]], to: 'fin', do: [{ set: ['takeru.examen', 'mentir'] }, { bond: ['takeru', 1] }] },
    caillou: {
      say: [
        ['takeru', 'J’avais un caillou dans la chaussure.'],
        ['hero', 'Deux ans de suite ?'],
        ['takeru', 'C’était un gros caillou.', { mood: 'ruse' }],
      ],
      to: 'fin', do: { set: ['takeru.examen', 'caillou'] },
    },
    deux: { say: [['takeru', 'Elle fait quatre mètres de large, cette porte. J’ai mesuré. En tournant un peu les épaules, ça passe.', { mood: 'doute' }]], to: 'fin', do: { set: ['takeru.examen', 'deux'] } },
    fin: {
      say: [
        ['takeru', 'Écoute. Là-dedans, je ne te connais pas.', { shot: 'close' }],
        ['hero', 'Et dehors ?'],
        ['takeru', 'Dehors, tu me dois une revanche. Le pont était humide.', { mood: 'ruse' }],
        ['takeru', 'Ils ont mis du monde jusque sur les toits. Regarde droit devant. Et si tu me vois par terre, tu passes. C’est un ordre.', { mood: 'doute', shot: 'wide' }],
        ['hero', 'Tu passerais, toi ?'],
        ['takeru', 'Bien sûr.', { mood: 'peur', shot: 'close' }],
      ],
    },
  } },
  'feuille.kaede.couture': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Ta sacoche. Et tiens-toi tranquille. Je couds comme je parle.'],
        ['hero', 'Peu ?'],
        ['kaede', 'Serré.', { mood: 'ruse' }],
        ['kaede', 'Il manque un bout de lanière.', { mood: 'doute', if: { is: ['genin.sangle', 'laniere'] } }],
        ['hero', 'Il tient le genou d’un monsieur.', { if: { is: ['genin.sangle', 'laniere'] } }],
        ['kaede', 'Alors il ne manque rien.', { mood: 'joie', shot: 'close', if: { is: ['genin.sangle', 'laniere'] } }],
        ['kaede', 'On m’a raconté la corde, au-dessus de la rivière. Tu l’as dénouée. On m’a raconté la suite aussi. Je préfère la suite.', { mood: 'doute', if: { is: ['genin.corde', 'denouee'] } }],
        ['kaede', 'Il y avait du monde partout, et une place vide au premier rang. Des gens sont restés debout plutôt que de la prendre.', { mood: 'doute', if: { is: ['porte.banc', 'nao'] } }],
        ['kaede', 'J’ai demandé pourquoi. Personne ne savait. Moi non plus. J’étais debout.', { mood: 'peur', shot: 'close', if: { is: ['porte.banc', 'nao'] } }],
        ['kaede', 'Tu as donné mon nom à Isao. Sans me demander.', { if: { is: ['porte.banc', 'kaede'] } }],
        ['hero', 'Vous êtes venue.', { mood: 'joie', if: { is: ['porte.banc', 'kaede'] } }],
        ['kaede', 'J’ai fermé. J’ai écrit « dix minutes » en gros, et « je reviens » en petit. D’habitude, ce mot-là, c’est moi qui le lis.', { mood: 'peine', shot: 'close', if: { is: ['porte.banc', 'kaede'] } }],
        ['kaede', 'Tu as fait écrire « Personne ».', { if: { is: ['porte.banc', 'personne'] } }],
        ['kaede', 'J’étais au troisième rang, avec Mio. On dira que Personne a crié. Mio surtout.', { mood: 'ruse', shot: 'close', if: { is: ['porte.banc', 'personne'] } }],
      ],
      to: 'ligne',
    },
    ligne: {
      say: [
        ['kaede', 'Une ligne sur le rabat. Avec celle-là, la porte s’ouvre, et on te croit quand tu dis d’où tu viens.'],
        ['hero', 'Je ne sais pas d’où je viens.', { mood: 'peine' }],
        ['kaede', 'D’ici. C’est cousu.', { shot: 'close' }],
        ['kaede', 'J’ai pris le fil dans la boîte. Il y en avait déjà une longueur coupée, pour une deuxième sacoche. Je ne coupe jamais d’avance.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Elle est pour Nao.', to: 'nao' },
        { text: '[Refermer la boîte sans rien dire]', to: 'boite' },
        { text: 'C’est à vous de vous en souvenir.', to: 'dur' },
      ],
    },
    nao: {
      say: [
        ['kaede', 'Il devait passer l’examen, lui aussi ?'],
        ['hero', 'Avec moi. Il voulait finir deuxième. Il dit que le premier fait les discours.', { mood: 'joie' }],
        ['kaede', 'Alors elle reste dans la boîte. Elle ne gêne personne.', { mood: 'peine' }],
      ],
      to: 'fin', do: [{ set: ['couture.fil', 'nao'] }, { bond: ['kaede', 1] }],
    },
    boite: { say: [['kaede', 'Tu sais pour qui elle est, et tu ne me le dis pas. C’est poli. C’est pire.', { mood: 'peine' }]], to: 'fin', do: { set: ['couture.fil', 'boite'] } },
    dur: { say: [['kaede', 'J’essaie. Depuis que tu m’en as parlé, je descends la nuit ouvrir cette boîte. Tu crois que je cherche des ciseaux ?', { mood: 'peine', shot: 'close' }]], to: 'fin', do: { set: ['couture.fil', 'dur'] } },
    fin: {
      say: [
        ['kaede', 'Takeru est passé avant toi. Il a pleuré dans mon torchon et il a accusé un oignon. Je faisais du riz.', { mood: 'joie' }],
        ['kaede', 'Le boulanger ne veut plus que je paie son pain. Il dit que tu as fait traverser la rivière à son fils.', { mood: 'joie', if: { is: ['genin.nom', 'gonta'] } }],
        ['kaede', 'Un monsieur de quarante-trois ans est venu me montrer son rabat. Il a repris trois fois du riz. Il voulait savoir qui t’a appris à porter un nom droit.', { mood: 'peine', if: { is: ['genin.nom', 'jubei'] } }],
        ['kaede', 'À partir de demain, tu n’es plus ma tournée du soir. Tu es mon équipe. C’est le même travail, mais je crie.', { mood: 'ruse' }],
        ['kaede', 'Commence par Fumi, à l’école. Elle garde tous les registres. Moi, j’ai une ligne blanche dans le mien. Je veux savoir si je vieillis, ou si ça s’attrape.', { mood: 'doute', shot: 'close' }],
      ],
      do: { bond: ['kaede', 1] },
    },
  } },

  'feuille.mio.adieu': { who: 'mio', start: 'a', nodes: {
    a: {
      say: [['mio', 'Si tu le trouves, comment tu sauras qu’il est à moi ?', { mood: 'doute' }]],
      pick: [
        { text: 'Il marche fort exprès.', if: { is: ['mio.sait', 'odeur'] }, to: 'pas' },
        { text: 'Il jurera qu’il ne te laisse pas gagner.', if: { is: ['mio.sait', 'nom'] }, to: 'osselets' },
        { text: 'Donne-moi quelque chose qu’il reconnaîtra.', to: 'osselet' },
      ],
    },
    pas: { say: [['mio', 'Oui. Alors écoute les pieds, pas les gens.', { mood: 'joie' }]], to: 'osselet' },
    osselets: { say: [['mio', 'Dis-lui que je vais arrêter de gagner contre le mur. Le mur s’ennuie.', { mood: 'joie' }]], to: 'osselet' },
    osselet: { say: [['mio', 'Prends l’osselet rouge. C’est celui qui triche. S’il rit, c’est mon frère.']], do: { give: 'osselet-rouge' } },
  } },
  'feuille.genjiro.depart': { who: 'genjiro', start: 'a', nodes: {
    a: {
      say: [
        ['genjiro', 'Deux qui sortent. Je grave deux entailles. Toutes fraîches. La pierre à polir attendra votre retour.'],
        ['hero', 'L’entaille basse, celle qui ne part pas. Vous l’avez faite pour qui ?', { if: { flag: 'entaille.vue' } }],
        ['genjiro', 'Pour un matin de pluie. Je n’ai que ça. La pluie, une petite cloche, et ma main qui grave.', { if: { flag: 'entaille.vue' }, mood: 'peine' }],
        ['genjiro', 'La porte est restée ouverte, la nuit de ton examen. J’ai attrapé un rhume et deux chats. Ils demandent s’il rentre bientôt.', { mood: 'peine', if: { is: ['porte.seuil', 'ouverte'] } }],
        ['genjiro', 'Un dehors. À partir de maintenant, tu me dois un dedans.', { shot: 'close', if: { is: ['porte.seuil', 'passer'] } }],
        ['genjiro', 'Rentre. Je ne te demande pas de gagner. Je te demande de repasser sous ce bois.'],
      ],
      do: { bond: ['genjiro', 1] },
    },
  } },
  'feuille.kaede.routes': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Tenez les coins. Elle s’enroule toute seule, elle n’aime pas voyager.'],
        ['kaede', 'Cinq routes. La ville de verre, au bout du sable. La ville de pierre. La ville des cimes. Le port de brume. La ville de pluie.'],
        ['rino', 'Laquelle d’abord ?'],
        ['kaede', 'Je n’en sais rien. J’ai toujours su où j’envoyais les gens. C’est très désagréable.', { mood: 'peur' }],
        ['rino', 'Il y a un sixième trait. Là, le long de l’eau. Vous l’avez gratté ?', { mood: 'doute' }],
        ['kaede', 'Non. Et je viens de poser mon doigt dessus sans le chercher.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'On vous rapportera son nom.', to: 'nom' },
        { text: 'On commence par les cinq autres.', to: 'cinq' },
        { text: 'Venez avec nous.', to: 'venez' },
      ],
    },
    nom: { say: [['kaede', 'Ne me promets rien. Les gens qui promettent marchent trop vite.', { mood: 'peine' }]], to: 'regles', do: { set: ['routes.mot', 'nom'] } },
    cinq: { say: [['kaede', 'Bien. Une route à la fois. C’est le premier conseil que je donne, et le seul que personne ne suit.']], to: 'regles', do: { set: ['routes.mot', 'cinq'] } },
    venez: {
      say: [
        ['kaede', 'Si je pars, il n’y a plus de lampe. Et s’il revient la nuit, il croira s’être trompé de maison.', { mood: 'peine' }],
        ['hero', 'Donc vous me croyez.'],
        ['kaede', 'Je crois ma clé. Pour toi, je suis en train.'],
      ],
      to: 'regles', do: [{ set: ['routes.mot', 'venez'] }, { bond: ['kaede', 1] }],
    },
    regles: {
      say: [
        ['kaede', 'Vous dormez au sec. Vous écrivez. « Rien n’est arrivé », c’est une très bonne lettre.'],
        ['rino', 'Et s’il arrive quelque chose ?'],
        ['kaede', 'Alors vous rentrez me le dire en face.'],
        ['shinobi.naruto', 'Et si tu tombes sur Nao, dis-lui que j’ai réglé la question des ramen.', { mood: 'joie' }],
        ['hero', 'Tu les as mangés ?'],
        ['shinobi.naruto', 'J’ai fait mettre nos trois bons sous le comptoir. Teuchi les a cloués. Même moi, j’arrive plus à les prendre.', { mood: 'ruse' }],
        ['kaede', 'Reviens entre deux villes. Pas pour le rapport. Pour que je te compte.', { mood: 'peine', shot: 'close' }],
      ],
      do: [{ set: 'feuille.routes' }],
    },
  } },
}

export const quests = {
  'feuille.sommeil': {
    kind: 'main', title: 'Tout le monde a bien dormi', auto: true, if: { done: 'feuille.chambre' },
    steps: [
      { kind: 'talk', who: 'gorobei', talk: 'feuille.gorobei.nuit', goal: 'Kaede a oublié Nao. Isao aussi. Et les autres ? Demande à Gorobei, le cuisinier du pont.' },
      { kind: 'talk', who: 'otsuru', talk: 'feuille.otsuru.manteau', goal: 'Otsuru, la couturière, a trop bien dormi elle aussi. Passe derrière son rideau bleu.' },
      {
        kind: 'find', goal: 'Cherche ce que la cloche a laissé le long du pont.',
        spots: [
          { at: village(-3.4, 27.5, 'Au-dessus de l’eau'), name: 'Grenouilles muettes', note: 'Elles chantent toutes les nuits à rendre fou. Depuis hier, elles se taisent et regardent vers l’ouest.' },
          { at: village(3.4, 22.5, 'Lanterne du pont'), name: 'Lanterne fêlée', note: 'Le verre s’est fendu tout droit, de haut en bas. Un son peut faire ça. Un son très patient.' },
          { at: village(1, 37, 'Bout du pont'), name: 'Deux traces de pas', note: 'Celles d’hier soir. Les tiennes, et d’autres à ta gauche. Les siennes s’arrêtent au milieu d’une foulée.' },
        ],
      },
      { kind: 'trial', game: 'echo', at: village(0, 24.5, 'Milieu du pont', { r: 4 }), goal: 'Reviens au milieu du pont, et retrouve la note de la nuit avec la clochette de Nao.' },
      { kind: 'talk', who: 'takeru', talk: 'feuille.takeru.defi', goal: 'Takeru t’observe depuis la rambarde. Va lui parler.' },
      { kind: 'fight', foe: 'feuille.takeru', at: village(0, 48, 'Devant le pont', { r: 5 }), goal: 'Montre à Takeru que tu tiens debout.' },
      { kind: 'talk', who: 'takeru', talk: 'feuille.takeru.apres', goal: 'Aide Takeru à se relever sans le dire.' },
    ],
    reward: [{ xp: 140 }, { money: 35 }],
  },
  'feuille.archives': {
    kind: 'main', title: 'Classé par poids', auto: true, if: { done: 'feuille.porte' },
    steps: [
      { kind: 'wait', hour: 0, at: village(0, 92, 'Seuil du relais', { r: 5 }), goal: 'Dors un peu. Fumi sort ses registres au matin.' },
      { kind: 'talk', who: 'fumi', talk: 'feuille.fumi.registres', goal: 'Parle à Fumi devant l’école. Sai et Shikamaru examinent les registres.' },
      {
        kind: 'find', goal: 'Compare les copies des cinq villes, mises à l’air devant l’école.',
        spots: [
          { at: quartier('school', 5, -5, 'Pile des poids légers'), name: 'Registre de la ville de verre', note: 'Vingt puits, dix-neuf puisatiers. Le vingtième s’est creusé tout seul, apparemment.' },
          { at: quartier('school', 11, -4, 'Pile des poids moyens'), name: 'Registre de la ville des cimes', note: 'Une finale de tournoi, une gagnante, pas de perdante. Le scribe a dessiné un petit point d’interrogation.' },
          { at: quartier('school', 13, 5, 'Pile des poids lourds'), name: 'Registre de la ville de pluie', note: 'Une chambre louée à une famille de trois. Ils sont deux. Ils ont toujours payé pour trois.' },
        ],
      },
      { kind: 'trial', game: 'code', at: quartier('school', 8, -1, 'Table de lecture'), goal: 'Déchiffre la cote effacée du registre d’il y a dix ans.' },
      { kind: 'wait', hour: 1, at: quartier('school', 3, 4, 'Banc de l’école'), goal: 'Attends que Fumi ait fini de recompter.' },
      { kind: 'talk', who: 'fumi', talk: 'feuille.fumi.cinq', goal: 'Demande à Fumi ce qu’elle a trouvé.' },
    ],
    reward: [{ xp: 140 }, { money: 35 }],
  },
  'feuille.lettre': {
    kind: 'main', title: 'La boue des bornes', auto: true, if: { done: 'feuille.pas' },
    steps: [
      { kind: 'talk', who: 'rokuro', talk: 'feuille.rokuro.boue', goal: 'Montre l’enveloppe à Rokuro, le caravanier.' },
      { kind: 'go', at: quartier('shrine', 2, 0, 'Bornes de l’est', { r: 5 }), goal: 'Rejoins les bornes, sous les grands arbres.' },
      {
        kind: 'find', goal: 'Relève la piste de l’inconnu aux gants blancs.',
        spots: [
          { at: quartier('shrine', 7, -5, 'Borne penchée'), name: 'Goutte de cire', note: 'Blanche, froide, avec une empreinte sans lignes. Cette main ne laisse rien derrière elle, même quand elle essaie.' },
          { at: quartier('shrine', 12, 4, 'Souche creuse'), name: 'Fer de mule', note: 'Le fer de Patience. L’autre Patience. Rokuro le reconnaîtra au poids, et il demandera si elle a eu froid.' },
          { at: quartier('shrine', 16, -3, 'Foyer éteint'), name: 'Cendres tièdes', note: 'On a brûlé du papier ici, feuille par feuille, en relisant chacune. Il en reste une sous la pierre.' },
        ],
      },
      { kind: 'trial', game: 'hunt', at: quartier('shrine', 11.4, 0.1, 'Lisière', { r: 5 }), goal: 'Rattrape la silhouette qui s’enfuit entre les arbres.' },
      { kind: 'fight', foe: 'feuille.gantier', at: quartier('shrine', 8.4, -1.1, 'Clairière des bornes', { r: 5 }), goal: 'Empêche l’homme aux gants de cire de brûler la dernière page.' },
      { kind: 'talk', who: 'rino', talk: 'feuille.rino.lettre', goal: 'Retrouve Rinô à l’abri des caravanes et lis ce qui reste.' },
      { kind: 'chapter', n: 6, who: 'rino', at: village(0, 158, 'Premiers arbres', { r: 5 }), goal: 'Trois notes répondent dans la forêt. Suis-les avec Rinô.', with: { partner: 'rino', twist: 'brume' } },
    ],
    reward: [{ xp: 170 }, { money: 45 }],
  },
  'feuille.depart': {
    kind: 'main', title: 'Les cinq routes', auto: true, if: { done: 'feuille.lettre' },
    steps: [
      { kind: 'talk', who: 'kaede', talk: 'feuille.kaede.non', goal: 'Demande à Kaede la permission de partir.' },
      { kind: 'talk', who: 'mio', talk: 'feuille.mio.adieu', goal: 'Dis au revoir à Mio.' },
      { kind: 'talk', who: 'rino', talk: 'feuille.rino.semelles', goal: 'Rejoins Rinô à l’abri des caravanes.' },
      {
        kind: 'walk', who: 'rino', to: village(0, 112, 'Allée de la porte', { r: 5 }), goal: 'Charge les sacs avec Rinô.',
        lines: [
          ['rino', 'Trois choses. Je soigne d’abord, je pose les questions après. Je dors du côté de la porte. Et je mange la dernière boulette.'],
          ['hero', 'Ça fait une règle et deux menaces.'],
          ['rino', 'Tu vois, tu comprends vite.', { mood: 'joie' }],
        ],
      },
      { kind: 'talk', who: 'genjiro', talk: 'feuille.genjiro.depart', goal: 'Passe sous la porte avec Genjirô.' },
      { kind: 'talk', who: 'kaede', talk: 'feuille.kaede.routes', goal: 'Kaede t’attend avec la carte. Écoute ce qu’elle sait des cinq routes.' },
    ],
    reward: [{ xp: 160 }, { money: 60 }],
  },
}

export const items = {
  enveloppe: { name: 'Enveloppe vide', kind: 'key', text: 'Ton nom, d’une écriture appliquée. Quelqu’un s’est entraîné avant de l’écrire.' },
  'lettre-brulee': { name: 'Lettre brûlée', kind: 'key', text: 'Il en reste quatre lignes. Nao a tenu la page exactement là où tes pouces se posent.' },
  'osselet-rouge': { name: 'Osselet rouge', kind: 'key', text: 'Un côté est limé. Mio gagne depuis toujours, et quelqu’un a toujours fait semblant de ne pas le voir.' },
}

export const foes = {
  'feuille.takeru': { name: 'Takeru', school: 'patrol', level: 2, person: 'takeru' },
  'feuille.gantier': { name: 'L’homme aux gants de cire', school: 'scribe', level: 4 },
}
