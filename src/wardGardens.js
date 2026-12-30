import { V, tint, cos, sin, WOOD, CLOTH, METAL, LEAF } from './geo.js'
import { province } from './provinces.js'
import { quad } from './ink.js'

// Only the masonry and furnishings have collision. Openings in a garden
// wall are usable even when the planted area almost fills the parcel.
export function gardenFootprint(o) {
  const { num, k } = o
  const narrow = num >= 5
  o.w = k * (narrow ? 3.04 : 3.91)
  o.d = k * (narrow ? 0.84 : 3.31)
  o.h = o.y + 1.52 * o.ky
  o.surface = gardenSurface
}
function gardenSurface(X, Z) {
  const { x, y, z, a, num, k, ky } = this
  const c = cos(a) / k,
    s = sin(a) / k
  const u = (X - x) * c - (Z - z) * s,
    v = (X - x) * s + (Z - z) * c
  const U = Math.abs(u),
    V = Math.abs(v)
  if (num >= 5) {
    const top = num === 6 && Math.abs(u + 1.997) < 0.357 ? 3.2 : num === 7 ? 2.846 : 1.24
    return V < 0.72 ? y + ky * top : -Infinity
  }
  if ((v < -2.6 && U < 3.96) || (u < -3.27 && v < 2.38) || (u > 3.27 && v < 0.728)) return y + k * 1.24
  if (num === 0 && V < 0.752 && U < 2.93) return y + 2.39 * k
  if (num === 1 && U > 0.35 && U < 2.514 && V < 1.967) return y + 0.586 * k
  if (num === 2 && Math.hypot(u + 0.57, v + 0.47) < 0.548) return y + k * 3.1
  if (num === 3 && U < 1.13 && V < 1.13) return y + 1.15 * k
  if (num === 4 && U < 2.497 && Math.abs(v + 0.87) < 1.372) return y + 2.932 * k
  return -Infinity
}
const pair = [-1, 1]
export function garden(plan, num, lod, { b, box, wire, post, stone, flare, plaque }) {
  const { tile, trim, plaster, accent, profile } = province(plan.site.id)
  const arid = profile === 'oasis' || profile === 'mesa' || profile === 'ruin'
  const winter = profile === 'keep' || profile === 'snow'
  const steel = profile === 'mill' || profile === 'metro'
  const pale = 0xffecd4,
    timber = tint(trim, 1.43),
    olive = arid ? 0x87813b : winter ? 0x426651 : 0x5c792e
  const rich = lod === 0,
    near = lod < 2
  const bush = (x, h, z, r, i) => {
    const col = tint(olive, 1.036 + 0.22 * cos(i * 2.387))

    // Soft sprays of leaves at the boundary hide the solid clipped core.
    for (let j = 0; j < (rich ? 13 : near ? 8 : 4); j++) {
      const t = j * 2.4 + i,
        side = V(cos(t) * r * 1.167, 0.103 * r, -sin(t) * r * 1.167)
      const p = V(x + 0.306 * r * sin(t), h + 0.223 * r * cos(j * 2.9), z + 0.306 * r * cos(t))
      const up = V(0.884 * r * sin(t), (0.782 + 0.35 * sin(t * 3.471)) * r, 0.94 * r * cos(t))
      const corners = [
        p.clone().sub(side).sub(up),
        p.clone().add(side).sub(up),
        p.clone().add(side).add(up),
        p.clone().sub(side).add(up),
      ]
      quad(
        b,
        corners,
        corners.map((v) =>
          v
            .clone()
            .sub(p)
            .normalize()
            .add(V(0, 1.36, 0))
            .normalize(),
        ),
        tint(winter && j === 0 ? 0xcbdade : col, 1 + 0.188 * sin(i + j)),
        LEAF,
        j % 2 ? 0.002 : 0.502,
        0.002,
        0.492,
      )
    }
  }
  function wall(x, z, l, angle, hedge) {
    b.place(x, 0, z, angle, () => {
      const top = hedge ? 0.635 : 1.168
      box(0, (top - 1.42) * 0.5, 0, l, top + 1.42, 0.335, tint(plaster, 0.84), 0)
      if (near) box(0, 0.086, 0, l + 0.017, 0.352, 0.387, stone)
      box(0, top + 0.033, 0, l + 0.127, 0.143, 0.544, hedge ? stone : tile, steel ? METAL : 0)
      if (near) {
        for (const side of pair)
          box(side * (l * 0.5 - 0.117), 0.338, 0, 0.203, 2 * top - 0.4, 0.399, trim, WOOD)
        if (!hedge) {
          box(0, top + 0.14, 0, l + 0.171, 0.069, 0.294, trim, WOOD)
          if (rich)
            for (let q = 1; q < l / 0.442; q++)
              box(q * 0.442 - l / 2, top + 0.132, 0, 0.076, 0.097, 0.503, tint(tile, 0.794), 0)
        }
      }
      if (hedge)
        for (let j = 0; j < 6; j++)
          bush(((j - 2.5) * l) / 6, 1.06 + 0.139 * sin(j * 0.823), 0, 0.682 + 0.093 * cos(j * 2.1), j + num)
    })
  }
  if (num === 6) {
    box(0, 0.117, 0, 5.948, 0.714, 1.171, stone)
    box(0, 0.474, 0, 6.037, 0.126, 1.226, trim, WOOD)
    post(-1.97, 0.46, 0, 0.159, 3.55, timber, 17, 6)
    for (let j = 0; j < 6; j++) {
      const a = j * 2.4,
        x = -1.98 + sin(a) * 0.839,
        z = cos(a) * 0.796,
        y = 3.128 + 0.342 * j
      if (near) wire([-1.97, 1.764, 0], [x, y, z], 0.086, timber, 17)
      bush(x, y, z, 0.989 + 0.156 * cos(2.7 * j), j)
    }
    for (let j = 0; j < 3; j++) bush(-2.514 + 0.624 * j, 0.94, 0, 0.482, j)
    for (const s of pair) {
      box(1.072 + s * 1.415, 0.675, 0, 0.184, 0.324, 0.934, timber, WOOD)
      box(1.072 + s * 0.943, 0.946, 0.083, 0.695, 0.112, 0.604, accent, CLOTH)
    }
    box(1.072, 0.844, 0, 3.398, 0.147, 0.977, trim, WOOD)
    if (rich) {
      for (let j = 0; j < 4; j++) box(1.072, 0.936, (j - 1.5) * 0.212, 3.45, 0.052, 0.194, timber, WOOD)
      for (let j = 0; j < 7; j++)
        b.ball(
          -2.668 + 0.259 * j,
          1.2 + 0.073 * cos(j),
          0.177,
          0.098,
          0.099,
          0.098,
          j % 2 ? 0xffbb60 : pale,
          CLOTH,
          4,
        )
    }
    return
  }
  if (num === 7) {
    for (const s of pair) box(s * 2.633, 0.856, -0.497, 0.214, 3.263, 0.182, trim, WOOD)
    box(0, 2.489, -0.49, 5.893, 0.142, 0.222, timber, WOOD)
    box(0, 0.39, -0.36, 5.743, 1.239, 0.487, plaster)
    box(0, 1.013, -0.27, 5.978, 0.151, 0.763, timber, WOOD)
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 0.679
      const c = [accent, accent, 0xe8c389, trim][(i + plan.seed) % 4]
      const sway = 0.103 * sin(i * 3.67)
      b.face(
        V(x - 0.309, 2.373, -0.517),
        V(x + 0.309, 2.373, -0.517),
        V(x + 0.308, 1.302 + sway, -0.319),
        V(x - 0.31, 1.277 + sway, -0.273),
        c,
        CLOTH,
      )
      if (rich) box(x, 2.449, -0.426, 0.037, 0.162, 0.065, timber, WOOD)
    }
    for (const s of pair)
      b.place(0, 2.619, -0.417 + s * 0.386, [s * 0.273, 0, 0], () => box(0, 0, 0, 6.16, 0.128, 0.868, tile))
    if (near) for (const s of pair) flare(s * 2.609, 1.916, 0.061, 0.215)
    return
  }
  if (num === 5) {
    wall(0, 0, 5.86, 0, true)
    return
  }
  wall(0, -2.962, 7.535, 0, num === 1 || num === 3)
  wall(-3.609, -0.378, 5.241, Math.PI * 0.5, num === 2 || num === 4)
  wall(3.609, -1.23, 3.519, Math.PI * 0.5, num === 0)
  if (near) {
    // Uneven stepping stones, planted corners and paired gate posts.
    for (let j = 0; j < 3; j++) {
      const x = 0.15 * sin(j * 4)
      b.lathe(
        x,
        0,
        2.966 - j * 0.657,
        [
          [-0.287, 0.529, 0.34],
          [0.054, 0.483, 0.312],
        ],
        tint(stone, 1.136 + 0.08 * cos(j * 2.42)),
        0,
        7,
      )
    }
    for (const side of pair) {
      for (let q = 0; q < 3; q++) bush(side * (2.217 + 0.583 * q), 0.452, 2.293 - 0.382 * q, 0.632, q)
      if (rich && num !== 1) {
        box(side * 1.623, 0.642, 2.7, 0.169, 2.53, 0.152, trim, WOOD)
        box(side * 1.623, 1.909, 2.7, 0.287, 0.104, 0.261, tile, METAL)
        if (side === -1) flare(-1.623, 1.611, 2.915, 0.154)
      }
    }
  }
  if (num === 0) {
    // Two washing lines, pegged lengths of fabric and a cedar washtub.
    for (const side of pair) {
      box(side * 2.768, 0.945, 0, 0.141, 3.347, 0.151, timber, WOOD)
      box(side * 2.768, 2.459, 0, 0.119, 0.149, 1.566, trim, WOOD)
      const cord = (t) => V(5.58 * t - 2.79, 2.46 - 0.31 * sin(t * Math.PI), 0.6 * side)
      if (near)
        b.pipe(
          Array.from({ length: 7 }, (_, i) => cord(i / 6)),
          0.021,
          trim,
          WOOD,
          3,
        )
      for (let j = 0; j < 5; j++) {
        const color = [accent, 0xdfd5b9, 0x346071, plaster, 0xc45c38][(j + side + 1) % 5]
        const len = 0.966 + 0.56 * sin(3.741 * j + 1.12 * side) + 0.38
        const part = (u, v) => {
          const p = cord((j + 0.076 + u * 0.851) / 5)
          p.z += 0.099 * sin(9 * u + v + side * 2.47) + 0.189 * v * v
          p.y -= len * v + 0.047 * sin(12 * u) * v
          return p
        }
        const n = rich ? 6 : near ? 3 : 1,
          m = rich ? 4 : 1
        for (let q = 0; q < n; q++)
          for (let r = 0; r < m; r++)
            b.face(
              part(q / n, r / m),
              part(q / n, (r + 1) / m),
              part((q + 1) / n, (r + 1) / m),
              part((q + 1) / n, r / m),
              tint(color, (rich && r === 3 ? 0.817 : 1) * (0.931 + 0.095 * sin(q * 2.53))),
              CLOTH,
            )
        if (rich)
          for (const d of [0.126, 0.874]) {
            const p = part(d, 0)
            box(p.x, p.y - 0.043, p.z, 0.042, 0.173, 0.045, timber, WOOD)
          }
      }
    }
    if (near)
      b.lathe(
        2.376,
        0,
        1.28,
        [
          [-0.28, 0.414],
          [0.578, 0.496],
          [0.61, 0.457],
          [0.231, 0.382],
        ],
        0x88603e,
        WOOD,
        10,
      )
  } else if (num === 1) {
    for (const s of pair) {
      const x = s * 1.47
      box(x, 0.087, 0, 1.923, 0.587, 3.914, 0x654730, 0)
      if (near) {
        for (const side of pair) {
          box(x + side * 0.919, 0.162, 0, 0.114, 0.633, 4.027, timber, WOOD)
          box(x, 0.162, side * 1.897, 1.892, 0.633, 0.124, trim, WOOD)
        }
      }
      for (let j = 0; j < (near ? 6 : 4); j++) {
        const z = near ? (j - 2.5) * 0.568 : (j - 1.5) * 0.883
        if (near)
          for (const row of pair) {
            const u = x + 0.461 * row
            bush(u, 0.521, z, 0.357, j + row)
            if (rich && j % 2)
              b.ball(u, 0.764, z, 0.156, 0.124, 0.144, s === 1 ? 0xf3812c : 0xf7cf76, CLOTH, 6)
          }
        else box(x, 0.512, z, 1.646, 0.357, 0.604, olive, CLOTH)
      }
    }
  } else if (num === 2) {
    b.pipe(
      [V(-0.57, -1, -0.47), V(-0.371, 1.19, -0.562), V(-0.841, 2.453, -0.573), V(0.199, 3.76, -0.133)],
      [0.438, 0.336, 0.231, 0.108],
      0x58402f,
      17,
      near ? 7 : 4,
    )
    for (let j = 0; j < 6; j++) {
      const a = 2.3999 * j
      const x = -0.463 + 1.535 * sin(a),
        h = 2.818 + 0.466 * j,
        z = -0.521 + 1.23 * cos(a)
      if (near)
        b.pipe(
          [V(-0.43, 1.343, -0.437), V(x * 0.809, h - 0.39, z * 0.83), V(x, h, z)],
          [0.163, 0.086, 0.041],
          0x624433,
          17,
          4,
        )
      bush(x, h, z, 1.548 + 0.34 * sin(j * 0.968), j + 1)
    }
    if (near)
      for (let j = 0; j < 5; j++) {
        const a = j * 2.433
        b.ball(
          0.883 * sin(a),
          0.214,
          1.193 * cos(a) - 0.493,
          0.442,
          0.442 + 0.183 * cos(j),
          0.433,
          tint(stone, 0.78 + j * 0.037),
          0,
          6,
        )
      }
  } else if (num === 3) {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.628, 1.083],
        [0.243, 1.056],
        [0.438, 0.768],
        [0.977, 0.976],
        [1.098, 1.061],
        [1.121, 0.873],
        [0.571, 0.834],
      ],
      (i, j) => (j === 4 ? tile : tint(stone, 0.82 + 0.141 * cos(i * 3.5))),
      0,
      near ? 14 : 7,
      null,
      false,
    )
    if (near) {
      for (const d of pair) box(d * 1.36, 1.121, 0, 0.156, 3.711, 0.176, trim, WOOD)
      box(0, 2.783, 0, 3.27, 0.152, 0.238, timber, WOOD)
      wire([0, 2.774, 0], [0, 1.578, 0], 0.028, timber, CLOTH)
      b.lathe(
        0,
        1.278,
        0,
        [
          [0, 0.215],
          [0.438, 0.299],
        ],
        0x90623a,
        WOOD,
        9,
      )
    }
    for (const d of pair)
      b.place(0, 2.857, d * 0.531, [d * 0.37, 0, 0], () => box(0, 0, 0, 3.961, 0.135, 1.146, tile))
    box(0, 3.099, 0, 4, 0.196, 0.217, trim, WOOD)
  } else {
    box(0, 0.087, -0.948, 4.96, 0.622, 2.411, trim, WOOD)
    for (const s of pair) {
      for (const t of pair) box(2.221 * s, 1.425, -0.941 + t * 1.075, 0.184, 2.657, 0.191, trim, WOOD)
      b.place(0, 2.946, -0.91 + s * 0.838, [s * 0.257, 0, 0], () => box(0, 0, 0, 5.646, 0.182, 1.814, tile))
    }
    box(0, 3.224, -0.91, 5.77, 0.152, 0.196, trim, WOOD)
    if (near) {
      for (let j = 0; j < 6; j++) {
        const x = (j - 2.5) * 0.722
        box(x, 2.236, 0.209, 0.676, 0.932, 0.029, j === 3 || j === 2 ? accent : tint(accent, 0.78), CLOTH)
        if (rich) plaque(x, 2.239, 0.241, j % 2 === 0 ? 4 : 10, 0.432)
        if (j < 5) box(x + 0.361, 0.634, -0.953, 0.634, 0.361, 0.64, plaster, 0, 0.047)
      }
      if (rich) for (const s of pair) flare(s * 2.313, 2.191, 0.481, 0.236)
      box(0, 1.046, -0.481, 3.967, 0.122, 0.863, timber, WOOD)
    }
  }
}
