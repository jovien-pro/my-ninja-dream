import { Batch, FACE_INK, METAL, V, array, clamp, cos, mix, sin, tint, PI, TAU } from './geo.js'
import { SKIN, bell, dye, measure, sides, smooth } from './squadForms.js'
import { hairstyle, ponytail } from './squadHair.js'

const ink = 0x211423,
  gold = 0xffc054
const eyePaint = {
  kaede: [0x33172a, 0x9b5526, 0xffbc47],
  rino: [0x0b2540, 0x077773, 0x60edbf],
  takeru: [0x361c29, 0xbb6525, 0xffc260],
}
const square = (x) => x * x

// Half widths, depths and centres of the skull, by height. The jaw and the
// chin carry most of the likeness: narrow, round or square.
function headShape({ kaede, rino, takeru }) {
  const jaw = kaede
    ? [0.018, 0.036, 0.057, 0.08, 0.099, 0.114]
    : rino
      ? [0.02, 0.041, 0.065, 0.09, 0.107, 0.1175]
      : [0.027, 0.048, 0.07, 0.093, 0.109, 0.117]
  return measure([
    [-0.153, 0.004, 0.008, -0.079],
    [-0.15, jaw[0], 0.024, -0.074],
    [-0.14, jaw[1], 0.044, -0.065],
    [-0.122, jaw[2], 0.067, -0.048],
    [-0.1, jaw[3], 0.088, -0.033],
    [-0.076, jaw[4], 0.106, -0.022],
    [-0.05, jaw[5], 0.12, -0.01],
    [-0.02, 0.1235, 0.1285, -0.002],
    [0.02, 0.1265, 0.13, 0.002],
    [0.069, 0.125, 0.134, 0.003],
    [0.105, 0.118, 0.126, 0.006],
    [0.138, 0.101, 0.107, 0.007],
    [0.168, 0.067, 0.078, 0.01],
    [0.183, 0.017, 0.024, 0.01],
    [0.184, 0.001, 0.001, 0.01],
  ])
}
const LEVELS = [
  -0.153, -0.15, -0.144, -0.136, -0.127, -0.118, -0.11, -0.104, -0.099, -0.094, -0.089, -0.084, -0.078, -0.071,
  -0.064, -0.059, -0.0555, -0.052, -0.048, -0.043, -0.036, -0.026, -0.014, 0, 0.014, 0.028, 0.044, 0.069, 0.105,
  0.138, 0.163, 0.179, 0.184,
]
// All painted features share this surface: brow ridge, orbits, cheekbones,
// nose, lips and chin. A cheek viewed in profile stays continuous.
function complexion(b, t) {
  const { kaede, rino, takeru } = t
  const skin = dye(t.skin, 0xffdbb0, kaede ? 0.29 : rino ? 0.27 : 0.22)
  const shape = headShape(t)
  const at = kaede ? -0.092 : -0.088,
    tip = rino ? -0.044 : -0.05,
    bridge = takeru ? 0.0145 : rino ? 0.0095 : 0.0125
  const g = (x, y, cx, cy, w, h) => bell((x - cx) / w) * bell((y - cy) / h)
  function surface(x, y) {
    const [, w, d, z] = shape(y),
      ax = Math.abs(x)
    const contour = Math.sqrt(Math.max(0, 1 - Math.min(1, ax / w) ** 2.5))
    // The bridge starts between the eyes, widens to a rounded tip with two
    // wings, then tucks sharply back under the nostrils.
    const along = smooth(0.022, tip, y) * smooth(tip - 0.013, tip - 0.002, y)
    const nose =
      along * bridge * bell(x / mix(0.0085, 0.0115, smooth(0.01, tip, y))) +
      g(ax, y, 0, tip - 0.001, 0.0115, 0.0105) * 0.0115 +
      g(ax, y, 0.0115, tip - 0.0045, 0.0052, 0.006) * (takeru ? 0.0062 : 0.0048)
    const relief =
      nose +
      g(ax, y, 0.05, 0.036, 0.034, 0.011) * (takeru ? 0.0044 : 0.0026) -
      g(ax, y, 0.05, 0.002, 0.031, 0.02) * 0.0042 +
      g(ax, y, 0.074, -0.038, 0.026, 0.021) * (rino ? 0.0052 : 0.0042) -
      g(ax, y, 0.066, -0.083, 0.02, 0.022) * (kaede ? 0.0034 : takeru ? 0.0024 : 0) +
      g(ax, y, 0, at + 0.0065, 0.022, 0.0052) * 0.0031 +
      g(ax, y, 0, at - 0.0085, 0.019, 0.0058) * 0.0042 -
      g(ax, y, 0, at - 0.0195, 0.024, 0.0052) * 0.0026 -
      g(ax, y, 0, (at + tip) / 2 - 0.004, 0.0034, 0.009) * 0.0011 +
      g(ax, y, takeru ? 0.011 : 0, -0.133, takeru ? 0.017 : 0.019, 0.013) * 0.0046
    return z - d * contour - relief
  }
  // Denser sampling near the nose, fewer columns across the occiput.
  const segments = 58
  const face = LEVELS.map((y) => {
    const [, w, d, z] = shape(y)
    return array(segments, (i) => {
      const a = TAU * (i / segments - 0.5),
        side = sin(a)
      if (cos(a) < 0) return V(w * side, y, z - d * cos(a))
      const x = w * side * (0.4 + 0.6 * Math.abs(side) ** 1.2)
      return V(x, y, surface(x, y))
    })
  })
  const flush = rino ? 0.42 : kaede ? 0.27 : 0.2
  const first = b.p.length
  b.skin(
    face,
    (i, j) => {
      const { x, y, z } = face[j][i],
        ax = Math.abs(x)
      if (z > -0.05) return tint(skin, 0.92)
      const cheek = g(ax, y, 0.072, -0.043, 0.027, 0.018)
      const lid = g(ax, y, 0.053, 0.018, 0.037, 0.012)
      const under = g(ax, y, 0, tip - 0.0125, 0.0125, 0.0042) + g(ax, y, 0, at - 0.0195, 0.019, 0.004) * 0.6
      const warm = flush * cheek + 0.25 * lid + 0.44 * under + 0.1 * clamp((ax - 0.075) / 0.06)
      return dye(skin, 0xb75645, warm + (rino ? 0.24 : 0.09) * g(ax, y, 0, tip, 0.012, 0.009) + (y < -0.139 ? 0.12 : 0))
    },
    SKIN,
  )
  // The light breaks over broad planes: the small hollows of the cheek would
  // cut a jagged patch in it. The nose and the jaw keep their own relief.
  const plane = V()
  LEVELS.forEach((y, j) => {
    const w = shape(y)[1]
    for (let i = 0; i < segments; i++) {
      const { x, z } = face[j][i],
        ratio = x / w,
        k = first + 3 * (j * segments + i)
      if (z > -0.02) continue
      const blend =
        0.86 *
        smooth(-0.118, -0.086, y) *
        smooth(0.06, 0.02, y) *
        smooth(0.012, 0.03, Math.abs(x)) *
        smooth(1, 0.9, Math.abs(ratio))
      if (!blend) continue
      plane.set(ratio * Math.abs(ratio) * 1.14, 3.9 * y, -Math.sqrt(Math.max(0, 1 - ratio * ratio))).normalize()
      if (b.n[k + 2] > 0) plane.negate()
      plane.set(mix(b.n[k], plane.x, blend), mix(b.n[k + 1], plane.y, blend), mix(b.n[k + 2], plane.z, blend))
      plane.normalize().toArray(b.n, k)
    }
  })
  return surface
}

// Ink laid onto a curved surface. Widths taper at the corners, so the
// line weight remains legible from a medium shot and in profile.
function stroke(b, surface, samples, point, color = ink, offset = 0.0012) {
  const curve = array(samples, (i) => point(i / (samples - 1)))
  const rows = [-1, 1].map((s) =>
    curve.map(([x, y, r], i) => {
      const l = curve[Math.max(0, i - 1)],
        h = curve[Math.min(samples - 1, i + 1)]
      const dx = h[0] - l[0],
        dy = h[1] - l[1]
      const w = (s * r) / Math.max(0.00001, Math.hypot(dx, dy))
      x -= w * dy
      y += w * dx
      return V(x, y, surface(x, y) - offset)
    }),
  )
  b.skin(rows, color, FACE_INK, true, false)
}
// Concha, antihelix, gutter and rolled rim are successive rings of a single
// surface, closed behind against the skull.
function ear(b, t, s) {
  const out = (a) => [0.0235 * (1 + 0.1 * sin(a)) * (sin(a) < 0 ? 1 + 0.34 * sin(a) : 1), 0.037]
  const rings = [
    [0.02, -0.004],
    [0.3, -0.0025],
    [0.46, 0.006],
    [0.6, 0.0075],
    [0.72, 0.004],
    [0.86, 0.0095],
    [0.99, 0.0085],
    [1.02, 0.002],
    [0.86, -0.008],
    [0.5, -0.017],
  ]
  b.place(s * 0.1245, -0.021, 0.005, [0.1, s * 1.16, s * 0.1], () => {
    b.skin(
      rings.map(([k, h], j) =>
        array(18, (i) => {
          const a = (TAU * i) / 18,
            [w, l] = out(a)
          // The lobe has no rim; the front edge melts into the cheek.
          const lobe = smooth(-0.35, -0.95, sin(a)),
            front = smooth(0.35, 0.95, -cos(a))
          const lift = mix(h, 0.0035 * (1 - k), j > 1 && j < 7 ? Math.max(lobe * 0.8, front * 0.7) : 0)
          const x = k * w * cos(a) - 0.003 * (1 - k)
          return V(s * x, k * l * sin(a) + (j < 2 ? -0.002 : 0) + 0.12 * x, -lift)
        }),
      ),
      (i, j) => {
        const lobe = sin((TAU * i) / 18) < -0.5
        const flush = [0.72, 0.62, 0.2, 0.06, 0.36, 0, 0.03, 0.1, 0.3, 0.4][j]
        return dye(tint(t.skin, 1.03), 0xa5553f, flush * (lobe ? 0.45 : 1))
      },
      SKIN,
    )
    // Tragus.
    b.ball(-s * 0.0135, -0.003, -0.004, 0.005, 0.0085, 0.0045, dye(t.skin, 0xa5553f, 0.08), SKIN, 8)
    if (t.kaede) {
      b.ball(0, -0.033, -0.006, 0.0055, 0.0055, 0.0045, gold, METAL, 10)
      b.ring(0, -0.052, -0.006, 0.0095, 0.0165, 0.0021, gold, METAL, 18)
      b.ball(0, -0.077, -0.006, 0.0062, 0.0125, 0.0062, 0xd73142, METAL, 10)
    }
  })
}
function nose(b, t, front) {
  const h = t.rino ? -0.044 : -0.05
  // A catchlight on the tip, a shaded wing on one side and two nostrils.
  stroke(b, front, 7, (u) => [0.003 + 0.0015 * u, h + 0.007 - 0.0055 * u, 0.001 * sin(u * PI)], 0xffdcb4)
  for (const s of sides) {
    stroke(
      b,
      front,
      8,
      (u) => [
        s * (0.0042 + 0.0068 * u),
        h - 0.0088 + 0.0024 * sin(PI * u) + 0.0012 * u,
        0.0002 + 0.0014 * sin(PI * u) ** 0.8,
      ],
      0x8a4236,
    )
    stroke(
      b,
      front,
      8,
      (u) => [
        s * (0.0148 + 0.0026 * sin(PI * u)),
        h - 0.0075 + 0.0098 * u,
        0.0007 * sin(PI * u) * (s > 0 ? 1 : 0.6),
      ],
      0xb06a50,
    )
    if (t.rino)
      for (let j = 0; j < 13; j++) {
        const x = s * (0.017 + 0.0056 * j),
          y = -0.03 - 0.009 * sin(j * 4.77 + s) - (0.009 * j) / 13
        const r = 0.00087 + 0.00078 * (0.5 + 0.5 * cos(j * 2.7 + s))
        b.ball(x, y, front(x, y) - 0.0008, r, r * 0.79, 0.0007, 0xa86442, FACE_INK, 6)
      }
    ear(b, t, s)
  }
}
function eyes(b, t, s, front) {
  const { rino, takeru, kaede } = t
  const center = 0.052,
    y0 = rino ? -0.002 : 0.0007
  const w = rino ? 0.0357 : 0.036,
    h = rino ? 0.02 : takeru ? 0.0146 : 0.0119
  const slant = rino ? 0.001 : takeru ? 0.007 : 0.0032
  const [shadow, mid, bright] = eyePaint[kaede ? 'kaede' : rino ? 'rino' : 'takeru']
  const unit = (x) => (x * s - center) / w
  const lowered = (u) => y0 + slant * u - h * 0.44 * (1 - u * u)
  function rim(u, upper) {
    const arc = Math.max(0, 1 - u * u)
    const y = y0 + slant * u
    if (upper) return y + h * arc ** 0.66 * (1.08 + 0.27 * u)
    return y - h * arc ** 0.73 * (0.95 - 0.23 * u)
  }
  function globe(x, y) {
    return front(x, y) - 0.0015 - 0.005 * clamp(1 - square(unit(x)))
  }
  const start = b.p.length
  const xAt = (u) => s * (center + u * w)
  b.skin(
    array(6, (j) =>
      array(23, (i) => {
        const u = i / 11 - 1,
          x = xAt(u)
        const y = mix(rim(u, false), rim(u, true), j / 5)
        return V(x, y, globe(x, y))
      }),
    ),
    (i, j) => (j === 5 ? 0xc1aa9c : j === 4 ? 0xf6e6d6 : 0xfff9ea),
    FACE_INK,
    true,
    false,
  )
  const iris = b.p.length
  const r = rino ? 0.0185 : takeru ? 0.0146 : 0.0144
  const cx = s * (center - 0.0025),
    cy = y0 + 0.003
  const rows = [0.002, 0.39, 0.45, 0.47, 0.74, 0.85, 0.89, 1]
  b.skin(
    rows.map((k) =>
      array(28, (i) => {
        const angle = (i * TAU) / 28
        const x = cx + k * r * cos(angle),
          y = cy + k * r * sin(angle) * 1.1
        return V(x, y, globe(x, y) - 0.00135)
      }),
    ),
    (i, j) => {
      const a = sin((i * TAU) / 28)
      if (j < 3 || j > 5) return 0x181420
      const base = dye(mid, bright, clamp(-a) * (0.72 + 0.26 * cos(i * 2.86)))
      return dye(base, shadow, clamp(0.19 + 0.89 * a))
    },
    FACE_INK,
  )
  const glint = (x, y, r, c) => {
    x += cx
    y += cy
    b.ball(x, y, globe(x, y) - 0.0025, r, r * 1.12, 0.0006, c, FACE_INK, 8)
  }
  glint(0.006, 0.005, r * 0.206, 0xffffee)
  glint(-0.006, -0.007, r * 0.106, 0xffefc6)
  const edge = b.p.length
  stroke(
    b,
    globe,
    21,
    (u) => {
      const f = 2 * u - 1
      return [xAt(f), rim(f, false), 0.00013 + 0.00066 * sin(u * PI) + 0.00031 * u]
    },
    0x673536,
    0.00185,
  )
  stroke(
    b,
    globe,
    24,
    (u) => {
      const f = 2 * u - 1
      return [xAt(f), rim(f, true), 0.0004 + 0.0029 * sin(u * 0.79 * PI)]
    },
    ink,
    0.0034,
  )
  // Outer corner, individual lashes and the fold over the upper lid.
  stroke(
    b,
    globe,
    7,
    (u) => [xAt(0.85 + 0.4 * u), rim(0.85, true) + 0.012 * u * u, 0.0034 * (1 - u) + 0.0002],
    ink,
    0.00365,
  )
  if (!takeru)
    for (let k = 0; k < 3; k++) {
      const f = 0.49 + 0.131 * k
      stroke(
        b,
        globe,
        5,
        (u) => [xAt(f + 0.166 * u), rim(f, true) + u * (0.0058 + 0.001 * k), 0.00115 * (1 - u)],
        ink,
        0.0039,
      )
      stroke(
        b,
        globe,
        4,
        (u) => [xAt(f + 0.059 * u), rim(f, false) - 0.003 * u, 0.00074 * (1 - u)],
        ink,
        0.0026,
      )
    }
  const fold = b.p.length
  stroke(
    b,
    front,
    17,
    (u) => [
      xAt(u * 1.64 - 0.88),
      rim(u * 1.64 - 0.88, true) + 0.006 + 0.002 * sin(PI * u),
      0.0009 * sin(PI * u),
    ],
    0xb67355,
  )
  // The upper lid has its own thickness and slides down with the lashes.
  const hood = b.p.length
  const crest = (u) => rim(u, true) + 0.0075 + 0.0035 * clamp(1 - u * u)
  const powder = dye(t.skin, kaede ? 0x9c4458 : 0x9a5040, kaede ? 0.5 : 0.36)
  b.skin(
    array(4, (j) =>
      array(17, (i) => {
        const u = i / 8 - 1,
          x = xAt(u * 1.02),
          y = mix(rim(u, true), crest(u), j / 3)
        return V(x, y, mix(globe(x, y) - 0.0022, front(x, y) - 0.0002, (j / 3) ** 1.6))
      }),
    ),
    (i, j) => dye(powder, dye(t.skin, 0xffdbb0, 0.24), [0, 0.5, 0.92, 1][j]),
    SKIN,
    true,
    false,
  )
  const brow = b.p.length
  stroke(
    b,
    front,
    22,
    (u) => {
      const f = u * 2 - 1
      const y = 0.034 + (takeru ? 0.012 : rino ? 0.005 : 0.007) * f + 0.0075 * sin(PI * u)
      return [
        s * (0.016 + 0.077 * u),
        y,
        (0.0005 + (takeru ? 0.0057 : 0.00365) * sin(PI * (0.052 + 0.948 * u)) ** 0.61) * (1.2 - 0.5 * u),
      ]
    },
    takeru ? ink : tint(t.hair, 0.72),
    0.0018,
  )
  const end = b.p.length
  // Precompute blink targets and the face tangent for every point. A blink
  // draws the eyelids across the eye and clips the pupil under the lashes.
  const rest = b.p.slice(start, end)
  const map = []
  for (let k = start; k < end; k += 3) {
    const x = b.p[k],
      y = b.p[k + 1],
      u = unit(x)
    const top = rim(u, true),
      bottom = rim(u, false)
    let axis = lowered(clamp(u, -1, 1))
    // Keep the thickness of the eyeliner when the lids meet.
    if (k >= edge && k < fold) {
      const nearest = Math.abs(y - top) < Math.abs(y - bottom) ? top : bottom
      axis += (y - nearest) * 0.85
    }
    const tangent = (front(x + 0.0005, y) - front(x - 0.0005, y)) / 0.001
    const slack = clamp((crest(clamp(u, -1, 1)) - y) / 0.009)
    // How the face recedes above this point, for a brow that moves.
    const rise = (front(x, y + 0.004) - front(x, y - 0.004)) / 0.008
    map.push([axis, bottom, top, tangent, front(x, axis) - 0.0025, slack, rise])
  }
  return (attr, blink, gaze, brows, inner = 0) => {
    const p = attr.array
    const retract = blink ** 8
    for (let k = start, i = 0; k < end; k += 3, i++) {
      const [axis, bottom, top, tangent, lid, slack, rise] = map[i]
      const a = k - start
      if (k < iris) {
        p[k + 1] = mix(rest[a + 1], axis, blink)
        p[k + 2] = rest[a + 2] + 0.009 * retract
      } else if (k < edge) {
        p[k] = rest[a] + gaze
        p[k + 1] = clamp(rest[a + 1], mix(bottom, axis, blink), mix(top, axis, blink))
        p[k + 2] = rest[a + 2] + gaze * tangent + 0.012 * retract
      } else if (k < fold) {
        p[k + 1] = mix(rest[a + 1], axis, blink)
        p[k + 2] = mix(rest[a + 2], lid, retract)
      } else if (k < hood) p[k + 1] = rest[a + 1] - 0.007 * blink
      else if (k < brow) p[k + 1] = mix(rest[a + 1], axis, blink * slack)
      else {
        const move = brows + inner * (1.2 - Math.abs(rest[a]) / 0.078)
        p[k + 1] = rest[a + 1] + move
        p[k + 2] = rest[a + 2] + rise * move
      }
    }
    attr.addUpdateRange(start, end - start)
  }
}
function smile(b, t, front) {
  const { kaede, takeru } = t
  const start = b.p.length
  const w = takeru ? 0.045 : kaede ? 0.033 : 0.039
  const lip = (u) => (kaede ? -0.092 : -0.088) + 0.006 * u * u + (takeru ? 0.003 : -0.001) * u
  const gap = (u) => Math.max(0, 1 - u * u) ** 0.73
  const strokeColor = kaede ? 0x8e3545 : 0x502228
  const positions = []
  const rows = kaede ? [-0.65, 0, 0.2, 0.4, 0.65, 0.82, 1, 1.93] : [-0.09, 0, 0.2, 0.4, 0.68, 0.85, 1, 1.09]
  // The ink on the upper lip stays put. Takeru reveals the inside of
  // his mouth below his teeth while speaking, without stretching them.
  const grid = rows.map((v, j) =>
    array(21, (i) => {
      const u = i / 10 - 1
      const rest =
        lip(u) + gap(u) * ((0.5 - v) * (takeru ? 0.016 : kaede ? 0.0037 : 0.0025) - (kaede ? 0.002 : 0))
      const x = w * u
      const d = -gap(u) * (takeru ? (j > 5 ? 1 : 0) : clamp(v))
      const z = front(x, rest) - 0.0016
      positions.push([rest, d, z, front(x, rest + 0.009 * d) - 0.0016 - z])
      return V(x, rest, z)
    }),
  )
  b.skin(
    grid,
    (i, j) => {
      if (i === 0 || i === 20) return ink
      if (j === 0 || j === 7) return kaede ? 0xc55d60 : strokeColor
      if (j === 1 || j === 6) return strokeColor
      if (takeru) return j === 2 ? 0xdbbfb2 : j === 5 ? 0xc0a592 : 0xfff6dc
      return j === 5 ? 0xc66566 : 0x502228
    },
    FACE_INK,
    true,
    false,
  )
  stroke(
    b,
    front,
    19,
    (u) => {
      const a = u * 2 - 1
      return [
        a * w,
        lip(a) + gap(a) * (takeru ? 0.008 : kaede ? -0.00015 : 0.001),
        0.0006 + 0.00068 * sin(PI * u),
      ]
    },
    strokeColor,
    0.0024,
  )
  const shine = b.p.length
  stroke(
    b,
    front,
    12,
    (u) => [(u - 0.5) * 0.021, takeru ? -0.104 : -0.1, 0.00085 * sin(PI * u)],
    kaede ? 0xffdda1 : 0xc67b5e,
  )
  const end = b.p.length
  const gleam = b.p.slice(shine)
  const still = b.p.slice(start, shine), slope = []
  for (let k = 0; k < still.length; k += 3) slope.push((front(still[k], still[k + 1] + 0.004) - front(still[k], still[k + 1] - 0.004)) / 0.008)
  return (attr, talk, corners = 0) => {
    for (let i = 0, k = start; i < positions.length; i++, k += 3) {
      const [y, dy, z, dz] = positions[i]
      attr.array[k + 1] = y + dy * talk
      attr.array[k + 2] = z + dz * (talk / 0.009)
    }
    // The corners go up or down, the middle of the lips gives way a little.
    for (let k = 0, i = 0; k < still.length; k += 3, i++) {
      const move = corners * ((still[k] / w) ** 2 - 0.22), lips = i < positions.length
      attr.array[start + k + 1] = (lips ? attr.array[start + k + 1] : still[k + 1]) + move
      attr.array[start + k + 2] = (lips ? attr.array[start + k + 2] : still[k + 2]) + slope[i] * move
    }
    for (let k = shine; k < end; k += 3) {
      attr.array[k + 1] = gleam[k - shine + 1] - talk
      attr.array[k + 2] = gleam[k - shine + 2] + 0.32 * talk
    }
    attr.addUpdateRange(start, end - start)
  }
}

export function portrait(skull, tail, mat, t) {
  const b = new Batch()
  skull.scale.setScalar(t.kaede ? 0.96 : t.rino ? 1.026 : 0.985)
  const front = complexion(b, t)
  nose(b, t, front)
  const lids = sides.map((s) => eyes(b, t, s, front))
  const lips = smile(b, t, front)
  const start = b.p.length
  hairstyle(b, t)
  const pos = b.mesh(skull, mat).geometry.attributes.position
  const tailMotion = t.kaede ? ponytail(tail, mat) : null
  const air = []
  for (let i = start; i < pos.array.length; i += 3) {
    if (pos.array[i + 1] > -0.03) continue
    air.push([i, pos.array[i], pos.array[i + 2], square(clamp((-pos.array[i + 1] - 0.03) * 6))])
  }
  let gaze = 0,
    talk = 0
  return (time, dt, force) => {
    const phase = time + 0.29 * sin(0.86 * time)
    const blink = clamp(1 - Math.abs((phase % 4.56) - 3.63) / 0.113)
    const shut = Math.max(blink * blink * (3 - 2 * blink), force * 0.17)
    const speech = skull.userData.speaking
    const vowel = 0.49 + 0.32 * sin(time * 18.5) + 0.19 * cos(time * 28.62)
    const target = speech ? 0.009 * clamp(vowel * 1.4) * clamp(0.65 + sin(time * 4.51)) : 0
    talk = mix(talk, target, 1 - Math.exp(-dt * 32))
    gaze = mix(gaze, 0.0029 * Math.tanh(5 * sin(1.91 * time)) * (1 - force), 1 - Math.exp(-dt * 18))
    // Three only clears uploaded ranges for objects in the camera frustum.
    // Every animated region is fully rewritten, even after a hidden frame.
    pos.clearUpdateRanges()
    const { lids: heavy = 0, raise = 0, inner = 0, uneven = 0, smile: corners = 0 } = skull.userData.mood || {}
    const eased = heavy + shut * (1 - heavy)
    lids.forEach((update, i) =>
      update(pos, eased, gaze, talk * 0.18 - force * 0.004 + 0.0009 * sin(time * 2.35) + raise + (i ? uneven : -0.35 * uneven), inner))
    lips(pos, talk, corners)
    const sway = 0.011 * sin(3.21 * time) + 0.004 * sin(5.2 * time),
      gust = force * 0.015 + 0.008 * cos(3 * time)
    for (const [i, x, z, w] of air) {
      pos.array[i] = x + w * sway
      pos.array[i + 2] = z + w * gust
    }
    if (air.length) pos.addUpdateRange(start, pos.array.length - start)
    pos.needsUpdate = true
    tailMotion?.(time, force)
  }
}
