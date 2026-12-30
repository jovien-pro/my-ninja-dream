import { T } from '../ruse/scene.js'
import { Batch } from '../../../geo.js'

// Flat paper people behind a lit screen. They walk along +X, feet at y = 0,
// and are told apart by nothing but their walk.
const { sin, cos, abs, max, PI } = Math
const beat = 5.4, pace = 0.82

// v: metres a second. a, b: thighs. y: height. lean: of the whole body.
// arms: swing. back: turned round.
const walks = {
  boite: (t) => { const f = t * beat + 0.75 * sin(t * beat); return { v: pace * (0.75 + 0.5 * cos(f)), a: 0.5 * sin(f), b: -0.22 * sin(f), y: -0.1 * max(0, sin(f)), lean: 0.16 * max(0, sin(f)), arms: 0.4 * sin(f) } },
  sautille: (t) => { const f = abs(sin(t * 4)); return { v: pace * 1.7 * f, a: 0.34 * f, b: -0.3 * f, y: 0.24 * f, lean: 0.03, arms: 0.9 * f } },
  traine: (t) => { const f = t * 4.2; return { v: pace * (0.95 + 0.7 * sin(f)), a: 0.55 * sin(f), b: -0.72 - 0.08 * sin(f), y: -0.05, lean: 0.13, arms: 0.12 * sin(f) } },
  recule: (t) => { const u = t % 2.2, away = u > 1.6, f = t * 6; return { v: away ? -pace * 1.15 : pace * 1.75, a: 0.48 * sin(f), b: -0.48 * sin(f), y: 0.02 * abs(cos(f)), lean: away ? -0.2 : 0.05, arms: 0.4 * sin(f) } },
  penche: (t) => { const f = t * 12; return { v: pace * 1.1, a: 0.34 * sin(f), b: -0.34 * sin(f), y: -0.04, lean: 0.62, arms: -0.7 + 0.12 * sin(f) } },
  balance: (t) => { const f = t * 3.6; return { v: pace * 1.05, a: 0.4 * sin(f), b: -0.4 * sin(f), y: 0.03 * abs(cos(f)), lean: 0.3 * sin(f), arms: 1 * sin(f + 0.6) } },
  pointe: (t) => { const f = t * 3.3, k = sin(f); return { v: pace * (0.7 + 0.5 * abs(k)), a: max(0, k) * 1.35, b: max(0, -k) * 1.35, y: 0.05 * abs(k), lean: -0.05, arms: -0.5 } },
  guette: (t) => { const still = t % 1.9 > 1.15, f = t * beat; return { v: still ? 0 : pace * 1.65, a: still ? 0.08 : 0.5 * sin(f), b: still ? -0.08 : -0.5 * sin(f), y: 0, lean: still ? -0.06 : 0.05, arms: still ? 0 : 0.5 * sin(f), back: still } },
  // For the walker in the background, who has all night.
  balaie: (t) => ({ v: 0, a: 0.12, b: -0.12, y: 0, lean: 0.12 + 0.05 * sin(t * 2.6), arms: 0.35 * sin(t * 2.6) }),
}

const limb = (w, l, foot) => {
  const p = new T.Shape()
  p.moveTo(-w, 0.02)
  p.lineTo(w, 0.02)
  p.lineTo(w * 0.72, -l + 0.03)
  p.lineTo(w * 0.72 + foot, -l)
  p.lineTo(-w * 0.72, -l)
  p.closePath()
  return p
}
function body() {
  const coat = new T.Shape()
  coat.moveTo(-0.07, 1.03)
  coat.bezierCurveTo(-0.2, 1, -0.2, 0.7, -0.17, 0.42)
  coat.quadraticCurveTo(0, 0.37, 0.19, 0.42)
  coat.bezierCurveTo(0.2, 0.7, 0.16, 1, 0.06, 1.03)
  coat.closePath()
  const head = new T.Shape().absellipse(0.01, 1.11, 0.085, 0.1, 0, 2 * PI)
  const nose = new T.Shape([new T.Vector2(0.08, 1.13), new T.Vector2(0.125, 1.095), new T.Vector2(0.08, 1.07)])
  const hat = new T.Shape()
  hat.moveTo(-0.27, 1.14)
  hat.quadraticCurveTo(-0.08, 1.24, 0.01, 1.33)
  hat.quadraticCurveTo(0.1, 1.24, 0.29, 1.14)
  hat.quadraticCurveTo(0.01, 1.19, -0.27, 1.14)
  return [coat, head, nose, hat]
}

// half: beyond it, the curtain hides the puppet and its stick.
export function puppet(parent, dark, half, { scale = 1, tool = null } = {}) {
  const g = new T.Group(), inner = new T.Group()
  parent.add(g)
  g.add(inner)
  g.scale.setScalar(scale)
  const part = (shapes, x, y, z) => {
    const m = new T.Mesh(new T.ShapeGeometry(shapes, 10), dark)
    m.position.set(x, y, z)
    inner.add(m)
    return m
  }
  const legs = [-0.05, 0.055].map((x, i) => part(limb(0.055, 0.46, 0.09), x, 0.47, -0.002 - 0.002 * i))
  part(body(), 0, 0, 0)
  const arms = [-1, 1].map((q) => part(limb(0.045, 0.42, 0.03), 0, 0.97, 0.003 * q))
  // The stick that holds the puppet, seen as in any honest theatre.
  const rod = new T.Mesh(new T.PlaneGeometry(0.012, 1).translate(0, -0.5, -0.004), dark)
  g.add(rod)
  rod.position.y = 0.45
  if (tool) {
    tool.position.set(0.03, -0.36, 0.004)
    tool.rotation.z = 0.5
    arms[1].add(tool)
  }
  const self = {
    g, x: 0, clock: 0,
    pose(kind, dt, shake = 0) {
      self.clock += dt
      const w = walks[kind](self.clock)
      self.x += w.v * dt * scale
      g.position.x = self.x
      inner.visible = rod.visible = abs(self.x) < half
      inner.scale.x = w.back ? -1 : 1
      inner.rotation.z = -w.lean + shake * sin(self.clock * 60)
      inner.position.y = w.y + 0.006
      legs[0].rotation.z = w.a + w.lean * 0.8
      legs[1].rotation.z = w.b + w.lean * 0.8
      arms[0].rotation.z = w.arms - 0.1
      arms[1].rotation.z = -w.arms + 0.2
    },
    start(x) {
      self.x = x
      self.clock = 0
    },
  }
  return self
}

// Somebody at a window, who saw the street that night: a sill, two shutters, and a
// head that comes up behind them. pose(dt, up): up from 0, hidden, to 1.
export function lookout(parent, dark) {
  const g = new T.Group(), head = new T.Group(), [, face, nose, hat] = body()
  const part = (shapes, to, z) => {
    const m = new T.Mesh(new T.ShapeGeometry(shapes, 10), dark)
    m.position.z = z
    to.add(m)
    return m
  }
  const box = (a, b, c, d) => new T.Shape([[a, b], [c, b], [c, d], [a, d]].map(([x, y]) => new T.Vector2(x, y)))
  const bust = new T.Shape()
  bust.moveTo(-0.07, 1.03)
  bust.bezierCurveTo(-0.2, 1, -0.21, 0.9, -0.21, 0.8)
  bust.lineTo(0.21, 0.8)
  bust.bezierCurveTo(0.21, 0.9, 0.16, 1, 0.06, 1.03)
  bust.closePath()
  part([box(-0.36, -0.2, 0.36, 0), box(-0.42, 0, 0.42, 0.05), box(-0.42, 0.05, -0.36, 0.7), box(0.36, 0.05, 0.42, 0.7), box(-0.46, 0.7, 0.46, 0.77)], g, 0.002)
  part([bust, face, nose, hat], head, 0).position.y = -0.8
  head.position.y = 0.04
  g.add(head)
  parent.add(g)
  let clock = 0
  return {
    g,
    pose(dt, up) {
      clock += dt
      head.scale.set(clock % 2.6 > 1.7 ? -1 : 1, max(0.001, up), 1)
      head.visible = up > 0.01
    },
  }
}

// Any solid prop becomes its own shadow: same shape, pressed flat.
export function shadow(parent, dark, draw, scale) {
  const g = new T.Group(), b = new Batch()
  draw(b)
  b.mesh(g, dark)
  g.scale.set(scale, scale, 0.004)
  parent.add(g)
  return g
}
