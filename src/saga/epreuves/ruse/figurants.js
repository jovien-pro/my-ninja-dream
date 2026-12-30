import { registerLooks } from '../../monde/bodies.js'
import { make, tailor, TRADES, TONES, EXTRAS } from '../../cast/fabrique.js'
import { CUTS, FRINGES, BEARDS, hats } from '../../cast/coiffures.js'

const colours = ['noir', 'encre', 'brun', 'châtain', 'roux', 'miel', 'prune', 'vert', 'cendre', 'gris', 'blanc']
const listed = (word, list) => typeof word !== 'string' || (Array.isArray(list) ? list : Object.keys(list)).includes(word)
function wrong({ id, sex, age, trade, tones, hat, extras = [], wear = {}, hair = {} }) {
  if (!['f', 'h'].includes(sex) || !(age >= 5 && age <= 90)) return 'sexe ou âge'
  if (!listed(trade, TRADES)) return trade
  if (!listed(tones, TONES)) return tones
  if (!listed(hat, hats)) return hat
  if (!listed(hair.cut, CUTS)) return hair.cut
  if (!listed(hair.fringe, [...FRINGES, 'aucune'])) return hair.fringe
  if (!listed(hair.beard, BEARDS)) return hair.beard
  if (!listed(hair.color, colours)) return hair.color
  return [...extras, ...(wear.extras ?? [])].find((x) => !EXTRAS.includes(x))
}

// Somebody who only lives in a trial, dressed by the workshop of the saga.
//   figurant('banquet.bidu', 'Bidu', { sex: 'h', age: 35, bulk: 'rond', trade: 'marchand' })
// look    unique: the name of the trial, a dot, a name
// spec    the words of make(), see ../../cast/fabrique.js. A wrong word throws here,
//         so the test of the trial finds it before anybody plays.
// more    kept as it is on the person (kind and seed dress the old preview)
// Returns what s.actor(who) and s.say(who) take. The shapes are only made when the
// person is drawn. People of the book have their own model: name them by their id.
export function figurant(look, name, spec, more) {
  const words = { id: look, ...spec }
  const word = wrong(words)
  if (word) throw new Error(look + ' : « ' + word + ' » est inconnu de cast/fabrique.js')
  tailor(words)
  registerLooks({ [look]: (parent, mat, options) => make(words)(parent, mat, options) })
  return { look, name, ...more }
}
