import { along } from '../action/streets.js'
import { streetsFrom } from '../action/stage.js'

// Where things go in a street nobody has drawn for us. Everything is worked
// out from the survey, once per phase.
export const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const towards = (a, b) => Math.atan2(a.x - b.x, a.z - b.z)
export const ahead = (p, yaw, d, side = 0) => ({ x: p.x - Math.sin(yaw) * d + Math.cos(yaw) * side, z: p.z - Math.cos(yaw) * d - Math.sin(yaw) * side })

// The map of the streets. A phase may begin while the hero stands on a roof:
// a survey from there would only know the roof, so start again from below.
export function streets(st, from, remembered) {
  const { floor } = st, whole = (m) => m.size > 1500
  let best = streetsFrom(st.ctx, from)
  if (whole(best)) return best
  const tries = []
  if (remembered) tries.push({ ...remembered })
  tries.push({ x: st.ctx.at.x, z: st.ctx.at.z, y: floor(st.ctx.at.x, st.ctx.at.z, -Infinity) })
  for (const r of [4, 8, 14]) for (let i = 0; i < 8; i++) {
    const x = from.x + r * Math.cos((i * Math.PI) / 4), z = from.z + r * Math.sin((i * Math.PI) / 4)
    tries.push({ x, z, y: floor(x, z, from.y - 30) })
  }
  for (const p of tries) {
    if (!Number.isFinite(p.y)) continue
    const m = streetsFrom(st.ctx, p)
    if (m.size > best.size) best = m
    if (whole(best)) break
  }
  return best
}

// Nothing but street between two people. Both ends are forgiving: one leans
// on a wall, the other stands on a step.
export function sees(map, a, b, slack = 1.3) {
  const d = flat(a, b)
  for (let s = slack; s < d - slack; s += 1) if (!map.open(a.x + ((b.x - a.x) * s) / d, a.z + ((b.z - a.z) * s) / d)) return false
  return true
}
export function reach(map, p, yaw, length) {
  for (let s = 1.5; s < length; s += 1) if (!map.open(p.x - Math.sin(yaw) * s, p.z - Math.cos(yaw) * s)) return s
  return length
}

// A walk through town: `legs` stretches between open places, never straight
// back where it came from. Falls back on a there-and-back in a tiny village.
export function tour(map, luck, { legs = 4, leg = 44, limit = 74, room = 3, from = map.start, yaw = null, avoid = [] } = {}) {
  const points = [], marks = [0], seen = [...avoid]
  let cur = map.nearest(from.x, from.z) ?? from, course = yaw, total = 0
  const push = (path) => {
    for (const p of path) {
      const last = points[points.length - 1]
      if (last && flat(last, p) < 0.3) continue
      if (last) total += flat(last, p)
      points.push(p)
    }
  }
  push([cur])
  for (let i = 0; i < legs; i++) {
    const far = map.from(cur)
    let list = []
    for (const wide of [room, 2, 1]) {
      for (const c of map.spots(18, luck, { far: [0, 260], room: wide, spread: 9 })) {
        const d = far(c.x, c.z), off = flat(c, map.start)
        if (!Number.isFinite(d) || d < 14 || off > limit) continue
        let score = -Math.abs(d - leg * 1.15) * 1.1 - Math.max(0, off - limit * 0.8) * 0.8 + Math.min(4, c.room)
        for (const p of seen) score -= Math.max(0, 20 - flat(p, c)) * 1.2
        if (course !== null) score -= Math.abs(turn(towards(cur, c) - course)) * 6
        list.push({ c, score })
      }
      list.sort((a, b) => b.score - a.score)
      if (list.length && list[0].score > -30) break
    }
    // The survey counts narrow alleys double: judge the best few on foot.
    let best = null, path = [], top = Infinity
    for (const { c, score } of list.slice(0, 4)) {
      const way = map.path(cur, c), gap = Math.abs(along(way.length ? way : [cur]).length - leg) - score * 0.2
      if (way.length > 1 && gap < top) {
        top = gap
        best = c
        path = way
      }
    }
    if (!best) break
    push(path)
    seen.push(cur)
    marks.push(total)
    const last = path[path.length - 1]
    course = towards(path[path.length - 2], last)
    cur = last
  }
  // Too little town: walk the longest street, and come back, as often as needed.
  while (points.length > 1 && marks.length <= legs) {
    push([...points].reverse())
    marks.push(total)
  }
  if (points.length < 2) {
    points.push({ x: cur.x + 6, z: cur.z, y: cur.y, room: 2 })
    while (marks.length <= legs) marks.push(6)
  }
  return { points, marks, line: along(points), get length() { return this.line.length } }
}
// One single way from a to b, with the same shape as a tour.
export function lane(map, a, b) {
  let points = map.path(a, b)
  if (points.length < 2) points = [{ ...a }, { x: a.x + 5, z: a.z, y: a.y }]
  const line = along(points)
  return { points, line, marks: [0, line.length], get length() { return line.length } }
}

// Against the nearest wall, back to it, facing the street: for a stall.
export function edge(map, p, yaw, { inset = 1, max = 6, side = 0 } = {}) {
  let best = null
  for (const s of side ? [side] : [-1, 1]) {
    let d = 0.5
    while (d < max && map.open(p.x + Math.cos(yaw) * s * d, p.z - Math.sin(yaw) * s * d)) d += 0.5
    if (!best || d < best.d) best = { d, s }
  }
  const d = Math.max(0.4, best.d - inset), x = p.x + Math.cos(yaw) * best.s * d, z = p.z - Math.sin(yaw) * best.s * d
  return { x, z, yaw: towards({ x, z }, p), side: best.s, d }
}
// A point beside a path, still in the street, at most `side` metres away.
export function beside(map, p, yaw, side) {
  if (!(Math.abs(side) >= 0.5)) return ahead(p, yaw, 0, side || 0)
  const step = Math.sign(side) * 0.5
  let d = 0
  while (Math.abs(d + step) <= Math.abs(side) && map.open(p.x + Math.cos(yaw) * (d + step), p.z - Math.sin(yaw) * (d + step))) d += step
  return { x: p.x + Math.cos(yaw) * d, z: p.z - Math.sin(yaw) * d }
}

// Something wide between the lens and what it looks at: a stall, a screen, a chair.
// props: [{ x, z, r }], or { at, r } for a thing that moves. Whoever stands inside
// one of them, behind a counter, is seen all the same.
export function masked(props, p, c) {
  const x = c.x - p.x, z = c.z - p.z, l = Math.hypot(x, z) || 1
  return !!props?.some(({ at, r, ...o }) => {
    const q = at ?? o, dx = q.x - p.x, dz = q.z - p.z, along = (dx * x + dz * z) / l
    return Math.hypot(dx, dz) > r && along > 0 && along < l + r && Math.abs(dx * z - dz * x) / l < r
  })
}
// A camera that looks at p from the street, as close as possible to the
// wanted angle, and never from inside a house. It also stays away from the hero,
// unless the hero is the subject: the picture would be sharp on their back.
//   turn: what a radian away from the wanted angle costs. Whoever speaks can turn
//   to the lens; a wall, a railing or a sedan chair cannot be asked to move.
//   also: somebody else the lens must see.
export function shot(map, floor, p, { yaw = 0, d = 7, h = 2.6, look = 1.3, fov = 46, turn: dear = 1, also = null } = {}) {
  const hero = map.hero?.(), aside = hero && flat(hero, p) > 0.4, base0 = p.y ?? floor(p.x, p.z, 0)
  // Off the bridge, up on a bank: the railing would be in the picture.
  const step = (c) => [0.35, 0.6, 0.8, 1].some((k) => Math.abs(floor(p.x + (c.x - p.x) * k, p.z + (c.z - p.z) * k, base0) - base0) > 0.7)
  let best = null
  // Further than asked, with a longer lens: the same picture, away from the hero.
  for (const away of [d, d * 1.4, d * 0.72, d * 0.5]) for (let i = 0; i < 12; i++) {
    const a = yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.5, c = ahead(p, a, -away)
    const cost = Math.abs(turn(a - yaw)) * dear + Math.abs(d - away) * 0.35 + (step(c) ? 0.9 : 0) + (map.hides?.({ y: p.y ?? 0, ...p }, a, away) ? 1.4 : 0) + (masked(map.props, p, c) || (also && masked(map.props, also, c)) ? 1.2 : 0) + (aside && flat(hero, c) < 3.4 ? 0.9 : 0)
    if ((best && cost >= best.cost) || !map.open(c.x, c.z) || !sees(map, p, c, 0.6)) continue
    best = { cost, x: c.x, z: c.z, away }
  }
  best ??= ahead(p, yaw, -2.5)
  const y = p.y ?? floor(p.x, p.z, 0), ground = floor(best.x, best.z, y)
  // An eave overhead would hide everything: keep the camera near the ground.
  const base = Math.abs(ground - y) < 3 ? ground : y
  return { from: { x: best.x, y: base + h, z: best.z }, to: { x: p.x, y: y + look, z: p.z }, fov: best.away > d ? 2 * Math.atan((Math.tan((fov * Math.PI) / 360) * d) / best.away) * (180 / Math.PI) : fov }
}
