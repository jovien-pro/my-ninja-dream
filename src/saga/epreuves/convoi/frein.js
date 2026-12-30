import { build, draw, kit } from './outils.js'
import { convoy } from './attelage.js'
import { crowd } from './decor.js'
import { birds, surprises, towers } from './attirail.js'
import { along, beside, flat, park, tour } from './rues.js'
import { spot } from './embuches.js'
import { obstacles, reach } from './obstacles.js'
import { wedding } from './noce.js'
import { braking, course, dragged, finish, medals, runaway } from './regles.js'

// Phase 3. The brake is gone. Two laps of the district in front of a cart that
// will not stop, then a wedding with a cake in the middle of the street.
const cues = { gens: 'go', barils: 'rush', barriere: 'hold', zele: 'go', mamie: 'walk', vitre: 'jump', rocher: 'rush', toile: 'go', farine: 'rush', filet: 'hold' }

export function frein(ctx) {
  const k = kit(ctx, 'frein'), { st, c, rule, words, run } = k
  const known = k.home(c.stop, 30), h0 = st.hero()
  k.open(known, h0)
  const start = known ?? park(k.map, h0)
  c.stop = { x: start.x, z: start.z, y: k.ground(start.x, start.z, start.y), yaw: start.yaw }
  if (!k.tries) {
    c.loaded = Math.max(3, c.crates)
    c.final = false
  }
  if (!c.final) c.hits = 0
  const allowed = rule.hits + (c.allies.paves ? 1 : 0)
  // The same streets at every try, this one is learnt. Unless one of them was a wall.
  if (!k.memory.tour || [...k.memory.tour.loop, ...k.memory.tour.end].some(k.walled)) k.memory.tour = tour(k.map, c.stop, c.stop.yaw, k.luck, { doubt: k.doubt })
  const { loop, end } = k.memory.tour
  const lap = along(loop).length, way = along([...loop, ...loop.slice(1), ...end.slice(1)]), from = 2 * lap
  const again = c.final, begin = again ? Math.max(0, from - 26) : 0
  const v = convoy(k, c.stop, again ? Math.max(1, c.crates) : c.loaded)
  v.way = way
  v.s = begin
  // The road may leave sideways, or straight away from a house: the cart starts as it
  // stood, or in the nearest direction where all of it is in the street.
  const here = k.on(way.at(begin + 0.01), c.stop.y), past = begin ? way.at(Math.max(0, begin - 7)) : null
  const straight = past ? Math.atan2(past.x - here.x, past.z - here.z) : c.stop.yaw
  const stand = Array.from({ length: 24 }, (_, i) => ({ x: here.x, y: here.y, z: here.z, yaw: straight + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 12, off: Math.ceil(i / 2) }))
  const cost = (q) => v.walled(q) * 5 + q.off
  v.set(stand.reduce((a, b) => (cost(b) < cost(a) ? b : a)))
  v.riding = true
  v.lever.visible = false
  v.driver = k.actor('driver', { ...v.front, yaw: v.yaw })
  const scout = k.actor('scout', { ...v.front, yaw: v.yaw })
  if (k.tries || flat(h0, v.p) > 30) {
    const q = way.at(begin + 7)
    st.place(q.x, q.z, q.yaw)
  }
  // The brake that stayed in his hand.
  const stick = k.put({}, (b) => b.place(0, 0, 0, [0.4, 0, 1.2], (q) => draw.brake(q)))
  let general = null
  if (c.allies.oies) {
    general = k.put({ x: 0.3, y: 0.92, z: 1.05 }, birds[k.props.bird].boss)
    v.tail.root.add(general)
    general.scale.setScalar(birds[k.props.bird].size)
  }
  const track = obstacles(k, way, again ? [] : course(lap, rule).map((o) => ({ ...o })))
  let feast = null, slowed = 0, clock = 0, state = again ? 'last' : 'ride', now = null, best = null, lapSaid = false, lastSaid = again, geese = null, extra = 0, alarm = 0
  const ring = k.ring({ ...v.front }, 2, 0xffb35c)
  ring.off()

  const crash = (o) => {
    o.failed = true
    c.hits++
    slowed = 2.6
    v.shake = 3
    if (v.count() > 1) {
      const lost = v.drop()
      if (lost) st.after(1.6, () => lost.state === 'ground' && v.lose(lost))
    }
    o.hit?.()
    k.fx.spray(v.front, { count: 36, color: 0xb98a55, speed: 8, up: 6, size: 0.12 })
    k.waves.ring(v.p, 7, 0xff8a6a, 0.6)
    st.bell(87)
    st.burst(v.p)
    k.shout('driver', words.hit)
  }
  // ---- Two laps.
  function ride(dt, time, input, h) {
    const progress = v.s / from
    v.goal = runaway(progress, rule, { slowed, time: clock }) * Math.min(1, 0.35 + clock / 9)
    slowed = Math.max(0, slowed - dt)
    v.shake = Math.max(v.shake, 0.25 + 0.4 * progress)
    if (Math.random() < dt * v.speed) k.fx.spray({ ...v.near(Math.random() < 0.5 ? 1 : -1, -0.3), y: v.p.y }, { count: 3, color: 0xcbb489, speed: 2.5, up: 2, size: 0.1, life: 0.6 })
    track.update(dt, time, v.s)
    if (!lapSaid && v.s > lap - 6) {
      lapSaid = true
      k.scene(words.lap, { now: true })
      st.bell(523)
      k.waves.ring(v.p, 12, 0xffe2a0, 0.9)
    }
    if (!lastSaid && v.s > from - 52) {
      lastSaid = true
      k.scene([words.last[0], c.allies.noce ? ['scout', words.toldYou] : words.last[1]], { now: true })
    }
    let goal = null
    for (const o of track.list) {
      if (o.cleared || o.failed) continue
      if (o.gap > reach) break
      if (v.s >= o.s - 3 && o.gap > -6) {
        if (o.free) o.cleared = true
        else crash(o)
        continue
      }
      if (o.on && o.try(dt, input, h)) {
        o.cleared = true
        o.good?.(h)
        k.waves.ring(o.p, 3.5, 0x9fe08a, 0.45)
        c.cleared = (c.cleared ?? 0) + 1
        continue
      }
      if (!goal && !o.free) goal = o
    }
    if (c.hits > allowed) return k.fail('crash')
    if (v.s >= from - 20) {
      state = 'last'
      return last(dt, time, input, h)
    }
    if (goal !== best) {
      best = goal
      if (goal) announce(goal)
    }
    if (!k.talking) k.luck.chance(0.8) ? k.tell('driver', words.ride, { every: 6 }) : k.tell('box', words.report, { every: 17 })
    if (h && way.project && Math.floor(clock) !== Math.floor(clock - dt) && flat(h, v.p) > 9) {
      // Behind the cart is the one place where nobody is of any use.
      const back = beside({ ...v.back, yaw: v.tailYaw }, 0, -3)
      if (flat(h, back) < flat(h, v.front) && !k.talking) k.tell('driver', words.front, { every: 11 })
    }
    // Fair warning: the last seconds before a crash are heard and read.
    const close = goal && goal.gap < 3 + v.speed * 2.2
    if (close && (alarm -= dt) <= 0) {
      alarm = 0.45
      st.bell(880)
    }
    const n = 1 + (v.s > lap), text = goal ? (close ? words.text.near + ' ' : '') + words.text[goal.kind] : words.text.clear
    ring[goal ? 'on' : 'off']()
    if (goal) {
      ring.to({ x: goal.p.x, y: goal.y, z: goal.p.z })
      ring.fill(goal.fill ?? 0)
    }
    // In the mist one has to run ahead to learn what is there.
    const seen = goal && flat(h, goal.p) < rule.sight, ahead = way.at(Math.min(from, v.s + 24))
    const target = goal && seen ? spot(words.spot[goal.kind], goal.p) : spot(words.spot.ahead, goal ? goal.q : ahead)
    if (!seen) ring.off()
    return { text: seen || !goal ? text : words.text.lap.replace('{n}', String(n)), target, cue: goal && seen ? cues[goal.kind] : 'run', meter: progress, gap: goal ? goal.s - v.s : 99, lap: n }
  }
  const told = new Set()
  function announce(o) {
    const w = words[o.kind], line = o.kind === 'mamie' ? w.rule[o.lap] : w.rule
    if (o.kind !== 'mamie' && told.has(o.kind)) return
    told.add(o.kind)
    k.shout(o.kind === 'mamie' || o.kind === 'barriere' || o.kind === 'zele' ? 'scout' : 'driver', [k.lines(o.kind === 'mamie' || o.kind === 'barriere' || o.kind === 'zele' ? 'scout' : 'driver', line)], { rule: true })
  }

  // ---- The last road.
  let brakes = 0, own = 0, ended = 0, shown = null, nerve = 0, side = null
  // However many friends turn up, the last brake is always pulled by the player.
  const pulled = () => (own ? brakes : Math.min(brakes, rule.need - 1))
  function last(dt, time, input, h) {
    if (!feast) {
      c.final = true
      ring.off()
      track.guard.p?.clear()
      if (track.lady.p) track.lady.p.follow(k.map.path(track.lady.p.p, end[end.length - 1]), 3)
      feast = wedding(k, v, way, from)
      st.bell(659)
      if (c.allies.oies) geese = { pack: crowd(st.root, st.mat, 9, birds[k.props.bird].one), at: feast.brakes[2].s + 3, seed: 0 }
    }
    track.update(dt, time, v.s)
    feast.update(dt, time)
    const need = rule.need, left = feast.stopAt - v.s
    slowed = Math.max(0, slowed - dt)
    // Willing helpers, met on the road this morning.
    if (geese) flock(dt, time)
    if (c.allies.noce && !(extra & 2) && left < 13) {
      extra |= 2
      brakes++
      feast.retreat()
      k.shout('aunt', [k.lines('aunt', words.brake.noce)])
      st.bell(440)
    }
    let goal = null
    for (const o of feast.brakes) {
      if (!o.ready && v.s < o.s - 1) {
        if (o.try(dt, input, h)) {
          o.ready = true
          o.ring.off()
          o.on?.()
          st.bell(740)
          k.waves.ring(o.p, 3.4, 0x9fe08a, 0.45)
        } else goal ??= o
      }
      if (!o.used && v.s >= o.s - 0.6) {
        o.ring.off()
        if (!o.ready || o.skipped) {
          o.skipped = true
          continue
        }
        o.used = true
        brakes++
        own++
        c.brakes = brakes
        v.shake = 2.4
        o.use()
        k.shout(o.voice ?? 'driver', [k.lines(o.voice ?? 'driver', o.good)], { rule: true })
        k.fx.spray(v.near(1), { count: 40, color: 0xffb35c, power: 2.4, speed: 6, up: 3, size: 0.05 })
        k.fx.spray(v.near(-1), { count: 40, color: 0xffb35c, power: 2.4, speed: 6, up: 3, size: 0.05 })
      }
    }
    const enough = pulled() >= need
    // After a cake in the face the cart starts here, from a standstill.
    v.goal = v.s < from ? Math.max(3, Math.min(v.goal, 5.6 * rule.roll)) : dragged(rule, pulled())
    if (enough || (ended && !shown)) v.goal = Math.min(v.goal, braking(left) + 0.12)
    v.shake = Math.max(v.shake, enough ? 0.3 : 0.6)
    if (v.speed > 1 && Math.random() < dt * 9) k.fx.spray(v.near(Math.random() < 0.5 ? 1 : -1, -0.3), { count: 5, color: 0xffb35c, power: 2.2, speed: 4, up: 2, size: 0.045, life: 0.5 })

    if (goal !== best) {
      best = goal
      if (goal) {
        goal.ring.on()
        k.shout(goal.voice ?? 'scout', [k.lines(goal.voice ?? 'scout', goal.rule)], { rule: true })
      }
    }
    if (goal) goal.ring.fill(goal.fill ?? 0)
    // No brake left to pull: only somebody in the way, or nothing at all.
    if (!goal) {
      ring.on()
      ring.to(feast.stand)
      if (!shown && left < 16) {
        shown = 'nerve'
        if (enough) k.scene(words.nerve, { now: true, fresh: true })
      }
    }
    if (enough && left < 0.35) return arrive(k.close(h, feast.stand, 2.1))
    if (!enough && left < 0) return smash(dt)
    const text = goal ? goal.text() : enough || left > 12 ? words.text.nerve : words.text.final
    // Whoever stands there has the cart in their back, and so has the camera. The last
    // metres are seen from the side: the cart, the cake, and who is between the two.
    nerve = !goal && left < 14 && k.close(h, feast.stand, 2.1) ? nerve + dt : 0
    side = nerve > 0.4 ? side ?? k.lens(feast.stand, v.yaw + 2.1, 6.8, 2.7, 1.2) : null
    const mid = (n) => feast.stand[n] + (v.front[n] - feast.stand[n]) * 0.4, view = side && { from: side.from, to: { x: mid('x'), y: feast.stand.y + 1.2, z: mid('z') }, fov: 52 }
    return { text, target: goal ? spot(goal.name(), goal.p) : spot(words.spot.nerve, feast.stand), cue: goal ? cues[goal.kind] : 'stand', meter: Math.min(1, pulled() / need), brakes: pulled(), view }
  }
  function flock(dt, time) {
    const g = geese, on = v.s > g.at
    if (on && !(extra & 1)) {
      extra |= 1
      brakes++
      k.shout('driver', [k.lines('driver', words.brake.oies)])
      st.bell(330)
      v.shake = 2
    }
    for (let i = 0; i < 9; i++) {
      const s = i % 2 ? 1 : -1, q = beside({ x: v.p.x, z: v.p.z, yaw: v.yaw }, s * (1.3 + 0.35 * (i % 3)), 1.6 - i * 0.55 - (on ? 0 : Math.min(30, (g.at - v.s) * 0.9)))
      if (!on && !k.map.open(q.x, q.z)) {
        g.pack.gone(i)
        continue
      }
      g.pack.put(i, { x: q.x, z: q.z, y: k.ground(q.x, q.z, v.p.y) + 0.25 * Math.abs(Math.sin(time * 12 + i)), yaw: v.yaw + (on ? s * 1.2 : 0), pitch: on ? -0.35 + 0.3 * Math.sin(time * 14 + i) : 0, roll: 0.2 * Math.sin(time * 12 + i) })
    }
  }
  // ---- Not enough brakes. The cake learns to fly.
  function smash(dt) {
    if (!ended) {
      ended = 0.001
      feast.mood = 'joy'
      feast.fall(5, 8)
      feast.table.visible = false
      k.fx.spray({ ...feast.feast, y: feast.feast.y + 1 }, { count: 120, color: towers[k.props.tower].crumb, speed: 11, up: 9, size: 0.2, life: 1.5 })
      k.waves.ring(feast.feast, 14, 0xffd9c0, 0.9)
      st.bell(65)
      st.burst(v.p)
      v.shake = 4
      k.shout('aunt', [k.lines('aunt', words.end.tier[0])])
    }
    v.goal = 0
    if ((ended += dt) > 1.9) return k.fail('cake')
    return { text: words.text.final, cue: 'watch' }
  }
  // ---- Stopped. Then the longest silence of the day.
  function arrive(brave) {
    const r = finish({ brakes: pulled(), brave, need: rule.need })
    c.cake = r.cake
    c.crates = v.count()
    v.way = null
    v.speed = 0
    v.shake = 0
    state = 'end'
    ring.off()
    k.scene([], { fresh: true })
    epilogue(brave)
    return { hold: true }
  }
  function epilogue(brave) {
    feast.furl()
    const top = () => ({ x: v.lead.root.position.x, y: v.lead.root.position.y + 1.62, z: v.lead.root.position.z })
    const F = feast.feast, cakeTop = { x: F.x, y: F.y + 1.5, z: F.z }, [groom, bride, aunt] = feast.cast
    const grade = medals({ convoi: c, failures: run.failures ?? 0 })
    let clerk = null, spare = null, mate = null, open = 0
    st.add({ update(dt, time) {
      v.lid.rotation.x += ((open ? 1.9 : 0) - v.lid.rotation.x) * (1 - Math.exp(-dt * 9))
      feast.update(dt, time)
      if (!clerk) return
      const q = top()
      clerk.rise = Math.min(1, clerk.rise + dt * 1.8)
      const yaw = v.yaw + (clerk.turned ? 0 : 0.6)
      if (clerk.g) {
        // An animal, or less: it pops up, looks around, and has nothing to add.
        clerk.g.position.set(q.x, q.y - 0.75 + 0.7 * clerk.rise + 0.03 * Math.abs(Math.sin(time * 5)), q.z)
        clerk.g.rotation.set(0, yaw + 0.35 * Math.sin(time * 1.7), 0.06 * Math.sin(time * 5))
      } else k.seat(clerk, { x: q.x, y: q.y - 1.1 + 0.75 * clerk.rise, z: q.z }, yaw, 0)
      if (spare) {
        spare.position.set(q.x + 0.42 * Math.cos(v.yaw), q.y + 0.75, q.z - 0.42 * Math.sin(v.yaw))
        spare.rotation.y = time * 0.8
        mate?.position.set(spare.position.x, spare.position.y + 0.1, spare.position.z)
        mate?.rotation.set(0, v.yaw + 0.5, 0.05 * Math.sin(time * 2))
      }
    } })
    // The glaziers catch up, on the side the family has left free.
    const left = [-1, 1].find((s) => [1.7, 2.5].every((r, i) => k.clear(beside(F, s * r, -2.9 - i * 0.5), F.y))) ?? -1
    const crew = track.glaziers.p ?? ['zenta', 'sota'].map((who) => k.actor(who, k.on(beside(F, left * 2, -3), F.y)))
    crew.forEach((p, i) => {
      p.put(k.free(k.on(beside(F, left * (1.7 + i * 0.8), -2.9 - i * 0.5), F.y), [...v.room(), ...(i ? [{ ...crew[0].p, r: 0.8 }] : [])]))
      p.face(v.p)
    })
    // Whoever speaks is the one we look at, from the front. Nobody in sight: the lid.
    const ride = v.yaw + Math.PI, seat = { x: F.x, y: F.y, z: F.z }
    const faces = {
      driver: [v.driver, ride - 0.5, 3.8, 1.8, 1.2], scout: [scout, ride + 0.9, 3.4, 1.5, 1],
      aunt: [aunt, v.yaw - 0.5, 4.2, 1.9, 1.35], bride: [bride, v.yaw + 1.1, 4.2, 1.9, 1.35], groom: [groom, v.yaw - 1.1, 4.2, 1.9, 1.35],
      zenta: [crew[0], v.yaw, 4.4, 1.8, 1.4], sota: [crew[1], v.yaw, 3.6, 1.7, 1.4],
      ...Object.fromEntries(Object.entries(v.party).map(([role, p], i) => [role, [p, ride - 0.9 + i * 1.8, 3.4, 1.5, 1]])),
    }
    const lid = () => k.lens(top(), ride + 0.5, 4.4, 1.7, 0.7)
    const see = (entry, who) => () => {
      const face = faces[k.lines(who, entry)[0][0]]
      return face ? k.lens({ ...face[0].p }, ...face.slice(1), [seat]) : lid()
    }
    k.film([
      { frame: () => k.lens(cakeTop, v.yaw + 1.9, 9, 4, 0.4), seconds: 2.6, fov: 50, ...k.shot(words.end.breath, 'folk') },
      { frame: () => k.lens(top(), v.yaw + 2.4, 4, 1.5, 0.2), seconds: 2.1, fov: 36, ...k.shot(words.end.sneeze, 'box'), start() {
        open = 1
        k.fx.spray(top(), { count: 40, color: 0xe6d3a8, speed: 6, up: 5, size: 0.07 })
        st.bell(988)
        st.after(0.4, () => { open = 0 })
        // One storey for the sneeze, another for the missing nerve.
        st.after(0.9, () => {
          feast.fall(brave ? 1 : 2, 3)
          st.bell(196)
        })
      } },
      { frame: see(words.end.tier[brave ? 0 : 1], 'aunt'), seconds: 3.2, fov: 40, ...k.shot(words.end.tier[brave ? 0 : 1], 'aunt') },
      { frame: lid, seconds: 3.4, fov: 38, ...k.shot(words.end.out[0], 'clerk'), start() {
        open = 1
        clerk = k.props.surprise ? { g: k.put({ ...top(), yaw: v.yaw }, surprises[k.props.surprise]) } : k.actor('clerk', { ...top(), yaw: v.yaw })
        clerk.rise = 0
        st.bell(784)
        k.fx.spray(top(), { count: 30, color: 0xf2e6c8, speed: 4, up: 5, size: 0.06 })
      } },
      { frame: see(words.end.out[1], 'driver'), seconds: 2.2, fov: 36, ...k.shot(words.end.out[1]) },
      { frame: lid, seconds: 4.6, fov: 32, ...k.shot(words.end.spare, 'clerk'), start() {
        clerk.turned = true
        spare = build(st.root, st.mat, top(), (b) => draw.brake(b, true))
        if (k.props.mate) mate = build(st.root, st.mat, top(), surprises[k.props.mate])
      } },
      { frame: see(words.end.report[grade - 1], 'clerk'), rise: 0.7, seconds: 4, fov: 42, ...k.shot(words.end.report[grade - 1], 'clerk'), start() {
        feast.mood = 'joy'
        for (let i = 0; i < 6; i++) st.after(i * 0.28, () => k.fx.spray({ ...F, y: F.y + 3 }, { count: 26, color: [0xf2c14e, 0xe0563a, 0x8fd0ff, 0xf0b6d8][i % 4], power: 1.8, speed: 8, up: 5, life: 1.6, fall: 5, spread: 2 }))
      } },
      { frame: see(words.end.bowls[0], 'clerk'), seconds: 5, fov: 30, ...k.shot(words.end.bowls[0], 'clerk'), start() { feast.mood = 'calm' } },
      { frame: see(words.end.bowls[1], 'driver'), rise: 0.35, seconds: 3.4, fov: 32, ...k.shot(words.end.bowls[1]) },
      { frame: see(words.end.glass[0], 'zenta'), seconds: 2.6, fov: 46, ...k.shot(words.end.glass[0], 'zenta'), start() {
        st.bell(1568)
        st.after(0.12, () => st.bell(2093))
        st.after(0.26, () => st.bell(1760))
        k.fx.spray({ ...crew[0].p, y: crew[0].p.y + 0.4 }, { count: 40, color: 0xcdeef5, power: 1.7, speed: 5, up: 4, size: 0.06 })
      } },
      { frame: see(words.end.glass[1], 'sota'), seconds: 2.6, fov: 34, ...k.shot(words.end.glass[1], 'sota') },
    ], () => { now = 'done' })
  }

  // ---- Opening.
  const A = () => k.lens(v.p, v.yaw + Math.PI + 0.6, 7, 3, 1.5)
  const eye = k.on(way.at(begin + 1.5), v.p.y), eye2 = k.on(way.at(begin + 4), v.p.y), street = k.on(way.at(begin + 24), v.p.y)
  let kanta = null
  if (k.tries) k.film([{ frame: A, seconds: 3.8, fov: 46, ...k.shot(k.next(again ? words.refinal : words.reroll)) }], () => {})
  else {
    // He overtakes whoever walks behind, on the side where there is room.
    const tail = { x: v.back.x, z: v.back.z, yaw: v.tailYaw }, s = [2.1, -2.1].find((r) => k.clear(beside(tail, r, -1), v.back.y)) ?? 0
    const goal = s ? k.on(beside(tail, s, -1), v.back.y) : v.rear(-1.4), far = [-9, -6, -3].map((a) => beside(tail, s, a)).find((p) => k.map.clear(p, goal))
    kanta = k.actor('kanta', { ...k.on(far ?? goal, v.back.y), yaw: v.yaw })
    const gear = k.wear(kanta, (b) => b.place(0.3, 1.5, -0.3, [0, 0.4, 0.5], (g) => draw.brake(g)))
    k.scene([], { fresh: true })
    k.film([
      { frame: A, seconds: 3, fov: 44, ...k.shot(words.roll[0]) },
      { frame: () => k.lens(goal, v.yaw + Math.PI + (s < 0 ? 0.6 : -0.6), 4.6, 1.9, 1.35), seconds: 3.1, fov: 48, ...k.shot(words.roll[1], 'kanta'), start() { kanta.follow([goal], 5.5) } },
      { frame: () => k.lens({ ...v.driver.p }, v.yaw + Math.PI - 0.4, 4.4, 2, 1.3), rise: 0.8, seconds: 3.4, fov: 38, ...k.shot(words.roll[2]), start() { v.goal = 0.6 } },
      { from: { ...eye, y: eye.y + 3 }, from2: { ...eye2, y: eye2.y + 2.3 }, to: { ...street, y: street.y + 1 }, seconds: 2.8, fov: 58, ...k.shot(words.ahead, 'scout'), start() {
        // Already in front, back to us, the whole street ahead: that is the job.
        const q = way.at(begin + 9)
        st.place(q.x, q.z, q.yaw)
        v.goal = 1.2
      } },
    ], () => {
      kanta.follow(k.map.path(kanta.p, k.map.all()[Math.min(400, k.map.size - 1)]), 6)
      st.after(9, () => {
        st.drop(gear)
        gear.g.visible = false
        kanta.clear()
      })
    })
  }

  return {
    update(dt, time, input = {}) {
      const film = st.update(dt, time, input), h = st.hero()
      k.tick(dt)
      v.shake = Math.max(0, v.shake - dt * 3)
      if (film && v.way && state !== 'end') v.goal = Math.min(v.goal, 1.2)
      v.tick(dt)
      const tail = v.tail.root, yaw = v.tailYaw
      k.seat(scout, { x: tail.position.x - 0.3 * Math.cos(yaw), y: tail.position.y + 0.93, z: tail.position.z + 0.3 * Math.sin(yaw) }, v.yaw, 0)
      const d = v.driver.p
      stick.position.set(d.x + 0.4 * Math.cos(v.yaw), d.y + 1.75 + 0.06 * Math.sin(time * 9), d.z - 0.4 * Math.sin(v.yaw))
      stick.rotation.y = v.yaw
      if (now === 'done') return { done: true, score: c.crates }
      if (film) {
        if (state === 'ride') track.update(dt, time, v.s)
        return { ...film, score: v.count() }
      }
      clock += dt
      const s = (state === 'ride' ? ride : state === 'last' ? last : () => ({ hold: true }))(dt, time, input, h)
      return s.failed ? s : { ...s, score: v.count() }
    },
    clear: st.clear,
  }
}
