// Lays the siege out in any street: a bell, a long enough avenue in front of
// it, a barricade, a side street, places for traps and for allies.
import { along } from '../action/streets.js'

const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))

// A street followed metre by metre: `d` metres from the bell, `u` from -1 (left
// of someone walking to the bell) to 1. Heights are read once, so that sixty
// people can walk it every frame without asking the town anything.
const columns = 7
export function ribbon(path, floor, { widest = 6.5 } = {}) {
  const line = along(path), n = Math.max(2, Math.floor(line.length) + 1), step = line.length / (n - 1)
  const X = new Float64Array(n), Z = new Float64Array(n), F = new Float32Array(n), G = new Float32Array(n), W = new Float32Array(n * 2), H = new Float32Array(n * columns)
  let y = path[0].y
  for (let i = 0; i < n; i++) {
    const s = i * step, p = line.at(s), a = line.at(s - 2.5), b = line.at(s + 2.5), l = flat(a, b) || 1
    X[i] = p.x
    Z[i] = p.z
    // Towards the bell, at the start of the path.
    F[i] = (a.x - b.x) / l
    G[i] = (a.z - b.z) / l
    y = floor(p.x, p.z, y)
    for (const side of [-1, 1]) {
      let free = 0, h = y
      for (let r = 0.5; r <= widest + 0.8; r += 0.5) {
        const k = floor(p.x - G[i] * r * side, p.z + F[i] * r * side, h)
        if (!(Math.abs(k - h) < 0.55)) break
        h = k
        free = r
      }
      W[i * 2 + (side > 0 ? 1 : 0)] = clamp(free - 0.8, 0.3, widest)
    }
  }
  // A crowd does not hug every doorstep: keep the narrowest of the neighbours.
  const raw = W.slice()
  for (let i = 0; i < n; i++) for (const k of [0, 1]) for (const j of [-1, 1]) if (i + j >= 0 && i + j < n) W[i * 2 + k] = Math.min(W[i * 2 + k], raw[(i + j) * 2 + k] + 0.6)
  for (let i = 0; i < n; i++) {
    let h = floor(X[i], Z[i], (i ? H[(i - 1) * columns + 3] : path[0].y) + 0.3)
    for (const c of [3, 2, 1, 0, 4, 5, 6]) {
      const u = c / 3 - 1, r = u * W[i * 2 + (u > 0 ? 1 : 0)]
      if (c === 4) h = H[i * columns + 3]
      h = H[i * columns + c] = floor(X[i] - G[i] * r, Z[i] + F[i] * r, h + 0.3)
    }
  }
  const length = line.length
  return {
    length, path,
    // Writes into `out` when it is given: called for everybody, every frame.
    at(d, u = 0, out = {}) {
      const t = clamp(d, 0, length) / step, i = Math.min(n - 2, Math.floor(t)), k = t - i, v = clamp(u, -1, 1)
      const f = F[i] + (F[i + 1] - F[i]) * k, g = G[i] + (G[i + 1] - G[i]) * k, q = v > 0 ? 1 : 0
      const w = W[i * 2 + q] + (W[i * 2 + 2 + q] - W[i * 2 + q]) * k, r = v * w
      const c = (v + 1) * 3, a = Math.min(columns - 2, Math.floor(c)), m = c - a
      const low = H[i * columns + a] + (H[i * columns + a + 1] - H[i * columns + a]) * m
      const top = H[(i + 1) * columns + a] + (H[(i + 1) * columns + a + 1] - H[(i + 1) * columns + a]) * m
      out.x = X[i] + (X[i + 1] - X[i]) * k - g * r
      out.z = Z[i] + (Z[i + 1] - Z[i]) * k + f * r
      out.y = low + (top - low) * k
      out.yaw = Math.atan2(-f, -g)
      return out
    },
    // Metres of street on the left and on the right.
    width(d) {
      const i = clamp(Math.round(d / step), 0, n - 1)
      return { left: W[i * 2], right: W[i * 2 + 1], all: W[i * 2] + W[i * 2 + 1] }
    },
    // Where a point stands: d, u, and how far off the street it is. `near`
    // limits the search to a few metres around a known d.
    place(p, near = null, out = {}) {
      let best = 0, gap = Infinity
      const from = near === null ? 0 : clamp(Math.floor((near - 9) / step), 0, n - 1), to = near === null ? n - 1 : clamp(Math.ceil((near + 9) / step), 0, n - 1)
      for (let i = from; i <= to; i++) {
        const e = (p.x - X[i]) ** 2 + (p.z - Z[i]) ** 2
        if (e < gap) {
          gap = e
          best = i
        }
      }
      const dx = p.x - X[best], dz = p.z - Z[best], ahead = dx * F[best] + dz * G[best], side = -dx * G[best] + dz * F[best]
      const w = W[best * 2 + (side > 0 ? 1 : 0)]
      out.d = clamp(best * step - ahead, 0, length)
      out.u = side / w
      out.off = Math.max(0, Math.abs(side) - w)
      return out
    },
  }
}

// A yard, a ledge, a tiny island: no street at all. The siege still happens,
// along the straight line that stays level for longest.
function straight(bell, floor) {
  let best = null
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a)
    let y = bell.y, r = 0
    while (r < 40) {
      const h = floor(bell.x + x * (r + 1), bell.z + z * (r + 1), y)
      if (!(Math.abs(h - y) < 0.7)) break
      y = h
      r++
    }
    if (!best || r > best.r) best = { r, x, z }
  }
  const l = Math.max(24, best.r - 1)
  return { bell, path: [bell, { x: bell.x + best.x * l, y: bell.y, z: bell.z + best.z * l }] }
}

// The avenue: long, wide, as straight as the town allows.
function avenue(map, floor) {
  const all = map.all().filter((c) => c.far < 1e6)
  let squares = []
  for (const [reach, free] of [[26, 5], [30, 4], [34, 3], [40, 2], [60, 1], [1e6, 0]]) {
    const list = all.filter((c) => c.far <= reach && c.room >= free).sort((a, b) => b.room - a.room || a.far - b.far)
    for (const c of list) if (squares.length < 6 && squares.every((o) => flat(o, c) > 8)) squares.push(c)
    if (squares.length >= 4) break
  }
  let best = null
  for (const bell of squares) {
    const walk = map.from(bell), ends = []
    for (const c of all) {
      const far = walk(c.x, c.z), gap = flat(c, bell)
      if (far > 96 || far < 24 || c.room < 1) continue
      ends.push({ c, value: 1.1 * Math.min(c.room, 5) - 13 * (far / gap - 1) - 0.16 * Math.max(0, 76 - far) - 0.05 * Math.max(0, far - 80) })
    }
    ends.sort((a, b) => b.value - a.value)
    const tried = []
    for (const { c } of ends) {
      if (tried.length >= 3) break
      if (tried.some((o) => flat(o, c) < 14)) continue
      tried.push(c)
      const path = map.path(bell, c)
      if (path.length < 2) continue
      const line = along(path)
      let least = 9, sum = 0, count = 0
      for (let s = 3; s < line.length; s += 3) {
        const p = line.at(s), room = map.room(p.x, p.z)
        least = Math.min(least, room)
        sum += Math.min(room, 5)
        count++
      }
      const value = 1.5 * (sum / Math.max(1, count)) + 1.4 * Math.min(least, 3) + 0.5 * Math.min(bell.room, 6) - 14 * (line.length / flat(bell, c) - 1) - 0.2 * Math.max(0, 74 - line.length)
      if (!best || value > best.value) best = { value, bell, path }
    }
  }
  return best ?? straight(map.nearest(map.start.x, map.start.z) ?? map.start, floor)
}

// Another way to the bell, that does not cross the barricade.
function detour(map, floor, bell, road, wall) {
  const walk = map.from(bell), here = road.at(4), away = Math.atan2(here.x - bell.x, here.z - bell.z)
  let best = null
  for (const c of map.all()) {
    const far = walk(c.x, c.z)
    if (far < 28 || far > 46 || c.room < 2) continue
    const a = Math.atan2(c.x - bell.x, c.z - bell.z) - away, bend = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)))
    if (bend < 1) continue
    const value = Math.min(c.room, 4) + 1.4 * bend - 6 * (far / flat(c, bell) - 1)
    if (!best || value > best.value) best = { value, c }
  }
  if (!best) return null
  const path = map.path(bell, best.c)
  if (path.length < 2) return null
  const line = along(path)
  for (let s = 9; s < line.length; s += 2) {
    const p = line.at(s), on = road.place(p)
    if (on.off < 1 && on.d > wall - 3) return null
  }
  return ribbon(path, floor, { widest: 3 })
}

export function lay(map, floor) {
  const { bell, path } = avenue(map, floor), road = ribbon(path, floor)
  const { length } = road, line = Math.max(length * 0.72, Math.min(64, length - 15))
  const wall = clamp(line * 0.32, Math.min(7, line * 0.4), 20), k = clamp((line - wall) / 42, 0.3, 1)
  const at = (d, u) => ({ ...road.at(d, u), d, u })
  const slots = [6, 13, 20, 27, 34].map((m, i) => at(wall + m * k, i % 2 ? 0.25 : -0.25))
  slots.push(at(wall * 0.55, 0.1))
  const gate = at(wall, 0), side = detour(map, floor, bell, road, wall)
  // A roof over the barricade if there is one, else the wooden platform we build.
  const roof = map.roofs({ low: 2.6, high: 8, near: gate, within: 13 }).filter((r) => r.steep < 0.7).sort((a, b) => flat(a, gate) - flat(b, gate))[0] ?? null
  const foot = roof ? { x: roof.foot.x, y: roof.foot.y, z: roof.foot.z } : at(wall - 3.4 * k, 0.95)
  const face = road.at(6)
  return {
    road, side, line, wall, scale: k, slots, gate, roof,
    bell: { x: bell.x, y: road.at(0).y, z: bell.z, yaw: Math.atan2(bell.x - face.x, bell.z - face.z) },
    camp: at(line, 0),
    posts: {
      barricade: at(wall - 2.6 * k, -0.6),
      hauteur: { ...foot, top: roof ? { x: roof.x, y: roof.y, z: roof.z } : { x: foot.x, y: foot.y + 3.1, z: foot.z } },
      cloche: at(2.6, 0.75),
    },
    stands: [[0.62, -0.95], [0.62, 0.95], [0.38, -0.95], [0.38, 0.95]].map(([f, u]) => at(wall * f, u)),
    rally: [at(4.6, -0.85), at(5.8, -0.2), at(4.6, 0.75)],
    start: at(Math.min(8, wall * 0.45), 0),
  }
}
