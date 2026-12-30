import { T, basin, beam, bearer, candle, cog, compass, drum, gauge, outlines, pan, paperScreen, rug, scalePost, shaftRail, steps, table, wax } from './decor.js'
import { heart as deal, nudge, settled, snore, snoring, tune } from './regles.js'
import { ghost } from './salles/echo.js'
import { heart as text } from './textes.js'

const spots = [{ x: -3, z: 0.3 }, { x: 0, z: -2.5 }, { x: 3, z: 0.3 }], hub = 0.75
const top = 0.54

// One small model of a room on its table. Each returns update(value, goal, dt, done).
const models = {
  lumiere(s, put, g) {
    put(compass, 0, 0, 0)
    const ray = s.glow(new T.BoxGeometry(0.05, 0.05, 0.5), 0xffe08a, 1, g), lens = s.glow(new T.IcosahedronGeometry(0.1, 1), 0x8fd4dc, 1, g)
    ray.geometry.translate(0, 0, 0.25)
    ray.position.y = top + 0.14
    return (v, goal, done) => {
      ray.rotation.y = (v * Math.PI) / 4
      ray.material.color.setRGB(done ? 4 : 2.4, done ? 3 : 1.7, 0.7)
      lens.position.set(0.62 * Math.sin((goal * Math.PI) / 4), top + 0.14, 0.62 * Math.cos((goal * Math.PI) / 4))
    }
  },
  eau(s, put, g) {
    put((b) => basin(b, 0.42, 0.42), 0, top - 0.02, 0)
    put((b) => gauge(b, 5, 0.13), 0, top + 0.42, -0.4)
    const tide = s.glow(new T.CircleGeometry(0.37, 24), 0x2f9fae, 0.92, g), float = s.glow(new T.SphereGeometry(0.06, 12, 8), 0x35d0d8, 1, g), mark = s.glow(new T.BoxGeometry(0.34, 0.03, 0.05), 0xe2402a, 1, g)
    tide.rotation.x = -Math.PI / 2
    return (v, goal) => {
      tide.position.y = top + 0.14 + 0.045 * v
      float.position.set(0, top + 0.42 + 0.13 * v, -0.33)
      mark.position.set(0, top + 0.42 + 0.13 * goal, -0.36)
    }
  },
  poids(s, put, g) {
    const small = new T.Group()
    small.position.y = top
    small.scale.setScalar(0.52)
    g.add(small)
    put(scalePost, 0, 0, 0, small)
    const arm = put(beam, 0, 1.9, 0, small), pans = [-1, 1].map(() => put(pan, 0, 0, 0, small)), mark = s.glow(new T.ConeGeometry(0.06, 0.16, 4), 0xe2402a, 1, small)
    return (v, goal) => {
      const turn = (n) => (2 - n) * 0.24, a = turn(v)
      arm.rotation.z = a
      pans.forEach((p, i) => p.position.set((i ? 1 : -1) * 1.62 * Math.cos(a), 1.87 + (i ? 1 : -1) * 1.62 * Math.sin(a), 0))
      mark.position.set(-0.56 * Math.sin(turn(goal)), 2 + 0.56 * Math.cos(turn(goal)), -0.05)
      mark.rotation.z = turn(goal) + Math.PI
    }
  },
  echo(s, put, g) {
    put(steps, 0, 0, 0)
    const hold = new T.Group(), me = ghost(s, hold), ring = s.glow(new T.RingGeometry(0.17, 0.21, 28), 0xe2402a, 1, g)
    hold.scale.setScalar(0.5)
    hold.position.y = top + 0.06
    g.add(hold)
    ring.rotation.x = -Math.PI / 2
    ring.position.y = top + 0.085
    let was = 0
    return (v, goal, done, dt) => {
      const x = (v - 2) * 0.72
      me.step(dt, { x, z: 0 }, x > was + 0.002 ? Math.PI / 2 : x < was - 0.002 ? -Math.PI / 2 : 0)
      was = x
      ring.position.x = (goal - 2) * 0.36
    }
  },
  ombre(s, put, g) {
    const small = new T.Group()
    small.position.set(0, top, -0.2)
    g.add(small)
    put((b) => b.place(0, 0, 0, 0, () => paperScreen(b, 5.6, 3.5, 0), 0.22), 0, 0, -0.18, small)
    put((b) => b.place(0, 0, 0, 0, () => bearer(b, 'chapeau', 1.2), 0.42), 0, 0, 0.12, small)
    const shape = new T.ShapeGeometry(new T.Shape(outlines.chapeau.map(([x, y]) => new T.Vector2(x, y))))
    const goal = s.glow(shape, 0xe2402a, 1, small), veil = s.glow(shape.clone(), 0x18223a, 0.86, small), size = (n) => 0.24 + 0.11 * n
    goal.position.set(0, 0.6, -0.166)
    veil.position.set(0, 0.6, -0.15)
    return (v, want) => {
      goal.scale.setScalar(size(want) + 0.035)
      veil.scale.setScalar(size(v))
    }
  },
}

// The last phase. Three wheels, one shaft, one candle, then what she was guarding.
export function coeur(k) {
  const { s, door, run, tale } = k, luck = k.luck('coeur'), set = k.set(2.4), { core } = k.plan
  const deals = [deal(luck, core), deal(luck, core, true)]
  // stage: 0 awake, 1 asleep. won: seconds of rest after a success. noise: on tiptoe.
  let h = deals[0], v = [...h.start], shown = [...v], before = null, stage = 0, cool = 0, plan = null, clock = 0, won = 0, startled = 0, noise = 0, still = false, last = null, dull = 0, veil = null, wick = null, stir = 0, eyes = 0, ended = false
  const put = (draw, x, y, z, parent) => set.prop(draw, x, y, z, 0, parent)
  put(drum, 0, 0, hub)
  const gears = [put((b) => cog(b, 0.62, 16), 0, 0.38, hub), put((b) => cog(b, 0.36, 10), 0, 0.5, hub)]
  const tables = spots.map((p) => set.hard(table, p.x, 0, p.z))
  spots.forEach((p) => {
    const z = p.z - hub
    set.prop((b) => shaftRail(b, Math.hypot(p.x, z) - 1.55), p.x * 0.54, 0, hub + z * 0.54, Math.atan2(p.x, z))
  })
  const views = core.map((kind, i) => models[kind](s, (draw, x, y, z, parent = tables[i]) => set.prop(draw, x, y, z, 0, parent), tables[i]))
  const signs = tables.map((g) => k.sign('', { x: 0, y: 0, z: 0 }, { parent: g, up: 2.05, size: 0.34 }))
  // Her candle stands in front of the right pillar. With the sand, the hourglass is the candle.
  const light = k.set(2, s.root), foot = k.D(k.temper.sand ? -1.95 : 1.95, 1.25), long = run.wind === 'candle'
  light.g.position.set(foot.x, foot.y, foot.z)
  const stick = new T.Group(), body = light.prop((b) => wax(b), 0, 0, 0, 0, stick), flame = s.glow(new T.SphereGeometry(0.075, 12, 10), 0xffffff, 1, stick), aura = s.glow(new T.SphereGeometry(0.2, 14, 10), 0xffb54a, 0.24, stick)
  light.hard(candle)
  light.g.add(stick)
  stick.position.y = 0.7
  light.g.visible = !k.temper.sand
  const zed = k.sign(text.zed, k.D(1.5, 0.9, 0), { up: 3.4, size: 0.5 })
  zed.show(false)
  set.raise()
  // Each night that ended in the dark, she lights a longer candle, and denies it.
  run.nights = (run.nights ?? -1) + 1
  k.rate = 1 / ((k.temper.sand ? 110 : 165) + 40 * Math.min(2, run.nights) + (long ? 40 : 0))

  const names = core.map((kind) => text.names[kind]), cycle = snore.on + snore.off
  const quiet = () => stage === 1 && !startled && !snoring(clock)
  const posts = tables.map((g, i) => k.post({
    on: g, r: 1.5, label: text.take(names[i]), when: () => !won,
    use: () => k.take({
      i, view: [k.D(0, 12.7, 5.7), k.D(0, 4.5, 0.9), 46, 0.6], move: text.move, act: text.drop,
      tick(c, dt) {
        cool -= dt
        if ((c.pulse === 'left' || c.pulse === 'right') && cool <= 0 && !won) turn(i, c.pulse === 'right' ? 1 : -1)
      },
    }),
  }))
  function turn(i, by) {
    cool = 0.24
    k.idle()
    // It gives a little, and springs back: nothing to turn that way.
    const stuck = () => {
      shown[i] += 0.35 * by
      k.no(k.W(spots[i].x, spots[i].z), 98)
    }
    if (startled) return stuck()
    // A cough behind the curtain, and the wheel turns as if nothing had been heard.
    if (quiet() && k.hit('wake', 'sursaut')) {
      startled = 1.6
      clock = 0
      return k.speak({ who: 'T', text: door.line('rendort') })
    }
    const next = nudge(h, v, i, by)
    if (!next) return stuck()
    before = v
    v = next
    plan = null
    s.string(262 + 40 * v[i])
    s.string(196 + 30 * v[h.links[i].to], 0.09)
    if (!stage) door.mutter('lien', null, 12)
    if (settled(h, v)) win()
  }
  function win() {
    won = 9
    k.step()
    s.good()
    spots.forEach((p) => s.burst(k.W(p.x, p.z, 0.3)))
    if (k.grab) k.drop()
    if (stage) return s.later(1.2, finish)
    k.speak(tale.doze, true)
    s.later(3.4, () => {
      stage = 1
      h = deals[1]
      v = [...h.start]
      before = plan = null
      won = clock = 0
      k.cheer(0.2)
      door.sleepy = 1
      room.dozing = true
      k.rule(text.snoreRule)
      k.speak(tale.guide)
      k.rumble(1)
    })
  }
  // She slides aside. Behind her, a curtain with moons, and somebody very small.
  function finish() {
    ;[...posts, k.chat].forEach((p) => p.clear())
    ended = true
    room.dozing = false
    room.eye = room.advice = room.gauge = null
    room.text = ''
    k.board('', [])
    k.rate = 0
    door.sleepy = 0
    zed.show(false)
    set.sink()
    s.cam(k.D(1.3, 7.4, 2.3), k.D(-1, 0, 1.9), 50, 1)
    s.later(1.6, () => door.open(3, 3.4))
    k.scene(tale.slide(k.memo()), () => {
      s.free()
      k.cheer(1)
      k.rule(text.tiptoeRule)
      room.remind = text.tiptoeRule
      if (run.wind === 'rug') {
        const p = k.D(0, 3.3, 0.05), mat = k.set(0, s.root)
        mat.g.position.set(p.x, p.y, p.z)
        mat.g.rotation.y = s.yaw()
        mat.prop(rug)
        mat.g.visible = true
        s.string(392)
        s.string(523, 0.12)
        k.speak(tale.rug)
      }
      veil = k.post({ on: { x: 0, z: 0.6 }, r: 1.9, fixed: true, clean: true, label: text.curtain, use: reveal })
    })
  }
  function reveal() {
    veil.clear()
    veil = room.gauge = null
    room.calm = true
    room.text = ''
    k.board('', [])
    s.ui.show({ gauges: [] })
    // Between the player and the child, or beside the player who came too close.
    const me = k.local(s.hero, s.yaw()), z = me.z + 6.35
    s.cam(z > 1.7 ? k.D(0.3, Math.min(1.5, z - 0.8), 1.15) : k.D(me.x > 0 ? -0.95 : 0.95, 1.7, 1.3), k.D(0, -1.6, 0.6), 46, 1.2)
    s.bell(392)
    door.open(4, 2.4)
    light.g.visible = true
    run.known = 1
    k.scene([1.4, ...tale.curtain(k.memo()), () => s.cam(k.D(1.2, 5.6, 2), k.D(-1.2, -0.4, 1.7), 48, 1.6), ...tale.wick], () => {
      s.free()
      k.rule(text.wickRule)
      noise = dull = 0
      last = null
      wick = k.post({ on: { x: k.temper.sand ? -1.95 : 1.95, z: 1.25 }, r: 1.25, fixed: true, clean: true, label: text.wick, when: () => stir <= 0, use: blow })
      // The two of them go on talking. One may listen, or put out the light.
      k.scene(tale.end(k.memo()), null, true)
    })
  }
  // The last gesture is not a mechanism: one puts out the light of a house.
  function blow() {
    const m = k.memo(), early = k.untold > 0
    wick.clear()
    wick = room.gauge = null
    room.text = ''
    k.board('', [])
    s.ui.show({ gauges: [] })
    flame.visible = aura.visible = false
    s.string(196)
    s.string(147, 0.12)
    s.burst(k.D(k.temper.sand ? -1.95 : 1.95, 1.25, 1.7 * (long ? 1.35 : 1)))
    s.cam(k.D(1.2, 5.6, 2), k.D(-0.6, -0.4, 1.7), 48, 1.6)
    if (early) k.now(tale.early)
    k.follow([0.5, ...tale.dark(m), 0.6, tale.bye[run.hello] ?? tale.bye.none, 0.6], () => (room.over = true))
  }
  // Every step makes noise, and the noise needs a moment to settle. A rug helps.
  function tiptoe(dt) {
    const { x, z } = s.hero, pace = last ? Math.hypot(x - last.x, z - last.z) / dt : 0, me = k.local(s.hero, s.yaw()), front = me.z + 6.35
    last = { x, z }
    if ((!veil && !wick) || k.telling) return
    const soft = run.wind === 'rug' && Math.abs(me.x) < 1 && front > 0.9 && front < 5.7
    noise = Math.max(0, noise + dt * (pace > 0.3 ? 0.16 * Math.min(8, pace) * (soft ? 0.5 : 1) : -0.75))
    room.gauge = { name: text.noise, value: noise, tone: noise > 0.65 ? 'bad' : 'ok' }
    room.text = !wick ? text.curtainGoal : k.talking ? text.listenGoal : text.wickGoal
    k.board(text.title, [{ text: room.text, tone: 'now' }, { text: stir > 0 ? text.wake : noise > 0.65 ? text.loud : text.soft, tone: noise > 0.65 ? 'bad' : 'ok' }, ...(run.wind === 'rug' ? [{ text: text.rug, tone: soft ? 'ok' : 'dim' }] : [])])
    dull = pace > 0.3 ? 0 : dull + dt
    if (dull > 9 && (wick ? door.mutter('souffle') : door.child('viens'))) dull = 0
    // Once she is in bed nothing is counted any more, but she wakes up all the same.
    if (stir > 0 && (stir -= dt) <= 0) s.tween(0.6, (t) => (door.awake = door.awake * (1 - t) + eyes * t))
    if (noise < 1) return
    noise = 0.35
    if (veil) return k.hit('wake', 'chut')
    if (stir <= 0) eyes = door.awake
    stir = 2.6
    door.awake = 1
    s.bell(784)
    k.cut()
    door.say('chut', { now: true })
  }
  const room = {
    kind: 'coeur', over: false, text: text.goal[0], dozing: false, remind: '',
    get state() { return { h, v, stage, clock, noise, long, veil: !!veil, wick: !!wick } },
    begin() {
      k.rule(text.rule)
      if (!run.nights) k.speak([tale.heart, ...(long ? [tale.candle(k.memo())] : [])])
    },
    tick(dt) {
      if (won) won = Math.max(0.1, won - dt)
      if (ended) return tiptoe(dt)
      startled = Math.max(0, startled - dt)
      if (stage && !startled && !won) clock += dt
      const loud = stage === 1 && !startled && snoring(clock), left = loud ? snore.on - (clock % cycle) : 0
      if (stage) {
        door.sleepy = startled ? 0 : 1
        zed.show(loud)
        if (loud && clock % cycle < dt) {
          const n = Math.floor(clock / cycle) % 6
          s.string(73)
          s.string(65, 0.3)
          if (n === 2) door.mutter('ronfle', { age: run.visits < 3 ? 'douze' : 'treize' }, 0)
          if (n === 5) door.child('surveille')
        }
      }
      room.gauge = stage ? { name: text.snore, value: left / snore.on, tone: loud ? 'ok' : 'bad' } : null
      shown = shown.map((n, i) => {
        const size = h.dials[i].size, wheel = h.dials[i].kind === 'lumiere'
        let gap = v[i] - n
        if (wheel) gap = ((((gap + size / 2) % size) + size) % size) - size / 2
        return n + gap * (1 - Math.exp(-dt * 10))
      })
      views.forEach((draw, i) => {
        const { goal } = h.dials[i], far = k.hidden(spots[i])
        draw(shown[i], goal, v[i] === goal, dt)
        signs[i].set(far ? '?' : text.sign(v[i], goal))
      })
      const sum = shown.reduce((a, b) => a + b, 0)
      gears[0].rotation.y = sum * 0.4
      gears[1].rotation.y = -sum * 0.7
      body.scale.y = (0.12 + 0.95 * k.value) * (long ? 1.35 : 1)
      flame.position.y = aura.position.y = 1.02 * body.scale.y + 0.09
      flame.scale.set(1, 1.7 + 0.3 * Math.sin(s.time * 19), 1)
      flame.material.color.setRGB(4, 2.6, 0.9)
      const i = k.grab?.i ?? posts.indexOf(k.active), link = h.links[i]
      room.text = text.goal[stage]
      k.board(text.title, [
        ...names.map((name, n) => ({ text: text.row(name, k.hidden(spots[n]) ? null : v[n], h.dials[n].goal), tone: v[n] === h.dials[n].goal ? 'ok' : i === n ? 'now' : '' })),
        ...(link ? [{ text: text.effect(names[link.to], link.by), tone: 'now' }] : []),
        ...(stage ? [{ text: loud ? text.snoring : text.silent, tone: loud ? 'ok' : 'bad' }] : []),
      ])
    },
    undo() {
      if (!before || won) return false
      v = before
      before = plan = null
      return true
    },
    eye: () => (won || settled(h, v) ? null : spots[(plan ??= tune(h, v))[0].i]),
    advice() {
      const [g] = won ? [] : (plan ??= tune(h, v))
      return g ? text.advice(names[g.i], g.step > 0) : ''
    },
    hint() {
      if (ended) return !veil && !wick ? null : wick && k.talking && stir <= 0 && k.active === wick ? { go: s.hero, key: 'listen' } : stir > 0 || noise > 0.6 || (still && noise > 0.1) ? ((still = true), { go: s.hero, key: 'still' }) : ((still = false), k.reach(veil ?? wick, veil ? 'curtain' : 'wick', 1.5))
      if (won) return null
      plan ??= tune(h, v)
      const { i, step } = plan[0], key = stage + '/' + i
      if (k.grab && k.grab.i !== i) return { press: true, key: 'leave' + key }
      if (!k.grab) return k.reach(posts[i], key, () => k.muse('plan' + stage, 14) + 2)
      const hush = stage && (startled || !snoring(clock) || snore.on - (clock % cycle) < 0.5)
      return { stick: { x: hush ? 0 : step, y: 0 }, key: 'turn' + key + step, think: 3 }
    },
  }
  return room
}
