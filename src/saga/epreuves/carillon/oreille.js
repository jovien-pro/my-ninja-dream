import { carillon, gap, near, tell, walk } from './jeu.js'
import { beats, cries, intro, knocks, prompts, scenes, seconds, titles, verdicts } from './textes.js'
import { sharp } from './regles.js'

// First phase. On foot: learn that a sound can be outrun, then that two sounds
// can be made to meet, then that a delay can be counted with closed eyes. That
// is when something knocks.
const chance = (off) => ((off < 0 ? verdicts.tot : verdicts.tard) + seconds(off)).toLowerCase()

export function oreille(s) {
  const k = carillon(s, 'oreille', 6), { deal, bells, notes } = k, ring = s.zone({ ...k.stone, y: k.set.y }, 2.1, 0xfff0c8), mark = s.zone({ ...bells[deal.near].spot, y: k.set.y }, 0.9, 0xffb03a)
  const words = (i) => ({ b: bells[i].name, t: beats(k.time(i)) }), start = walk(k.stone, k.set.yaw, -1.4, -2)
  const beside = () => near(s.hero, k.stone) < 2.1, good = (off, most = 0.55) => off !== null && Math.abs(off) <= most
  ring.show(false)
  mark.show(false)
  k.listen = true

  let pressed = false, going = false
  const at = (q, r, name) => {
    going = true
    k.out = { target: { name, x: q.x, z: q.z } }
    return near(s.hero, q) < r
  }
  const reach = (i) => {
    const b = bells[i]
    mark.move({ ...b.spot, y: k.set.y })
    mark.show(true)
    s.ui.show({ prompt: { move: prompts.taper.move, act: 'Frappe ' + b.name } })
    k.hint = () => (near(s.hero, b.spot) > 0.7 ? { go: b.spot, r: 0.5 } : { press: true })
    return () => at(b.spot, 1.5, b.name) && pressed
  }
  const done = () => {
    going = false
    k.out = {}
    k.hint = null
  }
  const score = (off, fine = sharp) => {
    notes.hits++
    if (Math.abs(off) < fine) notes.sharp++
  }

  // Strike, then be at the stone before the sound. tap: also answer it.
  function* race(i, tap) {
    for (;;) {
      yield reach(i)
      const o = k.strike(i)
      let landed = false, hit = null
      mark.show(false)
      ring.show(true)
      k.onLand = (x) => (landed ||= x === o)
      s.ui.show({ prompt: tap ? prompts.taper : { move: 'Cours jusqu’à la pierre' } })
      k.hint = () => (near(s.hero, k.stone) > 1.7 ? { go: k.stone, r: 1.5 } : tap && hit === null ? { due: o.at - s.time } : {})
      yield () => {
        at(k.stone, 2, 'La pierre')
        if (tap && pressed && hit === null && beside()) {
          hit = s.time - o.at
          s.string(165)
          k.verdict(hit)
        }
        return landed && (!tap || hit !== null || s.time > o.at + 0.55)
      }
      done()
      ring.show(false)
      k.onLand = null
      if (!beside()) k.fault('battu')
      else if (tap && hit === null) {
        k.verdict(null)
        k.fault('tapeRien')
      } else if (tap && !good(hit)) k.fault('tapeRate', { g: chance(hit) })
      else {
        score(tap ? hit : 1)
        k.learn(i)
        k.react(tap ? 'tape' : 'mesure', words(i))
        return
      }
      yield 0.4
    }
  }

  // Two bells, one landing. The pair is chosen so that a runner has time to breathe.
  function* meet() {
    const pairs = bells.flatMap((a) => bells.map((b) => ({ a, b, slack: k.time(a.i) - k.time(b.i) - gap(a.spot, b.spot) / 5.4 }))).filter((o) => o.a !== o.b)
    const { a, b } = pairs.filter((o) => o.slack > 0.35).sort((x, y) => x.slack - y.slack)[0] ?? pairs.sort((x, y) => y.slack - x.slack)[0]
    k.rule('un')
    if (k.fresh) k.play(scenes.deux, { a: a.name, b: b.name })
    for (;;) {
      yield reach(a.i)
      const first = k.strike(a.i), ends = []
      k.onLand = (o) => ends.push(o)
      s.ui.show({ prompt: { move: prompts.taper.move, act: 'Frappe ' + b.name + ' au bon moment' } })
      mark.move({ ...b.spot, y: k.set.y })
      k.hint = () => (near(s.hero, b.spot) > 0.6 ? { go: b.spot, r: 0.4 } : { due: first.at - k.time(b.i) - s.time })
      yield () => (at(b.spot, 1.5, b.name) && pressed) || s.time > first.at + 1
      done()
      mark.show(false)
      const second = s.time <= first.at + 1 ? k.strike(b.i) : null
      if (second) yield () => ends.length === 2
      k.onLand = null
      const off = second && second.at - first.at
      k.verdict(off, 0.9)
      if (good(off, 0.9)) {
        score(off, 0.3)
        k.learn(a.i)
        k.learn(b.i)
        yield* k.scene(k.tale('rond'))
        return
      }
      second ? k.fault('unRate', { g: seconds(off) }) : k.fault('unRien')
      yield 0.4
    }
  }

  // Closed eyes, muffled bells: only the drops are left. The last bell is new.
  let veil = 0, drop = null
  const lids = (shut) => s.tween(0.45, (t) => (veil = shut ? t : 1 - t))
  function* blind() {
    const hidden = k.sky.gust || k.sky.drift, q = walk(k.stone, k.set.yaw, -1.7)
    k.rule('yeux')
    k.show('yeux')
    k.view({ from: k.p3(walk(k.stone, k.set.yaw, -4.2, 1.6), 2.5), to: k.p3(walk(k.stone, k.set.yaw, 1), 0.7), fov: 50 })
    k.go('mate', walk(k.stone, k.set.yaw, -1.9, -1.6), 2.5)
    s.ctx.place?.(q.x, q.z, k.set.yaw)
    if (k.fresh) yield* k.scene(k.tale('coton'))
    // What was counted right before a loss does not have to be counted again.
    for (const i of [deal.near, deal.far, deal.third].slice(notes.seen.yeux ?? 0)) {
      const b = bells[i]
      if (i === deal.third && k.fresh) k.play(hidden ? scenes.souffle : scenes.inconnue, words(i))
      yield k.quiet
      for (let tries = 0; ; tries++) {
        lids(true)
        yield 0.9
        const o = k.strike(i, { by: 'mate', mute: true })
        let hit = null
        drop = { start: s.time, b }
        // Counting the drops, or the chalk marks: the number is known before the strike.
        k.hint = () => ({ due: hit === null ? o.at - s.time : 9 })
        yield () => {
          if (pressed && hit === null) {
            hit = s.time - o.at
            s.string(165)
          }
          return hit !== null || s.time > o.at + 1.6
        }
        k.hint = null
        drop.word = k.verdict(hit)
        yield 0.75
        if (i === deal.third && !notes.egg && (good(hit) || tries)) yield* knock()
        lids(false)
        drop = null
        yield 0.45
        if (good(hit)) {
          score(hit)
          k.learn(i)
          if (i !== deal.third) k.react('yeuxBon')
          break
        }
        hit === null ? k.fault('yeuxRien') : k.fault('yeuxRate', { g: chance(hit) })
        // Two misses are enough to have understood: the lesson goes on.
        if (tries) break
      }
      yield () => !k.sounds.length
      notes.seen.yeux = (notes.seen.yeux ?? 0) + 1
    }
    if (!notes.egg) yield* denial()
  }
  // In the dark, with no bell left to ring.
  function* knock() {
    yield 0.5
    drop.word = cries.toc
    k.knock()
    yield 1.5
  }
  function* denial() {
    k.wobble = 0.3
    k.view({ from: k.p3(walk(k.stone, k.set.yaw, -3, 2.4), 2), to: k.p3(k.stone, 0.75), fov: 40 }, 0.6)
    yield 0.3
    yield* k.scene(k.tale('pierre'))
    yield* k.scene(k.voice.toc)
    notes.egg = yield* k.choose('mamie', knocks, 'tu')
    yield* k.scene(knocks.effets[notes.egg])
  }

  function* arrival() {
    const visit = intro[Math.min(k.been, 2)], b = bells[deal.far]
    k.view(k.set.view, 0)
    yield 0.6
    k.play(visit.avant)
    yield 0.8
    k.strike(deal.far)
    yield 2.2
    k.view({ from: k.p3({ x: b.x + (k.stone.x - b.x) * 1.2, z: b.z + (k.stone.z - b.z) * 1.2 }, 3.6), to: k.p3({ x: (b.x + k.stone.x) / 2, z: (b.z + k.stone.z) / 2 }, 0.8), fov: 52 }, 1.6)
    k.play([...visit.route, ['mate', k.voice.arrive, 'doute']])
    yield () => !k.sounds.length
    yield k.quiet
    k.view({ from: k.p3(walk(k.stone, k.set.yaw, -3, 2.4), 2), to: k.p3(k.stone, 0.75), fov: 40 }, 1.2)
    yield* k.scene(visit.table, k.voice)
    // The rest is said while you are already on your way.
    k.play([['mate', k.voice.veut]])
    s.free()
  }

  const play = tell((function* () {
    s.ctx.place?.(start.x, start.z, k.set.yaw)
    if (!notes.seen.oreille) {
      notes.seen.oreille = 1
      yield* arrival()
    }
    yield* k.story([
      ['pres', function* () {
        k.rule('lent')
        if (k.fresh) k.play(k.tale('pari'), words(deal.near))
        yield* race(deal.near, false)
      }],
      ['fond', function* () {
        k.rule('tape')
        if (k.fresh) k.play(scenes.fond)
        yield* race(deal.far, true)
        if (!notes.seen.sieste) {
          notes.seen.sieste = 1
          yield* k.scene(k.tale('sieste'))
        }
      }],
      ['ensemble', function* () {
        yield* k.twist()
        yield* meet()
      }],
      ['yeux', blind],
      ['cordes', function* () {
        k.listen = false
        k.toBoard()
        k.rule('cordes')
        k.show(k.sky.pull ? 'mouille' : 'cordes')
        k.title = titles.essai
        k.help = true
        if (k.fresh) yield* k.scene(scenes.cordes)
        yield* k.until([deal.near, deal.far, deal.third].map((i) => ({ bells: [i], gap: 2.6 })), { window: 0.55, title: titles.essai })
        yield 0.5
      }],
    ])
  })())

  return {
    k,
    tick(dt, time, c) {
      pressed = c.pressed
      k.step(dt, c)
      k.nag(dt, going)
      const age = drop ? time - drop.start : 0
      k.lane.veil(veil, drop ? { ...drop.b, drops: Math.min(8, Math.floor(age)), part: age % 1, word: drop.word } : {})
      if (k.failed) return { failed: k.failed }
      const over = play(dt)
      return k.failed ? { failed: k.failed } : { ...k.out, done: over }
    },
  }
}
