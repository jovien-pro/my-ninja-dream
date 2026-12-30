import { Group } from 'three'
import { build, troop, circle } from '../action/props.js'
import { chaise, figure } from './formes.js'
import { swapTime } from './regles.js'
import { ahead, beside, flat } from './rue.js'

const smooth = (k) => k * k * (3 - 2 * k)

// Three identical sedan chairs that change places on the way. One of them has
// two feet too many underneath.
//   s: where the middle one is on `line`;  true chair: index `real`
export function chairs(st, map, line, people, first, real, habits) {
  const { root, mat, floor } = st, feet = troop(root, mat, 2, figure.leg)
  const list = [0, 1, 2].map((i) => {
    const g = new Group(), curtain = build(g, mat, {}, chaise.curtain)
    root.add(g)
    build(g, mat, {}, chaise.box)
    return { i, g, curtain, slot: i, along: (i - 1) * 5.4, x: 0, y: 0, z: 0, yaw: 0, up: 1, open: 0, wide: 0, step: 0, real: i === real }
  })
  let swap = null, s = 7, speed = 0
  const seats = [0, 1, 2]
  const self = {
    list,
    get s() { return s },
    get speed() { return speed },
    get swapping() { return !!swap },
    real: list[real],
    // Two neighbours trade places; whoever overtakes goes wide.
    trade([a, b], i, tries) { swap = { a: list[seats[a]], b: list[seats[b]], a0: (a - 1) * 5.4, b0: (b - 1) * 5.4, t: 0, whole: swapTime(i, tries) * (Math.abs(a - b) > 1 ? 1.25 : 1) }; [seats[a], seats[b]] = [seats[b], seats[a]] },
    update(dt, time, { pace = 0, down = false } = {}) {
      speed += (pace - speed) * (1 - Math.exp(-dt * 3))
      s = Math.min(line.length - 6, s + speed * dt)
      if (swap) {
        swap.t += dt
        const k = Math.min(1, swap.t / swap.whole), e = smooth(k), wide = Math.sin(k * Math.PI)
        swap.a.along = swap.a0 + (swap.b0 - swap.a0) * e
        swap.b.along = swap.b0 + (swap.a0 - swap.b0) * e
        swap.a.wide = 1.15 * wide
        swap.b.wide = -1.15 * wide
        if (k >= 1) swap = null
      }
      for (const c of list) {
        const d = Math.min(line.length, Math.max(0, s + c.along)), on = line.at(d), q = beside(map, on, on.yaw, c.wide), f = line.at(Math.min(line.length, d + 1.6)), r = line.at(Math.max(0, d - 1.6))
        const moved = c.set ? Math.hypot(q.x - c.x, q.z - c.z) : 0
        c.set = true
        c.x = q.x
        c.z = q.z
        c.y = floor(q.x, q.z, c.y || st.hero().y)
        c.yaw = Math.hypot(f.x - r.x, f.z - r.z) > 0.3 ? Math.atan2(r.x - f.x, r.z - f.z) : on.yaw
        c.step += moved
        c.up += ((down ? 0 : 1) - c.up) * (1 - Math.exp(-dt * 5))
        const v = moved / Math.max(dt, 1e-4), bob = Math.min(1, v / 2) * 0.03 * Math.abs(Math.sin(c.step * 3.6)), lift = -0.42 * (1 - c.up)
        // Someone walks inside: this one leans to his bad side at every step.
        const limp = c.real ? (habits.pied === 'gauche' ? 1 : -1) * 0.075 * Math.max(0, Math.sin(c.step * 4.1)) * Math.min(1, v) : 0
        c.g.position.set(c.x, c.y + bob + lift, c.z)
        c.g.rotation.set(0, c.yaw, limp, 'YXZ')
        const k = 1 - 0.86 * c.open
        c.curtain.scale.y = k
        c.curtain.position.y = 1.62 * (1 - k)
        for (let n = 0; n < 4; n++) {
          const p = ahead(c, c.yaw, n < 2 ? 1.75 : -1.75, n % 2 ? 0.8 : -0.8)
          people.set(first + c.i * 4 + n, { act: n % 2 ? 'poleLeft' : 'poleRight', x: p.x, y: floor(p.x, p.z, c.y), z: p.z, yaw: c.yaw, step: c.step + n * 0.4, speed: v, lean: down ? 0.02 : 0.1, nod: down ? 0.4 * Math.sin(time + n * 2 + c.i) : 0 })
        }
        if (c.real) for (const e of [0, 1]) {
          if (c.gone) feet.hide(e)
          else {
            const p = ahead(c, c.yaw, 0, e ? 0.13 : -0.13)
            feet.set(e, { x: p.x, y: c.y + 0.503, z: p.z, yaw: c.yaw, pitch: 0.6 * Math.sin(c.step * 3.6 + e * Math.PI) * Math.min(1, v) })
          }
        }
      }
    },
  }
  return self
}

// Where one stands to lift a curtain: the side of the chair with more street.
export function doors(st, map, list) {
  return list.map((c) => {
    const sides = [-1, 1].map((e) => beside(map, c, c.yaw, e * 1.9)), p = flat(sides[0], c) > flat(sides[1], c) ? sides[0] : sides[1]
    const spot = { x: p.x, z: p.z, y: st.floor(p.x, p.z, c.y), chair: c, ring: null, done: false }
    spot.ring = st.add(circle(st.root, { ...spot, r: 1.25, color: 0xffd27a }))
    return spot
  })
}
