import { V, array, tint, mix, clamp, sin, cos, abs, max, min, TAU, CLIFF, LEAF } from './geo.js'
import { hash } from './relief.js'
import { spray, tone } from './trees.js'

// Bedrock of the provinces, in a unit frame: ground at 0, summit at 1, roots
// down to -1.6 for steep slopes, about one unit in radius. The summit stays
// level around the axis, where a lighthouse or palms may stand.
const chip = 26
const upTo = (n) => array(n, (i) => i)
const polar = (a, r, y) => V(r * sin(a), y, r * cos(a))

// Flat facet with its own colour at each corner.
function facet(b, points, colors, mat) {
  const k = b.p.length / 3
  const n = V().subVectors(points[1], points[0]).cross(V().subVectors(points[2], points[0])).normalize()
  points.forEach((p, i) => b.add(p, n, Array.isArray(colors) ? colors[i] : colors, mat))
  for (let i = 2; i < points.length; i++) b.idx.push(k, k + i - 1, k + i)
}
// Stack of rings, closed by a slightly domed top. The colour may differ on it.
function stack(b, rings, color, mat, smooth = false, crown = 0) {
  const n = rings[0].length,
    top = rings.length - 1
  if (smooth) b.skin(rings, color, mat)
  else
    for (let j = 0; j < top; j++)
      for (const i of upTo(n)) {
        const k = (i + 1) % n
        facet(
          b,
          [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]],
          [color(i, j), color(k, j), color(k, j + 1), color(i, j + 1)],
          mat,
        )
      }
  if (!crown) {
    facet(b, rings[top], rings[top].map((_, i) => color(i, top, true)), mat)
    return
  }
  const c = V()
  for (const p of rings[top]) c.add(p)
  c.multiplyScalar(1 / n)
  c.y += crown
  for (const i of upTo(n)) {
    const k = (i + 1) % n
    facet(b, [rings[top][i], rings[top][k], c], [color(i, top, true), color(k, top, true), color(i, top, true)], mat)
  }
}

// From afar, a few wide cards leaning on the brow stand for its thicket.
function thatch(b, x, y, z, reach, rise, tones, count) {
  const mass = { p: V(x, y - rise * 0.5, z), r: reach, flat: rise / reach, out: V() }
  for (let k = 0; k < count; k++) {
    const a = ((k + 0.4) * TAU) / count,
      p = polar(a, reach * 0.8, y).add(V(x, 0, z)),
      side = V(cos(a), 0, -sin(a)).multiplyScalar(reach / rise)
    spray(b, p, V(-0.45 * sin(a), 1, -0.45 * cos(a)), side, rise, mass, tones, -0.08, false, k % 2 ? 0.5 : 0, k % 3 > 0)
  }
}

// Mesa and spur cut from the same flat beds, so that every colour runs level
// from one to the other. Hard pale beds stand out as ledges, and rain has
// carved the soft red ones between them into ribs.
function badland(b, low) {
  // Height, colour, reach from the axis and softness.
  const beds = [
    [-1.6, 0xb9735c, 1, 0.7],
    [-0.92, 0xb9735c, 0.97, 0.8],
    [-0.88, 0xeccda6, 1.01, 0.3],
    [-0.5, 0xe4bd92, 1, 0.3],
    [-0.46, 0xb66d55, 0.94, 1],
    [0.0, 0xcf9270, 0.95, 1],
    [0.04, 0xf4e0c2, 1.02, 0.25],
    [0.15, 0xe9c59b, 1, 0.25],
    [0.175, 0xd9a883, 0.81, 0.6],
    [0.37, 0xb56b55, 0.74, 1],
    [0.4, 0xeed3ae, 0.83, 0.25],
    [0.485, 0xe6bd90, 0.81, 0.25],
    [0.505, 0xd9a883, 0.68, 0.6],
    [0.76, 0xb56b55, 0.6, 1],
  ]
  const butte = (x, z, h, n, foot, seed) => {
    const under = beds.filter(([y]) => y < h - 0.2),
      neck = under.at(-1)[2]
    const rows = low
      ? [
          [-1.6, 0xc98a6c, 1],
          [h * 0.72, 0xd0906c, neck + 0.06],
          [h, 0xf5e2c4, neck + 0.05],
        ]
      : [
          ...under,
          [h - 0.21, 0xf1d9b6, neck + 0.09, 0.2],
          [h - 0.06, 0xe6bd90, neck + 0.08, 0.2],
          [h, 0xf6e6cc, neck - 0.01, 0.15],
        ]
    const rings = rows.map(([y, , reach, soft]) =>
      array(n, (i) => {
        const a = ((i + (low ? 0 : 0.3 * (hash(i, seed) - 0.5))) * TAU) / n
        const rib = low ? 0 : (i % 2) * soft * (0.1 + 0.16 * hash(i, seed + 5)) * (y > 0.02 ? 1 : 0.5)
        // Blocks have dropped from the lip of every ledge.
        const chipped = !low && soft < 0.3 && hash(i * 3 + 1, Math.round(y * 9) + seed * 7) < 0.3 ? 0.07 : 0
        const k = foot * reach * (1 + 0.12 * sin(2 * a + seed) + 0.07 * sin(3 * a + 2 * seed)) * (1 - rib - chipped)
        return V(x + k * sin(a), y, z + k * 0.86 * cos(a))
      }),
    )
    stack(b, rings, (i, j) => tint(rows[j][1], 0.96 + 0.06 * sin(i * 2.3 + j)), CLIFF, false, low ? 0 : 0.012)
  }
  if (low) {
    butte(-0.14, -0.1, 1, 7, 0.9, 0.6)
    butte(0.6, 0.34, 0.6, 5, 0.5, 2)
    return
  }
  butte(-0.16, -0.12, 1, 20, 0.92, 0.6)
  butte(0.62, 0.34, 0.6, 12, 0.46, 2)
  // Scree banked against the foot of the walls.
  for (const [a, r, w, h] of [
    [3.5, 0.86, 0.3, 0.2],
    [5.1, 0.84, 0.26, 0.16],
  ]) {
    const heap = [
      [-1.4, 1.2],
      [0.03, 1],
      [h * 0.6, 0.5],
      [h, 0.12],
    ]
    stack(
      b,
      heap.map(([y, k], j) =>
        array(7, (i) => {
          const u = (i * TAU) / 7,
            d = w * k * (0.8 + 0.4 * hash(i + a * 9, j))
          return V(-0.1 + (r - 0.1 * j) * sin(a) + d * sin(u), y, (r - 0.1 * j) * cos(a) + d * cos(u))
        }),
      ),
      (i, j) => tint([0xb9735c, 0xc98667, 0xd9a883][(i + j) % 3], 0.94 + 0.1 * hash(i, j)),
      CLIFF,
    )
  }
  // Hoodoos: a crooked stem of soft beds under a slab of the hard pale one.
  for (const [x, z, h, w, lean] of [
    [-0.36, 0.8, 0.54, 0.13, 0.4],
    [0.1, 0.92, 0.36, 0.11, 2.6],
    [-0.74, 0.62, 0.3, 0.1, 4.4],
  ]) {
    const rows = [
      [-1.5, 2, 0xb9735c],
      [0, 1.6, 0xcf9270],
      [0.3, 1.02, 0xb56b55],
      [0.44, 1.12, 0xe4bd92],
      [0.6, 0.66, 0xb56b55],
      [0.74, 0.74, 0xc98667],
      [0.76, 1.42, 0xe6bd90],
      [0.92, 1.52, 0xf4e0c2],
      [1, 1.12, 0xf6e6cc],
    ]
    stack(
      b,
      rows.map(([t, k], j) =>
        array(7, (i) => {
          const a = (i * TAU) / 7,
            r = w * k * (0.84 + 0.36 * hash(i * 3 + 1, j > 5 ? 40 : j + lean * 9)),
            off = w * (0.5 * sin(t * 3) + (j > 5 ? 0.16 : 0))
          return V(
            x + r * sin(a) + off * sin(lean),
            t > 0 ? t * h - (j > 5 ? 0.12 * r * cos(a - lean) : 0) : t,
            z + r * cos(a) + off * cos(lean),
          )
        }),
      ),
      (i, j) => tint(rows[j][2], 0.95 + 0.07 * sin(i * 2.2 + j)),
      CLIFF,
    )
  }
}

// Columnar lava: hexagonal organ pipes broken off at uneven heights.
function basalt(b, low) {
  const flow = (x, z, h, r, t) => {
    const at = (y, k) => array(6, (i) => polar((i * TAU) / 6, r * k, y).add(V(x, 0, z)))
    const c = tint([0xb9b4b6, 0xa3a3ad, 0xc6bdb4][Math.floor(t * 3)], 0.84 + 0.24 * t)
    // Every column snapped along its own slanting joint.
    const slant = (ring) => {
      for (const p of ring) p.y += (0.16 * (t - 0.5) * (p.x - x) + 0.14 * (hash(t * 90, 3) - 0.5) * (p.z - z)) * (x || z ? 1 : 0.2)
      return ring
    }
    const shade = (i, j) => tint(c, [0.74, 0.98, 1.3][low && j ? 2 : j] * (1 + 0.07 * sin(i * 2.4)))
    if (low) stack(b, [at(-1.6, 1.02), slant(at(h, 0.97))], shade, CLIFF)
    else stack(b, [at(-1.6, 1.03), slant(at(h - 0.02, 1.004)), slant(at(h, 0.88))], shade, CLIFF)
  }
  if (low) {
    flow(0.02, -0.42, 1, 0.64, 0.4)
    flow(-0.5, 0.42, 0.7, 0.56, 0.9)
    flow(0.52, 0.42, 0.46, 0.54, 0.1)
    return
  }
  const pitch = 0.186
  for (let i = -4; i <= 4; i++)
    for (let j = -4; j <= 4; j++) {
      const x = pitch * 1.732 * (i + j * 0.5),
        z = pitch * 1.5 * j,
        d = Math.hypot(x, z * 1.12)
      if (d > 0.99) continue
      const t = hash(i + 31, j - 17),
        side = 0.5 + 0.5 * sin(Math.atan2(x, z) + 0.6)
      // High on one flank, a flight of broken steps on the other.
      const h = clamp(1 - max(0, d - 0.3) * (0.16 + 1.15 * side) - (d > 0.2 ? 0.2 * t : 0), 0.08, 1)
      flow(x, z, h, pitch, t)
    }
}

// Steeply dipping foliated sheets, split along their length and snapped at
// every height, so that the crest is a row of broken blades.
function schist(b, low) {
  const count = low ? 6 : 17
  const hues = [0xd8d2c4, 0xb4b0a8, 0xe3d8c2, 0xc7b69e, 0xbcc2b6, 0xf0ead8]
  // The dip fades out below ground so that the roots stay under the crag.
  const dip = (x, y, z) => {
    const h = max(y, -0.2)
    return V(x + 0.42 * (h - 0.4) * (1 - 0.18 * h), y, z)
  }
  const sheet = (x0, x1, z0, z1, h0, h1, notch, c) => {
    const m = z0 + (z1 - z0) * (0.3 + 0.4 * notch)
    const edge = low
      ? [
          [-1.6, z0],
          [h0, z0],
          [h1, z1],
          [-1.6, z1],
        ]
      : [
          [-1.6, z0],
          [h0, z0 + 0.03],
          [h0 + 0.05, m - 0.02],
          [h1 + 0.03, m + 0.05],
          [h1 - 0.06, z1 - 0.02],
          [-1.6, z1],
        ]
    const faces = [x0, x1].map((x) => edge.map(([y, z]) => dip(x, y, z)))
    const pale = (p) => tint(c, p.y > -1 ? 0.86 + 0.2 * p.y : 0.7)
    faces.forEach((f, side) => {
      const list = side ? f : [...f].reverse()
      facet(b, list, list.map(pale), CLIFF)
    })
    const [l, r] = faces
    for (let k = 0; k + 1 < edge.length; k++)
      facet(b, [r[k], l[k], l[k + 1], r[k + 1]], tint(c, k && k + 2 < edge.length ? 1.2 : 0.97), CLIFF)
  }
  let x = -0.96
  for (let i = 0; i < count; i++) {
    const f = hash(i + 7, 91),
      w = low ? 0.31 : 0.075 + 0.078 * f,
      m = x + w / 2,
      c = tint(hues[i % hues.length], 0.88 + 0.16 * hash(i, 60))
    const half = 0.96 * Math.sqrt(1 - 0.8 * m * m)
    if (low) {
      const h = [0.42, 0.72, 1, 0.92, 0.62, 0.34][i]
      sheet(x, x + w, -half, half, h, h * (0.6 + 0.3 * f), 0, c)
    } else {
      // Each sheet parts into three leaves, set back from one another.
      const cuts = [-half * (0.86 + 0.2 * hash(i, 2)), half * (-0.42 + 0.3 * hash(i, 5)), half * (0.3 + 0.34 * hash(i, 9)), half * (0.84 + 0.2 * hash(i, 4))]
      for (let k = 0; k < 3; k++) {
        const mid = (cuts[k] + cuts[k + 1]) / 2,
          far = Math.hypot(m * 0.95, mid * 0.9),
          top = clamp(1.06 - 0.62 * max(0, far - 0.16) ** 0.9 - 0.36 * hash(i + 3, k * 5) * min(1, far * 2.4), 0.16, 1)
        const set = 0.05 * (hash(i, k + 30) - 0.5)
        sheet(x + set, x + w * 1.02 + set, cuts[k], cuts[k + 1] - 0.012, top - 0.1 * hash(k, i), top - 0.2 * hash(i, k + 7) * min(1, far * 3), hash(i, k + 3), tint(c, 0.95 + 0.1 * hash(k, i + 4)))
      }
    }
    x += w
  }
  if (low) return
  // Broken slate packs the clefts between the sheets.
  stack(
    b,
    [
      [-1.6, 0.9],
      [0.2, 0.84],
      [0.42, 0.62],
      [0.6, 0.4],
      [0.76, 0.18],
    ].map(([y, r], j) =>
      array(9, (i) => {
        const p = polar((i * TAU) / 9, r * (0.88 + 0.24 * hash(i, j + 3)), 0)
        return dip(p.x, y, p.z)
      }),
    ),
    (i, j) => tint(0xb4b0a8, 0.84 + 0.16 * hash(i, j)),
    CLIFF,
  )
}

// Tottering seracs: wedges of layered ice, blue in the crevasses and paler
// upwards, with snow lying on their slanting tops.
function glacier(b, low) {
  const ice = [0x5d9fcb, 0xa9d6ee, 0xe9f7fd],
    snow = 0xffffff
  const blocks = low
    ? [
        [0, 0, 1, 0.52],
        [0.55, 0.38, 0.74, 0.5],
        [-0.52, 0.42, 0.6, 0.52],
        [-0.5, -0.4, 0.82, 0.5],
        [0.5, -0.5, 0.48, 0.5],
        [0.05, 0.72, 0.36, 0.42],
      ]
    : [
        [0, 0, 0.99, 0.42],
        [0.5, 0.2, 0.8, 0.36],
        [-0.1, 0.55, 0.66, 0.35],
        [-0.55, 0.12, 0.86, 0.33],
        [-0.2, -0.52, 0.74, 0.36],
        [0.42, -0.42, 0.52, 0.34],
        [0.84, -0.14, 0.36, 0.27],
        [0.78, 0.52, 0.3, 0.28],
        [0.26, 0.84, 0.34, 0.27],
        [-0.42, 0.82, 0.24, 0.28],
        [-0.82, 0.5, 0.42, 0.26],
        [-0.88, -0.14, 0.28, 0.25],
        [-0.68, -0.58, 0.46, 0.27],
        [0.12, -0.84, 0.3, 0.27],
      ]
  blocks.forEach(([x, z, h, r], k) => {
    const n = low ? 4 : 5,
      turn = hash(k, 33) * TAU,
      lean = k ? 0.1 + 0.16 * hash(k, 70) : 0,
      away = Math.atan2(x, z) + 1.6 * (hash(k, 12) - 0.5),
      tilt = k ? 0.75 * (0.35 + hash(k, 44)) : 0.06
    const corner = array(n, (i) => polar(turn + ((i + 0.5 * (hash(k, i) - 0.5)) * TAU) / n, r * (0.86 + 0.32 * hash(i, k + 9)), 0))
    // Tops fall outward, so that the crown reads as broken teeth.
    const ring = (t, s) =>
      corner.map((c) => {
        const p = c.clone().multiplyScalar(s),
          y = t < 0 ? t : t * h
        p.y = y - max(0, t) ** 2 * tilt * (p.x * sin(away) + p.z * cos(away) + 0.4 * r)
        p.x += x + lean * max(0, t) * h * sin(away)
        p.z += z + lean * max(0, t) * h * cos(away)
        return p
      })
    const levels = low
      ? [
          [-1.6, 1.1, 0],
          [1, 0.8, 1],
        ]
      : [
          [-1.6, 1.08, 0],
          [-0.3, 1.06, 0.12],
          [0.3, 1, 0.36],
          [0.33, 0.96, 0.12],
          [0.62, 0.94, 0.7],
          [0.65, 0.9, 0.4],
          [0.93, 0.84, 1],
          [1, 0.66, 2],
        ]
    stack(
      b,
      levels.map(([t, s]) => ring(t, s)),
      (i, j, cap) => {
        const t = levels[j][2]
        return t > 1 || cap ? snow : tint(tone(ice, t), 0.95 + 0.08 * sin(i * 2.2 + k))
      },
      chip,
    )
  })
  if (low) return
  // Drifted snow bridges the crevasses.
  const drift = [
    [-1.6, 0.9],
    [0.22, 0.86],
    [0.42, 0.62],
    [0.62, 0.4],
    [0.74, 0.16],
  ]
  stack(
    b,
    drift.map(([y, r], j) => array(9, (i) => polar((i * TAU) / 9, r * (0.9 + 0.2 * hash(i, j + 3)), y))),
    (i, j) => (j ? snow : 0xa9d6ee),
    chip,
    true,
    0.02,
  )
}

// Outline of an islet of coral limestone, and of the live reef around it.
const lobes = (a) => 1 + 0.13 * sin(2 * a + 0.7) + 0.09 * sin(3 * a - 1.1) + 0.05 * sin(5 * a + 2)
const scrub = [0x335a33, 0x6d9148, 0xa9bd66]

// Undercut islet on a wave-cut terrace. Its walls hang in lobes parted by
// gullies, and needles of the same rock still stand where the sea has eaten
// the rest.
function reef(b, low) {
  if (low) {
    stack(
      b,
      [
        [-1.6, 1],
        [0.06, 0.96],
        [0.2, 0.55],
        [0.34, 0.86],
        [0.93, 0.72],
      ].map(([y, r], j) =>
        array(6, (i) => {
          const a = (i * TAU) / 6,
            k = r * lobes(a) * (j > 2 ? 0.88 + 0.24 * hash(i, j) : 1)
          return V(k * sin(a), y + (j === 3 ? 0.16 * (hash(i, 8) - 0.5) : 0), k * 0.92 * cos(a))
        }),
      ),
      (i, j, cap) => tint(cap ? 0x5f8145 : [0xa9a58a, 0xa9a58a, 0x7d735e, 0xd9ceb5, 0xd6ceb0][j], 0.94 + 0.1 * sin(i * 1.9 + j * 2.3)),
      chip,
      true,
    )
    thatch(b, 0, 0.98, 0, 0.6, 0.15, scrub, 4)
    return
  }
  const gullies = [0.55, 1.9, 3.75, 5.35]
  const rows = [
    [-1.6, 0.98, 0],
    [-0.4, 1, 0],
    [0.02, 1, 0.1],
    [0.05, 0.95, 0.1],
    [0.062, 0.64, 0.3],
    [0.16, 0.52, 0.4],
    [0.25, 0.6, 0.5],
    [0.3, 0.8, 0.9],
    [0.4, 0.86, 1],
    [0.58, 0.76, 1],
    [0.76, 0.76, 0.9],
    [0.9, 0.68, 0.7],
    [0.98, 0.54, 0.4],
    [1, 0.38, 0.2],
  ]
  const n = 20
  const pit = (i, j) => j > 6 && j < 12 && hash(i * 5 + 4, j * 7) < 0.17
  stack(
    b,
    rows.map(([y, r, rough], j) =>
      array(n, (i) => {
        const a = (i * TAU) / n
        let k = r * mix(1, lobes(a), 0.4 + 0.6 * rough)
        for (const g of gullies) k *= 1 - 0.34 * rough * max(0, cos(a - g)) ** 10
        k *= 1 + 0.2 * rough * (hash(i * 3 + 1, j * 5) - 0.5)
        if (pit(i, j)) k *= 0.86
        // The overhang droops unevenly, like a row of heavy brows.
        const sag = y > 0.2 && y < 0.95 ? 0.07 * (hash(i, j > 7 ? j : 7) - 0.5) : 0
        return V(k * sin(a), y + sag, k * 0.92 * cos(a))
      }),
    ),
    (i, j) => {
      if (pit(i, j)) return 0x8d8069
      const y = rows[j][0]
      const c = y < 0.055 ? 0xb9b596 : y < 0.27 ? 0x8f846d : y > 0.95 ? 0xb4c27c : y > 0.85 ? 0xdcd8ae : 0xeadfc6
      return tint(c, 0.94 + 0.1 * hash(i + 3, j))
    },
    chip,
    true,
    0.008,
  )
  const at = (a, r, y = 0.05) => V(r * sin(a), y, r * 0.92 * cos(a))
  for (const [a, r, h, w, lean] of [
    [1.2, 0.8, 0.42, 0.2, 0.9],
    [5.0, 0.82, 0.27, 0.17, 4.6],
  ]) {
    const p = at(a, r)
    const spike = [
      [-0.1, 1.25],
      [0.12, 0.9],
      [0.3, 0.86],
      [0.55, 0.62],
      [0.8, 0.36],
      [1, 0.05],
    ]
    stack(
      b,
      spike.map(([t, k], j) =>
        array(7, (i) => {
          const u = (i * TAU) / 7,
            d = w * k * (0.62 + 0.76 * hash(i * 7 + 1, (j >> 1) + a * 9)),
            off = w * 0.8 * max(0, t) ** 2
          return V(p.x + d * sin(u) + off * sin(lean), p.y + t * h, p.z + d * cos(u) + off * cos(lean))
        }),
      ),
      (i, j) => tint(j < 2 ? 0x9b907a : 0xe6dabf, 0.93 + 0.12 * hash(i, j + 4)),
      chip,
      true,
    )
  }
  // Salt scrub crowds the brow and spills over it. The middle stays clear for
  // the palms, and the bare foot of every spray is buried.
  for (let k = 0; k < 11; k++) {
    const a = k * 0.571 + 0.35 * hash(k, 5),
      out = V(sin(a), 0, cos(a)),
      side = V(cos(a), 0, -sin(a)),
      size = 0.12 + 0.06 * hash(k, 2),
      p = at(a, 0.47 + 0.05 * hash(k, 9), 0.975 + size * 0.2)
    const mass = { p: p.clone().addScaledVector(out, -0.06).add(V(0, -0.03, 0)), r: 0.2, flat: 0.8, out }
    const leaf = (foot, axis, across, w, light, u, flip) =>
      spray(b, foot, axis.normalize(), across, w, mass, scrub, light, false, u, flip)
    leaf(p, V(out.x * 0.5, 1, out.z * 0.5), side, size, 0.12, k % 2 ? 0.5 : 0, k % 3 > 0)
    leaf(p, V(-side.x * 0.3, 1, -side.z * 0.3), out, size * 0.8, 0.05, k % 2 ? 0 : 0.5, k % 3 > 0)
    if (k % 3) {
      const under = p.clone().addScaledVector(out, 0.1).add(V(0, -size * 0.5, 0))
      leaf(under, V(out.x * 0.7, -1, out.z * 0.7), side, size * 0.9, 0.02, 0.5, k % 2 > 0)
    }
  }
}

// The live reef at low tide, level with the water around an islet: gardens of
// ruffled plates and domes awash, and staghorn whose tips stand clear.
function coral(b) {
  const hues = [0xd98a7c, 0xcf9d68, 0xa793bd, 0xc9ba82]
  const at = (a, r, y = 0) => V(sin(a), 0, 0.92 * cos(a)).multiplyScalar(r * mix(1, lobes(a), 0.5)).setY(y)
  for (let k = 0; k < 24; k++) {
    // Six gardens of four colonies each.
    const garden = Math.floor(k / 4),
      a = garden * 1.047 + 0.5 * hash(garden, 7) + 0.115 * ((k % 4) - 1.5),
      p = at(a, 1.03 + 0.07 * hash(k, 21)),
      w = 0.034 + 0.04 * hash(k, 13),
      dome = k % 3 === 1,
      hue = hues[(garden + (k % 4 === 3)) % 4]
    const rows = dome
      ? [
          [-0.03, 1.04, 0.6],
          [w * 0.26, 0.72, 0.95],
        ]
      : [
          [-0.03, 0.4, 0.5],
          [w * 0.12, 1, 1.18],
        ]
    stack(
      b,
      rows.map(([y, s], j) =>
        array(8, (i) => {
          const u = (i * TAU) / 8,
            d = w * s * (dome ? 1 : 1 + 0.26 * (hash(i, k) - 0.5))
          return V(p.x + d * sin(u), y + (j ? w * 0.1 * hash(i * 3, k) : 0), p.z + d * cos(u))
        }),
      ),
      (i, j, cap) => tint(hue, (cap ? (dome ? 1.08 : 0.86) : rows[j][2]) + 0.1 * (i % 2)),
      chip,
      true,
      w * (dome ? 0.16 : -0.05),
    )
  }
  // Staghorn forks outwards.
  for (const [a, r, k] of [
    [5.75, 1.05, 2],
    [2.6, 1.05, 0],
  ]) {
    const foot = at(a, r, -0.02)
    for (let i = 0; i < 6; i++) {
      const u = i * 2.4 + a,
        reach = 0.03 + 0.014 * (i % 4),
        out = V(sin(u), 0, cos(u))
      const top = foot.clone().addScaledVector(out, reach * 1.6).add(V(0, 0.035 + 0.035 * hash(i, k + 80), 0))
      b.pipe(
        [foot, foot.clone().addScaledVector(out, reach).add(V(0, 0.018, 0)), top],
        [0.012, 0.011, 0.005],
        (_, j) => tint(hues[k], [0.66, 0.95, 1.25][j]),
        chip,
        3,
      )
    }
  }
}

// A cliff parting along its joints: tall split pillars, set back in ledges,
// their tops slanting under a little turf.
function bluff(b, low) {
  const rock = [0xe6d2b4, 0xd2bb9b, 0xf1e0c5, 0xc7ad8d]
  const turf = 0xa9b374
  const pillar = (corners, h, grow, c, slope, away) => {
    const m = V()
    for (const p of corners) m.add(p)
    m.multiplyScalar(1 / corners.length)
    const ring = (y, k, dx = 0, dz = 0) =>
      corners.map((p) => {
        const q = p.clone().sub(m).multiplyScalar(k).add(m)
        q.x += dx
        q.z += dz
        q.y = y - (y > 0.02 ? slope * ((q.x - m.x) * sin(away) + (q.z - m.z) * cos(away)) : 0)
        return q
      })
    const ledge = h * (0.42 + 0.3 * hash(m.x * 31, m.z * 17)),
      dx = -0.035 * sin(away),
      dz = -0.035 * cos(away)
    const rings = low
      ? [ring(-1.6, grow), ring(h, grow * 0.94)]
      : [
          ring(-1.6, grow * 1.02),
          ring(ledge - 0.02, grow),
          ring(ledge, grow * 0.965, dx, dz),
          ring(h - 0.045, grow * 0.955, dx, dz),
          ring(h, grow * 0.74, dx, dz),
        ]
    const top = rings.length - 1
    stack(b, rings, (i, j, cap) => (cap ? turf : tint(c, (j === 0 ? 0.82 : j === 2 ? 1.1 : 0.98) + 0.07 * sin(i * 2.6 + h * 9))), CLIFF)
  }
  const xs = low ? [-1, 0.05, 1.02] : [-1.0, -0.62, -0.2, 0.24, 0.66, 1.02],
    zs = low ? [-0.92, -0.34, 0.24, 0.9] : [-0.92, -0.5, -0.04, 0.44, 0.9]
  const node = (i, j) => {
    const x = xs[i],
      z = zs[j],
      round = 1 - 0.22 * (abs(x) * abs(z)) ** 1.5,
      stir = low ? 0 : 0.24
    return V(x * round + stir * (hash(i, j + 9) - 0.5), 0, z * round + stir * (hash(i + 9, j) - 0.5))
  }
  for (let i = 0; i + 1 < xs.length; i++)
    for (let j = 0; j + 1 < zs.length; j++) {
      const corners = [node(i, j + 1), node(i + 1, j + 1), node(i + 1, j), node(i, j)]
      const x = (xs[i] + xs[i + 1]) / 2,
        z = (zs[j] + zs[j + 1]) / 2,
        t = hash(i + 5, j + 3),
        c = rock[(i * 3 + j * 2) % 4]
      if (low) {
        const d = max(0, Math.hypot(max(0, abs(x) - 0.2), max(0, z - 0.1) * 1.25 + max(0, -0.2 - z) * 0.7) - 0.31)
        pillar(corners, clamp(1 - 0.5 * d - 0.3 * t * min(1, d * 4), 0.3, 1), 1, c, 0.08, 0)
        continue
      }
      // Sheer at the back, tumbling down in front.
      const d = max(0, Math.hypot(max(0, abs(x) - 0.12) * 0.72, z > 0 ? z * 1.05 : z * 0.5) - 0.14)
      const h = clamp(1.02 - 0.98 * d - 0.34 * t * min(1, d * 3), 0.1, 1)
      pillar(corners, h, 1 + 0.04 * t, tint(c, 0.94 + 0.12 * t), d < 0.2 ? 0.03 : 0.3 * (0.4 + t), Math.atan2(x, z))
    }
}

// Fluted limestone pinnacles crowded together: sheer walls streaked by rain,
// broken shoulders, and a jungle on every summit.
function karst(b, low) {
  const pale = 0xe9e4d4,
    stain = 0xa39d8c,
    foliage = [0x2c5130, 0x5f8a42, 0xa3bb5c]
  const towers = low
    ? [
        [-0.08, -0.08, 1, 0.52, 1],
        [0.5, 0.2, 0.76, 0.4, 2.7],
        [-0.6, 0.36, 0.56, 0.36, 5.1],
      ]
    : [
        [-0.1, -0.08, 1, 0.5, 1],
        [0.48, 0.2, 0.76, 0.36, 2.7],
        [-0.62, 0.36, 0.56, 0.32, 5.1],
        [0.12, 0.66, 0.38, 0.3, 3.4],
        [0.2, -0.7, 0.68, 0.32, 0.6],
      ]
  // One flank of every pinnacle fell away and left a ledge.
  const profile = low
    ? [
        [-1.6, 1.1],
        [0.94, 0.62],
      ]
    : [
        [-1.6, 1.12],
        [0, 1.06],
        [0.2, 0.93],
        [0.42, 0.98],
        [0.6, 0.87],
        [0.76, 0.9],
        [0.88, 0.78],
        [0.96, 0.6],
        [1, 0.34],
      ]
  for (const [x, z, h, r, seed] of towers) {
    const n = r > 0.45 ? (low ? 5 : 16) : low ? 4 : 11,
      fallen = seed * 2.3
    const flute = (a) => (low ? 0 : 0.2 * (1 - abs(sin(a * (n > 11 ? 2.5 : 1.5) + seed)) ** 0.5))
    stack(
      b,
      profile.map(([y, k], j) =>
        array(n, (i) => {
          const a = (i * TAU) / n,
            flank = low ? 0 : max(0, cos(a - fallen)) ** 3
          let d = r * k * (1 + 0.1 * sin(2 * a + seed) - flute(a) * (y > 0.9 ? 0.4 : 1))
          if (!low) {
            d *= 1 + (y > 0 ? 0.13 : 0.05) * (hash(i * 3 + seed * 9, j * 5) - 0.5)
            if (y > 0.5) d *= 1 - 0.3 * flank
          }
          const lean = low ? 0 : 0.1 * r * sin(y * 4 + seed)
          const notch = y > 0.8 && y < 1 ? 0.07 * hash(i, seed * 13) : 0
          return V(x + d * sin(a) + (y > 0 ? lean : 0), y > 0 ? h * (y - notch) : y, z + 0.94 * d * cos(a))
        }),
      ),
      (i, j, cap) => {
        const y = profile[j][0]
        if (cap) return low ? 0x5a7a40 : 0x9fae6c
        if (low) return tint(pale, (y < 0 ? 0.84 : 1) - 0.14 * (i % 2))
        const wet = 1 - abs(sin(((i * TAU) / n) * (n > 11 ? 2.5 : 1.5) + seed)) ** 0.5
        return tint(wet > 0.45 || hash(i + seed * 5, 3) < 0.2 ? stain : pale, (y < 0.1 ? 0.8 : 0.96) + 0.08 * sin(j * 2 + i))
      },
      chip,
      true,
      low ? 0 : 0.01,
    )
    if (low) {
      thatch(b, x, h * 0.95, z, r * 0.8, 0.17, foliage, n)
      continue
    }
    const leaf = (p, axis, side, size, mass, k, light) =>
      spray(b, p, axis.normalize(), side, size, mass, foliage, light, false, k % 2 ? 0.5 : 0, k % 3 > 0)
    // Bushes stand on the summit with their bare feet in the rock. The outer
    // ones trail down the wall.
    const count = r > 0.45 ? 13 : 8
    for (let k = 0; k < count; k++) {
      const a = k * 2.39996 + seed,
        d = r * 0.6 * Math.sqrt((k + 0.3) / count),
        out = V(sin(a), 0, cos(a)),
        side = V(cos(a), 0, -sin(a)),
        size = 0.13 + 0.06 * hash(k, seed * 3),
        p = V(x + out.x * d, h * (1 - 0.1 * (d / (r * 0.6)) ** 3) + size * 0.2, z + out.z * d)
      const mass = { p: V(x, h - 0.02, z), r: r * 0.75, flat: 0.8, out }
      leaf(p, V(out.x * 0.55, 1, out.z * 0.55), side, size, mass, k, 0.1 * hash(k, 4))
      leaf(p, V(-side.x * 0.3, 1, -side.z * 0.3), out, size * 0.85, mass, k + 1, 0.04)
      if (k > count * 0.45) {
        const under = p.clone().addScaledVector(out, r * 0.2).add(V(0, -size * 0.6, 0))
        leaf(under, V(out.x * 0.5, -1, out.z * 0.5), side, size, mass, k, -0.04)
      }
    }
    // A garden on the ledge, and creepers in one of the flutes.
    const out = V(sin(fallen), 0, cos(fallen)),
      side = V(cos(fallen), 0, -sin(fallen))
    for (let k = 0; k < 4; k++) {
      const p = V(x, h * 0.6, z).addScaledVector(out, r * 0.7).addScaledVector(side, (k - 1.5) * r * 0.28)
      const mass = { p: p.clone().addScaledVector(out, -0.06), r: 0.17, flat: 0.8, out }
      leaf(p, V(out.x * 0.7, k % 2 ? 1 : -0.7, out.z * 0.7), side, 0.13 + 0.03 * (k % 3), mass, k, 0.04)
    }
  }
}

// The engine stretches normals along with the mesh, where they should shrink.
// On a crag two or three times as tall as wide, steep tops would then face
// away from the viewer, so the usual proportions are taken out beforehand.
const upright = (build, aspect) => (b, low) => {
  build(b, low)
  for (let i = 0; i < b.n.length; i += 3)
    if (b.c[(i / 3) * 4 + 3] !== LEAF) V(b.n[i], b.n[i + 1] / aspect ** 2, b.n[i + 2]).normalize().toArray(b.n, i)
}

export const formations = {
  badland,
  basalt,
  schist,
  glacier: upright(glacier, 2.9),
  reef: upright(reef, 2.3),
  bluff,
  karst: upright(karst, 2.3),
  coral,
}
