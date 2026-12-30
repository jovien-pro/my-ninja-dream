// Les gens de la ville de verre, ce qu'ils portent, et ceux qu'on affronte.
// `chat` : la première conversation dont la condition passe. Écrites dans ambiance.js.
import { L } from './lieux.js'
import { porter } from './oubli.js'

const apres = { flag: 'cloche.suna' }
// La scène d'oubli passe avant tout le reste.
const oubli = (id) => ({ if: porter, talk: 'suna.oubli.' + id })
const deux = (id) => [oubli(id), { if: apres, talk: 'suna.' + id + '.apres' }, { talk: 'suna.' + id + '.avant' }]

export const people = {
  neri: {
    name: 'Neri', role: 'Apprentie verrière', at: L.atelier, body: { look: 'neri' },
    voice: 'Dix-sept ans. Vive, technique. Compte le temps en cuissons et insulte le verre, jamais les gens. Se tait net quand elle est touchée, puis parle d’outils.',
    chat: [
      oubli('neri'),
      { if: { done: 'suna.eau' }, talk: 'suna.neri.reste' },
      { if: apres, talk: 'suna.neri.apres' },
      { if: { done: 'suna.galerie' }, talk: 'suna.neri.galerie' },
      { talk: 'suna.neri.avant' },
    ],
  },
  tobio: {
    name: 'Tobio', role: 'Porteur d’eau, petit frère de Neri', at: L.toitTobio, body: { look: 'tobio', kind: 4, seed: 911 },
    voice: 'Onze ans. Ment par sport, avec des chiffres très précis. Dit la vérité seulement quand elle est plus drôle.',
    chat: deux('tobio'),
  },
  kanbei: {
    name: 'Kanbei', role: 'Maître des eaux', at: L.loge, body: { look: 'kanbei', kind: 0, seed: 37 },
    voice: 'Trente-six ans, en paraît cinquante. Vouvoie tout le monde. Politesse exacte, phrases sans adjectif. Pose toujours sa tasse avant de répondre.',
    chat: [
      oubli('kanbei'),
      { if: { done: 'suna.eau' }, talk: 'suna.kanbei.apres' },
      { if: { done: 'suna.tasses' }, talk: 'suna.kanbei.sait' },
      { talk: 'suna.kanbei.avant' },
    ],
  },
  shigeto: {
    name: 'Shigeto', role: 'Intendant du Comptoir de l’eau', at: L.comptoir, body: { kind: 5, seed: 204 },
    voice: 'Affable, élégant, sincère. Parle de son père dans une phrase sur trois. Cite des prix comme on cite des fleurs.',
    chat: deux('shigeto'),
  },
  gonza: {
    name: 'Gonza', role: 'Capitaine de la garde du Comptoir', at: L.comptoirSalle, body: { kind: 2, seed: 88 },
    voice: 'Énorme, tatillon, à cheval sur ses horaires. Annonce ses coups avant de les donner, par correction.',
    chat: deux('gonza'),
  },
  ririka: {
    name: 'Ririka', role: 'Verseuse d’eau à la porte', at: L.accueil, body: { kind: 1, seed: 415 },
    voice: 'Quatorze ans, premier emploi, sérieux total. Récite un règlement qu’elle complète en cachette.',
    chat: deux('ririka'),
  },
  masae: {
    name: 'Masae', role: 'Marchande de soupe', at: L.soupe, body: { kind: 1, seed: 733 },
    voice: 'Cinquante ans, brusque, nourrit les gens pour ne pas leur dire qu’elle les aime. Ordres brefs. Déteste le piment.',
    chat: deux('masae'),
  },
  zenkichi: {
    name: 'Zenkichi', role: 'Chamelier', at: L.camp, body: { kind: 8, seed: 150 },
    voice: 'Parle de sa chamelle Directrice comme d’une supérieure hiérarchique. Soupire avant chaque phrase importante.',
    chat: deux('zenkichi'),
  },
  heikichi: {
    name: 'Heikichi', role: 'Homme à tout faire', at: L.soinsBanc, body: { kind: 6, seed: 61 },
    voice: 'Quarante ans, s’excuse de tout, même des bonnes nouvelles. Boite du mauvais pied quand il est distrait.',
    chat: deux('heikichi'),
  },
  sawa: {
    name: 'Sawa', role: 'Médecin de la Maison des soins', at: L.soins, body: { kind: 9, seed: 322 },
    voice: 'Sèche, joueuse, parie sur ses diagnostics avec l’infirmier et perd souvent. Ne console pas, elle recoud.',
    chat: deux('sawa'),
  },
  shirabe: {
    name: 'Shirabe', role: 'Gardien de l’orgue des vents', at: L.hamac, body: { kind: 3, seed: 508 },
    voice: 'Vieux, oreille absolue, sommeil nul. Donne la note de tout : une porte, un ronflement, un mensonge.',
    chat: deux('shirabe'),
  },
  monpei: {
    name: 'Monpei', role: 'Directeur du Petit théâtre', at: L.theatre, body: { kind: 7, seed: 77 },
    voice: 'Théâtral, vexé d’avance. N’écrit que des comédies. Tout le monde y pleure.',
    chat: deux('monpei'),
  },
  fusa: {
    name: 'Fusa', role: 'Marchande de tapis, côté gauche', at: L.tapisFusa, reste: true, body: { kind: 7, seed: 240 },
    voice: 'Hautaine et précise. N’appelle jamais Kichi par son nom : « en face ».',
    chat: deux('fusa'),
  },
  kichi: {
    name: 'Kichi', role: 'Marchande de tapis, côté droit', at: L.tapisKichi, reste: true, body: { kind: 1, seed: 241 },
    voice: 'Rieuse et de mauvaise foi. N’appelle jamais Fusa par son nom : « l’autre côté de la rue ».',
    chat: deux('kichi'),
  },
  okume: {
    name: 'Okume', role: 'Ancienne institutrice', at: L.perron, body: { kind: 3, seed: 640 },
    voice: 'Quatre-vingts ans, corrige la grammaire de tout le monde, y compris des lettres qu’elle reçoit. Tendre par en dessous.',
    chat: deux('okume'),
  },
  hokusen: {
    name: 'Hokusen', role: 'Maître verrier', at: L.etabli, body: { kind: 3, seed: 19 },
    voice: 'Presque aveugle, voit avec les pouces. Un compliment par an, généralement en hiver.',
    chat: deux('hokusen'),
  },
  'rino-suna': {
    as: 'rino', at: L.soinsCour,
    chat: [
      oubli('rino'),
      { if: apres, talk: 'suna.rino.apres' },
      { if: { done: 'suna.tasses' }, talk: 'suna.rino.tasses' },
      { talk: 'suna.rino.avant' },
    ],
  },
  // L'apprenti effacé. Il dormait au phare du port : il rentre quand les deux cloches se sont tues.
  seki: {
    name: 'Seki', role: 'Apprenti du maître des eaux', at: L.tranchee3, body: { kind: 0, seed: 119 }, if: { all: [{ flag: 'cloche.kiri' }, { done: 'suna.eau' }] },
    voice: 'Précis jusqu’à l’insolence. Donne un chiffre avant de dire bonjour, note tout, corrige les autres et soi-même. Ronfle, et le conteste.',
    chat: [oubli('seki'), { talk: 'suna.seki.retour' }],
  },
  // Ceux qu'on n'entend que dans les souvenirs : pas de place dans les rues.
  mayu: { name: 'Mayu', role: 'Verrière, chef de l’équipe de la Bouche', voice: 'Rit en travaillant. Donne des ordres comme on lance une balle. Gauchère.', body: { look: 'mayu', kind: 1, seed: 912 }, if: { flag: 'jamais' } },
  // La même, avant que la ville ait retrouvé son nom : on l'entend rire, on ne sait pas qui c'est.
  'mayu-voix': { name: 'Quelqu’un qui rit', role: 'Une voix, au bout du dortoir', voice: 'Rit en travaillant. Donne des ordres comme on lance une balle.', body: { look: 'mayu', kind: 1, seed: 912 }, if: { flag: 'jamais' } },
  genta: { name: 'Genta', role: 'Puisatier', voice: 'Blagueur, ronfle, prête tout et ne réclame rien.', body: { kind: 2, seed: 913 }, if: { flag: 'jamais' } },
}

export const items = {
  'perle-suna': { name: 'Perle de verre bleu', kind: 'key', text: 'Tobio jure que c’est un diamant. Elle sort du robinet depuis la nuit de la cloche.' },
  'contrat-suna': { name: 'Contrat du vingtième puits', kind: 'key', text: 'Vingt-trois lignes, et le papier est creusé à chacune. Passe le pouce dessus avant de le lire.' },
  'bon-suna': { name: 'Bon de livraison', kind: 'key', text: 'Il était collé au dos du contrat. « Une cloche. Reçu en échange. » La suite est raturée. En bas, cinq gribouillis, et pas deux de la même main.' },
  'eclat-suna': { name: 'Éclat rayé', kind: 'key', text: 'Un morceau de verre couvert de griffures. Kanbei le portait contre lui depuis dix ans.' },
  'battant-suna': { name: 'Battant de la cloche de verre', kind: 'key', text: 'Lourd comme un seau plein. Sans lui, la cloche n’est plus qu’un grand bol à l’envers.' },
  'grain-bleu': { name: 'Grain bleu', kind: 'gift', text: 'Neri l’a soufflé d’une seule respiration. La première goutte du vingtième puits tourne à l’intérieur.' },
  'gants-neri': { name: 'Gants de verrière', kind: 'gear', slot: 'mains', stats: { garde: 4, vie: 10 }, text: 'Cuir double, brûlé trois fois. Le gauche est plus usé que le droit.' },
  'soupe-masae': { name: 'Soupe de Masae', kind: 'food', stats: { soin: 30 }, text: 'Sans piment. Elle insiste.', price: 8 },
  'theatre-billet': { name: 'Billet du Petit théâtre', kind: 'gift', text: '« Comédie en trois actes. Mouchoirs non fournis. »' },
}

export const foes = {
  'suna.gonza': { name: 'Capitaine Gonza', person: 'gonza', school: 'porter', level: 7, elite: true, fate: 'demande une attestation de défaite, avec la date et l’heure', intro: 'suna.gonza.intro', win: 'suna.gonza.battu' },
  'suna.huissier': { name: 'Tadao l’huissier', person: 'suna.huissier', school: 'scribe', level: 6, fate: 'range ses papiers dans le désordre, ce qui ne lui était jamais arrivé' },
  'suna.rodeur': { name: 'Rôdeur des perrons', person: 'suna.rodeur', school: 'coupeurs-d-eau', level: 6, fate: 'rend trois paillassons et part en courant' },
  'suna.guetteur': { name: 'Le guetteur', person: 'suna.guetteur', school: 'coupeurs-d-eau', level: 6, fate: 'n’a rien vu, et le répète en courant' },
  'suna.dragon': { name: 'Le Dragon, rôle muet', person: 'suna.dragon', school: 'dance', level: 6, fate: 'retire sa tête de dragon et réclame un verre d’eau' },
  'suna.ferrailleur': { name: 'Moroku le ferrailleur', person: 'suna.ferrailleur', school: 'tuyauterie', level: 8, elite: true, fate: 'repose le volant et jure qu’il venait le graisser', intro: 'suna.ferrailleur.intro' },
  'suna.kanbei': { name: 'Kanbei, maître des eaux', person: 'kanbei', school: 'fisher', level: 9, boss: true, intro: 'suna.kanbei.intro', half: 'suna.kanbei.moitie', win: 'suna.kanbei.tombe', lose: 'suna.kanbei.gagne' },
}
