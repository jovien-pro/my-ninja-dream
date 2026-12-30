import {
  V,
  array,
  tint,
  PI,
  TAU,
  sin,
  cos,
  WOOD,
  METAL,
  CLOTH,
  LIGHT,
  cylinder,
  seedGeometry,
} from './geo.js'
import { roofContact } from './roofContact.js'
import { sign } from './ink.js'
const sides = [-1, 1]
const ebony = 0x422623,
  cedar = 0x743c26,
  lacquer = 0xa53423,
  gilt = 0xe6a348,
  iron = 0x373534,
  bone = 0xf5ebd6
const beam = (b, x, y, z, w, h, d, c = cedar, m = WOOD, bevel = 0) => b.box(x, y, z, w, h, d, c, bevel, m)
const stripe = (b, pts, r, c, m = WOOD) => b.pipe(pts, r, c, m, 8)
const variation = (i) => 0.942 + 0.067 * sin(33.32 * i) + 0.055 * cos(i * 24.17)
function planking(b, x, y, z, w, h, d, color, pitch = 0.572) {
  const n = Math.ceil(w / pitch),
    u = w / n
  for (let i = 0; i < n; i++) {
    const t = variation(i + x + z)
    beam(
      b,
      x + (i - (n - 1) * 0.5) * u,
      y,
      z,
      u - 0.009,
      h - 0.01,
      d + t * 0.038,
      tint(color, t),
      WOOD,
      0.019,
    )
  }
}
export function outerWall(b, w) {
  planking(b, 0, 5.75, 2.184, w, 11.44, 0.215, 0xc89657, 0.479)
  for (const y of [1.32, 10.72, 11.53]) {
    beam(b, 0, y, 2.332, w, 0.417, 0.289, 0x966331)
    beam(b, 0, y + 0.224, 2.373, w, 0.077, 0.32, 0xcfa765)
  }
  for (let i = -1; i <= 1; i++) {
    const x = i * 5.3
    beam(b, x, 6.1, 2.381, 0.41, 12.11, 0.368, 0xad6e36)
    beam(b, x, 0.592, 2.433, 0.636, 1.203, 0.419, 0x776b57, 0, 0.044)
  }
}
function lantern(b, x, y, z, r) {
  b.place(x, y, z, 0, () => {
    const shell = array(21, (i) => {
      const t = (i - 10) / 10
      return [t * 1.36 * r, r * (1 - 0.35 * t ** 4)]
    })
    b.lathe(0, 0, 0, shell, (i, j) => tint(0xff5124, j % 2 ? 0.92 : 1), LIGHT, 16)
    for (const [h, w] of shell.filter((v, j) => j % 2 === 0))
      cylinder(b, 0, h - 0.013, 0, w + 0.012, 0.026, 0x982817, 0, 16)
    for (let s of sides) {
      cylinder(b, 0, s * r * 1.37 - 0.079, 0, r * 0.799, 0.158, iron, METAL)
      cylinder(b, 0, s * r * 1.401 - 0.012, 0, r * 0.816, 0.034, gilt, METAL)
    }
    cylinder(b, 0, 1.36 * r, 0, 0.036, 0.837, iron)
    cylinder(b, 0, -1.36 * r - 0.269, 0, 0.047, 0.269, gilt)
    b.lathe(
      0,
      -1.36 * r,
      0,
      [
        [-0.55, 0.145],
        [-0.273, 0.043],
      ],
      lacquer,
      CLOTH,
      12,
    )
  })
}
function crest(b) {
  const ink = 0x932621
  // Painted ornament on the shutters. The strokes meet the seams in the cedar boards.
  b.place(0, 5.18, 0.364, 0, () => {
    b.ring(0, 0, 0, 2.81, 2.81, 0.122, ink, CLOTH, 72, 8)
    const stroke = (pts, r = 0.141) =>
      stripe(
        b,
        pts.map(([x, y]) => V(x, y, 0.021)),
        r,
        ink,
        CLOTH,
      )
    stroke(
      [
        [-2.223, -3.853],
        [-0.72, -0.188],
        [0, 2.038],
        [0.72, -0.188],
        [2.223, -3.853],
      ],
      0.186,
    )
    stroke(
      [
        [-1.85, -3.224],
        [0, -1.729],
        [1.85, -3.224],
      ],
      0.085,
    )
    stroke(
      [
        [0, 1.81],
        [0, 5.01],
      ],
      0.11,
    )
    stroke(
      [
        [-2.15, 3.951],
        [2.15, 3.951],
      ],
      0.119,
    )
    stroke(
      [
        [-0.764, 4.421],
        [0, 4.106],
        [0.764, 4.421],
      ],
      0.057,
    )
    stroke(
      [
        [0, 4.126],
        [0, 5.403],
      ],
      0.061,
    )
  })
}
function leaf(b, s) {
  // Local X spans the whole moving leaf. The tips keep the existing
  // eleven-metre passage open for the collision and wall-running volumes.
  const alpha = 1.154
  b.place(9.63 * s, 0, 138.21, -s * alpha, () => {
    b.place(-4.44 * s, 0, 0, 0, () => {
      beam(b, 0, 5.592, 0, 8.885, 11.135, 0.49, 0x394231)
      for (const f of sides) {
        planking(b, 0, 5.622, 0.248 * f, 8.69, 10.945, 0.109, 0x80a462, 0.534)
        for (const side of sides) {
          beam(b, side * 4.186, 5.631, 0.343 * f, 0.417, 11.134, 0.143, 0x587743, WOOD, 0.034)
          beam(b, side * 4.373, 5.631, 0.387 * f, 0.082, 11.142, 0.151, 0x334937)
        }
        for (const y of [0.465, 10.937]) {
          beam(b, 0, y, 0.352 * f, 8.88, 0.432, 0.21, 0x5b7147)
          beam(b, 0, y, 0.434 * f, 8.764, 0.213, 0.129, iron, METAL)
          for (let j = -7; j <= 7; j++) b.ball(j * 0.557, y, 0.498 * f, 0.058, 0.068, 0.034, gilt, METAL, 6)
        }
      }
      crest(b)
      for (let i = 0; i < 5; i++) {
        const y = 1.167 + i * 2.293
        beam(b, 0, y, -0.379, 8.838, 0.27, 0.25, iron, METAL)
        cylinder(b, s * 4.398, y - 0.419, 0, 0.302, 0.829, iron, METAL)
        for (const d of sides) cylinder(b, s * 4.398, y + d * 0.282, 0, 0.329, 0.053, gilt, METAL)
        beam(b, s * 3.745, y, 0.42, 1.32, 0.267, 0.119, iron, METAL)
        for (let j = 0; j < 3; j++)
          b.ball(s * (3.25 + j * 0.365), y, 0.484, 0.063, 0.071, 0.043, gilt, METAL, 8)
      }
      const latch = -s * 3.63
      beam(b, latch, 2.194, 0.367, 0.562, 0.85, 0.153, iron, METAL, 0.061)
      b.ball(latch, 2.304, 0.464, 0.177, 0.177, 0.102, gilt, METAL, 12)
      b.ring(latch, 2.026, 0.58, 0.236, 0.321, 0.047, 0xce8944, METAL, 16, 6)
    })
  })
}
function lintel(b) {
  const count = 80
  const line = (y, curve, z) =>
    array(count + 1, (i) => {
      const t = (i / count) * 2 - 1,
        q = Math.abs(t)
      return V(
        10.811 * t,
        y + curve * (1 - 0.634 * t * t - 0.391 * q ** 12 - 0.169 * Math.exp(-((q - 0.677) ** 2) / 0.006)),
        z,
      )
    })
  const low = line(11.053, 0.609, 0.017),
    high = line(13.127, 1.396, 0.017)
  const back = (row) => row.map((p) => p.clone().add(V(0, 0, -0.418)))
  b.skin([back(low), low, high, back(high)], (i, j) => [0x8f7a5e, bone, 0xcbba99][j], 0, false, false)
  for (const l of [high, low]) {
    stripe(b, l, 0.119, 0x594e40, METAL)
    stripe(
      b,
      l.map((p) => p.clone().add(V(0, l === high ? -0.146 : 0.146, 0.073))),
      0.043,
      0xba9a5d,
      METAL,
    )
  }
  for (const s of sides) {
    for (let i = 0; i < 3; i++) {
      const x = (7.29 + i * 1.327) * s
      b.ball(x, 12.182, 0.087, 0.111, 0.111, 0.065, 0x805a32, METAL, 10)
    }
    sign(b, s * 4.33, 12.83, 0.099, 2.367, 1.998, s < 0 ? 34 : 23)
  }
  const pts = [
    V(0.43, 13.63, 0.119),
    V(0.29, 13.18, 0.119),
    V(0.127, 12.819, 0.119),
    V(-0.361, 12.45, 0.119),
    V(-0.811, 12.252, 0.119),
  ]
  b.pipe(pts, [0.163, 0.118, 0.098, 0.067, 0.011], 0x281a16, CLOTH, 8)
}
function bracket(b, x, y) {
  for (let i = 0; i < 3; i++) {
    const z = 0.446 + i * 0.259,
      h = y + 0.237 * i
    beam(b, x, h, z, 0.599, 0.247, 1.255, cedar)
    beam(b, x, h, z + 0.579, 0.513, 0.192, 0.172, tint(bone, 0.86))
    beam(b, x, h + 0.13, z + 0.169, 1.264 + 0.477 * i, 0.213, 0.282, lacquer)
    for (const s of sides)
      beam(b, x + s * (0.55 + i * 0.23), h + 0.14, z + 0.182, 0.142, 0.237, 0.339, gilt, METAL)
  }
}
function gallery(b) {
  beam(b, 0, 15.657, 0, 25.516, 1.834, 4.918, 0xc38946)
  for (const s of sides)
    b.place(0, 0, s * 2.47, s < 0 ? PI : 0, () => {
      for (let i = -6; i <= 6; i++) {
        const x = i * 1.927
        beam(b, x, 15.778, 0.084, 1.731, 1.096, 0.154, 0x38271e)
        for (let j = -2; j <= 2; j++) beam(b, x + j * 0.288, 15.812, 0.179, 0.063, 1.11, 0.092, 0xb27636)
        beam(b, x, 15.907, 0.225, 1.743, 0.074, 0.081)
        beam(b, x + 0.879, 15.89, 0.137, 0.169, 1.386, 0.223, lacquer)
      }
      beam(b, 0, 15.192, 0.43, 26.017, 0.186, 1.222, ebony)
      for (let i = -29; i <= 29; i++) beam(b, i * 0.442, 15.478, 0.936, 0.072, 0.612, 0.077, cedar)
      for (const y of [15.372, 15.814]) beam(b, 0, y, 0.936, 25.793, 0.081, 0.123, lacquer)
      for (let i = -7; i <= 7; i++) {
        beam(b, i * 1.822, 15.537, 0.936, 0.129, 0.791, 0.137, cedar)
        b.ball(i * 1.822, 15.951, 0.936, 0.114, 0.125, 0.114, gilt, METAL, 8)
      }
    })
}
export function gatehouse(b, collide, hip, solids) {
  const state = seedGeometry(734512)
  // Fan the stone path out into the wider village avenue, from the last
  // step of the outer trail to the first paving stones inside the walls.
  for (let i = 0; i < 17; i++) {
    const z = 143.37 - i * 0.63,
      w = 0.965 + 0.038 * i
    for (let j = -2; j <= 2; j++) {
      const height = 0.104 + 0.012 * sin(i * 3.35 + j * 6.92)
      beam(b, j * w, -0.037, z, w - 0.009, height, 0.624, tint(0xa58f76, variation(9 * i + j)), 0, 0.038)
    }
    for (let s of sides) beam(b, (w * 2.5 + 0.125) * s, -0.039, z, 0.214, 0.153, 0.63, 0x746657, 0, 0.029)
  }
  b.place(0, 0, 135, 0, () => {
    for (const s of sides) {
      // Keep the passage between the two piers open up to the lintel.
      Object.assign(collide(13.401 * s, 135, 3.61, 3.46, 11.27), { pad: 0.27, cover: 11.355, pier: true })
      Object.assign(collide(s * 20.52, 142.601, 5.87, 0.91, 12.23), {
        a: -0.773 * s,
        pad: 0.13,
        cover: 12.32,
      })
      beam(b, 13.401 * s, 6.703, 0, 7.199, 13.406, 6.32, 0xad743c)
      for (const f of sides) {
        planking(b, 13.401 * s, 6.82, 3.209 * f, 7.121, 13.604, 0.171, 0xc58b46)
        for (let k = 0; k < 6; k++)
          beam(
            b,
            s * (10.406 + k * 1.197),
            0.745,
            3.298 * f,
            1.172,
            1.482,
            0.33,
            tint(0x887662, variation(k)),
            0,
            0.059,
          )
        for (const y of [1.46, 10.64, 13.409]) beam(b, 13.401 * s, y, 3.32 * f, 7.207, 0.287, 0.241, 0x986039)
        for (const a of [10.246, 11.876, 16.494]) {
          beam(b, s * a, 6.86, 3.402 * f, 0.634, 13.724, 0.477, 0x894327, WOOD, 0.051)
          beam(b, s * a, 0.819, 3.462 * f, 0.94, 1.649, 0.592, 0x796959, 0, 0.053)
          for (const y of [1.703, 3.319, 10.48, 12.37]) {
            beam(b, s * a, y, 3.499 * f, 0.737, 0.245, 0.643, iron, METAL)
            b.ball(s * a, y, 3.839 * f, 0.089, 0.092, 0.043, gilt, METAL, 8)
          }
        }
        if (f > 0) {
          beam(b, s * 10.91, 8.935, 4.026, 0.336, 0.34, 1.831, ebony)
          lantern(b, s * 10.91, 7.357, 4.657, 0.608)
        }
      }
      for (let i = -5; i <= 5; i++)
        beam(b, 9.844 * s, 5.641, i * 0.556, 0.123, 11.282, 0.549, tint(0x82421f, variation(i)), WOOD, 0.01)
      // The angled stockade joins the gatehouse to the great outer wall.
      b.place(s * 20.52, 0, 7.601, -0.773 * s, () => {
        beam(b, 0, 5.897, 0, 11.691, 11.797, 1.267, 0x8c5328)
        planking(b, 0, 5.947, 0.736, 11.568, 11.832, 0.26, 0xc6924f, 0.494)
        planking(b, 0, 5.947, -0.724, 11.568, 11.832, 0.21, 0xaa733e, 0.494)
        for (let y of [1.18, 10.67, 11.418]) beam(b, 0, y, 0.88, 11.763, 0.308, 0.31, 0x965f30)
        for (let i = -1; i <= 1; i++) beam(b, i * 4.74, 5.875, 0.991, 0.367, 11.719, 0.249, 0x955c2d)
        beam(b, 0, 11.975, 0, 11.705, 0.495, 2.067, 0x705238)
      })
    }
    const archStart = b.idx.length
    beam(b, 0, 12.763, 0, 33.736, 2.804, 6.341, 0x925425)
    for (let i = -15; i <= 15; i++)
      beam(b, i * 0.623, 11.352, 0, 0.524, 0.203, 6.36, tint(cedar, variation(i)))
    for (const s of sides)
      b.place(0, 0, s * 3.291, s < 0 ? PI : 0, () => {
        beam(b, 0, 13.875, 0, 33.71, 0.427, 0.527, ebony)
        for (const f of sides) {
          const x = 13.474 * f
          beam(b, x, 11.989, 0.142, 4.801, 1.718, 0.372, ebony)
          for (let i = -6; i <= 6; i++) beam(b, x + i * 0.363, 12.006, 0.357, 0.101, 1.567, 0.114, 0xcb8c50)
          for (const y of [11.342, 12.622]) beam(b, x, y, 0.431, 4.627, 0.114, 0.211, lacquer)
          for (const xx of [10.969, 13.764, 16.34]) bracket(b, f * xx, 13.169)
        }
        b.place(0, 0, 0.877, 0, () => lintel(b))
      })
    hip(b, 34.63, 9.57, 14.611, 1.644, 0xae6b33, true)
    gallery(b)
    hip(b, 26.32, 5.926, 16.694, 1.354, 0x875335, true)
    const span = roofContact(b, archStart)
    span.gate = true
    solids.push(span)
  })
  for (const s of sides) {
    const angle = -s * 1.154
    Object.assign(
      collide(s * (9.63 - 4.44 * cos(angle)), 138.21 + s * 4.44 * sin(angle), 4.45, 0.46, 11.19),
      { a: angle, pad: 0.19, cover: 11.24 },
    )
    leaf(b, s)
  }
  seedGeometry(state)
}
