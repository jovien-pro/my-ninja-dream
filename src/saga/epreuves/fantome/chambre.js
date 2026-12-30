import { WOOD, CLOTH, METAL, SOIL, array, tint, sin, cos, TAU } from '../../../geo.js'
import { craft, dice } from '../../../roomCraft.js'
import { timber, basket } from '../../../yardScenes.js'
import { vessel } from '../../../stallWares.js'
import { V, LIGHT, T } from '../ruse/scene.js'
import { matter } from './matiere.js'
import { tokens } from './jetons.js'

// The room, open like a stage set, and the neighbour's corner behind its
// partition. Local frame: x to the right, z towards whoever arrives.
const cedar = 0xa9603a, walnut = 0x5e3524, plaster = 0xe8d5b0, brass = 0xdca54c, indigo = 0x3c5f86, paper = 0xffedc9
const back = -2.75, half = 3.5, top = 2.16
export const shift = -1.35

const draws = {
  floor(b) {
    const roll = dice(3.1), { slab } = craft(b)
    // Loose boards, each with its own length and wear.
    for (let i = 0; i < 13; i++) {
      const z = -2.55 + i * 0.425, cutAt = roll(-1.6, 1.6)
      for (const [x0, x1] of [[-half, cutAt], [cutAt, half]])
        b.box((x0 + x1) / 2, -0.055, z, x1 - x0 - 0.012, 0.17, 0.413, tint(0xb07547, roll(0.8, 1.08)), 0.008, WOOD)
    }
    for (const s of [-1, 1]) b.box(s * (half + 0.05), -0.03, 0, 0.1, 0.2, 5.55, walnut, 0.02, WOOD)
    b.box(0, -0.03, 2.77, 2 * half + 0.2, 0.2, 0.1, walnut, 0.02, WOOD)
    slab(-0.75, 0.045, 0.75, 1.9, 0.03, 1.3, 0xc6b274, { r: 0.02, lip: 0.008, mat: CLOTH })
    for (const s of [-1, 1]) b.box(-0.75, 0.063, 0.75 + s * 0.6, 1.9, 0.006, 0.09, indigo, 0, CLOTH)
  },
  wall(b) {
    const roll = dice(8.4), z = back
    const fill = (x0, x1, y0, y1) => b.box((x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, 0.09, tint(plaster, roll(0.93, 1.02)), 0.004, 0)
    fill(-half, -2.55, 0.1, top)
    fill(-2.55, -0.9, 0.1, 0.94)
    fill(-2.55, -0.9, 1.88, top)
    fill(-0.9, 0.6, 0.1, top)
    fill(0.6, 1.6, 1.98, top)
    fill(1.6, half, 0.1, top)
    const post = (x, h) => timber(b, V(x, 0, z), V(x, h, z), 0.13, 0.15, walnut)
    for (const x of [-half, -2.55, -0.9, 0.6, 1.6, half]) post(x, top + (Math.abs(x) === half ? 0.22 : 0))
    timber(b, V(-half - 0.3, top + 0.06, z), V(half + 0.3, top + 0.06, z), 0.17, 0.19, cedar)
    timber(b, V(-half, 0.08, z), V(half, 0.08, z), 0.12, 0.16, walnut)
    timber(b, V(-half, 1.3, z), V(-2.55, 1.3, z), 0.1, 0.12, tint(walnut, 1.2))
    timber(b, V(-0.9, 1.3, z), V(0.6, 1.3, z), 0.1, 0.12, tint(walnut, 1.2))
    // Low side wall, worn down to its bricks of earth.
    b.box(-half, 0.27, -0.7, 0.13, 0.36, 4, plaster, 0.01, 0)
    timber(b, V(-half, 0.49, back), V(-half, 0.49, 1.35), 0.17, 0.08, cedar)
    // Forged nails, long enough to be seen from the side: a bright head standing
    // clear of the wall, and the thin shadow it draws on the plaster.
    for (const x of [-3.02, -0.42, 0.28]) {
      const y = x > 0 ? 1.76 : 1.56, wallZ = z + 0.046
      for (let i = 0; i < 5; i++) b.box(x + 0.02 + 0.017 * i, y - 0.022 - 0.024 * i, wallZ, 0.02, 0.026, 0.002, tint(plaster, 0.62 + 0.06 * i), 0, 0)
      b.pipe([V(x, y, wallZ), V(x, y + 0.016, z + 0.17), V(x, y + 0.042, z + 0.186)], [0.012, 0.011, 0.012], 0x8d9099, METAL, 7)
      b.ball(x, y + 0.045, z + 0.188, 0.021, 0.021, 0.009, 0xf1e6cf, METAL, 10)
    }
  },
  window(b) {
    const z = back, { slab } = craft(b)
    slab(-1.725, 0.93, z + 0.17, 1.86, 0.05, 0.42, cedar, { r: 0.02, lip: 0.012 })
    for (const s of [-1, 1]) b.box(-1.725 + s * 0.6, 0.86, z + 0.14, 0.06, 0.1, 0.26, walnut, 0.01, WOOD)
    for (const y of [0.98, 1.84]) timber(b, V(-2.5, y, z + 0.02), V(-0.95, y, z + 0.02), 0.08, 0.07, cedar)
    for (const x of [-2.47, -1.725, -0.98]) timber(b, V(x, 0.98, z + 0.02), V(x, 1.84, z + 0.02), 0.06, 0.07, cedar)
    timber(b, V(-2.47, 1.42, z + 0.02), V(-0.98, 1.42, z + 0.02), 0.035, 0.04, cedar)
    // A curtain gathered to the left on its rod.
    b.pipe([V(-2.66, 1.95, z + 0.12), V(-0.78, 1.95, z + 0.12)], 0.016, brass, METAL, 7)
    for (const s of [-1, 1]) b.ball(-1.72 + s * 0.95, 1.95, z + 0.12, 0.034, 0.034, 0.034, brass, METAL, 8)
    const drape = (x0, w, h, c) => b.skin(array(8, (j) => array(17, (i) => {
      const u = i / 16, v = j / 7, tuck = 1 - 0.42 * Math.exp(-(((v - 0.62) / 0.2) ** 2))
      return V(x0 + u * w * tuck, 1.95 - v * h, z + 0.13 + 0.032 * sin(u * 26) * (0.5 + 0.5 * v))
    })), (i, j) => tint(c, 0.86 + 0.2 * Math.abs(sin(i * 1.63)) - (j > 6 ? 0.2 : 0)), CLOTH, true, false)
    drape(-2.62, 0.46, 0.98, indigo)
    drape(-1.05, 0.24, 0.98, indigo)
  },
  bed(b) {
    const { slab, quilt, turndown, limb, panels } = craft(b), x = -2.75, z = -0.4
    slab(x, 0.2, z, 1.36, 0.1, 2.36, cedar, { r: 0.04, lip: 0.02, k: 2 })
    for (const i of [-1, 1]) for (const j of [-1, 1]) limb([[x + i * 0.58, 0.18, z + j * 1.05, 0.13], [x + i * 0.6, 0.03, z + j * 1.06, 0.1]], walnut)
    panels(x, 0.5, z - 1.17, 1.36, 0.6, 3, walnut)
    slab(x, 0.32, z, 1.22, 0.16, 2.2, 0xe9dcc0, { r: 0.09, lip: 0.05, k: 3, mat: CLOTH })
    quilt(x, 0.468, z + 0.3, 1.26, 1.66, 0.2, 0x4a6d92, { trim: 0xe0b060, motif: 0xf4d9b0, seed: 4, cells: [4, 5], swell: 0.03 })
    turndown(x, 0.478, z - 0.56, 1.27, 0.34, 0.18, 0xf6ecd4)
  },
  table(b) {
    const { table, cushion } = craft(b)
    table(0.8, 0.3, 1.25, 0.78, 0.4, 0xb8733f, walnut)
    cushion(-0.02, 0.1, 0.42, 0.6, 0.2, 0.58, 0xb0503a)
  },
  shelf(b) {
    const { slab, pull, strap, jar, volume, book } = craft(b), z = back
    slab(2.85, 1.26, z + 0.24, 1.18, 0.045, 0.34, cedar, { r: 0.02, lip: 0.012 })
    for (const s of [-1, 1]) b.pipe([V(2.85 + s * 0.44, 1.24, z + 0.36), V(2.85 + s * 0.44, 1.12, z + 0.2), V(2.85 + s * 0.44, 0.98, z + 0.06)], [0.02, 0.026, 0.02], walnut, WOOD, 6)
    jar(2.38, 1.283, z + 0.24, 0.24, 0x5a8a83, { shape: 0 })
    for (let i = 0; i < 3; i++) book(3.24 + i * 0.066, 1.283, z + 0.34, 0.056, 0.25 - 0.03 * (i % 2), 0.19, [0x8c3f2f, 0x39576f, 0x6f7f3a][i], { tilt: i === 2 ? 0.09 : 0 })
    // The chest below: two drawers, iron corners.
    const X = 2.85, Z = z + 0.42
    b.box(X, 0.33, Z, 1.02, 0.56, 0.6, tint(walnut, 1.25), 0.02, WOOD)
    slab(X, 0.63, Z, 1.1, 0.055, 0.68, cedar, { r: 0.03, lip: 0.018, k: 2 })
    for (const j of [0, 1]) {
      b.box(X, 0.2 + j * 0.26, Z + 0.302, 0.92, 0.22, 0.03, tint(cedar, 0.96 + 0.1 * j), 0.012, WOOD)
      for (const s of [-1, 1]) pull(X + s * 0.24, 0.22 + j * 0.26, Z + 0.318, 0.8)
    }
    for (const s of [-1, 1]) for (const t of [-1, 1]) strap(X + s * 0.508, t > 0 ? 0.58 : 0.09, Z + 0.305, s, t, 0.14)
    volume(3.22, 0.66, Z - 0.02, 0.26, 0.05, 0.2, 0x7d4a63)
  },
  door(b) {
    const z = back + 0.03
    for (const x of [0.62, 1.58]) timber(b, V(x, 0, z + 0.04), V(x, 1.98, z + 0.04), 0.075, 0.09, cedar)
    timber(b, V(0.52, 1.99, z + 0.05), V(1.68, 1.99, z + 0.05), 0.09, 0.11, cedar)
    b.box(1.1, 0.045, z + 0.1, 1.02, 0.05, 0.26, tint(cedar, 0.86), 0.012, WOOD)
    // Hall mat, with the hollow of two feet.
    b.box(1.1, 0.045, -1.62, 0.8, 0.022, 0.46, 0xb8923f, 0.006, CLOTH)
    for (let i = 0; i < 9; i++) b.box(0.74 + i * 0.09, 0.058, -1.62, 0.02, 0.006, 0.45, i % 2 ? 0x8a6a2b : 0xd6b464, 0, CLOTH)
  },
  leaf(b) {
    // The sliding panel, drawn around its own middle.
    const { slab } = craft(b)
    for (const s of [-1, 1]) b.box(s * 0.42, 0.98, 0, 0.09, 1.88, 0.045, walnut, 0.008, WOOD)
    for (const y of [0.09, 0.72, 1.88]) b.box(0, y, 0, 0.8, 0.09, 0.044, walnut, 0.008, WOOD)
    slab(0, 0.4, 0, 0.78, 0.56, 0.022, 0xb0703f, { r: 0.01, lip: 0.006 })
    b.box(0, 1.3, -0.004, 0.78, 1.1, 0.012, paper, 0, CLOTH)
    for (const x of [-0.14, 0.14]) b.box(x, 1.3, 0.006, 0.022, 1.1, 0.018, walnut, 0, WOOD)
    for (const y of [1.02, 1.3, 1.58]) b.box(0, y, 0.006, 0.78, 0.022, 0.018, walnut, 0, WOOD)
    b.lathe(-0.33, 0.86, 0.02, [[-0.03, 0.022], [0, 0.03], [0.03, 0.022]], brass, METAL, 12)
  },
  partition(b) {
    const x = half
    for (const z of [back, -1.72, -0.7, 0.34]) timber(b, V(x, 0, z), V(x, 1.5, z), 0.08, 0.09, walnut)
    for (const y of [0.06, 0.52, 1.48]) timber(b, V(x, y, back), V(x, y, 0.38), 0.07, y > 1 ? 0.09 : 0.06, cedar)
    b.box(x, 0.29, -1.2, 0.03, 0.42, 3.05, 0xb87d4a, 0, WOOD)
    b.box(x, 1, -1.2, 0.016, 0.92, 3.05, paper, 0, CLOTH)
    for (let i = 0; i < 9; i++) b.box(x, 1, -2.55 + i * 0.34, 0.03, 0.92, 0.018, walnut, 0, WOOD)
    for (const y of [0.76, 1, 1.24]) b.box(x, y, -1.2, 0.03, 0.018, 3.05, walnut, 0, WOOD)
    // A patched pane: somebody small once put a finger through it.
    b.box(x - 0.02, 0.88, -0.86, 0.008, 0.15, 0.17, 0xe7c98e, 0.004, CLOTH)
  },
}

// The neighbour's own corner. Always there, always tidy, and a little louder.
function corner(b, token) {
  const { slab, table, kettle, cushion, jar } = craft(b), x = 5.05
  slab(x, 0.02, -0.75, 2.5, 0.05, 3.3, 0xbfa865, { r: 0.03, lip: 0.01, mat: CLOTH })
  for (const s of [-1, 1]) b.box(x + s * 1.19, 0.048, -0.75, 0.1, 0.006, 3.3, 0x9a3f33, 0, CLOTH)
  table(x + 0.1, -0.2, 1.05, 0.7, 0.42, 0x9c5a35, 0x4a2a1f)
  cushion(x + 0.95, 0.12, -0.2, 0.52, 0.2, 0.52, 0x6f7f3a)
  // Brazier of cast iron on three feet, its coals and the kettle.
  b.lathe(x - 0.55, 0.12, -1.75, [[0, 0.16], [0.03, 0.23], [0.2, 0.27], [0.25, 0.29], [0.27, 0.27], [0.22, 0.22]], (_, j) => (j > 4 ? 0x1b1718 : 0x3a3740), METAL, 22)
  for (let i = 0; i < 3; i++) b.pipe([V(x - 0.55 + 0.19 * sin(i * 2.09), 0.16, -1.75 + 0.19 * cos(i * 2.09)), V(x - 0.55 + 0.25 * sin(i * 2.09), 0.02, -1.75 + 0.25 * cos(i * 2.09))], [0.03, 0.02], 0x3a3740, METAL, 6)
  for (let i = 0; i < 9; i++) b.ball(x - 0.55 + 0.15 * sin(i * 2.4) * Math.sqrt(i / 9), 0.345, -1.75 + 0.15 * cos(i * 2.4) * Math.sqrt(i / 9), 0.05, 0.035, 0.045, i % 3 ? 0x2a2021 : 0xff7a30, i % 3 ? SOIL : LIGHT, 7)
  kettle(x - 0.55, 0.37, -1.75, 0.95)
  // Two jars, and a basket of what makes this neighbour proud.
  jar(x + 0.55, 0.045, -2.05, 0.7, 0x8a5a3c, { shape: 0, n: 26 })
  jar(x + 1, 0.045, -1.7, 0.5, 0x5e7f74, { shape: 1, n: 24 })
  b.lathe(x + 0.55, 0.735, -2.05, [[0, 0.13], [0.02, 0.17], [0.05, 0.15], [0.07, 0.04]], 0x8d4f30, WOOD, 18)
  basket(b, x - 0.75, 0.04, 0.55, 0.24, 0.24)
  for (let i = 0; i < 5; i++) b.place(x - 0.75 + 0.1 * sin(i * 1.9), 0.24 + 0.02 * i, 0.55 + 0.1 * cos(i * 1.9), [0.5 * sin(i), i, 1.2], () => tokens[token](b, 0.75))
}
const cups = (b, two) => {
  vessel(b, 4.92, 0.42, -0.12, 0.075, 0.1, 'cup', 0x4c8580, 0xa8744f, 24, 0xf2e6cb)
  if (two) vessel(b, 5.4, 0.42, -0.3, 0.075, 0.1, 'cup', 0xb5583a, 0xa8744f, 24, 0xf2e6cb)
}

export const furniture = ['floor', 'wall', 'window', 'door', 'bed', 'table', 'shelf', 'partition']

// The stage needs its whole floor and a clear view from the front: a tree in
// the middle of the bed is noticed. The room, then the corridor of the camera.
export const stage = []
for (let f = -6.4; f <= 3.4; f += 0.8) for (let r = -5.6; r <= 5.6; r += 0.8) stage.push([f, r, f > -3 ? 1 : 0.6])
for (let f = -10.4; f < -6.4; f += 0.8) for (let r = -2.4; r <= 2.4; r += 0.8) stage.push([f, r, 0.6])
// [x0, x1, z0, z1]: the wall on each side of the door, the partition, the bed, the
// table, the shelf, then the neighbour's table, brazier and jars.
const blocks = [
  [-3.55, 0.6, back - 0.08, back + 0.08], [1.6, 3.55, back - 0.08, back + 0.08], [3.46, 3.54, back, 0.38], [-3.42, -2.08, -1.58, 0.78, 0.52], [0.2, 1.4, -0.08, 0.66, 0.42],
  [2.3, 3.4, back, -2.02], [4.65, 5.65, -0.52, 0.12, 0.44], [4.26, 4.74, -1.99, -1.51, 0.7], [5.36, 6.25, -2.3, -1.48, 0.8],
]
// Boards, straw mat, and the mat of the neighbour: what the feet stand on.
function underfoot(forward, right) {
  const x = right - shift, z = -forward, on = (cx, cz, w, d) => Math.abs(x - cx) < w / 2 && Math.abs(z - cz) < d / 2
  if (on(-0.75, 0.75, 1.9, 1.3)) return 0.06
  if (on(5.05, -0.75, 2.5, 3.3)) return 0.045
  return on(0, 0.02, 2 * half + 0.2, 5.6) ? 0.03 : -Infinity
}
function settle(s) {
  // Every phase rebuilds the room, always on the same stones.
  s.ground(s.run, 7.9, { plan: stage, centre: [-1.5, 0], from: 5.4, slab: underfoot })
}

// keep: how much of each piece is remembered when the phase opens.
export function chamber(s, { keep = 1, two = false, token = 'radish' } = {}) {
  settle(s)
  const stuff = matter(s), g = new T.Group(), end = s.clear, pieces = {}
  g.position.set(s.base.x, s.base.y, s.base.z)
  g.rotation.y = s.yaw(0)
  s.root.add(g)
  // The furniture stops whoever runs into it, and the door as long as it is shut.
  const wall = ([x0, x1, z0, z1, h = 1.6]) => {
    const c = Math.cos(g.rotation.y), k = Math.sin(g.rotation.y), x = (x0 + x1) / 2 + shift, z = (z0 + z1) / 2
    return { x: s.base.x + x * c + z * k, z: s.base.z - x * k + z * c, w: (x1 - x0) / 2, d: (z1 - z0) / 2, h, a: g.rotation.y }
  }
  let shut = s.walls([wall([0.66, 1.54, back - 0.05, back + 0.12])])
  s.walls(blocks.map(wall))
  const zero = { x: shift, y: 0, z: 0 }
  for (const id of furniture) pieces[id] = stuff.piece(s.prop(draws[id], zero, 0, g), typeof keep === 'number' ? keep : keep[id] ?? 1)
  const leaf = stuff.piece(s.prop(draws.leaf, { x: 1.1 + shift, y: 0, z: back + 0.09 }, 0, g), typeof keep === 'number' ? keep : keep.door ?? 1)
  s.prop((b) => corner(b, token), zero, 0, g)
  const one = s.prop((b) => cups(b, false), zero, 0, g), second = s.prop((b) => cups(b, true), zero, 0, g)
  one.visible = !two
  second.visible = two
  s.clear = () => {
    end()
    stuff.clear()
  }
  const room = {
    s, g, stuff, pieces, leaf,
    // From the frame of the room to the street, and back.
    at: (x, z, y = 0) => {
      const p = s.spot(-z, x + shift)
      return V(p.x, s.base.y + y, p.z)
    },
    inside(q) {
      const dx = q.x - s.base.x, dz = q.z - s.base.z, c = Math.cos(g.rotation.y), k = Math.sin(g.rotation.y)
      return { x: dx * c - dz * k - shift, z: dx * k + dz * c }
    },
    // Nearest spot that a person can stand on: never in a wall of the street.
    open(p, from = room.at(0, 1.6)) {
      const q = V(p.x, 0, p.z)
      for (let i = 0; i < 12; i++) {
        const y = s.floor(q.x, q.z)
        if (Number.isFinite(y) && Math.abs(y - s.base.y) < 0.45) return V(q.x, y, q.z)
        q.lerp(V(from.x, 0, from.z), 0.12)
      }
      return from
    },
    // Where to put a camera: as far as asked, but never inside a house.
    eye(x, z, y) {
      const q = room.open(room.at(x, z), room.at(0.4, 2))
      return V(q.x, s.base.y + y, q.z)
    },
    set(k) { for (const id of furniture) room.piece(id).set(k) },
    piece: (id) => pieces[id],
    recall(id, to = 1, seconds = 1.6) {
      pieces[id].fade(to, seconds)
      if (id === 'door') leaf.fade(to, seconds)
    },
    // 0 shut, 1 open.
    slide(k) {
      leaf.g.position.x = 1.1 + shift + 0.86 * k
      if (k > 0.5) shut = shut?.()
    },
    serve() {
      one.visible = false
      second.visible = true
    },
    steam: vapour(s, g),
  }
  return room
}
// A few warm wisps over the kettle, without edges.
function vapour(s, g) {
  const wisps = [0, 1, 2].map((i) => {
    const shape = new T.PlaneGeometry(0.2, 0.42, 6, 8), { position: p, uv } = shape.attributes, soft = new Float32Array(p.count * 4)
    for (let j = 0; j < p.count; j++) {
      const v = uv.getY(j)
      p.setX(j, p.getX(j) * (0.45 + 0.55 * v) + 0.03 * sin(v * 7 + i * 2))
      soft.set([1, 1, 1, (sin(uv.getX(j) * Math.PI) * sin(v * Math.PI)) ** 1.5], j * 4)
    }
    shape.setAttribute('color', new T.BufferAttribute(soft, 4))
    const m = s.glow(shape, 0xffffff, 0.12, g)
    m.material.vertexColors = true
    m.layers.set(2)
    return m
  })
  return (time) => wisps.forEach((m, i) => {
    const k = (time * 0.33 + i / 3) % 1
    m.position.set(4.84 + shift + 0.05 * sin(time * 1.7 + i * 2), 0.78 + 0.62 * k, -1.75)
    m.rotation.y = time * 0.4 + i
    m.scale.set(0.5 + k, 0.7 + k, 1)
    m.material.opacity = 0.42 * sin(k * Math.PI)
  })
}
