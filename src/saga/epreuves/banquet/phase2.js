import { near, facing } from '../ruse/scene.js'
import { V, clamp } from '../../../geo.js'
import { act, atStation, atTable, room, script, tell, waits } from './salle.js'
import { choices, ladles } from './regles.js'
import { cookStep, fits, guest, hot, job, riddle, toNeighbour, wrongLine } from './service.js'
import { evening as deal } from './gens.js'
import { parade } from './danse.js'
import * as text from './textes.js'

// Second phase. Guests come in with riddles, the plate rides on the player's head,
// and every quarter of the service something stops working as it did. Whatever fails
// goes to the neighbour, and he keeps the list.
const most = 3, calm = 1 / 92, cooking = 7.5

// Someone hot first to show the cook at work, someone hot last: those come after the
// quarrel, when nobody is left to cook for them.
const kept = 1
export function arrivals(rush) {
  const fire = rush.filter(hot), cold = rush.filter((o) => !hot(o)), last = fire.length > 1 ? fire.splice(-kept) : [], out = []
  while (fire.length || cold.length) out.push(...fire.splice(0, 1), ...cold.splice(0, 1))
  return [...out, ...last]
}

export const rush = act('rush', 'Le coup de feu', 'Sers tout le monde avant que les ventres prennent la parole.', (s) => {
  const texts = s.options.guests, evening = deal(s.options), r = room(s, { tables: texts.length + 1, twist: s.twist, hero: [4, 2.4], gaze: [8, 7.2] })
  const { ui } = s, { after } = waits(s), { st, fire, cook, bidu, memory, rules, voice } = r
  Object.assign(memory, { rush: [], hard: [], last: 0, help: null, known: null, spills: 0, bumps: 0, swaps: 0, wet: 0, moves: 0 })
  const line = arrivals(evening.rush), total = line.length, calmly = total > 6 ? calm * 0.8 : calm, P = text.panel
  r.long = total > 4
  // Everybody who will come through the door tonight is already dressed.
  const troop = new Map(line.map((order, k) => [order, guest(r, evening.people[order.i], order, r.seats[k])])), guests = []
  const dance = parade(r, clamp(12 - total, 2, 5))
  let visitor = null, helper = 'cook', j = null, oven = [], quiet = 0, fires = 0, danced = false, told = false, over = null, later = 0, bored = false, asked = 0, news = 0, visits = 0
  let gift = memory.caught === 'moustache' && !memory.gift, advice = memory.caught === 'gout' ? 2 : 0
  const cooks = () => (memory.help === 'voisin' ? 'bidu' : 'cook')
  const served = () => guests.filter((g) => g.state === 'served').length, gone = () => guests.filter((g) => g.state === 'gone')
  const waiting = () => guests.filter((g) => g.waiting)
  const dishOf = (want) => text.dishWords(want), plat = (g) => ({ nom: g.name, ...dishOf(g.job.want) })
  r.title = P.rush

  // ----------------------------------------------------------------- orders
  function take(g) {
    const list = choices(g.order), right = list.findIndex((o) => o.right), teach = !r.again && asked++ < 3, options = list.map((o) => ({ text: text.dish(o), note: teach ? text.note(o) : undefined }))
    g.shot()
    // Somebody asked the neighbour what he thought. He still does.
    const wrong = advice && g.order.base !== 'rien' ? list.findIndex((o) => !o.right) : -1
    if (wrong >= 0) {
      const { Unplat, unplat } = dishOf(list[wrong])
      r.say('bidu', text.bidu.raye[2 - advice--], { Unplat, unplat }, { now: true })
      options[wrong] = { ...options[wrong], note: r.fill(P.raye), off: true }
      memory.struck = (memory.struck ?? 0) + 1
    }
    s.later(wrong < 0 ? 0 : 0.15, () => r.ask({ who: g.name, text: riddle(g).text, options }, right, (i) => {
      s.free()
      const { base, touch } = list[i], shape = base === 'rien' ? 'vide' : g.order.shape === 'vide' ? 'couronne' : g.order.shape
      prepare(g, { base, touch, shape, food: g.order.food })
      g.patience = Math.min(1, g.patience + 0.35)
      if (rules.fog) s.later(2.5, () => stray(g))
    }, 4))
  }
  function prepare(g, want) {
    g.state = 'asked'
    g.job = job(want, { dress: helper !== 'clients' || want.base === 'rien' })
    g.ready = null
    if (gift && want.base === 'cru') {
      // The radish of the moustache: already sliced, already bitten.
      gift = false
      memory.gift = 1
      r.say('bidu', text.bidu.garde, null, { now: true })
      return offer(g, 2, V(r.corner.p.x, r.corner.p.y + 1.4, r.corner.p.z))
    }
    // On a long evening the cook also cuts, when nothing waits on his stove.
    g.aided = (helper === 'cook' || helper === 'voisin') && (hot(want) || (total > 5 && helper === 'cook' && want.base === 'cru' && !oven.length))
    if (!helped(g)) return
    oven.push({ g, left: helper === 'cook' ? cooking : cooking * 0.8 })
    r.quip(cooks(), 'crie', plat(g), { now: true })
  }
  const helped = (g) => !!g.aided, bench = ({ base }) => (base === 'cru' ? 'planche' : base === 'bouillon' ? 'feu' : 'etuve')
  // In the fog, whoever has ordered goes and sits somewhere else.
  function stray(g) {
    const free = r.seats.filter((q) => q.free)
    if (!g.waiting || !free.length) return
    g.move(free[(g.order.seed + memory.moves) % free.length])
    memory.moves++
    g.quip('salle.brume', null, { now: true })
  }
  function bake(dt) {
    const [now] = oven, want = now?.g.job.want
    if (!now || (hot(want) && !fire.on)) return
    if (now.g.state === 'gone') return void oven.shift()
    if (!now.went) {
      now.went = true
      r.send(helper === 'cook' ? cook : bidu, hot(want) ? r.at(st.feu.deg + 23, 3.9) : r.local(st.planche, 1.3, 0, -0.15), 2.6)
    }
    if ((now.left -= dt) > 0) return
    oven.shift()
    const { g } = now
    offer(g, helper === 'cook' ? 3 : 2, r.local(st[bench(want)], 0, 1.4, 0))
    r.quip(cooks(), 'pret', plat(g), { now: true })
  }
  // The first step of a dish, done by somebody else: it flies to the pass.
  function offer(g, level, from) {
    const { base, shape, food } = g.job.want, dish = (g.job.dish = { base, touch: 'nature', shape, food, level })
    g.job.at = 1
    g.job.marks.push(0.9)
    const slot = guests.some((x) => x.ready?.slot === 0) ? 1 : 0, to = V(-0.47, 0.94, slot ? 0.2 : -0.2)
    const p = r.plate(dish, st.passe.g, to), a = st.passe.g.worldToLocal(from.clone().add(s.root.position))
    g.ready = { p, slot }
    s.tween(0.6, (k) => {
      if (!p.g) return
      p.g.position.lerpVectors(a, to, k)
      p.g.position.y += 1.6 * Math.sin(Math.PI * k)
      p.g.rotation.y = 7 * (1 - k)
    }, () => s.bell(660))
  }

  // ------------------------------------------------------------------ plates
  function start(g) {
    j = g.job
    cookStep(r, j, first)
  }
  function pick(g) {
    j = g.job
    g.ready.p.clear()
    g.ready = null
    r.carry(j.dish)
    first()
  }
  function first() {
    if (told) return
    told = true
    r.announce(text.rule.tete)
  }
  const owner = () => guests.find((g) => g.job === j && g.waiting) ?? null
  function lose(said, why) {
    const g = owner(), { dish } = j
    if (said) r.say('cook', said, null, { now: true })
    j = null
    toNeighbour(r, dish, why, g?.name ?? text.voisin)
    if (g) prepare(g, g.job.want)
  }
  r.spilled = () => j && lose(voice.perdu, 'renversé')
  function serve(g) {
    const { dish } = j
    if (g.job !== j && !fits(g.order, dish)) {
      g.patience -= 0.06
      s.string(165)
      g.actor.gesture('non')
      return g.quip('salle.ailleurs', null, { now: true })
    }
    if (!fits(g.order, dish)) {
      g.wrong = 1
      s.bad()
      g.actor.gesture('non')
      g.quip('salle.faux.' + wrongLine(g.order, dish), null, { now: true })
      j = null
      toNeighbour(r, dish, 'faux', g.name)
      return prepare(g, { ...g.order })
    }
    const whose = owner(), late = dish.base !== 'rien' && !dish.marks
    const stars = ladles({ wrong: g.wrong + (late ? 1 : 0), quality: j.quality, patience: g.patience, level: dish.level })
    if (late) dish.marks = [0, 1, 2].map((i) => ({ i, x: s.dice.range(-0.7, 0.7), y: s.dice.range(-0.7, 0.7) }))
    // The same dish may please somebody else first: whoever waited cooks again.
    if (whose && whose !== g) prepare(whose, whose.job.want)
    if (g.ready) g.ready = void g.ready.p.clear()
    oven = oven.filter((o) => o.g !== g)
    j = null
    r.carry(null)
    g.eat(dish)
    memory.rush.push({ i: g.order.i, stars })
    s.good()
    s.burst(g.q.p)
    g.actor.gesture(stars > 2 ? 'rire' : 'salut')
    g.own(['', 'une', 'deux', 'trois'][stars], { now: true })
    quiet = 0
  }
  function leave(g) {
    memory.rush.push({ i: g.order.i, stars: 0 })
    g.own('parti', { now: true })
    if (g.ready) g.ready = void g.ready.p.clear()
    if (g.job === j && j) {
      const { dish } = j
      j = null
      toNeighbour(r, dish, 'parti', g.name)
    }
    g.leave()
    s.bad()
  }

  // ------------------------------------------------------------ what goes wrong
  const heat = () => line.some(hot) || waiting().some((g) => (g.job ? hot(g.job.want) && !g.ready && g.job.at === 0 : hot(g.order)))
  const speakFire = (key) => r.say(cooks(), memory.help === 'voisin' ? text.bidu[key] : voice[key], null, { now: true })
  function die() {
    fires++
    fire.on = false
    quiet = 0
    s.string(110)
    r.fx.spray(r.local(st.feu, 0, 0.4, 0), 0x6b6460, 40, { up: 3, fall: 2.4, life: 1.6 })
    speakFire('mort')
    r.announce(text.rule.eteint, fires > 1 ? text.label.renverse : text.label.rule)
  }
  function* quarrel() {
    const n = r.missed, seat = r.at(-153, 5.0), d = voice.depart, q = text.dispute
    cook.away = true
    s.cam(r.at(-118, 2.3, 1.75), r.at(-153, 5.0, 1.0), 44, 0)
    r.send(cook, seat, 2.8)
    yield* tell(r, 'cook', n > 1 ? d.rates : n ? d.une : d.parfait, { n: text.number(n), N: text.capital(text.number(n)) })
    cook.face(Math.atan2(r.C.x - seat.x, r.C.z - seat.z))
    let choice = null
    r.ask({ text: r.fill(q.question), options: q.choix.map((o) => ({ text: r.fill(o.text), note: r.fill(o.note) })) }, 0, (i) => (choice = q.choix[i].id), 2)
    yield () => choice
    s.free()
    memory.help = helper = choice
    later = quiet = 0
    news = s.time
    r.announce(choice === 'voisin' ? text.rule.aide : choice === 'clients' ? text.rule.moderne : text.rule.seul, text.label.renverse)
    if (choice === 'seul') r.say('cook', voice.seul)
    else if (choice === 'voisin') r.say('bidu', text.bidu.aide)
    else r.say(waiting()[0]?.who ?? 'bidu', q.clients)
    // Whatever was on the stove changes hands.
    const left = oven.map((o) => o.g)
    oven = []
    for (const g of waiting()) if (g.job && g.job !== j && !g.ready && (left.includes(g) || choice === 'clients')) prepare(g, g.job.want)
    if (j && choice === 'clients' && j.dish.base !== 'rien') j.plan = j.plan.filter((id, i) => id !== 'passe' || i < j.at)
  }
  // Somebody who has eaten well comes to see how it is done, one step ahead of the
  // player. The station stays taken until they are walked back to their table.
  function visit() {
    const job = j ?? waiting().find((g) => g.job && !helped(g))?.job, steps = job?.plan.slice(job.at) ?? []
    const id = steps[1] ?? steps[0], g = guests.find((x) => x.state === 'served' && x !== visitor?.g)
    if (!id || !g || near(s.hero, st[id].work) < 2.4) return
    const to = r.at(st[id].deg, st[id].far - 1.2)
    visits++
    news = s.time
    visitor = { g, id, step: 'va', there: r.comes(g.actor, to, 6), bite: 0 }
    g.away = true
    g.actor.walk(to, 3.6)
    g.own('visite', { now: true })
    r.announce(text.rule.curieux)
  }
  const behind = (g, who, gap) => {
    const a = facing(g.actor.p, who)
    if (near(g.actor.p, who) > gap + 0.3) g.actor.walk({ x: who.x + gap * Math.sin(a), z: who.z + gap * Math.cos(a) }, 4.6)
  }
  function tour(dt) {
    const { g, step } = visitor, { p } = g.actor
    if (step === 'va' && visitor.there()) {
      visitor.step = 'gêne'
      g.actor.look(st[visitor.id].p)
      // He owes five radishes. One guest brought back makes four.
      if (memory.caught === 'dette' && memory.help !== 'voisin' && !memory.paid) {
        bidu.away = true
        visitor.there = r.comes(bidu, p, 6, 1.6)
        bidu.walk(p, 3)
        visitor.paid = false
      }
    } else if (step === 'gêne' && visitor.paid === false && visitor.there()) {
      visitor.step = 'dette'
      memory.paid = 1
      bidu.gesture('montre')
      r.say('bidu', g.person.f ? text.bidu.ramene : text.bidu.rembourse, null, { now: true })
      visitor.there = r.send(bidu, r.at(g.q.deg + 9, g.q.r - 0.4), 2.8)
    } else if (step === 'dette') {
      behind(g, bidu.p, 1.1)
      if (visitor.there()) home(false)
    } else if (step === 'suit') {
      behind(g, s.hero, 1.1)
      // Whoever carries a plate in front of a nose had better hurry.
      if (r.held?.base && r.held.base !== 'rien' && near(p, s.hero) < 2 && (visitor.bite += dt) > 6) {
        visitor.bite = 0
        r.held.level = Math.max(1, r.held.level - 1)
        r.carry(r.held)
        s.bad()
        g.quip('salle.croque', null, { now: true })
      }
      if (near(s.hero, g.q.serve) < 2.4) home(true)
    }
  }
  function home(mine) {
    const { g } = visitor
    visitor.step = 'assis'
    if (mine) s.good()
    if (bidu.away) {
      bidu.away = false
      r.send(bidu, r.corner.stand, 2.6)
    }
    g.actor.walk(g.q.stand, 3)
    if (mine) g.say(g.person.lines.rentre)
    s.later(3, () => {
      g.away = false
      g.actor.look(r.C)
    })
  }
  const fetch = () => ({
    get p() { return visitor.g.actor.p }, r: 1.8, close: 1.3, high: 2.5, act: text.act.rentre, name: visitor.g.name,
    run() {
      const { g } = visitor
      visitor.step = 'suit'
      if (bidu.away) {
        bidu.away = false
        r.send(bidu, r.corner.stand, 2.6)
      }
      s.string(392)
      g.actor.gesture('salut')
      g.own('suit', { now: true })
    },
  })
  let scene = null
  const step = Math.max(1, Math.round(total * 0.35)), breakAt = Math.min(total - kept, Math.max(2, Math.round(total * (total > 5 ? 0.45 : 0.6))))
  function trouble() {
    if (r.busy || ui.asking || s.view || s.time < 12) return
    const n = served() + gone().length
    if (fire.on && fires < rules.fires && (fires ? memory.help : n >= 1) && quiet > 2.5 && heat()) die()
    else if (!danced && (fires || !heat()) && fire.on && n >= step && quiet > 3.5) {
      danced = true
      quiet = 0
      dance.start()
      s.bell(392)
      s.bell(494)
      r.announce(text.rule.danse)
    } else if (!memory.help && danced && n >= breakAt && !j && quiet > 1 && n < total) scene = script(quarrel())
    // A long evening has enough to do, unless it falls asleep or somebody has a debt to pay.
    else if (memory.help && fire.on && quiet > 5 && (visitor ? visitor.step === 'assis' && visits < 2 && s.time - news > 35 : total < 6 || memory.caught === 'dette' || s.time - news > 25)) visit()
  }

  // -------------------------------------------------------------- what to do now
  const stove = () => atStation(r, 'feu', text.act.souffler, {
    run() {
      r.gesture('soufflet', { puffs: 3 }, () => {
        fire.on = true
        quiet = 0
        speakFire('revit')
      })
    },
  })
  const cold = () => !fire.on && heat()
  function spots() {
    const list = [], open = waiting()
    for (const g of open) {
      if (g.state === 'wait') list.push(atTable(g.q, text.act.commande, { g, main: false, weight: g.patience - 0.3, name: g.name, run: () => take(g) }))
      else if (j && !j.next) list.push(atTable(g.q, text.act.servir, { g, main: false, weight: g.job === j ? -9 : 9, name: g.name, run: () => serve(g) }))
    }
    if (cold()) list.push({ ...pinned(stove()), main: false, weight: !j || j.next === 'feu' ? -5 : 5 })
    if (j?.next && !(j.next === 'feu' && !fire.on)) list.push(atStation(r, j.next, text.act[j.next], { main: false, weight: -8, run: () => cookStep(r, j, first) }))
    if (!j) for (const g of open) if (g.job) {
      if (g.ready) list.push(atStation(r, 'passe', text.act.prendre, { main: false, weight: g.patience - 0.2, run: () => pick(g) }))
      else if (!helped(g) && !(g.job.next === 'feu' && !fire.on)) list.push(atStation(r, g.job.next, text.act[g.job.next], { main: false, weight: g.patience, run: () => start(g) }))
    }
    if (visitor?.step === 'gêne' || visitor?.step === 'dette') {
      const taken = visitor.step === 'gêne' ? list.filter((o) => o.id === visitor.id) : []
      if (taken.length) list.splice(0, list.length, ...list.filter((o) => o.id !== visitor.id), Object.assign(fetch(), { weight: Math.min(...taken.map((o) => o.weight)) }))
    } else if (visitor?.step === 'suit') list.push(atTable(visitor.g.q, text.act.rentre, { main: false, weight: -10, name: visitor.g.name, run() {} }))
    list.sort((a, b) => a.weight - b.weight)
    if (list[0]) list[0].main = true
    return list
  }
  const pinned = (o) => Object.defineProperties({}, Object.getOwnPropertyDescriptors(o))
  r.spots = spots
  r.pause = (m) => r.held && (r.windy || dance.blocks(m.p)) ? {} : null

  r.rows = () => {
    const rows = []
    if (cold()) rows.push({ text: P.feuMort, tone: 'bad' })
    if (visitor && visitor.step !== 'assis') rows.push({ text: text.fill(P.visite, { nom: visitor.g.name }), tone: 'bad' })
    for (const g of guests) {
      if (g.state === 'arrive') continue
      if (g.state === 'served' || g.state === 'gone') {
        rows.push({ text: text.fill(g.state === 'served' ? P.servi : P.parti, { nom: g.name }), tone: g.state === 'served' ? 'ok' : 'bad', end: true })
        continue
      }
      if (!g.job) {
        rows.push({ text: text.fill(P.attend, { nom: g.name }), tone: r.main?.g === g ? 'now' : '' })
        continue
      }
      const mine = g.job === j, line = mine ? P.fait : g.ready ? P.pret : helped(g) ? P.cuit : P.fait
      rows.push({ text: text.fill(line, plat(g)), tone: mine || (!j && r.main?.g === g) ? 'now' : '' })
      if (rules.fog) rows.push({ text: text.fill(P.appelle, { nom: g.name, ou: text.where(g.q) }), tone: 'dim' })
      if (mine) rows.push({ text: text.fill(P.etapes, { pas: [...j.plan.slice(j.at).map((id) => text.step[id]), text.fill(P.table, { ou: text.where(g.q) })].join(', ') }), tone: 'dim' })
    }
    // The oldest lines leave first: only what matters now has to be read.
    const settled = rows.filter((q) => q.tone === 'ok' || (q.tone === 'bad' && q.end))
    return rows.filter((q) => !settled.includes(q) || settled.indexOf(q) >= settled.length - 2)
  }

  function* opening() {
    s.cam(r.at(168, 2.8, 2.3), r.at(0, 7, 0.9), 50, 0)
    s.bell(495)
    r.say('cook', r.again ? voice.encore[0] : voice.ouvre)
    yield after(2.6)
    s.free()
    r.live = true
    ui.banner(text.rule.patience, text.label.rule)
    if (!s.twist) return
    r.announce(text.twistRule[s.twist], text.label.ce)
    r.say('cook', voice.ciel[s.twist])
  }
  const open = script(opening())
  let opened = false
  function crowd(dt) {
    later -= dt
    if (line.length > (memory.help ? 0 : kept) && later <= 0 && guests.filter((g) => g.waiting || g.state === 'arrive').length < (guests.length < 2 ? 2 : most)) {
      const g = troop.get(line.shift())
      g.enter(g.q.free ? g.q : r.seats.find((x) => x.free))
      g.lay(riddle(g).keys)
      guests.push(g)
      later = guests.length < 2 ? 2.5 : 6
      if (guests.length > 1) g.own('arrive')
    }
    const drain = opened && !ui.asking && (!s.view || r.busy) && !scene
    for (const g of guests) {
      g.update(dt, drain ? calmly : 0)
      if (g.waiting && g.patience < 0.45 && !g.sighed) {
        g.sighed = true
        g.own('attend')
      }
      if (g.waiting && g.patience <= 0) leave(g)
    }
  }
  function rain() {
    if (!rules.rain || !j?.fresh || !r.held || j.drowned) return 0
    const k = (s.time - j.fresh) / 10
    if (k < 1) return k
    j.drowned = true
    j.marks = [0.2]
    r.held.level = Math.min(r.held.level, 1)
    r.carry(r.held)
    memory.wet++
    s.bad()
    r.say('cook', voice.noye, null, { now: true })
    return 1
  }

  return (dt, time, c) => {
    const out = r.tick(dt, time, c)
    opened ||= open()
    crowd(dt)
    bake(dt)
    quiet += dt
    dance.update(dt, time)
    if (visitor && visitor.step !== 'assis') tour(dt)
    if (scene?.()) scene = null
    if (!scene) trouble()
    if (!bored && !r.missed && served() >= 3 && !s.speaking && !s.view && !scene) {
      bored = true
      r.quip('bidu', 'rien')
    }
    const wet = rain()
    r.gauges = waiting().map((g) => ({ name: g.name, value: clamp(g.patience), tone: g.patience < 0.3 ? 'bad' : 'ok' }))
    if (wet > 0) r.gauges.push({ name: P.pluie, value: wet, tone: 'bad' })
    const lost = gone()
    if (lost.length > Math.floor(total / 2)) return { failed: r.fill(text.fails.rush, { a: lost[0].name, b: lost.at(-1).name }) }
    if (!line.length && guests.length === total && !waiting().length && guests.every((g) => g.state !== 'arrive')) over ??= after(3)
    return over?.() ? { done: true } : { ...out, score: served() }
  }
})
