import { T, column, eyeEgg, eyeball, lampHouse, lensStand, lid, mirrorFoot, mirrorHead, deep } from '../decor.js'
import { aim, mirrors, node, ray } from '../regles.js'
import { light as text } from '../textes.js'

const high = 1.15

export function lumiere(k, short) {
  const { s } = k, luck = k.luck('lumiere'), set = k.set(2.4)
  const count = short ? 3 : 4
  const deals = [mirrors(luck, { need: short ? 2 : 3, count }), mirrors(luck, { need: short ? 2 : 3, count, eye: true })]
  let l = deals[0], turns = [...l.turns], lit = 0, step = 'aim', knocks = 0, dark = false, moving = 0, last = null, open = 0, cool = 0, side = 1, trace = ray(l, turns), plan = null
  const put = (draw, p, turn = 0) => set.hard(draw, p.x, 0, p.z, turn)
  const lamp = put(lampHouse, node(l.source.at), (-l.source.way * Math.PI) / 4)
  const feet = l.mirrors.map((m, i) => put((b) => mirrorFoot(b, i), node(m)))
  const heads = feet.map((g) => set.prop(mirrorHead, 0, 0, 0, 0, g)), angle = turns.map((t) => (-t * Math.PI) / 8)
  const stand = put(lensStand, node(l.lens))
  const glass = s.glow(new T.IcosahedronGeometry(0.2, 2), 0x8fd4dc, 0.72, stand)
  glass.position.y = high
  const cols = l.pillars.map((p, i) => put((b) => column(b, i), node(p)))
  const later = k.set(2.4), egg = later.hard(eyeEgg), ball = later.prop((b) => eyeball(b, 0.4), 0, 1.1, 0, 0, egg)
  const lids = [0, 1].map((i) => later.prop((b) => lid(b, 0.44, deep, i ? 0 : 5), 0, 1.1, 0, 0, egg))
  lids[1].rotation.x = Math.PI
  const beams = Array.from({ length: 12 }, () => [[0.028, 1], [0.1, 0.22]].map(([w, o]) => {
    const m = s.glow(new T.BoxGeometry(w, w, 1), 0xffffff, o === 1 ? 0.96 : o, set.g)
    m.material.color.setRGB(o === 1 ? 4.2 : 3, o === 1 ? 3.2 : 1.9, o === 1 ? 1.5 : 0.5)
    m.material.depthWrite = false
    return m
  }))
  set.raise()

  const posts = l.mirrors.map((_, i) => k.post({
    on: feet[i], r: 1.25, label: text.take(i + 1), when: () => (step === 'aim' || step === 'eye') && !moving,
    use() {
      k.take({
        i, view: [k.D(0, 14.1, 9.6), k.D(0, 6.9, 0.4), 47, 0.5], move: text.turn, act: text.drop,
        tick(c, dt) {
          cool -= dt
          if ((c.pulse === 'left' || c.pulse === 'right') && cool <= 0) notch(i, c.pulse === 'right' ? 1 : -1)
        },
      })
    },
  }))
  function notch(i, by) {
    cool = 0.2
    last = { i, by }
    turns = turns.map((t, n) => (n === i ? (t + by + 8) % 8 : t))
    angle[i] -= (by * Math.PI) / 8
    s.string(520 + 40 * turns[i])
    plan = null
  }
  function deal(next) {
    // Everything slides to a new place, and she turns the mirrors herself.
    l = next
    turns = [...l.turns]
    plan = null
    moving = 1.8
    const from = [...feet, lamp, stand, ...cols].map((g) => g.position.clone())
    const to = [...l.mirrors, l.source.at, l.lens, ...l.pillars].map(node), turn = angle.slice()
    k.rumble(1.6)
    s.tween(1.7, (t) => {
      const e = t * t * (3 - 2 * t)
      ;[...feet, lamp, stand, ...cols].forEach((g, i) => {
        g.position.x = from[i].x + (to[i].x - from[i].x) * e
        g.position.z = from[i].z + (to[i].z - from[i].z) * e
      })
      lamp.rotation.y = (-l.source.way * Math.PI) / 4
      turns.forEach((v, i) => (angle[i] = turn[i] + ((-v * Math.PI) / 8 - turn[i]) * e))
    })
    const p = node(l.eye)
    egg.position.set(p.x, 0, p.z)
    later.raise(1.6)
  }
  const draw = (pts) => {
    const me = k.me
    beams.forEach((pair, i) => {
      let a = pts[i], b = pts[i + 1], show = !!b && !moving
      if (show && k.sky.close) {
        // In the mist, light is only seen near the eyes that look for it.
        const dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz), t = ((me.x - a.x) * dx + (me.z - a.z) * dz) / (n * n), h = Math.hypot(a.x + dx * t - me.x, a.z + dz * t - me.z), w = h < k.sky.close ? Math.sqrt(k.sky.close ** 2 - h * h) / n : -1
        const t0 = Math.max(0, t - w), t1 = Math.min(1, t + w)
        show = w > 0 && t1 > t0
        if (show) [a, b] = [{ x: a.x + dx * t0, z: a.z + dz * t0 }, { x: a.x + dx * t1, z: a.z + dz * t1 }]
      }
      for (const m of pair) {
        m.visible = show
        if (!show) continue
        m.position.set((a.x + b.x) / 2, high, (a.z + b.z) / 2)
        m.scale.z = Math.max(0.01, Math.hypot(b.x - a.x, b.z - a.z))
        m.rotation.y = Math.atan2(b.x - a.x, b.z - a.z)
      }
    })
  }
  // The last stretch of light: that is where one knocks with a shadow.
  const crossing = () => {
    const pts = ray(l, turns).points, [a, b] = pts.slice(-2), n = Math.hypot(b.x - a.x, b.z - a.z), t = Math.max(0.45, 1 - 1.3 / n)
    return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, u: (b.z - a.z) / n, w: -(b.x - a.x) / n }
  }
  const room = {
    kind: 'lumiere', over: false, text: text.goal, set,
    get state() { return { l, turns, step, end: trace.end, knocks } },
    begin() {
      k.rule(text.rule)
      k.greet('lumiere')
    },
    tick(dt) {
      moving = Math.max(0, moving - dt)
      open = Math.max(0, open - dt)
      heads.forEach((g, i) => (g.rotation.y += (angle[i] - g.rotation.y) * (1 - Math.exp(-dt * 16))))
      trace = ray(l, turns, moving ? null : k.me)
      if (trace.end === 'eye' && open <= 0 && !moving) {
        open = 2.8
        k.run.eye = (k.run.eye ?? 0) + 1
        k.hit('eye', 'oeil')
        s.burst(k.W(egg.position.x, egg.position.z, 0.4))
        if (last) s.later(0.5, () => notch(last.i, -last.by))
      }
      ball.rotation.y = Math.atan2(k.me.x - egg.position.x, k.me.z - egg.position.z)
      lids[0].rotation.y = lids[1].rotation.y = ball.rotation.y
      const gap = Math.min(1, open * 2)
      lids[0].rotation.order = lids[1].rotation.order = 'YXZ'
      lids[0].rotation.x += (-0.9 * gap - lids[0].rotation.x) * (1 - Math.exp(-dt * 14))
      lids[1].rotation.x += (Math.PI + 0.5 * gap - lids[1].rotation.x) * (1 - Math.exp(-dt * 14))
      draw(trace.points)
      const hit = trace.end === 'lens' && !moving
      lit = hit ? lit + dt : 0
      const glow = hit ? 1 : 0.2
      glass.material.color.setRGB(0.5 + 3 * glow, 0.75 + 2.2 * glow, 0.8 + 0.7 * glow)
      glass.rotation.y += dt * (hit ? 2 : 0.3)
      if (step === 'aim' && lit > 0.7) {
        k.step()
        s.good()
        s.burst(k.W(stand.position.x, stand.position.z, 0.5))
        if (k.grab) k.drop()
        if (short) return next()
        step = 'knock'
        room.text = text.knock
        k.rule(text.knockRule)
        k.door.say('ombreToc')
      } else if (step === 'knock') {
        if (trace.end === 'body') dark = true
        else if (dark && hit) {
          dark = false
          knocks++
          s.bell(294)
          s.string(98)
          s.ui.speak(text.lens, text.toc.slice(0, knocks).join(' '), 1.2)
          if (knocks === 3) {
            step = 'who'
            k.step()
            // The third knock is heard before she answers it.
            s.later(0.9, () => k.ask({ who: k.door.name, text: text.who, options: text.whoami.map((o) => o.say) }, 0, (i) => {
              k.door.tell(text.whoami[i].reply, 'doute', true)
              next(text.whoami[i].after)
            }))
          }
        }
      } else if (step === 'eye' && lit > 0.7) {
        k.step()
        s.good()
        if (k.grab) k.drop()
        room.over = true
      }
      k.board(text.title, step === 'knock' ? [{ text: text.knock, tone: 'now' }, { text: text.knocked(knocks), tone: knocks ? 'ok' : '' }]
        : [{ text: text.goal, tone: 'now' }, { text: text.see[trace.end], tone: trace.end === 'lens' ? 'ok' : trace.end === 'eye' ? 'bad' : '' }, ...(step === 'eye' ? [{ text: text.body, tone: 'dim' }] : [])])
    },
    undo() {
      const i = last?.i ?? 0
      const t = turns.map((v, n) => (n === i ? (v + 2) % 8 : v))
      if (step === 'knock' || step === 'who' || moving || ray(l, t).end === 'eye') return false
      notch(i, 1)
      notch(i, 1)
      return true
    },
    eye() {
      if (moving || step === 'who') return null
      const m = step === 'knock' ? null : (plan ??= aim(l, turns))?.[0]?.mirror
      return m === undefined ? null : m === null ? crossing() : node(l.mirrors[m])
    },
    advice() {
      if (step === 'knock') return text.cross
      const [first] = aim(l, turns) ?? []
      return first ? text.advice(first.mirror + 1, first.notches, first.step > 0) : text.still
    },
    hint() {
      if (moving || step === 'who') return null
      if (step === 'knock') {
        const q = crossing(), me = k.me, p = { x: q.x + q.u * side * 0.95, z: q.z + q.w * side * 0.95 }
        if (Math.hypot(me.x - p.x, me.z - p.z) < 0.35) side = -side
        return { go: k.W(p.x, p.z), r: 0.25, key: 'knock' }
      }
      plan ??= aim(l, turns)
      if (!plan?.length) {
        if (k.grab) return { press: true, key: 'let go' }
        for (const [x, z] of [[0, 3.9], [2.6, 3.4], [-2.6, 3.4], [3.9, 0.8], [-3.9, 0.8], [0, 0]]) if (ray(l, turns, { x, z }).end === 'lens') return { go: k.W(x, z), key: 'aside' + x + z }
        return null
      }
      const { mirror, step: by, notches } = plan[0], key = step + mirror + '/' + plan.length
      if (k.grab) return k.grab.i !== mirror ? { press: true, key: 'other' } : { stick: { x: by, y: 0 }, key: 'turn' + key, think: 2.5 }
      return k.reach(posts[mirror], key, plan.length > 2 ? 5 : 3)
    },
    clear() { posts.forEach((p) => p.clear()) },
    sink() {
      set.sink()
      later.sink()
    },
  }
  function next(after) {
    step = 'eye'
    lit = 0
    last = null
    room.text = text.goal
    deal(deals[1])
    k.rule(text.eyeRule)
    after ? k.door.tell(after, 'ruse') : k.door.say('oeilDort')
  }
  return room
}
