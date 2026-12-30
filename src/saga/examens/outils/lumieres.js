import { V } from '../../../geo.js'

// Lamps that light walls and people alike, through the four lights the picture
// keeps for the techniques. The game counts its own first: a technique always
// passes before a lamp. Among the lamps the strongest and nearest are shown, and
// one hands over to the next without a jump, so a room can hold more than four.
// Positions are in the space of `root`, the stage of the round.
const LIGHTS = 4, hubs = new WeakMap()

function hub(light) {
  const u = light.u, scenes = new Set(), slots = Array.from({ length: LIGHTS }, () => ({ l: null, g: 0 }))
  let autres = 0, miens = 0, craft = 0
  // The shaders read these two numbers: they answer for both of us.
  function ecris() {
    miens = 0
    for (const s of slots) {
      const i = autres + miens
      if (!s.l || s.g < 0.004 || i >= LIGHTS) continue
      const { at, power, k, color, soft } = s.l
      u.spellLight.value[i].set(at.x, at.y, at.z, power * k * s.g)
      u.spellTint.value[i].set(...color, soft)
      miens++
    }
  }
  const pris = (name, get, set) => Object.defineProperty(u[name], 'value', { configurable: true, enumerable: true, get, set })
  const rends = (name, value) => Object.defineProperty(u[name], 'value', { configurable: true, enumerable: true, writable: true, value })
  autres = u.spellCount.value
  craft = u.craftOn.value
  pris('spellCount', () => Math.min(LIGHTS, autres + miens), (n) => { autres = n; ecris() })
  pris('craftOn', () => craft || (miens && !light.mobile ? 1 : 0), (n) => (craft = n))
  return {
    scenes,
    step(dt) {
      const eye = u.eye?.value, all = []
      for (const list of scenes) for (const l of list) {
        const d = eye ? eye.distanceToSquared(l.at) : 0
        // Whoever already shines keeps a small advantage.
        l.note = ((l.power * l.k) / (30 + d)) * (slots.some((s) => s.l === l) ? 1.25 : 1)
        if (l.power * l.k > 0.02) all.push(l)
      }
      const garde = new Set(all.sort((a, b) => b.note - a.note).slice(0, LIGHTS)), f = dt / 0.3
      for (const s of slots) {
        if (s.l && garde.has(s.l)) { s.g = Math.min(1, s.g + f); garde.delete(s.l) } else if (s.l && (s.g -= f) <= 0) s.l = null
      }
      for (const s of slots) if (!s.l) {
        const [l] = garde
        if (!l) break
        garde.delete(l)
        Object.assign(s, { l, g: Math.min(1, f) })
      }
      ecris()
    },
    leave(list) {
      scenes.delete(list)
      for (const s of slots) if (list.has(s.l)) s.l = null
      ecris()
      if (scenes.size) return
      rends('spellCount', autres)
      rends('craftOn', craft)
      hubs.delete(light.u)
    },
  }
}

export function lumieres(light, root) {
  const list = new Set()
  let h = null
  if (light?.u?.spellCount && light.u.spellLight) {
    h = hubs.get(light.u)
    if (!h) hubs.set(light.u, (h = hub(light)))
    h.scenes.add(list)
  }
  return {
    // where: { x, y, z } or a function giving it. color: [r, g, b], 0 to 1.
    ajoute(where, { color = [1, 0.66, 0.34], power = 6, soft = 1.4, souffle = 0.08 } = {}) {
      const l = { at: V(), where, color, power, soft, souffle, k: 1, phase: list.size * 2.7, retire: () => list.delete(l) }
      list.add(l)
      return l
    },
    update(dt, time) {
      for (const l of list) {
        const q = typeof l.where === 'function' ? l.where() : l.where
        root.localToWorld(l.at.set(q.x, q.y, q.z))
        // A flame breathes; it never blinks.
        l.k = 1 + l.souffle * (Math.sin(time * 7.3 + l.phase) * 0.6 + Math.sin(time * 12.1 + l.phase * 2) * 0.4)
      }
      h?.step(dt)
    },
    clear() {
      h?.leave(list)
      list.clear()
      h = null
    },
  }
}
