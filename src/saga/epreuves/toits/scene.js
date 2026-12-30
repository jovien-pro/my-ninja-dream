// The moving parts of the set. Everything goes under st.root, so st.clear()
// frees it; anything with an update is added to the stage.
import * as T from 'three'
import { build, troop, circle, glow, motes, ripples, shapes } from '../action/props.js'
import { figurants } from '../action/figurants.js'
import { V, Batch, TAU } from '../../../geo.js'
import * as F from './formes.js'

const hot = (hex, k) => new T.Color(hex).multiplyScalar(k)
const none = new T.Matrix4().makeScale(0, 0, 0)
export const gold = 0xffc861, teal = 0x4fe0c8, coral = 0xff6a4a, snow = 0xfff1d2, dim = 0x5a4a6a

// Column of light over a place to go, seen above the roofs.
export function beacon(st, color = gold) {
  const g = new T.CylinderGeometry(0.34, 0.55, 30, 14, 1, true).translate(0, 15, 0)
  const m = new T.MeshBasicMaterial({ color: hot(color, 1.3), transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })
  const mesh = new T.Mesh(g, m)
  mesh.frustumCulled = false
  st.root.add(mesh)
  return st.add({
    move(p) { mesh.position.set(p.x, p.y, p.z) },
    tint(hex, k = 1.3) { m.color.copy(hot(hex, k)) },
    show(v) { mesh.visible = v },
    // It calls from afar, and leaves the picture to the people once one is there.
    update(dt, time) {
      const h = st.hero(), d = Math.hypot(h.x - mesh.position.x, h.z - mesh.position.z)
      m.opacity = (0.17 + 0.05 * Math.sin(time * 3)) * Math.min(1, Math.max(0, (d - 3) / 6))
    },
  })
}
// Many small lights in one draw, each with its own colour above one.
export function flames(st, count, r = 0.17) {
  const mesh = new T.InstancedMesh(new T.SphereGeometry(r, 10, 8), new T.MeshBasicMaterial({ transparent: true, opacity: 0.9 }), count)
  mesh.frustumCulled = false
  const m = new T.Matrix4()
  for (let i = 0; i < count; i++) {
    mesh.setMatrixAt(i, none)
    mesh.setColorAt(i, hot(0xffffff, 1))
  }
  st.root.add(mesh)
  return {
    mesh,
    set(i, p, scale = 1) {
      mesh.setMatrixAt(i, m.makeScale(scale, scale * 1.25, scale).setPosition(p.x, p.y, p.z))
      mesh.instanceMatrix.needsUpdate = true
    },
    tint(i, hex, k = 1) {
      mesh.setColorAt(i, hot(hex, k))
      mesh.instanceColor.needsUpdate = true
    },
  }
}
export function kit(st) {
  return { dust: st.add(motes(st.root, 460)), rings: st.add(ripples(st.root, 12)) }
}
// The lanterns of the race. In the street they stand on their foot, or on
// wheels when it blows; on a roof they hang from a mast, a rope falls to the street.
export function lanternRow(st, stops, rule) {
  const n = stops.length, high = stops.filter((s) => s.high), low = stops.filter((s) => !s.high)
  const posts = low.length && troop(st.root, st.mat, low.length + 2, shapes.lantern), masts = high.length && troop(st.root, st.mat, high.length, F.mast)
  const wheels = rule.slide && low.length ? troop(st.root, st.mat, low.length, F.trolley) : null
  const heaps = rule.rush && low.length ? troop(st.root, st.mat, low.length, F.heap) : null
  const lights = flames(st, n + 2)
  const list = stops.map((s) => ({ s, p: { x: s.x, y: s.y, z: s.z }, yaw: st.luck.range(0, TAU), k: s.high ? high.indexOf(s) : low.indexOf(s), bob: 0 }))
  if (high.length) build(st.root, st.mat, {}, (b) => {
    for (const s of high) F.pull(b, V(s.high.x, s.high.y + 1.7, s.high.z), V(s.x, s.y + 1.75, s.z))
  })
  const self = {
    lights,
    place(i, p, { lift = 0, tilt = 0, yaw = null } = {}) {
      const o = list[i]
      if (yaw !== null) o.yaw = yaw
      if (o.s.high) {
        const h = o.s.high, a = Math.atan2(o.s.x - h.x, o.s.z - h.z) - Math.PI / 2
        masts.set(o.k, { ...h, yaw: a })
        lights.set(i, { x: h.x + 0.66 * Math.cos(a), y: h.y + 1.88, z: h.z - 0.66 * Math.sin(a) }, 1)
        return
      }
      o.p = { x: p.x, y: p.y, z: p.z }
      const up = lift + (wheels ? 0.17 : 0)
      posts.set(o.k, { x: p.x, y: p.y + up, z: p.z, yaw: o.yaw, roll: tilt })
      wheels?.set(o.k, { ...o.p, yaw: o.yaw })
      const c = Math.cos(o.yaw), s = Math.sin(o.yaw)
      lights.set(i, { x: p.x + 0.52 * c, y: p.y + up + 1.83, z: p.z - 0.52 * s }, 0.86)
      heaps?.set(o.k, { ...o.p, scale: o.blown ? 0.001 : 1 })
    },
    blow(i) {
      if (!heaps || list[i].blown || list[i].s.high) return
      list[i].blown = true
      heaps.set(list[i].k, { ...list[i].p, scale: 0.001 })
    },
    at: (i) => list[i].p,
    light(i, hex, k = 1.8) { lights.tint(i, hex, k) },
    // Two spare lanterns, for the false ones.
    fake(i, p, on = true) {
      if (posts) on ? posts.set(low.length + i, { ...p, yaw: 1 }) : posts.hide(low.length + i)
      lights.set(n + i, { x: p.x + 0.52 * Math.cos(1), y: p.y + 1.83, z: p.z - 0.52 * Math.sin(1) }, on ? 0.86 : 0.001)
      lights.tint(n + i, gold, 1.7)
    },
  }
  list.forEach((o, i) => {
    self.place(i, o.p)
    self.light(i, dim, 0.8)
  })
  return self
}
// Tiles, splinters, anything that falls, bounces once and lies there.
export function debris(st, count, draw) {
  const all = troop(st.root, st.mat, count, draw), list = Array.from({ length: count }, () => ({ on: false }))
  let next = 0
  return st.add({
    throw(p, n, { spread = 2.4, up = 3, out = 2.5, ground = p.y, scale = 1 } = {}) {
      for (let k = 0; k < n; k++) {
        const o = list[next++ % count], a = Math.random() * TAU, r = Math.sqrt(Math.random())
        Object.assign(o, {
          on: true, x: p.x + Math.cos(a) * r * spread, y: p.y + Math.random() * 0.4, z: p.z + Math.sin(a) * r * spread, ground: ground + 0.05,
          vx: Math.cos(a) * r * out, vy: up * (0.3 + Math.random()), vz: Math.sin(a) * r * out, spin: (Math.random() - 0.5) * 13,
          pitch: Math.random() * 6, yaw: a, roll: 0, scale: scale * (0.8 + Math.random() * 0.5), age: 0, hits: 0,
        })
      }
    },
    update(dt) {
      for (let i = 0; i < count; i++) {
        const o = list[i]
        if (!o.on) continue
        o.age += dt
        o.vy -= 19 * dt
        o.x += o.vx * dt
        o.y += o.vy * dt
        o.z += o.vz * dt
        o.pitch += o.spin * dt
        if (o.y < o.ground) {
          o.y = o.ground
          o.vy = o.hits++ ? 0 : -o.vy * 0.3
          o.vx *= 0.4
          o.vz *= 0.4
          o.spin *= 0.4
          if (o.hits > 2) {
            o.on = false
            o.pitch = Math.round(o.pitch / Math.PI) * Math.PI
          }
        }
        all.set(i, o)
      }
    },
    // Loose tiles that shiver around the feet, before they go.
    hideAll() { for (let i = 0; i < count; i++) { all.hide(i); list[i].on = false } },
  })
}
export function rattle(st, count = 14) {
  const all = troop(st.root, st.mat, count, F.tuile)
  let here = null
  return {
    set(p, k, time) {
      if (!p || k <= 0) {
        if (here) for (let i = 0; i < count; i++) all.hide(i)
        here = null
        return
      }
      here = p
      for (let i = 0; i < count; i++) {
        const a = i * 2.4, r = 0.7 + 1.7 * Math.sqrt(i / count), s = Math.sin(time * (31 + i) + i * 3) * k
        all.set(i, { x: p.x + Math.cos(a) * r, y: p.y + 0.05 + Math.abs(s) * 0.16, z: p.z + Math.sin(a) * r, yaw: a + s * 0.2, pitch: s * 0.35, roll: s * 0.24, scale: Math.min(1, k * 3) })
      }
    },
  }
}
// The public: the game's own passers-by, faces and clothes included, with something
// to wave. They clap along, and jump when something happens. Nearest ones are finer.
export function crowd(st, spots) {
  const cheer = { k: 0.25 }, toys = [F.fan, F.pennant, F.clappers, F.fan], looks = [1, 5, 12, 2]
  const all = figurants(st.root, st.mat, { count: spots.length, looks, use: ['clap', 'cheer'], near: 6.5, gear: (look) => ({ right: (b) => toys[looks.indexOf(look)](b, look) }) })
  // One in six is a child, in the first row by nature.
  const people = spots.map((p, i) => ({ ...p, seed: st.luck.range(0, 9), scale: i % 6 === 4 ? st.luck.range(0.62, 0.72) : st.luck.range(0.93, 1.05) }))
  return st.add({
    count: spots.length,
    cheer(k = 1) { cheer.k = Math.max(cheer.k, k) },
    update(dt, time) {
      cheer.k += (0.22 - cheer.k) * (1 - Math.exp(-dt * 0.7))
      all.eye = st.hero()
      people.forEach((p, i) => {
        const w = time * (5 + p.seed * 0.3) + p.seed * 7, glad = cheer.k > 0.3 + 0.05 * p.seed || i % 5 === 0
        all.set(i, { x: p.x, y: p.y + (glad ? Math.max(0, Math.sin(w)) * 0.3 * cheer.k : 0), z: p.z, yaw: p.yaw + 0.16 * Math.sin(w * 0.5), roll: 0.05 * Math.sin(w * 0.5) * cheer.k, scale: p.scale, act: glad ? 'cheer' : 'clap' })
      })
      all.update(dt, time)
    },
    clear() { all.clear() },
  })
}
// Rows of people on both sides of a line, facing it, never in the way.
export function rows(st, map, line, from, to, step = 1.7) {
  const out = []
  for (let s = from; s < to; s += step) for (const side of [-1, 1]) {
    const p = line.at(s), room = Math.max(2.4, map.room(p.x, p.z))
    for (const d of [Math.min(5.4, room - 0.4), Math.min(6.3, room + 0.4)]) {
      const x = p.x + Math.cos(p.yaw) * side * d, z = p.z - Math.sin(p.yaw) * side * d
      if (d < 2.3 || !map.open(x, z)) continue
      out.push({ x: x + st.luck.range(-0.25, 0.25), z: z + st.luck.range(-0.25, 0.25), y: map.height(x, z), yaw: p.yaw + side * Math.PI / 2 })
    }
  }
  return out
}
// The ribbon: a strip that follows a moving hand, with a life of its own.
export function ribbon(st, { color = 0xe8352b, width = 0.3, length = 22, trail = 0.24 } = {}) {
  const n = length, points = new Float32Array(n * 6), index = [], nodes = Array.from({ length: n }, () => ({ x: 0, y: 0, z: 0 }))
  for (let i = 0; i < n - 1; i++) index.push(2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(points, 3))
  g.setIndex(index)
  const m = new T.MeshBasicMaterial({ color: hot(color, 1.35), side: T.DoubleSide })
  const mesh = new T.Mesh(g, m)
  mesh.frustumCulled = false
  st.root.add(mesh)
  let set = false
  const draw = (time, flutter) => {
    for (let i = 0; i < n; i++) {
      const p = nodes[i], w = width * (i > n - 3 ? 0.6 : 1), f = flutter * Math.sin(time * 7 - i * 0.9) * (i / n), l = flutter * Math.cos(time * 5 - i * 0.7) * (i / n)
      points.set([p.x + f, p.y + w / 2 + l * 0.6, p.z + l, p.x + f * 0.7, p.y - w / 2 + l * 0.6, p.z + l * 1.2], i * 6)
    }
    g.attributes.position.needsUpdate = true
  }
  return {
    mesh,
    show(v) { mesh.visible = v },
    tint(hex, k = 1.35) { m.color.copy(hot(hex, k)) },
    reset() { set = false },
    // Hangs from a hand and trails behind it.
    follow(p, dt, time, flutter = 0.12) {
      if (!set) for (const q of nodes) Object.assign(q, p)
      set = true
      Object.assign(nodes[0], p)
      for (let i = 1; i < n; i++) {
        const a = nodes[i - 1], q = nodes[i], dx = q.x - a.x, dy = q.y - a.y + dt * 0.5, dz = q.z - a.z, d = Math.hypot(dx, dy, dz)
        const k = d > trail ? trail / d : 1
        q.x = a.x + dx * k
        q.y = Math.max(p.y - 1.05, a.y + dy * k - dt * 0.4)
        q.z = a.z + dz * k
      }
      draw(time, flutter)
    },
    // Tied between two points, sagging, with its knots if it was torn.
    tie(a, b, time, sag = 0.18) {
      set = false
      nodes.forEach((q, i) => {
        const t = i / (n - 1)
        q.x = a.x + (b.x - a.x) * t
        q.y = a.y + (b.y - a.y) * t - sag * Math.sin(t * Math.PI)
        q.z = a.z + (b.z - a.z) * t
      })
      draw(time, 0.05)
    },
  }
}
// Things worn or carried by a person of the stage, one draw for all.
export function props(st, count, draw) {
  const all = troop(st.root, st.mat, count, draw)
  return { on: (i, p, yaw, more) => all.set(i, { x: p.x, y: p.y, z: p.z, yaw, ...more }), off: (i) => all.hide(i) }
}
// Weather around the player, in one draw. It never decides anything.
const airs = {
  pluie: { n: 260, size: [0.012, 0.62, 0.012], color: 0xbfd8e8, k: 0.9, v: [1.5, -19, 0.6], o: 0.42 },
  brume: { n: 46, size: [3.4, 0.9, 3.4], color: 0xcfd8dc, k: 0.72, v: [0.5, 0, 0.3], o: 0.1, high: 2.2 },
  feuilles: { n: 110, size: [0.1, 0.02, 0.15], color: 0xe08a34, k: 1, v: [2.2, -1.3, 1.1], o: 1, spin: 3 },
  sable: { n: 150, size: [0.4, 0.014, 0.014], color: 0xe2c48a, k: 1, v: [13, -0.5, 1.5], o: 0.55, high: 5 },
  vent: { n: 60, size: [1.5, 0.012, 0.012], color: 0xf2f4ea, k: 1, v: [17, 0.2, 3], o: 0.32, high: 9 },
  crue: { n: 120, size: [0.012, 0.4, 0.012], color: 0xb9d6df, k: 0.9, v: [1, -16, 0], o: 0.32 },
  eboulement: { n: 90, size: [0.05, 0.05, 0.05], color: 0xb0a48c, k: 0.9, v: [0.4, -2.4, 0.2], o: 0.7, spin: 2 },
}
export function weather(st, twist) {
  const a = airs[twist]
  if (!a) return null
  const mesh = new T.InstancedMesh(twist === 'brume' ? new T.SphereGeometry(0.5, 10, 6) : new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: hot(a.color, a.k), transparent: true, opacity: a.o, depthWrite: false }), a.n)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  st.root.add(mesh)
  const box = 34, tall = a.high ?? 15, list = Array.from({ length: a.n }, () => ({ x: Math.random() * box, y: Math.random() * tall, z: Math.random() * box, s: 0.7 + Math.random() * 0.6, r: Math.random() * 6 }))
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), at = new T.Vector3(), s = new T.Vector3()
  const wrap = (v, size) => ((v % size) + size) % size
  return st.add({
    gust: 1,
    update(dt) {
      const h = st.hero(), k = this.gust
      for (let i = 0; i < a.n; i++) {
        const o = list[i]
        o.x += a.v[0] * dt * k
        o.y += a.v[1] * dt
        o.z += a.v[2] * dt * k
        o.r += (a.spin ?? 0) * dt
        at.set(h.x - box / 2 + wrap(o.x - h.x, box), h.y - 1.2 + wrap(o.y - h.y, tall), h.z - box / 2 + wrap(o.z - h.z, box))
        if (a.spin) q.setFromEuler(e.set(o.r, o.r * 0.7, 0))
        else q.setFromEuler(e.set(0, a.size[0] > 0.2 && twist !== 'brume' ? -Math.atan2(a.v[2], a.v[0]) : 0, a.v[1] < -10 ? 0.06 : 0))
        mesh.setMatrixAt(i, m.compose(at, q, s.set(a.size[0] * o.s, a.size[1] * o.s, a.size[2] * o.s)))
      }
      mesh.instanceMatrix.needsUpdate = true
    },
  })
}
export { F, build, troop, circle, glow, shapes, Batch }
