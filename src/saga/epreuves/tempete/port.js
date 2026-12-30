import { V, PI, TAU, mix, tint, WOOD, CLOTH, METAL, LIGHT, STONE, GOLD, GLASS } from '../../../geo.js'
import { cord } from '../action/shapes.js'
import { cat } from '../toits/formes.js'

// The port of Kiri, on the night of the great tide. All original, in metres. Feet
// or keel at y = 0, front towards -z. The boat keeps the deck of the raft: 0.43 m
// high, 3.4 by 4.7 m. Swapping one for the other changes no rule.
const wild = (i) => { const s = Math.sin(i * 61.9 + 5.7) * 31415.927; return s - Math.floor(s) }
const oak = 0x7d5330, dark = 0x46301f, pale = 0xb08a58, iron = 0x3f444c, hemp = 0xc4b083, brass = 0xb98742, tar = 0x23262b, slate = 0x2e3a44, chalk = 0xe9e4d4, coral = 0xb4483a, sea = 0x35607a
const arc = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))

function planks(b, width, from, to, y, tone, seed = 0) {
  const n = Math.round(width / 0.31)
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * (width / n), cut = 0.12 * (wild(i + seed) - 0.5)
    b.box(x, y, (from + to) / 2 + cut, width / n - 0.014, 0.055, to - from, tint(tone, 0.78 + 0.36 * wild(i * 3 + seed)), 0.012, WOOD)
    for (const z of [from + 0.12, to - 0.12]) b.ball(x, y + 0.028, z + cut, 0.014, 0.007, 0.014, 0x2f3238, METAL, 6)
  }
}
// A ring lying flat.
const hoop = (b, x, y, z, r, w, c, m, n = 28, k = 6) => b.place(x, y, z, [PI / 2, 0, 0], (q) => q.ring(0, 0, 0, r, r, w, c, m, n, k))
// Cloth seen from both sides: at(u, v) gives the point, u and v from 0 to 1.
function cloth(b, at, n, m, color) {
  for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) {
    const q = [at(i / n, k / m), at(i / n, (k + 1) / m), at((i + 1) / n, (k + 1) / m), at((i + 1) / n, k / m)], c = typeof color === 'function' ? color(i, k) : color
    b.face(...q, c, CLOTH)
    b.face(...q.reverse(), c, CLOTH)
  }
}
// One fish, lying along x, about `size` long.
function fish(b, x, y, z, size, tone, yaw = 0, tilt = 0) {
  b.place(x, y, z, [tilt, yaw, 0], (q) => {
    q.lathe(0, 0, 0, [[-0.5, 0.012], [-0.44, 0.06], [-0.3, 0.11], [-0.08, 0.125], [0.16, 0.085], [0.34, 0.035], [0.4, 0.02]].map(([s, r]) => [s * size, r * size, r * size * 0.55]), (i, j) => (i % 12 < 6 ? tint(tone, 0.92 + 0.12 * wild(j)) : tint(0xe6e8e4, 0.95)), CLOTH, 12, (p) => p.set(p.y, p.x, p.z))
    for (const s of [-1, 1]) q.pipe([V(0.38 * size, 0, 0), V(0.52 * size, s * 0.12 * size, 0)], [0.022 * size, 0.008 * size], tint(tone, 0.8), CLOTH, 6)
    q.pipe([V(-0.12 * size, 0.11 * size, 0), V(0.08 * size, 0.16 * size, 0)], [0.012 * size, 0.004 * size], tint(tone, 0.72), CLOTH, 5)
    for (const s of [-1, 1]) q.ball(-0.4 * size, 0.022 * size, s * 0.038 * size, 0.018 * size, 0.018 * size, 0.01 * size, 0x15181c, STONE, 7)
  })
}

// The boat with no name on its hull: tarred black, one long scull at the stern, a
// lamp that shows only half its light. The eye painted on each bow is shut.
export function skiff(b) {
  const from = -3.5, to = 3, n = 20
  const at = (k) => {
    const z = mix(from, to, k), nose = Math.max(0, (0.3 - k) / 0.3), tail = Math.max(0, (k - 0.82) / 0.18)
    return { z, wide: 1.84 * Math.sqrt(Math.max(0.004, 1 - nose ** 2.2)) * (1 - 0.3 * tail ** 2), rail: 0.6 + 0.86 * nose ** 1.9 + 0.42 * tail ** 1.7, keel: -0.24 + 0.62 * nose ** 2.3 + 0.3 * tail ** 2 }
  }
  const strakes = 6, side = (o, s, v, out = 0) => V(s * (o.wide * (0.78 + 0.22 * Math.sin((v * PI) / 2)) + out), mix(o.keel, o.rail, v), o.z)
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const a = at(i / n), c = at((i + 1) / n)
    for (let k = 0; k < strakes; k++) {
      const v0 = k / strakes, v1 = (k + 1) / strakes, tone = k === strakes - 1 ? tint(0x4a4f57, 0.86 + 0.2 * wild(i)) : tint(tar, 0.84 + 0.5 * wild(i * 0.37 + k * 7 + (i >> 2)))
      const out = [side(a, s, v0, 0.034), side(c, s, v0, 0.034), side(c, s, v1, 0.01), side(a, s, v1, 0.01)], under = [side(a, s, v0), side(c, s, v0), side(c, s, v0, 0.034), side(a, s, v0, 0.034)]
      const inner = [side(a, s, v0, -0.03), side(a, s, v1, -0.03), side(c, s, v1, -0.03), side(c, s, v0, -0.03)]
      for (const [q, color] of [[out, tone], [under, 0x14161a], [inner, tint(oak, 0.7 + 0.18 * wild(k + i))]]) b.face(...(s > 0 ? q.reverse() : q), color, WOOD)
    }
    const bottom = [V(0, a.keel - 0.02, a.z), V(0, c.keel - 0.02, c.z), side(c, s, 0, 0.034), side(a, s, 0, 0.034)]
    b.face(...(s > 0 ? bottom.reverse() : bottom), tar, WOOD)
  }
  for (const s of [-1, 1]) {
    b.pipe(arc(n, (t) => { const o = at(t); return V(s * o.wide, o.rail + 0.012, o.z) }), 0.06, tint(dark, 1.1), WOOD, 10)
    // The shut eye: a lid, a line, five lashes.
    const o = at(0.13), e = side(o, s, 0.66, 0.05), next = side(at(0.2), s, 0.66, 0.05), d = next.clone().sub(e).normalize(), up = V(0, 1, 0)
    const p = (u, v) => e.clone().add(d.clone().multiplyScalar(u)).add(up.clone().multiplyScalar(v)).add(V(s * 0.014, 0, 0))
    b.pipe(arc(10, (t) => p(-0.05 + 0.44 * t, -0.075 * Math.sin(t * PI))), 0.017, chalk, STONE, 6)
    b.pipe(arc(10, (t) => p(-0.03 + 0.4 * t, 0.09 * Math.sin(t * PI))), 0.009, tint(chalk, 0.7), STONE, 5)
    for (let i = 0; i < 5; i++) { const t = 0.16 + i * 0.17; b.pipe([p(-0.05 + 0.44 * t, -0.075 * Math.sin(t * PI)), p(-0.07 + 0.48 * t, -0.075 * Math.sin(t * PI) - 0.06)], [0.011, 0.005], chalk, STONE, 5) }
    // Fenders of old rope, so that it never knocks on a quay.
    for (const k of [0.42, 0.62, 0.8]) {
      const r = at(k), top = V(s * (r.wide + 0.05), r.rail, r.z)
      cord(b, [top, top.clone().add(V(s * 0.05, -0.2, 0))], 0.014, hemp)
      b.lathe(top.x + s * 0.07, top.y - 0.52, top.z, [[0, 0.03], [0.05, 0.085], [0.16, 0.1], [0.27, 0.085], [0.33, 0.03]], (i, j) => tint(hemp, 0.68 + 0.3 * ((i + j) % 2)), CLOTH, 12)
    }
  }
  // Stem, and the stern board with its notch for the scull.
  b.pipe([V(0, 0.28, from + 0.1), V(0, 1, from - 0.03), V(0, 1.62, from - 0.16), V(0, 1.82, from - 0.06)], [0.1, 0.1, 0.075, 0.055], tar, WOOD, 11)
  {
    const o = at(1)
    for (let k = 0; k < 6; k++) b.box(0, mix(o.keel, o.rail, (k + 0.5) / 6), o.z, 2 * o.wide * (0.82 + 0.18 * (k / 6)), (o.rail - o.keel) / 6 - 0.012, 0.07, tint(tar, 0.9 + 0.5 * wild(k + 70)), 0.016, WOOD)
    for (const s of [-1, 1]) b.box(s * 0.09, o.rail + 0.09, o.z, 0.055, 0.2, 0.09, dark, 0.016, WOOD)
  }
  planks(b, 3.34, -2, 2.55, 0.4, pale)
  for (let i = 0; i < 4; i++) { const z = -2.18 - i * 0.27; b.box(0, 0.4, z, 2 * at((z - from) / (to - from)).wide - 0.18, 0.055, 0.25, tint(pale, 0.76 + 0.24 * wild(i + 60)), 0.012, WOOD) }
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) b.box(s * 1.71, 0.53, -1.7 + i * 0.56, 0.07, 0.22, 0.075, dark, 0.014, WOOD)
  // The scull, polished where two hands have held it every night, a rag round the pin.
  b.pipe([V(0.3, 1.42, 1.72), V(0.02, 1.08, 3.02), V(-0.3, 0.12, 4.5)], [0.034, 0.046, 0.05], (i, j) => (j < 1 ? tint(pale, 1.1) : oak), WOOD, 10)
  b.place(-0.36, -0.06, 4.82, [0.62, 0, 0], (q) => q.box(0, 0, 0, 0.05, 0.28, 0.92, oak, 0.024, WOOD))
  b.lathe(0.02, 0.98, 3.0, [[0, 0.06], [0.03, 0.085], [0.12, 0.09], [0.16, 0.06]], 0x8f8a80, CLOTH, 12)
  // Post and lamp. Three sides are shuttered: it lights the coins, not the face.
  b.pipe([V(0, 0.42, 0.25), V(0.02, 2.42, 0.25), V(0.02, 2.62, 0.12), V(0.02, 2.6, -0.16)], [0.06, 0.045, 0.032, 0.026], dark, WOOD, 10)
  b.pipe([V(0.02, 2.6, -0.14), V(0.02, 2.44, -0.16)], 0.01, iron, METAL, 6)
  b.box(0.02, 2.22, -0.16, 0.17, 0.3, 0.17, 0xffbe58, 0.02, LIGHT)
  for (const x of [-0.1, 0.1]) b.box(0.02 + x, 2.22, -0.16, 0.02, 0.36, 0.22, iron, 0.006, METAL)
  b.box(0.02, 2.22, -0.262, 0.22, 0.36, 0.02, iron, 0.006, METAL)
  b.box(0.02, 2.03, -0.16, 0.25, 0.03, 0.25, iron, 0.008, METAL)
  b.lathe(0.02, 2.4, -0.16, [[0, 0.17], [0.03, 0.165], [0.1, 0.05], [0.13, 0.03]], iron, METAL, 4, null, false, PI / 4)
  // A coil of rope, wound flat by somebody very tidy.
  for (let i = 0; i < 4; i++) hoop(b, -1.2, 0.45, -1.75, 0.1 + i * 0.062, 0.028, tint(hemp, 0.86 + 0.08 * (i % 2)), CLOTH, 26, 7)
}

// Mankichi's stall: ice, five kinds of fish, slates all rubbed out and written again.
export function stall(b) {
  for (const x of [-1.5, 1.5]) for (const z of [-0.85, 0.85]) b.pipe([V(x, 0, z), V(x * 0.99, 2.34 + (z < 0 ? 0 : 0.36), z)], 0.052, tint(dark, 1.15), WOOD, 9)
  for (let i = 0; i < 5; i++) b.box(0, 0.16 + i * 0.145, -0.83, 3.06, 0.13, 0.045, tint(sea, 0.76 + 0.3 * wild(i + 3)), 0.014, WOOD)
  // Three trays of crushed ice, tilted towards the customer.
  for (const k of [-1, 0, 1]) b.place(k * 1.0, 0.94, -0.28, [0.24, 0, 0], (q) => {
    q.box(0, -0.05, 0, 0.96, 0.05, 1.06, oak, 0.012, WOOD)
    for (const s of [-1, 1]) { q.box(s * 0.47, 0.01, 0, 0.035, 0.15, 1.08, tint(oak, 0.8), 0.01, WOOD); q.box(0, 0.01, s * 0.53, 0.96, 0.15, 0.035, tint(oak, 0.86), 0.01, WOOD) }
    for (let i = 0; i < 26; i++) q.ball((wild(i + k * 40) - 0.5) * 0.82, 0.0 + 0.03 * wild(i + 9), (wild(i * 3 + k) - 0.5) * 0.94, 0.09, 0.045, 0.085, tint(0xd6e6ec, 0.9 + 0.14 * wild(i)), STONE, 7)
    if (k < 0) for (let i = 0; i < 5; i++) fish(q, 0.02 * (i % 2), 0.085, -0.38 + i * 0.19, 0.74, 0x4d6f86, 0.05 * (wild(i) - 0.5), PI / 2)
    if (!k) for (let i = 0; i < 3; i++) fish(q, 0, 0.1, -0.32 + i * 0.32, 0.84, [0xc4564a, 0xd0705a, 0xb84a44][i], 0.08 * (wild(i + 5) - 0.5), PI / 2)
    if (k > 0) {
      for (let i = 0; i < 9; i++) fish(q, -0.2 + (i % 2) * 0.4, 0.08 + (i % 3) * 0.012, -0.42 + i * 0.105, 0.34, 0x8a98a0, (wild(i + 2) - 0.5) * 0.5, PI / 2)
      // A crab that has made up its mind to leave.
      q.ball(0.24, 0.13, 0.32, 0.13, 0.065, 0.1, coral, STONE, 12)
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) q.pipe([V(0.24 + s * 0.1, 0.13, 0.28 + i * 0.05), V(0.24 + s * 0.2, 0.18, 0.26 + i * 0.07), V(0.24 + s * 0.25, 0.09, 0.25 + i * 0.09)], [0.017, 0.013, 0.007], coral, STONE, 6)
        q.pipe([V(0.24 + s * 0.09, 0.14, 0.24), V(0.24 + s * 0.17, 0.2, 0.15)], 0.02, coral, STONE, 7)
        q.ball(0.24 + s * 0.18, 0.21, 0.12, 0.045, 0.032, 0.06, tint(coral, 1.12), STONE, 9)
      }
    }
  })
  // Prices: slates on spikes, chalk marks only.
  for (let i = 0; i < 3; i++) b.place(-0.98 + i * 0.98, 1.1, -0.74, [-0.3, 0.06 * (i - 1), 0.05 * (1 - i)], (q) => {
    q.box(0, 0.1, 0, 0.3, 0.2, 0.018, slate, 0.004, STONE)
    for (let k = 0; k < 2 + i; k++) q.box(-0.08 + k * 0.05, 0.1, -0.011, 0.012, 0.11 - 0.02 * (k % 2), 0.004, chalk, 0, STONE)
    q.box(0, 0.045, -0.011, 0.2, 0.01, 0.004, tint(chalk, 0.75), 0, STONE)
  })
  // Canopy in two blues, wet and heavy, with a wave cut along its hem.
  cloth(b, (u, v) => V((u - 0.5) * 3.5, mix(2.78, 2.26, v) - 0.07 * Math.sin(v * PI) - 0.03 * Math.sin(u * 19) * v, mix(1.12, -1.24, v)), 14, 4, (i) => (i % 2 ? 0x47718b : 0xdfe3da))
  cloth(b, (u, v) => V((u - 0.5) * 3.5, 2.26 - 0.03 * Math.sin(u * 19) - v * (0.24 + 0.09 * Math.abs(Math.sin(u * PI * 7))), -1.24 - 0.02 * v), 28, 2, (i) => ((i >> 1) % 2 ? 0x3c627b : 0xcfd4cc))
  // Hanging from the bar: a dried ray, and a net full of glass floats.
  b.pipe([V(-1.48, 2.2, -0.86), V(1.48, 2.2, -0.86)], 0.026, dark, WOOD, 8)
  cord(b, [V(-1.02, 2.2, -0.88), V(-1.02, 1.98, -0.9)], 0.01)
  cloth(b, (u, v) => { const w = 0.24 * Math.sin(Math.min(1, v * 1.25 + 0.08) * PI) + 0.012; return V(-1.02 + (u - 0.5) * 2 * w, 1.98 - v * 0.52, -0.9 + 0.05 * Math.cos((u - 0.5) * 5)) }, 6, 6, (i, k) => tint(0xc7a878, 0.78 + 0.3 * wild(i * 2 + k)))
  cord(b, [V(1.02, 2.2, -0.88), V(1.02, 1.96, -0.9)], 0.01)
  for (let i = 0; i < 5; i++) b.ball(1.02 + 0.11 * Math.cos(i * 2.4), 1.8 - 0.075 * i, -0.9 + 0.08 * Math.sin(i * 2.4), 0.092, 0.092, 0.092, [0x5fa39a, 0x4f8fae, 0x86b58e][i % 3], GLASS, 14)
  for (let i = 0; i < 7; i++) cord(b, arc(7, (t) => V(1.02 + 0.2 * Math.sin(t * PI) * Math.cos((i * TAU) / 7), 1.96 - 0.6 * t, -0.9 + 0.17 * Math.sin(t * PI) * Math.sin((i * TAU) / 7))), 0.006, 0x8f8464, 40)
}

// Oshima's eel tank: a vat with staves and hoops, a lid of slats, and eleven
// customers who look out to see whether it is the sea yet.
export function tank(b) {
  const r0 = 0.6, r1 = 0.7, high = 0.82, n = 22
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n, w = (TAU * r1) / n - 0.006, h = high + 0.03 * wild(i)
    b.place(0, 0, 0, a, (q) => q.place(0, h / 2, (r0 + r1) / 2, [-(r1 - r0) / high, 0, 0], (p) => p.box(0, 0, 0, w, h, 0.05, tint(oak, 0.76 + 0.4 * wild(i * 7)), 0.012, WOOD)))
  }
  for (const [y, w] of [[0.14, 0.05], [0.44, 0.045], [0.72, 0.05]]) hoop(b, 0, y, 0, mix(r0, r1, y / high) + 0.035, w * 0.5, 0x8a6a34, GOLD, 40)
  b.lathe(0, 0.6, 0, [[0, 0.6], [0.006, 0.001]], (i) => tint(0x1d3b42, 0.9 + 0.24 * wild(i)), GLASS, 24)
  // Half a lid. The other half has floated off already.
  for (let i = 0; i < 5; i++) { const x = -0.58 + i * 0.13, l = 2 * Math.sqrt(Math.max(0.02, 0.5 - x * x)); b.box(x, high + 0.045, 0, 0.09, 0.035, l, tint(pale, 0.8 + 0.3 * wild(i + 20)), 0.01, WOOD) }
  b.box(-0.32, high + 0.075, 0.22, 0.66, 0.03, 0.07, dark, 0.01, WOOD)
  for (let i = 0; i < 5; i++) {
    const a = -1.2 + i * 0.72, x = 0.2 + 0.2 * Math.cos(a), z = 0.42 * Math.sin(a), up = 0.28 + 0.2 * wild(i + 4), lean = 0.18 + 0.16 * wild(i), tone = tint(0x2f3a30, 0.9 + 0.5 * wild(i + 8))
    const body = arc(9, (t) => V(x + lean * t * t + 0.035 * Math.sin(t * 7 + i), 0.55 + up * 1.35 * Math.sin(t * 1.5), z * (1 + 0.24 * t)))
    b.pipe(body, arc(9, (t) => 0.046 - 0.006 * t), (k) => (k % 9 < 5 ? tone : 0xc9c39a), CLOTH, 9)
    const head = body.at(-1)
    b.ball(head.x + 0.03, head.y, head.z, 0.075, 0.042, 0.045, tone, CLOTH, 10)
    for (const s of [-1, 1]) b.ball(head.x + 0.06, head.y + 0.022, head.z + s * 0.03, 0.012, 0.012, 0.009, 0xf0dfa0, STONE, 7)
  }
  // The price, on a slate: nine strokes. Behind it, cut with a knife, four.
  b.place(0, 0.5, -0.74, [-0.1, 0, 0.03], (q) => {
    q.box(0, 0, 0, 0.4, 0.28, 0.02, slate, 0.005, STONE)
    q.box(0, 0, 0.012, 0.45, 0.33, 0.014, dark, 0.008, WOOD)
    for (let i = 0; i < 9; i++) q.box(-0.14 + (i % 5) * 0.055 + (i > 4 ? 0.03 : 0), i > 4 ? -0.055 : 0.055, -0.013, 0.011, 0.075, 0.004, chalk, 0, STONE)
    cord(q, [V(-0.18, 0.16, 0), V(0, 0.27, 0.05), V(0.18, 0.16, 0)], 0.009)
  })
  // The ladle that measures short.
  b.pipe([V(0.5, high + 0.12, 0.42), V(0.72, 0.4, 0.62)], 0.014, dark, WOOD, 7)
  b.lathe(0.75, 0.3, 0.65, [[0, 0.03], [0.02, 0.06], [0.09, 0.075], [0.09, 0.065], [0.03, 0.05]], brass, GOLD, 14)
}

// Osen's fog horn. When the wind takes it from behind, it announces itself.
export function horn(b) {
  for (const z of [-0.62, 0.66]) {
    for (const s of [-1, 1]) b.pipe([V(s * 0.56, 0, z), V(s * 0.09, 1.34, z * 0.94)], [0.06, 0.048], tint(oak, 0.86), WOOD, 9)
    b.box(0, 0.5, z * 0.97, 0.86, 0.07, 0.06, dark, 0.014, WOOD)
    b.pipe(arc(8, (t) => V(0.24 * Math.cos(PI + t * PI), 1.44 + 0.2 * Math.sin(PI + t * PI), z * 0.94)), 0.035, iron, METAL, 7)
  }
  b.box(0, 0.48, 0.02, 0.09, 0.08, 1.3, dark, 0.014, WOOD)
  // The tube rises towards the street and opens like a flower.
  const line = arc(22, (t) => V(0, 1.42 + 0.72 * t ** 2.6, 1.3 - 2.55 * t)), wide = arc(22, (t) => 0.055 + 0.09 * t + 0.42 * t ** 7)
  b.pipe(line, wide, (i, j) => tint(j % 6 === 0 ? 0x8d6b2c : brass, 0.88 + 0.16 * wild(j)), GOLD, 26)
  const mouth = line.at(-1), dir = mouth.clone().sub(line.at(-2)).normalize(), tilt = Math.atan2(dir.y, -dir.z)
  b.place(mouth.x, mouth.y, mouth.z, [tilt - PI / 2, 0, 0], (q) => {
    q.lathe(0, 0, 0, [[0, 0.55], [0.03, 0.6], [0.05, 0.61], [0.035, 0.57], [-0.12, 0.36], [-0.5, 0.16]], (i, j) => (j > 2 ? 0x3a2a17 : tint(0xd0a052, 0.92 + 0.1 * (i % 2))), GOLD, 30)
  })
  for (const k of [5, 10, 15]) { const p = line[k], w = wide[k]; b.place(p.x, p.y, p.z, [Math.atan2(line[k + 1].y - p.y, -(line[k + 1].z - p.z)) - PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[-0.035, w + 0.004], [-0.018, w + 0.022], [0.018, w + 0.022], [0.035, w + 0.004]], 0x6f5324, GOLD, 24)) }
  // Mouthpiece worn bright, and the scarf she blows through when it freezes.
  b.lathe(0, 1.42, 1.36, [[-0.07, 0.05], [-0.02, 0.09], [0.03, 0.1], [0.05, 0.085], [0, 0.04]], 0xe2bd6a, GOLD, 18, (p) => p.set(p.x, p.z, p.y))
  cloth(b, (u, v) => V(0.06 + 0.1 * v + 0.02 * Math.sin(v * 8), 1.4 - v * 0.62, 1.16 + (u - 0.5) * 0.2 + 0.03 * Math.sin(v * 6 + u * 3)), 3, 7, (i, k) => (k % 3 === 2 ? 0xe9dcc0 : coral))
  b.lathe(0, 1.42, 1.16, [[-0.1, 0.075], [-0.05, 0.095], [0.05, 0.095], [0.1, 0.075]], coral, CLOTH, 16, (p) => p.set(p.x, p.z, p.y))
  // The step she stands on, painted with an arrow for each side of the street.
  b.box(0, 0.14, 1.78, 0.86, 0.26, 0.52, tint(oak, 1.05), 0.02, WOOD)
  for (const s of [-1, 1]) b.tri(V(s * 0.36, 0.275, 1.78), V(s * 0.16, 0.275, 1.78 + s * 0.11), V(s * 0.16, 0.275, 1.78 - s * 0.11), chalk, STONE)
}

// One boot standing at y = 0, toe towards -z.
function boot(b, x, y, z, i, yaw = 0, high = 0.26) {
  const hide = [0x5a3a26, 0x3d3a3a, 0x6f4a2c, 0x2f3b40, 0x7a5a38][i % 5]
  b.place(x, y, z, yaw, (q) => {
    q.lathe(0, 0.05, 0.03, [[0, 0.052, 0.062], [0.08, 0.05, 0.056], [high * 0.62, 0.056, 0.062], [high, 0.066, 0.07], [high, 0.052, 0.056], [high * 0.5, 0.03, 0.036]], (k, j) => (j > 3 ? 0x1c1613 : tint(hide, 0.9 + 0.16 * wild(k + i))), CLOTH, 14)
    q.ball(0, 0.062, -0.065, 0.052, 0.045, 0.1, tint(hide, 1.08), CLOTH, 12)
    q.box(0, 0.015, -0.055, 0.1, 0.03, 0.2, 0x241c17, 0.012, CLOTH)
    q.box(0, 0.022, 0.066, 0.088, 0.044, 0.075, 0x241c17, 0.01, CLOTH)
    for (let k = 0; k < 3; k++) q.pipe([V(-0.03, 0.105 + k * 0.036, -0.045 + k * 0.012), V(0.03, 0.112 + k * 0.036, -0.045 + k * 0.012)], 0.005, hemp, CLOTH, 5)
  })
}
// Tasuké's shelves: other people's soles, sorted by the way they walk.
export function boots(b) {
  for (const x of [-0.8, 0.8]) b.box(x, 1.08, 0, 0.055, 2.16, 0.46, tint(dark, 1.1), 0.014, WOOD)
  for (let k = 0; k < 7; k++) b.box(-0.68 + k * 0.226, 1.08, 0.215, 0.215, 2.1, 0.03, tint(oak, 0.62 + 0.24 * wild(k)), 0.01, WOOD)
  for (let r = 0; r < 5; r++) b.box(0, 0.09 + r * 0.42, 0, 1.6, 0.045, 0.46, tint(oak, 0.84 + 0.2 * wild(r + 5)), 0.012, WOOD)
  b.box(0, 2.19, 0, 1.78, 0.07, 0.56, dark, 0.024, WOOD)
  for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) {
    const k = r * 4 + i, x = -0.58 + i * 0.385
    if (k === 6) continue // somebody came back for these
    if (r === 4) { boot(b, x - 0.075, 1.79, 0, k, 0.05, 0.2); boot(b, x + 0.075, 1.79, 0, k, -0.05, 0.2) } else for (const s of [-1, 1]) boot(b, x + s * 0.075, 0.112 + r * 0.42, 0.01, k, s * -0.06 + 0.12 * (wild(k) - 0.5), 0.2 + 0.08 * wild(k + 3))
  }
  // Tickets, tied to the laces.
  for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) if (r * 4 + i !== 6) b.place(-0.58 + i * 0.385, 0.085 + r * 0.42, -0.236, [0, 0, 0.12 * (wild(r * 4 + i) - 0.5)], (q) => { q.box(0, -0.035, 0, 0.07, 0.085, 0.006, 0xe6d9b8, 0.002, CLOTH); q.box(0, -0.03, -0.004, 0.04, 0.008, 0.002, 0x4a3a30, 0, STONE); q.box(0, -0.048, -0.004, 0.034, 0.008, 0.002, 0x4a3a30, 0, STONE) })
  // One pair hangs outside and swings, last, hammer and all.
  cord(b, [V(0.86, 2.12, -0.1), V(0.93, 2.02, -0.14), V(0.93, 1.7, -0.14)], 0.009)
  for (const s of [-1, 1]) boot(b, 0.93 + s * 0.065, 1.44, -0.14 + s * 0.03, 22, 0.3 * s, 0.24)
  b.pipe([V(-0.87, 1.5, -0.12), V(-0.89, 1.14, -0.12)], 0.016, pale, WOOD, 8)
  b.place(-0.87, 1.52, -0.12, [0, 0, PI / 2], (q) => q.lathe(0, 0, 0, [[-0.075, 0.034], [-0.03, 0.022], [0.04, 0.024], [0.09, 0.008]], iron, METAL, 12))
}

// Oshima's scale and its six weights. One of the six is honest.
export function scales(b) {
  b.box(0, 0.05, 0, 0.5, 0.1, 0.32, dark, 0.03, WOOD)
  b.lathe(0, 0.1, 0, [[0, 0.09], [0.03, 0.06], [0.08, 0.034], [0.5, 0.026], [0.55, 0.045], [0.6, 0.02]], brass, GOLD, 16)
  b.place(0, 0.66, 0, [0, 0, 0.16], (q) => {
    q.pipe([V(-0.4, -0.02, 0), V(-0.2, 0.025, 0), V(0, 0.03, 0), V(0.2, 0.025, 0), V(0.4, -0.02, 0)], [0.012, 0.018, 0.026, 0.018, 0.012], 0xcfa455, GOLD, 9)
    q.pipe([V(0, 0.03, 0), V(0, 0.15, 0)], [0.012, 0.003], iron, METAL, 6)
  })
  for (const s of [-1, 1]) {
    const top = V(s * 0.395, 0.64 + s * 0.063, 0), y = top.y - 0.36
    for (let i = 0; i < 3; i++) b.pipe([top, V(top.x + 0.15 * Math.cos(i * 2.1), y + 0.02, 0.15 * Math.sin(i * 2.1))], 0.004, iron, METAL, 5)
    b.lathe(top.x, y - 0.03, 0, [[0, 0.03], [0.012, 0.1], [0.045, 0.165], [0.05, 0.16], [0.02, 0.09]], 0xcfa455, GOLD, 22)
  }
  b.ball(-0.395, 0.235, 0, 0.05, 0.04, 0.05, 0x7a8a6a, STONE, 9)
  for (let i = 0; i < 6; i++) {
    const w = 0.034 + 0.011 * i, x = -0.26 + i * 0.105 + 0.01 * i
    b.lathe(x, 0, -0.3, [[0, w], [w * 1.5, w * 0.94], [w * 1.7, w * 0.4], [w * 2.1, w * 0.46], [w * 2.3, w * 0.2]], i === 2 ? 0xd9b45e : 0x6d6a64, i === 2 ? GOLD : METAL, 14)
  }
}

// What the ferryman keeps on board: a stove, coffee, blankets folded edge to edge,
// and his change, from the biggest coin to the smallest.
export function coffee(b) {
  b.box(0.12, 0.2, 0.02, 0.86, 0.38, 0.5, tint(oak, 0.72), 0.02, WOOD)
  b.box(0.12, 0.41, 0.02, 0.92, 0.05, 0.56, dark, 0.014, WOOD)
  for (const x of [-0.16, 0.4]) b.box(x, 0.2, -0.24, 0.045, 0.4, 0.02, iron, 0.005, METAL)
  for (let i = 0; i < 7; i++) {
    const tone = [0x6b7a86, 0x8a6a5c, 0x56645a, 0x7d7460][i % 4]
    b.box(0.32, 0.465 + i * 0.058, 0.03, 0.44, 0.052, 0.4, tone, 0.02, CLOTH)
    b.box(0.32, 0.465 + i * 0.058, -0.173, 0.445, 0.018, 0.012, tint(tone, 1.35), 0.004, CLOTH)
  }
  // Stove: three feet, a red mouth, the pot that never leaves it.
  b.place(-0.5, 0, 0, 0, (q) => {
    for (let i = 0; i < 3; i++) q.pipe([V(0.13 * Math.cos(i * 2.1), 0.14, 0.13 * Math.sin(i * 2.1)), V(0.19 * Math.cos(i * 2.1), 0, 0.19 * Math.sin(i * 2.1))], 0.018, iron, METAL, 7)
    q.lathe(0, 0.12, 0, [[0, 0.12], [0.03, 0.17], [0.2, 0.175], [0.24, 0.19], [0.26, 0.19], [0.24, 0.15]], (i, j) => tint(iron, 0.85 + 0.2 * wild(i + j)), METAL, 20)
    q.box(0, 0.23, -0.17, 0.13, 0.08, 0.02, 0xff7a2c, 0.01, LIGHT)
    q.lathe(0, 0.375, 0, [[0, 0.02], [0.004, 0.14]], 0xff9a3c, LIGHT, 14)
    q.lathe(0, 0.39, 0, [[0, 0.09], [0.02, 0.115], [0.12, 0.1], [0.19, 0.07], [0.21, 0.075], [0.23, 0.05], [0.25, 0.012]], (i, j) => tint(0x3f5f73, 0.9 + 0.16 * wild(i * 2 + j)), METAL, 18)
    q.ball(0, 0.655, 0, 0.018, 0.018, 0.018, brass, GOLD, 8)
    q.pipe([V(-0.09, 0.45, 0), V(-0.17, 0.5, 0), V(-0.2, 0.585, 0)], [0.022, 0.017, 0.012], 0x3f5f73, METAL, 8)
    q.pipe(arc(8, (t) => V(0.09 + 0.075 * Math.sin(t * PI), 0.56 - 0.12 * t, 0)), 0.01, dark, WOOD, 7)
  })
  b.lathe(-0.13, 0.436, -0.13, [[0, 0.034], [0.07, 0.04], [0.07, 0.034], [0.01, 0.028]], 0xc9ccc8, METAL, 14)
  for (let i = 0; i < 6; i++) b.lathe(-0.2, 0.436 + i * 0.0125, 0.16, [[0, 0.052 - i * 0.0058], [0.01, 0.052 - i * 0.0058], [0.0115, 0.02]], i % 2 ? 0xd7b45e : 0xb98742, GOLD, 16)
}

// The ship's deckhouse, torn off by the sea with four people in it. They now stand
// on top, 0.72 m above the water, next to a cat who chose the best place.
export function deckhouse(b) {
  const top = (x) => 0.66 - 0.024 * x * x, paint = 0x4d7f7a
  for (let i = 0; i < 12; i++) {
    const x = -1.76 + i * 0.32, l = 2.36 - (i === 0 ? 0.7 : i === 11 ? 0.46 : 0.1 * wild(i)), at = top(x)
    b.place(x, at, 0.05 * (wild(i + 6) - 0.5) + (i ? 0 : 0.3), [0, 0, 0.048 * -x], (q) => q.box(0, 0, 0, 0.308, 0.055, l, tint(0x8d8a7c, 0.76 + 0.34 * wild(i * 3)), 0.012, WOOD))
  }
  // Walls, still painted, going down into the water, with a splintered edge.
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) {
    const x = -1.62 + i * 0.324, h = 0.95 + 0.4 * wild(i + s * 9)
    b.box(x, top(x) - 0.04 - h / 2, s * 1.05, 0.31, h, 0.05, tint(paint, 0.74 + 0.36 * wild(i + s * 20)), 0.012, WOOD)
  }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const h = 0.85 + 0.4 * wild(i + s * 31); b.box(s * 1.74, top(1.74) - 0.04 - h / 2, -0.87 + i * 0.35, 0.05, h, 0.335, tint(paint, 0.72 + 0.34 * wild(i + s * 40)), 0.012, WOOD) }
  for (const s of [-1, 1]) b.box(0, 0.585, s * 1.1, 3.62, 0.085, 0.06, 0xe4dcc6, 0.018, WOOD)
  for (const s of [-1, 1]) b.box(s * 1.79, 0.545, 0, 0.06, 0.085, 2.2, 0xe4dcc6, 0.018, WOOD)
  // Portholes: the lamps inside are still lit.
  for (const s of [-1, 1]) for (const x of [-1.05, 0, 1.05]) b.place(x, 0.34, s * 1.085, [s * PI / 2, 0, 0], (q) => {
    q.lathe(0, 0, 0, [[0, 0.125], [0.012, 0.001]], 0xffc873, LIGHT, 20)
    hoop(q, 0, 0.012, 0, 0.142, 0.026, brass, GOLD)
    for (let i = 0; i < 6; i++) q.ball(0.142 * Math.cos(i * 1.047), 0.036, 0.142 * Math.sin(i * 1.047), 0.012, 0.01, 0.012, 0x7d5c24, GOLD, 6)
  })
  // Hatch, wrong way round, stove pipe bent by the wave, end of a rope ladder.
  b.place(1.32, 0.68, 0.62, [0, 0.12, -0.03], (q) => { q.box(0, 0.05, 0, 0.66, 0.1, 0.6, 0xe4dcc6, 0.02, WOOD); q.box(0, 0.12, 0, 0.72, 0.05, 0.66, tint(paint, 0.86), 0.018, WOOD); q.place(0.02, 0.145, 0.02, -0.5, (p) => cat(p, 'gris')) })
  b.pipe([V(-1.42, 0.6, 0.72), V(-1.42, 1.18, 0.72), V(-1.36, 1.36, 0.7), V(-1.14, 1.5, 0.64)], 0.085, 0x34383d, METAL, 14)
  b.place(-1.1, 1.52, 0.63, [0, 0.2, -1.05], (q) => q.lathe(0, 0, 0, [[0, 0.1], [0.03, 0.17], [0.05, 0.17], [0.15, 0.03]], 0x34383d, METAL, 16))
  b.lathe(-1.42, 0.63, 0.72, [[0, 0.17], [0.02, 0.17], [0.05, 0.09]], brass, GOLD, 18)
  for (const z of [-0.98, -0.72]) cord(b, arc(8, (t) => V(-1.7 - 0.12 * Math.sin(t * 3), 0.6 - 0.95 * t, z + 0.05 * t)), 0.017)
  for (let i = 0; i < 3; i++) b.pipe([V(-1.77, 0.4 - i * 0.24, -1), V(-1.79, 0.4 - i * 0.24, -0.68)], 0.02, pale, WOOD, 7)
  // The rail they hold on to, what is left of it.
  for (const x of [-1.62, -0.55, 0.52]) b.pipe([V(x, 0.62, 1.02), V(x - 0.02, 1.02 - 0.05 * (x > 0), 1.05)], 0.026, 0xe4dcc6, WOOD, 8)
  cord(b, [V(-1.64, 1.02, 1.05), V(-1.1, 0.93, 1.06), V(-0.57, 1.02, 1.05), V(0, 0.9, 1.07), V(0.5, 0.97, 1.05), V(0.86, 0.7, 1.12)], 0.018)
}

// A cooking pot, upside down, as one wears it. It is not even the right one.
export function pot(b) {
  b.lathe(0, 0, 0, [[0, 0.198], [0.012, 0.212], [0.03, 0.2], [0.16, 0.19], [0.215, 0.165], [0.24, 0.1], [0.245, 0.001]], (i, j) => tint(j > 3 ? 0x2c2a2a : 0xb06a3c, 0.84 + 0.24 * wild(i * 3 + j)), GOLD, 26)
  b.lathe(0, 0, 0, [[0.03, 0.17], [0, 0.198]], 0x5e3a22, GOLD, 22)
  for (const s of [-1, 1]) {
    b.pipe(arc(8, (t) => V(s * (0.2 + 0.065 * Math.sin(t * PI)), 0.075, 0.07 * Math.cos(t * PI))), 0.013, 0x8d6b2c, GOLD, 7)
    for (const z of [-0.07, 0.07]) b.ball(s * 0.2, 0.075, z, 0.02, 0.02, 0.02, 0x7d5c24, GOLD, 7)
  }
  // A dent, mended with a rivet, and a radish that will not let go.
  b.ball(0.06, 0.13, -0.186, 0.018, 0.018, 0.01, 0x7d5c24, GOLD, 8)
  b.ball(-0.07, 0.262, 0.03, 0.036, 0.034, 0.036, 0xc2455c, CLOTH, 10)
  for (let i = 0; i < 3; i++) b.pipe([V(-0.07, 0.285, 0.03), V(-0.07 + 0.05 * Math.cos(i * 2.1), 0.36, 0.03 + 0.05 * Math.sin(i * 2.1))], [0.007, 0.011], 0x5d8a45, CLOTH, 5)
}

// Personne, a gull of the port. Has listened to people announce themselves at
// corners for years, and does it better than they do.
export function gull(b) {
  const white = 0xf1efe8, grey = 0x8f9ba6, ink = 0x23262b, bill = 0xe3a52c
  b.lathe(0, 0.24, 0, [[-0.23, 0.014], [-0.17, 0.055], [-0.04, 0.1], [0.08, 0.098], [0.17, 0.066], [0.21, 0.05]], white, CLOTH, 16, (p) => p.set(p.x, p.z + p.y * 0.36, -p.y))
  b.pipe([V(0, 0.3, -0.17), V(0, 0.375, -0.2), V(0, 0.41, -0.205)], [0.058, 0.048, 0.05], white, CLOTH, 12)
  b.ball(0, 0.43, -0.215, 0.062, 0.058, 0.072, white, CLOTH, 14)
  b.pipe([V(0, 0.428, -0.27), V(0, 0.424, -0.33), V(0, 0.404, -0.352)], [0.022, 0.017, 0.004], bill, STONE, 8)
  b.ball(0, 0.411, -0.33, 0.007, 0.009, 0.012, coral, STONE, 6)
  for (const s of [-1, 1]) {
    b.ball(s * 0.05, 0.445, -0.242, 0.013, 0.014, 0.012, 0xf3dc78, STONE, 9)
    b.ball(s * 0.058, 0.446, -0.246, 0.007, 0.008, 0.007, 0x111111, STONE, 7)
    // A brow: nobody has ever been so considerate.
    b.pipe([V(s * 0.03, 0.472, -0.262), V(s * 0.056, 0.462, -0.24)], 0.006, grey, CLOTH, 5)
    b.place(s * 0.092, 0.27, 0.03, [0.34, s * 0.1, s * 0.1], (q) => {
      q.ball(0, 0, 0, 0.026, 0.075, 0.19, grey, CLOTH, 13)
      for (let i = 0; i < 4; i++) q.place(s * 0.004, -0.022 + i * 0.014, 0.16 + 0.03 * i, [0.08 * i, 0, 0], (p) => p.box(0, 0, 0.05, 0.013, 0.022, 0.15, i % 2 ? 0x33383f : ink, 0.005, CLOTH))
      q.ball(0, 0.03, 0.27, 0.01, 0.012, 0.016, white, CLOTH, 6)
    })
    b.pipe([V(s * 0.04, 0.16, 0.0), V(s * 0.043, 0.07, 0.012), V(s * 0.043, 0.012, -0.005)], [0.013, 0.009, 0.01], 0xd98f3a, STONE, 7)
    for (let i = -1; i < 2; i++) b.pipe([V(s * 0.043, 0.01, 0), V(s * 0.043 + i * 0.028, 0.006, -0.062)], [0.009, 0.004], 0xd98f3a, STONE, 5)
    b.tri(V(s * 0.043, 0.012, 0), V(s * 0.043 + 0.028, 0.008, -0.06), V(s * 0.043 - 0.028, 0.008, -0.06), 0xd98f3a, STONE)
  }
  for (let i = -1; i < 2; i++) b.place(0, 0.175, 0.2, [0.3, i * 0.16, 0], (q) => q.box(0, 0, 0.05, 0.045, 0.012, 0.13, white, 0.004, CLOTH))
}

// Ichibei's shirts across the street. His brother hung them out. width: metres.
export const shirts = (width) => (b) => {
  const line = (x) => 1.7 - 0.36 * (1 - ((2 * x) / width) ** 2), n = Math.max(3, Math.round(width / 1.06)), tones = [0x3f5f7f, 0xe9e2cf, 0x8c4a3f, 0x5f7a6a, 0xe9e2cf, 0xc9a24e]
  cord(b, arc(24, (t) => { const x = (t - 0.5) * width; return V(x, line(x), 0) }), 0.014)
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * width, y = line(x), tone = tones[i % tones.length], striped = i % 3 === 1, lean = 0.1 * (wild(i) - 0.3)
    const body = (u, v) => V(x + (u - 0.5) * (0.5 + 0.07 * v) + lean * v * v, y - 0.015 - v * 0.66 - 0.02 * Math.sin(u * 9 + i), 0.16 * v * v + 0.035 * Math.sin(u * 7 + v * 4 + i) * v)
    cloth(b, body, 8, 7, (k, j) => (j === 6 ? tint(tone, 0.72) : k === 4 ? tint(tone, 0.84) : striped && k % 2 ? tint(sea, 1.1) : tint(tone, 0.94 + 0.1 * wild(k + j * 3))))
    for (const s of [-1, 1]) cloth(b, (u, v) => { const d = 0.24 + 0.5 * v; return V(x + s * (d - 0.16 * v * v) + lean * v, y - 0.02 - 0.5 * v ** 1.5 - u * (0.17 - 0.05 * v), 0.1 * v + 0.05 * Math.sin(v * 5 + i + s)) }, 2, 5, (k, j) => (j === 4 ? tint(tone, 0.72) : striped && j % 2 ? tint(sea, 1.1) : tint(tone, 0.9 + 0.1 * wild(j + i))))
    // Collar, two buttons, two pegs.
    b.pipe(arc(8, (t) => V(x - 0.1 + 0.2 * t, y - 0.03 - 0.055 * Math.sin(t * PI), -0.012)), 0.014, tint(tone, 0.78), CLOTH, 6)
    for (let k = 0; k < 3; k++) { const p = body(0.5, 0.24 + k * 0.22); b.ball(p.x, p.y, p.z - 0.012, 0.014, 0.014, 0.008, 0xf0e6cf, STONE, 7) }
    for (const s of [-1, 1]) b.box(x + s * 0.2, y + 0.005, 0, 0.018, 0.08, 0.032, pale, 0.004, WOOD)
  }
  for (const s of [-1, 1]) b.ball((s * width) / 2, line(width / 2), 0, 0.05, 0.05, 0.05, dark, WOOD, 9)
}

// ——— What one meets in the flooded streets of a port, at night ———
// A tooth of the reef, brought in by the tide, still dressed: weed, limpets, foam line.
export function reef(b) {
  for (const [i, x, z, r, h, lean] of [[0, 0, 0, 0.72, 1.5, 0.1], [1, -0.74, 0.16, 0.5, 0.86, -0.22], [2, 0.72, -0.14, 0.54, 1.02, 0.24], [3, 0.24, 0.66, 0.42, 0.6, 0.1], [4, -0.36, -0.6, 0.38, 0.5, -0.12]]) {
    b.lathe(x, -0.9, z, [[0, r * 1.25], [0.62, r * 1.12], [0.95, r * 0.98], [0.95 + h * 0.4, r * 0.7], [0.95 + h * 0.75, r * 0.4], [0.95 + h, r * 0.08]], (k, j) => tint(j < 2 ? 0x2f4a3c : j === 2 ? 0x6f7466 : 0x2b2f38, 0.76 + 0.44 * wild(k * 5 + j + i * 7)), STONE, 11, (p, a) => {
      const g = 1 + 0.16 * Math.sin(a * 3 + i * 2) + 0.1 * Math.sin(a * 5 + p.y * 3)
      p.x = p.x * g + lean * Math.max(0, p.y - 0.6)
      p.z *= g
    }, false)
    for (let k = 0; k < 5; k++) { const a = k * 1.7 + i; b.lathe(x + r * 0.96 * Math.cos(a) + lean * 0.2, 0.02 + 0.1 * wild(k + i), z + r * 0.96 * Math.sin(a), [[0, 0.06], [0.03, 0.045], [0.06, 0.008]], 0xcfc6ae, STONE, 9) }
  }
  for (let i = 0; i < 9; i++) { const a = i * 0.71, x = 0.8 * Math.cos(a), z = 0.66 * Math.sin(a); b.pipe([V(x, 0.2, z), V(x * 1.2, 0.04, z * 1.2), V(x * 1.5 + 0.1 * Math.sin(i), -0.02, z * 1.5)], [0.03, 0.026, 0.008], tint(0x4d6b3a, 0.8 + 0.4 * wild(i)), CLOTH, 6) }
}
// A channel marker: red and white, caged lamp on top, a skirt of mussels.
export function buoy(b) {
  b.lathe(0, -0.6, 0, [[0, 0.2], [0.14, 0.52], [0.5, 0.64], [0.74, 0.6], [0.92, 0.4], [0.98, 0.16]], (i, j) => (j < 2 ? tint(0x33463c, 0.8 + 0.4 * wild(i)) : tint(j % 2 ? 0xe6dfcd : coral, 0.9 + 0.12 * wild(i + j))), METAL, 24)
  for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4 + 0.4; b.pipe([V(0.36 * Math.cos(a), 0.3, 0.36 * Math.sin(a)), V(0.15 * Math.cos(a), 1.5, 0.15 * Math.sin(a))], 0.026, i % 2 ? 0xe6dfcd : coral, METAL, 8) }
  for (const [y, r] of [[0.72, 0.285], [1.12, 0.217], [1.5, 0.155]]) hoop(b, 0, y, 0, r, 0.02, iron, METAL, 22)
  b.lathe(0, 1.5, 0, [[0, 0.11], [0.03, 0.12], [0.2, 0.115], [0.25, 0.08]], 0xff7a4a, LIGHT, 16)
  b.lathe(0, 1.76, 0, [[0, 0.15], [0.03, 0.145], [0.1, 0.05], [0.13, 0.015]], iron, METAL, 16)
  for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4; b.pipe([V(0.13 * Math.cos(a), 1.5, 0.13 * Math.sin(a)), V(0.13 * Math.cos(a), 1.78, 0.13 * Math.sin(a))], 0.009, iron, METAL, 6) }
  for (let i = 0; i < 16; i++) { const a = i * 2.4; b.ball(0.62 * Math.cos(a), -0.08 + 0.1 * wild(i), 0.62 * Math.sin(a), 0.05, 0.075, 0.04, tint(0x2d3547, 0.8 + 0.4 * wild(i + 2)), STONE, 7) }
  b.ring(0.56, 0.12, 0, 0.09, 0.09, 0.02, iron, METAL, 16, 6)
  cord(b, [V(0.62, 0.06, 0), V(1, -0.03, 0.2), V(1.4, -0.06, 0.1)], 0.022)
}
// The customs jetty, gone to sea with its counter shut and its barrier down.
export function pontoon(b) {
  for (const x of [-1.02, 1.02]) b.lathe(x, -0.26, 0, [[-1.15, 0.2], [-1.1, 0.27], [0, 0.29], [1.1, 0.27], [1.15, 0.2]], (i, j) => tint(0x4a5a62, 0.8 + 0.3 * wild(i + j)), METAL, 14, (p) => p.set(p.x, p.z, p.y))
  for (let i = 0; i < 9; i++) b.box(0, 0.05, -1.12 + i * 0.28, 3.1 + 0.12 * (wild(i) - 0.5), 0.06, 0.262, tint(0x8b8474, 0.74 + 0.36 * wild(i + 4)), 0.012, WOOD)
  for (const x of [-1.42, 1.42]) for (const z of [-1, 1]) { b.pipe([V(x, -0.3, z), V(x, 0.72, z)], 0.075, dark, WOOD, 10); b.lathe(x, 0.72, z, [[0, 0.09], [0.04, 0.09], [0.1, 0.02]], iron, METAL, 10) }
  // The booth: a shutter pulled down, a sign, a stamp on a string.
  b.box(0.55, 0.62, 0.55, 1.1, 1.1, 0.7, tint(sea, 0.86), 0.02, WOOD)
  for (let i = 0; i < 6; i++) b.box(0.55, 0.72 + i * 0.072, 0.19, 0.8, 0.064, 0.022, tint(0xd8cfb6, 0.84 + 0.18 * (i % 2)), 0.008, WOOD)
  b.box(0.55, 0.66, 0.13, 0.92, 0.045, 0.2, dark, 0.012, WOOD)
  for (const s of [-1, 1]) b.place(0.55, 1.32, 0.55 + s * 0.22, [s * 0.5, 0, 0], (q) => q.box(0, 0, 0, 1.36, 0.06, 0.54, tint(0x39424c, 0.9 + 0.1 * s), 0.014, WOOD))
  b.place(0.55, 1.02, 0.165, [0, 0, 0.09], (q) => { q.box(0, 0, 0, 0.44, 0.16, 0.02, chalk, 0.006, WOOD); for (let i = 0; i < 5; i++) q.box(-0.14 + i * 0.07, 0, -0.012, 0.03, 0.075 - 0.02 * (i % 2), 0.004, coral, 0, STONE) })
  cord(b, [V(0.2, 0.66, 0.05), V(0.18, 0.5, 0.03)], 0.007)
  b.lathe(0.18, 0.36, 0.03, [[0, 0.04], [0.02, 0.04], [0.04, 0.018], [0.12, 0.024], [0.14, 0.01]], dark, WOOD, 12)
  // Barrier, down across the whole width: rules are rules, even adrift.
  b.box(-1.3, 0.45, -0.62, 0.16, 0.8, 0.16, dark, 0.02, WOOD)
  for (let i = 0; i < 9; i++) b.lathe(-1.18 + i * 0.29, 0.8, -0.62, [[0, 0.048], [0.29, 0.048]], i % 2 ? 0xe6dfcd : coral, WOOD, 12, (p) => p.set(p.y, p.x, p.z))
}
