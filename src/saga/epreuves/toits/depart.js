// First phase. The rival is still explaining the rules when they bolt.
import { open } from './commun.js'
import { gap, lanternRace } from './parcours.js'
import { racer } from './rival.js'
import { dangers } from './dangers.js'
import { along } from '../action/streets.js'
import { cart } from '../action/props.js'
import { beacon, build, circle, crowd, F, kit, lanternRow, weather, gold, teal, coral, snow } from './scene.js'

export function start(ctx) {
  const c = open(ctx, 'depart'), { st, rule, land, map, luck, memo, T } = c
  const from = map.nearest(c.start.x, c.start.z, 1) ?? { ...c.start }
  const stops = lanternRace(land, from, luck, rule), n = stops.length
  let shown = n - 1
  const fx = kit(st), row = lanternRow(st, stops, rule), light = beacon(st), mark = circle(st.root, { ...stops[0], r: 2.4 })
  const danger = dangers(c, fx), air = weather(st, rule.twist)
  Object.assign(memo, { first: 0, lanterns: n, high: stops.filter((s) => s.high).length, slid: 0 })

  // The start: the rival ahead, Mémé Fusae with her bag, and the neighbours.
  const ahead = along(stops[0].path).at(3.4)
  const end = stops[n - 2], bag = stops[n - 1]
  const rival = st.person(c.who, { x: ahead.x, z: ahead.z, yaw: ahead.yaw + Math.PI }), seat = { ...bag, yaw: Math.atan2(bag.x - c.start.x, bag.z - c.start.z) }, beside = map.nearest(bag.x + 1.3 * Math.cos(seat.yaw), bag.z - 1.3 * Math.sin(seat.yaw), 0.5) ?? seat, lady = st.person(c.lady, { x: beside.x, y: beside.y, z: beside.z, yaw: seat.yaw })
  const ringOf = (p, r, count) => Array.from({ length: count }, (_, i) => {
    const a = (i / count) * 6.283, d = r + (i % 3) * 0.75, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d
    return map.open(x, z) && Math.abs(map.height(x, z) - p.y) < 1.5 && gap({ x, z }, end.path.at(-2) ?? p) > 3.5 ? { x, z, y: map.height(x, z), yaw: a } : null
  }).filter(Boolean)
  const people = crowd(st, [...ringOf(end, 4.6, 34), ...ringOf(from, 5.4, 16)])

  // Forks. Two gates each, red and white, turned towards whoever arrives.
  const forks = stops.filter((s) => s.kind === 'lie' || s.kind === 'truth').map((s, f) => {
    const before = stops[s.i - 1]
    for (const [p, color] of [[s.red, 0xa8352a], [s.white, 0xe6dcc6]]) build(st.root, st.mat, { ...p, yaw: Math.atan2(p.x - before.x, p.z - before.z) }, (b) => F.gate(b, color))
    const red = beacon(st, coral), white = beacon(st, snow)
    red.move(s.red)
    white.move(s.white)
    red.show(false)
    white.show(false)
    return { s, f, red, white, door: null, open: false, faked: false, told: false, burnt: false }
  })
  const forkAt = (k) => forks.find((o) => o.s.i === k)

  row.place(n - 1, { ...bag, y: bag.y - 60 })
  // The race is over, except that it is not.
  function reveal() {
    if (shown === n) return
    shown = n
    row.place(n - 1, bag)
    build(st.root, st.mat, { ...lady.p, x: lady.p.x + 0.9 * Math.cos(seat.yaw + 1), z: lady.p.z - 0.9 * Math.sin(seat.yaw + 1), yaw: seat.yaw }, F.gong)
    fx.rings.ring(bag, 9, gold, 1.2)
    lady.gesture('non')
    c.tell([['rival', T.last.more], ['meme', T.last.bag]], { urgent: true })
  }
  let i = 0, held = 0, playing = false, ending = 0, count = null, mute = 2, talkAt = 8, posed = false
  let theft = null, spill = null
  const rung = Array(n).fill(null), rungAt = Array(n).fill(-99), say = (list, o) => c.tell(list, o)

  const race = racer(c, rival, stops, {
    head: (k) => k <= 2 || (rule.blind && k <= i),
    onStop(k) {
      if (rung[k]) return
      rung[k] = 'rival'
      rungAt[k] = st.clock
      row.light(k, coral, 2)
      st.bell(277 + k * 14)
      if (k === n - 2) {
        people.cheer(1)
        st.after(0.7, reveal)
      }
      if (k === n - 1) {
        count = rule.count
        people.cheer(1)
        say([['rival', T.last.count]], { urgent: true })
      } else if (k > 3 && mute <= 0 && c.remark('rival', T.theyRang, { every: 24 })) mute = 5
    },
    before(k, s) {
      if (k === 2 && i <= 2) return steal(s)
      const f = forkAt(k)
      if (!f) return false
      // A rival who arrives second at the fork must prove their own shortcut.
      if (s.kind === 'lie' && f.open && !f.burnt) {
        race.hijack()
        race.run(s.astray, () => {
          flour(rival.p)
          rival.gesture('non')
          say([['rival', T.fork.avoided], ['meme', T.fork.flour]])
          st.after(2.6, () => race.run(land.route(s.fake, s), () => {
            rung[k] ??= 'rival'
            race.resume(k + 1)
          }))
        })
        return true
      }
      return false
    },
  })

  // The moved lantern: they wait for the player to be close, then leave with it.
  function steal(s) {
    race.hijack()
    theft = { s, step: 'go', t: 0 }
    race.run(s.path, () => theft && Object.assign(theft, { step: 'wait', t: 0 }))
    return true
  }
  function stealing(dt) {
    if (!theft) return
    const { s } = theft, p = rival.p
    theft.t += dt
    if (theft.step === 'go' || theft.step === 'wait') {
      if (i > 2) return finish('late')
      if (theft.step === 'wait' && theft.t > 0.3 && (gap(c.h, s) < 25 || theft.t > 12)) {
        Object.assign(theft, { step: 'lift', t: 0 })
        say([['rival', T.moved.take]], { urgent: true })
        fx.dust.spray(s, { count: 16 })
      }
    } else if (theft.step === 'lift' && theft.t > 0.4) {
      Object.assign(theft, { step: 'run', t: 0 })
      s.path = s.moved.path
      s.line = along(s.path)
      rival.follow(s.path, 11, () => {
        row.place(2, s.moved)
        rung[2] = 'rival'
        row.light(2, coral, 2)
        st.bell(300)
        say([['rival', T.moved.planted], ['hero', T.moved.hero], ['rival', T.moved.answer]])
        finish('planted')
      })
    } else if (theft?.step === 'run') {
      // A lantern is heavy: the start is brilliant, the rest less so.
      rival.pace(Math.max(8.4, 12 - theft.t * 1.1) - 0.7 * rule.ease)
      row.place(2, { x: p.x, y: p.y, z: p.z }, { lift: 0.72, tilt: 0.34 * Math.sin(theft.t * 9), yaw: rival.yaw })
      if (theft.t > 1.1 && gap(c.h, p) < 2 && Math.abs(c.h.y - p.y) < 2.6) {
        rival.stop()
        row.place(2, { x: p.x, y: map.open(p.x, p.z) ? map.height(p.x, p.z) : p.y, z: p.z })
        fx.dust.spray(p, { count: 24, color: 0xffc070, power: 1.5 })
        say([['rival', T.moved.dropped]], { urgent: true })
        memo.caught = true
        finish('dropped')
        ringing()
      }
    }
    function finish(why) {
      theft = null
      if (why === 'planted') race.resume(3)
      else st.after(why === 'dropped' ? 1.4 : 0.1, () => race.resume(3))
    }
  }
  // Barrels: announced by a lie, like everything else.
  function spilling(dt) {
    const s = stops[5]
    if (i !== 5 || spill?.over) return
    if (!spill) {
      const here = s.line.project(c.h)
      if (here.s < 9 || here.gap > 9) return
      const top = Math.min(s.line.length - 2, here.s + 44), p = s.line.at(top)
      const wagon = cart(st.root, st.mat, { x: p.x, y: map.height(p.x, p.z) || s.y, z: p.z }, p.yaw + Math.PI)
      wagon.root.rotation.x = -0.42
      spill = { hits: danger.counts.hits, over: false }
      danger.barrels(s.path, { from: top, waves: 3, each: rule.ease ? 4 : 5, speed: 8.6 - rule.ease })
      say([['rival', T.barrels.warn]], { urgent: true })
      fx.rings.ring(p, 7, 0xffc070)
      st.bell(110)
    }
  }
  function flour(p) {
    fx.dust.spray({ ...p, y: p.y + 1 }, { count: 90, color: 0xfffaf0, size: 0.17, speed: 4.6, up: 4, fall: 3, life: 1.7, spread: 0.9 })
    fx.rings.ring(p, 6, 0xffffff, 0.8)
    st.bell(131)
  }
  function forking() {
    const f = forkAt(i)
    for (const o of forks) {
      const live = o === f && !o.open
      o.red.show(live && !o.door)
      o.white.show(live && !o.door)
    }
    if (!f || f.open) return null
    const { s } = f, lie = s.kind === 'lie'
    if (!f.told) {
      f.told = true
      say([['rival', lie ? T.fork.lie : T.fork.truth]], { urgent: true })
      if (gap(rival.p, c.h) < 12) rival.gesture('montre')
    }
    if (!f.door) {
      const door = gap(c.h, s.red) < 2.9 ? 'red' : gap(c.h, s.white) < 2.9 ? 'white' : null
      if (!door) return { aim: c.aim('red', s.red), key: lie ? 'lie' : 'truth' }
      f.door = door
      st.bell(392)
      if (s[door] === s.honest) {
        f.open = true
        memo.forks = (memo.forks ?? 0) + 1
        if (!lie) say([['rival', T.fork.trusted]])
        return null
      }
      row.fake(f.f, s.fake)
    }
    mark.move(s.fake)
    if (hold(s.fake, 0.9)) {
      f.open = f.burnt = true
      row.fake(f.f, s.fake, false)
      flour(s.fake)
      c.knock(1.2)
      say(lie ? [['rival', T.fork.trapped], ['rival', T.fork.lesson]] : [['rival', T.fork.doubted], ['meme', T.fork.flour]], { urgent: true })
      return null
    }
    return { aim: c.aim('fake', s.fake), at: s.fake, key: 'fake' }
  }

  let dt = 0, input = {}
  // Standing in the ring, or the action key. `held` empties when one leaves.
  function hold(p, seconds, presses = 1) {
    // An awning or a bridge over the lantern is close enough.
    const up = c.h.y - p.y, inside = gap(c.h, p) < 2.4 && up > -2.6 && up < 7
    if (inside && input.act) held += seconds / presses
    held = inside && c.h.pace < 1.4 ? held + dt : Math.max(0, held - dt * 1.5)
    mark.fill(held / seconds)
    return inside && held >= seconds - 1e-6
  }
  function reach(s) {
    if (s.high && gap(c.h, s.high) < 2.7 && Math.abs(c.h.y - s.high.y) < 2) return true
    const p = s.high ? s : row.at(s.i)
    if (rule.rush && !s.high && c.h.pace > rule.rush && gap(c.h, p) < 2.1 && Math.abs(c.h.y - p.y) < 2) {
      row.blow(s.i)
      fx.dust.spray(p, { count: 46, color: 0xe08a34, speed: 7, up: 6, fall: 5, life: 1.3, size: 0.12 })
      memo.rushed = (memo.rushed ?? 0) + 1
      return true
    }
    if (!hold(p, s.high ? rule.rope : rule.ring, s.high ? 2 : 1)) return false
    memo.least = Math.min(memo.least ?? 9, held)
    return true
  }
  function ringing() {
    const s = stops[i], won = !rung[i] || st.clock - rungAt[i] < rule.grace, p = s.high ?? row.at(i)
    rung[i] ??= 'hero'
    if (won) memo.first++
    row.light(i, won ? teal : gold, won ? 2.6 : 2)
    row.blow(i)
    fx.rings.ring(p, 5, won ? teal : gold)
    fx.dust.spray({ ...p, y: p.y + 1.6 }, { count: 18, color: won ? teal : gold, power: 2, speed: 3, up: 4 })
    st.bell(311 + i * 24)
    if (spill && i === 5) {
      spill.over = true
      if (danger.counts.hits === spill.hits) say([['rival', T.barrels.clean]])
    }
    race.vain.reward(5)
    i++
    held = 0
    if (i === n) {
      ending = 2.6
      people.cheer(1)
      say([['rival', count === null ? T.last.won : T.last.lost]], { urgent: true })
      race.hijack()
      rival.face(c.h)
      memo.led = count === null
    } else if (i === n - 1) {
      people.cheer(1)
      reveal()
    } else if (i === n - 2) say([['rival', T.last.near]])
    else if (won && i > 1 && mute <= 0 && c.remark('rival', T.youRang, { every: 15 })) mute = 5
  }

  // Wheels under the lanterns, when it blows: still for a while, then away.
  const rails = rule.slide ? stops.map((s) => {
    if (s.high || s.kind === 'moved' || s.kind === 'bag') return null
    let best = null, far = 1.5
    for (let a = 0; a < 6.2; a += 0.785) for (const r of [rule.slide, rule.slide * 0.6]) {
      const q = { x: s.x + Math.sin(a) * r, z: s.z + Math.cos(a) * r }
      if (r > far && map.clear(s, q, 1)) {
        far = r
        best = q
      }
    }
    return best
  }) : null
  function blowing(time) {
    if (!rails) return
    const t = time % 5.4, k = t < 3.3 ? 0 : t < 4.2 ? (t - 3.3) / 0.9 : 1, turn = Math.floor(time / 5.4) % 2, e = k * k * (3 - 2 * k), u = turn ? 1 - e : e
    if (air) air.gust = k > 0 && k < 1 ? 2.6 : 0.7
    for (let j = Math.max(0, i - 1); j < Math.min(n, i + 2); j++) {
      const q = rails[j], s = stops[j]
      if (q && j === i && k > 0 && k < 1) memo.slid += dt
      if (q) row.place(j, { x: s.x + (q.x - s.x) * u, z: s.z + (q.z - s.z) * u, y: s.y }, { tilt: k > 0 && k < 1 ? 0.16 * Math.sin(time * 17) : 0 })
    }
  }
  function chatter(delta) {
    mute -= delta
    if (mute > 0 || c.talking || theft || count !== null) return
    talkAt -= delta
    // A question needs time for its answer: never right before a fork or a lantern.
    const rules = T.rules[memo.chapter ?? 0]
    if (talkAt <= 0 && rules && (rules.length < 2 || (!forkAt(i) && !forkAt(i + 1) && i !== 5 && i < n - 1 && gap(c.h, stops[i].high ?? row.at(i)) > 24))) {
      say(rules)
      memo.chapter = (memo.chapter ?? 0) + 1
      talkAt = 11
      mute = 6
      return
    }
    const lines = c.idle > 4 ? T.slow : race.posing && !posed ? T.posing : c.h.roof ? T.onRoof : c.h.jumps > 14 ? T.hopping : race.lead > 15 ? T.ahead : race.lead < -9 ? T.behind : T.habits[ctx.options?.rival]
    posed = race.posing
    if (lines && c.remark('rival', lines, { every: lines === T.slow || lines === T.posing ? 11 : 26 })) {
      mute = 7
      c.h.jumps = 0
      if (lines === T.posing) rival.gesture('salut')
    }
  }

  function go() {
    if (playing) return
    playing = true
    race.start()
    if (rule.twist && !c.tries) st.after(2.5, () => say([['rival', T.sky[rule.twist]]]))
  }
  c.carry(rival)
  const second = c.tries > 0, face = { toward: c.start }
  lady.face(rival.p)
  st.film(second ? [c.look(rival.p, { ...face, back: 5, seconds: 3, who: 'x', start: () => say([['rival', T.start.again]], { urgent: true }) })] : [
    c.look(rival.p, { ...face, back: 5.4, up: 1.9, seconds: 3.6, start: () => say([['rival', T.start.rules]], { urgent: true }) }),
    c.look(lady.p, { toward: rival.p, back: 4, up: 1.7, seconds: 2.1, start: () => say([['meme', T.start.gong]], { urgent: true }) }),
    c.look(rival.p, { ...face, back: 3.4, up: 1.6, side: 0.5, seconds: 3.3, fov: 38, start: () => say([['rival', T.start.third]], { urgent: true }) }),
    { ...c.look(rival.p, { ...face, back: 7, up: 3.4, drift: 0.2, seconds: 2.2, fov: 58 }), start() { go(); fx.dust.spray(rival.p, { count: 34 }); say([['rival', T.start.later]], { urgent: true }) } },
  ], go)

  return {
    update(delta, time, keys = {}) {
      dt = delta
      input = keys
      const film = c.update(dt, time, input)
      mark.update(dt, time)
      if (film) return film
      race.update(dt, i)
      if (ending) {
        light.show(false)
        mark.show(false)
        return (ending -= dt) <= 0 ? c.win() : c.out({ key: 'rung', meter: 1 })
      }
      stealing(dt)
      spilling(dt)
      blowing(time)
      danger.update(dt, time, { road: stops[i]?.path, spot: stops[i] && (stops[i].high ? stops[i] : row.at(i)) })
      chatter(dt)
      const crossing = forking()
      let s = stops[i]
      if (!crossing && !c.stunned && !(theft?.step === 'run' || theft?.step === 'lift') && reach(s)) {
        ringing()
        s = stops[i]
        if (!s) return c.out({ meter: 1 })
      }
      if (count !== null) {
        const half = count > rule.count / 2
        count -= dt
        if (half && count <= rule.count / 2) say([['rival', T.last.slowly]])
        if (count <= 0) return c.lose()
      }
      const p = crossing ? crossing.at ?? null : s.high ? s : row.at(i), fog = rule.blind && !crossing && p && gap(c.h, p) > rule.blind && race.at === i
      memo.fog = (memo.fog ?? 0) + (fog ? dt : 0)
      light.show(!!p && !fog)
      mark.show(!!p && !fog)
      if (p) {
        light.move(s.high && !crossing ? s.high : p)
        mark.move(p)
        if (!crossing && !rung[i]) row.light(i, gold, 1.8 + 0.5 * Math.sin(time * 6))
      }
      const carried = theft?.step === 'run' || theft?.step === 'lift'
      return c.out({
        target: crossing?.aim ?? (carried ? c.aim('stolen', rival.p) : fog ? c.aim('voice', rival.p) : c.aim(i === n - 1 ? 'bag' : 'lantern', p, { i: i + 1 })),
        key: crossing?.key ?? (count !== null ? 'counts' : carried ? 'stolen' : rule.rush && !s.high ? 'rush' : fog ? 'fog' : 'ring'),
        vars: { i: i + 1, of: shown, n: count !== null ? Math.ceil(count) : memo.first },
        meter: i / n, score: memo.first,
      })
    },
    clear: c.clear,
    // For the test bench only.
    get debug() { return { stops, race, danger, rung, count, i } },
  }
}
