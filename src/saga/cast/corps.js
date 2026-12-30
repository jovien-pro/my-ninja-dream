import { mix, clamp, step, bell, array, track, thread, dice, blend, add, sub, cross, dot, unit, sin, cos, abs, min, max, sqrt, hypot, atan2, PI, TAU, floor } from './moule.js'
import { SKIN, CLOTH, LEATHER, METAL } from './matiere.js'

// The body, in millimetres from the ground, arms hanging. Clothes are cut on
// the same measures, a few millimetres further out.
export const BONES = ['waist', 'chest', 'skull', 'armL', 'handL', 'wristL', 'legL', 'shinL', 'footL', 'armR', 'handR', 'wristR', 'legR', 'shinR', 'footR', 'skirtFL', 'skirtFR', 'skirtBL', 'skirtBR', 'sleeveL', 'sleeveR']
export const BONE = Object.fromEntries(BONES.map((n, i) => [n, i]))
// Ten finger joints a hand, after the rest.
export const FINGER = (side, finger, joint) => BONES.length + (side > 0 ? 0 : 10) + finger * 2 + joint
export const WAIST = 940, SHOULDER = 1391, ELBOW = 1087, WRIST = 820, HIP = 928, KNEE = 502, ANKLE = 101

export const BUILD = { shoulder: 150, hip: 88, neck: 40, waist: 1, hips: 1, bust: 1, chest: 1, arm: 1, leg: 1, belly: 0, back: 0 }
export const build = (o = {}) => ({ ...BUILD, ...o })

export function body(b) {
  const f = track([
    // y, half width, front, back, squareness
    [840, 158, 74, -98, 2.4],
    [900, 166, 86, -112, 2.3],
    [950, 164, 90, -112, 2.25],
    [1010, 136, 88, -95, 2.2],
    [1065, 114, 81, -77, 2.15],
    [1120, 125, 92, -85, 2.15],
    [1175, 140, 108, -96, 2.2],
    [1215, 147, 119, -105, 2.2],
    [1260, 155, 116, -112, 2.24],
    [1310, 162, 101, -114, 2.24],
    [1350, 163, 83, -104, 2.28],
    [1385, 151, 63, -94, 2.2],
    [1405, 121, 51, -84, 2],
    [1422, 78, 41, -74, 2],
    [1440, 52, 36, -66, 2],
    [1460, 41, 35, -58, 2],
    [1500, 38, 40, -52, 2],
  ])
  // Asked row by row, for every point of the row: the last answer serves again.
  let row = NaN, last = null
  const ring = (y) => {
    if (y === row) return last
    let [x, zf, zb, n] = f(y)
    const high = step(1240, 1350, y)
    x *= mix(mix(b.hips, b.waist, step(960, 1050, y)), b.chest, step(1090, 1180, y)) * mix(1, b.shoulder / 154, high * (1 - step(1400, 1440, y)))
    if (y > 1395) x = max(x, b.neck)
    zf = zf * mix(1, b.chest, step(1090, 1200, y)) + (b.bust - 1) * 26 * bell((y - 1200) / 46) + b.belly * 60 * bell((y - 1050) / 95)
    zb *= mix(mix(b.hips, 1, step(960, 1050, y)), b.chest, step(1100, 1200, y))
    row = y
    return (last = [x, zf - b.back * 24 * step(1150, 1420, y) * -1, zb, n])
  }
  // Angle 0 is the front, a positive angle turns to the person's left.
  const at = (h, y, out = 0) => {
    const [x, zf, zb, n] = ring(y), s = sin(h), c = cos(h), z0 = mix(-6, -14, step(1300, 1440, y))
    const X = x + out, Z = c > 0 ? zf - z0 + out : z0 - zb + out, r = 1 / ((abs(s) / X) ** n + (abs(c) / Z) ** n) ** (1 / n)
    // Bust: two soft forms, not a shelf.
    const swell = b.bust * 11 * bell((y - 1200) / 40) * (bell((r * s - 58) / 40) + bell((r * s + 58) / 40) - 0.55 * bell((r * s) / 26)) * (c > 0 ? c : 0)
    // Keep the undershirt, outer robe, straps and insignia on the same form.
    // The shoulder blades narrow towards the waist, leaving a soft channel
    // over the spine. Only depth changes so the front opening still fits.
    let relief = 0
    if (y > 1080 && y < 1440) {
      const side = abs(r * s) / b.chest
      if (c < 0) {
        const blade = bell((side - 65 - 0.21 * (y - 1290)) / 47) * bell((y - 1290) / 88)
        const spine = bell(side / 27) * bell((y - 1275) / 120)
        relief = 18 * blade - 9 * spine
      } else {
        const yoke = bell((y - 1330 - 0.29 * side) / 42)
        relief = yoke * (10.5 * bell((side - 64) / 52) - 5.5 * bell(side / 25))
      }
      relief *= step(1080, 1150, y) * step(1440, 1380, y)
    }
    return [r * s, y, z0 + r * c + swell + c * relief]
  }
  // Angle of the front point at abscissa x.
  let asked = [NaN, 0, 0, 0]
  const angle = (x, y, out = 0) => {
    if (asked[0] === x && asked[1] === y && asked[2] === out) return asked[3]
    const [w, zf, zb, n] = ring(y), z0 = mix(-6, -14, step(1300, 1440, y)), X = w + out, front = zf - z0 + out, back = z0 - zb + out
    let lo = -1.6, hi = 1.6
    for (let i = 0; i < 22; i++) {
      const m = (lo + hi) / 2, s = sin(m), c = cos(m), r = 1 / ((abs(s) / X) ** n + (abs(c) / (c > 0 ? front : back)) ** n) ** (1 / n)
      r * s < x ? (lo = m) : (hi = m)
    }
    asked = [x, y, out, lo]
    return lo
  }
  const spine = (y) => step(965, 1120, y)
  const torsoBone = (p) => {
    const w = spine(p[1]), k = step(1448, 1490, p[1]), s = p[0] > 0 ? 'armL' : 'armR', a = 0.42 * step(b.shoulder - 42, b.shoulder + 22, abs(p[0])) * step(1290, 1360, p[1])
    return [[BONE.waist, 1 - w], [BONE.chest, w * (1 - k) * (1 - a)], [BONE.skull, k], [BONE[s], w * a]]
  }
  const armBone = (side, drop = 0) => (p) => {
    const s = side > 0 ? 'L' : 'R', e = step(ELBOW + 42, ELBOW - 42, p[1]) * (1 - drop), c = 0.46 * step(SHOULDER - 46, SHOULDER + 40, p[1]), w = step(WRIST + 22, WRIST - 14, p[1])
    return [[BONE.chest, c], [BONE['arm' + s], (1 - e) * (1 - c)], [BONE['hand' + s], e * (1 - w)], [BONE['wrist' + s], e * w]]
  }
  const legBone = (side) => (p) => {
    const s = side > 0 ? 'L' : 'R', h = 0.62 * step(HIP - 70, HIP + 60, p[1]), k = step(KNEE + 48, KNEE - 48, p[1]), a = step(ANKLE + 34, ANKLE - 6, p[1])
    return [[BONE.waist, h], [BONE['leg' + s], (1 - h) * (1 - k)], [BONE['shin' + s], k * (1 - a)], [BONE['foot' + s], k * a]]
  }
  return { b, ring, at, angle, torsoBone, armBone, legBone, armX: b.shoulder, legX: b.hip }
}

// Large planes of shade in the rest pose. These use the smooth envelope
// before the fine creases are raised, so the colour carries through both
// rounds of mesh reduction, even on a sleeve only a few pixels wide.
function clothContact(p, n) {
  const y = p[1], side = abs(p[0])
  const turn = 0.19 * n[0] * n[0] + 0.22 * max(0, -n[1])
  let cover = 0
  if (y > 1080) {
    const neck = step(145, 57, side) * step(1280, 1395, y) * step(1450, 1410, y)
    const waist = step(1175, 1095, y) * step(1080, 1100, y)
    cover = 0.34 * neck + 0.22 * waist
  } else if (y > 640) {
    cover = 0.25 * step(675, 900, y) * step(1030, 860, y) * step(103, 18, side)
  }
  return 1 - turn - cover
}

// Any cloth: a grid of points with folds. The hollows of the folds darken by
// themselves, so the relief also reads in flat light.
export function drape(m, { rows, cols, at, fold = () => 0, depth = 5, paint, bone, kind = CLOTH, uv, loop = false, flip = false, lining = null, thick = 3, shade = null, dir = null, trim = null, sewn = false, inside = true, keep = false, core = false, trail = null }) {
  // From a distance the cloth has no thickness: its two sides would fight for the same dot.
  if (m.single && !keep) lining = null
  if (m.single) thick = 10
  const broad = (kind === CLOTH || kind === LEATHER) && rows >= 10 && cols >= 12
  rows = m.many(rows, 4)
  cols = m.many(cols, loop ? 9 : 5)
  const across = loop ? cols + 1 : cols, count = rows * across * (lining !== null && inside ? 2 : 1) + (lining === null ? 0 : across * (sewn ? 2 : 4) + (loop ? 0 : rows * 4))
  m.piece(count, () => {
    const n = loop ? cols : cols - 1, H = array(rows, (j) => array(cols, (i) => fold(i / n, j / (rows - 1)))), P = array(rows, (j) => array(cols, (i) => at(i / n, j / (rows - 1))))
    const wrap = (i) => (loop ? (i + cols) % cols : clamp(i, 0, cols - 1)), row = (j) => clamp(j, 0, rows - 1)
    const raw = array(rows, (j) => array(cols, (i) => {
      const a = P[j][wrap(i + 1)], b = P[j][wrap(i - 1)], c = P[row(j + 1)][i], d = P[row(j - 1)][i]
      return unit(cross(sub(a, b), sub(c, d)))
    }))
    // Folds rise away from the body, whichever way the cloth was laid out.
    let away = 0
    P.forEach((line, j) => {
      // `core`: a narrow piece looks away from the body, not from its own middle.
      const mid = core ? [0, line[0][1], -6] : [0, 1, 2].map((c) => line.reduce((s, p) => s + p[c], 0) / cols)
      line.forEach((p, i) => (away += dot(raw[j][i], sub(p, mid))))
    })
    const N = raw.map((line) => line.map((v) => (away < 0 ? v.map((k) => -k) : v)))
    const dark = (j, i) => {
      // Reuse the grid directly. A crowd needs this stencil for every point
      // of every garment, including the distant versions and their shadows.
      const current = H[j], next = H[row(j + 1)], prev = H[row(j - 1)]
      const left = wrap(i - 1), right = wrap(i + 1)
      const s = current[right] + current[left] + next[i] + prev[i] +
        current[wrap(i + 2)] + current[wrap(i - 2)] + next[right] + prev[left]
      return clamp(1 - (s / 8 - current[i]) / depth * 1.5, 0.25, 1)
    }
    const point = (off, inner) => (i, j) => {
      const q = loop ? i % cols : i, p = add(P[j][q], N[j][q], H[j][q] - off), t = [i / n, j / (rows - 1)]
      const envelope = broad && !inner ? clothContact(p, N[j][q]) : 1
      const lit = (inner ? 0.5 : dark(j, q)) * (shade ? shade(...t) : 1) * envelope
      // The third number marks the inside, for assise.js.
      return { p, uv: inner || !uv ? undefined : uv(...t, p), c: inner ? lining : paint(...t, p), kind, shade: lit, more: inner || trail ? [0, lit, inner ? -0.5 : 0, trail ? trail(...t) : 0] : null, bone: bone(p, ...t), dir: dir ? dir(...t) : null }
    }
    m.grid(rows, loop ? cols + 1 : cols, point(0, false), { flip })
    if (lining === null) return
    // The inside is only made where somebody can see it.
    if (inside) m.grid(rows, loop ? cols + 1 : cols, point(thick, true), { flip: !flip })
    const w = loop ? cols + 1 : cols
    // Closed edges: the cloth has a thickness everywhere it stops.
    const seam = (list) => {
      const a = list.map(([i, j]) => m.point({ ...point(0, false)(i, j), uv: undefined, c: trim ?? lining, shade: 0.9 })), b2 = list.map(([i, j]) => m.point({ ...point(thick, true)(i, j), c: trim ?? lining }))
      for (let k = 0; k < list.length - 1; k++) m.quad(a[k], a[k + 1], b2[k + 1], b2[k])
    }
    if (!sewn) seam(array(w, (i) => [i, 0]))
    seam(array(w, (i) => [i, rows - 1]))
    if (!loop) { seam(array(rows, (j) => [0, j])); seam(array(rows, (j) => [cols - 1, j])) }
  })
}
// A round section swept along points: cords, sashes, sticks, straps.
export function cord(m, points, radius, { n = 24, sides = 7, c, kind = CLOTH, bone, flat = 1, out = null, twist = 0, close = true, shade = 1, uv = null, fall = 0 } = {}) {
  n = m.many(n, 4)
  sides = m.many(sides, 4)
  const path = thread(points), size = typeof radius === 'function' ? radius : () => radius
  let side = null
  m.grid(n, sides, (i, j) => {
    const t = j / (n - 1), o = path.at(t), T = unit(sub(path.at(min(1, t + 0.02)), path.at(max(0, t - 0.02))))
    if (i === 0) {
      const up = out ? out(o, t) : side || (abs(T[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])
      side = unit(sub(up, T.map((v) => v * dot(up, T))))
    }
    const O = side, S = unit(cross(T, O)), a = (i / sides) * TAU, r = size(t) * (close ? sqrt(max(0.0004, 1 - max(0, abs(t - 0.5) * 2 - 0.94) / 0.06)) : 1), k = twist ? 1 + 0.16 * cos(2 * (a + t * twist)) : 1
    const p = add(add(o, O, cos(a) * r * flat * k), S, sin(a) * r * k)
    const lit = (twist ? 0.72 + 0.28 * clamp(0.5 + 0.5 * cos(2 * (a + t * twist))) : 1) * shade
    return { p, c: typeof c === 'function' ? c(t, a) : c, kind, shade: lit, more: fall ? [0, lit, fall, 0] : null, bone: bone?.(p, t), dir: T, uv: uv?.(t, a) }
  }, { loop: true })
}
// A flat band along points, facing `out`.
export function ribbon(m, points, width, { n = 22, c, edge = null, bone, out, bow = 0.12, kind = CLOTH, uv = null, shade = null, sway = null, trail = null } = {}) {
  n = m.many(n, 5)
  const path = thread(points), size = typeof width === 'function' ? width : () => width, X = edge === null ? [-1, -0.5, 0, 0.5, 1] : [-1, -0.8, -0.78, 0, 0.78, 0.8, 1]
  for (const back of [0, 1]) m.grid(n, X.length, (i, j) => {
    const t = j / (n - 1), o = path.at(t), T = unit(sub(path.at(min(1, t + 0.02)), path.at(max(0, t - 0.02)))), up = out(o, t), O = unit(sub(up, T.map((v) => v * dot(up, T)))), S = unit(cross(T, O)), x = X[i], w = size(t) / 2
    const p = add(add(o, S, x * w), O, w * bow * (1 - x * x) * 2 - back * 2.2)
    const lit = (back ? 0.6 : 1) * (shade ? shade(t, x) : 1)
    return { p, c: edge !== null && abs(x) > 0.79 ? edge : typeof c === 'function' ? c(t, x) : c, kind, shade: lit, sway: sway ? sway(t) : 0, more: trail ? [0, lit, 0, trail(t)] : null, bone: bone(p, t), uv: back || !uv ? undefined : uv(t, x) }
  })
}
// Foot in a split-toed sock and a sandal, the ankle at the joint of the leg.
// `bare`: the toes show.
export function foot(m, B, side, { upper, sole, strap, length = 1, bare = false }) {
  const x0 = side * B.legX, S = side > 0 ? 'L' : 'R', bone = [[BONE['foot' + S], 1]]
  const prof = track([[-58, 20, 34, 64], [-50, 27, 14, 92], [-25, 31, 13, 112], [0, 33, 13, 118], [30, 34, 13, 100], [62, 38, 13, 72], [100, 43, 13, 52], [135, 43, 13, 42], [160, 36, 14, 34], [177, 20, 17, 27], [182, 6, 20, 23]])
  const ar = m.many(20, 7), ac = m.many(bare ? 34 : 16, 7), sc = m.many(30, 10)
  // One ring more at the heel and at the toe, drawn to a point: both ends are closed.
  m.grid(ar + 2, ac, (i, j) => {
    const tip = j === 0 ? -3 : j > ar ? 2 : 0, z = mix(-58, 182, 1 - (1 - clamp((j - 1) / (ar - 1))) ** 1.15), [w, lo, hi] = prof(z), h = (i / ac) * TAU, c = cos(h), s = sin(h), r = (tip ? 0.02 : 1) / (abs(c) ** 2.5 + abs(s) ** 2.5) ** (1 / 2.5)
    const bend = -7 * step(60, 170, z) * side, split = s <= 0 ? 0 : bare ? 5 * step(134, 144, z) * max(...[14, 3, -7, -17].map((v) => bell((c * w * side - v) / 2.6))) : z > 118 ? 5 * bell((c * w * side - 14) / 3.2) : 0
    return { p: [x0 + c * r * w + bend, (lo + hi) / 2 + (s * r * (hi - lo)) / 2 - split, (z + tip) * length], c: upper, bone, kind: bare ? SKIN : CLOTH, shade: split > 2 ? 0.45 : 0.8 + 0.2 * step(12, 40, (lo + hi) / 2 + (s * (hi - lo)) / 2) }
  }, { loop: true })
  const rim = track([[-64, 14], [-55, 27], [-30, 34], [10, 36], [60, 40], [110, 47], [145, 46], [172, 36], [190, 14]])
  m.grid(5, sc, (i, j) => {
    const h = (i / sc) * TAU, z = 63 + 127 * sin(h), w = rim(z)[0] * (cos(h) > 0 ? 1 : -1) * sqrt(max(0, 1 - max(0, abs(sin(h)) - 0.93) * 3)), [y, k] = [[13, 0.4], [14, 1], [3, 1.02], [0, 0.97], [0, 0.2]][j]
    return { p: [x0 + w * k - 7 * step(60, 170, z) * side, y, (63 + (z - 63) * (k < 0.9 ? k : 1)) * length], c: sole, bone, kind: LEATHER, shade: j > 2 ? 0.6 : 1 }
  }, { loop: true })
  for (const [z, w, y0] of [[92, 13, 58], [38, 13, 98]]) ribbon(m, array(9, (k) => { const h = mix(-0.15, PI + 0.15, k / 8), [a, lo, hi] = prof(z); return [x0 + cos(h) * (a + 3), (lo + hi) / 2 + sin(h) * ((hi - lo) / 2 + 3), z + 5 * sin(h)] }), w, { c: strap, bone: () => bone, out: (o) => sub(o, [x0, 30, z]), kind: LEATHER, n: 14 })
}
// Fold shapes: rounded crests, tight hollows.
export const crest = (x) => (0.5 + 0.5 * cos(x)) ** 1.6
export function creases(seed, count) {
  const d = dice(seed), list = array(count, (i) => [(i + d(-0.32, 0.32)) / count, d(0.55, 1), d(0.6, 1.25), d(-1, 1)])
  // Irregular vertical folds around a closed or open piece, u from 0 to 1.
  return (u, lean = 0) => {
    let h = 0
    for (const [c, a, w, k] of list) { let x = u - c - lean * k * 0.03; x -= Math.round(x); h = max(h, a * bell((x * count * 1.9) / w)) }
    return h
  }
}

const NAIL = 0xf6b7a8
// Five fingers with their own joints, a palm, nails.
export function hands(m, B, { skin = 0xf8d3ba, scale = 1, nail = NAIL, glove = null, cut = 0.42, curl = 0.3 } = {}) {
  const joints = []
  for (const side of [1, -1]) {
    const S = side > 0 ? 'L' : 'R', x0 = side * B.armX, wrist = [[BONE['wrist' + S], 1]], k = scale
    const P = (z, y, x) => [x0 + side * x * k, WRIST - y * k, z * k]
    // Palm: thinner to the fingers, a soft mound under the thumb. Its first rings
    // close around the end of the forearm (ARM in vestiaire.js): skin runs into
    // skin, a glove has its rim.
    const pr = m.many(10, 5), pc = m.many(16, 6), fr = m.many(13, 5), fc = m.many(10, 4), fore = [(24 * B.b.arm) / k, (19.5 * B.b.arm) / k], rim = glove === null ? 0.5 : 2.4
    m.grid(pr, pc, (i, j) => {
      const t = max(0, j - 1) / (pr - 2), h = (i / pc) * TAU, on = 1 - step(0.2, 0.52, t), over = j ? rim : -1, c = cos(h), s = sin(h), n = mix(2.7, 2, on), r = 1 / (abs(c) ** n + abs(s) ** n) ** (1 / n)
      const w = mix(mix(21, 36.5, step(0.1, 0.6, t)) * (1 - 0.16 * step(0.86, 1, t)), fore[0] + over, on), th = mix(mix(17, 11.5, t) * (1 - 0.5 * step(0.9, 1, t)), fore[1] + over, on)
      const mound = 7 * bell((c - 0.55) / 0.5) * bell((t - 0.5) / 0.27) * (s < 0 ? 1 : 0.15), y = mix(glove === null ? -10 : -15, 80, t), p = P(c * r * w - 1 + on, y, s * r * th - (s < 0 ? mound : 0)), q = step(WRIST + 22, WRIST - 14, p[1])
      return { p, c: glove ?? skin, kind: glove === null ? SKIN : LEATHER, bone: [[BONE['hand' + S], 1 - q], [BONE['wrist' + S], q]], shade: 1 - 0.25 * bell((t - 1) / 0.1) }
    }, { loop: true, flip: side < 0 })
    const spec = [[25, 78, 39, 31, 8.3, 0.05], [8.6, 81, 43, 35, 8.5, 0.0], [-8.2, 79, 40, 33, 8.1, -0.04], [-23.5, 73, 32, 26, 7.2, -0.1]]
    spec.forEach(([z, y, a, b, r, splay], f) => {
      const root = P(z, y - 8, 0), mid = add(root, [0, -a * k, splay * a * k]), end = add(mid, [0, -b * k, splay * b * 0.6 * k])
      joints.push({ side, finger: f, at: [root, mid], curl: curl * (0.75 + 0.18 * f) })
      finger(root, mid, end, r * k, f, S, side)
    })
    const root = P(27, 24, -7), mid = add(root, [-side * 5 * k, -30 * k, 17 * k]), end = add(mid, [-side * 2 * k, -27 * k, 7 * k])
    joints.push({ side, finger: 4, at: [root, mid], curl: curl * 0.4, thumb: true })
    finger(root, mid, end, 9.4 * k, 4, S, side)
    function finger(a, b2, c2, r, f, S2, sd) {
      const path = thread([add(a, [0, 10 * k, 0]), a, b2, c2]), L = path.length, out = [sd, 0, 0], kn = hypot(...sub(b2, a)) / L
      const tone = (t) => (glove && t < cut ? glove : skin)
      m.grid(fr, fc, (i, j) => {
        const t = 1 - (1 - j / (fr - 1)) ** 1.25, o = path.at(t), T = unit(sub(path.at(min(1, t + 0.03)), path.at(max(0, t - 0.03)))), O = unit(sub(out, T.map((v) => v * dot(out, T)))), W = unit(cross(T, O)), h = (i / fc) * TAU
        const tip = sqrt(max(0, 1 - max(0, (t - 0.86) / 0.14) ** 2)) * (f < 4 ? 1 : sqrt(1 - (1 - min(1, t / 0.24)) ** 2)), joint = 1 + 0.07 * bell((t - 0.14 - kn * 0.86) / 0.07) + 0.05 * bell((t - 0.79) / 0.05), R = r * mix(1.04, 0.76, t) * joint * tip + 0.05, pad = sin(h) < -0.2 ? 1.05 : 0.93
        const p = add(add(o, W, cos(h) * R), O, sin(h) * R * pad), w1 = step(0.1, 0.2, t), w2 = step(kn + 0.09, kn + 0.21, t)
        const isNail = sin(h) > 0.45 && t > 0.84 && t < 0.985
        return { p, c: isNail ? nail : tone(t), kind: glove && t < cut ? LEATHER : SKIN, shade: 1 - 0.22 * bell((t - cut) / 0.03) * (glove ? 1 : 0), bone: [[BONE['wrist' + S2], 1 - w1], [FINGER(sd, f, 0), w1 * (1 - w2)], [FINGER(sd, f, 1), w1 * w2]] }
      }, { loop: true })
    }
  }
  return joints
}
