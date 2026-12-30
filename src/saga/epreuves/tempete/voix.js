import { stage } from '../action/stage.js'
import { water } from '../ruse/rue.js'
import { along } from '../action/streets.js'
import { rules, bearing, note } from './regles.js'
import { voices, posts as rooted, homeward } from './plan.js'
import { talker, opening, choose } from './parole.js'
import { storm, gale, cracks, lens, elbow, build, shapes, circle, troop } from './scene.js'
import { forms, attire, lantern } from './formes.js'
import { decor } from './decor.js'
import { figurants } from '../action/figurants.js'

const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// Third phase: three voices in the dark, one of them the right one. Then the
// way back, with someone who gives marks.
// A child is not as tall as everybody else: hats and birds must know it.
const eyeOf = (person) => person.body?.eye ?? 1.6
export function voix(ctx) {
  const { t, tries, start, cast } = opening(ctx, 2), r = rules(ctx.options?.twist, tries), { run } = ctx, { lost } = cast, say = cast.say.voix, set = decor(cast.props)
  Object.assign(t, { breath: r.breath, holes: 0, swept: 0, decoys: 0, left: 1, waits: 0 })
  const st = stage(ctx, 'tempete.voix', { flooded: true }), { map, luck } = st, talk = talker(st, cast)
  const night = 0.8, sky = storm(st, { dark: 0.4, level: 0.42 + r.rise * 0.4, junk: 26, sand: set.sand })
  const on = (p) => ({ x: p.x, z: p.z, y: map.height(p.x, p.z) ?? start.y })
  // Everybody ends up where the hero starts: rather a quay than a canal, once the water is gone.
  const wet = water(ctx), ashore = (p) => (wet(p.x, p.z, p.y) ? map.all().filter((s) => s.room >= 2 && !wet(s.x, s.z, s.y) && flat(s, p) < 70).sort((a, b) => flat(a, p) - flat(b, p))[0] ?? p : p)
  const where = voices(map, luck), home = on(ashore(map.nearest(start.x, start.z) ?? start))
  const tight = elbow(ctx, home)
  // Nobody waits with a lantern on top of a boiler or of a crate: the street goes on around.
  const firm = (p) => { const { y } = on(p); return [[1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1]].every(([a, b]) => y - ctx.floor(p.x + a, p.z + b, y) < 0.8) }
  // They will not stay where they are heard first: the wind takes them away
  // once, and the second time they have to be caught on the run.
  const legs = [], leg = (from, distance, avoid) => {
    const to = map.spots(1, luck, { far: [10, 120], room: 2, spread: 22, avoid, score: (s) => -Math.abs(flat(s, from) - distance) - 0.6 * Math.max(0, 40 - flat(s, home)) })[0]
    const line = to && flat(to, from) > 24 ? map.path(from, to) : []
    if (line.length > 1) legs.push({ to, road: along(line) })
    return line.length > 1 ? to : from
  }
  const second = leg(where.truth, 60, [where.truth, home]), last = leg(second, 66, [second, home, where.truth])
  const drift = { n: 0, s: 0, state: legs.length ? 'attend' : 'non', said: 0 }
  const way = homeward(map, luck, last, home)

  // ——— Posts, with a lamp on each ———
  const posts = rooted(map, luck, [map.path(home, where.truth), map.path(home, where.bird), map.path(home, where.barrel), map.path(where.bird, where.truth), map.path(where.barrel, where.truth), map.path(where.truth, second), ...way.roads].filter((l) => l.length > 1), { every: 13, limit: 56 }).map(on)
  if (posts.length) {
    const stand = troop(sky.here, st.mat, posts.length, (b) => { shapes.post(b); forms.lamp(b) })
    posts.forEach((p, i) => stand.set(i, { ...sky.local(p), yaw: i * 1.9 }))
  }
  const grab = circle(st.root, { ...(posts[0] ?? home), r: 1.6, color: 0x9fd8ff })
  grab.show(false)

  // ——— Who is out there ———
  // Two metres from the hero, who starts here and comes back here, on the widest side.
  const aside = Array.from({ length: 16 }, (_, i) => ({ x: start.x + 2.2 * Math.sin(i * 0.3927), z: start.z + 2.2 * Math.cos(i * 0.3927) }))
    .filter((p) => map.clear(home, p, 0.4)).sort((a, b) => map.room(b.x, b.z) - map.room(a.x, a.z))[0] ?? home
  const kaede = st.person(talk.body('kaede'), on(aside))
  const perch = on(where.truth), raftOf = build(st.root, st.mat, { ...perch, y: sky.water(perch.x, perch.z) }, set.toit.draw)
  const crew = lost.crew?.length ?? { solo: 1, groupe: 3, chose: 1 }[lost.mode]
  const lostOnes = Array.from({ length: crew }, (_, i) => {
    const p = { x: perch.x + (i - (crew - 1) / 2) * 0.7, y: sky.water(perch.x, perch.z) + 0.72, z: perch.z + (i % 2) * 0.3 }
    return st.person(lost.crew ? lost.crew[i] : i ? { seed: 90 + i * 31 } : lost.mode === 'chose' ? talk.body('ryosaku') : lost.actor ?? { seed: 90 }, p)
  })
  const [guide] = lostOnes, parcel = lost.mode === 'chose' ? build(st.root, st.mat, { ...perch }, forms.parcel) : null
  const birdPost = on(where.bird), box = build(st.root, st.mat, { ...birdPost, y: birdPost.y }, shapes.crate), bird = build(st.root, st.mat, { ...birdPost, y: birdPost.y + 0.96 }, set.oiseau.draw)
  box.rotation.y = 0.4
  bird.scale.setScalar(set.oiseau.size ?? 1)
  const tun = on(where.barrel), kyuta = st.person(talk.body('kyuta'), { ...tun, y: tun.y + 0.1 }), tub = build(st.root, st.mat, { ...tun }, shapes.barrel)
  tub.scale.set(1.35, 1.1, 1.35)
  const sources = {
    truth: { id: 'truth', by: 'X', lines: say.calls, p: perch }, bird: { id: 'bird', by: 'cancan', lines: say.bird, p: birdPost }, barrel: { id: 'barrel', by: 'kyuta', lines: say.barrel, p: tun },
  }

  // ——— The scenery of the way back ———
  const [W1, W2] = way.stops.length > 2 ? way.stops : [null, null]
  const gate = { p: on(W1 ?? { x: (perch.x + home.x) / 2, z: (perch.z + home.z) / 2 }), t: -1, mesh: null }
  if (W1) {
    const road = along(way.roads[0]), last = road.at(road.length)
    gate.mesh = build(st.root, st.mat, { ...gate.p, yaw: last.yaw }, forms.gate)
    gate.mesh.scale.setScalar(clamp((2 * map.room(gate.p.x, gate.p.z) + 1.5) / 7, 0.55, 1.05))
  }
  const hat = build(st.root, st.mat, { ...home }, set.chapeau.draw)
  hat.visible = false
  const crowd = st.add(figurants(sky.here, st.mat, { count: 28, looks: [1, 2, 5, 12], use: ['carry', 'cheer', 'cower'], gear: { ...attire(set.sand), right: lantern } }))
  crowd.group.name = 'foule'
  const fissures = cracks(st, sky, {
    warn: r.crackWarn, r: 2.1,
    fell(c) {
      t.holes++
      const h = st.hero(), d = Math.max(0.3, flat(h, c))
      stumble = { x: (h.x - c.x) / d, z: (h.z - c.z) / d, left: 0.45 }
      talk.pick(say.hole, { by: 'X', every: 2, urgent: true })
    },
    dodged: () => talk.pick(say.dodged, { by: 'X', every: 14 }),
  })

  let mode = 'film', heard = null, listening = false, callIn = 3.5, turnOf = 0, clue = 0, left = r.perch, late = 0, stumble = null, over = null, crackIn = 3
  let part = 0, lane = null, hatIs = 'tete', hatDone = false, hatAt = null, legClock = 0, away = false, chase = null, chainAt = [], chained = 0, near = null, before = null, vx = 0, vz = 0, talking = 0
  const crumbs = [], tail = lostOnes.map(() => 0)

  // ——— The great gusts: here, only a post or a wall will do ———
  const hand = (h) => {
    near = null
    let best = 1.9
    for (const p of posts) {
      const d = flat(p, h)
      if (d < best) {
        best = d
        near = p
      }
    }
    return !!near && wrath.idle > 0.2
  }
  const wrath = gale(st, sky, r, {
    first: 13, every: r.storm, big: true, held: hand,
    on(stage) {
      // The gust that takes the roof away has its own words, from the roof.
      if (stage !== 'annonce' || drift.state === 'pret') return
      const close = closest()
      if (mode === 'cherche' && close === 'bird') talk.pick(say.warnBird, { by: 'cancan', as: unseen('bird'), every: 4, urgent: true })
      else talk.pick(say.warn, { by: 'X', as: unseen('truth'), every: 4, urgent: true })
    },
    fall() {
      t.swept++
      t.breath--
      sky.splash(st.hero(), 2)
      st.after(1.5, () => {
        if (over) return
        if (mode === 'cherche' && closest() === 'bird') talk.pick(say.sweptBird, { by: 'cancan', as: unseen('bird'), every: 2, urgent: true })
        else talk.pick(say.swept, { by: 'X', as: unseen('truth'), every: 2, urgent: true })
      })
    },
    brave: () => talk.pick(mode === 'retour' ? say.cling : say.held, { by: 'X', as: unseen('truth'), every: 26 }),
  })
  // A name on screen would tell who is calling before anybody has listened.
  const unseen = (id) => (mode === 'cherche' && st.gap(sources[id].p) >= 24 ? say.names.none : null)
  const closest = () => Object.values(sources).filter((s) => !s.found).reduce((a, b) => (st.gap(b.p) < st.gap(a.p) ? b : a)).id

  // ——— Searching ———
  // A call always tells its tone. Where it comes from is only for who stands still.
  function call(dt, h) {
    callIn -= dt
    const quiet = wrath.idle >= (r.deaf ? 1.7 : 0.8)
    // Whoever stops gets an answer at once, then the others, one by one.
    if (quiet && !listening) callIn = Math.min(callIn, 0.05)
    listening = quiet
    if (callIn > 0 || wrath.stage !== 'calme' || !['attend', 'fini', 'non'].includes(drift.state)) return
    const others = [sources.bird, sources.barrel].filter((s) => !s.found), s = turnOf % 2 === 0 && others.length ? others[(turnOf >> 1) % others.length] : sources.truth
    const d = st.gap(s.p), known = d < 24
    const muffled = r.deaf && !quiet
    const words = muffled ? luck.pick(say.scraps) : pool(s)
    const who = known ? talk.name(talk.by(s.by, words)) : say.names.none
    if (!st.say(who, talk.text(words), { urgent: quiet })) return
    if (!muffled) s.left.pop()
    turnOf++
    callIn = quiet ? 2.7 : 4.5
    if (!quiet) return
    const off = r.error * clamp(d / 60, 0.15, 1), a = luck.range(0, 6.28)
    heard = { id: s.id, sly: s.lines === say.mimic, words: talk.text(words), x: s.p.x + Math.sin(a) * off, z: s.p.z + Math.cos(a) * off, left: r.memory, known }
    const way = Math.atan2(heard.x - h.x, heard.z - h.z)
    for (let i = 0; i < 4; i++) st.after(i * 0.16, () => sky.ring({ x: h.x + Math.sin(way) * (2.2 + i * 1.7), z: h.z + Math.cos(way) * (2.2 + i * 1.7), y: h.y }, 1.3 - i * 0.2, 0xcfe9ff, 0.9))
    st.bell(s.id === 'truth' ? 262 : s.id === 'bird' ? 392 : 165)
  }
  function pool(s) {
    if (!s.left?.length) s.left = luck.shuffle(s.lines)
    return s.left[s.left.length - 1]
  }
  // Lines one after the other, without stopping the player.
  function scene(lines, then) {
    let delay = 0
    for (const line of lines) {
      st.after(delay, () => !over && talk.line(line, { urgent: true }))
      delay += 1.4 + talk.text(line[1]).split(/\s+/).length / 3
    }
    callIn = Math.max(callIn, delay + 0.5)
    listening = true
    talking = st.clock + delay
    if (then) st.after(delay, () => !over && then())
  }
  function meet(h) {
    if (!sources.bird.found && flat(h, birdPost) < 3) {
      sources.bird.found = true
      t.decoys++
      st.bell(659)
      scene(say.foundBird, () => {
        talk.say('cancan', say.birdHelps, { urgent: true })
        clue = 11
      })
    }
    if (!sources.barrel.found && flat(h, tun) < 3) {
      sources.barrel.found = true
      t.decoys++
      kyuta.face(h)
      st.bell(147)
      scene(say.foundBarrel, () => (clue = 11))
    }
    // One meeting at a time: the bird finishes its sentence first.
    if (st.clock > talking && flat(h, perch) < 3.6 && (drift.state === 'fuite' || drift.state === 'fini' || drift.state === 'non') && !wrath.wind.blowing) find(h)
  }
  function leaving(dt, h) {
    const near = flat(h, perch), leg = legs[drift.n]
    if (drift.state === 'attend' && wrath.stage === 'calme' && near < (drift.n ? 21 : 31)) {
      heard = null
      clue = 0
      if (drift.n) {
        // Second time: no gust, the rope simply gives way.
        drift.state = 'craque'
        drift.left = 1.3 + 0.4 * r.easy
        wrath.wind.calm(26)
        crackIn = 3.5
        st.bell(87)
        sky.strike({ x: perch.x + 10, y: perch.y, z: perch.z + 8 })
        talk.say('X', say.drift.again, { urgent: true })
      } else {
        // Almost there: the wind picks up the roof and those who sit on it.
        drift.state = 'pret'
        wrath.wind.call()
        st.after(1.1, () => !over && talk.say('X', say.drift.go, { urgent: true }))
      }
    }
    if (drift.state === 'craque' && (drift.left -= dt) < 0) {
      drift.state = 'fuite'
      drift.s = 0
      sky.splash(perch, 3)
    }
    if (drift.state === 'pret' && wrath.wind.blowing) {
      drift.state = 'part'
      drift.s = 0
      sky.splash(perch, 3)
      sky.strike({ x: perch.x + 12, y: perch.y, z: perch.z - 6 })
      st.after(1.2, () => !over && talk.say('X', say.drift.on, { urgent: true }))
    }
    const flees = drift.state === 'fuite'
    if (drift.state !== 'part' && !flees) return
    // In flight it slows down when nobody follows: this is a chase, not a loss.
    drift.s = Math.min(leg.road.length, drift.s + dt * (flees ? clamp(6.4 - 0.5 * r.easy - 0.09 * Math.max(0, near - 12), 3.6, Math.min(6.4, 2.5 + drift.s)) : Math.min(13, 4 + drift.s)))
    const q = leg.road.at(drift.s)
    perch.x = q.x
    perch.z = q.z
    perch.y = map.height(q.x, q.z) ?? perch.y
    raftOf.position.x = q.x
    raftOf.position.z = q.z
    raftOf.rotation.y += dt * (flees ? 1.1 : 2.4)
    lostOnes.forEach((p, i) => {
      const a = raftOf.rotation.y, u = (i - (crew - 1) / 2) * 0.7
      p.p.x = q.x + Math.cos(a) * u
      p.p.z = q.z - Math.sin(a) * u
    })
    if (luck.chance(dt * 5)) sky.splash(perch, 1.4)
    if (flees) {
      if (drift.s > 9) talk.pick(say.drift.along, { by: 'X', every: 5 })
      if ((crackIn -= dt) <= 0) {
        crackIn = r.crackEvery
        ahead(h)
      }
    }
    if (drift.s < leg.road.length) return
    drift.n++
    drift.state = legs[drift.n] ? 'attend' : 'fini'
    callIn = flees ? 4 : 6.5
    listening = true
    if (flees) return talk.say('X', say.drift.missed, { urgent: true })
    st.after(1, () => !over && mode === 'cherche' && talk.say('X', say.drift.there, { urgent: true }))
    // New rule: from now on, one of the wrong voices grumbles too.
    if (sources.bird.found) return
    sources.bird.lines = say.mimic
    sources.bird.left = null
    st.after(5, () => !over && mode === 'cherche' && !sources.bird.found && talk.line(say.learnt, { urgent: true }))
  }
  // A crack where the hero will be, if they keep going.
  function ahead(h) {
    const lead = r.crackWarn * 0.85, x = h.x + vx * lead, z = h.z + vz * lead
    fissures.open(map.open(x, z) ? { x, z, y: h.y } : { x: h.x, z: h.z, y: h.y })
  }
  function find(h) {
    mode = 'film'
    sources.truth.found = true
    if (parcel) guide.wear(parcel)
    grab.show(false)
    t.left = clamp(left / r.perch, 0, 1)
    sky.strike({ x: perch.x + 14, y: perch.y, z: perch.z + 9 })
    for (const p of lostOnes) p.face(h)
    const lines = say.found[lost.mode], first = lens(st, { ...perch, y: guide.p.y }, { back: 4.6, up: 1.5, yaw: Math.atan2(h.x - perch.x, h.z - perch.z) }), second = lens(st, { ...perch, y: guide.p.y }, { back: 5, up: 2, yaw: Math.atan2(h.x - perch.x, h.z - perch.z) + 0.8 })
    st.film([
      facing(guide, first, ['X', lines[0]], () => guide.gesture('salut')),
      facing(guide, second, ['X', lines[1]]),
      facing(guide, first, ['X', lines[2]], () => guide.gesture('montre')),
    ], () => {
      mode = 'retour'
      st.say('hero', talk.text(say.hero), { urgent: true })
      wrath.wind.calm(9)
      lane = W1 ? { x: gate.p.x, z: gate.p.z } : home
      part = W1 ? 0 : 2
      if (!W1) st.after(6, surge)
      crackIn = 4
      crumbs.push({ x: perch.x, z: perch.z }, { x: h.x, z: h.z })
    })
  }

  // ——— Bringing them back ———
  function company(dt, h) {
    const end = crumbs[crumbs.length - 1]
    if (flat(end, h) > 0.7) crumbs.push({ x: h.x, z: h.z })
    const gap = flat(guide.p, h), blown = wrath.wind.blowing
    if (!away && gap > 15.5 && !blown) {
      away = true
      t.waits++
      talk.pick(say.far, { by: 'X', every: 5, urgent: true })
    } else if (away && gap < 9) away = false
    const stop = away || blown || hatIs === 'cherche'
    lostOnes.forEach((p, i) => {
      if (stop) {
        if (i || hatIs !== 'cherche') p.stop()
        p.face(hatIs === 'cherche' && i === 0 && hatAt ? hatAt : h)
        return
      }
      // Everyone walks in the steps of the hero, one behind the other.
      const keep = 2.1 + i * 1.25, leader = i ? lostOnes[i - 1].p : h
      const k = Math.min(tail[i], crumbs.length - 1), q = crumbs[k]
      if (flat(p.p, q) < 0.9 && k < crumbs.length - 1) tail[i] = k + 1
      if (flat(p.p, leader) > (i ? 1.25 : keep)) p.follow([crumbs[tail[i]]], gap > 7 ? 7.6 : 5.6)
      else {
        p.stop()
        p.face(h)
      }
    })
    // What everybody has already walked on is no longer needed.
    const done = Math.min(...tail)
    if (done > 60) {
      crumbs.splice(0, done - 2)
      for (let i = 0; i < tail.length; i++) tail[i] -= done - 2
    }
    if (parcel) parcel.position.set(guide.p.x - Math.sin(guide.yaw) * 0.42, guide.p.y + 0.82, guide.p.z - Math.cos(guide.yaw) * 0.42)
  }
  function lostHat(h) {
    const p = guide.p, spot = map.spots(1, luck, { far: [0, 400], room: 1, spread: 2, score: (s) => -Math.abs(flat(s, p) - 11) - (flat(s, h) < 6 ? 8 : 0) })[0] ?? on(p)
    hatIs = 'cherche'
    hatAt = on(spot)
    hat.visible = true
    talk.say('X', say.hat.lost, { urgent: true })
    const path = map.path(p, hatAt)
    guide.follow(path.length > 1 ? path : [hatAt], 5)
    wrath.wind.calm(12)
  }
  function gotHat() {
    hatIs = 'tete'
    hatAt = null
    guide.wear(hat)
    st.bell(587)
    talk.say('X', say.hat.found, { urgent: true })
    st.after(2.6, () => !over && talk.say('X', say.hat.keep, { urgent: true }))
    // The shortest way back to the steps of the hero.
    crumbs.length = 0
    crumbs.push({ ...guide.p }, { x: st.hero().x, z: st.hero().z })
    tail.fill(0)
  }
  const { facing } = talk
  function fall() {
    mode = 'film'
    gate.t = 0
    // Whoever was still walking would walk out of the picture.
    for (const p of lostOnes) p.stop()
    const one = lens(st, guide.p, { back: 4, up: 1.7, yaw: guide.yaw + Math.PI - 0.5 }), two = lens(st, guide.p, { back: 3.2, up: 1.6, yaw: guide.yaw + Math.PI })
    const { p } = gate, side = lens(st, p, { back: 15, up: 4.5, yaw: gate.mesh.rotation.y + 0.5, aim: 3 })
    st.film([
      talk.shot(side, say.gate[0], { start: () => sky.strike({ x: p.x + 3, y: p.y + 4, z: p.z }) }),
      facing(guide, one, say.gate[1]),
      facing(guide, two, say.gate[2], () => guide.gesture('montre')),
    ], () => {
      mode = 'retour'
      part = 1
      legClock = 0
      lane = { x: W2.x, z: W2.z }
      wrath.wind.calm(8)
    })
  }
  // The wave, measured in walking metres to the finish, whatever the road taken.
  function surge() {
    if (chase || over) return
    const h = st.hero(), field = map.from(home), path = map.path(h, home), road = along(path.length > 1 ? path : [h, home])
    part = 2
    lane = home
    // The field walks from square to square, a little longer than the road drawn.
    const walk = (p) => { const d = field(p.x, p.z); return Number.isFinite(d) ? d : 0 }
    const far = Math.max(walk(h), walk(guide.p), road.length, 12)
    chase = { walk, road, left: far + 26 + 4 * r.easy, far, near: 0 }
    st.bell(49)
    talk.say('kaede', say.wave.kaede, { urgent: true })
    st.after(1.5, () => !over && talk.say('X', say.wave.lost, { urgent: true }))
    sky.strike(road.at(0))
    // The whole district came out with its lanterns.
    const from = Math.max(6, road.length - 46), all = Math.min(28, Math.floor((road.length - from) / 1.75))
    for (let i = 0; i < all; i++) {
      const s = road.length - 1.5 - i * 1.75, q = road.at(s), side = i % 2 ? 1 : -1
      const spot = [2.6, 2, 1.4, 0].map((w) => ({ x: q.x + Math.cos(q.yaw) * w * side, z: q.z - Math.sin(q.yaw) * w * side })).find((p) => map.open(p.x, p.z) && firm(p))
      if (spot) chainAt.push({ ...on(spot), yaw: q.yaw + side * Math.PI / 2, s })
    }
    say.chain.forEach(([id], i) => {
      const spot = chainAt[Math.max(0, chainAt.length - 2 - i * 5)] ?? home
      // This one steps into the line instead of somebody without a name.
      spot.taken = true
      const p = st.person(talk.body(id), on({ x: spot.x, z: spot.z }))
      p.face(road.at(0))
      friends.push(p)
    })
  }
  const friends = []
  function pursuit(dt, h) {
    if (!chase) return
    // It hurries when it is left behind: a wave nobody sees frightens nobody.
    chase.left -= clamp(r.wave + 0.16 * ((chase.gap ?? 20) - 10), r.wave, 7.4) * dt
    const { road, walk } = chase, s = (chase.crest = road.length * (1 - chase.left / chase.far)), q = road.at(clamp(s, 0, road.length)), w = sky.wave, back = Math.max(0, -s)
    const x = q.x + Math.sin(q.yaw) * back, z = q.z + Math.cos(q.yaw) * back, p = sky.local({ x, y: 0, z })
    w.visible = true
    w.position.set(p.x, sky.water(x, z) - 0.5, p.z)
    w.rotation.y = q.yaw
    w.scale.set(17, 4.8, 2.4)
    if (luck.chance(dt * 6)) sky.splash({ x: x + luck.range(-3, 3), z: z + luck.range(-3, 3) }, 2)
    // The field only knows streets: in an alley it ignores, it says "far" while one
    // is getting closer. So the straight line counts too, ground gained is kept,
    // and turning back costs slowly. Whoever walks into the crest is caught anyway.
    const mine = (k, p) => (chase[k] = Math.min(walk(p), 4 + 1.5 * flat(p, home), (chase[k] ?? chase.far) + 1.5 * dt)), me = mine('me', h)
    chase.gap = chase.left - Math.max(mine('them', guide.p), me)
    if (s > 0 && flat(h, { x, z }) < 2.2) chase.gap = -1
    chase.done = road.length * (1 - me / chase.far)
    if (chase.gap < 13 && st.clock > chase.near) {
      chase.near = st.clock + 6
      talk.pick(say.wave.near, { by: 'X', every: 3, urgent: true })
    }
    // Every lantern one passes has something to say.
    while (chained < say.chain.length && me < 40 - chained * 9) {
      const line = say.chain[chained]
      if (!talk.line(line)) break
      friends[chained]?.gesture('salut')
      chained++
    }
    sky.dim(night - (night - 0.3) * clamp(1 - me / 45, 0, 1))
  }
  function finish(h) {
    over = { done: false }
    mode = 'film'
    if (chase) sky.wave.visible = false
    fissures.live.forEach((c) => (c.t = 99))
    sky.rise(0.2, 0.08)
    sky.splash(chase ? chase.road.at(Math.max(0, chase.road.length - 9)) : h, 3)
    kaede.face(h)
    for (const p of lostOnes) {
      p.stop()
      p.face(kaede.p)
    }
    for (const p of friends) p.face(h)
    const n = note(t, run.failures), others = [h, kaede.p, ...lostOnes.map((p) => p.p), ...friends.map((p) => p.p), ...chainAt.filter((p) => !p.taken)], face = (p, o) => lens(st, p, { back: 3.4, up: 1.7, others, ...o })
    const view = lens(st, home, { back: 10, up: 4.4, yaw: kaede.yaw + 2.5, tight })
    // The hands that were too far away, or that nobody had time to hear.
    const hands = say.chain.slice(chained).slice(0, 2).flatMap((line) => {
      const p = friends[say.chain.indexOf(line)]
      return p ? [talk.shot(face(p.p, { back: 3.6, up: 1.9, yaw: Math.atan2(h.x - p.p.x, h.z - p.p.z) + 0.5 }), line, { start: () => p.gesture('salut') })] : []
    })
    const side = Math.atan2(h.x - kaede.p.x, h.z - kaede.p.z), hello = face(kaede.p, { yaw: side }), bye = face(kaede.p, { back: 2.9, yaw: side + 0.3 })
    st.film([
      ...hands,
      talk.shot({ ...view, to2: { ...view.to, y: view.to.y + 0.4 } }, ['kaede', say.end.count], { start: () => { flying = false; kaede.wear(bird) } }),
      facing(kaede, hello, ['kaede', say.end.you], () => kaede.gesture('montre')),
      facing(guide, face(guide.p, { yaw: Math.atan2(kaede.p.x - guide.p.x, kaede.p.z - guide.p.z) }), ['X', cast.say.verdict(n, lost.mode === 'groupe')], () => guide.gesture('donne')),
      facing(kaede, face(kaede.p, { back: 2.7, up: 1.75, aim: 1.4, yaw: side + 0.6 }), ['cancan', say.end.bird]),
      facing(kaede, bye, ['kaede', say.end.last]),
    ], () => (over.done = true))
  }

  // ——— Things that live on their own ———
  let flying = true
  // On the shoulder, and no larger than a bird seen from close up.
  const perched = () => {
    const c = Math.cos(kaede.yaw), s = Math.sin(kaede.yaw)
    bird.scale.setScalar(1)
    bird.position.set(kaede.p.x + 0.2 * c, kaede.p.y + eyeOf(kaede) * 0.86, kaede.p.z - 0.2 * s)
    bird.rotation.set(0, kaede.yaw, 0)
  }
  st.add({
    update(dt, time) {
      const y = sky.float(perch.x, perch.z), h = st.hero()
      raftOf.position.y = y - 0.05
      if (!sources.truth.found) lostOnes.forEach((p, i) => (p.p.y = y + 0.72 - 0.02 * i))
      if (parcel && !sources.truth.found) parcel.position.set(perch.x + 0.4, y + 0.72, perch.z - 0.35)
      kyuta.p.y = tun.y + 0.1
      if (gate.t >= 0 && gate.mesh) {
        const was = gate.t
        gate.t += dt
        const k = clamp((gate.t - 0.9) / 1.5, 0, 1)
        gate.mesh.rotation.x = -1.42 * k * k + (gate.t < 0.9 ? 0.02 * Math.sin(gate.t * 50) : 0)
        if (was < 2.4 && gate.t >= 2.4) {
          st.bell(41.2)
          for (let i = -2; i <= 2; i++) sky.splash({ x: gate.p.x + Math.cos(gate.mesh.rotation.y) * i * 2 - Math.sin(gate.mesh.rotation.y) * 5, z: gate.p.z - Math.sin(gate.mesh.rotation.y) * i * 2 - Math.cos(gate.mesh.rotation.y) * 5 }, 3)
          sky.spray(gate.p, { count: 60, color: 0x8a5a4a, speed: 7, up: 8, size: 0.16, life: 1.3 })
        }
      }
      if (hat.visible) {
        if (hatAt) hat.position.set(hatAt.x, sky.float(hatAt.x, hatAt.z) + 0.03, hatAt.z)
        else hat.position.set(guide.p.x, guide.p.y + eyeOf(guide) + 0.05, guide.p.z)
        hat.rotation.y += dt * (hatAt ? 0.8 : 0)
      }
      // Once found, the bird does not leave its audience.
      if (!flying) perched()
      else if (sources.bird.found) {
        const k = 1 - Math.exp(-dt * 4)
        bird.position.x += (h.x + Math.cos(h.yaw) * 0.55 - bird.position.x) * k
        bird.position.z += (h.z - Math.sin(h.yaw) * 0.55 - bird.position.z) * k
        bird.position.y += (h.y + 1.72 + 0.09 * Math.sin(time * 6) - bird.position.y) * k
        bird.rotation.y = h.yaw
      } else {
        bird.rotation.y = 0.8 * Math.sin(time * 0.9)
        bird.rotation.x = 0.12 * Math.sin(time * 5)
      }
      chainAt.forEach((p, i) => {
        if (p.taken) return crowd.hide(i)
        const q = sky.local(p)
        // They wave their lantern, jump for joy once the hero has gone by, and
        // duck when they see what comes behind.
        const past = chase?.done > p.s + 1, soaked = chase?.crest > p.s - 8, { lag } = crowd.people?.[i] ?? { lag: 0 }
        crowd.set(i, { ...q, y: p.y, yaw: p.yaw + 0.16 * Math.sin(time * 1.4 + i * 1.3), act: over ? 'cheer' : soaked ? 'cower' : past ? 'cheer' : 'carry', stride: (0.3 + 0.1 * Math.sin(time * 2.6 + i) - lag) * 1.5 })
      })
    },
  })

  // ——— Opening film ———
  const sight = Math.atan2(where.truth.x - home.x, where.truth.z - home.z)
  const wide = lens(st, home, { back: 13, up: 6.5, yaw: sight + Math.PI, tight }), close = lens(st, kaede.p, { back: 4, up: 1.7, yaw: Math.atan2(start.x - kaede.p.x, start.z - kaede.p.z) + 1.25 }), spy = lens(st, { ...birdPost, y: birdPost.y }, { back: 3, up: 1.7, yaw: 0.7 })
  kaede.face(start)
  st.film([
    talk.shot(wide, say.film[0], { start: () => (darkening = true) }),
    facing(kaede, close, say.film[1], () => kaede.gesture('montre')),
    { ...facing(kaede, { ...close, to: { ...close.to, y: close.to.y + 0.12 }, fov: (close.fov ?? 46) * 0.8 }, say.film[2]), seconds: 4.4 },
    { ...spy, seconds: 2.1, start: () => { sky.strike(); st.bell(1046) } },
  ], () => {
    mode = 'cherche'
    // Nobody calls before the advice is over, unless the hero moves and stops.
    talk.line(say.mode, { urgent: true })
    callIn = 1.2 + talk.text(say.mode[1]).split(/\s+/).length / 2.9
    listening = true
  })
  let darkening = false, gloom = 0.4

  const eyes = {
    kind: 'voix', posts, wind: wrath.wind, cracks: fissures.live, rules: r, home, perch, friends,
    get mode() { return mode }, get heard() { return heard }, get clue() { return clue }, get near() { return near }, get guide() { return guide.p }, get away() { return away },
    get hat() { return hatIs === 'cherche' ? hatAt : null }, get chase() { return chase }, get part() { return part }, get breath() { return t.breath }, get left() { return left }, get drift() { return drift.state }, get covered() { return wrath.covered }, get idle() { return wrath.idle },
  }
  return {
    update(dt, time, input = {}) {
      const shot = st.update(dt, time, input), h = st.hero()
      if (darkening && gloom < night) sky.dim(gloom = Math.min(night, gloom + dt * 0.12))
      if (shot) return { ...shot, text: '', vue: eyes }
      if (over?.done) return { done: true }
      if (over || mode === 'film') return { hold: true, vue: eyes }
      const words = say.text, stage = wrath.stage
      wrath.feel(h, dt)
      if (before && dt > 0) {
        vx += ((h.x - before.x) / dt - vx) * 0.2
        vz += ((h.z - before.z) / dt - vz) * 0.2
      }
      before = { x: h.x, z: h.z }
      if (stumble) {
        wrath.shove(h, dt, stumble.x, stumble.z, 7)
        if ((stumble.left -= dt) <= 0) stumble = null
      }
      // Up to the waist in water nobody sprints. A roof or a leap is faster.
      const pace = Math.hypot(vx, vz)
      if (pace > 5.5 && h.grounded !== false && h.y < sky.water(h.x, h.z) - 0.2) wrath.shove(h, dt, -vx / pace, -vz / pace, r.wade)
      if (!chase) wrath.update(dt, input)
      else {
        sky.blow(0.45, wrath.wind)
        sky.sign(0, h, wrath.wind)
      }
      if (stage === 'calme') near = null
      grab.show(!!near && !chase)
      if (near) {
        grab.move({ ...near, y: Math.max(near.y, sky.water(near.x, near.z)) })
        grab.fill(clamp(wrath.idle / 0.25, 0, 1))
        grab.update(dt, time)
      }
      if (t.breath <= 0) return fail(say.failed.breath)

      if (mode === 'cherche') {
        left -= dt
        sky.rise(0.42 + r.rise * 0.4 + 0.42 * (1 - left / r.perch), 0.03)
        if (left <= 0) return fail(say.failed.time)
        if (late < 2 && left < r.perch * (late ? 0.2 : 0.42) && talk.say('X', say.late[late])) late++
        call(dt, h)
        leaving(dt, h)
        meet(h)
        if (mode !== 'cherche') return { hold: true, vue: eyes }
        clue = Math.max(0, clue - dt)
        // Feet in the water cover the voices: it is running that makes one forget.
        if (heard && !listening && (heard.left -= dt) <= 0) heard = null
        if (drift.state === 'fuite' || drift.state === 'craque' || ((drift.state === 'fini' || drift.state === 'non') && flat(h, perch) < 24)) clue = Math.max(clue, 0.5)
        const found = clue > 0 ? { x: perch.x, z: perch.z } : heard, b = found && bearing(h, found, say)
        const text = stage === 'annonce' ? words.warn : stage !== 'calme' ? words.blow : fissures.near(h, 2.3) ? words.crack : drift.state === 'fuite' ? words.chase
          : found ? words.hear.replace('{V}', clue > 0 ? say.names.truth : heard.known ? say.names[heard.id] : say.names.none).replace('{way}', b.way).replace('{far}', b.far) : words.listen
        return { text, vue: eyes, meter: left / r.perch, ...(found ? { target: { name: clue > 0 ? say.names.truth : say.names.none, x: found.x, z: found.z } } : {}) }
      }

      // The way back
      company(dt, h)
      legClock += dt
      if ((crackIn -= dt) <= 0 && stage === 'calme') {
        crackIn = r.crackEvery * luck.range(0.8, 1.2)
        ahead(h)
        // The street does not only break under the feet of the hero.
        const a = luck.range(0, 6.28), side = { x: h.x + vx + Math.sin(a) * 8, z: h.z + vz + Math.cos(a) * 8, y: h.y }
        if (map.open(side.x, side.z)) st.after(0.5, () => !over && fissures.open(side))
      }
      const danger = fissures.near(h, 2.3), goal = st.gap(lane)
      if (part === 0 && goal < 15 && !away) fall()
      if (part === 1) {
        if (!hatDone && legClock > 6 && stage === 'calme' && (legClock > 11 || goal < 28) && !away) {
          hatDone = true
          lostHat(h)
        }
        if (hatIs === 'cherche') {
          talk.pick(say.hat.wait, { by: 'X', every: 7 })
          if (flat(guide.p, h) < 2.8 && !guide.busy) gotHat()
        } else if (goal < 9 && hatDone && !away && stage === 'calme') surge()
      }
      pursuit(dt, h)
      if (chase && chase.gap < 0) return fail(say.failed.wave)
      if (part === 2 && goal < 4.6 && flat(guide.p, h) < 9) finish(h)
      if (!chase && stage === 'calme' && hatIs === 'tete') talk.pick(say.follow, { by: 'X', every: 6.5 })
      const X = lost.name
      const text = stage === 'annonce' && !chase ? words.warn : !chase && stage !== 'calme' ? words.blow : danger ? words.crack : hatIs === 'cherche' ? words.hat : away ? words.wait
        : chase ? (goal < 40 ? words.chain : words.wave.replace('{X}', X)) : words.lead.replace('{X}', X)
      const to = hatIs === 'cherche' || away ? { name: talk.short('X'), x: guide.p.x, z: guide.p.z } : { name: part === 2 ? talk.short('kaede') : say.names.home, x: lane.x, z: lane.z }
      return { text, target: to, vue: eyes, meter: chase ? clamp(chase.gap / 30, 0, 1) : clamp(t.breath / r.breath, 0, 1) }
    },
    clear: st.clear,
  }
  function fail(list) {
    t.tries[2]++
    return { failed: talk.text(choose(list, tries)) }
  }
}
