// Who speaks, when. Dialogue waits its turn and is never lost; remarks fill
// the silences only. `said` remembers every line of the whole trial, through
// phases and restarts, so that nobody repeats himself.
export function voices(st, said = []) {
  const queue = [], next = new Map()
  let hush = 0, air = 0
  const known = (text) => said.includes(text), keep = (text) => { air = 1.2 + text.split(/\s+/).length / 2.9; if (!known(text)) said.push(text) }
  const fresh = (lines) => { const left = lines.filter((l) => !known(l)); return left.length ? st.luck.pick(left) : null }
  const self = {
    get busy() { return queue.length > 0 },
    get left() { return queue.length },
    // Someone is speaking, or about to: a phase does not end on half a sentence.
    get talking() { return queue.length > 0 || air > 0 },
    // [[who, text], ...] played one after the other. `then` runs after the last
    // one. What was heard before a restart is not played again.
    play(lines, then = null) {
      for (const line of lines) if (line?.[1] && !known(line[1])) queue.push(line)
      if (then) queue.push(then)
    },
    // Straight away. What was waiting is said afterwards.
    cut(who, text) {
      if (!text || known(text)) return
      st.say(who, text, { urgent: true })
      keep(text)
    },
    // One of these lines, if nobody is talking and one is left.
    remark(who, lines, { every = 9, urgent = false } = {}) {
      if (queue.length || hush > 0 || !lines?.length || st.clock < (next.get(lines) ?? 0)) return false
      const text = fresh(lines)
      if (!text || !st.say(who, text, { urgent })) return false
      next.set(lines, st.clock + every)
      keep(text)
      return true
    },
    // For what cannot stay silent: a new line, or the one heard longest ago.
    pick(lines) {
      const text = fresh(lines) ?? [...lines].sort((a, b) => said.lastIndexOf(a) - said.lastIndexOf(b))[0]
      const i = said.indexOf(text)
      if (i >= 0) said.splice(i, 1)
      said.push(text)
      return text
    },
    // The scene has changed: what was still waiting makes no sense any more.
    drop() { for (const line of queue.splice(0)) if (typeof line === 'function') line() },
    quiet(seconds) { hush = Math.max(hush, seconds) },
    // A player in a hurry: the next line cuts in.
    skip() {
      const line = queue[0]
      if (Array.isArray(line) && queue.shift()) {
        st.say(line[0], line[1], { urgent: true })
        keep(line[1])
      }
    },
    update(dt) {
      hush = Math.max(0, hush - dt)
      air = Math.max(0, air - dt)
      while (queue.length) {
        const line = queue[0]
        if (typeof line === 'function') {
          queue.shift()
          line()
          continue
        }
        if (!st.say(line[0], line[1])) return
        keep(line[1])
        queue.shift()
      }
    },
  }
  return st.add(self)
}
// Long enough to read it, never a second more.
export const reading = (text) => Math.min(5, 0.9 + (text?.split(/\s+/).length ?? 0) / 3.1)
