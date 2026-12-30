// Paquet « kiri ». Voir konoha/saga/FORMAT.md. Ce dossier appartient à un seul chantier.
import { people } from './gens.js'
import * as debut from './debut.js'
import * as fin from './fin.js'
import * as annexes from './annexes.js'
import * as rues from './rues.js'
import * as secrets from './secrets.js'
import * as routes from './routes.js'
import * as oubli from './oubli.js'
import * as presents from './presents.js'
import { skies } from './ciel.js'
import * as grive from './grive.js'

const lots = [debut, fin, annexes, rues, secrets, routes, oubli, grive]
const tout = (champ) => Object.assign({}, ...lots.map((lot) => lot[champ] || {}))

export default { people: { ...people, ...presents.people }, talks: tout('talks'), quests: tout('quests'), items: tout('items'), foes: tout('foes'), secrets: tout('secrets'), skies }
