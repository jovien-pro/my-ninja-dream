import { DynamicDrawUsage, Euler, Quaternion } from 'three'
import { Batch, CLOTH, METAL, PI, TAU, V, array, clamp, cos, mix, sin, tint } from './geo.js'
import { crease, piping, shell } from './fittedLimbs.js'
import { armPose } from './shinobi.js'
import {
  LEATHER,
  SKIN,
  bandage,
  bell,
  buckle,
  cherry,
  dome,
  flex,
  gilt,
  ink,
  linen,
  measure,
  slab,
  smooth,
  strip,
} from './squadForms.js'
import { pauldron } from './squadGear.js'

// Shell profiles are in millimetres: height, half width, half depth, back,
// outwards, dye, tilt. The two sleeves share an elliptical section at the
// elbow, bent halfway between the two bones in each frame.
const tailoring = {
  // Soft cotton, gathered over the elbow.
  kaede: {
    upper: [
      [-304, 45, 48],
      [-288, 46, 51, 3, 1, 0.9],
      [-270, 49, 55, 5, 2, 0.97, 4],
      [-252, 53, 60, 5, 3, 1, 7],
      [-237, 52, 59, 3, 4, 0.93, 7],
      [-216, 54, 62, 1, 4, 1, 5],
      [-186, 55, 63, -2, 4, 1, 5],
      [-150, 56, 65, -3, 4],
      [-112, 58, 68, -3, 4],
      [-78, 61, 71, -2, 3],
      [-48, 62, 73, -1, 1],
      [-20, 61, 72, 0, -2],
      [4, 55, 67, 2, -7],
      [23, 45, 57, 4, -13],
      [36, 32, 43, 6, -19],
      [43, 17, 24, 7, -24],
      [45, 2, 2, 7, -26],
    ],
    lower: [
      [-266, 25, 29],
      [-246, 28, 32],
      [-210, 32, 37],
      [-160, 38, 44, 0, 1],
      [-110, 44, 51, 1, 3],
      [-68, 48, 54, 3, 4],
      [-34, 47, 52, 3, 2],
      [0, 45, 48],
    ],
  },
  // Work shirt: close to the arm, rolled above the wrapped forearm.
  rino: {
    upper: [
      [-304, 46, 49],
      [-288, 47, 51, 2, 1, 0.92, 2],
      [-268, 50, 55, 4, 2, 1, 4],
      [-248, 52, 58, 3, 3, 0.96, 5],
      [-224, 53, 60, 0, 4, 1, 5],
      [-190, 54, 62, -3, 4],
      [-150, 56, 65, -4, 4],
      [-112, 59, 68, -3, 4],
      [-78, 62, 71, -2, 3],
      [-48, 63, 73, -1, 1],
      [-20, 61, 71, 0, -2],
      [4, 55, 66, 2, -7],
      [23, 45, 56, 3, -13],
      [36, 32, 42, 4, -18],
      [43, 17, 24, 5, -23],
      [45, 2, 2, 5, -25],
    ],
    lower: [
      [-266, 25, 29],
      [-246, 28, 32],
      [-210, 32, 38],
      [-160, 39, 46, 0, 2],
      [-110, 46, 53, 1, 4],
      [-68, 50, 56, 3, 5],
      [-34, 48, 53, 3, 3],
      [0, 46, 49],
    ],
  },
  // A swordsman's arm: heavy deltoid, biceps in front, triceps behind.
  takeru: {
    upper: [
      [-304, 50, 54],
      [-288, 51, 56, 2, 1, 0.92, 2],
      [-268, 53, 59, 3, 2, 1, 3],
      [-244, 55, 63, 0, 3],
      [-206, 59, 69, -4, 4],
      [-166, 62, 72, -5, 5],
      [-126, 63, 71, -3, 5],
      [-96, 67, 74, -1, 6],
      [-62, 73, 81, 0, 5],
      [-30, 74, 83, 1, 1],
      [-2, 69, 79, 2, -5],
      [22, 58, 69, 4, -13],
      [40, 43, 53, 6, -21],
      [51, 23, 31, 7, -28],
      [54, 2, 2, 7, -31],
    ],
    lower: [
      [-266, 28, 32],
      [-246, 31, 36],
      [-210, 37, 43],
      [-160, 45, 53, 0, 2],
      [-110, 53, 61, 1, 5],
      [-70, 57, 64, 3, 6],
      [-34, 54, 59, 3, 3],
      [0, 50, 54],
    ],
  },
}
const inMetres = (rows, s) =>
  measure(rows.map(([y, w, d, z = 0, x = 0]) => [y / 1000, w / 1000, d / 1000, z / 1000, (x * s) / 1000]))
// Point on the sleeve at a height, raised by off.
function around(rows, s) {
  const size = inMetres(rows, s)
  return (y, off, a) => {
    const [, w, d, z, x] = size(y)
    return V((w + off) * sin(a) + x, y, (d + off) * cos(a) + z)
  }
}

function upper(b, s, t) {
  const { coat, dark, trim, takeru, rino, kaede, rank } = t
  const rows = tailoring[kaede ? 'kaede' : rino ? 'rino' : 'takeru'].upper
  const depth = takeru ? 0.7 : 1
  // Deep dye in every fold would dirty a pale cloth.
  const soft = kaede ? 0.4 : 1
  shell(
    b,
    { hi: true },
    s,
    rows,
    takeru ? dark : coat,
    CLOTH,
    (p, a, f, o) => {
      // Strained from the armpit, crushed at the bend, slack on the outside.
      crease(p, a, PI - s * 0.5, p.y + 74 - o * 46, 18, 5 * depth)
      crease(p, a, PI - s * 0.7, p.y + 124 - o * 40, 17, 4 * depth)
      crease(p, a, 0.3 * s, p.y + 98 - o * 34, 20, 5 * depth)
      p.shade = mix(1, p.shade, soft)
      if (p.y < -276) return
      crease(p, a, PI, p.y + 236 + o * 20, 14, 6 * depth)
      crease(p, a, PI, p.y + 262 - o * 16, 11, 5 * depth)
      crease(p, a, s * 1.4, p.y + 214 + f * 24, 17, 5 * depth)
      p.shade = mix(1, p.shade, soft)
    },
    { pivot: -304 },
  )
  const on = around(rows, s)
  if (takeru) pauldron(b, s, { count: 3 + (rank > 1), steel: trim, cord: cherry, laces: [0.14, 0.38, 0.62, 0.86] })
  else if (rank > 1)
    pauldron(b, s, { count: 2, size: 0.83, steel: rino ? dark : trim, cord: linen, laces: [0.24, 0.76], drop: 0.012 })
  const ribbon = (low, high, off, c, m = CLOTH, slant = 0.005) =>
    b.skin(
      [
        [0, 0],
        [0.03, off * 0.7],
        [0.14, off],
        [0.86, off],
        [0.97, off * 0.7],
        [1, 0],
      ].map(([v, k]) =>
        array(32, (i) => {
          const a = (TAU * i) / 32
          const y = mix(low, high, v)
          return on(y, k + 0.004, a).setY(y + slant * s * sin(a))
        }),
      ),
      (i, j) => tint(c, j === 0 || j === 5 ? 0.66 : 1),
      m,
    )
  if (rino) {
    ribbon(-0.186, -0.104, 0.0065, dark)
    // Healer's badge, curved round the arm.
    const badge = (x, y, lift) => {
      const p = on(-0.145 + y, 0.0095 + lift, s * (PI / 2) - x / 0.062)
      return p.setY(p.y + 0.004)
    }
    b.skin(
      [1, 0.98, 0.6, 0.02].map((k, j) =>
        array(22, (i) => {
          const a = (i * TAU) / 22
          return badge(0.034 * k * sin(a) * s, 0.034 * k * cos(a), j ? 0.0035 : -0.002)
        }),
      ),
      (i, j) => (j === 1 ? 0xd9b98c : linen),
      CLOTH,
    )
    for (const [w, h] of [
      [0.0072, 0.0225],
      [0.0225, 0.0072],
    ])
      slab(b, 2, 2, (u, v, lift) => badge((2 * u - 1) * w, (2 * v - 1) * h, lift + 0.0035), 0.003, trim)
  } else if (kaede) {
    ribbon(-0.192, -0.156, 0.0045, trim)
    for (const y of [-0.189, -0.159])
      piping(
        b,
        array(24, (i) => {
          const a = (i * TAU) / 24
          return on(y, 0.0095, a).setY(y + 0.005 * s * sin(a))
        }),
        gilt,
        0.0022,
        METAL,
      )
  }
}

function sleeve(b, s, t) {
  const { kaede, takeru, rino, coat, trim, dark } = t
  const rows = tailoring[kaede ? 'kaede' : rino ? 'rino' : 'takeru'].lower
  const on = around(rows, s)
  shell(
    b,
    { hi: true },
    s,
    rows,
    kaede ? coat : dark,
    CLOTH,
    (p, a, f, o) => {
      if (p.y > -26 || kaede) return
      crease(p, a, PI, p.y + 48 + 14 * o, 11, 4)
      crease(p, a, s * 1.4, p.y + 78 + 20 * f, 14, 4)
    },
    { pivot: 0, lower: true },
  )
  if (kaede) {
    // Close-fitting undersleeve, glimpsed inside the opening.
    shell(
      b,
      { mid: true },
      s,
      rows.slice(0, 4).map(([y, w, d, z, x]) => [y, w + 2, d + 2, z, x]),
      dark,
      CLOTH,
    )
    bellSleeve(b, s, t)
  } else if (takeru) splint(b, s, t, on)
  // Slanted linen wraps, each edge resting on the last.
  else bandage(b, on, -0.216, -0.066, 6, linen, 0.009 * s)
  const cuff = shell(
    b,
    { mid: true },
    s,
    [
      [-261, 26, 31],
      [-258, 32, 37],
      [-250, 34, 39],
      [-226, 37, 43],
      [-221, 36, 42],
      [-219, 31, 37],
    ],
    kaede ? tint(dark, 0.86) : trim,
    LEATHER,
  )
  piping(b, cuff[1], ink, 0.0024, LEATHER)
  for (let i = 0; i < t.level; i++) {
    const y = -0.249 + i * 0.0085,
      r = 0.0358 + i * 0.0011
    piping(
      b,
      array(18, (j) => V(r * sin((j * TAU) / 18), y, (r + 0.0055) * cos((j * TAU) / 18))),
      gilt,
      0.0017,
      METAL,
    )
  }
}
// Hanging sleeve: the cloth pools behind the wrist and the opening shows
// its garnet lining.
function bellSleeve(b, s, t) {
  const drop = (p, f) => {
    p.y -= 34 * smooth(-90, -215, p.y) * clamp(-f) ** 1.4
  }
  shell(
    b,
    { hi: true },
    s,
    [
      [-196, 74, 101, 17, 0, 1, -4],
      [-176, 74, 98, 15, 0, 1, -5],
      [-150, 71, 91, 13, 0, 1, -6],
      [-122, 68, 83, 10, 1, 1, -6],
      [-96, 65, 76, 8, 1, 1, -4],
      [-74, 63, 70, 6, 2, 1, -3],
      [-56, 59, 64, 5, 2, 0.94],
      [-42, 54, 58, 4, 2, 0.86],
      [-30, 47, 51, 3, 1, 0.8],
    ],
    t.coat,
    CLOTH,
    (p, a, f, o) => {
      crease(p, a, PI, p.y + 78 - o * 26, 15, 6)
      crease(p, a, PI, p.y + 112 + o * 22, 17, 5)
      crease(p, a, (s * PI) / 2, p.y + 92 + f * 34, 16, 6)
      crease(p, a, (s * PI) / 2 - 0.5 * s, p.y + 138 + f * 40, 18, 5)
      crease(p, a, 0, p.y + 104 - o * 24, 17, 6)
      p.shade = mix(1, p.shade, 0.45)
      drop(p, f)
    },
  )
  const edge = shell(
    b,
    { hi: true },
    s,
    [
      [-150, 40, 46, 2, 0, 0.42],
      [-200, 62, 86, 13, 0, 0.62, -4],
      [-229, 72, 101, 19, 0, 0.74, -4],
      [-233, 76, 105, 19, 0, 0.9, -4],
      [-229, 79, 108, 19, 0, 1, -4],
      [-214, 79, 107, 18, 0, 1, -4],
      [-197, 78, 105, 17, 0, 1, -4],
      [-194, 73, 100, 17, 0, 0.8, -4],
    ],
    t.trim,
    CLOTH,
    (p, a, f) => drop(p, f),
  )
  for (const i of [4, 6]) piping(b, edge[i], gilt, 0.0023, METAL)
}
// Forearm guard with a raised keel, closed by two straps.
function splint(b, s, { coat, trim }, on) {
  const guard = (u, v, lift) => {
    const k = 2 * u - 1,
      y = -0.213 + 0.152 * v + 0.012 * (1 - k * k) * smooth(0.5, 1, v)
    const p = on(Math.min(y, -0.02), 0.005 + lift + 0.0075 * bell(k * 3.2), (s * PI) / 2 + k * 1.24)
    return p.setY(y)
  }
  slab(b, 10, 7, guard, 0.0065, (i, j) => tint(coat, (i === 6 ? 1.12 : 1) * (j < 2 ? 0.86 : 1)), METAL)
  const frame = [
    ...array(8, (i) => guard(0.02, 0.985 - (0.97 * i) / 8, 0.0072)),
    ...array(11, (i) => guard(0.02 + (0.96 * i) / 10, 0.015, 0.0072)),
    ...array(8, (i) => guard(0.98, 0.015 + (0.97 * (i + 1)) / 8, 0.0072)),
    ...array(9, (i) => guard(0.98 - (0.96 * (i + 1)) / 9, 0.985, 0.0072)),
  ]
  b.pipe([...frame, frame[0]], 0.0034, gilt, METAL, 6)
  for (const v of [0.24, 0.74]) {
    const y = -0.213 + 0.152 * v
    const rail = (d) =>
      array(13, (i) => on(y + d, 0.0045, s * (PI / 2 + 1.08) + (s * (TAU - 2.16) * i) / 12))
    strip(b, rail(0.0085 * s), rail(-0.0085 * s), 0.004, 0x4d2e27, LEATHER)
    const p = on(y, 0.0105, -s * 1.9)
    b.place(p.x, p.y, p.z, [0, s * 1.9, PI / 2], () => buckle(b, 0.02, 0.019, 0.002))
    for (const u of [0.2, 0.8]) {
      const q = guard(u, v, 0.0078)
      dome(b, q.x, q.y, q.z, 0.0052, trim)
    }
  }
}

function glove(b, s, t) {
  // The thumb is on the leading (-Z) side. A rounded slab, thicker at its
  // heel, carries the ball of the thumb and four separate knuckles.
  const leather = tint(t.dark, t.takeru ? 0.74 : 0.96)
  shell(
    b,
    { mid: true },
    s,
    [
      [-85, 9, 32, 1, 0, 0.72],
      [-80, 14, 38, 1, 0, 0.92],
      [-68, 16.5, 41, 1, 0],
      [-52, 18, 41, -1, 0],
      [-36, 19, 37.5, -3, 0],
      [-20, 20, 32, -2, 0, 0.94],
      [-6, 22, 29],
      [8, 24, 30],
      [18, 19, 23],
    ],
    leather,
    LEATHER,
    (p, a) => {
      const q = (Math.abs(sin(a)) ** 3 + Math.abs(cos(a)) ** 3) ** (-1 / 3)
      p.x *= q
      p.z *= q
    },
  )
  b.ball(-s * 0.011, -0.04, -0.021, 0.0148, 0.0295, 0.0195, tint(leather, 1.2), LEATHER, 12)
  b.ball(-s * 0.009, -0.053, 0.021, 0.0118, 0.026, 0.0165, tint(leather, 1.12), LEATHER, 10)
  for (let i = 0; i < 4; i++)
    b.ball(
      s * 0.0095,
      -0.0725 + [0, -0.004, -0.0025, 0.004][i],
      [-0.0305, -0.0098, 0.0112, 0.0305][i],
      0.0112,
      0.0105,
      0.0098,
      tint(leather, 1.16),
      LEATHER,
      8,
    )
  const back = (u, v, lift) => {
    const z = (u - 0.5) * 0.058
    return V(s * (0.0185 + lift - 0.0042 * Math.abs(2 * u - 1) ** 2.2), -0.0425 + (v - 0.5) * 0.041, z)
  }
  slab(b, 6, 3, back, 0.0052, t.takeru ? t.coat : t.trim, METAL)
  for (const v of [0.05, 0.95])
    b.pipe(
      array(7, (i) => back(0.04 + (0.92 * i) / 6, v, 0.006)),
      0.0017,
      gilt,
      METAL,
      5,
    )
  b.place(s * 0.0243, -0.0425, 0, [0, (s * PI) / 2, 0], () =>
    b.place(0, 0, 0, [0, 0, PI / 4], () =>
      b.box(0, 0, 0, 0.0155, 0.0155, 0.0035, t.takeru ? t.dark : linen, 0.0012, METAL),
    ),
  )
  b.lathe(
    0,
    -0.009,
    0,
    [
      [-0.0085, 0.022, 0.029],
      [-0.0065, 0.0268, 0.0345],
      [0.0065, 0.0272, 0.035],
      [0.0085, 0.0235, 0.03],
    ],
    ink,
    LEATHER,
    20,
  )
}

// Each digit follows three bone directions. Reuse an identical topology for
// all four poses so the five fingers animate inside a single glove draw.
function digit(b, t, s, idx, pose) {
  const thumb = idx === 4
  const close = pose === 'fist' || (pose === 'seal' && idx >= 2)
  const open = pose === 'open' || (pose === 'seal' && !close)
  const length = [78, 86, 80, 65, 68][idx]
  const width = [10.4, 10.6, 10, 9.2, 12.6][idx]
  let base, first, second, tip
  if (thumb) {
    base = V(-s * 9, -19, -19)
    first = V(-s * 21, -43, close ? -38 : -43)
    second =
      pose === 'seal' ? V(-s * 31, -62, -49) : close ? V(-s * 47, -64, -45) : V(-s * 32, -62, open ? -66 : -54)
    tip =
      pose === 'seal'
        ? V(-s * 39, -81, -26)
        : close
          ? V(-s * 54, -81, -11)
          : open
            ? V(-s * 37, -86, -80)
            : V(-s * 43, -88, -53)
  } else {
    const z = [-30.7, -9.6, 11.3, 30.9][idx]
    base = V(s * 3, [-72, -77, -75, -68][idx], z)
    const bend = close
      ? [1.2, 2.88, 4.23]
      : pose === 'seal'
        ? idx === 0
          ? [0.65, 0.53, 0.26]
          : [0.55, 0.406, 0.23]
        : open
          ? [0.025, 0.105, 0.148]
          : [0.22, 0.65, 1.13]
    const spread = pose === 'open' ? (idx - 1.24) * 0.128 : (idx - 1.5) * (close ? 0.006 : 0.025)
    function link(from, j, f) {
      const a = bend[j] * (close || open ? 1 : 0.73 + idx * 0.19)
      return from.clone().addScaledVector(V(-s * sin(a), -cos(a), spread).normalize(), length * f)
    }
    first = link(base, 0, 0.46)
    second = link(first, 1, 0.3)
    tip = link(second, 2, 0.24)
  }
  const lerp = (a, b, f) => a.clone().lerp(b, f)
  const centers = [
    base,
    lerp(base, first, 0.31),
    lerp(base, first, 0.48),
    lerp(base, first, 0.54),
    lerp(base, first, 0.8),
    first,
    lerp(first, second, 0.24),
    lerp(first, second, 0.74),
    second,
    lerp(second, tip, 0.3),
    lerp(second, tip, 0.64),
    lerp(second, tip, 0.84),
    tip,
  ]
  const radii = [1.08, 1.08, 1.09, 0.95, 0.92, 0.98, 0.9, 0.84, 0.9, 0.83, 0.84, 0.66, 0.016]
  // Orient the flattened nail with the distal phalanx. A tiny darker
  // return at the joints also reads on the unlit side of a hand.
  const side = thumb ? V(1, 0, 0) : V(0, 0, 1)
  const back = V(),
    lateral = V()
  const rows = centers.map((p, j) => {
    const axis = centers[Math.min(j + 1, 12)]
      .clone()
      .sub(centers[Math.max(0, j - 1)])
      .normalize()
    back
      .crossVectors(side, axis)
      .normalize()
      .multiplyScalar(thumb ? 1 : s)
    lateral.crossVectors(axis, back).normalize()
    const r = width * radii[j]
    return array(10, (i) => {
      const a = (i * TAU) / 10
      return p
        .clone()
        .addScaledVector(back, r * cos(a))
        .addScaledVector(lateral, r * sin(a))
        .multiplyScalar(0.001)
    })
  })
  b.skin(rows.slice(0, 4), (i, j) => (j === 2 ? tint(t.dark, 1.55) : j === 3 ? ink : t.dark), LEATHER)
  b.skin(rows.slice(3), (i, j) => tint(t.skin, j === 0 ? 0.73 : j === 2 || j === 5 ? 0.923 : 1), SKIN)
  const nail = [0.42, 0.84, 0.83, 0.4].map((w, j) => {
    const j0 = j < 2 ? 9 : 10
    const f = [0.06, 0.53, 0.49, 0.93][j]
    const r = rows[j0].map((p, i) => lerp(p, rows[j0 + 1][i], f))
    return [9, 0, 1].map((i) => lerp(r[0], r[i], w).addScaledVector(back, 0.00075))
  })
  b.skin(nail, tint(t.skin, 1.13), SKIN, true, false)
}

function articulatedGlove(b, s, t, wrist, mat) {
  glove(b, s, t)
  const first = b.p.length
  const shapes = ['rest', 'open', 'fist', 'seal'].map((pose, i) => {
    const batch = i ? new Batch() : b
    for (let d = 0; d < 5; d++) digit(batch, t, s, d, pose)
    return {
      p: Float32Array.from(batch.p.slice(i ? 0 : first)),
      n: Float32Array.from(batch.n.slice(i ? 0 : first)),
    }
  })
  const palm = b.mesh(wrist, mat)
  const { position, normal } = palm.geometry.attributes
  for (const a of [position, normal]) a.setUsage(DynamicDrawUsage)
  let prevOpen = 0,
    prevFist = 0,
    prevSeal = 0
  function curl(open, fist, seal) {
    if (Math.max(Math.abs(prevOpen - open), Math.abs(prevFist - fist), Math.abs(prevSeal - seal)) < 0.001)
      return
    prevOpen = open
    prevFist = fist
    prevSeal = seal
    const [a, b, c, d] = shapes
    const rest = 1 - open - fist - seal
    for (let j = 0, k = first; j < a.p.length; j++, k++) {
      position.array[k] = rest * a.p[j] + open * b.p[j] + fist * c.p[j] + seal * d.p[j]
      normal.array[k] = rest * a.n[j] + open * b.n[j] + fist * c.n[j] + seal * d.n[j]
    }
    for (const attr of [position, normal]) {
      attr.clearUpdateRanges()
      attr.addUpdateRange(first, a.p.length)
      attr.needsUpdate = true
    }
  }
  return { palm, curl }
}

export function squadArms(arm, hand, wrist, s, t, mat) {
  const b = new Batch()
  upper(b, s, t)
  const bendUpper = flex(b, b.mesh(arm, mat), hand)
  sleeve(b, s, t)
  const bendLower = flex(b, b.mesh(hand, mat), hand)
  const { palm, curl } = articulatedGlove(b, s, t, wrist, mat)
  const solve = (x, y, z, twist, lean, pitch, pole) =>
    armPose(
      arm,
      V(s * x, y, z),
      pole,
      new Quaternion().setFromEuler(new Euler(pitch, s * twist, s * lean, 'ZXY')),
    )
  const gather = t.kaede
    ? solve(0.092, s > 0 ? 0.11 : 0.093, s > 0 ? -0.295 : -0.23, 1.46, -1.06, 0.04, V(s * 0.81, -0.74, 0.22))
    : t.takeru
      ? solve(0.24, 0.114, -0.135, 0.83, -0.56, 0.04, V(s, -0.39, 0.25))
      : solve(0.259, -0.044, -0.143, 0.36, -0.09, 0.34, V(s * 0.31, -0.42, 0.66))
  const wave = solve(0.49, 0.656, -0.215, PI / 2, -0.12, PI, V(s * 0.9, -0.9, -0.36))
  const cheer = solve(0.421, 0.869, -0.125, 0.48, -0.32, PI, V(s * 0.8, -0.4, -0.14))
  const chant = solve(0.057, 0.421, -0.335, -0.147, 0.133, PI - 0.218, V(0.69 * s, -0.62, -0.09))
  const axis = V(0, 1, 0)
  const joints = [arm, hand, wrist]
  const q = new Quaternion()
  let sign = 0,
    grip = 0
  // Locomotion samples the cast before the squad adds its greeting.
  function seal(cast, fist) {
    sign = cast
    grip = fist
  }
  function gesture(time, weight, cheering, waving) {
    const lift = s > 0 ? Math.max(cheering, waving) : 0
    const raised = lift * lift * (3 - 2 * lift)
    const greeting = waving > 0 && s > 0
    if (sign > 0.001) {
      for (let j = 0; j < 3; j++) joints[j].quaternion.slerp(chant[j], sign * sign)
    }
    if (weight > 0) {
      for (let j = 0; j < 3; j++) {
        q.copy(gather[j]).slerp(greeting ? wave[j] : cheer[j], raised)
        joints[j].quaternion.slerp(q, weight)
      }
      if (greeting) wrist.rotateX(0.33 * weight * raised * sin(time * 9.34))
    }
    // Carry part of the wrist roll through the forearm. Counter-rotate the
    // child in its parent's frame to keep the palm and fingertips on target.
    const twist = wrist.quaternion.y * (wrist.quaternion.w < 0 ? -1 : 1) * 1.12
    hand.rotateY(twist)
    wrist.quaternion.premultiply(q.setFromAxisAngle(axis, -twist))
    const open = weight * mix(t.kaede ? 0.12 : 0, greeting ? 1 : 0, raised)
    const fist = mix(grip, mix(t.takeru ? 1 : 0, greeting ? 0 : 1, raised), weight)
    curl(open, fist, Math.min(sign * (1 - weight), 1 - open - fist))
    bendUpper()
    bendLower()
  }
  return { palm, seal, gesture }
}
