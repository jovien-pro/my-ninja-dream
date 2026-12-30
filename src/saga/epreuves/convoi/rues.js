import { along, survey } from '../action/streets.js'

// Lays the convoy out in whatever streets there are: where to park it, two
// roads that really part, five hiding places, and a tour of the district.
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))
// Beyond this, the walls known so far are only rough boxes (rock towns above all).
const sure = 64
const heading = (a, b) => Math.atan2(a.x - b.x, a.z - b.z)

// The hero may start a phase on a roof or in a doorway: keep the start that
// opens on the most streets.
export function streets(floor, points, read = (p) => survey(floor, p, { radius: 100 })) {
  let best = null
  for (const p of points.filter(Boolean)) {
    for (const [dx, dz] of [[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7], [12, 12], [-12, -12]]) {
      const x = p.x + dx, z = p.z + dz, y = floor(x, z, p.y ?? 0)
      if (!Number.isFinite(y) || (dx || dz) && best && y > best.start.y + 2.5) continue
      const map = Object.assign(read({ x, y, z }), { floor }), { height } = map
      // Between two squares of street the survey knows nothing: the nearest one does.
      map.height = (a, b) => { const h = height(a, b); return Number.isFinite(h) ? h : map.nearest(a, b)?.y ?? y }
      if (!best || map.size > best.size) best = map
      if (best.size > 900) return best
    }
  }
  return best
}

// Straight, open ground for the whole convoy: front and tail in the street.
// ok: what else the place must allow, asked from the best place down.
export function park(map, near, ok, length = 9) {
  const all = []
  for (const s of map.all()) {
    const d = flat(s, near)
    if (d < 3 || d > 26 || s.room < 2) continue
    for (let i = 0; i < 8; i++) {
      const yaw = (i * Math.PI) / 4, back = { x: s.x + length * Math.sin(yaw), z: s.z + length * Math.cos(yaw) }
      if (!map.clear(s, back, 1)) continue
      const ahead = { x: s.x - 8 * Math.sin(yaw), z: s.z - 8 * Math.cos(yaw) }
      const score = s.room + map.room(back.x, back.z) * 0.6 + (map.clear(s, ahead, 1) ? 4 : 0) - Math.abs(d - 7) * 0.4
      all.push({ x: s.x, z: s.z, y: s.y, yaw, score })
    }
  }
  all.sort((a, b) => b.score - a.score)
  return (ok && all.slice(0, 160).find(ok)) || all[0] || { x: near.x, z: near.z, yaw: near.yaw ?? 0, score: 0 }
}

// Cells walked from a goal back to the source of a distance field.
function trace(map, away, goal) {
  const out = [{ x: goal.x, z: goal.z }], c = map.cell
  let p = goal, d = away(p.x, p.z)
  for (let i = 0; i < 160 && d > 0.1; i++) {
    let next = null, low = d
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      if (!a && !b) continue
      const v = away(p.x + a * c, p.z + b * c)
      if (v < low && !(a && b && (!map.open(p.x + a * c, p.z) || !map.open(p.x, p.z + b * c)))) {
        low = v
        next = { x: p.x + a * c, z: p.z + b * c }
      }
    }
    if (!next) break
    out.push((p = next))
    d = low
  }
  return out.reverse()
}
const overlap = (cells, seen) => (seen.length ? cells.filter((p) => seen.some((q) => flat(p, q) < 4)).length / cells.length : 0)

// How often a road, as wide as the cart, runs into something the survey was
// too coarse to see: a stone lantern, a stall, the corner of a wall.
export function rough(map, points, wide = 0.8) {
  const way = along(points)
  let bad = 0
  for (let s = 0, y = map.height(points[0].x, points[0].z); s < way.length; s += 0.9) {
    const q = way.at(s), h = map.floor(q.x, q.z, y)
    if (Math.abs(h - y) > 0.8) bad += 2
    else y = h
    for (const o of [-wide, wide]) if (Math.abs(map.floor(q.x + o * Math.cos(q.yaw), q.z - o * Math.sin(q.yaw), y) - y) > 0.9) bad++
  }
  return bad
}
// The smoothest of a few candidates, best first.
function smoothest(map, from, list, most = 6) {
  let best = null
  for (const s of list.slice(0, most)) {
    const points = map.path(from, s), bad = points.length > 1 ? rough(map, points) : 99
    if (!best || bad < best.bad) best = { points, bad, s }
    if (!bad) break
  }
  return best
}

// Two roads from a crossing: one short, one long, that part early and avoid
// what was already travelled. Always returns two, even in a cul-de-sac.
export function crossing(map, from, yaw, luck, { short = [36, 52], long = [62, 94], seen = [] } = {}) {
  const away = map.from(from)
  const pool = luck.shuffle(map.all().filter((s) => s.room >= 2 && flat(s, from) < sure && away(s.x, s.z) < long[1]))
  const roads = (lo, hi, most) => {
    const out = []
    for (const s of pool) {
      const d = away(s.x, s.z)
      if (d < lo || d > hi || out.length >= most) continue
      if (out.some((o) => flat(o.goal, s) < 9)) continue
      const cells = trace(map, away, s), mark = cells[Math.min(cells.length - 1, 5)]
      if (cells.some((p) => flat(p, from) > sure)) continue
      out.push({ goal: s, cells, length: d, back: Math.abs(turn(heading(from, mark) - yaw)) > 2, worn: overlap(cells.slice(2), seen) })
    }
    return out
  }
  const reach = pool.reduce((m, s) => Math.max(m, away(s.x, s.z)), 0)
  let a = roads(...short, 26), b = roads(...long, 30)
  if (!a.length) a = roads(reach * 0.3, reach * 0.6, 20)
  if (!b.length) b = roads(reach * 0.62, reach + 1, 20)
  if (!a.length || !b.length) {
    // No room for two roads: the same yard, crossed twice.
    const goal = pool[0] ?? { x: from.x, z: from.z, y: 0, room: 1 }
    const points = map.path(from, goal), road = { points: points.length > 1 ? points : [{ ...from }, { x: goal.x + 0.1, z: goal.z + 6 }] }
    return [road, road].map((r, i) => ({ ...r, sign: { ...along(r.points).at(4 + i * 3) } }))
  }
  // Where the two roads are far enough apart to put up two signs.
  const parting = (p, q) => {
    for (let i = 3; i < Math.min(p.cells.length, q.cells.length, 12); i++) if (flat(p.cells[i], q.cells[i]) > 6) return i
    return 0
  }
  const pairs = []
  for (const p of a) for (const q of b) {
    const i = parting(p, q)
    const score = (i ? 14 - i : -10) - (p.back + q.back) * 5 - (p.worn + q.worn) * 7 - Math.abs(p.length - 44) * 0.05
    pairs.push({ p, q, i, score })
  }
  // Prefer the pair whose real ground is clean, among the best looking ones.
  const known = new Map(), cost = (r) => {
    if (!known.has(r)) known.set(r, rough(map, (r.points = map.path(from, r.goal))))
    return known.get(r)
  }
  let best = null
  for (const e of pairs.sort((x, y) => y.score - x.score).slice(0, 9)) {
    const score = e.score - (cost(e.p) + cost(e.q)) * 1.5
    if (!best || score > best.score) best = { ...e, score }
  }
  const { p, q, i } = best
  return [p, q].map((r, k) => {
    const { points } = r, way = along(points), cell = i ? r.cells[i] : null
    const s = cell ? Math.max(6, Math.min(20, way.project(cell).s)) : 5 + k * 5
    return { points, length: way.length, sign: way.at(Math.min(s, way.length)) }
  })
}
// One road, for the third crossing or whenever a single one is enough.
export function road(map, from, yaw, luck, range, seen = []) {
  const away = map.from(from), list = luck.shuffle(map.all().filter((s) => s.room >= 2 && flat(s, from) < sure && away(s.x, s.z) >= range[0] && away(s.x, s.z) <= range[1])).slice(0, 40)
  const scored = list.map((s) => {
    const cells = trace(map, away, s), mark = cells[Math.min(cells.length - 1, 5)]
    return { s, score: -overlap(cells.slice(2), seen) * 6 - (Math.abs(turn(heading(from, mark) - yaw)) > 2 ? 5 : 0) + s.room * 0.2 }
  }).sort((a, b) => b.score - a.score)
  return smoothest(map, from, scored.map((o) => o.s))?.points ?? []
}

// Where thieves come from: street corners all around, out of sight if possible.
export function lairs(map, from, luck, count, range) {
  const away = map.from(from), pool = map.all().filter((s) => s.room >= 1 && away(s.x, s.z) >= range[0] && away(s.x, s.z) <= range[1])
  const out = [], from0 = (s) => heading(from, s)
  for (let gap = 16; out.length < count && gap > 2; gap *= 0.75) {
    for (const s of luck.shuffle(pool)) {
      if (out.length >= count) break
      if (out.some((o) => flat(o, s) < gap || (gap > 9 && Math.abs(turn(from0(o) - from0(s))) < 0.5))) continue
      const path = map.path(from, s)
      if (path.length > 1) out.push({ x: s.x, z: s.z, y: s.y, path, hidden: !map.clear(from, s) })
    }
  }
  // A tiny yard: everyone comes from the same door.
  while (out.length < count) {
    const o = out[0] ?? { x: from.x + 6, z: from.z, path: [{ ...from }, { x: from.x + 6, z: from.z }] }
    out.push({ ...o })
  }
  return out.sort((a, b) => b.hidden - a.hidden)
}

// A loop through the district that comes back where it started, then a last
// road that leads somewhere open. Lengths in metres.
// doubt: true where a street may turn out to be a wall once one is there.
export function tour(map, from, yaw, luck, { min = 225, max = 330, last = [64, 104], doubt = () => false } = {}) {
  const unsure = (points) => points.reduce((n, p) => n + (doubt(p) ? 1 : 0), 0) / Math.max(1, points.length)
  const away = map.from(from), pool = map.all().filter((s) => s.room >= 2 && flat(s, from) < sure && away(s.x, s.z) > 28 && away(s.x, s.z) < 78)
  const bear = (s) => heading(from, s)
  let best = null
  for (let t = 0; t < 9 && pool.length > 6; t++) {
    const n = 2 + (t % 2), start = luck.range(-Math.PI, Math.PI), spread = luck.range(0.9, 1.7), stops = []
    for (let i = 0; i < n; i++) {
      const want = start + (i - (n - 1) / 2) * spread, fits = pool.filter((s) => Math.abs(turn(bear(s) - want)) < 0.35)
      if (fits.length) stops.push(luck.pick(fits))
    }
    if (stops.length < 2) continue
    const points = [], stop = [from, ...stops, from]
    let ok = true
    for (let i = 1; i < stop.length && ok; i++) {
      const piece = map.path(stop[i - 1], stop[i])
      ok = piece.length > 1
      points.push(...(i > 1 ? piece.slice(1) : piece))
    }
    if (!ok) continue
    for (const way of [points, [...points].reverse()]) {
      const line = along(way), samples = Array.from({ length: Math.floor(line.length / 5) }, (_, i) => line.at(i * 5))
      let twice = 0
      for (let i = 0; i < samples.length; i++) for (let j = i + 5; j < samples.length; j++) if (i + samples.length - j > 5 && flat(samples[i], samples[j]) < 4) { twice++; break }
      const off = Math.max(0, min - line.length, line.length - max)
      const score = -off * 0.12 - unsure(samples) * 14 - (twice / Math.max(1, samples.length)) * 12 - (Math.abs(turn(line.at(3).yaw - yaw)) > 1.8 ? 2 : 0)
      if (!best || score > best.score) best = { way, line, score }
    }
  }
  let loop = best?.way
  if (!loop || along(loop).length < 60) {
    // Too few streets for a loop: up and down the longest one, as often as needed.
    const far = map.all().reduce((a, b) => (Number.isFinite(b.far) && away(b.x, b.z) < Infinity && away(b.x, b.z) > (a ? away(a.x, a.z) : 0) ? b : a), null)
    const go = far ? map.path(from, far) : []
    loop = go.length > 1 ? [...go, ...[...go].reverse().slice(1)] : [{ ...from }, { x: from.x, z: from.z - 12 }, { x: from.x + 0.5, z: from.z }]
    const once = loop
    while (along(loop).length < min && loop.length < 60) loop = [...loop, ...once.slice(1)]
  }
  // The last road ends in the open, after a straight stretch.
  const ends = luck.shuffle(map.all().filter((s) => s.room >= 3 && flat(s, from) < sure && away(s.x, s.z) >= last[0] && away(s.x, s.z) <= last[1] && !doubt(s))).slice(0, 18)
  if (ends.length < 6) ends.push(...luck.shuffle(map.all().filter((s) => s.room >= 3 && flat(s, from) < sure && away(s.x, s.z) >= last[0] && away(s.x, s.z) <= last[1])).slice(0, 12))
  let final = null
  for (const s of ends) {
    const points = map.path(from, s), way = along(points)
    if (points.length < 2) continue
    const score = s.room + (map.clear(way.at(way.length - 15), s, 1) ? 8 : 0) - overlapEnd(loop, s) - unsure(points) * 12 - unsure(points.slice(-9)) * 12
    if (!final || score > final.score) final = { points, score }
  }
  const end = final?.points ?? loop.slice(0, Math.max(2, loop.length >> 1))
  return { loop, end }
}
const overlapEnd = (loop, s) => (along(loop).project(s).gap < 6 ? 5 : 0)

// Free metres on each side of a road at one point, up to `most`.
export function sides(map, p, most = 5) {
  const probe = (s) => {
    let d = 1
    while (d < most && map.open(p.x + s * Math.cos(p.yaw) * (d + 0.5), p.z - s * Math.sin(p.yaw) * (d + 0.5))) d += 0.5
    return d
  }
  return { left: probe(-1), right: probe(1) }
}
export const beside = (p, right, ahead = 0) => ({ x: p.x + right * Math.cos(p.yaw) - ahead * Math.sin(p.yaw), z: p.z - right * Math.sin(p.yaw) - ahead * Math.cos(p.yaw), yaw: p.yaw })
// Moves a wish along the road to the straightest place nearby.
export function straight(way, s, slack = 4) {
  let best = s, bend = Infinity
  for (let d = -slack; d <= slack; d++) {
    const u = s + d
    if (u < 2 || u > way.length - 2) continue
    const k = Math.abs(turn(way.at(u + 3).yaw - way.at(u - 3).yaw)) + Math.abs(d) * 0.02
    if (k < bend) {
      bend = k
      best = u
    }
  }
  return best
}
// Around a wall nobody knew of. The marks of the road keep their value, so what waits
// further on does not move: only the pace changes in between, see rate.
export function detour(way, a, b, points) {
  const { at, project, rate } = way, by = along(points), k = by.length / (b - a)
  way.at = (s) => (s > a && s < b ? by.at((s - a) * k) : at(s))
  way.rate = (s) => (s >= a && s < b ? k : rate?.(s) ?? 1)
  way.project = (p) => {
    const old = project(p), other = by.project(p)
    return other.gap < old.gap || (old.s > a && old.s < b) ? { s: a + other.s / k, gap: other.gap } : old
  }
}
export { along, flat, turn, heading }
