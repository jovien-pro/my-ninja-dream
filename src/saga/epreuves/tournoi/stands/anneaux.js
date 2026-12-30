import { V, T, clamp } from '../../ruse/scene.js'
import { sin, cos, tint, PI, TAU, CLOTH, GOLD, WOOD } from '../../../../geo.js'
import { teapot, vessel } from '../../../../stallWares.js'
import { astray, late, local, shout } from '../jeu.js'
import { cream, cut, dark, disc, FLAT, gold, ink, layered, red, scenery } from '../manege.js'
import { drift, gauss, hand, landing, needle, pegs, soaked, toss } from '../regles.js'
import { cries, lots } from '../textes.js'

const flight = 0.55, spread = 0.52
// Three steps: the further, the higher, the dearer.
const step = (z) => (z > 1.95 ? 0.96 : z > 1.12 ? 1.34 : 1.74), big = 1.42
const shapes = {
  theiere(b) { teapot(b, 0, 0, 0, 0.17, 0xb9402c, 0.5) },
  bouteille(b) { vessel(b, 0, 0, 0, 0.15, 0.5, 'vase', 0x2c5a86, 0x9a6a49, 14) },
  champignon(b) {
    b.lathe(0, 0, 0, [[0, 0.09], [0.05, 0.1], [0.2, 0.06], [0.28, 0.065]], cream, WOOD, 14)
    b.lathe(0, 0.24, 0, [[0, 0.06], [0.01, 0.2], [0.07, 0.19], [0.15, 0.12], [0.19, 0.02]], (i, j) => (j < 1 ? cream : red), WOOD, 18)
    for (let i = 0; i < 6; i++) b.ball(0.135 * sin(i * 1.05), 0.335, 0.135 * cos(i * 1.05), 0.03, 0.018, 0.03, cream, WOOD, 7)
  },
  // A roly-poly man in a striped waistcoat, very pleased with himself.
  bonhomme(b) {
    b.lathe(0, 0, 0, [[0, 0.09], [0.05, 0.15], [0.15, 0.165], [0.25, 0.12], [0.28, 0.08]], (i, j) => (j < 1 ? ink : i % 4 < 2 ? 0x2f7d74 : cream), WOOD, 24)
    b.ball(0, 0.37, 0, 0.115, 0.115, 0.11, 0xf0c39c, WOOD, 16)
    b.lathe(0, 0.45, 0, [[0, 0.12], [0.02, 0.12], [0.025, 0.07], [0.12, 0.06], [0.13, 0.01]], ink, WOOD, 14)
    for (const s of [-1, 1]) {
      b.ball(s * 0.042, 0.385, 0.1, 0.012, 0.018, 0.01, ink, FLAT, 8)
      b.pipe([V(0, 0.345, 0.112), V(s * 0.04, 0.335, 0.112), V(s * 0.085, 0.365, 0.09)], [0.018, 0.015, 0.004], dark, WOOD, 6)
    }
    b.ball(0, 0.362, 0.115, 0.018, 0.016, 0.016, 0xe0826a, WOOD, 8)
  },
  grenouille(b) {
    const green = 0x6a9a3d
    b.ball(0, 0.12, 0, 0.17, 0.13, 0.15, green, WOOD, 16)
    b.ball(0, 0.09, 0.06, 0.12, 0.09, 0.1, 0xe6dfa0, WOOD, 12)
    b.ball(0, 0.25, 0.03, 0.13, 0.08, 0.11, green, WOOD, 16)
    b.pipe([V(-0.1, 0.24, 0.1), V(0, 0.225, 0.143), V(0.1, 0.24, 0.1)], 0.008, dark, WOOD, 5)
    for (const s of [-1, 1]) {
      b.ball(s * 0.07, 0.32, 0.06, 0.036, 0.036, 0.034, cream, WOOD, 10)
      b.ball(s * 0.07, 0.323, 0.09, 0.015, 0.02, 0.008, ink, FLAT, 8)
      b.ball(s * 0.15, 0.06, 0.03, 0.06, 0.05, 0.12, tint(green, 0.85), WOOD, 10)
      b.pipe([V(s * 0.1, 0.14, 0.12), V(s * 0.12, 0.02, 0.17)], [0.028, 0.02], tint(green, 1.1), WOOD, 6)
    }
  },
  bambou(b) {
    layered(b, 0, 0, 0, [[0, 0.12, dark], [0.05, 0.11, dark], [0.055, 0.05, gold], [0.2, 0.046, gold], [0.205, 0.056, 0xb27f3a], [0.225, 0.056, 0xb27f3a], [0.23, 0.046, gold], [0.38, 0.042, gold], [0.385, 0.052, 0xb27f3a], [0.405, 0.052, 0xb27f3a], [0.41, 0.042, gold], [0.56, 0.038, gold]], GOLD, 12)
    for (const [y, a] of [[0.4, 0.5], [0.44, 2.6], [0.52, -1.2]]) for (const k of [-0.3, 0.3])
      b.tri(V(0.04 * sin(a), y, 0.04 * cos(a)), V(0.24 * sin(a + k), y + 0.09, 0.24 * cos(a + k)), V(0.08 * sin(a + k), y + 0.06, 0.08 * cos(a + k)), 0x6f9a3f, CLOTH)
  },
}
// A round tag hangs in front of each lot: as many dots as points, and nothing behind.
function tag(b, value) {
  cut(b, disc(0.14, 24), 0, 0.02, cream, gold)
  b.place(0, 0, 0, PI, () => { cut(b, disc(0.14, 24), 0, 0.004, gold); cut(b, disc(0.05, 14), 0.004, 0.004, red, red, FLAT) })
  const at = { 1: [[0, 0]], 2: [[-0.048, 0], [0.048, 0]], 3: [[0, 0.048], [-0.048, -0.036], [0.048, -0.036]] }[value]
  for (const [x, y] of at) cut(b, disc(0.034, 12, 1, 1, x, y), 0.02, 0.004, red, red, FLAT)
}
const rope = (b, c) => {
  b.place(0, 0, 0, [PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.27, 0.27, 0.032, c, CLOTH, 30, 6))
  for (let i = 0; i < 10; i++) b.ball(0.27 * sin(i * TAU / 10), 0, 0.27 * cos(i * TAU / 10), 0.04, 0.036, 0.04, tint(c, i % 2 ? 1.25 : 0.8), CLOTH, 6)
}

export default {
  back: true, view: [[0, 2.8, 2.2], [0, 0.79, -6], 49],
  build(f, g) {
    const { s, sky } = f
    s.prop((b) => {
      scenery(b, { sky: 0xf0c27c, sun: 0xd9542b, far: 0xb9785a, near: 0x7c8a4a, seed: 2.2 })
      for (const [z, d] of [[2.32, 0.72], [1.52, 0.8], [0.78, 0.7]]) {
        const y = step(z)
        b.box(0, y - 0.03, z, 4.1, 0.06, d, tint(dark, 1.5), 0.01, WOOD)
        for (let i = 0; i < 16; i++) b.box((i - 7.5) * 0.256, y - 0.23, z + d / 2, 0.256, 0.34, 0.03, i % 2 ? cream : 0x2f7d74, 0, CLOTH)
        b.box(0, y - 0.045, z + d / 2 + 0.01, 4.14, 0.05, 0.05, gold, 0.01, GOLD)
      }
    }, V(), 0, g)
    const items = pegs.map((q) => {
      const lot = s.prop((b) => shapes[q.id](b), V(q.x, step(q.z), q.z), 0, g), front = q.z > 1.95 ? 2.7 : q.z > 1.12 ? 1.94 : 1.15
      lot.scale.setScalar(big)
      return { q, lot, tag: s.prop((b) => tag(b, q.value), V(q.x, step(q.z) - 0.2, front), 0, g) }
    })
    const rings = [red, 0x2c5a86].map((c) => s.prop((b) => rope(b, c), V(), 0, g))
    // The way of the ring: a dotted line, and the mark that runs along it.
    const n = 16, dots = new T.BufferGeometry(), at = new Float32Array(n * 18)
    dots.setAttribute('position', new T.BufferAttribute(at, 3))
    const trail = s.glow(dots, 0xfff3d0, 0.9, g), mark = s.glow(new T.RingGeometry(0.22, 0.29, 32), 0xffd27a, 1, g)
    trail.frustumCulled = false
    mark.rotation.x = -PI / 2
    const water = sky.flood ? s.glow(new T.PlaneGeometry(4.4, 1.6), 0x3f8fae, 0.6, g) : null
    if (water) water.rotation.x = -PI / 2
    const set = {
      items, rings, trail, mark, level: 0, sway: 0,
      draw(angle) {
        for (let i = 0; i < n; i++) {
          const p = landing(hand.x, angle, i / (n - 1)), y = step(p.z) + 0.02, k = 0.022
          at.set([p.x - k, y, p.z - k, p.x - k, y, p.z + k, p.x + k, y, p.z + k, p.x - k, y, p.z - k, p.x + k, y, p.z + k, p.x + k, y, p.z - k], i * 18)
        }
        dots.attributes.position.needsUpdate = true
      },
      update(dt, t) {
        const hidden = sky.fog(t) > 0.55
        for (const { q, lot, tag } of items) {
          lot.visible = tag.visible = !hidden
          lot.position.x = tag.position.x = drift(q, t, set.sway)
          lot.position.y = step(q.z) + (soaked(q, set.level) ? -0.5 : 0)
          const want = set.blind ? PI : 0
          tag.rotation.y += (want - tag.rotation.y) * Math.min(1, dt * 7)
        }
        if (water) water.position.set(0, 0.92 + 0.36 * set.level + 0.01 * sin(t * 2), 2.4)
      },
      rest() {
        trail.visible = mark.visible = false
        for (const m of rings) m.visible = false
        f.thread(null)
      },
    }
    set.rest()
    return set
  },

  before(f, set, r, i) {
    set.level = f.sky.flood ? 0.2 + (0.7 * i) / Math.max(1, r.turns - 1) : 0
    set.sway = r.more || r.round ? 1 : 0
    set.blind = !!r.liars
    if (!r.liars) return
    const [good, trap] = f.s.dice.shuffle(pegs.filter((q) => !soaked(q, set.level)))
    r.true = good.id
    r.trap = trap.id
    shout(f, cries.worth(lots[good.id]), cries.worth(lots[trap.id]))
  },
  value: (r, hit) => (!hit.q ? 0 : !r.liars ? hit.q.value : hit.q.id === r.true ? 3 : hit.q.id === r.trap ? -1 : 1),
  // From the hand to the step, then around the lot, or away.
  *fly(f, set, who, at, hit) {
    const m = set.rings[who], from = V(who ? 1.45 : -1.45, 1.45, 3.9), y = step(at.z), to = V(at.x, y + (hit.q ? 0.75 : 0.04), at.z)
    m.visible = true
    f.s.string(520)
    for (let t = 0; t < flight; t += f.dt) {
      const k = t / flight
      m.position.lerpVectors(from, to, k)
      m.position.y += 0.75 * sin(k * PI)
      m.rotation.set(0.35 * sin(k * 9), k * 9, 0.3 * cos(k * 7))
      yield
    }
    const lot = hit.q && set.items.find((x) => x.q === hit.q).lot
    if (lot) {
      f.thud(0.4)
      f.flash(local(at.x, y + 0.3, at.z + 0.3), 0xffd27a, 0.5)
      f.spray(local(at.x, y + 0.5, at.z + 0.2), 0.7)
    } else f.s.string(120)
    yield* f.tween(0.3, (k) => {
      m.position.set(lot ? lot.position.x : at.x + 0.25 * k, lot ? y + 0.75 - 0.68 * k * k : y + 0.04 + 0.2 * sin(k * PI), lot ? hit.q.z : at.z - 0.1 * k)
      m.rotation.set(0.25 * (1 - k), 9, 0.2 * (1 - k))
    })
  },

  *mine(f, set, r) {
    const { s, sky } = f, flip = r.mirror ? -1 : 1, nudge = f.nudge()
    let angle = -0.1, held = 0, armed = false, t = 0, shot = null
    set.trail.visible = set.mark.visible = true
    s.ui.show({ prompt: { move: 'Tourner', act: 'Garder, puis lâcher' } })
    f.tip = () => {
      if (sky.fog(f.t) > 0.5) return { hold: armed }
      const soon = f.t + flight, best = pegs.filter((q) => !soaked(q, set.level)).map((q) => ({ q, worth: r.liars ? (q.id === r.true ? 9 : q.id === r.trap ? -9 : 0) : q.value - (q.value > 2 && f.turn % 3 ? 3 : 0) })).sort((a, b) => b.worth - a.worth)[0].q
      const x = drift(best, soon, set.sway) - hand.x - sky.wind(f.t) * 0.42 + astray(f, 3, 0.25), z = hand.z - best.z, want = Math.atan2(x, z)
      const power = clamp((Math.hypot(x, z) + astray(f, 4, 0.25) - 1.7) / 2.5, 0.02, 0.98), late = held > 6
      const calm = sky.leaf(f.t + flight) === null && (!r.beat || f.off() < 0.14 || late)
      return { stick: { x: clamp((want - angle) * 9 * flip, -1, 1), y: 0 }, hold: Math.abs(want - angle) < 0.09 && !(armed && Math.abs(needle(held, sky.wet) - power) < 0.035 && calm), key: 'anneau' + f.turn, think: r.mirror || r.liars ? 1.7 : 1.1 }
    }
    while (!shot) {
      yield
      const { c, dt } = f
      t += dt
      angle = clamp(angle + c.x * flip * 0.75 * dt, -spread, spread)
      if (c.pressed && !armed) {
        armed = true
        s.string(262)
      }
      if (armed && c.held) held += dt
      const shake = (sky.quake(f.t) ? 0.05 : 0) + (r.laughed ? 0.045 : 0), a = angle + shake * sin(f.t * 21), power = needle(held, sky.wet), p = landing(hand.x, a, power)
      set.draw(a)
      set.mark.position.set(p.x, step(p.z) + 0.035, p.z)
      set.mark.scale.setScalar(r.beat ? 0.75 + clamp(f.off()) * 1.2 : 1 + 0.06 * sin(f.t * 9))
      f.gauges([{ name: 'Force', value: power, tone: 'ok' }])
      nudge(t)
      if (f.late(t)) return yield* late(f, set)
      if (armed && !c.held) shot = { a, power, beat: f.off() < 0.17 }
    }
    f.tip = null
    set.trail.visible = set.mark.visible = false
    const at = landing(hand.x, shot.a, shot.power, sky.wind(f.t)), stopped = sky.leaf(f.t + flight * 0.7) !== null, shaken = sky.quake(f.t)
    const hit = stopped ? { value: 0 } : toss(f.t + flight, at, set.level, set.sway)
    yield* this.fly(f, set, 0, at, hit)
    const v = this.value(r, hit), n = v > 0 ? v * (r.beat && shot.beat ? 2 : 1) * (shaken ? 2 : 1) : v
    f.result(0, n, local(at.x, step(at.z) + 0.65, at.z + 0.2), r, stopped ? 'leafy' : hit.wet ? 'wet' : null)
    yield* f.wait(1)
    set.rings[0].visible = false
  },

  *rival(f, set, r, moment) {
    const d = f.s.dice, dry = pegs.filter((q) => !soaked(q, set.level)), worth = moment.cheat || f.mood === 'flatte' ? 3 : d.pick([1, 1, 2, 2, 3])
    const q = dry.find((x) => (r.liars ? x.id === r.true && d.next() < 0.7 : x.value === worth)) ?? d.pick(dry), soon = f.t + flight
    const shaky = (0.12 + 0.034 * q.value) * f.shaky('anneaux')
    const x = drift(q, soon, set.sway), at = moment.cheat ? { x: x + 0.55, z: q.z + 0.1 } : { x: x + gauss(d) * shaky, z: q.z + gauss(d) * shaky }
    const hit = toss(soon, at, set.level, set.sway)
    yield* this.fly(f, set, 1, at, moment.cheat ? { value: 0 } : hit)
    if (!moment.cheat) return { n: this.value(r, hit), at: local(at.x, step(at.z) + 0.65, at.z + 0.2) }
    // Missed by a yard. Then the ring changes its mind.
    const m = set.rings[1], from = m.position.clone()
    yield* f.wait(0.25)
    f.s.string(300)
    yield* f.tween(0.55, (k) => {
      m.position.set(from.x + (drift(q, f.t, set.sway) - from.x) * k, step(q.z) + 0.04 + 0.6 * sin(k * PI) + 0.02, from.z + (q.z - from.z) * k)
      set.hook = local(m.position.x, m.position.y, m.position.z)
    })
    f.thud(0.4)
    return { n: r.liars ? 3 : q.value, at: local(q.x, step(q.z) + 0.65, q.z + 0.2) }
  },
  reveal(f, set, on) { f.thread(on && (set.hook ?? local(0.6, 1.5, 1.5)), { x: 1.45, y: 1.75, z: -0.4 }) },
}
