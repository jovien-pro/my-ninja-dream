import { Group } from 'three'
import { Batch, CLOTH, METAL, STONE, TAU, V, WOOD, array, cos, mix, sin, tint } from '../../../geo.js'

// Short arms for named people. The handle runs along Z in the closed hand, the
// edge looks down (-Y is where the fingers point) and the tip is at -Z.
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
function finish(b, celMat, parent) {
  const g = new Group()
  b.mesh(g, celMat)
  parent?.add(g)
  return g
}
// A straight patrol sword, 0.58 m of blade, mended at the guard with red thread.
export function sabre(parent, celMat, { long = 0.58, fil = 0xa5342a } = {}) {
  const b = new Batch(), z0 = -0.095
  const w = (u) => 0.0165 * (1 - 0.18 * u) * (u > 0.93 ? Math.max(0.02, (1 - u) / 0.07) ** 0.8 : 1), t = (u) => 0.0034 * (1 - 0.35 * u) * (u > 0.93 ? Math.max(0.1, (1 - u) / 0.07) : 1)
  // Six faces: spine, two flats, two bevels that catch the light, an edge.
  b.skin(array(25, (j) => { const u = j / 24, z = z0 - 0.02 - long * u, a = w(u), e = t(u), y = 0.004 * u * u; return [[0.35, 1], [-0.35, 1], [-1, 0.15], [0, -1.25], [1, 0.15], [0.35, 1]].map(([x, h]) => V(x * e, y + h * a, z)) }), (i, j) => tint(i === 1 || i === 4 ? 0x9aa6ad : 0xdfe8ec, 0.92 + 0.1 * wave(j * 0.7 + i)), METAL, true, false)
  b.place(0, 0, z0, [-Math.PI / 2, 0, 0], () => {
    b.lathe(0, 0, 0, [[-0.012, 0.001], [-0.011, 0.03], [-0.004, 0.036], [0.003, 0.035], [0.006, 0.024], [0.006, 0.001]], 0x4a4f55, METAL, 22)
    b.lathe(0, 0.006, 0, [[0, 0.018], [0.02, 0.0165], [0.022, 0.006]], 0xb58a42, METAL, 14)
  })
  // The grip: cloth wound over wood, with its small lozenges.
  b.pipe(array(9, (i) => V(0, 0.001 * sin(i), mix(z0 + 0.01, 0.098, i / 8))), 0.0128, 0x2b2320, WOOD, 12)
  for (let k = 0; k < 2; k++) b.pipe(array(97, (i) => { const u = i / 96, a = (k ? -1 : 1) * u * TAU * 6 + k * Math.PI; return V(0.0142 * sin(a), 0.0142 * cos(a), mix(z0 + 0.014, 0.09, u)) }), 0.0036, k ? 0x3d4a66 : 0x35415b, CLOTH, 5)
  b.pipe(array(41, (i) => { const u = i / 40, a = u * TAU * 5; return V(0.0168 * sin(a), 0.0168 * cos(a), mix(z0 + 0.012, z0 + 0.03, u)) }), 0.002, fil, CLOTH, 5)
  b.pipe([V(0, -0.012, z0 + 0.03), V(0.006, -0.034, z0 + 0.034), V(0.002, -0.058, z0 + 0.03)], 0.0017, fil, CLOTH, 4)
  b.place(0, 0, 0.098, [Math.PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[0, 0.0145], [0.008, 0.0155], [0.013, 0.011], [0.015, 0.001]], 0xb58a42, METAL, 14))
  return finish(b, celMat, parent)
}
// The hero's knife, held the other way round: blade along the forearm.
export function couteau(parent, celMat, { long = 0.24 } = {}) {
  const b = new Batch(), s = 1
  b.skin(array(15, (j) => { const u = j / 14, z = s * (0.07 + long * u), a = 0.0175 * (1 - u ** 2.6 * 0.94), e = 0.0038 * (1 - 0.7 * u), y = -0.012 * u * u; return [[0.4, 1], [-0.4, 1], [-1, 0], [0, -1.15], [1, 0], [0.4, 1]].map(([x, h]) => V(-x * e, y + h * a, z)) }), (i, j) => tint(i === 1 || i === 4 ? 0x858f96 : 0xd9e2e6, 0.92 + 0.1 * wave(j + i * 2)), METAL, true, false)
  b.pipe(array(7, (i) => V(0, 0, mix(-0.062, 0.066, i / 6))), 0.0115, 0x5b4230, WOOD, 10)
  b.pipe(array(73, (i) => { const u = i / 72, a = u * TAU * 11; return V(0.0132 * sin(a), 0.0132 * cos(a), mix(-0.05, 0.056, u)) }), 0.0031, 0xcfc3a6, 5)
  b.pipe(array(17, (i) => { const a = (i * TAU) / 16; return V(0, 0.014 * sin(a), -0.078 + 0.014 * cos(a)) }), 0.0033, 0x6f787e, METAL, 7)
  b.box(0, 0, 0.069, 0.014, 0.046, 0.009, 0x6f787e, 0.002, METAL)
  return finish(b, celMat, parent)
}
// The tin whistle shaped like a duck that sings « coin » when one blows in its tail.
export function sifflet(parent, celMat) {
  const b = new Batch()
  b.ball(0, 0, 0, 0.013, 0.012, 0.021, 0xd8a83c, METAL, 14)
  b.ball(0, 0.015, -0.015, 0.0092, 0.009, 0.0098, 0xdcb04a, METAL, 12)
  b.ball(0, 0.0125, -0.0262, 0.0052, 0.0022, 0.0055, 0xc2572c, METAL, 9)
  for (const x of [-0.0066, 0.0066]) b.ball(x, 0.0172, -0.0205, 0.0014, 0.0014, 0.0014, 0x1c1a18, STONE, 6)
  b.pipe([V(0, 0.002, 0.016), V(0, 0.006, 0.026), V(0, 0.011, 0.034)], 0.0046, 0xc99a33, METAL, 9)
  b.pipe(array(15, (i) => { const a = (i * TAU) / 14; return V(0.012 * cos(a), -0.012 + 0.006 * sin(a), 0.012 * sin(a)) }), 0.0012, 0x8a3a2c, CLOTH, 4)
  return finish(b, celMat, parent)
}
