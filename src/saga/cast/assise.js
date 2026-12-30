import * as T from 'three'
import { Mould, finish, mix, clamp, step, exp, abs, min, max, sin, cos, PI, hypot, add, cross, unit, dot, array } from './moule.js'
import { BONE, BONES, WAIST, HIP, KNEE, ANKLE, cord } from './corps.js'
import { CLOTH, LEATHER, METAL } from './matiere.js'

// Sitting. Bones alone would break the thighs at the hip and turn a robe into a
// board. The shape is moulded once more instead: every point below the belt
// follows the curve of the leg, thigh then shin, and what is worn goes with it. The
// waist stays where it was, the legs fold around it, then the whole person is put
// down by `drop`. Nothing has to be cast again: seconds of work become milliseconds.
//
//   chaise     on a seat: `siege` is its height in metres if there is one already,
//              otherwise a stool comes with the person
//   tailleur   on the ground, legs crossed        both are asked for as `sol`
//   genoux     on the ground, on the heels, for robes and for some of the others
//   lit        in bed, the back against the pillows; the bed comes along the same way,
//              and the head, not the hips, is where the person stands
const TOP = HIP + 84, BOTTOM = ANKLE, ROW = 4, BACK = -8, SEAT = 420, BED = 400, SUNK = 112
const V = (a) => new T.Vector3(...a), turnBy = (axis, angle) => new T.Quaternion().setFromAxisAngle(V(axis), angle)
// The frame of a limb that points along d and folds around h.
const frame = (d, h) => { const b = cross(h, d); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(h), V(d).negate(), V(b).negate())) }

// One leg seen as a curve: where its axis is and how it is turned, row by row.
//   thigh, hinge   direction and folding axis, for the left leg
//   flex           how far the knee is folded
function curve(s, legX, { thigh, hinge, flex, soft = 60 }) {
  const m = (v) => [v[0] * s, v[1], v[2]], d = unit(m(thigh)), raw = [hinge[0], hinge[1] * s, hinge[2] * s], h = unit(add(raw, d, -dot(raw, d)))
  const upper = frame(d, h), n = Math.round((TOP - BOTTOM) / ROW) + 1, at = new Float32Array(n * 9), o = V([s * legX, TOP, BACK]), q = new T.Quaternion(), way = V([0, 0, 0])
  for (let i = 0; i < n; i++) {
    const y = TOP - i * ROW, hip = clamp((HIP + 72 - y) / 144), knee = clamp((KNEE + soft - y) / (2 * soft))
    q.identity().slerp(upper, hip)
    if (knee) q.premultiply(turnBy(h, flex * knee))
    way.set(0, -1, 0).applyQuaternion(q)
    if (i) o.addScaledVector(way, ROW)
    // How tight the bend is: what lies inside it is pressed together.
    at.set([o.x, o.y, o.z, q.x, q.y, q.z, q.w, hip > 0 && hip < 1 ? 144 / upper.angleTo(new T.Quaternion()) : 0, knee > 0 && knee < 1 ? (2 * soft) / flex : 0], i * 9)
  }
  return { at, n, upper, flex, last: { o: o.clone(), q: q.clone() }, h, s, x: s * legX }
}
const press = (v, room) => (v <= 0 || !room ? v : room * (1 - exp(-v / room)))
const still = new T.Quaternion(), D = new T.Vector3(), P = new T.Vector3(), Q = new T.Quaternion(), R = new T.Quaternion()
// Puts the point p of a standing person on the curve; leaves its turn in Q.
// free: cloth that no leg holds. It lies over the legs, and falls beside them.
function along(line, p, out, free) {
  const k = clamp((TOP - p[1]) / ROW, 0, line.n - 1), i = min(line.n - 2, k | 0), t = k - i, a = line.at, j = i * 9, l = j + 9
  Q.set(mix(a[j + 3], a[l + 3], t), mix(a[j + 4], a[l + 4], t), mix(a[j + 5], a[l + 5], t), mix(a[j + 6], a[l + 6], t)).normalize()
  let z = p[2] - BACK
  if (free) {
    if (z > 0) z += 15 * step(TOP, HIP, p[1])
    // Two layers keep their order: pressed, never cut.
    const out = max(0, line.s * (p[0] - line.x) - 6), top = 104 - 0.0105 * out * out, over = z - top
    if (over > 0) z = mix(z, top + 0.34 * over, step(HIP - 10, HIP - 90, p[1]))
  }
  z = z > 0 ? press(z, a[j + 7]) : -press(-z, a[j + 8])
  P.set(p[0] - line.x, min(0, p[1] - BOTTOM), z).applyQuaternion(Q)
  out[0] = mix(a[j], a[l], t) + P.x
  out[1] = mix(a[j + 1], a[l + 1], t) + P.y
  out[2] = mix(a[j + 2], a[l + 2], t) + P.z
  return out
}

// Cloth that reaches the ground lies on it, further and further out.
function spread(p, floor) {
  if (p[1] >= floor) return 0
  const deep = floor - p[1], l = hypot(p[0], p[2] - BACK) || 1
  p[0] += (p[0] / l) * deep * 0.8
  p[2] += ((p[2] - BACK) / l) * deep * 0.8
  p[1] = floor + 2.5 * sin(p[0] * 0.05 + p[2] * 0.031)
  return deep
}

const WAYS = {
  chaise: ({ high }) => {
    const c = clamp((high - KNEE) / 426, -0.5, 0.75), z = Math.sqrt(1 - c * c)
    return { leg: { thigh: [0.1, -c, z], hinge: [1, 0, -0.1], flex: Math.acos(c) - 0.02 }, foot: (s) => turnBy([0, 1, 0], s * 0.12), under: null, lean: 0.03, slope: c / z }
  },
  tailleur: () => ({
    leg: { thigh: [0.84, -0.06, 0.54], hinge: [0, -1, 0], flex: 2.42 }, cloth: { thigh: [0.5, -0.06, 0.86], hinge: [1, 0, -0.5], flex: 1.6 },
    second: { thigh: [0.8, -0.05, 0.6], hinge: [0, -1, 0.06], flex: 2.3 }, foot: (s, line) => turnBy(line.h, 0.75).multiply(line.last.q), under: 836, lean: 0.05,
  }),
  lit: () => {
    const tilt = 0.5, c = cos(tilt), s = sin(tilt), lie = (x, y, z) => [x, y * c - z * s, y * s + z * c]
    return { leg: { thigh: lie(0.09, 0.05, 1), hinge: [1, 0, -0.09], flex: 0.17 }, foot: (_, line) => turnBy(line.h, 0.22).multiply(line.last.q), under: null, lean: 0.32, nod: 0.62, tilt }
  },
  genoux: () => ({ leg: { thigh: [0.14, -0.1, 1], hinge: [1, 0, -0.14], flex: 3.0, soft: 78 }, foot: (s, line) => turnBy(line.h, 1.3).multiply(line.last.q), under: null, lean: 0 }),
}
const ARMS = new Set(BONES.flatMap((k, i) => (/^(arm|hand|wrist|sleeve)/.test(k) ? [i] : [])))
const LOW = new Set(['leg', 'shin', 'foot'].flatMap((k) => [BONE[k + 'L'], BONE[k + 'R']])), SKIRT = new Set(['FL', 'FR', 'BL', 'BR'].map((k) => BONE['skirt' + k])), LEFT = new Set(['leg', 'shin', 'foot'].map((k) => BONE[k + 'L']))

const plans = new Map()
export const wayOf = (person, assis) => (assis === 'lit' ? 'lit' : assis === 'sol' ? (person.gown || (person.kneels ?? [...person.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 3 === 0) ? 'genoux' : 'tailleur') : 'chaise')
// Everything that does not depend on the points: curves, ground, seat, hands.
//   siege   height of the seat in the person's own millimetres
export function plan(way, legX, siege = way === 'lit' ? BED : SEAT) {
  const key = way + legX + '/' + siege
  if (plans.has(key)) return plans.get(key)
  const o = WAYS[way]({ high: siege + 78 }), legs = [curve(1, legX, o.leg), curve(-1, legX, o.second || o.leg)], cloth = o.cloth ? [curve(1, legX, o.cloth), curve(-1, legX, o.cloth)] : legs
  const feet = legs.map((l) => o.foot(l.s, l)), low = min(...legs.map((l) => l.last.o.y))
  const { tilt = 0 } = o, ground = tilt ? WAIST - SUNK - siege : way === 'chaise' ? low - ANKLE : o.under ?? low - 46
  // What the cloth lies on. Under somebody who leans back it slopes the other way.
  const base = tilt ? WAIST - SUNK / cos(tilt) : ground, rise = -Math.tan(tilt)
  // The same for the bones, while somebody sits down or gets up. In the space of the game.
  const turned = (q) => new T.Quaternion(-q.x, q.y, -q.z, q.w), bones = legs.map((l, i) => { const a = turned(l.upper), b = turned(l.last.q), c = turned(feet[i]); return [a, a.clone().invert().multiply(b), b.clone().invert().multiply(c)] })
  const made = { bones, way, legs, cloth, feet, ground, siege, tilt, floor: (z) => base + rise * z, nod: o.nod ?? o.lean, seat: way === 'chaise' ? HIP - 78 : null, lean: o.lean, slope: o.slope || 0, drop: ground * 0.001 }
  plans.set(key, made)
  return made
}

// The same geometry, seated. Shares everything that does not change.
export function* seated(g, plan) {
  const from = g.attributes, n = from.position.count, p0 = from.position.array, n0 = from.normal.array, a0 = from.along.array, bone = from.skinIndex.array, weight = from.skinWeight.array, paint = from.pigment.array, more = from.more.array
  const position = Float32Array.from(p0), normal = Int16Array.from(n0), way = Int8Array.from(a0), skin = Uint8Array.from(bone), hold = Uint8Array.from(weight)
  const { legs, cloth, feet, floor, seat } = plan, one = [0, 0, 0], two = [0, 0, 0], p = [0, 0, 0], mixed = new T.Quaternion(), N = new T.Vector3()
  for (let i = 0; i < n; i++) {
    if (i && !(i % 6000)) yield
    const y = p0[i * 3 + 1] * 1000
    if (y > TOP + 60) continue
    let leg = 0, left = 0, skirt = 0, waist = 0, foot = 0, arm = 0
    for (let c = i * 4; c < i * 4 + 4; c++) {
      const w = weight[c] / 255, b = bone[c]
      if (!w) continue
      if (LOW.has(b)) { leg += w; if (LEFT.has(b)) left += w; if (b === BONE.footL || b === BONE.footR) foot += w } else if (SKIRT.has(b)) skirt += w
      else if (b === BONE.waist) waist += w
      else if (b >= BONES.length || ARMS.has(b)) arm += w
    }
    const up = 1 - leg - skirt - waist
    // From here on the waist carries all of it.
    if (leg + skirt > 0.001) for (let c = i * 4; c < i * 4 + 4; c++) if (LOW.has(bone[c]) || SKIRT.has(bone[c])) skin[c] = BONE.waist
    if (y > TOP) continue
    // The game faces -z, the mould +z.
    p[0] = -p0[i * 3] * 1000, p[1] = y, p[2] = -p0[i * 3 + 2] * 1000
    const outside = more[i * 4 + 2] >= 0, kind = paint[i * 4 + 3], hung = up > step(965, 1120, y) + 0.03
    if (hung && !skirt && (arm > 0.3 || p[1] > floor(p[2]) + 4)) continue
    if (hung) {
      // From the shoulders: a cape opens around the knees and lies on the ground.
      const k = !!skirt * step(30, 110, p[2]) * step(1040, 960, y), side = p[0] < 0 ? -1 : 1
      p[0] = mix(p[0], side * max(abs(p[0]), 212), k)
      const flat = step(0, 60, spread(p, floor(p[2]) + (outside ? 8 : 3)))
      if (flat) {
        N.set(n0[i * 4], n0[i * 4 + 1], n0[i * 4 + 2]).lerp(D.set(0, outside ? 32000 : -32000, 0), flat)
        normal[i * 4] = N.x, normal[i * 4 + 1] = N.y, normal[i * 4 + 2] = N.z
      }
      position[i * 3] = -p[0] / 1000, position[i * 3 + 1] = p[1] / 1000, position[i * 3 + 2] = -p[2] / 1000
      continue
    }
    // What hangs stiff at the belt stays at the hip.
    if ((kind === LEATHER || kind === METAL) && waist > 0.97 && abs(p[0]) > 96) {
      position[i * 3 + 1] = max(p[1], floor(p[2]) + 4) / 1000
      continue
    }
    const free = leg < 0.02, side = free ? step(-72, 72, p[0]) : left / leg > 0.5 ? 1 : 0, lines = free ? cloth : legs
    let q = null
    if (side > 0) along(lines[0], p, one, free), mixed.copy(Q), q = one
    if (side < 1) {
      along(lines[1], p, two, free)
      if (!q) mixed.copy(Q), q = two
      else { for (let c = 0; c < 3; c++) one[c] = mix(two[c], one[c], side); mixed.slerp(Q, 1 - side) }
    }
    if (foot > 0) {
      const l = side ? 0 : 1, { o } = legs[l].last
      P.set(p[0] - legs[l].x, p[1] - ANKLE, p[2] - BACK).applyQuaternion(feet[l]).add(o)
      q[0] = mix(q[0], P.x, foot), q[1] = mix(q[1], P.y, foot), q[2] = mix(q[2], P.z, foot)
      mixed.slerp(feet[l], foot)
    }
    // Flat on the seat, flat on the ground.
    if (seat !== null && q[1] < seat && p[1] > KNEE) q[1] = mix(seat, q[1], max(0.02, step(140, 330, q[2])))
    // Legs crossed: what covers the back falls straight and lies on the ground behind.
    let lies = 0
    const behind = cloth !== legs && free ? step(6, -50, p[2]) : 0
    if (behind) {
      const deep = spread(p, floor(p[2]) + (outside ? 8 : 3))
      for (let c = 0; c < 3; c++) q[c] = mix(q[c], p[c], behind)
      mixed.slerp(still, behind)
      lies = behind * step(0, 60, deep)
    }
    q[1] = max(q[1], floor(q[2]) + (free ? (outside ? 7 : 2) : 1))
    position[i * 3] = -q[0] / 1000, position[i * 3 + 1] = q[1] / 1000, position[i * 3 + 2] = -q[2] / 1000
    // Turned by the same amount, in the space of the game.
    R.set(-mixed.x, mixed.y, -mixed.z, mixed.w)
    N.set(n0[i * 4], n0[i * 4 + 1], n0[i * 4 + 2]).applyQuaternion(R)
    if (lies) N.lerp(D.set(0, outside ? 32000 : -32000, 0), lies)
    normal[i * 4] = N.x, normal[i * 4 + 1] = N.y, normal[i * 4 + 2] = N.z
    N.set(a0[i * 4], a0[i * 4 + 1], a0[i * 4 + 2]).applyQuaternion(R)
    way[i * 4] = N.x, way[i * 4 + 1] = N.y, way[i * 4 + 2] = N.z
  }
  const made = new T.BufferGeometry()
  for (const k of ['uv', 'pigment', 'more']) made.setAttribute(k, from[k])
  made.setAttribute('position', new T.BufferAttribute(position, 3))
  made.setAttribute('normal', new T.BufferAttribute(normal, 4, true))
  made.setAttribute('along', new T.BufferAttribute(way, 4, true))
  made.setAttribute('skinIndex', new T.BufferAttribute(skin, 4))
  made.setAttribute('skinWeight', new T.BufferAttribute(hold, 4, true))
  made.setIndex(g.index)
  return made
}

// What comes with somebody when the place has nothing to sit or to lie on.
//   ahead   how far in front of the head the hips are, in metres
const seats = new Map(), tone = (c, k) => { const f = (v) => min(255, Math.round(v * k)); return (f((c >> 16) & 255) << 16) | (f((c >> 8) & 255) << 8) | f(c & 255) }
export function furniture(plan, wood = 0x9a6b41, ahead = 0) {
  const deep = Math.round(ahead * 1000), key = [plan.way, plan.ground, plan.siege, wood, deep].join('/')
  if (!seats.has(key)) seats.set(key, plan.way === 'lit' ? bed(plan.siege, wood, deep) : stool(plan, wood))
  return seats.get(key)
}
function stool({ ground, seat }, wood) {
  const m = new Mould(1)
  // A round top, a little hollow, and its edge.
  const W = 172, D = 150, H = 34, at = (a, r, y) => [W * r * sin(a), y, -12 + D * r * cos(a)]
  m.grid(9, 49, (i, j) => { const t = j / 8, a = (i / 48) * 2 * PI, r = [0.02, 0.45, 0.82, 0.95, 1, 1, 0.94, 0.5, 0.02][j], y = [-6, -5, -1, 0, -7, -H + 7, -H, -H, -H][j]; return { p: at(a, r, seat + y), c: tone(wood, 0.92 + 0.08 * sin(a * 2 + r * 20)), kind: LEATHER, shade: t > 0.5 ? 0.75 : 1 } })
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) cord(m, [[x * 104, seat - H + 4, -12 + z * 88], [x * 132, ground + 2, -12 + z * 116]], 13, { n: 9, sides: 9, c: tone(wood, 0.8), kind: LEATHER, twist: 0, close: false })
  for (const [a, b] of [[[1, 1], [-1, 1]], [[1, -1], [-1, -1]], [[1, 1], [1, -1]], [[-1, 1], [-1, -1]]]) { const y = mix(ground, seat, 0.34), k = 122, l = 106; cord(m, [[a[0] * k, y, -12 + a[1] * l], [b[0] * k, y, -12 + b[1] * l]], 7, { n: 6, sides: 7, c: tone(wood, 0.72), kind: LEATHER, twist: 0, close: false }) }
  const g = m.geometry({ scale: 0.001 })
  g.translate(0, -ground * 0.001, 0)
  return g
}
// A narrow bed: frame, mattress with its bumps, pillows, a quilt over the legs.
function bed(top, wood, z0) {
  const m = new Mould(1), LINEN = 0xe9e0cc, QUILT = 0x6f8f8c, HEM = 0xd9b26a, soft = (v, e) => Math.sign(v) * abs(v) ** e
  // A cushion: half sizes, how square it is, leaning back by `lean`.
  const pad = ([x, y, z], [w, h, l], e, lean, c, bump = 0) => m.grid(17, 45, (i, j) => {
    const a = (i / 44) * 2 * PI, b = (j / 16 - 0.5) * PI, r = soft(cos(b), e), q = [w * r * soft(cos(a), e), h * soft(sin(b), 0.8), l * r * soft(sin(a), e)]
    q[1] += bump * sin(q[0] * 0.021 + 1) * sin(q[2] * 0.017)
    return { p: [x + q[0], y + q[1] * cos(lean) - q[2] * sin(lean), z + q[1] * sin(lean) + q[2] * cos(lean)], c, kind: CLOTH, shade: 0.72 + 0.28 * step(-0.6, 0.3, b) }
  }, { flip: true })
  const bar = (a, b, r, k = 0.85) => cord(m, [a, b], (t) => r * max(0.05, 1 - abs(2 * t - 1) ** 40) ** 0.5, { n: 25, sides: 10, close: false, c: tone(wood, k), kind: LEATHER, twist: 0 })
  const head = z0 - 665, end = z0 + 1100, side = 398
  for (const x of [-side, side]) {
    bar([x, top - 105, head], [x, top - 105, end], 24)
    bar([x, 4, head], [x, top + 470, head], 23, 0.78)
    bar([x, 4, end], [x, top + 60, end], 23, 0.78)
  }
  for (const y of [top - 105, top + 120, top + 280, top + 440]) bar([-side, y, head], [side, y, head], y > top + 400 ? 24 : 15)
  for (const y of [top - 105, top + 40]) bar([-side, y, end], [side, y, end], 17)
  pad([0, top - 62, (head + end) / 2], [side - 14, 66, (end - head) / 2 - 24], 0.24, 0, LINEN, 5)
  // Bolster, large pillow, small pillow: they carry the back and the head.
  pad([0, top + 78, z0 - 400], [335, 105, 215], 0.4, 0, tone(LINEN, 0.94))
  pad([0, top + 190, z0 - 452], [305, 92, 300], 0.45, -0.8, LINEN)
  pad([0, top + 476, z0 - 556], [235, 66, 150], 0.5, -1.12, 0xf4eee0)
  // The quilt follows the legs, stands up over the feet and hangs on both sides.
  const from = z0 + 300, to = end - 26, X = 24, Z = 30
  for (const back of [0, 1]) m.grid(Z + 1, X + 1, (i, j) => {
    const u = (i / X) * 2 - 1, v = j / Z, z = mix(from, to, v), x = u * 470, over = abs(x) - side + 6, leg = min(abs(abs(x) - (119 + 70 * v)), 400)
    const high = mix(mix(236, 182, step(0.1, 0.6, v)), 292, step(0.56, 0.7, v)) * mix(1, 0, step(0.91, 1, v)), y = 12 + high * exp(-((leg / 122) ** 2))
    const fold = 5 * sin(x * 0.03 + z * 0.012) + 3 * sin(z * 0.045 + x * 0.01), p = over > 0 ? [Math.sign(x) * (side + 8 + 6 * sin(z * 0.03)), top - 4 - over * 2.6 + fold, z] : [x, top + y + fold, z]
    if (back) p[1] -= 7
    return { p, c: v < 0.13 ? LINEN : v < 0.16 || abs(u) > 0.965 ? HEM : QUILT, kind: CLOTH, shade: back ? 0.6 : 0.9 + 0.1 * exp(-((leg / 90) ** 2)) }
  }, { flip: !!back })
  return m.geometry({ scale: 0.001 })
}
