// Pure rules of the investigation: no scene, no page. Same options, same case.
//
// The writer gives witnesses, clues, lies and culprits as free text. What the
// player can deduce comes from here: at which watch of the night each clue was
// left (the order of the list is the order of the night), who saw whom, who has
// an alibi, and how each suspect walks.
import { dice, hash } from '../ruse/hasard.js'
import { check } from '../../state.js'
import { locate } from '../../places.js'
import { along } from '../action/streets.js'
import { degrees, fill, where } from './textes.js'

// A quest whose truth is this word has nobody to blame. It is not a person.
export const nobody = 'personne'

export const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const clamp = (x) => Math.max(0, Math.min(1, x))

export const tempers = ['craintif', 'fier', 'bavard']
export const tones = ['rassurer', 'presser', 'taire']
// The most a tone can draw out of a temper, when it is well played.
export const yields = {
  craintif: { rassurer: 2, presser: 0, taire: 1 },
  fier: { rassurer: 0, presser: 2, taire: 0 },
  bavard: { rassurer: 1, presser: 1, taire: 2 },
}
export const heaps = ['caisse', 'panier', 'sac', 'jarre', 'feuilles']
export const gaits = ['boite', 'sautille', 'traine', 'recule', 'penche', 'balance', 'pointe', 'guette']
const deepest = 4, confronted = 3
// He sweeps the streets of the five towns: he may have seen the hero at work.
const quests = ['feuille.a-robe', 'suna.tapis', 'iwa.bille', 'kumo.moustache', 'kiri.chaine', 'liens.rino']
export const visits = (save) => quests.filter((id) => save?.flags?.['epreuve.' + id]).length

// What each twist changes for the player. Missing: as in the plain version.
//   piles     heaps in each place            dig      seconds to search one
//   sweep     seconds the sweeper needs      pace     his speed
//   gain      baits found in a wrong heap    reach    how far he sees a bait
//   guard     how far from his cart he must be lured
//   roll      metres a dropped bait rolls    quake    seconds between two tremors
//   float     metres the heaps drift         pulse    seconds between two readings of the scent
//   melt      seconds before a clue spoils on its own   shelter  he stops in the rain
//   rain      tea poured by the sky          shuffle  the statement changes order at each reading
const plain = { piles: 7, dig: 1.1, sweep: 4.4, pace: 1.9, gain: 1, reach: 28, guard: 5.5, roll: 0, quake: 0, float: 0, pulse: 0, melt: 0, shelter: 0, rain: 0, shuffle: false }
const weathers = {
  feuilles: { piles: 12, gain: 2, sweep: 3.2 },
  sable: { dig: 2.3, pace: 1.4 },
  eboulement: { quake: 17 },
  vent: { roll: 9, shuffle: true },
  brume: { pulse: 3.4 },
  pluie: { rain: 0.05, melt: 75, shelter: 6 },
  crue: { float: 3.4 },
  tour: { reach: 400, guard: 9 },
}
export const weather = (twist) => ({ ...plain, ...weathers[twist] })

// A place of the quest often has no name of its own: say where it lies.
export function places(clues, base) {
  const spots = clues.map((c) => {
    const p = c.at?.site ? locate(c.at) : { x: c.at?.x ?? base.x, z: c.at?.z ?? base.z }
    const wind = where.winds[(Math.round((Math.atan2(p.x - base.x, base.z - p.z) * 4) / Math.PI) + 8) % 8]
    return { x: p.x, z: p.z, far: gap(p, base), name: c.at?.name || fill(where.side, { l: wind }) }
  })
  for (const p of spots) {
    const twins = spots.filter((q) => q.name === p.name).sort((a, b) => a.far - b.far), k = twins.indexOf(p)
    if (twins.length > 1) p.label = p.name + ', ' + (k ? (p === twins.at(-1) ? where.last : where.next[k - 1] ?? fill(where.metres, { n: Math.round(p.far) })) : where.first)
  }
  return spots.map((p) => ({ x: p.x, z: p.z, name: p.label ?? p.name }))
}

export function dossier(options, base = { x: 0, z: 0 }) {
  const luck = dice(hash(JSON.stringify(options))), list = options.clues, spots = places(list, base)
  const clues = list.map((c, i) => ({ id: c.id, name: c.name, note: c.note, place: spots[i], watch: i + 1, heap: luck.pick(heaps) }))
  const clue = (id) => clues.find((c) => c.id === id)
  const lies = options.lies.filter((l) => clue(l.clue)).map((l) => ({ ...l, clue: clue(l.clue) }))
  // Liars are always heard in full. With a long list, the others only sign their statement.
  const liars = new Set(lies.map((l) => l.who)), all = options.witnesses
  const kept = new Set([...all.filter((w) => liars.has(w.who)), ...all.filter((w) => !liars.has(w.who))].slice(0, deepest).map((w) => w.who))
  const ranked = [...kept].sort((a, b) => hash(a) - hash(b))
  const witnesses = all.map((w) => ({ ...w, deep: kept.has(w.who), temper: tempers[Math.max(0, ranked.indexOf(w.who)) % 3], facts: [] }))
  const deep = witnesses.filter((w) => w.deep)

  // With nobody to blame, the shadow walks like none of them, and the list ends with a way to say so.
  const none = options.truth === nobody, people = options.culprits.filter((c) => c.who !== nobody)
  const culprits = none || people.some((c) => c.who === options.truth) ? people : [...people, { who: options.truth, text: '' }]
  const steps = luck.shuffle(gaits), listed = luck.shuffle(culprits)
  if (none) listed.push({ text: '', ...options.culprits.find((c) => c.who === nobody), who: nobody, nobody: true })
  const suspects = listed.map((c, i) => ({ ...c, gait: steps[i % steps.length] }))
  const innocents = suspects.filter((c) => c.who !== options.truth).map((c) => c.who)

  // Someone other than the liar saw them outside, at the watch of their clue.
  const main = lies[0] ?? null
  const seer = main && (deep.find((w) => w.who !== main.who && w.who !== options.truth) ?? deep.find((w) => w.who !== main.who))
  const sight = main && { kind: 'heure', who: main.who, clue: main.clue.id, watch: main.clue.watch, from: seer?.who ?? null }
  // Nobody slept all night and walked in the street too. One innocent at least is
  // left without an alibi, so that the last phase is not solved by crossing names.
  const asleep = innocents.filter((who) => who !== main?.who), homebodies = asleep.length < innocents.length ? asleep : asleep.slice(1)
  const pool = [
    ...clues.map((c) => ({ kind: 'lieu', clue: c.id })),
    ...homebodies.map((who) => ({ kind: 'alibi', who })),
    ...clues.map((c) => ({ kind: 'ordre', clue: c.id, watch: c.watch })),
  ]
  const fits = (w, f) => f.who !== w.who && !(f.kind === 'lieu' && lies.some((l) => l.who === w.who && l.clue.id === f.clue))
  // One of each kind first, so that every later phase gets some help.
  for (const kinds of [['alibi', 'lieu', 'ordre'], ['lieu', 'ordre', 'alibi']])
    deep.forEach((w, i) => {
      if (w === seer && !w.facts.length) return w.facts.push(sight)
      for (const kind of kinds.map((_, k) => kinds[(k + i) % 3])) {
        const k = pool.findIndex((f) => f.kind === kind && fits(w, f))
        if (k >= 0) return w.facts.push({ ...pool.splice(k, 1)[0], from: w.who })
      }
    })
  return {
    question: options.question, truth: options.truth, none, witnesses, deep, clues, clue, suspects, innocents, sight,
    lies: lies.slice(0, confronted), chain: lies.slice(confronted), weather: weather(options.twist),
    confidences: deep.reduce((n, w) => n + Math.min(w.facts.length, 2), 0),
  }
}

export const sentences = (text = '') => String(text).split(/(?<=[.!?])\s+/).map((t) => t.trim()).filter(Boolean)
// What somebody says in a written talk of the book, without the others' lines.
// save: leaves out what this player could not have heard.
export const spoken = (book, talk, who, save) => {
  const heard = (x) => !save || check(save, x?.if)
  return Object.values(book?.talks?.[talk]?.nodes ?? {}).filter(heard).flatMap((n) => n.say ?? []).filter((l) => l[0] === who && heard(l[2])).map((l) => l[1]).join(' ')
}
// The beginning of a text, cut where a person would stop for breath: after a
// sentence, else after a clause, else after a word that can end one.
const hanging = /\s(?:[ldcjmnst]’|qu’|l[ae]s?|une?|des?|du|et|ou|à|au|aux|que|qui|pour|par|en|dans|sur|avec|pas|ce|cette|ma|mon|sa|son|ses|trop)$/i
export function brief(text, n = 70) {
  const t = String(text).trim()
  if (t.length <= n) return t
  const head = t.slice(0, n), last = (sign) => [...head.matchAll(sign)].at(-1)?.index ?? -1
  let end = last(/[.!?](?=\s|$)/g) + 1
  if (end < 14) end = last(/\s?[,;:](?=\s)/g)
  let cut = head.slice(0, end < 14 ? head.lastIndexOf(' ') : end)
  while (hanging.test(cut)) cut = cut.replace(hanging, '')
  if (!/[.!?]$/.test(cut)) cut = cut.replace(/[\s,;:]+$/, '') + '.'
  return cut.split('«').length > cut.split('»').length ? cut + '\u00a0»' : cut
}
// What is left of a note once the clue has been swept.
export const worn = (note) => {
  const words = String(note).split(/\s+/)
  return words.slice(0, Math.max(2, Math.ceil(words.length * 0.4))).join(' ').replace(/[,;:.]+$/, '') + '…'
}

// The scent, from the distance to the nearest clue still hidden.
export const scent = (d) => 0.45 * clamp(1 - d / 45) + 0.55 * clamp(1 - (d - 1) / 7)
export const burning = 0.92
export const warmth = (v) => degrees[[0.2, 0.42, 0.66, burning].filter((k) => v >= k).length]

// The sweeper. route(a, b) returns points to walk through; tell(event, data)
// reports what he does. He knows nothing of the player's hands, only of the dirt.
export function sweeper(route, start, w, tell) {
  const c = { x: start.x, z: start.z, yaw: 0, speed: 0, mode: 'attente', zone: null, pile: null, bait: null, cart: null, listen: 0, busy: 0, pace: w.pace }
  let line = null, gone = 0, clock = 0
  function walk(dt, to, stop, pace = c.pace) {
    if (!line || gap(line.to, to) > 1.2) {
      line = { to: { x: to.x, z: to.z }, way: along(route(c, to)) }
      gone = 0
    }
    if (gone >= line.way.length - stop) {
      c.speed = 0
      return true
    }
    gone += pace * dt
    const q = line.way.at(gone)
    Object.assign(c, { x: q.x, z: q.z, yaw: q.yaw, speed: pace })
    return false
  }
  // Works on the spot. True once finished.
  function work(dt, seconds) {
    c.speed = 0
    c.busy += dt
    if (c.busy < seconds) return false
    c.busy = 0
    line = null
    return true
  }
  c.step = (dt, zones, baits) => {
    clock += dt
    if (c.listen > 0) {
      c.listen -= dt
      c.speed = 0
      c.mode = 'ecoute'
      return
    }
    if (w.shelter && clock % (w.shelter * 3) > w.shelter * 2) {
      if (c.mode !== 'abri') tell('abri')
      c.mode = 'abri'
      c.speed = 0
      return
    }
    if (!c.bait) {
      c.bait = baits.filter((b) => !b.gone && gap(b, c) < w.reach).sort((a, b) => gap(a, c) - gap(b, c))[0] ?? null
      if (c.bait) {
        c.busy = 0
        tell('papier')
      }
    }
    if (c.bait) {
      c.mode = 'papier'
      if (c.cart) c.cart.held = false
      if (walk(dt, c.bait, 0.6, c.pace * 1.25) && work(dt, 2.4)) {
        c.bait.gone = true
        c.bait = null
      }
      return
    }
    if (c.cart) {
      const { cart } = c
      if (gap(c, cart) > 1.6 && !cart.held) {
        c.mode = 'retour'
        if (!walk(dt, cart, 1.2, c.pace * 1.15)) return
      }
      cart.held = true
      c.mode = 'chariot'
      const there = walk(dt, cart.goal, 1, cart.pace), d = gap(c, cart) || 1
      if (d > 1.25) {
        cart.x = c.x + ((cart.x - c.x) / d) * 1.25
        cart.z = c.z + ((cart.z - c.z) / d) * 1.25
        cart.yaw = Math.atan2(cart.x - c.x, cart.z - c.z)
      }
      if (there) tell('feu')
      return
    }
    const dirty = (z) => !z.found && z.piles.some((p) => !p.swept && !p.open)
    if (!c.zone || !dirty(c.zone)) {
      c.zone = zones.filter(dirty).sort((a, b) => gap(a, c) - gap(b, c))[0] ?? null
      c.pile = null
      c.busy = 0
      if (c.zone) tell('zone', c.zone)
    }
    if (!c.zone) {
      c.mode = 'repos'
      c.speed = 0
      return
    }
    if (!c.pile || c.pile.open || c.pile.swept) {
      c.pile = c.zone.piles.filter((p) => !p.swept && !p.open).sort((a, b) => gap(a, c) - gap(b, c))[0]
      c.busy = 0
    }
    c.mode = 'marche'
    if (!walk(dt, c.pile, 0.9)) return
    c.mode = 'balaie'
    if (!work(dt, w.sweep)) return
    c.pile.swept = true
    if (c.pile.clue && !c.zone.spoiled) {
      c.zone.spoiled = true
      tell('sali', c.zone)
    } else tell('propre', c.zone)
  }
  return c
}

// Medals. Four things a player can see for themselves, each from 0 to 1.
export function marks(run) {
  const ratio = (a, b) => (b ? clamp(a / b) : 0)
  return {
    temoins: ratio(run.told ?? 0, run.tellable ?? 0),
    indices: ratio((run.clues ?? []).filter((c) => !c.worn).length, (run.clues ?? []).length),
    mensonge: clamp(run.credit ?? 0),
    fil: clamp(1 - 0.3 * (run.knots ?? 0)) * (run.threaded ? 1 : 0),
  }
}
export function medals(run) {
  const four = Object.values(marks(run)), total = four.reduce((a, b) => a + b, 0) / 4, wrong = run.struck?.length ?? 0
  if (wrong > 1 || total < 0.4) return 1
  // The best medal forgives slips, not a part of the investigation done badly.
  return wrong || total < 0.8 || Math.min(...four) <= 0.5 || run.failures ? 2 : 3
}

// ---------------------------------------------------------------- the statement
// One sheet per sentence. Each reading changes a word: the liar's own sentence
// every time, an innocent one only every other time. claims.quote: a sentence of
// their talk, written by hand; without it, two are taken from the talk itself.
//   { before, word, was, after, lie, talk, hic }   was: the word crossed out
export function statement({ lie, clue, others, talk, second, claims, hedges, words }, luck) {
  const free = claims.quote ? [claims.quote]
    : sentences(talk).filter((t) => t.length > 12 && t.length < 76).slice(0, 2).map((t) => [t.replace(/[.!?]+$/, ''), hedges, t.match(/[!?]$/)?.[0] ?? '.'])
  const sheets = second
    ? [...luck.shuffle(claims.after).slice(0, 3).map((c) => ({ c, l: clue.place.name })), { c: claims.second, lie: true, l: clue.place.name }]
    : [
      ...free.map((c) => ({ c, talk: true })),
      ...others.slice(0, 1).map((o) => ({ c: claims.other, l: o.place.name })),
      { c: luck.pick(claims.lie), lie: true, l: clue.place.name },
      ...luck.shuffle(claims.calm).slice(0, 4 - free.length - Math.min(1, others.length)).map((c) => ({ c })),
    ]
  const [first, ...rest] = sheets
  const order = [first, ...luck.shuffle(rest)]
  return order.map((x, i) => {
    const say = (text) => words(text, { l: x.l })
    return {
      lie: !!x.lie, talk: !!x.talk,
      at(reading) {
        const step = (n) => Math.min(x.c[1].length - 1, x.lie ? n : Math.floor((n + (i % 2)) / 2)), now = step(reading), old = reading ? step(reading - 1) : now
        return { before: say(x.c[0]), word: say(x.c[1][now]), was: old === now ? '' : say(x.c[1][old]), after: say(x.c[2]) }
      },
    }
  })
}
