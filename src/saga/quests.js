import { apply, check, underway } from './state.js'
import { locate } from './places.js'
import { edition, resume } from './reprises.js'

// The quest engine owns progress only. The world layer spawns people, draws
// markers and reports what the player did through event().
// Was this step passed over? A game begun before `skipped` was kept can only be
// asked again: today's answer is the best guess there is.
export const passed = (save, s, steps, i) => (s.skipped ? s.skipped.includes(i) : !check(save, steps[i].if))

export function questLog(save, book, notify = () => {}) {
  // The steps of a quest may have changed since this game was saved (reprises.js).
  // Without a list, a quest that lost steps goes on at its last one.
  const displaced = []
  for (const [id, s] of Object.entries(save.quests)) {
    const steps = book.quests[id]?.steps, last = (steps?.length ?? 0) - 1
    if (last < 0 || !underway(s)) continue
    if (resume(id, s, steps)) displaced.push(id)
    if (s.step > last) Object.assign(s, { step: last, found: [] })
  }
  const state = (id) => save.quests[id]
  const current = (id) => {
    const q = book.quests[id], s = state(id)
    return q && underway(s) ? q.steps[s.step] : null
  }
  function run(effects) {
    const list = [].concat(effects || [])
    apply(save, list)
    for (const effect of list) {
      if (effect.start) start(effect.start)
      if (effect.advance) next(effect.advance)
      if (effect.close) close(effect.close)
    }
  }
  function start(id) {
    // Incomplete quest data must not prevent the game from starting.
    if (!book.quests[id] || state(id)) return false
    save.quests[id] = { step: 0, found: [], skipped: [], ...(edition(id) && { v: edition(id) }) }
    if (!save.tracked || book.quests[id].kind === 'main') save.tracked = id
    notify('start', id)
    skip(id)
    return true
  }
  // The story moves on without a quest: no reward, no marker, never offered
  // again. what: an id, a list, or { kind } for every quest of that kind.
  // Only a quest already begun and not finished can be closed.
  function close(what) {
    const ids = what?.kind ? active().filter((id) => book.quests[id].kind === what.kind) : [].concat(what)
    for (const id of ids) {
      if (!book.quests[id] || !underway(state(id))) continue
      state(id).closed = true
      if (save.tracked === id) save.tracked = null
      version++
      notify('closed', id)
    }
  }
  // Optional steps whose condition fails are passed silently. The save keeps
  // which ones: nobody follows after a walk that never took place.
  function skip(id) {
    const q = book.quests[id], s = state(id)
    while (underway(s) && q.steps[s.step] && !check(save, q.steps[s.step].if)) {
      s.skipped ??= q.steps.flatMap((_, i) => (i < s.step && passed(save, s, q.steps, i) ? [i] : []))
      s.skipped.push(s.step)
      advance(id)
    }
  }
  function advance(id) {
    const q = book.quests[id], s = state(id)
    s.step++
    s.found = []
    delete s.won
    if (s.step < q.steps.length) return
    s.done = true
    if (save.tracked === id) save.tracked = null
    run(q.reward)
    notify('done', id)
    open()
  }
  function next(id) {
    const s = state(id)
    if (!underway(s)) return false
    const step = book.quests[id].steps[s.step]
    // Run the effects before moving on: they may start a neighbouring quest.
    run(step.do)
    if (!underway(s) || book.quests[id].steps[s.step] !== step) return true
    advance(id)
    if (underway(s)) {
      skip(id)
      if (underway(s)) notify('step', id)
    }
    return true
  }
  let version = 0
  // Some quests open by themselves as soon as the world allows it.
  function open() {
    version++
    for (const [id, q] of Object.entries(book.quests)) if (q.auto && !state(id) && check(save, q.if)) start(id)
  }
  const active = () => Object.keys(save.quests).filter((id) => book.quests[id] && underway(state(id)))
  // What a journal shows, each group in the order the quests began.
  function journal() {
    const pages = { active: [], done: [], closed: [] }
    for (const id of Object.keys(save.quests)) if (book.quests[id]) pages[state(id).closed ? 'closed' : state(id).done ? 'done' : 'active'].push(id)
    return pages
  }

  function event(type, data = {}) {
    version++
    let moved = false
    for (const id of active()) {
      const step = current(id), s = state(id)
      if (!step || step.kind !== type || (data.quest && data.quest !== id)) continue
      if (type === 'find') {
        if (!Number.isInteger(data.spot) || !step.spots[data.spot] || s.found.includes(data.spot)) continue
        s.found.push(data.spot)
        moved = true
        if (s.found.length >= (step.need ?? step.spots.length)) next(id)
        continue
      }
      if (type === 'talk' && (data.who !== step.who || (data.talk && data.talk !== step.talk))) continue
      if (type === 'walk' && data.who !== step.who) continue
      if (type === 'fight' && data.foe !== step.foe) continue
      if (type === 'trial' && data.game !== step.game) continue
      if (type === 'wait' && data.hour !== step.hour) continue
      if (type === 'chapter' && data.n !== step.n) continue
      moved = next(id) || moved
    }
    return moved
  }

  // Everything the map, the compass and the world need to draw right now.
  // Asked several times a frame: worked out again only when something changed.
  let memo = [], memoKey = ''
  function markers() {
    const key = [version, save.hour, save.xp, save.money, save.rank, save.secrets.length, save.tracked].join()
    if (key === memoKey) return memo
    const out = []
    const add = (quest, at, extra) => out.push({ quest, kind: book.quests[quest].kind, tracked: save.tracked === quest, ...locate(at), ...extra })
    for (const id of active()) {
      const step = current(id)
      if (step.kind === 'find')
        step.spots.forEach((spot, i) => state(id).found.includes(i) || add(id, spot.at, { spot: i, text: step.goal }))
      else {
        // A walk starts where the companion waits, then leads to its end.
        const home = book.people[step.who]?.at, at = step.kind === 'walk' ? (state(id).joined ? step.to : step.at || home || step.to) : step.at || step.to || home
        if (at) add(id, at, { text: step.goal, who: step.who })
      }
    }
    for (const [id, q] of Object.entries(book.quests)) {
      if (state(id) || q.auto || !q.from || q.hidden || !check(save, q.if)) continue
      const at = q.from.at || book.people[q.from.who]?.at
      if (at) add(id, at, { offer: true, who: q.from.who, text: q.hook || q.title })
    }
    memoKey = key
    return (memo = out)
  }
  // The step where such a game goes on may not concern this player.
  for (const id of displaced) skip(id)
  open()
  return { start, next, close, event, active, journal, current, markers, run, open, touch: () => { version++ }, track(id) { if (underway(state(id))) save.tracked = id } }
}
