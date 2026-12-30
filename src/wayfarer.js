import { Group, BufferAttribute } from 'three'
import {
  Batch,
  V,
  array,
  mix,
  tint,
  PI,
  TAU,
  sin,
  cos,
  STONE,
  WOOD,
  METAL,
  GOLD,
  ROOF,
  CLOTH,
  LIGHT,
  THATCH,
  TILE,
  cylinder,
} from './geo.js'
import { sign } from './ink.js'

// Solid cores only. Eaves, queues of flags and loose objects overhang these
// rectangles. A torii has two separate foundations, at x = -5 and +5.
export const footprints = {
  inn: { w: 3.58, d: 2.26, h: 4.7 },
  watch: { w: 2.25, d: 2.25, h: 10.4 },
  tent: { w: 1.75, d: 1.84, h: 2.39 },
  cart: { w: 1.27, d: 0.87, h: 2.71 },
  statue: { w: 0.73, d: 0.65, h: 2.18 },
}
const sides = [-1, 1]
const cedar = 0x794329,
  timber = 0x4c3026,
  sunwood = 0xb47c48,
  red = 0xb13824,
  iron = 0x30363b,
  brass = 0xe0aa59,
  linen = 0xeccf9d,
  slate = 0x3e555e,
  rope = 0xc39862,
  teal = 0x27615d,
  stone = 0x827c6f
// Do not consume the terrain generator's random stream.
function rolling(seed) {
  return (a = 0, d = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return a + (d - a) * (seed / 4294967296)
  }
}
const line = (n, f) => array(n + 1, (i) => f(i / n, i))
function box(b, x, y, z, w, h, d, c = timber, m = WOOD, bevel = 0) {
  b.box(x, y, z, w, h, d, c, bevel, m)
}
function beam(b, a, d, w, h = w, c = cedar, m = WOOD) {
  const p = a.clone().lerp(d, 0.5),
    v = d.clone().sub(a)
  b.place(p.x, p.y, p.z, [0, Math.atan2(v.x, v.z), 0], () => {
    b.place(0, 0, 0, [-Math.atan2(v.y, Math.hypot(v.x, v.z)), 0, 0], () =>
      box(b, 0, 0, 0, w, h, v.length(), c, m),
    )
  })
}
// Wide timbers keep a chamfer on every arris, bent ones follow a path.
function spar(b, pts, w, h, c = cedar, m = WOOD) {
  const k = h * 0.17
  const rows = pts.map((p, j) => {
    const t = pts[Math.min(pts.length - 1, j + 1)]
        .clone()
        .sub(pts[Math.max(0, j - 1)])
        .normalize(),
      u = Math.hypot(t.x, t.z) < 0.1 ? V(1, 0, 0) : V(t.z, 0, -t.x).normalize(),
      v = t.clone().cross(u),
      a = (Array.isArray(w) ? w[j] : w) / 2,
      d = h / 2
    return [
      [a, k - d],
      [a, d - k],
      [a - k, d],
      [k - a, d],
      [-a, d - k],
      [-a, k - d],
      [k - a, -d],
      [a - k, -d],
    ].map(([x, y]) => p.clone().addScaledVector(u, x).addScaledVector(v, y))
  })
  b.skin(rows, c, m, false)
  for (const r of [rows[0], rows.at(-1)]) {
    b.face(r[1], r[2], r[3], r[4], tint(c, 1.16), m)
    b.face(r[0], r[1], r[4], r[5], tint(c, 1.16), m)
    b.face(r[0], r[5], r[6], r[7], tint(c, 1.16), m)
  }
}
// A flat hoop about Z. Each face is smooth around the turn, the arrises stay crisp.
function hoop(b, inner, outer, w, c, m = WOOD, n = 32) {
  const at = (r, z) => line(n, (t) => V(r * cos(t * TAU), r * sin(t * TAU), z))
  const a = at(outer, w / 2),
    d = at(outer, -w / 2),
    e = at(inner, -w / 2),
    f = at(inner, w / 2)
  for (const [p, q, k] of [
    [a, d, 1],
    [d, e, 0.92],
    [e, f, 0.7],
    [f, a, 0.92],
  ])
    b.skin([p, q], tint(c, k), m, true, false)
}
// A thick board cut to a convex outline, with a planed bevel on both faces.
function board(b, pts, d, c, m = WOOD, bevel = 0.018) {
  const mid = pts.reduce((s, p) => s.add(V(p[0], p[1], 0)), V()).divideScalar(pts.length)
  const ring = (z, k) =>
    pts.map(([x, y]) => {
      const p = V(x, y, 0),
        l = p.distanceTo(mid)
      return p.lerp(mid, k / l).setZ(z)
    })
  const rows = [ring(-d / 2, bevel), ring(bevel - d / 2, 0), ring(d / 2 - bevel, 0), ring(d / 2, bevel)]
  b.skin(rows, (i, j) => tint(c, [0.94, 0.84, 1.08][j]), m, false)
  for (const r of [rows[0], rows[3]]) for (let i = 1; i < r.length - 1; i++) b.tri(r[0], r[i], r[i + 1], c, m)
}
function arc(b, pts, r, c = rope, m = CLOTH, n = 6) {
  b.pipe(pts, r, c, m, n)
}
function pin(b, x, y, z, r = 0.04) {
  b.ball(x, y, z, r, r, r * 0.49, brass, GOLD, 6)
}
function lamp(b, x, y, z, s = 1, c = 0xdb4b26) {
  b.place(
    x,
    y,
    z,
    0,
    () => {
      // Oiled paper over split bamboo hoops, narrowing to a lacquered rim.
      const curve = line(14, (u, i) => [
        (u - 0.5) * 0.8,
        0.285 * (1 - 0.42 * (2 * u - 1) ** 4) - (i % 2 ? 0 : 0.012),
      ])
      b.lathe(0, 0, 0, curve, (i, j) => tint(c, j % 2 ? 1.02 : 0.6), LIGHT, 14)
      for (const f of sides)
        b.lathe(
          0,
          0.435 * f,
          0,
          [
            [-0.044, 0.172],
            [-0.036, 0.192],
            [0.036, 0.192],
            [0.044, 0.172],
          ],
          (i, j) => (j === 1 || j === 2 ? iron : brass),
          METAL,
          12,
        )
      arc(
        b,
        line(8, (t) => V(0.13 * cos(PI * t), 0.475 + 0.11 * sin(PI * t), 0)),
        0.012,
        iron,
        METAL,
        4,
      )
      arc(
        b,
        [V(0, -0.47, 0), V(0.006, -0.53, 0), V(0.012, -0.56, 0.004), V(0.03, -0.72, 0.02)],
        [0.014, 0.036, 0.024, 0.056],
        red,
      )
    },
    s,
  )
}
function ribbon(b, x, y, z, w, d, c, symbol, lean = 0) {
  b.place(x, y, z, 0, () => {
    const rows = line(4, (t) =>
      line(8, (u) => {
        const v = t * t
        return V(
          (u - 0.5) * w + lean * v,
          -t * (d + 0.032 * cos(6 * u)),
          (sin(13 * u + 1.6 * t) + 0.46 * cos(16 * u - t)) * w * 0.046 * (t + 0.13) + 0.144 * v,
        )
      }),
    )
    b.skin(rows, (i, j) => tint(c, j === 0 ? 0.81 : 0.973 + 0.046 * sin(i)), CLOTH, true, false)
    for (const a of [0, 8])
      arc(
        b,
        rows.map((r) => r[a]),
        0.009,
        tint(c, 0.62),
        CLOTH,
        4,
      )
    arc(b, rows.at(-1), 0.012, linen, CLOTH, 4)
    if (symbol != null) sign(b, lean * 0.21, -d * 0.456, 0.078 + w * 0.043, w * 0.78, d * 0.59, symbol)
  })
}
function cask(b, x, y, z, r, h, c = 0xa26942) {
  const bow = (t) => r * (0.88 + 0.19 * sin(PI * t) ** 0.8)
  b.lathe(
    x,
    y,
    z,
    line(6, (t) => [h * t, bow(t)]),
    (i) => tint(c, [1, 0.84, 0.95, 0.79][i % 4]),
    WOOD,
    16,
    null,
    false,
  )
  // The lid sits below the chime, between the ends of the staves.
  b.lathe(
    x,
    y + h,
    z,
    [
      [0, r * 0.88],
      [0.022, r * 0.86],
      [0.022, r * 0.8],
      [-0.012, r * 0.79],
    ],
    tint(c, 0.72),
    WOOD,
    16,
  )
  for (const t of [0.1, 0.29, 0.71, 0.9])
    b.lathe(
      x,
      y + h * t,
      z,
      [
        [-0.024, bow(t) + 0.004],
        [-0.02, bow(t) + 0.014],
        [0.02, bow(t) + 0.014],
        [0.024, bow(t) + 0.004],
      ],
      iron,
      METAL,
      16,
    )
}
function crate(b, x, y, z, w, d, h, c = sunwood) {
  box(b, x, y + 0.02, z, w - 0.03, 0.04, d - 0.03, tint(c, 0.6))
  for (let s of sides) {
    for (let j = 0; j < 3; j++) {
      const a = y + ((j + 0.5) * h) / 3
      box(b, x, a, z + (s * d) / 2, w, h * 0.29, 0.032, tint(c, 0.94 + 0.06 * j), WOOD, 0.008)
      box(b, x + (s * w) / 2, a, z, 0.032, h * 0.29, d, tint(c, 1.02 - 0.05 * j), WOOD, 0.008)
    }
    for (let f of sides) {
      const u = x + s * (w * 0.5 - 0.035),
        v = z + f * (d * 0.5 + 0.022)
      box(b, u, y + h * 0.52, v, 0.062, h * 1.08, 0.02, tint(c, 0.74), WOOD, 0.006)
      for (const k of [0.17, 0.83]) box(b, u, y + h * k, v + f * 0.011, 0.014, 0.014, 0.006, iron, METAL)
    }
  }
}
// Rice straw sewn into a drum, bound four times, its ends coiled and tucked in.
function bale(b, x, y, z, r, l) {
  b.place(x, y, z, [0, 0, PI / 2], () => {
    const rows = [
      [-0.49, 0.16],
      [-0.475, 0.5],
      [-0.5, 0.78],
      [-0.44, 0.96],
    ]
    for (const t of [-0.33, -0.11, 0.11, 0.33]) rows.push([t - 0.034, 0.98], [t, 1.07], [t + 0.034, 0.98])
    rows.push([0.44, 0.96], [0.5, 0.78], [0.475, 0.5], [0.49, 0.16])
    const shade = [0.5, 0.62, 0.84, 0.95]
    b.lathe(
      0,
      0,
      0,
      rows.map(([t, k]) => [t * l, r * k]),
      (i, j) => {
        const k = Math.min(j, 19 - j)
        if (k > 3 && (j - 4) % 3 === 1) return tint(0x8a6236, i % 2 ? 0.84 : 1.1)
        return tint(0xdcb566, (shade[k] ?? 0.94) * (1 + 0.11 * sin(i * 2.6 + j * 0.3)))
      },
      THATCH,
      13,
    )
  })
}
// Shield tile closing the end of a ridge, with a plain gilt boss.
function endTile(b, x, y, z, turn, s, c) {
  b.place(
    x,
    y,
    z,
    turn,
    () => {
      board(
        b,
        [
          [-0.15, -0.13],
          [0.15, -0.13],
          [0.19, 0.03],
          [0.12, 0.17],
          [0, 0.27],
          [-0.12, 0.17],
          [-0.19, 0.03],
        ],
        0.1,
        c,
        STONE,
        0.024,
      )
      b.lathe(
        0,
        0,
        0,
        [
          [0.05, 0.075],
          [0.062, 0.07],
          [0.075, 0.03],
        ],
        brass,
        GOLD,
        8,
        (p) => p.set(p.x, p.z + 0.04, p.y),
      )
    },
    s,
  )
}
// A double-curved hipped roof. Cover tiles run straight down each slope and
// stop at the hips. The corners lift, and rafters carry the open eaves.
function roof(b, y, xr, zr, h, style = slate) {
  const ridge = Math.max(0.08, xr - zr),
    gap = 0.31
  for (let side = 0; side < 4; side++) {
    const axis = side % 2
    b.place(0, y, 0, (side * PI) / 2, () => {
      const w = axis ? zr : xr,
        d = axis ? xr : zr,
        crown = axis ? 0 : ridge
      const world = (v, t, lift = 0) =>
        V(
          mix(crown, w, t) * v,
          h * (1 - t) ** 1.45 + 0.34 * Math.abs(v) ** 3.6 * t * t + 0.05 * t + lift,
          mix(axis ? ridge : 0, d, t),
        )
      const row = (t, lift, n = 14) => line(n, (u) => world(2 * u - 1, t, lift))
      b.skin(
        line(5, (t) => row(0.005 + 0.995 * t, 0)),
        (i, j) => tint(style, 0.8 + 0.035 * j),
        axis ? TILE : ROOF,
        true,
        false,
      )
      b.skin(
        line(2, (t) => row(0.5 + 0.49 * t, -0.075, 10)),
        0x6b4a34,
        WOOD,
        true,
        false,
      )
      const lip = row(1, -0.055),
        fascia = row(0.985, -0.19)
      b.skin([row(1, 0.02), lip], tint(style, 0.6), ROOF, true, false)
      b.skin([lip, fascia], timber, WOOD, true, false)
      const count = Math.floor(w / gap)
      for (let i = -count; i <= count; i++) {
        const x = i * gap,
          from = Math.max(0.02, (Math.abs(x) - crown) / (w - crown))
        if (from > 0.93) continue
        const at = (t, lift) => world(x / mix(crown, w, t), t, lift)
        const n = from > 0.6 ? 2 : from > 0.3 ? 3 : 4
        arc(
          b,
          line(n, (q) => at(mix(from, 1, q), 0.018)),
          0.054,
          tint(style, 1.1 + 0.07 * sin(i * 2.3 + side)),
          axis ? TILE : ROOF,
          5,
        )
        // Round pendant tile at the lip, square rafter below it.
        const p = at(1, 0.012).add(V(0, 0, 0.012))
        const disc = array(6, (k) => V(p.x + 0.07 * cos((k * TAU) / 6), p.y + 0.07 * sin((k * TAU) / 6), p.z))
        b.face(disc[0], disc[1], disc[2], disc[3], tint(style, 0.72), STONE)
        b.face(disc[0], disc[3], disc[4], disc[5], tint(style, 0.72), STONE)
        if (i % 2 === 0 && from < 0.8)
          beam(b, at(Math.max(from, 0.62), -0.12), at(0.965, -0.15), 0.072, 0.09, cedar)
      }
      const hip = line(6, (t) => world(-1, 0.01 + 0.985 * t, 0.055))
      spar(b, hip, 0.19, 0.15, tint(style, 0.74), STONE)
      arc(
        b,
        hip.map((p) => p.clone().add(V(0, 0.085, 0))),
        0.068,
        tint(style, 0.95),
        STONE,
        6,
      )
      const end = hip.at(-1)
      endTile(b, end.x - 0.02, end.y + 0.05, end.z + 0.02, -PI / 4, 0.82, tint(style, 0.62))
    })
  }
  const top = line(6, (t) => V((2 * t - 1) * (ridge + 0.16), y + h + 0.1 + 0.07 * (2 * t - 1) ** 4, 0))
  spar(b, top, 0.24, 0.27, tint(style, 0.72), STONE)
  arc(
    b,
    top.map((p) => p.clone().add(V(0, 0.15, 0))),
    0.09,
    tint(style, 0.95),
    STONE,
    7,
  )
  for (const f of sides) endTile(b, f * (ridge + 0.2), y + h + 0.17, 0, (f * PI) / 2, 1.25, tint(style, 0.62))
}
// A roadside tea house: field-stone footing, boarded dado, limewashed panels
// between exposed posts, and a counter open to the track.
function inn(b) {
  const rnd = rolling(2747),
    lime = 0xe6d3aa,
    paper = 0xf6e7c2
  box(b, 0, -0.18, 0, 7.02, 0.76, 4.4, tint(stone, 0.6), STONE)
  // One visible course of split stones, each with its own length and tone.
  for (const [length, depth, turn] of [
    [7.16, 2.2, 0],
    [7.16, 2.2, PI],
    [4.36, 3.5, PI / 2],
    [4.36, 3.5, -PI / 2],
  ])
    b.place(0, 0, 0, turn, () => {
      let x = -length / 2
      while (x < length / 2 - 0.05) {
        let w = rnd(0.46, 0.86)
        if (length / 2 - x - w < 0.3) w = length / 2 - x
        box(
          b,
          x + w / 2,
          -0.02 + rnd(-0.02, 0.01),
          depth + rnd(-0.02, 0.025),
          w - 0.026,
          rnd(0.5, 0.54),
          0.24,
          tint(0x8f897a, rnd(0.78, 1.16)),
          STONE,
          0.05,
        )
        x += w
      }
    })
  for (let j = 0; j < 18; j++)
    box(b, (j - 8.5) * 0.4, 0.285, 0, 0.39, 0.093, 4.58, tint(cedar, rnd(0.81, 1.18)))
  spar(b, [V(-3.62, 0.27, 2.31), V(3.62, 0.27, 2.31)], 0.1, 0.16, timber)
  for (const [x, w, z, h] of [
    [-0.02, 1.7, 2.68, 0.2],
    [0.05, 1.3, 2.56, 0.36],
  ])
    b.lathe(
      x,
      0,
      z,
      [
        [-0.3, w * 0.5, 0.24],
        [h - 0.05, w * 0.52, 0.25],
        [h - 0.01, w * 0.5, 0.235],
        [h, w * 0.46, 0.2],
      ],
      (i, j) => tint(0x9b9482, 0.86 + 0.08 * j),
      STONE,
      16,
      (p, a) => {
        // Squarer than an ellipse, like a split paving stone.
        const k = 1 / (Math.abs(sin(a)) ** 4 + Math.abs(cos(a)) ** 4) ** 0.25
        p.x *= k
        p.z *= k
      },
    )
  // Back and side walls share one carpentry: dado, rail, plaster, head rail.
  const wall = (length, z, bays, opening) => {
    const n = Math.round(length / 0.36)
    box(b, 0, 1.49, z - 0.08, length, 2.42, 0.08, 0x4d3427)
    box(b, 0, 1.92, z, length, 1.42, 0.09, lime, CLOTH)
    for (let i = 0; i < n; i++)
      box(
        b,
        ((i + 0.5) / n - 0.5) * length,
        0.76,
        z + 0.02,
        length / n - 0.014,
        0.86,
        0.07,
        tint(cedar, rnd(0.72, 1.08)),
      )
    spar(b, [V(-length / 2, 1.215, z + 0.05), V(length / 2, 1.215, z + 0.05)], 0.15, 0.115, timber)
    spar(b, [V(-length / 2, 0.36, z + 0.06), V(length / 2, 0.36, z + 0.06)], 0.17, 0.12, timber)
    spar(b, [V(-length / 2, 2.3, z + 0.045), V(length / 2, 2.3, z + 0.045)], 0.13, 0.095, timber)
    for (let i = 1; i < bays; i++) {
      const x = (i / bays - 0.5) * length
      spar(b, [V(x, 0.36, z + 0.05), V(x, 2.64, z + 0.05)], 0.14, 0.15, cedar)
    }
    for (let i = 0; i < bays; i++)
      b.place(((i + 0.5) / bays - 0.5) * length, 1.75, z + 0.05, 0, () => opening(i))
  }
  // Paper window with a fine lattice. Its board shutter is propped open.
  const window = (w, h) => {
    box(b, 0, 0, 0, w, h, 0.03, paper, CLOTH)
    for (const s of sides) {
      box(b, (s * w) / 2, 0, 0.02, 0.07, h + 0.07, 0.09, timber, WOOD, 0.012)
      box(b, 0, (s * h) / 2, 0.02, w + 0.16, 0.07, 0.1, timber, WOOD, 0.012)
    }
    for (let i = 1; i < 6; i++) box(b, (i / 6 - 0.5) * w, 0, 0.028, 0.02, h, 0.022, cedar)
    for (let i = 1; i < 4; i++) box(b, 0, (i / 4 - 0.5) * h, 0.03, w, 0.02, 0.022, cedar)
    b.place(0, h / 2 + 0.07, 0.07, [-0.98, 0, 0], () => {
      for (let i = 0; i < 4; i++)
        box(
          b,
          ((i + 0.5) / 4 - 0.5) * (w + 0.1),
          -h * 0.47,
          0,
          (w + 0.1) / 4 - 0.01,
          h * 0.94,
          0.035,
          tint(sunwood, rnd(0.68, 0.9)),
        )
      for (const y of [0.16, 0.8]) box(b, 0, -h * y, 0.026, w + 0.06, 0.055, 0.025, timber)
    })
    beam(b, V(w * 0.36, -h / 2 + 0.04, 0.09), V(w * 0.36, h * 0.02, 0.6), 0.026, 0.026, sunwood)
  }
  b.place(0, 0, 0, PI, () =>
    wall(6.5, 2.04, 3, (i) => {
      if (i !== 1) return window(1.06, 0.76)
      // Round window, crossed by split bamboo.
      b.lathe(
        0,
        0,
        0,
        [
          [0, 0.45],
          [0.02, 0.45],
        ],
        paper,
        CLOTH,
        24,
        (p) => p.set(p.x, p.z, p.y),
      )
      b.place(0, 0, 0.03, 0, () => {
        hoop(b, 0.43, 0.52, 0.11, timber, WOOD, 24)
        for (const k of [-0.22, 0, 0.22]) {
          const l = 0.44 * Math.sqrt(1 - (k / 0.44) ** 2)
          b.pipe([V(k, -l, 0.012), V(k, l, 0.012)], 0.016, sunwood, WOOD, 5)
          b.pipe([V(-l, k, 0.03), V(l, k, 0.03)], 0.014, tint(sunwood, 0.86), WOOD, 5)
        }
      })
    }),
  )
  for (const f of sides) b.place(0, 0, -0.39, (f * PI) / 2, () => wall(3.2, 3.29, 1, () => window(1.5, 0.76)))
  for (const f of sides) {
    for (const z of [-2, 1.919]) {
      const x = 3.294 * f
      spar(b, [V(x, 0.2, z), V(x, 2.95, z)], 0.24, 0.24, cedar)
      for (const y of [0.42, 2.46]) {
        box(b, x, y, z, 0.268, 0.1, 0.268, iron, METAL, 0.014)
        pin(b, x, y, z + 0.137, 0.028)
      }
      spar(b, [V(x, 2.08, z), V(x - f * 0.18, 2.4, z), V(x - f * 0.72, 2.66, z)], 0.12, 0.13, timber)
    }
    spar(b, [V(-3.75, 2.76, f * 1.978), V(3.75, 2.76, f * 1.978)], 0.22, 0.24, timber)
    spar(b, [V(f * 3.29, 2.87, -2.42), V(f * 3.29, 2.87, 2.36)], 0.2, 0.2, cedar)
  }
  box(b, 0, 2.75, 0, 6.734, 0.06, 4.13, 0x553527)
  roof(b, 2.93, 4.039, 2.77, 1.42, 0x2d585d)
  // Bottles, tea tins and jars on two shelves, with price tags above them.
  for (let j = 0; j < 2; j++) {
    const y = 1.177 + j * 0.575
    box(b, 0.06, y, -1.707, 5.77, 0.07, 0.49, sunwood, WOOD, 0.012)
    for (let i = 0; i < 11; i++) {
      if (rnd() < 0.14) continue
      const x = (i - 5) * 0.497,
        kind = (i * 2 + j) % 3,
        h = rnd(0.3, 0.41),
        c = [0x3b644c, 0x8c412a, 0xd7b683, 0x2d4346][(i + j) % 4]
      const body = [
        [
          [0, 0.09],
          [h * 0.1, 0.125],
          [h * 0.5, 0.12],
          [h * 0.72, 0.045],
          [h * 0.92, 0.036],
          [h, 0.055],
        ],
        [
          [0, 0.115],
          [h * 0.62, 0.115],
          [h * 0.63, 0.124],
          [h * 0.78, 0.124],
          [h * 0.8, 0.1],
          [h * 0.86, 0.02],
        ],
        [
          [0, 0.085],
          [h * 0.3, 0.145],
          [h * 0.58, 0.14],
          [h * 0.7, 0.09],
          [h * 0.76, 0.115],
          [h * 0.84, 0.03],
        ],
      ][kind]
      b.lathe(
        x,
        y + 0.036,
        -1.68,
        body,
        (k, m) => tint(c, kind === 2 && m > 2 ? 0.62 : 0.94 + 0.05 * m),
        STONE,
        9,
      )
      if (kind < 2)
        cylinder(b, x, y + 0.036 + h * 0.2, -1.68, kind ? 0.119 : 0.128, h * 0.26, linen, CLOTH, 9)
    }
  }
  for (let i = 0; i < 9; i++)
    box(b, (i - 4) * 0.56, 2.42, -1.9, 0.15, 0.34, 0.02, i % 4 === 2 ? red : linen, WOOD, 0.006)
  // Counter with framed panels under a thick lacquer top.
  box(b, 0, 0.775, 0.463, 5.986, 0.889, 0.807, 0x633023)
  for (let i = 0; i < 24; i++)
    box(b, (i - 11.5) * 0.247, 0.8, 0.88, 0.236, 0.72, 0.05, tint(cedar, rnd(0.85, 1.2)), WOOD)
  for (let i = -3; i <= 3; i++) spar(b, [V(i * 0.99, 0.36, 0.91), V(i * 0.99, 1.2, 0.91)], 0.1, 0.075, timber)
  for (const y of [0.4, 1.14]) spar(b, [V(-3.02, y, 0.915), V(3.02, y, 0.915)], 0.1, 0.085, timber)
  spar(b, [V(-3.12, 1.25, 0.527), V(3.12, 1.25, 0.527)], 1.12, 0.13, 0xa4482c)
  for (const i of [-2, -1, 1, 2]) {
    const x = i * 0.99
    b.lathe(
      x,
      1.312,
      0.77,
      [
        [0, 0.15],
        [0.012, 0.172],
        [0.026, 0.168],
        [0.016, 0.14],
      ],
      0x3a2a24,
      WOOD,
      14,
    )
    b.lathe(
      x,
      1.33,
      0.77,
      [
        [0, 0.045],
        [0.014, 0.05],
        [0.05, 0.085],
        [0.105, 0.096],
        [0.105, 0.084],
        [0.082, 0.078],
      ],
      (k, m) => (m === 5 ? 0x819052 : tint(linen, m < 3 ? 0.8 : 1.04)),
      STONE,
      14,
    )
  }
  // Cast-iron kettle with its curved spout and wrapped bail.
  b.lathe(
    0,
    1.31,
    0.653,
    [
      [0, 0.15],
      [0.03, 0.2],
      [0.12, 0.262],
      [0.17, 0.27],
      [0.24, 0.235],
      [0.283, 0.14],
      [0.29, 0.152],
      [0.315, 0.13],
      [0.335, 0.03],
      [0.36, 0.034],
      [0.385, 0.012],
    ],
    (k, m) => tint(iron, m === 3 ? 1.3 : 1),
    METAL,
    15,
  )
  arc(
    b,
    line(10, (t) => V(0.2 * cos(PI * t), 1.558 + 0.25 * sin(PI * t), 0.653)),
    line(10, (t) => (t > 0.3 && t < 0.7 ? 0.03 : 0.018)),
    (k, m) => (m > 2 && m < 8 ? rope : iron),
    METAL,
  )
  arc(
    b,
    [V(0.2, 1.42, 0.653), V(0.3, 1.47, 0.653), V(0.34, 1.57, 0.653), V(0.41, 1.6, 0.653)],
    [0.062, 0.048, 0.032, 0.03],
    iron,
    METAL,
    8,
  )
  b.pipe([V(-3.2, 2.675, 1.7), V(3.2, 2.675, 1.7)], 0.036, sunwood, WOOD, 8)
  for (let i = -3; i <= 3; i++)
    ribbon(b, i * 0.862, 2.66, 1.7, 0.839, 0.545 + rnd(0.02, 0.07), i === 0 ? red : teal, i === 0 ? 6 : null)
  // The inn board hangs on the corner post, below the lantern.
  b.place(3.294, 1.36, 2.07, 0, () => {
    board(
      b,
      [
        [-0.23, -0.5],
        [0.2, -0.52],
        [0.24, -0.1],
        [0.22, 0.5],
        [-0.2, 0.52],
        [-0.25, 0.1],
      ],
      0.07,
      0xc99c62,
      WOOD,
      0.022,
    )
    sign(b, 0, 0, 0.037, 0.37, 0.6, 10)
    for (const y of [-0.42, 0.43]) pin(b, 0, y, 0.04, 0.026)
  })
  for (let s of sides) {
    lamp(b, s * 3.02, 2.224, 2.32, 0.93)
    arc(b, [V(s * 3.02, 2.86, 2.32), V(s * 3.02, 2.76, 2.32)], 0.017)
    cask(b, s * 2.86, 0.337, -0.548, 0.35, 0.784)
    // Bench, stretcher and two flattened cushions.
    b.place(s * 1.39, 0, 1.714, 0, () => {
      spar(b, [V(-1.1, 0.755, 0), V(1.1, 0.755, 0)], 0.43, 0.085, cedar)
      for (const f of sides) {
        for (const z of [-0.14, 0.14])
          beam(b, V(f * 0.86, 0.33, z * 1.15), V(f * 0.8, 0.72, z), 0.075, 0.075, timber)
        box(b, f * 0.8, 0.69, 0, 0.09, 0.07, 0.4, timber)
        b.lathe(
          f * 0.49,
          0.8,
          0,
          [
            [0, 0.27, 0.17],
            [0.03, 0.31, 0.2],
            [0.062, 0.29, 0.185],
            [0.078, 0.16, 0.1],
          ],
          (k, m) => tint(f > 0 ? 0x2f5f66 : red, [0.6, 0.86, 1.05, 1.1][m]),
          CLOTH,
          16,
          (p, a) => {
            const k = 1 / (Math.abs(sin(a)) ** 5 + Math.abs(cos(a)) ** 5) ** 0.2
            p.x *= k
            p.z *= k
          },
        )
      }
      spar(b, [V(-0.8, 0.48, 0), V(0.8, 0.48, 0)], 0.05, 0.07, timber)
    })
  }
  // Split logs stacked dry against the back wall, between two windows.
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 6 - j; i++)
      b.place(
        -0.55 + 0.19 * (i + j / 2),
        0.09 + 0.162 * j,
        -2.52 + 0.02 * sin(i * 3 + j),
        [PI / 2, i * 1.7 + j, 0],
        () => {
          b.pipe([V(0, -0.2, 0), V(0, 0.2, 0)], 0.093, 0x5b3d2a, WOOD, 7)
          cylinder(b, 0, -0.206, 0, 0.084, 0.412, 0xcf9c66, WOOD, 7)
        },
      )
}
// Four battered legs, two storeys of lashed bracing and a boarded lookout
// with the alarm bell hung in the middle.
function watch(b) {
  const rnd = rolling(9071)
  const leg = (y) => 1.79 - 0.0615 * y
  for (let side = 0; side < 4; side++) {
    b.place(0, 0, 0, (side * PI) / 2, () => {
      b.ball(1.79, -0.05, 1.79, 0.5, 0.36, 0.5, tint(stone, rnd(0.85, 1.05)), STONE, 12, (p, t) => {
        // Boulders dressed flat where the legs stand.
        p.multiplyScalar(1 + 0.05 * sin(3 * t + side))
        p.y = Math.min(p.y, 0.2)
      })
      spar(
        b,
        [0.12, 4.2, 8.6].map((y) => V(leg(y), y, leg(y))),
        [0.36, 0.33, 0.3],
        0.34,
        timber,
      )
      for (let level = 0; level < 2; level++) {
        const y = 0.62 + level * 3.1,
          u = leg(y),
          v = leg(y + 2.85)
        spar(b, [V(-u + 0.05, y + 0.12, u - 0.02), V(v - 0.05, y + 2.85, v - 0.02)], 0.13, 0.17, cedar)
        spar(
          b,
          [V(u - 0.05, y + 0.12, u + 0.1), V(-v + 0.05, y + 2.85, v + 0.1)],
          0.13,
          0.17,
          tint(cedar, 0.86),
        )
        spar(b, [V(-u - 0.42, y, u), V(u + 0.42, y, u)], 0.2, 0.23, timber)
        // Rope where the braces cross, a wedge through each tie beam.
        const m = (u + v) / 2
        b.place(0, y + 1.485, m + 0.04, [PI / 2, 0, 0], () => {
          for (const s of sides)
            b.place(0, 0, 0, [0, s * 0.78, 0], () => {
              for (const k of [-0.05, 0, 0.05]) box(b, k, 0, 0, 0.04, 0.4, 0.27, tint(rope, 0.9 + k), CLOTH)
            })
        })
        box(b, u + 0.3, y, u + 0.03, 0.07, 0.36, 0.08, sunwood, WOOD, 0.012)
      }
      // Floor beams run past the corners and carry the boarded parapet.
      spar(b, [V(-2.24, 6.82, 1.42), V(2.24, 6.82, 1.42)], 0.22, 0.28, red)
      for (let j = -3; j <= 3; j++) box(b, j * 0.62, 6.99, 2.1, 0.12, 0.12, 0.3, timber, WOOD, 0.014)
      box(b, 0, 7.13, 2.08, 4.36, 0.09, 0.2, cedar, WOOD, 0.02)
      for (let j = 0; j < 12; j++)
        box(b, (j - 5.5) * 0.33, 7.41, 2.02, 0.31, 0.5, 0.045, tint(cedar, rnd(0.78, 1.12)), WOOD, 0.008)
      box(b, 0, 7.68, 2.02, 4.2, 0.07, 0.1, timber, WOOD, 0.014)
      spar(b, [V(-2.2, 7.99, 2.02), V(2.2, 7.99, 2.02)], 0.15, 0.11, red)
      for (let j = -3; j <= 3; j++) box(b, j * 0.52, 7.82, 2.02, 0.065, 0.26, 0.065, cedar)
      spar(b, [V(2.02, 7.1, 2.02), V(2.02, 8.14, 2.02)], 0.15, 0.15, timber)
      b.lathe(
        2.02,
        8.13,
        2.02,
        [
          [0, 0.06],
          [0.04, 0.095],
          [0.11, 0.085],
          [0.19, 0.008],
        ],
        brass,
        GOLD,
        9,
      )
      spar(b, [V(-1.95, 8.66, 1.27), V(1.95, 8.66, 1.27)], 0.18, 0.2, timber)
      beam(b, V(1.24, 8.05, 1.26), V(0.72, 8.58, 1.27), 0.11, 0.12, cedar)
      if (side % 2 === 0) {
        ribbon(b, 1.02, 6.66, 1.7, 0.9, 2.5, red, 4, 0.06)
        spar(b, [V(0.5, 6.68, 1.7), V(1.54, 6.68, 1.7)], 0.06, 0.06, timber)
        lamp(b, -1.5, 8.09, 1.72, 0.7)
      }
    })
  }
  for (let i = -6; i <= 6; i++)
    box(b, i * 0.325, 7.03, 0, 0.312, 0.1, 4.24, tint(cedar, rnd(0.8, 1.1)), WOOD, 0.012)
  // Bronze alarm bell on a cross timber, with its striker beside it.
  spar(b, [V(-1.25, 8.74, 0), V(1.25, 8.74, 0)], 0.16, 0.18, timber)
  arc(b, [V(0, 8.72, 0), V(0, 8.42, 0)], 0.035, rope)
  b.lathe(
    0,
    7.62,
    0,
    [
      [0, 0.29],
      [0.02, 0.335],
      [0.08, 0.33],
      [0.13, 0.305],
      [0.42, 0.28],
      [0.45, 0.292],
      [0.5, 0.278],
      [0.65, 0.245],
      [0.74, 0.16],
      [0.79, 0.05],
    ],
    (i, j) => tint(0x8f7a45, [0.6, 1.2, 1.1, 0.86, 0.95, 1.24, 0.9, 1, 1.08, 1][j]),
    METAL,
    18,
  )
  arc(b, [V(0.62, 8.68, 0.1), V(0.6, 8.02, 0.1)], 0.014, rope)
  b.pipe([V(0.36, 7.98, 0.1), V(0.92, 8.04, 0.1)], [0.05, 0.05], sunwood, WOOD, 8)
  // A pole ladder leans on the landing.
  const slope = (y) => 2.62 - 0.0745 * y
  for (let s of sides)
    b.pipe(
      line(4, (t) => V(s * 0.36, mix(-0.12, 7.95, t), slope(mix(-0.12, 7.95, t)) + 0.1)),
      [0.062, 0.058, 0.054, 0.05, 0.044],
      sunwood,
      WOOD,
      7,
    )
  for (let i = 0; i < 18; i++) {
    const y = 0.32 + 0.37 * i
    b.pipe(
      [V(-0.45, y, slope(y) + 0.1), V(0.45, y, slope(y) + 0.1)],
      0.036,
      tint(sunwood, rnd(0.86, 1.1)),
      WOOD,
      5,
    )
    if (i % 3 === 1)
      for (const s of sides)
        box(b, s * 0.36, y, slope(y) + 0.1, 0.13, 0.09, 0.15, tint(rope, 0.9), CLOTH, 0.02)
  }
  roof(b, 8.76, 2.6, 2.46, 1.25, 0x364956)
}
// A fingerpost: three cut boards strapped to a post under its own small roof.
function marker(b) {
  const rnd = rolling(611)
  for (let i = 0; i < 7; i++) {
    const a = i * 0.93 + 0.3,
      r = i ? 0.24 : 0
    b.ball(
      r * sin(a),
      i ? rnd(-0.02, 0.05) : 0.13,
      r * cos(a),
      rnd(0.17, 0.23),
      i ? rnd(0.13, 0.2) : 0.2,
      rnd(0.16, 0.2),
      tint(0x8f897b, rnd(0.8, 1.14)),
      STONE,
      9,
      (p, t, j) => p.multiplyScalar(1 + 0.07 * sin(2 * t + i) + 0.05 * sin(j * 2 + 3 * t)),
    )
  }
  spar(b, [V(0, -0.1, 0), V(0, 1.4, 0), V(0, 2.98, 0)], [0.25, 0.235, 0.21], 0.23, cedar)
  for (let i = 0; i < 3; i++) {
    const f = i % 2 ? -1 : 1
    b.place(0.2 * f, 2.2 - i * 0.47, 0.166, [0, 0, (0.03 - 0.045 * i) * f], () => {
      const color = [0xc7965a, 0xa06c3a, 0xd3a66f][i]
      const cut = [
        [-0.88, -0.17],
        [0.84, -0.196],
        [1.2, 0.006],
        [0.84, 0.196],
        [-0.9, 0.182],
        [-0.86, 0.01],
      ].map(([x, y]) => [x * f, y])
      board(b, f > 0 ? cut : cut.reverse(), 0.084, color, WOOD, 0.02)
      // Painted chevron, two spikes and the iron strap that holds the board.
      for (const v of sides) beam(b, V(f * 1.03, 0, 0.044), V(f * 0.87, 0.12 * v, 0.044), 0.012, 0.05, red)
      box(b, -0.2 * f, 0, 0.044, 0.07, 0.4, 0.016, iron, METAL)
      for (const y of [-0.12, 0.12]) b.ball(-0.2 * f, y, 0.055, 0.024, 0.024, 0.014, 0x6a7075, METAL, 6)
      b.place(0.27 * f, 0, 0.045, 0, () => {
        // Village, forest, inn. The pictogram repeats the destination
        // without requiring a traveller to read the inscription.
        sign(b, 0.17 * f, 0, 0.003, 0.33, 0.336, [22, 31, 10][i])
        b.place(-0.16 * f, 0, 0, 0, () => {
          const stroke = (pts) =>
            arc(
              b,
              pts.map(([x, y]) => V(x, y, 0)),
              0.015,
              0x432417,
              WOOD,
              4,
            )
          if (i === 1) {
            stroke([
              [-0.113, -0.069],
              [0, 0.126],
              [0.113, -0.069],
              [-0.113, -0.069],
            ])
            stroke([
              [0, -0.071],
              [0, -0.131],
            ])
          } else if (i === 0) {
            stroke([
              [-0.129, 0],
              [0, 0.121],
              [0.129, 0],
            ])
            stroke([
              [-0.083, 0.028],
              [-0.083, -0.103],
              [0.083, -0.103],
              [0.083, 0.028],
            ])
          } else {
            stroke([
              [-0.103, 0.079],
              [-0.103, -0.107],
            ])
            stroke([
              [-0.103, -0.05],
              [0.103, -0.05],
              [0.103, -0.107],
            ])
            stroke([
              [-0.06, -0.008],
              [0.095, -0.008],
            ])
          }
        })
      })
    })
  }
  // Two weathered planks pitched over the top keep rain off the end grain.
  for (const s of sides)
    b.place(0, 3.035, 0.155 * s, [0.62 * s, 0, 0], () => {
      for (const x of sides)
        box(b, 0.17 * x, 0, 0, 0.335, 0.036, 0.41, x > 0 ? 0x5d4a40 : 0x6a564a, WOOD, 0.01)
    })
  spar(b, [V(-0.38, 3.142, 0), V(0.38, 3.142, 0)], 0.09, 0.07, timber)
  spar(b, [V(0.34, 2.64, 0), V(-0.7, 2.655, 0), V(-1.4, 2.7, 0)], [0.1, 0.1, 0.07], 0.11, cedar)
  spar(b, [V(-0.1, 2.33, 0), V(-0.36, 2.52, 0), V(-0.72, 2.63, 0)], 0.07, 0.07, cedar)
  arc(b, [V(-1.236, 2.72, 0), V(-1.236, 2.5, 0)], 0.018)
  lamp(b, -1.236, 2.14, 0, 0.656)
  b.lathe(
    0,
    0.78,
    0,
    line(6, (t, i) => [0.15 * t, i % 2 ? 0.176 : 0.16]),
    (i) => tint(rope, i % 2 ? 0.86 : 1),
    CLOTH,
    10,
  )
}
// The posts lean in from rounded stone feet. Beam, strut and swept lintel are
// wedged together, and a heavy twisted straw rope hangs below them.
function torii(b) {
  const inset = (y) => 0.17 * (y / 6)
  for (let f of sides) {
    const x = f * 5
    b.lathe(
      x,
      0,
      0,
      [
        [-0.64, 0.56],
        [-0.3, 0.62],
        [0.02, 0.62],
        [0.17, 0.57],
        [0.26, 0.47],
      ],
      (i, j) => tint(stone, [0.7, 0.88, 1, 1.12, 0.9][j]),
      STONE,
      20,
    )
    const lean = (p) => (p.x -= f * inset(p.y))
    b.lathe(
      x,
      0,
      0,
      [
        [0.22, 0.42],
        [1.5, 0.4],
        [3.6, 0.37],
        [5.95, 0.33],
      ],
      red,
      WOOD,
      20,
      lean,
    )
    b.lathe(
      x,
      0,
      0,
      [
        [0.24, 0.47],
        [0.33, 0.475],
        [1.2, 0.445],
        [1.235, 0.46],
        [1.3, 0.46],
        [1.315, 0.405],
      ],
      (i, j) => (j === 3 || j === 4 ? brass : iron),
      METAL,
      20,
      lean,
    )
    for (const y of [4.45, 5.62])
      b.lathe(
        x,
        y,
        0,
        [
          [0, 0.345],
          [0.012, 0.377],
          [0.06, 0.377],
          [0.072, 0.345],
        ],
        brass,
        GOLD,
        18,
        (p) => (p.x -= f * inset(p.y + y)),
      )
    const top = x - f * inset(5.9)
    b.lathe(
      top,
      5.7,
      0,
      [
        [0, 0.34],
        [0.1, 0.52],
        [0.2, 0.55],
        [0.29, 0.55],
      ],
      (i, j) => (j === 0 ? red : tint(red, 0.8)),
      WOOD,
      18,
    )
    // Paired wedges drive the tie beam tight against the post.
    for (const side of sides)
      b.place(x - f * inset(4.86) + side * 0.4, 5.075, 0, [0, 0, side * 0.06], () => {
        box(b, 0, 0, 0, 0.2, 0.1, 0.34, timber, WOOD, 0.018)
        box(b, side * 0.09, 0.06, 0, 0.34, 0.055, 0.22, 0x6d3a25, WOOD, 0.014)
      })
    const post = x * 0.865
    arc(b, [V(post, 4.68, 0), V(post, 4.31, 0)], 0.022, timber, WOOD, 5)
    lamp(b, post, 3.868, 0, 0.914, 0xff682f)
  }
  spar(b, [V(-6.2, 4.86, 0), V(6.2, 4.86, 0)], 0.3, 0.37, red)
  for (const f of sides) {
    spar(b, [V(f * 6.05, 4.86, 0), V(f * 6.23, 4.86, 0)], 0.33, 0.4, iron, METAL)
    b.ball(f * 6.23, 4.86, 0, 0.03, 0.075, 0.075, brass, GOLD, 8)
  }
  // Lintel in two courses under a sheet of folded copper. Its ends rise in a
  // long curve and are cut on the slant.
  const crown = (w, y, d, h, c, m, peak = 0) => {
    const rows = line(28, (t) => {
      const v = 2 * t - 1,
        q = y + 0.46 * Math.abs(v) ** 3,
        x = v * w
      const lap = (k) => x + Math.sign(v) * Math.abs(v) ** 8 * k * 0.24
      const pts = [
        V(lap(0), q, d * 0.9),
        V(lap(0), q, -d * 0.9),
        V(lap(h), q + h, -d),
        V(lap(h + peak), q + h + peak, 0),
        V(lap(h), q + h, d),
      ]
      return peak ? pts : [pts[0], pts[1], pts[2], pts[4]]
    })
    b.skin(rows, typeof c === 'function' ? c : (i) => tint(c, i === 0 ? 0.7 : 1), m, false)
    for (const r of [rows[0], rows.at(-1)]) {
      b.face(r[0], r[1], r[2], r.at(-1), iron, METAL)
      if (peak) b.tri(r[2], r[3], r[4], iron, METAL)
    }
  }
  crown(6.05, 5.99, 0.27, 0.2, red, WOOD)
  crown(6.24, 6.19, 0.34, 0.2, tint(red, 1.12), WOOD)
  crown(6.36, 6.375, 0.4, 0.045, brass, GOLD)
  crown(6.46, 6.415, 0.47, 0.07, 0x2f4145, STONE, 0.12)
  spar(b, [V(0, 5.02, 0), V(0, 5.99, 0)], 0.52, 0.3, red)
  for (let f of sides) {
    b.place(0, 5.46, 0.2 * f, [0.09 * f, f > 0 ? 0 : PI, 0], () => {
      box(b, 0, 0, 0, 0.8, 1.02, 0.07, 0x1f2b2a, WOOD, 0.02)
      for (const s of sides) {
        spar(b, [V(s * 0.4, -0.55, 0.02), V(s * 0.4, 0.55, 0.02)], 0.085, 0.12, brass, GOLD)
        spar(b, [V(-0.48, s * 0.51, 0.03), V(0.48, s * 0.51, 0.03)], 0.12, 0.085, brass, GOLD)
      }
      sign(b, 0, 0, 0.037, 0.56, 0.74, 12)
    })
  }
  const path = (t) => V(9.36 * (t - 0.5), 4.4 - 0.72 * sin(PI * t) ** 0.8, 0.44 - 0.1 * (2 * t - 1) ** 2)
  const thick = (t) => 0.075 + 0.15 * sin(PI * t) ** 1.3
  for (let j of sides)
    arc(
      b,
      line(132, (t) => {
        const a = TAU * 15 * t,
          r = thick(t) * 0.56 * j
        return path(t).add(V(0, r * sin(a), r * cos(a)))
      }),
      line(132, (t) => thick(t) * 0.72),
      (i, k) => tint(0xd9b46f, 0.8 + 0.2 * Math.abs(sin(k * 0.71 + j))),
      CLOTH,
      6,
    )
  for (let i = -3; i <= 3; i++) {
    const t = 0.5 + i * 0.112,
      p = path(t)
    b.place(p.x, p.y - thick(t) * 1.1, p.z, [0.03, 0, 0.05 * cos(i * 4.79)], () => {
      if (i % 2) {
        // Folded paper streamers.
        const rows = [
          [-0.02, 0.05],
          [-0.02, -0.12],
          [0.09, -0.2],
          [-0.04, -0.34],
          [0.1, -0.43],
          [-0.03, -0.58],
          [0.11, -0.67],
          [0.02, -0.83],
        ].map(([x, y], j) => [V(x - 0.085, y - 0.05, 0.03 * (j % 2)), V(x + 0.085, y + 0.02, 0.03 * (j % 2))])
        b.skin(rows, (_, j) => (j % 2 ? 0xd9d3c2 : 0xfffaf0), CLOTH, false, false)
      } else
        b.lathe(
          0,
          0,
          0,
          [
            [-0.72, 0.175],
            [-0.68, 0.17],
            [-0.3, 0.092],
            [-0.2, 0.066],
            [-0.17, 0.082],
            [-0.12, 0.082],
            [-0.09, 0.06],
            [0.06, 0.075],
          ],
          (j, k) => (k === 4 || k === 5 ? tint(red, 1.1) : tint(0xd9b46f, 0.8 + 0.22 * (j % 2))),
          CLOTH,
          16,
          (q, a, k) => k < 2 && (q.y += 0.02 * sin(a * 5)),
        )
    })
  }
}
// The patron of the road, carved as an old walker resting on his staff.
// Folds, brim and pack are cut deep enough to read from across the track.
function statue(b) {
  const rock = 0xa9a391,
    dark = 0x5b564b,
    pale = 0xc0baa8
  const carve = (y, rows, c, n, warp) =>
    b.lathe(
      0,
      y,
      0,
      rows,
      typeof c === 'function' ? c : (i, j) => tint(c, 1 + 0.04 * sin(i * 5 + j * 2)),
      STONE,
      n,
      warp,
    )
  // A field boulder split flat on top, then a dressed drum with a rope moulding.
  carve(
    0,
    [
      [-0.34, 0.78, 0.64],
      [-0.16, 0.85, 0.7],
      [0.06, 0.84, 0.69],
      [0.17, 0.79, 0.65],
      [0.205, 0.68, 0.57],
    ],
    (i, j) => tint(stone, [0.7, 0.88, 1, 1.12, 0.8][j] * (1 + 0.06 * sin(i * 3.1))),
    18,
    (p, a, j) => {
      const k = 1 + 0.035 * sin(3 * a + 0.8) + 0.03 * sin(7 * a + j)
      p.x *= k
      p.z *= k
    },
  )
  carve(
    0,
    [
      [0.17, 0.67, 0.56],
      [0.225, 0.7, 0.585],
      [0.265, 0.645, 0.535],
      [0.39, 0.635, 0.525],
      [0.42, 0.675, 0.565],
      [0.46, 0.68, 0.57],
      [0.487, 0.64, 0.535],
    ],
    (i, j) => tint(rock, [0.6, 0.94, 0.68, 0.8, 0.76, 1.02, 1.08][j]),
    22,
  )
  // Two straw sandals under the hem of a pleated travelling robe.
  for (const s of sides) {
    b.place(0.15 * s, 0.527, 0.27, s * 0.2, () => {
      b.ball(0, 0, 0.03, 0.088, 0.034, 0.17, dark, STONE, 8)
      b.ball(0, 0.042, 0.02, 0.075, 0.055, 0.15, pale, STONE, 8)
      for (const f of sides)
        arc(b, [V(0, 0.092, 0.11), V(0.05 * f, 0.09, 0.05), V(0.082 * f, 0.03, -0.02)], 0.014, dark, STONE, 3)
    })
  }
  carve(
    0.5,
    [
      [0.02, 0.33, 0.27],
      [0.03, 0.375, 0.31],
      [0.16, 0.345, 0.29],
      [0.36, 0.3, 0.255],
      [0.49, 0.285, 0.24],
      [0.62, 0.3, 0.25],
      [0.78, 0.26, 0.215],
      [0.86, 0.15, 0.15],
    ],
    (i, j) => tint(rock, (j < 4 ? 0.9 + 0.13 * cos(i * PI) : 0.94) * (j === 0 ? 0.6 : 1)),
    24,
    (p, a, j) => {
      const k = 1 + [0.05, 0.05, 0.036, 0.016, 0, 0, 0, 0][j] * cos(12 * a)
      p.x *= k
      p.z *= k
    },
  )
  carve(
    0.965,
    [
      [-0.045, 0.285, 0.245],
      [-0.035, 0.308, 0.265],
      [0.035, 0.308, 0.265],
      [0.045, 0.285, 0.245],
    ],
    tint(dark, 1.16),
    20,
  )
  // Collar crossed left over right, with a knotted cord at the waist.
  arc(
    b,
    [V(-0.17, 1.33, 0.13), V(-0.04, 1.17, 0.25), V(0.15, 1.0, 0.25)],
    [0.026, 0.026, 0.02],
    pale,
    STONE,
    6,
  )
  arc(
    b,
    [V(0.17, 1.33, 0.13), V(0.08, 1.23, 0.23), V(0.0, 1.14, 0.262)],
    [0.026, 0.024, 0.016],
    pale,
    STONE,
    6,
  )
  b.ball(0.05, 0.965, 0.275, 0.042, 0.036, 0.026, dark, STONE, 8)
  for (const s of sides)
    arc(
      b,
      [V(0.05, 0.95, 0.285), V(0.05 + 0.05 * s, 0.86, 0.3), V(0.05 + 0.045 * s, 0.77, 0.3)],
      [0.016, 0.017, 0.012],
      dark,
      STONE,
      5,
    )
  // A short rain cape, open in front, hangs in soft folds behind the arms.
  const cape = (v, u, d) => {
    const a = 0.72 + (TAU - 1.44) * u,
      f = 0.022 * v * cos(u * TAU * 5.5),
      r = mix(0.17, 0.4, sin(Math.min(1, v * 1.5) * PI * 0.5)) + 0.05 * v + f - d
    return V(
      r * sin(a) * 1.05,
      1.37 - 0.13 * v ** 2 - 0.42 * v - 0.03 * v * cos(u * TAU * 2),
      r * cos(a) * 0.94,
    )
  }
  const shell = line(5, (v) => line(24, (u) => cape(v, u, 0)))
  b.skin(
    shell,
    (i, j) => tint(0x8f8976, 0.86 + 0.06 * j + 0.1 * cos((i / 24) * TAU * 5.5) * (j / 5)),
    STONE,
    true,
    false,
  )
  b.skin(
    [shell[5], line(24, (u) => cape(0.98, u, 0.035)), line(24, (u) => cape(0.6, u, 0.045))],
    dark,
    STONE,
    true,
    false,
  )
  arc(b, shell[5], 0.017, pale, STONE, 4)
  for (const i of [0, 24])
    arc(
      b,
      shell.map((r) => r[i]),
      0.02,
      pale,
      STONE,
      4,
    )
  // The right hand closes on the staff, the left one steadies the pack.
  const sleeve = (pts, r) => {
    arc(b, pts, r, (i, j) => tint(rock, [0.9, 0.96, 1.02, 0.98][j]), STONE, 9)
    const d = pts[3].clone().sub(pts[2]).normalize()
    arc(
      b,
      [pts[3].clone().addScaledVector(d, -0.02), pts[3].clone().addScaledVector(d, 0.022)],
      [r[3] * 1.12, r[3] * 1.16],
      tint(rock, 0.78),
      STONE,
      9,
    )
    arc(b, [pts[3], pts[3].clone().addScaledVector(d, 0.07)], [0.048, 0.042], pale, STONE, 8)
    return pts[3].clone().addScaledVector(d, 0.095)
  }
  const grip = sleeve(
    [V(0.23, 1.25, 0.02), V(0.37, 1.1, 0.07), V(0.42, 1.02, 0.15), V(0.4, 1.05, 0.28)],
    [0.1, 0.105, 0.1, 0.098],
  )
  const rest = sleeve(
    [V(-0.23, 1.25, 0.02), V(-0.38, 1.07, 0.07), V(-0.36, 1.02, 0.18), V(-0.21, 1.12, 0.28)],
    [0.1, 0.105, 0.1, 0.094],
  )
  const pole = (y) => V(0.4 + 0.012 * sin(y * 5), y, 0.385 + 0.01 * cos(y * 7))
  arc(
    b,
    line(10, (t) => pole(0.47 + 1.68 * t)),
    line(10, (t) => 0.026 + 0.007 * sin(t * 17) + (t === 1 ? 0.012 : 0)),
    0x7d5638,
    WOOD,
    8,
  )
  b.ball(grip.x, grip.y + 0.01, grip.z - 0.02, 0.066, 0.08, 0.062, pale, STONE, 10)
  for (let i = 0; i < 4; i++)
    arc(
      b,
      line(4, (t) =>
        V(
          grip.x + 0.055 * cos(0.2 + t * 2.6),
          grip.y + 0.048 - 0.032 * i,
          grip.z + 0.004 + 0.056 * sin(0.2 + t * 2.6),
        ),
      ),
      0.0175,
      tint(pale, 1.04 - 0.05 * i),
      STONE,
      5,
    )
  b.ball(rest.x, rest.y, rest.z, 0.066, 0.052, 0.045, pale, STONE, 10)
  arc(
    b,
    [V(-0.25, 1.33, 0.06), V(-0.16, 1.18, 0.262), V(0.02, 1.07, 0.292), V(0.24, 1.0, 0.24)],
    0.022,
    dark,
    STONE,
    5,
  )
  // Gourd flask on a red cord.
  const hang = pole(1.66)
  arc(
    b,
    [hang, V(hang.x + 0.055, 1.56, hang.z + 0.05), V(hang.x + 0.06, 1.47, hang.z + 0.055)],
    0.009,
    red,
    CLOTH,
    4,
  )
  cylinder(b, hang.x, 1.645, hang.z, 0.036, 0.03, red, CLOTH, 8)
  b.lathe(
    hang.x + 0.06,
    1.24,
    hang.z + 0.055,
    [
      [0, 0.03],
      [0.025, 0.07],
      [0.075, 0.084],
      [0.125, 0.055],
      [0.145, 0.04],
      [0.175, 0.052],
      [0.205, 0.035],
      [0.235, 0.015],
      [0.26, 0.017],
    ],
    (i, j) => tint(j > 7 ? timber : 0xc08a44, 0.92 + 0.02 * j),
    23,
    10,
  )
  // Bedroll and wrapped box tied across the shoulders.
  b.place(0, 1.29, -0.47, [0, 0, PI / 2 - 0.05], () => {
    carve(
      0,
      [
        [-0.36, 0.03],
        [-0.352, 0.07],
        [-0.36, 0.11],
        [-0.33, 0.128],
        [0.33, 0.128],
        [0.36, 0.11],
        [0.352, 0.07],
        [0.36, 0.03],
      ],
      (i, j) => tint(rock, [0.55, 0.9, 0.95, 1, 1, 0.95, 0.9, 0.55][j]),
      14,
    )
    for (const y of [-0.2, 0.2])
      carve(
        y,
        [
          [-0.025, 0.126],
          [-0.018, 0.143],
          [0.018, 0.143],
          [0.025, 0.126],
        ],
        dark,
        14,
      )
  })
  b.box(0, 1.03, -0.47, 0.4, 0.3, 0.2, tint(rock, 0.88), 0.055, STONE)
  b.ball(0, 1.05, -0.575, 0.05, 0.045, 0.035, pale, STONE, 8)
  for (const s of sides) {
    arc(
      b,
      [V(0.02 * s, 1.05, -0.58), V(0.12 * s, 1.09, -0.578), V(0.2 * s, 1.17, -0.55)],
      [0.034, 0.03, 0.016],
      pale,
      STONE,
      6,
    )
    arc(
      b,
      [V(0.02 * s, 1.05, -0.58), V(0.1 * s, 0.97, -0.582), V(0.14 * s, 0.93, -0.578)],
      [0.026, 0.036, 0.008],
      pale,
      STONE,
      6,
    )
  }
  // Head: broad cheeks, eyes creased by a smile, a pointed tuft on the chin.
  b.place(0, 0, 0.02, 0, () => {
    b.lathe(
      0,
      1.36,
      0,
      [
        [0, 0.12, 0.12],
        [0.03, 0.17, 0.18, 0, 0.02],
        [0.08, 0.225, 0.226, 0, 0.022],
        [0.15, 0.258, 0.25, 0, 0.014],
        [0.22, 0.262, 0.252],
        [0.3, 0.256, 0.25],
        [0.38, 0.22, 0.22],
        [0.42, 0.14, 0.14],
      ],
      (i, j) => tint(pale, 0.9 + 0.02 * j),
      STONE,
      22,
      (p, a, j) => {
        // Cheekbones, and a shallow orbit on each side of the bridge.
        const f = Math.max(0, cos(a)) ** 2
        if (j === 3) p.z += 0.016 * f * sin(2 * Math.abs(a > PI ? a - TAU : a))
        if (j === 4 || j === 5) p.z -= 0.014 * f
      },
    )
    for (const s of sides) {
      const eye = line(7, (t) =>
        V(s * (0.055 + 0.105 * t), 1.6 + 0.03 * sin(PI * t) - 0.008 * t, 0.258 - 0.05 * t ** 2),
      )
      arc(b, eye, [0.004, 0.012, 0.015, 0.016, 0.015, 0.012, 0.009, 0.004], 0x47423a, STONE, 5)
      arc(
        b,
        line(5, (t) =>
          V(s * (0.045 + 0.135 * t), 1.673 + 0.022 * sin(PI * t) - 0.02 * t, 0.262 - 0.066 * t ** 2),
        ),
        [0.017, 0.024, 0.024, 0.02, 0.014, 0.005],
        pale,
        STONE,
        6,
      )
      b.ball(0.125 * s, 1.52, 0.196, 0.076, 0.055, 0.047, pale, STONE, 8)
      b.place(0.262 * s, 1.575, 0.005, [0, s * 0.35, 0], () => {
        b.ball(0, 0, 0, 0.03, 0.074, 0.048, pale, STONE, 8)
      })
      arc(
        b,
        [
          V(0.006 * s, 1.503, 0.281),
          V(0.05 * s, 1.494, 0.277),
          V(0.1 * s, 1.462, 0.246),
          V(0.122 * s, 1.415, 0.226),
        ],
        [0.016, 0.026, 0.021, 0.004],
        pale,
        STONE,
        6,
      )
    }
    arc(
      b,
      [V(0, 1.64, 0.25), V(0, 1.585, 0.275), V(0, 1.545, 0.292), V(0, 1.522, 0.268)],
      [0.016, 0.022, 0.036, 0.02],
      pale,
      STONE,
      8,
    )
    arc(
      b,
      line(6, (t) => V(0.13 * (t - 0.5), 1.456 + 0.022 * (2 * t - 1) ** 2, 0.258 - 0.02 * (2 * t - 1) ** 2)),
      0.008,
      0x3a362f,
      STONE,
      4,
    )
    arc(
      b,
      [V(0, 1.43, 0.215), V(0, 1.395, 0.25), V(0, 1.34, 0.275), V(0, 1.26, 0.28)],
      [0.075, 0.074, 0.055, 0.006],
      pale,
      STONE,
      8,
    )
    // The plaited hat tips back to clear the brow.
    b.place(0, 1.735, 0.005, [-0.17, 0, 0.03], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [0.05, 0.22],
          [0.0, 0.47],
          [0.012, 0.497],
          [0.04, 0.487],
          [0.1, 0.4],
          [0.18, 0.3],
          [0.27, 0.185],
          [0.345, 0.085],
          [0.375, 0.05],
          [0.41, 0.045],
          [0.425, 0.018],
        ],
        (i, j) => tint(rock, j < 2 ? 0.5 : j === 3 ? 1.12 : (j % 2 ? 0.98 : 0.82) * (i % 2 ? 1.05 : 0.95)),
        STONE,
        24,
        (p, a, j) => {
          if (j > 2 && j < 8) p.y += 0.008 * cos(12 * a)
        },
      )
      for (const [y, r] of [
        [0.107, 0.4],
        [0.187, 0.3],
        [0.277, 0.185],
      ])
        arc(
          b,
          line(18, (t) => V(r * sin(t * TAU), y, r * cos(t * TAU))),
          0.01,
          dark,
          STONE,
          3,
        )
    })
  })
  // The neighbours keep a scarf round his neck and fresh fruit at his feet.
  b.lathe(
    0,
    1.315,
    0.015,
    [
      [0, 0.2, 0.2],
      [0.012, 0.245, 0.25],
      [0.045, 0.25, 0.262],
      [0.07, 0.222, 0.235],
      [0.085, 0.16, 0.17],
    ],
    (i, j) => tint(red, [0.6, 0.9, 1.06, 1, 0.7][j]),
    CLOTH,
    20,
    (p, a, j) => (p.y += 0.012 * sin(5 * a + j) - 0.045 * Math.max(0, cos(a)) ** 2),
  )
  b.ball(-0.16, 1.32, 0.212, 0.052, 0.046, 0.04, red, CLOTH, 8)
  for (const [x, l] of [
    [-0.03, 0.27],
    [-0.1, 0.2],
  ])
    b.skin(
      line(4, (t) =>
        line(3, (u) =>
          V(
            -0.17 + x * t + (u - 0.5) * (0.05 + 0.055 * t),
            1.31 - l * t,
            0.24 + 0.075 * sin(t * 1.9) + 0.01 * sin(u * 6 + t * 3),
          ),
        ),
      ),
      (i, j) => tint(red, 0.8 + 0.1 * i + (j === 4 ? 0.1 : 0)),
      CLOTH,
      true,
      false,
    )
  for (const [x, z, c] of [
    [-0.42, 0.3, 0xe07b22],
    [-0.31, 0.39, 0xe99a32],
  ]) {
    b.ball(x, 0.545, z, 0.066, 0.058, 0.066, c, 23, 8)
    cylinder(b, x, 0.598, z, 0.014, 0.01, 0x4c6a2c, CLOTH, 5)
  }
  for (let i = 0; i < 3; i++)
    cylinder(b, 0.23 + 0.043 * i, 0.486 + 0.004 * (i % 2), 0.425 - 0.02 * i, 0.03, 0.01, brass, GOLD, 8)
}
// Heavy canvas slung over a pole ridge. It sags between seams, is patched on
// one slope and pulls into shallow scallops at the pegs.
function tent(b) {
  const rnd = rolling(7801),
    canvas = 0xb79f69
  const edge = (t) => 0.012 + 1.763 * t - 0.16 * sin(PI * t)
  const slope = (t, u) => {
    const pull = 0.5 - 0.5 * cos(u * TAU * 4)
    return V(
      edge(t) - 0.08 * pull * t ** 5,
      2.35 -
        2.261 * t -
        0.198 * sin(PI * t) -
        (0.13 * sin(PI * u) + 0.018 * pull) * (1 - t * 0.62) +
        0.075 * pull * t ** 6,
      3.7 * (u - 0.5),
    )
  }
  for (let s of sides) {
    const at = (t, u) => slope(t, u).multiply(V(s, 1, 1))
    // The dyed band and the hem are separate strips, so their edges stay sharp.
    for (const [from, to, n, c] of [
      [0, 0.05, 1, 0x7c5138],
      [0.05, 0.74, 8, canvas],
      [0.74, 0.77, 1, linen],
      [0.77, 0.86, 1, 0xbd6129],
      [0.86, 0.89, 1, linen],
      [0.89, 1, 2, 0x7c5138],
    ])
      b.skin(
        line(n, (t) => line(16, (u) => at(mix(from, to, t), u))),
        (i, j) => tint(c, 0.98 + 0.07 * cos(i * PI) + 0.03 * sin(i * 2.1 + j)),
        CLOTH,
        true,
        false,
      )
    for (let j = 0; j <= 4; j++)
      arc(
        b,
        line(8, (t) => at(t, j / 4).add(V(0.008 * s, 0.01, 0))),
        j % 4 ? 0.014 : 0.024,
        j % 4 ? 0x7d6844 : rope,
        CLOTH,
        4,
      )
    // Sewn patches with coarse stitches.
    for (const [t, u, w, h, c] of s > 0
      ? [
          [0.34, 0.62, 0.075, 0.1, 0x8d7a4c],
          [0.55, 0.17, 0.06, 0.075, 0xa2563a],
        ]
      : [[0.45, 0.38, 0.08, 0.09, 0x8d8552]]) {
      const p = (x, y) => at(t + y * h, u + x * w).add(V(0.018 * s, 0.018, 0))
      b.skin(
        line(2, (y) => line(2, (x) => p(2 * x - 1, 2 * y - 1))),
        c,
        CLOTH,
        true,
        false,
      )
      for (let i = 0; i < 12; i++) {
        const k = (i % 3) / 3 - 0.33,
          side = i < 6 ? -1 : 1,
          flat = i % 6 < 3
        const q = (d) => (flat ? p(k * 1.7, side * d) : p(side * d, k * 1.7))
        arc(b, [q(0.84), q(1.16)], 0.007, linen, CLOTH, 3)
      }
    }
    for (let z of [-1.871, 1.871]) {
      b.pipe(
        [V(s * 1.807, -0.12, z), V(s * 0.82, 1.24, z), V(-s * 0.22, 2.66, z)],
        [0.052, 0.047, 0.04],
        cedar,
        WOOD,
        8,
      )
      const stake = V(s * 1.963, 0.13, z * 1.213)
      arc(b, [V(0.104 * s, 2.341, z), stake], 0.011, rope, CLOTH, 4)
      b.pipe(
        [V(stake.x - s * 0.05, -0.2, stake.z), V(stake.x + s * 0.02, 0.24, stake.z)],
        [0.03, 0.045],
        timber,
        WOOD,
        7,
      )
      // Wooden toggle that tensions the guy rope.
      const m = V(0.104 * s, 2.341, z).lerp(stake, 0.72)
      box(b, m.x, m.y, m.z, 0.035, 0.11, 0.035, sunwood, WOOD, 0.008)
    }
    for (let j = 0; j < 5; j++) {
      const u = j / 4,
        p = at(1, u)
      b.pipe([V(p.x + s * 0.04, -0.17, p.z), V(p.x + s * 0.13, 0.15, p.z)], [0.022, 0.034], cedar, WOOD, 6)
      arc(b, [p, V(p.x + s * 0.11, 0.09, p.z)], 0.014, rope, CLOTH, 4)
    }
    for (let j = 0; j < 3; j++) {
      const a = at(0.42, (j + 0.5) / 3),
        q = V(s * 2.3, 0.08, a.z * 1.06)
      arc(b, [a, q], 0.01, rope, CLOTH, 4)
      b.pipe([V(q.x - s * 0.05, -0.17, q.z), V(q.x + s * 0.03, 0.18, q.z)], [0.022, 0.034], cedar, WOOD, 6)
    }
  }
  // One door flap is rolled and tied, the other drawn aside like a curtain.
  const roll = line(12, (t) =>
    V(-edge(mix(0.06, 0.95, t)) + 0.05, 0.05 + 2.27 * (1 - mix(0.06, 0.95, t)), 1.93 + 0.03 * sin(t * 9)),
  )
  arc(
    b,
    roll,
    line(12, (t) => 0.05 + 0.085 * t ** 0.7 - 0.012 * (Math.abs(sin(t * PI * 3)) < 0.3 ? 1 : 0)),
    (i, j) => tint(0xb5602f, [0.78, 1.02, 0.86, 1.08][i % 4] + 0.03 * sin(j)),
    CLOTH,
    9,
  )
  for (const t of [4, 8])
    arc(
      b,
      [roll[t].clone().add(V(-0.012, 0.03, 0)), roll[t].clone().add(V(0.012, -0.03, 0))],
      0.135,
      rope,
      CLOTH,
      9,
    )
  const drape = line(13, (t) =>
    line(10, (u) => {
      const w = t < 0.62 ? 0.72 * sin((PI * t) / 0.72) ** 0.8 : mix(0.33, 0.46, (t - 0.62) / 0.38)
      const x = edge(t) - 0.02 - w * Math.min(1, t * 4) * (1 - u)
      return V(
        Math.max(0.01 + 0.012 * u, x),
        0.036 + 2.319 * (1 - t) + 0.05 * (1 - u) * sin(PI * t),
        1.875 + 0.05 * sin(u * PI * 5) * Math.min(1, t * 2.4) + 0.1 * (1 - u) * sin(PI * t),
      )
    }),
  )
  b.skin(drape, (i) => tint(0xb5602f, 0.92 + 0.14 * cos(i * PI * 0.5)), CLOTH, true, false)
  arc(
    b,
    drape.map((r) => r[0]),
    0.016,
    linen,
    CLOTH,
    4,
  )
  arc(
    b,
    [V(0.68, 0.98, 1.9), V(0.71, 0.93, 1.99), V(0.82, 0.88, 2.03), V(0.96, 0.9, 1.99), V(1.06, 1.0, 1.94)],
    0.022,
    rope,
    CLOTH,
    5,
  )
  arc(b, [V(1.03, 1.04, 1.93), V(1.12, 0.94, 1.93)], 0.066, rope, CLOTH, 8)
  // Closed back, laced down the middle.
  for (const s of sides)
    b.skin(
      line(6, (t) =>
        line(4, (u) =>
          V(
            s * u * edge(t) * 0.985,
            0.03 + 2.27 * (1 - t),
            -1.79 - 0.09 * sin(PI * t) * sin(PI * u) - 0.012 * (1 - u),
          ),
        ),
      ),
      (i, j) => tint(0x9a8353, 0.94 + 0.05 * sin(i * 2 + j)),
      CLOTH,
      true,
      false,
    )
  for (let j = 0; j < 7; j++)
    for (const s of sides)
      arc(
        b,
        [V(-0.05 * s, 0.35 + 0.24 * j, -1.82), V(0.05 * s, 0.47 + 0.24 * j, -1.82)],
        0.009,
        linen,
        CLOTH,
        3,
      )
  b.pipe(
    [V(0, 2.4, -2.12), V(0, 2.33, -0.6), V(0, 2.32, 0.6), V(0, 2.4, 2.1)],
    [0.05, 0.056, 0.056, 0.05],
    timber,
    WOOD,
    9,
  )
  for (const z of [-1.871, 1.871])
    for (const s of sides)
      arc(
        b,
        line(6, (t) => V(0.1 * s * cos(t * PI), 2.33 + 0.13 * t, z + 0.085 * sin(t * TAU))),
        0.022,
        rope,
        CLOTH,
        4,
      )
  // Ground cloth, bedroll with a folded blanket, travelling pack and box.
  box(b, 0, 0.022, 0, 3.0, 0.05, 3.56, 0x523929, CLOTH, 0.012)
  box(b, -0.5, 0.105, 0.1, 0.94, 0.12, 2.3, 0xd9c597, CLOTH, 0.045)
  box(b, -0.5, 0.165, 0.5, 1.0, 0.075, 1.36, 0x2e5a5b, CLOTH, 0.03)
  for (const z of [-0.12, 0.02]) box(b, -0.5, 0.204, z, 1.0, 0.012, 0.05, 0xd8a45a, CLOTH)
  b.place(-0.5, 0.26, -0.83, [0, 0, PI / 2], () =>
    b.lathe(
      0,
      0,
      0,
      [
        [-0.36, 0.03],
        [-0.34, 0.09],
        [-0.25, 0.125],
        [0.25, 0.125],
        [0.34, 0.09],
        [0.36, 0.03],
      ],
      (i, j) => (j === 0 || j === 5 ? red : linen),
      CLOTH,
      12,
    ),
  )
  crate(b, 0.75, 0.05, -0.85, 0.6, 0.56, 0.42)
  b.lathe(
    0.75,
    0.05,
    0.05,
    [
      [0, 0.2, 0.16],
      [0.08, 0.27, 0.21],
      [0.3, 0.26, 0.2],
      [0.44, 0.19, 0.15],
      [0.5, 0.09, 0.08],
      [0.56, 0.12, 0.1],
    ],
    (i, j) => tint(j === 4 ? rope : 0x7f6a3e, 0.92 + 0.08 * sin(i * 2)),
    CLOTH,
    12,
  )
  lamp(b, 0.12, 1.62, 1.97, 0.5)
  arc(b, [V(0.12, 1.9, 1.97), V(0.03, 2.28, 1.95)], 0.014, rope, CLOTH, 4)
  // Log seat with sawn, ringed ends.
  b.place(-1.5, 0.19, 3.05, [0, 0.5, PI / 2], () => {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.55, 0.17],
        [-0.5, 0.205],
        [0.1, 0.195],
        [0.5, 0.21],
        [0.55, 0.175],
      ],
      (i, j) => tint(0x6a4932, 0.86 + 0.16 * sin(i * 2.4 + j)),
      17,
      13,
      (p, a) => {
        const k = 1 + 0.05 * sin(3 * a)
        p.x *= k
        p.z *= k
      },
    )
    for (const s of sides)
      for (const [r, c] of [
        [0.168, 0xd2a06a],
        [0.115, 0xb98450],
        [0.055, 0xd2a06a],
      ])
        cylinder(b, 0, s * (0.556 - r * 0.02) - 0.004, 0, r, 0.008, c, WOOD, 12)
  })
  // Fire ring, crossed logs, embers and a cauldron hung from the tripod.
  b.place(-0.218, 0, 3.223, 0, () => {
    for (let j = 0; j < 12; j++) {
      const t = (j * TAU) / 12
      b.ball(
        0.61 * sin(t),
        0.05,
        0.61 * cos(t),
        rnd(0.14, 0.185),
        rnd(0.1, 0.16),
        rnd(0.13, 0.18),
        tint(stone, rnd(0.62, 1.15)),
        STONE,
        8,
        (p, a) => p.multiplyScalar(1 + 0.08 * sin(2 * a + j)),
      )
    }
    b.lathe(
      0,
      0,
      0,
      [
        [0.01, 0.5],
        [0.05, 0.4],
        [0.09, 0.16],
      ],
      0x2b211d,
      STONE,
      12,
    )
    for (let i = 0; i < 7; i++)
      b.place(0, 0, 0, (i * TAU) / 7, () => {
        const p = V(0.05, 0.08, 0.5),
          q = V(0.02, 0.36, 0.02),
          d = p.clone().sub(q).normalize()
        arc(b, [p, q], [0.066, 0.05], i % 2 ? 0x5a3b2b : 0x452b20, WOOD, 7)
        arc(
          b,
          [p.clone().addScaledVector(d, -0.01), p.clone().addScaledVector(d, 0.012)],
          [0.068, 0.001],
          0xc98f58,
          WOOD,
          7,
        )
        b.ball(
          0.16 * sin(i),
          0.1,
          0.17 + 0.05 * sin(i * 3),
          0.05,
          0.035,
          0.05,
          i % 2 ? 0xff6a1c : 0xd8390f,
          LIGHT,
          6,
        )
      })
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        r = i ? 0.07 + 0.012 * i : 0,
        h = (i ? rnd(0.26, 0.44) : 0.52) * 1.05
      b.lathe(
        r * sin(a),
        0.13,
        r * cos(a),
        [
          [0, 0.05],
          [h * 0.22, 0.09, 0.08, 0.014 * sin(a)],
          [h * 0.5, 0.06, 0.055, -0.03 * sin(a), 0.014],
          [h * 0.78, 0.026, 0.024, 0.03 * sin(a), 0.03],
          [h, 0.002, 0.002, 0.05 * sin(a), 0.02],
        ],
        (j, k) =>
          (i % 3
            ? [0xff7a24, 0xff9632, 0xff6a1e, 0xe2430f, 0xa52f0a]
            : [0xffd36a, 0xffc04a, 0xff9632, 0xff6a1e, 0xe2430f])[k],
        LIGHT,
        8,
      )
    }
    for (let j = 0; j < 3; j++) {
      const a = (j * TAU) / 3 + 0.421
      b.pipe(
        [
          V(0.79 * cos(a), -0.12, 0.79 * sin(a)),
          V(0.32 * cos(a), 0.94, 0.32 * sin(a)),
          V(-0.12 * cos(a), 1.84, -0.12 * sin(a)),
        ],
        [0.042, 0.037, 0.03],
        timber,
        WOOD,
        7,
      )
    }
    b.lathe(
      0,
      1.47,
      0,
      line(6, (t, i) => [0.16 * t, i % 2 ? 0.09 : 0.074]),
      rope,
      CLOTH,
      10,
    )
    arc(b, [V(0, 1.5, 0), V(0, 1.17, 0)], 0.012, iron, METAL, 5)
    arc(
      b,
      line(10, (t) => V(0.262 * cos(t * PI), 0.914 + 0.27 * sin(t * PI), 0)),
      0.015,
      iron,
      METAL,
      5,
    )
    b.lathe(
      0,
      0.64,
      0,
      [
        [0, 0.09],
        [0.03, 0.17],
        [0.1, 0.25],
        [0.18, 0.276],
        [0.25, 0.25],
        [0.27, 0.268],
        [0.292, 0.268],
        [0.3, 0.24],
        [0.35, 0.13],
        [0.365, 0.03],
        [0.4, 0.035],
        [0.42, 0.012],
      ],
      (i, j) => tint(j > 7 ? 0x6b4630 : iron, j === 5 || j === 6 ? 1.35 : 1),
      METAL,
      18,
    )
  })
}
// A turned nave, tapered spokes and jointed felloes held by a shrunk iron tyre.
function wheel(b, s) {
  hoop(b, 0.482, 0.578, 0.086, cedar)
  hoop(b, 0.576, 0.6, 0.074, 0x4a4f54, METAL)
  for (let j = 0; j < 12; j++) {
    const t = ((j + 0.5) * PI) / 6,
      x = cos(t),
      y = sin(t)
    b.pipe(
      [V(0.09 * x, 0.09 * y, 0.034 * s), V(0.2 * x, 0.2 * y, 0.026 * s), V(0.49 * x, 0.49 * y, 0)],
      [0.031, 0.025, 0.02],
      (i, k) => tint(sunwood, [0.8, 1, 0.92][k]),
      WOOD,
      6,
    )
    b.place(0, 0, 0, [0, 0, (j * PI) / 6], () => {
      if (j % 2) box(b, 0.53, 0, 0, 0.097, 0.009, 0.09, 0x2f1c14)
      box(b, 0.599, 0, 0, 0.012, 0.026, 0.026, iron, METAL)
    })
  }
  b.place(0, 0, 0, [PI / 2, 0, 0], () => {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.15, 0.062],
        [-0.14, 0.082],
        [-0.06, 0.098],
        [-0.04, 0.12],
        [0.04, 0.12],
        [0.06, 0.098],
        [0.14, 0.082],
        [0.15, 0.062],
      ],
      (i, j) => tint(cedar, [0.7, 0.9, 1, 1.1, 1.1, 1, 0.9, 0.7][j]),
      WOOD,
      16,
    )
    for (const y of [-0.118, 0.118, 0.2 * s])
      b.lathe(
        0,
        y,
        0,
        [
          [-0.02, y === 0.2 * s ? 0.044 : 0.09],
          [-0.014, y === 0.2 * s ? 0.05 : 0.097],
          [0.014, y === 0.2 * s ? 0.05 : 0.097],
          [0.02, y === 0.2 * s ? 0.03 : 0.09],
        ],
        iron,
        METAL,
        14,
      )
    cylinder(b, 0, 0.17 * s - 0.03, 0, 0.034, 0.06, 0x51565b, METAL, 10)
    box(b, 0, 0.183 * s, 0, 0.13, 0.014, 0.018, 0x51565b, METAL)
  })
}
// A peddler's handcart. Open crates face the road, the sewn bales behind
// them are lashed down, and two swing legs hold the bed level.
function cart(b) {
  const rnd = rolling(4448)
  for (let s of sides) {
    b.place(1.223 * s, 0.56, 0.017, PI / 2, () => wheel(b, s))
    spar(
      b,
      [
        V(0.86 * s, 0.735, 0.84),
        V(0.86 * s, 0.735, -0.8),
        V(0.79 * s, 0.75, -1.3),
        V(0.66 * s, 0.8, -1.8),
        V(0.58 * s, 0.86, -2.2),
        V(0.56 * s, 0.9, -2.42),
      ],
      [0.12, 0.12, 0.115, 0.1, 0.085, 0.075],
      0.112,
      cedar,
    )
    b.pipe([V(0.6 * s, 0.858, -2.09), V(0.58 * s, 0.873, -2.2)], 0.066, rope, CLOTH, 8)
    for (const [z, x] of [
      [0.655, 0.86],
      [-1.16, 0.82],
    ]) {
      spar(b, [V(x * s, 0.7, z), V((x + 0.03) * s, -0.02, z)], 0.092, 0.092, timber)
      box(b, (x + 0.03) * s, 0.012, z, 0.13, 0.05, 0.13, timber, WOOD, 0.015)
      beam(b, V(x * s, 0.36, z), V(x * s, 0.7, z - 0.3 * Math.sign(z)), 0.05, 0.05, cedar)
      box(b, x * s, 0.665, z, 0.13, 0.05, 0.13, iron, METAL, 0.01)
    }
    for (let f of sides) {
      const x = 1.03 * s,
        z = 0.686 * f
      spar(b, [V(x, 0.72, z), V(x, 2.43, z)], 0.078, 0.078, timber)
      box(b, x, 0.9, z, 0.1, 0.09, 0.1, iron, METAL, 0.012)
      beam(b, V(x, 2.06, z), V(x - 0.3 * s, 2.37, z), 0.046, 0.05, cedar)
      b.lathe(
        x,
        2.3,
        z,
        line(6, (t, i) => [0.1 * t, i % 2 ? 0.066 : 0.058]),
        rope,
        CLOTH,
        9,
      )
    }
    spar(b, [V(-1.33, 2.39, 0.7 * s), V(1.33, 2.39, 0.7 * s)], 0.07, 0.078, sunwood)
    // Low side boards slotted between the canopy posts.
    for (let j = 0; j < 2; j++)
      box(b, 1.05 * s, 0.965 + 0.115 * j, 0, 0.036, 0.1, 1.32, tint(cedar, 0.9 + 0.18 * j), WOOD, 0.01)
  }
  // The bar joining the shafts is worn pale where it is held.
  b.place(0, 0.887, -2.3, [0, 0, PI / 2], () => {
    cylinder(b, 0, -0.68, 0, 0.033, 1.36, tint(sunwood, 1.12), WOOD, 10)
    for (const s of sides) cylinder(b, 0, 0.2 * s - 0.13, 0, 0.041, 0.26, 0x6b4a33, 23, 10)
  })
  spar(b, [V(-1.13, 0.6, 0.017), V(1.13, 0.6, 0.017)], 0.15, 0.13, timber)
  for (const z of [-0.6, 0.6]) spar(b, [V(-1.02, 0.79, z), V(1.02, 0.79, z)], 0.09, 0.07, timber)
  for (let i = 0; i < 8; i++)
    box(b, 0, 0.852, (i - 3.5) * 0.193, 2.2, 0.062, 0.184, tint(sunwood, rnd(0.8, 1.06)), WOOD, 0.012)
  for (const f of sides) box(b, 0, 0.8, 0.79 * f, 2.24, 0.16, 0.05, cedar, WOOD, 0.014)
  b.place(0, 0.985, 0.41, [0.2, 0, 0], () => {
    for (let j = 0; j < 3; j++)
      crate(b, (j - 1) * 0.668, -0.06, 0, 0.62, 0.62, 0.23, j === 1 ? 0xaf7042 : 0xc08d52)
    const heap = (n, m, dx, dz, put) => {
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++)
          put((i - (n - 1) / 2) * dx + rnd(-0.01, 0.01), (j - (m - 1) / 2) * dz + rnd(-0.01, 0.01), i, j)
    }
    const apple = (x, y, z) => {
      b.lathe(
        x,
        y,
        z,
        [
          [-0.062, 0.03],
          [-0.03, 0.068],
          [0.018, 0.077],
          [0.056, 0.048],
          [0.046, 0.008],
        ],
        (i, j) => tint(j > 2 ? 0xd9582c : 0xc42e20, 0.9 + 0.14 * sin(i * 1.7 + x * 40)),
        23,
        7,
      )
      b.tri(V(x - 0.007, y + 0.04, z), V(x + 0.007, y + 0.04, z), V(x + 0.014, y + 0.095, z), timber, WOOD)
    }
    heap(4, 4, 0.143, 0.146, (x, z) => apple(x - 0.668, 0.15, z))
    heap(3, 3, 0.146, 0.148, (x, z) => apple(x - 0.668, 0.252, z - 0.03))
    // White roots laid head to tail, their greens spilling over the front.
    heap(5, 2, 0.116, 0.02, (x, z, i, j) => {
      if (j && (i === 0 || i === 4)) return
      b.place(x, 0.165 + j * 0.088, -0.02 + z * 4, [PI / 2, 0, rnd(-0.06, 0.06)], () => {
        b.lathe(
          0,
          0,
          0,
          [
            [-0.27, 0.004],
            [-0.22, 0.026],
            [-0.05, 0.05],
            [0.16, 0.055],
            [0.24, 0.04],
          ],
          (_, k) => (k > 3 ? 0xb9cb7c : 0xf3efe0),
          23,
          8,
        )
        for (let k = 0; k < 5; k++) {
          const a = (k - 2) * 0.42
          b.skin(
            line(3, (t) => {
              const w = 0.034 * sin(PI * (0.18 + 0.8 * t)),
                p = V(sin(a) * 0.2 * t, 0.23 + 0.21 * t, 0.03 - 0.05 * t + 0.13 * t * t)
              return [p.clone().add(V(-w, 0, -0.012)), p, p.clone().add(V(w, 0, -0.012))]
            }),
            (_, q) => tint(0x4f7a34, 0.8 + 0.17 * q),
            CLOTH,
            true,
            false,
          )
        }
      })
    })
    heap(2, 3, 0.27, 0.19, (x, z, i, j) => {
      b.place(x + 0.668, 0.185 + 0.02 * ((i + j) % 2), z, [0, rnd(0, 3), rnd(-0.3, 0.3)], () => {
        b.lathe(
          0,
          0,
          0,
          line(5, (t) => [-0.115 * cos(PI * t), 0.126 * sin(PI * (0.04 + 0.92 * t)) + 0.002]),
          (k) => (k % 4 < 2 ? 0x486f34 : 0x97ad58),
          23,
          16,
        )
        beam(b, V(0, 0.105, 0), V(0.02, 0.16, 0.01), 0.016, 0.016, 0x6b6a35)
      })
    })
  })
  for (const x of [-0.7, 0, 0.7]) bale(b, x, 1.09, -0.4, 0.2, 0.66)
  for (const x of [-0.35, 0.35]) bale(b, x, 1.43, -0.4, 0.195, 0.66)
  for (const x of [-0.46, 0.46]) {
    arc(
      b,
      [
        [0.86, -0.82],
        [1.1, -0.635],
        [1.3, -0.57],
        [1.5, -0.6],
        [1.61, -0.52],
        [1.65, -0.4],
        [1.61, -0.27],
        [1.46, -0.19],
        [1.26, -0.17],
        [1.05, -0.17],
        [0.89, -0.1],
      ].map(([y, z], i) => V(x + 0.03 * sin(i), y, z)),
      0.016,
      tint(rope, 0.8),
      CLOTH,
      5,
    )
    b.ball(x, 0.86, -0.825, 0.04, 0.045, 0.028, rope, CLOTH, 6)
  }
  // The cloth sags between its five bows and ends in a bound scalloped hem.
  const shape = (u, t) =>
    V(
      (u - 0.5) * 2.76,
      2.415 + 0.29 * sin(t * PI) - 0.034 * sin(PI * 4 * u) ** 2 * sin(PI * t) ** 0.5,
      2.02 * (t - 0.5),
    )
  const dye = (j) => (j % 2 ? 0xa43f2a : 0xf0d6a6)
  for (let j = 0; j < 9; j++) {
    const cloth = line(9, (t) => line(3, (u) => shape((j + u) / 9, t)))
    b.skin(cloth, (i, k) => tint(dye(j), 0.94 + 0.08 * sin(k * 0.63)), CLOTH, true, false)
    for (const f of [0, 1]) {
      const s = f ? 1 : -1
      const hem = line(2, (v) =>
        line(6, (u) =>
          shape((j + u) / 9, f).add(
            V(0, -v * (0.13 + 0.1 * sin(PI * u)), s * (0.02 + 0.05 * v + 0.02 * sin(TAU * u + j))),
          ),
        ),
      )
      b.skin(hem, (i, k) => tint(dye(j), k ? 0.97 : 0.7), CLOTH, true, false)
      arc(b, hem.at(-1), 0.011, j % 2 ? 0x7a2c1f : linen, CLOTH, 3)
    }
  }
  for (const u of [0, 1]) {
    const hem = line(1, (v) =>
      line(12, (t) =>
        shape(u, t).add(V((u - 0.5) * 0.05 * v, -v * (0.07 + 0.06 * Math.abs(sin(PI * 3 * t))), 0)),
      ),
    )
    b.skin(hem, tint(dye(0), 0.93), CLOTH, true, false)
  }
  for (const u of [0.004, 0.25, 0.5, 0.75, 0.996])
    arc(
      b,
      line(10, (t) => shape(u, t).add(V(0, -0.026, 0))),
      0.024,
      cedar,
      WOOD,
      5,
    )
  for (const s of sides) arc(b, [V(0.15 * s, 2.36, 1.1), V(0.15 * s, 2.5, 1.02)], 0.009, rope, CLOTH, 4)
  box(b, 0, 2.17, 1.1, 0.43, 0.49, 0.05, 0x762d23, WOOD, 0.016)
  for (const s of sides) box(b, 0, 2.17 + 0.235 * s, 1.106, 0.47, 0.034, 0.062, timber, WOOD, 0.01)
  sign(b, 0, 2.165, 1.128, 0.34, 0.41, 21)
  lamp(b, 0.985, 1.913, 0.93, 0.498)
  arc(b, [V(0.985, 2.17, 0.93), V(0.985, 2.4, 0.93)], 0.012)
  cask(b, -1.581, -0.018, 0.61, 0.306, 0.758)
}
// Lens-section bone. The broad side follows the given axis.
function bone(b, pts, wide, thin, axis, c, n = 8) {
  const last = pts.length - 1
  b.skin(
    pts.map((p, j) => {
      const t = pts[Math.min(last, j + 1)]
          .clone()
          .sub(pts[Math.max(0, j - 1)])
          .normalize(),
        u = axis.clone().addScaledVector(t, -axis.dot(t)).normalize(),
        v = t.clone().cross(u)
      return array(n, (i) =>
        p
          .clone()
          .addScaledVector(u, sin((i * TAU) / n) * wide[j])
          .addScaledVector(v, cos((i * TAU) / n) * thin[j]),
      )
    }),
    c,
    STONE,
  )
}
// Remains of a great horned beast, half sunk in the ground. The spine still
// carries its rib cage and pelvis, one foreleg lies stretched out in front.
function bones(b) {
  const rnd = rolling(816711)
  const chalk = 0xdcc096,
    shadow = 0x9f7753,
    pale = 0xf2dcae,
    crack = 0x3d2a20,
    up = V(0, 1, 0)
  const center = (t) =>
    V(14.1 * t - 5.629, -0.642 + 3.729 * sin(0.636 + 2.61 * t) ** 2, -0.26 - 2.8 * sin(t * 4.043 - 0.15))
  const size = (t) => mix(0.27, 0.09, t) + 0.06 * sin(PI * t)
  // Long bone with a narrow shaft between two swollen heads.
  const shaft = (a, d, r, bow = V()) => {
    const pts = line(8, (t) =>
      a
        .clone()
        .lerp(d, t)
        .addScaledVector(bow, sin(PI * t)),
    )
    const w = [0.5, 1.5, 1.62, 0.95, 0.72, 0.78, 1.2, 1.5, 0.45].map((k) => k * r)
    const side = d.clone().sub(a).cross(up).normalize()
    bone(
      b,
      pts,
      w,
      w.map((k) => k * 0.82),
      side,
      (i, j) => tint(chalk, [0.7, 0.98, 1.05, 0.94, 1, 1, 0.94, 1.04, 0.7][j]),
      9,
    )
  }
  const n = 27
  for (let i = 0; i < n; i++) {
    const t = i / n,
      p = center(t),
      q = center(t + 0.031),
      s = size(t),
      tangent = q.clone().sub(p).normalize(),
      side = tangent.clone().cross(up).normalize(),
      top = side.clone().cross(tangent)
    // Spool-shaped body, blade above, a wing on each side for the ribs.
    arc(
      b,
      [-0.03, 0.06, 0.2, 0.5, 0.8, 0.94, 1.03].map((a) => p.clone().lerp(q, a)),
      [0.6, 0.98, 1.03, 0.68, 1.02, 0.98, 0.6].map((f) => f * s),
      (j, k) => tint(chalk, [0.62, 0.92, 1.05, 0.84, 1.05, 0.92, 0.62][k]),
      STONE,
      9,
    )
    if (t < 0.86) {
      const m = p.clone().lerp(q, 0.5),
        h = s * (1.9 + 1.5 * sin(PI * Math.min(1, t * 1.5)))
      bone(
        b,
        [0.5, 0.95, 1.5, h / s, h / s + 0.17, h / s + 0.21].map((k, j) =>
          m
            .clone()
            .addScaledVector(top, s * k)
            .addScaledVector(tangent, s * 0.2 * j),
        ),
        [0.62, 0.5, 0.4, 0.5, 0.36, 0.05].map((k) => k * s),
        [0.34, 0.2, 0.13, 0.15, 0.12, 0.02].map((k) => k * s),
        tangent,
        (_, k) => tint(pale, 0.84 + 0.04 * k),
        6,
      )
      for (const f of sides)
        bone(
          b,
          [0.6, 1.2, 1.8].map((k) =>
            m
              .clone()
              .addScaledVector(side, f * s * k)
              .addScaledVector(top, s * 0.2),
          ),
          [0.42, 0.26, 0.2].map((k) => k * s),
          [0.24, 0.16, 0.05].map((k) => k * s),
          tangent,
          chalk,
          6,
        )
    }
    // Ribs spring from the wings, bow outwards and run into the soil.
    if (i > 3 && i < 17 && i % 2 === 0)
      for (const f of sides) {
        const broken = (i === 8 && f === 1) || (i === 14 && f === -1),
          span = 1.15 + 0.95 * sin(PI * ((i - 2) / 17)),
          length = broken ? 0.42 : 1
        const root = p
          .clone()
          .lerp(q, 0.5)
          .addScaledVector(side, f * s * 1.1)
        const rib = line(12, (v) => {
          const a = v * length
          return root
            .clone()
            .addScaledVector(side, f * span * sin(a * 2.5) * (1 - 0.18 * a))
            .addScaledVector(tangent, 0.42 * a * a)
            .add(V(0, 0.16 * sin(Math.min(1, a * 4) * PI) - (root.y + 0.42) * a ** 1.55, 0))
        })
        const w = line(12, (v) => (0.1 + 0.075 * sin(PI * (0.12 + 0.8 * v))) * (broken && v === 1 ? 0.6 : 1))
        bone(
          b,
          rib,
          w,
          w.map((k) => k * 0.52),
          tangent,
          (j, k) => tint(chalk, 1.03 - 0.03 * k + 0.05 * sin(k * 2.1 + i)),
          8,
        )
        if (broken) b.ball(...rib.at(-1).toArray(), 0.07, 0.05, 0.07, shadow, STONE, 6)
      }
  }
  // Pelvis: two flared plates joined under the spine.
  {
    const p = center(0.645),
      along = center(0.68).sub(p).normalize(),
      out = along.clone().cross(up).normalize()
    const at = (x, y, z) =>
      p
        .clone()
        .addScaledVector(along, x)
        .addScaledVector(out, z)
        .add(V(0, y, 0))
    for (const f of sides) {
      bone(
        b,
        [
          at(-0.62, 0.3, f * 0.72),
          at(-0.42, 0.24, f * 0.62),
          at(-0.05, 0.02, f * 0.42),
          at(0.3, -0.34, f * 0.56),
          at(0.62, -0.68, f * 0.44),
          at(0.74, -0.8, f * 0.3),
        ],
        [0.16, 0.42, 0.3, 0.24, 0.26, 0.08],
        [0.05, 0.09, 0.13, 0.17, 0.1, 0.04],
        up,
        (i, k) => tint(pale, [0.86, 1, 0.92, 0.98, 1, 0.86][k]),
        9,
      )
      b.ball(...at(0.3, -0.36, f * 0.72).toArray(), 0.14, 0.15, 0.09, crack, STONE, 8)
    }
    shaft(at(0.32, -0.36, 0.82), at(-0.7, -1.62, 1.75), 0.14, V(0.05, 0.2, 0.12))
    shaft(at(-0.75, -1.6, 1.85), at(0.75, -1.72, 2.5), 0.1)
    for (const k of [-1, 0, 1]) shaft(at(0.85, -1.68, 2.55 + 0.05 * k), at(1.5, -1.66, 2.62 + 0.24 * k), 0.05)
  }
  // Shoulder blade and the stretched foreleg with its hooked claws.
  {
    const p = center(0.13),
      at = (x, y, z) => V(p.x + x, y, p.z + z)
    bone(
      b,
      [
        at(0.35, 2.15, 0.62),
        at(0.18, 1.95, 0.8),
        at(-0.1, 1.5, 1.05),
        at(-0.3, 1.12, 1.2),
        at(-0.36, 0.98, 1.22),
      ],
      [0.12, 0.44, 0.34, 0.16, 0.12],
      [0.03, 0.05, 0.06, 0.09, 0.06],
      V(1, 0.3, 0),
      (i, k) => tint(pale, 0.86 + 0.05 * k),
      9,
    )
    shaft(at(-0.36, 0.98, 1.26), at(0.42, 0.12, 2.0), 0.14, V(0.12, 0.08, 0))
    shaft(at(0.36, 0.1, 2.06), at(-1.02, 0.06, 2.55), 0.105, V(0, 0.05, 0.1))
    for (let k = -1; k <= 2; k++) {
      const a = 2.9 - 0.3 * k,
        q = at(-1.12, 0.06, 2.58),
        r = (d, y) => q.clone().add(V(cos(a) * d, y, sin(a) * d))
      shaft(r(0.05, 0.02), r(0.42, 0.08), 0.042)
      bone(
        b,
        [r(0.42, 0.08), r(0.56, 0.12), r(0.7, 0.06), r(0.78, -0.08)],
        [0.05, 0.055, 0.035, 0.004],
        [0.04, 0.045, 0.03, 0.004],
        up,
        shadow,
        7,
      )
    }
  }
  // A long skull: domed brain case, brow shelf, narrow muzzle, deep orbits.
  b.place(-6.486, 0.516, 0.424, [-0.09, -0.884, 0.198], () => {
    const loft = [
      [-1.06, 0.02, 0.5, 0.46],
      [-1.0, 0.36, 0.78, 0.24],
      [-0.86, 0.6, 0.98, 0.08],
      [-0.45, 0.86, 1.22, 0.0],
      [0.02, 0.93, 1.27, 0.02],
      [0.3, 0.9, 1.22, 0.08],
      [0.6, 0.8, 1.02, 0.1],
      [0.92, 0.56, 0.8, 0.12],
      [1.35, 0.47, 0.7, 0.1],
      [1.8, 0.48, 0.66, 0.06],
      [2.1, 0.42, 0.56, 0.06],
      [2.25, 0.27, 0.45, 0.12],
      [2.31, 0.02, 0.3, 0.27],
    ]
    b.skin(
      loft.map(([z, w, high, low]) =>
        array(18, (i) => {
          const a = (i * TAU) / 18,
            c = cos(a)
          // Flat palate, rounded roof, slight keel along the muzzle.
          return V(
            w * Math.sign(sin(a)) * Math.abs(sin(a)) ** 0.78,
            (high + low) / 2 +
              ((high - low) / 2) * Math.sign(c) * Math.abs(c) ** (c > 0 ? 0.9 : 0.5) +
              (c > 0.9 && z > 0.5 ? 0.05 : 0),
            z,
          )
        }),
      ),
      (i, j) => tint(chalk, 0.94 + 0.06 * sin(i * 2.7 + j * 1.3) + (j > 7 ? 0.05 : 0)),
      STONE,
    )
    // The seam of the brain case and two old cracks.
    arc(
      b,
      line(8, (t) =>
        V(0.62 * (2 * t - 1), 1.235 - 0.24 * (2 * t - 1) ** 2 + 0.012, -0.28 + 0.05 * sin(t * 23)),
      ),
      0.014,
      shadow,
      STONE,
      4,
    )
    arc(
      b,
      [V(0.12, 0.775, 0.95), V(0.2, 0.735, 1.15), V(0.12, 0.735, 1.32), V(0.2, 0.7, 1.5)],
      0.013,
      crack,
      STONE,
      4,
    )
    for (const f of sides) {
      const p = (x, y, z) => V(f * x, y, z)
      b.place(f * 0.77, 0.72, 0.42, [0, f * 0.98, f * -0.08], () => {
        b.ball(0, 0, 0, 0.29, 0.27, 0.1, crack, STONE, 12)
        b.ring(0, 0, 0.05, 0.31, 0.29, 0.07, pale, STONE, 18, 6)
        arc(
          b,
          [V(-0.36, 0.1, 0.02), V(-0.2, 0.3, 0.1), V(0.04, 0.37, 0.12), V(0.3, 0.27, 0.06), V(0.4, 0.08, 0)],
          [0.05, 0.11, 0.13, 0.1, 0.05],
          chalk,
          STONE,
          7,
        )
      })
      // Cheek arch, open behind the orbit.
      bone(
        b,
        [
          p(0.45, 0.44, 1.22),
          p(0.6, 0.42, 1.02),
          p(0.86, 0.36, 0.72),
          p(1.03, 0.34, 0.3),
          p(1.02, 0.36, -0.12),
          p(0.8, 0.42, -0.46),
          p(0.62, 0.44, -0.62),
        ],
        [0.02, 0.13, 0.13, 0.1, 0.09, 0.13, 0.03],
        [0.02, 0.08, 0.08, 0.06, 0.06, 0.08, 0.02],
        up,
        chalk,
      )
      b.place(f * 0.24, 0.56, 1.98, [0.5, f * 0.5, 0], () => {
        b.ball(0, 0, 0, 0.085, 0.125, 0.05, crack, STONE, 9)
        b.ring(0, 0, 0.02, 0.1, 0.14, 0.03, pale, STONE, 12, 5)
      })
      // Tall jaw branch, hinge and long tooth row, dropped open.
      bone(
        b,
        [
          p(0.74, 0.32, -0.32),
          p(0.76, 0.02, -0.34),
          p(0.74, -0.24, -0.1),
          p(0.66, -0.3, 0.5),
          p(0.5, -0.36, 1.2),
          p(0.38, -0.42, 1.75),
          p(0.16, -0.44, 2.02),
          p(0, -0.44, 2.08),
        ],
        [0.11, 0.2, 0.25, 0.17, 0.13, 0.13, 0.14, 0.13],
        [0.09, 0.08, 0.09, 0.08, 0.08, 0.09, 0.1, 0.1],
        V(0, 0.8, 0.6),
        (i, k) => tint(chalk, 0.9 + 0.02 * k),
        9,
      )
      const full = f > 0 ? 1 : 0.74
      const horn = (t) => p(0.5 + 1.42 * t ** 0.768, 1.0 + 0.8 * t + 1.04 * t ** 4, -0.1 - 2.8 * t ** 1.268)
      const w = line(
        26,
        (t) => (0.018 + 0.29 * (1 - t * full) ** 0.8) * (sin(t * 26 * 2.1) > 0.55 && t < 0.8 ? 1.11 : 1),
      )
      arc(
        b,
        line(26, (t) => horn(t * full)),
        w,
        (i, j) => tint(0xa98a63, 1.12 - 0.62 * ((j / 26) * full) + 0.1 * sin(j * 2.1)),
        STONE,
        11,
      )
      if (f < 0) b.ball(...horn(full).toArray(), 0.1, 0.09, 0.07, pale, STONE, 7)
      b.place(f * 0.5, 1.02, -0.1, [-0.5, 0, -f * 0.7], () =>
        b.ring(0, 0, 0, 0.29, 0.29, 0.06, pale, STONE, 14, 5),
      )
      for (let j = 0; j < 8; j++) {
        const z = 0.78 + j * 0.175,
          x = mix(0.6, 0.4, j / 7) - (j === 7 ? 0.06 : 0),
          fang = j === 6
        if (j === 3 && f < 0) continue
        const h = fang ? 0.46 : rnd(0.15, 0.24)
        arc(
          b,
          [p(x, 0.18, z), p(x + 0.03, 0.02, z + 0.03), p(x + 0.015, 0.05 - h, z - 0.05)],
          [fang ? 0.09 : 0.066, fang ? 0.076 : 0.05, 0.004],
          pale,
          STONE,
          7,
        )
        if (j % 2 === 0)
          arc(
            b,
            [p(x - 0.05, -0.32, z - 0.02), p(x - 0.05, -0.2, z), p(x - 0.06, -0.08, z + 0.02)],
            [0.055, 0.042, 0.004],
            pale,
            STONE,
            6,
          )
      }
    }
  })
  // A few loose pieces rest on the soil beside the rib cage.
  for (let i = 0; i < 9; i++) {
    const x = rnd(-4.4, 6.5),
      z = rnd(0.9, 2.5)
    b.place(x, 0.02, z, [0, rnd(0, TAU), 0], () => {
      if (i % 3 === 0) {
        arc(
          b,
          [V(-0.13, 0.05, 0), V(-0.09, 0.05, 0), V(0, 0.05, 0), V(0.09, 0.05, 0), V(0.13, 0.05, 0)],
          [0.06, 0.11, 0.07, 0.11, 0.06],
          chalk,
          STONE,
          8,
        )
        bone(
          b,
          [V(0, 0.09, 0), V(0.03, 0.09, 0.14), V(0.08, 0.05, 0.28)],
          [0.06, 0.05, 0.03],
          [0.03, 0.02, 0.01],
          V(1, 0, 0),
          pale,
          6,
        )
      } else
        bone(
          b,
          line(5, (t) => V(0.75 * (t - 0.5), 0.02 + 0.09 * sin(PI * t), 0.18 * sin(PI * t))),
          [0.05, 0.06, 0.06, 0.055, 0.05, 0.02],
          [0.03, 0.035, 0.035, 0.03, 0.03, 0.012],
          up,
          chalk,
          7,
        )
    })
  }
}

const makers = { inn, statue, watch, sign: marker, torii, tent, cart, bones }
export function wayside(type, mat) {
  const batch = new Batch()
  makers[type](batch)
  const mesh = batch.mesh(new Group(), mat)
  const g = mesh.geometry
  // Every instance can be bound to the same world material, including
  // props without calligraphy. A missing UV would inherit the last draw.
  if (!g.attributes.uv)
    g.setAttribute('uv', new BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2))
  g.computeBoundingBox()
  g.computeBoundingSphere()
  return g
}
