import { make } from './fabrique.js'

// People met only to fight: no page in the book, a face all the same. The key is
// the one of the duel in the story packs, or the name for the free adventure.
const f = (age, trade, more) => ({ sex: 'f', age, trade, ...more }), h = (age, trade, more) => ({ sex: 'h', age, trade, ...more })
const hair = (cut, color, fringe, more) => ({ cut, color, ...(fringe && { fringe }), ...more })
const people = {
  // Companions in the relay and foundry fights. Use the story id rather
  // than the slot in the wave, which changes with the number of opponents.
  'shinobi.sac': h(26, 'porteur', {
    bulk: 'costaud', tones: 'ocre', skin: 3, eyes: 'vert', hair: hair('boucles', 'brun', null, { beard: 'bouc' }),
    face: { jaw: 1.22, eye: { up: 10, tilt: -0.5 }, brow: { thick: 7.3, arch: 3 } }, motif: 'check', extras: ['poignets'],
  }),
  'shinobi.gomme': h(46, 'lettré', {
    bulk: 'mince', tones: 'lin', skin: 0, eyes: 'gris', hair: hair('haut', 'cendre', null, { beard: 'moustache', recede: 0.4 }),
    glasses: true, face: { length: 1.016, nose: { out: 14.5, bridge: 1.36 }, mouth: { curl: 0.3 } }, motif: 'stripe',
  }),
  'shinobi.encrier': h(21, 'ninja', {
    bulk: 'mince', tones: 'indigo', skin: 2, eyes: 'bleu', hair: hair('queue', 'encre', 'balayee'), stubble: false,
    extras: ['pinceaux'], face: { eye: { w: 37, tilt: 6.7 }, brow: { tilt: 4.7 } }, look: { mark: [-36, 61] },
  }),
  'shinobi.rouleau': h(40, 'garde', {
    bulk: 'rond', tones: 'mousse', skin: 4, eyes: 'ambre', hair: hair('ras', 'noir', null, { beard: 'barbe' }), scar: [46, 63, 1.25, 28],
    face: { width: 1.065, eye: { up: 8.3, low: 5.2 }, nose: { wide: 1.28 } }, extras: ['écharpe'],
  }),
  'shinobi.rabatteur': h(33, 'candidat', {
    bulk: 'sportif', tones: 'grenat', skin: 1, eyes: 'violet', hair: hair('epis', 'prune', 'rideau'), stubble: true,
    motif: 'arc', face: { jaw: 1.02, brow: { arch: 7.3 }, mouth: { w: 19, curl: 4.8 } },
  }),
  'shinobi.soufflet': h(29, 'forgeron', {
    bulk: 'sportif', tones: 'ardoise', skin: 5, eyes: 'ambre', hair: hair('court', 'miel', 'epis', { beard: 'bouc' }),
    face: { eye: { tilt: 6 }, brow: { thick: 7.8, tilt: 5 }, nose: { wide: 1.24 } }, scar: [-34, 56, 0.94, 23],
  }),
  'shinobi.pinces': h(51, 'charpentier', {
    bulk: 'costaud', tones: 'châtaigne', skin: 2, eyes: 'gris', hair: hair('couronne', 'gris', null, { beard: 'barbe' }),
    extras: ['poignets'], face: { jaw: 1.22, chin: 1.13, brow: { arch: 2.8 }, mouth: { curl: -0.4 } }, motif: null,
  }),
  // Pale, neat, and gloves of wax up to the elbow.
  'feuille.gantier': h(47, 'lettré', { bulk: 'mince', tones: 'nuit', skin: 0, eyes: 'gris', hair: hair('haut', 'cendre', null, { recede: 0.4 }), look: { age: 0.5 }, extras: ['manteau', 'poignets'], motif: null, tall: 1.05 }),
  'iwa.carrier': h(39, 'forgeron', { bulk: 'costaud', tones: 'châtaigne', skin: 3, eyes: 'brun', hair: hair('ras', 'cendre', null, { beard: 'barbe' }), motif: null, tall: 1.05 }),
  // Two brothers: the same red hair and the same trade, and nothing else alike.
  'iwa.recuperateurs': h(31, 'porteur', { bulk: 'mince', tones: { main: 0x5f7f6a, band: 0x2c3a34, under: 0xefe2c6, sash: 0xd08a3a, legs: 0x4a3a30 }, skin: 2, eyes: 'vert', hair: hair('boucles', 'roux', null, { beard: null }), freckles: true, wear: { extras: ['écharpe', 'poignets', 'bourse'] }, motif: null, tall: 0.95 }),
  'iwa.kanamono': h(36, 'porteur', { bulk: 'rond', tones: 'ocre', skin: 2, eyes: 'vert', hair: hair('ras', 'roux', null, { beard: 'barbe' }), extras: ['poignets'], motif: null, tall: 1.06 }),
  'kumo.portier': h(50, 'garde', { bulk: 'costaud', tones: 'ardoise', skin: 4, eyes: 'ambre', hair: hair('chauve', 'noir', null, { beard: 'barbe' }), motif: null, tall: 1.1 }),
  // Neither the limp nor the moustache is his.
  'kumo.boiteux': h(33, 'voyageur', { bulk: 'normal', tones: 'mousse', skin: 1, eyes: 'violet', hair: hair('long', 'noir', 'rideau', { beard: 'moustache' }), motif: null }),
  'suna.huissier': h(45, 'lettré', { bulk: 'normal', tones: 'iris', skin: 3, eyes: 'brun', hair: hair('haut', 'noir', null), glasses: true, motif: null }),
  'suna.rodeur': h(24, 'voyageur', { bulk: 'mince', tones: 'nuit', skin: 4, eyes: 'ambre', hair: hair('epis', 'noir', 'epis'), motif: null }),
  // The prowler's friend: he whistles from the corner of the market.
  'suna.guetteur': h(30, 'passant', { bulk: 'sportif', tones: 'lin', skin: 3, eyes: 'vert', hair: hair('queue', 'brun', 'rideau'), stubble: true, extras: ['écharpe', 'gilet', 'poignets', 'bourse'], wear: { sleeve: 'courte', legs: 'bouffant', feet: 'sandales' }, motif: null, tall: 1.03 }),
  'suna.dragon': f(28, 'musicien', { bulk: 'sportif', tones: { main: 0xb2322c, band: 0xe0a83a, under: 0xf8ecd2, sash: 0x2f6f62, legs: 0x5a1c22 }, skin: 4, eyes: 'vert', hair: hair('macarons', 'noir', 'droite'), wear: { top: 'veste', legs: 'bouffant', feet: 'sandales' }, motif: 'arc' }),
  'suna.ferrailleur': h(56, 'forgeron', { bulk: 'rond', tones: 'ardoise', skin: 4, eyes: 'gris', hair: hair('couronne', 'gris', null, { beard: 'barbe' }), motif: null }),

  // Two of the gate crew, in the slate of their foreman: he holds the key and the
  // watch, she keeps her gloves on.
  'coeur.aide-vannes': h(53, 'charpentier', { bulk: 'rond', tones: 'ardoise', skin: 1, eyes: 'bleu', hair: hair('court', 'gris', 'aucune', { beard: 'moustache' }), hat: 'calot', wear: { top: 'veste', sleeve: 'mi', legs: 'bouffant', feet: 'bottes', extras: ['outils'] }, motif: null }),
  'coeur.aide-vannes2': f(34, 'porteur', { bulk: 'sportif', tones: 'ardoise', skin: 3, eyes: 'vert', hair: hair('queue', 'châtain', 'balayee'), hat: 'bandeau', wear: { top: 'veste', sleeve: 'courte', legs: 'bouffant', feet: 'bottes', extras: ['serviette', 'poignets'] }, motif: null, tall: 1.05 }),
  // The black hair and violet eyes of their uncle, his robes cut down for them.
  'feuille.neveu': h(18, 'marchand', { bulk: 'rond', tones: { main: 0x86648f, band: 0x3a2447, under: 0xf6e9e4, sash: 0xe0b456, legs: 0x3a3350 }, skin: 1, eyes: 'violet', hair: hair('court', 'noir', 'droite'), wear: { top: 'veste', sleeve: 'mi', legs: 'ample', feet: 'tabi', extras: ['bourse'] }, motif: 'arc', tall: 0.98 }),
  'feuille.neveu2': h(17, 'porteur', { bulk: 'mince', tones: { main: 0xdcaa4e, band: 0x4a2d56, under: 0xf6e9e4, sash: 0x6f5a8e, legs: 0x302d48 }, skin: 1, eyes: 'violet', hair: hair('queue', 'noir', 'rideau'), freckles: true, wear: { top: 'veste', sleeve: 'longue', legs: 'droit', feet: 'tabi', extras: ['gilet'] }, motif: null, tall: 1.06 }),
  // Copper thieves: night clothes, a scarf to pull up, and somebody to carry the bag.
  'ame.voleur': h(38, 'voyageur', { bulk: 'sportif', tones: { main: 0x39434f, band: 0x1c2129, under: 0xa9b0b2, sash: 0xb5683a, legs: 0x23272f }, skin: 2, eyes: 'gris', hair: hair('ras', 'brun', null, { beard: 'bouc' }), scar: true, wear: { top: 'ajusté', sleeve: 'serrée', legs: 'droit', feet: 'bottes', extras: ['gilet', 'écharpe', 'poignets'] }, motif: null }),
  'ame.voleur2': h(26, 'porteur', { bulk: 'mince', tones: { main: 0x4d5a4c, band: 0x222a24, under: 0xb8b7a4, sash: 0xb5683a, legs: 0x2b2f2b }, skin: 0, eyes: 'ambre', hair: hair('epis', 'roux', 'epis', { beard: null }), hat: 'bandeau', freckles: true, wear: { top: 'veste', sleeve: 'serrée', legs: 'bouffant', feet: 'bottes', extras: ['harnais', 'poignets', 'bourse'] }, motif: null, tall: 0.97 }),
  // Kinta’s family: honey hair, green eyes and the same bolt of checked cloth.
  'ame.cousin': h(27, 'porteur', { bulk: 'costaud', tones: 'mousse', skin: 2, eyes: 'vert', hair: hair('court', 'miel', 'epis', { beard: null }), stubble: true, wear: { top: 'veste', sleeve: 'courte', legs: 'bouffant', feet: 'bottes', extras: ['serviette', 'poignets'] }, motif: 'check', tall: 1.1 }),
  'ame.cousin2': h(16, 'voyageur', { bulk: 'mince', tones: 'pétrole', skin: 2, eyes: 'vert', hair: hair('boucles', 'miel'), freckles: true, wear: { top: 'veste', sleeve: 'mi', legs: 'court', feet: 'sandales', extras: ['écharpe', 'bourse'] }, motif: 'check' }),

  hotaru: f(23, 'ninja', { bulk: 'mince', tones: 'grenat', skin: 1, eyes: 'ambre', hair: hair('queue', 'miel', 'epis'), extras: ['écharpe'], motif: null }),
  genzo: h(54, 'maître', { bulk: 'sportif', tones: 'nuit', skin: 2, eyes: 'gris', hair: hair('chignon', 'gris', 'aucune', { beard: 'barbe', recede: 0.3 }), scar: true, motif: null }),
}
export const enemies = Object.keys(people)
const build = (key) => make({ id: 'duel.' + key, ...people[key] })
export const adversary = (key) => people[key] && build(key).person
// The same one in the street, cut when somebody walks up to them.
export const duelist = (key) => Object.assign(Object.defineProperty((parent, mat, options) => build(key)(parent, mat, options), 'person', { get: () => build(key).person }), { ready: (range) => build(key).ready(range) })

// The others wear the clothes of the way they fight.
const TRADES = {
  master: 'maître', sentry: 'garde', keeper: 'moine', patrol: 'garde', scout: 'ninja', messenger: 'voyageur', scribe: 'lettré', porter: 'porteur', dance: 'élégante', music: 'musicien', tea: 'hôte', flowers: 'fleuriste',
  herbs: 'herboriste', forge: 'forgeron', weaver: 'tisserand', mechanic: 'charpentier', potter: 'marchand', sweets: 'cuisinier', artisan: 'charpentier', fisher: 'pêcheur', elder: 'ancien', grocer: 'marchand', traveller: 'voyageur',
}
export function stranger(key, id) {
  const trade = TRADES[key.replace('local-', '')] ?? 'ninja', n = Math.abs(id | 0) % 12, sex = ['dance', 'flowers', 'tea', 'weaver'].includes(key.slice(6)) || n % 3 === 1 ? 'f' : 'h'
  return make({ id: ['duel', trade, n].join('-'), seed: n * 197 + 41, sex, trade, age: trade === 'ancien' ? 68 + n : 21 + ((n * 7) % 31) }).person
}
