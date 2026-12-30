// Les gens de la ville de pierre, ce qu'ils portent, et ceux qu'on affronte.
// `chat` : la première conversation dont la condition passe. Écrites dans ambiance.js.
import { L } from './lieux.js'
import { porter } from './oubli.js'

const apres = { flag: 'cloche.iwa' }
// Après la fin « porter », plus personne ne reconnaît le héros : oubli.js passe devant.
const oubli = (id) => ({ if: porter, talk: 'iwa.oubli.' + id })
const deux = (id) => [oubli(id), { if: apres, talk: 'iwa.' + id + '.apres' }, { talk: 'iwa.' + id + '.avant' }]

export const people = {
  dogo: {
    name: 'Dôgo', role: 'Tailleur de pierre', at: L.dogo, body: { look: 'dogo' },
    voice: 'Quarante-cinq ans, sourd depuis dix ans. Parle peu et juste, trop fort dans une église et trop bas au marché. Lit les lèvres : il faut le regarder. Humour très sec.',
    chat: [
      oubli('dogo'),
      { if: { done: 'iwa.montagne' }, talk: 'iwa.dogo.reste' },
      { if: apres, talk: 'iwa.dogo.apres' },
      { if: { done: 'iwa.audience' }, talk: 'iwa.dogo.condamne' },
      { if: { done: 'iwa.dogo' }, talk: 'iwa.dogo.ami' },
      { talk: 'iwa.dogo.avant' },
    ],
  },
  gora: {
    name: 'Gôra', role: 'Contremaîtresse', at: L.balance, body: { look: 'gora' },
    voice: 'Cinquante ans, immense, gaie. Appelle les gens « caillou ». Chante faux en le sachant. Pose une main sur son épaule gauche quand elle cherche un mot.',
    chat: [
      oubli('gora'),
      { if: { done: 'iwa.montagne' }, talk: 'iwa.gora.apres' },
      { if: { done: 'iwa.audience' }, talk: 'iwa.gora.vote' },
      { talk: 'iwa.gora.avant' },
    ],
  },
  enju: {
    name: 'Enju', role: 'Cartographe du conseil', at: L.cartes, body: { kind: 5, seed: 606 },
    voice: 'Minutieux, nerveux, s’excuse auprès du papier. Mesure tout, même les silences, et arrondit mal ses émotions.',
    chat: [
      oubli('enju'),
      { if: apres, talk: 'iwa.enju.apres' },
      { if: { done: 'iwa.carte' }, talk: 'iwa.enju.sait' },
      { talk: 'iwa.enju.avant' },
    ],
  },
  isuzu: {
    name: 'Isuzu', role: 'Présidente du conseil', at: L.conseil, body: { kind: 3, seed: 700 },
    voice: 'Soixante-dix ans, juste, sans patience. Interrompt pour qu’on aille au fait. Tricote pendant les séances.',
    chat: deux('isuzu'),
  },
  mitsu: {
    name: 'Mitsu', role: 'Élevée par Dôgo', at: L.etabli, body: { look: 'mitsu', kind: 4, seed: 330 },
    voice: 'Onze ans. Interprète officielle de Dôgo, infidèle exprès. Négocie tout.',
    chat: deux('mitsu'),
  },
  kota: {
    name: 'Kota', role: 'Élevé par Dôgo', at: L.corniche, body: { look: 'kota', kind: 4, seed: 331 },
    voice: 'Dix ans. Parle peu, frappe des messages sur tout ce qui résonne. Pose des questions auxquelles les adultes toussent.',
    chat: deux('kota'),
  },
  sayo: {
    name: 'Sayo', role: 'Potière', at: L.poterie, body: { kind: 6, seed: 52 },
    voice: 'Pratique, fatiguée, honnête jusqu’à l’embarras. Compte en fournées.',
    chat: deux('sayo'),
  },
  hachiro: {
    name: 'Hachiro', role: 'Garde du Bastion', at: L.guerite, body: { kind: 0, seed: 91 },
    voice: 'Aigri avec méthode. Sous les ordres d’une chèvre depuis dix ans et tient à ce qu’on le sache.',
    chat: deux('hachiro'),
  },
  chisa: {
    name: 'Chisa', role: 'Maîtresse d’école', at: L.ecole, body: { kind: 1, seed: 505 },
    voice: 'Timide avec les adultes, redoutable avec les enfants. Répète ses phrases avant de les dire, et on l’entend.',
    chat: deux('chisa'),
  },
  mokichi: {
    name: 'Mokichi', role: 'Mourant professionnel', at: L.mokichi, body: { kind: 3, seed: 303 },
    voice: 'Quatre-vingt-deux ans, santé insolente. Annonce sa mort avec gourmandise et corrige l’orthographe de son testament.',
    chat: deux('mokichi'),
  },
  tetsuma: {
    name: 'Tetsuma', role: 'Lutteur invaincu', at: L.loges, body: { kind: 2, seed: 818 },
    voice: 'Colosse doux. Rougit. Parle de sa mère. N’a jamais perdu et ça commence à l’inquiéter.',
    chat: deux('tetsuma'),
  },
  kinu: {
    name: 'Kinu', role: 'Brocanteuse', at: L.koto, body: { kind: 7, seed: 414 },
    voice: 'Vend tout, sauf ce qu’elle aime, et elle s’en aperçoit toujours au moment de payer.',
    chat: deux('kinu'),
  },
  yone: {
    name: 'Yone', role: 'Maîtresse de forge', at: L.forge, body: { kind: 6, seed: 167 },
    voice: 'Peu de mots, tous utiles. Tutoie le feu. Pleure uniquement à cause de la fumée, dit-elle.',
    chat: deux('yone'),
  },
  wataru: {
    name: 'Wataru', role: 'Propriétaire optimiste', at: L.penchee, body: { kind: 8, seed: 272 },
    voice: 'Voit le bon côté de tout, et sa maison penche du mauvais. Vocabulaire de vendeur.',
    chat: deux('wataru'),
  },
  teppei: {
    name: 'Teppei', role: 'Gardien des scellés', at: L.tableau, body: { kind: 0, seed: 123 },
    voice: 'Jeune, zélé, cite des articles de règlement dont il invente le numéro.',
    chat: deux('teppei'),
  },
  'rino-iwa': {
    as: 'rino', at: L.auberge,
    chat: [
      oubli('rino-iwa'),
      { if: apres, talk: 'iwa.rino.apres' },
      { if: { done: 'iwa.audience' }, talk: 'iwa.rino.audience' },
      { talk: 'iwa.rino.avant' },
    ],
  },
  // Disparue la nuit des cinq cloches, elle comptait les marches du phare. Elle revient quand le port est libre.
  tsuji: {
    name: 'Tsuji', role: 'Arpenteuse, assistante d’Enju', at: L.tsuji, body: { kind: 1, seed: 612 }, if: { all: [{ flag: 'cloche.kiri' }, { done: 'iwa.montagne' }] },
    voice: 'Compte tout haut, recommence si on l’interrompt, ne s’excuse jamais auprès du papier. Appelle « rayure » ce qui la touche.',
    chat: [oubli('tsuji'), { talk: 'iwa.tsuji.retour' }],
  },
  // On ne l'entend que dans les souvenirs : pas de place dans les rues.
  rokuta: { name: 'Rokuta', role: 'Mineur, première semaine', voice: 'Dix-sept ans. Siffle quand il a peur. Fait le brave avec application.', body: { look: 'rokuta', kind: 4, seed: 777 }, if: { flag: 'jamais' } },
}

export const items = {
  'ciseau-dogo': { name: 'Ciseau tiède', kind: 'key', text: 'Le manche garde encore la chaleur d’une main. Une petite encoche tous les doigts : quelqu’un compte.' },
  'frottage-iwa': { name: 'Frottage au charbon', kind: 'key', text: 'Sous la chèvre d’Enju, le papier se souvient d’un puits, de six galeries et d’un nom : la Douce.' },
  'lettres-iwa': { name: 'Lettres de la Douce', kind: 'key', text: 'Trente-huit feuilles arrachées à des carnets de paie. Certaines ne disent que l’heure du repas.' },
  'mot-gora': { name: 'Mot de Gôra à Gôra', kind: 'key', text: '« Si quelqu’un touche à la cloche, arrête-le. Ne demande pas pourquoi. Tu me remercieras. » C’est bien son écriture.' },
  'echarpe-iwa': { name: 'Écharpe tricotée de travers', kind: 'key', text: 'Rouge, trop longue, une maille sautée tous les dix rangs. Elle était pliée dans l’épaule gauche de l’armure.' },
  'battant-iwa': { name: 'Battant de la cloche de pierre', kind: 'key', text: 'Dôgo l’a décroché à deux mains, tranquillement, pendant qu’elle sonnait.' },
  'pierre-sonore': { name: 'Pierre sonore', kind: 'gift', text: 'Plate, de la taille d’une paume. Pose-la par terre : elle te dit qui arrive.' },
  'pomme-dogo': { name: 'Pomme ridée', kind: 'food', stats: { soin: 25 }, text: 'Dôgo en garde toujours une dans sa poche, pour quelqu’un qui aurait marché longtemps.' },
  'gamelle-iwa': { name: 'Gamelle à deux étages', kind: 'gift', text: 'La trente-neuvième de la série. Sayo a gravé ton nom sous le couvercle, pour ne pas la compter avec les autres.' },
  'bille-iwa': { name: 'Bille de Wataru', kind: 'gift', text: 'Elle roule toujours vers la mine. Même dans ta poche.' },
}

export const foes = {
  'iwa.teppei': { name: 'Teppei, gardien des scellés', person: 'teppei', school: 'sentry', level: 7, elite: true, fate: 's’incline, puis note l’heure de sa défaite', intro: 'iwa.teppei.intro' },
  'iwa.carrier': { name: 'Rikizo le carrier', person: 'iwa.carrier', school: 'artisan', level: 8, fate: 'se rassoit à sa place et demande où on en était', intro: 'iwa.carrier.intro', win: 'iwa.carrier.battu' },
  'iwa.tetsuma': { name: 'Tetsuma l’invaincu', person: 'tetsuma', school: 'porter', level: 8, elite: true, fate: 'reste allongé, ravi', intro: 'iwa.tetsuma.intro', win: 'iwa.tetsuma.perd' },
  'iwa.recuperateurs': { name: 'Le petit Kanamono', person: 'iwa.recuperateurs', school: 'tuyauterie', level: 7, elite: true, fate: 'accuse son grand frère, qui est derrière lui, et part très vite du côté opposé' },
  'iwa.kanamono': { name: 'L’aîné des Kanamono', person: 'iwa.kanamono', school: 'tuyauterie', level: 7, elite: true, fate: 'se frotte le dos, et ne dit rien' },
  'iwa.gora': { name: 'Gôra, contremaîtresse', person: 'gora', school: 'master', level: 9, boss: true, intro: 'iwa.gora.intro', half: 'iwa.gora.moitie', win: 'iwa.gora.tombe', lose: 'iwa.gora.gagne' },
}
