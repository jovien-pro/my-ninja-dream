import { V, PI, TAU, tint, WOOD, CLOTH, METAL, LIGHT, STONE, GOLD } from '../../../geo.js'

// What the storm carries, all original, in metres. Feet or keel at y = 0,
// front towards -z.
const wild = (i) => { const s = Math.sin(i * 91.7 + 4.3) * 24634.6345; return s - Math.floor(s) }
const oak = 0x8a5a31, dark = 0x4f3220, pale = 0xb98a55, iron = 0x474c55, hemp = 0xc9b27c, slate = 0x4d5b6b, vermilion = 0x9a3427

// Cloth strip seen from both sides.
function drape(b, a, c, fall, color, stripe, n = 6, wave = 0.08) {
  const at = (i, k) => a.clone().lerp(c, i / n).add(V(0, 0, 0)).add(fall.clone().multiplyScalar(k)).add(V(0, wave * Math.sin(i * 1.7) * k, wave * Math.cos(i * 2.1) * k))
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) {
    const q = [at(i, k / 2), at(i, (k + 1) / 2), at(i + 1, (k + 1) / 2), at(i + 1, k / 2)], tone = i % 2 ? stripe : color
    b.face(...q, tone, CLOTH)
    b.face(...q.reverse(), tone, CLOTH)
  }
}

export const forms = {
  // Market stall whose canopy is only waiting for a gust.
  stall(b) {
    for (const x of [-1.5, 1.5]) for (const z of [-0.9, 0.9]) b.pipe([V(x, 0, z), V(x * 0.98, 2.35 + (z < 0 ? 0 : 0.35), z)], 0.055, dark, WOOD, 7)
    for (let i = 0; i < 6; i++) b.box(-1.3 + i * 0.52, 0.92, -0.2, 0.5, 0.06, 1.2, tint(oak, 0.86 + 0.3 * wild(i)), 0.012, WOOD)
    b.box(0, 0.5, -0.76, 3.1, 0.78, 0.05, tint(oak, 0.8), 0.015, WOOD)
    drape(b, V(-1.7, 2.75, 1.1), V(1.7, 2.75, 1.1), V(0, -0.46, -2.35), 0xc65a35, 0xefdcb2, 10, 0.06)
    drape(b, V(-1.7, 2.29, -1.25), V(1.7, 2.29, -1.25), V(0, -0.34, -0.03), 0xefdcb2, 0xc65a35, 10, 0.03)
    for (let i = 0; i < 9; i++) b.ball(-1.2 + (i % 5) * 0.52, 1.03 + (i > 4 ? 0.13 : 0), -0.35 + (i > 4 ? 0.2 : 0), 0.12, 0.11, 0.12, [0xd3702c, 0x7d9a3e, 0xa83232][i % 3], CLOTH, 9)
  },
  // The public baths' tub, copper, with feet. It has waited for this all its life.
  tub(b) {
    b.lathe(0, 0.18, 0, [[0, 0.42, 0.78], [0.12, 0.6, 1], [0.5, 0.7, 1.14], [0.66, 0.74, 1.2], [0.7, 0.78, 1.25], [0.72, 0.72, 1.18], [0.3, 0.6, 1.02]], (i, j) => tint(0xb0673a, 0.86 + 0.22 * wild(i + j * 7)), METAL, 24)
    for (const x of [-0.42, 0.42]) for (const z of [-0.66, 0.66]) {
      b.pipe([V(x, 0.3, z), V(x * 1.35, 0.16, z * 1.12), V(x * 1.2, 0.02, z * 1.06)], [0.07, 0.055, 0.045], 0x8d6b2c, GOLD, 8)
      b.ball(x * 1.2, 0.05, z * 1.06, 0.08, 0.05, 0.09, 0x8d6b2c, GOLD, 8)
    }
    b.pipe([V(0, 0.7, 1.2), V(0, 1.16, 1.22), V(0, 1.24, 1.04), V(0, 1.12, 0.94)], 0.04, 0xb98742, GOLD, 8)
    for (const s of [-1, 1]) b.ball(s * 0.17, 0.98, 1.2, 0.06, 0.06, 0.06, 0xb98742, GOLD, 8)
  },
  // Tomeko's wardrobe: carved doors, one of them ajar, a sleeve that waves.
  wardrobe(b) {
    b.box(0, 1.12, 0, 1.5, 1.96, 0.72, tint(dark, 1.25), 0.03, WOOD)
    b.box(0, 2.14, 0, 1.7, 0.14, 0.86, dark, 0.04, WOOD)
    b.box(0, 0.12, 0, 1.62, 0.2, 0.8, dark, 0.03, WOOD)
    b.box(-0.37, 1.1, -0.38, 0.7, 1.74, 0.05, oak, 0.02, WOOD)
    b.box(-0.37, 1.46, -0.42, 0.46, 0.66, 0.03, pale, 0.02, WOOD)
    b.box(-0.37, 0.64, -0.42, 0.46, 0.6, 0.03, pale, 0.02, WOOD)
    b.place(0.72, 1.1, -0.38, 0.6, (q) => {
      q.box(-0.35, 0, 0, 0.7, 1.74, 0.05, oak, 0.02, WOOD)
      q.box(-0.35, 0.36, -0.04, 0.46, 0.66, 0.03, pale, 0.02, WOOD)
      q.box(-0.35, -0.46, -0.04, 0.46, 0.6, 0.03, pale, 0.02, WOOD)
    })
    drape(b, V(0.05, 1.5, -0.42), V(0.32, 1.5, -0.42), V(0.05, -0.9, -0.34), 0x6a5a8c, 0x7c6aa2, 3, 0.05)
    for (const x of [-0.06, 0.06]) b.ball(x, 1.1, -0.44, 0.035, 0.035, 0.035, 0xb98742, GOLD, 7)
  },
  // Deck laid over the kit's logs, with the bench and the mast of the captain.
  deck(b) {
    for (let i = 0; i < 9; i++) b.box(-1.52 + i * 0.38, 0.4, 0.03 * (wild(i) - 0.5), 0.365, 0.06, 4.7 + 0.24 * wild(i + 9), tint(oak, 0.8 + 0.34 * wild(i + 3)), 0.012, WOOD)
    b.pipe([V(0, 0.42, 0.25), V(0.03, 3.3, 0.25)], [0.075, 0.045], dark, WOOD, 9)
    drape(b, V(0.05, 3.2, 0.25), V(1.05, 3.05, 0.35), V(0.05, -0.62, 0.05), 0xefdcb2, vermilion, 4, 0.09)
    b.ball(0.03, 3.36, 0.25, 0.08, 0.08, 0.08, 0xb98742, GOLD, 9)
    b.pipe([V(0.2, 0.86, 2.3), V(-0.1, 0.4, 3.3), V(-0.24, -0.12, 4)], [0.045, 0.05, 0.05], dark, WOOD, 7)
    b.box(-0.27, -0.24, 4.14, 0.07, 0.62, 0.42, oak, 0.03, WOOD)
  },
  // Three jars with cloth lids and thirty years of brine.
  jars(b) {
    for (const [i, x, z, s] of [[0, 0, 0, 1], [1, 0.42, -0.34, 0.82], [2, -0.1, -0.62, 0.7]]) {
      b.lathe(x, 0, z, [[0, 0.15], [0.12, 0.23], [0.34, 0.27], [0.52, 0.2], [0.6, 0.17]].map(([y, r]) => [y * s, r * s]), (k, j) => tint([0x5b3a26, 0x3f4f58, 0x6f5a30][i], j > 2 ? 1.25 : 0.95), STONE, 18)
      b.lathe(x, 0.58 * s, z, [[-0.05, 0.215], [0, 0.2], [0.06, 0.12], [0.1, 0.03]].map(([y, r]) => [y * s, r * s]), i === 1 ? 0xefdcb2 : 0xb8443a, CLOTH, 14)
      b.lathe(x, 0.535 * s, z, [[0, 0.212], [0.03, 0.212]].map(([y, r]) => [y, r * s]), hemp, CLOTH, 14)
    }
  },
  // Ministre, member of the council, with a beard and an opinion.
  goat(b) {
    const coat = 0xe7dfcf, shade = 0xb9ab95, horn = 0x6d5a45
    b.lathe(0, 0.66, 0, [[-0.46, 0.08], [-0.4, 0.17], [-0.14, 0.215], [0.16, 0.2], [0.36, 0.17], [0.46, 0.07]].map(([y, r]) => [y, r, r * 1.12]), coat, CLOTH, 14, (p) => p.set(p.x, p.z, p.y))
    for (const x of [-0.12, 0.12]) for (const z of [-0.3, 0.32]) {
      b.pipe([V(x, 0.6, z), V(x * 1.06, 0.32, z + 0.03), V(x, 0.05, z)], [0.075, 0.042, 0.036], coat, CLOTH, 7)
      b.ball(x, 0.035, z - 0.01, 0.045, 0.04, 0.055, 0x2f2a28, STONE, 7)
    }
    b.pipe([V(0, 0.76, -0.38), V(0, 0.98, -0.56), V(0, 1.1, -0.62)], [0.13, 0.1, 0.085], coat, CLOTH, 9)
    b.lathe(0, 1.13, -0.72, [[-0.24, 0.05], [-0.17, 0.066], [-0.02, 0.1], [0.12, 0.09], [0.17, 0.03]], coat, CLOTH, 12, (p) => p.set(p.x, p.z * 1.05 + p.y * 0.36, p.y))
    b.ball(0, 1.045, -0.945, 0.045, 0.035, 0.03, 0x8a6a62, CLOTH, 8)
    for (const s of [-1, 1]) {
      b.pipe([V(s * 0.05, 1.22, -0.66), V(s * 0.09, 1.4, -0.58), V(s * 0.14, 1.46, -0.42), V(s * 0.16, 1.4, -0.32)], [0.034, 0.028, 0.02, 0.006], horn, STONE, 7)
      b.place(s * 0.12, 1.17, -0.63, [0.2, 0, s * -0.5], (q) => q.ball(s * 0.09, 0, 0, 0.11, 0.028, 0.045, shade, CLOTH, 8))
      b.ball(s * 0.082, 1.15, -0.77, 0.017, 0.019, 0.017, 0xd9a441, STONE, 7)
      b.box(s * 0.096, 1.15, -0.776, 0.008, 0.009, 0.022, 0x14100e, 0, STONE)
    }
    b.lathe(0, 0.86, -0.86, [[-0.12, 0.008], [0, 0.035], [0.12, 0.045]], shade, CLOTH, 8)
    b.pipe([V(0, 0.78, 0.44), V(0, 0.9, 0.54), V(0, 0.88, 0.6)], [0.05, 0.045, 0.02], coat, CLOTH, 6)
    // The council's sash
    b.lathe(0, 0.88, -0.47, [[-0.03, 0.135], [0.03, 0.127]], vermilion, CLOTH, 14)
    b.ball(0, 0.79, -0.6, 0.045, 0.05, 0.04, 0xb98742, GOLD, 9)
  },
  // Cancan, the apothecary's mynah: black, yellow bill, very well mannered.
  bird(b) {
    b.lathe(0, 0.2, 0, [[-0.17, 0.012], [-0.12, 0.05], [-0.02, 0.085], [0.07, 0.075], [0.14, 0.05]], 0x1b1e2a, CLOTH, 12, (p) => p.set(p.x, p.z + p.y * 0.5, -p.y))
    b.ball(0, 0.31, -0.13, 0.062, 0.06, 0.066, 0x1b1e2a, CLOTH, 11)
    b.pipe([V(0, 0.305, -0.18), V(0, 0.292, -0.25)], [0.02, 0.003], 0xe8a02c, STONE, 6)
    for (const s of [-1, 1]) {
      b.ball(s * 0.055, 0.3, -0.115, 0.014, 0.024, 0.03, 0xf0b62e, CLOTH, 7)
      b.ball(s * 0.045, 0.325, -0.165, 0.011, 0.011, 0.011, 0xf6f2e6, STONE, 6)
      b.place(s * 0.075, 0.2, 0.03, [0.5, s * 0.12, 0], (q) => q.ball(0, 0, 0, 0.018, 0.055, 0.125, 0x272c40, CLOTH, 9))
      b.pipe([V(s * 0.03, 0.12, 0), V(s * 0.032, 0, -0.01)], 0.008, 0xe8a02c, STONE, 5)
    }
    b.place(0, 0.12, 0.17, [0.45, 0, 0], (q) => q.box(0, 0, 0.05, 0.06, 0.014, 0.16, 0x151822, 0.004, CLOTH))
  },
  // Whatever must be saved, wrapped by Kaede: nobody will know what it was.
  parcel(b) {
    b.lathe(0, 0, 0, [[0, 0.17], [0.05, 0.25], [0.2, 0.27], [0.32, 0.19], [0.36, 0.06]], (i, j) => tint(0x6a5a8c, 0.86 + 0.26 * wild(i + j * 3)), CLOTH, 14)
    for (const a of [0, PI / 2]) b.pipe(Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * PI; return V(Math.cos(a) * 0.285 * Math.cos(t), 0.09 + 0.29 * Math.sin(t), Math.sin(a) * 0.285 * Math.cos(t)) }), 0.014, hemp, CLOTH, 5)
    for (const s of [-1, 1]) b.place(s * 0.07, 0.42, 0, [0, 0, s * 0.7], (q) => q.ball(0, 0, 0, 0.09, 0.035, 0.05, 0x7c6aa2, CLOTH, 8))
  },
  // Small lamp on a mooring post: something to run to in the dark.
  lamp(b) {
    b.pipe([V(0, 0.9, 0), V(0, 1.32, 0), V(0.16, 1.42, 0)], 0.022, iron, METAL, 6)
    b.lathe(0.18, 1.14, 0, [[0, 0.05], [0.04, 0.085], [0.17, 0.095], [0.23, 0.04]], 0xffc25e, LIGHT, 10)
    b.lathe(0.18, 1.37, 0, [[0, 0.1], [0.05, 0.02]], iron, METAL, 10)
  },
  // Straw hat, not the right one.
  hat(b) {
    b.lathe(0, 0, 0, [[0, 0.3], [0.03, 0.29], [0.05, 0.15], [0.15, 0.12], [0.19, 0.06], [0.2, 0.01]], (i, j) => tint(0xd9b668, 0.88 + 0.2 * wild(i * 3 + j)), CLOTH, 20)
    b.lathe(0, 0.055, 0, [[0, 0.154], [0.04, 0.147]], 0x3f6d78, CLOTH, 18)
  },
  // Double roofed gate, 8 m high, that has survived two wars.
  gate(b) {
    for (const s of [-1, 1]) {
      b.lathe(s * 3.1, 0, 0, [[0, 0.62], [0.4, 0.62], [0.5, 0.46], [5.6, 0.36], [5.9, 0.44]], (i, j) => (j < 2 ? 0x6b7078 : tint(vermilion, 0.88 + 0.22 * wild(i + j * 5))), WOOD, 18)
      b.pipe([V(s * 3.1, 1.2, 0), V(s * 3.1, 0, 1.5)], 0.15, dark, WOOD, 8)
      b.pipe([V(s * 3.1, 1.2, 0), V(s * 3.1, 0, -1.5)], 0.15, dark, WOOD, 8)
      b.lathe(s * 2, 3.55, 0, [[0, 0.16], [0.1, 0.26], [0.34, 0.32], [0.6, 0.26], [0.7, 0.15]], 0xe7b45a, LIGHT, 14)
      b.pipe([V(s * 2, 4.2, 0), V(s * 2, 4.9, 0)], 0.025, dark, WOOD, 5)
    }
    b.box(0, 5, 0, 7.6, 0.46, 0.5, tint(vermilion, 0.9), 0.07, WOOD)
    b.box(0, 5.95, 0, 8.6, 0.4, 0.62, dark, 0.07, WOOD)
    for (let i = 0; i < 5; i++) b.box(-2.4 + i * 1.2, 5.46, 0, 0.26, 0.56, 0.3, 0xb98742, 0.04, GOLD)
    for (const side of [-1, 1]) for (let i = 0; i < 18; i++) {
      const x = -4.7 + i * 0.553, lift = 0.02 * (x * x) * 0.55
      b.place(x, 6.55 + lift, side * 0.62, [side * 0.62, 0, 0], (q) => q.box(0, 0, 0, 0.52, 0.12, 1.5, tint(slate, 0.84 + 0.32 * wild(i + side * 40)), 0.05, STONE))
    }
    b.box(0, 7.02, 0, 9.5, 0.26, 0.34, tint(slate, 0.7), 0.06, STONE)
    for (const s of [-1, 1]) b.lathe(s * 4.75, 6.98, 0, [[0, 0.24], [0.3, 0.2], [0.62, 0.07], [0.74, 0.02]], 0xb98742, GOLD, 10)
    b.box(0, 5.48, -0.36, 1.5, 0.7, 0.1, 0x2b3a44, 0.03, WOOD)
    b.box(0, 5.48, -0.42, 1.24, 0.46, 0.04, 0xb98742, 0.02, GOLD)
  },
  // Piece of street, torn off, still carrying its mooring post.
  chunk(b) {
    b.lathe(0, -0.75, 0, [[0, 0.3], [0.3, 0.95], [0.6, 1.35], [0.75, 1.3]], (i, j) => tint(0x6a5540, 0.8 + 0.3 * wild(i + j * 3)), STONE, 11, (p, a) => p.multiplyScalar(1 + 0.12 * Math.sin(a * 3 + 1)))
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, r = 0.36 * Math.sqrt(i)
      b.place(r * Math.cos(a), 0.02, r * Math.sin(a), a, (q) => q.box(0, 0, 0, 0.46, 0.14, 0.38, tint(0x8c8f94, 0.8 + 0.3 * wild(i)), 0.05, STONE))
    }
  },
  // Paving slab that has decided to leave: dressed on top, worn at the edge, broken
  // on one side, with the earth it was bedded in still hanging underneath.
  slab(b, stone = 0x868a90, earth = 0x4a4038) {
    const rim = (a) => 1 + 0.09 * Math.sin(a * 2 + 2) + 0.05 * Math.sin(a * 5 + 1) - 0.13 * Math.max(0, Math.cos(a - 0.7)) ** 6
    b.lathe(0, -0.1, 0, [[0.03, 0.54], [0.08, 0.63], [0.155, 0.64], [0.19, 0.6], [0.2, 0.4], [0.196, 0.01]], (i, j) => tint(stone, j < 2 ? 0.66 + 0.16 * wild(i * 3 + j) : 0.88 + 0.2 * wild(i * 7 + j)), STONE, 15, (p, a) => { const k = rim(a); p.x *= k; p.z *= k }, false)
    b.lathe(0, -0.1, 0, [[-0.09, 0.02], [-0.05, 0.3], [0.045, 0.55]], (i, j) => tint(earth, 0.7 + 0.5 * wild(i * 5 + j)), STONE, 11, (p, a) => { const k = rim(a) * (1 + 0.12 * Math.sin(a * 4)); p.x *= k; p.z *= k; p.y += 0.02 * Math.sin(a * 3) }, false)
    for (const line of [[[-0.5, 0.12], [-0.22, 0.04], [-0.05, -0.14], [0.2, -0.2], [0.36, -0.44]], [[-0.05, -0.14], [-0.12, -0.36], [-0.04, -0.52]]])
      b.pipe(line.map(([x, z]) => V(x, 0.098, z)), 0.009, tint(stone, 0.42), STONE, 4)
  },
  // What drifts: [height it floats at is up to the caller]
  beam(b) {
    b.place(0, 0, 0, [0, PI / 2, 0], (q) => {
      q.lathe(0, 0, 0, [[-1.9, 0.27], [-1.86, 0.31], [0, 0.33], [1.86, 0.3], [1.9, 0.26]], (i) => tint(0x6b4527, 0.82 + 0.36 * wild(i)), WOOD, 16, (p) => p.set(p.x, p.z, p.y))
      for (const z of [-0.9, 0.5]) q.pipe([V(0.1, 0.25, z), V(0.34, 0.62, z + 0.18)], [0.08, 0.03], 0x5d3c22, WOOD, 6)
    })
  },
  roof(b) {
    for (const side of [-1, 1]) for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++)
      b.place(-1.25 + i * 0.5, 0.62 - j * 0.24, side * (0.22 + j * 0.42), [side * 0.52, 0, 0], (q) => q.box(0, 0, 0, 0.48, 0.07, 0.5, tint(0x5b6a78, 0.78 + 0.4 * wild(i * 5 + j + side)), 0.02, STONE))
    b.box(0, 0.8, 0, 3.1, 0.12, 0.2, 0x3a434d, 0.03, STONE)
    b.box(0, 0.1, 0, 2.8, 0.12, 1.7, dark, 0.02, WOOD)
  },
  door(b) {
    b.box(0, 0, 0, 1, 0.09, 2, oak, 0.02, WOOD)
    for (const z of [-0.5, 0.48]) b.box(0, 0.06, z, 0.72, 0.04, 0.72, pale, 0.02, WOOD)
    b.ball(0.38, 0.1, 0, 0.05, 0.05, 0.05, 0xb98742, GOLD, 7)
  },
  parasol(b) {
    b.pipe([V(0, -0.1, 1.3), V(0, 0, -1.25)], 0.035, dark, WOOD, 6)
    b.lathe(0, 0, 0, [[-1.2, 0.03], [-0.9, 0.12], [0.3, 0.2], [0.55, 0.16]], (i) => (i % 2 ? 0xefdcb2 : 0xb8443a), CLOTH, 14, (p) => p.set(p.x, p.z, p.y))
  },
  plank(b) {
    b.box(0, 0, 0, 1.3, 0.07, 0.24, 0x9a6b3c, 0.015, WOOD)
  },
  basket(b) {
    b.lathe(0, -0.16, 0, [[0, 0.2], [0.12, 0.27], [0.32, 0.31], [0.35, 0.27], [0.12, 0.22]], (i, j) => tint(0xb98a55, 0.8 + 0.3 * ((i + j) % 2)), CLOTH, 16)
  },
  leaf(b) {
    b.face(V(-0.07, 0, 0), V(0, 0.02, -0.17), V(0.07, 0, 0), V(0, 0.015, 0.16), 0x8a7a3a, CLOTH)
    b.face(V(0, 0.015, 0.16), V(0.07, 0, 0), V(0, 0.02, -0.17), V(-0.07, 0, 0), 0x9b8b46, CLOTH)
  },
  // Long wisp, stretched along the wind: the gust can be seen coming.
  wisp(b) {
    b.face(V(-0.02, 0, 1.1), V(0, 0, -1.1), V(0.02, 0, 1.1), null, 0xdfe9ec, LIGHT)
    b.face(V(0.02, 0, 1.1), V(0, 0, -1.1), V(-0.02, 0, 1.1), null, 0xdfe9ec, LIGHT)
  },
  // Weather sock on a pole: points where the wind goes.
  sock(b) {
    for (let i = 0; i < 5; i++) {
      const z = -i * 0.32, r = 0.19 - i * 0.026
      b.lathe(0, 0, 0, [[-z, r], [-z + 0.32, r - 0.026]], i % 2 ? 0xefdcb2 : vermilion, CLOTH, 12, (p) => p.set(p.x, p.z - 0.05 * p.y * p.y, -p.y))
    }
    b.place(0, 0, 0, 0, (q) => q.ring(0, 0, 0, 0.2, 0.2, 0.014, iron, METAL, 16, 5))
  },
  pole(b) {
    b.pipe([V(0, 0, 0), V(0, 3.5, 0)], [0.05, 0.035], dark, WOOD, 7)
    b.ball(0, 3.53, 0, 0.06, 0.06, 0.06, 0xb98742, GOLD, 8)
  },
  // Otama's stock, in Ame: three bundles of handkerchiefs, tied, dry for now.
  bundles(b) {
    for (const [i, x, y, z, w] of [[0, 0, 0, 0, 0.62], [1, 0.04, 0.36, -0.02, 0.5], [2, 0.12, 0, -0.62, 0.52]]) {
      for (let k = 0; k < 7; k++) b.box(x + 0.02 * (wild(i * 7 + k) - 0.5), y + 0.03 + k * 0.047, z + 0.02 * (wild(i + k * 3) - 0.5), w, 0.042, w * 0.82, tint([0xefe6d2, 0x9fc0c9, 0xe0b7a8, 0xd9c27a, 0xb7c79a][(k + i * 2) % 5], 0.9 + 0.12 * wild(k + i)), 0.016, CLOTH)
      for (const a of [0, 1]) b.box(x, y + 0.176, z, a ? w + 0.02 : 0.035, 0.345, a ? 0.035 : w * 0.82 + 0.02, hemp, 0.008, CLOTH)
      for (const s of [-1, 1]) b.place(x + s * 0.06, y + 0.37, z, [0, 0, s * 0.6], (q) => q.ball(0, 0, 0, 0.075, 0.022, 0.035, hemp, CLOTH, 7))
    }
  },
  // Splinter of blue glass, carried by the sand of Suna.
  shard(b) {
    const a = V(-0.05, 0, 0.1), c = V(0.06, 0.01, 0.05), d = V(0.01, 0.02, -0.15)
    b.face(a, c, d, null, 0x8fe6ff, LIGHT)
    b.face(d, c, a, null, 0x2f86a8, METAL)
  },
  // Long scarf of sand, low on the ground.
  scarf(b) {
    for (const flip of [false, true]) {
      const q = [V(-0.07, 0, 1.5), V(0, 0.03, -1.5), V(0.07, 0, 1.5)]
      b.face(...(flip ? q.reverse() : q), null, 0xdcb67a, CLOTH)
    }
  },
}
// What the neighbours wear on top of their clothes, in the frames of
// action/figurants.js: a rain cape and a straw hat, or a shawl and a turban.
export const attire = (sand) => ({
  chest(b, look) {
    const tone = (sand ? [0xb0562f, 0x2f7f79, 0xc99a3e, 0x6a5a8c] : [0x4a5a66, 0x5a6a4e, 0x6b5a48, 0x3f5a70])[look % 4]
    const shape = sand ? [[0.1, 0.235], [0.24, 0.235], [0.4, 0.165], [0.47, 0.095]] : [[-0.42, 0.37], [-0.2, 0.31], [0.12, 0.265], [0.36, 0.2], [0.47, 0.09]]
    b.lathe(0, 0, 0, shape.map(([y, r]) => [y, r, r * 0.8]), (i, j) => tint(tone, 0.82 + 0.28 * wild(i * 3 + j)), CLOTH, 14, (p, a) => { p.x *= 1 + 0.03 * Math.sin(a * 7); p.z *= 1 + 0.03 * Math.sin(a * 7) })
  },
  head(b, look) {
    if (sand) {
      const tone = [0xefdcb2, 0xc65a35, 0x4f7f8c, 0xd9b668][look % 4]
      b.lathe(0, 0, 0.01, [[-0.03, 0.118], [0, 0.148], [0.045, 0.152], [0.09, 0.115], [0.115, 0.03]], (i, j) => tint(tone, 0.84 + 0.24 * wild(i + j * 5)), CLOTH, 14)
      drape(b, V(-0.06, 0.02, 0.14), V(0.06, 0.02, 0.14), V(0, -0.34, 0.1), tone, tint(tone, 0.86), 3, 0.03)
    } else b.lathe(0, 0, 0, [[0, 0.32], [0.025, 0.29], [0.15, 0.075], [0.185, 0.012]], (i, j) => tint(0xc6a660, 0.84 + 0.24 * wild(i * 3 + j)), CLOTH, 16)
  },
})
// Paper lantern on a short pole. The tilt puts it upright in a raised hand.
export const lantern = (b) => b.place(0, 0, 0, [-2.23, 0, 0], (q) => {
  q.pipe([V(0, -0.2, 0), V(0, 0.36, 0)], 0.014, dark, WOOD, 6)
  q.lathe(0, 0.36, 0, [[0, 0.055], [0.05, 0.105], [0.15, 0.125], [0.25, 0.105], [0.3, 0.055]], 0xffc25e, LIGHT, 11)
  for (const y of [0.355, 0.655]) q.lathe(0, y, 0, [[-0.012, 0.055], [0, 0.066], [0.012, 0.055]], dark, WOOD, 10)
})
// One coil of rope between a post and what it holds, 1 m long towards -z.
export function strand(b) {
  const points = Array.from({ length: 13 }, (_, i) => V(0, -Math.sin((i / 12) * PI), -i / 12))
  b.pipe(points, 0.034, hemp, CLOTH, 6)
}
// Washing line across a street: sheets, socks, and one pair of drawers.
export const washing = (width) => (b) => {
  const at = (t) => V((t - 0.5) * width, 1.62 - 0.4 * Math.sin(t * PI), 0)
  b.pipe(Array.from({ length: 15 }, (_, i) => at(i / 14)), 0.02, hemp, CLOTH, 5)
  const n = Math.max(3, Math.round(width / 1.15))
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, p = at(t), c = [0xf2ecdc, 0x9fb7c4, 0xe3b9a4, 0xf2ecdc, 0xc9d2a4][i % 5]
    if (i % 4 === 2) {
      // Municipal drawers
      drape(b, V(p.x - 0.26, p.y, 0), V(p.x + 0.26, p.y, 0), V(0, -0.3, 0.05), c, c, 3, 0.03)
      for (const s of [-1, 1]) drape(b, V(p.x + s * 0.14 - 0.12, p.y - 0.3, 0.05), V(p.x + s * 0.14 + 0.12, p.y - 0.3, 0.05), V(s * 0.03, -0.32, 0.06), c, c, 2, 0.03)
    } else if (i % 4 === 3) for (const s of [-1, 1]) drape(b, V(p.x + s * 0.2 - 0.06, p.y, 0), V(p.x + s * 0.2 + 0.06, p.y, 0), V(0, -0.36, 0.05), 0xb8443a, 0xefdcb2, 2, 0.03)
    else drape(b, V(p.x - 0.42, p.y, 0), V(p.x + 0.42, p.y, 0), V(0, -0.72 - 0.12 * (i % 3), 0.12), c, c, 5, 0.07)
  }
}
export { TAU }
