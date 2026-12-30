import { mix, clamp, step, bell, abs, sin, cos, sqrt, max, min, floor, PI, TAU, array, add, sub, unit, cross, dot, thread, dice, blend, css } from './moule.js'
import { elder } from './barbes.js'
import { SKIN, METAL, LEATHER, CLOTH } from './matiere.js'
import { build, drape, cord, ribbon, foot, hands, creases, BONE } from './corps.js'
import { sheet } from './tissu.js'
import { face, ears } from './tete.js'
import { comb } from './cheveux.js'
import * as V from './vestiaire.js'

// Genjirô: twenty years at the same gate. A quilted coat the colour of moss, one
// iron plate, and a rope belt where every memory hangs by its own piece of string.
const MOSS = 0x646c49, FERN = 0x929a6c, PINE = 0x2b342a, HEMP = 0xd8b878, STRAW = 0xc7a460, OAT = 0xd9ccab, LINEN = 0xf0e7cf, RUST = 0x9c4c2c, IRON = 0x66706e, HIDE = 0x7a4b2e, DARK = 0x3f2a1e, EARTH = 0x3a372c, BRASS = 0xc99a45, CORAL = 0xe0604a, WOOD = 0x9b6a3c

// Padding: round between the seams, tight on them, tacked like bricks.
const pad = (x) => abs(sin(PI * x)) ** 0.55
const quilt = (k, y) => pad(k) * (0.66 + 0.34 * pad(y / 58 + (floor(k) % 2) * 0.5))

// A real rope: three strands laid together, the mesh turns with them.
function rope(m, path, R, { n = 60, turns = 6, c = HEMP, bone, out = null, close = false, fray = 0 }) {
  const rows = m.many(n, 8), cols = 6, lay = m.fine > 0.5 ? turns * clamp(m.fine * 1.15) : 0
  let side = null
  m.grid(rows, cols, (i, j) => {
    const t = j / (rows - 1), o = path(t), T = unit(sub(path(min(1, t + 0.008)), path(max(0, t - 0.008))))
    if (!i) { const up = out ? out(o, t) : side || (abs(T[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0]); side = unit(sub(up, T.map((v) => v * dot(up, T)))) }
    const O = side, S = unit(cross(T, O)), a = (i / cols) * TAU, crest = lay ? (i % 2 ? 0 : 1) : 0.8, f = a + t * lay * TAU
    const r = R * (0.77 + 0.25 * crest) * (close ? sqrt(max(0.001, 1 - max(0, abs(t - 0.5) * 2 - 0.95) / 0.05)) : 1) * (1 + fray * step(0.86, 1, t))
    const p = add(add(o, O, cos(f) * r), S, sin(f) * r)
    return { p, c: blend(c, i % 2 ? 0x8a6630 : 0xfff0c8, i % 2 ? 0.5 : 0.2), kind: CLOTH, shade: 0.55 + 0.45 * crest, bone: bone(p, t), dir: T }
  }, { loop: true })
}

// Leather with iron splints: the same work on the arms and on the shins. Points
// go in pairs where a colour stops, so that iron stays iron.
const SLAT = [0, 0.1, 0.13, 0.5, 0.87, 0.9], LONG = [0, 0.07, 0.075, 0.13, 0.16, 0.165, 0.5, 0.835, 0.84, 0.87, 0.925, 0.93, 1]
function splints(m, limb, y0, y1, { out, count = 7, bone, rim = 0 }) {
  const sharp = m.fine > 0.5, U = (u) => { const k = min(count - 1e-6, u * count), x = (k % 1) * 6; return sharp ? floor(k) + mix(SLAT[floor(x)], SLAT[floor(x) + 1] ?? 1, x % 1) : k }, W = (t) => { const x = t * 12, i = min(11, floor(x)); return mix(LONG[i], LONG[i + 1], x - i) }
  const plate = (u, t) => { const x = U(u) % 1, y = W(t); return x > 0.115 && x < 0.885 && y > 0.145 && y < 0.855 }
  drape(m, {
    rows: sharp ? 13 / m.fine : 13, cols: sharp ? (count * 6) / m.fine : 20, loop: true, kind: LEATHER, bone, depth: 6, lining: DARK, trim: DARK, inside: false,
    at: (u, t) => limb(U(u) / count, mix(y0, y1, W(t)), out + (W(t) < 0.074 || W(t) > 0.926 ? 2.6 : 0) + rim * step(0.12, 0, W(t))), fold: (u, t) => (plate(u, t) ? 3.6 : 0),
    paint: (u, t) => { const y = W(t); return plate(u, t) ? blend(IRON, RUST, 0.2 * step(0.24, 0.34, abs(y - 0.5)) * (0.5 + 0.5 * sin(floor(U(u)) * 2.6))) : y < 0.074 || y > 0.926 ? DARK : HIDE },
  })
}
const strapped = (m, limb, y, o, w, bone) => ribbon(m, array(17, (i) => limb(i / 16, y, o)), w, { n: 15, c: DARK, edge: blend(DARK, 0x000000, 0.35), kind: LEATHER, bone, bow: 0.05, out: (p) => { const a = limb(0, y, 0), b = limb(0.5, y, 0); return [p[0] - (a[0] + b[0]) / 2, 0, p[2]] } })

export const genjiro = {
  id: 'genjiro', scale: 1.005, head: 1.03, neckZ: 13,
  build: build({ shoulder: 186, hip: 100, neck: 56, waist: 1.27, hips: 1.12, bust: 0, chest: 1.19, arm: 1.38, leg: 1.28, belly: 0.5, back: 0.42 }),
  // A square, heavy head: low brow, small eyes far back, a nose broken once.
  face: face({ width: 1.15, jaw: 1.24, chin: 1.18, length: 0.93, cheek: 5.2, eye: { x: 35, y: 82, w: 32, up: 7.7, low: 3.5, tilt: 1.5, peak: 0.94 }, brow: { y: 98.5, in: 8, out: 58, arch: 3.4, tilt: -1.2, thick: 7 }, nose: { y: 43.5, out: 17.8, bridge: 1.94, wide: 1.64 }, mouth: { y: 25.5, w: 18.5, upper: 0.7, lower: 1.4, curl: 0.6 } }),
  irisSize: 9.8,
  iris: [0x2a2d30, 0x747d82, 0xb4bcbe, 0xf4f8f8],
  look: {
    skin: 0xc69570, blush: 0xba7054, shade: 0xa8735a, shadow: 0x9a6850, lash: 0x2b2220, fold: 0x6b3a28, brow: 0xe6e1d4, lip: 0xa8644c, seam: 0x552a20, lashes: 0.3, lower: 0, age: 0.95, stubble: 0xb7a595,
    white: 0xf6f1ea, rim: 0xb8744e, inner: 0xa84c4a, throat: 0x451a1c, teeth: 0xeee2cc, tongue: 0xc46a64,
    paint(g, { stroke, glow, both }) {
      const line = 0x7a452e, pale = 0xe9b48e
      // Twenty years of wind on the cheeks and on the nose.
      both(() => { glow(44, 62, 20, 12, 0xb2543a, 0.22); glow(30, 118, 26, 12, 0x9c5f40, 0.12) })
      glow(0, 50, 12, 9, 0xb2543a, 0.2)
      // The nose: its sides, its wings, and the bend it kept from a door.
      both(() => {
        glow(10.5, 62, 5, 22, 0x8a5238, 0.34); glow(13, 48, 5, 7, 0x8a4c34, 0.42)
        stroke((t) => [mix(10, 14.6, sin(PI * t) ** 0.7), mix(39.5, 53, t)], (t) => 1.05 * sin(PI * mix(0.05, 0.9, t)), line, 0.7, 16)
        glow(8, 94, 7, 8, 0x8a5238, 0.3)
      })
      glow(1.5, 66, 4, 6, 0xf0c09a, 0.4)
      for (const [x, y, r] of [[-52, 88, 1.7], [-47, 94, 1.1], [57, 84, 1.4], [-24, 137, 1.8], [-31, 131, 1.1], [14, 146, 1.4], [40, 128, 1.2]]) glow(x, y, r, r * 0.8, 0x8a4e32, 0.6)
      both(() => {
        for (const [k, l] of [[-1.6, 10], [-0.6, 15], [0.5, 16], [1.6, 11]]) stroke((t) => [52 + l * t, 82 + k * (3.4 + 5.5 * t) - 2 * t * t], (t) => 0.95 * sin(PI * mix(0.16, 1, t)), line, 0.75, 12)
        stroke((t) => [mix(21, 47, t), 72.5 - 4.4 * sin(PI * t ** 0.8)], (t) => 1.05 * sin(PI * t), line, 0.62, 18)
        stroke((t) => [mix(25, 42, t), 67.5 - 3 * sin(PI * t)], (t) => 0.7 * sin(PI * t), line, 0.42, 14)
        stroke((t) => [mix(50, 58, t ** 1.4), mix(66, 40, t)], (t) => 0.8 * sin(PI * t), line, 0.4, 14)
        // Lids that have grown heavy.
        stroke((t) => [mix(19, 53, t), 91.6 + 2.6 * sin(PI * t) - 5 * step(0.7, 1, t)], (t) => 1.2 * sin(PI * mix(0.05, 0.95, t)), line, 0.7, 20)
      })
      for (const [y, a, b, w] of [[119, -40, 17, 1.15], [129, -44, 19, 1.3], [141, -30, 15, 0.9]]) stroke((t) => [mix(a, b, t), y + 2.2 * sin(PI * t) + 0.9 * sin(t * 13 + y)], (t) => w * sin(PI * t) ** 0.8, line, 0.62, 26)
      stroke((t) => [mix(27, 47, t), 122 - 3 * t + 0.6 * sin(t * 8)], (t) => 1.05 * sin(PI * t), line, 0.55, 14)
      stroke((t) => [mix(-8, 9, t), 89 - 1.2 * sin(PI * t)], (t) => 0.9 * sin(PI * t), line, 0.6, 12)
      // The scar: from the forehead to the cheek. It spared the eye.
      const cut = (a, b, w) => {
        const at = (t) => [mix(a[0], b[0], t) + 1.1 * sin(t * 5), mix(a[1], b[1], t)]
        stroke(at, (t) => (w + 3) * sin(PI * mix(0.04, 0.97, t)) ** 0.6, 0x8c362b, 0.8, 26)
        stroke(at, (t) => w * sin(PI * mix(0.04, 0.97, t)) ** 0.6, pale, 0.95, 26)
        for (const t of [0.22, 0.42, 0.62, 0.8]) { const [x, y] = at(t); stroke((k) => [mix(x - 3.4, x + 3.4, k), y + mix(-0.9, 0.9, k)], (k) => 0.75 * sin(PI * k), 0xa65c42, 0.7, 8) }
      }
      cut([18, 152], [33.5, 94], 3.55)
      cut([39, 70], [51, 36], 3.2)
    },
  },
  hair: { root: 0x8d8b82, tip: 0xfbf7ec },
  poise: { lead: -1, forward: 0.09, width: 0.135 }, feet: 0.135, lively: 0.45, curl: 1.15,
  stance: { left: { at: [0.305, -0.06, -0.05], pole: [0.75, 0, 0.66] }, right: { at: [0.315, -0.07, -0.03], pole: [0.75, 0, 0.66] } },
  comb(m, H) {
    ears(m, this.face, H, this.look, { size: 1.16 })
    const c = comb(m, H, this.hair), { ring, clump, lock } = c, knot = [0, 186, -88], ax = unit(sub(knot, c.centre)), d = dice(17)
    // The forehead has won on both sides; a point resists in the middle.
    const line = (a) => (a < 0.5 ? mix(199, 213, step(0.05, 0.45, a)) : a < 0.95 ? mix(213, 178, step(0.55, 0.95, a)) : a < 1.4 ? mix(178, 74, step(0.95, 1.28, a)) : a < 1.62 ? mix(74, 110, step(1.4, 1.58, a)) : a < 2.05 ? mix(110, 54, step(1.62, 2.02, a)) : mix(54, 9, step(2.05, 2.7, a)))
    c.pulled(knot, line, { lift: 6, rows: 10, cols: 66, ridges: 2.7, jag: 0.02, feather: 17, tone: 0.12 })
    // Broad strands combed back over the skull give it relief.
    for (const s of [1, -1]) {
      const to = (p, k, o) => c.toward(unit(add(unit(sub(p, c.centre)).map((v) => v * (1 - k)), ax, k)), o)[0]
      const back = (list, w, tone) => lock([...list, to(list[2], 0.62, 8.6), to(list[2], 0.95, 8)], { w, tone, thick: 0.15, n: 13, sides: 6, root: 0.1, tip: 5, ao: 0.97 })
      back([ring(s * 0.1, 203, 4), ring(s * 0.3, 222, 6.2), ring(s * 1.3, 229, 7)], 17, 0.3)
      back([ring(s * 0.62, 207, 4), ring(s * 0.95, 214, 6.4), ring(s * 1.7, 215, 7.6)], 20, 0)
      back([ring(s * 0.98, 172, 4), ring(s * 1.24, 186, 6.6), ring(s * 1.9, 194, 8.2)], 21, 0.28)
      back([ring(s * 1.16, 122, 4), ring(s * 1.42, 146, 6.8), ring(s * 2.05, 172, 8.2)], 23, 0.05)
      back([ring(s * 1.68, 110, 4), ring(s * 1.94, 136, 6.8), ring(s * 2.4, 165, 8.2)], 23, 0.25)
      back([ring(s * 2.0, 60, 4), ring(s * 2.18, 96, 6.8), ring(s * 2.5, 146, 8.2)], 24, -0.05)
      back([ring(s * 2.44, 24, 4), ring(s * 2.58, 68, 6.8), ring(s * 2.8, 138, 8.2)], 25, 0.2)
      // What the string did not catch, on the nape.
      for (const [a, y, w, len] of [[2.1, 48, 8, 34], [2.3, 30, 10, 40], [2.55, 20, 9, 30], [2.78, 12, 11, 42], [3.0, 11, 9, 32]]) lock([ring(s * a, y + 24, 6), ring(s * a, y + 4, 7.5), add(ring(s * a, y - 4, 6), [s * 2, -len * 0.5, 3]), add(ring(s * (a - 0.05), y - 4, 5), [s * 5, -len, 1])], { w, thick: 0.4, root: 0.15, sway: 0.3, n: 9, sides: 5, tip: 1.5, tone: 0.1 })
    }
    // A knot tied before dawn, without a mirror, on a wooden peg from the gate.
    const heart = add(knot, ax, 17), ex = [1, 0, 0], ey = cross(ax, ex)
    c.bun(heart, 27, { twist: 1.7, strands: 4, squash: 0.92 })
    rope(m, (t) => add(add(add(knot, ax, 1 + 4 * t), ex, 20 * cos(t * TAU * 2)), ey, 20 * sin(t * TAU * 2)), 3.6, { n: 64, turns: 10, bone: () => null })
    cord(m, [add(heart, [-43, -9, 3]), add(heart, [0, 2, 0]), add(heart, [44, 14, -3])], (t) => 3.6 + 1.6 * step(0.8, 0.95, t), { n: 12, sides: 8, c: WOOD, kind: LEATHER, close: true })
    for (const [f, y, z, w] of [[-0.9, 26, -22, 13], [-0.25, 38, -16, 16], [0.45, 33, -24, 15], [1.05, 20, -20, 12]]) clump([add(heart, [f * 7, 14, -5]), add(heart, [f * 17, 28, -13]), add(heart, [f * 30, y, z - 14]), add(heart, [f * 38, y - 18, z - 26])], { w, thick: 0.45, n: 11, tip: 1.7, kids: 1, sway: 0.4, tone: d(-0.1, 0.3) }, 60 + round10(f))

    elder(m, H, c, this.face)
  },
  // 0 to .3 the hem, .32 to .5 the sleeves, .6 to 1 the coat: back on the left half, front on the right.
  sheet: (size = 1) => sheet(1024 * size, (g) => {
    const d = dice(29), bar = (c, x, y, w, h) => { g.fillStyle = css(c); g.fillRect(x, y, w, h) }
    const run = (y, n, long, h, x0 = 0, x1 = 1) => { for (let i = 0; i < n; i++) g.fillRect(mix(x0, x1, (i + 0.5 * (1 - long)) / n), y - h / 2, ((x1 - x0) * long) / n, h) }
    // Hem: a dark band, crosses in running stitch, and above it the notches.
    bar(PINE, 0, 0.246, 1, 0.044)
    g.fillStyle = css(HEMP)
    for (const y of [0.2405, 0.2505, 0.2845]) run(y, 96, 0.6, 0.0022)
    g.strokeStyle = css(HEMP); g.lineWidth = 0.0022; g.lineCap = 'round'
    for (let i = 0; i < 48; i++) { const x = (i + 0.5) / 48; for (const [a, b] of [[-1, -1], [1, -1]]) { g.beginPath(); g.moveTo(x + a * 0.0075, 0.2675 + b * 0.0105); g.lineTo(x + a * 0.0022, 0.2675 + b * 0.003); g.moveTo(x - a * 0.0022, 0.2675 - b * 0.003); g.lineTo(x - a * 0.0075, 0.2675 - b * 0.0105); g.stroke() } }
    // One notch for every team that went out, by fours. One is lower than the rest.
    for (let i = 0; i < 44; i++) {
      const q = i % 4, x = (floor(i / 4) + 0.24 + q * 0.17) / 11, tall = 0.034 + 0.016 * d(), low = i === 37 || i === 5
      g.strokeStyle = css(low ? CORAL : i % 7 === 3 ? FERN : HEMP); g.lineWidth = 0.0036
      g.beginPath(); g.moveTo(x, 0.232); g.lineTo(x + 0.0012, 0.232 - (low ? 0.017 : tall)); g.stroke()
      
    }
    // Sleeves: a plain weave, striped by hand.
    for (const [x, w] of [[0.05, 0.012], [0.075, 0.004], [0.3, 0.012], [0.325, 0.004], [0.55, 0.012], [0.575, 0.004], [0.8, 0.012], [0.825, 0.004]]) { g.fillStyle = css(FERN, 0.55); g.fillRect(x, 0.32, w, 0.18) }
    g.fillStyle = css(RUST, 0.8); g.fillRect(0, 0.476, 1, 0.005)
    // The back: the gate, both leaves open, and the moon that comes in.
    g.save(); g.translate(0.25, 0.79); g.scale(0.7, 0.593)
    const beam = (pts, c) => { g.fillStyle = css(c); g.beginPath(); for (const [x, y] of pts) g.lineTo(x, y); g.closePath(); g.fill() }, moon = 0xeadcae, deep = blend(PINE, MOSS, 0.45)
    g.fillStyle = css(moon, 0.16); g.beginPath(); g.arc(0.014, -0.012, 0.092, 0, TAU); g.fill()
    g.fillStyle = css(moon); g.beginPath(); g.arc(0.014, -0.012, 0.068, 0, TAU); g.fill()
    g.fillStyle = css(MOSS); for (const [y, w, x] of [[-0.03, 0.07, -0.026], [0.006, 0.088, 0.05]]) { g.beginPath(); g.ellipse(x, y, w / 2, 0.0045, 0, 0, TAU); g.fill() }
    beam([[-0.13, 0.135], [-0.13, 0.062], [-0.082, 0.038], [-0.03, 0.058], [0.022, 0.03], [0.074, 0.05], [0.13, 0.034], [0.13, 0.135]], deep)
    beam([[-0.05, 0.135], [0.05, 0.135], [0.026, 0.094], [0.036, 0.072], [0.03, 0.056], [0.024, 0.056], [0.024, 0.072], [0.004, 0.094]], HEMP)
    for (const s of [1, -1]) {
      beam([[s * 0.143, 0.142], [s * 0.182, 0.142], [s * 0.172, -0.1], [s * 0.139, -0.1]], PINE)
      beam([[s * 0.139, 0.135], [s * 0.139, -0.072], [s * 0.098, -0.056], [s * 0.098, 0.15]], WOOD)
      g.strokeStyle = css(PINE); g.lineWidth = 0.003; g.beginPath(); g.moveTo(s * 0.1185, 0.142); g.lineTo(s * 0.1185, -0.063); g.stroke()
      g.strokeStyle = css(HEMP); g.lineWidth = 0.006; for (const y of [-0.026, 0.094]) { g.beginPath(); g.moveTo(s * 0.137, y - 0.003); g.lineTo(s * 0.1, y + 0.009); g.stroke() }
    }
    beam([[-0.2, -0.1], [0.2, -0.1], [0.196, -0.126], [-0.196, -0.126]], PINE)
    beam([[-0.25, -0.132], [-0.196, -0.176], [0.196, -0.176], [0.25, -0.132]], RUST)
    beam([[-0.196, -0.168], [-0.196, -0.18], [0.196, -0.18], [0.196, -0.168]], PINE)
    g.strokeStyle = css(PINE, 0.55); g.lineWidth = 0.003; for (let i = -7; i < 8; i++) { g.beginPath(); g.moveTo(i * 0.0262, -0.168); g.lineTo(i * 0.0322, -0.134); g.stroke() }
    g.fillStyle = css(HEMP); run(-0.113, 24, 0.55, 0.0032, -0.19, 0.19); run(0.158, 30, 0.55, 0.0035, -0.225, 0.225)
    g.restore()
    // .505 to .595: the plate and what hit it, then the face of the tally.
    for (const [x, y, w, h, c, a] of [[0.05, 0.588, 0.13, 0.012, RUST, 0.55], [0.3, 0.59, 0.09, 0.01, RUST, 0.6], [0.52, 0.588, 0.16, 0.013, RUST, 0.5], [0.7, 0.59, 0.08, 0.012, RUST, 0.6], [0.2, 0.55, 0.07, 0.014, 0x54786a, 0.4], [0.58, 0.56, 0.08, 0.018, 0x54786a, 0.45]]) { const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, css(c, a)); r.addColorStop(1, css(c, 0)); g.save(); g.translate(x, y); g.scale(w / 2, h); g.fillStyle = r; g.fillRect(-1, -1, 2, y + h > 0.596 ? (0.596 - y) / h + 1 : 2); g.restore() }
    g.lineCap = 'round'
    for (const [x, y, a, b, w] of [[0.24, 0.535, 0.05, 0.022, 0.0026], [0.255, 0.54, 0.035, 0.016, 0.0016], [0.47, 0.548, 0.03, -0.02, 0.0022], [0.5, 0.56, 0.045, -0.024, 0.0018], [0.13, 0.565, 0.03, 0.012, 0.0014]]) { g.strokeStyle = css(0xd5ddd6, 0.85); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + a, y + b); g.stroke() }
    bar(WOOD, 0.82, 0.503, 0.18, 0.094)
    g.fillStyle = css(DARK, 0.35); for (let i = 0; i < 9; i++) g.fillRect(0.822 + i * 0.02 + d(0, 0.008), 0.503, 0.003, 0.094)
    g.strokeStyle = css(0x2a190f); g.lineWidth = 0.0055; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(0.85, 0.522 + i * 0.0105); g.lineTo(i === 5 ? 0.89 : 0.955 + d(-0.012, 0.01), 0.52 + i * 0.0105); g.stroke() }
    // Yoke: three rows of white thread over the shoulders, front and back.
    g.fillStyle = css(LINEN, 0.85)
    for (const y of [0.655, 0.667]) run(y, 110, 0.55, 0.0026)
    // A patch on the chest, sewn on by somebody who had never sewn.
    g.save(); g.translate(0.855, 0.83); g.rotate(-0.12); bar(0x55706a, -0.038, -0.05, 0.076, 0.1)
    g.fillStyle = css(0x86a39a, 0.7); for (let i = 0; i < 6; i++) g.fillRect(-0.034 + i * 0.0125, -0.05, 0.003, 0.1)
    g.strokeStyle = css(LINEN); g.lineWidth = 0.003; const st = (x, y, a, b) => { g.beginPath(); g.moveTo(x - a, y - b); g.lineTo(x + a, y + b); g.stroke() }
    for (let i = 0; i < 7; i++) { const x = -0.034 + i * 0.0113; st(x, -0.05, 0.0012, 0.0075); st(x, 0.05, -0.001, 0.0075) }
    for (let i = 0; i < 8; i++) { const y = -0.044 + i * 0.0126; st(-0.038, y, 0.0045, 0.0015); st(0.038, y, 0.0045, -0.0012) }
    g.restore()
  }),
  wear(m, B) {
    const { at, angle, torsoBone } = B, skin = this.look.skin, near = m.fine > 0.5
    // The neck narrows into the head, and keeps the shadow of the chin.
    const nape_ = (u, t) => at(u * TAU, mix(1290, 1478, t), mix(0.5, -13, step(0.72, 1, t)))
    drape(m, { rows: 11, cols: 28, loop: true, kind: SKIN, at: nape_, paint: () => skin, bone: torsoBone, shade: (u, t) => { const p = nape_(u, t); return mix(0.1, 1, step(-30, -62, (p[1] - 1478) / 1.03 + 0.35 * max(0, (p[2] - 13) / 1.03 - 20))) } })
    // What shows of two robes under the coat: only the fronts and the collars.
    const under = (c, band, pipe, { from, to, low = 1092, top = 1441, out, wide }) => {
      const edge = (y) => mix(from, to, clamp((y - low) / (top - low)) ** 0.82), hT = angle(edge(top), top, out)
      for (const s of [-1, 1]) drape(m, { rows: 12, cols: 9, at: (u, t) => { const y = mix(low, top, t), o = out + (s > 0 ? 2 : 0); return at(s * mix(angle(s * edge(y) * s, y, o), 1.15, u), y, o) }, paint: () => c, bone: torsoBone })
      const line = [...array(12, (i) => [1, mix(low, top, i / 11)]), ...array(7, (i) => [0, (i + 1) / 8]), ...array(12, (i) => [-1, mix(top, low, i / 11)])]
      m.grid(line.length, 5, (i, j) => {
        const [s, y] = line[j], x = [0, 0.12, 0.14, 0.6, 1][i], raise = 2 + 2.5 * sin(PI * x) - (s < 0 ? 7 * step(6, -16, edge(y)) : 0)
        const k = step(1385, top, y), p = s ? at(angle(s * edge(y), y, out) + s * (wide / (B.ring(y)[0] + out)) * (x - 0.16) * (1 - 0.7 * k), y - wide * x * k + 5 * k * (1 - x), out + raise) : at(mix(hT, TAU - hT, y), top - wide * x + 5 * (1 - x) + 10 * sin(PI * y) * (1 - 0.6 * x), out + raise - 3 * x + 1)
        return { p, c: x < 0.13 ? pipe : band, kind: CLOTH, bone: torsoBone(p) }
      })
    }
    under(LINEN, LINEN, LINEN, { from: -34, to: 45, out: 4, wide: 20 })
    under(OAT, RUST, blend(RUST, 0x000000, 0.3), { from: -50, to: 53, out: 11, wide: 25 })
    V.hips(m, B, { c: EARTH })

    // The coat: thick, quilted by hand, drawn in by the belt, open on the beard.
    const low = 1046, top = 1446, held = (y) => step(1175, 1100, y), edge = (y) => mix(-4, 74, clamp((y - low) / (top - low)) ** 0.8), off = (y, s) => mix(20, 11, held(y)) + (s > 0 ? 3 * step(1390, 1330, y) : 0)
    // The back runs the other way, so that the sheet meets itself under the arms.
    const cloth = (s) => (u, t, p) => [p[2] < 0 ? (s > 0 ? 1.25 : 0.25) - clamp(p[0] / 880, -0.249, 0.249) : 0.75 + clamp(p[0] / 880, -0.249, 0.249), clamp(0.6 + (1440 - p[1]) / 1040, 0.605, 0.985)]
    for (const s of [-1, 1]) drape(m, {
      rows: 21, cols: 51, depth: 6,
      at: (u, t) => { const y = mix(low, top, t), o = off(y, s); return at(s * mix(PI + 0.02, s * angle(s * edge(y), y, o), u), y, o) },
      fold: (u, t) => { const y = mix(low, top, t); return 6.6 * quilt(u * 10, y) * (1 - 0.7 * held(y)) * (1 - 0.8 * step(1345, 1400, y)) },
      paint: (u, t) => blend(MOSS, FERN, 0.26 * step(0.5, 1, t)), uv: cloth(s), bone: torsoBone, lining: RUST, trim: PINE, thick: 6, inside: false,
    })
    // Its collar, wide as a hand, stuffed like the rest.
    const steps = 20, nape = 11, wide = 43, line = [...array(steps, (i) => ({ s: 1, y: mix(low, top, i / (steps - 1)) })), ...array(nape, (i) => ({ s: 0, f: (i + 1) / (nape + 1) })), ...array(steps, (i) => ({ s: -1, y: mix(top, low, i / (steps - 1)) }))], hL = angle(edge(top), top, off(top, 1)), X = [0, 0.07, 0.09, 0.28, 0.5, 0.72, 0.91, 0.93, 1]
    m.grid(line.length, X.length, (i, j) => {
      const { s, y, f } = line[j], x = X[i], raise = 8 + 5 * step(1330, 1400, y ?? top) * x + 8 * sin(PI * x) ** 0.6 - 3 * bell((x - 0.5) / 0.1)
      let p
      if (s) { const k = step(1385, top, y), o = off(y, s), h = angle(s * edge(y), y, o), w = wide / (B.ring(y)[0] + o); p = at(h + s * w * (x - 0.16) * (1 - 0.72 * k), y - wide * 0.8 * x * k + 6 * k * (1 - x), o + raise * (1 - 0.5 * held(y)) - (s < 0 ? 16 * step(8, -4, edge(y)) : 0)) }
      else { const h = mix(hL, TAU - hL, f); p = at(h, top - wide * 0.8 * x + 6 * (1 - x) + 18 * sin(PI * f) * (1 - 0.6 * x), off(top, 1) + raise) }
      return { p, c: x < 0.08 || x > 0.92 ? FERN : PINE, kind: CLOTH, bone: torsoBone(p), shade: x < 0.08 || x > 0.92 ? 1 : 1 - 0.35 * bell((x - 0.5) / 0.08) }
    })
    // Skirts, split in front, behind and on the sides so that he can still run. He says.
    const FROM = 1056, drop = (y) => clamp((FROM - y) / 420), round = (y) => 858 + 26 * Math.log(1 + Math.exp((y - 858) / 26)), skirt = (y, over = 0) => 9 + over + 66 * drop(y)
    const panel = (name, h0, h1, long, seed, over, n) => {
      const wave = creases(seed, 4), loose = (u, t) => 14 * t * wave(u, t) * step(0, 0.1, u) * step(1, 0.9, u), cut = (inner) => (u, t) => { const y = mix(FROM, long(u), t); return at(mix(h0, h1, u), round(y), skirt(y, over) - inner).map((v, q) => (q === 1 ? y : v)) }
      drape(m, {
        rows: 16, cols: n * 5 + 1, depth: 6, thick: 7, at: cut(0), fold: (u, t) => 6 * quilt(u * n, mix(FROM, long(u), t)) * step(0, 0.2, t) + loose(u, t), inside: false,
        paint: () => MOSS, uv: (u, t) => [mix(h0, h1, u) / TAU + 1, 0.29 - ((FROM - long(u)) * (1 - t)) / 800], bone: V.hang(name), lining: RUST, trim: PINE,
      })
      drape(m, { rows: 6, cols: 11, at: cut(6), fold: loose, paint: () => RUST, shade: () => 0.6, bone: V.hang(name) })
    }
    panel('skirtF', -1.6, 0.02, (u) => 648 + 44 * u ** 3, 31, 0, 6)
    panel('skirtF', -0.02, 1.6, (u) => 648 + 44 * (1 - u) ** 3, 32, 3, 6)
    panel('skirtB', 1.54, PI + 0.04, () => 610, 33, 1, 6)
    panel('skirtB', PI - 0.04, TAU - 1.54, () => 610, 34, 4, 6)

    for (const s of [1, -1]) {
      const S = s > 0 ? 'L' : 'R', arm = B.armBone(s), limb = V.forearm(B, s), leg = V.calf(B, s), hold = B.legBone(s), CX = s * (B.armX - 12)
      const over = (p) => [[BONE.chest, 0.45], [BONE['arm' + S], 0.55]], dome = (rx, ry, rz) => (a, v) => [CX + s * cos(a) * rx * sin(v), 1336 + ry * cos(v), -6 + sin(a) * rz * sin(v)]
      // Sleeves full above the elbow, gathered into the bracers.
      V.sleeve(m, B, s, { c: OAT, lining: RUST, trim: OAT, cut: [[0, 5, 8], [0.03, 17, 24], [0.08, 27, 36], [0.16, 36, 46], [0.32, 42, 51], [0.6, 43, 50], [0.82, 48, 54], [0.92, 45, 50], [1, 30, 33]], to: 984, fall: 0.03, deep: 8, rows: 18, cols: 26, uv: (_, u, t) => [u + (s > 0 ? 0 : 0.4), 0.32 + 0.175 * t] })
      // The coat stops on the shoulder with a thick round edge.
      const cap = s > 0 ? dome(77, 86, 87) : dome(72, 78, 84)
      drape(m, { rows: s > 0 ? 11 : 5, cols: s > 0 ? 32 : 24, loop: true, thick: 8, depth: 6, inside: false, at: (u, t) => { const p = cap(u * TAU, mix(0.012, 1.5, t)); return [p[0], p[1] + 9 * max(0, -cos(u * TAU)) * t, p[2]] }, fold: (u, t) => 5 * pad(t * 3.02), paint: () => blend(MOSS, FERN, 0.26), lining: RUST, trim: PINE, bone: over })
      // Forearms like gateposts.
      for (const [y0, y1] of [[1024, 1000], [850, 822]]) drape(m, { rows: 4, cols: 22, loop: true, at: (u, t) => limb(u, mix(y0, y1, t), 4.5 + 2 * sin(PI * t)), paint: () => LINEN, bone: arm, lining: LINEN, inside: false })
      splints(m, limb, 1010, 840, { out: 8, count: 6, bone: arm, rim: 3 })
      for (const y of [974, 882]) strapped(m, limb, y, 13.4, 13, arm)
      V.trousers(m, B, s, { c: EARTH, to: 404, loose: 14, blouse: 17, lining: DARK })
      for (const [y0, y1] of [[426, 384], [160, 106]]) drape(m, { rows: 6, cols: 18, loop: true, at: (u, t) => leg(u, mix(y0, y1, t), 4), fold: (u, t) => 2.4 * ((t * 3 + u) % 1) ** 0.7, paint: () => (y0 > 300 ? DARK : OAT), bone: hold })
      splints(m, leg, 398, 142, { out: 9, count: 6, bone: hold, rim: 5 })
      for (const y of [352, 206]) rope(m, (t) => leg(t, y + 4 * sin(t * TAU), 17), 5, { n: 28, turns: 4, bone: hold, out: (p) => [p[0] - s * B.legX, 0, p[2]] })
      foot(m, B, s, { upper: DARK, sole: STRAW, strap: STRAW, length: 1.04 })
      if (s > 0) {
        // The knee that knows the weather before he does.
        const roll = (t) => 3 * ((t * 4) % 1) ** 0.6
        drape(m, { rows: 13, cols: 20, loop: true, at: (u, t) => leg(u, mix(588, 502, t) + 8 * sin(u * TAU + 0.6), 23 + 4 * sin(PI * t) + 5 * t), fold: (u, t) => roll(t + u * 0.25), paint: (u, t) => blend(LINEN, HEMP, 0.3 * ((t * 4 + u) % 1)), bone: hold, lining: OAT, trim: OAT })
        const tie = leg(0.02, 545, 31), out = [0.95, 0.1, 0.3], hang_ = (y, z, w) => ribbon(m, [tie, add(tie, [9, y * 0.35 + 4, z * 0.5]), add(tie, [6, y, z])], w, { n: 7, c: LINEN, edge: HEMP, bone: hold, bow: 0.1, out: () => out })
        hang_(-52, 14, 15); hang_(-40, -13, 14)
        cord(m, [add(tie, [0, 8, 2]), add(tie, [6, 0, 2]), add(tie, [0, -8, 2])], 6, { n: 6, sides: 7, c: OAT, bone: hold })
        continue
      }
      // One plate, on the side he turns to the road. The other one was never found.
      const iron = dome(118, 126, 118), bend = (a, v) => 1 + 0.05 * bell(a / 0.13) + 0.045 * step(1.3, 1.36, v) - 0.05 * bell((a - 0.75) / 0.24) * bell((v - 0.95) / 0.2) - 0.035 * bell((a + 0.9) / 0.2) * bell((v - 1.15) / 0.16)
      const forged = (a, v) => { const p = iron(a, v), k = bend(a, v), o = [CX, 1336, -6]; return o.map((c, i) => c + (p[i] - c) * k) }
      drape(m, {
        rows: 17, cols: 37, kind: METAL, thick: 4, depth: 7, inside: false, bone: over, lining: blend(IRON, 0x000000, 0.5), trim: blend(IRON, 0xffffff, 0.22),
        at: (u, t) => forged(mix(-1.95, 1.95, u), mix(0.012, 1.47, t)), uv: (u, t) => [u * 0.78, 0.506 + 0.088 * t],
        paint: (u, t) => blend(blend(IRON, 0xa9b5ae, 0.55 * bell((u - 0.5) / 0.03)), 0x4c6a5c, 0.5 * (0.5 + 0.5 * sin(u * 23 + 4 * t)) * step(0.3, 0.9, t)),
      })
      // The four overlapping lames are tied separately to the upper arm.
      const lame = (k, a, t, lift = 0) => {
        const r = 116 - 5 * k + 11 * t + lift
        return [CX + s * cos(a) * r, 1341 - 42 * k - 54 * t + 6 * a * a, -6 + sin(a) * (r + 3)]
      }
      for (const k of [0, 1, 2, 3]) drape(m, {
        rows: 7, cols: 25, kind: METAL, thick: 4, inside: false, bone: B.armBone(s), lining: blend(IRON, 0x000000, 0.5), trim: blend(IRON, 0xffffff, 0.18),
        at: (u, t) => lame(k, mix(-1.57, 1.57, u), t),
        paint: (u, t) => t > 0.91 ? (k === 3 ? BRASS : DARK) : blend(0x653331, 0xb54b31, step(0.08, 0.7, t)),
      })
      // Laces that no longer match, and rivets.
      cord(m, array(26, (i) => forged(mix(-1.95, 1.95, i / 25), 1.45)), 7, { c: BRASS, kind: METAL, n: 38, bone: over })
      for (const a of [-1.22, -0.5, 0.44, 1.19]) for (const k of [0, 1, 2, 3]) {
        const P = (t) => lame(k, a, t, 3.5 * sin(t * PI))
        cord(m, [P(0.14), P(0.52), P(0.82)], 5, { n: 5, sides: 5, c: HEMP, bone: B.armBone(s) })
      }
      m.bone = over()
      for (const a of [-1.7, -1.0, 1.0, 1.7]) V.ball(m, forged(a, 1.2), 8.5, BRASS)
      m.bone = null
      // Held to the collar, in front and behind.
      for (const [h, z] of [[angle(-92, 1384, 34), 1], [PI + 0.42, -1]]) {
        const A = forged(z * 1.62, 0.92), Z = at(h, 1384, z > 0 ? 37 : 32), M = at(z > 0 ? -0.86 : PI + 0.86, 1386, 34)
        ribbon(m, [A, add(M, [0, 2, 0]), Z], 32, { n: 10, c: HIDE, edge: DARK, kind: LEATHER, bone: torsoBone, bow: 0.05, out: () => [-0.25, 0.35, z] })
        m.bone = torsoBone(Z)
        V.ball(m, add(Z, [0, 0, 3 * z]), 6.5, BRASS)
      }
      m.bone = null
    }

    // A broad backing strap takes the weight of the guard across the opposite hip.
    const strap = array(12, (i) => at(PI + mix(0.91, -0.94, i / 11), mix(1383, 1082, i / 11), 38))
    ribbon(m, strap, 58, { n: 20, c: 0x9e4727, edge: HEMP, kind: LEATHER, bone: torsoBone, bow: 0.04, out: (p) => [p[0], 0, p[2]] })
    // A rope that has pulled carts out of the mud goes twice round the belt.
    V.belt(m, B, { c: PINE, trim: blend(PINE, FERN, 0.4), low: 1020, high: 1120, out: 20, ribs: 2 })
    const K0 = -0.36, waist = [[BONE.waist, 0.82], [BONE.chest, 0.18]]
    rope(m, (t) => at(K0 + t * 2 * TAU, 1098 - 54 * t, 37), 14.5, { n: 198, turns: 18, bone: (p) => { const k = step(1056, 1092, p[1]); return k > 0 ? [...waist.map(([b, v]) => [b, v * (1 - k)]), ...torsoBone(p).map(([b, v]) => [b, v * k])] : waist }, out: (p) => [p[0], 0, p[2] + 10] })
    const belly = (h, y, o = 0) => { const p = at(h, round(y), (y > 1028 ? 27 : skirt(y, 3) + 9 + 8 * drop(y)) + o); return [p[0], y, p[2]] }, K = at(K0, 1071, 55), swing = V.hang('skirtF'), hung = (p) => swing(p, 0, drop(p[1]))
    const knot = [[-22, 26, -12], [-30, 4, 2], [-12, -20, 8], [16, -16, 10], [24, 8, 8], [4, 24, 12], [-18, 12, 14], [-10, -10, 16], [12, -24, 6], [26, -26, -10]].map((v) => add(K, v)), tie = thread(knot, 60)
    rope(m, (t) => tie.at(t), 12.5, { n: 50, turns: 4, bone: () => waist, close: true })
    for (const [x, l, h] of [[-13, 236, -0.44], [12, 176, -0.24]]) {
      const end = thread([add(K, [x * 0.5, -8, 4]), add(belly(h, 1022, 12), [0, 0, 3]), belly(h, 1071 - l * 0.55, 13), belly(h - 0.01, 1071 - l, 12)])
      rope(m, (t) => end.at(t), 11, { n: 30, turns: l / 84, bone: hung })
      cord(m, array(9, (i) => { const f = (i / 8) * TAU, p = end.at(0.93); return add(p, [12.5 * cos(f), 0, 12.5 * sin(f)]) }), 3, { n: 20, sides: 6, c: RUST, bone: hung, close: false })
      const p = end.at(0.99)
      const T = [[0, 9], [6, 14.5], [15, 15.5], [34, 14.5], [50, 15.5], [52, 6]]
      m.grid(T.length, m.many(18, 10), (i, j) => { const f = (i / m.many(18, 10)) * TAU, e = i % 2, [y, q] = T[j], g = q * (e ? 0.8 : 1); return { p: add(p, [g * cos(f), -y - (e && j > 3 ? 4 : 0), g * sin(f) * 0.85 + 1]), c: blend(HEMP, e ? 0x7a5626 : 0xfff0c8, e ? 0.5 : 0.15), kind: CLOTH, shade: e ? 0.6 : 1, bone: hung(p) } }, { loop: true })
    }
    if (near) this.keepsakes(m, B, { belly, hung, at, waist })
    return hands(m, B, { skin, scale: 1.2, nail: 0xd9a888, curl: 0.4 })
  },
  // From his right to his left: a tally, a ribbon, a key, a bell, a shell, a whistle.
  keepsakes(m, B, { belly, hung, at, waist }) {
    // One straight string from the rope to the object, waist above, skirt below.
    const mid = (a, b) => a.map((v, i) => (v + b[i]) / 2 + (i === 2 ? 5 : 0)), string = (h, y, c = LINEN) => {
      const P = belly(h, y, 7), hold = hung(P), H = at(h, 1062, 50)
      cord(m, [H, mid(H, P), P], 1.9, { n: 11, sides: 5, c, bone: (q, t) => { const w = step(0, 1, t); return [...waist.map(([b, v]) => [b, v * (1 - w)]), ...hold.map(([b, v]) => [b, v * w])].filter(([, v]) => v > 0.02).sort((a, b) => b[1] - a[1]).slice(0, 4) }, twist: 8 })
      return { P, N: unit([sin(h), 0.16, cos(h)]), X: [cos(h), 0, -sin(h)], Y: [0, 1, 0], hold }
    }
    const loop = (P, X, Y, r, w, c, hold, kind = METAL) => cord(m, array(13, (i) => add(add(P, X, r * cos((i / 12) * TAU)), Y, r * sin((i / 12) * TAU))), w, { n: 18, sides: 6, c, kind, bone: () => hold, close: false })
    const put = (o, x, y, n) => add(add(add(o.P, o.X, x), o.Y, y), o.N, n), lean = (o, a) => ({ ...o, X: add(o.X.map((v) => v * cos(a)), o.Y, sin(a)), Y: add(o.Y.map((v) => v * cos(a)), o.X, -sin(a)) })
    { // The key of a door that burned down.
      const o = lean(string(0.04, 984), 0.07), old = blend(IRON, 0x000000, 0.12)
      loop(put(o, 0, -13, 2), o.X, o.Y, 14.5, 4, IRON, o.hold)
      cord(m, [put(o, 0, -27, 2), put(o, 0, -112, 3)], (t) => 5 + 2.8 * bell((t - 0.06) / 0.05) + 1.8 * bell((t - 0.16) / 0.03), { n: 14, sides: 8, c: old, kind: METAL, bone: () => o.hold })
      for (const [y, w] of [[-88, 11], [-104, 14]]) V.box(m, put(o, w + 2, y, 3), [o.X, o.Y, o.N], [w, 4.8, 3], 1.4, { c: old, kind: METAL, bone: o.hold })
    }
    { // A bell that lost its tongue. One can see it is empty.
      const o = string(0.29, 972), axis = unit(add([0, -1, 0], o.N, 0.66)), ez = unit(cross(axis, o.X)), n = m.many(20, 9), cup = [[0, 2], [2, 10], [9, 15.5], [24, 18], [35, 23], [37.5, 25], [36.5, 21.5], [24, 15.5], [9, 12], [5, 0.2]]
      loop(put(o, 0, -4, 1), o.X, o.Y, 5.2, 1.9, BRASS, o.hold)
      m.grid(cup.length, n, (i, j) => { const [y, r] = cup[j], f = (i / n) * TAU; return { p: add(add(add(put(o, 0, -8, 1), axis, y), o.X, r * cos(f)), ez, r * sin(f)), c: j > 6 ? 0x33241a : j === 3 ? blend(BRASS, 0x000000, 0.25) : BRASS, kind: j > 6 ? CLOTH : METAL, shade: j > 6 ? 0.4 : 1, bone: o.hold } }, { loop: true })
    }
    { // A shell, from a sea he has never seen.
      const o = lean(string(0.54, 996), -0.12), ribs = m.many(28, 12), rows = m.many(8, 5)
      m.grid(rows, ribs + 1, (i, j) => { const k = j / (rows - 1), f = mix(-1.18, 1.18, i / ribs), wave = cos((i / ribs) * TAU * 7), r = 42 * k * (1 + 0.04 * wave * k) * (1 - 0.1 * f * f); return { p: put(o, sin(f) * r, -3 - cos(f) * r, 2 + 12 * sin(PI * min(1, k * 0.86 + 0.08)) ** 0.8 * cos(f * 0.9) + 1.7 * wave * k), c: blend(0xf8ead8, 0xcf8068, 0.1 + 0.6 * bell((((k * 3.1) % 1) - 0.5) / 0.3) * k), kind: LEATHER, shade: 0.78 + 0.22 * wave, bone: o.hold } })
      for (const s of [-1, 1]) V.box(m, put(o, s * 7, -4, 4), [o.X, o.Y, o.N], [7, 4.4, 3], 1.6, { c: 0xe6c8ae, bone: o.hold })
    }
    { // A whistle cut in the shape of a bird. It still works.
      const o = lean(string(0.82, 964), 0.1), bird = [[-44, 6], [-24, -3], [-4, -10], [13, -6], [23, 4], [32, 7], [39, 5]].map(([x, y]) => put(o, x, y - 6, 8)), hole = 0x24160d
      cord(m, bird, (t) => 1.8 + 12.6 * bell((t - 0.46) / 0.2) + 8 * bell((t - 0.79) / 0.085) + 2.8 * bell(t / 0.12), { n: 26, sides: 10, c: (t) => (t > 0.92 || [0.12, 0.2, 0.6].some((k) => abs(t - k) < 0.016) ? DARK : WOOD), kind: LEATHER, bone: () => o.hold, close: false })
      m.bone = o.hold
      V.ball(m, put(o, 26, 3, 16), 2, hole, 0, LEATHER)
      for (const x of [-12, 1]) V.ball(m, put(o, x, -9 - 0.25 * x, 20), 3, hole, 0, CLOTH)
      m.bone = null
    }
    // The ribbon of a child who came back to look for it, twenty years too late.
    const a = -0.8, R = at(a, 1058, 54), Nr = unit([sin(a), 0, cos(a)]), Xr = [cos(a), 0, -sin(a)], Q = (x, y, n) => add(add(add(R, Xr, x), [0, 1, 0], y), Nr, n), red = { n: 11, c: CORAL, bow: 0.1 }, tied = waist
    for (const s of [-1, 1]) {
      ribbon(m, [Q(0, 0, 0), Q(s * 17, 15, 9), Q(s * 35, 12, 6), Q(s * 33, -4, 3), Q(s * 14, -5, 5), Q(0, 0, 2)], 15, { ...red, n: 15, bone: () => tied, out: (p) => sub(p, Q(s * 20, 3, 0)) })
      ribbon(m, [Q(0, -2, 2), Q(s * 8, -26, 3), belly(a + s * 0.05, s > 0 ? 984 : 960, 6)], 15, { ...red, bone: (p, t) => { const w = step(0, 1, t); return [...tied.map(([b, v]) => [b, v * (1 - w)]), ...hung(p).map(([b, v]) => [b, v * w])].filter(([, v]) => v > 0.02).sort((x, y) => y[1] - x[1]).slice(0, 4) }, out: () => Nr })
    }
    cord(m, [Q(-1, 8, 5), Q(0, 0, 9), Q(1, -8, 5)], 6.5, { n: 7, sides: 8, c: blend(CORAL, 0x000000, 0.12), bone: () => tied })
    { // His tally of the week, one cut for every team still outside.
      const o = lean(string(-1.08, 996, RUST), 0.08)
      V.box(m, put(o, 0, -38, 9), [o.X, o.Y, o.N], [19, 38, 4.4], 3, { c: WOOD, bone: o.hold })
      m.grid(2, 2, (i, j) => ({ p: put(o, i ? 18 : -18, j ? -2 : -74, 13.9), uv: [i ? 0.995 : 0.825, j ? 0.508 : 0.592], c: WOOD, kind: LEATHER, bone: o.hold }))
    }
    // A letter from his sister, slipped in his collar, for tomorrow.
    const L = at(0.05, 1224, 11), tilt = 0.2, Yl = unit([-sin(tilt), cos(tilt), 0.34]), Nl = unit([0.06, -0.34, 1]), Xl = cross(Yl, Nl), own = [[BONE.chest, 1]]
    V.box(m, L, [Xl, Yl, Nl], [21, 36, 2.2], 1.4, { c: 0xf5ecd6, kind: CLOTH, bone: own })
    V.box(m, add(L, Yl, 19), [Xl, Yl, Nl], [21.6, 2.4, 3], 1, { c: 0x4a6f8c, kind: CLOTH, bone: own })
  },
}
const round10 = (x) => Math.round(x * 10)
