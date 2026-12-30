import { build, troop, sight, glow } from '../action/props.js'
import { cape, sparrow, footprint, pebble, note, alarm } from './formes.js'
import { miettes } from './accessoires.js'
import { eyes } from './regles.js'
import { flat, turn, reach, sees, ahead } from './rue.js'

// Anyone with a hat: an actor of the world, plus what we make him wear, plus
// the way he limps. Whoever moves `p` calls update once, afterwards.
//   look  { avant, corps, chapeau, cape }: the disguise of the story
export function someone(st, who, spot, { habits = null, look = null } = {}) {
  const person = st.person(who, spot), { p } = person, worn = []
  // Close behind the hero, they would fill the player's own picture.
  person.polite = true
  let yaw = spot.yaw ?? 0, aim = null, was = { x: p.x, z: p.z }, stride = 0, speed = 0, shown = true, sink = 0
  const self = {
    who, p, person, habits,
    get yaw() { return yaw },
    get speed() { return speed },
    get stride() { return stride },
    get shown() { return shown },
    get x() { return p.x },
    get y() { return p.y },
    get z() { return p.z },
    wear(draw, { dy = 0.1, dz = 0, dx = 0, from = 'eye', name = null } = {}) {
      const mesh = build(st.root, st.mat, p, draw)
      worn.push({ mesh, dy, dz, dx, from, name })
      mesh.visible = shown
      return self
    },
    // Takes a thing off. Its geometry goes at once: hats change often here.
    bare(name) {
      for (let i = worn.length - 1; i >= 0; i--) if (!name || worn[i].name === name) {
        const { mesh } = worn[i]
        mesh.removeFromParent()
        mesh.traverse((o) => o.geometry?.dispose())
        worn.splice(i, 1)
      }
      return self
    },
    // As he leaves home, then as he wants to be seen.
    before() {
      if (look.corps) self.wear(look.corps.draw, { dy: look.corps.dy, name: 'corps' })
      return look.avant ? self.wear(look.avant.draw, { dy: look.avant.dy, name: 'chapeau' }) : self
    },
    disguise() {
      self.bare('chapeau').bare('outil')
      if (look.corps && !worn.some((w) => w.name === 'corps')) self.wear(look.corps.draw, { dy: look.corps.dy, name: 'corps' })
      self.wear(look.chapeau.draw, { dy: look.chapeau.dy + (look.corps ? 0.18 : 0), name: 'chapeau' })
      return look.cape === null ? self : self.wear((b) => cape(b, look.cape), { dy: 0, from: 'feet', name: 'cape' })
    },
    face(value) { aim = value },
    look(q) { aim = Math.atan2(p.x - q.x, p.z - q.z) },
    turned(value) { yaw = aim = value },
    // Only the eyes and the head: towards the lens, in a film. Nothing: as usual, the
    // hero when they are close.
    eyes(q) { person.body?.look?.(q ? { x: q.x, z: q.z } : null) },
    move(q, y = null) {
      p.x = q.x
      p.z = q.z
      p.y = y ?? st.floor(q.x, q.z, p.y)
    },
    put(q, a = yaw) {
      self.move(q, q.y ?? null)
      was = { x: p.x, z: p.z }
      yaw = aim = a
      speed = 0
    },
    sink(v) { sink = v },
    show(v) {
      shown = v
      person.show(v)
      for (const w of worn) w.mesh.visible = v
    },
    gesture(name) { person.gesture(name) },
    update(dt) {
      const dx = p.x - was.x, dz = p.z - was.z, moved = Math.hypot(dx, dz)
      if (dt > 0) speed += (Math.min(14, moved / dt) - speed) * (1 - Math.exp(-dt * 14))
      stride += moved
      if (aim === null && moved > 0.004) yaw += turn(Math.atan2(-dx, -dz) - yaw) * (1 - Math.exp(-dt * 10))
      else if (aim !== null) yaw += turn(aim - yaw) * (1 - Math.exp(-dt * 9))
      was.x = p.x
      was.z = p.z
      // The bad foot: a dip and a lean at every other step.
      const side = habits?.pied === 'gauche' ? -1 : habits?.pied === 'droit' ? 1 : 0
      const load = side && speed > 0.3 ? Math.max(0, Math.sin(stride * 4.1)) : 0, dip = load * 0.085 + sink
      person.body?.drive?.({ x: p.x, y: p.y - dip, z: p.z, yaw, speed, grounded: true })
      const eye = person.body?.eye ?? 1.6, sx = Math.cos(yaw), sz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw), roll = -side * load * 0.11
      for (const w of worn) {
        const h = w.from === 'eye' ? eye + w.dy : w.dy, slip = w.from === 'eye' ? -Math.sin(roll) * eye : 0
        w.mesh.position.set(p.x + sx * (w.dx + slip) - fx * w.dz, p.y - dip + h, p.z + sz * (w.dx + slip) - fz * w.dz)
        w.mesh.rotation.set(0, yaw, roll, 'YXZ')
        w.mesh.visible = shown && !person.veiled
      }
    },
  }
  return self
}

// A trail of crumbs on the ground, oldest first. Also seeds, rice, footprints.
export function trail(st, { max = 80, kind = 'galette', prints = false } = {}) {
  const what = miettes[kind] ?? miettes.galette, mesh = troop(st.root, st.mat, max, prints ? footprint : what.draw), list = []
  let total = 0
  return {
    list,
    get total() { return total },
    drop(p, more = {}) {
      const slot = total++ % max
      if (list.length >= max) list.shift()
      const c = { x: p.x, y: p.y, z: p.z, slot, gone: false, n: total - 1, ...more }
      list.push(c)
      mesh.set(slot, { x: p.x, y: p.y + 0.01, z: p.z, yaw: more.yaw ?? total * 2.4, scale: more.scale ?? 1.15 })
      mesh.tint(slot, more.color ?? what.color)
      return c
    },
    eat(c) {
      if (c.gone) return
      c.gone = true
      mesh.hide(c.slot)
    },
    hide(c) { mesh.hide(c.slot) },
    show(c) { mesh.set(c.slot, { x: c.x, y: c.y + 0.02, z: c.z, yaw: prints ? c.yaw : c.n * 2.4, scale: prints ? 1.2 : 1.7 }) },
  }
}

// Sparrows after the crumbs. Honest birds: a sprint nearby lifts them all.
export function flock(st, count = 8, color = null) {
  const mesh = troop(st.root, st.mat, count, sparrow), list = Array.from({ length: count }, (_, i) => ({ a: i * 2.4, r: 0.35 + 0.16 * i, x: 0, y: 0, z: 0, air: 0, beat: st.luck.range(0, 6), set: false }))
  let on = false, up = 0
  if (color !== null) for (let i = 0; i < count; i++) mesh.tint(i, color)
  return {
    get flying() { return up > 0 },
    show(v) {
      on = v
      if (!v) for (let i = 0; i < count; i++) mesh.hide(i)
    },
    scare() {
      if (up > 0 || !on) return false
      up = 3.2
      return true
    },
    settle(p) { for (const b of list) Object.assign(b, { x: p.x + Math.cos(b.a) * b.r, y: p.y, z: p.z + Math.sin(b.a) * b.r, set: true }) },
    update(dt, time, goal) {
      if (!on || !goal) return
      up = Math.max(0, up - dt)
      for (const [i, b] of list.entries()) {
        const gx = goal.x + Math.cos(b.a) * b.r, gz = goal.z + Math.sin(b.a) * b.r
        if (!b.set || Math.hypot(gx - b.x, gz - b.z) > 30) Object.assign(b, { x: gx, z: gz, y: goal.y, set: true })
        const d = Math.hypot(gx - b.x, gz - b.z), v = up > 0 ? 6 : 3.4, hop = Math.max(0, Math.sin(time * 11 + b.beat))
        const moving = d > 0.12
        if (moving) {
          const k = Math.min(1, (v * dt) / d)
          b.x += (gx - b.x) * k
          b.z += (gz - b.z) * k
          b.yaw = Math.atan2(b.x - gx, b.z - gz)
        }
        const lift = up > 0 ? Math.sin(Math.min(1, (3.2 - up) / 3.2) * Math.PI) * (2.2 + (i % 3)) : 0
        b.y += (goal.y - b.y) * (1 - Math.exp(-dt * 6))
        const peck = !moving && up <= 0 && Math.sin(time * 3.1 + b.beat) > 0.4
        mesh.set(i, { x: b.x + (lift ? Math.sin(time * 5 + i) * lift * 0.5 : 0), y: b.y + lift + (moving && !lift ? hop * 0.07 : 0), z: b.z, yaw: b.yaw ?? b.a, pitch: peck ? -0.7 : lift ? 0.3 * Math.sin(time * 30 + i) : 0, scale: 1.25 })
      }
    },
  }
}

// What a walker leaves and does along the way, so that he can be recognised:
// crumbs, a dragging foot, and his odd habit.
export function manners(st, q, { color = 'galette', rules = {}, lanterns = [] } = {}) {
  const left = trail(st, { max: 60, kind: color }), marks = trail(st, { max: rules.tracks ? 150 : 60, prints: true })
  const stone = build(st.root, st.mat, q.p, pebble), notes = troop(st.root, st.mat, 4, note)
  stone.visible = false
  let crumbAt = 0, printAt = 0, foot = 1, kick = 0, bowing = 0, sung = 0, greeted = null
  return {
    crumbs: left,
    marks,
    get bowing() { return bowing > 0 },
    // The habit is on show at this very moment.
    get odd() {
      const m = q.habits?.manie
      return m === 'lanternes' ? bowing > 0 : m === 'caillou' ? q.speed > 0.5 : m === 'air'
    },
    get snack() { return q.habits?.miettes && rules.crumbs !== false && crumbAt > 0 },
    greeted: () => greeted,
    // Returns true while he is busy greeting a lantern.
    update(dt, time, { active = true } = {}) {
      const { habits, stride, p, yaw } = q
      if (active && habits?.miettes && rules.crumbs !== false && stride > crumbAt + 1.5) {
        crumbAt = stride
        left.drop({ ...ahead(p, yaw, -0.2, Math.sin(stride * 5) * 0.22), y: p.y })
      }
      if (active && habits?.pied && stride > printAt + 0.7) {
        printAt = stride
        foot = -foot
        const bad = (habits.pied === 'gauche' ? -1 : 1) === foot
        marks.drop({ ...ahead(p, yaw, 0, foot * 0.13), y: p.y }, { yaw: yaw + (bad ? foot * 0.35 : 0), scale: bad ? 1.15 : 0.85, color: rules.tracks ? 0x9a7440 : 0xa8947a })
      }
      bowing = Math.max(0, bowing - dt)
      if (active && habits?.manie === 'lanternes') for (const l of lanterns) if (!l.done && flat(p, l) < 2.6) {
        l.done = true
        greeted = l
        bowing = 2.4
        q.look(l)
        q.gesture('salut')
        l.lit = 3
      }
      for (const l of lanterns) if (l.lit > 0) {
        l.lit -= dt
        l.lamp?.set(1.6 + 2.6 * Math.max(0, Math.sin(l.lit * 6)))
      }
      if (habits?.manie === 'caillou') {
        stone.visible = active
        // Kicked, then caught up with, again and again.
        const lap = (stride % 3.1) / 3.1, d = 0.35 + (1 - lap) * (1 - (1 - Math.min(1, lap * 4)) ** 2) * 2.6
        const s = ahead(p, yaw, d, 0.12 * Math.sin(stride))
        kick += q.speed * dt
        stone.position.set(s.x, p.y + 0.06 + Math.max(0, Math.sin(Math.min(1, lap * 4) * Math.PI)) * 0.13, s.z)
        stone.rotation.set(kick * 7, 0, kick * 3)
      }
      if (habits?.manie === 'air') {
        sung += dt
        for (let i = 0; i < 4; i++) {
          const k = (sung * 0.42 + i * 0.25) % 1
          // Three notes, then a hole where the fourth should be.
          if (i === 3 || !active) notes.hide(i)
          else notes.set(i, { x: p.x + 0.35 * Math.cos(i * 2 + sung) + 0.1, y: p.y + 1.9 + k * 1.1, z: p.z + 0.35 * Math.sin(i * 2 + sung), yaw: time * 2 + i, scale: 1.25 * Math.sin(k * Math.PI) })
        }
      }
      return bowing > 0
    },
  }
}

// Eyes: the warning over the hat, the turn, the fan on the ground.
export function watcher(st, map, rules, { length = rules.gaze.length, color = 0xffe08a } = {}) {
  const eye = eyes(rules, st.luck), fan = sight(st.root, { angle: rules.gaze.angle, length, color }), sign = build(st.root, st.mat, {}, alarm), lamp = glow(st.root, { r: 0.09, color: 0xffb04a, power: 3 })
  sign.visible = lamp.mesh.visible = false
  fan.show(false)
  let yaw = 0, event = null
  return {
    eye,
    get yaw() { return yaw },
    get looking() { return eye.state === 'regard' },
    get warned() { return eye.state === 'signe' },
    get event() { return event },
    // `toward`: the middle of what he is about to look at.
    update(dt, time, q, toward, held = false) {
      event = eye.update(dt, held)
      if (event === 'signe') st.bell(520)
      if (event === 'regard') st.bell(300)
      const { state, k } = eye
      yaw = toward + (state === 'regard' ? 0.5 * Math.sin((k - 0.25) * 6.2) * Math.min(1, k * 3) : 0)
      sign.visible = lamp.mesh.visible = state !== 'calme'
      if (state === 'calme') {
        fan.show(false)
        return event
      }
      const beat = state === 'signe' ? 1 + 0.25 * Math.abs(Math.sin(time * 9)) : 1.35
      sign.position.set(q.x, q.y + 2.35, q.z)
      sign.rotation.y = time * 3
      sign.scale.setScalar(1.5 * beat)
      lamp.mesh.position.set(q.x, q.y + 2.3, q.z)
      lamp.set(state === 'signe' ? 2 + 2 * Math.abs(Math.sin(time * 9)) : 4, state === 'signe' ? 0xffb04a : 0xff4a30)
      fan.show(true)
      fan.tint(state === 'signe' ? 0xffe8b0 : 0xff9a4a, state === 'signe' ? 0.05 + 0.1 * k : 0.3)
      fan.set(q.p ?? q, yaw, (a) => reach(map, q, a, length), (x, z) => st.floor(x, z, q.y))
      return event
    },
    quiet() {
      sign.visible = lamp.mesh.visible = false
      fan.show(false)
    },
    // True when this point is in the light of the eyes, walls included.
    catches(h, q) {
      const d = flat(h, q)
      return d < length && (d < 1.5 || Math.abs(turn(Math.atan2(q.x - h.x, q.z - h.z) - yaw)) < rules.gaze.angle / 2 + 0.06) && sees(map, h, q)
    },
  }
}
