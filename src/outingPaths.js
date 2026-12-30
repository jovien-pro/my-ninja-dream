import { V, clamp, sin, cos, mix } from './geo.js'

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const directions = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
  [1, 1],
  [-1, 1],
  [-1, -1],
  [1, -1],
]

// Search only the small neighbourhood of the two doors. Outdoor samples use
// the game's collision index, indoor ones the actual generated furniture.
function findPath(start, end, step, ground, budget) {
  function clear(a, b) {
    const n = Math.ceil(distance(a, b) / (step * 0.52))
    let y = a.y
    for (let i = 1; i <= n; i++) {
      const h = ground(mix(a.x, b.x, i / n), mix(a.z, b.z, i / n))
      if (!Number.isFinite(h) || Math.abs(h - y) > 0.34) return false
      y = h
    }
    return true
  }
  if (clear(start, end)) return [start, end]
  const queue = [],
    grid = new Map()
  function relax(i, j, prev, cost) {
    const key = i * 4096 + j
    let node = grid.get(key)
    if (!node) {
      const x = start.x + i * step,
        z = start.z + j * step,
        y = ground(x, z)
      node = { i, j, p: V(x, y, z), cost: Infinity }
      grid.set(key, node)
    }
    if (node.cost <= cost || !Number.isFinite(node.p.y)) return
    if (prev && !clear(prev.p, node.p)) return
    node.cost = cost
    node.prev = prev
    node.rank = cost + distance(node.p, end) * 1.12
    if (!node.queued) queue.push(node)
    node.queued = true
  }
  relax(0, 0, null, 0)
  while (queue.length && --budget > 0) {
    let low = 0
    for (let i = 1; i < queue.length; i++) if (queue[i].rank < queue[low].rank) low = i
    const here = queue[low]
    queue[low] = queue[queue.length - 1]
    queue.pop()
    here.queued = false
    if (distance(here.p, end) < step * 1.65 && clear(here.p, end)) {
      const points = [end]
      for (let node = here; node; node = node.prev) points.push(node.p)
      // Use long unobstructed stretches instead of zig-zagging between cells.
      const path = [start]
      for (let i = points.length - 1; i > 0; ) {
        let j = i - 1
        while (j > 0 && clear(points[i], points[j - 1])) j--
        if (distance(points[j], path.at(-1)) > 0.01) path.push(points[j])
        i = j
      }
      return path
    }
    for (const [a, b] of directions)
      relax(here.i + a, here.j + b, here, here.cost + step * (a && b ? Math.SQRT2 : 1))
  }
}

export function trail(points) {
  const edges = []
  let length = 0
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      span = a.distanceTo(b)
    if (span < 0.001) continue
    edges.push({
      a,
      b,
      start: length,
      end: length + span,
      yaw: Math.atan2(a.x - b.x, a.z - b.z),
      grade: (b.y - a.y) / span,
    })
    length += span
  }
  // Look into a bend before stepping around it. The feet stay on the
  // collision-checked path, even next to furniture and on stair landings.
  for (let i = 1; i < edges.length; i++) {
    const a = edges[i - 1], b = edges[i]
    const change = b.yaw - a.yaw
    a.out = b.in = {
      at: b.start, radius: Math.min(0.35, 0.48 * (a.end - a.start), 0.48 * (b.end - b.start)),
      start: a.yaw, turn: Math.atan2(sin(change), cos(change)),
    }
  }
  return {
    length,
    points,
    at(s, forward = true) {
      s = clamp(s, 0, length)
      const edge = edges.find((e) => e.end >= s) || edges.at(-1)
      const p = V().lerpVectors(edge.a, edge.b, (s - edge.start) / (edge.end - edge.start))
      const corner = s - edge.start < edge.end - s ? edge.in : edge.out
      let yaw = edge.yaw
      if (corner && Math.abs(s - corner.at) < corner.radius) {
        const u = 0.5 + (s - corner.at) / (2 * corner.radius)
        yaw = corner.start + corner.turn * u * u * (3 - 2 * u)
      }
      return { p, yaw: yaw + (forward ? 0 : Math.PI), grade: forward ? edge.grade : -edge.grade }
    },
  }
}

export function streetPath(sim, env, home, venue) {
  const ground = (x, z) => {
    const y = env.soil(x, z)
    const h = sim.floor(x, z, 0.31, y)
    if (!Number.isFinite(h) || Math.abs(h - y) > 0.8) return NaN
    if (env.leaf && Math.abs(z - 24) < 6.71 && Math.abs(x) < 148 && h < -0.3) return NaN
    return h
  }
  function porch(door) {
    for (const offset of [0.71, 1.05, 1.49, 1.94]) {
      const x = door.x + offset * sin(door.yaw),
        z = door.z + offset * cos(door.yaw)
      const y = ground(x, z)
      if (Number.isFinite(y) && Math.abs(y - door.y) < 0.89) return V(x, y, z)
    }
  }
  const a = porch(home),
    b = porch(venue)
  if (!a || !b || distance(a, b) < 2.1) return
  const path = findPath(a, b, 0.82, ground, 1450)
  if (path) return trail(path)
}

// Enter at the back of the vestibule. The upper bedroom uses the east
// flight in both directions. The last step onto the furniture is animated.
export function indoorPath(visit, item, lane) {
  const { room } = item
  const upstairs = room.floor === 1
  const points = [V(lane, 0, 11.44)]
  if (room.id === 'vestibule') points.push(V(lane, 0, 8.48))
  else if (upstairs) {
    points.push(
      V(lane, 0, 8.48),
      V(8, 0, 8.48),
      V(8, 0, 6),
      V(8, 5, -2),
      V(8, 5, -3.69),
      V(room.x, 5, -3.69),
      V(room.x, 5, -1.43),
    )
  } else points.push(V(lane, 0, 5.48))
  const start = points.at(-1)
  const blocks = visit.blocks.filter((b) => b.bottom < room.y + 1.79 && b.h > room.y)
  function ground(x, z) {
    if (Math.abs(x - room.x) > room.w - 0.45 || Math.abs(z - room.z) > room.d - 0.45) return NaN
    for (const o of blocks) if (Math.abs(x - o.x) < o.w + 0.29 && Math.abs(z - o.z) < o.d + 0.29) return NaN
    return room.y
  }
  const bed = item.type === 'sleep'
  const candidates = []
  for (const away of bed ? [1.24, 1.46, 1.7] : [0.75, 0.91, 1.1]) {
    for (let i = 0; i < 12; i++) {
      const a = item.yaw + (i * Math.PI) / 6
      const x = item.x + sin(a) * away,
        z = item.z + cos(a) * away
      if (!Number.isFinite(ground(x, z))) continue
      const p = V(x, room.y, z)
      const angle = bed ? Math.abs(cos(a - item.yaw)) : 1 - cos(a - item.yaw)
      candidates.push({ p, cost: away + angle * 0.49 + distance(start, p) * 0.25 })
    }
  }
  candidates.sort((a, b) => a.cost - b.cost)
  for (const { p } of candidates.slice(0, 5)) {
    const path = findPath(start, p, 0.31, ground, 1000)
    if (path) return trail([...points, ...path.slice(1)])
  }
}
