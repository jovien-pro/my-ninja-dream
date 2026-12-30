import { build, draw, kit, shapes } from './outils.js'
import { convoy } from './attelage.js'
import { along, beside, flat, park, road } from './rues.js'
import { band } from './voleurs.js'
import { spot } from './embuches.js'
import { beats, heave } from './regles.js'
import { crowd } from './decor.js'
import { birds } from './attirail.js'

// The lever: every way the plank may stick out, the plainest first.
const planks = [2.98, 2.5, 2.05].flatMap((l) => [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, 2].map((a) => ({ a, l })))
const end = (a, l) => [1.35 + l * Math.cos(a), 1.25 + l * Math.sin(a)]
const axles = [-0.35, 1, -1.7, -3]
// Room to work: beside the hub, and at the end of a plank. The survey counts in
// squares of two metres, and rock walls only take their real shape close by.
const roomy = (k) => (p) => k.stand(p) && axles.some((a) => k.stand(beside(p, 1.95, a))) && planks.some((o) => k.stand(beside(p, ...end(o.a, o.l)), 0.8, 5))

// Phase 2. One wheel left, the worst corner of town, and burglars who read.
export function panne(ctx) {
  const k = kit(ctx, 'panne'), { st, c, rule, words } = k
  const known = k.home(c.stop, 26), h0 = st.hero()
  k.open(known, h0)
  const fits = roomy(k), stop = known && fits(known) ? known : park(k.map, known ?? h0, fits)
  c.stop = { ...stop, y: k.ground(stop.x, stop.z, stop.y) }
  if (!k.tries) c.saved = Math.max(4, c.crates)
  c.innocents = k.tries ? c.innocents : 0
  const v = convoy(k, c.stop, c.saved)
  v.broken = 1
  v.pulling = false
  v.hoist = 1
  v.gather()
  const gap = v.lead.wheels[1]
  gap.visible = false
  if (k.tries || flat(v.p, h0) > 26) {
    const q = v.near(3.4, 2), s = k.clear(q, v.p.y) ? q : k.map.nearest(q.x, q.z) ?? q
    st.place(s.x, s.z, v.yaw)
  }
  const away = k.map.from(c.stop)
  const driver = (v.driver = k.actor('driver', { ...v.near(1.9, 0.6), yaw: v.yaw }))
  const work = v.spot(1.85, 0.9), scout = k.actor('scout', { ...v.spot(-1.9, -3, work), yaw: v.yaw })
  driver.put(work)
  driver.face(v.p)
  const gang = band(k, v, c.stop)
  let general = null
  if (c.allies.oies) {
    general = k.put({ x: 0.3, y: 0.92, z: 1.05 }, birds[k.props.bird].boss)
    v.tail.root.add(general)
  }

  let now = null, hold = 0, clock = 0, next = 45, waves = 0, warned = false, puff = 0
  // Beside the axle, or a step before or after it where a wall is too close.
  const axle = () => axles.map((a) => v.near(1.95, a)).find((q) => k.clear(q, v.p.y)) ?? v.near(1.95, -0.35)
  const hub = k.ring(axle(), 1.75, 0x8fe0a0)
  hub.off()

  // ---- The wheel has gone for a walk.
  const loose = build(st.root, st.mat, { ...v.near(1.1), yaw: v.yaw }, shapes.wheel)
  loose.rotation.order = 'YXZ'
  const { screens } = k
  k.screens = () => (loose.visible ? [...screens(), { x: loose.position.x, y: loose.position.y - 0.6, z: loose.position.z, r: 0.6, tall: 1.3 }] : screens())
  let way = road(k.map, v.front, v.yaw, k.luck, [58, 92])
  if (way.length < 2) way = k.map.path(v.front, k.map.all().reduce((a, b) => (away(b.x, b.z) < 80 && away(b.x, b.z) > away(a.x, a.z) ? b : a)))
  if (way.length < 2) way = [{ ...v.front }, { x: v.front.x + 0.1, z: v.front.z + 5 }]
  const lane = along(way), wheel = { s: 0, v: 10.5, state: 'roll', p: { ...v.front }, fall: 0, film: null }
  const greeter = k.actor('walker', k.on({ ...lane.at(lane.length * 0.6 + 1) }, v.p.y))
  greeter.face(v.p)
  gang.friend(greeter)
  let greeted = false
  function rolling(dt) {
    // Walls that were far away take their real shape while one runs: the wheel
    // stops against them, or slips back into the street if it was already lying there.
    const w = wheel, walled = (s) => { const q = lane.at(s); return st.floor(q.x, q.z, w.p.y) - w.p.y > 2.5 }
    if (w.state === 'roll') {
      // In front of the camera it first makes up its mind, then gathers speed.
      const { film: f } = w, pace = f ? (30 / f.seconds) * Math.min(1, (f.t += dt) / f.seconds) ** 0.6 : (w.v = Math.max(6 - rule.ease * 0.5, w.v - dt * 0.55))
      const s = Math.min(f ? 19 : Infinity, lane.length, w.s + pace * dt)
      if (s > 14 && walled(s)) w.state = 'fall'
      else w.s = s
      const q = lane.at(w.s), a = Math.atan2(Math.sin(q.yaw - loose.rotation.y), Math.cos(q.yaw - loose.rotation.y))
      Object.assign(w.p, { x: q.x, z: q.z, y: k.ground(q.x, q.z, w.p.y) })
      loose.rotation.y += a * (1 - Math.exp(-dt * 9))
      loose.rotation.x -= (pace * dt) / 0.6
      loose.rotation.z = -0.5 * Math.max(-0.7, Math.min(0.7, a)) + 0.06 * Math.sin(st.clock * 5)
      loose.position.set(q.x, w.p.y + 0.6 + 0.12 * Math.abs(Math.sin(w.s * 0.9)), q.z)
      if (w.s >= lane.length) w.state = 'fall'
    } else if (w.state === 'fall') {
      w.fall = Math.min(1, w.fall + dt * 0.8)
      const e = w.fall * w.fall
      if (w.s > 14 && walled(w.s)) {
        const q = lane.at((w.s -= dt * 8))
        Object.assign(w.p, { x: q.x, z: q.z })
        loose.position.x = q.x
        loose.position.z = q.z
      }
      loose.rotation.z = 1.5 * e + 0.16 * Math.sin(w.fall * 26) * (1 - w.fall)
      loose.position.y = w.p.y + 0.6 - 0.48 * e
    } else if (w.state === 'hero') {
      const h = st.hero()
      loose.position.set(h.x, h.y + 2, h.z)
      loose.rotation.set(0, h.yaw, 1.45)
    } else if (w.state === 'hub') {
      const q = v.near(1.55, -0.32 + 0.9 * (1 - v.lift))
      loose.position.set(q.x, q.y + 0.6, q.z)
      loose.rotation.set(-0.2 * Math.sin(st.clock * 3) * (hub.root.visible ? 1 : 0), v.yaw, -0.1 * (1 - hold))
    }
  }
  function chase(dt, time, input, h) {
    // By now the street around has its real height.
    if (clock <= dt) hub.to(axle())
    k.tell('scout', words.wheel, { every: 9 })
    if (!greeted && flat(wheel.p, greeter.p) < 5) {
      greeted = true
      greeter.gesture('salut')
      k.shout('walker', words.greet)
    }
    // At any height: nobody argues with a wheel about a kerb.
    if (k.close(h, wheel.p, 2, 20)) {
      c.chase = { caught: wheel.state === 'roll', seconds: clock }
      wheel.state = 'hero'
      k.take(wheel)
      st.bell(523)
      k.waves.ring(wheel.p, 3, 0xffe2a0, 0.5)
      k.fx.spray(wheel.p, { count: 20, color: 0xcbb489, speed: 4, up: 3 })
      k.scene(k.lines('driver', words.caught), { now: true })
      now = bring
    }
    return { text: words.text.wheel, target: spot(words.spot.wheel, wheel.p), cue: 'catch', meter: wheel.s / lane.length }
  }
  function bring(dt, time, input, h) {
    if (k.close(h, hub.p, 2.4)) {
      k.release()
      wheel.state = 'hub'
      hub.on()
      k.scene(k.lines('driver', words.hold), { now: true })
      next = clock + 3
      now = holding
      return holding(dt, time, input, h)
    }
    const land = k.slips(wheel, dt)
    if (land) {
      Object.assign(wheel, { state: 'fall', fall: 0, s: 0, p: land })
      loose.position.set(land.x, land.y + 0.6, land.z)
      now = chase
    }
    return { text: rule.slick ? words.text.soaked : words.text.bring, target: spot(words.spot.hub, hub.p), cue: 'go' }
  }

  // ---- Thieves, whenever the plan or the clock says so.
  function raid() {
    if (clock < next || waves > 6) return
    if (!warned) {
      // Somebody always sees them first: a goose if there is one, a bell anyway.
      warned = true
      st.bell(175)
      if (general) {
        puff = 1
        k.shout('driver', words.swell)
      } else if (waves) k.shout('scout', [words.wave[Math.min(2, waves)]])
      else k.scene([...k.lines('chief', words.band), ...k.lines('scout', words.wave[0])], { now: true })
    }
    if (clock < next + (general ? 4 : 1.6)) return
    warned = false
    const first = !waves
    waves++
    next = clock + 34 + rule.ease * 5
    if (general && first) k.scene([...k.lines('chief', words.band), ...k.lines('scout', words.wave[0])], { now: true })
    gang.wave((first ? 2 : 3) + rule.extra - (rule.ease > 1 ? 1 : 0))
    if (waves === 2) st.after(2.2, () => gang.help(3.4))
  }
  // What matters more than the wheel right now.
  function alarm() {
    const t = gang.prey, crate = v.crates.find((o) => o.state === 'ground' && !o.fly)
    if (k.hands && k.hands !== wheel) return { text: rule.slick ? words.text.slick : words.text.carry, target: spot(words.spot.cart, v.p), cue: 'go' }
    if (t && (t.crate || flat(t.p.p, v.p) < 19)) return { text: words.text.thieves, target: spot(words.spot.thief, t.p.p), cue: 'catch' }
    if (crate) return { text: words.text.crate, target: spot(words.spot.crate, crate.p), cue: 'go' }
    return null
  }

  // ---- Holding the wheel while the driver hits his thumb.
  let pinned = false, knock = 0, slipping = 0
  function holding(dt, time, input, h) {
    raid()
    const inside = k.close(h, hub.p, 1.9) && h.speed < 7, goal = pinned ? 1 : 0.5
    const helpers = gang.list.filter((t) => t.state === 'help').length
    if (inside && !v.lean) {
      hold = Math.min(goal, hold + (dt / (rule.hold * 1.5)) * (1 + 0.7 * helpers))
      if ((knock -= dt) <= 0) {
        knock = 0.62
        st.bell(784 + 40 * (Math.round(hold * 20) % 3))
        k.fx.spray({ ...v.near(1.35, -0.3), y: v.p.y + 0.7 }, { count: 5, color: 0xffc36a, power: 2.2, speed: 3, up: 2, size: 0.04, life: 0.4 })
      }
      if (!k.talking) k.tell('driver', words.hammer, { every: 5.5 })
      slipping = 0
    } else if (hold > (pinned ? 0.5 : 0) && !inside) {
      if (rule.fade) {
        hold = Math.max(pinned ? 0.5 : 0, hold - rule.fade * dt)
        c.slipped = (c.slipped ?? 0) + rule.fade * dt
        if ((slipping += dt) > 4) {
          slipping = -8
          k.shout('driver', words.slip)
        }
      } else if (flat(h, hub.p) > 6 && !k.talking) k.tell('driver', words.letgo, { every: 12 })
    }
    hub.fill(hold)
    const calm = !warned && !gang.busy && !v.crates.some((o) => o.state === 'ground')
    if (hold >= goal) {
      if (calm && waves > (pinned ? 1 : 0)) return pinned ? seventh() : pin()
      // Nothing left to hammer: whoever is coming comes now.
      if (calm) next = Math.min(next, clock)
    }
    const a = alarm() ?? (hold >= goal && gang.prey ? { text: words.text.thieves, target: spot(words.spot.thief, gang.prey.p.p), cue: 'catch' } : null)
    // A thief across the street can wait until the nail is in.
    if (a) return { ...a, meter: hold }
    return { text: words.text.hold, target: spot(words.spot.hub, hub.p), cue: 'hold', meter: hold }
  }

  // ---- An old lady has the pin in her hair, and all the time in the world.
  let lady = null, walk = 0, stroll = null
  function pin() {
    hub.off()
    next = Math.max(next, clock + 26)
    const at = k.map.spots(1, k.luck, { far: [0, 200], room: 2, score: (s) => -Math.abs(away(s.x, s.z) - 24) - Math.abs(s.room - 4) })[0] ?? c.stop
    let line = road(k.map, at, v.yaw, k.luck, [8, 13])
    if (line.length < 2) line = [at, c.stop]
    stroll = along(line)
    lady = k.actor('lady', k.on(at))
    k.wear(lady, draw.umbrella)
    lady.face(v.p)
    lady.ring = k.ring({ ...lady.p }, 2.6, 0xf0b6d8)
    k.scene(k.lines('scout', words.pin[0]), { now: true })
    let met = false, hurried = 0
    now = (dt, time, input, h) => {
      raid()
      const d = flat(h, lady.p), beside = d < 3.4 && Math.abs(h.y - lady.p.y) < 2.6
      if (beside && !met) {
        met = true
        k.scene([k.lines('scout', words.pin[0])[0], ...k.lines('lady', words.pin[1])], { now: true })
      }
      hurried = Math.max(0, hurried - dt)
      if (met && d < 6 && h.speed > 7.5) {
        if (!hurried) k.shout('lady', words.slow)
        hurried = 1.4
      }
      if (met && beside && !hurried) walk = Math.min(stroll.length, walk + dt * (1.75 + rule.ease * 0.3))
      const q = k.on(stroll.at(walk), lady.p.y), moving = met && beside && !hurried
      k.seat(lady, q, moving ? stroll.at(walk + 0.5).yaw : Math.atan2(lady.p.x - h.x, lady.p.z - h.z), moving ? 1.8 : 0)
      lady.ring.to(q)
      lady.ring.fill(walk / stroll.length)
      if (walk >= stroll.length - 0.1) {
        lady.ring.off()
        lady.gesture('donne')
        k.scene(k.lines('lady', words.gift), { now: true })
        k.fx.spray({ ...q, y: q.y + 1.4 }, { count: 24, color: 0xffe08a, power: 2, speed: 3, up: 3, size: 0.05 })
        st.bell(880)
        pinned = true
        const home = stroll
        st.after(5, () => lady.follow(k.map.path(lady.p, home.at(0)), 1.4))
        now = back
        next = clock + 5
        return back(dt, time, input, h)
      }
      return alarm() ?? { text: words.text.pin, target: spot(words.spot.lady, met ? k.on(stroll.at(walk + 1)) : lady.p), cue: 'walk', meter: walk / stroll.length }
    }
  }
  function back(dt, time, input, h) {
    raid()
    if (k.close(h, hub.p, 2.4)) {
      hub.on()
      hold = Math.max(hold, 0.5)
      now = holding
    }
    return alarm() ?? { text: words.text.hold, target: spot(words.spot.hub, hub.p), cue: 'go', meter: hold }
  }

  // ---- They take the seventh crate. They bring it back.
  const boxHome = v.seventh.position.clone()
  let stolen = null
  function seventh() {
    hub.off()
    for (const t of gang.list) if (t.peaceful && t.state !== 'gone') gang.flee(t, 3)
    gang.free('raku', 'kanta')
    const near = gang.holes[gang.holes.length - 1], out = near.path, pair = ['raku', 'kanta'].map((who, i) => k.actor(who, v.spot(-1.6 - i, 1.4)))
    pair.forEach((p) => k.wear(p, draw.bag))
    st.root.add(v.seventh)
    v.seventh.rotation.set(0, v.yaw, 0)
    k.scene(words.seventh, { now: true, fresh: true })
    st.bell(147)
    stolen = { pair, t: 0, back: false, done: false }
    const lead = k.map.path(pair[0].p, out[out.length - 1])
    const run = lead.length > 1 ? lead : out
    const line = along(run), pace = 8.2 - rule.ease * 0.8
    // The scout shouts once they are already running.
    let s = Math.min(8, line.length * 0.2)
    now = (dt, time, input, h) => {
      stolen.t += dt
      const [a, b] = pair
      if (!stolen.back) s = Math.min(line.length, s + pace * dt)
      const front = line.at(s + 0.8), rear = line.at(Math.max(0, s - 0.8)), mid = line.at(s)
      k.seat(a, k.on(front, a.p.y), stolen.back ? front.yaw + Math.PI : front.yaw, 6)
      k.seat(b, k.on(rear, b.p.y), stolen.back ? rear.yaw + Math.PI : rear.yaw, 6)
      v.seventh.position.set(mid.x, k.ground(mid.x, mid.z, a.p.y) + 1.55 + 0.06 * Math.sin(time * 14), mid.z)
      v.seventh.rotation.y = mid.yaw
      v.lid.rotation.x = stolen.back ? 0.25 + 0.2 * Math.sin(time * 9) : 0.08 * Math.max(0, Math.sin(time * 6))
      if (!stolen.back && stolen.t > 1.4 && k.close(h, mid, 2.4) && (h.speed > 5 || input.strike || input.act)) {
        stolen.back = stolen.chased = true
        k.waves.ring({ ...mid, y: a.p.y }, 4, 0xfff0c0, 0.5)
        st.bell(262)
        k.scene([words.seventh[0], ...words.chased], { now: true })
      } else if (!stolen.back && (s >= line.length - 1 || stolen.t > 7.5)) {
        // Nobody caught them. Something else did.
        stolen.back = true
        st.bell(440)
        k.scene(words.returned, { now: true })
      }
      if (stolen.back) {
        s = Math.max(0, s - (stolen.chased ? 6.5 : 9) * dt)
        if (s <= 0) return truce()
      }
      return { text: words.text.seventh, target: spot(words.spot.box, mid), cue: 'catch' }
    }
  }
  const crew = {}
  function gather() {
    c.step = 'lever'
    gang.free('chief', 'raku', 'kanta')
    gang.settle()
    if (stolen) for (const p of stolen.pair) p.show(false)
    v.lead.root.add(v.seventh)
    v.seventh.position.copy(boxHome)
    v.seventh.rotation.set(0, 0, 0)
    v.lid.rotation.x = 0
    wheel.state = 'hub'
    hold = 1
    hub.off()
    const us = [driver.p, scout.p], a = v.spot(-2.3, 0.4, ...us), b = v.spot(-1.75, -1, ...us, a), e = v.spot(1.9, 1.9, ...us, a, b)
    crew.chief = k.actor('chief', a)
    crew.raku = stolen?.pair[0] ?? k.actor('raku', b)
    crew.kanta = stolen?.pair[1] ?? k.actor('kanta', e)
    crew.raku.put(b)
    crew.kanta.put(e)
    for (const p of [crew.raku, crew.kanta]) p.show(true)
    for (const p of Object.values(crew)) p.face(v.p)
  }
  function truce() {
    now = () => ({})
    gather()
    k.makeRoom(v)
    k.scene([], { fresh: true })
    crew.raku.face(crew.chief.p)
    k.film([
      { frame: () => k.portrait(crew.chief, v.yaw - 1.4, 5, 2, 1.4, driver.p), seconds: 4.6, fov: 40, ...k.shot(words.truce[0], 'chief') },
      { frame: () => k.portrait(driver, v.yaw + 1.2, 4.6, 2.2, 1.3, crew.chief.p), seconds: 3, fov: 40, ...k.shot(words.truce[1]) },
      { frame: () => k.portrait(crew.chief, v.yaw - 2, 6.5, 2.8, 1.3, crew.raku.p), seconds: 4.4, fov: 46, ...k.shot(words.truce[2], 'chief') },
    ], resume(() => {
      for (const p of Object.values(crew)) p.face(v.p)
      lever()
    }))
  }

  // ---- One, two, hop. Three thieves push, one hero jumps.
  const step = 0.88
  let team = null, tug = 0, cheer = 0
  function crewUp() {
    // The whole band comes down from the roofs and takes the rope.
    team = crowd(st.root, st.mat, 12, (b) => draw.burglar(b, ...k.props.gang), { tall: 1.6, hero: st.hero })
    const seats = team.list.map((_, i) => {
      const side = -2.25 - (i % 2 ? 0.62 : 0), ahead = -1.1 - (i >> 1) * 0.95 - (i % 2 ? 0.4 : 0), q = v.near(side, ahead)
      // Afterwards they make room and sit down along the wall.
      const back = v.near(side - 3.4, ahead), far = k.map.open(back.x, back.z) ? k.on(back, v.p.y) : null
      return { ...q, far, ok: k.map.open(q.x, q.z), seed: k.luck.next() * 6, up: 0, off: 0 }
    })
    const line = k.put({ ...v.p, yaw: v.yaw }, (b) => draw.hawser(b, 4.6))
    st.add({ update(dt, time) {
      tug = Math.max(0, tug - dt * 1.5)
      cheer = Math.max(0, cheer - dt * 0.6)
      line.visible = v.broken > 0
      seats.forEach((o, i) => {
        o.up = Math.min(1, o.up + dt * (0.5 + 0.08 * i))
        if (!o.ok) return
        const pull = v.broken ? tug : 0, hop = cheer * 0.35 * Math.abs(Math.sin(time * 8 + o.seed))
        o.off = Math.min(1, o.off + (v.broken || !o.far ? 0 : dt * 0.6))
        const e = o.off * o.off * (3 - 2 * o.off), to = o.far ?? o, walk = o.off > 0 && o.off < 1 ? 0.1 * Math.abs(Math.sin(time * 11 + i)) : 0
        // In: they drop from the roofs, one after the other. Pulling: face the
        // cart, lean back. Watching: face the street, sit down.
        const x = o.x + (to.x - o.x) * e, z = o.z + (to.z - o.z) * e
        if (k.aside({ x, z })) return team.gone(i)
        team.put(i, { x, z, y: o.y + (to.y - o.y) * e + 7 * (1 - o.up) ** 2 - 0.32 * e + hop + walk, yaw: v.yaw + (v.broken ? (i % 2 ? 0.12 : -0.12) : 1.57 + 0.3 * Math.sin(o.seed)), pitch: v.broken ? 0.12 + 0.3 * pull : 0.05 * Math.sin(time * 1.3 + o.seed), roll: 0.03 * Math.sin(time * 2 + o.seed) })
      })
    } })
  }
  function lever() {
    // The plank sticks out where there is room to stand at the end of it.
    const beam = v.near(1.35, 1.25), arm = (a, l) => v.near(...end(a, l)), walk = k.map.from(st.hero())
    const room = ({ a, l }) => {
      const q = arm(a, l), cell = k.map.nearest(q.x, q.z)
      return (k.stand(q, 0.8) ? 6 : k.stand(q, 0.3) ? 2 : 0) + (k.stand(q, 0.8, 5) ? 3 : 0) + (k.stand(arm(a, l + 1.3)) ? 1 : 0) + (cell && walk(cell.x, cell.z) < Infinity ? 3 : 0) + l * 0.5 - Math.abs(a) * 0.4
    }
    const best = planks.map((o) => ({ ...o, room: room(o) })).reduce((a, b) => (b.room > a.room ? b : a))
    const tip = arm(best.a, best.l), dir = Math.atan2(beam.x - tip.x, beam.z - tip.z), short = best.l / 2.98
    const mid = arm(best.a, 1.38 * short), base = k.ground(mid.x, mid.z, v.p.y)
    k.put({ ...mid, y: base, yaw: dir }, draw.pivot)
    const plank = k.put({ ...mid, y: base + 0.44, yaw: dir + Math.PI }, draw.plank)
    plank.rotation.order = 'YXZ'
    plank.scale.z = short
    const pad = k.ring(k.on(tip, base), 1.45, 0xff9a5a)
    k.scene(k.lines('chief', words.lever))
    if (!team) crewUp()
    let beat = -1, was = true, up = 0, press = 0, rested = 0, airborne = 0, good = 0, count = 3, start = st.clock + 3
    const log = (c.hops = { good: 0, bad: 0, rest: 0 }), glance = k.glance()
    // Seconds since the nearest « hop »: negative when it is still to come.
    const offset = () => {
      const period = count * step, t = (((st.clock - start) % period) + period) % period
      return t > period / 2 ? t - period : t
    }
    now = (dt, time, input, h) => {
      // One jumps facing the cart: with one's back to it, the camera is under it.
      glance(dt, h, k.close(h, pad.p, 1.7, 5), beam)
      const t = st.clock - start, i = Math.floor(t / step)
      if (t > -0.9 && i !== beat) {
        beat = i
        const n = ((i % count) + count) % count
        st.bell(n === 0 ? 660 : 330)
        k.waves.ring(pad.p, n === 0 ? 3.4 : 1.7, n === 0 ? 0xffd27a : 0xf0e2bf, 0.35)
        if (n === 0) {
          tug = 1
          for (const p of Object.values(crew)) p.gesture('montre')
        }
        // Whoever cannot jump in time stands there: slower, just as sure.
        if (n === 0 && st.still > 2 && k.close(h, pad.p, 1.6, 5)) {
          up += 0.11
          rested++
          log.rest++
          press = 0.5
          k.tell('chief', words.late, { every: 7 })
        }
      }
      const land = h.grounded !== false && !was && airborne > 0.25
      airborne = h.grounded === false ? airborne + dt : land ? airborne : 0
      was = h.grounded !== false
      if (k.close(h, pad.p, 1.7, 5) && (land || input.act || input.strike)) {
        airborne = 0
        const late = offset(), gain = heave(late, rule.beat)
        up += gain
        press = 1
        k.fx.spray(pad.p, { count: gain > 0.2 ? 34 : 10, color: 0xcbb489, speed: 5, up: 4 })
        k.waves.ring(pad.p, gain > 0.2 ? 5 : 2, gain > 0.2 ? 0x9fe08a : 0xff8a6a, 0.5)
        st.bell(gain > 0.2 ? 784 : 175)
        v.shake = gain > 0.2 ? 1.6 : 0.6
        if (gain > 0.2) {
          good++
          log.good++
          k.shout('chief', words.onTime)
          if (good === 2) {
            // Kanta has something to prove: from here on, one more beat.
            count = beats(good)
            start = st.clock + step - late
            beat = -9
            k.scene(words.three, { now: true })
          }
          if (good === 4) k.scene(k.lines('scout', words.work[1]))
        } else {
          log.bad++
          k.shout('chief', late < 0 ? words.early : words.late)
        }
      }
      press = Math.max(0, press - dt * 1.6)
      v.lift += (Math.min(1, up) - v.lift) * (1 - Math.exp(-dt * 6))
      plank.rotation.x = 0.17 - 0.34 * Math.min(1, press + up * 0.25)
      pad.fill(up)
      for (const [j, p] of Object.values(crew).entries()) p.p.y = k.ground(p.p.x, p.p.z, p.p.y) + 0.12 * press * (j % 2 ? 1 : 0.6)
      if (up >= 1 && v.lift > 0.93) {
        pad.off()
        return fixed()
      }
      return { text: count > 3 ? words.text.four : words.text.lever, target: spot(words.spot.lever, pad.p), cue: 'hop', beat: -offset(), period: count * step, meter: Math.min(1, up) }
    }
  }
  function fixed() {
    v.broken = 0
    gap.visible = true
    loose.visible = false
    v.shake = 2
    k.fx.spray(v.near(1.1), { count: 50, color: 0xffc36a, power: 2.2, speed: 6, up: 6, size: 0.05 })
    k.waves.ring(v.p, 7, 0xffe2a0, 0.8)
    st.bell(1047)
    k.scene([...k.lines('chief', words.fixed), ...k.lines('driver', words.work[0])], { now: true })
    let t = 0, said = false
    now = (dt, time, input, h) => {
      t += dt
      if (t > 5.5 && !said) {
        said = true
        k.scene(k.lines('chief', words.over).map(([who, text]) => [who, text.replace('{n}', String(rule.count))]), { now: true })
        // Backs turned, as agreed. Kanta looks through his fingers.
        const leader = gang.holes[0]
        crew.chief.follow(k.map.path(crew.chief.p, leader.path[Math.min(leader.path.length - 1, 2)]), 3)
        crew.raku.follow(k.map.path(crew.raku.p, gang.holes[1].path[Math.min(gang.holes[1].path.length - 1, 2)]), 3)
        k.scene(k.lines('scout', words.corners))
      }
      // Their corners glow. They forgot the lanterns.
      if (said && Math.floor(t * 1.2) !== Math.floor((t - dt) * 1.2)) for (const o of gang.holes.slice(0, 4)) k.waves.ring(o.path[o.path.length - 1], 5, 0xffb35c, 0.8)
      const left = rule.count + 10 - t
      if (said && left <= rule.count && Math.floor(left) !== Math.floor(left + dt)) st.bell(392)
      if (left <= 0) return assault()
      return { text: said ? words.text.count.replace('{n}', String(Math.max(1, Math.ceil(Math.min(left, rule.count))))) : words.text.rest, target: spot(words.spot.cart, v.p), cue: 'rest', meter: 1 - left / (rule.count + 10) }
    }
  }
  // ---- The last assault. All of them, except the one who made friends.
  function assault() {
    crew.raku.show(false)
    crew.chief.show(false)
    // Kanta has made friends: he stays by the cart.
    gang.keep('kanta')
    k.shout('raku', words.charge)
    st.bell(110)
    k.waves.ring(v.p, 16, 0xff8a6a, 1)
    const less = rule.ease > 1 ? 1 : 0
    gang.wave(3 + rule.extra - less, { gap: 1.3 })
    let t = 0, part = 0, downs = c.band.downs
    now = (dt, time, input, h) => {
      t += dt
      if (c.band.downs !== downs) {
        downs = c.band.downs
        cheer = 1
        if (!k.talking) k.tell('scout', words.watch, { every: 12 })
      }
      if (part < 1 && (t > 13 || (t > 6 && !gang.busy))) {
        // Same rule, turned inside out: now the thieves carry lanterns too.
        part = 1
        t = 13
        k.scene(words.fake, { now: true })
        gang.add({ fake: true, as: 'raku' })
        st.after(1.1, () => gang.help(3.6))
        st.after(2, () => gang.add({ fake: true }))
        if (!less) st.after(4.4, () => gang.add({ fake: true, pace: rule.thief * 1.12 }))
      }
      if (part < 2 && t > 23) {
        part = 2
        const lost = v.crates.find((o) => o.state === 'lost')
        if (lost && v.count() < 6) {
          v.restore(lost)
          c.gift = true
          k.scene(k.lines('kanta', words.shame))
        } else k.scene(k.lines('kanta', words.friend))
      }
      const over = part > 1 && t > 26 && !gang.busy && (k.settled || t > 45) && !v.crates.some((o) => o.state === 'ground' || o.state === 'hero')
      if (over || (t > 75 && !gang.active.length)) return leave()
      const a = alarm(), text = part && a?.cue === 'catch' ? words.text.fake : a?.text
      return a ? { ...a, text } : { text: part ? words.text.fake : words.text.last, target: spot(words.spot.cart, v.p), cue: 'guard', meter: Math.min(1, t / 26) }
    }
  }
  function leave() {
    now = () => ({})
    c.crates = v.count() + v.crates.filter((o) => ['ground', 'hero'].includes(o.state)).length
    gang.dismiss()
    gang.free('chief', 'raku')
    k.makeRoom(v)
    crew.chief.show(true)
    crew.chief.put(v.spot(-2.4, 1.6, driver.p, scout.p, st.hero()))
    crew.chief.face(driver.p)
    crew.kanta.put(v.spot(-1.9, 0.6, driver.p, scout.p, st.hero(), crew.chief.p))
    crew.kanta.face(crew.chief.p)
    // The hero on the driver's side: too close to the lens, they would be the only sharp face.
    const off = [...v.room(), { ...crew.kanta.p, r: 3.8 }, ...[driver, scout, crew.chief].map(({ p }) => ({ ...p, r: 0.9 }))]
    const across = [[2.3, -0.9], [2.4, 3], [2.4, -4.4], [0, -5.4], [-2.4, -5]].map(([x, z]) => k.free(v.near(x, z), off)).find((q) => flat(q, crew.kanta.p) > 3.7 && k.stand(q))
    if (across && flat(st.hero(), crew.kanta.p) < 5.5) st.place(across.x, across.z, Math.atan2(across.x - driver.p.x, across.z - driver.p.z))
    // The souvenir: the brake, in full view, for those who watch the hands.
    const hold = k.wear(crew.kanta, (b) => b.place(0.3, 1.12, -0.32, [0.3, 0.4, 0.9], (q) => draw.brake(q)))
    v.lever.visible = false
    k.scene([], { fresh: true })
    k.film([
      { frame: () => k.portrait(crew.chief, v.yaw - 1.2, 5, 2, 1.4, driver.p), seconds: 3.6, fov: 42, ...k.shot(words.leave[0], 'chief') },
      { frame: () => k.portrait(crew.kanta, v.yaw - 1.5, 3.4, 1.7, 1.15, crew.chief.p), seconds: 3.4, fov: 34, ...k.shot(words.leave[1], 'kanta') },
      { frame: () => k.portrait(driver, v.yaw + 1.3, 6, 2.2, 1.3), rise: 1.4, seconds: 4, fov: 46, ...k.shot(words.leave[2]) },
    ], () => { now = () => ({ done: true }) })
  }

  // ---- Opening film, short when it is not the first time.
  // The cart, its missing wheel, and the driver who would rather look at you.
  const shot = () => k.portrait(driver, v.yaw + 1.7, 6.4, 2.4, 0.9)
  const resume = (then) => () => {
    driver.face(v.p)
    then()
  }
  if (k.tries) {
    if (c.step === 'lever') {
      gather()
      k.film([{ frame: shot, seconds: 4, fov: 48, ...k.shot(k.next(words.restop)) }], resume(lever))
    } else k.film([{ frame: shot, seconds: 3.6, fov: 48, ...k.shot(k.next(words.restop)) }], resume(() => { now = chase }))
  } else {
    k.scene([], { fresh: true })
    // Whoever speaks, among those who travel with the cart: they look ahead.
    const seen = (entry) => () => {
      const p = v.party[k.lines('driver', entry)[0][0]]
      return p ? k.lens({ ...p.p }, v.tailYaw + Math.PI + 0.6, 4.6, 1.9, 1.3) : shot()
    }
    const at = (s) => ({ ...lane.at(s), y: v.front.y })
    const bolt = { ...k.shot(words.stop[k.props.bolt]), seconds: 3.2, fov: 50, start() { wheel.film = { t: 0, seconds: 3.2 } }, frame() {
      const { from } = k.lens(at(9), lane.at(9).yaw + 0.35, 6, 1.2, 0.6)
      return { from, to: { ...at(3), y: v.front.y + 0.8 }, to2: { ...at(17), y: v.front.y + 0.8 } }
    } }
    k.film([
      ...(k.props.bolt ? [{ frame: seen(words.stop[0]), seconds: 4.2, fov: 46, ...k.shot(words.stop[0]) }] : [bolt]),
      { frame: () => {
        const from = k.lens(v.p, v.yaw + 0.3, 11, 7, 0.5)
        scout.face(from.from)
        return from
      }, rise: 1.6, seconds: 4.2, fov: 52, ...k.shot(words.stop[1], 'scout') },
      ...(k.props.bolt ? [bolt] : [{ frame: seen(words.stop[2]), seconds: 3.4, fov: 44, ...k.shot(words.stop[2]) }]),
    ], resume(() => {
      scout.face(v.p)
      wheel.film = null
      wheel.s = Math.max(wheel.s, Math.min(19, lane.length * 0.3))
      now = chase
    }))
  }

  let film = null
  return {
    update(dt, time, input = {}) {
      film = st.update(dt, time, input)
      const h = st.hero()
      k.tick(dt)
      v.shake = Math.max(0, v.shake - dt * 3)
      v.tick(dt)
      // The wheel waits for the camera before it leaves.
      if (!film || wheel.state !== 'roll' || wheel.film) rolling(dt)
      if (general) {
        puff = Math.max(0, puff - dt * 0.22)
        general.scale.setScalar(birds[k.props.bird].size * (1 + 0.32 * puff * (0.8 + 0.2 * Math.sin(time * 16))))
        general.rotation.y = 0.5 * Math.sin(time * 0.6)
      }
      if (film) return { ...film, score: v.count() }
      clock += dt
      gang.update(dt, input, h)
      const s = now?.(dt, time, input, h) ?? {}
      if (s.done) return { done: true, score: c.crates }
      if (v.kept() < rule.keep) return k.fail('robbed')
      // Nobody comes back with the wheel: the burglars do not wait for it.
      if (now === chase || now === bring) raid()
      return { ...s, score: v.count() }
    },
    clear: st.clear,
  }
}
