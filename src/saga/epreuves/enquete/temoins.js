import { V, T, phase, clamp, near } from '../ruse/scene.js'
import { survey } from '../action/streets.js'
import { brief, sentences, spoken, tones, yields } from './regles.js'
import { dice } from '../ruse/hasard.js'
import * as t from './textes.js'
import { board, chair, cup, desk, pot } from './decor.js'
import { disputes } from './pieces.js'
import { cleaner, sweeping } from './balayeur.js'
import { facingYaw, open } from './carnet.js'

// 1. Each witness gives a statement, then has to be read: a cup of tea for the
// frightened, a slap on the table for the proud, silence for the talkative.
// A sweeper works in the background, next to a chair nobody has been called to.
export const temoins = phase('temoins', t.titles.temoins, t.goals.temoins, (s) => {
  const o = open(s, 5.5), { c, run, line, voice } = o, { ui } = s, name = s.name
  o.turn(1)
  s.seen = { rained: 0 }
  run.told = 0
  run.facts = []
  run.manners = {}
  // On a second try he does not ask again: he has his answer.
  const met = run.feet !== undefined
  run.feet ??= 3
  run.tellable = c.confidences
  s.ctx.passers?.(false)
  const front = s.yaw(Math.PI), seat = s.spot(2.15, 0.1), place = s.spot(0.35, -0.2)
  const queue = (i) => s.spot(4 + 0.9 * Math.floor(i / 4) + 0.3 * (i % 2), -0.9 - 0.8 * (i % 4)), gone = (i) => s.spot(0.6 - 0.8 * (i % 3), 3.6 + 0.7 * Math.floor(i / 3))
  const table = s.hard(s.prop(desk, s.spot(1.2, 0), s.yaw())), quarrel = s.prop(disputes[o.cast.piece] ?? disputes.defaut, s.spot(1.24, -0.52, 0.975), s.yaw(-0.35))
  const spare = s.hard(s.prop(chair, s.spot(4.25, 0.4), s.yaw(-0.12)))
  s.hard(s.prop((b) => board(b, c.witnesses.length + c.clues.length), s.spot(3.9, 2.1), s.yaw(-0.42)))
  const cups = [0.32, 0.6].map((x, i) => {
    const p = s.spot(1.2 + (i ? -0.1 : 0.12), x, 0.992), g = s.prop(cup, p, 0.4 + i)
    const liquid = s.glow(new T.CircleGeometry(0.056, 20).rotateX(-Math.PI / 2), 0x8f9a45, 1, g)
    liquid.position.y = 0.02
    liquid.visible = false
    return { p, g, liquid, level: 0 }
  })
  const rest = s.spot(1.05, 0.46, 0.992), kettle = s.prop(pot, rest, s.yaw(0.6))
  const stream = s.glow(new T.CylinderGeometry(0.006, 0.009, 1, 6).translate(0, -0.5, 0), 0xb8c26a)
  stream.visible = false

  const crowd = c.witnesses.map((w, i) => ({ ...w, name: name(w.who), v: voice(w.who), a: s.actor(w.who, { ...queue(i), yaw: front }), idle: 1 + i }))
  const talkOf = (w) => spoken(s.ctx.book, w.talk, w.who, s.ctx.save) || c.question
  // The man with the broom. Nobody has called him.
  const sweeps = sweeping(s, { ...s.spot(0.3, 3.4), yaw: s.yaw(1.4) })
  const backstage = [[5.2, 1.1], [5.3, -0.7], [5.1, -2]].map(([f, r]) => s.spot(f, r))
  let nagged = false, at = -1, now = null, mood = 0, game = null, ready = null, bored = -1, chase = null, sigh = 0, glanced = false, asking = false, shake = 0
  const wide = (seconds = 1) => s.cam(s.spot(-2.7, 1.55, 1.85), s.spot(2.7, -0.15, 1.2), 47, seconds)
  const close = () => s.cam(s.spot(-0.35, 0.95, 1.72), s.spot(2.15, 0.62, 1.28), 40, 0.8)
  // What the quarrel is about, then the street, then two feet in the way.
  s.ctx.place?.(place.x, place.z, s.yaw())
  s.cam(s.spot(0.2, 0.3, 1.5), s.spot(1.24, -0.5, 1.2), 37, 0)
  ui.banner(s.options.question, t.titles.temoins, 'good', 4)
  s.later(1.2, () => sweeps.man.walk(s.spot(0.42, 0.62), 1.6))
  s.later(2.3, () => wide(1.3))
  s.later(4.4, () => {
    if (!met) return feet()
    s.say(cleaner, t.feet.back, { mood: 'ruse' })
    sweeps.rounds(backstage)
    o.then(next)
  })

  function feet() {
    s.cam(s.spot(2.35, -1.15, 1.75), s.spot(0.35, 0.2, 0.98), 42, 0.9)
    sweeps.face(facingYaw(sweeps.p, s.hero))
    sweeps.man.mood('doute')
    o.ask({ who: name(cleaner), text: o.nth(t.feet.ask), options: t.feet.options }, (i) => {
      run.feet = i ?? 3
      const said = o.nth(t.feet.reply)[i]
      if (said) s.say(cleaner, said[0], { mood: said[1] })
      if (i === 0) s.good()
      if (i === 1) s.bell(196)
      if (i === 2) sweeps.man.gesture('montre')
      if (c.weather.rain) ui.banner(t.rules1.rain)
      o.then(() => {
        sweeps.rounds(backstage)
        if (i === 2) shuffleChair()
        next()
      }, 0.2)
    }, { patience: 12 })
  }
  // He moves it, he sweeps, he puts it back.
  function shuffleChair() {
    const from = { x: spare.position.x, z: spare.position.z }, to = s.spot(4.25, 1.05), slide = (k) => spare.position.set(from.x + (to.x - from.x) * k, spare.position.y, from.z + (to.z - from.z) * k)
    s.later(3.4, () => s.tween(0.8, slide, () => s.string(147)))
    s.later(8, () => s.tween(0.8, (k) => slide(1 - k), () => s.string(165)))
  }

  function next() {
    now = crowd[++at]
    nagged = glanced = asking = false
    game = null
    if (!now) return finish()
    now.a.walk(seat, 1.7)
    s.later(1.1, close)
    s.hint = () => (ui.asking ? { pick: 0 } : null)
    // He has something to say too. It is never his turn.
    const cut = at === 1
    if (cut) {
      sweeps.face(facingYaw(sweeps.p, s.hero))
      s.say(cleaner, o.nth(t.attempt), { mood: 'doute' })
      s.later(1.9, () => {
        s.say(now.who, line(now.v.interrupts), { mood: 'colère', now: true })
        // Over the shoulder: turned right round, only the back of a head would speak.
        const turn = facingYaw(now.a.p, sweeps.p) - front
        now.a.face(front + clamp(Math.atan2(Math.sin(turn), Math.cos(turn)), -1.1, 1.1))
      })
    }
    s.later(cut ? 5.4 : 2, () => {
      now.a.face(front)
      s.talk(now.talk, () => {
        o.note(line(t.rows.talk, { n: now.name, t: now.v.title ?? brief(sentences(talkOf(now))[0] ?? '', 44) }), 'dim')
        o.rows()
        if (!now.deep) return leave(null)
        if (now === lastDeep() && at > 0) return quiz()
        ask()
      })
    })
  }
  const lastDeep = () => crowd.filter((w) => w.deep).at(-1)

  // The tables turn: the last witness checks that somebody was listening.
  function quiz() {
    ui.banner(t.rules1.turn, t.labels.turn)
    const heard = crowd.slice(0, at), who = s.dice.pick(heard), told = [who, now].every((w) => w.v.gist)
    const words = (w) => (told ? w.v.gist : '«\u00a0' + brief(sentences(talkOf(w)).at(-1) ?? c.question, 84) + '\u00a0»')
    const options = s.dice.shuffle([{ text: words(who), right: true }, { text: line(told ? t.quiz.fake : t.quiz.quoted) }, { text: words(now) }])
    s.hint = () => ({ pick: options.findIndex((x) => x.right), think: 2 })
    bored = 0
    ui.ask({ who: now.name, text: line(now.v.quiz.ask, { a: who.name }), options: options.map((x) => x.text) }, (i) => {
      const right = !!options[i]?.right
      bored = -1
      mood = right ? -1 : 1
      right ? s.good() : s.bad()
      now.a.gesture(right ? 'salut' : 'non')
      s.say(now.who, line(right ? now.v.quiz.good : now.v.quiz.bad, { a: who.name }), { mood: right ? 'joie' : 'colère' })
      o.then(ask)
    })
  }

  function ask() {
    const seen = line(now.v.look ?? t.looks[now.temper], { n: now.name })
    const best = tones.find((k) => yields[now.temper][k] === 2)
    bored = 0
    asking = true
    now.a.mood({ craintif: 'peur', fier: 'doute', bavard: 'joie' }[now.temper])
    if (at === 0) ui.banner(t.rules1.open)
    s.hint = () => ({ pick: tones.indexOf(best), think: 2.5 })
    ui.ask({ who: t.notebook, text: seen, options: tones.map((k) => t.choices[k]) }, (i) => {
      bored = -1
      asking = false
      play(tones[i])
    })
  }
  // The body says what the notebook says.
  function mime(dt) {
    sigh -= dt
    if (sigh > 0 || bored < 0) return
    const lie = asking && !glanced && bored > 1.8 && c.lies.find((l) => l.who === now.who)
    if (lie) {
      // The eyes go there on their own. The notebook sees it too.
      glanced = true
      now.a.look(lie.clue.place)
      now.a.mood('peur')
      o.note(line(t.rows.glance, { n: now.name, l: lie.clue.place.name }), 'now')
      o.rows()
      s.string(247)
      return (sigh = 1.5)
    }
    if (now.temper === 'craintif') now.a.face(front + s.dice.pick([-1.1, 0, 1.2]))
    else if (now.temper === 'fier') now.a.face(front)
    else {
      now.a.face(front + s.dice.pick([-0.35, 0.35]))
      now.a.gesture(s.dice.pick(['salut', 'montre', 'rire']))
    }
    sigh = now.temper === 'craintif' ? 0.7 : 1.5
  }
  // Those who wait hear everything, and are not good at hiding it.
  const stir = dice(7)
  function loiter(dt) {
    for (const w of crowd.slice(at + 1)) if ((w.idle -= dt) < 0 && w !== chase?.who) {
      w.idle = stir.range(2.4, 5)
      const other = stir.pick([now?.a, sweeps.man, ...crowd.filter((x) => x !== w).map((x) => x.a)].filter(Boolean))
      stir.next() < 0.65 ? w.a.look(other.p) : w.a.face(front)
      if (stir.next() < 0.3) w.a.gesture(stir.pick({ craintif: ['non'], fier: ['montre', 'non'], bavard: ['salut', 'rire'] }[w.temper]))
    }
  }
  function overhear(feeling) {
    crowd.slice(at + 1).forEach((w, i) => s.later(0.12 + 0.17 * i, () => {
      w.a.look(seat)
      w.a.mood(w.temper === 'fier' && feeling === 'peur' ? 'colère' : feeling)
      w.idle = 2.2
    }))
  }

  let manners = false
  const games = {
    // Hold to pour, let go inside the zone. Two cups, and manners.
    rassurer() {
      const slack = 0.09 - 0.02 * mood, zones = [[0.7 - slack, 0.7 + slack], [0.46 - slack, 0.46 + slack]]
      let k = 0, level = 0, speed = 0, pause = 0.6, score = 0, poured = false
      s.cam(s.spot(0.45, -0.35, 1.56), s.spot(1.32, 0.72, 1), 40, 0.6)
      const tell = () => ui.show({ gauges: [{ name: t.fill(k ? t.labels.yours : t.labels.theirs, { n: now.name }), value: level, from: zones[k][0], to: zones[k][1], tone: level > zones[k][1] ? 'bad' : '' }], prompt: { act: t.labels.pour } })
      function judge() {
        const [a, b] = zones[k], cupful = cups[k]
        const kind = level >= 1 ? 'spill' : level < a ? 'low' : level <= b ? (k ? 'modest' : 'good') : k ? 'greedy' : 'spill'
        const good = kind === 'good' || kind === 'modest'
        good ? s.good() : s.bad()
        if (kind === 'spill') s.burst(cupful.p)
        now.a.gesture(good ? 'donne' : 'non')
        if (!k) overhear(good ? 'joie' : 'doute')
        if (now.temper === 'fier') s.say(now.who, line(now.v.tea.proud), { mood: 'colère', now: true })
        else s.say(now.who, line(now.v.tea[kind]), { mood: good ? 'joie' : kind === 'spill' ? 'colère' : 'doute', now: true })
        score += good ? 1 : 0
        cupful.level = level
        stream.visible = poured = false
        if (++k > 1 || now.temper === 'fier') return over(score)
        level = speed = 0
        pause = 1.5
        if (!manners) s.say({ name: t.notebook }, line(t.tea.second, { n: now.name }))
        manners = true
      }
      return {
        tick(dt, input) {
          pause -= dt
          const pouring = input.held && pause <= 0
          speed = pouring ? Math.min(0.62, speed + dt * 0.7) : Math.max(0, speed - dt * 4)
          if (pouring) poured = true
          const drops = pause <= 0 ? c.weather.rain * dt : 0
          s.seen.rained += drops
          level += speed * 0.72 * dt + drops
          const { p, g, liquid } = cups[k], tilt = clamp(speed * 2.6)
          const turn = kettle.rotation.y
          kettle.position.lerp(V(p.x - 0.2 * Math.cos(turn), p.y + 0.22, p.z + 0.2 * Math.sin(turn)), 1 - Math.exp(-dt * 9))
          kettle.rotation.z = -0.75 * tilt
          stream.visible = pouring
          stream.position.set(p.x, p.y + 0.27, p.z)
          stream.scale.y = 0.25 - 0.07 * Math.min(1, level)
          liquid.visible = level > 0.02
          liquid.position.y = 0.018 + 0.074 * Math.min(1, level)
          liquid.scale.setScalar(0.72 + 0.28 * Math.min(1, level))
          g.rotation.z = level > 0.95 ? 0.03 * Math.sin(s.time * 40) : 0
          tell()
          if (level >= 1 || (poured && !input.held && level > 0.08)) judge()
        },
        hint: () => ({ hold: pause <= 0 && level + speed * 0.1 < (zones[k][0] + zones[k][1]) / 2, key: 'tea' + k }),
      }
    },
    // Three slaps, each while the eyes are elsewhere.
    presser() {
      let hits = 0, misses = 0, away = false, left = 2.8, span = 1, used = false
      ui.show({ prompt: { act: t.labels.slap } })
      s.cam(s.spot(0.15, 0.55, 1.72), s.spot(2.15, 0.5, 1.52), 38, 0.6)
      return {
        tick(dt, input) {
          left -= dt
          if (left <= 0) {
            away = !away
            used = false
            left = away ? s.dice.range(0.8, 1.15) - 0.15 * mood : s.dice.range(1, 1.9)
            span = left
            now.a.face(front + (away ? s.dice.pick([-1.35, 1.35]) : 0))
          }
          ui.show({ gauges: [{ name: now.name + ' ' + (away ? t.labels.away : t.labels.sees), value: away ? clamp(left / span) : 0, tone: 'ok' }, { name: t.labels.hits, value: hits / 3, tone: 'ok' }, { name: t.labels.anger, value: misses / 2, tone: 'bad' }] })
          if (!input.pressed || used) return
          shake = 1
          s.bell(98)
          s.burst(s.spot(1.2, 0, 0.3))
          overhear('peur')
          if (now.temper === 'craintif') {
            now.a.walk(s.spot(3.3, -0.5), 3.2)
            s.say(now.who, line(now.v.slap.fear), { mood: 'peur', now: true })
            return over(0, true)
          }
          if (away) {
            used = true
            hits++
            s.string(330 + 110 * hits)
            s.say(now.who, line(now.temper === 'bavard' ? now.v.slap.chatty : now.v.slap.hit), { mood: 'peur', now: true })
          } else {
            misses++
            s.bad()
            s.say(now.who, line(misses > 1 ? now.v.slap.shut : now.v.slap.miss), { mood: 'colère', now: true })
          }
          if (hits < 3 && misses < 2) return
          over(misses > 1 ? 0 : 2 - misses, misses > 1)
        },
        hint: () => ({ due: away && !used ? left - 0.45 : 9, key: 'slap' }),
      }
    },
    // Nothing to do, and everything invites you to do something.
    taire() {
      const long = 12 + 2.5 * mood, chat = now.v.hush ?? (now.temper === 'bavard' ? s.dice.pick(t.hush.chat) : now.temper === 'fier' ? t.hush.rival : t.hush.scared)
      let age = -1.6, said = 0, trap = 0
      ui.show({ prompt: null, gauges: [] })
      close()
      return {
        tick(dt, input) {
          age += dt
          const k = clamp(age / long)
          // The proud can do this too, and better.
          const unease = now.temper === 'fier' ? 0.45 * Math.sin(k * Math.PI) : now.temper === 'craintif' ? Math.min(0.62, k * 1.2) : k
          ui.show({ gauges: [{ name: t.labels.unease, value: unease, tone: 'ok' }] })
          if (age > 0 && said < chat.length && k * chat.length >= said + 0.35) s.say(now.who, chat[said++], { mood: 'doute', now: true })
          if (!trap && k > 0.34) ui.show({ prompt: { act: t.hush.trap } }), trap++
          if (trap === 1 && k > 0.72) ui.show({ prompt: { act: t.hush.trap2 }, clock: t.labels.press }), trap++
          if (k > 0.3) now.a.face(front + 0.5 * k * Math.sin(age * (2 + 5 * k)))
          if (age > 0 && (input.held || input.pressed || input.cancel || Math.hypot(input.x, input.y) > 0.45)) {
            s.bad()
            s.say(now.who, line(now.v.broken), { mood: 'joie', now: true })
            return over(k > 0.55 ? 1 : 0)
          }
          if (k === 1) over(2)
        },
        hint: () => null,
      }
    },
  }
  // Each tone is a game of its own: its rule is announced the first time.
  const learnt = new Set()
  function play(tone) {
    now.tone = tone
    const text = { rassurer: t.tea.first, presser: t.slap.rule, taire: t.hush.rule }[tone]
    if (learnt.has(tone)) mood = Math.min(2, mood + 1)
    ui.banner(line(learnt.has(tone) ? t.rules1.known : text, { n: now.name }), t.choices[tone].text, 'rule', 3.4)
    learnt.add(tone)
    s.later(0.3, () => (game = games[tone]()))
  }

  // What the witness lets go, how it ends up in the notebook, and what the next hears.
  function over(score, shut = false) {
    const best = yields[now.temper][now.tone], list = shut ? [] : now.facts.slice(0, Math.min(score, best))
    // Everybody on this bench will be in the street later, and will remember.
    run.manners[now.who] = { tone: now.tone, ok: shut ? -1 : list.length && list.length === Math.min(2, now.facts.length) ? 1 : 0 }
    game = null
    s.hint = null
    ui.show({ gauges: [], prompt: null, clock: null })
    stream.visible = false
    kettle.position.copy(rest)
    kettle.rotation.z = 0
    if (!shut) close()
    now.a.face(front)
    for (const f of list) {
      const clue = f.clue && c.clue(f.clue), words = { n: f.who && name(f.who), i: clue?.name, l: clue?.place.name, h: clue && t.under[clue.heap], v: f.watch && t.watch(f.watch) }
      s.say(now.who, line(now.v.gives) + ' ' + line(now.v.facts[f.kind], words), { mood: 'ruse' })
      o.note(line(t.rows[f.kind], words), 'ok')
      run.told++
      run.facts.push({ ...f })
    }
    if (shut) o.note(line(t.rows.shut, { n: now.name }), 'bad')
    else if (!list.length) s.say({ name: t.notebook }, line(t.nothing, { n: now.name }))
    if (list.length) {
      s.good()
      now.a.gesture(list[0].kind === 'lieu' ? 'montre' : 'donne')
    } else now.a.gesture('non')
    o.then(() => {
      o.rows()
      leave(list.length > 1 ? 'good' : shut || !list.length ? 'bad' : null)
    })
  }
  function leave(news) {
    const from = now, to = crowd[at + 1]
    now.a.walk(gone(at), 1.7)
    if (news === 'good') from.a.gesture('salut')
    mood = news === 'good' ? -1 : news === 'bad' ? 1 : 0
    if (!to || !news) return s.later(0.8, next)
    s.cam(s.spot(0.2, 1.1, 1.9), s.spot(4.2, -1.3, 1.15), 42, 0.7)
    from.a.walk(s.spot(3.6, -0.7), 2.2)
    s.say({ name: t.notebook }, line(t.rumors[news], { a: from.name, b: to.name }))
    to.a.look(s.spot(3.6, -0.7))
    s.later(1.4, () => to.a.mood(news === 'good' ? 'joie' : 'peur'))
    if (at === 0) ui.banner(t.rules1.talk)
    o.then(() => {
      from.a.walk(gone(at), 1.7)
      news === 'bad' && from.tone === 'presser' ? flee(to) : next()
    }, 0.3)
  }
  // Slam the table, and the next one would rather be elsewhere.
  function flee(who) {
    const map = survey(s.floor, s.base, { radius: 24 }), [goal] = map.spots(1, s.dice, { far: [11, 20] })
    if (!goal) return next()
    s.free()
    who.a.walk(goal, 3.4)
    chase = { who, left: 16, goal }
    ui.banner(line(t.rules1.flee, { n: who.name }), t.labels.run)
    s.hint = () => ({ go: chase?.who.a.p, r: 1.1, key: 'flee' })
  }

  function finish() {
    s.hint = null
    if (!run.told) return (ready = { failed: t.failed1 })
    // Everybody has spoken. Nobody has asked the man with the broom.
    sweeps.rounds(null)
    sweeps.man.walk(s.spot(0.5, 1.15), 2.2)
    s.cam(s.spot(-2.3, -0.7, 1.7), s.spot(0.5, 1, 1.15), 42, 1)
    s.later(1.6, () => {
      sweeps.face(facingYaw(sweeps.p, s.hero))
      s.say(cleaner, o.nth(t.hello.all), { mood: 'colère' })
      s.say(cleaner, o.nth(t.hello.feet)[run.feet], { mood: run.feet === 1 || run.feet === 3 ? 'ruse' : 'joie' })
      o.then(() => (ready = { done: true }), 0.4)
    })
  }
  return (dt, time, input) => {
    if (ready) return ready
    sweeps.tick(time)
    loiter(dt)
    shake = Math.max(0, shake - dt * 5)
    // Whatever is on the table jumps with it.
    for (const [i, g] of [table, quarrel, kettle, ...cups.map((x) => x.g)].entries()) {
      g.userData.rest ??= g.position.y
      if (g !== kettle || !game) g.position.y = g.userData.rest + (i ? 0.045 : 0.03) * shake * Math.abs(Math.sin(s.time * 45 + i))
    }
    if (chase) {
      chase.left -= dt
      const { who, left } = chase
      if (near(s.hero, who.a.p) < 1.7 || left <= 0) {
        chase = null
        s.hint = null
        s.say(who.who, left > 0 ? line(t.rumors.caught) : t.rumors.round, { mood: 'peur' })
        who.a.walk(who.a.p, 1)
        o.then(() => {
          s.ctx.place?.(place.x, place.z, s.yaw())
          who.a.drive({ ...s.spot(3.2, -0.4), yaw: front, speed: 0 })
          close()
          next()
        })
      }
      return { target: { name: who.name, x: who.a.p.x, z: who.a.p.z } }
    }
    if (ui.asking && bored >= 0 && now) {
      mime(dt)
      bored += dt
      if (bored > (asking ? 12 : 18) && !nagged) {
        nagged = true
        ui.state.question.text = line(now.v.bored)
        ui.show({})
      }
      if (bored > (asking ? 26 : 38)) {
        ui.dismiss()
        bored = -1
        now.tone = 'taire'
        s.say(now.who, t.leaves, { mood: 'épuisé' })
        over(0, true)
      }
    }
    game?.tick(dt, input)
    if (game) s.hint = () => game?.hint() ?? null
    return { hold: true, text: now ? t.fill(t.labels.person, { n: now.name, a: at + 1, b: crowd.length }) : '' }
  }
})
