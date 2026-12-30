import { facing } from '../ruse/scene.js'
import { V, PI, sin } from '../../../geo.js'
import { act, atStation, atTable, go, hands, room, script, tell, waits } from './salle.js'
import { clamp, lastChoices, medal, relay } from './regles.js'
import { arrivals } from './phase2.js'
import { guest, kindOf, planOf } from './service.js'
import { dame, evening as deal } from './gens.js'
import { dice } from '../ruse/hasard.js'
import * as decor from './decor.js'
import * as text from './textes.js'

// Last phase. Somebody with a notebook orders against the whole evening, and must
// not be served: the room does it, over its heads. She counts tables. The one who
// writes has been eating everything that failed since the first minute.
const patience = 120, crew = 5

export const last = act('last', 'La table réservée', 'Contente la seule personne qui prend des notes.', (s) => {
  const texts = s.options.guests, evening = deal(s.options), r = room(s, { tables: texts.length + 1, twist: s.twist, hero: [6, 3.6], gaze: [0, 9.9] }), { ui } = s
  const { after, heard } = waits(s), { memory, rules, cook, bidu, st, voice } = r, words = text.fin, P = text.panel, B = text.bidu
  const table = r.reserved, { secret } = evening, help = memory.help ?? 'seul'
  const starsOf = (i) => [...memory.rush, ...memory.hard].reduce((a, o) => (o.i === i ? o.stars : a), 2)
  const marks = []
  let play = null, wait = null, chain = null, plate = null, failed = null, slips = 0

  // Everybody who ate tonight is still here. Nobody would miss this.
  const orders = [...arrivals(evening.rush), ...Object.values(evening.hard)].filter((o, i, all) => all.findIndex((x) => x.i === o.i) === i && starsOf(o.i) > 0)
  const guests = orders.map((order) => {
    const g = guest(r, evening.people[order.i], order, r.seats.find((q) => q.free), { seated: true })
    g.eat({ base: 'bouillon', touch: 'nature', ...order, level: 1, marks: [] })
    return g
  })
  const served = [...evening.rush, evening.hard.lui, evening.hard.jumeaux].filter((o, i, all) => o.base !== 'rien' && all.findIndex((x) => x.base === o.base && x.touch === o.touch) === i)
  r.live = true
  r.title = P.last
  const menu = () => served.map((o) => ({ text: text.dish(o), tone: 'ok' }))
  r.rows = menu
  r.pause = () => (r.held && r.windy ? {} : null)

  const door = s.reach(r.at(3, 9.6), r.at(3, 13.4)), critic = s.actor(dame, { x: door.x, y: door.y, z: door.z, yaw: facing(door, r.C) })
  const says = (line, more, extra) => r.say(dame, line, more, extra), book = (parent) => s.prop(decor.notebook, V(0.16, decor.casktop, -0.12), 0.3, parent)
  const closeUp = (seconds) => s.cam(r.lens([r.at(3, 8.5, 1.62), r.at(-4, 8.5, 1.62), r.at(0, 8.8, 1.62)]), r.at(-0.5, 10.6, 1.28), 38, seconds)

  function* solve(who, question, options, wrong) {
    const list = dice(evening.seats + slips).shuffle(options), tried = new Set()
    for (;;) {
      let picked = null
      r.ask({ who, text: question, options: list.map((o) => ({ text: r.fill(o.text), note: o.note && r.fill(o.note), off: tried.has(o) })) }, list.findIndex((o) => o.right), (i) => (picked = list[i]), who ? 5 : 3)
      yield () => picked
      if (picked.right) return s.good()
      tried.add(picked)
      slips++
      wait &&= Math.max(0.05, wait - 0.15)
      s.bad()
      wrong(picked)
      yield heard(5)
    }
  }

  // ----------------------------------------------------------- what she wants
  function* order() {
    if (r.again) {
      critic.drive({ ...plain(table.stand), yaw: facing(table.stand, r.C), speed: 0 })
      book(table.g)
      r.quip('cook', 'encore')
    } else {
      s.cam(r.at(-16, 6.6, 1.9), r.at(2, 11.5, 1.2), 44, 0)
      const there = r.send(critic, table.stand, 2.3)
      s.bell(220)
      yield* tell(r, 'cook', voice.silence)
      yield there
      critic.look(r.C)
      book(table.g)
      closeUp(3)
      yield* tell(r, dame, r.since(words, 'compte'), counted)
      // The cook comes back, and has not forgotten who kept the kitchen.
      const back = r.at(24, 3.4)
      r.send(cook, back, 4)
      s.cam(r.at(8, 6.2, 1.7), r.at(20, 3.2, 1.25), 44, 0)
      yield* tell(r, 'cook', voice.retour[help])
      s.free()
      r.send(cook, r.at(-168, 2.9), 2.6)
    }
    ui.banner(text.rule.reservee, text.label.rule)
    wait = 1
    yield* go(r, atTable(table, text.act.ecoute, { name: text.critique }))
    closeUp(0)
    yield* tell(r, dame, words.commande)
    yield* solve(text.critique, text.quote(words.commande[0]), lastChoices(evening).map((o) => ({ ...o, text: text.dish(o) })), () => r.quip(dame, 'fin.faux', null, { now: true }))
    yield* tell(r, dame, words.oui)
    s.free()
    r.say('cook', voice.carnet)
  }
  // Cooked, seasoned, set on fire, then on ice: everything the evening has taught.
  // Whoever kept the place warm finds the ice already broken.
  function* prepare() {
    const want = { ...secret, food: 'poisson', shape: 'vague' }, helped = help === 'seul', steps = [...planOf(want, { dress: false }), 'flambe', ...(helped ? [] : ['glace'])]
    const dish = { ...want, touch: 'nature', level: 3, marks: [] }, nameOf = (id) => text.capital(id === 'flambe' ? P.flambe : text.step[id])
    if (helped) {
      r.send(cook, r.local(st.glace, 1.2, 0, 1), 2.8)
      s.later(2.5, () => {
        r.fx.spray(r.local(st.glace, 0, 0.82, 0), 0xdff4fb, 24, { up: 2.4 })
        s.string(1175)
      })
      memory.iced = 1
    }
    r.announce(text.rule[helped ? 'flambeSeul' : 'flambe'])
    r.title = P.fin
    r.rows = () => [{ text: text.dish(secret), tone: 'ok' }, ...(helped ? [{ text: r.fill(P.glacee), tone: 'ok' }] : []), ...steps.map((id) => ({ text: nameOf(id), tone: steps[0] === id ? 'now' : 'dim' }))]
    while (steps.length) {
      const id = steps[0], station = id === 'flambe' ? 'feu' : id
      yield* go(r, atStation(r, station, id === 'flambe' ? nameOf(id) : text.act[id]))
      marks.push(yield* id === 'flambe' ? hands(r, 'soufflet', { puffs: 2 }) : hands(r, kindOf[id], { bubbles: 3, cuts: rules.cuts, touch: want.touch, dish }))
      if (id === 'epices') dish.touch = want.touch
      if (id === 'flambe') dish.lit = true
      steps.shift()
      r.carry(dish)
      r.judge(marks.at(-1))
    }
    return dish
  }

  // -------------------------------------------------------- from hand to hand
  const stand = () => { for (const g of guests) g.away = true }
  // Guests who dressed their own plates have steadier hands. The neighbour, who
  // cooked for one evening, holds the plate as if nobody had ever lent him one.
  function bearers() {
    const line = [...guests].sort((a, b) => starsOf(b.order.i) - starsOf(a.order.i)).slice(0, help === 'voisin' ? crew - 1 : crew)
    return [
      { actor: cook, name: cook.name, stars: 3 },
      ...(help === 'voisin' ? [{ actor: bidu, name: text.voisin, stars: 3, speak: () => r.say('bidu', B.tient, null, { now: true }) }] : []),
      ...line.map((g) => ({ actor: g.actor, name: g.name, g, stars: Math.min(3, starsOf(g.order.i) + (help === 'clients' ? 1 : 0)), speak: () => g.own('porte', { now: true }) })),
    ]
  }
  function* pass(dish) {
    const people = bearers(), first = 2.7, gap = (table.r - 1.4 - first) / (people.length - 1)
    memory.chain = people.map((p) => p.stars)
    cook.away = bidu.away = true
    const there = people.map((p, i) => {
      p.spot = r.at((i % 2 ? 1 : -1) * 2.4, first + gap * i)
      p.g?.plate?.clear()
      return r.send(p.actor, p.spot, 3.4)
    })
    stand()
    r.carry(null)
    plate = r.plate(dish, s.root, V(), true)
    const up = (p, k = 0) => V(p.actor.p.x, p.actor.p.y + 1.95 + k, p.actor.p.z)
    plate.g.position.copy(up(people[0]))
    s.cam(r.at(176, 2.6, 3.0), r.at(0, 5.2, 1.5), 50, 1)
    r.say(people[1]?.actor.who ?? 'cook', words.passe, null, { now: true })
    ui.banner(text.rule.mains, text.label.renverse)
    r.title = P.fin
    r.rows = () => people.map((p, i) => ({ text: p.name, tone: !chain || i > chain.at ? 'dim' : i === chain.at ? 'now' : 'ok' }))
    yield () => there.map((ready) => ready()).every(Boolean)
    yield () => !ui.state.banner
    for (const p of people) p.actor.look(r.C)
    chain = relay(people.map((p, i) => ({ stars: p.stars, phase: i * 1.9 })), s.dice, rules.gust ? 0.9 : rules.slope ? 0.5 : 0)
    chain.move = (time) => {
      const a = people[Math.min(chain.at, people.length - 1)], b = people[chain.at + 1], k = clamp((chain.k - 0.72) / 0.28)
      const p = up(a, 0.05 * sin(time * 7)), q = b ? up(b) : V().copy(table.p).setY(table.p.y + 1.7)
      p.lerp(q, k * k * (3 - 2 * k))
      p.y += 0.35 * sin(PI * k)
      const side = r.at(90, 1).sub(r.at(-90, 1)).normalize()
      plate.g.position.copy(p).addScaledVector(side, 0.24 * chain.lean)
      plate.g.rotation.set(0, facing(r.C, table.p), 0)
      plate.g.rotateOnWorldAxis(r.forward, 0.85 * chain.lean)
    }
    const follow = () => {
      if (chain.event === 'passe') {
        s.string(330 + 55 * chain.at)
        const p = people[chain.at]
        if (p) {
          p.actor.gesture('donne')
          if (p.actor === bidu || chain.at % 2) p.speak()
        }
        s.cam(r.at(176, 2.4 - 0.62 * gap * chain.at, 2.9), r.at(0, 5.4 + 0.75 * gap * chain.at, 1.5), 48, 1.6)
      }
      return chain.over || chain.failed
    }
    yield follow
    if (!chain.failed) return true
    const { name, g } = people[chain.at], from = plate.g.position.clone(), to = r.corner.p.clone().setY(r.corner.p.y + decor.casktop)
    s.bad()
    r.quip('bidu', 'rate', null, { now: true })
    s.cam(r.at(20, 3.4, 2.4), r.at(66, 6.4, 1.2), 50, 0.8)
    s.tween(1, (k) => {
      plate.g.position.lerpVectors(from, to, k)
      plate.g.position.y += 1.6 * sin(PI * k)
      plate.g.rotation.set(0, 11 * k, 0.8 * sin(PI * k))
    })
    memory.failed.push({ d: { base: secret.base, touch: secret.touch }, why: 'tombé', a: name })
    yield after(1.8)
    failed = r.fill(text.fails.tombe[g ? starsOf(g.order.i) : 3], { a: name })
    return false
  }

  // ----------------------------------------------------------------- the truth
  const n = r.seats.length, counted = { n: text.number(n), m: text.number(n + 1), N: text.capital(text.number(n)), M: text.capital(text.number(n + 1)) }
  const onCook = () => s.cam(r.at(74, 3.6, 1.6), r.at(53, 5.1, 1.3), 40, 0), onBidu = (seconds = 0) => s.cam(r.at(47, 5.6, 1.62), r.at(67, 6.9, 1.22), 40, seconds)
  // The worst thing of the evening, as he will remember it.
  const worst = ['tombé', 'noyé', 'tiède', 'renversé', 'faux', 'parti']
  function* truth() {
    const quality = clamp((marks.length ? marks.reduce((a, b) => a + b, 0) / marks.length : 0.75) - 0.12 * slips)
    memory.last = clamp(0.5 * quality + 0.5 * chain.quality)
    wait = null
    r.rows = () => []
    closeUp(0)
    const from = plate.g.position.clone(), to = V().copy(table.p).setY(table.p.y + decor.casktop)
    s.tween(0.8, (k) => plate.g.position.lerpVectors(from, to, k * k), () => {
      s.bell(660)
      plate.g.rotation.set(0, 0, 0)
    })
    yield* tell(r, dame, words.prend)
    yield after(0.5)
    yield* tell(r, dame, words.mange)
    yield after(0.8)
    yield* tell(r, dame, words.bon)
    critic.gesture('salut')
    // The whole street breathes out.
    s.cam(r.at(-24, 1.8, 2.5), r.at(8, 7.6, 1.1), 54, 0)
    s.good()
    for (const g of guests) {
      g.actor.gesture('rire')
      s.burst(g.actor.p)
    }
    for (let i = 0; i < 5; i++) s.later(0.25 * i, () => s.bell(440 * [1, 1.25, 1.5, 2, 2.5][i]))
    r.send(bidu, r.corner.stand, 3.4)
    r.send(cook, r.at(52, 5.0), 3)
    yield after(1.6)
    s.cam(r.lens([r.at(9, 8.0, 1.75), r.at(-9, 8.0, 1.75), r.at(3, 8.4, 1.75)]), r.at(-1.5, 10.5, 1.2), 42, 0)
    yield* tell(r, dame, r.since(words, 'aveu'), counted)
    onCook()
    yield* tell(r, 'cook', voice.tables)

    // And somebody coughs, at the table where nothing was ever ordered.
    s.string(196)
    bidu.look(r.at(20, 5))
    const notes = book(r.corner.g)
    onBidu()
    yield after(0.7)
    yield* tell(r, 'bidu', voice.ecrit)
    for (const g of guests) g.actor.look(bidu.p)
    cook.look(bidu.p)
    onCook()
    yield* tell(r, 'cook', voice.quoi)
    onBidu()
    const { failed: list } = memory, one = [...list].sort((a, b) => worst.indexOf(a.why) - worst.indexOf(b.why))[0]
    if (one) {
      yield* tell(r, 'bidu', B.tout)
      yield* tell(r, 'bidu', B.article[one.why], { ...text.dishWords(one.d), a: one.a })
      if (list.length > 1) yield* tell(r, 'bidu', list.length > 2 ? B.autres : B.autre, { n: text.number(list.length - 1) })
    } else yield* tell(r, 'bidu', B.zero)
    // The first thing he ever stole here is the first thing he orders. Everything
    // else came to this table through the air: this one is carried.
    bidu.look(cook.p)
    yield* tell(r, 'bidu', B.commande[memory.caught ?? 'rien'], { n: memory.paid ? 'quatre' : 'cinq' })
    onCook()
    yield* tell(r, 'cook', voice.commande)
    s.free()
    ui.banner(r.fill(text.rule.radis), r.fill(P.radis))
    r.title = r.fill(P.radis)
    r.rows = () => [{ text: text.step.planche, tone: 'now' }]
    cook.away = true
    r.send(cook, r.at(52, 5.0), 3)
    yield* go(r, atStation(r, 'planche', text.act.planche))
    yield* hands(r, 'couteau', { cuts: 3, wait: 2.2 })
    const radishes = { base: 'cru', touch: 'nature', level: 3, marks: [] }
    r.carry(radishes)
    r.rows = () => [{ text: r.fill(P.chez, { nom: text.voisin }), tone: 'now' }]
    yield* go(r, atTable(r.corner, text.act.servir, { name: text.voisin }))
    r.carry(null)
    r.leftover?.clear()
    r.plate(radishes, r.corner.g, V(0, decor.casktop, 0))
    r.rows = () => []
    r.title = P.fin
    onBidu()
    s.string(740)
    bidu.look(s.hero)
    yield after(0.9)

    let word = null
    r.ask({ who: text.voisin, text: r.since(B, 'secret'), options: B.fin }, 0, (i) => (word = B.fin[i].id), 2)
    yield () => word
    memory.word = word
    onCook()
    cook.look(s.hero)
    yield* tell(r, 'cook', voice.signe[word])
    onBidu()
    const stars = medal(s.run), tries = s.run.failures ?? 0
    if (word === 'rien') notes.visible = false
    bidu.gesture('montre')
    yield* tell(r, 'bidu', word === 'rien' ? B.range[stars] : B.note[stars])
    if (tries) yield* tell(r, 'bidu', B.repris, { n: text.number(tries) + ' fois' })
    onCook()
    cook.look(s.hero)
    s.bell(330)
    s.bell(495)
    yield* tell(r, 'cook', voice.chute)
    yield after(0.9)
  }

  function* story() {
    let dish = memory.known
    if (dish) {
      critic.drive({ ...plain(table.stand), yaw: facing(table.stand, r.C), speed: 0 })
      book(table.g)
      r.say('cook', voice.refait)
      wait = 1
      ui.banner(text.rule.mains, text.label.renverse)
      yield* go(r, atStation(r, 'passe', text.act.prendre))
    } else {
      yield* order()
      dish = yield* prepare()
      closeUp(0)
      yield* tell(r, dame, words.autres)
      s.cam(r.at(170, 2.8, 2.7), r.at(0, 5.5, 1.1), 54, 0)
      stand()
      guests.forEach((g, i) => r.send(g.actor, r.at(i % 2 ? 12 + 3 * i : -12 - 3 * i, 6.1), 3))
      yield after(1)
      yield* solve(null, words.question, words.options, (o) => (o.faux === 'cook' ? r.say('cook', voice.foule, null, { now: true }) : r.say('bidu', words.mangee, null, { now: true })))
      memory.known = dish
    }
    if (yield* pass(dish)) yield* truth()
  }
  play = script(story())
  const { hint } = s
  s.hint = () => (chain && !chain.over && !chain.failed ? chain.hint() : hint())

  return (dt, time, c) => {
    const out = r.tick(dt, time, c)
    for (const g of guests) g.update(dt, 0)
    if (chain && !chain.over && !chain.failed) {
      chain.step(dt, c)
      chain.move(time)
    }
    if (wait && !s.view && !ui.asking && !r.busy) wait = Math.max(0, wait - dt / patience)
    r.gauges = chain && !chain.over ? [{ name: P.assiette, ...chain.bar, tone: Math.abs(chain.lean) > 0.44 ? 'bad' : 'ok' }] : wait === null ? [] : [{ name: text.fill(P.carnet, { nom: text.critique }), value: wait, tone: wait < 0.3 ? 'bad' : 'ok' }]
    if (chain && !chain.over && !chain.failed) r.idlePrompt = { move: P.garde }
    else if (r.idlePrompt?.move) r.idlePrompt = null
    if (wait === 0) return { failed: r.fill(text.fails.lasse) }
    const told = play()
    return failed ? { failed } : told ? { done: true } : out
  }
})
const plain = ({ x, y, z }) => ({ x, y, z })
