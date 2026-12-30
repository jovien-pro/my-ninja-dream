// The people of the wars who are seen from close up, dressed by the workshop of
// the saga. The armies keep their light soldiers (armee/corps.js): here are only
// the ones a film stops on. Everybody is original.
//   look    the key of the model        name    what the dialogue calls them
import { make, tailor } from '../cast/fabrique.js'
import { registerLooks } from '../monde/bodies.js'

const BRIQUE = { main: 0x9c4a2e, band: 0x4a2318, under: 0xf4e8d2, sash: 0x3f5a6b, legs: 0x3a2c2a }
const PLUIE = { main: 0x5a4a78, band: 0xd8d2c0, under: 0xefe6d8, sash: 0x332b47, legs: 0x332b47 }, CIMES = { main: 0xd6d8dc, band: 0x26365e, under: 0xf3efe4, sash: 0x26365e, legs: 0x26365e }, VERRE = { main: 0xb9925c, band: 0x6d5138, under: 0xf0e2c2, sash: 0x2f7f86, legs: 0x6d5138 }
const BEFFROI = { main: 0x85827c, band: 0x9c4a2e, under: 0xe9e1cf, sash: 0x9c4a2e, legs: 0x4d4b49 }
const h = (age, trade, more) => ({ sex: 'h', age, trade, motif: null, ...more }), f = (age, trade, more) => ({ sex: 'f', age, trade, motif: null, ...more })
const hair = (cut, color, fringe, more) => ({ cut, color, ...(fringe && { fringe }), ...more })
const people = {
  // The pass. He still ties his armour like the apron of a fishmonger.
  dojima: ['Dojima', h(58, 'soldat', { bulk: 'rond', tones: 'indigo', skin: 2, eyes: 'brun', hair: hair('court', 'gris', 'balayee', { beard: 'moustache' }), hat: 'bandeau', extras: ['armure', 'tablier', 'poignets'], tall: 0.97 })],
  sadae: ['Sadae', f(61, 'soldat', { bulk: 'mince', tones: BRIQUE, skin: 1, eyes: 'gris', hair: hair('chignon', 'gris', 'droite'), glasses: true, hat: null, extras: ['armure', 'pinceaux', 'poignets'], wear: { legs: 'hakama' }, tall: 1.02 })],
  sumie: ['Sumie', f(17, 'candidat', { bulk: 'mince', tones: BRIQUE, skin: 3, eyes: 'ambre', hair: hair('queue', 'roux', 'epis'), freckles: true, extras: ['écharpe', 'poignets'] })],
  couseuse: ['Une femme', f(52, 'tisserand', { bulk: 'normal', tones: BRIQUE, skin: 2, eyes: 'brun', hair: hair('bas', 'châtain', 'rideau'), extras: ['tablier', 'châle'] })],
  // The great gate. He rings the hours of the city of stone, and counts whatever knocks.
  isokichi: ['Isokichi', h(53, 'porteur', { bulk: 'sportif', tones: BEFFROI, skin: 2, eyes: 'brun', hair: hair('court', 'gris', 'balayee', { beard: 'barbe' }), hat: null, extras: ['écharpe', 'serviette'], wear: { sleeve: 'mi' }, tall: 1.03 })],
  // He built the five bellows of the city of glass, and says he told them so.
  rihachi: ['Rihachi', h(62, 'forgeron', { bulk: 'mince', tones: 'lin', skin: 4, eyes: 'ambre', hair: hair('haut', 'gris', null, { beard: 'barbe', recede: 0.5 }), hat: null, extras: ['tablier', 'serviette', 'poignets'], wear: { sleeve: 'courte' }, tall: 0.96 })],
  // He lives a hundred paces from the gate and went out for a cabbage.
  mamezo: ['Mamezo', h(63, 'paysan', { bulk: 'rond', tones: 'mousse', skin: 2, eyes: 'brun', hair: hair('court', 'blanc', 'balayee', { beard: 'moustache', recede: 0.6 }), hat: null, extras: ['écharpe', 'tablier'], tall: 0.94 })],
  // She was in front. She has been saying sorry to the door for an hour.
  asae: ['Asae', f(66, 'ancien', { bulk: 'mince', tones: PLUIE, skin: 1, eyes: 'gris', hair: hair('chignon', 'blanc', 'rideau'), glasses: true, hat: null, extras: ['châle', 'noeud'], tall: 0.92 })],
  // She climbs for a living, and had not laughed since the bell.
  osei: ['Osei', f(34, 'candidat', { bulk: 'sportif', tones: CIMES, skin: 3, eyes: 'brun', hair: hair('queue', 'encre', 'epis'), freckles: true, hat: null, extras: ['harnais', 'poignets', 'écharpe'], wear: { legs: 'bouffant' }, tall: 1.01 })],
  // Where he comes from, nights are warm: he owns three scarves since Tuesday.
  kokichi: ['Kokichi', h(49, 'voyageur', { bulk: 'mince', tones: VERRE, skin: 4, eyes: 'ambre', hair: hair('court', 'brun', 'balayee', { beard: 'barbe' }), hat: null, extras: ['châle', 'écharpe', 'bourse'], tall: 0.98 })],
}
export const visages = Object.fromEntries(Object.entries(people).map(([id, [name, words]]) => [id, { look: 'guerre.' + id, name, kind: 4, seed: 7 }]))
// Nobody is cut before somebody has to be drawn.
// `person` is what a duel asks for: the same face and the same clothes, on its own rig.
registerLooks(Object.fromEntries(Object.entries(people).map(([id, [, words]]) => {
  const cut = () => make({ id: 'guerre.' + id, ...words })
  return ['guerre.' + id, Object.defineProperty((parent, mat, options) => cut()(parent, mat, options), 'person', { get: () => cut().person })]
})))
// The model itself, for a body held by every bone (double.js).
export const connu = (look) => !!people[look.replace('guerre.', '')]
export const personne = (look) => { const id = look.replace('guerre.', ''); return make({ id: look, ...people[id][1] }).person }
export const essaie = () => Object.entries(people).map(([id, [, words]]) => tailor({ id: 'guerre.' + id, ...words }))
