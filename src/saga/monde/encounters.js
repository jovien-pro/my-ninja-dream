import { byId } from '../../geography.js'
import { worldBeast } from '../../biju.js'
import { named } from './routes.js'

// The characters who already live in the world, seen from the story: who stands
// next to the hero, who is still a stranger, who is being looked for. Their
// lines, their duels and their models stay entirely with the game.
const sight = 30, shown = 4
const home = (person) => person.siteId || 'konoha'
// How high the light floats, and how large it is: a toad may be 60 m tall.
function crown(person) {
  const eye = person.beast ? person.beast.eye * (worldBeast(person)?.factor ?? 1) : 1.6
  return { up: eye + (eye > 3 ? eye * 0.3 : 0.55), size: Math.min(6, Math.max(1, eye / 2.2)) }
}

// How far somebody feels: in metres, with half a metre more to the side and one
// behind. `favour`: metres taken off for what matters more.
export function closeness(h, at, range, favour = 0) {
  const dx = at ? at.x - h.x : 0, dz = at ? at.z - h.z : 0, d = Math.hypot(dx, dz)
  const ahead = d > 0.05 ? (-Math.sin(h.yaw) * dx - Math.cos(h.yaw) * dz) / d : 1
  return range + 0.5 * (1 - ahead) - favour
}

// way(site): where to go first while the road there is still closed, or null.
export function encounters({ env, roster, notebook, hero, mark, notify, way = () => null }) {
  // The residents of Konoha have no siteId: the village keeps them in place.
  const residents = roster.filter((p) => p.character && !p.siteId)
  let sought = null
  const present = () => (env.leaf ? residents.concat(env.guests || []) : env.guests || [])
  const strangers = []
  return {
    // Whoever the C key of the game would talk to: same distances as src/encounters.js.
    near() {
      const h = hero()
      let best = null
      for (const person of present()) {
        if (!person.character || person.dueling) continue
        const range = Math.hypot(person.x - h.x, person.z - h.z), guest = !!person.siteId
        if (range > (guest ? Math.max(2.74, (person.distance || 0) + 0.58) : 3) || Math.abs(person.y - h.y) > (guest ? 0.82 : 0.62)) continue
        if (!best || range < best.range) best = { person, range }
      }
      return best
    },
    // Those around a point, in scene metres. They keep their place: the people and
    // the pictures of the story go around them.
    around(x, z, range, y = hero().y) {
      return present().filter((p) => p.character && !p.dueling && Math.hypot(p.x - x, p.z - z) < range && Math.abs((p.y || 0) - y) < 1.5)
    },
    // The closest faces not met yet, for the lights of the street.
    strangers() {
      const h = hero()
      strangers.length = 0
      for (const person of present()) {
        if (!person.character || person.dueling || notebook.entry(person.character)) continue
        const range = Math.hypot(person.x - h.x, person.z - h.z), wanted = person === sought
        if (range < (wanted ? 45 : sight)) strangers.push({ person, range, wanted, ...crown(person) })
      }
      return strangers.sort((a, b) => b.wanted - a.wanted || a.range - b.range).slice(0, shown)
    },
    // Asked from the notebook: the compass, the map and the relays lead there.
    seek(person) {
      if (!person?.character) return false
      const site = byId.get(home(person)), first = way(home(person))
      sought = person
      mark?.({ x: (site?.x ?? 0) + person.x, z: (site?.z ?? 0) + person.z, name: person.name })
      notify?.(env.place?.id === home(person) ? person.name + ' est dans ce lieu. Suis le repère.' : person.name + ' vit ici : ' + (site?.name || 'Konoha') + (first ? '. On en parle ' + named(first, 'à') + ' : passe d’abord par là.' : '. Un relais t’y emmène.'))
      return true
    },
    found(person) {
      if (person !== sought) return
      sought = null
      mark?.(null)
    },
    get sought() { return sought },
    // The place where the relays should lead, or null when it is this one.
    wanted: () => (sought && home(sought) !== env.place?.id ? home(sought) : null),
  }
}
