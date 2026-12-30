// Paquet « coeur ». Voir konoha/saga/FORMAT.md. Ce dossier appartient au chantier « Konoha et la trame ».
import * as gens from './gens.js'
import * as retours from './retours.js'
import * as guerres from './guerres.js'
import * as crue from './crue.js'
import * as examens from './examens.js'
import * as conseil from './conseil.js'
import * as fonderie from './fonderie.js'
import * as quotidien from './quotidien.js'
import * as stade from './stade.js'
import * as presents from './presents.js'
import * as ciel from './ciel.js'

const files = [gens, retours, guerres, crue, examens, conseil, fonderie, quotidien, stade, presents, ciel]
const shelf = (name) => Object.assign({}, ...files.map((f) => f[name] || {}))
export default Object.fromEntries(['people', 'talks', 'quests', 'items', 'foes', 'secrets', 'skies'].map((name) => [name, shelf(name)]))
