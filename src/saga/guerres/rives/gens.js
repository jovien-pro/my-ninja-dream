import { nomme } from '../nommes.js'

// The people of the river who have a name: one body each, the same all night long.
// Heita and Gorobei are those of the town (cast/gens.js), in the weight of a soldier.
const tones = (main, band, under, sash, legs) => ({ main, band, under, sash, legs })
const wear = (top, sleeve, legs, feet, ...extras) => ({ top, sleeve, legs, feet, extras })
const corps = (id, secours, spec) => nomme({ id: 'rives.' + id, ...spec }, secours)

// ---- ours
const heita = corps('heita', 1, {
  sex: 'h', age: 21, bulk: 'normal', tall: 0.97, tones: 'indigo', skin: 1, eyes: 'bleu', stubble: false,
  hair: { cut: 'epis', fringe: 'epis', color: 0xb98545 }, wear: wear('veste', 'serrée', 'droit', 'bottes', 'cuirasse', 'poignets', 'bourse'), mood: { smile: 0.2, browIn: 0.15 }, face: { jaw: 1.06 },
})
const gorobei = corps('gorobei', 2, {
  sex: 'h', age: 49, bulk: 'rond', tones: 'indigo', skin: 2, eyes: 'brun', hat: 'bandeau',
  hair: { cut: 'court', fringe: 'balayee', color: 0x262633, beard: 'moustache' }, wear: wear('veste', 'courte', 'bouffant', 'tabi', 'bavette', 'poignets'), mood: { smile: 0.25 }, face: {},
})
// An apprentice who talks: a cowlick, freckles, a coat bought to grow into.
const yaichi = corps('yaichi', 1, {
  sex: 'h', age: 19, bulk: 'normal', tall: 0.95, tones: tones(0x7f9a6a, 0x3a4438, 0xf3ead6, 0xc07a3c, 0x6a5e50), skin: 1, eyes: 'vert', freckles: true, stubble: false,
  hair: { cut: 'court', fringe: 'epis', color: 0xa24f2c }, wear: wear('veste', 'courte', 'ample', 'sandales', 'poignets'), mood: { browIn: 0.35 }, face: { jaw: 1.04, eye: { up: 13.4 } },
})
// She sells oil, and keeps her sleeves out of it.
const mineko = corps('mineko', 4, {
  sex: 'f', age: 44, bulk: 'normal', tones: tones(0xb98a3e, 0x5a3a2a, 0xf4e8cf, 0x7a4a5a, 0x6b5a4c), skin: 2, eyes: 'ambre',
  hair: { cut: 'bas', fringe: 'droite', color: 0x4a2f28 }, wear: wear('veste', 'courte', 'ample', 'sandales', 'tablier', 'poignets'), mood: { sad: 0.2 }, face: { cheek: 3.6 },
})
// He held a lantern up as high as he was told, until the end.
const michio = corps('michio', 0, {
  sex: 'h', age: 29, bulk: 'sportif', tones: tones(0x6b7f94, 0x2f3846, 0xeee6d6, 0x9c5a44, 0x565c66), skin: 3, eyes: 'gris', stubble: true,
  hair: { cut: 'queue', fringe: 'epis', color: 0x2b3550 }, wear: wear('gilet', 'courte', 'droit', 'tabi', 'poignets', 'bourse'), mood: { sad: 0.35 }, face: { length: 0.98 },
})
// The oldest on the river, and the only one who was not afraid.
const otose = corps('otose', 3, {
  sex: 'f', age: 71, bulk: 'mince', tall: 0.95, tones: tones(0x7a6a8c, 0x3c3246, 0xefe8da, 0xb0803c, 0x5c5262), skin: 1, eyes: 'gris',
  hair: { cut: 'chignon', fringe: 'balayee', color: 0xe6e2da }, wear: wear('veste', 'courte', 'ample', 'tabi', 'bavette', 'bourse'), mood: { frown: 0.25 }, face: {},
})

// ---- the north
// She knocks on shutters before dawn, with a bamboo, and speaks in hours.
const hatsuno = corps('hatsuno', 5, {
  sex: 'f', age: 57, bulk: 'sportif', tall: 1.03, tones: tones(0x5f7f86, 0x2c3f48, 0xf0ead8, 0xa8563c, 0x4e5a60), skin: 2, eyes: 'sarcelle',
  hair: { cut: 'natte', fringe: 'rideau', color: 0xa6a4a6 }, wear: wear('veste', 'serrée', 'ample', 'bottes', 'poignets', 'bourse'), mood: { frown: 0.3 }, face: { jaw: 1.03 },
})
// Everything he wears is straight. He has only ever commanded apprentices.
const tokumatsu = corps('tokumatsu', 6, {
  sex: 'h', age: 38, bulk: 'sportif', tones: tones(0x4f5f7c, 0x2a3040, 0xf2ecdc, 0xb09048, 0x464c5a), skin: 0, eyes: 'brun', stubble: false, hat: 'bandeau',
  hair: { cut: 'haut', fringe: 'aucune', color: 0x262633, beard: 'bouc' }, wear: wear('veste', 'serrée', 'bouffant', 'tabi', 'armure', 'poignets'), mood: { frown: 0.4 }, face: { length: 1, brow: { thick: 4.4 } },
})
// He would like to eat something hot. He says so.
const archer = corps('archer', 2, {
  sex: 'h', age: 25, bulk: 'normal', tones: tones(0x9a7048, 0x4a3a2c, 0xf0e6cc, 0xc9a23a, 0x6e5e4c), skin: 2, eyes: 'ambre', stubble: false,
  hair: { cut: 'boucles', fringe: 'balayee', color: 0x74492f }, wear: wear('gilet', 'courte', 'bouffant', 'tabi', 'poignets', 'bourse'), mood: { browIn: 0.3 }, face: { cheek: 3.4, eye: { up: 12.6 } },
})
const yaeko = corps('yaeko', 5, {
  sex: 'f', age: 51, bulk: 'mince', tones: tones(0x6f7fa2, 0x343a52, 0xf5eedf, 0xc06a5a, 0x5a6072), skin: 0, eyes: 'violet', glasses: true,
  hair: { cut: 'carre', fringe: 'droite', color: 0x573050 }, wear: wear('veste', 'serrée', 'ample', 'tabi', 'poignets'), mood: { frown: 0.2 }, face: { mouth: { w: 12.8 } },
})
const grand = corps('grand', 2, {
  sex: 'h', age: 35, bulk: 'costaud', tall: 1.09, tones: tones(0x6a7480, 0x2e3640, 0xe9e1cf, 0x8c5a3a, 0x545a62), skin: 1, eyes: 'bleu',
  hair: { cut: 'long', fringe: 'rideau', color: 0x8d8375, beard: 'barbe' }, wear: wear('gilet', 'aucune', 'bouffant', 'bottes', 'cuir', 'poignets'), mood: { frown: 0.35 }, face: {},
})

// ---- the south
// He lights the lamps of his town. Tonight he puts them out.
const masuo = corps('masuo', 7, {
  sex: 'h', age: 60, bulk: 'normal', tones: tones(0x9a5a48, 0x4a2a26, 0xf3e6cf, 0xd09a48, 0x64504a), skin: 3, eyes: 'brun',
  hair: { cut: 'court', fringe: 'balayee', color: 0xa6a4a6, beard: 'longue', recede: 0.5 }, wear: wear('veste', 'courte', 'ample', 'sandales', 'bourse', 'poignets'), mood: { sad: 0.3 }, face: {},
})
const tsuneo = corps('tsuneo', 7, {
  sex: 'h', age: 55, bulk: 'rond', tall: 0.98, tones: tones(0xa87a4e, 0x4e3626, 0xf6ecd8, 0x6d7a4a, 0x6e5c4c), skin: 2, eyes: 'gris', glasses: true,
  hair: { cut: 'couronne', fringe: 'aucune', color: 0x8d8375, beard: 'moustache' }, wear: wear('gilet', 'courte', 'ample', 'tabi', 'bourse', 'poignets'), mood: { smile: 0.2, browIn: 0.2 }, face: {},
})
const gars = corps('gars', 0, {
  sex: 'h', age: 31, bulk: 'costaud', tones: tones(0xb0623e, 0x51281e, 0xf1e4c8, 0x4f6f74, 0x6a544a), skin: 4, eyes: 'ambre', stubble: true,
  hair: { cut: 'ras', fringe: 'aucune', color: 0x4a2f28 }, wear: wear('gilet', 'aucune', 'court', 'sandales', 'poignets', 'bourse'), mood: { browIn: 0.25 }, face: {},
})
export const CORPS = { heita, gorobei, yaichi, mineko, michio, otose, hatsuno, tokumatsu, archer, yaeko, grand, masuo, tsuneo, gars }
