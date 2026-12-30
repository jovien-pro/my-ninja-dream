// Paquet « liens ». Voir ../ame/NOTES.md pour les huit quêtes et les voix.
import * as gens from './gens.js'
import * as relais from './relais.js'
import * as allies from './allies.js'
import * as presents from './presents.js'

const files = [gens, relais, allies, presents]
const shelf = (name) => Object.assign({}, ...files.map((f) => f[name] || {}))
export default Object.fromEntries(['people', 'talks', 'quests', 'items', 'foes', 'secrets'].map((name) => [name, shelf(name)]))
