// Paquet « feuille ». Voir konoha/saga/FORMAT.md. Ce dossier appartient au chantier « Konoha et la trame ».
import * as ouverture from './ouverture.js'
import * as enquete from './enquete.js'
import * as prologue from './prologue.js'
import * as depart from './depart.js'
import * as annexes from './annexes.js'
import * as ambiance from './ambiance.js'

const files = [ouverture, enquete, prologue, depart, annexes, ambiance]
const shelf = (name) => Object.assign({}, ...files.map((f) => f[name] || {}))
export default Object.fromEntries(['people', 'talks', 'quests', 'items', 'foes', 'secrets'].map((name) => [name, shelf(name)]))
