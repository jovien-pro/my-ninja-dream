import { Vector3 } from 'three'
import { cart, shapes } from '../action/props.js'
import { figurants } from '../action/figurants.js'
import { draw } from './decor.js'
import { goods, lids, packs, sevenths } from './attirail.js'
import { along, beside, detour, flat, turn } from './rues.js'
import { load } from './regles.js'

// The convoy: a driver between the shafts, a cart, a trailer on a hook. Only
// the driver follows the road. Both axles are dragged behind, so the whole
// thing swings in the bends like real wheels do.
const shaft = 3.05, hook = 1.2, bar = 3.25
const bed = 0.915, size = 0.78
const beds = [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.46], [0.4, 0.46]] // cart, then two on the trailer
const seats = [...beds.map(([x, z]) => ({ on: 'lead', x, z })), { on: 'tail', x: -0.4, z: -0.3 }, { on: 'tail', x: 0.4, z: -0.3 }]

export function convoy(k, spot, count = load) {
  const { st, props } = k
  const lead = cart(st.root, st.mat, { x: spot.x, y: 0, z: spot.z }, spot.yaw)
  const tail = cart(st.root, st.mat, { x: spot.x, y: 0, z: spot.z }, spot.yaw)
  lead.root.rotation.order = tail.root.rotation.order = 'YXZ'
  const decor = (parent, p, paint) => {
    const g = k.put(p, paint)
    parent.add(g)
    return g
  }
  const flag = decor(lead.root, { x: 0.78, y: 0.9, z: 1.34 }, (b) => shapes.banner(b, ...props.banner))
  flag.scale.setScalar(0.62)
  const barrel = decor(tail.root, { x: 0, y: bed, z: 0.86 }, (b) => shapes.barrel(b))
  barrel.scale.setScalar(0.72)
  const lever = decor(lead.root, { x: -0.98, y: 1.02, z: -0.75 }, (b) => draw.brake(b))
  const seventh = decor(lead.root, { x: 0, y: bed + 0.9 * size, z: 0.03 }, sevenths[props.seventh])
  const lid = decor(seventh, { x: 0, y: 0.8, z: 0.45 }, lids[props.seventh])
  seventh.scale.setScalar(0.84)

  // Six of the same family, no two quite alike. Relay crates share one geometry.
  const model = props.cargo === 'caisse' ? k.put({}, goods.caisse) : null
  if (model) model.visible = false
  const crates = seats.map((seat, i) => {
    const mesh = model?.clone(true) ?? k.put({}, (b) => goods[props.cargo](b, i))
    mesh.visible = true
    mesh.scale.setScalar(size)
    return { i, seat, mesh, state: 'lost', p: { x: 0, y: 0, z: 0 }, fly: null, turn: (i % 3 - 1) * 0.05 }
  })
  function load1(o) {
    o.state = 'cart'
    ;(o.seat.on === 'lead' ? lead : tail).root.add(o.mesh)
    o.mesh.position.set(o.seat.x, bed, o.seat.z)
    o.mesh.rotation.set(0, o.turn, 0)
    o.mesh.visible = true
  }
  function detach(o, state) {
    o.state = state
    st.root.add(o.mesh)
    o.mesh.rotation.set(0, v.yaw + o.turn, 0)
  }

  const v = {
    lead, tail, crates, seventh, lid, lever, flag,
    front: { x: spot.x, y: 0, z: spot.z }, p: { x: 0, y: 0, z: 0 }, back: { x: 0, y: 0, z: 0 },
    yaw: spot.yaw, tailYaw: spot.yaw, s: 0, way: null, speed: 0, goal: 0, lean: 0, broken: 0, lift: 0, shake: 0, moved: 0,
    driver: null, riding: false,
    get length() { return v.way?.length ?? 0 },
    get left() { return v.length - v.s },
    count: () => crates.reduce((n, o) => n + (o.state === 'cart'), 0),
    // Everything that is not gone for good.
    kept: () => crates.reduce((n, o) => n + (o.state !== 'lost'), 0),
    // Point beside or behind the cart, in world metres.
    near: (right, ahead = 0) => k.on(beside({ x: v.p.x, z: v.p.z, yaw: v.yaw }, right, ahead), v.p.y),
    // Where nobody can stand, and a spot beside the cart where somebody can.
    room: () => [{ ...v.front, r: 0.9 }, { ...v.p, r: 1.5 }, { ...v.near(0, -2.4), r: 1.3 }, { ...v.back, r: 1.5 }],
    spot: (right, ahead, ...taken) => k.free(v.near(right, ahead), [...v.room(), ...taken.map((p) => ({ x: p.x, z: p.z, r: 0.8 }))]),
    rear: (ahead = 0) => k.on(beside({ x: v.back.x, z: v.back.z, yaw: v.tailYaw }, 0, ahead - 1.9), v.back.y),
    // What two axles and a shaft need to stand here: how much of it is in a wall?
    walled(q) {
      return [0, shaft, shaft + hook * 0.6, shaft + hook + bar, shaft + hook + bar + 1.2].filter((d) => !k.clear({ x: q.x + d * Math.sin(q.yaw), z: q.z + d * Math.cos(q.yaw) }, k.ground(q.x, q.z, q.y), 0.8)).length
    },
    set(q) {
      v.yaw = v.tailYaw = q.yaw
      Object.assign(v.front, { x: q.x, z: q.z, y: k.ground(q.x, q.z, q.y) })
      const back = (d) => ({ x: q.x + d * Math.sin(q.yaw), z: q.z + d * Math.cos(q.yaw) })
      Object.assign(v.p, back(shaft))
      Object.assign(v.back, back(shaft + hook + bar))
      v.p.y = k.ground(v.p.x, v.p.z, v.front.y)
      v.back.y = k.ground(v.back.x, v.back.z, v.front.y)
      pose(1)
    },
    // Follows a road that starts under the driver's feet.
    follow(points) {
      v.way = along(points)
      v.s = 0
    },
    load(n) { crates.forEach((o, i) => (i < n ? load1(o) : lose(o))) },
    // A crate falls: which one, and where it lands.
    drop(side = 0) {
      const o = [...crates].reverse().find((q) => q.state === 'cart')
      if (!o) return null
      const from = o.seat.on === 'lead' ? { ...v.p, yaw: v.yaw } : { ...v.back, yaw: v.tailYaw }
      let to = beside(from, (side || (o.i % 2 ? 1 : -1)) * 2.1, -0.6)
      if (!k.clear(to, from.y)) to = beside(from, 0, -2.6)
      return v.let(o, { x: from.x, y: from.y + 1.3, z: from.z }, to)
    },
    let(o, from, to = from) {
      detach(o, 'ground')
      const land = k.clear(to, from.y - 1.4, 0.4) ? to : k.map.nearest(to.x, to.z) ?? to
      Object.assign(o.p, { x: land.x, z: land.z, y: k.ground(land.x, land.z, from.y) })
      o.fly = { from: { ...from }, t: 0 }
      o.drift = null
      return o
    },
    steal(o) {
      detach(o, 'thief')
      return o
    },
    lose,
    restore(o) {
      const free = crates.filter((q) => q.state === 'cart').map((q) => q.seat), seat = seats.find((s) => !free.includes(s))
      if (seat && free.includes(o.seat)) o.seat = seat
      load1(o)
      st.bell(620)
      k.waves.ring({ x: v.p.x, y: v.p.y, z: v.p.z }, 3, 0xffd27a, 0.5)
    },
    tick(dt) {
      if (v.way) {
        v.speed += Math.sign(v.goal - v.speed) * Math.min(Math.abs(v.goal - v.speed), dt * (v.goal > v.speed ? 2.4 : 5))
        if ((ahead -= dt) <= 0) ahead = mend() ? 0.2 : 0.5
        const s = Math.min(v.length, v.s + (v.speed * dt) / (v.way.rate?.(v.s) ?? 1))
        v.moved = s > v.s ? v.speed * dt : 0
        v.s = s
        const q = v.way.at(s)
        v.front.x = q.x
        v.front.z = q.z
        v.heading = q.yaw
      } else v.moved = v.speed = 0
      pull(v.p, v.front, shaft, v.yaw)
      const yaw = Math.atan2(v.p.x - v.front.x, v.p.z - v.front.z)
      v.turning = turn(yaw - v.yaw)
      v.yaw = yaw
      const at = { x: v.p.x + hook * Math.sin(yaw), z: v.p.z + hook * Math.cos(yaw) }
      pull(v.back, at, bar, v.tailYaw)
      v.tailYaw = Math.atan2(v.back.x - at.x, v.back.z - at.z)
      const ease = 1 - Math.exp(-dt * 12)
      for (const q of [v.front, v.p, v.back]) q.y += (level(q) - q.y) * ease
      if (v.moved) {
        lead.roll(v.moved)
        tail.roll(v.moved)
      }
      pose(ease)
      if (v.driver) {
        if (v.riding) k.seat(v.driver, spotOn(lead.root, 0, bed, -1.02), v.yaw, 0)
        else if (v.pulling !== false) k.seat(v.driver, v.front, v.yaw + (v.speed > 0.2 ? 0 : v.glance ?? 0), v.speed)
      }
      company(dt)
      shelf(dt)
    },
  }
  function lose(o) {
    detach(o, 'lost')
    o.mesh.visible = false
    if (k.hands === o) k.release()
  }
  function pull(q, by, length, yaw) {
    const d = flat(q, by)
    if (d > 0.01) {
      q.x = by.x + ((q.x - by.x) / d) * length
      q.z = by.z + ((q.z - by.z) / d) * length
    } else {
      q.x = by.x + Math.sin(yaw) * length
      q.z = by.z + Math.cos(yaw) * length
    }
  }
  function pose() {
    const bump = v.shake * (Math.random() - 0.5)
    const place = (o, q, yaw, slope) => {
      o.root.position.set(q.x - 0.3 * Math.sin(yaw), q.y + Math.abs(bump) * 0.12, q.z - 0.3 * Math.cos(yaw))
      o.root.rotation.set(Math.max(-0.4, Math.min(0.4, slope)) + bump * 0.05, yaw, -v.lean * 0.27 + bump * 0.06)
    }
    place(lead, v.p, v.yaw, Math.atan2(v.front.y - v.p.y, shaft))
    place(tail, v.back, v.tailYaw, Math.atan2(v.p.y - v.back.y, bar + hook))
    if (v.broken) {
      const low = v.broken * (1 - v.lift)
      lead.root.rotation.z -= 0.24 * low
      lead.root.position.y += -0.16 * low + 0.34 * Math.max(0, v.lift - 0.4) * (v.hoist ?? 0)
    }
  }
  function spotOn(root, x, y, z) {
    const { position: p, rotation: r } = root, c = Math.cos(r.y), s = Math.sin(r.y)
    return { x: p.x + x * c + z * s, y: p.y + y - z * Math.sin(r.x), z: p.z - x * s + z * c }
  }
  // Crates that left the cart: in the air, on the ground, in somebody's arms.
  function shelf(dt) {
    const h = st.hero()
    for (const o of crates) {
      if (o.state === 'ground') {
        if (o.fly) {
          o.fly.t = Math.min(1, o.fly.t + dt / 0.55)
          const { from, t } = o.fly
          o.mesh.position.set(from.x + (o.p.x - from.x) * t, from.y + (o.p.y - from.y) * t + 3.2 * t * (1 - t), from.z + (o.p.z - from.z) * t)
          o.mesh.rotation.z = (1 - t) * 3.1
          if (t >= 1) {
            o.fly = null
            k.fx.spray(o.p, { count: 12, color: 0xb98a55, speed: 3, up: 2.5, size: 0.07 })
            k.waves.ring(o.p, 2.6, 0xffb35c, 0.6)
            st.bell(140)
          }
          continue
        }
        if (k.rule.drift) sail(o, dt)
        o.mesh.position.set(o.p.x, o.p.y + (k.rule.drift ? 0.06 * Math.sin(st.clock * 3 + o.i) : 0), o.p.z)
        if (!k.hands && k.close(h, o.p, 1.6)) {
          k.take(o)
          o.state = 'hero'
          st.bell(440)
        }
      } else if (o.state === 'hero') {
        o.mesh.position.set(h.x, h.y + 1.92, h.z)
        o.mesh.rotation.set(0, h.yaw, 0)
        const land = k.slips(o, dt)
        if (land) {
          o.state = 'ground'
          o.fly = { t: 0, from: { x: h.x, y: h.y + 1.9, z: h.z } }
          Object.assign(o.p, land)
        } else if (k.close(h, v.p, 3.4) || k.close(h, v.back, 3)) {
          k.release()
          v.restore(o)
          v.returned = (v.returned ?? 0) + 1
          k.tell('driver', k.words.back, { every: 6 })
        }
      } else if (o.state === 'thief' && o.by) {
        o.mesh.position.set(o.by.x, o.by.y + 1.5, o.by.z)
        o.mesh.rotation.y = o.by.yaw ?? 0
      }
    }
  }
  // With the flood, a fallen crate floats down the street, then out of it.
  function sail(o, dt) {
    if (!o.drift) {
      const a = k.luck.range(-Math.PI, Math.PI), runs = Array.from({ length: 8 }, (_, i) => a + (i * Math.PI) / 4)
      const reach = (r) => { let d = 1; while (d < 16 && k.map.open(o.p.x - Math.sin(r) * d, o.p.z - Math.cos(r) * d)) d++; return d }
      o.drift = { yaw: runs.reduce((x, y) => (reach(y) > reach(x) ? y : x)), left: 17 }
    }
    const { drift: d } = o, x = o.p.x - Math.sin(d.yaw) * k.rule.drift * dt, z = o.p.z - Math.cos(d.yaw) * k.rule.drift * dt
    if (k.map.open(x, z)) Object.assign(o.p, { x, z, y: k.ground(x, z, o.p.y) })
    if ((d.left -= dt) <= 0) {
      k.fx.spray(o.p, { count: 18, color: 0x8fbad2, speed: 3, up: 4 })
      lose(o)
      v.drowned = (v.drowned ?? 0) + 1
    }
  }
  // ---- Those who travel with the load. On foot beside the trailer, or on it
  // when nobody can keep up any more.
  const friends = props.party.slice(0, 2).map((role, i) => ({ side: i ? 1.75 : -1.75, person: k.actor(role, { x: spot.x, y: spot.y ?? 0, z: spot.z, yaw: spot.yaw }) }))
  v.party = Object.fromEntries(friends.map(({ person }, i) => [props.party[i], person]))
  // And a whole file of people behind, on the path the cart has really taken.
  const crew = props.file ? st.add(figurants(st.root, st.mat, { count: props.file.count, looks: props.file.looks ?? [1, 2, 5], use: ['stand', 'walk', 'run'], gear: props.file.pack ? { chest: packs[props.file.pack] } : null })) : null
  if (crew) k.mob = crew.people
  const trail = [], mouth = new Vector3()
  let puff = 0, ahead = 0
  // Rock walls take their real shape when one gets there: the road then goes around.
  function mend() {
    const h = st.hero(), { way } = v, inside = (s) => {
      const q = way.at(s), y = k.map.height(q.x, q.z)
      return st.floor(q.x, q.z, y) - y > 1.2
    }
    let a = v.s + 1
    while (a < v.s + 24 && a < way.length && !(flat(way.at(a), h) < 24 && inside(a) && inside(a + 0.8))) a += 0.8
    if (a >= v.s + 24 || a >= way.length) return false
    a = Math.max(v.s + 0.1, a - 1.6)
    let b = a + 2.4
    for (let free = 0; b < way.length && free < 4; b += 0.8) free = inside(b) ? 0 : free + 1
    if (b >= way.length) return false
    k.open({ ...v.front })
    const points = k.map.path(way.at(a), way.at(b)), last = points[points.length - 1]
    if (points.length < 2 || flat(last, way.at(b)) > 3 || along(points).length > 3 * (b - a) + 30) return false
    detour(way, a, b, [way.at(a), ...points.slice(1, -1), way.at(b)])
    return true
  }
  // A wheel that clips the corner of a wall does not climb on its roof.
  function level(q) {
    const h = st.floor(q.x, q.z, q.y + 0.4), street = k.map.height(q.x, q.z)
    return Math.abs(h - q.y) < 1 || Math.abs(h - street) < 1 ? h : Math.abs(street - q.y) < 3 || k.map.open(q.x, q.z) ? street : q.y
  }
  // At their place at once: the camera is already looking.
  v.gather = () => company(9)
  function company(dt) {
    friends.forEach(({ side, person }, i) => {
      if (v.riding) return k.seat(person, i ? { ...spotOn(tail.root, 0.02, bed + 0.68, 0.86) } : spotOn(tail.root, 0.36, bed, 0.34), v.tailYaw, 0)
      const at = beside({ x: v.back.x, z: v.back.z, yaw: v.tailYaw }, side, v.broken ? -1.4 : 0.2)
      // The cart stands still: a real place to wait, chosen once.
      const f = friends[i]
      if (!v.broken || (st.clock > (f.later ?? 0) && f.post && k.sunk(f.post))) {
        f.post = null
        f.later = st.clock + 2
      }
      const q = v.broken ? (f.post ??= k.free({ ...at, y: v.back.y }, v.room())) : k.map.open(at.x, at.z) ? at : beside({ x: v.back.x, z: v.back.z, yaw: v.tailYaw }, side * 0.35, -2.1)
      // Eased, so that a corner does not throw anybody across the street.
      const p = person.p, ease = flat(p, q) > 9 ? 1 : 1 - Math.exp(-dt * 4)
      k.seat(person, k.on({ x: p.x + (q.x - p.x) * ease, z: p.z + (q.z - p.z) * ease }, v.back.y), v.tailYaw, v.speed)
    })
    if (props.smoke && (puff -= dt) <= 0) {
      puff = 0.32
      v.seventh.getWorldPosition(mouth)
      k.fx.spray({ x: mouth.x, y: mouth.y + 1.05, z: mouth.z }, { count: 2, color: 0x8d8780, speed: 0.7, up: 2.2, size: 0.15, life: 1.7, fall: -0.6, spread: 0.12 })
    }
    if (!crew) return
    const head = trail[0]
    if (!head || flat(head, v.back) > 4) {
      // Nobody is born inside a wall: the file starts as far as the street goes.
      trail.length = 0
      for (let i = 0, d = 0; i < 60; i++) {
        const q = { x: v.back.x + d * Math.sin(v.tailYaw), z: v.back.z + d * Math.cos(v.tailYaw) }
        trail.push({ ...k.on(q, v.back.y), yaw: v.tailYaw })
        if (k.map.open(q.x + 1.2 * Math.sin(v.tailYaw), q.z + 1.2 * Math.cos(v.tailYaw))) d += 0.5
      }
    } else if (flat(head, v.back) > 0.45) {
      trail.unshift({ x: v.back.x, z: v.back.z, y: v.back.y, yaw: v.tailYaw })
      if (trail.length > 60) trail.pop()
    }
    crew.people.forEach((o, i) => {
      const row = i >> 1, q = trail[Math.min(trail.length - 1, 5 + row * 2)], s = (i % 2 ? 1 : -1) * (0.45 + 0.16 * Math.sin(i * 2.7))
      const to = beside(q, s, 0.3 * Math.sin(i * 1.9)), ease = o.on ? 1 - Math.exp(-dt * 6) : 1
      const x = o.on ? o.x + (to.x - o.x) * ease : to.x, z = o.on ? o.z + (to.z - o.z) * ease : to.z, moved = o.on ? Math.hypot(x - o.x, z - o.z) : 0, pace = moved / Math.max(dt, 1e-3)
      if (k.aside({ x, z })) return crew.hide(i)
      crew.set(i, { x, z, y: o.on ? o.y + (q.y - o.y) * ease : q.y, yaw: q.yaw, act: pace > 3.2 ? 'run' : pace > 0.25 ? 'walk' : 'stand', stride: (o.stride ?? 0) + moved })
    })
  }
  k.room = v.room
  // The lens never ends up inside a cart, under it, or behind its flag.
  k.screens = () => [
    ...[lead, tail].flatMap(({ root }) => [-1.1, 0, 1.1].map((z) => ({ ...spotOn(root, 0, 0, z), r: 1.05, tall: 1.75 }))), { ...spotOn(lead.root, 0.78, 0, 1.34), r: 0.45, tall: 3.3 },
    ...(v.seventh.parent === lead.root ? [{ ...v.p, r: 0.5, tall: 2.5 }] : []), ...(v.cover ? [v.cover()] : []),
  ]
  st.veil(lead.root, { r: 0.95, h: 2.3 })
  st.veil(tail.root, { r: 0.95, h: 1.7 })
  st.veil(flag, { r: 0.4, h: 2.4 })
  v.set(spot)
  v.load(count)
  return v
}
