import { build, draw, shapes } from './outils.js'
import { crowd, debris } from './decor.js'
import { towers } from './attirail.js'
import { beside, flat, sides, straight } from './rues.js'

// The last road: three makeshift brakes, then a wedding with a cake of five
// storeys exactly where the cart is going to stop, or not.
const tiers = [[0.62, 0.3], [0.5, 0.28], [0.38, 0.26], [0.27, 0.24], [0.17, 0.22]]

export function wedding(k, v, way, from) {
  const { st, words, rule, c, props } = k, tower = towers[props.tower]
  const total = way.length, E = total - from
  const width = (q, most) => { const r = sides(k.map, q, most); return Math.max(1.5, Math.min(r.left, r.right, most)) }
  const at = (u, slack = 3) => { const s = straight(way, u, slack), q = way.at(s); return { ...k.on(q, k.map.height(q.x, q.z)), yaw: q.yaw, s } }
  const stopAt = total - 5.2, cakeAt = way.at(total - 1.6)
  const feast = { ...k.on(cakeAt, k.map.height(cakeAt.x, cakeAt.z)), yaw: cakeAt.yaw }

  // ---- The table and what stands on it.
  const table = k.put(feast, (b) => draw.table(b))
  const cake = k.put(feast, () => {})
  let y = 0.84
  const storeys = tiers.map(([r, h], i) => {
    const g = build(cake, st.mat, { y }, (b) => tower.storey(b, i, r, h))
    y += h
    return g
  })
  const crumbs = debris(st.root, st.mat, 24, (b) => b.ball(0, 0, 0, 0.17, 0.12, 0.15, tower.crumb, 0, 8), { size: 0.2 })
  st.add(crumbs)
  // ---- Two rows of guests, in their best clothes.
  const [plum, teal] = k.props.guests.map((look) => crowd(st.root, st.mat, 11, (b) => draw.guest(b, ...look), { tall: 1.7, hero: st.hero }))
  const wide = Math.max(2, width(feast, 4.2) - 0.4)
  const seats = Array.from({ length: 22 }, (_, i) => {
    const row = i >> 1, side = i % 2 ? 1 : -1, q = way.at(total - 2.4 - row * 1.15), p = beside(q, side * wide * (row < 9 ? 1 : 0.9))
    const ok = k.map.open(p.x, p.z)
    return { ...(ok ? p : beside(q, side * 1.7)), y: 0, yaw: q.yaw + side * 1.57, seed: k.luck.next() * 6, back: q.yaw }
  })
  for (const p of seats) p.y = k.ground(p.x, p.z, feast.y)
  const cast = ['groom', 'bride', 'aunt'].map((who, i) => k.actor(who, k.free(k.on(beside(feast, [-0.7, 0.7, 2.6][i] > wide ? wide * 0.8 : [-0.7, 0.7, 2.6][i], i < 2 ? 1.4 : -1.2), feast.y), [{ ...feast, r: 1.2 }])))
  cast.forEach((p) => p.face(way.at(total - 12)))
  let mood = 'wait', step = 0
  function people(dt, time) {
    const near = total - v.s
    seats.forEach((p, i) => {
      if (k.aside(p)) return (i % 2 ? teal : plum).gone(i >> 1)
      const fear = mood === 'wait' ? Math.max(0, Math.min(1, (18 - near) / 10)) : 0, joy = mood === 'joy' ? 1 : 0
      ;(i % 2 ? teal : plum).put(i >> 1, {
        x: p.x + Math.sin(p.yaw) * 0.35 * fear, z: p.z + Math.cos(p.yaw) * 0.35 * fear,
        y: p.y + joy * 0.5 * Math.abs(Math.sin(time * 8 + p.seed)) + fear * 0.05 * Math.abs(Math.sin(time * 21 + p.seed)),
        yaw: p.yaw + 0.12 * Math.sin(time * 0.8 + p.seed), pitch: 0.24 * fear, roll: joy * 0.14 * Math.sin(time * 9 + p.seed),
      })
    })
  }

  // ---- Three brakes, in the order of the road.
  const marks = [0.27, 0.5, 0.73].map((u) => from + Math.max(12, u * E))
  const brakes = []
  const add = (o) => {
    Object.assign(o, { ready: false, used: false, t: 0 })
    o.ring = k.ring({ ...o.p }, 1.5, 0xffd27a)
    o.ring.off()
    brakes.push(o)
    return o
  }
  let furled = false, lying = 0
  function sail() {
    const q = at(marks[0]), w = Math.min(3.2, width(q, 3.6) - 0.2), pants = !!c.allies.linge
    for (const s of [-1, 1]) k.put({ ...k.on(beside(q, s * w), q.y), yaw: q.yaw }, draw.mast)
    const cloth = k.put({ ...q, y: q.y + 2.62 }, (b) => (pants ? draw.drawers(b) : draw.sail(b, w - 0.15)))
    if (pants) cloth.scale.setScalar(Math.min(1.25, w / 1.75))
    const left = k.on(beside(q, -w * 0.72, 0.4), q.y), right = k.on(beside(q, w * 0.72, 0.4), q.y)
    const slack = { x: q.x - (w - 0.2) * Math.cos(q.yaw), z: q.z + (w - 0.2) * Math.sin(q.yaw) }
    let held = pants, k1 = 0
    const o = add({ kind: 'toile', s: q.s, p: pants ? right : left })
    o.rule = pants ? words.brake.toile.pants : words.brake.toile.rule
    o.good = words.brake.toile.good
    o.text = () => (held ? words.text.tie : words.text.toile)
    o.name = () => (held ? words.spot.tie : words.spot.toile)
    o.try = (dt, input, h) => {
      if (!held && k.close(h, left, 1.9)) {
        held = true
        o.p = right
        o.ring.to(right)
        st.bell(494)
        return false
      }
      return held && k.close(h, right, 1.9)
    }
    o.draw = (dt) => {
      if (o.used) return
      const h = st.hero(), goal = o.ready ? 1 : 0
      k1 += (goal - k1) * (1 - Math.exp(-dt * 7))
      // Slack: the cloth hangs from the left post, or trails behind the hero.
      const carry = held && !o.ready && !pants, cx = carry ? (slack.x + h.x) / 2 : slack.x + (q.x - slack.x) * (pants ? 0.55 + 0.45 * k1 : k1), cz = carry ? (slack.z + h.z) / 2 : slack.z + (q.z - slack.z) * (pants ? 0.55 + 0.45 * k1 : k1)
      cloth.position.set(cx, q.y + (carry ? 1.9 : 1.5 + 1.12 * k1), cz)
      const s = carry ? Math.max(0.2, Math.min(1, flat(h, slack) / (2 * w))) : pants ? cloth.scale.y * (0.6 + 0.4 * k1) : 0.16 + 0.84 * k1
      cloth.scale.x = s
      cloth.rotation.y = carry ? Math.atan2(-(h.z - slack.z), h.x - slack.x) : q.yaw
      cloth.rotation.x = 0.1 * Math.sin(st.clock * 4)
    }
    o.use = () => {
      v.lead.root.add(cloth)
      cloth.position.set(0, 2.75, -1.5)
      cloth.rotation.set(0.35, 0, 0)
      cloth.scale.setScalar(pants ? 1 : 0.85)
      st.veil(cloth, { r: 1.3, h: 1.7, low: 1.6 })
      // It drives blind until the cart stops. Then it lies down on the shafts, and one
      // sees at last who has been travelling behind it.
      v.cover = () => ({ ...v.near(0, 1.5), r: 1.3, tall: furled ? 1.1 : 2.8 })
      st.add({ update(dt, time) {
        lying += ((furled ? 1 : 0) - lying) * (1 - Math.exp(-dt * 6))
        cloth.rotation.x = (0.3 + Math.min(1, v.speed / 5) * (0.4 + 0.12 * Math.sin(time * 13))) * (1 - lying) + 1.52 * lying
        cloth.position.y = 2.75 - 1.72 * lying
      } })
      k.fx.spray({ ...q, y: q.y + 2 }, { count: 40, color: 0xf1e6ca, speed: 6, up: 3, fall: 5 })
      st.bell(147)
    }
  }
  function flour() {
    const q = at(marks[1]), heap = k.put(q, (b) => draw.flour(b, props.sack)), spill = k.put({ ...q, y: q.y + 0.02 }, (b) => b.lathe(0, 0, 0, [[0, 2.5, 1.9], [0.05, 2, 1.4], [0.09, 0.2, 0.2]], props.dust, 0, 26))
    spill.visible = false
    const sacks = debris(st.root, st.mat, 6, (b) => b.ball(0, 0.3, 0, 0.3, 0.33, 0.27, props.sack, 0, 10), { size: 0.3 })
    st.add(sacks)
    const o = add({ kind: 'farine', s: q.s, p: q })
    o.rule = words.brake.farine.rule
    o.good = words.brake.farine.good
    o.text = () => words.text.farine
    o.name = () => words.spot.farine
    o.try = (dt, input, h) => (k.close(h, q, 2.3) && h.speed > 5.5) || (k.close(h, q, 2.8) && (input.act || input.strike)) || (k.close(h, q, 2.3) && st.still > 1)
    const cloud = (n) => k.fx.spray({ ...q, y: q.y + 0.4 }, { count: n, color: props.dust, speed: 7, up: 5, size: 0.24, life: 1.5, fall: 4, spread: 1.4 })
    o.on = () => {
      heap.visible = false
      spill.visible = true
      cloud(70)
      for (let i = 0; i < 6; i++) {
        sacks.put(i, { ...beside(q, (i - 2.5) * 0.4), y: q.y + 0.6, scale: 1 })
        sacks.toss(i, { x: Math.sin(i * 2), z: Math.cos(i * 2) }, 6, q.y)
      }
    }
    o.draw = () => {}
    o.use = () => {
      cloud(90)
      for (let i = 1; i < 6; i++) st.after(i * 0.25, () => k.fx.spray({ ...v.p, y: v.p.y + 0.3 }, { count: 22, color: props.dust, speed: 5, up: 3, size: 0.2, life: 1.2, fall: 4, spread: 1.2 }))
      st.bell(110)
    }
  }
  // The burglars pay their debt, eight on the ropes, one corner missing.
  function net() {
    const q = at(marks[2]), w = Math.min(3, width(q, 3.4)), mesh = k.put({ ...q, y: q.y + 0.02 }, shapes.net), crew = crowd(st.root, st.mat, 8, (b) => draw.burglar(b, ...props.gang), { tall: 1.6, hero: st.hero })
    mesh.rotation.order = 'YXZ'
    const seat = crew.list.map((_, i) => ({ side: i < 4 ? -1 : 1, i: i % 4, seed: i }))
    const o = add({ kind: 'filet', s: q.s, p: k.on(beside(q, w * 0.7, 1.2), q.y) })
    o.rule = words.brake.filet.rule
    o.good = words.brake.filet.good
    o.text = () => words.text.filet
    o.name = () => words.spot.filet
    o.voice = 'chief'
    let grip = 0, up = 0, drag = 0
    o.try = (dt, input, h) => {
      if (k.close(h, o.p, 1.9) && h.speed < 5) grip += dt / rule.crank
      if (k.close(h, o.p, 2.2) && (input.act || input.strike)) grip = 1
      o.fill = grip
      return grip >= 1
    }
    o.draw = (dt, time) => {
      up += ((o.ready ? 1 : 0) - up) * (1 - Math.exp(-dt * 6))
      const c0 = o.used ? way.at(Math.min(total - 7, v.s + 0.9)) : q, gy = o.used ? k.ground(c0.x, c0.z, q.y) : q.y
      drag = o.used ? Math.min(1, drag + dt * 2) : 0
      mesh.position.set(c0.x, gy + 0.9 * up, c0.z)
      mesh.rotation.set(1.35 * up, c0.yaw, 0)
      seat.forEach((p, j) => {
        const e = beside(c0, p.side * (Math.min(w, 1.7) + p.i * 0.42), 0.2 - drag * 1.4 - p.i * 0.3 * drag)
        if (k.aside(e)) return crew.gone(j)
        crew.put(j, {
          x: e.x, z: e.z, y: gy + (o.used && v.speed > 0.5 ? 0.12 * Math.abs(Math.sin(time * 15 + p.seed)) : 0),
          yaw: c0.yaw + (o.used ? Math.PI : p.side * 1.57), pitch: up * (0.3 + 0.25 * drag) + 0.05 * Math.sin(time * 5 + p.seed), roll: 0.05 * Math.sin(time * 7 + p.seed),
        })
      })
      if (o.used && v.speed > 1.5 && Math.random() < dt * 14) k.fx.spray({ ...c0, y: gy }, { count: 8, color: 0xcbb489, speed: 5, up: 2.5, spread: 1.8 })
    }
    o.use = () => st.bell(123)
  }
  sail()
  flour()
  net()

  return {
    brakes, stopAt, total, feast, cast, seats, storeys, cake, table, crumbs,
    set mood(m) { mood = m },
    // The place to stand: between the cart and the cake.
    stand: { ...k.on(way.at(stopAt + 1.5), feast.y), yaw: way.at(stopAt).yaw },
    furl() { furled = true },
    // Three steps back, with dignity.
    retreat() { step = 1 },
    // Storeys that fall, from the top.
    fall(n, power = 4) {
      for (let i = 0; i < n; i++) {
        const g = storeys.pop()
        if (!g) return
        const p = { x: feast.x, y: feast.y + g.position.y, z: feast.z }
        g.visible = false
        k.fx.spray(p, { count: 26, color: tower.crumb, speed: power, up: 4, size: 0.12 })
        for (let j = 0; j < 5; j++) {
          const id = (n * 5 + i * 5 + j) % 24
          crumbs.put(id, { ...p, scale: 1, pitch: 0, roll: 0, yaw: j })
          crumbs.toss(id, { x: Math.sin(j * 1.3 + i), z: Math.cos(j * 1.3 + i) }, power, feast.y)
        }
      }
    },
    update(dt, time) {
      people(dt, time)
      if (step > 0) {
        const d = Math.min(step, dt * 0.55)
        step -= d
        const m = d * (k.map.open(feast.x - 1.6 * Math.sin(feast.yaw), feast.z - 1.6 * Math.cos(feast.yaw)) ? 1 : 0)
        feast.x -= m * Math.sin(feast.yaw)
        feast.z -= m * Math.cos(feast.yaw)
        for (const g of [table, cake]) g.position.set(feast.x, feast.y + 0.03 * Math.abs(Math.sin(time * 6)), feast.z)
      }
      for (const [i, g] of storeys.entries()) g.rotation.z = 0.006 * i * Math.sin(time * 3 + i) * (mood === 'wait' && total - v.s < 16 ? 4 : 1)
      for (const o of brakes) o.draw(dt, time)
    },
  }
}
