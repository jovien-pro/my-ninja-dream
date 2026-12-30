import { shapeLayers } from './figureVolume.js'
import { parcel } from './costumes.js'
import { fabricTension } from './drapery.js'
import { V, array, tint, mix, clamp, sin, cos, max, min, abs, PI, TAU, CLOTH, METAL } from './geo.js'

// Bodies of the townspeople. Everyone shares the same joints, so the gait,
// the seats and the counters keep working. Build, posture, trousers and
// footwear change around them.
export const SKIN = 22,
  HIDE = 23
export const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
  hump = (x) => Math.exp(-x * x),
  vary = (n) => 0.5 + 0.5 * sin(n * 12.99 + 4.1 * sin(n * 2.31))
// Sampling for a close-up, an indoor host, the middle distance and beyond.
// Across the room a host is drawn like anyone else in the street.
export const level = (v, near, host, mid, far) => (v.hi ? near : v.host && !v.away ? host : v.mid ? mid : far)
export const along = (n, f) => array(n, (i) => f(i / (n - 1), i))

// Shoulder joint, chest, waist, hip, belly, bust, limbs and neck.
const builds = {
  youth: [0.143, 0.122, 0.109, 0.148, 0, 0.006, 0.88, 0.86],
  slight: [0.147, 0.127, 0.108, 0.157, 0, 0.014, 0.9, 0.84],
  willow: [0.153, 0.131, 0.111, 0.161, 0, 0.017, 0.93, 0.85],
  curvy: [0.156, 0.141, 0.122, 0.182, 0.004, 0.028, 1.02, 0.89],
  matron: [0.168, 0.16, 0.163, 0.199, 0.032, 0.033, 1.13, 1.01],
  lean: [0.176, 0.146, 0.128, 0.158, 0, 0, 0.97, 1],
  athletic: [0.194, 0.163, 0.139, 0.165, 0, 0.004, 1.08, 1.1],
  burly: [0.214, 0.187, 0.176, 0.184, 0.032, 0.007, 1.24, 1.25],
  stout: [0.186, 0.178, 0.194, 0.194, 0.066, 0.004, 1.11, 1.15],
  frail: [0.163, 0.137, 0.137, 0.156, 0.016, 0, 0.87, 0.9],
}
export function physique(name) {
  const [sh, ch, wa, hi, be, bu, li, ne] = builds[name]
  return { sh, ch, wa, hi, be, bu, li, ne }
}

// Catmull-Rom through the measured sections of a body or a garment.
export function trace(rows, y) {
  let i = 1
  while (i < rows.length - 1 && rows[i][0] < y) i++
  const a = rows[max(0, i - 2)],
    b = rows[i - 1],
    c = rows[i],
    d = rows[min(rows.length - 1, i + 1)]
  const h = c[0] - b[0],
    t = clamp((y - b[0]) / h),
    t2 = t * t,
    t3 = t2 * t
  return b.map((p, k) => {
    if (!k) return y
    const m0 = ((c[k] - a[k]) / (c[0] - a[0])) * h,
      m1 = ((d[k] - b[k]) / (d[0] - b[0])) * h
    return (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * m1
  })
}

// The garment surface around the trunk. The angle opens at the front, y is
// measured from the hip joints and `lift` stacks the next layer on top.
export function trunk(v) {
  const { sh, ch, wa, hi, be, bu, ne } = v.figure
  const { hem, flare = 0, belt = 0.115, pleats = 0.3 } = v.wear
  const rows = [
    [-0.1, hi * 0.97, 0.094 + be * 0.35, 0.106],
    [0, hi, 0.096 + be * 0.8, 0.12],
    [0.065, mix(hi, wa, 0.5), 0.094 + be, 0.103],
    [0.135, wa, 0.087 + be, 0.085],
    [0.215, mix(wa, ch, 0.42), 0.093 + be * 0.72 + bu * 0.12, 0.087],
    [0.295, mix(wa, ch, 0.83), 0.102 + be * 0.3 + bu * 0.62, 0.099],
    [0.36, ch * 1.01, 0.108 + bu, 0.108],
    [0.42, mix(ch, sh, 0.62), 0.1 + bu * 0.5, 0.11],
    [0.462, sh * 0.97, 0.086, 0.103],
    [0.494, sh * 0.87, 0.072, 0.091],
    [0.517, sh * 0.66, 0.062, 0.08],
    [0.535, sh * 0.44, 0.057, 0.071],
    [0.552, 0.061 * ne, 0.054 * ne, 0.062 * ne],
    [0.585, 0.053 * ne, 0.05 * ne, 0.054 * ne],
    [0.64, 0.051 * ne, 0.049 * ne, 0.05 * ne],
  ]
  const phase = v.id * 0.931,
    { legs } = v.wear
  // Everything worn over the trousers has to clear the thighs below it.
  function clearance(y, section) {
    const f = smooth((0.11 - y) / 0.08)
    if (!f) return
    const h = min(0.42, max(-0.05, -y)),
      [, w, front, back] = trace(legs === 'bare' ? flesh : pattern(legs), h)
    const room = [0, 0.106 - inward(h) + w * v.figure.li * 1.055, front * v.figure.li + 0.021, back * v.figure.li + 0.022]
    for (let k = 1; k < 4; k++) section[k] += f * max(0, room[k] - section[k])
  }
  const skirt = max(0.05, -hem)
  function at(a, y, lift = 0) {
    const u = sin(a),
      z = cos(a),
      side = u * u
    const section = trace(rows, max(y, -0.1))
    if (!v.wear.tucked || lift > 0.012) clearance(y, section)
    let [, w, front, back] = section
    const drop = max(0, -y)
    if (drop > 0) {
      const t = drop / 0.6
      w += flare * t
      front += (flare * 0.72 + 0.012) * t
      back += (flare * 0.6 + 0.004) * t
    }
    // Cloth puffs over the belt, pulls towards the armpits and hangs in
    // soft pleats. Folds follow these three tensions only.
    const above = y - belt
    let fold =
      0.0115 * hump((above - 0.066) / 0.032) +
      0.0042 * sin(8 * a + phase + 14 * y) * hump((above - 0.082) / 0.055) +
      0.0042 * side * hump((y - 0.392 + 0.15 * (1 - abs(u))) / 0.013) -
      0.0034 * side * hump((y - 0.368 + 0.15 * (1 - abs(u))) / 0.014)
    if (y > 0.5) fold = 0
    const free = smooth((0.03 - y) / min(0.2, skirt))
    fold +=
      pleats * free * (0.0105 * sin(9 * a + phase) + 0.006 * sin(14 * a - phase * 1.7) + 0.005 * sin(5 * a + phase))
    // The broad creases of the shoulder blades and the weight hanging
    // below the sash still span several vertices on an eight-sided coat.
    const yoke = hump((y - 0.394 - 0.056 * side) / 0.087)
    const pleat = (0.008 + 0.006 * pleats) * free * cos(4 * a + 0.35 * sin(phase))
    const blade = yoke * max(0, -z) * (0.013 * hump((abs(u) - 0.58) / 0.31) - 0.005 * hump(u / 0.22))
    fold += pleat + blade
    // Keep crossed lapels, the sash and printed motifs on the same relief.
    // The small crowd meshes cannot resolve the folds between their rings.
    const relief = (v.hi || (v.host && !v.away)) && above > 0 ? smooth(above / 0.075) : 0
    const cut = relief && fabricTension(u, z, y, phase, ch < 0.15)
    const q = lift + fold + (cut ? 0.68 * relief * cut.fold : 0)
    const depth = (z > 0 ? front : back) + (cut ? 0.65 * relief * cut.anatomy : 0)
    const p = V((w + q) * u * (1 + 0.05 * z * z), y, -z * (depth + q) * (1 + 0.14 * side))
    // A little weight sits lower at the back of a long hem.
    p.y -= free * (0.006 * z * z * (z < 0 ? 1.4 : 0.5) + 0.004 * sin(3 * a + phase))
    const pinch = 0.0115 * hump((above - 0.066) / 0.032),
      tied = y > belt ? 1 : 1 - 0.1 * hump((belt - y) / 0.05)
    p.shade = (1 + 13 * (fold - pinch) - 0.14 * hump((above + 0.05) / 0.039) + (cut ? 0.76 * relief * cut.shade : 0)) * (1 - 0.12 * side) * tied
    return p
  }
  return { at, hem, belt, rows }
}

// Lay a closed band with a soft edge along any line of the garment. The
// width follows the surface, so a collar turns over the shoulder by itself.
export function sash(b, v, S, line, width, lift, color, options = {}) {
  const { thick = 0.006, mat = CLOTH, n = level(v, 30, 20, 10, 6), taper = null, ease = 0 } = options
  const e = 0.004
  const near = v.hi || v.host,
    across = v.hi ? [-1, -0.82, -0.3, 0.3, 0.82, 1] : near ? [-1, -0.8, 0.8, 1] : [-1, 0, 1]
  const spine = along(n, (t) => {
    const [a, y] = line(t),
      [a1, y1] = line(min(1, t + 0.01)),
      [a0, y0] = line(max(0, t - 0.01))
    const p = S.at(a, y),
      du = S.at(a + e, y).sub(p).divideScalar(e),
      dv = S.at(a, y + e).sub(p).divideScalar(e)
    const dir = du
      .clone()
      .multiplyScalar(a1 - a0)
      .addScaledVector(dv, y1 - y0)
      .normalize()
    const out = dv.clone().cross(du).normalize()
    const step = dir.clone().cross(out).normalize()
    const da = step.dot(du) / du.lengthSq(),
      dy = step.dot(dv) / dv.lengthSq()
    return { a, y, da, dy, out, half: 0.5 * width * (taper ? taper(t) : 1) }
  })
  // The width turns gradually where a collar climbs from the chest to the neck.
  for (let k = 0; k < ease; k++) {
    const from = spine.map(({ da, dy }) => [da, dy])
    for (let j = 1; j < n - 1; j++)
      [spine[j].da, spine[j].dy] = from[j].map((q, i) => (from[j - 1][i] + 2 * q + from[j + 1][i]) / 4)
  }
  const rows = spine.map(({ a, y, da, dy, out, half }) => {
    const base = typeof lift === 'function' ? lift(y) : lift
    const row = across.map((u) => S.at(a + u * half * da, y + u * half * dy, base + thick * (1 - 0.55 * u ** 8)))
    // The underside runs parallel to the top, even over the turn of a shoulder.
    if (near) row.push(...[row.at(-1), row[0]].map((q) => q.clone().addScaledVector(out, -0.45 * thick - 0.003)))
    return row
  })
  // Cloth spans the hollow at the base of the neck, it never sinks into it.
  for (let k = 0; k < ease; k++) {
    const from = rows.map((row) => row.map((p) => p.clone()))
    for (let j = 1; j < n - 1; j++)
      rows[j].forEach((p, i) => {
        const pull = from[j - 1][i].clone().add(from[j + 1][i]).multiplyScalar(0.5).sub(p).multiplyScalar(0.5)
        p.add(pull.addScaledVector(spine[j].out, -min(0, pull.dot(spine[j].out))))
      })
  }
  const last = across.length - 1
  b.skin(
    rows,
    typeof color === 'function' ? color : (i) => tint(color, i > last ? 0.55 : i === 0 || i === last ? 0.78 : 1),
    mat,
  )
  return rows
}
// A drawn fold: a tapered line that lies in the cloth and follows it.
export function crease(b, v, at, from, to, width, color, bow = 0) {
  if (!v.hi && !v.host) return
  const n = v.hi ? 9 : 4
  const mid = (t) => [
    mix(from[0], to[0], t) + bow * sin(PI * t),
    mix(from[1], to[1], t) + 0.35 * bow * sin(PI * t) * (to[0] - from[0]) * 0.1,
  ]
  const [x1, y1] = [to[0] - from[0], to[1] - from[1]],
    len = Math.hypot(x1 * 0.12, y1) || 1
  const rows = along(n, (t) => {
    const [a, y] = mid(t),
      w = 0.5 * width * sin(PI * (0.08 + 0.9 * t) ** 0.7)
    return [-1, 0, 1].map((u) => at(a + (u * w * y1) / len / 0.12, y - (u * w * x1 * 0.12) / len, u ? -0.0004 : 0.0005))
  })
  b.skin(rows, color, CLOTH, true, false)
}
// Control points of a collar, a strap or a sash, sampled as a smooth line.
export function course(points) {
  const rows = points.map((p, i) => [i / (points.length - 1), ...p])
  return (t) => trace(rows, t).slice(1)
}

// Rings of a limb: height, half width, front depth, back depth, offset.
function barrel(b, rows, n, color, mat, crease = null) {
  const at = ([y, w, front, back, dx = 0, dz = 0], i) => {
    const a = (i * TAU) / n,
      z = cos(a),
      q = crease ? crease(a, y) : 0
    return V(dx + (w + q) * sin(a), y, dz + ((z > 0 ? back : front) + q) * z)
  }
  b.skin(
    rows.map((row) => array(n, (i) => at(row, i))),
    typeof color === 'function' ? color : (i, j) => tint(color, rows[j][6] ?? 1),
    mat,
  )
  const table = rows.map((row) => row.slice(0, 6))
  return (a, y, lift = 0) => {
    const row = trace(table, y),
      k = (a * n) / TAU,
      i = Math.floor(k)
    const p = at(row, i).lerp(at(row, i + 1), k - i)
    p.x += lift * sin(a)
    p.z += lift * cos(a)
    return p
  }
}
const reach = 0.423,
  span = 0.829
// Dark leather, straps and studs of the patrol gear.
const ink = 0x171929,
  strapping = 0x4b3329,
  bronze = 0xad7c3e
// Bare legs. The calf sits high and to the outside, the shin stays straight.
const flesh = [
  [-0.05, 0.062, 0.066, 0.07, 0, 0],
  [-0.01, 0.08, 0.086, 0.092, 0, 0],
  [0.05, 0.086, 0.09, 0.094, 0, 0],
  [0.15, 0.08, 0.087, 0.084, 0, -0.002],
  [0.26, 0.067, 0.074, 0.071, 0, -0.003],
  [0.34, 0.057, 0.064, 0.062, 0, -0.002],
  [0.395, 0.054, 0.062, 0.056, 0, 0],
  [0.423, 0.055, 0.062, 0.054, 0, 0],
  [0.455, 0.051, 0.058, 0.054, 0, 0.001],
  [0.5, 0.05, 0.05, 0.063, 0.002, 0.003],
  [0.55, 0.053, 0.048, 0.072, 0.003, 0.005],
  [0.6, 0.05, 0.045, 0.067, 0.002, 0.005],
  [0.67, 0.041, 0.041, 0.051, 0, 0.004],
  [0.74, 0.034, 0.038, 0.042, 0, 0.002],
  [0.79, 0.032, 0.037, 0.04, 0, 0.001],
  [0.829, 0.035, 0.041, 0.044, 0, 0.001],
]
// Trouser cuts, from the hip to the ankle: half width and depths.
const cuts = {
  taper: [
    [-0.06, 0.058, 0.064, 0.07],
    [-0.02, 0.085, 0.092, 0.1],
    [0.06, 0.098, 0.104, 0.108],
    [0.2, 0.091, 0.096, 0.096],
    [0.34, 0.077, 0.082, 0.081],
    [0.423, 0.072, 0.077, 0.074],
    [0.54, 0.069, 0.067, 0.081],
    [0.68, 0.055, 0.056, 0.064],
    [0.78, 0.047, 0.051, 0.055],
    [0.829, 0.046, 0.052, 0.054],
  ],
  straight: [
    [-0.06, 0.058, 0.064, 0.07],
    [-0.02, 0.085, 0.092, 0.1],
    [0.06, 0.1, 0.105, 0.11],
    [0.2, 0.096, 0.1, 0.1],
    [0.34, 0.087, 0.091, 0.091],
    [0.423, 0.083, 0.087, 0.085],
    [0.55, 0.081, 0.08, 0.09],
    [0.7, 0.076, 0.076, 0.083],
    [0.829, 0.074, 0.076, 0.08],
  ],
  // Full through the thigh and gathered into a band below the knee.
  bloused: [
    [-0.06, 0.06, 0.066, 0.072],
    [-0.02, 0.087, 0.095, 0.103],
    [0.06, 0.106, 0.112, 0.117],
    [0.2, 0.112, 0.118, 0.12],
    [0.34, 0.108, 0.113, 0.117],
    [0.423, 0.102, 0.107, 0.109],
    [0.5, 0.098, 0.098, 0.108],
    [0.545, 0.089, 0.085, 0.098],
    [0.572, 0.065, 0.06, 0.077],
    [0.6, 0.059, 0.053, 0.073],
  ],
  // Quilted winter trousers, gathered at the ankle.
  gathered: [
    [-0.06, 0.06, 0.066, 0.072],
    [-0.02, 0.087, 0.095, 0.103],
    [0.06, 0.104, 0.11, 0.115],
    [0.2, 0.105, 0.11, 0.112],
    [0.34, 0.097, 0.101, 0.103],
    [0.423, 0.092, 0.096, 0.096],
    [0.55, 0.09, 0.088, 0.099],
    [0.68, 0.084, 0.081, 0.09],
    [0.745, 0.069, 0.068, 0.076],
    [0.775, 0.05, 0.052, 0.057],
    [0.8, 0.045, 0.049, 0.052],
  ],
  // Cut as wide as a skirt and pressed into deep pleats.
  pleated: [
    [-0.06, 0.06, 0.068, 0.074],
    [-0.02, 0.088, 0.096, 0.104],
    [0.06, 0.105, 0.116, 0.122],
    [0.2, 0.113, 0.126, 0.13],
    [0.34, 0.119, 0.132, 0.137],
    [0.423, 0.122, 0.136, 0.141],
    [0.55, 0.128, 0.143, 0.149],
    [0.68, 0.134, 0.151, 0.157],
    [0.829, 0.14, 0.16, 0.166],
  ],
}
const ends = { pleated: 0.765, straight: 0.8, cropped: 0.66, knee: 0.5, bloused: 0.6, gathered: 0.8, taper: 0.829 }
const pattern = (legs) => cuts[legs] ?? cuts.straight

// The hip joints are wide apart. Bring the upper thighs back together under
// the seat so that the outline narrows from the hips down.
const inward = (h) => 0.021 * (1 - smooth(h / 0.36))
function stretch(v, from, to, count, s = 0) {
  const g = v.figure.li
  return (table, origin) =>
    along(count, (t) => {
      const h = mix(from, to, t)
      const [, w, front, back, dx = 0, dz = 0] = trace(table, h)
      // Slimmer at the groin when a tunic falls over it, and all the way down
      // to its hem in the distance, where the few folds of the cloth lie flat.
      const under = !v.mid && h < -v.wear.hem ? 0.84 : 1
      const k = g * under * (v.wear.tucked || origin ? 1 : mix(0.8, 1, smooth((h + 0.02) / 0.17)))
      return [origin - h, w * k, front * k, back * k, dx - s * inward(h), dz]
    })
}
// Fabric gathers behind the knee and breaks over the instep. Elsewhere the
// trousers fall straight from the seat.
function creases(v, s, origin) {
  const loose = v.wear.legs === 'taper' ? 0.6 : 1,
    pressed = v.wear.legs === 'pleated'
  return (a, y) => {
    const h = origin - y,
      back = cos(a)
    if (pressed) return 0.0085 * (abs(sin(4.5 * a + 0.6 * s)) - 0.5) * smooth((h + 0.02) / 0.2)
    const knee = hump((h - 0.4 - 0.02 * sin(a)) / 0.012) + hump((h - 0.456 + 0.016 * back) / 0.012)
    return (
      loose *
      (0.0036 * knee * (0.35 + 0.65 * max(0, back)) -
        0.0032 * hump((h - 0.428 - 0.01 * sin(a)) / 0.012) * max(0, back) +
        0.0034 * sin(3 * a + s + v.id) * smooth((h - 0.05) / 0.2) +
        0.003 * hump((h - 0.13 - 0.07 * sin(a) * s) / 0.022))
    )
  }
}
function hem(b, v, ring, color, inside = 0.8) {
  const n = ring.length,
    c = ring.reduce((sum, p) => sum.add(p), V()).divideScalar(n)
  const inner = ring.map((p) => p.clone().sub(c).multiplyScalar(inside).add(c).add(V(0, 0.014, 0)))
  b.skin([inner, ring], tint(color, 0.42), CLOTH)
}

export function thigh(b, v, s) {
  const n = level(v, 24, 16, 9, 6),
    { legs } = v.wear
  const count = level(v, 15, 9, 5, 4)
  if (legs === 'bare') return
  const color = v.pants
  const rows = stretch(v, -0.05, reach, count, s)(pattern(legs), 0).reverse()
  const surface = barrel(
    b,
    rows,
    n,
    (i, j) => tint(color, (0.98 + 0.05 * sin((i * TAU) / n)) * (j > count - 3 ? 0.82 : 1)),
    CLOTH,
    v.mid ? creases(v, s, 0) : null,
  )
  const dark = tint(color, 0.66)
  for (const [a0, h0, a1, h1, w, bow] of [
    [-1.5, 0.045, -2.6, 0.12, 0.0048, 0.1],
    [-1.4, 0.075, -2.35, 0.19, 0.0042, 0.1],
    [-1.35, 0.06, -0.5, 0.13, 0.0044, -0.1],
    [2.1, 0.35, 2.9, 0.385, 0.0036, 0.05],
    [-0.7, 0.36, 0.5, 0.395, 0.0044, 0.08],
    [-0.4, 0.335, 0.55, 0.36, 0.0034, 0.08],
  ])
    if (legs !== 'pleated') crease(b, v, surface, [a0 * s, -h0], [a1 * s, -h1], w, dark, bow * s)
  if (v.wear.geared && v.mid && s > 0) holster(b, v, s)
}

// Pouch strapped over a bandage on the outside of the right thigh.
function holster(b, v, s) {
  const h = 0.205,
    [, w] = trace(cuts.taper, h)
  wrapping(b, v, 0.165, 0.262, v.wear.wraps, 5, s)
  tieBand(b, v, h + 0.014, cuts.taper, strapping, 0.014, 0.034, HIDE, s)
  b.place(w * v.figure.li - inward(h) + 0.016, -h, 0.011, 1.42, () => parcel(b, v, 0.115, 0.176, 0.063))
}
// Padded guard with a steel rib, held by two straps behind the knee.
function kneeGuard(b, v) {
  const [, w, front] = trace(cuts.taper, reach),
    r = w * v.figure.li,
    z = -front * v.figure.li
  if (v.hi)
    for (const h of [0.012, 0.064]) tieBand(b, v, reach + h, cuts.taper, strapping, 0.009, 0.015, HIDE)
  b.ball(0, -0.03, z + 0.007, r * 0.8, 0.078, 0.03, ink, HIDE, level(v, 12, 10, 8, 6))
  b.ball(0, -0.027, z - 0.004, r * 0.7, 0.065, 0.024, 0x3e454b, HIDE, level(v, 14, 10, 6, 6))
  if (v.hi) b.box(0, -0.024, z - 0.026, 0.015, 0.084, 0.011, 0x454d55, 0.005, METAL)
}

// Overlapping turns of a cotton strip, cut from a single surface. From afar it
// has as many facets as the limb below, which would show through otherwise.
function wrapping(b, v, from, to, color, turns = 6, thigh = 0) {
  const g = v.figure.li,
    n = level(v, 20, 12, 9, 6),
    count = v.hi ? turns * 4 + 1 : v.host ? turns * 3 + 1 : v.mid ? 6 : 3
  const loose = v.wear.legs === 'bloused' || v.wear.legs === 'bare' ? flesh : cuts.taper
  const rows = along(count, (t) => {
    const h = mix(from, to, t),
      [, w, front, back, dx = 0, dz = 0] = trace(loose, h)
    return array(n, (i) => {
      const a = (i * TAU) / n
      const turn = (t * turns + (0.5 * i) / n) % 1
      const q = 0.005 + (v.mid ? 0.0042 * turn : 0.003),
        z = cos(a)
      const x = dx - thigh * inward(h) + (w * g + q) * sin(a)
      const p = V(x, (thigh ? 0 : reach) - h, dz + ((z > 0 ? back : front) * g + q) * z)
      p.shade = 0.74 + 0.3 * smooth(turn * 1.6)
      return p
    })
  }).reverse()
  b.skin(rows, (i, j) => tint(color, rows[j][i].shade), CLOTH)
  return rows
}
function tieBand(b, v, h, table, color, grow = 0.007, height = 0.016, mat = CLOTH, thigh = 0) {
  const g = v.figure.li,
    n = level(v, 18, 12, 9, 6)
  const rows = (v.hi || v.host ? [-1, -0.55, 0.55, 1] : [-1, 0, 1]).map((k) => {
    const y = h + k * height * 0.5,
      [, w, front, back, dx = 0, dz = 0] = trace(table, y)
    const q = grow - (abs(k) === 1 ? 0.005 : 0)
    const x = dx - thigh * inward(y)
    return [(thigh ? 0 : reach) - y, w * g + q, front * g + q, back * g + q, x, dz, abs(k) === 1 ? 0.7 : 1]
  })
  barrel(b, rows.reverse(), n, color, mat)
}
export function shank(b, v, s) {
  const n = level(v, 24, 16, 9, 6),
    { legs, wraps, feet, geared } = v.wear
  const count = level(v, 17, 11, 6, 4)
  // The gaiter and its bandage replace the lower end of the trousers.
  const cut = legs === 'bare' ? reach : legs === 'taper' && feet === 'boots' ? 0.775 : (ends[legs] ?? span),
    end = geared ? 0.565 : cut
  if (end < 0.8 && !['gathered', 'taper'].includes(legs) && !(wraps && end > 0.6)) {
    // The skin continues a little under the cloth.
    const socks = feet === 'tabi' || feet === 'boots'
    const rows = stretch(v, max(reach, end - 0.04), span, count)(flesh, reach)
    barrel(b, rows.reverse(), n, (i, j) => tint(socks && rows[j][0] < -0.34 ? v.wear.sock : v.skin, 1), SKIN)
  }
  if (legs !== 'bare') {
    const table = pattern(legs)
    const rows = stretch(v, reach, end, count)(table, reach).reverse()
    const surface = barrel(
      b,
      rows,
      n,
      (i, j) => tint(v.pants, 0.97 + 0.05 * sin((i * TAU) / n) - (j === 0 ? 0.2 : 0)),
      CLOTH,
      v.mid ? creases(v, s, reach) : null,
    )
    const low = end - reach
    for (const [a0, h0, a1, h1, w, bow] of [
      [-0.7, 0.03, 0.6, 0.052, 0.0044, -0.08],
      [0.3, 0.075, 1.2, 0.1, 0.0036, 0.06],
      ...(low > 0.3
        ? [
            [2.3, low - 0.1, 3.5, low - 0.07, 0.0042, 0.08],
            [2.7, low - 0.065, 3.9, low - 0.045, 0.0036, 0.06],
            [-0.5, low - 0.08, 0.7, low - 0.055, 0.004, 0.06],
          ]
        : [[2.5, low * 0.52, 3.3, low * 0.8, 0.004, 0.08]]),
    ])
      if (legs !== 'pleated' && !(wraps && legs === 'taper' && h1 > 0.12))
        crease(b, v, surface, [a0 * s, -h0], [a1 * s, -h1], w, tint(v.pants, 0.66), bow * s)
    if (v.mid && ['straight', 'cropped', 'knee', 'pleated'].includes(legs)) {
      const [y, w, front, back] = rows[0]
      hem(
        b,
        v,
        array(n, (i) => {
          const a = (i * TAU) / n,
            z = cos(a)
          return V(w * sin(a), y, (z > 0 ? back : front) * z)
        }),
        v.pants,
      )
      tieBand(b, v, end - 0.008, table, tint(v.pants, 0.82), 0.006, 0.02)
    }
    if (v.mid && legs === 'bloused') tieBand(b, v, 0.592, table, tint(v.pants, 0.72), 0.007, 0.024)
    if (v.mid && legs === 'gathered') tieBand(b, v, 0.786, table, tint(v.pants, 0.74), 0.007, 0.022)
  }
  if (geared) {
    // The gaiter rises out of the sandal, under the bandage.
    const gaiter = stretch(v, 0.67, 0.823, level(v, 5, 4, 3, 2))(cuts.taper, reach)
    barrel(b, gaiter.map(([y, ...r]) => [y, ...r.map((x, k) => x + (k < 3 ? 0.006 : 0))]).reverse(), n, ink, HIDE)
    wrapping(b, v, 0.55, 0.69, wraps, 5)
    if (v.mid) {
      tieBand(b, v, 0.683, cuts.taper, strapping, 0.012, 0.018, HIDE)
      kneeGuard(b, v)
    }
  } else if (wraps) {
    const low = 0.578
    wrapping(b, v, legs === 'taper' ? 0.565 : low, 0.815, wraps, legs === 'taper' ? 6 : 5)
    if (v.mid) {
      tieBand(b, v, legs === 'taper' ? 0.572 : 0.612, legs === 'taper' ? cuts.taper : flesh, v.obi, 0.013, 0.014)
    }
  }
}

// The sole outline runs from heel to toe tip: position, half width, height
// of the instep above the sole.
const last = [
  [0, 0.058, 0.01, 0.022],
  [0.05, 0.05, 0.026, 0.046],
  [0.17, 0.024, 0.034, 0.07],
  [0.33, -0.016, 0.033, 0.074],
  [0.5, -0.056, 0.037, 0.056],
  [0.68, -0.098, 0.044, 0.039],
  [0.82, -0.131, 0.046, 0.029],
  [0.93, -0.156, 0.037, 0.022],
  [1, -0.172, 0.012, 0.012],
]
const bend = (s, t) => -s * 0.009 * smooth((t - 0.35) / 0.5)
function instep(b, v, s, n, count, base, grow, end, color, mat, start = 0) {
  const rows = along(count, (t) => {
    const f = mix(start, end, t),
      [, z, w, h] = trace(last, f)
    return array(n, (i) => {
      const a = (i * TAU) / n,
        up = cos(a)
      // The big toe side is a little higher than the outer edge.
      const tilt = 1 - 0.16 * s * sin(a) * smooth((f - 0.2) / 0.3)
      return V(
        bend(s, f) + (w + grow) * sin(a) * (up < 0 ? 1.03 : 1),
        base + (up > 0 ? (h + grow) * up ** 0.86 * tilt : 0.007 * up),
        z + (t === 0 ? grow : t === 1 ? -grow : 0),
      )
    })
  })
  // Close the heel and the toe with a rounded end.
  for (const [heel, z] of [
    [false, -0.003],
    [true, 0.004],
  ]) {
    const ring = rows.at(heel ? 0 : -1),
      c = ring.reduce((sum, p) => sum.add(p), V()).divideScalar(n)
    const tip = ring.map((p) => p.clone().lerp(c, 0.88).add(V(0, 0, z)))
    if (heel) rows.unshift(tip)
    else rows.push(tip)
  }
  b.skin(rows, (i, j) => (typeof color === 'function' ? color(clamp((j - 1) / (count - 1)), i / n) : color), mat)
}
function outsole(b, v, s, low, high, grow, color, edge) {
  const half = level(v, 15, 11, 6, 4)
  const outline = [1, -1].flatMap((side) =>
    along(half, (t) => {
      const f = side > 0 ? t : 1 - t,
        [, z, w] = trace(last, f)
      return V(bend(s, f) + side * (w + grow), 0, z + (f === 0 ? grow : f === 1 ? -grow : 0))
    }),
  )
  const ring = (y, k) => outline.map((p) => V(p.x * k, y, p.z * (0.5 + 0.5 * k)))
  const rows = v.hi || v.host
    ? [ring(low, 0.94), ring(low + 0.002, 1), ring(high - 0.002, 1), ring(high, 0.95)]
    : [ring(low, 1), ring(high, 1)]
  b.skin(rows, (i, j) => (j === rows.length - 1 ? color : edge), HIDE)
  for (const [row, dye, up] of [
    [rows.at(-1), color, 1],
    [rows[0], edge, -1],
  ]) {
    const first = b.p.length / 3,
      count = row.length
    const n = V(0, up, 0)
    for (const p of row) b.add(p, n, dye, HIDE)
    for (let i = 0; i < half - 1; i++) {
      const o = count - 1 - i
      b.idx.push(first + i, first + i + 1, first + o - 1, first + i, first + o - 1, first + o)
    }
  }
}
function toes(b, v, s, base, color) {
  const n = level(v, 9, 7, 4, 4)
  const row = [
    [-0.029, -0.158, 0.0135, 0.029],
    [-0.008, -0.162, 0.0096, 0.024],
    [0.009, -0.155, 0.0092, 0.022],
    [0.024, -0.145, 0.0088, 0.02],
    [0.037, -0.132, 0.0083, 0.018],
  ]
  for (const [x, z, r, l] of row)
    b.ball(s * x + bend(s, 1), base + r * 0.72, z, r, r * 0.92, l, color, SKIN, n)
}
// Dark sandals of the patrols: closed at the heel, open over the toes.
function shinobi(b, v, s, n, count) {
  outsole(b, v, s, -0.094, -0.079, 0.009, ink, tint(ink, 0.8))
  instep(b, v, s, n, count, -0.079, 0.007, v.mid ? 0.7 : 1, ink, CLOTH)
  barrel(
    b,
    [
      [-0.058, 0.041, 0.056, 0.056, 0, -0.004],
      [-0.02, 0.045, 0.053, 0.055],
      [0.034, 0.045, 0.053, 0.055],
    ],
    n,
    ink,
    CLOTH,
  )
  if (!v.mid) return
  instep(b, v, s, n, 3, -0.079, 0, 0.86, v.skin, SKIN, 0.62)
  toes(b, v, s, -0.078, v.skin)
  instep(b, v, s, n, 3, -0.079, 0.011, 0.77, strapping, HIDE, 0.56)
  if (!v.hi) return
  barrel(
    b,
    [
      [0.004, 0.046, 0.054, 0.056, 0, 0, 0.8],
      [0.007, 0.05, 0.058, 0.06],
      [0.021, 0.05, 0.058, 0.06],
      [0.024, 0.046, 0.054, 0.056, 0, 0, 0.8],
    ],
    n,
    strapping,
    HIDE,
  )
  const [, z, w] = trace(last, 0.66)
  for (const side of [-1, 1])
    b.ball(bend(s, 0.66) + side * (w + 0.011), -0.062, z, 0.005, 0.006, 0.006, bronze, METAL, 6)
}

export function footwear(b, v, s) {
  const { feet, sock, shoe } = v.wear
  const n = level(v, 16, 12, 7, 5),
    count = level(v, 15, 11, 5, 4)
  const g = 0.94 + 0.06 * v.figure.li
  b.place(
    0,
    0,
    0,
    0,
    () => {
      if (feet === 'shinobi') return shinobi(b, v, s, n, count)
      if (feet === 'boots') {
        const leather = shoe
        outsole(b, v, s, -0.094, -0.081, 0.009, tint(leather, 0.4), tint(leather, 0.5))
        instep(b, v, s, n, count, -0.082, 0.008, 1, (t, u) => tint(leather, 0.9 + 0.12 * cos(u * TAU)), HIDE)
        barrel(
          b,
          [
            [-0.05, 0.044, 0.062, 0.058, 0, -0.004, 0.94],
            [-0.02, 0.045, 0.054, 0.054, 0, 0, 1],
            [0.02, 0.045, 0.053, 0.053],
            [0.071, 0.05, 0.057, 0.06],
            [0.081, 0.051, 0.058, 0.061, 0, 0, 1.12],
            [0.079, 0.044, 0.051, 0.053, 0, 0, 0.5],
          ].filter((_, j) => v.mid || j % 2 === 0),
          n,
          leather,
          HIDE,
        )
        if (v.mid) {
          barrel(
            b,
            [
              [0.036, 0.05, 0.058, 0.06, 0, 0, 0.8],
              [0.041, 0.054, 0.062, 0.064],
              [0.056, 0.055, 0.063, 0.065],
              [0.061, 0.051, 0.059, 0.061, 0, 0, 0.8],
            ],
            n,
            tint(leather, 0.72),
            HIDE,
          )
          b.box(s * 0.055, 0.048, -0.006, 0.006, 0.02, 0.022, 0xb98a4c, 0.002, 1)
        }
        // Stitched toe cap.
        if (v.hi) {
          const cap = along(9, (t) => {
            const a = (t - 0.5) * 2.5,
              [, z, w, h] = trace(last, 0.73)
            return V(bend(s, 0.73) + (w + 0.0095) * sin(a), -0.082 + (h + 0.0095) * cos(a) ** 0.86, z)
          })
          b.pipe(cap, 0.0016, tint(leather, 0.55), HIDE, 5)
        }
        return
      }
      const cloth = feet === 'tabi'
      const color = cloth ? sock : v.skin,
        mat = cloth ? CLOTH : SKIN
      const sole = cloth ? 0x6b4a2f : 0xb58a51
      outsole(b, v, s, -0.094, -0.079, 0.007, shoe, tint(sole, 0.62))
      if (v.hi) {
        // Plaited rush around the edge.
        const rim = along(37, (t) => {
          const f = t < 0.5 ? 2 * t : 2 - 2 * t,
            side = t < 0.5 ? 1 : -1,
            [, z, w] = trace(last, f)
          return V(bend(s, f) + side * (w + 0.007), -0.081, z + (f === 0 ? 0.007 : f === 1 ? -0.007 : 0))
        })
        b.pipe(rim, 0.0034, tint(shoe, 1.15), HIDE, 5)
      }
      instep(b, v, s, n, count, -0.078, 0, cloth ? 0.97 : 0.84, (t, u) => tint(color, 0.93 + 0.08 * cos(u * TAU)), mat)
      if (!cloth && v.mid) toes(b, v, s, -0.078, v.skin)
      barrel(
        b,
        [
          [-0.058, 0.034, 0.05, 0.05, 0, -0.004, 0.96],
          [-0.03, 0.037, 0.045, 0.047, 0, -0.001],
          [-0.006, 0.038, 0.042, 0.044, 0, 0, 1.02],
          [0.03, 0.035, 0.04, 0.043],
        ],
        n,
        color,
        mat,
      )
      if (cloth && v.mid) {
        // The split between the big toe and the others.
        const [, z0] = trace(last, 0.7)
        b.pipe(
          [V(-s * 0.018, -0.041, z0), V(-s * 0.021, -0.053, -0.142), V(-s * 0.021, -0.071, -0.172)],
          [0.001, 0.0032, 0.0036],
          tint(sock, 0.42),
          CLOTH,
          5,
        )
      }
      if (!v.mid) return
      // Two straps meet at the toe post and run back under the ankle.
      const strap = tint(v.obi, 0.6)
      for (const side of [-1, 1]) {
        const over = (f, a, lift) => {
          const [, z, w, h] = trace(last, f)
          return V(bend(s, f) + (w + lift) * sin(a), -0.078 + (h + lift) * max(0, cos(a)) ** 0.86, z)
        }
        const path = [
          V(-s * 0.019, -0.062, -0.139),
          over(0.7, -s * 0.32 + side * 0.25, 0.004),
          over(0.58, -s * 0.1 + side * 0.72, 0.004),
          over(0.46, side * 1.12, 0.004),
          over(0.39, side * 1.5, 0.002),
        ]
        b.pipe(path, [0.004, 0.0058, 0.0066, 0.006, 0.005], strap, CLOTH, level(v, 8, 6, 4, 3))
      }
      if (feet === 'waraji') {
        // Travelling sandals are laced around the ankle.
        for (const y of [-0.016, 0.002])
          b.pipe(
            along(level(v, 17, 13, 8, 5), (t) => {
              const a = t * TAU
              return V(0.042 * sin(a), y + 0.009 * cos(a) * (y < 0 ? 1 : -1), 0.049 * cos(a))
            }),
            0.0048,
            strap,
            CLOTH,
            level(v, 6, 5, 4, 3),
          )
        b.ball(0, -0.003, -0.053, 0.011, 0.008, 0.008, strap, CLOTH, level(v, 8, 6, 5, 4))
      }
    },
    [g, 1, g],
  )
}

// A bare arm from the shoulder cap to the wrist. Heights count down from
// each joint, exactly like the sleeves that cover it.
const muscle = [
  [-0.04, 0.001, 0.001, 0.001, 0, 0],
  [-0.036, 0.02, 0.023, 0.023, 0, 0],
  [-0.02, 0.041, 0.045, 0.044, 0, 0],
  [0.012, 0.052, 0.055, 0.053, 0, 0],
  [0.06, 0.051, 0.053, 0.052, 0, 0],
  [0.11, 0.044, 0.048, 0.047, 0, -0.001],
  [0.17, 0.042, 0.049, 0.046, 0, -0.002],
  [0.23, 0.038, 0.043, 0.041, 0, -0.001],
  [0.301, 0.037, 0.039, 0.04, 0, 0],
  [0.35, 0.041, 0.043, 0.041, 0, 0],
  [0.4, 0.039, 0.041, 0.038, 0, 0],
  [0.47, 0.031, 0.036, 0.033, 0, 0],
  [0.53, 0.024, 0.031, 0.029, 0, 0],
  [0.575, 0.023, 0.03, 0.029, 0, 0],
]
const elbow = 0.301
// The cap of the shoulder leans in towards the neck.
const seat = (h, s) => -s * 0.024 * smooth((0.05 - h) / 0.09)
// More rings where the shoulder closes than along the straight sleeve.
const spread = (t, lower) => (lower ? t : t ** 1.35)
export function bareArm(b, v, s, from, to, lower, grow = 0, color = v.skin, mat = SKIN) {
  const g = mix(1, v.figure.li, 0.9),
    n = level(v, 18, 13, 8, 5),
    origin = lower ? elbow : 0
  const rows = along(level(v, 12, 9, 5, lower ? 3 : 4), (t) => {
    const h = mix(from, to, spread(t, lower || from > 0)),
      [, w, front, back, dx, dz] = trace(muscle, h)
    return [origin - h, w * g + grow, front * g + grow, back * g + grow, dx + seat(h, s), dz]
  }).reverse()
  barrel(b, rows, n, color, mat)
}

// Sleeve rings: distance from the shoulder, half width, depth at the front
// and at the back. The upper and lower halves meet at the elbow.
const sleeves = {
  straight: [
    [-0.042, 0.001, 0.001, 0.001],
    [-0.038, 0.022, 0.026, 0.026],
    [-0.021, 0.046, 0.051, 0.051],
    [0.012, 0.06, 0.064, 0.063],
    [0.08, 0.062, 0.066, 0.066],
    [0.16, 0.06, 0.064, 0.065],
    [0.24, 0.059, 0.063, 0.064],
    [0.301, 0.059, 0.062, 0.064],
    [0.36, 0.059, 0.06, 0.066],
    [0.43, 0.058, 0.058, 0.067],
    [0.52, 0.057, 0.057, 0.067],
  ],
  fitted: [
    [-0.042, 0.001, 0.001, 0.001],
    [-0.038, 0.021, 0.024, 0.024],
    [-0.021, 0.043, 0.048, 0.047],
    [0.012, 0.055, 0.058, 0.057],
    [0.08, 0.055, 0.058, 0.057],
    [0.16, 0.049, 0.055, 0.053],
    [0.24, 0.045, 0.05, 0.049],
    [0.301, 0.045, 0.047, 0.048],
    [0.36, 0.047, 0.049, 0.048],
    [0.43, 0.042, 0.045, 0.042],
    [0.5, 0.035, 0.04, 0.037],
    [0.55, 0.031, 0.037, 0.035],
  ],
  wide: [
    [-0.042, 0.001, 0.001, 0.001],
    [-0.038, 0.022, 0.026, 0.026],
    [-0.021, 0.047, 0.052, 0.052],
    [0.012, 0.061, 0.066, 0.066],
    [0.08, 0.065, 0.071, 0.075],
    [0.16, 0.064, 0.071, 0.084],
    [0.24, 0.064, 0.071, 0.094],
    [0.301, 0.064, 0.07, 0.101],
    [0.36, 0.063, 0.069, 0.123],
    [0.42, 0.063, 0.068, 0.152],
    [0.47, 0.063, 0.068, 0.17],
    [0.5, 0.063, 0.068, 0.172],
  ],
}
export function sleeve(b, v, s, kind, lower, end, color, trim) {
  const table = sleeves[kind] ?? sleeves.straight,
    n = level(v, 24, 16, 9, 6),
    origin = lower ? elbow : 0
  const from = lower ? elbow : -0.042,
    to = lower ? end : min(end, elbow)
  const g = mix(1, v.figure.li, 0.72)
  const count = level(v, lower ? 11 : 15, lower ? 8 : 10, lower ? 4 : 6, lower ? 3 : 4)
  const phase = v.id * 0.7 + s
  const ring = (h, i, lift = 0) => {
    const a = (i * TAU) / n,
      [, w, front, back] = trace(table, min(h, table.at(-1)[0])),
      z = cos(a)
    // Two creases inside the elbow and one below the shoulder seam.
    const bent = hump((h - elbow + 0.036 - 0.016 * z) / 0.012) + hump((h - elbow - 0.036 + 0.016 * z) / 0.012)
    let q =
      lift +
      (v.mid
        ? 0.0044 * bent * max(0, 0.35 - z) +
          0.003 * hump((h - 0.09 - 0.035 * sin(a) * s) / 0.016) +
          0.0016 * sin(4 * a + 11 * h + phase) * smooth(h / 0.1)
        : 0)
    // A hanging sleeve is flat, with its weight in the lower corner.
    const bag = kind === 'wide' ? smooth((h - 0.24) / 0.2) * max(0, z) : 0
    const p = V(
      (w * g + q) * sin(a) * (1 - 0.42 * bag) + (lower ? 0 : seat(h, s)),
      origin - h,
      ((z > 0 ? back : front) * g + q) * (z > 0 && bag ? z ** (1 - 0.35 * bag) : z),
    )
    p.shade = 1 + 11 * (q - lift) - 0.08 * max(0, -s * sin(a)) - 0.145 * hump((h - end) / 0.027)
    return p
  }
  const rows = along(count, (t) => array(n, (i) => ring(mix(from, to, spread(t, lower)), i))).reverse()
  b.skin(rows, (i, j) => tint(color, rows[j][i].shade), CLOTH)
  // Fold marks lie on the facets, not on the ideal curve above them.
  const surface = (a, y, lift) => {
    const k = (a * n) / TAU,
      i = Math.floor(k)
    return ring(origin - y, i, lift).lerp(ring(origin - y, i + 1, lift), k - i)
  }
  const limit = to - 0.02
  for (const [a0, h0, a1, h1, w, bow] of lower
    ? [
        [2.3, 0.318, 3.5, 0.332, 0.004, -0.08],
        [2.7, 0.35, 3.7, 0.362, 0.0036, -0.06],
        [1.3, 0.4, 2.3, 0.43, 0.0036, 0.05],
        [0.5, 0.36, 0.1, 0.45, 0.004, 0],
      ]
    : [
        [2.5, 0.27, 3.9, 0.288, 0.0042, 0.08],
        [2.3, 0.236, 3.3, 0.256, 0.0036, 0.08],
        [-1.9, 0.06, -2.7, 0.12, 0.0044, 0.08],
        [-1.7, 0.085, -2.2, 0.165, 0.0036, 0.05],
        [-1.3, 0.07, -0.5, 0.14, 0.0042, -0.08],
        [0.9, 0.17, 0.3, 0.24, 0.0036, 0],
      ])
    if (max(h0, h1) < limit)
      crease(
        b,
        v,
        surface,
        [a0 * s, origin - h0],
        [a1 * s, origin - h1],
        w,
        tint(color, 0.68),
        bow * s,
      )
  if (lower || end < elbow) {
    // A turned cuff shows the lining and a real opening.
    const edge = [
      [to - 0.024, 0.001, 0.9],
      [to - 0.021, 0.0045, 1],
      [to + 0.001, 0.0045, 1],
      [to + 0.003, 0.001, 0.86],
      [to - 0.002, -0.006, 0.6],
      [max(to - 0.05, -0.012), -0.016, 0.34],
    ].filter((_, j) => v.hi || v.host || (v.mid && j !== 1 && j !== 3))
    if (!edge.length) return
    const cuff = edge.map(([h, lift]) => array(n, (i) => ring(h, i, lift))).reverse()
    b.skin(
      cuff,
      (i, j) => {
        const k = edge.length - 1 - j
        return tint(k > edge.length - 3 ? v.lining : trim, edge[k][2])
      },
      CLOTH,
    )
  }
}

// Hands hang from the wrist along -Y with the thumb leading. The knuckles
// and the ball of the thumb belong to the same surface as the palm.
export function hand(b, v, s, holds) {
  const { skin } = v,
    g = 0.93 + 0.09 * v.figure.li,
    fine = v.hi || v.host
  const n = level(v, 16, 12, 6, 5)
  b.place(
    0,
    0,
    0,
    0,
    () => {
      const palm = [
        [0.028, 0.021, 0.026, 0.026, 0],
        [0.004, 0.02, 0.028, 0.026, 0],
        [-0.014, 0.02, 0.032, 0.028, 0.15],
        [-0.034, 0.019, 0.037, 0.034, 0.55],
        [-0.054, 0.0175, 0.039, 0.039, 0.6],
        [-0.073, 0.0155, 0.039, 0.041, 0.2],
        [-0.086, 0.012, 0.035, 0.038, 0],
        [-0.093, 0.004, 0.024, 0.028, 0],
      ].reverse()
      const rows = palm.map(([y, w, front, back, ball]) =>
        array(n, (i) => {
          const a = (i * TAU) / n,
            x = sin(a),
            z = cos(a)
          const mount = 0.011 * ball * max(0, -s * x) * max(0, 0.45 - z)
          return V(w * x - s * mount, y, (z > 0 ? back : front) * z)
        }),
      )
      b.skin(rows, (i, j) => tint(skin, j < 2 ? 0.94 : 1), SKIN)
      if (!v.mid) {
        b.ball(0, -0.115, 0, 0.018, 0.042, 0.036, skin, SKIN, 6)
        return
      }
      const first = b.p.length
      for (let i = 0; i < 4; i++) {
        const z = (i - 1.5) * 0.0195,
          size = [0.069, 0.077, 0.071, 0.056][i],
          r = [0.0104, 0.0106, 0.0101, 0.0089][i]
        const curl = holds ? 1.64 : 0.3 + 0.13 * i
        const pts = [V(0.002 * s, -0.07, z * 0.96), V(0.003 * s, -0.084 + 0.0016 * (i - 1) ** 2, z)]
        for (let j = 0; j < 3; j++) {
          const t = curl * [0.25, 0.8, 1.5][j],
            d = size * [0.42, 0.33, 0.25][j]
          pts.push(pts.at(-1).clone().add(V(-s * d * sin(t), -d * cos(t), d * (i - 1.5) * 0.05)))
        }
        const tip = pts.at(-1).clone().sub(pts.at(-2)).normalize()
        pts.push(pts.at(-1).clone().addScaledVector(tip, r * 0.62))
        b.pipe(
          pts,
          [0.98, 1.06, 0.94, 0.9, 0.78, 0.2].map((k) => k * r),
          (k, j) => tint(skin, j === 1 ? 0.95 : j > 3 ? 1.03 : 1),
          SKIN,
          level(v, 9, 7, 5, 4),
        )
        if (v.hi && !holds) {
          const nail = pts[4].clone().lerp(pts[3], 0.18),
            t = curl * 1.5
          b.place(nail.x + s * r * 0.72 * cos(t), nail.y - r * 0.72 * sin(t), nail.z, [0, 0, -s * t], () =>
            b.ball(0, 0, 0, 0.0014, 0.0058, 0.0046, tint(skin, 1.12), SKIN, 6),
          )
        }
      }
      b.digits ??= []
      b.digits.push({ first, end: b.p.length, s, holds })
      const thumb = [
        V(-s * 0.003, -0.02, -0.018),
        V(-s * 0.013, -0.043, -0.035),
        V(-s * 0.02, -0.065, -0.044),
        V(-s * 0.028, -0.086, holds ? -0.03 : -0.045),
        V(-s * 0.031, -0.094, holds ? -0.024 : -0.043),
      ]
      b.pipe(thumb, [0.014, 0.0145, 0.0118, 0.0098, 0.003], skin, SKIN, level(v, 10, 8, 5, 4))
    },
    [g, 1, g],
  )
}
// Cotton guards for people who carry, forge or patrol.
export function bracer(b, v, color) {
  const g = mix(1, v.figure.li, 0.9),
    n = level(v, 20, 14, 9, 6),
    turns = 5,
    count = v.hi ? 21 : v.host ? 15 : v.mid ? 6 : 3
  const loose = v.wear.sleeve === 'fitted' ? 0.009 : 0.005
  const rows = along(count, (t) => {
    const h = mix(0.415, 0.548, t),
      [, w, front, back] = trace(muscle, h)
    return array(n, (i) => {
      const a = (i * TAU) / n,
        turn = (t * turns + (0.5 * i) / n) % 1,
        q = loose + 0.0032 * turn
      const z = cos(a)
      const p = V((w * g + q) * sin(a), elbow - h, ((z > 0 ? back : front) * g + q) * z)
      p.shade = 0.76 + 0.28 * smooth(turn * 1.6)
      return p
    })
  }).reverse()
  b.skin(rows, (i, j) => tint(color, rows[j][i].shade), CLOTH)
}

// Bind one piece of a limb to its joint. The cross-sections already share an
// outline at the knee and the elbow, so only the bend itself is recorded.
export const jointed = (part, draw) => (b, v, side) => {
  const first = b.p.length,
    { p } = b
  draw(b, v, side)
  shapeLayers(b, first, part, side)
  const knee = part === 'leg' || part === 'shin',
    lower = part === 'forearm' || part === 'shin'
  const length = knee ? (v.playable ? 0.426 : 0.423) : v.playable ? 0.304 : 0.301
  const stretch = !v.playable || knee ? 1 : lower ? 0.267 / 0.256 : 0.304 / 0.301
  let last
  for (let i = first; i < p.length; i += 3) {
    const h = -p[i + 1] * stretch
    p[i + 1] = -h
    const near = lower ? h : length - h
    const u = clamp(0.5 - near / (knee ? 0.17 : 0.15))
    const weight = Math.round(32 * u * u * (3 - 2 * u)) / 32
    if (!weight) continue
    if (last && last.weight === weight && last.end === i) last.end = i + 3
    else (b.flexRings ??= []).push((last = { first: i, end: i + 3, side, knee, lower, weight }))
  }
}

// A skirt hangs from the belt, follows both thighs and turns around the knees
// with the legs inside it. Between them the cloth stays taut. The result is
// expressed in the space of `frame`, or in that of the whole body.
export function hanging(rig, frame) {
  const inverse = frame?.matrixWorld.clone().invert()
  const pose = (node) => (inverse ? inverse.clone().multiply(node.matrixWorld) : node.matrixWorld).elements
  const base = pose(rig.base)
  const limbs = rig.sides.map(({ leg, shin }) => {
    const half = shin.rotation.x / 2
    return { m: pose(leg), at: leg.position, joint: shin.position.y, sine: sin(half), cosine: cos(half), p: [], n: [] }
  })
  function follow({ m, at, joint, sine, cosine, p, n }, knee, x, y, z, nx, ny, nz) {
    x -= at.x
    y -= at.y
    if (knee) {
      // Blend the half angle: a straight mix would cut through a folded knee.
      const a = knee * sine,
        b = 1 - knee + knee * cosine,
        d = a * a + b * b
      const c = (b * b - a * a) / d,
        s = (2 * a * b) / d,
        h = y - joint,
        ty = ny
      y = joint + h * c - z * s
      z = h * s + z * c
      ny = ty * c - nz * s
      nz = ty * s + nz * c
    }
    for (let k = 0; k < 3; k++) {
      p[k] = m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k]
      n[k] = m[k] * nx + m[4 + k] * ny + m[8 + k] * nz
    }
  }
  const [l, r] = limbs
  return (rest, normals, i, p, n) => {
    const x = rest[i],
      y = rest[i + 1],
      z = rest[i + 2]
    const loose = smooth((0.05 - y) / 0.15),
      knee = smooth((-y - 0.33) / 0.18),
      side = smooth(0.5 + 4 * x)
    for (const limb of limbs) follow(limb, knee, x, y, z, normals[i], normals[i + 1], normals[i + 2])
    let gap = 0
    for (let k = 0; k < 3; k++) gap += (r.p[k] - l.p[k]) * base[8 + k]
    const taut = abs(gap) * 2.4 * side * (1 - side) * clamp(z * 14, -1, 1)
    for (let k = 0; k < 3; k++) {
      p[i + k] = mix(p[i + k], mix(l.p[k], r.p[k], side) + taut * base[8 + k], loose)
      n[i + k] = mix(n[i + k], mix(l.n[k], r.n[k], side), loose)
    }
  }
}
