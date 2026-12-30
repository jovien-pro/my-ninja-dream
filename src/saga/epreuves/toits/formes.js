import { V, PI, TAU, tint, WOOD, CLOTH, METAL, LIGHT, STONE, GOLD, LEAF, TILE } from '../../../geo.js'
import { cord, log } from '../action/shapes.js'

// The festival of the race, drawn plank by plank. Original designs, in metres,
// feet at the origin, front towards -z.
const wild = (i) => { const s = Math.sin(i * 91.7 + 4.3) * 24634.63; return s - Math.floor(s) }
const oak = 0x8a5a31, dark = 0x4a2f20, pale = 0xc09660, iron = 0x474c55, brass = 0xb98742, red = 0xa8352a, cream = 0xf2e4c4, slate = 0x44505e
const arc = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n))
const wheelAt = (b, x, y, z, r, axis = 0) => b.place(x, y, z, [0, axis, PI / 2], (q) => {
  q.lathe(0, 0, 0, [[-0.05, r * 0.55], [-0.06, r], [0.06, r], [0.05, r * 0.55]], (i) => tint(oak, 0.8 + 0.3 * wild(i)), WOOD, 24)
  q.lathe(0, 0, 0, [[-0.07, r * 0.92], [-0.07, r * 1.03], [0.07, r * 1.03], [0.07, r * 0.92]], iron, METAL, 24, null, false)
  q.lathe(0, 0, 0, [[-0.1, 0.03], [-0.08, r * 0.26], [0.08, r * 0.26], [0.1, 0.03]], brass, GOLD, 12)
})

// Ribbed paper lantern, its brass caps, lit from inside.
export function paper(b, x, y, z, r, h, c = 0xffa050, i = 0, mat = LIGHT) {
  b.lathe(x, y - h / 2, z, arc(14, (t) => [t * h, r * (0.5 + 0.5 * Math.sin(PI * (0.1 + 0.8 * t)) ** 0.7) * (Math.round(t * 14) % 2 ? 1 : 0.965)]), (k, j) => tint(c, j % 2 ? 0.98 : 0.74), mat, 14)
  for (const s of [-1, 1]) b.lathe(x, y + s * h / 2 - 0.02, z, [[0, r * 0.5], [0.04, r * 0.5]], dark, WOOD, 10)
  b.lathe(x, y - h / 2 - 0.2, z, [[0, 0.028], [0.12, 0.018], [0.2, 0.012]], i % 2 ? red : cream, CLOTH, 6)
}
// One curved roof tile with its lip: the hero of the second phase.
export function tuile(b) {
  const w = 0.17, t = 0.024, row = (z, k) => arc(7, (s) => { const a = PI * (0.08 + 0.84 * s); return V(-Math.cos(a) * w * k, Math.sin(a) * w * 0.62 * k, z) })
  const under = (z, k) => row(z, k).map((p) => V(p.x * 0.88, p.y - t, p.z)).reverse()
  const ring = (z, k) => [...row(z, k), ...under(z, k)].reverse()
  b.skin([ring(-0.23, 1), ring(-0.19, 1.06), ring(-0.17, 1), ring(0.23, 0.92)], (i, j) => tint(slate, 0.84 + 0.26 * wild(i + j * 5)), TILE, false)
  for (const [z, k, s] of [[-0.23, 1, 1], [0.23, 0.92, -1]]) {
    const o = row(z, k), u = under(z, k).reverse()
    for (let i = 0; i < 7; i++) s > 0 ? b.face(o[i], o[i + 1], u[i + 1], u[i], slate, TILE) : b.face(o[i + 1], o[i], u[i], u[i + 1], slate, TILE)
  }
}
export function splinter(b) {
  b.box(0, 0, 0, 0.09, 0.06, 0.7, oak, 0.015, WOOD)
  b.tri(V(-0.045, 0.03, -0.35), V(0.045, 0.03, -0.35), V(0.01, 0, -0.56), pale, WOOD)
  b.tri(V(0.045, -0.03, -0.35), V(-0.045, -0.03, -0.35), V(0.01, 0, -0.56), pale, WOOD)
}
// Lantern for a roof edge: a bent bamboo mast on two feet, and its bell-pull.
export function mast(b) {
  for (const s of [-1, 1]) b.box(s * 0.28, 0.05, 0, 0.12, 0.1, 0.9, dark, 0.02, WOOD)
  b.box(0, 0.11, 0, 0.74, 0.07, 0.16, dark, 0.02, WOOD)
  const line = arc(9, (t) => V(0.72 * Math.max(0, t - 0.55) ** 1.5 * 2.4, 0.1 + 2.3 * Math.sin(t * PI * 0.5), 0))
  b.pipe(line, arc(9, (t) => 0.055 - 0.028 * t), 0x7f8f4a, WOOD, 9)
  for (let i = 1; i < 8; i++) b.ball(line[i].x, line[i].y, 0, 0.058 - 0.003 * i, 0.018, 0.058 - 0.003 * i, 0x5f6e36, WOOD, 8)
  const tip = line.at(-1)
  b.pipe([tip.clone(), V(tip.x, tip.y - 0.2, 0)], 0.012, iron, METAL, 5)
  paper(b, tip.x, tip.y - 0.52, 0, 0.24, 0.56, 0xd98a52, 1)
  b.lathe(tip.x, tip.y - 1.14, 0, [[0, 0.075], [0.03, 0.08], [0.1, 0.05], [0.14, 0.02]], brass, GOLD, 12)
}
// Rope from a roof lantern to the street, with small pennants and a handle.
export function pull(b, from, to) {
  const a = V(from.x, from.y, from.z), c = V(to.x, to.y, to.z), sag = (t) => a.clone().lerp(c, t).add(V(0, -0.7 * Math.sin(PI * t), 0))
  b.pipe(arc(16, sag), 0.02, 0xd8c08a, CLOTH, 5)
  const side = V().subVectors(c, a).setY(0).normalize().multiplyScalar(0.13)
  for (let i = 1; i < 12; i++) {
    const p = sag(i / 13), q = p.clone().add(side), r = p.clone().sub(side), low = p.clone().add(V(0, -0.34, 0)), tone = [red, cream, 0x3f7f78][i % 3]
    b.tri(q, r, low, tone, CLOTH)
    b.tri(r, q, low, tone, CLOTH)
  }
  const end = sag(1)
  b.pipe([end.clone(), end.clone().add(V(0, -0.34, 0))], 0.02, 0xd8c08a, CLOTH, 5)
  b.place(end.x, end.y - 0.46, end.z, [0, 0.6, 0], (q) => q.ring(0, 0, 0, 0.12, 0.12, 0.026, red, WOOD, 18, 6))
}
// A lantern put on wheels by somebody who wanted to tidy up faster.
export function trolley(b) {
  for (let i = 0; i < 5; i++) b.box(-0.36 + i * 0.18, 0.14, 0, 0.17, 0.06, 0.92, tint(oak, 0.82 + 0.3 * wild(i)), 0.012, WOOD)
  for (const s of [-1, 1]) {
    b.box(0, 0.08, s * 0.3, 0.8, 0.07, 0.09, dark, 0.012, WOOD)
    for (const t of [-1, 1]) wheelAt(b, t * 0.47, 0.1, s * 0.3, 0.1)
  }
}
export function heap(b) {
  const tones = [0xc8662a, 0xd98b32, 0xb04a26, 0xe0a848]
  b.lathe(0, 0, 0, arc(6, (t) => [0.62 * Math.sin(t * PI * 0.5), 1.15 * Math.cos(t * PI * 0.5) + 0.02]), (i, j) => tones[(i * 3 + j) % 4], LEAF, 18, (p, a, j) => {
    const g = 1 + 0.1 * Math.sin(a * 5 + j) + 0.06 * Math.sin(a * 11)
    p.x *= g
    p.z *= g
  })
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = 0.3 + 0.95 * wild(i), y = 0.62 * Math.sqrt(Math.max(0, 1 - (r / 1.3) ** 2)) + 0.04
    b.place(Math.cos(a) * r, y, Math.sin(a) * r, [wild(i + 7) - 0.5, a, wild(i + 3) - 0.5], (q) => {
      for (const s of [1, -1]) q.face(V(0, 0, 0.14 * s), V(0.07, 0.02, 0), V(0, 0, -0.14 * s), V(-0.07, 0.02, 0), tones[i % 4], LEAF)
    })
  }
}
// Gate of a fork: two lacquered posts, a curved lintel, an arrow nobody checked.
export function gate(b, color) {
  for (const s of [-1, 1]) {
    b.lathe(s * 1.75, 0, 0, [[0, 0.27], [0.24, 0.27], [0.3, 0.19]], 0x6d7078, STONE, 10, null, false)
    b.lathe(s * 1.75, 0.28, 0, [[0, 0.135], [1.6, 0.125], [3.3, 0.115]], color, WOOD, 16)
    for (const y of [0.5, 1.7, 3]) b.lathe(s * 1.75, y, 0, [[0, 0.142], [0.02, 0.152], [0.07, 0.152], [0.09, 0.14]], brass, GOLD, 16)
    cord(b, [V(s * 1.75, 3.35, 0.02), V(s * 1.28, 2.88, 0.03), V(s * 0.98, 2.94, 0.03)], 0.022, cream)
    paper(b, s * 1.24, 2.45, 0, 0.2, 0.46, color === red ? 0xff7a45 : 0xffe2a8, s + 1)
    b.pipe([V(s * 1.24, 2.68, 0), V(s * 1.24, 2.88, 0)], 0.012, iron, METAL, 5)
  }
  for (const [y, h, w, lift, c] of [[3.62, 0.24, 0.32, 0.4, color], [3.8, 0.11, 0.5, 0.44, 0x2f3138]])
    for (let i = -7; i < 7; i++) {
      const u = (x) => y + lift * Math.abs(x / 2.45) ** 2.6, x0 = i * 0.35, x1 = x0 + 0.35
      b.place(x0 + 0.175, (u(x0) + u(x1)) / 2, 0, [0, 0, Math.atan2(u(x1) - u(x0), 0.35)], (q) => q.box(0, 0, 0, 0.365, h, w, c, 0.015, WOOD))
    }
  b.box(0, 3.02, 0, 3.6, 0.16, 0.18, tint(color, 0.8), 0.02, WOOD)
  for (const x of [-0.6, 0.6]) b.pipe([V(x, 2.95, 0), V(x, 2.72, 0)], 0.014, iron, METAL, 5)
  b.box(0, 2.4, 0, 1.62, 0.66, 0.07, pale, 0.02, WOOD)
  for (const s of [-1, 1]) {
    b.box(0, 2.4 + s * 0.34, 0, 1.72, 0.06, 0.1, dark, 0.012, WOOD)
    const z = s * 0.042, tri = (p, q, r) => (s < 0 ? b.tri(p, r, q, color, CLOTH) : b.tri(p, q, r, color, CLOTH))
    tri(V(-0.16, 2.16, z), V(0.16, 2.16, z), V(0.16, 2.42, z))
    tri(V(-0.16, 2.16, z), V(0.16, 2.42, z), V(-0.16, 2.42, z))
    tri(V(-0.36, 2.4, z), V(0.36, 2.4, z), V(0, 2.68, z))
  }
}
// Ridge bell and its tall pennant, seen from the street over any roof.
export function ridge(b) {
  for (const s of [-1, 1]) {
    b.box(0, 0.05, s * 0.4, 0.9, 0.1, 0.14, dark, 0.02, WOOD)
    b.pipe([V(0, 0.08, s * 0.42), V(0, 1.42, s * 0.1)], [0.055, 0.04], red, WOOD, 9)
  }
  b.box(0, 1.42, 0, 0.12, 0.12, 0.62, red, 0.02, WOOD)
  b.lathe(0, 0.72, 0, [[0, 0.25], [0.02, 0.265], [0.07, 0.25], [0.24, 0.205], [0.27, 0.215], [0.3, 0.2], [0.44, 0.13], [0.5, 0.03]], (i, j) => tint(0xa9853f, j % 3 ? 1 : 1.2), GOLD, 22)
  b.lathe(0, 0.74, 0, [[0, 0.22], [0.2, 0.17]], 0x2c2418, METAL, 16)
  b.ball(0, 0.68, 0, 0.05, 0.06, 0.05, iron, METAL, 8)
  b.pipe([V(0, 1.2, 0), V(0, 1.36, 0)], 0.02, iron, METAL, 5)
  b.lathe(-0.36, 0, 0, [[0, 0.04], [5.2, 0.022]], 0x7f8f4a, WOOD, 8)
  b.ball(-0.36, 5.24, 0, 0.06, 0.06, 0.06, brass, GOLD, 8)
  const p = (u, v) => V(-0.33 + 0.62 * u * (1 - 0.35 * v), 5.1 - v * 2.7, 0.1 * v * Math.sin(v * 8 + u * 3))
  for (const [u0, u1, c] of [[0, 0.3, red], [0.3, 0.42, cream], [0.42, 1, red]]) b.skin(arc(16, (v) => [p(u0, v), p((u0 + u1) / 2, v), p(u1, v)]), c, CLOTH, true, false)
}
// Where there is no roof: pallets, tile crates and good intentions, 4 m high.
export function stack(b) {
  let y = 0
  for (let k = 0; k < 5; k++) {
    const w = 1.9 - k * 0.2, a = (wild(k) - 0.5) * 0.5
    b.place((wild(k + 9) - 0.5) * 0.22, y, (wild(k + 5) - 0.5) * 0.22, [0, a, 0], (q) => {
      for (const z of [-1, 0, 1]) q.box(0, 0.06, z * w * 0.42, w, 0.1, 0.12, dark, 0.015, WOOD)
      for (let i = 0; i < 6; i++) q.box((i / 5 - 0.5) * (w - 0.16), 0.14, 0, 0.2, 0.05, w, tint(oak, 0.8 + 0.34 * wild(i + k * 7)), 0.01, WOOD)
      if (k === 4) return
      for (const s of [-1, 1]) for (const t of [-1, 1]) q.box(s * w * 0.42, 0.45, t * w * 0.42, 0.1, 0.62, 0.1, dark, 0.015, WOOD)
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) q.place((i / 3 - 0.5) * w * 0.62, 0.2 + j * 0.13, (wild(i + j * 3) - 0.5) * 0.12, [0, (wild(i * 5 + j + k) - 0.5) * 0.2, 0], (o) => tuile(o), 1.15)
    })
    y += 0.78
  }
  cord(b, [V(-0.95, 0.1, 0.9), V(-0.7, 1.6, 0.75), V(-0.42, 3.1, 0.5), V(0, 3.4, 0)], 0.028)
  cord(b, [V(0.95, 0.1, -0.9), V(0.66, 1.7, -0.72), V(0.4, 3.1, -0.48), V(0, 3.4, 0)], 0.028)
  // Its bell hangs from an arm above the ring where the player stands.
  b.pipe([V(0, 3.2, 0), V(0, 4.3, 0), V(0, 4.45, -0.6), V(0, 4.4, -1.9)], [0.07, 0.06, 0.05, 0.035], red, WOOD, 9)
  b.lathe(0, 3.62, -1.85, [[0, 0.2], [0.05, 0.21], [0.22, 0.16], [0.36, 0.1], [0.4, 0.02]], brass, GOLD, 18)
  cord(b, [V(0, 3.66, -1.85), V(0, 2.4, -1.88), V(0, 1.5, -1.85)], 0.02, cream)
  b.lathe(0, 1.28, -1.85, [[0, 0.05], [0.16, 0.035], [0.24, 0.02]], red, CLOTH, 8)
}
// Eleven kilos, sitting. The cat of the roofs, and of nobody else.
const coats = { roux: [0xd98f4a, 0x9c5a2a, 0xf6ead2], gris: [0x9298a3, 0x5f6672, 0xeceef0], noir: [0x3b3740, 0x2a272e, 0xf2ece0], argile: [0xb9684a, 0x874531, 0xf0dcc0] }
export function cat(b, coat = 'roux') {
  const [fur, stripe, white] = coats[coat] ?? coats.roux, ink = 0x2a211e
  const skin = (i, j) => (j % 4 === 1 && i % 24 < 17 && i % 24 > 6 ? stripe : tint(fur, 0.94 + 0.1 * wild(i + j * 3)))
  b.lathe(0, 0, 0.05, arc(14, (t) => [0.02 + t * 0.5, 0.05 + 0.27 * Math.sin(PI * (0.17 + 0.72 * t)) ** 0.8]), skin, CLOTH, 24, (p) => (p.z *= 1.08))
  b.ball(0, 0.24, -0.15, 0.17, 0.2, 0.12, white, CLOTH, 14)
  b.ball(0, 0.6, -0.08, 0.2, 0.165, 0.17, fur, CLOTH, 18)
  for (const s of [-1, 1]) {
    b.lathe(s * 0.125, 0.7, -0.07, [[0, 0.075], [0.06, 0.05], [0.13, 0.008]], fur, CLOTH, 9, (p) => (p.z *= 0.55))
    b.lathe(s * 0.122, 0.705, -0.092, [[0, 0.045], [0.08, 0.008]], 0xe7a79a, CLOTH, 7, (p) => (p.z *= 0.5))
    b.ball(s * 0.07, 0.565, -0.21, 0.062, 0.05, 0.05, white, CLOTH, 10)
    // Eyes nearly shut: nothing here is worth opening them.
    b.pipe([V(s * 0.05, 0.645, -0.236), V(s * 0.085, 0.632, -0.238), V(s * 0.12, 0.645, -0.222)], 0.009, ink, CLOTH, 5)
    b.ball(s * 0.12, 0.05, -0.27, 0.075, 0.05, 0.1, white, CLOTH, 10)
    b.ball(s * 0.24, 0.1, 0.02, 0.1, 0.12, 0.17, fur, CLOTH, 12)
    for (let i = 0; i < 3; i++) b.pipe([V(s * 0.1, 0.565 - i * 0.014, -0.245), V(s * 0.27, 0.59 - i * 0.035, -0.22)], 0.0035, white, CLOTH, 4)
  }
  b.ball(0, 0.595, -0.262, 0.022, 0.016, 0.014, 0xc9756a, CLOTH, 8)
  for (let i = 0; i < 3; i++) b.box((i - 1) * 0.055, 0.745 - Math.abs(i - 1) * 0.008, -0.12, 0.022, 0.03, 0.1, stripe, 0.008, CLOTH)
  b.pipe(arc(12, (t) => V(0.3 * Math.sin(t * 2.6), 0.06 + 0.03 * Math.sin(t * 9), 0.3 - 0.5 * t)), arc(12, (t) => 0.062 - 0.02 * t), (i, j) => (j % 3 === 1 ? stripe : fur), CLOTH, 9)
  b.pipe(arc(14, (t) => V(0.155 * Math.sin(t * TAU), 0.475, 0.155 * Math.cos(t * TAU) - 0.05)), 0.018, red, CLOTH, 6)
  b.ball(0, 0.445, -0.215, 0.03, 0.03, 0.03, brass, GOLD, 9)
}
// Low hurdle of bamboo with paper streamers. 3.6 m wide, waist high.
export function hurdle(b) {
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) b.pipe([V(s * 1.7, 0, t * 0.42), V(s * 1.7, 0.98, t * 0.05)], 0.045, 0x7f8f4a, WOOD, 8)
    b.box(s * 1.7, 0.3, 0, 0.07, 0.07, 0.66, dark, 0.01, WOOD)
    b.ball(s * 1.7, 1.02, 0, 0.075, 0.075, 0.075, brass, GOLD, 10)
  }
  for (const y of [0.5, 0.88]) b.pipe(arc(8, (t) => V(-1.78 + 3.56 * t, y - 0.03 * Math.sin(PI * t), 0)), 0.042, y > 0.6 ? red : 0x97a65c, WOOD, 9)
  for (let i = 0; i < 9; i++) {
    const x = -1.4 + i * 0.35, c = i % 2 ? cream : red
    for (const s of [1, -1]) b.skin(arc(5, (t) => [V(x - 0.07 * s, 0.86 - t * 0.5, 0.05 * Math.sin(t * 6 + i)), V(x + 0.07 * s, 0.86 - t * 0.5, 0.05 * Math.sin(t * 6 + i))]), c, CLOTH, true, false)
  }
}
// What the public waves, in the frame of a hand: origin in the palm, -y along the
// fingers. A painted fan, a paper pennant, or two wooden clappers.
export function fan(b, i = 0) {
  const paper = [0xf3ead2, 0xe9c46a, 0xd9e4dc, 0xf0d5c4][i % 4], ink = [0xc43a2e, 0x2f5d7a, 0x3f7a5a, 0x7a4a86][i % 4], n = 9, open = 2.3
  const at = (k, r, lift = 0) => { const a = (k / n - 0.5) * open; return V(Math.sin(a) * r, -0.05 - Math.cos(a) * r, lift + (k % 2 ? 0.008 : -0.008) * (r / 0.3)) }
  for (let k = 0; k < n; k++) {
    for (const [r0, r1, c] of [[0.09, 0.17, paper], [0.17, 0.25, k > 2 && k < 6 ? ink : paper], [0.25, 0.3, ink]]) for (const s of [1, -1]) {
      const q = [at(k, r0), at(k, r1), at(k + 1, r1), at(k + 1, r0)]
      b.face(...(s > 0 ? q : q.reverse()), tint(c, k % 2 ? 0.93 : 1.03), CLOTH)
    }
  }
  for (let k = 0; k <= n; k++) b.pipe([V(0, -0.02, 0), at(k, 0.12)], k % n ? 0.004 : 0.008, dark, WOOD, 5)
  b.pipe([V(0, 0.05, 0), V(0, -0.05, 0)], 0.012, dark, WOOD, 7)
  cord(b, [V(0, 0.05, 0), V(0.02, 0.12, 0.01), V(0.015, 0.18, 0)], 0.006, ink)
}
export function pennant(b, i = 0) {
  const c = [0xc43a2e, 0x2f6f72, 0xd9a441, 0x6d4f86][i % 4]
  b.pipe([V(0, 0.08, 0), V(0, -0.62, 0)], [0.011, 0.008], 0x97a65c, WOOD, 7)
  b.ball(0, -0.63, 0, 0.018, 0.018, 0.018, brass, GOLD, 8)
  const at = (u, v) => V(0.01 + u * 0.36, -0.58 + v * 0.2 * (1 - 0.5 * u) + 0.02 * u, 0.03 * Math.sin(u * 7 + i))
  for (let k = 0; k < 6; k++) for (const s of [1, -1]) {
    const q = [at(k / 6, 0), at(k / 6, 1), at((k + 1) / 6, 1), at((k + 1) / 6, 0)]
    b.face(...(s > 0 ? q : q.reverse()), k === 2 || k === 3 ? cream : c, CLOTH)
  }
}
export function clappers(b) {
  for (const s of [-1, 1]) b.place(s * 0.03, -0.1, 0, [0, 0, s * 0.24], (q) => { q.box(0, 0, 0, 0.032, 0.24, 0.045, 0xb98a55, 0.008, WOOD); q.box(0, 0.09, 0, 0.036, 0.03, 0.049, red, 0.004, CLOTH) })
  cord(b, [V(-0.05, 0.03, 0), V(0, 0.07, 0.01), V(0.05, 0.03, 0)], 0.006, red)
}
// Straw cape and wide hat: under these, everybody is the same thief.
export function strawCape(b) {
  for (const [y, r0, r1, h, n] of [[1.36, 0.14, 0.4, 0.5, 34], [1.02, 0.3, 0.52, 0.55, 38]]) for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n, l = h * (0.86 + 0.28 * wild(i)), c = tint(0xc9a860, 0.72 + 0.46 * wild(i + 13))
    const p = (r, d, da) => V(Math.sin(a + da) * r, y - d, Math.cos(a + da) * r)
    for (const s of [1, -1]) b.face(p(r0, 0, -0.1 * s), p(r1, l * 0.8, -0.12 * s), p(r1 * 1.05, l, 0), p(r0, 0, 0.1 * s), c, CLOTH)
  }
  b.lathe(0, 1.6, 0, [[0, 0.56], [0.015, 0.565], [0.14, 0.34], [0.27, 0.12], [0.33, 0.02]], (i, j) => tint(0xd6b56a, 0.8 + 0.3 * wild(i * 3 + j)), CLOTH, 30)
  b.lathe(0, 1.585, 0, [[0, 0.55], [0.12, 0.33], [0.24, 0.1]], 0x8a6c38, CLOTH, 24)
  cord(b, arc(20, (t) => V(0.2 * Math.sin(t * TAU), 1.82, 0.2 * Math.cos(t * TAU))), 0.022, red)
}
// Oiled paper parasol, twelve ribs. The canopy hides everything above the knees.
export function parasol(b, i = 0) {
  const c = [0xb8402f, 0x2f6f72, 0xd9a441, 0x6d4f86, 0xd8cdb0][i % 5]
  b.lathe(0, 0.7, 0, [[0, 0.016], [1.5, 0.014]], 0x8d7a4a, WOOD, 7)
  const at = (a, r) => V(Math.sin(a) * r, 2.22 - 0.42 * (r / 1.05) ** 1.7, Math.cos(a) * r)
  for (let k = 0; k < 12; k++) {
    const a = (k * TAU) / 12, w = TAU / 12
    b.skin([0.03, 0.35, 0.7, 1.05].map((r) => [at(a + w, r), at(a + w / 2, r).add(V(0, -0.02 * r, 0)), at(a, r)]), (n, j) => (j === 2 ? cream : tint(c, 0.9 + 0.12 * (k % 2))), CLOTH, true, false)
    b.skin([1.05, 0.7, 0.35, 0.03].map((r) => [at(a + w, r).add(V(0, -0.012, 0)), at(a + w / 2, r).add(V(0, -0.012 - 0.02 * r, 0)), at(a, r).add(V(0, -0.012, 0))]), tint(c, 0.62), CLOTH, true, false)
    b.pipe([at(a, 0.03).add(V(0, -0.03, 0)), at(a, 1.06).add(V(0, -0.015, 0))], 0.009, dark, WOOD, 4)
  }
  b.lathe(0, 2.2, 0, [[0, 0.05], [0.05, 0.045], [0.12, 0.012]], dark, WOOD, 9)
}
// Finish posts, with an iron eye for the ribbon.
export function posts(b) {
  for (const s of [-1, 1]) {
    b.lathe(s * 2.3, 0, 0, [[0, 0.3], [0.2, 0.3], [0.26, 0.2]], 0x6d7078, STONE, 10, null, false)
    b.lathe(s * 2.3, 0.24, 0, arc(12, (t) => [2.9 * t, 0.1 + 0.012 * Math.sin(t * 40)]), (i, j) => ((i + j * 2) % 8 < 4 ? red : cream), WOOD, 16)
    b.ball(s * 2.3, 3.22, 0, 0.16, 0.16, 0.16, brass, GOLD, 14)
    b.place(s * 2.17, 1.5, 0, [0, 0, 0], (q) => q.ring(0, 0, 0, 0.06, 0.06, 0.016, iron, METAL, 12, 5))
  }
}
// Parade tower on wheels, 9 m of paper lanterns. In two parts, since one falls.
export function towerBase(b) {
  for (const s of [-1, 1]) {
    b.box(s * 1.1, 0.72, 0, 0.2, 0.24, 3.4, dark, 0.03, WOOD)
    for (const z of [-1.2, 1.2]) wheelAt(b, s * 1.36, 0.6, z, 0.6)
    b.box(0, 0.72, s * 1.5, 2.4, 0.2, 0.2, dark, 0.03, WOOD)
  }
  for (let i = 0; i < 11; i++) b.box(-1.15 + i * 0.23, 0.9, 0, 0.22, 0.08, 3.3, tint(oak, 0.8 + 0.3 * wild(i)), 0.012, WOOD)
  tier(b, 0.94, 1.05, 2.3, 0)
}
function tier(b, y, r, h, i) {
  const c = i % 2 ? 0x2f6f72 : red
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    b.box(s * r, y + h / 2, t * r, 0.14, h, 0.14, c, 0.02, WOOD)
    b.pipe([V(s * r, y + 0.15, t * r), V(-s * r, y + h - 0.15, t * r)], 0.032, tint(oak, 0.9), WOOD, 6)
  }
  for (const s of [-1, 1]) {
    b.box(0, y + h, s * r, r * 2.3, 0.12, 0.16, c, 0.02, WOOD)
    b.box(s * r, y + h, 0, 0.16, 0.12, r * 2.3, c, 0.02, WOOD)
    for (let k = 0; k < 3; k++) {
      paper(b, (k - 1) * r * 0.72, y + h * 0.62, s * (r + 0.24), 0.2, 0.52, [0xffa050, 0xffd27a, 0xff7f55][(k + i) % 3], k)
      paper(b, s * (r + 0.24), y + h * 0.62, (k - 1) * r * 0.72, 0.2, 0.52, [0xffd27a, 0xff7f55, 0xffa050][(k + i) % 3], k + 1)
      b.pipe([V((k - 1) * r * 0.72, y + h * 0.62 + 0.26, s * (r + 0.24)), V((k - 1) * r * 0.72, y + h, s * r)], 0.01, iron, METAL, 4)
      b.pipe([V(s * (r + 0.24), y + h * 0.62 + 0.26, (k - 1) * r * 0.72), V(s * r, y + h, (k - 1) * r * 0.72)], 0.01, iron, METAL, 4)
    }
  }
}
export function towerTop(b) {
  tier(b, 0, 0.94, 2.1, 1)
  tier(b, 2.16, 0.8, 1.8, 2)
  b.lathe(0, 4, 0, [[0, 1.5], [0.05, 1.54], [0.12, 1.3], [0.5, 0.7], [0.95, 0.24], [1.2, 0.08]], (i, j) => tint(slate, 0.86 + 0.24 * ((i + j) % 2)), TILE, 4, null, false, PI / 4)
  for (let i = 0; i < 4; i++) {
    const a = PI / 4 + (i * PI) / 2
    b.pipe([V(Math.sin(a) * 0.2, 5.05, Math.cos(a) * 0.2), V(Math.sin(a) * 0.8, 4.5, Math.cos(a) * 0.8), V(Math.sin(a) * 1.62, 4.12, Math.cos(a) * 1.62)], [0.05, 0.05, 0.07], brass, GOLD, 7)
    paper(b, Math.sin(a) * 1.62, 3.78, Math.cos(a) * 1.62, 0.14, 0.36, 0xffd27a, i)
  }
  b.lathe(0, 5.1, 0, [[0, 0.1], [0.14, 0.17], [0.28, 0.12], [0.36, 0.16], [0.44, 0.1], [0.9, 0.01]], brass, GOLD, 14)
}
// What is left of it on the ground: beams crossed over a hollow, torn paper.
export function wreck(b) {
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 + wild(i) * 0.4, r = 1.5 + wild(i + 4), l = 2.6 + wild(i + 2) * 1.6
    b.place(Math.sin(a) * r * 0.5, 0.45 + wild(i + 8) * 0.7, Math.cos(a) * r * 0.5, [0.35 * (wild(i) - 0.5), a, 0.5 * (wild(i + 1) - 0.5)], (q) => q.box(0, 0, 0, 0.15, 0.15, l, i % 3 ? red : 0x2f6f72, 0.02, WOOD))
  }
  for (let i = 0; i < 8; i++) {
    const a = i * 0.81, r = 1.1 + wild(i + 20) * 1.4
    paper(b, Math.sin(a) * r, 0.25 + 0.3 * wild(i + 3), Math.cos(a) * r, 0.2, 0.44, i % 3 ? 0xc77a44 : 0xffb060, i)
  }
  for (let i = 0; i < 16; i++) b.place((wild(i) - 0.5) * 4, 0.08, (wild(i + 30) - 0.5) * 4, [0.3 * wild(i), i, 0.5 * wild(i + 2)], tuile)
}
// A rope to undo: peg in the ground, tight line, fat knot at hand height.
export function knot(b) {
  b.lathe(0, 0, 0, [[0, 0.1], [0.4, 0.085], [0.46, 0.12], [0.54, 0.1]], dark, WOOD, 10)
  cord(b, [V(0, 0.4, 0), V(0, 0.8, 0.5), V(0, 1.3, 1.5), V(0, 1.7, 2.4)], 0.045)
  for (let i = 0; i < 3; i++) b.place(0, 0.62 + i * 0.05, 0.22 + i * 0.05, [0.7, 0, i * 0.5], (q) => q.ring(0, 0, 0, 0.13, 0.1, 0.045, 0xd8c08a, CLOTH, 16, 6))
}
// The great bell, in three parts: what stands, what sings, what strikes.
export function belfry(b) {
  for (const s of [-1, 1]) {
    for (const z of [-1, 1]) {
      b.lathe(s * 2.35, 0, z * 1.15, [[0, 0.42], [0.3, 0.42], [0.4, 0.3]], 0x6d7078, STONE, 8, null, false)
      b.pipe([V(s * 2.35, 0.35, z * 1.15), V(s * 2.1, 2.8, z * 0.85), V(s * 1.95, 5, z * 0.62)], [0.21, 0.19, 0.17], red, WOOD, 14)
      b.lathe(s * 2.33, 0.42, z * 1.13, [[0, 0.24], [0.26, 0.232]], brass, GOLD, 16)
    }
    b.box(s * 2.14, 2.1, 0, 0.16, 0.24, 1.9, tint(red, 0.82), 0.03, WOOD)
    b.box(s * 1.97, 4.86, 0, 0.24, 0.24, 1.7, tint(red, 0.82), 0.03, WOOD)
  }
  for (const z of [-0.62, 0.62]) b.box(0, 5.05, z, 5, 0.28, 0.26, red, 0.04, WOOD)
  b.box(0, 5.06, 0, 0.4, 0.34, 1.6, dark, 0.04, WOOD)
  // Small hipped roof, tiled in rows, tips turned up.
  for (const s of [-1, 1]) for (let j = 0; j < 5; j++) for (let i = 0; i < 16; i++) {
    const t = j / 5, y = 6.35 - t * 0.98 + 0.16 * t * t, z = s * (0.14 + t * 1.75), x = (i / 15 - 0.5) * (4.6 + t * 1.5)
    b.place(x, y + 0.14 * Math.abs(x / 3) ** 3, z, [s > 0 ? 0.52 : -0.52, s > 0 ? PI : 0, 0], tuile, [1.95, 1.4, 1.35])
  }
  b.pipe(arc(10, (t) => V((t - 0.5) * 5.2, 6.42 + 0.5 * Math.abs(t * 2 - 1) ** 3, 0)), 0.15, 0x343c46, TILE, 10)
  for (const s of [-1, 1]) b.lathe(s * 2.64, 6.8, 0, [[0, 0.12], [0.16, 0.17], [0.42, 0.02]], brass, GOLD, 12)
  for (const s of [-1, 1]) paper(b, s * 2.62, 4.3, -1.15, 0.26, 0.64, 0xffb35c, s + 1)
}
// Hung from its own ear: origin at the top, so that it swings.
export function bigBell(b) {
  const body = [[-2.45, 1.02], [-2.42, 1.08], [-2.28, 1.08], [-2.2, 1.02], [-1.9, 0.95], [-1.62, 0.91], [-1.56, 0.95], [-1.46, 0.95], [-1.4, 0.89], [-0.95, 0.85], [-0.9, 0.88], [-0.82, 0.88], [-0.76, 0.82], [-0.5, 0.7], [-0.32, 0.5], [-0.22, 0.24], [-0.2, 0.05]]
  b.lathe(0, 0, 0, body, (i, j) => tint(0x8f7136, [1, 2, 6, 7, 10, 11].includes(j) ? 1.26 : 0.9 + 0.1 * wild(i)), GOLD, 48)
  b.lathe(0, 0, 0, [[-2.44, 0.98], [-2, 0.86], [-0.9, 0.76]], 0x241d12, METAL, 30)
  for (let i = 0; i < 24; i++) for (const [y, r] of [[-1.08, 0.88], [-1.22, 0.895]]) {
    const a = ((i + (y > -1.1 ? 0.5 : 0)) * TAU) / 24
    b.ball(r * Math.sin(a), y, r * Math.cos(a), 0.045, 0.045, 0.045, 0xc79c52, GOLD, 8)
  }
  // Two people cast on the skirt, one rope between them: rule number three.
  for (const s of [-1, 1]) {
    b.ball(s * 0.34, -1.73, -0.9, 0.05, 0.055, 0.03, 0xd3a95c, GOLD, 8)
    b.pipe([V(s * 0.34, -1.79, -0.92), V(s * 0.36, -2.02, -0.965)], [0.05, 0.075], 0xd3a95c, GOLD, 8)
    b.pipe([V(s * 0.32, -1.83, -0.94), V(s * 0.16, -1.76, -0.955), V(0, -1.74, -0.96)], 0.018, 0xd3a95c, GOLD, 5)
  }
  b.pipe(arc(12, (t) => V(0.24 * Math.cos(t * PI), -0.24 + 0.26 * Math.sin(t * PI), 0)), 0.07, 0x7d6130, GOLD, 9)
}
// Striking log on its ropes, origin at the beam it hangs from, blow towards -z.
export function ram(b) {
  log(b, 0, -2.75, 0.2, 2.6, 0.2, 3)
  for (const z of [-0.6, 1]) {
    cord(b, [V(0, 0, z * 0.6), V(0, -1.4, z * 0.85), V(0, -2.58, z)], 0.035)
    b.place(0, -2.75, z, [0, 0, 0], (q) => q.ring(0, 0, 0, 0.215, 0.215, 0.03, iron, METAL, 24, 6))
  }
  for (const s of [-1, 1]) {
    cord(b, [V(s * 0.16, -2.75, 1.3), V(s * 0.9, -3, 2.1), V(s * 1.5, -3.5, 2.7)], 0.03, cream)
    b.lathe(s * 1.5, -3.76, 2.7, [[0, 0.06], [0.2, 0.045], [0.28, 0.025]], red, CLOTH, 9)
  }
}
export function gong(b) {
  for (const s of [-1, 1]) {
    b.box(s * 0.42, 0.05, 0, 0.1, 0.1, 0.5, dark, 0.02, WOOD)
    b.pipe([V(s * 0.42, 0.08, 0), V(s * 0.38, 1.3, 0)], 0.035, red, WOOD, 8)
  }
  b.box(0, 1.3, 0, 1, 0.08, 0.08, red, 0.02, WOOD)
  for (const s of [-1, 1]) cord(b, [V(s * 0.16, 1.28, 0), V(s * 0.12, 1.06, 0)], 0.014, cream)
  b.place(0, 0.78, 0, [PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[-0.03, 0.29], [-0.035, 0.32], [0.03, 0.325], [0.04, 0.26], [0.045, 0.12], [0.07, 0.05]], (i, j) => tint(brass, j > 2 ? 1.25 : 0.95), GOLD, 30))
}
// Falling rock, and the crest of a street flood.
export function rock(b) {
  b.ball(0, 0, 0, 0.72, 0.62, 0.68, 0x7a7568, STONE, 14, (p, a, j) => p.multiplyScalar(1 + 0.16 * Math.sin(a * 3 + j * 1.7) + 0.08 * Math.sin(a * 7 - j)))
  for (let i = 0; i < 4; i++) b.ball(0.5 * Math.sin(i * 1.9), 0.3 * Math.cos(i * 2.3), 0.5 * Math.cos(i * 1.9), 0.3, 0.26, 0.3, tint(0x7a7568, 0.8 + 0.3 * wild(i)), STONE, 8, (p, a, j) => p.multiplyScalar(1 + 0.15 * Math.sin(a * 4 + j)))
}
// Two metres of flood, foam on top. Set several side by side, facing -z.
export function crest(b) {
  const p = (u, t) => {
    const a = t * 2.5, r = 0.62 * (1 - 0.35 * t)
    return V((u - 0.5) * 2.1, 0.02 + 0.98 * Math.sin(Math.min(a, 1.9) * 0.83) ** 1.1 + 0.05 * Math.sin(u * 9 + t * 4), 0.95 - 1.15 * t - r * Math.max(0, a - 1.7) * 0.5)
  }
  const tone = (i, j) => (j > 9 ? 0xeaf6f4 : j > 7 ? 0xa8d8d6 : tint(0x3d7f8c, 0.86 + 0.03 * j))
  b.skin(arc(12, (t) => arc(8, (u) => p(1 - u, t))), tone, CLOTH, true, false)
  b.skin(arc(12, (t) => arc(8, (u) => p(u, t).add(V(0, 0.03, 0.05)))), tone, CLOTH, true, false)
  for (let i = 0; i < 12; i++) b.ball((i / 11 - 0.5) * 2, 0.96 + 0.1 * wild(i), -0.32 - 0.2 * wild(i + 6), 0.11 + 0.07 * wild(i + 2), 0.09, 0.12, 0xf4fbfa, CLOTH, 7)
}
export function whirl(b) {
  for (let k = 0; k < 3; k++) b.pipe(arc(46, (t) => { const a = t * 15 + (k * TAU) / 3, r = 0.35 + 1.15 * t ** 1.4; return V(Math.sin(a) * r, 0.1 + t * 4.4, Math.cos(a) * r) }), arc(46, (t) => 0.05 + 0.13 * Math.sin(t * PI)), tint(0xd9b878, 0.86 + 0.14 * k), CLOTH, 6)
}

// What a rival runs away with, held under the arm. Origin in the middle.
// The brush of a man who scrubs stone all day: worn wood, bristles gone on one side.
function brush(b) {
  b.box(0, 0.05, 0, 0.17, 0.07, 0.46, 0x9a6b3c, 0.03, WOOD)
  b.box(0, 0.1, 0, 0.12, 0.035, 0.36, 0xb98750, 0.016, WOOD)
  cord(b, arc(12, (t) => V(0.11 * Math.sin(t * TAU), 0.08 - 0.06 * Math.cos(t * TAU), -0.24)), 0.012, red)
  for (let i = 0; i < 6; i++) for (let j = 0; j < 13; j++) {
    const x = (i - 2.5) * 0.026, z = (j - 6) * 0.034, l = 0.13 - 0.05 * (j / 12) - 0.03 * wild(i * 13 + j), lean = 0.03 * (wild(i + j * 7) - 0.5)
    b.pipe([V(x, 0.02, z), V(x + lean, -l, z + lean)], 0.0085, tint(0xd9bd84, 0.72 + 0.4 * wild(i + j * 3)), CLOTH, 4)
  }
}
export const loots = { brosse: brush }
