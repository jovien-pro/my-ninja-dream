import { mix, clamp, step, bell, abs, sin, cos, max, min, sqrt, hypot, PI, TAU, array, add, sub, unit, cross, track, blend, css, dice } from './moule.js'
import { SKIN, HAIR, INK, LEATHER, CLOTH } from './matiere.js'
import { build, drape, cord, ribbon, foot, hands, creases, crest, BONE } from './corps.js'
import { sheet, swallow } from './tissu.js'
import { face, ears } from './tete.js'
import { comb } from './cheveux.js'
import * as V from './vestiaire.js'

// Mio: nine years old, two bowls. A courier's jacket too big for her, she could
// not say whose it was; a pocket full of finds, one sock that never stays up.
const ROSE = 0xe58f9c, BERRY = 0xb24d68, CREAM = 0xfbf0da, FADED = 0x6d9aa6, PETROL = 0x3a6676, OCHRE = 0xe0a540, HONEY = 0xf0cf8a, PLUM = 0x514468, CORAL = 0xe0583f, WOOD = 0x8a5a38, DARK = 0x4a3026
// Pieces of one colour melt into each other in the far version. The sheet paints the
// jacket, so its coat and its sleeves can carry pigments of their own underneath.
const COAT = 0x7f9aa6, SLEEVE = 0x809aa6, CUFF = 0xe0a53f

// A garment by its section at each height: [y, half width, front, back].
const shell = (rows, n = 2.2) => {
  const f = track(rows)
  return (h, y, o = 0) => { const [x, front, back] = f(y), s = sin(h), c = cos(h), r = 1 / ((abs(s) / (x + o)) ** n + (abs(c) / ((c > 0 ? front : back) + o)) ** n) ** (1 / n); return [r * s, y, r * c] }
}
const SKIRT = shell([[1072, 137, 101, 92], [1020, 146, 106, 104], [950, 162, 113, 119], [860, 173, 121, 128], [800, 180, 127, 133], [700, 194, 138, 144], [555, 214, 156, 161]])
const LOOSE = shell([[1310, 154, 100, 122], [1180, 158, 122, 128], [1060, 168, 136, 135], [950, 182, 147, 146], [860, 193, 156, 155], [736, 248, 180, 184]])
const across = (at, x, y, o) => { let lo = -1.5, hi = 1.5; for (let i = 0; i < 20; i++) { const h = (lo + hi) / 2; at(h, y, o)[0] < x ? (lo = h) : (hi = h) } return lo }
// Skirt, apron and jacket hang by one law, so that a stride never makes one cut the other.
const falling = (B) => (p) => {
  const w = step(1015, 800, p[1]), up = B.torsoBone(p)
  if (w < 0.002) return up
  const l = step(-62, 62, p[0]), f = step(-60, 60, p[2])
  return [...up.map(([i, k]) => [i, k * (1 - w)]), [BONE.skirtFL, w * l * f], [BONE.skirtFR, w * (1 - l) * f], [BONE.skirtBL, w * l * (1 - f)], [BONE.skirtBR, w * (1 - l) * (1 - f)]].sort((a, b) => b[1] - a[1]).slice(0, 4)
}
// From afar the game drops what is hidden while she stands still. The inside of a wide
// sleeve is hidden only until she lifts an arm: these colours are kept whole.
function whole(m, colours) {
  const { bared } = m, mine = new Set(colours)
  if (!m.single || !bared) return
  m.bared = function* (...o) {
    const all = this.idx, c = this.c
    yield* bared.apply(this, o)
    const left = this.idx, idx = []
    for (let i = 0, k = 0; i < all.length; i += 3) {
      const q = all[i] * 4, kept = all[i] === left[k] && all[i + 1] === left[k + 1] && all[i + 2] === left[k + 2]
      if (kept) k += 3
      if (kept || mine.has((c[q] << 16) | (c[q + 1] << 8) | c[q + 2])) idx.push(all[i], all[i + 1], all[i + 2])
    }
    this.idx = idx
    return this
  }
}
// A knucklebone: two lobes at each end, a waist between them.
function osselet(m, at, [X, Y, N], r, c, bone) {
  if (m.fine < 0.5) return
  const rows = m.many(11, 6), cols = m.many(14, 7)
  m.grid(rows, cols, (i, j) => {
    const v = (j / (rows - 1)) * 2 - 1, f = (i / cols) * TAU, end = sqrt(max(0, 1 - max(0, (abs(v) - 0.72) / 0.28) ** 2)), k = r * (0.5 + 0.2 * abs(v) ** 1.6) * end * (1 + 0.3 * abs(v) * cos(2 * f))
    return { p: add(add(add(at, X, v * r), Y, cos(f) * k), N, sin(f) * k * 0.86), c, kind: LEATHER, shade: 0.72 + 0.28 * step(0.1, 0.6, abs(v)), bone }
  }, { loop: true })
}

export const mio = {
  id: 'mio', scale: 0.672, head: 1.46, neckZ: 10, chin: 1458,
  build: build({ shoulder: 132, hip: 77, neck: 34, waist: 1.06, hips: 0.92, bust: 0, chest: 0.92, arm: 0.88, leg: 0.9 }),
  // All cheeks and eyes, a button of a nose, and brows that already argue.
  face: face({ width: 1.085, jaw: 1.13, chin: 0.92, length: 0.84, cheek: 6.4, eye: { x: 35, y: 78.5, w: 42, up: 18.2, low: 9.8, tilt: 1.4, peak: 0.87 }, brow: { y: 106.8, in: 15, out: 53, thick: 4, arch: 4.8, tilt: 0.7 }, nose: { y: 44, out: 7.2, bridge: 0.62, wide: 0.94 }, mouth: { y: 26.2, w: 14.5, upper: 1.1, lower: 1.9, curl: 4.1 } }),
  irisSize: 13.1,
  iris: [0x2b1250, 0x7446b4, 0xc597f0, 0xffe4ff],
  look: {
    skin: 0xfbdcc6, blush: 0xf28d80, shade: 0xdc9a84, shadow: 0xd88c94, lash: 0x2c1820, fold: 0xa8625a, brow: 0x5e3a2c, lip: 0xe08a82, seam: 0x8c3e3c, lashes: 0.98, lower: 0.5,
    white: 0xffffff, rim: 0xeaa999, inner: 0xb8545c, throat: 0x4a1a24, teeth: 0xfbf4ee, tongue: 0xd4737a, freckles: 0xd88761,
    paint(g, { both, glow }) { both(() => glow(49, 56, 16, 8, 0xf37466, 0.48)) },
  },
  hair: { root: 0x3a2018, tip: 0xa06c48 },
  poise: { lead: 1, forward: 0.06, width: 0.1 }, feet: 0.094, lively: 1.1,
  stance: { left: { at: [0.262, -0.07, -0.03], pole: [0.5, 0, 0.86] }, right: { at: [0.185, 0.03, -0.2], pole: [0.85, 0, 0.55] } },
  comb(m, H) {
    ears(m, this.face, H, this.look, { size: 0.94 })
    const c = comb(m, H, this.hair), { ring, lock } = c, d = dice(17)
    const line = (a) => (a < 0.8 ? 180 - 9 * step(0.2, 0.8, a) : a < 1.4 ? mix(171, 116, step(0.8, 1.28, a)) : a < 1.62 ? mix(116, 112, step(1.4, 1.58, a)) : a < 2.05 ? mix(112, 50, step(1.62, 2.02, a)) : mix(50, 24, step(2.05, 2.7, a)))
    c.pulled([0, 226, -30], line, { lift: 9, ridges: 1.4, tone: -0.1, jag: 0.04 })
    // Below the skull the hair falls straight on, a little closer to the neck.
    const hang = (a, y, o) => { if (y > 92) return ring(a, y, o); const p = ring(a, 92, o), k = (92 - y) / 92; return [p[0] * (1 - 0.09 * k * k), y + p[1] - 92, p[2] * (1 - (p[2] > 0 ? 0.2 : 0.05) * k * k)] }
    // The bob: square, cut in one go, turned in at the end. Her right cheek to behind her left ear.
    const round = track([[0, 9], [0.12, 14], [0.3, 21], [0.55, 26], [0.8, 26], [0.93, 21], [1, 15]]), bob = (q, t, dy, o) => { const a = mix(-1.02, -TAU + 2.02, q); return hang(a * mix(0.92, 1, step(0, 0.35, t)), mix(230, 2 + 5 * cos(a), t ** 0.92) + dy, round(t)[0] - 4 * step(0.25, 0, q) + o) }
    mane(m, this.hair, { place: bob, wide: [1.1, 0.8, 1.5, 0.6, 1.7, 1.2, 0.7, 1.9, 1.3, 0.6, 1.6, 1], rows: 24, seed: 7, rise: 7, ragged: 2.6, slant: 3 })
    // On the left it is swept back over the ear.
    const over = track([[0, 0.55, 206, 9, 1.36, 222, 9], [0.22, 0.86, 174, 17, 1.62, 190, 20], [0.45, 1.2, 139, 18, 1.9, 150, 25], [0.65, 1.62, 107, 19, 2.1, 104, 27], [0.85, 1.94, 56, 24, 2.24, 48, 27], [1, 1.98, 7, 16, 2.24, 4, 17]])
    mane(m, this.hair, { place: (q, t, dy, o) => { const k = over(t), v = (i) => mix(k[i], k[i + 3], q); return hang(v(0), v(1) + dy, v(2) + o) }, wide: [0.9, 1.5, 0.7, 1.2], rows: 22, seed: 12, rise: 6, ragged: 2.4 })
    // A straight fringe, cut at home: one snip went too high.
    const crop = (q, t, dy, o) => { const a = mix(-1, 0.94, q); return ring(a * mix(0.55, 1, step(0, 0.5, t)), mix(224, 123 - 11 * a * a + 8 * a, t ** 1.08) + dy, track([[0, 11], [0.3, 19], [0.65, 19.5], [1, 11]])(t)[0] + o) }
    mane(m, this.hair, { place: crop, wide: [1, 1.5, 0.8, 1.6, 0.7, 1.3, 0.9], rows: 17, seed: 33, rise: 5, ragged: 1.8, slant: 3.4, edge: 7, snip: [4, 13] })
    // Finer locks run over the large ones and break the line of the scissors.
    const strand = (place, q, lean, from, to, w, tone) => lock(array(7, (i) => { const t = mix(from, to, i / 6); return place(clamp(q + lean * t), min(t, 1), t > 1 ? -60 * (t - 1) : 0, 9 * sin(PI * mix(0.02, 0.86, i / 6)) ** 0.7) }), { w, thick: 0.3, n: 17, sides: 6, tip: 2.2, root: 0.2, sway: 0.4, tone })
    for (let i = 0; i < 13; i++) strand(bob, (i + d(0.2, 0.8)) / 13, d(-0.03, 0.03), d(0.12, 0.3), d(1.01, 1.22), d(8, 15), d(0.12, 0.46))
    for (let i = 0; i < 6; i++) strand(crop, [0.08, 0.24, 0.4, 0.57, 0.74, 0.85][i], d(-0.05, 0.05), d(0.1, 0.25), d(1.03, 1.17), d(8, 15), d(0.14, 0.47))
    // What escapes: before the free ear, along the other cheek, on the nape.
    lock([ring(0.9, 172, 6), ring(1.12, 136, 11), ring(1.2, 100, 10), ring(1.19, 70, 9), ring(1.12, 44, 8)], { w: 22, thick: 0.3, n: 18, sides: 8, tip: 2, root: 0.5, sway: 0.4, tone: -0.1 })
    lock([ring(0.86, 168, 10), ring(1.02, 130, 14), ring(1.09, 92, 13), ring(1.07, 58, 13), ring(0.98, 28, 10)], { w: 10, thick: 0.4, n: 18, tip: 2.2, sway: 0.6, tone: 0.3 })
    lock([ring(-0.9, 170, 17), ring(-1.0, 130, 20), ring(-1.0, 90, 17), hang(-0.98, 52, 15), hang(-0.9, 20, 8)], { w: 13, thick: 0.4, n: 20, tip: 2.4, sway: 0.5, tone: 0.15 })
    // The tuft no comb ever flattened; her brother has the same.
    const crown = ring(0.3, 229, 8)
    for (const [w, t, ...pts] of [[25, 0.22, [-9, -8, 12], [-3, 9, 2], [8, 19, -17], [25, 15, -40]], [21, 0.02, [9, -8, 6], [0, 7, -6], [-15, 12, -23], [-36, 3, -40]], [16, 0.36, [2, -8, 10], [13, 7, 0], [28, 9, -12], [45, 0, -24]], [12, 0.3, [-4, -7, 14], [-14, 5, 8], [-27, 6, -2], [-40, -4, -12]]]) lock(pts.map((o) => add(crown, o)), { w, thick: 0.3, n: 15, sides: 8, tip: 2, root: 0.5, sway: 0.5, tone: t })
    lantern(m, ring(0.8, 163, 27), ring(1.1, 158, 27), c.centre)
    // Two loops of a gift ribbon, tied high on the parting like the swallow on her back.
    const knot = [57, 207, 10], n = m.many(22, 12)
    for (const s of [-1, 1]) {
      const along = (t, x) => {
        const a = TAU * t, k = (1 - cos(a)) / 2, width = 8 + 22 * k
        return add(knot, [s * (72 * k - width * x * 0.48), (s > 0 ? 23 : 55) * k + x * width, 16 * sin(a) + 4 * (1 - x * x) * cos(a)])
      }
      const cols = [-1, -0.91, -0.88, -0.36, 0, 0.36, 0.88, 0.91, 1]
      m.grid(n, cols.length, (i, j) => {
        const x = cols[i], t = j / (n - 1)
        return { p: along(t, x), c: abs(x) > 0.9 ? HONEY : x === 0 ? CORAL : 0xf94235, kind: CLOTH, shade: 0.7 + 0.3 * sin(PI * t) }
      })
      ribbon(m, [knot, add(knot, [s * 24, 11, -18]), add(knot, [s * 54, 2, -48]), add(knot, [s * 76, -42, -60])], 24, { c: CORAL, edge: HONEY, out: () => [0, 0, -1], bone: () => null })
    }
    cord(m, [add(knot, [2, -14, 0]), add(knot, [-2, 15, 0])], (t) => 15 - 3 * sin(PI * t), { n: 9, sides: 12, c: HONEY, twist: 0 })
    // The milk tooth she lost is in somebody's shoe.
    if (m.fine > 0.5) { const z = H.base(0, H.sMouth)[2] - 6.15, w = this.face.mouth.w * 0.98, y = this.face.mouth.y; m.grid(2, 3, (i, j) => { const x = w * (0.13 + 0.15 * i); return { p: [x, y + 6 - 6.6 * j, z - 0.035 * x * x], c: this.look.throat, kind: INK } }, { flip: true }) }
  },
  // Left to right, top to bottom: the skirt, the jacket laid flat, then scraps:
  // dots, a drawing, the lining, and the apron.
  sheet: (size = 1) => sheet(1536 * size, (g) => {
    const bar = (c, x, y, w, h) => { g.fillStyle = css(c); g.fillRect(x, y, w, h) }, d = dice(41)
    const dot = (x, y, rx, ry, c = CREAM) => { g.fillStyle = css(c); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill() }
    const run = (c, pts, w) => { g.strokeStyle = css(c); g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (const [x, y] of pts) g.lineTo(x, y); g.stroke() }
    bar(0x398f9e, 0, 0.306, 1, 0.33); bar(ROSE, 0, 0.638, 0.485, 0.236)
    // Skirt: half the turn is 1 wide, 513 mm are 0.3 high.
    for (let j = 0; j < 12; j++) for (let i = 0; i < 16; i++) { const y = 0.012 + j * 0.0212; if (y < 0.247) for (const o of [-1, 0, 1]) dot((i + (j % 2) / 2 + 0.25) / 16 + o, y, 0.0108, 0.0043) }
    bar(BERRY, 0, 0.258, 1, 0.042)
    for (const [y, c] of [[0.2665, HONEY], [0.291, CREAM]]) { g.strokeStyle = css(c); g.lineWidth = 0.0024; g.lineJoin = 'round'; g.beginPath(); for (let i = -1; i <= 65; i++) g.lineTo(i / 64, y + (i % 2 ? 0.0028 : -0.0028)); g.stroke() }
    for (let i = 0; i < 32; i++) dot((i + 0.5) / 32, 0.279, 0.0042, 0.0021, i % 2 ? HONEY : CREAM)
    // Jacket: 800 mm round, 716 mm high in 0.31.
    const X = 1 / 800, Y = 0.31 / 716, at = (mm) => 0.315 + mm * Y
    // Big scallops and blossoms go all the way round the hem of the oversized jacket.
    for (let i = 0; i <= 10; i++) {
      const x = i / 10, y = at(555 + (i % 2 ? 52 : 0))
      for (const [r, c] of [[96, CREAM], [85, PETROL]]) dot(x, y, X * 60, Y * r, c)
    }
    bar(PETROL, 0, at(556), 1, 150 * Y)
    for (let i = 0; i <= 10; i++) {
      const x = i / 10, y = at(553 + (i % 2 ? 65 : 0))
      for (let j = 0; j < 5; j++) {
        const a = j * TAU / 5
        dot(x + X * 14 * sin(a), y - Y * 24 * cos(a), X * 10, Y * 16, i % 2 ? HONEY : ROSE)
      }
      dot(x, y, X * 8, Y * 13, i % 2 ? CORAL : CREAM)
    }
    // The swallow of the couriers, in worn thread; the end of a wing came undone.
    g.save(); g.translate(0.5, at(170)); g.scale(X * 1.68, Y * 1.68); g.rotate(-0.42)
    swallow(g, 0, 0, 75, 0, PETROL); swallow(g, 0, -1, 70, 0, CREAM)
    g.strokeStyle = css(FADED, 0.42); g.lineWidth = 0.7
    for (let i = -34; i <= 34; i++) { g.beginPath(); g.moveTo(i * 2.2, -46); g.quadraticCurveTo(i * 2.05 + (i > 0 ? 5 : -5), 6, i * 1.3, 72); g.stroke() }
    g.fillStyle = css(FADED); g.beginPath(); g.moveTo(-90, -16); g.lineTo(-49, -34); g.lineTo(-54, 14); g.lineTo(-90, 24); g.fill()
    g.setLineDash?.([4, 3.4]); g.strokeStyle = css(CREAM, 0.95); g.lineWidth = 1.7; g.beginPath(); g.moveTo(-50, -19); g.quadraticCurveTo(-66, -9, -74, 3); g.quadraticCurveTo(-62, -3, -50, -2); g.stroke(); g.setLineDash?.([])
    g.restore()
    // A small cross woven here and there, almost washed out.
    for (let j = 0; j < 17; j++) for (let i = 0; i < 20; i++) { const x = (i + (j % 2) / 2 + 0.1) / 20, y = 14 + j * 38; g.fillStyle = css(0xa9ccd2, 0.62); if (hypot((x - 0.5) * 800, y - 172) > 128) { g.fillRect(x - 5 * X, at(y) - 1.1 * Y, 10 * X, 2.2 * Y); g.fillRect(x - 1.1 * X, at(y) - 5 * Y, 2.2 * X, 10 * Y) } }
    // Two rows of large stitches where the hem was let down, and its old crease.
    for (const [mm, c] of [[688, CREAM], [640, PETROL]]) for (let i = 0; i < 78; i++) bar(c, i / 78, at(mm), 0.0072, 0.0022)
    bar(PETROL, 0, at(702), 1, 0.02)
    // A scrap of her dress over a hole, sewn in a hurry.
    g.save(); g.translate(0.16, at(545)); g.scale(X, Y); g.rotate(0.13)
    g.fillStyle = css(ROSE); g.fillRect(-24, -25, 48, 50)
    for (const [x, y] of [[-14, -14], [6, -16], [-4, 2], [15, 1], [-15, 16], [7, 17]]) dot(x, y, 4.2, 4.2)
    g.strokeStyle = css(HONEY); g.lineWidth = 2.2
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) for (const turn of [0, 1]) { const a = -20 + i * 8, b = s * 25; g.beginPath(); turn ? (g.moveTo(a - 1, b - 5), g.lineTo(a + 1.5, b + 5)) : (g.moveTo(b - 5, a - 1), g.lineTo(b + 5, a + 1.5)); g.stroke() }
    g.restore()
    // Dots by the metre: 420 mm by 420.
    for (let j = 0; j < 16; j++) for (let i = 0; i < 13; i++) dot(0.018 + (i + (j % 2) / 2) * 0.0365, 0.648 + j * 0.0146, 0.0073, 0.0036)
    // Somebody tall, and a child on his shoulders. She took it for a hat.
    bar(0xfffaee, 0, 0.88, 0.235, 0.12)
    g.save(); g.translate(0.118, 0.938); g.scale(0.0022, 0.00108); g.lineCap = g.lineJoin = 'round'
    const pen = (c, w, ...lines) => { g.strokeStyle = css(c); g.lineWidth = w; for (const [x, y, ...q] of lines) { g.beginPath(); g.moveTo(x, y); for (let i = 0; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.stroke() } }
    const ringOf = (x, y, r, c, w) => { g.strokeStyle = css(c); g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke() }
    ringOf(-3, 4, 9, PETROL, 2.6); pen(PETROL, 2.6, [-3, 14, -4, 44], [-3, 20, -20, 6, -10, -6], [-3, 20, 16, 8, 6, -6], [-12, -3, -5, -8, 3, -7, 6, -1])
    ringOf(-2, -28, 8, CORAL, 2.6); pen(CORAL, 2.6, [-2, -20, -2, -6], [-2, -16, -18, -26], [-2, -16, 14, -27], [-9, -33, -3, -38, 5, -34])
    ringOf(32, -34, 7, OCHRE, 3); pen(OCHRE, 2.4, [32, -47, 32, -51], [43, -40, 47, -43], [45, -30, 50, -29], [21, -40, 17, -43])
    g.restore()
    // Lining: ochre with fine lines.
    bar(OCHRE, 0.25, 0.885, 0.235, 0.115)
    for (let i = 0; i < 24; i++) bar(i % 3 ? HONEY : CREAM, 0.25 + i * 0.0098, 0.885, i % 3 ? 0.0011 : 0.0024, 0.115)
    // Apron: 250 mm by 380. A row of bowls, always two by two.
    g.save(); g.beginPath(); g.rect(0.5, 0.65, 0.5, 0.35); g.clip(); g.translate(0.75, 0.655); g.scale(0.00188, 0.00083)
    const bowl = (x, y, c) => {
      g.fillStyle = css(c); g.beginPath(); g.moveTo(x - 12, y - 8); g.quadraticCurveTo(x - 11, y + 8, x, y + 8); g.quadraticCurveTo(x + 11, y + 8, x + 12, y - 8); g.closePath(); g.fill()
      g.fillRect(x - 5, y + 7, 10, 4); g.fillStyle = css(CREAM); g.fillRect(x - 10.4, y - 3, 20.8, 1.8)
      g.strokeStyle = css(c, 0.85); g.lineWidth = 1.5; g.lineCap = 'round'
      for (const o of [-5, 1.5]) { g.beginPath(); g.moveTo(x + o, y - 12); g.quadraticCurveTo(x + o + 5, y - 16, x + o + 1, y - 20); g.quadraticCurveTo(x + o - 2, y - 24, x + o + 3, y - 27); g.stroke() }
    }
    for (let i = -1.5; i < 2; i++) { bowl(i * 60 - 13.5, 360 - i * i * 6, PETROL); bowl(i * 60 + 13.5, 360 - i * i * 6, CORAL) }
    g.restore()
  }),
  wear(m, B) {
    const { at, torsoBone } = B, skin = this.look.skin, hang = falling(B), fine = m.fine > 0.5, scrap = (x, y) => [0.012 + (0.46 * x) / 420, 0.645 + (0.225 * y) / 420]
    whole(m, [COAT, SLEEVE, CUFF])
    V.bare(m, B, { c: skin, low: 1290, high: 1476 })
    // The neck of a child of this scale is wide: her collar is cut on it.
    for (const q of [-1, 1]) { const up = q > 0 ? 2 : 0; ribbon(m, [[0, 1452, -79.5], [q * 38, 1450, -69], [q * 62, 1443, -22], [q * 58, 1430, 20], at(q * 0.62, 1413, 4 + up), at(0, 1390, 3 + up), at(-q * 0.3, 1364, 1.5), at(-q * 0.42, 1338, 0.5)], (t) => 25 - 8 * step(0.8, 1, t), { n: 34, c: CREAM, edge: 0xead9b8, bone: torsoBone, bow: 0.06, out: (p) => [p[0], 14, p[2] + 12] }) }
    V.crossed(m, B, { c: ROSE, band: BERRY, pipe: HONEY, lining: BERRY, from: -72, to: 47, curve: 2.5, out: 8, waist: 2, wide: 24, soft: 0.35, lie: 0.55, seed: 9, uv: (s, u, t, p) => scrap(210 + Math.atan2(p[0], p[2]) * 66, 1450 - p[1]) })
    // Skirt: gathered at the waist, in a print of dots.
    const gather = creases(17, 13), sag = creases(5, 5)
    drape(m, {
      rows: 19, cols: 92, loop: true, at: (u, t) => SKIRT(u * TAU, mix(1070, 557, t)), fold: (u, t) => (3.5 + 11 * step(0.05, 1, t)) * gather(u, t) + 5 * step(0.4, 1, t) * sag(u, 0), depth: 7,
      paint: () => ROSE, uv: (u, t) => [u * 2, 0.3 * t], bone: hang, lining: BERRY, trim: BERRY, sewn: true,
    })
    apron(m, B, hang, fine)
    jacket(m, B, hang, skin)
    for (const s of [1, -1]) {
      V.trousers(m, B, s, { c: PLUM, to: 436, loose: 13, blouse: 12, lining: blend(PLUM, 0x000000, 0.3), seed: 60 + s })
      V.shank(m, B, s, { c: skin, from: 500, to: 104 })
      foot(m, B, s, { upper: s > 0 ? HONEY : CREAM, sole: WOOD, strap: CORAL })
      heel(m, B, s, s > 0 ? HONEY : CREAM)
    }
    socks(m, B)
    return hands(m, B, { skin, scale: 0.88, nail: 0xf6b7a8, curl: 0.34 })
  },
}

// A fall of hair in one piece: locks side by side, each lapping over the next, and
// an edge that turns under. place(q, t, dy, lift) is where it goes: q across, t down.
function mane(m, tint, { place, wide, rows, seed, rise = 5, ragged = 3, slant = 3, edge = 9, tone = 0, snip = null }) {
  const d = dice(seed), locks = wide.length, all = wide.reduce((a, b) => a + b), at = [0]
  for (const w of wide) at.push(at[at.length - 1] + w / all)
  const lean = at.map((_, i) => (i && i < locks ? d(-0.36, 0.36) / locks : 0)), bow = at.map((_, i) => (i && i < locks ? d(-0.22, 0.22) / locks : 0))
  const own = array(locks, (i) => ({ hue: d(-0.12, 0.14), full: rise * d(0.75, 1.15) * mix(0.75, 1.1, clamp((wide[i] * locks) / all - 0.4)), lap: d(0.8, 2.6) * (d() < 0.5 ? -1 : 1), drop: d(-1, 1) * ragged + (snip?.[0] === i ? snip[1] : 0), slant: d(-1, 1) * slant, grain: array(9, () => d(-0.06, 0.06)) }))
  const per = m.many(9, 4), cols = locks * per + 2, main = m.many(rows, 8), under = [[0.18, -1.3, 0.8], [0.62, 1.5, 0.5], [1.15, 10, 0.32]]
  const where = (i, j) => {
    const side = i === 0 ? -1 : i === cols - 1 ? 1 : 0, n = clamp(i - 1, 0, locks * per - 1), k = (n / per) | 0, r = n - k * per, x = (r / (per - 1)) * 2 - 1, t = min(1, j / (main - 1)), u = j < main ? null : under[j - main], o = own[k], go = (e) => at[e] + lean[e] * t + bow[e] * sin(PI * t), q = mix(go(k), go(k + 1), (x + 1) / 2)
    // Keep the blunt line of the bob, with shallow scissor notches
    // opening towards the ends. Offset each crease from the centre.
    const ridge = abs(x - 0.16 * sin(k * 3.8) * (1 - x * x))
    const swell = (1 - ridge ** 1.55) ** 0.87, grown = mix(0.1, 1, step(0, 0.5, t))
    const notch = (snip ? 8.5 : 6.5) * abs(x) ** 3 - 3.6 * (1 - ridge)
    const dy = (o.drop + o.slant * x + notch) * step(0.5, 1, t) + (u ? u[1] : 0)
    return { p: place(clamp(q), t, dy, (o.full * swell + o.lap * x) * grown - edge * max(side ? 1.2 : 0, u ? u[0] : 0)), k, t, x, swell, u, side, q, r, o }
  }
  m.grid(main + 3, cols, (i, j) => {
    const w = where(i, j), a = place(clamp(w.q), max(0, w.t - 0.04), 0, 0), b = place(clamp(w.q), min(1, w.t + 0.04), 0, 0), light = clamp(0.2 + 0.6 * w.t + w.o.hue + w.o.grain[Math.round((w.r * 8) / (per - 1))] + tone + 0.1 * w.swell)
    return { p: w.p, uv: [w.q * all * 0.42 + w.k * 0.37, (1 - w.t) * 2.2], c: blend(tint.root, tint.tip, light), kind: HAIR, dir: unit(sub(b, a)), more: [0.3 * w.t ** 3, (w.u ? w.u[2] : mix(0.56, 1, w.swell ** 0.7) * mix(0.86, 1, step(0, 0.2, w.t))) * (w.side ? 0.5 : 1), 0, 0] }
  })
}

// A paper lantern no bigger than a plum, on a clip: the lamp of the yard, always lit.
function lantern(m, a, b, centre) {
  if (m.fine < 0.5) return
  const O = unit(sub(a, centre)), mid = add(a.map((v, i) => (v + b[i]) / 2), O, 3)
  cord(m, [add(a, O, -3), mid, add(b, O, -3)], 3.4, { n: 14, sides: 8, c: CORAL, kind: LEATHER, flat: 0.55, out: () => O })
  for (const t of [0.22, 0.78]) V.ball(m, add(a.map((v, i) => mix(v, b[i], t)), O, 3.4), 2.1, HONEY)
  const P = add(add(a, O, 5), [1, -4, 0]), r = 10.5, h = 10, n = m.many(15, 9), k = m.many(24, 12)
  cord(m, [add(P, [0, 5, -1]), add(P, [0, -2, 0])], 0.9, { n: 5, sides: 5, c: DARK, twist: 0 })
  m.grid(n, k, (i, j) => { const v = mix(0.32, PI - 0.32, j / (n - 1)), f = (i / k) * TAU, rib = abs(sin(j * PI / 2)), R = r * sin(v) ** 0.8 * (0.95 + 0.05 * rib); return { p: [P[0] + R * cos(f), P[1] - 3 - h + h * cos(v), P[2] + R * sin(f)], c: rib > 0.5 ? 0xffb347 : 0xe07a2c, kind: LEATHER, sway: 0.12 } }, { loop: true })
  for (const y of [-3.4, -22.4]) cord(m, [add(P, [0, y + 1.6, 0]), add(P, [0, y - 1.6, 0])], 4.6, { n: 5, sides: 10, c: DARK, kind: LEATHER, twist: 0, close: false })
  for (const x of [-1.3, 0, 1.3]) cord(m, [add(P, [x * 0.5, -23, 0]), add(P, [x, -32, 0.4])], 0.9, { n: 6, sides: 5, c: CORAL, twist: 0 })
}

function apron(m, B, hang, fine) {
  const slack = creases(3, 5), half = 0.74, H = (u) => mix(-half, half, u), low = (u) => 664 + 44 * abs(2 * u - 1) ** 6
  const on = (h, y, o = 0) => SKIRT(h, y, 15 + 7 * step(1060, 800, y) + o)
  drape(m, { rows: 20, cols: 30, at: (u, t) => on(H(u), mix(1072, low(u), t)), fold: (u, t) => 5.5 * step(0.12, 1, t) * slack(u, t) + 2.2 * step(0.22, 0, t) * crest(u * 58), depth: 6, paint: () => CREAM, uv: (u, t, p) => [0.51 + 0.48 * u, 0.655 + 0.00083 * (1072 - p[1])], bone: hang, lining: 0xe3d2b2, trim: OCHRE })
  // Its string, tied in front: she cannot reach behind.
  drape(m, { rows: 6, cols: 48, loop: true, at: (u, t) => SKIRT(u * TAU, mix(1052, 1080, t), 17 + 2.5 * sin(PI * t)), paint: () => OCHRE, bone: B.torsoBone, lining: blend(OCHRE, 0x000000, 0.3), trim: blend(OCHRE, 0x5a2a10, 0.25), fold: (u, t) => 1.6 * abs(sin(t * PI * 2 + 0.6 * sin(u * TAU * 3))), depth: 4, inside: false })
  const K = SKIRT(-0.06, 1064, 22), rim = blend(OCHRE, 0x5a2a10, 0.28), tied = (pts, w, n) => ribbon(m, pts.map((p) => add(K, p)), w, { n, c: OCHRE, edge: rim, bone: B.torsoBone, out: () => [0, 0.05, 1], bow: 0.16 })
  for (const s of [-1, 1]) {
    ribbon(m, [[0, 0, 0], [s * 15, 11, 7], [s * 35, 13, 9], [s * 42, 1, 7], [s * 33, -10, 6], [s * 14, -5, 5], [0, 0, 0]].map((p) => add(K, p)), (t) => 19 - 8 * abs(2 * t - 1) ** 4, { n: 26, c: OCHRE, edge: rim, bone: B.torsoBone, out: (o) => sub(o, add(K, [s * 22, 2, -4])) })
    tied([[s * 2, -2, 3], [s * 9, -26, 7], [s * (s > 0 ? 20 : 13), s > 0 ? -58 : -72, 9]], (t) => 11 + 5 * t, 14)
  }
  cord(m, [add(K, [0, 9, 3]), add(K, [0, 0, 8]), add(K, [0, -9, 3])], 7.6, { n: 9, sides: 10, c: OCHRE, bone: B.torsoBone, flat: 0.7, out: () => [0, 0, 1] })
  pocket(m, on, hang, fine)
}

// The pocket, a scrap of the dress, and what the day has put in it.
function pocket(m, on, hang, fine) {
  const top = 948, deep = 88, mid = 0.07, width = 0.41, puff = (u, v) => 2.5 + (1 - abs(u) ** 3.2) * mix(17, 24, step(0.2, 1, v)) * step(-0.05, 0.42, v)
  const skinOf = (u, v, o = 0) => { const h = mid + u * width * mix(0.86, 1, v) * (1 - 0.13 * step(0.22, 0, v)), p = on(h, top - deep * (1 - v) + 5 * abs(u) ** 3 * (1 - v) - 7 * (1 - u * u) * step(0.6, 1, v), 2), N = [sin(h * 0.8), 0, cos(h * 0.8)]; return add(p, N, puff(u, v) + o) }
  const rows = m.many(12, 5), cols = m.many(21, 9), U = (i) => (i / (cols - 1)) * 2 - 1
  m.grid(rows, cols, (i, j) => { const p = skinOf(U(i), j / (rows - 1)); return { p, uv: [0.05 + 0.13 * (U(i) + 1), 0.66 + 0.055 * (1 - j / (rows - 1))], c: ROSE, kind: CLOTH, shade: 0.82 + 0.18 * step(0, 0.35, j / (rows - 1)), bone: hang(p) } })
  m.grid(m.many(5, 3), cols, (i, j) => { const k = j / (m.many(5, 3) - 1), p = add(skinOf(U(i), 1, -3 - 9 * k), [0, -30 * k, 0]); return { p, c: BERRY, kind: CLOTH, shade: 0.55 - 0.3 * k, bone: hang(p) } }, { flip: true })
  cord(m, array(15, (i) => skinOf((i / 14) * 2 - 1, 1, -1)), 3.3, { n: 30, sides: 7, c: OCHRE, bone: hang, twist: 0 })
  if (fine) for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const v = 0.08 + i * 0.13, a = skinOf(s * 0.88, v, 0.5), b = skinOf(s * 1.01, v + 0.035, 1.2); cord(m, [a, b], 1.3, { n: 4, sides: 4, c: HONEY, bone: hang, twist: 0 }) }
  if (!fine) return
  const M = skinOf(0, 1, -10), hold = hang(M), stay = () => hold, X = unit([1, 0, -0.1]), Y = unit([0, 1, -0.02]), N = cross(X, Y)
  // The drawing, folded in four.
  const paper = (at, turn, w, h, uv, tone) => { const A = add(X.map((v) => v * cos(turn)), Y, sin(turn)), C = add(Y.map((v) => v * cos(turn)), X, -sin(turn)); for (const back of [0, 1]) m.grid(7, 7, (i, j) => { const x = i / 3 - 1, y = j / 3 - 1; return { p: add(add(add(at, A, x * w), C, y * h), N, 2.6 * abs(x) - 1.6 * abs(y) - back * 1.2), uv: uv && !back ? [0.118 + 0.116 * x, 0.94 - 0.058 * y] : undefined, c: tone, kind: CLOTH, shade: back ? 0.7 : 1 - 0.1 * bell(x / 0.2), bone: hold } }, { flip: !!back }) }
  paper(add(M, [14, 12, -3]), -0.16, 30, 40, false, 0xe9dcc0)
  paper(add(M, [12, 10, 0]), -0.08, 29, 39, true, 0xfffaee)
  // A swallow's feather.
  const F0 = add(M, [-24, -26, 2]), F1 = add(M, [-52, 92, 8]), quill = (t) => add(add(F0, sub(F1, F0), t), [-9 * sin(PI * t) * -1, 0, 5 * sin(PI * t)])
  cord(m, array(7, (i) => quill(i / 6)), (t) => 1.5 - 1.1 * t, { n: 16, sides: 5, c: 0xe9e2d2, bone: stay, twist: 0, kind: LEATHER })
  for (const s of [-1, 1]) m.grid(18, 5, (i, j) => {
    const t = mix(0.3, 1.03, j / 17), k = i / 4, w = (s < 0 ? 8 : 12.5) * sqrt(max(0, 1 - max(0, (t - 0.62) / 0.41) ** 2)) * step(0.26, 0.42, t), o = quill(t), nick = s > 0 && abs(t - 0.66) < 0.02 ? 0.45 : 1
    return { p: add(add(add(o, X, s * w * k * nick), Y, 7 * k * k), N, -3.5 * k * k + 0.6), c: t > 0.9 ? 0x2b3a5c : blend(0x3b5a86, 0x24304e, k * 0.7 + 0.25 * (j % 2)), kind: LEATHER, bone: hold }
  }, { flip: s < 0 })
  // The red one cheats.
  osselet(m, add(M, [-11, 13, 6]), [unit([0.55, 0.8, 0.1]), unit([-0.8, 0.55, 0]), N], 12, 0xcf2f35, hold)
  osselet(m, add(M, [-31, 9, 3]), [unit([-0.5, 0.85, 0.1]), unit([0.85, 0.5, 0]), N], 11, 0xf4e8cf, hold)
}

// The courier's jacket: shoulders too low, cuffs rolled twice.
function jacket(m, B, hang, skin) {
  const edge = track([[736, 102], [900, 84], [1060, 66], [1200, 57], [1330, 55], [1446, 46]]), TOP = 1446
  const on = (h, y, o = 0) => { const k = step(1190, 1300, y), a = LOOSE(h, min(y, 1310), o), b = B.at(h, max(y, 1180), 23 - 7 * step(1370, 1446, y) + o); return [mix(a[0], b[0], k), y, mix(a[2], b[2], k)] }
  const known = new Map(), rim = (y) => { const k = Math.round(y); if (!known.has(k)) known.set(k, across(on, edge(k), k, 0)); return known.get(k) }
  const slack = creases(8, 9), deep = creases(23, 7), hem = (h) => 738 + 31 * cos(h) + 24 * sin(h * 3 + 1), paintAt = (y) => 0.315 + (0.31 * (TOP - y)) / 716
  const place = (u, t) => { const e0 = rim(mix(740, TOP, t)), h0 = mix(e0, TAU - e0, u), y = mix(hem(h0), TOP, t), e = rim(y); return [mix(e, TAU - e, u), y] }
  drape(m, {
    rows: 28, cols: 76, at: (u, t) => on(...place(u, t)), depth: 7,
    fold: (u, t) => { const y = mix(740, TOP, t), free = step(0.045, 0.13, u) * step(0.955, 0.87, u); return free * ((4 * step(1390, 1270, y) + 13 * step(1240, 830, y)) * slack(u + 0.035 * sin(t * 5), 0.5) + 6 * step(1040, 1180, y) * step(1400, 1290, y) * deep(u * 0.9 + t * 0.25, 0)) },
    paint: () => COAT, uv: (u, t) => { const [h, y] = place(u, t); return [h / TAU, paintAt(y)] }, bone: hang, lining: OCHRE, trim: PETROL,
  })
  // Collar band, down both fronts, standing away from the neck behind.
  const W = 33, X = [-0.04, 0, 0.1, 0.12, 0.5, 0.88, 0.9, 1, 1.03], steps = 30, nape = 13, e1 = rim(TOP), spread = (x, h, y, k) => { const q = on(h, y - W * 0.95 * x * k); return (W * (x - 0.12) * (1 - 0.35 * k)) / hypot(q[0], q[2]) }
  const line = [...array(steps, (i) => ({ s: 1, y: mix(hem(0.6) - 2, TOP, i / (steps - 1)) })), ...array(nape, (i) => ({ s: 0, f: (i + 1) / (nape + 1) })), ...array(steps, (i) => ({ s: -1, y: mix(TOP, hem(-0.6) - 2, i / (steps - 1)) }))]
  m.grid(line.length, X.length, (i, j) => {
    const { s, y, f } = line[j], x = X[i], out = x < 0 ? -5 : x > 1 ? -1 : 3 + 4 * sin(PI * clamp(x)) ** 0.7
    let p
    if (s) { const k = step(1330, TOP, y), h = rim(y); p = on(s * (h + spread(x, h, y, k)), y - W * 0.95 * x * k + 7 * k * (1 - x), out + 2 * k) }
    else { const h = e1 + spread(x, e1, TOP, 1); p = on(mix(h, TAU - h, f), TOP - W * 0.95 * x + 7 * (1 - x) + mix(20, 25, x) * sin(PI * f) ** 0.6, out + 2 + sin(PI * f) ** 0.6 * mix(16, 4, x)) }
    return { p, c: x > 0.1 && x < 0.9 ? PETROL : HONEY, kind: CLOTH, bone: hang(p), shade: x > 0.1 && x < 0.9 ? 0.94 + 0.06 * sin(PI * x) : 0.95 }
  })
  // Held by a wooden toggle and a string she knotted herself.
  const eye = (s) => on(s * (rim(1262) + 0.13), 1262, 8), P = add(on(0, 1246, 0), [2, 0, 14])
  cord(m, [eye(1), add(P, [30, -1, 0]), add(P, [16, -1, 0]), add(P, [6, 0, 1])], 2.2, { n: 12, sides: 6, c: CORAL, bone: B.torsoBone, twist: 10 })
  cord(m, [eye(-1), add(P, [-32, -3, 0]), add(P, [-16, -2, 0]), add(P, [-4, 0, 1])], 2.2, { n: 12, sides: 6, c: HONEY, bone: B.torsoBone, twist: 10 })
  cord(m, [add(P, [-13, -3, 3]), add(P, [0, 0, 5]), add(P, [13, 3, 3])], (t) => 4.2 + 1.8 * sin(PI * t), { n: 12, sides: 9, c: WOOD, kind: LEATHER, bone: B.torsoBone })
  m.bone = [[BONE.chest, 1]]
  for (const s of [-1, 1]) V.ball(m, eye(s), 4, s > 0 ? CORAL : HONEY, 0, CLOTH)
  m.bone = null
  for (const s of [1, -1]) arm(m, B, s, skin)
}
// The left sleeve has slipped: it comes down almost to the wrist.
function arm(m, B, s, skin) {
  const S = s > 0 ? 'L' : 'R', X = s * B.armX, to = s > 0 ? 938 : 1004, high = s > 0 ? 46 : 56, cut = track([[0, 5, 8], [0.03, 21, 29], [0.08, 34, 44], [0.16, 44, 54], [0.3, 60, 67], [0.55, 70, 76], [0.8, 73, 83], [1, 59, 67]]), wide = creases(43 + s, 6)
  const bone = (p) => { const c = 0.46 * step(1345, 1431, p[1]), q = 0.94 * step(1136, 1036, p[1]); return [[BONE.chest, c], [BONE['arm' + S], (1 - c) * (1 - q)], [BONE['hand' + S], (1 - c) * q]] }
  const tube = (u, y, x, z) => [X + cos(u * TAU) * x, y, sin(u * TAU) * z - 3]
  drape(m, {
    rows: 30, cols: 32, loop: true, at: (u, t) => { const [x, z] = cut(t), p = tube(u, mix(1398, to, t), x, z); p[0] -= s * 15 * (1 - step(0, 0.24, t)); return p },
    fold: (u, t) => { const y = mix(1398, to, t), inner = 0.5 + 0.5 * cos(u * TAU + (s > 0 ? PI : 0)); return 5 * wide(u, t) * step(0.14, 0.45, t) + 6.5 * crest((y - 1087) / 6.4 + 2.1 * sin(u * TAU + 0.7)) * bell((y - 1078) / 52) * (0.35 + 0.65 * inner) + 3 * crest(t * 21 + 2.6 * sin(u * TAU)) * step(0.3, 0.5, t) },
    depth: 6, paint: () => SLEEVE, uv: (u, t) => [(s > 0 ? 0.25 : 0.75) + 0.19 * (abs(2 * u - 1) - 0.5), 0.334 + 0.17 * t], bone, lining: OCHRE, trim: OCHRE, sewn: true, inside: false,
  })
  // Two turns of cloth, lining outside.
  const turn = track([[0, -9, 34], [0.07, -4, 0], [0.13, 3, -5], [0.2, 10, -3], [0.3, 15, high * 0.12], [0.42, 15.5, high * 0.36], [0.52, 11, high * 0.52], [0.62, 14, high * 0.66], [0.76, 13, high * 0.9], [0.86, 8, high + 3], [0.94, 2, high], [1, -4, high - 8]]), [ex, ez] = cut(1), pinch = creases(77 + s, 8), lean = (u) => 5 * cos(u * TAU + 0.8 * s)
  drape(m, { rows: 21, cols: 36, loop: true, at: (u, t) => { const [o, y] = turn(t); return tube(u, to + y + lean(u) * step(0.1, 0.3, t), ex + 2 + o, ez + 2 + o) }, fold: (u, t) => 2.6 * pinch(u + 0.03 * sin(t * 9), 0) * sin(PI * t), depth: 5, paint: () => CUFF, uv: (u, t) => [0.252 + 0.23 * u, 0.89 + 0.1 * t], bone })
  // Her own sleeve below, then the arm.
  const own = V.forearm(B, s)
  drape(m, { rows: 7, cols: 24, loop: true, at: (u, t) => own(u, mix(to + 26, to - 24 + 3 * sin(u * TAU), t), 8 + 2 * t), fold: (u, t) => 2.4 * wide(u + 0.2, 0) * t, paint: () => BERRY, uv: (u, t) => [0.02 + 0.3 * u, 0.7 + 0.028 * t], bone, lining: BERRY, trim: BERRY, sewn: true })
  V.tight(m, B, s, { c: skin, from: to + 60, kind: SKIN, folds: 0 })
  if (s < 0) for (const [y, c, k] of [[866, CORAL, 0], [860, OCHRE, 1.5], [854, PETROL, 3]]) cord(m, array(17, (i) => own(i / 16, y + 2 * sin((i / 16) * TAU + k), 2.6)), 2.3, { n: 30, sides: 6, c, bone: B.armBone(s), twist: 18, close: false })
}

// The round of a heel closes the sock behind.
function heel(m, B, s, c) {
  const rows = m.many(7, 4), cols = m.many(14, 7), bone = [[BONE[s > 0 ? 'footL' : 'footR'], 1]]
  m.grid(rows, cols, (i, j) => { const v = (j / (rows - 1)) * (PI / 2), f = (i / cols) * TAU, r = sin(v) / (abs(cos(f)) ** 2.5 + abs(sin(f)) ** 2.5) ** 0.4; return { p: [s * B.legX + 20.4 * cos(f) * r, 49 + 15.4 * sin(f) * r, -57.4 - 3.6 * cos(v)], c, kind: CLOTH, shade: 0.86 + 0.14 * sin(f), bone } }, { loop: true })
}
// Two socks, not of the same pair. The left one gave up long ago.
function socks(m, B) {
  const R = V.calf(B, -1), L = V.calf(B, 1), band = track([[0, 0], [0.12, 0.157], [0.151, 0.163], [0.24, 0.237], [0.271, 0.243], [0.33, 0.317], [0.361, 0.323], [0.45, 0.397], [0.481, 0.403], [1, 1]]), at = (t) => band(t)[0], stripe = (t) => ((t > 0.16 && t < 0.24) || (t > 0.32 && t < 0.4) ? PETROL : CREAM)
  drape(m, { rows: 34, cols: 22, loop: true, at: (u, t) => R(u, mix(346, 100, at(t)), 4 + 1.5 * step(0.7, 1, at(t))), fold: (u, t) => 0.9 * abs(sin(u * PI * 11)) + 2.6 * crest(at(t) * 36 + sin(u * TAU)) * step(0.72, 0.9, at(t)), paint: (u, t) => stripe(at(t)), bone: B.legBone(-1), depth: 4 })
  drape(m, { rows: 9, cols: 22, loop: true, at: (u, t) => { const f = track([[0, 3, 350], [0.2, 9, 354], [0.45, 11, 342], [0.8, 10, 324], [1, 5, 318]])(t); return R(u, f[1], f[0]) }, fold: (u) => 1.2 * abs(sin(u * PI * 22)), paint: () => PETROL, bone: B.legBone(-1), lining: PETROL, inside: false })
  const crumple = creases(91, 5)
  drape(m, {
    rows: 36, cols: 26, loop: true, at: (u, t) => L(u, mix(206 + 9 * sin(u * TAU + 0.8), 98, t), mix(7, 9, t) + 5 * sin(PI * t)), depth: 5,
    fold: (u, t) => 8.5 * crest(t * 21 + 1.5 * sin(u * TAU + 0.5) + 0.8 * sin(u * TAU * 2 + 2)) * sin(PI * clamp(t * 0.9 + 0.12)) + 3 * crumple(u, t), paint: (u, t) => (t < 0.12 ? CORAL : (t * 21 + 1.5 * sin(u * TAU + 0.5)) % (TAU * 1.0) < 1.5 ? 0xf6dca4 : HONEY), bone: B.legBone(1), lining: CORAL, trim: CORAL,
  })
  // A patch on the knee that meets the ground first.
  const N = m.many(9, 5), knee = (u, v) => L(0.25 + (u - 0.5) * 0.19, mix(474, 536, v), 30 - 5 * (abs(2 * u - 1) ** 4 + abs(2 * v - 1) ** 4))
  m.grid(N, N, (i, j) => ({ p: knee(i / (N - 1), j / (N - 1)), c: OCHRE, kind: CLOTH, bone: B.legBone(1)([0, mix(474, 536, j / (N - 1)), 0]) }))
  if (m.fine > 0.5) for (let i = 0; i < 6; i++) for (const e of [0.03, 0.97]) for (const q of [0, 1]) { const k = 0.1 + i * 0.16, a = q ? knee(k, e) : knee(e, k), o = q ? [0, 5, 0] : [4.5, 0, 0], F = [0, 0, 1.4]; cord(m, [add(add(a, o), F), add(add(a, o, -1), F)], 1.2, { n: 4, sides: 4, c: CREAM, bone: B.legBone(1), twist: 0 }) }
}
