import {
  V,
  array,
  tint,
  mix,
  clamp,
  sin,
  cos,
  TAU,
  PI,
  WOOD,
  METAL,
  GOLD,
  LIGHT,
  ROOF,
  CLOTH,
} from './geo.js'

const tar = 0x2c2224,
  oak = 0x71412c,
  cedar = 0xab683c,
  pine = 0xc08a52,
  rope = 0xc79862,
  gilt = 0xe6b155,
  cream = 0xffe6b3,
  iron = 0x3b4147
const sides = [-1, 1],
  sailcloth = 25,
  // Painted planking has no grain of its own. Wood grain runs upright here
  // and would cut across the strakes.
  planking = 23
export const strip = (n, point) => array(n + 1, (i) => point(i / n))

// One surface describes each side of the hull: u runs from the transom to
// the stem, v from the keel to the gunwale. Forward is +Z, y = 0 floats.
export function lines(trader) {
  const L = trader ? 11.2 : 7.7,
    W = trader ? 3.061 : 2.012,
    H = trader ? 2.151 : 1.602
  const sheer = (u) => H + (u < 0 ? 1.374 * -u : 1.62 * u) * u * u
  const keel = (u) => -1.13 + (u > 0 ? 0.95 * u ** 8 : 0.62 * u ** 6)
  const at = (u, v, s) => {
    const bow = Math.max(0, u),
      aft = Math.max(0, -u)
    const bilge = (1 - (1 - Math.min(1, v)) ** 2.7) ** 0.62
    const section = mix(bilge, v ** 0.86, 0.94 * bow ** 1.7)
    const plan = u > 0 ? 1 - bow ** mix(1.75, 3.5, v) : 1 - (1 - mix(0.16, 0.8, v ** 0.7)) * aft ** 2.5
    return V(
      s * W * section * plan,
      mix(keel(u), sheer(u), v),
      L * u + (1.15 * (v - 0.12) * bow ** 5 - 0.8 * (v - 0.4) * aft ** 5),
    )
  }
  // Same point pushed along the outward normal.
  const side = (u, v, s, out = 0) => {
    const p = at(u, v, s)
    if (!out) return p
    const e = 0.004,
      a = at(Math.min(1, u + e), v, s).sub(at(u - e, v, s)),
      d = at(u, v + e, s).sub(at(u, Math.max(0, v - e), s))
    return p.addScaledVector(d.cross(a).normalize(), out * s)
  }
  const deck = (u) => sheer(u) - (trader ? 0.36 : 0.52) - 0.18 * Math.abs(u) ** 3
  const level = (u, y) => (y - keel(u)) / (sheer(u) - keel(u))
  return { trader, L, W, H, sheer, keel, side, deck, level }
}

// Square timber swept in the centre plane, wider at the back than the front.
function post(b, path, half, depth, c) {
  const rows = path.map((p, j) => {
    const t = path[Math.min(path.length - 1, j + 1)]
        .clone()
        .sub(path[Math.max(0, j - 1)])
        .normalize(),
      n = V(0, -t.z, t.y),
      at = (x, k) =>
        p
          .clone()
          .addScaledVector(n, k * depth)
          .add(V(x, 0, 0))
    return [
      at(-half, -0.45),
      at(-half, 0.2),
      at(-half * 0.5, 0.55),
      at(half * 0.5, 0.55),
      at(half, 0.2),
      at(half, -0.45),
    ]
  })
  b.skin(rows, (i) => tint(c, i === 2 ? 1.15 : 1), WOOD, false)
  for (const r of [rows[0], rows.at(-1)]) {
    b.face(r[0], r[1], r[4], r[5], c, WOOD)
    b.face(r[1], r[2], r[3], r[4], c, WOOD)
  }
}
// Flat upright board in the centre plane, given as [z, y] corners.
function fin(b, pts, half, c) {
  const rows = [-half, half].map((x) => pts.map(([z, y]) => V(x, y, z)))
  b.skin(rows, tint(c, 0.8), WOOD, false)
  for (const r of rows) for (let i = 1; i < r.length - 1; i++) b.tri(r[0], r[i], r[i + 1], c, WOOD)
}

export function hull(b, form, fine) {
  const { trader, side, sheer, keel, deck, level } = form
  const n = fine ? 20 : 14
  // Stations are closer together where the planks turn in to the stem.
  const stations = strip(n, (t) => {
    const u = 2 * t - 1
    return u > 0 ? sin((u * PI) / 2) * 0.55 + u * 0.45 : u
  })
  const planks = trader
    ? [0x6a3b29, 0x9c2c18, 0xb8331b, 0xa62b17, 0xad6a3d, 0x4a2b24]
    : [0x8a5531, 0xa96c3c, 0x99602f, 0xb27644, 0x2f7480, 0x255a66]
  const seams = fine ? [0.36, 0.47, 0.58, 0.69, 0.79, 0.89, 1] : [0.36, 0.58, 0.79, 1]
  for (const s of sides) {
    b.skin(
      stations.map((u) => (fine ? [0, 0.1, 0.22, 0.365] : [0, 0.17, 0.365]).map((v) => side(u, v, s))),
      tar,
      planking,
      true,
      false,
    )
    for (let i = 0; i < seams.length - 1; i++) {
      const low = seams[i],
        high = seams[i + 1],
        c = planks[fine ? i : i * 2 + 1],
        lap = 0.062
      // Every strake stands proud of the one below it.
      b.skin(
        stations.map((u) => [side(u, low, s, lap), side(u, high, s)]),
        (k, j) => tint(c, 0.95 + 0.07 * sin(i * 2.3 + Math.floor((j + i * 3) / 6) * 1.9) - (k ? 0 : 0.06)),
        planking,
        true,
        false,
      )
      if (fine)
        b.skin(
          stations.map((u) => [side(u, low, s), side(u, low, s, lap)]),
          tint(c, 0.42),
          planking,
          true,
          false,
        )
    }
    // Rubbing wale, gilt bead under the gunwale and the flat rail on top.
    if (fine) {
      b.pipe(
        stations.map((u) => side(u, 0.685, s, 0.075)),
        0.085,
        trader ? 0x4a2b24 : 0x6d4029,
        WOOD,
        6,
      )
      b.pipe(
        stations.map((u) => side(u, 0.905, s, 0.075)),
        0.034,
        trader ? gilt : cream,
        planking,
        4,
      )
    }
    const cap = stations.map((u) => {
      const p = side(u, 1, s),
        q = side(u, 1, s, 0.1).sub(p).setY(0)
      const at = (k, y) =>
        p
          .clone()
          .addScaledVector(q, k)
          .add(V(0, y, 0))
      return [at(1.3, -0.035), at(1.3, 0.05), at(-1.9, 0.05), at(-1.9, -0.035)]
    })
    b.skin(cap, (i) => tint(trader ? 0x8d2a1a : pine, i === 1 ? 1.08 : 0.8), WOOD, false)
    // Inner planking and the sawn frames that carry it.
    b.skin(
      stations.map((u) => [side(u, 1, s, -0.06), side(u, level(u, deck(u) - 0.04), s, -0.1)]),
      0x9a673f,
      planking,
      true,
      false,
    )
    if (fine)
      for (const [i, u] of strip(12, (t) => -0.9 + 1.68 * t).entries()) {
        const low = level(u, deck(u))
        b.pipe(
          [low, (1 + low) / 2, 1.005].map((v) => side(u, v, s, -0.15)),
          [0.095, 0.078, 0.068],
          oak,
          WOOD,
          4,
        )
        if (i % 2) continue
        // Every other deck beam runs through the planking.
        const e = side(u, low - 0.02, s, 0.07)
        b.box(e.x, e.y, e.z, 0.15, 0.13, 0.15, oak, 0, WOOD)
      }
  }
  // Deck laid fore and aft with a slight camber.
  const across = fine ? 9 : 5
  b.skin(
    stations.slice(0, -1).map((u) => {
      const y = deck(u),
        w = Math.max(0.01, side(u, level(u, y), 1, -0.08).x)
      return strip(across, (t) =>
        V(w * (2 * t - 1), y + 0.07 * (1 - (2 * t - 1) ** 2), side(u, level(u, y), 1).z),
      )
    }),
    (i, j) => tint(0xb27c4a, 0.86 + 0.16 * Math.abs(sin(i * 1.9 + Math.floor((j + (i % 3) * 2) / 5) * 2.2))),
    WOOD,
    false,
    false,
  )
  // Sternpost, keel, forefoot and raked stem read as one bent timber.
  const stem = (v) => side(1, v, 1).setX(0)
  post(
    b,
    [
      ...(fine ? [0.95, 0.5, 0.18, 0] : [0.95, 0]).map((v) => side(-1, v, 1).setX(0)),
      ...[-0.86, 0, 0.5, 0.76, 0.92].map((u) => side(u, 0, 1).setX(0)),
      ...strip(fine ? 8 : 3, (t) => stem(1.1 * t)),
      stem(1.1).add(V(0, 0.3, trader ? 0.02 : -0.05)),
    ],
    0.125,
    0.36,
    trader ? 0x4a2b24 : 0x6d4029,
  )
  const head = stem(1.1).add(V(0, 0.3, 0))
  if (fine)
    if (trader)
      // Carved scroll over the stem head.
      b.pipe(
        strip(15, (t) => {
          const a = -0.5 + t * 5.6,
            r = 0.44 * (1 - 0.82 * t)
          return V(0, head.y + 0.28 + r * sin(a), head.z + 0.06 + r * cos(a))
        }),
        strip(15, (t) => 0.13 * (1 - 0.55 * t)),
        gilt,
        GOLD,
        6,
      )
    else
      b.lathe(
        0,
        head.y - 0.05,
        head.z - 0.02,
        [
          [0, 0.17],
          [0.1, 0.2],
          [0.17, 0.13],
        ],
        gilt,
        GOLD,
        9,
      )
  // Flat raked transom, planked across and edged by fashion timbers.
  const heights = strip(fine ? 9 : 3, (t) => 0.02 + 0.98 * t)
  b.skin(
    heights.map((v) => sides.map((s) => side(-1, v, s))),
    (i, j) =>
      tint(trader ? (j > 5 ? 0xb8331b : 0x6a3b29) : j > 5 ? 0x2f7480 : 0xa96c3c, 0.9 + 0.13 * (j % 2)),
    planking,
    false,
    false,
  )
  const edge = strip(fine ? 7 : 2, (t) => side(-1, 0.1 + 0.9 * t, 1))
  for (const s of sides)
    b.pipe(
      edge.map((p) => V(p.x * s, p.y, p.z - 0.03)),
      0.1,
      trader ? 0x4a2b24 : 0x6d4029,
      WOOD,
      5,
    )
  const top = side(-1, 1, 1),
    arch = (t) => V(top.x * (2 * t - 1), top.y + 0.42 * sin(PI * t), top.z - 0.02)
  b.skin(
    strip(fine ? 10 : 4, (t) => [V(top.x * (2 * t - 1), top.y - 0.02, top.z), arch(t)]),
    trader ? 0xa62b17 : 0x255a66,
    planking,
    true,
    false,
  )
  b.pipe(strip(fine ? 10 : 4, arch), 0.1, trader ? gilt : pine, trader ? GOLD : WOOD, 5)
  // Rudder hung on three pintles, its tiller reaching over the transom.
  const hinge = (y) => side(-1, clamp(level(-1, y)), 1).z - 0.26 - Math.max(0, keel(-1) - y) * 0.1
  const k = trader ? 1.32 : 0.95,
    blade = trader ? 1.5 : 1.05
  const z = (y) => hinge(y) - 0.06
  fin(
    b,
    [
      [z(blade), blade],
      [z(-0.4), -0.4],
      [z(-1.2), -1.2],
      [z(-1.2) - k * 0.95, -1.12],
      [z(-0.3) - k, -0.3],
      [z(blade * 0.4) - k * 0.8, blade * 0.4],
      [z(blade) - k * 0.24, blade],
    ],
    0.065,
    trader ? 0x8f2a19 : 0x8a5531,
  )
  const helm = V(0, sheer(-1) + 0.62, hinge(sheer(-1)) - 0.02)
  b.pipe(
    [V(0, -1.1, hinge(-1.1)), V(0, blade, hinge(blade)), helm],
    [0.085, 0.1, 0.085],
    oak,
    WOOD,
    fine ? 7 : 4,
  )
  b.pipe(
    [helm, helm.clone().add(V(0.06, 0.12, 0.8)), helm.clone().add(V(0.16, 0.08, 1.75))],
    [0.085, 0.06, 0.045],
    pine,
    WOOD,
    fine ? 7 : 4,
  )
  if (fine)
    for (const y of [-0.55, 0.25, blade - 0.2]) {
      b.box(0, y, z(y) - k * 0.33, 0.17, 0.09, k * 0.72, iron, 0, METAL)
      b.box(0, y, hinge(y) + 0.02, 0.24, 0.12, 0.24, iron, 0.02, METAL)
    }
  // Painted eye, set into the flare of the bow.
  for (const s of sides) {
    const u = trader ? 0.83 : 0.8,
      p = side(u, 0.795, s, 0.09),
      q = side(u, 0.795, s, 1.09).sub(p)
    b.place(p.x, p.y, p.z, [0, Math.atan2(q.x, q.z), 0], () =>
      b.place(0, 0, 0, [-Math.asin(clamp(q.y, -1, 1)), 0, 0], () => {
        const r = trader ? 0.36 : 0.28,
          steps = fine ? 16 : 8
        const disc = (rx, ry, d, x, c, m) =>
          b.lathe(
            x,
            0,
            0,
            [
              [d - 0.04, rx, ry],
              [d, rx, ry],
              [d + 0.02, rx * 0.8, ry * 0.8],
            ],
            c,
            m,
            steps,
            (o) => o.set(o.x, o.z, o.y),
          )
        disc(r * 1.16, r * 0.86, 0, 0, gilt, GOLD)
        disc(r, r * 0.7, 0.03, 0, 0xfff3d6, planking)
        disc(r * 0.5, r * 0.5, 0.06, r * 0.18 * s, 0x1d1b22, planking)
      }),
    )
  }
}

// Lugsail set on battens. The luff sits close to the mast, the leech takes
// the sheets, and each cloth panel fills on its own between two battens.
export function rig(b, form, fine, spec) {
  const { z, y, width, height, angle, paint, main } = spec
  const { L, side, deck, trader } = form
  const mark = trader ? cream : 0x326973,
    cane = trader ? 0xd6a45c : 0x5a3a2a
  const high = y + height,
    top = V(0, high + 0.774, z),
    foot = deck(z / L)
  const line = (p, q, r, c = oak, n = 5, m = WOOD) => b.pipe([p, q], r, c, m, n)
  const stay = (p, q, r = 0.03, drop = 0.06) =>
    b.pipe(
      strip(fine ? 3 : 1, (t) =>
        p
          .clone()
          .lerp(q, t)
          .add(V(0, -drop * sin(t * PI), 0)),
      ),
      r,
      rope,
      WOOD,
      fine ? 4 : 3,
    )
  const taper = (t) => (trader ? 0.25 : 0.19) * (1 - 0.48 * t)
  const spine = (t) => V(0, mix(foot - 0.1, top.y, t), z)
  b.pipe(strip(fine ? 6 : 1, spine), strip(fine ? 6 : 1, taper), 0x8a5535, WOOD, fine ? 10 : 6)
  if (fine) {
    b.lathe(
      0,
      foot,
      z,
      [
        [-0.1, 0.52],
        [0.13, 0.5],
        [0.17, 0.42],
        [0.22, 0.3],
        [0.34, 0.27],
      ],
      oak,
      WOOD,
      10,
    )
    for (const t of [0.13, 0.42, 0.68, 0.9]) {
      const p = spine(t),
        r = taper(t)
      b.lathe(
        p.x,
        p.y,
        p.z,
        [
          [-0.12, r],
          [-0.1, r + 0.035],
          [0.1, r + 0.035],
          [0.12, r],
        ],
        rope,
        CLOTH,
        10,
      )
    }
  }
  b.lathe(
    0,
    top.y - 0.06,
    z,
    [
      [0, 0.12],
      [0.07, 0.21],
      [0.14, 0.19],
      [0.24, 0.09],
      [0.36, 0.02],
    ],
    gilt,
    GOLD,
    fine ? 9 : 5,
  )
  const bands = main ? 8 : 6,
    normal = V(cos(angle), 0, sin(angle))
  const cloth = (u, t, lift = 0, draw = 0.03) => {
    const v = t * bands - Math.min(bands - 1, Math.floor(t * bands + 1e-6))
    const puff = sin(PI * clamp(v))
    // The free edges draw in slightly between the ends of the battens.
    u = 0.5 + (u - 0.5) * (1 - draw * puff)
    const span = width * (0.943 + 0.145 * sin(PI * t) - 0.266 * t ** 5)
    const reach = span * (u - 0.213) - t * t * width * 0.237
    const c = clamp(u)
    const billow = 0.95 * sin(PI * c ** 0.85) * sin(PI * mix(0.12, 0.92, t)) + 0.17 * puff * sin(PI * c)
    return V(
      sin(angle) * reach,
      y + height * t + width * u * (0.057 + 0.117 * t) - 0.103 * sin(c * PI),
      z - cos(angle) * reach,
    ).addScaledVector(normal, billow + lift)
  }
  for (let i = 0; i < bands; i++)
    b.skin(
      strip(fine ? 4 : 2, (v) =>
        strip(fine ? (main ? 12 : 9) : 6, (u) => cloth(u, (i + mix(0, 0.9999, v)) / bands)),
      ),
      (j, k) =>
        tint(
          paint,
          [0.98, 0.93, 1.02, 0.95][(i * 3) % 4] + 0.03 * sin(j * 0.91) - (fine && k % 4 === 0 ? 0.1 : 0),
        ),
      sailcloth,
      true,
      false,
    )
  for (let i = 0; i <= bands; i++) {
    const end = i === 0 || i === bands,
      count = fine ? 10 : 6
    b.pipe(
      strip(count, (u) =>
        cloth(
          mix(end ? -0.045 : -0.02, end ? 1.045 : 1.035, u),
          Math.min(i / bands, 0.99999),
          fine ? 0.03 : 0.05,
        ),
      ),
      strip(count, (u) => (end ? 0.125 - 0.05 * Math.abs(2 * u - 1) ** 3 : fine ? 0.052 : 0.07)),
      end ? 0x8a5535 : cane,
      sailcloth,
      end && fine ? 6 : fine ? 4 : 3,
    )
  }
  if (fine) {
    for (const u of [0.002, 0.998])
      b.pipe(
        strip(bands * 2, (t) => cloth(u, Math.min(t, 0.99999), 0.01)),
        0.035,
        rope,
        sailcloth,
        3,
      )
    for (const u of main ? [0.26, 0.5, 0.75] : [0.36, 0.7])
      for (const lift of [-0.018, 0.018])
        b.skin(
          strip(bands * 4, (t) => sides.map((s) => cloth(u + 0.0022 * s, Math.min(t, 0.99999), lift))),
          tint(paint, 0.74),
          sailcloth,
          true,
          false,
        )
    // Rope parrels hold every batten to the mast.
    for (let i = 1; i < bands; i++) {
      const p = cloth(0.213, i / bands),
        r = taper((p.y - foot) / (top.y - foot)) + 0.05
      if (main) b.place(0, p.y, z, [PI / 2, 0, 0], () => b.ring(0, 0, 0, r, r, 0.03, rope, WOOD, 8, 3))
      line(V(normal.x * r, p.y, z + normal.z * r), p, 0.03, rope, 3)
    }
    if (!main || !trader) {
      // One panel has been mended.
      const patch = (u, v) => cloth(mix(0.66, 0.79, u), mix(0.17, 0.225, v), 0.035)
      for (const side of [0, -0.07])
        b.skin(
          strip(3, (v) => strip(3, (u) => patch(u, v).addScaledVector(normal, side))),
          tint(paint, 0.74),
          sailcloth,
          true,
          false,
        )
    }
  }
  if (main)
    // The fleet's woven sun, broken by three bands of waves.
    for (const s of sides) {
      const gap = fine ? 0.045 : 0.13
      const on = (u, v) => cloth(u, v, s > 0 ? gap : -gap, 0)
      const count = fine ? 36 : 24
      b.skin(
        strip(count, (t) =>
          [0.8, 1].map((k) => on(0.51 + k * 0.226 * cos(t * TAU), 0.536 + k * 0.142 * sin(t * TAU))),
        ),
        mark,
        sailcloth,
        true,
        false,
      )
      for (let i = -1; i <= 1; i++)
        b.skin(
          strip(fine ? 16 : 10, (t) => {
            const w = (0.0095 + 0.0045 * sin(PI * t)) * (fine ? 1 : 1.2)
            return [-w, w].map((d) => on(0.373 + 0.274 * t, 0.537 + 0.05 * i + 0.012 * sin(3 * TAU * t) + d))
          }),
          mark,
          sailcloth,
          true,
          false,
        )
    }
  // Standing rigging is set up hard on the rail abaft the mast.
  const mastU = z / L,
    crown = V(0, high - 0.2, z)
  for (const s of sides) {
    const feet = (fine ? [0.05, 0.115, 0.18] : [0.12]).map((d) =>
      side(clamp(mastU - d, -0.9, 0.8), 0.97, s, 0.1),
    )
    for (const p of feet) {
      stay(crown, p.clone().add(V(0, 0.4, 0)), 0.034, 0.02)
      if (!fine) continue
      for (const dy of [0.12, 0.38]) b.ball(p.x, p.y + dy, p.z, 0.06, 0.09, 0.09, tar, WOOD, 6)
      line(p, p.clone().add(V(0, 0.4, 0)), 0.02, rope, 3)
    }
    if (fine && trader && main)
      for (let i = 1; i < 11; i++) {
        const q = feet.map((p) =>
          p
            .clone()
            .add(V(0, 0.4, 0))
            .lerp(crown, i * 0.055),
        )
        b.pipe(q, 0.018, rope, WOOD, 3)
      }
  }
  // Sheetlets gather from the batten ends into one block and one sheet.
  const cleat = side(clamp((z - width * 0.86) / L, -0.93, 0.85), 1, angle < 0 ? -1 : 1, -0.2)
  const block = cloth(1.03, 0.16).lerp(cleat, 0.52)
  for (let i = 0; i < (fine ? 6 : 1); i++) stay(cloth(1.03, i / bands), block, 0.02, 0.02)
  stay(block, cleat, 0.036, 0.05)
  if (fine) {
    b.ball(block.x, block.y, block.z, 0.09, 0.17, 0.09, oak, WOOD, 7)
    stay(cloth(0.36, 0.99999), top.clone().add(V(0, -0.1, 0)), 0.04, 0)
  }
  b.skin(
    strip(fine ? 16 : 10, (t) =>
      strip(1, (u) =>
        V(
          0.24 * sin(9 * t),
          top.y - 0.154 - u * 0.871 * (1 - 0.761 * t) + 0.131 * sin(t * 6.71),
          z - 3.784 * t,
        ),
      ),
    ),
    (i, j) => (j === 4 || j === 5 ? cream : trader ? 0x158782 : 0xdb3e18),
    sailcloth,
    true,
    false,
  )
  return top
}

export function lantern(b, p, k, drop = 0.4) {
  const y = p.y - drop * k - 0.4 * k
  b.pipe([p, V(p.x, y + 0.38 * k, p.z)], 0.02, tar, WOOD, 4)
  b.lathe(
    p.x,
    y,
    p.z,
    [
      [-0.34 * k, 0.15 * k],
      [-0.26 * k, 0.235 * k],
      [-0.1 * k, 0.285 * k],
      [0.1 * k, 0.285 * k],
      [0.26 * k, 0.235 * k],
      [0.34 * k, 0.15 * k],
    ],
    (i, j) => tint(0xf77a32, j % 2 ? 1 : 0.86),
    LIGHT,
    8,
  )
  for (const s of sides)
    b.lathe(
      p.x,
      y + 0.36 * k * s,
      p.z,
      [
        [-0.04 * k, 0.17 * k],
        [0.04 * k, 0.17 * k],
      ],
      tar,
      WOOD,
      7,
    )
  b.pipe([V(p.x, y - 0.4 * k, p.z), V(p.x, y - 0.75 * k, p.z)], [0.02, 0.05], 0xb42d18, CLOTH, 5)
}

// Hands are given in the sailor's own frame, two metres of deck around him.
function sailor(b, x, y, z, turn, tunic, hands) {
  b.place(x, y, z, turn, () => {
    const skin = 0xc98f63
    for (const s of sides) {
      b.pipe(
        [V(0.1 * s, 0.78, 0), V(0.14 * s, 0.42, 0.05), V(0.15 * s, 0.06, -0.02)],
        [0.13, 0.12, 0.08],
        0x34424a,
        CLOTH,
        7,
      )
      b.ball(0.15 * s, 0.05, 0.05, 0.07, 0.05, 0.13, tar, CLOTH, 5)
      const h = hands[s > 0 ? 1 : 0]
      const shoulder = V(0.2 * s, 1.25, 0),
        elbow = shoulder
          .clone()
          .lerp(h, 0.5)
          .add(V(0.09 * s, -0.12, -0.03))
      b.pipe([shoulder, elbow, elbow.clone().lerp(h, 0.55)], [0.1, 0.1, 0.095], tunic, CLOTH, 7)
      b.pipe([elbow, h], [0.05, 0.042], skin, 22, 6)
      b.ball(h.x, h.y, h.z, 0.055, 0.055, 0.055, skin, 22, 5)
    }
    b.lathe(
      0,
      0.62,
      0,
      [
        [0, 0.24, 0.17],
        [0.18, 0.2, 0.145],
        [0.24, 0.205, 0.15],
        [0.3, 0.2, 0.145],
        [0.56, 0.235, 0.155],
        [0.7, 0.17, 0.12],
        [0.76, 0.07, 0.07],
      ],
      (i, j) => (j === 1 || j === 2 ? cream : tunic),
      CLOTH,
      9,
    )
    b.ball(0, 1.53, 0.02, 0.125, 0.155, 0.14, skin, 22, 8)
    b.lathe(
      0,
      1.6,
      0,
      [
        [-0.02, 0.13],
        [-0.03, 0.36],
        [0.0, 0.37],
        [0.13, 0.17],
        [0.21, 0.02],
      ],
      0xd3ab68,
      CLOTH,
      11,
    )
  })
}
function drum(b, x, y, z, r, h, c = cedar) {
  const bow = (t) => r * (0.86 + 0.16 * sin(PI * t))
  b.lathe(
    x,
    y,
    z,
    strip(4, (t) => [h * t, bow(t)]),
    (i) => tint(c, [1, 0.85, 0.94][i % 3]),
    WOOD,
    11,
  )
  for (const t of [0.2, 0.8])
    b.pipe([V(x, y + h * t - 0.035, z), V(x, y + h * t + 0.035, z)], bow(t) + 0.014, iron, METAL, 11)
}
function chest(b, x, y, z, w, h, d, turn = 0, c = cedar) {
  b.place(x, y, z, turn, () => {
    b.box(0, h * 0.42, 0, w * 0.96, h * 0.8, d * 0.96, tint(c, 0.7), 0, WOOD)
    for (let i = 0; i < 3; i++) {
      const at = ((i + 0.5) * h) / 3
      for (const s of sides) {
        b.box(0, at, (s * d) / 2, w, h * 0.3, 0.05, tint(c, 0.92 + 0.08 * i), 0, WOOD)
        b.box((s * w) / 2, at, 0, 0.05, h * 0.3, d, tint(c, 1.02 - 0.06 * i), 0, WOOD)
      }
    }
    for (const s of sides)
      for (const q of sides)
        b.box(s * w * 0.42, h * 0.5, q * (d / 2 + 0.035), 0.1, h * 1.02, 0.04, oak, 0, WOOD)
  })
}
function coil(b, x, y, z, r) {
  for (let j = 0; j < 3; j++)
    b.place(x, y + 0.05 + 0.085 * j, z, [PI / 2, 0, j], () =>
      b.ring(0, 0, 0, r - 0.02 * j, r - 0.02 * j, 0.048, tint(rope, 0.85 + 0.1 * j), CLOTH, 12, 4),
    )
}
// Flattened spindle with a forked tail, head at +Y.
function fish(b, x, y, z, turn, k, c) {
  b.place(
    x,
    y,
    z,
    turn,
    () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-0.24, 0.012, 0.022],
          [-0.1, 0.034, 0.062],
          [0.06, 0.05, 0.09],
          [0.17, 0.042, 0.07],
          [0.25, 0.008, 0.016],
        ],
        (i, j) => tint(c, (i === 0 || i === 5 ? 1.35 : 0.95) - (j === 3 ? 0.12 : 0)),
        planking,
        7,
      )
      for (const s of sides)
        b.tri(V(0, -0.21, 0), V(0, -0.35, 0.1 * s), V(0, -0.29, 0.01 * s), tint(c, 0.8), planking)
    },
    k,
  )
}

// Everything that makes the smaller boat a fishing boat.
export function fishing(b, form, fine) {
  const { L, W, side, deck, sheer } = form
  const line = (p, q, r, c = oak, n = 5, m = WOOD) => b.pipe([p, q], r, c, m, n)
  // Barrel shelter of split cane lashed over bent hoops.
  const z0 = -L * 0.66,
    z1 = -L * 0.27,
    w = W * 0.74,
    base = deck(-0.46)
  const vault = (t, z, r = 0) => {
    const a = PI * t
    return V(
      -(w + r) * Math.sign(cos(a)) * Math.abs(cos(a)) ** 0.72,
      base + 0.1 + (1.86 + r) * sin(a) ** 0.8,
      z,
    )
  }
  const mats = fine ? 3 : 1
  for (let m = 0; m < mats; m++) {
    const from = mix(z0, z1, m / mats) - (m ? 0.14 : 0),
      to = mix(z0, z1, (m + 1) / mats),
      r = m % 2 ? 0.05 : 0
    b.skin(
      strip(fine ? 2 : 1, (k) => strip(fine ? 24 : 8, (t) => vault(t, mix(from, to, k), r))),
      (i) => tint(0xcda566, (i % 2 ? 1.04 : 0.84) - (m % 2 ? 0.05 : 0)),
      CLOTH,
      true,
      false,
    )
  }
  for (const k of fine ? [0, 0.33, 0.66, 1] : [0, 1])
    b.pipe(
      strip(fine ? 16 : 6, (t) => vault(t, mix(z0, z1, k), 0.07)),
      0.052,
      0x6d4029,
      WOOD,
      fine ? 6 : 3,
    )
  const rim = strip(8, (t) => vault(t, z0 + 0.04, -0.03)), foot = V(0, base + 0.2, z0 + 0.04)
  for (let i = 0; i < 8; i++) b.tri(foot, rim[i], rim[i + 1], 0x7f5a35, CLOTH)
  // Lift nets dry from a boom on each side.
  for (const s of sides) {
    const a = side(-0.1, 1, s, -0.05),
      d = a.clone().add(V(3.35 * s, 2.75, 1.0))
    line(a.clone().add(V(-0.2 * s, -0.25, -0.05)), d, fine ? [0.085, 0.05] : 0.07, pine, fine ? 7 : 4)
    line(d, V(0, sheer(0) + 8.2, 2.637), 0.022, rope, 3)
    if (!fine) continue
    const net = (p, q) =>
      a
        .clone()
        .lerp(d, 0.06 + 0.9 * p)
        .add(
          V(
            0.12 * sin(q * 5 + p * 7),
            -q * (0.35 + 1.95 * sin(PI * (0.16 + 0.76 * p))),
            0.22 * sin(p * 9) * q - 0.35 * q * q,
          ),
        )
    for (let i = -5; i < 12; i++)
      for (const dir of sides) {
        const pts = strip(5, (t) => {
          const p = dir > 0 ? i / 11 + t * 0.5 : (11 - i) / 11 - t * 0.5
          return p >= -0.001 && p <= 1.001 ? net(clamp(p), t) : null
        }).filter(Boolean)
        if (pts.length > 1) b.pipe(pts, 0.012, 0x9d8458, WOOD, 3)
      }
    b.pipe(
      strip(12, (t) => net(t, 1)),
      0.03,
      rope,
      WOOD,
      4,
    )
    b.pipe(
      strip(8, (t) => net(t, 0)),
      0.024,
      rope,
      WOOD,
      4,
    )
    for (let i = 0; i < 7; i++) {
      const p = net((i + 0.5) / 7, 1)
      b.ball(p.x, p.y, p.z, 0.095, 0.075, 0.075, i % 2 ? 0xd8542a : cream, planking, 7)
    }
  }
  if (!fine) return
  b.box(0, base + 0.09, (z0 + z1) / 2, w * 1.5, 0.05, z1 - z0 - 0.3, 0xb99a5c, 0, CLOTH)
  lantern(b, vault(0.5, z1 - 0.1, -0.06), 0.8, 0.1)
  // Shallow crates of the morning's catch, a creel and a tub.
  const silver = [0xa9b8bd, 0x7f9aa6, 0xc4a58a]
  for (const [x, z, turn] of [
    [-0.72, 0.95, 0.1],
    [0.66, 1.15, -0.12],
    [-0.6, 3.7, 0.2],
  ]) {
    const y = deck(z / L) + 0.05
    chest(b, x, y, z, 0.92, 0.34, 0.7, turn, pine)
    b.place(x, y + 0.36, z, turn, () => {
      for (let i = 0; i < 7; i++)
        fish(
          b,
          (i - 3) * 0.12,
          0.02 + 0.02 * (i % 2),
          0.02 * sin(i * 5),
          [PI / 2, 0.5 + 0.3 * sin(i), (i % 2) * PI + 0.2 * sin(i * 3)],
          1.05,
          silver[i % 3],
        )
    })
  }
  for (const [x, z, r] of [
    [0.62, 3.75, 0.36],
    [0.95, 0.1, 0.3],
  ]) {
    const y = deck(z / L) + 0.04
    b.lathe(
      x,
      y,
      z,
      [
        [0, r * 0.72],
        [0.12, r * 0.95],
        [0.26, r * 1.04],
        [0.4, r * 0.9],
        [0.47, r * 0.78],
        [0.5, r * 0.86],
        [0.45, r * 0.7],
      ],
      (i, j) => tint(0xb98a4c, 0.8 + 0.22 * ((i + j) % 2) - (j > 5 ? 0.4 : 0)),
      CLOTH,
      14,
    )
    for (let i = 0; i < 4; i++)
      fish(
        b,
        x + 0.12 * sin(i * 1.7),
        y + 0.5,
        z + 0.12 * cos(i * 1.7),
        [0.35 * sin(i * 2), i, 0.4 * cos(i * 2)],
        0.95,
        silver[i % 3],
      )
  }
  coil(b, 0.1, deck(0.62) + 0.06, L * 0.62, 0.34)
  // Split fish hang from a line between the mast and the shelter.
  const high = V(0.0, base + 2.05, z1 + 0.05),
    low = V(0, base + 2.35, 2.4)
  b.pipe(
    strip(6, (t) =>
      high
        .clone()
        .lerp(low, t)
        .add(V(0, -0.16 * sin(PI * t), 0)),
    ),
    0.02,
    rope,
    WOOD,
    4,
  )
  for (let i = 1; i < 8; i++) {
    const p = high
      .clone()
      .lerp(low, i / 8.4)
      .add(V(0, -0.16 * sin((PI * i) / 8.4) - 0.27, 0))
    fish(b, p.x, p.y, p.z, [PI, i * 0.4 + 1.2, 0.05 * sin(i * 4)], 1.05, i % 2 ? 0xc78a5e : 0xb9a58c)
  }
  sailor(b, 0.5, deck(-0.8) + 0.05, -L * 0.83, PI + 0.35, 0x2f7480, [
    V(-0.05, 1.05, 0.42),
    V(0.3, 1.02, 0.38),
  ])
  sailor(b, 1.0, deck(0.26) + 0.05, L * 0.27, 1.9, 0xa8482b, [V(-0.12, 1.0, 0.42), V(0.12, 1.1, 0.46)])
}

// The larger ship carries a tiled stern cabin, a full rail and sorted cargo.
export function trading(b, form, fine) {
  const { L, W, side, deck } = form
  const line = (p, q, r, c = oak, n = 5, m = WOOD) => b.pipe([p, q], r, c, m, n)
  const stern = -L * 0.525,
    base = deck(-0.525) - 0.1,
    w = W * 0.78,
    d = 2.057,
    h = base + 2.3
  b.box(0, base + 1.12, stern, w * 2, 2.24, d * 2, 0x53302a, 0, WOOD)
  for (const s of sides) {
    b.box(s * w, base + 1.42, stern, 0.1, 0.9, d * 1.86, 0xffcf7e, 0, LIGHT)
    b.box(s * w, base + 0.5, stern, 0.16, 0.86, d * 1.96, 0xa62b17, 0, planking)
    b.box(0, base + 1.42, stern + s * d, w * 1.3, 0.9, 0.1, 0xffcf7e, 0, LIGHT)
    b.box(0, base + 0.5, stern + s * d, w * 1.9, 0.86, 0.14, 0xa62b17, 0, planking)
    if (fine) {
      // Latticed windows between turned posts.
      for (let i = -6; i <= 6; i++)
        b.box(
          s * (w + 0.06),
          base + 1.42,
          stern + (i * d * 1.86) / 13,
          0.05,
          0.92,
          i % 4 ? 0.04 : 0.12,
          0x53302a,
          0,
          WOOD,
        )
      for (const y of [0.96, 1.27, 1.57, 1.9])
        b.box(
          s * (w + 0.065),
          base + y,
          stern,
          0.07,
          y === 0.96 || y === 1.9 ? 0.1 : 0.035,
          d * 1.98,
          0x53302a,
          0,
          WOOD,
        )
      for (let i = -4; i <= 4; i++)
        b.box(
          (i * w * 1.3) / 8,
          base + 1.42,
          stern + s * (d + 0.055),
          i % 4 ? 0.035 : 0.12,
          0.92,
          0.05,
          0x53302a,
          0,
          WOOD,
        )
      for (const y of [0.96, 1.42, 1.9])
        b.box(
          0,
          base + y,
          stern + s * (d + 0.06),
          w * 1.95,
          y === 1.42 ? 0.035 : 0.1,
          0.07,
          0x53302a,
          0,
          WOOD,
        )
      for (const q of sides)
        b.pipe(
          [V(s * w, base - 0.05, stern + q * d), V(s * w, base + 2.36, stern + q * d)],
          0.115,
          0x8f2a19,
          WOOD,
          8,
        )
    }
    // Swept eaves with cover tiles, gilt barge boards and hanging lanterns.
    const roof = (t, u, r = 0) =>
      V(
        s * (1 - t) * (w + 0.52),
        h + 0.06 + 0.92 * t ** 1.5 + 0.4 * Math.abs(u * 2 - 1) ** 5 * (1 - 0.45 * t) + r,
        stern + (d + 0.5) * (u * 2 - 1),
      )
    b.skin(
      strip(fine ? 6 : 3, (t) => strip(fine ? 14 : 6, (u) => roof(t, u))),
      (i, j) => tint(0x22585a, 0.86 + 0.05 * j),
      ROOF,
      true,
      false,
    )
    b.skin(
      strip(1, (t) => strip(fine ? 14 : 4, (u) => roof(0.02 + 0.55 * t, u, -0.12))),
      0x53302a,
      WOOD,
      true,
      false,
    )
    b.pipe(
      strip(fine ? 14 : 6, (u) => roof(0, u, -0.05)),
      0.085,
      0x8f2a19,
      WOOD,
      fine ? 5 : 3,
    )
    if (fine)
      for (let i = 0; i <= 11; i++)
        b.pipe(
          strip(3, (t) => roof(t * 0.98, 0.04 + (0.92 * i) / 11, 0.03)),
          0.075,
          tint(0x2b6e6e, 0.94 + 0.1 * (i % 2)),
          ROOF,
          4,
        )
    // Boarded gable between the wall head and the slope.
    for (const u of [0.1, 0.9])
      b.skin(
        strip(3, (t) => [roof(mix(0.17, 1, t), u, -0.06), roof(mix(0.17, 1, t), u).setY(h - 0.12)]),
        0x8f2a19,
        planking,
        true,
        false,
      )
    for (const u of [0, 1]) {
      b.pipe(
        strip(fine ? 6 : 2, (t) => roof(t, u, 0.03)),
        0.085,
        gilt,
        GOLD,
        fine ? 6 : 3,
      )
      if (fine) lantern(b, roof(0.06, u, -0.08), 0.95, 0.15)
    }
  }
  b.pipe(
    strip(fine ? 14 : 4, (u) =>
      V(0, h + 1.04 + 0.4 * Math.abs(u * 2 - 1) ** 5 * 0.55, stern + (d + 0.56) * (u * 2 - 1)),
    ),
    0.14,
    0x1b4648,
    ROOF,
    fine ? 7 : 4,
  )
  if (fine)
    for (const s of sides)
      b.pipe(
        strip(6, (t) =>
          V(0, h + 1.2 + 0.36 * t + 0.12 * sin(t * 4), stern + s * (d + 0.6 - 0.1 * sin(t * 3.4))),
        ),
        strip(6, (t) => 0.13 * (1 - t) + 0.015),
        gilt,
        GOLD,
        6,
      )
  // Rail on turned balusters, interrupted by the entry port amidships.
  for (const s of sides) {
    const us = strip(fine ? 16 : 9, (t) => -0.96 + 1.78 * t)
    const at = (u, y) => side(u, 1, s, -0.04).add(V(0, y, 0))
    us.forEach((u, i) => {
      if (!fine) return line(at(u, 0), at(u, 0.74), 0.06, 0x8f2a19, 3)
      if (i % 4)
        return b.pipe(
          [0.03, 0.24, 0.7].map((y) => at(u, y)),
          [0.045, 0.074, 0.04],
          0xc79255,
          WOOD,
          5,
        )
      const p = at(u, 0)
      b.lathe(
        p.x,
        p.y,
        p.z,
        [
          [0, 0.08],
          [0.88, 0.08],
          [0.92, 0.12],
          [1.02, 0.1],
          [1.12, 0.015],
        ],
        (_, j) => (j > 1 ? gilt : 0x8f2a19),
        WOOD,
        7,
      )
    })
    b.pipe(
      us.map((u) => at(u, 0.72)),
      0.07,
      0x8f2a19,
      WOOD,
      fine ? 5 : 3,
    )
    if (!fine) continue
    // Straw fenders hang along the wale.
    for (const u of [-0.66, -0.16, 0.34]) {
      const p = side(u, 0.76, s, 0.26),
        q = side(u, 1, s, 0.16)
      line(q, p.clone().add(V(0, 0.36, 0)), 0.024, rope, 4)
      b.lathe(
        p.x,
        p.y - 0.36,
        p.z,
        strip(5, (t) => [0.72 * t, 0.17 * sin(PI * mix(0.14, 0.86, t)) ** 0.6]),
        (_, j) => tint(rope, j % 2 ? 0.66 : 1),
        CLOTH,
        7,
      )
    }
  }
  if (!fine) return
  // Cargo waist: chests under a net, wine jars, tea bales and rolled silk.
  const z = (u) => L * u,
    floor = (u) => deck(u) + 0.05
  chest(b, -1.05, floor(-0.1), z(-0.12), 1.15, 0.8, 1.05, 0.03)
  chest(b, 0.2, floor(-0.1), z(-0.13), 1.1, 0.72, 1.0, -0.05, pine)
  chest(b, -0.6, floor(-0.1) + 0.82, z(-0.125), 1.0, 0.62, 0.9, 0.12, 0x9b5a35)
  const mound = (a, k) =>
    V(
      -0.5 + 1.5 * sin(a) * k,
      floor(-0.12) + 1.6 - 1.55 * k ** 1.6 * (0.94 + 0.06 * sin(a * 3)),
      z(-0.125) + 0.98 * cos(a) * k,
    )
  for (let i = 0; i < 12; i++)
    b.pipe(
      strip(4, (t) => mound((i * TAU) / 12, 0.08 + 0.92 * t)),
      0.022,
      rope,
      WOOD,
      3,
    )
  for (const k of [0.45, 0.7, 0.9])
    b.pipe(
      strip(18, (t) => mound(t * TAU, k)),
      0.022,
      rope,
      WOOD,
      3,
    )
  for (let i = 0; i < 4; i++) {
    const x = 1.65 - 0.05 * (i % 2),
      p = 0.03 - i * 0.052
    b.lathe(
      x - (i % 2) * 0.5,
      floor(p),
      z(p),
      [
        [0, 0.17],
        [0.2, 0.28],
        [0.42, 0.29],
        [0.6, 0.19],
        [0.68, 0.13],
        [0.74, 0.17],
        [0.82, 0.11],
      ],
      (_, j) => (j > 5 ? 0xb42d18 : tint([0x6e4630, 0x47605a, 0x8a5a34][i % 3], j > 2 ? 1.12 : 0.95)),
      14,
      8,
    )
  }
  for (const [u, x, y] of [
    [0.34, -0.95, 0],
    [0.34, 0.25, 0],
    [0.4, -0.35, 0],
    [0.345, -0.35, 0.52],
  ])
    b.place(x, floor(u) + 0.29 + y, z(u), [0, 0.06 * sin(u * 90 + x), PI / 2], () =>
      b.lathe(
        0,
        0,
        0,
        [
          [-0.52, 0.2],
          [-0.44, 0.3],
          [-0.21, 0.3],
          [-0.17, 0.325],
          [-0.13, 0.3],
          [0.13, 0.3],
          [0.17, 0.325],
          [0.21, 0.3],
          [0.44, 0.3],
          [0.52, 0.2],
        ],
        (i, j) => (j === 3 || j === 6 ? 0x8a6236 : tint(0xd8b56c, 0.9 + 0.12 * sin(i * 2.6))),
        CLOTH,
        9,
      ),
    )
  // Silk rolls on a rack, each closed with a contrasting band.
  for (let i = 0; i < 6; i++) {
    const c = [0x2f6f86, 0xc4452e, 0xd9a441, 0x6b4a7f, 0x3f8060, 0xc96f7f][i],
      u = 0.27
    b.place(
      1.5 + 0.13 * (i % 2 ? 1 : -1),
      floor(u) + 0.2 + 0.24 * Math.floor(i / 2),
      z(u),
      [PI / 2, 0, 0],
      () => {
        b.lathe(
          0,
          0,
          0,
          [
            [-0.62, 0.05],
            [-0.6, 0.125],
            [0.6, 0.125],
            [0.62, 0.05],
          ],
          c,
          CLOTH,
          9,
        )
        b.pipe([V(0, -0.06, 0), V(0, 0.06, 0)], 0.135, cream, CLOTH, 9)
      },
    )
  }
  for (const s of sides) b.box(1.5 + 0.32 * s, floor(0.27) + 0.42, z(0.27), 0.07, 0.86, 0.5, oak, 0, WOOD)
  drum(b, -1.7, floor(0.2), z(0.2), 0.38, 0.92)
  drum(b, -1.55, floor(0.27), z(0.275), 0.38, 0.92)
  coil(b, -0.1, floor(0.74), z(0.75), 0.42)
  // Bower anchor lashed at the bow.
  b.place(side(0.7, 0.86, 1, 0.34).x, side(0.7, 0.86, 1).y - 0.1, z(0.705), [0, 0.5, 0], () => {
    line(V(0, 0.85, 0), V(0, -0.75, 0), 0.06, iron, 7, METAL)
    for (const f of sides) {
      b.pipe(
        [V(0, -0.72, 0), V(0, -0.66, 0.3 * f), V(0, -0.38, 0.56 * f)],
        [0.07, 0.06, 0.02],
        iron,
        METAL,
        6,
      )
      b.pipe([V(0, 0.55, 0), V(0.0, 0.56, 0.42 * f)], [0.06, 0.04], oak, WOOD, 6)
    }
    b.ring(0, 0.98, 0, 0.13, 0.13, 0.03, iron, METAL, 12, 4)
  })
  sailor(b, 0.62, deck(-0.86) + 0.05, z(-0.875), PI + 0.4, 0x34506a, [
    V(-0.1, 1.05, 0.44),
    V(0.26, 1.02, 0.4),
  ])
  sailor(b, 1.7, floor(-0.3), z(-0.29), -0.9, 0x9d3b2a, [V(-0.3, 0.78, 0.12), V(0.34, 1.05, 0.28)])
}
