import { mix, step, abs, sin, cos, PI, TAU, array, add, dice } from './moule.js'
import { SKIN, LEATHER, CLOTH, METAL } from './matiere.js'
import { build, cord, foot, hands, BONE } from './corps.js'
import { sheet, swallow } from './tissu.js'
import { face, ears } from './tete.js'
import { comb } from './cheveux.js'
import { bare, crossed, hips, tail, belt, tie, sleeve, SHORT, tight, cuff, trousers, shank, wraps, satchel, scarf, ball, chime, forearm } from './vestiaire.js'

// Nao: courier, best friend, first to laugh. Petrol blue, ochre scarf, swallows,
// a satchel of letters and the small bell of his desk.
const PETROL = 0x158399, NAVY = 0x1b2a44, CREAM = 0xf6ead2, OCHRE = 0xffb523, HIDE = 0xa9683a, DEEP = 0x6d3f25, BRASS = 0xe2b356, INKY = 0x26324e, LINEN = 0xe9dcc3

// The leather cups sit above the fringe. A solid, faceted blue lens keeps
// its highlight even when the frame is smaller than a pixel.
function goggles(m, ring) {
  const rim = 0xe7a744
  const strap = array(27, i => ring(0.52 + (TAU - 1.04) * i / 26, 160 - 8 * sin(i * PI / 26), 27))
  cord(m, strap, 13, { c: DEEP, kind: LEATHER, n: 46, sides: 8, flat: 0.3, out: p => [p[0], 0, p[2]] })
  cord(m, [[-19, 164, 120], [0, 170, 123], [19, 164, 120]], 6, { c: HIDE, n: 10, kind: LEATHER })
  for (const s of [-1, 1]) {
    const local = (x, y, z) => [s * (40 + 0.94 * x + 0.34 * z), 162 + y + .24*z + s*(5+.112*x), 109 + .92*z - .34*x - .24*y]
    const axis = (z, l, r, c, kind) => cord(m, [local(0, 0, z), local(0, 0, z + l)], r, { c, kind, n: 7, sides: 22 })
    axis(-19, 25, 36, DEEP, LEATHER)
    axis(1, 9, 33, rim, METAL)
    axis(8, 3.2, 31.7, 0xffdc84, LEATHER)
    axis(8, 6, 28, NAVY, METAL)
    const n = m.many(24, 10)
    m.grid(6, n, (i, j) => {
      const t = (5 - j) / 5, a = TAU * i / n, y = 24 * t * sin(a)
      return { p: local(24 * t * cos(a), y, 14 + 5 * (1 - t * t)), c: y < -7 ? 0x7bc7c3 : y > 6 ? 0x233349 : 0x315977, kind: LEATHER }
    }, { loop: true })
    if (!m.single) {
      cord(m, [local(-12*s,6,18),local(-9*s,11,18),local(-5*s,15,17)], 3.55, {c:0xfff6dc,n:8,kind:LEATHER})
      cord(m, [local(29, -7, 0), local(34, 8, 0)], 5, { c: BRASS, n: 7, kind: METAL })
    }
  }
}

function mail(m) {
  const bone = () => [[BONE.chest, 1]], line = t => [196 - 394 * t, 1054 + 421 * t, -197 - 8 * t]
  // Lay the rings and leather straps on a single cylinder. Overlapping
  // tubes would break into spots in the street mesh.
  const sections = [
    [-0.015, 0.2, OCHRE], [-0.015, 48, OCHRE], [0, 62, NAVY],
    [0.038, 63, NAVY], [0.042, 65, BRASS], [0.071, 65, BRASS],
    [0.075, 63, NAVY], [0.118, 63, NAVY], [0.122, 59, CREAM],
    [0.215, 59, CREAM], [0.22, 62, DEEP], [0.275, 62, DEEP],
    [0.28, 59, CREAM], [0.46, 59, CREAM], [0.465, 61, PETROL],
  ]
  const profile = [...sections, ...sections.slice().reverse().map(([t, r, c]) => [1 - t, r, c])]
  const sides = m.many(20, 10)
  m.grid(profile.length, sides, (i, j) => {
    const [t, r, c] = profile[j], a = TAU * i / sides
    return { p: add(line(t), [0.73 * cos(a), 0.681 * cos(a), sin(a)], r), c, kind: c === BRASS ? METAL : c === CREAM ? CLOTH : LEATHER, bone: bone() }
  }, { loop: true })
  const seal = add(line(0.5), [0, 0, -58])
  cord(m, [seal, add(seal, [0, 0, -13])], 29, { c: 0xc13e28, n: 7, sides: 14, bone })
  cord(m, [add(seal, [0, 0, -12]), add(seal, [0, 0, -16])], 13, { c: BRASS, n: 6, sides: 6, bone, kind: METAL })
}

export const nao = {
  id: 'nao', trail: .24, scale: 0.885, head: 1.17, neckZ: 9,
  build: build({ shoulder: 137, hip: 80, neck: 37, waist: 1.04, hips: 0.92, bust: 0, chest: 0.93, arm: 0.92, leg: 0.93 }),
  face: face({ width: 1.054, jaw: 1.04, chin: 0.93, length: 0.865, cheek: 5.2, eye: { x: 34.1, y: 79.5, w: 41.5, up: 15.55, low: 7.8, tilt: .55, peak: .946, arc: .86, laughArc: 5.85 }, brow: { y: 108.5, thick: 5.7, arch: 6.6, tilt: .55, in: 14 }, nose: { y: 46, out: 7.6, wide: 1.08, bridge: 0.77 }, mouth: { y: 27, w: 17.45, upper: 1.2, lower: 1.9, curl: 3.75, asymmetry: .82 } }),
  irisSize: 12.22,
  iris: [0x0c3340, 0x1c8488, 0x7fd8b4, 0xf0ffc8],
  look: {
    skin: 0xf4c6a2, blush: 0xe98a6c, shade: 0xcc8262, shadow: 0xc98a72, lash: 0x171a2c, fold: 0x9c5a48, brow: 0x26304e, lip: 0xd98876, seam: 0x7c3a34, lashes: 0.72, lower: 0,
    white: 0xffffff, rim: 0xe0a088, inner: 0xb8545c, throat: 0x4a1a24, teeth: 0xfbf4ee, tongue: 0xd4737a, freckles: 0xae5736,
  },
  hair: { root: 0x13152c, tip: 0x435384 },
  poise: { lead: 1, forward: 0.07, width: 0.115 }, feet: 0.112,
  stance: { left: { at: [0.232, -0.03, -0.09], pole: [0.6, 0, 0.8] }, right: { at: [0.2, -0.1, -0.03], pole: [0.35, 0, 0.95] } },
  comb(m, H) {
    ears(m, this.face, H, this.look, { size: 1.02 })
    const c = comb(m, H, this.hair), { ring, clump, tousle } = c
    const line = (a) => (a < 0.8 ? 178 - 8 * step(0.2, 0.8, a) : a < 1.4 ? mix(170, 76, step(0.8, 1.28, a)) : a < 1.62 ? mix(76, 108, step(1.4, 1.58, a)) : a < 2.05 ? mix(108, 54, step(1.62, 2.02, a)) : mix(54, 30, step(2.05, 2.7, a)))
    c.pulled([-12, 226, -34], line, { lift: 5, ridges: 1.4, tone: -0.12, jag: 0.07 })
    const cut = { thick: 0.36 }
    tousle([
      // Short dark locks under the fringe hide where the hair begins.
      { y0: 206, y1: 138, from: -1.0, to: 1.0, n: 8, w: 38, lift: 7, out: 1, up: -9, tone: -0.45, wild: 0.6 },
      { y0: 104, y1: 30, from: 1.95, to: TAU - 1.95, n: 9, w: 22, lift: 6, out: 7, up: -10, tone: -0.3 },
      { y0: 158, y1: 78, from: 1.62, to: TAU - 1.62, n: 9, w: 28, lift: 13, out: 15, up: -6, tone: -0.1 },
      { y0: 206, y1: 134, from: 1.35, to: TAU - 1.35, n: 9, w: 32, lift: 17, out: 24, up: 1 },
      { y0: 226, y1: 188, from: 0.9, to: TAU - 0.9, n: 8, w: 30, lift: 13, out: 15, up: 7, tone: 0.2 },
    ], cut, 4)
    // Sides, over the ears.
    for (const s of [1, -1]) {
      clump([ring(s * 1.05, 196, 7), ring(s * 1.28, 160, 14), ring(s * 1.36, 118, 15), ring(s * 1.3, 74, 13)], { ...cut, w: 30, tone: -0.2 }, 20 + s)
      clump([ring(s * 1.3, 190, 8), ring(s * 1.58, 156, 17), ring(s * 1.74, 118, 20), ring(s * 1.8, 84, 25)], { ...cut, w: 30 }, 24 + s)
      clump([ring(s * 0.95, 178, 8), ring(s * 1.14, 140, 13), ring(s * 1.2, 100, 12), ring(s * 1.16, 62, 9)], { ...cut, w: 17, tone: 0.15, kids: 2 }, 28 + s)
    }
    // A fringe that never lies flat: it falls to his right, one lock stands up.
    const f = { thick: 0.22, sides: 8, n: 19, root: 0.42, sway: 0.35, tip: 1.9 }
    clump([ring(-0.2, 212, 7), ring(-0.62, 188, 16), ring(-0.94, 150, 16), ring(-1.03, 108, 12), ring(-0.98, 84, 11)], { ...f, w: 38, tone: -0.15 }, 2)
    clump([ring(0.0, 212, 8), ring(-0.36, 190, 18), ring(-0.64, 152, 18), ring(-0.72, 114, 14), ring(-0.62, 91, 13)], { ...f, w: 41 }, 1)
    clump([ring(-.1,199,7),ring(.15,169,17),ring(.235,140,21),ring(.09,116,22),ring(-.13,95,16)],{...f,w:37,tone:.14},3)
    clump([ring(.34,199,12),ring(.21,153,16),ring(-.056,132,22),ring(-.29,129,20),ring(-.49,110,18)],{...f,w:31,tone:.28},6)
    c.lock([ring(.31,170,7),ring(.25,142,23),ring(.14,125,23),ring(.14,107,18)],{w:6,n:14,tone:.51,sway:.4})
    clump([ring(0.5, 210, 8), ring(0.52, 188, 17), ring(0.44, 154, 17), ring(0.58, 135, 18), ring(0.82, 103, 14)], { ...f, w: 34, tone: 0.2 }, 5)
    clump([ring(0.6, 208, 8), ring(0.82, 184, 15), ring(0.9, 146, 15), ring(0.88, 110, 12), ring(0.97, 86, 11)], { ...f, w: 36, tone: -0.1 }, 8)
    // The pair of bent feathers echoes the swallows on the sleeves.
    clump([ring(-0.2, 207, 7), [-8, 226, 9], [19, 273, -1], [60, 275, -15], [93, 247, -22]], { ...f, w: 30, thick: 0.34, tone: 0.34, sway: 0.7, root: 0.6 }, 9)
    clump([ring(-0.45, 202, 4), [-16, 230, 17], [-31, 244, 18], [-56, 240, 13]], { w: 17, n: 14, tip: 1.4, kids: 1, sway: 0.6, tone: 0.2 }, 11)
    for (const s of [-1, 1]) {
      clump([ring(s * 0.5, 199, 9), ring(s * 0.88, 178, 21), ring(s * 1.16, 148, 29), [s * 112, 137 + 9 * s, 18]], { w: 31, tip: 1.5, kids: 2, turn: 0.25 * s, tone: 0.24, sway: 0.56 }, 33 + s)
      c.lock([ring(s, 160, 12), ring(s * 1.22, 111, 23), [s * 102, 89, 15], [s * 115, 93, -4]], { w: 19, tip: 1.7, sway: 0.5 })
    }
    // Air catches the tips just outside the leather cups.
    for(const s of [-1,1]){
      clump([ring(.66*s,178,4),ring(.89*s,151,25),ring(1.27*s,126+6*s,25),
        [s*112,113+10*s,28],[s*126,125+9*s,14]],{...f,w:28,kids:1,tone:.42},41+s)
      clump([ring(.89*s,141,16),ring(.93*s,109,20),ring(1.00*s,84,21),
        ring(.841*s,62,20),ring(.71*s,56+8*s,13)],{...f,w:26,kids:2,tone:.03},51+s)
    }
    goggles(m, ring)
  },
  // 0 to .3 the hem, .32 to .5 the sleeves.
  sheet: (size = 1) => sheet(1024 * size, (g) => {
    const d = dice(12), white = 0xf6ead2
    g.fillStyle = '#f6ead2'
    for (const [y, h] of [[0.262, 0.0035], [0.27, 0.0065]]) g.fillRect(0, y, 1, h)
    for (let i = 0; i < 17; i++) { const x = (i * 0.618) % 1, y = 0.235 - 0.17 * d() ** 1.3, r = d(0.013, 0.021), a = d(-0.9, 0.9); for (const o of [-1, 0, 1]) swallow(g, x + o, y, r, a, white, 1, 1.25) }
    g.fillRect(0, 0.468, 1, 0.006)
    for (const [x, y, r, a] of [[0.17, 0.43, 0.07, 0.5], [0.31, 0.405, 0.045, 0.2], [0.68, 0.43, 0.062, -0.4]]) swallow(g, x, y, r, a, white, 1, 0.3)
  }),
  wear(m, B) {
    const { at, torsoBone } = B, skin = this.look.skin
    bare(m, B, { c: skin, low: 1290, high: 1476 })
    crossed(m, B, { c: CREAM, band: CREAM, low: 1090, from: -34, to: 45, out: 6, wide: 20, soft: 0.4 })
    crossed(m, B, { c: PETROL, band: NAVY, pipe: CREAM, lining: NAVY, from: -46, to: 58, curve: 0.8, out: 12, wide: 30, seed: 11 })
    hips(m, B, { c: NAVY })
    const hem = (from, to, long) => (u, t) => [(mix(from, to, u) / TAU + 1) * 1, 0.29 - ((1050 - long(u)) * (1 - t)) / 800]
    const flap = (name, h0, h1, long, seed, over) => tail(m, B, name, h0, h1, long, { c: PETROL, lining: NAVY, trim: NAVY, seed, over, flare: 18, deep: 7, cols: 30, rows: 14, uv: hem(h0, h1, long) })
    flap('skirtF', -1.66, 0.3, (u) => 946 + 34 * u ** 3, 31, 0)
    flap('skirtF', -0.3, 1.66, (u) => 946 + 34 * (1 - u) ** 3, 32, 4)
    flap('skirtB', 1.6, TAU - 1.6, (u) => 925 - 73 * sin(PI * u) ** 2, 33, 2)
    belt(m, B, { c: OCHRE, low: 1034, high: 1094, out: 24, ribs: 2 })
    tie(m, B, 1064, 30, 4.4, CREAM)
    // The knot of the belt, and the bell that will answer for him.
    const K = at(-0.62, 1064, 35)
    for (const [dx, dy] of [[-10, 5], [10, 4]]) cord(m, array(9, (i) => { const a = (i / 8) * TAU; return [K[0] + dx + 9 * cos(a), K[1] + dy + 6.5 * sin(a), K[2] + 2 * cos(a * 2)] }), 3.6, { n: 24, c: CREAM, bone: torsoBone, twist: 8, close: false })
    for (const [x, l] of [[-7, 62], [6, 46]]) cord(m, [[K[0] + x * 0.4, K[1] - 4, K[2] + 2], [K[0] + x, K[1] - l * 0.5, K[2] + 5], [K[0] + x * 1.4, K[1] - l, K[2] + 9]], 3, { n: 12, c: CREAM, bone: torsoBone, twist: 7 })
    chime(m, [K[0] - 10, K[1] - 72, K[2] + 11], 11, BRASS, [[BONE.waist, 1]])
    for (const s of [1, -1]) {
      sleeve(m, B, s, { c: s > 0 ? CREAM : PETROL, lining: NAVY, trim: OCHRE, cut: SHORT, to: s > 0 ? 1210 : 1120, fall: 0.06, deep: 5, rows: 19, uv: (_, u, t) => [u + (s > 0 ? 0 : 0.5), 0.32 + 0.16 * t] })
      tight(m, B, s, { c: skin, from: 1290, kind: SKIN, folds: 0 })
      trousers(m, B, s, { c: INKY, to: 566, loose: 20, blouse: 13, lining: PETROL, trim: OCHRE })
      shank(m, B, s, { c: skin, from: 616, to: 300 })
      wraps(m, B, s, { c: NAVY, ties: OCHRE, from: 377, turns: 9 })
      foot(m, B, s, { upper: NAVY, sole: 0x7a4e32, strap: DEEP })
    }
    cuff(m, B, -1, { c: LINEN, edge: OCHRE, from: 962, to: 838, kind: CLOTH, ribs: 7, out: 3 })
    // Wooden beads on the other wrist.
    const arm = forearm(B, 1)
    if (m.fine > 0.5) for (let i = 0; i < 13; i++) ball(m, arm(i / 13, 846 + 4 * sin((i / 13) * TAU), 4), 5.2, i % 4 ? 0x7a4527 : OCHRE, 0, LEATHER)
    mail(m)
    // Letters show under the flap of the satchel.
    satchel(m, B, 1, { c: HIDE, dark: DEEP, metal: BRASS, letters: CREAM, size: 1.25 })
    // Scarf, longer behind than in front.
    const back = at(PI - 0.72, 1434, 38), front = at(-0.45, 1416, 39)
    scarf(m, B, { c: OCHRE, dark: 0xb4541b, r: 29, edge: CREAM, y: 1427, out: 16, seed: 5, ends: [
      { points: [back, [112, 1415, -120], [182, 1368, -176], [295, 1306, -222], [372, 1268, -256]], width: 73, trail: 1, sway: 0.85 },
      { points: [back, [104, 1395, -126], [180, 1302, -146], [262, 1186, -196]], width: 54, trail: 0.8, sway: 1.1 },
      { points: [front, at(-0.34, 1364, 44), at(-0.48, 1238, 44)], width: 58, sway: 0.35 },
    ] })
    return hands(m, B, { skin, scale: 0.98, nail: 0xf3b9a0, curl: 0.34 })
  },
}
