import { V, array, tint, rand, pick, clamp, sin, cos, PI, TAU, WOOD, CLOTH, METAL, CLIFF } from './geo.js'
import { sides, ink, wood } from './landmarkKit.js'

import { hall } from './landmarkCivil.js'
// Ancient canopy. Trunk ribs and flying buttresses share a common flare at ground level.
function giant(S, x, z, k, index) {
  const { b, disc, post, beam } = S,
    wood = 0x594637
  b.place(
    x,
    0,
    z,
    rand(0, TAU),
    () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-1, 6.17],
          [1, 5.25],
          [5, 4.27],
          [11, 3.54],
          [24, 3.12, 3.12, -0.76],
          [34, 2.52, 2.52, 0.47],
          [48, 1.08],
        ],
        (i, j) => tint(j === 0 ? 0x4f5632 : wood, 0.895 + 0.114 * sin(i * 3 + 0.4 * j)),
        WOOD,
        24,
        (p, a, j) => {
          const g = 1 + 0.096 * cos(8 * a + 0.27 * j) + 0.048 * sin(5 * a)
          p.x *= g
          p.z *= g
        },
      )
      for (let i = 0; i < 8; i++)
        b.place(0, 0, 0, (i * PI) / 4, () => {
          b.pipe(
            [
              V(-0.6, 14, 2),
              V(0.31, 5, 3.47),
              V(0.73, 1.68, 5.53),
              V(0.21, 0.89, 7.31),
              V(-1.09, -0.22, rand(8.9, 13.4)),
            ],
            [0.43, 0.93, 1.24, 0.806, 0.1],
            i % 3 ? wood : 0x525538,
            WOOD,
            7,
          )
          if (i > 4) return
          const h = rand(17, 34),
            w = rand(9, 15)
          b.pipe(
            [
              V(0, h, 1.14),
              V(-1, h + 3, 4),
              V(0.13, h + 4, w * 0.61),
              V(1.48, h + 6.6, w),
              V(-1.08, h + 11, 1.36 * w),
            ],
            [1.84, 1.56, 1.07, 0.62, 0.16],
            wood,
            WOOD,
            7,
          )
          for (let j = 0; j < 2; j++) {
            const D = rand(3, h * 0.877),
              Z = w * (0.728 + 0.21 * j)
            b.pipe(
              array(11, (q) =>
                V(
                  0.487 + j * 0.864 + 0.63 * sin(q * 0.54 + j),
                  h + 5.88 - D * q * 0.1,
                  Z + 0.37 * cos(q * 0.75),
                ),
              ),
              [0.16, 0.145, 0.12, 0.12, 0.11, 0.08, 0.07, 0.06, 0.05, 0.033, 0.01],
              0x52632d,
              WOOD,
              4,
            )
          }
          for (let j = 0; j < 3; j++)
            b.ball(
              1.22,
              h + 9 + j * 2,
              w * (1.07 + 0.216 * j),
              rand(5, 8),
              rand(2, 4.5),
              rand(6, 9),
              pick([0x45672e, 0x557039, 0x2d5537, 0x48753e]),
              CLIFF,
              8,
              (p, a, v) => (p.y += 0.77 * sin(a * 5 + v * 0.45)),
            )
        })
    },
    k,
  )
  disc(x, z, k * 4.77, k * 43)
  if (index % (S.full ? 2 : 4) === 0) S.tree(x, z, 36 * k, 22 * k, false, false)
}
function fence(S) {
  const { b, post, box, beam, hit } = S
  for (let s of sides) {
    const z = 34
    hit(s * 43.2, z, 39.6, 0.18, 7.18)
    for (let j = 0; j <= 16; j++) {
      const x = s * (3.66 + j * 4.96)
      post(x, 0, z, 7.14, 0.161, 0x354c41, METAL, 7)
      beam([x, 7, z], [x, 7.85, z + 0.64], 0.106, ink, METAL)
    }
    for (let h of [0.346, 6.75, 7.05, 7.43, 7.84])
      beam(
        [s * 3.66, h, z + Math.max(0, h - 7) * 0.8],
        [s * 83, h, z + Math.max(0, h - 7) * 0.8],
        h > 7 ? 0.035 : 0.137,
        ink,
        METAL,
      )
    for (let dir of sides)
      for (let i = -9; i < 113; i++) {
        let x = i * 0.76
        const x0 = clamp(x, 0, 79.34),
          x1 = clamp(x + 6.36, 0, 79.34)
        if (x1 - x0 < 0.08) continue
        const point = (u) => V((3.66 + u) * s, 3.52 + dir * (u - x - 3.18), z)
        const a = point(x0),
          d = point(x1),
          w = V(0.055, 0, 0)
        b.face(a, d, d.clone().add(w), a.clone().add(w), ink, METAL)
      }
    box(s * 3.65, 4.1, z, 0.857, 8.2, 0.857, 0x415850, METAL)
    for (let q of [0, 1, 2]) {
      const x = s * (6.26 + 19.81 * q)
      box(x, 3.94, z + 0.29, 3.32, 2.094, 0.12, ink, METAL)
      box(x, 3.94, z + 0.367, 3.107, 1.91, 0.068, 0xc79423, METAL)
      b.tri(V(x - 1.11, 3.19, z + 0.419), V(x + 1.11, 3.19, z + 0.419), V(x, 4.81, z + 0.419), ink, CLOTH)
      b.ball(x, 3.964, z + 0.47, 0.144, 0.391, 0.078, 0xffcb37, CLOTH, 8)
      b.ball(x, 3.42, z + 0.47, 0.113, 0.113, 0.08, 0xffcb37, CLOTH, 8)
    }
    const x = s * 0.775
    box(x + 0.389, 8.39, z + 0.727, 0.263, 2.15, 0.203, 0xe9d9a1, CLOTH)
    beam([x - 0.57, 8.08, z + 0.72], [x + 0.34, 9.42, z + 0.72], 0.143, 0xe9d9a1, CLOTH)
    box(x + 0.062, 8.054, z + 0.72, 1.547, 0.241, 0.205, 0xe9d9a1, CLOTH)
  }
  box(0, 8.42, 34, 10.6, 2.89, 1.18, 0x924136, WOOD)
  for (let y of [6.93, 9.92]) box(0, y, 34, 11.38, 0.331, 1.56, ink, METAL)
}
export function forest(S) {
  const { site, b, crag, rock, full, clump, trail, pine, tree, flush } = S
  const hidden = site.id === 'shikkotsu'
  if (!hidden) {
    fence(S)
    hall(S, 0, -94, 1.77, 3, 0, 0x593e37, 0x3e523e)
  } else {
    S.pool(0, -29, 36, 49, 0x53967b)
    S.gate(0, 6, 2)
  }
  for (let s of sides) {
    for (let j = 0; j < (full ? 11 : 9); j++) {
      let x = s * (j % 2 ? rand(29, 48) : rand(11, 21)),
        z = 59 - j * 14.64 + rand(-4, 4)
      if (j === 2) z = 21
      giant(S, x, z, rand(0.71, 1.42), j)
    }
    for (let j = 0; j < (full ? 30 : 14); j++) pine(s * rand(41, 104), rand(-127, 68), rand(24, 56))
    for (let j = 0; j < 19; j++) {
      let x = s * rand(6.6, 33),
        z = rand(-89, 64)
      if (z > 30 && z < 39) continue
      rock(x, z, rand(0.76, 3.68), 0x526344, 0.01, true)
    }
    for (let j = 0; j < 126; j++)
      clump(s * rand(2.7, 30), rand(-74, 63), rand(0.56, 2.13), 0, pick([0x7d9139, 0x516f31, 0x5d7430]))
    flush()
  }
  trail(0, 81, 29, 5.74, 0.083, 0x887554)
  return { x: 0, z: 53, yaw: 0, pitch: -0.116 }
}
function frog(S, x, z, y, k, c) {
  const { b, beam } = S,
    light = tint(c, 1.27),
    shadow = tint(c, 0.6)
  b.place(
    x,
    y,
    z,
    0,
    () => {
      const bulge = (x, y, z, rx, ry, rz, a = c, n = 14) => b.ball(x, y, z, rx, ry, rz, a, CLIFF, n)
      bulge(0, 2.35, -0.67, 3.84, 3.06, 3.484)
      bulge(0, 2.47, 0.65, 2.78, 2.48, 2.59, light)
      bulge(0, 4, 0.43, 4.21, 1.41, 3.55)
      bulge(0, 4.91, 0.4, 4.28, 1.67, 3.63)
      for (let i = 0; i < 4; i++)
        b.pipe(
          array(23, (j) => {
            const a = (j - 11) * 0.082
            return V(
              (3.26 - 0.16 * i) * sin(a),
              1.25 + 0.51 * i + 0.55 * sin(a) ** 2,
              (3.03 + 0.14 * sin(i * 0.75)) * cos(a),
            )
          }),
          0.094,
          light,
          CLIFF,
        )
      for (let s of sides) {
        bulge(3.35 * s, 1.85, -1.23, 1.93, 1.97, 2.561)
        bulge(3.53 * s, 0.58, 0.34, 1.356, 0.65, 2.015)
        b.pipe(
          [
            V(s * 3.42, 3.97, 0.092),
            V(s * 3.17, 2.64, 1.47),
            V(s * 3.02, 1.21, 2.24),
            V(s * 2.85, 0.56, 2.9),
          ],
          [0.832, 0.91, 0.68, 0.479],
          c,
          CLIFF,
          11,
        )
        for (let j = 0; j < 4; j++) {
          const tip = V(s * (1.69 + j * 0.8), 0.284, 3.841 - 0.148 * (j - 1) ** 2)
          b.pipe(
            [V(s * 2.84, 0.5, 2.9), V(s * (2.45 + j * 0.39), 0.472, 3.304), tip],
            [0.331, 0.237, 0.126],
            light,
            CLIFF,
          )
          bulge(tip.x, tip.y, tip.z, 0.31, 0.248, 0.347, c, 8)
        }
        bulge(2.34 * s, 5.952, 0.87, 1.432, 1.414, 1.471)
        bulge(2.42 * s, 6.013, 1.667, 1.286, 1.13, 1.126, shadow)
        bulge(2.42 * s, 6.112, 1.811, 1.132, 0.981, 1.118, 0xaa833f)
        bulge(2.42 * s, 6.072, 2.382, 1.021, 0.76, 0.645, 0xe1b754)
        bulge(2.44 * s, 6.006, 2.868, 0.865, 0.307, 0.214, 0x2b2a1c)
        bulge(2.145 * s, 6.172, 3.072, 0.106, 0.082, 0.046, 0xece7b9, 8)
        b.pipe(
          array(19, (j) =>
            V(
              s * (2.41 - 1.48 * cos((j * PI) / 18)),
              5.86 + 1.39 * sin((j * PI) / 18),
              1.946 + 0.41 * sin((j * PI) / 18),
            ),
          ),
          0.212,
          light,
          CLIFF,
        )
        bulge(0.843 * s, 5.322, 3.73, 0.311, 0.219, 0.246, shadow, 10)
        for (let j = 0; j < 7; j++) {
          let a = j * 0.173 + 0.466
          bulge(
            s * 4.08 * sin(a),
            4.98 + 0.24 * cos(j * 3),
            0.4 + 3.53 * cos(a),
            0.149,
            0.204,
            0.163,
            light,
            8,
          )
        }
      }
      const lip = (j, t) => {
        const a = (j - 20) * 0.074
        return V(4.23 * sin(a), 4.26 + 0.332 * sin(a) ** 2 + t, 0.39 + 3.657 * cos(a))
      }
      b.pipe(
        array(41, (j) => lip(j, 0.197)),
        0.183,
        light,
        CLIFF,
        7,
      )
      b.pipe(
        array(41, (j) => lip(j, -0.163)),
        0.154,
        light,
        CLIFF,
        7,
      )
      b.pipe(
        array(41, (j) => lip(j, 0.012)),
        0.101,
        0x3d3d2c,
        CLIFF,
        7,
      )
      bulge(0, 4.28, 4, 0.74, 0.38, 0.28, shadow)
    },
    k,
  )
  S.disc(x, z, k * 3.83, y + 5.7 * k)
}
function lotus(S, x, z, k, c, y = 0.258) {
  const { b } = S
  b.place(
    x,
    y,
    z,
    rand(0, TAU),
    () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-0.073, 1.7],
          [0.014, 1.788],
          [0.147, 1.713],
          [0.067, 0.14],
        ],
        0x658442,
        CLIFF,
        16,
        (p, a) => (p.y += 0.058 * cos(a * 3)),
      )
      for (let i = 0; i < 14; i++)
        b.place(0, 0, 0, i * 2.399, () => {
          const v = i / 14,
            h = 1.4 - 0.83 * v,
            r = 0.354 + 0.778 * v
          b.skin(
            array(6, (j) => {
              const f = j / 5
              return [-1, 0, 1].map((s) =>
                V(
                  s * 0.34 * sin(f * PI),
                  0.105 + h * f * f + Math.abs(s) * 0.14 * sin(f * PI),
                  r * (f + 0.18 * sin(f * PI)),
                ),
              )
            }),
            (q, j) => tint(c, 0.82 + 0.074 * j),
            CLOTH,
            true,
            false,
          )
        })
      b.ball(0, 0.723, 0, 0.261, 0.31, 0.262, 0xffb837, CLOTH, 8)
    },
    k,
  )
}
export function toad(S) {
  const { b, site, tree, pine, crag, rock, pool, falls, post, clump, full, flush } = S
  pool(0, -2, 76, 51, 0x68a596)
  crag(0, -32, 23, 20, 6.18, 0xb88548, 0xb7af62)
  frog(S, 0, -32, 6.17, 4.24, 0x918351)
  falls(0, -11.67, 0.31, 23.82, 5.72)
  for (let s of sides) {
    for (let j = 0; j < 16; j++) {
      const a = (PI * (j + 1)) / 17,
        r = rand(76, 117),
        x = s * sin(a) * r,
        z = -21 - r * cos(a),
        h = rand(17, 79)
      if (x * s < 31 && z > 30) continue
      const c = pick([0xc3b277, 0xb2ab6a, 0xc08862, 0xbb9766])
      crag(x, z, 12, 11, h, c, 0x7a9338)
      if (j % 3 === 0) tree(x, z, rand(9, 19), h, false, false)
      for (let i = 0; i < 2; i++) {
        const X = x * 0.81 + rand(-7, 7),
          Z = z * 0.74 + rand(-7, 7),
          H = rand(5, 19),
          w = rand(1.25, 2.77)
        b.lathe(
          X,
          0,
          Z,
          [
            [0, 1.16 * w],
            [H * 0.24, w * 0.69],
            [H * 0.72, 0.45 * w],
            [H * 0.96, w],
            [H, 1.46 * w],
          ],
          0xe4c38b,
          CLIFF,
          9,
        )
        b.lathe(
          X,
          H,
          Z,
          [
            [-0.12 * w, 1.52 * w],
            [0, 2.91 * w],
            [0.35 * w, 3.33 * w],
            [0.86 * w, 2.66 * w],
            [1.51 * w, 0.44 * w],
          ],
          (i, j) => (j < 2 ? 0xdfb57b : tint(i % 4 ? 0xc7653c : 0xed963a, 0.913 + j * 0.05)),
          CLIFF,
          16,
          (p, a) => (p.y += 0.41 * cos(a * 3)),
        )
        S.disc(X, Z, w * 0.68, H)
      }
    }
    for (let j = 0; j < (full ? 4 : 2); j++) {
      const x = s * (13 + 6.45 * j),
        z = 19 - j * 16,
        k = 0.83 + j * 0.17
      crag(x, z, 6, 6, 1.47)
      frog(S, x, z, 1.45, k, 0x7e8f4e)
    }
    for (let j = 0; j < (full ? 28 : 17); j++) {
      let a = rand(0.066, 2.75),
        r = rand(0.42, 0.951)
      lotus(
        S,
        s * 76 * r * sin(a),
        -2 + 51 * r * cos(a),
        rand(0.56, 2.52),
        pick([0xe27e8d, 0xf5c1a8, 0xe99851]),
      )
    }
    for (let j = 0; j < 58; j++) {
      const a = rand(0.11, 1.93),
        r = rand(1, 1.21)
      clump(s * 76 * r * sin(a), -2 + 51 * r * cos(a), rand(0.69, 3.12))
    }
    flush()
  }
  for (let j = 0; j < 15; j++)
    crag(2 * sin(j * 0.46), 47 - j * 3.89, 2.82, 2.55, 0.47 + 0.113 * sin(j), 0xaf8b52, 0xc4b072)
  return { x: 0, z: 61, yaw: 0, pitch: -0.119 }
}
