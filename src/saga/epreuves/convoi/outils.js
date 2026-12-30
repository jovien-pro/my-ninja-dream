import { stage, streetsFrom } from '../action/stage.js'
import { build, circle, motes, ripples, shapes } from '../action/props.js'
import { dice, hash } from '../action/dice.js'
import { load, tune } from './regles.js'
import { tale } from './histoire.js'
import { draw, weather } from './decor.js'
import { flat, streets, turn } from './rues.js'
import { exchange, voices } from './voix.js'

// What the three phases share: rules after the twist and the retries, voices,
// rings, one pair of hands for the hero, and the memory of the journey.
export const fresh = () => ({ tries: {}, crates: load, allies: {}, roads: [], hits: 0, innocents: 0, cake: false, final: false, stop: null, heard: [] })
// What was learnt about the streets of one journey. Not in the run itself: that one
// can be written down as plain text.
const atlas = new WeakMap()

export function kit(ctx, id) {
  const run = ctx.run ?? {}, c = (run.convoi ??= fresh())
  const tries = c.tries[id] ?? 0
  c.tries[id] = tries + 1
  const st = stage(ctx, 'convoi.' + id), twist = ctx.options?.twist, rule = tune(twist, tries)
  const { cast, words, props } = tale(ctx.options, ctx.book)
  const fx = st.add(motes(st.root, 300)), waves = st.add(ripples(st.root, 8)), sky = weather(st, twist)
  if (sky) st.add(sky)
  const voice = (role) => cast[role]?.name ?? cast[role]?.who ?? role
  const talk = voices(st, voice, (c.heard ??= []), dice(hash('voix ' + id + tries)))
  let lane = null, hands = null, turnOf = 0, look = 0, caught = 0
  // Rock walls only take their real shape close to the hero: a street seen from afar
  // may be the inside of a cliff. What was checked from close by is remembered from
  // one phase to the next, and the next streets are read with it.
  if (!atlas.has(c)) atlas.set(c, { walls: new Set(), checked: new Set(), tour: null })
  const memory = atlas.get(c), { walls, checked } = memory, square = (x, z) => Math.round(x / 2) + '|' + Math.round(z / 2)
  const floor = (x, z, y) => (walls.has(square(x, z)) ? 999 : st.floor(x, z, y)), seen = Object.create(ctx, { floor: { value: floor } })
  function survey() {
    const h = st.hero()
    for (let i = 0; i < 10; i++) {
      const r = 18 * Math.sqrt((look * 0.618) % 1), a = look++ * 2.4, x = 2 * Math.round((h.x + r * Math.sin(a)) / 2), z = 2 * Math.round((h.z + r * Math.cos(a)) / 2)
      if (!k.map.open(x, z)) continue
      const y = k.map.height(x, z), wall = st.floor(x, z, y) - y > 1.4
      ;(wall ? walls : checked).add(square(x, z))
      if (wall) checked.delete(square(x, z))
    }
  }
  const people = []
  // The street belongs to the convoy. Each phase opens on a film: nobody sees the
  // passers-by leave.
  ctx.passers?.(false)

  const k = {
    ctx, st, run, c, tries, twist, rule, words, props, cast, fx, waves, voice, shapes, luck: st.luck,
    ...talk, get talking() { return talk.talking }, get settled() { return talk.settled },
    // Films: between the lens and what it looks at, the crowds step aside.
    film: (list, done) => talk.film(list.map((s) => ({ ...s, frame: s.frame && (() => (lane = s.frame())), start() {
      lane = null
      s.start?.()
    } })), done),
    aside: (p) => {
      if (!st.filming || !lane) return false
      const { from, to } = lane, x = from.x - to.x, z = from.z - to.z, d = Math.hypot(x, z) || 1, u = ((p.x - to.x) * x + (p.z - to.z) * z) / d
      return u > -0.9 && u < d + 1.5 && Math.abs((p.x - to.x) * z - (p.z - to.z) * x) / d < 0.95
    },
    map: null, memory,
    // People drawn by the dozen are nobody's cast: whoever walks behind the cart.
    mob: [],
    // What must stay free wherever somebody is moved: the cart, once there is one.
    room: () => [],
    // Has nobody ever seen this street from close by, in a town where that matters?
    doubt: (p) => walls.size > 3 && !checked.has(square(p.x, p.z)),
    walled: (p) => walls.has(square(p.x, p.z)),
    sunk: (p) => st.floor(p.x, p.z, p.y) - p.y > 1.2,
    tick(dt) {
      talk.tick(dt)
      if (k.map) survey()
      // The same wall may close around the hero.
      const h = st.hero()
      caught = k.map && !st.filming && h.grounded !== false && k.sunk(h) ? caught + dt : 0
      if (caught > 0.5) {
        const q = k.free({ x: h.x, y: h.y, z: h.z }, k.room())
        if (flat(q, h) > 0.1) st.place(q.x, q.z, h.yaw)
        caught = -2
      }
      // Rock walls take their real shape late, sometimes around somebody who was
      // already there. One look per frame, for one person: he steps out of it.
      const o = people.length ? people[turnOf++ % people.length] : null
      if (!o || o.busy || st.clock - (o.seated ?? -9) < 1 || !k.map || !k.sunk(o.p)) return
      o.seated = st.clock + 2
      const q = k.free({ x: o.p.x, y: o.p.y, z: o.p.z }, k.room())
      if (flat(q, o.p) > 0.1) o.put(q)
    },
    open(...points) {
      k.map = streets(floor, [...points, st.hero(), ctx.at], (p) => streetsFrom(seen, p))
      return k.map
    },
    // Back to where the cart is, before anything is read there: streets that are
    // far from the hero do not have their real height yet.
    home(p, far) {
      const h = st.hero(), known = p && flat(p, h) < 90 ? p : null
      if (known && (k.tries || flat(p, h) > far)) st.place(p.x, p.z, p.yaw ?? h.yaw)
      return known
    },
    // Within reach, and on the same level: a roof above does not count.
    close: (h, p, r, tall = 2.6) => Math.hypot(h.x - p.x, h.z - p.z) <= r && Math.abs(h.y - (p.y ?? h.y)) < tall,
    // Inside a wall the world answers with the roof: nobody goes up there. In the
    // middle of a steep street the same step is only a slope: the survey knows.
    ground: (x, z, y) => {
      const from = y ?? st.hero().y, h = st.floor(x, z, from)
      if (Number.isFinite(h) && h - from < 3) return h
      const near = k.map ? k.map.height(x, z) : from, street = k.map?.open(x, z) || Math.abs(near - from) < 3 ? near : from
      return Number.isFinite(h) && Math.abs(h - street) < 2 ? h : street
    },
    // The survey counts in squares of two metres. This is for a spot where the
    // hero has to stand: really free, and level with `y`. sky: to jump, too, without
    // landing on an awning.
    clear: (q, y, r = 0.55, sky = 0) => k.map.open(q.x, q.z) && [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => Math.abs(st.floor(q.x + a, q.z + b, y + sky) - y) < 0.8),
    // The same, at whatever height the street has there: steep towns.
    stand: (q, r, sky) => k.map.open(q.x, q.z) && k.clear(q, k.ground(q.x, q.z, k.map.height(q.x, q.z)), r, sky),
    on: (p, y) => ({ ...p, y: k.ground(p.x, p.z, y ?? p.y) }),
    // The nearest spot where somebody really has room to stand: streets are narrow and
    // a cart is wide. off: what must stay free around, [{ x, z, r }].
    free(q, off = []) {
      for (let r = 0; r < 4.6; r += 0.5) for (let i = 0; i < (r ? 14 : 1); i++) {
        const x = q.x + r * Math.sin(i * 0.449), z = q.z + r * Math.cos(i * 0.449)
        const y = k.map.height(x, z)
        if (Math.abs(y - q.y) < 2 && Math.abs(k.ground(x, z, y) - y) < 1.2 && k.stand({ x, z }, 0.4) && off.every((o) => flat(o, { x, z }) >= (o.r ?? 0.8))) return k.on({ ...q, x, z })
      }
      return q
    },
    // A ring on the ground. Shows where to go, fills with what is left to do.
    ring(p, r, color) {
      const o = st.add(circle(st.root, { x: p.x, y: p.y, z: p.z, r, color }))
      let was = 0
      return {
        ...o, p, r,
        to(q) {
          Object.assign(p, { x: q.x, y: q.y, z: q.z })
          o.move(p)
        },
        fill(v) {
          if (Math.abs(v - was) < 0.004) return
          was = v
          o.fill(v)
        },
        off() { o.show(false) },
        on() { o.show(true) },
      }
    },
    put: (p, paint) => build(st.root, st.mat, p, paint),
    // An animated person held by the trial itself: on a cart, between shafts.
    seat(person, p, yaw, speed = 0) {
      Object.assign(person.p, { x: p.x, y: p.y, z: p.z })
      person.seated = st.clock
      person.body?.drive?.({ x: p.x, y: p.y, z: p.z, yaw, speed, grounded: true })
    },
    // Whoever plays this role in the story of the quest, or a stranger: { seed, trade, tones }.
    actor(who, spot) {
      const person = st.person(typeof who === 'string' ? cast[who].body ?? { seed: hash(who) % 97 } : who, spot)
      people.push(person)
      person.polite = true
      return person
    },
    // Why it went wrong: another sentence each time, as long as there are some left.
    fail(kind) {
      const all = words.failed[kind], left = all.filter((t) => !talk.known(t)), text = st.luck.pick(left.length ? left : all)
      c.heard.push(hash(text))
      return { failed: text }
    },
    // A sentence for the camera: a string of `who`, or a pair [role, sentence].
    shot(entry, who = 'driver') {
      const [[role, text]] = exchange(who, entry)
      return { who: role, text }
    },
    // The next one of a list nobody has heard yet, for the films of a new try.
    next: (list) => [].concat(list).find((e) => !talk.known(exchange('driver', e)[0][1])) ?? '',
    lines: exchange,
    // Something that follows a person: a bag, a lamp, an umbrella.
    wear(person, paint) {
      const g = k.put({ x: person.p.x, y: person.p.y, z: person.p.z }, paint)
      person.wear?.(g)
      return st.add({ g, update() {
        g.position.set(person.p.x, person.p.y, person.p.z)
        g.rotation.y = person.yaw
      } })
    },
    // What the hero carries, one thing at a time, held above the head.
    get hands() { return hands },
    take(thing) { hands = thing },
    release() {
      const was = hands
      hands = null
      return was
    },
    // Nobody stands in the middle of a cart while the camera looks at it.
    makeRoom(v) {
      const h = st.hero(), x = (h.x - v.p.x) * Math.cos(v.yaw) - (h.z - v.p.z) * Math.sin(v.yaw)
      if (Math.min(flat(h, v.p), flat(h, v.back), flat(h, v.front)) > 1.9) return
      for (const side of x < 0 ? [-2.4, 2.4] : [2.4, -2.4]) {
        const q = v.near(side, 0.4)
        if (k.clear(q, v.p.y)) return st.place(q.x, q.z, Math.atan2(q.x - v.p.x, q.z - v.p.z))
      }
    },
    // What a lens cannot see through: [{ x, y, z, r, tall }], the carts and their load.
    screens: () => [],
    // Is there a load between that eye and what it looks at, or around the eye? Whoever
    // rides on a cart is not hidden by it.
    covered: (p, eye, aim) => k.screens().some((q) => {
      if (flat(q, eye) < q.r + 0.4 && eye.y < q.y + q.tall + 0.3) return true
      if (flat(p, q) < q.r + 0.25) return false
      const x = p.x - eye.x, z = p.z - eye.z, d = Math.hypot(x, z), dx = q.x - eye.x, dz = q.z - eye.z, on = (dx * x + dz * z) / d
      if (on < 0 || on > d || Math.abs(dx * z - dz * x) / d > q.r) return false
      return eye.y + (p.y + aim - eye.y) * (on / d) < q.y + q.tall
    }),
    // Camera behind real walls is no use: turn until the street gives room, and
    // until nobody stands in front of the one who speaks, not even by a shoulder. The
    // renderer focuses on a hero who is close to the lens: everybody else is a blur.
    lens(p, yaw, far, high, aim = 1.1, more = []) {
      let best = null
      for (const a of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2, 3.1]) {
        const y = yaw + a, sx = Math.sin(y), cz = Math.cos(y)
        let d = 1
        // A lens floats over water and past a crate: only what is high stops it.
        while (d < far && st.floor(p.x + sx * (d + 0.8), p.z + cz * (d + 0.8), p.y) - p.y < 0.8) d += 0.8
        const eye = { x: p.x + sx * d, z: p.z + cz * d }, others = [...k.mob, ...more]
        const from = { ...eye, y: p.y + high * (0.55 + (0.45 * d) / far) }, h = st.hero()
        const shy = (k.covered(p, from, aim) ? 7 : 0) + (flat(h, p) > 0.6 && Math.hypot(h.x - eye.x, h.y + 1.475 - from.y, h.z - eye.z) < 3.4 ? 4 : 0)
        const score = d - shy - Math.abs(a) * 1.4 - (d < 2.2 ? 5 : 0) - (st.hides(p, y, d, others) ? 7 : 0) - ([0.16, -0.16].some((e) => st.hides(p, y + e, d, others)) ? 3 : 0) - (others.some((q) => flat(q, eye) < 1.4) ? 4 : 0)
        if (!best || score > best.score) best = { score, from }
      }
      return { from: best.from, to: { x: p.x, y: p.y + aim, z: p.z } }
    },
    // On foot, whoever speaks turns towards the lens: three quarters, on the side
    // of the one he talks to.
    portrait(person, yaw, far, high, aim, to = null) {
      const { p } = person, shot = k.lens(p, yaw, far, high, aim), towards = (q) => Math.atan2(q.x - p.x, q.z - p.z)
      const follow = (eye) => {
        const a = towards(eye), b = a + (to ? Math.max(-0.7, Math.min(0.7, turn(towards(to) - a))) : 0.4)
        person.face({ x: p.x + 5 * Math.sin(b), z: p.z + 5 * Math.cos(b) })
      }
      follow(shot.from)
      return { ...shot, follow }
    },
    // In the rain, what one carries leaves the arms of whoever runs. Where it lands, or null.
    slips(thing, dt) {
      const h = st.hero()
      thing.haste = h.speed > 6 ? (thing.haste ?? 0) + dt : 0
      if (!rule.slick || thing.haste < rule.slick) return null
      let to = { x: h.x, z: h.z }
      for (let r = 1; r < 5; r += 0.5) {
        const q = { x: h.x - r * Math.sin(h.yaw), z: h.z - r * Math.cos(h.yaw) }
        if (!k.map.open(q.x, q.z)) break
        to = q
      }
      thing.haste = 0
      hands = null
      c.soap = (c.soap ?? 0) + 1
      st.bell(392)
      k.shout('driver', words.soap, { rule: true })
      return k.on(to, h.y)
    },
    // The hero has just stopped where something happens behind the camera: the view
    // turns towards it, once per visit. After that the stick has the last word.
    glance() {
      let due = true, left = 0
      return (dt, h, there, to) => {
        const { game } = ctx
        if (!game?.turn || !game.yaw) return
        if (!there) {
          due = true
          left = 0
          return
        }
        const want = Math.atan2(h.x - to.x, h.z - to.z), off = Math.abs(turn(want - game.yaw()))
        if (due && h.grounded !== false && (h.speed ?? 0) < 1) {
          due = false
          left = off > 0.6 ? 0.8 : 0
        }
        if (left > 0 && off > 0.03) game.turn(want, 1 - Math.exp(-dt * 7))
        left -= dt
      }
    },
    // Seconds the hero has done what the action key does at once.
    ready: (input, need = rule.crank) => input.act || input.held || st.still >= need,
  }
  return k
}
export { build, draw, shapes, hash }
