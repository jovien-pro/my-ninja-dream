import { V } from '../../geo.js'
import { planar } from './space.js'

// Whoever stands where the blows fall gets out of the way in a puff of smoke, as
// everybody does in this world, and is back on the same spot once it is over.
// `dueling` is the game's own way to hide somebody and to stop their walk. The
// villagers of dailyLife.js have no such flag: they ask `env.arena` instead.
// Nobody stands between the lens and the fight either: there they leave without
// a cloud, which would hide more than they do.
const near = 2.75, screen = 1.05
export function clearing({ env, smoke, lens = () => null }) {
  const away = new Set(), eye = V(), ray = V(), chest = V()
  let spots = [], wait = 0
  const inside = (q, gap) => spots.some((s) => Math.abs(s.y - q.y) < 2.4 && planar(s, q) < gap + (s.more || 0))
  function hides(q) {
    if (!lens()) return false
    eye.copy(lens())
    chest.set(q.x, q.y + 1.1, q.z)
    // Right against the glass, whichever way it looks.
    if (chest.distanceTo(eye) < 1.7) return true
    return spots.some((s) => {
      ray.set(s.x, s.y + 1.1, s.z).sub(eye)
      const long = ray.lengthSq(), t = chest.sub(eye).dot(ray) / Math.max(0.01, long)
      const off = chest.addScaledVector(ray, -t).length()
      chest.set(q.x, q.y + 1.1, q.z)
      return t > 0 && t < 0.96 && off < screen
    })
  }
  function sweep() {
    let puffs = 2
    for (const list of [env.people, env.guests])
      for (const person of list ?? []) {
        if (person.dueling || !Number.isFinite(person.x)) continue
        // A shopkeeper stays behind the counter unless the fight comes to it.
        const close = inside(person, person.vendor ? 1.5 : near)
        if (!close && !hides(person)) continue
        if (close && person.available !== false && puffs-- > 0) smoke(V(person.x, person.y + 0.9, person.z), 0.8)
        person.dueling = true
        away.add(person)
      }
  }
  return {
    // `places`: the feet of everybody who fights, with the extra width of a beast.
    // Without them, the last ones: the lens still moves once the fight is over.
    update(dt, places) {
      if (places) spots = places
      env.arena = (q) => inside(q, near) || hides(q)
      if ((wait -= dt) > 0) return
      wait = 0.12
      sweep()
    },
    clear() {
      for (const person of away) person.dueling = false
      away.clear()
      spots = []
      wait = 0
      env.arena = null
    },
    get away() { return away },
  }
}
