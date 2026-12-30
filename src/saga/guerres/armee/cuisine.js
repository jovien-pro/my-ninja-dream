import { Group } from 'three'
import { Batch, CLOTH, METAL, STONE, TAU, V, WOOD, array, cos, mix, sin, tint } from '../../../geo.js'
import { latte } from './flotte.js'
import { ecrit, pinceau } from './ecrit.js'

// What a restaurant gives to a war: its tables, its big pot, its baskets.
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const cedar = 0xb07f4a, iron = 0x3c4248, rope = 0xd2bd8c
function finish(b, celMat, parent) {
  const g = new Group()
  b.mesh(g, celMat)
  parent?.add(g)
  return g
}
export const MENUS = [
  [['Radis farcis', '12'], ['Bouillon du mardi', '8'], ['servi le jeudi', '']],
  [['Haricots rouges', '9'], ['Haricots rouges, encore', '7'], ['Riz si on demande', '3']],
  [['Œuf', '2'], ['demander au patron', ''], ['Deux œufs : insister', '4']],
  [['Plat du jour', '10'], ['voir hier', ''], ['Nouilles du fond', '6']],
  [['Double algue', '9'], ['Triple algue', '9'], ['c’est pareil', '']],
  [['Table pour deux', ''], ['Soupe à partager', '14'], ['L’addition, à part', '']],
  [['Anguille', '18'], ['Pas d’anguille', '0'], ['Thé', 'cadeau']],
]
// A table that floats: the top is 6 cm above the water, the legs hang below.
// The menu is painted on the wood, to be read from +Z. `fleches` can be added.
export function table(parent, celMat, { menu = 0, seed = 1 } = {}) {
  const b = new Batch(), X = 0.8, Z = 0.425, top = 0.062
  for (let k = 0; k < 4; k++) {
    const z0 = -Z + (2 * Z * k) / 4 + 0.0025, z1 = -Z + (2 * Z * (k + 1)) / 4 - 0.0025, n = 12, worn = (z, s) => (Math.abs(z) > Z - 0.03 ? 0.022 : 0) + 0.006 * wave(k * 5 + s + seed)
    latte(b, array(n + 1, (i) => { const u = -1 + (2 * i) / n, s = Math.sign(u), x = (z) => (Math.abs(u) === 1 ? u * X - s * worn(z, s) : u * X), sag = -0.003 * cos(u * 1.5); return [V(x(z0), top - 0.03, z0), V(x(z1), top - 0.03, z1), V(x(z1), top + sag, z1), V(x(z0), top + sag, z0)] }), (i, j) => tint(cedar, 0.82 + 0.2 * wave(k * 3.1 + seed) + 0.05 * wave(j + k * 7)))
  }
  for (const x of [-0.62, 0.62]) {
    b.box(x, top - 0.048, 0, 0.07, 0.036, 0.76, tint(cedar, 0.66), 0.006, WOOD)
    for (const z of [-0.33, 0.33]) {
      b.place(x, -0.12, z, [z * 0.12, 0, -x * 0.1], () => b.box(0, 0, 0, 0.062, 0.3, 0.062, tint(cedar, 0.6 + 0.12 * wave(x * 9 + z)), 0.01, WOOD))
      b.lathe(x, top - 0.0025, z, [[0, 0.013], [0.004, 0.012], [0.005, 0.001]], tint(cedar, 0.56), WOOD, 9)
    }
  }
  // A stretcher and the rope of the stone that keeps it in place.
  b.box(0, -0.13, 0, 1.2, 0.034, 0.03, tint(cedar, 0.62), 0.006, WOOD)
  for (let k = 0; k < 3; k++) b.pipe(array(13, (i) => V(0.034 * cos((i * TAU) / 12) - 0.3 + 0.016 * k, -0.13 + 0.03 * sin((i * TAU) / 12), 0.024 * sin((i * TAU) / 12 + 1.5))), 0.008, rope, CLOTH, 5)
  const g = finish(b, celMat, parent), lines = MENUS[menu % MENUS.length]
  ecrit(g, celMat, array(3, (j) => array(5, (i) => V(mix(-0.7, 0.7, i / 4), top + 0.0025, mix(-0.36, 0.36, j / 2)))), {
    w: 1024, h: 526, colour: tint(cedar, 0.98),
    draw(c, w, h) {
      c.fillStyle = '#fff'
      c.fillRect(0, 0, w, h)
      // Grain, then rings of bowls that nobody wiped, then the pale mark of an elbow.
      c.globalAlpha = 0.09
      for (let i = 0; i < 70; i++) { c.fillStyle = i % 3 ? '#5a3417' : '#fff'; c.fillRect(0, h * wave(i * 3.3 + seed), w, 1 + 3 * wave(i)) }
      c.globalAlpha = 0.24
      for (let i = 0; i < 5; i++) { c.strokeStyle = '#4a2a14'; c.lineWidth = 5 + 5 * wave(i); c.beginPath(); c.arc(w * (0.12 + 0.8 * wave(i * 5 + seed)), h * (0.2 + 0.7 * wave(i * 9 + seed)), 52 + 14 * wave(i * 2), i, i + 4.6 + wave(i)); c.stroke() }
      c.globalAlpha = 0.3
      c.fillStyle = '#ffe9c4'
      c.beginPath(), c.ellipse(w * 0.8, h * 0.86, 120, 46, -0.3, 0, 7), c.fill()
      c.globalAlpha = 1
      for (let k = 1; k < 4; k++) { c.fillStyle = '#6a4322'; c.fillRect(0, (h * (k * 0.2125 - 0.065)) / 0.72, w, 3) }
      lines.forEach(([text, price], i) => {
        const big = i === 0 ? 104 : 66, y = [0.21, 0.52, 0.79][i] * h
        pinceau(c, text, 62 + 10 * wave(i + seed), y, Math.min(big, 1500 / text.length), '#22181a', i + seed)
        if (price) pinceau(c, price, w - 60, y, i ? 60 : 84, '#a8291d', i + 3, 'right')
      })
    },
  })
  return g
}
// The pot for two hundred: cast iron, two ears, a lid that lifts. The belly is
// 0.6 m wide; `couvercle` and `louche` are separate so that they can fly.
export function marmite(parent, celMat) {
  const b = new Batch(), R = 0.3
  b.lathe(0, 0, 0, [[0.02, 0.02], [0.02, 0.16], [0.035, 0.21], [0.1, 0.276], [0.2, R], [0.3, 0.288], [0.35, 0.262], [0.365, 0.285], [0.385, 0.288], [0.387, 0.268], [0.35, 0.248], [0.33, 0.252]], (i, j) => tint(iron, 0.84 + 0.1 * wave(i * 1.7 + j) + (j < 3 ? 0.16 * wave(i * 5) : 0)), METAL, 40)
  // Beans, right under the rim. Two hundred portions, he counted the bowls.
  b.lathe(0, 0.32, 0, [[0, 0.254], [0.006, 0.18], [0.014, 0.08], [0.016, 0.001]], 0x5a1f1a, CLOTH, 26)
  for (let i = 0; i < 90; i++) { const a = i * 2.39996, r = 0.024 * Math.sqrt(i) * 1.02; b.place(r * sin(a), 0.337 - 0.18 * r * r, r * cos(a), [0.4 * wave(i), i * 1.7, 0.3], () => b.ball(0, 0, 0, 0.017, 0.011, 0.0115, tint(0x8c2c22, 0.8 + 0.5 * wave(i * 3)), CLOTH, 7)) }
  for (const s of [-1, 1]) {
    b.pipe(array(11, (i) => { const a = (i / 10) * Math.PI; return V(s * (0.284 + 0.085 * sin(a)), 0.3 + 0.022 * sin(a), 0.082 * cos(a)) }), 0.0145, tint(iron, 1.15), METAL, 9)
    for (const z of [-0.082, 0.082]) b.ball(s * 0.287, 0.3, z, 0.014, 0.026, 0.022, iron, METAL, 9)
  }
  for (let i = 0; i < 3; i++) { const a = (i * TAU) / 3 + 0.5; b.place(0.19 * sin(a), 0.02, 0.19 * cos(a), [0.2 * cos(a), 0, -0.2 * sin(a)], () => b.lathe(0, 0, 0, [[-0.075, 0.016], [-0.06, 0.024], [0.03, 0.034]], iron, METAL, 9)) }
  // Soot licks up one side only: the fire was in the wind.
  b.skin(array(5, (j) => array(13, (i) => { const a = -0.9 + (1.8 * i) / 12, y = 0.06 + 0.05 * j + 0.03 * wave(i * 3) * j * 0.4, r = [0.243, 0.276, 0.291, 0.3, 0.2985][j] + 0.0022; return V(r * sin(a), y, r * cos(a)) })).reverse(), 0x17181b, CLOTH, true, false)
  const g = finish(b, celMat, parent)
  const lid = new Batch()
  lid.lathe(0, 0, 0, [[0, 0.284], [0.012, 0.292], [0.022, 0.285], [0.03, 0.2], [0.034, 0.001]], (i, j) => tint(0x8a5c34, 0.82 + 0.1 * wave(Math.floor(i / 3))), WOOD, 36)
  for (const z of [-0.12, 0.12]) lid.box(0, 0.042, z, 0.46, 0.022, 0.05, 0x6d4527, 0.006, WOOD)
  lid.box(0, 0.078, 0, 0.045, 0.052, 0.3, 0x5d3a21, 0.012, WOOD)
  g.couvercle = finish(lid, celMat, g)
  g.couvercle.position.y = 0.386
  const l = new Batch()
  l.lathe(0, 0, 0, [[-0.05, 0.001], [-0.045, 0.034], [-0.02, 0.054], [0, 0.058], [-0.018, 0.05], [-0.038, 0.028]], 0x8f969a, METAL, 16)
  l.pipe([V(0, 0, 0.056), V(0, 0.14, 0.09), V(0, 0.36, 0.16), V(0, 0.42, 0.19), V(0, 0.43, 0.225)], 0.0085, 0x8f969a, METAL, 7)
  g.louche = finish(l, celMat, g)
  g.louche.position.set(0.12, 0.36, 0.06)
  g.louche.visible = false
  return g
}
// Pebbles sorted by children. `mot` is what is written on the card.
export function caillou(parent, celMat, { seed = 1, r = 0.045 } = {}) {
  const b = new Batch()
  galet(b, 0, 0, 0, r, seed)
  return finish(b, celMat, parent)
}
function galet(b, x, y, z, r, seed) {
  const c = [0x8d9296, 0x77706a, 0xa79d8c, 0x5f6a70, 0x9b8f86][Math.floor(seed * 3.7) % 5]
  b.place(x, y, z, [0.5 * (wave(seed * 3) - 0.5), seed * 2.1, 0.5 * (wave(seed * 7) - 0.5)], () => b.ball(0, 0, 0, r * (0.9 + 0.3 * wave(seed)), r * (0.38 + 0.12 * wave(seed * 5)), r * (0.75 + 0.2 * wave(seed * 9)), tint(c, 0.9 + 0.2 * wave(seed * 11)), STONE, 12))
}
export function panier(parent, celMat, { r = 0.045, mot = [], seed = 1 } = {}) {
  const b = new Batch(), R = 0.23, H = 0.2, n = 26
  // Woven: uprights, and rows of willow that go in front, then behind.
  for (let i = 0; i < n; i++) { const a = (i * TAU) / n; b.pipe([V(0.17 * sin(a), 0.01, 0.17 * cos(a)), V(0.205 * sin(a), 0.1, 0.205 * cos(a)), V(R * sin(a), H, R * cos(a))], 0.0065, tint(0x9a7340, 0.84 + 0.2 * wave(i)), WOOD, 5) }
  for (let j = 0; j < 12; j++) { const y = 0.012 + (H - 0.02) * (j / 11), rr = mix(0.17, R, y / H); b.pipe(array(n * 2 + 1, (i) => { const a = (i * TAU) / (n * 2), k = rr + 0.0085 * cos((i * Math.PI) / 2 + j * Math.PI) ; return V(k * sin(a), y, k * cos(a)) }), 0.0078, tint(0xb58a4c, 0.8 + 0.28 * wave(j * 3 + seed)), WOOD, 5) }
  for (let k = 0; k < 2; k++) b.pipe(array(61, (i) => { const a = (i * TAU) / 60; return V((R + 0.004 + 0.009 * cos(a * 15 + k * Math.PI)) * sin(a), H + 0.006 + 0.009 * sin(a * 15 + k * Math.PI), (R + 0.004 + 0.009 * cos(a * 15 + k * Math.PI)) * cos(a)) }), 0.009, tint(0x9a7340, 0.9 + 0.1 * k), WOOD, 6)
  b.lathe(0, 0.004, 0, [[0, 0.17], [0.006, 0.168], [0.007, 0.001]], 0x7a5a32, WOOD, 20)
  const many = Math.min(70, Math.round(1.5 * (R / r) ** 2)), up = Math.max(0.09, H - 1.1 * r)
  for (let i = 0; i < many; i++) { const a = i * 2.39996, q = Math.sqrt((i + 0.5) / many) * (R - r * 0.9); galet(b, q * sin(a), up + 0.035 * (1 - (q / R) ** 2) + 0.012 * wave(i * 3), q * cos(a), r, seed + i * 1.37) }
  // The card: a piece of school paper, pinned with a clothes peg.
  b.place(0, 0.115, 0.222, [-0.2, 0, 0.05], () => { b.box(0, 0, 0, 0.25, 0.13, 0.003, 0xf2ead8, 0, CLOTH); b.box(0.02, 0.07, 0.003, 0.018, 0.05, 0.016, 0xa8743f, 0.004, WOOD) })
  const g = finish(b, celMat, parent)
  if (mot.length) {
    const page = new Group()
    page.position.set(0, 0.115, 0.222)
    page.rotation.set(-0.2, 0, 0.05)
    g.add(page)
    ecrit(page, celMat, [[V(-0.122, 0.062, 0.0032), V(0.122, 0.062, 0.0032)], [V(-0.122, -0.062, 0.0032), V(0.122, -0.062, 0.0032)]], {
      w: 512, h: 260, kind: CLOTH, colour: 0xf2ead8,
      draw(c, w, h) {
        c.fillStyle = '#fff', c.fillRect(0, 0, w, h)
        c.fillStyle = '#9db4c8'
        for (let y = 40; y < h; y += 44) c.fillRect(0, y, w, 2)
        mot.forEach((m, i) => pinceau(c, m, w / 2, h * ((i + 0.62) / (mot.length + 0.24)), Math.min(70, 880 / m.length), i % 2 ? '#b0402c' : '#28408a', i + seed, 'center'))
      },
    })
  }
  return g
}
