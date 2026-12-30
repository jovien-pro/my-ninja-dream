import { shapeLayers } from './figureVolume.js'
import { V, array, tint, mix, sin, cos, max, abs, PI, TAU, CLOTH, METAL, WOOD } from './geo.js'
import {
  trunk,
  sash,
  course,
  along,
  level,
  crease,
  vary,
  smooth,
  hump,
  sleeve,
  bareArm,
  bracer,
  jointed,
  SKIN,
  HIDE,
} from './streetFigure.js'

const sides = [-1, 1],
  brass = 0xc9974f,
  hide = 0x5a3a29,
  straw = 0xc19a5c
const has = (v, name) => v.wear.layers.includes(name)
const covered = (v) => has(v, 'vest') || has(v, 'coat')
// The dyed cloth is always the outermost garment. Below a coat or a work
// vest comes a plain shirt.
const shirt = (v) => (covered(v) ? v.lining : v.top)
const buttoned = (v) => ['traveller', 'herbalist', 'smith', 'porter'].includes(v.wear.garb)
const trimOf = (v) => (covered(v) ? v.wear.accent : tint(v.top, 0.62))

const around = (v) => level(v, 60, 32, 15, 8),
  detailed = (v) => level(v, true, true, false, false)
// The apron hangs just under the sash and never goes past the knees.
const apronSpan = (v) => [max(-0.43, v.wear.hem + 0.05), v.wear.belt + (v.wear.tie === 'bow' ? -0.03 : 0.012)]
// Up close the skirt is cut into even rows. Further away it only folds at the
// hips and the knees, and along the edges of the apron that lies over it.
function skirt(v) {
  const { hem, belt } = v.wear,
    fall = belt - hem
  if (detailed(v) || hem > -0.25)
    return along(level(v, Math.round(7 + fall * 26), Math.round(4 + fall * 9), 5, 3), (t) => mix(hem, belt, t))
  const folds = v.mid ? [-0.51, -0.43, -0.34, -0.15, -0.02] : [hem < -0.5 ? -0.43 : hem / 2, -0.02]
  if (has(v, 'apron')) folds.push(...apronSpan(v))
  const inside = [...new Set(folds)].filter((y) => y > hem + 0.04 && y < belt - 0.01)
  return [hem, ...inside.sort((p, q) => p - q), belt]
}
// At street distance put the sparse rings on the gathered waist, ribs
// and shoulder line instead of sampling the steep neckline at random.
const torso = (v) => !v.mid && !detailed(v)
  ? [v.wear.belt, mix(v.wear.belt, 0.31, 0.42), 0.31, 0.397, 0.473, 0.545]
  : along(level(v, 27, 16, 9, 6), (t) => mix(v.wear.belt, 0.545, t))
function shell(b, v, S) {
  const { wear, pants, mid } = v,
    n = around(v)
  const lower = wear.tucked || has(v, 'hakama') ? pants : shirt(v),
    open = !buttoned(v)
  const part = (heights, color, dark) => {
    const rows = heights.map((y) => {
      // An open collar leaves room for the skin at the base of the neck.
      const neck = open ? 0.007 * smooth((y - 0.49) / 0.03) : 0
      return array(n, (i) => {
        const a = (-i * TAU) / n
        // Trousers take over below the seat. The front sinks between the thighs.
        const seat = wear.tucked ? (0.02 + 0.034 * max(0, cos(a))) * smooth((0.03 - y) / 0.09) : 0
        return S.at(a, y, -neck - seat)
      })
    })
    b.skin(rows, (i, j) => tint(color, rows[j][i].shade * (dark && j === 0 ? 0.8 : 1)), CLOTH)
    return rows
  }
  const rows = part(skirt(v), lower, true)
  part(torso(v), shirt(v))
  strain(b, v, S, lower)
  if (!mid || wear.tucked) return
  const lining = rows[0].map((p) => {
    const q = p.clone()
    q.x *= 0.93
    q.z *= 0.93
    q.y += 0.03
    return q
  })
  b.skin([lining, rows[0]], tint(v.lining, 0.52), CLOTH)
  // The left front crosses over the right one all the way down. From a few steps
  // away an apron hides it.
  if (has(v, 'hakama') || (has(v, 'apron') && !detailed(v))) return
  const edge = course([
    [0.42, S.belt - 0.012],
    [0.4, mix(S.belt, wear.hem, 0.5)],
    [0.52, wear.hem + 0.004],
  ])
  sash(b, v, S, edge, 0.02, 0.0015, tint(lower, 0.8), { thick: 0.004, n: level(v, 18, 10, 5, 3) })
}

// Folds drawn where the cloth is held: at the armpits, above the belt and
// down the skirt.
function strain(b, v, S, lower) {
  const y = S.belt,
    top = tint(shirt(v), 0.68),
    low = tint(lower, 0.7)
  for (const s of sides) {
    for (const [a0, y0, a1, y1, w, bow] of [
      [1.22, 0.395, 0.74, 0.345, 0.0048, 0.05],
      [1.28, 0.365, 0.86, 0.295, 0.004, 0.05],
      [1.9, 0.4, 2.45, 0.36, 0.0048, -0.05],
      [1.86, 0.365, 2.3, 0.3, 0.004, -0.05],
      [0.95, y + 0.05, 1.3, y + 0.115, 0.0044, 0.04],
      [1.5, y + 0.05, 1.36, y + 0.13, 0.004, 0.03],
      [2.15, y + 0.05, 2.0, y + 0.12, 0.0044, 0.03],
      [2.7, y + 0.05, 2.85, y + 0.105, 0.0038, 0.03],
    ])
      crease(b, v, S.at, [a0 * s, y0], [a1 * s, y1], w, top, bow * s)
    if (S.hem > -0.12) continue
    const fall = y - S.hem
    for (const [a, from, to, drift, w] of [
      [0.72, 0.1, 0.52, 0.09, 0.0046],
      [1.16, 0.09, 0.74, 0.07, 0.0052],
      [1.75, 0.1, 0.6, -0.05, 0.0046],
      [2.3, 0.09, 0.8, 0.05, 0.0054],
      [2.86, 0.12, 0.55, -0.05, 0.0046],
      [0.98, 0.62, 0.95, -0.05, 0.0046],
      [2.0, 0.6, 0.95, 0.05, 0.0046],
    ])
      crease(b, v, S.at, [a * s, y - from * fall - 0.02], [(a + drift) * s, y - to * fall], w, low, 0.03 * s)
  }
}
// Dyed motifs, pasted flat onto the cloth. Sizes are measured on the surface.
const motifs = {
  blossom: (add) => {
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5
      add(array(7, (j) => {
        const t = (j / 6 - 0.5) * 2,
          r = 0.36 + 0.64 * Math.sqrt(max(0, 1 - t * t)) - (j === 3 ? 0.12 : 0)
        return [r * sin(a + t * 0.55), r * cos(a + t * 0.55)]
      }), 0.13, a)
    }
  },
  leaf: (add) => {
    for (const [a, k] of [[0, 1], [0.95, 0.72], [-0.95, 0.72]])
      add(
        [[0, 0.12], [0.2, 0.45], [0.13, 0.78], [0, 1], [-0.13, 0.78], [-0.2, 0.45]].map(
          ([x, y]) => [k * (x * cos(a) + y * sin(a)), k * (y * cos(a) - x * sin(a))],
        ),
      )
  },
  dot: (add) => add(array(9, (i) => [0.42 * sin((i * TAU) / 9), 0.42 * cos((i * TAU) / 9)])),
  arc: (add) => {
    for (const r of [1, 0.62]) {
      const m = 8
      for (let i = 0; i < m; i++) {
        const [a, c] = [i, i + 1].map((k) => (k / m - 0.5) * PI)
        add(
          [
            [r * sin(a), r * cos(a)],
            [r * sin(c), r * cos(c)],
            [(r - 0.17) * sin(c), (r - 0.17) * cos(c)],
            [(r - 0.17) * sin(a), (r - 0.17) * cos(a)],
          ],
        )
      }
    }
  },
}
export function printed(b, v, surface, name, spots, color) {
  // From a few steps away only the large flowers still read.
  const near = v.hi || v.host
  if (!v.mid || (!near && name !== 'blossom')) return
  for (const [a, y, size, turn = 0] of near ? spots : spots.filter((_, i) => i % 5 < 4)) {
    const c = surface(a, y, 0.0012),
      radius = max(0.03, Math.hypot(c.x, c.z)),
      dir = Math.sign(surface(a + 0.05, y, 0).x - c.x || 1)
    const point = ([u, w]) => {
      const x = size * (u * cos(turn) - w * sin(turn)),
        h = size * (u * sin(turn) + w * cos(turn))
      return surface(a + (dir * x) / radius, y + h, 0.0012)
    }
    motifs[name]((outline) => {
      const pts = outline.filter((_, i) => near || i % 2 === 0).map(point),
        m = point(outline.reduce((q, [x, h]) => [q[0] + x / outline.length, q[1] + h / outline.length], [0, 0]))
      const first = b.p.length / 3,
        n = m.clone().setY(0).normalize()
      for (const p of [m, ...pts]) b.add(p, n, color, CLOTH)
      for (let i = 0; i < pts.length; i++) b.idx.push(first, first + 1 + i, first + 1 + ((i + 1) % pts.length))
    })
  }
}

function neck(b, v) {
  const { ne } = v.figure
  b.lathe(
    0,
    0,
    0,
    [
      [0.52, 0.056 * ne, 0.05 * ne, 0, 0.006],
      [0.552, 0.052 * ne, 0.049 * ne, 0, 0.005],
      [0.59, 0.0505 * ne, 0.049 * ne, 0, 0.003],
      [0.657, 0.051 * ne, 0.05 * ne],
    ],
    (i, j) => tint(v.skin, [0.9, 0.95, 0.92, 0.74][j]),
    SKIN,
    level(v, 22, 16, 10, 6),
  )
}
// Bare skin or a plain undershirt inside the crossed collar.
function throat(b, v, S, low) {
  const m = level(v, 13, 9, 5, 3)
  // The skin runs unbroken from the breastbone up to the jaw. Most rows sit
  // where the shoulders turn into the neck.
  const turn = [0.476, 0.489, 0.5, 0.511, 0.521, 0.53, 0.538, 0.547, 0.56]
  const heights =
    v.hi || v.host
      ? [
          low,
          mix(low, 0.464, 0.33),
          mix(low, 0.464, 0.67),
          0.464,
          ...(v.hi ? turn : turn.filter((_, i) => i !== 1 && i !== 3)),
          0.59,
          0.625,
        ]
      : along(level(v, 13, 9, 5, 4), (t) => mix(low, 0.625, t))
  const rows = heights.map((y) => {
    const a =
      y < 0.482
        ? mix(0.01, 0.36, (y - low) / (0.482 - low))
        : y < 0.522
          ? mix(0.36, 0.8, (y - 0.482) / 0.04)
          : mix(0.8, 1.5, min1((y - 0.522) / 0.035))
    return along(m, (u) => {
      const q = a * (1 - 2 * u)
      const bone = 0.0028 * Math.exp(-(((y - 0.489 - 0.018 * abs(q)) / 0.009) ** 2)) * smooth(abs(q) * 5)
      const p = S.at(q, y, 0.0025 + 0.001 * hump((y - 0.532) / 0.02) + bone)
      p.shade = 0.97 + 14 * bone - 0.18 * smooth((y - 0.585) / 0.04)
      return p
    })
  })
  b.skin(rows, (i, j) => tint(v.skin, rows[j][i].shade), SKIN, true, false)
}
function crossed(b, v, S) {
  // The fronts meet just under the collarbones.
  const open = v.slim ? 0.428 : 0.42,
    base = S.belt + 0.018
  throat(b, v, S, open - 0.03)
  const over = [
    [0.5, base],
    [0.34, mix(base, open, 0.5)],
    [-0.02, open],
    [-0.4, 0.482],
    [-0.86, 0.522],
    [-1.75, 0.551],
    [-PI - 0.05, 0.556],
  ]
  const under = [
    [-0.08, open - 0.024],
    [0.06, open + 0.01],
    [0.4, 0.482],
    [0.86, 0.522],
    [1.75, 0.551],
    [PI + 0.05, 0.556],
  ]
  const lift = (points, dy) => points.map(([a, y], i) => [a, y + dy * (i > points.length - 3 ? 0.55 : 1)])
  if (v.mid) {
    const inner = v.wear.garb === 'robe' ? 0xf4ecdc : v.lining
    for (const points of [lift(under, 0.021), lift(over, 0.021)])
      sash(b, v, S, course(points), 0.018, points.length > 6 ? 0.003 : 0.0015, inner, { thick: 0.004, ease: 6 })
  }
  const trim = trimOf(v)
  sash(b, v, S, course(under), 0.032, 0.002, trim, { thick: 0.006, ease: 6 })
  sash(b, v, S, course(over), 0.034, 0.0055, trim, { thick: 0.007, ease: 6 })
}
// A low standing collar with a turned edge and a short buttoned opening.
function standing(b, v, S) {
  const n = level(v, 30, 20, 11, 7),
    { ne } = v.figure,
    c = shirt(v)
  const profile = [
    [0.526, 0.074, 0.073],
    [0.54, 0.069, 0.069],
    [0.566, 0.066, 0.066],
    [0.574, 0.065, 0.065],
    [0.574, 0.06, 0.06],
    [0.545, 0.057, 0.057],
  ]
  const rows = profile.map(([y, w, d]) =>
    along(n, (t) => {
      const a = -0.09 - t * (TAU - 0.18)
      return V(w * ne * sin(a), y - 0.012 * max(0, cos(a)) ** 3, 0.003 - d * ne * cos(a))
    }),
  )
  b.skin(rows, (i, j) => tint(c, [0.86, 0.96, 1.05, 1.1, 0.62, 0.5][j]), CLOTH, true, false)
  if (!v.mid) return
  sash(b, v, S, course([[0.02, 0.3], [0.02, 0.42], [0.02, 0.535]]), 0.03, 0.002, tint(c, 0.86), {
    thick: 0.004,
    n: level(v, 10, 7, 4, 3),
  })
  if (!v.hi && !v.host) return
  for (const y of [0.33, 0.39, 0.45, 0.505]) {
    const p = S.at(0.02, y, 0.007)
    b.ball(p.x, p.y, p.z, 0.0055, 0.0055, 0.004, 0x8a6238, WOOD, v.hi ? 8 : 6)
  }
}

// Straight wound cloth: the creases run around the body and tighten at the
// knot. The band is slightly wider at the back.
function belt(b, v, S, y, height, lift, color, creases = 2, mat = CLOTH) {
  const n = level(v, 46, 28, 14, 8)
  const half = v.hi ? [0.2, 0.6, 0.94, 1] : v.host ? [0.35, 0.92, 1] : [0.7, 1]
  const profile = [...half.map((k) => -k).reverse(), ...half]
  const rows = profile.map((k, j) =>
    array(n, (i) => {
      const a = (-i * TAU) / n
      const edge = abs(k) === 1
      const q = edge ? -0.004 : lift + 0.004 + 0.0026 * creases * sin(k * 5.1 + 0.6 * sin(2 * a)) * (1 - k * k)
      const p = S.at(a, y + 0.5 * height * k * (1 + 0.1 * smooth(-cos(a))), q)
      p.shade = edge ? 0.5 : abs(k) > 0.9 ? 0.78 : 1 + 0.12 * k + 0.053 * sin(k * 5.1 + j)
      return p
    }),
  )
  b.skin(rows, (i, j) => tint(color, rows[j][i].shade), mat)
}
// Hanging end of a sash: thickness, a soft fold and a cut edge.
function tail(b, v, points, width, color, normal = V(0, 0, -1), mat = CLOTH) {
  const n = level(v, 11, 8, 5, 3)
  const curve = course(points.map((p) => p.toArray()))
  const rows = along(n, (t) => {
    const c = V(...curve(t)),
      dir = V(...curve(min1(t + 0.02))).sub(V(...curve(max(0, t - 0.02)))).normalize()
    const across = dir.clone().cross(normal).normalize(),
      out = across.clone().cross(dir).normalize()
    const w = width * (0.42 + 0.58 * smooth(t * 2.4)) * 0.5
    return [
      [-1, 0],
      [-0.55, 0.004],
      [0, 0.0015 + 0.004 * sin(t * 6)],
      [0.55, 0.004],
      [1, 0],
      [0.55, -0.003],
      [-0.55, -0.003],
    ].map(([u, h]) => c.clone().addScaledVector(across, u * w).addScaledVector(out, h))
  })
  b.skin(rows, (i, j) => tint(color, (i > 4 ? 0.6 : 0.92 + 0.1 * sin(i * 1.6)) * (j > n - 2 ? 0.82 : 1)), mat)
}
const min1 = (t) => (t > 1 ? 1 : t)
// One loop of a bow, a flattened cloth tube that opens towards its end.
function loop(b, v, p, dir, up, size, depth, color) {
  const n = level(v, 12, 9, 6, 4),
    m = level(v, 14, 10, 7, 5)
  const out = dir.clone().cross(up).normalize()
  const rows = along(n, (t) => {
    const w = size * (0.16 + 0.4 * smooth(t * 1.5)) * (1 - 0.2 * smooth((t - 0.8) * 5)),
      d = depth * (0.35 + 0.65 * sin(PI * min1(t * 0.86 + 0.1)))
    const c = p
      .clone()
      .addScaledVector(dir, size * t)
      .addScaledVector(up, -0.14 * size * t * t)
    return array(m, (i) => {
      const a = (i * TAU) / m
      const pinch = 1 + 0.16 * cos(3 * a) * (1 - t)
      return c
        .clone()
        .addScaledVector(up, w * cos(a) * pinch)
        .addScaledVector(out, d * sin(a) * pinch)
    })
  })
  b.skin(rows, (i, j) => tint(color, 0.82 + 0.2 * (j / (n - 1)) + 0.06 * cos((i * TAU * 3) / m)), CLOTH)
  const end = rows.at(-1),
    c = end.reduce((s, q) => s.add(q), V()).divideScalar(m)
  b.skin(
    [end, end.map((q) => q.clone().lerp(c, 0.55).addScaledVector(dir, -0.144 * size))],
    tint(color, 0.5),
    CLOTH,
  )
}
function bow(b, v, S, color, size = 0.105) {
  const p = S.at(PI, S.belt + 0.01, 0.03)
  const up = V(0, 1, 0)
  if (v.mid)
    for (const s of sides)
      tail(
        b,
        v,
        [p.clone(), S.at(PI + s * 0.1, S.belt - 0.09, 0.034), S.at(PI + s * 0.2, S.belt - 0.23, 0.036)],
        0.075,
        tint(color, 0.92),
        V(0, 0, 1),
      )
  for (const s of sides) loop(b, v, p, V(s, 0.12, 0.12).normalize(), up, size, 0.034, color)
  b.ball(p.x, p.y, p.z + 0.012, 0.026, 0.034, 0.024, tint(color, 1.1), CLOTH, level(v, 14, 10, 7, 5), (q, a) => {
    q.x *= 1 + 0.06 * cos(6 * a)
  })
}
// A twisted cord with a flat knot and two short ends.
function cord(b, v, S, y, r, color, a0 = 0.35, ends = 0.13) {
  const n = level(v, 45, 27, 13, 8),
    m = level(v, 7, 5, 4, 3)
  for (const k of v.mid ? [-0.6, 0.6] : [0])
    b.pipe(
      along(n, (t) => S.at(a0 + t * TAU, y + k * r * 1.7, r * 0.72)),
      r,
      (i, j) => tint(color, 0.9 + 0.14 * sin(j * 2.1 + i * 0.9)),
      CLOTH,
      m,
    )
  if (!v.mid) return
  const p = S.at(a0, y, r * 1.7)
  b.ball(p.x, p.y, p.z, r * 2.1, r * 1.9, r * 1.5, tint(color, 1.06), CLOTH, level(v, 10, 8, 6, 4))
  for (const s of sides) {
    const q = S.at(a0 + s * 0.07, y - ends, r * 1.6)
    b.pipe([p, S.at(a0 + s * 0.07, y - ends * 0.45, r * 2.2), q], r * 0.72, color, CLOTH, m)
    b.pipe(
      [q, V(q.x, q.y - 0.016, q.z), V(q.x, q.y - 0.034, q.z)],
      [r * 1.1, r * 1.5, r * 1.8],
      tint(color, 1.12),
      CLOTH,
      m,
    )
  }
}
function buckle(b, v, S, y, height) {
  const p = S.at(0, y, has(v, 'bib') ? 0.03 : 0.014)
  b.place(p.x, p.y, p.z, 0, () => {
    const w = height * 0.62,
      h = height * 0.66
    b.pipe(
      along(level(v, 21, 15, 9, 5), (t) => {
        const a = t * TAU,
          c = cos(a),
          s = sin(a)
        return V(w * Math.sign(c) * abs(c) ** 0.5, h * Math.sign(s) * abs(s) ** 0.5, 0)
      }),
      0.0044,
      brass,
      METAL,
      level(v, 7, 6, 5, 4),
    )
    b.box(0, 0, -0.003, 0.0052, h * 2, 0.004, brass, 0.001, METAL)
  })
}
function tie(b, v, S) {
  const { tie: kind } = v.wear,
    y = S.belt,
    { obi } = v
  if (kind === 'bow') {
    belt(b, v, S, y + 0.012, 0.115, 0.014, obi, 1)
    if (v.mid) {
      belt(b, v, S, y + 0.012, 0.017, 0.02, tint(v.wear.accent, 0.95), 0)
      const p = S.at(0, y + 0.012, 0.027)
      b.ball(p.x, p.y, p.z, 0.012, 0.0095, 0.007, tint(v.wear.accent, 1.12), CLOTH, level(v, 10, 8, 6, 4))
    }
    bow(b, v, S, obi)
  } else if (kind === 'side') {
    belt(b, v, S, y, 0.056, 0.014, obi, 2)
    if (!v.mid) return
    const p = S.at(-0.72, y, 0.02)
    b.ball(p.x, p.y, p.z, 0.019, 0.022, 0.016, tint(obi, 1.08), CLOTH, level(v, 12, 9, 7, 5))
    for (const s of sides)
      tail(
        b,
        v,
        [p, S.at(-0.72 + 0.06 * s, y - 0.08, 0.026), S.at(-0.72 + 0.13 * s, y - 0.18 - 0.02 * s, 0.022)],
        0.05,
        obi,
      )
  } else if (kind === 'wrap') {
    // Porters and carpenters wind a broad cotton band over the shirt.
    belt(b, v, S, y + 0.018, 0.13, 0.009, obi, 3)
    if (!v.mid) return
    const wound = course([[1.5, y + 0.05], [0.4, y + 0.035], [-0.5, y - 0.005], [-1.2, y - 0.024]])
    sash(b, v, S, wound, 0.03, 0.013, tint(obi, 0.9), { thick: 0.004, n: level(v, 16, 10, 6, 4) })
  } else if (kind === 'leather') {
    belt(b, v, S, y, 0.042, 0.009, hide, 0, HIDE)
    if (v.mid) buckle(b, v, S, y, 0.042)
  } else if (kind === 'cord') cord(b, v, S, y, 0.0078, obi, has(v, 'coat') ? 0.05 : 0.4)
}

// An open panel laid over the garment. The border turns under, which gives
// the cloth a visible thickness from every side. Rows and columns are even, or
// placed by a list of fractions.
const spaced = (n) => (Array.isArray(n) ? n : along(n, (t) => t)),
  fractions = (list) => list.map((q) => (q - list[0]) / (list.at(-1) - list[0]))
// The turned border stops just short of the edge. Its corners would otherwise
// collapse into one point, without any normal.
const tucked = (t) => (t < 0 ? 0.01 : t > 1 ? 0.99 : t)
function sheet(b, v, S, { left, right, low, high, lift, color, mat = CLOTH, m, n, thick = 0.007, shape }) {
  const rows = [],
    inner = -thick
  const steps = [-1, ...spaced(n), 2]
  for (const t of steps) {
    const f = tucked(t)
    const cols = [-1, ...spaced(m), 2]
    rows.push(
      cols.map((u) => {
        const g = tucked(u)
        const y0 = mix(typeof low === 'function' ? low(g) : low, typeof high === 'function' ? high(g) : high, f)
        const a = mix(right(y0), left(y0), g)
        const border = t !== f || u !== g
        const p = S.at(a, y0, (border ? inner : 0) + (typeof lift === 'function' ? lift(a, y0) : lift))
        shape?.(p, a, y0)
        p.shade = (border ? 0.6 : 1) * p.shade
        return p
      }),
    )
  }
  b.skin(
    rows,
    (i, j) => (typeof color === 'function' ? color(rows[j][i], i, j) : tint(color, rows[j][i].shade)),
    mat,
    true,
    false,
  )
  return rows
}
// Further away, coats and vests are cut like the clothes below them.
const outer = (v, m, n, skirt) => {
  if (detailed(v)) return { m, n }
  const count = around(v),
    columns = array(count, (i) => (i * TAU) / count).filter((a) => a > 0.6 && a < TAU - 0.6)
  const chest = torso(v).filter((_, i) => (v.mid ? [2, 4, 6, 7] : [2, 3]).includes(i))
  return { m: fractions([0.36, ...columns, TAU - 0.36]), n: fractions([...skirt, ...chest, 0.538]) }
}
const stitched = (b, v, S, path, color, lift, r = 0.0014) => {
  if (v.hi) b.pipe(along(25, (t) => S.at(...path(t), lift)), r, color, CLOTH, 4)
}

const layers = {
  apron(b, v, S) {
    const c = v.wear.accent,
      [low, top] = apronSpan(v)
    if (!detailed(v)) {
      // The panel shares every fold of the skirt, which can't show through it.
      const step = TAU / around(v),
        half = v.mid ? 2 : 1,
        folds = [...skirt(v).filter((y) => y >= low && y < top), top]
      const panel = (k, heights, lift, color) =>
        sheet(b, v, S, {
          left: () => -k * step,
          right: () => k * step,
          low: heights[0],
          high: heights.at(-1),
          lift,
          color,
          m: 2 * k + 1,
          n: fractions(heights),
          thick: 0.012,
        })
      panel(half, folds, 0.021, c)
      belt(b, v, S, top + 0.006, 0.028, 0.019, tint(c, 0.92), 0)
      if (!v.mid) return
      panel(1, folds.slice(-3, -1), 0.027, tint(c, 0.93))
      if (v.wear.tie !== 'bow') bow(b, v, S, c, 0.06)
      return
    }
    const wide = (y) => 0.86 - 0.12 * smooth((top - y) / 0.1) + 0.05 * smooth(-y / 0.4)
    sheet(b, v, S, {
      left: (y) => -wide(y),
      right: wide,
      low: (g) => low + 0.012 * sin(g * PI),
      high: top,
      lift: 0.021,
      color: c,
      m: level(v, 24, 15),
      n: level(v, 15, 9),
      thick: 0.012,
    })
    belt(b, v, S, top + 0.006, 0.028, 0.019, tint(c, 0.92), 0)
    // Wide pocket with a turned hem, and the bow at the back.
    sheet(b, v, S, {
      left: () => -0.44,
      right: () => 0.44,
      low: top - 0.255,
      high: (g) => top - 0.115 - 0.006 * sin(g * PI),
      lift: 0.027,
      color: tint(c, 0.93),
      m: level(v, 13, 9),
      n: level(v, 6, 4),
      thick: 0.01,
    })
    stitched(b, v, S, (t) => [0.42 - 0.84 * t, top - 0.13], tint(c, 0.62), 0.0295)
    stitched(b, v, S, (t) => [0.8 - 1.6 * t, low + 0.026], tint(c, 0.62), 0.023)
    if (v.wear.tie !== 'bow') bow(b, v, S, c, 0.06)
  },
  tasuki(b, v, S) {
    for (const s of sides)
      sash(
        b,
        v,
        S,
        course([
          [s * 1.42, 0.315],
          [s * 1.06, 0.4],
          [s * 1.02, 0.485],
          [s * 1.62, 0.517],
          [s * 2.45, 0.43],
          [s * PI, 0.335],
          [s * 3.86, 0.275],
          [s * 4.86, 0.315],
        ]),
        0.021,
        s > 0 ? 0.012 : 0.009,
        v.wear.garb === 'hostess' ? tint(v.obi, 1.1) : v.lining,
        { thick: 0.005, n: level(v, 34, 22, 11, 7) },
      )
  },
  bib(b, v, S) {
    const c = 0x6b4632,
      low = -0.36
    const wide = (y) => mix(0.62, 1.12, smooth((0.36 - y) / 0.2)) - 0.12 * smooth(-y / 0.35)
    sheet(b, v, S, {
      left: (y) => -wide(y),
      right: wide,
      low: (g) => low - 0.014 * sin(g * PI),
      high: 0.385,
      lift: (a, y) => 0.013 + 0.03 * smooth((0.115 - y) / 0.09),
      color: (p) => tint(c, p.shade * (0.94 + 0.09 * sin(p.x * 31 + p.y * 17))),
      mat: HIDE,
      m: level(v, 22, 14, 8, 4),
      n: level(v, 24, 14, 7, 4),
      thick: 0.012,
    })
    for (const s of sides)
      sash(
        b,
        v,
        S,
        course([
          [s * 0.55, 0.37],
          [s * 0.66, 0.46],
          [s * 0.98, 0.517],
          [s * 1.9, 0.52],
          [s * 2.6, 0.42],
          [s * PI, 0.3],
          [s * 3.9, 0.17],
          [s * 4.35, S.belt],
        ]),
        0.026,
        s > 0 ? 0.01 : 0.007,
        tint(c, 0.82),
        { thick: 0.005, mat: HIDE, n: level(v, 30, 20, 10, 6) },
      )
    if (!v.mid) return
    for (const s of sides) {
      const p = S.at(s * 0.53, 0.362, 0.02)
      b.ball(p.x, p.y, p.z, 0.0085, 0.0085, 0.005, brass, METAL, level(v, 10, 8, 6, 4))
    }
    sheet(b, v, S, {
      left: () => -0.36,
      right: () => 0.36,
      low: 0.205,
      high: 0.305,
      lift: 0.019,
      color: tint(c, 1.14),
      mat: HIDE,
      m: level(v, 11, 8, 4, 3),
      n: level(v, 5, 4, 3, 2),
      thick: 0.009,
    })
    stitched(b, v, S, (t) => [0.33 - 0.66 * t, 0.216], 0xd0a877, 0.0205)
    stitched(b, v, S, (t) => [1.0 - 2 * t, low + 0.03], 0xd0a877, 0.0445)
  },
  vest(b, v, S) {
    const c = v.top,
      hem = v.wear.garb === 'angler' ? -0.06 : -0.13
    const open = (y) =>
      0.36 + 0.1 * smooth((y - 0.2) / 0.25) + 0.42 * smooth((y - 0.42) / 0.1) + 0.4 * smooth((y - 0.495) / 0.04)
    const flare = (y) => 0.022 + 0.026 * smooth((0.07 - y) / 0.17)
    sheet(b, v, S, {
      left: (y) => -TAU + open(y),
      right: (y) => -open(y),
      low: hem,
      high: 0.538,
      lift: (a, y) => flare(y),
      color: (p) => tint(c, p.shade),
      ...outer(v, level(v, 46, 28), level(v, 24, 14), along(3, (t) => mix(hem, S.belt, t))),
      thick: 0.012,
    })
    if (v.mid) {
      const edge = course([0.37, PI, TAU - 0.37].map((a) => [a, hem + 0.024]))
      sash(b, v, S, edge, 0.026, v.wear.garb === 'angler' ? 0.044 : 0.049, v.wear.accent, {
        thick: 0.004,
        n: level(v, 44, 28, 14, 8),
      })
    }
    const line = [
      [0.36, hem + 0.003],
      [0.37, 0.2],
      [0.5, 0.4],
      [0.84, 0.508],
      [1.75, 0.545],
      [PI + 0.05, 0.552],
    ]
    for (const s of sides)
      sash(b, v, S, course(line.map(([a, y]) => [a * s, y])), 0.042, flare, tint(v.wear.accent, 1.04), {
        thick: 0.009,
        n: level(v, 30, 20, 10, 6),
        ease: 6,
      })
  },
  coat(b, v, S) {
    const c = v.top,
      hem = -0.43
    const open = (y) =>
      0.3 +
      0.1 * smooth((0.1 - y) / 0.5) +
      0.12 * smooth((y - 0.2) / 0.25) +
      0.42 * smooth((y - 0.42) / 0.1) +
      0.4 * smooth((y - 0.495) / 0.04)
    const flare = (y) => 0.02 + 0.02 * smooth((0.06 - y) / 0.4)
    sheet(b, v, S, {
      left: (y) => -TAU + open(y),
      right: (y) => -open(y),
      low: hem,
      high: 0.538,
      lift: (a, y) => flare(y),
      color: (p) => tint(c, p.shade),
      ...outer(v, level(v, 50, 30), level(v, 32, 18), skirt(v).filter((y) => y >= hem)),
      thick: 0.013,
    })
    const line = [
      [0.4, hem + 0.004],
      [0.33, 0.06],
      [0.38, 0.26],
      [0.54, 0.42],
      [0.86, 0.51],
      [1.75, 0.546],
      [PI + 0.05, 0.553],
    ]
    for (const s of sides)
      sash(b, v, S, course(line.map(([a, y]) => [a * s, y])), 0.045, (y) => flare(y) + 0.004, tint(c, 0.68), {
        thick: 0.01,
        n: level(v, 40, 24, 12, 7),
        ease: 6,
      })
    if (!v.mid) return
    // A plaited cord holds the two fronts together.
    const p = S.at(0.33, 0.235, 0.034),
      q = S.at(-0.33, 0.235, 0.034)
    for (const o of [p, q]) b.ball(o.x, o.y, o.z, 0.008, 0.008, 0.007, v.wear.accent, CLOTH, 6)
    b.pipe(
      along(level(v, 13, 9, 6, 4), (t) => p.clone().lerp(q, t).add(V(0, -0.038 * sin(PI * t), -0.012 * sin(PI * t)))),
      0.0042,
      v.wear.accent,
      CLOTH,
      level(v, 6, 5, 4, 3),
    )
    const m = V(0, p.y - 0.038, p.z - 0.014)
    b.pipe(
      [m, m.clone().add(V(0, -0.03, 0)), m.clone().add(V(0, -0.075, 0.002))],
      [0.006, 0.004, 0.0095],
      tint(v.wear.accent, 1.1),
      CLOTH,
      level(v, 8, 6, 5, 4),
    )
  },
  // Pleated trousers tied over the jacket, cut like a divided skirt.
  hakama(b, v, S) {
    belt(b, v, S, S.belt, 0.05, 0.013, v.pants, 1)
    if (!v.mid) return
    belt(b, v, S, S.belt + 0.002, 0.018, 0.018, v.wear.accent, 0)
    const p = S.at(0, S.belt, 0.026)
    b.ball(p.x, p.y, p.z, 0.014, 0.012, 0.009, tint(v.wear.accent, 1.08), CLOTH, level(v, 10, 8, 6, 4))
    for (const s of sides)
      tail(
        b,
        v,
        [p, S.at(s * 0.1, S.belt - 0.06, 0.03), S.at(s * 0.16, S.belt - 0.15, 0.03)],
        0.026,
        v.wear.accent,
      )
  },
  lacing(b, v, S) {
    if (!v.mid) return
    for (const y of [S.belt + 0.075, S.belt - 0.035]) {
      const p = S.at(0.52, y, 0.008)
      b.ball(p.x, p.y, p.z, 0.0095, 0.0095, 0.007, v.wear.accent, CLOTH, level(v, 9, 7, 5, 4))
      for (const s of sides) {
        tail(
          b,
          v,
          [p, S.at(0.52 + s * 0.05, y - 0.03, 0.012), S.at(0.52 + s * 0.09, y - 0.075, 0.008)],
          0.015,
          v.wear.accent,
        )
        b.pipe(
          along(9, (t) => p.clone().add(V(s * 0.03 * sin(PI * t), 0.018 * sin(PI * 2 * t) - 0.004, -0.004))),
          0.0036,
          v.wear.accent,
          CLOTH,
          level(v, 6, 5, 4, 3),
        )
      }
    }
    sheet(b, v, S, {
      left: () => -0.95,
      right: () => -0.38,
      low: S.hem + 0.03,
      high: S.hem + 0.135,
      lift: 0.007,
      color: tint(v.top, 0.92),
      m: level(v, 9, 7, 4, 3),
      n: level(v, 5, 4, 3, 2),
      thick: 0.007,
    })
    stitched(b, v, S, (t) => [-0.4 - 0.53 * t, S.hem + 0.122], tint(v.top, 0.55), 0.0085)
  },
  shawl(b, v, S) {
    const n = level(v, 52, 32, 16, 9),
      m = level(v, 13, 9, 5, 3),
      c = v.wear.accent
    // Two points cross on the chest. The third one hangs between the shoulders.
    const edge = (a) => {
      const f = abs(a) / PI
      return mix(0.37, 0.425, smooth(f * 2.4)) - 0.2 * smooth((f - 0.58) / 0.42) ** 1.4
    }
    const at = (a, t, low = 0) => {
      const y = mix(0.558, edge(a), t),
        u = sin(a)
      const p = S.at(a, y, 0.012 + low + 0.066 * abs(u) ** 1.9 * smooth((0.55 - y) / 0.06) + 0.004 * sin(9 * a + 5 * t))
      p.shade = 0.92 + 0.12 * sin(9 * a + 5 * t) * t + 0.08 * t
      return p
    }
    const rows = [
      ...along(m, (t) => array(n, (i) => at((-i * TAU) / n + PI, t))),
      array(n, (i) => at((-i * TAU) / n + PI, 1, -0.012)),
    ].reverse()
    b.skin(rows, (i, j) => tint(c, rows[j][i].shade * (j === 0 ? 0.55 : 1)), CLOTH)
    if (!v.mid) return
    const p = S.at(0.02, 0.372, 0.024)
    b.ball(p.x, p.y, p.z, 0.021, 0.018, 0.015, tint(c, 1.08), CLOTH, level(v, 12, 9, 7, 5))
    for (const s of sides) tail(b, v, [p, S.at(s * 0.13, 0.318, 0.027), S.at(s * 0.3, 0.255, 0.018)], 0.052, c)
    if (v.hi) {
      // Knotted fringe along the hem.
      for (let i = 0; i < 40; i++) {
        const a = (-(i + 0.5) * TAU) / 40 + PI
        if (abs(a) < 0.3) continue
        const q = at(a, 1),
          d = q.clone().setY(0).normalize()
        b.pipe(
          [q, V(q.x + d.x * 0.003, q.y - 0.014, q.z + d.z * 0.003), V(q.x, q.y - 0.029, q.z)],
          [0.0032, 0.0024, 0.0036],
          tint(c, 1.16),
          CLOTH,
          4,
        )
      }
    }
  },
  scarf(b, v, S) {
    const c = v.wear.accent,
      n = level(v, 34, 24, 13, 8),
      m = level(v, 11, 8, 6, 4)
    for (const [y, r, h, tilt] of [
      [0.527, 0.082, 0.033, 0.2],
      [0.55, 0.064, 0.024, 0],
      [0.572, 0.072, 0.028, -0.12],
    ]) {
      const rows = along(n + 1, (t) => {
        const a = -t * TAU,
          x = sin(a),
          z = -cos(a)
        return array(m, (i) => {
          const q = (i * TAU) / m,
            f = h * (1 + 0.11 * sin(3 * q + 2 * a) + 0.05 * cos(5 * a))
          const R = r + f * 0.86 * cos(q)
          return V(x * R * 1.06, y + f * sin(q) + tilt * 0.12 * z, z * R)
        })
      })
      b.skin(rows, (i, j) => tint(c, 0.86 + 0.17 * sin((i * TAU) / m) + 0.05 * sin(j * 0.9)), CLOTH)
    }
    if (!v.mid) return
    for (const [a, y, w] of [[-0.42, 0.29, 0.088], [-0.12, 0.35, 0.074]])
      tail(b, v, [S.at(-0.4, 0.53, 0.02), S.at(a * 0.9, 0.45, 0.022), S.at(a, y, 0.018)], w, tint(c, 0.94))
  },
  towel(b, v, S) {
    const line = course([
      [0.42, 0.265],
      [0.46, 0.38],
      [0.7, 0.485],
      [1.5, 0.546],
      [PI, 0.558],
      [TAU - 1.5, 0.546],
      [TAU - 0.7, 0.485],
      [TAU - 0.44, 0.38],
      [TAU - 0.4, 0.3],
    ])
    const n = level(v, 48, 26, 14, 8),
      under = level(v, 5, 3, 2)
    const towelling = (i, j) =>
      j < 2 || j > n - 3 ? tint(v.obi, 1.05) : tint(0xefe6d0, i > under ? 0.88 : 0.95 + 0.05 * sin(j))
    sash(b, v, S, line, 0.052, 0.034, towelling, { thick: 0.01, n, ease: 6 })
  },
  pouch(b, v, S) {
    if (!v.mid) return
    const p = S.at(-1.12, S.belt - 0.035, 0.018)
    b.place(p.x, p.y, p.z, 1.12, () => bag(b, v, 0.076, 0.088, 0.036, 0x7a5236))
    gourd(b, v, S, 2.15)
  },
  tools(b, v, S) {
    if (!v.mid) return
    const p = S.at(-1.2, S.belt - 0.05, 0.016)
    b.place(p.x, p.y, p.z, 1.2, () => {
      bag(b, v, 0.095, 0.1, 0.034, hide, false)
      const m = level(v, 9, 7, 5, 4)
      // Chisel, folding rule and marking gauge.
      for (const [x, h, c] of [
        [-0.027, 0.085, 0xa77343],
        [0.002, 0.066, 0xc79a57],
        [0.028, 0.078, 0x8a5b36],
      ]) {
        b.pipe([V(x, 0.0, -0.014), V(x, h * 0.6, -0.014), V(x, h, -0.014)], [0.0075, 0.0085, 0.0065], c, WOOD, m)
        b.pipe([V(x, h * 0.32, -0.014), V(x, h * 0.42, -0.014)], 0.0093, 0x8f949a, METAL, m)
      }
    })
    const q = S.at(1.42, S.belt - 0.01, 0.022)
    b.place(q.x, q.y, q.z, [0.05, -1.42, 0.06], () => {
      b.pipe(
        [V(0, 0.03, 0), V(0, -0.08, 0), V(0, -0.19, 0)],
        [0.0095, 0.009, 0.0115],
        0xa9764a,
        WOOD,
        level(v, 9, 7, 5, 4),
      )
      b.box(0, 0.045, -0.002, 0.083, 0.029, 0.029, 0x6f757c, 0.005, METAL)
      b.box(0.046, 0.045, -0.002, 0.016, 0.034, 0.034, 0x82888e, 0.005, METAL)
      b.box(0, -0.012, -0.013, 0.03, 0.02, 0.006, hide, 0.002, HIDE)
    })
  },
  brushes(b, v, S) {
    if (!v.mid) return
    const p = S.at(-0.98, S.belt - 0.03, 0.02)
    b.place(p.x, p.y, p.z, [0, 0.98, 0.1], () => {
      const m = level(v, 12, 9, 6, 4)
      b.lathe(
        0,
        -0.055,
        0,
        [[0, 0.018], [0.004, 0.021], [0.084, 0.021], [0.09, 0.023], [0.096, 0.021]],
        0x54332a,
        WOOD,
        m,
      )
      for (const [x, z, h] of [[-0.007, 0.004, 0.075], [0.008, 0.005, 0.066], [0.001, -0.008, 0.083]]) {
        b.pipe([V(x, 0.03, z), V(x * 1.4, h, z * 1.4)], 0.0033, straw, WOOD, level(v, 6, 5, 4, 3))
        b.pipe(
          [V(x * 1.4, h, z * 1.4), V(x * 1.5, h + 0.013, z * 1.5), V(x * 1.6, h + 0.03, z * 1.6)],
          [0.0045, 0.0058, 0.0006],
          0x2b2528,
          CLOTH,
          level(v, 7, 6, 5, 4),
        )
      }
    })
    const q = S.at(1.05, S.belt - 0.055, 0.028)
    b.place(q.x, q.y, q.z, [PI / 2, 0, 0.22], () => {
      const m = level(v, 14, 10, 7, 5)
      b.lathe(0, -0.075, 0, [[0, 0.012], [0.002, 0.021], [0.148, 0.021], [0.15, 0.012]], 0xeadcb6, CLOTH, m)
      for (const y of [-0.055, 0.052]) b.lathe(0, y, 0, [[0, 0.0225], [0.012, 0.0225]], v.wear.accent, CLOTH, m)
    })
  },
  satchel(b, v, S) {
    sash(
      b,
      v,
      S,
      course([
        [-1.75, 0.03],
        [-1.32, 0.17],
        [-0.55, 0.32],
        [0.3, 0.45],
        [0.95, 0.52],
        [1.9, 0.52],
        [2.7, 0.38],
        [3.55, 0.2],
        [4.15, 0.03],
      ]),
      0.032,
      has(v, 'shawl') ? 0.001 : 0.012,
      hide,
      { thick: 0.007, mat: HIDE, n: level(v, 36, 24, 11, 7) },
    )
    const p = S.at(-1.95, -0.04, 0.045)
    b.place(p.x, p.y, p.z, [0, 1.95, 0], () => bag(b, v, 0.17, 0.15, 0.062, 0x815637))
  },
  pack(b, v, S) {
    const wood = 0x8d6239,
      m = level(v, 9, 7, 4, 3)
    const z0 = S.at(PI, 0.32, 0.036).z
    b.place(0, 0, z0, [-0.035, 0, 0], () => {
      for (const s of sides)
        b.pipe(
          [V(s * 0.115, 0.02, 0.012), V(s * 0.12, 0.3, 0.006), V(s * 0.1, 0.62, 0.02)],
          [0.0115, 0.011, 0.0095],
          wood,
          WOOD,
          m,
        )
      for (const y of [0.07, 0.24, 0.41, 0.57])
        b.pipe([V(-0.128, y, 0.01), V(0.128, y, 0.01)], 0.0085, tint(wood, 0.86), WOOD, m)
      b.box(0, 0.052, 0.085, 0.25, 0.014, 0.15, tint(wood, 0.92), 0.003, WOOD)
      // Rice sack, cloth bundle and rolled mat, lashed from top to bottom.
      const n = level(v, 20, 14, 6, 5)
      b.lathe(0, 0.06, 0.1, [
        [0, 0.085, 0.05],
        [0.012, 0.115, 0.072],
        [0.06, 0.128, 0.083],
        [0.12, 0.124, 0.081],
        [0.165, 0.105, 0.068],
        [0.18, 0.07, 0.044],
      ], (i, j) => tint(0xcdb78a, 0.92 + 0.07 * sin(i * 2.2 + j)), CLOTH, n, (p, a) => {
        p.x *= 1 + 0.05 * cos(4 * a)
      })
      b.lathe(0, 0.235, 0.096, [
        [0, 0.07, 0.045],
        [0.014, 0.108, 0.069],
        [0.065, 0.12, 0.08],
        [0.118, 0.1, 0.068],
        [0.147, 0.05, 0.034],
        [0.158, 0.018, 0.014],
      ], (i, j) => tint(v.wear.accent, 0.88 + 0.12 * sin((i * TAU * 4) / n + j * 0.7)), CLOTH, n)
      if (v.mid)
        for (const s of sides)
          b.pipe(
            [V(0, 0.39, 0.096), V(s * 0.03, 0.415, 0.096), V(s * 0.063, 0.405, 0.094)],
            [0.012, 0.018, 0.003],
            tint(v.wear.accent, 1.12),
            CLOTH,
            m,
          )
      b.place(0, 0.49, 0.082, [0, 0, PI / 2], () => {
        b.lathe(
          0,
          -0.165,
          0,
          [[0, 0.03], [0.003, 0.05], [0.327, 0.05], [0.33, 0.03]],
          (i) => tint(straw, 0.88 + 0.14 * (i % 2)),
          CLOTH,
          level(v, 18, 12, 7, 5),
        )
        if (v.mid)
          for (const y of [-0.09, 0.09])
            b.lathe(
              0,
              y - 0.008,
              0,
              [[0, 0.0525], [0.016, 0.0525]],
              hide,
              HIDE,
              level(v, 18, 12, 7, 5),
            )
      })
      if (v.hi)
        for (const s of sides)
          b.pipe(
            [
              V(s * 0.055, 0.06, 0.18),
              V(s * 0.062, 0.14, 0.189),
              V(s * 0.058, 0.3, 0.182),
              V(s * 0.05, 0.42, 0.14),
              V(s * 0.05, 0.54, 0.09),
            ],
            0.0052,
            0xe0cda0,
            CLOTH,
            6,
          )
    })
    for (const s of sides)
      sash(
        b,
        v,
        S,
        course([
          [s * 2.55, 0.5],
          [s * 1.6, 0.527],
          [s * 0.98, 0.5],
          [s * 0.82, 0.4],
          [s * 1.02, 0.27],
          [s * 1.7, 0.17],
          [s * 2.6, 0.12],
        ]),
        0.036,
        0.029,
        0xa98a58,
        { thick: 0.01, n: level(v, 26, 17, 9, 6) },
      )
  },
}

// Soft leather bag with a rounded belly, a flap and a wooden toggle.
function bag(b, v, w, h, d, color, flap = true) {
  const n = level(v, 20, 14, 8, 6)
  const square = (x) => Math.sign(x) * abs(x) ** 0.55
  const profile = [
    [-1, 0.62, 0.5],
    [-0.93, 0.86, 0.8],
    [-0.7, 0.99, 1.06],
    [-0.3, 1, 1.04],
    [0.02, 0.95, 0.86],
    [0.06, 0.93, 0.8],
  ]
  b.skin(
    profile.map(([y, x, z]) =>
      array(n, (i) => {
        const a = (i * TAU) / n
        return V(w * 0.5 * x * square(sin(a)), h * y, d * z * 0.5 * square(cos(a)))
      }),
    ),
    (i, j) => tint(color, [0.6, 0.8, 0.98, 1.04, 0.95, 0.7][j]),
    HIDE,
  )
  if (!flap) return
  const m = level(v, 13, 9, 6, 4)
  const rows = along(level(v, 8, 6, 4, 3), (t) =>
    along(m, (u) => {
      const x = 1 - 2 * u,
        fall = 0.62 * (1 - 0.32 * abs(x) ** 3)
      const y = 0.075 - max(0, t - 0.25) * fall * 1.33
      const z = t < 0.25 ? mix(0.46, -0.5, t * 4) : -0.5 - 0.1 * sin((t - 0.25) * 2.4)
      return V(x * w * 0.505, h * y, d * z - (t < 0.25 ? 0 : 0.0035))
    }),
  ).reverse()
  b.skin(rows, (i, j) => tint(color, j === 0 ? 0.72 : 1.1), HIDE, true, false)
  if (v.hi) b.pipe(rows[1].map((p) => p.clone().add(V(0, 0.002, -0.0015))), 0.0013, 0xd8b17c, CLOTH, 4)
  b.ball(0, -h * 0.47, -d * 0.66, 0.008, 0.012, 0.007, 0xc18f54, WOOD, level(v, 8, 7, 5, 4))
}
function gourd(b, v, S, a) {
  const p = S.at(a, S.belt - 0.09, 0.05)
  b.place(p.x, p.y, p.z, [0.1, 0, 0.12], () => {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.052, 0.006],
        [-0.049, 0.024],
        [-0.028, 0.041],
        [-0.004, 0.039],
        [0.017, 0.022],
        [0.027, 0.0175],
        [0.041, 0.025],
        [0.056, 0.024],
        [0.068, 0.011],
        [0.08, 0.0095],
        [0.088, 0.011],
      ].filter((_, j) => v.hi || v.host || j % 2 === 0),
      (i, j) => tint(0xb5682f, 0.94 + 0.05 * sin(i + j)),
      WOOD,
      level(v, 16, 12, 8, 6),
    )
    b.pipe(
      along(level(v, 13, 10, 7, 5), (t) => V(0.02 * sin(t * TAU), 0.028, 0.02 * cos(t * TAU))),
      0.0036,
      v.obi,
      CLOTH,
      level(v, 6, 5, 4, 3),
    )
    b.pipe(
      [V(0, 0.028, -0.02), V(0.004, 0.07, -0.03), V(0.003, 0.11, -0.022)],
      0.003,
      v.obi,
      CLOTH,
      level(v, 6, 5, 4, 3),
    )
  })
}

export function streetOutfit(b, v) {
  const first = b.p.length
  const S = trunk(v)
  shell(b, v, S)
  neck(b, v)
  if (buttoned(v)) standing(b, v, S)
  else crossed(b, v, S)
  decorate(b, v, S)
  tie(b, v, S)
  // A kerchief is tied over the hair, with the rest of the head.
  for (const name of v.wear.layers) layers[name]?.(b, v, S)
  shapeLayers(b, first, 'jacket')
}
// Festive robes carry a border at the hem that thins out towards the sash.
// Everyday clothes are printed with a small regular pattern.
function decorate(b, v, S) {
  const { garb, accent, print } = v.wear
  if (!print) return
  if (garb === 'robe') {
    const spots = []
    for (let i = 0; i < 38; i++) {
      const q = vary(i * 3.7 + v.id),
        f = (i + 0.5) / 38
      const y = S.hem + 0.045 + 0.46 * f ** 1.3
      spots.push([i * 2.399 + 0.4 * q, y, (0.033 - 0.013 * f) * (0.8 + 0.4 * q), q * 3])
    }
    printed(b, v, S.at, print, spots, tint(v.lining, 0.98))
    printed(
      b,
      v,
      S.at,
      print,
      spots.filter((_, i) => i % 3 === 0).map(([a, y, r, t]) => [a + 0.13, y + 0.03, r * 0.6, t + 1]),
      accent,
    )
    printed(
      b,
      v,
      S.at,
      print,
      [[-0.72, 0.36, 0.026, 1], [-0.95, 0.31, 0.017, 2], [2.4, 0.4, 0.027, 1], [2.75, 0.34, 0.018, 0]],
      tint(v.lining, 0.98),
    )
    return
  }
  const spots = [],
    motif = v.host ? 'dot' : print
  for (let y = S.hem + 0.05, j = 0; y < 0.46; y += 0.066, j++)
    for (let i = 0; i < 15; i++) {
      const a = ((i + 0.5 * (j % 2)) * TAU) / 15
      // Nothing is printed inside the open neck.
      if (y > 0.3 && 1 - cos(a) < 5 * (y - 0.3)) continue
      spots.push([a, y, motif === 'dot' ? 0.0125 : 0.0145, (i + j) * 1.3])
    }
  printed(b, v, S.at, motif, spots, tint(shirt(v), covered(v) ? 0.78 : 1.34))
}

const outerSleeve = (v) => (has(v, 'vest') ? v.lining : v.top)
export const streetArm = jointed('arm', (b, v, s) => {
  const { sleeve: kind, reach } = v.wear
  if (v.ninja) {
    sleeve(b, v, s, kind, false, reach, v.pants, v.pants)
    if (v.mid) pauldron(b, v, s)
    return
  }
  if (reach < 0.3) bareArm(b, v, s, max(-0.04, reach - 0.07), 0.301, false)
  sleeve(b, v, s, kind, false, reach, outerSleeve(v), trimOf(v))
  if (has(v, 'vest') && v.mid) {
    // The open armhole of the work vest.
    sleeve(
      b,
      { ...v, figure: { ...v.figure, li: v.figure.li + 0.12 } },
      s,
      'straight',
      false,
      0.004,
      v.top,
      tint(v.top, 0.72),
    )
  }
})
// Padded cloth cap over the shoulder of a patrol uniform.
function pauldron(b, v, s) {
  const n = level(v, 22, 16, 9, 6),
    g = mix(1, v.figure.li, 0.72)
  const rows = [
    [-0.075, 0.063, 0.068, 0.62],
    [-0.073, 0.07, 0.075, 0.9],
    [-0.045, 0.073, 0.077, 1],
    [-0.012, 0.071, 0.074, 1.04],
    [0.02, 0.063, 0.066, 1.04],
    [0.042, 0.049, 0.052, 1],
    [0.056, 0.024, 0.026, 0.9],
  ].map(([y, w, d, k]) =>
    array(n, (i) => {
      const a = (i * TAU) / n
      const p = V(w * g * sin(a), y + 0.012 * cos(a) ** 2 * smooth((0.02 - y) / 0.09), d * g * cos(a))
      p.shade = k
      return p
    }),
  )
  b.skin(rows, (i, j) => tint(v.top, rows[j][i].shade), CLOTH)
}
export const streetForearm = jointed('forearm', (b, v, s) => {
  const { sleeve: kind, reach } = v.wear
  if (reach > 0.32) {
    if (reach < 0.54) bareArm(b, v, s, max(0.301, kind === 'wide' ? 0.34 : reach - 0.07), 0.575, true)
    sleeve(b, v, s, kind, true, reach, v.ninja ? v.pants : outerSleeve(v), v.ninja ? tint(v.pants, 0.8) : trimOf(v))
  } else bareArm(b, v, s, 0.301, 0.575, true)
  if (v.wear.wraps && (v.ninja || v.wear.garb === 'porter' || v.wear.garb === 'carpenter')) bracer(b, v, v.wear.wraps)
})
