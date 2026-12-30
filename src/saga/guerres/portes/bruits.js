import { Group } from 'three'
import { Batch, CLOTH, GOLD, LIGHT, METAL, STONE, TAU, V, WOOD, array, cos, sin, tint } from '../../../geo.js'

// What makes a noise once everybody has sat down: a disc of glass, a bell, a helmet
// with a pebble in it, a fire. All of them are looked at from very near.
const wave = (i) => 0.5 + 0.5 * sin(i * 12.9898 + 4.1)
const pose = (t, b, x, z, yaw = 0, y = null) => {
  const g = new Group()
  if (t.vu) b.mesh(g, t.ctx.game.celMat), t.ctx.root.add(g)
  g.position.set(x, y ?? t.sol(x, z), z)
  g.rotation.y = yaw
  t.props.add({ update() {}, clear() { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) } })
  return g
}
// A signal disc of the glassmakers, hung from a stick by two rings that are too big.
export function verre(t, x, z, yaw) {
  const b = new Batch(), d = new Batch()
  if (t.vu) {
    for (const s of [-1, 1]) b.pipe([V(s * 0.3, 0, 0.1 * s), V(s * 0.27, 0.42, 0.04 * s), V(s * 0.24, 0.86, 0)], [0.022, 0.019, 0.016], tint(0x7d5a35, 0.9 + 0.1 * s), WOOD, 8)
    b.pipe([V(-0.31, 0.83, 0), V(0, 0.845, 0.004), V(0.31, 0.83, 0)], 0.017, 0x7d5a35, WOOD, 8)
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) b.place(s * 0.25, 0.8 + 0.016 * k, 0, [Math.PI / 2 + 0.2 * (k - 1.5), 0, 0], () => b.ring(0, 0, 0, 0.026, 0.026, 0.006, 0xc9b48a, CLOTH, 12, 5))
    for (const s of [-1, 1]) d.place(s * 0.09, -0.02, 0, [0, Math.PI / 2, 0], () => d.ring(0, 0, 0, 0.034, 0.034, 0.0045, 0xb78b45, GOLD, 18, 6))
    // Thick at the rim, thin in the middle, with the bubble of whoever was in a hurry.
    d.place(0, -0.27, 0, [Math.PI / 2, 0, 0], () => d.lathe(0, 0, 0, [[-0.012, 0.001], [-0.013, 0.12], [-0.018, 0.17], [-0.016, 0.205], [0, 0.214], [0.016, 0.205], [0.018, 0.17], [0.013, 0.12], [0.012, 0.001]], (i, j) => tint(j > 2 && j < 6 ? 0xb8823a : 0xf0c878, 0.92 + 0.09 * wave(i * 2 + j)), GOLD, 34))
    d.ball(0.06, -0.22, 0.014, 0.011, 0.014, 0.005, 0xffe9b4, LIGHT, 8)
  }
  const g = pose(t, b, x, z, yaw), disque = new Group()
  if (t.vu) d.mesh(disque, t.ctx.game.celMat)
  disque.position.set(0, 0.83, 0)
  g.add(disque)
  return { g, disque, main: 0.56 }
}
// Off the ankle of somebody of the Rain: two halves, a slit, and a purple ribbon.
export function clochette(t, x, z) {
  const b = new Batch()
  if (t.vu) {
    b.lathe(0, 0, 0, [[-0.062, 0.001], [-0.058, 0.026], [-0.036, 0.05], [-0.006, 0.058], [-0.002, 0.063], [0.004, 0.063], [0.008, 0.057], [0.036, 0.046], [0.052, 0.02], [0.056, 0.001]], (i, j) => tint(0xc79a4b, 0.86 + 0.07 * (j % 3) + 0.05 * wave(i)), GOLD, 26)
    b.box(0, -0.05, 0, 0.012, 0.03, 0.096, 0x2a2018, 0.004, METAL)
    b.place(0, 0.068, 0, [0, 0, 0], () => b.ring(0, 0, 0, 0.015, 0.015, 0.0045, 0xb78b45, GOLD, 14, 6))
    for (const s of [-1, 1]) b.pipe(array(9, (i) => V(s * (0.008 + 0.02 * i), 0.078 + 0.02 * sin(i * 0.8) - 0.0016 * i * i, 0.012 * sin(i * 1.1 + s))), array(9, (i) => 0.007 - 0.0004 * i), 0x7c63ae, CLOTH, 6)
  }
  return pose(t, b, x, z, 0.6)
}
// Upside down, as one leaves it to sit next to it. The pebble goes round by itself.
export function casque(t, x, z) {
  const b = new Batch(), c = new Batch()
  if (t.vu) {
    b.lathe(0, 0, 0, [[0.012, 0.001], [0.016, 0.06], [0.05, 0.115], [0.115, 0.142], [0.15, 0.146], [0.152, 0.176], [0.146, 0.178], [0.142, 0.14], [0.11, 0.134], [0.052, 0.106], [0.024, 0.056], [0.021, 0.001]], (i, j) => tint(j > 6 ? 0x6a5a48 : 0x55606b, 0.88 + 0.06 * wave(i * 3 + j)), METAL, 30)
    for (let i = 0; i < 10; i++) b.ball(0.149 * sin((i * TAU) / 10), 0.132, 0.149 * cos((i * TAU) / 10), 0.008, 0.008, 0.008, 0xa98b52, GOLD, 7)
    for (const s of [-1, 1]) b.pipe(array(8, (i) => V(s * (0.15 + 0.012 * i), 0.15 - 0.021 * i, 0.03 * sin(i * 0.7 + s))), 0.008, 0x8a3f33, CLOTH, 6)
    c.ball(0, 0.013, 0, 0.017, 0.013, 0.015, 0x9d968a, STONE, 10)
  }
  const g = pose(t, b, x, z, 0.3), caillou = new Group()
  if (t.vu) c.mesh(caillou, t.ctx.game.celMat)
  g.add(caillou)
  return { g, caillou }
}
// The upper half of a spear, sawn in five, in a ring of stones. Somebody had cut
// marks into that wood, one for each person who came home.
export function foyer(t, x, z) {
  const b = new Batch(), f = new Batch()
  if (t.vu) {
    for (let i = 0; i < 11; i++) { const a = (i * TAU) / 11 + 0.1 * wave(i); b.ball(0.46 * sin(a), 0.05, 0.46 * cos(a), 0.085 + 0.03 * wave(i * 3), 0.06 + 0.02 * wave(i), 0.08, tint(0x77726a, 0.8 + 0.3 * wave(i * 7)), STONE, 9) }
    b.lathe(0, 0.012, 0, [[0, 0.4], [0.03, 0.3], [0.05, 0.12], [0.052, 0.001]], (i) => tint(0x3a3431, 0.8 + 0.4 * wave(i * 5)), STONE, 20)
    for (let k = 0; k < 5; k++) {
      const a = (k * TAU) / 5 + 0.35, c = cos(a), s = sin(a)
      b.pipe([V(0.42 * s, 0.06, 0.42 * c), V(0.2 * s, 0.17, 0.2 * c), V(-0.04 * s, 0.3, -0.04 * c)], [0.034, 0.034, 0.03], (i, j) => tint(j > 1 ? 0x2b2320 : 0x8c5c36, 0.9 + 0.12 * wave(i)), WOOD, 10)
      // The notches, still polished by a thumb.
      for (let q = 0; q < 3; q++) b.place(0.42 * s - 0.075 * (q + 0.5) * s, 0.085 + 0.037 * (q + 0.5), 0.42 * c - 0.075 * (q + 0.5) * c, [0, a, 0], () => b.box(0, 0.012, 0, 0.05, 0.012, 0.012, 0xd8b483, 0.003, WOOD))
    }
    for (let i = 0; i < 9; i++) f.ball(0.13 * sin(i * 2.4), 0.07 + 0.03 * wave(i), 0.13 * cos(i * 2.4), 0.05, 0.03, 0.045, tint(0xff7a2a, 0.8 + 0.4 * wave(i * 3)), LIGHT, 7)
    for (let i = 0; i < 5; i++) f.lathe(0.07 * sin(i * 1.9), 0.09, 0.07 * cos(i * 1.9), [[0, 0.045], [0.07, 0.05], [0.16 + 0.05 * wave(i), 0.022], [0.24 + 0.08 * wave(i * 3), 0.001]], (k, j) => tint(j > 1 ? 0xffd27a : 0xff9b3d, 1), LIGHT, 8)
  }
  const g = pose(t, b, x, z), feu = new Group()
  if (t.vu) f.mesh(feu, t.ctx.game.celMat)
  g.add(feu)
  return { g, feu }
}
// A jacket over somebody else's shoulders. It opens in front, and the sleeves hang.
export function veste(t, teinte = 0x2c3a5c) {
  const b = new Batch()
  if (t.vu) {
    const rows = array(9, (j) => { const y = 0.02 - 0.062 * j, r = 0.15 + 0.075 * Math.min(1, j / 2) + 0.006 * j; return array(23, (i) => { const a = -2.55 + (5.1 * i) / 22; return V(r * 1.18 * sin(a), y - 0.03 * Math.abs(sin(a)) * (j < 3 ? 1.4 : 1), r * 0.86 * cos(a) + 0.02 + 0.008 * sin(i * 2.1 + j)) }) })
    b.skin(rows, (i, j) => tint(teinte, 0.88 + 0.12 * wave(i * 3 + j)), CLOTH, false)
    b.skin(rows.map((r) => r.map((p) => V(p.x * 0.965, p.y, (p.z - 0.02) * 0.965 + 0.02)).reverse()), (i, j) => tint(0xb5523c, 0.8 + 0.1 * wave(i + j)), CLOTH, false)
    for (const s of [-1, 1]) b.pipe([V(s * 0.24, -0.05, 0.02), V(s * 0.3, -0.2, -0.02), V(s * 0.29, -0.4, -0.05)], [0.062, 0.056, 0.05], tint(teinte, 0.94), CLOTH, 12)
    b.pipe(array(19, (i) => { const a = -2.4 + (4.8 * i) / 18; return V(0.125 * sin(a), 0.035, 0.1 * cos(a) + 0.02) }), 0.017, 0xb5523c, CLOTH, 8)
  }
  const g = pose(t, b, 0, 0)
  g.visible = false
  return g
}
// What is left of the spear that held the leaf: a hand and a half of ash, broken
// at one end, and one notch that a thumb has never had the time to polish.
export function bout(celMat) {
  const b = new Batch(), g = new Group()
  b.pipe(array(9, (i) => V(0.002 * sin(i * 1.3), 0, 0.17 - 0.0425 * i)), array(9, (i) => (i === 3 ? 0.0135 : 0.0175)), (i, j) => tint(j === 3 ? 0xe2bd8b : 0x8c5c36, 0.92 + 0.12 * wave(i + j)), WOOD, 12)
  for (let k = 0; k < 7; k++) { const a = (k * TAU) / 7, l = 0.02 + 0.045 * wave(k * 5 + 1); b.pipe([V(0.011 * cos(a), 0.011 * sin(a), -0.165), V(0.012 * cos(a), 0.012 * sin(a), -0.17 - l)], [0.0055, 0.0012], tint(0xd8b483, 0.85 + 0.25 * wave(k)), WOOD, 5) }
  b.mesh(g, celMat)
  return g
}
// The small pot of grease that never leaves a pocket since the beginning of the evening.
export function graisse(t) {
  const b = new Batch()
  if (t.vu) {
    b.lathe(0, 0, 0, [[0, 0.001], [0.001, 0.03], [0.012, 0.036], [0.034, 0.036], [0.042, 0.032], [0.046, 0.033], [0.046, 0.028], [0.036, 0.027], [0.034, 0.001]], (i, j) => tint(j > 6 ? 0xe8d79a : 0x6f4a34, 0.92 + 0.08 * wave(i)), STONE, 22)
  }
  const g = pose(t, b, 0, 0)
  g.visible = false
  return g
}
