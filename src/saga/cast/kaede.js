import { clasp } from './parements.js'
import { mix, clamp, step, bell, abs, sin, cos, sqrt, hypot, max, min, PI, TAU, array, add, sub, unit, cross, track, blend } from './moule.js'
import { METAL, LEATHER, CLOTH } from './matiere.js'
import { body, build, drape, cord, ribbon, foot, hands, creases, crest, BONE, WAIST, SHOULDER, ELBOW, WRIST, HIP, KNEE, ANKLE } from './corps.js'
import { sheet, maple, MAPLE } from './tissu.js'
import { face, ears } from './tete.js'
import { comb } from './cheveux.js'

// Kaede: plum hair twisted up on two gold pins, a maple leaf, garnet and cream.
const CREAM = 0xfff1d8, GARNET = 0xa61c3c, WINE = 0x74142f, GOLD = 0xe6b450, PLUM = 0x3b2540, NIGHT = 0x2a1a30, WRAP = 0xeadcc2

const blend3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t))
// Jewels vanish with the distance.
const drop = (m, at, r, h, c, sway = 0, kind = METAL) => m.fine > 0.5 && m.grid(m.many(r < 2 ? 5 : 9, 5), m.many(r < 2 ? 6 : 12, 5), (i, j) => {
  const n = m.many(r < 2 ? 5 : 9, 5) - 1, v = (j / n) * PI, f = (i / m.many(r < 2 ? 6 : 12, 5)) * TAU, w = r * sin(v) * (h > r ? 0.55 + 0.45 * step(0, 0.9, j / n) : 1)
  return { p: [at[0] + w * cos(f), at[1] + h * cos(v), at[2] + w * sin(f)], c, kind, sway }
}, { loop: true })
const ball = (m, at, r, c, sway = 0) => drop(m, at, r, r, c, sway)
// A maple leaf cut in lacquer: raised along its veins, rimmed in gold.
function leaf(m, at, X, Y, N, r, turn, c, rim, bone = null) {
  const n = MAPLE.length, put = (x, y, h) => { const a = x * cos(turn) - y * sin(turn), b = x * sin(turn) + y * cos(turn); return add(add(add(at, X, a * r), Y, b * r), N, h * r) }
  for (const [k0, k1, h0, h1, tone] of [[0.02, 0.84, 0.2, 0.1, c], [0.84, 1, 0.13, 0.09, rim], [1, 0.98, 0.09, -0.02, rim]])
    m.grid(2, n, (i, j) => { const [x, y] = MAPLE[i], k = j ? k1 : k0; return { p: put(x * k, y * k, (j ? h1 : h0) - 0.05 * hypot(x, y)), c: tone, bone: bone?.(), kind: tone === rim ? METAL : LEATHER, shade: j || k0 > 0.5 ? 1 : 0.75 } }, { loop: true })
}

export const kaede = {
  id: 'kaede', scale: 0.985, head: 1.05,
  build: build({ bust: 1, hips: 1 }),
  // A grown woman who leads a team: longer face, narrower eyes.
  face: face({ length: 0.99, width: .996, jaw: .962, chin: 0.965, cheek: 1.48, eye: { x: 33.6, y: 84.6, w: 40.1, up: 10.65, low: 5.44, tilt: 7.8, peak: 1.09, arc: 0.64 }, brow: { y: 108.85, arch: 7.83, tilt: 4.86, thick: 4.29, peak: 0.72 }, nose: { y: 46.5, out: 12.5, bridge: 1.27, wide: 0.88 }, mouth: { y: 27.1, w: 18.28, upper: 2.38, lower: 3.23, curl: 3.45, asymmetry: 1.65 } }),
  irisSize: 9.2,
  iris: [0x3a1238, 0x94406f, 0xe88a86, 0xffd6a6],
  look: {
    skin: 0xf8d3ba, blush: 0xec8f88, shade: 0xcf8a7a, shadow: 0xb4566a, lash: 0x2a1526, fold: 0x9a5550, brow: 0x54304a, lip: 0xd6606f, seam: 0x7a2f3c,
    white: 0xffffff, rim: 0xe6a898, inner: 0xb8545c, throat: 0x4a1a24, teeth: 0xfbf4ee, tongue: 0xd4737a, mark: [-39, 61], lashes: 1.34,
  },
  hair: { root: 0x2f1629, tip: 0x71405f },
  comb(m, H) {
    ears(m, this.face, H, this.look)
    const c = comb(m, H, this.hair), { ring, clump, lock } = c
    const knot = [0, 217, -69]
    const line = (a) => (a < 0.75 ? 172 - 10 * step(0.1, 0.75, a) - 2 * step(0.12, 0, a) : a < 1.45 ? mix(162, 74, step(0.75, 1.3, a)) : a < 1.62 ? mix(74, 112, step(1.45, 1.6, a)) : a < 2 ? mix(112, 60, step(1.62, 2, a)) : mix(60, 22, step(2, 2.7, a)))
    c.pulled(knot, line, { lift: 6.5 })
    c.bun(add(knot, unit(sub(knot, c.centre)), 29), 48)
    // Two locks wrap the foot of the bun.
    const ax = unit(sub(knot, c.centre)), ex = unit(cross([0, 1, 0.001], ax)), ey = cross(ax, ex), foot = add(knot, ax, 6)
    for (const [r, from, turn, up] of [[34, 0.4, 5.2, 2], [31, 3.6, 5.0, 8]]) lock(array(9, (i) => { const f = from + (i / 8) * turn; return add(add(add(foot, ex, cos(f) * r), ey, sin(f) * r), ax, up + 3 * sin(f * 2)) }), { w: 15, thick: 0.5, n: 26, root: 0.5, tip: 6, ao: 0.9, out: (p) => add(sub(p, foot), ax, 12) })
    // A rising part, tucked high on one side. The opposite bank arcs well
    // clear of the temple before the last two blades turn towards the eye.
    const front = { thick: 0.2, sway: 0.43, root: 0.36, sides: 8, n: 22, tip: 2.55 }
    const arc = (points, w, tone, turn, seed) => clump(points.map(([a, y, h]) => ring(a, y, h)),
      { ...front, w, tone, turn, kids: 1 }, seed)
    arc([[0.15, 196, 8], [-0.24, 199, 19], [-0.72, 174, 24], [-1.02, 133, 27], [-1.2, 82, 24], [-1.09, 29, 22]], 36, -0.24, 0.22, 2)
    arc([[0.14, 195, 10], [-0.23, 194, 21], [-0.55, 159, 26], [-0.76, 118, 22], [-0.89, 79, 19], [-0.82, 50, 16]], 35, -0.04, 0.12, 1)
    arc([[0.15, 191, 8], [-0.12, 181, 21], [-0.32, 150, 24], [-0.21, 121, 20], [-0.09, 101, 14]], 27, 0.12, -0.2, 3)
    arc([[0.13, 189, 7], [0.0, 174, 17], [-0.11, 144, 23], [-0.11, 115, 21], [-0.025, 99, 13]], 13, 0.24, 0, 12)
    arc([[0.15, 196, 9], [0.52, 197, 15], [0.91, 174, 15], [1.34, 157, 17], [1.84, 150, 14], [2.28, 163, 9]], 41, -0.17, 0.13, 5)
    arc([[0.16, 193, 9], [0.47, 186, 16], [0.78, 153, 20], [1.01, 115, 18], [1.08, 79, 16], [0.95, 48, 14]], 34, 0.04, -0.23, 4)
    arc([[0.16, 189, 9], [0.33, 176, 17], [0.53, 144, 19], [0.61, 110, 16], [0.59, 83, 13]], 19, 0.18, 0.06, 6)
    lock([ring(0.15, 188, 5), ring(0.03, 199, 14), ring(-0.47, 205, 20), ring(-1.04, 190, 25),
      ring(-1.4, 176, 20), ring(-1.92, 175, 14)], { ...front, w: 26, turn: 0.25, tone: 0.19 })
    // A loose loop from the crown and two fine points on the brow.
    lock([ring(0.13, 201, 9), ring(-0.4, 196, 20), ring(-0.94, 165, 34), [-108, 126, 62],
      [-115, 81, 58], [-102, 52, 61], [-91, 44, 60]], { ...front, w: 6, root: 0.26, tone: 0.44, sway: 0.74 })
    lock([ring(0.12, 197, 8), ring(-0.12, 183, 20), ring(-0.48, 140, 28), ring(-0.57, 105, 20), ring(-0.58, 84, 13)], { ...front, w: 7, tone: 0.28 })
    lock([ring(0.15, 193, 7), ring(0.32, 170, 15), ring(0.42, 143, 19), ring(0.46, 112, 14)], { ...front, w: 6, tone: 0.36 })
    // Long loose locks before the ears, short ones on the nape.
    for (const s of [1, -1]) {
      const X = (x, y, z) => [s * x, y, z]
      clump([ring(s * 1.1, 134, 6), ring(s * 1.15, 98, 11), ring(s * 1.12, 56, 13), X(69, 14, 40), X(64, -22, 49), X(73, -64, 56), X(65, -104, 62)], { w: 17, thick: 0.3, n: 24, tip: 2.8, sway: 1, tone: 0.16, kids: 1 }, 7 + s)
      clump([ring(s * 1.24, 128, 5), ring(s * 1.28, 88, 11), ring(s * 1.24, 48, 14), X(68, 8, 22), X(67, -32, 28)], { w: 10, thick: 0.42, n: 18, tip: 2, sway: 1, tone: -0.3, kids: 2 }, 10 + s)
      lock([ring(s * 0.67, 179, 9), ring(s * 0.94, 135, 18), ring(s * 1.05, 93, 21), X(82, 43, 47), X(89, 29, 38)], { w: 11, thick: 0.29, n: 19, tip: 1.6, sway: 0.6, tone: 0.36 })
      for (const [a, y, w, len] of [[2.45, 34, 6, 46], [2.8, 28, 7, 62], [3.05, 26, 5, 40]]) lock([ring(s * a, y + 12, 3), ring(s * a, y - 4, 6), add(ring(s * a, y - 4, 9), [s * 3, -len * 0.5, 0]), add(ring(s * a, y - 4, 8), [s * 1, -len, 3])], { w, thick: 0.4, sway: 0.8, n: 12, tip: 1.8 })
    }
    // Three gold pins cross the knot; a maple leaf in red lacquer hides where they meet.
    const gold = { c: GOLD, kind: METAL, bone: null }, heart = add(knot, ax, 22)
    const pin = (from, to, bead) => {
      cord(m, [from, blend3(from, to, 0.5), to], (t) => 1.5 + 0.5 * t, { ...gold, n: 12, sides: 7, bone: () => null })
      ball(m, to, bead, GARNET)
      ball(m, add(to, unit(sub(to, from)), bead * 0.9), bead * 0.45, GOLD)
      ball(m, add(to, unit(sub(to, from)), -bead * 0.9), bead * 0.5, GOLD)
    }
    pin(add(heart, [-62, -26, 4]), add(heart, [121, 51, 34]), 7.8)
    pin(add(heart, [-39, -32, 4]), add(heart, [83, 74, 42]), 6.9)
    pin(add(heart, [-58, 12, 12]), add(heart, [113, 15, 42]), 5.6)
    const at = add(heart, [83, 33, 54]), N = unit([0.46, 0.18, 0.9]), X = unit(cross([0, 1, 0], N)), Y = cross(N, X)
    leaf(m, at, X, Y, N, 42, 0.35, GARNET, GOLD)
    leaf(m, add(add(at, Y, -15), X, 13), X, Y, N, 15, -0.9, 0xd9823a, GOLD)
    for (const [k, x, len] of [[0, 4, 51], [1, 12, 38], [2, 20, 65]]) {
      const top = add(add(add(at, Y, -12), X, x), N, 2.5)
      cord(m, [top, add(top, [0, -len, 0])], 1.2, { ...gold, n: 8, sides: 5 })
      for (let q = 0; q < len / 10; q++) ball(m, add(top, [0, -10 * q, 0]), 2.1, GOLD, 0.5 * q * 10 / len)
      ball(m, add(top, [0, -len - 2, 0]), 3, k === 1 ? GOLD : GARNET, 0.5)
    }
    for (const s of [1, -1]) {
      const lobe = [s * 77.5, 56, 0]
      ball(m, lobe, 2.3, GOLD)
      ball(m, add(lobe, [s * 0.5, -8, 0]), 1.5, GOLD, 0.2)
      drop(m, add(lobe, [s * 0.8, -20, 0]), 4.2, 9, GOLD, 0.35)
    }
  },
  // u runs round the piece; v is one strip of the sheet per garment.
  sheet: (size = 1) => sheet(1024 * size, (g) => {
    const cols = [[0xffbe66, 0xe6b450], [0xf87545, 0xffc333], [0xffe6bc, 0xec813c], [0xe19a39, 0xe55239]]
    // 0 to .3: hem of the coat, leaves falling into a drift.
    const leaf = (x, y, r, a, k) => { for (const o of [-1, 0, 1]) maple(g, x + o, y, r, a, cols[k % 4][0], cols[k % 4][1], 0.07, 1, 1.3) }
    let q = 5
    const d = (a, b) => { q = (q * 16807) % 2147483647; return a + ((b - a) * q) / 2147483647 }
    for (let i = 0; i < 33; i++) { const y = 0.29 - 0.27 * d(0, 1) ** 2.1, big = mix(0.022, 0.048, (y - 0.02) / 0.27); leaf(d(0, 1), y - 0.012, big * d(0.8, 1.2), d(-3, 3), i) }
    g.fillStyle = '#e6b450'
    for (const y of [0.291, 0.2965]) g.fillRect(0, y, 1, 0.002)
    // .32 to .5: hem of the sleeves.
    for (let i = 0; i < 15; i++) { const y = 0.49 - 0.15 * d(0, 1) ** 1.8, size = d(0.026, 0.05), turn = d(-3, 3); for (const o of [-1, 0, 1]) maple(g, (i * 0.618) % 1 + o, y - 0.012, size, turn, cols[i % 4][0], cols[i % 4][1], 0.07, 1, 0.55) }
    // .52 to .7: brocade of the obi.
    g.save()
    g.beginPath(); g.rect(0, 0.52, 1, 0.18); g.clip()
    for (let i = -1; i < 26; i++) for (let j = 0; j < 5; j++) {
      const x = (i + (j % 2) / 2) / 25, y = 0.535 + j * 0.0385
      g.strokeStyle = 'rgba(230,180,80,.5)'; g.lineWidth = 0.0016
      g.beginPath(); g.moveTo(x - 0.02, y); g.lineTo(x, y - 0.0193); g.lineTo(x + 0.02, y); g.lineTo(x, y + 0.0193); g.closePath(); g.stroke()
      maple(g, x, y + 0.002, 0.0095, 0, 0xe6b450, null, 0.1, 1, 0.82)
    }
    g.restore()
  }),
  wear(m, B) {
    const { at, angle, torsoBone, armBone, legBone, b } = B, one = (name) => () => [[BONE[name], 1]]
    // A dark close-fitting layer up to the throat.
    drape(m, { rows: 13, cols: 40, loop: true, at: (u, t) => at(u * TAU, mix(1130, 1468, t), 3 - 2 * t), paint: (u, t) => PLUM, bone: torsoBone })
    const throat = (u, t, o = 0) => at(u * TAU, mix(1436, 1474, t) - 7 * cos(u * TAU), 4.5 + 1.5 * t + o)
    drape(m, { rows: 4, cols: 40, loop: true, at: throat, paint: () => NIGHT, bone: torsoBone, lining: NIGHT, thick: 2, inside: false })
    cord(m, array(29, (i) => throat(i / 28, 1, -1)), 2.1, { n: 60, sides: 7, c: GOLD, bone: torsoBone, close: false })
    // The coat: two fronts crossing, left over right.
    const low = 1046, top = 1444, edge = (y) => mix(-60, 44, clamp((y - low) / (top - low)) ** 0.72), pleat = creases(4, 17), soft = creases(9, 9)
    const out = (y, s) => 11 + (s > 0 ? 3 : 0) + 3 * step(1200, 1080, y) - 4 * step(1370, 1440, y)
    for (const s of [-1, 1]) drape(m, {
      rows: 26, cols: 34,
      at: (u, t) => { const y = mix(low, top, t); return at(s * mix(PI + 0.03, s * angle(s * edge(y), y, out(y, s)), u), y, out(y, s)) },
      fold: (u, t) => { const y = mix(low, top, t); return step(0, 0.09, u) * 6.5 * pleat(u * 0.5 + (s > 0 ? 0.5 : 0), 1) * step(1215, 1070, y) + step(0, 0.09, u) * 5.4 * soft(u * 0.6 + t * 0.35 * s, 0) * step(1130, 1230, y) * (1 - step(1330, 1420, y)) },
      paint: (u, t) => blend(WINE, s > 0 ? CREAM : 0xd33840, step(0.19, 0.58, u + 0.21 * (1 - t))), bone: torsoBone, lining: GARNET, trim: GARNET, inside: false,
    })
    // An enamel maple leaf on the back of the mantle.
    const stem = at(PI, 1316, 26)
    leaf(m, stem, [-1, 0, 0], [0, 1, 0], [0, 0, -1], 68, 0.14, 0xffac45, GOLD, one('chest'))
    clasp(m, B, at(0, 1390, 10), 16, GOLD, GARNET)
    // Collar band, piped in gold, up one side, round the nape and down the other.
    const nape = 9, steps = 24
    const line = [...array(steps, (i) => ({ s: 1, y: mix(low, top, i / (steps - 1)) })), ...array(nape, (i) => ({ s: 0, f: (i + 1) / (nape + 1) })), ...array(steps, (i) => ({ s: -1, y: mix(top, low, i / (steps - 1)) }))]
    const hL = angle(edge(top), top, out(top, 1)), X = [0, 0.09, 0.11, 0.5, 0.89, 0.91, 1]
    m.grid(line.length, X.length, (i, j) => {
      const { s, y, f } = line[j], x = X[i], raise = 4.5 + 3.2 * sin(PI * x) + (s ? 0 : 2)
      let p
      if (s) { const k = step(1385, top, y), o = out(y, s), h = angle(s * edge(y), y, o), wide = 27 / (B.ring(y)[0] + o); p = at(h + s * wide * (x - 0.16) * (1 - 0.75 * k), y - 26 * x * k + 5 * k * (1 - x), o + raise) }
      else { const h = mix(hL, TAU - hL, f); p = at(h, top - 26 * x + 5 * (1 - x) + 9 * sin(PI * f) * (1 - 0.6 * x), out(top, 1) + raise - 3 * x + 2) }
      return { p, c: x < 0.1 || x > 0.9 ? GOLD : GARNET, kind: CLOTH, bone: torsoBone(p), shade: x < 0.1 || x > 0.9 ? 1 : 0.94 + 0.06 * sin(PI * x) }
    })
    // Obi, its cord and its bell.
    drape(m, { rows: 11, cols: 48, loop: true, at: (u, t) => at(u * TAU, mix(1036, 1146, t), 21 + 2.5 * sin(PI * t)), fold: (u, t) => 2.4 * abs(sin(t * PI * 3 + 0.5 * sin(u * TAU * 2))) ** 0.7, paint: () => GARNET, uv: (u, t) => [u * 2, 0.52 + 0.18 * (1 - t)], bone: torsoBone, lining: WINE, trim: GOLD, depth: 4, inside: false })
    const ringAt = (y, o, n = 25) => array(n, (i) => at(((i / (n - 1)) * 2 - 1) * PI, y, o))
    cord(m, ringAt(1092, 29), 5.2, { n: 84, sides: 6, c: GOLD, bone: torsoBone, twist: 34, close: false, kind: CLOTH })
    const F = at(0.0, 1092, 34)
    for (const [dx, dy] of [[-9, 3], [9, 3]]) cord(m, array(9, (i) => { const a = (i / 8) * TAU; return [F[0] + dx + 8.5 * cos(a), F[1] + dy + 6 * sin(a), F[2] + 1.5 * cos(a * 2)] }), 3.8, { n: 26, sides: 7, c: GOLD, bone: torsoBone, twist: 8, close: false })
    cord(m, array(7, (i) => [F[0] + 5 * cos((i / 6) * TAU), F[1] + 9 * sin((i / 6) * TAU), F[2] + 4]), 4.2, { n: 20, c: GOLD, bone: torsoBone, twist: 6, close: false })
    for (const s of [-1, 1]) {
      cord(m, [[F[0] + s * 4, F[1] - 6, F[2] + 2], [F[0] + s * 9, F[1] - 30, F[2] + 4], [F[0] + s * 11, F[1] - 56, F[2] + 7]], 3, { n: 14, c: GOLD, bone: torsoBone, twist: 7 })
      cord(m, [[F[0] + s * 11, F[1] - 54, F[2] + 7], [F[0] + s * 11.5, F[1] - 72, F[2] + 9], [F[0] + s * 12, F[1] - 92, F[2] + 11]], (t) => 3 + 4 * t, { n: 9, sides: 10, c: (t, a) => (t < 0.12 ? GOLD : blend(GARNET, 0xff6a70, 0.25 + 0.25 * cos(a * 6))), bone: torsoBone })
    }
    const bell_ = [F[0], F[1] - 24, F[2] + 9]
    m.grid(11, 16, (i, j) => { const v = (j / 10) * PI, h = (i / 16) * TAU, r = 10.5 * (1 + 0.05 * bell((v - PI / 2) / 0.12)); return { p: [bell_[0] + r * sin(v) * cos(h), bell_[1] + r * cos(v), bell_[2] + r * sin(v) * sin(h)], c: abs(v - 2.4) < 0.4 && abs(sin(h * 2)) < 0.3 ? 0x5a3a12 : GOLD, kind: METAL, bone: [[BONE.chest, 1]] } }, { loop: true })
    // Bow at the back: two loops, a knot, two long ends.
    const K = at(PI, 1098, 28)
    for (const s of [-1, 1]) {
      const loop = [[0, 0, 0], [40, 26, -26], [84, 34, -40], [104, 8, -40], [84, -22, -32], [40, -14, -14], [0, 0, 0]].map(([x, y, z]) => [K[0] + s * x, K[1] + y, K[2] + z])
      ribbon(m, loop, (t) => 58 - 22 * abs(2 * t - 1) ** 4, { n: 30, c: GARNET, edge: GOLD, bone: torsoBone, out: (o) => sub(o, [K[0] + s * 52, K[1] + 4, K[2] - 26]), uv: (t, x) => [t * 0.7, 0.61 + 0.08 * x] })
      ribbon(m, [[K[0] + s * 6, K[1] - 4, K[2] - 6], [K[0] + s * 26, K[1] - 70, K[2] - 34], [K[0] + s * 34, K[1] - 170, K[2] - 48], [K[0] + s * 44, K[1] - 268, K[2] - 40]], (t) => 40 + 18 * t, { n: 20, c: GARNET, edge: GOLD, out: () => [0, 0.1, -1], uv: (t, x) => [t * 0.8, 0.61 + 0.08 * x], bone: (p, t) => [[BONE.waist, 1 - step(0.05, 0.5, t)], [BONE[s > 0 ? 'skirtBL' : 'skirtBR'], step(0.05, 0.5, t)]] })
    }
    cord(m, [[K[0] - 1, K[1] + 24, K[2] - 6], [K[0], K[1], K[2] - 15], [K[0] + 1, K[1] - 24, K[2] - 6]], (t) => 21 - 5 * abs(2 * t - 1), { n: 13, sides: 14, c: GARNET, flat: 0.6, bone: torsoBone, out: () => [0, 0, -1] })
    // Skirts of the coat, open at the hips over the dark trousers.
    const hem = creases(21, 7), hang = (s) => (p, u, t) => { const w = step(0.04, 0.42, t), k = step(-52, 52, p[0]); return [[BONE.waist, 1 - w], [BONE[s + 'L'], w * k], [BONE[s + 'R'], w * (1 - k)]] }
    const tail = (name, h0, h1, long, seed, over = 0) => {
      const wave = creases(seed, 6)
      drape(m, {
        rows: 23, cols: 38, at: (u, t) => { const y = mix(1050, long(u), t); return at(mix(h0, h1, u), max(y, 846), 11 + over + (name === 'skirtB' ? 119 : 81) * t ** 1.25 + 2 * sin(PI * t)).map((v, c) => (c === 1 ? y : v)) },
        fold: (u, t) => (1.5 + 15 * t ** 1.1) * wave(u * 0.96 + 0.02, t) * (0.35 + 0.65 * step(0, 0.08, u) * (1 - step(0.92, 1, u))) + 2 * step(0.2, 0, t) * hem(u * 1.4, 0), depth: 7,
        paint: (u, t) => {
          const field = name === 'skirtB' ? WINE : seed === 32 ? blend(GARNET, CREAM, step(0.65, 0.32, u)) : GARNET
          return t > 0.956 ? PLUM : blend(field, 0xcc3035, step(0.28, 1, t))
        },
        uv: (u, t) => [(h0 + (h1 - h0) * u) / TAU + 1, 0.012 + 0.285 * t], bone: hang(name), lining: WINE, trim: GOLD, keep: name === 'skirtB',
      })
    }
    tail('skirtF', -1.73, 0.34, u => 513 + 320 * step(0.08, 1, u), 31)
    tail('skirtF', -0.34, 1.73, u => 449 + 374 * step(0, 0.94, 1 - u), 32, 5)
    tail('skirtB', 1.62, PI + 0.04, u => 446 - 138 * sin(PI * u) + 56 * u, 33)
    tail('skirtB', PI - 0.04, TAU - 1.62, u => 509 - 127 * sin(PI * u), 34, 5)
    for (const s of [1, -1]) {
      const S = s > 0 ? 'L' : 'R', X = s * B.armX, arm = armBone(s), wide = creases(41 + s, 7)
      // Tight dark sleeve, then the bracer.
      const slim = track([[1330, 40, 41], [1240, 37, 39], [1130, 33, 35], [1087, 31.5, 33], [1020, 31, 33], [930, 26, 28], [850, 20.5, 24], [812, 19.5, 24]])
      drape(m, { rows: 22, cols: 20, loop: true, at: (u, t) => { const y = mix(1270, 812, t), [x, z] = slim(y), a = u * TAU; return [X + cos(a) * x, y, sin(a) * z] }, fold: (u, t) => 2.6 * crest(t * 58 + 1.4 * sin(u * TAU)) * bell((t - 0.47) / 0.09), paint: () => PLUM, bone: arm })
      drape(m, { rows: 14, cols: 24, loop: true, at: (u, t) => { const y = mix(1000, 848, t), [x, z] = slim(y), a = u * TAU, o = 3.4 + 1.6 * (t < 0.08 || t > 0.92 ? 1 : 0); return [X + cos(a) * (x + o), y, sin(a) * (z + o)] }, fold: (u, t) => 1.5 * abs(sin(t * PI * 5 + u * PI * 2)) ** 0.5, paint: (u, t) => (t < 0.1 || t > 0.9 ? GOLD : GARNET), bone: arm, kind: LEATHER, lining: NIGHT, trim: GOLD, depth: 3, inside: false })
      // Wide sleeve to the elbow.
      const cut = track([[0, 5, 8], [0.02, 17, 24], [0.05, 27, 36], [0.1, 35, 45], [0.17, 40, 50], [0.35, 45, 54], [0.6, 59, 77], [0.8, 77, 102], [1, 87, 124]])
      drape(m, {
        rows: 24, cols: 34, loop: true,
        at: (u, t) => { const a = u * TAU, [x, z] = cut(t), y = mix(1397, 1030, t), back = sin(a) < 0 ? 1 + 0.34 * step(0.45, 1, t) : 0.94; return [X - s * 13 * (1 - step(0, 0.24, t)) + cos(a) * x, y - 69 * step(0.5, 1, t) * max(0, -sin(a)) * 2, sin(a) * z * back - 4] },
        fold: (u, t) => (1.5 + 9 * step(0.35, 1, t)) * wide(u, t) * step(0.12, 0.4, t) + 3.4 * crest(t * 34 + 2.2 * sin(u * TAU + 0.6)) * bell((t - 0.62) / 0.14) * (0.5 + 0.5 * cos(u * TAU + (s > 0 ? PI : 0))), depth: 6,
        paint: (u, t) => t > 0.92 ? WINE : blend(s < 0 ? 0xcd2b38 : CREAM, GARNET, step(0.39, 0.87, t)), uv: (u, t) => [u + (s > 0 ? 0 : 0.37), max(0.312, 0.5 - 0.43 * (1 - t) - 0.002)], bone: (p) => { const w = arm(p); const k = step(1120, 1030, p[1]) * 0.55; return [[BONE.chest, w[0][1]], [BONE['arm' + S], (1 - w[0][1]) * (1 - k)], [BONE['hand' + S], k]] }, lining: GARNET, trim: GOLD, sewn: true,
      })
      // Trousers, bandages, sandals.
      const thigh = track([[945, 80, 86, -92], [900, 78, 82, -89], [820, 71, 76, -77], [700, 60, 65, -63], [590, 50, 55, -52], [502, 44, 52, -44], [440, 42, 44, -53], [380, 42.5, 38, -60], [300, 37.5, 32, -53], [200, 28, 28, -38], [120, 25, 28, -33]]), leg = legBone(s), LX = s * B.legX
      const limb = (u, y, o) => { const a = u * TAU, [x, f, bk] = thigh(y); return [LX - s * 4 * step(700, 940, y) + cos(a) * (x + o), y, sin(a) * ((sin(a) > 0 ? f : -bk) + o)] }
      drape(m, { rows: 25, cols: 22, loop: true, at: (u, t) => limb(u, mix(945, 392, t), 5 + 5 * bell((t - 0.93) / 0.09)), fold: (u, t) => 4 * crest(t * 46 + 1.6 * sin(u * TAU + 1)) * (bell((t - 0.8) / 0.07) + 0.6 * bell((t - 0.1) / 0.12)) + 5 * creases(61, 6)(u, t) * bell((t - 0.95) / 0.12), paint: () => PLUM, bone: leg })
      drape(m, { rows: 40, cols: 18, loop: true, at: (u, t) => limb(u, mix(412, 112, t), 4), fold: (u, t) => 3 * ((t * 13 + u) % 1) ** 0.7, paint: (u, t) => (abs(((t * 13 + u) % 1) - 0.94) < 0.06 ? 0xc9b393 : WRAP), bone: leg, depth: 3.4 })
      for (const y of [404, 128]) cord(m, array(17, (i) => limb(i / 16, y + 5 * sin((i / 16) * TAU), 9)), 4.6, { n: 34, sides: 6, c: GARNET, bone: leg, twist: 16, close: false })
      foot(m, B, s, { upper: NIGHT, sole: 0x6b4632, strap: GARNET })
    }
    // Right thigh: a leather case for blades, strapped twice.
    const RX = -B.legX, side = legBone(-1), wrapAt = (y, o) => array(19, (i) => { const f = (i / 18) * TAU; return [RX + 4 + cos(f) * (69 + o), y, sin(f) * ((sin(f) > 0 ? 73 : 74) + o)] })
    for (const y of [786, 742]) ribbon(m, wrapAt(y, 7), 15, { n: 40, c: 0x5b3a2c, edge: 0x3c251d, kind: LEATHER, bone: side, bow: 0.05, out: (p) => [p[0] - RX, 0, p[2]] })
    m.grid(m.many(13, 6), 20, (i, j) => {
      const t = j / (m.many(13, 6) - 1), f = (i / 20) * TAU, c = cos(f), s2 = sin(f), r = 1 / (abs(c) ** 4 + abs(s2) ** 4) ** 0.25, end = sqrt(max(0, 1 - max(0, abs(t - 0.5) * 2 - 0.9) ** 2 * 100)), y = mix(812, 708, t)
      return { p: [RX - 80 - s2 * r * 13 * end, y, 4 + c * r * mix(30, 24, t) * end], c: t < 0.36 ? GARNET : 0x5b3a2c, kind: LEATHER, shade: abs(t - 0.36) < 0.05 ? 0.45 : 1, bone: side([RX - 60, y, 0]) }
    }, { loop: true })
    m.bone = [[BONE.legR, 1]]
    ball(m, [RX - 95, 772, 4], 5, GOLD)
    m.bone = null
    return hands(m, B, { skin: this.look.skin, glove: PLUM, cut: 0.4, nail: 0xe08a8c })
  },
}
