import { stage } from '../action/stage.js'
import { rules, settle, lean, drift, haste, nose, deck } from './regles.js'
import { river } from './plan.js'
import { talker, opening, choose } from './parole.js'
import { storm, rider, carry, lens, build, shapes, circle, troop } from './scene.js'
import { forms } from './formes.js'
import { decor, berth } from './decor.js'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const order = ['tomeko', 'kanroku', 'sokabe', 'ministre']
const top = 0.43
// Half of the raft, as far as a knock is concerned.
const beam = 1.4

// Second phase: a raft that goes where one leans, and guests who lean too.
export function radeau(ctx) {
  const { t, tries, start, cast } = opening(ctx, 1), r = rules(ctx.options?.twist, tries), say = cast.say.radeau, set = decor(cast.props), junk = set.epaves
  Object.assign(t, { hull: 100, picked: 0, crew: [], hits: 0, baths: 0, sheets: 0, jumped: 0, wave: false })
  const st = stage(ctx, 'tempete.radeau', { flooded: true }), { map, luck } = st, talk = talker(st, cast)
  const way = river(map, luck, start), length = way.length
  const first = way.at(0)
  ctx.place?.(first.x, first.z, first.yaw)
  const body = rider(st), deep = body.found ? 0.5 + r.rise * 0.6 : 0.05
  const sky = storm(st, { dark: r.eyes < 20 ? 0.62 : 0.36, level: deep, junk: 24, sand: set.sand })
  sky.quiet(true)
  st.after(4, () => sky.quiet(false))

  // ——— What lies on the way ———
  const free = (s) => way.at(s), cruise = clamp(length / 128, 2.2, r.speed)
  const waveAt = length * luck.range(0.58, 0.66), waveEnd = waveAt + 62
  const stops = [0.12, 0.31, 0.47, 0.84].map((k, i) => ({ id: order[i], s: length * k, side: 0, state: 'attend', chance: 0, called: 0 }))
  const lines = [0.22, 0.4, 0.92].map((k) => ({ s: length * k, state: 'loin' }))
  // In an alley nobody can steer: there, people hang their washing.
  for (let s = 34; s < length - 30 && lines.length < 6; s += 9) {
    const lane = free(s), quiet = (o) => Math.abs(o.s - s) > 19
    if (Math.max(lane.left, lane.right) < 1.3 && stops.every(quiet) && lines.every((o) => Math.abs(o.s - s) > 38) && (s < waveAt - 18 || s > waveEnd + 10)) lines.push({ s, state: 'loin' })
  }
  const calm = (s, d) => stops.some((o) => Math.abs(o.s - s) < d) || lines.some((o) => Math.abs(o.s - s) < d * 0.8) || (s > waveAt - 14 && s < waveEnd + 6)
  const hazards = []
  for (let s = 24, last = 0; s < length - 16; s += luck.range(12.5, 17)) {
    if (calm(s, 9)) continue
    const sides = [-5, 0, 5].map((d) => free(s + d)), left = Math.min(...sides.map((o) => o.left)), right = Math.min(...sides.map((o) => o.right))
    const side = right > left ? 1 : -1, room = Math.max(left, right)
    const fits = Object.keys(junk).filter((k) => k !== last && room > 1.3 && left + right > 1.6 + junk[k].w)
    if (!fits.length) continue
    const kind = luck.pick(fits), { w } = junk[kind]
    last = kind
    // In the way of whoever does nothing, with a real passage on the wide side.
    const u = side * Math.min(luck.range(-0.7, 0.9), room - beam - w - 1.6)
    hazards.push({ s, u, w, kind, yaw: luck.range(-0.4, 0.4), t: luck.range(0, 6), gone: 0, done: false })
  }
  const herds = {}
  for (const [kind, { form }] of Object.entries(junk)) {
    const count = hazards.filter((o) => o.kind === kind).length
    if (!count) continue
    herds[kind] = troop(sky.here, st.mat, count, form)
    hazards.filter((o) => o.kind === kind).forEach((o, i) => (o.i = i))
  }
  const place = (s, u, y = 0) => {
    const p = free(s), x = p.x + Math.cos(p.yaw) * u, z = p.z - Math.sin(p.yaw) * u
    return { x, y: sky.water(x, z) + y, z, yaw: p.yaw }
  }
  for (const o of lines) {
    const p = free(o.s), wide = 2 * Math.min(p.left, p.right) + 5.4
    o.p = place(o.s, 0, top - 0.05)
    o.mesh = build(st.root, st.mat, o.p, set.linge.across(wide))
  }
  const refuges = troop(sky.here, st.mat, 4, (b) => { shapes.crate(b) })
  function anchor(o) {
    const lane = free(o.s)
    o.side = o.side ? (Math.min(lane.left, lane.right) > 1.2 ? -o.side : lane.right > lane.left ? 1 : -1) : lane.right > lane.left ? 1 : -1
    o.u = o.side * Math.min(4.8, (o.side > 0 ? lane.right : lane.left) + 1.2)
    o.p = place(o.s, o.u, 0.62)
    o.who?.put(o.p)
    if (o.goat) o.goat.position.set(o.p.x, o.p.y, o.p.z)
  }
  for (const o of stops) {
    // The last one is a goat, unless somebody of the town takes the place.
    const goat = o.id === 'ministre' && !cast.human
    if (goat) o.goat = build(st.root, st.mat, {}, forms.goat)
    anchor(o)
    if (!goat) o.who = st.person(talk.body(o.id), o.p)
  }
  const beacon = circle(st.root, { ...stops[0].p, r: 1.4, color: 0xffd27a }), alarm = circle(st.root, { ...stops[0].p, r: 1.5, color: 0xff5a36 })
  alarm.show(false)

  // ——— The raft ———
  const raft = { s: 0, u: 0, v: 0, du: 0, x: first.x, z: first.z, yaw: first.yaw, y: 0, roll: 0, pitch: 0, lift: 0, hull: 100 }
  const mesh = build(st.root, st.mat, { ...first, y: sky.water(first.x, first.z) }, set.radeau.draw)
  if (set.pont) build(mesh, st.mat, berth, set.pont.draw)
  const jars = build(mesh, st.mat, { x: -1.15, y: top, z: 1.75 }, set.bagage.draw)
  jars.visible = false
  const gohachi = st.person(talk.body('gohachi'), { x: first.x, z: first.z, y: sky.water(first.x, first.z) + top })
  const last = free(length), beyond = (d) => ({ x: last.x - Math.sin(last.yaw) * d, z: last.z - Math.cos(last.yaw) * d })
  // Clear of the bow, which is longer than it looks.
  const quay = [8.4, 7.4, 6.6].map(beyond).find((p) => map.open(p.x, p.z)) ?? map.nearest(beyond(5).x, beyond(5).z) ?? last
  const kaede = st.person(talk.body('kaede'), { x: quay.x, z: quay.z })
  const mates = []
  // On deck to world, and back.
  const world = (x, z, y = top) => ({
    x: raft.x + Math.cos(raft.yaw) * x + Math.sin(raft.yaw) * z, z: raft.z - Math.sin(raft.yaw) * x + Math.cos(raft.yaw) * z,
    y: raft.y + y + Math.sin(raft.roll) * -x + Math.sin(raft.pitch) * -z,
  })
  const onDeck = (p) => {
    const dx = p.x - raft.x, dz = p.z - raft.z, c = Math.cos(raft.yaw), s = Math.sin(raft.yaw)
    return { x: dx * c - dz * s, z: dx * s + dz * c }
  }
  const pilotSeat = world(0, -0.8)
  ctx.place?.(pilotSeat.x, pilotSeat.z, first.yaw)

  let going = false, over = null, blind = 0, hurt = 0, scraped = 0, wet = 0, tilt = 0, dip = 0, wave = null, pace = '', paced = 0, climbed = false, creaked = false, slope = 0, gusty = 12, gust = null, me = { x: 0, z: -0.8 }, quiet = 0, bets = 0
  // Everybody on board has an opinion, except a goat.
  const voices = () => ['gohachi', ...mates.map((m) => m.id)].filter((id) => say.hit[id] && say.dodge[id])
  const chorus = (lines, options) => {
    const who = luck.pick(voices())
    return talk.pick(lines[who], { by: who, ...options })
  }
  function damage(n) {
    raft.hull = Math.max(0, raft.hull - n)
    t.hull = Math.round(raft.hull)
    st.bell(77.8)
    if (raft.hull < 34 && !creaked) creaked = talk.say('gohachi', say.creak, { urgent: true })
  }

  // ——— One step of the river ———
  function sail(dt, h) {
    const deckNow = onDeck(h), air = h.grounded === false
    me = deckNow
    tilt = lean(clamp(deckNow.x, -deck.x, deck.x), mates, blind > 0)
    if (gust) {
      gust.left -= dt
      if (gust.left < 0) gust = null
    } else if (r.back && !wave && (gusty -= dt) < 0) {
      gusty = 12
      gust = { side: luck.chance(0.5) ? 1 : -1, left: 2.4, warn: 1.6 }
      st.bell(98)
    }
    const push = gust && (gust.warn -= dt) < 0 ? gust.side * 1.5 : 0
    const slow = Math.min(1, 0.25 + (length - raft.s) * 0.09), speed = (wave?.riding ? 8.4 : haste({ speed: cruise }, deckNow.z)) * slow
    raft.v += (speed - raft.v) * (1 - Math.exp(-dt * (wave?.riding ? 1.6 : 1.1)))
    raft.du += (drift(r, tilt) + push - raft.du) * (1 - Math.exp(-dt * 2.1))
    raft.s = Math.min(length, raft.s + raft.v * dt)
    const lane = free(raft.s)
    raft.u += raft.du * dt
    // The front of a house is a brush, not a wall: it only takes paint off.
    const bound = clamp(raft.u, -lane.left, lane.right)
    scraped -= dt
    if (bound !== raft.u) {
      const hard = Math.abs(raft.du) > 0.9 && lane.left + lane.right > 1.2
      raft.u += (bound - raft.u) * (1 - Math.exp(-dt * 12))
      raft.du *= Math.exp(-dt * 6)
      if (hard && scraped <= 0) {
        scraped = 2.6
        damage(r.scrape)
        sky.splash(world(Math.sign(bound || raft.u) * 1.7, 0), 1.2)
        talk.pick(say.scrape, { every: 9 })
      }
    }
    // Where the raft goes, everything on it goes.
    const c = Math.cos(lane.yaw), k = Math.sin(lane.yaw), x = lane.x + c * raft.u, z = lane.z - k * raft.u
    raft.x = x
    raft.z = z
    raft.yaw += turn(lane.yaw - raft.yaw) * (1 - Math.exp(-dt * 5))
    let ax = deckNow.x + (r.slide ? tilt * r.slide * 0.5 * dt * (air ? 0 : 1) : 0), az = deckNow.z
    const out = Math.max(Math.abs(ax) - deck.x, Math.abs(az) - deck.z)
    if (!air) {
      ax = clamp(ax, -deck.x, deck.x)
      az = clamp(az, -deck.z, deck.z)
    }
    if (out > 1.1) {
      // Overboard. The raft turns round, morally.
      t.baths++
      wet = 1
      damage(6)
      sky.splash(h, 2.4)
      const p = world(0, 0.2)
      ctx.place?.(p.x, p.z, raft.yaw)
      talk.pick(say.bath, { every: 3, urgent: true })
    } else {
      // A wall under the hero's feet: pull them towards the mast instead.
      for (const n of [1, 0.6, 0.2, 0]) {
        const p = world(ax * n, az * n)
        if (carry(st, p.x - h.x, p.z - h.z)) break
      }
    }
  }
  function pose(dt, time) {
    const a = free(raft.s - 2), b = free(raft.s + 2), high = sky.water(b.x, b.z) - sky.water(a.x, a.z)
    slope += (Math.atan2(high, 4) - slope) * (1 - Math.exp(-dt * 4))
    const crest = wave?.riding ? 1.3 * Math.min(1, wave.t / 1.4) * Math.min(1, Math.max(0, (waveEnd - raft.s) / 12)) : 0
    raft.lift += (crest - raft.lift) * (1 - Math.exp(-dt * 3))
    raft.y = sky.float(raft.x, raft.z) - 0.12 + raft.lift * (body.found ? 1 : 0)
    raft.roll += (clamp(tilt * -0.055, -0.16, 0.16) + 0.02 * Math.sin(time * 1.9) - raft.roll) * (1 - Math.exp(-dt * 3))
    raft.pitch += (slope - clamp(me.z, -2, 2) * -0.018 + (wave?.riding ? -0.14 - 0.16 * Math.min(1, dip) : 0) + 0.02 * Math.sin(time * 1.4) - raft.pitch) * (1 - Math.exp(-dt * 3.4))
    mesh.position.set(raft.x, raft.y, raft.z)
    mesh.rotation.set(raft.pitch, raft.yaw, raft.roll, 'YXZ')
    // Those on board
    const g = world(0.35, 0.75)
    gohachi.put(g)
    gohachi.face({ x: g.x - Math.sin(raft.yaw), z: g.z - Math.cos(raft.yaw) })
    gohachi.update(0)
    for (const m of mates) {
      const p = world(m.x, m.z)
      if (m.jump < 1) {
        m.jump = Math.min(1, m.jump + dt / 0.55)
        const k = m.jump
        p.x = m.from.x + (p.x - m.from.x) * k
        p.z = m.from.z + (p.z - m.from.z) * k
        p.y = m.from.y + (p.y - m.from.y) * k + 5 * k * (1 - k)
      }
      if (m.goat) {
        m.goat.position.set(p.x, p.y, p.z)
        m.goat.rotation.y += turn((m.goal && m.pace > 0.1 ? Math.atan2(-(m.goal.x - m.x), -(m.goal.z - m.z)) + raft.yaw : raft.yaw) - m.goat.rotation.y) * (1 - Math.exp(-dt * 5))
      } else {
        // Those who cross the deck look where they go, and walk.
        const walks = m.jump >= 1 && m.pace > 0.35 && m.goal
        m.turn = (m.turn ?? 0) + turn((walks ? Math.atan2(-(m.goal.x - m.x), -(m.goal.z - m.z)) : 0) - (m.turn ?? 0)) * (1 - Math.exp(-dt * 6))
        m.who.put(p)
        m.who.face({ x: p.x - Math.sin(raft.yaw + m.turn), z: p.z - Math.cos(raft.yaw + m.turn) })
        m.who.update(0)
        if (m.jump >= 1 && m.pace > 0.35) m.who.body?.drive?.({ x: p.x, y: p.y, z: p.z, yaw: m.who.yaw, speed: m.pace, grounded: true })
      }
    }
    if (!body.found) return
    const h = st.hero(), d = onDeck(h)
    body.lift(raft.y + top - Math.sin(raft.roll) * d.x - Math.sin(raft.pitch) * d.z - st.floor(h.x, h.z, h.y))
  }

  // ——— People to pick up ———
  function pickups(dt, h) {
    const reach = 2.4 + 0.25 * r.easy
    for (const o of stops) {
      if (o.state !== 'attend') continue
      const ahead = o.s - raft.s
      if (ahead < 46 && ahead > 9 && !o.called) o.called = talk.pick(say.call[o.id], { by: o.id, every: 1 }) ? 1 : 0
      if (Math.abs(ahead) < 2.6 && Math.abs(o.u - raft.u) < reach + 0.5) {
        o.state = 'bord'
        t.picked++
        t.crew.push(o.id)
        const from = { ...o.p }
        mates.push({ id: o.id, x: clamp(onDeck(o.p).x, -1.3, 1.3), z: 0, t: 0, next: 5.5, goal: null, from, jump: 0, who: o.who, goat: o.goat })
        st.bell(523)
        sky.splash(o.p, 1.2)
        quiet = 3
        talk.say(o.id, say.board[o.id], { urgent: true })
        st.after(4.4, () => {
          if (over) return
          const rule = o.id === 'ministre' && !mates.some((m) => m.id === 'tomeko') ? say.ruleAlone : say.rule[o.id]
          talk.line(rule, { urgent: true })
        })
        if (o.id === 'tomeko') jars.visible = true
        o.shelf = 'libre'
      } else if (ahead < -4.5) {
        if (o.chance++ || o.id === 'ministre' || o.s + 34 > waveAt - 12) {
          o.state = 'perdu'
          o.who?.show(false)
          if (o.goat) o.goat.visible = false
          talk.line(say.lost, { urgent: true })
        } else {
          talk.say(o.id, say.missed[o.id], { urgent: true })
          sky.splash(o.p, 2)
          o.s += 34
          o.called = 1
          anchor(o)
        }
      }
    }
    stops.forEach((o, i) => {
      if (o.state === 'perdu' || o.shelf === 'libre' && raft.s - o.s > 20) return refuges.hide(i)
      if (Math.abs(o.s - raft.s) > 60) return refuges.hide(i)
      const q = sky.local(o.p)
      refuges.set(i, { x: q.x, y: sky.float(o.p.x, o.p.z) - 0.36, z: q.z, yaw: o.p.yaw + 0.5, roll: 0.06 * Math.sin(st.clock * 1.6 + i) })
      if (o.state !== 'attend') return
      if (o.who && !((i + Math.floor(st.clock)) % 5)) o.who.gesture('salut')
      o.who?.face(h)
      if (o.goat) o.goat.rotation.y = Math.atan2(o.p.x - h.x, o.p.z - h.z)
    })
  }

  // ——— What hits, what is avoided ———
  function obstacles(dt) {
    let threat = null
    hurt = Math.max(0, hurt - dt)
    for (const o of hazards) {
      const ahead = o.s - raft.s, herd = herds[o.kind]
      if (ahead > r.eyes + 6 || ahead < -16) {
        if (o.shown) herd.hide(o.i)
        o.shown = false
        continue
      }
      o.shown = true
      o.t += dt
      const wide = beam + o.w, off = Math.abs(raft.u - o.u)
      if (!o.done && ahead > 0 && ahead < 17 && off < wide + 0.25 && (!threat || ahead < threat.s - raft.s)) threat = o
      if (!o.done && Math.abs(ahead) < 2.7 && off < wide) {
        o.done = true
        o.gone = 0.001
        o.away = Math.sign(o.u - raft.u) || 1
        t.hits++
        hurt = 0.5
        raft.v *= 0.35
        raft.du = -o.away * 1.4
        damage(r.hit)
        sky.splash(place(o.s, o.u), 2.4)
        sky.spray(place(o.s, o.u, 0.5), { count: 22, color: 0x9a6b3c, speed: 5, up: 5, size: 0.12, life: 0.9 })
        chorus(say.hit, { every: 4, urgent: true })
      } else if (!o.done && ahead < -2.7) {
        o.done = true
        if (off < wide + 0.8) chorus(say.dodge, { every: 11 })
      }
      if (o.gone) o.gone += dt
      const p = place(o.s, o.u + (o.gone ? o.away * o.gone * 2 : 0)), q = sky.local(p), { y } = junk[o.kind]
      herd.set(o.i, { x: q.x, y: sky.float(p.x, p.z) + y - (o.gone ? o.gone * 0.3 : 0), z: q.z, yaw: p.yaw + o.yaw + 0.12 * Math.sin(o.t) + o.gone, pitch: 0.06 * Math.sin(o.t * 1.3), roll: 0.09 * Math.cos(o.t * 1.1) + o.gone })
    }
    alarm.show(!!threat)
    if (threat) {
      const p = place(threat.s, threat.u, 0.12)
      alarm.move(p)
      alarm.fill(1 - (threat.s - raft.s) / 17)
    }
    return threat
  }
  function laundry(h) {
    let soon = null
    for (const o of lines) {
      const ahead = o.s - raft.s + me.z
      if (o.state === 'passe') continue
      if (ahead < 13 && o.state === 'loin') {
        o.state = 'annonce'
        st.bell(294)
        talk.pick(say.sheet, { by: 'gohachi', every: 1, urgent: true })
      }
      if (o.state === 'annonce') soon = Math.max(0, ahead)
      if (ahead > 0) continue
      o.state = 'passe'
      const high = h.grounded === false
      if (high) {
        t.jumped++
        st.bell(587)
        talk.pick(say.over, { every: 1, urgent: true })
      } else {
        t.sheets++
        blind = 3.2
        st.bell(196)
        talk.pick(say.under, { every: 1, urgent: true })
        o.mesh.visible = false
      }
    }
    return soon
  }

  // ——— The great wave ———
  function surge(dt, h) {
    if (t.wave) return
    if (!wave) {
      if (raft.s < waveAt - 11) return
      wave = { t: 0, warn: 3.4 + 0.5 * r.easy, riding: false, clean: true, said: 0 }
      st.bell(55)
      st.after(0.3, () => st.bell(49))
      talk.say('kaede', say.wave.kaede, { urgent: true })
      st.after(2.6, () => wave && talk.say('gohachi', say.wave.order, { urgent: true }))
      for (const m of mates) m.rush = m.id !== 'tomeko'
      if (mates.some((m) => m.id === 'tomeko')) st.after(5.6, () => wave && talk.say('tomeko', say.wave.tomeko))
      sky.strike()
    }
    const w = sky.wave, back = wave.riding ? 7.5 : 7.5 + 26 * Math.max(0, 1 - wave.t / wave.warn), p = place(Math.max(0, raft.s - back), 0)
    const q = sky.local(p), lane = free(raft.s - back)
    w.visible = true
    w.position.set(q.x, p.y - 0.4, q.z)
    w.rotation.y = lane.yaw
    w.scale.set(Math.min(26, lane.left + lane.right + 9), 5.4, 2.2)
    wave.t += dt
    if (!wave.riding) {
      if (wave.t > wave.warn) {
        wave.riding = true
        wave.t = 0
        st.bell(65.4)
        sky.strike(place(raft.s + 24, 4))
      }
      return
    }
    if (luck.chance(dt * 7)) sky.splash(place(raft.s - 4, luck.range(-3, 3)), 2.2)
    dip = nose(dip, dt, me.z)
    if (dip > 0.55 && wave.said < 2 && wave.t > 0.6) {
      wave.said++
      talk.pick(say.wave.dip, { by: 'gohachi', every: 2.5, urgent: true })
    }
    if (dip >= 1) {
      dip = 0.25
      wave.clean = false
      damage(r.hit * 0.8)
      sky.splash(world(0, -2.6), 3)
    }
    if (wave.t > 2.6 && dip < 0.3) {
      const line = luck.pick(say.wave.ride.filter(([who]) => who === 'gohachi' || mates.some((m) => m.id === who)))
      if (!wave.sung) wave.sung = talk.line(line, { urgent: true })
    }
    if (raft.s < waveEnd) return
    // It goes on without us.
    t.wave = true
    const { clean } = wave
    wave = null
    dip = 0
    w.visible = false
    for (const m of mates) m.rush = false
    sky.splash(world(0, 2.5), 3)
    talk.line(say.wave.after, { urgent: true })
    st.after(3.4, () => !over && (mates.some((m) => m.id === 'sokabe') ? talk.line(say.wave.count) : clean && talk.line(say.wave.clean)))
  }

  function remarks(dt) {
    quiet = Math.max(0, quiet - dt)
    // Somebody who changes sides says so at once, every time: it is the warning.
    // The captain answers one time out of two.
    const bold = cast.human && !wave && mates.find((m) => m.bleat)
    if (bold) {
      bold.bleat = false
      bold.who?.gesture('salut')
      talk.pick(say.paris, { by: 'ministre', every: 1, urgent: true })
      if (bets++ & 1) st.after(2.6, () => !over && !wave && talk.pick(say.goat, { by: 'gohachi', every: 9 }))
    }
    if (wave || quiet) return
    const want = me.z < -1.35 ? 'vite' : me.z > 1.35 ? 'lent' : ''
    paced = want && want === pace ? paced + dt : 0
    pace = want
    if (paced > 3.5) {
      talk.pick(want === 'vite' ? fast : slowly, { by: 'gohachi', every: 60 })
      paced = 0
    }
    if (!climbed && slope > 0.07 && talk.pick(say.climb, { by: 'gohachi', every: 60 })) climbed = true
    const goat = mates.find((m) => m.bleat)
    if (goat) {
      goat.bleat = false
      st.bell(740)
      if (goat.t > 6) talk.pick(say.goat, { by: 'gohachi', every: 9 })
    }
  }
  const fast = [say.fast], slowly = [say.slow]

  function finish() {
    over = { done: false }
    beacon.show(false)
    alarm.show(false)
    kaede.face(raft)
    const full = t.picked === 4, side = lens(st, { ...world(0, 0), y: raft.y }, { back: 9, up: 3.6, yaw: raft.yaw + 2.2 })
    // On the quay, never from the deck: the cupboard would fill the picture.
    const off = (p) => { const q = onDeck(p); return Math.max(Math.abs(q.x) - 2.2, Math.abs(q.z) - 5) }
    const clear = ({ from: e }) => Math.min(1, ...[0.25, 0.5, 0.75, 1].map((k) => off({ x: kaede.p.x + (e.x - kaede.p.x) * k, z: kaede.p.z + (e.z - kaede.p.z) * k }))) * 2
    const face = [0.4, -0.4, 0.9, -0.9, 1.4, -1.4].map((a) => ({ a, view: lens(st, kaede.p, { back: 3.3, up: 1.7, yaw: kaede.yaw + Math.PI + a }) })).sort((p, q) => clear(q.view) - 0.5 * Math.abs(q.a) - clear(p.view) + 0.5 * Math.abs(p.a))[0].view
    st.film([
      talk.shot(side, say.end[0]),
      talk.shot(face, [say.end[1][0], full ? say.end[1][1] : say.end[1][2] ?? say.end[1][1]], { start: () => { kaede.face({ x: (raft.x + face.from.x) / 2, z: (raft.z + face.from.z) / 2 }); kaede.gesture('montre') } }),
    ], () => (over.done = true))
  }

  // ——— Opening film ———
  pose(0.05, 0)
  const wide = lens(st, { ...world(0, 0), y: raft.y }, { back: 12, up: 5.5, yaw: raft.yaw - 0.7 })
  const far = lens(st, stops[0].p, { back: 7, up: 3.2, yaw: stops[0].p.yaw + 0.5 }), seat = lens(st, { ...world(0.35, 0.75), y: raft.y + top }, { back: 5.6, up: 2.6, yaw: raft.yaw + Math.PI - 0.6 })
  st.film([
    talk.shot({ ...wide, from2: { x: wide.from.x + (raft.x - wide.from.x) * 0.4, y: wide.from.y - 1.5, z: wide.from.z + (raft.z - wide.from.z) * 0.4 } }, say.film[0]),
    talk.shot(far, say.film[1], { start: () => sky.strike() }),
    talk.shot({ fov: 28, ...seat }, say.film[2]),
  ], () => {
    going = true
    talk.say('gohachi', say.mode, { urgent: true })
  })

  // ——— The camera of the ride ———
  // Whoever leans looks where they walk, and the player's own camera then hangs
  // under the hull. On board the lens follows the raft down the river instead: the
  // stick moves the hero on the deck, the picture always shows what is coming.
  let chase = null
  function follow(dt) {
    const { game } = ctx, ahead = free(raft.s + 5), speed = Math.max(0, raft.v - 4) * 0.22
    if (game?.turn && Math.abs(turn((game.yaw?.() ?? raft.yaw) - raft.yaw)) > 0.08) game.turn(raft.yaw, 1)
    const from = (back, up) => {
      const o = free(raft.s - back), short = Math.max(0, back - raft.s), u = clamp(raft.u - 0.7, -o.left, o.right)
      return {
        x: o.x + Math.cos(o.yaw) * u + Math.sin(o.yaw) * short, y: raft.y + up,
        z: o.z - Math.sin(o.yaw) * u + Math.cos(o.yaw) * short,
      }
    }
    // A wall or a low bridge behind: closer, then higher.
    let eye = null
    for (const [back, up] of [[6.4 + speed, 3.7], [5.2, 3.9], [4.1, 4.1], [3.1, 4.5]]) {
      eye = from(back, up)
      if (!(st.floor(eye.x, eye.z, eye.y) > eye.y - 0.4)) break
    }
    const to = { x: raft.x + (ahead.x - raft.x) * 0.62, y: raft.y + 1.15, z: raft.z + (ahead.z - raft.z) * 0.62 }
    if (!chase || Math.hypot(chase.from.x - eye.x, chase.from.z - eye.z) > 9) chase = { from: eye, to }
    const k = 1 - Math.exp(-dt * 4.5), slow = 1 - Math.exp(-dt * 2.6)
    for (const a of ['x', 'z']) {
      chase.from[a] += (eye[a] - chase.from[a]) * k
      chase.to[a] += (to[a] - chase.to[a]) * k
    }
    chase.from.y += (eye.y - chase.from.y) * slow
    chase.to.y += (to.y - chase.to.y) * slow
    body.show()
    return { from: { ...chase.from }, to: { ...chase.to }, fov: 56 + Math.min(8, speed * 6) }
  }

  const eyes = {
    kind: 'radeau', raft, mates, hazards, stops, lines, rules: r, free, world, length, reach: 2.4 + 0.25 * r.easy,
    get deck() { return me }, get tilt() { return tilt }, get wave() { return wave }, get blind() { return blind }, get cruise() { return cruise }, lifted: body.found,
  }
  return {
    update(dt, time, input = {}) {
      const shot = st.update(dt, time, input), h = st.hero()
      if (shot || !going || over) {
        pose(dt, time)
        if (over?.done) return { done: true }
        return { ...(shot ?? { hold: true }), text: '', vue: eyes }
      }
      blind = Math.max(0, blind - dt)
      sail(dt, h)
      for (const m of mates) m.pace = settle(m, dt, me, luck)
      surge(dt, h)
      pose(dt, time)
      const threat = obstacles(dt), soon = laundry(st.hero())
      pickups(dt, h)
      remarks(dt)
      sky.blow(gust ? 0.9 : wave ? 0.7 : 0.3, gust ? { x: Math.cos(raft.yaw) * gust.side, z: -Math.sin(raft.yaw) * gust.side } : null)
      sky.sign(gust && gust.warn > 0 ? 1 : 0, { ...h, y: raft.y + top }, gust ? { x: Math.cos(raft.yaw) * gust.side, z: -Math.sin(raft.yaw) * gust.side } : { x: 0, z: 1 })
      sky.u.dark.value = (r.eyes < 20 ? 0.62 : 0.36) + (blind > 0 ? 0.55 * Math.min(1, blind) : 0)
      const next = stops.find((o) => o.state === 'attend')
      beacon.show(!!next && next.s - raft.s < 60)
      if (next) {
        beacon.move({ ...next.p, y: next.p.y - 0.5 })
        beacon.update(dt, time)
      }
      alarm.update(dt, time)
      if (raft.hull <= 0) return fail(say.failed.hull)
      if (raft.s >= length - 0.6) {
        if (t.picked < 2) return fail(say.failed.empty)
        finish()
      }
      const words = say.text
      const text = wave ? (wave.riding ? words.ride : words.back) : soon !== null ? words.jump : blind > 0 ? words.blind : threat ? words.dodge
        : next && next.s - raft.s < 50 ? words.pick.replace('{W}', talk.text(say.wait[next.id])) : words.go
      const goal = next && next.s - raft.s < 60 ? { name: talk.text(say.wait[next.id]), x: next.p.x, z: next.p.z } : { name: talk.text(say.wait.end), x: quay.x, z: quay.z }
      return { text, target: goal, meter: raft.hull / 100, view: follow(dt), vue: eyes }
    },
    clear: st.clear,
  }
  function fail(list) {
    t.tries[1]++
    return { failed: talk.text(choose(list, tries)) }
  }
}
