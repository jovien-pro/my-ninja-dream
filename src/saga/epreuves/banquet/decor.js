import { V, array, tint, sin, cos, PI, TAU, WOOD, METAL, CLOTH, STONE, LIGHT, GOLD, SOIL } from '../../../geo.js'
import { craft } from '../../../roomCraft.js'
import { GLAZE, SKIN, cabbage, fish, paperLamp, tub, vary, vessel } from '../../../stallWares.js'
import { basket, timber, turned } from '../../../yardScenes.js'
import { broth, hoop, noodles, noriSheet, scallion, shoot, softEgg } from '../../../ramenToppings.js'

// The outdoor kitchen. Every station faces +Z, where the player works, and is
// filmed from -Z: nothing tall may stand on that side.
const EMBER = 25, sides = [-1, 1]
const iron = 0x343a44, brass = 0xe0a648, cedar = 0xb9713c, dark = 0x5d3222, straw = 0xcf9f52, linen = 0xf4e6c8, lacquer = 0xa92a1e, stone = 0x958b7c
// Painted marks, brushed on paper and cloth: a bowl, ice, a cask, a steaming bun.
// Flat, facing +Z, one unit high.
const inkBlack = 0x2b1a17
function mark(b, kind, x, y, z, size, c = inkBlack) {
  const stroke = (points, w = 0.035) => b.pipe(points.map(([u, v]) => V(u, v, 0)), points.map((_, i) => w * (i && i < points.length - 1 ? 1 : 0.55)), c, CLOTH, 5)
  const steam = (from) => { for (const u of [-0.2, 0, 0.2]) stroke(array(6, (i) => [u + 0.045 * sin(i * 1.5), from + (0.28 * i) / 5]), 0.026) }
  b.place(x, y, z, 0, () => {
    if (kind === 'bol') {
      b.skin([array(13, (i) => V(0.42 * cos((i / 12 - 1) * PI), 0.42 * sin((i / 12 - 1) * PI), 0)), array(13, (i) => V(0.42 - 0.07 * i, 0.012, 0))].reverse(), c, CLOTH, false, false)
      stroke([[-0.5, 0.02], [0.5, 0.02]], 0.03)
      stroke([[-0.16, -0.44], [0.16, -0.44]], 0.045)
      steam(0.14)
    }
    if (kind === 'glace') for (let i = 0; i < 3; i++) {
      const at = (r, a) => [r * sin((i * PI) / 3 + a), r * cos((i * PI) / 3 + a)]
      stroke([at(0.46, 0), at(-0.46, 0)], 0.034)
      for (const e of [0.28, -0.28]) for (const a of [0.5, -0.5]) stroke([at(e, 0), at(e * 1.55, a * 0.62)], 0.026)
    }
    if (kind === 'fut') {
      stroke([[-0.3, 0.4], [-0.38, 0], [-0.3, -0.4]], 0.04)
      stroke([[0.3, 0.4], [0.38, 0], [0.3, -0.4]], 0.04)
      for (const v of [0.4, 0.16, -0.16, -0.4]) stroke([[-0.36, v], [0.36, v]], 0.034)
    }
    if (kind === 'bouchée') {
      stroke(array(13, (i) => [0.42 * cos((i * PI) / 12), 0.4 * sin((i * PI) / 12) - 0.3]), 0.04)
      stroke([[-0.44, -0.3], [0.44, -0.3]], 0.04)
      for (const u of [-0.14, 0, 0.14]) stroke([[u, 0.06], [u * 1.6, -0.14]], 0.024)
      steam(0.18)
    }
  }, size)
}
export const top = { feu: 1.0, etuve: 1.24, planche: 0.93, epices: 0.92, glace: 0.72, passe: 0.95 }
const disc = (b, y, r, c, m = CLOTH, n = 24) => b.lathe(0, y, 0, [[0, r], [0.004, r * 0.96], [0.006, 0.02]], c, m, n)
const flatRing = (b, y, r, w, c, m, n = 28, k = 6) => b.place(0, y, 0, [PI / 2, 0, 0], () => b.ring(0, 0, 0, r, r, w, c, m, n, k))
const log = (b, p, q, r, i) => {
  b.pipe([p, p.clone().lerp(q, 0.5).add(V(0, 0.01, 0.015)), q], [r, r * 1.05, r * 0.94], tint(0x6b4530, 0.8 + 0.35 * vary(i)), WOOD, 8)
  for (const [e, o] of [[p, q], [q, p]]) {
    const n = e.clone().sub(o).normalize()
    b.pipe([e.clone().addScaledVector(n, -0.004), e.clone().addScaledVector(n, 0.004)], [r * 0.9, r * 0.86], 0xe3b87c, WOOD, 8)
  }
}

export function hearth(b) {
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12
    b.place(0.8 * sin(a), 0.1, 0.8 * cos(a), [0.05 * sin(i * 3), a, 0.05 * cos(i * 5)], () =>
      b.box(0, 0.02 * vary(i, 4), 0, 0.37 + 0.05 * vary(i, 1), 0.25 + 0.06 * vary(i, 2), 0.25, tint(stone, 0.78 + 0.34 * vary(i, 3)), 0.055, STONE))
  }
  b.lathe(0, 0, 0, [[0.02, 0.72], [0.12, 0.7], [0.15, 0.4], [0.16, 0.04]], 0x2d2524, SOIL, 18)
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5 + 0.4
    log(b, V(0.62 * sin(a), 0.2, 0.62 * cos(a)), V(0.08 * sin(a), 0.4, 0.08 * cos(a)), 0.062, i)
  }
  // Iron trivet, forged in one bar, with three splayed feet.
  flatRing(b, 0.72, 0.46, 0.026, iron, METAL)
  for (let i = 0; i < 3; i++) {
    const a = (i * TAU) / 3 + 0.5, at = (r, y) => V(r * sin(a), y, r * cos(a))
    b.pipe([at(0.46, 0.73), at(0.53, 0.55), at(0.58, 0.3), at(0.66, 0.12), at(0.72, 0.1)], [0.026, 0.025, 0.024, 0.026, 0.03], iron, METAL, 7)
  }
  const pot = [[0.6, 0.06], [0.6, 0.22], [0.64, 0.38], [0.72, 0.5], [0.82, 0.555], [0.9, 0.56], [0.902, 0.572], [0.925, 0.572], [0.927, 0.556], [1.02, 0.53], [1.05, 0.525], [1.06, 0.56], [1.085, 0.575], [1.1, 0.56], [1.1, 0.525], [1.06, 0.5], [0.9, 0.48]]
  b.lathe(0, 0, 0, pot, (i, j) => (j > 5 && j < 9 ? 0x5a626e : j > 10 && j < 14 ? 0x6b7380 : j > 13 ? 0x3c424c : tint(iron, 0.9 + 0.16 * vary(i, j))), METAL, 32)
  for (const s of sides) {
    b.box(s * 0.575, 0.97, 0, 0.03, 0.09, 0.09, brass, 0.008, GOLD)
    b.pipe(array(9, (i) => V(s * (0.59 + 0.075 * sin((i * PI) / 8)), 0.97 - 0.03 * sin((i * PI) / 8), 0.085 * cos((i * PI) / 8))), 0.013, brass, GOLD, 7)
  }
  b.place(0, 0.985, 0, 0, () => broth(b, 0.5, 0xb9641f, 0xe39a3c))
  // Dry wood within reach.
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++)
    log(b, V(1.12 + 0.15 * i + 0.075 * j, 0.075 + 0.13 * j, -0.32), V(1.12 + 0.15 * i + 0.075 * j, 0.075 + 0.13 * j, 0.24), 0.072, i + 5 * j)
}
export function flames(b) {
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, r = i ? 0.24 : 0, h = i ? 0.3 + 0.12 * vary(i) : 0.52, w = i ? 0.1 : 0.15
    b.lathe(r * sin(a), 0, r * cos(a), [[0, w * 0.5], [h * 0.2, w], [h * 0.5, w * 0.7, w * 0.7, 0.02 * sin(a)], [h * 0.8, w * 0.28, w * 0.28, 0.05 * cos(a)], [h, 0.004, 0.004, 0.06 * cos(a)]], i % 2 ? 0xff8a1e : 0xffc24a, EMBER, 8)
  }
}
export function embers(b) {
  for (let i = 0; i < 46; i++) {
    const a = i * 2.399, r = 0.05 + 0.5 * Math.sqrt(i / 46), k = 0.7 + 0.6 * vary(i)
    b.box(r * sin(a), 0.16, r * cos(a), 0.06 * k, 0.034 * k, 0.045 * k, i % 4 ? tint(0xe2480c, 0.7 + 0.4 * vary(i, 2)) : 0xffa028, 0.014, EMBER)
  }
}
export function ladle(b) {
  // Bowl of the ladle at the origin, the handle rises towards +X.
  b.lathe(0, -0.05, 0, [[0, 0.03], [0.012, 0.065], [0.05, 0.088], [0.085, 0.092], [0.085, 0.082], [0.045, 0.074], [0.02, 0.04]], 0xc9904e, WOOD, 14)
  b.pipe([V(0.085, 0.02, 0), V(0.16, 0.14, 0), V(0.32, 0.46, 0), V(0.4, 0.6, 0)], [0.016, 0.017, 0.018, 0.02], 0xb0753a, WOOD, 7)
}
export function bellows(b, part) {
  // Two pear-shaped boards. `part` 0 is the lower one, with its nozzle, 1 the upper.
  const outline = array(18, (i) => {
    const t = (i / 17) * 2 - 1, a = t * PI * 0.92
    return V(0.24 * sin(a) * (1 + 0.1 * cos(a)), 0, -0.3 * cos(a) + 0.02)
  })
  const board = (y, c) => b.skin([outline.map((p) => p.clone().setY(y - 0.018)), outline.map((p) => p.clone().multiplyScalar(1.04).setY(y)), outline.map((p) => p.clone().setY(y + 0.018)), outline.map(() => V(0, y + 0.019, 0))], c, WOOD, false)
  if (part) {
    board(0, 0xa35d2c)
    b.pipe([V(0, 0.02, -0.2), V(0, 0.08, -0.26), V(0, 0.07, -0.4)], [0.022, 0.024, 0.02], dark, WOOD, 7)
    for (let i = 0; i < 7; i++) b.ball(outline[1 + i * 2.5 | 0].x * 0.9, 0.02, outline[1 + i * 2.5 | 0].z * 0.9, 0.012, 0.008, 0.012, brass, GOLD, 6)
    return
  }
  board(0, 0x8d4e26)
  b.pipe([V(0, 0.01, 0.28), V(0, 0.01, 0.4), V(0, -0.02, 0.62)], [0.05, 0.034, 0.024], brass, GOLD, 9)
  b.box(0, -0.12, -0.12, 0.3, 0.2, 0.08, dark, 0.01, WOOD)
  b.box(0, -0.12, 0.16, 0.22, 0.2, 0.08, dark, 0.01, WOOD)
}
// The leather between the boards, one metre high, folded: scaled to the air inside.
export function leather(b) {
  b.skin(array(7, (j) => array(16, (i) => {
    const a = (i * TAU) / 16, k = j % 2 ? 1 : 0.86
    return V(0.235 * k * sin(a) * (1 - 0.12 * cos(a)), j / 6, -0.29 * k * cos(a) + 0.01)
  })), (i, j) => (j % 2 ? 0x8e4a34 : 0x55271e), CLOTH, true)
}

const weave = (b, y, h, r) => {
  b.lathe(0, y, 0, [[0, r * 0.97], [0.012, r], [h * 0.3, r], [h * 0.32, r * 0.985], [h * 0.66, r * 0.985], [h * 0.68, r], [h - 0.012, r], [h, r * 0.97], [h, r * 0.88], [h * 0.4, r * 0.86]], (i, j) => (j > 2 && j < 6 ? tint(0xc99650, i % 2 ? 1.06 : 0.86) : j > 7 ? 0x9a6a34 : 0xdeb06a), WOOD, 26)
}
export function steamer(b) {
  // Clay brazier with a low mouth, then an iron pan, then three tiers of bamboo.
  b.lathe(0, 0, 0, [[0, 0.34], [0.05, 0.38], [0.1, 0.36], [0.4, 0.42], [0.46, 0.46], [0.5, 0.46], [0.5, 0.36], [0.38, 0.33]], (i, j) => (j > 6 ? 0xd9531a : j === 4 || j === 5 ? 0xc26a45 : tint(0x9a4f35, 0.9 + 0.14 * vary(i, j))), SKIN, 20)
  for (const s of sides) b.place(0, 0.24, s * 0.385, [s > 0 ? 0.1 : PI - 0.1, 0, 0], () => {
    b.box(0, 0, 0, 0.26, 0.15, 0.03, 0x3a1d16, 0.01, STONE)
    for (let i = 0; i < 4; i++) b.ball(-0.08 + 0.055 * i, -0.03, 0.016, 0.034, 0.026, 0.02, i % 2 ? 0xff9a2a : 0xf4560e, EMBER, 6)
  })
  b.lathe(0, 0.5, 0, [[0, 0.3], [0.06, 0.42], [0.18, 0.5], [0.22, 0.52], [0.235, 0.5], [0.2, 0.46]], (_, j) => (j > 2 ? 0x666d79 : iron), METAL, 26)
  for (let i = 0; i < 3; i++) weave(b, 0.7 + 0.17 * i, 0.166, 0.43 - 0.004 * i)
  // A cloth and a tray of raw dough wait on the stool.
  b.place(1.05, 0, 0.05, 0, () => {
    const { table } = craft(b)
    table(0, 0, 0.78, 0.62, 0.74, cedar, dark)
    b.box(0, 0.765, 0, 0.62, 0.03, 0.44, 0x3b2320, 0.01, WOOD)
    for (let i = 0; i < 6; i++) bun(b, -0.19 + 0.19 * (i % 3), 0.782, -0.1 + 0.2 * Math.floor(i / 3), 0.075, 0xf3e3c3)
  })
}
export function bun(b, x, y, z, r, c = 0xfff3dc) {
  b.lathe(x, y, z, [[0, 0.72], [0.12, 0.94], [0.42, 1], [0.76, 0.72], [0.96, 0.3], [1.02, 0.12], [1.12, 0.03]].map(([h, k]) => [h * r, k * r]), (_, j) => tint(c, 0.86 + 0.035 * j), SKIN, 14, (p, a, j) => {
    const k = 1 + (j > 1 && j < 5 ? 0.05 * cos(7 * a + j) : 0)
    p.x = x + (p.x - x) * k
    p.z = z + (p.z - z) * k
  })
}
export function lid(b) {
  b.lathe(0, 0, 0, [[0, 0.43], [0.02, 0.445], [0.05, 0.44], [0.09, 0.36], [0.13, 0.2], [0.15, 0.05]], (i, j) => tint(0xd3a158, ((i + j) % 2 ? 0.86 : 1.06)), WOOD, 26)
  b.pipe([V(-0.07, 0.14, 0), V(-0.05, 0.2, 0), V(0.05, 0.2, 0), V(0.07, 0.14, 0)], 0.018, dark, WOOD, 7)
}

const chilli = (b, x, y, z, l, lean, c = 0xd32414) => {
  b.pipe([V(x, y, z), V(x + lean * 0.3 * l, y - 0.35 * l, z + 0.01), V(x + lean * 0.9 * l, y - 0.8 * l, z + 0.015), V(x + lean * 1.5 * l, y - l, z)], [0.12 * l, 0.17 * l, 0.12 * l, 0.01], c, SKIN, 7)
  b.pipe([V(x, y - 0.02 * l, z), V(x - 0.02 * l, y + 0.22 * l, z)], [0.09 * l, 0.03 * l], 0x5d7a2c, SKIN, 5)
}
export const radish = (b, l = 0.5, r = 0.062) => {
  // Long white root, crown towards +X.
  b.place(0, 0, 0, [0, 0, -PI / 2], () => b.lathe(0, -l / 2, 0, [[0, 0.06 * r], [0.1 * l, 0.55 * r], [0.35 * l, 0.9 * r], [0.75 * l, r], [0.95 * l, 0.9 * r], [l, 0.5 * r]], (_, j) => (j > 3 ? 0xcfe0a0 : 0xfbf6ea), SKIN, 14))
  for (let i = 0; i < 5; i++) b.pipe([V(l / 2 - 0.01, 0, 0), V(l / 2 + 0.07, 0.03 + 0.01 * i, 0.03 * (i - 2)), V(l / 2 + 0.17, 0.02 * i, 0.055 * (i - 2))], [0.012, 0.01, 0.003], i % 2 ? 0x5f9a3a : 0x7db04a, SKIN, 5)
}
export function board(b) {
  const { table, slab } = craft(b)
  table(0, 0, 1.75, 0.82, 0.9, cedar, dark)
  slab(0, 0.918, 0, 0.92, 0.045, 0.46, 0xe4b878, { r: 0.03, lip: 0.01 })
  for (let i = 0; i < 9; i++) b.box(-0.3 + 0.075 * i, 0.9412, 0.03 * sin(i * 4), 0.004, 0.001, 0.2 + 0.1 * vary(i), 0xb98343, 0, WOOD)
  b.place(-0.66, 0.9, 0.06, 0, () => {
    basket(b, 0, 0, 0, 0.21, 0.17)
    cabbage(b, -0.07, 0.2, 0.04, 0.1)
    cabbage(b, 0.09, 0.21, -0.03, 0.09)
    b.place(0.02, 0.29, 0.07, [0.2, 0.7, 0], () => radish(b, 0.32, 0.04))
  })
  b.place(0.66, 0.9, 0.1, 0, () => {
    b.lathe(0, 0, 0, [[0, 0.1], [0.012, 0.17], [0.03, 0.2], [0.034, 0.2], [0.02, 0.15]], (_, j) => (j > 2 ? 0xeaf0ea : 0x3b6d86), GLAZE, 20)
    b.place(0, 0.06, 0, [0, 0.5, 0], () => fish(b, 0.3, 0.05, [0x2f5b6e, 0x9fb9bf, 0xeceae0, true]))
  })
  // Crates of vegetables slipped under the table.
  for (const [x, k] of [[-0.42, 0], [0.36, 1]]) b.place(x, 0, 0.02, 0.12 * (k ? 1 : -1), () => {
    for (const s of sides) {
      b.box(0, 0.36, s * 0.22, 0.6, 0.2, 0.03, tint(cedar, 0.9), 0.006, WOOD)
      b.box(s * 0.29, 0.36, 0, 0.03, 0.2, 0.42, tint(cedar, 0.75), 0.006, WOOD)
    }
    b.box(0, 0.27, 0, 0.58, 0.03, 0.42, tint(cedar, 0.55), 0, WOOD)
    for (let i = 0; i < 5; i++) k ? b.ball(-0.2 + 0.1 * i, 0.45, 0.07 * sin(i * 2), 0.07, 0.062, 0.07, i % 2 ? 0xe07a2c : 0xc9552a, SKIN, 10) : cabbage(b, -0.18 + 0.12 * i, 0.44, 0.08 * sin(i * 2.6), 0.085)
  })
}
export function knife(b) {
  // Edge along X at y = 0, the handle towards +X.
  const c = (x, y, t) => V(x, y, t)
  const blade = [[-0.2, 0.0], [-0.21, 0.09], [-0.2, 0.1], [0.12, 0.1], [0.12, 0.0]]
  for (const s of sides) b.face(...(s > 0 ? [0, 4, 3, 1] : [0, 1, 3, 4]).map((i) => c(blade[i][0], blade[i][1], blade[i][1] ? s * 0.004 : 0)), 0xdfe6ea, METAL)
  b.box(-0.04, 0.101, 0, 0.32, 0.004, 0.009, 0x8c959e, 0, METAL)
  b.box(0.135, 0.075, 0, 0.03, 0.06, 0.022, brass, 0.004, GOLD)
  b.pipe([V(0.15, 0.078, 0), V(0.2, 0.08, 0), V(0.29, 0.074, 0)], [0.018, 0.022, 0.02], 0x7a2f22, WOOD, 9)
}
// A hand in its wooden thimbles, fingers towards -X, flat on the board.
export function hand(b, cloth = 0x3d5a8c, skin = 0xd49973) {
  b.lathe(0.06, 0.045, 0, [[-0.035, 0.03, 0.04], [-0.02, 0.055, 0.052], [0.01, 0.058, 0.055], [0.03, 0.03, 0.035]], skin, 22, 14)
  for (let i = 0; i < 4; i++) {
    const z = -0.045 + 0.03 * i, l = [0.085, 0.1, 0.095, 0.075][i]
    b.pipe([V(0.03, 0.055, z * 0.8), V(-0.03, 0.075, z), V(-l + 0.02, 0.045, z), V(-l, 0.012, z)], [0.016, 0.0155, 0.0145, 0.013], skin, 22, 8)
    b.pipe([V(-l + 0.018, 0.043, z), V(-l + 0.002, 0.014, z), V(-l - 0.002, 0.004, z)], [0.018, 0.0195, 0.017], 0xe0a860, WOOD, 8)
  }
  b.pipe([V(0.05, 0.035, 0.05), V(0.0, 0.03, 0.085), V(-0.04, 0.02, 0.085)], [0.018, 0.017, 0.014], skin, 22, 8)
  b.pipe([V(0.09, 0.055, 0), V(0.2, 0.1, 0.02), V(0.42, 0.21, 0.05), V(0.72, 0.38, 0.12)], [0.04, 0.056, 0.07, 0.095], cloth, CLOTH, 12)
  b.pipe([V(0.085, 0.052, 0), V(0.105, 0.06, 0.004)], [0.05, 0.053], tint(cloth, 1.5), CLOTH, 12)
}

export function spices(b) {
  const { table, slab } = craft(b)
  table(0, 0, 1.7, 0.72, 0.9, cedar, dark)
  // Low steps at both ends, so that the middle stays free.
  for (const s of sides) {
    slab(s * 0.6, 0.96, 0.17, 0.42, 0.1, 0.24, dark)
    for (let i = 0; i < 3; i++) vessel(b, s * (0.46 + 0.14 * i), i === 1 ? 1.01 : 1.01, 0.17, 0.058, 0.13 + 0.03 * (i % 2), i === 1 ? 'bottle' : 'storage', [0x24507a, 0xb4532b, 0x86ab95][(i + (s > 0 ? 1 : 0)) % 3])
  }
  vessel(b, -0.42, 0.9, -0.12, 0.13, 0.17, 'bowl', 0x2f5170, 0x7a4a34, 18, 0xd8381a)
  b.lathe(-0.42, 1.02, -0.12, [[0, 0.11], [0.03, 0.08], [0.06, 0.02]], (i) => tint(0xd8381a, 0.85 + 0.3 * vary(i)), SOIL, 14)
  vessel(b, 0.42, 0.9, -0.12, 0.13, 0.22, 'storage', 0xc98a2c, 0x7a4a34, 18, 0xe89a1e)
  // Chillies dry on the two posts, honeycomb frames under the table.
  for (const s of sides) {
    b.lathe(s * 0.94, 0, 0.2, [[0, 0.05], [0.04, 0.04], [1.9, 0.034], [1.95, 0.05], [2.0, 0.012]], dark, WOOD, 9)
    b.pipe([V(s * 0.94, 1.86, 0.2), V(s * 1.12, 1.83, 0.18)], 0.018, dark, WOOD, 6)
    b.pipe([V(s * 1.1, 1.83, 0.18), V(s * 1.1, 1.05, 0.18)], 0.01, straw, CLOTH, 5)
    for (let i = 0; i < 15; i++) chilli(b, s * 1.1 + 0.05 * cos(i * 2.4), 1.78 - 0.045 * i, 0.18 + 0.05 * sin(i * 2.4), 0.13, 0.4 * cos(i * 2.4), i % 4 ? 0xd32414 : 0xe8591a)
  }
  for (let i = 0; i < 4; i++) vessel(b, -0.45 + 0.3 * i, 0.235, 0, 0.12, 0.24, ['moon', 'storage', 'vase', 'moon'][i], [0xb4532b, 0x3a6a78, 0xe8dcc2, 0x7a7f3a][i])
}
function bowl(b, r = 0.17, c = lacquer) {
  hoop(b, [[0, 0.5], [0.05, 0.48], [0.1, 0.56], [0.34, 0.86], [0.62, 0.98], [0.66, 1], [0.68, 0.98], [0.6, 0.92], [0.34, 0.8], [0.14, 0.4], [0.13, 0.05]].map(([h, k]) => [h * r, k * r]), (_, j) => (j > 5 ? 0x2a1512 : j === 4 ? 0xe9b04e : c), SKIN, 28)
}
export function scoop(b, kind) {
  // Pours at the origin when tipped. The handle rises towards +X.
  if (kind === 'miel') {
    for (let i = 0; i < 6; i++) b.ball(0, 0.02 * i, 0, 0.034 - 0.003 * Math.abs(i - 2.5), 0.009, 0.034 - 0.003 * Math.abs(i - 2.5), 0xe8a62c, SKIN, 10)
    b.pipe([V(0, 0.1, 0), V(0.05, 0.24, 0), V(0.1, 0.36, 0)], 0.011, 0xb0753a, WOOD, 7)
    return
  }
  b.lathe(0, 0, 0, [[0, 0.03], [0.01, 0.05], [0.04, 0.058], [0.04, 0.05], [0.02, 0.04]], (_, j) => (j > 3 ? 0xd8381a : 0xb0753a), WOOD, 14)
  b.pipe([V(0.05, 0.03, 0), V(0.16, 0.08, 0), V(0.26, 0.1, 0)], [0.012, 0.011, 0.014], 0xb0753a, WOOD, 7)
}

const iceBlock = (b, x, y, z, s, r) => b.place(x, y, z, r, () => {
  b.box(0, 0, 0, s, s * 0.8, s * 0.9, 0xbfe2ee, s * 0.12, GLAZE)
  b.box(0.02 * s, 0.05 * s, 0, s * 0.94, s * 0.74, s * 0.8, 0xeaf8fd, s * 0.14, SKIN)
})
export function ice(b) {
  tub(b, 0, 0, 0, 0.62, 0.6, 0xb98345, 0x9fcbd8, 26)
  for (let i = 0; i < 7; i++) iceBlock(b, 0.33 * sin(i * 2.4) * (i ? 1 : 0), 0.56 + 0.03 * vary(i), 0.33 * cos(i * 2.4) * (i ? 1 : 0), 0.24, [0.3 * sin(i), i, 0.2 * cos(i)])
  // The banner of the ice seller, on the side of the player's right hand.
  b.pipe([V(0.92, 0, 0.1), V(0.92, 2.5, 0.1)], [0.026, 0.02], 0xb9a655, SKIN, 7)
  b.pipe([V(0.9, 2.42, 0.1), V(1.36, 2.42, 0.1)], 0.014, 0xb9a655, SKIN, 6)
  b.box(1.14, 1.95, 0.1, 0.42, 0.9, 0.012, 0xf3f6f2, 0, CLOTH)
  for (let i = 0; i < 6; i++) b.box(1.14 - 0.175 + 0.07 * i, 1.53, 0.1, 0.066, 0.1, 0.014, i % 2 ? 0x3f8fb8 : 0x8fcbe0, 0, CLOTH)
  for (const s of sides) b.place(1.14, 2.02, 0.1, [0, s > 0 ? 0 : PI, 0], () => mark(b, 'glace', 0, 0, 0.01, 0.34, 0x2f7fa8))
}
export const chips = (b) => {
  for (let i = 0; i < 5; i++) iceBlock(b, 0.09 * sin(i * 2.4), 0.02, 0.09 * cos(i * 2.4), 0.07, [i, i * 2, 0])
}
export function mallet(b) {
  b.place(0, 0.05, 0, [0, 0, 0], () => b.lathe(0, -0.05, 0, [[0, 0.055], [0.012, 0.064], [0.1, 0.064], [0.112, 0.055]], 0x8b4a26, WOOD, 14))
  b.pipe([V(0.05, 0.05, 0), V(0.42, 0.08, 0)], [0.018, 0.022], 0xc9904e, WOOD, 8)
  flatRing(b, 0.02, 0.066, 0.006, brass, GOLD, 16, 5)
}

export function pass(b) {
  const { table } = craft(b)
  table(0, 0, 2.15, 0.86, 0.93, 0xc67c40, dark)
  // A runner across the middle, under the plate being dressed.
  b.box(0, 0.934, 0, 0.62, 0.006, 0.87, 0x1f4a63, 0.002, CLOTH)
  for (const s of sides) {
    b.box(s * 0.285, 0.938, 0, 0.016, 0.003, 0.87, 0xe2a04c, 0, CLOTH)
    b.box(0, 0.8, s * 0.436, 0.62, 0.27, 0.008, 0x1f4a63, 0, CLOTH)
    b.place(0, 0.8, s * 0.442, [0, s > 0 ? 0 : PI, 0], () => mark(b, 'bol', 0, -0.01, 0.002, 0.2, linen))
  }
  for (let i = 0; i < 7; i++) b.lathe(-0.86, 0.93 + 0.026 * i, 0.1, [[0, 0.1], [0.008, 0.13], [0.026, 0.185], [0.03, 0.185], [0.012, 0.12]], (_, j) => (j === 2 || j === 3 ? 0x285384 : linen), GLAZE, 20)
  for (let i = 0; i < 4; i++) {
    const x = 0.56 + 0.24 * (i % 2), z = -0.14 + 0.27 * Math.floor(i / 2)
    vessel(b, x, 0.93, z, 0.1, 0.09, 'bowl', [0x86ab95, 0xb4532b, 0xe8dcc2, 0x24507a][i], 0x7a4a34, 18)
    b.place(x, 1.01, z, i, () => {
      if (i === 0) for (let k = 0; k < 7; k++) b.place(0.045 * sin(k * 2.4), 0.005 * (k % 3), 0.045 * cos(k * 2.4), [0.5, k, 0.2], () => scallion(b, 0.02))
      else if (i === 1) for (let k = 0; k < 6; k++) chilli(b, 0.03 * sin(k * 2.4), 0.02, 0.03 * cos(k * 2.4), 0.07, 0.8)
      else if (i === 2) for (let k = 0; k < 5; k++) b.ball(0.035 * sin(k * 2.4), 0.005, 0.035 * cos(k * 2.4), 0.024, 0.02, 0.024, 0xf5a13a, SKIN, 8)
      else for (let k = 0; k < 4; k++) b.place(0.01 * k, 0.004 * k, 0, k * 0.8, () => noriSheet(b, 0.09, 0.05))
    })
  }
  for (const s of sides) {
    b.lathe(s * 1.17, 0, -0.1, [[0, 0.07], [0.05, 0.055], [0.1, 0.036], [2.1, 0.03], [2.14, 0.05], [2.2, 0.012]], lacquer, WOOD, 10)
    b.pipe([V(s * 1.17, 2.0, -0.1), V(s * 1.4, 2.04, -0.1), V(s * 1.48, 1.98, -0.1)], [0.02, 0.018, 0.014], lacquer, WOOD, 7)
    b.place(s * 1.47, 1.6, -0.1, 0, () => paperLamp(b, 0xffa53c, dark, lacquer, 14))
  }
}

// A sake cask wrapped in straw, with a round top: guests eat standing.
export function cask(b, { lamp = true, sign = 'fut' } = {}) {
  b.lathe(0, 0, 0, [[0, 0.33], [0.05, 0.37], [0.3, 0.41], [0.55, 0.415], [0.8, 0.385], [0.88, 0.35], [0.94, 0.33]], (i, j) => tint(straw, (i % 2 ? 0.9 : 1.08) - (j === 0 || j === 6 ? 0.14 : 0)), CLOTH, 30)
  for (const y of [0.1, 0.2, 0.68, 0.78]) flatRing(b, y, 0.4 - (y < 0.15 || y > 0.7 ? 0.012 : 0), 0.017, 0xb88237, CLOTH, 26, 5)
  b.pipe(array(25, (i) => V(0.423 * sin((i * TAU) / 24), 0.44 + 0.14 * (i % 2 ? 1 : -1), 0.423 * cos((i * TAU) / 24))), 0.012, 0xa8752e, CLOTH, 5)
  for (const t of [0, PI]) b.place(0, 0.44, 0, [0, t, 0], () => {
    b.skin([0.16, -0.16].map((y) => array(7, (i) => V(0.43 * sin((i - 3) * 0.13), y, 0.43 * cos((i - 3) * 0.13)))), 0xf8ecd0, CLOTH, true, false)
    mark(b, sign, 0, 0, 0.44, 0.2)
  })
  b.lathe(0, 0.95, 0, [[0, 0.5], [0.012, 0.56], [0.045, 0.565], [0.055, 0.55], [0.055, 0.5], [0.055, 0.03]], (i, j) => (j > 3 ? tint(0xc98546, 0.92 + 0.12 * vary(i >> 1, 2)) : 0x7a3e22), WOOD, 30)
  if (!lamp) return
  b.place(0.36, 1.005, -0.2, 0, () => {
    b.lathe(0, 0, 0, [[0, 0.07], [0.02, 0.075], [0.025, 0.05]], dark, WOOD, 10)
    b.lathe(0, 0.025, 0, [[0, 0.05], [0.03, 0.062], [0.09, 0.062], [0.125, 0.045]], 0xffb653, LIGHT, 10)
    b.lathe(0, 0.15, 0, [[0, 0.05], [0.012, 0.052], [0.02, 0.02]], dark, WOOD, 10)
  })
}
export const casktop = 1.005

// What the guest laid on the table. Seen from the player's side.
export const objects = {
  bouillon(b) {
    b.place(0, 0.02, 0.04, [0, 0.35, 0], () => {
      b.lathe(-0.17, 0.01, 0, [[-0.02, 0.03, 0.02], [-0.008, 0.095, 0.075], [0.018, 0.115, 0.09], [0.018, 0.1, 0.076], [0, 0.05, 0.04]], (_, j) => (j > 2 ? 0x8c3a22 : 0xc5522c), SKIN, 18)
      b.pipe([V(-0.07, 0.02, 0), V(0.05, 0.03, 0), V(0.32, 0.02, 0)], [0.024, 0.018, 0.028], 0xc5522c, SKIN, 9)
    })
  },
  vapeur(b) {
    b.lathe(0, 0, 0, [[0, 0.07], [0.012, 0.075], [0.17, 0.085], [0.17, 0.079], [0.13, 0.077]], (_, j) => (j === 4 ? 0x9fd4dc : 0xcdeaf0), GLAZE, 18)
    // Two rows of teeth, grinning over the rim.
    for (const s of sides) b.place(0, 0.195 + s * 0.024, 0, [s > 0 ? 0 : PI, 0, 0], () => {
      b.pipe(array(9, (i) => V(0.062 * sin((i / 4 - 1) * 1.3), 0.012, s * 0.062 * cos((i / 4 - 1) * 1.3))), 0.016, 0xe2788a, SKIN, 7)
      for (let i = 0; i < 8; i++) {
        const a = (i / 3.5 - 1) * 1.24
        b.box(0.066 * sin(a), -0.01, s * 0.066 * cos(a), 0.0165, 0.028, 0.014, 0xfffaf0, 0.004, SKIN)
      }
    })
  },
  cru(b) {
    b.box(0, 0.012, 0.02, 0.06, 0.022, 0.05, 0x3a6a78, 0.006, GLAZE)
    for (const s of sides) {
      b.pipe([V(-0.2, 0.012, 0.02 + s * 0.022), V(-0.02, 0.03, 0.02 + s * 0.012)], [0.012, 0.01], lacquer, WOOD, 6)
      b.pipe([V(0.07, 0.012, 0.04 + s * 0.06), V(0.2, 0.012, 0.07 + s * 0.1)], [0.01, 0.007], lacquer, WOOD, 6)
      b.pipe([V(-0.022, 0.03, 0.02 + s * 0.012), V(-0.008, 0.032, 0.02 + s * 0.012)], [0.012, 0.004], 0xf0c98c, WOOD, 5)
    }
    for (let i = 0; i < 7; i++) b.box(0.02 + 0.05 * sin(i * 2.4), 0.004, 0.09 * cos(i * 2.4), 0.018, 0.004, 0.006, 0xe9b987, 0, WOOD)
  },
  nature(b) {
    b.place(0, 0.19, 0, [PI, 0, 0], () => vessel(b, 0, 0, 0, 0.1, 0.19, 'storage', 0x24507a, 0x7a4a34, 18))
    b.lathe(0, 0, 0, [[0, 0.12], [0.004, 0.1], [0.006, 0.02]], 0xb4532b, SOIL, 14)
  },
  piquant(b) {
    b.pipe(array(17, (i) => V(0.17 * sin((i * TAU) / 16), 0.02, 0.12 * cos((i * TAU) / 16))), 0.007, straw, CLOTH, 5)
    for (let i = 0; i < 11; i++) {
      const a = (i * TAU) / 11
      b.place(0.17 * sin(a), 0.03, 0.12 * cos(a), [PI / 2, 0, -a], () => chilli(b, 0, 0, 0, 0.13, 0.3, i % 3 ? 0xd32414 : 0xe8591a))
    }
  },
  miel(b) {
    vessel(b, 0, 0, 0, 0.11, 0.17, 'storage', 0xd9a03a, 0x7a4a34, 18, 0xe89a1e)
    b.pipe([V(0.07, 0.15, 0.05), V(0.105, 0.1, 0.07), V(0.11, 0.02, 0.09), V(0.15, 0.006, 0.12)], [0.014, 0.012, 0.012, 0.03], 0xf0a828, SKIN, 7)
    b.place(-0.02, 0.17, 0, [0, 0, 0.35], () => scoop(b, 'miel'))
  },
  glace(b) {
    // A folded menu turned into a fan.
    b.place(0, 0.17, 0.02, [-0.5, 0, 0], () => {
      b.skin([0.05, 0.27].map((r) => array(15, (i) => V(r * sin((i / 7 - 1) * 1.05), r * cos((i / 7 - 1) * 1.05) - 0.17, i % 2 ? 0.012 : -0.004))), (i, j) => (j ? (i % 2 ? 0xe9f3f0 : 0x4d9fc4) : 0xf5e7c5), CLOTH, false, false)
      for (const s of sides) b.pipe([V(0, -0.17, 0), V(s * 0.24, -0.03, 0)], 0.009, dark, WOOD, 5)
    })
  },
}
export function reserved(b) {
  b.box(0, 0.09, 0, 0.3, 0.15, 0.02, 0x7a3e22, 0.006, WOOD)
  b.box(0, 0.09, 0.011, 0.26, 0.11, 0.004, 0xf8ecd0, 0, CLOTH)
  for (const s of sides) b.pipe([V(s * 0.1, 0.02, 0), V(s * 0.12, 0, -0.07)], 0.009, dark, WOOD, 5)
  for (let i = 0; i < 3; i++) b.pipe([V(-0.09 + 0.09 * i, 0.12, 0.015), V(-0.06 + 0.09 * i, 0.09, 0.015), V(-0.09 + 0.09 * i, 0.06, 0.015)], 0.007, 0x2b1a17, CLOTH, 4)
}

// ------------------------------------------------------------------- the dishes
const toppings = {
  poisson: (b) => fish(b, 0.17, 0.03, [0xcf4a3a, 0xe88a70, 0xf7d8c4], 8),
  oeuf: (b) => b.place(0, 0, 0, [0, 0.6, 0], () => softEgg(b, 16), 0.6),
  champignon(b) {
    for (let i = 0; i < 3; i++) b.lathe(0.04 * sin(i * 2.1), 0, 0.04 * cos(i * 2.1), [[0, 0.01], [0.022, 0.012], [0.022, 0.034], [0.036, 0.026], [0.044, 0.004]], (_, j) => (j > 1 ? 0xa8643a : 0xf3e2c4), SKIN, 12)
  },
  nouilles: (b) => noodles(b, { long: 0.075, lift: 0.014, r: 0.004, count: 8, points: 9, sides: 4 }),
  legumes(b) {
    for (let i = 0; i < 5; i++) b.place(0.045 * sin(i * 2.4), 0.004 * i, 0.045 * cos(i * 2.4), [0.3 * sin(i), i, 0], () => b.lathe(0, 0, 0, [[0, 0.03], [0.008, 0.032], [0.016, 0.03]], i % 2 ? 0xf08a2c : 0xfbf6ea, SKIN, 12))
  },
}
// Garnish pieces, one per mark, in the order of the marks.
export const garnish = (b, i, shape) => {
  if (shape === 'vide') return void b.ball(0, 0.008, 0, 0.012, 0.008, 0.007, 0xfffdf2, SKIN, 8)
  if (shape === 'sourire' && i === 2) return void b.pipe(array(9, (k) => V(0.06 * sin((k / 4 - 1) * 1.2), 0.012, 0.05 - 0.045 * cos((k / 4 - 1) * 1.2) + 0.02)), [0.004, 0.009, 0.011, 0.012, 0.012, 0.012, 0.011, 0.009, 0.004], 0xd32414, SKIN, 7)
  if (shape === 'sourire') return void b.ball(0, 0.012, 0, 0.022, 0.016, 0.022, 0x211a1e, SKIN, 10)
  if (i % 3 === 0) return void b.place(0, 0.008, 0, 0.4, () => scallion(b, 0.028))
  if (i % 3 === 1) return void b.ball(0, 0.016, 0, 0.026, 0.022, 0.026, 0xf5a13a, SKIN, 10)
  b.place(0, 0.01, 0, 0.5, () => shoot(b, 0.075))
}
// A tray for the head: folded cloth, lacquered board. The dish stands at 0.075.
export function tray(b) {
  b.lathe(0, 0, 0, [[0, 0.1], [0.012, 0.125], [0.035, 0.125], [0.047, 0.1]], (i) => (i % 2 ? 0xf4e6c8 : 0xc8452f), CLOTH, 20)
  b.lathe(0, 0.045, 0, [[0, 0.25], [0.008, 0.29], [0.03, 0.305], [0.034, 0.3], [0.018, 0.27], [0.018, 0.02]], (_, j) => (j > 3 ? 0x7d1f18 : j === 2 || j === 3 ? 0xe9b04e : lacquer), SKIN, 28)
}
export const plate = { r: 0.24, y: 0.03 }
export const dishHeight = { bouillon: 0.12, vapeur: 0.135, cru: 0.045, rien: 0.02 }
const flatPlate = (b, r) => b.lathe(0, 0, 0, [[0, 0.5], [0.03, 0.56], [0.05, 0.8], [0.11, 1], [0.12, 1], [0.12, 0.97], [0.07, 0.8], [0.06, 0.55], [0.055, 0.02]].map(([h, k]) => [h * r, k * r]), (_, j) => (j > 2 && j < 6 ? 0x285384 : linen), GLAZE, 32)
export function meal(b, { base, touch, food }, full = 3) {
  const r = plate.r, k = full / 3
  if (base === 'rien' || base === 'cru') flatPlate(b, r)
  if (base === 'bouillon') {
    bowl(b, 0.2)
    b.place(0, 0.07 + 0.045 * k, 0, 0, () => broth(b, 0.165 + 0.017 * k, touch === 'glace' ? 0x4f93a8 : 0xb9641f, touch === 'glace' ? 0x9fd2da : 0xe8a444, 28))
    b.place(0, 0.085 + 0.045 * k, 0, 0, () => toppings[food]?.(b))
  }
  if (base === 'vapeur') {
    b.place(0, 0, 0, 0, () => weave(b, 0, 0.07, 0.21))
    disc(b, 0.05, 0.185, 0xe7c07a, WOOD)
    for (let i = 0; i < full; i++) bun(b, 0.095 * sin(i * 2.1), 0.055, 0.095 * cos(i * 2.1), 0.082)
  }
  if (base === 'cru') {
    for (let i = 0; i < full * 4; i++) {
      const a = i * 2.399, q = 0.035 + 0.026 * Math.sqrt(i) * 1.7
      b.place(q * sin(a), 0.022 + 0.01 * ((12 - i) / 6), q * cos(a), [0.35 * sin(a), a, 0.3], () => b.lathe(0, 0, 0, [[0, 0.036], [0.006, 0.039], [0.011, 0.036]], i % 3 ? 0xfbf6ea : 0xd9486a, SKIN, 12))
    }
    b.place(0, 0.05, 0, 0, () => toppings[food]?.(b))
  }
  const h = dishHeight[base]
  if (touch === 'piquant') for (let i = 0; i < 3; i++) b.place(0.03 * sin(i * 2.1), h + 0.02, 0.03 * cos(i * 2.1), [0.9, i * 2.1, 0], () => chilli(b, 0, 0.05, 0, 0.11, 0.3))
  if (touch === 'miel') b.pipe(array(26, (i) => V((0.03 + 0.0035 * i) * sin(i * 0.8), h + 0.012 + 0.012 * sin(i), (0.03 + 0.0035 * i) * cos(i * 0.8))), 0.0075, 0xf0a21e, SKIN, 6)
  if (touch === 'glace') for (let i = 0; i < 4; i++) iceBlock(b, 0.1 * sin(i * 1.57 + 0.4), h + 0.012, 0.1 * cos(i * 1.57 + 0.4), 0.06, [0.3, i, 0.2])
}

// --------------------------------------------------------------- around the room
export function banner(b, sign, cloth) {
  b.lathe(0, 0, 0, [[0, 0.16], [0.08, 0.15], [0.14, 0.05]], stone, STONE, 12)
  b.pipe([V(0, 0.08, 0), V(0, 3.3, 0)], [0.034, 0.024], 0xb9a655, SKIN, 7)
  b.pipe([V(-0.03, 3.2, 0), V(0.66, 3.2, 0)], 0.016, 0xb9a655, SKIN, 6)
  b.skin(array(7, (j) => array(6, (i) => V(0.05 + 0.115 * i, 3.16 - 0.36 * j, 0.03 * sin(i * 1.3 + j * 0.9) * (j / 6)))), (i, j) => (j === 0 || j === 6 ? linen : cloth), CLOTH, true, false)
  for (const s of sides) b.place(0.34, 2.35, 0, [0, s > 0 ? 0 : PI, 0], () => {
    mark(b, sign, 0, 0, 0.045, 0.5, linen)
    for (const y of [0.42, -0.42, -1.15]) b.pipe([V(-0.22, y, 0.04), V(0.22, y, 0.04)], 0.014, linen, CLOTH, 5)
  })
}
export const pole = (b, p) => {
  b.lathe(p.x, p.y, p.z, [[0, 0.13], [0.1, 0.12], [0.14, 0.06], [3.2, 0.042], [3.24, 0.07], [3.3, 0.06], [3.42, 0.01]], (_, j) => (j < 3 ? stone : j > 3 ? brass : lacquer), WOOD, 10)
}
// A rope of paper lamps between the heads of two poles.
export function rope(b, p, q, lamps, shades = [0xffa53c, 0xff7a34, 0xffd07a]) {
  const at = (t) => p.clone().lerp(q, t).add(V(0, 3.22 - 0.62 * 4 * t * (1 - t) * Math.min(1, p.distanceTo(q) / 7), 0))
  b.pipe(array(13, (i) => at(i / 12)), 0.012, 0x33241f, CLOTH, 4)
  for (let i = 1; i <= lamps; i++) {
    const c = at(i / (lamps + 1))
    b.place(c.x, c.y - 0.42, c.z, i, () => paperLamp(b, shades[i % shades.length], dark, lacquer, 12), 0.86)
  }
}
export const crate = (b) => {
  for (let i = 0; i < 4; i++) for (const s of sides) {
    b.box(0, 0.07 + 0.125 * i, s * 0.25, 0.62, 0.105, 0.03, tint(cedar, 0.8 + 0.25 * vary(i, s + 2)), 0.006, WOOD)
    b.box(s * 0.3, 0.07 + 0.125 * i, 0, 0.03, 0.105, 0.48, tint(cedar, 0.74 + 0.25 * vary(i, s + 5)), 0.006, WOOD)
  }
  for (const s of sides) for (const e of sides) b.box(s * 0.27, 0.26, e * 0.22, 0.045, 0.52, 0.045, dark, 0, WOOD)
  for (let i = 0; i < 5; i++) b.box(0, 0.53, -0.2 + 0.1 * i, 0.64, 0.025, 0.092, tint(cedar, 0.9 + 0.2 * vary(i, 9)), 0.004, WOOD)
}
// Lamp on a stick, for the dancers.
export const staff = (b, shade) => {
  timber(b, V(0, 0, 0), V(0, 1.35, 0), 0.03, 0.03, dark)
  timber(b, V(0, 1.33, 0), V(0, 1.4, -0.32), 0.025, 0.025, dark)
  b.place(0, 1.06, -0.32, 0, () => paperLamp(b, shade, dark, lacquer, 12), 0.7)
}
// The notebook of somebody who judges, and its pencil.
export const notebook = (b) => {
  b.box(0, 0.012, 0, 0.15, 0.022, 0.2, 0x7a1f2b, 0.004, CLOTH)
  b.box(0.004, 0.025, 0, 0.136, 0.008, 0.188, 0xfbf3df, 0.002, CLOTH)
  for (let i = 0; i < 5; i++) b.box(-0.006 - 0.006 * (i % 2), 0.03, -0.065 + 0.03 * i, 0.1 - 0.018 * (i % 3), 0.001, 0.006, 0x4b4a58, 0, CLOTH)
  b.pipe([V(0.1, 0.014, 0.08), V(0.115, 0.014, -0.06), V(0.117, 0.014, -0.08)], [0.007, 0.007, 0.001], (i, j) => (i > 0 ? 0xf3d9a4 : 0xe0a21e), WOOD, 6)
}
export const leaf = (b) => {
  for (const s of sides) b.skin([V(0, 0, -0.07), V(s * 0.034, 0.008, -0.02), V(s * 0.03, 0.006, 0.03), V(0, 0, 0.075)].map((p) => [V(0, 0, p.z), p]), (_, j) => (j ? 0xe07a2c : 0xb8461e), CLOTH, false, false)
  b.pipe([V(0, 0, 0.07), V(0, 0.006, 0.12)], [0.004, 0.003], 0x7a3e22, WOOD, 4)
}
// Arrow of folded paper, lit from inside: it hangs over the next thing to do.
export const arrow = (b) => {
  b.lathe(0, 0, 0, [[0, 0.01], [0.2, 0.17], [0.215, 0.17], [0.23, 0.07]], (i) => (i % 2 ? 0xffb347 : 0xffd98a), LIGHT, 4)
  b.lathe(0, 0.23, 0, [[0, 0.07], [0.2, 0.07], [0.21, 0.02]], 0xffc35a, LIGHT, 4)
}
