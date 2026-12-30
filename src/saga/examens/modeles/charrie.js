import { Batch, V, PI, TAU, sin, cos, array, tint, group, mix, WOOD, CLOTH, METAL, LEAF, STONE } from '../../../geo.js'

// What a river takes from people when it comes down in one night, and the post one
// holds on to while it goes by. Everything floats with its long side along x,
// which is the way the water goes; the origin is at the waterline.
const alea = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }
const ecorce = [0x5a4334, 0x654c39, 0x4d3a2e]
const uni = (dessin) => (parent, mat, opt = {}) => { const g = group(parent), b = new Batch(); dessin(b, opt); const m = b.mesh(g, mat); m.frustumCulled = false; return g }

// A whole tree, roots first: it is the last thing one wants to see come.
export const arbre = uni((b, { long = 4.6, r = 0.3, graine = 1 }) => {
  const n = 9, pts = array(n, (i) => { const t = i / (n - 1); return V(mix(long / 2, -long / 2, t), 0.05 + 0.05 * sin(t * 5 + graine), 0.09 * sin(t * 4 + graine)) })
  b.pipe(pts, array(n, (i) => r * mix(1.18, 0.5, i / (n - 1)) * (1 + 0.06 * sin(i * 2.7))), ecorce[0], WOOD, 14)
  // Bark in long ribs, moss on the side that was north.
  for (let i = 0; i < 26; i++) { const t = 0.05 + 0.86 * alea(i), a = TAU * alea(i * 3.1), q = r * mix(1.18, 0.5, t) * 1.01, x = mix(long / 2, -long / 2, t), l = 0.2 + 0.3 * alea(i * 5); b.pipe([V(x + l / 2, 0.06 + q * sin(a), q * cos(a)), V(x - l / 2, 0.06 + q * 0.97 * sin(a + 0.08), q * 0.97 * cos(a + 0.08))], [0.026, 0.012], ecorce[1 + (i % 2)], WOOD, 5) }
  for (let i = 0; i < 9; i++) { const t = 0.15 + 0.7 * alea(i * 7), q = r * mix(1.18, 0.5, t); b.ball(mix(long / 2, -long / 2, t), 0.05 + q * 0.93, 0.12 * (alea(i * 2) - 0.5), 0.13, 0.035, 0.09, tint(0x5f7a3a, 0.8 + 0.5 * alea(i)), LEAF, 8) }
  // The roots, torn out with their earth: they arrive first, like a hand.
  for (let i = 0; i < 13; i++) {
    const a = (TAU * i) / 13 + 0.3 * alea(i), l = 0.5 + 0.55 * alea(i * 11), s = r * 0.7
    b.pipe(array(6, (k) => { const u = k / 5; return V(long / 2 + 0.1 + 0.42 * u * (0.4 + alea(i)), 0.06 + (s + l * u) * sin(a + 0.5 * u * (alea(i * 4) - 0.5)), (s + l * u) * cos(a + 0.5 * u * (alea(i * 4) - 0.5))) }), array(6, (k) => mix(0.085, 0.012, k / 5)), i % 3 ? 0x4a372b : 0x5a4334, WOOD, 6)
  }
  for (let i = 0; i < 12; i++) b.ball(long / 2 + 0.06 + 0.12 * alea(i), 0.05 + r * 1.1 * sin(i * 2.4) * alea(i * 2), r * 1.1 * cos(i * 2.4) * alea(i * 2), 0.12, 0.1, 0.12, tint(0x3b2d24, 0.85 + 0.3 * alea(i)), STONE, 7)
  // Branches with the leaves of this morning still on them.
  for (let i = 0; i < 7; i++) {
    const t = 0.5 + 0.46 * (i / 6), x = mix(long / 2, -long / 2, t), a = 0.35 + 2.4 * alea(i * 5), l = 0.7 + 0.6 * alea(i * 9), p0 = V(x, 0.05, 0), p1 = V(x - 0.5 * l, 0.05 + l * sin(a) * 0.8, l * cos(a))
    b.pipe([p0, p0.clone().lerp(p1, 0.5).add(V(0, 0.05, 0)), p1], [0.05, 0.034, 0.012], ecorce[1], WOOD, 6)
    for (let k = 0; k < 6; k++) { const q = p0.clone().lerp(p1, 0.45 + 0.11 * k); b.ball(q.x + 0.16 * (alea(k + i) - 0.5), q.y + 0.1 * (alea(k * 3 + i) - 0.3), q.z + 0.2 * (alea(k * 5 + i) - 0.5), 0.17, 0.05, 0.12, tint(0x466b35, 0.75 + 0.5 * alea(k * 7 + i)), LEAF, 7) }
  }
})

// The door of a house: flat on the water, with its handle, and a height chart.
export const porte = uni((b) => {
  for (let i = 0; i < 5; i++) b.box(0, 0.03, -0.36 + i * 0.18, 1.94 - 0.03 * (i % 2), 0.05, 0.172, tint(0x7a4c30, 0.85 + 0.3 * alea(i * 3)), 0.012, WOOD)
  for (const x of [-0.7, 0.66]) b.box(x, 0.07, 0, 0.13, 0.045, 0.86, 0x5b3725, 0.012, WOOD)
  for (const x of [-0.7, 0.66]) for (let i = 0; i < 5; i++) b.ball(x, 0.098, -0.36 + i * 0.18, 0.017, 0.01, 0.017, 0x2d2a2a, METAL, 7)
  b.ring(-0.06, 0.085, -0.33, 0.06, 0.06, 0.011, 0x2d2a2a, METAL, 14, 6)
  // Somebody grew up behind it: little cuts, one above the other.
  for (let i = 0; i < 6; i++) b.box(-0.42 + i * 0.13, 0.058, 0.3, 0.014, 0.004, 0.09 + 0.03 * (i % 2), 0xe9d9b6, 0, CLOTH)
})

export const tonneau = uni((b) => {
  const long = 0.86, prof = array(9, (i) => { const t = i / 8; return [t, 0.25 + 0.075 * sin(PI * t)] })
  b.skin(prof.map(([t, r]) => array(17, (k) => { const a = (TAU * k) / 16; return V((t - 0.5) * long, 0.1 + r * sin(a), r * cos(a)) })), (i, k) => tint(0x8a5c38, k % 2 ? 0.92 : 1.06), WOOD, true)
  for (const s of [-1, 1]) { b.skin([array(17, (k) => V(s * long * 0.47, 0.1 + 0.25 * sin((s * TAU * k) / 16), 0.25 * cos((s * TAU * k) / 16))), array(17, () => V(s * long * 0.47, 0.1, 0))], 0x6d4629, WOOD) }
  for (const t of [0.12, 0.34, 0.66, 0.88]) { const r = 0.262 + 0.075 * sin(PI * t); b.skin([-1, 1].map((s) => array(17, (k) => { const a = (-TAU * k) / 16; return V((t - 0.5) * long + s * 0.022, 0.1 + r * sin(a), r * cos(a)) })), 0x3d3c40, METAL, true) }
})

// The post: old, leaning, a ring and three turns of rope. `penche(k)` lets it go.
//   main: where a hand closes on it, in metres from its foot at the waterline
export function pieu(parent, mat) {
  const root = group(parent), b = new Batch(), h = 1.62
  b.pipe(array(8, (i) => V(0.02 * sin(i), -1.2 + ((h + 1.2) * i) / 7, 0.02 * cos(i * 1.7))), array(8, (i) => 0.125 - 0.004 * i + 0.006 * sin(i * 3)), 0x6b5444, WOOD, 13)
  b.lathe(0, h, 0, [[0, 0.1], [0.03, 0.094], [0.045, 0.06], [0.05, 0.004]], 0x86705c, WOOD, 13)
  // Splits, and the black that water leaves.
  for (let i = 0; i < 7; i++) { const a = i * 0.9, y = 0.1 + 0.2 * i; b.pipe([V(0.121 * sin(a), y, 0.121 * cos(a)), V(0.116 * sin(a + 0.1), y + 0.32, 0.116 * cos(a + 0.1))], [0.008, 0.003], 0x3a2c24, WOOD, 4) }
  b.lathe(0, -0.5, 0, [[0, 0.134], [0.5, 0.132], [0.72, 0.127], [0.74, 0.121]], 0x37302a, WOOD, 13)
  for (let i = 0; i < 14; i++) b.ball(0.125 * sin(i * 2.2), 0.05 + 0.16 * alea(i), 0.125 * cos(i * 2.2), 0.05, 0.04, 0.05, tint(0x58763a, 0.8 + 0.4 * alea(i)), LEAF, 6)
  // Three turns of rope that never quite lie flat, and the end that is left.
  const tours = array(64, (i) => { const a = (TAU * i) / 20, y = 0.98 + 0.012 * i * 0.32 + 0.008 * sin(i * 0.8); return V(0.138 * sin(a), y, 0.138 * cos(a)) })
  b.pipe(tours, 0.019, 0xb99a68, CLOTH, 7)
  b.pipe([V(0.13, 1.0, 0.04), V(0.2, 0.86, 0.08), V(0.19, 0.6, 0.12), V(0.27, 0.36, 0.1), V(0.5, 0.06, 0.12)], [0.019, 0.019, 0.018, 0.018, 0.014], 0xb99a68, CLOTH, 7)
  b.ring(0, 1.32, 0, 0.128, 0.128, 0.017, 0x3a3a40, METAL, 18, 6)
  const m = b.mesh(root, mat)
  m.frustumCulled = false
  const p0 = 0.1
  root.rotation.z = -p0
  return { root, main: 1.12, penche(k, t = 0, tremble = 0) { root.rotation.set(0.02 * tremble * sin(t * 23), 0, -p0 - 1.2 * k - 0.03 * tremble * sin(t * 17)) } }
}
