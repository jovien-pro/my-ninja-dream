import { tailor } from '../../cast/fabrique.js'
import { nomme } from '../nommes.js'

// The people of the last battle who have a name, and the one who has none.
// Six to remember: the whole war asks nothing else of the player. Each of them can
// be told from thirty metres by one thing only, the first of their line below.
// Nobody comes from anywhere else, and none of these names is worn in the saga.
const tones = (main, band, under, sash, legs) => ({ main, band, under, sash, legs })
const wear = (top, sleeve, legs, feet, ...extras) => ({ top, sleeve, legs, feet, extras })
const corps = (id, secours, spec) => nomme({ id: 'noms.' + id, ...spec }, secours)

// ---- brique: those who have waited enough
// White hair on a square head. A clog maker, first in line, who has slept on the step.
const tetsuzo = corps('tetsuzo', 7, {
  sex: 'h', age: 61, bulk: 'normal', tall: 0.98, tones: tones(0xa2603c, 0x4a2a20, 0xf2e6cd, 0x5d6b52, 0x6a5748), skin: 2, eyes: 'gris', stubble: false,
  hair: { cut: 'ras', fringe: 'aucune', color: 0xe9e4d8, beard: 'moustache', recede: 0.3 }, wear: wear('veste', 'courte', 'bouffant', 'sandales', 'tablier', 'poignets'), mood: { frown: 0.35, sad: 0.15 }, face: { jaw: 1.06, brow: { thick: 4.6 } },
})
// A bun as tall as a loaf, with nothing out of place. She would do yours, too.
const ranko = corps('ranko', 5, {
  sex: 'f', age: 36, bulk: 'sportif', tones: tones(0xb8524e, 0x4e2430, 0xf8ecd8, 0xe0a63e, 0x6b4a4c), skin: 1, eyes: 'violet',
  hair: { cut: 'haut', fringe: 'droite', color: 0x2b2130, pin: 0xe2b04a }, wear: wear('veste', 'serrée', 'ample', 'tabi', 'tablier', 'poignets'), mood: { smile: 0.3 }, face: { cheek: 3.5 },
})
// Red curls and round cheeks: a line fisherman who has never caught anything big.
const kumeji = corps('kumeji', 1, {
  sex: 'h', age: 44, bulk: 'rond', tall: 0.96, tones: tones(0xc07a42, 0x4b3324, 0xf4e8cf, 0x3f6f78, 0x6f5a48), skin: 3, eyes: 'vert', freckles: true, stubble: true,
  hair: { cut: 'boucles', fringe: 'balayee', color: 0xb4562c }, wear: wear('gilet', 'aucune', 'court', 'sandales', 'bourse', 'poignets'), mood: { browIn: 0.35 }, face: { cheek: 3.8 },
})
// A plait down to the belt, seen first, since he walks backwards. A rope maker.
const wahei = corps('wahei', 6, {
  sex: 'h', age: 39, bulk: 'sportif', tall: 1.03, tones: tones(0x9b6a4a, 0x3f2f2a, 0xf0e4ca, 0xd8b25a, 0x5e5044), skin: 3, eyes: 'ambre', stubble: false,
  hair: { cut: 'natte', fringe: 'rideau', color: 0x5b3a26, beard: 'bouc' }, wear: wear('gilet', 'courte', 'bouffant', 'tabi', 'cuir', 'poignets'), mood: { smile: 0.15 }, face: { length: 1.02 },
})
// The youngest: a blond tuft, a leather bib, and very clean hands. He washes windows.
const suekichi = corps('suekichi', 6, {
  sex: 'h', age: 20, bulk: 'normal', tall: 0.95, tones: tones(0xd08a5a, 0x54362c, 0xf9f0de, 0x6fa0a6, 0x74604e), skin: 0, eyes: 'bleu', stubble: false,
  hair: { cut: 'epis', fringe: 'epis', color: 0xd9ab58 }, wear: wear('veste', 'courte', 'droit', 'bottes', 'bavette', 'poignets'), mood: { browIn: 0.4, smile: 0.1 }, face: { eye: { up: 13.6 } },
})
// ---- indigo: those who said two days
// Arms folded round nobody. She has no tool. A nurse, of the sort that rocks.
const tokue = corps('tokue', 3, {
  sex: 'f', age: 55, bulk: 'normal', tall: 0.97, tones: tones(0x7c86b0, 0x323a5e, 0xf7efe0, 0xc98f86, 0x5c6280), skin: 2, eyes: 'brun',
  hair: { cut: 'bas', fringe: 'rideau', color: 0xb9b2ae }, wear: wear('veste', 'courte', 'ample', 'tabi', 'tablier', 'bavette'), mood: { smile: 0.25, sad: 0.25 }, face: { cheek: 3.7 },
})
export const CORPS = { tetsuzo, ranko, kumeji, wahei, suekichi, tokue }

// Who they are, once they have said it. `geste` is what their hands do when their
// head has forgotten (see `mains.js`).
export const SIX = {
  tetsuzo: { nom: 'Tetsuzô', metier: 'sabotier', camp: 1, kit: 'maillet', geste: 'sabotier' },
  ranko: { nom: 'Ranko', metier: 'coiffeuse', camp: 1, kit: 'libre', geste: 'coiffeuse' },
  kumeji: { nom: 'Kumeji', metier: 'pêcheur à la ligne', camp: 1, kit: 'lance', geste: 'pecheur' },
  wahei: { nom: 'Wahei', metier: 'cordier', camp: 1, kit: 'baton', geste: 'cordier' },
  suekichi: { nom: 'Suekichi', metier: 'laveur de vitres', camp: 1, kit: 'seau', geste: 'vitres' },
  tokue: { nom: 'Tokue', metier: 'nourrice', camp: 0, kit: 'libre', geste: 'nourrice' },
}
// Put one of them on the field. Their clothes are their own: no dye.
export function quelqu_un(t, id, x, z, yaw, more = {}) {
  const { nom, metier, camp, kit } = SIX[id]
  const f = t.b.recrute({ camp, x, z, yaw, kit, body: CORPS[id], nom, size: 1, extra: ['foulard'], ...more })
  f.qui = id
  f.metier = metier
  return f
}

// ---- The neighbours ------------------------------------------------------------------
// Ordinary soldiers who say their name once, on the forecourt. Their names are sewn on
// the pole of the banner (sixth moment): whoever listened knows them already.
// `corps`: the recruits who can be them. Number 6 is masked and is nobody.
export const VOISINS = [
  { nom: 'Kisaku', metier: 'ramoneur', corps: [0, 1, 2], dit: 'Kisaku, ramoneur. Je ne vous serre pas la main.' },
  { nom: 'Otane', metier: 'lavandière', corps: [3, 4, 5], dit: 'Otane ! Lavandière ! C’est de l’encre, sur vos bras ?' },
  { nom: 'Ginzo', metier: 'étameur', corps: [1, 2, 7], dit: 'Ginzo, étameur. Attention, c’est lourd.' },
  { nom: 'Haruyo', metier: 'sage-femme', corps: [3, 5], dit: 'Haruyo, sage-femme. Respirez.' },
  { nom: 'Komako', metier: 'marchande de graines', corps: [3, 4], dit: 'Komako ! Je vends des graines !' },
  { nom: 'Heiji', metier: 'allumeur de lampes', corps: [0, 1, 7], dit: 'Heiji. J’allume les lampes. Le soir.' },
  { nom: 'Torazo', metier: 'déménageur', corps: [0, 2], dit: 'Torazo, déménageur. Je peux vous pousser ?' },
  { nom: 'Kaneyo', metier: 'brodeuse', corps: [3, 4, 5], dit: 'Kaneyo. Brodeuse. Tenez-vous droit.' },
  { nom: 'Masakichi', metier: 'maçon', corps: [0, 1, 2], dit: 'Masakichi, maçon ! Et de travers !' },
  { nom: 'Tomi', metier: 'marchande de radis', corps: [3, 4, 5], dit: 'Tomi, radis ! Radis, c’est le métier !' },
  { nom: 'Teiji', metier: 'facteur', corps: [0, 1, 7], dit: 'Teiji, facteur. Je cherche une adresse.' },
  { nom: 'Kuni', metier: 'potière', corps: [3, 4, 5], dit: 'Kuni, potière. J’ai cassé la moitié en venant.' },
]

// ---- The tall one ----------------------------------------------------------------
// 1.96 m, a brick scarf that is too short, a broom that is too short. He is only
// looking for the end of his sentence. His name is never written anywhere, not even
// here: whoever reads this file will not know it either.
let cousu = null
export const MAIGRE = {
  name: 'Le grand maigre', look: 'guerre.noms.maigre', kind: 4, seed: 7,
  get person() {
    return (cousu ??= tailor({
      id: 'guerre.noms.maigre', sex: 'h', age: 43, trade: 'paysan', bulk: 'mince', tall: 1.13, motif: null, hat: null, glasses: false, freckles: false, stubble: false,
      tones: tones(0x8f8674, 0x9c4a2e, 0xefe6d2, 0xa5482c, 0x5f584c), skin: 1, eyes: 'gris',
      hair: { cut: 'court', fringe: 'balayee', color: 0x3a3634 }, extras: ['écharpe', 'poignets'], wear: { sleeve: 'courte' },
    }))
  },
}
