import { T, near, facing } from '../ruse/scene.js'
import { V, clamp } from '../../../geo.js'
import { act, atStation, atTable, go, room, script, tell, waits } from './salle.js'
import { choices, ladles, tricks } from './regles.js'
import { arrivals } from './phase2.js'
import { cookStep, guest, hot, job, toNeighbour } from './service.js'
import { evening as deal } from './gens.js'
import * as text from './textes.js'

// Third phase. Four guests nobody can serve: each one breaks a habit of the rush.
// From a crate, the cook does not watch, and tells the truth in three times.
const calm = 1 / 100, warm = 15, cool = 8.5, ray = new T.SphereGeometry(0.045, 8, 6)

export const impossible = act('impossible', 'La table impossible', 'Sers ceux que personne n’a jamais réussi à servir.', (s) => {
  const texts = s.options.guests, evening = deal(s.options), r = room(s, { tables: texts.length + 1, twist: s.twist, hero: [2, 2.6], gaze: [6, 7.2] }), { ui } = s
  const { after, heard } = waits(s), { memory, rules, voice, cook } = r, words = text.impossible, P = text.panel
  memory.hard = []
  const people = new Map(), left = [], state = { rows: [] }
  let now = null, other = null, dish = null, lost = false, heat = 0, cold = 0, late = null, over = null, play = null, paused = true, asked = 0, confided = 0, silent = true

  // The room as the rush left it: the happy ones are still chewing. Whoever went home
  // hungry comes back when too few remain, since it smells good as far as the bridge.
  const starsOf = (i) => memory.rush.find((o) => o.i === i)?.stars ?? 2, order = arrivals(evening.rush), happy = order.filter((o) => starsOf(o.i))
  for (const o of happy.length < 3 ? order : happy) {
    const g = guest(r, evening.people[o.i], o, r.seats.find((q) => q.free), { seated: true })
    g.eat({ ...o, level: 2, marks: [] })
    people.set(o.i, g)
  }
  // The others are dressed too, and wait out of sight.
  const troop = new Map(), take = (q) => ((q.free = false), q)
  for (const h of Object.values(evening.hard)) if (!people.has(h.i) && !troop.has(h.i)) troop.set(h.i, guest(r, evening.people[h.i], h, take(r.seats.find((q) => q.free))))
  const pair = evening.hard.jumeaux, pairSeat = (people.get(pair.i) ?? troop.get(pair.i)).q
  const second = guest(r, evening.people[pair.i], pair, take(r.seats.filter((q) => q.free).sort((a, b) => near(b.p, pairSeat.p) - near(a.p, pairSeat.p))[0]), { twin: true })

  const crate = r.at(-153, 5.0)
  cook.away = true
  cook.drive({ ...plain(crate), yaw: facing(crate, r.C) + Math.PI, speed: 0 })
  r.title = P.hard
  r.live = true
  r.rows = () => state.rows
  r.pause = () => (r.held && r.windy ? {} : null)
  r.spilled = () => {
    lost = true
    r.say('bidu', text.bidu.perdu, null, { now: true })
    toNeighbour(r, dish, 'renversé', now?.name ?? text.voisin)
  }
  // Someone hungry and somebody on a crate take turns.
  r.nag = () => (now && asked++ % 2 === 0 ? now.own('attend') : r.quip('cook', 'traine'))
  const seated = () => [...people.values()].filter((g) => g !== now && g.state === 'served')
  const rows = (...list) => (state.rows = list.map((t, i) => ({ text: t, tone: i === list.length - 1 ? 'now' : 'dim' })))

  // ------------------------------------------------------------- shared moves
  function* welcome(h) {
    const known = people.get(h.i), g = known ?? troop.get(h.i)
    people.set(h.i, g)
    now = g
    Object.assign(g, { order: h, patience: 1, wrong: 0 })
    if (known) {
      g.plate?.clear()
      g.plate = null
      const stars = starsOf(h.i)
      if (stars < 2) g.patience = 0.85
      if (h.text === null && !s.speaking) r.say('bidu', s.dice.pick(words.revient[stars < 2 ? 'peu' : 'bien']), { a: g.name })
    } else {
      g.enter()
      g.own('arrive')
    }
    yield r.comes(g.actor, g.q.stand, 7, 0.6)
    g.state = 'asked'
    paused = false
    rows(text.fill(P.ecoute, { nom: g.name }))
    yield* go(r, atTable(g.q, text.act.ecoute, { g, name: g.name }))
    g.shot(false)
    return g
  }
  function* settle(g, stars, line, { more, pause = 1.6, now: cut = true } = {}) {
    memory.hard.push({ i: g.order.i, stars })
    stars > 1 ? s.good() : s.bad()
    s.burst(g.q.p)
    g.actor.gesture(stars > 2 ? 'rire' : 'salut')
    g.say(line, more, { now: cut })
    now = other = null
    paused = true
    state.rows = [{ text: text.fill(P.servi, { nom: g.name }), tone: 'ok' }]
    yield after(pause)
  }
  // One dish, from the first station to the player's head, again if it falls.
  function* make(want, { plan, dress = true } = {}) {
    for (;;) {
      const j = job(want, { dress })
      if (plan) j.plan = [...plan]
      lost = false
      if (memory.help === 'voisin' && hot(want) && !plan) yield* borrowed(j)
      while (j.next && !lost) {
        const id = j.next
        if (!(yield* go(r, atStation(r, id, text.act[id]), () => lost))) break
        let done = false
        cookStep(r, j, () => (done = true))
        dish = j.dish
        yield () => done
        // From the crate, and only while nobody can answer.
        if (!silent && confided < voice.caisse.length) r.say('cook', voice.caisse[confided++], null, { now: true })
        silent = true
      }
      if (!lost) return j
    }
  }
  function* borrowed(j) {
    const { base, shape, food } = j.want
    r.send(r.bidu, r.at(r.st.feu.deg + 21, 4.9), 2.8)
    r.quip('bidu', 'crie', text.dishWords(j.want), { now: true })
    yield after(5.5)
    dish = j.dish = { base, touch: 'nature', shape, food, level: 2 }
    j.at = 1
    j.marks.push(0.9)
    const p = r.plate(dish, r.st.passe.g, V(-0.47, 0.94, 0))
    s.bell(660)
    r.quip('bidu', 'pret', text.dishWords(j.want))
    yield* go(r, atStation(r, 'passe', text.act.prendre))
    p.clear()
    r.carry(dish)
  }
  const deliver = (g, name = text.act.servir) => go(r, atTable(g.q, name, { g, name: g.name }), () => lost)
  function hand(g) {
    r.carry(null)
    g.eat(dish)
  }

  // --------------------------------------------------------- the same as him
  function* lui(h) {
    const g = yield* welcome(h), she = /\belle\b|voisine/i.test(h.text ?? ''), others = seated().filter((m) => m.order.base !== 'rien')
    // « lui » must look like one.
    const model = others.find((m) => m.person.f === she) ?? people.get(h.like) ?? seated()[0]
    Object.assign(h, model.order.base === 'rien' ? {} : { base: model.order.base, touch: model.order.touch })
    g.actor.look(model.q.stand)
    g.actor.gesture('montre')
    g.say(text.quote(h.text ?? words.lui.text, 110), null, { now: true })
    yield heard(6)
    s.free()
    r.announce(text.fill(h.text && !/\blui\b/i.test(h.text) ? text.rule.autre : text.rule.lui, text.words(g.person)))
    rows(P.suivre)
    // Small lights leave from his nose and die half way: the direction, not the answer.
    let found = false, wink = 0
    const dot = s.glow(ray.clone(), 0xffe9a8, 0.9), hint = () => {
      if (s.time < wink) return found
      wink = s.time + 1.2
      g.actor.look(model.q.stand)
      const a = g.actor.p, b = model.q.stand, d = near(a, b), far = Math.min(4, d * 0.6) / d
      s.tween(1.1, (k) => dot.position.set(a.x + (b.x - a.x) * far * k, a.y + 1.5, a.z + (b.z - a.z) * far * k))
      return found
    }
    r.spots = () => seated().map((m) => atTable(m.q, text.act.designe, {
      name: m.name, main: m === model, secret: true,
      run() {
        if (m === model) return (found = true)
        g.wrong++
        g.patience -= 0.12
        s.bad()
        g.actor.gesture('non')
        g.quip(g.person.young ? 'impossible.lui.jeune' : 'impossible.lui.faux', null, { now: true })
      },
    }))
    yield hint
    dot.visible = false
    model.shot(false)
    g.say(words.lui.vrai, null, { now: true })
    s.good()
    yield heard(4)
    s.free()
    const want = { base: h.base, touch: h.touch, food: h.food, shape: 'double' }
    rows(text.fill(P.copie, { nom: model.name }), text.dish(want))
    let j
    do j = yield* make(want)
    while (!(yield* deliver(g)))
    hand(g)
    yield* settle(g, ladles({ wrong: g.wrong > 1 ? 1 : 0, quality: j.quality, patience: g.patience, level: dish.level }), words.lui.bien, { pause: 4 })
    model.actor.gesture('non')
    model.say(words.lui.jaloux, null, { now: true })
  }

  // --------------------------------------------------------- hot and cold at once
  function* deux(h) {
    const g = yield* welcome(h)
    yield* solve(g, { text: text.quote(h.text ?? words.deux.text, 110) + ' ' + words.deux.question, options: words.deux.options })
    r.announce(text.rule.deux)
    rows(P.deux)
    let j, tries = 0
    for (;;) {
      j = yield* make({ base: 'bouillon', touch: 'nature', food: h.food, shape: h.shape }, { plan: ['feu'] })
      heat = 1
      cold = 0
      const spoiled = () => lost || heat <= 0 || (j.at > 1 && cold <= 0)
      if (yield* go(r, atStation(r, 'glace', text.act.glace), spoiled)) {
        let done = false
        j.plan = ['feu', 'glace']
        j.want = { ...j.want, touch: 'glace' }
        cookStep(r, j, () => {
          done = true
          cold = 1
        })
        yield () => done
        if (yield* go(r, atTable(g.q, text.act.servir, { g, name: g.name }), spoiled)) break
      }
      heat = cold = 0
      tries++
      if (lost) continue
      g.say(words.deux.rate, null, { now: true })
      toNeighbour(r, dish, 'tiède', g.name)
    }
    const both = Math.min(heat, cold)
    heat = cold = 0
    dish.marks = []
    hand(g)
    r.fx.spray(V(g.q.p.x, g.q.p.y + 1.3, g.q.p.z), 0xdff4fb, 24, { up: 2.6 })
    yield* settle(g, ladles({ wrong: g.wrong > 0 || tries > 0 ? 1 : 0, quality: both > 0.12 ? 1 : 0.5, patience: g.patience, level: dish.level }), words.deux.bien)
  }
  // Asks until the right idea comes. A wrong one costs patience, and is never asked again.
  function* solve(g, question) {
    g.shot()
    const list = s.dice.shuffle(question.options), tried = new Set()
    for (let done = false; !done;) {
      let picked = null
      r.ask({ who: g.name, text: r.fill(question.text, question.words), options: list.map((o) => ({ text: r.fill(o.text, question.words), note: r.fill(o.note, question.words), off: tried.has(o) })) }, list.findIndex((o) => o.right), (i) => (picked = list[i]), 3)
      yield () => picked
      if (picked.right) done = true
      else {
        tried.add(picked)
        g.wrong++
        g.patience -= 0.12
        s.bad()
        if (picked.faux) g.say(picked.faux, question.words, { now: true })
        else g.quip(question.jeers, question.words, { now: true })
        yield heard(5)
      }
    }
    s.good()
    s.free()
  }

  // --------------------------------------------------- whoever changes their mind
  function* girouette(h) {
    const g = yield* welcome(h), options = choices({ ...h, text: h.text ?? '' })
    let pick = null
    g.shot()
    r.ask({ who: g.name, text: text.quote(h.text ?? words.girouette.text, 110) + ' ' + words.girouette.question, options: options.map((o) => ({ text: text.dish(o), note: text.note(o) })) }, options.findIndex((o) => o.right), (i) => (pick = options[i]), 1)
    yield () => pick
    s.free()
    r.announce(text.rule.girouette)
    const want = { base: pick.base, touch: 'nature', food: h.food, shape: h.shape }, b = seated().sort((x, y) => near(x.q.p, g.q.p) - near(y.q.p, g.q.p))[0]
    let j, asked = false
    do {
      rows(text.fill(P.refait, { nom: g.name }), text.dish(want))
      j = yield* make(want)
      if (!asked) {
        if (!(yield* deliver(g))) continue
        asked = true
        g.shot(false)
        g.actor.gesture('non')
        g.actor.look(b.q.stand)
        yield* tell(r, g.who, words.girouette.refus, { b: b.name })
        yield* solve(g, { text: words.girouette.solution, options: words.girouette.options, words: { a: g.name, b: b.name }, jeers: 'impossible.girouette.encore' })
        r.announce(text.rule.autres)
      }
      rows(text.fill(P.chez, { nom: b.name }))
    } while (!(yield* deliver(b)))
    // He is there before the plate has stopped turning.
    b.plate?.clear()
    hand(b)
    g.away = true
    g.actor.walk(r.at(b.q.deg + (g.q.deg > b.q.deg ? 8 : -8), b.q.r + 0.6), 5)
    s.cam(r.at(b.q.deg + 16, b.q.r - 2.6, 1.9), r.at(b.q.deg, b.q.r + 0.4, 1.05), 48, 0)
    yield after(0.9)
    g.say(words.girouette.vole, null, { now: true })
    s.string(740)
    yield heard(4)
    b.plate.clear()
    b.plate = null
    r.fx.spray(V(b.q.p.x, b.q.p.y + 1.1, b.q.p.z), 0xffe08a, 16)
    b.say(words.girouette.volé)
    yield after(1.6)
    s.free()
    g.actor.walk(g.q.stand, 4)
    s.later(3, () => (g.away = false))
    g.eat(dish)
    yield* settle(g, ladles({ wrong: g.wrong > 0 ? 1 : 0, quality: j.quality, patience: g.patience, level: dish.level }), words.girouette.bien, { now: false })
  }

  // ------------------------------------------------------------ the angry twins
  function* jumeaux(h) {
    const own = text.words(evening.people[h.i])
    const twin = (other = second)
    twin.enter()
    const g = yield* welcome(h)
    r.announce(text.rule.jumeaux)
    g.lay([h.base])
    if (h.text) g.say(text.quote(h.text, 110), null, { now: true })
    g.say(words.jumeaux.premier, own, { now: !h.text })
    g.actor.gesture('montre')
    yield heard(h.text ? 12 : 8)
    s.free()
    yield r.comes(twin.actor, twin.q.stand, 5, 0.6)
    twin.state = 'asked'
    twin.lay([h.touch])
    rows(text.fill(P.ecoute, { nom: twin.name }))
    yield* go(r, atTable(twin.q, text.act.ecoute, { g: twin, name: twin.name }))
    twin.shot(false)
    twin.say(words.jumeaux.second, own, { now: true })
    yield heard(6)
    const options = choices(h, h.seed).map((o) => ({ text: text.dish(o), note: text.note(o), right: o.right }))
    yield* solve(twin, { text: words.jumeaux.question, options, words: own, jeers: 'impossible.jumeaux.faux' })
    const want = { base: h.base, touch: h.touch, food: h.food, shape: 'miroir' }, both = [g, twin]
    g.patience = twin.patience = Math.max(g.patience, twin.patience, 0.6)
    let j, first = null
    do {
      rows(P.ensemble, text.dish(want))
      j = yield* make(want)
      dish.pair = true
      r.carry(dish)
      r.announce(text.rule.ensemble, text.label.vite)
      first = null
      r.spots = () => both.map((x) => atTable(x.q, text.act.servir, { g: x, name: x.name, main: x === both.reduce((a, b) => (near(s.hero, a.q.serve) <= near(s.hero, b.q.serve) ? a : b)), run: () => (first = x) }))
      yield () => first || lost
    } while (!first)
    const last = first === g ? twin : g, limit = near(g.q.serve, twin.q.serve) / 4.2 * 1.35 + 2.2
    dish = { ...dish, pair: false }
    r.carry(dish)
    first.eat(dish)
    s.good()
    late = limit
    last.say(words.jumeaux.attente, own, { now: true })
    const end = s.time + limit, tick = () => {
      late = Math.max(0, end - s.time)
      return lost || late <= 0
    }
    const intime = (yield* go(r, atTable(last.q, text.act.servir, { g: last, name: last.name }), tick)) && !lost
    if (!intime && !lost) yield* deliver(last)
    late = null
    r.carry(null)
    last.eat(dish)
    const stars = ladles({ wrong: g.wrong + twin.wrong > 0 ? 1 : 0, quality: j.quality, patience: Math.min(g.patience, twin.patience), level: dish.level, late: !intime })
    yield* settle(last, stars, intime ? words.jumeaux.bien : words.jumeaux.tard, { more: own })
  }

  // --------------------------------------------------------------------- order
  // A long evening keeps three of them: never at the expense of somebody's own words.
  const acts = { lui, deux, girouette, jumeaux }, extra = ['deux', 'girouette'].filter((k) => evening.hard[k].text === null).slice(0, Math.max(0, evening.rush.length - 4)), list = tricks.filter((k) => !extra.includes(k))
  function* opening() {
    s.cam(r.at(172, 2.4, 2.6), r.at(0, 7.4, 0.8), 52, 0)
    s.cam(r.at(-160, 1, 2.1), r.at(8, 8, 0.9), 46, 5)
    if (r.again) yield* tell(r, 'cook', voice.encore[1])
    else yield* tell(r, 'bidu', words.ouvre)
    s.free()
    if (s.twist) ui.banner(text.twistRule[s.twist], text.label.ce)
  }
  const drain = (g, dt) => g && (g.patience = clamp(g.patience - (paused || ui.asking || (s.view && !r.busy) ? 0 : calm * dt)))
  // Whoever is not served in time goes home, plate or no plate.
  function giveUp(g) {
    memory.hard.push({ i: g.order.i, stars: 0 })
    left.push(g.name)
    play = null
    // Too few people left to be jealous of: then they stay, and sulk.
    if (people.size > 3) {
      g.leave()
      people.delete(g.order.i)
    } else g.state = 'served'
    other?.leave()
    now = other = late = null
    heat = cold = 0
    paused = true
    r.spots = () => []
    r.answer = null
    ui.dismiss()
    s.free()
    if (r.held) toNeighbour(r, dish, 'parti', g.name)
    g.say(words.parti, null, { now: true })
    s.bad()
  }
  play = script(opening())

  return (dt, time, c) => {
    const out = r.tick(dt, time, c)
    for (const g of new Set([...people.values(), other].filter(Boolean))) {
      g.update(dt, 0)
      g.show?.(g === now || g === other)
    }
    drain(now, dt)
    if (other) other.patience = Math.min(other.patience, now?.patience ?? 1)
    if (r.held && heat > 0 && !r.busy) {
      heat = Math.max(0, heat - dt / warm)
      cold = Math.max(0, cold - dt / cool)
    }
    r.clock = late === null ? null : late.toFixed(1).replace('.', ',')
    r.gauges = now ? [{ name: now.name, value: now.patience, tone: now.patience < 0.3 ? 'bad' : 'ok' }] : []
    if (heat > 0) r.gauges.push({ name: P.chaud, value: heat, tone: 'bad' })
    if (cold > 0) r.gauges.push({ name: P.froid, value: cold, tone: 'ok' })
    if (now && now.patience <= 0 && !r.busy) giveUp(now)
    if (left.length >= 2) return { failed: r.fill(text.fails.hard, { a: left[0], b: left[1] }) }
    if (!play || play()) {
      play = null
      const kind = list.shift()
      if (kind) {
        silent = list.length === acts.length - 1 - extra.length
        play = script(acts[kind](evening.hard[kind]))
      } else over ??= after(2.5)
    }
    return over?.() ? { done: true } : { ...out, score: memory.hard.length }
  }
})
const plain = ({ x, y, z }) => ({ x, y, z })
