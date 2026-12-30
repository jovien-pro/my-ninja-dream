import { mix, clamp, step, bell, abs, sin, cos, min, max, sqrt, PI, TAU, array, add, dot, cross, track, blend, floor } from './moule.js'
import { SKIN, METAL, LEATHER, CLOTH } from './matiere.js'
import { drape, cord, ribbon, creases, crest, BONE } from './corps.js'

// The wardrobe: pieces of clothing cut on any body of corps.js. Every length is
// in millimetres from the ground, every `out` a distance from the skin.
export const along = (a, b, t) => a.map((v, i) => mix(v, b[i], t))
export const only = (name) => () => [[BONE[name], 1]]
// Jewels vanish with the distance.
export const drop = (m, at, r, h, c, sway = 0, kind = METAL) => m.fine > 0.5 && m.grid(m.many(r < 2 ? 5 : 9, 5), m.many(r < 2 ? 6 : 12, 5), (i, j) => {
  const n = m.many(r < 2 ? 5 : 9, 5) - 1, v = (j / n) * PI, f = (i / m.many(r < 2 ? 6 : 12, 5)) * TAU, w = r * sin(v) * (h > r ? 0.55 + 0.45 * step(0, 0.9, j / n) : 1)
  return { p: [at[0] + w * cos(f), at[1] + h * cos(v), at[2] + w * sin(f)], c, kind, sway }
}, { loop: true })
export const ball = (m, at, r, c, sway = 0, kind = METAL) => drop(m, at, r, r, c, sway, kind)
// A small round bell with its slit.
export function chime(m, at, r, c, bone) {
  const n = m.many(16, 6), k = m.many(11, 5)
  m.grid(k, n, (i, j) => {
    const v = (j / (k - 1)) * PI, h = (i / n) * TAU, R = r * (1 + 0.05 * bell((v - PI / 2) / 0.12))
    return { p: [at[0] + R * sin(v) * cos(h), at[1] + r * cos(v), at[2] + R * sin(v) * sin(h)], c: abs(v - 2.4) < 0.4 && abs(sin(h * 2)) < 0.3 ? blend(c, 0x000000, 0.65) : c, kind: METAL, bone }
  }, { loop: true })
}
// A box with soft edges, seen from its axes X, Y, N: bags, cases, plates.
export function box(m, at, [X, Y, N], [w, h, d], r, { c, kind = LEATHER, bone, shade = 1 }) {
  const k = m.many(4, 2), turn = array(4 * k, (i) => [floor(i / k), (i % k) / (k - 1)]), rows = [[-1, 0, 0], ...array(2 * k, (j) => [j < k ? -1 : 1, (j % k) / (k - 1), 1]), [1, 1, 0]]
  m.grid(rows.length, turn.length, (i, j) => {
    const [q, a] = turn[i], [s, b, wide] = rows[j], f = ((q + a) * PI) / 2, v = s < 0 ? (1 - b) * (PI / 2) : b * (PI / 2), sx = q === 0 || q === 3 ? 1 : -1, sz = q < 2 ? 1 : -1
    const x = wide * (sx * (w - r) + r * cos(f) * cos(v)), z = wide * (sz * (d - r) + r * sin(f) * cos(v)), y = s * (h - r + r * sin(v))
    return { p: add(add(add(at, X, x), Y, y), N, z), c: typeof c === 'function' ? c(x / w, y / h, z / d) : c, kind, bone: typeof bone === 'function' ? bone([at[0] + x, at[1] + y, at[2] + z]) : bone, shade: shade * (0.86 + 0.14 * step(-1, 0.4, y / h)) }
  }, { loop: true, flip: dot(cross(X, Y), N) > 0 })
}

// The leg and the arm themselves: the cloth of a sleeve or a calf starts here.
// Follow the patella in front and the two heads of the calf behind. All
// wraps, boots, guards and ties are measured from this same surface.
const LEG = track([
  [945, 80, 86, -92], [900, 78, 82, -89], [820, 72, 81, -83],
  [730, 69, 80, -74], [640, 60, 68, -62], [560, 48, 54, -49],
  [502, 46, 57, -43], [450, 41, 46, -50], [368, 48, 42, -69],
  [305, 44, 36, -63], [200, 28, 28, -38], [120, 25, 28, -33],
])
const ARM = track([
  [1340, 43, 46], [1240, 40, 45], [1180, 39, 43], [1120, 32, 35],
  [1087, 31, 33], [1010, 36, 39], [942, 29, 33], [850, 20.5, 24], [812, 19.5, 24],
])
export const calf = (B, s) => (u, y, o = 0) => {
  const a = u * TAU, k = B.b.leg, [x, f, bk] = LEG(y), X = s * B.legX - s * 4 * step(700, 940, y)
  const outer = cos(a) * s, front = sin(a)
  const form = 5 * bell((y - 716 - 46 * outer) / 88) * max(0, outer)
    + 4 * bell((y - 360 - 38 * outer) / 61) * max(0, -front)
  return [X + cos(a) * ((x + form) * k + o), y, front * (((front > 0 ? f : -bk) + form) * k + o)]
}
export const forearm = (B, s) => (u, y, o = 0) => {
  const a = u * TAU, k = B.b.arm, [x, z] = ARM(y), q = step(1130, 1236, y)
  const flex = 4 * bell((y - 1195) / 48) - 3 * bell((y - 1080) / 33) + 3 * bell((y - 1005) / 55)
  return [s * B.armX + cos(a) * (x * k + o), y, sin(a) * (z * k + o) - 4 * q + flex]
}

// Close-fitting layer up to the throat, with its low collar.
export function under(m, B, { c, neck = c, pipe = null, low = 1130, high = 1474, slope = 7, stand = 0 }) {
  const { at, torsoBone: bone } = B
  drape(m, { rows: 13, cols: 40, loop: true, at: (u, t) => at(u * TAU, mix(low, high - 30, t), 3 - 2 * t), paint: () => c, bone })
  const throat = (u, t, o = 0) => at(u * TAU, mix(high - 38, high, t) - slope * cos(u * TAU), 4.5 + stand + 1.5 * t + o)
  drape(m, { rows: 4, cols: 40, loop: true, at: throat, paint: () => neck, bone, lining: neck, thick: 2, inside: false })
  if (pipe !== null) cord(m, array(29, (i) => throat(i / 28, 1, -1)), 2.1, { n: 60, sides: 7, c: pipe, bone, close: false })
}
// Neck and top of the chest, bare. It closes on the neck that comes down from the
// head, and carries on the shadow of the chin.
export const bare = (m, B, { c, low = 1330, high = 1470 }) => drape(m, { rows: 15, cols: 32, loop: true, kind: SKIN, at: (u, t) => B.at(u * TAU, mix(low, high, t), mix(0.5, -13, step(1446, 1478, mix(low, high, t)))), shade: (u, t) => { const p = B.at(u * TAU, mix(low, high, t)); const z = (p[2] - 8) / 1.04; return mix(mix(0.65, 0.1, step(-40, 10, z)), 1, step(-30, -62, (p[1] - 1478) / 1.04 + 0.35 * max(0, z - 20))) }, paint: () => c, bone: B.torsoBone,
  // Collarbones and the notch between them.
  fold: (u, t) => { const h = (u > 0.5 ? u - 1 : u) * TAU, y = mix(low, high, t); return 3.2 * bell((y - 1398 - 16 * abs(h)) / 9) * step(0.12, 0.35, abs(h)) * (1 - step(1.0, 1.4, abs(h))) }, depth: 9 })

// The belt turns with the chest as much as with the hips: what leaves it does too.
const held = (B, own) => (p, u, t) => { const list = own(p, u, t), k = list.filter(([i]) => i === BONE.waist).reduce((q, [, v]) => q + v, 0); return [...list.filter(([i]) => i !== BONE.waist), ...B.torsoBone(p).slice(0, 2).map(([i, v]) => [i, v * k])].sort((a, b) => b[1] - a[1]).slice(0, 4) }
// Two fronts crossing, left over right, and the band that runs round the nape.
// Two halves lie one over the other down the back, as a seam does. From a distance
// they only meet: with few points the one below would come through.
const back = (m) => (m.single ? PI : PI + 0.03)
// A broad diagonal fold runs down from each armhole towards the two seams.
// It dies before the opening, so the trim and the next layer stay clear.
function shoulderPull(u, y, s) {
  const across = u - 0.5
  const d = y - 1290 + 410 * across * across - s * (6 + 13 * across)
  const free = step(0, 0.2, u) * step(0.94, 0.72, u)
  const tuck = y - 1164 + s * 94 * across
  const drape = 11 * bell(d / 39) - 4.1 * bell((d + 42) / 24)
  return free * (drape + 9.6 * bell(tuck / 30) - 2.8 * bell((tuck + 33) / 19))
}

export function crossed(m, B, { c, band, pipe = band, lining = band, low = 1046, top = 1444, from = -60, to = 44, curve = 0.72, wide = 27, out = 11, waist = 3, seed = 4, uv = null, soft = 1, inside = false, lie = 1 }) {
  const { at, angle, torsoBone: bone } = B
  const edge = (y) => mix(from, to, clamp((y - low) / (top - low)) ** curve), pleat = creases(seed, 17), slack = creases(seed + 5, 9)
  const off = (y, s) => out + (s > 0 ? 3 : 0) + waist * step(1200, 1080, y) - 4 * step(1370, 1440, y)
  for (const s of [-1, 1]) drape(m, {
    rows: 26, cols: 34,
    at: (u, t) => { const y = mix(low, top, t); return at(s * mix(back(m), s * angle(s * edge(y), y, off(y, s)), u), y, m.single ? mix(off(y, 0), off(y, s), step(0, 0.3, u)) : off(y, s)) },
    fold: (u, t) => {
      const y = mix(low, top, t)
      const overlap = s < 0 ? mix(1, 0.3, step(6, -16, edge(y)) * step(0.6, 0.85, u)) : 1
      const waistFold = 8.7 * pleat(u * 0.5 + (s > 0 ? 0.5 : 0), 1) * step(1215, 1070, y)
      const chestFold = 4.6 * slack(u * 0.6 + t * 0.35 * s, 0) * step(1130, 1230, y) * step(1420, 1330, y)
      return step(0, 0.09, u) * soft * overlap * (waistFold + chestFold + shoulderPull(u, y, s))
    },
    shade: (u, t) => 1 - 0.35 * bell((u - 0.5) / 0.17) * bell((mix(low, top, t) - 1240) / 125) - 0.38 * step(0.83, 0.96, u),
    paint: typeof c === 'function' ? c : () => c, uv: uv ? (u, t, p) => uv(s, u, t, p) : undefined, bone, lining, trim: lining, inside, flip: s > 0,
  })
  const nape = 15, steps = 34
  const line = [...array(steps, (i) => ({ s: 1, y: mix(low, top, i / (steps - 1)) })), ...array(nape, (i) => ({ s: 0, f: (i + 1) / (nape + 1) })), ...array(steps, (i) => ({ s: -1, y: mix(top, low, i / (steps - 1)) }))]
  const hL = angle(edge(top), top, off(top, 1)), X = [0, 0.09, 0.11, 0.3, 0.5, 0.7, 0.89, 0.91, 1]
  m.grid(line.length, X.length, (i, j) => {
    const { s, y, f } = line[j], x = X[i]
    // Turn the piping above the band and roll both margins under.
    const lip = x === 0 || x === 1 ? -1.65 : x < 0.1 || x > 0.9 ? 1.05 : 0
    let raise = (4.5 + 3.6 * sin(PI * x) + lip + (s ? 0 : 2)) * lie
    let p
    // Under the other front, the band sinks: it must not show through.
    if (s < 0) raise -= (raise + 5) * step(6, -16, edge(y))
    // Over the shoulder the band lies on cloth that is nearly flat: it is lifted, not only pushed out.
    if (s) { const k = step(1385, top, y), low = y - wide * x * k + 5 * k * (1 - x), o = max(off(y, s), off(low, s)), h = angle(s * edge(y), y, o), w = wide / (B.ring(y)[0] + o); p = at(h + s * w * (x - 0.16) * (1 - 0.75 * k), low + 6 * k * lie, o + raise + 5 * lie * step(1370, 1420, y)) }
    else { const h = mix(hL, TAU - hL, f); p = at(h, top - wide * x + 5 * (1 - x) + 9 * sin(PI * f) * (1 - 0.6 * x) + 6 * lie * (1 - x), off(top, 1) + raise - 3 * x + 2 + 5 * lie * (1 - x)) }
    return { p, c: x < 0.1 || x > 0.9 ? pipe : band, kind: CLOTH, bone: bone(p), shade: lip < 0 ? 0.68 : lip > 0 ? 1 : 0.78 + 0.22 * sin(PI * x) }
  })
}
// Cloth hanging from the belt, on one of the four skirt bones.
export const hang = (s) => (p, u, t) => { const w = step(0.04, 0.42, t), k = step(-52, 52, p[0]); return [[BONE.waist, 1 - w], [BONE[s + 'L'], w * k], [BONE[s + 'R'], w * (1 - k)]] }
// A long skirt: the front and the back hold together at the sides, no leg gets
// out. Under the knee the cloth hangs again.
export const gown = (p, u, t) => {
  const w = step(0.04, 0.42, t) * mix(1, 0.58, step(0.46, 1, t)), k = step(-52, 52, p[0]), f = step(-95, 80, p[2])
  return [['skirtFL', k * f], ['skirtFR', (1 - k) * f], ['skirtBL', k * (1 - f)], ['skirtBR', (1 - k) * (1 - f)]].map(([b, v]) => [BONE[b], v * w]).concat([[BONE.waist, 1 - w]]).sort((a, b) => b[1] - a[1])
}
export function tail(m, B, name, h0, h1, long, { law = null, c, lining, trim = lining, seed = 31, over = 0, from = 1050, flare = 36, deep = 15, uv = null, rows = 17, cols = 38, whole = false, calm = null }) {
  const wave = creases(seed, 6), hem = creases(21, 7)
  // The wide folds diverge from the belt. Their painted hollows remain
  // readable once several narrow pleats share a single vertex.
  const fluting = (u, t) => cos(3 * TAU * u + 0.62 * sin(seed + 3 * u) + 0.79 * t)
  drape(m, {
    rows, cols, at: (u, t) => { const y = mix(from, long(u), t); return B.at(mix(h0, h1, u), max(y, 846), 11 + over + flare * t ** 1.25 + 2 * sin(PI * t)).map((v, q) => (q === 1 ? y : v)) },
    // `calm`: where another panel lies over this one, it keeps flat.
    fold: (u, t) => {
      const free = (calm ? calm(u) : 1) * (0.35 + 0.65 * step(0, 0.08, u) * step(1, 0.92, u))
      const longFold = 0.58 + 0.48 * fluting(u, t)
      const fine = wave(u * 0.96 + 0.02, t)
      return free * (1.5 + deep * t) * (longFold + 0.69 * fine) + 2 * step(0.2, 0, t) * hem(u * 1.4, 0)
    },
    shade: (u, t) => (1 - 0.44 * step(0.28, 0, t)) * (1 - 0.21 * (1 - fluting(u, t)) * step(0, 0.68, t)),
    depth: 10,
    paint: typeof c === 'function' ? c : () => c, uv: uv ?? undefined, bone: held(B, law ?? (whole ? gown : hang(name))), lining, trim, keep: name === 'skirtB',
  })
}
// A border sewn on a cloth: the same surface between u0 and u1, t0 and t1, a little
// further out.
const border = (m, { at, fold = () => 0, bone, core = true, loop = false }, [u0, u1, t0, t1], { rows = 4, cols = 4, c, raise = 2 }) => {
  const U = (u) => mix(u0, u1, u), T = (t) => mix(t0, t1, t)
  drape(m, { rows, cols, core, loop, at: (u, t) => at(U(u), T(t)), fold: (u, t) => fold(U(u), T(t)) + raise, depth: 9, paint: () => c, bone: (p, u, t) => bone(p, U(u), T(t)) })
}
// A wide belt and the cord that holds it.
export const belt = (m, B, { c, trim = c, low = 1036, high = 1146, out = 21, ribs = 3, uv = null, kind = CLOTH, dark = blend(c, 0x000000, 0.3) }) => drape(m, {
  rows: 11, cols: 48, loop: true, kind,
  at: (u, t) => B.at(u * TAU, mix(low, high, t), out + 5.5 * sin(PI * t)),
  fold: (u, t) => (ribs && !m.single ? 2.4 * abs(sin(t * PI * ribs + 0.5 * sin(u * TAU * 2))) ** 0.7 : 0),
  shade: (u, t) => 0.62 + 0.38 * step(0, 0.64, t),
  paint: (u, t) => (t < 0.08 || t > 0.92) ? trim : blend(c, dark, 0.44 * crest(t * TAU * ribs + 1.7 * sin(u * TAU))), uv: uv ?? undefined, bone: B.torsoBone, lining: dark, trim, depth: 4, inside: false,
})
export const round = (B, y, o, n = 25) => array(n, (i) => B.at(((i / (n - 1)) * 2 - 1) * PI, y, o))
export const tie = (m, B, y, out, r, c, o = {}) => cord(m, round(B, y, out), r, { n: 84, sides: 6, c, bone: B.torsoBone, twist: 34, close: false, ...o })

// One sleeve, wide or narrow: `cut` is [t, half width, half depth]. Below the elbow a
// wide one half hangs; one that stops at the wrist has to `follow` the forearm.
export const WIDE = [[0, 0.4, 0.6], [0.02, 17, 24], [0.05, 27, 36], [0.1, 35, 45], [0.17, 40, 50], [0.35, 45, 54], [0.6, 52, 65], [0.8, 59, 82], [1, 67, 102]]
export const SHORT = [[0, 0.4, 0.6], [0.03, 17, 24], [0.08, 27, 36], [0.16, 35, 45], [0.28, 40, 50], [0.5, 44, 53], [0.75, 48, 57], [1, 52, 62]]
export function sleeve(m, B, s, { c, lining, trim = lining, cut = WIDE, to = 1030, fall = 0.34, seed = 41, uv = null, deep = 9, rows = 24, cols = 34, kind = CLOTH, rough = 1, follow = 0.55, hem = null }) {
  const S = s > 0 ? 'L' : 'R', arm = B.armBone(s), wide = creases(seed + s, 7), shape = track(cut), X = s * B.armX, k = B.b.arm
  const cloth = {
    at: (u, t) => {
      const a = u * TAU, [x, z] = shape(t), y = mix(1397, to, t)
      const outer = cos(a) * s, front = sin(a)
      const back = front < 0 ? 1 + fall * step(0.45, 1, t) : 0.94
      // Round the cap above the upper arm, then draw the sleeve in at the
      // elbow. The cap fades to the old cut at the wrist and armhole.
      const cap = step(0, 0.13, t) * bell((y - 1322 + 19 * outer) / 72)
      const roll = 13 * cap + 6.5 * bell((y - 1195) / 66) - 3 * bell((y - 1087) / 49)
      return [
        X - s * 13 * step(0.24, 0, t) + s * 5 * cap + cos(a) * (x + roll) * k,
        y + 11 * step(0.26, 0, t) - 94 * fall * step(0.5, 1, t) * max(0, -front),
        front * (z + 1.25 * roll) * k * back - 4,
      ]
    },
    fold: (u, t) => {
      const a = u * TAU, outer = s * cos(a)
      const fall = (1.5 * rough + deep * step(0.35, 1, t)) * wide(u, t) * step(0.12, 0.4, t)
      const elbow = 3.4 * crest(t * 34 + 2.2 * sin(a + 0.6)) * bell((t - 0.62) / 0.14) * (0.5 - 0.5 * outer)
      const pull = t - 0.39 - 0.11 * outer + 0.08 * sin(a)
      const gathers = (11 * bell(pull / 0.093) - 4.4 * bell((pull + 0.11) / 0.068)) * step(0.11, 0.33, t)
      return fall + rough * (elbow + gathers)
    },
    shade: (u, t) => 1 - 0.23 * rough * step(0.04, 0.88, -s * cos(u * TAU)) * bell((t - 0.48) / 0.35),
    bone: (p) => { const w = arm(p), q = step(1120 + 40 * step(0.55, 1, follow), 1030, p[1]) * follow; return [[BONE.chest, w[0][1]], [BONE['arm' + S], (1 - w[0][1]) * (1 - q)], [BONE['hand' + S], q]] },
  }
  drape(m, { ...cloth, rows, cols, loop: true, kind, depth: 6, paint: typeof c === 'function' ? c : () => c, uv: uv ? (u, t) => uv(s, u, t) : undefined, lining, trim, sewn: true })
  if (hem !== null) border(m, { ...cloth, core: false, loop: true }, [0, 1, 1 - 17 / (1397 - to), 1 - 1 / (1397 - to)], { rows: 4, cols, c: hem, raise: 1.6 })
}
// The round of a shoulder, bare or under a close sleeve.
export const SNUG = [[0, 0.4, 0.6], [0.03, 17, 24], [0.08, 26, 34], [0.18, 34, 41], [0.35, 38, 42], [0.6, 39, 41], [0.88, 37.5, 39.5], [1, 33.5, 35.5]]
export const shoulder = (m, B, s, { c, kind = CLOTH, out = 0 }) => sleeve(m, B, s, { c, kind, lining: c, cut: SNUG.map(([t, x, z]) => [t, x + (t && out), z + (t && out)]), to: 1236, fall: 0, deep: 0, rough: 0, rows: 13, cols: 24 })
// What a short jacket leaves uncovered between the belt and the legs. With `legs`,
// the cut of the trousers, one seat covers both: it takes the line of the thighs,
// one skin around the two, and parts between them. Without, a skirt hides the join
// and it sinks.
export function hips(m, B, { c, legs = null }) {
  const W = 26, z0 = -6, one = calf(B, 1), low = legs ? 862 : 866
  let row = NaN, line
  // How far the outside of the two thighs is from the middle, for every angle.
  const around = (y) => {
    if (y === row) return line
    row = y
    const P = array(W, (i) => { const [x, , z] = one(i / W, y, limb(legs, y)); return [x, z - z0] })
    return (line = (h) => {
      const dx = abs(sin(h)), dz = cos(h)
      let far = 0
      for (let i = 0; i < W; i++) {
        const [ax, az] = P[i], [bx, bz] = P[(i + 1) % W], ex = bx - ax, ez = bz - az, d = dx * ez - dz * ex
        if (abs(d) < 1e-6) continue
        const k = (ax * ez - az * ex) / d, e = (ax * dz - az * dx) / d
        if (e >= -0.001 && e <= 1.001 && k > far) far = k
      }
      return far || 0.5 * abs(P[floor(W * (dz > 0 ? 0.25 : 0.75))][1])
    })
  }
  const seat = (u, t) => {
    const h = u * TAU, y = mix(1052, low, t), p = B.at(h, y, mix(9, 1.5, step(1040, 955, y)))
    if (!legs) return B.at(h, y, mix(9, -1.5, step(1040, 955, y)) - 50 * step(922, 860, y))
    const k = step(1025, 893, y)
    if (!k) return p
    const f = Math.atan2(p[0], p[2] - z0), r = mix(Math.hypot(p[0], p[2] - z0), around(y)(f) + 3.4 - 9 * step(886, low, y), k)
    return [r * sin(f), y, z0 + r * cos(f)]
  }
  drape(m, { rows: legs ? 17 : 13, cols: legs ? 46 : 38, loop: true, at: seat, paint: () => c, bone: held(B, (p) => {
    const k = step(-30, 30, p[0])
    if (!legs) { const w = 0.75 * step(975, 870, p[1]); return [[BONE.waist, 1 - w], [BONE.legL, w * k], [BONE.legR, w * (1 - k)]] }
    const w = step(1000, 905, p[1]) * B.legBone(1)(p)[1][1]
    return [[BONE.waist, 1 - w], [BONE.legL, w * k], [BONE.legR, w * (1 - k)]]
  }) })
}
// A sleeve on the skin, or the skin itself.
export const tight = (m, B, s, { c, from = 1270, to = 812, out = 0, kind = CLOTH, folds = 2.6 }) => { const arm = forearm(B, s); drape(m, { rows: 22, cols: 20, loop: true, kind, at: (u, t) => arm(u, mix(from, to, t), out), fold: (u, t) => folds * crest(t * 58 + 1.4 * sin(u * TAU)) * bell((mix(from, to, t) - 1055) / 42), paint: typeof c === 'function' ? c : () => c, bone: B.armBone(s) }) }
export const cuff = (m, B, s, { c, edge = c, from = 1000, to = 848, out = 3.4, kind = LEATHER, ribs = 5 }) => { const arm = forearm(B, s); drape(m, { rows: 34, cols: 24, loop: true, at: (u, t) => arm(u, mix(from, to, t), out + 1.6 * (t < 0.08 || t > 0.92 ? 1 : 0)), fold: (u, t) => (m.fine > 0.5 ? 1.5 * abs(sin(t * PI * ribs)) ** 0.7 : 0.8), paint: (u, t) => (t < 0.1 || t > 0.9 ? edge : c), bone: B.armBone(s), kind, lining: blend(c, 0x000000, 0.5), trim: edge, depth: 3, inside: false }) }

// How loose they are at that height.
const limb = ({ loose = 5, pleats = 0, to = 392 }, y) => loose * (pleats ? 0.35 + (0.65 * (972 - y)) / (972 - to) : 1) * step(985, 860, y)
// Legs: loose trousers, bandaged calves with their ties.
export function trousers(m, B, s, { c, to = 392, loose = 5, blouse = 5, pleats = 0, seed = 61, lining = null, trim = lining }) {
  const leg = calf(B, s), slack = creases(seed, 5), cut = { loose, pleats, to }
  drape(m, {
    rows: 25, cols: pleats ? 36 : 22, loop: true,
    at: (u, t) => {
      const y = mix(972, to, t)
      const puff = blouse * (1.45 * bell((t - 0.867) / 0.105) + 0.42 * step(0.95, 1, t))
      return leg(u, y, limb(cut, y) - 15 * step(895, 968, y) + puff)
    },
    fold: (u, t) => {
      const a = u * TAU, outer = s * cos(a), front = sin(a)
      const room = step(0.16, 0.34, t) * step(-1, -0.33, outer)
      const pleat = (2 + loose * 0.45) * slack(u, t) * step(0.3, 0.95, t)
      // The broad creases over the kneecap are diagonal on each leg. Keep
      // the inside seam clear, especially when both knees are together.
      const bend = t - 0.66 - 0.09 * outer + 0.065 * front
      const ridge = 12 * bell(bend / 0.077) - 3.7 * bell((bend + 0.09) / 0.06)
      const turn = 8.5 * bell((t - 0.87 + 0.054 * outer) / 0.065)
      if (pleats) return pleat + pleats * abs(sin(u * PI * 9)) * step(0, 0.3, t)
      return pleat + room * (ridge + turn) + 2.5 * crest(3 * a + 2.3 * t) * step(0.22, 0.45, t)
    },
    shade: (u, t) => {
      const inside = step(-0.1, 0.93, -s * cos(u * TAU))
      const waist = 0.32 * step(0.46, 0.13, t)
      return (1 - 0.38 * inside) * (1 - waist) * (1 - 0.27 * step(0.89, 1, t))
    },
    depth: 8, paint: () => c, bone: B.legBone(s), lining, trim, sewn: true, inside: lining !== null,
  })
}
export function wraps(m, B, s, { c, line = blend(c, 0x000000, 0.18), ties = null, from = 412, to = 112, turns = 13, out = 4 }) {
  const leg = calf(B, s), bone = B.legBone(s)
  drape(m, { rows: 40, cols: 18, loop: true, at: (u, t) => leg(u, mix(from, to, t), out), fold: (u, t) => (m.fine > 0.5 ? 3 * ((t * turns + u) % 1) ** 0.7 : 1.5), paint: (u, t) => (m.fine > 0.5 ? (abs(((t * turns + u) % 1) - 0.94) < 0.06 ? line : c) : blend(c, line, 0.25)), bone, depth: 3.4 })
  if (ties !== null) for (const y of [from - 38, to + 16]) cord(m, array(17, (i) => leg(i / 16, y + 5 * sin((i / 16) * TAU), out + 5)), 4.6, { n: 34, sides: 6, c: ties, bone, twist: 16, close: false })
}
export const shank = (m, B, s, 
{ c, from = 440, to = 96 }) => { const leg = calf(B, s); drape(m, { rows: 18, cols: 16, loop: true, kind: SKIN, at: (u, t) => leg(u, mix(from, to, t), 0), paint: () => c, bone: B.legBone(s) }) }

// Across the body, from the shoulder on side s down to the other hip.
export function sling(m, B, s, { c, edge = null, width = 26, out = 19, hip = 985, top = 1428, belt = 8, kind = LEATHER, n = 74, ends = null }) {
  const { at, angle } = B, far = 128 * B.b.hips, over = (y) => out + belt * step(1125, 1095, y)
  const front = array(9, (i) => { const t = i / 8, x = -s * mix(-74, far, t), y = mix(top, hip, t ** 0.94); return at(angle(x, y, over(y)), y, over(y)) })
  const back = array(9, (i) => { const t = 1 - i / 8, x = -s * mix(-74, far, t), y = mix(top, hip, t ** 0.94); return at(PI - angle(x, y, over(y)), y, over(y)) })
  const line = [...(ends ? [...front.slice(0, 8), ends[0], ends[0].map((v, q) => mix(v, ends[1][q], 0.5) - (q === 1 ? 30 : 0)), ends[1], ...back.slice(1)] : [...front, at((-s * PI) / 2, hip - 8, out + belt + 2), ...back]), at((s * PI) / 2, top + 9, out + 1), front[0]]
  ribbon(m, line, width, { n, c, edge, kind, bone: B.torsoBone, bow: 0.05, out: (p) => { const k = step(top - 70, top + 4, p[1]); return [p[0] * mix(1, 0.5, k), 60 * k, p[2] + 8 * (1 - k)] } })
}
// A soft scarf round the neck, in two turns, with its ends.
export function scarf(m, B, { c, dark = blend(c, 0x000000, 0.25), r = 23, y = 1432, out = 14, seed = 5, ends = [], edge = null }) {
  const bone = (p) => { const k = 0.3 * step(1430, 1475, p[1]); return [[BONE.chest, 1 - k], [BONE.skull, k]] }, fold = creases(seed, 13)
  const turnOf = (y0, o, lean, w) => drape(m, {
    rows: 23, cols: 48, loop: true, depth: 8, bone, paint: (u, t) => {
      const roll = t + 0.057 * sin(u * TAU * 2 + seed) + 0.031 * cos(u * TAU * 3)
      return blend(c, dark, 0.13 + 0.71 * bell((roll - 0.16) / 0.047) + 0.48 * bell((roll - 0.46) / 0.039))
    },
    at: (u, t) => { const h = u * TAU, v = mix(-0.55, 1.12, t) * PI, k = w * (1 + 0.16 * cos(h * 2 + seed) + 0.09 * sin(h * 3 + seed * 2)), q = B.at(h, y0 - 25 * cos(h) + lean * sin(h) - 4 * sin(h * 3 + seed), o + k * 0.7 + k * cos(v)); return [q[0], q[1] + k * 1.05 * sin(v), q[2]] },
    // Cloth wound on itself: long creases that follow the turn, gathered in places.
    fold: (u, t) => (5.5 * fold(u * 0.5 + t * 0.5, 0) + 6.5 * crest(t * 13 + 1.9 * sin(u * TAU + seed) + 1.1 * sin(u * TAU * 3)) * (0.55 + 0.45 * sin(u * TAU * 2 + seed))) * sin(PI * clamp(t)) ** 0.6,
  })
  turnOf(y, out, 12, r * 1.12)
  turnOf(y + r * 1.08, out - 6, -13, r * 0.92)
  for (const { points, width = 44, sway = 0.6, trail = 0, edge: rim = edge } of ends) ribbon(m, points, (t) => width * (0.6 + 0.4 * step(0, 0.3, t)) * (1 - 0.12 * step(0.9, 1, t)), { n: 26, c: (t, x) => blend(c, dark, 0.55 * crest(x * 7 + 2 * t) + 0.4 * bell((t - 0.91) / 0.024)), edge: rim ?? c, trail: trail ? (t) => trail * t : null, out: (p) => [p[0] * 0.005, 0, p[2] < 0 ? -1 : 1], bone: () => [[BONE.chest, 1]], bow: 0.18, sway: (t) => sway * t ** 1.5 })
}

// Sleeveless and open in front, or closed when the edges meet.
export function vest(m, B, { c, lining, trim = lining, low = 1010, top = 1440, open = 34, out = 17, seed = 8, uv = null, kind = CLOTH, inside = true, holes = false }) {
  const { at, angle } = B, slack = creases(seed, 11), o = (y) => out + 4 * step(1160, low, y) - 4 * step(1380, top, y), edge = (y) => open + 26 * step(1230, top, y), k = min(1.12, max(0.9, B.b.arm))
  // Where an arm comes out the shell sinks under the sleeve, and the binding stands on its rim.
  const hole = (p) => { const r = sqrt(((p[1] - 1318) / (80 * k)) ** 2 + ((p[2] + 4) / (47 * k)) ** 2); return abs(p[0]) > 90 && r < 1 ? [p[0] - Math.sign(p[0]) * 30 * step(1, 0.82, r), p[1], p[2]] : p }
  for (const s of [-1, 1]) drape(m, {
    rows: holes ? 26 : 20, cols: holes ? 34 : 26, kind, at: (u, t) => { const y = mix(low, top, t), p = at(s * mix(back(m), angle(edge(y), y, o(y)), u), y, o(y)); return holes ? hole(p) : p },
    fold: (u, t) => {
      const y = mix(low, top, t)
      const gather = 3.4 * slack(u * 0.6 + 0.3 * s + 0.3, 0) * step(0, 0.1, u) * step(1330, 1120, y)
      return (kind === LEATHER ? 0.18 : 1) * (gather + (holes ? 0.45 : 1) * shoulderPull(u, y, s))
    },
    paint: () => c, uv: uv ?? undefined, bone: B.torsoBone, lining, trim, inside, flip: s > 0,
  })
  // Sewn piping follows the curved opening. Small brass studs anchor the tabs.
  for (const s of [-1, 1]) {
    const rim = (y, x = 0) => at(s * angle(edge(y), y, o(y)) + s * x, y, o(y) + 6)
    cord(m, array(17, i => rim(mix(low, top, i / 16))), 4.7, { n: 30, sides: 6, c: trim, kind, bone: B.torsoBone, twist: 0 })
    if (!m.single) for (const y of [1165, 1242, 1319]) {
      const centre = rim(y, 0.12)
      cord(m, [add(centre, [0, 0, -6]), add(centre, [0, 0, 4])], 6.4, { n: 6, sides: 8, c: 0xe4b65f, kind: METAL, bone: B.torsoBone })
    }
  }
  // Bound where the arms come out.
  if (holes) for (const s of [-1, 1]) cord(m, array(25, (i) => {
    const f = (i / 24) * TAU, y = 1318 + 80 * k * cos(f), z = -4 + 47 * k * sin(f), [w, zf, zb, n] = B.ring(y), z0 = mix(-6, -14, step(1300, 1440, y)), Z = z > z0 ? zf - z0 + o(y) : z0 - zb + o(y)
    return [s * (w + o(y) + 1.5) * max(0, 1 - (abs(z - z0) / Z) ** n) ** (1 / n), y, z]
  }), 7, { n: 48, sides: 6, c: trim, kind, bone: B.torsoBone, flat: 0.7, twist: 0, close: false })
}
// How a coat hangs, by the height alone: a tunic worn under it takes the same law
// and never comes through.
export const skirts = (p, u, t) => gown(p, u, mix(0.04, 0.42, step(1050, 900, p[1])) + 0.58 * step(860, 560, p[1]))
// A long open coat without sleeves, each side cut in one piece from the shoulder.
export function coat(m, B, { c, lining, trim = lining, low = 560, top = 1440, open = 66, out = 34, seed = 8, edge: rim = null }) {
  const { at, angle } = B, slack = creases(seed, 11), wave = creases(seed + 3, 9), law = held(B, skirts)
  const o = (y) => out + 4 * step(1160, 1010, y) - 12 * step(1380, top, y) + 14 * step(1030, 830, y) + 18 * step(830, low, y)
  const edge = (y) => (y > 1000 ? angle(open + 26 * step(1230, 1390, y) - 16 * step(1390, top, y), y, o(y)) : angle(open, 1000, o(1000)) + 0.3 * step(1000, low, y))
  for (const s of [-1, 1]) {
    const cloth = {
    at: (u, t) => { const y = mix(low, top, t), p = at(s * mix(back(m), edge(y), u), max(y, 860), o(y)); return [p[0], y, p[2]] },
    fold: (u, t) => { const y = mix(low, top, t), free = step(0, 0.1, u) * step(0.035, 0.1, 1 - u); return free * (3.4 * slack(u * 0.6 + 0.3 * s + 0.3, 0) * step(1330, 1120, y) * step(900, 1000, y) + (2 + 13 * step(960, low, y)) * step(1010, 880, y) * (0.4 + wave(u * 0.8 + 0.4 * s, 1 - t))) },
    bone: (p, u, t) => (p[1] > 1050 ? B.torsoBone(p) : law(p, u, t)),
    }
    drape(m, { ...cloth, rows: 34, cols: 28, depth: 7, paint: () => c, lining, trim, flip: s > 0, keep: true })
    if (rim === null) continue
    border(m, cloth, [0.966, 0.997, 0.004, 0.985], { rows: 34, cols: 4, c: rim })
    border(m, cloth, [0, 0.97, 0.004, 0.024], { rows: 4, cols: 28, c: rim })
  }
}
// Over the shoulders and the arms: shawl, cape, cloak.
export function cape(m, B, { c, lining, trim = lining, top = 1456, low = 1190, open = 0.32, wide = B.armX + (low < 900 ? 70 : 78) + 44 * max(0, B.b.arm - 1), deep = 132, out = 0, seed = 12, folds = 9, uv = null, clasp = null, hem = null }) {
  // A long one falls from the slope of the shoulders, a short one is cut round them.
  const wave = creases(seed, folds), hang2 = step(1000, 600, low), long = low < 900, tight = long ? 1.45 : 1.15, drop = long ? 115 : 78, soft = long ? 0.85 : 0.7, n = long ? 2.1 : 2.3
  const at = (u, t) => {
      // The corner is rounded where the cape leaves the neck.
      const close = long ? mix(open, 0.42, t) : open, h = mix(close, TAU - close, u), y = mix(top, low, t ** tight) - 26 * (1 - step(0, 0.18, min(u, 1 - u))) * (1 - t) ** 1.5, k = (1 - (1 - clamp((top - y) / drop)) ** 2) ** soft, X = mix(B.ring(1456)[0] + 14, wide + 74 * hang2 * t, k) + out, Z = mix(48, (cos(h) > 0 ? max(deep, B.ring(max(y, 1200))[1] + 40, (B.ring(max(y, 900))[1] + (long ? 84 : 104)) * (long ? step(1260, 850, y) : step(1140, 980, y))) : deep) + 34 * hang2 * t, k) + out, r = 1 / ((abs(sin(h)) / X) ** n + (abs(cos(h)) / Z) ** n) ** (1 / n)
    return [r * sin(h), y - 12 * cos(h) * (1 - k) + 6 * k, r * cos(h) - 7 + 15 * cos(h)]
  }
  const cloth = {
    at, fold: (u, t) => {
      const ripple = 0.5 + 0.5 * cos(5 * TAU * u + 0.84 * sin(t * PI + 2 * u))
      return step(0.12, 0.88, t) * (0.52 + 0.48 * t) * (16 * wave(u, t) + 22 * ripple)
    },
    bone: (p) => { const s = p[0] > 0 ? 'L' : 'R', a = 0.82 * step(96, 196, abs(p[0])) * (low < 900 ? 0.75 : 1), w = 0.9 * step(1000, 760, p[1]); return [[BONE.chest, (1 - a) * (1 - w)], [BONE['arm' + s], a * (1 - w)], [BONE['skirtB' + s], w]] },
  }
  drape(m, { ...cloth, rows: long ? 26 : 22, cols: long ? 74 : 86, depth: 8, keep: open > 1, paint: () => c, uv: uv ? (u, t, p) => uv(p) : undefined, lining, trim })
  // A wide stripe and a narrow one above it.
  if (hem !== null) for (const [a, w] of long ? [[0.955, 0.04], [0.93, 0.009]] : [[0.91, 0.075], [0.85, 0.02]]) border(m, cloth, [0.004, 0.996, a, a + w], { rows: 4, cols: long ? 74 : 86, c: hem })
  if (hem != null) {
    // Bound neckline and front opening gather the folds into a second layer.
    border(m, cloth, [0.002, 0.998, 0.061, 0.127], { rows: 5, cols: 64, c: trim, raise: 2.6 })
    for (const u of [0.002, 0.981]) border(m, cloth, [u, u + 0.017, 0.07, 0.984], { rows: 24, cols: 4, c: hem, raise: 3.2 })
  }
  // Two buttons and a cord hold it closed under the neck.
  if (clasp !== null) {
    const [a, b] = [add(at(0.012, 0.2), [0, 0, 5]), add(at(0.988, 0.2), [0, 0, 5])], mid = [0, mix(a[1], b[1], 0.5) - 9, max(a[2], B.at(0, a[1] - 9, 24)[2]) + 3], bone = () => [[BONE.chest, 1]]
    cord(m, [a, mid, b], 3.4, { n: 18, sides: 6, c: clasp, bone, twist: 12 })
    for (const p of [a, b]) cord(m, [add(p, [0, 0, -5]), add(p, [0, 0, 4])], 9, { n: 5, sides: 12, c: clasp, kind: METAL, bone, twist: 0 })
  }
}
// A panel tied at the waist, with or without a bib. The bib is cut nearly straight
// and hangs from its two corners: it goes over the hollow under the bust.
// `skirt`: how much the skirts of a jacket push it forward.
export function apron(m, B, { c, trim, low = 640, bib = null, half = 0.86, out = 33, seed = 3, skirt = 0, hem = null, paint = null, cut = null }) {
  const wave = creases(seed, 5), dark = blend(c, 0x000000, 0.2)
  const cloth = { at: (u, t) => { const y = mix(1060, cut ? cut(u) : low, t); return B.at(mix(-half, half, u), max(y, 800), out + 5 * sin(PI * t) + 16 * t + skirt * step(1070, 800, y)).map((v, q) => (q === 1 ? y : v)) }, fold: (u, t) => 11 * step(0.1, 1, t) * wave(u, t), bone: held(B, hang('skirtF')) }
  drape(m, { ...cloth, rows: 16, cols: 26, paint: paint ?? (() => c), lining: dark, trim })
  // Its hem, and a pocket on the side of the hand.
  if (hem !== null) {
    border(m, cloth, [0.004, 0.996, 0.945, 0.99], { rows: 4, cols: 26, c: hem })
    border(m, cloth, [0.11, 0.45, 0.24, 0.55], { rows: 8, cols: 10, c: blend(c, trim, 0.48), raise: 4.2 })
    border(m, cloth, [0.004, 0.996, 0.874, 0.899], { rows: 4, cols: 26, c: trim })
    border(m, cloth, [0.09, 0.47, 0.225, 0.277], { rows: 4, cols: 10, c: hem, raise: 6.3 })
  }
  if (bib) {
    const wide = 82 * B.b.chest, spot = (x, y, o = out + 2) => B.at(B.angle(x, y, o), y, o), foot = 1050
    const on = (u, t) => { const x = mix(-1, 1, u) * wide * (1 + 0.3 * step(0.3, 0, t) ** 2 - 0.1 * t), y = mix(foot, bib, t), p = spot(x, y), a = spot(x, foot)[2], b = mix(spot(x, bib)[2], max(spot(x, 1215)[2], spot(x, bib)[2]), step(bib, bib - 60, y)); return [p[0], p[1], max(p[2], mix(a, b, step(foot, 1200, y)))] }
    drape(m, { rows: 12, cols: 18, at: on, fold: (u, t) => 1.6 * sin(PI * t) * wave(u * 0.7 + 0.2, t), paint: () => c, bone: B.torsoBone, lining: dark, trim, inside: false })
    const strap = (s) => { const from = on(s > 0 ? 0.95 : 0.05, 0.97); return [from, ...array(4, (i) => { const k = (i + 1) / 4; return spot(mix(from[0], s * 74, k), mix(bib, 1432, k), out - 2 - 8 * k) }), B.at(s * 1.9, 1434, out - 10), B.at(s * 2.5, 1437, out - 11)] }
    cord(m, [...strap(1), B.at(PI, 1437, out - 11), ...strap(-1).reverse()], 5.5, { n: 60, sides: 6, c: trim, bone: B.torsoBone, flat: 0.5 })
  }
  // Its band stands off the apron in front and lies on the belt behind.
  drape(m, { rows: 4, cols: 48, loop: true, at: (u, t) => { const h = u * TAU; return B.at(h, mix(1052, 1076, t), mix(out + 7, 30, step(half - 0.1, half + 0.35, abs(h > PI ? h - TAU : h)))) }, paint: () => trim, bone: B.torsoBone, lining: blend(trim, 0x000000, 0.3), trim, depth: 4, inside: false })
}
// A bag on the hip, its flap and its strap across the chest.
export function satchel(m, B, s, { c, dark = blend(c, 0x000000, 0.35), flap = blend(c, 0xffffff, 0.12), metal, letters = null, size = 1, belt = 13, side = 1.22, coat = false }) {
  const N = [s * sin(side), 0, cos(side)], X = [s * cos(side), 0, -sin(side)].map((v) => v * -s), Y = [0, 1, 0]
  // It hangs from the shoulder: assise.js leaves it in one piece.
  const hold = [[BONE.waist, 0.75], [BONE.chest, 0.25]]
  const S = add(B.at(s * side, 905, coat ? 62 : 40), N, 14), corner = (k) => add(add(S, X, k * 66 * size), Y, 52 * size)
  sling(m, B, -s, { c, edge: dark, width: 25, out: coat ? 43 : 28, hip: 1000, belt, ends: [corner(X[2] > 0 ? 1 : -1), corner(X[2] > 0 ? -1 : 1)] })
  const place = (x, y, n) => add(add(add(S, X, x), Y, y), N, n), W = 82 * size, H = 60 * size
  box(m, S, [X, Y, N], [W, H, 25], 13, { c, bone: hold })
  if (letters !== null) for (const [x, y, w, tilt] of [[-24, 62, 40, 0.1], [22, 66, 36, -0.12]]) { const Xt = add(X.map((v) => v * cos(tilt)), Y, sin(tilt)), Yt = add(Y.map((v) => v * cos(tilt)), X, -sin(tilt)); box(m, place(x, y, 4 + x * 0.12), [Xt, Yt, N], [w, 24, 2.4], 2, { c: letters, bone: hold, kind: CLOTH }) }
  box(m, place(0, 14, 21), [X, Y, N], [W + 3, H - 13, 9], 8, { c: (x, y) => (y < -0.8 || abs(x) > 0.93 ? dark : flap), bone: hold })
  box(m, place(0, -24, 31), [X, Y, N], [13, 10, 3.4], 3, { c: metal, kind: METAL, bone: hold })
  box(m, place(0, -44, 26), [X, Y, N], [8, 22, 3], 3, { c: dark, bone: hold })
}
// Small cases on the belt.
export function pouch(m, B, h, { c, metal, y = 1010, size = 1, out = 30 }) {
  const P = B.at(h, y, out), N = [sin(h), 0, cos(h)], X = [cos(h), 0, -sin(h)], Y = [0, 1, 0], bone = [[BONE.waist, 1]]
  box(m, P, [X, Y, N], [34 * size, 36 * size, 17 * size], 10 * size, { c, bone })
  box(m, add(add(P, Y, 14 * size), N, 11 * size), [X, Y, N], [36 * size, 22 * size, 9 * size], 7 * size, { c: blend(c, 0xffffff, 0.1), bone })
  box(m, add(add(P, Y, -4 * size), N, 21 * size), [X, Y, N], [6, 6, 3], 2.5, { c: metal, kind: METAL, bone })
}
// A load carried on the back: a basket, a crate, a rolled mat on top.
export function pack(m, B, { c, straps, roll = null, w = 118, h = 150, over = 0 }) {
  const bone = [[BONE.chest, 1]], Y = [0, 1, 0]
  box(m, [0, 1255, -205], [[1, 0, 0], Y, [0, 0, 1]], [w, h, 72], 20, { c: (x, y) => blend(c, 0x000000, 0.12 + 0.12 * cos(y * 34)), bone })
  if (roll !== null) cord(m, [[-w - 34, 1255 + h + 34, -200], [0, 1255 + h + 30, -200], [w + 34, 1255 + h + 34, -200]], 38, { n: 40, sides: 20, c: (t) => (abs(abs(t - 0.5) - 0.28) < 0.02 ? straps : roll), bone: () => bone, twist: 0, close: false })
  if (roll !== null) for (const s of [-1, 1]) cord(m, [[s * (w + 34), 1255 + h + 34, -200], [s * (w + 35), 1255 + h + 34, -200]], (t) => 38 * (1 - t), { n: 4, sides: 20, c: blend(roll, 0x000000, 0.25), bone: () => bone, twist: 0, close: false })
  // Two hoops keep the basket in shape.
  for (const y of [1165, 1345]) cord(m, array(33, (i) => { const f = (i / 32) * TAU, k = 1 / (abs(cos(f)) ** 9 + abs(sin(f)) ** 9) ** (1 / 9); return [cos(f) * k * (w + 1), y, -205 + sin(f) * k * 73] }), 5, { n: 90, sides: 6, c: straps, kind: LEATHER, bone: () => bone, twist: 0, close: false })
  for (const s of [-1, 1]) ribbon(m, [[s * 86, 1380, -140], B.at(s * 2.0, 1426, 25 + over), B.at(s * 1.25, 1438, 27 + over), B.at(s * 0.72, 1392, 27 + over), B.at(s * 0.74, 1290, 25 + over * 0.6), B.at(s * 1.1, 1190, 22), B.at(s * 1.7, 1150, 26), B.at(s * 2.3, 1136, 28), [s * 84, 1132, -142]], 26, { n: 30, c: straps, kind: LEATHER, bone: B.torsoBone, bow: 0.05, out: (p) => { const k = step(1340, 1436, p[1]); return [p[0] * mix(0.6, 0.4, k), 60 * k, p[2]] } })
}
// Boot leg up the calf.
export const boot = (m, B, s, { c, top = 330, trim }) => { const leg = calf(B, s); drape(m, { rows: 14, cols: 18, loop: true, kind: LEATHER, at: (u, t) => leg(u, mix(top, 96, t), 8 + 3 * step(0.12, 0, t)), fold: (u, t) => 2.4 * crest(t * 22 + sin(u * TAU)) * bell((t - 0.8) / 0.18), paint: (u, t) => (t < 0.1 ? trim : c), bone: B.legBone(s), lining: trim, trim, inside: false }) }
// Lacquered plates laced in rows, over the chest, with their shoulder guards.
export function plates(m, B, { c, lace, edge = lace, low = 1040, top = 1370, rows = 7, out = 21 }) {
  const { at } = B, tile = (t) => (t * rows) % 1
  drape(m, { rows: m.fine > 0.5 ? 43 : 15, cols: 48, loop: true, kind: LEATHER, at: (u, t) => at(u * TAU, mix(low, top, t), out - 5 * step(0.75, 1, t)), fold: (u, t) => 5 * (1 - tile(t)) - 1.4 * step(0.42, 0.5, abs(((u * 26) % 1) - 0.5)), depth: 4, paint: (u, t) => (abs(((u * 13) % 1) - 0.5) < 0.09 && tile(t) > 0.25 ? lace : c), bone: B.torsoBone, lining: edge, trim: edge, inside: false })
  for (const s of [-1, 1]) {
    ribbon(m, [at(s * 2.35, 1340, out - 10), at(s * 2.12, 1404, 25), at(s * 1.78, 1434, 26), at(s * 1.32, 1438, 27), at(s * 0.95, 1408, 27), at(s * 0.72, 1344, out - 10)], 36, { n: 24, c, edge, kind: LEATHER, bone: B.torsoBone, bow: 0.05, out: (p) => (p[1] > 1400 ? [p[0] * 0.3, 60, p[2]] : [p[0] * 0.5, 0, p[2]]) })
    guard(m, B, s, { c, lace, edge })
  }
}
export function guard(m, B, s, { c, lace, edge = lace, top = 1404, low = 1236, rows = 5, out = 0 }) {
  const arm = forearm(B, s), S = s > 0 ? 'L' : 'R'
  drape(m, { rows: m.fine > 0.5 ? 26 : 9, cols: 20, kind: LEATHER, at: (u, t) => { const a = mix(-1.75, 1.75, u), q = arm((s > 0 ? a : PI - a) / TAU, mix(1340, 1240, t), out + 9 + 9 * t); return [q[0] - s * 30 * (1 - step(0, 0.3, t)), mix(top, low, t) - 5 * a * a + 12 * (1 - step(0, 0.25, t)), q[2]] }, fold: (_, t) => 4.5 * ((t * rows) % 1), depth: 4, paint: (u, t) => (abs(((u * 6) % 1) - 0.5) < 0.1 && (t * rows) % 1 < 0.75 ? lace : c), bone: only('arm' + S), lining: edge, trim: edge, inside: false })
}
// The bow of a wide belt, in the back.
export function bow(m, B, { c, y = 1100, size = 1 }) {
  const K = B.at(PI, y, 34), hold = B.torsoBone(K)
  for (const s of [-1, 1]) {
    cord(m, [K, add(K, [s * 46 * size, 34 * size, -16]), add(K, [s * 98 * size, 20 * size, -10]), add(K, [s * 92 * size, -22 * size, -12]), add(K, [s * 40 * size, -12 * size, -14]), K], 22 * size, { n: 30, sides: 8, c, bone: () => hold, flat: 0.24, twist: 0 })
    cord(m, [K, add(K, [s * 22, -60 * size, -14]), add(K, [s * 34, -150 * size, -16])], (t) => (14 + 10 * t) * size, { n: 16, sides: 8, c: blend(c, 0x000000, 0.1), bone: () => hold, flat: 0.22, twist: 0 })
  }
  const was = m.bone
  m.bone = hold
  ball(m, add(K, [0, 0, -10]), 17 * size, blend(c, 0xffffff, 0.1), 0, CLOTH)
  m.bone = was
}
