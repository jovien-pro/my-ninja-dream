import { T, beam, footStone, guardian, pan, pedestal, scalePost } from '../decor.js'
import { sift, statues, suspects, weigh } from '../regles.js'
import { weight as text } from '../textes.js'

const line = -3.35, axis = { x: 0, z: -0.75 }, stand = { x: 0, z: 1.35 }

export function poids(k, short) {
  const { s } = k, luck = k.luck('poids'), set = k.set(2.6)
  const crowd = luck.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, short ? 6 : 9)
  let w = statues(luck, { n: crowd.length, heavy: false }), history = [], stage = 0, tilt = 0, want = 0, trial = 0, at = 0, level = 0, gone = 0, plan = null
  const spread = (n) => Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * (n > 6 ? 0.86 : 1.08), z: line - 0.35 * Math.cos(((i / (n - 1)) * 2 - 1) * 1.3) + 0.35 }))
  let rowAt = spread(crowd.length)
  set.hard(scalePost, axis.x, 0, axis.z)
  const arm = set.prop(beam, axis.x, 1.9, axis.z), pans = [-1, 1].map((q) => set.prop(pan, axis.x + 1.62 * q, 1.87, axis.z))
  const plinths = rowAt.map((p, i) => set.hard((b) => pedestal(b, i), p.x, 0, p.z))
  let people = crowd.map((kind, i) => ({ kind, name: text.names[kind], g: set.prop((b) => guardian(b, kind), rowAt[i].x, 0.4, rowAt[i].z), side: null, t: 1, from: null, turned: 0, yaw: 0, sulks: false }))
  const foot = k.set(2.6)
  foot.prop(footStone, stand.x, 0, stand.z)
  const link = s.glow(new T.CylinderGeometry(0.02, 0.02, 1, 6), 0xb98746, 1, foot.g)
  const arrow = s.glow(new T.ConeGeometry(0.1, 0.2, 4), 0xffb347, 1, set.g)
  arrow.rotation.x = Math.PI
  const sign = k.sign('', { x: 0, y: 0, z: 0 }, { parent: set.g, up: 0, size: 0.26 })
  set.raise()

  const seat = (p) => {
    const i = people.indexOf(p)
    if (p.side === null) return { x: rowAt[i].x, y: 0.4, z: rowAt[i].z }
    const same = people.filter((q) => q.side === p.side), n = same.length, a = (same.indexOf(p) * 2 * Math.PI) / Math.max(3, n) + 0.5, r = n === 1 ? 0 : 0.34
    const hang = pans[p.side ? 1 : 0].position
    return { x: hang.x + r * Math.sin(a), y: hang.y - 1.4, z: hang.z + r * Math.cos(a) }
  }
  const send = (p, side) => {
    if (p.side === side) return
    p.from = p.g.position.clone()
    p.side = side
    p.t = 0
    s.string(side === null ? 262 : side ? 440 : 392)
  }
  const list = (side) => people.map((p, i) => i).filter((i) => people[i].side === side)
  const rest = () => people.forEach((p) => send(p, null))
  const calm = () => !trial && !gone && people.every((p) => p.t >= 1)

  const desk = k.post({
    on: stand, r: 1.3, clean: false, when: () => !gone, label: text.open,
    use() {
      at = level = 0
      k.take({
        keep: true, view: [k.D(0, 11.7, 3.95), k.D(0, 4.4, 1.05), 50, 0.6], move: text.move,
        get act() { return level === 2 ? text.leave : level === 1 ? text.weigh : text.send(people[at].side) },
        tick(c) {
          if (trial) return
          if (c.pulse === 'left' || c.pulse === 'right') {
            level = 0
            at = (at + (c.pulse === 'right' ? 1 : people.length - 1)) % people.length
            s.string(500)
          }
          if (c.pulse === 'down') level = Math.min(2, level + 1)
          if (c.pulse === 'up') level = Math.max(0, level - 1)
          if (!c.pressed) return
          k.idle()
          if (level === 2) k.drop()
          else if (level === 1) go()
          else {
            const p = people[at]
            send(p, p.side === null ? 0 : p.side === 0 ? 1 : null)
            if (p.side !== null) k.door.mutter('monte', { qui: p.name }, 12)
          }
        },
        end() { if (!trial) rest() },
      })
    },
  })
  function go() {
    const left = list(0), right = list(1)
    if (!left.length && !right.length) return k.door.say('plateaux', { now: true })
    if (history.length >= 2) k.hit('weigh', 'trop')
    else if (history.length === 0) k.door.mutter('pese')
    const side = weigh(w, left, right)
    want = side * 0.2
    trial = 2.4
    s.string(196)
    s.string(247, 0.2)
    s.later(1.5, () => {
      history.push({ left, right, side })
      plan = null
      k.step()
      side ? s.string(side > 0 ? 165 : 220) : s.bell(523)
      s.ui.speak(text.scale, text.result(side), 2.2)
    })
  }
  const doubts = Array.from({ length: 9 }, (_, i) => k.post({
    on: { get x() { return rowAt[i]?.x ?? 99 }, get z() { return (rowAt[i]?.z ?? 99) + 0.3 } }, r: 0.78, clean: true,
    when: () => calm() && !!people[i] && !people[i].sulks && history.length > 0, label: () => text.accuse(people[i].name),
    use: () => accuse(i),
  }))
  function accuse(i) {
    const p = people[i]
    k.idle()
    if (i !== w.fake) {
      p.turned = Math.PI
      p.sulks = true
      return k.hit('accuse', 'accuse', { qui: p.name })
    }
    gone = 3.4
    k.step()
    s.good()
    k.door.say(stage ? 'fausse2' : 'fausse', { now: true })
    const g = p.g, from = g.position.clone()
    // The fake one swells with shame, then hops out of the room.
    s.tween(2.6, (t) => {
      g.position.set(from.x, from.y + 0.5 * Math.abs(Math.sin(t * 16)) * (1 - t) + 0.1, from.z + 3.4 * t * t)
      g.rotation.y = t * 14
      g.scale.setScalar(t < 0.8 ? 1 + 0.35 * Math.sin(t * 20) * (1 - t) : 5 * (1 - t) + 0.001)
    }, () => {
      s.burst(k.W(from.x, from.z + 3.4))
      g.visible = false
      stage ? (room.over = true) : second()
    })
  }
  function second() {
    // Six stay. The others go home, and the scale is hooked on the player.
    const stay = people.filter((_, i) => i !== w.fake).slice(0, 6)
    if (stay.length < 6) stay.push({ ...people[w.fake], g: set.prop((b) => guardian(b, spare()), 0, 0.4, line), kind: spare(), name: text.names[spare()] })
    for (const p of people) if (!stay.includes(p)) p.g.visible = false
    people = stay
    people.forEach((p) => Object.assign(p, { side: null, t: 0, from: p.g.position.clone(), turned: 0, sulks: false }))
    rowAt = spread(6)
    plinths.forEach((g, i) => (i < 6 ? g.position.set(rowAt[i].x, 0, rowAt[i].z) : (g.visible = false)))
    w = statues(luck, { n: 6, heavy: true, you: 3 })
    history = []
    plan = null
    stage = 1
    gone = 0
    foot.raise(1.2)
    k.rule(text.youRule)
    k.door.say('vousPesez')
  }
  const spare = () => [0, 1, 2, 3, 4, 5, 6, 7, 8].find((n) => !crowd.includes(n))
  const room = {
    kind: 'poids', over: false, text: text.goal[0],
    get state() { return { w, history, stage, people } },
    begin() {
      k.rule(text.rule)
      k.greet('poids', { words: { qui: (people.find((p) => p.kind === 7) ?? people[0]).name } })
    },
    tick(dt) {
      gone = Math.max(0, gone - dt)
      if (trial) {
        trial = Math.max(0, trial - dt)
        if (!trial) {
          want = 0
          rest()
        }
      }
      const shake = trial > 1.2 ? 0.06 * Math.sin(s.time * 11) * (trial - 1.2) : 0
      tilt += (want + shake - tilt) * (1 - Math.exp(-dt * (trial ? 3.2 : 6)))
      arm.rotation.z = tilt
      pans.forEach((g, i) => {
        const q = i ? 1 : -1
        g.position.set(axis.x + 1.62 * q * Math.cos(tilt), 1.87 + 1.62 * q * Math.sin(tilt), axis.z)
        g.rotation.z = 0.12 * Math.sin(s.time * 2.2 + i) * Math.abs(tilt - want) * 4
      })
      people.forEach((p, i) => {
        if (i === w.fake && gone) return
        p.t = Math.min(1, p.t + dt * 2.4)
        const to = seat(p), e = p.t * p.t * (3 - 2 * p.t), from = p.from ?? to
        p.g.position.set(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e + 0.7 * Math.sin(Math.PI * p.t), from.z + (to.z - from.z) * e)
        p.yaw += (p.turned - p.yaw) * (1 - Math.exp(-dt * 6))
        p.g.rotation.y = p.yaw + (p.side === null ? 0.12 * Math.sin(s.time * 0.8 + p.kind) : 0)
        p.g.scale.setScalar(1.12)
      })
      const chosen = k.grab && !trial && level === 0 ? people[at] : k.active && !k.grab ? people[doubts.indexOf(k.active)] : null
      arrow.visible = !!chosen
      sign.show(!!chosen)
      if (chosen) {
        const p = chosen.g.position
        arrow.position.set(p.x, p.y + 1.02 + 0.05 * Math.sin(s.time * 6), p.z)
        sign.g.position.set(p.x, p.y + 1.3, p.z)
        sign.set(text.tag(chosen.name, k.grab ? chosen.side : undefined))
      }
      if (stage) {
        const end = pans[0].position, a = [end.x, end.y - 0.05, end.z], b = [stand.x - 0.4, 0.08, stand.z - 0.4], d = a.map((n, i) => n - b[i]), l = Math.hypot(...d)
        link.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2)
        link.scale.y = l
        link.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...d).normalize())
      }
      room.text = text.goal[stage]
      const show = k.sky.close ? history.slice(-1) : history, first = history.length - show.length
      const names = (l) => l.map((i) => people[i].name).join(', ')
      k.board(text.title, [
        { text: room.text, tone: 'now' }, ...(stage ? [{ text: text.youRow, tone: 'bad' }] : []),
        ...show.map((h, i) => ({ text: text.record(i + first + 1, names(h.left), h.side, names(h.right), w.you), tone: 'ok' })),
        { text: text.count(history.length), tone: history.length > 1 ? 'bad' : 'dim' },
        ...(k.grab ? [{ text: text.level[level], tone: 'dim' }] : history.length ? [{ text: text.go, tone: 'dim' }] : []),
      ])
    },
    undo() {
      if (!k.grab || !calm() || people.every((p) => p.side === null)) return false
      rest()
      return true
    },
    // She made the fake one: she cannot help looking at it.
    eye: () => (calm() ? { x: rowAt[w.fake].x, z: rowAt[w.fake].z } : null),
    advice() {
      const left = suspects(w, history)
      if (left.length === 1) return text.sure(people[left[0]].name)
      const m = sift(w, history), names = (l) => l.map((i) => people[i].name).join(', ')
      return text.advice(names(m.left), names(m.right))
    },
    hint() {
      if (!calm()) return null
      plan ??= sift(w, history) ?? { fake: suspects(w, history)[0] }
      const round = stage + '/' + history.length
      if (plan.fake !== undefined) {
        if (!k.grab) return k.reach(doubts[plan.fake], 'accuse' + round, 3)
        return level < 2 ? { stick: { x: 0, y: -1 }, key: 'out' + round + level } : { press: true, key: 'leave' + round }
      }
      if (!k.grab) return k.reach(desk, 'desk' + round, 1)
      const need = people.map((_, i) => (plan.left.includes(i) ? 0 : plan.right.includes(i) ? 1 : null)), wrong = people.findIndex((p, i) => p.side !== need[i])
      if (wrong < 0) return level === 1 ? { press: true, key: 'weigh' + round, think: 1 } : { stick: { x: 0, y: level ? 1 : -1 }, key: 'lever' + round }
      if (level || at !== wrong) return { stick: level ? { x: 0, y: 1 } : { x: wrong > at ? 1 : -1, y: 0 }, key: 'pick' + round, think: k.muse(round, history.length ? 12 : 18) }
      return { press: true, key: 'send' + round }
    },
    clear() { [desk, ...doubts].forEach((p) => p.clear()) },
    sink() {
      set.sink()
      foot.sink()
    },
  }
  return room
}
