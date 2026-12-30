// Second phase. Two hundred years old, those tiles: nobody stays on a roof.
import { open } from './commun.js'
import { gap, roofChain } from './parcours.js'
import { collapse, tiles } from './regles.js'
import { dangers } from './dangers.js'
import { along } from '../action/streets.js'
import { beacon, circle, debris, F, flames, kit, props, rattle, troop, weather, gold, teal, coral, dim } from './scene.js'
import { number } from './texte.js'

export function start(ctx) {
  const c = open(ctx, 'tuiles'), { st, rule, land, map, luck, memo, T } = c
  const pads = roofChain(land, c.start, rule.pads, luck, { high: rule.high ? 18 : 12 }), n = pads.length
  const fx = kit(st), light = beacon(st), mark = circle(st.root, { ...pads[0], r: 2.4 }), foot = circle(st.root, { ...pads[0].foot, r: 2, color: teal })
  const shards = debris(st, 170, F.tuile), planks = debris(st, 36, F.splinter), loose = rattle(st), danger = dangers(c, fx)
  weather(st, rule.twist)
  const high = pads.filter((p) => p.high), low = pads.filter((p) => !p.high)
  const bells = high.length ? troop(st.root, st.mat, high.length, F.ridge) : null, piles = low.length ? troop(st.root, st.mat, low.length, F.stack) : null
  const lights = flames(st, n, 0.14)
  // Fresh tricks along the row: rusty bells to hold, a roof the rival has stamped on.
  // The order of the bells: two of them are twins and must be rung in turn, so
  // the player goes back to a roof that has already suffered.
  const twin = 4, order = pads.map((p) => p.i)
  order.splice(twin + 2, 0, twin, twin + 1)
  const steps = order.length
  const rusty = new Set([2, n - 2]), packed = n - 3, fallsAt = 3, catAt = twin + 2, wakesAt = twin + 7
  for (const p of pads) {
    p.k = p.high ? high.indexOf(p) : low.indexOf(p)
    p.yaw = luck.range(0, 6.28)
    if (!p.high) {
      // The pile leans on the nearest wall, its bell above the ring.
      let best = p.yaw, room = Infinity
      for (let a = 0; a < 6.2; a += 0.4) {
        const r = map.room(p.x + Math.sin(a) * 1.85, p.z + Math.cos(a) * 1.85)
        if (r < room && r > 0) {
          room = r
          best = a
        }
      }
      p.yaw = best
      p.pile = { x: p.x + Math.sin(best) * 1.85, z: p.z + Math.cos(best) * 1.85 }
      p.pile.y = st.floor(p.pile.x, p.pile.z, p.y)
    }
    stand(p)
    lights.tint(p.i, dim, 0.8)
  }
  function stand(p, tilt = 0, drop = 0) {
    if (p.high) bells.set(p.k, { x: p.x, y: p.y - drop, z: p.z, yaw: p.yaw, roll: tilt })
    else piles.set(p.k, { ...p.pile, y: p.pile.y - drop, yaw: p.yaw, pitch: -tilt })
    lights.set(p.i, { x: p.x, y: p.y + (p.high ? 1.62 : 3.3) - drop, z: p.z }, drop > 2 ? 0.001 : 1)
  }

  const first = pads[0], lady = st.person(c.lady, spotNear(c.start, 2.6)), rival = st.person(c.who, { x: first.x, y: first.y, z: first.z, yaw: 0 })
  lady.face(first)
  function spotNear(p, r) {
    const q = map.nearest(p.x + r, p.z + r * 0.4, 1) ?? p
    return { x: q.x, y: q.y, z: q.z, yaw: 0 }
  }
  Object.assign(memo, { holes: 0, broken: 0 })
  // Plume waits on a roof, travels on a back, and makes every roof weaker.
  const fur = props(st, 1, (b) => F.cat(b, T.looks.cat)), cat = { state: 'roof', p: { ...pads[catAt] }, yaw: 0, t: 0 }
  function feline(time) {
    const h = c.h
    if (cat.state === 'carried' || cat.state === 'given') {
      cat.yaw = h.yaw + Math.PI * 0.5
      cat.p = { x: h.x + 0.24 * Math.sin(h.yaw), y: h.y + 1.32 + 0.03 * Math.sin(time * 9), z: h.z + 0.24 * Math.cos(h.yaw) }
    } else if (cat.state === 'leap') {
      cat.t = Math.min(1, cat.t + dt / 1.3)
      const { from, to, t } = cat
      cat.yaw = Math.atan2(from.x - to.x, from.z - to.z)
      cat.p = { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t + 12 * t * (1 - t), z: from.z + (to.z - from.z) * t }
      if (t === 1) cat.state = 'home'
    }
    fur.on(0, cat.state === 'roof' ? { ...cat.p, x: cat.p.x + 1 } : cat.p, cat.yaw)
  }
  function deliver(time) {
    const near = gap(c.h, lady.p) < 2.6 && Math.abs(c.h.y - lady.p.y) < 2.6
    held = near && (c.h.pace < 1.6 || input.act) ? held + dt * (input.act ? 9 : 1) : Math.max(0, held - dt)
    mark.move(lady.p)
    mark.fill(held / 0.8)
    light.move(lady.p)
    light.tint(teal)
    foot.show(false)
    if (held < 0.8) return
    Object.assign(cat, { state: 'leap', t: 0, from: { ...lady.p, y: lady.p.y + 1 }, to: { ...pads[catAt + 2] } })
    lady.gesture('donne')
    fx.rings.ring(lady.p, 5, teal)
    c.tell([['meme', T.roofs.thin], ['meme', T.roofs.back]], { urgent: true })
    memo.cat = true
    quiet = 0
    st.after(3.2, onward)
    cat.wait = 3.2
  }

  // step: how many bells rang. i: the roof of the next one.
  let step = 0, i = 0, held = 0, hung = 0, playing = false, falling = null, ending = 0, warned = false, front = null, road = null, mute = 0, quiet = 0, ringing = false, input = {}, dt = 0
  const gauge = tiles(rule.crack), final = tiles(rule.crack + 0.5, 4.5)
  const they = { at: 0, rest: 1.4, down: false, moving: false }

  function smash(p, count, ground = p.y) {
    memo.broken += Math.round(count * 0.35)
    shards.throw(p, count, { ground, up: 4, out: 3.4, spread: 2.2 })
    planks.throw(p, Math.ceil(count / 7), { ground, up: 5, out: 3 })
    fx.dust.spray(p, { count: 40, color: 0xbfae94, size: 0.2, speed: 4, up: 4, fall: 4, life: 1.5, spread: 2 })
    fx.rings.ring({ ...p, y: ground }, 7, 0xd8c8a8, 0.8)
    st.bell(92)
  }
  // The roof lets go. The player lands in the street, in the dust, with a view.
  function drop(own) {
    const h = { x: c.h.x, y: c.h.y, z: c.h.z }, down = own?.high === false ? null : map.nearest(h.x, h.z, 1)
    memo.holes++
    gauge.relief()
    loose.set(null, 0, 0)
    smash(h, 44, down?.y ?? h.y)
    warned = false
    mute = 4
    const line = memo.holes % 2 ? T.bill(memo.broken)[(memo.holes >> 1) % 3] : c.fresh(T.fell)
    if (!down) {
      c.knock(1.2)
      shards.throw({ ...h, y: h.y + 3.4 }, 40, { ground: h.y, up: 1, out: 1.4, spread: 1 })
    } else falling = { t: 0, down, placed: false, shot: c.look(down, { back: 6.5, up: 1.5, aim: 1.6, seconds: 1.3, fov: 58 }), top: h }
    c.tell([[memo.holes % 2 ? 'meme' : 'rival', line]], { urgent: true })
  }
  function tumble() {
    falling.t += dt
    if (!falling.placed && falling.t > 0.3) {
      falling.placed = true
      ctx.place?.(falling.down.x, falling.down.z, c.h.yaw)
      fx.dust.spray(falling.down, { count: 40, color: 0xcdbb9c, size: 0.2, speed: 5, up: 3, fall: 3, life: 1.2 })
    }
    const { shot, top, down, t } = falling, k = Math.min(1, t / 0.7)
    if (t > 1.3) {
      falling = null
      c.spare(1.5)
      return null
    }
    return { hold: true, view: { from: shot.from, to: { x: down.x, y: top.y + (down.y + 0.9 - top.y) * k * k, z: down.z }, fov: shot.fov } }
  }
  function lose(p) {
    if (p.gone) return
    p.gone = true
    smash(p, 34, p.foot.y)
    lights.tint(p.i, dim, 0.2)
  }

  // The rival leaps along the row. They cannot stand still either, so they hop.
  function hopping() {
    if (they.moving || they.down || !playing || rival.busy || (step > twin && step < twin + 4)) return
    they.rest -= dt
    const p = pads[they.at]
    if (they.at < n - 1 && they.at <= i + 1 && they.rest <= (they.at < i ? 0.6 : they.at === i ? 0 : -1.6)) {
      const q = pads[++they.at]
      they.moving = true
      rival.leap({ x: q.x + 0.9, y: q.y, z: q.z + 0.4 }, { height: 2.4 + Math.max(0, q.y - p.y) * 0.3, seconds: Math.max(0.6, gap(p, q) / 15), done: () => Object.assign(they, { moving: false, rest: 1.9 }) })
      return
    }
    if (they.rest < 1 && they.at < n - 1) rival.leap({ x: p.x + (Math.random() - 0.5) * 2, y: p.y, z: p.z + (Math.random() - 0.5) * 2 }, { height: 0.5, seconds: 0.42 })
    else rival.face(c.h)
  }
  // Their own roof gives way first, in the middle of a sentence about it.
  function lesson() {
    const p = pads[Math.min(they.at = Math.max(they.at, i), n - 2)], below = p.foot
    they.at = p.i
    they.down = true
    rival.put({ ...p, x: p.x + 0.9, z: p.z + 0.4 })
    st.film([
      c.look(p, { back: 6, up: 2.6, toward: c.h, seconds: 2.9, who: 'x', start: () => c.tell([['rival', T.roofs.sure]], { urgent: true }) }),
      {
        ...c.look(below, { back: 7, up: 2.2, toward: c.h, aim: 1.2, seconds: 2.6, fov: 54 }),
        start() {
          smash(p, 60, below.y)
          rival.leap(below, { height: 0.3, seconds: 0.5, done: () => { fx.dust.spray(below, { count: 50, color: 0xcdbb9c, size: 0.22, speed: 5, up: 3, fall: 3, life: 1.4 }); rival.gesture('salut') } })
          c.tell([['rival', T.roofs.choice], ['rival', T.roofs.rice]])
        },
      },
    ], () => st.after(3.4, () => Object.assign(they, { down: false, moving: false, rest: 0, at: Math.max(0, Math.min(i, n - 1) - 1) })))
  }
  function onward() {
    i = order[Math.min(step, steps - 1)]
    const p = pads[i], twins = step >= twin && step < twin + 4
    road = p ? land.route(c.h, p.foot) : null
    held = hung = 0
    if (step === 1 && !c.tries) c.tell([['rival', T.roofs.seven], ['meme', T.roofs.debt]])
    if (rusty.has(i)) rusty.delete(i) && rusty.size && c.tell([['meme', T.roofs.rust]])
    if (step === fallsAt) lesson()
    if (step === twin) c.tell([['meme', T.roofs.twins]])
    // The rival rings them the other way round: they meet in mid air, twice.
    if (twins && step > twin) {
      they.at = i === twin ? twin + 1 : twin
      const q = pads[they.at]
      if (!they.down) rival.leap({ x: q.x + 0.9, y: q.y, z: q.z + 0.4 }, { height: 3.4, seconds: 1.1 })
      c.tell([['rival', T.roofs.cross[step - twin - 1]]], { urgent: true })
    }
    if (step === catAt + 2) {
      memo.half = true
      c.tell([['meme', T.roofs.cat]])
    }
    if (step === wakesAt && !front) wake()
    if (i === packed) c.tell([['rival', T.roofs.packed]])
    if (i === n - 1) {
      front = collapse(rule, i - 2.8)
      c.tell([['meme', T.roofs.stay], ['rival', T.roofs.worst]], { urgent: true })
    }
  }
  // From here on the row falls behind the player. It also wakes up, a little
  // early, for somebody who has been sitting in the street.
  function wake() {
    front = collapse(rule, i - 2.3)
    c.tell([['meme', T.roofs.row], ['rival', T.roofs.decor]], { urgent: !c.talking })
    st.bell(82)
  }
  function ring() {
    const p = pads[i]
    quiet = 0
    const again = order.indexOf(i, step + 1) >= 0
    lights.tint(i, again ? coral : teal, 2.4)
    fx.rings.ring({ ...p, y: p.y + 0.4 }, 6, teal)
    fx.dust.spray({ ...p, y: p.y + 1.4 }, { count: 20, color: gold, power: 2, speed: 3, up: 4 })
    st.bell(330 + step * 24)
    step++
    if (i === catAt) {
      cat.state = 'carried'
      c.tell([['hero', T.roofs.plume], ['meme', T.roofs.bones], ['rival', luck.pick(T.roofs.snore)]], { urgent: true })
    }
    if (i === catAt + 2) {
      // Mémé is down there, arms open. The bells can wait, the cat cannot.
      cat.state = 'given'
      held = 0
      lady.put(land.next(c.h, 9, 20, { luck, room: 2 }))
      lady.face(c.h)
      c.tell([['meme', T.roofs.here]], { urgent: true })
      return
    }
    onward()
  }
  function crumbling() {
    if (!front) return false
    // It waits, out of politeness, while the twins are being served.
    if (step < wakesAt && step >= twin && quiet < 14 && i - front.front < 1) return false
    const was = Math.floor(front.front), over = front.update(dt, i)
    for (let k = Math.max(0, was); k <= Math.min(n - 1, Math.floor(front.front)); k++) lose(pads[k])
    // The dust shows where it is, between two roofs.
    const a = pads[Math.max(0, Math.min(n - 1, Math.floor(front.front)))], b = pads[Math.min(n - 1, a.i + 1)], u = Math.max(0, front.front - a.i)
    if (Math.random() < 0.5) fx.dust.spray({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u }, { count: 5, color: 0xbfae94, size: 0.24, speed: 3, up: 5, fall: 5, life: 1.3, spread: 3 })
    for (const p of pads) if (p.gone && (p.sunk ?? 0) < 1) {
      p.sunk = Math.min(1, (p.sunk ?? 0) + dt * 1.1)
      stand(p, p.sunk * 1.35, p.sunk * p.sunk * 5)
    }
    const near = i - front.front
    if (near < 0.9) {
      c.alert = Math.max(c.alert, 1 - near)
      c.remark('rival', T.close, { every: 14 })
    }
    return over
  }
  // The last bell hangs under the roof: for once, one has to stay.
  function bring() {
    const p = pads[n - 1], down = p.high ? map.nearest(c.h.x, c.h.z, 2) ?? p.foot : p.foot
    ending = 1
    memo.tuiles = memo.broken
    // The rival lands beside the bell and talks: the next picture is theirs.
    const beside = { x: down.x + 1.8, y: down.y, z: down.z + 0.6 }
    const shot = c.look(down, { back: 8, up: 2, aim: 1.8, seconds: 2.4, fov: 60, drift: 0.6 })
    const after = c.look(beside, { back: 5.5, up: 1.6, seconds: 3.6, fov: 48 })
    st.film([
      {
        ...shot, to: { x: down.x, y: p.y + 0.5, z: down.z }, to2: { x: down.x, y: down.y + 0.8, z: down.z },
        start() {
          lose(p)
          for (const s of [0, 0.35, 0.7]) st.after(s, () => { smash({ ...p, y: p.y + 0.4 }, 56, down.y); fx.rings.ring(down, 11, gold, 1) })
          if (p.high) st.after(0.3, () => ctx.place?.(down.x, down.z, c.h.yaw))
          rival.leap(beside, { height: 0.4, seconds: 0.8 })
          st.bell(660)
          st.after(0.5, () => st.bell(440))
        },
      },
      { ...after, follow: (eye) => rival.face(eye), start: () => { rival.face(after.from); c.tell([['rival', T.roofs.all], ['meme', T.bill(memo.broken)[1]]], { urgent: true }) } },
    ], () => (ending = 2))
  }

  // Whoever has already met the cat starts again from there.
  if (c.tries && memo.half) {
    step = catAt + 2
    const q = pads[catAt - 1].foot
    ctx.place?.(q.x, q.z, c.start.yaw)
    memo.resume = { x: q.x, z: q.z }
    lady.put(spotNear(q, 2.6))
    they.at = catAt - 1
    rival.put({ ...pads[they.at], x: pads[they.at].x + 0.9, z: pads[they.at].z + 0.4 })
    pads.slice(0, catAt).forEach((p) => lights.tint(p.i, teal, 1.6))
  }
  const begin = () => {
    if (playing) return
    playing = true
    onward()
  }
  c.carry(rival)
  const wide = { x: c.start.x, y: c.start.y, z: c.start.z }, mid = pads[Math.min(5, n - 1)]
  st.film(c.tries ? [c.look(lady.p, { back: 4, up: 1.7, seconds: 3, start: () => c.tell([['meme', T.roofs.again]], { urgent: true }) })] : [
    c.look(lady.p, { toward: c.start, back: 4.2, up: 1.8, seconds: 3.4, start: () => c.tell([['meme', T.roofs.old]], { urgent: true }) }),
    c.look(first, { toward: c.start, back: 6, up: 2.2, seconds: 2.6, start: () => { c.tell([['rival', T.roofs.solid]], { urgent: true }); st.after(1.7, () => { shards.throw(first, 9, { ground: first.foot.y, out: 3 }); st.bell(96) }) } }),
    { from: { x: wide.x - 6, y: wide.y + 26, z: wide.z + 9 }, from2: { x: mid.x - 8, y: mid.y + 19, z: mid.z + 14 }, to: first, to2: mid, fov: 56, seconds: 3.8, start: () => c.tell([['meme', high.length > low.length ? T.roofs.rule : T.roofs.stacks]], { urgent: true }) },
  ], begin)

  return {
    update(delta, time, keys = {}) {
      dt = delta
      input = keys
      const film = c.update(dt, time, input)
      if (film) feline(time)
      mark.update(dt, time)
      foot.update(dt, time)
      if (film) return film
      if (ending === 2) return c.win()
      if (falling) {
        const view = tumble()
        if (view) return view
      }
      hopping()
      mute -= dt
      quiet += dt
      if (!front && quiet > 26 + 8 * rule.ease) wake()
      feline(time)
      const busy = cat.state === 'given' || (cat.wait = (cat.wait ?? 0) - dt) > 0
      const p = pads[i], end = i === n - 1, there = !busy && gap(c.h, p) < 2.6 && Math.abs(c.h.y - p.y) < (p.high ? 2 : 2.4)
      danger.update(dt, time, { road, spot: p.foot })

      // Weight on old tiles, or time spent under a stack of them.
      const pile = !c.h.roof && c.h.grounded && low.find((q) => !q.gone && q !== p && gap(c.h, q) < 2.4)
      const own = !c.h.roof && there && !p.high ? p : pile, standing = c.h.roof || !!own
      if (end && there) {
        const done = final.update(dt, c.h, c.h.grounded, 1)
        loose.set(c.h, 0.3 + final.load * 0.7, time)
        mark.fill(final.load)
        if (final.load > 0.35 && !memo.never) memo.never = c.say('rival', T.roofs.never)
        if (done) {
          bring()
          return c.out({ meter: 1 })
        }
      } else {
        // Touching a bell is enough, except when it is rusty or hung from a stack.
        const need = !p.high ? rule.ring * 0.9 : rusty.has(i) ? 0.7 : 0
        // Whoever is ringing is told to stay, not to run: one order at a time.
        ringing = there && need > 0 && gauge.load < 0.9
        const heavy = cat.state === 'carried' || cat.state === 'given', soft = i === packed && gap(c.h, p) < 7 ? 1.7 : heavy ? 1.4 : 1
        const broke = gauge.update(dt, c.h, standing && c.h.grounded, soft)
        const load = standing ? gauge.load : 0
        loose.set(load > 0.25 ? gauge.anchor : null, load, time)
        if (load > 0.5 && !warned) {
          warned = true
          st.bell(180)
          fx.dust.spray(c.h, { count: 12, color: 0xbfae94 })
          c.remark('meme', T.cracks, { every: 6 })
        }
        if (load < 0.2) warned = false
        if (load > 0.4 && !ringing) c.alert = Math.max(c.alert, load)
        if (broke) {
          drop(own)
          return c.out({ key: 'fell' })
        }
        if (there && input.act) held = need
        if (!busy) {
          held = there && (need === 0 || c.h.pace < 1.6) ? held + dt : Math.max(0, held - dt)
          mark.fill(need ? held / need : 0)
        }
        if (there && held >= need && !c.stunned) {
          ring()
          if (st.filming) return c.out({})
        }
      }
      if (busy) {
        if (cat.state === 'given') deliver(time)
        if (crumbling()) return c.lose()
        return c.out({ target: { ...c.aim('bell', lady.p), name: c.fill('{meme}') }, key: cat.state === 'given' ? 'give' : 'given', meter: step / steps })
      }
      // For whoever does not climb walls: a rope hangs at the foot.
      const q = pads[i], below = q.high && gap(c.h, q.foot) < 2 && Math.abs(c.h.y - q.foot.y) < 2.4
      hung = below && c.h.pace < 1.2 ? hung + dt * (input.act ? 9 : 1) : Math.max(0, hung - dt * 2)
      foot.fill(hung / (rule.rope + 0.6))
      if (below && hung > rule.rope + 0.6) {
        hung = 0
        memo.hoisted = (memo.hoisted ?? 0) + 1
        ctx.place?.(q.x, q.z, c.h.yaw)
        const h = c.st.hero()
        fx.rings.ring(q, 4, teal)
        // Where the world cannot put anybody up there, the rope rings the bell.
        if (Math.abs(h.y - q.y) > 2.2 && i < n - 1) ring()
      }
      if (crumbling()) return c.lose()
      if (!standing && mute < 0 && c.idle > 5 && c.remark('rival', T.slow, { every: 14 })) mute = 6
      const g = pads[i], late = front && i - front.front < 1.1
      light.move(g)
      light.tint(late ? coral : gold)
      mark.move(g)
      mark.tint(late ? coral : i === n - 1 ? teal : gold)
      foot.show(g.high)
      foot.move(g.foot)
      if (!g.gone) lights.tint(i, gold, 1.8 + 0.6 * Math.sin(time * 6))
      const label = c.fill(i === n - 1 ? T.aims.lastBell : i === catAt ? '{chat}' : T.aims.bell, { i: step + 1 }), pair = step >= twin && step < twin + 4
      return c.out({
        target: { ...c.aim('bell', g), name: label },
        key: i === n - 1 ? (there ? 'still' : 'last') : ringing ? (g.high ? 'rusty' : 'below') : standing && gauge.load > 0.45 ? 'cracks' : late ? 'late' : cat.state === 'carried' ? 'heavy' : i === catAt ? 'cat' : pair ? 'twins' : 'bells',
        vars: { n: step - twin, name: label, of: steps, holes: memo.holes ? number(memo.holes).toLowerCase().replace(/^une$/, 'un') + (memo.holes > 1 ? ' trous' : ' trou') : 'aucun trou' },
        meter: step / steps,
      })
    },
    clear: c.clear,
    get debug() { return { pads, i, step, front, gauge } },
  }
}
