import { mix, clamp, step, bell, sin, cos, abs, max, min, sqrt, hypot, asin, PI, TAU, array, add, sub, unit, cross, dot, track, blend, css, dice } from './moule.js'
import { goatee } from './barbes.js'
import { SKIN, LEATHER, CLOTH, METAL, INK } from './matiere.js'
import { build, cord, drape, ribbon, foot, hands, creases, crest, BONE, FINGER } from './corps.js'
import { sheet } from './tissu.js'
import { face, ears } from './tete.js'
import { comb } from './cheveux.js'
import * as V from './vestiaire.js'

// Isao: thirty years of chalk. A long petrol coat over an oat robe, a rust scarf,
// a brush forgotten in the knot of his hair, eight name tablets at the belt, and
// a paper fish on the back that he pretends not to know about.
const PETROL = 0x2b6677, DEEP = 0x173a49, NIGHT = 0x1b2737, SLATE = 0x333f54, OAT = 0xdfcea9, CREAM = 0xf7eed9, RUST = 0xe87839, BRICK = 0xad3f26, TAN = 0xcfab68, BRASS = 0xdfb055, BAMBOO = 0xd6ad68, HIDE = 0x8a5836, WOOD = 0xe6c491, CHALK = 0xfcf9f1, STAIN = 0x1c2a45, STRAW = 0xe9c777

// Outline of the paper fish, nose to the left, cut by a hand of seven years.
const FISH = [[-1, 0.02], [-0.86, 0.2], [-0.62, 0.36], [-0.3, 0.44], [0.02, 0.4], [0.3, 0.26], [0.5, 0.11], [0.68, 0.24], [0.96, 0.42], [0.88, 0.16], [0.86, -0.02], [0.92, -0.2], [1, -0.4], [0.72, -0.26], [0.5, -0.1], [0.28, -0.25], [0, -0.38], [-0.32, -0.42], [-0.64, -0.33], [-0.88, -0.16]]

// The cut of the coat: open in front from the neck to the calf.
function tailored(B) {
  const out = track([[1452, 13], [1424, 21], [1396, 25], [1340, 25], [1210, 21], [1120, 28], [1062, 36], [960, 40], [800, 50], [560, 68], [310, 90]])
  const front = track([[1446, 47], [1400, 53], [1300, 61], [1180, 66], [1062, 74], [900, 90], [600, 108], [310, 122]])
  const at = (h, y, o = 0) => { const p = B.at(h, max(y, 880), out(y)[0] + o); return [p[0], y, p[2]] }
  const rim = track(array(24, (i) => {
    const y = mix(310, 1446, i / 23), x = front(y)[0]
    let lo = 0, hi = 1.5
    for (let k = 0; k < 20; k++) { const q = (lo + hi) / 2; at(q, y)[0] < x ? (lo = q) : (hi = q) }
    return [y, lo]
  }))
  const edge = (y) => rim(y)[0]
  // Below the belt the cloth goes with the four skirt bones, front and back mixed at the seam.
  const bone = (p) => {
    if (p[1] > 1040) return B.torsoBone(p)
    const back = p[2] < -45, q = 0.44 * step(760, 330, p[1]) * step(-45, -190, p[2]), w = step(1040, 800, p[1]), c = step(965, 1120, p[1]), S = p[0] > 0 ? 'L' : 'R', f = step(-45, 45, p[2]), k = step(-52, 52, p[0]), high = [[BONE.waist, (1 - w) * (1 - c)], [BONE.chest, (1 - w) * c]]
    return back ? heavy([...high, [BONE.skirtBL, w * k * (1 - q)], [BONE.skirtBR, w * (1 - k) * (1 - q)], [BONE.shinL, w * q * k], [BONE.shinR, w * q * (1 - k)]]) : [...high, [BONE['skirtF' + S], w * f], [BONE['skirtB' + S], w * (1 - f)]]
  }
  return { at, edge, bone }
}
// A point keeps four bones: the ones that count come first.
const heavy = (list) => list.filter(([, w]) => w > 0.004).sort((a, b) => b[1] - a[1])
const TOP = 1446, hemline = (u) => 318 + 165 * (1 - step(0, 0.25, min(u, 1 - u))) + 100 * bell((u - 0.5) / 0.064)
const POCKET = { h: -1.18, y: 905 }

export const isao = {
  id: 'isao', scale: 1.018, head: 1.035, neckZ: 9, tall: 0.998,
  // Lean and straight as a ruler.
  build: build({ shoulder: 157, hip: 83, neck: 41, waist: 0.95, hips: 0.9, bust: 0, chest: 0.98, arm: 0.97, leg: 0.95 }),
  face: face({ width: 1.015, jaw: 1.18, chin: 1.2, length: 0.96, cheek: 4.8, eye: { x: 33.4, y: 87, w: 35.5, up: 10.2, low: 4.6, tilt: -2.2, peak: 0.78 }, brow: { y: 109, in: 11.5, out: 58, arch: 10.6, tilt: 0.8, thick: 8 }, nose: { y: 47, out: 17.4, bridge: 1.6, wide: 1.26 }, mouth: { y: 27.5, w: 21, upper: 1, lower: 1.6, curl: 5.3 } }),
  irisSize: 10.8,
  iris: [0x2b140c, 0x74431f, 0xcf914c, 0xffe3a6],
  look: {
    skin: 0xdba47d, blush: 0xcc7454, shade: 0xad6c4b, shadow: 0xa5694f, lash: 0x221a1c, fold: 0x7d4634, brow: 0x5b5c60, lip: 0xb8705c, seam: 0x68301f, lashes: 0.5, lower: 0,
    white: 0xffffff, rim: 0xc48a6c, inner: 0xb04f50, throat: 0x451a20, teeth: 0xf9f1e2, tongue: 0xcf6f70, age: 0.52, stubble: 0xb09a8c,
    // The lines of somebody who has laughed at his own jokes for thirty years.
    paint(g, { stroke, glow, both, C }) {
      const line = 0x8f543c, e = C.line(1)
      both(() => {
        for (const [dy, l, up] of [[5.5, 15, 7], [0.5, 17, 1.5], [-4.5, 14, -5]]) stroke((t) => [C.xo + 4.5 + l * t, e + dy + up * t - 3 * t * t], (t) => 0.95 * sin(PI * mix(0.16, 1, t)), line, 0.5, 14)
        stroke((t) => [mix(22, 33, sin(PI * t * 0.62)), mix(43, 14, t)], (t) => 0.9 * sin(PI * t), line, 0.34, 20)
        glow(50, 60, 11, 12, 0xc4714c, 0.2)
      })
      // One more fold above the brow he lifts.
      stroke((t) => [mix(20, 50, t), 121 + 5 * sin(PI * t)], (t) => 0.9 * sin(PI * t), line, 0.5, 20)
    },
  },
  hair: { root: 0x3d434d, tip: 0xa9adb3 },
  poise: { lead: 1, forward: 0.02, width: 0.112 }, feet: 0.112, lively: 0.7,
  stance: { left: { at: [0.25, -0.09, -0.015], pole: [0.6, 0, 0.8] }, right: { at: [0.232, -0.1, -0.03], pole: [0.45, 0, 0.9] } },

  comb(m, H) {
    ears(m, this.face, H, this.look, { size: 1.1 })
    this.nape(m, H)
    const c = comb(m, H, this.hair), white = comb(m, H, { root: 0x7b7f86, tip: 0xdddcd6 }), { ring, clump, toward, centre } = c, d = dice(41)
    // The temples have gone back, the middle holds on.
    const line = (a) => (a < 0.46 ? mix(167, 183, step(0.05, 0.46, a)) : a < 1.02 ? mix(183, 132, step(0.46, 1.02, a)) : a < 1.24 ? mix(132, 106, step(1.02, 1.2, a)) : a < 1.62 ? mix(106, 120, step(1.32, 1.52, a)) : a < 2.05 ? mix(120, 60, step(1.62, 2.02, a)) : mix(60, 34, step(2.05, 2.7, a)))
    const knot = ring(PI, 152, 7), K = unit(sub(knot, centre))
    c.pulled(knot, line, { lift: 6, ridges: 1.2, tone: -0.1, cols: 88 })
    // Great circles from the brow to the knot, lifted like a comb leaves them.
    const slide = (p, t) => { const w = Math.acos(clamp(dot(p, K), -1, 1)), s = sin(w); return unit(add(p.map((v) => (v * sin((1 - t) * w)) / s), K, sin(t * w) / s)) }
    const sweep = (who, a, y, high, o, seed, bend = 0, over = 0) => {
      const p = unit(sub(ring(a, y), centre)), side = unit(cross(p, K)), at = (t, l) => toward(unit(add(slide(p, t), side, bend * sin(PI * t))), l)[0]
      who.clump([at(0.012, 3.4), at(0.08, 4 + high * 0.36), at(0.2, high * 0.86), at(0.42, high + over), at(0.72, high * 0.66 + over * 1.4), at(0.93, 7 + over), at(1, 4)], { thick: 0.12, sides: 6, n: 18, root: 0.08, tip: 5, kids: 2, ao: 0.92, ...o }, seed)
    }
    // Wide masses thrown to one side, then a few loose strands across them.
    for (const [a, y, h, w, tone, bend, over] of [[-0.9, 151, 10, 52, 0, 0, 0], [0.95, 148, 10, 50, 0, 0, 0], [0.7, 172, 12, 60, -0.1, 0.03, 2.5], [-0.62, 174, 13, 62, -0.12, 0.05, 2.5], [0.42, 178, 16, 62, 0.04, 0.05, 5], [-0.3, 175, 18, 68, 0.06, 0.13, 5], [0.08, 166, 23, 70, 0.16, 0.12, 7.5]]) sweep(c, a, y, h, { w, tone }, 3 + Math.round(a * 50), bend, over)
    for (const [a, y, h, w, tone, bend] of [[0.24, 174, 21, 15, 0.3, 0.14], [-0.1, 169, 25, 14, -0.16, 0.17], [-0.47, 178, 18, 15, 0.26, 0.11], [0.55, 179, 17, 13, 0.24, 0.07], [0.4, 180, 19, 9, -0.1, 0.1], [-0.72, 170, 15, 12, 0.12, 0.05], [0.82, 162, 14, 12, 0.16, 0.03]]) sweep(c, a, y, h, { w, tone, kids: 0, thick: 0.26, n: 16, sides: 6, root: 0.1 }, 130 + Math.round(a * 50), bend, 8)
    for (const s of [1, -1]) {
      // White at the temples, over the ear.
      sweep(white, s * 1.06, 131, 12, { w: 24, tone: -0.1 }, 74 + s)
      sweep(white, s * 1.15, 114, 9, { w: 15, tone: 0.05, kids: 1 }, 78 + s)
      for (const [a, y, l, w] of [[1.13, 124, 40, 13], [1.2, 116, 26, 12]]) white.clump([ring(s * a, y, 3), ring(s * (a + 0.05), y - l * 0.5, 4.4), ring(s * (a + 0.05), y - l, 1.6)], { w, thick: 0.3, n: 11, sides: 7, tip: 2, kids: 0, root: 0.25, ao: 0.95, tone: -0.12 }, 82 + s)
      // A wisp on the nape that no cord has ever held.
      c.clump([ring(s * 2.5, 60, 3), ring(s * 2.52, 44, 6), ring(s * 2.56, 26, 7), add(ring(s * 2.6, 14, 5), [s * 2, -6, 0])], { w: 10, thick: 0.3, n: 12, sides: 6, tip: 1.7, kids: 1, root: 0.3, sway: 0.3, tone: -0.15 }, 90 + s)
    }
    // Two locks have come loose over the forehead, always on the same side.
    const f = { thick: 0.26, sides: 8, n: 18, root: 0.36, sway: 0.4, tip: 1.8 }
    clump([ring(-0.02, 194, 15), ring(-0.2, 193, 23), ring(-0.42, 168, 21), ring(-0.52, 138, 15), ring(-0.48, 113, 11)], { ...f, w: 19, tone: 0.2 }, 51)
    white.clump([ring(-0.12, 195, 14), ring(-0.32, 189, 21), ring(-0.56, 162, 19), ring(-0.68, 130, 13), ring(-0.66, 101, 10)], { ...f, w: 24, tone: 0.4, kids: 2 }, 52)
    // The tail, tied low, falls between the shoulders.
    const P = (x, y, z) => add(knot, [x, y, z]), rest = (t) => 0.85 * step(0.25, 0.75, t)
    for (const [k, r] of [[1, 13], [6, 14], [11, 13]]) cord(m, array(17, (i) => { const h = (i / 16) * TAU, ex = unit(cross([0, 1, 0.001], K)), ey = cross(K, ex); return add(add(add(knot, K, k), ex, cos(h) * r), ey, sin(h) * r) }), 3.6, { n: 30, sides: 6, c: RUST, twist: 14, close: false })
    for (const [x, w, len, tone, sd] of [[0, 36, 236, 0, 1], [-9, 25, 212, -0.25, 2], [9, 25, 222, 0.22, 3]]) clump([P(x * 0.3, 1, -6), P(x * 0.7, 2, -20), P(x, -26, -33), P(x * 2.4 + 3, -94, -50), P(x * 1.3 - 3, -len * 0.74, -27), P(x * 0.4 + 5, -len, -36)], { w, thick: 0.56, n: 24, sides: 9, root: 0.42, tip: 2.2, kids: 3, sway: 0.75, fall: rest, tone: tone + d(-0.05, 0.05) }, 60 + sd)
    // His best brush. He has been looking for it since this morning.
    const heart = add(knot, K, 7), dirB = unit([0.86, 0.48, 0.1]), Q = (k) => add(heart, dirB, k)
    cord(m, [Q(-104), Q(74)], 3.5, { n: 12, sides: 8, c: (t) => (t < 0.05 || abs(t - 0.36) < 0.012 || abs(t - 0.7) < 0.012 ? HIDE : BAMBOO), kind: LEATHER, twist: 0 })
    cord(m, [Q(70), Q(82)], 4.7, { n: 6, sides: 9, c: NIGHT, kind: LEATHER, twist: 0 })
    cord(m, [Q(79), Q(92), Q(104), add(Q(117), [2, 3, 0])], (t) => 0.4 + 5.6 * sqrt(max(0, sin(PI * mix(0.3, 1, t)))), { n: 16, sides: 10, c: (t) => (t < 0.42 ? CREAM : blend(CREAM, STAIN, step(0.42, 0.56, t))), kind: CLOTH, twist: 0, close: false })
    cord(m, [Q(-103), add(Q(-110), [-2, -6, 0]), add(Q(-110), [0, -17, 1]), add(Q(-105), [1, -8, 1]), Q(-102)], 1.1, { n: 16, sides: 5, c: RUST, twist: 0 })
    this.beard(comb(m, H, { root: 0x474c55, tip: 0xb6b7ba }))
    this.glasses(m, H)
  },
  // The skin of the head stops short of the middle of the nape: hair worn up shows it.
  nape(m, H) {
    const rows = m.many(12, 6), cols = m.many(9, 6)
    m.grid(rows, cols, (i, j) => {
      const a = PI + mix(-0.55, 0.55, i / (cols - 1)), s = mix(0, 0.44, j / (rows - 1)), p = H.base(a, s)
      return { p: add(p, unit([p[0], 0, p[2]]), 0.5), c: this.look.skin, kind: SKIN, shade: mix(0.1, 1, max(step(0.232, 0.262, s), step(-30, -62, p[1]))) }
    })
  },
  // A goatee stroked to a point, a moustache that lifts at the ends.
  beard(c) {
    goatee({ c, f: this.face, seed: 163 }, true)
  },
  // Round reading glasses, a little low on the nose, on a cord so as not to lose them too.
  glasses(m, H) {
    if (m.fine < 0.5) return
    const e = this.face.eye, r = 20.5, X = e.x + 1.2, Y = e.y - 3.5, z0 = H.surface(X, Y) + 12.5, gold = { c: BRASS, kind: METAL, twist: 0 }
    const rim = (a, k = 1, o = 0) => { const x = X + r * k * cos(a), y = Y + r * k * 0.96 * sin(a); return [x, y, z0 - 0.0052 * max(0, x - 12) ** 2 + 0.1 * (y - Y) + o] }
    for (const s of [1, -1]) {
      const turn = ([x, y, z]) => [s * x, y, z]
      cord(m, array(33, (i) => turn(rim((i / 32) * TAU))), 1.5, { ...gold, n: 38, sides: 6, close: false })
      const hinge = rim(0.16, 1.03), h = [hinge[0] + 3, hinge[1] + 0.5, hinge[2] - 2]
      cord(m, [turn(hinge), turn(h), turn([73, Y + 7, 30]), turn([78.5, Y + 6, 4]), turn([80, Y + 1, -10]), turn([79, Y - 10, -17])], 1.35, { ...gold, n: 26, sides: 6 })
      // Pads on the sides of the nose, and a gleam on the glass.
      cord(m, [turn(rim(PI - 0.35, 0.99)), turn([8.6, Y - 7, H.surface(8.6, Y - 7) + 6])], (t) => 0.8 + 1.5 * step(0.5, 1, t), { ...gold, n: 8, sides: 6 })
      cord(m, array(7, (i) => turn(rim(mix(0.62, 1.28, i / 6) + (s > 0 ? 0 : 1.24), 0.8, 0.5))), (t) => 0.95 * sin(PI * t) + 0.05, { c: 0xffffff, kind: INK, n: 10, sides: 5, twist: 0 })
    }
    const top = H.surface(0, Y + 5) + 15.5
    cord(m, [rim(PI - 0.3), [7, Y + 9.5, top], [0, Y + 10.8, top + 1.4], [-7, Y + 9.5, top], rim(PI - 0.3)].map((p, i) => (i === 4 ? [-p[0], p[1], p[2]] : p)), 1.6, { ...gold, n: 18, sides: 7 })
    cord(m, [[79, Y - 9, -16], [74, 54, -36], [58, 24, -62], [30, 8, -74], [0, 5, -78], [-30, 8, -74], [-58, 24, -62], [-74, 54, -36], [-79, Y - 9, -16]], 1.15, { n: 36, sides: 5, c: BRICK, twist: 0 })
  },

  // Rows of the sheet: 0 to .3 hem of the coat, .32 to .5 cuffs of the shirt, .52 to .6
  // belt, .62 to .8 scarf, fish and tablets, .84 stripes of the robe, .9 to .98 turned cuffs.
  sheet: (size = 1) => sheet(1024 * size, (g) => {
    const d = dice(19), path = (list, shut) => { g.beginPath(); for (const p of list) g.lineTo(p[0], p[1]); if (shut) g.closePath() }
    const pen = (c, w, a = 1) => { g.strokeStyle = css(c, a); g.lineWidth = w; g.lineCap = g.lineJoin = 'round' }
    // Twenty-two steps climb round the coat; a pupil once counted twenty-three.
    // Two threads of the weave; the coat reads this row again above its hem.
    for (let i = 0; i < 46; i++) { const x = (i + 0.3) / 46; g.fillStyle = css(DEEP, 0.34); g.fillRect(x, 0, 0.0021, 0.27); g.fillStyle = css(0x4f95a4, 0.34); g.fillRect(x + 0.0036, 0, 0.0012, 0.27) }
    const n = 23, x0 = 0.035, w = 0.93 / n, Y = (i) => 0.25 - i * 0.0105, flight = (k, dy) => { const l = []; for (let i = 0; i < k; i++) l.push([x0 + i * w, Y(i) + dy], [x0 + (i + 1) * w, Y(i) + dy]); return l }
    const steps = flight(n - 1, 0)
    g.fillStyle = css(NIGHT, 0.93); path([[x0, 0.279], ...steps, [x0 + (n - 1) * w, 0.279]], true); g.fill()
    g.save(); path([[x0, 0.279], ...steps, [x0 + (n - 1) * w, 0.279]], true); g.clip()
    // Stones, sewn in short stitches.
    pen(PETROL, 0.0016, 0.95)
    for (let j = 0; j < 27; j++) { const y = 0.271 - j * 0.0088; for (let i = 0; i < 48; i++) { const x = x0 + (i + (j % 2) / 2) * w * 0.5; path([[x + 0.003, y], [x + w * 0.5 - 0.003, y]]); g.stroke(); path([[x, y - 0.0012], [x, y - 0.0074]]); g.stroke() } }
    g.restore()
    pen(STRAW, 0.0106); path(steps); g.stroke()
    pen(RUST, 0.006); path(flight(n - 1, 0.013)); g.stroke()
    // The last one is only basted, with a small stool set askew on it.
    pen(STRAW, 0.0026)
    const lx = x0 + (n - 1) * w, ly = Y(n - 1)
    for (let i = 0; i < 5; i++) { path([[lx + (i / 5) * w, ly], [lx + ((i + 0.55) / 5) * w, ly]]); g.stroke() }
    path([[lx, Y(n - 2)], [lx, ly + 0.004]]); g.stroke()
    g.save(); g.translate(lx + w * 0.52, ly - 0.003); g.scale(1, 1.3); g.rotate(-0.2); pen(STRAW, 0.0034)
    path([[-0.0135, -0.019], [0.0135, -0.019]]); g.stroke(); pen(STRAW, 0.0024); path([[-0.0095, -0.018], [-0.0115, 0]]); g.stroke(); path([[0.0095, -0.018], [0.0115, 0]]); g.stroke(); path([[-0.0095, -0.007], [0.0095, -0.007]]); g.stroke(); g.restore()
    g.fillStyle = css(TAN); g.fillRect(0, 0.284, 1, 0.0028); g.fillRect(0, 0.2915, 1, 0.0016)

    // Left half: the cuff of the hand that writes. Right half: the clean one.
    const blot = (x, y, r, a) => { g.fillStyle = css(STAIN, a); g.beginPath(); const q = d(0, TAU); for (let i = 0; i < 30; i++) { const f = (i / 30) * TAU, k = r * (0.92 + 0.07 * sin(f * 3 + q) + 0.05 * sin(f * 5 + q * 2)); g.lineTo(x + k * cos(f), y + 1.05 * k * sin(f)) } g.fill() }
    g.fillStyle = css(TAN, 0.8); for (const x of [0, 0.5]) for (let i = 0; i < 26; i++) g.fillRect(x + (i / 26) * 0.5, 0.452, 0.011, 0.0022)
    const soak = (k, c, a) => { g.fillStyle = css(c, a); g.beginPath(); g.moveTo(0.08, 0.51); for (let i = 0; i <= 90; i++) { const u = i / 90; g.lineTo(mix(0.08, 0.43, u), 0.507 - k * sin(PI * u) ** 0.6 * (0.046 + 0.012 * sin(u * 17 + 1) + 0.009 * sin(u * 31) + 0.004 * sin(u * 57))) } g.lineTo(0.43, 0.51); g.fill() }
    soak(1.2, 0x4a6a96, 0.38); soak(1, STAIN, 0.92)
    for (const [x, y, r] of [[0.16, 0.425, 0.0105], [0.33, 0.408, 0.014], [0.355, 0.434, 0.006], [0.27, 0.392, 0.0045], [0.215, 0.401, 0.0062], [0.4, 0.42, 0.0036], [0.12, 0.392, 0.0034], [0.3, 0.366, 0.0038], [0.05, 0.47, 0.005]]) { blot(x, y, r * 1.35, 0.25); blot(x, y, r, 0.92) }
    for (const [x, y, l] of [[0.23, 0.44, 0.05], [0.245, 0.436, 0.042]]) { pen(STAIN, 0.007, 0.35); path([[x, y], [x + 0.012, y - l]]); g.stroke() }
    blot(0.79, 0.44, 0.0042, 0.85)

    // Belt: he has always made his N like ladders.
    pen(TAN, 0.0019)
    for (const y of [0.5275, 0.5925]) { path([[0, y], [1, y]]); g.stroke() }
    for (let i = 0; i < 20; i++) { const x = (i + 0.22) / 20, a = x + 0.0265; pen(TAN, 0.0026); path([[x, 0.58], [x, 0.54]]); g.stroke(); path([[a, 0.58], [a, 0.54]]); g.stroke(); path([[x, 0.541], [a, 0.579]]); g.stroke(); pen(RUST, 0.0017); for (let j = 0; j < 3; j++) { const y = 0.5495 + j * 0.0105; path([[x + 0.003, y], [a - 0.003, y]]); g.stroke() } }

    // End of the scarf: one cross for each pupil of the year, each in its own thread.
    const threads = [CREAM, STRAW, 0x9cc4ba, 0xf0c9a8, NIGHT, DEEP]
    for (const [y, h, c] of [[0.653, 0.0055, BRICK], [0.662, 0.0022, STRAW], [0.7545, 0.0022, STRAW], [0.7605, 0.0055, BRICK]]) { g.fillStyle = css(c); g.fillRect(0, y, 0.45, h) }
    for (let i = 0; i < 23; i++) { const r = (i / 6) | 0, x = 0.085 + (i % 6) * 0.056, y = 0.6795 + r * 0.0195, a = 0.0165, b = 0.0054; pen(i === 22 ? CREAM : threads[(i * 5 + r) % 6], 0.0048); if (i !== 22) { path([[x - a, y - b], [x + a, y + b]]); g.stroke() } path([[x - a, y + b], [x + a, y - b]]); g.stroke() }

    // The fish: eye, smile, scales in red pencil.
    g.save(); g.translate(0.62, 0.71); g.scale(0.115, 0.17)
    pen(STAIN, 0.035); path(FISH.map(([x, y]) => [x * 0.955, -y * 0.94]), true); g.stroke()
    path(array(9, (i) => [-0.52 + 0.1 * sin((i / 8) * PI), mix(-0.3, 0.3, i / 8)])); g.stroke()
    g.fillStyle = css(STAIN); g.beginPath(); g.arc(-0.7, -0.09, 0.065, 0, TAU); g.fill()
    path(array(7, (i) => [mix(-0.93, -0.68, i / 6), 0.07 + 0.07 * sin((i / 6) * PI)])); g.stroke()
    pen(RUST, 0.035)
    for (const [x, y] of [[-0.24, -0.16], [-0.24, 0.08], [-0.04, -0.05], [-0.04, 0.17], [0.16, -0.1], [0.16, 0.08], [-0.04, -0.24]]) { path(array(7, (i) => [x + 0.09 * sin((i / 6) * PI), y - 0.09 + 0.18 * (i / 6)])); g.stroke() }
    for (const y of [-0.17, 0, 0.17]) { path([[0.62, y * 0.6], [0.86, y * 1.4]]); g.stroke() }
    g.restore()

    // Names on the tablets, in four hands; the last one starts and stops.
    for (let k = 0; k < 4; k++) {
      const x = 0.7925 + k * 0.055, mark = (list, q = 0.0036) => { pen(STAIN, q); path(list.map(([a, b]) => [x + a * 0.012, 0.715 + b * 0.05])); g.stroke() }
      if (k === 3) { mark([[-0.7, -0.35], [-0.7, -0.75]]); mark([[-0.7, -0.75], [0, -0.5]], 0.002); continue }
      mark([[-0.8, -0.72 + 0.06 * k], [0.8, -0.78]]); mark([[0, -0.95], [0.1 - 0.2 * k, -0.35]]); mark([[-0.7, -0.4], [0.75, -0.1 - 0.1 * k]]); mark([[0.7, -0.45], [-0.75, 0.05 + 0.1 * k]]); mark([[-0.6, 0.32], [0.65, 0.28]]); mark([[-0.5 + 0.4 * k, 0.32], [-0.6 + 0.3 * k, 0.85]]); mark([[0.55, 0.28], [0.4, 0.8], [0.75, 0.86]])
      g.fillStyle = css(RUST); g.fillRect(x - 0.005, 0.7665, 0.01, 0.006)
    }

    // Robe: a stripe, two threads, a stripe.
    for (let i = 0; i < 40; i++) { const x = i / 40; g.fillStyle = css(0xa8906a, 0.62); g.fillRect(x, 0.82, 0.0026, 0.05); g.fillStyle = css(PETROL, 0.5); g.fillRect(x + 0.0052, 0.82, 0.0014, 0.05) }
    // Turned cuffs: rows of running stitch.
    g.fillStyle = css(STRAW, 0.92)
    for (let j = 0; j < 4; j++) for (let i = 0; i < 44; i++) g.fillRect((i + (j % 2) / 2) / 44, 0.913 + j * 0.0155, 0.0125, 0.0024)
  }),

  wear(m, B) {
    const { at, torsoBone } = B, skin = this.look.skin, C = tailored(B), near = m.fine > 0.5
    V.bare(m, B, { c: skin, low: 1300, high: 1436 })
    this.shirt(m, B)
    const weave = (h) => [h * 0.36, 0.845]
    V.crossed(m, B, { c: OAT, band: NIGHT, pipe: TAN, lining: BRICK, from: -64, to: 51, curve: 0.86, out: 8, wide: 28, lie: 0.7, seed: 9, waist: 1, soft: 0.8, uv: (s, u, t, p) => weave(asin(clamp(p[0] / 175, -1, 1))) })
    // The robe stops above the knee; the coat hides its back.
    const flap = (h0, h1, long, seed, over, flare) => V.tail(m, B, 'skirtF', h0, h1, long, { c: OAT, lining: BRICK, trim: NIGHT, seed, over, from: 1044, flare, deep: 8, rows: 15, cols: 28, uv: (u) => weave(mix(h0, h1, u)) })
    flap(-1.5, 0.3, (u) => 610 + 46 * u ** 2, 31, -2, 27)
    flap(-0.42, 1.5, (u) => 610 + 46 * (1 - u) ** 2, 32, 4, 38)
    V.belt(m, B, { c: NIGHT, trim: TAN, low: 1030, high: 1100, out: 20, ribs: 0, uv: (u, t) => [u, 0.52 + 0.08 * (1 - t)] })
    V.tie(m, B, 1039, 27, 4, RUST, { n: 64 })
    this.knot(m, B)
    this.coat(m, B, C)
    for (const s of [1, -1]) {
      this.arm(m, B, s)
      V.trousers(m, B, s, { c: SLATE, to: 102, loose: 27, blouse: 0, pleats: 6, seed: 61 + s })
      const S = s > 0 ? 'L' : 'R', X = s * B.legX
      drape(m, { rows: 5, cols: 16, loop: true, inside: false, at: (u, t) => [X + (32 - 5 * step(0.6, 1, t)) * cos(u * TAU), mix(210, 88, t), -12 + (42 - 7 * step(0.6, 1, t)) * sin(u * TAU)], fold: (u, t) => 1.5 * sin(t * 14 + 2 * sin(u * TAU)), depth: 3, paint: () => 0xeadfc6, bone: (p) => { const k = step(150, 100, p[1]); return [[BONE['shin' + S], 1 - k], [BONE['foot' + S], k]] } })
      foot(m, B, s, { upper: 0xeadfc6, sole: 0x74492f, strap: NIGHT })
      m.grid(3, 14, (i, j) => { const a = (i / 14) * TAU, k = [1.04, 0.6, 0][j]; return { p: [X + 20.5 * k * cos(a), 49 + 15.5 * k * sin(a), -57.5 - [0, 2.6, 3.4][j]], c: 0xeadfc6, kind: CLOTH, bone: [[BONE['foot' + S], 1]], shade: 0.92 } }, { loop: true, flip: true })
    }
    this.scarf(m, B, C)
    this.tools(m, B, C, near)
    return hands(powdered(m), B, { skin, scale: 1.04, nail: 0xe9b493, curl: 0.34 })
  },

  // Only the collar of the shirt shows.
  shirt(m, B) {
    const edge = (y) => mix(-34, 39, clamp((y - 1200) / 238) ** 0.8), n = 15, rows = [...array(n, (i) => [1, mix(1200, 1438, i / (n - 1))]), ...array(7, (i) => [0, (i + 1) / 8]), ...array(n, (i) => [-1, mix(1438, 1200, i / (n - 1))])], h0 = B.angle(39, 1438, 6)
    m.grid(rows.length, 5, (i, j) => {
      const [s, k] = rows[j], x = i / 4, o = 5 + 3 * sin(PI * x) - (s < 0 ? 3 : 0)
      const p = s ? B.at(s * (B.angle(s * edge(k), k, o) * s + (30 * x) / (B.ring(k)[0] + o)), k - 14 * x * step(1370, 1438, k), o) : B.at(mix(h0, TAU - h0, k), 1438 - 14 * x + 6 * sin(PI * k), o + 1)
      return { p, c: CREAM, kind: CLOTH, bone: B.torsoBone(p), shade: 0.9 + 0.1 * sin(PI * x) }
    })
  },
  knot(m, B) {
    const K = B.at(0.2, 1039, 34), hold = { c: RUST, bone: B.torsoBone }
    for (const [dx, dy] of [[-10, 4], [10, 4]]) cord(m, array(9, (i) => { const a = (i / 8) * TAU; return [K[0] + dx + 9 * cos(a), K[1] + dy + 6.5 * sin(a), K[2] + 2 * cos(a * 2)] }), 3.4, { ...hold, n: 24, twist: 8, close: false })
    cord(m, array(7, (i) => [K[0] + 5 * cos((i / 6) * TAU), K[1] + 8.5 * sin((i / 6) * TAU), K[2] + 4]), 3.8, { ...hold, n: 18, twist: 6, close: false })
    for (const [x, l] of [[5, 74], [13, 58]]) {
      const E = [K[0] + x * 1.5, K[1] - l, K[2] + 9]
      cord(m, [[K[0] + x * 0.4, K[1] - 4, K[2] + 2], [K[0] + x, K[1] - l * 0.5, K[2] + 6], E], 2.8, { ...hold, n: 13, twist: 8 })
      cord(m, [add(E, [0, 4, 0]), add(E, [0.5, -10, 1]), add(E, [1, -30, 2])], (t) => 3 + 3.6 * step(0, 0.35, t), { n: 9, sides: 10, c: (t, a) => (t < 0.16 ? TAN : blend(RUST, 0xf0a070, 0.2 + 0.2 * cos(a * 6))), bone: torso(B) })
    }
  },

  coat(m, B, C) {
    const wave = creases(77, 11), small = creases(23, 19), fine = dice(5), grain = array(97, () => fine())
    // Where the pocket is sewn the cloth lies flat.
    const flat = (h, y) => 1 - 0.85 * bell((h - POCKET.h) / 0.42) * bell((y - POCKET.y) / 90)
    const back = (h) => (h > PI ? h - TAU : h), y = (u, t) => mix(hemline(u), TOP, 1 - (1 - t) ** 1.42), angle = (u, t) => mix(C.edge(y(u, t)), TAU - C.edge(y(u, t)), u)
    drape(m, {
      rows: 34, cols: 78, at: (u, t) => C.at(angle(u, t), y(u, t)), depth: 8,
      fold: (u, t) => {
        const Y = y(u, t), low = step(1090, 420, Y), edge = step(0.028, 0.1, min(u, 1 - u)), h = back(angle(u, t))
        const pleat = -15 * bell((u - 0.5) / 0.0145) * step(1040, 760, Y)
        return (edge * (2.4 + 19 * low ** 1.15) * wave(u * 0.98 + 0.01, Y / 900) + edge * 1.4 * small(u + 0.0006 * (Y - 1200) * (u < 0.5 ? 1 : -1), 0) * step(1010, 1090, Y) * (1 - step(1290, 1400, Y))) * flat(h, Y) + pleat
      },
      paint: (u, t, p) => { const h = back(angle(u, t)), k = bell((h - POCKET.h + 0.02) / 0.2) * bell((p[1] - 940) / 46); return k > 0.04 ? blend(PETROL, CHALK, 0.42 * k * (0.35 + 0.65 * grain[(((u * 78) | 0) * 7 + ((t * 34) | 0) * 13) % 97])) : PETROL },
      uv: (u, t, p) => [u, max(0.001, 0.3 - (p[1] - hemline(u)) / 800)],
      // Asked of the bare cut, so that the lining always walks with the cloth.
      bone: (p, u, t) => C.bone(C.at(angle(u, t), y(u, t))), lining: BRICK, trim: DEEP, thick: 3.4,
    })
    // One band from hem to hem, by way of the nape. It folds over the edge.
    const n = 36, nape = 9, rows = [...array(n, (i) => [1, mix(hemline(0), TOP, (i / (n - 1)) ** 0.92)]), ...array(nape, (i) => [0, (i + 1) / (nape + 1)]), ...array(n, (i) => [-1, mix(TOP, hemline(1), 1 - (1 - i / (n - 1)) ** 0.92)])]
    const X = [[-0.02, -4], [-0.1, 0.5], [-0.1, 4.5], [0, 5.6], [0.025, 5.8], [0.5, 7.4], [0.93, 5.8], [0.955, 5.6], [1, 4.4], [1.01, 0]], wide = 36, h0 = C.edge(TOP)
    m.grid(rows.length, X.length, (i, j) => {
      const [s, k] = rows[j], [x, lift] = X[i], tone = i === 3 || i === 7 ? TAN : i < 3 ? DEEP : NIGHT
      let p
      if (s) {
        const top = step(1370, TOP, k), h = C.edge(k), q = C.at(h, k), R = hypot(q[0], q[2] + 10)
        p = C.at(s * (h + ((wide * x) / R) * (1 - 0.72 * top)), k - wide * 0.86 * x * top + 6 * top * (1 - x), lift + 2 * top)
      } else {
        const h = mix(h0, TAU - h0, k)
        p = C.at(h, TOP - wide * 0.86 * x + 6 * (1 - x) + 8 * sin(PI * k) * (1 - 0.6 * x), lift + 2 + 3 * (1 - x))
      }
      return { p, c: tone, kind: CLOTH, bone: C.bone(p), shade: i < 2 ? 0.55 : 0.92 + 0.08 * sin(PI * clamp(x)) }
    }, { flip: false })
    // Half belt at the back, on two horn buttons.
    const half = 0.6, strap = (h, o = 0) => C.at(PI + h, 1096, 7 + o)
    ribbon(m, array(11, (i) => strap(mix(-half, half, i / 10))), (t) => 34 * (1 - 0.3 * (1 - step(0, 0.04, min(t, 1 - t)))), { n: 26, c: DEEP, edge: TAN, bone: B.torsoBone, bow: 0.05, out: (p) => [p[0], 0, p[2]] })
    for (const s of [-1, 1]) disc(m, strap(s * (half - 0.09), 3), unit([s * -sin(half - 0.09), 0, -cos(half - 0.09)].map((v, i) => (i ? v : s * sin(half - 0.09)))), 10, HIDE, BRASS, [[BONE.chest, 1]])
    this.pocket(m, C)
  },

  // Chalk of three colours in a patch pocket white with dust.
  pocket(m, C) {
    const { h, y } = POCKET, w = 0.31, high = 66, P = (x, v, o) => C.at(h + w * x, y + high * v, o)
    drape(m, {
      rows: 11, cols: 12, at: (u, t) => { const x = mix(-1, 1, u), v = mix(-1, 1, t); return P(x * (1 - 0.06 * step(-0.6, -1, v)), v + 0.1 * bell((abs(x) - 1) / 0.3) * step(-0.5, -1, v), 5 + 7 * step(-1, 0.9, v) * (1 - x * x)) },
      paint: (u, t) => (t > 0.86 ? NIGHT : t > 0.82 ? TAN : blend(PETROL, CHALK, 0.36 * step(0.2, 0.9, t) * (0.75 + 0.25 * sin(u * 9 + 1)))), bone: C.bone, lining: DEEP, trim: DEEP, thick: 9,
    })
    for (const [x, l, r, c, lean] of [[-0.45, 30, 5.2, CHALK, 0.03], [-0.02, 22, 5.2, 0xf4d98c, -0.04], [0.42, 36, 5, 0xeeb7a4, 0.05]]) cord(m, [P(x, 0.5, 6), P(x + lean, 1 + l / high, 8)], (t) => r * (1 - 0.12 * step(0.9, 1, t)), { n: 8, sides: 9, c, kind: CLOTH, bone: C.bone, twist: 0, shade: 1.0 })
  },

  arm(m, B, s) {
    const S = s > 0 ? 'L' : 'R', arm = B.armBone(s), X = s * B.armX, k = B.b.arm, to = 918
    const shape = track([[0, 6, 9], [0.02, 19, 26], [0.05, 30, 39], [0.1, 38.5, 48], [0.17, 43, 53], [0.35, 46, 57], [0.6, 48, 62], [0.8, 52, 72], [1, 56, 82]])
    const fall = creases(43 + s, 8), hold = (p) => { const w = arm(p)[0][1], q = 0.82 * step(1140, 985, p[1]); return [[BONE.chest, w], [BONE['arm' + S], (1 - w) * (1 - q)], [BONE['hand' + S], (1 - w) * q]] }
    const line = (u, t, o = 0) => { const a = u * TAU, [x, z] = shape(t), y = mix(1400, to, t), low = ((1 - sin(a)) / 2) ** 1.7; return [X - s * 13 * (1 - step(0, 0.24, t)) + cos(a) * (x * k + o), y - 26 * step(0.5, 1, t) * low, sin(a) * (z * k + o) * (1 + 0.2 * step(0.5, 1, t) * low) - 4] }
    const fold = (u, t) => (1.5 + 8 * step(0.4, 1, t)) * fall(u, t) * step(0.12, 0.4, t) + 4 * crest(t * 40 + 2.2 * sin(u * TAU + 0.6)) * bell((t - 0.62) / 0.12) * (0.5 + 0.5 * cos(u * TAU + (s > 0 ? PI : 0)))
    drape(m, { rows: 23, cols: 28, loop: true, at: line, fold, depth: 6, paint: () => PETROL, uv: (u) => [clamp(u, 0.001, 0.999) * (16 / 46), 0.001], bone: hold, lining: BRICK, sewn: true })
    // Turned back once, to write higher on the board.
    drape(m, { rows: 6, cols: 28, loop: true, at: (u, t) => line(u, mix(0.86, 1.004, t), 6 + 1.5 * sin(PI * t)), fold: (u, t) => fold(u, mix(0.86, 1, t)), depth: 6, paint: (u, t) => (t < 0.09 ? TAN : BRICK), uv: (u, t) => [u, 0.9 + 0.08 * t], bone: hold, lining: BRICK, trim: TAN, thick: 5, inside: false })
    // The shirt, gathered at the wrist.
    const wrist = V.forearm(B, s), gather = creases(57 + s, 9), from = 978, end = 846
    drape(m, { rows: 15, cols: 22, loop: true, at: (u, t) => wrist(u, mix(from, end, t), 4 + 5 * step(0, 0.35, t) + 5 * bell((t - 0.62) / 0.22) - 4 * step(0.82, 0.9, t)), fold: (u, t) => 3.6 * gather(u, t) * step(0, 0.5, t) * (1 - step(0.8, 0.88, t)) + 2.2 * crest(t * 30 + 1.6 * sin(u * TAU)) * bell((t - 0.66) / 0.16), depth: 4, paint: () => CREAM, uv: (u, t) => [(s < 0 ? 0 : 0.5) + 0.5 * clamp(u, 0.002, 0.998), 0.32 + 0.18 * t], bone: arm, lining: 0xcbbf9f, thick: 2.4, sewn: true, inside: false })
    // Leather where the desk has eaten the cloth.
    const a0 = -PI / 2 + s * 0.42
    if (m.fine > 0.5) m.grid(6, 18, (i, j) => { const [k, o] = [[1.02, -0.5], [1, 2.4], [0.88, 3], [0.8, 3.2], [0.4, 3.4], [0, 3.4]][j], f = (i / 18) * TAU, u = (((a0 + 0.52 * k * cos(f)) / TAU) % 1 + 1) % 1, t = 0.655 + 0.09 * k * sin(f); const p = line(u, t, o + fold(u, t)); return { p, c: j < 2 ? 0x5a3823 : j === 2 ? 0x9a6a42 : 0x81522f, kind: CLOTH, bone: hold(p) } }, { loop: true })
    drape(m, { rows: 5, cols: 16, loop: true, kind: SKIN, at: (u, t) => wrist(u, mix(880, 812, t)), paint: () => this.look.skin, bone: arm })
  },

  // Loose enough to talk all day.
  scarf(m, B, C) {
    const dark = BRICK, hold = (p) => { const k = 0.3 * step(1430, 1475, p[1]); return [[BONE.chest, 1 - k], [BONE.skull, k]] }
    // Creases run along the turn and wind with it, as in any cloth pulled round a neck.
    const turn = (y0, o, drop, lean, r, ph, k0) => {
      const crease = (u, t) => { const h = u * TAU, a = crest(t * 19 + h * k0 + 1.3 * sin(h + ph) + 0.7 * sin(h * 2 + ph * 2)), b = crest(t * 31 - h * k0 + 1.6 * sin(h * 2 + ph)); return (0.72 * a + 0.28 * b) * (0.62 + 0.38 * sin(h * 2 + ph * 3)) }
      drape(m, {
        rows: 27, cols: 48, loop: true, depth: 9, inside: false, bone: hold, paint: (u, t) => blend(dark, RUST, 0.38 + 0.72 * clamp(crease(u, t))),
        at: (u, t) => { const h = u * TAU, v = mix(-0.6, 1.14, t) * PI, k = r * (1 + 0.15 * cos(h * 2 + ph) + 0.09 * sin(h * 3 + ph * 2)), q = B.at(h, y0 + 14 - drop * (0.5 + 0.5 * cos(h)) ** 1.4 + lean * sin(h), o + k * (0.55 + 0.86 * cos(v))); return [q[0], q[1] + k * 1.18 * sin(v), q[2]] },
        fold: (u, t) => 9 * crease(u, t) * sin(PI * clamp(t)) ** 0.5 - 2,
      })
    }
    turn(1417, 31, 51, 15, 32, 1.1, 1)
    turn(1443, 13, 24, -2, 21.5, 3.7, -1)
    const end = (points, width, seed, L) => {
      ribbon(m, points, (t) => width * (0.55 + 0.45 * step(0, 0.3, t)), { n: 28, c: (t, x) => blend(RUST, dark, 0.6 * crest(x * 6 + seed + 1.5 * t) * (1 - 0.6 * t)), edge: BRICK, bone: (p) => C.bone(p), bow: 0.09, out: (p) => [p[0] * 0.25, 0, p[2]], uv: (t, x) => [0.225 + 0.102 * (1 + x), 0.62 + 0.18 * clamp(1 - ((1 - t) * L) / 120)], sway: (t) => 0.35 * t ** 2 })
      const Z = points.at(-1), T = unit(sub(Z, points.at(-2))), side = unit(cross([Z[0] * 0.25, 0, Z[2]], T))
      if (m.fine > 0.5) for (let i = 0; i < 11; i++) { const A = add(Z, side, mix(-0.47, 0.47, i / 10) * width); cord(m, [add(A, T, -3), add(add(A, T, 12), side, 1.4 * sin(i * 2.1)), add(add(A, T, 25 + 3 * sin(i * 1.7)), side, 2.5 * sin(i * 3.3))], (t) => 2.5 - 1.1 * t, { n: 5, sides: 5, c: i % 3 ? RUST : BRICK, bone: C.bone, twist: 0 }) }
    }
    end([B.at(0.5, 1396, 38), C.at(0.56, 1350, 36), C.at(0.65, 1270, 27), C.at(0.76, 1200, 29), C.at(0.82, 1104, 28)], 115, 0, 300)
    end([B.at(PI + 0.62, 1426, 40), C.at(PI + 0.65, 1370, 37), C.at(PI + 0.56, 1270, 35), C.at(PI + 0.38, 1120, 31), C.at(PI + 0.19, 944, 34), C.at(PI - 0.09, 762, 44), C.at(PI - 0.37, 618, 75)], 128, 2, 820)
  },

  tools(m, B, C, near) {
    const waist = () => [[BONE.waist, 1]], swing = () => [[BONE.waist, 0.45], [BONE.skirtFL, 0.55]]
    // Bamboo case on his left, a rolled lesson sticking out.
    const A = C.at(0.72, 1012, 30), Z = C.at(0.7, 784, 30), D = unit(sub(Z, A)), far = (k) => add(A, D, k), len = hypot(...sub(Z, A))
    cord(m, [A, Z], (t) => 21 * (1 + 0.07 * (bell((t - 0.3) / 0.012) + bell((t - 0.72) / 0.012))), { n: 40, sides: 16, c: (t) => (t < 0.13 || t > 0.93 ? BRICK : t < 0.15 || t > 0.91 ? BRASS : abs(t - 0.3) < 0.012 || abs(t - 0.72) < 0.012 ? HIDE : blend(BAMBOO, HIDE, 0.12 + 0.08 * sin(t * 60))), kind: LEATHER, bone: swing, twist: 0 })
    cord(m, [far(-46), far(6)], 14, { n: 9, sides: 14, c: (t, a) => blend(CREAM, 0xd9c69c, 0.35 + 0.35 * cos(a * 2 + 5 * t)), kind: CLOTH, bone: swing, twist: 0, close: false })
    cord(m, [far(-47), far(-45.5)], (t) => 14 * (1 - t) + 0.3, { n: 4, sides: 14, c: 0xd2bd90, kind: CLOTH, bone: swing, twist: 0, close: false, shade: 0.8 })
    const N = unit([D[1] * 0 + A[0], 0, A[2]]), wrap = (k, r = 23) => { const ex = unit(cross(D, N)), ey = cross(ex, D); return array(13, (i) => add(add(far(k), ex, r * cos((i / 12) * TAU)), ey, r * sin((i / 12) * TAU))) }
    for (const k of [0.24 * len, 0.62 * len]) cord(m, wrap(k), 2.6, { n: 26, sides: 6, c: RUST, bone: swing, twist: 14, close: false })
    for (const [h, k] of [[0.5, 0.24], [0.4, 0.62]]) cord(m, [B.at(h, 1066, 27), B.at(h + 0.06, 1040, 36), add(far(k * len), [-21, 14, 2]), add(far(k * len), [-20, 0, 4])], 2.4, { n: 20, sides: 6, c: RUST, bone: (p, t) => [[BONE.waist, 1 - 0.55 * t], [BONE.skirtFL, 0.55 * t]], twist: 16 })

    // Travelling ink: a brass pot, its stem for the brush, stuck through the belt.
    const I = B.at(-0.3, 1138, 33), J = B.at(-0.64, 996, 30), stem = unit(sub(J, I)), S = (k) => add(I, stem, k)
    cord(m, [S(8), S(150)], (t) => 8.6 - 1.6 * t, { n: 14, sides: 10, c: (t) => (abs(t - 0.93) < 0.05 || t < 0.07 ? BRASS : HIDE), kind: LEATHER, bone: waist, twist: 0 })
    const turned = [[-15, 0.2], [-14.5, 8], [-12, 10], [-10, 10.4], [-9, 15], [-4, 17], [4, 17], [9, 14.5], [12, 9], [13, 0.2]], ex = unit(cross(stem, [0, 0, 1])), ey = cross(ex, stem)
    m.grid(turned.length, m.many(16, 7), (i, j) => { const a = (i / m.many(16, 7)) * TAU, [k, r] = turned[j]; return { p: add(add(S(k), ex, r * cos(a)), ey, r * sin(a)), c: j === 3 || j === 4 ? NIGHT : j > 6 ? 0xc99a48 : 0xa87a36, kind: METAL, bone: waist() } }, { loop: true })

    // Eight tablets for eight candidates, paid out of his own pocket.
    const R = B.at(-0.13, 1022, 40), hang = V.hang('skirtF'), G = add(R, [0, -26, 6])
    cord(m, [B.at(-0.13, 1042, 31), add(R, [0, 8, 0]), add(G, [0, 9, 1])], 2.2, { n: 10, sides: 6, c: RUST, bone: torso(B), twist: 6 })
    cord(m, array(13, (i) => { const a = (i / 12) * TAU; return add(G, [10 * sin(a), 10 * cos(a), 0]) }), 1.7, { n: 24, sides: 6, c: BRASS, kind: METAL, bone: waist, twist: 0, close: false })
    const tilt = [-0.42, -0.3, -0.19, -0.07, 0.05, 0.17, 0.3, 0.44], order = [0, 7, 1, 6, 2, 5, 3, 4]
    order.forEach((q, i) => {
      if (!near && i % 2) return
      const a = tilt[q], dir = [sin(a), -cos(a), 0], O = add(add(G, dir, 7), [0, 0, -5 + 2.7 * i]), l = 92 - 3 * (i % 3), last = i === 7
      ribbon(m, [O, add(O, dir, l * 0.5), add(add(O, dir, l), [0, 0, 1.5])], (t) => 25 * (1 - 0.32 * (1 - step(0, 0.09, t))), { n: 9, c: last ? 0xf3dcb0 : blend(WOOD, HIDE, 0.22 + 0.07 * (i % 4)), edge: last ? 0xc99e5e : HIDE, kind: LEATHER, bone: (p) => hang(p, 0, clamp((1050 - p[1]) / 204)), bow: 0, out: () => [0, 0, 1], uv: (t, x) => [0.7925 + 0.055 * (last ? 3 : i % 3) + 0.0225 * x, 0.645 + 0.14 * t] })
    })

    // The fish. Pinned at the shoulder blade, it curls away from the cloth.
    {
      const h = PI - 0.4, O = C.at(h, 1306, 14), n = unit([sin(h), 0, cos(h)]), X = unit(cross([0, 1, 0], n)), Y = [0, 1, 0], turn = 0.4, r = 63
      const put = (x, y, lift) => { const a = x * cos(turn) - y * sin(turn), b = x * sin(turn) + y * cos(turn); return add(add(add(O, X, a * r), Y, b * r), n, lift + 7 * max(0, abs(x + 0.35) - 0.25) ** 1.4) }
      for (const side of m.single ? [1] : [1, 0]) m.grid(4, FISH.length, (i, j) => { const [x, y] = FISH[i], k = [0.02, 0.45, 0.8, 1][j], a = mix(-0.3, x, k), b = y * k; return { p: put(a, b, side ? 1.4 : 0), c: side ? 0xfffaf0 : 0xd8cbb0, kind: CLOTH, uv: side ? [0.62 + a * 0.115, 0.71 - b * 0.17] : undefined, bone: [[BONE.chest, 1]] } }, { loop: true })
      disc(m, put(-0.3, 0.27, 3), n, 3.6, RUST, RUST, [[BONE.chest, 1]])
    }
  },
}
const torso = (B) => (p) => B.torsoBone(p)
// A button: domed, with its rim.
function disc(m, at, N, r, c, edge, bone) {
  if (m.fine < 0.5) return
  const X = unit(cross([0, 1, 0.001], N)), Y = cross(N, X), n = 14
  m.grid(5, n, (i, j) => { const a = (i / n) * TAU, [k, h] = [[1, -2], [1, 2], [0.8, 2.8], [0.7, 2], [0.02, 3]][j]; return { p: add(add(add(at, X, cos(a) * r * k), Y, sin(a) * r * k), N, h), c: j < 3 ? edge : c, kind: METAL, bone } }, { loop: true })
}
// The hand that holds the chalk: thumb and two fingers are white to the first joint.
function powdered(m) {
  const tips = [0, 1, 4].map((f) => FINGER(-1, f, 1)), hand = Object.create(m)
  hand.grid = (rows, cols, make, o) => m.grid(rows, cols, (i, j) => {
    const q = make(i, j), k = q.bone?.find(([b, w]) => tips.includes(b) && w > 0.3)
    return k ? { ...q, c: blend(q.c, CHALK, 0.72 * k[1] * (0.72 + 0.28 * sin(i * 2.3 + j * 1.7))) } : q
  }, o)
  return hand
}
