import { words, who, fill } from './texte.js'
import { reword, recast } from '../action/roles.js'
import { fresh } from './regles.js'
import { tale } from './affaires/index.js'

// The bodies of the people who live only in this trial. Another town gives the
// role to somebody of its own book: options.roles.
const bodies = {
  ...Object.fromEntries(['kaede', 'rino', 'gohachi', 'hamano', 'tomeko', 'kanroku', 'sokabe', 'kyuta', 'ryosaku'].map((id) => [id, { as: 'tempete.' + id }])),
  // A goat, unless a town puts somebody there. And a duck.
  ministre: { seed: 31 }, cancan: null,
}

// A copy of the default words where the people of this run are called by their
// own names. The quest's texts are left alone: they know who they talk about.
function called(node, swap) {
  if (typeof node === 'string') return swap(node)
  if (Array.isArray(node)) return node.map((v) => called(v, swap))
  if (typeof node === 'function') return (...args) => swap(node(...args))
  return node && typeof node === 'object' ? Object.fromEntries(Object.entries(node).map(([k, v]) => [k, called(v, swap)])) : node
}

// One sentence of a list may belong to somebody else than its usual speaker:
// ['kiri.compas', 'On dérive !']. An id has no space and no capital.
export const signed = (v) => Array.isArray(v) && v.length === 2 && typeof v[1] === 'string' && /^[a-z][\w-]*(\.[\w-]+)*$/.test(v[0])

// Who plays, who is lost, and every word of this run.
export function script({ options: asked, book } = {}) {
  const options = tale(asked)
  const texts = options?.texts ?? {}, names = { ...words.names, ...texts.names }
  const roles = recast(Object.fromEntries(Object.entries(bodies).map(([role, body]) => [role, { name: names[role], body }])), options, book)
  const lost = who(options?.lost, book, names), { crew } = options
  // A group whose people we know: they speak and walk under their own names.
  if (crew && lost.mode === 'groupe') Object.assign(lost, { crew, voice: crew[0], label: book?.people?.[crew[0]]?.name?.split(',')[0] ?? names.porteparole })
  // When the one who counts is the one to be saved, somebody else does the counting.
  const lead = lost.id && lost.id === roles.kaede.who ? 'rino' : 'kaede'
  const now = new Map(Object.keys(bodies).map((role) => [words.names[role], roles[role === 'kaede' ? lead : role].short]))
  const old = new RegExp(`(?<!\\p{L})(${[...now.keys()].join('|')})(?!\\p{L})`, 'gu')
  let own = called(words, (text) => text.replace(old, (name) => now.get(name)))
  const human = !!options?.roles?.ministre
  if (human) own = { ...own, radeau: reword(own.radeau, { ...own.radeau.personne, wait: { ministre: roles.ministre.short } }) }
  const say = { ...reword(own, texts), names, phases: own.phases.map((p) => ({ ...p, ...[].concat(texts.phases ?? []).find((o) => o.id === p.id) })) }
  return { say, roles, lost, lead, human, props: options.props }
}

// Who speaks, and when. A line is [who, text]; a list told `by` someone only
// holds texts, each of them a string or [for one person, for several].
export function talker(st, { roles, lost, lead, say: { names } }) {
  const told = new Map(), role = (id) => roles[id === 'kaede' ? lead : id === 'X' ? lost.voice : id]
  // For the subtitle: a page of the book, or a plain name.
  const name = (id) => { const r = role(id); return r ? r.name ?? r.who : id === 'X' ? lost.voice : id }
  const text = (t) => fill(signed(t) ? t[1] : Array.isArray(t) ? t[lost.mode === 'groupe' ? 1 : 0] : t, lost.name)
  const by = (id, words) => (signed(words) ? words[0] : id)
  const self = {
    name, text, by,
    // For the screen, and for ctx.actor.
    short: (id) => role(id)?.short ?? (id === 'X' ? (lost.id ? lost.name : lost.label ?? lost.voice) : names[id] ?? id),
    body: (id) => role(id)?.body ?? id,
    say: (id, words, options) => st.say(name(by(id, words)), text(words), options),
    line: ([id, words], options) => self.say(id, words, options),
    // Never the same one twice before the list is used up. A line that nobody
    // could hear, because someone was speaking, is kept for later. as: the name on
    // screen, for a voice nobody has recognised yet.
    pick(list, { by: teller = null, as = null, every = 9, urgent = false } = {}) {
      const state = told.get(list) ?? { left: [], next: 0 }
      if (!list?.length || st.clock < state.next) return null
      if (!state.left.length) state.left = st.luck.shuffle(list)
      const item = state.left[state.left.length - 1]
      if (!(as ? st.say(as, text(item), { urgent }) : teller ? self.say(teller, item, { urgent }) : self.line(item, { urgent }))) return null
      state.left.pop()
      state.next = st.clock + every
      told.set(list, state)
      return item
    },
    // A shot that lasts as long as its line takes to read.
    shot: (view, line, more = {}) => ({ ...view, ...(line ? { who: name(by(...line)), text: text(line[1]) } : {}), seconds: Math.max(2.6, line ? 1.1 + text(line[1]).split(/\s+/).length / 3 : 2.6), ...more }),
    // The same, and whoever speaks to the hero turns to the lens as well: it is not
    // always on their side.
    facing(who, view, line, start) {
      const pose = (eye) => {
        const h = st.hero(), dir = (q) => { const l = Math.hypot(q.x - who.p.x, q.z - who.p.z) || 1; return [(q.x - who.p.x) / l, (q.z - who.p.z) / l] }
        const a = dir(h), b = dir(eye)
        who.face({ x: who.p.x + 0.7 * a[0] + 1.3 * b[0], z: who.p.z + 0.7 * a[1] + 1.3 * b[1] })
      }
      return self.shot(view, line, { start() { pose(view.from); start?.() }, follow: pose })
    },
  }
  return self
}

// Beginning of a phase: where it starts, what is already on the record. The
// hero goes back to the same place on a second try, so that the same dice draw
// the same streets.
export function opening(ctx, phase) {
  const { run } = ctx, t = (run.tempete ??= fresh()), places = (run.depart ??= [])
  const at = places[phase]
  // Nobody strolls home with their shopping in the middle of a flood. Each phase
  // opens on a film: they leave behind the cut.
  ctx.passers?.(false)
  if (at) ctx.place?.(at.x, at.z, at.yaw)
  else places[phase] = { ...(ctx.hero?.() ?? { x: ctx.at.x, z: ctx.at.z, yaw: 0 }) }
  return { t, tries: t.tries[phase], start: places[phase], cast: script(ctx) }
}
export const choose = (list, tries) => list[Math.min(tries, list.length - 1)]
