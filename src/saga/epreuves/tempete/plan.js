import { along } from '../action/streets.js'

// Lays the storm out on whatever streets the hero is in. Reads st.map only:
// no mesh here, so a test can draw the same plans.
const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const around = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]

// Height of the water bed: the street, smoothed so that steps and slopes
// become one sheet of water. bed(x, z) is defined everywhere.
//   mirror: height of the water that is already there. In the canals of Kiri and Ame the
//   flood starts just under it, or its troughs would open on a second, calmer water.
export function bedOf(map, mirror = -1) {
  const { cell, start } = map, half = Math.ceil(map.radius / cell), n = half * 2 + 1
  let h = new Float64Array(n * n).fill(NaN)
  const edge = new Float32Array(n * n), at = (i, j) => j * n + i
  for (const s of map.all()) {
    const k = at(Math.round((s.x - start.x) / cell) + half, Math.round((s.z - start.z) / cell) + half)
    h[k] = mirror >= 0 && mirror < 0.1 ? Math.max(s.y, mirror - 0.25) : s.y
    edge[k] = s.room
  }
  const spread = (grow) => {
    const out = new Float64Array(h)
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = at(i, j), known = !Number.isNaN(h[k])
      if (known === grow) continue
      let sum = known ? h[k] : 0, count = known ? 1 : 0
      for (const [a, b] of around) {
        const u = i + a, v = j + b
        if (u < 0 || v < 0 || u >= n || v >= n || Number.isNaN(h[at(u, v)])) continue
        sum += h[at(u, v)]
        count++
      }
      if (count) out[k] = sum / count
    }
    h = out
  }
  spread(true)
  spread(true)
  for (let i = 0; i < 3; i++) spread(false)
  const read = (i, j) => (i < 0 || j < 0 || i >= n || j >= n ? NaN : h[at(i, j)])
  function bed(x, z) {
    const u = (x - start.x) / cell + half, v = (z - start.z) / cell + half
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j
    let sum = 0, weight = 0
    for (const [p, q, w] of [[i, j, (1 - a) * (1 - b)], [i + 1, j, a * (1 - b)], [i, j + 1, (1 - a) * b], [i + 1, j + 1, a * b]]) {
      const y = read(p, q)
      if (Number.isNaN(y)) continue
      sum += y * (w + 1e-6)
      weight += w + 1e-6
    }
    if (weight) return sum / weight
    return map.nearest(x, z)?.y ?? start.y
  }
  return { bed, n, half, cell, height: read, edge: (i, j) => edge[at(i, j)] }
}

// Walks down a field of distances: the way from `goal` back to its source.
function descend(map, d, goal) {
  const line = [goal]
  let p = goal
  for (let i = 0; i < 400; i++) {
    const here = d(p.x, p.z)
    if (!(here > 0)) break
    let best = null, low = here
    for (const [a, b] of around) {
      const x = p.x + a * map.cell, z = p.z + b * map.cell
      if (a && b && (!map.open(p.x + a * map.cell, p.z) || !map.open(p.x, p.z + b * map.cell))) continue
      const v = d(x, z)
      if (v < low) {
        low = v
        best = { x, z }
      }
    }
    if (!best) break
    line.push((p = best))
  }
  return line.reverse()
}
// One point per metre.
function resample(line, step = 1) {
  const road = along(line), n = Math.max(1, Math.round(road.length / step))
  return Array.from({ length: n + 1 }, (_, i) => {
    const { x, z } = road.at((i / n) * road.length)
    return { x, z }
  })
}
// A boat does not turn at right angles: pull the line towards the middle of
// the street and round it off, without ever leaving the street.
function relax(map, line, rounds = 50) {
  const room = (x, z) => map.room(x, z)
  for (let r = 0; r < rounds; r++) for (let i = 1; i < line.length - 1; i++) {
    const p = line[i], a = line[Math.max(0, i - 3)], b = line[Math.min(line.length - 1, i + 3)]
    let x = p.x + 0.3 * ((a.x + b.x) / 2 - p.x), z = p.z + 0.3 * ((a.z + b.z) / 2 - p.z)
    const gx = room(x + 2, z) - room(x - 2, z), gz = room(x, z + 2) - room(x, z - 2), g = Math.hypot(gx, gz)
    if (g > 0) {
      x += (gx / g) * 0.16
      z += (gz / g) * 0.16
    }
    if (room(x, z) >= Math.min(2, room(p.x, p.z))) {
      p.x = x
      p.z = z
    }
  }
  return line
}

// A dead end would send the raft back up its own wake: cut the there-and-back.
function joint(line, way) {
  let end = line.length - 1, first = 0, most = 0
  for (let i = Math.max(0, line.length - 60); i < line.length; i++) for (let j = 0; j < Math.min(60, way.length - 4); j++) {
    const cut = line.length - 1 - i + j
    if (cut > most && gap(line[i], way[j]) < 2.9) {
      most = cut
      end = i
      first = j
    }
  }
  return [end, first]
}

// The river of the second phase: a long way through the widest streets, down
// rather than up, never straight back where it came from.
function course(map, luck, from, length) {
  const start = map.nearest(from.x, from.z, 3) ?? map.nearest(from.x, from.z)
  const places = map.all().filter((s) => s.room >= 3 && Number.isFinite(s.far) && s.far < map.radius * 0.92)
  const pool = places.length > 12 ? places : map.all().filter((s) => Number.isFinite(s.far))
  let here = start, line = [{ x: start.x, z: start.z }], total = 0
  const seen = new Map(), mark = (p) => `${Math.round(p.x / 6)}|${Math.round(p.z / 6)}`
  for (let leg = 0; leg < 14 && total < length; leg++) {
    const d = map.from(here)
    let best = null
    for (let i = 0; i < 70 && (i < 26 || !best); i++) {
      const goal = luck.pick(pool), far = d(goal.x, goal.z)
      if (!(far > (i < 26 ? 34 : 14) && far < (i < 26 ? 150 : 400))) continue
      const all = descend(map, d, goal)
      if (all.length < 6) continue
      const [end, first] = joint(line, all), way = all.slice(first), lost = line.length - 1 - end
      // Undoing what was drawn before is not progress.
      if (i < 50 && way.length - lost < 9) continue
      const tip = line[end], tail = line[Math.max(0, end - 5)], head = way[Math.min(way.length - 1, 5)]
      const u = [tip.x - tail.x, tip.z - tail.z], v = [head.x - way[0].x, head.z - way[0].z]
      const back = end > 4 ? (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v) || 1) : 1
      let wide = 0, again = 0, climb = 0
      for (let k = 0; k < way.length; k++) {
        const room = map.room(way[k].x, way[k].z)
        // A raft wedged between two walls steers nothing.
        wide += Math.min(7, room) - (room < 4 ? 5 : 0)
        again += seen.get(mark(way[k])) ?? 0
        if (k) climb += Math.max(0, map.height(way[k].x, way[k].z) - map.height(way[k - 1].x, way[k - 1].z))
      }
      const score = wide / way.length - (3 * again) / way.length - climb * 0.35 + Math.min(far, 90) / 45 - lost * 0.3 + (back < -0.35 ? -12 : back)
      if (!best || score > best.score) best = { score, way, end }
    }
    if (!best) break
    for (const p of best.way) seen.set(mark(p), (seen.get(mark(p)) ?? 0) + 1)
    line = line.slice(0, best.end + 1).concat(best.way.map((p) => ({ x: p.x, z: p.z })))
    here = best.way[best.way.length - 1]
    total = along(line).length
  }
  const points = relax(map, resample(line.length > 1 ? line : [line[0], { x: line[0].x + 0.5, z: line[0].z }]))
  const road = along(points)
  // Which way it goes, and how much water there is on each side.
  const steps = Math.max(1, Math.floor(road.length)), rows = []
  for (let s = 0; s <= steps; s++) {
    const p = road.at(s), a = road.at(s - 3), b = road.at(s + 3)
    const yaw = Math.atan2(a.x - b.x, a.z - b.z), rx = Math.cos(yaw), rz = -Math.sin(yaw)
    const reach = (side) => {
      let w = 0
      while (w < 9 && map.open(p.x + rx * side * (w + 0.5), p.z + rz * side * (w + 0.5))) w += 0.5
      return w
    }
    rows.push({ x: p.x, z: p.z, yaw, left: reach(-1), right: reach(1) })
  }
  const soft = (key) => rows.map((_, i) => {
    let low = Infinity
    for (let k = -3; k <= 3; k++) low = Math.min(low, rows[Math.min(rows.length - 1, Math.max(0, i + k))][key])
    return low
  })
  const left = soft('left'), right = soft('right')
  const turnTo = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t
  return {
    length: steps,
    // Where the middle of the street is at s, and how far the raft may stray.
    at(s) {
      const k = Math.min(steps, Math.max(0, s)), i = Math.min(steps - 1, Math.floor(k)), t = k - i
      const a = rows[i], b = rows[i + 1] ?? a, hull = 1.7
      const mix = (u, v) => u + (v - u) * t
      return {
        x: mix(a.x, b.x), z: mix(a.z, b.z), yaw: turnTo(a.yaw, b.yaw, t),
        left: Math.max(0, mix(left[i], left[i + 1] ?? left[i]) - hull), right: Math.max(0, mix(right[i], right[i + 1] ?? right[i]) - hull),
      }
    },
  }
}

// Some draws end in a dead end or in alleys: keep the best of a few.
export function river(map, luck, from, length = 470) {
  let best = null
  for (let i = 0; i < 5 && !(best?.length > 420 && best.wide > 0.55 && best.bend < 1.8); i++) {
    const way = course(map, luck, from, length)
    let open = 0, bend = 0
    for (let s = 0; s <= way.length; s += 3) {
      const { left, right, yaw } = way.at(s), d = way.at(s + 4).yaw - yaw
      if (left + right > 3) open += 3
      bend = Math.max(bend, Math.abs(Math.atan2(Math.sin(d), Math.cos(d))))
    }
    way.bend = bend
    way.wide = open / Math.max(1, way.length)
    way.worth = Math.min(1, way.length / 420) + way.wide - 0.5 * Math.max(0, bend - 1.5)
    if (!best || way.worth > best.worth) best = way
  }
  return best
}

// Mooring posts around the raft, far enough to have to run.
export function moorings(map, luck, hero, count = 5) {
  const near = map.spots(1, luck, { far: [5, 20], room: 4, spread: 2 })[0] ?? map.spots(1, luck, { far: [2, 40], room: 2, spread: 2 })[0] ?? map.nearest(hero.x, hero.z)
  let others = []
  for (const far of [[10, 34], [6, 50], [2, 90]]) {
    others = map.spots(count - 1, luck, { far, room: 2, spread: 14, avoid: [near] })
    if (others.length >= count - 1) break
  }
  return [near, ...others].map((p) => ({ ...p, side: roomiest(map, p) }))
}
// Direction in which there is the most room for what is tied to a post.
function roomiest(map, p) {
  let best = { x: 0, z: 1 }, most = -1
  for (const [a, b] of around) {
    const l = Math.hypot(a, b), x = a / l, z = b / l
    const free = map.room(p.x + x * 2.6, p.z + z * 2.6) + map.room(p.x + x * 4, p.z + z * 4)
    if (free > most) {
      most = free
      best = { x, z }
    }
  }
  return best
}

// Three voices in the dark: the good one far away, two others on the road.
export function voices(map, luck) {
  let truth = null
  for (const far of [[62, 96], [45, 110], [20, 140], [6, 200]]) {
    truth = map.spots(1, luck, { far, room: 2, spread: 2 })[0]
    if (truth) break
  }
  truth ??= map.nearest(map.start.x, map.start.z)
  let others = []
  for (const [far, apart] of [[[30, 66], 30], [[22, 90], 20], [[8, 150], 10], [[2, 200], 4]]) {
    others = map.spots(2, luck, { far, room: 1, spread: apart, avoid: [truth, map.start] })
    if (others.length === 2 && others.every((o) => gap(o, truth) > apart * 0.7)) break
  }
  while (others.length < 2) others.push(map.nearest(truth.x + 4 * others.length + 3, truth.z) ?? truth)
  return { truth, bird: others[0], barrel: others[1] }
}
// Posts to hold on to, on the sides of the streets one will use.
export function posts(map, luck, roads, { every = 12, limit = 26 } = {}) {
  const out = []
  for (const road of roads) {
    const way = along(road)
    for (let s = 6; s < way.length && out.length < limit; s += every) {
      const p = way.at(s), side = luck.chance(0.5) ? 1 : -1, x = Math.cos(p.yaw), z = -Math.sin(p.yaw)
      const put = [side * 1.6, -side * 1.6, side * 0.8, 0].map((w) => ({ x: p.x + x * w, z: p.z + z * w })).find((q) => map.open(q.x, q.z))
      if (put && out.every((o) => gap(o, put) > every * 0.62)) out.push({ ...put, y: map.height(put.x, put.z) })
    }
  }
  return out
}
// The way home: never the short one. Returns the places to go through, the
// last one being `home`, and the road that links them.
export function homeward(map, luck, from, home, length = 260) {
  const a = map.nearest(from.x, from.z), z = map.nearest(home.x, home.z)
  const d0 = map.from(a), d1 = map.from(z)
  const fits = map.all().filter((s) => s.room >= 2 && Number.isFinite(d0(s.x, s.z)) && s.far < map.radius)
  let best = null
  for (let i = 0; i < 60 && fits.length > 1; i++) {
    const u = luck.pick(fits), v = luck.pick(fits)
    if (gap(u, v) < 16) continue
    const one = d0(u.x, u.z), three = d1(v.x, v.z)
    if (one < 26 || three < 34 || one > 110 || three > 120) continue
    const score = -Math.abs(one + gap(u, v) * 1.25 + three - length) - Math.abs(one - three) * 0.2
    if (!best || score > best.score) best = { score, u, v }
  }
  const stops = best ? [best.u, best.v, z] : [z]
  const roads = []
  let p = a
  for (const s of stops) {
    const way = map.path(p, s)
    roads.push(way.length > 1 ? way : [p, s])
    p = s
  }
  return { stops, roads }
}
// Something solid just upwind: the wind passes over.
export function sheltered(floor, p, wind) {
  for (const d of [0.9, 1.6, 2.4]) if (floor(p.x - wind.x * d, p.z - wind.z * d, p.y) > p.y + 1.5) return true
  return false
}
