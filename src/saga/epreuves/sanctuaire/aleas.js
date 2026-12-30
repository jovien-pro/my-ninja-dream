import { T, boulder, leaves } from './decor.js'
import { storms } from './textes.js'

// The quest may ask for a `twist`. Each one adds a rule that lasts the whole
// trial: something to sweep, to dodge, to hold on to, to wait for or to do without.
export function weather(k) {
  const { s, twist } = k, words = storms[twist], add = kinds[twist]
  const base = {
    note: words?.note ?? '', alarm: false, close: 0,
    tick: (dt, c) => c, hint: () => null, wait: () => '', hides: () => false, floods: () => false,
    adopt() {}, forget() {}, sweep() {},
  }
  // Getters must stay getters, so the properties are copied as they are.
  return add ? Object.defineProperties(base, Object.getOwnPropertyDescriptors(add(k, s, words, base))) : base
}
const event = (k) => { k.run.events++ }

const kinds = {
  // Leaves cover whatever is left alone: sweep first.
  feuilles(k, s, words) {
    const heaps = new Map()
    let shape = null
    const cover = (p, v) => {
      p.leaves = v
      p.since = 0
      const heap = heaps.get(p)
      if (heap) heap.visible = v
    }
    return {
      adopt(p) {
        if (p.fixed || p.clean) return
        if (!shape) {
          const g = new T.Group()
          leaves(k.batch, 1)
          shape = k.batch.mesh(g, s.mat)
        }
        const heap = shape.clone()
        heap.position.set(p.spot.x + 0.1, 0, p.spot.z + 0.45)
        heap.rotation.y = heaps.size
        k.floor.add(heap)
        heaps.set(p, heap)
        cover(p, true)
      },
      forget(p) { heaps.get(p)?.removeFromParent(); heaps.delete(p) },
      sweep(p) {
        cover(p, false)
        event(k)
        for (let i = 0; i < 3; i++) s.burst(p.at)
        s.string(700)
        s.string(820, 0.06)
      },
      tick(dt, c) {
        for (const [p, heap] of heaps) {
          heap.position.set(p.spot.x + 0.1, 0, p.spot.z + 0.45)
          p.since += dt
          if (k.active === p || k.grab) p.since = Math.min(p.since, 20)
          if (!p.leaves && p.since > 30) cover(p, true)
        }
        return c
      },
    }
  },

  // The hourglass: temper() already makes her patience run out by itself.
  sable(k, s, words) {
    const heap = k.set(0, s.root), g = heap.g, grain = s.glow(new T.CylinderGeometry(0.05, 0.07, 1, 7), 0xf0cc7c, 0.9, g), cone = s.glow(new T.ConeGeometry(1, 0.62, 26, 1, true), 0xe2b765, 1, g)
    g.visible = true
    return {
      get note() { return words.note + ' ' + Math.max(0, Math.round(k.value * k.temper.sand)) + ' s' },
      get alarm() { return k.value < 0.3 },
      tick(dt, c) {
        const p = k.D(2.55, 0.9), low = 1 - Math.max(0, k.value)
        g.position.set(p.x, p.y, p.z)
        cone.scale.setScalar(0.25 + 0.75 * low)
        cone.position.y = 0.31 * cone.scale.y
        const top = 3.6, base = 0.6 * cone.scale.y
        grain.scale.y = top - base
        grain.position.y = (top + base) / 2
        grain.material.opacity = 0.75 + 0.2 * Math.sin(s.time * 31)
        return c
      },
    }
  },

  // Stones fall where one stands still: watch the shadow and step aside.
  // Whoever carries a lamp is aimed at by the lamp.
  eboulement(k, s, words, sky) {
    const holder = new T.Group()
    boulder(k.batch, 3)
    k.batch.mesh(holder, s.mat)
    holder.visible = false
    k.floor.add(holder)
    const zone = s.zone(k.W(0, 0), 1.25, 0xff5a3a)
    zone.show(false)
    let next = 9, fall = null
    const target = () => k.grab?.body ?? k.me, busy = () => k.grab && !k.grab.body
    return {
      tick(dt, c, room) {
        if (!fall) {
          next -= dt
          // Never during a pass of the echo: the steps would be lost for nothing.
          if (next <= 0 && !busy() && !room.running) {
            const me = target(), a = s.time * 7
            fall = { t: 1.9, x: me.x + 0.5 * Math.sin(a), z: me.z + 0.5 * Math.cos(a) }
            zone.move(k.W(fall.x, fall.z, 0.02))
            zone.show(true)
            s.string(110)
            event(k)
          }
          return c
        }
        fall.t -= dt
        zone.fill(1 - Math.max(0, fall.t) / 1.9)
        zone.g.scale.setScalar(1 + 0.12 * Math.max(0, fall.t))
        holder.visible = fall.t < 0.6
        const drop = Math.max(0, fall.t)
        holder.position.set(fall.x, 0.25 + drop * drop * 26, fall.z)
        holder.rotation.set(fall.t * 4, fall.t * 2, 0)
        sky.alarm = true
        if (fall.t <= 0) {
          const me = target()
          s.burst(k.W(fall.x, fall.z))
          s.burst(k.W(fall.x + 0.4, fall.z))
          s.string(65)
          if (Math.hypot(me.x - fall.x, me.z - fall.z) < 1.2) k.hit('rock', 'pierre')
          s.tween(0.8, (t) => (holder.position.y = 0.25 - 0.8 * t), () => (holder.visible = false))
          zone.show(false)
          sky.alarm = false
          fall = null
          next = 7
        }
        return c
      },
      hint() {
        if (!fall || busy()) return null
        const me = target(), dx = me.x - fall.x, dz = me.z - fall.z, n = Math.hypot(dx, dz)
        if (n > 1.5) return null
        const u = n > 0.05 ? dx / n : 1, w = n > 0.05 ? dz / n : 0, out = (x, z) => Math.hypot(x, z) > 4.6
        const [x, z] = [[u, w], [w, -u], [-w, u], [-u, -w]].map(([a, b]) => [fall.x + a * 2, fall.z + b * 2]).find(([x, z]) => !out(x, z)) ?? [0, 0]
        return k.grab ? { stick: { x: Math.sign(x - me.x) * Math.min(1, Math.abs(x - me.x)), y: Math.sign(me.z - z) * Math.min(1, Math.abs(z - me.z)) }, key: 'rock' } : { go: k.W(x, z), r: 0.3, key: 'rock' }
      },
    }
  },

  // Gusts undo the last gesture, unless one holds on.
  vent(k, s, words, sky) {
    let t = 14, blow = 0
    const streaks = Array.from({ length: 14 }, (_, i) => {
      const m = s.glow(new T.BoxGeometry(1.6, 0.012, 0.012), 0xe8f4f2, 0.55, k.floor)
      m.visible = false
      m.userData = { z: -4.6 + (9.2 * i) / 13, y: 0.4 + ((i * 7) % 11) * 0.2, d: (i * 5) % 9 }
      return m
    })
    return {
      get note() { return t < 3 ? words.soon.replace('{n}', Math.ceil(t)) : words.note },
      tick(dt, c, room) {
        t -= dt
        blow = Math.max(0, blow - dt)
        streaks.forEach((m) => {
          m.visible = blow > 0 || (t < 3 && m.userData.d < 3)
          m.position.set(-6 + (((1.4 - blow) * 16 + m.userData.d * 1.3 + (blow ? 0 : s.time * 4)) % 12), m.userData.y, m.userData.z)
        })
        sky.alarm = t < 3
        if (t < 3 && t + dt >= 3) {
          s.string(330)
          s.string(262, 0.2)
        }
        if (t <= 0) {
          t = 17
          blow = 1.4
          event(k)
          s.string(98)
          if (c.held) k.door.mutter('ventTenu')
          else if (room.undo()) {
            k.run.undone = (k.run.undone ?? 0) + 1
            k.door.say('ventPerdu', { now: true })
          }
        }
        // While it is coming, the button only means: hold on.
        return t < 3 || blow > 1 ? { ...c, pressed: false, held: false } : c
      },
      hint: () => (t < 2.6 ? { hold: true, key: 'gust' } : null),
    }
  },

  // The mist: no view from above, and nothing can be read from afar.
  brume(k, s, words) {
    const close = 3.4
    const sheets = Array.from({ length: 9 }, (_, i) => {
      const m = s.glow(new T.PlaneGeometry(4.6, 1.5), 0xd9e4e4, 0.13, k.floor)
      m.userData = i
      return m
    })
    return {
      close,
      hides(p) {
        const me = k.me, far = Math.hypot(p.x - me.x, p.z - me.z) > close
        if (far) k.run.blind = 1
        return far
      },
      tick(dt, c) {
        sheets.forEach((m) => {
          const i = m.userData, a = i * 0.7 + s.time * (0.05 + 0.01 * (i % 3)), r = 2.2 + (i % 4) * 0.9
          m.position.set(r * Math.sin(a), 0.5 + 0.35 * (i % 3), r * Math.cos(a))
          m.rotation.y = a + i
        })
        return c
      },
    }
  },

  // Rain on old hinges: temper() doubles what hurts and what pleases.
  pluie(k, s) {
    const n = 260, at = new Float32Array(n * 6), g = new T.BufferGeometry(), fall = Array.from({ length: n }, (_, i) => [((i * 37) % 101) / 101, ((i * 61) % 103) / 103, ((i * 17) % 97) / 97])
    g.setAttribute('position', new T.BufferAttribute(at, 3))
    const paint = s.glow(new T.BufferGeometry(), 0xbfe0ea, 0.5).material
    const rain = new T.LineSegments(g, paint)
    rain.frustumCulled = false
    k.floor.add(rain)
    return {
      tick(dt, c) {
        fall.forEach(([x, z, d], i) => {
          const y = 5.4 * (1 - ((s.time * 1.7 + d) % 1))
          at.set([x * 13 - 6.5, y, z * 13 - 6.5, x * 13 - 6.45, y + 0.34, z * 13 - 6.5], i * 6)
        })
        g.attributes.position.needsUpdate = true
        return c
      },
    }
  },

  // The flood covers one half of the floor, then the other.
  crue(k, s, words, sky) {
    let t = 6, side = 1, high = false
    const sheet = s.glow(new T.CircleGeometry(4.95, 40, 0, Math.PI), 0x3f9fb0, 0.62, k.floor)
    sheet.rotation.order = 'YXZ'
    sheet.position.y = -0.3
    const under = (p) => high && p.x * side > 0.35
    return {
      floods: under,
      wait(p) { return !p.fixed && under(p.spot) ? words.under.replace('{n}', Math.ceil(t)) : '' },
      get note() { return high ? words.high.replace('{n}', Math.ceil(t)) : t < 2 ? words.soon : words.note },
      tick(dt, c) {
        t -= dt
        sky.alarm = high || t < 2
        if (t <= 0) {
          high = !high
          t = high ? 7 : 9
          if (high) {
            event(k)
            s.string(120)
            k.door.mutter('crue')
          } else side = -side
        }
        const aim = high ? 0.3 + 0.02 * Math.sin(s.time * 3) : t < 2 ? 0.06 : -0.3
        sheet.position.y += (aim - sheet.position.y) * (1 - Math.exp(-dt * 4))
        sheet.visible = sheet.position.y > -0.05
        sheet.rotation.set(-Math.PI / 2, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0)
        return c
      },
    }
  },

  // The floor is the top of a tower that turns. The player is not nailed to it.
  tour(k, s, words, sky) {
    let t = 16, from = 0, turning = 0
    return {
      get note() { return t < 3 ? words.soon.replace('{n}', Math.max(1, Math.ceil(t))) : words.note },
      tick(dt, c, room) {
        sky.alarm = t < 3
        if (turning > 0) {
          turning = Math.max(0, turning - dt)
          const e = 1 - turning / 1.5
          const held = k.grab?.body, p = held && k.W(held.x, held.z)
          k.angle = from + (Math.PI / 2) * e * e * (3 - 2 * e)
          if (held) Object.assign(held, k.local(p))
          if (!turning) t = 19
          return c
        }
        t = Math.max(0, t - dt)
        // It waits for whoever is holding something.
        if (!t && !(k.grab && !k.grab.turns) && !room.running) {
          turning = 1.5
          from = k.angle
          event(k)
          k.rumble(1.4)
          if (k.run.events < 3) k.door.mutter('tourne')
        }
        return c
      },
      hint: () => (turning ? { go: s.hero, key: 'turning' } : null),
    }
  },
}
