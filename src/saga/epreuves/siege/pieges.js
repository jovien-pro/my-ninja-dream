import * as T from 'three'
import { V, WOOD, CLOTH, PI, STONE } from '../../../geo.js'
import { piece, gear } from './machines.js'
import { holdsOf } from './regles.js'

// The traps of the hero, once set: what they look like, whom they catch, and
// what is left of them for the last ride.
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const disc = (color, opacity) => new T.MeshBasicMaterial({ color, transparent: true, opacity, side: T.DoubleSide, depthWrite: false })

// Painted cobbles on canvas, over a pit of rice paste.
function canvas(b) {
  b.box(0, 0.035, 0, 3.3, 0.05, 2.7, 0x8f8a80, 0.01, STONE)
  for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) {
    const x = -1.42 + i * 0.55 + (j % 2) * 0.13, z = -1.1 + j * 0.54
    b.box(Math.min(1.42, x), 0.066, z, 0.48, 0.012, 0.46, (i * 3 + j * 5) % 4 ? 0x9b958a : 0x7f796f, 0, STONE)
  }
}
const slung = (wide) => (b) => {
  const n = 9, half = wide / 2, sag = (x) => 3.35 - 0.5 * (1 - (x / half) ** 2)
  for (let j = -2; j <= 2; j++) b.pipe(Array.from({ length: n }, (_, i) => { const x = -half + (i * wide) / (n - 1); return V(x, sag(x) + 0.05 * Math.abs(j), j * 0.42) }), 0.022, 0xc9b27c, CLOTH, 4)
  for (let i = 0; i <= Math.round(wide / 0.55); i++) {
    const x = -half + i * 0.55
    if (x <= half) b.pipe([V(x, sag(x) + 0.1, -0.86), V(x, sag(x), 0), V(x, sag(x) + 0.1, 0.86)], 0.018, 0xb59c63, CLOTH, 4)
  }
  for (const s of [-1, 1]) b.pipe([V(s * half, 0, 0), V(s * half, 3.5, 0)], 0.07, 0x5a3a24, WOOD, 6)
}

export function traps(camp) {
  const { st, plan, law, memo } = camp, { road } = plan
  const items = [], logs = camp.ground.troop(st.mat, 12, (b) => b.pipe([V(-1.5, 0, 0), V(1.5, 0, 0)], [0.29, 0.27], 0x7a4d2a, WOOD, 10))
  let rolls = 0
  function build(item) {
    const p = road.at(item.d, item.u), w = road.width(item.d)
    item.p = p
    if (item.id === 'filet') {
      const c = road.at(item.d, 0), side = (w.right - w.left) / 2
      item.node = piece(st.root, st.mat, { x: c.x + Math.cos(c.yaw) * side, y: c.y, z: c.z - Math.sin(c.yaw) * side, yaw: c.yaw }, slung(w.all))
      item.p = { ...road.at(item.d, 0) }
    } else if (item.id === 'huile') {
      item.pools = item.points.map((q) => {
        const mesh = new T.Mesh(new T.CircleGeometry(1.15, 18).rotateX(-PI / 2), disc(0xd9a02e, 0.5))
        mesh.position.set(q.x, q.y + 0.05, q.z)
        st.root.add(mesh)
        return mesh
      })
    } else if (item.id === 'troncs') item.node = piece(st.root, st.mat, { ...p, yaw: p.yaw + PI / 2 }, gear.logs)
    else {
      item.node = piece(st.root, st.mat, { ...p, yaw: p.yaw }, canvas)
      item.paste = new T.Mesh(new T.CircleGeometry(1.75, 26).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0xf3ecdc }))
      item.paste.position.set(p.x, p.y + 0.05, p.z)
      item.paste.visible = false
      st.root.add(item.paste)
    }
    return item
  }
  function spring(item) {
    item.armed = false
    const saved = memo.traps.find((t) => t.key === item.key)
    if (saved) saved.used = true
    st.bell(262)
  }
  const said = { filet: 'piege.filet', huile: 'piege.huile', troncs: 'piege.troncs', trappe: 'piege.trappe' }
  const speak = (id) => camp.tell(said[id], { every: 9 })
  const self = {
    items,
    // `live`: the traps answer. During the preparation they only wait.
    live: true,
    get left() { return items.filter((o) => o.armed) },
    place(id, d, u, points = null, key = memo.traps.length + 1) {
      const item = build({ id, d, u, points, key, armed: true, left: holdsOf(law, id) })
      items.push(item)
      return item
    },
    remove(item) {
      items.splice(items.indexOf(item), 1)
      // No longer under the root: nobody else will free it.
      for (const o of [item.node, item.paste, ...(item.pools ?? [])]) {
        o?.traverse((m) => {
          m.geometry?.dispose()
          if (m.material && m.material !== st.mat) m.material.dispose()
        })
        o?.removeFromParent()
      }
      memo.traps = memo.traps.filter((t) => t.key !== item.key)
    },
    fire(item, up = true) {
      if (!item.armed) return
      spring(item)
      if (item.id === 'troncs') {
        item.node.visible = false
        item.roll = { d: item.d, v: up ? 13 : -9, caught: 0, base: (rolls++ % 2) * 6 }
        speak('troncs')
      } else if (item.id === 'filet') item.fall = 0
      else if (item.id === 'trappe') self.tear(item)
      camp.fx.spray(item.p, { count: 18, color: 0xcbb489, up: 4 })
    },
    tear(item) {
      item.node.visible = false
      item.paste.visible = true
      camp.fx.spray(item.p, { count: 22, color: 0xfff6e2, up: 6, speed: 4, size: 0.12 })
    },
    // Called for everybody who walks down the avenue.
    check(a) {
      if (!self.live || a.road !== road) return
      for (const item of items) {
        if (!item.armed || Math.abs(a.d - item.d) > 6) continue
        if (item.id === 'filet' && a.d < item.d + 0.2 && a.d > item.d - 1.6) {
          self.fire(item)
          const under = camp.crowd.list.filter((o) => (o.state === 'va' || o.state === 'libre') && !(o.wait > 0) && o.road === road && o.d > item.d - 2.5 && o.d < item.d + 4.5 && !o.heavy).slice(0, item.left)
          for (const o of under) {
            o.d = item.d + (o.d - item.d) * 0.35
            camp.crowd.hold(o, 'pris', 5)
            camp.gaveUp(o, 'filet')
          }
          speak('filet')
        } else if (item.id === 'huile' && a.slips < 1 && item.points.some((q) => flat(q, a.pose) < 1.35)) {
          camp.crowd.slip(a)
          if (a.seed > 0.5) camp.gaveUp(a, 'huile')
          speak('huile')
          if (law.oilRunsDry && --item.left <= 0) spring(item)
        } else if (item.id === 'troncs' && a.d < item.d + 0.9 && a.d > item.d - 0.5) self.fire(item)
        else if (item.id === 'trappe' && Math.abs(a.d - item.d) < 1.2 && flat(item.p, a.pose) < 1.75) {
          self.tear(item)
          camp.crowd.hold(a, 'colle', 5.5)
          camp.gaveUp(a, 'trappe')
          speak('trappe')
          if (--item.left <= 0) spring(item)
        }
        if (a.state !== 'va') return
      }
    },
    update(_, time) {
      const { dt, hero } = camp
      for (const item of items) {
        if (item.fall !== undefined && item.fall < 6) {
          item.fall += dt
          item.node.position.y = item.p.y - 3.2 * Math.min(1, (item.fall / 0.3) ** 2)
          if (item.fall >= 6) item.node.visible = false
        }
        if (item.spill && (item.spill -= dt) <= 0) item.spill = 0
        if (item.id === 'troncs' && item.armed && self.live && camp.fast > 2.5 && flat(hero, item.p) < 1.9) self.fire(item, hero.d <= item.d + 0.4)
        const r = item.roll
        if (!r) continue
        r.v -= Math.sign(r.v) * Math.min(Math.abs(r.v), 2.6 * dt)
        r.d += (r.v - (Math.abs(r.v) > 0.2 ? law.current : 0)) * dt
        const width = road.width(r.d)
        for (let i = 0; i < 6; i++) {
          const p = road.at(r.d - i * 0.62 * Math.sign(r.v || 1), (i % 2 ? 0.3 : -0.3) * (width.all > 6 ? 1.2 : 0.6))
          logs.set(r.base + i, { x: p.x, y: p.y + 0.3 + 0.1 * Math.abs(Math.sin(r.d * 2 + i)), z: p.z, yaw: p.yaw + 0.12 * Math.sin(i * 5), pitch: r.d * 3.2 })
        }
        if (Math.abs(r.v) > 1.5) for (const a of camp.crowd?.list ?? []) {
          if ((a.state !== 'va' && a.state !== 'libre') || a.wait > 0 || a.road !== road || a.heavy || Math.abs(a.d - r.d) > 1.6 || r.caught >= holdsOf(law, 'troncs')) continue
          r.caught++
          camp.crowd.knock(a, null, { force: 7 })
          camp.gaveUp(a, 'troncs')
        }
        if (Math.abs(r.v) < 0.05) {
          item.roll = null
          for (let i = 0; i < 6; i++) logs.hide(r.base + i)
          camp.fx.spray(road.at(r.d), { count: 14, color: 0x9a6b3c })
        }
      }
    },
  }
  for (const t of memo.traps) if (!t.used) self.place(t.id, t.d, t.u, t.points, t.key)
  return self
}
