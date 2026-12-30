// Les voix d’Ame. Les ateliers sont accessibles après la lecture des noms.
// Les deux aires de duel ont alors été libérées par la quête principale.
import { L } from './ame/lieux.js'

const towa = 'towa'
const cache = { is: ['shinobi.manche', 'cache'] }
const rendu = { is: ['shinobi.manche', 'rendu'] }
const famille = { is: ['shinobi.ecoute', 'famille'] }
const reunion = { is: ['shinobi.ecoute', 'reunion'] }

export const people = {
  [towa]: { name: 'Towa', role: 'Réparatrice de phonographes', body: { kind: 4, seed: 98 }, voice: 'Mesure le temps en tours de manivelle. Refuse de payer pour entendre son père.' },
  'marchand-voix': { name: 'Le marchand de voix', role: 'Vendeur de cylindres', body: { kind: 1, seed: 122 }, voice: 'Ne se répète jamais gratuitement.' },
  'fondeur-gris': { name: 'Le fondeur gris', role: 'Receleur des forges', body: { kind: 3, seed: 153 }, voice: 'Prétend ne rien entendre dès qu’on lui demande un compte.' },
}

export const quests = {
  'shinobi.voix': {
    kind: 'side', rank: 'B', title: 'Les voix à vendre', auto: true, if: { done: 'ame.trois-sacs' },
    hook: 'Mission d’équipe à Ame. Depuis la lecture des quarante et un noms, un marchand vend les dernières paroles des disparus.',
    steps: [
      { kind: 'talk', who: towa, at: L.large, talk: 'shinobi.disque', goal: 'Retrouve Towa au bout du ponton. Pain et Konan ont intercepté une livraison.' },
      { kind: 'find', goal: 'Suis les papillons de Konan autour de la tour pour retrouver l’atelier du marchand.', spots: [
        { at: L.gouttiere, name: 'Papillon blanc', note: 'Une bande de cire flotte dans la gouttière. Ses deux bords sont parfaitement droits. Quelqu’un découpe les enregistrements.' },
        { at: L.copies, name: 'Papillon gris', note: 'Des syllabes écrites sur des boîtes. Dans celle qui porte un « m », six petits anneaux de cire attendent sur du coton.' },
        { at: L.archives, name: 'Papillon noir', note: 'Un tarif glissé sous la porte. « Prénom de deux syllabes inclus. Prénom plus long, supplément de trois ryôs. » Des pas précipités dans l’escalier.' },
      ] },
      { kind: 'fight', foe: 'shinobi.marchand', with: ['shinobi.rabatteur'], at: L.duelArchives, goal: 'Coupe la fuite au marchand de voix et à son rabatteur à la sortie des archives.' },
      { kind: 'talk', who: towa, at: L.trouves, talk: 'shinobi.anneaux', goal: 'Rejoins Towa au grenier des objets trouvés. Obito et Orochimaru examinent la cire.' },
    ],
    reward: [{ xp: 115 }, { money: 40 }, { start: 'shinobi.cylindre' }],
  },
  'shinobi.cylindre': {
    kind: 'side', rank: 'B', title: 'Un tour de manivelle',
    hook: 'Mission d’équipe à Ame. Une seule prise de son du chantier est intacte. La fonderie ouvre ses fours.',
    steps: [
      { kind: 'talk', who: towa, at: L.chaudiere, talk: 'shinobi.aiguille', goal: 'Va près de la chaudière. Towa a demandé à Hashirama et Madara de retrouver le cylindre.' },
      { kind: 'trial', game: 'echo', at: L.clochettes, goal: 'Accorde les trois registres du détecteur devant le mur des clochettes.' },
      { kind: 'fight', foe: 'shinobi.fondeur', with: ['shinobi.soufflet', 'shinobi.pinces'], at: L.duelFerraille, goal: 'Dans la cour à ferraille, arrête les trois receleurs avant que la cire fonde.' },
      { kind: 'talk', who: towa, at: L.bassin, talk: 'shinobi.cornet', goal: 'Apporte le cylindre à Towa, près de la fontaine. Kushina et Obito ont réparé le phonographe.' },
      { kind: 'talk', who: towa, if: famille, at: L.large, talk: 'shinobi.ponton', goal: 'Rejoins Towa au bout du ponton pour écouter la voix de son père loin de la foule.', do: { give: 'aiguille-towa' } },
      { kind: 'talk', who: towa, if: reunion, at: L.cantine, talk: 'shinobi.cantine', goal: 'Retrouve Towa et les familles à la cantine des équipes pour la première écoute.', do: { give: 'jeton-towa' } },
    ],
    reward: [{ xp: 155 }, { money: 55 }],
  },
}

export const items = {
  'aiguille-towa': { kind: 'gift', name: 'Aiguille du ponton', text: 'Un éclat de bois poli. En le roulant entre tes doigts, tu retrouves le bruit de la pluie sur les planches.' },
  'jeton-towa': { kind: 'gift', name: 'Jeton de la cantine', text: 'Une assiette creuse gravée de travers. Au dos, quelqu’un a ajouté « deuxième service offert ».' },
}

export const foes = {
  'shinobi.marchand': { name: 'Le marchand de voix', person: 'marchand-voix', school: 'crieurs', level: 8, fate: 'dépose sa caisse et cherche ses mots' },
  'shinobi.rabatteur': { name: 'Le rabatteur', school: 'doublures', level: 7, wave: true, fate: 'laisse tomber sa pancarte' },
  'shinobi.fondeur': { name: 'Le fondeur gris', person: 'fondeur-gris', school: 'tuyauterie', level: 9, fate: 'rend sa pince et montre le fond du chariot' },
  'shinobi.soufflet': { name: 'Le souffleur', school: 'forge', level: 8, wave: true, fate: 'recule devant la chaleur du four' },
  'shinobi.pinces': { name: 'Le casseur', school: 'artisan', level: 8, wave: true, fate: 'abat son marteau sur sa propre caisse' },
}

export const talks = {
  'shinobi.disque': { who: towa, start: 'appel', nodes: {
    appel: {
      say: [
        [towa, 'Encore un tour de manivelle. Écoute.'],
        ['hero', '« Ma petite Towa. »'],
        [towa, 'La voix de mon père. Il est mort au réservoir. J’ai reconnu son nom quand Daigen l’a lu aux halles.'],
        ['shinobi.konan', 'Un marchand lui proposait la fin de la phrase pour vingt ryôs.'],
        ['shinobi.pain', 'Il a jeté sa caisse dans le canal en nous voyant. J’ai ramené la caisse. Lui court encore.'],
        [towa, 'Mon père m’appelait « la grande ». Même petite. Surtout petite.', { mood: 'doute', shot: 'close' }],
        ['shinobi.konan', 'J’ai fait des papillons avec ses prospectus. Trois se sont posés sur la tour.'],
        ['shinobi.pain', 'Le marchand reviendra chercher sa caisse. Qui garde le cylindre de Towa ?'],
      ],
      pick: [
        { text: '[Glisser le cylindre de Towa dans ta manche]', to: 'cache' },
        { text: 'Towa, garde-le. C’est toi qui décides de le réécouter.', to: 'rendu' },
      ],
    },
    cache: { say: [
      [towa, 'Tiens le bras droit. La cire casse au coude.'],
      ['shinobi.pain', 'Je retiens les acheteurs au ponton. Tu peux te battre sans craindre de les blesser.'],
    ], do: { set: ['shinobi.manche', 'cache'] }, to: 'tour' },
    rendu: { say: [
      [towa, 'Alors je viens avec toi. J’ai besoin d’entendre ce qu’il a mis juste avant « ma petite ».'],
      ['shinobi.pain', 'Je veillerai à ce qu’il ne puisse plus te réclamer d’argent.'],
    ], do: { set: ['shinobi.manche', 'rendu'] }, to: 'tour' },
    tour: { say: [
      ['shinobi.konan', 'Cherche le papillon de la gouttière en premier. Celui-là vient de battre des ailes. Quelqu’un travaille encore là-haut.'],
    ] },
  } },
  'shinobi.anneaux': { who: towa, start: 'coupe', nodes: {
    coupe: {
      say: [
        ['shinobi.obito', 'Tu saignes à travers ta manche.', { if: cache, mood: 'peur' }],
        ['hero', 'De la cire rouge. Towa avait raison pour le coude.', { if: cache }],
        [towa, 'J’ai remonté le ressort pendant tout le trajet. J’ai pas réussi à lâcher la poignée.', { if: rendu }],
        ['shinobi.orochimaru', 'Approche donc le cylindre de la lampe. Là, entre ces deux entailles. Une voix qui commence un mot et une autre qui le termine.'],
        [towa, 'Alors il y a combien de personnes dans « ma petite Towa » ?'],
        ['shinobi.orochimaru', 'Quatre. Un travail d’une patience remarquable.', { mood: 'ruse' }],
        ['shinobi.obito', 'Quatre familles à qui on peut faire payer la même phrase.'],
        ['hero', 'Et les voix, il les a prises où ?'],
        ['shinobi.obito', 'Sur les rouleaux du chantier. Ils enregistraient les consignes à chaque changement d’équipe. Regarde le bon de sortie.'],
        [towa, '« Dernier rouleau entier. Livré à la forge pour récupération du cuivre. »'],
      ],
      pick: [
        { text: 'On peut encore le sauver ?', to: 'sauver' },
        { text: 'Obito, pourquoi tu tiens aussi fort cette boîte ?', to: 'boite' },
      ],
    },
    sauver: { say: [
      ['shinobi.orochimaru', 'Le cuivre, certainement. La cire fond dans une poche un jour de grand soleil. Je me dépêcherais.'],
    ] },
    boite: { say: [
      ['shinobi.obito', 'Il y a un rire, là-dedans. Une seconde à peine. J’ai failli donner vingt ryôs pour la suivante.', { mood: 'peine', shot: 'close' }],
    ], do: { set: 'shinobi.rire' } },
  } },
  'shinobi.aiguille': { who: towa, start: 'bois', nodes: {
    bois: {
      say: [
        ['shinobi.hashirama', 'J’ai trouvé votre rouleau !'],
        ['shinobi.madara', 'Tu en as trouvé cent douze. Compte ceux du chariot si tu doutes de moi.'],
        [towa, 'Les rouleaux du chantier ont tous trois sillons d’essai, au départ. Un grave, un moyen et un aigu.'],
        ['shinobi.hashirama', 'Alors je fais pousser une aiguille par rouleau. On lira les sillons tous ensemble.'],
        ['shinobi.madara', 'Et on réveillera les trois types qui dorment devant le four.'],
        ['hero', 'Tu peux voir bouger les aiguilles avec ton Sharingan ?'],
        ['shinobi.madara', 'Enfin quelqu’un qui pose une question utile.', { mood: 'ruse' }],
        [towa, 'Je branche mon détecteur au mur des clochettes. Règle les trois traits pour que Madara sache quoi chercher.'],
      ],
      pick: [
        { text: 'Hashirama, il reste combien de temps avant la fonte ?', to: 'feu' },
        { text: 'Et si les trois se réveillent ?', to: 'garde' },
      ],
    },
    feu: { say: [
      ['shinobi.hashirama', 'J’ai coincé une racine dans la roue du chariot. Le temps qu’ils trouvent une scie.'],
      ['shinobi.madara', 'Ils sont dans une cour à ferraille. Fais vite.'],
    ] },
    garde: { say: [
      ['shinobi.madara', 'Je surveille cent douze aiguilles. À toi de surveiller trois hommes.'],
      ['shinobi.hashirama', 'Il a toujours été très fort pour répartir le travail.', { mood: 'joie' }],
    ] },
  } },
  'shinobi.cornet': { who: towa, start: 'premier', nodes: {
    premier: {
      say: [
        ['shinobi.kushina', 'Tourne doucement. J’ai remplacé la courroie par mon ruban, il ne tiendra pas deux tours à cette vitesse.'],
        ['shinobi.obito', 'Madara a repéré le bon rouleau juste avant que le chariot bascule. Regarde le bord. Il a commencé à fondre.'],
        [towa, 'C’est la fin qui a pris. Le début, ça devrait aller.'],
        ['hero', 'Tu veux qu’on te laisse ?'],
        [towa, 'Je veux que tout le monde entende. Et je veux l’entendre avant tout le monde. C’est possible, ça ?'],
        ['shinobi.obito', 'J’ai rendu la boîte, au fait. Il y avait une étiquette sous le fond. Quelqu’un va pouvoir récupérer son rire.', { if: { flag: 'shinobi.rire' }, mood: 'peine' }],
        ['shinobi.kushina', 'Tu sais combien de fois j’ai répété ce que je dirais à mon fils si j’avais juste une minute ?'],
        [towa, 'Combien ?'],
        ['shinobi.kushina', 'Je n’ai jamais réussi à tenir dans la minute.', { mood: 'joie', shot: 'close' }],
        [towa, 'Toi, tu aurais fait comment ?'],
      ],
      pick: [
        { text: 'Viens au ponton. Tu auras la première écoute.', to: 'famille' },
        { text: 'On ouvre la cantine. Les familles écouteront ensemble.', to: 'reunion' },
      ],
    },
    famille: { say: [['shinobi.kushina', 'Je garde l’entrée. Même si on insiste. Surtout si on insiste.']], do: { set: ['shinobi.ecoute', 'famille'] } },
    reunion: { say: [['shinobi.obito', 'Je vais prévenir les familles. Je laisserai la porte ouverte pour ceux qui préfèrent écouter de dehors.']], do: { set: ['shinobi.ecoute', 'reunion'] } },
  } },
  'shinobi.ponton': { who: towa, start: 'seule', nodes: {
    seule: { say: [
      [towa, 'Reste au bout du ponton. Si je lève la main, tu viens.'],
      ['hero', 'Tu as levé la main avant de tourner.'],
      [towa, 'Oui. Viens.', { mood: 'peur' }],
      [towa, '« La grande, si tu écoutes ça, rapporte la clé de douze. »'],
      ['hero', 'C’était bien pour toi ?'],
      [towa, 'Elle est dans ma poche depuis dix ans. Je croyais que c’était la mienne.', { mood: 'joie', shot: 'close' }],
      ['shinobi.kushina', 'Il y a du monde au bout du quai. Je leur dis quoi ?'],
      [towa, 'Que j’arrive. Et que je leur demande une minute.'],
      ['shinobi.kushina', 'Prends-en deux.'],
    ] },
  } },
  'shinobi.cantine': { who: towa, start: 'ensemble', nodes: {
    ensemble: { say: [
      [towa, '« La grande, si tu écoutes ça, rapporte la clé de douze. »'],
      ['hero', 'Ils se mettent tous à fouiller leurs poches.'],
      [towa, 'Elle est là ! C’est moi qui l’ai !', { mood: 'joie' }],
      ['shinobi.obito', 'La dame qui attendait dehors vient de rentrer. Elle a dit que son mari aussi cherchait cette clé.'],
      [towa, 'Ils sont six à la réclamer. Le premier qui me la demande gentiment, je lui prête.', { mood: 'ruse' }],
      ['shinobi.pain', 'Le ressort est à bout.'],
      [towa, 'Tu peux le remonter ?'],
      ['shinobi.pain', 'Je l’ai déjà fait trois fois. Personne ne m’a demandé d’arrêter.', { mood: 'peine', shot: 'close' }],
    ] },
  } },
}
