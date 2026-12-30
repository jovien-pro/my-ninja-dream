import { mix, clamp, step, bell, abs, sin, cos, sqrt, max, min, PI, TAU, array, add, sub, unit, cross, dot, track, thread, blend, css, dice } from './moule.js'
import { SKIN, LEATHER, METAL, CLOTH } from './matiere.js'
import { body, build, drape, cord, ribbon, foot, hands, creases, crest, BONE, WRIST } from './corps.js'
import { sheet } from './tissu.js'
import { face, ears, REST } from './tete.js'
import { comb } from './cheveux.js'
import * as V from './vestiaire.js'

// Ikue Tamori, bell founder. Night blue under a scorched leather apron, one long
// glove, iron hair turning white from the temples. What she carries: a small bell
// whose clapper is bound, the notebook of names, the hammer she climbs up with and
// brings back down, and a cord with one knot for each year she did not ring.
const NIGHT = 0x273050, DUSK = 0x171b30, SLATE = 0x5b6d8e, LINEN = 0xeadfca, HIDE = 0x80502f, UMBER = 0x4c2e1f, GLOVE = 0x9c6a3e, BRONZE = 0xc08a45, PATINA = 0x5d9a8a, IRON = 0x5a6070, ASH = 0xc9a878, ROPE = 0xd6c39c
// The colour of her daughter: the cord in her hair, the thread that holds the bell.
const LAGOON = 0x3fa294
const SKINTONE = 0xf2cdb3, BURN = 0xd9907c

// A mould that touches up every point on its way: colours by place, one hand out of two.
const through = (m, change) => ({ fine: m.fine, many: (n, least) => m.many(n, least), grid: (rows, cols, make, o) => m.grid(rows, cols, (i, j) => change(make(i, j), i, j, rows, cols), o) })
// Turns of cord round an axis.
const coil = (m, at, axis, r, turns, thick, c, o = {}) => {
  const ax = unit(axis), ex = unit(cross(abs(ax[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], ax)), ey = cross(ax, ex), n = turns * 8
  cord(m, array(n + 1, (i) => { const f = (i / 8) * TAU, R = typeof r === 'function' ? r(i / n) : r; return add(add(add(at, ax, (i / n - 0.5) * turns * thick * 1.9), ex, cos(f) * R), ey, sin(f) * R) }), thick, { n: turns * 13, sides: 6, c, twist: turns * 7, ...o })
}
const patches = (p) => sin(p[1] * 0.061 + 2.1 * sin(p[2] * 0.083)) + sin(p[0] * 0.12 + p[1] * 0.043 + 1.3 * sin(p[2] * 0.05) + 2)
const scarred = (p, base, k = 1) => blend(base, BURN, 0.62 * k * step(0.7, 1.25, patches(p)))

// A bell in thread.
function chimed(g, x, y, r, fill, line, sx = 1) {
  g.save(); g.translate(x, y); g.scale(sx * r, r)
  g.beginPath(); g.moveTo(-0.62, 0); g.quadraticCurveTo(-0.44, -0.3, -0.42, -0.85); g.quadraticCurveTo(-0.4, -1.28, 0, -1.3); g.quadraticCurveTo(0.4, -1.28, 0.42, -0.85); g.quadraticCurveTo(0.44, -0.3, 0.62, 0); g.closePath()
  if (fill !== null) { g.fillStyle = css(fill); g.fill() }
  g.strokeStyle = css(line); g.lineWidth = 0.09; g.lineJoin = 'round'; g.stroke()
  if (fill !== null) for (const k of [-0.24, -0.92]) { g.beginPath(); g.moveTo(-0.44, k); g.lineTo(0.44, k); g.stroke() }
  g.beginPath(); g.arc(0, -1.44, 0.13, 0, TAU); g.stroke()
  g.fillStyle = css(line); g.beginPath(); g.arc(0, 0.12, 0.12, 0, TAU); g.fill()
  g.restore()
}

export const ikue = {
  id: 'ikue', scale: 0.995, head: 1.045, neckZ: 9,
  build: build({ shoulder: 149, hip: 84, neck: 37.5, waist: 0.96, hips: 0.95, bust: 0.72, chest: 0.97, arm: 1.07, leg: 0.95 }),
  // A long face with high bones and hollow cheeks; the lids are heavy and fall a
  // little outwards, the brows are lifted in the middle.
  face: face({ width: .995, jaw: .989, chin: .957, length: .982, cheek: 3.3, eye: { x: 32.7, y: 85.1, w: 38.92, up: 10.85, low: 5.58, tilt: 2.5, peak: .87 }, brow: { y: 107, in: 11.5, out: 57.5, arch: 7.4, tilt: 3.2, thick: 5.4 }, nose: { y: 45.5, out: 13.4, bridge: 1.55, wide: 0.9 }, mouth: { y: 27, w: 18.5, upper: 1.8, lower: 2.3, curl: 3.38, asymmetry: -1.19 } }),
  irisSize: 9.46,
  iris: [0x3a1c0a, 0xa0621e, 0xe9b252, 0xfff0b4],
  look: {
    skin: SKINTONE, blush: 0xe08f7c, shade: 0xc68a74, shadow: 0x9a6a78, lash: 0x2a2230, fold: 0x8f5a50, brow: 0x5e5662, lip: 0xc4776e, seam: 0x74383a, lashes: 0.78, lower: 0.35,
    white: 0xffffff, rim: 0xdda08e, inner: 0xb8545c, throat: 0x4a1a24, teeth: 0xf8f0e6, tongue: 0xd4737a,
    paint(g, { glow, both, stroke, C }) {
      const line = 0xa56b5e, lid = (x) => C.lids(x, REST).lower, top = (x) => C.lids(x, REST).upper
      both(() => {
        // Hollow cheeks, and nights of reading aloud under the eyes.
        glow(48, 44, 13, 25, 0xc68a74, 0.26); glow(31, 72.5, 15, 5, 0x8a6480, 0.3); glow(20, 76, 7, 5, 0x8a6480, 0.2)
        stroke((t) => { const x = mix(C.xi + 3, C.xo - 5, t); return [x, lid(x) - 4.4 - 2.6 * sin(PI * t ** 0.8)] }, (t) => 0.8 * sin(PI * t) ** 0.7, line, 0.55, 20)
        stroke((t) => { const x = mix(C.xi + 9, C.xo + 1, t); return [x, top(min(x, C.xo)) + 6.4 - 3.4 * t] }, (t) => 0.55 * sin(PI * t), line, 0.5, 20)
        // From the nose to the corner of the mouth, a soft valley more than a line.
        const smile = (t) => [mix(11.5, 21.8, t ** 0.6), mix(46.5, 25.5, t)]
        for (const [w, a] of [[5, 0.1], [2.8, 0.12], [0.6, 0.32]]) stroke(smile, (t) => w * sin(PI * mix(0.04, 1, t)) ** 0.8, line, a, 24)
        stroke((t) => [mix(18, 19, t), mix(23, 17, t)], (t) => 0.6 * sin(PI * t), line, 0.28, 10)
        // Laughter was there first.
        for (const [k, l] of [[-1, 9], [0, 12], [1, 8.5]]) stroke((t) => [C.xo + 4.5 + l * t, 82.5 + k * 2.6 + k * 4.4 * t ** 1.3 + 1.2 * t], (t) => 0.62 * sin(PI * t ** 0.7), line, 0.5, 12)
        stroke((t) => [7.2 - 1.2 * t, mix(104, 111, t)], (t) => 0.6 * sin(PI * t), line, 0.4, 10)
      })
      for (const [y, a, b, k] of [[127, -23, 6, 0.42], [128.5, 9, 25, 0.36], [135, -19, 19, 0.4], [143, -11, 13, 0.26]]) stroke((t) => [mix(a, b, t), y + 1.1 * sin(PI * t) + 0.5 * sin(t * 11 + y)], (t) => 0.75 * sin(PI * t), line, k, 26)
      // What the furnace spat over thirty years.
      for (const [x, y, r] of [[-47, 61, 1.4], [-42, 54, 0.9], [-51, 51, 1.1], [-37, 64, 0.7], [38, 119, 1], [25, 13, 0.8]]) { glow(x, y, r * 3, r * 2.8, 0xc36d54, 0.7); glow(x + 0.2, y + 0.3, r, r * 0.8, 0xffe9da, 0.7) }
      stroke((t) => [mix(-35, -31, t), mix(115, 101, t)], (t) => 1.5 * sin(PI * t), SKINTONE, 0.95, 10)
    },
  },
  hair: { root: 0x23242f, tip: 0x6b6e82 },
  poise: { lead: 1, forward: 0.045, width: 0.104 }, feet: 0.102, lively: 0.5,
  stance: { left: { at: [0.262, -0.06, -0.05], pole: [0.6, 0, 0.8] }, right: { at: [0.262, -0.07, -0.04], pole: [0.55, 0, 0.84] } },

  comb(m, H) {
    ears(m, this.face, H, this.look, { size: 0.94, out: 0.36 })
    // The face sheet closes on itself down the middle of the nape: plain skin over the join.
    m.grid(14, 11, (i, j) => {
      const v = i / 10, t = j / 13, a = PI + 0.42 * (2 * v - 1), p = H.base(a, mix(0.004, 0.36, t)), n = unit([p[0], 0, p[2]]), o = 0.9 - 1.5 * (2 * v - 1) ** 4
      return { p: add(p, n, o), c: SKINTONE, kind: SKIN, shade: 0.1 }
    })
    // The plait rests on the chest: the lower it is, the less it follows the head.
    const hs = this.head, laid = through(m, (q) => ({ ...q, more: [q.more?.[0] ?? 0, q.more?.[1] ?? q.shade ?? 1, step(26, -78, q.p[1]), 0] }))
    const white = { root: 0x8d8a96, tip: 0xf6f2ea }, dark = comb(laid, H, this.hair), pale = comb(laid, H, white), { ring } = dark
    const K = ring(-2.62, 50, 17), P = (a, y, o) => ring(a, y, o), grey = comb(laid, H, { root: 0x4b4b5a, tip: 0xc2bfc6 })
    const line = (a) => (a < 0.8 ? 163 + 5 * step(0, 0.3, a) - 16 * step(0.3, 0.8, a) : a < 1.4 ? mix(152, 96, step(0.8, 1.3, a)) : a < 1.62 ? mix(96, 116, step(1.4, 1.58, a)) : a < 2.05 ? mix(116, 52, step(1.66, 2.05, a)) : mix(52, 28, step(2.05, 2.7, a)))
    // White comes in from the temples, strand by strand.
    const salted = comb(through(m, (q, i) => { const a = abs(Math.atan2(q.p[0], q.p[2])), k = clamp(1.2 - 0.6 * a + 0.5 * sin(i * 1.7) * sin(i * 0.53 + 1)); return { ...q, c: blend(q.c, 0xd9d5d2, 0.85 * step(0.4, 0.8, k) * (1 - 0.8 * step(166, 186, q.p[1]))) } }), H, this.hair)
    // Combed from the back of the head: from a knot this low it would never reach the
    // forehead. The light versions keep their rows, or the brow shows through.
    salted.pulled(ring(3.36, 112, 8), line, { lift: m.fine > 0.8 ? 5 : 7, ridges: 1.5, rows: m.fine > 0.8 ? 11 : 19, cols: 84 })
    // Large locks go round the head to the nape: the front ones leave the hairline,
    // the others the parting. The nearer the face, the whiter.
    const big = { thick: 0.24, sides: 7, n: 23, root: 0.08, tip: 3.4, ao: 0.86 }, E = ring(-2.62, 46, 8)
    // Each has a thin strand along its edge, which goes into the knot with it.
    const sweep = (c, pts, o, seed) => {
      const way = [...pts.map((p) => P(...p)), E], side = seed % 2 ? 0.42 : -0.42
      c.lock(way, { ...big, ...o })
      if (m.fine > 0.5) c.lock(way.map((p, i) => { if (!i || i === way.length - 1) return p; const O = unit(sub(p, [0, 112, -4])); return add(add(p, unit(cross(sub(way[i + 1], way[i - 1]), O)), side * o.w * (i > 1 ? 1 : 0.6)), O, i > 1 ? 2.5 : -2) }), { ...big, w: 8, thick: 0.45, n: 18, sides: 4, tip: 2.2, tone: (o.tone || 0) + 0.35 })
    }
    // Her right, the short way.
    sweep(dark, [[0.1, 230, -4], [-0.9, 229, 3], [-1.6, 220, 6], [-2.1, 192, 9], [-2.42, 140, 13], [-2.54, 90, 13]], { w: 52, tone: -0.12 }, 1)
    sweep(dark, [[0.17, 222, -4], [-0.5, 224, 5], [-0.95, 217, 8], [-1.45, 201, 11], [-1.95, 158, 14], [-2.32, 108, 13]], { w: 50, tone: 0.08 }, 2)
    sweep(dark, [[0.19, 211, -4], [-0.36, 213, 7], [-0.72, 206, 11], [-1.1, 191, 13], [-1.56, 154, 15], [-1.98, 112, 14], [-2.34, 76, 13]], { w: 46, tone: -0.05 }, 3)
    sweep(grey, [[0.2, 199, -5], [-0.2, 202, 9], [-0.5, 196, 13], [-0.84, 184, 14], [-1.26, 160, 14], [-1.68, 125, 12], [-2.12, 85, 11]], { w: 42, tone: -0.1 }, 4)
    sweep(pale, [[-0.74, 172, -8], [-0.98, 164, 7], [-1.27, 150, 11], [-1.58, 131, 12], [-1.96, 94, 12], [-2.3, 62, 12]], { w: 28, tone: -0.25 }, 5)
    sweep(pale, [[-0.3, 188, -8], [-0.56, 179, 10], [-0.95, 168, 14], [-1.36, 146, 14], [-1.78, 110, 13], [-2.2, 72, 13]], { w: 34, tone: -0.08 }, 6)
    sweep(pale, [[0.18, 190, -8], [-0.08, 184, 11], [-0.54, 178, 16], [-1.04, 157, 17], [-1.5, 122, 16], [-2.0, 82, 15]], { w: 36, tone: 0.1 }, 7)
    // Her left, over the ear and all the way round.
    sweep(dark, [[0.16, 230, -4], [1.4, 229, 3], [2.2, 220, 6], [2.86, 192, 9], [3.3, 140, 12], [3.52, 90, 12]], { w: 52, tone: 0.06 }, 8)
    sweep(dark, [[0.24, 222, -4], [0.9, 224, 5], [1.38, 216, 8], [1.86, 199, 11], [2.42, 156, 13], [2.96, 108, 13], [3.36, 74, 13]], { w: 50, tone: -0.12 }, 9)
    sweep(dark, [[0.27, 211, -4], [0.78, 212, 7], [1.1, 204, 11], [1.45, 186, 13], [1.88, 146, 14], [2.4, 102, 13], [3.0, 70, 13], [3.4, 56, 12]], { w: 46, tone: 0.1 }, 10)
    sweep(grey, [[0.28, 199, -5], [0.62, 200, 9], [0.88, 193, 13], [1.18, 177, 14], [1.52, 152, 14], [1.96, 115, 12], [2.52, 73, 11], [3.2, 52, 11]], { w: 42, tone: 0.02 }, 11)
    sweep(pale, [[0.8, 171, -8], [1.04, 163, 7], [1.33, 149, 11], [1.64, 129, 12], [2.02, 92, 12], [2.54, 54, 11], [3.16, 40, 11]], { w: 28, tone: -0.25 }, 12)
    sweep(pale, [[0.46, 187, -8], [0.7, 178, 10], [1.07, 165, 14], [1.44, 142, 14], [1.86, 106, 13], [2.36, 66, 12], [2.96, 46, 11]], { w: 34, tone: -0.1 }, 13)
    sweep(pale, [[0.2, 190, -8], [0.42, 184, 11], [0.82, 175, 16], [1.24, 151, 17], [1.66, 116, 15], [2.12, 78, 15], [2.7, 51, 13]], { w: 36, tone: 0.08 }, 14)
    // The scarf catches a swept-back crest. Below its edge two banks of
    // silver hair fan from an off-centre part and turn out past the temples.
    const fly = { n: 21, sides: 7, thick: 0.18, root: 0.26, tip: 2.45, sway: 0.47 }
    const crest = (who, points, w, tone, turn = 0, kids = 1) =>
      who.clump(points.map(([a, y, h]) => P(a, y, h)), { ...fly, w, tone, turn, kids }, 34 + w)
    crest(grey, [[0.21, 160, 12], [-0.08, 167, 28], [-0.54, 152, 30], [-0.97, 122, 28], [-1.4, 104, 22]], 40, 0.17, 0.12)
    crest(pale, [[0.2, 158, 16], [-0.04, 169, 30], [-0.43, 150, 34], [-0.82, 130, 33], [-1.19, 122, 32], [-1.56, 129, 27]], 36, 0.22, -0.21, 2)
    crest(pale, [[0.18, 159, 16], [-0.04, 168, 31], [-0.37, 143, 35], [-0.68, 109, 26], [-0.98, 79, 18]], 21, 0.05, 0.16)
    crest(grey, [[0.18, 157, 16], [0.41, 167, 28], [0.76, 144, 30], [0.94, 108, 25], [0.96, 74, 19], [0.87, 52, 18]], 32, 0.32, 0.09)
    crest(pale, [[0.18, 157, 14], [0.51, 169, 31], [0.86, 145, 32], [1.14, 116, 34], [1.44, 108, 38]], 24, 0.07, 0.34)
    crest(pale, [[0.19, 155, 16], [0.08, 161, 30], [-0.02, 147, 34], [-0.055, 117, 25], [0.035, 98, 15]], 8, 0.14, 0.07, 0)
    // The curls turn out under the scarf before falling along the cheek.
    for (const s of [1, -1]) {
      const X = (x, y, z) => [s * x, y, z], side = s > 0 ? grey : pale
      side.lock([P(s * 0.82, 140, 11), P(s * 1.06, 110, 22), X(79, 73, 52), X(76, 36, 54),
        X(87, 7, 54), X(85, -12, 57), X(67, -23, 64)], { ...fly, w: 17, tip: 2.1, tone: 0.32, sway: 0.9 })
      pale.lock([P(s * 0.86, 141, 13), P(s * 1.08, 114, 22), X(79, 78, 57),
        X(72, 49, 64), X(57, 28, 72)], { ...fly, w: 9, tone: 0.3 })
      pale.lock([P(s * 0.26, 156, 17), P(s * 0.49, 175, 27), P(s * 0.81, 169, 40),
        P(s * 1.03, 147, 44), P(s * 1.21, 116, 41), P(s * 1.13, 94, 23)], { ...fly, w: 5, tone: 0.28 })
    }
    // The plait: one white strand in three, over the right shoulder and down the chest.
    const B = body(this.build), skin = (h, y, o) => { const p = B.at(h, y, o); return [p[0] / hs, (y - 1478) / hs, (p[2] - this.neckZ) / hs] }
    const way = thread([K, [-66, 14, -62], [-86, -17, -28], [-93, -24, 8], skin(-1.02, 1392, 47), skin(-0.86, 1335, 43), skin(-0.72, 1282, 43), skin(-0.66, 1230, 46), skin(-0.64, 1186, 48)])
    const face_ = track([[0, -0.7, 0.1, -1], [0.12, -0.8, 0.5, -0.6], [0.24, -0.35, 1, 0], [0.36, -0.3, 0.8, 0.7], [0.5, -0.4, 0.15, 1], [1, -0.4, 0, 1]])
    const n = 16, knit = (t) => { const o = way.at(t), T = unit(sub(way.at(min(1, t + 0.02)), way.at(max(0, t - 0.02)))), f = face_(t), O = unit(sub(f, T.map((v) => v * dot(f, T)))); return [o, O, unit(cross(T, O))] }
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? 1 : -1, k = 55 * mix(0.8, 1, step(0, 0.2, i / n)) * mix(1, 0.72, step(0.55, 1, i / n)), put = (t, x, z) => { const [o, O, S] = knit(min(1, t)); return add(add(o, S, x * k), O, z * k) }
      const [, O] = knit((i + 1) / n), c = i % 3 === 1 ? pale : dark
      c.lock([put(i / n, s * 0.06, -0.08), put((i + 0.55) / n, s * 0.37, 0.1), put((i + 1.45) / n, s * 0.27, 0.12), put((i + 2.5) / n, -s * 0.2, -0.14)], { w: k * 0.98, thick: 0.52, n: 11, sides: 6, root: 0.5, tip: 2.6, tone: i % 3 === 1 ? 0 : i % 3 ? 0.12 : -0.12, sway: 0.1, out: () => O, ao: 0.62 })
    }
    const [Z, N] = knit(1), tail = (x, l, z) => add(add(Z, [x, -l, 0]), N, z)
    for (const [c, x, w, t] of [[dark, -7, 25, 0], [pale, 6, 22, 0.1], [dark, 1, 20, 0.25]]) c.clump([tail(x * 0.4, -10, 0), tail(x, 16, 4), tail(x * 1.7, 44, 3), tail(x * 1.1, 84 - abs(x) * 2, -3)], { w, thick: 0.6, n: 13, sides: 5, root: 0.55, tip: 2, kids: 2, sway: 0.25, tone: t, out: () => N }, 40 + x)
    const tied = { bone: () => null }
    coil(laid, way.at(0.03), sub(way.at(0.08), way.at(0)), 20, 6, 3.4, LAGOON, tied)
    coil(laid, tail(0, 4, 1), [0, 1, 0.05], 13.5, 5, 3, LAGOON, tied)
    // Its ends, and a bead of bronze from the first casting.
    if (m.fine > 0.5) for (const [x, l, r] of [[-13, 46, 4.6], [10, 58, 3.8]]) {
      cord(laid, [tail(x * 0.5, 0, 14), tail(x * 0.9, 18, 18), tail(x, l, 13)], 2.1, { n: 12, sides: 6, c: LAGOON, twist: 9 })
      V.ball(laid, tail(x, l + r, 13), r, BRONZE)
    }
    // A folded strip of lagoon cloth holds the silver hair away from the casting pit.
    const wrap = [[-18, 12, 0x196460], [-16, 20, PATINA], [-13, 21, LINEN], [-10, 22, LAGOON],
      [-2, 20, 0x207369], [5, 24, LAGOON], [11, 24, PATINA], [14, 22, 0x1d685e], [18, 19, BRONZE], [19, 13, UMBER]]
    const cols = m.many(49, 24)
    m.grid(wrap.length, cols, (i, j) => {
      const a = i * TAU / cols, [w, depth, c] = wrap[j], y = 141 + 40 * cos(a) + 4 * sin(2 * a) + w * 0.92
      const clearance = step(0.78, 0.44, cos(a)) * (7 + 3 * step(-1, -0.48, cos(a)))
      return { p: ring(a, y, depth + clearance + 2 * cos(4 * a + j)), c, kind: CLOTH }
    }, { loop: true })
    const tie = ring(2.22, 108, 19)
    for (const [x, y, z] of [[48, -32, -40], [12, -89, -25]]) {
      ribbon(m, [tie, add(tie, [19, 9, -15]), add(tie, [x, y * 0.48, z]), add(tie, [x + 9, y, z - 7])], 29, { n: 17, c: LAGOON, edge: LINEN, bone: () => null, out: () => [0.6, 0.1, -1], sway: (t) => 0.22 * t })
    }
    // One earring. The other went into the bell.
    const o = H.base(1.6, H.find(this.face.eye.x, this.face.eye.y - 12, 0.3, 0.5)[1]), lobe = [o[0] + 6, o[1] - 21, o[2] - 7]
    if (m.fine > 0.5) cord(m, array(13, (i) => { const f = (i / 12) * TAU; return add(lobe, [1.6 * cos(f), -6 + 8.5 * cos(f), 8.5 * sin(f)]) }), 1.6, { n: 22, sides: 6, c: BRONZE, kind: METAL, close: false })
  },

  // 0 to .24 the robe and its hem, .25 to .33 the sash, .34 to .42 the skirt under
  // it, .62 to .98 the apron, lying on its side: u runs down, v across.
  sheet: (size = 1) => sheet(1024 * size, (g) => {
    const d = dice(58), pale = 0x4d5f8f
    for (let i = 0; i < 48; i++) { g.fillStyle = css(i % 4 ? 0x38446c : pale, 0.75); g.fillRect((i + 0.5) / 48, 0, i % 4 ? 0.0016 : 0.0028, 0.24) }
    // The dyed band rises beneath each bell, with two narrow copper borders.
    g.beginPath()
    for (let i = 0; i <= 144; i++) g.lineTo(i / 144, 0.143 + 0.026 * cos(TAU * i / 16))
    g.lineTo(1, 0.209); g.lineTo(0, 0.209); g.closePath()
    g.fillStyle = css(0x235757); g.fill()
    g.strokeStyle = css(BRONZE); g.lineWidth = 0.006; g.stroke()
    // Rings of sound cross from bell to bell. One bell is only drawn: it gives none.
    const n = 9, at = (i) => (i + 0.5) / n
    g.save(); g.beginPath(); g.rect(0, 0, 1, 0.214); g.clip()
    for (let i = 0; i < n; i++) if (i !== 4) for (const o of [-1, 0, 1]) for (let k = 0; k < 6; k++) { g.strokeStyle = css(k % 2 ? 0x8fb4b0 : 0xb7c3d8, 0.62 - 0.085 * k); g.lineWidth = 0.0019; g.beginPath(); g.ellipse(at(i) + o, 0.196, 0.027 + 0.0125 * k, 0.041 + 0.019 * k, 0, PI, TAU); g.stroke() }
    g.restore()
    g.fillStyle = css(DUSK); g.fillRect(0, 0.2, 1, 0.04)
    for (const [y, h, c] of [[0.2, 0.003, BRONZE], [0.2065, 0.0014, BRONZE], [0.228, 0.004, BRONZE]]) { g.fillStyle = css(c); g.fillRect(0, y, 1, h) }
    for (let i = 0; i < 96; i++) { g.fillStyle = css(0x8fb4b0, 0.9); g.fillRect(i / 96, 0.216, 0.005, 0.0022) }
    for (let i = 0; i < n; i++) chimed(g, at(i), 0.194, 0.043, i === 4 ? null : 0xb07c3c, i === 4 ? 0xb7c3d8 : 0xf0cf8c, 0.66)
    // The sash is woven with strokes, bundled by five: she keeps count.
    g.fillStyle = css(0xb9ab90, 0.8); for (const y of [0.254, 0.323]) g.fillRect(0, y, 1, 0.003)
    for (let i = 0; i < 40; i++) for (let j = 0; j < 2; j++) { const x = (i + j / 2) / 40, y = 0.267 + j * 0.029; g.strokeStyle = css(NIGHT, 0.85); g.lineWidth = 0.0016; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + k * 0.0036, y); g.lineTo(x + k * 0.0036 + d(-0.0006, 0.0006), y + 0.02); g.stroke() } g.beginPath(); g.moveTo(x - 0.003, y + 0.016); g.lineTo(x + 0.014, y + 0.004); g.stroke() }
    // Skirt under the robe.
    g.fillStyle = css(LINEN); g.fillRect(0, 0.398, 1, 0.005); for (let i = 0; i < 70; i++) { g.beginPath(); g.moveTo(i / 70, 0.39); g.lineTo((i + 0.35) / 70, 0.378); g.lineTo((i + 0.7) / 70, 0.39); g.fill() }

    // Leather that has seen thirty years of castings.
    const X = (t) => t, Y = (w) => 0.62 + 0.36 * w
    const stain = (x, y, rx, ry, c, a) => { g.save(); g.translate(X(x), Y(y)); g.scale(rx, ry); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, css(c, a)); r.addColorStop(0.6, css(c, a * 0.6)); r.addColorStop(1, css(c, 0)); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore() }
    g.save(); g.beginPath(); g.rect(0, 0.615, 1, 0.37); g.clip()
    for (const [x, y, rx, ry, c, a] of [[0.16, 0.5, 0.15, 0.12, 0xb98050, 0.5], [0.5, 0.45, 0.2, 0.13, 0xb98050, 0.42], [0.98, 0.5, 0.16, 0.24, 0x2c1a12, 0.75], [0.72, 0.1, 0.24, 0.05, 0x2c1a12, 0.5], [0.72, 0.92, 0.24, 0.05, 0x2c1a12, 0.5], [0.3, 0.5, 0.05, 0.2, 0x2c1a12, 0.4]]) stain(x, y, rx, ry, c, a)
    // Burns: smoke round a dry heart, never a clean edge.
    for (const [x, y, r] of [[0.62, 0.36, 0.03], [0.7, 0.42, 0.016], [0.8, 0.8, 0.034], [0.45, 0.72, 0.02], [0.9, 0.6, 0.024], [0.13, 0.7, 0.014], [0.55, 0.55, 0.012], [0.95, 0.22, 0.03], [0.4, 0.5, 0.011]]) for (const [spread, size_, c, a, n] of [[1.5, 0.8, 0x4a2a1a, 0.13, 14], [0.8, 0.5, 0x2c1810, 0.2, 12], [0.4, 0.3, 0x1a0e0a, 0.3, 8]]) for (let i = 0; i < n; i++) { const f = d(0, TAU), q = d() ** 0.6 * spread * r; g.fillStyle = css(c, a); g.beginPath(); g.ellipse(X(x) + q * cos(f), Y(y) + q * sin(f) * 0.8, size_ * r * d(0.5, 1.1), size_ * r * d(0.4, 0.9), f, 0, TAU); g.fill() }
    // Where the mouth of a hot bell leaned.
    for (const [x, y, r, a0] of [[0.52, 0.34, 0.05, 0.4], [0.865, 0.42, 0.036, 2.6]]) for (let i = 0; i < 26; i++) { const f = a0 + 2.9 * (i / 26); g.strokeStyle = css(0x3a2014, 0.1 + 0.28 * sin((PI * i) / 26)); g.lineWidth = 0.0035 + 0.002 * d(); g.beginPath(); g.arc(X(x), Y(y), r + 0.0008 * d(-1, 1), f, f + 0.16); g.stroke() }
    for (let i = 0; i < 70; i++) { const x = d(0.36, 1), y = d(0.06, 0.94), r = d(0.0008, 0.003); g.fillStyle = css(d() < 0.35 ? 0xd9a55c : 0x2a1710, 0.85); g.beginPath(); g.ellipse(X(x), Y(y), r * d(1, 2.4), r, 0, 0, TAU); g.fill() }
    for (let i = 0; i < 34; i++) { const x = d(0.03, 0.95), y = d(0.08, 0.9), a = d(-0.6, 0.6), l = d(0.01, 0.05); g.strokeStyle = css(d() < 0.5 ? 0xc79a6a : 0x3a2217, 0.5); g.lineWidth = d(0.0008, 0.0018); g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x) + l * cos(a), Y(y) + l * sin(a)); g.stroke() }
    // Half the outline of a bell, in chalk: tomorrow's work.
    g.strokeStyle = css(0xf2ead8, 0.75); g.lineWidth = 0.0024
    g.beginPath(); g.moveTo(0.6, Y(0.84)); g.quadraticCurveTo(0.602, Y(0.7), 0.635, Y(0.69)); g.quadraticCurveTo(0.69, Y(0.685), 0.722, Y(0.61)); g.stroke()
    g.lineWidth = 0.0014; g.beginPath(); g.moveTo(0.585, Y(0.84)); g.lineTo(0.738, Y(0.84)); g.moveTo(0.722, Y(0.865)); g.lineTo(0.722, Y(0.58)); g.stroke()
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0.61 + i * 0.022, Y(0.825)); g.lineTo(0.61 + i * 0.022, Y(0.855)); g.stroke() }
    g.restore()
    const stitch = (x0, y0, x1, y1, c, a = 0.9) => { const l = Math.hypot(x1 - x0, y1 - y0), k = Math.round(l / 0.0125); g.strokeStyle = css(c, a); g.lineWidth = 0.0026; g.lineCap = 'round'; for (let i = 0; i < k; i++) { g.beginPath(); g.moveTo(mix(x0, x1, (i + 0.2) / k), mix(y0, y1, (i + 0.2) / k)); g.lineTo(mix(x0, x1, (i + 0.72) / k), mix(y0, y1, (i + 0.72) / k)); g.stroke() } }
    for (const w of [0.045, 0.955]) stitch(0.012, Y(w), 0.985, Y(w), ROPE)
    stitch(0.012, Y(0.045), 0.012, Y(0.955), ROPE); stitch(0.985, Y(0.045), 0.985, Y(0.955), ROPE)
    // A square of newer hide over the worst of it.
    g.fillStyle = css(0x9a6a3e); g.fillRect(0.76, Y(0.14), 0.08, 0.36 * 0.21); for (const [a, b, c, e] of [[0.764, 0.15, 0.836, 0.15], [0.764, 0.34, 0.836, 0.34], [0.764, 0.15, 0.764, 0.34], [0.836, 0.15, 0.836, 0.34]]) stitch(a, Y(b), c, Y(e), 0xe6d2a4)
  }),

  wear(m, B) {
    const { at, torsoBone } = B, skin = this.look.skin, W = torsoBone([0, 1059, 0])
    // Throat and chest, with the tendons of a thin neck. The shade of the chin goes on.
    const nape = (u, t) => { const y = mix(1296, 1472, t); return at(u * TAU, y, 0.5 - 6.5 * step(1434, 1468, y)) }, shaded = ([, y, z]) => mix(0.1, 1, step(-30, -62, (y - 1478) / this.head + 0.35 * max(0, (z - this.neckZ) / this.head - 20)))
    drape(m, { rows: 21, cols: 36, loop: true, kind: SKIN, depth: 12, at: nape, paint: () => skin, bone: torsoBone, shade: (u, t) => shaded(nape(u, t)), fold: (u, t) => { const h = abs((u > 0.5 ? u - 1 : u) * TAU), y = mix(1296, 1472, t); return 3.6 * bell((y - 1398 - 16 * h) / 8) * step(0.12, 0.35, h) * (1 - step(1, 1.4, h)) + 2.6 * bell((h - mix(0.14, 0.95, clamp((y - 1402) / 66))) / 0.12) * step(1400, 1412, y) * (1 - step(1452, 1470, y)) } })
    const edge = (y) => mix(-74, 57, clamp((y - 1046) / 398) ** 0.86)
    V.crossed(m, B, { c: NIGHT, band: DUSK, pipe: BRONZE, lining: DUSK, from: -74, to: 57, curve: 0.86, out: 12, wide: 29, seed: 9, soft: 0.5, uv: (s, u, t, p) => [(s > 0 ? 1 : 2) + Math.atan2(p[0], p[2]) / TAU, 0.003] })
    // Of the two collars under it, only the bands.
    for (const [inset, c, pipe, out, lie, wide] of [[13, SLATE, blend(SLATE, 0xffffff, 0.4), 9, 3.5, 24], [25, LINEN, 0xffffff, 5, 2.2, 31]]) {
      const high = 1444 + inset * 0.16, steps = 17, rim = (y) => edge(min(y, 1444)) - inset, hL = B.angle(rim(high), high, out), X = [0, 0.1, 0.12, 0.55, 1]
      const run = [...array(steps, (i) => ({ s: 1, y: mix(1240, high, i / (steps - 1)) })), ...array(9, (i) => ({ s: 0, f: (i + 1) / 10 })), ...array(steps, (i) => ({ s: -1, y: mix(high, 1240, i / (steps - 1)) }))]
      m.grid(run.length, X.length, (i, j) => {
        const { s, y, f } = run[j], x = X[i], raise = 1.5 + 2.5 * sin(PI * x), sunk = (y_, right) => lie * (step(1370, 1440, y_) + 0.7 * right)
        let p
        if (s) { const k = step(1385, high, y); p = at(B.angle(s * rim(y), y, out) + s * (wide / (B.ring(y)[0] + out)) * x * (1 - 0.75 * k), y - 24 * x * k + 5 * k * (1 - x), out + raise - sunk(y, s < 0) - (s < 0 ? 3 * step(8, -14, rim(y)) : 0)) }
        else p = at(mix(hL, TAU - hL, f), high - 24 * x + 5 * (1 - x) + 9 * sin(PI * f) * (1 - 0.6 * x), out + raise - 3 * x + 2 * sin(PI * f) - sunk(1440, f) * (1 - sin(PI * f)))
        return { p, c: x < 0.11 ? pipe : c, kind: CLOTH, bone: torsoBone(p), shade: 0.8 + 0.2 * step(0.9, 0.2, x) }
      })
    }

    // Everything below the belt hangs from the same four points, height by height.
    const falls = (name) => (p) => { const w = step(1036, 800, p[1]), k = step(-52, 52, p[0]); return [[BONE.waist, 1 - w], [BONE[name + 'L'], w * k], [BONE[name + 'R'], w * (1 - k)]] }
    const flare = (y) => 86 * clamp((1056 - y) / 740) ** 1.15
    const layer = (name, h0, h1, low, { c, lining, trim, out, deep, seed, uv, calm = 0, rows = 21, cols = 36 }) => {
      const wave = creases(seed, 5), hem = creases(seed + 7, 9)
      drape(m, {
        rows, cols, depth: 8, at: (u, t) => { const y = mix(1052, low(u), t), p = at(mix(h0, h1, u), max(y, 850), out + flare(y)); return [p[0], y, p[2]] },
        fold: (u, t) => { const h = mix(h0, h1, u), quiet = 1 - calm * step(1.15, 0.75, abs(h)); return quiet * ((1.4 + deep * t ** 0.9) * wave(u * 0.96 + 0.02, t) * (0.35 + 0.65 * step(0, 0.08, u) * (1 - step(0.92, 1, u))) + 4 * step(0.35, 1, t) * hem(u, t)) },
        paint: () => c, uv: uv ? (u, t, p) => uv(mix(h0, h1, u), p[1] - low(u)) : undefined, bone: falls(name), lining, trim, inside: false,
      })
    }
    const under = { c: SLATE, lining: blend(SLATE, 0x000000, 0.35), trim: LINEN, out: 3, deep: 12, rows: 13, cols: 26, uv: (h, y) => [h / TAU + 1, 0.403 - min(0.06, y / 800)] }
    layer('skirtF', -1.8, 1.8, () => 246, { ...under, seed: 51, calm: 0.5 })
    layer('skirtB', 1.44, TAU - 1.44, () => 240, { ...under, seed: 52 })
    const robe = { c: NIGHT, lining: DUSK, trim: BRONZE, out: 12, deep: 30, uv: (h, y) => [h / TAU + 1, max(0.003, 0.236 - y / 800)] }
    layer('skirtF', -1.86, 0.3, (u) => 316 + 46 * step(0.7, 1, u), { ...robe, seed: 31, calm: 0.7 })
    layer('skirtF', -0.3, 1.86, (u) => 316 + 46 * step(0.3, 0, u), { ...robe, seed: 32, out: 15, calm: 0.7 })
    layer('skirtB', 1.5, PI + 0.12, () => 300, { ...robe, seed: 33 })
    layer('skirtB', PI - 0.12, TAU - 1.5, () => 300, { ...robe, seed: 34, out: 15 })
    V.belt(m, B, { c: 0xd9ccb0, trim: 0xb9ab90, low: 1056, high: 1140, out: 21, ribs: 0, uv: (u, t) => [u, 0.33 - 0.08 * t] })

    // The apron. Stiff hide, two panels, bound at the edge.
    const top = 1318, foot_ = 432, wide = (y) => (y > 1062 ? mix(0.98, 0.5, step(1062, 1290, y)) : mix(0.98, 0.93, step(1062, 760, y))), buckle = creases(3, 4)
    const hide = (u, y, o = 0) => {
      const h = mix(-1, 1, u) * wide(y), low = y < 1062, k = clamp((1062 - y) / 630), curl = low ? 16 * abs(2 * u - 1) ** 5 * k : 0
      const p = at(h, max(y, 850), low ? 29 + flare(y) + 8 * step(0, 0.2, k) + curl + o : 25 + 5 * bell((y - 1096) / 46) + o)
      return [p[0], y, p[2]]
    }
    const stiff = (u, y) => (y < 1062 ? 9 * buckle(u * 0.9 + 0.05, 1) * step(1050, 700, y) + 2.4 * crest(y * 0.05 + 5 * (u - 0.5) ** 2 * 6) * bell((y - 1000) / 46) : 1.8 * crest(y * 0.075 + 9 * u) * bell((y - 1110) / 38))
    const aside = (u, y) => [clamp((top - y) / (top - foot_), 0.002, 0.998), 0.62 + 0.36 * clamp(u, 0.01, 0.99)], rows_ = [[1066, foot_, 27, 30, falls('skirtF')], [1060, top, 12, 22, torsoBone]]
    // Its lower corners are cut round.
    const cutAt = (u, y1) => (y1 === foot_ ? foot_ + 34 * max(0, abs(2 * u - 1) - 0.78) ** 2 * 20 : top - 9 * (1 - (2 * u - 1) ** 2))
    for (const [y0, y1, rows, cols, bone] of rows_) drape(m, { rows, cols, kind: LEATHER, depth: 7, thick: 4.5, at: (u, t) => hide(u, mix(y0, cutAt(u, y1), t)), fold: (u, t) => stiff(u, mix(y0, cutAt(u, y1), t)), paint: () => HIDE, uv: (u, t, p) => aside(u, p[1]), bone, lining: 0x5d3a24, trim: UMBER, inside: y1 === foot_ })
    const hem = (u) => hide(u, cutAt(u, foot_), 1.5), rim = { c: UMBER, kind: LEATHER, twist: 0, sides: 6, flat: 0.8 }
    cord(m, [...array(12, (i) => hide(0, mix(1046, foot_ + 40, i / 11), 1.5)), ...array(17, (i) => hem(mix(0.015, 0.985, i / 16))), ...array(12, (i) => hide(1, mix(foot_ + 40, 1046, i / 11), 1.5))], 4.6, { ...rim, n: 92, bone: falls('skirtF') })
    cord(m, [...array(7, (i) => hide(0, mix(1080, top - 6, i / 6), 1)), ...array(9, (i) => hide(mix(0.02, 0.98, i / 8), cutAt(mix(0.02, 0.98, i / 8), top), 1)), ...array(7, (i) => hide(1, mix(top - 6, 1080, i / 6), 1))], 4.2, { ...rim, n: 62, bone: torsoBone })
    // Hammered copper corner pieces protect the leather near the mould.
    for (const s of [-1, 1]) {
      const piece = (t, w) => {
        const u = 0.5 + s * (0.48 - w * (0.24 - 0.17 * t))
        const y = cutAt(u, foot_) + 11 + t * (172 - 64 * w)
        return hide(u, y, 7 + stiff(u, y))
      }
      drape(m, { rows: 11, cols: 11, at: (u, t) => piece(t, u), paint: (u, t) => min(u, 1 - u, t, 1 - t) < 0.08 ? BRONZE : UMBER, kind: LEATHER, bone: falls('skirtF') })
      for (const t of [0.22, 0.76]) {
        const p = piece(t, 0.44)
        cord(m, [p, add(p, [s * 4, 0, 6])], 7, { c: BRONZE, kind: METAL, n: 5, sides: 8, bone: falls('skirtF') })
      }
    }
    // Straps over the shoulders, crossed in the back on a ring.
    const O = at(PI, 1262, 40)
    for (const s of [-1, 1]) {
      const from = hide(s > 0 ? 0.93 : 0.07, top - 14, 7)
      ribbon(m, [from, at(s * 0.62, 1362, 26), at(s * 0.86, 1406, 27), at(s * 1.5, 1424, 25), at(s * 2.25, 1410, 23), at(s * 2.72, 1340, 24), add(O, [s * 17, 18, 0])], 40, { n: 34, c: HIDE, edge: BRONZE, kind: LEATHER, bone: torsoBone, bow: 0.05, out: (p) => (p[1] > 1396 ? [p[0] * 0.25, 60, p[2] * 0.8] : [p[0] * 0.35, 0, p[2]]) })
      ribbon(m, [add(O, [s * 17, -18, 0]), at(PI + s * 0.42, 1190, 34), at(PI + s * 0.78, 1086, 34)], 40, { n: 14, c: HIDE, edge: BRONZE, kind: LEATHER, bone: torsoBone, bow: 0.05, out: (p) => [p[0] * 0.35, 0, p[2]] })
      V.ball(m, add(from, [0, 0, 4]), 6, BRONZE)
    }
    cord(m, array(17, (i) => { const f = (i / 16) * TAU; return add(O, [27 * cos(f), 27 * sin(f), -5]) }), 6, { n: 30, sides: 8, c: BRONZE, kind: METAL, bone: torsoBone, close: false })

    // Belt and buckle.
    drape(m, { rows: 7, cols: 48, loop: true, kind: LEATHER, at: (u, t) => at(u * TAU, mix(1040, 1078, t), 38 + 1.5 * sin(PI * t)), fold: () => 0, paint: (u, t) => (abs(t - 0.5) > 0.36 ? blend(UMBER, HIDE, 0.35) : UMBER), bone: torsoBone, lining: 0x2c1a12, trim: 0x2c1a12, depth: 4, inside: false })
    const F = at(0.02, 1059, 44)
    cord(m, array(21, (i) => { const f = (i / 20) * TAU; return add(F, [26 * sin(f), 25 * cos(f), 3 - 0.004 * (26 * sin(f)) ** 2]) }), 4.4, { n: 40, sides: 8, c: BRONZE, kind: METAL, bone: () => W, close: false })
    cord(m, [add(F, [-24, 0, 4]), add(F, [4, 1, 8]), add(F, [27, 0, 6])], 3, { n: 10, sides: 7, c: BRONZE, kind: METAL, bone: () => W })

    for (const s of [1, -1]) {
      const X = s * B.armX, arm = V.forearm(B, s), bone = B.armBone(s)
      V.sleeve(m, B, s, { c: NIGHT, lining: DUSK, cut: [[0, 5, 8], [0.03, 17, 24], [0.1, 28, 37], [0.22, 38, 47], [0.5, 44, 52], [0.8, 44, 52], [1, 40, 46]], to: 1184, fall: 0, deep: 5, rows: 16, cols: 28, uv: (_, u) => [u * 0.42 + (s > 0 ? 0 : 0.5), 0.003] })
      // Rolled high, twice, the lining out.
      const turn = creases(71 + s, 9)
      drape(m, { rows: 17, cols: 26, loop: true, at: (u, t) => { const a = u * TAU, y = mix(1206, 1136, t) + 5 * sin(a + s), v = (t * 2) % 1, r = 9 + 11 * sin(PI * clamp(v * 1.02)) ** 0.55 + 3 * (1 - t) - 5 * step(0.97, 1, t); return arm((a + 0.0001) / TAU, y, r) }, fold: (u, t) => 2.6 * turn(u + 0.07 * t, 2) - 1.2, depth: 5, paint: () => SLATE, bone, lining: DUSK, trim: SLATE, sewn: true, inside: false })
      // Legs, under all that cloth, and gaiters against the splashes.
      const leg = V.calf(B, s), shin = B.legBone(s)
      drape(m, { rows: 13, cols: 18, loop: true, at: (u, t) => leg(u, mix(700, 262, t), 7), fold: (u, t) => 3 * crest(t * 24 + 1.6 * sin(u * TAU)) * step(0.3, 0.8, t), paint: () => DUSK, bone: shin })
      foot(m, B, s, { upper: 0x2f2320, sole: 0x6d4a30, strap: UMBER })
      // A counter of thick hide closes the heel.
      const sole = [[BONE[s > 0 ? 'footL' : 'footR'], 1]]
      drape(m, { rows: 9, cols: 15, kind: LEATHER, depth: 4, at: (u, t) => { const f = PI * mix(-0.12, 1.12, u), y = mix(58 + 48 * max(0, sin(f)) ** 1.4, 16, t), r = 33 + 2.5 * sin(PI * t) - 3 * step(64, 106, y); return [s * B.legX - r * cos(f), y, -30 + 10 * step(58, 106, y) - (r + 3) * max(-0.4, sin(f)) * 0.98] }, fold: () => 0, paint: (u, t) => (t < 0.14 ? HIDE : UMBER), bone: () => sole, lining: 0x2c1a12, trim: UMBER, inside: false })
      const guard = (u, y, o = 0) => { const a = u * TAU, p = leg(u, y, 8 + 7 * step(210, 96, y) + 8 * step(268, 300, y) + o), f = step(150, 62, y); return [p[0], y - 46 * f * max(0, -sin(a)), p[2] + 34 * f * max(0, sin(a)) ** 1.5 - 9 * f * max(0, -sin(a))] }
      drape(m, { rows: 19, cols: 26, loop: true, kind: LEATHER, at: (u, t) => guard(u, mix(302, 74, t)), fold: (u, t) => 2.2 * crest(t * 19 + 1.2 * sin(u * TAU)) * bell((t - 0.62) / 0.2), paint: (u, t) => (t < 0.06 || t > 0.95 ? UMBER : blend(HIDE, UMBER, 0.3 + 0.35 * step(0.5, 1, t))), bone: shin, lining: 0x2c1a12, trim: UMBER, inside: false })
      for (const y of [170]) {
        ribbon(m, array(17, (i) => guard(i / 16, y, 3.5)), 13, { n: 22, c: UMBER, kind: LEATHER, bone: shin, bow: 0.08, out: (p) => [p[0] - s * B.legX, 0, p[2] + 6] })
        if (m.fine > 0.5) V.box(m, guard(s > 0 ? 0.03 : 0.47, y, 8), [[0, 0, 1], [0, 1, 0], [s, 0, 0]], [7, 8, 2.4], 2, { c: BRONZE, kind: METAL, bone: shin })
      }
      if (s < 0) {
        // The bare arm: thirty years of ladles, and their burns.
        drape(m, { rows: 31, cols: 24, loop: true, kind: SKIN, depth: 26, at: (u, t) => arm(u, mix(1180, 812, t), 0), fold: (u, t) => { const y = mix(1180, 812, t), a = u * TAU; return 5.5 * bell((y - 1022) / 48) * (0.55 + 0.45 * cos(a - 2.4)) + 3.5 * bell((y - 1000) / 60) * max(0, -sin(a)) + 2 * bell((y - 1095) / 14) * max(0, -sin(a)) }, paint: (u, t, p) => scarred(p, skin), bone })
        drape(m, { rows: 13, cols: 22, loop: true, at: (u, t) => arm(u, mix(892, 806, t) + 4 * sin(u * TAU), 3.4 + 2.5 * step(836, 810, mix(892, 806, t))), fold: (u, t) => (m.fine > 0.5 ? 2.2 * ((t * 5 + u) % 1) ** 0.6 : 1), depth: 3.2, paint: (u, t) => (abs(((t * 5 + u) % 1) - 0.93) < 0.08 ? 0xbfae8e : LINEN), bone, lining: 0xbfae8e, trim: 0xbfae8e, inside: false })
      } else {
        // The glove: quilted hide to above the elbow, blackened at the hand.
        const shape = (u, y, o = 0) => arm(u, y, 9 + 5 * bell((y - 1010) / 60) + 13 * step(1082, 1152, y) - 2 * step(900, 850, y) + o), soot = (y) => blend(GLOVE, 0x33211a, 0.75 * step(930, 790, y))
        drape(m, { rows: 37, cols: 28, loop: true, kind: LEATHER, depth: 7, thick: 4, inside: false, at: (u, t) => shape(u, mix(1150, 806, t)), fold: (u, t) => (t > 0.1 ? 5 * abs(sin(PI * t * 9)) ** 0.45 * (0.45 + 0.55 * abs(sin(u * PI * 7)) ** 0.5) : 4) * (1 - 0.6 * step(0.9, 1, t)), paint: (u, t) => (t < 0.09 ? UMBER : soot(mix(1150, 806, t))), bone, lining: 0x2c1a12, trim: UMBER })
        for (const y of [1108, 868]) ribbon(m, array(17, (i) => shape(i / 16, y, 7)), 15, { n: 26, c: UMBER, kind: LEATHER, bone, bow: 0.08, out: (p) => [p[0] - X, 0, p[2]] })
        if (m.fine > 0.5) for (const y of [1108, 868]) V.box(m, shape(0.1, y, 10), [unit([-0.5, 0, 0.8]), [0, 1, 0], unit([0.8, 0, 0.5])], [9, 9.5, 2.6], 2, { c: BRONZE, kind: METAL, bone: bone(shape(0.1, y)) })
      }
    }

    // The bell she wears. The thread of her hair keeps its clapper still.
    const C = at(0, 1290, 27), hold = [[BONE.chest, 1]], ring = add(C, [0, 6, 14])
    for (const s of [-1, 1]) cord(m, [at(s * 2.1, 1438, 20), at(s * 1.3, 1438, 24), at(s * 0.7, 1404, 25), at(s * 0.32, 1345, 30), ring], 2.6, { n: 30, sides: 6, c: UMBER, kind: LEATHER, bone: torsoBone, twist: 22 })
    const cup = track([[0, 2, 0], [0.06, 9, -1], [0.16, 14.5, -5], [0.3, 16.5, -14], [0.55, 18, -28], [0.78, 20.5, -40], [0.92, 24, -48], [1, 24.5, -51]]), rows = m.many(17, 6), cols = m.many(24, 8)
    m.grid(rows + 3, cols, (i, j) => {
      const t = min(1, j / (rows - 1)), [r, y] = cup(t), f = (i / cols) * TAU, inner = j - rows + 1, R = inner > 0 ? [21, 16, 1][inner - 1] : r + 0.9 * bell((t - 0.7) / 0.03) + 0.9 * bell((t - 0.32) / 0.03), h = inner > 0 ? [-50, -30, -24][inner - 1] : y
      const green = clamp(0.5 * sin(f * 3 + t * 9) + 0.5 * sin(f * 2 - t * 5) + 0.9 * bell((t - 0.4) / 0.07) + 0.8 * bell((t - 0.62) / 0.05)) * 0.6
      return { p: add(ring, [R * sin(f), h - 6, R * cos(f)]), c: inner > 0 ? 0x2c1d12 : blend(BRONZE, PATINA, green), kind: METAL, bone: hold, shade: inner > 0 ? 0.6 : 1 }
    }, { loop: true })
    cord(m, array(13, (i) => { const f = (i / 12) * TAU; return add(ring, [6 * sin(f), 6 * cos(f) - 1, 0]) }), 2.3, { n: 20, sides: 7, c: BRONZE, kind: METAL, bone: () => hold, close: false })
    const M = add(ring, [0, -58, 0])
    V.ball(m, add(M, [0, -3, 0]), 7.5, BRONZE)
    coil(m, add(M, [0, -2, 0]), [0, 1, 0.12], 7.2, 4, 1.7, LAGOON, { bone: () => hold })
    for (const [x, z] of [[1, 0.25], [0.35, 1]]) cord(m, [add(M, [-23 * x, 9, 23 * z * (z < 1 ? -1 : -1)]), add(M, [-10 * x, -5, -9 * z]), add(M, [10 * x, -5, 9 * z]), add(M, [23 * x, 9, 23 * z])], 1.7, { n: 16, sides: 6, c: LAGOON, bone: () => hold, twist: 12 })
    for (const [x, l] of [[-5, 30], [4, 22]]) cord(m, [add(M, [x * 0.4, -9, 5]), add(M, [x, -9 - l * 0.5, 7]), add(M, [x * 1.5, -9 - l, 5])], 1.6, { n: 9, sides: 6, c: LAGOON, bone: () => hold, twist: 6 })

    // The notebook of every name, buckled at the left hip.
    const book = [[BONE.waist, 0.4], [BONE.chest, 0.45], [BONE.skirtFL, 0.15]], h0 = 0.8, G = add(at(h0, 980, 56), [0, 0, 6]), N = unit([sin(h0 * 1.05), 0, cos(h0 * 1.05)]), A = unit([N[2], 0, -N[0]]), Up = [0, 1, 0], page = (x, y, z) => add(add(add(G, A, x), Up, y), N, z)
    V.box(m, page(1, 0, 0), [A, Up, N], [39, 52, 13], 2, { c: (x, y, z) => blend(0xf0e4c8, 0xb59c74, 0.25 + 0.25 * sin(z * 40)), kind: CLOTH, bone: book })
    for (const z of [-15, 15]) V.box(m, page(-2, 0, z), [A, Up, N], [43, 56, 3], 2.6, { c: (x, y) => (max(abs(x), abs(y)) > 0.84 ? 0x1c2036 : 0x2e3a5c), bone: book })
    V.box(m, page(-43, 0, 0), [A, Up, N], [4, 56, 16], 3.4, { c: 0x1c2036, bone: book })
    if (m.fine > 0.5) {
      for (const [x, z, c, l] of [[-20, 6, LAGOON, 15], [4, -2, 0xb5533c, 11], [16, 3, 0xe7dcc4, 14], [26, -5, 0xd2a24e, 9]]) V.box(m, page(x, 54, z), [A, Up, N], [3.6, l, 0.8], 0.6, { c, kind: CLOTH, bone: book })
      for (const [x, y] of [[-36, 49], [33, 49], [-36, -49], [33, -49]]) V.box(m, page(x, y, 17.6), [A, Up, N], [7, 7, 1.6], 1.4, { c: BRONZE, kind: METAL, bone: book })
    }
    for (const x of [-20, 17]) ribbon(m, [page(x, 84, -6), page(x, 70, 14), page(x, 40, 20.5), page(x, -40, 20.5), page(x, -60, 8), page(x, -58, -14)], 11, { n: 20, c: HIDE, edge: UMBER, kind: LEATHER, bone: () => book, bow: 0.06, out: (p) => add(N, Up, p[1] < 924 ? -1.2 : p[1] > 1050 ? 0.5 : 0) })

    // The hammer in its loop, handle down.
    const side = [[BONE.waist, 0.4], [BONE.chest, 0.47], [BONE.skirtFR, 0.13]], hq = -1.2, J = at(hq, 1092, 62), Q = at(hq - 0.12, 780, 78), D = unit(sub(Q, J)), out = unit([sin(hq), 0, cos(hq)]), cr = unit(cross(D, out))
    cord(m, [add(J, D, -26), add(J, D, 60), add(J, D, 190), add(J, D, 316)], (t) => 8.4 - 2.2 * bell((t - 0.42) / 0.22) + 1.6 * step(0.86, 0.96, t), { n: 24, sides: 10, c: (t) => (t > 0.62 && t < 0.9 ? blend(UMBER, HIDE, (t * 60) % 1) : ASH), kind: LEATHER, bone: () => side })
    const nose = (k) => add(J, cr, k * 1.42)
    cord(m, [nose(-44), nose(-43), nose(-24), nose(-22), nose(22), nose(24), nose(43), nose(44)], (t) => (abs(t - 0.5) > 0.36 ? 25 : abs(t - 0.5) > 0.26 ? 18 : 21), { n: 34, sides: 14, c: (t) => (abs(t - 0.5) > 0.3 && abs(t - 0.5) < 0.38 ? BRONZE : IRON), kind: METAL, bone: () => side })
    ribbon(m, array(11, (i) => { const f = (i / 10) * TAU; return add(add(add(J, D, 46), cr, 15 * cos(f)), out, 15 * sin(f) - 1) }), 24, { n: 22, c: HIDE, edge: UMBER, kind: LEATHER, bone: () => side, bow: 0.05, out: (p) => sub(p, add(J, D, 46)) })

    // Ten knots: every first Thursday of the year, up the stairs and down again.
    const yarn = (y) => hide(0.27 + 0.018 * sin(y * 0.021), y, mix(-2, 9, step(1046, 1022, y))), drop = [1046, 772], tress = falls('skirtF')
    cord(m, array(12, (i) => yarn(mix(...drop, i / 11))), 3, { n: 44, sides: 6, c: ROPE, bone: tress, twist: 40 })
    for (let i = 0; i < 10; i++) { const y = mix(1016, 796, i / 9), o = yarn(y); if (m.fine > 0.5) coil(m, add(o, [0, 0, 0.5]), [0.35, 1, 0.1], 4.2, 2, 2.9, i === 9 ? LAGOON : ROPE, { bone: tress, n: 12, sides: 5 }) }
    for (const x of [-4, 0, 4]) cord(m, [yarn(776), add(yarn(764), [x, 0, 1]), add(yarn(744), [x * 2, 0, 1])], (t) => 2.6 * (1 - 0.6 * t), { n: 6, sides: 5, c: ROPE, bone: tress })

    // Tongs through the back of the belt.
    const R = at(PI, 1066, 56), dir = unit([0.88, 0.47, 0]), nrm = [-dir[1], dir[0], 0], tong = (k, w, z = 0) => add(add(add(R, dir, k), nrm, w), [0, 0, -1], z)
    for (const s of [-1, 1]) cord(m, [tong(206, s * 24), tong(120, s * 21), tong(20, s * 12, s * 2), tong(-62, 0, s * 4), tong(-104, -s * 19, s * 2), tong(-146, -s * 20), tong(-176, -s * 5), tong(-196, -s * 5)], (t) => mix(5.6, 7.4, t), { n: 36, sides: 8, c: (t) => (t < 0.03 ? 0x8a91a3 : t > 0.86 ? 0x7a5a48 : IRON), kind: METAL, bone: () => W })
    V.box(m, tong(-62, 0, 0), [dir, nrm, [0, 0, -1]], [9, 9, 10], 4, { c: BRONZE, kind: METAL, bone: W })
    for (const k of [-18, 62]) ribbon(m, [tong(k, -38, -12), tong(k, -30, 8), tong(k, 0, 13), tong(k, 30, 8), tong(k, 38, -12)], 17, { n: 14, c: UMBER, edge: HIDE, kind: LEATHER, bone: () => W, bow: 0.05, out: () => [0, 0, -1] })

    // Bronze that jumped out of the mould and stayed.
    if (m.fine > 0.5) for (const [u, y, r] of [[0.62, 640, 3.4], [0.655, 628, 2.2], [0.6, 612, 2.4], [0.36, 566, 3], [0.34, 548, 2], [0.72, 520, 2.6], [0.52, 700, 2]]) { const p = hide(u, y, 2 + stiff(u, y)); m.grid(4, 8, (i, j) => { const v = (j / 3) * 1.7, f = (i / 8) * TAU; return { p: add(p, [r * sin(v) * cos(f), 1.2 * r * sin(v) * sin(f), 0.7 * r * cos(v)]), c: BRONZE, kind: METAL, bone: falls('skirtF')(p) } }, { loop: true }) }

    // One hand burnt, the other gloved.
    const hand = (s, o, touch) => hands({ fine: m.fine, many: (n, least) => m.many(n, least), grid: (r, c, make, q) => make(0, 0).p[0] * s > 0 && m.grid(r, c, (i, j) => touch(make(i, j)), q) }, B, o).filter((j) => j.side === s)
    return [
      ...hand(1, { skin: 0x3d2820, nail: 0x3d2820, glove: 0x3d2820, cut: 2, scale: 1.1, curl: 0.42 }, (q) => ({ ...q, kind: LEATHER, c: blend(0x5f3e29, 0x2a1a14, step(815, 730, q.p[1])) })),
      ...hand(-1, { skin, nail: 0xe8ae98, scale: 0.97, curl: 0.34 }, (q) => ({ ...q, c: scarred(add(q.p, [7, 21, 3]), q.c, 1.1) })),
    ]
  },
}
