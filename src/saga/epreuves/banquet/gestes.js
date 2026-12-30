import { T } from '../ruse/scene.js'
import { V, clamp, sin, cos, PI, SOIL } from '../../../geo.js'
import { SKIN } from '../../../stallWares.js'
import { dice } from '../ruse/hasard.js'
import { bellows, knife, ladle, mallet, plating, shaker, valve } from './regles.js'
import * as decor from './decor.js'

// The seven gestures of the kitchen, seen from the far side of each station, so
// that the hands stay in front and whoever works stands behind them.
// Camera and moving parts use the space of the station: +Z looks at the player.
const top = decor.top, pan = 0.27, plateR = 0.17
const blade = -0.06

export function gestures(r) {
  const { s, fx } = r, made = {}
  let g = null
  // Parts are built the first time a station is used, then only shown again.
  const part = (key, st, draw) => (made[key] ??= s.prop(draw, V(), 0, r.st[st].g))
  const show = (on, ...keys) => { for (const k of keys) if (made[k]) made[k].visible = on }
  const world = (x, y, z) => r.local(g.st, x, y, z)

  const kinds = {
    soufflet: {
      st: 'feu', gauge: 'Soufflet', tone: 98, prompt: { act: 'Maintenir, puis lâcher' }, model: (o) => bellows(o.puffs),
      cam: [[-1.5, 1.75, -2.35], [-0.5, 0.5, 0.05], 44],
      enter() {
        for (const i of [0, 1]) part('soufflet' + i, 'feu', (b) => decor.bellows(b, i))
        part('cuir', 'feu', decor.leather)
        for (const k of ['soufflet0', 'soufflet1', 'cuir']) {
          made[k].position.set(-1.42, 0.3, 0.1)
          made[k].rotation.y = PI / 2
        }
        show(true, 'soufflet0', 'soufflet1', 'cuir')
      },
      frame(m) {
        const h = 0.05 + 0.3 * m.air
        made.cuir.scale.y = h
        made.soufflet1.position.y = 0.3 + h
        made.soufflet1.rotation.x = -0.12 * m.air
        r.fire.breath = Math.max(r.fire.breath, 0.25 + 0.75 * (m.done / m.puffs))
      },
      leave: () => show(false, 'soufflet0', 'soufflet1', 'cuir'),
      souffle(m) {
        fx.spray(world(0, 0.35, 0), 0xffa028, 16, { up: 3.2, fall: 3, life: 1 })
        r.fire.flare = 1
        s.string(196 + 65 * m.done)
      },
      court() {
        fx.spray(world(-0.6, 0.3, 0.1), 0x9b8f84, 5, { up: 0.6, life: 0.5 })
        s.string(123)
      },
      fort() {
        fx.spray(world(0, 0.4, 0), 0x6b6460, 14, { up: 2.4, fall: 5 })
        s.string(110)
      },
      crève() {
        fx.spray(world(-1.4, 0.5, 0.1), 0x8e4a34, 12)
        s.bell(140)
        s.string(1318)
      },
    },
    louche: {
      st: 'feu', gauge: 'Bulle', prompt: { act: 'Crever la bulle' }, model: (o) => ladle(o.bubbles, dice(o.seed ?? 1)),
      cam: [[0, 2.5, -1.28], [0, 0.98, 0.0], 40],
      enter() {
        part('louche', 'feu', decor.ladle)
        part('bulle', 'feu', (b) => {
          b.ball(0, 0, 0, 1, 0.85, 1, 0xfff0cf, SKIN, 18)
          b.lathe(0, 0.02, 0, [[0, 1.02], [0.06, 1.16], [0.1, 1.04]], 0x8a4312, SKIN, 20)
          b.ball(-0.3, 0.55, -0.4, 0.24, 0.18, 0.24, 0xffffff, SKIN, 8)
        })
        show(true, 'louche', 'bulle')
      },
      frame(m, dt, time) {
        const at = (a, y) => [pan * sin(a), y, pan * cos(a)]
        made.louche.position.set(...at(m.angle, 1.04))
        made.louche.rotation.set(0, m.angle + 0.4 * sin(time * 2), 0)
        made.bulle.position.set(...at(m.bubble, 1.0))
        made.bulle.scale.setScalar(0.03 + 0.07 * m.swell * (1 + 0.07 * sin(time * 13)))
      },
      leave: () => show(false, 'louche', 'bulle'),
      crevée(m) {
        fx.spray(world(pan * sin(m.angle), 1.05, pan * cos(m.angle)), 0xe8a444, 12, { up: 1.6 })
        s.string(262 + 49 * m.done)
      },
      éclate(m) {
        fx.spray(world(pan * sin(m.angle), 1.05, pan * cos(m.angle)), 0xe8a444, 24, { up: 3.4, speed: 2.4, life: 1 })
        s.bell(130)
      },
      'à côté'() {
        fx.spray(world(0, 1.05, 0), 0xb9641f, 5, { up: 1 })
        s.string(147)
      },
    },
    couteau: {
      st: 'planche', gauge: 'Main', prompt: { act: 'Couper' }, model: (o) => knife(o.cuts, dice(o.seed ?? 2)),
      cam: [[0.02, 1.72, -1.02], [0.07, 0.95, 0.02], 40],
      enter() {
        part('radis', 'planche', (b) => b.place(0.25, 0, 0, 0, () => decor.radish(b)))
        part('main', 'planche', (b) => decor.hand(b, r.cloth))
        part('couteau', 'planche', decor.knife)
        for (let i = 0; i < 7; i++) part('rond' + i, 'planche', (b) => b.place(0, 0, 0, [0, 0, 0.5], () => b.lathe(0, 0, 0, [[0, 0.054], [0.008, 0.058], [0.016, 0.054]], 0xfbf6ea, SKIN, 16)))
        made.radis.position.set(blade, 1.0, 0)
        show(true, 'radis', 'main', 'couteau')
      },
      frame(m) {
        const left = 1 - 0.12 * m.done
        made.radis.scale.x = left
        // The hand holds the crown, then lets the blade have the rest.
        made.main.position.set(blade + 0.15 + 0.2 * (1 - m.hand), 1.028 + 0.07 * (1 - m.hand), 0)
        made.couteau.position.set(blade, 0.945 + 0.15 * (1 - m.fall), 0.03)
        made.couteau.rotation.set(0, -PI / 2, 0.24 * (1 - m.fall))
        for (let i = 0; i < 7; i++) {
          made['rond' + i].visible = i < m.done
          made['rond' + i].position.set(blade - 0.075 - 0.046 * i, 0.968, 0.012 * sin(i * 5))
        }
      },
      leave: () => show(false, 'radis', 'main', 'couteau', ...Array.from({ length: 7 }, (_, i) => 'rond' + i)),
      coupe(m) {
        fx.spray(world(blade, 1.0, 0), 0xfbf6ea, 7, { up: 1.3, speed: 1 })
        s.string(330 + 33 * m.done)
      },
      doigts() {
        fx.spray(world(blade + 0.02, 1.03, 0), 0xe0a860, 6, { up: 1.6 })
        s.bell(160)
      },
      vide() {
        fx.spray(world(blade, 0.97, 0.06), 0xb98a5a, 4, { up: 0.8, speed: 0.7 })
        s.string(165)
      },
    },
    étuve: {
      st: 'etuve', gauge: 'Vapeur', tone: 740, prompt: { act: 'Maintenir : lâcher la vapeur' }, model: () => valve(),
      cam: [[-0.75, 2.05, -1.75], [0.05, 1.18, 0.02], 42],
      enter() { r.fire.boil = 1 },
      frame(m, dt, time) {
        const hiss = Math.max(0, m.steam - 0.82) * 5
        r.lid.lift = m.steam < g.was ? 1 : 0
        r.lid.shake = hiss * sin(time * 60)
        r.steam.etuve.power = r.lid.lift ? 1 : 0.25 + 0.5 * m.steam
        g.was = m.steam
      },
      leave() {
        r.lid.lift = r.lid.shake = 0
        r.steam.etuve.power = 0.4
      },
      froid() {
        fx.spray(world(0, 1.3, 0), 0x9fb4bd, 8, { up: 0.5, speed: 0.8, life: 0.7 })
        s.string(131)
      },
      siffle() {
        fx.spray(world(0, 1.35, 0), 0xffffff, 26, { up: 3.4, speed: 1.6, fall: 3 })
        s.string(1175)
        s.string(1245, 0.08)
      },
    },
    dose: {
      st: 'epices', gauge: 'Dose', tone: 262, prompt: { act: 'Maintenir pour verser' }, model: (o) => shaker(o.touch),
      cam: [[0.05, 1.78, -1.15], [0, 1.0, 0.02], 40],
      enter() {
        const miel = g.o.touch === 'miel'
        part('dose' + g.o.touch, 'epices', (b) => decor.scoop(b, g.o.touch))
        part('tas' + g.o.touch, 'epices', (b) => b.lathe(0, 0, 0, miel ? [[0, 1], [0.12, 0.96], [0.2, 0.7], [0.22, 0.05]] : [[0, 1], [0.35, 0.6], [0.6, 0.12], [0.62, 0.02]], miel ? 0xf0a21e : 0xd8381a, miel ? SKIN : SOIL, 16))
        if (miel) part('filet', 'epices', (b) => b.pipe([V(0, 0, 0), V(0, -0.24, 0)], [0.012, 0.007], 0xf0a828, SKIN, 7))
        show(true, 'dose' + g.o.touch, 'tas' + g.o.touch)
        g.plate = r.plateOn('epices', V(0, 0.9, 0))
      },
      frame(m, dt, time) {
        const tool = made['dose' + g.o.touch], heap = made['tas' + g.o.touch], pour = clamp(m.flow * 2.4)
        const h = 0.9 + decor.dishHeight[g.o.dish?.base ?? 'cru']
        tool.position.set(0.02, h + 0.24 + 0.01 * sin(time * 3), 0)
        tool.rotation.z = g.o.touch === 'miel' ? 0.2 * pour : 0.9 * pour + (pour > 0.1 ? 0.08 * sin(time * 40) : 0)
        heap.position.set(0, h, 0)
        heap.scale.set(0.015 + 0.105 * m.level, 0.015 + 0.09 * m.level, 0.015 + 0.105 * m.level)
        if (made.filet) {
          made.filet.visible = g.o.touch === 'miel' && pour > 0.06
          made.filet.position.set(0.02, h + 0.24, 0)
          made.filet.scale.set(pour, 1, pour)
        }
        if (pour > 0.15 && g.o.touch !== 'miel') fx.spray(world(0.0, h + 0.22, 0), 0xe04a1a, 2, { up: 0.1, speed: 0.25, life: 0.24 })
      },
      leave() {
        show(false, 'dose' + g.o.touch, 'tas' + g.o.touch, 'filet')
        g.plate?.clear()
      },
      juste() { s.string(523) },
      peu() {
        fx.spray(world(0, 1.1, 0), 0xcfc4b2, 4, { up: 0.8 })
        s.string(196)
      },
      fort() { spilt(12, 175) },
      trop() { spilt(26, 131) },
    },
    maillet: {
      st: 'glace', gauge: 'Glaçons', prompt: { act: 'Casser la glace' }, model: () => mallet(),
      cam: [[-0.55, 1.75, -1.5], [0.05, 0.75, 0], 42],
      enter() {
        part('maillet', 'glace', decor.mallet)
        part('éclats', 'glace', decor.chips)
        show(true, 'maillet', 'éclats')
        made['éclats'].position.set(0, 0.7, 0)
      },
      frame(m) {
        made.maillet.position.set(0.02, 0.76 + 0.34 * (1 - m.swing), 0)
        made.maillet.rotation.set(0, 0.5, 0.85 * (1 - m.swing))
        made['éclats'].scale.setScalar(0.01 + 0.45 * m.done)
      },
      leave: () => show(false, 'maillet', 'éclats'),
      craque(m) {
        fx.spray(world(0, 0.82, 0), 0xdff4fb, 14, { up: 2.4 })
        s.string(784 + 98 * m.done)
      },
    },
    dressage: {
      st: 'passe', gauge: 'Garniture', prompt: { move: 'Viser', act: 'Poser' },
      model: (o) => plating(o.dish.shape, o.law),
      cam: [[0, 2.0, -0.62], [0, 0.98, -0.045], 38],
      enter() {
        const { dish } = g.o, h = decor.dishHeight[dish.base]
        g.h = h
        g.plate = r.plateOn('passe', V(0, 0.94, 0), dish)
        g.plate.g.rotation.z = -0.8 * g.m.slope
        const own = g.plate.g
        g.pieces = g.m.spots.map((_, i) => s.prop((b) => decor.garnish(b, i, dish.shape), V(0, h + 0.09, 0), 0, own))
        g.marks = g.m.spots.map((q) => {
          const ring = s.glow(new T.RingGeometry(0.026, 0.037, 28), 0xfff3b8, 0.95, own)
          ring.material.depthTest = false
          ring.renderOrder = 6
          ring.rotation.x = -PI / 2
          ring.position.set(-q.x * plateR, h + 0.022, q.y * plateR)
          return ring
        })
        g.shade = s.glow(new T.CircleGeometry(0.02, 16), 0x1a1210, 0.45, own)
        g.shade.rotation.x = -PI / 2
        if (g.m.leaf) g.leaf = s.prop(decor.leaf, V(0, h + 0.14, 0), 0, own)
        if (g.m.sand) g.sand = s.prop((b) => b.lathe(0, 0, 0, [[0, 1], [0.03, 0.8], [0.05, 0.02]], 0xdcb676, SOIL, 22), V(0, h + 0.004, 0), 0, own)
      },
      frame(m, dt, time) {
        const at = (x, y, h) => V(-x * plateR, h, y * plateR), i = m.spots.findIndex((q) => !q.at)
        // The garnish in hand is the one of the nearest free mark's turn.
        g.pieces.forEach((p, k) => {
          const q = m.spots[k]
          if (q.at) {
            const slid = g.fell?.k === k ? clamp((time - g.fell.t) / 0.3) : 1
            p.position.copy(at(q.at.x - m.slope * (1 - slid), q.at.y + 0.3 * m.slope * (1 - slid), g.h + 0.004))
          } else if (k === i) p.position.copy(at(m.x, m.y, g.h + 0.085 + 0.006 * sin(time * 5)))
          p.visible = !!q.at || (k === i && m.sand <= 0)
          g.marks[k].visible = !q.at && m.sand <= 0
          g.marks[k].scale.setScalar(k === i ? 1.1 + 0.16 * sin(time * 7) : 0.7)
        })
        g.shade.visible = i >= 0 && m.sand <= 0
        g.shade.position.copy(at(m.x, m.y, g.h + 0.021))
        if (g.leaf) {
          g.leaf.position.copy(at(m.leaf.x, m.leaf.y, g.h + 0.13))
          g.leaf.rotation.set(0.3 * sin(time * 3), time, 0.3 * cos(time * 2))
        }
        if (g.sand) g.sand.scale.setScalar(m.sand > 0 ? plateR * (0.35 + 0.2 * m.sand) : 0.0001)
      },
      leave() {
        g.o.dish.marks = g.m.spots.map((q, i) => ({ i, x: q.at.x, y: q.at.y }))
        g.plate.clear()
      },
      pile(m) { landed(m, 0xffe08a, 659) },
      posé(m) { landed(m, 0xf6e6c8, 494) },
      raté(m) { landed(m, 0x9b8f84, 0) },
      sable() {
        fx.spray(world(0, 1.05, 0), 0xdcb676, 18, { up: 1, speed: 2.4 })
        s.string(294)
      },
      feuille() {
        fx.spray(world(0, 1.08, 0), 0xd98a35, 7, { up: 1.2, speed: 0.9 })
        s.string(175)
      },
    },
  }
  function spilt(n, note) {
    fx.spray(world(0, 1.15, 0), g.o.touch === 'miel' ? 0xf0a21e : 0xd8381a, n, { up: 2.6 })
    s.string(note)
  }
  function landed(m, color, note) {
    // The nearest mark takes the garnish, so its turn may not be the first free one.
    g.fell = { k: m.spots.indexOf(m.last), t: s.time }
    fx.spray(world(-m.last.at.x * plateR, 0.96 + g.h, m.last.at.y * plateR), color, 6, { up: 0.9, speed: 0.6 })
    note ? s.string(note) : s.bad()
  }

  return {
    get on() { return g },
    get prompt() { return g?.k.prompt },
    get bar() { return g && { name: g.k.gauge, ...g.m.bar, tone: g.m.faults > 2 ? 'bad' : '' } },
    // The station decides the camera; done(quality, model) once the hands stop.
    play(kind, o, done) {
      const k = kinds[kind], st = r.st[k.st]
      g = { kind, k, o, st, done, m: null, was: 0, end: 0, armed: false, wait: o.wait ?? 0 }
      g.m = k.model(o)
      const [from, to, fov] = k.cam
      s.cam(r.local(st, ...from), r.local(st, ...to), fov, 0.4)
      k.enter?.()
      k.frame(g.m, 0, s.time)
    },
    tick(dt, time, c) {
      const { m, k } = g
      // The press that opened the gesture must not count as its first move.
      if (!c.held) g.armed = true
      if (g.end) {
        k.frame(m, dt, time)
        if ((g.end -= dt) > 0) return
        const { done } = g
        k.leave?.()
        g = null
        s.free()
        return done(m.quality, m)
      }
      // Time to read a new rule: the hands wait for the first move.
      if (g.wait > 0) {
        if (!g.armed || !(c.pressed || Math.hypot(c.x, c.y) > 0.4)) return void (g.wait -= dt)
        g.wait = 0
      }
      // A button that is held answers when it goes down, not when it comes up.
      if (g.armed && c.pressed && k.tone) s.string(k.tone)
      m.step(dt, g.armed ? c : { ...c, held: false, pressed: false })
      if (m.event) {
        k[m.event]?.(m)
        r.felt(g, m.event)
      }
      k.frame(m, dt, time)
      // Six mistakes: somebody lends a hand, sooner than leave the player at it all night.
      if (!m.over && m.faults > 5) {
        g.end = 0.8
        r.lend()
      } else if (m.over) g.end = 0.45
    },
    hint: () => (g && !g.end ? { ...(g.armed && g.wait <= 0 ? g.m.hint() : { hold: false }), key: g.kind + g.st.id + r.count + (g.m.marks?.length ?? ''), think: 0.45 } : {}),
  }
}

