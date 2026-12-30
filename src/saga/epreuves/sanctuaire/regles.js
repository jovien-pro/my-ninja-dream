import { dice, hash } from '../ruse/hasard.js'

// Every puzzle of the sanctuary: how it is dealt, how it moves, how it is
// solved. No picture here. Positions are metres on the stone floor, x to the
// right and z towards the player who arrives. The door stands at the far end.
export const kinds = ['lumiere', 'eau', 'poids', 'echo', 'ombre']

export function plan(options = {}) {
  const rooms = [...new Set([].concat(options.rooms ?? []))].filter((r) => kinds.includes(r))
  for (const r of kinds) if (rooms.length < 3 && !rooms.includes(r)) rooms.push(r)
  const core = dice(hash('coeur ' + rooms)).shuffle(rooms).slice(0, 3)
  return { rooms, short: rooms.length > 3, core: rooms.filter((r) => core.includes(r)) }
}

// What a clumsy move costs to the patience of the door, and what gives it back.
//   sand      seconds for a full hourglass: she waits only that long
//   rush      seconds given back by each step forward, with the sand
//   bored     seconds without anything that works before she yawns
//   slow      seconds she then needs to fall asleep
// Each failure leaves a little more sand: nobody is locked out by a clock.
export function temper(twist, failures = 0) {
  return {
    cost: twist === 'pluie' ? 2 : 1,
    praise: twist === 'pluie' ? 2 : 1,
    sand: twist === 'sable' ? 75 + 20 * Math.min(2, failures) : 0,
    rush: 34,
    bored: 95, slow: 110,
  }
}
// Share of her patience lost each second. lull: seconds since something worked.
export const patience = (t, lull) => (t.sand ? 1 / t.sand : lull > t.bored ? 1 / t.slow : 0)
export const price = { eye: 0.2, spill: 0.06, chain: 0.1, weigh: 0.16, accuse: 0.3, pass: 0.1, wake: 0.14, rock: 0.14, rude: 0.12, nag: 0.06 }
// Scratches are the clumsy moves she counted. They make the medal: gold is for
// whoever leaves her almost as she was.
export const verdict = ({ scratches, failures }) => (failures === 0 && scratches <= 2 ? 3 : failures <= 2 && scratches <= 11 ? 2 : 1)

// LIGHT. Mirrors on a grid of five by five. The ray runs in eight directions,
// a mirror turns by an eighth of a half turn, so that one notch moves the ray by 45°.
const cell = 1.72
const ways = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]
const wrap = (n, k = 8) => ((n % k) + k) % k
export const node = ([i, j]) => ({ x: (i - 2) * cell, z: (j - 2) * cell })
const same = (a, b) => a[0] === b[0] && a[1] === b[1]
const bounce = (way, turn) => wrap(turn - way)

// Where the body of the player cuts the segment a → b, or null.
function cut(a, b, body, r = 0.42) {
  const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz), t = ((body.x - a.x) * dx + (body.z - a.z) * dz) / (l * l)
  if (t <= 0.02 || t >= 1) return null
  const x = a.x + dx * t, z = a.z + dz * t
  return Math.hypot(body.x - x, body.z - z) < r ? { x: x - (dx / l) * 0.2, z: z - (dz / l) * 0.2 } : null
}
// Follows the light. end: lens, eye, pillar, body, out. points: every corner.
export function ray(l, turns, body = null) {
  let at = l.source.at, way = l.source.way
  const points = [node(at)]
  for (let k = 0; k < 60; k++) {
    const next = [at[0] + ways[way][0], at[1] + ways[way][1]], p = node(next)
    const stop = body && cut(node(at), p, body)
    if (stop) return { points: [...points, stop], end: 'body' }
    if (next.some((n) => n < 0 || n > 4) || same(next, l.source.at)) {
      const from = node(at)
      return { points: [...points, { x: (from.x + p.x) / 2, z: (from.z + p.z) / 2 }], end: 'out' }
    }
    at = next
    if (l.eye && same(at, l.eye)) return { points: [...points, p], end: 'eye' }
    if (same(at, l.lens)) return { points: [...points, p], end: 'lens' }
    if (l.pillars.some((q) => same(q, at))) return { points: [...points, p], end: 'pillar' }
    const m = l.mirrors.findIndex((q) => same(q, at))
    if (m >= 0) {
      points.push(p)
      way = bounce(way, turns[m])
    }
  }
  return { points, end: 'out' }
}
const code = (turns) => turns.reduce((n, t) => n * 8 + t, 0)
// The fewest mirrors to touch, never lighting the eye on the way.
// Returns [{ mirror, step, notches }], or null.
export function aim(l, turns = l.turns, wary = true) {
  const ends = new Map(), end = (t) => {
    const k = code(t)
    if (!ends.has(k)) ends.set(k, ray(l, t).end)
    return ends.get(k)
  }
  if (end(turns) === 'lens') return []
  const seen = new Set([code(turns)]), queue = [{ turns, path: [] }]
  while (queue.length) {
    const { turns: from, path } = queue.shift()
    for (let mirror = 0; mirror < from.length; mirror++)
      for (const step of [1, -1])
        for (let notches = 1, t = from; notches < 8; notches++) {
          t = t.map((v, i) => (i === mirror ? wrap(v + step) : v))
          const e = end(t)
          if (wary && e === 'eye') break
          if (seen.has(code(t))) continue
          seen.add(code(t))
          const next = [...path, { mirror, step, notches }]
          if (e === 'lens') return next
          queue.push({ turns: t, path: next })
        }
  }
  return null
}
export function mirrors(luck, { need, count, eye = false }) {
  for (let tries = 0; tries < 20000; tries++) {
    const side = luck.int(0, 2), row = luck.int(1, 3)
    const source = side === 0 ? { at: [0, row], way: 0 } : side === 1 ? { at: [4, row], way: 4 } : { at: [row, 4], way: 6 }
    const used = [source.at], path = [], place = []
    let at = source.at, way = source.way, good = true
    const free = (p) => p.every((n) => n >= 0 && n <= 4) && ![...used, ...path].some((q) => same(p, q))
    for (let k = 0; k <= need && good; k++) {
      const steps = luck.int(1, 3)
      for (let n = 1; n <= steps && good; n++) {
        at = [at[0] + ways[way][0], at[1] + ways[way][1]]
        good = free(at)
        if (n < steps) path.push(at)
      }
      used.push(at)
      if (k < need) {
        place.push(at)
        way = wrap(way + luck.pick([-3, -2, -1, 1, 2, 3]))
      }
    }
    if (!good) continue
    const lens = at, spare = []
    // The lens stays on the half of the door, so that the light travels to her.
    if (lens[1] > 1) continue
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (free([i, j])) spare.push([i, j])
    const rest = luck.shuffle(spare)
    const l = { source, lens, mirrors: [...place, ...rest.splice(0, count - need)], pillars: rest.splice(0, 2), eye: eye ? rest.shift() : null }
    if (l.mirrors.length < count || (eye && !l.eye)) continue
    // Nobody wants to squeeze between two stands.
    const stands = [...l.mirrors, l.lens, l.source.at, ...(l.eye ? [l.eye] : [])]
    if (l.mirrors.some((m) => stands.filter((q) => Math.max(Math.abs(q[0] - m[0]), Math.abs(q[1] - m[1])) === 1).length > 2)) continue
    l.turns = l.mirrors.map(() => luck.int(0, 7))
    if (['eye', 'lens'].includes(ray(l, l.turns).end)) continue
    const way1 = aim(l)
    if (!way1 || way1.length !== need) continue
    if (eye) {
      // The eye must matter: the hasty way goes through its light.
      let t = l.turns, trap = false
      for (const { mirror, step, notches } of aim(l, l.turns, false))
        for (let n = 0; n < notches; n++) {
          t = t.map((v, i) => (i === mirror ? wrap(v + step) : v))
          trap ||= ray(l, t).end === 'eye'
        }
      if (!trap) continue
    }
    return l
  }
  throw new Error('Aucun jeu de miroirs')
}

// WATER. Three basins, and a gate each way between two of them. A gate runs
// until one side is empty or the other is full: no drop is made or lost.
//   leak    this basin loses a litre after every gesture
//   siphon  [from, to]: a litre slips across after every gesture
export const gates = [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]]
export const room = (w, v, [from, to]) => Math.min(v[from], w.caps[to] - v[to])
export function drip(w, v) {
  const out = [...v]
  if (w.leak !== null && out[w.leak] > 0) out[w.leak]--
  if (w.siphon && out[w.siphon[0]] > 0 && out[w.siphon[1]] < w.caps[w.siphon[1]]) {
    out[w.siphon[0]]--
    out[w.siphon[1]]++
  }
  return out
}
export function pour(w, v, gate) {
  const n = room(w, v, gate), out = [...v]
  out[gate[0]] -= n
  out[gate[1]] += n
  return out
}
export const afloat = (w, v) => v[w.goal.basin] === w.goal.litres
// The shortest list of gates from these levels, or null when the water is spoilt.
export function route(w, v = w.start) {
  if (afloat(w, v)) return []
  const seen = new Set([v.join()]), queue = [{ v, path: [] }]
  while (queue.length) {
    const { v: from, path } = queue.shift()
    for (const gate of gates) {
      if (!room(w, from, gate)) continue
      const next = drip(w, pour(w, from, gate))
      if (seen.has(next.join())) continue
      seen.add(next.join())
      const steps = [...path, gate]
      if (afloat(w, next)) return steps
      queue.push({ v: next, path: steps })
    }
  }
  return null
}
const jars = [[8, 5, 3], [7, 4, 3], [9, 5, 2], [7, 5, 2], [9, 4, 3], [8, 5, 2], [9, 7, 3]]
export function basins(luck, { steps, trick = null }) {
  for (let tries = 0; tries < 5000; tries++) {
    const caps = luck.pick(jars), start = [caps[0], 0, 0], basin = luck.int(0, 2)
    const w = { caps, start, goal: { basin, litres: luck.int(1, caps[basin] - 1) }, leak: null, siphon: null }
    if (trick === 'leak') w.leak = luck.int(0, 2)
    if (trick === 'siphon') w.siphon = luck.pick(gates)
    const path = route(w)
    if (path?.length === steps) return w
  }
  throw new Error('Aucun jeu de vasques')
}

// WEIGHT. One statue is a fake, a little lighter or a little heavier. `you`:
// how many statues the player weighs, on the left, when the scale is hooked on them.
export const statues = (luck, { n, heavy, you = 0 }) => ({ n, heavy, you, fake: luck.int(0, n - 1) })
export function weigh(w, left, right) {
  const mass = (list) => list.reduce((sum, i) => sum + (i === w.fake ? (w.heavy ? 11 : 9) : 10), 0)
  return Math.sign(mass(left) + 10 * w.you - mass(right))
}
// Everybody the weighings have not cleared. history: [{ left, right, side }]
export function suspects(w, history) {
  return Array.from({ length: w.n }, (_, i) => i).filter((fake) => history.every((h) => weigh({ ...w, fake }, h.left, h.right) === h.side))
}
// The weighing that leaves the fewest suspects in the worst case.
export function sift(w, history) {
  const list = suspects(w, history), known = Array.from({ length: w.n }, (_, i) => i).filter((i) => !list.includes(i))
  if (list.length < 2) return null
  let best = null
  for (let a = 0; a <= list.length; a++)
    for (let b = 0; a + b <= list.length; b++) {
      const gap = a + w.you - b
      if (Math.abs(gap) > known.length || !(a + b)) continue
      const worst = Math.max(a, b, list.length - a - b), size = a + b + Math.abs(gap)
      if (best && (worst > best.worst || (worst === best.worst && size >= best.size))) continue
      const fill = known.slice(0, Math.abs(gap))
      best = { worst, size, left: [...list.slice(0, a), ...(gap < 0 ? fill : [])], right: [...list.slice(a, a + b), ...(gap > 0 ? fill : [])] }
    }
  return best
}

// ECHO. Plates that must be held together. Each pass of the player comes back
// as an echo in the next one. order: the plates of each beat, one per body.
export const beat = 3
export const plates = [[-3.3, -2.1], [3.3, -2.1], [2.6, 2.9], [-2.6, 2.9]].map(([x, z]) => ({ x, z }))
const mixed = (list) => (list.length < 2 ? [list] : list.flatMap((v, i) => mixed(list.filter((_, k) => k !== i)).map((rest) => [v, ...rest])))
export function duet(luck, { bodies, beats }) {
  const order = []
  while (order.length < beats) {
    const next = luck.shuffle([0, 1, 2, 3]).slice(0, bodies).sort()
    if (String(next) !== String(order.at(-1))) order.push(next)
  }
  // Who stands where: everybody walks as little as possible.
  const far = (a, b) => Math.hypot(plates[a].x - plates[b].x, plates[a].z - plates[b].z)
  const parts = [order[0]]
  for (const list of order.slice(1)) {
    const before = parts.at(-1)
    const reach = (p) => Math.max(...p.map((v, i) => far(v, before[i])))
    parts.push(mixed(list).sort((a, b) => reach(a) - reach(b))[0])
  }
  return { bodies, order, parts, seconds: beats * beat + 1 }
}
// Who stands on each plate of this beat: one body holds one plate only.
export const pressed = (list, bodies, r = 0.85) => list.map((i) => bodies.findIndex((q) => q && Math.hypot(q.x - plates[i].x, q.z - plates[i].z) < r))

// SHADOW. A lamp, small bearers in a line, and a paper screen behind them.
export const screen = { z: -4.15, w: 5.6, h: 3.5 }, flame = 1.5
export function cast(lamp, it, x = it.x) {
  const k = (screen.z - lamp.z) / (it.z - lamp.z)
  return { k, x: lamp.x + (x - lamp.x) * k, y: flame + (it.y - flame) * k }
}
export const fits = (a, b) => Math.abs(a.x - b.x) < 0.2 && Math.abs(a.k / b.k - 1) < 0.085
// How close a shadow is to its outline, 0 to 1. Drives the gauge.
export const likeness = (a, b) => Math.max(0, 1 - Math.max(Math.abs(a.x - b.x) / 1.6, Math.abs(a.k / b.k - 1) / 0.6))
// Places on her portrait: the outline she wants for each accessory.
export const looks = {
  chapeau: { dx: 0, y: 2.86, z: -2.35 },
  moustache: { dx: 0, y: 1.36, z: -1.55 },
  fleur: { dx: 1.02, y: 2.28, z: -1.95 },
}
export function shadows(luck, names, moving, face = luck.range(-0.8, 0.8)) {
  const x = luck.range(-0.6, 2.3)
  const lamp = { x, z: luck.range(0.9, 2.4) }
  const items = names.map((name) => {
    const { dx, y, z: depth } = looks[name], k = (screen.z - lamp.z) / (depth - lamp.z), goal = { k, x: face + dx, y }
    const spot = x + (goal.x - x) / k, off = moving ? luck.range(0.55, 1.15) * (luck.next() < 0.5 ? -1 : 1) : 0
    return { name, z: depth, y: flame + (y - flame) / k, spot, x: spot + off, from: spot - 1.3, to: spot + 1.3, goal, way: luck.next() < 0.5 ? 1 : -1 }
  })
  return { face, lamp, items }
}
// A bearer walks along its groove and turns round at the ends.
export function shuffle(it, metres) {
  it.x += it.way * metres
  if (it.x > it.to || it.x < it.from) {
    it.x = Math.max(it.from, Math.min(it.to, it.x))
    it.way = -it.way
  }
}

// THE HEART. Three small mechanisms on one shaft: moving one moves the next.
//   links[i] = { to, by }: a notch of i moves `to` by `by` notches
const sizes = { lumiere: 8, eau: 6, poids: 5, echo: 5, ombre: 5 }
const shift = (d, v, by) => (d.kind === 'lumiere' ? wrap(v + by, d.size) : Math.max(0, Math.min(d.size - 1, v + by)))
export function nudge(h, v, i, step) {
  const out = [...v]
  out[i] = shift(h.dials[i], v[i], step)
  if (out[i] === v[i]) return null
  const { to, by } = h.links[i]
  out[to] = shift(h.dials[to], v[to], by * step)
  return out
}
export const settled = (h, v) => v.every((n, i) => n === h.dials[i].goal)
// The cheapest gestures: running to another mechanism costs three notches.
export function tune(h, v = h.start) {
  const best = new Map(), open = [{ v, last: -1, cost: 0, path: [] }]
  while (open.length) {
    open.sort((a, b) => a.cost - b.cost)
    const now = open.shift(), key = now.v + '/' + now.last
    if (best.has(key)) continue
    best.set(key, now.cost)
    if (settled(h, now.v)) return now.path
    for (let i = 0; i < 3; i++) for (const step of [1, -1]) {
      const next = nudge(h, now.v, i, step)
      if (next) open.push({ v: next, last: i, cost: now.cost + (i === now.last ? 1 : 4), path: [...now.path, { i, step }] })
    }
  }
  return null
}
export function heart(luck, core, back = false) {
  for (let tries = 0; tries < 5000; tries++) {
    const dials = core.map((kind) => ({ kind, size: sizes[kind], goal: luck.int(kind === 'lumiere' ? 0 : 1, sizes[kind] - (kind === 'lumiere' ? 1 : 2)) }))
    const h = { dials, links: dials.map((_, i) => ({ to: (i + (back ? 2 : 1)) % 3, by: luck.pick([1, -1]) })), start: dials.map((d) => luck.int(0, d.size - 1)) }
    if (h.start.some((n, i) => n === dials[i].goal)) continue
    const path = tune(h), grabs = path?.filter((g, k) => g.i !== path[k - 1]?.i).length
    if (path && path.length >= 5 && path.length <= 9 && grabs === 3) return h
  }
  throw new Error('Aucun cœur')
}
// She snores, then holds her breath. Only the snore covers the noise.
export const snore = { on: 3.4, off: 2.4 }
export const snoring = (t) => t % (snore.on + snore.off) < snore.on
