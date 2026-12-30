import * as T from 'three'
import { LIGHTS, WAVES } from './aether.js'
import { STREET } from './scene.js'
import { volumes } from './volumes.js'
import { bolts } from './bolts.js'
import { ground } from './ground.js'
import { motes } from './motes.js'
import { strands } from './strands.js'
import { reading } from './palettes.js'
import { scores } from './scores.js'

// World radius of each form for a mesh scale of 1.
const NEAR = { blast: 0.9, orb: 0.3, twister: 1, plume: 1 }
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)')

// The conductor. It owns what a spell does to the whole picture: the light it
// throws, the daylight it steals, the air it bends. Nothing in here can touch
// damage, targets or timing: it only receives points and radii.
export function spectacle(light) {
  const air = light.aether
  const { u } = light
  const vol = volumes(air),
    bolt = bolts(air),
    dirt = ground(air),
    dust = motes(air),
    ink = strands(air)
  const live = new Set(),
    lamps = new Set(),
    waves = [],
    shades = []
  const few = air.mobile ? 0.42 : 1
  const day = [V(0.62, 0.65, 0.7), V(0.56, 0.41, 0.37), V(0.075, 0.1, 0.17)]
  const now = air.shared.now
  let owner = null,
    kick = 0,
    lastManga = -9,
    lastBlow = -9,
    blowBefore = -9,
    manga = null,
    dimmed = 0,
    drawn = 0,
    rested = 9,
    cutting = false
  const { rnd } = bolt

  function play(life, draw, end, anchors = []) {
    const fx = { age: 0, life, draw, end, anchors, owner }
    live.add(fx)
    return fx
  }
  function finish(fx) {
    if (!live.delete(fx)) return
    const kept = owner
    owner = fx.owner
    fx.end?.()
    owner = kept
  }
  // Life is only a clock. "gain" shapes the brightness of a body.
  const body = (mesh, give, life, draw, end) => {
    const v = mesh.material.uniforms
    return play(
      life,
      (age, x, dt) => {
        v.age.value = age
        draw?.(mesh, age, x, v, dt)
      },
      () => {
        give(mesh)
        end?.()
      },
      [mesh.position],
    )
  }
  const kit = {
    V, clamp, rnd, few, light, u, now,
    play,
    finish,
    // What was still to come is dropped, not hurried, when a caster is cleared.
    after: (seconds, fn, ...anchors) => play(seconds, null, () => cutting || fn(), anchors),
    // True once the system asks for less motion: nothing may strobe.
    get steady() {
      return !!calm.matches
    },
    volume(form, pal, o, draw) {
      const m = vol.take(form, pal, { ...o, seed: o.seed ?? rnd(8) }, o.order)
      if (o.at) m.position.copy(o.at)
      if (o.size) Array.isArray(o.size) ? m.scale.set(...o.size) : m.scale.setScalar(o.size)
      // A blast that swallows the camera thins out: the fight stays readable.
      const open = NEAR[form]
      const inside = (mesh, age, x, v, dt) => {
        v.gain.value = 1
        draw?.(mesh, age, x, v, dt)
        if (!open) return
        const d = mesh.position.distanceTo(u.eye.value) / (mesh.scale.x * open + 0.01)
        v.gain.value *= 0.26 + 0.74 * clamp((d - 0.6) / 1.7) ** 1.2
      }
      return Object.assign(body(m, vol.give, o.life, inside), { mesh: m })
    },
    decal(kind, pal, q, r, o = {}, draw) {
      const m = dirt.take(kind, pal, q, r, { ...o, seed: o.seed ?? rnd() })
      // A mark wider than the stage would fill the frame from under the feet.
      const near = (mesh, age, x, v, dt) => {
        v.gain.value = 1
        draw?.(mesh, age, x, v, dt)
        if (r > 3) v.gain.value *= 0.3 + 0.7 * clamp((q0.distanceTo(u.eye.value) / r - 0.35) / 1.5)
      }
      const q0 = m.position
      return Object.assign(body(m, dirt.give, o.life ?? 2, near), { mesh: m })
    },
    brush(path, pal, o, draw) {
      const m = ink.take(path, pal, { ...o, seed: o.seed ?? rnd(9) })
      if (o.at) m.position.copy(o.at)
      if (o.size) m.scale.setScalar(o.size)
      return Object.assign(body(m, ink.give, o.life, draw), { mesh: m })
    },
    // Lightning is redrawn at its own pace, whatever the frame rate.
    arcs(pal, o, trace, anchors = []) {
      const m = bolt.take(pal, o)
      const v = m.material.uniforms
      let wait = 0
      return Object.assign(
        play(
          o.life,
          (age, x, dt) => {
            wait -= dt
            if (wait <= 0) {
              wait = (o.pace ?? 0.05) * rnd(0.7, 1.35) * (calm.matches ? 6 : 1)
              bolt.redraw(m, (path) => trace(path, age, x))
            }
            const e = o.shape ? o.shape(x, age) : (1 - x) ** 1.4
            v.gain.value = e * (calm.matches ? 0.8 : 0.86 + 0.14 * Math.sin(age * 57 + o.life * 7))
          },
          () => bolt.give(m),
          anchors,
        ),
        { mesh: m },
      )
    },
    // Colour in, position by reference: a lamp can ride on a projectile.
    lamp(at, color, power, soft, life, shape, follow = false) {
      const l = { at: follow ? at : at.clone(), color, power, soft, age: 0, life, shape, owner, level: 0, follow }
      lamps.add(l)
      return l
    },
    unlamp: (l) => lamps.delete(l),
    wave(at, reach, force, { life = 0.6, width = 0.5, lens = 0, chroma = 1, hold } = {}) {
      if (calm.matches) return
      const w = { at: at.clone(), reach, force, life, width, lens, chroma, age: 0, owner, hold }
      waves.push(w)
      if (waves.length > 9) waves.shift()
      return w
    },
    dim(amount, pal, { rise = 0.12, hold = 0.2, fall = 0.8 } = {}) {
      const s = { amount: amount * (calm.matches ? 0.45 : 0.8), tint: pal.gloom, rise, hold, fall, age: 0, owner }
      if (rise < 0.03 && now.value - lastBlow > 0.05) [blowBefore, lastBlow] = [lastBlow, now.value]
      shades.push(s)
      return s
    },
    jolt(k) {
      kick = Math.max(kick, k)
    },
    panel(at, pal) {
      if (calm.matches || now.value - lastManga < 1.5) return
      // An ink page needs a quiet picture: right after another great blow it is one flash too many.
      if (now.value - (now.value - lastBlow > 0.05 ? lastBlow : blowBefore) < 1.2) return
      // So do the small bursts that lead a line of blows to its end.
      for (const l of lamps) if (!l.follow && l.age > 0.02 && l.age < 0.4) return
      lastManga = now.value
      manga = { at: at.clone(), pal, age: 0, seen: performance.now(), owner }
    },
    spray(kind, count, make) {
      const n = Math.max(1, Math.round(count * few))
      for (let i = 0; i < n; i++) {
        const [p, v, life, size, color, o] = make(i / n, i)
        dust.add(kind, p, v, life, size, color, { seed: rnd(), ...o })
      }
    },
    // Random direction, biased upwards by "lift".
    dir(lift = 0) {
      const y = rnd(-1, 1),
        a = rnd(Math.PI * 2),
        r = Math.sqrt(1 - y * y)
      const v = V(r * Math.cos(a), y, r * Math.sin(a))
      v.y += lift
      return v.normalize()
    },
    floor: () => 0,
    get load() {
      return live.size
    },
  }
  const score = scores(kit)

  function update(dt) {
    if (!(dt > 0)) return
    now.value += dt
    for (const fx of [...live]) {
      fx.age += dt
      if (fx.age >= fx.life) finish(fx)
      else {
        owner = fx.owner
        fx.draw?.(fx.age, fx.age / fx.life, dt)
      }
    }
    owner = null
    // Daylight. The largest request wins; each one breathes on its own.
    let level = 0,
      tint = null
    for (let i = shades.length - 1; i >= 0; i--) {
      const s = shades[i]
      s.age += dt
      const out = s.age - s.rise - s.hold
      if (out > s.fall) {
        shades.splice(i, 1)
        continue
      }
      const k = s.amount * (s.age < s.rise ? s.age / s.rise : out > 0 ? (1 - out / s.fall) ** 1.6 : 1)
      if (k > level) {
        level = k
        tint = s.tint
      }
    }
    // Daylight comes back slowly: between two techniques, the street would blink.
    dimmed += (level - dimmed) * (1 - Math.exp(-dt * (level > dimmed ? 26 : 2.4)))
    const g = u.gloom.value
    if (tint) g.set(g.x + (tint[0] - g.x) * 0.3, g.y + (tint[1] - g.y) * 0.3, g.z + (tint[2] - g.z) * 0.3, dimmed)
    else g.w = dimmed < 0.003 ? 0 : dimmed
    // The same floor as in the last pass: smoke and lamps belong to the street they stand in.
    const left = (x) => STREET + (1 - STREET) * (1 + (x - 1) * g.w)
    const keep = left(g.x * 0.3 + g.y * 0.5 + g.z * 0.2)
    const base = u.night.value > 0.5 ? day[2] : u.dusk.value > 0.5 ? day[1] : day[0]
    air.shared.ambient.value.set(
      base.x * left(g.x),
      base.y * left(g.y),
      base.z * left(g.z),
    )
    for (const l of lamps) {
      l.age += dt
      if (l.age >= l.life) lamps.delete(l)
      else l.level = l.power * (l.shape ? l.shape(l.age / l.life, l.age) : (1 - l.age / l.life) ** 2)
    }
    const eye = u.eye.value
    const best = [...lamps]
      .filter((l) => l.level > 0.01)
      .sort((a, b) => b.level / (6 + b.at.distanceTo(eye)) - a.level / (6 + a.at.distanceTo(eye)))
      .slice(0, LIGHTS)
    u.spellCount.value = best.length
    best.forEach((l, i) => {
      // The world is darkened afterwards: keep the lit surfaces at full power.
      const close = l.power > 8 ? 0.35 + 0.65 * clamp((l.at.distanceTo(eye) - 2) / (6 + l.soft * 1.6)) : 1
      u.spellLight.value[i].set(l.at.x, l.at.y, l.at.z, (l.level * close) / keep)
      u.spellTint.value[i].set(...l.color, l.soft)
    })
    for (let i = waves.length - 1; i >= 0; i--) if ((waves[i].age += dt) >= waves[i].life) waves.splice(i, 1)
    const front = waves.slice(-WAVES)
    let split = 0
    u.waveCount.value = front.length
    front.forEach((w, i) => {
      const x = w.age / w.life,
        go = 1 - (1 - x) ** 2.4
      const fade = w.hold ? w.hold(x) : (1 - x) ** 1.5
      u.wave.value[i].set(w.at.x, w.at.y, w.at.z, w.lens ? w.reach : w.reach * go)
      u.waveForce.value[i].set(w.force * fade, w.width * (0.4 + 1.1 * x), w.lens, w.chroma)
      if (!w.lens) split = Math.max(split, w.force * fade * w.chroma)
    })
    u.fringe.value = Math.min(0.0045, split * 0.05)
    const m = u.manga.value
    m.x = 0
    if (manga) {
      // A page is a blink of the eye, even while the fight runs in slow motion.
      // One slow image counts for a thirtieth, or a stutter would skip the page.
      const real = performance.now()
      const a = (manga.age += Math.max(dt, Math.min(1 / 30, (real - manga.seen) / 1000)))
      manga.seen = real
      const p = V(manga.at.x, manga.at.y, manga.at.z).project(air.camera)
      if (a > 0.1) manga = null
      else if (p.z < 1) {
        // One page, lit at the blow like the blast it announces: a dark one first made a second flash.
        m.set(a < 0.055 ? 0.82 : 0.45 * (1 - (a - 0.055) / 0.045), p.x * 0.5 + 0.5, p.y * 0.5 + 0.5, 2)
        u.mangaTint.value.fromArray(manga.pal.lamp)
      }
    }
    dust.update()
    // The eye is still opening when the last spark has gone: switched off at once,
    // the street would jump back to full light.
    rested = live.size || dust.busy || g.w > 0 || front.length || best.length || m.x ? 0 : rested + dt
    drawn = rested < 2
    u.craftOn.value = drawn ? 1 : 0
    if (!drawn && now.value > 900) {
      now.value = 0
      lastManga = lastBlow = blowBefore = -9
      dust.clear()
    }
  }
  function shift(d) {
    for (const fx of live) for (const q of fx.anchors) q.add(d)
    for (const l of lamps) if (!l.follow) l.at.add(d)
    for (const w of waves) w.at.add(d)
    manga?.at.add(d)
    dust.shift(d)
  }
  function clear(who) {
    cutting = true
    try {
      for (const fx of [...live]) if (!who || fx.owner === who) finish(fx)
    } finally {
      cutting = false
    }
    for (const l of lamps) if (!who || l.owner === who) lamps.delete(l)
    for (const list of [waves, shades])
      for (let i = list.length - 1; i >= 0; i--) if (!who || list[i].owner === who) list.splice(i, 1)
    if (!who || who.first) {
      dust.clear()
      manga = null
      dimmed = kick = 0
      rested = 9
      u.gloom.value.w = u.fringe.value = u.manga.value.x = 0
      u.spellCount.value = u.waveCount.value = u.craftOn.value = 0
    }
  }
  // Each caster keeps its own list, so clearing an opponent leaves the
  // player's explosion in the air. The first one also drives the clock.
  let voices = 0
  function voice() {
    const who = { first: !voices++, floor: () => 0 }
    const wrap =
      (fn) =>
      (...args) => {
        const kept = owner
        owner = who
        kit.floor = who.floor
        try {
          return fn(...args)
        } finally {
          owner = kept
        }
      }
    const out = { on: true, first: who.first }
    for (const [name, fn] of Object.entries(score)) out[name] = wrap(fn)
    out.setFloor = (fn) => (who.floor = fn)
    out.update = (dt) => who.first && update(dt)
    out.shift = (d) => who.first && shift(d)
    out.clear = () => clear(who)
    // Something of any caster is still on screen, or about to be.
    Object.defineProperty(out, 'busy', { get: () => live.size > 0 || !!drawn })
    out.kick = () => {
      const k = kick
      if (who.first) kick = 0
      return who.first ? k : 0
    }
    return out
  }
  {
    const undo = [vol.prime(), bolt.prime(), dirt.prime(), ink.prime()]
    dust.mesh.visible = true
    air.prime()
    for (const f of undo) f()
    dust.mesh.visible = false
  }
  return { voice, update, reading }
}

// Used where no spell layer exists (tests without a screen): same calls,
// nothing drawn, and the original effects stay in place.
export function silence() {
  const none = () => {}
  return new Proxy({ on: false, first: false, busy: false, kick: () => 0 }, { get: (o, k) => (k in o ? o[k] : none) })
}
