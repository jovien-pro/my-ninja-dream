import * as T from 'three'
import { build, shapes, circle, motes, ripples, troop } from '../action/props.js'
import { bedOf, sheltered } from './plan.js'
import { sheet, shower, grit, veil, breaker, bolts } from './eau.js'
import { forms, strand } from './formes.js'
import { wind, steadfast, shove } from './regles.js'
import { relief } from '../ruse/rue.js'

const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))
// The same waves as the shader, for what floats on them.
export const swell = (x, z, t) => 0.075 * Math.sin(x * 0.83 + z * 0.31 - t * 1.9) + 0.052 * Math.sin(z * 1.21 - x * 0.57 - t * 2.6) + 0.026 * Math.sin(x * 2.7 + z * 2.1 - t * 4.1)

// The sky, the water and everything the wind carries, around one survey.
// Meshes that are written point by point live under `here`, whose origin is the
// middle of the survey: see eau.js for why.
// sand: the same flood, the same heights at the same moment, made of sand and
// blue glass. Dust instead of drops, and not one bell in the signals.
export function storm(st, { dark = 0, level = 0.02, junk = 34, sand = false } = {}) {
  const { map, root, mat, luck } = st, middle = map.start, grid = bedOf(map, st.ctx.game?.light?.u?.waterY?.value)
  const here = new T.Group()
  here.position.set(middle.x, 0, middle.z)
  root.add(here)
  const u = {
    clock: { value: 0 }, level: { value: level }, flash: { value: 0 }, rough: { value: 0 }, dark: { value: dark },
    wader: { value: new T.Vector3() },
    // What the flood carries: sand, mud, or nothing.
    silt: { value: sand ? 1 : { sable: 1, eboulement: 0.55, crue: 0.35 }[st.ctx.options?.twist] ?? 0 }, gale: { value: new T.Vector2() },
    carried: { value: new T.Vector2() },
  }
  if (sand) {
    const { music } = st.ctx.game ?? {}
    st.bell = (f) => (f < 70 ? music?.breakage?.(5) : music?.string?.(f))
  }
  sheet(here, grid, u, sand)
  // While a phase waits to start again nobody updates the sky, but it still rains.
  let seen = 0, fed = 0
  here.children[0].onBeforeRender = () => {
    const now = performance.now()
    if (fed && now - fed > 90 && now - fed < 1900) u.clock.value += Math.min(0.05, (now - seen) / 1000)
    seen = now
  }
  // Some skies already rain by themselves (Ame, the great tide of Kiri): never two rains.
  const { env } = st.ctx.game ?? {}, raining = (env?.sky ?? env?.region?.biome) === 'rain'
  if (sand) grit(here, u)
  else if (!raining) shower(here, u)
  const shade = veil(here, u, sand), wave = breaker(here, u, sand), sky = bolts(here, luck), dust = motes(here, 360), rings = ripples(root, 8)
  const wisps = troop(here, mat, 46, sand ? forms.scarf : forms.wisp), leaves = troop(here, mat, 40, sand ? forms.shard : forms.leaf)
  const airborne = Array.from({ length: 86 }, (_, i) => ({ x: luck.range(-16, 16), y: luck.range(0.3, 4.5), z: luck.range(-16, 16), k: luck.range(0.7, 1.3), spin: luck.range(0, 6), leaf: i >= 46 }))
  // Which way it blows, on the ground, in front of the feet.
  const arrows = new T.Group(), arrowPaint = new T.MeshBasicMaterial({ color: new T.Color(2.1, 1.1, 0.3), transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })
  for (let i = 0; i < 3; i++) {
    const g = new T.BufferGeometry(), z = -1.5 - i * 0.75
    g.setAttribute('position', new T.Float32BufferAttribute([-0.62, 0, z, 0, 0, z - 0.6, 0, 0, z - 0.3, 0, 0, z - 0.3, 0, 0, z - 0.6, 0.62, 0, z, 0.62, 0, z, 0.62, 0, z + 0.3, 0, 0, z - 0.3, -0.62, 0, z, 0, 0, z - 0.3, -0.62, 0, z + 0.3], 3))
    arrows.add(new T.Mesh(g, arrowPaint))
  }
  arrows.visible = false
  root.add(arrows)
  // Planks, baskets and doors that drift past.
  const kinds = [[forms.plank, Math.round(junk * 0.6)], [forms.basket, Math.round(junk * 0.25)], [forms.door, Math.round(junk * 0.15)]]
  const drifting = kinds.flatMap(([draw, count]) => {
    const t = troop(here, mat, Math.max(1, count), draw)
    return Array.from({ length: count }, (_, i) => ({ t, i, x: 1e6, z: 0, yaw: luck.range(0, 6), k: luck.range(0.7, 1.3), turn: luck.range(-0.5, 0.5) }))
  })
  let goal = level, rate = 0.1, next = luck.range(4, 8), glare = 0, bolt = null, gust = 0, blowX = 0.8, blowZ = 0.6, clock = 0, turnOf = 0, hush = false

  const self = {
    here, sand, grid, wave, u,
    bed: grid.bed,
    get level() { return u.level.value },
    local: (p) => ({ x: p.x - middle.x, y: p.y, z: p.z - middle.z }),
    // Height of the water at a place of the world.
    water: (x, z) => grid.bed(x, z) + u.level.value,
    float: (x, z) => grid.bed(x, z) + u.level.value + swell(x - middle.x, z - middle.z, clock) * Math.min(1, u.level.value * 2),
    rise(to, metresPerSecond = 0.1) {
      goal = to
      rate = metresPerSecond
    },
    dim(k) { u.dark.value = k },
    // The wind, seen: 0 to 1, and where it goes.
    blow(k, w) {
      gust = k
      if (w) {
        blowX = w.x
        blowZ = w.z
      }
    },
    sign(k, h, w) {
      arrows.visible = k > 0
      if (!arrows.visible) return
      arrows.position.set(h.x, Math.max(h.y, self.water(h.x, h.z)) + 0.16, h.z)
      arrows.rotation.y = Math.atan2(-w.x, -w.z)
      arrowPaint.opacity = k * (0.55 + 0.35 * Math.sin(clock * 14))
    },
    // Lightning, somewhere or right there.
    strike(at = null) {
      const h = st.hero(), a = luck.range(0, 6.28), d = luck.range(38, 80), p = at ?? { x: h.x + Math.sin(a) * d, z: h.z + Math.cos(a) * d }
      for (const b of sky.list) b.visible = false
      bolt = luck.pick(sky.list)
      bolt.position.set(p.x - middle.x, at?.y ?? h.y, p.z - middle.z)
      bolt.rotation.y = a
      bolt.visible = true
      glare = 0.62
      next = luck.range(7, 13)
      st.after(at ? 0.05 : 0.6, () => st.bell(at ? 58 : 46))
    },
    quiet(on) { hush = on },
    spray: (p, options) => dust.spray(self.local(p), options),
    splash(p, power = 1) {
      const y = self.water(p.x, p.z)
      if (sand) {
        // Heavy grains that fall at once, dust that hangs, and what glitters.
        const at = { ...self.local(p), y }
        dust.spray(at, { count: Math.round(13 * power), color: 0xc9a06a, speed: 3 + 2 * power, up: 3 + 1.4 * power, size: 0.075, life: 0.8, spread: 0.7 * power })
        dust.spray(at, { count: Math.round(6 * power), color: 0xb58d5c, speed: 1.6 + power, up: 1.6 + 0.6 * power, size: 0.26, life: 1.5, fall: 1.6, spread: power })
        dust.spray(at, { count: Math.round(3 * power), color: 0x6fd8ff, power: 2.6, speed: 3.4 + 2 * power, up: 4 + 1.6 * power, size: 0.05, life: 1.1, spread: 0.6 * power })
        return
      }
      dust.spray({ ...self.local(p), y }, { count: Math.round(18 * power), color: u.silt.value > 0.5 ? 0xc9a56a : 0xbfd6d6, power: 1.1, speed: 3 + 2 * power, up: 3.4 + 1.6 * power, size: 0.085, life: 0.9, spread: 0.7 * power })
      rings.ring({ x: p.x, y, z: p.z }, 2 + 2.2 * power, 0xcfe6e6, 0.8)
    },
    ring: (p, r, color, life) => rings.ring({ x: p.x, y: Math.max(p.y ?? -1e9, self.water(p.x, p.z)) + 0.06, z: p.z }, r, color, life),
    get flash() { return u.flash.value },
    update(dt, time) {
      clock = Math.max(clock, u.clock.value) + dt
      fed = performance.now()
      const h = st.hero()
      u.clock.value = clock
      u.level.value += Math.max(-rate * dt, Math.min(rate * dt, goal - u.level.value))
      u.wader.value.set(h.x - middle.x, h.y, h.z - middle.z)
      const lean = 3 + 15 * gust
      u.gale.value.x += (blowX * lean - u.gale.value.x) * (1 - Math.exp(-dt * 3))
      u.gale.value.y += (blowZ * lean - u.gale.value.y) * (1 - Math.exp(-dt * 3))
      u.carried.value.x += u.gale.value.x * 0.9 * dt
      u.carried.value.y += u.gale.value.y * 0.9 * dt
      u.rough.value = Math.min(1.4, 0.2 + u.level.value + gust * 0.5)
      if ((next -= dt) <= 0 && !hush) self.strike()
      if (glare > 0) {
        glare = Math.max(0, glare - dt)
        // Two beats, like the real ones.
        u.flash.value = glare > 0.5 ? 1 : glare > 0.42 ? 0.15 : glare * 1.9
        if (bolt) bolt.visible = glare > 0.34
      } else u.flash.value = 0
      shade.visible = u.dark.value > 0.01 || u.flash.value > 0.01
      dust.update(dt)
      rings.update(dt)
      const speed = 2.5 + 24 * gust, yaw = Math.atan2(-blowX, -blowZ), show = 0.25 + 0.75 * gust
      const cx = h.x - middle.x, cz = h.z - middle.z
      airborne.forEach((o, i) => {
        o.x += blowX * speed * o.k * dt
        o.z += blowZ * speed * o.k * dt
        o.y += Math.sin(clock * 3 + i) * dt * 0.8
        const dx = o.x - cx, dz = o.z - cz
        if (dx * dx + dz * dz > 300) {
          const s = luck.range(-14, 14)
          o.x = cx - blowX * 15 + blowZ * s
          o.z = cz - blowZ * 15 - blowX * s
          o.y = luck.range(0.3, 4.6)
        }
        const t = o.leaf ? leaves : wisps, k = o.leaf ? i - 46 : i
        if (!o.leaf && i / 46 > show * 1.05 - 0.2) return t.hide(k)
        t.set(k, { x: o.x, y: h.y + o.y, z: o.z, yaw: o.leaf ? o.spin + clock * 5 : yaw, pitch: o.leaf ? clock * 4 + i : 0.03, scale: o.leaf ? 1.3 : 0.7 + gust })
      })
      // A third of what floats per frame is plenty.
      turnOf = (turnOf + 1) % 3
      for (let i = turnOf; i < drifting.length; i += 3) {
        const o = drifting[i], pace = (0.7 + gust) * o.k * dt * 3
        const nx = o.x + blowX * pace, nz = o.z + blowZ * pace
        if ((nx - cx) ** 2 + (nz - cz) ** 2 > 900 || u.level.value < 0.08 || !map.open(nx + middle.x, nz + middle.z)) {
          const a = luck.range(0, 6.28), d = luck.range(6, 27), x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d
          if (u.level.value > 0.08 && map.room(x + middle.x, z + middle.z) >= 1) {
            o.x = x
            o.z = z
          } else {
            o.x = 1e6
            o.t.hide(o.i)
            continue
          }
        } else {
          o.x = nx
          o.z = nz
        }
        o.yaw += o.turn * dt * 3
        const X = o.x + middle.x, Z = o.z + middle.z
        o.t.set(o.i, { x: o.x, y: self.float(X, Z) + 0.02, z: o.z, yaw: o.yaw, pitch: 0.09 * Math.sin(clock * 1.7 + i), roll: 0.09 * Math.cos(clock * 1.3 + i) })
      }
    },
  }
  return st.add(self)
}

// The gusts and what they do to the hero.
//   held()      hands on something    big   too strong for a statue
//   on(stage)   each change           fall()  thrown      brave(how)  still standing
export function gale(st, sky, r, { first, every, big = false, held = () => false, on = () => {}, fall = () => {}, brave = () => {}, angle = null } = {}) {
  const w = wind(r, st.luck, { first, every, angle })
  let thrown = 0, covered = false, look = 0, planted = 0, power = 0, how = '', before = null, idle = 0, pushX = 0, pushZ = 0, nextX = 0, nextZ = 0
  const self = {
    wind: w,
    get covered() { return covered },
    get thrown() { return thrown },
    get stage() { return w.stage },
    // Seconds without a step of the hero's own. What the wind does to them does
    // not count, or nobody could ever stop once pushed.
    get idle() { return Math.max(idle, st.still) },
    feel(h, dt) {
      pushX = nextX
      pushZ = nextZ
      nextX = nextZ = 0
      if (before && dt > 0) {
        const vx = (h.x - before.x) / dt, vz = (h.z - before.z) / dt
        const own = Math.min(Math.hypot(vx, vz) + 1.1, Math.hypot(vx - pushX, vz - pushZ))
        idle = own < 1.7 && h.grounded !== false ? idle + dt : 0
      }
      before = { x: h.x, z: h.z }
    },
    shove(h, dt, x, z, speed) {
      const { sim } = st.ctx.game ?? {}
      nextX += x * speed
      nextZ += z * speed
      if (h.grounded !== false) sim?.recoil?.({ x, y: 0, z }, shove(speed, dt))
      else if (sim?.p) {
        // Up in the air there is nothing to hold: the wind carries.
        const nx = x * speed * 0.6 * dt, nz = z * speed * 0.6 * dt
        if (st.floor(h.x + nx * 4, h.z + nz * 4, h.y) < h.y + 0.6) {
          sim.p.x += nx
          sim.p.z += nz
        }
      }
    },
    update(dt, input = {}) {
      const stage = w.step(dt), h = st.hero()
      if (stage === 'annonce') {
        thrown = 0
        how = ''
        st.bell(174.6)
        st.after(0.18, () => st.bell(130.8))
        st.after(0.36, () => st.bell(98))
      }
      if (stage) on(stage)
      planted = input.held ? planted + dt : 0
      const danger = w.stage !== 'calme'
      power += ((w.blowing ? 1 : w.stage === 'annonce' ? 0.22 : 0) - power) * (1 - Math.exp(-dt * (w.blowing ? 9 : 3)))
      sky.blow(power, w)
      sky.sign(w.stage === 'annonce' ? 1 : w.blowing ? 0.6 : 0, h, w)
      if (danger && (look -= dt) <= 0) {
        look = 0.12
        covered = sheltered(st.floor, h, w)
      }
      if (w.blowing) {
        const safe = steadfast(r, { still: self.idle, held: held(h), sheltered: covered, planted: planted > 0.2 }, big)
        if (!safe) {
          self.shove(h, dt, w.x, w.z, r.push * (big ? 1.2 : 1))
          const was = thrown
          thrown += dt
          if (was <= 0.6 && thrown > 0.6) fall()
        } else how ||= held(h) ? 'corde' : covered ? 'mur' : 'statue'
      }
      if (stage === 'calme') {
        if (thrown < 0.35) brave(how)
        covered = false
      }
      return stage
    },
  }
  return self
}

// The ground goes red, then goes. fell(hole) when the hero was still on it.
export function cracks(st, sky, { warn = 1.5, r = 2.3, fell = () => {}, dodged = () => {} } = {}) {
  const slabs = troop(sky.here, st.mat, 40, sky.sand ? (b) => forms.slab(b, 0xc09a68, 0x8a6236) : forms.slab), pool = [], live = []
  for (let i = 0; i < 5; i++) {
    const ring = circle(st.root, { x: 0, y: 0, z: 0, r, color: 0xff5a36 })
    ring.show(false)
    pool.push({ ring, busy: false, first: i * 8 })
  }
  return st.add({
    live,
    open(p) {
      const slot = pool.find((o) => !o.busy)
      if (!slot) return null
      const y = Math.max(st.floor(p.x, p.z, p.y ?? st.hero().y), sky.water(p.x, p.z))
      const c = { slot, x: p.x, y, z: p.z, t: 0, down: false }
      slot.busy = true
      slot.ring.move(c)
      slot.ring.show(true)
      slot.ring.fill(0)
      live.push(c)
      st.bell(82.4)
      sky.spray({ ...c, y }, { count: 10, color: 0x9a8a70, speed: 2, up: 2.2, size: 0.06 })
      return c
    },
    // Anything still open within reach of p.
    near: (p, d = r) => live.find((c) => Math.hypot(c.x - p.x, c.z - p.z) < d) ?? null,
    update(dt, time) {
      for (const c of [...live]) {
        c.t += dt
        c.slot.ring.update(dt, time)
        c.slot.ring.fill(c.t / warn)
        const local = sky.local(c), k = Math.max(0, c.t - warn)
        for (let i = 0; i < 7; i++) {
          const a = i * 2.4, d = 0.62 * Math.sqrt(i) * r * 0.55, shake = c.down ? 0 : 0.05 * Math.sin(c.t * 40 + i * 2) * (c.t / warn)
          slabs.set(c.slot.first + i, {
            x: local.x + Math.cos(a) * d * (1 + k * 0.5), z: local.z + Math.sin(a) * d * (1 + k * 0.5),
            y: c.y + 0.04 + shake + (c.down ? 2.6 * k - 6.5 * k * k : 0), yaw: a, pitch: k * (2 + i * 0.4), roll: k * (i % 2 ? 2 : -2), scale: 1,
          })
        }
        if (!c.down && c.t >= warn) {
          c.down = true
          c.slot.ring.show(false)
          sky.splash(c, 2.2)
          sky.spray(c, { count: 26, color: 0x7d7468, speed: 5, up: 6, size: 0.13, life: 1 })
          st.bell(61.7)
          const h = st.hero(), d = Math.hypot(h.x - c.x, h.z - c.z)
          if (d < r && h.grounded !== false) fell(c)
          else if (d < r * 2.4) dodged(c)
        }
        if (c.t > warn + 1.5) {
          for (let i = 0; i < 8; i++) slabs.hide(c.slot.first + i)
          c.slot.busy = false
          live.splice(live.indexOf(c), 1)
        }
      }
    },
  })
}

// Rope from a post to what it holds: taut when tight, a curve when loose.
export function line(st) {
  const mesh = build(st.root, st.mat, {}, strand)
  return {
    root: mesh,
    set(a, b, grip = 1) {
      const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dz), l = Math.hypot(d, dy)
      mesh.position.set(a.x, a.y, a.z)
      mesh.rotation.set(Math.atan2(dy, d), Math.atan2(-dx, -dz), 0, 'YXZ')
      mesh.scale.set(1, 0.04 + 0.5 * Math.max(0, 1 - grip), l)
    },
    hide() { mesh.visible = false },
  }
}

// The hero's body rides higher than the engine believes: the engine walks on
// the street, the raft floats above it. The game copies the engine's position
// into the body every frame, so a lift lasts one frame and leaves no trace.
export function rider(st) {
  const { sim, actors } = st.ctx.game ?? {}
  let body = null
  // A hero who has just been moved is drawn at the old place until the next picture:
  // the body is looked for until it stands where the engine says.
  const find = () => (body ??= actors?.children?.find((o) => o.position && Math.hypot(o.position.x - sim.p.x, o.position.y - sim.p.y, o.position.z - sim.p.z) < 1e-3) ?? null)
  return {
    // There is somebody to draw: always in the game, never on the bench.
    found: !!sim && !!actors?.children?.length,
    lift(y) { if (find()) body.position.set(sim.p.x, sim.p.y + y, sim.p.z) },
    // The engine hides the hero when its own camera is up against a wall: not
    // when the picture is taken from somewhere else.
    show() { if (find()) body.visible = true },
  }
}
// Adds a displacement to the hero without ever going through a wall. Returns
// false when there was no room.
export function carry(st, dx, dz) {
  const { sim } = st.ctx.game ?? {}, h = st.hero()
  // The engine's own foot, wider than the one the world lends to trials: a hero
  // set down inside a wall is sent up to its roof by the engine.
  const y = sim?.p ? sim.floor?.(sim.p.x + dx, sim.p.z + dz, 0.437, sim.p.y) ?? sim.p.y : st.floor(h.x + dx, h.z + dz, h.y), from = sim?.p ? sim.p.y : h.y
  if (y > from + 0.7) return false
  if (!sim?.p) {
    st.ctx.place?.(h.x + dx, h.z + dz, h.yaw)
    return true
  }
  sim.p.x += dx
  sim.p.z += dz
  // On foot, keep to the slope. In the air, keep the jump.
  if (h.grounded !== false && y > from - 0.8) sim.p.y = y
  return true
}

// A place for the camera from which `at` can really be seen. `others` are people:
// nobody may stand between the two, nor right in front of the glass. Next to the hero
// the picture would be sharp on them alone: then from further, with a longer lens.
// Sharp begins at 3.3 m; the rest is for a hero who takes a last step or two.
export function lens(st, at, { back = 7, ...how } = {}) {
  const h = st.hero(), apart = (v) => Math.hypot(v.from.x - h.x, v.from.y - h.y - 1.4, v.from.z - h.z)
  const near = framing(st, at, { back, ...how })
  if (Math.hypot(h.x - at.x, h.z - at.z) < 0.6 || apart(near) > 4.3) return near
  let best = near
  // `shy`, no room behind the hero: from another side.
  for (const shy of [false, true]) for (const far of [1, 1.4, 1.8, 2.3]) {
    const v = framing(st, at, { back: back * far, ...how, shy }), reach = Math.hypot(v.from.x - at.x, v.from.z - at.z)
    if (far > 1) v.fov = (Math.atan(0.4245 * Math.min(1, back / reach)) * 360) / Math.PI
    if (apart(v) > 4.3) return v
    if (apart(v) > apart(best) + 0.3) best = v
  }
  return best
}
function framing(st, at, { back, up = 3, yaw = null, aim = 1.3, others = [], shy = false, tight = null }) {
  const eye = { x: at.x, y: at.y + aim, z: at.z }, h = st.hero()
  let best = null
  for (let i = 0; i < 16; i++) {
    const a = (yaw ?? 0) + ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 8
    let d = 1.2
    for (; d < back; d += 0.6) {
      const k = d / back, x = at.x + Math.sin(a) * d, z = at.z + Math.cos(a) * d, y = eye.y + (up - aim) * k
      if (st.floor(x, z, at.y) > y - 0.35) break
    }
    const r = Math.max(1.6, Math.min(back, d) - 0.5), beside = shy && Math.hypot(at.x + Math.sin(a) * r - h.x, at.z + Math.cos(a) * r - h.z) < 4.2
    const crowded = tight ? tight({ x: at.x + Math.sin(a) * r, y: eye.y + ((up - aim) * r) / back, z: at.z + Math.cos(a) * r }, eye) : 0
    const worth = d * (st.hides(at, a, back, others) ? 0.4 : 1) * (beside ? 0.6 : 1) * (1 - 0.7 * crowded)
    if (!best || worth > best.worth + 0.8) best = { a, d, worth }
    if (worth >= back) break
  }
  const d = Math.max(1.6, Math.min(back, best.d) - 0.5), k = d / back
  return { from: { x: at.x + Math.sin(best.a) * d, y: eye.y + (up - aim) * k, z: at.z + Math.cos(best.a) * d }, to: eye, yaw: best.a }
}
// A wide shot from above ends up against a roof or a boiler that the ground knows nothing
// about: here is what is really drawn around a place, read once. Then, for a lens and
// what it looks at, the share of the picture taken by something close, from 0 to 1.
export function elbow(ctx, centre, reach = 15) {
  const drawn = relief(ctx, centre, reach, { high: 14, peaks: true }), fan = [0, 0.2, -0.2, 0.4, -0.4]
  return (from, to) => {
    const a = Math.atan2(to.x - from.x, to.z - from.z), d = Math.hypot(to.x - from.x, to.z - from.z), slope = (to.y - from.y) / Math.max(d, 1)
    return fan.filter((b) => {
      for (let k = 0; k < Math.min(5, d - 2); k += 0.5) {
        const x = from.x + Math.sin(a + b) * k, z = from.z + Math.cos(a + b) * k
        if (drawn.peak(x, z) > from.y + slope * k - 0.3 - centre.y) return true
      }
      return false
    }).length / fan.length
  }
}
// Turns a model slowly towards an angle.
export const swing = (o, yaw, k) => { o.rotation.y += turn(yaw - o.rotation.y) * k }
export { build, shapes, circle, troop }
