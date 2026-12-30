import { Batch } from '../../ruse/scene.js'
import { T, conch, echoParts, plate } from '../decor.js'
import { beat, duet, plates, pressed } from '../regles.js'
import { echo as text } from '../textes.js'

const horn = { x: 0, z: 0.5 }

// A translucent double: a body and four limbs that follow the way it moves.
export function ghost(s, parent, tone = 0x9fe6ff) {
  const g = new T.Group(), b = new Batch(), parts = []
  parent.add(g)
  const add = (draw, x, y, z) => {
    const hold = new T.Group()
    draw(b)
    const { geometry } = b.mesh(hold, s.mat), m = s.glow(geometry, tone, 0.5, g)
    m.position.set(x, y, z)
    m.material.depthWrite = true
    parts.push(m)
    return m
  }
  add(echoParts.body, 0, 0, 0)
  const limbs = [add(echoParts.leg, -0.1, 0.82, 0), add(echoParts.leg, 0.1, 0.82, 0), add(echoParts.arm, -0.24, 1.32, 0), add(echoParts.arm, 0.24, 1.32, 0)]
  let gait = 0, was = null
  return {
    g,
    show(v) { g.visible = v },
    step(dt, p, yaw) {
      const move = was ? Math.hypot(p.x - was.x, p.z - was.z) / Math.max(dt, 0.001) : 0
      was = { x: p.x, z: p.z }
      gait += dt * Math.min(12, move * 2.1)
      g.position.set(p.x, 0.04 + 0.03 * Math.sin(s.time * 3), p.z)
      g.rotation.y = yaw
      const swing = Math.min(1, move / 3)
      limbs.forEach((m, i) => (m.rotation.x = (i % 3 ? 1 : -1) * Math.sin(gait) * (i < 2 ? 0.75 : 0.6) * swing))
      parts.forEach((m) => (m.material.opacity = 0.42 + 0.1 * Math.sin(s.time * 5 + g.id)))
    },
  }
}

export function echo(k, short) {
  const { s } = k, luck = k.luck('echo'), set = k.set(1.6)
  const deals = [duet(luck, { bodies: 2, beats: short ? 1 : 3 }), duet(luck, { bodies: 3, beats: short ? 1 : 2 })]
  let d = deals[0], tapes = [], tape = null, clock = 0, tick0 = 0, index = 0, hold = 0, stage = 0, passes = 0, held = [], wait = 0, best = 0
  const slabs = plates.map((p, i) => set.prop((b) => plate(b, i), p.x, 0, p.z, 0))
  const shell = set.hard(conch, horn.x, 0, horn.z)
  const rings = plates.map((p) => {
    const m = s.glow(new T.RingGeometry(0.7, 0.8, 40), 0xffc442, 0.9, set.g)
    m.rotation.x = -Math.PI / 2
    m.position.set(p.x, 0.11, p.z)
    return m
  })
  const signs = plates.map((p, i) => k.sign(text.plates[i], { x: p.x, y: 0, z: p.z }, { parent: set.g, up: 0.62, size: 0.26 }))
  const ghosts = [0x8fe4ff, 0xffc9a0].map((c) => ghost(s, set.g, c))
  // Footprints show where each echo will walk.
  const prints = ghosts.map((_, n) => Array.from({ length: 16 }, () => {
    const m = s.glow(new T.CircleGeometry(0.07, 8), n ? 0xffc9a0 : 0x8fe4ff, 0.55, set.g)
    m.rotation.x = -Math.PI / 2
    m.visible = false
    return m
  }))
  set.raise()
  // The plate that is left to the living one, at this beat of this pass.
  const mine = () => d.parts[Math.min(d.order.length - 1, tapes.length === d.bodies - 1 ? index : Math.floor(clock / beat))][(passes - 1) % d.bodies]
  const room = {
    kind: 'echo', over: false, text: text.goal[0], running: false,
    get state() { return { d, index, stage, passes, tapes } },
    begin() {
      k.rule(text.rule)
      k.greet('echo')
    },
    tick(dt) {
      wait = Math.max(0, wait - dt)
      const me = k.me, cast = tapes.map((t) => t[Math.min(t.length - 1, Math.floor(clock * 30))])
      ghosts.forEach((g, i) => {
        g.show(!!cast[i] && !k.hidden(cast[i]))
        if (cast[i]) g.step(dt, room.running ? cast[i] : { x: horn.x + (i ? 0.7 : -0.7), z: horn.z - 0.5 }, room.running ? cast[i].yaw : Math.PI)
      })
      prints.forEach((list, i) => list.forEach((m, n) => {
        const t = tapes[i], q = t && t[Math.floor(((n + 0.5) / 16) * t.length)]
        m.visible = !!q && !k.hidden(q)
        if (q) m.position.set(q.x, 0.075 + 0.004 * i, q.z)
      }))
      held = []
      if (room.running) {
        clock += dt
        while (tape.length <= clock * 30) tape.push({ x: me.x, z: me.z, yaw: s.hero.yaw - s.yaw() - k.angle })
        if (Math.floor(clock / beat) !== tick0) {
          tick0 = Math.floor(clock / beat)
          if (tick0 < d.order.length) {
            s.bell(440)
            s.string(220)
          }
        }
        const bodies = [me, ...cast]
        held = plates.map((p, i) => !k.flooded(p) && pressed([i], bodies)[0] >= 0)
        const all = pressed(d.order[index], bodies)
        hold = all.every((n) => n >= 0) && new Set(all).size === all.length && !d.order[index].some((i) => k.flooded(plates[i])) ? hold + dt : 0
        if (hold > 0.35) {
          hold = 0
          index++
          best = Math.max(best, index)
          for (const i of d.order[index - 1]) s.burst(k.W(plates[i].x, plates[i].z, -0.4))
          s.string(440 + 90 * index)
          s.string(554 + 90 * index, 0.08)
        }
        if (index >= d.order.length) stop(true)
        else if (clock > d.seconds) stop(false)
      }
      const now = d.order[Math.min(index, d.order.length - 1)]
      rings.forEach((m, i) => {
        const wanted = now.includes(i)
        m.visible = !k.hidden(plates[i])
        m.material.opacity = held[i] ? 1 : wanted ? 0.65 + 0.3 * Math.sin(s.time * 5) : 0.12
        m.material.color.set(held[i] ? 0x5fe0b0 : 0xffc442)
        m.scale.setScalar(wanted ? 1 + 0.05 * Math.sin(s.time * 5) : 1)
        slabs[i].position.y += ((held[i] ? -0.045 : 0) - slabs[i].position.y) * (1 - Math.exp(-dt * 14))
        signs[i].show(!k.hidden(plates[i]))
      })
      shell.rotation.y = room.running ? 0.12 * Math.sin(s.time * 26) * Math.max(0, 1 - clock) : 0
      room.text = room.running ? text.running(Math.min(d.order.length, tick0 + 1), Math.ceil(d.seconds - clock)) : text.goal[stage]
      room.gauge = room.running ? { name: text.pass, value: clock / d.seconds, tone: '' } : null
      const names = (l) => l.map((i) => text.plates[i]).join(' + ')
      k.board(text.title, [
        { text: text.need(d.bodies), tone: 'now' }, ...d.order.map((l, i) => ({ text: text.beat(i + 1, k.sky.close && i !== Math.max(index, room.running ? tick0 : 0) ? '?' : names(l)), tone: i < index ? 'ok' : i === index ? 'now' : 'dim' })),
        { text: text.echoes(tapes.length, d.bodies - 1), tone: tapes.length === d.bodies - 1 ? 'ok' : '' }, { text: text.count(passes, d.bodies + 1), tone: passes > d.bodies ? 'bad' : 'dim' },
      ])
    },
    undo() {
      if (room.running || !tapes.length) return false
      tapes.pop()
      return true
    },
    advice() {
      const role = passes % d.bodies
      return text.advice(d.parts.map((p) => text.plates[p[role]]).join(', '))
    },
    eye: () => (wait || room.over ? null : room.running ? plates[mine()] : horn),
    hint() {
      if (wait || room.over) return null
      if (!room.running) return k.reach(post, 'horn' + stage + passes, () => k.muse('horn' + stage + passes, passes ? 3 : stage ? 6 : 11))
      const p = plates[mine()]
      return { go: k.W(p.x, p.z), r: 0.25, key: 'walk' + passes + mine() }
    },
    clear() { post.clear() },
    sink: () => set.sink(),
  }
  const post = k.post({
    on: horn, r: 1.2, when: () => !room.running && !wait, label: () => (tapes.length === d.bodies - 1 ? text.play : text.blow),
    use() {
      room.running = true
      passes++
      clock = tick0 = index = hold = 0
      tape = []
      k.idle()
      s.string(147)
      s.string(220, 0.1)
      s.string(294, 0.2)
      if (passes > d.bodies + 1) k.hit('pass', 'rate')
      else k.door.mutter('passe')
    },
  })
  function stop(won) {
    room.running = false
    clock = 0
    wait = 0.8
    if (!won) {
      const full = tapes.length === d.bodies - 1
      tapes = [...tapes, tape].slice(1 - d.bodies)
      index = 0
      s.string(294)
      s.string(196, 0.14)
      if (!full) k.step()
      return
    }
    k.step()
    s.good()
    if (stage) return (room.over = true)
    stage = 1
    d = deals[1]
    tapes = []
    passes = index = 0
    wait = 2.4
    k.door.say('duo', { now: true })
    k.door.say('trois')
    k.rule(text.threeRule)
  }
  return room
}
