import { T, basin, chainPost, duck, gauge, gutter, handle, sluice, wheel } from '../decor.js'
import { afloat, basins, drip, gates, pour, room as space, route } from '../regles.js'
import { water as text } from '../textes.js'

const tall = 0.6, notch = 0.115
const spots = [{ x: 0, z: -2.75 }, { x: -3.05, z: 1.45 }, { x: 3.05, z: 1.45 }]

export function eau(k, short) {
  const { s } = k, luck = k.luck('eau'), set = k.set(2.6)
  const trick = luck.pick(['leak', 'siphon'])
  const games = [basins(luck, { steps: short ? 2 : 4 }), basins(luck, { steps: short ? 3 : 4, trick })]
  // The same three basins serve twice: the second deal keeps their sizes.
  for (let i = 0; String(games[1].caps) !== String(games[0].caps) && i < 400; i++) games[1] = basins(luck, { steps: short ? 3 : 4, trick })
  let w = games[0], v = [...w.start], shown = [...v], before = null, flow = null, poured = 0, stage = 0, pull = 0, plan = null, settle = 0, hop = 0
  const size = w.caps.map((c) => 0.52 + 0.05 * c)
  const bowls = spots.map((p, i) => set.hard((b) => basin(b, size[i], tall), p.x, 0, p.z))
  const rules = bowls.map((g, i) => set.prop((b) => gauge(b, w.caps[i], notch), 0, tall - 0.02, -size[i] * 0.98, 0, g))
  const tides = bowls.map((g, i) => {
    const m = s.glow(new T.CircleGeometry(size[i] * 0.91, 28), 0x2f9fae, 0.9, g)
    m.rotation.x = -Math.PI / 2
    const shine = s.glow(new T.RingGeometry(size[i] * 0.5, size[i] * 0.56, 28), 0xbff0ee, 0.5, m)
    shine.position.z = 0.004
    return m
  })
  // On each rule a float shows the level from afar, and a red mark the level she wants.
  const floats = rules.map((g) => {
    const m = s.glow(new T.SphereGeometry(0.075, 14, 10), 0x35d0d8, 1, g)
    m.position.z = 0.07
    return m
  })
  const mark = s.glow(new T.BoxGeometry(0.42, 0.035, 0.05), 0xe2402a, 1, rules[0])
  const signs = bowls.map((g) => k.sign('', { x: 0, y: 0, z: 0 }, { parent: g, up: 1.95, size: 0.34 }))
  const pipes = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => {
    const p = spots[a], q = spots[b], dx = q.x - p.x, dz = q.z - p.z, n = Math.hypot(dx, dz), l = n - size[a] - size[b], t = (size[a] + l / 2) / n
    return set.prop((m) => gutter(m, l), p.x + dx * t, 0, p.z + dz * t, Math.atan2(dx, dz))
  })
  const taps = gates.map(([a, b]) => {
    const p = spots[a], q = spots[b], n = Math.hypot(q.x - p.x, q.z - p.z), d = size[a] + 0.32, u = (q.x - p.x) / n, z = (q.z - p.z) / n
    const g = set.prop(sluice, p.x + u * d, 0, p.z + z * d, Math.atan2(u, z))
    return { g, wheel: set.prop(wheel, 0, 0.62, 0.08, 0, g), turn: 0 }
  })
  const bubbles = Array.from({ length: 9 }, () => s.glow(new T.SphereGeometry(0.075, 10, 8), 0x6fd8dc, 0.9, set.g))
  const pet = set.prop(duck), chain = set.hard(chainPost, 4.05, 0, -1.7, -1.1), grip = set.prop(handle, 0, 1.98, 0.24, 0, chain)
  // The crack or the siphon only exist from the second half on.
  const drops = Array.from({ length: 5 }, () => s.glow(new T.SphereGeometry(0.03, 8, 6), 0x8fe4e6, 0.95, set.g))
  const arch = s.glow(new T.BufferGeometry(), 0xb98746, 1, set.g)
  set.raise()

  const free = () => !flow && !hop && !settle, most = () => route(w, w.start).length + 4
  const posts = [
    ...gates.map((gate, i) => k.post({
      on: taps[i].g, r: 1.2, when: free,
      label: () => (!v[gate[0]] ? text.empty(gate[0]) : !space(w, v, gate) ? text.full(gate[1]) : text.pour(gate[0], gate[1])),
      use() {
        // The wheel gives a little, and comes back.
        if (!space(w, v, gate)) {
          taps[i].wheel.rotation.z += 0.7
          return k.no(k.W(taps[i].g.position.x, taps[i].g.position.z))
        }
        start(i)
      },
    })),
    // One pull at a time, and only when there is something to pour back.
    k.post({ on: chain, r: 1.3, when: () => free() && !pull && poured > 0, label: text.chain, use: flush }),
  ]
  function start(i) {
    const gate = gates[i], litres = space(w, v, gate)
    before = [...v]
    flow = { gate, i, t: 0, seconds: 0.7 + 0.13 * litres, from: [...v], to: pour(w, v, gate) }
    taps[i].turn += Math.PI
    s.string(330)
    k.idle()
    if (++poured > most()) k.hit('spill', 'gaspille')
    else if (poured % 3 === 1) k.door.mutter('verse')
  }
  function flush() {
    pull = 1
    v = [...w.start]
    before = plan = null
    poured = 0
    for (let i = 0; i < 9; i++) s.later(i * 0.1, () => s.string(420 - 34 * i))
    k.hit('chain', 'chasse')
  }
  function land() {
    // What the crack or the siphon does after every gesture, seen by everybody.
    const next = drip(w, v)
    if (String(next) !== String(v)) {
      s.string(660)
      s.string(495, 0.12)
    }
    v = next
    plan = null
    if (afloat(w, v)) {
      settle = 1.6
      s.later(0.5, () => {
        s.string(311)
        s.string(262, 0.12)
        s.burst(k.W(spots[w.goal.basin].x, spots[w.goal.basin].z, 0.4))
        k.door.say('flotte', { now: true })
      })
      k.step()
    }
  }
  const duckAt = (i) => ({ x: spots[i].x, z: spots[i].z })
  let home = duckAt(w.goal.basin), away = home
  function second() {
    stage = 1
    w = games[1]
    v = [...w.start]
    before = plan = null
    poured = 0
    away = home
    home = duckAt(w.goal.basin)
    hop = 1
    k.rule(w.leak !== null ? text.leakRule(w.leak) : text.siphonRule(...w.siphon))
    k.door.say(w.leak !== null ? 'fuite' : 'siphon')
    if (w.siphon) {
      const [p, q] = w.siphon.map((i) => spots[i])
      arch.geometry.dispose()
      arch.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([[p.x * 0.93, 0.3, p.z * 0.93], [p.x * 0.86, 1.25, p.z * 0.86], [(p.x + q.x) / 2, 1.6, (p.z + q.z) / 2], [q.x * 0.86, 1.25, q.z * 0.86], [q.x * 0.93, 0.5, q.z * 0.93]].map((a) => new T.Vector3(...a))), 40, 0.045, 8)
    }
  }
  const room = {
    kind: 'eau', over: false, text: '',
    get state() { return { w, v, stage, poured } },
    begin() {
      k.rule(text.rule)
      k.greet('eau')
    },
    tick(dt) {
      if (flow) {
        flow.t += dt / flow.seconds
        const e = Math.min(1, flow.t)
        v = flow.from.map((n, i) => n + (flow.to[i] - n) * e)
        if (e === 1) {
          v = flow.to
          flow = null
          land()
        }
      } else if (settle) {
        settle = Math.max(0, settle - dt)
        if (!settle) stage ? (room.over = true) : second()
      }
      hop = Math.max(0, hop - dt / 1.1)
      pull = Math.max(0, pull - dt * 1.4)
      grip.position.y = 1.98 - 0.22 * Math.sin(Math.PI * pull)
      const far = spots.map((p) => k.hidden(p))
      const words = v.map((n, i) => (far[i] ? '?' : String(Math.round(n))))
      shown = shown.map((n, i) => n + (v[i] - n) * (1 - Math.exp(-dt * 9)))
      shown.forEach((n, i) => {
        tides[i].position.y = 0.17 + (tall - 0.24) * (n / w.caps[i])
        tides[i].visible = n > 0.05
        tides[i].children[0].scale.setScalar(1 + 0.5 * ((s.time * 0.5 + i * 0.3) % 1))
        floats[i].position.y = n * notch
        floats[i].visible = !far[i]
        signs[i].set(text.level(i, words[i], w.caps[i], i === w.goal.basin ? w.goal.litres : null))
      })
      if (mark.parent !== rules[w.goal.basin]) rules[w.goal.basin].add(mark)
      mark.position.set(0, w.goal.litres * notch, 0.05)
      taps.forEach((t) => (t.wheel.rotation.z += (t.turn - t.wheel.rotation.z) * (1 - Math.exp(-dt * 5))))
      bubbles.forEach((m, i) => {
        m.visible = !!flow
        if (!flow) return
        const [p, q] = flow.gate.map((n) => spots[n]), t = (s.time * 1.1 + i / 9) % 1
        m.position.set(p.x + (q.x - p.x) * (0.16 + 0.68 * t), 0.19 + 0.03 * Math.sin(i * 3 + s.time * 9), p.z + (q.z - p.z) * (0.16 + 0.68 * t))
      })
      const g = w.goal.basin, h = Math.sin(Math.PI * hop)
      pet.position.set(home.x + (away.x - home.x) * hop, tides[g].position.y - 0.05 + 1.6 * h + 0.018 * Math.sin(s.time * 2.3), home.z + (away.z - home.z) * hop)
      pet.rotation.set(0.05 * Math.sin(s.time * 1.9), 0.5 + 0.5 * Math.sin(s.time * 0.4) + hop * 6, 0.05 * Math.sin(s.time * 2.7))
      pet.scale.setScalar(settle ? 1.15 + 0.1 * Math.sin(s.time * 14) : 1.15)
      drops.forEach((m, i) => {
        const at = w.leak !== null ? spots[w.leak] : null
        m.visible = !!at && v[w.leak] > 0.1 && stage === 1
        if (!m.visible) return
        const t = (s.time * 0.9 + i / 5) % 1, r = size[w.leak] * 1.02
        m.position.set(at.x + r * 0.7 + 0.25 * t, 0.42 - 0.38 * t * t, at.z + r * 0.72 + 0.2 * t + 0.03 * i)
      })
      room.text = text.goal(w.goal.basin, w.goal.litres)
      const lost = free() && !route(w, v)
      k.board(text.title, [
        { text: room.text, tone: 'now' }, ...words.map((n, i) => ({ text: text.row(i, n, w.caps[i]), tone: far[i] ? 'dim' : i === w.goal.basin && v[i] === w.goal.litres ? 'ok' : '' })),
        { text: text.count(poured, most()), tone: poured >= most() ? 'bad' : 'dim' },
        ...(stage ? [{ text: w.leak !== null ? text.leakRow(w.leak) : text.siphonRow(...w.siphon), tone: 'bad' }] : []), ...(stage ? [] : [{ text: text.how, tone: 'dim' }]), ...(lost ? [{ text: text.lost, tone: 'bad' }] : []),
      ])
    },
    undo() {
      if (!before || !free()) return false
      v = before
      before = plan = null
      return true
    },
    advice() {
      const path = route(w, v)
      return path ? (path.length ? text.advice(...path[0]) : '') : text.spoilt
    },
    eye() {
      if (!free()) return null
      plan ??= route(w, v) ?? 'lost'
      return plan === 'lost' ? chain.position : plan.length ? taps[gates.findIndex((g) => String(g) === String(plan[0]))].g.position : null
    },
    hint() {
      if (!free()) return null
      plan ??= route(w, v) ?? 'lost'
      if (plan === 'lost') return k.reach(posts[6], 'chain', 3)
      if (!plan.length) return null
      const i = gates.findIndex((g) => g[0] === plan[0][0] && g[1] === plan[0][1])
      return k.reach(posts[i], 'tap' + stage + v, () => k.muse('plan' + stage, 18) + 4)
    },
    clear() { posts.forEach((p) => p.clear()) },
    sink: () => set.sink(),
  }
  return room
}
