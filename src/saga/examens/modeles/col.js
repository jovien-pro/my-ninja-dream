import * as T from 'three'
import { cedar } from '../../../conifers.js'
import { Batch, V, STONE, METAL, CLOTH, LEAF, LIGHT, SOIL, WOOD, TAU, PI, sin, cos, array, tint, mix, group } from '../../../geo.js'

// The flat under the pass, set up for the last round of the night: dry stone
// walls knee to chest high, lanterns on crooked poles, the shelter of the judges
// with last winter's snow behind it, dead burdock everywhere, and what the
// player holds: a slate in one mitten, a burr in the other. Metres; faces -z.
const wild = (i) => { const v = Math.sin(i * 78.233 + 1.7) * 43758.5453; return v - Math.floor(v) }
const pierre = [0x8b8378, 0x7a7469, 0x968d7e, 0x6d6a64, 0x857a6b], mousse = 0x6f7f45, bois = 0x5d4433, clair = 0xa9835a, chaume = 0xb4924f, fer = 0x3a363c, brin = 0x9a8250
export const BARDANE = 0xc4a765
const solo = (fn) => (parent, mat, options) => { const g = group(parent), b = new Batch(); fn(b, options); b.mesh(g, mat); return g }

// One stone: a block whose corners the frost has eaten.
function caillou(b, x, y, z, w, h, d, i) {
  const c = tint(pierre[i % 5], 0.82 + 0.34 * wild(i * 3))
  b.place(x, y, z, [0.05 * (wild(i) - 0.5), 0.12 * (wild(i + 1) - 0.5), 0.07 * (wild(i + 2) - 0.5)], () => {
    b.box(0, 0, 0, w, h, d, c, Math.min(w, h, d) * (0.2 + 0.12 * wild(i + 4)), STONE)
  })
  if (wild(i + 11) > 0.78) b.ball(x + (wild(i) - 0.5) * w * 0.6, y + h * 0.47, z + (wild(i + 6) - 0.5) * d * 0.5, w * 0.3, 0.012, d * 0.28, tint(mousse, 0.75 + 0.5 * wild(i + 8)), LEAF, 9)
}
// A length of wall, along x, its middle at the origin. The two ends crumble.
export const muret = solo((b, { graine = 1, l = 1.5, h = 0.86, d = 0.36 } = {}) => {
  const rangs = Math.round(h / 0.165), e = h / rangs
  let i = graine * 100
  for (let j = 0; j < rangs; j++) {
    const bout = 0.05 * j + 0.04 * wild(i), la = l - bout * 2
    let x = -la / 2 + (j % 2 ? -0.05 : 0.02)
    while (x < la / 2 - 0.04) {
      const plat = j === rangs - 1, w = Math.min(la / 2 - x + 0.05, (plat ? 0.34 : 0.2) + 0.17 * wild(i))
      caillou(b, x + w / 2, e * (j + 0.5) - 0.012 * wild(i + 3), 0.03 * (wild(i + 5) - 0.5), w - 0.008, e * (plat ? 0.86 : 1.02), d * (plat ? 1.08 : 0.9 + 0.12 * wild(i + 7)), i)
      x += w
      i++
    }
  }
  // What rolled off, and the grass that nobody cuts at the foot.
  for (let k = 0; k < 7; k++) { const s = k % 2 ? 1 : -1, w = 0.08 + 0.1 * wild(i + k); caillou(b, s * (l / 2 + 0.18 * wild(i + k * 3)) * (k < 4 ? 1 : wild(k + i)), w * 0.32, (wild(i + k * 5) - 0.5) * 0.9, w, w * 0.7, w * 0.9, i + k * 9) }
  for (let k = 0; k < 34; k++) { const x = (wild(i + k * 2) - 0.5) * (l + 0.3), z = (k % 2 ? 1 : -1) * (d * 0.56 + 0.12 * wild(k + i)), t = 0.12 + 0.17 * wild(k * 3 + i), a = (wild(k * 7 + i) - 0.5) * 0.12; b.pipe([V(x, 0, z), V(x + a * 0.4, t * 0.6, z + a * 0.3), V(x + a, t, z + a)], [0.0055, 0.0045, 0.001], tint(brin, 0.7 + 0.6 * wild(k + i * 3)), LEAF, 4) }
})
// A pole that somebody cut in a hurry, and the lantern of a hut. Light at 1.92 m.
export const LAMPE = 1.92
export const lanterne = solo((b, { graine = 1, cote = 1 } = {}) => {
  const p = 0.08 * (wild(graine) - 0.5), t = V(p + cote * 0.28, LAMPE + 0.31, 0)
  b.pipe([V(0, -0.1, 0), V(p * 0.4, 0.9, 0.02), V(p, 1.9, 0), V(p + cote * 0.02, 2.3, 0)], [0.042, 0.036, 0.029, 0.022], bois, WOOD, 9)
  b.pipe([V(p, 2.12, 0), V(p + cote * 0.14, 2.24, 0), t], [0.016, 0.014, 0.011], tint(bois, 0.85), WOOD, 7)
  for (let i = 0; i < 4; i++) b.ring(p * 0.98, 2.09 + i * 0.016, 0, 0.032, 0.032, 0.006, chaume, CLOTH, 12, 5)
  b.pipe([t, V(t.x, LAMPE + 0.2, 0)], 0.004, fer, METAL, 5)
  b.lathe(t.x, LAMPE, 0, [[0.2, 0.004], [0.17, 0.05], [0.135, 0.115], [0.128, 0.115], [0.126, 0.02]], fer, METAL, 8)
  b.lathe(t.x, LAMPE, 0, [[-0.125, 0.02], [-0.12, 0.098], [-0.098, 0.1], [-0.095, 0.02]], fer, METAL, 8)
  b.lathe(t.x, LAMPE, 0, [[-0.1, 0.068], [-0.03, 0.082], [0.05, 0.084], [0.126, 0.072]], (i, j) => [0xffc873, 0xffe0a0, 0xffd58c, 0xf0a850][j] ?? 0xffd58c, LIGHT, 8)
  for (let i = 0; i < 4; i++) { const a = (i + 0.5) * PI / 2; b.pipe([V(t.x + 0.092 * cos(a), LAMPE - 0.11, 0.092 * sin(a)), V(t.x + 0.092 * cos(a), LAMPE + 0.135, 0.092 * sin(a))], 0.005, fer, METAL, 5) }
  for (let i = 0; i < 6; i++) { const a = i * 1.07; caillou(b, 0.11 * cos(a), 0.035, 0.11 * sin(a), 0.11, 0.085, 0.09, graine * 31 + i) }
})

// The burr. Every hook is there: close to the eye it is the whole picture.
export function bardaneDans(b, { r = 0.027, long = 0.017, n = 96, fin = 6 } = {}) {
  b.ball(0, 0, 0, r, r * 0.94, r, tint(0x8a7440, 0.95), CLOTH, 14)
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, s = Math.sqrt(1 - y * y), a = i * 2.399963, d = V(s * cos(a), y, s * sin(a)), u = V(-sin(a), 0.35, cos(a)).normalize()
    const at = (l, c) => d.clone().multiplyScalar(r * 0.95 + l).addScaledVector(u, c), l = long * (0.8 + 0.4 * wild(i))
    b.pipe([at(0, 0), at(l * 0.55, 0.0004), at(l * 0.94, 0.0016), at(l * 0.9, 0.0042)], [0.0019, 0.0013, 0.0009, 0.0003], tint(BARDANE, 0.82 + 0.4 * wild(i + 40)), CLOTH, fin)
  }
  // The dry stalk it was pulled from.
  b.pipe([V(0, -r, 0), V(0.002, -r - 0.012, 0.002)], [0.004, 0.0028], bois, WOOD, 6)
}
export const bardane = solo(bardaneDans)
// In the air and on the coats: the same shape, for a few hundred triangles.
export function nuee(mat) {
  const g = new T.Group(), b = new Batch()
  bardaneDans(b, { r: 0.034, long: 0.024, n: 46, fin: 3 })
  b.mesh(g, mat)
  const [mesh] = g.children
  return {
    une(parent) { const m = mesh.clone(); m.userData.shared = true; parent.add(m); return m },
    clear() { mesh.geometry.dispose() },
  }
}
// A burr still on its plant: a dark heart in a halo of dry hooks. `pres` when the
// lens passes at arm's length, otherwise a handful of them is enough.
function tete(b, c, graine, pres) {
  const n = pres ? 28 : 13, r = 0.0125
  b.ball(c.x, c.y, c.z, r, r, r, (j) => tint(0x6b5230, 0.7 + 0.12 * j), CLOTH, pres ? 10 : 6)
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, s = Math.sqrt(1 - y * y), a = i * 2.399963 + graine, d = V(s * cos(a), y, s * sin(a)), l = r + 0.0125 * (0.8 + 0.45 * wild(graine + i)), t = tint(BARDANE, 0.74 + 0.42 * wild(graine + i * 3)), at = (k, u) => V(c.x + d.x * k - d.z * u, c.y + d.y * k + u * 0.5, c.z + d.z * k + d.x * u)
    b.pipe(pres ? [at(r * 0.8, 0), at(l * 0.9, 0.0006), at(l, 0.0034)] : [at(r * 0.8, 0), at(l, 0.001)], pres ? [0.0016, 0.0011, 0.0003] : [0.0023, 0.0005], t, CLOTH, 3)
  }
}
// Dead burdock: tall dry stalks, some leaves turned to paper, the burrs on top.
export const bardanes = solo((b, { graine = 1, n = 5, h = 1.35, pres = false } = {}) => {
  for (let k = 0; k < n; k++) {
    const q = graine * 57 + k * 13, a = wild(q) * TAU, d = 0.34 * wild(q + 1), x = d * cos(a), z = d * sin(a), t = h * (0.66 + 0.42 * wild(q + 2)), lx = 0.3 * (wild(q + 3) - 0.5), lz = 0.3 * (wild(q + 4) - 0.5)
    const tige = (u) => V(x + lx * u * u, t * u, z + lz * u * u), c = tint(0x7a5f3c, 0.8 + 0.4 * wild(q + 5))
    b.pipe(array(6, (i) => tige(i / 5)), array(6, (i) => mix(0.012, 0.004, i / 5)), c, WOOD, 6)
    for (let j = 0; j < 5; j++) {
      const u = 0.45 + 0.13 * j, p = tige(u), e = a + j * 2.4, l = 0.24 * (1.25 - u), m = V(p.x + l * cos(e), p.y + l * 0.9, p.z + l * sin(e))
      b.pipe([p, V(mix(p.x, m.x, 0.6), p.y + l * 0.35, mix(p.z, m.z, 0.6)), m], [0.005, 0.004, 0.0025], c, WOOD, 5)
      for (let i = 0; i < 3; i++) { const w = i * 2.1 + e, s = i ? 0.03 : 0; tete(b, V(m.x + s * cos(w), m.y + 0.018 + (i ? -0.012 : 0), m.z + s * sin(w)), q + j * 5 + i, pres) }
    }
    // A leaf that has been hanging since the autumn.
    for (let j = 0; j < 2; j++) { const p = tige(0.2 + 0.16 * j), e = a + 1.5 + j * 2.6, w = 0.09, at = (u, v) => V(p.x + cos(e) * u * 0.24 - sin(e) * v * w * sin(PI * mix(0.12, 0.98, u)), p.y - 0.2 * u * u + 0.02 * Math.abs(v), p.z + sin(e) * u * 0.24 + cos(e) * v * w * sin(PI * mix(0.12, 0.98, u))); for (const f of [1, -1]) b.skin(array(5, (i) => array(7, (o) => at(o / 6, ((i / 4) * 2 - 1) * f))), (i, o) => tint(0x7d6a42, 0.75 + 0.35 * wild(i + o * 3 + q)), LEAF, true, false) }
  }
})

// Two posts, a roof of thatch that leans on the wind, a bench, and behind it a
// slab of snow that no sun has reached since November. Open towards -z... the
// judges look out along +z of the model.
export const abri = solo((b) => {
  const L = 1.55, P = 1.05
  for (const s of [-1, 1]) {
    b.pipe([V(s * L, -0.1, P), V(s * L * 1.01, 1, P * 0.99), V(s * L, 2.18, P * 0.96)], [0.062, 0.055, 0.05], bois, WOOD, 9)
    b.pipe([V(s * L, -0.1, -P), V(s * L, 1.52, -P)], [0.06, 0.054], tint(bois, 0.9), WOOD, 9)
    b.pipe([V(s * L, 1.5, -P - 0.18), V(s * L, 2.2, P + 0.22)], 0.045, tint(bois, 1.1), WOOD, 8)
    for (let i = 0; i < 4; i++) b.ring(s * L, 2.08 + i * 0.02, P * 0.965, 0.058, 0.058, 0.008, chaume, CLOTH, 12, 5)
  }
  b.pipe([V(-L - 0.2, 2.19, P), V(L + 0.2, 2.21, P)], 0.04, bois, WOOD, 8)
  b.pipe([V(-L - 0.2, 1.54, -P), V(L + 0.2, 1.53, -P)], 0.04, bois, WOOD, 8)
  // Thatch, in five laps, each with its own ragged edge.
  for (let r = 0; r < 5; r++) for (let i = 0; i < 46; i++) {
    const u = i / 45, x = mix(-L - 0.28, L + 0.28, u) + 0.02 * wild(i + r * 60), z1 = mix(P + 0.42, -P + 0.1, r / 5), y1 = mix(2.2, 1.57, (P + 0.42 - z1) / (2 * P + 0.6)) + 0.06, l = 0.58 + 0.1 * wild(i * 3 + r), k = 0.72 + 0.45 * wild(i * 5 + r * 7)
    b.pipe([V(x, y1 + 0.02, z1), V(x + 0.02 * (wild(i) - 0.5), y1 - 0.07, z1 - l * 0.5), V(x + 0.03 * (wild(i + 9) - 0.5), y1 - 0.15, z1 - l)], [0.03, 0.036, 0.034], tint(chaume, k * 0.8), CLOTH, 5)
  }
  // The back is a wall of sticks, kept for a winter that comes back.
  for (let j = 0; j < 8; j++) for (let i = 0; i < 17; i++) { const q = i + j * 31, x = -L + 0.1 + (i * (2 * L - 0.2)) / 16 + (j % 2) * 0.09, y = 0.09 + j * 0.172; b.place(x, y, -P + 0.05, [PI / 2, 0, 0], () => { b.lathe(0, 0, 0, [[-0.16, 0.001], [-0.16, 0.066], [0.16, 0.07], [0.163, 0.06], [0.164, 0.001]], (_, o) => (o > 2 ? tint(clair, 0.75 + 0.4 * wild(q)) : tint(bois, 0.7 + 0.5 * wild(q + 3))), WOOD, 9) }) }
  // The bench, and what is left of a meal.
  b.box(-0.35, 0.44, -0.45, 1.9, 0.055, 0.3, clair, 0.012, WOOD)
  for (const x of [-1.1, 0.4]) b.box(x, 0.21, -0.45, 0.07, 0.42, 0.24, tint(clair, 0.8), 0.01, WOOD)
})
// Old snow: a tired mound with a crust, needles and dirt on it, and the wet
// ground around that has only just come back.
export const vieilleNeige = solo((b, { l = 2.6, p = 0.9, h = 0.42, graine = 3 } = {}) => {
  const n = 34, m = 9, bord = (a) => 1 + 0.16 * sin(a * 3 + graine) + 0.09 * sin(a * 7 + graine * 2) + 0.05 * sin(a * 13)
  b.lathe(0, 0, 0, [[0.012, 1.0], [0.014, 0.6], [0.014, 0.001]], 0x4a3d30, SOIL, 28, (v) => { const a = Math.atan2(v.z, v.x); v.x *= (l * 0.5 + 0.22) * bord(a + 0.2); v.z *= (p * 0.5 + 0.2) * bord(a + 0.2) })
  b.skin(array(m, (j) => array(n + 1, (i) => { const a = (-i / n) * TAU, u = 1 - j / (m - 1), y = h * (1 - u ** 2.6) * (0.86 + 0.14 * sin(a * 4 + graine)) + 0.012; return V(cos(a) * u * l * 0.5 * bord(a), y + 0.012 * sin(i * 2.3 + j * 1.9), sin(a) * u * p * 0.5 * bord(a)) })), (i, j) => mix3(0xaeb9c6, 0xe9f0f6, clampe(j / 4 + 0.14 * (wild(i * 3 + j) - 0.5))), STONE)
  for (let i = 0; i < 60; i++) { const a = wild(i) * TAU, u = Math.sqrt(wild(i + 70)) * 0.9, y = h * (1 - u ** 2.6) * (0.86 + 0.14 * sin(a * 4 + graine)) + 0.02; b.place(cos(a) * u * l * 0.5, y, sin(a) * u * p * 0.5, [0, wild(i + 9) * TAU, 0], () => b.box(0, 0, 0, 0.012 + 0.03 * wild(i + 5), 0.005, 0.006, i % 3 ? 0x5a4a34 : 0x3f4a34, 0, WOOD)) }
})
const clampe = (v) => Math.max(0, Math.min(1, v))
const mix3 = (a, b, k) => (Math.round(mix(a >> 16, b >> 16, k)) << 16) | (Math.round(mix((a >> 8) & 255, (b >> 8) & 255, k)) << 8) | Math.round(mix(a & 255, b & 255, k))

// A stool with a folded blanket, for a judge who has not come up yet.
// The pass itself: two shoulders of rock that close the south, with cedars on
// top, so that one plays with the mountain in the back. Around the origin; a
// piece at angle a stands at a distance r, and is h high.
function roche(b, x, z, yaw, h, w, q) {
  const cotes = 11, etages = 9, ton = pierre[q % 5], rows = []
  for (let j = 0; j <= etages; j++) {
    const k = j / etages, marche = (Math.floor(k * 3.99) + 0.35 * ((k * 3.99) % 1)) / 4
    rows.push(Array.from({ length: cotes }, (_, i) => {
      const a = (i * TAU) / cotes + 0.14 * wild(q + i), bosse = 0.76 + 0.42 * wild(q * 3 + i * 7) + 0.13 * wild(q + i * 5 + j * 11), r = w * bosse * (1 - 0.52 * marche ** 1.3)
      // Beds of stone lean the same way everywhere on this mountain.
      const px = r * 1.22 * sin(a), pz = r * 0.8 * cos(a)
      return V(px, -0.4 + (h + 0.4) * k * (0.92 + 0.13 * wild(q + i * 3)) + 0.12 * px * k, pz)
    }))
  }
  b.place(x, 0, z, [0, yaw, 0], () => {
    b.skin(rows, (_, j) => tint(ton, 0.5 + 0.36 * (j / etages) + 0.16 * wild(q + (j ?? 0) * 7)), STONE, false)
    // The top is closed by a last slab, moss on it.
    b.ball(0, h * 0.93, 0, w * 0.6, h * 0.075, w * 0.42, tint(ton, 0.92), STONE, 9)
    for (let k = 0; k < 4; k++) { const a = wild(q + k * 9) * TAU, y = h * (0.28 + 0.2 * k), r = w * (0.74 - 0.13 * k); b.ball(r * 1.1 * cos(a), y, r * 0.72 * sin(a), 0.3 + 0.2 * wild(q + k), 0.05, 0.2, tint(mousse, 0.6 + 0.3 * wild(q + k * 2)), LEAF, 9) }
  })
}
export const falaise = solo((b) => {
  const blocs = []
  for (let i = 0; i < 15; i++) { const a = (92 + i * 11.4) * (PI / 180), k = Math.abs(i - 7) / 7; blocs.push([a, 5.6 - 1.2 * (1 - k) + 0.5 * wild(i), 3.5 + 1.3 * wild(i * 3) + 0.5 * (1 - k), 1.3 + 0.35 * wild(i + 9)]) }
  // A second row behind, higher, where the first one leaves a gap.
  for (let i = 0; i < 11; i++) { const a = (99 + i * 15.2) * (PI / 180); blocs.push([a, 7.5 + 0.7 * wild(i + 30), 5.2 + 1.7 * wild(i * 5 + 1), 1.75 + 0.4 * wild(i + 21)]) }
  blocs.forEach(([a, r, h, w], i) => roche(b, r * sin(a), -r * cos(a), -a + 0.3 * (wild(i * 7) - 0.5), h, w, i * 17 + 3))
  // What fell from them, winter after winter.
  for (let i = 0; i < 26; i++) { const a = (96 + 160 * wild(i * 11)) * (PI / 180), r = 3.75 + 0.7 * wild(i * 13), s = 0.12 + 0.24 * wild(i * 5) ** 2; caillou(b, r * sin(a), s * 0.3, -r * cos(a), s * 1.5, s * 0.9, s * 1.2, 300 + i) }
  // Cedars hold on where nothing else would.
  for (const [i, [d, r, y, h]] of [[104, 8.7, 3.6, 5.6], [128, 9.3, 4.2, 6.8], [150, 8.8, 4.6, 5.9], [171, 9.6, 4.4, 7.4], [193, 8.9, 4.5, 6.2], [214, 9.5, 4.3, 7.0], [236, 8.8, 3.9, 6.1], [254, 9.4, 3.4, 5.4]].entries()) { const a = d * (PI / 180); cedar(b, r * sin(a), y - 0.5, -r * cos(a), h) }
})
export const placeVide = solo((b) => {
  b.lathe(0, 0, 0, [[0.4, 0.001], [0.4, 0.17], [0.43, 0.178], [0.447, 0.168], [0.45, 0.001]], clair, WOOD, 20)
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; b.pipe([V(0.1 * cos(a), 0.41, 0.1 * sin(a)), V(0.18 * cos(a), 0, 0.18 * sin(a))], [0.02, 0.017], tint(clair, 0.8), WOOD, 7) }
  for (let i = 0; i < 4; i++) b.place(0.004 * i, 0.468 + i * 0.031, 0, [0, 0.03 * (wild(i) - 0.5), 0], () => b.box(0, 0, 0, 0.29 - 0.006 * i, 0.03, 0.22, i === 2 ? 0xe9dcc0 : 0x8a4038, 0.013, CLOTH))
})

// ---------------------------------------------------------------- In the hands
// A knitted mitten, the right one unless `gauche`. The wrist is the origin, the
// fingers go towards -z, palm down. `ferme` 0 to 1 closes it on what it holds.
export function moufle(parent, mat, { gauche = false, laine = 0xe8dcc2, raie = 0xb8402c, manche = 0x2f4470, bord = 0xd9a441, bras = 0.42 } = {}) {
  const root = group(parent), k = gauche ? -1 : 1, os = group(root)
  const maille = (i, j, c = laine) => tint(c, 0.9 + 0.12 * ((i + j) % 2) + 0.05 * sin(j * 1.7))
  // A tube of wool: rows of [z, half width, half height, height of the axis].
  const tube = (b, rangs, paint, n = 32) => b.skin(rangs.map(([z, w, h, y = 0], j) => array(n + 1, (i) => { const a = ((k > 0 ? i : n - i) / n) * TAU, r = 1 + 0.022 * (i % 2) + 0.01 * sin(j * 2.4); return V(k * w * cos(a) * r, y + h * sin(a) * r * (sin(a) < 0 ? 0.86 : 1), z) })), (i, j) => paint(i, j), CLOTH)
  const paume = new Batch(), n = 13
  tube(paume, array(n, (i) => { const t = 1 - i / (n - 1); return [mix(0.03, -0.092, t), mix(0.036, 0.058, Math.min(1, t * 1.9)), mix(0.029, 0.031, t)] }), (i, j) => maille(i, j, j === 3 || j === 4 || j === 6 ? raie : laine))
  // The cuff, ribbed, turned back over the sleeve.
  tube(paume, array(9, (i) => { const t = 1 - i / 8; return [mix(0.128, 0.026, t), mix(0.052, 0.04, t) + (i === 8 ? -0.006 : 0), mix(0.047, 0.034, t) + (i === 8 ? -0.006 : 0)] }), (i, j) => tint(j > 5 ? raie : laine, i % 4 < 2 ? 1.03 : 0.78), 44)
  // The sleeve, folds and a border, as far as the elbow. None: a glove by itself.
  if (manche !== null) tube(paume, array(12, (i) => { const t = 1 - i / 11; return [mix(0.09 + bras, 0.1, t), mix(0.088, 0.061, t) + 0.003 * sin(i * 2.4), mix(0.082, 0.056, t) + 0.003 * sin(i * 2.1), -0.02 * (1 - t)] }), (i, j) => (j >= 10 ? bord : tint(manche, 0.94 + 0.08 * wild(i + j * 7))), 26)
  // The base of the thumb.
  paume.ball(k * -0.036, -0.012, -0.036, 0.026, 0.024, 0.04, laine, CLOTH, 14)
  paume.mesh(os, mat)
  // Four fingers in one bag, on a hinge.
  const doigts = group(os, 0, 0, -0.09), f = new Batch()
  tube(f, array(11, (i) => { const t = 1 - i / 10, q = Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.45) / 0.55) ** 2.2)); return [-0.098 * t, 0.058 * (0.16 + 0.84 * q) * (1 - 0.04 * t), 0.031 * (0.2 + 0.8 * q)] }), (i, j) => maille(i, j))
  f.ball(0, 0, -0.094, 0.012, 0.009, 0.006, laine, CLOTH, 10)
  f.ball(0, 0, 0, 0.0575, 0.0305, 0.016, laine, CLOTH, 16)
  f.mesh(doigts, mat)
  const pouce = group(os, k * -0.05, -0.012, -0.04), p = new Batch()
  pouce.rotation.order = 'YXZ'
  p.pipe(array(6, (i) => V(0, 0, -0.012 * i)), array(6, (i) => 0.0205 - 0.0006 * i), laine, CLOTH, 14)
  p.ball(0, 0, -0.06, 0.018, 0.0178, 0.017, laine, CLOTH, 14)
  p.mesh(pouce, mat)
  let ferme = 0, but = 0
  return {
    root, os,
    // Where the thing it holds sits, in the space of `os`.
    creux: { x: k * -0.004, y: -0.052, z: -0.098 },
    serre(q) { but = q },
    a(q) { ferme = but = q },
    update(dt, time = 0) {
      ferme += (but - ferme) * (1 - Math.exp(-dt * 16))
      doigts.rotation.x = -0.12 - 0.85 * ferme + 0.015 * sin(time * 1.9)
      pouce.rotation.set(-0.35 - 0.5 * ferme, k * (0.75 - 0.5 * ferme), 0)
    },
  }
}

// The slate. `ecrit` paints the names again: [{ t, raye, choisi, gris }].
export const ARDOISE = { w: 0.26, h: 0.32 }
export function ardoise(parent, mat) {
  const root = group(parent), b = new Batch(), { w, h } = ARDOISE, e = 0.016
  b.box(0, 0, 0, w, h, 0.007, 0x2c3336, 0.002, STONE)
  for (const s of [-1, 1]) { b.box(s * (w / 2 + e * 0.4), 0, 0, e, h + e * 1.8, 0.017, clair, 0.004, WOOD); b.box(0, s * (h / 2 + e * 0.4), 0, w + e * 1.8, e, 0.0165, tint(clair, 0.92), 0.004, WOOD) }
  for (const x of [-1, 1]) for (const y of [-1, 1]) b.ball(x * (w / 2 + e * 0.4), y * (h / 2 + e * 0.4), 0.009, 0.0024, 0.0024, 0.002, fer, METAL, 6)
  // The chalk, on its string.
  b.pipe([V(w / 2, h / 2, 0.01), V(w / 2 + 0.03, h / 2 - 0.09, 0.012), V(w / 2 + 0.022, h / 2 - 0.17, 0.012)], 0.0012, 0xd8cba8, CLOTH, 4)
  b.pipe([V(w / 2 + 0.022, h / 2 - 0.17, 0.012), V(w / 2 + 0.024, h / 2 - 0.215, 0.012)], 0.0052, 0xf4f1ea, STONE, 8)
  b.mesh(root, mat)
  if (typeof document === 'undefined') return { root, ecrit() {}, clear() {} }
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d'), W = 416, H = 512
  Object.assign(canvas, { width: W, height: H })
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const m = new T.MeshBasicMaterial({ map, transparent: true, fog: false, polygonOffset: true, polygonOffsetFactor: -2 }), face = new T.Mesh(new T.PlaneGeometry(w, h), m)
  face.position.z = 0.0042
  root.add(face)
  return {
    root,
    ecrit(lignes) {
      g.clearRect(0, 0, W, H)
      g.textBaseline = 'middle'
      g.lineCap = 'round'
      const pas = Math.min(84, (H - 30) / Math.max(1, lignes.length))
      lignes.forEach(({ t, raye, choisi, gris }, i) => {
        const y = 24 + pas * (i + 0.5)
        let s = Math.min(62, pas * 0.82)
        const fit = () => (g.font = `700 ${s}px "Chalkduster", "Segoe Print", "Marker Felt", "Avenir Next", system-ui, sans-serif`)
        fit()
        while (g.measureText(t).width > W - 96) { s -= 2; fit() }
        g.globalAlpha = raye ? 0.4 : gris ? 0.62 : 1
        g.fillStyle = choisi ? '#ffe08a' : '#eef0ea'
        g.fillText(t, 66, y)
        const l = g.measureText(t).width
        g.strokeStyle = g.fillStyle
        if (raye) { g.lineWidth = 6; g.beginPath(); g.moveTo(56, y + 3); g.bezierCurveTo(56 + l * 0.3, y - 8, 66 + l * 0.7, y + 9, 78 + l, y - 3); g.stroke() }
        // An arrow drawn in two strokes, in front of the name about to be called.
        if (choisi) { g.lineWidth = 8; g.beginPath(); g.moveTo(14, y); g.lineTo(48, y); g.moveTo(34, y - 13); g.lineTo(49, y); g.lineTo(34, y + 13); g.stroke() }
      })
      g.globalAlpha = 1
      // Chalk dust, and the ghost of yesterday's sums.
      g.globalCompositeOperation = 'destination-out'
      for (let i = 0; i < 260; i++) { g.globalAlpha = 0.25 + 0.4 * wild(i); g.fillRect(wild(i * 3) * W, wild(i * 7) * H, 2 + 5 * wild(i * 5), 1.6) }
      g.globalAlpha = 1
      g.globalCompositeOperation = 'source-over'
      map.needsUpdate = true
    },
    clear() { face.geometry.dispose(); m.dispose(); map.dispose() },
  }
}
// The pear of the examiner, one bite short.
export const poire = solo((b) => {
  b.lathe(0, 0, 0, [[-0.05, 0.004], [-0.046, 0.022], [-0.02, 0.041], [0.004, 0.036], [0.026, 0.021], [0.042, 0.013], [0.048, 0.003]], (i, j) => tint(0xb9b04a, 0.86 + 0.24 * wild(i * 3 + j)), CLOTH, 18)
  b.pipe([V(0, 0.046, 0), V(0.004, 0.06, 0.003), V(0.011, 0.07, 0.004)], [0.0026, 0.002, 0.0026], bois, WOOD, 6)
  b.ball(0.026, 0.012, -0.016, 0.017, 0.019, 0.017, 0xf4ecca, CLOTH, 10)
})
// The same one going round a bench: `mords(n)` shows it after n bites.
export function poireMordue(parent, mat, plus = 8) {
  const root = group(parent), profil = [[-0.05, 0.004], [-0.0485, 0.014], [-0.044, 0.026], [-0.034, 0.036], [-0.02, 0.041], [-0.006, 0.0395], [0.006, 0.035], [0.016, 0.028], [0.026, 0.021], [0.036, 0.0155], [0.043, 0.0115], [0.0475, 0.005]]
  const rayon = (y) => { const k = Math.max(1, profil.findIndex(([h]) => h >= y)), [a, b] = [profil[k - 1], profil[k]]; return mix(a[1], b[1], (y - a[0]) / (b[0] - a[0])) }
  const dents = [[0.4, 0.012, 0.024], [PI, -0.004, 0.027], [PI + 1.5, -0.016, 0.028], [PI - 1.3, 0.006, 0.026], [PI + 0.5, -0.03, 0.027], [1.3, -0.022, 0.028], [PI + 2.3, 0.008, 0.024], [0.3, -0.026, 0.028]]
  const n = 40, m = 27, etats = array(plus + 1, (k) => {
    const g = group(root), b = new Batch(), chair = new Set()
    const rows = array(m, (j) => {
      const y = mix(-0.05, 0.0475, j / (m - 1)), r = rayon(y)
      return array(n, (i) => {
        const a = (i * TAU) / n, dx = sin(a), dz = cos(a)
        let s = r
        for (const [d, h, t] of dents.slice(0, k)) {
          // Where the teeth went, the skin goes in as far as they did.
          const cr = rayon(h) + 0.006, dot = dx * sin(d) * cr + dz * cos(d) * cr, q = dot * dot - (cr * cr + (y - h) ** 2 - t * t)
          if (q > 0 && dot + Math.sqrt(q) > r && dot - Math.sqrt(q) < s) { s = Math.max(0.007, dot - Math.sqrt(q)); chair.add(i + j * n) }
        }
        return V(dx * s, y, dz * s)
      })
    })
    b.skin(rows, (i, j) => (chair.has((i % n) + j * n) ? tint(0xf4ecca, 0.94 + 0.08 * wild(i + j * 7)) : tint(0xb9b04a, 0.86 + 0.24 * wild(i * 3 + j))), CLOTH)
    b.pipe([V(0, 0.044, 0), V(0.004, 0.06, 0.003), V(0.011, 0.07, 0.004)], [0.0026, 0.002, 0.0026], bois, WOOD, 6)
    b.mesh(g, mat)
    g.visible = k === 1
    return g
  })
  return { root, face: (k) => dents[Math.min(k, plus) - 1][0], mords(k) { etats.forEach((g, i) => (g.visible = i === Math.min(k, plus))) } }
}
// Somebody made of old snow, whom nobody had time to give a face.
export const BOULES = [[0, 0.24, 0, 0.31], [0.012, 0.6, 0, 0.215], [-0.008, 0.905, 0.01, 0.158]]
export const bonhomme = solo((b) => {
  BOULES.forEach(([x, y, z, r], k) => b.ball(x, y, z, r, r * 0.94, r, (i, j) => tint(0xe4ebef, 0.86 + 0.13 * wild(i * 7 + j * 3 + k) - (k ? 0 : 0.16 * Math.max(0, 1 - j / 5))), STONE, 26, (p, a, j) => p.multiplyScalar(1 + 0.018 * sin(a * 3 + k * 2 + j) + 0.01 * sin(a * 7 + j * 1.7))))
  // Two arms, not from the same tree.
  b.pipe([V(0.19, 0.64, 0), V(0.34, 0.74, 0.02), V(0.47, 0.72, 0.05)], [0.012, 0.009, 0.005], bois, WOOD, 6)
  b.pipe([V(0.37, 0.735, 0.026), V(0.44, 0.82, 0.03)], [0.006, 0.003], bois, WOOD, 5)
  b.pipe([V(-0.19, 0.62, 0), V(-0.33, 0.6, 0.03), V(-0.44, 0.7, 0.04)], [0.011, 0.009, 0.005], tint(bois, 1.2), WOOD, 6)
  b.pipe([V(-0.36, 0.63, 0.032), V(-0.46, 0.6, 0.06)], [0.006, 0.003], tint(bois, 1.2), WOOD, 5)
  // A flat stone, for a hat, with its moss.
  b.ball(0.01, 1.064, 0, 0.15, 0.028, 0.14, pierre[1], STONE, 14, (p, a) => p.multiplyScalar(1 + 0.05 * sin(a * 3 + 1)))
  b.ball(-0.03, 1.086, 0.01, 0.075, 0.018, 0.07, mousse, LEAF, 10)
  b.ball(0.012, 0.012, 0, 0.42, 0.02, 0.4, 0xcdd6da, STONE, 20, (p, a) => p.multiplyScalar(1 + 0.09 * sin(a * 3) + 0.05 * sin(a * 7)))
})
