import { finalGorge } from './landmarkGorge.js'
import { V, array, tint, rand, clamp, sin, cos, PI, TAU, mix, CLIFF } from './geo.js'
import { shale, moss, sides } from './landmarkKit.js'
const graphite = 0x5a6668,
  patina = 0x7f908a,
  lit = 0x9ca49a,
  deep = 0x3e4c4a
// The two guardians wear different ceremonial helms and coats of stone scales.
// The torso, hands, folded hems and facial planes are modelled in statue space.
function carvedFace(S, crest) {
  const { b, box, beam, post, rail } = S
  const gaussian = (v, d) => Math.exp(-(v * v) / (d * d))
  const profile = [
    [-4.78, 0.74, 1.31, 1.14],
    [-4.55, 1.72, 2.52, 0.68],
    [-3.14, 3.04, 3.55, 0.09],
    [-1.46, 3.41, 3.82, 0],
    [-0.37, 3.67, 3.96, 0],
    [1.87, 3.75, 4.14, 0],
    [3.57, 3.22, 3.72, 0],
    [4.3, 1.52, 1.97, 0],
  ]
  function face(a, y) {
    let j = 0
    while (j < profile.length - 2 && profile[j + 1][0] < y) j++
    const p = profile[j],
      q = profile[j + 1],
      f = clamp((y - p[0]) / (q[0] - p[0]))
    const x = mix(p[1], q[1], f) * sin(a),
      z = mix(p[2], q[2], f) * cos(a) + mix(p[3], q[3], f)
    const t = Math.abs(x)
    const brow = 0.35 + 0.26 * t
    const ridge = 0.59 * gaussian(y - brow, 0.349) * gaussian(t - 1.6, 1.71)
    const orbit = 0.48 * gaussian(y - brow + 0.652, 0.383) * gaussian(t - 1.5, 1.05)
    const nose =
      0.72 * gaussian(t, 0.413) * gaussian(y + 0.43, 1.28) +
      0.76 * gaussian(x, 0.521) * gaussian(y + 1.23, 0.431)
    const cheeks = 0.327 * gaussian(t - 2.041, 1.19) * gaussian(y + 0.83, 0.765)
    const mouth = -2.446 - 0.19 * (t / 1.53) ** 2
    const lips =
      0.324 * gaussian(t, 1.196) * (gaussian(y - mouth - 0.161, 0.134) + gaussian(y - mouth + 0.198, 0.185))
    const chin = 0.439 * gaussian(y + 3.99, 0.645) * gaussian(t, 1.392)
    const relief = ridge - orbit + nose + cheeks + lips + chin
    return V(x, y, z + relief * clamp(cos(a) * 3))
  }
  const width = S.full ? 91 : 59,
    height = S.full ? 64 : 48
  const rows = array(height, (j) =>
    array(width, (i) => face((i / (width - 1) - 0.5) * 4.41, -4.78 + (9.08 * j) / (height - 1))),
  )
  b.skin(
    rows,
    (i, j) => {
      const p = rows[j][i],
        x = Math.abs(p.x),
        y = p.y
      const occlusion =
        0.313 * gaussian(y + 0.27 - 0.26 * x, 0.335) * gaussian(x - 1.43, 1.1) +
        0.32 * gaussian(y + 1.53, 0.145) * gaussian(x, 0.7) +
        0.21 * gaussian(y + 2.446 + 0.19 * (x / 1.53) ** 2, 0.18) * gaussian(x, 1.24)
      return tint(lit, 0.961 - occlusion + 0.033 * sin(i * 7.42 + j * 1.93))
    },
    CLIFF,
    true,
    false,
  )
  b.ball(0, 0.32, -1.03, 3.87, 4.22, 3.19, patina, CLIFF, 14)
  for (let s of sides) {
    b.ball(s * 3.47, -0.381, 0.115, 0.666, 1.23, 0.693, lit, CLIFF, 10)
    const stroke = (y0, slant, curve, r, c, lo, hi) => {
      const pts = array(17, (i) => {
        const f = i / 16,
          x = s * mix(lo, hi, f),
          y = y0 + slant * f + curve * sin(f * PI)
        return face(Math.asin(clamp(x / (y < -1 ? 3.199 : 3.64), -0.999, 0.999)), y).add(V(0, 0, 0.068))
      })
      b.pipe(
        pts,
        array(17, (i) => r * (0.09 + 0.912 * sin((PI * i) / 16) ** 0.532)),
        c,
        CLIFF,
        6,
      )
    }
    stroke(0.408, 0.682, 0.262, 0.225, graphite, 0.317, 2.732)
    stroke(-0.283, 0.397, 0.206, 0.131, deep, 0.53, 2.4)
    stroke(-0.283, 0.397, -0.202, 0.111, patina, 0.53, 2.4)
    stroke(-2.436, -0.291, 0.036, 0.087, deep, 0.001, 1.31)
    stroke(-1.48, -0.062, -0.058, 0.083, graphite, 0.09, 0.699)
    b.pipe(
      [V(s * 3.06, 2.01, 2.81), V(s * 3.66, 0.35, 1.83), V(s * 3.61, -2.14, 1.66), V(s * 3.13, -3.84, 0.386)],
      [0.782, 0.81, 0.65, 0.089],
      graphite,
      CLIFF,
      8,
    )
  }
  b.lathe(
    0,
    0,
    0,
    [
      [1.42, 3.94, 4.44],
      [1.62, 4.24, 4.51],
      [3, 4.314, 4.876],
      [3.312, 4.23, 4.541],
      [4.6, 3.748, 4.32],
      [5.43, 1.58, 2.44],
    ],
    (i, j) => (j === 1 || j === 3 ? lit : patina),
    CLIFF,
    22,
  )
  b.place(0, 2.47, 4.68, [0, 0, PI / 4], () => box(0, 0, 0, 1.58, 1.58, 0.4, lit, CLIFF, 0.13))
  b.ring(0, 2.47, 4.961, 0.44, 0.44, 0.12, graphite, CLIFF, 16, 6)
  if (crest) {
    // Forked antlers and a ribbed shikoro neck guard.
    for (let s of sides) {
      b.pipe(
        [V(0.22 * s, 2.99, 4.36), V(s * 2.7, 3.8, 4.42), V(4.54 * s, 5.08, 3.61), V(s * 5.73, 7.36, 2.96)],
        [0.581, 0.65, 0.49, 0.032],
        lit,
        CLIFF,
        8,
        false,
      )
      b.pipe(
        [V(s * 2.73, 3.88, 4.26), V(s * 3.09, 5.711, 3.43), V(s * 2.97, 6.627, 3.14)],
        [0.55, 0.329, 0.046],
        lit,
        CLIFF,
        6,
      )
    }
    for (let j = 0; j < 4; j++)
      b.skin(
        array(3, (k) =>
          array(24, (i) => {
            const a = 1 + (i * 4.29) / 23,
              r = 4.22 + j * 0.37 + k * 0.22
            return V(sin(a) * r, 2.38 - j * 1.17 - 0.657 * k, cos(a) * r)
          }),
        ),
        (i, k) => (k === 2 ? graphite : patina),
        CLIFF,
        true,
        false,
      )
    rail(0, 4.54, 0, 3.88, 4.51, 0.252, lit, CLIFF)
    b.pipe(
      [V(0, 4.98, 0), V(0, 6.6, -1.28), V(0, 6.92, -4.39), V(0.331, 5.27, -7.12), V(-1.31, -0.27, -8.447)],
      [0.96, 1.37, 1.519, 1.583, 0.279],
      graphite,
      CLIFF,
      9,
    )
  } else {
    post(0, 4.611, 0, 1.67, 1.59, lit, CLIFF)
    b.ball(0, 6.1, -0.28, 1.95, 1.67, 2.3, graphite, CLIFF, 12)
    for (let j = 0; j < 15; j++) {
      const a = 0.942 + (4.398 * j) / 14
      const at = (d, h) => V(d * sin(a), h, d * cos(a))
      b.pipe(
        [
          at(2.4, 4.19),
          at(4.47, 3.29),
          at(5.62, -0.661),
          at(5.21 + 1.4 * cos(j * 1.35), -5.31),
          at(5.48 + 1.43 * sin(j * 3), -10.3 + 2.07 * cos(j * 2.48)),
        ],
        [1, 1.37, 1.24, 1.61, 0.045],
        tint(patina, 0.83 + 0.17 * cos(j * 2.36)),
        CLIFF,
        7,
      )
    }
    for (let j = 0; j < 8; j++) {
      const a = (TAU * j) / 8
      b.pipe(
        [
          V(1.6 * sin(a), 4.61, 1.6 * cos(a)),
          V(2.21 * sin(a), 6.153, 2.04 * cos(a)),
          V(0.24 * sin(a), 7.92, 0.24 * cos(a)),
        ],
        [0.469, 0.5, 0.195],
        patina,
        CLIFF,
        6,
      )
    }
  }
}
function guardian(S, x, z, side, scale, crest) {
  const { b, box, rail, beam, disc, crag, post } = S
  const low = crest ? 0x71807f : 0x788783
  crag(x, z, 15.2 * scale, 13.43 * scale, 4.32 * scale, shale, moss)
  disc(x, z, 8.35 * scale, 47.375 * scale)
  b.place(
    x,
    4.12 * scale,
    z,
    -Math.sign(side) * 0.976 * Math.min(1, Math.abs(side)),
    () => {
      b.lathe(
        0,
        0,
        0,
        [
          [0, 10.89, 8.62],
          [0.543, 11.31, 8.86],
          [1.21, 10.03, 7.93],
        ],
        graphite,
        CLIFF,
        16,
        null,
        false,
      )
      for (let s of sides) {
        const x = 4.1 * s,
          z = 1.98 * s
        b.ball(x, 2.29, z + 1.02, 2.88, 1.39, 4.71, low, CLIFF, 12)
        b.pipe(
          [V(x, 2.66, z), V(x, 6.18, z - 0.34), V(x, 10.33, z + 0.96), V(s * 2.68, 16.91, 0)],
          [2.12, 2.38, 2.96, 3.421],
          graphite,
          CLIFF,
          10,
        )
        for (let i = 0; i < 4; i++) rail(x, 4 + i * 1.192, z - 0.2, 2.34, 2.36, 0.126, lit, CLIFF, 13)
      }
      b.lathe(
        0,
        0,
        0,
        [
          [8.1, 7.34, 5.42],
          [11, 7.94, 5.16],
          [18.9, 5.17, 4.1],
          [21, 6.35, 4.1],
          [27, 8.21, 4.87],
          [29.24, 8.33, 4.69],
          [31.26, 4.2, 3.34],
        ],
        low,
        CLIFF,
        18,
      )
      for (let j = 0; j < 8; j++) {
        const y = j < 4 ? 9.6 + 2.23 * j : 20.33 + 1.827 * (j - 4),
          r = j < 4 ? 8.063 - 0.51 * j : 6.952 + 0.49 * (j - 4),
          d = j < 4 ? 5.64 - 0.24 * j : 4.7 + 0.236 * (j - 4)
        b.lathe(
          0,
          y,
          0,
          [
            [0, r, d],
            [0.273, r + 0.119, d + 0.096],
            [0.486, r - 0.129, d],
            [2.171, r - 0.35, d - 0.16],
          ],
          (i, k) => (k === 0 ? graphite : k === 1 ? lit : patina),
          CLIFF,
          18,
          null,
          false,
        )
        for (let s of sides)
          for (let k = 0; k < 3; k++) {
            const f = 0.28 + 0.281 * k
            b.ball(s * r * f, y + 0.98, d * Math.sqrt(1 - f * f), 0.22, 0.298, 0.21, graphite, CLIFF, 6)
          }
      }
      b.lathe(
        0,
        18,
        0,
        [
          [0, 6.428, 4.611],
          [2.31, 6.19, 4.471],
        ],
        graphite,
        CLIFF,
        15,
      )
      b.ring(0, 19.3, 4.47, 1.137, 1.13, 0.3, lit, CLIFF, 18)
      for (let s of sides) {
        b.place(s * 6.92, 27.8, 0, [0, 0, -s * 0.246], () => {
          for (let j = 0; j < 4; j++) {
            box(0, 1 - j * 1.51, 0, 6.08, 1.96, 8.68, tint(low, 1 - 0.063 * j), CLIFF, 0.38)
            box(0, 0.436 - j * 1.51, 0.08, 6.09, 0.24, 8.77, lit, CLIFF, 0.08)
          }
        })
      }
      post(0, 28.67, 0, 6.74, 2.897, patina, CLIFF, 12)
      for (let i = 0; i < 3; i++)
        rail(0, 30.73 + i * 0.713, 0, 4.96 - 0.42 * i, 3.98 - 0.26 * i, 0.55, graphite, CLIFF)
      b.place(0.3, 36.57, 0.707, [0.104, -side * 0.205, 0.033 * side], () => carvedFace(S, crest))
      // A bent elbow braces the wrist of the raised seal. Two straight fingers,
      // two curled fingers and a diagonal thumb are carved separately.
      for (let s of sides) {
        const raised = s === Math.sign(side)
        const elbow = V(8.13 * s, 19.38, 5.987)
        const wrist = V(s * 1.517, raised ? 26.66 : 22.69, raised ? 8.31 : 9.19)
        b.pipe([V(7 * s, 27.44, 0), V(8.317 * s, 23.41, 2.82), elbow], [3.06, 2.68, 2.11], low, CLIFF, 10)
        b.ball(elbow.x, elbow.y, elbow.z, 2.33, 2.34, 2.44, graphite, CLIFF, 10)
        const at = (t) => elbow.clone().lerp(wrist, t)
        b.pipe([elbow, at(0.2), at(0.78), wrist], [2.21, 2.116, 1.58, 1.227], low, CLIFF, 11)
        for (let t of [0.18, 0.28, 0.65, 0.78])
          b.pipe([at(t), at(t + 0.068)], 2.36 - 0.875 * t, lit, CLIFF, 12)
        if (raised) {
          b.ball(wrist.x, 28.373, 8.493, 1.584, 2.25, 1.301, lit, CLIFF, 12)
          for (let k = 0; k < 4; k++) {
            const X = wrist.x + s * (k - 1.5) * 0.696,
              Y = 29.282
            if (k < 2) {
              const top = 34.42 - 0.6 * k
              b.pipe(
                [
                  V(X, Y, 8.582),
                  V(X, 31.242, 8.74),
                  V(X - 0.174 * s, top - 0.56, 8.718),
                  V(X - 0.208 * s, top, 8.59),
                ],
                [0.478, 0.432, 0.39, 0.295],
                lit,
                CLIFF,
                8,
              )
              b.ball(X - 0.208 * s, top, 8.59, 0.316, 0.391, 0.321, lit, CLIFF, 8)
            } else
              b.pipe(
                [V(X, Y - 0.41, 8.72), V(X, 30.493, 9.279), V(X, 30.34, 10.02), V(X, Y - 0.49, 10.167)],
                [0.458, 0.49, 0.427, 0.37],
                lit,
                CLIFF,
                8,
              )
          }
          b.pipe(
            [
              V(wrist.x - s, 27.637, 9.094),
              V(wrist.x - 0.7 * s, 28.418, 10.356),
              V(wrist.x + 0.67 * s, 29.153, 10.84),
            ],
            [0.651, 0.607, 0.48],
            lit,
            CLIFF,
            8,
          )
        } else {
          b.ball(-s * 0.41, 23.83, 9.71, 2.27, 1.62, 1.4, lit, CLIFF, 12)
          for (let i = 0; i < 4; i++)
            b.pipe(
              [
                V(0, 22.968 + i * 0.608, 10.127),
                V(-2.184 * s, 23.17 + i * 0.602, 10.743),
                V(-3.161 * s, 23.56 + i * 0.593, 9.605),
              ],
              [0.538, 0.412, 0.322],
              lit,
              CLIFF,
              8,
            )
        }
      }
    },
    scale,
  )
}
export function ravine(S) {
  if (S.site.style === 'valley') return finalGorge(S, guardian)
  const { site, b, full, flush, crag, rock, steps, tree, pine, trail, clump, pool, falls, lantern, disc } = S
  const single = site.style === 'statue'
  const pale = site.style === 'falls'
  const h = pale ? 35 : site.id === 'takiwater' ? 65 : 48,
    w = pale ? 21 : site.id === 'truth' ? 26 : 40
  pool(0, -29, 84, 78, 0x459fa3, 0.204)
  crag(0, -70, 29, 16, h, graphite, moss, -0.5, false)
  S.hit(0, -70, 23, 13, h)
  falls(0, -57, 0.327, h, w)
  for (let s of sides) {
    for (let j = 0; j < 10; j++) {
      const x = s * (23 + j * 11.41),
        z = -76 + 6.6 * sin(j * 2.46 + s) + 0.00289 * x * x
      const tall = h + 12 + rand(-6, 13) + 7 * sin(j * 2.8)
      crag(x, z, 17.4, 18.64, tall, tint(shale, rand(0.78, 1.13)), moss, -0.7, true, 15)
      for (let k = 0; k < 3; k++) {
        const xx = x + rand(-7, 7),
          zz = z + rand(-8, 8)
        pine(xx, zz, rand(6, 15), tall, false, false)
      }
      crag(x + 5, z + 15, 12.33, 9.64, tall * rand(0.39, 0.8))
    }
    for (let j = 0; j < 7; j++) {
      const x = s * (58 + 4.99 * j),
        z = -38 + 16 * j
      const y = rand(7, 22) + (6 - j) * 3
      crag(x, z, 13.61, 14.14, y)
      for (let k = 0; k < 2; k++) pine(x + rand(-6, 6), z + rand(-7, 7), rand(7, 16), y, false, false)
      if (j % 2 === 0) tree(x - s * 6, z, rand(9, 17), y, pale, false)
    }
    for (let j = 0; j < 11; j++) rock(s * rand(34, 58), rand(-32, 58), rand(2, 7), shale, 0, true)
    for (let j = 0; j < 35; j++) {
      const a = 0.091 + j * 0.034,
        r = rand(0.997, 1.075),
        x = 82 * s * sin(a) * r,
        z = -29 + 78 * r * cos(a)
      rock(x, z, rand(0.24, 1.61), pickColor(j))
      clump(x + rand(-1, 1), z + rand(-1, 1), rand(0.58, 1.74), 0.148)
    }
    for (let i = 0; i < 4; i++) {
      const x = (18.5 + i * 7.45) * s,
        z = 58 - 5 * i
      crag(x, z, 4.43, 4.19, 1.84 + i * 0.745)
      if (i === 2 || i === 0) tree(x, z, 10 + 4 * i, 1.84 + i * 0.745, pale, false)
    }
    lantern(s * 3.33, 51, 0.031, 1.32)
    if (single && s === 1) guardian(S, 0, -18, 0.41, 1.38, true)
    else {
      crag(s * 27, -21, 9.446, 9.75, 17.345)
      tree(s * 27, -21, 15, 17.345, true, false)
      if (!single) falls(s * 33, -46, 0.41, h * 0.69, 10.64)
    }
    flush()
  }
  trail(0, 102, 49.5, 4.548)
  for (let j = 0; j < 15; j++) {
    let x = Math.min(j * 0.74, 6.7) * sin(j * 0.637),
      z = 47 - j * 5.77
    const y = 0.53 + 0.22 * sin(j * 0.91) + 0.46 * (j > 10)
    crag(x, z, 3.14, 2.94, y, shale, j % 4 ? patina : moss, -0.46, true, 9)
  }
  if (!single) {
    if (site.id === 'truth') {
      crag(0, -29, 6.13, 5.23, 1.41, shale, moss)
      S.rail(0, 1.491, -29, 3.36, 3.36, 0.083, 0xcea065, CLIFF)
      for (let s of sides) lantern(s * 5.91, -32, 0.19, 2.46)
      S.cord(0, 6.43, -33, 6.02, 1.72, 11)
    } else if (site.id === 'takiwater') {
      S.gate(0, 10, 1.64, 0.1)
      S.gate(0, -22, 2.27, 0.1)
    } else S.gate(0, 10, 1.64, 0.1)
  }
  return { x: 0, z: 68, yaw: 0, pitch: single ? -0.265 : -0.17 }
}
function pickColor(i) {
  return [0x625e51, 0x7d7a63, 0x847e69][i % 3]
}
