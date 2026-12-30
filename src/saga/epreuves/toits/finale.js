// Last phase. Two on the last line, a tower that is perfectly stable, and a
// bell that nobody has ever rung alone.
import { open } from './commun.js'
import { gap, lastLine } from './parcours.js'
import { pace } from './regles.js'
import { dangers } from './dangers.js'
import * as Three from 'three'
import { V, CLOTH } from '../../../geo.js'
import { cord } from '../action/shapes.js'
import { build, beacon, circle, crowd, debris, F, kit, props, ribbon, rows, troop, weather, gold, teal, coral } from './scene.js'

const ways = new WeakMap()
const ease = (k) => { const u = Math.max(0, Math.min(1, k)); return u * u * (3 - 2 * u) }
export function start(ctx) {
  const c = open(ctx, 'finale'), { st, rule, land, map, luck, memo, T } = c
  // The course is drawn once: after a fall of the tower, the race is behind us.
  // Kept beside `run`, which is saved: a game opened again draws its own, from the same start.
  if (!ways.has(ctx.run)) ways.set(ctx.run, lastLine(land, c.start, luck))
  const way = ways.get(ctx.run), { line, tower, bell, hurdles } = way, total = line.length
  const late = memo.reached ? 1 : 0
  const fx = kit(st), light = beacon(st), mark = circle(st.root, { ...bell, r: 2.6 })
  weather(st, rule.twist)
  const beam = (b) => b.place(0, 0, 0, [0, 0.4, 0.2], (q) => { q.box(0, 0, 0, 0.2, 0.2, 2.6, 0xa8352a, 0.02); q.box(0, 0.05, 0.7, 0.24, 0.24, 0.1, 0xd8cdb0, 0.01) })
  const danger = dangers(c, fx), beams = dangers(c, fx, { rock: beam, rocks: 0 }), splinters = debris(st, 60, F.splinter), tiles = debris(st, 40, F.tuile)

  // ---- The set
  const facing = line.at(total - 4).yaw, back = { x: Math.sin(facing), z: Math.cos(facing) }, right = { x: Math.cos(facing), z: -Math.sin(facing) }
  const at = (f, r = 0) => ({ x: bell.x + back.x * f + right.x * r, y: bell.y, z: bell.z + back.z * f + right.z * r })
  build(st.root, st.mat, { ...bell, yaw: facing }, F.belfry)
  // Where the player pulls: a place where feet really fit, beside the rival.
  const wish = at(2.6, -1.3), door = line.at(total - 3), feet = land.cells.filter((q) => gap(q, bell) < 5 && gap(q, bell) > 1.6 && Math.abs(q.y - bell.y) < 1.6 && map.clear(door, q))
  const spot = feet.length ? feet.reduce((m, q) => (gap(q, wish) < gap(m, wish) ? q : m)) : { ...door, y: bell.y }
  const hung = (draw, z) => {
    const g = new Three.Group()
    g.position.set(bell.x + back.x * z, bell.y + 4.92, bell.z + back.z * z)
    g.rotation.y = facing
    const swing = new Three.Group()
    g.add(swing)
    st.root.add(g)
    build(swing, st.mat, {}, draw)
    return swing
  }
  const big = hung(F.bigBell, 0), ram = hung(F.ram, 1.55)
  ram.position.z = 1.4
  const bamboo = troop(st.root, st.mat, Math.max(1, hurdles.length), F.hurdle)
  hurdles.forEach((h, i) => bamboo.set(i, { x: h.x, y: h.y, z: h.z, yaw: h.yaw, scale: Math.min(1.1, Math.max(0.7, h.room / 3)) }))
  const base = build(st.root, st.mat, { ...tower, yaw: tower.yaw }, F.towerBase), top = new Three.Group()
  st.root.add(top)
  build(top, st.mat, {}, F.towerTop)
  const off = Math.min(2.6, Math.max(1.6, tower.room - 1)), stand = { x: tower.x + Math.cos(tower.yaw) * off, y: tower.y, z: tower.z - Math.sin(tower.yaw) * off }
  base.position.set(stand.x, stand.y, stand.z)
  // Once untied, what is left of the tower has wheels, and the street slopes.
  const roll = { s: tower.s, v: 0, on: false, bump: 0 }
  function rolling() {
    if (!roll.on) return
    roll.v = Math.min(roll.rider ? 6.4 : 9.6 - rule.ease, roll.v + dt * 5)
    const stop = total - 8.5
    roll.s = Math.min(stop, roll.s + roll.v * dt)
    const p = way.at(roll.s), wob = Math.sin(clock * 11) * 0.03 * roll.v / 9
    base.position.set(p.x, p.y + Math.abs(wob), p.z)
    base.rotation.set(0, p.yaw + wob, wob)
    if (luck.chance(0.35)) fx.dust.spray(p, { count: 4, color: 0xcdbb9c, size: 0.16, spread: 1.3, up: 2 })
    if (roll.rider) {
      rival.p.x = p.x
      rival.p.z = p.z
      rival.p.y = p.y + 0.98
      rival.body?.drive?.({ ...rival.p, yaw: p.yaw + wob * 4, speed: 0, grounded: true })
    } else {
      const d = gap(c.h, p), ahead = past(p)
      if (d < 9 && ahead > -1) c.alert = Math.max(c.alert, 1 - d / 9)
      if (d < 2.3 && c.h.y - p.y < 1.4 && c.h.y > p.y - 1) c.knock(0.7, { lines: T.wheelHit })
    }
    if (roll.s < stop) return
    roll.on = false
    splinters.throw({ ...p, y: p.y + 0.6 }, 26, { ground: p.y, up: 5, out: 4 })
    fx.dust.spray(p, { count: 50, color: 0xd8c4a0, size: 0.25, speed: 6, up: 4 })
    fx.rings.ring(p, 8, 0xffc070)
    st.bell(80)
    c.tell([['meme', T.line.wheels]])
    roll.done?.()
  }
  let wreck = null
  function lean(k) {
    // It pivots on its base and lies across the street.
    const a = ease(k) * 1.42, s = Math.sin(a), y = Math.cos(a)
    top.position.set(stand.x - Math.cos(tower.yaw) * s * 1.2, stand.y + 3.2 * y + 0.5 * s, stand.z + Math.sin(tower.yaw) * s * 1.2)
    top.rotation.set(0, tower.yaw, 0)
    top.rotateZ(a)
  }
  lean(late)
  // The street waits in the dark: it lights up behind the first stroke.
  const garland = []
  for (let s = 6; s < total - 6; s += 3.4) for (const side of [-1, 1]) {
    const p = way.at(s), r = Math.min(4.6, p.room + 0.3)
    garland.push({ x: p.x + Math.cos(p.yaw) * side * r, y: p.y + 3.5 + 0.35 * Math.sin(s), z: p.z - Math.sin(p.yaw) * side * r, s, on: false })
  }
  // Each hangs twice at the same nail: as dull paper, then as the lit one.
  const nail = (b) => cord(b, [V(0, 0.24, 0), V(0.03, 0.6, 0.02)], 0.012)
  const asleep = troop(st.root, st.mat, garland.length, (b) => { nail(b); F.paper(b, 0, 0, 0, 0.19, 0.44, 0x8d8272, 0, CLOTH) })
  const awake = troop(st.root, st.mat, garland.length, (b) => { nail(b); F.paper(b, 0, 0, 0, 0.19, 0.44, 0xffffff) })
  const hang = (one, i, g) => one.set(i, { x: g.x, y: g.y, z: g.z, yaw: g.s })
  garland.forEach((g, i) => hang(asleep, i, g))
  const wake = (i, hex) => { asleep.hide(i); hang(awake, i, garland[i]); awake.tint(i, hex) }
  // On each side a rope runs from nail to nail, a little slack.
  for (const side of [0, 1]) build(st.root, st.mat, { x: 0, y: 0, z: 0 }, (b) => {
    for (let i = side; i + 2 < garland.length; i += 2) {
      const a = garland[i], z = garland[i + 2]
      if (gap(a, z) < 7) cord(b, [0, 0.25, 0.5, 0.75, 1].map((t) => V(a.x + (z.x - a.x) * t, a.y + 0.6 + (z.y - a.y) * t - 1.1 * t * (1 - t), a.z + (z.z - a.z) * t)), 0.016)
    }
  })
  const people = crowd(st, rows(st, map, line, Math.max(6, total - 44), total - 5, 1.8).filter((p) => gap(p, tower) > 6).slice(0, 110))
  // Ropes where one can really stand, as far from each other as the street allows.
  const near = land.cells.filter((q) => gap(q, tower) > 2 && gap(q, tower) < 4.6 && Math.abs(q.y - tower.y) < 1 && map.clear(tower, q))
  const knots = [0, 1, 2].map((i) => {
    const a = tower.yaw + i * 2.09 + 0.6, r = Math.min(3.1, Math.max(2.1, tower.room - 0.3)), want = { x: tower.x + Math.sin(a) * r, z: tower.z + Math.cos(a) * r }
    const p = near.length > 2 ? near.splice(near.indexOf(near.reduce((m, q) => (gap(q, want) < gap(m, want) ? q : m))), 1)[0] : want
    return { x: p.x, z: p.z, y: st.floor(p.x, p.z, tower.y), yaw: Math.atan2(tower.x - p.x, tower.z - p.z) + Math.PI, done: false }
  })
  const ties = troop(st.root, st.mat, 3, F.knot)
  const band = ribbon(st, { length: 20 })
  // Somebody has been up there from the start. Nobody mentions it before the end.
  const plume = { ...at(0, 1.1), y: bell.y + 6.34 }
  props(st, 1, (b) => F.cat(b, T.looks.cat)).on(0, plume, facing + Math.PI)
  const lady = st.person(c.lady, { ...at(3.4, 2.7), yaw: facing + Math.PI })
  const head = line.at(5), rival = st.person(c.who, late ? { ...tower, yaw: tower.yaw } : { x: head.x, z: head.z, yaw: head.yaw + Math.PI })

  let step = 'film', dt = 0, input = {}, i = 0, hold = 0, left = rule.tower, crumbs = 0, wait = 0, pulls = 0, swing = 0, shook = 0, falling = null, clock = 0, lead = 0, tapped = false, tail = 0, spilled = false, chat = 0, waited = 0
  const ran = { s: 5, y: null }
  // How far the player has got, looked for a little ahead of the last known
  // place only: some towns make the course walk the same street twice. It never
  // goes back, so a detour does not move the goal around.
  let best = late ? Math.max(0, tower.s - 14) : 0
  function measure() {
    let near = 9, s1 = best
    for (let s = best; s < Math.min(total, best + 46); s += 1.3) {
      const d = gap(c.h, line.at(s)) + (s - best) * 0.04
      if (d < near) {
        near = d
        s1 = s
      }
    }
    best = s1
  }
  const mine = () => best
  // Metres past a point of the course, along the street.
  const past = (p) => (p.x - c.h.x) * Math.sin(p.yaw) + (p.z - c.h.z) * Math.cos(p.yaw)
  // ---- First stretch: shoulder to shoulder, over the bamboo
  function racing() {
    const s = mine()
    if (rival.airborne) return null
    // The tower must fall on somebody. A rival who is behind arrives by the sky.
    if (s > tower.s - 42 && ran.s < tower.s - 6) {
      ran.s = tower.s
      fx.dust.spray(rival.p, { count: 40, speed: 6 })
      fx.rings.ring(rival.p, 6, gold)
      rival.leap(tower, { height: 8, seconds: Math.max(1.1, Math.min(2.4, gap(rival.p, tower) / 21)), done: crash })
      c.tell([['rival', T.line.sky]], { urgent: true })
      return null
    }
    lead += (ran.s - s - lead) * Math.min(1, dt * 5)
    if (!spilled && s > (tower.s - 42) * 0.42) {
      spilled = true
      danger.barrels(way.path, { from: Math.min(tower.s - 4, s + 46), waves: 2, each: rule.ease ? 3 : 4, speed: 8.4 - rule.ease })
      c.tell([['rival', T.line.barrels], ['hero', T.line.slope]], { urgent: true })
      st.bell(110)
    }
    ran.s = Math.min(tower.s, ran.s + dt * (lead > 16 ? 5.6 : pace(lead, rule, clock)))
    const p = way.at(ran.s), h = hurdles.find((q) => Math.abs(ran.s - q.s) < 1.9), hop = h ? 1.25 * Math.cos(((ran.s - h.s) / 1.9) * 1.57) : 0
    rival.p.x = p.x + Math.cos(p.yaw) * 1.1
    rival.p.z = p.z - Math.sin(p.yaw) * 1.1
    ran.y = p.y
    rival.p.y = p.y + hop
    rival.body?.drive?.({ ...rival.p, yaw: p.yaw, speed: 10, grounded: !hop })
    for (const q of hurdles) {
      if (q.down) continue
      const along = Math.abs(past(q)), d = gap(c.h, q)
      if (d < 8 && s < q.s) c.alert = Math.max(c.alert, 1 - (q.s - s) / 8)
      if (along < 0.7 && d < q.room + 0.6 && c.h.y - q.y < 0.72) {
        q.down = true
        bamboo.set(hurdles.indexOf(q), { x: q.x, y: q.y + 0.1, z: q.z, yaw: q.yaw, pitch: -1.45 })
        splinters.throw({ ...q, y: q.y + 0.6 }, 9, { ground: q.y })
        st.bell(160)
        if (c.knock(0.6, { lines: T.hurdleHit })) memo.hurdles = (memo.hurdles ?? 0) + 1
      }
    }
    if (ran.s >= tower.s - 0.1 && (s > tower.s - 30 || (gap(c.h, tower) < 14 && gap(c.start, tower) > 26))) crash()
    else if (ran.s >= tower.s - 0.1) {
      wait += dt
      if (wait > 26 + 12 * rule.ease) return 'lost'
    }
    return null
  }
  function crash() {
    if (step !== 'race') return
    step = 'crash'
    danger.halt()
    rival.put(tower)
    rival.face(c.h)
    memo.reached = true
    st.film([
      { ...c.look(tower, { toward: c.h, back: 9, up: 1.7, aim: 3, seconds: 3, fov: 58 }), start: () => c.tell([['rival', T.line.surprise]], { urgent: true }) },
      { ...c.look(rival.p, { toward: c.h, back: 4, up: 1.6, seconds: 2, fov: 40 }), start: () => c.tell([['hero', T.line.tied]], { urgent: true }) },
      { ...c.look(tower, { toward: c.h, back: 11, up: 3.4, aim: 2.2, seconds: 2.6, fov: 60 }), start: topple },
      { ...c.look(tower, { toward: c.h, back: 5, up: 1.5, aim: 0.7, seconds: 2.2, fov: 42 }), start: () => c.tell([['rival', T.line.fine]], { urgent: true }) },
    ], () => trapped())
  }
  function topple() {
    falling = { t: 0 }
    st.bell(73)
    st.after(0.95, () => {
      for (const s of [-1, 0, 1]) {
        const p = { x: tower.x + Math.sin(tower.yaw) * s, y: tower.y, z: tower.z + Math.cos(tower.yaw) * s }
        splinters.throw({ ...p, y: p.y + 1.4 }, 18, { ground: p.y, up: 6, out: 6 })
        fx.dust.spray(p, { count: 60, color: 0xd8c4a0, size: 0.3, speed: 7, up: 5, fall: 3, life: 1.9, spread: 2 })
      }
      fx.rings.ring(tower, 13, 0xffc070, 1.1)
      people.cheer(1)
      st.bell(65)
      hollow()
    })
  }
  // A hollow under the beams, the rival in it, three ropes that hold it all.
  function hollow() {
    top.visible = false
    wreck ??= build(st.root, st.mat, { ...tower, yaw: tower.yaw }, F.wreck)
    rival.put(tower)
    knots.forEach((k, j) => ties.set(j, { ...k }))
  }
  function trapped() {
    if (step === 'trapped') return
    hollow()
    step = 'trapped'
    left = rule.tower
    hold = 0
    c.spare(1)
    c.tell([['rival', T.line.foot]], { urgent: true })
    rival.face(c.h)
  }
  // ---- Help, or run on. Nothing asks: the feet decide.
  function choosing() {
    left -= dt
    crumbs -= dt
    const under = gap(c.h, tower) < 6.5, k = knots.find((q) => !q.done), away = gap(c.h, bell) < gap(tower, bell) ? gap(c.h, tower) : 0
    if (under && !memo.helped) {
      memo.helped = true
      c.tell([['rival', T.line.why]], { urgent: true })
    }
    if (under && crumbs <= 0) {
      crumbs = 2.9 + 0.7 * rule.ease
      const to = luck.chance(0.6) ? c.h : knots[luck.int(0, 2)]
      beams.drop({ x: to.x + luck.range(-0.5, 0.5), y: tower.y, z: to.z + luck.range(-0.5, 0.5) }, { warn: 1.45, r: 1.35, tall: 7, lines: T.beamHit })
      if (!tapped) c.tell([['rival', T.line.above]])
      tapped = true
    }
    if (left < 9 && !shook) {
      shook = 1
      c.tell([['rival', T.line.leans]], { urgent: true })
      st.bell(69)
      fx.dust.spray({ ...tower, y: tower.y + 2 }, { count: 30, color: 0xd8c4a0, size: 0.2, spread: 2 })
    }
    // At the bell already: nobody can untie from there. They will manage alone.
    if (!memo.left && away > 11) {
      memo.left = true
      if (!memo.turned) c.tell([['rival', memo.helped ? T.line.small : T.line.go], ...(memo.helped ? [] : [['rival', T.line.small]])], { urgent: true })
    }
    if (left <= 0) {
      if (memo.left && gap(c.h, tower) > 14) return alone()
      return 'tower'
    }
    if (memo.left && gap(c.h, bell) < 4.2) return deaf()
    const inside = gap(c.h, k) < 1.5 && Math.abs(c.h.y - k.y) < 2.4
    if (inside && input.act) hold += rule.knot * 0.5
    hold = inside && c.h.pace < 1.5 && !c.stunned ? hold + dt : Math.max(0, hold - dt)
    mark.fill(hold / rule.knot)
    if (hold >= rule.knot) {
      hold = 0
      k.done = true
      const n = knots.filter((q) => q.done).length
      ties.hide(knots.indexOf(k))
      fx.rings.ring(k, 4, teal, 0.6)
      splinters.throw({ ...k, y: k.y + 0.7 }, 6, { ground: k.y })
      st.bell(330 + n * 60)
      c.tell([['rival', T.line.knots[n - 1]]], { urgent: true })
      if (n === 3) free()
    }
    return null
  }
  function free() {
    step = 'sprint'
    tail = 0
    beams.halt()
    memo.end = memo.left || memo.turned ? 'retour' : 'aide'
    wait = 0
    st.after(1.1, () => {
      rival.leap(way.at(Math.min(total, tower.s + 5)), { height: 2.4, seconds: 0.8, done: () => rival.follow(rest(tower.s + 5), 9) })
      c.tell([['rival', memo.end === 'retour' ? T.line.back : T.line.never]], { urgent: true })
    })
    st.after(1.9, () => {
      splinters.throw({ ...tower, y: tower.y + 1.6 }, 40, { ground: tower.y, up: 3, out: 4 })
      fx.dust.spray(tower, { count: 90, color: 0xd8c4a0, size: 0.3, speed: 6, up: 4, fall: 3, life: 1.8, spread: 2.4 })
      fx.rings.ring(tower, 10, 0xffc070, 1)
      wreck.scale.y = 0.35
      st.bell(65)
      roll.on = true
      c.tell([['rival', T.line.rolls]])
    })
  }
  const rest = (s) => { const out = []; for (let k = s; k < total - 3; k += 3) out.push(way.at(k)); return [...out, at(2.6, 1.3)] }
  // The bell, touched by one person: a very small sound.
  function deaf() {
    step = 'deaf'
    wait = 0
    st.bell(1180)
    if (memo.alone) return null
    memo.alone = true
    c.tell([['hero', T.line.stuck], ['meme', T.line.two]], { urgent: true })
    people.cheer(0.5)
    return null
  }
  // They come out by themselves, late, covered in paper.
  function alone() {
    step = 'crawl'
    tail = 0
    memo.end ??= 'seul'
    if (!memo.alone) c.tell([['hero', T.line.stuck], ['meme', T.line.two]])
    memo.alone = true
    splinters.throw({ ...tower, y: tower.y + 1 }, 30, { ground: tower.y, up: 6 })
    fx.dust.spray(tower, { count: 70, color: 0xd8c4a0, size: 0.3, speed: 6, up: 4, fall: 3, life: 1.8, spread: 2 })
    fx.rings.ring(tower, 9, 0xffc070, 1)
    wreck.scale.y = 0.35
    knots.forEach((k, j) => { k.done = true; ties.hide(j) })
    // Not on foot: standing on what is left of the tower, which has no brakes.
    roll.on = true
    roll.rider = true
    roll.done = () => {
      rival.leap(at(2.6, 1.3), { height: 1.6, seconds: 0.8 })
      c.tell([['rival', T.line.crawl], ['meme', T.line.third], ['rival', T.line.late]], { urgent: true })
    }
    st.after(1.2, () => c.tell([['rival', T.line.ride]], { urgent: true }))
    people.cheer(1)
    return null
  }
  // ---- Both under the bell: three pulls, a little further each time.
  function ringing() {
    // Narrow squares and slopes: after a while, being near the bell will do.
    waited += dt
    const slack = waited > 14, inside = gap(c.h, spot) < (slack ? 7 : 2.7) && Math.abs(c.h.y - spot.y) < (slack ? 5 : 2.6)
    mark.move(spot)
    mark.show(true)
    if (inside && !tail) {
      tail = 1
      if (memo.end !== 'seul') c.tell([['meme', T.line.third], ['rival', T.line.late]], { urgent: true })
    }
    // The third rule deserves silence before the first pull.
    const calm = swing <= 0 && (pulls || !c.talking || slack)
    if (inside && input.act && calm) hold += 0.5
    hold = inside && c.h.pace < 1.5 && calm ? hold + dt : Math.max(0, hold - dt * 0.7)
    mark.fill(hold / 0.9)
    if (hold >= 0.9) {
      hold = 0
      pulls++
      swing = 1.25
      rival.gesture('donne')
      c.tell([[pulls === 2 ? 'hero' : 'rival', T.line.heave[pulls - 1]]], { urgent: true })
      if (pulls === 3) {
        step = 'end'
        finish()
      }
    }
  }
  function strike(power) {
    st.bell(power > 0.9 ? 98 : 146)
    if (power > 0.9) st.after(0.05, () => st.bell(196))
    for (const [t, r] of [[0, 14], [0.22, 24], [0.5, 38]]) st.after(t, () => fx.rings.ring(at(0), r * power, gold, 1.6))
    fx.dust.spray({ ...at(0), y: bell.y + 3 }, { count: 90, color: gold, power: 2, speed: 9, up: 6, fall: 5, life: 2.2, size: 0.12, spread: 1 })
  }
  let chime = -1, paper = 0
  // Some rivals do not stay for the end of their own race.
  function parting(hero) {
    if (!T.line.leaves) return []
    return [{
      ...c.look(rival.p, { toward: hero, back: 6.5, up: 2.2, seconds: 4.2, fov: 50 }),
      start() {
        c.tell([['hero', T.line.asks], ['rival', T.line.leaves]], { urgent: true })
        st.after(1.9, () => {
          fx.dust.spray(rival.p, { count: 40, speed: 6 })
          rival.follow(land.route(rival.p, way.at(Math.max(2, total - 30))), 11)
        })
      },
    }]
  }
  function finish() {
    danger.halt()
    beams.halt()
    const hero = c.h, wide = c.look(at(0), { toward: at(14), back: 13, up: 4.6, aim: 3, seconds: 4.4, fov: 58, drift: 2.4 })
    const p = way.at(Math.max(4, total - 30)), q = way.at(Math.max(6, total - 8))
    st.film([
      { ...wide, start() { st.after(0.55, () => { strike(1); chime = 0; people.cheer(1) }) } },
      { from: { x: q.x, y: q.y + 13, z: q.z }, from2: { x: p.x, y: p.y + 17, z: p.z }, to: { ...at(0), y: bell.y + 2 }, to2: { ...p, y: p.y + 2 }, fov: 60, seconds: 4.4, start: () => c.tell([['hero', T.line.race]], { urgent: true }) },
      { ...c.look(rival.p, { toward: hero, back: 4, up: 1.7, side: 0.6, seconds: 5, fov: 40 }), start() { rival.face(hero); c.tell([['rival', T.line[memo.end ?? 'aide']]], { urgent: true }) } },
      ...parting(hero),
      {
        ...c.look(lady.p, { toward: hero, back: 4.2, up: 1.5, seconds: 3.6, fov: 42 }),
        start() {
          const n = (memo.tuiles || 112) + 1
          st.after(0.9, () => { tiles.throw({ x: lady.p.x + 0.6, y: lady.p.y + 5, z: lady.p.z }, 1, { ground: lady.p.y, spread: 0.1, out: 0.3, up: 0.2 }) })
          st.after(1.9, () => { st.bell(880); fx.dust.spray({ x: lady.p.x + 0.6, y: lady.p.y, z: lady.p.z }, { count: 14, color: 0xbfae94 }) })
          st.after(2.1, () => c.tell([['meme', T.line.tile(n)]], { urgent: true }))
        },
      },
      { from: { ...at(6.5, 3.2), y: bell.y + 6.9 }, from2: { ...at(4.6, 2.6), y: bell.y + 6.8 }, to: { ...plume, y: plume.y + 0.35 }, fov: 34, seconds: 3.2, start: () => c.tell([['meme', T.line.cat]], { urgent: true }) },
    ], () => (step = 'won'))
  }

  function moving(now) {
    if (falling && (falling.t += dt) < 1.4) lean(falling.t / 1.05)
    if (swing > 0) {
      const was = swing
      swing = Math.max(0, swing - dt)
      if (pulls < 3 && was > 0.35 && swing <= 0.35) strike(0.3 + pulls * 0.12)
    }
    const k = swing > 0 ? Math.sin(Math.min(1, (1.25 - swing) / 0.9) * Math.PI) : 0
    ram.rotation.x = -k * (0.22 + pulls * 0.14)
    big.rotation.x = 0.03 * Math.sin(now * 0.9) + (chime >= 0 ? 0.24 * Math.sin(chime * 3.4) * Math.exp(-chime * 0.12) : 0)
    if (chime >= 0) {
      chime += dt
      garland.forEach((g, j) => {
        if (g.on || total - g.s > chime * 24) return
        g.on = true
        wake(j, [gold, coral, 0xffe2a0][j % 3])
      })
      if ((paper -= dt) <= 0) {
        paper = 0.09
        const p = way.at(Math.max(2, total - luck.next() * Math.min(total - 2, 40)))
        fx.dust.spray({ x: p.x, y: p.y + 9, z: p.z }, { count: 9, color: luck.pick([0xffc861, 0xff6a4a, 0x4fe0c8, 0xfff1d2]), speed: 3, up: 1, fall: 1.7, life: 3.6, size: 0.12, spread: 5 })
      }
    } else if (step === 'ring') garland.forEach((g, j) => { if (total - g.s < 14 + pulls * 8 && !g.on) (g.on = true), wake(j, [gold, coral, 0xffe2a0][j % 3]) })
    band.tie({ ...at(4.8, -2.2), y: bell.y + 1.5 }, { ...at(4.8, 2.2), y: bell.y + 1.5 }, now)
    if (step === 'ring' || step === 'end') band.show(false)
  }
  const begin = () => {
    if (step !== 'film') return
    step = 'race'
    c.tell([['rival', T.line.promise]])
  }
  c.carry(rival)
  lady.face(c.start)
  if (late) {
    trapped()
    const p = way.at(Math.max(0, tower.s - 9)), q = map.nearest(p.x, p.z, 1) ?? p
    memo.homes.finale = { x: q.x, y: q.y, z: q.z, yaw: p.yaw }
    ctx.place?.(q.x, q.z, p.yaw)
    memo.resume = { x: q.x, z: q.z }
    c.tell([['meme', T.line.again], ['rival', T.line.foot]], { urgent: true })
    memo.left = memo.helped = false
  } else {
    rival.face(c.start)
    const high = way.at(Math.max(3, total - 22))
    st.film(c.tries ? [{ ...c.look(rival.p, { toward: c.start, back: 4.6, up: 1.8, seconds: 2.6 }), start: begin }] : [
      { from: { x: high.x, y: high.y + 9, z: high.z }, from2: { ...at(9), y: bell.y + 3 }, to: { ...at(0), y: bell.y + 3.4 }, fov: 52, seconds: 4.8, start: () => c.tell([['meme', T.line.bell]], { urgent: true }) },
      { ...c.look(rival.p, { toward: c.start, back: 4.4, up: 1.7, seconds: 3.8, fov: 42 }), start: () => c.tell([['rival', T.line.nine]], { urgent: true }) },
    ], begin)
  }

  return {
    update(delta, now, keys = {}) {
      dt = delta
      input = keys
      clock += dt
      const film = c.update(dt, now, input)
      moving(now)
      rolling()
      mark.update(dt, now)
      if (film) return film
      if (step === 'won') return c.win()
      measure()
      const road = way.path
      if (step === 'race' || step === 'sprint') danger.update(dt, now, { road, spot: way.at(Math.min(total, mine() + 14)) })
      beams.update(dt, now)
      let lost = null, target = null, key = null, meter = 0
      if (step === 'race') {
        lost = racing()
        if (st.filming) return c.out({})
        const s = mine()
        target = c.aim('big', way.at(Math.min(total, s + 26)))
        key = wait > 6 ? 'yawns' : rule.waves ? 'waves' : danger.rolling ? 'barrels' : 'final'
        meter = s / total
        if (wait > 0 && c.idle > 3) c.remark('rival', T.slow, { every: 11 })
        light.move(way.at(Math.min(total, s + 26)))
      } else if (step === 'trapped') {
        lost = choosing()
        if (step === 'trapped') {
          const k = knots.find((q) => !q.done), going = memo.left
          mark.show(!!k)
          if (k) mark.move(k)
          light.move(going ? bell : k ?? tower)
          light.tint(going ? gold : left < 9 ? coral : teal)
          target = going ? c.aim('big', bell) : c.aim('knot', k ?? tower)
          key = going ? 'going' : 'knots'
          meter = knots.filter((q) => q.done).length / 3
        }
      } else if (step === 'deaf') {
        // Rule three has just been said. Go back, or wait for it to end by itself.
        left -= dt * 1.25
        chat += dt
        if (chat > 6 && !c.talking && c.remark(...(tail ? ['rival', T.line.far] : ['foule', T.line.sing]), { every: 7 })) {
          chat = 0
          tail = 1 - tail
        }
        if (gap(c.h, tower) < 8) {
          // Coming back buys time once. After that, it is only running about.
          if (!memo.turned) {
            left = Math.max(left, 13 + 4 * rule.ease)
            c.tell([['rival', T.line.back]], { urgent: true })
          }
          memo.turned = true
          memo.left = false
          memo.helped = true
          step = 'trapped'
        } else if (left <= 0) alone()
        light.move(tower)
        light.tint(teal)
        mark.show(false)
        target = c.aim('under', tower)
        key = 'two'
      } else if (step === 'sprint') {
        wait += dt
        const both = gap(rival.p, at(2.6, 1.3)) < 1.2 || (wait > 14 && !rival.busy)
        if (both && gap(c.h, bell) < 7) {
          step = 'ring'
          rival.stop()
          rival.face(at(0))
        } else if (wait > 45) lost = 'lost'
        if (rival.busy && !rival.airborne) rival.pace(Math.max(5.5, Math.min(12.2, 10.4 - (gap(c.h, bell) > gap(rival.p, bell) ? 3 : -1.5))))
        light.move(bell)
        light.tint(gold)
        target = c.aim('big', spot)
        key = roll.on ? 'rolls' : 'both'
        meter = mine() / total
      } else if (step === 'crawl') {
        target = c.aim('big', spot)
        key = 'rides'
        light.move(bell)
        if (!roll.on && !rival.busy && gap(c.h, bell) < 7) step = 'ring'
      } else if (step === 'ring') {
        rival.face(at(0))
        ringing()
        light.move(bell)
        target = c.aim('rope', spot)
        key = !pulls && c.talking ? 'listen' : 'pull' + Math.min(3, pulls + 1)
        meter = pulls / 3
      }
      if (lost === 'lost') return c.lose()
      if (lost === 'tower') {
        memo.tries.finale = c.tries + 1
        return { failed: c.fill(luck.pick(T.fails.tour)) }
      }
      return c.out({ target, key, vars: { n: Math.ceil(left) }, meter })
    },
    clear: c.clear,
    get debug() { return { mine: best, step, way, knots, rival, left, wait, ran } },
  }
}
