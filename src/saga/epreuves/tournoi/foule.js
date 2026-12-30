import { figurant } from '../ruse/figurants.js'
import { crowd } from './textes.js'

// The people of the fair who are in no other book: the one who runs it, and
// eight who came for something else. Told apart from the far end of the plaza by
// a shape and a colour, before anybody reads a name.
export const toupie = figurant('tournoi.toupie', 'Toupie', {
  sex: 'h', age: 61, bulk: 'rond', trade: 'musicien', tones: { main: 0xb8403a, band: 0x2f2747, under: 0xf9eed8, sash: 0xe0b04a, legs: 0x35192a },
  hair: { cut: 'couronne', color: 'blanc', beard: 'moustache' }, extras: ['bourse'], motif: 'stripe', tall: 0.93, freckles: false,
})

const looks = {
  vieux: { sex: 'h', age: 83, bulk: 'frêle', trade: 'ancien', tones: 'ardoise', hair: { cut: 'chauve', beard: 'longue', color: 'blanc' }, tall: 0.95 },
  mange: { sex: 'f', age: 44, bulk: 'rond', trade: 'hôte', tones: 'ocre', hair: { cut: 'chignon', color: 'roux' } },
  sait: { sex: 'f', age: 67, bulk: 'mince', trade: 'lettré', tones: 'iris', hair: { cut: 'bas', color: 'gris' }, glasses: true, tall: 1.05 },
  voisine: { sex: 'f', age: 38, bulk: 'normal', trade: 'fleuriste', tones: 'rose', hair: { cut: 'carre', color: 'encre' } },
  presse: { sex: 'h', age: 33, bulk: 'mince', trade: 'voyageur', tones: 'mousse', hair: { cut: 'epis', color: 'noir' }, tall: 1.06 },
  tabourets: { sex: 'h', age: 52, bulk: 'costaud', trade: 'charpentier', tones: 'lin', hair: { cut: 'ras', color: 'brun', beard: 'barbe' } },
  note: { sex: 'h', age: 47, bulk: 'normal', trade: 'lettré', tones: 'nuit', hair: { cut: 'chignon', color: 'cendre', beard: 'bouc' }, glasses: true },
  fond: { sex: 'f', age: 58, bulk: 'frêle', trade: 'herboriste', tones: 'lagune', hair: { cut: 'natte', color: 'gris' }, tall: 0.92 },
}
// In the order of textes.js: { id, who }
export const people = Object.keys(crowd).map((id) => ({ id, who: figurant('tournoi.' + id, crowd[id].name, looks[id]) }))
