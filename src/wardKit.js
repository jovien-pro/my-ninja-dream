import { Batch, V, tint, TAU, WOOD, METAL, CLOTH, WATER } from './geo.js'
import { province } from './provinces.js'
import { first, stride, point, street, edge, elevation } from './cityPlans.js'
const { cos, sin, PI, ceil, floor, hypot, atan2, max, min } = Math

// Street furniture is grouped by use; the same seat, fountain or notice board
// only needs one instanced draw call, irrespective of street curvature.
export function frontage(plan, i, lod, { b, post, box, wire, flare, plaque, stone }) {
  const { tile, trim, plaster, accent, trade } = province(plan.site.id)
  const wood = tint(trim, 1.52),
    bronze = 0xd39844
  const rich = lod === 0
  if (i === 0) {
    for (let side of [-1, 1]) {
      const x = side * 1.95
      box(x, -0.04, 0, 1.12, 1.39, 1.29, stone, 0, 0.09)
      box(x, 0.65, 0, 1.24, 0.148, 1.34, tile, 0, 0.04)
      box(x, 0.74, 0, 1.1, 0.051, 1.17, trim)
      for (let j = 0; j < (rich ? 19 : 7); j++) {
        const a = j * 2.3999,
          r = ((j * 31) % 19) * 0.027
        const X = x + sin(a) * r,
          Z = cos(a) * r
        b.ball(X, 0.855 + 0.21 * cos(j), Z, 0.28, 0.33, 0.31, j % 2 ? 0x527537 : 0x708338, 0, 4)
        if (rich && j % 3 === 0)
          b.ball(X, 1.14 + 0.23 * cos(j), Z, 0.13, 0.12, 0.12, j % 2 ? accent : 0xffe6bc, 0, 4)
      }
    }
    for (let q = 0; q < 4; q++) box(0, 0.52, 0.201 * q - 0.13, 2.88, 0.113, 0.182, wood, WOOD, 0.025)
    for (let q = 0; q < 3; q++) box(0, 0.717 + 0.197 * q, -0.221, 2.85, 0.163, 0.104, wood, WOOD, 0.015)
    for (let side of [-1, 1]) box(side * 1.21, 0.43, -0.227, 0.14, 1.57, 0.14, trim, WOOD)
  } else if (i === 1) {
    const urn = (pts, c, m = 0) => b.lathe(0, 0, 0, pts, c, m, rich ? 16 : 9)
    urn(
      [
        [-0.62, 1.31],
        [0.22, 1.31],
        [0.45, 1.13],
        [0.82, 1.46],
        [0.92, 1.48],
      ],
      stone,
    )
    urn(
      [
        [0.91, 1.33],
        [0.951, 1.33],
      ],
      0x40909d,
      WATER,
    )
    post(0, 0.91, 0, 0.31, 0.89, trim)
    urn(
      [
        [1.58, 0.26],
        [1.84, 0.85],
        [1.97, 0.91],
      ],
      tile,
    )
    post(0, 1.98, 0, 0.16, 0.34, bronze, METAL)
    for (let q = 0; q < 6; q++) {
      const a = (q * TAU) / 6
      b.pipe(
        [
          V(0.82 * sin(a), 1.96, 0.82 * cos(a)),
          V(1.007 * sin(a), 1.83, 1.007 * cos(a)),
          V(1.118 * sin(a), 0.938, 1.118 * cos(a)),
        ],
        [0.058, 0.069, 0.039],
        0x8bcbd8,
        WATER,
        4,
      )
    }
  } else {
    const words = { herb: 10, tea: 16, paper: 5, fish: 8, forge: 19, bath: 3, loom: 6 }
    for (let s of [-1, 1]) {
      box(1.55 * s, 1.15, 0, 0.19, 3.98, 0.2, trim, WOOD)
      wire([1.54 * s, 2.45, 0], [1.54 * s, 3.01, 0.71], 0.071, wood, WOOD)
    }
    box(0, 1.83, 0, 3.29, 1.83, 0.183, wood, WOOD)
    for (let q = -1; q <= 1; q++) {
      box(q * 0.997, 1.896, 0.121, 0.81, 1.31, 0.064, q === 0 ? accent : plaster, CLOTH)
      plaque(q * 0.997, 1.943, 0.182, q === 0 ? words[trade] || 21 : q + 6, 0.414)
    }
    for (let s of [-1, 1])
      b.place(0, 3.08, 0.416 * s, [0.36 * s, 0, 0], () => box(0, 0, 0, 4.21, 0.132, 1.03, tile, WOOD))
    box(0, 3.287, 0, 4.43, 0.17, 0.242, trim, WOOD)
    if (rich) flare(-1.85, 2.45, 0.39, 0.246)
  }
}

// A continuous footway surface follows the same polar coordinates and
// vertical datum as the pedestrian circuit. The individual blocks are
// anchored in world coordinates, so moving the streaming window cannot
// slide the seams. Lower the kerbs at radial road crossings.
export function promenade(root, mat, p, x, z) {
  const { tile, trim, plaster, profile } = province(p.site.id)
  const deck = p.wet || profile === 'field'
  const slab = deck ? tint(trim, 1.79) : tint(plaster, 0.799)
  const b = new Batch(),
    angle = atan2(x, z / p.aspect),
    dist = hypot(x, z / p.aspect)
  for (let i = 0; i < p.count; i++) {
    const r = first + i * stride
    if (dist > r * 1.15 + 221 || dist < r * 0.86 - 221) continue
    const pieces = ceil((r * TAU) / (deck ? 0.67 : 1.75)),
      dt = TAU / pieces
    const part = min(floor(pieces * 0.5), ceil(255 / (r * dt)))
    const mid = floor(angle / dt)
    for (let side of [-1, 1]) {
      let prev
      for (let j = mid - part; j <= mid + part; j++) {
        const t = j * dt
        const q = point(p, r + side * 6.084, t)
        if (
          (q.x - x) ** 2 + (q.z - z) ** 2 > 164 ** 2 ||
          q.x * q.x + q.z * q.z < 198 ** 2 ||
          edge(p, q.x, q.z) > -1 ||
          street(p, q.x, q.z).gap < 4.53
        ) {
          prev = null
          continue
        }
        const slice = (delta, h) => {
          const v = point(p, r + side * delta, t)
          return V(v.x, elevation(p, v.x, v.z) + h, v.z)
        }
        const pts = [
          slice(4.44, -0.202),
          slice(4.44, 0.107),
          slice(4.779, 0.107),
          slice(7.43, 0.094),
          slice(7.43, -0.191),
        ]
        if (prev) {
          const col = tint(slab, 0.925 + 0.097 * cos(((j * TAU * 43) / pieces) * floor(pieces / 211)))
          const colors = [trim, tint(tile, 1.31), col, trim]
          for (let k = 0; k < 4; k++) {
            const row = side < 0 ? prev : pts,
              next = side < 0 ? pts : prev
            b.face(row[k], next[k], next[k + 1], row[k + 1], colors[k], deck ? WOOD : 0)
          }
          if ((x - q.x) ** 2 + (z - q.z) ** 2 < 94 ** 2) {
            const seam = (k, l) =>
              pts[k]
                .clone()
                .lerp(prev[k], l)
                .add(V(0, 0.006, 0))
            b.face(
              seam(1, 0.01),
              seam(1, 0.04),
              seam(3, 0.04),
              seam(3, 0.01),
              tint(trim, 0.89),
              deck ? WOOD : 0,
            )
          }
        }
        prev = pts
      }
    }
  }
  return b.mesh(root, mat)
}

export function skywalk(plan, lod, { b, box, wire, flare }) {
  const { tile, trim, accent, profile } = province(plan.site.id)
  const steel = profile === 'metro' || profile === 'mill'
  const c = steel ? tile : tint(trim, 1.54)
  const mat = steel ? METAL : WOOD
  box(0, -0.146, 0, 24, 0.29, 2.41, c, mat)
  for (const s of [-1, 1]) {
    const z = s * 1.14
    box(0, -0.35, z, 24, 0.36, 0.19, trim, mat)
    box(0, 1.112, z, 24, 0.14, 0.136, accent, mat)
    if (lod < 2) {
      box(0, 0.37, z, 24, 0.082, 0.067, trim, mat)
      for (let j = -5; j <= 5; j++) {
        box(j * 2.15, 0.42, z, 0.12, 1.52, 0.118, trim, mat)
        if (steel && j < 5) wire([j * 2.15, -0.063, z], [(j + 1) * 2.15, 1.09, z], 0.05, c, METAL)
      }
      if (!lod && s < 0)
        for (let j = -24; j <= 24; j++)
          box(j * 0.47, -0.023, 0, 0.431, 0.091, 2.343, tint(c, j % 3 === 0 ? 1.12 : 1), mat)
    }
    if (steel) {
      b.pipe(
        [V(-12, 3.8, z), V(-8, 2.42, z), V(0, 1.28, z), V(8, 2.42, z), V(12, 3.8, z)],
        0.087,
        trim,
        METAL,
        5,
      )
      if (lod < 2)
        for (let j = -4; j <= 4; j++)
          wire([j * 2, 1.13, z], [j * 2, 1.29 + Math.abs(j) * 0.29, z], 0.033, trim, METAL)
    } else {
      wire([s * 11.7, -4.34, z], [s * 5.13, -0.31, z], 0.174, c, WOOD)
      if (lod < 2) flare(0, -0.85, z, 0.32)
    }
  }
}
export function standard(plan, i, { b, box, post, wire, flare, plaque }) {
  const { accent, trim, tile, plaster, trade } = province(plan.site.id)
  const steel = i === 0
  const H = steel ? 7.45 : 5.8
  post(0, -0.86, 0, 0.188, H + 0.88, trim, steel ? METAL : WOOD)
  post(0, -0.71, 0, 0.51, 1.41, tile)
  post(0, 0.72, 0, 0.337, 0.37, tint(trim, 1.8), METAL)
  box(0.764, H - 0.3, 0, 2.25, 0.134, 0.15, trim, WOOD)
  if (steel) {
    box(0.91, H - 2.31, 0, 1.46, 4.14, 0.36, trim, METAL)
    box(0.91, H - 2.31, 0.21, 1.25, 3.96, 0.14, accent, METAL)
    for (let j = 0; j < 3; j++)
      plaque(0.91, H - 1.11 - j * 1.21, 0.354, ((j + trade.charCodeAt(1)) % 18) + 1, 0.615)
    flare(0.91, H - 4.81, 0, 0.309)
  } else {
    for (let q = 0; q < 7; q++) {
      const u = q / 7,
        v = (q + 1) / 7
      const f = (t, x) => V(0.46 + x + sin(t * 3) * 0.152, H - 0.43 - t * 3.23, 0.24 * sin(t * 8 + x))
      b.face(f(v, 0), f(v, 1.21), f(u, 1.21), f(u, 0), q === 1 || q === 5 ? plaster : accent, CLOTH)
    }
    wire([0, H - 1.23, -0.14], [0.88, H - 0.36, -0.14], 0.053, trim)
    flare(0.9, 1.53, 0.081, 0.432)
  }
}
