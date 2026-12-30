import { copyProgress } from '../../copyProgress.js'
import { stage } from '../action/stage.js'
import { circle, glow, ripples } from '../action/props.js'
import { rulesFor, help, fresh, headcount } from './regles.js'
import { words as original, fill, capital } from './texte.js'
import { recast } from '../action/roles.js'
import { adversary } from '../../cast/adversaires.js'
import { lay } from './rue.js'
import { alarm, barricade, perch, piece, gear, lantern, brazier } from './machines.js'
import { crowd } from './foule.js'
import { traps } from './pieges.js'
import { sky, weather } from './ciel.js'
import { ground } from './sol.js'

// The camp is what every phase of the siege shares: the street, its bell and
// its barricade, who speaks, what hurts, and the traps set in the first phase.
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
// The street is read once per siege. Kept beside `run`, which stays plain data.
const plans = new WeakMap()

// Who plays each role when the book has no page for them. The three neighbours
// at the end step in when the captain is one of the defenders.
const bodies = Object.fromEntries(['kaede', 'takeru', 'rino', 'hatsu', 'boki', 'kihachi', 'banzo', 'fuki', 'denroku'].map((id) => [id, { as: 'siege.' + id }]))
const understudies = { takeru: 'banzo', rino: 'fuki', kaede: 'denroku', hatsu: 'fuki', boki: 'banzo', kihachi: 'denroku' }
// In the middle of a sentence: 'l’aîné des Untel', and one brother out of several.
const inside = (label) => label.replace(/^Les (frères|sœurs) /i, (_, kin) => (kin.toLowerCase() === 'frères' ? 'l’aîné des ' : 'l’aînée des ')).replace(/^(L[’']|Le |La |Les )/, (word) => word.toLowerCase())

// People of the story when the book knows them, in their own name and voice.
function casting(ctx, names) {
  const book = ctx.book, people = book?.people ?? {}, { captain, roles: wanted } = ctx.options ?? {}, foe = book?.foes?.[captain]
  const chief = [wanted?.capitaine, foe?.person, captain].find((id) => people[id])
  const label = String(names.capitaine || foe?.name || people[chief]?.name || captain || '').split(',')[0].trim() || 'le capitaine', said = inside(label)
  const own = Object.fromEntries(Object.entries(bodies).map(([role, body]) => [role, { name: names[role], body }]))
  own.capitaine = { name: capital(said), short: said, body: adversary(captain) ? { duel: captain } : { as: 'siege.capitaine' } }
  const roles = recast(own, { roles: { ...wanted, capitaine: chief ?? wanted?.capitaine ?? said } }, book)
  // Nobody can besiege and defend the same bell: a neighbour takes the place.
  for (const [role, other] of Object.entries(understudies)) if (chief && roles[role].who === roles.capitaine.who) roles[role] = roles[other]
  return roles
}

export function openCamp(ctx, id, { roster = [], acts, bell = null, words = original } = {}) {
  const { lines, names } = words
  const run = ctx.run ?? {}, memo = (run.siege ??= fresh()), tries = (memo.tries[id] = (memo.tries[id] ?? -1) + 1)
  // A new try starts from what the previous phase left, not from the last disaster.
  memo.kept ??= {}
  const keep = ({ traps, posted, feats, gone, bell, hurt, pot, salt }) => copyProgress({ traps, posted, feats, gone, bell, hurt, pot, salt })
  if (tries) Object.assign(memo, copyProgress(memo.kept[id]))
  else memo.kept[id] = keep(memo)
  const law = rulesFor(ctx.options?.twist, tries), roles = casting(ctx, names)
  const values = { ...Object.fromEntries(Object.entries(roles).map(([role, r]) => [role, r.short])), n: headcount, reste: 0 }
  const speak = (who, text, extra) => {
    // Somebody out of the ranks has no page in the book, only a label.
    const r = roles[who], name = r ? r.name : names[who]
    ctx.say?.(r?.who ?? who, fill(text, values), name ? { name, ...extra } : { ...extra })
  }
  // furnished: this road was chosen, and looked at, with its lamp posts and benches.
  const st = stage({ ...ctx, say: speak, furnished: true }, 'siege.' + id)
  let plan = plans.get(run)
  if (!plan) {
    plan = lay(st.map, st.floor)
    plans.set(run, plan)
  }
  const { road } = plan
  const effects = help(memo.posted)
  let safe = 0, dazed = 0, steady = false, over = null, chatter = [], pause = 0, later = null, heroSpot = {}

  const camp = {
    ctx, st, run, memo, words, law, plan, road, tries, roles, values, help: effects,
    hero: null, dt: 0, cheer: 0, wallUp: true, calm: false,
    guard: law.guard, bell: bell ?? law.bell, wall: law.wall, still: false,
    // What a player sees on the screen, for the test pilot. The world ignores it.
    seen: { camp: null, foes: null, shadows: null, kegs: null, line: null, rings: null, things: null, note: '' },

    // One remark among several, by whoever has something to say. An urgent one
    // waits for the end of the sentence, unless it cannot wait: `now`.
    tell(key, { every = 7, urgent = false, now = false, ...more } = {}) {
      const block = lines[key] ?? {}, who = st.luck.pick(Object.keys(block).filter((id) => block[id]?.length)), kept = { ...values }
      if (!who) return false
      Object.assign(values, more)
      if (st.remark(who, block[who], { every, urgent: now })) return true
      Object.assign(values, kept)
      if (urgent && !chatter.length) later = { key, every, more, until: st.clock + 5 }
      return false
    },
    // Several lines, one after the other. Nothing cuts them but another scene.
    scene(key, more = {}) {
      Object.assign(values, more)
      chatter = lines[key].map(([who, text]) => ({ who, text }))
      later = null
      pause = 0
    },
    get talking() { return chatter.length > 0 || pause > 0 },
    // Shots of a film, with their lines: shots[i] goes with line i of the key.
    film(key, shots, done = null, more = {}) {
      Object.assign(values, more)
      const list = key ? lines[key] : []
      chatter = []
      // More to say than there are shots: the last camera stays for the rest.
      const all = [...shots], last = shots[shots.length - 1]
      while (all.length < list.length) all.push({ ...last, start: undefined, from: last.from2 ?? last.from, from2: null, to: last.to2 ?? last.to, to2: null })
      // A shot lasts at least as long as its sentence.
      st.film(all.map((s, i) => ({ who: list[i]?.[0], text: list[i]?.[1], ...s, seconds: Math.max(s.seconds ?? 3, list[i] ? 0.9 + list[i][1].split(/\s+/).length / 3.1 : 0) })), done)
    },
    // A camera above the middle of the street: no wall can hide it.
    eye(d, h, u = 0, way = road) {
      const p = way.at(d, u)
      return { x: p.x, y: p.y + h, z: p.z }
    },
    feat(name) { if (!memo.feats.includes(name)) memo.feats.push(name) },
    // A label, a goal, a failure: words of the quest, with the names of the day.
    put: (text, more) => fill(text, { ...values, ...more }),
    fail(why) { over ??= { failed: camp.put(why[tries % why.length]) } },
    get over() { return over },
    // The hero loses breath, never more than once a second.
    hurt(n, why, { rest = 1.1 } = {}) {
      if (safe > 0 || over) return false
      safe = rest
      camp.guard -= n
      memo.hurt += n
      camp.rings.ring(camp.hero, 1.8, 0xff5a3c, 0.45)
      camp.fx.spray(camp.hero, { count: 12, color: 0xffb08a, up: 5, speed: 4 })
      st.bell(147)
      if (why) camp.tell(why, { every: 3, urgent: true })
      if (camp.guard === 2) st.after(2.6, () => camp.tell('souffle.bas', { every: 30 }))
      if (camp.guard <= 0) camp.breathless = true
      return true
    },
    get safe() { return safe > 0 },
    ringBell(n = 1) {
      camp.bell -= n
      memo.bell += n
      camp.belfry.hit(1)
      st.bell(camp.belfry.tone)
      camp.rings.ring(plan.bell, 7, 0xffd27a, 0.9)
      if (effects.heal && camp.bell <= 3 && camp.bell > 0 && !camp.healed) {
        camp.healed = true
        st.after(3, () => {
          camp.bell += effects.heal
          camp.tell('allie.bande', { urgent: true })
          camp.fx.spray({ ...plan.bell, y: plan.bell.y + 2 }, { count: 20, color: 0xf4ead0, up: 2, speed: 2 })
        })
      }
    },
    crack(n = 1) {
      camp.wall -= n * effects.wall
      camp.barrier.shock()
      camp.barrier.set(Math.max(0, camp.wall / law.wall))
      camp.wallUp = camp.wall > 0
      camp.fx.spray(plan.gate, { count: 26, color: 0xb58653, speed: 8, up: 6, size: 0.13, spread: 2.5 })
      camp.rings.ring(plan.gate, 5, 0xffc27a, 0.5)
      st.bell(98)
    },
    sheltered() { return camp.crowd?.doors.some((o) => flat(o, camp.hero) < 2) || flat(camp.hero, plan.gate) < 2.2 || Math.abs(camp.hero.d - plan.wall) < 1.6 },
    // Counts someone who leaves the fight, whoever is to thank for it.
    gaveUp(a, how) {
      if (a.out) return
      a.out = true
      memo.gone++
      camp.onGone?.(a, how)
    },
    // The action key, or a moment without moving. One stop, one action.
    get acts() { return camp.pressed || (camp.still && !steady) },
    done() { steady = true },
    ring: (p, r, color) => st.add(circle(st.root, { x: p.x, y: p.y, z: p.z, r, color })),
    // Running into somebody is a blow. The strike button reaches a little further.
    touch(ok = null, reach = 1.2) {
      const r = camp.strike ? 2.4 : camp.fast > 1.5 || camp.hero.grounded === false ? reach : 0
      return r ? camp.crowd.near(camp.hero, r, ok) : null
    },
    // Thrown back a few steps, always on the street.
    push(metres, u = camp.hero.u, seconds = 0.35) {
      const p = road.at(Math.max(1, Math.min(road.length - 1, camp.hero.d + metres)), Math.max(-0.95, Math.min(0.95, u)))
      ctx.place?.(p.x, p.z, camp.hero.yaw)
      dazed = Math.max(dazed, seconds)
      heroSpot.x = p.x
      heroSpot.z = p.z
    },
    get dazed() { return dazed > 0 },
    near: (p, r) => flat(camp.hero, p) <= r,
    gap: (p) => flat(camp.hero, p),
    heroTo(d, u = 0) {
      const p = road.at(d, u)
      ctx.place?.(p.x, p.z, p.yaw + Math.PI)
    },
    begin(dt, time, input = {}) {
      const h = st.hero(), before = heroSpot
      road.place(h, null, (heroSpot = {}))
      camp.hero = Object.assign(h, heroSpot, { mx: before.x === undefined ? 0 : h.x - before.x, mz: before.z === undefined ? 0 : h.z - before.z })
      heroSpot.x = h.x
      heroSpot.z = h.z
      camp.fast = Math.hypot(h.mx, h.mz) / Math.max(dt, 1e-3)
      const filming = st.filming
      camp.dt = filming ? 0 : dt
      camp.input = input
      camp.pressed = !!input.act && !filming
      camp.strike = !!input.strike && !filming
      safe = Math.max(0, safe - camp.dt)
      dazed = Math.max(0, dazed - camp.dt)
      camp.cheer = Math.max(0, camp.cheer - dt)
      const view = st.update(dt, time, input)
      camp.lens = view?.view.from ?? null
      if (st.still === 0) steady = false
      camp.still = !view && st.still > 0.9
      if (!st.filming) {
        pause -= dt
        if (pause <= 0 && chatter.length) {
          const { who, text } = chatter.shift()
          st.say(who, text, { urgent: true })
          pause = 1.4 + text.split(/\s+/).length / 2.9
        } else if (later) {
          const { key, every, more, until } = later
          later = null
          if (st.clock < until && !camp.tell(key, { every, ...more })) later = { key, every, more, until }
        }
      }
      camp.barrier.update(dt, time, Math.abs(camp.hero.d - plan.wall) < 2.6 && Math.abs(camp.hero.u) < 0.45)
      camp.belfry.update(dt)
      brush(dt)
      return view
    },
    clear() {
      camp.unwall?.()
      st.clear()
    },
  }

  // Whoever brushes against the thing they defend makes it swing, and sound.
  let hum = 0
  function brush(dt) {
    hum -= dt
    const { x, z, yaw } = plan.bell, dx = camp.hero.x - x, dz = camp.hero.z - z, c = Math.cos(yaw), s = Math.sin(yaw), [wide, deep] = camp.belfry.reach
    if (hum > 0 || camp.belfry.down || camp.fast < 1 || Math.abs(dx * c - dz * s) > wide || Math.abs(dx * s + dz * c) > deep) return
    hum = 2.6
    camp.belfry.hit(0.5)
    st.bell(camp.belfry.tone)
    camp.tell('cloche.frole', { every: 25 })
  }
  // The passers-by of an ordinary day have gone home.
  ctx.passers?.(false)
  camp.ground = ground(st.root, plan.bell)
  camp.fx = st.add(camp.ground.motes(360))
  camp.rings = st.add(ripples(st.root, 12))
  camp.belfry = alarm(ctx.options?.props, st.root, st.mat, plan.bell)
  {
    const { x, z, yaw } = plan.bell, c = Math.cos(yaw), s = Math.sin(yaw)
    camp.unwall = ctx.solids?.(camp.belfry.walls.map((w) => ({ ...w, x: x + w.x * c + w.z * s, z: z - w.x * s + w.z * c, a: yaw })))
  }
  camp.barrier = barricade(st.root, st.mat, road, plan.wall)
  for (const o of camp.barrier.parts) st.veil(o.g, { r: 0.95, h: 1.5 })
  for (const o of camp.barrier.leaves) st.veil(o.hinge, { r: 1.1, h: 1.8 })
  if (!plan.roof) perch(st.root, st.mat, { ...plan.posts.hauteur, yaw: road.at(plan.wall).yaw + Math.PI })
  // Lanterns down the street, fire at the barricade and on the enemy's line.
  for (let d = 5; d < plan.line - 3; d += 11) for (const s of [-1, 1]) {
    const p = road.at(d, s)
    st.veil(lantern(st.root, st.mat, { ...p, yaw: p.yaw + (s > 0 ? Math.PI : 0) }), { r: 0.45, h: 2.4 })
    const lamp = glow(st.root, { ...p, x: p.x - s * 0.52 * Math.cos(p.yaw), z: p.z + s * 0.52 * Math.sin(p.yaw), y: p.y + 1.84, r: 0.13, color: 0xffb35c, power: 2 })
    st.veil(lamp.mesh, { r: 0.45, h: 0.6 })
  }
  for (const d of [plan.wall - 1.8, plan.line]) for (const s of [-0.97, 0.97]) brazier(st.root, st.mat, road.at(d, s))
  for (const s of [-0.9, 0.9]) for (const d of [plan.line + 1, Math.min(road.length, plan.line + 6)]) {
    const p = road.at(d, s)
    piece(st.root, st.mat, { ...p, yaw: p.yaw }, (b) => gear.standard(b, 0x8d2f3f))
  }
  camp.hero = { ...st.hero(), ...road.place(st.hero()) }
  camp.seen.camp = camp
  const people = typeof roster === 'function' ? roster(law) : roster
  if (people.length) {
    camp.crowd = crowd(camp, people, acts)
    camp.seen.foes = camp.crowd.list
    st.add({ update: (dt, time) => camp.crowd.update(st.filming && !camp.parade ? 0 : dt, time) })
  }
  camp.traps = traps(camp)
  camp.snare = (a) => camp.traps.check(a)
  st.add(camp.traps)
  camp.sky = st.add(sky(camp))
  camp.seen.shadows = camp.sky.shadows
  const air = weather(camp)
  if (air) st.add(air)
  return camp
}

export const twistLine = ({ law, words }) => words.twistLines[law.twist] ?? null
