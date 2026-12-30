// The people of the story who are there when a duel begins: companions, friends,
// the public of a square. They step back out of reach, watch from the edge, give
// way when the fight comes to them, and leave the picture when they stand before
// the lens. The villagers have their own way out: src/saga/melee/clearing.js.
//   people()             actors of actors.js, whoever fights excepted
//   height(x, z, y)      ground, as for their walk
//   lens()               position of the camera
const reach = 3.2, edge = 5, wide = 14, { hypot, atan2, sin, cos, abs, PI } = Math
export function witnesses({ people, height, lens }) {
  const seats = new Map()
  let wait = 0, on = false
  const flat = (a, b) => hypot(a.x - b.x, a.z - b.z)
  const nearest = (q, places) => Math.min(...places.map((p) => flat(p, q)))
  // From the middle of the fight to there on foot, without a wall or a drop.
  function walkable(from, to) {
    const n = Math.ceil(flat(from, to) / 0.5)
    let y = from.y
    for (let i = 1; i <= n; i++) {
      const top = height(from.x + ((to.x - from.x) * i) / n, from.z + ((to.z - from.z) * i) / n, y + 0.4)
      if (!Number.isFinite(top) || abs(top - y) > 0.79) return null
      y = top
    }
    return y
  }
  function seat(a, middle, places) {
    const eye = lens(), taken = [...seats].filter(([o]) => o !== a).map(([, at]) => at), home = flat(a.p, middle) > 0.4 ? atan2(a.p.x - middle.x, a.p.z - middle.z) : seats.size * 2.1
    let best = null, least = Infinity
    for (const r of [8, 7, 9.5, 6]) for (let k = 0; k < 16; k++) {
      const turn = (k >> 1) * (k % 2 ? 1 : -1) * (PI / 8), at = { x: middle.x + r * sin(home + turn), z: middle.z + r * cos(home + turn) }
      const cost = abs(turn) + abs(r - 8) * 0.25 + (flat(at, eye) < 3 ? 4 : 0)
      if (cost >= least || nearest(at, places) < reach + 1.2 || taken.some((o) => flat(o, at) < 1.1)) continue
      const y = walkable(middle, at)
      if (y === null) continue
      best = { ...at, y }
      least = cost
    }
    return best
  }
  // Right against the glass, or between it and somebody who fights.
  function hides(a, places) {
    const eye = lens(), q = a.p
    if (flat(q, eye) < 1.7 && abs(q.y + 1.1 - eye.y) < 2) return true
    return places.some((s) => {
      const dx = s.x - eye.x, dz = s.z - eye.z, n = dx * dx + dz * dz || 1, t = ((q.x - eye.x) * dx + (q.z - eye.z) * dz) / n
      return t > 0 && t < 0.96 && hypot(q.x - eye.x - dx * t, q.z - eye.z - dz * t) < 1.05
    })
  }
  return {
    // places: the feet of everybody who fights, in scene metres, the hero first.
    update(dt, places) {
      const first = !on
      on = true
      if ((wait -= dt) > 0 && !first) return
      wait = 0.15
      const middle = { x: 0, y: places[0].y, z: 0 }
      for (const p of places) middle.x += p.x / places.length, (middle.z += p.z / places.length)
      for (const a of people()) {
        if (a.borrowed || a.driven || (!seats.has(a) && flat(a.p, middle) > wide)) continue
        let at = seats.get(a)
        if (!at && flat(a.p, middle) >= edge && nearest(a.p, places) > reach) at = { x: a.p.x, y: a.p.y, z: a.p.z }
        // `lost`: nowhere to stand around here, they are simply not in the picture.
        if (!at || (!at.lost && nearest(at, places) < reach)) at = seat(a, middle, places) ?? { x: a.p.x, y: a.p.y, z: a.p.z, lost: true }
        seats.set(a, at)
        a.scene = { x: at.x, z: at.z }
        if (flat(a.p, at) > 0.3) a.order ??= { x: at.x, z: at.z, pace: 4.6 }
        if (a.order) Object.assign(a.order, { x: at.x, z: at.z })
        a.focus = { ...middle, eye: 1.2 }
        a.aside = !!at.lost || hides(a, places)
      }
    },
    // Somebody speaks in the middle of the duel: everybody shows again.
    show() {
      for (const a of seats.keys()) a.aside = false
      wait = 0
    },
    clear() {
      for (const a of seats.keys()) {
        a.aside = false
        a.scene = a.order = a.focus = null
      }
      seats.clear()
      wait = 0
      on = false
    },
    get count() { return seats.size },
  }
}
