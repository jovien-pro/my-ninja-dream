import { WOOD, CLOTH, METAL, SOIL, TAU, tint } from '../../../geo.js'
import { V } from '../ruse/scene.js'

// What each neighbour is proud of. It fills a basket, overflows from a jar, and
// hangs under the letters that belong to somebody else. About thirty centimetres,
// drawn around its own middle. k is its size.
const { sin, cos } = Math

export const tokens = {
  // Nihai, who salts them.
  radish(b, k = 1) {
    b.lathe(0, 0, 0, [[-0.24, 0.004], [-0.16, 0.022], [-0.04, 0.05], [0.06, 0.052], [0.1, 0.034]].map(([y, r]) => [y * k, r * k]), (_, j) => (j > 2 ? 0xdfe5b4 : 0xf6efe0), 0, 12)
    for (let i = 0; i < 5; i++) b.pipe([V(0, 0.09 * k, 0), V(0.05 * k * sin(i * 1.26), 0.19 * k, 0.05 * k * cos(i * 1.26)), V(0.12 * k * sin(i * 1.26), 0.24 * k, 0.12 * k * cos(i * 1.26))], [0.01 * k, 0.018 * k, 0.003], i % 2 ? 0x4f7a35 : 0x6a9442, 0, 5)
  },
  // Kihei, who complains in writing: a scroll, its ribbon and its seal.
  roll(b, k = 1) {
    b.lathe(0, 0, 0, [[-0.19, 0.012], [-0.19, 0.046], [-0.18, 0.05], [0.18, 0.05], [0.19, 0.046], [0.19, 0.012]].map(([y, r]) => [y * k, r * k]), (i, j) => (j === 0 || j > 3 ? 0xb99c66 : tint(0xf3e4bf, 0.94 + 0.06 * (i % 2))), CLOTH, 16)
    b.lathe(0, 0, 0, [[-0.022, 0.051], [-0.018, 0.054], [0.018, 0.054], [0.022, 0.051]].map(([y, r]) => [y * k, r * k]), 0x9c3b32, CLOTH, 16)
    b.ball(0, 0, 0.056 * k, 0.026 * k, 0.026 * k, 0.009 * k, 0xb4402f, CLOTH, 10)
    for (const s of [-1, 1]) b.pipe([V(0, 0, 0.056 * k), V(0.03 * s * k, -0.05 * k, 0.062 * k), V(0.022 * s * k, -0.1 * k, 0.058 * k)], [0.007 * k, 0.009 * k, 0.004 * k], 0x9c3b32, CLOTH, 5)
  },
  // Sakuji, who bakes at night: a long bun, three cuts, a dusting of flour.
  loaf(b, k = 1) {
    b.lathe(0, 0, 0, [[-0.17, 0.006], [-0.15, 0.036], [-0.07, 0.064], [0.05, 0.066], [0.14, 0.04], [0.17, 0.006]].map(([y, r]) => [y * k, r * k]), (i, j) => tint(j === 2 || j === 3 ? 0xc98440 : 0xa9632c, 0.95 + 0.08 * sin(i * 1.7)), CLOTH, 16)
    for (let i = 0; i < 3; i++) b.pipe([V(-0.034 * k, (-0.09 + 0.075 * i) * k, 0.054 * k), V(0, (-0.065 + 0.075 * i) * k, 0.069 * k), V(0.034 * k, (-0.04 + 0.075 * i) * k, 0.054 * k)], [0.003 * k, 0.011 * k, 0.003 * k], 0xf3d79c, CLOTH, 6)
  },
  // Bunji, who has everything: a stoppered flask, half full, with its label.
  flask(b, k = 1) {
    b.lathe(0, 0, 0, [[-0.15, 0.002], [-0.15, 0.056], [-0.11, 0.07], [-0.02, 0.07], [0.04, 0.034], [0.09, 0.024], [0.105, 0.03]].map(([y, r]) => [y * k, r * k]), (_, j) => (j < 3 ? 0x4f938c : 0xa9cfc4), METAL, 18)
    b.lathe(0, 0, 0, [[0.09, 0.02], [0.13, 0.024], [0.15, 0.012]].map(([y, r]) => [y * k, r * k]), 0xb98a56, WOOD, 10)
    b.box(0, -0.065 * k, 0.07 * k, 0.07 * k, 0.05 * k, 0.006 * k, 0xf6ecd4, 0.002, CLOTH)
    b.box(0, -0.065 * k, 0.074 * k, 0.034 * k, 0.009 * k, 0.003 * k, 0xb4402f, 0, CLOTH)
    b.box(0, -0.065 * k, 0.074 * k, 0.009 * k, 0.034 * k, 0.003 * k, 0xb4402f, 0, CLOTH)
  },
  // Iyo, who keeps the score: a gilt disc on its ribbon.
  medal(b, k = 1) {
    b.place(0, -0.07 * k, 0, [Math.PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[-0.012, 0.002], [-0.012, 0.066], [0, 0.074], [0.012, 0.066], [0.009, 0.052], [0.014, 0.03], [0.014, 0.002]].map(([y, r]) => [y * k, r * k]), (i, j) => (j === 3 ? 0xa8742a : tint(0xe6b34c, 0.94 + 0.1 * (i % 2))), METAL, 24))
    for (const s of [-1, 1]) b.pipe([V(0, 0, 0), V(0.034 * s * k, 0.09 * k, 0.004 * s), V(0.05 * s * k, 0.18 * k, 0)], [0.008 * k, 0.017 * k, 0.015 * k], s > 0 ? 0x3d6f9a : 0xf2ead8, CLOTH, 6)
  },
  // Okayo, who feeds the furnace: a split log, burnt at one end.
  coal(b, k = 1) {
    b.lathe(0, 0, 0, [[-0.18, 0.004], [-0.175, 0.05], [-0.06, 0.058], [0.05, 0.054], [0.15, 0.048], [0.165, 0.004]].map(([y, r]) => [y * k, r * k]), (i, j) => (j < 2 ? 0xb87a45 : j < 3 ? 0x4a2c20 : tint(0x25222a, 0.9 + 0.25 * (i % 2))), SOIL, 9)
    for (let i = 0; i < 4; i++) b.ball(0.047 * k * sin(i * TAU / 4 + 0.4), (0.03 + 0.03 * i) * k, 0.047 * k * cos(i * TAU / 4 + 0.4), 0.012 * k, 0.02 * k, 0.012 * k, i % 2 ? 0xff8a3a : 0x5b2a1c, SOIL, 6)
  },
  // Kozue, who sells them by the dozen: a horn button, four holes and a thread.
  button(b, k = 1) {
    b.place(0, 0, 0, [Math.PI / 2, 0, 0], () => {
      b.lathe(0, 0, 0, [[-0.012, 0.002], [-0.014, 0.075], [0, 0.092], [0.016, 0.084], [0.012, 0.062], [0.006, 0.05], [0.006, 0.002]].map(([y, r]) => [y * k, r * k]), (i, j) => tint(j > 3 ? 0xd9a866 : 0x8a4a35, 0.95 + 0.08 * sin(i * 1.3)), METAL, 26)
      for (let i = 0; i < 4; i++) b.ball(0.022 * k * sin(i * TAU / 4 + 0.785), 0.008 * k, 0.022 * k * cos(i * TAU / 4 + 0.785), 0.008 * k, 0.003 * k, 0.008 * k, 0x2f1c18, 0, 8)
    })
    b.pipe([V(-0.016 * k, 0.016 * k, 0.012 * k), V(0, 0, 0.02 * k), V(0.016 * k, -0.016 * k, 0.012 * k), V(0.04 * k, -0.09 * k, 0.014 * k), V(0.02 * k, -0.16 * k, 0.01 * k)], [0.004 * k, 0.005 * k, 0.004 * k, 0.004 * k, 0.002 * k], 0x3d6f9a, CLOTH, 5)
  },
}
