import { near, facing } from '../ruse/scene.js'
import { V } from '../../../geo.js'
import { act, atStation, atTable, go, hands, room, script, tell, waits } from './salle.js'
import { clamp } from './regles.js'
import { toss } from './service.js'
import * as text from './textes.js'

// First phase. The five gestures, one after the other, then the reversal: the
// neighbour has eaten the radishes, and only a warm bun can lead him out. The cook
// is waiting for somebody who writes, and nobody looks at the one who eats.
const opening = 240, spoons = 4
const minutes = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')

export const mise = act('mise', 'La mise en place', 'Prépare la cuisine avant l’arrivée des clients.', (s) => {
  const r = room(s, { tables: s.options.guests.length + 1, settled: false, hero: [-60, 1.4], gaze: [-122, 4.4] }), { ui } = s, { after, heard } = waits(s), { st, cook, bidu, voice, memory } = r
  const done = {}, marks = [], P = text.panel
  let left = spoons, now = 'feu', follow = null, lost = false, eaten = false, over = null, clock = opening
  const cookAt = (o, x, z) => r.send(cook, (cook.post = r.local(o, x, 0, z)), 2.4)
  const rule = (key) => ui.banner(r.fill(text.rule[key]), text.label.rule, 'rule', 2.6)
  const say = (line, extra) => r.say('cook', line, null, extra)
  memory.failed = []
  memory.slow = 0
  r.title = P.mise
  r.rows = () => Object.entries(P.liste).filter(([k]) => (k !== 'etuve' && k !== 'appat') || eaten).map(([k, line]) =>
    (k === 'planche' && eaten ? { text: P.disparus, tone: 'bad' } : { text: r.fill(line), tone: done[k] ? 'ok' : now === k ? 'now' : 'dim' }))

  // Whoever stands still is shown: the cook comes, looks, points, and leads the way.
  const guide = { best: 99, still: 0, times: 0, spot: null }
  function show(dt) {
    const goal = r.main, d = goal ? near(s.hero, goal.p) : 99
    if (!goal || r.busy || s.view || ui.asking || goal.act === text.act.sentir) return void Object.assign(guide, { best: 99, still: 0 })
    if (goal.name !== guide.spot) Object.assign(guide, { best: d, still: 0, times: 0, spot: goal.name })
    if (d < guide.best - 0.5) Object.assign(guide, { best: d, still: 0 })
    if ((guide.still += dt) < 6.5 || guide.times > 3) return
    Object.assign(guide, { best: d, still: 0, times: guide.times + 1 })
    const h = s.hero, dir = facing(goal.p, h), asked = goal.name
    cook.away = true
    r.send(cook, { x: h.x + 1.3 * Math.sin(dir), y: h.y, z: h.z + 1.3 * Math.cos(dir) }, 3.2)
    s.later(1.5, () => {
      if (r.busy || r.main?.name !== asked) return
      cook.look(s.hero)
      cook.gesture('montre')
      r.quip('cook', 'montre', null, { now: true })
    })
    s.later(3.4, () => {
      cook.away = false
      r.send(cook, cook.post ?? cook.p, 2.6)
    })
  }

  function note(key, quality) {
    done[key] = true
    marks.push(quality)
    if (quality >= 0.5) return
    left--
    if (r.lent) r.lent = false
    else r.quip('cook', 'mal', null, { now: true })
  }
  function* station(key, id, name, kind, options) {
    now = key
    yield* go(r, atStation(r, id, name))
    rule(key)
    note(key, yield* hands(r, kind, { ...options, wait: 2.2 }))
  }
  // The neighbour walks behind the smell. Too fast or too far, and it is gone.
  function lure() {
    const h = s.hero, gap = near(bidu.p, h)
    if (gap > 4.2) {
      if (lost) return
      lost = true
      bidu.look(cook.p)
      bidu.mood('peine')
      return say(voice.seme, { now: true })
    }
    if (gap < 2.6) lost = false
    if (!lost && gap > 1.5) {
      const a = facing(bidu.p, h)
      bidu.walk({ x: h.x + 1.1 * Math.sin(a), z: h.z + 1.1 * Math.cos(a) }, 2.9)
    }
  }
  const scent = { get p() { return bidu.p }, r: 2.4, close: 2, high: 2.3, act: text.act.sentir, name: text.voisin, main: true, run() {} }
  function* leadTo(place, stop) {
    let arrived = false
    r.pause = () => (!lost && near(bidu.p, s.hero) > 2.9 ? {} : null)
    r.spots = () => (lost ? [scent] : [Object.assign(Object.create(place), { pace: 0.46, run: () => near(bidu.p, s.hero) < 3.4 && (arrived = true) })])
    follow = lure
    yield () => arrived || stop?.()
    follow = r.pause = null
    r.spots = () => []
    return arrived
  }

  function* story() {
    if (r.again) {
      cook.gesture('non')
      r.quip('cook', 'encore')
    } else {
      s.cam(r.at(-14, 5.4, 2.9), r.at(180, 2.4, 1.1), 50, 0)
      s.cam(r.at(-52, 3.4, 2.1), r.at(-160, 3.4, 1.25), 44, 5)
      cook.look(s.hero)
      yield* tell(r, 'cook', voice.accueil[0])
      yield* tell(r, 'cook', voice.accueil[2])
      s.free()
    }
    say(voice.feu)
    cookAt(st.feu, -1.7, 0.7)
    s.later(2.2, () => cook.gesture('montre'))
    yield* station('feu', 'feu', text.act.souffler, 'soufflet', { puffs: 3 })

    say(voice.marmite, { now: true })
    if (!r.again) say(voice.accueil[1])
    yield* station('marmite', 'feu', text.act.feu, 'louche', { bubbles: 3 })

    // The cook lends a hand, literally, while someone creeps up to the board.
    say(voice.planche)
    cookAt(st.planche, 1.3, -0.15)
    now = 'planche'
    yield* go(r, atStation(r, 'planche', text.act.planche))
    rule('planche')
    bidu.away = true
    // Behind the lens, never between the lens and the board.
    const sneak = [r.at(140, 7), r.local(st.planche, 1.3, 0, -2.2), r.local(st.planche, -0.5, 0, -1.95), r.local(st.planche, -1.35, 0, -0.35)]
    const creep = () => {
      const there = r.send(bidu, sneak.shift(), 3), wait = () => (there() ? sneak.length && creep() : s.later(0.1, wait))
      wait()
    }
    creep()
    note('planche', yield* hands(r, 'couteau', { cuts: 5, wait: 2.2 }))
    eaten = true
    const crime = r.comes(bidu, r.local(st.planche, -1.35, 0, -0.35), 1.5)
    // One shot for each face: the thief stays clear of the list in the corner.
    const onThief = () => s.cam(r.local(st.planche, 0.9, 1.74, 0.3), r.local(st.planche, -1.25, 1.24, -0.72), 46, 0), onVictim = () => s.cam(r.local(st.planche, -0.75, 1.72, 0.2), r.local(st.planche, 1.3, 1.36, -0.15), 42, 0)
    onVictim()
    yield* tell(r, 'cook', voice.vide)
    onThief()
    yield crime
    bidu.look(s.hero)
    bidu.gesture('non')
    yield* tell(r, 'bidu', text.bidu.quels)
    cook.look(bidu.p)
    onVictim()
    yield* tell(r, 'cook', voice.voisin)
    onThief()
    // Three ways to catch somebody with a full mouth. It comes back during the rush.
    let caught = null
    r.ask({ who: text.voisin, text: text.quote(text.bidu.quels), options: text.bidu.pris }, 0, (i) => (caught = text.bidu.pris[i]), 1)
    yield () => caught
    memory.caught = caught.id
    yield* tell(r, 'bidu', (r.met && text.bidu.revu[caught.id]) || caught.reply)
    // Not the first kitchen they meet in: from now on, two people keep his secret.
    if (r.met) yield* tell(r, 'bidu', text.bidu.revu.chut)
    onVictim()
    yield* tell(r, 'cook', voice.radis[caught.id])
    s.free()

    say(voice.etuve)
    r.send(bidu, r.at(-52, 4.7), 2.6)
    cookAt(st.etuve, 1.2, 1.6)
    yield* station('etuve', 'etuve', text.act.etuve, 'étuve')
    const bait = { base: 'vapeur', touch: 'nature', level: 3, marks: [] }
    r.carry(bait)
    now = 'appat'
    say(voice.appat, { now: true })
    yield* go(r, scent)
    bidu.look(s.hero)
    bidu.mood('joie')
    rule('appat')
    const table = atTable(r.corner, text.act.poser, { name: r.fill('Table de {voisin}') }), start = near(bidu.p, r.corner.p)
    const early = yield* leadTo(table, () => near(bidu.p, r.corner.p) < start * 0.55)
    if (!early) {
      // Half way there, the kitchen calls.
      r.fire.flare = 1
      r.steam.feu.power = 1
      s.string(1047)
      r.fx.spray(r.local(st.feu, 0, 1.1, 0), 0xe8a444, 40, { up: 3.6, speed: 2.4, life: 1.2 })
      say(voice.deborde, { now: true })
      ui.banner(r.fill(text.label.sauve), text.label.vite)
      cookAt(st.feu, 1.5, 0.5)
      yield* go(r, atStation(r, 'feu', text.act.feu))
      if ((yield* hands(r, 'louche', { bubbles: 2 })) < 0.5) left--
      say(voice.sauvee, { now: true })
      say(voice.reprise)
      yield* leadTo(table)
    }
    r.send(bidu, r.corner.stand, 2.4)
    toss(r, bait, r.corner, (p) => (r.leftover = p))
    done.appat = true
    s.cam(r.at(47, 5.6, 1.62), r.at(67, 6.9, 1.22), 42, 0)
    yield* tell(r, 'bidu', r.since(text.bidu, 'assis'))
    bidu.gesture('rire')
    yield* tell(r, 'bidu', text.bidu.bouchee)
    s.free()
    bidu.away = false

    const dish = { base: 'cru', touch: 'nature', shape: 'sourire', food: 'legumes', level: 3 }, touch = voice.touch ?? s.dice.pick(['piquant', 'miel'])
    say(voice.epices, { now: true })
    cookAt(st.epices, 1.6, 1.0)
    r.carry(dish)
    now = 'epices'
    yield* go(r, atStation(r, 'epices', text.act.epices))
    rule(touch)
    note('epices', yield* hands(r, 'dose', { touch, dish, wait: 2.2 }))
    dish.touch = touch
    r.carry(dish)
    say(voice.dressage, { now: true })
    now = 'passe'
    yield* go(r, atStation(r, 'passe', text.act.passe))
    rule('dressage')
    note('passe', yield* hands(r, 'dressage', { dish, law: {}, wait: 2.2 }))
    r.carry(null)

    // The tasting.
    const plate = r.plate(dish, st.passe.g, V(0, 0.94, 0)), ready = cookAt(st.passe, 0.1, -0.85)
    // From the side the cook does not walk by.
    s.cam(r.lens([r.local(st.passe, 0.95, 1.6, 1.6), r.local(st.passe, -0.95, 1.6, 1.6), r.local(st.passe, 0.95, 1.65, 2.6)], 0.8), r.local(st.passe, 0.05, 1.12, -0.5), 42, 0)
    yield* tell(r, 'cook', memory.slow > 2 ? voice.lent : voice.gout)
    yield ready
    cook.look(plate.g.getWorldPosition(V()))
    cook.gesture('donne')
    // A mouthful takes the time it takes.
    yield after(1.7)
    const mean = marks.reduce((a, b) => a + b, 0) / marks.length, stars = mean > 0.84 ? 3 : mean > 0.58 ? 2 : 1
    memory.prep = { stars }
    stars > 1 ? s.good() : s.bad()
    cook.look(s.hero)
    yield* tell(r, 'cook', voice.verdict[stars - 1])
    s.cam(r.at(170, 2.6, 2.2), r.at(0, 8, 0.9), 50, 1.4)
    s.bell(330)
    s.bell(495)
    yield* tell(r, 'cook', voice.gong)
  }
  const play = script(story())
  return (dt, time, c) => {
    const out = r.tick(dt, time, c)
    follow?.()
    show(dt)
    if (!s.view) clock -= dt
    r.clock = r.fill(P.ouvre, { t: minutes(Math.max(0, clock)) })
    r.gauges = [{ name: r.fill(P.cuilleres), value: clamp(left / spoons), tone: left < 2 ? 'bad' : 'ok' }]
    if (left <= 0) return { failed: r.fill(text.fails.refus) }
    if (clock <= 0) return { failed: r.fill(text.fails.gong) }
    over ??= play() ? { done: true } : null
    return over ?? out
  }
})
