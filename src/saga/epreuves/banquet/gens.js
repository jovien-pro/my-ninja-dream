// The people of the evening who are in no other book. A shape, a colour and a head
// of hair each, so that everybody is known from the far end of the room before
// saying a word. Two people who are not on speaking terms share the same sheet, but
// for one thing that shows from five metres.
import { figurant } from '../ruse/figurants.js'
import { hash } from '../ruse/hasard.js'
import { deal, read } from './regles.js'
import { adults, dancers, kids, named } from './voix/clients.js'
import { critique, voisin } from './textes.js'

// He has eaten everywhere and been asked to sit nowhere.
export const bidu = figurant('banquet.bidu', voisin, {
  sex: 'h', age: 46, bulk: 'rond', trade: 'passant', tones: { main: 0x8a7a5c, band: 0x5a4a3a, under: 0xf3ead2, sash: 0x6b7a4a, legs: 0x4a4038 },
  hair: { cut: 'court', color: 'roux', beard: 'moustache' }, hat: null, extras: ['serviette', 'sacoche'], motif: null, tall: 0.94, freckles: true,
}, { kind: 1, seed: 8 })
// Straight as a bill.
export const dame = figurant('banquet.ubara', critique, {
  sex: 'f', age: 58, bulk: 'mince', trade: 'lettré', tones: { main: 0x2c2838, band: 0x8a2f3e, under: 0xf6f0e4, sash: 0x8a2f3e, legs: 0x1e1b28 },
  hair: { cut: 'chignon', color: 'cendre', fringe: 'aucune' }, hat: null, glasses: true, extras: ['sacoche'], motif: null, tall: 1.08, freckles: false,
}, { kind: 5, seed: 22 })

// sheet, what the other one has instead, and the body of the old preview
const looks = {
  tassu: [{ sex: 'h', age: 41, bulk: 'costaud', trade: 'porteur', tones: 'châtaigne', hair: { cut: 'ras', color: 'brun', beard: 'barbe' }, hat: null, tall: 1.05 }, { hat: 'bandeau' }, 6, 9],
  fubo: [{ sex: 'f', age: 56, bulk: 'rond', trade: 'hôte', tones: 'grenat', hair: { cut: 'bas', color: 'châtain' }, tall: 0.95 }, { glasses: true }, 9, 3],
  zunta: [{ sex: 'h', age: 79, bulk: 'frêle', trade: 'ancien', tones: 'lin', hair: { cut: 'couronne', color: 'blanc', beard: 'longue' }, hat: null, tall: 0.9 }, { hat: 'calot' }, 3, 5],
  moka: [{ sex: 'f', age: 33, bulk: 'mince', trade: 'musicien', tones: 'iris', hair: { cut: 'queue', color: 'roux', fringe: 'droite' }, hat: null, tall: 1.05 }, { extras: ['écharpe'] }, 7, 7],
  kippei: [{ sex: 'h', age: 38, bulk: 'mince', trade: 'voyageur', tones: 'mousse', hair: { cut: 'carre', color: 'noir', beard: null }, hat: null, tall: 1.09 }, { hat: 'paille' }, 2, 7],
  shoyu: [{ sex: 'f', age: 67, bulk: 'mince', trade: 'élégante', tones: 'nuit', hair: { cut: 'chignon', color: 'gris' }, extras: ['étole'], hat: null }, { extras: ['étole', 'perles'], glasses: true }, 5, 1],
  nobuzo: [{ sex: 'h', age: 50, bulk: 'normal', trade: 'tisserand', tones: 'lagune', hair: { cut: 'queue', color: 'cendre', beard: 'bouc' }, hat: null, glasses: true }, { glasses: false, extras: ['écharpe'] }, 6, 14],
  mirin: [{ sex: 'f', age: 29, bulk: 'sportif', trade: 'garde', tones: 'ardoise', hair: { cut: 'carre', color: 'encre', fringe: 'epis' }, hat: null }, { hat: 'bandeau' }, 9, 18],
  potan: [{ sex: 'h', age: 19, bulk: 'mince', trade: 'fleuriste', tones: 'rose', hair: { cut: 'boucles', color: 'miel', beard: null }, hat: null, freckles: true, tall: 0.97 }, { extras: ['écharpe'] }, 2, 12],
  bekko: [{ sex: 'f', age: 45, bulk: 'costaud', trade: 'forgeron', tones: { main: 0xa8542c, band: 0x3a2c28, under: 0xefdcc0, sash: 0x3a2c28, legs: 0x3d3532 }, hair: { cut: 'natte', color: 'noir' }, hat: null, tall: 1.04 }, { hat: 'bandeau' }, 5, 16],
  tonpo: [{ sex: 'h', age: 64, bulk: 'rond', trade: 'lettré', tones: 'pétrole', hair: { cut: 'chauve', color: 'blanc', beard: 'barbe' }, hat: null, tall: 0.98 }, { hat: 'calot' }, 3, 10],
  goma: [{ sex: 'f', age: 52, bulk: 'normal', trade: 'herboriste', tones: 'indigo', hair: { cut: 'nattes', color: 'vert' }, hat: null }, { hat: 'fichu' }, 7, 12],

  popo: [{ sex: 'f', age: 7, bulk: 'normal', trade: 'enfant', tones: 'ocre', hair: { cut: 'macarons', color: 'noir' }, hat: null }, { extras: ['écharpe'] }, 7, 3],
  dondon: [{ sex: 'h', age: 9, bulk: 'rond', trade: 'enfant', tones: 'pétrole', hair: { cut: 'ras', color: 'brun' }, hat: null }, { hat: 'paille' }, 6, 4],
  kinoko: [{ sex: 'f', age: 8, bulk: 'mince', trade: 'enfant', tones: 'rose', hair: { cut: 'carre', color: 'châtain', fringe: 'droite' }, hat: null, glasses: true }, { glasses: false }, 9, 6],
  tochi: [{ sex: 'h', age: 6, bulk: 'mince', trade: 'enfant', tones: 'mousse', hair: { cut: 'court', color: 'encre', fringe: 'rideau' }, extras: ['écharpe'], hat: null }, { hat: 'calot' }, 2, 5],
  yumi: [{ sex: 'f', age: 11, bulk: 'sportif', trade: 'enfant', tones: 'indigo', hair: { cut: 'queue', color: 'noir' }, hat: null, tall: 1.04 }, { hat: 'fichu' }, 5, 6],
  pom: [{ sex: 'h', age: 7, bulk: 'normal', trade: 'enfant', tones: 'grenat', hair: { cut: 'epis', color: 'roux' }, hat: null, freckles: true }, { extras: ['châle'] }, 6, 8],

  nana: [{ sex: 'f', age: 5, bulk: 'rond', trade: 'enfant', tones: 'lagune', hair: { cut: 'couettes', color: 'miel' }, hat: null, tall: 0.84 }, null, 9, 9],

  meneuse: [{ sex: 'f', age: 49, bulk: 'costaud', trade: 'musicien', tones: { main: 0xe0b04a, band: 0x9c2a20, under: 0xfff3da, sash: 0x9c2a20, legs: 0x5a2a24 }, hair: { cut: 'haut', color: 'prune' }, hat: null }, null, 2, 27],
  nouveau: [{ sex: 'h', age: 27, bulk: 'mince', trade: 'candidat', tones: 'lin', hair: { cut: 'long', color: 'châtain', beard: null }, hat: 'bandeau' }, null, 9, 23],
  valse: [{ sex: 'f', age: 36, bulk: 'normal', trade: 'hôte', tones: 'mousse', hair: { cut: 'long', color: 'noir' }, hat: null }, null, 6, 34],
  sueur: [{ sex: 'h', age: 55, bulk: 'rond', trade: 'charpentier', tones: 'pétrole', hair: { cut: 'couronne', color: 'gris', beard: 'moustache' }, hat: null }, null, 5, 21],
  petite: [{ sex: 'f', age: 9, bulk: 'mince', trade: 'enfant', tones: 'rose', hair: { cut: 'nattes', color: 'roux' }, hat: null }, null, 7, 32],
}
const dressed = (id, name, change = null) => {
  const [sheet, , kind, seed] = looks[id]
  return figurant('banquet.' + id + (change ? '2' : ''), name, { ...sheet, ...change }, { kind, seed })
}
// id, who, name, f, lines, and the other one when there is one.
const person = (id, lines, young) => {
  const other = looks[id]?.[1]
  return { id, name: lines.name, f: !!lines.f, young, lines, who: looks[id] ? dressed(id, lines.name) : id, ...(other && { twin: { name: lines.twin, who: dressed(id, lines.twin, other) } }) }
}
const cast = (list, young) => Object.entries(list).map(([id, lines]) => person(id, lines, young ?? /^J’ai trois ans/.test(lines.arrive)))
const grown = cast(adults), class_ = cast(kids, true), few = cast(named)
export const troupe = Object.entries(dancers).map(([id, { name, line }]) => ({ who: dressed(id, name), line }))
export const everybody = [...grown, ...class_, ...few]

// Some orders can only come from somebody.
const suits = [
  [/trois ans/, 'nana'], [/^Ici Osen/, 'kiri.osen'], [/jamais venu/, 'zunta'], [/en retard|cours vite/, 'kippei'], [/mules|chamelle/, 'tassu'], [/je surveille|séances/, 'mirin'],
  [/\bjuge\b|principes|vérifier|opinion/, 'tonpo'], [/mon mari|deux bols/, 'fubo'], [/courageux|personne me demande/, 'potan'], [/classée|Avec du lard/, 'shoyu'], [/racontez/, 'moka'], [/je parle beaucoup/, 'pom'], [/mangeur/, 'nobuzo'], [/deux doigts/, 'bekko'],
]
// Everybody of one evening, by the place of their order in the options.
function guestsOf({ guests, cook }) {
  const room = String(cook).split('.').pop() === 'sayo' ? class_ : grown, out = [], taken = new Set()
  const give = (i, p) => {
    out[i] = p
    taken.add(p.id)
  }
  guests.forEach((text, i) => {
    const p = everybody.find((x) => x.id === suits.find(([line]) => line.test(text))?.[1])
    // « Ma sœur et moi » can only be somebody who has a sister.
    if (p && (p.twin || read(text).trick !== 'jumeaux') && !taken.has(p.id) && (room.includes(p) || few.includes(p))) give(i, p)
  })
  const first = hash(JSON.stringify(guests)) % room.length, rest = [...room.slice(first), ...room.slice(0, first)].filter((p) => !taken.has(p.id))
  guests.forEach((_, i) => out[i] ?? give(i, rest.shift() ?? room[i % room.length]))
  return out
}
// The orders, and who gives them. Nobody becomes a pair who is known to be alone.
export function evening(options) {
  const people = guestsOf(options), alone = people.map((p, i) => (p.twin ? -1 : i)).filter((i) => i >= 0)
  return { ...deal(options.guests, alone), people }
}
