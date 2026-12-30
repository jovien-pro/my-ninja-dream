import { V, PI, TAU, sin, cos, clamp, array, tint, mix, CLOTH, METAL } from './geo.js'

const { abs } = Math
const HIDE = 23
const sides = [-1, 1]
const edge = 0x251d25
const cord = 0xcda674
const path = (count, at) => array(count, (i) => at(i / (count - 1), i))

// Each plate has a rolled lip, a dark binding on the reverse, and a
// bevel near both edges. u travels around the body, t rises from the lip.
function plate(b, v, point, top, n = 17, thickness = 0.009) {
  n = v.hi ? n : v.mid ? Math.ceil(n * 0.64) : Math.max(5, Math.round(n * 0.35))
  const levels = v.hi
    ? [
        [0, 0.54],
        [0.035, 0.74],
        [0.087, 1.15],
        [0.19, 1.04],
        [0.52, 0.98],
        [0.85, 0.94],
        [0.976, 0.84],
        [1, 0.64],
      ]
    : v.mid
      ? [
          [0, 0.62],
          [0.09, 1.14],
          [0.5, 1],
          [1, 0.78],
        ]
      : [
          [0, 0.54],
          [0.25, 1.16],
          [1, 0.68],
        ]
  const face = (u, t, lift = 0) => {
    const a = abs(u),
      c = clamp((a - 0.83) / 0.17)
    const cut = 0.049 * c * c * (1 - 2 * t)
    const bevel = 0.0032 * clamp((0.08 - t) / 0.08) + 0.002 * clamp((t - 0.97) / 0.03) + 0.002 * c * c
    return point(u, t + cut, lift - bevel + 0.006 * (1 - a * a) * (1 - t))
  }
  const rings = levels.map(([t]) => path(n, (f) => face(2 * f - 1, t)))
  b.skin(
    rings,
    (i, j) => tint(top, levels[j][1] * (1 - 0.155 * ((2 * i) / (n - 1) - 1) ** 4)),
    HIDE,
    true,
    false,
  )
  if (!v.mid) {
    // At range keep the visible lower lip. The rest of the liner stays hidden.
    const bottom = path(n, (f) => face(2 * f - 1, 0, -thickness))
    b.skin([bottom, rings[0]], tint(top, 0.42), HIDE, true, false)
    return face
  }
  const bottom = rings[0],
    rim = rings.at(-1)
  const outline = [
    ...bottom,
    ...rings.slice(1).map((row) => row.at(-1)),
    ...rim.slice(0, -1).reverse(),
    ...rings
      .slice(1, -1)
      .reverse()
      .map((row) => row[0]),
  ]
  const back = levels.map(([t]) => path(n, (f) => face(2 * f - 1, t, -thickness)))
  const border = [
    ...back[0],
    ...back.slice(1).map((row) => row.at(-1)),
    ...back.at(-1).slice(0, -1).reverse(),
    ...back
      .slice(1, -1)
      .reverse()
      .map((row) => row[0]),
  ]
  b.skin([border, outline], tint(top, 0.4), HIDE, false, true)
  b.skin(
    [
      back[0].slice().reverse(),
      back[Math.floor(back.length / 2)].slice().reverse(),
      back.at(-1).slice().reverse(),
    ],
    tint(top, 0.39),
    HIDE,
    true,
    false,
  )
  b.pipe(bottom, 0.0041, edge, HIDE, 5)
  if (v.hi) {
    b.pipe(rings[2], 0.0021, tint(top, 1.34), HIDE, 4)
    for (const i of [0, n - 1])
      b.pipe(
        rings.map((row) => row[i]),
        0.0024,
        tint(top, 0.55),
        HIDE,
        4,
      )
  }
  return face
}
function tack(b, v, p, r = 0.0065) {
  if (!v.mid) return
  b.ball(p.x, p.y, p.z, r, r, r, 0x453132, HIDE, v.hi ? 7 : 5)
  if (v.hi) b.ball(p.x, p.y + 0.0018, p.z, r * 0.94, r * 0.82, r * 0.95, 0xb38a5b, METAL, 6)
}
// The lacing passes through a pair of holes in adjacent plates. The
// strands rise clear of the overlapping edge and fall back into the hole.
function ties(b, v, last, current, us) {
  if (!v.mid) return
  for (const u of us) {
    const lower = last(u, 0.715, 0.002),
      upper = current(u, 0.197, 0.002)
    tack(b, v, lower, 0.007)
    tack(b, v, upper, 0.007)
    const elbow = current(u, 0, 0.009)
    b.pipe(
      [lower, elbow.clone().lerp(lower, 0.42), elbow, elbow.clone().lerp(upper, 0.66), upper],
      v.hi ? 0.0061 : 0.0055,
      v.character === 'madara' ? cord : tint(v.obi, 1.26),
      CLOTH,
      6,
    )
    if (v.hi) {
      const cross = current(u, 0.032, 0.009)
      b.pipe(
        [current(u - 0.043, 0.051, 0.003), cross, current(u + 0.043, 0.074, 0.003)],
        0.0026,
        tint(cord, 0.55),
        CLOTH,
        5,
      )
    }
  }
}

function hanger(b, v, s) {
  const outer = v.character === 'tobirama' ? v.top : v.obi
  const red = v.character === 'madara'
  const p = (u, t, h = 0) => {
    const a = -0.21 + t * (PI + 0.38)
    const x = s * (v.shoulder * (0.523 + 0.21 * sin(a)) + u * 0.023)
    return V(x, 0.453 + (0.122 + h) * sin(a) + u * 0.005, -(0.153 - 0.026 * sin(a) + h) * cos(a))
  }
  const rails = path(v.hi ? 25 : 10, (t) => path(5, (f) => p(s * (1 - 2 * f), t, 0.0025 * sin(PI * f))))
  b.skin(rails, outer, HIDE, true, false)
  for (const side of sides)
    b.pipe(
      rails.map((row) => row[side < 0 ? 0 : 4]),
      0.003,
      tint(outer, 0.51),
      HIDE,
      5,
    )
  if (!v.mid) return
  const stripe = path(24, (t) => p(0, t, 0.004))
  b.pipe(stripe, 0.0056, red ? 0xaf7758 : tint(v.top, 1.31), CLOTH, 6)
  for (let t of [0.032, 0.965]) {
    const q = p(0, t, 0.008)
    b.ball(q.x, q.y, q.z, 0.022, 0.021, 0.006, edge, HIDE, 10)
    b.ball(q.x, q.y, q.z, 0.014, 0.014, 0.008, 0xb09264, METAL, 10)
  }
}

function cuirass(b, v) {
  const senju = v.character === 'hashirama'
  const tobirama = v.character === 'tobirama'
  const w = v.waist,
    h = v.shoulder
  // The Sengoku chest swells at the sternum and cuts sharply inwards
  // below the ribs. This contour deliberately ignores the tunic folds.
  function shape(y, front) {
    const chest = Math.exp(-(((y - 0.376) / 0.129) ** 2))
    const belly = clamp((0.165 - y) / 0.086)
    const breadth = mix(w + 0.021, h + 0.018, chest) + 0.016 * belly
    const depth = (front ? 0.141 : 0.135) + (front ? 0.031 : 0.019) * chest + 0.01 * belly
    return [breadth, depth]
  }
  const stack = senju
    ? [
        [0.052, 0.133],
        [0.116, 0.366],
        [0.352, 0.464],
      ]
    : tobirama
      ? [
          [0.055, 0.128],
          [0.112, 0.384],
          [0.361, 0.463],
        ]
      : [
          [0.056, 0.144],
          [0.124, 0.225],
          [0.204, 0.313],
          [0.291, 0.383],
          [0.36, 0.462],
        ]
  for (const f of [1, -1]) {
    let below
    for (const [j, [lo, hi]] of stack.entries()) {
      const cap = j === stack.length - 1
      const now = plate(
        b,
        v,
        (u, t, d) => {
          const retreat = clamp((lo + (hi - lo) * t - 0.32) * 9)
          const a = u * (1.55 - 0.48 * retreat)
          const sn = sin(a),
            cs = cos(a)
          let y = mix(lo, hi, t) - 0.013 * cs * cs
          y += 0.014 * sn * sn * (cap ? 1 : 0) + 0.005 * cs * cs * (1 - t)
          const [width, depth] = shape(y, f > 0)
          const r = d + 0.014 * (1 - t) + 0.003 * sin(PI * t)
          const x = -f * sn * (width + r) * (1 + 0.188 * cs * cs)
          const z = -f * cs * (depth + r) * (1 + 0.224 * sn * sn) - f * 0.008 * (1 - abs(u)) * sin(PI * t)
          return V(x, y, z)
        },
        j === 0 ? tint(v.top, 0.77) : v.top,
        27,
      )
      if (below) {
        const loops = j === 1 && senju ? [-0.71, 0.71] : [-0.375, 0.375]
        ties(b, v, below, now, loops)
        if (v.character === 'madara') ties(b, v, below, now, [-0.51, 0.51])
      }
      for (const s of sides) tack(b, v, now(0.861 * s, 0.21, 0.001), 0.0046)
      below = now
    }
    for (const s of sides) {
      const rail = path(9, (t) => below(s * 0.831, t, 0.001))
      if (v.mid) b.pipe(rail, 0.0025, v.obi, HIDE, 5)
    }
  }
  // Slim wrap at the joint with the suspended tassets.
  b.lathe(
    0,
    0.039,
    0,
    [
      [-0.024, w + 0.041, 0.151],
      [-0.018, w + 0.047, 0.158],
      [0.012, w + 0.045, 0.157],
      [0.021, w + 0.038, 0.154],
    ],
    (i, j) => tint(v.obi, j === 1 ? 1.17 : 0.66),
    HIDE,
    v.hi ? 48 : 18,
  )
  for (const s of sides) hanger(b, v, s)
}

function tassets(b, v) {
  const blue = v.character === 'tobirama',
    madara = v.character === 'madara'
  const count = madara ? 4 : 3
  const length = madara ? 0.358 : blue ? 0.339 : 0.316
  for (const s of blue ? [1] : sides) {
    let prev
    for (let i = 0; i < count; i++) {
      const now = plate(
        b,
        v,
        (u, t, d) => {
          const a = (count - 1 - i + (1 - t) * 1.147) / count
          const rise = 0.032 * (u * u - 0.48)
          const y = 0.051 - length * a + rise * 0.45 + 0.042 * a * u * (blue ? 0 : s)
          const r = d + 0.011 * (1 - t) + 0.006 * sin(t * PI)
          if (blue) return V(-u * (0.128 - 0.057 * a), y, -0.153 - 0.064 * a - r + 0.045 * u * u)
          // The outer ridge follows the thigh instead of creating a
          // circular skirt. Higher lames progressively cover lower ones.
          const x = 0.215 + 0.094 * a - 0.069 * u * u + r
          const z = -s * u * (0.13 + 0.041 * a) + 0.019 * a
          return V(s * x, y, z)
        },
        v.top,
        15,
      )
      if (prev) ties(b, v, prev, now, [-0.69, 0.69])
      else for (const f of sides) tack(b, v, now(0.68 * f, 0.24, 0.001))
      prev = now
    }
  }
}
export function armour(b, v) {
  if (v.character !== 'han') cuirass(b, v)
  tassets(b, v)
}

export function shoulderPlates(b, v, s) {
  const blue = v.character === 'tobirama',
    madara = v.character === 'madara'
  const n = blue ? 2 : madara ? 4 : 3
  const length = madara ? 0.284 : blue ? 0.18 : 0.23
  let below
  for (let j = 0; j < n; j++) {
    const now = plate(
      b,
      v,
      (u, t, r) => {
        const f = (n - 1 - j + 1.25 * (1 - t)) / n,
          a = f * PI * 0.52
        const lift = 0.009 * (1 - t) + r
        const x = 0.015 + (0.118 + lift) * sin(a) - 0.039 * u * u * sin(a)
        const y = 0.094 - length * (0.14 * f + 0.86 * (1 - cos(a))) + lift * cos(a) - 0.026 * u * u
        const z = -u * s * (0.093 + 0.027 * f)
        return V(s * x, y, z)
      },
      v.top,
      13,
    )
    if (below) ties(b, v, below, now, [-0.66, 0.66])
    else for (const f of sides) tack(b, v, now(f * 0.63, 0.25, 0.001))
    below = now
  }
  if (v.mid)
    b.pipe(
      path(15, (f) => below(2 * f - 1, 0.88, 0.004)),
      0.0052,
      v.obi,
      HIDE,
      6,
    )
}
