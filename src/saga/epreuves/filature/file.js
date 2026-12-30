import { queueSpeed } from './regles.js'
import { wake } from './plateau.js'
import { ahead, beside, flat, towards } from './rue.js'

// The queue. It walks in the hero's own steps, runs when he runs, and grows.
//   members: { q } a dressed actor, or { i } someone from the crowd
export function queue(st, map, people, { back = 8 } = {}) {
  const steps = wake(st, map), list = []
  let s = 0, speed = 0, lined = null, fled = 0, lost = false
  const place = (m, dt, spot, v) => {
    if (m.free) return
    if (!m.p) m.p = { x: spot.x, y: spot.y, z: spot.z }
    const k = 1 - Math.exp(-dt * m.join), was = { x: m.p.x, z: m.p.z }
    m.join = Math.min(9, m.join + dt * 2.4)
    m.p.x += (spot.x - m.p.x) * k
    m.p.z += (spot.z - m.p.z) * k
    m.p.y = st.floor(m.p.x, m.p.z, spot.y ?? m.p.y)
    const moved = flat(was, m.p)
    m.step += moved
    m.v = moved / Math.max(dt, 1e-4)
    if (m.v > 0.4) m.yaw = towards(was, m.p)
    else if (spot.yaw !== undefined) m.yaw = spot.yaw
    if (m.q) {
      m.q.move(m.p)
      // Once settled, whoever talks in a film looks where the film says.
      if (!st.filming || m.v > 0.4) m.q.face(m.yaw)
    } else people.set(m.i, { ...m.p, yaw: m.yaw, step: m.step, speed: Math.min(9, m.v), lean: m.v < 0.4 ? 0.03 : 0, nod: m.v < 0.4 ? 0.5 * Math.sin(st.clock * 0.9 + m.n * 2) : 0, roll: m.v < 0.4 ? 0.05 * Math.sin(st.clock * 0.7 + m.n) : 0 })
  }
  return {
    list, steps,
    get length() { return list.length },
    get speed() { return speed },
    get head() { return list[0]?.p ?? null },
    get stranded() { return lost },
    join(member, from = null) {
      const n = list.length, at = steps.length > 2 ? steps.at(Math.max(0, s - n * 1.15)) : st.hero(), p = from ?? beside(map, at, at.yaw ?? 0, n % 2 ? 4 : -4)
      list.push({ n, step: n, v: 0, yaw: 0, join: 0.6, p: { x: p.x, y: st.floor(p.x, p.z, at.y), z: p.z }, ...member })
    },
    // In front of a stall: a real queue at last, with a counter at the end.
    line(front, yaw, open) {
      lined = list.map((m, i) => {
        const a = ahead(front, yaw, 0.4 + Math.min(i, 2) * 0.9), side = Math.max(0, i - 2) * 0.95
        return { ...open(a, side), yaw: i < 3 ? yaw + Math.PI : undefined, y: front.y }
      })
    },
    flee() { fled = 0.001 },
    // Somebody has something else to do: the queue neither pulls him back to
    // his place nor sends him home any more.
    release(q) { for (const m of list) if (m.q === q) m.free = true },
    update(dt, sprint) {
      const h = st.hero(), on = steps.update()
      lost = !on
      if (!list.length) return
      if (fled) {
        // Everybody saw a hat, everybody in another street.
        fled += dt
        for (const m of list) {
          if (m.n === 0 || m.free) continue
          m.dir ??= m.n * 2.4
          const next = ahead(m.p, m.dir, 1.4)
          if (!map.open(next.x, next.z)) m.dir += 1.3
          if (fled < 3.4) place(m, dt, map.open(next.x, next.z) ? { ...next, y: m.p.y } : m.p, 5)
          else if (m.q) m.q.show(false)
          else people.hide(m.i)
        }
        return
      }
      if (lined) {
        list.forEach((m, i) => place(m, dt, lined[i], 2))
        speed = 0
        return
      }
      const gap = flat(list[0].p, h), left = steps.length - back + 2.5 - s
      const want = left > 0 ? Math.max(queueSpeed(gap, sprint), left > 9 ? 3 : 0) : 0
      speed += (Math.min(want, left * 3) - speed) * (1 - Math.exp(-dt * 5))
      s = Math.max(0, Math.min(steps.length, s + Math.max(0, speed) * dt))
      for (const [i, m] of list.entries()) {
        const back1 = s - i * 1.15, at = steps.at(Math.max(0, back1)), side = back1 < 0 ? -back1 : 0
        const q = side ? ahead(at, at.yaw, -side) : beside(map, at, at.yaw, i % 2 ? 0.5 : -0.5)
        place(m, dt, { x: q.x, z: q.z, y: at.y, yaw: at.yaw }, speed)
      }
    },
  }
}
