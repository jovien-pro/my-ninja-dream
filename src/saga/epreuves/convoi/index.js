import { bent, medals } from './regles.js'
import { company, lines, spoken } from './texte.js'
import { tale } from './histoire.js'
import { route } from './route.js'
import { panne } from './panne.js'
import { frein } from './frein.js'
import { steady } from '../action/pause.js'

// The convoy: escort a talkative driver, six crates and a seventh that listens.
// Name and goal belong to the story of the quest: put on at each start, they go
// back to the default ones for a quest that brings none.
const phase = (id, start) => steady({
  id, ...lines.phases[id],
  start(ctx) {
    Object.assign(this, tale(ctx.options, ctx.book).words.phases[id])
    return start(ctx)
  },
})
// What the texts of a quest say in vain: unknown keys, wrong shapes, and lines
// given to somebody who is not in the play. Like action/roles.js, except that one
// sentence may always become an exchange: [[role, sentence], …].
const kind = (v) => (Array.isArray(v) ? 'liste' : typeof v === 'string' ? 'phrase' : v && typeof v === 'object' ? 'objet' : typeof v)
function wrong(base, over, path = '') {
  const want = kind(base), has = kind(over)
  if (has !== want && !(want === 'phrase' && has === 'liste')) return [`${path} (${want} attendu)`]
  if (want !== 'objet') return []
  return Object.keys(over).flatMap((key) => {
    const name = path ? path + '.' + key : key
    return key in base ? wrong(base[key], over[key], name) : path === 'twist' && bent.includes(key) ? [] : [name]
  })
}
export const strangers = (texts, roles = {}) => (texts ? [
  ...wrong(lines, texts),
  ...spoken(texts).filter(([who]) => who && !(who in company) && !(who in roles)).map(([who, text]) => `${text} (voix inconnue : ${who})`),
] : [])
export default { id: 'convoi', phases: [phase('route', route), phase('panne', panne), phase('frein', frein)], medals }
