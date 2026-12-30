// What falls, rolls or whirls. Each danger is announced before it bites, and
// only ever costs a second on the ground.
import { along } from '../action/streets.js'
import { gap } from './parcours.js'
import { troop, circle, shapes, F } from './scene.js'

const wild = (i) => { const s = Math.sin(i * 53.3 + 2.1) * 9341.7; return s - Math.floor(s) }

export function dangers(c, fx, { rock = F.rock, rocks = c.rule.rocks } = {}) {
  const { st, rule, map, T } = c
  const near = (seconds) => (c.alert = Math.max(c.alert, Math.min(1, 1.2 - seconds)))
  // Kept in the memory of the race, for the reactions and for the tests.
  const counts = (c.memo.dangers ??= { barrels: 0, rocks: 0, waves: 0, devils: 0, hits: 0, dodged: 0 })
  const hurt = (seconds, lines, who) => {
    if (!c.knock(seconds, { lines, who })) return false
    counts.hits++
    fx.rings.ring(c.h, 3, 0xffe0b0, 0.5)
    fx.dust.spray(c.h, { count: 14, color: 0xd8c49a })
    st.bell(147)
    return true
  }

  // Barrels down a street, by waves, with a gap to slip through or a jump to make.
  let kegs = null
  const rolling = []
  function barrels(path, { waves = 3, each = 5, speed = 8.5, from = null } = {}) {
    kegs ??= troop(st.root, st.mat, 18, shapes.barrel)
    const line = along(path), start = from ?? line.length
    let i = 0
    for (let w = 0; w < waves; w++) for (let k = 0; k < each && i < 18; k++, i++) {
      const s = start + w * 15 + wild(i) * 2.4, p = line.at(s), room = Math.min(4, Math.max(1.6, map.room(p.x, p.z)))
      rolling[i] = { line, s, off: ((k + 0.5) / each - 0.5) * 2 * room, speed: speed + wild(i + 5), hop: wild(i) * 3, y: null, on: true, roll: 0, passed: false }
      counts.barrels++
    }
  }
  function roll(dt, time) {
    for (let i = 0; i < rolling.length; i++) {
      const o = rolling[i]
      if (!o?.on) continue
      o.s -= o.speed * dt
      o.roll += (o.speed / 0.42) * dt
      if (o.s < -6) {
        o.on = false
        kegs.hide(i)
        continue
      }
      const p = o.line.at(o.s), x = p.x + Math.cos(p.yaw) * o.off, z = p.z - Math.sin(p.yaw) * o.off
      if (o.s > o.line.length) continue
      const y = st.floor(x, z, o.y ?? c.h.y)
      o.y = o.y === null || Math.abs(y - o.y) < 1.4 ? y : o.y
      const hop = Math.abs(Math.sin(time * 5 + o.hop)) * 0.28, h = c.h, d = Math.hypot(h.x - x, h.z - z)
      // Lying on its side across the street, turning on its own axis.
      kegs.set(i, { x: x - 0.5 * Math.cos(p.yaw), y: o.y + 0.43 + hop, z: z + 0.5 * Math.sin(p.yaw), yaw: p.yaw, roll: -Math.PI / 2, pitch: o.roll })
      if (d < 14 && Math.abs(h.y - o.y) < 2) near(d / (o.speed + h.pace))
      if (d < 0.95 && h.y - o.y < 0.95 + hop && h.y - o.y > -1.5) {
        if (hurt(0.75, T.barrelHit)) {
          o.on = false
          kegs.hide(i)
          fx.dust.spray({ x, y: o.y, z }, { count: 20, color: 0x8a5a31, size: 0.13, speed: 7 })
        }
      } else if (d < 2.2 && !o.passed && h.y - o.y > 0.9) {
        o.passed = true
        counts.dodged++
      }
    }
  }

  // Rocks and beams: a circle on the ground, a whistle, then the thing itself.
  const stones = []
  let bodies = null, wait = 3.4
  function drop(p, { warn = 1.35, r = 1.9, lines = T.rockHit, tall = 17 } = {}) {
    bodies ??= troop(st.root, st.mat, 8, rock)
    let k = stones.findIndex((o) => !o.on)
    if (k < 0) {
      if (stones.length >= 8) return
      k = stones.length
      stones.push({ mark: circle(st.root, { ...p, r, color: 0xff7a4a }) })
    }
    Object.assign(stones[k], { on: true, p, t: 0, warn, r, lines, tall })
    stones[k].mark.move(p)
    stones[k].mark.show(true)
    counts.rocks++
    st.bell(98)
  }
  function stonesFall(dt, time) {
    stones.forEach((o, i) => {
      if (!o.on) return
      o.t += dt
      const k = o.t / o.warn, left = o.warn - o.t
      o.mark.fill(k)
      o.mark.update(dt, time)
      bodies.set(i, { x: o.p.x, y: o.p.y + 0.5 + Math.max(0, 1 - k * k) * o.tall, z: o.p.z, pitch: time * 3, yaw: i })
      if (gap(c.h, o.p) < o.r + 0.4 && Math.abs(c.h.y - o.p.y) < 3) near(left)
      if (k < 1) return
      o.on = false
      o.mark.show(false)
      bodies.hide(i)
      fx.rings.ring(o.p, 5, 0xd8c8a8, 0.6)
      fx.dust.spray(o.p, { count: 22, color: 0xa89a80, size: 0.15, speed: 6, up: 6 })
      if (gap(c.h, o.p) < o.r && Math.abs(c.h.y - o.p.y) < 2.6) hurt(0.8, o.lines)
    })
  }
  function quarry(dt) {
    if (!rocks || (wait -= dt) > 0) return
    wait = rocks * (0.8 + 0.4 * st.luck.next())
    const h = c.h, x = h.x + h.vx * 1.1 + st.luck.range(-1.4, 1.4), z = h.z + h.vz * 1.1 + st.luck.range(-1.4, 1.4)
    drop({ x, y: st.floor(x, z, h.y), z })
  }

  // The flood: a wall of water runs down the way to go. High ground or a jump.
  let sea = null, wave = null, tide = rule.waves ? 6 : 0
  function flood(dt, road) {
    if (!rule.waves) return
    if (!wave) {
      if ((tide -= dt) > 0 || !road || road.length < 2) return
      const line = along(road), here = line.project(c.h)
      if (here.gap > 14 || line.length - here.s < 10) return
      sea ??= troop(st.root, st.mat, 5, F.crest)
      wave = { line, s: Math.min(line.length, here.s + 44), told: false }
      counts.waves++
      c.remark('rival', T.waveWarn, { every: 6, urgent: true })
      st.bell(123)
      return
    }
    wave.s -= 10.5 * dt
    const p = wave.line.at(wave.s), h = c.h, y = st.floor(p.x, p.z, h.y - (h.roof ? 6 : 0)), side = Math.max(2, map.room(p.x, p.z))
    for (let i = 0; i < 5; i++) {
      const off = (i - 2) * 2
      if (Math.abs(off) > side + 1) sea.hide(i)
      else sea.set(i, { x: p.x + Math.cos(p.yaw) * off, y, z: p.z - Math.sin(p.yaw) * off, yaw: p.yaw + Math.PI, scale: Math.min(1.15, (44 - Math.abs(wave.s - wave.line.length)) * 0.2 + 0.7) })
    }
    if (Math.random() < 0.6) fx.dust.spray({ x: p.x, y: y + 0.6, z: p.z }, { count: 4, color: 0xdff2f2, spread: side, size: 0.08, up: 3 })
    const dx = h.x - p.x, dz = h.z - p.z, ahead = -(dx * Math.sin(p.yaw) + dz * Math.cos(p.yaw)), across = Math.abs(dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw))
    if (across < side + 1.5 && Math.abs(ahead) < 9) near(Math.abs(ahead) / (10 + h.pace))
    if (Math.abs(ahead) < 0.9 && across < side + 1 && h.y - y < 0.9 && h.y > y - 1) {
      if (hurt(0.8, T.waveHit)) fx.dust.spray(h, { count: 40, color: 0xdff2f2, size: 0.1, speed: 7, up: 7 })
    }
    if (wave.s < 0.5) {
      for (let i = 0; i < 5; i++) sea.hide(i)
      wave = null
      tide = rule.waves
    }
  }

  // Sand devils walk about the next lantern. Never where the player already is.
  let devils = null
  function whirl(dt, time, p) {
    if (!rule.devils || !p) return
    devils ??= { all: troop(st.root, st.mat, rule.devils, F.whirl), list: Array.from({ length: rule.devils }, (_, i) => ({ a: i * 2.1, r: 9 + i * 3, x: p.x, z: p.z, y: p.y, grown: 0 })) }
    devils.list.forEach((o, i) => {
      o.a += dt * (0.5 + 0.12 * i) * (i % 2 ? -1 : 1)
      const x = p.x + Math.cos(o.a) * (o.r - i), z = p.z + Math.sin(o.a) * (o.r - i), d = Math.hypot(x - o.x, z - o.z), k = Math.min(1, (6 * dt) / Math.max(d, 1e-3))
      o.x += (x - o.x) * k
      o.z += (z - o.z) * k
      o.y = st.floor(o.x, o.z, c.h.y)
      const g = Math.hypot(c.h.x - o.x, c.h.z - o.z)
      if (o.grown < 1 && (o.grown = Math.min(1, o.grown + dt * 0.6)) === 1) counts.devils++
      devils.all.set(i, { x: o.x, y: o.y, z: o.z, yaw: time * 7 + i, scale: 0.35 + 0.65 * o.grown })
      if (g < 5) near(g / 9)
      if (o.grown === 1 && g < 1.5 && Math.abs(c.h.y - o.y) < 3 && hurt(0.7, T.devilHit)) o.grown = 0
    })
  }
  // Clears the street at once, before a film or a quieter moment.
  function halt() {
    rolling.forEach((o, i) => { if (o) { o.on = false; kegs.hide(i) } })
    stones.forEach((o, i) => { o.on = false; o.mark.show(false); bodies.hide(i) })
    if (wave) for (let i = 0; i < 5; i++) sea.hide(i)
    wave = null
    tide = rule.waves
    wait = 3
    devils?.list.forEach((o, i) => { o.grown = 0; devils.all.hide(i) })
  }
  return {
    counts, barrels, drop, halt,
    get rolling() { return rolling.some((o) => o?.on) },
    // road: the way the player is going. spot: the next thing they want.
    update(dt, time, { road = null, spot = null } = {}) {
      roll(dt, time)
      quarry(dt)
      stonesFall(dt, time)
      flood(dt, road)
      whirl(dt, time, spot)
    },
  }
}
