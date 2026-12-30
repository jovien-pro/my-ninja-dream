import { Vector3 } from 'three'

// The town lights the ground and the people around its own lamps, a few at a time, the
// nearest to the hero first. The ground reads the whole list, a person only its first
// twelve: a lantern that walks goes before the town's furthest lamps, or it would light
// the street and not whoever carries it.
//   const lanterns = walking(ctx, root); each frame: lanterns.set([{ x, y, z, power }, …])
const at = new Vector3(), read = 12, spared = 4
export function walking(ctx, root) {
  const u = ctx.game?.light?.u, slots = u?.bazaar?.value, count = u?.lampCount
  if (!slots?.length || !count) return { set() {}, clear() {} }
  // The town writes its list again as the hero walks, after us in the frame: whatever
  // it says, ours follow at once, or they would go dark for one picture.
  let town = [], list = [], total = 0
  const keep = (n) => (town = slots.slice(0, n).map((v) => v.clone()))
  const write = () => {
    const near = Math.min(town.length, Math.max(spared, read - list.length))
    total = Math.min(slots.length, town.length + list.length)
    for (let i = 0; i < total; i++) {
      const p = list[i - near]
      if (!p) slots[i].copy(town[i < near ? i : i - list.length])
      else {
        root.localToWorld(at.set(p.x, p.y, p.z))
        slots[i].set(at.x, at.y, at.z, p.power ?? 1.6)
      }
    }
  }
  keep(count.value)
  Object.defineProperty(count, 'value', {
    configurable: true, enumerable: true,
    get: () => total,
    set(n) { keep(n); write() },
  })
  write()
  return {
    set(now) { list = now; write() },
    clear() {
      list = []
      write()
      Object.defineProperty(count, 'value', { configurable: true, enumerable: true, writable: true, value: town.length })
    },
  }
}
