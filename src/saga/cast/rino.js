import { clasp } from './parements.js'
import { mix, step, sin, cos, abs, PI, TAU, array, add, blend, css, dice } from './moule.js'
import { SKIN, LEATHER, CLOTH, METAL } from './matiere.js'
import { build, drape, cord, foot, hands, BONE } from './corps.js'
import { sheet } from './tissu.js'
import { face, ears } from './tete.js'
import { comb } from './cheveux.js'
import { plait, lunettes } from './coiffures.js'
import * as V from './vestiaire.js'

// Rinô: scout and healer. Leaf green under a short cape, a copper plait, vials
// at the belt, and a left sleeve she sewed back herself, stitch by large stitch.
const GREEN = 0x3bb39b, PINE = 0x12695f, NIGHT = 0x1b3547, CREAM = 0xf8eed6, SAND = 0xe0c48e, HIDE = 0xa8673a, DEEP = 0x5e3a26, BRASS = 0xe2b356, LINEN = 0xebdfc6, CORAL = 0xe8745a
const sprig = (g, x, y, r, turn, fill, sx = 1, sy = 1) => {
  g.save(); g.translate(x, y); g.scale(sx * r, sy * r); g.rotate(turn); g.strokeStyle = g.fillStyle = css(fill); g.lineWidth = 0.09; g.lineCap = 'round'
  g.beginPath(); g.moveTo(0, 1); g.quadraticCurveTo(0.12, 0.1, 0, -0.75); g.stroke()
  for (const [px, py, a, l] of [[0, -0.95, 0, 0.36], [-0.3, -0.4, -0.85, 0.36], [0.33, -0.3, 0.85, 0.36], [-0.32, 0.22, -0.95, 0.32], [0.36, 0.32, 0.95, 0.32]]) { g.beginPath(); g.ellipse(px, py, l * 0.44, l, a, 0, TAU); g.fill() }
  g.restore()
}

export const rino = {
  id: 'rino', scale: 0.88, head: 1.18, neckZ: 9,
  build: build({ shoulder: 128, hip: 84, neck: 34.5, waist: 0.95, hips: 0.98, bust: 0.62, chest: 0.89, arm: 0.86, leg: 0.95 }),
  face: face({ width: 1.023, jaw: 0.913, chin: 0.877, length: 0.911, cheek: 4.36, eye: { x: 33.84, y: 80.4, w: 39.76, up: 15, low: 8.05, tilt: 1.97, peak: 0.95, arc: 0.89 }, brow: { y: 108.9, thick: 4.38, arch: 6.1, tilt: -1.6, in: 14.2 }, nose: { y: 45, out: 9.2, wide: 0.82 }, mouth: { y: 27.1, w: 14.1, upper: 1.6, lower: 2.4, curl: 3.6 } }),
  irisSize: 11.8, iris: [0x153034, 0x30896c, 0xc3e895, 0xfff9c9],
  look: {
    skin: 0xf8c9a4, blush: 0xf08a72, shade: 0xd08a68, shadow: 0xc98a72, lash: 0x2c1512, fold: 0xa35c46, brow: 0x7a3a22, lip: 0xdc7f72, seam: 0x86392f, lashes: 1.1, lower: 0.5,
    white: 0xffffff, rim: 0xe4a48c, inner: 0xb8545c, throat: 0x4a1a24, teeth: 0xfbf4ee, tongue: 0xd4737a, freckles: 0xcb7d54,
  },
  hair: { root: 0x75251a, tip: 0xf08b46 },
  poise: { lead: -1, forward: 0.08, width: 0.108 }, feet: 0.104, lively: 1.15,
  stance: { left: { at: [0.2, -0.02, -0.1], pole: [0.5, 0, 0.86] }, right: { at: [0.225, -0.05, -0.02], pole: [0.5, 0, 0.86] } },
  comb(m, H) {
    ears(m, this.face, H, this.look, { size: 0.98 })
    const c = { ...comb(m, H, this.hair), m }, { ring, clump, tousle } = c, cut = { thick: 0.32 }
    const line = (a) => (a < 0.8 ? 168 - 11 * step(0.2, 0.8, a) : a < 1.4 ? mix(157, 76, step(0.8, 1.28, a)) : a < 1.62 ? mix(76, 108, step(1.4, 1.58, a)) : a < 2.05 ? mix(108, 50, step(1.62, 2.02, a)) : mix(50, 26, step(2.05, 2.7, a)))
    c.pulled([-10, 227, -30], line, { lift: 5, ridges: 1.3, jag: 0.05, tone: -0.08 })
    // A bob cut with her own scissors: turned in at the jaw, one side longer.
    tousle([
      { y0: 120, y1: 20, from: 1.8, to: TAU - 1.8, n: 9, w: 31, lift: 12, out: -7, up: -14, tone: -0.35, wild: 0.6 },
      { y0: 172, y1: 34, from: 1.5, to: TAU - 1.5, n: 10, w: 36, lift: 19, out: 3, up: -13, tone: -0.1, wild: 0.7 },
      { y0: 216, y1: 86, from: 1.2, to: TAU - 1.2, n: 10, w: 37, lift: 24, out: 9, up: -9, tone: 0.1 },
      { y0: 226, y1: 158, from: 0.9, to: TAU - 0.9, n: 8, w: 32, lift: 19, out: 13, up: -3, tone: 0.24 },
    ], cut, 6)
    for (const s of [1, -1]) {
      clump([ring(s * 0.95, 200, 7), ring(s * 1.2, 162, 17), ring(s * 1.3, 112, 21), ring(s * 1.22, 62, 19), ring(s * 1.05, s > 0 ? 40 : 22, 12)], { ...cut, w: 36, tone: -0.12 }, 20 + s)
      clump([ring(s * 1.2, 196, 8), ring(s * 1.5, 156, 21), ring(s * 1.64, 104, 25), ring(s * 1.6, 54, 23), ring(s * 1.45, 24, 14)], { ...cut, w: 38, tone: 0.05 }, 24 + s)
      clump([ring(s * 0.8, 186, 8), ring(s * 1.04, 148, 15), ring(s * 1.13, 104, 16), ring(s * 1.05, 64, 13)], { ...cut, w: 18, tone: 0.22, kids: 2, sway: 0.4 }, 28 + s)
    }
    // The plait falls in front of the left shoulder, ribbon and leaf.
    const braid = [ring(1.3, 62, 17), [78, 20, 33], [87, -16, 65], [90, -49, 126], [82, -96, 167], [72, -181, 159]]
    c.lock(braid, { w: 25, thick: 0.5, n: 28, root: 0.6, tip: 5, tone: -0.26, sway: 0.44 })
    plait(c, braid, 11, 36, 41, CORAL, [0.6, 0.1, 0.8])
    // The part rises over the glasses. One long copper curl points to
    // the bridge and the two outer locks tuck behind the ears.
    const f = { thick: 0.21, sides: 8, n: 21, root: 0.35, sway: 0.42, tip: 2.4, kids: 1 }
    const arc = (points, w, tone, n) => clump(points.map(([a, y, h]) => ring(a, y, h)),
      { ...f, w, tone }, n)
    arc([[0.08, 201, 7], [0.59, 195, 21], [0.96, 155, 20], [1.18, 110, 17], [1.09, 66, 15]], 41, -0.07, 2)
    arc([[0.09, 201, 8], [0.41, 186, 23], [0.63, 154, 25], [0.78, 123, 17], [0.81, 101, 15]], 35, 0.14, 1)
    arc([[0.04, 200, 8], [0.22, 185, 23], [0.28, 149, 23], [0.25, 117, 18]], 21, -0.13, 3)
    arc([[0.04, 195, 9], [0.07, 177, 24], [0.08, 144, 25], [0.04, 112, 23], [-0.08, 91, 20]], 29, 0.18, 6)
    arc([[0.02, 202, 8], [-0.5, 194, 19], [-0.85, 158, 22], [-1.12, 114, 18], [-1.03, 77, 12]], 44, -0.1, 8)
    arc([[0.03, 197, 8], [-0.28, 186, 19], [-0.51, 155, 22], [-0.66, 120, 17], [-0.81, 93, 13]], 32, 0.16, 5)
    arc([[0.03, 199, 9], [-0.1, 173, 21], [-0.14, 143, 21], [-0.29, 122, 18]], 12, 0.31, 7)
    for (const s of [1, -1]) {
      const X = (x, y, z) => [s * x, y, z]
      c.lock([ring(s * 0.66, 176, 14), ring(s * 1.09, 141, 27), X(102, 98, 44),
        X(115, 64, 34), X(111, 38, 42), X(94, 29, 47)], { ...f, w: 7, tone: 0.29 })
      c.lock([ring(s * 1.06, 144, 11), X(83, 106, 57), X(87, 67, 45),
        X(82, 30, 48), X(64, 14, 58)], { ...f, w: 19, tone: 0.1 })
    }
    lunettes(m, H, this.face, { color: 0x7d3928, r: 23.8 })
    // A medicinal sprig with a hammered brass heart. Keep its silhouette at a distance.
    const pin = ring(-.92, 152, 34)
    cord(m, [ring(-1.04, 147, 6), ring(-0.96, 151, 22), pin, add(pin, [-8, 0, 10])],
      t => 2.3 + 2.4 * step(0.54, 0.89, t), { n: 9, sides: 7, c: BRASS, kind: METAL, bone: () => null })
    const petal = (angle, length, radius, col, rim, lift) => {
      const n = m.fine < 0.5 ? 4 : 8
      m.grid(n, 3, (i, j) => {
        const t = j / (n - 1), w = radius * (i - 1) * sin(PI * t) ** 0.6
        const dx = cos(angle) * length * t - sin(angle) * w, dy = sin(angle) * length * t + cos(angle) * w
        const h = lift + 5 * sin(PI * t) - 0.42 * abs(w)
        return { p: add(pin, [dx * 0.76 - h * 0.65, dy, dx * 0.65 + h * 0.76]), c: i === 1 ? col : rim, kind: CLOTH }
      })
    }
    for (const a of [1.65, 2.53, 3.5]) petal(a, 45, 12, GREEN, PINE, 0)
    for (let i = 0; i < 5; i++) petal(i * TAU / 5 + 0.5, 23, 9, CREAM, 0xffb98a, 6)
    V.ball(m, add(pin, [-8, 0, 10]), 6, BRASS)
  },
  // 0 to .3 the hem, .32 to .5 the sleeves (hers, the left, up to u = .4), .6 to 1 the cape.
  sheet: (size = 1) => sheet(1024 * size, (g) => {
    const d = dice(9), cream = css(CREAM)
    g.fillStyle = cream
    for (const [y, h] of [[0.264, 0.003], [0.273, 0.007]]) g.fillRect(0, y, 1, h)
    for (let i = 0; i < 15; i++) { const x = (i + 0.5) / 15; sprig(g, x, 0.228 - 0.02 * (i % 2), 0.026, d(-0.25, 0.25), CREAM, 1, 1.25) }
    for (const y of [0.462, 0.474]) g.fillRect(0, y, 1, 0.005)
    // The mended sleeve: a long tear, closed with coral thread.
    g.strokeStyle = css(CORAL); g.lineWidth = 0.0055; g.lineCap = 'round'
    for (let i = 0; i < 9; i++) { const y = 0.352 + i * 0.0122, x = 0.235 + 0.012 * sin(i * 0.8); g.beginPath(); g.moveTo(x - 0.028, y - 0.003); g.lineTo(x + 0.028, y + 0.004); g.stroke() }
    g.lineWidth = 0.003; g.beginPath(); for (let i = 0; i < 12; i++) g.lineTo(0.235 + 0.012 * sin(i * 0.65), 0.346 + i * 0.0098); g.stroke()
    sprig(g, 0.5, 0.778, 0.103, 0.22, PINE, 0.63, 1)
    for (let i = 0; i < 26; i++) sprig(g, (i + 0.5) / 26, 0.945, 0.017, 0, CREAM, 1, 1.6)
    g.fillStyle = css(SAND); g.fillRect(0, 0.972, 1, 0.008); g.fillRect(0, 0.916, 1, 0.004)
  }),
  wear(m, B) {
    const { at } = B, skin = this.look.skin
    V.bare(m, B, { c: skin, low: 1290, high: 1476 })
    V.crossed(m, B, { c: CREAM, band: CREAM, low: 1090, from: -40, to: 43, out: 5, wide: 20, soft: 0.4, lie: 0.6 })
    V.crossed(m, B, { c: GREEN, band: PINE, pipe: CREAM, lining: PINE, from: -62, to: 55, curve: 0.82, out: 12, wide: 28, seed: 14 })
    V.hips(m, B, { c: NIGHT })
    const hem = (h0, h1, long) => (u, t) => [mix(h0, h1, u) / TAU + 1, 0.29 - 0.27 * (1 - t)]
    const flap = (name, h0, h1, long, seed, over) => V.tail(m, B, name, h0, h1, long, { c: GREEN, lining: PINE, trim: PINE, seed, over, flare: 87, deep: 25, cols: 32, rows: 15, uv: hem(h0, h1, long) })
    flap('skirtF', -1.66, 0.35, (u) => 701 + 99 * u ** 3, 31, 0)
    flap('skirtF', -0.35, 1.66, (u) => 701 + 99 * (1 - u) ** 3, 32, 4)
    flap('skirtB', 1.6, TAU - 1.6, u => 700 - 57 * sin(PI * u), 33, 2)
    V.belt(m, B, { c: PINE, trim: SAND, low: 1036, high: 1104, out: 24, ribs: 3 })
    V.tie(m, B, 1070, 31, 4.2, SAND)
    for (const s of [1, -1]) {
      V.sleeve(m, B, s, { c: GREEN, lining: PINE, trim: PINE, cut: V.SHORT, to: s > 0 ? 1066 : 1106, fall: 0.08, deep: 6, rows: 21, uv: (_, u, t) => [s > 0 ? u * 0.4 : 0.5 + u * 0.4, 0.32 + 0.165 * t] })
      V.tight(m, B, s, { c: skin, from: 1180, kind: SKIN, folds: 0 })
      V.trousers(m, B, s, { c: 0x543039, to: 500, loose: 3, blouse: 4, lining: PINE })
      V.wraps(m, B, s, { c: LINEN, ties: CORAL, from: 526, turns: 16 })
      V.boot(m, B, s, { c: HIDE, trim: PINE, top: 246 })
      foot(m, B, s, { upper: PINE, sole: 0x8a5c3a, strap: HIDE })
    }
    // The hand that works is the left: bandaged up to the elbow.
    V.cuff(m, B, 1, { c: LINEN, edge: SAND, from: 1010, to: 836, kind: CLOTH, ribs: 10, out: 3 })
    V.cuff(m, B, -1, { c: HIDE, edge: BRASS, from: 940, to: 846, out: 3.4 })
    // Medicine bag on the right hip, vials and a roll of bandage in front.
    V.satchel(m, B, -1, { c: CREAM, dark: PINE, flap: PINE, metal: BRASS, size: 1.07 })
    V.pouch(m, B, 0.95, { c: HIDE, metal: BRASS, size: 0.92 })
    if (m.fine > 0.5) for (const [h, c, l] of [[0.24, 0x7fd8c0, 40], [0.42, 0xf0a55a, 34], [0.6, 0xe88a8a, 40]]) {
      const P = at(h, 1050, 36), bone = () => [[BONE.waist, 1]]
      cord(m, [P, add(P, [0, -l, 5])], 7, { n: 9, sides: 10, c, kind: METAL, bone, twist: 0 })
      cord(m, [add(P, [0, 9, 0]), add(P, [0, -2, 0])], 5, { n: 5, sides: 8, c: HIDE, bone, twist: 0 })
    }
    // A scalloped leaf mantle under a linen cape. The tips are longer
    // behind the arms to leave both hands free while treating a wound.
    drape(m, {
      rows: 18, cols: 81, lining: NIGHT, trim: CORAL,
      at: (u, t) => {
        const a = mix(0.33, TAU - 0.33, u)
        const edge = 1196 + 64 * cos(a) + 35 * cos(10 * PI * u) ** 2
        const flare = Math.sin(t * PI / 2) ** 0.65
        return [sin(a) * mix(61, 236, flare), mix(1447, edge, t), cos(a) * mix(49, 143, flare) - 9]
      },
      fold: (u, t) => 9 * t * cos(20 * PI * u),
      paint: (u, t) => t > 0.92 ? 0x91cf92 : PINE,
      bone: p => {
        const arm = step(96, 196, abs(p[0])) * 0.82
        return [[BONE.chest, 1 - arm], [p[0] > 0 ? BONE.armL : BONE.armR, arm]]
      },
    })
    V.cape(m, B, { c: CREAM, lining: PINE, trim: CORAL, low: 1244, open: 0.33, top: 1463, out: 14, deep: 158, folds: 10, hem: PINE, uv: p => [0.5 + Math.atan2(p[0], -p[2]) / TAU, 0.985 - (p[1] - 1244) / 560] })
    // A cord closes the linen cape at the brooch.
    for (const s of [-1, 1]) {
      const o = at(s * 0.35, 1398, 39)
      cord(m, [o, [47 * s, 1363, 118], [61 * s, 1319, 154], [55 * s, 1285, 182]], 4, { c: CORAL, bone: V.only('chest'), n: 16 })
    }
    const K = at(0, 1398, 40)
    cord(m, [at(-0.5, 1404, 34), add(K, [0, -5, 0]), at(0.5, 1404, 34)], 3.6, { n: 20, sides: 6, c: SAND, bone: B.torsoBone, twist: 12 })
    cord(m, [add(K, [-19, -5, 4]), add(K, [19, -5, 4])], 6.4, { n: 10, sides: 9, c: DEEP, kind: LEATHER, bone: B.torsoBone })
    clasp(m, B, add(K, [0, -5, 12]), 17, BRASS, CORAL)
    return hands(m, B, { skin, scale: 0.9, nail: 0xf6bda6, curl: 0.3 })
  },
}
