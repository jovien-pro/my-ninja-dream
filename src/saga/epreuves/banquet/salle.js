import { near, facing, phase } from '../ruse/scene.js'
import { V, sin, cos, PI, WATER } from '../../../geo.js'
import { reading } from '../ruse/panneau.js'
import { dice, hash } from '../ruse/hasard.js'
import { effects } from './effets.js'
import { bidu as neighbour } from './gens.js'
import { elbow, fit, polar, site } from './lieu.js'
import { gestures } from './gestes.js'
import { law, gusts, rocking, tremor, weather } from './regles.js'
import { voiceOf } from './voix/index.js'
import * as decor from './decor.js'
import * as text from './textes.js'

// The restaurant: six stations round an open floor, tables in front, the cook,
// the neighbour, and a plate on the player's head. Every phase builds it again.
// Angles in degrees round the kitchen: 0 looks at the tables, 90 is on the right.
const ring = { etuve: -80, feu: -122, passe: 180, glace: 151, epices: 122, planche: 80 }
const draw = { etuve: decor.steamer, feu: decor.hearth, passe: decor.pass, glace: decor.ice, epices: decor.spices, planche: decor.board }
const tableSpots = [[-30, 7.2], [10, 7.2], [48, 7.2], [-10, 7.2], [29, 7.2], [-50, 7.2], [-36, 9.8], [36, 9.8], [-18, 9.8], [18, 9.8], [54, 9.8], [-54, 9.8]]
// Half sizes of what stops the player, a little under the model so that nobody is held at arm's length.
const bulk = { etuve: { w: 0.45, d: 0.45, h: 1.1 }, feu: { w: 0.66, d: 0.6, h: 1 }, passe: { w: 1.66, d: 0.36, h: 1.1 }, glace: { w: 0.55, d: 0.55, h: 1.1 }, epices: { w: 1.15, d: 0.3, h: 1.4 }, planche: { w: 0.82, d: 0.36, h: 1 } }
// Top of the hair, where the cloth ring sits.
const headHeight = 1.45
const sleeve = [0x3d5a8c, 0x7a3a4a, 0x3f6e5a, 0x8a6a34]

// What the evening remembers. Plain data: any phase may be the first one.
const blank = () => ({ prep: null, rush: [], hard: [], last: 0, failed: [], caught: null, help: null, slow: 0, spills: 0, fails: 0, said: {} })

// hero: where the player stands when the phase opens, gaze: what they look at.
export function room(s, { tables, twist = null, settled = true, hero = [0, 2.2], gaze = [0, 8] }) {
  s.bin = new Set()
  s.ctx.passers?.(false)
  const { ui, run } = s, memory = (run.banquet = { ...blank(), ...run.banquet }), voice = voiceOf(s.options.cook, s.ctx.save)
  const again = (run.failures ?? 0) > memory.fails
  memory.fails = run.failures ?? 0
  const rules = law(twist), home = site(s, ring, [...tableSpots.slice(0, Math.max(6, tables)), [0, 9.9], [66, 6.1]])
  const forward = V(sin(home.yaw), 0, cos(home.yaw))
  const at = (deg, r, up = 0) => {
    const [f, side] = polar(deg, r), x = home.x + forward.x * f - forward.z * side, z = home.z + forward.z * f + forward.x * side
    return V(x, s.floor(x, z, s.base.y) + up, z)
  }
  const keys = keycaps()
  const C = at(0, 0), fx = effects(s), rock = rocking()
  const flat = (p) => Math.abs(p.y - C.y) < 0.5
  const st = {}, cookId = s.options.cook
  const notices = [], unread = new Set()
  let judged = 0, carried = null, was = null, idle = 0, told = 0, clock = 0, gust = null, shaken = -1, quake = 0

  // -------------------------------------------------------------- the stations
  function settle(o, { deg, far }) {
    const p = at(deg, far)
    Object.assign(o, { deg, far, yaw: Math.atan2(C.x - p.x, C.z - p.z), work: at(deg, far - elbow) })
    o.p.copy(p)
  }
  const local = (o, x, y, z) => V(o.p.x + x * cos(o.yaw) + z * sin(o.yaw), o.p.y + y, o.p.z - x * sin(o.yaw) + z * cos(o.yaw))
  // A post on the way: the station is set up a little closer, or beside.
  const spot = fit(ring, (id) => (id === 'glace' ? 4.9 : 4.4), (deg, r) => flat(at(deg, r)))
  for (const id of Object.keys(ring)) {
    const o = (st[id] = { id, p: V() })
    settle(o, spot[id])
    o.g = s.prop(draw[id], o.p, o.yaw)
    o.sign = modest(s.sign(text.stationName[id], o.p, { up: 2.35, size: 0.34, color: '#ffe2a8' }))
  }
  const fire = { on: true, flare: 0, breath: 1, boil: 0 }
  const flames = s.prop(decor.flames, V(0, 0.16, 0), 0, st.feu.g), embers = s.prop(decor.embers, V(), 0, st.feu.g)
  const lidBase = decor.top.etuve - 0.02
  const lid = { lift: 0, shake: 0, h: 0, g: s.prop(decor.lid, V(0, lidBase, 0), 0, st.etuve.g) }
  s.prop((b) => { for (let i = 0; i < 4; i++) decor.bun(b, 0.17 * sin(i * 1.57 + 0.7), lidBase - 0.13, 0.17 * cos(i * 1.57 + 0.7), 0.1) }, V(), 0, st.etuve.g)
  const steam = { feu: fx.steam(V(), { size: 0.7, width: 0.22 }), etuve: fx.steam(V(), { size: 0.6, width: 0.14 }) }

  // -------------------------------------------------- lamps, banners and crates
  const posts = [[-150, 6.5], [150, 6.8], [103, 6.8], [64, 10.4], [22, 12.2], [-22, 12.2], [-64, 10.4], [-103, 6.8]].map(([d, r]) => at(d, r))
  s.prop((b) => {
    const foot = (p, f) => b.place(p.x - C.x, p.y - C.y, p.z - C.z, 0, f)
    posts.forEach((p, i) => {
      const q = posts[(i + 1) % posts.length]
      if (!flat(p)) return
      foot(p, () => decor.pole(b, V()))
      if (flat(q)) decor.rope(b, p.clone().sub(C), q.clone().sub(C), Math.max(2, Math.round(p.distanceTo(q) / 1.7)))
    })
    for (const [d, r, mark, cloth] of [[-70, 8.4, 'bol', 0x9c2a20], [70, 8.9, 'bouchée', 0x1f4a63]]) {
      const p = at(d, r)
      if (flat(p)) b.place(p.x - C.x, p.y - C.y, p.z - C.z, home.yaw + PI, () => decor.banner(b, mark, cloth))
    }
    for (const [d, r, y] of [[-152, 5.7, 0.3], [-158, 6.5, 0.9], [100, 6.0, 0.5]]) foot(at(d, r), () => b.place(0, 0, 0, y, () => decor.crate(b)))
  }, C)
  if (rules.drift) s.prop((b) => b.lathe(0, 0, 0, [[0, 11], [0.01, 10.4], [0.012, 0.1]], 0x3d7f96, WATER, 40), V(home.x, s.base.y + 0.13, home.z))

  // -------------------------------------------------------------- the tables
  // The tables with the most room round them first: nobody eats inside a wall.
  const room = ([deg, r]) => [[0, 0], [0, 1], [0, 1.5], [-5, 1], [5, 1], [0, -1]].filter(([d, out]) => flat(at(deg + d, r + out))).length
  const spots = tableSpots.map((q) => ({ deg: q[0], r: q[1], room: room(q) })).sort((a, b) => b.room - a.room).slice(0, tables)
  const seats = spots.map((q, i) => ({ ...q, i, home: q.deg, free: true }))
  seats.push({ i: tables, deg: 0, home: 0, r: 9.9, p: at(0, 9.9), free: false, reserved: true })
  const corner = { deg: 66, r: 6.1, p: at(66, 6.1) }
  function place(q) {
    q.p = at(q.deg, q.r)
    q.stand = at(q.deg, q.r + 0.98)
    q.serve = at(q.deg, q.r - 1)
    q.yaw = Math.atan2(C.x - q.p.x, C.z - q.p.z)
    q.g?.position.copy(q.p)
    if (q.g) q.g.rotation.y = q.yaw
  }
  for (const q of [...seats, corner]) {
    place(q)
    q.g = s.prop((b) => decor.cask(b, { sign: q === corner ? 'bouchée' : 'fut', lamp: !q.reserved }), q.p, q.yaw)
  }
  const reserved = seats.find((q) => q.reserved)
  // Stations and tables stop the player. Again each time one of them moves.
  let unwall = null
  function wall() {
    unwall?.()
    unwall = s.walls([
      ...Object.values(st).map((o) => ({ x: o.p.x, z: o.p.z, ...bulk[o.id], a: o.yaw })),
      // Tables that float give way: they never keep still.
      ...(rules.drift ? [] : [...seats, corner]).map((q) => ({ x: q.p.x, z: q.p.z, w: 0.42, d: 0.42, h: decor.casktop, a: q.yaw })),
    ])
  }
  wall()
  s.prop(decor.reserved, V(0, decor.casktop, 0.2), 0, reserved.g)

  // --------------------------------------------------------------- the people
  const cook = s.actor(cookId, { ...pos(at(-151, 3.7)), yaw: facing(at(-151, 3.7), C) })
  // The neighbour hides behind the crates, until somebody shows him his table.
  const den = settled ? corner.stand : at(-162, 6.2)
  const bidu = s.actor(neighbour, { ...pos(den), yaw: facing(den, C) })
  // Everybody speaks through the panel of the trial: one voice at a time on the
  // screen, never two lines one over the other. The face still follows the words.
  cook.who = { name: cook.name }
  const parts = { cook, bidu }
  const words = (more) => ({ cook: cook.name, voisin: text.voisin, ...more })
  const fill = (line, more) => text.fill(line, words(more))
  // The same people come back in other kitchens: some lines have several forms, one an
  // evening. { any: [line, line], young: what a child says instead }.
  const met = Object.entries(s.ctx.book?.quests ?? {}).filter(([id, q]) => s.ctx.save?.quests?.[id]?.done && q.steps?.some((o) => o.game === 'banquet')).length
  const one = (line, young) => (line?.any ? (young && line.young) || line.any[(hash(cookId) + met) % line.any.length] : line)
  // What somebody says who has already met the player over a stove.
  const since = (from, key) => (met && from.revu[key]) || from[key]
  // line: a text, or [text, mood, gesture].
  function say(who, line, more, extra) {
    const [said, mood, move] = [].concat(one(line)), part = parts[who]
    if (move) part?.gesture(move)
    s.say(part?.who ?? who, fill(said, more), { mood, ...extra })
  }
  // One line of a list, never the same twice before the whole list has been heard,
  // even after a restart. Small talk gives way to what is already being said.
  // once: silence, sooner than the same thing again.
  // wait: worth hearing after whoever is speaking.
  function quip(who, key, more, { once, wait, ...extra } = {}) {
    if (s.speaking && !extra.now && !wait) return
    if (once && (memory.said[who + ' ' + key] ?? 0) >= voice[key].length) return
    say(who, pickLine(who === 'cook' ? voice : who === 'bidu' ? text.bidu : text, key, who), more, extra)
  }
  function pickLine(from, key, who) {
    // Nobody names the neighbour before he has been introduced.
    const all = key.split('.').reduce((o, k) => o[k], from), list = who === 'cook' && !memory.caught ? all.filter((line) => !/\{voisin\}/.test(line)) : all, name = (typeof who === 'string' ? who + ' ' : '') + key, n = memory.said[name] ?? 0
    memory.said[name] = n + 1
    return dice(hash(name + Math.floor(n / list.length))).shuffle(list)[n % list.length]
  }
  // Walks, then looks round. blocked: nobody waits for ever for somebody behind a post.
  function send(a, to, pace = 2.4) {
    a.goal = to
    a.walk(to, pace)
    return comes(a, to)
  }
  function comes(a, to, most = 8, gap = 0.45) {
    const end = s.time + most
    return () => {
      if (near(a.p, to) < gap) return true
      if (s.time < end) return false
      a.drive({ ...pos(to), yaw: facing(to, C), speed: 0 })
      return true
    }
  }
  // Where to film from: the first of these places where nobody stands, nor walks by on
  // the way to a goal, else the freest.
  const steps = (a) => {
    if (!a.goal) return [a.p]
    const way = [a.p, ...s.way(a.p, a.goal)]
    return way.slice(1).flatMap((q, i) => [0, 0.25, 0.5, 0.75, 1].map((k) => ({ x: way[i].x + (q.x - way[i].x) * k, z: way[i].z + (q.z - way[i].z) * k })))
  }
  function lens(places, room = 0.9) {
    const free = places.map((p) => Math.min(9, ...[...s.crowd].filter((a) => a.root?.visible !== false).flatMap(steps).map((q) => near(q, p))))
    const i = free.findIndex((d) => d > room)
    return places[i < 0 ? free.indexOf(Math.max(...free)) : i]
  }
  // Cook and neighbour follow with their eyes whoever carries something to eat.
  function eyes() {
    for (const a of [cook, bidu]) {
      if (a.goal && near(a.p, a.goal) < 0.5) a.goal = null
      if (a.goal || a.away || s.time < (a.next ?? 0)) continue
      a.next = s.time + 1.4 + (a === bidu ? 0.7 : 0)
      a.look(near(a.p, s.hero) < 8 ? s.hero : C)
    }
  }

  // ---------------------------------------------------------- plates and dishes
  function plate(dish, parent, p, tray = false) {
    let g = null, last = ''
    const self = {
      get g() { return g },
      redraw() {
        const now = [dish.base, dish.touch, dish.level, dish.pair, dish.marks?.length].join()
        if (now === last) return
        last = now
        const old = g
        g = s.prop((b) => {
          if (tray) decor.tray(b)
          b.place(0, tray ? 0.075 : 0, 0, 0, () => {
            decor.meal(b, dish, dish.level)
            for (const m of dish.marks ?? []) b.place(-m.x * 0.17, decor.dishHeight[dish.base] + 0.004, m.y * 0.17, 0, () => decor.garnish(b, m.i, dish.shape))
          })
          // Two plates for two guests: the second one rides on top.
          if (tray && dish.pair) b.place(0, 0.29, 0, 0, () => {
            decor.tray(b)
            b.place(0, 0.075, 0, 0, () => decor.meal(b, dish, dish.level))
          }, 0.86)
        }, p, 0, parent)
        if (old) {
          g.position.copy(old.position)
          g.rotation.copy(old.rotation)
          drop(old)
        }
      },
      clear() { if (g) drop(g); g = null },
    }
    self.redraw()
    return self
  }
  const drop = (g) => {
    g.traverse((o) => o.geometry?.dispose())
    g.removeFromParent()
  }

  const r = {
    s, ui, fx, st, C, at, forward, local, fire, lid, steam, rock, seats, corner, reserved, cook, bidu, rules, memory, voice, again, met, plate, drop, fill, one, since, say, quip, send, comes, lens, bring,
    missed: 0, company: [], shown: {},
    cloth: sleeve[hash(cookId) % sleeve.length],
    // Rules wait for each other, so that each one can be read.
    announce(line, label = text.label.rule, tone = 'rule') { notices.push([fill(line), label, tone]) },
    count: 0, near: (p, d) => near(s.hero, p) < d,
    held: null, main: null, spots: () => [], rows: () => [], gauges: [], title: '', clock: null,
    // Fills one place with the dish being worked on, in front of the camera.
    plateOn(id, p, dish = r.held) { return dish && plate(dish, st[id].g, p) },
    carry(dish) {
      carried?.clear()
      carried = null
      r.held = dish
      if (!dish) return
      dish.level ??= 3
      Object.assign(rock, { x: 0, z: 0, level: dish.level })
      carried = plate(dish, s.root, V(), true)
    },
    // Someone leaves a mark on the evening: resets the cook's impatience.
    felt(g, event) {
      idle = 0
      if (event === 'doigts') quip('cook', 'doigts', null, { now: true })
      if (event === 'siffle') quip('cook', 'mal')
    },
    // With the cook out of the kitchen, the neighbour knows how it is done. In theory.
    lend() {
      r.lent = true
      s.string(392)
      memory.help ? say('bidu', text.bidu.secours, null, { now: true }) : say('cook', voice.secours, null, { now: true })
    },
    // A question with one right answer, and why. `think`: time to look at the clues.
    ask(question, right, reply, think = 3) {
      r.answer = { pick: right, think, key: question.text + r.count++ }
      // A rule nobody had time to read comes back after the question.
      const cut = ui.state.banner
      if (cut && cut.left > 0.5 * reading(cut.text) && !unread.has(cut.text)) {
        unread.add(cut.text)
        notices.unshift([cut.text, cut.label, cut.tone])
      }
      ui.show({ banner: null })
      ui.ask(question, (i) => {
        r.answer = null
        idle = 0
        reply(i, i === right)
      })
    },
    gesture(kind, o, done) {
      r.count++
      hands.play(kind, { seed: hash(kind + r.count + s.options.guests?.length), ...o }, (quality, model) => {
        idle = 0
        quality >= 0.8 ? s.good() : quality < 0.5 && s.bad()
        done(quality, model)
      })
    },
    get busy() { return !!hands.on },
    // The cook has something to say about it, now and then.
    judge(quality) { if (quality < 0.5 || (quality > 0.85 && (judged += 1) % 2)) quip('cook', quality < 0.5 ? 'mal' : 'bien', null, { once: true }) },
    // Two stations trade places: whoever learned the way must look up again.
    swap(a, b) {
      const from = [a, b].map((o) => ({ deg: o.deg, far: o.far })), old = [a, b].map(where)
      settle(a, from[1])
      settle(b, from[0])
      // They pass each other on the inside and on the outside of the ring.
      slide(a, old[0], -0.9)
      slide(b, old[1], 1.5)
      wall()
    },
    // Open ground, neither a wall nor a roof.
    bare: (p) => flat({ y: s.floor(p.x, p.z, C.y) }),
  }
  const where = (o) => ({ p: o.p.clone(), yaw: o.yaw })
  function slide(o, { p, yaw }, bow) {
    const turn = Math.atan2(sin(o.yaw - yaw), cos(o.yaw - yaw))
    s.tween(1.1, (k) => {
      const e = k * k * (3 - 2 * k), bend = bow * sin(PI * e), mid = V().lerpVectors(p, o.p, e), out = V(mid.x - C.x, 0, mid.z - C.z).normalize()
      o.g.position.set(mid.x + out.x * bend, mid.y + 0.12 * Math.abs(sin(e * 22)), mid.z + out.z * bend)
      o.g.rotation.y = yaw + turn * e
      o.sign.g.position.set(o.g.position.x, mid.y + 2.35, o.g.position.z)
    })
  }
  // A station nobody can reach walks up to whoever needs it.
  function bring(o) {
    const h = V(s.hero.x, C.y, s.hero.z), old = where(o), first = Math.atan2(o.p.x - h.x, o.p.z - h.z)
    const side = [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, PI].map((a) => V(h.x + elbow * sin(first + a), h.y, h.z + elbow * cos(first + a)))
    o.p.copy(side.find((p) => r.bare(p)) ?? side[0])
    Object.assign(o, { yaw: Math.atan2(h.x - o.p.x, h.z - o.p.z), work: h })
    slide(o, old, 0)
    wall()
    s.string(147)
    say('cook', voice.approche, null, { now: true })
  }
  const hands = gestures(r)
  const arrow = s.prop(decor.arrow, V(), 0)

  // --------------------------------------------------------------- every frame
  function burn(dt, time) {
    fire.flare = Math.max(0, fire.flare - dt * 1.4)
    fire.breath += ((fire.on ? 1 : 0.06) - fire.breath) * (1 - Math.exp(-dt * (fire.on ? 2 : 1.2)))
    const k = fire.breath * (1 + 0.1 * sin(time * 11) + 0.06 * sin(time * 17.3)) + 0.7 * fire.flare
    flames.scale.set(0.75 + 0.4 * k, Math.max(0.01, 1.15 * k), 0.75 + 0.4 * k)
    flames.rotation.y = time * 0.7
    flames.visible = k > 0.12
    embers.scale.y = 0.6 + 0.5 * fire.breath
    steam.feu.p = local(st.feu, 0, 1.08, 0)
    steam.feu.power = 0.15 + 0.6 * fire.breath
    steam.etuve.p = local(st.etuve, 0, 1.3, 0)
    lid.h += (lid.lift * 0.13 - lid.h) * (1 - Math.exp(-dt * 12))
    lid.g.position.set(0.012 * lid.shake, lidBase + lid.h + 0.02 * Math.abs(lid.shake), -0.6 * lid.h)
    lid.g.rotation.x = 2.2 * lid.h
  }
  function skies(dt, time) {
    if (rules.gust && r.open) {
      gust = weather(r.open, gusts)
      fx.sky.gust = gust.on ? 1 : gust.warn * 0.4
      // The lamps lean before the gust comes: time to stop.
      r.windy = gust.on || gust.warn > 0.75
    }
    if (rules.swap && r.open && !hands.on && !ui.asking) {
      const q = weather(r.open, tremor, 14)
      if (q.warn && q.turn !== quake) {
        quake = q.turn
        ui.banner(text.label.secousse, text.label.tremble, 'bad', 1.8)
        s.string(98)
      }
      if (q.on && q.turn !== shaken) {
        shaken = q.turn
        const pairs = [['planche', 'epices'], ['feu', 'etuve'], ['epices', 'glace'], ['planche', 'feu'], ['etuve', 'epices']]
        const [a, b] = pairs[q.turn % pairs.length]
        r.swap(st[a], st[b])
        rock.push(2.4, 1.6)
        r.moved?.(a, b)
        memory.swaps = (memory.swaps ?? 0) + 1
      }
    }
    if (rules.drift && r.open) for (const q of seats) if (!q.reserved) {
      q.deg = q.home + (q.r > 8 ? 8 : -10) * sin(r.open * 0.42)
      place(q)
    }
  }
  function carry(dt, time) {
    const h = s.hero
    was ??= { x: h.x, z: h.z }
    let vx = (h.x - was.x) / dt, vz = (h.z - was.z) / dt
    if (Math.hypot(vx, vz) > 30) vx = vz = 0
    was = { x: h.x, z: h.z }
    if (!r.held) return
    const speed = Math.hypot(vx, vz), wet = r.held.base !== 'rien'
    if (gust?.on && speed > 0.6) rock.push(7 * dt * 9, 5 * dt * 9)
    rock.step(dt, vx * (rules.drift ? 1.18 : 1), vz * (rules.drift ? 1.18 : 1))
    if (rock.event && wet) {
      r.held.level = rock.level
      fx.spray(V(h.x + vx * 0.03, h.y + headHeight + 0.1, h.z + vz * 0.03), r.held.base === 'bouillon' ? 0xe8a444 : 0xfbf6ea, 22, { up: 2, speed: 2.2 })
      s.bad()
      memory.spills++
      if (rock.event === 'perdu') r.spilled?.()
      else {
        carried.redraw()
        quip('cook', 'verse', null, { now: true })
      }
    } else if (rock.event) rock.level = 3
    if (!carried?.g) return
    const lift = r.held.lift ?? 0
    carried.g.position.set(h.x + 0.02 * vx * 0.5, h.y + headHeight + 0.02 * sin(time * 9) * Math.min(1, speed / 3) + lift, h.z + 0.02 * vz * 0.5)
    carried.g.rotation.set(-0.3 * rock.z, h.yaw + PI, 0.3 * rock.x)
    carried.g.visible = !hands.on || hands.on.k.st === 'feu'
  }
  const reach = 1.35, reachOf = (q) => (q.r ?? reach) + (loose?.name === q.name ? loose.more : 0)
  // Pushing against something for a while, close to the goal: the goal gives way.
  let loose = null, anchor = null, way = {}
  function rescue(dt, c, goal) {
    const h = s.hero, pushing = Math.hypot(c.x, c.y) > 0.3 || h.speed > 0.6
    if (!anchor || anchor.name !== goal.name || near(h, anchor) > 1.4) anchor = { x: h.x, z: h.z, name: goal.name, left: 3.5 }
    const gap = near(h, goal.p)
    if (!pushing || gap > 6 || gap < reachOf(goal) || r.pause?.(goal)) return
    if ((anchor.left -= dt) > 0) return
    anchor = null
    if (st[goal.id]) return bring(st[goal.id])
    loose = { name: goal.name, more: gap }
    s.string(330)
    if (goal.g) quip(goal.g.who, 'salle.tendu', null, { now: true })
  }
  function tick(dt, time, c) {
    r.pressed = c.pressed
    if (notices.length && !ui.state.banner && !ui.asking && !hands.on) ui.banner(...notices.shift())
    r.open = (r.open ?? 0) + (r.live ? dt : 0)
    burn(dt, time)
    skies(dt, time)
    fx.update(dt, time)
    carry(dt, time)
    if (!s.view) eyes()
    let prompt = null, spot = null
    if (hands.on) {
      hands.tick(dt, time, c)
      prompt = hands.prompt ?? null
    } else if (!ui.asking && !s.view) {
      const list = r.spots(), main = list.find((q) => q.main) ?? null
      r.main = main
      const close = list.filter((q) => near(s.hero, q.p) < reachOf(q)).sort((a, b) => !!b.main - !!a.main || near(s.hero, a.p) - near(s.hero, b.p))
      spot = close[0] ?? null
      if (!spot) for (const o of Object.values(st)) if (near(s.hero, o.work) < reach - 0.2) spot = { p: o.work, dull: true }
      if (spot && !spot.dull) prompt = { act: spot.act }
      if (c.pressed && spot) {
        if (spot.dull) {
          quip('cook', 'inutile')
          s.string(131)
        }
        else {
          idle = 0
          spot.run()
        }
      }
      // Getting closer to the goal is an answer too.
      const gap = r.main ? near(s.hero, r.main.p) : 0
      if (way.name !== r.main?.name || gap < way.gap - 0.5) {
        if (way.name === r.main?.name) idle = 0
        way = { name: r.main?.name, gap }
      }
      if (r.live !== false && (idle += dt) > 13 && r.nag !== false) {
        idle = 1
        memory.slow++
        r.nag ? r.nag() : quip('cook', 'traine')
      }
    }
    const free = !hands.on && !ui.asking && !s.view, goal = !free || r.main?.secret ? null : r.main, blind = rules.fog && r.live
    if (free && r.main) rescue(dt, c, r.main)
    arrow.visible = !!goal && !blind
    if (goal) {
      const y = goal.high ?? 1.75
      arrow.position.set(goal.p.x, (goal.p.y || C.y) + y + 0.1 * sin(time * 4), goal.p.z)
      if (goal.over) arrow.position.set(goal.over.x, goal.over.y + (goal.high ?? 2.55) + 0.1 * sin(time * 4), goal.over.z)
      arrow.rotation.y = time * 1.6
    }
    // Only the name that serves now, and those within reach of the hand.
    for (const o of Object.values(st)) o.sign.show(free && ((goal?.id === o.id && !blind) || near(s.hero, o.work) < (blind ? 2.4 : 1.5)))
    if ((clock -= dt) <= 0 || hands.on || told !== r.count) {
      clock = 0.1
      told = r.count
      const bars = hands.on ? [hands.bar] : [...r.gauges]
      if (r.held && !hands.on && r.held.base !== 'rien') bars.push({ name: text.panel.assiette + ' ' + '●'.repeat(rock.level) + '○'.repeat(3 - rock.level), value: rock.tilt, from: 0, to: 0.72, tone: rock.tilt > 0.72 ? 'bad' : 'ok' })
      ui.show({ title: r.title, rows: r.rows(), gauges: bars, prompt: prompt ?? r.idlePrompt ?? null, clock: r.clock })
    }
    keys?.classList.toggle('libre', !s.view && !ui.asking && !hands.on)
    return { target: goal && !blind ? { name: goal.name ?? goal.act, x: goal.p.x, z: goal.p.z } : undefined, hold: !!hands.on }
  }
  r.tick = tick
  // The phase opens with the player on open ground, in front of what matters.
  const start = at(...hero)
  s.ctx.place?.(start.x, start.z, facing(start, at(...gaze)))
  // What the simulated player may use: what the panel, the arrow and the questions show.
  s.hint = () => {
    if (ui.asking) return r.answer ?? { pick: 0 }
    if (hands.on) return hands.hint()
    if (s.view || !r.main) return {}
    const m = r.main
    if (near(s.hero, m.p) > Math.max(m.close ?? 0.7, loose?.name === m.name ? loose.more : 0)) return r.pause?.(m) ?? { go: m.p, r: 0.35, pace: m.pace, key: 'go' + r.count, think: 0.2 }
    return { press: true, key: 'act' + r.count, think: 0.15 }
  }
  return r
}
const pos = ({ x, y, z }) => ({ x, y, z })
// While the hero runs, the space bar jumps: the panel must name the other key.
function keycaps() {
  if (typeof document === 'undefined') return null
  if (!document.getElementById('banquetTouches')) {
    const sheet = document.createElement('style')
    sheet.id = 'banquetTouches'
    sheet.textContent = `body:not(.usingPad) .ruse.libre .ruKeys .ac::before{content:'C'}body.usingPad .ruse.libre .ruKeys .ac::before{content:'Y'}.ruse.banquet .ruAsk small{text-transform:none;letter-spacing:0;font-size:14px}`
    document.head.append(sheet)
  }
  const root = [...document.querySelectorAll('.ruse')].at(-1)
  root?.classList.add('banquet')
  return root
}
// A sign seen from close by stays the size it had from afar, then fades out of the way.
export function modest(sign) {
  const o = sign.g.children[0]
  if (o) o.onBeforeRender = (renderer, scene, camera) => {
    const e = o.matrixWorld.elements, d = Math.hypot(e[12] - camera.matrixWorld.elements[12], e[14] - camera.matrixWorld.elements[14]), k = d < 2.6 ? 0 : Math.min(1, d / 8.5)
    e[0] = o.scale.x * k
    e[5] = o.scale.y * k
  }
  return sign
}

// A phase whose own textures and materials go away with it.
export function act(id, name, goal, build) {
  const p = phase(id, name, goal, build)
  return {
    ...p,
    start(ctx) {
      const t = p.start(ctx), { clear } = t
      return { ...t, clear() { clear(); for (const thing of t.stage.bin ?? []) thing.dispose() } }
    },
  }
}

// A story told as a generator: each yield waits for a condition, looked at every frame.
export function script(gen) {
  let ready = null
  return () => {
    while (!ready || ready()) {
      const { done, value } = gen.next()
      if (done) return true
      ready = value
    }
    return false
  }
}
export const waits = (s) => ({
  after(seconds) {
    const end = s.time + seconds
    return () => s.time >= end
  },
  said: () => () => !s.speaking,
  // The same, with a limit: nobody waits for a chatterbox.
  heard(most = 9) {
    const end = s.time + most
    return () => !s.speaking || s.time >= end
  },
})
// One line of a scene. Whoever has read faster than it is said goes on.
export function* tell(r, who, line, more) {
  const { s } = r, from = s.time
  r.say(who, line, more, { now: true })
  r.idlePrompt = { act: text.panel.suite }
  yield () => (s.time > from && !s.speaking) || (r.pressed && s.time > from + 0.6)
  r.idlePrompt = null
}
// One thing to do, one place to do it. work: a station, table: a serving spot.
export const atStation = (r, id, name, more) => ({ id, get p() { return r.st[id].work }, get over() { return r.st[id].p }, high: 2.62, act: name, name: name + ' · ' + text.stationName[id], main: true, ...more })
export const atTable = (q, name, more) => ({ get p() { return q.serve }, get over() { return q.stand }, high: 2.4, act: name, main: true, ...more })
// The spot keeps its getters: stations and tables may move while the player runs.
// `stop` calls it off, when the plate is on the floor for instance.
export function* go(r, spot, stop) {
  let done = false
  r.spots = () => [Object.assign(Object.create(spot), { run: () => (done = true) })]
  yield () => done || stop?.()
  r.spots = () => []
  return done
}
export function* hands(r, kind, options) {
  let out = null
  r.gesture(kind, options ?? {}, (quality) => (out = { quality }))
  yield () => out
  return out.quality
}
