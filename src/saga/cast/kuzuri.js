import { mix, clamp, step, bell, sin, cos, abs, max, min, PI, TAU, array, track, thread, add, sub, unit, cross, blend, css, dice } from './moule.js'
import { SKIN, METAL, LEATHER, CLOTH } from './matiere.js'
import { build, drape, cord, ribbon, foot, hands, creases, crest, BONE } from './corps.js'
import { sheet } from './tissu.js'
import { face, ears, skull } from './tete.js'
import { comb } from './cheveux.js'
import * as V from './vestiaire.js'

// Kuzuri: master of the sluices. A midnight coat that opens like two lock gates,
// silver for the levels, and plum where nobody looks: the lining, and the tree
// of his first house, embroidered on the back up to its branches in the water.
const NIGHT = 0x212c50, DEEP = 0x151c36, DUSK = 0x33477a, MIST = 0x7f9ab6, STEEL = 0x46597c, INK = 0x2b3350, SILVER = 0xc3d0da, CREAM = 0xf6efe0, PLUM = 0x7a3d57, ROSE = 0xe39cae, KID = 0xf0efe9, BRASS = 0xc9a25a, IRON = 0x7b8494, WOOD = 0x4a2a24, BOX = 0xe3c17e, RED = 0xc8452f
const SKY = [0, 1, 0], TOP = 1446, HEM = 322, SEAM = 1.74, LEVEL = 188

// Strips of the painted sheet: [first row, last row, millimetres across, millimetres high].
const HEMS = [0, 0.26, 380, 220], GAUGE = [0.267, 0.299, 200, 30], CUFF = [0.306, 0.366, 420, 88], SASH = [0.371, 0.411, 150, 74], STRIPE = [0.416, 0.428], RULE = [0.433, 0.457, 160, 18], SEAL = [0.465, 0.54], BACK = [0.56, 0.998, 760, 330]
const row = ([a, b, , h], y) => mix(b, a, clamp(y / h, 0.002, 0.998))

// The signet: two mitred gates that hold three levels of water.
const signet = (g, line, ground) => {
  g.fillStyle = css(ground); g.beginPath(); g.arc(0, 0, 0.98, 0, TAU); g.fill()
  g.strokeStyle = css(line); g.lineCap = 'round'
  g.lineWidth = 0.07; g.beginPath(); g.arc(0, 0, 0.86, 0, TAU); g.stroke()
  g.lineWidth = 0.13
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.66, -0.06); g.lineTo(s * 0.52, -0.06); g.lineTo(s * 0.07, -0.5); g.stroke() }
  g.lineWidth = 0.09
  for (const [y, w] of [[0.2, 0.62], [0.41, 0.5], [0.62, 0.34]]) { g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(mix(-w, w, i / 12), y + 0.045 * sin(i * 1.05)); g.stroke() }
}
const paintings = (size = 1) => sheet(1024 * size, (g) => {
  const zone = ([a, b, w, h], draw) => { g.save(); g.beginPath(); g.rect(0, a, 1, b - a); g.clip(); g.translate(0, b); g.scale(1 / w, -(b - a) / h); draw(w, h); g.restore() }
  const stroke = (pts, w, c, a = 1) => { g.strokeStyle = css(c, a); g.lineWidth = w; g.beginPath(); for (const p of pts) g.lineTo(p[0], p[1]); g.stroke() }
  const block = (x, y, w, h, c, a = 1) => { g.fillStyle = css(c, a); g.fillRect(x, y, w, h) }
  g.lineCap = g.lineJoin = 'round'
  // A calm water: the surface, then lines that loosen as they sink.
  const water = (x0, x1, level, seed) => {
    const k = g.createLinearGradient(0, 0, 0, level)
    k.addColorStop(0, css(DUSK, 0.25)); k.addColorStop(1, css(0x4a6ca6, 0.78))
    g.fillStyle = k; g.fillRect(x0, 0, x1 - x0, level)
    for (const [d, w, a] of [[0, 2.6, 1], [9, 1.5, 0.8], [21, 1.2, 0.6], [36, 1, 0.45], [55, 0.9, 0.34], [78, 0.8, 0.25], [105, 0.8, 0.18], [136, 0.8, 0.13]]) if (level - d > 22) stroke(array(41, (i) => { const x = mix(x0, x1, i / 40); return [x, level - d + (d ? 1.1 : 0.5) * sin(x / 13 + seed + d)] }), w, SILVER, a)
  }
  const foothem = (w) => { block(0, 0, w, 15, DEEP); block(0, 14, w, 2.2, SILVER); block(0, 5.5, w, 1.4, SILVER, 0.7) }
  // Up the coat, chamber after chamber, the water climbs towards the back.
  zone(HEMS, (w) => {
    const gates = [[118, 54], [250, 118], [w + 40, LEVEL]]
    let from = 0
    for (const [x, level] of gates) { water(from, min(w, x), level, x); from = x }
    for (const [x, level] of gates.slice(0, 2)) {
      const high = level + 44
      block(x - 3.4, 12, 6.8, high - 12, SILVER)
      for (let y = 30; y < high - 18; y += 26) stroke([[x + 4, y], [x + 15, y + 9], [x + 4, y + 18]], 2, SILVER, 0.85)
      block(x - 40, high, 62, 4.6, SILVER); block(x - 44, high - 2.4, 9, 9.4, SILVER)
    }
    foothem(w)
  })
  zone(BACK, (w) => {
    const d = dice(17), bough = 0xd6e0e6, X = 318
    water(0, w, LEVEL, 4)
    // The ridge of a house, and the tree that stood at its door.
    for (const [a, b, k] of [[[430, 62], [500, 104], 2], [[500, 104], [592, 104], 2], [[592, 104], [668, 62], 2], [[446, 62], [446, 16], 1.4], [[652, 62], [652, 16], 1.4], [[424, 62], [674, 62], 1.6]]) stroke([a, b], k, SILVER, 0.42)
    for (let i = 0; i < 7; i++) stroke([[506 + i * 13.4, 101], [498 + i * 16.6, 65]], 0.9, SILVER, 0.3)
    const deep = blend(0x3f5c93, bough, 0.5), limb = (pts, w0, w1) => { const way = thread(pts.map(([x, y]) => [x, y, 0])), n = 28; for (let i = 0; i < n; i++) { const a = way.at(i / n), b = way.at((i + 1) / n); stroke([a, b], mix(w0, w1, i / n), b[1] > LEVEL ? bough : blend(blend(0x3a5488, bough, 0.36), deep, b[1] / LEVEL)) } }
    limb([[X - 6, 14], [X + 5, 50], [X - 9, 92], [X + 1, 128], [X - 7, 164], [X + 6, 200]], 17, 8)
    for (const s of [-1, 1]) limb([[X - 5, 40], [X - 6 + s * 9, 22], [X - 6 + s * 24, 13]], 7, 3)
    const twigs = [
      [[X - 8, 88], [X - 34, 118], [X - 52, 160], [X - 86, 190], [X - 98, 224]], [[X - 52, 160], [X - 40, 196], [X - 48, 236]], [[X + 1, 126], [X + 30, 152], [X + 44, 190], [X + 82, 214], [X + 96, 244]],
      [[X + 44, 190], [X + 40, 226], [X + 58, 262]], [[X + 6, 200], [X - 6, 230], [X + 10, 262], [X + 2, 292]], [[X - 6, 230], [X - 28, 258], [X - 30, 284]], [[X - 86, 190], [X - 120, 204], [X - 138, 226]], [[X + 82, 214], [X + 118, 220], [X + 134, 240]],
    ]
    for (const t of twigs) limb(t, 6, 2.4)
    const flower = (x, y, r, a, c) => { g.fillStyle = css(c); for (let k = 0; k < 5; k++) { const f = a + (k / 5) * TAU; g.beginPath(); g.arc(x + r * 0.62 * cos(f), y + r * 0.62 * sin(f), r * 0.5, 0, TAU); g.fill() } g.fillStyle = css(CREAM); g.beginPath(); g.arc(x, y, r * 0.24, 0, TAU); g.fill() }
    for (const t of twigs) for (let i = 1; i < t.length; i++) for (let k = 0; k < 3; k++) { const q = d(), x = mix(t[i - 1][0], t[i][0], q) + d(-9, 9), y = mix(t[i - 1][1], t[i][1], q) + d(-7, 9); if (y > LEVEL + 9) flower(x, y, d(6.5, 10.5), d(0, 6), d() < 0.7 ? ROSE : 0xf3c9d1) }
    for (const t of twigs) flower(...t.at(-1), 9.5, d(0, 6), ROSE)
    // What fell floats, and drifts.
    for (const [x, y] of [[X + 128, 3], [X + 176, 1], [X + 214, 4], [X + 290, 2], [X - 150, 3], [X - 196, 1], [X + 352, 3]]) { g.fillStyle = css(ROSE); g.beginPath(); g.ellipse(x, LEVEL + y, 6, 2.6, 0.1, 0, TAU); g.fill() }
    foothem(w)
  })
  // The staff gauge that runs up his left front: a mark a centimetre.
  zone(GAUGE, (w, h) => { for (let i = 0; i < 20; i++) { const n = i % 10, y = i * 10 + 5; block(y - (n ? 0.9 : 1.7), 0, n ? 1.8 : 3.4, n === 0 ? h * 0.74 : n === 5 ? h * 0.54 : h * 0.3, SILVER) } for (const x of [0, 100]) block(x + 45, h * 0.62, 20, h * 0.18, SILVER, 0.9) })
  // Cuffs: a rampart of gates between two threads.
  zone(CUFF, (w, h) => {
    block(0, 0, w, h, DUSK, 0.75)
    for (const y of [9, 79]) block(0, y - 1.3, w, 2.6, SILVER)
    for (let i = 0; i < 12; i++) { const x = (i + 0.5) * (w / 12); stroke([[x - 13, 24], [x, 42], [x + 13, 24]], 3, SILVER); stroke([[x - 13, 46], [x, 64], [x + 13, 46]], 3, SILVER, 0.55) }
  })
  zone(SASH, (w, h) => { for (let j = 0; j < 5; j++) for (let i = -1; i < 7; i++) { const x = i * 25 + (j % 2) * 12.5, y = j * 15 + 1; g.strokeStyle = css(STEEL, 0.75); g.lineWidth = 1.5; g.strokeRect(x + 1.5, y + 1.5, 19, 10.5); block(x + 6.5, y + 5.6, 9, 2, STEEL, 0.75) } for (const y of [0, h - 3]) block(0, y, w, 3, STEEL) })
  for (let i = 0; i < 40; i++) { g.fillStyle = css(MIST, i % 4 ? 0.3 : 0.62); g.fillRect((i + 0.3) / 40, STRIPE[0], 0.0044, STRIPE[1] - STRIPE[0]) }
  zone(RULE, (w, h) => { for (let i = 0; i < 32; i++) block(i * 5 + 2, 0, 0.9, i % 10 === 0 ? h * 0.8 : i % 2 ? h * 0.24 : h * 0.44, i % 10 ? WOOD : RED) })
  g.save(); g.translate((SEAL[1] - SEAL[0]) / 2, (SEAL[0] + SEAL[1]) / 2); g.scale((SEAL[1] - SEAL[0]) / 2, (SEAL[1] - SEAL[0]) / 2); signet(g, 0xf0f4f6, DEEP); g.restore()
})

// The cut of the coat: where its fronts open, how far it stands from the body.
const GAPE = track([[HEM, 128], [600, 122], [860, 108], [1000, 94], [1080, 76], [1160, 52], [1225, 33], [1262, 28], [1300, 32], [1360, 46], [TOP, 62]])
const OPEN = (y) => [-2, -1, 0, 1, 2].reduce((s, k) => s + GAPE(y + 22 * k)[0] * (3 - abs(k)), 0) / 9
const stand = (y) => 24 + 9 * step(1190, 1090, y) + 74 * clamp((1060 - y) / (1060 - HEM)) ** 1.1 - 3 * step(1380, 1440, y)
// The slope of the shoulders needs its own rows.
const fallTo = (t) => (t < 0.2 ? mix(TOP, 1372, (t / 0.2) ** 0.9) : mix(1372, HEM, (t - 0.2) / 0.8))
const place = (B, h, y, o) => { const p = B.at(h, max(y, 846), o); p[1] = y; return p }
const openAt = (B, y) => B.angle(OPEN(y), max(y, 846), stand(y))
const coatBone = (B) => (p) => {
  const w = step(985, 800, p[1])
  if (!w) return B.torsoBone(p)
  const f = step(-70, 60, p[2]), l = step(-60, 60, p[0])
  return [[BONE.waist, 1 - w], [BONE[p[0] > 0 ? 'skirtFL' : 'skirtFR'], w * f], [BONE.skirtBL, w * (1 - f) * l], [BONE.skirtBR, w * (1 - f) * (1 - l)]]
}
// Heavy cloth keeps a little light on its crests.
const sheen = (h) => blend(NIGHT, DUSK, clamp(h) * 0.55)
// The gatekeeper wears a folded shoulder vest, rigid at the outer corners.
// Each leaf passes over the shoulder in one piece. The folds converge below the clasp.
function wings(m, B) {
  const section = track([
    // Centre height, inner and outer edges, front to back.
    [0, 1146, 43, 68, 125, 113], [0.23, 1320, 62, 165, 144, 105],
    [0.39, 1416, 70, 256, 91, 73], [0.5, 1446, 72, 283, -13, -9],
    [0.61, 1416, 54, 255, -97, -79], [0.77, 1324, 17, 170, -148, -108],
    [1, 1132, -2, 55, -130, -120],
  ])
  const folds = [[0, 1, SILVER], [0.06, 4, SILVER], [0.065, 4, PLUM], [0.28, 12, 0xa05170],
    [0.35, 1, PLUM], [0.36, 2, DEEP], [0.56, 9, DUSK], [0.78, -2, NIGHT],
    [0.88, 6, STEEL], [0.91, 6, SILVER], [0.96, 7, SILVER], [1, 2, DEEP]]
  for (const s of [1, -1]) {
    const n = m.single ? 15 : 25
    m.grid(n, folds.length, (i, j) => {
      const t = j / (n - 1), [y, a, b, front, side] = section(t), [u, rise, c] = folds[i]
      const x = mix(a, b, u), lift = bell((t - 0.5) / 0.15)
      const p = [s * x, y + u * (58 * lift + 47 * (1 - lift)) + rise * lift, mix(front, side, u) + cos(t * PI) * rise]
      const w = 0.62 * step(105, 235, x)
      return { p, kind: CLOTH, c, bone: [[BONE.chest, 1 - w], [BONE[s > 0 ? 'armL' : 'armR'], w]], shade: 0.87 + 0.13 * step(0, 8, rise) }
    })
  }
}

function coat(m, B) {
  const bone = coatBone(B), high = fallTo, swing = (y) => clamp((1040 - y) / (1040 - HEM)) ** 1.05
  const front = creases(23, 3), rear = creases(37, 6), drag = creases(52, 5)
  const flute = (u, y, t) => front(u * 0.82 + 0.1, t) * step(0.14, 0.36, u), box = (u, y, t) => { const q = abs(u - 0.5) * 2; return rear(u * 0.94 + 0.03, t) * step(0.1, 0.22, q) * (1 - 0.6 * step(0.9, 1, q)) }
  const pull = (u, y) => drag(u * 0.62 + (y - 1262) * 0.0021, 0) * step(0.17, 0.42, u) * step(1070, 1170, y) * (1 - step(1330, 1405, y)), back = (u, y) => drag(u + (1300 - y) * 0.0006 * (u < 0.5 ? 1 : -1), 0) * step(1110, 1180, y) * (1 - step(1230, 1290, y))
  for (const s of [1, -1]) drape(m, {
    rows: 30, cols: 22, bone, depth: 9,
    at: (u, t) => { const y = high(t); return place(B, s * mix(openAt(B, y), SEAM, u), y, stand(y)) },
    // Heavy wool: a few long flutes, nothing where the band lies.
    fold: (u, t) => { const y = high(t); return 25 * swing(y) * flute(u, y, t) + 4.4 * pull(u, y) },
    paint: (u, t) => { const y = high(t); return sheen(flute(u, y, t) * step(1060, 800, y) + 0.8 * pull(u, y)) }, uv: (u, t, p) => [clamp(u, 0.002, 0.998), row(HEMS, p[1] - HEM)], lining: PLUM, trim: DEEP,
  })
  drape(m, {
    rows: 30, cols: 46, bone, depth: 9,
    at: (u, t) => { const y = high(t); return place(B, mix(SEAM - 0.02, TAU - SEAM + 0.02, u), y, stand(y) + 0.6) },
    // One inverted pleat in the middle, pressed.
    fold: (u, t) => { const y = high(t); return 25 * swing(y) * box(u, y, t) - 13 * bell((u - 0.5) / 0.015) * step(1100, 960, y) + 3.4 * back(u, y) },
    paint: (u, t) => { const y = high(t); return sheen(box(u, y, t) * step(1060, 800, y) + 0.7 * back(u, y)) }, uv: (u, t, p) => [clamp(u, 0.002, 0.998), row(BACK, p[1] - HEM)], lining: PLUM, trim: DEEP,
  })
  // Half a belt behind, two buttons: this is what holds the waist.
  const M = array(11, (i) => { const h = PI + mix(-0.62, 0.62, i / 10); return B.at(h, 1096, stand(1096) + 3.8 - 3 * step(0.42, 0.5, abs(i / 10 - 0.5))) })
  ribbon(m, M, 34, { n: 16, c: DEEP, edge: SILVER, bone, bow: 0.05, out: (p) => [p[0], 0, p[2]] })
  if (m.fine > 0.5) for (const h of [PI - 0.5, PI + 0.5]) { const N = [sin(h), 0, cos(h)], C = B.at(h, 1096, stand(1096) + 4.4); cord(m, [C, add(C, N, 2.5), add(C, N, 5)], (t) => 8.4 - 2.6 * t * t, { n: 6, sides: 13, c: SILVER, kind: METAL, bone, twist: 0 }) }
  // The band: up one front, standing round the nape, down the other. The gauge
  // is only on his left, and stops at the seal.
  const steps = 46, nape = 13, wide = 37, mark = 1228, X = [-0.07, 0.05, 0.08, 0.5, 0.92, 0.95, 1.03], hT = openAt(B, TOP)
  const ys = [...array(steps, (i) => fallTo(1 - i / (steps - 1))).filter((y) => abs(y - mark) > 8), mark, mark].sort((p, q) => p - q), line = [...ys.map((y, i) => ({ s: 1, y, g: y < mark || (y === mark && ys[i - 1] < mark) })), ...array(nape, (i) => ({ s: 0, f: (i + 1) / (nape + 1) })), ...ys.slice().reverse().map((y) => ({ s: -1, y }))]
  m.grid(line.length, X.length, (i, j) => {
    const { s, y, f, g } = line[j], x = X[i], hem = x < 0.06 || x > 0.94, k = s ? step(1350, TOP, y) : 1, raise = 4.6 + 2.2 * sin(PI * clamp(x)) - (hem ? 1.2 : 0) + 4 * step(0, 0.5, k), turn = 12 * (1 - x) - wide * x
    let p
    if (s) {
      const o = stand(y), w = wide / (B.ring(max(y, 846))[0] + o)
      p = place(B, s * (openAt(B, y) + w * x * (1 - 0.8 * k)), y + turn * k, o + raise)
    } else p = B.at(mix(hT, TAU - hT, f), TOP + turn + 11 * sin(PI * f) * (1 - 0.7 * x), stand(TOP) + raise)
    return { p, c: hem ? SILVER : DEEP, kind: CLOTH, bone: bone(p), shade: hem ? 1 : 0.96, uv: g ? [y / GAUGE[2], hem ? (x < 0.5 ? 0.3015 : 0.2645) : mix(GAUGE[1], GAUGE[0], clamp((x - 0.08) / 0.84))] : [0, 0.3025] }
  })
  // Piped seams at the sides, as a tailor leaves them.
  for (const s of [1, -1]) cord(m, array(15, (i) => { const y = mix(1170, HEM + 4, i / 14); return place(B, s * SEAM, y, stand(y) + 1.4) }), 1.5, { n: 30, sides: 5, c: SILVER, bone, close: false })
  // His seal between the shoulders.
  const Z = SEAL[1] - SEAL[0]
  if (m.fine > 0.5) m.grid(5, 25, (i, j) => { const a = (i / 24) * TAU, k = 1.004 - (j / 4) * 0.999, r = 33 * k, y = 1318 + r * cos(a), p = B.at(PI - (r * sin(a)) / (B.ring(y)[0] * 0.62 + stand(y)), y, stand(y) + 2.6); return { p, c: DEEP, kind: CLOTH, bone: bone(p), uv: [Z / 2 + (sin(a) * k * Z) / 2.04, (SEAL[0] + SEAL[1]) / 2 - (cos(a) * k * Z) / 2.04] } })
  // On his left, at the height of the chest, the level of eleven years ago.
  const y = 1196, h = openAt(B, y), w = wide / (B.ring(y)[0] + stand(y))
  if (m.fine > 0.5) ribbon(m, array(5, (i) => place(B, h + w * mix(-0.12, 1.08, i / 4), y, stand(y) + 11.4)), 6.4, { n: 8, c: RED, kind: LEATHER, bone, bow: 0.1, out: (p) => [p[0], 0, p[2]] })
}

// Sleeves of the coat with their turned cuffs, then what shows under them.
const ARM = track([[0, 6, 9], [0.02, 22, 28], [0.05, 35, 43], [0.1, 44, 52], [0.18, 49, 57], [0.42, 50, 58], [0.7, 53, 65], [1, 58, 76]])
function arm(m, B, s) {
  const X = s * B.armX, bone = B.armBone(s), loose = creases(61 + s, 6), at = (u, t, o = 0) => { const a = u * TAU, [x, z] = ARM(t); return [X - s * 17 * (1 - step(0, 0.2, t)) + cos(a) * (x + o), mix(1405, 928, t) - 10 * step(0.55, 1, t) * max(0, -sin(a)), sin(a) * (z + o) - 5] }
  const crook = (u, t) => crest(t * 36 + 2.1 * sin(u * TAU + 0.5)) * bell((t - 0.66) / 0.1) * (0.45 + 0.55 * max(0, sin(u * TAU)))
  drape(m, {
    rows: 26, cols: 26, loop: true, bone, depth: 6, lining: PLUM, trim: SILVER, sewn: true, inside: false, paint: (u, v) => { const t = v ** 1.45; return sheen(1.2 * crook(u, t) + 0.6 * loose(u, t * 1.5) * step(0.15, 0.5, t)) }, at: (u, t) => at(u, t ** 1.45),
    fold: (u, v) => { const t = v ** 1.45; return 4.2 * loose(u, t * 1.5) * step(0.1, 0.4, t) + 6 * crook(u, t) },
  })
  drape(m, { rows: 6, cols: 30, loop: true, bone, lining: NIGHT, trim: SILVER, thick: 2.4, inside: false, paint: () => NIGHT, at: (u, t) => { const k = mix(0.825, 1.004, t); return at(u, k, 6.5 + 1.5 * (1 - t)) }, uv: (u, t) => [u, mix(CUFF[0], CUFF[1], mix(0.01, 0.99, t))] })
  drape(m, { rows: 5, cols: 26, loop: true, bone, paint: () => PLUM, at: (u, t) => at(u, mix(0.8, 0.999, t), -3.2), shade: (u, t) => mix(0.35, 0.8, t) })
  const inner = (from, to, x, z, c, trim, n) => drape(m, { rows: 7, cols: 26, loop: true, bone, lining: blend(c, 0x000000, 0.25), trim, sewn: true, paint: () => c, at: (u, t) => { const a = u * TAU; return [X + cos(a) * x * (0.92 + 0.08 * t), mix(from, to, t) - 6 * t * max(0, -sin(a)), sin(a) * z * (0.92 + 0.08 * t) - 3] }, fold: (u, t) => n * loose(u + 0.3, t) })
  inner(985, 896, 45, 56, MIST, STEEL, 3)
  inner(965, 884, 35, 42, CREAM, CREAM, 2)
}

// Wide pleated trousers, striped like a rain that falls straight. Under the belt
// the two legs lie on the hips and make one piece.
function hakama(m, B, s) {
  const X = s * B.legX, cut = track([[1046, 92, 84, -94], [860, 86, 92, -104], [600, 85, 101, -104], [88, 93, 118, -108]]), leg = B.legBone(s)
  drape(m, {
    rows: 22, cols: 57, loop: true, depth: 6, lining: DEEP, trim: STEEL, inside: false,
    bone: (p) => { const w = step(850, 1010, p[1]); return [[BONE.waist, w], ...leg([p[0], max(p[1], 142), p[2]]).filter(([, v]) => v > 0).map(([k, v]) => [k, v * (1 - w)])] },
    at: (u, t) => {
      const y = mix(1046, 88, t), a = u * TAU, [x, f, b] = cut(y), n = 2.4, c = cos(a), q = sin(a), r = 1 / (abs(c) ** n + abs(q) ** n) ** (1 / n), k = step(850, 965, y)
      const p = [X + s * 3 * (1 - k) + c * r * x, y - 5 * max(0, -q) * t, q * r * (q > 0 ? f : -b)]
      if (!k) return p
      const far = B.ring(y)[0] + 10, px = clamp(p[0], -far, far), h = B.angle(px, y, 11), on = B.at(q > 0 ? h : PI - h, y, 11)
      return V.along(p, [px, y, on[2] * step(0, 0.35, abs(q)) + p[2] * (1 - step(0, 0.35, abs(q)))], k)
    },
    fold: (u, t) => mix(2.5, 9, t) * (1 - ((u * 19) % 1)) * step(0, 0.06, t), paint: (u) => blend(INK, STEEL, 0.4 * (1 - ((u * 19) % 1))), uv: (u) => [u * 1.5, (STRIPE[0] + STRIPE[1]) / 2],
  })
}
// A thin collar between two others: only its band is made.
function collar(m, B, { c, from, to, top, out, wide = 20, low = 1150, curve = 0.72 }) {
  const edge = (y) => mix(from, to, clamp((y - 1090) / (top - 1090)) ** curve), hL = B.angle(edge(top), top, out), steps = 18, nape = 9
  const line = [...array(steps, (i) => ({ s: 1, y: mix(low, top, i / (steps - 1)) })), ...array(nape, (i) => ({ s: 0, f: (i + 1) / (nape + 1) })), ...array(steps, (i) => ({ s: -1, y: mix(top, low, i / (steps - 1)) }))]
  m.grid(line.length, 5, (i, j) => {
    const { s, y, f } = line[j], x = i / 4, raise = 1.6 + 1.8 * sin(PI * x) + (s > 0 ? 1.2 : 0), k = s ? step(1385, top, y) : 1
    const p = s ? B.at(B.angle(s * edge(y), y, out) + (s * wide * (x - 0.1) * (1 - 0.75 * k)) / (B.ring(y)[0] + out), y - wide * x * k + 5 * k * (1 - x), out + raise) : B.at(mix(hL, TAU - hL, f), top - wide * x + 5 * (1 - x) + 9 * sin(PI * f) * (1 - 0.6 * x), out + raise)
    return { p, c, kind: CLOTH, bone: B.torsoBone(p), shade: 0.92 + 0.08 * sin(PI * x) }
  })
}

const loop = (at, X, Y, r, k = 1, n = 13) => array(n, (i) => { const a = (i / (n - 1)) * TAU; return add(add(at, X, r * cos(a)), Y, r * k * sin(a)) })
// A sluice key: an open bow, a turned shank, a bit cut for one gate only.
function key(m, at, D, N, l, r, c, bit, bone) {
  const X = unit(cross(D, N)), P = (d, x = 0, n = 0) => add(add(add(at, D, d), X, x), N, n), o = { c, kind: METAL, bone, twist: 0 }
  cord(m, loop(P(13), X, D, 11.5, 1.2), 2.9, { ...o, n: 22, sides: 7, close: false })
  cord(m, [P(25), P(25 + l * 0.5), P(25 + l)], (t) => r * (1 + 0.55 * bell((t - 0.06) / 0.025) + 0.4 * bell((t - 0.15) / 0.02) + 0.3 * bell((t - 0.72) / 0.02)), { ...o, n: 34, sides: 8 })
  for (const [d, x, w, h] of bit) V.box(m, P(25 + l + d, x), [X, D, N], [w, h, 2.6], 1.1, { c, kind: METAL, bone })
}
function belongings(m, B) {
  const side = (S) => (p) => { const w = 0.55 * step(1030, 880, p[1]); return [[BONE.waist, 1 - w], [BONE['skirtF' + S], w]] }, on = (x, y, o) => B.at(B.angle(x, y, o), y, o)
  // The keys, on an iron ring, held by a strap of leather.
  {
    const bone = side('L'), R = add(on(66, 1030, 34), [0, -20, 8]), N = unit([0.35, 0, 1]), X = unit(cross(SKY, N))
    ribbon(m, [on(64, 1100, 33), on(64, 1060, 35), on(65, 1028, 36), add(R, [0, 12, 2])], 15, { n: 12, c: 0x3a2530, edge: 0x241722, kind: LEATHER, bone, bow: 0.06, out: () => N })
    V.box(m, on(64.5, 1046, 38), [X, SKY, N], [10, 4, 2.4], 1.5, { c: SILVER, kind: METAL, bone })
    cord(m, loop(R, X, SKY, 19), 2.7, { n: 30, sides: 7, c: IRON, kind: METAL, bone, close: false, twist: 0 })
    const low = add(R, [0, -16, 0]), hang = (x, z) => unit([x, -1, z])
    key(m, add(low, [-6, 4, 3]), hang(-0.13, 0.05), N, 118, 3.5, IRON, [[-9, 8, 9, 3.2], [2, 7, 7, 3.2], [-3.5, 11, 5, 2.4]], bone)
    key(m, add(low, [1, 2, 8]), hang(-0.02, 0.06), N, 146, 4.1, BRASS, [[-4, 9, 10, 9], [-20, 6, 6, 3]], bone)
    key(m, add(low, [8, 4, 4]), hang(0.1, 0.03), N, 104, 3.3, SILVER, [[-3, 8, 8, 2.8], [-13, 8, 8, 2.8]], bone)
    // One crank for the paddles, with its square eye.
    const D = hang(0.2, 0), at = add(low, [13, 6, -1]), E = add(at, D, 120)
    cord(m, [at, add(at, D, 60), add(E, [0, 6, 0]), add(E, [10, 0, 5]), add(E, [22, -1, 8])], 3.6, { n: 22, sides: 8, c: 0x59606e, kind: METAL, bone, twist: 0 })
    V.box(m, add(E, [25, -1, 8]), [X, SKY, N], [6.5, 6.5, 7], 1.4, { c: 0x59606e, kind: METAL, bone })
  }
  // His abacus hangs by one end. It still shows a hundred and twelve.
  {
    const bone = side('R'), N = unit([-0.3, 0.02, 1]), Y = SKY, X = unit(cross(Y, N)), C = add(on(-68, 945, 40), N, 4), P = (x, y, n = 0) => add(add(add(C, X, x), Y, y), N, n), o = { c: WOOD, bone }
    for (const x of [-24.5, 24.5]) V.box(m, P(x, 0), [X, Y, N], [3, 64, 6], 1.6, o)
    for (const y of [-62, 62]) V.box(m, P(0, y), [X, Y, N], [27.5, 3, 6], 1.6, o)
    V.box(m, P(9, 0), [X, Y, N], [1.5, 61, 5.2], 1, o)
    if (m.fine > 0.5) [0, 0, 0, 0, 0, 1, 1, 2].forEach((n, i) => {
      const y = 49 - i * 14
      cord(m, [P(-23, y), P(23, y)], 1.1, { n: 4, sides: 5, c: BRASS, kind: METAL, bone, twist: 0 })
      const bead = (x) => { const r = m.many(5, 4), k = m.many(8, 5); m.grid(r, k, (a, b) => { const t = b / (r - 1), f = (a / k) * TAU, w = 1.4 + 4.4 * sin(PI * t) ** 0.8; return { p: P(x + mix(-3, 3, t), y + w * cos(f), w * sin(f)), c: n && x < 9 ? RED : 0x8a5138, kind: LEATHER, bone: bone(C) } }, { loop: true }) }
      bead(19)
      for (let q = 0; q < 4; q++) bead(q < n ? 4.4 - q * 6.3 : -19.4 + (3 - q) * 6.3)
    })
    cord(m, loop(P(0, 72), X, Y, 8, 1.1, 9), 1.7, { n: 16, sides: 6, c: PLUM, bone, close: false })
    for (const x of [-3, 3]) cord(m, [P(x, 78), add(on(-66 + x, 1034, 34), [0, 0, 0]), on(-66 + x, 1064, 32)], 1.9, { n: 10, sides: 6, c: PLUM, bone, twist: 9 })
  }
  // Under the belt: a folding rule in boxwood, and the glove he takes off to sign.
  {
    const A = on(-34, 1008, 20), Z = add(on(-40, 1168, 26), [0, 0, 6]), Y = unit(sub(Z, A)), N = unit(cross(unit(cross(Y, [0.2, 0, -1])), Y)), O = N[2] < 0 ? N.map((v) => -v) : N, X = unit(cross(Y, O)), C = V.along(A, Z, 0.5), held = B.torsoBone([0, 1072, 0]), bone = () => held
    for (const k of [0, 1, 2]) V.box(m, add(add(C, O, k * 3.5 - 2), X, k === 1 ? 1.2 : 0), [X, Y, O], [8.6, 80, 1.6], 0.8, { c: k === 1 ? blend(BOX, WOOD, 0.18) : BOX, bone })
    m.grid(2, 2, (i, j) => { const p = add(add(add(C, O, 6.8), X, (i - 0.5) * 16), Y, (j - 0.5) * 154); return { p, c: BOX, kind: LEATHER, bone: bone(p), uv: [mix(0.02, 0.98, j), mix(RULE[1] - 0.001, RULE[0] + 0.001, i)] } }, { flip: true })
    for (const y of [-77, 77]) V.box(m, add(add(C, O, 1.6), Y, y), [X, Y, O], [9.4, 4.4, 6], 1.2, { c: BRASS, kind: METAL, bone })
    // The strap that holds it against the belt.
    const q = add(C, Y, (1072 - C[1]) / Y[1]), lace = (x, o) => add(add(q, X, X[0] < 0 ? -x : x), O, o)
    ribbon(m, [on(q[0] - 24, 1072, 23), lace(-13, 3), lace(-9, 8.8), lace(9, 8.8), lace(13, 3), on(q[0] + 24, 1072, 23)], 15, { n: 20, c: PLUM, edge: SILVER, bone, bow: 0.04, out: () => O })
  }
}
function glove(m, B) {
  const bone = B.torsoBone, on = (x, y, o) => B.at(B.angle(x, y, o), y, o), N = unit([0.18, 0.1, 1]), c = KID, P = (x, y, o) => on(24 + x, y, o)
  const slab = (pts, w, k) => cord(m, pts, w, { n: 13, sides: 9, c: k, kind: LEATHER, bone, flat: 0.34, twist: 0, out: () => N })
  slab([P(-1, 1118, 22), P(0, 1106, 31), P(0, 1080, 35), P(1, 1048, 36)], (t) => 17 + 2 * t, c)
  for (const [x, l, w] of [[-13, 42, 5], [-4.5, 50, 5.4], [4.5, 47, 5.3], [13, 36, 4.8]]) slab([P(x * 0.9, 1056, 35), P(x + 0.5, 1040, 37), P(x * 1.1 + 1, 1046 - l, 37)], w, blend(c, 0xa9b0ba, 0.08))
  slab([P(15, 1080, 35), P(21, 1066, 36), P(23, 1046, 36)], 4.8, blend(c, 0xa9b0ba, 0.12))
  for (const x of [-7, 0, 7]) cord(m, [P(x, 1088, 40.5), P(x * 1.1, 1066, 41.5)], 0.8, { n: 5, sides: 4, c: 0xb4bac2, bone, twist: 0 })
}
// Bare neck: it goes up inside the skin of the head and takes its shadow.
function throat(m, B, person) {
  const { base } = skull(person.face), k = person.head, find = (a, y) => { let lo = 0, hi = 0.2; for (let i = 0; i < 14; i++) { const q = (lo + hi) / 2; base(a, q)[1] * k + 1478 < y ? (lo = q) : (hi = q) } const p = base(a, lo); return [p[0] * k * 0.975, y, (p[2] + 8) * k * 0.975 - 8 * k + person.neckZ] }
  const up = (t) => (t < 0.18 ? mix(1196, 1290, t / 0.18) : mix(1290, 1462, (t - 0.18) / 0.82))
  const at = (u, t) => { const y = up(t), h = u * TAU, p = B.at(h, y, 0.5); return y < 1405 ? p : V.along(p, find(h > PI ? h - TAU : h, y), step(1408, 1446, y)) }
  drape(m, { rows: 19, cols: 34, loop: true, kind: SKIN, at, bone: B.torsoBone, paint: (u, t, p) => (p[1] < 1300 && p[2] < 44 ? NIGHT : person.look.skin), depth: 9, shade: (u, t) => { const p = at(u, t); return mix(0.1, 1, step(-30, -62, (p[1] - 1478) / k + 0.35 * max(0, p[2] - 30))) },
    fold: (u, t) => { const h = abs(u > 0.5 ? u - 1 : u) * TAU, y = up(t); return 3.4 * bell((y - 1398 - 16 * h) / 8) * step(0.12, 0.35, h) * (1 - step(1, 1.4, h)) + 2.6 * bell((h - 0.55 - (y - 1400) / 110) / 0.16) * step(1400, 1418, y) * (1 - step(1440, 1458, y)) } })
}
// The glove he keeps on climbs over the wrist and buttons there.
function gauntlet(m, B) {
  const arm = V.forearm(B, 1), bone = B.armBone(1), P = (o) => arm(0.98, 850, o + 1.4), N = unit(sub(P(6), P(0)))
  drape(m, { rows: 9, cols: 24, loop: true, kind: LEATHER, bone, paint: (u, t) => (t < 0.07 || t > 0.93 ? 0xcdd1d6 : KID), lining: 0xa9adb4, trim: 0xcdd1d6, at: (u, t) => arm(u, mix(888, 813, t), 7.4 - 3.4 * step(0, 0.7, t)), fold: (u, t) => 0.9 * crest(t * 14 + sin(u * TAU)) * bell((t - 0.6) / 0.16) })
  if (m.fine > 0.5) cord(m, [P(2.6), add(P(2.6), N, 2), add(P(2.6), N, 3.6)], (t) => 4.4 - 1.6 * t * t, { n: 5, sides: 10, c: SILVER, kind: METAL, bone, twist: 0 })
}
// The heel and the toe of the sock, closed.
function heels(m, B, s) {
  const x0 = s * B.legX, bone = [[BONE[s > 0 ? 'footL' : 'footR'], 1]], n = m.many(16, 7), r = 1 / 2.5
  for (const [z, w, lo, hi, out, bend, rows] of [[-58, 20, 34, 64, -5, 0, 4], [182, 6, 20, 23, 1.5, -7 * s, 2]]) m.grid(rows, n + 1, (i, j) => { const h = (i / n) * TAU, c = cos(h), q = sin(h), k = cos((j / (rows - 1)) * PI * 0.497), e = k / (abs(c) ** 2.5 + abs(q) ** 2.5) ** r; return { p: [x0 + c * e * w + bend, (lo + hi) / 2 + (q * e * (hi - lo)) / 2, z + out * sin((j / (rows - 1)) * PI * 0.5)], c: KID, kind: CLOTH, bone, shade: 0.8 + 0.2 * step(12, 40, (lo + hi) / 2 + (q * e * (hi - lo)) / 2) } }, { flip: z > 0 })
}
// What closes the coat: his seal, two chains, a plate on each gate.
function clasp(m, B) {
  const bone = B.torsoBone, y = 1262, C = B.at(0, y, 37), N = unit([0, 0.08, 1]), X = [1, 0, 0], Y = cross(N, X), R = 19, n = m.many(28, 12)
  const put = (a, k, h) => add(add(add(C, X, sin(a) * k * R), Y, cos(a) * k * R), N, h)
  m.grid(5, n + 1, (i, j) => { const a = (i / n) * TAU, [k, h] = [[0.7, -7], [1.06, -4], [1.1, 1.5], [0.97, 4.2], [0.9, 2.6]][j], p = put(a, k, h); return { p, c: SILVER, kind: METAL, bone: bone(p) } })
  m.grid(3, n + 1, (i, j) => { const a = (i / n) * TAU, k = [0.93, 0.5, 0.01][j], p = put(a, k, 2.8 + 1.2 * (1 - k)), w = SEAL[1] - SEAL[0]; return { p, c: DEEP, kind: METAL, bone: bone(p), uv: [w / 2 + (sin(a) * k * w) / 2, (SEAL[0] + SEAL[1]) / 2 - (cos(a) * k * w) / 2] } })
  for (const s of [1, -1]) {
    const h = B.angle(s * 49, y, stand(y) + 9), Q = B.at(h, y, stand(y) + 9), out = unit([sin(h), 0.05, cos(h)]), side = unit(cross(SKY, out))
    V.box(m, Q, [side, SKY, out], [11, 13, 2.6], 2.2, { c: SILVER, kind: METAL, bone })
    V.box(m, add(Q, out, 2.6), [side, SKY, out], [6.5, 8.5, 1.4], 1.2, { c: PLUM, bone })
    for (const [dy, sag] of [[6, 2], [-6, 13]]) cord(m, [add(add(Q, SKY, dy), out, 2), add(V.along(Q, C, 0.52), [0, dy - sag, 5]), add(C, [s * 15, dy * 0.8, 1])], 2, { n: 14, sides: 6, c: SILVER, kind: METAL, bone, twist: 9 })
  }
}

export const kuzuri = {
  id: 'kuzuri', scale: 1.025, head: 1.03, neckZ: 10,
  build: build({ shoulder: 158, hip: 88, neck: 42, waist: 1, hips: 0.95, bust: 0, chest: 1.02, arm: 1, leg: 1, back: 0.12 }),
  // Long and dry: a high forehead, a straight nose, lids that have not slept.
  face: face({
    width: 0.945, jaw: 0.92, chin: 1.01, length: 1.04, depth: 1.03, cheek: 2.4,
    eye: { x: 32.6, y: 84.5, w: 35, up: 7.4, low: 3.5, tilt: 3.9, peak: 1.06 }, brow: { y: 102.5, in: 11.5, out: 57, arch: 4.6, tilt: 5.2, thick: 5.2 },
    nose: { y: 44.5, out: 16.8, bridge: 1.72, wide: 0.94 }, mouth: { y: 26.5, w: 16.4, upper: 0.85, lower: 1.2, curl: -1 },
  }),
  irisSize: 8.9, iris: [0x222c3a, 0x63788c, 0xb4c6d0, 0xf6ffff],
  look: {
    skin: 0xf2cfb4, blush: 0xdf9882, shade: 0xc08a74, shadow: 0x9c7480, lash: 0x23222c, fold: 0x84544c, brow: 0x5e5f69, lip: 0xc78678, seam: 0x73403c, lashes: 0.5, lower: 0,
    white: 0xffffff, rim: 0xd89f8c, inner: 0xb8545c, throat: 0x4a1a24, teeth: 0xf6efe4, tongue: 0xd4737a, age: 0.62,
    paint(g, { stroke, glow, both, C }) {
      both(() => {
        // Ten years and four months of short nights.
        glow(30, 73.5, 15, 5.5, 0x8d6478, 0.3)
        stroke((t) => { const x = mix(C.xi + 1, C.xo - 11, t); return [x, 72.6 - 2.6 * sin(PI * t)] }, (t) => 0.7 * sin(PI * t), 0x84544c, 0.4, 16)
        glow(48, 42, 17, 27, 0xb98472, 0.2)
        glow(6, 15, 12, 7, 0x9a969c, 0.42)
        for (let i = 0; i < 9; i++) stroke((k) => { const x = mix(20, 52, i / 8) + 5 * k; return [x, C.browLine(x) - 0.6 + 1.4 * k] }, (k) => 0.4 * (1 - k) + 0.05, 0xd4d6da, 0.7, 6)
      })
    },
  },
  hair: { root: 0x565862, tip: 0xbfc3cb },
  poise: { lead: 1, forward: 0.02, width: 0.108 }, feet: 0.104, lively: 0.5, curl: 0.8, tall: 1,
  stance: { left: { at: [0.262, -0.09, -0.05], pole: [0.5, 0, 0.86] }, right: { at: [0.142, 0.07, -0.185], pole: [0.86, 0, 0.5] } },
  comb(m, H) {
    ears(m, this.face, H, this.look, { size: 1.07 })
    const c = comb(m, H, this.hair), { ring, toward, clump, lock } = c, knot = [0, 220, -50], ax = unit([0, 1, -0.42]), K = (d, x = 0, z = 0) => add(add(knot, ax, d), [x, 0.42 * z, z])
    // A point in front, two bays that have gained on the temples.
    const line = (a) => (a < 0.5 ? mix(165, 195, step(0.025, 0.42, a)) : a < 0.95 ? mix(198, 166, step(0.5, 0.95, a)) : a < 1.3 ? mix(166, 60, ((a - 0.95) / 0.35) ** 1.35) : a < 1.62 ? mix(60, 110, clamp((a - 1.3) / 0.2) ** 0.8) : a < 2.05 ? mix(110, 56, step(1.62, 2.02, a)) : mix(56, 22, step(2.05, 2.7, a)))
    c.pulled(knot, line, { lift: 5, ridges: 1.3, tone: -0.02, cols: 112, rows: 12 })
    const way = (a, y) => { const k = toward(unit(sub(ring(a, y), c.centre)))[0], run = sub(knot, k); return (t, h) => toward(unit(sub(add(k, run, t), c.centre)), h)[0] }
    // The edge is drawn by single strands, the colour of what they enter.
    const even = blend(this.hair.root, this.hair.tip, 0.27), fine = comb(m, H, { root: even, tip: even }), d = dice(31), many = m.fine > 0.5 ? 32 : 12
    for (const s of [1, -1]) for (let i = 0; i < many; i++) { const a = s * mix(0.006, 1.27, (i + d(0.3, 0.7)) / many), at = way(a, line(abs(a)) - d(0, 1)), l = d(0.8, 1.3); fine.lock([at(0, 0.3), at(0.045 * l, 3.4), at(0.13 * l, 5.7), at(0.26 * l, 3.4)], { w: d(4.6, 6.6), thick: 0.12, root: 0.03, n: 7, sides: 4, tip: 3, ao: 1 }) }
    // Combed up from everywhere, white at the temples.
    const up = (a, y, o, seed) => { const at = way(a, y), front = abs(a) < 1.25, tone = max(0, o.tone); clump((front ? [[0, 0.8], [0.08, 6.8], [0.2, 8.4], [0.35, 8.8], [0.5, 8.6], [0.65, 8.2], [0.8, 7.4], [0.97, 5]] : [[0.03, 3], [0.12, 5.4], [0.25, 7], [0.4, 7.7], [0.55, 7.8], [0.7, 7.5], [0.85, 6.8], [0.97, 5]]).map(([t, h]) => at(t, h + (t ? 1.3 * tone + (o.over || 0) : 0))), { w: 25, thick: 0.13, root: front ? 0.16 : 0.05, tip: 7, n: 13, sides: 6, kids: 1, ao: 0.97, ...o }, seed) }
    for (const s of [1, -1]) for (const [i, [a, tone, w, over]] of [[0.1, 0.1, 12], [0.26, -0.1, 12], [0.43, 0.14, 13], [0.62, 0.02, 13], [0.8, 0.4, 13], [0.97, 1.1, 13], [1.13, 0.9, 12], [1.62, -0.12, 29, 1.6], [1.98, 0.12, 29], [2.4, -0.16, 30, 1.8], [2.84, 0.08, 32]].entries()) up(s * a, line(a) + (a < 1.25 ? 1 : 9), { tone, w, over }, 10 * i + 3 + s)
    // The nape is closed here: skin under the lowest hair, in the shade of the head.
    m.grid(m.many(12, 5), 9, (i, j) => { const q = mix(0.005, 0.3, j / (m.many(12, 5) - 1)), p = H.base(PI + mix(-0.42, 0.42, i / 8), q); return { p: [p[0], p[1], p[2] - 0.25], c: this.look.skin, kind: SKIN, more: [0, mix(0.1, 1, max(step(0.232, 0.262, q), step(-30, -62, p[1]))), 1 - step(-44, -8, p[1]), 0] } })
    // The knot stands in a cuff of silver and enamel, a long pin through it.
    const metal = { kind: METAL, twist: 0 }
    cord(m, [K(1), K(11), K(24)], (t) => 17.5 - 1.6 * sin(PI * t) + 1.8 * (bell((t - 0.1) / 0.06) + bell((t - 0.9) / 0.06)), { ...metal, n: 15, sides: 22, c: (t) => (abs(t - 0.5) < 0.25 ? DUSK : SILVER), close: false })
    const O = K(52), ex = [1, 0, 0], ey = unit(cross(ax, ex)), wound = (psi, f, r) => add(add(add(O, ax, cos(psi) * r * 0.98), ex, sin(psi) * cos(f) * r), ey, sin(psi) * sin(f) * r)
    for (let q = 0; q < 5; q++) lock(array(8, (i) => wound(mix(2.75, 0.12, i / 7), (q / 5) * TAU + 2.5 * (i / 7), 18.5)), { w: 27, thick: 0.34, n: 17, sides: 7, root: 0.55, tip: 7, ao: 0.9, tone: q % 2 ? -0.1 : 0.12, out: (p) => sub(p, O) })
    for (const [i, x] of [-0.8, 0, 0.8].entries()) clump([wound(0.5, PI / 2, 14), add(wound(0.62, PI / 2, 25), ex, x * 7), add(wound(1.05, PI / 2, 32), ex, x * 12), add(wound(1.5, PI / 2, 36), ex, x * 14)], { w: 14, thick: 0.5, n: 11, sides: 6, root: 0.4, tip: 2, kids: 1, sway: 0.15, tone: 0.3 + 0.15 * x, out: (p) => sub(p, O) }, 60 + i)
    cord(m, [K(20, -74), K(20), K(20, 84)], (t) => 3.2 + 1.3 * step(0.9, 0.93, t), { ...metal, n: 18, sides: 8, flat: 0.6, c: (t) => (t > 0.93 ? PLUM : SILVER) })
    // A silver comb cut like the two raised gates of a sluice.
    const bands = [[7, 18, DEEP], [12, 25, SILVER], [16, 25, SILVER], [17, 24, PLUM], [30, 28, PLUM], [31, 29, SILVER], [36, 30, SILVER], [37, 26, STEEL]]
    m.grid(bands.length, 20, (i, j) => {
      const a = i * TAU / 20, [y, r, c] = bands[j]
      return { p: K(y + 17 * (sin(a) ** 4) * j / 7, r * sin(a), r * cos(a)), kind: METAL, c }
    }, { loop: true })
    // Moustache and goatee, trimmed every morning, whiter than the rest.
    const b = comb(m, H, { root: 0x85868e, tip: 0xdfe1e4 }), M = this.face.mouth.y
    for (const s of [1, -1]) for (const [i, [y, w, e]] of [[7.2, 7, 0], [9.6, 5.4, -0.03]].entries()) b.lock([ring(s * 0.008, M + y + 1, 4.6), ring(s * 0.12, M + y, 5.4), ring(s * 0.22, M + y - 2.4, 4.6), ring(s * (0.305 + e), M + y - 8.4, 3)], { w, thick: 0.42, n: 13, sides: 6, root: 0.3, tip: 2.4, ao: 0.97, tone: 0.1 * i })
    b.clump([ring(0, M - 6.5, -0.4), ring(0, M - 11, 2.4), ring(0, 8, 5)], { w: 10, thick: 0.4, n: 9, root: 0.45, tip: 6, kids: 1, ao: 0.97 }, 78)
    for (const [i, x] of [-1, -0.66, -0.33, 0, 0.33, 0.66, 1].entries()) b.clump([ring(x * 0.165, 15 + 1.5 * abs(x), -2.4), ring(x * 0.175, 9, 3.6), add(ring(x * 0.15, 1.5, 6), [0, -4, 0]), [x * 9, -15, 78 - 3 * abs(x)], [x * 2.5, -53 + 18 * abs(x), 70]], { w: 11.5, thick: 0.4, n: 14, sides: 6, root: 0.62, tip: 2.6, kids: 1, sway: 0.1, ao: 0.97, tone: 0.16 * cos(i * 2.6) }, 80 + i)
  },
  sheet: paintings,
  wear(m, B) {
    const skin = this.look.skin
    throat(m, B, this)
    // Four collars, each a finger lower than the last.
    collar(m, B, { c: CREAM, from: -44, to: 40, top: 1444, out: 3.5 })
    collar(m, B, { c: PLUM, from: -48, to: 46.5, top: 1441, out: 6 })
    // Under the coat the robe takes its colour: the far version drops what an arm hides.
    V.crossed(m, B, { c: (u, t, p) => (p[2] < 44 ? NIGHT : MIST), band: STEEL, pipe: SILVER, lining: STEEL, low: 1046, from: -58, to: 55, curve: 0.8, top: 1440, out: 10, wide: 27, soft: 0.7, lie: 0.7, seed: 9 })
    V.belt(m, B, { c: 0xa9bac8, trim: STEEL, low: 1030, high: 1104, out: 24, ribs: 0, uv: (u, t) => [u * 6, mix(SASH[1] - 0.001, SASH[0] + 0.001, t)] })
    V.tie(m, B, 1067, 29, 3.6, PLUM)
    for (const s of [1, -1]) {
      hakama(m, B, s)
      arm(m, B, s)
      foot(m, B, s, { upper: KID, sole: 0x1c1822, strap: PLUM })
      heels(m, B, s)
    }
    coat(m, B)
    wings(m, B)
    clasp(m, B)
    belongings(m, B)
    glove(m, B)
    // One glove on, one hand bare: he has just signed, or is about to.
    gauntlet(m, B)
    V.tight(m, B, -1, { c: skin, from: 930, kind: SKIN, folds: 0 })
    const only = (s) => ({ fine: m.fine, many: (n, least) => m.many(n, least), grid: (rows, cols, make, o) => (make(0, 0).p[0] * s > 0 ? m.grid(rows, cols, make, o) : 0) }), hand = { scale: 1.03, curl: 0.34 }
    hands(only(1), B, { ...hand, glove: KID, cut: 2, nail: KID })
    return hands(only(-1), B, { ...hand, skin, nail: 0xf0b9a4 })
  },
}
