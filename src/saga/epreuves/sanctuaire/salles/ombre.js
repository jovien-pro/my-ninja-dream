import { T, bearer, groove, handLamp, hood, lampHook, outlines, paperScreen } from '../decor.js'
import { cast, fits, flame, likeness, screen, shadows, shuffle } from '../regles.js'
import { shade as text } from '../textes.js'

const pace = 0.62, home = { x: -3.15, z: 1.5 }, limit = { x: 2.7, near: -0.6, far: 3.2 }
const between = (v, a, b) => Math.max(a, Math.min(b, v))

export function ombre(k, short) {
  const { s } = k, luck = k.luck('ombre'), set = k.set(3.9)
  const first = shadows(luck, ['chapeau'], false), then = shadows(luck, short ? ['chapeau', 'moustache'] : ['chapeau', 'moustache', 'fleur'], true, first.face)
  let d = first, stage = 0, on = 1, turn = 0, still = 0, match = 0, asked = false, moved = 0, dim = 0, wasOn = true
  set.hard((b) => paperScreen(b, screen.w, screen.h, first.face), 0, 0, screen.z - 0.06)
  const crew = [first, then].map((deal, n) => {
    const group = n ? k.set(2.6) : set
    return deal.items.map((it) => {
      if (n) group.prop((b) => groove(b, it.to - it.from), (it.from + it.to) / 2, 0, it.z)
      return { it, g: group.hard((b) => bearer(b, it.name, it.y), it.x, 0, it.z), group }
    })
  })
  const flat = (name) => new T.ShapeGeometry(new T.Shape(outlines[name].map(([x, y]) => new T.Vector2(x, y))))
  const veils = then.items.map((it) => s.glow(flat(it.name), 0x18223a, 0.8, set.g))
  const goals = then.items.map(() => {
    const g = new T.Group(), m = s.glow(new T.BufferGeometry(), 0xe2402a, 1, g)
    set.g.add(g)
    return { g, m, k: 0 }
  })
  // The lamp hangs on its hook, then swings at the end of a pole.
  const hook = set.prop(lampHook, home.x, 0, home.z, 0.6), lamp = new T.Group(), light = set.prop(handLamp, 0, 0, 0, 0, lamp), cover = set.prop(hood, 0, 0.5, 0, 0, lamp)
  set.g.add(lamp)
  const halo = s.glow(new T.SphereGeometry(0.3, 16, 12), 0xffd68a, 0.13, lamp)
  const pole = s.glow(new T.CylinderGeometry(0.018, 0.028, 1, 7), 0x5a3a26, 1, k.floor)
  const eye = s.glow(new T.ConeGeometry(0.09, 0.18, 4), 0xffb347, 1, set.g)
  eye.rotation.x = Math.PI
  set.raise()
  const at = { ...home }, was = { ...home }
  const back = () => at.x < -2.3 && at.z > 0.9
  const post = k.post({
    on: hook, r: 1.6, label: text.take, when: () => !asked,
    use() {
      k.take({
        keep: true, near: true, turns: true, body: at, move: text.move,
        view: () => [k.W(0.5, 6.3, 3.3), k.W(0.5, -3, 1.5), 44, 0.6],
        get act() { return back() ? text.drop : stage ? text.cover : text.drop },
        tick(c, dt) {
          at.x = between(at.x + c.x * 2.3 * dt, -limit.x, limit.x)
          at.z = between(at.z - c.y * 2.3 * dt, limit.near, limit.far)
          if (c.x || c.y) k.idle()
          if (c.pressed && (back() || !stage) && at.out) k.drop()
          at.out ||= !back()
        },
        end() { at.out = false },
      })
      at.x = -2.1
      at.z = 1.9
    },
  })
  // The lamp is where the outlines were drawn from: only the bearers are left to move.
  const near = () => stage > 0 && Math.hypot(at.x - d.lamp.x, at.z - d.lamp.z) < 0.3
  const outline = (i) => {
    // The outline is drawn at the size the shadow must have.
    const it = d.items[i], o = goals[i]
    o.g.visible = !!it
    if (!it || o.k === it.goal.k) return
    o.k = it.goal.k
    const pts = outlines[it.name].map(([x, y]) => new T.Vector3(x * o.k, y * o.k, 0)), path = new T.CurvePath()
    pts.forEach((p, n) => path.add(new T.LineCurve3(p, pts[(n + 1) % pts.length])))
    o.m.geometry.dispose()
    o.m.geometry = new T.TubeGeometry(path, pts.length * 5, 0.022, 6, false)
    o.g.position.set(it.goal.x, it.goal.y, screen.z + 0.05)
  }
  const room = {
    kind: 'ombre', over: false, text: text.goal[0],
    get state() { return { d, stage, turn, on, match, at } },
    begin() {
      k.rule(text.rule)
      k.greet('ombre')
    },
    tick(dt) {
      const team = crew[stage], held = !!k.grab
      if (!held) {
        at.x += (home.x + 0.42 - at.x) * (1 - Math.exp(-dt * 8))
        at.z += (home.z + 0.3 - at.z) * (1 - Math.exp(-dt * 8))
      }
      still = Math.hypot(at.x - was.x, at.z - was.z) < 0.004 ? still + dt : 0
      was.x = at.x
      was.z = at.z
      // A short tap covers it long enough to pass a turn.
      dim = k.command.pressed ? 0.24 : Math.max(k.command.held ? 0.01 : 0, dim - dt)
      const hidden = (stage && held && !back() && dim > 0) || k.flooded(at)
      on += ((hidden ? 0 : 1) - on) * (1 - Math.exp(-dt * 18))
      const lit = on > 0.5
      lamp.position.set(at.x, flame + 0.04 * Math.sin(s.time * 2.4), at.z)
      cover.position.y = 0.5 * on
      cover.visible = on < 0.9
      halo.visible = lit
      halo.scale.setScalar(1 + 0.06 * Math.sin(s.time * 13))
      light.rotation.z = 0.06 * Math.sin(s.time * 2)
      pole.visible = held
      if (held) {
        const me = k.me, a = new T.Vector3(me.x, 1.15, me.z), b = new T.Vector3(at.x, flame + 0.3, at.z), v = b.clone().sub(a)
        pole.position.copy(a).addScaledVector(v, 0.5)
        pole.scale.y = v.length()
        pole.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP, v.normalize())
      }
      // Whoever has its turn walks while nobody can see it.
      const walker = team[turn % team.length], walks = !!stage && held && !lit && !asked
      if (walks) {
        moved += dt
        k.idle()
        if (moved > 0.2) {
          shuffle(walker.it, pace * dt)
          if (Math.floor(moved * 4) !== Math.floor((moved - dt) * 4)) s.string(180 + 30 * (Math.floor(moved * 4) % 2))
        }
      }
      if (stage && lit && !wasOn && moved > 0.05) {
        if (moved > 0.9) k.door.mutter('marche')
        turn = (turn + 1) % team.length
        moved = 0
      }
      wasOn = lit
      team.forEach(({ it, g }, i) => {
        const goes = walks && i === turn % team.length
        g.position.set(it.x, goes ? 0.06 * Math.abs(Math.sin(s.time * 12)) : 0, it.z)
        g.rotation.z = goes ? 0.09 * Math.sin(s.time * 12) : 0
        g.rotation.y = goes ? it.way * 0.9 : 0
      })
      eye.visible = !!stage && !asked && lit
      const next = team[turn % team.length].it
      eye.position.set(next.x, next.y + 0.55 + 0.05 * Math.sin(s.time * 5), next.z)
      const seen = d.items.map((it) => {
        const c = lit && at.z > it.z + 0.45 ? cast(at, it) : null
        return { c, ok: !!c && fits(c, it.goal), like: c ? likeness(c, it.goal) : 0 }
      })
      veils.forEach((m, i) => {
        const c = seen[i]?.c
        m.visible = !!c && Math.abs(c.x) < screen.w / 2 + 0.2 && c.k < 5
        if (c) {
          m.position.set(c.x, c.y, screen.z + 0.035 + 0.002 * i)
          m.scale.setScalar(c.k)
        }
        outline(i)
        const o = goals[i], ok = seen[i]?.ok
        o.m.material.color.set(ok ? 0x2fae86 : 0xe2402a)
        // In the mist the outlines only show while the lamp stands still.
        if (k.sky.close && still < 0.5) {
          o.g.visible = false
          k.run.blind = 1
        }
        o.g.scale.setScalar(ok ? 1 : 1 + 0.02 * Math.sin(s.time * 6))
      })
      const all = held && seen.every((q) => q.ok)
      match = all ? match + dt : 0
      room.gauge = asked ? null : { name: text.gauge, value: Math.min(...seen.map((q) => q.like)), tone: all ? 'ok' : '' }
      if (match > 0.8 && !asked) {
        k.step()
        s.good()
        s.burst(k.W(d.items[0].goal.x, screen.z + 0.3, 1))
        if (!stage) return second()
        asked = true
        k.drop()
        s.cam(k.W(0.4, 4.6, 2.6), k.W(0.2, -4, 1.7), 40, 0.8)
        k.ask({ who: k.door.name, text: text.how, options: text.looks.map((o) => o.say) }, 0, (i) => {
          k.run.look = i
          if (text.looks[i].rude) {
            k.run.hurt = text.looks[i].about
            k.hit('rude')
          }
          k.door.tell(text.looks[i].reply, text.looks[i].mood, true)
          s.later(2.6, () => {
            s.free()
            room.over = true
          })
        })
      }
      room.text = text.goal[stage]
      k.board(text.title, [
        { text: room.text, tone: 'now' }, ...d.items.map((it, i) => ({ text: text.state(it.name, seen[i].c, it.goal, seen[i].ok), tone: seen[i].ok ? 'ok' : '' })),
        { text: stage ? text.next(next.name) : text.near, tone: 'dim' },
      ])
    },
    undo() {
      if (asked) return false
      if (!stage || !k.grab) {
        at.x = between(at.x + (at.x > 0 ? -1.1 : 1.1), -limit.x, limit.x)
        return !!k.grab
      }
      const it = d.items[turn % d.items.length], x = it.x
      it.x = between(it.x + (it.x > it.spot ? -0.5 : 0.5), it.from, it.to)
      return it.x !== x
    },
    advice() {
      if (asked) return ''
      if (!k.grab) return text.first
      const it = d.items.find((q) => !fits(cast(at, q), q.goal))
      if (!it) return ''
      return near() ? text.walk(it.name, it.spot < it.x) : text.advice(d.lamp.x - at.x, d.lamp.z - at.z)
    },
    eye() {
      if (asked) return null
      if (!k.grab) return hook.position
      const it = near() && d.items.find((q) => !fits(cast(at, q), q.goal))
      return it ? { x: it.spot, z: it.z } : d.lamp
    },
    hint() {
      if (asked || room.over) return null
      if (!k.grab) return k.reach(post, 'lamp' + stage, 2)
      const dx = d.lamp.x - at.x, dz = d.lamp.z - at.z, far = Math.hypot(dx, dz)
      if (far > (still ? 0.13 : 0.05)) return { stick: { x: between(dx * 2.5, -1, 1), y: between(-dz * 2.5, -1, 1) }, key: 'lamp' + stage, think: k.muse('lamp' + stage, 6) + 0.4 }
      if (!stage || d.items.every((q) => Math.abs(q.spot - q.x) < 0.08)) return null
      const it = d.items[turn % d.items.length]
      if (Math.abs(it.spot - it.x) < 0.06) return moved ? { hold: false, key: 'stop' + turn } : { press: true, key: 'pass' + turn }
      return { hold: true, key: 'walk' + turn, think: on > 0.5 ? 2 : 0 }
    },
    clear() { post.clear() },
    sink() {
      set.sink()
      crew[1][0].group.sink()
    },
  }
  function second() {
    stage = 1
    match = 0
    d = then
    crew[0].forEach(({ g }) => s.tween(1, (t) => (g.position.y = -2.4 * t), () => (g.visible = false)))
    crew[1][0].group.raise(1.4)
    k.door.say('colle', { now: true })
    k.door.say('noirci')
    k.rule(text.darkRule)
  }
  return room
}
