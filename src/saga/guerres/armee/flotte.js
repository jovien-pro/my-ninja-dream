import { Group } from 'three'
import { Batch, CLOTH, GOLD, METAL, TAU, V, WOOD, array, cos, mix, sin, tint } from '../../../geo.js'
import { curve, rings, spline, sweep, tube } from '../../../loft.js'

// What floats. All face -Z and sit on the water at y = 0.
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const iron = 0x4b5159, rope = 0xd2bd8c

// A sawn piece along any path: closed sections, flat faces, both ends shut.
export function latte(b, rows, c, m = WOOD) {
  const n = rows[0].length, j = rows.length >> 1, a = rows[Math.max(0, j - 1)], q = rows[Math.min(rows.length - 1, j)], heart = a.reduce((s, p) => s.add(p), V()).divideScalar(n)
  let side = 0
  for (let i = 0; i < n; i++) side += V().subVectors(a[(i + 1) % n], a[i]).cross(V().subVectors(q[i], a[i])).dot(V().subVectors(a[i], heart))
  const list = side < 0 ? rows.map((r) => [...r].reverse()) : rows, paint = typeof c === 'function' ? c : () => c
  b.skin(list, paint, m, false)
  for (const [r, way] of [[list[0], -1], [list.at(-1), 1]]) for (let i = 1; i < n - 1; i++) way > 0 ? b.tri(r[0], r[i], r[i + 1], paint(0, 0), m) : b.tri(r[0], r[i + 1], r[i], paint(0, 0), m)
}
function finish(b, celMat, parent) {
  const g = new Group()
  b.mesh(g, celMat)
  parent?.add(g)
  return g
}

// The river boat: 4.8 m, flat bottom, three strakes a side. The hole is shut
// with a restaurant table, and the menu is still written on it.
const L = 2.4
const bas = (u) => 0.5 * (u < 0 ? Math.max(0.03, (1 - Math.abs(u) ** 2.5) ** 0.72) : 1 - 0.26 * u ** 2.4)
const plat = (u) => -0.1 + (u < 0 ? 0.24 : 0.12) * Math.abs(u) ** 2.8
const bord = (u) => 0.34 + (u < 0 ? 0.24 : 0.07) * Math.abs(u) ** 2.4
const flanc = (u, v, out = 0) => ({ x: bas(u) + (u < 0 ? 0.19 * (1 - Math.abs(u) ** 5) : 0.19) * v ** 0.8 + out, y: mix(plat(u), bord(u), v), z: u * L - (u < 0 ? 0.34 * v * Math.abs(u) ** 5 : -0.12 * v * u ** 5) })
export function barque(parent, celMat, { teinte = 0x2f5f6b, seed = 1, table = true } = {}) {
  const b = new Batch(), wood = 0x8d6238, N = 22, us = array(N + 1, (i) => -1 + (2 * i) / N)
  for (const s of [-1, 1]) {
    // Clinker planks: each one covers the head of the plank below.
    for (let k = 0; k < 3; k++) {
      const v0 = Math.max(0, k / 3 - 0.05), v1 = (k + 1) / 3, c = k === 2 ? teinte : wood
      latte(b, us.map((u) => {
        const lo = flanc(u, v0, 0.018), hi = flanc(u, v1, 0.002), hi2 = flanc(u, v1, -0.02), lo2 = flanc(u, v0, -0.006)
        return [lo, hi, hi2, lo2].map((p) => V(s * Math.max(0.004, p.x), p.y, p.z))
      }), (i, j) => tint(c, (i === 2 ? 0.76 : 0.94) + 0.14 * wave(j * 0.31 + k * 7 + seed) - (k === 0 ? 0.12 : 0)))
      for (let j = 1; j < N; j += 1) { const p = flanc(us[j], v0 + 0.05, 0.02); b.ball(s * p.x, p.y, p.z, 0.008, 0.008, 0.008, 0x6a4a2a, METAL, 6) }
    }
    // The rail, worn pale by ropes, and a tarred line along the bottom.
    latte(b, us.map((u) => { const p = flanc(u, 1); return [[-0.034, 0], [0.026, 0], [0.026, 0.034], [-0.034, 0.034]].map(([x, y]) => V(s * Math.max(0.002, p.x + x), p.y + y, p.z)) }), (i, j) => tint(0xa67a4a, 0.92 + 0.16 * wave(j + s)))
    latte(b, us.map((u) => { const p = flanc(u, 0); return [[-0.05, -0.028], [0.02, -0.024], [0.026, 0.03], [-0.02, 0.0]].map(([x, y]) => V(s * Math.max(0.002, p.x + x), p.y + y, p.z)) }), 0x2c2622)
    // Two wooden pins hold the oar, with a loop of rope.
    for (const z of [0.36, 0.5]) { const p = flanc(z / L, 1); b.lathe(s * p.x, p.y, z, [[0, 0.013], [0.1, 0.012], [0.13, 0.016], [0.142, 0.008]], 0x5d3a21, WOOD, 8) }
    { const p = flanc(0.18, 1); b.pipe(array(13, (i) => V(s * p.x + 0.03 * sin((i * TAU) / 12), p.y + 0.055 + 0.006 * cos((i * TAU) / 6), 0.43 + 0.092 * cos((i * TAU) / 12))), 0.0075, rope, CLOTH, 5) }
  }
  for (let k = 0; k < 4; k++) latte(b, us.map((u) => { const w = bas(u), a = -w + (w * k) / 2 + 0.004, c = -w + (w * (k + 1)) / 2 - 0.004, y = plat(u); return [V(a, y - 0.022, u * L), V(c, y - 0.022, u * L), V(c, y, u * L), V(a, y, u * L)] }), (i, j) => tint(0x5b432c, 0.84 + 0.2 * wave(j + k * 3)))
  // Floorboards, high enough to keep one's feet dry.
  for (let k = 0; k < 7; k++) {
    const x = -0.45 + 0.15 * k, reach = 0.8 - 0.16 * Math.abs(k - 3) ** 1.5 * 0.5
    b.box(x, 0.085, 0.05, 0.138, 0.022, 2 * L * reach * 0.86, tint(0x9c7446, 0.82 + 0.3 * wave(k * 5 + seed)), 0.004, WOOD)
  }
  // Frames, bent to the planks.
  for (const u of [-0.72, -0.44, -0.14, 0.2, 0.5, 0.78]) {
    const path = [...[1, 0.75, 0.5, 0.25, 0.04].map((v) => flanc(u, v, -0.03)).map((p) => [-p.x, p.y, p.z]), ...[0.04, 0.25, 0.5, 0.75, 1].map((v) => flanc(u, v, -0.03)).map((p) => [p.x, p.y, p.z])]
    latte(b, path.map(([x, y, z], i) => { const e = Math.abs(i - 4.5) < 1 ? [0, 0.035] : [-Math.sign(x) * 0.034, 0.006]; return [V(x, y, u * L - 0.022), V(x, y, u * L + 0.022), V(x + e[0], y + e[1], u * L + 0.022), V(x + e[0], y + e[1], u * L - 0.022)] }), (i, j) => tint(0x7a5530, 0.9 + 0.16 * wave(j + u * 9)))
  }
  // Two benches and their knees, the stern board, the stem.
  for (const [u, d] of [[-0.3, 0.24], [0.38, 0.26]]) {
    const p = flanc(u, 0.72, -0.02)
    b.box(0, p.y, u * L, 2 * p.x, 0.028, d, tint(0xa88052, 1), 0.007, WOOD)
    b.box(0, p.y - 0.05, u * L + d * 0.3, 2 * p.x - 0.04, 0.05, 0.024, 0x7a5530, 0.004, WOOD)
    for (const s of [-1, 1]) for (const e of [-0.07, 0.07]) b.ball(s * (p.x - 0.06), p.y + 0.015, u * L + e, 0.008, 0.005, 0.008, iron, METAL, 6)
  }
  {
    const e = array(6, (i) => flanc(1, i / 5)), out = [...e.map((p) => V(-p.x, p.y, p.z)), ...e.reverse().map((p) => V(p.x, p.y, p.z))]
    latte(b, [out.map((p) => p.clone().add(V(0, 0, -0.03))), out], (i) => tint(wood, 0.86 + 0.1 * wave(i)))
    b.box(0, bord(1) + 0.02, L + 0.115, 1.06, 0.045, 0.06, 0xa67a4a, 0.01, WOOD)
  }
  latte(b, array(8, (i) => { const p = flanc(-1, i / 6), y = p.y - (i ? 0 : 0.04); return [V(-0.03, y, p.z + 0.05), V(0.03, y, p.z + 0.05), V(0.018, y + 0.01, p.z - 0.05), V(-0.018, y + 0.01, p.z - 0.05)] }), 0x6d4527)
  b.ring(0, bord(-1) - 0.08, -L - 0.4, 0.032, 0.032, 0.007, iron, METAL, 14, 5)
  // The painter: from the ring, over the bow, coiled in the bottom.
  b.pipe(curve([[0, bord(-1) - 0.11, -L - 0.4], [0.05, bord(-1) + 0.05, -L - 0.2], [0.07, 0.3, -L + 0.34], [0.1, 0.12, -L + 0.75]], 14), 0.012, rope, CLOTH, 6)
  for (let k = 0; k < 4; k++) b.pipe(array(19, (i) => V(0.02 + (0.17 - 0.02 * k) * sin((i * TAU) / 18), 0.108 + 0.021 * k, -L + 0.93 + (0.17 - 0.02 * k) * cos((i * TAU) / 18))), 0.012, tint(rope, 0.9 + 0.05 * k), CLOTH, 6)
  if (table) {
    // Half a table, nailed outside. Tar all around, and yesterday's prices.
    const s = seed % 2 ? 1 : -1, u0 = -0.08, p = flanc(u0, 0.52, 0.045), tilt = -s * 0.36
    b.place(s * p.x, p.y, u0 * L, [0, 0, tilt], () => {
      b.box(-s * 0.006, 0, 0, 0.02, 0.38, 0.86, 0x231f1c, 0.006, WOOD)
      b.box(s * 0.008, 0, 0, 0.022, 0.33, 0.8, 0xb8864e, 0.006, WOOD)
      for (const z of [-0.2, 0.06, 0.29]) b.box(s * 0.0194, 0, z, 0.0012, 0.32, 0.004, 0x6d4a28, 0, WOOD)
      for (let line = 0; line < 4; line++) {
        const y = 0.11 - 0.072 * line
        let z = -0.33
        for (let i = 0; z < 0.12 - 0.09 * (line % 3); i++) { const w = 0.018 + 0.03 * wave(i * 3.7 + line * 5 + seed); b.box(s * 0.0202, y + 0.006 * wave(i + line), s * (z + w / 2), 0.001, 0.012 + 0.02 * wave(i * 2.3 + line), w, 0x2a2430, 0, CLOTH); z += w + 0.012 }
        for (let i = 0; i < 2; i++) b.box(s * 0.0202, y, s * (0.24 + 0.045 * i), 0.001, 0.034, 0.012 + 0.014 * wave(i + line), 0x9c2c22, 0, CLOTH)
      }
      for (const y of [-0.145, 0.145]) for (let i = 0; i < 6; i++) b.ball(s * 0.02, y, -0.37 + 0.148 * i, 0.006, 0.009, 0.009, iron, METAL, 7)
    })
  }
  // A bailer, made from a ladle and a tin.
  b.place(-0.3, 0.1, 1.3, [0, 0.7, 0], () => { b.lathe(0, 0, 0, [[0, 0.055], [0.01, 0.062], [0.09, 0.066], [0.095, 0.06], [0.02, 0.054]], 0x8f969a, METAL, 14); b.pipe([V(0.06, 0.06, 0), V(0.18, 0.09, 0), V(0.3, 0.14, 0)], 0.011, 0x8a6238, WOOD, 7) })
  return finish(b, celMat, parent)
}
// An oar on its own, the blade towards -Z, the grip at +Z.
export function rame(parent, celMat) {
  const b = new Batch()
  b.place(0, 0, 0, [Math.PI / 2, 0, 0], () => {
    b.lathe(0, 0, 0, [[-0.62, 0.02], [-0.3, 0.024], [0.5, 0.026], [1.02, 0.024], [1.04, 0.018], [1.16, 0.019], [1.18, 0.012]], (i, j) => tint(0xa88052, 0.9 + 0.1 * wave(j + i * 0.3)), WOOD, 10)
    b.lathe(0, 0.18, 0, [[-0.1, 0.028], [-0.09, 0.031], [0.09, 0.031], [0.1, 0.028]], 0x6b4a34, CLOTH, 10)
    latte(b, array(9, (i) => { const y = -0.55 - 0.72 * (i / 8), w = 0.03 + 0.06 * sin(Math.min(1, i / 5) * Math.PI * 0.5) - (i > 7 ? 0.018 : 0), d = mix(0.018, 0.007, i / 8); return [V(-w, y, 0), V(0, y, d), V(w, y, 0), V(0, y, -d)] }), (i, j) => tint(j > 5 ? 0x9c3a2a : 0xa88052, 0.9 + 0.12 * wave(j + i)))
  })
  return finish(b, celMat, parent)
}
// A house door, off its hinges: 0.95 by 2.05 m, lying on the water. Two people
// hold on it. The name of the family is still on the plate.
export function porte(parent, celMat, { seed = 1, teinte = 0x9c6a3e } = {}) {
  const b = new Batch(), W = 0.95, H = 2.05, y = 0.035
  for (const s of [-1, 1]) b.box(s * (W / 2 - 0.05), y, 0, 0.1, 0.05, H, tint(teinte, 0.92 + 0.08 * s), 0.008, WOOD)
  for (const [z, d] of [[-H / 2 + 0.06, 0.12], [0.12, 0.1], [H / 2 - 0.07, 0.14]]) b.box(0, y, z, W - 0.19, 0.046, d, tint(teinte, 1.05), 0.007, WOOD)
  for (let i = 0; i < 6; i++) b.box(-0.315 + 0.126 * i, y - 0.004, 0.545, 0.12, 0.024, 0.76, tint(teinte, 0.74 + 0.28 * wave(i * 3.3 + seed)), 0.004, WOOD)
  // The upper half was paper: some squares hold, some are torn, all are wet.
  for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) {
    const x = -0.304 + 0.152 * i, z = -0.84 + 0.162 * j, k = wave(i * 7 + j * 3 + seed)
    if (k < 0.3) continue
    if (k > 0.62) b.box(x, y - 0.004, z, 0.144, 0.004, 0.154, tint(0xe6d7b2, 0.78 + 0.2 * k), 0, CLOTH)
    else b.skin([array(5, (q) => V(x - 0.072 + 0.036 * q, y, z - 0.077)), array(5, (q) => V(x - 0.072 + 0.036 * q, y - 0.02 - 0.02 * wave(q + i), z - 0.01 + 0.05 * wave(q * 2 + j)))], tint(0xd9c9a2, 0.86), CLOTH, true, false)
  }
  for (let i = 1; i < 5; i++) b.box(-0.38 + 0.152 * i, y + 0.006, -0.435, 0.018, 0.022, 0.97, tint(teinte, 0.8), 0.003, WOOD)
  for (let j = 1; j < 6; j++) b.box(0, y + 0.007, -0.921 + 0.162 * j, 0.76, 0.02, 0.016, tint(teinte, 0.84), 0.003, WOOD)
  b.box(0.37, y + 0.03, 0.12, 0.07, 0.014, 0.12, iron, 0.004, METAL)
  b.pipe(array(15, (i) => V(0.37 + 0.036 * sin((i * TAU) / 14), y + 0.042, 0.06 + 0.036 * cos((i * TAU) / 14))), 0.006, iron, METAL, 6)
  for (const z of [-0.7, 0.72]) { b.box(-W / 2 + 0.07, y + 0.028, z, 0.17, 0.008, 0.06, iron, 0.003, METAL); b.pipe([V(-W / 2 - 0.01, y, z - 0.05), V(-W / 2 - 0.01, y, z + 0.05)], 0.013, iron, METAL, 8) }
  b.box(-0.2, y + 0.029, 0.12, 0.26, 0.01, 0.075, 0xe2cf9f, 0.003, WOOD)
  for (let i = 0; i < 4; i++) b.box(-0.29 + 0.058 * i, y + 0.0345, 0.12, 0.03, 0.001, 0.02 + 0.026 * wave(i + seed), 0x2a2430, 0, CLOTH)
  return finish(b, celMat, parent)
}

// The duck. It has been in the middle of the river since before the war, and
// sees no reason to move. 46 cm; `tete` turns, `aile` opens.
export function canard(parent, celMat) {
  const b = new Batch()
  const body = spline([
    [0.235, 0.135, 0.232, 0.122, 0.01], [0.17, 0.118, 0.165, 0.05, 0.05], [0.09, 0.122, 0.09, -0.03, 0.084], [0, 0.126, 0, -0.05, 0.097],
    [-0.08, 0.118, -0.09, -0.045, 0.088], [-0.145, 0.1, -0.15, -0.01, 0.062], [-0.182, 0.066, -0.184, 0.026, 0.024], [-0.19, 0.05, -0.19, 0.042, 0.004],
  ], 4)
  const robe = (p) => {
    if (p.z > 0.15) return p.y > 0.105 ? 0x23262b : tint(0xe9e6dc, 0.9 + 0.12 * wave(p.z * 90))
    if (p.z < -0.08) return tint(0x7a4632, 0.86 + 0.2 * wave(p.y * 60 + p.z * 40))
    return tint(p.y > 0.09 ? 0x8d8375 : 0xc9c4b8, 0.88 + 0.16 * wave(Math.round(p.z * 70) * 3.1 + Math.round(p.y * 70)))
  }
  sweep(b, rings(body, 18), robe, CLOTH)
  for (const s of [-1, 1]) {
    // A folded wing: three rows of feathers and the blue mirror.
    for (let k = 0; k < 3; k++) sweep(b, tube(curve([[s * (0.078 + 0.012 * k), 0.095 + 0.008 * k, -0.09 + 0.03 * k], [s * (0.1 - 0.004 * k), 0.09 + 0.012 * k, 0.02 + 0.03 * k], [s * (0.062 - 0.012 * k), 0.112 + 0.006 * k, 0.15 + 0.024 * k], [s * 0.022, 0.128 + 0.004 * k, 0.215 + 0.015 * k]], 11), array(12, (i) => 0.004 + (0.036 - 0.006 * k) * sin(Math.PI * Math.min(1, (i + 1.2) / 12)) ** 0.7), 8, (a) => 0.45 + 0.55 * Math.abs(cos(a))), (p) => (k === 1 && p.z > 0.06 && p.z < 0.125 ? 0x3a55a8 : tint([0x7c7061, 0x685c50, 0x8b7f70][k], 0.86 + 0.22 * wave(Math.round(p.z * 80) + k))), CLOTH)
    // Paddling feet, just under the surface.
    b.pipe([V(s * 0.045, -0.03, 0.03), V(s * 0.05, -0.075, 0.05)], 0.007, 0xd9742c, CLOTH, 6)
    b.skin([[V(s * 0.05, -0.075, 0.045)], array(3, (i) => V(s * 0.05 + 0.026 * (i - 1), -0.082, 0.1))].map((r) => (r.length === 1 ? [r[0], r[0].clone(), r[0].clone()] : r)), 0xd9742c, CLOTH, false, false)
  }
  // The two curled feathers over the tail.
  for (const s of [-1, 1]) b.pipe(curve([[s * 0.012, 0.12, 0.19], [s * 0.016, 0.155, 0.215], [s * 0.014, 0.172, 0.19], [s * 0.012, 0.16, 0.172]], 9), array(10, (i) => 0.0042 - 0.0003 * i), 0x23262b, CLOTH, 5)
  const g = finish(b, celMat, parent), h = new Batch()
  // Neck and head, on their own pivot at the shoulders.
  sweep(h, tube(curve([[0, -0.03, 0.03], [0, 0.03, -0.012], [0, 0.085, -0.022], [0, 0.135, -0.02]], 12), array(13, (i) => mix(0.047, 0.0285, Math.min(1, i / 8)) + (i > 10 ? 0.003 : 0)), 14), (p) => (p.y < 0.022 ? 0x7a4632 : p.y < 0.036 ? 0xf0ece0 : tint(0x1f6a4a, 0.84 + 0.34 * wave(p.y * 50 + p.x * 40))), CLOTH)
  sweep(h, rings(spline([[0.022, 0.15, 0.022, 0.142, 0.004], [0.012, 0.178, 0.008, 0.116, 0.028], [-0.02, 0.194, -0.02, 0.112, 0.036], [-0.052, 0.182, -0.05, 0.118, 0.031], [-0.074, 0.158, -0.07, 0.128, 0.018], [-0.08, 0.147, -0.08, 0.139, 0.008]], 3), 14), (p) => tint(0x1f6a4a, 0.86 + 0.32 * wave(p.y * 70 + p.z * 60)), CLOTH)
  sweep(h, rings(spline([[-0.066, 0.158, -0.066, 0.128, 0.017], [-0.09, 0.145, -0.09, 0.126, 0.016], [-0.12, 0.136, -0.12, 0.124, 0.0195], [-0.137, 0.131, -0.137, 0.126, 0.014], [-0.142, 0.1285, -0.142, 0.1275, 0.003]], 3), 12), (p) => (p.z < -0.134 ? 0x2a2622 : 0xd6b23c), METAL)
  for (const s of [-1, 1]) { h.ball(s * 0.0305, 0.163, -0.036, 0.0062, 0.0074, 0.0074, 0x14100e, METAL, 10); h.ball(s * 0.0355, 0.1655, -0.0385, 0.0018, 0.0018, 0.0018, 0xffffff, GOLD, 6) }
  h.ball(0, 0.14, -0.012, 0.029, 0.034, 0.032, 0x1f6a4a, CLOTH, 12)
  const tete = h.mesh(g, celMat)
  tete.position.set(0, 0.085, -0.125)
  return Object.assign(g, { tete })
}
