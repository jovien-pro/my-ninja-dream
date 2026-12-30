import { dice, hash } from '../ruse/hasard.js'

// Rules of the carillon. No three, no page: everything follows from the options.
// A sound is a circle that grows on the ground. It leaves a bell when struck,
// drifts with the wind, and counts when its edge reaches the listening stone.
//
//   sky    { speed, wind: {x, z}, pull, seen }
//   bell   { x, z, h }                  h: height of the bell above the stone
//   stone  { x, z, vx, vz, since }      a stone may float away

// From the deepest to the smallest. The scale is B D E G, all four rest well together.
export const peal = [
  { id: 'boulotte', tone: 247, size: 1.3, sign: 'rond', color: 0x2f8f86 },
  { id: 'notaire', tone: 294, size: 1.12, sign: 'carre', color: 0x4a5fb0 },
  { id: 'commere', tone: 330, size: 0.98, sign: 'triangle', color: 0xd8572f },
  { id: 'puce', tone: 392, size: 0.84, sign: 'losange', color: 0xe0a326 },
]
export const goatTone = 494
export const stoneTone = 588

const plain = { speed: 2.4, wind: { x: 0, z: 0 }, pull: 0, seen: Infinity, drift: 0, heights: null, leaves: false, crack: false }
const weathers = {
  sable: { speed: 1.72 },
  vent: { gust: 0.62 },
  brume: { seen: 1.25 },
  pluie: { pull: 0.6 },
  crue: { drift: 0.2 },
  tour: { heights: [8, 2.4, 5.8, 5.6] },
  feuilles: { leaves: true },
  eboulement: { crack: true },
}
export const weather = (twist) => ({ ...plain, ...weathers[twist] })

export const place = (stone, t) => {
  const age = stone.since === undefined ? 0 : Math.max(0, t - stone.since)
  return { x: stone.x + (stone.vx || 0) * age, z: stone.z + (stone.vz || 0) * age }
}
// First positive root of |d + u τ|² + h² = (speed τ)².
function root(d, u, h, speed) {
  const a = u.x * u.x + u.z * u.z - speed * speed, b = d.x * u.x + d.z * u.z, q = d.x * d.x + d.z * d.z + h * h
  return (-b - Math.sqrt(b * b - a * q)) / a
}
// Seconds between a strike at `at` and its arrival.
export function flight(bell, stone, sky, at = 0) {
  const p = place(stone, at), move = stone.since === undefined ? { x: 0, z: 0 } : { x: stone.vx || 0, z: stone.vz || 0 }
  return root({ x: p.x - bell.x, z: p.z - bell.z }, { x: move.x - sky.wind.x, z: move.z - sky.wind.z }, bell.h || 0, sky.speed)
}
// The same, read backwards: how long before `when` the bell must be struck.
export function ahead(bell, stone, sky, when) {
  const p = place(stone, when)
  return root({ x: p.x - bell.x, z: p.z - bell.z }, { x: -sky.wind.x, z: -sky.wind.z }, bell.h || 0, sky.speed)
}
// Circle on the ground, `age` seconds after the strike.
export const circle = (bell, sky, age) => ({
  x: bell.x + sky.wind.x * age, z: bell.z + sky.wind.z * age,
  r: Math.sqrt(Math.max(0, (sky.speed * age) ** 2 - (bell.h || 0) ** 2)),
})
// A wall sends a sound back as if the bell stood behind it.
export function mirror(bell, wall) {
  const k = 2 * ((bell.x - wall.x) * wall.nx + (bell.z - wall.z) * wall.nz)
  return { ...bell, x: bell.x - k * wall.nx, z: bell.z - k * wall.nz }
}
// The goat answers when a sound walks over her. Seconds from the strike to her own note at the stone.
export const relay = (bell, goat, stone, sky, at = 0) => {
  const first = flight(bell, goat, sky, at)
  return first + flight(goat, stone, sky, at + first)
}

// ---------------------------------------------------------------- scores

// A score is a list of { bells: [index…], gap }: seconds after the note before it.
// Every bell keeps its own delay, so a tune can ask for two ropes at once. Notes
// are pushed apart until one pair of hands can play them. beat: somebody beats
// time, so every note waits for a blow.
export function arrange(notes, lead, { from = 0, room = 0.78, first = 2.3, beat = false } = {}) {
  const longest = Math.max(...notes.flatMap((n) => n.bells.map((b) => lead(b, from + 6))))
  const marks = [], acts = []
  let at = from + first + longest
  notes.forEach(({ bells, gap }, i) => {
    if (i) at += beat ? Math.max(1, Math.round(gap)) : gap
    const mine = () => bells.map((b) => at - lead(b, at))
    const clash = (list) => list.some((a) => a < from + first - 0.01 || acts.some((o) => Math.abs(o - a) < room))
    for (let k = 0; k < 80 && clash(mine()); k++) at += beat ? 1 : 0.1
    mine().forEach((act, j) => {
      acts.push(act)
      marks.push({ bell: bells[j], at, state: 'wait' })
    })
  })
  return marks
}
// Smallest gap between two actions of a chord: under 0.6 s nobody can play it.
export const spread = (leads) => {
  const s = [...leads].sort((a, b) => a - b)
  return Math.min(...s.slice(1).map((v, i) => v - s[i]))
}
// Leaf marks: they look like notes and must be left alone.
export function leaves(marks, seed) {
  const d = dice(seed), out = []
  marks.forEach((m, i) => {
    if (i % 2 === 0 || i === marks.length - 1) return
    const bell = d.int(0, 3), at = (m.at + marks[i + 1].at) / 2
    if ([...marks, ...out].every((o) => o.bell !== bell || Math.abs(o.at - at) > 1.1)) out.push({ bell, at, state: 'wait', leaf: true })
  })
  return [...marks, ...out].sort((a, b) => a.at - b.at)
}

// What the stone thinks of what it hears.
//   land(bell, at)   { kind, gap, mark }   kind: juste, tot, tard, feuille, perdu
//   miss(now, due)   marks nobody answered. due(bell): next arrival of that bell.
export function listener(marks, window) {
  const lost = 1.7
  const nearest = (bell, at, ok) => marks.filter((m) => m.bell === bell && ok(m)).sort((a, b) => Math.abs(a.at - at) - Math.abs(b.at - at))[0]
  return {
    marks, window,
    land(bell, at) {
      const mark = nearest(bell, at, (m) => m.state === 'wait'), gap = mark ? at - mark.at : 0
      if (mark && Math.abs(gap) <= window) {
        if (mark.leaf) {
          mark.state = 'bad'
          return { kind: 'feuille', gap, mark }
        }
        mark.state = 'ok'
        mark.gap = gap
        return { kind: 'juste', gap, mark }
      }
      if (mark && !mark.leaf && Math.abs(gap) < lost) {
        mark.state = 'bad'
        mark.gap = gap
        return { kind: gap < 0 ? 'tot' : 'tard', gap, mark }
      }
      return { kind: 'perdu', gap: 0, mark: null }
    },
    miss(now, due = () => Infinity) {
      const out = []
      for (const m of marks) {
        if (m.state !== 'wait' || now < m.at + window) continue
        if (m.leaf) m.state = 'gone'
        else if (due(m.bell) - m.at > lost) {
          m.state = 'bad'
          out.push(m)
        }
      }
      return out
    },
    get over() { return marks.every((m) => m.state !== 'wait') },
    get hits() { return marks.filter((m) => m.state === 'ok').length },
    get total() { return marks.filter((m) => !m.leaf).length },
  }
}
export const sharp = 0.17

// ---------------------------------------------------------------- the partner

// base: seconds to react when calm. up, down: how much praise and shouting move them.
export const tempers = {
  vif: { base: 0.7, up: 0.42, down: 0.34 },
  pose: { base: 1.1, up: 0.3, down: 0.26 },
  reveur: { base: 1.45, up: 0.36, down: 0.3 },
}
// mood: -1 sulking, 0 calm, 1 carried away.
export const reaction = (temper, mood) => tempers[temper].base * (mood >= 0 ? 1 - 0.6 * mood : 1 - mood)
export const giddy = 0.72
export const sulky = -0.62
export const sway = (temper, mood, how) => {
  const { up, down } = tempers[temper]
  const step = { flatter: 2 * up, juste: up, gronder: -2 * down, cri: -down, reussi: 0.05, rate: -0.05 }[how]
  return Math.max(-1, Math.min(1, mood + step))
}
// What is left of your tone when the last chord comes: proud and early, steady,
// or slow for a long time, but never so hurt as to refuse.
export const lasting = (tone, mood) => ({ flatter: 0.85, juste: 0.4, gronder: -0.5 }[tone] ?? Math.max(-0.5, Math.min(0.6, mood)))

// ---------------------------------------------------------------- the plan of a quest

const tune = (text, gap) => [...text].map((c) => ({ bells: [Number(c)], gap }))
const books = {
  premier: ['3210', '0123', '2310', '1032', '3102', '0231', '2013', '1320'],
  air: ['023212', '320123', '232102', '102332', '213013', '031203'],
  noeud: ['31230', '21320', '03213', '12031', '20132', '13021'],
  ailleurs: ['123320', '321032', '012310', '230123', '312031', '201302'],
}
// Same quest, same carillon. Another partner or another twist deals another one.
export function plan(options = {}) {
  const d = dice(hash(JSON.stringify([options.partner ?? '', options.twist ?? '']))), sky = weather(options.twist)
  const beats = d.shuffle([2, 3, 4, 5])
  // Bells from the quickest to the slowest, counted 2 to 5. A tall tower can turn it upside down.
  const slow = (i) => Math.hypot(beats[i], sky.heights ? sky.heights[beats[i] - 2] / 2.4 : 0), queue = [0, 1, 2, 3].sort((a, b) => slow(a) - slow(b)), at = (n) => queue[n - 2]
  const pair = d.pick([[2, 4], [2, 5], [3, 5]]).map(at)
  // Forwards or backwards, but only where a bell must leave before another to arrive after it.
  const air = (name, gap) => d.pick(books[name].flatMap((text) => [text, [...text].reverse().join('')]).map((text) => tune(text, gap)).filter((notes) => {
    const marks = arrange(notes, slow)
    return marks.some((m, i) => i && m.at > marks[i - 1].at && slow(m.bell) - slow(marks[i - 1].bell) > m.at - marks[i - 1].at)
  }))
  return {
    sky, beats, temper: d.pick(Object.keys(tempers)),
    // Two ropes trade their bells.
    swap: pair,
    // The two bells that stand in for a broken one.
    pair: [at(2), at(5)],
    mate: [at(5), at(4)], own: [at(2), at(3)],
    near: at(2), third: at(3), fourth: at(4), far: at(5),
    tunes: {
      premier: air('premier', 1.5), air: air('air', 1.25), noeud: air('noeud', 1.45), ailleurs: air('ailleurs', 1.3),
      deux: tune([5, 2, 4, 3, 5].map(at).join(''), 1.6), voix: tune(d.pick([[4, 3, 5, 2, 4], [5, 3, 4, 2, 5]]).map(at).join(''), 1.5),
    },
    seed: d.int(1, 1e6),
  }
}
// A cracked bell needs two others to stand in for it.
export const patch = (notes, broken, pair) => notes.map((n) => (n.bells.includes(broken) ? { ...n, bells: pair } : n))

// ---------------------------------------------------------------- medals

// Everything the trial remembers, in plain numbers, texts and lists: the world
// saves it, and a phase may start alone from an empty one.
//   hits, sharp, slips, slow   good notes, exact notes, slippers, times spent dawdling
//   seen    what was told or shown once        told   lines already heard, by pool
//   at      last measure reached in each phase lost   failures on that very measure
//   known   bells whose delay was measured     mood   what the partner thinks of you
//   egg, tone, end   your three attitudes: about the knocks, to the partner, about the pot
const blank = () => ({ hits: 0, sharp: 0, slips: 0, slow: 0, seen: {}, told: {}, at: {}, lost: {}, known: [], mood: 0, egg: '', tone: '', end: '' })
// The same object for the whole trial: every phase keeps a hand on it.
export const book = (run) => (run.carillon = Object.assign(run.carillon ?? {}, { ...blank(), ...run.carillon }))
export function medals(run) {
  const { hits, sharp: fine, slips } = book(run)
  if (!run.failures && slips <= 4 && hits && fine / hits >= 0.5) return 3
  return run.failures > 1 || slips > 12 ? 1 : 2
}
// How many carillons this save has already finished: Mamie Coque has a long memory.
const quests = ['feuille.lettre', 'ame.diapason', 'liens.hisa', 'kiri.eclats', 'iwa.montagne']
export const visits = (save) => quests.filter((id) => save?.flags?.['epreuve.' + id]).length
