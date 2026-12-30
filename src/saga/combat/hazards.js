// Ground attacks announced before they strike. Logic only, in the coordinates
// of the duel, so the same patterns run in the game and in a Node test. The
// drawing is in hazardView.js and reads `list`.
//
//   circle { x, z, r }            strikes once when the warning ends
//   ring   { x, z, to, speed }    travels outwards: jump it, or slip through it
//   lane   { x, z, yaw, length, width }
//   flood  { x, z, r, islands }   everything but the islands
//   pool   { x, z, r, stay }      keeps burning after the warning
export const stepOver = 0.42
const margin = 0.22 // forgiving: the drawn edge is a little wider than the real one
const heights = { ring: stepOver, flood: 0.55, circle: 1.7, lane: 1.7, pool: 0.5 }

export function inside(h, q) {
  const dx = q.x - h.x, dz = q.z - h.z, d = Math.hypot(dx, dz)
  if (h.shape === 'ring') return Math.abs(d - h.reach) < h.width / 2 + 0.24
  if (h.shape === 'lane') {
    const along = -dx * Math.sin(h.yaw) - dz * Math.cos(h.yaw), across = dx * Math.cos(h.yaw) - dz * Math.sin(h.yaw)
    return along > -0.3 && along < h.length && Math.abs(across) < h.width / 2 - margin
  }
  if (h.shape === 'flood') return d < h.r && !h.islands.some((i) => Math.hypot(q.x - i.x, q.z - i.z) < i.r + margin)
  return d < h.r - margin
}

export function hazards({ hurt, dodged = () => {}, news = () => {} }) {
  const list = [], queue = []
  let serial = 0, author = null
  function add(spec, delay = 0) {
    const h = { warn: 1.1, power: 11, width: 0.8, speed: 7, stay: 0, tick: 0.75, owner: author, ...spec, id: ++serial, age: -delay, state: 'wait', reach: spec.from ?? 0.6, touched: 0 }
    list.push(h)
    return h
  }
  function touch(h, hero) {
    if (!inside(h, hero) || hero.y - hero.floor > heights[h.shape]) return false
    if (hero.evading) {
      if (!h.credited) dodged(h)
      h.credited = true
      return false
    }
    h.touched++
    hurt(h.power, h)
    return true
  }
  return {
    list,
    add,
    // A pattern that depends on where people are when it happens.
    after(delay, make) {
      queue.push({ delay, make, owner: author })
    },
    // Everything announced inside `make` belongs to one opponent.
    by(owner, make) {
      const before = author
      author = owner
      make()
      author = before
    },
    update(dt, hero) {
      for (let i = queue.length - 1; i >= 0; i--) if ((queue[i].delay -= dt) <= 0) {
        const [{ make, owner }] = queue.splice(i, 1)
        this.by(owner, make)
      }
      for (let i = list.length - 1; i >= 0; i--) {
        const h = list[i], before = h.age
        h.age += dt
        if (h.age < 0) continue
        if (before <= 0) {
          h.state = 'warn'
          news('warn', h)
        }
        if (h.age < h.warn) continue
        if (h.state === 'warn') {
          h.state = 'strike'
          h.next = 0
          news('strike', h)
          if (!['ring', 'pool'].includes(h.shape)) touch(h, hero)
        }
        const since = h.age - h.warn
        if (h.shape === 'ring') {
          h.reach = (h.from ?? 0.6) + h.speed * since
          if (!h.touched) touch(h, hero)
          if (h.reach > h.to) h.state = 'gone'
        } else if (h.shape === 'pool') {
          if (since >= h.next) {
            touch(h, hero)
            h.next += h.tick
          }
          if (since > h.stay) h.state = 'gone'
        } else if (since > 0.34) h.state = 'gone'
        if (h.state === 'gone') list.splice(i, 1)
      }
    },
    // Nothing that was announced for one phase may strike in the next. With an
    // owner, only what this opponent announced goes away.
    clear(owner) {
      for (const all of [list, queue]) for (let i = all.length - 1; i >= 0; i--) if (!owner || all[i].owner === owner) all.splice(i, 1)
    },
    shift(dx, dz) {
      for (const h of list) {
        h.x += dx
        h.z += dz
        for (const i of h.islands || []) {
          i.x += dx
          i.z += dz
        }
      }
    },
  }
}

// Patterns. `hero` and `foe` are read when each piece is announced.
const aim = (from, to) => Math.atan2(from.x - to.x, from.z - to.z)
export const patterns = {
  // Three circles under the feet of someone who stands still.
  poursuite({ field, hero, power = 11, n = 3, r = 2.1, every = 0.5, style }) {
    for (let i = 0; i < n; i++) field.after(i * every, () => field.add({ shape: 'circle', x: hero.x, z: hero.z, r, warn: 0.95, power, style }))
  },
  anneau({ field, foe, power = 10, n = 1, to = 13, speed = 7, warn = 0.8, every = 0.95, style }) {
    for (let i = 0; i < n; i++) field.after(i * every, () => field.add({ shape: 'ring', x: foe.x, z: foe.z, to, speed, warn, power, style }))
  },
  eventail({ field, foe, hero, power = 12, n = 3, spread = 0.52, length = 12, width = 1.7, warn = 1, style }) {
    const yaw = aim(foe, hero)
    for (let i = 0; i < n; i++) field.add({ shape: 'lane', x: foe.x, z: foe.z, yaw: yaw + (i - (n - 1) / 2) * spread, length, width, warn, power, style })
  },
  // Parallel lanes, one in two, then the others.
  couloirs({ field, hero, foe, power = 12, n = 5, width = 2.2, length = 18, warn = 1.25, waves = 2, every = 1.5, style }) {
    const yaw = aim(foe, hero), mid = { x: (hero.x + foe.x) / 2, z: (hero.z + foe.z) / 2 }
    for (let w = 0; w < waves; w++) for (let i = 0; i < n; i++) if ((i + w) % 2 === 0) {
      const off = (i - (n - 1) / 2) * width
      field.add({
        shape: 'lane', yaw, length, width, warn, power, style,
        x: mid.x + off * Math.cos(yaw) + (length / 2) * Math.sin(yaw), z: mid.z - off * Math.sin(yaw) + (length / 2) * Math.cos(yaw),
      }, w * every)
    }
  },
  pluie({ field, hero, random, power = 11, n = 6, r = 1.8, reach = 6.5, every = 0.22, style }) {
    for (let i = 0; i < n; i++) field.after(i * every, () => {
      const a = random() * Math.PI * 2, d = i ? 1.6 + random() * (reach - 1.6) : 0
      field.add({ shape: 'circle', x: hero.x + d * Math.sin(a), z: hero.z + d * Math.cos(a), r, warn: 1.15, power, style })
    })
  },
  crue({ field, hero, foe, random, power = 15, r = 15, islands = 3, warn = 2, size = 2, style }) {
    const a = random() * Math.PI * 2, spots = []
    // The first island is always within a short run of the player.
    for (let i = 0; i < islands; i++) {
      const b = a + (i * Math.PI * 2) / islands, d = i ? 5.5 : 3.2
      spots.push({ x: hero.x + d * Math.sin(b), z: hero.z + d * Math.cos(b), r: size })
    }
    field.add({ shape: 'flood', x: (hero.x + foe.x) / 2, z: (hero.z + foe.z) / 2, r, islands: spots, warn, power, style })
  },
  brasier({ field, hero, power = 6, r = 2.4, stay = 4, style }) {
    field.add({ shape: 'pool', x: hero.x, z: hero.z, r, warn: 1, stay, power, style })
  },
}
