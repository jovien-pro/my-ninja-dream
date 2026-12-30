import { V, tint, WOOD, METAL, GLASS, ROOF, TILE, CLOTH, THATCH, PI, TAU } from './geo.js'

const { sin, cos, min, max, abs } = Math
const sides = [-1, 1]
const bronze = 0xce934b
const ring = (w, d, y) => [V(-w, y, d), V(w, y, d), V(w, y, -d), V(-w, y, -d)]
const plane = (b, x, y, z, w, h, c, m) =>
  b.face(V(x - w, y, z), V(x + w, y, z), V(x + w, y + h, z), V(x - w, y + h, z), c, m)

// Measurements also distinguish the eight models shared by the outer courts.
// No samples are taken from the parcel generator.
export function lot(b, w, d, h) {
  const m = b.matrix.elements
  return Math.floor(abs(sin(w * 313.69 + d * 97.81 + h * 131.2 + m[12] * 31.3 + m[14] * 11.7)) * 170743)
}
export function localTile(c, k, style) {
  if (style === 'snow') return tint(c, k % 4 === 0 ? 0.81 : 1)
  if (style === 'modern') return [c, 0x537487, 0x4c6069, 0x3c878a, c, 0x7d7772][(k >> 4) % 6]
  if (style === 'iron')
    return [c, 0x3e706d, 0x624b40, 0x344453, 0x647980, c, 0x415854, 0x6a4832][(k >> 4) % 8]
  return [c, tint(c, 0.73), tint(c, 1.22), c, 0x364e59, 0x78442e, 0x416556, c][(k >> 5) % 8]
}

// Hipped skirts beneath overhanging galleries and around the taller townhouses.
function skirt(b, w, d, y, c, beam, extra) {
  const a = w + extra,
    v = d + extra
  b.skin([ring(w, d, y - 0.43), ring(a, v, y - 0.38), ring(a, v, y - 0.22)], beam, WOOD, false)
  b.skin(
    [ring(a + 0.06, v + 0.06, y - 0.22), ring(a + 0.06, v + 0.06, y - 0.09), ring(w, d, y + 0.23)],
    c,
    14,
    false,
  )
}

// A projecting oriel with its own cheeks, toe and stained lattice. The
// window is divided differently on a workshop and on a tea house.
function oriel(b, x, y, z, r, step, tile, beam, face, metal, k) {
  const h = step - 0.93
  b.place(x, y + 0.28, z, 0, () => {
    const post = (x, y, z, w, h, d, c = beam) => b.box(x, y, z, w, h, d, c, 0, metal ? METAL : WOOD)
    b.box(0, h / 2, 0.505, r * 2, h, 0.942, face, 0, 0)
    post(0, 0.039, 0.49, r * 2 + 0.18, 0.218, 1.106)
    post(0, h - 0.05, 0.492, r * 2 + 0.34, 0.161, 1.193)
    post(0, h + 0.062, 0.498, 2 * r + 0.43, 0.141, 1.301, tile)
    const glass = k % 3 === 0 ? 0xd89a54 : 0x395661
    plane(b, 0, 0.52, 0.985, r - 0.071, h - 0.87, glass, GLASS)
    post(0, 0.46, 0.99, r * 2 + 0.08, 0.14, 0.123)
    post(0, h - 0.296, 0.99, r * 2 + 0.02, 0.14, 0.123)
    const count = metal ? 4 : k % 2 ? 7 : 3
    for (let i = 0; i <= count; i++)
      post((r - 0.071) * ((2 * i) / count - 1), h * 0.5, 1.004, i && i < count ? 0.052 : 0.133, h, 0.098)
    if (k % 2 === 0) post(0, h * 0.707, 1.016, 2 * r, 0.063, 0.071)
    for (const s of sides)
      b.pipe([V(s * r * 0.76, -0.55, 0.081), V(s * r * 0.76, -0.022, 0.911)], 0.098, beam, WOOD, 4)
  })
}

// A continuous light well interrupts the regular cadence of the bays.
// A lower timber storey is visible behind existing window and shop fittings.
export function storeys(b, w, d, h, n, c, tile, dye, k, style) {
  const { trim, accent } = dye
  const step = h / n,
    metal = ['modern', 'ame', 'iron'].includes(style)
  const home = style === 'konoha',
    warm = ['tea', 'grass', 'spring', 'forest'].includes(style)
  const form = (k >> 6) % 8
  if (n > 1 && (form === 1 || form === 2 || form === 5 || form === 7)) {
    skirt(b, w, d, h - step, tile, trim, form === 5 ? 1.26 : 0.857)
    if (form === 5 && n >= 4) skirt(b, w, d, step, tile, trim, 1.151)
  }
  if (form === 3 || form === 5 || form === 6 || (n === 1 && k % 3 === 0)) {
    const tone = metal ? tint(trim, 1.46) : warm ? 0x7d4a2d : tint(trim, 1.39)
    const top = form === 6 && n > 1
    const y = top ? h - step : 0
    b.box(0, y + step * 0.498, 0, w * 2 + 0.022, step * 0.996, d * 2 + 0.022, tone, 0, metal ? METAL : WOOD)
    b.box(0, y + step - 0.3, 0, w * 2 + 0.44, 0.23, d * 2 + 0.44, form === 6 ? accent : trim, 0, WOOD)
  }
  if (n > 1 && (form === 3 || form === 0 || form === 4)) {
    const turn = home ? PI / 2 : 0
    const span = home ? d : w
    // Follow the centers of the existing window bays, including narrow houses.
    const bays = home ? Math.floor((2 * span) / 2.63) : max(2, Math.floor(span * 0.761))
    const a = span / bays
    const s = k % 2 ? 1 : -1
    b.place(0, 0, 0, turn, () => {
      const r = min((form === 0 && bays > 2 ? 2 : 1) * a - 0.093, 2.54)
      const X = s * (span - (form === 0 && bays > 2 ? 2 : 1) * a)
      oriel(b, X, h - step, home ? w : d, r, step, tile, trim, form === 3 ? accent : c, metal, k)
    })
  }
  if (form === 2 || form === 7) {
    // Flared piers, painted caps and corner straps.
    for (const s of sides)
      for (const t of sides) {
        const x = s * (w - 0.094),
          z = t * (d - 0.094)
        b.box(x, h * 0.5, z, 0.729, h, 0.729, form === 2 ? trim : tint(c, 0.75), 0, metal ? METAL : WOOD)
        b.box(x, 0.642, z, 0.896, 1.304, 0.896, tint(c, 0.69))
        b.box(x, h - 0.41, z, 0.93, 0.32, 0.93, metal ? bronze : accent, 0, metal ? METAL : WOOD)
      }
  }
}

// Kirizuma roofs follow the playable Z pitch, with exposed triangular
// trusses at either end. Some carry a transverse half gable or a row
// of kiln vents. Horizontal tile runs switch axes on the cross roof.
export function pitched(b, w, d, y, h, c, dye, k, style, detail) {
  const mode = k % 8
  if (mode === 0 || mode === 1 || mode === 7) return false
  const { trim, accent } = dye
  const cold = style === 'snow' || style === 'iron'
  const flip = abs(b.matrix.elements[0]) < Math.SQRT1_2
  const tile = flip ? TILE : ROOF
  const edge = tint(c, 0.696),
    lime = tint(dye.plaster, 1.095)
  const rake = mode === 2 || mode === 6 ? 0.86 : 1
  const cap = h - 0.056
  const beam = (a, v, r, m = trim, mat = WOOD) => b.pipe([a, v], r, m, mat, 5)
  // Seat board underneath the eaves and a layered, swept bargeboard.
  b.box(0, y - 0.172, 0, w * 2 - 0.38, 0.28, d * 2 - 0.42, trim, 0, WOOD)
  for (const s of sides) {
    const face = w * rake - 0.24
    const point = (t, v) =>
      V(v * w * (1 - t * (1 - rake)), y + h * (0.92 * t + 0.08 * t * t), s * d * (1 - t))
    const rows = [0, 0.48, 1].map((t) => [point(t, -1), point(t, 1)])
    b.skin(rows, c, tile, true, false)
    b.box(0, y - 0.079, s * d, w * 2 + 0.078, 0.161, 0.162, edge, 0, 14)
    for (const q of sides) {
      const at = (t) => point(t, q)
      b.tri(
        V(q * (w - 0.31), y - 0.113, 0),
        V(q * (w - 0.31), y - 0.06, s * d),
        V(q * face, y + cap, 0),
        lime,
        0,
      )
      b.pipe([at(0), at(0.48), at(1)], 0.164, trim, WOOD, 5)
      b.pipe(
        [at(0), at(0.48), at(1)].map((p) => p.add(V(0.028 * q, 0.132, 0))),
        0.1,
        mode === 4 ? accent : tint(c, 1.22),
        14,
        5,
      )
      beam(V(q * (w - 0.287), y, s * d * 0.977), V(q * (face + 0.036), y + cap, 0), 0.112)
    }
    const mid = (face + w - 0.31) * 0.5 + 0.081
    beam(V(s * mid, y + cap * 0.431, -d * 0.53), V(s * mid, y + cap * 0.431, d * 0.53), 0.109)
    beam(V(s * (w - 0.24), y, 0), V(s * (face + 0.065), y + cap, 0), 0.15, mode === 2 ? accent : trim)
    for (const q of sides) {
      beam(V(s * (w - 0.28), y + 0.025, q * d * 0.388), V(s * mid, y + cap * 0.435, q * d * 0.226), 0.083)
      if (detail)
        for (let j = 1; j <= 3; j++)
          beam(
            V(s * (w - 0.246), y + 0.026, q * d * j * 0.056),
            V(s * mid, y + cap * 0.43, q * d * j * 0.056),
            0.06,
          )
    }
  }
  b.box(0, y + h + 0.021, 0, w * 2 * rake + 0.613, 0.195, 0.417, edge, 0, 14)
  beam(V(-w * rake - 0.46, y + h + 0.145, 0), V(w * rake + 0.46, y + h + 0.145, 0), 0.143, c, 14)
  if (mode === 3 || mode === 4 || mode === 6) {
    const X = mode === 3 ? 0 : (k & 16 ? 1 : -1) * w * 0.383
    const r = min(w * 0.41, mode === 3 ? 3.29 : 2.08)
    const Y = y + h * (mode === 3 ? 0.67 : 0.514) + 0.14
    const z = d + 0.092
    // Recessed triangular window in the attic, with sash and sill.
    b.tri(V(X - r, y, z - 0.19), V(X + r, y, z - 0.19), V(X, Y, z - 0.19), mode === 4 ? trim : lime, WOOD)
    plane(b, X, y + 0.063, z - 0.166, r * 0.469, (Y - y) * 0.423, 0x465964, GLASS)
    b.box(X, y + 0.021, z - 0.082, r * 2, 0.124, 0.198, trim, 0, WOOD)
    for (let j = -2; j <= 2; j++)
      b.box(X + j * r * 0.226, y + (Y - y) * 0.278, z - 0.14, 0.077, (Y - y) * 0.483, 0.104, trim, 0, WOOD)
    b.box(X, y + (Y - y) * 0.491, z - 0.127, r, 0.093, 0.132, trim, 0, WOOD)
    for (const q of sides) {
      const a = V(X + q * r, y, z),
        p = V(X, Y, z)
      b.face(a, p, V(X, Y, 0.42), V(a.x, y, 0.42), mode === 6 ? edge : c, flip ? ROOF : TILE)
      beam(a, p, 0.14, trim)
      beam(a.clone().add(V(0, 0.123, 0)), p.clone().add(V(0, 0.123, 0)), 0.088, cold ? bronze : accent, 14)
    }
    beam(V(X, Y + 0.064, z + 0.18), V(X, Y + 0.064, 0.41), 0.138, c, 14)
  } else if (mode === 5) {
    const a = 1 + ((k >> 9) % 3)
    for (let j = 0; j < a; j++) {
      const x = -w * 0.614 + j * 0.727,
        z = -d * 0.35
      const height = h * (0.84 + 0.07 * j)
      b.box(x, y + height * 0.5, z, 0.49, height, 0.54, cold ? 0x533830 : trim, 0, 0)
      b.box(x, y + height, z, 0.619, 0.14, 0.687, accent, 0, METAL)
      b.box(x, y + height + 0.079, z, 0.351, 0.044, 0.37, 0x231e21, 0, METAL)
    }
  }
  return true
}

// A second, smaller roof above a band of shaded clerestory panes. In
// agricultural villages the upper stage vents the thatch and the lower
// skirt flares downwards. Coastal and desert versions are sheeted or fired.
export function lanternRoof(b, r, y, h, c, dye, k, style, detail, thatch = false) {
  const mode = (k >> 1) % 6
  if (mode < 2) return false
  const { accent, trim } = dye
  const plaster = style === 'desert' || style === 'suna'
  const steel = style === 'modern' || style === 'ame'
  const n = mode === 4 ? 8 : detail ? 16 : 12
  const base = thatch ? THATCH : plaster ? 0 : steel ? METAL : ROOF
  const drum = (y0, rows, tone, m = base, flute = false) => {
    const wave =
      flute && thatch
        ? (p, a, j) => {
            if (j < 2) p.y += 0.072 * cos(a * 5)
          }
        : null
    b.lathe(0, y + y0, 0, rows, tone, m, n, wave, flute)
  }
  const shade = tint(c, 0.63)
  const finish = plaster ? tint(trim, 1.31) : thatch ? 0x643a22 : accent
  const cap = thatch ? (mode === 5 ? tint(c, 0.89) : localTile(dye.tile, k, style)) : tint(c, 0.88)
  const value = mode === 2 ? 0.56 : mode === 3 ? 0.43 : mode === 4 ? 0.49 : 0.66
  const v = r * value
  const e = mode === 4 ? h * 0.54 : mode === 3 ? h * 0.55 : h * 0.39
  const J = mode === 5 ? 0.276 : 0.203
  const up = e + h * J
  drum(
    -0.096,
    [
      [-0.183, r * 0.856],
      [0, r * 1.013],
      [0.111, r * 1.013],
    ],
    shade,
    thatch ? WOOD : 14,
  )
  drum(
    0,
    [
      [0, r],
      [0.093, r * 0.997],
      [e * 0.5, (r + v) * 0.476],
      [e, v],
    ],
    (i, j) => tint(c, 0.91 + 0.045 * j + (thatch ? 0.073 * cos(3 * i) : 0)),
    base,
    true,
  )
  drum(
    e - 0.13,
    [
      [0, v],
      [up - e + 0.131, v],
    ],
    mode === 4 ? trim : 0x344653,
    metallic(style) ? METAL : WOOD,
  )
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n
    const brace = V(v * sin(a), y + (e + up) * 0.5, v * cos(a))
    if (mode !== 4 || i % 2 === 0)
      b.pipe([brace.clone().setY(y + e - 0.031), brace.clone().setY(y + up + 0.048)], 0.093, finish, WOOD, 4)
    if ((thatch || detail) && i % 2 === 0)
      b.pipe(
        [
          V(v * sin(a), y + e - 0.014, v * cos(a)),
          V(v * sin(a + TAU / n), y + up - 0.064, v * cos(a + TAU / n)),
        ],
        0.059,
        finish,
        WOOD,
        4,
      )
    if (detail || i % 2 === 0) {
      const from = V(r * sin(a), y + 0.08, r * cos(a)),
        to = V(v * sin(a), y + e, v * cos(a))
      b.pipe(
        [
          from,
          from
            .clone()
            .lerp(to, 0.5)
            .multiplyScalar(0.952)
            .setY(y + 0.5 * e),
          to,
        ],
        thatch ? 0.059 : 0.076,
        finish,
        thatch ? WOOD : 14,
        4,
      )
    }
  }
  drum(
    up - 0.114,
    [
      [0, v * 1.185],
      [0.127, v * 1.21],
    ],
    trim,
    WOOD,
  )
  if (mode === 5 || steel) {
    drum(
      up,
      [
        [0, v * 1.206],
        [0.102, v * 1.185],
        [h - up, v * 0.75],
      ],
      cap,
      base,
      true,
    )
    drum(
      h - 0.104,
      [
        [0, v * 0.76],
        [0.121, v * 0.76],
      ],
      finish,
      14,
    )
  } else {
    const p = plaster || mode === 2
    drum(
      up,
      [
        [0, v * 1.199],
        [(h - up) * 0.195, v * (p ? 1.121 : 0.77)],
        [(h - up) * 0.771, v * (p ? 0.744 : 0.352)],
        [h - up, v * (p ? 0.295 : 0.139)],
      ],
      cap,
      thatch && mode === 2 ? ROOF : base,
      true,
    )
    drum(
      h - 0.079,
      [
        [0, v * 0.225],
        [0.18, v * 0.23],
        [0.263, v * 0.146],
      ],
      finish,
      14,
    )
    if (detail || thatch) b.pipe([V(0, y + h, 0), V(0, y + h + 0.762, 0)], [0.152, 0.061], trim, WOOD, 6)
  }
  return true
}

function metallic(style) {
  return ['modern', 'ame', 'iron'].includes(style)
}
// Split a cylinder into distinct horizontal layers. A few have a sheltered
// timber walk or a lower band of coloured glazed tiles.
export function roundStoreys(b, r, h, n, c, tile, dye, k, style, detail) {
  const { trim, accent } = dye
  const mode = (k >> 5) % 6
  if (mode === 0) return
  const home = style === 'konoha',
    metal = metallic(style)
  const floors = max(1, home ? Math.round(h / 3.6) : Math.floor(h / 3.47)),
    step = h / floors
  const y = floors === 1 ? h - 0.418 : mode === 4 ? h - step : step
  const sides = min(n, detail ? 24 : 12)
  if (mode === 2 || mode === 4 || mode === 3) {
    const p = home ? 1.27 : 1.021
    b.lathe(
      0,
      y,
      0,
      [
        [-0.651, r],
        [-0.512, r + p],
        [-0.37, r + p],
        [-0.059, r + 0.244],
        [0.087, r],
      ],
      (i, j) => (j < 2 ? trim : tint(tile, 1.146)),
      14,
      sides,
      null,
      false,
    )
    if (floors > 1 && mode !== 3) {
      const row = (dy, depth) =>
        Array.from({ length: sides }, (_, i) =>
          V(depth * sin((i * TAU) / sides), y + dy, depth * cos((i * TAU) / sides)),
        )
      b.skin([row(0.781, r + p * 0.734), row(0.875, r + p * 0.734)], accent, WOOD, false)
      b.skin([row(0.16, r + p * 0.734), row(0.224, r + p * 0.734)], trim, WOOD, false)
      for (const a of row(0.196, r + p * 0.734))
        b.box(a.x, a.y, a.z, 0.092, 1.419, 0.094, trim, 0, metal ? METAL : WOOD)
    }
  } else {
    b.lathe(
      0,
      h - 0.68,
      0,
      [
        [0, r + 0.12],
        [0.19, r + 0.32],
        [0.464, r + 0.332],
        [0.562, r + 0.118],
      ],
      (i, j) => (j === 1 ? accent : trim),
      14,
      sides,
      null,
      false,
    )
    if (floors > 1) {
      const thickness = 0.08
      b.lathe(
        0,
        y,
        0,
        [
          [-0.214, r + 0.126],
          [-0.11, r + 0.48],
          [0.205, r + 0.48],
          [0.28, r],
        ],
        (i, j) => (j === 1 ? tint(c, 0.664) : trim),
        14,
        sides,
        null,
        false,
      )
      for (let i = 0; i < sides; i += 2) {
        const a = (TAU * (i + 0.5)) / sides
        b.box(
          (r + thickness) * sin(a),
          h * 0.5,
          (r + thickness) * cos(a),
          0.25,
          h,
          0.25,
          trim,
          0,
          metal ? METAL : WOOD,
        )
      }
    }
  }
}

// Lightweight suspended shades and solar collectors for the modern roofs.
// Keep the middle of the terrace free for traversal.
export function terraceEnd(b, w, d, y, dye, k, style) {
  const { accent, tile, trim } = dye
  const mode = (k >> 3) % 4
  if (!mode) return
  const metal = metallic(style)
  const length = mode === 1 ? d * 1.68 : d * 0.867
  const x = w * 0.766,
    z = mode === 1 ? 0 : d * 0.383
  const a = w * 0.226
  if (mode === 3 && metal) {
    for (let j = 0; j < 3; j++) {
      const Z = z + (j - 1) * length * 0.332
      b.place(x, y + 0.58, Z, [0, 0, -0.17], () => {
        b.box(0, 0, 0, 2 * a, 0.15, length * 0.321, trim, 0, METAL)
        for (const s of sides)
          b.box(s * a * 0.475, 0.082, 0, a * 0.907, 0.043, length * 0.289, 0x345975, 0, 14)
      })
      for (const s of sides) b.box(x + a * s * 0.826, y + 0.273, Z, 0.127, 0.581, 0.14, trim, 0, METAL)
    }
    return
  }
  const H = mode === 1 ? 1.247 : 2.144
  for (const s of sides) {
    const u = x + a * 0.881 * s
    b.box(u, y + H, z, 0.176, 0.184, length, trim, 0, WOOD)
    for (const t of sides)
      b.box(u, y + H / 2, z + t * length * 0.453, 0.174, H, 0.173, trim, 0, metal ? METAL : WOOD)
  }
  const tone = metal ? localTile(tile, k, style) : accent
  b.skin(
    Array.from({ length: 5 }, (_, i) => {
      const Y = y + H + 0.049 + 0.225 * (i - 2) ** 2 * 0.25
      return [
        V(x + a * (i - 2) * 0.55, Y, z + length * 0.55),
        V(x + a * (i - 2) * 0.55, Y, z - length * 0.55),
      ]
    }),
    tone,
    metal ? METAL : CLOTH,
    true,
    false,
  )
  for (let i = -2; i <= 2; i++)
    b.box(x, y + H + 0.019, z + length * i * 0.237, 2 * a, 0.067, 0.126, accent, 0, WOOD)
}

// On the residential drums of the Leaf, both the raised observation room
// and the tank need the original broad, flat centre at the same elevation.
export function drumCap(b, r, h, c, k) {
  const type = (k >> 1) % 5
  if (type === 0 || type === 4) return false
  const n = type === 1 ? 12 : type === 2 ? 18 : 24
  const metal = type === 1 ? 0x578e82 : tint(c, 0.78)
  const lip = type === 2 ? 0xa64a2e : 0x493027
  const w = r + 0.811
  const top = r * (type === 1 ? 0.79 : type === 2 ? 0.68 : 0.88)
  const flap = type === 3
  const main = flap
    ? [
        [-0.39, r + 0.182],
        [-0.26, w],
        [0.038, w],
        [0.13, r * 0.979],
        [0.68, r * 0.97],
        [0.82, w - 0.176],
        [0.956, w - 0.187],
        [1.145, top],
      ]
    : [
        [-0.411, r + 0.09],
        [-0.316, w],
        [0.069, w],
        [0.31, w - 0.31],
        [0.67, top + 0.386],
        [1.133, top],
      ]
  b.lathe(
    0,
    h,
    0,
    main,
    (i, j) => (j === 0 || j === 1 ? lip : flap && j === 3 ? 0x3a464d : j === 5 ? metal : c),
    14,
    n,
    null,
    false,
  )
  const corners = main.slice(flap ? 5 : 2)
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n
    const dir = sin(a),
      z = cos(a)
    const p = (R, y) => V(dir * R, h + y, z * R)
    if (flap) b.pipe([p(0.977 * r, 0.087), p(0.977 * r, 0.711)], 0.089, 0x87432c, WOOD, 4)
    b.pipe(
      corners.map(([y, R]) => p(R, y + 0.021)),
      type === 1 ? 0.086 : 0.052,
      metal,
      14,
      4,
    )
  }
  if (type === 1 || type === 2) {
    // At opposite ends of the rim, low handrails and their reinforcing straps.
    for (const s of [-1, 1]) {
      const ps = Array.from({ length: 5 }, (_, i) => {
        const a = (TAU * (i - 2)) / n
        const x = top * 0.965 * sin(a),
          z = top * 0.962 * cos(a) * s
        b.box(x, h + 1.449, z, 0.083, 0.695, 0.083, lip, 0, METAL)
        return V(x, h + 1.764, z)
      })
      b.pipe(ps, 0.067, lip, METAL, 5)
      b.pipe(
        ps.map((q) => q.clone().add(V(0, -0.353, 0))),
        0.041,
        metal,
        METAL,
        4,
      )
    }
  }
  return true
}
