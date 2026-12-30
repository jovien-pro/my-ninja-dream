import { Color } from 'three'
import { circle } from '../action/props.js'
import { figurants } from '../action/figurants.js'
import { umbrella } from './formes.js'
import { flat, beside, towards } from './rue.js'

// The market crowd: the game's own passers-by, faces and clothes included.
const looks = [1, 7, 12, 3, 25], coats = [0xb4523c, 0x3f6d78, 0xc99a3e, 0x6a5a8c, 0x5f7f52]
// Half the forearm's way up, and the umbrella leans back over the head.
const canopies = [0xf0e6d2, 0xc9604a, 0x7fa0b0, 0xd9ab52, 0x8f7fa6]
const sheltered = (look) => ({ right: (b) => b.place(0, 0, 0, [-2.05, 0, 0], (q) => umbrella(q, canopies[looks.indexOf(look)] ?? canopies[0])) })

//   bearers: how many of the last ones are at work, in the same blue coat
export function crowd(st, count, { rain = false, bearers = 0 } = {}) {
  const { root, mat, luck } = st, free = count - bearers
  const still = rain ? 'shade' : 'stand', walk = rain ? 'shadeWalk' : 'walk'
  const town = st.add(figurants(root, mat, { count: Math.max(1, free), looks, colors: coats, use: rain ? [still, walk] : [still, 'chat', walk, 'run'], near: 7, close: rain ? [still, walk] : [still, 'chat', walk], tints: true, gear: rain ? sheltered : null }))
  const crew = bearers ? st.add(figurants(root, mat, { count: bearers, looks: [21, 57], colors: [0x3d4a66], use: bearers > 6 ? ['poleLeft', 'poleRight'] : ['stand', 'haul', 'torch', 'carry'], near: 7 })) : null
  const pace = new Float32Array(count), sizes = []
  // Same cloth, never quite the same colour twice.
  const washes = Array.from({ length: count }, () => new Color().setHSL(luck.next?.() ?? luck.range(0, 1), 0.35, luck.range(0.8, 0.94)))
  const of = (i) => (i < free ? [town, i] : [crew, i - free])
  for (let i = 0; i < count; i++) {
    const [set, k] = of(i)
    sizes.push(set.people?.[k].size ?? 1)
  }
  st.add({ update() { town.eye = st.hero(); if (crew) crew.eye = town.eye } })
  return {
    count,
    // Where a hat sits on this one, metres above the feet.
    brow: (i) => 1.6 * sizes[i],
    // step: metres walked, drives the legs. nod and lean: radians. act: another pose.
    set(i, { x, y, z, yaw, step = 0, speed = 0, lean = 0, nod = 0, hop = 0, roll = 0, act = null }) {
      const [set, k] = of(i)
      pace[i] += (speed - pace[i]) * 0.2
      const v = Math.min(speed + 0.2, pace[i]), moves = v > 0.28
      const pose = act ?? (set === crew ? (moves ? 'haul' : 'stand') : v > 3 && !rain ? 'run' : moves ? walk : !rain && i % 3 ? 'chat' : still)
      set.set(k, { x, y: y + hop, z, yaw: yaw + 0.4 * nod, pitch: -lean, roll, stride: step, act: pose, tint: washes[i] })
    },
    hide(i) {
      const [set, k] = of(i)
      set.hide(k)
    },
  }
}

// Groups to blend into, laid along a walk. Some chat in a ring, some stroll.
//   spots: [{ s, side }] on `line`, or free places [{ x, z }]
export function groups(st, map, people, first, rules, list, { size = 5, line = null } = {}) {
  const { luck, floor } = st, all = []
  let next = first
  for (const [i, spot] of list.entries()) {
    const stroll = !!line && spot.s !== undefined && i % 3 === 2, members = []
    const at = line && spot.s !== undefined ? line.at(spot.s) : spot
    const home = spot.s !== undefined ? beside(map, at, at.yaw, spot.side ?? 0) : { x: at.x, z: at.z }
    const n = size - (i % 2)
    for (let k = 0; k < n && next < people.count; k++) members.push({ i: next++, a: (k / n) * Math.PI * 2 + luck.range(-0.25, 0.25), r: luck.range(0.95, 1.25), beat: luck.range(0, 7), y: null })
    const y = floor(home.x, home.z, st.hero().y)
    const g = {
      ...home, y, home, members, stroll, s: spot.s ?? 0, side: spot.side ?? 0, open: true, flee: 0, away: 0, step: 0, facing: at.yaw ?? 0, clock: luck.range(0, 20),
      ring: st.add(circle(st.root, { ...home, y, r: rules.blend, color: 0x7fd6c2 })),
    }
    g.ring.show(false)
    all.push(g)
  }
  let frame = 0
  return {
    all,
    get used() { return next - first },
    // The nearest group that hides someone at p, or null.
    around(p, extra = 0) {
      let best = null, gap = rules.blend + extra
      for (const g of all) {
        if (!g.open || g.flee > 0) continue
        const d = flat(g, p)
        if (d < gap) {
          gap = d
          best = g
        }
      }
      return best
    },
    nearest(p) {
      let best = null, gap = Infinity
      for (const g of all) if (g.open && !(g.flee > 0) && flat(g, p) < gap) {
        gap = flat(g, p)
        best = g
      }
      return best
    },
    scatter(p, radius, seconds) { for (const g of all) if (flat(g, p) < radius) g.flee = seconds },
    open(v) { for (const g of all) g.open = v },
    update(dt, time, { alert = false } = {}) {
      const h = st.hero()
      frame++
      for (const [n, g] of all.entries()) {
        g.clock += dt
        const d = flat(h, g), was = { x: g.x, z: g.z }
        g.flee = Math.max(0, g.flee - dt)
        g.away += ((g.flee > 0 || !g.open ? 1 : 0) - g.away) * (1 - Math.exp(-dt * 5))
        let speed = 0
        if (g.stroll && g.flee <= 0) {
          // Up and down eight metres of street, with a halt at each end.
          const leg = 9, cycle = (g.clock * 1.05) % (leg * 2 + 8), out = cycle < leg ? cycle : cycle < leg + 4 ? leg : cycle < leg * 2 + 4 ? leg * 2 + 4 - cycle : 0
          const at = line.at(g.s + out - leg / 2), q = beside(map, at, at.yaw, g.side)
          g.x += (q.x - g.x) * (1 - Math.exp(-dt * 3))
          g.z += (q.z - g.z) * (1 - Math.exp(-dt * 3))
          const moved = Math.hypot(g.x - was.x, g.z - was.z)
          speed = moved / Math.max(dt, 1e-4)
          g.step += moved
          if (speed > 0.25) g.facing = towards(was, g)
          g.y = floor(g.x, g.z, g.y)
          g.ring.move(g)
        }
        const near = d < 26 && g.open && g.flee <= 0
        g.ring.show(near)
        if (near) g.ring.tint(d < rules.blend ? 0x9dffcf : 0x7fd6c2, alert ? 2.6 : 1.1)
        // Far groups move their heads less often, nobody can tell.
        if (d > 55 && (frame + n) % 4) continue
        for (const m of g.members) {
          const wide = 1 + g.away * 1.7, r = m.r * (g.stroll ? 0.95 : 1) * wide
          const x = g.x + Math.cos(m.a) * r, z = g.z + Math.sin(m.a) * r
          if (m.y === null || g.stroll || g.away > 0.02) m.y = floor(x, z, g.y + 0.5)
          if (Math.abs(m.y - g.y) > 1.6) m.y = g.y
          const chat = Math.sin(time * 1.1 + m.beat), centre = towards({ x, z }, g)
          const yaw = g.flee > 0 ? centre + Math.PI : g.stroll && speed > 0.25 ? g.facing : centre
          people.set(m.i, { x, y: m.y, z, yaw, step: g.step + (g.flee > 0 ? g.clock * 5 : 0), speed: g.flee > 0 && g.away < 0.95 ? 5 : speed, nod: 0.3 * Math.sin(time * 0.7 + m.beat * 2), lean: 0.03 + 0.04 * chat, hop: Math.max(0, chat - 0.93) * 0.5, roll: 0.02 * Math.sin(time + m.beat) })
        }
      }
    },
  }
}

// Single passers-by who cross the whole scene: the noise of a market.
export function strollers(st, map, people, first, count, line, length) {
  const list = Array.from({ length: Math.max(0, Math.min(count, people.count - first)) }, (_, k) => ({ i: first + k, s: st.luck.range(0, length), dir: k % 2 ? 1 : -1, v: st.luck.range(1.1, 1.9), side: (k % 2 ? 1 : -1) * st.luck.range(0.5, 1.7), y: null, step: 0 }))
  return {
    list,
    update(dt) {
      const h = st.hero()
      for (const w of list) {
        w.s += w.dir * w.v * dt
        if (w.s < 0 || w.s > length) w.dir *= -1
        w.s = Math.min(length, Math.max(0, w.s))
        w.step += w.v * dt
        const at = line.at(w.s), q = beside(map, at, at.yaw, w.side)
        if (w.x === undefined) Object.assign(w, q)
        w.x += (q.x - w.x) * (1 - Math.exp(-dt * 4))
        w.z += (q.z - w.z) * (1 - Math.exp(-dt * 4))
        if (flat(h, w) > 75) {
          people.hide(w.i)
          w.y = null
          continue
        }
        w.y = st.floor(w.x, w.z, w.y ?? h.y)
        people.set(w.i, { x: w.x, y: w.y, z: w.z, yaw: at.yaw + (w.dir > 0 ? 0 : Math.PI), step: w.step, speed: w.v })
      }
    },
  }
}
