import { build, shapes, troop } from '../action/props.js'
import { table } from './formes.js'
import { ahead, flat, sees, towards } from './rue.js'

// A place to talk, with places to listen from. Hiding places look onto the
// table, stand apart from each other, and always have something to hide behind.
export function posts(map, M, count = 3) {
  const list = []
  for (const r of [8.5, 7.5, 6.5, 9.5, 5.6]) for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, p = { x: M.x + r * Math.cos(a), z: M.z + r * Math.sin(a) }
    if (map.open(p.x, p.z) && Number.isFinite(map.away(p.x, p.z)) && sees(map, M, p, 0.6)) list.push({ ...p, r: map.room(p.x, p.z) })
  }
  const out = []
  for (const apart of [7, 5, 3.5]) for (const p of list) if (out.length < count && out.every((o) => flat(o, p) >= apart)) out.push(p)
  return out
}
export function haunts(map, luck, from, { far = [26, 72], avoid = [], tail = [20, 52] } = {}) {
  const away = map.from(from), rank = (list, centre, span, shun) => {
    const d = map.from(centre)
    return list.map((c) => {
      const long = d(c.x, c.z), seats = posts(map, c)
      let cost = (3 - seats.length) * 14 + Math.max(0, span[0] - long) * 2 + Math.max(0, long - span[1])
      for (const a of shun) cost += Math.max(0, 22 - flat(a, c)) * 1.5
      if (flat(c, map.start) > 86) cost += 60
      return { ...c, seats, cost: Number.isFinite(long) ? cost : 1e6 }
    }).sort((a, b) => a.cost - b.cost)[0]
  }
  const list = [...map.spots(16, luck, { far: [8, 200], room: 3, spread: 9 }), ...map.spots(8, luck, { far: [6, 200], room: 1.6, spread: 9 })]
  const M1 = rank(list, from, far, avoid) ?? { ...from, seats: posts(map, from) }
  const M2 = rank(list.filter((c) => flat(c, M1) > 14), M1, tail, [...avoid.slice(1)]) ?? M1
  for (const m of [M1, M2]) if (!m.seats.length) m.seats.push(ahead(m, 0, -5))
  return { M1, M2, away }
}

export function setTable(st, M) {
  const y = st.floor(M.x, M.z, M.y ?? st.hero().y), yaw = M.seats[0] ? towards(M, M.seats[0]) + Math.PI / 2 : 0
  build(st.root, st.mat, { x: M.x, y, z: M.z, yaw }, table)
  const seats = [ahead(M, yaw + Math.PI / 2, 1.05), ahead(M, yaw - Math.PI / 2, 1.05)].map((p) => ({ ...p, y, yaw: towards(p, M) }))
  return { x: M.x, y, z: M.z, yaw, seats }
}
export function setPosts(st, map, list, M) {
  const crates = troop(st.root, st.mat, list.length, shapes.crate), casks = troop(st.root, st.mat, list.length * 2, shapes.barrel)
  return list.map((p, i) => {
    const y = st.floor(p.x, p.z, st.hero().y), yaw = towards(p, M), c = ahead(p, yaw, 1.05)
    crates.set(i, { ...c, y: st.floor(c.x, c.z, y), yaw: yaw + 0.2, scale: 1.25 })
    for (const e of [0, 1]) { const q = ahead(p, yaw, 0.85, e ? 0.95 : -0.95); if (map.open(q.x, q.z)) casks.set(i * 2 + e, { ...q, y: st.floor(q.x, q.z, y), yaw: i + e, scale: 1.05 }) }
    return { ...p, y, i }
  })
}
