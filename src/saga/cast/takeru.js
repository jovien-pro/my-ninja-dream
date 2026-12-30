import { mix, step, sin, cos, abs, PI, TAU, array, add, unit, cross, blend, css } from './moule.js'
import { SKIN, LEATHER, CLOTH, METAL } from './matiere.js'
import { build, drape, cord, foot, hands, BONE } from './corps.js'
import { sheet } from './tissu.js'
import { face, ears } from './tete.js'
import { comb } from './cheveux.js'
import { hairline, knotted } from './coiffures.js'
import * as V from './vestiaire.js'

// Takeru: protector and rival. Marigold and indigo, broad shoulders, one plate of
// armour on the side he turns to the blow, a sabre worn the way his elders did.
const MARIGOLD = 0xe8962e, INDIGO = 0x2c3b66, NIGHT = 0x1d2440, CREAM = 0xf6e9cf, BRICK = 0xb4462c, HIDE = 0x8f5733, DEEP = 0x4e3024, BRASS = 0xe0ac4a, STEEL = 0x4c5f8c, LINEN = 0xe6d8bc

// The waist bends under the cuirass. Each hanging plate follows its own
// thigh with a gap at the centre, so the two legs can move independently.
function armour(m, B) {
  const brass = 0xffc762
  const scales = (u, t, n) => {
    const row = t * n, joint = row % 1
    if (t <= 0.04 || t >= 0.958) return brass
    if (joint < 0.16) return NIGHT
    if (joint > 0.73 && Math.abs(u * 6 - Math.round(u * 6)) < 0.14) return BRICK
    return blend(INDIGO, STEEL, 0.13 + 0.69 * joint)
  }
  drape(m, {
    rows: 31, cols: 52, kind: LEATHER, loop: true, inside: false, trim: BRASS, lining: NIGHT,
    at: (u, t) => {
      const h = u * TAU, y = mix(1096, 1260 + 65 * sin(h) - 25 * cos(2 * h), t)
      return B.at(h, y, 26 + 6 * t)
    },
    fold: (u, t) => 6 * ((t * 5) % 1), paint: (u, t) => scales(u * 2, t, 5), bone: B.torsoBone,
  })
  for (const s of [-1, 1]) {
    const front = s === 1 ? 0.59 : 0.5
    for (const back of [false, true]) {
      const start = back ? 1.72 : front, end = back ? PI - 0.08 : 1.66
      drape(m, {
        rows: 25, cols: 26, kind: LEATHER, lining: NIGHT, trim: BRASS, core: true,
        at: (u, t) => {
          const y = mix(1040, (back ? 643 : 670) + 60 * (2 * u - 1) ** 4 + 30 * u, t)
          const p = B.at(s * mix(start, end, u), Math.max(850, y), 20 + 83 * t ** 0.9)
          return [p[0], y, p[2]]
        },
        fold: (u, t) => 5.5 * ((4 * t) % 1) + 4 * sin(PI * u),
        paint: (u, t) => u < 0.05 || u > 0.95 ? NIGHT : scales(u, t, 4), bone: V.hang(back ? 'skirtB' : 'skirtF'),
      })
    }
  }
  // An upturned, overlapping collar protects the back of the neck.
  drape(m, {
    rows: 13, cols: 38, core: true, lining: NIGHT, trim: BRASS,
    at: (u, t) => {
      const a = mix(0.38, TAU - 0.38, u)
      return [sin(a) * (89 + 16 * t), mix(1398, 1491 - 39 * cos(a), t), (78 + 16 * t) * cos(a) - 18]
    },
    paint: (u, t) => t > 0.89 ? MARIGOLD : t < 0.27 ? NIGHT : INDIGO, bone: V.only('chest'),
  })
  // Three overlapping lames, with a bright edge and a raised spine.
  for (let k = 0; k < 3; k++) {
    drape(m, {
      rows: 11, cols: 24, kind: LEATHER, lining: NIGHT, trim: BRASS,
      at: (u, t) => {
        const a = (2 * u - 1) * 1.92
        const r = 84 + 6 * k + t * 12 - (k === 0 ? 34 * (1 - t) ** 2 : 0)
        return [B.armX + r * cos(a), 1431 - 72 * k - 94 * t - 15 * a * a, (r + 6) * sin(a)]
      },
      paint: (u, t) => t > 0.84 ? brass : t < 0.18 ? NIGHT : Math.abs(u - 0.5) < 0.065 ? MARIGOLD : STEEL,
      fold: (u, t) => 9 * (1 - Math.abs(2 * u - 1)) + 4 * t, bone: V.only('armL'),
    })
  }
}

export const takeru = {
  id: 'takeru', scale: 0.985, head: 1.09, neckZ: 9,
  build: build({ shoulder: 174, hip: 88, neck: 48, waist: 1.08, hips: 1.03, bust: 0, chest: 1.13, arm: 1.27, leg: 1.08 }),
  face: face({ width: 1.038, jaw: 1.255, chin: 1.21, length: 0.979, cheek: 0.86, eye: { x: 33.5, y: 85, w: 39.5, up: 8.9, low: 5.77, tilt: 6.42, peak: 1.034, arc: .59, lowerArc: .78 }, brow: { y: 102.1, thick: 8.32, arch: 3.2, arc: 1.18, tilt: 6.4, in: 10.1 }, nose: { y: 45, out: 14.5, wide: 1.18, bridge: 1.42 }, mouth: { y: 26.8, w: 21, upper: 1.2, lower: 2, curl: 0.3 } }),
  irisSize: 8.42, iris: [0x3a1a10, 0xb4601e, 0xffc05c, 0xfff2bc],
  look: {
    skin: 0xdf9c6e, blush: 0xcf7350, shade: 0xb2683f, shadow: 0xa6624a, lash: 0x140f18, fold: 0x7f412e, brow: 0x14172a, lip: 0xc0705a, seam: 0x64281f, lashes: 0.35, lower: 0,
    white: 0xffffff, rim: 0xc98564, inner: 0xb04a50, throat: 0x451722, teeth: 0xfdf6ec, tongue: 0xcf6a70, scar: [36, 108, 1.24, 47],
  },
  hair: { root: 0x0e1126, tip: 0x2a3658 },
  poise: { lead: 1, forward: 0.12, width: 0.15 }, feet: 0.14, lively: 1.1,
  stance: { left: { at: [0.27, 0.01, -0.04], pole: [0.8, 0, 0.6] }, right: { at: [0.268, -0.07, -0.02], pole: [0.6, 0, 0.8] } },
  comb(m, H) {
    ears(m, this.face, H, this.look, { size: 1.05 })
    const c = comb(m, H, this.hair), { ring, clump, tousle } = c
    const line = hairline({ front: 163, temple: 154, nape: 32, open: .95 })
    c.pulled([-10, 222, -44], line, { lift: 6, ridges: 1.5, tone: -0.2, jag: 0.03, feather: 8 })
    // The back: three rows of thick tips, thrown behind.
    tousle([
      { y0: 100, y1: 26, from: 2.0, to: TAU - 2.0, n: 8, w: 26, lift: 7, out: 10, up: -10, tone: -0.35, sweep: 0.16 },
      { y0: 154, y1: 78, from: 1.7, to: TAU - 1.7, n: 7, w: 41, lift: 13, out: 23, up: -2, tone: -0.13, sweep: -0.24, wild: 1.36 },
      { y0: 204, y1: 138, from: 1.5, to: TAU - 1.5, n: 7, w: 45, lift: 18, out: 32, up: 10, sweep: 0.26, wild: 1.36 },
    ], { thick: 0.26, n: 17, kids: 1, tip: 2.4 }, 8)
    // The top gathers under a brass binding. A short fan breaks the line
    // of the knot, then the lower locks sweep forward over the temples.
    const knot = [-9, 228, -53]
    const blade = { thick: 0.23, n: 21, sides: 7, root: 0.36, kids: 1, tip: 2.4, sway: 0.27 }
    for (const s of [1, -1]) {
      const P = (a, y, h) => ring(s * a, y, h)
      clump([P(0.13, 184, 7), P(0.59, 207, 15), P(1.16, 209, 15), P(2.24, 211, 13), knot],
        { ...blade, w: 51, tone: 0.1, turn: 0.2 * s }, 38 + s)
      clump([P(0.65, 165, 6), P(1.11, 177, 19), P(1.57, 178, 23), P(2.27, 194, 19), knot],
        { ...blade, w: 52, tone: -0.14 }, 40 + s)
      clump([P(0.9, 104, -5), P(1.14, 132, 12), P(1.68, 153, 20), P(2.12, 169, 23), P(2.52, 209, 17)],
        { ...blade, w: 40, tone: 0.03 }, 42 + s)
      clump([P(0.88, 173, 8), P(1.06, 141, 13), P(1.21, 107, 12), P(1.08, 62, 10)],
        { ...blade, w: 28, tone: -0.1 }, 44 + s)
    }
    c.bun(knot, 21, { squash: 1.36, axis: unit([0, 1, -1]), strands: 4, rows: 11, cols: 26 })
    const root = add(knot, [0, 9, -9])
    const spikes = [
      [-105, 259, -107], [-83, 304, -102], [-50, 284, -129], [-17, 319, -106],
      [31, 295, -98], [39, 269, -131], [78, 279, -104], [94, 238, -113],
      [-101, 206, -121], [-63, 180, -147], [44, 192, -157], [85, 211, -107],
    ]
    for (const [i, [x, y, z]] of spikes.entries()) {
      const height = y < 230 ? 34 : 19
      clump([root, [x * 0.2 - 9, mix(240, y, 0.43) + 10, -78],
        [x * 0.54 - 5, mix(240, y, 0.73) + height, mix(-77, z, 0.65)], [x * 0.81, y + 9, z + 6], [x, y, z]],
      { ...blade, w: i % 3 ? 39 : 27, tip: 1.94, turn: 0.21 * sin(i), tone: 0.23 * cos(i * 2.5), sway: 0.58, out: () => [0, 0.2, 1] }, 80 + i)
    }
    knotted({ ...c, m }, knot, 22, BRASS, [0, 1, -1])
    // The fringe parts over the scarred brow and leaves it in sight.
    const fore = (rows, w, tone, seed, turn = 0) => clump(rows.map(([a, y, h]) => ring(a, y, h)),
      { ...blade, w, tone, turn, sway: 0.39 }, seed)
    fore([[0.21, 179, 7], [-0.19, 208, 23], [-0.75, 186, 27], [-1.22, 163, 31], [-1.62, 163, 32], [-1.89, 190, 31]], 45, 0.12, 51, -0.26)
    fore([[0.22, 177, 11], [-0.14, 199, 24], [-0.54, 166, 25], [-0.98, 132, 25], [-1.38, 120, 27], [-1.73, 125, 29]], 41, -0.09, 52)
    fore([[0.18, 179, 10], [-0.1, 191, 24], [-0.42, 159, 24], [-0.64, 121, 21], [-0.82, 77, 14]], 34, 0.07, 53)
    fore([[0.23, 171, 4], [0.11, 190, 29], [-0.01, 155, 35], [-.17, 132, 30], [-0.36, 111, 23]], 34, 0.18, 54)
    fore([[0.19, 174, 7], [0.24, 178, 30], [0.18, 139, 34], [0.045, 114, 28], [-0.113, 93, 16]], 14, 0.24, 55)
    fore([[0.2, 180, 7], [0.6, 204, 19], [0.94, 186, 21], [1.32, 170, 23], [1.65, 182, 32]], 42, -0.14, 56, 0.22)
    fore([[0.24, 176, 12], [0.61, 190, 25], [0.93, 161, 24], [1.12, 123, 19], [1.21, 94, 25]], 38, 0.13, 57)
    fore([[0.24, 174, 8], [0.48, 177, 22], [0.64, 151, 22], [0.61, 110, 17]], 25, 0.02, 58)
    fore([[.25, 161, 8], [.38, 172, 20], [.48, 158, 26], [.44, 131, 22]], 14, .2, 59)
    fore([[.07, 192, 8], [-.14, 199, 26], [-.49, 171, 37], [-.87, 136, 34], [-1.34, 128, 45], [-1.54, 141, 54]], 19, .23, 60, -.33)
    for (const s of [1,-1]) {
      fore([[s*.82,155,6], [s*.98,138,20], [s*1.14,105,19], [s*1.26,68,16]], 19, .09, 64+s)
      fore([[s*.32,181,9], [s*.74,215,25], [s*1.24,188,30], [s*1.62,182,45], [s*1.88,200,49]], 15, .16, 68+s)
    }
  },
  // 0 to .3 the hem, .6 to 1 the rampart on the back.
  sheet: (size = 1) => sheet(1024 * size, (g) => {
    const wall = (y, n, w, h, c) => { g.fillStyle = css(c); for (let i = 0; i < n; i++) g.fillRect((i + 0.5 - w / 2) / n, y - h, w / n, h) }
    g.fillStyle = css(NIGHT); g.fillRect(0, 0.252, 1, 0.038)
    wall(0.252, 16, 0.56, 0.02, NIGHT)
    g.fillStyle = css(BRASS); g.fillRect(0, 0.259, 1, 0.0035); g.fillRect(0, 0.277, 1, 0.0035)
    // Rampart: a wall that closes a circle, and a door that stays open.
    g.save(); g.translate(0.5, 0.79); const r = 0.155
    g.fillStyle = css(NIGHT); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill()
    g.strokeStyle = css(BRASS); g.lineWidth = 0.007; g.beginPath(); g.arc(0, 0, r * 0.9, 0, TAU); g.stroke()
    g.beginPath(); g.arc(0, 0, r * 0.84, 0, TAU); g.clip()
    g.fillStyle = css(CREAM); g.fillRect(-r, -0.005, 2 * r, r); for (let i = -3; i < 4; i++) g.fillRect(i * 0.046 - 0.0145, -0.042, 0.029, 0.04)
    g.fillStyle = css(MARIGOLD); g.beginPath(); g.arc(0, -0.062, 0.03, 0, TAU); g.fill()
    g.strokeStyle = css(NIGHT); g.lineWidth = 0.0035; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(-r, 0.02 + j * 0.032); g.lineTo(r, 0.02 + j * 0.032); g.stroke(); for (let i = -4; i < 5; i++) { g.beginPath(); const x = i * 0.046 + (j % 2) * 0.023; g.moveTo(x, 0.02 + j * 0.032); g.lineTo(x, 0.052 + j * 0.032); g.stroke() } }
    g.fillStyle = css(NIGHT); g.beginPath(); g.moveTo(-0.032, r); g.lineTo(-0.032, 0.055); g.arc(0, 0.055, 0.032, PI, TAU); g.lineTo(0.032, r); g.fill()
    g.restore()
  }),
  wear(m, B) {
    const { at } = B, skin = this.look.skin, back = (s, u, t, p) => [0.5 + p[0] / 420, p[2] < 0 ? Math.min(0.99, Math.max(0.61, 0.79 + (1310 - p[1]) / 420)) : 0.61]
    V.under(m, B, { c: NIGHT, neck: INDIGO, pipe: BRASS, low: 1060 })
    V.crossed(m, B, { c: MARIGOLD, band: NIGHT, pipe: CREAM, lining: NIGHT, from: -78, to: 60, curve: 0.86, out: 13, wide: 32, seed: 6, soft: 0.4, uv: back })
    V.hips(m, B, { c: NIGHT })
    const hem = (h0, h1, long) => (u, t) => [mix(h0, h1, u) / TAU + 1, 0.29 - ((1050 - long(u)) * (1 - t)) / 800]
    const flap = (name, h0, h1, long, seed, over) => V.tail(m, B, name, h0, h1, long, { c: MARIGOLD, lining: NIGHT, trim: NIGHT, seed, over, flare: 21, deep: 7, cols: 30, rows: 15, uv: hem(h0, h1, long) })
    flap('skirtF', -1.66, 0.1, (u) => 852 + 52 * u ** 2, 31, 0)
    flap('skirtF', -0.1, 1.66, (u) => 852 + 52 * (1 - u) ** 2, 32, 4)
    flap('skirtB', 1.6, TAU - 1.6, () => 790, 33, 2)
    V.belt(m, B, { c: BRICK, trim: BRICK, low: 1032, high: 1108, out: 25, ribs: 3 })
    // A rope as thick as a thumb, knotted by someone who is always late.
    V.tie(m, B, 1070, 35, 9.5, CREAM, { sides: 9, twist: 26 })
    const K = at(-0.5, 1070, 46)
    cord(m, array(13, (i) => { const a = (i / 12) * TAU; return add(K, [15 * cos(a), 11 * sin(a), 4 * cos(a * 2)]) }), 8, { n: 30, sides: 8, c: CREAM, bone: B.torsoBone, twist: 9, close: false })
    const hung = V.hang('skirtF')
    for (const [x, l] of [[-12, 128], [9, 92]]) cord(m, [K, add(K, [x, -l * 0.4, 7]), add(K, [x * 1.6, -l, 6])], (t) => 7.5 + 3.5 * step(0.82, 0.95, t), { n: 18, sides: 8, c: (t) => (t > 0.84 ? BRICK : CREAM), bone: (p, t) => hung(p, 0, t), twist: 8 })
    for (const s of [1, -1]) {
      // Sleeves torn off at the shoulder, on purpose.
      V.sleeve(m, B, s, { c: MARIGOLD, lining: NIGHT, trim: NIGHT, cut: V.SHORT.map(([t, x, z]) => [t, x + 4, z + 4]), to: 1262, fall: 0, deep: 3, rows: 13 })
      V.shoulder(m, B, s, { c: skin, kind: SKIN })
      V.tight(m, B, s, { c: skin, from: 1262, kind: SKIN, folds: 0 })
      V.cuff(m, B, s, { c: s > 0 ? STEEL : HIDE, edge: BRASS, from: 1030, to: 838, out: 5, ribs: s > 0 ? 6 : 3 })
      V.trousers(m, B, s, { c: INDIGO, to: 352, loose: 27, blouse: 14, pleats: 6, lining: NIGHT })
      V.boot(m, B, s, { c: DEEP, trim: BRASS })
      foot(m, B, s, { upper: DEEP, sole: 0x2c1f1a, strap: BRASS })
    }
    armour(m, B)
    V.sling(m, B, 1, { c: BRICK, edge: BRASS, width: 48, out: 41, hip: 1054, belt: -9 })
    // The sabre, edge up, through the belt.
    const bone = () => [[BONE.waist, 1]], G = [150, 1082, 128], T = [214, 908, -452], D = unit(add(T, G, -1)), far = (k) => add(G, D, k), len = Math.hypot(...add(T, G, -1)), bend = (k) => add(far(k), [0, 26 * sin((PI * k) / len), 0])
    cord(m, array(9, (i) => bend((i / 8) * len)), 15.5, { n: 30, sides: 12, flat: 0.62, c: (t) => (t < 0.05 || t > 0.93 ? BRASS : abs(t - 0.24) < 0.03 ? BRICK : NIGHT), kind: LEATHER, bone, twist: 0 })
    cord(m, [far(-6), far(-5), far(3), far(4)], 34, { n: 8, sides: 16, flat: 0.8, c: BRASS, kind: METAL, bone, twist: 0 })
    cord(m, [far(-6), far(-86), add(far(-168), [0, -8, 0])], 13, { n: 26, sides: 10, flat: 0.72, c: (t) => (t > 0.94 ? BRASS : (t * 13) % 1 < 0.28 ? CREAM : BRICK), kind: CLOTH, bone, twist: 0 })
    return hands(m, B, { skin, scale: 1.1, nail: 0xe6b08e, curl: 0.38 })
  },
}
