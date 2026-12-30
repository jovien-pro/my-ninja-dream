// Third phase. The finish ribbon runs away on two legs. Five touches, and each
// time the thief has a new idea.
import { open } from './commun.js'
import { gap, hunt } from './parcours.js'
import { flight } from './rival.js'
import { beacon, build, circle, crowd, F, kit, props, ribbon, weather, gold, teal, coral } from './scene.js'

const silk = 0xe8352b
export function start(ctx) {
  const c = open(ctx, 'ruban'), { st, rule, land, map, luck, memo, T } = c
  const gate = land.next(c.start, 11, 20, { luck, room: 3.4 }), { havens, square } = hunt(land, gate, luck)
  const fx = kit(st), light = beacon(st, coral), mark = circle(st.root, { ...gate, r: 2.3, color: coral })
  weather(st, rule.twist)
  const facing = Math.atan2(gate.x - c.start.x, gate.z - c.start.z), across = { x: Math.cos(facing), z: -Math.sin(facing) }
  build(st.root, st.mat, { ...gate, yaw: facing }, F.posts)
  const eye = (s) => ({ x: gate.x + across.x * 2.17 * s, y: gate.y + 1.5, z: gate.z + across.z * 2.17 * s })
  const band = ribbon(st, { length: 24 }), mine = ribbon(st, { length: 9, trail: 0.2 })
  mine.show(false)
  const people = crowd(st, Array.from({ length: 22 }, (_, i) => {
    const s = i % 2 ? 1 : -1, d = 3.4 + (i >> 2) * 0.35, w = ((i >> 1) % 6 - 2.5) * 1.1, x = gate.x + across.x * s * d + Math.sin(facing) * w, z = gate.z + across.z * s * d + Math.cos(facing) * w
    return map.open(x, z) && Math.abs(map.height(x, z) - gate.y) < 1.2 ? { x, z, y: map.height(x, z), yaw: facing + s * 1.57 } : null
  }).filter(Boolean))
  const side = (s, w) => ({ x: gate.x + across.x * s - Math.sin(facing) * w, z: gate.z + across.z * s - Math.cos(facing) * w })
  const rival = st.person(c.who, { ...side(-1.2, 1.2), yaw: facing + Math.PI }), lady = st.person(c.lady, { ...side(3, 1.4), yaw: facing + Math.PI })
  const capes = props(st, 3, F.strawCape), shades = Array.from({ length: 5 }, (_, i) => props(st, 2, (b) => F.parasol(b, i)))
  const run = flight(c, rival, havens), fur = props(st, 1, (b) => F.cat(b, T.looks.cat))

  Object.assign(memo, { fooled: 0, pieces: 0 })
  let act = -1, playing = false, over = 0, since = 0, warned = false, time = 0, dt = 0, input = {}, tied = true, touched = 0, beat = null
  let decoys = [], walkers = [], pulled = 0, cat = null
  const hand = (p, yaw) => ({ x: p.x + 0.34 * Math.sin(yaw), y: p.y + 1.2, z: p.z + 0.34 * Math.cos(yaw) })
  const far = () => gap(c.h, rival.p), level = (p, h = 2.6) => Math.abs(c.h.y - p.y) < h
  const burst = (p, n = 50, color = silk) => fx.dust.spray({ ...p, y: p.y + 1 }, { count: n, color, power: 1.4, speed: 5, up: 5, life: 1.3, size: 0.1 })
  const wrong = () => { memo.fooled++; since = Math.min(since, rule.patience - 26) }

  // The pace of a thief who wants to be followed, not lost.
  const fleeing = (top) => {
    if (run.idle) run.go(top)
    rival.pace(Math.max(5, Math.min(top, top + 0.8 - (far() - 7) * 0.24)) - 0.5 * rule.ease)
  }
  const reached = (r = 1.75) => !rival.airborne && level(rival.p) && (far() < r || (input.strike && far() < 3.1))
  function smoke(p) {
    fx.dust.spray({ ...p, y: p.y + 0.6 }, { count: 110, color: 0xf3ead6, size: 0.3, speed: 5.5, up: 3, fall: 1.5, life: 1.5, spread: 1.2 })
    fx.rings.ring(p, 7, 0xffffff, 0.8)
    st.bell(120)
  }

  // Over a point, and as far again on the other side.
  function spring(over, more) {
    const p = rival.p, dx = over === p ? -Math.sin(rival.yaw) : over.x - p.x, dz = over === p ? -Math.cos(rival.yaw) : over.z - p.z, d = Math.max(0.5, Math.hypot(dx, dz)), k = (over === p ? more : d + more) / d
    beat.land = map.nearest(p.x + dx * k, p.z + dz * k, 1.5) ?? { ...c.h }
    beat.up = 0
    rival.leap(beat.land, { height: 4.6, seconds: 1.5 + 0.25 * rule.ease, done: () => (beat.landed = true) })
    fx.rings.ring(p, 4, gold)
    st.bell(392)
  }
  // Plume. Eleven kilos, and a sudden passion for silk. Runners amuse him, so
  // for once speed is useless: walk, and freeze while he looks.
  function bolt(own, near = 9, far = 15) {
    const to = land.next(cat.p, own ? 7 : near, own ? 12 : far, { luck, avoid: [c.h], room: 1.6 })
    Object.assign(cat, { from: cat.p, to, t: 0, look: 0, long: Math.max(0.45, gap(cat.p, to) / 15), yaw: Math.atan2(cat.p.x - to.x, cat.p.z - to.z), sleepy: cat.runs >= 3 - rule.ease })
    fx.dust.spray(cat.p, { count: 14, speed: 4 })
    if (!own) return
    if (!cat.runs++) wrong()
    c.remark('rival', T.ribbon.scared, { every: 0, urgent: true })
  }
  function pounce() {
    cat = { p: { ...rival.p, y: rival.p.y + 1.1 }, yaw: 0, look: 0, wait: 2.4, runs: 0, tried: 0 }
    since = Math.min(since, rule.patience - 34)
    bolt(false, 15, 23)
    burst(rival.p, 40)
    st.bell(660)
    c.tell([['rival', T.ribbon.notme], ['hero', T.ribbon.drop]], { urgent: true })
  }
  function prowl() {
    const d = gap(c.h, cat.p)
    if (cat.t < 1) {
      cat.t = Math.min(1, cat.t + dt / cat.long)
      const { from, to, t } = cat
      cat.p = { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t + 9 * t * (1 - t), z: from.z + (to.z - from.z) * t }
      if (t < 1) return false
      cat.wait = 0.5
      if (cat.sleepy) c.tell([['rival', T.ribbon.asleep]], { urgent: true })
    }
    // The rival has a method of their own. Once.
    cat.tried += dt
    if (!cat.helped && !c.talking && (cat.tried > 7 || d < 3)) {
      cat.helped = true
      c.tell([['rival', T.ribbon.method], ['rival', T.ribbon.furniture]], { urgent: true })
      rival.leap(map.nearest(cat.p.x, cat.p.z, 1.5) ?? cat.p, { height: 2.6, seconds: 1.1 })
      st.after(0.75, () => { if (cat && !over) bolt(false) })
    }
    if (cat.sleepy) return d < 1.8 && level(cat.p) && !!cat.helped
    if (cat.look > 0) {
      cat.look -= dt
      cat.yaw = Math.atan2(cat.p.x - c.h.x, cat.p.z - c.h.z)
      c.alert = Math.max(c.alert, 0.45)
      if (cat.look < 1.05 - 0.2 * rule.ease && c.h.pace > 1.3 && d < 16) bolt(true)
      else if (cat.look <= 0) {
        cat.wait = 1.5 + luck.next() * 0.9
        cat.yaw += 2.4
      }
      return false
    }
    cat.wait -= dt
    if (d < 7.5 && c.h.pace > 6.5) bolt(true)
    else if (cat.wait <= 0 && d < 17 && d > 2.2) {
      cat.look = 1.7
      fx.rings.ring(cat.p, 3.4, coral, 0.5)
      st.bell(247)
    }
    return d < 1.7 && level(cat.p) && !!cat.helped && !c.talking
  }
  const acts = [
    // One: runs straight, says so, and is suddenly behind you.
    {
      name: 'thief',
      key: () => (beat.tired ? 'stitch' : 'chase'),
      start() { beat = { t: 0, turns: 0, wait: 1.2, told: false, tired: false }; run.go(11.2) },
      update() {
        if (reached()) return true
        // Out of breath after the last turn, or sooner if nobody comes near.
        beat.t += dt
        if ((beat.turns >= rule.turns && beat.wait <= 0) || (beat.t > 19 - 4 * rule.ease && !rival.airborne)) {
          if (!beat.tired && (far() < 9 || beat.t > 19 - 4 * rule.ease)) {
            beat.tired = true
            c.tell([['rival', T.ribbon.stitch]], { urgent: true })
          }
          fleeing(beat.tired ? 5.8 : 10.4)
          return false
        }
        // They come back through whoever is still running. Whoever heard the
        // shout, and stopped, only has to open their arms.
        if (rival.airborne) {
          if (far() > 2 || c.h.pace > 5 || Math.abs(c.h.y - rival.p.y) > 1.8) return false
          c.tell([['rival', T.ribbon.stood]], { urgent: true })
          return (memo.stood = true)
        }
        fleeing(11.2)
        beat.wait -= dt
        if (beat.wait <= 0 && far() < 7.5 && !beat.told) {
          beat.told = true
          beat.wait = 0.75
          c.tell([['rival', c.fresh(T.ribbon.straight)]], { urgent: true })
          fx.rings.ring(rival.p, 3, coral, 0.5)
        } else if (beat.told && beat.wait <= 0) {
          beat.turns++
          beat.told = false
          beat.wait = 1.8
          const p = rival.p, d = Math.max(1, far()), k = 11 / d, x = c.h.x + (c.h.x - p.x) * k, z = c.h.z + (c.h.z - p.z) * k, q = map.nearest(x, z, 1.5) ?? c.h
          rival.leap(q, { height: 0.9, seconds: 0.7, done: () => { run.go(11.2); c.remark('rival', T.uturns, { every: 0, urgent: true }) } })
          fx.dust.spray(p, { count: 30, speed: 5 })
        }
        return false
      },
    },
    // Two: three straw capes, one ribbon. The loud ones are paid.
    {
      name: 'straw',
      key: () => 'straw',
      start() {
        beat = { t: 0, turn: luck.int(0, 2), next: 2.6, hush: 0, bag: { loud: luck.shuffle(T.loud), low: luck.shuffle(T.low) } }
        smoke(rival.p)
        c.tell([['rival', T.ribbon.help]], { urgent: true })
        decoys = [0, 1].map((i) => {
          const o = st.person({ kind: 3 + i * 4, seed: 31 + i }, { ...rival.p })
          return { o, run: flight(c, o, luck.shuffle(havens)), free: true, i }
        })
        decoys[0].run.go(8.6)
        decoys[1].run.go(8.6)
        run.go(8.6)
      },
      update() {
        beat.t += dt
        // Out of the smoke like arrows, then at the pace of people in straw.
        const speed = Math.max(8.8, 13.4 - beat.t * 1.3) - 0.8 * rule.ease - Math.min(2.4, beat.t * 0.05)
        const all = [{ o: rival, run, real: true, free: true }, ...decoys].filter((d) => d.free)
        for (const d of all) {
          if (d.run.idle) d.run.go(speed)
          d.o.pace(Math.max(4.6, speed - Math.max(0, gap(d.o.p, c.h) - 20) * 0.2))
        }
        if ((beat.next -= dt) <= 0) {
          const d = all[beat.turn++ % all.length], bag = d.real ? beat.bag.low : beat.bag.loud
          beat.next = 3.4
          c.tell([['paille', bag[0]]], { urgent: true })
          bag.push(bag.shift())
          fx.rings.ring(d.o.p, 6, d.real ? teal : coral, 0.9)
          fx.dust.spray({ ...d.o.p, y: d.o.p.y + 2 }, { count: 10, color: d.real ? teal : coral, power: 2, speed: 2, up: 3 })
          d.o.gesture(d.real ? 'non' : 'salut')
          beat.voice = d.o.p
        }
        if (beat.t > 2.4 && reached(1.7)) return true
        for (const d of decoys) if (d.free && beat.t > 2.4 && level(d.o.p) && (gap(c.h, d.o.p) < 1.6 || (input.strike && gap(c.h, d.o.p) < 2.8 && far() > 3.1))) {
          d.free = false
          d.o.stop()
          d.o.face(c.h)
          d.o.gesture('rire')
          wrong()
          burst(d.o.p, 60, 0xd6b56a)
          c.tell([['livreur', T.unmasked[d.i]]], { urgent: true })
          st.after(9, () => d.o.clear())
        }
        return false
      },
      stop() { for (const d of decoys) if (d.free) { d.free = false; d.o.stop(); d.o.gesture('salut'); st.after(5, () => d.o.clear()) } },
    },
    // Three: a square full of parasols. At the gong, honest people stand still.
    {
      name: 'square',
      key: () => (beat.stop > 0 ? (beat.round ? 'stopped' : 'walks') : beat.near ? 'check' : 'square'),
      start() {
        const r = Math.max(4.5, Math.min(9, square.room ?? 5)), spots = Array.from({ length: 9 }, (_, i) => {
          const a = i * 0.698, p = { x: square.x + Math.sin(a) * r * (0.45 + 0.5 * luck.next()), z: square.z + Math.cos(a) * r * (0.45 + 0.5 * luck.next()) }
          return map.nearest(p.x, p.z, 1) ?? square
        })
        smoke(rival.p)
        beat = { t: 0, round: 0, next: 6, stop: 0, hold: 0, near: null, bad: 0, r, told: false, sneeze: 24 - 8 * rule.ease }
        rival.put(spots[4])
        lady.put(map.nearest(square.x + 1.5, square.z, 1) ?? square)
        walkers = spots.map((p, i) => ({ i, real: i === 4, on: true, o: i === 4 ? rival : st.person({ kind: i, seed: 50 + i }, p), pause: 0, shade: i % 5, slot: i > 4 ? 1 : 0 }))
        c.tell([['meme', T.ribbon.custom]], { urgent: true })
      },
      update() {
        beat.t += dt
        const near = gap(c.h, square) < 22
        if (near && (beat.next -= dt) <= 0) {
          beat.next = 8
          beat.stop = 2.9 + 0.6 * rule.ease
          st.bell(174)
          fx.rings.ring(lady.p, 12, gold, 1.1)
          lady.gesture('montre')
          if (!beat.told) c.tell([beat.round ? ['passant', T.ribbon.paid] : ['rival', T.ribbon.normal]], { urgent: true })
          beat.told = true
        }
        beat.stop -= dt
        let best = null, d0 = 1.95
        for (const w of walkers) {
          if (!w.on) continue
          // Second round: everybody has been paid to walk, so the one who stops is the thief.
          const quiet = beat.stop > 0 && !w.real === !beat.round
          w.o.pace(quiet ? 0.001 : beat.stop > 0 ? 2.8 : 2.1)
          if (!w.o.busy && !quiet && ((w.pause -= dt) <= 0 || beat.stop > 0)) {
            w.pause = w.real ? 0 : 0.6 * luck.next()
            for (let k = 0; k < 4; k++) {
              const a = luck.range(0, 6.28), q = map.nearest(square.x + Math.sin(a) * beat.r * 0.85, square.z + Math.cos(a) * beat.r * 0.85, 1)
              if (!q || gap(q, w.o.p) < 2 || !map.clear(w.o.p, q)) continue
              w.o.follow([q], 2.1)
              break
            }
          }
          const d = gap(w.o.p, c.h)
          if (d < d0 && level(w.o.p)) {
            d0 = d
            best = w
          }
        }
        beat.hold = best && best === beat.near ? beat.hold + dt * (input.act || input.strike ? 20 : 1) : 0
        beat.near = best
        if (!beat.sneezed && (beat.t > beat.sneeze || beat.bad >= 3)) {
          beat.sneezed = true
          c.tell([['rival', T.ribbon.sneeze]], { urgent: true })
          fx.rings.ring(rival.p, 6, teal, 1)
          burst(rival.p, 30, 0xffffff)
          beat.hint = 4
        }
        beat.hint = Math.max(0, (beat.hint ?? 0) - dt)
        if (!best || beat.hold < 0.62) return false
        beat.hold = 0
        if (best.real && !beat.round) {
          // Only the parasol stays in the hand. They hide again, and learn.
          smoke(rival.p)
          const free = walkers.filter((w) => w.on && !w.real), other = free.length ? luck.pick(free) : null, was = { ...rival.p }
          Object.assign(beat, { round: 1, next: 4.5, stop: 0, told: false, near: null, t: 0, sneezed: false, sneeze: 26 - 8 * rule.ease, bad: 0 })
          if (other) {
            rival.put(other.o.p)
            other.o.put(was)
            const { shade, slot } = walkers[4]
            Object.assign(walkers[4], { shade: other.shade, slot: other.slot })
            Object.assign(other, { shade, slot })
          }
          since = Math.min(since, rule.patience - 34)
          c.tell([['rival', T.ribbon.found], ['hero', T.ribbon.how], ['rival', T.ribbon.learn]], { urgent: true })
          return false
        }
        if (best.real) {
          c.tell([['rival', T.ribbon.only]], { urgent: true })
          return true
        }
        best.on = false
        // They leave, offended: one parasol less to look at.
        const gone = best.o
        gone.stop()
        gone.face(c.h)
        gone.gesture('non')
        st.after(1.3, () => gone.follow(land.route(gone.p, luck.pick(havens)), 2.6))
        beat.bad++
        wrong()
        c.remark(luck.chance?.(0.5) ? 'passant' : 'passante', T.passers, { every: 0, urgent: true })
        return false
      },
      stop() {
        for (const w of walkers) if (!w.real) { w.on = false; st.after(3 + w.i * 0.2, () => w.o.clear()) }
      },
      target: () => c.aim('square', beat.hint > 0 ? rival.p : square),
    },
    // Four: over your head. Where they land is drawn on the ground.
    {
      name: 'jumper',
      key: () => (rival.airborne ? 'flies' : 'jumps'),
      start() { beat = { t: 0, jumps: 0, wait: 1, land: null }; run.go(10.6) },
      update() {
        if (rival.airborne) {
          mark.move(beat.land)
          // Caught in the air by somebody who jumps too. Otherwise, at the landing.
          if (Math.hypot(far(), c.h.y - rival.p.y) < 2.6 && beat.up > 0.4 && !c.h.grounded) {
            c.tell([['rival', T.ribbon.flight]], { urgent: true })
            memo.flying = true
            return true
          }
          beat.up += dt
          return false
        }
        if (beat.landed) {
          beat.landed = false
          // The first landing is a lie: they bounce.
          if (beat.jumps === 1 && !beat.again) {
            beat.again = true
            fx.dust.spray(rival.p, { count: 24, speed: 6 })
            c.tell([['rival', T.ribbon.bounce]], { urgent: true })
            spring(rival.p, 11)
            return false
          }
          fx.dust.spray(rival.p, { count: 34, speed: 6 })
          fx.rings.ring(rival.p, 5, coral, 0.6)
          if (far() < 2.7 && level(rival.p)) return true
          if (c.remark('rival', T.over, { every: 0, urgent: true })) wrong()
        }
        const tired = beat.jumps > rule.turns || (beat.t += dt) > 21 - 4 * rule.ease
        if ((beat.jumps || tired) && reached(1.7)) return true
        fleeing(tired ? 6 : 10.4)
        beat.wait -= dt
        if (!tired && beat.wait <= 0 && far() < 8) {
          beat.jumps++
          beat.wait = 2.4
          c.tell([['rival', c.fresh(T.ribbon.stay)]], { urgent: true })
          spring(c.h, 9.5)
        }
        return false
      },
    },
    // Five: no trick at all, which is the hardest one to believe. And then a cat.
    {
      name: 'offer',
      key: () => (!cat ? (beat.taken ? 'taken' : 'offer') : cat.look > 0 ? 'looks' : cat.sleepy ? 'asleep' : 'prowl'),
      target: () => (cat ? { ...c.aim('offer', cat.p), name: c.fill('{chat}') } : null),
      start() {
        const q = land.next(c.h, 14, 26, { luck, room: 3 })
        beat = { t: 0, ready: false, shy: 0 }
        rival.follow(land.route(rival.p, q), 9, () => (beat.ready = true))
      },
      update() {
        if (cat) return prowl()
        if (rival.busy) return false
        beat.ready = true
        rival.face(c.h)
        if (far() < 22) beat.t += dt
        if (beat.t > 0.2 && !beat.said) {
          beat.said = true
          rival.gesture('donne')
          c.tell([['rival', T.ribbon.offer]], { urgent: true })
        }
        if (beat.t > 7 && !beat.doubt) {
          beat.doubt = true
          rival.gesture('donne')
          c.tell([['rival', T.ribbon.doubt]])
        }
        // Somebody who charges scares them, twice at most.
        if (far() < 4.6 && c.h.pace > 7.5 && beat.shy < 2 - (rule.ease > 0)) {
          beat.shy++
          wrong()
          const q = land.next(rival.p, 7, 13, { luck, avoid: [c.h], room: 2 })
          rival.leap(q, { height: 1.6 })
          beat.said = false
          beat.t = 0
          c.tell([['rival', T.ribbon.leave]], { urgent: true })
          return false
        }
        // Taken at last. The trap was real, and nobody had set it.
        if (!beat.taken && far() < 2.4 && level(rival.p)) {
          beat.taken = 0.001
          c.tell([['hero', T.ribbon.trap], ['rival', T.ribbon.none]], { urgent: true })
        }
        if (beat.taken && ((beat.taken += dt) > 9 || (beat.taken > 2 && !c.talking && (beat.taken += dt * 3) > 6))) pounce()
        return false
      },
    },
  ]
  function next() {
    acts[act]?.stop?.()
    act++
    since = 0
    warned = false
    mark.show(false)
    acts[act]?.start()
  }
  function touch() {
    memo.pieces++
    touched = 1.5
    burst(rival.p, 90)
    burst(c.h, 30, gold)
    fx.rings.ring(rival.p, 6, silk)
    st.bell(392 + memo.pieces * 65)
    people.cheer(1)
    mine.show(true)
    rival.stop()
    if (act === 4) return finish()
    const spoke = act === 2 || (act === 3 && memo.flying) || (act === 0 && memo.stood)
    c.tell([['rival', T.pieces[act]]], { urgent: !spoke })
    // A leap out of reach, then the next idea.
    acts[act].stop?.()
    const q = land.next(rival.p, 22, 36, { luck, avoid: [c.h], room: 2 })
    rival.leap(q, { height: 6, seconds: 1.8 })
    st.after(2, next)
  }
  function finish() {
    over = 1
    acts[act].stop?.()
    const near = c.look(rival.p, { toward: c.h, back: 4.4, up: 1.7, side: 0.8, seconds: 5.8, fov: 42, start: () => c.tell([['hero', T.ribbon.both], ['rival', T.ribbon.once]], { urgent: true }) })
    st.film([near, {
      ...c.look(gate, { toward: c.start, back: 7.5, up: 2.4, aim: 1.7, seconds: 4.4, fov: 46 }),
      start() {
        tied = true
        band.reset()
        mine.show(false)
        people.cheer(1)
        lady.put(side(2.9, 1.2))
        rival.put(side(-2.9, 1.2))
        rival.face(gate)
        burst(gate, 80, gold)
        c.tell([['meme', T.ribbon.knots]], { urgent: true })
      },
    }], () => (over = 2))
  }
  function go() {
    if (playing) return
    playing = true
    tied = false
    next()
  }
  const steal = () => {
    tied = false
    band.reset()
    burst(gate, 70)
    rival.follow(land.route(rival.p, havens[0]), 9)
    c.tell([['rival', T.ribbon.air]], { urgent: true })
    people.cheer(1)
  }
  c.carry(rival)
  lady.face(gate)
  st.film(c.tries ? [{ ...c.look(gate, { toward: c.start, back: 6.5, up: 2.1, seconds: 3.2 }), start() { steal(); c.tell([['rival', T.ribbon.again]], { urgent: true }) } }] : [
    { ...c.look(gate, { toward: c.start, back: 8, up: 2.6, aim: 1.8, seconds: 3.2 }), start: () => c.tell([['meme', T.ribbon.safe]], { urgent: true }) },
    { ...c.look(rival.p, { toward: c.start, back: 4, up: 1.6, seconds: 2, fov: 38 }), start: () => { rival.put(side(0, 0.6)); burst(gate, 40); c.tell([['hero', T.ribbon.put]], { urgent: true }) } },
    { ...c.look(gate, { toward: c.start, back: 7, up: 3.2, seconds: 2.4, fov: 56 }), start: steal },
    { ...c.look(gate, { toward: havens[0], back: 5, up: 2, seconds: 3, fov: 50 }), start: () => c.tell([['rival', T.ribbon.eight]], { urgent: true }) },
  ], go)

  function dress(now) {
    const loose = pulled = Math.max(0, pulled - dt)
    if (tied) band.tie(eye(-1), eye(1), now)
    else band.follow(cat && !over ? { x: cat.p.x, y: cat.p.y + 0.55, z: cat.p.z } : hand(rival.p, rival.yaw), dt, now, 0.14 + loose)
    if (cat) fur.on(0, cat.p, cat.yaw)
    if (memo.pieces && !over) mine.follow(hand(c.h, c.h.yaw), dt, now, 0.07)
    if (act === 1 && !over) {
      capes.on(0, rival.p, rival.yaw)
      for (const d of decoys) d.free ? capes.on(1 + d.i, d.o.p, d.o.yaw) : capes.off(1 + d.i)
      band.show(false)
    } else {
      if (act >= 1 && decoys.length) for (let i = 0; i < 3; i++) capes.off(i)
      band.show(act !== 2 || !walkers.length || !walkers.some((w) => w.on) || tied)
    }
    for (const w of walkers) w.on && act === 2 ? shades[w.shade].on(w.slot, w.o.p, w.o.yaw + 0.3 * Math.sin(now * 2 + w.i), { roll: 0.05 * Math.sin(now * 3 + w.i) }) : shades[w.shade].off(w.slot)
  }

  return {
    update(delta, now, keys = {}) {
      dt = delta
      input = keys
      time = now
      const film = c.update(dt, now, input)
      mark.update(dt, now)
      dress(now)
      if (film) return film
      if (over === 2) return c.win()
      if (over || !playing) return c.out({})
      touched = Math.max(0, touched - dt)
      since += dt
      const left = rule.patience - since
      if (left < 20 && !warned) {
        warned = true
        c.tell([['rival', act < 2 ? T.ribbon.time : T.ribbon.hurry]])
      }
      if (left <= 0) return c.lose()
      const a = acts[act], waits = memo.pieces > act
      if (!waits && a.update()) touch()
      if (over || st.filming) return c.out({})
      const show = act !== 1 && act !== 2 && !waits, fog = rule.blind && !cat && far() > rule.blind && !waits
      light.show(show && !fog)
      light.move(cat?.p ?? rival.p)
      light.tint(cat && !(cat.look > 0) ? teal : coral)
      mark.show(act === 3 && rival.airborne)
      if (c.idle > 6) c.remark('rival', T.slow, { every: 16 })
      // In the fog there is only a direction, refreshed now and then.
      if (fog && !(beat.heard > now)) {
        beat.heard = now + 3.5
        beat.echo = { ...rival.p }
      }
      const target = waits ? c.aim('band', rival.p) : a.target?.() ?? (act === 1 ? c.aim(a.name, beat.voice ?? decoys[0].o.p) : fog ? c.aim('steps', beat.echo) : c.aim(a.name, rival.p))
      memo.fog = (memo.fog ?? 0) + (fog ? dt : 0)
      return c.out({
        target,
        key: waits ? 'pieces' : left < 20 ? 'hurry' : a.key(),
        vars: { n: waits ? memo.pieces + (memo.pieces > 1 ? ' morceaux' : ' morceau') : Math.ceil(left) },
        meter: memo.pieces / 5, score: memo.pieces,
      })
    },
    clear: c.clear,
    get debug() { return { act, rival, decoys, walkers, beat, since } },
  }
}
