import { check } from './state.js'

// Runs one conversation. The view only calls line, choices, next and pick.
export function conversation(save, book, log, id) {
  const talk = book.talks[id]
  if (!talk) throw new Error('Dialogue inconnu : ' + id)
  let node, key, index = 0, over = false
  const fill = (text) => text.replaceAll('{nom}', save.name)
  const say = () => (node.say || []).filter((l) => check(save, l[2]?.if))
  function enter(next) {
    if (!next) return close()
    key = next
    node = talk.nodes[next]
    if (!node) throw new Error('Réplique inconnue : ' + id + ' → ' + next)
    if (!check(save, node.if)) return enter(node.else)
    index = 0
    save.seen[id + '.' + key] = true
    log.run(node.do)
    if (!say().length && !choices().length) enter(node.to)
  }
  function close() {
    over = true
    node = null
  }
  const choices = () => (node?.pick || []).filter((p) => check(save, p.if))
  const atEnd = () => index >= say().length - 1
  enter([].concat(talk.start).map((s) => (typeof s === 'string' ? { to: s } : s)).find((s) => check(save, s.if))?.to)
  return {
    id,
    // Who is seated from the first word on: see sit() in monde/stage.js.
    assis: talk.assis,
    get over() { return over },
    get node() { return key },
    // Everybody who may still say something, whatever the path: a line whose
    // `if` fails now calls nobody.
    get voices() { return [...new Set(Object.values(talk.nodes).flatMap((n) => (n.say || []).filter((l) => check(save, l[2]?.if)).map((l) => l[0])))] },
    get line() {
      if (over) return null
      const [who, text, extra = {}] = say()[index] || say().at(-1) || [talk.who, '']
      return { who, name: who === 'hero' ? save.name : book.people[who]?.name || who, text: fill(text), mood: extra.mood || 'calme', shot: extra.shot, assis: extra.assis, ...(extra.direction && { direction: extra.direction }) }
    },
    get choices() { return over || !atEnd() ? [] : choices().map((p, i) => ({ i, text: fill(p.text), tone: p.tone, read: !!p.to && !!save.seen[id + '.' + p.to] })) },
    next() {
      if (over) return false
      if (!atEnd()) index++
      else if (choices().length) return false
      else enter(node.to)
      return !over
    },
    pick(i) {
      const option = choices()[i]
      if (over || !atEnd() || !option) return false
      log.run(option.do)
      enter(option.to)
      return !over
    },
  }
}

// Who gives which quests, worked out once for a book.
const givers = new WeakMap()
function offersOf(book) {
  let map = givers.get(book)
  if (map) return map
  givers.set(book, (map = new Map()))
  for (const entry of Object.entries(book.quests)) {
    const who = entry[1].from?.who
    if (who) map.set(who, [...(map.get(who) || []), entry])
  }
  return map
}

// What a person says when the player walks up to them, best match first:
// a quest step, then a quest they offer, then their everyday lines.
// quests: the ones that call them to the place where they stand, if known. A
// scene written for another place waits for that place. here(at): is it this one,
// for somebody who walks with the hero and could open it anywhere.
export function greeting(save, book, log, who, quests = null, here = () => true) {
  for (const id of log.active()) {
    const step = log.current(id)
    if (step?.kind === 'talk' && step.who === who && (!quests || quests.includes(id)) && here(step.at, id)) return { talk: step.talk, quest: id }
  }
  for (const [id, q] of offersOf(book).get(who) || [])
    if (!save.quests[id] && !q.auto && check(save, q.if) && here(q.from.at, id)) return { talk: q.from.talk, offer: id }
  const chat = (book.people[who]?.chat || []).find((c) => check(save, c.if))
  return chat ? { talk: chat.talk } : null
}
