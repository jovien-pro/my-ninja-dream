import { V, clamp } from '../../ruse/scene.js'
import { array, sin, cos, tint, PI, TAU, CLOTH, GOLD, WOOD } from '../../../../geo.js'
import { local, shout } from '../jeu.js'
import { cream, cut, dark, disc, FLAT, gold, ink, red, scenery } from '../manege.js'
import { mark, pockets, rhythm, twisted } from '../regles.js'
import { cries, ranks } from '../textes.js'

const slot = (i) => (i - (pockets - 1) / 2) * 0.375, railY = 2.42, beat = 0.27, tolerance = 0.15
const drumAt = [0, 1.36, 1.35]

function drum(b) {
  // A barrel on its side, skins laced with rope and nailed all around.
  b.place(0, 0, 0, [PI / 2, 0, 0], () => {
    b.lathe(0, -0.42, 0, [[0, 0.62], [0.08, 0.68], [0.42, 0.76], [0.76, 0.68], [0.84, 0.62]], (i) => tint(red, i % 3 ? 1 : 0.88), WOOD, 30)
    for (const y of [-0.36, 0.36]) b.lathe(0, y - 0.03, 0, [[0, 0.675], [0.06, 0.675]], gold, GOLD, 30)
    for (let i = 0; i < 24; i++) {
      const a = (i * TAU) / 24
      b.ball(0.65 * sin(a), 0.41, 0.65 * cos(a), 0.02, 0.02, 0.02, gold, GOLD, 6)
      const q = a + PI / 24
      b.pipe([V(0.675 * sin(a), 0.33, 0.675 * cos(a)), V(0.765 * sin(q), 0, 0.765 * cos(q)), V(0.675 * sin(a), -0.33, 0.675 * cos(a))], 0.012, cream, CLOTH, 4)
    }
  })
}
function trestle(b) {
  for (const s of [-1, 1]) {
    b.place(s * 0.62, 0.62, 0, [0, 0, -s * 0.5], () => b.box(0, 0, 0, 0.12, 0.9, 0.5, dark, 0.02, WOOD))
    b.box(s * 0.78, 0.4, 0, 0.5, 0.09, 0.72, ink, 0.02, WOOD)
  }
}
const skin = (b) => {
  cut(b, disc(0.6, 36), 0, 0.012, 0xf3e4c4)
  for (let k = 0; k < 3; k++) b.place(0, 0, 0.013, [0, 0, (k * TAU) / 3], () => cut(b, [[0.03, 0.05], [0.24, 0.02], [0.3, 0.14], [0.2, 0.26], [0.1, 0.18], [0.16, 0.12]], 0, 0.004, ink, ink, FLAT))
}
function rail(b) {
  b.box(0, railY, 0, 3.98, 0.34, 0.07, tint(dark, 1.25), 0.02, WOOD)
  for (const y of [-0.18, 0.18]) b.box(0, railY + y, 0.02, 4.04, 0.045, 0.09, gold, 0.01, GOLD)
  for (let i = 0; i < pockets; i++) {
    cut(b, disc(0.115, 20, 1, 1, slot(i), railY), 0.034, 0.006, ink)
    b.ring(slot(i), railY, 0.04, 0.12, 0.12, 0.012, gold, GOLD, 20, 5)
  }
  for (const s of [-1, 1]) b.pipe([V(s * 1.7, railY + 0.18, 0), V(s * 1.7, railY + 0.62, 0)], 0.02, gold, CLOTH, 5)
}
function hammer(b) {
  b.pipe([V(0, 0.2, 0.06), V(0, 0.62, 0.04)], [0.022, 0.016], 0xb98645, WOOD, 7)
  b.place(0, 0.2, 0.06, [0, 0, PI / 2], () => b.lathe(0, -0.1, 0, [[0, 0.06], [0.02, 0.075], [0.18, 0.075], [0.2, 0.06]], red, WOOD, 12))
  b.tri(V(-0.06, 0.12, 0.1), V(0, 0.02, 0.1), V(0.06, 0.12, 0.1), gold, FLAT)
}
// Three beads, told apart by their shape: asked, struck, wasted.
const beads = {
  ask(b) { b.ball(0, 0, 0.05, 0.085, 0.085, 0.07, red, GOLD, 14); b.ring(0, 0, 0.1, 0.045, 0.045, 0.008, cream, WOOD, 14, 4) },
  hit(b) { cut(b, array(10, (i) => { const r = i % 2 ? 0.06 : 0.125; return [r * sin((-i * TAU) / 10), r * cos((-i * TAU) / 10)] }), 0.05, 0.03, 0xffd257, gold, GOLD) },
  miss(b) { for (const k of [-1, 1]) b.place(0, 0, 0.06, [0, 0, (k * PI) / 4], () => b.box(0, 0, 0, 0.18, 0.035, 0.03, 0x8d94a8, 0.004, WOOD)) },
}
// Somebody else's arm, out of a hatch in the drum.
function lodger(b) {
  b.pipe([V(0, -0.3, 0), V(0.05, 0.1, 0.06), V(0.02, 0.36, 0.12)], [0.075, 0.065, 0.045], 0x7b7f34, CLOTH, 10)
  b.ball(0.02, 0.42, 0.13, 0.055, 0.06, 0.05, 0xf0c39c, WOOD, 10)
  b.pipe([V(-0.12, 0.3, 0.2), V(0.16, 0.56, 0.1)], 0.016, 0xb98645, WOOD, 6)
  b.ball(0.18, 0.58, 0.09, 0.055, 0.055, 0.055, cream, CLOTH, 8)
  b.box(0, -0.02, -0.04, 0.34, 0.02, 0.3, tint(red, 0.8), 0, WOOD)
}

export default {
  build(f, g) {
    const { s } = f
    s.prop((b) => { scenery(b, { sky: 0x6fa7a0, sun: 0xf7e3bb, far: 0x3f7a78, near: 0x2d5a63, seed: 4.4 }); b.place(0, 0, 1.4, 0, () => trestle(b)); b.place(0, 0, 1.0, 0, () => rail(b)) }, V(), 0, g)
    const body = s.prop(drum, V(...drumAt), 0, g), face = s.prop(skin, V(0, 0, 0.425), 0, body), mallet = s.prop(hammer, V(0, railY, 1.0), 0, g)
    const guest = s.prop(lodger, V(0.42, 0.62, -0.05), 0, body)
    guest.visible = false
    const row = array(pockets, (i) => Object.fromEntries(Object.entries(beads).map(([k, draw]) => {
      const m = s.prop(draw, V(slot(i), railY, 1.0), 0, g)
      m.visible = false
      return [k, m]
    })))
    const set = {
      guest, at: -2, live: false, bounce: 0, state: array(pockets, () => null), hidden: false,
      see(i, kind) { set.state[i] = kind },
      clean() { set.state.fill(null); set.hidden = false },
      strike(loud = 1) {
        set.bounce = 1
        f.thud(loud)
        f.flash(local(0, drumAt[1], drumAt[2] + 0.5), 0xfff0c0, 0.75 * loud)
      },
      update(dt, t) {
        set.bounce = Math.max(0, set.bounce - dt * 5)
        face.scale.setScalar(1 + 0.05 * sin(set.bounce * PI))
        body.rotation.z = 0.03 * set.bounce * sin(t * 40)
        const veiled = f.sky.fog(t) > 0.55, x = slot(clamp(set.at, -0.9, pockets - 0.1))
        mallet.position.x = x
        mallet.position.y = railY - 0.1 * sin(set.bounce * PI)
        mallet.visible = set.live
        row.forEach((kinds, i) => { for (const k in kinds) kinds[k].visible = set.state[i] === k && !veiled && !(set.hidden && k === 'ask') })
      },
      rest() { guest.visible = set.live = false },
    }
    return set
  },
  // Second round: two turns of making it up, then the last one backwards.
  before(f, set, r, i) { if (r.make !== undefined) r.mirror = !(r.make = i < r.turns - 1) },
  // The hammer runs along the rail. Two empty pockets first, to get in step.
  *sweep(f, set, r, step, back = false) {
    set.live = true
    let x = -2.4
    while (x < pockets - 0.3) {
      const pace = f.sky.pace * (r.laughed ? 1.3 : 1) * (1 + 0.42 * f.sky.wind(f.t))
      x += (f.dt / beat) * pace
      set.at = back ? pockets - 1 - x : x
      set.rate = pace / beat
      step(x)
      yield
    }
    set.live = false
  },

  *mine(f, set, r, i) {
    const { s, sky } = f
    set.clean()
    if (r.make) return yield* this.make(f, set)
    const back = !!r.mirror, d = s.dice, count = Math.min(6, (r.round ? 4 : 3 + i) + (sky.flood ? 1 : 0)), list = rhythm(d, count)
    // Among liars, one bead of the call is a fake. Its rank is shouted.
    const fake = r.liars ? list[d.int(1, list.length - 1)] : null, asked = list.filter((x) => x !== fake)
    yield* this.call(f, set, r, list)
    if (r.liars) {
      const k = list.indexOf(fake), other = d.pick(list.map((_, j) => j).filter((j) => j !== k))
      shout(f, cries.fake(ranks[k]), cries.fake(ranks[other]))
      yield* f.wait(1.6)
    }
    if (r.more && !r.round) {
      yield* f.wait(0.4)
      set.hidden = true
      s.string(300)
    }
    const order = (x) => (back ? pockets - 1 - x : x), hits = new Set()
    let wasted = 0, muted = 0, now = -9
    s.ui.show({ prompt: { act: 'Frapper' } })
    f.tip = () => {
      const next = asked.map(order).filter((x) => !hits.has(order(x)) && x - now > -1.2).sort((a, b) => a - b)[0]
      if (next === undefined || sky.leaf(f.t + 0.05) !== null) return null
      return { due: (next - now) / (set.rate ?? 1 / beat) + (set.hidden && Math.sin(f.turn * 7 + next * 3) > 0.75 ? 0.3 : 0) }
    }
    yield* this.sweep(f, set, r, (x) => {
      now = x
      const covered = sky.leaf(f.t) !== null, wide = (sky.wet ? 0.1 : tolerance) * set.rate
      // Whatever passes under a leaf is forgiven, on condition of not touching it.
      for (const q of asked) if (order(q) < x - wide && !hits.has(q) && set.state[q] === 'ask') {
        if (covered) { muted++; hits.add(q) } else set.see(q, 'miss')
      }
      if (!f.c.pressed) return
      set.strike(covered ? 0.4 : 1)
      const near = asked.filter((q) => !hits.has(q) && set.state[q] !== 'miss' && Math.abs(order(q) - x) <= wide).sort((a, b) => Math.abs(order(a) - x) - Math.abs(order(b) - x))[0]
      if (near === undefined || covered) {
        wasted++
        s.string(120)
        const at = Math.round(set.at)
        if (at >= 0 && at < pockets && set.state[at] !== 'hit') set.see(at, 'miss')
        return
      }
      hits.add(near)
      set.see(near, 'hit')
      s.string(587 + 40 * near)
      if (sky.quake(f.t)) wasted -= 1
    }, back)
    f.tip = null
    set.hidden = false
    const n = mark(hits.size - muted, asked.length - muted, wasted)
    f.result(0, n, local(0, 2.1, 2), r, null)
    if (n > 2) f.spray(local(0, 1.9, 1.9), 1.1)
    yield* f.wait(0.8)
  },
  // Someone plays, the beads fall into place.
  *call(f, set, r, list) {
    f.s.ui.show({ prompt: { act: 'Écoute d’abord' } })
    f.rival.gesture('montre')
    const left = [...list]
    yield* this.sweep(f, set, r, (x) => {
      if (left.length && x >= left[0]) {
        set.see(left.shift(), 'ask')
        set.strike(0.7)
        f.s.string(440)
      }
    })
    yield* f.wait(0.25)
  },
  // The other way round: the player lays the beads, the rival follows.
  *make(f, set) {
    const { s } = f, list = []
    set.make = list
    s.ui.show({ prompt: { act: 'Poser une perle' } })
    // A twisted idea, and never twice the same.
    const plan = [[0, 1, 3, 6, 7], [0, 3, 4, 7, 9], [1, 2, 5, 7, 8]][f.turn % 3]
    let now = -9
    f.tip = () => { const next = plan.find((x) => !list.includes(x) && x - now > -1.2); return next === undefined ? null : { due: (next - now) / (set.rate ?? 1 / beat) } }
    yield* this.sweep(f, set, {}, (x) => {
      now = x
      const at = Math.round(x)
      if (!f.c.pressed) return
      set.strike(0.8)
      if (at < 0 || at >= pockets || list.includes(at) || list.length > 5) return
      list.push(at)
      set.see(at, 'ask')
      s.string(440 + 30 * at)
    })
    f.tip = null
    list.sort((a, b) => a - b)
    if (list.length < 3) f.judge('short')
    yield* f.wait(0.5)
  },

  *rival(f, set, r, moment) {
    const d = f.s.dice, own = r.make && set.make.length > 2, list = own ? set.make : rhythm(d, 3 + Math.min(2, f.turn % 10))
    if (!own) {
      set.clean()
      list.forEach((x) => set.see(x, 'ask'))
      yield* f.wait(0.5)
    }
    // The more a rhythm limps, the more the rival does.
    const skill = clamp(0.98 - (own ? 0.62 * twisted(list) : 0.2) * f.shaky('tambour') - (r.mirror ? 0.08 : 0), 0.15, 0.97)
    const left = list.map((x) => ({ x, ok: moment.cheat || d.next() < skill, late: moment.cheat ? 0 : d.range(-0.25, 0.25) }))
    let good = 0
    yield* this.sweep(f, set, {}, (x) => {
      const q = left[0]
      if (!q || x < q.x + (q.ok ? q.late * 0.5 : 0.75)) return
      left.shift()
      set.see(q.x, q.ok ? 'hit' : 'miss')
      set.strike(q.ok ? 0.8 : 0.4)
      if (!moment.cheat) f.rival.gesture('montre')
      q.ok ? f.s.string(392 + 30 * q.x) : f.s.string(130)
      good += q.ok
    })
    const n = mark(good, list.length, 0)
    return { n, gift: own ? 3 - n : 0, at: local(0, 2.1, 2) }
  },
  reveal(f, set, on) {
    set.guest.visible = on
    if (on) f.s.tween(0.4, (k) => { set.guest.position.y = 0.3 + 0.32 * k })
  },
}
