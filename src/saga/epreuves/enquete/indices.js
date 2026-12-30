import { T, V, phase, clamp, near } from '../ruse/scene.js'
import { survey } from '../action/streets.js'
import { burning, scent, sweeper, warmth, worn } from './regles.js'
import * as t from './textes.js'
import { beacon, board, brazier, cart as cartShape, crumple, desk, flame, heapShapes, tidy } from './decor.js'
import { clueShape } from './pieces.js'
import { cleaner, sweeping } from './balayeur.js'
import { facingYaw, open, runningKeys } from './carnet.js'
import { route as round } from '../ruse/trajet.js'

// 2. The clues lie in the real streets, and somebody is cleaning them. What was
// done with two feet at the table (run.feet) decides how he sets to work.
export const indices = phase('indices', t.titles.indices, t.goals.indices, (s) => {
  const o = open(s, 5.5), { c, run, line } = o, { ui } = s, w = c.weather
  runningKeys(s)
  o.turn(2)
  run.clues = []
  run.junk = []
  // What happened, for whoever checks that a twist changes something.
  const seen = (s.seen = { heaps: 0, digging: 0, dug: 0, quakes: 0, rolled: 0, changes: 0, sheltered: 0, drift: 0, guard: 0 })
  const far = Math.max(...c.clues.map((k) => near(k.place, s.base)))
  const map = survey(s.floor, s.base, { radius: Math.min(120, Math.max(34, far + 16)) })
  const route = (a, b) => {
    const way = map.clear(a, b) ? [] : map.path(a, b)
    const legs = way.length > 1 ? way : [{ x: a.x, z: a.z }, { x: b.x, z: b.z }]
    // Round the props of the trial, that the map of the streets knows nothing about.
    return legs.flatMap((q, i) => {
      if (!i) return [q]
      const p = legs[i - 1], mid = { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 }, reach = near(p, q) / 2 + 2.5
      return round(p, q, [...s.blocks].filter((o) => near(o, mid) < reach + o.w + o.d))
    })
  }
  const ground = (p, up = 0) => V(p.x, s.floor(p.x, p.z, map.height(p.x, p.z) || s.base.y) + up, p.z)

  // ------------------------------------------------------------- the places
  const taken = [], smells = (clue) => (clue.watch % 2 ? 1 : 2)
  const streets = map.all()
  // The bed of a river is a floor like another: keep to the higher ground.
  function dry(p) {
    const around = streets.filter((q) => near(p, q) < 16), tall = around.map((q) => q.y).sort((a, b) => a - b)[Math.floor(around.length * 0.75)]
    return around.filter((q) => q.room >= 2 && q.y > tall - 0.4).sort((a, b) => near(a, p) - near(b, p))[0] ?? map.nearest(p.x, p.z) ?? { ...s.base, x: s.base.x + 9 }
  }
  const zones = c.clues.map((clue) => {
    const heart = dry(clue.place), level = map.height(heart.x, heart.z)
    const wide = streets.filter((p) => p.room >= 1 && near(p, heart) < 8.5 && near(p, s.base) > 5), flat = wide.filter((p) => Math.abs(p.y - level) < 0.4)
    const near8 = flat.length > 8 ? flat : wide
    const piles = []
    for (const spread of [3, 2.3, 1.9]) for (const p of s.dice.shuffle(near8)) {
      if (piles.length >= w.piles) break
      if (near(p, heart) > 1.4 && [...piles, ...taken].every((q) => near(p, q) >= spread)) piles.push({ x: p.x, z: p.z })
    }
    if (!piles.length) piles.push({ x: heart.x + 1.6, z: heart.z })
    taken.push(...piles)
    seen.heaps += piles.length
    const hidden = s.dice.int(0, piles.length - 1), kinds = Object.keys(heapShapes)
    piles.forEach((p, i) => {
      // Three heaps of the right kind: a witness halves the search, no more.
      Object.assign(p, { clue: i === hidden, home: { x: p.x, z: p.z }, kind: (i - hidden + piles.length) % piles.length < 3 ? clue.heap : kinds[(i + clue.watch) % kinds.length], swept: false, open: false, sway: s.dice.range(0, 6) })
      p.g = s.hard(s.prop(heapShapes[p.kind], ground(p), s.dice.range(0, 6)))
    })
    // Something else smells here, never in a heap of the kind the witnesses named.
    for (const p of piles.filter((q) => q.kind !== clue.heap).slice(0, smells(clue))) p.stinks = true
    s.prop(beacon, ground(heart), s.dice.range(0, 6))
    return { clue, x: heart.x, z: heart.z, name: clue.place.name, piles, found: false, spoiled: false }
  })
  seen.bag = run.feet === 2 ? 3 : 2
  s.hard(s.prop(desk, s.spot(1.2, 0), s.yaw()))
  s.hard(s.prop((b) => board(b, c.witnesses.length), s.spot(3.9, 2.1), s.yaw(-0.42)))
  const hearth = s.spot(-0.8, -3.2)
  s.hard(s.prop(brazier, hearth))
  const fire = [0, 1, 2].map((i) => {
    const m = s.glow(flame(), [0xffb347, 0xff7a2a, 0xffe08a][i], 0.85)
    m.position.set(hearth.x + 0.09 * Math.sin(i * 2.1), hearth.y + 0.6, hearth.z + 0.09 * Math.cos(i * 2.1))
    return m
  })

  // ------------------------------------------------------------- the sweeper
  const start = map.nearest(s.spot(-1.4, 3.4).x, s.spot(-1.4, 3.4).z, 1) ?? s.base
  const swept = sweeping(s, { x: start.x, z: start.z, yaw: s.yaw(1) }), { man } = swept
  const baits = [], used = new Set()
  let bits = [], foul = [], smelt = false, bag = seen.bag, dig = 0, scenting = 0, clock = 0, told = 0, look = null, ready = null, over = false, still = 0, quake = w.quake, hot = 0, wet = 0, ping = 0, roll = 0
  const chatter = (pool, words, always) => {
    if (!always && (told > 0 || s.speaking)) return
    told = 7
    s.say(cleaner, line(pool, words), { now: always })
  }
  const boss = sweeper(route, start, w, (event, zone) => {
    if (event === 'zone') chatter(t.sweeps.zone, { l: zone.name })
    else if (event === 'sali') {
      s.bad()
      chatter(t.sweeps.sali, {}, true)
      refresh()
    } else if (event === 'feu') burn()
    else chatter(t.sweeps[event], {}, event === 'papier')
  })
  boss.mode = 'attente'
  const puddles = []
  let cart = null
  const left = () => zones.filter((z) => !z.found)

  function refresh() {
    const target = boss.zone && !boss.cart && !w.pulse ? boss.zone : null
    o.rows([
      ...zones.filter((z) => z.found).map((z) => ({ text: z.clue.name + ' · ' + (z.spoiled ? t.labels.unknown : t.fill(t.labels.watch, { v: t.watch(z.clue.watch) })), tone: z.spoiled ? 'bad' : 'ok' })),
      ...left().map((z) => ({ text: cart?.zone === z ? t.search.cart : z.name + (z.spoiled ? ' · ' + t.search.swept : z === target ? ' · ' + t.fill(t.search.next, { n: t.sweeperName }) : ''), tone: z === target || z.spoiled ? 'bad' : 'now' })),
      { text: t.fill(t.search.bag, { a: bag }), tone: 'dim' },
    ])
  }

  // ------------------------------------------------------------ what one finds
  function show(zone, from) {
    const { clue } = zone
    zone.found = true
    run.clues.push({ id: clue.id, worn: zone.spoiled })
    if (cart?.zone === zone) boss.cart = null
    // Seen through the hero's eyes, held at arm's length.
    const h = s.hero, d = Math.hypot(h.x - from.x, h.z - from.z) || 1, side = { x: (h.x - from.x) / d, z: (h.z - from.z) / d }
    const ahead = (m, right, up) => V(h.x - side.x * m + side.z * right, h.y + up, h.z - side.z * m - side.x * right)
    const g = s.prop(clueShape(clue.name), ahead(1.6, 0, 0.5), 0)
    s.tween(0.7, (k) => (g.position.y = h.y + 0.5 + 0.5 * k * (2 - k)))
    s.cam(ahead(0.36, 0, 1.52), ahead(1.6, 0.13, 1.21), 42, 0.5)
    const note = zone.spoiled ? worn(clue.note) + ' ' + t.spoiledNote : clue.note + ' ' + line(t.freshness, { v: t.watch(clue.watch) })
    zone.spoiled ? s.bad() : s.good()
    ui.hush()
    ui.banner(clue.name, zone.spoiled ? t.wornLabel : t.found, zone.spoiled ? 'bad' : 'good', 1.7)
    // The side that tells something is never the one in front.
    const glint = s.glow(new T.OctahedronGeometry(0.035), 0xfff2b0, 0.95, g), angle = s.dice.pick([-1, 1]) * s.dice.range(1.5, 2.7)
    look = { g, glint, note, angle, name: clue.name, steady: 0, age: 0, read: 0, face: Math.atan2(side.x, side.z) }
    g.rotation.y = look.face
    refresh()
  }
  // Turn the thing until the detail faces the player, then read it.
  function examine(dt, time, input) {
    look.age += dt
    const { g, glint } = look, turn = input.pulse === 'left' ? -0.3 : input.pulse === 'right' ? 0.3 : 0
    if (!look.read) {
      look.angle -= input.x * dt * 2.1 + turn
      const off = Math.abs(Math.atan2(Math.sin(look.angle), Math.cos(look.angle)))
      look.steady = off < 0.3 ? look.steady + dt : 0
      ui.show({ prompt: { move: t.acts.turn }, gauges: [{ name: t.flair.detail, value: 1 - off / Math.PI, from: 0.9, to: 1, tone: off < 0.3 ? 'ok' : '' }] })
      if (look.steady > 0.45 || look.age > 14) {
        look.read = Math.min(8, 1.4 + look.note.split(/\s+/).length / 3.2)
        s.string(660)
        s.tween(0.3, (k) => g.scale.setScalar(1 + 0.14 * Math.sin(k * Math.PI)))
        ui.speak(look.name, look.note, look.read + 1)
        ui.log.push({ kind: 'note', text: look.note })
        ui.show({ prompt: { act: t.acts.look }, gauges: [] })
      }
    } else if ((look.read -= dt) <= 0.01 || (look.age > 0.8 && input.pressed)) return close()
    g.rotation.y = look.face + look.angle
    glint.position.set(0, 0.12, 0.26)
    glint.scale.setScalar(0.8 + 0.5 * Math.sin(time * 7))
    glint.visible = !look.read
  }
  function close() {
    const { g } = look
    look = null
    s.free()
    ui.hush()
    s.tween(0.35, (k) => g.scale.setScalar(1.001 - k), () => (g.visible = false))
    const rest = left().length
    if (!rest) return finish()
    if (zones.length > 1 && rest === 1) return load(left()[0])
    if (run.clues.length === 1) {
      ui.banner(t.rules2.bait)
      boss.pace = w.pace * 1.2
      chatter(t.sweeps.found, {}, true)
    }
  }
  function search(pile, zone) {
    pile.open = true
    s.tween(0.5, (k) => {
      pile.g.rotation.x = 1.25 * k
      pile.g.position.y = pile.y - 0.12 * k
    })
    if (pile.clue) return show(zone, ground(pile))
    if (pile.stinks) {
      if (!foul.length) foul = s.dice.shuffle(t.stinkers)
      if (!smelt) ui.banner(t.rules2.decoy)
      smelt = true
    } else if (!bits.length) bits = s.dice.shuffle(t.junk)
    const thing = (pile.stinks ? foul : bits).pop()
    s.string(247)
    bag += w.gain
    if (!run.junk.includes(thing.name)) run.junk.push(thing.name)
    ui.speak(t.labels.miss, thing.line)
    ui.log.push({ kind: 'say', text: thing.line })
    refresh()
  }

  // The last clue was picked up by the cleaner: the same baits, another use.
  function load(zone) {
    const p = zone.piles.find((q) => q.clue), spot = map.nearest(p.x, p.z, 1) ?? p
    p.clue = false
    if (!p.swept && !p.open) tidyUp(p)
    // The hero may be at the other end of the town: the loading takes that long.
    const pause = clamp((near(spot, s.hero) - 30) / 6, 0, 25)
    const length = Math.max(8, map.path(spot, hearth).slice(1).reduce((sum, q, i, a) => sum + near(q, a[i - 1] ?? spot), 0))
    cart = { x: spot.x, z: spot.z, yaw: 0, held: false, zone, goal: { x: hearth.x, z: hearth.z }, pace: 0, full: clamp(length / 44, 0.35, 1.5), pause, length, g: s.prop(cartShape, ground(spot)) }
    // He was quicker than anyone would believe: the camera was on the clue.
    Object.assign(boss, { x: spot.x + 0.9, z: spot.z + 0.3, bait: null, listen: 0, busy: 0, pace: w.pace * 1.2 })
    boss.cart = cart
    boss.zone = null
    bag = Math.max(1, bag)
    wet = 0
    ui.banner(t.rules2.cart, t.labels.turn)
    chatter(o.nth(t.sweeps.cart), {}, true)
    refresh()
  }
  function burn() {
    boss.cart = null
    cart.zone.spoiled = true
    chatter(t.sweeps.feu, {}, true)
    s.burst(hearth)
    show(cart.zone, ground(cart))
  }
  function tidyUp(p) {
    p.swept = true
    p.g.visible = false
    p.g = s.prop(tidy, ground(p))
    p.y = p.g.position.y
  }
  const act = () => {
    if (used.size === t.chats.length) return chatter(t.busy, {}, true)
    ui.ask({ who: t.sweeperName, text: t.search.hello, options: t.chats.map((x, i) => ({ text: x.text, off: used.has(i) })) }, (i) => {
      used.add(i)
      told = 0
      chatter(t.chats[i].reply, {}, true)
      boss.listen = 7
      boss.busy = 0
      if (i === 1) {
        // Sent where nothing is left to spoil, if there is such a place.
        const lure = zones.find((z) => z.found) ?? [...zones].sort((a, b) => near(b, boss) - near(a, boss))[0]
        baits.push({ x: lure.x, z: lure.z, gone: false, g: null })
      }
      if (i === 2) run.asked = true
    })
  }
  function drop() {
    if (!bag) return s.bad()
    const h = s.hero
    // Out of his sight, a paper is only a paper: keep it.
    if (near(h, boss) > w.reach + w.roll) {
      ui.speak(t.labels.tip, t.fill(t.search.blind, { n: t.sweeperName }))
      return s.bad()
    }
    bag--
    const a = s.yaw(2.1), q = { x: h.x - w.roll * Math.sin(a), z: h.z - w.roll * Math.cos(a) }
    const end = map.nearest(q.x, q.z) ?? q, b = { x: h.x, z: h.z, gone: false, from: { x: h.x, z: h.z }, end: w.roll ? end : h, g: s.prop(crumple, ground(h)) }
    s.string(392)
    s.tween(w.roll ? 1.8 : 0.2, (k) => {
      b.x = b.from.x + (b.end.x - b.from.x) * k
      b.z = b.from.z + (b.end.z - b.from.z) * k
      b.g.position.copy(ground(b, w.roll ? 0.25 * Math.abs(Math.sin(k * 11)) * (1 - k) : 0))
      b.g.rotation.x = 9 * k
    })
    baits.push(b)
    seen.rolled = Math.max(seen.rolled, near(b.from, b.end))
    refresh()
  }

  // ------------------------------------------------------------------- weather
  if (w.float) for (const z of zones) {
    const m = s.glow(new T.RingGeometry(0.3, 9, 40, 5).rotateX(-Math.PI / 2), 0x5fa8b8, 0.42)
    m.position.copy(ground(z, 0.14))
    puddles.push(m)
  }
  const flakes = { feuilles: [0xd9822b, 26], sable: [0xd8b36a, 34], pluie: [0xa9c7de, 40], brume: [0xc9d2dc, 12], vent: [0xe8d9a8, 18] }[s.twist]
  const sky = flakes && Array.from({ length: flakes[1] }, (_, i) => {
    const shape = s.twist === 'pluie' ? new T.PlaneGeometry(0.012, 0.6) : s.twist === 'brume' ? new T.SphereGeometry(2.4, 8, 6) : new T.PlaneGeometry(0.1, 0.06)
    const m = s.glow(shape, flakes[0], s.twist === 'brume' ? 0.07 : 0.8)
    m.userData.at = [s.dice.range(-9, 9), s.dice.range(0, 6), s.dice.range(-9, 9), i]
    return m
  })
  function weathering(dt, time) {
    const h = s.hero
    if (sky) for (const m of sky) {
      const [x, y, z, i] = m.userData.at, fall = { pluie: 9, brume: 0.05, sable: 0.6, vent: 0.7 }[s.twist] ?? 1.1, blow = { vent: 7, sable: 5, brume: 0.5 }[s.twist] ?? 0.6
      const wrap = (v, k) => ((((v + k) % (2 * k)) + 2 * k) % (2 * k)) - k
      const a = s.yaw(2.1)
      m.position.set(h.x + wrap(x - blow * time * Math.sin(a) - h.x, 9), h.y + 6 - ((((y + fall * time) % 6) + 6) % 6), h.z + wrap(z - blow * time * Math.cos(a) - h.z, 9))
      m.rotation.set(s.twist === 'pluie' ? 0 : time * 2 + i, i, s.twist === 'pluie' ? 0 : time + i)
    }
    if (w.float) for (const z of zones) for (const p of z.piles) if (!p.open) {
      p.x = p.home.x + w.float * 0.5 * Math.sin(time * 0.42 + p.sway)
      p.z = p.home.z + w.float * 0.5 * Math.cos(time * 0.31 + p.sway * 1.7)
      p.g.position.set(p.x, (p.y ?? 0) + 0.08 + 0.05 * Math.sin(time * 2 + p.sway), p.z)
      p.g.rotation.z = 0.07 * Math.sin(time * 1.6 + p.sway)
      seen.drift = Math.max(seen.drift, near(p, p.home))
    }
    if (w.quake && (quake -= dt) <= 0) {
      quake = w.quake
      seen.quakes++
      s.bell(65)
      chatter(t.sweeps.secousse, {}, true)
      for (const z of zones) {
        const live = z.piles.filter((p) => !p.open), spots = s.dice.shuffle(live.map((p) => ({ x: p.x, z: p.z })))
        live.forEach((p, i) => {
          const from = { x: p.x, z: p.z }, to = spots[i]
          Object.assign(p, to)
          s.tween(0.8, (k) => p.g.position.copy(ground({ x: from.x + (to.x - from.x) * k, z: from.z + (to.z - from.z) * k }, 0.5 * Math.sin(k * Math.PI))))
        })
      }
    }
    if (w.melt && !cart && clock > w.melt + 45 * wet) {
      wet++
      const z = left().find((q) => !q.spoiled)
      if (z) {
        z.spoiled = true
        ui.banner(t.fill(t.search.washed, { l: z.name }), t.labels.late, 'bad')
        refresh()
      }
    }
  }

  function finish() {
    over = true
    s.hint = null
    ui.show({ prompt: null, gauges: [] })
    if (run.clues.every((k) => k.worn)) return (ready = { failed: line(t.failed2) })
    const clean = run.clues.every((k) => !k.worn)
    chatter(clean ? t.intact : t.sweeps.propre, {}, true)
    ui.banner(t.all, t.titles.indices, 'good', 2.4)
    o.then(() => (ready = { done: true }), 0.6)
  }

  // ------------------------------------------------------------------ the search
  for (const z of zones) for (const p of z.piles) p.y = p.g.position.y
  ui.banner(t.rules2.open)
  s.later(6.5, () => ui.banner(s.twist && t.twists[s.twist] ? t.twists[s.twist] : t.rules2.sweep))
  if (t.skies[s.twist]) s.later(8.5, () => !look && chatter(t.skies[s.twist], {}, true))
  // Both feet lifted: he owes you one, and starts at the far end. A busy person
  // is somebody he can compete with.
  s.later((s.twist ? 14 : 9) + ({ 0: 7, 1: -2.5 }[run.feet] ?? 0), () => {
    if (over) return
    if (run.feet === 0) boss.zone = left().sort((a, b) => near(b, s.hero) - near(a, s.hero))[0] ?? null
    if (boss.zone) chatter(t.sweeps.zone, { l: boss.zone.name })
    boss.mode = 'marche'
    seen.began = clock
  })
  if (s.twist) s.later(14, () => ui.banner(t.rules2.sweep))
  refresh()

  // A careful player walks from heap to heap, and digs where the scent burns.
  const sniffed = new Set()
  let lure = null, plan = null, goal = null
  // Around the houses, as anybody would.
  function toward(to) {
    if (!plan || plan.to !== to || clock - plan.at > 0.6) {
      const h = s.hero, way = map.clear(h, to, 1.5) ? [] : map.path(h, to)
      plan = { to, at: clock, next: way.find((p, i) => i && near(p, h) > 2.2) ?? to }
    }
    return plan.next
  }
  s.hint = () => {
    if (over) return null
    if (look?.read) return { press: true, think: 2.4, key: 'look' + run.clues.length }
    if (look) return { stick: { x: Math.abs(look.angle) < 0.12 ? 0 : Math.sign(look.angle) }, think: 0.8, key: 'turn' + run.clues.length }
    if (ui.asking) return { pick: used.has(2) ? t.chats.findIndex((x, i) => !used.has(i)) : 2 }
    if (cart) {
      const guard = w.guard * (cart.lunch ? 2 : 1), safe = near(boss, cart) > guard + 0.6
      if (safe) {
        lure = null
        return { go: toward(cart), r: 1.1, hold: near(s.hero, cart) < 1.7, key: 'cart' }
      }
      if (boss.bait) return { go: toward(cart), r: 1.1, hold: false, key: 'cart' }
      if (!bag) return { go: toward(cart), r: near(s.hero, cart) < 6 ? 99 : 0.6, hold: false, key: 'cart' }
      if (lure && near(lure, cart) > w.reach - 6) lure = null
      lure ??= map.spots(1, s.dice, { far: [0, 400], score: (p) => -Math.abs(near(p, cart) - guard - 5) - 0.3 * near(p, s.hero) })[0] ?? { x: cart.x + guard + 5, z: cart.z }
      return near(s.hero, lure) < 0.8 ? { press: near(boss, s.hero) > 2.6, key: 'lure' } : { go: toward(lure), r: 0.5, hold: false, key: 'cart' }
    }
    // One place at a time: halfway between two of them, the nearest one keeps changing.
    if (!left().includes(goal)) goal = left().sort((a, b) => near(a, s.hero) - near(b, s.hero))[0]
    const zone = goal
    if (!zone) return null
    const told = run.facts?.some((f) => f.kind === 'lieu' && f.clue === zone.clue.id)
    const open = zone.piles.filter((p) => !p.open && !(told && p.kind !== zone.clue.heap))
    // The heap that the hand would touch: the nearest, when two of them are within reach.
    const here = open.filter((p) => near(p, s.hero) < 1.5).sort((a, b) => near(a, s.hero) - near(b, s.hero))[0]
    if (here && hot >= burning) return { go: here, r: 1.2, hold: true, key: 'dig' }
    if (here && still > w.pulse) sniffed.add(here)
    const next = open.filter((p) => !sniffed.has(p)).sort((a, b) => near(a, s.hero) - near(b, s.hero))[0]
    if (!next) sniffed.clear()
    return { go: toward(next ?? open[0] ?? zone), r: 0.9, hold: false, think: 0.3, key: 'zone' + zone.clue.id }
  }

  return (dt, time, input) => {
    if (ready) return ready
    clock += dt
    told = Math.max(0, told - dt)
    fire.forEach((m, i) => m.scale.set(1 + 0.2 * Math.sin(time * 9 + i), 1 + 0.35 * Math.sin(time * 11 + i * 2), 1 + 0.2 * Math.cos(time * 8 + i)))
    puddles.forEach((m, i) => m.scale.setScalar(1 + 0.02 * Math.sin(time * 1.4 + i)))
    if (look) {
      examine(dt, time, input)
      drawMan(dt, time)
      return { hold: true, text: '' }
    }
    if (over) {
      drawMan(dt, time)
      return { text: '' }
    }
    weathering(dt, time)
    // He keeps a respectful distance from anyone asking questions.
    if (cart) {
      if (cart.pause > 0) cart.pause = near(s.hero, cart) < 14 ? 0 : cart.pause - dt
      cart.pace = cart.pause > 0 ? 0 : cart.full
      if (!ui.asking && (roll += dt) > 12) {
        roll = 0
        chatter(t.sweeps.rolling)
      }
    }
    if (boss.mode !== 'attente' && !ui.asking) boss.step(dt, zones, baits)
    if (boss.mode === 'abri') seen.sheltered += dt
    for (const z of zones) for (const p of z.piles) if (p.swept && !p.tidy) {
      p.tidy = true
      if (p.g.visible && !p.open) tidyUp(p)
    }
    for (const b of baits) if (b.gone && b.g) b.g.visible = false
    drawMan(dt, time)
    if (over || look) return { text: '' }
    // Nothing left with its whole story: no need to search the rest.
    if (zones.every((z) => z.spoiled)) return (ready = { failed: line(t.failed2) })
    // A single clue would be found too soon: it leaves with the rubbish.
    if (zones.length === 1 && !cart && (seen.dug > 1 || clock > 40)) load(zones[0])

    const h = s.hero
    still = h.speed > 0.4 ? 0 : still + dt
    if (still > 9) {
      still = 0
      chatter(t.sweeps.slow)
    }
    // Scent: a gauge, a word, and notes that climb and hurry.
    const goal = cart ? cart : left().flatMap((z) => z.piles.filter((p) => (p.clue || p.stinks) && !p.open)).sort((a, b) => near(a, h) - near(b, h))[0]
    const now = goal ? scent(near(goal, h)) : 0
    scenting -= dt
    const old = hot
    if (!w.pulse) hot = now
    else if (scenting <= 0) {
      scenting = w.pulse
      hot = now
      s.string(196 + 700 * hot)
    }
    if (hot !== old) seen.changes++
    if (!w.pulse && (ping -= dt) <= 0) {
      ping = 1.7 - 1.45 * hot
      s.string(196 + 700 * hot * hot)
    }

    let pile = null, zone = null
    // Once the cart rolls, a heap is only good for refilling empty pockets.
    if (!cart || !bag) for (const z of zones) if (!z.found) for (const p of z.piles) if (!p.open && near(p, h) < 1.75 && Math.abs((h.y ?? p.y) - p.y) < 1.7 && (!pile || near(p, h) < near(pile, h))) {
      pile = p
      zone = z
    }
    const atCart = cart && near(cart, h) < 2, beside = near(boss, h) < 2.4
    const what = atCart ? 'cart' : pile ? 'dig' : beside ? 'talk' : bag ? 'bait' : 'none'
    ui.show({
      prompt: { act: t.acts[what] },
      gauges: [
        { name: t.flair.name + ' · ' + warmth(hot), value: hot, tone: hot >= burning ? 'ok' : '' },
        ...(cart ? [{ name: t.flair.cart, value: 1 - near(cart, hearth) / Math.max(cart.length, near(cart, hearth)), tone: 'bad' }]
          : boss.zone && !w.pulse ? [{ name: t.flair.sweeping + ' · ' + boss.zone.name, value: boss.zone.piles.filter((p) => p.swept || p.open).length / boss.zone.piles.length, tone: 'bad' }] : []),
      ],
    })
    if (what === 'cart') {
      if (input.held && near(boss, cart) < w.guard * (cart.lunch ? 2 : 1)) {
        dig = 0
        if (input.pressed) {
          chatter(t.sweeps.touche, {}, true)
          s.bad()
          cart.full *= 1.08
        }
      } else if (input.held && (dig += dt / (w.dig * 1.7)) >= 1) {
        dig = 0
        if (cart.lunch) return void show(cart.zone, ground(cart))
        seen.guard = near(boss, cart)
        // First, his lunch. Then he watches from much further.
        cart.lunch = true
        bag += 1
        s.bad()
        s.burst(ground(cart, 0.7))
        ui.banner(t.rules2.lunch, t.labels.lunch)
        chatter(o.nth(t.sweeps.lunch), {}, true)
        baits.forEach((b) => (b.gone = true))
        boss.bait = null
        boss.pace *= 1.25
        refresh()
      } else if (!input.held) dig = 0
    } else if (what === 'dig') {
      dig = input.held ? dig + dt / w.dig : 0
      if (dig) seen.digging += dt
      pile.g.rotation.z = input.held ? 0.08 * Math.sin(time * 26) : 0
      if (dig >= 1) {
        dig = 0
        seen.dug++
        search(pile, zone)
      }
    } else {
      dig = 0
      if (input.pressed) what === 'talk' ? act() : drop()
    }
    // Pockets are never empty for long, or the cart could not be stopped.
    if (cart && !bag && !baits.some((b) => !b.gone && near(b, boss) < w.reach) && (wet += dt) > 5) {
      wet = 0
      bag = 1
      refresh()
    }
    const aim = cart ?? left().sort((a, b) => near(a, h) - near(b, h))[0]
    return {
      text: cart ? t.fill(t.search.away, { n: t.sweeperName }) : t.fill(left().length > 1 ? t.search.many : t.search.one, { a: left().length }),
      ...(dig > 0 && { meter: dig }),
      ...(aim && { target: { name: cart ? t.search.target : aim.name, x: aim.x, z: aim.z } }),
    }
  }
  function drawMan(dt, time) {
    const y = s.floor(boss.x, boss.z, man.p.y + 0.5)
    man.drive({ x: boss.x, y: Number.isFinite(y) ? y : man.p.y, z: boss.z, yaw: boss.mode === 'ecoute' ? facingYaw(boss, s.hero) : boss.yaw, speed: look || over ? 0 : boss.speed })
    const works = boss.mode === 'balaie' || (boss.mode === 'papier' && !boss.speed)
    swept.tick(time, { works, turn: boss.mode === 'ecoute' ? facingYaw(boss, s.hero) : boss.yaw })
    if (cart) {
      cart.g.position.copy(ground(cart))
      cart.g.rotation.y = boss.cart ? cart.yaw + Math.PI : cart.g.rotation.y
    }
  }
})
