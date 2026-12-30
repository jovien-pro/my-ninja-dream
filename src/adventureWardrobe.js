import { Batch, CLOTH, METAL, PI, TAU, V, array, clamp, cos, mix, sin, tint } from './geo.js'
import { crease, piping, shell } from './fittedLimbs.js'
import {
  LEATHER,
  SKIN,
  band,
  bandage,
  bell,
  blossom,
  buckle,
  cherry,
  curve,
  dome,
  dye,
  flex,
  gilt,
  ink,
  linen,
  measure,
  path,
  seam,
  sides,
  slab,
  smooth,
  strip,
  surface,
} from './squadForms.js'
import { beltBag, lamellar, medicine, pouch, roundShield, spool } from './squadGear.js'
import { drape, tailor, wrap } from './squadTailor.js'

// Height, half width, half depth and centre. The back is rounded over the
// ribs and hollow above the belt; the shoulders fall away from the neck.
// Inside the belt it tapers, leaving room for the chest to lean forward.
const torsos = {
  kaede: [
    [0.02, 0.11, 0.056, 0.004],
    [0.07, 0.126, 0.078, 0.002],
    [0.115, 0.142, 0.106, 0],
    [0.145, 0.153, 0.115, 0.002],
    [0.19, 0.149, 0.11, 0],
    [0.25, 0.155, 0.114, 0.002],
    [0.31, 0.164, 0.123, 0.002],
    [0.36, 0.17, 0.129, 0.004],
    [0.41, 0.171, 0.123, 0.009],
    [0.45, 0.163, 0.112, 0.014],
    [0.485, 0.143, 0.1, 0.018],
    [0.515, 0.11, 0.086, 0.02],
    [0.545, 0.078, 0.071, 0.017],
    [0.58, 0.062, 0.062, 0.012],
  ],
  rino: [
    [0.02, 0.114, 0.06, 0.004],
    [0.07, 0.13, 0.084, 0.002],
    [0.115, 0.146, 0.113, 0],
    [0.148, 0.163, 0.127, 0.002],
    [0.2, 0.159, 0.122, 0],
    [0.27, 0.16, 0.123, 0.002],
    [0.34, 0.166, 0.13, 0.004],
    [0.4, 0.168, 0.127, 0.008],
    [0.445, 0.16, 0.115, 0.013],
    [0.483, 0.141, 0.101, 0.017],
    [0.515, 0.108, 0.087, 0.018],
    [0.545, 0.078, 0.072, 0.015],
    [0.58, 0.063, 0.063, 0.012],
  ],
  takeru: [
    [0.02, 0.122, 0.062, 0.004],
    [0.07, 0.14, 0.088, 0.002],
    [0.115, 0.16, 0.119, 0],
    [0.15, 0.17, 0.127, 0.002],
    [0.22, 0.179, 0.13, 0.003],
    [0.3, 0.194, 0.139, 0.006],
    [0.37, 0.204, 0.146, 0.01],
    [0.42, 0.203, 0.139, 0.015],
    [0.46, 0.189, 0.124, 0.02],
    [0.495, 0.161, 0.107, 0.024],
    [0.525, 0.12, 0.09, 0.022],
    [0.555, 0.086, 0.076, 0.016],
    [0.585, 0.07, 0.069, 0.012],
  ],
}
// A lace knotted through two eyelets.
function lace(b, p, r, c) {
  b.pipe([p(-1), p(-0.4), p(0.4), p(1)], r, c, CLOTH, 6)
}

export function jacket(b, t) {
  const { kaede, coat, dark } = t
  const body = tailor(torsos[kaede ? 'kaede' : t.rino ? 'rino' : 'takeru'], {
    slack: t.takeru ? 0.4 : 1,
    bust: kaede ? 0.013 : t.takeru ? 0.008 : 0.003,
    ribs: kaede ? 0.05 : 0.06,
  })
  b.lathe(
    0,
    0,
    0,
    [
      [0.47, 0.07, 0.07, 0, 0.012],
      [0.54, 0.057, 0.06, 0, 0.01],
      [0.6, 0.051, 0.055, 0, 0.004],
      [0.65, 0.053, 0.058, 0, 0],
      [0.69, 0.062, 0.066, 0, 0.002],
    ].map((r) => (t.takeru ? r.map((v, i) => (i === 1 || i === 2 ? v * 1.12 : v)) : r)),
    (i, j) => tint(t.skin, j > 2 ? 0.82 : 0.96),
    SKIN,
    20,
  )
  let levels = [
    0.02, 0.055, 0.09, 0.122, 0.139, 0.152, 0.165, 0.18, 0.196, 0.212, 0.23, 0.25, 0.272, 0.295, 0.32, 0.345, 0.37,
    0.395, 0.42, 0.445, 0.465, 0.485, 0.505, 0.525, 0.545, 0.565, 0.58,
  ]
  // Hardly anything of the padded coat shows between the plates.
  const n = t.takeru ? 30 : 44
  if (t.takeru) levels = levels.filter((y, j) => y > 0.45 || j % 3 === 0)
  b.skin(
    levels.map((y) => array(n, (i) => body.on((i * TAU) / n, y))),
    (i, j) => {
      const k = drape((i * TAU) / n, levels[j])[1] * (j < 4 ? 0.8 : 1)
      if (levels[j] > 0.5) return t.rino ? 0xd3bb90 : dark
      if (kaede) return dye(coat, 0xc99a72, (1 - k) * 1.5)
      return tint(t.takeru ? dark : coat, k)
    },
    CLOTH,
  )
  if (kaede) robe(b, t, body)
  else if (t.takeru) cuirass(b, t, body)
  else tunic(b, t, body)
}

function robe(b, t, { on, front }) {
  const { trim, dark } = t
  // Close-fitting neck of the undershirt.
  const open = measure([
    [0.27, 0.012],
    [0.36, 0.045],
    [0.44, 0.08],
    [0.5, 0.106],
    [0.54, 0.074],
  ])
  surface(b, 12, 9, (u, v) => front((2 * u - 1) * open(0.27 + 0.27 * v)[1], 0.27 + 0.27 * v, 0.0028), dark)
  b.lathe(
    0,
    0,
    0,
    [
      [0.49, 0.112, 0.094, 0, 0.012],
      [0.525, 0.088, 0.08, 0, 0.012],
      [0.555, 0.07, 0.07, 0, 0.008],
      [0.6, 0.061, 0.064, 0, 0.003],
      [0.612, 0.063, 0.066, 0, 0.002],
      [0.617, 0.058, 0.061, 0, 0.002],
    ],
    (i, j) => tint(dark, j === 5 ? 0.7 : j === 3 ? 0.9 : 1.08),
    CLOTH,
    26,
  )
  // Each lapel is one length of cloth: it leaves the belt, crosses the chest
  // and climbs round the nape, where it stands away from the neck.
  for (const s of sides) {
    const over = s > 0 ? 0.0085 : 0.0035
    const outer = [
      front(-s * 0.03, 0.112, over),
      front(-s * 0.002, 0.18, over),
      front(s * 0.034, 0.255, over),
      front(s * 0.07, 0.33, over),
      front(s * 0.103, 0.405, over),
      front(s * 0.122, 0.462, over),
      V(s * 0.128, 0.507, 0.004),
      V(s * 0.11, 0.532, 0.064),
      V(s * 0.058, 0.548, 0.102),
      V(0, 0.552, 0.113),
    ]
    const inner = [
      front(-s * 0.08, 0.112, over),
      front(-s * 0.05, 0.186, over),
      front(-s * 0.014, 0.272, over),
      front(s * 0.026, 0.36, over),
      front(s * 0.064, 0.446, over + 0.004),
      V(s * 0.089, 0.533, -0.082),
      V(s * 0.112, 0.594, -0.022),
      V(s * 0.109, 0.632, 0.052),
      V(s * 0.063, 0.652, 0.103),
      V(0, 0.657, 0.117),
    ]
    const rail = (rows, k) => path(rows.map((p) => p.toArray()), k)
    const a = rail(outer, 30),
      c = rail(inner, 30)
    // Below the collar bones the band follows the chest under it.
    const lay = (j, u, lift) => {
      const p = a[j].clone().lerp(c[j], u)
      const k = p.z < 0 ? 1 - smooth(0.41, 0.48, p.y) : 0
      const n = V(s * 0.5 * (1 - k), 0.3 * (1 - k), j < 17 ? -1 : 0).normalize()
      const free = p.clone().addScaledVector(n, lift)
      return k ? free.lerp(front(p.x, p.y, over + lift), k) : free
    }
    b.skin(
      a.map((_, j) =>
        [
          [0, 0],
          [0.02, 0.005],
          [0.12, 0.0068],
          [0.5, 0.0072],
          [0.88, 0.0068],
          [0.98, 0.005],
          [1, 0],
        ].map(([u, h]) => lay(j, s > 0 ? 1 - u : u, h)),
      ),
      (i) => (i === 0 || i === 6 ? dark : tint(trim, i === 1 || i === 5 ? 0.8 : 1)),
      CLOTH,
      true,
      false,
    )
    const cord = (u, lift, r, color, m) => b.pipe(array(31, (j) => lay(j, u, lift)), r, color, m, 5)
    cord(0.985, 0.0035, 0.0048, dark, CLOTH)
    cord(0.86, 0.0082, 0.0024, gilt, METAL)
    cord(0.14, 0.0082, 0.0024, gilt, METAL)
  }
  // Shoulder seams and the centre seam of the back.
  for (const s of sides)
    seam(b, 12, (v) => on(PI + s * mix(1.02, 1.36, v), mix(0.15, 0.462, v), 0.0015), 0.0018, 0xc3ab8c)
  seam(b, 14, (v) => on(0, mix(0.13, 0.5, v), 0.0012), 0.0018, 0xc3ab8c)
  const pin = front(0.112, 0.368, 0.009)
  b.place(pin.x, pin.y, pin.z, [-0.08, -0.62, 0.2], () => blossom(b, 0.031, 5, cherry))
  spool(b, t)
}

function tunic(b, t, { on, front, back }) {
  const { trim, dark, coat } = t
  // Diagonal opening with a sewn facing, toggles and loops.
  const edge = (v) => mix(-0.074, 0.03, v),
    rise = (v) => 0.128 + 0.31 * v
  strip(
    b,
    array(17, (i) => front(edge(i / 16) + 0.012, rise(i / 16), 0.0005)),
    array(17, (i) => front(edge(i / 16) - 0.012, rise(i / 16), 0.0005)),
    0.005,
    dark,
  )
  seam(b, 16, (v) => front(edge(v) + 0.0155, rise(v), 0.002), 0.0016, gilt, METAL)
  for (const v of [0.2, 0.46, 0.72]) {
    lace(b, (u) => front(edge(v) + 0.024 * u, rise(v) + 0.004 * u, 0.0095), 0.0034, linen)
    const p = front(edge(v) + 0.004, rise(v), 0.0155)
    b.place(p.x, p.y, p.z, [0, 0, 1.35], () => b.ball(0, 0, 0, 0.0062, 0.0145, 0.0062, 0x8a5634, LEATHER, 8))
  }
  for (const s of sides) {
    // Pack straps, from the belt over the shoulder to the bag.
    const x = 0.1
    const run = (side) => [
      front(s * (x + 0.004 + side), 0.138, 0.002),
      front(s * (x + 0.002 + side), 0.2, 0.004),
      front(s * (x + side), 0.27, 0.006),
      front(s * (x + side), 0.34, 0.005),
      front(s * (x + side), 0.41, 0.005),
      front(s * (x + side), 0.465, 0.006),
      V(s * (x + side), 0.522 - 0.55 * Math.max(0, side), -0.03),
      V(s * (x + side), 0.527 - 0.55 * Math.max(0, side), 0.045),
      back(s * (x + side), 0.47, 0.007),
      back(s * (x + side), 0.38, 0.006),
      back(s * (x - 0.008 + side), 0.27, 0.005),
      back(s * (x - 0.012 + side), 0.17, 0.004),
    ].map((p) => p.toArray())
    const a = path(run(-0.0175), 26),
      c = path(run(0.0175), 26)
    strip(b, s > 0 ? c : a, s > 0 ? a : c, 0.0072, dark, LEATHER)
    for (const u of [0.13, 0.87])
      b.pipe(
        a.slice(1, 14).map((p, j) => p.clone().lerp(c[j + 1], u).add(V(0, 0, -0.0062))),
        0.0011,
        0xc08a4c,
        CLOTH,
        4,
      )
    const q = front(s * x, 0.372, 0.0145)
    b.place(q.x, q.y, q.z, [-0.05, -s * 0.52, 0], () => {
      b.place(0, 0, 0, [0, 0, PI / 2], () => buckle(b, 0.04, 0.05, 0.0034))
      b.box(0, -0.034, 0.002, 0.042, 0.009, 0.007, gilt, 0.003, METAL)
    })
  }
  scarf(b, t)
  medicine(b, t)
}
// Two loose turns of a long woollen scarf, one end thrown over the chest.
function scarf(b, t) {
  const cream = [0xe6cfa4, 0xf6e6c8]
  for (let k = 0; k < 2; k++) {
    const n = 28,
      m = 10
    const rows = array(m + 1, (j) =>
      array(n, (i) => {
        const a = (TAU * i) / n,
          q = (TAU * j) / m
        const front = clamp(-cos(a))
        const thick = (k ? 0.033 : 0.039) * (1 + 0.13 * sin(3 * a + k * 2) + 0.12 * front)
        // Long creases run round the neck and drift across the roll.
        const crimp = 0.0042 * cos(3 * q + 2.2 * sin(a + k * 1.4) + k) + 0.0022 * sin(6 * q - 4 * a)
        const r = thick + crimp
        const R = (k ? 0.084 : 0.106) + 0.006 * sin(2 * a + 1 + k)
        const y = (k ? 0.572 : 0.523) - (k ? 0.026 : 0.034) * front + (k ? -0.012 : 0.013) * sin(a)
        return V(
          (R + r * cos(q)) * sin(a),
          y + r * 0.92 * sin(q),
          (R * 1.04 + r * cos(q)) * cos(a) + 0.004,
        )
      }),
    )
    b.skin(
      rows,
      (i, j) => {
        const a = (TAU * i) / n,
          q = (TAU * j) / m
        const valley = 0.5 + 0.5 * cos(3 * q + 2.2 * sin(a + k * 1.4) + k)
        return tint(cream[k], (0.8 + 0.2 * valley) * (sin(q) < -0.7 ? 0.84 : 1))
      },
      CLOTH,
    )
  }
  const line = [
    [-0.052, 0.548, -0.118, 0.02],
    [-0.058, 0.512, -0.15, 0.027],
    [-0.052, 0.462, -0.157, 0.033],
    [-0.056, 0.404, -0.155, 0.036],
    [-0.05, 0.342, -0.152, 0.037],
    [-0.056, 0.296, -0.151, 0.039],
  ]
  const rail = (s) =>
    array(13, (j) => {
      const [x, y, z, w] = curve(line, j / 12)
      return V(x + s * w, y - 0.006 * s, z + 0.014 * (s > 0 ? 0.2 : 1) * (j / 12))
    })
  strip(b, rail(-1), rail(1), 0.0085, (i, j) => {
    if (j === 9 || j === 10) return t.trim
    return tint(cream[1], (i === 3 ? 0.88 : 1) * (j < 2 ? 0.82 : 1))
  })
  for (let i = 0; i < 7; i++) {
    const x = -0.056 + (i - 3) * 0.0115
    b.pipe(
      [
        V(x, 0.299, -0.149),
        V(x + 0.001 * (i - 3), 0.283, -0.151),
        V(x + 0.002 * (i - 3), 0.266 + 0.003 * (i % 2), -0.149),
      ],
      [0.0042, 0.0046, 0.0008],
      tint(cream[1], i % 2 ? 0.92 : 1.02),
      CLOTH,
      5,
    )
  }
  b.place(-0.055, 0.512, -0.166, [0.1, 0.14, 0], () => blossom(b, 0.03, 5, t.trim))
}

function cuirass(b, t, { on, front, back }) {
  const { coat, dark, trim } = t
  // Five lames slide under one another from the belt to the heart.
  lamellar(b, on, { count: 5, low: 0.142, plate: coat, cords: [trim, cherry] })
  // Breast and back plates, cut away for the arms.
  for (const s of [-1, 1]) {
    const plate = (u, v, lift) => {
      const w = mix(0.128, 0.086, smooth(0.25, 1, v))
      const x = (2 * u - 1) * w,
        y = 0.388 + 0.084 * v + 0.018 * (2 * u - 1) ** 2 * (1 - v) - 0.012 * bell((2 * u - 1) * 2.2) * v
      const p = (s < 0 ? front : back)(x, y, lift + 0.012)
      return p
    }
    slab(b, 12, 6, plate, 0.009, (i, j) => tint(coat, j > 6 ? 0.9 : 1.04), METAL)
    for (const v of [0.03, 0.97]) seam(b, 16, (u) => plate(u, v, 0.0095), 0.0034, gilt, METAL)
    for (const u of [0.015, 0.985]) seam(b, 6, (v) => plate(u, v, 0.0092), 0.0034, gilt, METAL)
    if (s < 0) {
      // A small rising sun, echoing the shield.
      const c = plate(0.5, 0.42, 0.012)
      b.place(c.x, c.y, c.z, [-0.1, 0, 0], () => {
        b.ball(0, 0, 0, 0.0145, 0.0145, 0.007, 0xc8442c, METAL, 14)
        for (let i = 0; i < 12; i++) {
          const a = (i * TAU) / 12,
            r = i % 2 ? 0.026 : 0.033
          const p = (k, da, z) => V(k * sin(a + da), k * cos(a + da), z - 0.0035)
          b.skin(
            [
              [p(0.0165, -0.2, 0.001), p(0.0175, 0, -0.005), p(0.0165, 0.2, 0.001)],
              [p(r, -0.02, 0), p(r, 0, -0.001), p(r, 0.02, 0)],
            ],
            gilt,
            METAL,
            true,
            false,
          )
        }
      })
      for (const q of sides) {
        const p = plate(0.5 + q * 0.38, 0.2, 0.011)
        dome(b, p.x, p.y, p.z, 0.0065)
      }
    }
  }
  // Padded shoulder straps buckle onto the breast plate.
  for (const s of sides) {
    const run = (side) =>
      [
        front(s * (0.088 + side), 0.432, 0.02),
        front(s * (0.09 + side), 0.47, 0.017),
        V(s * (0.093 + side), 0.53 - 0.5 * side, -0.052),
        V(s * (0.094 + side), 0.549 - 0.5 * side, 0.012),
        V(s * (0.092 + side), 0.53 - 0.5 * side, 0.078),
        back(s * (0.088 + side), 0.47, 0.018),
        back(s * (0.086 + side), 0.432, 0.02),
      ].map((p) => p.toArray())
    const a = path(run(-0.021), 18),
      c = path(run(0.021), 18)
    strip(b, s > 0 ? c : a, s > 0 ? a : c, 0.0125, (i) => (i === 2 || i === 5 ? 0x7c4630 : 0x5b3226), LEATHER)
    const p = front(s * 0.089, 0.447, 0.031)
    b.place(p.x, p.y, p.z, [-0.35, -s * 0.34, PI / 2], () => buckle(b, 0.042, 0.052, 0.0036))
  }
  collar(b, t)
  roundShield(b, t)
}
// Quilted standing collar, open at the throat.
function collar(b, t) {
  const point = (u, v, lift = 0) => {
    const a = (u - 0.5) * 2 * (PI - 0.085),
      flare = mix(0.094, 0.103, v) + 0.006 * sin(PI * v) + lift + 0.0016 * cos(u * TAU * 15) * sin(PI * v)
    const y = 0.527 + 0.086 * v - 0.034 * clamp(-cos(a)) + 0.012 * clamp(cos(a)) * v
    return V(flare * sin(a), y, flare * 0.94 * cos(a) + 0.012 - 0.018 * v)
  }
  surface(b, 38, 5, (u, v) => point(u, v, 0.007), (i, j) => tint(t.dark, 1.12 + 0.12 * (i % 2) - 0.05 * j))
  surface(b, 26, 2, (u, v) => point(u, v, -0.004), tint(t.dark, 0.74))
  const rim = [
    ...array(5, (i) => point(0, i / 5, 0.0015)),
    ...array(35, (i) => point(i / 34, 1, 0.0015)),
    ...array(5, (i) => point(1, 1 - (i + 1) / 5, 0.0015)),
  ]
  b.pipe(rim, 0.0062, gilt, CLOTH, 7)
  // Leather tab over the opening, pinned at both ends.
  const tab = (u, v, lift) => {
    const a = PI + (u - 0.5) * 0.62,
      y = 0.533 + 0.024 * v
    return V((0.106 + lift) * sin(a), y - 0.012, (0.1 + lift) * cos(a) + 0.002)
  }
  slab(b, 6, 3, tab, 0.0055, 0x7c4630, LEATHER)
  for (const u of [0.14, 0.86]) {
    const p = tab(u, 0.5, 0.0065)
    dome(b, p.x, p.y, p.z, 0.0055)
  }
  // One bar for each rank, sewn beside the opening.
  for (let j = 0; j < t.rank; j++) {
    const u = 0.105 + 0.022 * j
    seam(b, 3, (v) => point(1 - u, 0.24 + 0.5 * v, 0.0095), 0.0036, 0xd04a2b)
  }
}

const trouserDye = (t) => (t.kaede ? 0x3d2839 : t.rino ? 0x21394c : 0x30426a)

export function sash(b, t) {
  const cut = measure(
    t.takeru
      ? [
          [-0.14, 0.12, 0.112, 0.006],
          [-0.09, 0.17, 0.128, 0.008],
          [-0.03, 0.182, 0.135, 0.008],
          [0.03, 0.168, 0.127, 0.003],
          [0.12, 0.158, 0.118, 0],
        ]
      : [
          [-0.14, 0.112, 0.104, 0.008],
          [-0.09, 0.164, 0.123, 0.011],
          [-0.03, 0.171, 0.13, 0.011],
          [0.03, 0.153, 0.119, 0.004],
          [0.12, 0.141, 0.107, 0],
        ],
  )
  b.skin(
    [-0.14, -0.115, -0.09, -0.06, -0.03, 0, 0.03, 0.075, 0.12].map((y) =>
      array(30, (i) => {
        const a = (i * TAU) / 30,
          [, w, d, z] = cut(y)
        // Two separate curves under the coat, rather than a barrel.
        const seat = 0.009 * clamp(cos(a)) * bell((Math.abs(wrap(a)) - 0.55) / 0.4) * bell((y + 0.06) / 0.05)
        return V((w + seat) * sin(a), y, (d + seat) * cos(a) + z)
      }),
    ),
    (i, j) => tint(trouserDye(t), j < 2 ? 0.86 : 1),
    CLOTH,
  )
  if (t.kaede) return obi(b, t)
  const c = t.rino ? 0x2b5e54 : 0x633a29
  const [w, d] = t.takeru ? [0.171, 0.13] : [0.157, 0.123]
  // Under-sash with two rolled wraps, then a proper strap over it.
  b.lathe(
    0,
    0.064,
    0.002,
    [
      [-0.05, w * 0.96, d * 0.96],
      [-0.046, w + 0.005, d + 0.005],
      [-0.018, w + 0.009, d + 0.009],
      [-0.006, w + 0.004, d + 0.004],
      [0.006, w + 0.004, d + 0.004],
      [0.022, w + 0.009, d + 0.009],
      [0.046, w + 0.004, d + 0.004],
      [0.05, w * 0.95, d * 0.95],
    ],
    (i, j) => tint(t.rino ? 0xe4cda2 : ink, j === 3 || j === 4 ? 0.72 : 0.96 + 0.05 * sin(i * 1.9)),
    CLOTH,
    36,
    (p, a, j) => {
      p.y += 0.006 * sin(a * 2 + j * 0.5)
    },
  )
  const R = w + 0.0125,
    D = d + 0.0125
  const belt = (a, y, off = 0) => V((R + off) * sin(a), 0.062 + y + 0.004 * sin(a), (D + off) * cos(a) + 0.002)
  b.skin(
    [
      [-0.027, -0.007],
      [-0.028, 0.001],
      [-0.024, 0.005],
      [0, 0.0062],
      [0.024, 0.005],
      [0.028, 0.001],
      [0.027, -0.007],
    ].map(([y, off]) => array(40, (i) => belt((TAU * i) / 40, y, off))),
    (i, j) => tint(c, j === 0 || j === 6 ? 0.6 : j === 2 || j === 4 ? 1.22 : 1),
    LEATHER,
  )
  for (const y of [-0.0205, 0.0205])
    seam(b, 44, (u) => belt(u * TAU, y, 0.0062), 0.0013, t.rino ? 0xd8b06a : 0xb98048, CLOTH, 4)
  // The loose tip passes through the buckle and its keeper.
  const from = PI - 0.12,
    to = PI - 0.98
  slab(
    b,
    8,
    3,
    (u, v, lift) => belt(mix(from, to - 0.05 * sin(PI * v), u), (v - 0.5) * 0.043, lift + 0.0055),
    0.0045,
    tint(c, 1.14),
    LEATHER,
  )
  const centre = belt(PI, 0, 0.0125)
  b.place(centre.x, centre.y, centre.z, 0, () => buckle(b, 0.066, 0.068, 0.0052))
  for (const a of [PI - 0.36, PI + 0.75, PI - 1.15]) {
    const lo = belt(a, -0.033, 0.007),
      hi = belt(a, 0.033, 0.007)
    const mid = belt(a, 0, 0.0145)
    b.pipe([lo, belt(a, -0.026, 0.0135), mid, belt(a, 0.026, 0.0135), hi], 0.0052, tint(c, 0.78), LEATHER, 6)
  }
  for (let j = 0; j < 4; j++) {
    const p = belt(PI - 0.5 - j * 0.105, 0, 0.0108)
    b.ball(p.x, p.y, p.z, 0.0034, 0.0034, 0.002, j ? ink : gilt, METAL, 7)
  }
  if (t.rino) {
    const p = belt(PI + 0.88, -0.026, 0.012)
    b.ring(p.x, p.y - 0.014, p.z, 0.015, 0.015, 0.0027, gilt, METAL, 18, 6)
    tassel(b, p.x, p.y - 0.032, p.z - 0.003, 0.0105, 0.086, 0xcb6530)
  } else beltBag(b)
}
function tassel(b, x, y, z, r, len, c) {
  b.lathe(
    x,
    y,
    z,
    [
      [-len, r * 1.25],
      [-len * 0.96, r * 1.32],
      [-len * 0.55, r * 1.12],
      [-len * 0.24, r * 0.98],
      [-len * 0.16, r * 0.6],
      [-len * 0.08, r * 0.98],
      [0, r * 0.4],
    ],
    (i, j) => (j === 4 ? gilt : tint(c, i % 2 ? 0.8 : 1.06)),
    CLOTH,
    14,
    (p) => {
      p.x += 0.1 * p.y
    },
  )
}
function obi(b, t) {
  const wide = (a, y, off = 0) =>
    V((0.158 + off) * sin(a), 0.066 + y + 0.007 * sin(a), (0.123 + off) * cos(a) + 0.002)
  // Broad brocade, crossed at the front by the last turn.
  b.skin(
    [
      [-0.058, -0.01],
      [-0.057, 0],
      [-0.05, 0.005],
      [-0.02, 0.0075],
      [0.018, 0.0075],
      [0.05, 0.005],
      [0.057, 0],
      [0.058, -0.01],
    ].map(([y, off]) => array(42, (i) => wide((TAU * i) / 42, y, off + 0.0012 * sin(i * 2.6)))),
    (i, j) => tint(cherry, j === 0 || j === 7 ? 0.6 : 0.98 + 0.05 * sin(i * 1.7)),
    CLOTH,
  )
  for (const y of [-0.05, 0.05]) seam(b, 44, (u) => wide(u * TAU, y, 0.0062), 0.0028, gilt, METAL, 5)
  const slope = (u) => mix(0.036, -0.03, u)
  strip(
    b,
    array(15, (i) => wide(PI + mix(0.86, -0.86, i / 14), slope(i / 14) - 0.017, 0.0085)),
    array(15, (i) => wide(PI + mix(0.86, -0.86, i / 14), slope(i / 14) + 0.017, 0.0085)),
    0.0042,
    0xb82140,
  )
  // Braided cord and its clasp.
  for (let i = 0; i < 2; i++)
    seam(
      b,
      66,
      (u) => wide(u * TAU, 0.0085 * sin(TAU * 11 * u + PI * i) * 0.7, 0.0135 + 0.002 * cos(TAU * 11 * u + PI * i)),
      0.0038,
      i ? 0xf2c469 : linen,
      CLOTH,
      5,
    )
  const p = wide(PI + 0.36, 0, 0.021)
  b.place(p.x, p.y, p.z, [0, 0.3, 0.2], () => {
    b.ring(0, 0, 0, 0.0265, 0.0265, 0.0036, gilt, METAL, 24, 6)
    blossom(b, 0.0235, 5, linen)
  })
  const q = wide(PI + 0.55, -0.02, 0.018)
  tassel(b, q.x, q.y, q.z, 0.0115, 0.112, cherry)
  // The bow: two full loops with a hollow you can see into, two tails.
  for (const s of sides) {
    const loop = [
      [0.006, 0.068, 0.176, 0.017],
      [0.05, 0.082, 0.203, 0.034],
      [0.112, 0.092, 0.214, 0.048],
      [0.158, 0.084, 0.196, 0.049],
      [0.12, 0.07, 0.17, 0.042],
      [0.055, 0.064, 0.16, 0.03],
      [0.006, 0.066, 0.158, 0.017],
    ]
    const rail = (k) =>
      array(19, (i) => {
        const [x, y, z, w] = curve(loop, i / 18)
        return V(s * x, y + k * w * 0.86, z - k * w * 0.3)
      })
    strip(b, rail(-1), rail(1), 0.004, (i, j) => tint(0xb01f3e, (j > 9 ? 0.72 : 1.08) * (j % 5 === 2 ? 0.88 : 1)))
    b.pipe(rail(1), 0.0026, gilt, METAL, 5)
    const tail = [
      [0.012, 0.05, 0.166, 0.02],
      [0.036, -0.012, 0.186, 0.025],
      [0.056, -0.09, 0.216, 0.029],
      [0.082, -0.17, 0.252, 0.033],
      [0.1, -0.243, 0.283, 0.036],
    ]
    const edge = (k) =>
      array(13, (i) => {
        const f = i / 12,
          [x, y, z, w] = curve(tail, f)
        return V(s * (x + k * w), y + (k > 0 ? 0.016 : -0.004) * f, z + 0.006 * sin(f * 8 + k))
      })
    const a = edge(-1),
      c = edge(1)
    strip(b, a, c, 0.0038, (i, j) => (j > 10 ? gilt : tint(0xb01f3e, i === 3 || i === 4 ? 0.92 : 1.06)))
  }
  b.lathe(
    0,
    0.068,
    0.168,
    [
      [-0.036, 0.014, 0.012],
      [-0.03, 0.024, 0.021],
      [-0.01, 0.0215, 0.022],
      [0.01, 0.0215, 0.022],
      [0.03, 0.024, 0.021],
      [0.036, 0.014, 0.012],
    ],
    (i) => tint(0x861732, i % 3 ? 1.1 : 0.84),
    CLOTH,
    18,
  )
  band(b, 0.068, 0.0245, 0.024, 0.013, gilt, METAL, 0, 0.168, 18)
}

// Each panel is cut in polar coordinates, with its own lining and edging.
// Displacement increases down the cloth, leaving the seam fixed at the waist.
export function coatTails(waist, mat, t) {
  const { kaede, rino, takeru } = t
  const b = new Batch()
  const strips = sides.map((s) => {
    const len = kaede ? 0.628 : rino ? 0.278 + 0.031 * t.rank : 0.214 + 0.012 * t.rank
    const width = kaede ? 2.09 : rino ? 2.02 : 1.16
    const start = takeru ? 0.72 : 0.012
    const hem = (u) =>
      kaede ? 0.95 - 0.18 * u + 0.05 * cos(6 * u) : rino ? 0.95 - 0.17 * u + 0.03 * cos(9 * u) : 0.95
    const point = (u, v, off = 0) => {
      const a = s * (start + width * u + 0.02 * sin(v * 4 + u * 5))
      // Pleats are shut under the belt and open out towards the hem.
      const phase = u * (kaede ? 5 : 6) * TAU + 0.5 * sin(v * 3)
      const pleat = takeru ? 0 : (kaede ? 0.021 : 0.017) * (sin(phase) + 0.28 * sin(2 * phase)) * v ** 0.75
      const extra =
        (kaede ? 0.17 : rino ? 0.105 : 0.05) * v ** 1.15 + (rino ? 0.034 : takeru ? 0.012 : 0.017) * sin(PI * 0.76 * v)
      const rx = (takeru ? 0.184 : 0.168) + extra + pleat + off,
        rz = (takeru ? 0.148 : 0.138) + extra * 0.8 + pleat + off
      return V(rx * sin(a), 0.026 - len * v * hem(u), rz * cos(a) + 0.026 * v + 0.004)
    }
    if (takeru) {
      // Two hanging guards of the cuirass, laced lame by lame.
      for (let j = 0; j < 4; j++) {
        const lame = (u, v, lift) => point(u, (j + v * 1.16) / 4.16, lift + 0.006 * v + 0.002)
        slab(b, 12, 3, lame, 0.0075, (i, k) => tint(j === 3 ? 0xc55a2a : t.trim, k > 3 ? 0.8 : 1.04), METAL)
        seam(b, 14, (u) => lame(u, 0.93, 0.0088), 0.0032, gilt, METAL)
        if (j)
          for (let i = 0; i < 5; i++) {
            const u = 0.1 + 0.2 * i
            for (const d of sides)
              b.pipe(
                [
                  lame(u + d * 0.012, 0.02, 0.0095),
                  lame(u + d * 0.012, 0.3, 0.0112),
                  lame(u + d * 0.012, 0.55, 0.0095),
                ],
                0.003,
                i % 2 ? cherry : linen,
                CLOTH,
                5,
              )
          }
      }
    } else {
      const fold = (u) => sin(u * (kaede ? 5 : 6) * TAU)
      surface(
        b,
        40,
        13,
        (u, v) => point(u, v),
        (i, j) => tint(t.coat, 0.93 + 0.075 * fold(i / 40) * Math.min(1, j / 5)),
      )
      surface(b, 40, 7, (u, v) => point(u, v * 0.995, -0.0055), kaede ? 0x8f1d3a : t.trim)
      for (const u of [0, 1]) {
        seam(b, 14, (v) => point(u, v), 0.0055, t.dark)
        seam(b, 14, (v) => point(u ? 0.968 : 0.032, v, 0.0025), 0.0028, kaede ? gilt : linen)
      }
      // The woven border follows the same pleats.
      const border = (v, h, c, m, off = 0.0035) => surface(b, 40, 2, (u, k) => point(u, v + k * h, off), c, m)
      border(0.885, 0.1, t.trim, CLOTH)
      border(0.868, 0.014, gilt, METAL, 0.0045)
      seam(b, 44, (u) => point(u, 0.992), 0.0055, t.dark)
      // Lozenges and seeds are inlaid: every corner lies on the cloth.
      const count = kaede ? 7 : 6
      for (let k = 0; k < count; k++) {
        const u = (k + 0.5) / count
        const tall = (k % 2 ? 0.066 : 0.044) + 0.012 * (t.rank - 1),
          wide = (kaede ? 0.034 : 0.036) * (k % 2 ? 1 : 0.8)
        const mid = 0.852 - tall
        for (const [w, h, c, off] of [
          [wide, tall, t.trim, 0.004],
          [wide * 0.42, tall * 0.42, kaede ? 0xf3cf7c : linen, 0.0062],
        ])
          b.skin(
            array(5, (j) => {
              const f = j / 2 - 1
              return array(5, (i) => point(u + (i / 2 - 1) * w * Math.max(0.03, 1 - Math.abs(f)), mid + f * h, off))
            }),
            c,
            CLOTH,
            true,
            false,
          )
        const q = point(u, mid - tall - 0.022, 0.004)
        b.ball(q.x, q.y, q.z, 0.0068, 0.0085, 0.0068, gilt, METAL, 7)
      }
    }
    const mesh = b.mesh(waist, mat)
    const pos = mesh.geometry.attributes.position
    const rest = pos.array.slice()
    // Cache the free length per vertex. Vertices of the trim are driven by
    // the same wave as the cloth behind them.
    const lift = new Float32Array(pos.count)
    for (let i = 0; i < pos.count; i++) lift[i] = clamp((0.02 - rest[3 * i + 1]) / len)
    return { mesh, s, rest, pos, lift }
  })
  let last = -1
  return (time, speed, lean, bank) => {
    const breeze = 0.069 + 0.13 * speed
    for (const { mesh, s, rest, pos, lift } of strips) {
      mesh.rotation.x = -speed * 0.875 - 0.052 * sin(time * 3.1 + s)
      mesh.rotation.z = s * (0.038 + speed * 0.116) + bank * 0.25 + sin(time * 2.6 + s) * 0.038
      mesh.rotation.y = 0.041 * s * sin(time * 2.36)
      if (Math.abs(time - last) < 1 / 40) continue
      const phase = time * (3.46 + speed * 3.3) + s * 0.62
      for (let i = 0, j = 0; i < lift.length; i++, j += 3) {
        const u = lift[i]
        const d = u * u * breeze * sin(phase - 3.99 * u + 6 * rest[j])
        pos.array[j] = rest[j] + d * 0.22
        pos.array[j + 1] = rest[j + 1] + 0.053 * d
        pos.array[j + 2] = rest[j + 2] + d * 0.422
      }
      pos.needsUpdate = true
    }
    if (Math.abs(time - last) >= 1 / 40) last = time
  }
}

// Millimetres: height, half width, half depth, back, outwards, dye, tilt.
// Thigh and calf share the section at the knee and bend it together.
const trousers = {
  kaede: {
    thigh: [
      [-426, 51, 57, -2],
      [-410, 52, 58, -3],
      [-392, 52, 59, -3, 0, 0.94, 3],
      [-374, 54, 60, -1, 0, 1, 3],
      [-350, 57, 63, 0, 0, 0.97, 4],
      [-318, 61, 69, 0, 1],
      [-280, 66, 76, 0, 2],
      [-236, 72, 84, 0, 3],
      [-190, 77, 91, 1, 4],
      [-144, 81, 97, 2, 5],
      [-104, 84, 101, 3, 4],
      [-66, 85, 104, 4, 1],
      [-28, 83, 105, 5, -3],
      [8, 78, 102, 5, -7],
      [44, 68, 92, 4, -12],
    ],
    calf: [
      [-388, 36, 42, 2],
      [-352, 37, 43, 3],
      [-312, 39, 46, 5],
      [-268, 44, 52, 9],
      [-222, 50, 60, 13, 1],
      [-176, 55, 66, 16, 2],
      [-134, 57, 68, 15, 2],
      [-98, 55, 65, 11, 1],
      [-66, 52, 61, 5],
      [-42, 51, 59, 1],
      [-20, 51, 58, -1],
      [0, 51, 57, -2],
    ],
  },
  rino: {
    // Cropped trousers, blousing over the wraps below the knee.
    thigh: [
      [-426, 66, 71, 0],
      [-408, 65, 70, 0, 0, 1, 3],
      [-388, 64, 69, 0, 0, 0.92, 4],
      [-366, 67, 73, 0, 0, 1, 4],
      [-338, 68, 75, 1, 1, 0.98, 5],
      [-300, 71, 80, 1, 2],
      [-254, 75, 86, 1, 3],
      [-206, 79, 92, 1, 4],
      [-158, 82, 97, 2, 5],
      [-112, 85, 101, 3, 4],
      [-70, 86, 104, 4, 1],
      [-28, 84, 104, 5, -3],
      [8, 79, 100, 5, -7],
      [44, 69, 91, 4, -12],
    ],
    calf: [
      [-388, 38, 44, 2],
      [-346, 40, 46, 3],
      [-300, 43, 50, 6],
      [-250, 48, 57, 10],
      [-204, 53, 63, 13, 1],
      [-170, 55, 65, 14, 1],
      [-152, 56, 65, 13, 1, 0.7],
      [-150, 66, 74, 11, 1, 0.76, 5],
      [-139, 74, 82, 9, 1, 0.98, 7],
      [-116, 77, 85, 7, 1, 1.02, 7],
      [-88, 74, 81, 5, 1, 0.96, 5],
      [-58, 70, 76, 2, 0, 1, 4],
      [-28, 67, 73, 0, 0, 0.97, 2],
      [0, 66, 71, 0],
    ],
  },
  takeru: {
    // Full riding trousers, tied under the knee and tucked into the greaves.
    thigh: [
      [-426, 72, 78, 0],
      [-406, 76, 83, 1, 0, 0.93, 5],
      [-380, 84, 92, 2, 1, 1, 7],
      [-350, 92, 101, 3, 3, 0.95, 7],
      [-312, 97, 107, 3, 5, 1, 6],
      [-268, 99, 111, 3, 6],
      [-220, 99, 112, 3, 6],
      [-172, 97, 112, 3, 5],
      [-124, 94, 110, 3, 3],
      [-76, 92, 110, 4, 0],
      [-30, 88, 107, 5, -4],
      [8, 82, 103, 5, -8],
      [46, 71, 93, 4, -13],
    ],
    calf: [
      [-388, 42, 49, 2],
      [-346, 44, 51, 3],
      [-300, 48, 56, 6],
      [-250, 55, 64, 11],
      [-204, 61, 71, 15, 1],
      [-162, 64, 74, 16, 2],
      [-128, 64, 73, 14, 2, 0.82],
      [-112, 68, 76, 11, 1, 0.86, 3],
      [-96, 78, 86, 8, 1, 1, 6],
      [-70, 80, 88, 5, 1, 1, 6],
      [-42, 76, 83, 2, 0, 0.96, 4],
      [-20, 73, 79, 0],
      [0, 72, 78, 0],
    ],
  },
}
// Radii of the trouser leg at a height in metres, for what is worn on it.
const metres = (rows, s) =>
  measure(rows.map(([y, w, d, z = 0, x = 0]) => [y, w, d, z, x * s].map((n) => n / 1000)))

export function legs(b, t, s, leg, shin, foot, mat) {
  const { kaede, rino, takeru } = t
  const cut = trousers[kaede ? 'kaede' : rino ? 'rino' : 'takeru']
  const dark = trouserDye(t)
  const loose = kaede ? 0.55 : 1
  const round = kaede ? { mid: true } : { hi: true }
  const bends = []
  const joint = (pivot) => ({ knee: true, pivot, lower: !pivot })
  shell(b, round, s, cut.thigh, dark, CLOTH, (p, a, f, o) => {
    // Pulled from the crotch, then broken behind and in front of the knee.
    crease(p, a, PI + s * 0.6, p.y + 62 + 40 * o, 17, 5 * loose)
    crease(p, a, PI + s * 0.5, p.y + 118 + 46 * o, 16, 5 * loose)
    crease(p, a, s * 0.3, p.y + 92 - 30 * o, 18, 5 * loose)
    crease(p, a, s * 1.5, p.y + 232 - 24 * f, 19, 4 * loose)
    crease(p, a, 0, p.y + 356 + 26 * o, 14, 6 * loose)
    crease(p, a, 0, p.y + 388 - 24 * o, 12, 6 * loose)
    crease(p, a, PI, p.y + 338 - 22 * o, 13, 5.5 * loose)
    crease(p, a, PI, p.y + 374 + 18 * o, 13, 5.5 * loose)
  }, joint(-426))
  const thigh = metres(cut.thigh, s)
  const hoop = (y, h, off, c, m = CLOTH, tilt = 0) => {
    const n = 28
    b.skin(
      [
        [-0.5, -0.004],
        [-0.47, 0.6],
        [-0.3, 1],
        [0.3, 1],
        [0.47, 0.6],
        [0.5, -0.004],
      ].map(([v, k]) =>
        array(n, (i) => {
          const a = (i * TAU) / n,
            at = y + v * h + tilt * sin(a + 0.6)
          const [, w, d, z, x] = thigh(at)
          return V((w + off * k) * sin(a) + x, at, (d + off * k) * cos(a) + z)
        }),
      ),
      typeof c === 'function' ? c : (i, j) => tint(c, j === 0 || j === 5 ? 0.66 : 1),
      m,
    )
  }
  if (!kaede)
    // Outer seam, welted.
    seam(
      b,
      13,
      (v) => {
        const y = mix(-0.045, -0.36, v),
          [, w, d, z, x] = thigh(y),
          a = s * (PI / 2 - 0.12)
        return V((w + 0.0015) * sin(a) + x, y, (d + 0.0015) * cos(a) + z)
      },
      0.0042,
      takeru ? 0xc9722b : t.trim,
    )
  const gear = s === (rino ? -1 : 1)
  if (gear) {
    // Bandage under the pouch: each turn overlaps the one below.
    for (let i = 0; i < 4; i++)
      hoop(-0.3 + i * 0.027, 0.035, 0.0055 + 0.0012 * i, i % 2 ? 0xe2cfae : linen, CLOTH, 0.006 * (i % 2 ? 1 : -1))
    for (const y of [-0.276, -0.196]) hoop(y, 0.019, 0.0115, kaede ? 0x5d2a38 : 0x5d3a2a, LEATHER, 0.003 * s)
    pouch(b, t, s)
  } else {
    hoop(-0.262, 0.026, 0.007, takeru ? 0x6b3d2b : ink, LEATHER, -0.007 * s)
    for (let j = 0; j < t.level; j++) {
      const a = PI - s * (0.25 + 0.2 * j),
        [, w, d, z, x] = thigh(-0.262)
      dome(b, (w + 0.0085) * sin(a) + x, -0.262 - 0.007 * s * sin(a + 0.6), (d + 0.0085) * cos(a) + z, 0.0052)
    }
  }
  bends.push(flex(b, b.mesh(leg, mat), shin))

  shell(b, round, s, cut.calf, dark, CLOTH, (p, a, f, o) => {
    if (kaede) return
    crease(p, a, 0, p.y + 34 + 22 * o, 12, 5)
    crease(p, a, PI, p.y + 52 - 20 * o, 13, 5)
    crease(p, a, s * 1.5, p.y + 78 + 20 * f, 13, 6)
  }, joint(0))
  const calf = metres(cut.calf, s)
  const ring = (y, off, a) => {
    const [, w, d, z, x] = calf(y)
    return V((w + off) * sin(a) + x, y, (d + off) * cos(a) + z)
  }
  // Wraps climb the shin in one spiral, each edge resting on the last.
  const gait = rino ? 0xd8caa8 : kaede ? 0x7c3a51 : 0x6b4e3f
  const [low, high] = kaede ? [-0.322, -0.078] : rino ? [-0.322, -0.158] : [-0.322, -0.128]
  // A greave hides most of the wraps.
  const turns = takeru || t.rank > 1 ? 4 : kaede ? 8 : 6
  bandage(b, ring, low, high, turns, gait)
  if (kaede || rino) {
    // Garter with a short knotted end.
    const y = high + 0.004
    piping(b, array(24, (k) => ring(y, 0.008, (k * TAU) / 24)), t.trim, 0.0052)
    const p = ring(y, 0.012, s * 1.9)
    b.ball(p.x, p.y, p.z, 0.009, 0.0085, 0.008, t.trim, CLOTH, 8)
    for (const d of [0, 1])
      b.pipe(
        [
          p,
          p.clone().add(V(s * 0.012, -0.016 - 0.004 * d, 0.004 + 0.009 * d)),
          p.clone().add(V(s * 0.01, -0.044 - 0.01 * d, 0.006 + 0.014 * d)),
        ],
        [0.005, 0.0065, 0.0022],
        t.trim,
        CLOTH,
        6,
      )
  }
  if (takeru || t.rank > 1) greave(b, t, s, ring)
  if (takeru || t.rank === 3) kneecap(b, t)
  bends.push(flex(b, b.mesh(shin, mat), shin))
  sandal(b, t, s)
  b.mesh(foot, mat)
  return () => bends.forEach((bend) => bend())
}
function greave(b, t, s, ring) {
  const steel = t.takeru ? t.trim : t.dark,
    edge = t.takeru ? gilt : t.trim
  const wide = t.takeru ? 1.15 : 1.02
  const plate = (u, v, lift) => {
    const a = PI + (2 * u - 1) * wide * (0.86 + 0.14 * v),
      y = -0.338 + 0.226 * v + 0.026 * (1 - (2 * u - 1) ** 2) * smooth(0.55, 1, v)
    return ring(Math.min(y, -0.03), lift + 0.0085 + 0.0075 * bell((2 * u - 1) * 3.4), a).setY(y)
  }
  slab(b, 12, 8, plate, 0.0055, (i, j) => tint(steel, (i === 7 ? 1.3 : 1) * (j < 2 ? 0.8 : 1)), METAL)
  const frame = [
    ...array(9, (i) => plate(0.02, 0.015 + (0.97 * i) / 9, 0.0062)),
    ...array(13, (i) => plate(0.02 + (0.96 * i) / 12, 0.985, 0.0062)),
    ...array(9, (i) => plate(0.98, 0.985 - (0.97 * (i + 1)) / 9, 0.0062)),
  ]
  b.pipe(frame, 0.0034, edge, METAL, 6)
  const span = PI - wide * 0.9
  const rail = (y) => array(15, (i) => ring(y, 0.0062, span * (i / 7 - 1)))
  for (const v of [0.2, 0.7]) {
    // Straps go round the calf behind the plate.
    const y = -0.338 + 0.226 * v
    strip(
      b,
      rail(y + 0.009),
      rail(y - 0.009),
      0.0042,
      0x4d2e27,
      LEATHER,
    )
    const p = ring(y, 0.013, s * 1.72)
    b.place(p.x, p.y, p.z, [0, -s * 1.42, PI / 2], () => buckle(b, 0.022, 0.02, 0.0022))
  }
}
function kneecap(b, t) {
  // Cupped plate over a quilted pad; it rides with the shin.
  const z = t.takeru ? -0.079 : t.rino ? -0.071 : -0.06
  const cap = (u, v, lift) => {
    const x = (2 * u - 1) * 0.056,
      y = -0.062 + 0.112 * v
    const wide = 1 - 0.42 * Math.abs(2 * v - 1) ** 2.6
    const back = 0.035 * Math.abs(2 * u - 1) ** 2.2 + 0.012 * (2 * v - 1) ** 2
    return V(x * wide, y - 0.012 - 0.006 * (2 * u - 1) ** 2, z + back - lift)
  }
  slab(b, 10, 8, (u, v, lift) => cap(u * 1.12 - 0.06, v * 1.12 - 0.06, lift), 0.008, ink, LEATHER)
  slab(b, 10, 8, cap, 0.0155, (i, j) => tint(t.trim, i === 6 ? 1.2 : 1), METAL)
  b.pipe(
    array(11, (i) => {
      const u = 0.06 + 0.088 * i
      return cap(u, 0.42 + 0.22 * Math.abs(2 * u - 1), 0.0168)
    }),
    0.0029,
    gilt,
    METAL,
    6,
  )
  for (const d of sides) {
    const p = cap(0.5 + 0.36 * d, 0.76, 0.0165)
    dome(b, p.x, p.y, p.z, 0.0048)
  }
}
// Boot sandal: shaped sole, heel, soft upper open over five toes.
function sandal(b, t, s) {
  // Outline of the sole: along the foot, inner and outer half widths.
  const last = measure([
    [-0.208, 0.004, 0.004],
    [-0.202, 0.03, 0.022],
    [-0.184, 0.044, 0.036],
    [-0.15, 0.05, 0.048],
    [-0.11, 0.046, 0.05],
    [-0.06, 0.036, 0.046],
    [-0.01, 0.034, 0.042],
    [0.03, 0.038, 0.041],
    [0.058, 0.031, 0.032],
    [0.072, 0.012, 0.012],
    [0.075, 0.002, 0.002],
  ])
  const zs = [-0.208, -0.2, -0.186, -0.165, -0.14, -0.112, -0.08, -0.048, -0.016, 0.014, 0.04, 0.058, 0.07, 0.075]
  const loop = (y, k) => {
    const half = (side) =>
      zs.map((z) => {
        const [, inner, outer] = last(z)
        const w = (side === s ? outer : inner) * k + (k - 1) * 0.02
        const spring = z < -0.14 ? 0.011 * ((-0.14 - z) / 0.068) ** 2 : 0
        return V(side * Math.max(0.001, w), y + spring, z * (0.94 + 0.06 * k))
      })
    return [...half(1), ...half(-1).reverse()]
  }
  const sole = [
    [-0.112, 0.94],
    [-0.11, 1.02],
    [-0.1, 1.05],
    [-0.098, 1.0],
    [-0.095, 1.05],
    [-0.084, 1.05],
    [-0.081, 0.98],
    [-0.081, 0.5],
  ].map(([y, k]) => loop(y, k))
  const layers = [0x23202c, 0x23202c, 0x2f2a36, 0x15131b, t.trim, tint(t.trim, 1.12), 0x6d5140, 0x7d6049]
  b.skin(sole, (i, j) => layers[j], LEATHER)
  const under = sole[0],
    base = b.p.length / 3,
    down = V(0, -1, 0)
  for (const p of under) b.add(p, down, 0x1d1a24, LEATHER)
  for (let i = 2; i < under.length; i++) b.idx.push(base, base + i - 1, base + i)
  // Heel, instep and ankle in one swept form.
  const upper = [
    // y, width, depth, centre
    [-0.083, 0.044, 0.092, -0.016],
    [-0.07, 0.0465, 0.097, -0.021],
    [-0.055, 0.046, 0.095, -0.021],
    [-0.038, 0.044, 0.086, -0.015],
    [-0.02, 0.0415, 0.071, -0.004],
    [0, 0.04, 0.058, 0.003],
    [0.022, 0.041, 0.051, 0.004],
    [0.046, 0.043, 0.051, 0.004],
    [0.052, 0.0465, 0.0545, 0.004],
    [0.059, 0.0465, 0.0545, 0.004],
    [0.063, 0.041, 0.049, 0.004],
  ]
  const wide = t.takeru ? 1.1 : t.kaede ? 0.95 : 1
  b.lathe(
    0,
    0,
    0,
    upper.map(([y, w, d, z]) => [y, w * wide, d, 0, z]),
    (i, j) => (j === 8 || j === 9 ? t.trim : tint(t.dark, j < 1 ? 0.7 : 1.05)),
    LEATHER,
    26,
    (p, a, j) => {
      const c = cos(a)
      // Hollow under the ankle bones, tendon behind.
      if (j > 3 && j < 8) {
        p.x += Math.sign(sin(a)) * 0.0035 * bell((p.y - 0.004) / 0.012) * Math.abs(sin(a)) ** 6
        if (c > 0) p.x *= 1 - 0.12 * c * c
      }
    },
  )
  for (let i = 0; i < 5; i++) {
    // Big toe on the inside, the others step back along the outline.
    const big = i === 0
    const x = -s * (big ? 0.0275 : 0.0045 - (i - 1) * 0.0158),
      z = -0.176 + [0, 0.002, 0.007, 0.0145, 0.025][i],
      r = [0.0155, 0.0098, 0.0094, 0.0088, 0.0085][i]
    const top = -0.079 + r * 0.9
    b.pipe(
      [
        V(x * 0.94, top + 0.003, z + 0.056),
        V(x * 0.98, top + 0.0045, z + 0.03),
        V(x, top + 0.004, z + 0.012),
        V(x, top + 0.0005, z - 0.004),
        V(x, top - 0.001, z - 0.013),
        V(x, top - 0.0015, z - 0.0165),
      ],
      [r * 1.02, r, r * 0.93, r * 1.03, r * 0.72, 0.0006],
      (k, j) => tint(t.skin, j < 1 ? 0.8 : j === 2 ? 0.94 : 1.04),
      SKIN,
      9,
    )
    b.ball(x, top + r * 0.8, z - 0.004, r * 0.62, r * 0.24, r * 0.66, 0xffd9c2, SKIN, 8)
  }
  // Vamp and toe strap, both wrapped down to the welt.
  for (const [z0, w, high, c] of [
    [-0.098, 0.05, 0.033, t.dark],
    [-0.128, 0.021, 0.024, t.trim],
  ]) {
    const arch = (k) =>
      array(15, (i) => {
        const a = (i / 14 - 0.5) * PI,
          z = z0 + k * w * 0.5
        const [, inner, outer] = last(z)
        const side = sin(a) > 0 ? 1 : -1
        const half = (side === s ? outer : inner) + 0.0035
        const rise = high + (k > 0 ? w * 0.34 : 0)
        return V(half * sin(a), -0.085 + rise * Math.max(0, cos(a)) ** 0.72 + 0.004, z)
      })
    strip(b, arch(-1), arch(1), 0.0052, (i) => tint(c, i === 0 || i === 7 ? 0.68 : 1.06), LEATHER)
  }
  // Ankle strap and side buckle.
  band(b, 0.012, 0.0425 * wide, 0.0565, 0.017, tint(t.dark, 0.72), LEATHER, 0, 0.004, 24)
  b.place(s * 0.0465 * wide, 0.012, -0.004, [0, -s * PI * 0.5, PI / 2], () => buckle(b, 0.021, 0.022, 0.0023))
}
