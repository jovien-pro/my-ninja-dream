import {
  V,
  array,
  tint,
  rand,
  pick,
  sin,
  cos,
  PI,
  TAU,
  mix,
  STONE,
  SOIL,
  GOLD,
  WOOD,
  CLOTH,
  METAL,
  GLASS,
  CLIFF,
  LIGHT,
} from './geo.js'
import { studio, sides, ink, gold, wood } from './landmarkKit.js'
import { sign } from './ink.js'

export const black = 0x202429,
  oxblood = 0x81341e,
  ivory = 0xfce6bc,
  bronze = 0x9c6632
export function workshop(parent, mat, site, solids) {
  const S = studio(parent, mat, site, solids)
  const { b, beam, post, hit } = S,
    cloud = site.style === 'kumo'
  const ground = cloud ? SOIL : CLIFF
  const paving = cloud ? 0xa9a793 : 0xcb9968,
    edge = cloud ? 0x524739 : 0x805436,
    railColor = cloud ? 0x882e22 : 0x673b25
  const box = (x, y, z, w, h, d, c, m = STONE, k = 0) => b.box(x, y, z, w, h, d, c, k, m)
  const face = (x, y, z, w, h, c, m = GLASS) =>
    b.face(
      V(x - w / 2, y - h / 2, z),
      V(x + w / 2, y - h / 2, z),
      V(x + w / 2, y + h / 2, z),
      V(x - w / 2, y + h / 2, z),
      c,
      m,
    )
  const light = () =>
    rand() < 0.142
      ? pick([0xffc867, 0xd78c46])
      : pick(cloud ? [0x233d49, 0x345264, 0x213341] : [0x372520, 0x472e26, 0x5d4334])
  const course = (r, n, y, fn, shift = 0) => {
    for (let j = 0; j < n; j++) {
      const a = (TAU * (j + shift)) / n
      b.place(r * sin(a), y, r * cos(a), a, () => fn(j, a))
    }
  }
  function lantern(x, y, z, k, c = 0xffa148) {
    b.lathe(
      x,
      y,
      z,
      [
        [-0.61 * k, 0.199 * k],
        [-0.44 * k, 0.371 * k],
        [0.39 * k, 0.37 * k],
        [0.514 * k, 0.314 * k],
        [0.61 * k, 0.223 * k],
      ],
      c,
      LIGHT,
      9,
    )
    for (let f of [-0.61, 0.62]) post(x, y + f * k - 0.061 * k, z, 0.118 * k, 0.275 * k, black, METAL, 8)
    for (let f of [-0.24, 0.249]) post(x, y + f * k, z, 0.037 * k, 0.376 * k, bronze, METAL, 9)
  }
  function wallSign(x, y, z, w, k, index) {
    const pale = index % 3 !== 0
    b.place(x, y, z, 0, () => {
      box(0, 0, 0, w + 0.142, k + 0.188, 0.23, railColor, WOOD, 0.037)
      box(0, 0, 0.141, w, k, 0.08, pale ? ivory : railColor, 14, 0.019)
      sign(b, 0, 0, 0.199, w * 0.91, k * 0.917, index)
      for (let h of sides) box(0, h * (k * 0.5 + 0.108), 0, w + 0.36, 0.115, 0.39, black, METAL)
    })
  }
  function medallion(x, y, z, k, official = false) {
    const c = cloud ? 0xba3c20 : 0x8c3623
    b.place(
      x,
      y,
      z,
      0,
      () => {
        b.place(0, 0, 0, [PI / 2, 0, 0], () => post(0, -0.071, 0, 0.154, 1, c, 14, 32))
        b.ring(0, 0, 0.061, 0.984, 0.984, 0.082, black, METAL, 36, 6)
        b.ring(0, 0, 0.109, 0.913, 0.913, 0.032, 0xf5c15f, GOLD, 36, 5)
        const ink = (path, r = 0.059) =>
          b.pipe(
            path.map(([u, v]) => V(u, v, 0.151)),
            r,
            ivory,
            CLOTH,
            7,
          )
        if (official && cloud) {
          // Raised relief 雷.
          ink(
            [
              [-0.443, 0.641],
              [0.443, 0.641],
            ],
            0.051,
          )
          ink(
            [
              [-0.566, 0.138],
              [-0.566, 0.429],
              [0.566, 0.429],
              [0.566, 0.138],
            ],
            0.044,
          )
          ink(
            [
              [0, 0.64],
              [0, 0.016],
            ],
            0.046,
          )
          for (let s of sides)
            for (let f of [0.271, 0.091])
              ink(
                [
                  [s * 0.151, f],
                  [s * 0.392, f],
                ],
                0.034,
              )
          for (let u of [-0.414, 0, 0.414])
            ink(
              [
                [u, -0.069],
                [u, -0.613],
              ],
              0.049,
            )
          for (let v of [-0.106, -0.333, -0.558])
            ink(
              [
                [-0.427, v],
                [0.427, v],
              ],
              0.044,
            )
        } else if (official) {
          ink(
            [
              [0, 0.661],
              [0, -0.495],
            ],
            0.088,
          )
          ink(
            [
              [-0.435, 0.146],
              [0.435, 0.146],
            ],
            0.081,
          )
          ink(
            [
              [-0.59, -0.426],
              [0.59, -0.426],
            ],
            0.088,
          )
        } else if (cloud) {
          // Three staggered, curled thunderheads.
          const curl = (a, d, r) =>
            array(16, (i) => [a + r * cos((i * PI * 1.52) / 15), d + r * sin((i * PI * 1.52) / 15)])
          ink([...curl(-0.422, 0.089, 0.215), [0.11, -0.126]])
          ink([...curl(0.08, 0.292, 0.195), [0.51, 0.097]])
          ink([...curl(0.396, -0.229, 0.203), [-0.23, -0.431]])
        } else {
          ink([
            [-0.65, -0.327],
            [-0.47, 0.137],
            [-0.223, 0.137],
            [-0.037, -0.327],
            [-0.65, -0.327],
          ])
          ink([
            [-0.086, 0.164],
            [0.064, 0.418],
            [0.307, 0.418],
            [0.667, -0.327],
            [0.13, -0.327],
          ])
        }
      },
      k,
    )
  }
  function door(w, c, arched = false, lit = false) {
    const W = w / 2
    face(0, 1.423, 0.072, w + 0.32, 2.947, black, WOOD)
    if (arched) {
      const lip = array(13, (i) =>
        V((W + 0.082) * cos((i * PI) / 12), 2.741 + 0.54 * W * sin((i * PI) / 12), 0.158),
      )
      for (let i = 0; i < 12; i++) {
        b.tri(V(0, 2.72, 0.085), lip[i], lip[i + 1], lit ? 0xda8b41 : black, WOOD)
        if (i % 2 === 0) b.pipe([V(0, 2.72, 0.105), lip[i]], 0.03, edge, WOOD, 4)
      }
      b.pipe(lip, 0.131, edge, CLIFF, 6)
    }
    for (let s of sides) {
      box(s * (W + 0.081), 1.456, 0.121, 0.229, 2.917, 0.28, edge, WOOD)
      box((s * W) / 2, 1.423, 0.141, W - 0.034, 2.697, 0.155, c, WOOD, 0.032)
      face((s * W) / 2, 1.994, 0.239, W * 0.81, 0.981, lit ? 0xf9b465 : light())
      for (let j of [-1, 0, 1]) box((s * W) / 2 + 0.198 * j, 1.984, 0.284, 0.049, 1.02, 0.054, edge, WOOD)
      for (let y of [0.394, 1.37, 2.55]) box((s * W) / 2, y, 0.272, W - 0.061, 0.084, 0.093, edge, WOOD)
      box(s * 0.174, 1.15, 0.297, 0.057, 0.301, 0.067, gold, GOLD, 0.013)
    }
    box(0, 2.799, 0.22, w + 0.64, 0.214, 0.456, edge, WOOD)
    box(0, 0.141, 0.32, w + 0.74, 0.282, 1.18, paving, CLIFF, 0.074)
  }
  function crossing(x1, z1, x2, z2, y, h, k = 1) {
    const span = Math.hypot(x2 - x1, z2 - z1)
    const at = (t) => V(mix(x1, x2, t), y - 4 * h * t * (1 - t), mix(z1, z2, t))
    b.pipe(
      array(21, (i) => at(i / 20)),
      0.048 * k,
      black,
      WOOD,
      5,
    )
    const n = Math.floor(span / 1.26 / k)
    for (let j = 0; j < n; j++) {
      const a = (j + 0.21) / n,
        q = (j + 0.79) / n,
        p = at(a),
        d = at(q),
        color = pick(cloud ? [0xc64527, 0xe5b152, 0x42989d, ivory] : [0xad4528, 0xde8e29, 0x964f32, ivory])
      const v = at((a + q) / 2).add(V(0.176 * k, -rand(0.72, 1.18) * k, 0.36 * k))
      b.tri(p, v, d, color, CLOTH)
      if (j % 4 === 0) {
        const f = at(a)
        post(f.x, f.y - 1.42 * k, f.z, 1.42 * k, 0.026 * k, black, WOOD, 5)
        lantern(f.x, f.y - 1.53 * k, f.z, 0.49 * k)
      }
    }
  }
  // Choose the step count from the rise. The shallow risers keep the
  // entire flight passable at a walk.
  function climb(x, z, y, length, rise, width, { side = 0, color = paving, rails = true } = {}) {
    const n = Math.ceil(rise / 0.425),
      depth = length / n,
      up = rise / n
    const transform = (u, v) => (side ? [x + side * v, z + u] : [x + u, z - v])
    b.place(x, y, z, side ? (-side * PI) / 2 : 0, () => {
      for (let j = 0; j < n; j++) {
        const t = (j + 0.5) * depth,
          h = (j + 1) * up
        const base = side ? 0 : -y
        box(
          0,
          (h + base) / 2,
          -t,
          width,
          h - base,
          depth + 0.035,
          tint(color, rand(0.834, 1.084)),
          ground,
          0.055,
        )
        box(0, h - 0.096, -t + depth * 0.447, width + 0.034, 0.136, 0.112, tint(color, 1.052), ground)
        const [X, Z] = transform(0, t)
        hit(X, Z, side ? depth / 2 : width / 2, side ? width / 2 : depth / 2, y + h)
      }
      for (let s of sides) {
        const X = s * (width * 0.5 + 0.183)
        const from = (h) => [X, h, 0],
          to = (h) => [X, h + rise, -length]
        for (let i = 0; i < 7; i++) {
          const p = (length * (i + 0.5)) / 7
          box(
            X,
            (rise * (i + 0.5)) / 14 - 0.385,
            -p,
            0.804,
            (rise * (i + 0.5)) / 7 + 0.875,
            length / 7 + 0.05,
            edge,
            ground,
            0.083,
          )
        }
        beam(from(0.131), to(0.131), 0.522, edge, ground, 7)
        if (!rails) continue
        for (let h of [0.73, 1.26]) beam(from(h), to(h), 0.097, railColor, WOOD, 6)
        for (let i = 0; i <= 7; i++) {
          let v = (i / 7) * rise
          post(X, v - 0.15, (-length * i) / 7, 1.61, 0.151, railColor, WOOD, 8)
          post(X, v + 1.41, (-length * i) / 7, 0.13, 0.178, gold, GOLD, 8)
        }
      }
    })
  }
  function pave(x, z, to, w = 12, y = 0, c = paving) {
    const l = Math.abs(to - z),
      n = Math.ceil(l / 2.42),
      d = l / n
    for (let i = 0; i < n; i++) {
      let a = -w / 2
      const Z = Math.min(z, to) + (i + 0.5) * d
      const splits = [a + 1.136, -rand(0.59, 1.75), rand(0.74, 2.27), w / 2 - 1.136, w / 2]
      for (let j = 0; j < splits.length; j++) {
        const q = splits[j]
        box(
          x + (q + a) / 2,
          y + 0.016,
          Z,
          q - a - 0.026,
          0.072,
          d - 0.024,
          tint(c, rand(0.856, 1.109) * (j === 0 || j === 4 ? 0.729 : 1)),
          ground,
        )
        a = q
      }
    }
    for (let s of sides) {
      box(
        x + s * (w / 2 - 1.07),
        y + 0.041,
        (z + to) / 2,
        0.132,
        0.047,
        l,
        cloud ? 0x673f34 : 0x794435,
        ground,
      )
      for (let j = 0; j < Math.ceil(l / 4.2); j++) {
        const width = 4.2,
          Z = Math.min(z, to) + (j + 0.5) * width
        box(x + s * (w / 2 + 0.14), y + 0.078, Z, 0.328, 0.178, width - 0.02, edge, ground, 0.031)
      }
    }
  }
  // Shop fronts and produce are kept at pedestrian scale regardless of tower size.
  function vendor(x, z, y, yaw, kind, k = 1) {
    const c = cloud
      ? pick([0xa82f1d, 0xc55836, 0x246976, 0x273b4f])
      : pick([0x8c3020, 0x315556, 0xc17031, 0xb24320])
    const cloth = kind % 2 === 0 ? 0xd4a652 : ivory
    const cx = sin(yaw),
      cz = cos(yaw)
    b.place(
      x,
      y,
      z,
      yaw,
      () => {
        box(0, 1.559, 0, 5.675, 3.126, 0.287, edge, WOOD)
        for (let q of sides) {
          face(q * 1.36, 1.69, 0.178, 2.47, 2.21, light())
          for (let f of [-1, 0, 1])
            box(q * 1.36 + f * 0.79, 1.802, 0.211, 0.085, 2.313, 0.134, railColor, WOOD)
          box(q * 1.36, 2.35, 0.22, 2.63, 0.092, 0.146, railColor, WOOD)
          post(q * 2.88, 0, 2.174, 3.01, 0.094, edge)
          beam([q * 2.88, 2.531, 2.17], [q * 2.88, 3.582, 0], 0.075, edge, WOOD)
          post(q * 2.88, 0, 2.174, 0.31, 0.141, black, METAL, 8)
          lantern(q * 2.413, 2.337, 2.11, 0.665, kind % 2 ? 0xff9140 : 0xff5727)
          for (let d of [-1, 1]) box(q * 2.21, 0.57, 1.336 + d * 0.49, 0.14, 1.12, 0.14, wood, WOOD)
        }
        box(0, 2.898, 2.187, 6.148, 0.163, 0.175, edge, WOOD)
        for (let j = 0; j < 11; j++) {
          const X = (j - 5) * 0.57
          const cover = [
            [3.69, -0.391],
            [3.281, 0.61],
            [2.958, 1.607],
            [2.955, 2.396],
            [2.548, 2.431],
          ]
          b.skin(
            cover.map(([h, Z], i) =>
              [-1, 0, 1].map((s) => V(X + s * 0.287, h - 0.072 * (1 - s * s), Z + (0.137 * sin(X) * i) / 4)),
            ),
            j % 4 === 0 ? cloth : c,
            CLOTH,
            true,
            false,
          )
        }
        box(0, 0.423, 1.408, 4.841, 0.861, 1.08, wood, WOOD, 0.04)
        box(0, 0.924, 1.398, 5.061, 0.144, 1.318, tint(wood, 1.48), WOOD, 0.031)
        for (let j = 0; j < 5; j++)
          box(0, 0.138 + j * 0.156, 1.947, 4.91, 0.132, 0.07, tint(edge, rand(1, 1.5)), WOOD)
        for (let i = -1; i <= 1; i++) {
          const f = pick(cloud ? [0xea6e23, 0xbc4029, 0xacb83e, 0x56834b] : [0xcc4326, 0xc69c49, 0x968c48])
          b.place(i * 1.56, 1.01, 1.38, [0.116, 0, 0], () => {
            box(0, 0.071, 0, 1.381, 0.169, 0.925, 0xab7744, WOOD)
            for (let q of sides) box(0, 0.211, q * 0.44, 1.38, 0.184, 0.073, edge, WOOD)
            for (let j = 0; j < 8; j++) {
              const X = ((j % 4) - 1.5) * 0.31,
                Z = j < 4 ? -0.16 : 0.16
              if (kind % 3 === 0) {
                const h = rand(0.452, 0.826)
                b.lathe(
                  X,
                  0.163,
                  Z,
                  [
                    [0, 0.121],
                    [0.7 * h, 0.151],
                    [0.83 * h, 0.072],
                    [h, 0.071],
                  ],
                  pick([ivory, 0x456269, 0x9d5534]),
                  14,
                  6,
                )
              } else {
                const r = rand(0.133, 0.182)
                b.ball(X, 0.27, Z, r, r * 0.9, r, tint(f, rand(0.816, 1.1)), 14, 4)
              }
            }
          })
        }
        box(2.404, 3.52, 1.88, 0.124, 0.139, 3.51, edge, WOOD)
        for (let s of sides) post(2.398, 2.808, 3.097 + s * 0.26, 0.706, 0.031, black, METAL, 5)
        b.place(2.404, 2.06, 3.086, PI / 2, () => {
          wallSign(0, 0, 0, 0.802, 1.664, kind)
          b.place(0, 0, -0.19, PI, () => wallSign(0, 0, 0, 0.802, 1.664, kind))
        })
      },
      k,
    )
    hit(
      x + cx * 1.19 * k,
      z + cz * 1.19 * k,
      (Math.abs(cx) > 0.7 ? 1.02 : 2.43) * k,
      (Math.abs(cx) > 0.7 ? 2.43 : 1.02) * k,
      y + 3.06 * k,
    )
  }
  return Object.assign(S, {
    box,
    face,
    light,
    course,
    lantern,
    wallSign,
    medallion,
    door,
    crossing,
    climb,
    pave,
    vendor,
    paving,
    edge,
  })
}
