import { V, PI, TAU, tint, WOOD, CLOTH, METAL, LIGHT, STONE, GOLD } from '../../../geo.js'
import { cord } from './shapes.js'

// What carries people down a flooded street, besides the raft. Same deck as the
// raft: 0.43 m high, 3.4 by 4.7 m, bow towards -z, mast at z = 0.25. Swapping one
// for the other changes no rule.
const wild = (i) => { const s = Math.sin(i * 71.3 + 9.1) * 19642.349; return s - Math.floor(s) }
const oak = 0x8a5a31, dark = 0x4f3220, pale = 0xb98a55, iron = 0x474c55, hemp = 0xc9b27c, brass = 0xb98742
const mix = (a, b, k) => a + (b - a) * k

function planks(b, width, from, to, y, tone) {
  const n = Math.round(width / 0.38)
  for (let i = 0; i < n; i++) b.box((i - (n - 1) / 2) * (width / n), y, (from + to) / 2 + 0.05 * (wild(i) - 0.5), width / n - 0.015, 0.06, to - from + 0.1 * wild(i + 9), tint(tone, 0.8 + 0.34 * wild(i + 3)), 0.012, WOOD)
}
// A sail full of wind, seen from both sides: corners a (tack), c (clew), t (peak).
function sail(b, a, c, t, belly, colors, n = 10, m = 8) {
  const at = (i, k) => {
    const u = i / n, v = k / m, low = a.clone().lerp(c, u), p = low.lerp(t, v)
    return p.add(belly.clone().multiplyScalar(Math.sin(u * PI) * Math.sin(Math.min(1, v * 1.25 + 0.12) * PI) * (1 - v * 0.35)))
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) {
    const q = [at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)], tone = tint(colors[Math.floor((k / m) * colors.length * 2) % colors.length], 0.94 + 0.1 * wild(i + k * 13))
    b.face(...q, tone, CLOTH)
    b.face(...q.reverse(), tone, CLOTH)
  }
  // Bolt rope along the three edges, and reef points.
  cord(b, Array.from({ length: n + 1 }, (_, i) => at(i, 0)), 0.02)
  cord(b, Array.from({ length: m + 1 }, (_, k) => at(0, k)), 0.018)
  cord(b, Array.from({ length: m + 1 }, (_, k) => at(n, k)), 0.018)
  for (let i = 2; i < n - 1; i += 2) b.pipe([at(i, 2), at(i, 2).add(V(0.02, -0.16, 0.03))], 0.01, hemp, CLOTH, 5)
}

// Sand yacht of the old glass blower: a low plank hull on three runners shod with
// glass, and a sail that is mostly patches.
export function yacht(b) {
  for (const s of [-1, 1]) {
    // Runners, turned up at the front like slippers.
    const line = [V(s * 1.5, 0.42, -3.15), V(s * 1.5, 0.12, -2.9), V(s * 1.5, -0.03, -2.35), V(s * 1.5, -0.06, 0), V(s * 1.5, -0.04, 2.2), V(s * 1.5, 0.04, 2.7)]
    b.pipe(line, [0.05, 0.085, 0.1, 0.1, 0.1, 0.06], tint(oak, 0.92), WOOD, 12)
    b.pipe(line.slice(1).map((p) => p.clone().add(V(0, -0.085, 0))), 0.045, 0x8fc7bd, STONE, 9)
    b.ball(s * 1.5, 0.46, -3.17, 0.085, 0.085, 0.085, brass, GOLD, 12)
    for (const z of [-1.9, -0.6, 0.7, 1.9]) {
      b.pipe([V(s * 1.5, 0, z), V(s * 1.42, 0.2, z + 0.02), V(s * 1.3, 0.34, z)], [0.06, 0.048, 0.055], dark, WOOD, 9)
      b.lathe(s * 1.5, 0.045, z, [[0, 0.115], [0.02, 0.125], [0.06, 0.12]], iron, METAL, 14)
    }
  }
  for (const z of [-1.9, -0.6, 0.7, 1.9]) b.pipe([V(-1.6, 0.335, z), V(0, 0.35, z), V(1.6, 0.335, z)], 0.07, dark, WOOD, 10)
  planks(b, 3.4, -2.35, 2.35, 0.4, pale)
  for (const s of [-1, 1]) b.box(s * 1.72, 0.45, 0, 0.09, 0.17, 4.75, tint(0x2f7f79, 0.95), 0.02, WOOD)
  for (const z of [-2.38, 2.38]) b.box(0, 0.45, z, 3.5, 0.17, 0.09, tint(0x2f7f79, 0.9), 0.02, WOOD)
  // Painted wave along the side, in small dabs.
  for (const s of [-1, 1]) for (let i = 0; i < 15; i++) b.ball(s * 1.77, 0.45 + 0.035 * Math.sin(i * 1.25), -2.1 + i * 0.3, 0.012, 0.028, 0.09, 0xefdcb2, CLOTH, 7)
  // Mast, leaning yard, sail. Its foot passes above the heads of those on deck.
  b.lathe(0, 0.4, 0.25, [[0, 0.16], [0.05, 0.17], [0.12, 0.12]], iron, METAL, 16)
  b.pipe([V(0, 0.42, 0.25), V(0.01, 2.7, 0.27), V(0.02, 4.9, 0.34)], [0.085, 0.07, 0.045], dark, WOOD, 11)
  const low = V(0.09, 2.58, -1.55), high = V(0.12, 6.05, 1.35), clew = V(0.5, 2.46, 2.35)
  b.pipe([low, low.clone().lerp(high, 0.5).add(V(0.05, 0, 0)), high], [0.05, 0.06, 0.03], pale, WOOD, 9)
  cord(b, [V(0.17, 4.66, 0.2), V(-0.07, 4.72, 0.3), V(0.02, 4.68, 0.42), V(0.19, 4.62, 0.3)], 0.022)
  sail(b, low.clone().add(V(0.02, -0.02, 0.02)), clew, high, V(0.75, 0, 0.1), [0xe0a13c, 0xefdcb2, 0xc65a35, 0xefdcb2])
  // The patches: other people's curtains, sewn on with big stitches.
  for (const [u, v, w, h, color] of [[0.24, 0.16, 0.42, 0.34, 0x4f7f8c], [0.58, 0.3, 0.36, 0.3, 0x8c4a5e], [0.42, 0.56, 0.26, 0.24, 0x5f7f52], [0.74, 0.12, 0.3, 0.26, 0xb07a2c]]) {
    const low2 = low.clone().add(V(0.02, -0.02, 0.02)), foot = clew, belly = V(0.75, 0, 0.1)
    const at = (a, k) => low2.clone().lerp(foot, a).lerp(high, k).add(belly.clone().multiplyScalar(Math.sin(a * PI) * Math.sin(Math.min(1, k * 1.25 + 0.12) * PI) * (1 - k * 0.35)))
    const du = w / 8, dv = h / 8
    for (const s of [-1, 1]) {
      const off = V(0.022 * s, 0, 0), n = 3
      for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
        const c = (a, d) => at(u + (a / n - 0.5) * 2 * du, v + (d / n - 0.5) * 2 * dv).add(off), q = [c(i, k), c(i + 1, k), c(i + 1, k + 1), c(i, k + 1)]
        b.face(...(s > 0 ? q : q.reverse()), tint(color, 0.94 + 0.1 * wild(i * 3 + k)), CLOTH)
      }
      for (let i = 0; i < 5; i++) for (const e of [-1, 1]) b.pipe([at(u + (i / 4 - 0.5) * 2 * du, v + e * dv * 1.16).add(off), at(u + (i / 4 - 0.5) * 2 * du + 0.004, v + e * dv * 0.84).add(off)], 0.007, 0xefdcb2, CLOTH, 4)
    }
  }
  cord(b, [clew, V(0.34, 1.5, 2.36), V(0.1, 0.54, 2.38)], 0.018)
  for (const s of [-1, 1]) cord(b, [V(0.02, 4.75, 0.33), V(s * 0.96, 2.62, 1.38), V(s * 1.7, 0.52, 2.34)], 0.014)
  // A pennant, so that everybody knows where the wind has gone.
  for (let i = 0; i < 5; i++) {
    const p = (k) => V(0.02 + k * 0.16, 4.92 - 0.02 * k + 0.05 * Math.sin(k * 1.5), 0.34 + 0.07 * Math.sin(k * 1.1)), h = (k) => 0.11 * (1 - k / 5.4)
    const q = [p(i).add(V(0, h(i), 0)), p(i).add(V(0, -h(i), 0)), p(i + 1).add(V(0, -h(i + 1), 0)), p(i + 1).add(V(0, h(i + 1), 0))]
    b.face(...q, 0xb8443a, CLOTH)
    b.face(...q.reverse(), 0xb8443a, CLOTH)
  }
  // Helm: a long handle on a rear skate.
  b.pipe([V(0.2, 0.98, 2.1), V(0, 0.72, 2.65), V(-0.06, 0.3, 3.1)], [0.036, 0.042, 0.05], dark, WOOD, 9)
  b.pipe([V(-0.06, 0.32, 2.85), V(-0.06, 0.02, 3), V(-0.06, -0.06, 3.3), V(-0.06, 0.02, 3.6)], [0.05, 0.06, 0.06, 0.03], oak, WOOD, 9)
  // Blowpipes in their rack, one still hot.
  b.box(1.3, 0.52, -2.05, 0.5, 0.18, 0.3, dark, 0.02, WOOD)
  for (let i = 0; i < 4; i++) {
    b.pipe([V(1.14 + i * 0.11, 0.55, -2.05), V(1.12 + i * 0.12, 1.5 + 0.12 * wild(i), -2.12)], 0.016, iron, METAL, 7)
    b.ball(1.12 + i * 0.12, 1.55 + 0.12 * wild(i), -2.125, 0.05, 0.065, 0.05, i === 2 ? 0xffb14a : 0x8fc7bd, i === 2 ? LIGHT : STONE, 10)
  }
}

// Flat-bottomed ferry with a high bow, one long sweep, and the lamp of its owner.
export function boat(b) {
  const from = -3.35, to = 2.95, n = 18
  // Half width and sheer of the hull at each station.
  const at = (k) => {
    const z = mix(from, to, k), nose = Math.max(0, (0.27 - k) / 0.27), tail = Math.max(0, (k - 0.86) / 0.14)
    return { z, wide: 1.86 * Math.sqrt(Math.max(0.004, 1 - nose * nose)) * (1 - 0.2 * tail * tail), rail: 0.62 + 0.72 * nose ** 1.8 + 0.3 * tail ** 1.6, keel: -0.24 + 0.5 * nose ** 2.2 + 0.22 * tail ** 2 }
  }
  const strakes = 5
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const a = at(i / n), c = at((i + 1) / n)
    const p = (o, v, out = 0) => V(s * (o.wide * (0.8 + 0.2 * Math.sin((v * PI) / 2)) + out), mix(o.keel, o.rail, v), o.z)
    for (let k = 0; k < strakes; k++) {
      // Each strake laps over the one below: a thin shadow line between two boards.
      const v0 = k / strakes, v1 = (k + 1) / strakes, tone = tint(k === strakes - 1 ? 0x3b6472 : oak, 0.82 + 0.28 * wild(i * 0.31 + k * 5 + (i >> 2)))
      const out = [p(a, v0, 0.035), p(c, v0, 0.035), p(c, v1, 0.012), p(a, v1, 0.012)], under = [p(a, v0, 0), p(c, v0, 0), p(c, v0, 0.035), p(a, v0, 0.035)], inner = [p(a, v0, -0.03), p(a, v1, -0.03), p(c, v1, -0.03), p(c, v0, -0.03)]
      for (const [q, color] of [[out, tone], [under, tint(dark, 0.7)], [inner, tint(pale, 0.72 + 0.16 * wild(k + i))]]) b.face(...(s > 0 ? q.reverse() : q), color, WOOD)
    }
    // Bottom
    const bottom = [V(0, a.keel - 0.02, a.z), V(0, c.keel - 0.02, c.z), p(c, 0, 0.035), p(a, 0, 0.035)]
    b.face(...(s > 0 ? bottom.reverse() : bottom), tint(dark, 0.9), WOOD)
  }
  // Rail, stem and stern.
  for (const s of [-1, 1]) b.pipe(Array.from({ length: n + 1 }, (_, i) => { const o = at(i / n); return V(s * o.wide, o.rail + 0.01, o.z) }), 0.058, dark, WOOD, 10)
  b.pipe([V(0, 0.2, from + 0.12), V(0, 0.9, from - 0.02), V(0, 1.5, from - 0.12), V(0, 1.72, from + 0.06)], [0.1, 0.1, 0.075, 0.05], dark, WOOD, 11)
  b.ball(0, 1.74, from + 0.1, 0.075, 0.075, 0.075, brass, GOLD, 12)
  {
    const o = at(1), rows = 5
    for (let k = 0; k < rows; k++) b.box(0, mix(o.keel, o.rail, (k + 0.5) / rows), o.z, 2 * o.wide * (0.84 + 0.16 * (k / rows)), (o.rail - o.keel) / rows - 0.012, 0.07, tint(oak, 0.8 + 0.3 * wild(k + 40)), 0.012, WOOD)
  }
  // Deck, thwarts at both ends, ribs showing along the side.
  planks(b, 3.36, -1.95, 2.55, 0.4, pale)
  for (let i = 0; i < 3; i++) b.box(0, 0.4, -2.12 - i * 0.29, 2 * at((-2.12 - i * 0.29 - from) / (to - from)).wide - 0.16, 0.06, 0.27, tint(pale, 0.82 + 0.2 * wild(i + 60)), 0.012, WOOD)
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) b.box(s * 1.73, 0.53, -1.6 + i * 0.6, 0.075, 0.24, 0.08, dark, 0.015, WOOD)
  // Short mast, brailed sail: in a flooded street, nobody sails.
  b.pipe([V(0, 0.42, 0.25), V(0.02, 3.35, 0.25)], [0.075, 0.045], dark, WOOD, 10)
  b.pipe([V(-1.05, 2.86, 0.2), V(0, 2.93, 0.2), V(1.05, 2.86, 0.2)], [0.03, 0.045, 0.03], pale, WOOD, 9)
  b.pipe(Array.from({ length: 15 }, (_, i) => V(-1 + i / 7, 2.74 + 0.035 * Math.sin(i * 2.1), 0.17)), Array.from({ length: 15 }, (_, i) => (i % 3 ? 0.115 : 0.078)), 0x47608c, CLOTH, 12)
  for (let i = 0; i < 5; i++) b.place(-1 + (i * 3) / 7, 2.755, 0.17, [0, 0, PI / 2], (q) => q.lathe(0, 0, 0, [[-0.03, 0.086], [-0.02, 0.096], [0.02, 0.096], [0.03, 0.086]], hemp, CLOTH, 14))
  // The sweep, on its peg.
  b.pipe([V(0.24, 1.3, 1.7), V(-0.02, 0.98, 2.95), V(-0.3, 0.2, 4.1)], [0.036, 0.046, 0.05], dark, WOOD, 9)
  b.place(-0.36, 0, 4.42, [0.6, 0, 0], (q) => q.box(0, 0, 0, 0.06, 0.3, 0.86, oak, 0.03, WOOD))
  b.pipe([V(0, 0.8, 2.92), V(0, 1.02, 2.96)], 0.04, iron, METAL, 8)
  // Bow lamp, a coil of rope and a scoop: it leaks, everybody knows.
  b.pipe([V(0, 1.6, from), V(0, 1.98, from + 0.12), V(0, 1.96, from + 0.36)], 0.02, iron, METAL, 7)
  b.lathe(0, 1.6, from + 0.37, [[0, 0.05], [0.05, 0.1], [0.24, 0.11], [0.31, 0.05]], 0xffc25e, LIGHT, 14)
  b.lathe(0, 1.9, from + 0.37, [[0, 0.125], [0.03, 0.12], [0.08, 0.03]], iron, METAL, 14)
  for (let i = 0; i < 4; i++) cord(b, Array.from({ length: 19 }, (_, k) => V(-1.1 + (0.24 - i * 0.012) * Math.cos((k / 18) * TAU), 0.46 + i * 0.045, -1.75 + (0.24 - i * 0.012) * Math.sin((k / 18) * TAU))), 0.024)
  b.lathe(1.25, 0.43, -1.8, [[0, 0.1], [0.02, 0.14], [0.2, 0.17], [0.21, 0.155], [0.05, 0.12]], 0xb0673a, METAL, 16)
}
