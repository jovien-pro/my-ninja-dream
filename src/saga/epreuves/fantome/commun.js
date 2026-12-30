import { near, facing } from '../ruse/scene.js'
import { chamber } from './chambre.js'
import { object, hung } from './objets.js'
import { places, rulesFor, kindOf } from './regles.js'
import { rules as words, twists, forms, fill, slip } from './textes.js'
import { voiceOf } from './voix/index.js'

// What the four phases share: the room, the neighbour who swears that it is empty,
// the rules of the twist, and the counting of slips.
export function setting(s, id, { keep = 1, two = false, her: [x, z] = [4.75, 1.15] } = {}) {
  const voice = voiceOf(s.options.name, s.ctx.save), me = voice.who, who = forms(s.options.name), other = forms(me.name), list = s.options.objects, { run } = s
  const room = chamber(s, { keep, two, token: voice.token }), place = room.at(x, z), her = s.actor(me, { x: place.x, z: place.z, yaw: s.yaw(Math.PI) })
  const names = { ...who, v: other.N, dv: other.de, av: other.a, mark: voice.mark }
  const bags = {}, steps = [], still = { x: 0, z: 0, since: 0 }
  // Only the phase that starts over is told so. A failure elsewhere is not news.
  const been = (run.been ??= []), again = been.includes(id)
  if (!again) been.push(id)
  let last = -9
  const self = {
    room, who, voice, list, her, again,
    // What the hero should answer, while the neighbour asks. Read by the hints.
    tip: null,
    rules: rulesFor(s.options),
    spots: places(list.map((o) => o.spot)),
    say: (text, vars) => fill(text, { ...names, ...vars }),
    // One line, written alone or with its mood.
    speak(line, vars, extra) {
      const [text, mood] = Array.isArray(line) ? line : [line]
      last = s.time
      s.say(me, self.say(text, vars), { mood, ...extra })
    },
    scene(lines) {
      for (const [w, text, mood] of lines) w === 'her' ? self.speak([text, mood]) : s.say(w, self.say(text), { mood })
    },
    // One of the lines of a kind. Each waits until all the others were heard.
    tell(kind, vars, extra) {
      const bag = (bags[kind] ??= s.dice.shuffle(voice[kind])), line = bag.shift()
      bag.push(line)
      self.speak(line, vars, extra)
    },
    // An answer to what just happened: it cannot wait for its turn.
    react: (kind, vars) => self.tell(kind, vars, { now: true }),
    // Small talk: only when nobody is speaking, and never twice in a row.
    chat(kind, vars, gap = 7) {
      if (!s.speaking && s.time - last > gap) self.tell(kind, vars)
    },
    rule: (key, vars) => s.ui.banner(self.say(words[key], vars)),
    // Once everything has been said, and a breath later.
    hush: (next) => s.later(0.25, () => (s.speaking ? self.hush(next) : next())),
    // She goes around the furniture, then turns to what matters.
    go(path, pace, eye) {
      let wait = 0, from = her.p
      for (const cancel of steps.splice(0)) cancel()
      for (const [x, z] of path) {
        const q = room.at(x, z)
        steps.push(s.later(wait, () => her.walk(q, pace)))
        wait += near(from, q) / pace + 0.2
        from = q
      }
      steps.push(s.later(wait, () => her.look(eye())))
    },
    home: (pace = 1.6) => self.go([[3.9, 1.1], [4.6, 1.05]], pace, () => s.hero),
    // The two of them in the middle of the room, seen from the side.
    meet() {
      const spot = room.at(1.05, 2.3), hers = room.at(2.5, 1.95)
      s.ctx.place?.(spot.x, spot.z, facing(spot, hers), s.floor(spot.x, spot.z))
      s.cam(room.eye(1.5, 5.6, 1.6), room.at(1.85, 1.7, 1.1), 40, 0)
      self.go([[3.9, 1.1], [2.5, 1.95]], 1.9, () => s.hero)
    },
    // Three things that three people would say. Kept in the run, for later.
    //   group[key] = [what the hero says, the answer, its mood]
    choose(store, keys, group, question, end) {
      self.tip = { pick: keys.length - 1, think: 1.5, store }
      s.ui.ask({ who: her.name, ...question, options: keys.map((k) => self.say(group[k][0])) }, (i) => {
        self.tip = null
        run[store] = keys[i]
        self.speak(group[keys[i]].slice(1), {}, { now: true })
        self.hush(() => end(keys[i]))
      })
    },
    // She changes the subject three times, and once too many. The player finds the
    // sentence, then decides what to do with it.
    betray(end) {
      const { say, right, wrong } = voice.lapsus, tried = [], text = (i) => self.say([say[i]].flat()[0])
      const ask = () => {
        self.tip = { pick: right, think: 2.5 }
        s.ui.ask({ text: slip, options: say.map((_, i) => ({ text: '« ' + text(i) + ' »', off: tried.includes(i) })) }, (i) => {
          self.tip = null
          if (i === right) {
            s.good()
            her.mood('doute')
            return self.choose('tact', ['doux', 'franc', 'tait'], voice.lapsus, { text: '« ' + text(right) + ' »' }, end)
          }
          s.bad()
          self.slip()
          her.gesture('non')
          self.speak(wrong[tried.length], {}, { now: true })
          tried.push(i)
          self.hush(ask)
        })
      }
      self.meet()
      self.rule('slip')
      for (const line of say) self.speak(line)
      self.hush(ask)
    },
    twist() {
      const [title, todo, text] = twists[s.twist]
      s.ui.banner(todo, title)
      self.speak(text)
    },
    slip: (n = 1) => (run.slips = (run.slips ?? 0) + n),
    // Standing around gets noticed.
    idle(kind, dt, busy) {
      const { x: hx, z: hz } = s.hero
      still.since = busy || Math.hypot(hx - still.x, hz - still.z) > 0.6 ? 0 : still.since + dt
      if (!still.since) Object.assign(still, { x: hx, z: hz })
      if (still.since > 9) {
        still.since = 0
        self.chat(kind)
      }
    },
  }
  if (s.twist) run.twisted ??= 0
  her.look(s.hero)
  return self
}
// Behind her low table, by the gap that the partition leaves.
export const serving = [[3.85, 0.95], [3.98, -1.05], [5.12, -1.05]]
// The objects, back where they belong. Each entry can be hidden for a while.
export function furnish(s, { room, list, spots }) {
  return list.map((o, i) => {
    const { x, z, y, hang } = spots[i]
    return s.prop((b) => (hang ? hung : object)(b, kindOf(o.name), i), room.at(x, z, y), s.yaw(0))
  })
}
// One direction for each push of the stick: holding it down is not repeating it.
export function pushes() {
  let from = null
  return (c) => {
    const size = Math.max(Math.abs(c.x), Math.abs(c.y))
    if (size < 0.4) return (from = null)
    if (size < 0.6) return null
    const dir = Math.abs(c.x) > Math.abs(c.y) ? (c.x > 0 ? 'right' : 'left') : c.y > 0 ? 'up' : 'down'
    if (dir === from) return null
    return (from = dir)
  }
}
export const sticks = { up: { x: 0, y: 1 }, down: { x: 0, y: -1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }
// New rules never cover each other: each waits for the last to be read, and
// after the first, for a moment without a composed picture to hide.
export function herald(s, open = () => !s.view) {
  const waiting = [], said = new Set()
  let free = 0
  return {
    has: (key) => said.has(key),
    want(key, show) {
      if (said.has(key) || waiting.some((w) => w.key === key)) return
      waiting.push({ key, show })
    },
    update() {
      if (!waiting.length || s.time < free || s.ui.asking || (free && !open())) return
      const { key, show } = waiting.shift()
      said.add(key)
      free = s.time + 6.5
      show()
    },
  }
}
