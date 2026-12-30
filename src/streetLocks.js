import { V, array, tint, mix, clamp, sin, cos, max, abs, PI, TAU, CLOTH, METAL } from './geo.js'
import { along, course, level, smooth, vary } from './streetFigure.js'

const HAIR = 21
// The scalp as an ellipsoid, in the frame of the head.
const centre = V(0, 0.022, 0.01),
  radii = V(0.1, 0.123, 0.122)
const heading = (a, s) => V(sin(s) * sin(a), cos(s), -sin(s) * cos(a))
const scalp = (dir, lift = 0) =>
  V(
    centre.x + dir.x * (radii.x + lift),
    centre.y + dir.y * (radii.y + lift),
    centre.z + dir.z * (radii.z + lift),
  )

// One mass of hair: a broad ribbon with combed ridges, a rounded underside
// and a tapered point. The edges bend back to the curve of the skull.
function ribbon(b, v, at, width, color, { depth = 0.0085, blunt = 0, root = 0.5, bend = 5, steps = 12 } = {}) {
  const n = level(v, Math.ceil(steps * 1.3), Math.ceil(steps * 0.56), Math.max(4, Math.ceil(steps * 0.34)), 3),
    cols = level(v, 9, 5, 4, 2)
  const q = vary(width * 911 + at(0.7).p.x * 77 + at(0.7).p.y * 31)
  const rows = along(n, (t) => {
    const { p, out } = at(t),
      dir = at(Math.min(1, t + 0.02)).p.sub(at(max(0, t - 0.02)).p).normalize()
    const across = dir.clone().cross(out).normalize(),
      up = across.clone().cross(dir).normalize()
    const w = width * mix(root, 1, smooth(t * 3)) * max(0.03, (1 - t ** (blunt ? 9 : 2.6) * (1 - blunt)) ** 0.85)
    const h = depth * (0.35 + 0.65 * sin(PI * clamp(0.12 + 0.8 * t))) * (w / width) ** 0.6
    const row = along(cols, (f) => {
      const u = 1 - 2 * f
      const ridge = 1 - u ** 2 + (v.mid ? 0.2 * cos(u * 8.2 + q * 5) * (1 - u ** 4) : 0)
      return p
        .clone()
        .addScaledVector(across, u * w)
        .addScaledVector(up, h * ridge - bend * u * u * w * w)
    })
    if (v.mid)
      for (const s of [-1, 1]) row.push(p.clone().addScaledVector(across, s * w * 0.45).addScaledVector(up, -h * 0.5))
    return row
  })
  const shade = 0.93 + 0.16 * q
  b.skin(
    rows,
    (i, j) => {
      if (i >= cols) return tint(color, 0.6)
      const comb = 1 + 0.07 * cos(((2 * i) / (cols - 1) - 1) * 8.2 + q * 5)
      return tint(color, shade * (0.8 + 0.22 * smooth((j / (n - 1)) * 2.4)) * comb)
    },
    HAIR,
    true,
    v.mid,
  )
}
// Guides are [angle from the front, angle from the crown, lift, drop].
function combed(points) {
  const line = course(points.map(([a, s, lift = 0.008, drop = 0]) => [...heading(a, s).toArray(), lift, drop]))
  return (t) => {
    const [x, y, z, lift, drop] = line(t),
      dir = V(x, y, z).normalize()
    const p = scalp(dir, lift)
    p.y -= drop
    const out = V(dir.x / radii.x, (dir.y / radii.y) * (1 - smooth(drop * 14)), dir.z / radii.z).normalize()
    return { p, out }
  }
}
// Locks that leave the head follow points in space, facing away from an axis.
function free(points, axis) {
  const line = course(points.map((p) => p.toArray()))
  return (t) => {
    const p = V(...line(t)),
      out = p.clone().sub(axis(t))
    return { p, out: out.lengthSq() < 1e-8 ? V(0, 0, 1) : out.normalize() }
  }
}

// Hairline: how far down from the crown the growth reaches at each angle.
function hairline(a, style) {
  const c = cos(a),
    q = Math.atan2(sin(a), c),
    f = abs(q)
  const front = style.high
    ? 0.84 - 0.16 * smooth((f - 0.2) / 0.3) * (1 - smooth((f - 0.7) / 0.4))
    : 1.13 - 0.2 * Math.exp(-(((q - style.parting) / 0.17) ** 2))
  const temple = mix(front, 1.42, smooth((f - 0.55) / 0.42))
  const side = mix(temple, 1.72, smooth((f - 0.95) / 0.22))
  return mix(side, style.short ? 2.36 : 2.45, smooth((f - 1.55) / 0.85))
}
function cap(b, v, color, style) {
  const n = level(v, 40, 26, 16, 9),
    rows = level(v, 14, 10, 7, 5)
  b.skin(
    along(rows, (t) =>
      array(n, (i) => {
        const a = (i * TAU) / n,
          s = hairline(a, style) * (1 - 0.998 * t)
        return scalp(
          heading(a, s),
          0.0035 * smooth(t * 5) - 0.0055 * (1 - smooth(t * 6)) + (style.volume ?? 0.004) * smooth(t * 2.2),
        )
      }).reverse(),
    ),
    (i, j) => tint(color, 0.74 + 0.1 * (j / rows)),
    HAIR,
  )
}

// Short layers that overlap like shingles from the crown to the nape.
function layered(b, v, color, style, rows) {
  const id = v.id
  rows.forEach(([root, end, count, width, lift], j) => {
    for (let i = 0; i < count; i++) {
      const q = vary(id * 7 + i * 3.7 + j * 19),
        a = mix(1.12, TAU - 1.12, (i + 0.5 * (j % 2)) / (count - 1 + 0.5 * (j % 2)))
      const limit = hairline(a, style)
      const s = Math.min(limit + 0.04 + 0.08 * q, root + (end - root) * (0.86 + 0.26 * q))
      const swirl = 0.16 * (q - 0.5)
      ribbon(
        b,
        v,
        combed([
          [a - swirl, root * 0.72, lift * 0.45],
          [a, mix(root, s, 0.45), lift],
          [a + swirl, s, 0.001 + lift * 0.25 * q],
        ]),
        width * (0.86 + 0.3 * q),
        color,
        { steps: 9 },
      )
    }
  })
}
function crown(b, v, color, style, side, lift) {
  const count = level(v, 9, 7, 5, 0)
  for (let i = 0; i < count; i++) {
    const q = vary(v.id * 5 + i * 9.1),
      u = (2 * i) / (count - 1) - 1
    ribbon(
      b,
      v,
      combed([
        [PI + 0.4 * side, 0.34 - 0.1 * abs(u), lift * 0.5],
        [mix(PI, 0, 0.6) * Math.sign(u || 1) * abs(u) ** 0.4, 0.3 + 0.32 * abs(u), lift * 1.1],
        [u * 1.35 + 0.16 * side, 0.86 + 0.28 * abs(u) + 0.08 * q, lift * 0.8],
      ]),
      0.031,
      color,
      { steps: 10, root: 0.4 },
    )
  }
}

const fringes = {
  // Swept across the forehead from a side parting.
  sweep(lock, side) {
    for (const [a, end, s, w] of [
      [0.52, -0.62, 1.32, 0.026],
      [0.46, -0.28, 1.4, 0.027],
      [0.42, 0.02, 1.36, 0.025],
      [0.44, 0.3, 1.24, 0.022],
    ])
      lock([[side * a, 0.5, 0.016], [side * (a * 0.4 + end * 0.5), 0.95, 0.027], [side * end, s + 0.06, 0.016]], w)
    lock([[side * 0.5, 0.52, 0.014], [side * 0.86, 0.98, 0.02], [side * 1.06, 1.5, 0.014]], 0.027)
    lock([[side * 0.5, 0.5, 0.014], [-side * 0.7, 0.92, 0.024], [-side * 1.03, 1.46, 0.02, 0.02]], 0.026)
  },
  // Short uneven points falling just above the brows.
  short(lock) {
    for (let i = 0; i < 7; i++) {
      const u = i / 3 - 1
      lock(
        [
          [u * 0.45, 0.42, 0.014],
          [u * 0.78, 0.92, 0.024],
          [u * 0.86 + 0.05 * sin(i * 2.4), 1.41 - 0.05 * cos(i * 3.1), 0.015],
        ],
        0.0225,
      )
    }
    for (const s of [-1, 1])
      lock(
        [[s * 0.6, 0.55, 0.014], [s * 1.0, 1.05, 0.021], [s * 1.07, 1.52, 0.017, 0.03]],
        0.021,
      )
  },
  // Two banks open from the middle and frame the cheeks.
  curtain(lock) {
    for (const s of [-1, 1]) {
      lock([[s * 0.02, 0.92, 0.008], [s * 0.28, 1.1, 0.021], [s * 0.6, 1.36, 0.014]], 0.02)
      lock([[s * 0.03, 0.76, 0.011], [s * 0.46, 1.02, 0.025], [s * 0.82, 1.42, 0.018, 0.008]], 0.025)
      lock([[s * 0.04, 0.6, 0.012], [s * 0.64, 0.95, 0.026], [s * 0.98, 1.44, 0.021, 0.024]], 0.027)
      lock(
        [[s * 0.04, 0.45, 0.012], [s * 0.8, 0.9, 0.022], [s * 1.07, 1.42, 0.021, 0.03], [s * 1.06, 1.5, 0.014, 0.082]],
        0.026,
      )
    }
  },
  part(lock, side) {
    lock([[side * 0.3, 0.5, 0.013], [side * 0.66, 0.92, 0.024], [side * 0.98, 1.44, 0.018, 0.014]], 0.028)
    lock([[side * 0.3, 0.78, 0.01], [side * 0.5, 1.02, 0.024], [side * 0.74, 1.36, 0.015]], 0.022)
    lock([[side * 0.3, 0.98, 0.006], [side * 0.36, 1.12, 0.018], [side * 0.5, 1.34, 0.013]], 0.016)
    lock([[side * 0.28, 0.84, 0.009], [-side * 0.02, 1.06, 0.026], [-side * 0.46, 1.38, 0.016]], 0.025)
    lock([[side * 0.28, 0.62, 0.013], [-side * 0.22, 0.94, 0.03], [-side * 0.7, 1.4, 0.019]], 0.028)
    lock([[side * 0.27, 0.46, 0.013], [-side * 0.42, 0.84, 0.028], [-side * 0.92, 1.38, 0.02, 0.014]], 0.029)
    lock([[side * 0.3, 0.92, 0.008], [side * 0.16, 1.1, 0.022], [-side * 0.14, 1.36, 0.015]], 0.018)
  },
  // Tousled points above a headband or an open forehead.
  peak(lock, side) {
    for (let i = 0; i < 6; i++) {
      const u = i / 2.5 - 1
      lock(
        [
          [u * 0.55 + 0.2 * side, 0.38, 0.016],
          [u * 0.8 + 0.1 * side, 0.74, 0.034],
          [u * 0.98 - 0.16 * side, 1.06 + 0.07 * sin(i * 2), 0.03],
        ],
        0.023,
      )
    }
  },
  // Combed back from a high forehead.
  recede(lock) {
    for (let i = 0; i < 11; i++) {
      const u = i / 5 - 1
      lock(
        [
          [u * 1.08, 0.97 + 0.2 * u * u + 0.03 * vary(i * 3), -0.014],
          [u * 1.1, 0.68 + 0.2 * abs(u), 0.011],
          [u * 1.16, 0.4 + 0.22 * abs(u), 0.015],
          [PI - u * 0.9, 0.55, 0.011],
        ],
        0.0225,
        { root: 0.62 },
      )
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++)
        lock(
          [
            [s * (0.86 + 0.09 * i), 1.08 + 0.15 * i, -0.013],
            [s * (1.42 + 0.05 * i), 0.92 + 0.17 * i, 0.012],
            [s * 2.2, 1.08 + 0.2 * i, 0.007],
          ],
          0.022,
          { root: 0.6 },
        )
  },
}
// Draw every length back from the hairline to where it is tied.
function gather(b, v, color, style, knot, lift = 0.012) {
  const count = level(v, 23, 12, 9, 0)
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) * TAU) / count,
      q = vary(i * 5.3 + v.id),
      s = hairline(a, style)
    const from = heading(a, s),
      to = heading(...knot)
    const angle = from.angleTo(to)
    if (angle < 0.35) continue
    const middle = from.clone().lerp(to, 0.45).normalize()
    const azimuth = (d) => Math.atan2(d.x, -d.z),
      polar = (d) => Math.acos(clamp(d.y, -1, 1))
    ribbon(
      b,
      v,
      combed([
        [a, s + 0.07 + 0.02 * q, -0.013],
        [azimuth(middle), polar(middle), lift * (0.9 + 0.35 * q)],
        [knot[0], knot[1], lift * 0.6],
      ]),
      0.0165 + 0.011 * sin(Math.min(angle, PI) * 0.5),
      color,
      { blunt: 0.45, root: 0.6, depth: 0.0065, steps: 11 },
    )
  }
}
// Ties are part of the hair, so that they swing along with it.
function band(b, v, p, dir, r, h, color) {
  const n = level(v, 18, 12, 8, 5),
    u = V(1, 0, 0).cross(dir).normalize(),
    w = dir.clone().cross(u).normalize()
  b.skin(
    [-1, -0.7, 0.7, 1].map((k) =>
      array(n, (i) => {
        const a = (i * TAU) / n,
          q = r + (abs(k) < 1 ? h * 0.28 : 0)
        return p
          .clone()
          .addScaledVector(dir, k * h * 0.5)
          .addScaledVector(u, q * sin(a))
          .addScaledVector(w, q * cos(a))
      }),
    ),
    color,
    HAIR,
  )
}
// A coil wound around itself. The grooves turn towards the centre.
function coil(b, v, p, dir, r, color) {
  const n = level(v, 34, 22, 12, 7)
  const tilt = [Math.acos(clamp(dir.y, -1, 1)) * (dir.z > 0 ? 1 : -1), 0, -dir.x]
  b.place(p.x, p.y, p.z, tilt, () => {
    const profile = level(
      v,
      [[-0.55, 0.55], [-0.4, 0.84], [-0.12, 1], [0.18, 0.97], [0.42, 0.79], [0.56, 0.52], [0.6, 0.27], [0.55, 0.05]],
      [[-0.55, 0.55], [-0.2, 0.97], [0.2, 0.96], [0.5, 0.62], [0.58, 0.05]],
      [[-0.5, 0.6], [0, 1], [0.45, 0.68], [0.56, 0.04]],
      [[-0.5, 0.7], [0.1, 1], [0.55, 0.05]],
    )
    b.skin(
      profile.map(([y, k], j) =>
        array(n, (i) => {
          const a = (i * TAU) / n,
            groove = v.mid ? 1 + 0.055 * cos(4 * a + j * 0.85) : 1
          return V(r * k * groove * sin(a), r * y * (0.95 + 0.05 * groove), r * k * groove * cos(a))
        }),
      ),
      (i, j) => tint(color, 0.86 + 0.17 * cos(4 * ((i * TAU) / n) + j * 0.85) + 0.03 * j),
      HAIR,
    )
  })
}
function pin(b, v, p, dir, length, color, bead) {
  const a = p.clone().addScaledVector(dir, -length * 0.42),
    c = p.clone().addScaledVector(dir, length * 0.58)
  b.pipe([a, p, c], [0.0014, 0.0027, 0.0031], color, METAL, level(v, 7, 6, 5, 4))
  b.ball(c.x, c.y, c.z, 0.0098, 0.0098, 0.0098, bead, METAL, level(v, 12, 9, 6, 4))
}
// Loose length below a tie, spread around its own axis.
function mane(b, v, color, path, count, spread, width, flick) {
  const line = course(path.map((p) => p.toArray())),
    axis = (t) => V(...line(t))
  for (let i = 0; i < count; i++) {
    const a = (i * TAU) / count,
      q = vary(i * 4.7 + v.id * 1.3)
    const points = along(5, (t) => {
      const r = spread * sin(PI * clamp(0.1 + 0.62 * t)) * (0.85 + 0.3 * q),
        c = axis(t * (0.86 + 0.14 * q))
      return c.add(V(r * sin(a), 0.012 * (q - 0.5) * t, r * cos(a) * 0.72 + flick * t * t * (q - 0.3)))
    })
    ribbon(b, v, free(points, (t) => axis(t).add(V(0, 0.0001, 0))), width, color, { depth: 0.0095, steps: 13, bend: 9 })
  }
}

function plait(b, v, color, axis, length, ties) {
  const count = level(v, 58, 29, 17, 6),
    m = level(v, 9, 5, 4, 3)
  for (let k = 0; k < 3; k++) {
    const pts = along(count, (t) => {
      const a = (TAU * k) / 3 + t * length * 62,
        size = 1 - 0.42 * t,
        p = axis(t)
      p.x += 0.0142 * size * sin(a)
      p.z += 0.0078 * size * sin(2 * a)
      return p
    })
    b.pipe(pts, along(count, (t) => 0.0128 * (1 - 0.42 * t)), tint(color, 0.94 + 0.1 * k), HAIR, m)
  }
  const p = axis(1),
    d = axis(1).sub(axis(0.95)).normalize()
  band(b, v, p, d, 0.0115, 0.017, ties)
  if (v.mid)
    for (const s of [-1, 0, 1])
      ribbon(
        b,
        v,
        free(
          [
            p.clone(),
            p.clone().addScaledVector(d, 0.03).add(V(0.009 * s, 0, 0)),
            p.clone().addScaledVector(d, 0.062).add(V(0.007 * s, 0, 0)),
          ],
          () => p.clone().add(V(0, 0, 0.05)),
        ),
        0.011,
        color,
        { steps: 6 },
      )
}

const cuts = {
  crop(b, v, hair, style, lock, side) {
    layered(
      b,
      v,
      hair,
      style,
      level(
        v,
        [[1.5, 2.5, 15, 0.024, 0.005], [1.0, 2.05, 13, 0.029, 0.009], [0.5, 1.55, 11, 0.034, 0.014]],
        [[1.35, 2.5, 9, 0.036, 0.006], [0.7, 1.8, 9, 0.04, 0.012]],
        [[1.1, 2.45, 7, 0.046, 0.008]],
        [],
      ),
    )
    if (!style.high) crown(b, v, hair, style, side, 0.017)
    if (v.mid)
      for (const s of [-1, 1])
        lock(
          [[s * 1.02, 0.95, 0.012], [s * 1.12, 1.35, 0.014], [s * 1.12, 1.76, 0.004]],
          0.02,
        )
  },
  crest(b, v, hair, style, lock, side) {
    layered(
      b,
      v,
      hair,
      style,
      level(
        v,
        [[1.5, 2.5, 15, 0.024, 0.004], [1.0, 2.0, 13, 0.029, 0.008]],
        [[1.3, 2.5, 9, 0.037, 0.006]],
        [[1.1, 2.45, 7, 0.046, 0.007]],
        [],
      ),
    )
    // The top is cut short and stands up in loose tufts.
    const count = level(v, 15, 10, 7, 4)
    for (let i = 0; i < count; i++) {
      const q = vary(i * 7.7 + v.id),
        a = i * 2.399,
        s = 0.95 * Math.sqrt((i + 0.6) / count)
      lock(
        [
          [a, s * 0.7, 0.002],
          [a + 0.1 * side, s * 0.95 + 0.06, 0.03],
          [a + (0.25 + 0.3 * q) * side, s + 0.17 + 0.12 * q, 0.05 + 0.021 * q],
        ],
        0.029,
      )
    }
    for (const s of [-1, 1]) lock([[s * 1.02, 0.95, 0.012], [s * 1.14, 1.35, 0.016], [s * 1.1, 1.78, 0.008]], 0.021)
  },
  bob(b, v, hair, style, lock) {
    const count = level(v, 13, 9, 7, 5)
    const sheets = [[0, 0.036, 0.013, 0.098], [1, 0.033, 0.021, 0.084]]
    for (const [k, w, lift, low] of v.hi || v.host ? sheets : [[0, 0.045, 0.018, 0.09]])
      for (let i = 0; i < count - k; i++) {
        const a = mix(1.0, TAU - 1.0, (i + 0.5 * k) / (count - 1)),
          q = vary(i * 3.1 + k * 11 + v.id)
        const drop = low + 0.012 * q - 0.014 * smooth((-cos(a) - 0.3) / 0.7)
        lock(
          [
            [a, 0.32, lift * 0.6 * style.press],
            [a, 1.02, lift * 1.15 * style.press],
            [a, 1.6, lift * 1.2, drop * 0.45],
            [a + 0.04 * (q - 0.5), 1.72, lift * 0.1, drop],
          ],
          w,
          { blunt: 0.42, steps: 12 },
        )
      }
    crown(b, v, hair, style, 1, 0.019 * style.press)
  },
  long(b, v, hair, style, lock) {
    const count = level(v, 11, 8, 6, 5)
    const sheets = [[0, 0.04, 0.012, 0.31], [1, 0.034, 0.02, 0.27]]
    for (const [k, w, lift, low] of v.hi || v.host ? sheets : [[0, 0.048, 0.016, 0.29]])
      for (let i = 0; i < count - k; i++) {
        const f = (i + 0.5 * k) / (count - 1),
          a = mix(1.3, TAU - 1.3, f),
          q = vary(i * 3.1 + k * 11 + v.id)
        const drop = low * (0.8 + 0.2 * sin(f * PI)) + 0.022 * q
        lock(
          [
            [a, 0.3, lift * 0.6],
            [a, 1.02, lift * 1.1],
            [a, 1.62, lift * 1.1, drop * 0.33],
            [mix(a, PI, 0.14), 1.7, lift * 0.55 + 0.004 * q, drop * 0.7],
            [mix(a, PI, 0.24), 1.66, lift * 0.4 + 0.008 * q, drop],
          ],
          w,
          { steps: 17 },
        )
      }
    for (const s of [-1, 1]) {
      lock(
        [[s * 0.8, 0.5, 0.012], [s * 1.08, 1.1, 0.02], [s * 1.12, 1.6, 0.018, 0.07], [s * 0.98, 1.66, 0.012, 0.165]],
        0.027,
        { steps: 14 },
      )
      lock(
        [[s * 0.9, 0.5, 0.01], [s * 1.26, 1.1, 0.018], [s * 1.3, 1.6, 0.019, 0.09], [s * 1.2, 1.66, 0.01, 0.215]],
        0.028,
        { steps: 14 },
      )
    }
    crown(b, v, hair, style, 1, 0.017)
  },
  tail(b, v, hair, style, lock, side) {
    const knot = [PI, v.slim ? 0.82 : 1.12]
    gather(b, v, hair, style, knot)
    const dir = heading(...knot),
      p = scalp(dir, 0.02)
    band(b, v, p, dir, 0.0215, 0.024, v.obi)
    const q = p.clone().addScaledVector(dir, 0.014),
      reach = v.slim ? 0.3 : 0.2
    mane(
      b,
      v,
      hair,
      [
        q,
        V(q.x, q.y + 0.034, q.z + 0.045),
        V(q.x + 0.008 * side, q.y - reach * 0.3, q.z + 0.085),
        V(q.x + 0.02 * side, q.y - reach * 0.72, q.z + 0.066),
        V(q.x + 0.03 * side, q.y - reach, q.z + 0.045),
      ],
      level(v, 11, 8, 6, 3),
      0.03,
      0.026,
      0.03,
    )
    if (v.mid)
      for (const s of [-1, 1])
        lock(
          [[s * 0.86, 0.94, 0.008], [s * 1.02, 1.3, 0.017], [s * 1.04, 1.55, 0.016, 0.05]],
          0.0135,
        )
  },
  bun(b, v, hair, style, lock, side) {
    const elder = v.old,
      knot = [PI, elder ? 0.62 : v.id % 4 === 2 ? 1.35 : 0.86]
    gather(b, v, hair, style, knot, 0.014)
    const dir = heading(...knot),
      r = elder ? 0.036 : 0.053,
      p = scalp(dir, 0.012 + r * 0.42)
    coil(b, v, p, dir, r, hair)
    band(b, v, scalp(dir, 0.01), dir, r * 0.66, 0.017, v.obi)
    if (v.mid) {
      const stick = V(0.92 * side, 0.36, -0.12).normalize()
      pin(b, v, p.clone().addScaledVector(dir, 0.006), stick, r * 3.3, elder ? 0x6d4a2c : 0xc79a4e, v.obi)
      if (!elder)
        for (const s of [-1, 1])
          lock(
            [[s * 0.8, 0.9, 0.007], [s * 1.02, 1.3, 0.018], [s * 1.02, 1.55, 0.018, 0.075]],
            0.0125,
          )
    }
  },
  // Two low bunches tied behind the ears and brought over the shoulders.
  twins(b, v, hair, style, lock) {
    const count = level(v, 11, 8, 5, 0)
    for (const s of [-1, 1]) {
      const knot = [s * (PI - 1.0), 1.86]
      for (let i = 0; i < count; i++) {
        const f = i / (count - 1),
          a = s * mix(1.05, PI - 0.02, f)
        lock(
          [
            [s * 0.05 * f, mix(0.35, 0.7, f), 0.008],
            [mix(a, s * 1.9, 0.12), mix(1.05, 1.2, f), 0.017],
            [mix(a, knot[0], 0.72), 1.66, 0.01],
            [knot[0], knot[1], 0.007],
          ],
          0.028,
          { blunt: 0.35, steps: 11 },
        )
      }
      const dir = heading(...knot),
        p = scalp(dir, 0.016)
      band(b, v, p, V(dir.x, -0.5, dir.z).normalize(), 0.017, 0.02, v.obi)
      const q = p.clone().add(V(s * 0.006, -0.012, 0.004))
      mane(
        b,
        v,
        hair,
        [
          q,
          V(q.x + s * 0.028, q.y - 0.03, q.z - 0.004),
          V(q.x + s * 0.034, q.y - 0.09, q.z - 0.03),
          V(q.x + s * 0.016, q.y - 0.165, q.z - 0.062),
        ],
        level(v, 7, 5, 4, 2),
        0.021,
        0.02,
        -0.012,
      )
      if (v.mid) {
        const m = level(v, 7, 6, 5, 4)
        for (const k of [-1, 1])
          b.pipe(
            [p, p.clone().add(V(s * 0.02, 0.014 * k, -0.012)), p.clone().add(V(s * 0.03, 0.002 + 0.026 * k, -0.02))],
            [0.004, 0.0085, 0.001],
            tint(v.obi, 1.08),
            HAIR,
            m,
          )
      }
    }
    crown(b, v, hair, style, 1, 0.016)
  },
  braid(b, v, hair, style, lock, side) {
    const knot = [side * (PI - 0.72), 1.92]
    gather(b, v, hair, style, knot, 0.015)
    const p = scalp(heading(...knot), 0.014)
    const line = course(
      [
        p.toArray(),
        [p.x + side * 0.02, p.y - 0.045, p.z - 0.005],
        [side * 0.105, -0.13, -0.045],
        [side * 0.1, -0.205, -0.092],
        [side * 0.082, -0.29, -0.105],
      ],
    )
    plait(b, v, hair, (t) => V(...line(t)), 0.36, v.obi)
    if (v.mid)
      for (const s of [-1, 1])
        lock(
          [[s * 0.84, 0.92, 0.008], [s * 1.02, 1.3, 0.018], [s * 1.02, 1.55, 0.018, 0.066]],
          0.0135,
        )
  },
}

// Cotton square folded into a triangle and knotted under the hair.
function kerchief(b, v, color) {
  const n = level(v, 30, 20, 12, 7),
    m = level(v, 11, 8, 5, 4)
  const rows = along(m, (t) =>
    along(n, (f) => {
      const a = mix(1.62, TAU - 1.62, f),
        back = 0.5 - 0.5 * cos(f * TAU)
      const dir = heading(a, mix(1.5, 2.22, back))
      const front = heading(mix(-1.62, 1.62, 1 - f), 0.62 + 0.62 * smooth(abs(f - 0.5) * 2))
      const arc = front.angleTo(dir)
      const p = scalp(
        front.multiplyScalar(sin((1 - t) * arc)).addScaledVector(dir, sin(t * arc)).normalize(),
        0.04 + (0.003 * sin(9 * a + 4 * t) + 0.013 * back) * t,
      )
      p.shade = 0.93 + 0.08 * sin(9 * a + 4 * t) + (t < 0.01 ? 0.1 : 0)
      return p
    }).reverse(),
  )
  b.skin(rows.reverse(), (i, j) => tint(color, rows[j][i].shade), CLOTH, true, false)
  if (!v.mid) return
  const p = scalp(heading(PI, 2.08), 0.05)
  b.ball(p.x, p.y, p.z, 0.015, 0.012, 0.012, tint(color, 1.06), CLOTH, level(v, 10, 8, 6, 4))
  for (const s of [-1, 1])
    b.pipe(
      [p, V(p.x + s * 0.025, p.y - 0.012, p.z + 0.012), V(p.x + s * 0.043, p.y - 0.042, p.z + 0.01)],
      [0.005, 0.011, 0.002],
      tint(color, 0.96),
      CLOTH,
      level(v, 8, 6, 5, 4),
    )
}
// A cotton towel twisted into a rope around the forehead.
function twisted(b, v, color, stripe) {
  const n = level(v, 46, 28, 14, 8),
    m = level(v, 9, 7, 5, 4)
  const at = (t) => {
    const a = t * TAU
    return V(0.113 * sin(a), 0.079 - 0.016 * cos(a) + 0.004, 0.009 - 0.134 * cos(a))
  }
  b.pipe(
    along(n, at),
    along(n, (t) => 0.0125 + 0.0014 * sin(t * 88)),
    (i, j) => tint((i + j) % 6 === 0 ? stripe : color, 0.88 + 0.14 * sin(i * 1.3 + j * 1.2)),
    CLOTH,
    m,
  )
  if (!v.mid) return
  const p = at(0.09)
  b.ball(p.x, p.y, p.z, 0.0165, 0.0155, 0.014, color, CLOTH, level(v, 10, 8, 6, 4))
  for (const s of [-1, 1])
    b.pipe(
      [p, V(p.x + 0.014, p.y + 0.022 * s, p.z - 0.01), V(p.x + 0.022, p.y + 0.042 * s, p.z - 0.004)],
      [0.006, 0.0105, 0.003],
      tint(color, 1.05),
      CLOTH,
      level(v, 8, 6, 5, 4),
    )
}

export function streetLocks(b, v, { hair, cut, fringe, detail }) {
  const side = v.id % 3 === 2 ? -1 : 1
  const { garb } = v.wear,
    covered = (garb === 'florist' || garb === 'cook') && cut !== 'bun' && detail !== 'hat'
  const style = {
    high: fringe === 'recede', short: cut === 'crop' || cut === 'crest', volume: 0.004, press: covered ? 0.5 : 1,
    parting: { curtain: 0, part: 0.3 * side }[fringe] ?? 9,
  }
  const lock = (points, width, options) => ribbon(b, v, combed(points), width, hair, options)
  cap(b, v, hair, style)
  cuts[cut](b, v, hair, style, lock, side)
  // The front grows up from the forehead before it falls to either side.
  if (v.mid && fringe !== 'recede') {
    const count = level(v, 11, 8, 6, 0)
    for (let i = 0; i < count; i++) {
      const u = (2 * i) / (count - 1) - 1,
        s = hairline(u * 1.02, style)
      lock(
        [
          [u * 1.02, s - 0.03, -0.012],
          [u * 0.98 + 0.05 * side, s - 0.2, 0.0085],
          [u * 0.8, 0.5, 0.009],
        ],
        0.021,
        { root: 0.35, steps: 8, depth: 0.005 },
      )
    }
  }
  if (v.mid || fringe !== 'recede') fringes[fringe](lock, side)
  // Soften the corner of the forehead above the ears.
  if (v.mid && fringe !== 'recede')
    for (const s of [-1, 1]) {
      lock([[s * 0.8, 0.84, 0.006], [s * 0.94, 1.18, 0.013], [s * 1.02, 1.52, 0.006]], 0.018, { root: 0.3, steps: 9 })
      lock([[s * 0.98, 0.98, 0.007], [s * 1.12, 1.3, 0.013], [s * 1.16, 1.68, 0.004]], 0.019, { root: 0.3, steps: 9 })
    }
  if (detail === 'hat') return
  if (covered) kerchief(b, v, v.wear.accent)
  if (garb === 'smith' || garb === 'carpenter') twisted(b, v, 0xefe5cd, v.obi)
}
