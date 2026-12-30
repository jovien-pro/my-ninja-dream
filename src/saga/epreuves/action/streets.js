// Reads the real streets around the hero, so that a trial can be laid out in
// any town: where one can walk, how wide it is, which roofs overlook it.
// World metres throughout. Only depends on floor(x, z, y).
//   wet      (x, z, y) => true for a river bed or a pond: level and open, yet no street
//   trunks   [{ x, z }] trees that the ground does not know about, far from the hero
//   things   (x, z, y) => true where a lamp post, a bench or low branches stand in the way
const climb = 0.75
const around = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]

export function survey(floor, start, { radius = 100, cell = 2, wet = null, trunks = [], things = null } = {}) {
  const n = Math.ceil(radius / cell) * 2 + 1, half = (n - 1) / 2
  const cx = start.x, cz = start.z
  const heights = new Float32Array(n * n).fill(NaN), room = new Float32Array(n * n), away = new Float64Array(n * n).fill(Infinity)
  const at = (i, j) => j * n + i
  const X = (k) => cx + ((k % n) - half) * cell, Z = (k) => cz + (Math.floor(k / n) - half) * cell
  const index = (x, z) => {
    const i = Math.round((x - cx) / cell) + half, j = Math.round((z - cz) / cell) + half
    return i < 0 || j < 0 || i >= n || j >= n ? -1 : at(i, j)
  }
  const y0 = start.y ?? floor(cx, cz, 0)
  const bark = new Set()
  for (const t of trunks) {
    const k = index(t.x, t.z)
    if (k >= 0 && Math.hypot(X(k) - t.x, Z(k) - t.z) < 1.3) bark.add(k)
  }

  // Flood from the hero's feet: a cell belongs to the street when one can
  // step into it, without jumping, from a cell that already does.
  let order = []
  function flood(home, y) {
    const queue = [home]
    order = []
    heights[home] = y
    for (let q = 0; q < queue.length; q++) spread(queue, q)
  }
  function spread(queue, q) {
    const k = queue[q], i = k % n, j = (k - i) / n, y = heights[k]
    order.push(k)
    for (const [a, b] of around.slice(0, 4)) {
      const u = i + a, v = j + b
      if (u < 0 || v < 0 || u >= n || v >= n) continue
      const next = at(u, v)
      if (!Number.isNaN(heights[next])) continue
      if (Math.hypot(u - half, v - half) * cell > radius) continue
      const x = X(next), z = Z(next), middle = floor(x - (a * cell) / 2, z - (b * cell) / 2, y)
      if (!(Math.abs(middle - y) <= climb)) continue
      const h = floor(x, z, middle)
      if (!(Math.abs(h - middle) <= climb) || bark.has(next) || wet?.(x, z, h) || things?.(x, z, h)) continue
      heights[next] = h
      queue.push(next)
    }
  }
  flood(at(half, half), y0)
  // The hero may stand on a roof or a low wall: look for the street below,
  // lowest ground first, and keep the widest one.
  const small = (Math.PI * radius * radius) / (cell * cell) / 8
  if (order.length < small) {
    const tries = []
    for (let d = 4; d <= 32; d += 4) for (let i = 0; i < 12; i++) {
      const k = index(cx + d * Math.cos((i * Math.PI) / 6), cz + d * Math.sin((i * Math.PI) / 6))
      if (k >= 0) tries.push({ k, d, y: floor(X(k), Z(k), y0) })
    }
    tries.sort((a, b) => a.y + a.d * 0.05 - b.y - b.d * 0.05)
    let best = { order, heights: heights.slice() }
    for (const t of tries) {
      if (best.order.length >= small) break
      if (!Number.isFinite(t.y) || !Number.isNaN(best.heights[t.k]) || wet?.(X(t.k), Z(t.k), t.y)) continue
      heights.fill(NaN)
      flood(t.k, t.y)
      if (order.length > best.order.length) best = { order, heights: heights.slice() }
    }
    order = best.order
    heights.set(best.heights)
  }
  const open = (k) => k >= 0 && !Number.isNaN(heights[k])

  // Room around each cell: metres to the nearest wall, eave or drop.
  {
    let ring = order.filter((k) => {
      const i = k % n, j = (k - i) / n
      return around.some(([a, b]) => i + a < 0 || j + b < 0 || i + a >= n || j + b >= n || !open(at(i + a, j + b)))
    })
    for (const k of ring) room[k] = cell / 2
    while (ring.length) {
      const next = []
      for (const k of ring) {
        const i = k % n, j = (k - i) / n
        for (const [a, b] of around) {
          if (i + a < 0 || j + b < 0 || i + a >= n || j + b >= n) continue
          const m = at(i + a, j + b)
          if (open(m) && !room[m]) {
            room[m] = room[k] + cell
            next.push(m)
          }
        }
      }
      ring = next
    }
  }

  // Walking distances from a point, wide streets preferred.
  // Doubles: a rounded distance would look stale and close whole streets.
  function field(from, out = new Float64Array(n * n)) {
    out.fill(Infinity)
    const k0 = nearest(from.x, from.z)
    if (k0 < 0) return out
    const heap = [[0, k0]]
    out[k0] = 0
    const push = (e) => {
      let i = heap.push(e) - 1
      while (i) {
        const p = (i - 1) >> 1
        if (heap[p][0] <= heap[i][0]) break
        ;[heap[p], heap[i]] = [heap[i], heap[p]]
        i = p
      }
    }
    const pop = () => {
      const top = heap[0], last = heap.pop()
      if (heap.length) {
        heap[0] = last
        for (let i = 0; ;) {
          let s = 2 * i + 1
          if (s >= heap.length) break
          if (s + 1 < heap.length && heap[s + 1][0] < heap[s][0]) s++
          if (heap[i][0] <= heap[s][0]) break
          ;[heap[s], heap[i]] = [heap[i], heap[s]]
          i = s
        }
      }
      return top
    }
    while (heap.length) {
      const [d, k] = pop()
      if (d > out[k]) continue
      const i = k % n, j = (k - i) / n
      for (const [a, b] of around) {
        const u = i + a, v = j + b
        if (u < 0 || v < 0 || u >= n || v >= n) continue
        const m = at(u, v)
        if (!open(m) || (a && b && (!open(at(i + a, j)) || !open(at(i, j + b))))) continue
        if (Math.abs(heights[m] - heights[k]) > climb * 2) continue
        const cost = d + Math.hypot(a, b) * cell * (room[m] < cell ? 2.2 : room[m] < cell * 2 ? 1.25 : 1)
        if (cost < out[m]) {
          out[m] = cost
          push([cost, m])
        }
      }
    }
    return out
  }
  function nearest(x, z, clear = 0) {
    const k = index(x, z)
    if (open(k) && room[k] >= clear) return k
    let best = -1, gap = Infinity
    for (const m of order) {
      if (room[m] < clear) continue
      const d = (X(m) - x) ** 2 + (Z(m) - z) ** 2
      if (d < gap) {
        gap = d
        best = m
      }
    }
    return best
  }
  field({ x: cx, z: cz }, away)

  // True when one can walk straight from a to b.
  function clear(a, b, margin = 0) {
    const d = Math.hypot(b.x - a.x, b.z - a.z), steps = Math.max(1, Math.ceil(d / (cell / 2)))
    for (let i = 0; i <= steps; i++) {
      const k = index(a.x + ((b.x - a.x) * i) / steps, a.z + ((b.z - a.z) * i) / steps)
      if (!open(k) || room[k] < margin) return false
    }
    return true
  }
  const spot = (k) => ({ x: X(k), z: Z(k), y: heights[k], room: room[k], far: away[k] })

  // A route on foot, straightened wherever the street allows it.
  function path(from, to) {
    const goal = nearest(to.x, to.z), out = field(from)
    if (goal < 0 || out[goal] === Infinity) return []
    const raw = [goal]
    for (let k = goal; out[k] > 0;) {
      const i = k % n, j = (k - i) / n
      let best = k
      for (const [a, b] of around) {
        const u = i + a, v = j + b
        if (u < 0 || v < 0 || u >= n || v >= n) continue
        const m = at(u, v)
        if (a && b && (!open(at(i + a, j)) || !open(at(i, j + b)))) continue
        if (out[m] < out[best]) best = m
      }
      if (best === k) break
      raw.push((k = best))
    }
    raw.reverse()
    const line = [spot(raw[0])]
    for (let i = 0; i < raw.length - 1;) {
      let j = i + 1
      while (j + 1 < raw.length && j - i < 24 && clear(spot(raw[i]), spot(raw[j + 1]), Math.min(room[raw[i]], room[raw[j + 1]], cell))) j++
      line.push(spot(raw[j]))
      i = j
    }
    return line
  }

  // Street places, spread out. Same dice, same places.
  //   far: [min, max] walking metres from the start   room: free metres around
  function spots(count, dice, { far = [10, radius], room: free = 2, spread = 12, avoid = [], score = null } = {}) {
    const list = order.filter((k) => away[k] >= far[0] && away[k] <= far[1] && room[k] >= free).map(spot)
    const out = []
    let gap = spread
    while (out.length < count && list.length && gap > 1) {
      const fits = list.filter((s) => [...out, ...avoid].every((o) => Math.hypot(o.x - s.x, o.z - s.z) >= gap))
      if (!fits.length) {
        gap *= 0.8
        continue
      }
      if (score) out.push(fits.reduce((a, b) => (score(b, out) > score(a, out) ? b : a)))
      else out.push(dice.pick(fits))
    }
    return out
  }

  // Roofs one can stand on, seen from the street: x, y, z and height above it.
  let tops = null
  function roofs({ low = 3, high = 14, near = null, within = radius } = {}) {
    if (!tops) {
      tops = []
      const seen = new Set()
      for (const k of order) {
        if (room[k] > cell * 1.6) continue
        const i = k % n, j = (k - i) / n
        for (const [a, b] of around) for (const reach of [2, 3, 4]) {
          const u = i + a * reach, v = j + b * reach
          if (u < 0 || v < 0 || u >= n || v >= n) continue
          const m = at(u, v)
          if (seen.has(m) || open(m)) continue
          seen.add(m)
          const x = X(m), z = Z(m), y = floor(x, z, heights[k])
          const rise = y - heights[k]
          if (!(rise > 2.4 && rise < 40)) continue
          // Flat enough to stand on, and nothing overhead at that level.
          let steep = 0
          for (const [c, d] of around.slice(0, 4)) steep = Math.max(steep, Math.abs(floor(x + c * 0.9, z + d * 0.9, y) - y))
          if (steep > 1.1 || Math.abs(floor(x, z, y) - y) > 0.05) continue
          tops.push({ x, y, z, rise, far: away[k], steep, foot: spot(k) })
        }
      }
    }
    return tops.filter((r) => r.rise >= low && r.rise <= high && (!near || Math.hypot(r.x - near.x, r.z - near.z) <= within))
  }

  return {
    radius, cell, start: { x: cx, y: y0, z: cz },
    // Where the hero can set foot in the street: under them, or close by.
    get gate() { return spot(nearest(cx, cz)) },
    size: order.length,
    open: (x, z) => open(index(x, z)),
    room: (x, z) => { const k = index(x, z); return open(k) ? room[k] : 0 },
    height: (x, z) => { const k = index(x, z); return open(k) ? heights[k] : NaN },
    away: (x, z) => { const k = index(x, z); return open(k) ? away[k] : Infinity },
    nearest: (x, z, free = 0) => { const k = nearest(x, z, free); return k < 0 ? null : spot(k) },
    // Reusable distances from a point: d(x, z) in walking metres.
    from(p) {
      const out = field(p)
      return (x, z) => { const k = index(x, z); return open(k) ? out[k] : Infinity }
    },
    all: () => order.map(spot),
    clear, path, spots, roofs,
  }
}

// Length of a path, and a point somewhere along it.
export function along(path) {
  const marks = [0]
  for (let i = 1; i < path.length; i++) marks.push(marks[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].z - path[i - 1].z))
  const length = marks[marks.length - 1] || 0
  return {
    length,
    at(s) {
      const d = Math.min(length, Math.max(0, s))
      let i = 1
      while (i < path.length - 1 && marks[i] < d) i++
      const a = path[i - 1] ?? path[0], b = path[i] ?? a, t = marks[i] > marks[i - 1] ? (d - marks[i - 1]) / (marks[i] - marks[i - 1]) : 0
      return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, yaw: Math.atan2(a.x - b.x, a.z - b.z) }
    },
    // Closest progress on the path to a point, and how far off it is.
    project(p) {
      let best = 0, gap = Infinity
      for (let i = 1; i < path.length; i++) {
        const a = path[i - 1], b = path[i], dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz || 1
        const t = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.z - a.z) * dz) / l))
        const d = Math.hypot(a.x + dx * t - p.x, a.z + dz * t - p.z)
        if (d < gap) {
          gap = d
          best = marks[i - 1] + Math.sqrt(l) * t
        }
      }
      return { s: best, gap }
    },
  }
}
