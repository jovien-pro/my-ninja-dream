import { V, T, clamp } from '../../ruse/scene.js'
import { array, sin, cos, tint, PI, CLOTH, GOLD, WOOD } from '../../../../geo.js'
import { paperLamp } from '../../../../stallWares.js'
import { local, shout, slipped } from '../jeu.js'
import { BULB, cream, dark, gold, ink, layered, red, scenery } from '../manege.js'
import { band, lift } from '../regles.js'
import { cries } from '../textes.js'

const X = [-0.92, 0.92], high = (h) => 1.2 + 1.45 * h, z = 1.7

function brazier(b) {
  layered(b, 0, 0.36, 0, [[0, 0.26, dark], [0.05, 0.26, dark], [0.08, 0.12, dark], [0.2, 0.1, gold], [0.24, 0.13, gold], [0.28, 0.3, ink], [0.44, 0.34, ink], [0.47, 0.35, gold], [0.5, 0.33, gold]], GOLD, 18)
  for (let i = 0; i < 9; i++) b.ball(0.2 * sin(i * 2.4) * (i ? 1 : 0), 0.85, 0.2 * cos(i * 2.4) * (i ? 1 : 0), 0.075, 0.05, 0.075, i % 2 ? 0xff9a3c : 0x3a2a2c, i % 2 ? BULB : WOOD, 6)
}
// Two rails with a rung for each height: the eye measures without counting.
function ladder(b, side) {
  for (const s of [-1, 1]) {
    b.box(s * 0.52, 1.95, -0.12, 0.05, 1.95, 0.05, side ? tint(red, 0.9) : 0x2c5a86, 0.01, WOOD)
    for (let i = 0; i < 8; i++) b.box(s * 0.49, high(i / 7), -0.1, i % 7 ? 0.1 : 0.16, 0.022, 0.06, cream, 0, WOOD)
    b.ball(s * 0.52, 2.95, -0.12, 0.06, 0.06, 0.06, gold, GOLD, 8)
  }
}
function frame(b) {
  const h = band * 1.45 + 0.17, w = 0.42, at = [[-w, -h], [w, -h], [w, h], [-w, h]]
  at.forEach(([x, y], i) => { const [u, v] = at[(i + 1) % 4]; b.pipe([V(x, y, 0), V(u, v, 0)], 0.026, gold, GOLD, 6) })
  for (const [x, y] of at) b.ball(x, y, 0, 0.05, 0.05, 0.05, gold, GOLD, 8)
  for (const s of [-1, 1]) b.pipe([V(s * (w + 0.02), 0, 0), V(s * (w + 0.12), 0.05, 0), V(s * (w + 0.12), -0.05, 0), V(s * (w + 0.02), 0, 0)], 0.016, gold, GOLD, 5)
}
const flame = (b) => { for (const [x, zz, k] of [[0, 0, 1], [-0.1, 0.05, 0.65], [0.1, -0.03, 0.72]]) b.lathe(x, 0, zz, [[0, 0.09 * k], [0.1 * k, 0.12 * k], [0.24 * k, 0.08 * k], [0.42 * k, 0.01]], 0xffa23c, BULB, 8) }
const fan = (b) => {
  for (let i = 0; i < 7; i++) b.place(0, -0.2, 0, [0, 0, (i - 3) * 0.2], () => { b.box(0, 0.24, 0.004 * i, 0.075, 0.36, 0.012, i % 2 ? cream : 0x2c5a86, 0, CLOTH); b.box(0, 0.03, 0.004 * i, 0.02, 0.2, 0.016, 0xb98645, 0, WOOD) })
}

export default {
  build(f, g) {
    const { s, sky } = f
    s.prop((b) => {
      scenery(b, { sky: 0x2f3f74, sun: 0xf3ead0, far: 0x3c3a6b, near: 0x24305a, seed: 1.2 })
      for (let i = 0; i < 22; i++) b.box(2 * sin(i * 5.1), 2.1 + 0.8 * Math.abs(sin(i * 2.7)), 0.28, 0.03, 0.03, 0.01, cream, 0, BULB)
      for (const k of [0, 1]) b.place(X[k], 0, z, 0, () => { brazier(b); ladder(b, k) })
    }, V(), 0, g)
    const sides = [0, 1].map((k) => {
      const lamp = s.prop((b) => b.place(0, 0, 0, 0, () => { paperLamp(b, k ? 0xe0523c : 0x4f9bc4, ink, gold, 14); b.ball(0, 0.02, 0.24, 0.06, 0.09, 0.03, 0xffd98a, BULB, 8) }, 0.62), V(X[k], 1.2, z), 0, g)
      const box = s.prop(frame, V(X[k], 2, z + 0.02), 0, g), fire = s.prop(flame, V(X[k], 0.86, z), 0, g), shield = s.prop(fan, V(X[k] * 0.38, 2, z + 0.1), k ? -0.6 : 0.6, g)
      shield.visible = false
      return { l: { h: 0.35, v: 0 }, lamp, box, fire, shield, heat: false, tilt: 0, soak: 0 }
    })
    // Breath, seen as streaks crossing from one side to the other.
    const streaks = array(6, () => s.glow(new T.PlaneGeometry(0.42, 0.022), 0xf4f8ff, 0.8, g))
    const water = sky.flood ? s.glow(new T.PlaneGeometry(4.5, 0.8), 0x3f8fae, 0.6, g) : null
    const set = {
      sides, goal: 0.5, floor: 0, live: false, gust: null, blindfold: false,
      update(dt, t) {
        sides.forEach((q, k) => {
          q.tilt += ((q.blown ?? 0) - q.tilt) * Math.min(1, dt * 6)
          q.lamp.position.set(X[k] + 0.03 * sin(t * 1.7 + k * 2) + 0.16 * q.tilt, high(q.l.h), z)
          q.lamp.rotation.z = -0.4 * q.tilt + 0.05 * sin(t * 2.3 + k)
          q.box.position.y += (high(set.goal) - q.box.position.y) * Math.min(1, dt * 7)
          q.box.visible = set.live && !set.blindfold && !(sky.fog(t) > 0.55)
          q.box.scale.setScalar(q.inside ? 1.04 + 0.02 * sin(t * 12) : 1)
          q.fire.scale.set(1, (q.heat ? 1.25 : 0.35) + 0.12 * sin(t * 17 + k), 1)
          q.shield.position.y = q.lamp.position.y + 0.02
        })
        streaks.forEach((m, i) => {
          m.visible = !!set.gust
          if (!set.gust) return
          const { from, power, y } = set.gust, u = (t * 1.6 * (0.4 + power) + i / 6) % 1
          m.position.set(from ? 0.85 - 1.5 * u : -0.85 + 1.5 * u, y + 0.14 * sin(i * 2.1), z + 0.12)
          m.scale.set(0.4 + power, 1, 1)
          m.material.opacity = 0.75 * power * sin(u * PI)
        })
        if (water) water.position.set(0, high(set.floor) - 0.55, z + 0.4)
      },
      rest() {
        f.thread(null)
        set.gust = null
        for (const q of sides) q.shield.visible = false
      },
    }
    return set
  },

  // Both at once: a height is asked, and the time spent there is counted.
  *turn(f, set, r, i) {
    const { s, sky } = f, d = s.dice, [mine, theirs] = set.sides, moment = yield* f.owns(r.schedule[i]), show = (on) => this.reveal(f, set, on), length = (r.more || r.beat ? 8.4 : 7.4) / sky.pace, shaky = f.shaky('lanternes'), wide = band * (1 + 0.1 * Math.min(f.book.row, 4))
    const pick = () => { let g; do g = d.range(0.22, 0.86); while (Math.abs(g - set.goal) < 0.22); return Math.max(g, set.floor + 0.18) }
    const lamp = (q) => local(q.lamp.position.x, q.lamp.position.y, z + 0.3), flip = r.mirror ? -1 : 1
    let inside = [0, 0], total = 0, felt = {}, voided = false, air = 1, hop = 0, puff = 2.1, warned = 0, shut = 0, blowing = 0, half = false, hopped = 0
    set.floor = sky.flood ? 0.1 + 0.09 * i : 0
    set.goal = pick()
    set.live = true
    set.blindfold = !!r.liars
    if (r.laughed) mine.l.h = 0
    s.ui.show({ prompt: { move: f.say(r.blow ? 'Haut : chauffer, côtés : souffle' : 'Haut : chauffer'), act: null } })
    s.bell(520)
    if (moment.sign) yield* f.warn()
    f.view('play')
    if (r.liars) shout(f, cries.rung(set.goal), cries.rung(set.goal + (set.goal > 0.5 ? -0.36 : 0.36)))
    // Both hands are busy: the lantern goes on burning while a cheat is called out.
    f.tip = () => ({ ...play(), ...f.watchful() })
    const play = () => {
      const { l } = mine
      if (sky.fog(f.t) > 0.55) return { stick: { x: 0, y: l.v < 0 ? 1 : 0 } }
      // Beware of the cheeks of the other one, then blow when they are busy.
      if (r.blow && set.gust?.from === 1) return { stick: { x: -flip, y: 0 } }
      const near = Math.abs(l.h - set.goal) < band * 0.7
      if (r.blow && near && air > 0.5 && !theirs.shield.visible && f.t % 2.6 < 0.4) return { stick: { x: flip, y: 0 } }
      const want = set.goal + 0.05 * Math.sin(f.t * 0.9 + f.turn)
      return { stick: { x: 0, y: l.h + l.v * 0.22 < want ? 1 : 0 }, key: 'lampe' + f.turn, think: r.liars ? 2 : 0.6 }
    }
    // Every move of the hand has its own note, once, when it begins.
    const feel = (key, on, freq) => {
      if (on && !felt[key] && total - (felt[key + 'At'] ?? -1) > 0.25) { s.string(freq); felt[key + 'At'] = total }
      felt[key] = on
    }
    let opened = false
    while (total < length) {
      yield
      const { dt, c } = f, side = c.x * flip
      total += dt
      if (!opened && moment.sign && total > 1.1) { f.open(moment); opened = true }
      // --- the asked height
      hop += dt
      if (r.beat && f.tempo.count > hopped) {
        // On the loud beat, one out of two.
        hopped = f.tempo.count
        if (hopped % 2) set.goal = pick()
      } else if (r.more && !r.beat) {
        if (!half && total > length / 2) { half = true; set.goal = pick(); s.bell(620) }
      }
      if (r.liars && hop > 4.2) { hop = 0; set.goal = pick(); shout(f, cries.rung(set.goal), cries.rung(set.goal + (set.goal > 0.5 ? -0.36 : 0.36))) }
      // --- breath, both ways
      const blow = r.blow && side > 0.5 && air > 0.02, guard = r.blow && side < -0.5
      air = clamp(air + (blow ? -0.85 : 0.35) * dt)
      blowing = blow ? blowing + dt : 0
      shut = blowing > 0.55 ? 1.1 : Math.max(0, shut - dt)
      mine.shield.visible = !!guard
      theirs.shield.visible = shut > 0
      puff -= r.blow ? dt : 0
      const gale = puff < 0 && puff > -1.1, inhale = puff < 0.8 && puff >= 0
      if (puff < -1.1) puff = d.range(1.7, 2.7)
      if (inhale && !warned) {
        warned = 1
        f.pop('Ça va souffler !', { x: 1.3, y: 2.3, z: -0.3 }, '#cfe4ff', 0.3)
        f.rival.gesture('montre')
        s.string(247)
      }
      if (!inhale) warned = 0
      set.gust = gale || inhale ? { from: 1, power: gale ? 1 : 0.35, y: mine.lamp.position.y } : blow ? { from: 0, power: 1, y: theirs.lamp.position.y } : null
      const hit = [gale && !guard, blow && shut === 0]
      feel('souffle', blow, 392)
      feel('garde', guard, 220)
      feel('touche', hit[1], 659)
      feel('recule', hit[0], 131)
      mine.blown = hit[0] ? -1 : 0
      theirs.blown = hit[1] ? 1 : 0
      // --- the two lanterns
      const leaf = sky.leaf(f.t) !== null, tremble = sky.quake(f.t) ? 0.5 * sin(f.t * 13) : 0, wind = sky.wind(f.t) * 0.26
      for (const q of set.sides) q.soak = Math.max(0, q.soak - dt)
      mine.heat = c.y > 0.4 && Math.abs(c.x) < 0.75 && !leaf && !mine.soak
      // Behind its shield, the lantern stays where it is: hiding costs time, not height.
      feel('feu', mine.heat, 165)
      lift(mine.l, mine.heat || !guard ? mine.heat : null, wind + tremble - (hit[0] ? 0.42 : 0), sky.wet, dt)
      const cheat = moment.cheat && opened && !voided
      const aim = set.goal + (cheat ? 0 : 0.4 * shaky * sin(f.t * 1.15 + i * 2) * cos(f.t * 0.47))
      theirs.heat = theirs.l.h + theirs.l.v * 0.2 < aim && !leaf && !theirs.soak
      lift(theirs.l, theirs.heat, wind + tremble - (hit[1] ? 0.5 : 0), sky.wet, dt)
      if (cheat) {
        // Too steady to be honest.
        theirs.l.h += (set.goal - theirs.l.h) * Math.min(1, dt * 5)
        theirs.l.v = 0
        theirs.heat = false
      }
      // Water puts the fire out, whoever the lantern belongs to.
      for (const q of set.sides) if (q.l.h < set.floor) {
        if (!q.soak && q === mine) { f.judge('wet'); s.bad() }
        q.soak = 0.7
        Object.assign(q.l, { h: set.floor, v: 0.34 })
      }
      set.sides.forEach((q, k) => {
        q.inside = Math.abs(q.l.h - set.goal) < (k ? band : wide) && !(k && voided)
        if (!k) feel('cadre', q.inside, 587)
        if (q.inside && total > 1.4) inside[k] += dt * (sky.quake(f.t) ? 2 : 1)
      })
      const asked = length - 2.6
      f.gauges([{ name: s.name('hero'), value: inside[0] / asked, tone: 'ok' }, { name: s.name(f.p.rival), value: inside[1] / asked, tone: 'bad' }, ...(r.blow ? [{ name: 'Ton souffle', value: air, tone: air < 0.2 ? 'bad' : '' }] : [])])
      if (f.spy?.verdict) {
        const { verdict } = f.spy, line = local(theirs.lamp.position.x, theirs.lamp.position.y + 0.28, z)
        const tip = f.tip
        f.tip = null
        set.gust = null
        set.hook = line
        yield* f.settle(verdict, show, r.stand)
        f.close()
        s.ui.show({ prompt: { move: f.say(r.blow ? 'Haut : chauffer, côtés : souffle' : 'Haut : chauffer') } })
        voided = verdict === 'caught'
        inside[1] = voided ? 0 : inside[1]
        f.view('play')
        f.tip = tip
      }
    }
    f.tip = null
    const cheated = moment.cheat && !!f.spy
    if (cheated) {
      set.hook = local(theirs.lamp.position.x, theirs.lamp.position.y + 0.28, z)
      voided = yield* f.sees(show)
    }
    if (f.spy) f.close()
    set.live = false
    set.rest()
    const note = (x) => { const k = x / (length - 2.6); return k > 0.72 ? 3 : k > 0.45 ? 2 : k > 0.2 ? 1 : 0 }
    const a = note(inside[0]), b = voided ? 0 : note(inside[1])
    if (a > 1) f.spray(lamp(mine), 0.7)
    f.result(0, a, lamp(mine), r)
    yield* f.wait(1)
    if (!voided) f.result(1, b, lamp(theirs), r)
    if (cheated && !voided) slipped(f)
    yield* f.wait(1.2)
  },
  reveal(f, set, on) { f.thread(on && set.hook, { x: 1.5, y: 2.9, z: -0.9 }) },
}
