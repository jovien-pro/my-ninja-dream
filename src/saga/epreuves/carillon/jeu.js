import { BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, RingGeometry, TorusGeometry } from 'three'
import { V, sin, cos, PI, CLOTH, WOOD, tint } from '../../../geo.js'
import { facing, near } from '../ruse/scene.js'
import { dice } from '../ruse/hasard.js'
import { ahead, arrange, book, flight, giddy, goatTone, lasting, leaves, listener, mirror, peal, place, plan, reaction, relay, sharp, stoneTone, sulky, sway, visits } from './regles.js'
import { bare } from '../ruse/rue.js'
import { steam } from '../ruse/vapeur.js'
import { blow, elsewhere, gap, ground, nearLine, nook, park, settle, walk, wall } from './terrain.js'
import * as D from './decor.js'
import { waves } from './ondes.js'
import { score } from './portee.js'
import { sky as air } from './meteo.js'
import { cap, cries, failures, fill, goatName, lines, mamie, moods, names, needle, neighbour, prompts, rules, scenes, seconds, sleepers, titles, twists, verdicts } from './textes.js'
import { voiceOf } from './voix/index.js'

const white = new Color(0xffffff)
// The stone, the four bells ahead of it, the wall and the caravans around.
const reach = 11.4, fan = []
for (let f = -8; f <= 13; f += 1.2) for (let r = -10.5; r <= 10.5; r += 1.2) if (Math.hypot(f - 2.6, r) < reach) fan.push([f, r, Math.hypot(f, r) < 7 ? 1 : 0.6])
export const footprint = fan

// The street is surveyed once per trial: the four phases share the same set.
const surveys = new WeakMap()
function survey(s) {
  const known = surveys.get(s.run)
  if (known) return known
  // Water, a slope or a tree: the common floor has seen to it. The fan opens on it.
  const deal = plan(s.options), here = { ...s.base, yaw: s.at.yaw }, g = ground(bare(s), here), set = settle(g, here, deal, deal.seed, s.base.y)
  g.learn(set.stone, 16)
  const sky = { ...deal.sky, speed: deal.sky.speed * set.k }
  if (sky.gust) sky.wind = blow(set, sky, sky.gust)
  // The two caravans stop where they hide nothing. In a narrow place, only their owners come.
  const other = elsewhere(g, set, sky), kept = [...set.bells.map((b) => ({ ...b, r: 1.7 })), { ...walk(set.stone, set.yaw, -1.25, -2.35), r: 1.5 }, { ...walk(set.stone, set.yaw, -0.5, 2.9), r: 1.6 }]
  const echo = wall(g, set, sky, deal.near, [flight(set.bells[deal.far], set.stone, sky), -sky.pull]), lots = [], where = [set.stone, other]
  for (let n = 0; n < 2; n++) {
    const p = park(g, set, where, [...kept, { ...echo, r: 1.8 }], lots[0])
    if (!p) break
    lots.push(p)
  }
  for (const p of lots) g.block(p, 2)
  const all = { deal, g, set, sky, lots, other }
  surveys.set(s.run, all)
  return all
}

// A phase is written as a story: yield a number to wait that long, a test to
// wait until it is true. Returns a function that says when the story is over.
export function tell(story) {
  let left = 0, test = null, over = false
  return (dt) => {
    left -= dt
    while (!over && left <= 0 && (!test || test())) {
      const { value, done } = story.next()
      over = done
      test = typeof value === 'function' ? value : null
      left = typeof value === 'number' ? value : 0
    }
    return over
  }
}

export function carillon(s, id, limit = 7) {
  s.ground(s.run, reach, { plan: fan, centre: [2.6, 0], from: 3.2 })
  const { deal, g, set, sky: still, lots, other } = survey(s), notes = book(s.run), sky = { ...still, wind: { ...still.wind } }, luck = dice(deal.seed + (s.run.failures || 0) * 7)
  const partner = s.options.partner, mate = s.name(partner), voice = voiceOf(partner, s.ctx.save), been = visits(s.ctx.save), next = neighbour(been)
  const p3 = (q, up = 0) => ({ x: q.x, y: set.y + up, z: q.z })
  const stone = { ...set.stone }, here = { ...set.stone }
  const cleanup = []

  // ---------------------------------------------------------------- the set
  const bells = peal.map((b, i) => {
    const at = set.bells[i], root = s.prop((q) => D.belfry(q, b, at.h), p3(at), Math.atan2(stone.x - at.x, stone.z - at.z))
    const body = s.prop((q) => D.bellBody(q, b), { x: 0, y: at.h + D.hang, z: 0 }, 0, root), log = s.prop((q) => D.striker(q, b), { x: 0, y: at.h + D.strikerAt.y, z: D.strikerAt.z }, 0, root)
    const spot = walkTo(at, set.stone, 2.5)
    return { ...b, ...at, i, name: names[b.id], root, body, log, spot, hit: 9, pull: 0, label: null }
  })
  function walkTo(a, b, d) {
    const l = gap(a, b) || 1
    return { x: a.x + ((b.x - a.x) / l) * d, z: a.z + ((b.z - a.z) / l) * d }
  }
  const homes = lots.map((p, n) => {
    const yaw = Math.atan2(set.stone.x - p.x, set.stone.z - p.z)
    s.prop((q) => D.roulotte(q, n ? 0x3d5a8c : 0xa3341f, n ? 0xd9cdb0 : 0xe6a947), p3(p), yaw)
    return { ...p, yaw, door: { x: p.x + 1.9 * sin(yaw) + 0.8 * cos(yaw), z: p.z + 1.9 * cos(yaw) - 0.8 * sin(yaw) } }
  })
  // Posts and caravans stop a runner, and further down the stone and the stove.
  s.walls([
    ...bells.map((b) => ({ x: b.x, z: b.z, w: 1.45, d: 0.62, h: 3, a: b.root.rotation.y })),
    ...homes.map((o) => ({ x: o.x, z: o.z, w: D.lodge.w, d: D.lodge.d, h: D.lodge.h, a: o.yaw })),
  ])

  const table = s.prop((q) => D.stone(q, s.twist === 'crue'), p3(stone), set.yaw)
  // Round, or nearly: two squares. On its raft it gives way, it never keeps still.
  if (s.twist !== 'crue') s.hard(table, [0, PI / 4].map((turn) => ({ x: 0, z: 0, w: 0.78, d: 0.74, h: 0.6, turn })))
  const rise = s.twist === 'crue' ? 0.22 : 0
  const cup = s.prop(D.eggCup, { x: 0.68, y: 0.585 + rise, z: 0.1 }, 0, table), egg = s.prop(D.egg, { x: 0, y: 0, z: 0 }, 0, cup), cosy = s.prop(D.cosy, { x: 0, y: 0, z: 0 }, 0, cup)
  s.prop(D.spoons, { x: 0.6, y: 0.6 + rise, z: 0.42 }, 2.55, table)
  const ripple = s.glow(new RingGeometry(0.86, 1, 40), 0xdff6ff, 0.9, table)
  ripple.rotation.x = -PI / 2
  ripple.position.y = 0.585 + rise
  // A crown of water in the colour of the bell that lands.
  const crown = s.glow(new CylinderGeometry(0.44, 0.33, 1, 26, 1, true), 0xffffff, 0.9, table)
  const taken = [...bells.map((b) => ({ ...b, r: 1.7 })), { ...set.stone, r: 1.1 }]
  const settleAt = (wish, r, reach) => {
    const q = nook(g, set, wish, r, taken, reach)
    taken.push({ ...q, r })
    return q
  }
  const loomAt = walk(set.stone, set.yaw, -1.25, -2.35), stand = walk(set.stone, set.yaw, -2.25, -2.35)
  taken.push({ ...loomAt, r: 1.5 })
  const stoveAt = settleAt(walk(set.stone, set.yaw, -0.5, 2.9), 0.5, 2), oldAt = settleAt(walk(set.stone, set.yaw, -0.3, 1.9), 0.35, 2)
  const stove = s.hard(s.prop(D.stove, p3(stoveAt), set.yaw)), fire = s.prop(D.embers, { x: 0, y: 0, z: 0 }, 0, stove)
  // Steam over the pot, once it boils.
  const puffs = steam(s, 7, stove)
  const loom = s.hard(s.prop((q) => q.place(0, 0, 0, 0, () => D.loom(q), 0.84), p3(loomAt), set.yaw), [-1, 1].map((e) => ({ x: 1.142 * e, z: 0, w: 0.12, d: 0.26, h: 2.4 })))
  loom.visible = false
  const mateAt = settleAt(walk(set.stone, set.yaw, -2, 0.75), 0.35, 2), seatAt = settleAt(walk(set.stone, set.yaw, -2.1, 3.7), 0.45, 3)
  const old = s.actor(mamie, { ...oldAt, yaw: facing(oldAt, set.stone) }), pal = s.actor(partner, { ...mateAt, yaw: facing(mateAt, set.stone) })
  const weather = air(s, set, sky.wind), rings = waves(s, g, set.y), lane = score()
  cleanup.push(() => weather.clear(), () => rings.clear(), () => lane.clear())

  // One chalk mark per second between each bell and the stone, with its count.
  let chalk = null
  function drawChalk() {
    chalk?.geometry.dispose()
    chalk?.removeFromParent()
    chalk = null
    if (sky.gust || sky.drift) return
    const at = [], index = [], quad = (...pts) => {
      const n = at.length / 3
      for (const q of pts) at.push(q.x, g.soft(q.x, q.z, set.y) + 0.022, q.z)
      index.push(n, n + 1, n + 2, n, n + 2, n + 3)
    }
    for (const b of bells) {
      const long = gap(b, stone), a = Math.atan2(stone.x - b.x, stone.z - b.z), on = (r, side) => ({ x: b.x + r * sin(a) + side * cos(a), z: b.z + r * cos(a) - side * sin(a) })
      for (let n = 1; ; n++) {
        const r = Math.sqrt(Math.max(0, (n * sky.speed) ** 2 - b.h * b.h))
        if (r > long - 1.2) break
        if (r < 1.9) continue
        for (let k = -4; k < 4; k++) quad(on(r - 0.035, k * 0.13), on(r - 0.035, k * 0.13 + 0.12), on(r + 0.035, k * 0.13 + 0.12), on(r + 0.035, k * 0.13))
        for (let k = 0; k < n; k++) quad(on(r + 0.14, 0.72 + k * 0.13), on(r + 0.14, 0.77 + k * 0.13), on(r - 0.14, 0.75 + k * 0.13), on(r - 0.14, 0.7 + k * 0.13))
      }
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
    geometry.setIndex(index)
    chalk = s.glow(geometry, 0xfff4dc, 0.72)
  }
  drawChalk()

  // ---------------------------------------------------------------- ropes
  // slots: from left to right, what each rope is called and what it really rings.
  const slots = set.order.map((i) => ({ i, rings: i, by: 'hero', off: false }))
  const handles = slots.map(({ i }, j) => s.prop((q) => q.place(0, 0, 0, 0, () => D.handle(q, peal[i]), 0.84), { x: D.ropeX[j] * 0.84, y: 2.5 * 0.84, z: 0 }, 0, loom))
  const mark = s.glow(new ConeGeometry(0.075, 0.17, 4), 0xff8a24, 1, loom), halo = s.glow(new TorusGeometry(0.13, 0.016, 8, 26), 0xffb03a, 1, loom)
  mark.rotation.x = PI
  let ropes = null, crookAt = null, crook = null
  const topOf = (b) => ({ x: b.x + 1.74 * sin(b.root.rotation.y), y: set.y + b.h + 2.66, z: b.z + 1.74 * cos(b.root.rotation.y) })
  function rig() {
    if (ropes) {
      ropes.traverse((o) => o.geometry?.dispose())
      ropes.removeFromParent()
    }
    ropes = s.prop((q) => slots.forEach(({ i, rings: to, by, off }, j) => {
      if (off) return
      const a = walk(loomAt, set.yaw, 0, D.ropeX[j] * 0.84), from = by === 'mate' && crookAt ? { x: crookAt.x, y: set.y + 2.3, z: crookAt.z } : { ...a, y: set.y + 2.12 }, end = topOf(bells[to]), long = gap(from, end)
      const at = (t) => V(from.x + (end.x - from.x) * t, from.y + (end.y - from.y) * t - 0.35 * Math.min(1, long / 9) * 4 * t * (1 - t), from.z + (end.z - from.z) * t)
      q.pipe(Array.from({ length: 13 }, (_, k) => at(k / 12)), 0.024, 0xd8b06a, CLOTH, 6)
      // Ribbons in the colour of its tag, to follow a rope that lies.
      for (let d = 1.2; d < long; d += 1.5) {
        const m = at(d / long)
        q.ball(m.x, m.y, m.z, 0.05, 0.05, 0.05, peal[i].color, CLOTH, 7)
        for (const w of [-1, 1]) q.tri(m, V(m.x + 0.05 * w, m.y - 0.26, m.z + 0.03), V(m.x + 0.12 * w, m.y - 0.2, m.z), tint(peal[i].color, 1.15), CLOTH)
      }
    }), { x: 0, y: 0, z: 0 })
    handles.forEach((h, j) => (h.visible = !slots[j].off))
  }

  // ---------------------------------------------------------------- state
  const k = {
    deal, set, sky, bells, slots, stone, loomAt, notes, luck, voice, been, pal, old, cup, egg, cosy, table, weather, rings, lane, other,
    judge: null, window: 0.5, help: null, title: '', sel: 0, podium: false, board: false, out: {}, failed: null, hint: null, guest: null,
    faults: 0, sounds: [], onLand: null, far: false, goat: null, futon: null, beat: null, grace: false, wobble: id === 'accord' ? 0.5 : { oreille: 0.08, ordre: 0.2, deux: 0.34 }[id],
    // What the partner thinks of you is remembered from one phase to the next.
    get mood() { return notes.mood },
    set mood(v) { notes.mood = v },
  }
  s.hint = () => (!k.quiet() && k.listen ? {} : k.hint?.() ?? {})

  // ---------------------------------------------------------------- voices
  // Scenes are lists of [who, text, mood, gesture]. Each line waits for the one
  // before; people turn to whoever has just spoken, or to you.
  const waiting = [], moving = new Map()
  let spoke = null
  const cast = { mamie: () => mamie, mate: () => partner, voisin: () => next, hero: () => 'hero', dormeur: () => sleepers[luck.int(0, 1)] }
  const body = { mamie: () => old, mate: () => pal, voisin: () => k.guest }
  k.play = (list, words = {}) => {
    for (const [who, text, ...more] of list) waiting.push([who, fill(text, { p: mate, ...words }), ...more])
  }
  k.scene = function* (list, words) {
    k.play(list, words)
    yield k.quiet
  }
  k.quiet = () => !s.speaking && !waiting.length
  // The same moment, told by people who have already lived it.
  k.tale = (name) => (been && scenes[name + '2']) || scenes[name]
  function converse() {
    if (s.speaking || !waiting.length || s.ui.asking) return
    const [who, text, mood = 'calme', gesture] = waiting.shift(), actor = body[who]?.()
    s.say(cast[who](), text, { mood })
    if (gesture) actor?.gesture(gesture)
    if (actor && !(moving.get(who) > s.time)) actor.look(spoke && spoke !== who && body[spoke]?.() ? body[spoke]().p : s.hero)
    spoke = who
  }
  k.go = (who, to, pace) => {
    const actor = body[who]()
    moving.set(who, s.time + gap(actor.p, to) / pace + 0.3)
    actor.walk(to, pace)
  }
  // Reactions: each line of a pool is heard once in the whole trial, then silence.
  // The verdict itself is always shown, over the stone or on the score.
  k.pick = (pool) => {
    const old = (notes.told[pool] ??= []), left = lines[pool].map((_, i) => i).filter((i) => !old.includes(i))
    if (!left.length) return null
    const i = luck.pick(left)
    old.push(i)
    return lines[pool][i]
  }
  k.react = (pool, words = {}, who = 'mamie') => {
    const text = k.quiet() && k.pick(pool)
    if (text) k.play([[who, text, moods[pool] ?? 'joie']], words)
  }
  // He applauds, she finds a hair in it.
  k.cheer = function* () {
    k.react('bravo', {}, 'voisin')
    yield k.quiet
    k.react('excuse')
    yield k.quiet
  }
  const turns = new Map()
  k.turn = (list) => {
    if (!turns.get(list)?.length) turns.set(list, luck.shuffle(list))
    return turns.get(list).pop()
  }
  k.rule = (key, label) => s.ui.banner(fill(rules[key], { p: mate }), label)
  k.show = (key) => s.ui.show({ prompt: key ? prompts[key] : null })
  // Three attitudes, in any order. likely: what an ordinary player answers, for the tests.
  k.choose = function* (who, { ask, encore, options }, likely) {
    yield k.quiet
    let id = null
    const list = luck.shuffle(options)
    s.ui.ask({ who: s.name(cast[who]()), text: fill((been && encore) || ask, { p: mate }), options: list.map(({ text }) => ({ text })) }, (i) => (id = list[i].id))
    spoke = who
    k.hint = () => ({ pick: list.findIndex((o) => o.id === likely) })
    yield () => id
    k.hint = null
    return id
  }
  // Each phase is a list of measures. A loss, or a saved game, comes back to the
  // last one it had reached, with fewer words and a wider stone.
  k.story = function* (list) {
    const from = Math.max(0, list.findIndex(([name]) => name === notes.at[id]))
    for (const [name, measure] of list.slice(from)) {
      k.fresh = notes.at[id] !== name
      if (k.fresh) Object.assign(notes, { at: { ...notes.at, [id]: name }, lost: { ...notes.lost, [id]: 0 } })
      k.slack = 1 + 0.18 * Math.min(3, notes.lost[id] ?? 0)
      if (!k.fresh) k.react(k.slack > 1.3 ? 'large' : 'reprise')
      // On foot, the first bells are enough to learn. The weather comes after them.
      if (id !== 'oreille') yield* k.twist()
      yield* measure()
    }
  }
  k.twist = function* () {
    if (!s.twist || notes.seen.twist) return
    notes.seen.twist = 1
    s.ui.banner(twists[s.twist][0], 'La journée s’en mêle')
    yield* k.scene([['mamie', twists[s.twist][1], 'doute', 'montre']])
  }
  k.fail = (text) => {
    if (k.failed) return
    k.failed = text
    notes.lost[id] = (notes.lost[id] ?? 0) + 1
    // Peace is made before starting again.
    notes.mood = Math.max(notes.mood, -0.25)
  }
  // A word over someone's head, for what cannot wait for a subtitle.
  const bubbles = new Map()
  k.bubble = (who, text, seconds = 1.1) => {
    const q = who === 'hero' ? s.hero : who.p
    let b = bubbles.get(who)
    if (!b) bubbles.set(who, (b = { sign: s.sign('', { x: 0, y: 0, z: 0 }, { size: 0.3, up: 0 }), left: 0 }))
    b.sign.set(text)
    b.sign.g.position.set(q.x, (q.y ?? set.y) + (who.up ?? 2.05), q.z)
    b.sign.show(true)
    b.left = seconds
  }
  const ear = { get p() { return p3(here) }, up: 1.35 }, shell = { get p() { return p3({ x: here.x + 0.68 * cos(set.yaw) + 0.1 * sin(set.yaw), z: here.z - 0.68 * sin(set.yaw) + 0.1 * cos(set.yaw) }) }, up: 1.45 }
  // How far from the right instant, over the stone itself. null: nothing came.
  k.verdict = (off, wide = 0.55) => k.bubble(ear, verdict(off, wide), 1.8)
  k.knock = () => {
    shake = 1
    s.string(196)
    s.string(196, 0.24)
  }

  // ---------------------------------------------------------------- the neighbour
  // At home until he comes for supper. Afterwards he sits by his toast.
  k.invite = (arriving = false) => {
    if (k.guest) return
    const home = homes[1]?.door ?? walk(seatAt, set.yaw, -3, 2.5), far = gap(home, seatAt), from = arriving ? s.reach(seatAt, walkTo(seatAt, home, Math.min(far, 7))) : seatAt
    k.guest = s.actor(next, { ...from, yaw: facing(from, set.stone) })
    s.prop(D.snack, p3(walk(seatAt, set.yaw, 0.55, 0.45)), set.yaw + 0.5)
    if (arriving) k.go('voisin', seatAt, 2.8)
    notes.seen.voisin = 1
  }
  if (notes.seen.voisin || been) k.invite()

  // ---------------------------------------------------------------- slippers
  const dyes = [0xb5301f, 0x2f6b67, 0xd8902f, 0x3d5a8c, 0x8c2866, 0x6a7a2c]
  k.slipper = () => {
    const n = k.faults, home = luck.next() < 0.6 && homes.length ? luck.pick(homes) : null, a = luck.range(0, 6.28), from = home ? p3(home, 2.2) : p3({ x: stone.x + 15 * sin(a), z: stone.z + 15 * cos(a) }, 5.5)
    const turn = luck.range(0, 6.28), d = luck.range(1.5, 2.6), to = { x: stone.x + d * sin(turn), z: stone.z + d * cos(turn) }
    const shoe = s.prop((q) => D.slipper(q, dyes[n % dyes.length]), from), y = g.soft(to.x, to.z, set.y)
    s.tween(0.75, (t) => {
      shoe.position.set(from.x + (to.x - from.x) * t, from.y + (y - from.y) * t + 2.4 * 4 * t * (1 - t), from.z + (to.z - from.z) * t)
      shoe.rotation.set(9 * t, turn + 7 * t, 5 * t)
    }, () => {
      shoe.position.y = y
      shoe.rotation.set(n % 3 === 1 ? PI : 0, turn, 0)
      s.string(147)
      k.react('voisins', {}, 'dormeur')
    })
  }
  // pool: what Mamie says about it. Everything wrong costs one slipper.
  k.fault = (pool, words) => {
    if (k.grace) return k.forgiven = true
    k.faults++
    notes.slips++
    k.react(pool, words)
    k.slipper()
    if (k.faults >= limit) k.fail(failures[id][(s.run.failures || 0) % failures[id].length])
  }
  // Dawdling costs a word first, then a slipper.
  let idle = 0
  k.nag = (dt, on) => {
    idle = on && k.quiet() ? idle + dt : on ? idle : 0
    if (idle > 26) {
      idle = 12
      notes.slow++
      k.fault('traine')
    } else if (idle > 12 && idle - dt <= 12) k.react('traine')
  }

  // ---------------------------------------------------------------- sounds
  const wallOf = (i) => (k.futon?.bell === i ? mirror(bells[i], k.futon.wall) : bells[i])
  k.time = (i, at = s.time) => flight(wallOf(i), stone, sky, at)
  // Seconds between what the player must do and the note at the stone.
  k.lead = (i, when) => ahead(wallOf(i), stone, sky, when) + sky.pull + (k.slotOf(i)?.by === 'mate' ? k.delay() - sky.pull : 0)
  k.travel = () => (k.far ? gap(stand, k.post().by) / sky.speed : 0)
  k.delay = (mood = k.mood) => reaction(deal.temper, mood) + k.travel()
  k.slotOf = (i) => slots.find((o) => o.rings === i && !o.off)
  function sound(o) {
    k.sounds.push(o)
    return o
  }
  // The bell moves, knocks, and lets its ring go.
  k.strike = (i, { by = 'hero', mute = false } = {}) => {
    const b = bells[i], now = s.time
    b.hit = 0
    s.string(98)
    if (b.cracked) return null
    const look = { sky, start: now, color: b.color, sign: b.sign, seen: sky.seen }
    const end = k.time(i, now)
    if (k.futon?.bell === i) {
      const w = k.futon.wall, first = gap(b, w) / sky.speed
      rings.wave({ ...look, from: b, end: first, aim: w, mask: k.futon.direct })
      rings.wave({ ...look, from: wallOf(i), end, aim: here, mask: k.futon.back })
    } else rings.wave({ ...look, from: b, end, aim: here })
    if (k.goat?.sings && i === deal.far) {
      const first = flight(b, k.goat.p, sky, now), at = now + relay(b, k.goat.p, stone, sky, now)
      s.later(first, () => {
        k.goat.hiccup()
        s.string(goatTone)
        k.bubble(k.goat, cries.hic, 0.9)
        rings.wave({ ...look, from: { ...k.goat.p, h: 0 }, start: s.time, end: at - s.time, aim: here, color: 0xff9ec0, sign: 'rond' })
      })
      sound({ bell: 'goat', start: now, at, by })
    }
    return sound({ bell: i, start: now, at: now + end, by, mute })
  }
  function falseRing(i, at) {
    const b = bells[i], fly = flight(b, stone, sky, s.time)
    s.later(Math.max(0, at - fly - s.time), () => {
      rings.wave({ sky, start: s.time, color: 0xd9a441, sign: null, seen: sky.seen, from: b, end: fly, aim: here, dashed: true })
      sound({ bell: i, start: s.time, at: s.time + fly, leaf: true })
    })
  }
  let shake = 0, wet = 9, praised = -9
  function land(o) {
    wet = 0
    if (o.leaf) return
    shake = 1
    const tone = o.bell === 'goat' ? goatTone * 2 : o.bell === 'stone' ? stoneTone : peal[o.bell].tone
    if (!o.mute) s.bell(tone)
    crown.material.color.set(peal[o.bell]?.color ?? 0xfff1c4).lerp(white, 0.35)
    if (k.onLand?.(o) || !k.judge) return
    const { kind, gap: off, mark: m } = k.judge.land(o.bell, o.at)
    if (kind === 'juste') {
      notes.hits++
      if (Math.abs(off) < sharp) {
        notes.sharp++
        if (s.time - praised > 8 && k.quiet()) {
          praised = s.time
          k.react('juste')
        }
      }
      if (o.by === 'mate') k.mood = sway(deal.temper, k.mood, 'reussi')
      return
    }
    if (o.free || o.bell === 'goat') return
    if (o.by === 'mate' && m) k.mood = sway(deal.temper, k.mood, 'rate')
    k.fault(kind, { g: seconds(off) })
  }

  // ---------------------------------------------------------------- playing the ropes
  k.toBoard = (glide = 1.1) => {
    k.podium = k.board = loom.visible = true
    for (const b of bells) b.label?.show(false)
    s.ctx.place?.(stand.x, stand.z, set.yaw)
    k.view(set.view, glide)
    lane.show(true)
    if (!ropes) rig()
  }
  k.toStreet = () => {
    k.podium = k.board = false
    for (const b of bells) b.label?.show(true)
    s.free()
    lane.show(false)
  }
  // Away from the ropes, with nothing to pull: a scene, seen from here.
  k.aside = (view, glide) => {
    k.podium = k.board = false
    lane.show(false)
    k.show(null)
    k.view(view, glide)
  }
  k.view = (v, glide = 1.1) => s.cam(v.from, v.to, v.fov, glide)
  k.rig = rig
  // Where the partner stands with two ropes: close at first, then a voice away.
  const posts = {}
  k.post = () => (posts[k.far] ??= (() => {
    const at = settleAt(walk(set.stone, set.yaw, -2.2, k.far ? 3.6 : 1.5), 0.4, 3)
    return { at, by: walk(at, set.yaw, -0.3, 0.62) }
  })())
  k.crook = () => {
    const { at, by } = k.post()
    crookAt = at
    crook?.traverse((o) => o.geometry?.dispose())
    crook?.removeFromParent()
    crook = s.prop((q) => {
      q.box(0, 0.06, 0, 0.62, 0.12, 0.62, 0x9a9184, 0.03, WOOD)
      q.pipe([V(0, 0.05, 0), V(0, 1.6, 0), V(0.02, 2.36, 0)], [0.07, 0.06, 0.055], 0x2f5d62, WOOD, 9)
      q.pipe([V(-0.42, 2.3, 0), V(0, 2.4, 0), V(0.42, 2.3, 0)], 0.05, 0xa3341f, WOOD, 8)
      for (const [x, i] of [[-0.32, deal.mate[0]], [0.32, deal.mate[1]]]) {
        q.pipe([V(x, 2.3, 0), V(x, 1.25, 0.03)], 0.018, 0xd8b06a, CLOTH, 6)
        q.lathe(x, 1.12, 0.03, Array.from({ length: 9 }, (_, j) => [j * 0.05, j % 8 ? 0.05 : 0.02]), (a, j) => (j % 4 > 1 ? peal[i].color : 0xffefd0), CLOTH, 10)
        D.badge(q, x, 1.98, 0.03, 0.13, peal[i].sign, peal[i].color)
      }
    }, p3(at), set.yaw)
    k.go('mate', by, 2.6)
    s.later(gap(pal.p, by) / 2.6 + 0.4, () => pal.look(set.stone))
    rig()
  }
  // The partner listens, thinks, then pulls. Calls that nobody needed are resented.
  // Mamie warns once, long before the ropes are dropped.
  let sulked = false, shouts = 0
  function call(i) {
    const travel = k.travel(), wanted = k.judge?.marks.some((m) => m.bell === i && m.state === 'wait' && !m.leaf && !m.aimed && m.at - s.time < k.lead(i, m.at) + 1.4)
    k.bubble('hero', fill(cries.cloche, { b: bells[i].name }), 0.8)
    s.string(220)
    if (k.far) rings.wave({ from: { ...stand, h: 0 }, sky, start: s.time, end: travel, aim: pal.p, color: 0xfff1c4, sign: null })
    if (!wanted && k.judge) {
      k.mood = sway(deal.temper, k.mood, 'cri')
      const warning = ++shouts === 3 && k.pick('crie')
      if (warning) k.play([['mamie', warning, 'doute']])
    }
    s.later(travel, () => {
      if (!wanted && k.judge) k.bubble(pal, k.turn(voice.cri), 1.8)
      else if (k.mood <= sulky && !sulked) {
        sulked = true
        k.mood += 0.12
        return k.bubble(pal, k.turn(voice.boude), 2)
      } else k.bubble(pal, k.turn(voice.oui), 0.8)
      sulked = false
      if (k.mood <= -1 && shouts > 6) return k.fail(fill(voice.part, { p: mate }))
      s.later(reaction(deal.temper, k.mood), () => {
        pal.gesture('salut')
        k.strike(i, { by: 'mate' })
      })
      // Too much praise: one more note, for the beauty of it.
      if (k.mood >= giddy && k.judge && luck.next() < 0.5) s.later(reaction(deal.temper, k.mood) + 1.1, () => {
        k.bubble(pal, k.turn(voice.emballe), 1.6)
        const o = k.strike(luck.pick(deal.mate), { by: 'mate' })
        if (o) o.free = true
      })
    })
    return { at: s.time + k.lead(i, s.time + 4) }
  }
  let rested = 0, tug = 0
  function act(slot) {
    const o = slots[slot]
    if (!o) {
      // The stone itself.
      s.string(165)
      return aim(sound({ bell: 'stone', start: s.time, at: s.time, by: 'hero' }))
    }
    if (o.off || bells[o.rings].cracked) {
      s.string(82)
      k.bubble('hero', cries.muette, 0.8)
      return k.react('muette')
    }
    k.tried?.(o.rings)
    aim(o.by === 'mate' ? { bell: o.rings, ...call(o.rings) } : k.strike(o.rings))
  }
  // Which wanted note this sound is for. A mark is only asked once.
  function aim(o) {
    const m = o && k.judge?.marks.filter((q) => q.bell === o.bell && q.state === 'wait' && !q.leaf && !q.aimed).sort((a, b) => Math.abs(a.at - o.at) - Math.abs(b.at - o.at))[0]
    if (m && Math.abs(m.at - o.at) < 1.7) m.aimed = true
  }
  const count = () => slots.length + (k.withStone ? 1 : 0), usable = (j) => (j === slots.length ? k.withStone : !slots[j].off && !bells[slots[j].rings].cracked)
  function conduct(c, dt) {
    const step = c.pulse === 'left' || c.pulse === 'up' ? -1 : c.pulse ? 1 : 0
    if (step) {
      const n = count()
      let j = k.sel
      do j = (j + step + n) % n
      while (!usable(j))
      k.sel = j
      tug = 0
      s.string(392 + 40 * j)
    }
    rested -= dt
    const o = slots[k.sel]
    if (!sky.pull || !o || o.by === 'mate') {
      if (c.pressed && rested <= 0) {
        // One breath between two shouts.
        rested = o?.by === 'mate' ? 0.5 : 0.2
        act(k.sel)
      }
      return
    }
    // Wet rope: the bell only leaves at the end of a full pull.
    if (c.pressed) tug = 1e-6
    if (tug > 0 && c.held) {
      tug += dt
      if (tug >= sky.pull) {
        act(k.sel)
        tug = 0
      }
    } else if (tug > 0) {
      tug = 0
      s.string(131)
      k.react('glisse')
      k.bubble('hero', cries.glisse, 0.8)
    }
  }
  const pulled = () => tug / (sky.pull || 1)

  // ---------------------------------------------------------------- a measure
  // build(now) gives the marks. Plays until every one has been answered, and
  // returns the share of good notes.
  k.perform = function* (build, { window = 0.45, help = true, title = '' } = {}) {
    if (sky.drift) Object.assign(stone, flee(), { since: s.time })
    k.window = window * k.slack
    k.title = title
    k.help = help
    k.judge = listener(build(s.time), k.window)
    k.hint = k.follow
    yield () => k.judge.over && !k.sounds.length
    k.hint = null
    // The goat only answers the far bell: one mistake is not counted twice.
    const mine = k.judge.marks.filter((m) => !m.leaf && m.bell !== 'goat'), share = mine.filter((m) => m.state === 'ok').length / mine.length
    yield 0.5
    k.judge = null
    if (sky.drift) yield* comeHome()
    return share
  }
  k.measure = (tune, options) => k.perform((from) => {
    const marks = arrange(tune, k.lead, { from, beat: k.beat === 'voisin' })
    if (!sky.leaves) return marks
    const all = leaves(marks, deal.seed + Math.round(from * 10))
    for (const m of all) if (m.leaf && luck.next() < 0.6) falseRing(m.bell, m.at)
    return all
  }, options)
  // The same, again with its marks until most of it is right.
  k.until = function* (tune, options, enough = 0.6) {
    while ((yield* k.measure(tune, options)) < enough) {
      k.react('encore')
      options = { ...options, help: true, title: titles.encore }
    }
  }
  // The raft leaves on the side where every delay changes and none becomes a twin.
  let course = null
  const flee = () => (course ??= (() => {
    const v = sky.drift * set.k
    let best = null
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6, way = { x: sin(a) * v, z: cos(a) * v }, end = { x: set.stone.x + way.x * 20, z: set.stone.z + way.z * 20 }
      if (!g.clear(set.stone, end, set.y) || bells.some((b) => nearLine(set.stone, end, b) < 2.6) || nearLine(set.stone, end, loomAt) < 1.6) continue
      const change = bells.reduce((sum, b) => sum + Math.abs(gap(b, end) - gap(b, set.stone)), 0)
      if (!best || change > best.change) best = { change, vx: way.x, vz: way.z }
    }
    return best ?? { vx: 0, vz: 0 }
  })())
  let base = { ...set.stone }
  function* comeHome() {
    const from = place(stone, s.time), to = base
    Object.assign(stone, { vx: 0, vz: 0, since: undefined })
    s.tween(1, (t) => Object.assign(stone, { x: from.x + (to.x - from.x) * t, z: from.z + (to.z - from.z) * t }))
    yield 1.05
  }
  // What an attentive player does: the wanted note whose moment comes first.
  let nudged = 0
  k.reach = (bell) => {
    const slot = bell === 'stone' ? slots.length : slots.findIndex((o) => o.rings === bell && !o.off)
    if (slot === k.sel) return null
    if (s.time - nudged < 0.17) return {}
    nudged = s.time
    const n = count(), right = (slot - k.sel + n) % n
    return { stick: { x: right <= n / 2 ? 1 : -1, y: 0 } }
  }
  const dueAt = (m) => m.at - (m.bell === 'stone' ? 0 : k.lead(m.bell, m.at))
  k.follow = () => {
    const todo = (k.judge?.marks ?? []).filter((m) => m.state === 'wait' && !m.leaf && !m.aimed && m.bell !== 'goat').map((m) => ({ m, act: dueAt(m) })).filter((o) => o.act > s.time - 0.5 - sky.pull).sort((a, b) => a.act - b.act)[0]
    if (!todo) return {}
    const move = tug > 0 ? null : k.reach(todo.m.bell)
    if (move) return move
    const due = todo.act - s.time
    return sky.pull && todo.m.bell !== 'stone' && slots[k.sel]?.by !== 'mate' ? { hold: due <= 0.02 } : { due }
  }
  // Two ways of being helped without marks. The neighbour beats every second, on
  // his pot. The egg knows when, twice, just before each rope. It does not say which.
  let struck = -1
  function keepTime(now) {
    const marks = k.judge?.marks.filter((m) => !m.leaf)
    if (!marks?.length) return
    if (k.beat === 'voisin') {
      const n = Math.floor(now - marks[0].at + 1e-6)
      if (n === struck) return
      struck = n
      s.string(131)
      k.bubble(k.guest, cries.tic, 0.4)
    } else for (const m of marks) {
      const left = dueAt(m) - now, n = left < 0.32 ? 2 : left < 0.64 ? 1 : 0
      if (m.state !== 'wait' || m.aimed || !n || (m.told ?? 0) >= n || left < 0) continue
      m.told = n
      shake = 1
      s.string(196)
      k.bubble(shell, cries.tic, 0.25)
    }
  }

  // ---------------------------------------------------------------- measured delays
  k.learn = (i) => {
    const b = bells[i]
    if (!notes.known.includes(i)) notes.known.push(i)
    // At the foot of the bell, on the side of the stone: the roof and its emblem stay whole.
    b.label ??= s.sign('', p3(walkTo(b, stone, 1.35)), { size: 0.4, up: b.h + 0.34 })
    if (b.label.sprite) b.label.sprite.material.depthTest = false
    b.label.set(cap(b.name) + ' · ' + String(Math.round(k.time(i) * 10) / 10).replace('.', ',') + ' temps')
  }
  // ---------------------------------------------------------------- the score
  const rowOf = (bell) => (bell === 'goat' ? slots.length + (k.withStone ? 1 : 0) : bell === 'stone' ? slots.length : slots.findIndex((o) => o.rings === bell && !o.off))
  function paint() {
    if (!k.board) return
    const rows = slots.map((o, j) => {
      const b = bells[o.i], shown = k.help === true || (Array.isArray(k.help) && k.help.includes(o.rings)), real = bells[o.rings]
      return {
        sign: b.sign, color: b.color, name: cap(b.name), on: k.podium && j === k.sel,
        note: real.cracked || o.off ? 'muette' : o.by === 'mate' ? '→ ' + mate : k.futon?.bell === o.rings ? 'par le mur' : '',
        help: shown && !o.off && !real.cracked ? [k.time(o.rings) + sky.pull + (o.by === 'mate' ? k.delay() - sky.pull : 0)] : [],
      }
    })
    if (k.withStone) rows.push({ sign: null, color: 0x7d766b, name: 'La pierre', note: 'c’est toi', on: k.sel === slots.length, help: [0] })
    if (k.goat?.sings) rows.push({ sign: 'rond', color: 0xe0719a, name: goatName, note: 'toute seule', help: [] })
    const row = (o) => ({ ...o, row: rowOf(o.bell) }), longest = Math.max(...slots.filter((o) => !o.off).map((o) => k.time(o.rings) + (o.by === 'mate' ? k.delay() : sky.pull)))
    lane.draw({
      now: s.time, rows, marks: (k.judge?.marks ?? []).map(row).filter((m) => m.row >= 0), sounds: k.sounds.map((o) => ({ ...row(o), hidden: s.time - o.start > sky.seen })).filter((o) => o.row >= 0),
      window: k.window, horizon: longest + 1.7, title: fill(k.title, { p: mate }), slips: k.faults, limit, beat: k.beat === 'voisin' && k.judge ? k.judge.marks[0].at % 1 : null,
      mood: k.voices && { name: mate, value: k.mood, text: fill(k.mood <= sulky ? needle.boude : k.mood >= giddy ? needle.emballe : needle.calme, { t: seconds(reaction(deal.temper, k.mood)) }) },
    })
  }

  // ---------------------------------------------------------------- every frame
  k.step = (dt, c) => {
    const now = s.time
    Object.assign(here, place(stone, now))
    table.position.x = here.x
    table.position.z = here.z
    if (weather.pool) table.position.y = set.y + 0.03 * sin(now * 1.7)
    for (const o of [...k.sounds]) if (now >= o.at) {
      k.sounds.splice(k.sounds.indexOf(o), 1)
      land(o)
      if (k.failed) return
    }
    if (k.judge) for (const m of k.judge.miss(now, (bell) => Math.min(Infinity, ...k.sounds.filter((o) => o.bell === bell && !o.leaf).map((o) => o.at)))) {
      if (m.bell === 'goat') continue
      s.string(110)
      k.fault('oubli')
      if (k.failed) return
    }
    if (k.podium && !s.ui.asking) conduct(c, dt)
    if (k.beat) keepTime(now)
    converse()
    for (const b of bells) {
      b.hit += dt
      const wave = Math.exp(-b.hit * 1.1), rope = slots[k.sel]?.rings === b.i ? pulled() : 0
      b.body.rotation.x = b.cracked ? 0.22 : -0.13 * wave * sin(b.hit * 4.2)
      b.log.rotation.x = b.hit < 0.09 ? 0.06 : -0.5 * rope - 0.42 * Math.exp(-b.hit * 2.6) * sin(Math.min(PI, (b.hit - 0.09) * 5))
    }
    handles.forEach((h, j) => {
      const b = bells[slots[j].rings], dip = Math.max(0, 1 - b.hit * 3) * 0.34 + (j === k.sel ? 0.3 * pulled() : 0)
      h.position.y += (2.1 - dip - (j === k.sel && k.podium ? 0.05 : 0) - h.position.y) * Math.min(1, dt * 22)
      h.rotation.z = 0.02 * sin(now * 1.3 + j)
    })
    const x = k.sel < slots.length ? D.ropeX[k.sel] * 0.84 : null
    mark.visible = halo.visible = k.podium && loom.visible
    if (x !== null) {
      mark.position.set(x, 1.98 + 0.035 * sin(now * 6), 0.12)
      halo.position.set(x, 0.94 + (handles[k.sel].position.y - 2.1), -0.05)
      halo.rotation.x = PI / 2
    } else {
      const q = loom.worldToLocal(table.localToWorld(V(0, 1.2 + rise + 0.05 * sin(now * 6), 0)))
      mark.position.copy(q)
      halo.position.set(q.x, q.y - 0.32, q.z)
    }
    shake = Math.max(0, shake - dt * 1.4)
    egg.rotation.z = cosy.rotation.z = (k.wobble * 0.35 + 0.3 * shake * Math.max(k.wobble, 0.4)) * sin(now * (7 + 9 * k.wobble)) * (sin(now * 0.9) > 0.2 - k.wobble ? 1 : 0.1)
    wet += dt
    ripple.visible = wet < 1.1
    ripple.scale.setScalar(0.06 + 0.33 * Math.min(1, wet))
    ripple.material.opacity = 0.9 * Math.max(0, 1 - wet)
    const splash = Math.min(1, wet / 0.7), tall = 0.62 * sin(splash * PI) + 0.01
    crown.visible = splash < 1
    crown.scale.set(0.9 + 0.35 * splash, tall, 0.9 + 0.35 * splash)
    crown.position.y = ripple.position.y + tall / 2
    crown.material.opacity = 0.75 * (1 - splash)
    fire.visible = notes.end !== 'feu'
    puffs.forEach((o, i) => {
      const t = (now * 0.42 + i / puffs.length) % 1
      o.visible = !!k.boils && fire.visible
      o.position.set(0.1 * sin(i * 2.4 + now), 0.72 + 0.95 * t, 0.1 * cos(i * 2.4))
      o.scale.setScalar(0.26 + 0.72 * t)
      o.material.opacity = 0.42 * sin(t * PI)
    })
    for (const b of bubbles.values()) if (b.left > 0 && (b.left -= dt) <= 0) b.sign.show(false)
    weather.step(dt, now)
    k.goat?.step(dt, now)
    rings.step(now, s.view?.from ?? s.hero)
    paint()
  }
  k.moveStone = (to, seconds = 2.6) => {
    const from = { ...stone }
    s.tween(seconds, (t) => {
      const e = t * t * (3 - 2 * t)
      stone.x = from.x + (to.x - from.x) * e
      stone.z = from.z + (to.z - from.z) * e
      if (weather.pool) weather.pool.position.set(stone.x, set.y, stone.z)
    }, () => {
      base = { x: to.x, z: to.z }
      drawChalk()
    })
  }
  k.wall = (others) => wall(g, set, sky, deal.near, others)
  k.p3 = p3
  k.settleAt = settleAt
  k.clear = () => cleanup.forEach((end) => end())
  if (!sky.gust && !sky.drift) for (const i of notes.known) k.learn(i)
  return k
}
export const verdict = (off, wide) => (off === null ? verdicts.rien : Math.abs(off) < sharp ? verdicts.pile : (Math.abs(off) < wide ? verdicts.bien : '') + (off < 0 ? verdicts.tot : verdicts.tard) + seconds(off))
export { near, facing, walk, gap, lasting }
