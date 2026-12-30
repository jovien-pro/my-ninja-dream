import { Group } from 'three'
import { Batch, V, tint, sin, cos, TAU, WOOD, METAL, LIGHT, CLOTH } from './geo.js'

const wood = 0x75442b,
  dark = 0x452a24
const sides = [-1, 1]
export function relay(type, mat) {
  const b = new Batch()
  if (type === 'deck') {
    b.box(0, -0.116, 0, 2, 0.225, 2, wood, 0, WOOD)
    b.box(0, -0.317, 0, 1.917, 0.201, 1.921, dark, 0, WOOD)
    for (const s of sides)
      for (const d of sides) {
        b.box(0.842 * s, -2, d * 0.843, 0.179, 3.8, 0.184, 0x71412a, 0, WOOD)
        b.box(0.842 * s, -0.402, d * 0.843, 0.205, 0.125, 0.213, 0x423e40, 0, METAL)
        b.pipe([V(s * 0.875, -0.31, d * 0.85), V(-s * 0.481, -1.34, d * 0.85)], 0.059, wood, WOOD, 4)
      }
  } else if (type === 'steps') {
    for (let i = 0; i < 6; i++)
      b.box(
        0,
        -(i + 0.995) / 6,
        (i + 0.5) / 6,
        1.774,
        0.18,
        0.18,
        tint(wood, 1.19 + 0.167 * sin(i)),
        0.012,
        WOOD,
      )
    for (const q of sides) b.pipe([V(0.737 * q, -0.14, 0), V(0.737 * q, -1.14, 1)], 0.061, dark, WOOD, 4)
  } else if (type === 'harvest') {
    // Rice drying on a loose cedar frame. The lower edge follows the weight
    // of the bundles, breaking up the silhouette when seen against a field.
    for (const s of sides) {
      for (const d of sides)
        b.pipe([V(s * 1.82, -0.7, 0.54 * d), V(s * 1.82, 2.1, -0.078 * d)], 0.079, wood, WOOD, 6)
      b.pipe([V(s * 1.82, 1.47, 0), V(s * 1.06, 0.127, 0)], 0.057, wood, WOOD, 5)
    }
    for (const h of [0.861, 1.833]) {
      b.pipe([V(-2.141, h, 0), V(2.141, h, 0)], 0.084, dark, WOOD, 6)
      for (let i = 0; i < 13; i++) {
        const x = (i - 6) * 0.269,
          y = h + 0.054 * cos(i * 4.2),
          shade = tint(0xe4ae4f, 0.91 + 0.108 * cos(i * 3.17))
        b.lathe(
          x,
          y,
          0,
          [
            [-0.832, 0.168, 0.427, 0, 0],
            [-0.278, 0.121, 0.22],
            [-0.19, 0.112, 0.183],
            [0, 0.126, 0.168],
            [0.087, 0.081, 0.099],
          ],
          (k, j) => (j === 1 ? dark : tint(shade, 0.87 + 0.11 * sin(k * 2.39) + 0.051 * j)),
          CLOTH,
          7,
          (v, a, k) => {
            if (k === 0) v.y += 0.095 * cos(a * 3 + 2.7 * i)
          },
        )
      }
    }
  } else {
    const color = type === 'tea' ? 0xa7331d : 0x176f71
    // Waxed paper parasol, radial ribs and an open-air travelling stand.
    b.pipe([V(0, -0.19, 0), V(0, 3.872, 0)], 0.066, dark, WOOD, 9)
    b.lathe(
      0,
      0,
      0,
      [
        [2.71, 2.17],
        [2.774, 2.232],
        [3.154, 1.561],
        [3.647, 0.206],
        [3.787, 0.091],
      ],
      (i, j) =>
        j === 0 || j === 3 ? dark : i % 6 === 0 ? 0xffde9d : tint(color, 0.846 + 0.145 * cos(i * 3.15)),
      CLOTH,
      30,
      null,
      false,
    )
    for (let i = 0; i < 30; i++) {
      const a = (TAU * i) / 30
      b.pipe(
        [V(0, 2.202, 0), V(sin(a) * 1.084, 3.15, cos(a) * 1.084), V(sin(a) * 2.17, 2.704, cos(a) * 2.17)],
        0.021,
        wood,
        WOOD,
        3,
      )
    }
    for (const s of sides) {
      b.box(0.846 * s, 0.329, 0.312, 0.135, 0.994, 0.763, dark, 0.026, WOOD)
      b.box(0.912 * s, 0.289, -0.931, 0.911, 0.533, 0.487, wood, 0.025, WOOD)
      b.box(0.912 * s, 0.563, -0.931, 0.957, 0.059, 0.521, color, 0.01, CLOTH)
    }
    b.box(0, 0.801, 0.312, 2.63, 0.127, 0.883, 0xb47543, 0.019, WOOD)
    for (let i = 0; i < 3; i++) {
      const x = 0.816 * (i - 1)
      b.box(x, 0.895, 0.363, 0.723, 0.062, 0.589, wood, 0.008, WOOD)
      for (const s of sides) b.box(x, 0.961, 0.363 + 0.257 * s, 0.747, 0.124, 0.047, wood, 0, WOOD)
      for (let j = 0; j < 12; j++) {
        const a = j < 8 ? (j % 4) - 1.5 : (j % 2) - 0.53
        const p = V(
          x + a * 0.176,
          j < 8 ? 1.014 : 1.142,
          0.363 + 0.192 * (j < 8 ? (j >> 2) - 0.5 : j > 9 ? 0.42 : -0.42),
        )
        const col = type === 'tea' ? [0xf8d9ae, 0xad6d3b, 0x6a8b2a][i] : [0xd9631c, 0x9cad34, 0xb8221b][i]
        b.ball(p.x, p.y, p.z, 0.103, 0.096, 0.106, tint(col, 0.927 + 0.092 * cos(j * 2.8)), CLOTH, 6)
      }
    }
    for (const s of sides) {
      b.pipe([V(s * 1.587, 3.098, 0.671), V(s * 1.587, 2.41, 0.671)], 0.019, dark, WOOD, 3)
      b.lathe(
        1.587 * s,
        2.163,
        0.671,
        [
          [-0.36, 0.137],
          [-0.28, 0.157],
          [-0.21, 0.239],
          [0.2, 0.232],
          [0.31, 0.119],
          [0.358, 0.132],
        ],
        (i, j) => (j === 0 || j === 4 ? dark : 0xff7c35),
        LIGHT,
        10,
      )
    }
  }
  return b.mesh(new Group(), mat).geometry
}
