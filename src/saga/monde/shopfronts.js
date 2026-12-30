// Puts the counters of the story in the streets: the model near the hero, its
// wall, and the moment one stands close enough to buy.
import { stall, footprint } from './stalls.js'
import { counters } from './keepers.js'
import { barrier } from './arena.js'
import { isOpen } from '../combat/shops.js'
import { gap } from '../places.js'

const near = 75, far = 100, reach = 1.9
export function shopfronts(w) {
  const built = new Map(), walls = new Set(), fence = barrier(w, walls)
  const here = (c) => (w.game.env.leaf ? 'konoha' : w.game.env.place?.id) === c.site
  function raise(c) {
    const mesh = stall(c.shop.id, w.root, w.game.celMat), y = w.ground(c.x, c.z)
    mesh.position.set(c.x, y, c.z)
    mesh.rotation.y = c.yaw
    const wall = [{ x: c.x, z: c.z, w: footprint.w, d: footprint.d, h: y + footprint.h, a: c.yaw, saga: true }]
    walls.add(wall)
    fence.dirty = true
    built.set(c, { mesh, wall })
  }
  function drop(c) {
    const { mesh, wall } = built.get(c)
    mesh.geometry.dispose()
    mesh.removeFromParent()
    fence.dirty = walls.delete(wall) || fence.dirty
    built.delete(c)
  }
  return {
    // During a trial the street belongs to the trial.
    update(h, busy) {
      for (const c of counters) {
        const d = here(c) && isOpen(w.save, c.shop) ? gap(c, h) : Infinity
        if (built.has(c) ? d > far : d < near && !busy) built.has(c) ? drop(c) : raise(c)
      }
      for (const { mesh } of built.values()) mesh.visible = !busy
      if (!busy) fence.update()
    },
    // The counter one stands before, from the customer's side.
    at(h) {
      let best = null, close = reach
      for (const c of built.keys()) {
        const d = gap(c.front, h)
        if (d < close) { close = d; best = c.shop }
      }
      return best
    },
    // Whoever stands before a counter and looks at it wants to buy, even with
    // somebody to chat with right beside.
    faced(h) {
      for (const c of built.keys()) {
        const x = c.x - h.x, z = c.z - h.z, d = Math.hypot(x, z)
        if (gap(c.front, h) < 1.1 && -(x * Math.sin(h.yaw) + z * Math.cos(h.yaw)) > 0.8 * d) return true
      }
      return false
    },
    get count() { return built.size },
    clear() {
      for (const c of [...built.keys()]) drop(c)
      fence.clear()
    },
  }
}
