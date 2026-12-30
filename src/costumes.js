import { fitJacket } from './jacketVolume.js'
import { fabricTension } from './drapery.js'
import { teamOutfit, teamArm } from './teamCloth.js'
import { outerLayers, sleeveInsignia } from './townsfolk.js'
import { V, clamp, sin, cos, PI, TAU, array, tint, mix, CLOTH, METAL } from './geo.js'

const skinMat = 22,
  leather = 23,
  bronze = 0xac7941,
  brass = 0xd2a96e,
  ivory = 0xe6cc9c,
  ink = 0x171929,
  hide = 0x4b3329
const sides = [-1, 1],
  { abs, max, min } = Math
const sq = (x) => x * x,
  smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const size = (v, hi, mid, far) => (v.hi ? hi : v.mid ? mid : far)
const line = (n, f) => array(n, (i) => f(i / (n - 1), i))
const soft = (x) => 1 / (1 + x * x)
function thread(b, path, r, c, m = CLOTH, segments = 5) {
  b.pipe(path, r, c, m, segments)
}
function strip(b, rows, col, m = CLOTH) {
  b.skin(rows, col, m, true, false)
}
function band(b, y, r, h, c, n, m = CLOTH) {
  b.lathe(
    0,
    y - h * 0.5,
    0,
    [
      [0, r],
      [h, r],
    ],
    c,
    m,
    n,
  )
}
function stud(b, x, y, z, r, c = brass) {
  b.ball(x, y, z, r, r, 0.56 * r, c, METAL, 6)
}
// The cross sections are shared by the cloth, its bias tape and the seams.
// The fronts are slightly squared, with a separate allowance for each hip.
function tailoring(v) {
  const { id, ninja, waist, shoulder, slim, k } = v
  const hemBias = v.resident ? 0 : [0.002, -0.051, -0.019, 0.023][v.cut ?? 0]
  const hem = ninja
    ? -0.017
    : [0, -0.168, -0.077, -0.192, 0, -0.14, -0.098, -0.224, 0, -0.124][k] - 0.012 * sin(id * 3.2) + hemBias
  const w = waist - (slim ? 0.015 : 0.017) + 0.006 * cos(id * 1.41),
    h = shoulder
  const hip = ninja ? 0.167 : slim ? 0.193 : 0.194,
    loose = k === 3 || k === 1 || k === 7
  const gather = ninja ? 0.009 : 0.019
  const flared = ninja ? 0.15 : hip + (loose ? 0.019 : 0.005) - 0.26 * hemBias
  const shape = [
    [hem, flared, loose ? 0.159 : 0.149, 0.003, 0.6],
    [hem + 0.005, flared + 0.003, loose ? 0.163 : 0.153, 0.003, 1.08],
    [hem + 0.018, flared, loose ? 0.159 : 0.151, 0.003, 0.91],
    [0.012, hip, 0.146, 0.004, 0.94],
    [0.037, hip - 0.008, 0.134, 0.003, 0.71],
    [0.073, w + 0.012, 0.108, 0.002, 0.83],
    [0.127, w, 0.103, 0.001, 0.79],
    [0.151, w + 0.005, 0.109, 0, 0.68],
    [0.165, w + 0.011, 0.115, -0.001, 0.96],
    [0.18, w + gather, 0.117, 0, 1.05],
    [0.19, w + 0.008, 0.108, 0, 0.76],
    [0.201, w + gather, 0.119, 0.001, 0.92],
    [0.214, w + gather + 0.004, 0.12, 0.001, 1.03],
    [0.23, w + 0.007, 0.11, 0.001, 0.82],
    [0.254, w + 0.011, 0.112, 0, 0.94],
    [0.276, w + 0.009, 0.107, 0.002, 0.96],
    [0.301, w + 0.016, 0.111, 0.002, 0.79],
    [0.317, h - 0.024, 0.114, 0.003, 0.92],
    [0.35, h - 0.016, 0.12, -0.001, 0.94],
    [0.382, h - 0.012, slim ? 0.126 : 0.13, -0.004, 1.01],
    [0.402, h - 0.008, 0.13, -0.005, 1.03],
    [0.428, h - 0.01, 0.126, -0.002, 1],
    [0.459, h - 0.004, 0.118, 0, 0.94],
    [0.478, h + 0.008, 0.107, 0, 0.98],
    [0.502, h + 0.013, 0.092, 0.002, 1],
    [0.518, h, 0.079, 0.003, 1.03],
    [0.536, h * 0.75, 0.073, 0.001, 1.02],
    [0.552, 0.09, 0.069, 0.001, 0.91],
    [0.563, 0.072, 0.062, 0.002, 0.69],
  ]
  const phase = id * 0.931 + k * 0.104
  function at(a, y, lift = 0) {
    a = Math.atan2(sin(a), cos(a))
    let j = 1
    while (j < shape.length - 1 && shape[j][0] < y) j++
    const prev = shape[j - 1],
      next = shape[j]
    let t = clamp((y - prev[0]) / (next[0] - prev[0]))
    const field = (i) => mix(prev[i], next[i], t)
    const u = sin(a),
      z = cos(a),
      edge = u * u
    const bottom = smooth((0.065 - y) / 0.102),
      belt = soft((y - 0.094) / 0.045)
    const upper = soft((y - 0.446) / 0.14),
      middle = soft((y - 0.243) / 0.087)
    // Diagonal strain lines fan from the armpit and compress above the sash.
    const bias = 0.027 * sin(a * 2 + phase) + 0.009 * cos(a * 3 + phase)
    const fold = sin(9 * a + phase + 4.41 * y) + 0.55 * cos(14 * a - phase - 6.83 * y)
    const pleats = 0.0041 * fold + 0.0032 * sin(6 * a + phase)
    const tuck = 0.217 + 0.044 * u + 0.027 * sin(a * 3 + phase)
    const chest = 0.42 + 0.071 * edge - 0.031 * u
    let pinch = 0.006 * soft((y - tuck) / 0.013) - 0.005 * soft((y - tuck + 0.018) / 0.011)
    pinch += 0.006 * soft((y - chest) / 0.021) - 0.004 * soft((y - chest + 0.023) / 0.011)
    let q = lift + pleats * (0.63 * bottom + 0.46 * upper + 0.62 * middle) + pinch
    if (ninja) {
      // The front panels add a little loft without inflating the shoulder joint.
      q += smooth((y - 0.148) / 0.015) * (0.006 + 0.006 * z * z - 0.007 * soft((abs(a) - 0.87) / 0.088))
    }
    const tailored = fabricTension(u, z, y, phase, slim)
    const waist = soft((y - 0.24) / 0.095)
    q += 0.781 * tailored.fold - (ninja ? 0.009 : 0.013) * waist
    let x = (field(1) + q) * u * (1 + 0.095 * z * z)
    let depth = field(2) + q + tailored.anatomy + 0.011 * bottom * sq(sin(2 * a))
    let Y =
      y +
      (0.86 * middle + 0.54 * upper) *
        (bias + 0.007 * fold) *
        smooth((y - 0.14) / 0.06) *
        smooth((0.548 - y) / 0.07)
    Y += bottom * (0.014 * u + 0.013 * sin(a * 3 + phase) + 0.004 * fold) - belt * 0.009 * u
    if (ninja) {
      // Tuck the dark undershirt into the trouser waistband. The fork follows
      // the moving legs and the sides finish within each hip, under the belt.
      const fork = smooth((0.053 - y) / 0.066)
      Y -= 0.068 * fork * z ** 4
      depth -= 0.052 * fork + 0.033 * fork ** 4 * z ** 4
      x *= 1 - 0.138 * fork * edge
    }
    const p = V(x, Y, field(3) - z * depth * (1 + (0.165 + 0.15 * bottom) * edge))
    p.shade =
      field(4) *
      (1 + 0.68 * tailored.shade - 0.102 * edge + 0.055 * fold + 0.04 * sin(a * 4.12 + y * 21) + pinch * 16)
    return p
  }
  return { at, hem, w, shape }
}
function tunic(b, v, pattern) {
  const { at, shape, hem } = pattern
  const { ninja, top, pants, k, n } = v
  const base = v.hi
    ? shape
    : shape.filter((row, i) =>
        (v.mid ? [0, 2, 3, 7, 9, 13, 16, 19, 21, 23, 25, 28] : [0, 3, 7, 12, 19, 24, 28]).includes(i),
      )
  const ny = size(v, 52, 18, 9),
    rows = []
  for (let j = 0; j < base.length; j++) {
    const y = base[j][0]
    if (v.hi && j && y - base[j - 1][0] > 0.022)
      rows.push(array(ny, (i) => at((-i * TAU) / ny, 0.5 * (y + base[j - 1][0]))))
    rows.push(array(ny, (i) => at((-i * TAU) / ny, y)))
  }
  b.skin(
    rows,
    (i, j) => {
      let p = rows[j][i],
        c = ninja && p.y < 0.153 ? pants : top
      if (!v.resident && ninja && v.cut === 2 && p.y < 0.288) c = pants
      if (!v.resident && !ninja && v.cut === 1 && p.y < 0.069) c = tint(top, 0.71)
      if ((k === 3 || k === 9) && abs(p.x) < 0.087 && p.z < 0 && p.y > 0.153) c = tint(top, 0.74)
      return tint(c, p.shade * (j === 0 ? 0.68 : 0.973))
    },
    CLOTH,
  )
  b.lathe(
    0,
    0,
    0,
    [
      [0.492, 0.096, 0.073],
      [0.54, 0.076, 0.067],
      [0.567, 0.05, 0.05],
      [0.608, 0.045, 0.054],
      [0.657, 0.049, 0.051],
    ],
    (i, j) => tint(v.skin, [0.52, 0.72, 0.88, 0.71, 0.64][j]),
    skinMat,
    n,
  )
  if (!v.mid) return
  const c = ninja ? pants : top
  if (ninja) {
    if (v.hi) {
      const seam = line(16, (t) => at(0.035, 0.07 - 0.064 * t, 0.0025))
      thread(b, seam, 0.00198, tint(pants, 0.571))
      for (let s of sides)
        thread(
          b,
          line(12, (t) => at(s * (0.408 + 1.09 * t), 0.072 - 0.052 * t, 0.003)),
          0.0023,
          tint(pants, 0.58),
        )
    }
    return
  }
  const low = array(v.hi ? 41 : 15, (i) => at((i * TAU) / (v.hi ? 40 : 14), hem + 0.007, 0.002))
  thread(b, low, 0.0046, tint(c, 0.54))
  if (v.hi) {
    thread(
      b,
      line(41, (f) => at(f * TAU, hem + 0.017, 0.003)),
      0.0016,
      tint(c, 1.27),
      CLOTH,
      4,
    )
    for (const s of sides) {
      thread(
        b,
        line(16, (t) => at(s * 1.523, hem + t * (0.414 - hem), 0.003)),
        0.0023,
        tint(c, 0.63),
      )
      thread(
        b,
        line(9, (t) => at(s * (0.55 + t * 1.14), 0.45 + t * 0.058, 0.002)),
        0.0016,
        tint(top, 0.76),
      )
    }
    // The cut edge of the wrap lies over the opposite thigh.
    thread(
      b,
      line(13, (t) => at(-0.68 + 0.19 * t, hem + 0.008 + t * (0.057 - hem), 0.003)),
      0.004,
      tint(top, 0.59),
    )
  }
}
// Rounded leather gussets, folded flap, burnished reinforcement and tongue.
function parcel(b, v, w, h, d) {
  const { hi, mid } = v
  if (!mid) {
    b.box(0, 0, 0, w, h, d, hide, 0, leather)
    return
  }
  const n = hi ? 16 : 8
  const body = [
    [-0.5, 0.345, 0.33],
    [-0.471, 0.447, 0.441],
    [-0.366, 0.48, 0.518],
    [0.047, 0.489, 0.503],
    [0.34, 0.478, 0.428],
    [0.464, 0.394, 0.387],
  ]
  b.lathe(
    0,
    0,
    0,
    body.map(([y, x, z]) => [h * y, w * x, d * z]),
    (i, j) => tint(0x795338, [0.48, 0.63, 0.94, 0.79, 0.78, 0.62][j] + 0.053 * sin(i * 3.231)),
    leather,
    n,
    (p, a) => {
      p.x *= 1 + 0.34 * sq(cos(a))
      p.z *= 1 + 0.355 * sq(sin(a))
    },
  )
  const shape = [
    [0.373, -0.411],
    [0.51, -0.238],
    [0.512, 0.243],
    [0.434, 0.49],
    [0.218, 0.578],
    [0.048, 0.607],
    [-0.014, 0.615],
  ]
  const flap = shape.map(([y, z], k) =>
    line(hi ? 11 : 5, (t) => {
      let f = 2 * t - 1
      return V(w * 0.458 * f, h * (y + 0.123 * f ** 4 * (k > 4 ? 1 : 0)), d * (z - 0.085 * f ** 4))
    }),
  )
  strip(b, flap, (i, j) => tint(0x895b3e, j === 6 ? 0.54 : 0.92 + 0.065 * cos(i * 2.62 + j * 0.33)), leather)
  if (hi) {
    thread(b, flap.at(-1), 0.0025, hide, leather)
    for (let s of sides) {
      thread(
        b,
        flap.map((r) => r.at(s < 0 ? 0 : -1)),
        0.0026,
        tint(hide, 0.85),
        leather,
      )
      thread(
        b,
        line(7, (t) => V(s * w * (0.388 + 0.026 * sin(t * PI)), h * (-0.441 + t * 0.55), d * 0.447)),
        0.00145,
        0xad8153,
      )
    }
  }
  b.box(0, -0.071 * h, 0.61 * d, w * 0.161, h * 0.435, 0.009, hide, 0.003, leather)
  b.box(0, -0.092 * h, 0.68 * d, w * 0.204, h * 0.133, 0.006, bronze, 0.002, METAL)
  b.box(0, -0.092 * h, 0.709 * d + 0.003, w * 0.132, h * 0.069, 0.006, hide, 0.001, leather)
  if (hi) stud(b, 0, h * 0.105, d * 0.636 + 0.003, 0.0048)
}
// Wrap each sash around the actual jacket, allowing the layers to skew and sag.
function obiBand(b, v, pattern) {
  const { at } = pattern,
    { slim, obi, ninja, top, k, hi, mid } = v
  const height = ninja ? 0.064 : slim ? 0.123 : k === 2 ? 0.063 : 0.091
  const centre = slim && !ninja ? 0.109 : 0.1
  const c = ninja ? hide : obi
  const n = size(v, 35, 13, 9)
  const point = (a, t, d = 0) =>
    at(
      a,
      centre + t * height,
      0.013 +
        d +
        (ninja ? 0.002 : 0.004) * sin(a * 3 + 9 * t) +
        (ninja ? 0 : 0.0023 * cos(a * 6 - 18 * t)) +
        (slim ? 0.007 * sq(sin(a)) : 0),
    )
  const steps = hi
    ? [-0.52, -0.493, -0.442, -0.318, -0.166, 0.115, 0.366, 0.458, 0.512, 0.531]
    : [-0.5, 0, 0.5]
  const rows = steps.map((t) => array(n, (i) => point((-i * TAU) / n, t, abs(t) > 0.518 ? -0.011 : 0)))
  b.skin(
    rows,
    (i, j) => tint(c, 0.882 + 0.056 * sin(i * 0.713) + 0.092 * cos(j * 2.35)),
    ninja ? leather : CLOTH,
  )
  if (!mid) return
  for (let t of [-0.429, 0.423])
    thread(
      b,
      line(n + 1, (f) => point(f * TAU, t, 0.001)),
      0.0029,
      tint(c, 0.649),
    )
  if (!ninja) {
    const cords = hi ? [-1, 0, 1] : [0]
    for (let i of cords)
      thread(
        b,
        line(n + 1, (t) => point(t * TAU, 0.04 * sin(t * TAU) + 0.034 * i, 0.006)),
        0.0037,
        i ? tint(obi, 0.72) : ivory,
      )
  }
  if (slim && !ninja) {
    // The wide loops of the silk bow fold back on themselves.
    for (let s of sides) {
      const rows = line(hi ? 15 : 7, (t) =>
        line(hi ? 9 : 4, (v) => {
          let u = v * 2 - 1,
            w = 0.036 * sin(PI * t) + 0.019
          return V(
            s * (0.012 + 0.103 * sin(PI * t)) + 0.017 * u,
            0.112 + w * u + 0.02 * sin(PI * t),
            0.161 + 0.028 * cos(PI * t) + 0.016 * u * u + 0.005 * sin(4 * u),
          )
        }),
      )
      strip(b, rows, (i, j) => tint(c, 0.815 + 0.226 * cos(j * 0.28) + 0.093 * sin(i * 2)))
      if (hi)
        thread(
          b,
          rows.map((r) => r[0]),
          0.0028,
          tint(c, 0.517),
        )
      strip(
        b,
        line(9, (t) =>
          line(6, (u) =>
            V(
              s * (0.03 + 0.048 * t + 0.082 * (u - 0.5)),
              0.107 - 0.184 * t + 0.035 * u * t,
              0.187 + 0.013 * sin(PI * t) + 0.01 * cos(u * TAU),
            ),
          ),
        ),
        tint(obi, 0.82),
      )
    }
    b.ball(0, 0.117, 0.192, 0.044, 0.043, 0.027, tint(c, 1.076), CLOTH, hi ? 12 : 6)
    if (hi)
      for (let i = -1; i <= 1; i++)
        thread(
          b,
          line(9, (t) => V(i * 0.008, 0.117 + 0.041 * cos(PI * t), 0.19 + 0.03 * sin(PI * t))),
          0.0027,
          ivory,
        )
  } else if (k !== 6) {
    const P = point(0, 0, 0.006)
    b.place(P.x, P.y, P.z, 0, () => {
      b.box(0, 0, 0, 0.082, 0.046, 0.017, tint(hide, 0.71), 0.005, leather)
      b.box(0, 0, -0.008, 0.074, 0.042, 0.013, bronze, 0.004, METAL)
      b.box(0, 0, -0.014, 0.06, 0.028, 0.009, hide, 0.003, leather)
      if (hi) {
        b.box(0.017, 0, -0.019, 0.037, 0.005, 0.006, brass, 0.001, METAL)
        for (let i of [-1, 1]) stud(b, 0.032 * i, 0, -0.015, 0.003)
      }
    })
    if (k !== 2 && k !== 6) b.place(-0.124, 0.083, 0.124, -0.799, () => parcel(b, v, 0.144, 0.123, 0.082))
    if (hi)
      for (let j of [-2, -1, 1, 2]) {
        let a = j * 0.596
        strip(
          b,
          line(7, (t) =>
            line(5, (u) => point(a + (u - 0.5) * 0.117, t * 1.1 - 0.55, 0.007 + 0.003 * sin(PI * t))),
          ),
          tint(hide, 1.164),
          leather,
        )
        let p = point(a, 0.331, 0.012)
        stud(b, p.x, p.y, p.z, 0.0046)
      }
  }
}
// A molded, edged ribbon that lies flat over the chest and curves over the shoulder.
function webbing(b, v, path, width, col, m = leather) {
  const count = v.hi ? 7 : 4
  const rows = path.map(([x, y, z, dx = 1, dy = 0, dz = 0]) =>
    line(count, (f) => {
      const u = (f - 0.5) * width
      return V(x + dx * u, y + dy * u, z + dz * u + 0.002 * Math.sign(z) * sin(PI * f))
    }),
  )
  strip(b, rows, (i) => tint(col, i === 0 || i === count - 1 ? 0.52 : 1), m)
  if (v.hi)
    for (let i of [1, count - 2])
      thread(
        b,
        rows.map((r) => r[i]),
        0.00125,
        tint(col, 1.43),
        CLOTH,
        4,
      )
}
function harness(b, v, pattern, s, porter = false) {
  const { at } = pattern,
    w = v.shoulder
  const c = porter ? 0x66412c : tint(v.top, 0.633),
    bias = porter ? 0.013 : 0.007
  const pos = (angle, y, d, a) => {
    let p = at(angle * s, y, d)
    return [p.x, p.y, p.z, 1, 0, s * a]
  }
  const path = [
    pos(0.519, 0.252, bias, 0.311),
    pos(0.567, 0.31, bias, 0.381),
    pos(0.704, 0.362, bias, 0.405),
    pos(0.768, 0.407, bias, 0.514),
    pos(0.805, 0.465, bias, 0.633),
    pos(0.931, 0.503, bias, 0.665),
    [w * s * 0.718, 0.535, -0.046, 1, -s * 0.35, 0.27 * s],
    [w * s * 0.748, 0.541, 0.002, 1, -s * 0.39, 0.018 * s],
    [w * s * 0.744, 0.532, 0.057, 1, -s * 0.34, -0.165 * s],
    pos(2.231, 0.491, bias, -0.424),
    pos(2.391, 0.422, bias, -0.395),
    pos(2.466, 0.341, bias, -0.38),
    pos(2.391, 0.227, bias, -0.339),
  ]
  webbing(b, v, path, porter ? 0.047 : 0.054, c, porter ? leather : CLOTH)
  const [x, y, z] = path[4]
  b.place(x, y, z, -s * 0.491, () => {
    b.box(0, -0.006, -0.007, 0.056, 0.031, 0.011, porter ? bronze : ink, 0.003, METAL)
    b.box(0, -0.006, -0.012, 0.041, 0.018, 0.009, c, 0.003, leather)
    if (v.hi) b.box(0, -0.006, -0.017, 0.041, 0.005, 0.004, bronze, 0, METAL)
  })
}
function scarf(b, v, c, wide = false) {
  const { hi, mid } = v,
    n = size(v, 28, 12, 8)
  const profile = [
    [-0.064, 0.091, 0.092, 0.52],
    [-0.045, 0.128, 0.129, 0.73],
    [-0.03, 0.134, 0.134, 0.968],
    [-0.025, 0.131, 0.123, 0.63],
    [-0.016, 0.138, 0.134, 1.06],
    [0.01, 0.12, 0.123, 0.814],
    [0.017, 0.132, 0.122, 0.94],
    [0.027, 0.129, 0.117, 1.071],
    [0.043, 0.114, 0.108, 0.83],
    [0.049, 0.101, 0.092, 0.62],
    [0.042, 0.078, 0.073, 0.51],
  ]
  const rows = hi ? profile : profile.filter((_, i) => [0, 2, 5, 7, 10].includes(i))
  b.lathe(
    0,
    0.552,
    0,
    rows.map((r) => r.slice(0, 3)),
    (i, j) => {
      const braid = v.street && hi && (j === 2 || j === 6)
      const dye = braid ? ((i + j) % 4 === 1 ? ivory : tint(c, 1.28)) : c
      return tint(dye, rows[j][3] + 0.042 * sin(2.1 * i))
    },
    CLOTH,
    n,
    (p, a, j) => {
      p.y += 0.019 * sin(a * 2.16 + j * 0.317) + 0.007 * cos(a * 3.06) + 0.008 * cos(a)
      const twist = 0.007 * sin(a * 3 + sin(a) * 2 + j * 0.772)
      p.z += (p.y < 0 ? -0.014 : 0) + twist * cos(a)
      p.x += twist * sin(a)
      p.x *= wide ? 1.115 : 0.99
    },
  )
  if (mid && wide) {
    b.place(0.113, 0.486, 0.072, [0.08, 0, -0.37], () => {
      strip(
        b,
        line(12, (t) =>
          line(7, (f) =>
            V(
              0.099 * (f - 0.5) + 0.016 * sin(t * 7),
              -0.297 * t + 0.015 * sin(f * 4),
              0.072 * t + 0.012 * cos(f * TAU),
            ),
          ),
        ),
        (i, j) => tint(c, j === 10 ? 0.7 : 0.998),
      )
    })
  }
}
// Slim segmented canvas sleeves for field tools, with tapered gussets and flaps.
function fieldPockets(b, v, pattern, s, count) {
  const { at } = pattern,
    { top, hi } = v
  for (let j = 0; j < count; j++) {
    const a = 0.261 + j * 0.234,
      P = at(s * a, 0.342, 0.019),
      angle = -s * a * 0.731
    P.y = 0.344 - 0.004 * j + 0.004 * s
    b.place(P.x, P.y, P.z, [0.089, angle, 0], () => {
      const base = 0.923 + 0.057 * cos(j * 3.4 + s)
      b.lathe(
        0,
        0,
        0,
        [
          [-0.081, 0.018, 0.014],
          [-0.073, 0.022, 0.021],
          [0.068, 0.022, 0.023],
          [0.082, 0.019, 0.016],
        ],
        (i, j) => tint(top, base * [0.497, 0.877, 0.794, 0.58][j]),
        CLOTH,
        hi ? 12 : 6,
        (p, t) => {
          p.x *= 1 + 0.34 * sq(cos(t))
          p.z *= 1 + 0.296 * sq(sin(t))
        },
      )
      const flap = [
        [0.067, 0.008],
        [0.088, -0.007],
        [0.084, -0.023],
        [0.071, -0.028],
        [0.028, -0.031],
        [0.021, -0.031],
      ]
      const rows = flap.map(([y, z], k) =>
        line(hi ? 7 : 3, (t) =>
          V((t - 0.5) * 0.045, y + (k === 5 ? 0.008 : 0) * sq(2 * t - 1), z + 0.0036 * sq(2 * t - 1)),
        ),
      )
      strip(b, rows, (i, j) => tint(top, j === 5 ? 0.74 : 1.04))
      if (hi) {
        thread(b, rows.at(-1), 0.00121, tint(top, 0.47))
        stud(b, 0, 0.033, -0.032, 0.00356)
        for (let f of [-1, 1])
          thread(b, [V(0.017 * f, -0.071, -0.016), V(0.018 * f, 0.029, -0.017)], 0.00143, tint(top, 0.55))
      }
    })
  }
}
function courierScroll(b, v) {
  b.place(0.044, 0.329, 0.218, [0, 0, -0.793], () => {
    const n = size(v, 22, 10, 7)
    const paper = 0xc9a66c,
      lacquer = 0x6a271d
    b.lathe(
      0,
      0,
      0,
      [
        [-0.393, 0.063],
        [-0.381, 0.074],
        [0.379, 0.074],
        [0.395, 0.064],
      ],
      paper,
      CLOTH,
      n,
    )
    for (let s of sides) {
      band(b, s * 0.38, 0.077, 0.037, lacquer, n, leather)
      band(b, s * 0.403, 0.057, 0.024, hide, n, leather)
      band(b, s * 0.417, 0.044, 0.008, bronze, n, METAL)
      if (!v.mid) continue
      for (let f of [0.106, 0.305, 0.351]) band(b, s * f, 0.076, f === 0.351 ? 0.007 : 0.018, lacquer, n)
      band(b, s * 0.194, 0.078, 0.057, hide, n, leather)
      if (v.hi) {
        for (let i of [-1, 1]) {
          band(b, s * 0.194 + i * 0.019, 0.079, 0.003, brass, n)
          band(b, s * 0.38 + i * 0.011, 0.079, 0.004, bronze, n, METAL)
        }
        const cord = line(66, (t) => {
          let a = t * TAU * 3
          return V(0.077 * sin(a), s * (0.164 + t * 0.059), 0.077 * cos(a))
        })
        thread(b, cord, 0.004, tint(v.obi, 1.517))
        thread(
          b,
          line(37, (t) => V(0.04 * sin(t * TAU * 2) * (1 - t), 0.422 * s, 0.04 * cos(t * TAU * 2) * (1 - t))),
          0.0017,
          hide,
        )
        thread(
          b,
          [V(0.01, s * 0.194, 0.077), V(0.025, s * 0.15, 0.097), V(0.046, s * 0.078, 0.104)],
          0.0045,
          hide,
        )
      }
    }
    if (v.hi)
      for (let j = 0; j < 5; j++) {
        const y = (j - 2) * 0.034
        thread(b, [V(-0.014, y - 0.009, 0.073), V(0.006, y + 0.009, 0.075), V(0.014, y, 0.074)], 0.0035, hide)
        thread(b, [V(0.009, y - 0.014, 0.075), V(-0.011, y + 0.013, 0.074)], 0.0017, hide)
      }
  })
}
function badge(b, x, y, z, r, c, index = 0) {
  b.place(x, y, z, 0, () => {
    b.ring(0, 0, 0, r, r, r * 0.058, c, CLOTH, 18, 4)
    if (index % 3 === 0) {
      thread(
        b,
        line(23, (t) => V(r * 0.796 * (1 - t) * sin(t * 8), r * 0.796 * (1 - t) * cos(t * 8), 0.001)),
        r * 0.098,
        c,
      )
    } else if (index % 3 === 1) {
      for (let j = 0; j < 3; j++)
        b.place(0, 0, 0, [0, 0, (TAU * j) / 3], () => {
          b.face(
            V(0, 0, 0.001),
            V(-r * 0.244, r * 0.539, 0.001),
            V(0, r * 0.852, 0.001),
            V(r * 0.246, r * 0.539, 0.001),
            c,
            CLOTH,
          )
        })
    } else {
      for (let i = 0; i < 2; i++) {
        thread(
          b,
          [
            V(-r * 0.713, r * (i * 0.398 - 0.466), 0.001),
            V(0, r * (i * 0.398 + 0.134), 0.001),
            V(r * 0.709, r * (i * 0.398 - 0.466), 0.001),
          ],
          r * 0.071,
          c,
        )
      }
    }
  })
}
function patrol(b, v, pattern) {
  const { at } = pattern,
    { id, n, hi, mid, k, top, pants, obi, resident } = v
  const scout = k === 4,
    courier = k === 8,
    lining = tint(top, 0.606)
  const raised = resident === 2 || resident === 6
  const scarfed = (scout && v.cut !== 1) || raised || (courier && id % 2 === 0) || (k === 0 && v.cut === 1)
  if (scarfed) scarf(b, v, raised ? obi : scout ? tint(obi, 0.947) : tint(pants, 1.18), raised)
  else {
    // A split stand collar rolls away from the jaw.
    const profile = [
      [0.496, 0.104, 0.116, 0.68],
      [0.516, 0.114, 0.118, 0.95],
      [0.543, 0.117, 0.11, 1],
      [0.581, 0.119, 0.099, 0.96],
      [0.588, 0.11, 0.09, 0.65],
      [0.582, 0.074, 0.072, 0.44],
    ]
    const rows = profile.map(([y, w, d], i) =>
      line(n + 1, (t) => {
        const a = 0.048 + t * (TAU - 0.096)
        return V(
          w * sin(a),
          y - 0.036 * max(0, cos(a)) ** 4 + 0.006 * sin(a * 3.06) + 0.005 * sin(4 * a + i),
          -d * cos(a),
        )
      }),
    )
    strip(b, rows, (i, j) => tint(top, profile[j][3]))
    if (hi) {
      thread(b, rows.at(-2), 0.003, pants)
      for (let s of [0, -1])
        thread(
          b,
          rows.map((r) => r.at(s)),
          0.004,
          lining,
        )
    }
  }
  if (courier && resident !== 6) {
    if (v.cut === 1) {
      for (const s of sides) b.place(s * 0.043, 0.119 - s * 0.049, 0.079, 0, () => courierScroll(b, v), 0.67)
    } else courierScroll(b, v)
    if (mid) {
      webbing(
        b,
        v,
        [
          [0.16, 0.456, -0.066],
          [0.15, 0.502, -0.049],
          [0.143, 0.54, -0.011],
          [0.14, 0.532, 0.058],
          [0.136, 0.473, 0.149],
          [0.155, 0.444, 0.211],
        ],
        0.047,
        hide,
      )
      webbing(
        b,
        v,
        [
          [-0.156, 0.22, -0.069],
          [-0.182, 0.203, 0.01],
          [-0.146, 0.212, 0.091],
          [-0.101, 0.211, 0.157],
        ],
        0.038,
        hide,
      )
    }
  }
  if (!mid) return
  const zip = courier ? 0.19 : scout ? -0.068 : 0
  for (let s of sides) {
    if (!courier) harness(b, v, pattern, s)
    if (!scout && !courier && (v.cut !== 1 || s < 0)) fieldPockets(b, v, pattern, s, v.cut === 2 ? 2 : 3)
    if (scout && s < 0) fieldPockets(b, v, pattern, s, 2)
    if (courier && s < 0) fieldPockets(b, v, pattern, s, 2)
    if (hi) {
      for (let a of [1.01, 1.21]) {
        thread(
          b,
          line(12, (f) => at(s * a, 0.176 + 0.276 * f, 0.003)),
          0.002,
          tint(top, 0.65),
        )
      }
      thread(
        b,
        line(15, (t) => at(s * (0.19 + 1.07 * t), 0.236 + 0.024 * t, 0.003)),
        0.0018,
        lining,
      )
    }
  }
  const seam = (f) => at(zip * (1 - f), 0.158 + f * 0.364, 0.006)
  thread(b, line(hi ? 21 : 8, seam), 0.0085, ink)
  if (hi) {
    for (let i = 0; i < 28; i++) {
      let p = seam(0.035 + i * 0.031)
      b.box(p.x, p.y, p.z - 0.008, 0.0058, 0.0051, 0.0026, tint(brass, 0.77), 0, METAL)
    }
    let p = seam(0.887)
    b.box(p.x, p.y, p.z - 0.008, 0.016, 0.028, 0.01, bronze, 0.002, METAL)
    b.ring(p.x, p.y - 0.014, p.z - 0.016, 0.008, 0.012, 0.002, brass, METAL, 9, 4)
    for (let s of sides)
      thread(
        b,
        line(23, (t) => at(zip * (1 - t) + 0.058 * s, 0.163 + t * 0.343, 0.004)),
        0.0027,
        tint(top, 0.571),
      )
  }
  const back = at(PI, 0.403, 0.005)
  if (!courier || resident === 6) {
    b.place(0, back.y, back.z, [-0.139, 0, 0], () => {
      b.ball(0, 0, 0, 0.058, 0.058, 0.008, tint(top, 0.669), CLOTH, hi ? 14 : 7)
      badge(b, 0, 0, 0.009, 0.049, resident ? brass : 0xb7352b, resident || 0)
    })
  }
  if (courier || scout) {
    const strap = line(hi ? 25 : 9, (t) => {
      let a = 1.147 - 2.351 * t
      let y = 0.495 - 0.292 * t
      let p = at(a, y, 0.017 + 0.022 * max(0, -sin(a)))
      return [p.x, p.y, p.z, 0.571, -0.82, -0.38 * sin(a)]
    })
    webbing(b, v, strap, courier ? 0.057 : 0.038, courier ? hide : ink)
    const [x, y, z] = strap[Math.floor(strap.length * 0.39)]
    b.place(x, y, z, [0, 0.06, 0.638], () => {
      b.box(0, 0, -0.004, 0.045, 0.059, 0.011, bronze, 0.004, METAL)
      b.box(0, 0, -0.01, 0.028, 0.042, 0.006, ink, 0.002, leather)
      b.box(0.013, 0, -0.013, 0.028, 0.006, 0.003, brass, 0, METAL)
    })
  }
  if (resident) {
    // Each recurring resident has a different insignia and a rank cord.
    const x = at(0.501, 0.389, k === 0 ? 0.046 : 0.022)
    b.place(x.x, x.y, x.z, -0.361, () => {
      b.ball(0, 0, -0.001, 0.032, 0.032, 0.009, lining, CLOTH, 10)
      badge(b, 0, 0, -0.012, 0.026, brass, resident)
      if (hi)
        for (let j = 0; j < (resident > 3 ? 1 : 2); j++) {
          thread(
            b,
            line(11, (t) => V(0.014 + 0.052 * t, -0.056 * sin(t * PI) + 0.028 * t - 0.01 * j, 0.014 * t)),
            0.0026,
            j ? obi : bronze,
          )
        }
    })
  }
}
// Relief embroidery follows the garment instead of standing off as a button.
function rosette(b, p, r, c, petals = 5) {
  for (let j = 0; j < petals; j++) {
    const a = (j * TAU) / petals
    function q(u, v) {
      return V(p.x + r * (u * cos(a) + v * sin(a)), p.y + r * (v * cos(a) - u * sin(a)), p.z)
    }
    b.face(q(0, 0.01), q(-0.29, 0.544), q(0, 1.06), q(0.29, 0.544), c, CLOTH)
  }
  stud(b, p.x, p.y, p.z, 0.18 * r)
}
function wrap(b, v, pattern) {
  const { at } = pattern,
    { k, old, top, slim, n, hi, mid, obi } = v
  const coat = old || k === 9
  const silk = k === 1 || k === 7
  const accent = coat ? obi : k === 6 ? v.pants : ivory
  const width = coat ? 0.296 : 0.191
  const lining = tint(top, 0.553)
  // The left lapel overlaps the right. Both strips bend around the neck.
  for (let s of [-1, 1]) {
    const count = size(v, 9, 5, 3)
    const rows = line(size(v, 27, 13, 7), (t) => {
      let y = mix(0.532, s === 1 ? 0.147 : 0.357, t)
      return line(count, (u) => {
        const f = u * 2 - 1,
          delta = 0.013 * f
        let a = 3.97 * (y - 0.363) + width * f
        let p = at(
          s * a,
          y - delta,
          (0.011 + 0.0036 * cos(PI * f) + (s > 0 ? 0.006 : 0)) * smooth((y - 0.145) / 0.085),
        )
        return p
      })
    })
    const edge = (f, y, z) => line(count, (t) => V(s * (f + (t - 0.5) * 0.047), y - 0.012 * t, z))
    rows.unshift(
      edge(0.071, 0.558, 0.043),
      edge(0.069, 0.565, 0.011),
      edge(0.071, 0.562, -0.022),
      edge(0.079, 0.549, -0.054),
    )
    strip(b, rows, (i, j) =>
      i === 0 ? accent : i === count - 1 ? obi : tint(lining, 0.98 + 0.103 * cos(i * 0.9)),
    )
    if (hi) {
      thread(
        b,
        rows.map((r) => r[0]),
        0.0028,
        accent,
      )
      thread(
        b,
        rows.map((r) => r.at(-1)),
        0.0023,
        tint(top, 1.047),
      )
      if (silk)
        thread(
          b,
          rows.map((r) => r[2]),
          0.0015,
          tint(obi, 1.217),
        )
    }
  }
  if (coat) scarf(b, v, obi, true)
  else {
    const edge = [
      [0.551, 0.063, 0.056],
      [0.569, 0.068, 0.062],
      [0.577, 0.06, 0.058],
      [0.582, 0.054, 0.056],
    ]
    b.lathe(
      0,
      0,
      0,
      edge,
      (i, j) => (j > 2 ? tint(accent, 0.91) : lining),
      CLOTH,
      n,
      (p, a) => {
        p.y += 0.005 * cos(a) - 0.009 * max(0, -cos(a)) ** 4
      },
    )
  }
  if (!mid) return
  if (coat) {
    // Separate hanging panels of a short haori.
    for (let s of sides) {
      const rows = line(hi ? 24 : 9, (t) =>
        line(hi ? 11 : 5, (u) => {
          const y = mix(0.524, pattern.hem - 0.031, t)
          const a = 0.639 - 0.245 * t + 0.126 * sin(t * PI) + 1.04 * u
          const free = smooth((abs(y - 0.108) - 0.069) / 0.055)
          const fold = 0.012 + 0.007 * sin(u * TAU) - 0.013 * u * u + 0.011 * t
          let p = at(s * a, y, mix(0.003, fold, free))
          p.y -= (0.036 * u * t + 0.013 * cos(3 * u)) * free
          return p
        }),
      )
      strip(b, rows, (i, j) =>
        tint(top, i === 0 ? 0.524 : 0.963 + 0.106 * cos(i * 1.14) + 0.058 * sin(j * 1.83)),
      )
      thread(
        b,
        rows.map((r) => r[0]),
        0.0037,
        lining,
      )
      if (hi)
        thread(
          b,
          rows.map((r) => r[1]),
          0.00188,
          tint(obi, 0.711),
        )
    }
    if (k === 9) b.place(0.105, 0.114, -0.143, PI - 0.436, () => parcel(b, v, 0.138, 0.119, 0.056))
  }
  if (mid && !coat) {
    // The contrasting inner robe is tucked inside the outer collar.
    const liningRows = line(hi ? 13 : 7, (t) =>
      line(hi ? 11 : 7, (u) => {
        const y = 0.386 + 0.175 * t
        return at(0.61 * t * (2 * u - 1), y, 0.006)
      }),
    )
    strip(b, liningRows, (i, j) => tint(top, 1.14 + 0.052 * cos(i * 2.7 + j * 0.44)))
    if (hi)
      for (let s of sides) {
        thread(
          b,
          line(16, (t) => at(0.419 * t * s, 0.45 + 0.108 * t, 0.008)),
          0.0025,
          accent,
        )
      }
  }
  if (hi && silk) {
    for (let s of sides) {
      for (let j = 0; j < 3; j++) {
        const a = s * (0.43 + 0.263 * j)
        let p = at(a, 0.405 + 0.024 * cos(j * 2.7), 0.011)
        rosette(b, p, 0.014 + 0.005 * sin(5 * j), j === 1 ? ivory : obi, k === 1 ? 5 : 7)
      }
      const sprig = line(18, (t) =>
        at(s * (0.204 + 0.936 * t), pattern.hem + 0.044 + 0.085 * t + 0.012 * cos(t * TAU), 0.007),
      )
      if (k === 7) {
        const c = tint(obi, 0.785)
        for (let i = 0; i < 8; i++) {
          thread(
            b,
            line(7, (t) => at(s * (i + t) * 0.147, pattern.hem + 0.013 + 0.016 * sin(t * PI), 0.003)),
            0.0016,
            c,
          )
        }
        for (let j = 0; j < 4; j++)
          thread(
            b,
            line(13, (t) => at(s * (0.13 + 0.835 * t), 0.091 + j * 0.013 + 0.009 * cos(t * 5 * PI), 0.022)),
            0.00135,
            tint(obi, 0.67),
          )
      }
      thread(b, sprig, 0.00184, tint(obi, 0.761))
      for (let i of [1, 4, 8, 12, 16]) {
        const p = sprig[i]
        rosette(b, p, 0.011 + 0.013 * abs(cos(i * 1.976)), i % 4 ? ivory : obi, k === 1 ? 5 : 7)
      }
    }
  }
}
function apron(b, v, pattern) {
  const { at } = pattern,
    { hi, mid, k } = v
  const artisan = k === 6,
    c = (artisan ? [0x623821, 0x543a2e, 0x483a31, 0x724537] : [0x274445, 0x732f34, 0x293f47, 0x98432e])[
      v.cut ?? 0
    ],
    m = artisan ? leather : CLOTH
  const skirt = artisan ? -0.177 : -0.225
  function panel(t, u, d = 0) {
    const y = mix(skirt, 0.405, t)
    const a = u * (1.034 - 0.614 * smooth((t - 0.496) / 0.189))
    let p = at(a, y, 0.028 + 0.004 * sin(4 * a) + d)
    p.z -= 0.009 + 0.004 * cos(4.54 * u)
    p.y -= 0.018 * (1 - u * u) * t ** 3
    return p
  }
  const rows = line(size(v, 24, 10, 6), (t) => line(size(v, 19, 9, 5), (u) => panel(t, u * 2 - 1)))
  strip(b, rows, (i, j) => tint(c, 0.937 + 0.077 * sin(1.48 * i + 0.23 * j) + 0.092 * sin(0.71 * j)), m)
  if (!mid) return
  for (let s of sides) {
    webbing(
      b,
      v,
      [
        [s * 0.081, 0.397, -0.167],
        [s * 0.105, 0.441, -0.144],
        [s * 0.119, 0.487, -0.087],
        [s * 0.117, 0.526, -0.061],
        [s * 0.116, 0.543, 0.001],
        [s * 0.123, 0.493, 0.091],
        [s * 0.075, 0.424, 0.134],
        [s * 0.01, 0.311, 0.144],
        [-s * 0.073, 0.215, 0.119],
        [-s * 0.114, 0.154, 0.089],
      ],
      0.026,
      c,
      m,
    )
    thread(
      b,
      rows.map((r) => r.at(s < 0 ? 0 : -1)),
      0.0027,
      tint(c, 1.494),
    )
    if (hi) stud(b, s * 0.079, 0.386, -0.17, 0.0052)
  }
  thread(b, rows.at(-1), 0.0037, tint(c, 1.297))
  const pocket = line(8, (t) =>
    line(10, (u) => {
      let p = panel(0.161 + 0.153 * t, 1.264 * (u - 0.5), 0.008)
      p.z -= 0.008 * t + 0.009 * sin(u * PI)
      return p
    }),
  )
  strip(b, pocket, tint(c, 1.291), m)
  thread(b, pocket.at(-1), 0.005, v.street ? v.obi : tint(c, 0.62))
  if (v.street && hi) {
    // Contrast binding on the pocket, with a matching row of blanket stitches.
    for (let i = 0; i < 9; i++) {
      const edge = pocket[6]
      const p = edge[i].clone(), q = edge[i + 1].clone()
      p.z -= 0.002
      q.z -= 0.002
      thread(b, [p, q.lerp(p, 0.38)], 0.0014, ivory, CLOTH, 4)
    }
  }
  if (hi) {
    if (artisan) {
      for (let i = 0; i < 3; i++) {
        const p = pocket.at(-1)[i + 4]
        b.place(p.x, p.y, p.z + 0.001, [0, 0, -0.126 * i], () => {
          band(b, 0.027, 0.009, 0.112, i ? hide : 0x977154, 8, leather)
          band(b, 0.071, 0.011, 0.014, bronze, 8, METAL)
        })
      }
    } else if (v.workshop === 'ramen') {
      // Sumi's woven insignia follows the curve of her apron.
      thread(b, line(11, t => panel(0.82, (t - 0.5) * 1.32, 0.004)), 0.0031, ivory)
      thread(b, line(15, t => panel(0.814 - 0.053 * sin(t * PI), 0.572 * cos(t * PI), 0.004)), 0.004, v.obi)
      thread(b, line(5, t => panel(0.755, (t - 0.5) * 0.57, 0.004)), 0.0033, ivory)
      for (let i = -1; i <= 1; i++)
        thread(b, line(8, t => panel(0.836 + 0.056 * t, i * 0.264 + 0.055 * sin(t * TAU), 0.005)), 0.0026, ivory)
    } else {
      let p = panel(0.836, 0, 0.003)
      rosette(b, p, 0.029, ivory)
    }
  }
}
function porter(b, v, pattern) {
  const { mid, hi, n, obi } = v
  if (v.cut % 2 === 1) {
    if (mid) for (let s of sides) harness(b, v, pattern, s, true)
    return
  }
  b.place(0, 0.302, 0.233, [0.071, 0, 0.026], () => {
    parcel(b, v, 0.33, 0.352, 0.212)
    for (let s of sides) {
      b.box(0.109 * s, 0, 0.123, 0.023, 0.34, 0.023, hide, 0.003, leather)
      if (mid) {
        b.box(0.108 * s, -0.042, 0.139, 0.034, 0.052, 0.009, bronze, 0.002, METAL)
        b.box(0.108 * s, -0.042, 0.145, 0.019, 0.036, 0.007, hide, 0.001, leather)
        if (hi) {
          for (let j = 0; j < 4; j++) stud(b, s * 0.109, -0.153 + j * 0.021, 0.137, 0.0029)
          b.place(s * 0.155, -0.074, 0.039, s * PI * 0.5, () => parcel(b, v, 0.117, 0.163, 0.069))
        }
      }
    }
    // Folded bedroll with visible cloth spirals at each end.
    b.place(0, 0.226, 0, [0, 0, PI * 0.5], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-0.221, 0.056],
          [-0.211, 0.073],
          [-0.12, 0.068],
          [-0.094, 0.076],
          [0, 0.077],
          [0.11, 0.072],
          [0.195, 0.078],
          [0.224, 0.063],
        ],
        (i, j) => tint(obi, 0.897 + 0.083 * sin(i * 1.03 + j * 0.16)),
        CLOTH,
        n,
        (p, a) => (p.x += 0.005 * sin(a * 7 + p.y * 5)),
      )
      for (let s of sides) {
        band(b, s * 0.115, 0.078, 0.028, hide, n, leather)
        if (hi) {
          thread(
            b,
            line(58, (t) => V(0.06 * t * cos(t * 18), s * 0.225, 0.06 * t * sin(t * 18))),
            0.003,
            tint(obi, 0.631),
          )
          band(b, s * 0.19, 0.079, 0.007, tint(obi, 0.65), n)
          band(b, s * 0.179, 0.079, 0.003, ivory, n)
          thread(
            b,
            [V(0.076, 0.114 * s, 0), V(0.047, 0.12 * s, 0.097), V(-0.082, 0.114 * s, 0.126)],
            0.0067,
            hide,
            leather,
          )
        }
      }
    })
  })
  if (mid) for (let s of sides) harness(b, v, pattern, s, true)
}
function outfit(b, v) {
  const start = b.p.length
  jacket(b, v)
  fitJacket(b, start, v)
}
function jacket(b, v) {
  if (v.character) return teamOutfit(b, v)
  const pattern = tailoring(v)
  tunic(b, v, pattern)
  if (v.ninja) patrol(b, v, pattern)
  else wrap(b, v, pattern)
  obiBand(b, v, pattern)
  if (v.k === 5 || v.k === 6) apron(b, v, pattern)
  if (v.k === 2) porter(b, v, pattern)
  outerLayers(b, v, pattern)
}
function arm(b, v, s) {
  if (v.character) return teamArm(b, v, s)
  const { id, ninja, top, pants, slim, hi, mid, k, obi, resident } = v
  const rolled = k === 2 || k === 6,
    silk = k === 1 || k === 7
  const broad = k === 3 || silk,
    light = k === 4 || k === 8
  const c = ninja ? pants : top
  const scale = slim ? 0.911 : 1
  const cut = v.cut ?? 0
  // Shoulder, deltoid, upper arm and elbow. Fold rings tilt around the
  // inside of the bent arm, while the outside seam stays under tension.
  const sleeve = [
    [-0.329, 0.048, 0.054, 0.78],
    [-0.307, 0.057, 0.063, 0.76],
    [-0.292, 0.063, 0.067, 0.93],
    [-0.276, 0.057, 0.06, 0.71],
    [-0.258, 0.071, 0.074, 1.04],
    [-0.245, 0.063, 0.066, 0.82],
    [-0.236, 0.058, 0.067, 0.675],
    [-0.225, 0.07, 0.073, 1.09],
    [-0.209, 0.067, 0.074, 0.97],
    [-0.194, 0.062, 0.07, 0.811],
    [-0.169, 0.065, 0.076, 0.95],
    [-0.135, 0.069, 0.074, 0.937],
    [-0.111, 0.068, 0.071, 0.86],
    [-0.078, 0.069, 0.072, 0.939],
    [-0.045, 0.074, 0.079, 1],
    [-0.021, 0.073, 0.076, 0.986],
    [0.006, 0.067, 0.073, 1.017],
    [0.026, 0.061, 0.061, 1.03],
    [0.048, 0.043, 0.045, 0.989],
    [0.059, 0.024, 0.027, 0.91],
    [0.063, 0.009, 0.011, 0.819],
  ]
  const profile = hi
    ? sleeve
    : sleeve.filter((r, i) => (mid ? [0, 2, 4, 6, 8, 11, 14, 16, 18, 20] : [0, 4, 11, 16, 19]).includes(i))
  function point(row, a, d = 0) {
    let [y, w, z] = row
    const shoulder = smooth((y + 0.14) / 0.145),
      elbow = soft((y + 0.241) / 0.079)
    let wave = sin(a * 5 - y * 17 + id) + 0.69 * sin(7 * a + y * 14 + s * 4)
    const f = 0.0029 * wave + 0.0022 * elbow * sin(3 * a + y * 37)
    let radius = (broad ? 0.013 : rolled ? 0.007 : 0) * (1 - shoulder)
    const cuff = rolled ? 0.009 * smooth((-y - 0.251) / 0.035) : 0
    const q = d + f + radius + cuff
    let p = V(
      (w * scale + q) * sin(a) - s * 0.016 * shoulder,
      y +
        (0.019 * elbow + 0.008 * (1 - shoulder)) * sin(2 * a + y * 18 - s) +
        0.004 * wave * (1 - 0.83 * shoulder),
      (z * scale + q) * cos(a) - 0.004 * elbow,
    )
    if (silk)
      p.z +=
        (0.038 + 0.012 * cut) * smooth((-y - 0.062) / 0.155) * smooth((y + 0.33) / 0.075) * sq(max(0, cos(a)))
    p.shade = row[3] * (0.954 + 0.055 * wave - 0.126 * max(0, -s * sin(a)))
    return p
  }
  const steps = size(v, 28, 10, 7)
  const rows = profile.map((row) => array(steps, (i) => point(row, (TAU * i) / steps)))
  b.skin(rows, (i, j) => tint(c, rows[j][i].shade), CLOTH)
  sleeveInsignia(b, v, s, point, sleeve)
  if (hi) {
    thread(
      b,
      profile.slice(1, -2).map((row) => point(row, s * 1.915, 0.0016)),
      0.0016,
      tint(c, 0.647),
    )
  }
  if (ninja) {
    const guard = !light || s === 1 || resident === 1
    if (guard) {
      const cap = [
        [-0.071, 0.074, 0.082, 0.64],
        [-0.061, 0.078, 0.084, 0.962],
        [-0.044, 0.081, 0.083, 1],
        [-0.021, 0.08, 0.08, 1.02],
        [0.006, 0.073, 0.077, 0.98],
        [0.031, 0.066, 0.069, 0.929],
        [0.049, 0.054, 0.054, 0.91],
        [0.063, 0.024, 0.034, 0.855],
        [0.065, 0.01, 0.015, 0.69],
      ]
      const shapes = mid ? cap : cap.filter((_, i) => [0, 2, 4, 7].includes(i))
      const guardRows = shapes.map(([y, w, z]) =>
        array(steps, (i) => {
          const a = (TAU * i) / steps
          return V(
            scale * w * sin(a) - s * 0.014,
            y + 0.003 + (0.009 * cos(a) * cos(a) - 0.004 * sin(3 * a) * s) * smooth((0.061 - y) / 0.093),
            scale * z * cos(a),
          )
        }),
      )
      b.skin(guardRows, (i, j) => tint(top, shapes[j][3] - 0.122 * sq(cos((i * TAU) / steps))), CLOTH)
      if (mid) thread(b, [...guardRows[1], guardRows[1][0]], 0.0033, tint(top, 0.551))
    }
    if (mid) {
      const y = guard ? -0.121 : -0.084
      b.place(0.063 * s * scale, y, -0.002, [0, s * PI * 0.5, -0.136 * s], () => {
        const r = resident ? 0.043 : 0.034
        b.ball(0, 0, 0, r, r, 0.008, tint(pants, 0.688), CLOTH, hi ? 12 : 6)
        if (hi) badge(b, 0, 0, 0.009, r * 0.818, resident ? brass : 0xbd3928, resident || 0)
        if (resident)
          for (let i = 0; i < 1 + ((resident - 1) % 3); i++) {
            b.box(0, -r - 0.013 - i * 0.012, 0, 0.044, 0.006, 0.007, i ? obi : brass, 0.001, CLOTH)
          }
      })
      if ((k === 4 && s === 1) || resident === 2 || resident === 4) {
        for (let i = 0; i < 3; i++) {
          const rows = line(4, (t) =>
            line(hi ? 11 : 5, (u) => {
              const a = s * (0.64 + u * 1.87)
              return V(
                (0.073 + 0.004 * t) * sin(a),
                -0.19 - 0.021 * i - 0.024 * t + 0.01 * sq(2 * u - 1),
                0.077 * cos(a),
              )
            }),
          )
          strip(b, rows, (i, j) => (j === 3 ? bronze : tint(pants, 1.17)), leather)
        }
      }
    }
  } else if (mid) {
    if (rolled) {
      for (let j = 0; j < 3; j++) {
        const row = sleeve[7 - j]
        const rows = [0.003, 0.009, 0.012, 0.008].map((r, k) =>
          array(steps, (i) => {
            const a = (i * TAU) / steps,
              p = point(row, a, r + 0.004)
            p.y = -0.209 - j * 0.024 - k * 0.009 + 0.011 * cos(2 * a + j * 0.61)
            return p
          }),
        )
        b.skin(rows, (i, j) => tint(top, [0.649, 1.152, 1.062, 0.806][j]), CLOTH)
      }
    } else if (hi) {
      const path = sleeve.slice(8, 19).map((r) => point(r, s * 1.32, 0.004))
      if (silk)
        for (let j of [1, 4, 6]) {
          const p = path[j]
          b.place(p.x, p.y, p.z, s * PI * 0.5, () => rosette(b, V(), 0.016, j === 4 ? obi : ivory))
        }
    }
  }
}
export { outfit, arm, parcel }

export { tailor, tradeItem } from './townsfolk.js'
