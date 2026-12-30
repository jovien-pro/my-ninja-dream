import { check, underway } from '../state.js'
import { passed } from '../quests.js'
import { gap, locate } from '../places.js'

// Who is where right now, derived from the story alone: nothing to save.
// A companion keeps following after a walk that took place, until the quest
// ends or a later step says `leave`.
export function companions(save, book) {
  const out = new Map()
  for (const [id, s] of Object.entries(save.quests)) {
    const steps = book.quests[id]?.steps
    if (!steps || !underway(s)) continue
    for (let i = 0; i <= s.step && i < steps.length; i++) {
      const step = steps[i]
      if (step.leave) for (const [who, quest] of out) if (quest === id) out.delete(who)
      if (step.kind === 'walk' && (i < s.step ? !passed(save, s, steps, i) : s.joined)) out.set(step.who, id)
    }
  }
  return out
}

// One person can have several sheets, one for each place: { as: 'nao', at }.
export const same = (book, id) => book.people[id]?.self || id
// A condition that can stop being true tells of a stay: meanwhile the person
// is away from home. One that lasts forever opens one more home.
const passing = (condition) => !!condition && Object.entries(condition).some(([key, value]) =>
  ['active', 'step', 'not', 'hour'].includes(key) || (['all', 'any'].includes(key) && value.some(passing)))
// The quest whose current step this sheet was written for, if any: the person
// takes part in that very scene, even when another quest waits for them in town.
function staged(save, condition) {
  for (const [key, value] of Object.entries(condition ?? {})) {
    if (key === 'step' && check(save, { step: value })) return value[0]
    const inside = ['all', 'any'].includes(key) && value.map((c) => staged(save, c)).find(Boolean)
    if (inside) return inside
  }
  return null
}

// Every place where the story wants somebody, person by person. Where a quest
// calls them, they are not at home in the same town.
export function claims(save, book) {
  const out = new Map(), follow = companions(save, book)
  const put = (id, at, why, quest = null) => {
    const person = book.people[id]
    if (!person || !(at ||= person.at)) return
    const key = same(book, id)
    if (!out.has(key)) out.set(key, [])
    const list = out.get(key), spot = locate(at), twin = list.find((c) => c.id === id && gap(c, spot) < 0.5)
    const claim = twin || { id, person, mode: 'stand', why, quests: [], ...spot }
    if (!twin) list.push(claim)
    if (quest) claim.quests.push(quest)
    if (quest && quest === save.tracked) claim.tracked = true
    return claim
  }
  // `if` hides someone from the street, never from the quest that calls them.
  for (const [id, s] of Object.entries(save.quests)) {
    const step = underway(s) && book.quests[id]?.steps[s.step]
    if (!step) continue
    if (step.who) put(step.who, step.at, 'step', id)
    if (step.kind === 'fight') [step.foe, ...(step.with ?? [])].forEach((foe, i) => {
      const person = book.foes[foe]?.person, claim = person && put(person, step.at, 'step', id)
      // Side by side, never in one another.
      if (claim && i && step.at) claim.x += i % 2 ? 1.5 : -1.5
    })
  }
  for (const [id, q] of Object.entries(book.quests))
    if (q.from && !q.auto && !q.hidden && !save.quests[id] && check(save, q.if)) put(q.from.who, q.from.at, 'offer', id)
  for (const [id, person] of Object.entries(book.people)) {
    if (!check(save, person.if)) continue
    const quest = person.as ? staged(save, person.if) : null
    const claim = put(id, null, quest ? 'scene' : person.as && passing(person.if) ? 'stay' : 'home')
    if (claim && quest === save.tracked && quest) claim.tracked = true
  }
  for (const [key, list] of out) {
    const away = list.some((c) => c.why === 'stay' || c.why === 'scene'), at = (why, site) => list.some((c) => c.why === why && c.site === site)
    // Already in the scene, then called on that very spot: whoever is called answers.
    const called = (c) => list.some((o) => o.why === 'step' && gap(o, c) < 3)
    out.set(key, list.filter((c) => c.quests.length || (c.why === 'scene' && !called(c)) || !at('step', c.site) && (c.why === 'stay' || !away && !at('offer', c.site))))
  }
  for (const [id, quest] of follow) if (book.people[id]) out.set(same(book, id), [{ id, person: book.people[id], mode: 'follow', quests: [quest] }])
  return out
}

// One body for each person: where the player comes looking for them. The quest
// being followed weighs more, and so does the place they already hold.
export function placed(wanted, hero = null, before = null) {
  const out = new Map()
  for (const list of wanted.values()) {
    let best = list[0], least = Infinity
    if (list.length > 1) for (const c of list) {
      const held = before?.get(c.id), here = held && gap(held, c) < 0.5
      const weight = (hero ? gap(hero, c) : 1) * (c.tracked ? 0.5 : 1) * (here ? 0.7 : 1)
      if (weight < least) [best, least] = [c, weight]
    }
    if (best) out.set(best.id, best)
  }
  return out
}
export const presence = (save, book, hero, before) => placed(claims(save, book), hero, before)
