// Paquet « examens » : tout ce qui se dit pendant les grands examens.
// Ce dossier appartient au chantier « Les grands examens de passage ».
import * as genin from './genin.js'
import * as chunin from './chunin.js'
import * as jonin from './jonin.js'
import * as hokage from './hokage.js'

const files = [genin, chunin, jonin, hokage]
const shelf = (name) => Object.assign({}, ...files.map((f) => f[name] || {}))
export default Object.fromEntries(['people', 'talks', 'quests', 'items', 'foes', 'secrets'].map((name) => [name, shelf(name)]))
