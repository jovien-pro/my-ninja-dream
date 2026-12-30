import { hash } from '../action/dice.js'

// Who speaks, and who has to wait. The kit lets an urgent line cut any other
// one; a convoy where everybody comments would then never finish a sentence.
// Here chatter gives way at once, but an event waits until the line before it
// has been read, and is dropped when it comes too late to be funny.
export const reading = (text) => 1.2 + text.split(/\s+/).length / 2.9

// A list deals sentences of its usual speaker, pairs [role, sentence], or short
// exchanges [[role, sentence], …]: always read as an exchange.
export const exchange = (who, entry) => {
  if (!entry?.length) return [[who, '']]
  if (typeof entry === 'string') return [[who, entry]]
  return typeof entry[0] === 'string' ? [entry] : entry
}

// `heard`: what has been said since the beginning of the journey, retries
// included. Plain numbers, because the journey can be saved.
export function voices(st, name, heard = [], luck = st.luck) {
  const queue = [], pools = new Map()
  let last = { at: -99, need: 0, level: 0 }, groups = 0, begun = 0
  const known = (text) => heard.includes(hash(text))
  const note = (text, level) => {
    last = { at: st.clock, need: reading(text), level }
    if (!known(text)) heard.push(hash(text))
  }
  // Even chatter keeps the floor until half of it has been read.
  const quiet = (share) => st.clock - last.at >= last.need * share
  const free = () => quiet(last.level ? 0.75 : 0.55)
  const speak = (who, text, level) => {
    if (known(text) || !st.say(name(who), text, { urgent: true })) return false
    note(text, level)
    return true
  }
  // Something of the list nobody has heard yet. When there is nothing left,
  // silence: a joke told twice is worse than none.
  const deal = (who, list, every) => {
    if (st.clock < (pools.get(list) ?? -99)) return null
    const left = [].concat(list).map((e) => exchange(who, e)).filter((e) => e[0][1] && !known(e[0][1]) && !queue.some((q) => q.text === e[0][1]))
    if (!left.length) return null
    pools.set(list, st.clock + every)
    return luck.pick(left)
  }
  // An exchange stands or falls as a whole: an answer without its question is
  // worse than silence. `until`: too late to begin it.
  const group = (pairs, hold, kind, tag) => {
    const g = ++groups
    return pairs.map(([who, text]) => ({ who, text, kind, tag, g, until: st.clock + hold }))
  }
  const drop = (test) => {
    for (let i = queue.length; i--;) if (test(queue[i])) queue.splice(i, 1)
  }
  // Behind the exchange under way and the rules already waiting.
  const place = () => {
    const i = queue.findIndex((q) => q.g !== begun && q.kind !== 'rule')
    return i < 0 ? queue.length : i
  }
  const next = (level) => {
    const q = queue.shift()
    begun = q.g
    for (const o of queue) if (o.g === q.g) o.until = st.clock + 25
    return speak(q.who, q.text, level ?? (q.kind === 'event' ? 1 : 2))
  }
  const self = {
    get talking() { return queue.length > 0 },
    // Everything said, and read: the camera may cut.
    get settled() { return !queue.length && quiet(0.9) },
    known,
    // Small talk: only into silence. True once the first sentence is out.
    tell(who, list, { every = 9, urgent = false } = {}) {
      if (urgent) return self.shout(who, list, { every })
      if (st.filming || queue.length || !quiet(1)) return false
      const pairs = deal(who, list, every)
      if (!pairs) return false
      queue.push(...group(pairs, 1, 'talk'))
      return next(0)
    },
    // Something just happened, or a rule the player needs right now. It waits
    // for the end of the exchange; a rule sends the small talk home.
    shout(who, list, { every = 1.2, rule = false } = {}) {
      if (st.filming) return false
      const pairs = deal(who, list, every)
      if (!pairs) return false
      const busy = queue.length > 0
      drop((q) => q.g !== begun && (q.kind === 'event' || (rule && q.kind === 'talk')))
      const lines = group(pairs, rule ? 14 : 2.8, rule ? 'rule' : 'event')
      queue.splice(rule ? place() : queue.length, 0, ...lines)
      if (free() && (rule || !busy)) next()
      return true
    },
    // An exchange, one line after the other. `now` puts it before the small
    // talk, `fresh` cuts even the exchange under way. What has to be known now
    // is never the one to make room.
    scene(list, { now = false, fresh = false, tag = '' } = {}) {
      if (fresh) queue.length = 0
      else if (now) drop((q) => q.g !== begun && q.kind !== 'rule')
      const left = list.filter(([, text]) => text && !known(text))
      // Too much to say before it stops being true: whatever came last and has
      // not begun makes room.
      while (queue.length > 3 && queue.some((q) => q.g !== begun && q.kind !== 'rule')) {
        const late = queue.findLast((q) => q.g !== begun && q.kind !== 'rule').g
        drop((q) => q.g === late)
      }
      const lines = group(left, 16 + queue.length * 3, now ? 'rule' : 'talk', tag)
      queue.splice(now ? place() : queue.length, 0, ...lines)
      if (now && queue.length && free()) next(2)
    },
    forget: (tag) => drop((q) => q.tag === tag),
    // The camera has its own lines: they are never cut by a shout, and a shot
    // lasts as long as its sentence needs. frame: the lens, chosen when the shot
    // begins, once everybody stands where they will be. rise: metres it then climbs.
    film(list, done) {
      queue.length = 0
      st.film(list.map((s) => {
        const said = s.text && !known(s.text)
        return { ...s, ...(said ? { who: name(s.who), seconds: Math.max(s.seconds, reading(s.text) * 0.92) } : { text: null }), start() {
          s.start?.()
          if (s.frame) Object.assign(this, s.frame())
          if (s.rise) this.from2 = { ...this.from, y: this.from.y + s.rise }
          if (said) note(s.text, 2)
        } }
      }), done)
    },
    tick() {
      while (queue.length && queue[0].until < st.clock) {
        const { g } = queue[0]
        drop((q) => q.g === g)
      }
      if (st.filming || !queue.length || !quiet(queue[0].kind === 'talk' ? 1 : 0.75)) return
      next()
    },
  }
  return self
}
