import { build, draw, shapes } from './outils.js'
import { crowd, debris, pane } from './decor.js'
import { beside, flat, sides } from './rues.js'

// Everything that stands in the way of a cart without a brake. One entry per
// place and per lap: { s, kind, q, cleared, try(dt, input, h), hit() }.
// `try` returns true once the way is free. Nobody is ever hurt: people jump,
// only the crates suffer.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))

// How far ahead of the cart the street comes to life. Not further: whoever
// runs a hundred metres in front would find nothing to do.
export const reach = 50
export function obstacles(k, way, list) {
  const { st, words, rule } = k
  const people = k.props.robes.map(([a, b, c]) => crowd(st.root, st.mat, 12, (g) => draw.guest(g, a, b, c), { tall: 1.7, hero: st.hero }))
  const casks = debris(st.root, st.mat, 30, shapes.barrel, { size: 0.5 })
  st.add(casks)
  let nextFolk = 0, nextCask = 0
  const gates = new Map(), hot = []
  // One of each: they hurry ahead to the next place while nobody looks.
  const lady = { p: null }, glaziers = { p: null }, guard = { p: null }
  const half = (q, most) => {
    const r = sides(k.map, q, most)
    return Math.max(1.4, Math.min(r.left, r.right, most))
  }
  const make = {
    // Talkers in the middle of the street, then on both sides, delighted.
    gens(o) {
      const n = 4, seats = Array.from({ length: n }, (_, i) => ({ pack: people[(nextFolk + i) % 3], id: Math.floor((nextFolk + i) / 3) % 12, a: (i / n) * 6.28 + 0.5, seed: k.luck.next() * 6 }))
      nextFolk += n
      const wide = half(o.q, 3.4)
      let t = 0
      o.r = 3.3
      o.draw = (dt, time) => {
        if (o.cleared) t = Math.min(1, t + dt * 2.2)
        seats.forEach((f, i) => {
          const side = i % 2 ? 1 : -1, near = beside(o.q, 0.85 * Math.cos(f.a), 0.85 * Math.sin(f.a)), far = beside(o.q, side * wide, (i - 1.5) * 0.7)
          const cheer = o.cleared && t >= 1 ? 0.22 * Math.abs(Math.sin(time * 7 + f.seed)) * clamp((26 - Math.abs(o.gap ?? 99)) / 10) : 0
          f.pack.put(f.id, {
            x: near.x + (far.x - near.x) * t, z: near.z + (far.z - near.z) * t, y: o.y + 3.4 * t * (1 - t) + cheer,
            yaw: t > 0.5 ? o.q.yaw + side * 1.57 : Math.atan2(near.x - o.q.x, near.z - o.q.z), roll: side * 0.7 * Math.sin(t * 3.14), pitch: 0.06 * Math.sin(time * 3 + f.seed) * (1 - t),
          })
        })
      }
      o.hide = () => seats.forEach((f) => f.pack.gone(f.id))
      o.try = (dt, input, h) => k.close(h, o.p, o.r, 5)
      o.good = () => k.shout('folk', words.gens.good)
    },
    foule(o) {
      make.gens(o)
      o.free = true
      o.try = () => true
      o.good = () => { o.cheers = true }
      const { draw: base } = o
      o.draw = (dt, time) => {
        base(dt, time)
        if (o.cheers && o.gap < 9) {
          o.cheers = false
          k.tell('folk', words.foule, { every: 3 })
          k.fx.spray({ ...o.p, y: o.y + 2.6 }, { count: 30, color: 0xffd27a, power: 1.6, speed: 5, up: 3, fall: 5, life: 1.2 })
        }
      }
    },
    // Barrels: run through them.
    barils(o) {
      const ids = Array.from({ length: 5 }, () => nextCask++ % 30), spots = [[-1.05, 0], [0, 0], [1.05, 0], [-0.52, 0.98], [0.52, 0.98]]
      o.draw = () => {}
      o.show = () => ids.forEach((id, i) => casks.put(id, { ...beside(o.q, spots[i][0], 0.1 * (i % 2)), y: o.y + spots[i][1], yaw: i * 2, scale: 1, pitch: 0, roll: 0 }))
      o.hide = () => { if (!o.cleared && !o.failed) ids.forEach((id) => casks.gone(id)) }
      o.r = 2
      o.try = (dt, input, h) => {
        const near = k.close(h, o.p, 2.2)
        if (near && h.speed > 2 && h.speed < 6.4 && !input.strike) k.tell('driver', words.barils.slow, { every: 7 })
        return (near && h.speed >= 6.4) || (k.close(h, o.p, 2.7) && (input.strike || input.act)) || (near && st.still > 1.4)
      }
      const fly = (dir) => {
        ids.forEach((id) => casks.toss(id, dir, 9, o.y))
        k.fx.spray(o.p, { count: 34, color: 0xb98a55, speed: 7, up: 6, size: 0.12 })
        k.waves.ring(o.p, 5, 0xffd9a0, 0.5)
        st.bell(131)
        st.burst(o.p)
      }
      o.good = (h) => {
        fly({ x: -Math.sin(h.yaw), z: -Math.cos(h.yaw) })
        k.shout('driver', words.barils.good, { every: 2 })
      }
      o.hit = () => fly({ x: -Math.sin(o.q.yaw), z: -Math.cos(o.q.yaw) })
    },
    // The toll barrier, its crank, and a guard who loves rules.
    barriere(o) {
      const w = half(o.q, 3.3) - 0.35, g = gates.get(o.slot) ?? {}
      if (!g.root) {
        gates.set(o.slot, g)
        const at = { ...o.q, y: o.y }
        g.root = k.put(at, (b) => draw.gate(b, w))
        g.bar = build(st.root, st.mat, { ...beside(o.q, -w), y: o.y + 1.12, yaw: o.q.yaw }, (b) => draw.bar(b, w))
        g.bar.rotation.order = 'YXZ'
        g.crank = build(st.root, st.mat, { ...beside(o.q, -w - 0.32, 0.3), y: o.y + 1.05, yaw: o.q.yaw }, draw.crank)
        g.post = k.free(k.on(beside(o.q, w * 0.75, 1.3), o.y), [{ ...o.q, r: 1.4 }])
        g.up = 0
        g.root.visible = g.bar.visible = g.crank.visible = false
        st.add({ update(dt) {
          const was = g.a ?? 0
          g.a = was + (g.up - was) * (1 - Math.exp(-dt * 9))
          g.bar.rotation.z = 1.32 * g.a
          g.crank.rotation.z = 9 * g.a
        } })
      }
      o.gate = g
      o.p = k.on(beside(o.q, -w * 0.55, 1.4), o.y)
      o.r = 1.9
      o.show = () => {
        g.root.visible = g.bar.visible = g.crank.visible = true
        guard.p ??= k.actor('guard', g.post)
        guard.p.put(g.post)
        guard.p.face(o.q)
        g.up = 0
      }
      o.draw = () => {}
      o.hide = () => {}
      let turned = 0
      o.try = (dt, input, h) => {
        if (!k.close(h, o.p, 2)) return false
        if (!o.told) {
          o.told = true
          k.shout('guard', words.barriere.closed)
        }
        if (h.speed < 6) turned += dt / (rule.crank * 1.35)
        if (input.act || input.strike) turned += 0.4
        g.up = 0.75 * clamp(turned)
        o.fill = turned
        if (Math.random() < dt * 9) st.bell(233 + 90 * turned)
        return turned >= 1
      }
      o.good = () => {
        g.up = 1
        st.bell(466)
        k.shout('guard', words.barriere.good)
      }
      o.hit = () => {
        g.up = 1
        k.fx.spray({ ...o.q, y: o.y + 1.1 }, { count: 40, color: 0xe0563a, speed: 8, up: 5, size: 0.13 })
        st.bell(104)
      }
    },
    // Second lap: he closed it again. He only wants to be sure it is you.
    zele(o) {
      make.barriere(o)
      const g = o.gate
      o.p = g.post
      o.r = 3
      o.try = (dt, input, h) => k.close(h, g.post, 3.2, 5)
      o.good = () => {
        g.up = 1
        guard.p?.gesture('salut')
        st.bell(466)
        k.shout('guard', words.zele.good)
      }
    },
    // An old lady crosses. At her pace, on somebody's arm.
    mamie(o) {
      const w = half(o.q, 3.6) - 0.2, side = o.lap ? -1 : 1
      let walk = 0, hurried = 0
      o.p = k.on(beside(o.q, side * w * 0.35), o.y)
      const home = { ...o.p }
      o.show = () => {
        lady.p ??= k.actor('lady', home)
        if (!lady.gear) lady.gear = k.wear(lady.p, draw.umbrella)
        lady.p.put(home)
        lady.o = o
      }
      o.hide = () => {}
      o.r = 3
      o.draw = (dt) => {
        if (lady.o !== o) return
        if (o.cleared || o.failed) walk = Math.min(1, walk + dt * (o.failed ? 1.6 : 0.4))
        const q = k.on(beside(o.q, side * w * (0.35 - 1.3 * walk)), o.y), moved = flat(q, o.p) / dt
        Object.assign(o.p, q)
        k.seat(lady.p, q, o.q.yaw + side * 1.57, moved)
      }
      o.try = (dt, input, h) => {
        const near = k.close(h, o.p, 3.4)
        hurried = Math.max(0, hurried - dt)
        if (near && h.speed > 8 && !hurried) {
          hurried = 0.7
          k.tell('lady', words.mamie.slow, { every: 8, urgent: true })
        }
        if (near && !hurried) walk = Math.min(1, walk + dt / (3 - rule.ease * 0.5))
        o.fill = walk / 0.72
        return walk > 0.72
      }
      o.good = () => {
        st.bell(587)
        k.shout('lady', [k.lines('lady', words.mamie.good[o.lap])])
      }
      o.hit = () => k.shout('lady', words.mamie.slow)
    },
    // Two glaziers, one pane. Jump in front of them and they lay it flat.
    vitre(o) {
      const sheet = pane(st.root, st.mat, { ...o.q, y: o.y + 0.25, yaw: o.q.yaw }, 1.45, 1.7)
      sheet.root.visible = false
      let down = 0, still = 0
      o.pane = sheet
      o.r = 3
      o.show = () => {
        sheet.root.visible = true
        const crew = (glaziers.p ??= ['zenta', 'sota'].map((who, i) => k.actor(who, k.free(k.on(beside(o.q, i ? 1.7 : -1.7), o.y), [{ ...o.q, r: 1.3 }]))))
        crew.forEach((p, i) => p.face(k.on(beside(o.q, i ? -1 : 1))))
      }
      o.hide = () => {}
      o.draw = (dt, time) => {
        const goal = o.cleared || o.failed ? 1 : 0
        down += (goal - down) * (1 - Math.exp(-dt * (goal ? 11 : 4)))
        sheet.root.rotation.x = -1.5 * down
        sheet.root.position.y = o.y + 0.25 - 0.19 * down + (goal ? 0 : 0.03 * Math.sin(time * 5))
      }
      o.try = (dt, input, h) => {
        const near = k.close(h, o.p, 4.2, 6)
        still = near && st.still > 0 ? still + dt : 0
        return near && ((h.grounded === false && h.y > o.y + 0.5) || input.act || still > rule.crank)
      }
      o.good = () => {
        st.bell(1175)
        k.scene([words.vitre.good[0]], { now: true })
        o.after = () => k.scene(words.vitre.good.slice(1), { now: true })
      }
      o.hit = () => { o.after = () => k.scene(words.vitre.good.slice(1)) }
    },
    rocher(o) {
      const g = k.put({ ...o.q, y: o.y - 0.12, yaw: 1 }, (b) => {
        draw.rock(b, o.slot, 1.05)
        b.place(1.1, 0, 0.3, [0, 1, 0], (q) => draw.rock(q, o.slot + 5, 0.55))
      })
      g.visible = false
      o.show = () => { g.visible = true }
      o.r = 2
      let gone = 0
      o.draw = (dt) => {
        if (!gone) return
        gone += dt
        g.position.x += o.dir.x * 7 * dt * Math.max(0, 1 - gone)
        g.position.z += o.dir.z * 7 * dt * Math.max(0, 1 - gone)
        g.rotation.x -= 5 * dt * Math.max(0, 1 - gone)
        g.position.y = o.y - 0.12 + Math.max(0, 2.4 * gone * (1 - gone) * 2)
      }
      o.hide = () => {}
      o.try = (dt, input, h) => (k.close(h, o.p, 2.4) && h.speed >= 6.4) || (k.close(h, o.p, 2.9) && (input.strike || input.act)) || (k.close(h, o.p, 2.4) && st.still > 1.4)
      const crack = () => {
        gone = 0.001
        const s = k.luck.chance(0.5) ? 1 : -1
        o.dir = { x: s * Math.cos(o.q.yaw), z: -s * Math.sin(o.q.yaw) }
        k.fx.spray(o.p, { count: 44, color: 0x9c948a, speed: 8, up: 5, size: 0.15 })
        k.waves.ring(o.p, 6, 0xd9c7a0, 0.6)
        st.bell(82)
      }
      o.good = () => {
        crack()
        k.shout('driver', words.rocher.good)
      }
      o.hit = crack
    },
  }
  for (const o of list) {
    const q = way.at(o.s)
    o.q = { x: q.x, z: q.z, yaw: q.yaw }
    o.y = k.ground(q.x, q.z, o.y ?? k.map.height(q.x, q.z))
    o.p = { ...o.q, y: o.y }
    o.told = o.cleared = o.failed = o.on = false
    make[o.kind](o)
    hot.push(o)
  }
  return {
    list: hot, glaziers, lady, guard,
    // Only what the cart will meet soon is on stage, so that a street that is
    // used twice never shows both laps at once.
    update(dt, time, s) {
      for (const o of hot) {
        o.gap = o.s - s
        const want = o.gap < reach && o.gap > -24
        if (want && !o.on) {
          o.on = true
          o.show?.()
        } else if (!want && o.on) {
          o.on = false
          o.hide?.()
        }
        if (o.on) o.draw(dt, time)
        if (o.after && o.gap < -10) {
          o.after()
          o.after = null
        }
      }
    },
  }
}
