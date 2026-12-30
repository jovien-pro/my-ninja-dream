import { hash } from '../ruse/hasard.js'
import { stands as known } from '../liste.js'

// Rules of the fair, without a picture: who is good at what, how a blade, a ring,
// a rhythm, a lantern and two wooden arms behave, what a twist changes.
export const mix = (a, b, t) => a + (b - a) * t
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const gauss = (d) => (d.next() + d.next() + d.next() + d.next() - 2) * 1.732

// Whatever a quest asks for, at least three different stands. The rival's name
// decides their gifts, their bet and the only subject that makes them laugh.
export function plan(options = {}) {
  const asked = [...new Set(options.stands ?? [])].filter((id) => known.includes(id))
  const stands = asked.length > 2 ? asked : [...asked, ...known.filter((id) => !asked.includes(id))].slice(0, 3)
  const h = hash(options.rival ?? 'forain')
  const strong = h % stands.length, weak = (strong + 1 + ((h >>> 4) % (stands.length - 1))) % stands.length
  return { rival: options.rival ?? 'forain', twist: options.twist ?? null, stands, strong: stands[strong], weak: stands[weak], bet: (h >>> 7) % 5, tickle: (h >>> 11) % 4 }
}
// How shaky the rival's hand is. 1 is ordinary, less is better. Winning the same
// stand again and again is tiring: nobody stays in front of one for ever.
export const tired = (row) => [1, 1.25, 1.6, 2.1, 2.7][Math.min(row, 4)]
// A rival left far behind holds on, one far ahead shows off: a stand is won narrowly.
export const grip = (lead) => clamp(1 - (lead > 0 ? 0.045 : 0.09) * lead, 0.62, 1.6)
export const clumsy = (p, stand, mood, row = 0) => 1.12 * tired(row) * (stand === p.strong ? 0.88 : stand === p.weak ? 1.3 : 1) * ({ vexe: 1.3, flatte: 1.08 }[mood] ?? 1)

// ------------------------------------------------------------------- twists
// Each one bends a rule in every stand. gust: the lantern stand lends its wind.
export function weather(twist, gust = false) {
  const on = (id) => twist === id, power = on('vent') ? 1 : gust ? 0.75 : 0
  const cycle = (t, every, first) => ((t - first) % every + every) % every
  return {
    twist, power,
    wind: (t) => power * clamp(0.85 * Math.sin(t * 0.8) + 0.4 * Math.sin(t * 1.9 + 1), -1, 1),
    fog: (t) => (on('brume') ? clamp(Math.min(cycle(t, 4.4, 0) - 2.2, 4.4 - cycle(t, 4.4, 0)) * 4) : 0),
    // While a leaf goes by, whatever you send is caught. 0 to 1 across the view.
    leaf: (t) => (on('feuilles') && cycle(t, 5, 1.4) < 1.5 ? cycle(t, 5, 1.4) / 1.5 : null),
    // One second of warning, then the ground jumps. Successes count double meanwhile.
    rumble: (t) => on('eboulement') && cycle(t, 6.4, 1.5) < 1,
    quake: (t) => on('eboulement') && cycle(t, 6.4, 2.5) < 2,
    flood: on('crue'), hourglass: on('sable') ? 5 : 0, pace: on('sable') ? 1.25 : 1, wet: on('pluie'), toll: on('tour') ? 1 : 0,
  }
}

// -------------------------------------------------------------------- cheats
// The sign that gives the rival away changes at each stand. Everything else is a lure.
const lures = [['etire', 'lacet', 'gratte'], ['siffle', 'rude', 'etire', 'siffle'], ['vrai', 'poli', 'siffle', 'vrai'], ['siffle', 'poli', 'vrai', 'rude']]
export const tells = ['siffle', 'poli', 'canard', 'rien']
// first: the opening turn is honest. last: it ends on a double turn, that a rival
// you have calmed plays fairly, and an angry one never does. more: cheats added.
// bare: no sign at all over the opening turn, where both play at once: one new thing
// at a time.
export function schedule(d, stage, turns, mood, { first = false, last = false, more = 0, bare = false } = {}) {
  const calm = last && mood === 'calme', angry = last && mood === 'vexe', end = turns - 1
  const cheats = clamp((turns > 3 ? 2 : 1) + (angry ? 1 : 0) + more, 1, turns - (first || calm ? 1 : 0))
  const free = d.shuffle(Array.from({ length: turns }, (_, i) => i).filter((i) => (!first || i) && !(calm && i === end)))
  if (angry) free.sort((a, b) => (b === end) - (a === end))
  const open = free.slice(0, cheats)
  const others = d.shuffle(lures[stage])
  return Array.from({ length: turns }, (_, i) => (open.includes(i) ? { cheat: true, sign: tells[stage] } : { cheat: false, sign: bare && !i ? null : others[i % others.length] }))
}

// --------------------------------------------------------------------- kunai
export const boards = { canard: { r: 0.27, value: 1 }, poisson: { r: 0.215, value: 2 }, grelot: { r: 0.155, value: 3 }, toupie: { r: 0.25, value: -2 } }
const span = 5.8
export const decks = [
  { y: 1.5, speed: 0.5, line: ['canard', 'poisson', 'canard', 'canard'] },
  { y: 2.05, speed: -0.66, line: ['poisson', 'toupie', 'poisson', 'canard'] },
  { y: 2.6, speed: 0.82, line: ['grelot', 'toupie', 'grelot'] },
]
export const targets = decks.flatMap((deck, row) => deck.line.map((kind, i) => ({ id: row * 10 + i, row, kind, ...boards[kind], y: deck.y, x0: (i * span) / deck.line.length, speed: deck.speed })))
export const slide = (q, t) => ((((q.x0 + q.speed * t) % span) + span) % span) - span / 2
export const drowned = (y, level) => y < 1.2 + level
export function shoot(t, x, y, level = 0) {
  const near = targets.map((q) => ({ q, gap: Math.hypot(slide(q, t) - x, q.y - y) })).filter(({ q, gap }) => gap < q.r && Math.abs(slide(q, t)) < 2.2).sort((a, b) => a.gap - b.gap)[0]
  if (!near || drowned(near.q.y, level)) return { value: 0, wet: !!near }
  return { q: near.q, bull: near.gap < near.q.r * 0.36, value: near.q.value + (near.gap < near.q.r * 0.36 && near.q.value > 0 ? 1 : 0) }
}
// How far the hand strays, after `held` seconds without breathing.
export function sway(t, held, wet) {
  const end = wet ? 1.3 : 2.6
  const k = held <= 0 ? 0.17 : held < 0.55 ? mix(0.17, 0.02, held / 0.55) : held < end ? 0.02 : Math.min(0.42, 0.02 + (held - end) * 0.4)
  return [k * Math.sin(t * 2.3) + k * 0.5 * Math.sin(t * 5.1), k * Math.cos(t * 1.9 + 1) + k * 0.4 * Math.sin(t * 4.3)]
}
export const breath = (held, wet) => clamp(1 - held / (wet ? 1.3 : 2.6))

// ------------------------------------------------------------------- anneaux
export const pegs = [
  { id: 'theiere', x: -1.25, z: 2.35, value: 1 }, { id: 'bouteille', x: 0.05, z: 2.2, value: 1 }, { id: 'champignon', x: 1.3, z: 2.4, value: 1 },
  { id: 'bonhomme', x: -0.72, z: 1.5, value: 2 }, { id: 'grenouille', x: 0.78, z: 1.45, value: 2 }, { id: 'bambou', x: 0.02, z: 0.78, value: 3 },
]
export const hand = { x: 0, z: 4.5 }
export const reach = (p) => mix(1.7, 4.2, p)
// The ring leaves with the needle: up, then down again, for as long as you hold.
export const needle = (held, wet) => { const k = (held / (wet ? 0.95 : 1.35)) % 2; return k < 1 ? k : 2 - k }
// k: how far the lots wander, 0 while they behave.
export const drift = (q, t, k = 1) => q.x + 0.3 * k * Math.sin(t * 0.9 + q.z * 3 + q.x)
export const landing = (from, angle, power, wind = 0) => ({ x: from + reach(power) * Math.sin(angle) + wind * 0.42, z: hand.z - reach(power) * Math.cos(angle) })
export const soaked = (q, level) => q.z > 2.9 - 1.1 * level
export function toss(t, at, level = 0, k = 1) {
  const best = pegs.map((q) => ({ q, gap: Math.hypot(drift(q, t, k) - at.x, q.z - at.z) })).sort((a, b) => a.gap - b.gap)[0]
  if (best.gap > 0.27) return { value: 0 }
  return soaked(best.q, level) ? { value: 0, wet: true } : { q: best.q, value: best.q.value }
}

// ------------------------------------------------------------------- tambour
export const pockets = 10
// A rhythm with a face: it opens on the first beat and never strolls evenly.
export function rhythm(d, beats) {
  for (;;) {
    const list = [0, ...d.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, beats - 1)].sort((a, b) => a - b)
    if (twisted(list) > 0.3 && list.every((x, i) => i < 2 || x - list[i - 2] > 2)) return list
  }
}
// 0 for a march anybody can follow, 1 for a staircase with a step missing.
export function twisted(list) {
  if (list.length < 3) return 0
  const gaps = list.slice(1).map((x, i) => x - list[i])
  return clamp((new Set(gaps).size - 1) * 0.3 + (list.filter((x) => x % 2).length / list.length) * 0.5)
}
export const mark = (hits, asked, extra) => { const k = (hits - extra * 0.5) / Math.max(1, asked); return k > 0.94 ? 3 : k > 0.7 ? 2 : k > 0.45 ? 1 : 0 }

// ----------------------------------------------------------------- lanternes
// heat: true to climb, false to come down, null to stay where it is.
export function lift(l, heat, push, wet, dt) {
  const want = heat === null ? 0 : heat ? (wet ? 0.27 : 0.4) : -0.3
  l.v += (want - l.v) * (1 - Math.exp(-dt * 3.4))
  l.h = clamp(l.h + (l.v + push) * dt)
  if (l.h === 0 || l.h === 1) l.v = 0
}
export const band = 0.105

// ---------------------------------------------------------------------- bras
export const faces = ['force', 'gauche', 'droite', 'sourire']
export const counter = { force: { x: 0, y: 1 }, gauche: { x: -1, y: 0 }, droite: { x: 1, y: 0 }, sourire: { x: 0, y: 0 } }
export const answers = (face, x, y) => (face === 'sourire' ? Math.hypot(x, y) < 0.4 : face === 'force' ? y > 0.5 && Math.abs(x) < 0.7 : x * counter[face].x > 0.5)

// ----------------------------------------------------------------- the books
// The quests where the fair stops. How many times has the hero already played there?
export const fairs = ['feuille.a-fete', 'suna.menteurs', 'kiri.freres', 'kumo.classement', 'iwa.defaite', 'ame.larmes', 'coeur.oubli', 'coeur.feuilles', 'coeur.investiture']
export const visits = (save) => fairs.filter((id) => save?.flags?.['epreuve.' + id]).length
// Plain data only: it outlives the phase, and the game may save it.
export function ledger(run) {
  // heart: how kind the hero has been. tones: the answers given, by attitude. duck,
  // proof, thing, debt, sting: what was said or done, until it comes back.
  const fresh = { losses: 0, row: 0, crowd: 0, mood: 'calme', heart: 0, tones: {}, page: {}, tally: {}, done: [], told: [] }
  run.fete ??= {}
  for (const k in fresh) run.fete[k] ??= fresh[k]
  return run.fete
}
// The people who speak afterwards take the first star for a defeat, the second for a
// close win: whoever wins the final has two, and one is for giving it away.
export function verdict(run) {
  const f = ledger(run), sum = (k) => Object.values(f.tally).reduce((n, t) => n + t[k], 0)
  const cheats = sum('cheats'), caught = sum('caught'), wrong = sum('wrong'), eye = cheats ? caught / cheats : 0
  const sharp = eye >= 0.75, honest = wrong <= 2
  return { cheats, caught, wrong, sharp, honest, losses: f.losses, medal: f.yielded ? 1 : !f.losses && sharp && honest ? 3 : 2 }
}
