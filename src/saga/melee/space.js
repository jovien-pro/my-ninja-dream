import { V, clamp, sin, cos } from '../../geo.js'
import { travelHeight } from '../../biju.js'

export const chest = (p, h = 1.1) => V(p.x, p.y + h, p.z)
// Yaw looking from the first point to the second, as the bodies use it.
export const bearing = (from, to) => Math.atan2(from.x - to.x, from.z - to.z)
export const planar = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const wrap = (a) => Math.atan2(sin(a), cos(a))
export const ahead = (yaw) => V(-sin(yaw), 0, -cos(yaw))

// What one point can see of another, scenery and craters included.
export function sight({ light, trace }) {
  const sample = V()
  function exposed(from, to) {
    if (trace(from, to)) return false
    const terrain = light.damage?.terrain
    if (!terrain) return true
    const n = Math.ceil(from.distanceTo(to) / 0.25)
    for (let i = 1; i < n; i++) {
      sample.lerpVectors(from, to, i / n)
      if (sample.y <= terrain(sample.x, sample.z) + 0.035) return false
    }
    return true
  }
  const clear = (a, b) => exposed(chest(a), chest(b))
  // Reach, height, arc and cover, checked at the instant of contact only.
  function connects(from, to, yaw, range, cosine, height = 1.08) {
    const d = planar(from, to)
    if (d > range || Math.abs(from.y - to.y) > height) return false
    return (d < 0.33 || cos(bearing(from, to) - yaw) >= cosine) && clear(from, to)
  }
  return { exposed, clear, connects }
}

// A hedge, a planter or the counter of a stall between two people: a look passes
// from chest to chest above it, and yet half of the body is gone, or all of it.
export function behind(sim, a, b) {
  const level = Math.max(a.y, b.y), n = Math.ceil(planar(a, b) / 0.45)
  for (let i = 1; i < n; i++) {
    const t = i / n
    if (sim.floor(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, 0.2, level, false, 1.7) > level + 0.5) return true
  }
  return false
}

// Feet of an opponent: where they stand and where they may go.
export function footing({ sim, trace, pos, beast, scale, allowed = () => true }) {
  const height = () => travelHeight(beast(), scale())
  // The same height serves both directions of the sweep. Using the taller
  // player's head could snap a rising target on top of a thin platform.
  const ground = (x, z, r = 0.33) => sim.floor(x, z, r, pos.y, false, height())
  let side = 1
  function advance(dx, dz, dt, slide, drop = 3.2) {
    // Nobody climbs among the shrubs of a planter, unless the player is up there.
    const rise = sim.p && sim.p.y - pos.y > 0.3 ? 0.59 : 0.36
    const distance = Math.hypot(dx, dz) * dt
    if (distance < 0.0001) return false
    // Probe a short fan to round corners. Knockback stops on contact.
    for (const a of slide ? [0, 1.05 * side, -1.05 * side] : [0]) {
      const x = pos.x + (dx * cos(a) - dz * sin(a)) * dt
      const z = pos.z + (dz * cos(a) + dx * sin(a)) * dt
      // Nobody walks out of a contest on their own. A blow still can throw them.
      if (slide && !allowed(x, z)) continue
      const y = ground(x, z)
      if (y - pos.y > rise || (slide && pos.y - y > drop)) continue
      if (y > pos.y && sim.floor(x, z, 0.33, y, false, height()) > y + 0.01) continue
      const to = chest(pos).lerp(V(x, pos.y + 1.1, z), 1 + 0.28 / distance)
      if (trace(chest(pos), to)) continue
      pos.x = x
      pos.z = z
      if (a) side = Math.sign(a)
      return true
    }
    return false
  }
  // Long moves are cut in short pieces so that a wall is never crossed.
  function slide(yaw, distance, grain = 0.17) {
    const n = Math.max(1, Math.ceil(Math.abs(distance) / grain))
    let moved = 0
    for (let i = 0; i < n; i++) if (advance(-sin(yaw), -cos(yaw), distance / n, true)) moved += Math.abs(distance) / n
    return moved
  }
  // A leap goes over a planter or a low wall, and whoever lands behind it is out of
  // sight. The way out is the side that stays level, tried from the most natural.
  function open(yaw, distance, level = pos.y) {
    let best = yaw, far = -1
    for (const a of [0, 0.4 * side, -0.4 * side, 0.8 * side, -0.8 * side, 1.25 * side, -1.25 * side]) {
      let r = 0.5
      for (; r <= distance + 0.6; r += 0.4) {
        const y = sim.floor(pos.x - sin(yaw + a) * r, pos.z - cos(yaw + a) * r, 0.4, level, false, height())
        if (y - level > 0.36 || level - y > 1.6) break
      }
      if (r > distance + 0.6) return yaw + a
      if (r > far + 0.6) [best, far] = [yaw + a, r]
    }
    return best
  }
  // Which way round the hedge that hides them from `to`: 1, -1, or 0 when both
  // ends are too far and the only way is over it.
  function skirt(to, first = 1) {
    const yaw = bearing(pos, to), q = V()
    const free = [first, -first]
    for (let r = 0.6; r <= 6.6 && free.length; r += 0.6)
      for (const s of [...free]) {
        q.set(pos.x + cos(yaw) * s * r, pos.y, pos.z - sin(yaw) * s * r)
        if (Math.abs(ground(q.x, q.z) - pos.y) > 0.36) free.splice(free.indexOf(s), 1)
        else if (!behind(sim, q, to)) return s
      }
    return 0
  }
  return { ground, height, advance, slide, open, skirt, turn: (s) => (side = s) }
}

// Free places around the player, tried from the most natural to the least. The ones
// up among the shrubs or behind a hedge only come when there is nothing else.
// Both feet need the same ground: on a boulder or a kerb, one of them would hang.
const even = (sim, x, y, z) => [[0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]].every(([i, j]) => Math.abs(sim.floor(x + i, z + j, 0.05, y) - y) < 0.2)
export function places({ sim, clear, player }) {
  return function* around(yaw, { level = 1.3, distances = [4.1, 2.7, 1.9], offsets = [0, 0.28, -0.28, 0.58, -0.58, 1, -1], centre = player } = {}) {
    const poor = []
    for (const distance of distances)
      for (const offset of offsets) {
        const x = centre.x - distance * sin(yaw + offset)
        const z = centre.z - distance * cos(yaw + offset)
        const y = sim.floor(x, z, 0.4, centre.y)
        if (Math.abs(y - centre.y) > level || sim.floor(x, z, 0.4, y) > y + 0.01) continue
        const q = V(x, y, z)
        if (!clear(player, q)) continue
        if (y - centre.y > 0.4 || !even(sim, x, y, z) || behind(sim, player, q)) poor.push(q)
        else yield q
      }
    yield* poor
  }
}
export const eased = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
