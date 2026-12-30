import { dice } from '../ruse/hasard.js'
import { flight, mirror, relay, spread } from './regles.js'

// Finds room for the carillon in a street nobody designed for it. Heights are
// read once, where they are needed, and kept. After that, everything is arithmetic.
const forward = (a) => ({ x: -Math.sin(a), z: -Math.cos(a) })
const rightward = (a) => ({ x: Math.cos(a), z: -Math.sin(a) })
export const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const walk = (p, yaw, ahead, side = 0) => {
  const f = forward(yaw), r = rightward(yaw)
  return { x: p.x + f.x * ahead + r.x * side, z: p.z + f.z * ahead + r.z * side }
}
export const along = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k })

// Two readings a metre: a lamp post or a trunk is enough to stop a runner.
const fine = 2
export function ground(floor, centre, half = 42) {
  const n = 2 * half * fine + 1, x0 = Math.round(centre.x) - half, z0 = Math.round(centre.z) - half, h = new Float32Array(n * n).fill(NaN), tops = h.slice()
  const once = (table, make) => (i, j) => {
    if (i < 0 || j < 0 || i >= n || j >= n) return 99
    const c = j * n + i
    return Number.isNaN(table[c]) ? (table[c] = make(i, j)) : table[c]
  }
  const cell = once(h, (i, j) => floor(x0 + i / fine, z0 + j / fine))
  // Eaves reach further than walls: what may hide something is one metre wider.
  const eaves = once(tops, (i, j) => {
    let top = -99
    for (let v = -fine; v <= fine; v++) for (let u = -fine; u <= fine; u++) top = Math.max(top, cell(i + u, j + v))
    return top
  })
  const index = (x, z) => [Math.round((x - x0) * fine), Math.round((z - z0) * fine)]
  const at = (x, z) => cell(...index(x, z))
  const g = {
    at,
    // Everything around a point, before our own posts stand there.
    learn(p, r) {
      for (let x = -r; x <= r; x += 1 / fine) for (let z = -r; z <= r; z += 1 / fine) at(p.x + x, p.z + z)
    },
    // Something large now stands here: nothing else may.
    block(p, r) {
      for (let x = -r; x <= r; x += 1 / fine) for (let z = -r; z <= r; z += 1 / fine) if (Math.hypot(x, z) <= r) {
        const [i, j] = index(p.x + x, p.z + z)
        if (i >= 0 && j >= 0 && i < n && j < n) h[j * n + i] = 99
      }
      tops.fill(NaN)
    },
    // Smooth height for things drawn on the ground. A wall keeps its foot sharp.
    soft(x, z, near) {
      const X = (x - x0) * fine, Z = (z - z0) * fine, i = Math.floor(X), j = Math.floor(Z), u = X - i, v = Z - j
      const [a, b, c, d] = [cell(i, j), cell(i + 1, j), cell(i, j + 1), cell(i + 1, j + 1)].map((q) => (Math.abs(q - near) < 0.8 ? q : near))
      return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v
    },
    // Is the disc flat and empty?
    free(p, r, y) {
      if (Math.abs(at(p.x, p.z) - y) > 0.3) return false
      for (let i = 0; i < 8; i++) if (Math.abs(at(p.x + r * Math.sin(i * 0.785), p.z + r * Math.cos(i * 0.785)) - y) > 0.3) return false
      return true
    },
    clear(a, b, y, slack = 0.45) {
      const steps = Math.ceil(gap(a, b) * fine)
      for (let i = 0; i <= steps; i++) {
        const p = along(a, b, i / steps)
        if (Math.abs(at(p.x, p.z) - y) > slack) return false
      }
      return true
    },
    // Nothing taller than the line of sight between the camera and a point.
    sees(from, to) {
      const steps = Math.ceil(gap(from, to) / 0.9)
      for (let i = 0; i < steps; i++) {
        const k = i / steps, p = along(from, to, k), [u, v] = index(p.x, p.z), wide = steps - i > 2
        if ((wide ? eaves : cell)(u, v) > from.y + (to.y - from.y) * k - 0.25) return false
      }
      return true
    },
  }
  return g
}

// The conductor's view: behind the stone and above it.
export function podium(stone, yaw, y, tall = 0, k = 1) {
  const back = walk(stone, yaw, -10.2 * k - 0.9 * tall, 0.2), look = walk(stone, yaw, 4.7 * k, 0.1)
  return { from: { ...back, y: y + 8 * k + 0.1 * tall }, to: { ...look, y: y + 1.2 + 0.55 * tall }, fov: tall ? 60 : 54 }
}
// Position on the screen, -1 to 1, for a screen barely wider than 16:10.
function onScreen({ from, to, fov }, p) {
  const v = (a, b) => [a.x - b.x, a.y - b.y, a.z - b.z], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  const unit = (a) => a.map((q) => q / Math.hypot(...a))
  const f = unit(v(to, from)), r = unit([-f[2], 0, f[0]]), u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
  const d = v(p, from), deep = dot(d, f), t = Math.tan((fov * Math.PI) / 360)
  return deep < 0.5 ? [9, 9] : [dot(d, r) / deep / t / 1.55, dot(d, u) / deep / t]
}
const shows = (view, p, wide = 0.88) => {
  const [x, y] = onScreen(view, p)
  return Math.abs(x) < wide && y > -0.8 && y < 0.56
}

const wish = [-56, -19, 21, 57].map((d) => (d * Math.PI) / 180)
// The stone, the direction of play and the four bells.
export function settle(g, at, deal, seed, street = null) {
  const order = dice(seed).shuffle([0, 1, 2, 3]), { beats, sky } = deal
  const tall = sky.heights ? 7 : 0, radius = beats.map((n) => n * 2.4)
  let best = { score: -1e9 }
  const spots = []
  for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) if (Math.hypot(i, j) <= 8.2) spots.push({ x: at.x + i * 2.8, z: at.z + j * 2.8, far: Math.hypot(i, j) * 2.8 })
  spots.sort((a, b) => a.far - b.far)
  search: for (const k of [1, 0.86, 0.72]) for (const stone of spots) {
    if (best.score > 3.3 - stone.far * 0.03 - (1 - k) * 4) break
    const y = g.at(stone.x, stone.z)
    // On the street, never on a roof.
    if (!g.free(stone, 2.6, y) || (street !== null && Math.abs(y - street) > 1.2)) continue
    for (let turn = 0; turn < 16; turn++) {
      const yaw = at.yaw + Math.PI + (turn % 2 ? 1 : -1) * Math.ceil(turn / 2) * (Math.PI / 8), view = podium(stone, yaw, y, tall, k)
      if (!g.sees(view.from, { ...stone, y: y + 1 }) || !g.free(walk(stone, yaw, -0.6, -2), 0.9, y)) continue
      let score = -stone.far * 0.03 - (1 - k) * 4 - turn * 0.012
      const bells = []
      for (const i of [...order].sort((a, b) => beats[b] - beats[a])) {
        const mine = wish[order.indexOf(i)] * (1 - 0.05 * (beats[i] - 2))
        let win = null
        for (let n = 0; n < 25; n++) {
          const angle = mine + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 0.11, p = walk(stone, yaw - angle, radius[i] * k), high = sky.heights ? sky.heights[beats[i] - 2] * k : 0
          if (Math.abs(angle) > 1.45 || bells.some((o) => gap(o.p, p) < 4 || Math.abs(o.angle - angle) < 0.36)) continue
          if (!g.free(p, 1.2, y) || !g.clear(stone, p, y) || !shows(view, { ...p, y: y + 1.6 + high }) || !g.sees(view.from, { ...p, y: y + 1.7 + high })) continue
          win = { i, p, angle, h: high, score: 1 - Math.abs(angle - mine) * 0.35 }
          break
        }
        if (!win) {
          score -= 4
          break
        }
        score += win.score
        bells.push(win)
      }
      if (bells.length === 4 && score > best.score) {
        best = { score, stone: { x: stone.x, z: stone.z }, y, yaw, k, view, bells: bells.sort((a, b) => a.i - b.i).map(({ p, h }) => ({ ...p, h })), order: [...bells].sort((a, b) => a.angle - b.angle).map((b) => b.i) }
        if (score > 3.75) break search
      }
    }
  }
  // Nothing fits: play anyway, on the spot, with the ideal fan.
  if (!best.stone) {
    const yaw = at.yaw + Math.PI, stone = { x: at.x, z: at.z }, y = g.at(at.x, at.z), k = 0.72
    best = {
      score: -9, stone, y, yaw, k, view: podium(stone, yaw, y, tall, k), order,
      bells: beats.map((n, i) => ({ ...walk(stone, yaw - wish[order.indexOf(i)], radius[i] * k), h: sky.heights ? sky.heights[n - 2] * k : 0 })),
    }
  }
  return { ...best, tall }
}

// The wind of the day: across the set, and never such that two sounds become twins.
export function blow(set, sky, gust, turn = 0) {
  let best = null
  for (let i = 0; i < 16; i++) {
    const a = set.yaw + (i * Math.PI) / 8, f = forward(a), wind = { x: f.x * gust * set.k, z: f.z * gust * set.k }
    const times = set.bells.map((b) => flight(b, set.stone, { ...sky, wind })), still = set.bells.map((b) => flight(b, set.stone, { ...sky, wind: { x: 0, z: 0 } }))
    // One bell must gain from it while another waits.
    const off = times.map((t, k) => t - still[k])
    const score = Math.min(0.75, spread(times)) * 6 + Math.min(1.5, Math.max(...off)) + Math.min(0.6, -Math.min(...off)) * 4 - (turn && best0(turn, wind) > 0.3 ? 3 : 0)
    if (!best || score > best.score) best = { score, wind }
  }
  return best.wind
}
const best0 = (old, wind) => (old.x * wind.x + old.z * wind.z) / (Math.hypot(old.x, old.z) * Math.hypot(wind.x, wind.z))

// Another place for the stone, in the same view, from which every bell has a new delay.
export function elsewhere(g, set, sky) {
  const before = set.bells.map((b) => flight(b, set.stone, sky)), ropes = walk(set.stone, set.yaw, -1.6, -2.35)
  let best = null
  for (const far of [5, 4.4, 3.8, 3.2, 2.6]) for (let i = 0; i < 24; i++) {
    const stone = walk(set.stone, set.yaw + (i * Math.PI) / 12, far * set.k)
    if (!g.free(stone, 1.6, set.y) || !g.clear(set.stone, stone, set.y) || !shows(set.view, { ...stone, y: set.y + 0.5 }, 0.8) || gap(stone, ropes) < 3) continue
    if (set.bells.some((b) => gap(b, stone) < 3.3 || nearLine(set.stone, stone, b) < 2.3 || !g.clear(stone, b, set.y))) continue
    const after = set.bells.map((b) => flight(b, stone, sky)), shift = after.reduce((s, t, k) => s + Math.abs(t - before[k]), 0)
    const flips = after.reduce((s, t, a) => s + after.filter((o, c) => c > a && (t - o) * (before[a] - before[c]) < 0).length, 0)
    const score = Math.min(shift, 6) + flips * 0.9 - Math.max(0, Math.max(...after) - 1.35 * Math.max(...before)) * 4
    if (!best || score > best.score) best = { score, ...stone }
  }
  return best ?? { score: 0, ...walk(set.stone, set.yaw, 1.6 * set.k) }
}

// Does a wall, half metres wide on each side and as tall as a door, cut the way from a to b?
export function cuts(a, b, w, half, tall = Infinity) {
  const ux = b.x - a.x, uz = b.z - a.z, det = ux * -w.nx - uz * w.nz
  if (Math.abs(det) < 1e-6) return false
  const dx = w.x - a.x, dz = w.z - a.z, t = (dx * -w.nx - dz * w.nz) / det, q = (ux * dz - uz * dx) / det
  return t > 0 && t < 1 && Math.abs(q) < half && (tall === Infinity || a.y + (b.y - a.y) * t < tall)
}

// A wall that sends the sound of one bell to the stone. By construction the
// mirror stands on the bisector, so the echo always lands.
// others: the delays the echo must keep away from, so that a chord stays playable.
export function wall(g, set, sky, bell, others) {
  const b = set.bells[bell], direct = flight(b, set.stone, sky), eye = set.view.from
  // What the conductor must keep in sight: the stone, the ropes and whoever holds them.
  const kept = [[0, 0, 0.5], [0.3, 1.1, 0.4], [0.3, -1.1, 0.4], [-1.25, -2.35, 0.9], [-2.25, -2.35, 1]].map(([ahead, side, up]) => ({ ...walk(set.stone, set.yaw, ahead, side), y: set.y + up }))
  // Mamie Coque and her stove, the partner, the neighbour: nobody inside the bricks.
  const folk = [[-0.3, 1.9], [-0.5, 2.9], [-2, 0.75], [-2.1, 3.7]].map(([ahead, side]) => walk(set.stone, set.yaw, ahead, side))
  let best = null
  for (let i = 0; i < 40; i++) for (const far of [2.9, 3.3, 3.8, 4.4, 5, 5.8, 6.6, 7.6]) {
    const p = walk(set.stone, set.yaw + (i * Math.PI) / 20, far * set.k), a = unit(p, set.stone), c = unit(p, b), n = { x: a.x + c.x, z: a.z + c.z }, l = Math.hypot(n.x, n.z)
    if (l < 0.8 || !g.free(p, 1.3, set.y) || !g.clear(b, p, set.y) || !g.clear(p, set.stone, set.y)) continue
    if (set.bells.some((o) => gap(o, p) < 2.5 || nearLine(set.stone, o, p) < 1.55)) continue
    const face = { x: p.x, z: p.z, nx: n.x / l, nz: n.z / l }, time = flight(mirror(b, face), set.stone, sky)
    const [sx, sy] = onScreen(set.view, { ...p, y: set.y + 1.2 })
    if (Math.abs(sx) > 0.95 || sy < -0.82 || sy > 0.62) continue
    const room = Math.min(...others.map((t) => Math.abs(t - time)), time - direct), hidden = kept.filter((q) => cuts(eye, q, face, 2.4, set.y + 2.6)).length
    const end = (k) => ({ x: p.x + 2.05 * k * face.nz, z: p.z - 2.05 * k * face.nx }), crushed = folk.filter((q) => nearLine(end(-1), end(1), q) < 0.95).length
    const score = Math.min(room, 0.8) * 5 - crushed * 4 - Math.max(0, time - direct - 1.5) * 0.5 - Math.abs(sx) * 0.4 - hidden * 1.2 - (sy < -0.5 ? 1.5 : 0)
    if (!best || score > best.score) best = { score, ...face, time, hidden }
  }
  if (best) return best
  // No room for a wall in view: it stands straight behind the stone.
  const p = walk(set.stone, set.yaw, -3.4 * set.k), a = unit(p, set.stone), c = unit(p, b), l = Math.hypot(a.x + c.x, a.z + c.z)
  return { ...p, nx: (a.x + c.x) / l, nz: (a.z + c.z) / l }
}
const unit = (from, to) => {
  const d = gap(from, to) || 1
  return { x: (to.x - from.x) / d, z: (to.z - from.z) / d }
}
export function nearLine(a, b, p) {
  const l2 = (b.x - a.x) ** 2 + (b.z - a.z) ** 2, k = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.z - a.z) * (b.z - a.z)) / l2))
  return gap(p, along(a, b, k))
}

// A free spot near a wish, away from everything already standing.
export function nook(g, set, wish, r, taken, reach = 5) {
  for (let d = 0; d <= reach; d += 0.5) for (let i = 0; i < (d ? 12 : 1); i++) {
    const p = { x: wish.x + d * Math.sin(i * 0.5236), z: wish.z + d * Math.cos(i * 0.5236) }
    if (g.free(p, r, set.y) && taken.every((o) => gap(o, p) > r + (o.r ?? 1))) return p
  }
  return wish
}
// Where a caravan may stop: level ground, in sight when there is room, and never
// between a bell, a stone, a wall that answers and the eyes of the conductor.
//   stones  every place the stone may take      beside  the caravan it parks too close to
export function park(g, set, stones, taken, beside = null) {
  const eye = set.view.from, seen = [...stones, ...set.bells, ...taken]
  let best = null
  for (const far of beside ? [4.1, 4.5] : [6, 7, 8, 9, 10, 11.5]) for (let i = 0; i < 24; i++) {
    const p = walk(beside ?? set.stone, set.yaw + (i * Math.PI) / 12, far)
    if (!g.free(p, 2.1, set.y) || !g.free(p, 1.1, set.y) || taken.some((o) => gap(o, p) < 2.2 + (o.r ?? 1))) continue
    if (stones.some((s) => gap(s, p) < 4.2 || set.bells.some((b) => nearLine(s, b, p) < 2.6))) continue
    // From above, a roof only hides what lies close behind it.
    const hides = seen.some((q) => {
      const long = gap(eye, q), t = ((p.x - eye.x) * (q.x - eye.x) + (p.z - eye.z) * (q.z - eye.z)) / (long * long)
      return t > 0 && t < 1 && nearLine(eye, q, p) < 2.3 && eye.y + (set.y + 0.6 - eye.y) * Math.min(1, t + 1.6 / long) < set.y + 3.2
    })
    if (hides || gap(eye, p) < 5) continue
    const score = (shows(set.view, { ...p, y: set.y + 1.4 }, 0.95) ? 1.2 : 0) - far * 0.06 - (beside ? Math.max(0, 6 - gap(set.stone, p)) * 0.2 : 0)
    if (!best || score > best.score) best = { score, ...p }
  }
  return best
}
// Where the goat may sit so that her note is not late: used by hints and tests.
export const strayed = (set, sky, bell, goat) => relay(set.bells[bell], goat, set.stone, sky) - flight(set.bells[bell], set.stone, sky)
