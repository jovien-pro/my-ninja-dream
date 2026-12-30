// Paquet « ame ». Voir NOTES.md pour l'histoire de la ville et les voix.
import * as gens from './gens.js'
import * as averse from './averse.js'
import * as reservoir from './reservoir.js'
import * as annexes1 from './annexes1.js'
import * as annexes2 from './annexes2.js'
import * as rues from './rues.js'
import * as presents from './presents.js'

const files = [gens, averse, reservoir, annexes1, annexes2, rues, presents]
const shelf = (name) => Object.assign({}, ...files.map((f) => f[name] || {}))
export default Object.fromEntries(['people', 'talks', 'quests', 'items', 'foes', 'secrets'].map((name) => [name, shelf(name)]))
