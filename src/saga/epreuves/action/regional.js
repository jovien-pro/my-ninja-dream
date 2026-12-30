import { V, PI, TAU, tint, WOOD, CLOTH, METAL, LIGHT, STONE, GOLD } from '../../../geo.js'
import { cord } from './shapes.js'

// Objects that belong to one town: Suna's souk tied down before the sand comes,
// the gong of Iwa's guard post, Ame's halls under the flood. Feet at y = 0, front
// towards -z, metres.
const wild = (i) => { const s = Math.sin(i * 53.7 + 2.9) * 27183.281; return s - Math.floor(s) }
const oak = 0x8a5a31, dark = 0x4f3220, pale = 0xb98a55, iron = 0x3a3d44, hemp = 0xc9b27c, brass = 0xb98742, bronze = 0xa9793a
const arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))

// The gong of the guard post: hammered bronze a little taller than a person,
// dented in the middle, hung by two ropes from pit props. In two halves, for a
// trial where it has to swing: what stands, and what hangs from the beam.
export const gongBeam = 3.08
export function gong(b) {
  gongFrame(b)
  gongDisc(b)
}
export function gongFrame(b) {
  for (const s of [-1, 1]) {
    b.place(s * 1.62, 0, 0, [0, 0, s * 0.035], (q) => {
      q.box(0, 1.5, 0, 0.27, 3.05, 0.27, tint(dark, 1.05 + 0.1 * s), 0.035, WOOD)
      for (const y of [0.32, 2.62]) q.box(0, y, 0, 0.31, 0.12, 0.31, iron, 0.02, METAL)
      for (let i = 0; i < 4; i++) q.ball(0.165 * (i % 2 ? 1 : -1), i > 1 ? 2.62 : 0.32, 0.09 * (i % 2 ? 1 : -1), 0.022, 0.022, 0.022, 0x6b6f78, METAL, 8)
      // Props on each side: this thing pulls.
      for (const z of [-1, 1]) {
        q.pipe([V(0, 1.45, z * 0.12), V(0.02, 0.12, z * 0.98)], 0.085, tint(oak, 0.84), WOOD, 9)
        q.box(0.02, 0.06, z * 1, 0.26, 0.12, 0.34, tint(dark, 0.9), 0.02, WOOD)
      }
      q.box(0, 0.06, 0, 0.36, 0.12, 2.2, tint(dark, 0.86), 0.03, WOOD)
    })
  }
  b.box(0, 3.08, 0, 4.1, 0.3, 0.32, tint(dark, 1.12), 0.04, WOOD)
  for (const x of [-1.62, 1.62]) b.box(x, 3.1, 0, 0.34, 0.36, 0.37, iron, 0.02, METAL)
  // Chalk tallies of three centuries of watches.
  for (let i = 0; i < 14; i++) b.box(-1.2 + i * 0.075 + (i > 4 ? 0.12 : 0) + (i > 9 ? 0.12 : 0), 3.08 + 0.02 * wild(i), -0.168, 0.014, 0.13 + 0.04 * wild(i + 4), 0.006, 0xe9e2d0, 0, STONE)
  for (const s of [-1, 1]) cord(b, arc(12, (t) => V(s * 0.6 + 0.02 * Math.cos(t * TAU * 2), 3.08 + 0.2 * Math.cos(t * TAU), 0.2 * Math.sin(t * TAU))), 0.026)
  // The mallet, on its hook: leather head, handle polished by hands.
  b.pipe([V(1.62, 1.98, -0.14), V(1.62, 1.98, -0.24), V(1.62, 2.06, -0.27)], 0.016, iron, METAL, 7)
  b.pipe([V(1.62, 2.0, -0.21), V(1.63, 1.12, -0.23)], [0.026, 0.032], pale, WOOD, 9)
  b.place(1.63, 1.05, -0.23, [0, 0, PI / 2], (q) => {
    q.lathe(0, 0, 0, [[-0.19, 0.03], [-0.18, 0.1], [-0.1, 0.125], [0.1, 0.125], [0.18, 0.1], [0.19, 0.03]], 0x7a4a2c, CLOTH, 18)
    for (const k of [-0.11, 0.11]) q.lathe(0, k, 0, [[-0.012, 0.126], [0, 0.136], [0.012, 0.126]], hemp, CLOTH, 16)
  })
}
// The disc and its two ropes, at the place they have in the whole gong.
export function gongDisc(b) {
  // A lathe lying on its side: rim, hammered field, boss, and the dent.
  const y = 1.62, r = 1.02
  for (const face of [-1, 1]) b.place(0, y, 0, [face * PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[0.05, 0.02], [0.115, 0.1], [0.125, 0.2], [0.06, 0.29], [0.045, 0.34], [0.04, 0.6], [0.055, 0.8], [0.085, 0.86], [0.07, 0.92], [0.085, 0.985], [0.06, r], [0, r]], (i, j) => tint(j < 3 ? 0xc8964c : j > 6 ? 0x8a6130 : bronze, 0.82 + 0.34 * wild(i * 1.7 + j * 11)), GOLD, 44, (p, a) => {
    const d = Math.hypot(p.x, p.z)
    if (d < r * 0.95) p.y += 0.011 * Math.sin(a * 17 + d * 31) * Math.min(1, d * 3) - 0.055 * Math.exp(-((p.x - 0.2) ** 2 + (p.z + face * 0.14) ** 2) * 42)
  }))
  // Two characters worn by the mallet: painted bars only.
  for (const [x, h] of [[-0.17, 0.3], [0, 0.42], [0.17, 0.3]]) b.box(x, y + 0.5, -0.062, 0.05, h * 0.5, 0.012, 0x5b2a20, 0.004, STONE)
  for (const s of [-1, 1]) {
    const hole = V(s * 0.56, y + 0.79, 0)
    for (const z of [-1, 1]) cord(b, [V(s * 0.6, 3.26, z * 0.06), V(s * 0.6, 3.1, z * 0.19), V(s * 0.585, 2.76, z * 0.1), hole.clone().add(V(0, 0, z * 0.085)), hole.clone().add(V(0, -0.07, z * 0.05))], 0.026)
  }
}

// Kichi's carpets: trestles, rolls standing like customers, striped awning.
export function carpets(b) {
  const dyes = [0xa83f34, 0x2f6b77, 0xc78b32, 0x6a4a72, 0x8a3b4c, 0x3f6d4c]
  for (const x of [-1.5, 1.5]) for (const z of [-0.95, 0.95]) b.pipe([V(x, 0, z), V(x * 0.98, 2.3 + (z < 0 ? 0 : 0.38), z)], 0.052, dark, WOOD, 9)
  for (const [z, y] of [[-0.95, 2.28], [0.95, 2.66]]) b.pipe([V(-1.62, y, z), V(1.62, y, z)], 0.04, dark, WOOD, 8)
  // Awning: striped, scalloped, a little torn.
  const n = 14
  for (let i = 0; i < n; i++) {
    const x0 = -1.75 + (i * 3.5) / n, x1 = x0 + 3.5 / n, tone = i % 2 ? 0xefdcb2 : 0x2f7f79
    const p = (x, k) => V(x, 2.74 - 0.44 * k - 0.1 * Math.sin(k * PI) + 0.018 * Math.sin(x * 5 + k * 3), 1.12 - 2.32 * k)
    for (let k = 0; k < 5; k++) {
      const q = [p(x0, k / 5), p(x0, (k + 1) / 5), p(x1, (k + 1) / 5), p(x1, k / 5)]
      b.face(...q, tint(tone, 0.95 + 0.08 * wild(i + k)), CLOTH)
      b.face(...q.reverse(), tint(tone, 0.8), CLOTH)
    }
    const a = p(x0, 1), c = p(x1, 1), m = a.clone().lerp(c, 0.5).add(V(0, i === 9 ? -0.12 : -0.31, -0.02)), q = [a, a.clone().add(V(0, -0.2, -0.01)), m, c.clone().add(V(0, -0.2, -0.01)), c]
    for (const [u, v, w] of [[0, 1, 2], [0, 2, 4], [4, 2, 3]]) {
      b.face(q[u], q[v], q[w], q[w], tone, CLOTH)
      b.face(q[w], q[v], q[u], q[u], tint(tone, 0.84), CLOTH)
    }
  }
  // Counter on two trestles, with an open carpet hanging over the edge.
  for (const x of [-0.95, 0.95]) for (const s of [-1, 1]) for (const z of [-0.42, 0.2]) b.pipe([V(x + s * 0.2, 0, z), V(x, 0.8, z)], 0.032, oak, WOOD, 7)
  for (let i = 0; i < 4; i++) b.box(0, 0.83, -0.46 + i * 0.24, 2.7, 0.05, 0.22, tint(oak, 0.85 + 0.25 * wild(i)), 0.012, WOOD)
  const rug = (x, z, w, y, drop, tone, trim) => {
    b.box(x, y, z + 0.32, w, 0.025, 0.72, tone, 0.008, CLOTH)
    b.box(x, y - drop / 2, z - 0.045, w, drop, 0.025, tone, 0.008, CLOTH)
    for (const e of [-1, 1]) b.box(x + e * w * 0.41, y - drop / 2, z - 0.061, 0.045, drop * 0.94, 0.008, trim, 0, CLOTH)
    for (let i = 0; i < 3; i++) b.place(x, y - drop * (0.22 + i * 0.28), z - 0.063, [0, 0, PI / 4], (q) => {
      q.box(0, 0, 0, w * 0.22, w * 0.22, 0.008, trim, 0, CLOTH)
      q.box(0, 0, -0.005, w * 0.11, w * 0.11, 0.008, tone, 0, CLOTH)
    })
    for (let i = 0; i < 12; i++) b.pipe([V(x - w * 0.46 + (i * w * 0.92) / 11, y - drop, z - 0.045), V(x - w * 0.46 + (i * w * 0.92) / 11, y - drop - 0.08, z - 0.05)], 0.008, 0xefdcb2, CLOTH, 4)
  }
  rug(-0.72, -0.55, 0.86, 0.875, 0.56, 0xa83f34, 0xe7c47a)
  rug(0.46, -0.55, 0.98, 0.875, 0.44, 0x2f5f77, 0xefdcb2)
  // Rolls: some lying, most standing behind, tied with string.
  const roll = (q, l, r, tone, k) => {
    q.lathe(0, 0, 0, [[0, 0.02], [0.004, r * 0.95], [0.02, r], [l * 0.5, r * 1.03], [l - 0.02, r], [l - 0.004, r * 0.95], [l, 0.02]], (i, j) => tint(tone, 0.86 + 0.2 * wild(j * 3 + k)), CLOTH, 16)
    for (const y of [0.12, l - 0.12]) q.lathe(0, y, 0, [[-0.05, r * 1.01], [-0.045, r * 1.05], [0.045, r * 1.05], [0.05, r * 1.01]], 0xe7c47a, CLOTH, 16)
    q.lathe(0, l * 0.5, 0, [[-0.012, r * 1.03], [0, r * 1.11], [0.012, r * 1.03]], hemp, CLOTH, 14)
    // The spiral seen from the end.
    q.pipe(arc(22, (t) => V(r * 0.88 * (1 - t) * Math.cos(t * TAU * 2.6), l + 0.004, r * 0.88 * (1 - t) * Math.sin(t * TAU * 2.6))), 0.009, 0xefdcb2, CLOTH, 4)
  }
  for (let i = 0; i < 7; i++) b.place(-1.28 + i * 0.425, 0, 0.66 + 0.09 * (wild(i) - 0.5), [0.1 + 0.05 * wild(i + 2), 0, 0.1 * (wild(i + 5) - 0.5)], (q) => roll(q, 1.55 + 0.4 * wild(i + 8), 0.125 + 0.035 * wild(i + 3), dyes[i % 6], i))
  for (let i = 0; i < 3; i++) b.place(-0.35 + i * 0.16, 0.985 + (i === 1 ? 0.2 : 0), 0.12, [0, 0, PI / 2], (q) => q.place(0, -0.65, i === 1 ? -0.06 : (i - 1) * 0.12, 0, (z) => roll(z, 1.25, 0.105, dyes[(i * 2 + 1) % 6], i + 20)))
}

// Masae's pot: black cast iron, two handles, forty bowls, and the ladle.
function pot(b, metal, trim, soot) {
  b.lathe(0, 0.12, 0, [[0, 0.05], [0.02, 0.36], [0.12, 0.6], [0.34, 0.8], [0.6, 0.86], [0.8, 0.8], [0.88, 0.76], [0.92, 0.83], [0.98, 0.85], [1, 0.8], [0.94, 0.75], [0.7, 0.76]], (i, j) => tint(metal, 0.8 + 0.45 * wild(i * 2.3 + j * 7)), METAL, 40)
  // Soup, with what forty bowls deserve.
  b.lathe(0, 0.86, 0, [[0, 0.765], [0.012, 0.7], [0.02, 0.3], [0.02, 0.01]], (i) => tint(0xc98a3e, 0.92 + 0.14 * wild(i)), STONE, 30)
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4, r = 0.12 + 0.5 * wild(i)
    b.ball(r * Math.cos(a), 0.888, r * Math.sin(a), 0.07, 0.03, 0.06, [0xe8dcc0, 0xd3702c, 0x6d8f3e][i % 3], CLOTH, 10)
  }
  // Casting seam and rings, feet, handles.
  for (const y of [0.52, 0.86]) b.lathe(0, y, 0, [[-0.018, y < 0.6 ? 0.815 : 0.835], [0, y < 0.6 ? 0.845 : 0.865], [0.018, y < 0.6 ? 0.825 : 0.835]], trim, METAL, 40)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5
    b.pipe([V(0.5 * Math.cos(a), 0.24, 0.5 * Math.sin(a)), V(0.66 * Math.cos(a), 0.1, 0.66 * Math.sin(a)), V(0.67 * Math.cos(a), 0, 0.67 * Math.sin(a))], [0.09, 0.075, 0.085], metal, METAL, 10)
  }
  for (const s of [-1, 1]) {
    for (const z of [-0.17, 0.17]) b.ball(s * 0.83, 0.86, z, 0.06, 0.07, 0.05, trim, METAL, 10)
    b.pipe(arc(12, (t) => V(s * (0.86 + 0.2 * Math.sin(t * PI)), 0.88 + 0.12 * Math.sin(t * PI), -0.17 + 0.34 * t)), 0.036, trim, METAL, 10)
    b.pipe(arc(6, (t) => V(s * 1.055, 0.998, -0.075 + 0.15 * t)), 0.05, hemp, CLOTH, 10)
  }
  // The ladle, hung on the rim.
  b.pipe([V(0.2, 1.22, -0.95), V(0.18, 1.14, -0.9), V(0.17, 1.1, -0.84), V(0.16, 0.6, -0.93), V(0.16, 0.42, -0.95)], [0.014, 0.016, 0.018, 0.02, 0.022], pale, WOOD, 8)
  b.place(0.16, 0.32, -1, [-0.5, 0, 0], (q) => q.lathe(0, 0, 0, [[0, 0.02], [0.02, 0.09], [0.08, 0.13], [0.12, 0.135], [0.12, 0.12], [0.05, 0.09]], oak, WOOD, 16))
  // Soot licks from below.
  for (let i = 0; i < 9; i++) { const a = i * 0.7; b.ball(0.79 * Math.cos(a), 0.34 + 0.05 * wild(i), 0.79 * Math.sin(a), 0.05, 0.09, 0.05, soot, STONE, 8) }
}
export const cauldron = (b) => pot(b, 0x2c2d33, 0x3b3d45, 0x17171b)
// The pot of Ame's halls: copper, dented by three generations of ladles.
export function copper(b) {
  pot(b, 0xb0673a, 0x8d4f2b, 0x3a2620)
  for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 0.36 + 0.42 * wild(i + 50), r = 0.835 - 0.13 * Math.abs(y - 0.7); b.ball(r * Math.cos(a), y, r * Math.sin(a), 0.035, 0.045, 0.035, tint(0xd08a55, 0.8 + 0.4 * wild(i)), METAL, 8) }
}

// Neri's demijohn: blown blue glass taller than a person, slightly askew, in a
// basket of rope. The wind plays it like a flute.
export function demijohn(b) {
  b.place(0, 0.05, 0, [0.03, 0, -0.055], (q) => {
    q.lathe(0, 0, 0, [[0, 0.1], [0.04, 0.5], [0.2, 0.74], [0.52, 0.86], [0.86, 0.82], [1.16, 0.62], [1.36, 0.36], [1.5, 0.2], [1.78, 0.145], [1.98, 0.15], [2.02, 0.2], [2.08, 0.215], [2.12, 0.18], [2.1, 0.12], [1.9, 0.1]], (i, j) => tint(0x2f86a8, 0.84 + 0.1 * j * 0.4 + 0.12 * wild(i * 0.5 + j * 3)), METAL, 40, (p, a) => {
      const g = 1 + 0.02 * Math.sin(a * 2 + p.y * 2.4) + 0.012 * Math.sin(a * 5 - p.y * 4)
      p.x *= g
      p.z *= g
    })
    // Light caught in the glass: a long highlight, bubbles, the pontil swirl.
    q.pipe(arc(10, (t) => { const y = 0.62 + t * 0.72, r = 0.86 - 0.62 * t ** 2.2; return V(-r * 0.82, y, -r * 0.56) }), Array.from({ length: 11 }, (_, i) => 0.012 + 0.03 * Math.sin((i / 10) * PI)), 0xc9f0f2, LIGHT, 7)
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, y = 0.55 + 0.6 * wild(i), r = 0.862 - 0.3 * Math.max(0, y - 0.85) ** 1.2
      q.ball(r * Math.cos(a), y, r * Math.sin(a), 0.018 + 0.014 * wild(i + 3), 0.024, 0.018, 0xa9dfe6, METAL, 8)
    }
    for (const [y, r] of [[1.56, 0.19], [1.6, 0.182], [1.64, 0.176]]) q.lathe(0, y, 0, [[-0.016, r - 0.01], [0, r + 0.014], [0.016, r - 0.012]], hemp, CLOTH, 20)
    // Net of rope: diamonds up to the shoulder, then four straps to the neck.
    const rows = [[0.1, 0.63], [0.36, 0.835], [0.64, 0.885], [0.92, 0.82]], around = 10
    for (let k = 0; k < 3; k++) for (let i = 0; i < around; i++) for (const s of [-1, 1]) {
      const [y0, r0] = rows[k], [y1, r1] = rows[k + 1], a0 = ((i + (k % 2) / 2) / around) * TAU, a1 = a0 + (s * PI) / around
      cord(q, arc(4, (t) => { const a = a0 + (a1 - a0) * t, r = r0 + (r1 - r0) * t + 0.03 + 0.012 * Math.sin(t * PI); return V(r * Math.cos(a), y0 + (y1 - y0) * t, r * Math.sin(a)) }), 0.016)
    }
    for (const [y, r] of rows) cord(q, arc(36, (t) => V((r + 0.032) * Math.cos(t * TAU), y, (r + 0.032) * Math.sin(t * TAU))), 0.021)
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.3; cord(q, [V(0.85 * Math.cos(a), 0.92, 0.85 * Math.sin(a)), V(0.67 * Math.cos(a), 1.18, 0.67 * Math.sin(a)), V(0.37 * Math.cos(a), 1.4, 0.37 * Math.sin(a)), V(0.2 * Math.cos(a), 1.58, 0.2 * Math.sin(a))], 0.018) }
  })
  // The basket it sits in.
  for (let i = 0; i < 6; i++) cord(b, arc(40, (t) => V((0.62 + i * 0.05 + 0.012 * Math.sin(t * TAU * 10 + i * PI)) * Math.cos(t * TAU), 0.05 + i * 0.062, (0.62 + i * 0.05 + 0.012 * Math.sin(t * TAU * 10 + i * PI)) * Math.sin(t * TAU))), 0.034)
}

// Gonza's archives: eighteen small drawers, eighteen labels, one padlock.
export function archives(b) {
  const w = 1.5, d = 0.62, tone = 0x3c261a
  b.box(0, 1.14, 0.02, w, 1.92, d - 0.04, tint(tone, 1.1), 0.02, WOOD)
  b.box(0, 2.14, 0, w + 0.16, 0.1, d + 0.12, tone, 0.03, WOOD)
  b.box(0, 2.21, 0, w + 0.06, 0.05, d + 0.04, tint(tone, 1.3), 0.02, WOOD)
  b.box(0, 0.13, 0, w + 0.1, 0.14, d + 0.08, tone, 0.03, WOOD)
  for (const x of [-0.68, 0.68]) for (const z of [-0.24, 0.24]) b.box(x, 0.035, z, 0.13, 0.09, 0.13, tint(tone, 0.8), 0.02, WOOD)
  for (let row = 0; row < 6; row++) for (let k = 0; k < 3; k++) {
    const i = row * 3 + k, x = (k - 1) * 0.475, y = 0.4 + row * 0.302, open = i === 10 ? 0.2 : i === 4 ? 0.06 : 0, z = -d / 2 - 0.005 - open
    b.box(x, y, z + open / 2 + 0.02, 0.44, 0.265, 0.05 + open, tint(0x6b4227, 0.86 + 0.3 * wild(i)), 0.014, WOOD)
    b.box(x, y, z - 0.012, 0.36, 0.19, 0.012, tint(0x7d5030, 0.88 + 0.26 * wild(i + 30)), 0.006, WOOD)
    // Label in its brass frame, ink lines, and the ring to pull.
    b.box(x, y + 0.035, z - 0.021, 0.17, 0.075, 0.008, brass, 0.004, GOLD)
    b.box(x, y + 0.035, z - 0.027, 0.145, 0.055, 0.006, 0xefe3c4, 0, STONE)
    for (let l = 0; l < 2; l++) b.box(x - 0.012 * wild(i + l), y + 0.048 - l * 0.022, z - 0.031, 0.07 + 0.05 * wild(i * 2 + l), 0.007, 0.003, 0x2a2320, 0, STONE)
    b.pipe(arc(8, (t) => V(x - 0.035 + 0.07 * t, y - 0.045 - 0.04 * Math.sin(t * PI), z - 0.026 - 0.012 * Math.sin(t * PI))), 0.007, brass, GOLD, 6)
    if (open > 0.1) for (let l = 0; l < 4; l++) b.box(x, y + 0.1 + 0.03 * wild(l + 7), z + 0.05 + l * 0.035, 0.34, 0.13, 0.008, tint(0xefe3c4, 0.9 + 0.12 * wild(l)), 0, STONE)
  }
  // One iron bar across the front, and the padlock nobody has the key to.
  b.box(0.2375, 1.17, -d / 2 - 0.075, 0.05, 1.98, 0.022, iron, 0.006, METAL)
  for (const y of [0.24, 2.08]) b.box(0.2375, y, -d / 2 - 0.05, 0.12, 0.09, 0.07, iron, 0.01, METAL)
  b.pipe(arc(10, (t) => V(0.2375 + 0.055 * Math.cos(PI * t), 1.255 + 0.075 * Math.sin(PI * t), -d / 2 - 0.105)), 0.013, 0x8a8f99, METAL, 8)
  b.box(0.2375, 1.19, -d / 2 - 0.11, 0.16, 0.15, 0.055, brass, 0.018, GOLD)
  b.box(0.2375, 1.185, -d / 2 - 0.14, 0.014, 0.05, 0.004, 0x14100e, 0, STONE)
  // On top: a rolled map, a stamp, and a cushion for the cat who is out.
  b.place(-0.32, 2.29, 0.04, [0, 0.3, PI / 2], (q) => q.lathe(0, -0.3, 0, [[0, 0.02], [0.004, 0.05], [0.6, 0.05], [0.604, 0.02]], 0xefe3c4, STONE, 14))
  b.lathe(0.42, 2.235, 0.02, [[0, 0.18], [0.03, 0.21], [0.07, 0.2], [0.09, 0.1], [0.085, 0.01]], 0x8a3b4c, CLOTH, 20)
}

const cloths = [0xefe6d2, 0x9fc0c9, 0xe0b7a8, 0xd9c27a, 0xb7c79a, 0xc9b0cf]
// One handkerchief pinned by two corners, seen from both sides.
export function kerchief(b, x, y, z, i, size = 0.36) {
  const tone = cloths[i % cloths.length], n = 4, at = (u, v) => V(x + (u - 0.5) * size * (1 - 0.1 * v), y - v * size - 0.035 * Math.sin(u * PI) * (1 - v), z + 0.045 * Math.sin(u * 5 + i) * v)
  for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
    const q = [at(j / n, k / n), at(j / n, (k + 1) / n), at((j + 1) / n, (k + 1) / n), at((j + 1) / n, k / n)], edge = j === 0 || k === n - 1 || j === n - 1
    const color = edge ? tint(tone, 0.74) : i % 3 === 1 && (j + k) % 2 ? tint(tone, 0.86) : tone
    b.face(...q, color, CLOTH)
    b.face(...q.reverse(), color, CLOTH)
  }
  for (const u of [0.06, 0.94]) b.box(x + (u - 0.5) * size, y + 0.005, z, 0.018, 0.07, 0.03, 0xb98a55, 0.004, WOOD)
}
// A line of them across the street, in place of the washing. width: metres.
export const kerchiefs = (width) => (b) => {
  const n = Math.max(3, Math.round(width / 0.5)), y = (x) => 1.72 - 0.26 * (1 - ((2 * x) / width) ** 2)
  cord(b, arc(24, (t) => { const x = (t - 0.5) * width; return V(x, y(x), 0) }), 0.014)
  for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * width; if (i % 7 !== 5) kerchief(b, x, y(x), 0, i, 0.36 + 0.07 * wild(i)) }
  for (const s of [-1, 1]) b.ball((s * width) / 2, y(width / 2), 0, 0.05, 0.05, 0.05, dark, WOOD, 9)
}

// Otama's stall: handkerchiefs for every sorrow, sorted by size of sorrow.
export function tissues(b) {
  for (const x of [-1.35, 1.35]) for (const z of [-0.75, 0.75]) b.pipe([V(x, 0, z), V(x, 2.2 + (z < 0 ? 0 : 0.3), z)], 0.05, dark, WOOD, 9)
  // A little roof of oiled paper on slats: here it rains.
  for (let i = 0; i < 9; i++) b.pipe([V(-1.6 + i * 0.4, 2.12, -1.08), V(-1.6 + i * 0.4, 2.62, 1)], 0.02, oak, WOOD, 6)
  for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) {
    const p = (u, v) => V(-1.62 + u * 0.405, 2.15 + 0.5 * v - 0.018 * Math.sin(PI * (u % 1)), -1.1 + 2.12 * v), q = [p(i, k / 4), p(i, (k + 1) / 4), p(i + 1, (k + 1) / 4), p(i + 1, k / 4)]
    b.face(...q, tint(0xd9b668, 0.86 + 0.2 * wild(i * 5 + k)), CLOTH)
    b.face(...q.reverse(), tint(0xd9b668, 0.7), CLOTH)
  }
  // Counter with pigeonholes, each with its pile.
  b.box(0, 0.9, -0.3, 2.7, 0.06, 0.8, oak, 0.015, WOOD)
  b.box(0, 0.45, 0.06, 2.6, 0.86, 0.04, tint(dark, 1.1), 0.01, WOOD)
  for (let i = 0; i < 6; i++) b.box(-1.3 + i * 0.52, 0.45, -0.28, 0.035, 0.86, 0.68, dark, 0.008, WOOD)
  for (const y of [0.06, 0.48]) b.box(0, y, -0.28, 2.6, 0.035, 0.68, dark, 0.008, WOOD)
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) for (let k = 0; k < 4 + (i % 3); k++) b.box(-1.04 + i * 0.52 + 0.02 * (wild(i + k) - 0.5), 0.1 + r * 0.42 + k * 0.042, -0.36, 0.36, 0.038, 0.42, tint(cloths[(i + r * 2 + (k > 2 ? 1 : 0)) % 6], 0.9 + 0.14 * wild(k + i)), 0.014, CLOTH)
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3 + i; k++) b.box(-0.98 + i * 0.52, 0.95 + k * 0.034, -0.36, 0.3, 0.03, 0.3, tint(cloths[(i + 2) % 6], 0.9 + 0.12 * wild(k * 3 + i)), 0.012, CLOTH)
  // Basket of those already used, for people in a hurry.
  b.lathe(1.02, 0.93, -0.32, [[0, 0.14], [0.02, 0.2], [0.22, 0.24], [0.25, 0.25], [0.24, 0.21], [0.05, 0.17]], (i, j) => tint(hemp, 0.76 + 0.3 * ((i + j) % 2)), CLOTH, 20)
  for (let i = 0; i < 7; i++) b.ball(1.02 + 0.13 * Math.cos(i * 2.4), 1.14 + 0.03 * (i % 3), -0.32 + 0.13 * Math.sin(i * 2.4), 0.09, 0.06, 0.08, cloths[i % 6], CLOTH, 8)
  cord(b, [V(-1.35, 2, -0.8), V(0, 1.9, -0.83), V(1.35, 2, -0.8)], 0.012)
  for (let i = 0; i < 5; i++) kerchief(b, -1.02 + i * 0.51, 1.99 - 0.09 * (1 - ((i - 2) / 2.6) ** 2), -0.82, i + 1, 0.32)
}

// A very large umbrella of oiled paper, upside down: it floats, and it is proud of it.
export function parasol(b) {
  const ribs = 20, rows = 7, R = 1.55, at = (i, k) => {
    const a = (i / ribs) * TAU, r = (k / rows) * R
    return V(r * Math.cos(a), 0.1 + 0.62 * (k / rows) ** 1.7 - (i % 1 ? 0.02 * (k / rows) : 0), r * Math.sin(a))
  }
  for (let i = 0; i < ribs; i++) {
    for (let k = 0; k < rows; k++) for (const h of [0, 0.5]) {
      const q = [at(i + h, k), at(i + h, k + 1), at(i + h + 0.5, k + 1), at(i + h + 0.5, k)], tone = k === 4 || k === rows - 1 ? 0xefdcb2 : 0xa8322c
      b.face(...q, tint(tone, 0.84 + 0.16 * wild(i + k * 7)), CLOTH)
      b.face(...q.reverse(), tint(tone, 0.72 + 0.1 * wild(i + k)), CLOTH)
    }
    // Bamboo ribs inside, and the stretchers that hold them.
    b.pipe(arc(6, (t) => at(i, t * rows).add(V(0, 0.022, 0))), 0.013, pale, WOOD, 5)
    const mid = at(i, rows * 0.55)
    b.pipe([V(0.05 * Math.cos((i / ribs) * TAU), 0.82, 0.05 * Math.sin((i / ribs) * TAU)), mid.add(V(0, 0.03, 0))], 0.009, pale, WOOD, 4)
  }
  cord(b, arc(60, (t) => at(t * ribs, rows).add(V(0, 0.012, 0))), 0.016)
  // The handle points at the sky: that is where the complaints go.
  b.pipe([V(0, -0.02, 0), V(0, 1.2, 0), V(0.02, 2.05, 0.01)], [0.045, 0.036, 0.034], pale, WOOD, 11)
  for (let i = 0; i < 9; i++) b.lathe(0.012, 1.42 + i * 0.045, 0.006, [[-0.02, 0.034], [0, 0.045], [0.02, 0.034]], 0x2b2f3a, CLOTH, 12)
  b.lathe(0, 0.8, 0, [[-0.05, 0.05], [-0.04, 0.075], [0.04, 0.075], [0.05, 0.05]], dark, WOOD, 16)
  b.lathe(0, -0.03, 0, [[-0.05, 0.03], [0, 0.11], [0.06, 0.16], [0.13, 0.17], [0.16, 0.05]], 0x2b2f3a, CLOTH, 18)
  cord(b, [V(0.03, 1.98, 0), V(0.14, 1.88, 0.04), V(0.12, 1.7, 0.06), V(0.05, 1.76, 0.02)], 0.01)
}

// The school's umbrella rack: a row of small umbrellas and bells that ring alone.
export function rack(b) {
  const tones = [0x3f7f8c, 0xc65a35, 0xd9b03c, 0x6a5a8c, 0x5f8f52, 0xb8443a, 0x47608c]
  for (const x of [-1.25, 1.25]) {
    for (const z of [-0.26, 0.26]) b.box(x, 0.55, z, 0.09, 1.1, 0.09, dark, 0.02, WOOD)
    b.box(x, 0.06, 0, 0.13, 0.12, 0.8, dark, 0.025, WOOD)
    b.box(x, 1.55, 0.26, 0.09, 1, 0.09, dark, 0.02, WOOD)
  }
  for (const [y, z] of [[0.98, -0.26], [0.98, 0.26], [0.34, -0.26], [0.34, 0.26]]) b.box(0, y, z, 2.5, 0.075, 0.06, oak, 0.015, WOOD)
  for (let i = 0; i < 8; i++) b.box(-1.225 + i * 0.35, 0.98, 0, 0.045, 0.06, 0.5, oak, 0.01, WOOD)
  b.box(0, 0.1, 0, 2.4, 0.05, 0.5, tint(iron, 1.2), 0.012, METAL)
  for (let i = 0; i < 7; i++) b.place(-1.05 + i * 0.35, 0.13, 0.02 * (i % 3), [0.07 * (wild(i) - 0.4), i, 0.09 * (wild(i + 4) - 0.5)], (q) => {
    // A closed umbrella: folds, a tie, a bent handle.
    q.lathe(0, 0, 0, [[0, 0.012], [0.05, 0.03], [0.3, 0.052], [0.62, 0.07], [0.68, 0.074], [0.7, 0.03]], (k) => tint(tones[i], k % 2 ? 0.76 : 1.06), CLOTH, 18, (p, a) => { const g = 1 + 0.17 * Math.sin(a * 9); p.x *= g; p.z *= g })
    q.lathe(0, 0.42, 0, [[-0.014, 0.066], [0, 0.076], [0.014, 0.068]], hemp, CLOTH, 14)
    q.pipe([V(0, 0.68, 0), V(0, 0.98, 0), V(0.02, 1.05, 0), V(0.07, 1.06, 0), V(0.09, 1, 0)], 0.015, pale, WOOD, 8)
  })
  // Name plates of the pupils, one of them blank.
  b.box(0, 1.9, 0.26, 2.6, 0.24, 0.05, oak, 0.015, WOOD)
  for (let i = 0; i < 7; i++) {
    b.box(-1.05 + i * 0.35, 1.9, 0.228, 0.2, 0.15, 0.016, 0xefe3c4, 0.005, WOOD)
    if (i !== 5) for (let k = 0; k < 3; k++) b.box(-1.05 + i * 0.35 - 0.045 + k * 0.045, 1.9 + 0.012 * (wild(i + k) - 0.5), 0.218, 0.014, 0.08, 0.004, 0x2a2320, 0, STONE)
  }
  b.pipe([V(-1.25, 1.68, 0.1), V(1.25, 1.68, 0.1)], 0.018, iron, METAL, 8)
  for (let i = 0; i < 9; i++) {
    const x = -1.1 + i * 0.275, l = 0.06 + 0.07 * wild(i + 11)
    cord(b, [V(x, 1.69, 0.1), V(x, 1.66 - l, 0.1)], 0.006)
    b.lathe(x, 1.57 - l, 0.1, [[0, 0.056], [0.012, 0.058], [0.03, 0.046], [0.07, 0.034], [0.09, 0.012]], brass, GOLD, 16)
    b.ball(x, 1.56 - l, 0.1, 0.014, 0.014, 0.014, iron, METAL, 7)
    b.box(x, 1.5 - l, 0.1, 0.045, 0.075, 0.004, 0xefe3c4, 0, STONE)
  }
}

// Daigen's cabinet of bowls, standing on Nagi's deck. Nobody asked her.
export function bowls(b) {
  b.box(0, 0.88, 0.17, 1.02, 1.6, 0.04, dark, 0.01, WOOD)
  for (const x of [-0.5, 0.5]) b.box(x, 0.88, 0, 0.05, 1.68, 0.38, dark, 0.015, WOOD)
  for (let r = 0; r < 5; r++) b.box(0, 0.06 + r * 0.41, 0, 1.02, 0.045, 0.38, oak, 0.01, WOOD)
  b.box(0, 1.76, 0, 1.16, 0.06, 0.48, dark, 0.02, WOOD)
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) for (let k = 0; k < 1 + ((i + r) % 3); k++) b.lathe(-0.36 + i * 0.24, 0.09 + r * 0.41 + k * 0.045, -0.02, [[0, 0.04], [0.012, 0.045], [0.05, 0.085], [0.085, 0.1], [0.085, 0.09], [0.03, 0.05]], tint([0xe8dcc0, 0x3f6d78, 0x8a3b32, 0x2b2f3a][(i * 3 + r) % 4], 0.92 + 0.12 * wild(i + r + k)), STONE, 14)
  for (const s of [-1, 1]) cord(b, [V(s * 0.53, 1.6, 0), V(s * 0.75, 0.9, 0.16), V(s * 1, 0.02, 0.3)], 0.018)
  cord(b, [V(-0.53, 1.12, -0.2), V(0, 1.09, -0.24), V(0.53, 1.12, -0.2)], 0.016)
}
