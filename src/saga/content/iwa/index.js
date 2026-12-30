// La ville de pierre. Voir konoha/saga/FORMAT.md. Ce dossier appartient à un seul chantier.
import { people, items, foes } from './gens.js'
import * as arrivee from './arrivee.js'
import * as cloche from './cloche.js'
import * as annexes from './annexes.js'
import * as ambiance from './ambiance.js'
import * as route from './route.js'
import * as oubli from './oubli.js'
import * as presents from './presents.js'
import { secrets } from './secrets.js'

export default {
  people: { ...people, ...presents.people }, items, foes, secrets,
  talks: { ...arrivee.talks, ...cloche.talks, ...annexes.talks, ...ambiance.talks, ...route.talks, ...oubli.talks, ...presents.talks },
  quests: { ...arrivee.quests, ...cloche.quests, ...annexes.quests },
}
