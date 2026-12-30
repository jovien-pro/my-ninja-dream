import { build, brazier, shapes, glow, troop } from '../action/props.js'
import { sparrow, goat } from './formes.js'
import { lookalikes, shuffle } from './regles.js'
import { open, shadow } from './plateau.js'
import { reading } from './voix.js'
import { crowd, groups } from './foule.js'
import { manners, watcher, trail, flock } from './gens.js'
import { weather } from './meteo.js'
import { pursuit } from './suivi.js'
import { chairs, doors } from './chaises.js'
import { lane, beside, shot, flat, towards, turn, ahead } from './rue.js'

// Three ways out of one place, as different as the town allows. A town with a
// single street sends all three down it, to three different doors.
function fork(map, luck, from) {
  const plazas = map.spots(10, luck, { far: [12, 34], room: 2.4, spread: 7 }).sort((a, b) => b.room - a.room)
  const A = plazas[0] ?? map.spots(1, luck, { far: [6, 60], room: 1, spread: 5 })[0] ?? map.nearest(from.x, from.z) ?? from
  const far = map.from(A), found = []
  for (const c of map.spots(40, luck, { far: [0, 260], room: 1.6, spread: 7 })) {
    const d = far(c.x, c.z)
    if (!Number.isFinite(d) || d < 34 || d > 96 || flat(c, map.start) > 84) continue
    const way = lane(map, A, c)
    if (way.length < 32 || way.length > 74) continue
    found.push({ ...way, end: c, out: towards(A, way.line.at(11)), mid: way.line.at(20) })
  }
  found.sort((a, b) => Math.abs(a.length - 54) - Math.abs(b.length - 54))
  for (const apart of [1.2, 0.8, 0.4]) for (const first of found.slice(0, 8)) {
    const set = [first]
    for (const c of found) if (set.length < 3 && set.every((o) => Math.abs(turn(o.out - c.out)) > apart && flat(o.mid, c.mid) > 9 && flat(o.end, c.end) > 16)) set.push(c)
    if (set.length === 3) return { A, ways: set }
  }
  const set = found.slice(0, 1)
  for (const c of found) if (set.length < 3 && set.every((o) => flat(o.end, c.end) > 12)) set.push(c)
  const long = set[0] ?? lane(map, A, map.spots(1, luck, { far: [20, 90], room: 1, spread: 5 })[0] ?? { x: A.x + 6, z: A.z })
  while (set.length < 3) {
    const end = long.line.at(long.length * [1, 0.72, 0.48][set.length]), way = lane(map, A, end)
    set.push({ ...way, end, out: 0, mid: way.line.at(way.length / 2) })
  }
  return { A, ways: set }
}
// The next stretch: far enough, wide enough, not back where we came from.
function onward(map, luck, from, length, avoid) {
  const far = map.from(from)
  const list = []
  for (const room of [2.4, 1]) for (const c of map.spots(26, luck, { far: [0, 280], room, spread: 8 })) {
    const d = far(c.x, c.z)
    if (!Number.isFinite(d) || d < 12 || flat(c, map.start) > 88) continue
    list.push({ c, cost: Math.abs(d - length * 1.15) + avoid.reduce((n, a) => n + Math.max(0, 22 - flat(a, c)), 0) + (room < 2 ? 5 : 0) })
  }
  list.sort((a, b) => a.cost - b.cost)
  // The survey counts alleys double: the best few are measured on foot.
  const ways = list.slice(0, 5).map((o) => { const way = lane(map, from, o.c); return { way, cost: Math.abs(way.length - length) + o.cost * 0.3 } }).sort((a, b) => a.cost - b.cost)
  return ways[0]?.way ?? lane(map, from, map.start)
}

// 2. THE TRAIL SPLITS. Three hats, then three chairs, then a trail of crumbs
// that someone is eating.
export function pistes(ctx) {
  const b = open(ctx, 'pistes'), { st, map, rules, notes, w, props, voice, dust, rings, voix, tries, run } = b, { root, mat, floor, luck } = st
  const { A, ways } = fork(map, luck, b.start), y0 = b.start.y, high = (p) => floor(p.x, p.z, y0)
  const kinds = lookalikes(notes.habits, luck), wrongWay = kinds.findIndex((k) => k.qui === 'egare'), good = kinds.findIndex((k) => k.vrai)
  const C = ways[good].end, road = onward(map, luck, C, 76, [A]), D = road.points[road.points.length - 1], path = onward(map, luck, D, 74, [C, A])
  const dance = shuffle(luck, 14), realChair = luck.int(0, 2), others = luck.shuffle([0, 1, 2].filter((i) => i !== realChair))
  const stageAt = notes.stage.pistes

  // One long line made of the three ways, for whatever is strewn along them.
  const offsets = [0, ways[0].length, ways[0].length + ways[1].length], whole = offsets[2] + ways[2].length
  const every = { at: (s) => { const i = s >= offsets[2] ? 2 : s >= offsets[1] ? 1 : 0; return ways[i].line.at(s - offsets[i]) }, length: whole }

  // ---- The place
  const lamps = []
  const lantern = (p, yaw) => {
    const q = { ...p, y: high(p) }
    b.prop(build(root, mat, { ...q, yaw }, shapes.lantern), { r: 0.4, h: 2.4 })
    lamps.push({ ...q, lamp: glow(root, { x: q.x + 0.52 * Math.cos(yaw), y: q.y + 1.83, z: q.z - 0.52 * Math.sin(yaw), r: 0.15, power: 1.6 }) })
  }
  for (let i = 0; i < 3; i++) lantern(beside(map, A, i * 2.1, 3.1), i * 2.1 + Math.PI)
  for (const way of ways) for (let s = 12; s < way.length - 4; s += 13) { const at = way.line.at(s); lantern(beside(map, at, at.yaw, 2.3), at.yaw) }
  b.prop(brazier(root, mat, { ...A, y: high(A), yaw: 0.4 }), { r: 0.5, h: 1.3 })
  const groupSpots = []
  for (const way of ways) for (let s = 13; s < way.length - 3; s += 14 / rules.groups) { const at = way.line.at(s); groupSpots.push({ ...beside(map, at, at.yaw, groupSpots.length % 2 ? 2.2 : -2.2), yaw: at.yaw }) }
  const people = crowd(st, groupSpots.length * 5 + 12, { rain: rules.twist === 'pluie', bearers: 12 }), porters = groupSpots.length * 5
  const packs = groups(st, map, people, 0, rules, groupSpots)
  const sedan = chairs(st, map, road.line, people, porters, realChair, notes.habits)
  const beast = build(root, mat, {}, goat), doves = troop(root, mat, 36, sparrow)
  beast.visible = false
  for (const c of sedan.list) b.prop(c.g, { r: 0.85, h: 2.1, at: c })
  // Two bearers at each end: a film looks past them too.
  for (const c of sedan.list) for (const e of [1.75, -1.75]) map.props.push({ get at() { return ahead(c, c.yaw, e) }, r: 1.05 })

  // ---- The three hats
  const r0 = Math.min(1.75, Math.max(0.9, (A.room ?? 2) - 0.5))
  const trio = kinds.map((k, i) => {
    const a = (i / 3) * Math.PI * 2, spot = { x: A.x + r0 * Math.cos(a), z: A.z + r0 * Math.sin(a), y: high(A) }
    const q = b.cast(k.vrai ? 'suspect' : k.qui, spot, { habits: k }).disguise()
    return { i, k, q, a, s: 0, way: ways[i], on: true, manners: manners(st, q, { color: notes.habits.miettes, rules, lanterns: lamps }) }
  })
  const real = trio[good]
  const side = beside(map, ways[wrongWay].line.at(4), ways[wrongWay].line.at(4).yaw, 2.4)
  const rival = b.cast('rival', { ...side, y: high(side), yaw: towards(side, A) }), partner = b.hide(b.cast('guide', { ...beside(map, A, 1, -3.4), y: high(A), yaw: 0 })), nosy = b.cast('fin', { ...b.start })
  const granny = b.cast('mamie', { ...C, y: high(C) })
  granny.show(false)
  const tail = shadow(st, map, nosy, { back: 24 }), sky = weather(st, map, rules, every, whole, dust), watch = watcher(st, map, rules)
  const chase = pursuit(st, map, rules, notes, voice, w, b.guide, { crowd: packs, sky })
  watch.eye.hush(9)

  // ---- The trail of crumbs
  const crumbs = trail(st, { max: 40, kind: rules.crumbs ? notes.habits.miettes : 'riz', prints: !rules.crumbs }), rice = trail(st, { max: 14, kind: 'riz' }), birds = flock(st, 11, props.oiseaux), pigeon = build(root, mat, {}, sparrow)
  // Birds eat it, or the wind takes it away: the trail goes from its start.
  const fed = rules.crumbs && props.mangeur === 'moineaux'
  const marks = [], dish = []
  for (let s = 3.5; s < path.length - 1; s += 3.4) {
    const at = path.line.at(s), q = beside(map, at, at.yaw, 0.7 * Math.sin(s)), c = crumbs.drop({ ...q, y: high(q) }, { yaw: at.yaw, scale: rules.crumbs ? 1.8 : 1.3, color: rules.crumbs ? undefined : 0xa8947a })
    c.s = s
    crumbs.hide(c)
    marks.push(c)
  }
  // The other trail, for people who do not look at the colour.
  const bend = path.line.at(path.length * 0.4), lure = map.spots(14, luck, { far: [0, 280], room: 1, spread: 6 }).filter((c) => flat(c, bend) > 9 && flat(c, bend) < 26 && path.line.project(c).gap > 8).sort((p, q) => flat(p, bend) - flat(q, bend))[0]
  const false1 = lure ? lane(map, bend, lure) : null
  if (false1) for (let s = 2.5; s < Math.min(24, false1.length); s += 2.2) { const at = false1.line.at(s), c = rice.drop({ ...at, y: high(at) }, { scale: 1.3 }); rice.hide(c); dish.push(c) }
  const nest = false1 ? { ...false1.line.at(Math.min(24, false1.length)) } : null
  pigeon.visible = false
  if (nest) {
    pigeon.position.set(nest.x, high(nest), nest.z)
    pigeon.scale.setScalar(5.5)
  }

  // ---- What happens
  let mode = 'film', t = 0, chosen = null, lean = 0, late = 0, away = 0, dances = 0, spots = null, over = 0, front = 0, reached = 0, scared = 0, opened = null, hop = 0, volley = 0, slow = 0, swept = 0
  const told = {}, once = (key, act) => { if (!told[key]) { told[key] = true; act() } }, enter = (next) => { mode = next; t = 0 }
  const pose = (e) => { e.q.move({ x: A.x + r0 * Math.cos(e.a), z: A.z + r0 * Math.sin(e.a) }); e.q.face(Math.atan2(Math.sin(e.a), -Math.cos(e.a)) + Math.PI / 2 + Math.PI) }

  function film() {
    const c = { ...A, y: high(A) }, feet = trio[good].q.p
    st.film(b.shots(w.trois, {
      trio: () => shot(map, floor, c, { yaw: towards(b.start, A) + 0.4, d: 7.5, h: 3.6, look: 1, fov: 46 }),
      pieds: () => shot(map, floor, { ...feet, y: c.y }, { yaw: towards(b.start, A) - 0.5, d: 4.2, h: 0.55, look: 0.4, fov: 38 }),
      trio2: () => shot(map, floor, c, { yaw: towards(b.start, A) - 1, d: 6.5, h: 1.9, look: 1.2, fov: 40 }),
    }), () => enter('observe'))
  }
  if (stageAt === 'chaises' || stageAt === 'piste') {
    for (const e of trio) e.on = e === real && stageAt === 'chaises'
    for (const e of trio) if (!e.on) e.q.show(false)
    const at = stageAt === 'piste' ? D : ways[good].line.at(ways[good].length - 12)
    ctx.place?.(at.x, at.z, stageAt === 'piste' ? path.line.at(0).yaw : at.yaw)
    b.again()
    if (stageAt === 'piste') {
      sedan.update(0, 0, {})
      partner.bare('cachette')
      startTrail()
    } else {
      real.s = real.way.length
      real.q.put(C)
      chosen = real
      enter('embarque')
    }
  } else if (tries) {
    b.again()
    enter('observe')
  } else film()

  // A wrong hat stops short of the sedan chairs: against one of them, only the hat shows.
  function until(e) {
    let s = e.way.length
    const near = (p) => sedan.list.some((c) => [0, 1.75, -1.75].some((d) => flat(ahead(c, c.yaw, d), p) < 2.6))
    if (e !== real) while (s > 14 && near(e.way.line.at(s))) s -= 0.5
    return s > 14 ? s : e.way.length
  }
  function walk(e, dt) {
    e.stop ??= until(e)
    const busy = e.manners.bowing || (e === chosen && watch.looking), slowly = e === chosen && watch.warned ? 0.5 : 1
    if (!busy) e.s = Math.min(e.stop, e.s + (rules.pace + 0.15) * slowly * dt)
    const at = e.way.line.at(e.s), k = Math.min(1, e.s / 3)
    e.q.move({ x: (A.x + r0 * Math.cos(e.a)) * (1 - k) + at.x * k, z: (A.z + r0 * Math.sin(e.a)) * (1 - k) + at.z * k })
    if (!e.manners.bowing && !(e === chosen && watch.looking)) e.q.face(at.yaw)
    return e.s >= e.stop - 0.3
  }
  function startTrail() {
    const line = rules.crumbs ? w.piste : w.pistePluie
    notes.stage.pistes = 'piste'
    // The birds wait for whoever stands far from the first crumb.
    front = -5 - flat(st.hero(), D) * 0.6
    reached = 0
    birds.show(fed)
    birds.settle({ ...path.line.at(0), y: high(D) })
    // The player has already gone looking: whoever is talking can wait.
    if (voice.busy) voice.cut(b.guide.who, line)
    else b.say('guide', line)
    enter('piste')
  }
  function arrest() {
    told.chevre = true
    if (mode === 'vide') told.arret = t
    const c = sedan.list[others[0]], p = ahead(c, c.yaw, 0, 1.5), q = { x: p.x, z: p.z }
    c.open = 0.001
    c.opening = true
    beast.visible = true
    beast.position.set(c.x, c.y + 0.3, c.z)
    hop = 0.001
    told.vers = map.open(q.x, q.z) ? q : beside(map, c, c.yaw, 1.5)
    const stand = beside(map, c, c.yaw, -2.3)
    rival.put({ ...stand, y: high(stand) }, towards(stand, c))
    rival.show(true)
    b.talk([[...w.chevre[0], 'saut'], ...w.chevre.slice(1)], null, {
      // The curtain opens, and it is not the Hat.
      saut: () => {
        const view = shot(map, floor, { ...c, y: c.y }, { yaw: c.yaw + Math.PI + 0.35, d: 6.4, h: 1.75, look: 0.95, fov: 42, also: stand })
        // Turned to the chair, but never so far that the lens loses the face.
        const follow = (eye) => { const a = towards(stand, eye), off = turn(towards(stand, c) - a); rival.face(a + Math.max(-1, Math.min(1, off))) }
        return { ...view, follow, start: () => { hop = 0.001; follow(view.from) } }
      },
    })
    dust.spray({ x: c.x, y: c.y + 1, z: c.z }, { count: 36, color: 0xf0e6d2, speed: 4, up: 4, size: 0.08, fall: 3 })
    st.bell(200)
  }
  function lift(spot) {
    const { chair } = spot
    spot.done = true
    spot.ring.show(false)
    chair.opening = true
    opened = chair
    if (chair.real) {
      chair.gone = true
      enter('vide')
      const [first, ...others] = w.vide
      b.talk([[first[0], first[1], 'dedans'], ...others, ...(told.chevre ? [['guide', w.videFin]] : [])], null, { dedans: () => shot(map, floor, chair, { yaw: chair.yaw + Math.PI / 2 + 0.5, d: 4.4, h: 1.7, look: 0.9, fov: 42 }) })
    } else {
      notes.wrong++
      if (chair.i === others[0]) arrest()
      else {
        const p = beside(map, chair, chair.yaw, 1.4)
        granny.put({ ...p, y: high(p) }, towards(p, spot))
        granny.show(true)
        b.talk(w.mamieChaise)
      }
    }
  }

  function play(dt, time, h, input) {
    t += dt
    if (mode === 'observe') {
      for (const e of trio) { e.a += (dt * 1.35) / r0; pose(e) }
      if (flat(h, A) < 19 || t > 16) late += dt
      if (late > 3) once('rival', () => b.scene(w.rivalChoisit))
      if (late > 8.5) {
        volley = 0.001
        st.bell(700)
        enter('partent')
      }
    } else if (mode === 'partent') {
      for (const e of trio) walk(e, dt)
      const near = [...trio].sort((p, q) => flat(p.q, h) - flat(q.q, h)), gap = flat(near[0].q, h)
      const sure = flat(h, A) > 7 && flat(near[1].q, h) - gap > 5 && gap < 26
      lean = sure ? lean + dt : 0
      if (lean > 1 || (t > 13 && gap < rules.far)) {
        chosen = near[0]
        notes.chosen = chosen.k.vrai ? 'vrai' : chosen.k.qui
        watch.eye.hush(5)
        b.say('guide', voice.pick(w.choix))
        enter('suit')
      }
    } else if (mode === 'suit') {
      let arrived = false
      for (const e of trio) if (e.on) {
        const end = walk(e, dt)
        if (e === chosen) arrived = end
        else if (flat(e.q, h) > 38 || end) {
          e.on = false
          e.q.show(false)
        }
      }
      if (chosen.s > chosen.way.length * 0.5) once('regard', () => watch.eye.alert('coin'))
      // At the end of his way he waits a little, never for ever.
      away = arrived && flat(chosen.q, h) >= 26 ? away + dt : 0
      if (away > 1) voice.remark(b.guide.who, w.loin, { every: 6 })
      if (away > rules.lost + 5) return 'loin'
      if (arrived && flat(chosen.q, h) < 26) {
        watch.quiet()
        if (chosen === real) {
          b.say('guide', w.bonChoix)
          enter('embarque')
        } else {
          notes.wrong++
          const lines = w.sosies[chosen.k.qui]
          chosen.q.look(h)
          chosen.q.gesture('rire')
          b.talk(lines.map((l) => [chosen.k.qui, l]))
          enter('sosie')
        }
      }
    } else if (mode === 'sosie') {
      chosen.q.look(h)
      if (t > 0.5) once('detour', () => b.say('guide', w.detour))
      if (t > 3 || flat(h, chosen.q) > 14) {
        late = map.path(h, C).reduce((n, p, i, l) => n + (i ? flat(p, l[i - 1]) : 0), 0) / 8 + 12
        enter('detour')
      }
    } else if (mode === 'detour') {
      if (flat(h, C) < 17 || t > late) embark(true)
    } else if (mode === 'embarque') {
      const door = beside(map, sedan.real, sedan.real.yaw, 1.3)
      if (t < 1.5) real.q.look(sedan.real)
      else {
        const k = Math.min(1, dt * 2.2), goal = t > 3.2 ? sedan.real : door
        real.q.move({ x: real.q.x + (goal.x - real.q.x) * k, z: real.q.z + (goal.z - real.q.z) * k })
        sedan.real.open = Math.sin(Math.min(1, (t - 1.5) / 3) * Math.PI)
      }
      if (t > 4.6) embark(false)
    } else if (mode === 'danse') {
      const mid = sedan.list.reduce((n, c) => ({ x: n.x + c.x / 3, z: n.z + c.z / 3 }), { x: 0, z: 0 }), gap = flat(mid, h), left = road.length - 6 - sedan.s
      const pace = left < 0.4 ? 0 : Math.min(gap > 24 ? 2 : 3.1, 1 + t * 0.5, 0.7 + left)
      sedan.update(dt, time, { pace })
      if (t > 1.4 && !sedan.swapping && left > 5 && dances < dance.length) sedan.trade(dance[dances], dances++, tries)
      if (t > 4) once('porteuse', () => b.say('guide', w.porteuse))
      if (t > 10) once('pieds', () => b.say('guide', w.pieds))
      away = gap > rules.far + 2 ? away + dt : Math.max(0, away - dt)
      if (away > 0.5) voice.remark(b.guide.who, w.loin, { every: 6 })
      if (away > rules.lost + 1) return 'chaises'
      if (left < 0.5 && !sedan.swapping && sedan.speed < 0.3) {
        spots = doors(st, map, sedan.list)
        enter('rideau')
      }
      return null
    } else if (mode === 'rideau') {
      const at = spots.find((p) => !p.done && flat(p, h) < 1.25)
      for (const p of spots) p.ring.fill(p === at ? Math.min(1, st.still / 0.9) : 0)
      if (at && (st.still > 0.9 || input?.act)) lift(at)
      slow += dt
      if (slow > 14) voice.remark(b.guide.who, w.rideauLent, { every: 14 })
    } else if (mode === 'vide') {
      // Talkers do not hold up a player in a hurry: walking away opens the trail.
      if (t > 0.8 && !told.chevre) arrest()
      else if (t > (told.arret ?? 0) + 1.2 && told.chevre && (!voice.busy || flat(h, opened) > 6)) startTrail()
    } else if (mode === 'piste') return follow(dt, time, h)
    else if (mode === 'fin') {
      over += dt
      if (over > 2.2) once('atchoum', () => {
        // The first time we see his face. Then he becomes a wall again.
        const sneeze = () => {
          dust.spray({ x: nosy.x, y: nosy.y + 1.5, z: nosy.z }, { count: 26, color: 0xf4f0e6, speed: 4, up: 1.5, size: 0.06, fall: 3 })
          rings.ring(nosy.p, 3.5, 0xfff0b0, 0.6)
          st.bell(950)
        }
        const facing = towards(nosy, h)
        nosy.face(facing)
        st.film([
          { ...shot(map, floor, nosy.p, { yaw: facing + Math.PI + 0.4, d: 4.2, h: 1.55, look: 1.36, fov: 28 }), seconds: 2, start: () => { nosy.gesture('montre'); st.after(0.7, sneeze) } },
          { ...shot(map, floor, nosy.p, { yaw: facing + Math.PI - 0.5, d: 7, h: 1.9, look: 1.1, fov: 40 }), seconds: reading(w.finPistes[1]) + 0.6, who: b.voix('guide'), text: w.finPistes[1], start: () => { notes.said.push(w.finPistes[1]); nosy.face(facing + Math.PI) } },
        ], () => {})
      })
    }
    return null
  }
  function embark(missed) {
    notes.stage.pistes = 'chaises'
    for (const e of trio) { e.on = false; if (e === real || flat(e.q, st.hero()) > 30) e.q.show(false) }
    sedan.real.open = 0
    partner.bare('cachette')
    // The partner carries the leading chair, among the regulars.
    b.scene(missed ? w.chaisesTard : w.chaises)
    away = 0
    enter('danse')
  }
  function follow(dt, time, h) {
    const on = path.line.project(h), gap = on.gap < 6 ? on.s : -1
    if (gap > reached) reached = gap
    scared = Math.max(0, scared - dt)
    const at = path.line.at(Math.max(0, front))
    // Run at the birds and they land further on, and start eating there.
    if (fed && h.speed > 8 && flat(at, h) < 5 && scared <= 0) {
      scared = 5
      birds.scare()
      front += 7
      voice.remark(b.guide.who, w.bruit.moineaux, { every: 9 })
    }
    // A full stomach slows them down as soon as they are well ahead.
    front += (2.4 - 0.3 * Math.min(3, tries)) * (scared > 3 ? 0 : front > reached + 8 ? 0.6 : 1) * dt
    birds.update(dt, time, { ...at, y: high(at) })
    if (rules.crumbs && !fed && front > 0 && (swept += dt) > 0.12) {
      swept = 0
      dust.spray({ x: at.x, y: high(at) + 0.1, z: at.z }, { count: 7, color: 0xdcc9a0, speed: 4.5, up: 1.4, size: 0.07, fall: 1.4, life: 0.9, spread: 1.2 })
    }
    let left = 0
    for (const c of marks) {
      if (c.gone) continue
      if (c.s < front || flat(c, h) < 1.3) {
        crumbs.eat(c)
        if (c.s >= front) st.bell(660 + (c.n % 5) * 60)
        continue
      }
      left++
      if (!c.shown && c.s < reached + 17) {
        c.shown = true
        crumbs.show(c)
      }
    }
    if (nest) {
      pigeon.visible = true
      if (flat(h, bend) < 22) for (const c of dish) if (!c.shown) { c.shown = true; rice.show(c) }
      pigeon.rotation.set(Math.sin(time * 3) > 0.2 ? -0.5 : 0, time * 0.3, 0)
      if (flat(h, nest) < 4.5) once('riz', () => { voice.remark(b.guide.who, w.fausse, { urgent: true }); run.filature.rice = true })
    }
    if (front > reached - 2) voice.remark(b.guide.who, w.moineaux, { every: 7 })
    if (flat(h, path.line.at(path.length)) < 3.2) {
      b.say('guide', w.finPistes[0])
      birds.scare()
      enter('fin')
      return null
    }
    over = front > path.length ? over + dt : 0
    if (over > 6) return 'piste'
    follow.left = left
    return null
  }

  return {
    update(dt, time, input) {
      const film = st.update(dt, time, input), h = st.hero()
      packs.update(dt, time, { alert: watch.warned || watch.looking })
      sky.update(dt, time, { mark: chosen?.on ? chosen.q : null, s: chosen ? offsets[chosen.i] + chosen.s : 0 })
      if (rules.gust) {
        if (sky.gusting && watch.eye.state !== 'calme') watch.eye.hush(2)
        packs.open(!sky.gusting)
      }
      let failed = null
      if (mode === 'film') for (const e of trio) { e.a += (dt * 1.35) / r0; pose(e) }
      else if (!st.filming) failed = play(dt, time, h, input)
      for (const e of trio) if (e.on) e.manners.update(dt, time, { active: true })
      if (mode === 'suit' || mode === 'partent') {
        const e = chosen ?? [...trio].sort((p, q) => flat(p.q, h) - flat(q.q, h))[0]
        if (chosen) {
          watch.update(dt, time, e.q, e.way.line.at(e.s).yaw + Math.PI, sky.gusting || e.manners.bowing || e.s > (e.stop ?? e.way.length) - 5)
          if (watch.looking) e.q.face(watch.yaw)
          if (watch.event === 'signe') e.q.gesture('salut')
        }
        const r = chase.update(dt, time, e.q, chosen ? watch : null, { free: false, near: chosen ? rules.near : 3 })
        failed ??= r.failed ?? (chase.sus.level >= 1 ? 'vu' : null)
        if (chase.sus.seen > (told.vus ?? 0)) {
          notes.seen += chase.sus.seen - (told.vus ?? 0)
          told.vus = chase.sus.seen
        }
      }
      if (mode !== 'danse') sedan.update(dt, time, { down: mode === 'rideau' || mode === 'vide' || mode === 'piste' || mode === 'fin' })
      for (const c of sedan.list) if (c.opening) c.open = Math.min(1, c.open + dt * 1.6)
      if (volley) {
        // Every bird of the place leaves at once: nobody knows where to look.
        volley += dt
        for (let i = 0; i < 36; i++) {
          const a = i * 2.4, d = 1.5 + volley * (3.4 + (i % 5) * 0.7), k = volley - (i % 7) * 0.05
          if (volley > 4.5 || k < 0) doves.hide(i)
          else doves.set(i, { x: A.x + Math.cos(a) * d, y: high(A) + 0.3 + k * (2.4 + (i % 4) * 0.5), z: A.z + Math.sin(a) * d, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)), pitch: 0.4 * Math.sin(time * 34 + i), scale: 2.1 })
        }
        if (volley > 4.6) volley = 0
      }
      if (hop > 0) {
        hop += dt
        const k = Math.min(1, hop / 1.1), c = sedan.list[others[0]], q = told.vers
        beast.position.set(c.x + (q.x - c.x) * k, high(q) + 0.35 * (1 - k) + 0.8 * Math.sin(k * Math.PI) + (k >= 1 ? 0.05 * Math.max(0, Math.sin(time * 5)) : 0), c.z + (q.z - c.z) * k)
        beast.rotation.y = towards(c, q) + (k >= 1 ? 0.5 * Math.sin(time * 0.8) : k * 6.28)
      }
      // The rival runs after the wrong one, with conviction.
      if (mode === 'partent' || mode === 'suit') {
        const e = trio[wrongWay], at = e.way.line.at(Math.max(4, e.s - 5))
        rival.face(null)
        const gap = flat(at, rival)
        if (gap > 0.3) { const k = Math.min(1, (5 * dt) / gap); rival.move({ x: rival.x + (at.x - rival.x) * k, z: rival.z + (at.z - rival.z) * k }) }
        if (!e.on && chosen !== e) rival.show(false)
      }
      if (mode === 'danse' || mode === 'rideau') {
        const c = sedan.list.reduce((p, q) => (q.along > p.along ? q : p)), p = ahead(c, c.yaw, 1.8, 1.05)
        partner.put({ ...p, y: floor(p.x, p.z, c.y) }, c.yaw)
      } else partner.look(h)
      granny.look(h)
      if (!told.atchoum) tail.update(dt)
      if (failed) return b.fail(failed)
      b.dress(dt, time)
      const free = mode === 'partent' && !chosen
      return {
        done: over > 3.2 && mode === 'fin' && !st.filming && (!voice.talking || over > 13), hold: !!film, view: film?.view,
        target: mode === 'observe' ? { name: w.cibles.trio, x: A.x, z: A.z } : mode === 'suit' && chase.gap <= rules.compass ? { name: w.cibles.doute, x: chosen.q.x, z: chosen.q.z }
          : mode === 'detour' || mode === 'embarque' ? { name: w.cibles.chaises, x: C.x, z: C.z } : mode === 'piste' ? next() : null,
        meter: mode === 'suit' ? chase.sus.level : mode === 'danse' ? Math.min(1, away / (rules.lost + 1)) : mode === 'piste' ? Math.min(1, Math.max(0, front / path.length)) : undefined,
        text: b.text(mode === 'observe' || free ? w.observe : mode === 'suit' ? (watch.warned || watch.looking || chase.warn || sky.gusting ? chase.text(watch) : w.suivi) : mode === 'detour' || mode === 'sosie' ? w.detourTexte
          : mode === 'embarque' || mode === 'danse' ? (away > 0.5 ? w.chaisesLoin : w.chaisesTexte) : mode === 'rideau' ? w.rideau : mode === 'piste' ? w.pisteTexte(follow.left ?? marks.length, !rules.crumbs) : null),
        indice: {
          rue: tail.steps.last, mode, notes: notes.notes, own: notes.habits, twist: rules.twist, still: rules.still, gust: sky.gusting, front, reached,
          // Only what can be seen: how each of them walks, not who he is.
          trio: trio.filter((e) => e.on).map((e) => ({ x: e.q.x, z: e.q.z, pied: e.k.pied, miettes: rules.crumbs ? e.k.miettes : undefined, manie: e.k.manie, line: e.way.line, s: e.s })),
          q: mode === 'suit' ? { x: chosen.q.x, z: chosen.q.z } : null, follow: mode === 'suit' ? chosen.way.line.at(Math.max(0, chosen.s - 13)) : null,
          gap: chase.gap, hidden: chase.hidden, how: chase.how, danger: mode === 'suit' && (watch.warned || watch.looking), refuge: packs.nearest(h) ? { ...spotOf(packs.nearest(h)), r: 1.6 } : null,
          plaza: { x: A.x, z: A.z }, chairs: sedan.list.map((c) => ({ x: c.x, z: c.z, feet: c.real ? 10 : 8 })), doors: spots?.map((p) => ({ x: p.x, z: p.z, done: p.done, feet: p.chair.real ? 10 : 8 })) ?? null,
          behind: road.line.at(Math.max(0, sedan.s - 13)), goal: null, trail: mode === 'piste' ? next() : null,
        },
      }
    },
    clear: () => st.clear(),
  }
  function spotOf(p) { return { x: p.x, z: p.z } }
  function next() {
    const c = marks.find((m) => !m.gone && m.s > reached - 1 && m.s < reached + 9) ?? path.line.at(Math.min(path.length, reached + 5))
    return { name: w.cibles.piste, x: c.x, z: c.z }
  }
}
