import { V, PI, TAU, tint, WOOD, CLOTH, METAL, LIGHT, STONE, GOLD } from '../../../geo.js'

// The props of the action trials, original designs, sizes in metres. Wood is
// made of separate planks, rope is twisted, metal is riveted: they are seen
// from two metres away. A cheap random, so that a shape is always the same.
const wild = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }
const oak = 0x8a5a31, dark = 0x4f3220, pale = 0xb98a55, iron = 0x474c55, rope = 0xc9b27c, vermilion = 0x8c2f25, brass = 0xb98742

// One plank, never quite the colour or the length of its neighbour.
function plank(b, x, y, z, w, h, d, c, i = 0) {
  b.box(x, y, z, w, h, d, tint(c, 0.84 + 0.3 * wild(i)), Math.min(w, h, d) * 0.22, WOOD)
}
function nail(b, x, y, z, r = 0.022) {
  b.ball(x, y, z, r, r, r, 0x2f3238, METAL, 6)
}
// A felled log along z: bark outside, rings on both cut faces.
export function log(b, x, y, z, length, r, i = 0) {
  b.place(x, y, z, [PI / 2, wild(i) * 6, 0], (q) => {
    const rows = Array.from({ length: 7 }, (_, j) => [(j / 6 - 0.5) * length, r * (0.95 + 0.09 * wild(i * 9 + j))])
    q.lathe(0, 0, 0, rows, (k, j) => tint(0x6b4527, 0.82 + 0.34 * wild(k * 3 + i)), WOOD, 20, (p, a) => {
      const g = 1 + 0.035 * Math.sin(a * 9 + i) + 0.02 * Math.sin(a * 17 + p.y * 3)
      p.x *= g
      p.z *= g
    })
    for (const s of [-1, 1]) for (const [k, c] of [[0.93, 0xc79a62], [0.7, 0xa9783f], [0.62, 0xcfa56d], [0.4, 0xa9783f], [0.33, 0xd6ae78], [0.1, 0x8a5a31]])
      q.lathe(0, s * (length / 2 + 0.004 + (1 - k) * 0.014), 0, [[-0.003, r * k * 0.99], [0.003, r * k * 0.99]], c, WOOD, 18)
  })
}
// Closed band around the y axis: a tyre, a rim. A lathe would fill the hole.
function hoop(b, profile, c, m, n = 48) {
  b.skin([...profile, profile[0]].map(([y, r]) => Array.from({ length: n }, (_, i) => V(r * Math.sin((i * TAU) / n), y, r * Math.cos((i * TAU) / n)))), c, m, false)
}
// Twisted rope through points: two strands around the same line.
export function cord(b, points, r = 0.03, c = rope, twist = 26) {
  let length = 0
  const marks = points.map((p, i) => (length += i ? p.distanceTo(points[i - 1]) : 0))
  const n = Math.max(6, Math.ceil(length * 14))
  const at = (s) => {
    let i = 1
    while (i < points.length - 1 && marks[i] < s) i++
    return points[i - 1].clone().lerp(points[i], (s - marks[i - 1]) / Math.max(1e-6, marks[i] - marks[i - 1]))
  }
  for (const phase of [0, PI]) b.pipe(Array.from({ length: n + 1 }, (_, i) => {
    const s = (i / n) * length, p = at(s), a = s * twist + phase
    return p.add(V(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, Math.sin(a + 0.8) * r * 0.5))
  }), r * 0.68, phase ? tint(c, 0.82) : c, CLOTH, 5)
}
const loop = (x, y, z, r, n = 18) => Array.from({ length: n + 1 }, (_, i) => V(x + r * Math.cos((i * TAU) / n), y, z + r * Math.sin((i * TAU) / n)))
// Filled sack, tied at the neck.
function sack(b, x, z, r, h, c, i) {
  b.lathe(x, 0, z, [[0, r * 0.86], [h * 0.12, r * 1.05], [h * 0.42, r * 1.08], [h * 0.7, r * 0.82], [h * 0.84, r * 0.3], [h * 0.9, r * 0.24], [h, r * 0.42]], (k, j) => tint(c, 0.88 + 0.2 * wild(k + i * 5)), CLOTH, 18, (p, a, j) => {
    const g = 1 + (j > 2 ? 0.1 : 0.04) * Math.sin(a * 6 + i) + 0.03 * Math.sin(a * 11)
    p.x *= g
    p.z *= g
  })
  cord(b, loop(x, h * 0.87, z, r * 0.27, 12), 0.022)
}

export const shapes = {
  // Street lantern: stone foot, curved arm, ribbed paper belly, brass cap and tassel.
  lantern(b, color = 0xe0563a) {
    b.lathe(0, 0, 0, [[0, 0.36], [0.07, 0.36], [0.1, 0.3], [0.2, 0.27], [0.24, 0.16], [0.34, 0.12]], 0x6d7078, STONE, 8, null, false, PI / 8)
    b.lathe(0, 0.3, 0, [[0, 0.066], [0.9, 0.056], [1.95, 0.048], [2.06, 0.07], [2.12, 0.03]], dark, WOOD, 12)
    for (const y of [0.42, 1.2, 1.98]) b.lathe(0, y, 0, [[0, 0.068], [0.02, 0.078], [0.05, 0.068]], brass, GOLD, 12)
    b.pipe(Array.from({ length: 9 }, (_, i) => V(0.52 * Math.sin((i / 8) * PI * 0.5), 2.12 + 0.3 * Math.sin((i / 8) * PI * 0.86), 0)), Array.from({ length: 9 }, (_, i) => 0.042 - i * 0.0022), dark, WOOD, 8)
    b.pipe([V(0, 1.86, 0), V(0.14, 2.12, 0), V(0.24, 2.36, 0)], 0.02, brass, GOLD, 6)
    b.pipe([V(0.52, 2.27, 0), V(0.52, 2.16, 0)], 0.012, iron, METAL, 5)
    const rows = Array.from({ length: 25 }, (_, j) => {
      const t = j / 24, bow = 0.11 + 0.155 * Math.sin(PI * (0.08 + 0.84 * t)) ** 0.72
      return [0.56 * t, bow + (j % 3 === 0 ? 0.009 : 0)]
    })
    b.lathe(0.52, 1.55, 0, rows, (i, j) => (j % 3 === 0 ? tint(color, 0.62) : tint(color, 0.94 + 0.12 * wild(i))), CLOTH, 24)
    b.lathe(0.52, 2.1, 0, [[0, 0.15], [0.02, 0.16], [0.05, 0.1], [0.09, 0.035]], brass, GOLD, 16)
    b.lathe(0.52, 1.49, 0, [[0, 0.09], [0.03, 0.14], [0.065, 0.13]], brass, GOLD, 16)
    b.lathe(0.52, 1.2, 0, [[0, 0.036], [0.2, 0.026], [0.24, 0.034], [0.29, 0.008]], 0xf0d9a0, CLOTH, 9)
  },
  // Slatted crate, corner posts, rope handles, and a painted mark.
  crate(b, color = 0x9a6b3c) {
    b.box(0, 0.45, 0, 0.78, 0.8, 0.78, tint(color, 0.42), 0, WOOD)
    for (let i = 0; i < 5; i++) {
      const y = 0.13 + i * 0.16
      for (const s of [-1, 1]) {
        plank(b, 0, y, s * 0.42, 0.86, 0.142, 0.045, color, i + s * 7)
        plank(b, s * 0.42, y, 0, 0.045, 0.142, 0.86, color, i + s * 13)
      }
      plank(b, -0.33 + i * 0.165, 0.87, 0, 0.15, 0.045, 0.9, color, i + 31)
    }
    for (const x of [-1, 1]) for (const z of [-1, 1]) {
      b.box(x * 0.43, 0.45, z * 0.43, 0.1, 0.9, 0.1, dark, 0.02, WOOD)
      for (const y of [0.12, 0.78]) {
        nail(b, x * 0.34, y, z * 0.447)
        nail(b, x * 0.447, y, z * 0.34)
      }
    }
    for (const s of [-1, 1]) {
      b.place(s * 0.47, 0.5, 0, [0, PI / 2, 0], (q) => cord(q, Array.from({ length: 9 }, (_, i) => V(-0.17 + i * 0.0425, -0.12 * Math.sin((i / 8) * PI), 0.03 * Math.sin((i / 8) * PI) * s)), 0.022))
      b.pipe([V(-0.36, 0.13, s * 0.455), V(0.36, 0.77, s * 0.455)], 0.034, dark, WOOD, 4)
    }
  },
  // Coopered barrel: sixteen staves, four hoops, a sunken lid and its bung.
  barrel(b, color = 0x7c4f2b) {
    const bulge = (t) => 0.325 + 0.105 * Math.sin(PI * t) ** 0.8
    b.lathe(0, 0, 0, Array.from({ length: 9 }, (_, j) => [j / 8, bulge(j / 8)]), (i) => tint(color, 0.8 + 0.36 * wild(Math.floor(i / 3))), WOOD, 48, (p, a, j, i) => {
      if (i % 3) return
      p.x *= 0.972
      p.z *= 0.972
    })
    b.lathe(0, 0.93, 0, [[0, 0.29], [0.075, 0.31], [0.078, 0.335]], tint(color, 0.5), WOOD, 24)
    for (let i = 0; i < 5; i++) {
      const x = -0.22 + i * 0.11, d = 2 * Math.sqrt(Math.max(0.01, 0.27 ** 2 - (Math.abs(x) + 0.05) ** 2))
      plank(b, x, 1.012, 0, 0.104, 0.02, d, tint(color, 1.15), i + 3)
    }
    for (const t of [0.07, 0.25, 0.75, 0.93]) {
      const r = bulge(t) + 0.004
      b.lathe(0, t - 0.028, 0, [[0, r], [0.006, r + 0.014], [0.05, r + 0.014], [0.056, r]], iron, METAL, 32)
      nail(b, r + 0.014, t, 0, 0.016)
    }
    b.place(0, 0.5, 0.425, [PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[0, 0.05], [0.03, 0.042], [0.045, 0.03]], pale, WOOD, 12))
  },
  // Handcart. The wheels are separate so that they can turn: see cart().
  cartBody(b) {
    for (let i = 0; i < 9; i++) plank(b, -0.72 + i * 0.18, 0.88, 0, 0.17, 0.06, 2.86 + 0.06 * wild(i), oak, i)
    for (const z of [-1.1, 0, 1.1]) b.box(0, 0.8, z, 1.72, 0.11, 0.13, dark, 0.02, WOOD)
    for (const s of [-1, 1]) {
      b.box(s * 0.62, 0.72, -0.1, 0.12, 0.13, 3, dark, 0.025, WOOD)
      for (let j = 0; j < 3; j++) plank(b, s * 0.83, 1 + j * 0.165, 0, 0.05, 0.15, 2.88, pale, j + s * 5)
      for (const z of [-1.32, -0.45, 0.45, 1.32]) {
        b.box(s * 0.88, 1.14, z, 0.06, 0.66, 0.1, dark, 0.018, WOOD)
        for (const y of [1, 1.17, 1.33]) nail(b, s * 0.915, y, z)
      }
      // Shafts, bent by hand, wrapped with cloth where the porter grips.
      b.pipe([V(s * 0.62, 0.74, -1.3), V(s * 0.6, 0.82, -1.9), V(s * 0.54, 0.98, -2.6), V(s * 0.5, 1.04, -3.1)], [0.068, 0.062, 0.052, 0.046], dark, WOOD, 10)
      b.pipe([V(s * 0.53, 0.995, -2.7), V(s * 0.505, 1.035, -3.02)], 0.06, 0xb23a2e, CLOTH, 10)
      b.box(s * 0.62, 0.66, 0.3, 0.16, 0.2, 0.34, dark, 0.03, WOOD)
      b.lathe(s * 1.12, 0.62, 0.3, [[-0.001, 0.001], [0.001, 0.001]], iron, METAL, 6)
    }
    b.pipe([V(-0.55, 1.02, -2.95), V(0.55, 1.02, -2.95)], 0.045, dark, WOOD, 10)
    b.pipe([V(-1.1, 0.62, 0.3), V(1.1, 0.62, 0.3)], 0.055, iron, METAL, 10)
    for (let j = 0; j < 3; j++) plank(b, 0, 1 + j * 0.165, 1.42, 1.62, 0.15, 0.05, pale, j + 21)
    for (const x of [-0.5, 0.5]) b.box(x, 1.14, 1.46, 0.09, 0.62, 0.05, dark, 0.015, WOOD)
    // Prop leg, a coil of rope and a small lamp at the back.
    b.pipe([V(0, 0.76, -1.45), V(0, 0.06, -1.6)], [0.05, 0.04], dark, WOOD, 8)
    for (let i = 0; i < 3; i++) cord(b, loop(-0.55, 1.5, 1.2, 0.17 + i * 0.012, 14).map((p) => p.add(V(0, i * 0.045 - 0.52, -0.1))), 0.024)
    b.pipe([V(0.7, 1.42, 1.44), V(0.7, 1.72, 1.52), V(0.7, 1.7, 1.66)], 0.018, iron, METAL, 6)
    b.lathe(0.7, 1.44, 1.66, [[0, 0.05], [0.03, 0.085], [0.12, 0.1], [0.2, 0.085], [0.23, 0.03]], 0xffb060, LIGHT, 12)
  },
  // Wooden wheel: felloes, iron tyre, eight turned spokes, a banded hub.
  wheel(b) {
    b.place(0, 0, 0, [0, 0, PI / 2], (q) => {
      hoop(q, [[-0.055, 0.5], [-0.055, 0.6], [0.055, 0.6], [0.055, 0.5]], (i) => tint(oak, 0.82 + 0.32 * wild(Math.floor(i / 6))), WOOD)
      hoop(q, [[-0.062, 0.596], [-0.05, 0.622], [0.05, 0.622], [0.062, 0.596]], iron, METAL)
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8, at = (r) => V(r * Math.sin(a), 0, r * Math.cos(a))
        q.pipe([0.1, 0.18, 0.3, 0.42, 0.51].map(at), [0.034, 0.027, 0.036, 0.027, 0.03], i % 2 ? pale : tint(pale, 0.88), WOOD, 8)
        const n = at(0.56)
        nail(q, n.x, 0.06, n.z, 0.014)
        nail(q, n.x, -0.06, n.z, 0.014)
      }
      q.lathe(0, 0, 0, [[-0.13, 0.05], [-0.12, 0.085], [-0.05, 0.12], [0.05, 0.12], [0.12, 0.085], [0.13, 0.05]], dark, WOOD, 16)
      for (const y of [-0.085, 0.065]) q.lathe(0, y, 0, [[0, 0.108], [0.02, 0.108]], brass, GOLD, 16)
    })
  },
  // Great bell: raised bands, sixteen studs, a wave cast around the skirt,
  // and a frame whose beam curves up at both ends.
  bell(b) {
    for (const s of [-1, 1]) {
      for (const z of [-1, 1]) {
        b.lathe(s * 1.55, 0, z * 0.55, [[0, 0.26], [0.16, 0.26], [0.22, 0.18]], 0x6d7078, STONE, 8, null, false)
        b.pipe([V(s * 1.55, 0.12, z * 0.55), V(s * 1.36, 1.8, z * 0.27), V(s * 1.2, 3.42, z * 0.07)], [0.125, 0.115, 0.1], vermilion, WOOD, 12)
        b.lathe(s * 1.53, 0.24, z * 0.52, [[0, 0.142], [0.16, 0.136]], brass, GOLD, 14)
      }
      b.box(s * 1.42, 1.25, 0, 0.12, 0.14, 0.94, tint(vermilion, 0.8), 0.02, WOOD)
    }
    b.box(0, 3.02, 0, 2.7, 0.15, 0.16, tint(vermilion, 0.82), 0.03, WOOD)
    const beam = (y, h, w, lift, c) => {
      for (let i = -6; i < 6; i++) {
        const x0 = i * 0.33, x1 = x0 + 0.33, u = (x) => y + lift * Math.abs(x / 2) ** 3
        b.place((x0 + x1) / 2, (u(x0) + u(x1)) / 2, 0, [0, 0, Math.atan2(u(x1) - u(x0), 0.33)], (q) => q.box(0, 0, 0, 0.345, h, w, c, 0.015, WOOD))
      }
    }
    beam(3.5, 0.24, 0.3, 0.26, vermilion)
    beam(3.68, 0.13, 0.52, 0.3, 0x343842)
    const body = [[0, 0.7], [0.03, 0.735], [0.1, 0.735], [0.14, 0.7], [0.3, 0.645], [0.52, 0.605], [0.56, 0.625], [0.62, 0.625], [0.66, 0.595], [0.98, 0.56], [1.02, 0.58], [1.07, 0.58], [1.11, 0.545], [1.3, 0.46], [1.42, 0.32], [1.49, 0.14], [1.5, 0.05]]
    b.lathe(0, 1.4, 0, body, (i, j) => tint(0x9c7a3e, j === 6 || j === 7 || j === 1 || j === 2 || j === 10 || j === 11 ? 1.2 : 0.94 + 0.08 * wild(i)), GOLD, 40)
    b.lathe(0, 1.41, 0, [[0, 0.66], [0.2, 0.58], [0.9, 0.5]], 0x2c2418, METAL, 28)
    for (let i = 0; i < 16; i++) for (const [y, r] of [[2.2, 0.578], [2.31, 0.565]]) {
      const a = ((i + (y > 2.25 ? 0.5 : 0)) * TAU) / 16
      b.ball(r * Math.sin(a), y, r * Math.cos(a), 0.034, 0.034, 0.034, 0xc79c52, GOLD, 8)
    }
    b.pipe(Array.from({ length: 73 }, (_, i) => {
      const a = (i * TAU) / 72
      return V(0.665 * Math.sin(a), 1.72 + 0.045 * Math.sin(a * 9), 0.665 * Math.cos(a))
    }), 0.014, 0xc79c52, GOLD, 5)
    b.pipe(Array.from({ length: 13 }, (_, i) => V(0.15 * Math.cos((i / 12) * PI), 2.88 + 0.2 * Math.sin((i / 12) * PI), 0)), 0.045, 0x7d6130, GOLD, 8)
    b.pipe([V(0, 3.04, 0), V(0, 3.44, 0)], 0.035, iron, METAL, 8)
    // Striking log on two ropes, at the side.
    for (const z of [0.95, 1.65]) cord(b, [V(0, 3.02, z * 0.5), V(0, 1.98, z)], 0.02)
    log(b, 0, 1.86, 1.35, 1.1, 0.1, 5)
  },
  // Swallow-tailed standard that ripples, two pale stripes and a tasselled tip.
  banner(b, color = 0xb23a2e, stripe = 0xf0d9a0) {
    b.lathe(0, 0, 0, [[0, 0.055], [2.4, 0.05], [4.6, 0.038]], dark, WOOD, 12)
    b.lathe(0, 4.58, 0, [[0, 0.05], [0.05, 0.075], [0.1, 0.045], [0.18, 0.07], [0.34, 0.006]], brass, GOLD, 12)
    b.pipe([V(-0.08, 4.45, 0), V(1.12, 4.47, 0)], 0.026, dark, WOOD, 8)
    for (const x of [-0.08, 1.12]) b.ball(x, 4.46, 0, 0.042, 0.042, 0.042, brass, GOLD, 8)
    const w = 12, h = 22, cell = (i, j) => {
      const u = i / w, v = j / h, tail = v > 0.8 ? (v - 0.8) * 5 : 0
      const x = 0.05 + u * 1.02, drop = 4.44 - v * 2.7 - tail * 0.34 * Math.abs(u - 0.5) * 2
      return V(x, drop, 0.09 * v * Math.sin(u * 5 + v * 7) + 0.03 * Math.sin(u * 11 - v * 5))
    }
    const rows = Array.from({ length: h + 1 }, (_, j) => Array.from({ length: w + 1 }, (_, i) => cell(i, j)))
    const colour = (i) => (i === 2 || i === 3 || i === 9 || i === 10 ? stripe : color)
    // Each stripe is its own strip, so that the colours meet on a clean edge.
    for (const [a, c] of [[0, 2], [2, 4], [4, 9], [9, 11], [11, 12]]) b.skin(rows.map((r) => r.slice(a, c + 1)), (i) => colour(Math.min(a + 0.5, 11)) === stripe || a === 2 || a === 9 ? stripe : color, CLOTH, true, false)
    for (let i = 0; i < 5; i++) b.lathe(0.1 + i * 0.235, 4.41, 0, [[0, 0.05], [0.11, 0.05]], stripe, CLOTH, 10)
    cord(b, [V(0.02, 4.4, 0.04), V(0.05, 3.4, 0.07), V(0.03, 1.9, 0.05), V(0.02, 1.3, 0.05)], 0.014, 0x8c2f25)
  },
  // Sharpened stakes lashed to two rails, sacks and stones at the foot. 4 m wide.
  barricade(b) {
    for (let i = 0; i < 9; i++) {
      const x = -1.86 + i * 0.465, lean = 0.1 * (wild(i) - 0.5), top = 1.72 + 0.34 * wild(i + 4)
      b.pipe([V(x, -0.05, 0.6), V(x + lean, top * 0.8, -0.24), V(x + lean * 1.2, top, -0.36)], [0.085 + 0.02 * wild(i), 0.07, 0.006], tint(oak, 0.8 + 0.35 * wild(i + 9)), WOOD, 10)
      if (i % 2) for (const [y, z] of [[0.62, 0.24], [1.14, -0.02]]) b.place(x + lean * 0.5, y, z, [PI / 2 - 0.4, 0, 0], (q) => cord(q, loop(0, 0, 0, 0.125, 12), 0.018))
    }
    for (const [y, z, i] of [[0.62, 0.34, 1], [1.14, 0.08, 2]]) b.pipe([V(-2.08, y, z), V(-0.7, y + 0.03, z), V(0.8, y - 0.02, z), V(2.08, y + 0.02, z)], [0.075, 0.085, 0.08, 0.07], tint(dark, 1.1 + 0.2 * i), WOOD, 10)
    for (const s of [-1, 1]) b.pipe([V(s * 1.75, 0, 1.25), V(s * 1.7, 1.1, 0.12)], [0.07, 0.055], dark, WOOD, 9)
    sack(b, -1.25, 0.95, 0.33, 0.66, 0x9a8e70, 1)
    sack(b, -0.6, 1.02, 0.3, 0.58, 0x8f8468, 2)
    sack(b, 1, 0.98, 0.34, 0.7, 0xa0936f, 3)
    for (let i = 0; i < 5; i++) {
      const r = 0.1 + 0.1 * wild(i + 60)
      b.ball(-0.1 + i * 0.16, r * 0.7, 0.92 + 0.3 * wild(i + 70), r, r * 0.8, r * 0.9, tint(0x7a7d84, 0.8 + 0.3 * wild(i)), STONE, 9, (p, a, j) => p.multiplyScalar(1 + 0.12 * Math.sin(a * 3 + j + i)))
    }
  },
  // Iron basket on three forged legs, glowing coals and a few flames.
  brazier(b) {
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3, at = (r, y) => V(r * Math.cos(a), y, r * Math.sin(a))
      b.pipe([at(0.52, 0.02), at(0.44, 0.06), at(0.33, 0.5), at(0.3, 0.86), at(0.44, 1.05)], [0.032, 0.034, 0.028, 0.028, 0.02], iron, METAL, 8)
    }
    hoop(b, [[0.44, 0.315], [0.44, 0.345], [0.48, 0.345], [0.48, 0.315]], iron, METAL, 28)
    b.lathe(0, 0.86, 0, [[0, 0.1], [0.03, 0.26], [0.1, 0.39]], 0x33363d, METAL, 24)
    for (let i = 0; i < 14; i++) {
      const a = (i * TAU) / 14
      b.pipe([V(0.38 * Math.cos(a), 0.94, 0.38 * Math.sin(a)), V(0.5 * Math.cos(a), 1.22, 0.5 * Math.sin(a))], 0.017, iron, METAL, 6)
    }
    for (const [y, r] of [[0.96, 0.395], [1.1, 0.455], [1.22, 0.505]]) b.place(0, y, 0, [PI / 2, 0, 0], (q) => q.ring(0, 0, 0, r, r, 0.02, iron, METAL, 28, 6))
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, r = 0.34 * Math.sqrt(i / 16), s = 0.075 + 0.05 * wild(i)
      b.ball(r * Math.cos(a), 1.02 + 0.06 * wild(i + 20), r * Math.sin(a), s, s * 0.8, s, i % 3 ? 0xff7a2a : 0x2a2422, i % 3 ? LIGHT : STONE, 7)
    }
  },
  // Raft of seven logs, 3.4 m by 5 m, lashed at every crossing.
  raft(b) {
    for (let i = 0; i < 7; i++) log(b, -1.44 + i * 0.48, 0, 0.12 * (wild(i) - 0.5), 4.8 + 0.4 * wild(i + 3), 0.235 + 0.02 * wild(i + 7), i)
    for (const z of [-1.7, 0, 1.7]) {
      b.pipe([V(-1.74, 0.29, z), V(0, 0.31, z), V(1.74, 0.29, z)], 0.075, dark, WOOD, 9)
      for (let i = 0; i < 7; i++) {
        const x = -1.44 + i * 0.48
        for (const s of [-1, 1]) cord(b, [V(x - 0.1 * s, 0.2, z - 0.13), V(x, 0.385, z), V(x + 0.1 * s, 0.2, z + 0.13)], 0.018)
      }
    }
    for (const x of [-1.5, 1.5]) for (const z of [-1.7, 1.7]) {
      b.lathe(x, 0.26, z, [[0, 0.1], [0.66, 0.08], [0.7, 0.11], [0.8, 0.1]], dark, WOOD, 12)
      cord(b, loop(x, 0.72, z, 0.1, 12), 0.022)
    }
    for (const x of [-1.5, 1.5]) cord(b, Array.from({ length: 9 }, (_, i) => V(x, 0.86 - 0.16 * Math.sin((i / 8) * PI), -1.7 + i * 0.425)), 0.022)
  },
  // Mooring post: weathered wood, iron collar, three turns of rope and a tail.
  post(b) {
    b.lathe(0, -0.1, 0, [[0, 0.25], [0.5, 0.225], [1.18, 0.2], [1.24, 0.25], [1.36, 0.255], [1.43, 0.2], [1.45, 0.08]], (i) => tint(0x6b4527, 0.8 + 0.36 * wild(i)), WOOD, 24, (p, a) => {
      const g = 1 + 0.025 * Math.sin(a * 7) + 0.015 * Math.sin(a * 13)
      p.x *= g
      p.z *= g
    })
    b.lathe(0, 0.98, 0, [[0, 0.212], [0.01, 0.228], [0.08, 0.228], [0.09, 0.212]], iron, METAL, 24)
    for (let i = 0; i < 4; i++) nail(b, 0.23 * Math.cos((i * TAU) / 4), 1.025, 0.23 * Math.sin((i * TAU) / 4), 0.02)
    cord(b, Array.from({ length: 50 }, (_, i) => V(0.255 * Math.cos(i * 0.4), 0.58 + i * 0.0052, 0.255 * Math.sin(i * 0.4))), 0.036)
    cord(b, [...Array.from({ length: 34 }, (_, i) => V((0.4 + i * 0.003) * Math.cos(i * 0.4), 0.04 + i * 0.002, (0.4 + i * 0.003) * Math.sin(i * 0.4))), V(0.62, 0.05, 0.5), V(0.86, 0.04, 0.42)], 0.036)
  },
  // Weighted net spread on the ground, knots at every crossing.
  net(b) {
    const y = (i, j) => 0.05 + 0.035 * wild(i * 9 + j)
    for (let i = -3; i <= 3; i++) {
      b.pipe(Array.from({ length: 7 }, (_, j) => V(i * 0.42 + 0.03 * Math.sin(j * 2 + i), y(i, j), (j - 3) * 0.44)), 0.015, rope, CLOTH, 5)
      b.pipe(Array.from({ length: 7 }, (_, j) => V((j - 3) * 0.44, y(j, i) + 0.012, i * 0.42 + 0.03 * Math.sin(j * 2 - i))), 0.015, tint(rope, 0.84), CLOTH, 5)
      for (let j = -3; j <= 3; j++) b.ball(i * 0.42, 0.075, j * 0.42, 0.03, 0.026, 0.03, tint(rope, 0.72), CLOTH, 6)
    }
    for (const s of [-1, 1]) for (const t of [-1, 1]) {
      b.ball(s * 1.36, 0.12, t * 1.36, 0.15, 0.12, 0.14, 0x6a6e76, STONE, 12, (p, a, j) => p.multiplyScalar(1 + 0.08 * Math.sin(a * 3 + j)))
      b.place(s * 1.36, 0.12, t * 1.36, [PI / 2, 0, s * 0.7], (q) => cord(q, loop(0, 0, 0, 0.15, 12), 0.016))
    }
  },
  // Six logs behind two red wedges, waiting for a kick.
  logs(b) {
    for (const [i, [x, y]] of [[-0.6, 0.3], [0, 0.3], [0.6, 0.3], [-0.3, 0.82], [0.3, 0.82], [0, 1.34]].entries()) log(b, x, y, 0.06 * (wild(i) - 0.5), 3.1 + 0.2 * wild(i + 5), 0.285, i)
    for (const s of [-1, 1]) {
      const z = s * 0.95
      b.face(V(-1.25, 0, z - 0.13), V(-0.86, 0, z - 0.13), V(-0.86, 0.36, z - 0.13), null, 0xb23a2e, WOOD)
      b.face(V(-0.86, 0, z + 0.13), V(-1.25, 0, z + 0.13), V(-0.86, 0.36, z + 0.13), null, 0xb23a2e, WOOD)
      b.face(V(-1.25, 0, z + 0.13), V(-1.25, 0, z - 0.13), V(-0.86, 0.36, z - 0.13), V(-0.86, 0.36, z + 0.13), 0xc4483a, WOOD)
      b.pipe([V(1.02, 0, z), V(1.04, 0.95, z)], [0.07, 0.06], dark, WOOD, 9)
      cord(b, [V(1.03, 0.7, z), V(0.5, 1.22, z), V(0, 1.66, z), V(-0.5, 1.2, z), V(-0.92, 0.5, z), V(-1.05, 0.3, z)], 0.024)
    }
  },
}
