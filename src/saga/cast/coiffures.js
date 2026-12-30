import { mix, clamp, step, sin, cos, abs, sqrt, PI, TAU, array, add, sub, cross, unit, dice, blend, bell, min, max, dot, hypot } from './moule.js'
import { beards } from './barbes.js'
import { CLOTH, METAL, HAIR } from './matiere.js'
import { cord } from './corps.js'

// Haircuts, beards and hats that fit any head. A cut dresses the skull and the
// back; a fringe is chosen apart. Heights are measured from under the chin.
//   open   nothing falls over it: near 1 a point in the middle and higher at the
//          temples, near 0 a round line
export const hairline = ({ front = 178, temple = 168, nape = 30, open = 0 } = {}) => (a) =>
  (open ? open * (8 * bell((a - 0.46) / 0.3) - 6 * bell(a / 0.2) + 1.2 * sin(a * 23)) * step(1, 0.8, a) - 20 * max(0, 0.7 - open) * step(0.2, 0.8, a) * step(1.25, 0.9, a) : 0) +
  (a < 0.8 ? mix(front, temple, step(0.15, 0.8, a)) : a < 1.4 ? mix(temple, 76, step(0.8, 1.28, a)) : a < 1.62 ? mix(76, 108, step(1.4, 1.58, a)) : a < 2.05 ? mix(108, 54, step(1.62, 2.02, a)) : mix(54, nape, step(2.05, 2.7, a)))

const L = [1, -1]
// Behind the neck and down the back, where the scalp ends.
const down = (ring, a, y, o = 14, over = 0) => {
  if (y > 64) return ring(a, y, o)
  const p = ring(a, 64, o), k = step(64, -60, y), back = step(1.0, 2.2, abs(a))
  return [p[0] * mix(1, 0.86, k) * (1 + 0.004 * over * k), y, mix(p[2], mix(p[2] - 6, -118, back), k) - 18 * step(-60, -190, y) * back - over * step(64, 0, y) * back]
}
const rest = (t) => 0.75 * step(0.55, 1, t)

const locks = {
  // Short, combed with the fingers. `wild` lifts the tips.
  court({ c, line, seed, soft, wild = 1, w = 1 }) {
    const { ring, clump, tousle, pulled } = c, cut = { thick: 0.34, root: 0.14 }
    pulled([-12, 226, -34], line, { lift: 5, ridges: 1.4, tone: -0.12, jag: soft ? 0.03 : 0.06, feather: soft })
    tousle([
      { y0: 104, y1: 34, from: 1.95, to: TAU - 1.95, n: 9, w: 22 * w, lift: 6, out: 5 * wild, up: -10, tone: -0.3 },
      { y0: 158, y1: 82, from: 1.62, to: TAU - 1.62, n: 9, w: 29 * w, lift: 9 + 3 * wild, out: 11 * wild, up: 10 * wild - 17, tone: -0.1 },
      { y0: 206, y1: 138, from: 1.35, to: TAU - 1.35, n: 9, w: 33 * w, lift: 11 + 4 * wild, out: 17 * wild, up: 14 * wild - 14 },
      { y0: 222, y1: 186, from: 0.45, to: TAU - 0.45, n: 10, w: 27 * w, lift: 6 + 4 * wild, out: 7 * wild, up: 9 * wild - 12, tone: 0.2 },
    ], cut, seed)
    for (const s of L) {
      clump([ring(s * 1.05, 196, 7), ring(s * 1.28, 160, 12), ring(s * 1.36, 118, 13), ring(s * 1.3, 78, 11)], { ...cut, w: 29, tone: -0.2 }, seed + s)
      clump([ring(s * 1.3, 190, 8), ring(s * 1.58, 156, 15), ring(s * 1.74, 118, 17), ring(s * 1.8, 88, 14 + 8 * wild)], { ...cut, w: 30 }, seed + 4 + s)
    }
  },
  epis: (o) => locks.court({ ...o, wild: 1.9, w: 0.94 }),
  // Clippers.
  ras: ({ c, line }) => c.pulled([-6, 228, -34], line, { lift: 2.8, ridges: 0.5, tone: -0.25, jag: 0.02, rows: 22, feather: 22 }),
  // A crown of hair round a bare skull.
  couronne({ c, seed }) {
    // Short hair against the skin first, so that the locks have something to leave from.
    const rows = c.m.many(8, 4), cols = c.m.many(48, 14)
    c.m.grid(rows, cols, (i, j) => {
      const t = j / (rows - 1), a = mix(1.5, TAU - 1.5, i / (cols - 1)), side = min(i, cols - 1 - i) / cols, y = mix(147, mix(96, 50, step(0, 0.14, side)), t)
      return { p: c.ring(a, y, 1.5 * step(0, 0.2, t) * step(1, 0.7, t) - 0.9), kind: HAIR, uv: [a * 3.6, t * 0.9], dir: [0, -1, 0], c: blend(c.tint.root, c.tint.tip, 0.3 + 0.06 * sin(a * 37)), more: [0, 0.94, 0, 0] }
    })
    c.tousle([
      { y0: 149, y1: 112, from: 1.56, to: TAU - 1.56, n: 34, w: 15, lift: 1.6, out: 0, up: -4, tone: -0.2, jag: 5 },
      { y0: 141, y1: 90, from: 1.62, to: TAU - 1.62, n: 21, w: 23, lift: 4, out: 2, up: -8, tone: -0.1, jag: 4 },
      { y0: 130, y1: 58, from: 1.75, to: TAU - 1.75, n: 15, w: 29, lift: 6, out: 4, up: -6, tone: 0, jag: 7 },
      { y0: 108, y1: 34, from: 1.95, to: TAU - 1.95, n: 9, w: 24, lift: 6, out: 5, up: -9, tone: -0.2 },
    ], { thick: 0.3, root: 0.04, ao: 0.95 }, seed)
    for (const s of L) for (const a of [1.36, 1.56]) c.clump([c.ring(s * a, 147, 0.5), c.ring(s * (a + 0.08), a > 1.5 ? 134 : 122, 4), c.ring(s * (a + 0.04), a > 1.5 ? 120 : 86, 4)], { w: 21, thick: 0.22, tone: -0.1, root: 0.06, ao: 0.95 }, seed + s)
  },
  chauve() {},
  // To the jaw, turned in at the end.
  carre({ c, line, seed, y = 12, lean = 0, rough = 7 }) {
    const { ring, clump, pulled } = c, d = dice(seed + 3), n = 15
    pulled([0, 226, -26], line, { lift: 9, ridges: 1.5, tone: -0.1, jag: 0.05 })
    for (let i = 0; i < n; i++) {
      const a = mix(1.02, TAU - 1.02, i / (n - 1)), h = a > PI ? a - TAU : a, e = y + lean * sin(h) + d(-rough, rough), o = d(13, 19), turn = down(ring, h, e, 7)
      clump([ring(h * 0.8, 229, 8), ring(h * 0.87, 219, 9), ring(h * 0.92, 204, o * 0.72), ring(h * 0.97, 182, o * 0.86), ring(h, 142, o), down(ring, h, max(84, (168 + e) / 2), o + 3), down(ring, h, e + 26, o + 5), turn], { w: 41 * d(0.9, 1.12), thick: 0.24, n: 22, sides: 7, tip: 3.4, root: 0.12, kids: 2, sway: 0.35, tone: d(-0.22, 0.24) }, seed * 7 + i)
    }
  },
  // Cut alone, without a mirror: one side is longer.
  inegal: (o) => locks.carre({ y: 42, lean: -36, rough: 13, ...o }),
  long({ c, line, seed, y = -190, over = 0 }) {
    const { ring, clump, pulled } = c, d = dice(seed + 5), n = 15
    pulled([0, 226, -26], line, { lift: 9, ridges: 1.6, tone: -0.1, jag: 0.05 })
    for (let i = 0; i < n; i++) {
      const a = mix(1.22, TAU - 1.22, i / (n - 1)), h = a > PI ? a - TAU : a, e = y + 46 * abs(cos(a / 2 + PI / 2)) * -1 + d(-22, 14) + 60 * step(2.2, 1.3, abs(h)), o = d(12, 18), low = over ? mix(max(e, -24 + d(-9, 9)), e, step(1.45, 2.05, abs(h))) : e
      clump([ring(h * 0.8, 229, 8), ring(h * 0.87, 219, 9), ring(h * 0.92, 204, o * 0.72), ring(h * 0.97, 182, o * 0.86), ring(h, 138, o), down(ring, h, 78, o + 2), down(ring, h, 6, o, over), down(ring, h, mix(6, low, 0.45), o, over), down(ring, h, low, o - 4, over)], { w: (abs(h) < 1.3 ? 30 : 42) * d(0.9, 1.12), thick: 0.26, n: 27, sides: 7, tip: 2.6, root: 0.12, kids: 2, sway: 0.7, fall: rest, tone: d(-0.24, 0.24) }, seed * 5 + i)
    }
    for (const s of L) clump([ring(s * 0.95, 150, 9), ring(s * 1.1, 104, 13), ring(s * 1.12, 56, 13), [s * (66 + 0.3 * over), 12, 34 + 0.3 * over], [s * (66 + 0.3 * over), -34, 44 + 0.9 * over], ...(over ? [] : [[s * 63, -92, 54]])], { w: 19, thick: 0.4, n: 21, tip: 2, sway: 0.9, tone: 0.1 }, seed + s)
  },
  // Gathered behind, falling between the shoulders.
  queue({ c, line, seed, soft, knot = [0, 172, -94], len = 230, w = 50, tieC }) {
    const { clump, pulled } = c
    pulled(knot, line, { lift: 6, jag: 0.03, feather: soft })
    knotted(c, knot, 13, tieC)
    const P = (y, z, x = 0) => add(knot, [x, y, z])
    clump([P(-3, 4), P(5, -14), P(4, -32), P(-20, -48), P(-len * 0.42, -48, 4), P(-len * 0.75, -34, 2), P(-len, -40, -5)], { w, thick: 0.6, n: 28, sides: 9, root: 0.62, tip: 2.2, kids: 6, sway: 1 }, seed)
  },
  // Short and high, for those who work with a blade.
  haut({ c, line, seed, tieC }) {
    const { clump, pulled } = c, knot = [0, 212, -50], d = dice(seed)
    pulled(knot, line, { lift: 5.5, jag: 0.03, feather: 15 })
    knotted(c, knot, 12, tieC)
    for (let i = 0; i < 6; i++) { const f = mix(-1.3, 1.3, i / 5) + d(-0.15, 0.15); clump([add(knot, [0, 2, -3]), add(knot, [sin(f) * 14, 22, -16]), add(knot, [sin(f) * 34, 30 + d(-8, 8), -40]), add(knot, [sin(f) * 46, 14 + d(-16, 12), -66])], { w: 21, thick: 0.5, n: 14, root: 0.7, tip: 1.9, kids: 2, sway: 0.6, tone: d(-0.3, 0.3) }, seed + i) }
  },
  chignon({ c, line, soft, knot = [0, 188, -88], r = 33, pin }) {
    c.pulled(knot, line, { lift: 6, jag: 0.02, feather: soft })
    const ax = unit(sub(knot, c.centre)), at = add(knot, ax, r * 0.62)
    c.bun(at, r)
    if (pin !== undefined && !c.round && c.m.fine > 0.5) for (const [x, y, z] of [[88, 27, 7], [74, 49, -4]]) cord(c.m, [add(at, [-x * 0.8, -y * 0.7, z]), add(at, [x, y, -z])], (t) => 2 + 2.6 * step(0.9, 0.97, t), { n: 12, sides: 7, c: pin, kind: METAL, twist: 0 })
  },
  bas: (o) => locks.chignon({ ...o, knot: [0, 106, -104], r: 31 }),
  natte({ c, line, seed, soft, len = 300, tieC, over = 0, knot = [0, 128, -104] }) {
    c.pulled(knot, line, { lift: 6, jag: 0.03, feather: soft })
    plait(c, [knot, add(knot, [0, -34, -24 - 0.3 * over]), add(knot, [0, -110, -26 - 0.65 * over]), add(knot, [4, -len, -40 - 0.65 * over])], 15, 42, seed, tieC)
  },
  // A parting, and the same on each side.
  couettes({ c, line, seed, tieC }) {
    for (const s of L) {
      const knot = [s * 66, 146 + (seed % 4) * 11, -48], P = (x, y, z) => add(knot, [s * x, y, z])
      c.pulled(knot, line, { lift: 6 + 0.3 * s, half: s, over: 8, cols: 58, jag: 0.03 })
      knotted(c, knot, 12, tieC, [s, 0.25, -0.5])
      c.clump([P(-2, -1, 2), P(16, 5, -8), P(37, -11, -13), P(45, -46, -12), P(42, -92, -6), P(26 + seed % 16, -124 - seed % 5 * 16, 2)], { w: 38 + 4 * (seed % 4), thick: 0.62, n: 24, sides: 9, root: 0.62, tip: 2, kids: 5, sway: 1 }, seed + s)
    }
  },
  macarons({ c, line, tieC }) {
    for (const s of L) {
      const knot = [s * 56, 192, -36]
      c.pulled(knot, line, { lift: 7.5 + 0.3 * s, half: s, over: 8, cols: 58, jag: 0.03 })
      c.bun(add(knot, unit([s, 0.75, -0.3]), 17), 27)
      if (tieC !== undefined) knotted(c, add(knot, unit([s, 0.75, -0.3]), 1), 21, tieC, [s, 0.75, -0.3])
    }
  },
  nattes({ c, line, seed, tieC }) {
    for (const s of L) {
      const knot = [s * 66, 84, -48]
      c.pulled(knot, line, { lift: 6 + 0.3 * s, half: s, over: 8, cols: 58, jag: 0.03 })
      c.bun(add(knot, [s, -2, 0]), 11)
      // Short enough to rest on the shoulder instead of going into it.
      plait(c, [knot, add(knot, [s * 13, -34, 4]), add(knot, [s * 16, -64, 10]), add(knot, [s * 15, -94, 17])], 8, 27, seed + s, tieC, [s * 0.6, 0.1, -0.5])
    }
  },
  // Springs, everywhere.
  boucles({ c, line, seed }) {
    const { ring, lock, pulled } = c, d = dice(seed + 9), n = 150, edge = 13
    pulled([0, 226, -30], line, { lift: 6, ridges: 2.4, tone: -0.2, jag: 0.03, feather: 12 })
    // The last ones follow the hairline: nobody is bald in front.
    for (let i = 0; i < n + edge; i++) {
      const a = i < n ? ((i * 2.39996 + PI) % TAU) - PI : mix(-1.16, 1.16, (i - n) / (edge - 1)), y = i < n ? mix(219, 38, (i + 0.5) / n) : line(abs(a)) + 7, front = step(1.3, 0.6, abs(a))
      if (y < line(abs(a)) - 4 + 6 * front) continue
      const from = ring(a, y, 4), out = unit(sub(from, c.centre)), side = [cos(a), 0, -sin(a)], fall = unit(cross(side, out)), r = d(9, 13), q = d(0, TAU), w = d(13, 17), turn = d() < 0.5 ? 1 : -1
      // A ringlet hangs along the head and turns on itself.
      lock(array(10, (k) => { const f = q + turn * k * 0.85, g = r * step(-1, 3, k); return add(add(add(from, side, sin(f) * g), fall, k * (5.2 + 3.2 * front)), out, 4 + g * (0.9 - 0.8 * cos(f)) - 0.6 * k) }), { w, thick: 0.7, n: 18, sides: 6, root: 0.4, tip: 2.2, sway: 0.25, tone: d(-0.22, 0.26) })
    }
  },
}
export function knotted(c, at, r, color, axis = null, fall = 0) {
  if (color === undefined) return
  const ax = unit(axis || sub(at, c.centre)), ex = unit(cross([0, 1, 0.001], ax)), ey = cross(ax, ex)
  for (const k of [-3, 3]) cord(c.m, array(17, (i) => { const f = (i / 16) * TAU; return add(add(add(at, ax, k + 3), ex, cos(f) * r), ey, sin(f) * r) }), 4.4, { n: 30, sides: 6, c: color, twist: 14, close: false, fall })
}
// Three strands seen from outside: lens after lens, left over right. `face`: the side one looks at.
export function plait(c, path, n, w, seed, tieC, face = [0, 0.1, -1]) {
  const { lock, m } = c, along = (t) => { const k = t * (path.length - 1), i = Math.min(path.length - 2, Math.floor(k)); return path[i].map((v, q) => mix(v, path[i + 1][q], k - i)) }
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1, k = w * mix(1, 0.62, i / n), a = along(i / n), b = along(Math.min(1, (i + 2.5) / n)), o = [face[0], 0, face[2]].map((v) => v * k * 0.2)
    lock([add(a, [s * k * 0.1, 0, 0]), add(add(along((i + 0.6) / n), [s * k * 0.36, 0, 0]), o), add(add(along(Math.min(1, (i + 1.5) / n)), [s * k * 0.22, 0, 0]), o), add(b, [-s * k * 0.16, 0, 0])], { w: k, thick: 0.5, n: 11, sides: 6, root: 0.55, tip: 2.6, sway: 0.8 * (i / n), fall: 0.7 * step(0.35, 0.9, i / n), tone: s * 0.12, out: () => face })
  }
  const end = path.at(-1)
  if (tieC !== undefined) knotted(c, add(end, [0, 4, 0]), 9, tieC, [0, 1, 0.1], m.fine ? 0.7 : 0)
  c.clump([end, add(end, [1, -16, -2]), add(end, [-2, -44, 2])], { w: w * 0.62, thick: 0.7, n: 11, tip: 1.8, kids: 3, sway: 1, fall: m.fine ? 0.7 : 0 }, seed)
}

// Comb the fringe in layers. Angles describe the root, arch and split tip
// independently, so strands fan past one another around the parting.
function fringe({ c, seed }, rows, side, tip = 2.45) {
  const d = dice(seed * 71 + 18)
  const offset = d(-0.1, 0.1), crown = d(-2, 4)
  for (const [i, [a, b, e, y, w, h, tone, split = 1]] of rows.entries()) {
    const P = (x, height, lift) => c.ring(side * x, height, lift)
    const start = a + offset, end = e + d(-0.045, 0.045), low = y + d(-4, 3)
    const arch = h + crown, inner = abs(e) < 0.96 ? 0.78 : 1
    c.clump([
      P(start, 210, 7), P(mix(start, b, 0.48), 193 + crown, arch * 0.87),
      P(b * inner, 162, arch), P(mix(b * inner, end, 0.48), mix(162, low, 0.52), arch * 0.84),
      P(end, abs(end) > 0.23 && abs(end) < 0.72 ? max(low, 105) : low, 11),
    ], { w, thick: 0.21, root: 0.48, n: 19, sides: 7, turn: side * 0.19 * (e - a),
      kids: split, sway: 0.36, tip, tone }, seed + 13 * i)
  }
}

const fringes = {
  aucune() {},
  // Broken diagonal with a narrow counter-sweep above the opposite eye.
  epis(o) {
    const s = o.seed % 2 ? 1 : -1
    fringe(o, [
      [-0.12, -0.84, -1.11, 72, 32, 16, -0.18],
      [-0.08, -0.59, -0.82, 105, 39, 18, -0.03],
      [0.12, -0.3, -0.09, 101, 34, 24, 0.13, 2],
      [0.31, 0.82, 1.17, 74, 34, 17, -0.17],
      [0.27, 0.55, 0.89, 107, 33, 22, 0.11],
      [0.2, 0.17, 0.49, 118, 41, 22, -0.07, 2],
      [0.07, -0.08, 0.07, 111, 21, 26, 0.2],
    ], s, 2.15)
  },
  balayee(o) {
    const s = o.seed % 2 ? 1 : -1
    fringe(o, [
      [0.24, -0.69, -1.14, 72, 44, 16, -0.21],
      [0.3, -0.48, -0.86, 97, 44, 21, -0.03, 2],
      [0.31, -0.22, -0.54, 108, 38, 22, 0.12],
      [0.34, 0.91, 1.17, 74, 41, 15, -0.18],
      [0.32, 0.65, 0.81, 118, 23, 16, 0.16],
      [0.3, 0.04, -0.29, 128, 24, 19, -0.06],
    ], s)
  },
  rideau(o) {
    const s = o.seed % 2 ? 1 : -1
    fringe(o, [
      [0.03, -0.81, -1.16, 52, 39, 18, -0.19],
      [0.02, -0.58, -0.94, 86, 40, 21, 0.04, 2],
      [0.01, -0.29, -0.68, 109, 29, 17, 0.16],
      [0.07, 0.79, 1.09, 68, 42, 17, -0.21],
      [0.08, 0.52, 0.78, 99, 36, 19, 0.07, 2],
      [0.06, 0.21, 0.45, 122, 29, 16, 0.12],
    ], s)
  },
  // A full, deliberately uneven row of short panels. A few finer points
  // follow the temples instead of repeating a picket of identical ends.
  droite(o) {
    const s = o.seed % 2 ? 1 : -1
    fringe(o, [
      [-0.5, -0.97, -1.14, 55, 24, 15, -0.14],
      [0.52, 0.98, 1.1, 68, 28, 17, -0.22],
      [-0.42, -0.82, -0.9, 100, 34, 16, -0.07],
      [-0.36, -0.53, -0.62, 115, 36, 19, 0.05],
      [-0.13, -0.23, -0.35, 113, 41, 19, -0.07],
      [0.08, 0.08, 0.02, 107, 38, 21, 0.08],
      [0.3, 0.42, 0.31, 114, 41, 17, -0.1],
      [0.41, 0.75, 0.78, 97, 44, 19, 0.11],
      [0.22, 0.23, 0.19, 110, 14, 24, 0.25, 0],
    ], s, 5.2)
  },
}

export const CUTS = Object.keys(locks), FRINGES = Object.keys(fringes), BEARDS = Object.keys(beards)
// o: cut, fringe, seed, tie (colour of the band), pin, recede (0 to 1), beard
export function coiffe(m, c0, f, o) {
  let c = { ...c0, clump: (points, cut, n) => c0.clump(points, { fray: 0.05, ...cut }, n), tousle: (rows, cut, n) => c0.tousle(rows, { fray: 0.05, ...cut }, n) }
  c.m = c0.m = m
  // Under a hat the hair lies flat: the name of the hat, or the height of its edge.
  if (o.under) {
    const brim = typeof o.under === 'number' ? () => o.under : brims[o.under]
    const within = (a, y) => y > brim(a > PI ? a - TAU : a, o.cut) - 14 && (o.under !== 'bandeau' || y < 184), low = o.under === 'bandeau' ? 2.5 : 6
    c = { ...c, ring: (a, y, lift = 0) => c0.ring(a, y, within(a, y) ? Math.min(lift, low) : lift), tousle: (rows, cut, n) => c0.tousle(rows, { fray: 0.05, ...cut, within }, n) }
    // A bun is not drawn under cloth: it shows as a round, see `fichu`. A tail comes
    // out below the edge.
    if (o.under === 'fichu') c.bun = (at, r) => (c.round = c0.round = { at, r })
  }
  const { cut = 'court', fringe = 'epis', seed = 1, recede = 0 } = o
  const bare = fringe === 'aucune', band = o.under === 'bandeau'
  const line = hairline({
    front: band ? 156 : (cut === 'boucles' ? 178 : bare ? 158 : 165) + 21 * recede,
    temple: band ? 160 : (cut === 'boucles' ? 168 : 148) + 25 * recede,
    nape: o.nape ?? 30,
    open: bare ? (o.open ?? 1) * (0.7 + 0.6 * ((seed * 0.37) % 1)) : 0,
  })
  const all = { c, line, seed, f, tieC: o.tie, pin: o.pin, over: o.over ?? 0,
    soft: !o.under || band ? { aucune: 3, balayee: 2, rideau: 2 }[fringe] ?? 0 : 0, ...o.with }
  // Keep the milliner's clearances, but vary the overall line on bare heads.
  if (!o.under) {
    const d = dice(91 * seed + 17), side = seed % 2 ? -1 : 1
    const high = d() > 0.46
    const shape = {
      court: { wild: d(0.39, 1.49), w: d(0.96, 1.16) },
      carre: { y: d(-26, 34), lean: side * d(0, 27), rough: d(3, 10) },
      long: { y: d(-319, -127) },
      chignon: { r: d(34, 52), knot: high ? [0, 211, -66] : [0, 174, -91] },
      queue: { w: d(42, 72), len: d(180, 328), knot: high ? [0, 211, -68] : [0, 136, -102] },
      natte: { len: d(228, 390), knot: high ? [0, 173, -94] : [0, 96, -109] },
    }[cut]
    if (shape) Object.assign(all, shape, o.with)
  }
  if (o.under === 'fichu' && cut === 'chignon') all.knot = [0, 106, -104]
  if (o.under === 'fichu' && (cut === 'queue' || cut === 'natte')) all.knot = c0.ring(PI, 48, 10), all.len = cut === 'queue' ? 138 : 236
  locks[cut](all)
  if (cut !== 'chauve' && cut !== 'couronne') fringes[cut === 'boucles' ? 'aucune' : fringe](all)
  // Tied hair leaves a lock in front of the ears, where the fringe gives none.
  if (['bas', 'chignon', 'natte', 'nattes', 'queue'].includes(cut) && ['epis', 'rideau'].includes(fringe)) for (const s of L) c.clump([c.ring(s * 0.95, 176, 7), c.ring(s * 1.12, 140, 11), c.ring(s * 1.18, 96, 11), c.ring(s * 1.15, 54, 9)], { w: 19, thick: 0.26, n: 17, root: 0.1, tip: 2, kids: 1, sway: 0.4, tone: -0.1 }, seed + 21 + s)
  // A pulled-back style still has a soft temple and a rim of new growth.
  if (bare && !o.under && !['chauve', 'couronne', 'ras', 'boucles'].includes(cut)) {
    const sign = seed % 2 ? 1 : -1
    for (const s of L) {
      const P = (a, y, h) => c.ring(s * a, y, h)
      c.lock([P(0.73, 172, 5), P(0.87, 154, 11), P(1.09, 125, 10), P(1.22, 94, 6), P(1.18, 74, 4)],
        { w: 24, root: 0.25, thick: 0.18, n: 15, tip: 2, tone: -0.1 })
      c.lock([P(0.04, line(0.04) - 3, 0.4), P(0.33, 176, 6), P(0.72, 194, 8), P(1.48, 202, 5)],
        { w: 24, root: 0.05, n: 15, thick: 0.11, tone: -0.03 })
    }
    const P = (a, y, h) => c.ring(sign * a, y, h)
    c.clump([P(0.26, 194, 5), P(0.54, 175, 13), P(0.74, 144, 14), P(0.78, 119 + 17 * recede, 10)],
      { w: 16, thick: 0.2, n: 14, tip: 2.2, root: 0.28, kids: 1, sway: 0.25 }, seed)
  }
  if (o.beard) beards[o.beard](all)
  if (!o.under || o.under === 'bandeau') finishCut(c, cut, seed, o)
}

// Use a separate stream so a coarser mesh never changes a person's silhouette.
function finishCut({ m, ring, lock, clump }, cut, seed, { trade, tie, pin, under, recede }) {
  const d = dice(59 * seed + 3), hand = d() > 0.5 ? 1 : -1
  if (cut === 'epis' || cut === 'court') {
    if (recede > 0.32) return
    const wild = cut === 'epis', swept = d(0.5, 1.2) * hand, height = wild ? d(37, 68) : d(9, 31)
    // An off-centre quiff, a high crest or the short layered crown.
    if (seed % 3 === 0) {
      for (let i = 0; i < 4; i++) {
        const a = hand * (0.53 - i * 0.28), y = 221 + height * (1 - 0.12 * i)
        clump([ring(a, 190, 5), ring(a * 0.74, 209, 18), [hand * (19 - 8 * i), y - 10, 52 - i * 19], [hand * (64 + i * 4), y, 33 - i * 17], [hand * (102 + i * 3), y - 32, 4 - i * 18]],
          { w: 44, thick: 0.44, n: 17, tip: 1.58, root: 0.42, kids: 2, turn: hand * 0.5, tone: 0.26 - i * 0.1, sway: 0.4 }, seed + 80 + i)
      }
      return
    }
    if (seed % 3 === 1) {
      for (let i = -1; i < 3; i++) {
        const x = 25 * i, y = 235 + height * (1 - 0.21 * i * i)
        clump([ring(i * 0.34, 184, 6), ring(i * 0.31, 214, 21), [x, y - 15, 15], [x + 12 * i, y, -43], [x + 18 * i, y - 16, -109]],
          { w: 41, thick: 0.46, n: 17, tip: 1.37, root: 0.3, kids: 2, turn: 0.24 * i, tone: d(-0.02, 0.26), sway: 0.37 }, seed + 52 + i)
      }
      return
    }
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.38, x = i * 26, peak = height * d(0.62, 1.15)
      const reach = 20 * swept + (wild ? 15 : 8) * i
      clump([ring(a, 195, 3), ring(a * 1.2, 211, 13), [x + 6 * swept, 224 - 6 * i * i + peak * 0.43, 9], [x + reach, 221 - 9 * i * i + peak, d(-46, -16)]],
        { w: d(31, 39), n: 14, tip: 1.45, root: 0.42, kids: 1, turn: a * 0.32, tone: d(-0.15, 0.29), sway: 0.37 }, seed + 47 + i)
    }
    return
  }
  if (under || !['carre', 'long', 'chignon', 'natte', 'nattes', 'queue', 'bas', 'couettes', 'macarons'].includes(cut)) return
  // A soft cheek curl on one side, a tucked temple on the other.
  const length = d(21, 64), s = hand
  lock([ring(s * 0.86, 175, 8), ring(s * 1.07, 131, 18), ring(s * 1.11, 86, 21), [s * 74, length + 12, 49], [s * 64, length - 10, 52]],
    { w: d(12, 20), n: 15, tip: 1.6, tone: 0.24, turn: s * 0.35, sway: 0.49 })
  if (pin == null || tie == null) return
  // Two loops of silk behind the temple of a twin-tail or a high bun.
  if (['couettes', 'macarons'].includes(cut) || (cut === 'chignon' && seed % 2)) {
    for (const sign of cut === 'chignon' ? [s] : L) {
      const centre = cut === 'chignon' ? [sign * 42, 202, -71] : [sign * 72, cut === 'macarons' ? 193 : 146 + (seed % 4) * 11, -33]
      for (const k of [1, -1]) {
        const point = (x, y, z) => add(centre, [sign * x, k * y, z])
        cord(m, [centre, point(13, 23, 3), point(31, 30, 6), point(33, 18, 8), point(18, 7, 9), point(0, 0, 8)], t => 5 + 6 * sin(t * PI), { c: tie, n: 14, sides: 6, kind: CLOTH, flat: 0.53, out: () => [0, 0, 1] })
      }
      cord(m, [centre, add(centre, [0, 0, 18])], 9, { c: pin, n: 7, sides: 8, kind: METAL })
    }
    return
  }
  const leaves = ['fleuriste', 'herboriste', 'hôte'].includes(trade)
  const brooch = leaves || ['musicien', 'élégante', 'tisserand'].includes(trade)
  if (!brooch && seed % 3 !== 0) return
  // Arc of enamel petals or twin comb teeth coloured like the sash.
  const origin = ring(-s * 0.99, 150, 21)
  const point = (x, y, h) => add(origin, [-s * (0.65 * x + 0.76 * h), y, -0.76 * x + 0.65 * h])
  for (const j of [-1, 1]) {
    const y = j * 4
    cord(m, [point(-20, y - 6, -4), point(0, y, 4), point(23, y + 7, -4)], 2.4, { n: 10, sides: 6, kind: METAL, c: j > 0 ? pin : tie })
  }
  if (!brooch) return
  for (const a of [-0.28, 0.44, 1.16, 1.88]) {
    const r = 19 + 6 * cos(2 * a - 1.6), col = leaves ? 0x57ad85 : tie
    m.grid(6, 3, (i, j) => {
      const t = j / 5, w = (i - 1) * 7 * sin(PI * t) ** 0.58
      return { p: point(r * cos(a) * t - w * sin(a), r * sin(a) * t + w * cos(a), 5 + 6 * t - abs(w) * 0.45), c: i === 1 ? blend(col, 0xffe6af, 0.45) : col, kind: CLOTH }
    })
  }
  cord(m, [point(0, -6, 7), point(0, 0, 9), point(0, 6, 7)], 5, { n: 7, sides: 7, kind: METAL, c: pin })
}

// Hair that falls over a band and hides it, from the temples back.
const loose = (cut) => ['carre', 'long', 'inegal'].includes(cut)
const noeud = (m, at, r, c) => cord(m, [add(at, [-r * 0.9, 1, 0]), at, add(at, [r * 0.9, -1, 0])], (t) => r * (0.72 + 0.28 * sin(PI * t)), { n: 9, sides: 8, c, twist: 0.6 })
// What is worn on the head. A hat goes down to its brim, lower behind.
const brims = { bandeau: (a, cut) => (loose(cut) && abs(a) > 1 ? 300 : 118 - 5 * cos(a)), fichu: (a) => mix(170, 64, step(0.5, 2.6, abs(a))), calot: (a) => 152 - 26 * step(0.6, 2.6, abs(a)), paille: () => 181 }
const flat = (m, c, rows, cols, at, o) => m.grid(m.many(rows, 4), m.many(cols, 14) + 1, (i, j) => { const q = m.many(cols, 14), a = (i / q) * TAU - PI, t = j / (m.many(rows, 4) - 1); return { p: at(a, t), kind: CLOTH, ...o(a, t) } })
// Cloth over the skull: round on top (t = 0), along the head down to `low`.
const dome = (c, a, t, { low, top, out }) => {
  const from = max(168, low + 4), k = 0.62
  if (t > k) return c.ring(a, mix(from, low, (t - k) / (1 - k)), out)
  const e = c.ring(a, from, out), z = (c.ring(0, from, 0)[2] + c.ring(PI, from, 0)[2]) / 2, q = (t / k) * PI * 0.5
  return [e[0] * sin(q), from + (top - from) * cos(q), mix(z, e[2], sin(q))]
}
export const hats = {
  // A band of cloth knotted behind.
  bandeau(m, c, { color, cut, fringe, y = 146 }) {
    // As tight as the hair lets it: on the skin of a bald head, over the rest.
    const veil = loose(cut), tied = ['queue', 'natte', 'nattes', 'couettes', 'macarons', 'chignon', 'bas', 'haut'].includes(cut), side = (a) => step(0.8, 1.3, abs(a)), rest = (a) => (cut === 'chauve' ? 2 : cut === 'ras' ? mix(3.5, 5.5, side(a)) : cut === 'couronne' ? mix(2.5, 12, side(a)) : mix(fringe === 'aucune' ? 5 : 11.5, veil ? 1 : tied ? 8 : 14, side(a)))
    flat(m, c, 6, 46, (a, t) => c.ring(a, y - 5 * cos(a) + mix(-13, 13, t), rest(a) + 2.5 * sin(PI * t)), (a, t) => ({ c: color, shade: 0.88 + 0.12 * sin(PI * t) }))
    if (veil) return
    const K = c.ring(PI, y + 5, rest(PI) + 4)
    noeud(m, K, 9, color)
    // A plait or a tail already hangs there.
    if (cut !== 'natte' && cut !== 'queue') for (const s of L) cord(m, [K, add(K, [s * 11, -14, -7]), add(K, [s * 16, -58, -9]), add(K, [s * 22, -104, -3])], 10, { n: 16, sides: 7, c: color, flat: 0.28, twist: 0 })
  },
  // Tied over the hair, two corners behind.
  fichu(m, c, { color, cut, band = color, dark = blend(band, 0x000000, 0.25) }) {
    const { at, r } = c.round || {}, axis = at && unit(sub(at, c.centre)), high = at && dot(sub(at, c.centre), axis) + r * 0.86 + 5
    const over = (p) => {
      if (!at) return p
      const v = sub(p, c.centre), h = dot(v, axis), l = hypot(...sub(v, axis.map((x) => x * h)))
      return h > 0 ? add(p, axis, max(0, high - h) * bell(l / (1.2 * r))) : p
    }
    // Folds pulled back towards the knot.
    const drawn = (a, t) => mix(0.6, 0.5 + 0.5 * sin(t * 30 + 5 * cos(a) + 1), step(0.5, 1.6, abs(a)) * step(0.12, 0.4, t) * (1 - step(0.78, 0.86, t)))
    // Where the hem begins, for `dome` to be so far above the edge: narrow in front.
    const rim = (a) => {
      const low = brims.fichu(a), from = max(168, low + 4), up = mix(13, 32, step(0.5, 2.3, abs(a)))
      return from - low >= up ? 1 - (0.38 * up) / (from - low) : (0.62 * Math.acos((low + up - from) / (247 - from))) / (PI / 2)
    }
    const lie = (a, t, o) => over(dome(c, a, t, { low: brims.fichu(a), top: 247, out: 19 - 8 * step(0.55, 1, t) + 7 * drawn(a, t) + o }))
    flat(m, c, 19, 60, (a, t) => lie(a, t * rim(a), 0), (a, t) => ({ c: color, shade: 0.76 + 0.24 * drawn(a, t * rim(a)) }))
    // Its hem is a band of its own, laid over the rest.
    flat(m, c, 8, 60, (a, t) => lie(a, mix(rim(a) - 0.03, 1, t), 3.4 * step(0, 0.16, t)), (a, t) => ({ c: t > 0.985 ? dark : band, shade: 0.72 + 0.28 * step(0, 0.2, t) * (0.8 + 0.2 * drawn(a, mix(rim(a), 1, t))) }))
    const K = c.ring(PI, 68, 15)
    noeud(m, K, 10, color)
    if (cut !== 'natte' && cut !== 'queue') for (const s of L) cord(m, [K, add(K, [s * 16, -8, -12]), add(K, [s * 26, -40, -14])], (t) => 11 * (1 - 0.5 * t), { n: 12, sides: 7, c: color, flat: 0.35, twist: 0 })
  },
  // Woven straw, wide and shallow.
  paille(m, c, { color, cut, beard, dark = blend(color, 0x000000, 0.3), wide = 196, high = 98, y = 162, band = dark }) {
    const at = (a, t, o = 0) => { const r = wide * t; return [r * sin(a), y + high * (1 - t ** 0.86) + 10 * t * t - o, r * cos(a) - 10] }, plait = (t) => abs(sin(t * PI * 13))
    // Plaits of straw sewn in rings, bound at the edge.
    flat(m, c, 40, 64, (a, t) => at(a, t, -2.2 * plait(t)), (a, t) => ({ c: t > 0.97 ? band : blend(color, dark, 0.12 + 0.12 * sin(a * 64 + t * 80)), shade: 0.68 + 0.32 * plait(t) ** 0.6 }))
    flat(m, c, 7, 46, (a, t) => at(a, 1 - t * 0.75, 4), () => ({ c: dark, shade: 0.7 }))
    // From under the brim to the chin; a full beard hides it.
    const off = cut === 'chauve' || cut === 'couronne' ? 4 : 15
    if (!['barbe', 'longue'].includes(beard)) for (const s of L) cord(m, [c.ring(s * 1.4, 188, off), c.ring(s * 1.38, 138, off), c.ring(s * 1.36, 80, off - 2), [s * 52, 14, 30], [s * 16, -12, 62], [0, -14, 66]], 2.4, { n: 26, sides: 6, c: band, twist: 0 })
  },
  // A soft cap, too big, that leans to the back over a turned up edge.
  calot(m, c, { color, band, edge = blend(color, 0x000000, 0.28) }) {
    const crease = (a, t) => sin(a * 7 + 2 * sin(a * 2) + 5 * t) * bell((t - 0.52) / 0.3)
    flat(m, c, 17, 56, (a, t) => {
      const p = dome(c, a, t, { low: brims.calot(a) + 6, top: 259, out: 20 - 7 * step(0.79, 0.97, t) + 9 * bell((t - 0.66) / 0.24) + 2.6 * crease(a, t) }), k = (1 - t) ** 1.2
      return [p[0] + 7 * k, p[1] - 13 * k * step(0, 0.3, t) * bell((abs(a) - 0.4) / 1.1), p[2] - 17 * k]
    }, (a, t) => ({ c: color, shade: 0.9 + 0.1 * crease(a, t) - 0.22 * step(0.86, 1, t) }))
    flat(m, c, 7, 56, (a, t) => c.ring(a, brims.calot(a) + mix(-11, 17, t) + 1.2 * sin(a * 5), 22 + 9 * sin(PI * mix(0.06, 0.9, t)) ** 0.5), (a, t) => ({ c: edge, shade: 0.86 + 0.14 * sin(a * 58) * sin(PI * t) }))
    cord(m, array(33, (i) => { const a = (i / 32) * TAU - PI; return c.ring(a, brims.calot(a) + 10 + 1.2 * sin(a * 5), 31) }), 1.5, { n: 56, sides: 5, c: band, twist: 0, close: false })
  },
}
// Round glasses on the nose.
export function lunettes(m, H, f, { color, r = 19 }) {
  // From a distance too, a little thicker: they are half of a face.
  const Z = (x, y) => H.surface(x, y) + 9, e = f.eye, y0 = e.y + 1, k = m.fine < 0.5 ? 1.7 : 1
  for (const s of L) {
    cord(m, array(25, (i) => { const a = (i / 24) * TAU, x = e.x + 1 + r * cos(a), y = y0 + r * 0.92 * sin(a); return [s * x, y, Z(e.x, y0) + 1.5 - 0.004 * (x - 10) ** 2] }), 1.35 * k, { n: 36, sides: 6, c: color, kind: METAL, twist: 0, close: false })
    cord(m, [[s * (e.x + r + 1), y0 + 3, Z(e.x, y0) - 4], [s * (72 * (f.width ?? 1) + 3), y0 + 3, 26], [s * (78 * (f.width ?? 1) + 2), y0 - 2, -4]], 1.3 * k, { n: 12, sides: 5, c: color, kind: METAL, twist: 0 })
  }
  cord(m, [[-(e.x - r + 1), y0 + 3, Z(e.x, y0)], [0, y0 + 7, Z(0, y0) + 1], [e.x - r + 1, y0 + 3, Z(e.x, y0)]], 1.3 * k, { n: 10, sides: 5, c: color, kind: METAL, twist: 0 })
}
export const tuft = (tone, k = 0.5) => ({ root: blend(tone, 0x05060c, 0.5), tip: blend(tone, 0xffffff, 0.14 + 0.2 * k * sqrt(clamp(((tone >> 8) & 255) / 255))) })
