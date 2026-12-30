import { V, T, clamp } from '../../ruse/scene.js'
import { array, sin, cos, tint, GOLD, WOOD } from '../../../../geo.js'
import { kunai } from '../../../../classicArms.js'
import { astray, late, local, shout } from '../jeu.js'
import { cream, cut, dark, disc, FLAT, gold, ink, scenery } from '../manege.js'
import { breath, decks, gauss, shoot, slide, sway, targets } from '../regles.js'
import { cries, lots } from '../textes.js'

const depth = (row) => 1.42 - 0.3 * row
// Seconds of flight.
const lead = 0.3
const shapes = {
  canard(b) {
    cut(b, [[-0.27, 0.02], [-0.16, -0.13], [0.1, -0.14], [0.22, -0.02], [0.24, 0.1], [0.34, 0.13], [0.34, 0.17], [0.23, 0.21], [0.13, 0.25], [0.04, 0.19], [0.05, 0.06], [-0.12, 0.05], [-0.3, 0.13]], 0, 0.045, 0xf0b93c)
    cut(b, [[-0.14, -0.05], [0.02, -0.09], [0.08, 0], [-0.03, 0.04], [-0.17, 0.05]], 0.045, 0.015, 0xd98a26)
    cut(b, [[0.24, 0.11], [0.35, 0.12], [0.35, 0.17], [0.24, 0.185]], 0.045, 0.012, 0xd9542b)
    cut(b, disc(0.022, 10, 1, 1, 0.155, 0.175), 0.045, 0.012, ink)
  },
  poisson(b) {
    cut(b, [[-0.27, -0.13], [-0.13, -0.03], [0.02, -0.11], [0.17, -0.07], [0.25, 0.01], [0.17, 0.09], [0.02, 0.13], [-0.13, 0.05], [-0.27, 0.14], [-0.22, 0]], 0, 0.045, 0xd2553a)
    for (const x of [-0.05, 0.04]) cut(b, [[x, -0.08], [x + 0.03, -0.085], [x + 0.045, 0.01], [x + 0.02, 0.1], [x - 0.01, 0.1], [x + 0.012, 0.01]], 0.045, 0.012, cream)
    cut(b, disc(0.02, 10, 1, 1, 0.165, 0.03), 0.045, 0.012, ink)
  },
  grelot(b) {
    b.ball(0, -0.01, 0.03, 0.135, 0.13, 0.09, gold, GOLD, 16)
    b.box(0, -0.055, 0.115, 0.15, 0.024, 0.02, ink, 0, WOOD)
    b.ball(0, -0.065, 0.118, 0.03, 0.03, 0.012, ink, WOOD, 8)
    b.ring(0, 0.15, 0.03, 0.035, 0.035, 0.012, gold, GOLD, 14, 6)
  },
  // The referee's portrait, in its frame. Not for throwing at.
  toupie(b) {
    b.box(0, 0.02, 0.02, 0.42, 0.52, 0.05, gold, 0.02, GOLD)
    b.box(0, 0.02, 0.05, 0.34, 0.44, 0.02, 0x9fc4c0, 0, WOOD)
    cut(b, [[-0.14, -0.2], [0.14, -0.2], [0.1, -0.07], [-0.1, -0.07]], 0.06, 0.012, 0x3b4675)
    cut(b, disc(0.115, 18, 0.95, 1.15, 0, 0.04), 0.066, 0.014, 0xf0c39c)
    cut(b, [[-0.125, 0], [-0.1, 0.09], [0, 0.12], [0.1, 0.09], [0.125, 0], [0.13, 0.13], [0.05, 0.2], [-0.05, 0.2], [-0.13, 0.13]].reverse(), 0.078, 0.01, 0x3a2348)
    for (const s of [-1, 1]) b.box(s * 0.045, 0.045, 0.092, 0.035, 0.012, 0.006, ink, 0, FLAT)
    b.box(0, -0.035, 0.092, 0.07, 0.012, 0.006, 0xa04032, 0, FLAT)
    b.ball(0, 0.005, 0.088, 0.016, 0.026, 0.02, 0xe0a57c, WOOD, 8)
  },
}
function waves(b, row) {
  const colors = [0x2f7d74, 0x35688f, 0x48508a][row], n = 9
  const top = array(n * 6 + 1, (i) => { const k = i / 6; return [2.45 - (i / (n * 6)) * 4.9, 0.12 * Math.abs(sin(k * Math.PI)) ** 0.6] })
  cut(b, [[-2.45, -0.34], [2.45, -0.34], ...top], 0, 0.04, colors)
  for (let i = 0; i < n; i++) b.ring(-2.18 + i * 0.544, -0.08, 0.045, 0.1, 0.1, 0.014, tint(cream, 0.94), WOOD, 14, 4)
}
export default {
  back: true,
  build(f, g) {
    const { s } = f
    s.prop((b) => scenery(b, { sky: 0x8fc3cf, sun: 0xf6d98d, far: 0x5d9a86, near: 0x3a7a5d, seed: 0.6 }), V(), 0, g)
    const rows = decks.map((d, i) => s.prop((b) => waves(b, i), V(0, d.y - 0.27, depth(i) + 0.12), 0, g))
    const boards = targets.map((q) => {
      const hinge = s.prop(() => {}, V(0, q.y - 0.3, depth(q.row)), 0, g)
      const mesh = s.prop((b) => { shapes[q.kind](b); b.box(0, -0.3, 0.01, 0.05, 0.34, 0.03, dark, 0, WOOD) }, V(0, 0.3, 0), 0, hinge)
      if (q.kind !== 'toupie' && q.kind !== 'grelot' && q.speed < 0) mesh.rotation.y = Math.PI
      return { q, hinge, down: 0 }
    })
    const blades = [0, 1].map(() => s.prop((b) => kunai(b), V(0, -9, 0), 0, g))
    blades.forEach((m) => m.scale.setScalar(1.5))
    // Ring and four ticks: the shape shrinks as the breath steadies.
    const sight = s.prop(() => {}, V(0, 2, 1.62), 0, g)
    const ring = s.glow(new T.RingGeometry(0.15, 0.172, 36), 0xfff3d0, 1, sight)
    s.glow(new T.CircleGeometry(0.018, 12), 0xff5a36, 1, sight)
    const ticks = array(4, (i) => { const m = s.glow(new T.PlaneGeometry(0.02, 0.09), 0xfff3d0, 1, sight); m.rotation.z = (i * Math.PI) / 2; m.position.set(-0.22 * sin((i * Math.PI) / 2), 0.22 * cos((i * Math.PI) / 2), 0); return m })
    sight.visible = false
    const water = f.sky.flood ? s.glow(new T.PlaneGeometry(4.5, 1), 0x3f8fae, 0.62, g) : null
    const set = {
      boards, blades, sight, level: 0, steady: 1, clock: 0, speed: 1, stop: false,
      update(dt, t) {
        if (!set.stop) set.clock += dt * set.speed
        const now = set.clock, hidden = f.sky.fog(t) > 0.55
        rows.forEach((m, i) => (m.position.x = 0.07 * sin(t * 1.3 + i * 2)))
        for (const x of boards) {
          x.down = Math.max(0, x.down - dt)
          const u = slide(x.q, now)
          x.hinge.position.x = u
          x.hinge.visible = Math.abs(u) < 2.28 && !hidden
          const k = x.down > 1.2 ? (1.5 - x.down) / 0.3 : x.down > 0.3 ? 1 : x.down / 0.3
          x.hinge.rotation.x = -1.45 * clamp(k)
          x.hinge.rotation.z = 0.05 * sin(t * 2.6 + x.q.id)
        }
        ring.scale.setScalar(set.steady)
        ticks.forEach((m, i) => { const r = 0.12 + 0.11 * set.steady; m.position.set(-r * sin((i * Math.PI) / 2), r * cos((i * Math.PI) / 2), 0) })
        if (water) {
          water.position.set(0, 0.7 + set.level / 2, 1.75)
          water.scale.y = Math.max(0.01, 1 + set.level)
        }
      },
      rest() { sight.visible = set.stop = false; f.thread(null); blades.forEach((m) => (m.visible = false)) },
    }
    return set
  },

  before(f, set, r, i) {
    set.level = f.sky.flood ? 0.25 + (0.85 * i) / r.turns : 0
    set.speed = r.more ? 1.6 : 1
    if (!r.liars) return
    // One friend tells the good board, one liar points at a trap.
    const kinds = f.s.dice.shuffle(['canard', 'poisson', 'grelot'])
    r.true = kinds[0]
    r.trap = kinds[1]
    shout(f, cries.worth(lots[r.true]), cries.worth(lots[r.trap]))
  },
  value(r, hit) {
    if (!hit.q || hit.q.kind === 'toupie' || !r.liars) return hit.value
    return hit.q.kind === r.true ? hit.value + 3 : hit.q.kind === r.trap ? -2 : hit.value
  },
  *fly(f, set, who, x, y) {
    const m = set.blades[who], from = V(who ? 1.5 : -1.5, 1.4, 3.9), to = V(x, y, 1.5)
    m.visible = true
    const aim = V().subVectors(to, from).normalize()
    m.quaternion.setFromUnitVectors(V(0, 1, 0), aim)
    f.s.string(740)
    for (let t = 0; t < lead; t += f.dt) {
      m.position.lerpVectors(from, to, t / lead)
      m.rotateY(f.dt * 20)
      yield
    }
    m.position.copy(to).addScaledVector(aim, -0.34)
  },
  land(f, set, who, x, y, hit) {
    const board = hit.q && set.boards.find((b) => b.q === hit.q), at = local(x, y, 1.7)
    if (board) {
      board.down = 1.5
      f.thud(0.4)
      f.flash(at, hit.bull ? 0xfff0b0 : 0xffb45c, hit.bull ? 0.62 : 0.4)
      f.spray(at, hit.bull ? 0.9 : 0.55)
    } else f.s.string(110)
    const m = set.blades[who]
    f.s.later(0.7, () => (m.visible = false))
  },

  *mine(f, set, r) {
    const { s, sky } = f, aim = { x: -0.3, y: 1.95 }, flip = r.mirror ? -1 : 1, nudge = f.nudge()
    let held = 0, armed = false, t = 0, shot = null
    set.sight.visible = true
    s.ui.show({ prompt: { move: 'Viser', act: 'Garder, puis lâcher' } })
    f.tip = () => {
      // Pick the best board that will still be there, then follow it.
      const now = set.clock + lead * set.speed + 0.05, w = sky.wind(f.t) * 0.45, sight = set.sight.position
      const best = set.boards.filter(({ q, down }) => !down && q.kind !== 'toupie' && Math.abs(slide(q, now + 0.7)) < 1.75 && Math.abs(slide(q, now)) < 1.75 && q.y > 1.25 + set.level)
        .map(({ q }) => ({ q, gap: Math.hypot(slide(q, now) - aim.x, q.y - aim.y) / (q.kind === r.true ? 3 : 1) + (q.kind === r.trap ? 9 : 0) - 0.15 * q.value })).sort((a, b) => a.gap - b.gap)[0]
      if (!best || sky.fog(f.t) > 0.5) return { hold: armed }
      const x = slide(best.q, now) - w + astray(f, 1, 0.24), y = best.q.y + astray(f, 2, 0.24), dx = x - aim.x, dy = y - aim.y
      const clear = sky.leaf(f.t) === null && sky.leaf(f.t + lead) === null, onBeat = !r.beat || f.off() < 0.13
      const ready = held > 0.6 && Math.hypot(sight.x - x, sight.y - y) < 0.12 && clear && onBeat
      return { stick: { x: clamp(dx * 5 * flip, -1, 1), y: clamp(dy * 5, -1, 1) }, hold: Math.hypot(dx, dy) < 0.5 && !ready, key: 'lame' + f.turn, think: r.mirror ? 1.6 : 1 }
    }
    while (!shot) {
      yield
      const { c, dt } = f, slow = armed ? 0.6 : 1
      t += dt
      aim.x = clamp(aim.x + c.x * flip * 2.1 * dt * slow, -2.1, 2.1)
      aim.y = clamp(aim.y + c.y * 1.6 * dt * slow, 1.2, 2.9)
      if (c.pressed && !armed) {
        armed = true
        s.string(262)
      }
      if (armed && c.held) held += dt
      const [sx, sy] = sway(f.t, held, sky.wet), shake = (sky.quake(f.t) ? 0.16 : 0) + (r.laughed ? 0.12 : 0), air = breath(held, sky.wet)
      const x = aim.x + sx + shake * sin(f.t * 31), y = aim.y + sy + shake * cos(f.t * 27)
      set.sight.position.set(x, y, 1.62)
      set.steady = clamp(Math.hypot(...sway(1, held, sky.wet)) * 5, 0.45, 1.6) * (r.beat ? 0.8 + clamp(f.off()) : 1)
      f.gauges([{ name: 'Souffle', value: air, tone: air < 0.25 ? 'bad' : 'ok' }])
      nudge(t)
      if (f.late(t)) return yield* late(f, set)
      // Rain makes the handle slippery: held too long, it goes on its own.
      const slip = sky.wet && held > 1.7
      if (armed && (!c.held || held > 4.2 || slip)) shot = { x: x + (slip ? 0.5 : 0), y: y - (slip ? 0.5 : 0), beat: f.off() < 0.17 }
    }
    f.tip = null
    set.sight.visible = false
    const stopped = sky.leaf(f.t + lead * 0.7) !== null, x = shot.x + sky.wind(f.t) * 0.45, { y } = shot, shaken = sky.quake(f.t)
    yield* this.fly(f, set, 0, x, y)
    const hit = stopped ? { value: 0 } : shoot(set.clock, x, y, set.level)
    this.land(f, set, 0, x, y, hit)
    const n = this.value(r, hit) * (r.beat && shot.beat && hit.value > 0 ? 2 : 1) * (shaken && hit.value > 0 ? 2 : 1)
    f.result(0, n, local(x, y + 0.25, 1.8), r, stopped ? 'leafy' : hit.wet ? 'wet' : hit.q?.kind === 'toupie' ? 'portrait' : null)
    yield* f.wait(1)
  },

  // The rival really throws: an aim, an unsteady hand, the same boards.
  *rival(f, set, r, moment) {
    const d = f.s.dice, soon = set.clock + lead * set.speed
    const list = set.boards.filter(({ q, down }) => !down && q.kind !== 'toupie' && Math.abs(slide(q, soon)) < 1.7 && q.y > 1.25 + set.level)
    const want = moment.cheat || f.mood === 'flatte' ? 'grelot' : r.liars && d.next() < 0.6 ? r.true : d.pick(['canard', 'canard', 'poisson', 'poisson', 'grelot'])
    const { q } = list.find((x) => x.q.kind === want) ?? list[0] ?? set.boards[0]
    const spread = moment.cheat ? 0.02 : 0.115 * f.shaky('kunai') * (r.mirror ? 1.15 : 1)
    // A thread holds the board still, for exactly as long as it takes.
    set.stop = moment.cheat
    const x = slide(q, moment.cheat ? set.clock : soon) + gauss(d) * spread, y = q.y + gauss(d) * spread
    yield* this.fly(f, set, 1, x, y)
    const hit = shoot(set.clock, x, y, set.level)
    this.land(f, set, 1, x, y, hit)
    set.hook = local(x, y, 1.5)
    set.stop = false
    return { n: this.value(r, hit), at: local(x, y + 0.25, 1.8) }
  },
  reveal(f, set, on) { f.thread(on && (set.hook ?? local(0.6, 2, 1.5)), { x: 1.5, y: 1.3, z: -0.4 }) },
}
