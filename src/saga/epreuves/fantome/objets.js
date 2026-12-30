import { TAU, PI, WOOD, CLOTH, METAL, GOLD, array, tint } from '../../../geo.js'
import { craft, dice } from '../../../roomCraft.js'
import { satchel, flap, closure } from '../../../squadGear.js'
import { vessel } from '../../../stallWares.js'
import { V, LIGHT } from '../ruse/scene.js'

// One object of the absent for every kind that rules know how to recognise,
// standing on y = 0. `high` is where its cord starts when it hangs on a nail.
const { sin, cos } = Math
const straw = 0xd9ad5f, cord = 0x8f3427, paper = 0xffedc9, leather = 23
const dyes = [0x376773, 0x8c3f2f, 0x4a4f86, 0x6f7f3a, 0x9a5a7a, 0xb27a34]
const at = (r, a, y) => V(r * sin(a), y, r * cos(a))

// Sole of a sandal, wider at the toes. side: 1 right foot, -1 left foot.
function sandal(b, x, z, turn, side) {
  b.place(x, 0, z, [0, turn, 0], () => {
    const edge = (k, y) => array(20, (i) => {
      const a = (i * TAU) / 20, front = -cos(a)
      return V((0.052 + 0.012 * front) * k * sin(a) + side * 0.012 * Math.max(0, front) ** 2, y, 0.15 * k * cos(a))
    })
    const top = edge(0.97, 0.034)
    b.skin([edge(0.94, 0), edge(1, 0.01), edge(1, 0.027), top], (i, j) => tint(straw, j ? 1 - 0.13 * (i % 2) : 0.6), CLOTH)
    const n = b.p.length / 3
    for (const p of top) b.add(p, V(0, 1, 0), tint(straw, 1.12), CLOTH)
    for (let i = 2; i < 20; i++) b.idx.push(n, n + i - 1, n + i)
    // The heel of one and the toe of the other are the ones that wear.
    b.ball(side * 0.006, 0.034, side > 0 ? -0.09 : 0.09, 0.03, 0.004, 0.034, tint(straw, 0.66), CLOTH, 10)
    const knot = V(side * 0.014, 0.05, -0.085)
    for (const s of [-1, 1]) b.pipe([knot, V(s * 0.036, 0.075, -0.03), V(s * 0.055, 0.03, 0.045)], [0.009, 0.013, 0.008], cord, CLOTH, 6)
    b.pipe([V(knot.x, 0.03, knot.z), knot], 0.008, cord, CLOTH, 5)
  })
}
// The ankle bone of a sheep, the oldest toy there is: waisted, two lobes a side.
function knuckle(b, x, y, z, turn, c) {
  b.place(x, y, z, turn, () => {
    b.lathe(0, 0, 0, [[-0.052, 0.012], [-0.044, 0.026], [-0.02, 0.022], [0, 0.017], [0.02, 0.022], [0.044, 0.026], [0.052, 0.012]], (_, j) => tint(c, j === 3 ? 0.78 : 1), 0, 10)
    for (const s of [-1, 1]) for (const t of [-1, 1]) b.ball(t * 0.016, s * 0.038, 0.012, 0.016, 0.018, 0.016, tint(c, 1.05), 0, 8)
  })
}

const makers = {
  pillow({ cushion }, b, c) {
    cushion(0, 0.075, 0, 0.66, 0.24, 0.42, 0xf0e4c8, { trim: c, tuft: null, n: 10 })
    for (const s of [-1, 1]) b.box(s * 0.2, 0.185, 0, 0.035, 0.012, 0.3, c, 0.004, CLOTH)
  },
  blanket({ folded }, b, c) {
    folded(0, 0, 0, 0.62, 0.075, 0.44, c)
    folded(0.01, 0.073, 0.004, 0.6, 0.075, 0.43, tint(c, 1.18))
    folded(-0.006, 0.146, 0, 0.61, 0.07, 0.43, c)
    for (const s of [-1, 1]) b.box(s * 0.2, 0.217, 0.02, 0.03, 0.006, 0.4, paper, 0, CLOTH)
  },
  sandals(_, b) {
    sandal(b, -0.09, 0, 0.12, -1)
    sandal(b, 0.1, 0.03, -0.2, 1)
  },
  lamp({ boss, slab }, b, c) {
    slab(0, 0.02, 0, 0.27, 0.04, 0.27, 0x3b231c, { r: 0.03 })
    for (let i = 0; i < 4; i++) {
      const p = at(0.155, (i + 0.5) * (TAU / 4), 0)
      b.pipe([V(p.x, 0.03, p.z), V(p.x, 0.43, p.z)], 0.011, 0x3b231c, WOOD, 5)
    }
    b.lathe(0, 0.06, 0, array(9, (j) => [j * 0.042, 0.112 - (j % 2 ? 0.004 : 0)]), (_, j) => (j % 2 ? 0xffcf85 : 0xffb45a), LIGHT, 20)
    slab(0, 0.43, 0, 0.28, 0.028, 0.28, 0x3b231c, { r: 0.03 })
    b.pipe([V(-0.1, 0.44, 0), V(-0.05, 0.53, 0), V(0.05, 0.53, 0), V(0.1, 0.44, 0)], 0.009, c, METAL, 6)
    boss(0, 0.13, 0.115, [[0.03, 0], [0.026, 0.006]], c, CLOTH, 12)
  },
  bag(_, b, c) {
    b.place(0, 0.17, 0, 0, () => {
      satchel(b, 0.42, 0.33, 0.17, 0x7d4a2d)
      flap(b, 0.43, 0.19, 0.18, 0.163, 0x99603a, leather, 0xd7a565)
      for (const s of [-1, 1]) closure(b, s * 0.11, 0.09, -0.1, 0.108, 0.03, 0x4c2a22)
      b.box(0, 0.03, 0.112, 0.11, 0.075, 0.008, c, 0.004, CLOTH)
      b.pipe(array(15, (i) => {
        const a = (i / 14) * PI
        return V(-0.205 * cos(a), 0.1 + 0.4 * sin(a), -0.02)
      }), 0.013, 0x5a3323, leather, 6)
    })
  },
  bowl(_, b, c) {
    vessel(b, 0, 0, 0, 0.17, 0.13, 'bowl', c, 0x8a5a3c, 28, 0xe8d9b4)
    const roll = dice(4.2)
    for (let i = 0; i < 34; i++) {
      const r = 0.12 * Math.sqrt(roll()), a = roll(0, TAU)
      b.ball(r * sin(a), 0.105 + 0.018 * (1 - r * 6), r * cos(a), 0.016, 0.006, 0.01, i % 3 ? 0xf3dfae : 0xb9c17a, 0, 6)
    }
  },
  cup({ jar }, b, c) {
    vessel(b, 0, 0, 0, 0.09, 0.14, 'cup', c, 0xa8744f, 26, 0xf2e6cb)
    // The chip on the rim, showing the clay.
    b.ball(0.075, 0.135, 0.045, 0.02, 0.014, 0.018, 0xa8744f, 0, 8)
    b.lathe(0, 0.118, 0, [[0, 0.001], [0.001, 0.076]], 0x8e9a45, 0, 20)
  },
  bones(_, b, c) {
    const bone = 0xf2e4c4
    knuckle(b, -0.12, 0.026, 0.04, [PI / 2, 0.4, 0], bone)
    knuckle(b, 0.02, 0.026, 0.1, [PI / 2, 2.1, 0], tint(bone, 0.93))
    knuckle(b, 0.13, 0.026, 0.0, [PI / 2, 1.1, 0], bone)
    knuckle(b, 0.0, 0.026, -0.05, [PI / 2, -0.7, 0], tint(bone, 0.96))
    knuckle(b, 0.02, 0.062, 0.03, [1.2, 0.5, 0.5], 0xd86a4a)
    // Their little purse, untied.
    b.lathe(-0.02, 0, -0.17, [[0, 0.05], [0.02, 0.085], [0.07, 0.092], [0.11, 0.06], [0.125, 0.032], [0.15, 0.05]], (i, j) => tint(c, j > 3 ? 1.2 : 0.9 + 0.1 * (i % 2)), CLOTH, 14)
    b.pipe(array(12, (i) => at(0.036, (i * TAU) / 11, 0.127).add(V(-0.02, 0, -0.17))), 0.006, paper, CLOTH, 4)
  },
  book({ volume }, _, c) {
    volume(0.01, 0, 0.01, 0.34, 0.055, 0.25, tint(c, 0.8))
    volume(-0.01, 0.055, 0, 0.32, 0.05, 0.24, c, { sewn: true })
  },
  letter({ letter }, b) {
    b.place(0, 0, 0, 0, () => letter(0, 0.002, 0, 0.12, [0.26, 0.28, 0.2, 0.24]), 1.05)
  },
  hat(_, b, c) {
    const rows = [[0, 0.32], [0.012, 0.325], [0.055, 0.25], [0.11, 0.155], [0.16, 0.075], [0.19, 0.022], [0.196, 0.004]]
    b.lathe(0, 0, 0, rows, (i, j) => tint(straw, (i + j) % 2 ? 1.06 : 0.82), CLOTH, 30)
    b.lathe(0, 0.098, 0, [[0, 0.18], [0.028, 0.139]], c, CLOTH, 30)
    b.pipe([V(0.12, 0.12, 0.08), V(0.2, 0.05, 0.16), V(0.24, 0.045, 0.24)], [0.012, 0.016, 0.004], c, CLOTH, 5)
  },
  umbrella(_, b, c) {
    b.place(0, 0, 0, [0, 0, 0.12], () => {
      b.lathe(0, 0.12, 0, [[0, 0.018], [0.03, 0.05], [0.4, 0.062], [0.7, 0.036], [0.76, 0.014]], (i, j) => tint(c, i % 2 ? 1.12 : 0.76), CLOTH, 20, (p, a) => {
        const k = 1 + 0.16 * cos(a * 10)
        p.x *= k
        p.z *= k
      })
      b.pipe([V(0, 0, 0), V(0, 0.98, 0)], 0.013, 0x4a2a1e, WOOD, 7)
      b.ball(0, 0.02, 0, 0.022, 0.03, 0.022, 0xd9a24e, METAL, 8)
      b.pipe(array(9, (i) => at(0.062, (i * TAU) / 8, 0.42)), 0.007, paper, CLOTH, 4)
    })
  },
  box({ slab, pull }, b, c) {
    slab(0, 0.085, 0, 0.36, 0.17, 0.25, 0x8d4f30, { r: 0.018 })
    slab(0, 0.19, 0, 0.385, 0.045, 0.275, tint(c, 0.9), { r: 0.024, lip: 0.016 })
    pull(0, 0.12, 0.127, 0.9)
    b.box(0, 0.1, 0, 0.368, 0.02, 0.256, 0xd3a159, 0.004, METAL)
  },
  bell(_, b, c) {
    b.lathe(0, 0, 0, [[0, 0.1], [0.012, 0.105], [0.03, 0.09], [0.1, 0.078], [0.15, 0.058], [0.17, 0.02]], (_, j) => tint(0xd9a441, j < 2 ? 1.15 : 1), GOLD, 24)
    b.ring(0, 0.195, 0, 0.022, 0.026, 0.008, 0xd9a441, GOLD, 14, 6)
    b.pipe([V(0, 0.21, 0), V(-0.05, 0.27, 0.02), V(-0.1, 0.2, 0.05), V(-0.11, 0.08, 0.06)], [0.012, 0.016, 0.014, 0.003], c, CLOTH, 6)
  },
  brush({ brushPot }) { brushPot(0, 0, 0, [0.34, 0.4, 0.3], 0.03, 1.1) },
  jar({ jar }, _, c) { jar(0, 0, 0, 0.42, c, { shape: 1, n: 26 }) },
  toy(_, b, c) {
    // A spinning top at rest against a turned wooden doll.
    b.place(0.12, 0.075, 0.03, [0, 0, 1.05], () => b.lathe(0, 0, 0, [[-0.09, 0.004], [-0.05, 0.05], [0, 0.088], [0.02, 0.08], [0.03, 0.02], [0.1, 0.012]], (_, j) => [0xd9a24e, c, paper, c, 0xb5452f, 0xd9a24e][j], WOOD, 22))
    b.lathe(-0.08, 0, 0, [[0, 0.055], [0.05, 0.066], [0.16, 0.052], [0.2, 0.04], [0.215, 0.058], [0.25, 0.076], [0.3, 0.07], [0.335, 0.03]], (_, j) => (j < 2 ? 0xb5452f : j < 4 ? c : j < 6 ? 0xf1d2a4 : 0x2c2226), WOOD, 22)
    for (const s of [-1, 1]) b.ball(-0.08 + s * 0.026, 0.262, 0.073, 0.007, 0.004, 0.004, 0x2c2226, WOOD, 6)
  },
  pole(_, b, c) {
    b.place(0, 0, 0, [0, 0, 0.09], () => {
      b.pipe([V(0, 0, 0), V(0.004, 0.45, 0), V(-0.004, 0.9, 0), V(0, 1.25, 0)], [0.02, 0.022, 0.021, 0.018], 0xa06a38, WOOD, 9)
      for (let i = 0; i < 7; i++) b.pipe(array(9, (k) => at(0.0245, (k * TAU) / 8, 0.62 + i * 0.026)), 0.012, i % 2 ? c : tint(c, 1.25), CLOTH, 5)
      b.ball(0, 1.26, 0, 0.028, 0.028, 0.028, 0xd9a24e, METAL, 10)
    })
  },
  stool({ slab, limb }, b, c) {
    slab(0, 0.33, -0.04, 0.44, 0.05, 0.25, 0xa9603a, { r: 0.05, lip: 0.016 })
    slab(0, 0.15, 0.14, 0.38, 0.036, 0.17, 0x8d4f30, { r: 0.03, lip: 0.012 })
    for (const i of [-1, 1]) {
      limb([[i * 0.2, 0, -0.15, 0.046], [i * 0.16, 0.31, -0.1, 0.056]], 0x5e3524)
      limb([[i * 0.19, 0, 0.2, 0.05], [i * 0.16, 0.31, 0.02, 0.056]], 0x5e3524)
    }
    b.pipe([V(-0.18, 0.13, -0.13), V(0.18, 0.13, -0.13)], 0.016, 0x5e3524, WOOD, 6)
    // One foot was too short: somebody made it a sock.
    b.ball(0.19, 0.022, 0.2, 0.038, 0.026, 0.038, c, CLOTH, 9)
  },
  boat(_, b, c) {
    const hull = (side, y0, y1, w0, w1, dye) => b.skin([[y0, w0], [y1, w1]].map(([y, w]) => array(9, (i) => {
      const k = i / 4 - 1
      return V(side * w * (1 - k * k), y + 0.1 * k * k, k * (0.2 + y * 0.45))
    })), dye, CLOTH, false, false)
    for (const s of [-1, 1]) {
      hull(s, 0.02, 0.15, 0.05, 0.12, tint(paper, s > 0 ? 1 : 0.88))
      hull(s, 0.15, 0.022, 0.112, 0.044, tint(paper, 0.74))
    }
    b.lathe(0, 0.05, 0, [[0, 0.03], [0.1, 0.075], [0.27, 0.003]], (i) => tint(paper, i % 2 ? 0.95 : 1.06), CLOTH, 4, (p) => { p.x *= 0.5; p.z *= 1.5 }, false)
    b.pipe([V(0, 0.31, 0), V(0, 0.41, 0)], 0.005, 0x5e3524, WOOD, 5)
    b.box(0, 0.385, 0.045, 0.004, 0.05, 0.085, c, 0, CLOTH)
  },
  yarn(_, b, c) {
    b.ball(0, 0.12, 0, 0.115, 0.115, 0.115, tint(c, 0.7), CLOTH, 14)
    for (let i = 0; i < 15; i++) {
      const turn = V(sin(i * 1.7), 0.7 * cos(i * 2.3), cos(i * 1.1)).normalize(), u = turn.clone().cross(V(0.3, 1, 0.2)).normalize(), v = u.clone().cross(turn), off = 0.05 * sin(i * 2.9)
      b.pipe(array(15, (k) => V(0, 0.12, 0).addScaledVector(turn, off).addScaledVector(u, 0.112 * sin((k * TAU) / 14)).addScaledVector(v, 0.112 * cos((k * TAU) / 14))), 0.009, tint(c, i % 2 ? 1.16 : 0.95), CLOTH, 5)
    }
    b.pipe([V(0.1, 0.05, 0.05), V(0.17, 0.012, 0.1), V(0.14, 0.01, 0.2), V(0.24, 0.01, 0.22), V(0.3, 0.01, 0.15)], 0.009, c, CLOTH, 5)
    for (const s of [-1, 1]) b.place(0, 0.14, 0, [0.5, s * 0.7, s * 0.3], () => {
      b.pipe([V(0, 0, -0.2), V(0, 0, 0.2)], [0.004, 0.009], 0xc48a4a, WOOD, 6)
      b.ball(0, 0, 0.205, 0.016, 0.016, 0.016, 0x8f3427, WOOD, 8)
    })
  },
  comb(_, b, c) {
    // Teeth up, the way it was left.
    b.pipe(array(9, (i) => V(0.15 * (i / 4 - 1), 0.03 + 0.03 * (i / 4 - 1) ** 2, 0)), [0.012, 0.022, 0.026, 0.028, 0.028, 0.028, 0.026, 0.022, 0.012], 0xb06a34, WOOD, 8)
    for (let i = 0; i < 15; i++) {
      const x = 0.132 * (i / 7 - 1), y = 0.04 + 0.035 * (i / 7 - 1) ** 2
      b.pipe([V(x, y, 0), V(x * 1.06, i === 9 ? 0.09 : 0.16, 0)], [0.007, 0.0035], 0xd29a55, WOOD, 5)
    }
    for (const s of [-1, 0, 1]) b.ball(s * 0.07, 0.036 + 0.01 * s * s, 0.028, 0.014, 0.014, 0.006, c, WOOD, 8)
  },
  mirror(_, b, c) {
    // Half of a round mirror, on its broken side, against a small easel.
    const edge = array(13, (i) => at(0.2, PI * (i / 12 - 0.5), 0)).map((p) => V(p.x, 0.045 + p.z, 0)), crack = [0.13, 0.05, -0.03, -0.12].map((x, i) => V(x, i % 2 ? 0.018 : 0.05, 0))
    b.place(0, 0.02, 0, [-0.2, 0, 0.05], () => {
      for (const s of [1, -1]) {
        const n = b.p.length / 3, line = [...edge, ...crack.map((p) => p.clone())]
        for (const [i, p] of line.entries()) b.add(p.clone().setZ(s * 0.012), V(0, 0, s), s > 0 ? tint(0xbfd8dc, 0.8 + 0.4 * ((i * 5) % 7) / 7) : 0x5e3524, s > 0 ? METAL : WOOD)
        for (let i = 2; i < line.length; i++) s > 0 ? b.idx.push(n, n + i, n + i - 1) : b.idx.push(n, n + i - 1, n + i)
      }
      b.pipe(edge, 0.02, c, WOOD, 8)
      b.pipe([V(-0.06, 0.2, 0.016), V(0.02, 0.12, 0.016), V(0.07, 0.15, 0.016)], 0.003, 0xf4fbff, METAL, 4)
    })
    for (const s of [-1, 1]) b.pipe([V(s * 0.12, 0.012, 0.03), V(s * 0.1, 0.02, -0.02), V(s * 0.05, 0.19, -0.075)], 0.012, 0x5e3524, WOOD, 6)
  },
  plant({ blade }, b, c) {
    b.lathe(0, 0, 0, [[0, 0.09], [0.02, 0.1], [0.13, 0.13], [0.135, 0.143], [0.17, 0.145], [0.17, 0.125], [0.15, 0.12], [0.148, 0.001]], (_, j) => (j > 5 ? 0x3d2a20 : j > 2 ? tint(0xb5673f, 1.15) : j === 2 ? c : 0xb5673f), 0, 22)
    const roll = dice(6.3)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, r = 0.075 * Math.sqrt(i / 9), foot = at(r, a, 0.15), tip = at(r * 2.1, a, 0.27 + roll(0, 0.13))
      b.pipe([foot, tip], [0.009, 0.005], 0x5c7d3a, 0, 5)
      for (let k = 0; k < 6; k++) blade(foot.clone().lerp(tip, k < 4 ? 0.62 + 0.38 * (k > 1) : 1), a + k * 1.57 + (k > 1 ? 0.8 : 0), roll(0.075, 0.11), roll(0.05, 0.065), k < 4 ? 0.35 : 1.1, 1.1, [0x4f8a3c, 0x6da347, 0x3f7534][(i + k) % 3])
    }
  },
  peg(_, b, c) {
    b.place(0, 0.032, 0, [0, 0.5, 0], () => {
      for (const s of [-1, 1]) b.place(s * 0.024, 0, 0, [0, s * 0.09, 0], () => {
        b.box(0, 0, -0.02, 0.026, 0.05, 0.32, 0xc98f52, 0.008, WOOD)
        b.box(s * -0.012, 0, -0.14, 0.012, 0.05, 0.05, 0xa9703a, 0.004, WOOD)
      })
      for (const z of [-0.012, 0, 0.012]) b.ring(0, 0, z - 0.01, 0.036, 0.036, 0.005, 0x8b8f98, METAL, 16, 5)
      b.pipe(array(9, (i) => V(0.042 * cos((i * TAU) / 8), 0.032 * sin((i * TAU) / 8), 0.08)), 0.008, c, CLOTH, 5)
    })
  },
  sash(_, b, c) {
    // Rolled tight, with the end that always comes undone.
    b.place(-0.06, 0.09, 0, [PI / 2, 0, 0], () => {
      for (let i = 0; i < 5; i++) b.lathe(0, 0, 0, [[-0.05, 0.088 - i * 0.017], [0.05 + 0.004 * i, 0.088 - i * 0.017]], tint(c, i % 2 ? 0.82 : 1.1), CLOTH, 20)
    })
    b.skin([0, 1, 2, 3, 4, 5].map((j) => [-1, 1].map((s) => V(-0.06 + 0.075 * j, 0.008 + 0.012 * sin(j * 1.9) ** 2, 0.05 * s + 0.018 * sin(j * 1.2)))), (i, j) => tint(c, j % 2 ? 1.12 : 0.96), CLOTH, true, false)
    b.box(0.29, 0.016, 0.0, 0.02, 0.012, 0.1, paper, 0, CLOTH)
  },
  bundle(_, b, c) {
    b.ball(0, 0.125, 0, 0.2, 0.135, 0.18, (i, j) => tint(c, 0.86 + 0.16 * ((i + 2 * j) % 3) / 2), CLOTH, 22, (p, a) => {
      p.y = Math.max(p.y, -0.125) + 0.012 * sin(a * 6) * (p.y > 0 ? 1 : 0)
    })
    // Four corners of cloth, tied two by two.
    for (const [a, l] of [[0.7, 0.16], [3.9, 0.17], [2.3, 0.12], [5.5, 0.12]])
      b.pipe([V(0, 0.255, 0), at(0.06, a, 0.31), at(l, a, 0.28), at(l * 1.15, a, 0.2)], [0.03, 0.045, 0.034, 0.004], tint(c, 1.2), CLOTH, 7)
    b.ball(0, 0.265, 0, 0.042, 0.034, 0.042, tint(c, 1.32), CLOTH, 12)
    for (let i = 0; i < 9; i++) b.ball(...at(0.186, i * 0.7, 0.13).toArray(), 0.018, 0.018, 0.008, paper, CLOTH, 6)
  },
}
export const high = { boat: 0.4, mirror: 0.22, sash: 0.18, comb: 0.05, peg: 0.06, yarn: 0.24, bag: 0.66, hat: 0.2, bell: 0.22, umbrella: 1, pole: 1.26, lamp: 0.53 }

// Draws one object. i varies the dye between objects of the same list.
export function object(b, kind, i, size = 1.3) {
  b.place(0, 0, 0, 0, () => makers[kind](craft(b), b, dyes[i % dyes.length]), size)
}
// Its cord, when it hangs from y = 0 downwards.
export function hung(b, kind, i, size = 1.3) {
  const h = (high[kind] ?? 0.36) * size, tie = kind === 'bag' ? 0 : 0.14
  b.place(0, -h - tie, 0.09, 0, () => object(b, kind, i, size))
  if (tie) b.pipe([V(0, 0.01, 0.02), V(0.014, -0.05, 0.06), V(0, -tie, 0.09)], 0.008, cord, CLOTH, 5)
  return h + tie
}
