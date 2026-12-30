import { build, draw, kit } from './outils.js'
import { convoy } from './attelage.js'
import { crossing, flat, park, road } from './rues.js'
import { embuches, heaps, leaning, spot } from './embuches.js'
import { load } from './regles.js'

// Phase 1. Three crossings, four possible troubles, and a third sign too good
// to be true. The wheel leaves at the end of it.
const pairs = [['linge', 'oies'], ['paves', 'noce'], ['piege', 'piege']]

export function route(ctx) {
  const k = kit(ctx, 'route'), { st, c, rule, words } = k
  c.home ??= { ...st.hero() }
  if (k.tries) {
    Object.assign(c, { crates: load, roads: [], allies: {}, stop: null })
    st.place(c.home.x, c.home.z, c.home.yaw)
  }
  k.open(c.home)
  const base = park(k.map, c.home), v = convoy(k, base)
  v.driver = k.actor('driver', { ...v.front, yaw: v.yaw })
  const scout = k.actor('scout', { ...v.spot(1.9, 0), yaw: v.yaw }), seen = [{ x: v.p.x, z: v.p.z }]
  let now = null, idle = 0, spent = 0, bored = 0, quietFor = 6

  // ---- A crossing: two signs, and the first one the hero stands by is taken.
  function fork(i) {
    // The streets are read again at every crossing: walls that were far away
    // when the journey began have their real shape by now.
    if (i) k.open({ ...v.front })
    const roads = i < 2 ? crossing(k.map, v.front, v.yaw, k.luck, { seen }) : twins()
    const options = roads.map((r, j) => {
      const rough = i > 1 || j === 0, at = k.on(r.sign, v.front.y), post = k.on({ ...side(r.sign, 1.7) }, at.y)
      // The board faces those who arrive.
      const board = k.put({ ...post, yaw: Math.atan2(post.x - v.front.x, post.z - v.front.z) + Math.PI }, (b) => draw.sign(b, i > 1 ? 0x2f6f9f : rough ? 0xb23a2e : 0x2f6f9f, i < 2 && rough))
      return { kind: pairs[i][j], road: r, at, board, stay: 0, inside: k.close(st.hero(), at, 2.6), ring: k.ring(at, 2.1, i > 1 || !rough ? 0x7fc4ff : 0xff8a6a) }
    })
    if (i) k.scene([...k.lines('driver', words.fork[i]), ...(i > 1 ? words.paint : [])], { tag: 'fork' })
    const name = (o, j) => (i > 1 ? words.spot.twin : j ? words.spot.blue : words.spot.red)
    idle = spent = bored = 0
    now = (dt, time, input, h) => {
      for (const o of options) {
        o.stay = k.close(h, o.at, 2.2) ? o.stay + dt : 0
        if (!o.stay) o.inside = false
        // Whoever was already standing there has not chosen yet.
        const need = o.inside ? 3.5 : 0.75
        o.ring.fill(o.stay / need)
        if (o.stay > need || (o.stay && input.act)) {
          for (const e of options) e.ring.off()
          c.roads.push(o.kind)
          st.bell(520)
          k.forget('fork')
          if (i < 2) k.scene(k.lines('driver', words.pick[o.kind]), { now: true })
          return leg(o, i)
        }
      }
      if (!k.talking && spent > 9) k.tell('driver', words.hesitate, { every: 9 })
      const list = options.map((o, j) => ({ ...spot(name(o, j), o.at), kind: o.kind })), near = list.reduce((a, b) => (flat(h, b) < flat(h, a) ? b : a))
      return { stop: true, text: i > 1 ? words.text.twins : words.text.fork, target: near, choices: list, cue: 'choose' }
    }
  }
  const side = (q, r) => ({ x: q.x + r * Math.cos(q.yaw), z: q.z - r * Math.sin(q.yaw) })
  // The third crossing: whichever sign one believes, it is the same street.
  function twins() {
    const points = road(k.map, v.front, v.yaw, k.luck, [26, 40], seen)
    const roads = crossing(k.map, v.front, v.yaw, k.luck, { short: [24, 36], long: [28, 44], seen })
    return points.length > 1 || roads[0].points.length > 1 ? roads : [{ points, sign: v.front }, { points, sign: v.front }]
  }

  // ---- The road itself, with its trouble and what the twist adds.
  function leg(o, i) {
    v.follow(o.road.points)
    for (let s = 6; s < v.length; s += 5) seen.push(v.way.at(s))
    const trouble = o.kind === 'piege' ? trap() : embuches[o.kind](k, v)
    // What this day has of its own, once the wheels turn and it matters. It is a
    // rule like the one of the trouble: small talk waits.
    if (!i) k.scene(k.lines('driver', words.twist[k.twist]), { now: true })
    const stones = rule.rubble ? heaps(k, v, rule.rubble) : null
    const wind = rule.gust && !trouble.leans ? leaning(k, v) : null
    const leash = Math.min(trouble.leash, rule.leash < 11 ? rule.leash + (trouble.leash > 11 ? 4 : 0) : trouble.leash)
    const pushed = rule.push ? k.ring(v.rear(), 1.9, 0xffd27a) : null
    let gust = rule.gust, clock = 0, away = false
    idle = spent = bored = 0
    c.legs ??= []
    const log = { kind: o.kind, length: v.length, seconds: 0, moving: 0, leash }
    c.legs.push(log)
    now = (dt, time, input, h) => {
      clock += dt
      log.seconds += dt
      const t = trouble.update(dt, time, input, h) ?? {}, heap = stones?.update(dt, input, h)
      let pace = rule.pace * (trouble.pace ?? 1)
      // The sand: twice the pace for whoever goes behind and pushes.
      let pushing = false
      if (pushed) {
        const q = v.rear()
        pushed.to(q)
        pushing = k.close(h, q, 2.7) || k.close(h, v.back, 2.4)
        pushed.fill(pushing ? 1 : 0)
        if (pushing) pace *= rule.push
        k.tell('driver', words.push, { every: 13 })
      }
      if (wind) {
        if ((gust -= dt) <= 0 && v.speed > 0.5) {
          gust = rule.gust
          wind.kick(k.luck.chance(0.5) ? 1 : -1)
          c.gusts = (c.gusts ?? 0) + 1
        }
        wind.update(dt, h)
      }
      const gap = Math.min(flat(h, v.p), flat(h, v.front), flat(h, v.back)), far = gap > leash * (away ? 0.7 : 1) && t.cue !== 'walk'
      away = far
      const stop = t.stop || heap?.stop
      v.goal = far || stop ? 0 : pace
      if (v.speed > 0.4) log.moving += dt
      if (far && !stop) k.tell('driver', words.far, { every: 10 })
      fallen()
      if (v.left < 0.6 && !t.stop) {
        trouble.done?.()
        v.way = null
        v.lean = 0
        return o.kind === 'piege' ? snap() : fork(i + 1)
      }
      // No small talk on the last steps before the breakdown: the film cuts it.
      if (!k.talking && (o.kind !== 'piege' || v.left > 14) && (quietFor -= dt) <= 0) {
        quietFor = k.luck.range(1.5, 4)
        if (k.luck.chance(0.22)) {
          if (k.tell('box', words.box, { every: 20 }) && !k.talking && k.luck.chance(0.7)) k.scene(k.lines('driver', k.next(words.wood)))
        } else k.tell('driver', words.idle, { every: 4 })
      }
      const crate = v.crates.find((q) => q.state === 'ground' && !q.fly)
      const ask = heap && (heap.stop || !t.target) ? heap : wind?.lean ? { text: words.text.lean, target: wind.target, cue: 'side' } : t
      if (k.hands) return { stop: far || stop, text: rule.slick ? words.text.slick : words.text.carry, target: spot(words.spot.cart, v.p), cue: 'go' }
      if (crate && !ask.stop && !['jump', 'side', 'freeze', 'gong', 'dance'].includes(ask.cue)) return { stop: far || stop, text: words.text.crate, target: spot(words.spot.crate, crate.p), cue: 'go' }
      const ahead = v.way.at(Math.min(v.length, v.s + 3))
      if (far) return { stop: true, text: words.text.far, target: spot(words.spot.cart, v.front), cue: 'follow' }
      // Never send anyone further than the leash allows: wait for the cart.
      if ((ask.cue === 'jump' || (ask === heap && !ask.stop)) && flat(ask.target, v.front) > leash - 1.5) return { stop, text: words.text.follow, target: spot(words.spot.cart, ahead), cue: 'follow', meter: v.s / v.length }
      const back = pushed && !ask.target ? spot(words.spot.tail, v.rear()) : null
      return {
        text: back ? words.text.push : ask.text, target: ask.target ?? back ?? spot(words.spot.cart, ahead), cue: back ? 'push' : ask.cue ?? 'follow', now: ask.now,
        meter: ask.meter ?? t.meter ?? v.s / v.length, stop: far || stop,
      }
    }
  }
  // A crate on the ground is lost once the convoy has left it behind.
  let onGround = 0
  function fallen() {
    const list = v.crates.filter((q) => q.state === 'ground')
    if (list.length > onGround && !k.talking) k.tell('driver', words.ground, { every: 5 })
    onGround = list.length
    for (const q of list) if (!q.fly && flat(q.p, v.back) > 30 + k.tries * 8 && flat(q.p, st.hero()) > 12) {
      v.lose(q)
      k.shout('driver', words.behind)
    }
  }
  // Nothing happens, and that is the trouble.
  function trap() {
    k.scene(words.trap)
    let creaks = 0
    const spy = k.actor('spy', k.on(v.way.at(v.length), v.p.y))
    k.wear(spy, draw.bag)
    spy.face(v.p)
    st.after(6, () => {
      const run = road(k.map, spy.p, v.yaw, k.luck, [14, 40])
      run.length > 1 ? spy.follow(run, 6.5, () => spy.show(false)) : spy.show(false)
    })
    return {
      leash: 11, pace: 0.86,
      update() {
        const u = v.s / v.length
        if (creaks < 2 && (u > 0.86 + creaks * 0.09 || (u > 0.5 + creaks * 0.2 && !k.talking))) {
          st.bell(880 - creaks * 180)
          v.shake = 0.7 + creaks
          // Too close to the breakdown, the sentence would be cut by the film.
          if (v.length - v.s > 9 && !k.talking) k.scene(k.lines('driver', words.creak[creaks]), { now: true })
          creaks++
          k.fx.spray({ ...v.near(1.05), y: v.p.y + 0.4 }, { count: 10 + creaks * 10, color: 0xffc36a, power: 2.2, speed: 4, up: 3, size: 0.045 })
        }
        return { text: words.text.trap, cue: 'follow', meter: u }
      },
    }
  }
  // ---- The wheel leaves.
  function snap() {
    v.broken = 1
    v.shake = 2.5
    v.pulling = true
    const wheel = v.lead.wheels[1], p = v.near(1.1)
    wheel.visible = false
    const loose = build(st.root, st.mat, { ...p, y: p.y + 0.6, yaw: v.yaw }, k.shapes.wheel)
    k.fx.spray(p, { count: 60, color: 0xb98a55, speed: 7, up: 6, size: 0.12, life: 1.1 })
    k.fx.spray(p, { count: 40, color: 0xffc36a, power: 2.4, speed: 6, up: 4, size: 0.05 })
    k.waves.ring(p, 8, 0xffd9a0, 0.8)
    st.bell(82)
    let t = 0
    st.add({ update(dt) {
      t += dt
      const go = 1.4 * t + 2.3 * t * t
      loose.position.set(p.x - Math.sin(v.yaw) * go, p.y + 0.6 + 0.35 * Math.abs(Math.sin(t * 6)) * Math.exp(-t * 0.5), p.z - Math.cos(v.yaw) * go)
      loose.rotation.order = 'YXZ'
      loose.rotation.x = -go / 0.6
      if (!k.map.open(loose.position.x, loose.position.z)) loose.visible = false
    } })
    // The crates jump, look at the void, and come back.
    v.crates.forEach((o, i) => {
      if (o.state !== 'cart') return
      const y = o.mesh.position.y
      let a = -i * 0.05
      st.add({ update(dt) {
        a += dt
        if (o.state === 'cart') o.mesh.position.y = y + (a > 0 && a < 0.6 ? 2.6 * a * (0.6 - a) * 4 : 0)
      } })
    })
    c.crates = Math.max(rule.keep, v.count() + v.crates.filter((o) => o.state === 'ground' || o.state === 'hero').length)
    c.stop = { x: v.front.x, z: v.front.z, y: v.front.y, yaw: v.yaw }
    k.scene([], { fresh: true })
    k.makeRoom(v)
    now = () => ({ stop: true })
    k.film([
      { frame: () => k.lens(v.p, v.yaw + 2.5, 7, 2.6, 0.7), seconds: 2.8, fov: 50, ...k.shot(words.creak[2]) },
      // Not a word: only the face of somebody who has just understood.
      { frame: () => k.lens(v.front, v.yaw + Math.PI - 0.5, 4.4, 1.8, 1.3), rise: 0.4, seconds: 3, fov: 40 },
    ], () => { now = () => ({ done: true }) })
  }

  // The scout walks on the right, on the left where a wall takes the right, and
  // behind where both are taken.
  let flank = 1, glance = 0
  function escort(dt) {
    if ((glance -= dt) <= 0) {
      glance = 0.25
      flank = [flank, 1, -1].find((s) => s && k.clear(v.near(1.9 * s, -0.6), v.p.y, 0.3)) ?? 0
    }
    const q = flank ? v.near(1.9 * flank, -0.6) : v.rear(-1.2), { p } = scout, ease = flat(p, q) > 14 ? 1 : 1 - Math.exp(-dt * 6)
    k.seat(scout, k.on({ x: p.x + (q.x - p.x) * ease, z: p.z + (q.z - p.z) * ease }, v.p.y), v.yaw, v.speed)
  }

  // ---- Opening film
  if (k.tries) k.film([{ frame: () => k.lens(v.p, v.yaw + 2.6, 9, 3.4), seconds: 4, ...k.shot(k.next(words.restart)) }], () => fork(0))
  else {
    k.film([
      { frame: () => k.lens(v.p, v.yaw + Math.PI + 0.5, 12, 5.5), rise: -2.2, seconds: 4.6, fov: 48, ...k.shot(words.start[0]) },
      { frame: () => k.lens(v.front, v.yaw + Math.PI, 5, 2, 1.45), seconds: 4, fov: 40, ...k.shot(words.start[1]) },
      { frame() {
        const p = v.party[k.lines('scout', words.start[2])[0][0]] ?? scout
        return k.lens({ ...p.p }, v.yaw + Math.PI + 0.6, 4.6, 1.9, 1.3)
      }, seconds: 3.4, fov: 38, ...k.shot(words.start[2], 'scout') },
    ], () => {
      fork(0)
      k.scene(k.lines('driver', words.start[3]))
      k.scene(k.lines('driver', words.fork[0]), { tag: 'fork' })
    })
  }

  return {
    update(dt, time, input = {}) {
      const film = st.update(dt, time, input), h = st.hero()
      k.tick(dt)
      v.shake = Math.max(0, v.shake - dt * 3)
      if (!v.way) v.goal = 0
      v.tick(dt)
      escort(dt)
      if (film) return { ...film, score: v.count() }
      const s = now?.(dt, time, input, h) ?? {}
      if (s.done) return { done: true, score: c.crates }
      // Patience: the driver forgives those who move, not those who sleep.
      spent += dt
      if (v.speed > 0.2 && !s.stop) idle = Math.max(0, idle - dt * 2)
      else idle = Math.max(0, idle + (h.speed > 1 || ['freeze', 'gong', 'dance'].includes(s.cue) ? -dt : dt))
      if (idle > rule.patience * (0.35 + bored * 0.25) && bored < 3) k.shout('driver', [words.bored[bored++]])
      if (s.cue === 'choose' && spent > rule.patience * 3) return k.fail('choose')
      if (idle > rule.patience || spent > rule.patience * 5) return k.fail('wait')
      if (v.kept() < rule.keep) return k.fail('crates')
      return { ...s, score: v.count() }
    },
    clear: st.clear,
  }
}
