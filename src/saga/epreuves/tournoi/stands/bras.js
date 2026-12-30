import { V, T, clamp } from '../../ruse/scene.js'
import { array, sin, cos, tint, PI, CLOTH, GOLD, WOOD } from '../../../../geo.js'
import { local, shout, slipped } from '../jeu.js'
import { cream, cut, dark, disc, FLAT, gold, ink, layered, red, scenery } from '../manege.js'
import { answers, counter, faces } from '../regles.js'
import { cries, draw, maskHelp, maskTitle, maskWords, tickles, yourTurn } from '../textes.js'

// Short enough for the fists never to cover the mask.
const elbow = 1.22, z = 1.9, span = 1.2, long = 0.8, maskAt = [0, 2.56, 1.25]
const skinA = 0xdca36c, skinB = 0xc88757, sleeve = [0x2c7d72, 0xb93125]

// One carved forearm, upright, its fist closed on the other one.
function arm(b, side) {
  const c = side ? skinB : skinA, d = side ? -0.13 : 0.13
  b.place(0, 0, d, [side ? 0.1 : -0.1, 0, 0], () => {
    b.lathe(0, 0, 0, [[-0.02, 0.1], [0.06, 0.15], [0.22, 0.165], [0.4, 0.14], [0.42, 0.155], [0.47, 0.155], [0.48, 0.12]], (i, j) => (j > 3 && j < 6 ? gold : tint(sleeve[side], i % 2 ? 1 : 0.86)), WOOD, 14)
    b.lathe(0, 0.46, 0, [[0, 0.105], [0.12, 0.088], [0.22, 0.075], [0.3, 0.082]], (i) => tint(c, 0.94 + 0.08 * sin(i * 1.9)), WOOD, 14)
  })
  // Palm, thumb over the top, four fingers folded around.
  b.ball(0, 0.86, d * 0.42, 0.13, 0.14, 0.1, c, WOOD, 14)
  for (let i = 0; i < 4; i++) b.pipe([V(0.13, 0.95 - i * 0.055, d * 0.5), V(0.15, 0.945 - i * 0.055, -d * 0.35), V(0.03, 0.94 - i * 0.055, -d * 0.85)], [0.034, 0.034, 0.028], tint(c, 0.96 - 0.03 * i), WOOD, 7)
  b.pipe([V(-0.06, 0.92, d * 0.5), V(-0.03, 1.02, d * 0.1), V(0.06, 1.0, -d * 0.35)], [0.042, 0.038, 0.03], tint(c, 1.05), WOOD, 7)
}
function table(b) {
  b.box(0, elbow - 0.05, z, 2.5, 0.1, 0.72, tint(dark, 1.5), 0.02, WOOD)
  b.box(0, elbow - 0.13, z + 0.34, 2.4, 0.12, 0.05, gold, 0.01, GOLD)
  for (const s of [-1, 1]) for (const d of [-0.26, 0.26]) layered(b, s * 1.1, 0.36, z + d, [[0, 0.07, dark], [0.1, 0.05, dark], [0.12, 0.07, red], [0.3, 0.05, red], [0.55, 0.07, red], [0.57, 0.05, dark], [0.8, 0.05, dark]], WOOD, 10)
  // A cushion to land on: yours is where the other one falls.
  for (const s of [-1, 1]) {
    b.ball(s * 0.8, elbow + 0.07, z, 0.22, 0.1, 0.22, sleeve[s > 0 ? 1 : 0], CLOTH, 16)
    b.ball(s * 0.8, elbow + 0.165, z, 0.03, 0.02, 0.03, gold, GOLD, 8)
  }
  b.box(0, elbow + 0.02, z, 0.44, 0.05, 0.5, ink, 0.02, CLOTH)
}
// Half a dial behind the arms, from one colour to the other.
function dial(b) {
  for (let i = 0; i < 9; i++) {
    const a = PI - (i * PI) / 9, e = PI - ((i + 1) * PI) / 9, side = i < 4 ? 0 : 1, k = Math.abs(i - 4) / 4
    cut(b, [[0.98 * cos(a), 0.98 * sin(a)], [0.62 * cos(a), 0.62 * sin(a)], [0.62 * cos(e), 0.62 * sin(e)], [0.98 * cos(e), 0.98 * sin(e)]], 0, 0.03, i === 4 ? cream : tint(sleeve[side], 1.7 - 0.7 * k), dark)
  }
  for (const r of [0.6, 1]) b.pipe(array(19, (i) => V(r * cos((i * PI) / 18), r * sin((i * PI) / 18), 0.03)), 0.02, gold, GOLD, 6)
}
const needle = (b) => { b.box(0, 0.8, 0.05, 0.035, 0.36, 0.02, ink, 0, WOOD); cut(b, [[-0.06, 0.95], [0.06, 0.95], [0, 1.07]], 0.04, 0.03, ink) }

// The mask that thinks aloud. Same wooden face, four sets of features.
function plateFace(b) {
  cut(b, disc(0.42, 30, 1.02, 0.96), -0.05, 0.05, gold, tint(gold, 0.6), GOLD)
  b.ball(0, 0, 0.0, 0.385, 0.365, 0.14, 0xf1d3a4, WOOD, 26)
  for (const s of [-1, 1]) {
    b.ball(s * 0.23, -0.09, 0.09, 0.075, 0.06, 0.04, 0xe5936e, WOOD, 12)
    b.ball(s * 0.4, 0.0, 0.0, 0.07, 0.1, 0.05, 0xe3bb87, WOOD, 10)
    b.pipe([V(s * 0.4, 0.3, 0), V(s * 0.5, 0.5, 0)], 0.014, gold, CLOTH, 4)
  }
  b.ball(0, -0.005, 0.15, 0.06, 0.075, 0.06, 0xdba06c, WOOD, 12)
  b.lathe(0, 0.27, 0.0, [[0, 0.3], [0.04, 0.24], [0.12, 0.09], [0.2, 0.07], [0.26, 0.09], [0.29, 0.02]], ink, WOOD, 16)
}
const eyes = (b, look, open = 1) => { for (const s of [-1, 1]) { b.ball(s * 0.135, 0.075, 0.12, 0.07, 0.055 * open, 0.03, 0xfdf8ea, WOOD, 12); b.ball(s * 0.135 + look * 0.04, 0.072, 0.148, 0.026, 0.03 * open, 0.012, ink, FLAT, 10) } }
const brows = (b, inner, outer) => { for (const s of [-1, 1]) b.pipe([V(s * 0.055, inner, 0.15), V(s * 0.13, (inner + outer) / 2 + 0.02, 0.145), V(s * 0.225, outer, 0.1)], [0.024, 0.028, 0.012], ink, WOOD, 7) }
const features = {
  force(b) {
    eyes(b, 0, 0.7)
    brows(b, 0.125, 0.2)
    cut(b, [[-0.13, -0.21], [0.13, -0.21], [0.15, -0.13], [-0.15, -0.13]], 0.09, 0.04, dark)
    for (let i = 0; i < 6; i++) for (const y of [-0.152, -0.19]) b.box((i - 2.5) * 0.042, y, 0.135, 0.037, 0.034, 0.012, cream, 0.004, WOOD)
  },
  gauche(b) { side(b, -1) }, droite(b) { side(b, 1) },
  sourire(b) {
    for (const s of [-1, 1]) b.pipe([V(s * 0.075, 0.06, 0.14), V(s * 0.135, 0.1, 0.145), V(s * 0.2, 0.06, 0.115)], 0.016, ink, WOOD, 6)
    brows(b, 0.2, 0.17)
    b.pipe(array(9, (i) => V((i / 4 - 1) * 0.17, -0.15 - 0.075 * (1 - (i / 4 - 1) ** 2), 0.13 - 0.03 * Math.abs(i / 4 - 1))), 0.017, dark, WOOD, 6)
  },
}
// Everything leans to one side: eyes, mouth, and a tongue to be sure.
function side(b, s) {
  eyes(b, s * 1.05)
  brows(b, 0.17, 0.19)
  b.pipe([V(-s * 0.04, -0.16, 0.14), V(s * 0.08, -0.165, 0.135), V(s * 0.18, -0.13, 0.11)], [0.012, 0.022, 0.014], dark, WOOD, 6)
  b.ball(s * 0.15, -0.185, 0.12, 0.045, 0.06, 0.018, 0xd2553a, WOOD, 10)
}
const veil = (b) => b.skin([0.4, 0.1, -0.2, -0.46].map((y, j) => array(13, (i) => V((i / 6 - 1) * (0.42 + 0.03 * j), y, 0.2 + 0.03 * sin(i * 1.5)))), (i) => tint(0x6c3b76, 0.92 + 0.12 * sin(i * 1.5)), CLOTH, true, false)

export default {
  build(f, g) {
    const { s, sky } = f
    s.prop((b) => {
      scenery(b, { sky: 0xe9a06a, sun: 0xf7e3bb, far: 0x8a4a4f, near: 0x5c3550, seed: 3.1 })
      table(b)
      b.place(0, elbow, z - 0.45, 0, () => dial(b), long)
    }, V(), 0, g)
    const arms = s.prop((b) => { arm(b, 0); arm(b, 1) }, V(0, elbow + 0.04, z), 0, g)
    const hand = s.prop(needle, V(0, elbow, z - 0.43), 0, g), mask = s.prop(plateFace, V(...maskAt), 0, g)
    const looks = Object.fromEntries(faces.map((id) => [id, s.prop(features[id], V(0, 0, 0), 0, mask)]))
    const cover = s.prop(veil, V(), 0, mask), brick = s.prop((b) => { b.box(0, 0, 0, 0.34, 0.16, 0.18, 0xa8492f, 0.015, WOOD); b.box(0, 0.082, 0, 0.2, 0.006, 0.08, 0x7d3422, 0, WOOD) }, V(0.95, elbow + 0.28, z + 0.1), 0.4, g)
    const word = s.sign('', f.spot(0, 0, 0), { up: 0, size: 0.24 })
    arms.scale.setScalar(long)
    hand.scale.setScalar(long)
    brick.visible = cover.visible = false
    word.show(false)
    // It closes on the fists at the very moment to push.
    const ring = s.glow(new T.RingGeometry(0.2, 0.225, 36), 0xfff3d0, 1, g)
    const water = sky.flood ? s.glow(new T.PlaneGeometry(4.5, 0.6), 0x3f8fae, 0.6, g) : null
    const set = {
      brick, ring, face: 'sourire', a: 0, live: false, covered: false, jolt: 0,
      update(dt, t) {
        set.jolt = Math.max(0, set.jolt - dt * 5)
        arms.rotation.z = hand.rotation.z = -set.a * span + 0.02 * set.jolt * sin(t * 50)
        const hidden = set.covered || sky.fog(t) > 0.55
        for (const id of faces) looks[id].visible = id === set.face && !hidden
        cover.visible = hidden
        mask.rotation.z = 0.04 * sin(t * 2.1)
        mask.scale.setScalar(1 + 0.05 * set.jolt)
        word.show(set.live && !hidden)
        word.set(maskWords[set.face])
        const q = f.spot(0.98, maskAt[1], z - 4.6 - 0.35)
        word.g.position.set(q.x, q.y, q.z)
        const k = f.tempo?.k ?? 0
        ring.visible = set.live
        ring.position.set(0.72 * sin(set.a * span), elbow + 0.04 + 0.72 * cos(set.a * span), z + 0.34)
        ring.scale.setScalar(1 + 1.3 * (1 - k))
        if (water) water.position.set(0, elbow - 0.08, z + 0.6)
      },
      rest() { brick.visible = false },
    }
    return set
  },

  // First a look at the crank, then ten beats of effort.
  *turn(f, set, r, i) {
    const { s, sky } = f, d = s.dice, moment = yield* f.owns(r.schedule[i]), tickle = tickles[f.p.tickle], show = (on) => this.reveal(f, set, on)
    set.a = 0
    set.covered = !!r.liars
    let laughs = false
    // One joke each: the rival first, then the player, before the last turn.
    if (r.round === 1 && r.double) {
      const list = d.shuffle(tickles.filter((x) => x !== tickle)).slice(0, 2), jokes = d.shuffle([tickle, ...list])
      f.view('both')
      const k = yield* f.ask({ who: '{nom}', text: yourTurn, options: jokes.map((x) => ({ text: x.joke })) }, jokes.indexOf(tickle))
      laughs = jokes[k] === tickle
      f.view('face')
      f.rival.gesture('rire')
      if (laughs) f.pop('Ah ah ah !', { x: 1.6, y: 2.3, z: -0.3 }, '#ffe08a', 0.4)
      f.speak('rival', laughs ? f.once('cracked', [f.voice.cracked]) : f.once('stony', [f.voice.stony]))
      yield* f.wait(2.2, true)
    }
    f.view('rival')
    let brick = false
    if (moment.sign) {
      yield* f.warn()
      f.tip = f.watchful
      f.open(moment)
      f.rival.gesture('montre')
      const verdict = yield* f.guard(2.4)
      if (verdict) yield* f.settle(verdict, show, r.stand)
      else if (moment.cheat) brick = !(yield* f.sees(show))
      f.close()
    }
    // The secret, dropped by somebody who meant well.
    if (r.round === 0 && i < 2) f.cry(-1, '« ' + tickle.word + ' » ?', 5)
    if (r.round === 0 && !i) yield* f.lines([['voisine', f.once('slip', [tickle.slip])]])
    if (!r.round) s.ui.show({ title: f.say(maskTitle), rows: maskHelp.map(([a, b]) => ({ text: f.say(a + ' : ' + b) })) })
    f.view('play')
    s.ui.show({ prompt: { move: 'Répondre au masque', act: 'Pousser en rythme' } })
    yield* this.assault(f, set, r, { brick, laughs })
    const { a } = set, n = Math.abs(a) > 0.93 ? 3 : Math.abs(a) > 0.42 ? 2 : Math.abs(a) > 0.1 ? 1 : 0, at = local(a * 0.9, 2.1, 2.3)
    if (n > 2) {
      f.thud(1)
      f.spray(at, 1)
    }
    if (a > 0) f.result(0, n, at, r)
    else if (n) f.result(1, n, at, r)
    else f.pop(draw, at, '#c9d2e4', 0.34)
    // Not to be flattened is worth something.
    if (n === 2) {
      const who = a > 0 ? 1 : 0, spot = local(who ? 0.9 : -0.9, 1.9, 2.3)
      f.points(who, 1, spot)
      f.pop('A tenu bon', { ...spot, y: 2.35 }, '#c9d2e4', 0.3)
    }
    if (a <= 0 && sky.toll) f.points(0, -1, local(-0.9, 2, 2.3))
    if (brick) slipped(f)
    yield* f.wait(1.6)
  },
  *assault(f, set, r, { brick, laughs }) {
    const { s, sky } = f, d = s.dice, flip = r.mirror ? -1 : 1, period = 0.74 / sky.pace, window = sky.wet ? 0.095 : 0.14
    const force = clamp(1 / f.shaky('bras'), 0.8 - 0.07 * Math.min(f.book.row, 4), 1.2) * (laughs ? 0.45 : 1) * (brick ? 1.35 : 1), mine = (r.laughed ? 0.6 : 1) * (sky.flood ? 0.88 : 1)
    let beats = 0, pushed = -1, old = null, slot = 0, v = 0, trapped = false, lit = false
    const next = () => {
      let face
      do face = d.pick(faces)
      while (face === old)
      return (old = face)
    }
    const show = (face) => {
      set.face = face
      set.jolt = 1
      trapped = false
      s.string({ force: 165, gauche: 220, droite: 262, sourire: 523 }[face])
      if (r.liars) {
        const other = d.pick(faces.filter((x) => x !== face))
        shout(f, cries.mask(face), cries.mask(other))
      }
    }
    show(old = 'force')
    set.live = true
    f.drum(period)
    f.tip = () => {
      const want = counter[set.face], seen = f.t - set.since > (r.liars ? 0.7 : 0.35), { k, period: p, count } = f.tempo, due = pushed < count && k * p < 0.2 ? -k * p : (1 - k) * p
      if (!seen || sky.fog(f.t) > 0.5) return null
      if (set.face === 'sourire') return { stick: { x: 0, y: 0 } }
      return { stick: { x: want.x * flip, y: want.y }, ...(sky.leaf(f.t + Math.min(due, 0.1)) === null && { due }) }
    }
    set.since = f.t
    while (beats < 11 && Math.abs(set.a) < 1) {
      yield
      const { c, dt } = f, blind = sky.fog(f.t) > 0.55, x = c.x * flip, { y } = c, good = answers(set.face, x, y), trap = set.face === 'sourire', right = good && !trap && !blind
      // The ring turns gold as soon as the answer is the right one.
      if (right !== lit) {
        lit = right
        set.ring.material.color.set(right ? 0xffc442 : 0xfff3d0)
        if (right) s.string(349)
      }
      if (f.tempo.count > beats) {
        beats = f.tempo.count
        if (r.beat) f.tempo.period = Math.max(0.42, f.tempo.period - 0.035)
        // Each beat, the rival pushes, harder and harder. The right answer takes the
        // sting out of it.
        if (!trap && !blind) v -= (good ? 0.84 : 1.25) * force * (0.76 + 0.05 * beats)
        // Later on, the mask changes its mind after one beat.
        if (++slot >= (r.more ? (beats % 3 ? 1 : 2) : 2)) {
          slot = 0
          show(next())
          set.since = f.t
        }
      }
      // Time enough for a hand to see the smile and let go.
      if (trap && !trapped && f.t - set.since > 0.55 && (c.pressed || Math.hypot(x, y) > 0.6)) {
        trapped = true
        v -= 1.1
        f.points(1, 1, local(0.9, 1.95, 2.3))
        f.pop('Piège !', local(0, 2.2, 2.3), '#ff9c86', 0.4)
        s.bad()
      } else if (c.pressed && !trap) {
        const leaf = sky.leaf(f.t) !== null, count = Math.round(f.tempo.count + f.tempo.k), on = f.off() < window && pushed < count && !leaf && !blind
        if (on) {
          pushed = count
          v += (good ? 1.12 : 0.5) * mine * (sky.quake(f.t) ? 2 : 1)
          set.jolt = 1
          s.string(good ? 440 : 294)
          f.flash(local(set.a * 0.65, elbow + 0.72, z + 0.35), good ? 0xffd27a : 0xc9d2e4, 0.45)
        } else {
          v -= 0.4
          s.string(110)
          f.pop(leaf ? 'Feuille !' : blind ? 'Dans la brume' : 'À contretemps', local(set.a * 0.65 - 0.1, elbow + 0.95, z + 0.4), '#c9d2e4', 0.26)
        }
      }
      v += sky.wind(f.t) * dt * 0.9
      v *= Math.exp(-dt * 3.2)
      set.a = clamp(set.a + v * dt, -1, 1)
      s.ui.show({ gauges: [{ name: 'Bras de fer', value: 0.5 + set.a / 2, tone: set.a < -0.2 ? 'bad' : 'ok' }] })
    }
    f.tip = null
    f.drum(null)
    set.live = false
  },
  reveal(f, set, on) { set.brick.visible = on },
}
