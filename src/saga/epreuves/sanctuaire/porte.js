import { dice, hash } from '../ruse/hasard.js'
import {
  T, V, array, tint, sin, cos, PI, TAU, STONE, METAL, CLOTH, WOOD, GOLD, LIGHT, ROOF, SKIN, vary,
  arc, bronze, carved, deep, eyeball, ink, lid, moss, pale, rock, tuft,
} from './decor.js'
import { labels, lines, moods } from './textes.js'

const gontrande = { name: 'Gontrande' }
// Her stone face: anger pulls the brows down, sad lifts their inner ends, skew
// lifts one only, heavy closes the lids, aside turns the eyes away.
const calm = { anger: 0, wide: 0, sad: 0, skew: 0, heavy: 0, aside: 0 }
const faces = {
  calme: calm, joie: { ...calm, wide: 0.7 }, colère: { ...calm, anger: 1 }, peur: { ...calm, wide: 1, sad: 0.6, aside: 0.8 }, peine: { ...calm, sad: 1, heavy: 0.35 },
  doute: { ...calm, skew: 1, heavy: 0.1 }, ruse: { ...calm, skew: 0.6, heavy: 0.35, aside: 0.45 }, épuisé: { ...calm, sad: 0.4, heavy: 0.55 },
}
const grey = (c, i, k = 0) => tint(c, 0.86 + 0.26 * vary(i, k))
const r = 1.45, spring = 2.35

// The gate stands on y = 0 and looks towards +z. Her face is on the leaf.
function portal(b) {
  for (const s of [-1, 1]) {
    b.box(s * 1.86, 0.15, 0, 0.94, 0.36, 1.2, deep, 0.05, STONE)
    for (let i = 0; i < 4; i++) b.box(s * (1.85 + 0.02 * (i % 2)), 0.6 + i * 0.5, 0, 0.7, 0.49, 0.96, grey(rock, i, s + 2), 0.035, STONE)
    b.box(s * 1.85, 2.42, 0, 0.84, 0.14, 1.08, pale, 0.03, STONE)
    // The wall above the arch, cut to its curve.
    const curve = arc(0, spring + 0.14, r + 0.66, s > 0 ? 0 : PI, PI / 2, 10)
    const wall = [...curve, [0, 4.72], [s * 2.2, 4.72], [s * 2.2, spring + 0.14]]
    carved(b, s > 0 ? wall.slice().reverse() : wall, -0.36, 0.3, 0.02, grey(pale, s + 5), STONE)
    // The little room behind her.
    b.box(s * 1.78, 2.2, -1.2, 0.3, 4.4, 1.7, grey(deep, s + 7), 0.03, STONE)
    tuft(b, s * 1.95, 0.32, 0.42, 0.26, s + 2)
    tuft(b, s * 1.6, 0.32, 0.5, 0.16, s + 6)
    // Lanterns under the eaves.
    b.pipe([V(s * 2.05, 4.35, 0.62), V(s * 2.05, 4.02, 0.72)], 0.012, bronze, METAL, 4)
    b.lathe(s * 2.05, 3.62, 0.72, [[0, 0.07], [0.02, 0.1], [0.05, 0.13], [0.2, 0.16], [0.34, 0.13], [0.37, 0.1], [0.4, 0.07]], (i, j) => (j < 2 || j > 4 ? bronze : i % 2 ? 0xffc164 : 0xffd68a), LIGHT, 12)
  }
  b.box(0, 2.2, -2.02, 3.6, 4.4, 0.24, deep, 0.03, STONE)
  b.box(0, 0.03, -0.9, 3.4, 0.09, 2.2, pale, 0.02, STONE)
  b.box(0, 4.3, -1, 3.6, 0.2, 2.1, deep, 0.02, STONE)
  // The arch, one ornament per stone: a wave, then a bronze stud.
  const n = 9
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * PI, key = i === 4, w = (PI / n) * (r + 0.32) - 0.03
    b.place(0, spring + 0.14, 0, [0, 0, a - PI / 2], () => {
      b.box(0, r + (key ? 0.38 : 0.31), 0.03, key ? w * 1.06 : w, key ? 0.86 : 0.62, key ? 1.12 : 0.98, grey(key ? pale : rock, i, 3), 0.045, STONE)
      if (key || i % 2) b.ball(0, r + 0.34, key ? 0.6 : 0.53, 0.1, 0.1, 0.04, bronze, GOLD, 12)
      else b.pipe(array(16, (k) => V((0.17 - 0.0095 * k) * cos(k * 0.62), r + 0.32 + (0.17 - 0.0095 * k) * sin(k * 0.62), 0.525)), 0.016, deep, STONE, 5)
    })
  }
  tuft(b, -0.9, 4.72, 0.42, 0.3, 21)
  tuft(b, 1.25, 4.7, 0.4, 0.24, 24)
  // A roof with lifted corners, tiles on both slopes.
  const tile = 0x3f6b66
  for (const s of [-1, 1]) {
    const rows = array(6, (j) => {
      const t = j / 5, y = 5.62 - 0.86 * Math.pow(t, 0.78), z = -0.85 + s * (0.06 + 1.72 * t)
      return array(13, (i) => {
        const u = i / 6 - 1
        return V(u * (2.62 + 0.22 * t), y + 0.3 * t * Math.pow(Math.abs(u), 3), z)
      })
    })
    b.skin(rows, (i, j) => tint(tile, 0.82 + 0.3 * vary(i, j)), ROOF, true, false)
    b.skin(rows.map((q) => q.map((p) => V(p.x, p.y - 0.12, p.z))), 0x5a3a28, WOOD, true, false)
    b.pipe(rows[5].map((p) => V(p.x, p.y - 0.04, p.z)), 0.075, tint(tile, 0.72), STONE, 7)
    for (let i = 0; i < 13; i++) b.pipe(rows.map((q) => V(q[i].x, q[i].y + 0.03, q[i].z)), 0.045, tint(tile, 0.9 + 0.1 * (i % 2)), STONE, 6)
  }
  b.pipe(array(9, (i) => V((i / 4 - 1) * 2.7, 5.72 + 0.16 * Math.pow(Math.abs(i / 4 - 1), 3), -0.85)), 0.13, tint(tile, 0.7), STONE, 8)
  for (const s of [-1, 1]) b.ball(s * 2.72, 5.94, -0.85, 0.16, 0.24, 0.16, bronze, GOLD, 12)
  b.box(0, 4.8, 0.12, 4.7, 0.16, 0.5, 0x6b4030, 0.02, WOOD)
}
function leafStone(b) {
  const front = 0.17
  // Stiles around the two shutters, then one great stone for the face.
  b.box(0, 0.2, 0, 2.86, 0.2, 0.34, rock, 0.03, STONE)
  for (const x of [-1.33, 0, 1.33]) b.box(x, 0.86, 0, x ? 0.22 : 0.16, 1.14, 0.34, grey(rock, x + 3), 0.025, STONE)
  carved(b, [[-r + 0.02, 1.43], [r - 0.02, 1.43], ...arc(0, spring, r - 0.02, 0, PI, 22)], -front, front, 0.05, rock, STONE)
  b.ball(0, 2.52, 0.04, 1.13, 1.0, 0.36, tint(pale, 0.98), STONE, 30)
  for (const s of [-1, 1]) {
    b.place(s * 0.44, 2.72, 0.33, [0, s * 0.34, 0], () => b.ring(0, 0, 0.02, 0.27, 0.27, 0.055, grey(rock, s + 4), STONE, 22, 7))
    // Cheeks, once painted. She says they are natural.
    b.place(s * 0.74, 2.3, 0.262, [0, s * 0.72, 0], () => {
      b.ball(0, 0, 0, 0.19, 0.17, 0.03, 0xb9604b, STONE, 16)
      b.ring(0, 0, 0.022, 0.12, 0.105, 0.01, 0xd98a72, STONE, 18, 4)
    })
    // Ear pendants, the rings of old hinges.
    b.ring(s * 1.2, 2.34, 0.2, 0.1, 0.1, 0.02, bronze, GOLD, 18, 6)
    b.ball(s * 1.2, 2.18, 0.21, 0.045, 0.07, 0.045, 0x2f8f86, SKIN, 10)
  }
  // The nose is a lock plate: its keyhole makes a very straight nose.
  b.place(0, 2.42, 0.385, [-0.05, 0, 0], () => {
    carved(b, [[-0.1, -0.24], [0.1, -0.24], [0.15, -0.12], [0.09, 0.1], [0.12, 0.26], [0, 0.32], [-0.12, 0.26], [-0.09, 0.1], [-0.15, -0.12]], 0, 0.075, 0.025, bronze, METAL)
    b.ball(0, -0.05, 0.075, 0.04, 0.04, 0.014, ink, SKIN, 12)
    b.box(0, -0.13, 0.076, 0.034, 0.13, 0.016, ink, 0, SKIN)
    for (const [x, y] of [[0, 0.22], [-0.09, -0.17], [0.09, -0.17]]) b.ball(x, y, 0.075, 0.02, 0.02, 0.014, 0xe8c27a, GOLD, 8)
  })
  b.ball(0, 1.99, 0.31, 0.3, 0.115, 0.075, 0x241c22, SKIN, 18)
  b.pipe(arc(0, 1.86, 0.36, PI * 0.2, PI * 0.8, 12).map(([x, y]) => V(x, y * 0.94 + 0.02, 0.385 - 0.16 * x * x)), [0.02, 0.045, 0.055, 0.06, 0.06, 0.052, 0.046, 0.052, 0.06, 0.06, 0.055, 0.045, 0.02], 0xb0705c, STONE, 9)
  // Bronze straps on the side of the hinges.
  for (const y of [0.55, 1.62, 3.1]) {
    b.box(-1.18, y, 0.185, 0.5, 0.12, 0.04, bronze, 0.015, METAL)
    b.ball(-0.92, y, 0.2, 0.09, 0.09, 0.03, bronze, METAL, 10)
    b.pipe([V(-1.46, y - 0.14, 0.17), V(-1.46, y + 0.14, 0.17)], 0.06, tint(bronze, 0.8), METAL, 9)
  }
  for (const [x, y, k] of [[-0.95, 3.32, 1], [0.6, 3.56, 5], [1.2, 1.5, 9]]) tuft(b, x, y, 0.2, 0.17, k)
}
const brow = (b) => {
  for (let i = 0; i < 9; i++) {
    const u = i / 4 - 1
    b.ball(0.27 * u, 0.055 - 0.08 * u * u, 0.02 * vary(i, 1), 0.062, 0.05 + 0.014 * vary(i, 2), 0.055, tint(moss, 0.7 + 0.55 * vary(i, 3)), CLOTH, 8)
  }
}
const jawStone = (b) => {
  b.ball(0, 1.84, 0.27, 0.42, 0.13, 0.12, grey(pale, 3), STONE, 18)
  b.pipe(arc(0, 2.1, 0.3, PI * 1.2, PI * 1.8, 10).map(([x, y]) => V(x, y + 0.08, 0.385 - 0.2 * x * x)), [0.02, 0.04, 0.05, 0.058, 0.06, 0.06, 0.06, 0.058, 0.05, 0.04, 0.02], 0xb9745f, STONE, 9)
  b.ball(0, 1.8, 0.4, 0.045, 0.045, 0.04, bronze, METAL, 10)
}
const knocker = (b) => {
  b.ring(0, -0.15, 0, 0.15, 0.15, 0.024, bronze, METAL, 26, 7)
  b.ball(0, -0.3, 0, 0.045, 0.04, 0.045, 0xe8c27a, GOLD, 10)
}
function shutter(b) {
  b.box(0, 0, 0, 1.08, 1.1, 0.16, grey(rock, 9), 0.03, STONE)
  carved(b, arc(0, 0, 0.4, 0, TAU, 28), 0.07, 0.115, 0.03, pale, STONE)
  for (let i = 0; i < 6; i++) b.place(0, 0, 0.12, [0, 0, (i * TAU) / 6], () => b.pipe(array(9, (k) => V(0.06 + 0.036 * k, 0.05 * sin(k * 0.75), 0)), 0.014, deep, STONE, 5))
  for (const [x, y] of [[-0.45, 0.46], [0.45, 0.46], [-0.45, -0.46], [0.45, -0.46]]) b.ball(x, y, 0.085, 0.035, 0.035, 0.02, bronze, GOLD, 8)
}
const bolt = (b) => {
  b.pipe([V(-1.42, 0, 0), V(1.42, 0, 0)], 0.062, bronze, METAL, 10)
  for (const x of [-0.9, 0, 0.9]) b.pipe([V(x - 0.05, 0, 0), V(x + 0.05, 0, 0)], 0.082, 0xe8c27a, GOLD, 10)
  b.ball(1.46, 0, 0, 0.11, 0.11, 0.11, bronze, METAL, 12)
}
// A child's curtain, with moons. Nobody notices it at first.
function curtain(b, side) {
  const n = 19, w = 1.42
  const rows = array(9, (j) => array(n, (i) => {
    const u = i / (n - 1)
    return V(side * (0.02 + u * w), 2.5 - 2.4 * (j / 8), 0.05 * sin(u * 26) * (0.5 + 0.06 * j))
  }))
  b.skin(rows, (i) => tint(0x34427a, 0.9 + 0.18 * sin((i / (n - 1)) * 26)), CLOTH, true, false)
  for (let i = 0; i < 7; i++) b.place(side * (0.25 + 0.95 * vary(i, side + 4)), 0.35 + 1.9 * ((i + 0.5) / 7), 0.075, [0, 0, vary(i, 9) - 0.5], () =>
    carved(b, i % 2 ? array(10, (k) => { const a = (k * TAU) / 10, q = k % 2 ? 0.035 : 0.085; return [q * sin(a), q * cos(a)].map((v) => v) }).reverse() : [...arc(0, 0, 0.095, 0.9, TAU - 0.9, 14), ...arc(0.048, 0, 0.075, TAU - 1.33, 1.33, 10)], 0, 0.012, 0.003, 0xf2dfa4, CLOTH))
}
// Targette, forty years old, a very small door.
function little(b) {
  const w = 0.36
  // Her corner: a painted wall that keeps the warmth of the night light, and a rug.
  const near = new T.Color(0xb9763a), far = new T.Color(0x1d2b3c), warmth = (x, y) => far.clone().lerp(near, Math.exp(-((x - 0.98) ** 2 + (y - 0.6) ** 2) / 0.85)).getHex()
  b.skin(array(15, (j) => array(17, (i) => V(-1.6 + 0.2 * i, 0.24 * j, -0.27))), (i, j) => warmth(-1.6 + 0.2 * i, 0.24 * j), LIGHT, true, false)
  for (const [i, x, y, size] of [[0, -1.15, 0.85, 0.07], [1, -0.8, 1.55, 0.1], [2, -0.2, 1.95, 0.06], [3, 0.55, 1.7, 0.08], [4, 1.2, 1.35, 0.1], [5, -1.3, 1.9, 0.08], [6, 1.05, 2.15, 0.06]]) {
    const star = array(10, (k) => { const a = -(k * TAU) / 10 + i, q = k % 2 ? 0.42 * size : size; return [x + q * sin(a), y + q * cos(a)] })
    carved(b, star, -0.265, -0.25, 0.003, 0xb08a4a, LIGHT)
  }
  b.lathe(0, 0, 0.35, [[0.012, 1.12], [0.03, 1.1], [0.034, 0.86], [0.034, 0.84], [0.036, 0.5], [0.036, 0.48], [0.038, 0.01]], (i, j) => (j < 2 ? 0xe6c07a : j < 4 ? 0x8e4a3c : j < 6 ? 0xe6c07a : 0x3e7a78), CLOTH, 40)
  carved(b, [[-w, 0.06], [w, 0.06], ...arc(0, 0.72, w, 0, PI, 16)], -0.07, 0.07, 0.03, 0xdccfae, STONE)
  for (const s of [-1, 1]) {
    b.box(s * 0.44, 0.38, 0, 0.13, 0.76, 0.26, grey(rock, s + 3), 0.03, STONE)
    b.ball(s * 0.22, 0.6, 0.075, 0.065, 0.05, 0.02, 0xd9826c, STONE, 12)
  }
  // A night light on its stool, because the dark is dark.
  b.lathe(0.98, 0, 0.1, [[0, 0.13], [0.04, 0.12], [0.06, 0.05], [0.3, 0.05], [0.33, 0.15], [0.37, 0.15]], 0x7d5636, WOOD, 12)
  b.ball(0.98, 0.52, 0.1, 0.15, 0.15, 0.15, 0xffd68a, LIGHT, 16)
  for (const s of [-1, 1]) b.ball(0.98 + s * 0.05, 0.54, 0.24, 0.016, 0.02, 0.01, ink, SKIN, 8)
  for (let i = 0; i < 5; i++) b.place(0, 0.74, 0, [0, 0, ((i + 0.5) / 5) * PI - PI / 2], () => b.box(0, 0.45, 0, 0.27, 0.15, 0.26, grey(rock, i, 8), 0.03, STONE))
  b.place(0, 0.62, 0.075, 0, () => carved(b, [[-0.03, -0.06], [0.03, -0.06], [0.045, 0], [0.02, 0.07], [-0.02, 0.07], [-0.045, 0]], 0, 0.03, 0.01, bronze, METAL))
  // A blanket up to the chin, and slippers. A door with slippers.
  const quilt = array(5, (j) => array(13, (i) => {
    const u = i / 6 - 1
    return V(u * (0.46 + 0.03 * j), 0.42 - 0.1 * j + 0.02 * sin(i * 2 + j), 0.13 + 0.035 * j + 0.03 * cos(u * 9) + 0.05 * (1 - u * u))
  }))
  b.skin(quilt, (i, j) => [0xc4543c, 0xe6c07a, 0x3e7a78][(Math.floor(i / 2) + j) % 3], CLOTH, false, false)
  for (const s of [-1, 1]) b.place(s * 0.62, 0.09, 0.35, s * 0.2, () => {
    b.ball(0, 0, 0, 0.06, 0.03, 0.12, 0xb5463a, CLOTH, 12)
    b.ball(0, 0.03, 0.05, 0.055, 0.04, 0.06, 0xd9674f, CLOTH, 10)
    b.ball(0, 0.065, 0.09, 0.025, 0.025, 0.025, 0xf4ead0, CLOTH, 8)
  })
}
const nightcap = (b) => {
  b.lathe(0, 0, 0, [[0, 0.24], [0.05, 0.25], [0.07, 0.22]], 0xf4ead0, CLOTH, 14)
  b.pipe([V(0, 0.06, 0), V(0.02, 0.24, 0), V(0.14, 0.36, 0.02), V(0.3, 0.3, 0.05)], [0.21, 0.15, 0.08, 0.02], (i, j) => (j % 2 ? 0xc4543c : 0xe07a5f), CLOTH, 12)
  b.ball(0.33, 0.26, 0.06, 0.05, 0.05, 0.05, 0xf4ead0, CLOTH, 10)
}

// The door as somebody: she looks, sulks, chatters, opens piece by piece.
// k gives the place of the set and turns a point of the gate into world metres.
export function door(s, k) {
  const { run } = k, root = new T.Group(), b = k.batch
  const at = k.D(0, 0)
  root.position.set(at.x, at.y, at.z)
  root.rotation.y = s.yaw()
  s.root.add(root)
  const piece = (draw, x = 0, y = 0, z = 0, parent = root) => {
    const g = new T.Group()
    g.position.set(x, y, z)
    draw(b)
    b.mesh(g, s.mat)
    parent.add(g)
    return g
  }
  piece(portal)
  const leaf = piece(() => {}, -r, 0, 0), on = (draw, x, y, z) => piece(draw, x + r, y, z, leaf)
  on(leafStone, 0, 0, 0)
  const eyes = [-1, 1].map((q) => on((m) => eyeball(m, 0.235, 0x4f9a86), q * 0.44, 2.72, 0.24))
  const lids = [-1, 1].map((q) => on((m) => lid(m, 0.262, tint(pale, 0.92), 5), q * 0.44, 2.72, 0.24))
  const brows = [-1, 1].map((q) => on(brow, q * 0.46, 3.06, 0.37))
  const jaw = on(jawStone, 0, 0, 0), ring = piece(knocker, 0, 1.78, 0.44, jaw)
  const wings = [-1, 1].map((q) => piece(() => {}, r + q * 1.22, 0.86, 0.02, leaf))
  wings.forEach((g, i) => piece(shutter, i ? -0.6 : 0.6, 0, 0, g))
  const bar = on(bolt, 0, 1.44, 0.27)
  const veil = [-1, 1].map((q) => piece((m) => curtain(m, q), 0, 0, -0.52))
  const child = piece(little, 0, 0.075, -1.62), cap = piece(nightcap, 0, 1.12, 0, child)
  cap.rotation.z = -0.2
  const peeps = [-1, 1].map((q) => piece((m) => eyeball(m, 0.06, 0x7a5a36), q * 0.14, 0.76, 0.05, child))
  const shut = [-1, 1].map((q) => piece((m) => lid(m, 0.072, 0xcdbf9c), q * 0.14, 0.76, 0.05, child))
  // rest: seconds of silence so far. heard: the line on screen. feel: her face now.
  let lids1 = 0, blink = 2, asleep = 0, chat = 0, awake = 0, rest = 9, heard = null, small = 0, bounce = 0, kick = 0, face = calm, feel = { ...calm }
  const said = new Map()
  const opening = [0, 0, 0, 0, 0] // left shutter, right shutter, bolt, leaf, curtain
  const luck = () => dice(hash('voix' + run.visits + '/' + (run.words = (run.words ?? 0) + 1)))
  const self = {
    root, opening, name: gontrande.name,
    // What she looks at instead of the player: a point of the world, or null.
    watch: null,
    set sleepy(v) { asleep = v },
    // 0: her daughter has her eyes shut. 1: wide open.
    get awake() { return awake },
    set awake(v) { awake = v },
    // The next line of this kind. All of them pass before one comes back.
    line(kind, words) {
      const all = lines[kind], text = self.pick(all.first ? (run.visits ? all.then : all.first) : all, kind)
      return Object.entries(words ?? {}).reduce((t, [a, v]) => t.replaceAll('{' + a + '}', v), text)
    },
    pick(list, kind) {
      const bags = (run.bags ??= {}), last = (run.last ??= {})
      if (!bags[kind]?.length) {
        bags[kind] = luck().shuffle(list.map((_, i) => i))
        if (list.length > 1 && bags[kind].at(-1) === last[kind]) bags[kind].unshift(bags[kind].pop())
      }
      return list[(last[kind] = bags[kind].pop())]
    },
    say(kind, { now = false, words, mood = moods[kind] } = {}) { self.tell(self.line(kind, words), mood, now) },
    tell(text, mood = 'calme', now = false) {
      said.set(text, mood)
      s.say(gontrande, text, { now, mood })
    },
    // Small remarks wait for a real silence, and are dropped otherwise.
    mutter(kind, words, silence = 6) {
      if (s.speaking || s.ui.asking || rest < silence) return false
      self.say(kind, { words })
      return true
    },
    // The same, from behind the curtain.
    child(kind, silence = 0) {
      if (s.speaking || s.ui.asking || rest < silence) return false
      k.speak({ who: 'T', text: self.line(kind), mood: moods[kind] ?? 'calme' })
      return true
    },
    frown() { kick = 1 },
    glee() { kick = -1 },
    update(dt, sulking) {
      const { speech, question } = s.ui.state, who = speech?.name ?? question?.who, talking = who === gontrande.name, tiny = who === labels.wind || who === labels.child
      rest = s.speaking ? 0 : rest + dt
      if (speech !== heard) {
        heard = speech
        if (speech) face = talking ? (faces[said.get(speech.text)] ?? calm) : tiny && !run.known ? faces.peur : face
        else face = calm
      }
      kick -= Math.sign(kick) * Math.min(Math.abs(kick), dt * 0.4)
      for (const q in feel) feel[q] += (Math.max(face[q], q === 'anger' ? Math.max(sulking ? 0.8 : 0, kick) : q === 'wide' ? -kick : 0) - feel[q]) * (1 - Math.exp(-dt * 7))
      const { anger, wide } = feel
      blink -= dt
      if (blink < -0.14) blink = 2.2 + 2.6 * vary(Math.floor(s.time * 7), 2)
      const closed = Math.max(asleep, blink < 0 ? 1 : 0, 0.22 + 0.34 * anger - 0.3 * wide + 0.6 * feel.heavy)
      lids1 += (closed - lids1) * (1 - Math.exp(-dt * 22))
      const to = self.watch ?? s.hero, dx = to.x - at.x, dz = to.z - at.z, side = dx * cos(s.yaw()) - dz * sin(s.yaw()) - leaf.position.x - r, ahead = Math.max(1.5, dx * sin(s.yaw()) + dz * cos(s.yaw()))
      eyes.forEach((g, i) => {
        g.rotation.y += (Math.max(-0.7, Math.min(0.7, Math.atan2(side - (i ? 0.44 : -0.44), ahead) + (self.watch ? 0 : 0.7 * feel.aside))) - g.rotation.y) * (1 - Math.exp(-dt * 7))
        g.rotation.x = 0.18 + (0.5 - Math.min(0.5, ahead * 0.06)) * 0.5
        lids[i].rotation.x = -0.35 + 1.75 * lids1
        brows[i].rotation.z = (i ? 1 : -1) * (0.62 * anger - 0.2 * wide - 0.5 * feel.sad) + (i ? 0.3 * feel.skew : 0)
        brows[i].position.y = 3.06 - 0.07 * anger + 0.08 * wide + (i ? 0.09 * feel.skew : -0.02 * feel.skew)
      })
      chat += ((talking ? 1 : 0) - chat) * (1 - Math.exp(-dt * 10))
      const beat = chat * (0.5 + 0.5 * sin(s.time * 17)) * (0.6 + 0.4 * sin(s.time * 5.3))
      jaw.position.y = -0.085 * beat - 0.05 * asleep * (0.5 + 0.5 * sin(s.time * 1.9))
      ring.rotation.x = -0.5 * beat - 0.12 * sin(s.time * 2.1) * chat
      wings[0].rotation.y = -1.9 * opening[0]
      wings[1].rotation.y = 1.9 * opening[1]
      wings.forEach((g, i) => (g.position.z = 0.02 + 0.16 * opening[i]))
      bar.position.x = r + 1.9 * opening[2]
      bar.rotation.x = 5 * opening[2]
      bar.visible = opening[2] < 0.98
      // She slides. The hinges were for the look.
      const out = Math.min(1, opening[3] * 3), slide = Math.max(0, opening[3] * 1.5 - 0.5)
      leaf.position.set(-r - 2.95 * slide, 0, 1.05 * out)
      // The curtain breathes when somebody speaks behind it.
      small += ((tiny ? 1 : 0) - small) * (1 - Math.exp(-dt * 8))
      bounce += dt * (4 + 7 * small)
      veil.forEach((g, i) => {
        g.scale.x = 1 - 0.84 * opening[4]
        g.position.set((i ? 1 : -1) * 1.24 * opening[4], 0, -0.52)
        g.rotation.x = 0.035 * small * sin(bounce + i) * (1 - opening[4])
      })
      shut.forEach((g) => (g.rotation.x = 1.4 - 1.5 * awake * (blink < 0 ? 0.4 : 1)))
      cap.rotation.z = -0.2 + 0.05 * sin(s.time * 1.7) * (1 - awake)
      child.position.y = 0.075 + 0.012 * Math.abs(sin(s.time * 1.35)) * (1 - awake) + 0.05 * small * awake * Math.abs(sin(bounce))
      child.rotation.z = 0.05 * small * awake * sin(bounce * 0.6)
    },
    // Piece i opens, with the noise it makes.
    open(i, seconds = 1.5) {
      s.tween(seconds, (t) => (opening[i] = t * t * (3 - 2 * t)))
      for (let n = 0; n < 5; n++) s.later(n * 0.2 * seconds, () => s.string(82 + 14 * n))
      s.later(seconds, () => s.bell(330 + 55 * i))
    },
  }
  for (let i = 0; i < Math.min(3, run.opened); i++) opening[i] = 1
  return self
}
