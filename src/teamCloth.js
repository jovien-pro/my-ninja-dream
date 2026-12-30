import { fabricTension } from './drapery.js'
import { V, array, tint, mix, clamp, sin, cos, TAU, PI, CLOTH, METAL } from './geo.js'

const skin = 22,
  leather = 23,
  ash = 0x20202a,
  steel = 0xa7a1a1
const sides = [-1, 1]
const { abs, max, min } = Math
const count = (v, high, middle, low) => (v.hi ? high : v.mid ? middle : low)
const curve = (n, f) => array(n, (i) => f(i / (n - 1), i))
const sq = (x) => x * x,
  smooth = (t) => sq(clamp(t)) * (3 - 2 * clamp(t))
const peak = (t) => 1 / (1 + t * t)
function stitch(b, path, r, c, m = CLOTH, n = 5) {
  b.pipe(path, r, c, m, n)
}
function cloth(b, rows, color, loop = false) {
  b.skin(rows, color, CLOTH, true, loop)
}

// Anatomical cross sections progress from the hip to the nape. The same
// parametrization is used for the lining, collars, exposed zip and pocket welts.
function block(v) {
  const sakura = v.character === 'sakura',
    naruto = v.character === 'naruto'
  const hem = sakura ? 0.063 : naruto ? 0.021 : 0.099
  const w = v.waist,
    h = v.shoulder,
    slack = sakura ? 0.002 : 0.014
  const shape = [
    [hem, w + 0.006, 0.111, 0.56],
    [hem + 0.005, w + 0.014, 0.119, 0.876],
    [hem + 0.016, w + 0.014, 0.122, 0.962],
    [hem + 0.039, w + 0.012, 0.121, 0.839],
    [hem + 0.048, w + 0.009, 0.118, 0.69],
    [hem + 0.053, w + 0.014, 0.12, 0.741],
    [hem + 0.072, w + slack + 0.011, 0.124, 1.036],
    [0.181, w + slack + 0.006, 0.116, 0.978],
    [0.197, w + 0.007, 0.11, 0.866],
    [0.212, w + slack + 0.004, 0.115, 0.987],
    [0.24, w + 0.003, 0.11, 0.946],
    [0.275, w + slack, 0.111, 1],
    [0.313, w + slack + 0.008, 0.113, 0.935],
    [0.343, h - 0.016, 0.117, 0.923],
    [0.371, h - 0.011, 0.123, 0.938],
    [0.405, h - 0.004, 0.127, 0.993],
    [0.428, h - 0.006, 0.126, 1],
    [0.446, h - 0.005, 0.122, 0.98],
    [0.474, h + 0.005, 0.109, 0.956],
    [0.499, h + 0.009, 0.095, 0.99],
    [0.517, h, 0.081, 1.043],
    [0.533, h * 0.839, 0.074, 1.025],
    [0.548, h * 0.61, 0.066, 0.973],
    [0.559, 0.076, 0.064, 0.911],
    [0.569, 0.054, 0.052, 0.718],
  ]
  function at(a, y, lift = 0) {
    let j = 1
    while (j < shape.length - 1 && y > shape[j][0]) j++
    const from = shape[j - 1],
      to = shape[j],
      step = clamp((y - from[0]) / (to[0] - from[0]))
    const field = (i) => mix(from[i], to[i], step)
    const x = sin(a),
      z = cos(a),
      edge = x * x
    const drape = 0.62 * peak((y - 0.188) / 0.134) + 0.42 * peak((y - 0.415) / 0.106)
    const phi = v.id * 0.441
    const bottom = smooth((y - hem) / 0.049)
    const front = max(0, z),
      shoulder = smooth((y - 0.394) / 0.109)
    const waist = 0.198 + 0.064 * x + 0.021 * sin(a * 3 + phi),
      armhole = 0.397 + 0.063 * edge - 0.022 * x
    const pucker = 0.0039 * sin(9 * a + phi + y * 7.52) + 0.0049 * cos(5 * a + phi - y * 4.333)
    const pinch =
      0.008 * peak((y - waist) / 0.023) -
      0.005 * peak((y - waist - 0.019) / 0.01) +
      0.008 * peak((y - armhole) / 0.015) -
      0.006 * peak((y - armhole + 0.019) / 0.009)
    const frontYoke = y - 0.383 + 0.094 * edge + 0.08 * x - 0.026 * sin(a * 2 + phi)
    const sideFold = y - 0.225 - 0.071 * edge + 0.052 * sin(a * 2 + 0.57)
    const dart = naruto
      ? 0
      : (0.008 * (peak(frontYoke / 0.021) - 0.983 * peak((frontYoke - 0.022) / 0.016)) * (1 - sq(z) * 0.86) +
          0.009 * (peak(sideFold / 0.018) - 0.81 * peak((sideFold - 0.025) / 0.016)) +
          0.006 * sin(6 * a + 19 * y) * edge) *
        bottom *
        smooth((0.51 - y) / 0.097)
    const tailored = fabricTension(x, z, y, phi, sakura)
    const cutaway = peak((y - 0.237) / 0.103) * (sakura ? 0.012 : naruto ? 0.009 : 0.016)
    const r =
      (dart + pinch + pucker * drape) * bottom * (sakura ? 0.46 : 0.839) +
      lift +
      (0.68 * tailored.fold - cutaway) * bottom
    const X = (field(1) + r) * x * (1 + 0.103 * z * z) * (sakura ? 1 - 0.11 * shoulder : 1)
    const Y =
      y +
      0.009 * sin(2 * a + 0.76) +
      0.021 * drape * sin(3 * a + phi + y * 7) * bottom +
      0.006 * sin(a * 7 + phi - y * 8) * drape
    let Z = -(field(2) + r + tailored.anatomy * 0.772) * z * (1 + 0.108 * edge)
    Z -= front * peak((y - 0.403) / 0.056) * (sakura ? 0.015 : 0.007)
    const p = V(X, Y, Z)
    p.shade =
      field(3) *
      (1 +
        0.042 * sin(5 * a + phi + y * 11.4) +
        0.84 * tailored.shade +
        (pinch + dart) * 9.8 -
        0.134 * edge -
        0.137 * peak((y - armhole) / 0.019) * edge)
    return p
  }
  return { shape, at, hem, naruto, sakura }
}
function jacket(b, v, cut) {
  const { at, shape, hem, naruto, sakura } = cut,
    { top, mid, hi } = v
  const steps = count(v, naruto ? 58 : 66, 22, 10)
  const levels = []
  for (let j = 0; j < shape.length; j++) {
    const y = shape[j][0]
    if (hi && j) {
      const a = shape[j - 1][0],
        steps = Math.ceil((y - a) / (naruto ? 0.017 : 0.01))
      for (let i = 1; i < steps; i++) levels.push(mix(a, y, i / steps))
    }
    if (
      hi ||
      (mid ? [0, 1, 3, 5, 6, 8, 11, 12, 14, 16, 19, 21, 24] : [0, 5, 6, 10, 13, 16, 19, 22, 24]).includes(j)
    )
      levels.push(y)
  }
  const rows = levels.map(y => array(steps, i => {
    const a = -i * TAU / steps
    // Recess the cut edge under the exposed neckline. The skin follows
    // the same pattern all the way to the two rolled lapels.
    const tuck = v.character === 'sasuke' ? smooth((y - 0.305)/0.074) * smooth((cos(a) - mix(0.79, 0.24, smooth((y - 0.5) / 0.051))) / 0.16) : 0
    return at(a, y - 0.035*tuck*smooth((y-0.534)/0.035), -0.026*tuck)
  }))
  b.skin(
    rows,
    (i, j) => {
      const p = rows[j][i],
        c = naruto && levels[j] > 0.079 && levels[j] < 0.323 ? 0xf08a38 : top
      return tint(c, p.shade * (sakura ? 1.034 : 1))
    },
    CLOTH,
  )
  b.lathe(
    0,
    0,
    0,
    [
      [0.517, 0.075, 0.065],
      [0.549, 0.061, sakura ? 0.068 : 0.061],
      [0.572, sakura ? 0.057 : 0.048, sakura ? 0.062 : 0.052],
      [0.615, 0.046, sakura ? 0.051 : 0.048],
      [0.661, 0.051, 0.056],
    ],
    (i, j) => tint(v.skin, [0.62, 0.79, 0.897, 0.768, 0.694][j]),
    skin,
    v.n,
  )
  if (mid) {
    const dark = tint(v.top, 0.64)
    for (let s of sides) {
      if (hi) {
        stitch(
          b,
          curve(22, (t) => at(s * 1.615, mix(hem + 0.007, 0.465, t), 0.0029)),
          0.00182,
          dark,
        )
        stitch(
          b,
          curve(12, (t) => at(s * (0.868 + 0.663 * t), 0.423 + t * 0.08, 0.003)),
          0.0019,
          tint(top, 0.679),
        )
      }
    }
    stitch(
      b,
      curve(steps + 1, (t) => at(t * TAU, hem + 0.009, 0.002)),
      0.0026,
      dark,
    )
  }
}
function fastening(b, v, point, metal = steel) {
  const n = count(v, 43, 17, 7)
  const path = curve(n, (t) => point(t))
  stitch(b, path, 0.0076, 0x211c23, leather)
  if (!v.mid) return
  stitch(
    b,
    path.map((p) => V(p.x, p.y, p.z - 0.0062)),
    0.0033,
    tint(metal, 0.818),
    METAL,
  )
  if (v.hi) {
    const left = [],
      right = []
    for (let i = 0; i < 60; i++) {
      let p = point(i / 60)
      let x = p.x + (i % 2 ? 0.0017 : -0.0017)
      b.box(x, p.y, p.z - 0.007, 0.0056, 0.003, 0.003, metal, 0, METAL)
      left.push(V(p.x - 0.0095, p.y, p.z - 0.001))
      right.push(V(p.x + 0.0095, p.y, p.z - 0.001))
    }
    for (let edge of [left, right]) stitch(b, edge, 0.00139, tint(v.top, 0.59), CLOTH, 4)
  }
  const p = point(0.982)
  b.place(p.x, p.y, p.z - 0.008, 0, () => {
    b.box(0, 0, 0, 0.017, 0.024, 0.009, metal, 0.004, METAL)
    b.ring(0, -0.013, -0.009, 0.007, 0.012, 0.0025, metal, METAL, 14, 6)
    b.box(0, -0.032, -0.01, 0.012, 0.021, 0.005, tint(metal, 0.681), 0.0014, METAL)
  })
}
function orangeJacket(b, v, cut) {
  const { at, hem } = cut,
    { hi, mid, n, top } = v
  // A dark yoke sits above inset side panels. Their lower seam runs into
  // the broad stretch-knit waistband and the zip continues all the way up.
  const arc = count(v, 42, 18, 10)
  const yoke = (a, dy) => at(a, 0.316 + 0.042 * sin(a) ** 2 + 0.013 * sin(2 * a) + dy, 0.008)
  const yokeRows = [-0.006, 0.001, 0.024, 0.044, 0.058, 0.065].map((dy) =>
    array(arc, (i) => yoke((-TAU * i) / arc, dy)),
  )
  cloth(b, yokeRows, (i, j) => tint(top, [0.46, 0.67, 1.07, 1.10, 0.99, 0.89][j]), true)
  const panels = curve(count(v, 27, 13, 7), (t) =>
    curve(count(v, 11, 5, 3), (u) => {
      const y = mix(hem, 0.386, t),
        a = (u - 0.5) * 0.51
      return at(a, y, 0.006 + 0.002 * cos(a * 9))
    }),
  )
  cloth(b, panels, (i, j) => tint(top, i === 0 || i === panels[j].length - 1 ? 0.563 : 0.961))
  const cuff = (a, y) =>
    at(a, y, 0.009 + 0.019 * smooth((0.086 - y) / 0.046) * sq(sin(a)) + 0.0015 * cos(62 * a))
  cloth(
    b,
    [hem, hem + 0.008, 0.069, 0.076, 0.079].map((y) => array(arc, (i) => cuff((-i * TAU) / arc, y))),
    (i, j) => tint(top, [0.649, 1, 0.936, 1.141, 0.607][j]),
    true,
  )
  const rib = (a, y) =>
    V(
      (0.105 + 0.004 * cos(33 * a)) * sin(a),
      y + 0.008 * sin(a) - 0.009 * cos(a),
      -(0.095 + 0.004 * cos(33 * a)) * cos(a),
    )
  const neck = count(v, 96, 24, 10)
  const rows = [0.497, 0.515, 0.539, 0.563, 0.598, 0.604].map((y, j) =>
    array(neck, (i) => {
      const p = rib((-TAU * i) / neck, y)
      const f = [1.246, 1.224, 1.12, 1, 1.048, 0.98][j]
      p.x *= f
      p.z *= f
      return p
    }),
  )
  cloth(
    b,
    rows,
    (i, j) => tint(top, (0.958 + 0.146 * cos((33 * TAU * i) / neck)) * [0.44, 0.73, 0.98, 1, 1.14, 0.76][j]),
    true,
  )
  // Fold the collar back inside the neck.
  cloth(
    b,
    [
      rows.at(-1),
      rows.at(-1).map((p) => V(p.x * 0.811, p.y - 0.004, p.z * 0.811)),
      rows.at(-1).map((p) => V(p.x * 0.512, p.y - 0.039, p.z * 0.51)),
    ],
    ash,
    true,
  )
  fastening(
    b,
    v,
    (t) => {
      let y = mix(hem, 0.598, t)
      if (y <= 0.499) return at(0, y, 0.011)
      let p = rib(0, y)
      p.z -= 0.006 + 0.026 * smooth((0.569 - y) / 0.072)
      return p
    },
    0xb3a99d,
  )
  if (!mid) return
  stitch(
    b,
    curve(arc + 1, (t) => yoke(TAU * t, 0)),
    0.0023,
    tint(top, 0.572),
  )
  for (let i of [0, -1])
    stitch(
      b,
      panels.map((row) => row.at(i)),
      0.0021,
      0x532c24,
    )
  for (let s of sides) {
    const opening = curve(hi ? 14 : 7, (t) => at(s * (0.717 + t * 0.612), 0.123 + t * 0.094, 0.005))
    stitch(b, opening, 0.0041, 0x8c4123)
    if (hi)
      stitch(
        b,
        opening.map((p) => V(p.x, p.y + 0.006, p.z)),
        0.0025,
        0xeb934a,
      )
  }
}
function narutoHips(b, v) {
  const n = count(v, 28, 12, 8),
    c = v.pants
  b.lathe(
    0,
    0,
    0,
    [
      [-0.079, 0.037, 0.039],
      [-0.051, 0.103, 0.071],
      [-0.02, 0.151, 0.093],
      [0.012, 0.167, 0.104],
      [0.043, 0.157, 0.102],
      [0.069, 0.135, 0.091],
    ],
    (i, j) => tint(c, [0.714, 0.881, 0.944, 1, 0.843, 0.678][j]),
    CLOTH,
    n,
    (p, a, j) => {
      p.y += 0.015 * sin(a * 2) * (1 - j * 0.16)
      p.z *= 1 + 0.09 * sin(a) ** 2
    },
  )
  if (v.hi)
    stitch(
      b,
      [V(0.006, 0.034, -0.108), V(0.007, 0.005, -0.109), V(0.005, -0.032, -0.092), V(-0.015, -0.049, -0.078)],
      0.0018,
      0xad572b,
    )
}
const closed = (row) => [...row, row[0]]
// Measure thread spacing along the actual panels instead of the UV seams.
function embroider(b, path, c, r = 0.00092, interval = 0.008) {
  let d = 0.001
  for (let j = 1; j < path.length; j++) {
    const p = path[j - 1],
      q = path[j],
      len = q.distanceTo(p)
    for (; d < len; d += interval)
      stitch(b, [p.clone().lerp(q, d / len), p.clone().lerp(q, (d + interval * 0.57) / len)], r, c, CLOTH, 4)
    d -= len
  }
}
function crest(b, v, cut) {
  const n = count(v, 53, 24, 13),
    sakura = cut.sakura
  // Both embroideries follow the panel normal as the back curves over
  // the shoulder blades. The fan handle shares the white lower facing.
  const at = (x, y, lift = 0.004) =>
    cut.at(PI - Math.asin(clamp(x / (v.shoulder + 0.008), -0.8, 0.8)), 0.378 + y, lift)
  if (cut.naruto) {
    // Match the raised spiral on the player's jacket, with a much simpler
    // cord in the distance. Use the same angle and height as the back panel.
    const patch = (a, r, h) => at(r * sin(a), r * cos(a), h)
    const rings = [[0.073, 0.004], [0.068, 0.012], [0.06, 0.016], [0.001, 0.019]]
      .map(([r, h]) => curve(n, t => patch(TAU * t, r, h)))
    cloth(b, rings, (i, j) => [0x581521, 0x822031, 0xbd2725, 0xdd3930][j])
    const coil = curve(count(v, 63, 31, 16), t =>
      patch(3.91 * PI * t + 0.36, 0.055 * (1 - t) + 0.002, 0.017 + 0.003 * t))
    stitch(b, coil, 0.007, 0xff7947, CLOTH, v.hi ? 7 : 4)
  } else if (sakura) {
    const ring = (r, k) => curve(n, (t) => at(r * sin(t * TAU), r * cos(t * TAU), k))
    const rows = [ring(0.061, 0.003), ring(0.067, 0.013), ring(0.084, 0.013), ring(0.09, 0.003)]
    cloth(b, rows, (i, j) => [0xa1655e, 0xfff0d7, 0xf4decc, 0xa36c66][j])
    if (v.hi) for (let k of [0.067, 0.084]) embroider(b, ring(k, 0.011), 0xd6ac97)
  } else {
    const fan = curve(n, (t) =>
      curve(v.hi ? 17 : 9, (u) => {
        const x = 0.087 * (2 * t - 1)
        const h = Math.sqrt(Math.max(0, 0.087 ** 2 - x * x))
        return at(x, mix(-h, h, u), 0.006 + 0.0048 * sin(PI * u))
      }),
    )
    cloth(b, fan, (i, j) => {
      const x = (2 * j) / (n - 1) - 1,
        y = (i / (fan[0].length - 1)) * 2 - 1
      return y * Math.sqrt(1 - x * x) > 0.36 * x * x - 0.115 ? 0xe6362e : 0xfff0d7
    })
    const outline = curve(n, (t) => at(0.087 * sin(t * TAU), 0.087 * cos(t * TAU), 0.008))
    const lip = curve(n, (t) => at(0.082 * (2 * t - 1), 0.031 * sq(2 * t - 1) - 0.0085, 0.012))
    stitch(b, outline, 0.0058, 0x241e30)
    stitch(b, lip, 0.0054, 0x271827)
    const handle = curve(9, (t) => curve(4, (u) => at(0.022 * (u - 0.5), -0.081 - 0.061 * t, 0.0043)))
    cloth(b, handle, 0xe9dfca)
    for (let i of [0, 3])
      stitch(
        b,
        handle.map((row) => row[i]),
        0.0015,
        0x503b43,
      )
    if (v.hi) embroider(b, outline, 0xb7a798)
  }
}
function cherryVest(b, v, cut) {
  const { at, hem } = cut,
    { top, hi, mid } = v
  const wine = 0x5c1526
  const inset = curve(count(v, 18, 8, 4), (t) =>
    curve(count(v, 15, 7, 3), (u) => {
      const y = 0.48 + 0.089 * t,
        a = (2 * u - 1) * (0.018 + 0.65 * t)
      return at(a, y, 0.0064)
    }),
  )
  b.skin(inset, (i, j) => tint(v.skin, 0.75 + 0.176 * (1 - j / inset.length)), skin, true, false)
  for (const s of sides) {
    const sections = curve(count(v, 29, 15, 7), (t) =>
      curve(count(v, 11, 6, 3), (u) => {
        const away = smooth(t * 3.1)
        const a = mix(0.036 + 0.485 * u, PI, t)
        const w = 0.083 + 0.018 * u,
          d = 0.114 + 0.002 * u
        const x = s * w * sin(a)
        const p = V(x, 0.51 + 0.078 * u + 0.01 * t, -d * cos(a))
        const edge = at(s * (0.012 + 0.536 * u), 0.48 + 0.071 * u, 0.01)
        edge.y += 0.007 * u
        p.lerp(edge, 1 - away)
        p.y += 0.005 * sin(a * 2.7) * u
        return p
      }),
    )
    cloth(b, sections, (i, j) =>
      tint(top, 0.97 + (0.134 * i) / (sections[0].length - 1) - (0.12 * j) / sections.length),
    )
    const lip = sections.map((row) => row.at(-1))
    const lining = lip.map((p) => V(p.x * 0.9, p.y - 0.006, p.z * 0.91))
    cloth(b, [lip, lining, lining.map((p) => V(p.x * 0.86, p.y - 0.044, p.z * 0.88))], tint(wine, 0.83))
    if (mid) {
      stitch(b, lip, 0.005, wine)
      stitch(b, sections[0], 0.0032, wine)
      const hole = curve(hi ? 31 : 10, (t) => {
        const a = s * (0.888 + 0.339 * cos(PI * t))
        return at(a, 0.388 + 0.138 * t, 0.005)
      })
      stitch(b, hole, 0.005, wine)
      const princess = curve(hi ? 35 : 13, (t) =>
        at(s * (0.788 - 0.245 * sin(t * PI) + 0.121 * t), mix(hem + 0.014, 0.466, t), 0.0025),
      )
      // A shaped side panel curves in at the waist. The pale binding
      // follows the same princess seam around the armhole.
      const gore = curve(hi ? 29 : 14, (t) =>
        curve(hi ? 12 : 6, (u) => {
          const arc = 0.788 - 0.245 * sin(t * PI) + 0.121 * t
          return at(s * mix(arc, PI - arc, u), mix(hem + 0.014, 0.466 - 0.117 * sin(PI * u), t), 0.005)
        }),
      )
      cloth(b, gore, (i, j) => tint(wine, 1.36 * gore[j][i].shade))
      stitch(b, princess, 0.0052, wine)
      stitch(b, gore.map((r) => r[0]), 0.0034, 0xffbd9d)
      stitch(b, gore.map((r) => r.at(-1)), 0.0044, 0xce746f)
      if (hi) {
        embroider(
          b,
          sections.map((row) => row.at(-2)),
          0xd46a6a,
        )
        embroider(
          b,
          princess.map((p) => V(p.x - s * 0.003, p.y, p.z - 0.0034)),
          0xcd6b65,
        )
        embroider(
          b,
          hole.map((p) => V(p.x - s * 0.004, p.y, p.z - 0.005)),
          0xc6666b,
        )
      }
    }
  }
  const placket = (t) =>
    at(-0.61 * (1 - smooth(t * 2.7)) + 0.079 * sin(t * PI), mix(hem + 0.006, 0.486, t), 0.006)
  fastening(b, v, placket, 0xbcb2b2)
  if (hi)
    for (let s of sides) {
      const strip = curve(55, (t) => {
        const p = placket(t)
        return V(p.x + s * 0.013, p.y, p.z - 0.001)
      })
      embroider(b, strip, 0xe36c73, 0.00091, 0.0075)
    }
}
function pinkWrap(b, v) {
  const { hi, mid } = v,
    c = 0xe7bbb2
  const n = count(v, 40, 18, 10)
  // The split opens toward the hem. A separate facing closes the edge
  // along both sides of the metal pull, leaving the shorts visible below.
  function skirt(a, t, lift = 0) {
    const x = sin(a),
      z = cos(a),
      edge = x * x
    const drape = 0.0031 * sin(6 * a + 0.16) + 0.0023 * cos(4 * a + 2 * t) + 0.0021 * sin(9 * a - t)
    const fold =
      0.007 * sin(a * 5 - 0.21 + t * 2) * smooth((t - 0.3) / 0.6) * x * x +
      0.007 * peak((t - 0.41 - 0.15 * x) / 0.053) * sq(sin(2 * a)) -
      0.005 * peak((t - 0.48 - 0.15 * x) / 0.04) * x * x
    const w = 0.164 + 0.042 * smooth(t * 3.546) + 0.026 * t + lift + fold
    const d = 0.129 + 0.037 * smooth(t * 2.968) + lift + fold
    return V(
      x * (w + drape) * (1 + 0.097 * z * z),
      0.085 - 0.287 * t + 0.008 * x + 0.006 * sin(3 * a + 1.1 * t),
      -z * (d + drape) * (1 + 0.279 * edge),
    )
  }
  const width = (t) => 0.0005 + 0.171 * smooth((t - 0.404) / 0.65)
  const rows = curve(count(v, 18, 9, 5), (t) =>
    curve(n + 1, (u) => skirt(mix(width(t), TAU - width(t), u), t)),
  )
  cloth(b, rows, (i, j) =>
    tint(
      c,
      0.93 + 0.05 * sin((i * TAU * 7) / n) + 0.034 * sin(i * 0.783 + j * 0.44) - 0.16 * peak((j - 0.3) / 1.7),
    ),
  )
  const hem = rows.at(-1)
  cloth(b, [hem, hem.map((p) => V(p.x * 0.958, p.y + 0.003, p.z * 0.954))], tint(c, 0.53))
  for (let i of [0, -1]) {
    const edge = rows.map((r) => r.at(i))
    cloth(b, [edge, edge.map((p) => V(p.x * 0.961, p.y, p.z + 0.011))], tint(c, 0.569))
    if (mid) stitch(b, edge, 0.0027, tint(c, 0.58))
  }
  if (!mid) return
  stitch(b, hem, 0.0048, 0x9b5761)
  const waist = curve(5, (t) => curve(n + 1, (u) =>
    skirt(TAU * u, 0.036 + 0.116 * t, 0.006 + 0.006 * sin(PI * t))))
  cloth(b, waist, (i, j) => tint(0xb16767, [0.58, 1.07, 0.96, 0.88, 0.58][j]))
  stitch(b, waist.at(-1), 0.003, 0x732f43)
  stitch(b, curve(hi ? 18 : 8, (t) => skirt(0, t * 0.389, 0.009)), 0.005, 0x824750)
  if (hi) {
    embroider(
      b,
      rows.at(-2).map((p) => V(p.x * 1.009, p.y - 0.007, p.z * 1.009)),
      0xffefe3,
    )
    const opening = curve(43, (t) => skirt(0, t * 0.389, 0.004))
    for (let i = 0; i < opening.length; i += 2) {
      const p = opening[i]
      b.box(0.0016 * sin(i), p.y, p.z, 0.0077, 0.0023, 0.0033, 0xba9e92, 0, METAL)
    }
  }
  const p = skirt(0, 0.387, 0.009)
  b.box(0, p.y, p.z, 0.019, 0.032, 0.006, 0xa88d84, 0.002, METAL)
  b.ring(0, p.y - 0.014, p.z - 0.006, 0.01, 0.014, 0.003, 0xdcc4a4, METAL, 10, 4)
  for (let s of sides) {
    // Gusseted side pockets under the existing skirt tabs.
    const pocket = curve(hi ? 9 : 6, (t) =>
      curve(hi ? 11 : 6, (u) =>
        skirt(s * (0.737 + 0.876 * u), 0.32 + t * (0.451 - 0.041 * sq(2*u - 1)),
          0.006 + 0.026 * sin(PI * t) ** 0.5 * sin(PI * u) ** 0.4)))
    cloth(b, pocket, (i, j) => tint(c, 0.72 + 0.27 * sin(PI * i / (pocket[j].length - 1))))
    stitch(b, pocket.at(-1), 0.0036, 0x934d53)
    for (const i of [0, -1]) stitch(b, pocket.map(r => r.at(i)), 0.003, 0x9d5757)
    const tab = curve(6, (t) =>
      curve(hi ? 11 : 6, (u) =>
        skirt(s * (0.704 + 0.924 * u), 0.272 + 0.213 * t + 0.054 * t * sin(PI * u), 0.009 + 0.032 * sin(PI * t / 2) * sin(PI * u) ** 0.4),
      ),
    )
    cloth(b, tab, (i, j) => tint(c, j === 0 || j === 5 ? 0.718 : 1.134))
    stitch(b, tab.at(-1), 0.004, 0x924e4f)
    const snap = skirt(s * 1.16, 0.473, 0.041)
    b.ball(snap.x, snap.y, snap.z, 0.012, 0.013, 0.012, 0x563737, leather, 8)
    b.ball(snap.x + s*0.005, snap.y, snap.z - 0.003, 0.01, 0.01, 0.01, 0xf0d4b0, METAL, 8)
    if (hi) {
      const wall = tab.map((row) => row.at(-1))
      stitch(b, wall, 0.002, tint(c, 0.6))
      for (let t of [0.341, 0.432]) {
        const p = skirt(1.47 * s, t, 0.014)
        b.ball(p.x, p.y, p.z, 0.004, 0.006, 0.006, 0xa87e6d, METAL, 10)
      }
      embroider(b, tab.at(-2), 0xffead5, 0.0011)
      embroider(
        b,
        curve(32, (t) => skirt(s * (width(t) + 0.051), t, 0.0027)),
        0xffe6d9,
      )
      stitch(
        b,
        curve(15, (t) => skirt(s * (width(t) + 0.041), t, 0.002)),
        0.0013,
        tint(c, 0.817),
      )
      stitch(
        b,
        curve(14, (t) => skirt(s * 1.512, t, 0.002)),
        0.0016,
        tint(c, 0.734),
      )
    }
  }
}
function highCollar(b, v, cut) {
  const { at, hem } = cut,
    { top, hi, mid } = v
  const neck = count(v, 36, 16, 9)
  // The unfastened shirt falls into a V. Carry the edges up into the
  // standing collar so the outer lip, the lining and the zip stay joined.
  const chest = (t, u) => {
    const a = (2*u-1) * (0.01 + 0.54*t + 0.55*smooth((t-0.77)/0.19))
    const p = at(a, 0.311 + 0.258*t, 0.007 - 0.008*smooth(t*2))
    p.z += 0.004 * peak((u-0.5) / 0.12) * sin(t * PI)
    return p.lerp(V(0.049*sin(a), 0.595, -0.043*cos(a)), smooth((t-0.886)/0.114))
  }
  const inset = curve(count(v, 21, 12, 6), t => curve(count(v, 15, 9, 5), u => chest(t, u)))
  b.skin(inset, (i, j) => {
    const x = 2 * i / (inset[j].length - 1) - 1
    const t = j / (inset.length - 1)
    const clavicle = t - 0.754 - 0.061 * abs(x)
    const hollow = 0.13 * peak(clavicle / 0.019) - 0.055 * peak((clavicle + 0.032) / 0.024)
    return tint(v.skin, 0.967 - 0.282 * x ** 4 - 0.21 * (1-t) ** 4 - hollow - 0.163 * t ** 10)
  }, skin, true, false)
  // Flared stand collar with a doubled upper edge and a folded front.
  const profile = [
    [0.484, 0.117, 0.127, 0.573],
    [0.502, 0.126, 0.133, 0.744],
    [0.516, 0.134, 0.132, 0.926],
    [0.544, 0.142, 0.136, 0.97],
    [0.619, 0.164, 0.149, 1.015],
    [0.638, 0.174, 0.155, 1.10],
    [0.644, 0.171, 0.154, 1.012],
    [0.64, 0.15, 0.142, 0.556],
    [0.616, 0.143, 0.137, 0.45],
    [0.568, 0.098, 0.087, 0.419],
    [0.556, 0.07, 0.058, 0.426],
  ]
  const layers = hi ? profile : profile.filter((_, i) => [0, 2, 4, 6, 8, 10].includes(i))
  function point(a, j) {
    const [y, w, d] = layers[j],
      lift = smooth((y - 0.496) / 0.134)
    const bias = 0.009 * sin(2 * a + 0.41) + 0.003 * cos(a * 3)
    return V(
      sin(a) * w + bias - 0.016 * lift,
      y + 0.017 * sin(a) - 0.006 * cos(a) + 0.002 * sin(a * 3) - 0.037 * lift * max(0, cos(a)) ** 2,
      -cos(a) * (d + 0.008 * sin(a * 2)) - 0.013 * lift - (j > (hi ? 6 : 3) ? -0.013 : 0.025) * (1-lift) * max(0,cos(a)),
    )
  }
  const rows = layers.map(([y], j) => curve(neck + 1, (t) => {
    const gap = 0.56 + 0.285 * smooth((y - 0.492) / 0.152)
    return point(mix(gap, TAU-gap, t), j)
  }))
  cloth(b, rows, (i, j) => tint(top, layers[j][3] * (0.954 + 0.051 * cos((i * TAU * 4) / neck))))
  const index = hi ? 6 : 3
  if (mid) {
    stitch(b, rows[index], 0.0056, 0x514961)
    if (hi) {
      embroider(
        b,
        rows[5].map((p) => V(p.x * 1.007, p.y - 0.005, p.z * 1.009)),
        0xe1dadd,
      )
      const inner = rows.slice(0, 7).map((row) => row.at(-2))
      stitch(b, inner, 0.0016, 0x736d7c)
      embroider(
        b,
        inner.map((p) => V(p.x + 0.003, p.y, p.z - 0.001)),
        0xd2c9c4,
      )
      for (let s of sides) {
        const seam = curve(36, (t) => at(s * (0.719 + 0.126 * cos(2 * PI * t)), mix(0.161, 0.472, t), 0.003))
        embroider(b, seam, 0xd3cdd5, 0.00081)
      }
    }
    stitch(b, rows[2], 0.0035, tint(top, 0.553))
  }
  for (const s of sides) {
    const side = s > 0 ? 0 : -1
    const inner = rows.map(r => r.at(side))
    const fold = inner.slice(0,index+1)
    const facing = curve(fold.length, t => {
      const x = t * (inner.length - 1 - index)
      const i = Math.floor(x)
      return inner.at(-1 - i).clone().lerp(inner.at(-2 - i), x-i)
    })
    cloth(b, [fold, facing], 0x6a6779)
    stitch(b, facing, 0.0048, 0x383344)
    const roll = curve(count(v, 17, 10, 5), t => curve(6, u => {
      const w = 0.155 * smooth(3 * t)
      const p = at(s * (0.365 * t + w * u), 0.311 + 0.175 * t,
        0.012 + (0.014 * sin(u * PI) - 0.005 * u) * smooth(t * 3))
      return p.lerp(inner[0].clone().lerp(rows[0].at(s > 0 ? 1 : -2), u * 0.42), t ** 5)
    }))
    cloth(b, roll, (i, j) => tint(top, [0.48, 0.73, 1.16, 1.18, 1, 0.75][i]))
    const lapel = [...roll.slice(0, -1).map(r => r[0]), ...inner.slice(0, index+1)]
    stitch(b, lapel, 0.0061, 0x373245)
    if (mid) {
      stitch(b, lapel.map(p => V(p.x + 0.004 * s, p.y, p.z - 0.003)), 0.0036, 0xc3b7c1)
    }
  }
  fastening(b, v, t => at(-0.048 * (1-t), mix(hem, 0.311, t), 0.008), 0x8c888a)
  if (hi) {
    for (let s of sides) {
      stitch(
        b,
        curve(18, (t) => at(s * (0.94 + 0.07 * sin(PI * t)), mix(0.16, 0.504, t), 0.003)),
        0.0024,
        tint(top, 0.732),
      )
    }
  }
}
// Sweep three twisted strands along the centerline. The transverse frame
// is carried forward by projecting it onto each successive normal plane.
function braid(b, v, path, r, turns) {
  const c = 0x89699d
  if (!v.hi) {
    stitch(b, path, r, c, CLOTH, v.mid ? 8 : 5)
    return
  }
  const strands = [[], [], []]
  let axis = V(0, 0, 1)
  for (let i = 0; i < path.length; i++) {
    const p = path[i],
      dir = path[min(path.length - 1, i + 1)]
        .clone()
        .sub(path[max(0, i - 1)])
        .normalize()
    if (abs(axis.dot(dir)) > 0.98) axis = V(1, 0, 0)
    axis.addScaledVector(dir, -axis.dot(dir)).normalize()
    const across = dir.clone().cross(axis)
    for (let k = 0; k < 3; k++) {
      const a = TAU * ((turns * i) / (path.length - 1) + k / 3)
      strands[k].push(
        p
          .clone()
          .addScaledVector(axis, r * 0.463 * sin(a))
          .addScaledVector(across, r * 0.463 * cos(a)),
      )
    }
  }
  for (let k = 0; k < 3; k++) {
    const line = strands[k]
    stitch(b, line, r * 0.574, [0xaa83c0, 0x6a4e84, 0x8c66a2][k], CLOTH, 9)
    const strand = line.map((p, j) => p.clone().lerp(path[j], -1.24))
    stitch(b, strand, r * 0.056, 0xb498c3, CLOTH, 4)
  }
}
function purpleKnot(b, v) {
  const { hi, mid } = v
  for (let j = 0; j < 2; j++) {
    const loop = curve(count(v, 88, 31, 16), (t) => {
      let a = t * TAU
      return V(
        0.198 * sin(a),
        0.044 + j * 0.054 + 0.011 * cos(2 * a) + 0.007 * sin(a),
        -0.154 * cos(a) * (1 + 0.136 * sq(sin(a))),
      )
    })
    braid(b, v, loop, 0.032, 11)
  }
  const knot = curve(count(v, 65, 21, 11), (t) => {
    const a = TAU * t
    return V(
      -0.024 + 0.065 * sin(a) - 0.024 * cos(a),
      -0.017 + 0.119 * cos(a),
      -0.239 + 0.025 * cos(2 * a) - 0.036 * sin(a),
    )
  })
  braid(b, v, knot, 0.035, 7)
  for (let s of sides) {
    const tail = curve(count(v, 39, 14, 7), (t) => {
      const x = 0.033 + 0.074 * t + 0.044 * t * t + 0.029 * s * (1 + 0.321 * t)
      return V(x, 0.094 - t * (0.372 - 0.019 * s), -0.213 - 0.062 * sin(2.94 * t) - 0.088 * t * t)
    })
    const first = b.p.length
    braid(b, v, tail, 0.026, 5)
    const p = tail.at(-1)
    if (mid)
      b.place(p.x, p.y, p.z, [0.343, 0, 0.37], () => {
        b.lathe(
          0,
          0,
          0,
          [
            [-0.032, 0.028],
            [-0.014, 0.024],
            [0.009, 0.026],
          ],
          0x675573,
          CLOTH,
          10,
        )
        if (hi)
          for (let k = 0; k < 13; k++) {
            const a = (k * TAU) / 13
            stitch(
              b,
              [
                V(0.023 * sin(a), -0.018, 0.023 * cos(a)),
                V(0.027 * sin(a), -0.039 + 0.005 * sin(k * 7.82), 0.027 * cos(a)),
              ],
              0.0042,
              0x99809d,
            )
          }
      })
    if (mid) (b.swingTails ??= []).push({ first, end: b.p.length, s })
  }
  braid(
    b,
    v,
    curve(count(v, 40, 16, 9), (t) =>
      V(0.016 + 0.051 * sin(TAU * t), 0.081 + 0.039 * cos(TAU * t), -0.216 + 0.046 * sin(TAU * t)),
    ),
    0.032,
    4,
  )
}
function indigoWrap(b, v) {
  const n = count(v, 38, 19, 10),
    c = 0x3e465f
  function skirt(a, t) {
    const x = sin(a),
      z = cos(a)
    const sweep = 0.061 * t * t
    const radius = 0.19 + 0.054 * smooth(t * 4.3) + 0.096 * t + 0.017 * t * cos(6 * a - t * 1.76)
    const lift = 0.167 * max(0, z) ** 8 * t
    return V(
      radius * x + sweep,
      t * (-0.405 + 0.053 * cos(a * 1.8)) + 0.054 + lift + 0.013 * sin(2 * a - 0.628 * t),
      -(0.146 + 0.151 * t + 0.012 * cos(7 * a)) * z + 0.064 * t * t,
    )
  }
  const rows = curve(count(v, 16, 9, 5), (t) =>
    curve(n + 1, (u) => {
      const gap = 0.023 + 0.183 * t * t
      return skirt(mix(gap, TAU - gap, u), t)
    }),
  )
  cloth(b, rows, (i, j) => tint(c, 0.879 + 0.107 * sin((i * TAU * 6) / n - j * 0.11) + 0.047 * cos(j * 0.73)))
  const hem = rows.at(-1)
  cloth(b, [hem, hem.map((p) => V(0.963 * p.x, p.y + 0.006, 0.96 * p.z))], 0x212334)
  if (v.mid) {
    for (let side of [0, -1])
      stitch(
        b,
        rows.map((r) => r.at(side)),
        0.0043,
        0x242a3e,
      )
    stitch(b, hem, 0.0032, 0x24293c)
  }
  if (v.hi) {
    embroider(
      b,
      hem.map((p) => V(p.x * 1.003, p.y + 0.006, p.z * 1.006)),
      0x85859c,
      0.0012,
      0.011,
    )
    for (let j of [7, 15, n - 7, n - 15]) {
      const facing = rows.map((row) => row[j])
      stitch(b, facing, 0.0022, 0x262940)
      embroider(
        b,
        facing.map((p) => V(p.x * 1.008, p.y, p.z * 1.008)),
        0x827d96,
        0.00102,
        0.011,
      )
    }
  }
  const waist = curve(7, (t) =>
    array(n, (i) => {
      const a = (i * TAU) / n
      const w = 0.183 + 0.034 * t * t,
        d = 0.13 + 0.021 * t * t
      return V(
        w * sin(a),
        0.004 + 0.142 * t + 0.026 * cos(3 * a - 0.628) * t * t + 0.016 * sin(2 * a),
        -d * cos(a),
      )
    }),
  )
  cloth(b, waist, (i, j) => tint(c, 0.88 + 0.029 * j + 0.061 * sin(((6 * i) / n) * TAU)), true)
  if (v.hi) stitch(b, [...waist.at(-1), waist.at(-1)[0]], 0.0025, 0x2d3246)
  purpleKnot(b, v)
}
function bareArm(b, v, s) {
  const slim = v.character === 'sakura',
    scale = slim ? 0.875 : 1
  const rows = [
    [-0.328, 0.022, 0.021, 0, 0.817],
    [-0.317, 0.036, 0.034, 0.002, 0.89],
    [-0.301, 0.043, 0.044, 0.006, 0.886],
    [-0.276, 0.043, 0.043, 0.004, 0.954],
    [-0.246, 0.041, 0.045, -0.004, 1],
    [-0.217, 0.043, 0.049, -0.003, 0.98],
    [-0.194, 0.047, 0.054, -0.003, 0.975],
    [-0.152, 0.051, 0.056, -0.004, 0.992],
    [-0.129, 0.052, 0.054, 0.001, 1],
    [-0.093, 0.052, 0.057, 0.003, 0.917],
    [-0.064, 0.052, 0.057, 0.004, 0.944],
    [-0.028, 0.06, 0.062, 0.002, 1],
    [-0.006, 0.061, 0.061, 0.001, 0.999],
    [0.016, 0.055, 0.057, 0.001, 1],
    [0.036, 0.046, 0.048, 0, 1.012],
    [0.051, 0.032, 0.031, 0, 0.99],
    [0.06, 0.009, 0.009, 0, 0.94],
  ]
  const profile = v.hi ? rows : rows.filter((_, i) => [0, 2, 4, 7, 9, 12, 14, 16].includes(i))
  b.lathe(
    0,
    0,
    0,
    profile.map(([y, w, d, z]) => [y, w * scale, d * scale, -s * smooth((y + 0.054) / 0.11) * 0.016, z]),
    (i, j) => tint(v.skin, profile[j][4] - 0.083 * max(0, -s * sin((i * TAU) / v.n))),
    skin,
    v.n,
    (p, a) => {
      const t = peak((p.y + 0.134) / 0.072)
      p.z += 0.0031 * sin(a * 2) * t
      p.x += s * 0.0038 * cos(3 * a) * t
    },
  )
  if (slim) {
    b.ball(0, -0.301, 0.002, 0.058, 0.054, 0.058, 0xdebbb3, CLOTH, count(v, 18, 10, 6))
    const elbow = [
      [-0.321, 0.05, 0.05],
      [-0.312, 0.059, 0.058],
      [-0.29, 0.061, 0.06],
      [-0.251, 0.057, 0.056],
      [-0.24, 0.058, 0.056],
      [-0.236, 0.05, 0.05],
    ]
    b.lathe(
      0,
      0,
      0,
      elbow,
      (i, j) => tint(0xe7c3ba, [0.722, 0.921, 1, 0.97, 0.798, 0.711][j]),
      CLOTH,
      v.n,
      (p, a) => (p.y += 0.004 * sin(2 * a) + 0.008 * cos(a)),
    )
  }
}
export function teamArm(b, v, s) {
  const { character, hi, mid, n, top } = v
  const dark = character === 'naruto'
  if (!dark) bareArm(b, v, s)
  if (character === 'sakura') return
  const profile = dark
    ? [
        [-0.332, 0.042, 0.054, 0.76],
        [-0.31, 0.068, 0.071, 0.872],
        [-0.29, 0.073, 0.079, 0.95],
        [-0.271, 0.067, 0.067, 0.706],
        [-0.257, 0.076, 0.082, 0.942],
        [-0.229, 0.077, 0.082, 1.044],
        [-0.21, 0.067, 0.076, 0.786],
        [-0.196, 0.073, 0.08, 0.966],
        [-0.178, 0.072, 0.076, 0.999],
        [-0.141, 0.07, 0.073, 0.966],
        [-0.109, 0.072, 0.077, 0.916],
        [-0.092, 0.075, 0.078, 0.86],
        [-0.077, 0.072, 0.076, 0.781],
        [-0.062, 0.081, 0.081, 1.017],
        [-0.029, 0.079, 0.08, 0.987],
        [-0.002, 0.073, 0.078, 0.988],
        [0.019, 0.067, 0.067, 0.946],
        [0.037, 0.055, 0.059, 1.026],
        [0.058, 0.031, 0.034, 0.971],
        [0.064, 0.005, 0.006, 0.87],
      ]
    : [
        [-0.17, 0.073, 0.076, 0.55],
        [-0.169, 0.086, 0.092, 0.777],
        [-0.165, 0.09, 0.094, 0.869],
        [-0.152, 0.09, 0.092, 1.045],
        [-0.147, 0.087, 0.09, 0.921],
        [-0.124, 0.083, 0.086, 0.964],
        [-0.079, 0.077, 0.084, 0.964],
        [-0.056, 0.075, 0.08, 0.877],
        [-0.036, 0.079, 0.084, 1.077],
        [-0.009, 0.078, 0.076, 0.977],
        [0.024, 0.066, 0.068, 0.958],
        [0.048, 0.043, 0.051, 1.045],
        [0.063, 0.028, 0.029, 0.899],
        [0.067, 0.006, 0.007, 0.77],
      ]
  const rows = hi
    ? profile
    : profile.filter((_, i) => i === 0 || i === profile.length - 1 || i % (mid ? 2 : 4) === 1)
  const sections = rows.map(([y, w, d]) =>
    array(n, (i) => {
      let a = (i * TAU) / n
      const shoulder = smooth((y + 0.09) / 0.14)
      const fold = (0.0045 * cos(4 * a + 16 * y) + 0.0023 * sin(7 * a - 12 * y)) * (1 - 0.83 * shoulder)
      const shear = (dark ? 0.016 : 0.021) * sin(2 * a + 18 * y + s * 0.9) * (1 - shoulder)
      return V(
        (w + fold) * sin(a) - s * 0.016 * shoulder,
        y + shear + 0.005 * sin(4 * a + 14 * y),
        cos(a) * (d + fold),
      )
    }),
  )
  b.skin(
    sections,
    (i, j) => tint(top, rows[j][3] * (0.968 + 0.053 * sin((6.3 * i * 4) / n + j * 0.19))),
    CLOTH,
  )
  if (mid && !dark) {
    const lip = sections[1]
    if (hi) {
      embroider(b, closed(sections[3]), 0xded7d6, 0.0012)
      const stripe = sections.slice(2, -2).map((row) => row[Math.round(n * (s < 0 ? 0.739 : 0.261))])
      embroider(b, stripe, 0xe5ddd7, 0.00118)
    }
    stitch(b, [...lip, lip[0]], 0.0048, 0x524769)
  }
  if (hi) {
    const i = Math.round(n * (s < 0 ? 0.77 : 0.23))
    stitch(
      b,
      sections.slice(1, -2).map((row) => row[i]),
      0.00136,
      tint(top, 0.6),
    )
  }
  if (dark && s < 0 && mid) {
    b.place(s * 0.074, -0.068, 0.011, [0, -PI * 0.5, 0.16], () => {
      b.box(0, 0, 0, 0.078, 0.104, 0.012, 0x42353a, 0.004, leather)
      b.box(0, 0, 0.006, 0.065, 0.094, 0.006, 0x785046, 0.003, leather)
      if (hi) {
        for (let i of sides) {
          stitch(b, [V(0.026 * i, -0.041, 0.01), V(0.026 * i, 0.041, 0.01)], 0.00151, 0xb79070)
          b.ball(0, 0.036 * i, 0.009, 0.0036, 0.0036, 0.0023, steel, METAL, 6)
        }
      }
    })
  }
}
export function teamOutfit(b, v) {
  const cut = block(v)
  jacket(b, v, cut)
  crest(b, v, cut)
  switch (v.character) {
    case 'naruto':
      orangeJacket(b, v, cut)
      narutoHips(b, v)
      break
    case 'sakura':
      cherryVest(b, v, cut)
      pinkWrap(b, v)
      break
    case 'sasuke':
      highCollar(b, v, cut)
      indigoWrap(b, v)
      break
  }
}
