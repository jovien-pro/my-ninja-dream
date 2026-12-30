// Lays the race out in the real streets: lanterns, forks, roofs, last line.
// No mesh here. Every search has a wider second chance, down to open country.
import { along } from '../action/streets.js'

export const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const reachable = (d) => Number.isFinite(d)

export function ground(map, floor) {
  let cells = map.all()
  const { start } = map
  // A courtyard, a pier, a clearing: draw rings around it anyway.
  if (cells.length < 90) for (let i = 0; i < 60; i++) {
    const a = i * 2.4, r = 6 + i * 0.55, x = start.x + r * Math.cos(a), z = start.z + r * Math.sin(a), y = floor(x, z, start.y)
    if (Math.abs(y - start.y) < 6) cells.push({ x, y, z, room: 3, far: r, drawn: true })
  }
  if (!cells.length) cells = [{ ...start, room: 2, far: 0 }]
  const spot = (c) => ({ x: c.x, y: c.y, z: c.z, room: c.room ?? 2 })

  function route(a, b) {
    const p = map.path(a, b)
    if (p.length < 2 || gap(p.at(-1), b) > 6) return [spot({ ...a, y: a.y ?? start.y }), spot(b)]
    return p
  }
  // Walking distance, or a guess where no street leads.
  function distances(from) {
    const d = map.from(from)
    return (c) => { const v = d(c.x, c.z); return reachable(v) ? v : c.drawn || cells.length < 90 ? gap(c, from) * 1.2 : Infinity }
  }
  // A place in the street at a given walking distance, away from the others.
  function next(from, lo, hi, { room = 2, avoid = [], luck, score = null } = {}) {
    const d = distances(from)
    for (const [a, b, r] of [[lo, hi, room], [lo * 0.7, hi * 1.35, room], [lo * 0.5, hi * 1.8, 1], [2, 1e4, 0]]) {
      const list = cells.filter((c) => c.room >= r && gap(c, from) > 1 && d(c) >= a && d(c) <= b)
      if (!list.length) continue
      let best = null, top = -Infinity
      for (let i = 0; i < 46; i++) {
        const c = luck.pick(list), alone = Math.min(26, ...avoid.map((o) => gap(o, c)))
        const v = alone + luck.next() * 9 + Math.min(4, c.room) * 1.5 + (score ? score(c) : 0)
        if (v > top) {
          top = v
          best = c
        }
      }
      return { ...spot(best), far: d(best) }
    }
    return spot(cells[0])
  }
  function above(from, lo, hi, { avoid = [], luck, low = 3, high = 11 } = {}) {
    const d = distances(from)
    for (const [a, b, h] of [[lo, hi, high], [lo * 0.6, hi * 1.4, high + 3]]) {
      const list = map.roofs({ low, high: h }).filter((r) => d(r.foot) >= a && d(r.foot) <= b && avoid.every((o) => gap(o, r) > 9))
      if (list.length) {
        const r = luck.pick(list)
        return { x: r.x, y: r.y, z: r.z, rise: r.rise, foot: foot(r) }
      }
    }
    return null
  }
  // Where to stand in the street under a roof, clear of the wall.
  function foot(r) {
    if (r.foot.room >= 2) return spot(r.foot)
    const c = map.nearest(r.foot.x, r.foot.z, 2)
    return spot(c && gap(c, r.foot) < 5 ? c : r.foot)
  }
  return { map, cells, spot, route, next, above, distances, foot }
}

// First phase. A stop: where the feet go (x, y, z), `high` when its lantern
// hangs from a roof, the way there, and the trick that waits on it.
export function lanternRace(land, from, luck, rule) {
  const n = rule.lanterns, stops = [], taken = [from], tricks = { 2: 'moved', 5: 'barrels', 8: 'lie', 11: 'truth' }
  let here = from
  for (let i = 0; i < n; i++) {
    const kind = tricks[i] ?? (i === n - 1 ? 'last' : 'plain'), stop = { i, kind }
    const wants = i > 0 && kind === 'plain' && (rule.high || i % 3 === 1) || (rule.high && (kind === 'barrels' || kind === 'last'))
    const roof = wants ? land.above(here, 34, 62, { avoid: taken, luck }) : null
    if (roof) Object.assign(stop, roof.foot, { high: { x: roof.x, y: roof.y, z: roof.z, rise: roof.rise } })
    if (kind === 'lie' || kind === 'truth') fork(stop, here, kind)
    else {
      if (!roof) Object.assign(stop, land.next(here, kind === 'barrels' ? 46 : 34, kind === 'barrels' ? 74 : 60, { luck, avoid: taken, room: kind === 'last' ? 4 : 2 }))
      stop.path = land.route(here, stop)
    }
    taken.push(stop)
    here = stop
    if (kind === 'moved') {
      const to = land.next(stop, 26, 44, { luck, avoid: taken })
      stop.moved = { ...to, path: land.route(stop, to) }
      taken.push(to)
      here = stop.moved
    }
    stop.line = along(stop.path)
    stops.push(stop)
  }
  // And one that nobody announced, back where it all began.
  const bag = { i: n, kind: 'bag', ...land.spot(land.next(from, 2, 7, { luck, avoid: [], room: 1.5 })) }
  bag.path = land.route(here, bag)
  bag.line = along(bag.path)
  stops.push(bag)
  function fork(stop, a, kind) {
    const d = land.distances(a)
    let doors = land.cells.filter((c) => c.room >= 2 && d(c) > 11 && d(c) < 22 && gap(a, c) > 9)
    if (doors.length < 2) doors = land.cells.filter((c) => gap(a, c) > 6 && gap(a, c) < 30)
    if (doors.length < 2) doors = [{ ...a, x: a.x + 10 }, { ...a, x: a.x - 10 }]
    let pair = null, top = -Infinity
    for (let i = 0; i < 90; i++) {
      const p = luck.pick(doors), q = luck.pick(doors), v = Math.min(24, gap(p, q)) + 5 * (land.map.clear(a, p) + land.map.clear(a, q)) + Math.min(4, p.room, q.room)
      if (v > top && p !== q) {
        top = v
        pair = [p, q]
      }
    }
    // Red is always the way the rival recommends.
    const [red, white] = (pair ?? doors.slice(0, 2)).map(land.spot), honest = kind === 'lie' ? white : red, other = kind === 'lie' ? red : white
    const goal = land.next(honest, 24, 44, { luck, avoid: [...taken, other], score: (c) => Math.min(20, gap(c, other)) * 0.6 })
    const fake = land.next(other, 12, 24, { luck, avoid: [honest, goal, a] })
    Object.assign(stop, goal, { red, white, honest, other, fake })
    stop.path = [...land.route(a, honest), ...land.route(honest, goal).slice(1)]
    stop.astray = [...land.route(a, other), ...land.route(other, fake).slice(1)]
  }
  return stops
}

// Second phase: a chain of roofs one can cross by leaps. Where the town has
// none within reach, a tall stack of tiles stands in the street instead.
export function roofChain(land, from, n, luck, { high = 12 } = {}) {
  const pads = [], list = land.map.roofs({ low: 3, high })
  let here = from, before = null
  for (let i = 0; i < n; i++) {
    const free = (r) => pads.every((p) => gap(p, r) > 10)
    let best = null, top = -Infinity
    for (const r of list) {
      const d = gap(r, here)
      if (d < (i ? 11 : 7) || d > 30 || !free(r)) continue
      const turn = before ? ((r.x - here.x) * (here.x - before.x) + (r.z - here.z) * (here.z - before.z)) / (d * Math.max(1, gap(here, before))) : 0
      const v = turn * 5 - Math.abs(d - 18) * 0.35 - Math.abs(r.y - (here.high ? here.y : r.y)) * 0.5 - Math.abs(r.rise - 7) * 0.3 + luck.next() * 7
      if (v > top) {
        top = v
        best = r
      }
    }
    const pad = best
      ? { i, x: best.x, y: best.y, z: best.z, high: true, foot: land.foot(best) }
      : { i, ...land.next(here, 14, 30, { luck, avoid: [from, ...pads], room: 2.5 }), high: false }
    pad.foot ??= { x: pad.x, y: pad.y, z: pad.z, room: pad.room }
    pads.push(pad)
    before = here
    here = pad
  }
  return pads
}

// Third phase: where a thief may run to, and a square wide enough for a crowd.
export function hunt(land, from, luck) {
  const havens = []
  for (let i = 0; i < 14; i++) havens.push(land.next(from, 8, 78, { luck, avoid: havens, room: 3 }))
  const d = land.distances(from), near = land.cells.filter((c) => d(c) > 14 && d(c) < 70)
  const square = (near.length ? near : land.cells).reduce((a, b) => ((b.room ?? 0) > (a.room ?? 0) ? b : a))
  return { havens, square: land.spot(square) }
}

// Last line: bends to stretch the legs, the parade tower, then the bell in sight.
// Streets walked twice make a poor course: a few drawings, the least folded wins.
export function lastLine(land, from, luck) {
  let best = null
  for (let i = 0; i < 3 && !(best?.folds < 0.12); i++) {
    const way = drawLine(land, from, luck), dots = []
    for (let s = 0; s < way.line.length; s += 4) dots.push(way.line.at(s))
    way.folds = dots.filter((p, a) => dots.some((q, b) => b > a + 5 && gap(p, q) < 5)).length / dots.length
    if (!best || way.folds < best.folds) best = way
  }
  return best
}
function drawLine(land, from, luck) {
  const bell = land.next(from, 50, 112, { luck, room: 5, avoid: [from], score: (c) => Math.min(8, c.room) * 3 })
  const d = land.distances(bell), stops = []
  let here = from
  for (const [lo, hi, left] of [[44, 70, 90], [44, 70, 76], [44, 70, 88]]) {
    const bend = land.next(here, lo, hi, { luck, room: 3, avoid: [bell, from, ...stops], score: (c) => -Math.abs(d(c) - left) * 0.5 })
    stops.push(bend)
    here = bend
  }
  const path = [], marks = []
  for (const [i, b] of [...stops, bell].entries()) {
    path.push(...land.route(i ? stops[i - 1] : from, b).slice(i ? 1 : 0))
    marks.push(along(path).length)
  }
  const line = along(path), turn = marks[2]
  const at = (s) => { const p = line.at(s), c = land.map.nearest(p.x, p.z); return { ...p, y: c && gap(c, p) < 4 ? c.y : from.y, room: land.map.room(p.x, p.z) || 2 } }
  const tower = Math.max(turn + (line.length - turn) * 0.2, line.length - 56)
  const hurdles = []
  for (let s = 22; s < tower - 14; s += 16) hurdles.push({ s, ...at(s) })
  return { bell, stops, path, line, at, tower: { s: tower, ...at(tower) }, hurdles }
}
