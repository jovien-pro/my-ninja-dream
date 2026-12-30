import { stage } from '../action/stage.js'
import { rules, rope, ropes, tie, wind } from './regles.js'
import { moorings, sheltered } from './plan.js'
import { talker, opening, choose } from './parole.js'
import { storm, gale, cracks, line, lens, swing, build, shapes, circle, troop } from './scene.js'
import { forms, attire } from './formes.js'
import { decor, sing, berth } from './decor.js'
import { figurants } from '../action/figurants.js'

const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const order = ['radeau', 'etal', 'baignoire', 'cloche', 'armoire']

// First phase: five ropes, one pair of hands, and a neighbour who borrows.
export function amarres(ctx) {
  const { t, tries, cast } = opening(ctx, 0), r = rules(ctx.options?.twist, tries), say = cast.say.amarres, set = decor(cast.props)
  Object.assign(t, { ropes: 0, tumbles: 0, borrowed: 0, doubles: 0 })
  const st = stage(ctx, 'tempete.amarres'), { map, luck } = st, hero = st.hero(), talk = talker(st, cast)
  const sky = storm(st, { dark: 0.3, level: 0.03, sand: set.sand })
  const ground = (p) => st.floor(p.x, p.z, p.y ?? hero.y)

  const posts = moorings(map, luck, hero).map((p, i) => {
    const id = order[i], y = ground(p), { side } = p, reach = id === 'radeau' ? 4.3 : id === 'cloche' ? 3.2 : 2.7
    const at = { x: p.x, y, z: p.z }, thing = { x: p.x + side.x * reach, z: p.z + side.z * reach }
    st.veil(build(st.root, st.mat, at, shapes.post), { r: 0.45, h: 1.3 })
    const pole = { x: p.x - side.x * 0.75 + side.z * 0.6, z: p.z - side.z * 0.75 - side.x * 0.6 }
    build(st.root, st.mat, { ...pole, y }, forms.pole)
    const sock = build(st.root, st.mat, { ...pole, y: y + 3.4 }, forms.sock)
    const yaw = Math.atan2(side.x, side.z), body = build(st.root, st.mat, { ...thing, y, yaw }, set[id].draw)
    if (id === 'radeau' && set.pont) build(body, st.mat, berth, set.pont.draw)
    const ring = circle(st.root, { ...at, r: 2.1, color: 0xffd27a })
    const one = { ...rope(i === 0 ? 0.9 : [0.42, 0.3, 0.62, 0.7][i - 1]), id, at, side, thing, yaw, body, look: set[id], sock, ring, line: line(st), fly: 0, name: say.names[id] }
    st.veil(body, { r: id === 'radeau' ? 2 : 1.2, h: id === 'radeau' ? 1.7 : 2.2, shown: () => !(one.fly > 5) })
    return one
  })
  const raft = posts[0]
  st.add({ update(dt, time) { for (const o of posts) o.ring.update(dt, time) } })

  // The people of the scene
  const beside = (p, d, a) => {
    for (let i = 0; i < 8; i++) {
      const q = { x: p.x + Math.sin(a + i * 0.8) * d, z: p.z + Math.cos(a + i * 0.8) * d }
      if (map.open(q.x, q.z)) return { ...q, y: map.height(q.x, q.z) }
    }
    return { x: p.x, z: p.z, y: p.y }
  }
  const back = Math.atan2(-raft.side.x, -raft.side.z)
  const kaede = st.person(talk.body('kaede'), beside(raft.at, 3.4, back + 0.9)), gohachi = st.person(talk.body('gohachi'), beside(raft.at, 2.9, back - 0.9))
  kaede.face(hero)
  gohachi.face(hero)
  let hamano = null

  const fissures = cracks(st, sky, {
    warn: r.crackWarn,
    fell() {
      push = { x: 0, z: 0, left: 0.5 }
      const w = wrath.wind
      push.x = -w.x
      push.z = -w.z
      tumble()
    },
  })
  let push = null, crackIn = r.cracks ? 14 : Infinity
  function tumble() {
    t.tumbles++
    talk.pick(say.tumble, { every: 5, urgent: true })
    sky.splash(st.hero(), 1.4)
  }

  // The gusts
  let film = false, tying = null, target = null, visits = 0, finale = null, over = null, count = 0, cooling = 0, twisted = false
  const near = (h) => posts.find((o) => !o.gone && Math.hypot(h.x - o.at.x, h.z - o.at.z) < (o === raft && finale ? 3 : 2.15))
  const wrath = gale(st, sky, r, {
    first: 8, held: () => !!tying,
    on(stage) {
      if (stage === 'annonce') {
        count++
        for (const o of posts) o.exposed = o === raft ? 0.75 : sheltered(st.floor, o.at, wrath.wind) ? 0.62 : 1.05
        talk.pick(r.standing ? say.warn : say.warnSand, { by: 'gohachi', every: 6, urgent: true })
      }
      if (stage === 'rafale') {
        sky.rise(0.05 + 0.075 * count + r.rise, 0.06)
        for (const o of posts) if (o.look.sings && !o.gone) sing(st, o.look, luck)
      }
      if (stage === 'retour') say.text.back && st.bell(110)
      if (stage === 'calme') {
        if ((count === 3 || count === 5) && !finale) borrow()
        if (count >= r.gusts) last()
      }
    },
    fall: tumble,
    brave: () => talk.pick(say.braced, { every: 24 }),
  })

  // Hamano takes the best knot of the street, the only one that needs nobody.
  function borrow() {
    const prey = posts.filter((o) => o !== raft && !o.gone && !o.helper).sort((a, b) => b.grip + flat(b.at, st.hero()) * 0.01 - a.grip - flat(a.at, st.hero()) * 0.01)[0]
    if (!prey) return
    const from = map.spots(1, luck, { far: [0, 200], room: 1, spread: 3, score: (s) => -Math.abs(flat(s, prey.at) - 24) })[0] ?? prey.at
    hamano?.p.clear()
    const p = st.person(talk.body('hamano'), { ...from, y: from.y })
    hamano = { p, prey, state: 'vient', since: st.clock }
    const way = map.path(from, prey.at)
    p.follow(way.length > 1 ? way.slice(0, -1).concat([beside(prey.at, 1, 2)]) : [beside(prey.at, 1, 2)], 3.6, () => {
      if (hamano.state !== 'vient') return
      hamano.state = 'defait'
      p.face(prey.at)
      p.gesture('donne')
      talk.say('gohachi', say.hamano.alert, { urgent: true })
    })
    talk.say('hamano', say.hamano.come[visits], { urgent: true })
    visits++
  }
  function thief(dt) {
    if (!hamano || hamano.state === 'part' || hamano.state === 'pris') return
    const { p, prey } = hamano
    if (hamano.state === 'tient') {
      talk.pick(say.hamano.holds, { by: 'hamano', every: 17 })
      return
    }
    if (prey.gone) {
      talk.say('hamano', say.hamano.took, { urgent: true })
      return leave()
    }
    if (hamano.state === 'defait') prey.grip = Math.max(0.001, prey.grip - 0.2 * dt)
    if (hamano.state === 'defait' && prey.grip <= 0.001) prey.grip = -1
    // Long enough to finish the sentence that excuses everything.
    if (!st.near(p.p, 2.5) || st.clock - hamano.since < 2.8) return
    t.borrowed++
    st.bell(440)
    p.stop()
    p.face(st.hero())
    if (visits < 2) {
      p.gesture('salut')
      talk.say('hamano', say.hamano.caught, { urgent: true })
      st.after(1.6, leave)
      hamano.state = 'pris'
      return
    }
    // The second time, he finds out what a rope is for.
    talk.say('hamano', say.hamano.turned, { urgent: true })
    hamano.state = 'tient'
    prey.helper = 'hamano'
    prey.grip = Math.max(prey.grip, 0.8)
    p.put(beside(prey.at, 0.9, 2))
    p.face(prey.thing)
  }
  function leave() {
    if (!hamano || hamano.state === 'part') return
    hamano.state = 'part'
    const { p } = hamano, away = map.spots(1, luck, { far: [0, 200], room: 1, spread: 3, score: (s) => -Math.abs(flat(s, p.p) - 26) })[0]
    if (away) p.follow(map.path(p.p, away), 5.5, () => p.show(false))
  }

  // The last three: everybody holds something, and the raft is for the hero.
  const helpers = st.add(figurants(sky.here, st.mat, { count: 8, looks: [2, 5, 7, 12], use: ['charge', 'cower', 'cheer'], gear: attire(set.sand) })), holders = []
  helpers.group.name = 'foule'
  const lane = circle(st.root, { x: 0, y: 0, z: 0, r: 1.5, color: 0xff5a36 }), flying = troop(sky.here, st.mat, 3, forms.wardrobe), doors = troop(sky.here, st.mat, 3, forms.door), sticks = troop(sky.here, st.mat, 3, forms.parasol)
  lane.show(false)
  function last() {
    finale = { blast: 0, stage: 'attente', left: 7.5, shots: [], lane: null }
    posts.filter((o) => o !== raft && !o.gone).forEach((o, i) => {
      o.helper ||= 'voisins'
      for (const s of [-1, 1]) {
        const p = sky.local({ x: o.at.x - o.side.x * 0.9 + o.side.z * s * 0.55, y: o.at.y, z: o.at.z - o.side.z * 0.9 - o.side.x * s * 0.55 })
        holders.push({ ...p, i: i * 2 + (s > 0 ? 1 : 0), yaw: o.yaw + Math.PI, brave: s < 0 })
      }
    })
    talk.line(say.last.call, { urgent: true })
    st.after(3.4, () => finale && !over && talk.say('gohachi', say.last.three, { urgent: true }))
    sky.rise(0.62 + r.rise, 0.05)
  }
  // Two to a rope: one leans back and pulls, the other only when it blows.
  function hauling(time) {
    const cheer = over?.go, blow = finale?.stage === 'souffle', scared = finale?.stage === 'annonce'
    for (const p of holders) {
      const act = cheer ? 'cheer' : !p.brave && scared ? 'cower' : 'charge', { lag } = helpers.people?.[p.i] ?? { lag: 0 }
      // Feet apart, planted: always the same moment of the stride.
      helpers.set(p.i, { ...p, act, stride: (0.02 - lag) * 2.6, pitch: act === 'charge' ? (blow ? 0.5 : 0.36) + 0.05 * Math.sin(time * (blow ? 7 : 2.2) + p.i * 2) : 0 })
    }
  }
  const across = (h) => { const w = wrath.wind; return (h.x - raft.at.x) * w.z - (h.z - raft.at.z) * w.x }
  // One piece of furniture: a red half of the circle first, then the thing.
  const throwAt = (h, impact, lead, side = null) => {
    const here = across(h)
    return { side: side ?? (Math.abs(here) < 0.2 ? (luck.chance(0.5) ? 1 : -1) : Math.sign(here)), t: -impact, lead, hit: false, kind: [flying, doors, sticks][thrown % 3], i: thrown++ % 3 }
  }
  let thrown = 0
  function blasts(dt, h) {
    const f = finale, w = wrath.wind
    f.left -= dt
    if (f.left <= 0) {
      if (f.stage === 'attente' || f.stage === 'repit') {
        if (f.blast && r.swing) w.aim(Math.atan2(w.x, w.z) + r.swing)
        f.stage = 'annonce'
        f.left = 1.9 + 0.3 * r.easy
        f.shots.push(throwAt(h, f.left + 0.35, f.left + 0.35))
        st.bell(98)
        st.after(0.2, () => st.bell(73.4))
        talk.say('gohachi', say.last.thrown[(thrown - 1) % 3], { urgent: true })
      } else if (f.stage === 'annonce') {
        f.stage = 'souffle'
        f.left = 3.6
        f.blast++
        sky.strike({ x: raft.thing.x + raft.side.x * 9, y: raft.at.y, z: raft.thing.z + raft.side.z * 9 })
        // From the second one on, the other half turns red in the middle of it.
        if (f.blast > 1) st.after(0.75, () => {
          if (finale !== f || over) return
          f.shots.push(throwAt(st.hero(), 1.75 + 0.25 * r.easy, 1.75 + 0.25 * r.easy))
          st.bell(330)
          talk.say('gohachi', say.last.thrown[(thrown - 1) % 3], { urgent: true })
        })
        else talk.pick(say.last.hold, { by: 'gohachi', every: 2, urgent: true })
      } else {
        f.stage = 'repit'
        f.left = 2.6
        if (f.blast >= 3) return finish()
      }
    }
    const blowing = f.stage === 'souffle'
    sky.blow(blowing ? 1.25 : f.stage === 'annonce' ? 0.4 : 0.15, w)
    sky.sign(f.stage === 'annonce' ? 1 : blowing ? 0.5 : 0, h, w)
    const hands = st.gap(raft.at) < 3 && wrath.idle > 0.18
    if (blowing && !hands) {
      raft.grip -= 0.33 * dt
      wrath.shove(h, dt, w.x, w.z, st.gap(raft.at) < 3 ? 3.4 : r.push)
    } else if (!blowing && hands) raft.grip = Math.min(1.1, raft.grip + 0.14 * dt)
    f.lane = null
    for (const s of f.shots) {
      s.t += dt
      const mid = { x: raft.at.x + w.z * s.side * 1.55, z: raft.at.z - w.x * s.side * 1.55 }
      if (s.t < 0) {
        f.lane = s
        lane.move({ ...mid, y: Math.max(raft.at.y, sky.water(mid.x, mid.z)) })
        lane.fill(1 + s.t / s.lead)
      }
      const along = s.t * 21
      if (s.t > -1.1 && along < 40) {
        const p = sky.local({ x: mid.x + w.x * along, y: raft.at.y + 0.5 + 0.5 * Math.sin(s.t * 5), z: mid.z + w.z * along })
        s.kind.set(s.i, { ...p, yaw: s.t * 5, pitch: s.t * 7, roll: s.t * 3 })
      } else s.kind.hide(s.i)
      if (!s.hit && s.t >= 0) {
        s.hit = true
        sky.splash(mid, 1.3)
        if (st.gap(raft.at) < 4 && across(h) * s.side > 0.05) {
          push = { x: w.x, z: w.z, left: 0.5 }
          raft.grip -= 0.2
          t.tumbles++
          sky.splash(h, 1.6)
          talk.pick(say.last.hit, { by: 'gohachi', every: 1, urgent: true })
        }
      }
    }
    lane.show(!!f.lane)
    f.shots = f.shots.filter((s) => s.t < 2.2)
  }
  function finish() {
    over = { t: 0 }
    lane.show(false)
    sky.blow(0.5, wrath.wind)
    const { at, thing } = raft, view = lens(st, { ...thing, y: at.y }, { back: 11, up: 4.5, yaw: raft.yaw + Math.PI * 0.75 }), close = lens(st, at, { back: 5, up: 2.2, yaw: raft.yaw + 2.4 })
    const away = { x: raft.side.x * 6, z: raft.side.z * 6 }
    st.film([
      talk.shot(close, say.end[0]),
      talk.shot({ ...view, to2: { x: view.to.x + away.x, y: view.to.y, z: view.to.z + away.z } }, say.end[1], { start() { over.go = true; st.bell(55); sky.splash(at, 3); sky.spray(at, { count: 40, color: 0x8a7a66, speed: 6, up: 7, size: 0.14, life: 1.1 }) } }),
      talk.facing(kaede, lens(st, kaede.p, { back: 3.4, up: 1.7, yaw: kaede.yaw + Math.PI + 0.4 }), say.end[2]),
    ], () => (over.done = true))
  }

  // Opening film
  const crowdView = lens(st, raft.at, { back: 17, up: 11, yaw: back })
  st.film([
    talk.shot({ ...crowdView, from2: { x: crowdView.from.x + (raft.at.x - crowdView.from.x) * 0.35, y: crowdView.from.y - 3, z: crowdView.from.z + (raft.at.z - crowdView.from.z) * 0.35 } }, say.film[0], { start: () => sky.strike() }),
    talk.facing(gohachi, lens(st, gohachi.p, { back: 3.6, up: 1.7, yaw: gohachi.yaw + Math.PI }), say.film[1], () => gohachi.gesture('salut')),
    talk.facing(kaede, lens(st, kaede.p, { back: 3.2, up: 1.7, yaw: kaede.yaw + Math.PI }), say.film[2], () => kaede.gesture('montre')),
  ], () => {
    film = true
    talk.say('gohachi', say.mode, { urgent: true })
  })

  const chunk = build(st.root, st.mat, { x: raft.at.x, y: raft.at.y - 0.1, z: raft.at.z }, forms.chunk)
  chunk.visible = false
  // Everything that is tied pulls, sways, and one day leaves.
  st.add({
    update(dt, time) {
      hauling(time)
      const w = wrath.wind, gust = wrath.wind.blowing || finale?.stage === 'souffle' ? 1 : 0.25
      posts.forEach((o, i) => {
        const loose = Math.max(0, 1 - o.grip), b = o.body, wave = Math.sin(time * (2.1 + i * 0.3) + i), yaw = Math.atan2(-w.x, -w.z)
        swing(o.sock, yaw, 1 - Math.exp(-dt * 5))
        o.sock.rotation.x = -0.9 + 0.9 * Math.min(1, gust + 0.25 * wrath.wind.n * 0.2) + 0.07 * Math.sin(time * 9 + i)
        if (o.gone) {
          o.fly += dt
          b.position.x += w.x * dt * (3 + o.fly * 9)
          b.position.z += w.z * dt * (3 + o.fly * 9)
          b.position.y += dt * (o.fly < 1.2 ? 4.5 : 1.6)
          b.rotation.y += dt * 2.6
          b.rotation.x += dt * 1.3
          if (o.fly > 5) b.visible = false
          return
        }
        const floats = o.id === 'radeau' || o.look.sits === 'flotte', rolls = o.look.sits === 'roule' ? gust * (0.35 + loose) : 0, deep = sky.float(o.thing.x, o.thing.z)
        const drift = loose * (0.25 + 0.75 * gust) * 1.1
        // Round and heavy: it walks from one foot to the other, and skids.
        const skid = 0.55 * rolls * Math.sin(time * 1.15)
        let x = o.thing.x + w.x * drift + o.side.z * skid, z = o.thing.z + w.z * drift - o.side.x * skid
        if (over?.go && o === raft) {
          over.t += dt
          x += raft.side.x * over.t * over.t * 0.45
          z += raft.side.z * over.t * over.t * 0.45
          chunk.visible = true
          chunk.position.set(raft.at.x + raft.side.x * over.t * over.t * 0.45, raft.at.y + 0.12 * Math.sin(time * 3), raft.at.z + raft.side.z * over.t * over.t * 0.45)
          chunk.rotation.z = 0.12 * Math.sin(time * 2)
        }
        b.position.set(x, floats ? Math.max(o.at.y - 0.05, deep - 0.1) : o.at.y, z)
        b.rotation.set(0.03 * wave + 0.12 * loose * wave * gust, o.yaw + 0.1 * loose * wave, 0.05 * loose * Math.cos(time * 3 + i) * (1 + 2 * gust), 'YXZ')
        if (o.look.spins) b.rotation.y += 0.5 * Math.sin(time * o.look.spins)
        if (rolls) {
          const lean = 0.34 * rolls * Math.sin(time * 2.3)
          b.rotation.set(0.1 * rolls * Math.cos(time * 4.6), o.yaw + 1.6 * skid, lean, 'YXZ')
          b.position.y += 0.6 * Math.abs(Math.sin(lean))
        }
        const knotAt = { x: o.at.x, y: o.at.y + 0.72, z: o.at.z }, hook = { x: x - o.side.x * (o.id === 'radeau' ? 2.3 : 0.7), y: b.position.y + (floats ? 0.5 : 1), z: z - o.side.z * (o.id === 'radeau' ? 2.3 : 0.7) }
        if (over?.go && o === raft) Object.assign(knotAt, { x: chunk.position.x, z: chunk.position.z })
        o.line.set(knotAt, hook, o.grip)
        o.ring.move({ ...o.at, y: Math.max(o.at.y, sky.water(o.at.x, o.at.z)) })
        o.ring.fill(Math.min(1, o.grip))
        o.ring.tint(o.helper ? 0x8fb7c9 : o.grip > 1.05 ? 0x8be08a : o.grip > 0.5 ? 0xffd27a : o.grip > 0.25 ? 0xff9a3c : 0xff4a30)
      })
    },
  })
  const eyes = { kind: 'amarres', posts, raft, rules: r, wind: wrath.wind, get tying() { return tying }, get finale() { return finale }, get hamano() { return hamano }, get covered() { return wrath.covered }, cracks: fissures.live }

  return {
    update(dt, time, input = {}) {
      const shot = st.update(dt, time, input)
      if (shot) return { ...shot, text: '', vue: eyes }
      if (over?.done) return { done: true }
      if (!film || over) return { hold: true, vue: eyes }
      const h = st.hero()
      wrath.feel(h, dt)
      if (ctx.options?.twist && r.twist && !twisted && st.clock > 1 && talk.line(cast.say.twist[r.twist])) twisted = true
      if (push) {
        wrath.shove(h, dt, push.x, push.z, 9)
        if ((push.left -= dt) <= 0) push = null
      }
      // Hands on the rope
      const o = near(h), can = o && !o.helper && (wrath.idle > 0.2 || input.held)
      if (tying && tying !== o) tying.held = false
      tying = can ? o : null
      if (tying && !finale) {
        o.held = true
        const done = tie(o, dt, input.held)
        if (done === 1) {
          st.bell(392)
          sky.ring(o.at, 3, 0xffe0a0)
          talk.pick(say.knot, { every: 13 })
        } else if (done === 2) {
          st.bell(523)
          t.doubles++
          sky.ring(o.at, 4.5, 0xa8f0a8)
          talk.pick(say.double, { every: 20 })
        }
      } else if (o) o.held = false

      if (finale) blasts(dt, h)
      else {
        wrath.update(dt, input)
        thief(dt)
        if ((crackIn -= dt) <= 0) {
          crackIn = r.cracks
          fissures.open(h)
        }
      }
      const live = finale ? [raft] : posts
      for (const gone of ropes(r, live, finale ? 0 : dt, wrath.wind.blowing)) {
        gone.line.hide()
        gone.ring.show(false)
        st.bell(65.4)
        sky.splash(gone.at, 2)
        if (gone !== raft) {
          t.ropes++
          talk.say('gohachi', say.gone[gone.id], { urgent: true })
        }
      }
      if (raft.gone) return fail(say.failed.raft)
      if (posts.filter((p) => p.gone).length > r.spare) return fail(say.failed.ropes)
      // The one that needs hands first shouts first.
      cooling -= dt
      // Nobody starts a sentence that the next whistle would cut.
      const talking = !finale && !(wrath.wind.stage === 'calme' && wrath.wind.left < 2.4)
      for (const p of posts) {
        if (p.grip > 0.6) p.alarm = false
        if (p.gone || p.helper || p.held || p.alarm || p.grip > 0.32 || cooling > 0 || !talking) continue
        if (talk.say('gohachi', say.alarm[p.id])) {
          p.alarm = true
          cooling = 7
        }
      }
      const open = posts.filter((p) => !p.gone && !p.helper), worst = open.reduce((a, b) => (b.grip < a.grip ? b : a), open[0])
      if (!target || target.gone || target.helper || target.grip >= 1.4 || (!target.held && worst.grip < target.grip - 0.2) || (target.grip > 1 && worst.grip < 0.62)) target = worst
      const caught = hamano && (hamano.state === 'vient' || hamano.state === 'defait')
      const danger = wrath.wind.stage, words = say.text
      const text = finale
        ? finale.lane ? words.dodge : words.last
        : danger === 'annonce' ? (r.standing ? words.warn : words.warnSand) : danger === 'rafale' ? words.blow : danger === 'retour' ? words.back
          : caught ? words.thief : tying ? (o.grip >= 1.4 ? words.done : o.grip >= 1 ? words.twice : words.tie) : words.free
      const goal = finale ? raft : caught ? null : target
      return {
        text, vue: eyes, meter: finale ? Math.max(0, Math.min(1, raft.grip)) : Math.min(1, count / r.gusts),
        target: goal ? { name: talk.text(goal.name), x: goal.at.x, z: goal.at.z } : { name: talk.short('hamano'), x: hamano.p.p.x, z: hamano.p.p.z },
      }
    },
    clear: st.clear,
  }
  function fail(list) {
    const why = talk.text(choose(list, tries))
    t.tries[0]++
    return { failed: why }
  }
}
export { wind }
