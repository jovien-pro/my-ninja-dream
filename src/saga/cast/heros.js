import { yoke, sashKnot } from './parements.js'
import { mix, step, sin, cos, abs, max, PI, TAU, array, add, sub, unit, cross, blend, css, dice } from './moule.js'
import { SKIN, LEATHER, METAL, CLOTH } from './matiere.js'
import { build, drape, cord, foot, hands, BONE } from './corps.js'
import { sheet } from './tissu.js'
import { face, ears } from './tete.js'
import { comb } from './cheveux.js'
import { headband, kasa, mantle, armour } from './ceremonie.js'
import { regalia } from './insignes.js'
import * as V from './vestiaire.js'

// The one the player leads, from the first school bag to the coat of office.
// Five ranks, three elements: the scarf, the eyes and the linings take the
// colour of the element, and a compass star follows from rank to rank.
const NIGHT = 0x232738, NAVY = 0x2b3a55, CREAM = 0xf7ebd3, SAND = 0xe3bd80, SLATE = 0x45597a, INK = 0x2a3048, PAPER = 0xf6ecd6, RED = 0xb93a2c, GOLD = 0xe2b052, HIDE = 0x9a6038, DEEP = 0x5b3827, LINEN = 0xeaddc4
const ELEMENTS = {
  wind: { main: 0x2fb893, deep: 0x1c6a5c, iris: [0x0b3a30, 0x1f8f72, 0x86e0b4, 0xf0ffd8] },
  water: { main: 0x3f86e0, deep: 0x274f8c, iris: [0x0f2450, 0x2f6fc4, 0x8cc8f5, 0xeafaff] },
  fire: { main: 0xe2502f, deep: 0x8c2f28, iris: [0x3c140c, 0xae4a20, 0xf2a552, 0xfff0b8] },
}
const by = (grade, ...list) => list[grade]

// Four long points and four short ones, each cut in two tones.
function rose(g, x, y, r, [light, dark, short, ring]) {
  const ray = (a, long, half, c1, c2) => { for (const s of [1, -1]) { g.fillStyle = css(s > 0 ? c1 : c2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + long * sin(a), y - long * cos(a)); g.lineTo(x + half * sin(a + (s * PI) / 4), y - half * cos(a + (s * PI) / 4)); g.closePath(); g.fill() } }
  g.strokeStyle = css(ring)
  for (const [k, w] of [[0.98, 0.05], [0.84, 0.022]]) { g.lineWidth = r * w; g.beginPath(); g.arc(x, y, r * k, 0, TAU); g.stroke() }
  for (let i = 0; i < 4; i++) ray(((i + 0.5) * PI) / 2, r * 0.56, r * 0.15, short, blend(short, 0x000000, 0.25))
  for (let i = 0; i < 4; i++) ray((i * PI) / 2, r * 0.94, r * 0.24, light, dark)
  g.fillStyle = css(ring); g.beginPath(); g.arc(x, y, r * 0.09, 0, TAU); g.fill()
}
// The same star in metal and lacquer: a clasp.
function clasp(m, at, X, Y, N, r, c, metal, bone) {
  if (m.fine < 0.5 && r < 40) return
  const put = (a, k, h) => add(add(add(at, X, sin(a) * k * r), Y, cos(a) * k * r), N, h * r), hold = [[BONE[bone], 1]]
  m.grid(4, 25, (i, j) => { const a = (i / 24) * TAU, [k, h] = [[1.02, -0.1], [1.04, 0.16], [0.9, 0.2], [0.02, 0.1]][j]; return { p: put(a, k, h), c: j > 2 ? blend(c, 0x000000, 0.25) : metal, kind: j > 2 ? LEATHER : METAL, bone: hold } })
  for (const [turn, long, wide, h, tone] of [[PI / 4, 0.55, 0.16, 0.26, metal], [0, 0.86, 0.24, 0.34, CREAM]]) for (let q = 0; q < 4; q++) {
    const a = turn + (q * PI) / 2
    for (const s of [-1, 1]) m.grid(2, 2, (i, j) => ({ p: i ? (j ? put(a, long, h * 0.7) : put(a + (s * PI) / 4, wide, h * 0.7)) : put(a, j ? long : 0, h * 0.7 + (j ? 0 : 0.12)), c: s > 0 ? tone : blend(tone, c, 0.45), kind: tone === metal ? METAL : LEATHER, bone: hold }), { flip: s < 0 })
  }
}

// A half tied tail, a fringe that falls on one side, one long lock by the ear.
function hairdo(m, H, person, grade, tie) {
  const c = comb(m, H, person.hair), { ring, clump, lock } = c, knot = [0, 190, -84], P = (x, y, z) => add(knot, [x, y, z]), len = by(grade, 128, 176, 214, 252, 276), d = dice(23)
  const line = (a) => (a < 0.8 ? 180 - 9 * step(0.2, 0.8, a) : a < 1.4 ? mix(171, 78, step(0.8, 1.28, a)) : a < 1.62 ? mix(78, 108, step(1.4, 1.58, a)) : a < 2.05 ? mix(108, 52, step(1.62, 2.02, a)) : mix(52, 26, step(2.05, 2.7, a)))
  c.pulled(knot, a => line(a) - (grade === 0 ? 23 : 12) * (1-step(.73,1.26,a)), { lift: 7, ridges: 1.5, jag: .029, feather: 9 })
  const cut = { thick: 0.34 }
  // The nape is left free, in short layers.
  c.tousle([
    { y0: 96, y1: 22, from: 2.0, to: TAU - 2.0, n: 9, w: 23, lift: 6, out: 9, up: -12, tone: -0.35, jag: 8 },
    { y0: 132, y1: 58, from: 1.78, to: TAU - 1.78, n: 9, w: 27, lift: 10, out: 15, up: -9, tone: -0.12, jag: 8 },
  ], { ...cut, root: 0.06, ao: 0.95 }, 7)
  // The tied tail folds under the hat at the final promotion.
  if (grade < 4) {
    // The tail: a short fan on top, long locks under it.
    for (const k of [-3.5, 3.5]) { const ax = unit(sub(knot, c.centre)), ex = [1, 0, 0], ey = cross(ax, ex); cord(m, array(17, (i) => { const f = (i / 16) * TAU; return add(add(add(knot, ax, k + 4), ex, cos(f) * 16), ey, sin(f) * 16) }), 4.8, { n: 30, sides: 6, c: tie, twist: 14, close: false }) }
    for (let i = 0; i < 7; i++) {
      const f = mix(-1, 1, i / 6), l = len * (1 - 0.22 * abs(f)) * d(0.86, 1.1), z = i % 2 ? 8 : -8
      clump([P(f * 7, 2, -2), P(f * 14, 24 - 9 * abs(f), -24), P(f * 18, 8 - 14 * abs(f), -56 + z), P(f * 22, -l * 0.42, -66 + z), P(f * 20 + 3, -l * 0.76, -50 + z), P(f * 14 - 2, -l, -58 + z + d(-9, 9))], { w: 26, thick: 0.44, n: 26, sides: 8, root: 0.4, tip: 1.9, kids: 3, sway: 0.95, tone: d(-0.2, 0.2) }, 30 + i)
    }
    for (const [f, y] of [[-0.55, 32], [0.1, 40], [0.7, 27]]) clump([P(f * 8, 5, -2), P(f * 24, 24, -14), P(f * 48, y, -34), P(f * 64, y - 22, -58)], { w: 19, thick: 0.4, n: 14, tip: 1.6, kids: 2, sway: 0.5, tone: 0.25 }, 50 + round2(f))
  }
  // Sides, over the top of the ears.
  for (const s of [1, -1]) {
    clump([ring(s * 1.0, 196, 8), ring(s * 1.24, 160, 15), ring(s * 1.33, 118, 15), ring(s * 1.27, 74, 13)], { ...cut, w: 30, tone: -0.2 }, 20 + s)
    clump([ring(s * 0.92, 182, 8), ring(s * 1.11, 142, 14), ring(s * 1.18, 100, 13), ring(s * 1.15, s > 0 ? 34 : 60, 12)], { ...cut, w: s > 0 ? 21 : 16, tone: 0.12, kids: 2, sway: 0.5 }, 28 + s)
  }
  // The long lock, held by two beads.
  const X = [ring(1.02, 150, 9), ring(1.13, 104, 14), ring(1.13, 58, 14), [66, 16, 40], [62, -22, 45], [64, -58, 48]]
  lock(X, { w: 12, thick: 0.5, n: 24, tip: 2, root: 0.4, sway: 0.9, tone: 0.2 })
  if (grade && m.fine > 0.5) for (const [y, t] of [[-16, 0.42], [-27, 0.5]].slice(0, grade > 1 ? 2 : 1)) V.ball(m, [62.6, y, 44.6], 7.6, y < -20 ? GOLD : tie, t, y < -20 ? METAL : LEATHER)
  // Short, wind-swept layers on top. The fringe parts over the star
  // once the student earns the forehead protector.
  if (grade === 4) kasa(m)
  else {
    if (grade) headband(m, c, grade, person.iris[0])
    c.tousle(
      [
        { y0: 196, y1: 147, from: 0.82, to: TAU - 0.82, n: 16, w: 40, lift: 19, out: 27, up: 14, sweep: 0.12, jag: 5 },
        { y0: 170, y1: 98, from: 1.08, to: TAU - 1.08, n: 14, w: 34, lift: 18, out: 23, up: -4, jag: 9 },
      ],
      { thick: 0.39, kids: 1, root: 0.5, sway: 0.32 },
      32,
    )
    // The part sits toward the beaded lock. A firm root and a curved
    // last third form hooks above the band instead of a ring of spikes.
    const tips = [[-115,185],[-99,208],[-83,242],[-46,258],[24,248],[69,268],[106,228],[114,191]]
    // The parting rises off the scalp in two loose, asymmetric arcs.
    clump([[-6,186,53],[-16,215,48],[-4,239,45],[26,250,42],[56,242,40],[61,223,51]],
      {w:33,n:19,thick:.27,tip:1.64,kids:1,tone:.32,root:.82,sway:.34},142)
    clump([[-7,189,49],[-23,223,58],[-60,237,42],[-92,232,28],[-109,214,21]],
      {w:29,n:21,thick:.24,root:.72,tone:.27,kids:1,sway:.32},145)
    tips.forEach(([tx,ty],i) => {
      const x = (i-3.5)/3.5
      const h = 235 - 44 * abs(x)
      clump([ring(x*.6,173,10),ring(x*.78,198,21),[x*72+4,h,34],
        [tx*.85, (ty+h)*.5-9*abs(x),13], [tx,ty,-7-i*3]],
        { w: 42, thick:.29, root:.53, n:17,tip:1.75, kids:2, sway:.32, tone:i%2?.24:-.08 },114+i)
    })
    for (const s of [-1,1]) {
      clump([ring(.04,204,21),ring(.38*s,211,28),ring(.79*s,193,35),
        ring(1.02*s,165,33), [111*s,155-10*s,37],[128*s,169-12*s,18]],
        {w:37,thick:.31,n:21,kids:2,turn:.24*s,root:.43,tip:1.52,sway:.4,tone:.29},171+s)
      lock([ring(.04,207,14),ring(.58*s,211,28),[s*86,191,51],[s*102,192-9*s,46],[s*114,202-8*s,44]],
        {w:9,thick:.2,n:14,root:.22,tip:1.65,sway:.5,tone:.41})
      lock([ring(.92*s,156,15),ring(1.19*s,118,23),[s*102,99,47],[s*116,112+8*s,31]],{w:22,thick:.24,tip:1.63,sway:.44})
    }
  }
  for (const s of [-1, 1]) {
    const cut = { w: 38, thick: 0.33, root: 0.48, n: 19, tip: 1.68, kids: 2, sway: 0.26 }
    clump([ring(s * 0.48, 200, 7), ring(s * 0.88, 174, 25), ring(s * 0.94, 143, 29), ring(s * 0.91, 113, 26), ring(s * 0.99, 67 + s * 10, 20)], cut, 46 + s)
    clump([ring(s * 0.15, 213, 10), ring(s * 0.45, 192, 33), ring(s * 0.7, 159, 36), ring(s * 0.76, 132, 34), ring(s * 0.58, 102 + s * 9, 26)], { ...cut, w: 32, tone: 0.16 }, 50 + s)
  }
  if (grade === 4) {
    for (const s of [-1, 1]) clump([ring(0.18 * s, 176, 7), ring(0.31 * s, 151, 15), ring(0.4 * s, 135, 17), ring(0.29 * s, 120, 21)], { w: 34, thick: 0.3, n: 15, root: 0.7, kids: 1, tip: 1.75, tone: 0.14 }, 93 + s)
  }
  if (grade>0 && grade<4) {
    // Layering leaves the compass visible even at a flat viewing angle.
    const bang = {w:42,thick:.244,n:22,kids:2,root:.69,sway:.18,tip:1.85}
    for(const s of [-1,1]){
      clump([ring(.064,198,16),ring(.23*s,194,17),ring(.43*s,181,20),
        ring(.72*s,157,31),ring(.82*s,132,27),ring(.76*s,101+8*s,18)],{...bang,tone:.02},68+s)
      clump([ring(.08,207,18),ring(.155*s,199,26),ring(.364*s,180,31),
        ring(.553*s,152,34),ring(.566*s,131+s*6,33),ring(.44*s,109+6*s,29)],{...bang,w:s<0?34:29,tone:.36},86+s)
      lock([ring(.07,202,18),ring(.28*s,192,37),ring(.51*s,172,40),ring(.49*s,142,36),ring(.415*s,127,33)],
        {w:5.7,thick:.19,n:16,tone:.46,sway:.27})
    }
    clump([ring(.14,209,8),ring(-.036,198,19),ring(-.102,185,18),ring(-.156,158,24)],
      {...bang,w:24,kids:1,tone:-.08},64)
  } else {
    if(!grade) {
      for(const s of [-1,1]) clump([ring(.1*s,194,12),ring(.28*s,181,15),ring(.48*s,152,19),ring(.57*s,122,23),ring(.49*s,98,17)],
        {w:46,thick:.27,n:18,kids:1,root:.91,tip:1.82,sway:.26},173+s)
    }
    const swept = { w:40, thick:.29,n:19,kids:2,root:.59,sway:.25,tip:1.58 }
    clump([ring(-.54,200,9),ring(-.32,205,28),ring(-.18,188,36),ring(-.35,127,34)],swept,64)
    clump([ring(-.43,206,9),ring(-.08,202,26),ring(.19,185,31), ring(.38,112,34)],{...swept,tone:.25},62)
    clump([ring(-.48,199,13),ring(-.2,168,28),ring(-.13,131,34),ring(-.43,111,24)],{...swept,w:28},79)
  }
}
const round2 = (x) => Math.round(x * 10)

// Textile atlas: brow above .11, hem to .30, sleeves .32 to .50, back below .55.
const linen = (grade, { main, deep }) => (size = 1) => sheet(1024 * size, (g) => {
  const d = dice(31), bar = (c, y, h) => { g.fillStyle = css(c); g.fillRect(0, y, 1, h) }
  const hills = (y, n, high, [a, b]) => { for (let i = 0; i < n; i++) for (const [w, h, c] of [[0.5, i % 2 ? 0.66 : 1, a], [0.27, i % 2 ? 0.36 : 0.56, b]]) { g.fillStyle = css(c); g.beginPath(); const x = (i + 0.5) / n; for (const [px, py] of [[-1, 0], [-0.62, 0.42], [-0.5, 0.42], [-0.2, 1], [0.2, 1], [0.5, 0.42], [0.62, 0.42], [1, 0]]) g.lineTo(x + (px * w) / n, y - py * h * high); g.fill() } }
  if (grade === 0) {
    bar(NAVY, 0.262, 0.028)
    g.fillStyle = css(CREAM)
    for (let i = 0; i < 60; i++) { g.fillRect(i / 60, 0.254, 0.009, 0.0022); g.fillRect(i / 60, 0.274, 0.009, 0.0022) }
    bar(NAVY, 0.47, 0.03)
    // Lengthened once already: the old hem still shows.
    g.globalAlpha = 0.45; for (let i = 0; i < 60; i++) { g.fillStyle = css(HIDE); g.fillRect(i / 60, 0.215 + 0.002 * d(), 0.008, 0.002) } g.globalAlpha = 1
    rose(g, 0.5, 0.8, 0.1, [NAVY, blend(NAVY, 0x000000, 0.3), main, NAVY])
  }
  if (grade === 1) {
    bar(main, 0.27, 0.007); bar(CREAM, 0.281, 0.0028); bar(main, 0.468, 0.009); bar(CREAM, 0.482, 0.004)
    for (let i = 0; i < 9; i++) for (const o of [0]) rose(g, (i + 0.5) / 9 + o, 0.232, 0.019, [CREAM, blend(CREAM, SLATE, 0.4), main, CREAM])
    rose(g, 0.5, 0.8, 0.155, [CREAM, blend(CREAM, SLATE, 0.35), main, CREAM])
  }
  if (grade === 2) {
    bar(GOLD, 0.272, 0.004); bar(GOLD, 0.281, 0.002)
    hills(0.268, 14, 0.04, [NIGHT, main])
    rose(g, 0.5, 0.8, 0.16, [CREAM, GOLD, main, GOLD])
  }
  if (grade === 3) {
    bar(GOLD, 0.281, 0.005); bar(deep, 0.262, 0.017); bar(GOLD, 0.258, 0.003)
    hills(0.258, 10, 0.075, [deep, GOLD])
    bar(GOLD, 0.476, 0.005); hills(0.474, 7, 0.07, [deep, GOLD])
    for (let i = 0; i < 26; i++) { g.fillStyle = css(GOLD, 0.8); g.beginPath(); g.arc(d(), 0.17 - 0.13 * d(), 0.0016 + 0.0016 * d(), 0, TAU); g.fill() }
    rose(g, 0.5, 0.8, 0.165, [CREAM, GOLD, main, GOLD])
  }
  if (grade) regalia(g, grade, rose, main)
})

const known = new Map()
export function hero(grade, affinity) {
  const key = grade + '-' + affinity
  if (!known.has(key)) known.set(key, portrait(grade, ELEMENTS[affinity] ? affinity : 'fire'))
  return known.get(key)
}
function portrait(grade, affinity) {
  const E = ELEMENTS[affinity], { main, deep } = E, skin = blend(0xf3c4a0,0xe7ac82,grade / 4), k = grade / 4, scale = by(grade, 0.84, 0.904, 0.969, 1, 1.02)
  return {
    id: 'heros-' + grade + '-' + affinity, scale, head: by(grade, 1.2, 1.14, 1.09, 1.06, 1.05), neckZ: 9, caped: grade === 4,
    build: build({ shoulder: by(grade, 134, 140, 151, 165, 172), hip: mix(80, 83, k), neck: mix(35, 44, k), waist: 0.99, hips: 0.93, bust: 0, chest: mix(0.93, 1.079, k), arm: mix(0.9, 1.11, k), leg: mix(0.92, 1, k) }),
    face: face({
      width: mix(0.994, 0.979, k),
      jaw: mix(0.96, 1.148, k),
      chin: mix(0.94, 1.102, k),
      cheek: mix(2.82, 0.91, k),
      length: mix(0.902, 1.005, k),
      eye: { x: 32.25, y: mix(80, 85, k), w: mix(39.2, 37, k), up: mix(14, 9.6, k), low: mix(7.1, 4.8, k), tilt: mix(4.4,6.65,k), peak: 0.99, arc: 0.57 },
      brow: { y: mix(104.7,104,k), thick: mix(6.7,7.88,k), arch: 5.3, arc: 1.5, tilt: mix(6.6,7.58,k), in: 11.5 },
      nose: { y: mix(45, 48, k), out: mix(9.4, 14, k), bridge: 0.97 + 0.44 * k, wide: mix(0.89, 1.09, k) },
      mouth: { y: mix(27, 28.5, k), w: mix(16.6, 18.7, k), upper: 1.26, lower: 1.75, curl: mix(.25,-1.45,k), asymmetry: .38 },
    }),
    irisSize: mix(11.25, 8.82, k),
    iris: E.iris,
    look: {
      skin, cheekLight: .77, blush: 0xe88a6c, shade: 0xcd8763, shadow: 0xc08068, lash: 0x1c1418, fold: 0x91503c, brow: 0x2a1921, lip: 0xcf7e6c, seam: 0x74382f, lashes: 0.71, lower: 0.27,
      white: 0xffffff, rim: 0xd99a80, inner: 0xb8545c, throat: 0x4a1a24, teeth: 0xfbf4ee, tongue: 0xd4737a, ...(grade > 1 ? { scar: [-42, 53, 1.05, 32] } : {}),
    },
    hair: { root: 0x2d1b25, tip: blend(0xb56339,0x703747,k) },
    poise: { lead: 1, forward: 0.06, width: 0.104 + 0.025 * k }, feet: 0.11, lively: 0.8,
    // Free length affected by wind: scarf at lower grades, mantle at the last.
    trail: by(grade, 0.36, 0.5, 0.62, 0.7, 0.51) * scale,
    stance: { left: { at: [grade ? 0.225 + 0.021 * k : 0.25, -0.05, -0.07], pole: [0.6, 0, 0.8] }, right: { at: [0.221 + 0.021 * k, -0.09, -0.04], pole: [0.4, 0, 0.92] } },
    sheet: linen(grade, E),
    comb(m, H) { ears(m, this.face, H, this.look, { size: 1.02 }); hairdo(m, H, this, grade, main) },
    wear(m, B) { return wardrobe(m, B, grade, main, deep, skin) },
  }
}

// A travelling coat worn over one arm. The long half grows with the
// apprentice. Its pale chevron crosses the hip and reappears on the back.
function ridingCoat(m, B, grade, main, deep) {
  const hem = by(grade, 686, 540, 413)
  for (const back of [false, true]) {
    const bone = V.hang(back ? 'skirtB' : 'skirtF')
    drape(m, {
      rows: 24, cols: back ? 38 : 28, lining: NIGHT, trim: CREAM, keep: back, core: true,
      at: (u, t) => {
        const a = back ? mix(1.52, PI + 1.13 - 0.47 * t, u) : mix(0.23 + 0.31 * t, 1.65, u)
        const y = mix(1045, back ? hem + (831 - hem) * u ** 1.9 - 60 * sin(u * PI) : hem + (919 - hem) * (1 - u) ** 2.45, t)
        const [x, , z] = B.at(a, max(y, 850), 16 + 89 * t ** 1.34)
        return [x, y, z - (back ? 41 : 5) * t * t]
      },
      fold: (u, t) => (2 + 11 * t) * sin((back ? 7 : 4) * PI * u + 0.9 * t),
      paint: (u, t) => {
        const chevron = t + 0.14 * abs(u - (back ? 0.24 : 0.7))
        if (t > 0.945 || u < 0.04 || u > 0.96) return deep
        if (chevron > 0.78 && chevron < 0.89) return CREAM
        return t < 0.29 ? blend(main, deep, 0.56) : main
      },
      bone,
    })
  }
  // Cropped overdress swept from the shoulder to the opposite waist.
  drape(m, {
    rows: 23, cols: 39, core: true, inside: false, trim: CREAM, lining: deep,
    at: (u, t) => {
      const y = mix(1071, 1420, t)
      const a = mix(-0.49 + 1.3 * t, PI - 0.15 - 0.31 * t, u)
      return B.at(a, y, 22 + 10 * sin(t * PI))
    },
    fold: (u, t) => 3.5 * (1 + sin(u * TAU * 3 + t * 2)) * (1 - t),
    paint: (u, t) => u < 0.075 || u > 0.95 ? CREAM : u < 0.17 ? deep : main, bone: B.torsoBone,
  })
}

function wardrobe(m, B, grade, main, deep, skin) {
  const { at } = B, back = (s, u, t, p) => [0.5 + p[0] / 420, p[2] < 0 ? Math.min(0.99, max(0.61, 0.8 + (1322 - p[1]) / 420)) : 0.61]
  const hem = (h0, h1, long) => (u, t) => [mix(h0, h1, u) / TAU + 1, max(0.122, 0.29 - ((1050 - long(u)) * (1 - t)) / 800)]
  const cloth = by(grade, SAND, SLATE, deep, INK, PAPER), band = by(grade, NAVY, NIGHT, NIGHT, deep, RED), pipe = by(grade, main, main, GOLD, GOLD, GOLD), lining = by(grade, NAVY, deep, NIGHT, deep, 0x901e28)
  const flap = (name, h0, h1, long, seed, over, o = {}) => V.tail(m, B, name, h0, h1, long, { c: cloth, lining, trim: pipe, seed, over, flare: 30, deep: 11, cols: 30, rows: 15, uv: hem(h0, h1, long), ...o })
  const star = (h, y, out, r, bone = 'chest') => { const N = unit([sin(h), 0.12, cos(h)]), X = unit(cross([0, 1, 0], N)); clasp(m, at(h, y, out), X, cross(N, X), N, r, deep, GOLD, bone) }
  V.bare(m, B, { c: skin, low: 1290, high: 1476 })
  if (grade >= 2) V.under(m, B, { c: NIGHT, neck: NIGHT, pipe: GOLD, low: 1100 })
  else V.crossed(m, B, { c: CREAM, band: CREAM, low: 1090, from: -50, to: 42, top: 1440, out: 5, wide: 20, soft: 0.35, lie: 0.6 })
  V.crossed(m, B, { c: grade === 4 ? 0x25263b : cloth, band, pipe, lining: band, from: grade === 2 ? -84 : -66, to: grade === 2 ? 50 : 56, curve: 0.84, out: grade === 3 ? 8 : 12, wide: 30, lie: grade === 3 ? 0.4 : 1, seed: 11 + grade, soft: grade < 3 ? 0.39 : 1, uv: grade === 4 ? null : back })
  V.hips(m, B, { c: grade ? NIGHT : NAVY })

  if (grade < 3) {
    const low = by(grade, 889, 867, 905), rise = by(grade, 18, 30, 60)
    flap('skirtF', -1.66, 0.3, (u) => low + rise * u ** 3, 31, 0)
    flap('skirtF', -0.3, 1.66, (u) => low + rise * (1 - u) ** 3, 32, 1, { flare: 18 })
    flap('skirtB', 1.6, TAU - 1.6, () => low - 6, 33, 0, { flare: 16 })
    ridingCoat(m, B, grade, main, deep)
  } else {
    const front = grade === 3 ? 696 : 587, rear = grade === 3 ? 545 : 485, long = { flare: 56, deep: 17, rows: 24, cols: 32 }, o = grade === 4 ? 7 : 3
    flap('skirtF', -1.68, grade === 4 ? -0.41 : -0.27, (u) => front + 60 * u ** 2, 41, o, long)
    flap('skirtF', grade === 4 ? 0.41 : 0.27, 1.68, (u) => front + 60 * (1 - u) ** 2, 42, o, long)
    flap('skirtB', 1.58, PI + 0.05, () => rear, 43, o + 3, long)
    flap('skirtB', PI - 0.05, TAU - 1.58, () => rear, 44, o + 6, long)
  }
  const sash = by(grade, NAVY, main, HIDE, deep, RED)
  V.belt(m, B, { c: sash, trim: grade > 2 ? GOLD : sash, low: 1034, high: by(grade, 1080, 1088, 1080, 1112, 1118), out: grade === 4 ? 29 : 24, ribs: grade === 2 ? 0 : 2, kind: grade === 2 ? LEATHER : CLOTH })
  V.tie(m, B, by(grade, 1058, 1061, 1058, 1074, 1077), grade === 4 ? 37 : 31, 4.6, by(grade, CREAM, CREAM, DEEP, GOLD, GOLD))

  for (const s of [1, -1]) {
    const wide = grade > 2, cut = { c: cloth, lining, trim: pipe, uv: (_, u, t) => [u + (s > 0 ? 0 : 0.4), 0.32 + 0.175 * t] }
    if (grade < 3 && s > 0) V.sleeve(m, B, s, { ...cut, c: main, trim: CREAM, lining: deep, cut: V.WIDE, to: 1084 + 39 * grade, fall: 0.18, deep: 7 })
    else if (grade === 0) V.sleeve(m, B, s, { ...cut, cut: V.SHORT, to: 1030, fall: 0.1, deep: 6, rows: 21 })
    else if (grade === 1) V.sleeve(m, B, s, { ...cut, cut: V.SHORT, to: 1118, fall: 0.06, deep: 5, rows: 20 })
    if (wide) V.sleeve(m, B, s, { ...cut, cut: V.WIDE, to: grade === 3 ? 1060 : 1046, fall: 0.3, deep: 9 })
    if (grade === 2) V.shoulder(m, B, s, { c: NIGHT, out: 3 })
    if (grade > 1) V.tight(m, B, s, { c: NIGHT, from: 1250, to: 850, out: 2 })
    else V.tight(m, B, s, { c: skin, from: 1180, kind: SKIN, folds: 0 })
    if (!grade) V.cuff(m, B, s, { c: LINEN, edge: NAVY, from: 948, to: 852, kind: CLOTH, ribs: 7 })
    if (grade) V.cuff(m, B, s, { c: by(grade, 0, HIDE, HIDE, deep, RED), edge: by(grade, 0, main, GOLD, GOLD, GOLD), from: 990, to: 842 })
    if (grade === 0) {
      V.trousers(m, B, s, { c: NAVY, to: 478, loose: 14, blouse: 5, lining: NIGHT, trim: main })
      V.shank(m, B, s, { c: skin, from: 530, to: 112 })
      V.wraps(m, B, s, { c: LINEN, from: s > 0 ? 300 : 236, turns: s > 0 ? 8 : 6 })
    } else if (grade === 4) {
      V.trousers(m, B, s, { c: INK, to: 357, loose: 11, blouse: 5, pleats: 5, lining: NIGHT })
      V.boot(m, B, s, { c: NIGHT, trim: GOLD, top: 370 })
    } else {
      V.trousers(m, B, s, { c: grade === 1 ? 0x2c3850 : NIGHT, to: grade === 1 ? 388 : 322, loose: grade === 1 ? 10 : 6, blouse: 8, lining: NIGHT })
      if (grade === 1) V.wraps(m, B, s, { c: LINEN, ties: main, turns: 12 })
      else V.boot(m, B, s, { c: DEEP, trim: grade === 2 ? HIDE : GOLD })
    }
    foot(m, B, s, { upper: by(grade, NAVY, NIGHT, DEEP, DEEP, NIGHT), sole: grade === 2 || grade === 3 ? 0x33241c : 0x8a5c3a, strap: by(grade, HIDE, main, HIDE, GOLD, RED) })
  }

  if (grade < 3) {
    yoke(m, B, -1, { cloth: grade === 0 ? NAVY : NIGHT, binding: deep, edge: grade === 0 ? main : GOLD, motif: grade === 1 ? 'wing' : 'diamond', fall: 105 + grade * 14, width: 0.86 })
    sashKnot(m, B, -0.34, 1064, 33, deep, grade ? GOLD : CREAM)
  }
  if (grade === 0) { V.satchel(m, B, 1, { c: HIDE, dark: DEEP, metal: GOLD, letters: CREAM, size: 1.08 }); star(-0.4, 1300, 21, 15) }
  if (grade === 1) {
    V.pouch(m, B, -0.95, { c: HIDE, metal: GOLD }); V.pouch(m, B, -1.75, { c: DEEP, metal: GOLD, size: 0.85 }); V.pouch(m, B, 1.3, { c: HIDE, metal: GOLD, size: 0.9 })
    scrolls(m, B, main, 0)
    star(-0.02, 1262, 36, 22)
  }
  if (grade === 2) {
    V.sling(m, B, 1, { c: HIDE, edge: DEEP, width: 32, out: 39, hip: 1054, belt: -10 })
    V.guard(m, B, 1, { c: deep, lace: GOLD, edge: GOLD, out: 23 })
    V.pouch(m, B, -0.95, { c: HIDE, metal: GOLD }); V.pouch(m, B, 1.15, { c: DEEP, metal: GOLD, size: 0.9 })
    star(0, 1262, 42, 23)
  }
  if (grade === 3) {
    armour(m, B, main, deep)
    star(0, 1307, 42, 30)
    scrolls(m, B, main, 0)
    star(0, 1074, 44, 25, 'waist')
  }
  if (grade === 4) {
    mantle(m, B, main)
    for (const s of [-1, 1]) star(s * 1.03, 1361, 51, 24)
    for (const y of [1053, 1098]) V.tie(m, B, y, 37, 2.4, GOLD, { twist: 0 })
    star(0, 1077, 46, 31, 'waist')
  }
  if (grade < 3) star(PI, 1270, 32, 70)
  // The scarf: the colours stay, the loose ends tuck inside the ceremonial collar.
  const length = by(grade, 360, 500, 620, 700, 660), free = by(grade, 0, 0, 0, 13, 44), N = at(PI - 0.45, 1436, 36), M = at(PI + 0.6, 1434, 36)
  const fall = (p, side, l) => grade < 3
    ? [p, add(p, [side * 40, -42, -41]), add(p, [side * 110, -l * 0.31, -73]), add(p, [side * 189, -l * 0.68, -113]), add(p, [side * 246, -l, -150])]
    : [p, add(p, [side * 6, -l * 0.08 + free * 0.4, -28 - free * 1.3]), add(p, [side * 18, -l * 0.38, -44 - free * 2]), add(p, [side * 26, -l * 0.7, -46 - free * 2.4]), add(p, [side * 34, -l, -40 - free * 2.6])]
  V.scarf(m, B, { c: main, dark: blend(deep, 0x000000, 0.2), r: by(grade, 23, 22, 21, 20, 20), y: 1432, out: 13, seed: 7, ends: grade === 4 ? [] : [
    { points: fall(N, grade < 3 ? 1 : -1, length), width: 75, trail: 1, edge: grade > 1 ? GOLD : deep }, { points: fall(M, grade < 3 ? -1 : 1, length * (grade < 3 ? 0.59 : 0.82)), width: 55, trail: 0.82, edge: deep },
  ] })
  return hands(m, B, { skin, scale: mix(0.96, 1.02, grade / 4), nail: 0xf0b294, curl: 0.32, ...(grade ? { glove: grade === 1 ? DEEP : NIGHT, cut: 0.4 } : {}) })
}
// Rolled missives in their case, on the back or at the belt.
function scrolls(m, B, c, high) {
  const bone = () => [[BONE[high ? 'chest' : 'waist'], 1]], A = high ? [-150, 1120, -158] : [-112, 1012, -168], Z = high ? [138, 1392, -178] : [128, 1036, -168], D = unit(sub(Z, A))
  if (high) V.sling(m, B, 1, { c: HIDE, edge: DEEP, width: 28, out: 29, hip: 1054, belt: -8 })
  cord(m, [A, Z], high ? 36 : 28, { n: 60, sides: 18, c: (t) => (t < 0.08 || t > 0.92 ? GOLD : abs(t - 0.3) < 0.035 || abs(t - 0.7) < 0.035 ? DEEP : HIDE), kind: LEATHER, bone })
  if (high) for (const [x, r, l] of [[-12, 13, 66], [13, 11, 48]]) cord(m, [add(Z, [x, 0, 0]), add(add(Z, [x, 0, 0]), D, l)], r, { n: 9, sides: 10, c: (t) => (t > 0.45 && t < 0.7 ? c : CREAM), bone })
}
