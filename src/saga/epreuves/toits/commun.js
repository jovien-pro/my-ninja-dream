// What the four phases share: where the race takes place, who talks and how,
// what the player is doing, and the small accidents that stop them for a second.
import { stage, streetsFrom } from '../action/stage.js'
import { hash } from '../action/dice.js'
import { tune } from './regles.js'
import { ground, gap } from './parcours.js'
import { troop } from '../action/props.js'
import { recast } from '../action/roles.js'
import { story } from './affaires/index.js'
import { loots } from './formes.js'

// One reading of the streets for the whole race, and one memory of the lines
// already said. Kept beside `run`, never in it: `run` may be saved.
const lands = new WeakMap(), voices = new WeakMap(), stories = new WeakMap()
// How this quest tells the race: words, and who plays the old lady.
export function told(ctx) {
  if (!stories.has(ctx.run)) stories.set(ctx.run, story(ctx.options))
  return stories.get(ctx.run)
}
// « La voleuse » in the middle of a sentence is « la voleuse ».
const inside = (name) => name.replace(/^(La|Le|Les|Un|Une) /, (m) => m.toLowerCase())

export function open(ctx, key) {
  const run = ctx.run, memo = (run.toits ??= { tries: {}, homes: {} })
  const tries = memo.tries[key] ?? 0, rule = tune(ctx.options?.twist, tries)
  const { at } = ctx, here = () => ctx.hero?.() ?? { x: at.x, y: 0, z: at.z, yaw: 0, speed: 0, grounded: true }
  const inStreet = (map, p) => map.open(p.x, p.z) && Math.abs(map.height(p.x, p.z) - p.y) < 1.7
  let land = lands.get(run)

  // A phase begins in the street, wherever the last one ended.
  const home = memo.homes[key]
  if (home) ctx.place?.(home.x, home.z, home.yaw)
  else if (land && !inStreet(land.map, here())) {
    const h = here(), c = land.map.nearest(h.x, h.z, 2)
    if (c) ctx.place?.(c.x, c.z, h.yaw)
  }
  const st = stage(ctx, 'toits.' + key)
  if (!land || gap(land.map.start, here()) > 88) {
    let { map } = st
    if (map.size < 90 && ctx.place) {
      ctx.place(at.x, at.z, at.yaw ?? 0)
      map = streetsFrom(ctx, here())
    }
    lands.set(run, (land = ground(map, st.floor)))
  }
  const start = here()
  memo.homes[key] ??= { x: start.x, y: start.y, z: start.z, yaw: start.yaw }

  // The rival: somebody of the book, or just a name written by the quest.
  const people = ctx.book?.people ?? {}, asked = ctx.options?.rival, known = people[asked] ? asked : null
  const own = told(ctx), T = own.words, name = own.alias ?? (people[asked]?.name.split(',')[0] || asked || 'Ton rival'), seed = hash(name)
  const { meme } = recast({ meme: { name: T.names.meme, body: { as: 'toits.gong' } } }, { roles: own.roles }, ctx.book)
  const cast = { ...T.names, rival: own.alias ?? known ?? name, meme: meme.name ?? meme.who, hero: 'hero' }
  const called = { rival: name, meme: meme.short, chat: T.names.chat }
  const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (all, key, at) => {
    const word = called[key] ?? vars?.[key]
    return word === undefined ? all : at === 0 || /[.!?…] $/.test(text.slice(0, at)) ? String(word) : inside(String(word))
  })
  if (!voices.has(run)) voices.set(run, new Map())
  const heard = voices.get(run), queue = []

  function deck(lines) {
    if (!heard.has(lines)) heard.set(lines, { left: [], next: -1, last: null })
    const s = heard.get(lines)
    if (!s.left.length) {
      s.left = st.luck.shuffle(lines)
      // A new deck never opens on the line that closed the old one.
      if (s.left.length > 1 && s.left.at(-1) === s.last) s.left.unshift(s.left.pop())
      s.last = s.left[0]
    }
    return s
  }
  let loot = null
  let stun = 0, safe = 0, base = start.y, was = { ...start }, idle = 0, clock = memo.time ?? 0
  const self = {
    ctx, st, run, memo, rule, tries, key, land, map: land.map, luck: st.luck, start, name, fill, T,
    who: known ?? { kind: seed % 10, seed: seed % 997 },
    lady: meme.body,
    // The hero as seen this frame. vx, vz in metres per second.
    h: { ...start, vx: 0, vz: 0, pace: 0, street: true, roof: false, jumps: 0, air: 0 },
    alert: 0,
    get stunned() { return stun > 0 },
    get idle() { return idle },
    get talking() { return queue.length > 0 },

    say: (who, text, extra) => st.say(cast[who] ?? who, fill(text), extra),
    // Lines that must be heard, one after the other: [[who, text], ...]
    tell(list, { urgent = false } = {}) {
      if (urgent) queue.length = 0
      queue.push(...list.map(([who, text, extra], i) => ({ who, text, extra, urgent: urgent && !i })))
    },
    // A line nobody will miss, never twice before the others have been heard.
    remark(who, lines, { every = 9, urgent = false } = {}) {
      if (queue.length && !urgent) return false
      const s = deck(lines)
      if (clock < s.next) return false
      if (!self.say(who, s.left.at(-1), { urgent })) return false
      s.left.pop()
      s.next = clock + every
      return true
    },
    // The same deck, for a line that will be said in any case.
    fresh: (lines) => deck(lines).left.pop(),
    // What the rival runs away with follows them until the end of the phase.
    carry(person) {
      const draw = loots[T.looks.loot]
      if (draw) loot = { person, mesh: troop(st.root, st.mat, 1, draw), t: 0 }
    },
    // Knocked over: the stick is dead for a moment, then nothing hurts for a while.
    knock(seconds, { who = 'rival', lines = null } = {}) {
      if (safe > 0 || st.filming) return false
      stun = seconds
      safe = seconds + 1.7
      memo.knocks = (memo.knocks ?? 0) + 1
      if (lines) self.remark(who, lines, { every: 0, urgent: true })
      return true
    },
    spare(seconds) { safe = Math.max(safe, seconds) },
    onStreet: (p) => inStreet(land.map, p),
    // To call first. Returns the camera of a film, or null when the player plays.
    update(dt, time, input) {
      const film = st.update(dt, time, input), h = here(), n = self.h
      clock = memo.time = (memo.time ?? 0) + dt
      if (queue.length && self.say(queue[0].who, queue[0].text, { ...queue[0].extra, urgent: queue[0].urgent })) queue.shift()
      const k = 1 - Math.exp(-dt * 9), moved = Math.hypot(h.x - was.x, h.z - was.z)
      // A restart is a jump in space, not a speed.
      const vx = moved < 3 ? (h.x - was.x) / Math.max(dt, 1e-3) : 0, vz = moved < 3 ? (h.z - was.z) / Math.max(dt, 1e-3) : 0
      n.vx += (vx - n.vx) * k
      n.vz += (vz - n.vz) * k
      n.pace = Math.hypot(n.vx, n.vz)
      if (was.grounded !== false && h.grounded === false && h.y > was.y) n.jumps++
      n.air = h.grounded === false ? n.air + dt : 0
      Object.assign(n, { x: h.x, y: h.y, z: h.z, yaw: h.yaw, grounded: h.grounded !== false })
      n.street = inStreet(land.map, h)
      if (n.street) base = h.y
      n.roof = n.grounded && !n.street && h.y > base + 2.1
      n.high = h.y - (n.street ? land.map.height(h.x, h.z) : base)
      was = { ...h }
      if (loot) {
        const p = loot.person.p, a = loot.person.yaw, s = Math.min(1, Math.hypot(p.x - (loot.x ?? p.x), p.z - (loot.z ?? p.z)) / Math.max(dt, 1e-3) / 9)
        Object.assign(loot, { x: p.x, z: p.z, t: loot.t + dt })
        loot.mesh.set(0, { x: p.x - 0.3 * Math.cos(a) - 0.1 * Math.sin(a), y: p.y + 0.92 + 0.05 * s * Math.sin(loot.t * 17), z: p.z + 0.3 * Math.sin(a) - 0.1 * Math.cos(a), yaw: a, pitch: -0.5 + 0.12 * s * Math.sin(loot.t * 17), roll: 0.25 })
      }
      if (film) return film
      stun = Math.max(0, stun - dt)
      safe = Math.max(0, safe - dt)
      idle = n.pace < 0.5 && n.grounded && !stun ? idle + dt : 0
      self.alert = 0
      return null
    },
    // What the world shows. `alert`, 0 to 1, is a danger about to land: for a
    // pad that can shake. The world ignores what it does not know.
    // key: a line of T.text, filled with vars.
    out: ({ vars, ...status }) => ({ ...status, text: status.key && fill(T.text[status.key], vars), alert: self.alert, ...(stun > 0 && { hold: true }) }),
    // label: a name of T.aims.
    aim: (label, p, vars) => ({ name: fill(T.aims[label], vars), what: label, x: p.x, y: p.y, z: p.z }),
    lose() {
      memo.tries[key] = tries + 1
      return { failed: fill(st.luck.pick(T.fails[key][Math.min(tries, T.fails[key].length - 1)])) }
    },
    win: () => ({ done: true }),

    // Camera placed where nothing stands between it and its subject. If the hero is
    // in the way of the focus, it stands further back, with a longer lens.
    look(p, { back = 7, up = 2, aim = 1.3, side = 0, toward = null, drift = 1.4, seconds = 3, fov = 44, ...more } = {}) {
      const face = toward ? Math.atan2(toward.x - p.x, toward.z - p.z) : st.luck.next() * 6.28, eye = { x: p.x, y: p.y + aim, z: p.z }
      let best = null, top = -Infinity
      for (const far of [1, 1.35, 1.7]) for (let i = 0; i < 16; i++) {
        const a = face + side + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.39
        let free = 0
        for (let j = 1; j <= 6; j++) {
          const t = j / 6, x = p.x + Math.sin(a) * back * far * t, z = p.z + Math.cos(a) * back * far * t
          if (st.floor(x, z, p.y + 0.5) > p.y + aim + (up - aim) * t - 0.35) break
          free = t
        }
        // Within about three metres of the hero the picture focuses on them and
        // everybody else is a blur. Nor should they stand in front of the subject.
        const me = st.hero(), r = back * far * Math.max(0.2, free), turned = a + drift / Math.max(3, r), ex = p.x + Math.sin(a) * r, ez = p.z + Math.cos(a) * r
        const k = Math.min(1, Math.max(0, ((me.x - ex) * (p.x - ex) + (me.z - ez) * (p.z - ez)) / (r * r))), off = Math.hypot(ex + (p.x - ex) * k - me.x, ez + (p.z - ez) * k - me.z)
        const mine = Math.hypot(me.x - p.x, me.z - p.z) < 0.5, crowded = mine ? 0 : Math.max(0, 3.6 - Math.min(Math.hypot(ex - me.x, ez - me.z), Math.hypot(p.x + Math.sin(turned) * r * 0.94 - me.x, p.z + Math.cos(turned) * r * 0.94 - me.z))) * 2.4 + Math.max(0, 0.9 - off) * 4
        const v = free * 10 - i * 0.22 - crowded - (st.hides(p, a, r) ? 3 : 0) - (far - 1) * 1.6
        if (v > top) {
          top = v
          best = { a, free, far }
        }
      }
      const place = (a, r) => ({ x: p.x + Math.sin(a) * r, y: p.y + aim + (up - aim) * Math.max(0.4, best.free), z: p.z + Math.cos(a) * r }), r = Math.max(2.2, back * best.far * best.free), lens = (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * Math.min(1, back / r)) * 180) / Math.PI
      return { from: place(best.a, r), from2: place(best.a + drift / Math.max(3, r), r * 0.94), to: eye, seconds, fov: lens, ...more }
    },
    clear() {
      queue.length = 0
      st.clear()
    },
  }
  return self
}
