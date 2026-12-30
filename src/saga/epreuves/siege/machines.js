// Everything the siege rolls, hangs, pushes and breaks. Built here in code;
// each piece moves by itself, so that it can fall on somebody.
import * as T from 'three'
import { V, PI, TAU, WOOD, CLOTH, METAL, LIGHT, STONE, GOLD } from '../../../geo.js'
import { build, shapes } from '../action/props.js'
import { gongBeam, gongDisc, gongFrame } from '../action/regional.js'
import { keg } from './soldats.js'

const timber = 0x8a5a31, dark = 0x5a3a24, pale = 0xb58653, rope = 0xc9b27c, red = 0xa8382e, cream = 0xeadbb4, iron = 0x4a4f57
const bar = (b, a, c, r, color, m = WOOD, k = 6) => b.pipe([a, c], r, color, m, k)

// The bell of the soup: a great bell hung in a gate of red wood, held by one
// rope tied to a post. The bell alone can swing, and one day come down.
export function belfry(parent, mat, p) {
  const root = build(parent, mat, p, (b) => {
    for (const s of [-1, 1]) {
      bar(b, V(s * 2, 0, 0), V(s * 1.72, 4.7, 0), 0.17, 0x8c2f27, WOOD, 9)
      for (const t of [-1, 1]) bar(b, V(s * 2.1, 0, t * 0.95), V(s * 1.84, 2.3, 0), 0.09, 0x742821)
      b.box(s * 2, 0.12, 0, 0.62, 0.24, 0.62, 0x6c6f76, 0.05, STONE)
    }
    b.box(0, 4.05, 0, 4.1, 0.2, 0.26, 0x742821, 0.04, WOOD)
    b.pipe([V(-2.75, 4.98, 0), V(-1.4, 4.74, 0), V(0, 4.68, 0), V(1.4, 4.74, 0), V(2.75, 4.98, 0)], 0.19, 0x5a241e, WOOD, 8)
    for (let i = 0; i < 9; i++) {
      const x = -2.4 + i * 0.6, y = 4.98 + 0.05 * Math.abs(i - 4)
      b.box(x, y, 0, 0.56, 0.1, 1.25, i % 2 ? 0x3d4653 : 0x465061, 0.03, STONE)
    }
    b.box(0, 4.36, -0.16, 1.5, 0.42, 0.06, 0x2e2622, 0.02, WOOD)
    // A bowl and its steam, painted on the sign: this bell announces the soup.
    b.lathe(0, 4.25, -0.2, [[0, 0.08], [0.1, 0.17], [0.13, 0.17]], cream, CLOTH, 12)
    for (const s of [-1, 0, 1]) b.pipe([V(s * 0.09, 4.4, -0.2), V(s * 0.09 + 0.03, 4.46, -0.2), V(s * 0.09 - 0.02, 4.53, -0.2)], 0.012, cream, CLOTH, 4)
  })
  const hung = new T.Group()
  hung.position.y = 3.98
  root.add(hung)
  build(hung, mat, {}, (b) => {
    b.lathe(0, -2.46, 0, [[0, 0.98], [0.1, 1], [0.24, 0.93], [0.75, 0.8], [1.4, 0.72], [1.8, 0.58], [2, 0.34], [2.06, 0.06]], 0xa8823f, GOLD, 24)
    for (const [y, r] of [[-2.22, 0.95], [-1.72, 0.82], [-0.98, 0.73]]) b.lathe(0, y, 0, [[0, r], [0.07, r + 0.02], [0.13, r - 0.02]], 0x79602c, METAL, 24)
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12
      b.ball(0.745 * Math.sin(a), -1.25, 0.745 * Math.cos(a), 0.06, 0.06, 0.06, 0xd0a955, GOLD, 6)
    }
    b.ring(0, -0.3, 0, 0.15, 0.17, 0.045, iron, METAL, 14, 6)
  })
  const line = build(root, mat, {}, (b) => {
    b.pipe([V(0, 3.86, 0), V(0, 4.22, 0.1), V(1.7, 4.3, 0.2), V(2.9, 0.95, 0.5)], 0.035, rope, CLOTH, 5)
  })
  const post = build(root, mat, { x: 2.9, z: 0.5 }, shapes.post)
  let swing = 0, speed = 0, drop = null
  return {
    root, hung, line, post,
    // Height of the thing itself, for the camera, its note, and where the last
    // person to want it stands. walls: what stops a passer-by, at ground level.
    heart: 2.6, tone: 330, thud: 98, dust: 0x8c2f27, under: p, reach: [0.95, 0.95],
    walls: [-2, 2].map((x) => ({ x, z: 0, w: 0.32, d: 0.32, h: 2.4 })),
    hit(k = 1) { speed += 2.4 * k },
    // Lets go: the bell falls straight down and stays there, mouth on the ground.
    fall(done) {
      line.visible = false
      drop = { v: 0, done }
    },
    get down() { return drop !== null && !drop.done },
    update(dt) {
      if (drop) {
        if (!drop.done) return
        drop.v += 24 * dt
        hung.position.y -= drop.v * dt
        hung.rotation.x *= Math.exp(-dt * 9)
        if (hung.position.y <= 2.47) {
          hung.position.y = 2.47
          hung.rotation.x = 0
          const { done } = drop
          drop.done = null
          done()
        }
        return
      }
      speed += (-swing * 9 - speed * 0.7) * dt
      swing += speed * dt
      hung.rotation.x = Math.max(-0.5, Math.min(0.5, swing * 0.3))
    },
  }
}

// The same office held by a gong: a bronze disc on two ropes between pit props.
// The props stay, the disc and its ropes swing, and lie down on somebody.
export function gongPost(parent, mat, p) {
  const root = build(parent, mat, p, gongFrame), hung = new T.Group(), tilt = new T.Group()
  hung.position.y = gongBeam
  root.add(hung)
  // Turns around its own lower rim once it has come down.
  const low = 0.6 - gongBeam
  tilt.position.y = low
  hung.add(tilt)
  build(tilt, mat, {}, (b) => b.place(0, -gongBeam - low, 0, [0, 0, 0], gongDisc))
  // The rope that holds everything goes over the beam and down to a post.
  const line = build(root, mat, {}, (b) => {
    for (const s of [-1, 1]) b.pipe([V(s * 0.6, 3.26, 0.02), V(s * 0.6 + 0.5, 3.29, 0.06), V(2.05, 3.27, 0.12), V(2.9, 0.95, 0.5)], 0.03, rope, CLOTH, 6)
  })
  const post = build(root, mat, { x: 2.9, z: 0.5 }, shapes.post)
  const s = Math.sin(p.yaw ?? 0), c = Math.cos(p.yaw ?? 0)
  let swing = 0, speed = 0, drop = null, lid = 0
  return {
    root, hung, line, post,
    heart: 1.62, tone: 98, thud: 65, dust: 0xa9793a, under: { ...p, x: p.x - s * 0.95, z: p.z - c * 0.95 }, reach: [1.15, 0.75],
    walls: [{ x: -1.62, z: 0, w: 0.2, d: 1.05, h: 3.1 }, { x: 1.62, z: 0, w: 0.2, d: 1.05, h: 3.1 }, { x: 0, z: 0, w: 1, d: 0.14, h: 2.6 }],
    hit(k = 1) { speed += 2.4 * k },
    // The ropes slip: the disc lands on its rim, thinks about it, then lies down
    // towards the street like a lid. Whoever stands there props up the far edge.
    fall(done) {
      line.visible = false
      drop = { v: 0, turn: 0.35, done }
    },
    // Many hands under the rim: the lid comes up again, from 0 (flat) to 1.
    raise(k) { lid = k },
    get down() { return drop !== null && !drop.done },
    update(dt) {
      if (drop) {
        hung.rotation.x *= Math.exp(-dt * 9)
        const floor = gongBeam - 0.6
        if (hung.position.y > floor) {
          drop.v += 20 * dt
          hung.position.y = Math.max(floor, hung.position.y - drop.v * dt)
        } else if (drop.done === null) {
          const up = -1.93 + 0.95 * lid
          tilt.rotation.x += (up - tilt.rotation.x) * (1 - Math.exp(-dt * 3.2))
          tilt.position.y = low + 0.72 * Math.min(1, Math.max(0, (-tilt.rotation.x - 1.2) / 0.73))
        } else if (tilt.rotation.x > -1.93) {
          drop.turn += (0.6 + 9 * Math.sin(-tilt.rotation.x)) * dt
          tilt.rotation.x = Math.max(-1.93, tilt.rotation.x - drop.turn * dt)
          tilt.position.y = low + 0.72 * Math.min(1, Math.max(0, (-tilt.rotation.x - 1.2) / 0.73))
        } else if (drop.done) {
          const { done } = drop
          drop.done = null
          done()
        }
        return
      }
      speed += (-swing * 12 - speed * 0.55) * dt
      swing += speed * dt
      hung.rotation.x = Math.max(-0.42, Math.min(0.42, swing * 0.3))
    },
  }
}

// What the street defends, and what a quest may ask for instead:
//   props: 'iwa'   or   props: { cloche: 'gong' }
export const presets = { iwa: { cloche: 'gong' } }
export const models = { cloche: { cloche: belfry, gong: gongPost } }
export function alarm(props, parent, mat, p) {
  const wanted = (typeof props === 'string' ? presets[props] : props)?.cloche
  return (models.cloche[wanted] ?? belfry)(parent, mat, p)
}

// The barricade is the furniture of the whole street: sideboards, tables, a
// wheel, a bathtub. In the middle, two real doors that let friends through.
const pieces = [
  (b) => { // Hatsu's sideboard
    b.box(0, 0.62, 0, 1.7, 1.24, 0.56, 0x74452a, 0.04, WOOD)
    for (const s of [-1, 1]) {
      b.box(s * 0.41, 0.66, -0.29, 0.7, 0.84, 0.04, 0x9a6540, 0.02, WOOD)
      b.ball(s * 0.12, 0.66, -0.33, 0.035, 0.035, 0.035, 0xd0a955, GOLD, 6)
    }
    b.box(0, 1.28, 0, 1.84, 0.08, 0.66, dark, 0.02, WOOD)
    for (let i = 0; i < 3; i++) b.lathe(-0.5 + i * 0.46, 1.32, 0, [[0, 0.07], [0.1, 0.14], [0.22, 0.12], [0.3, 0.06]], [0x3f6d78, cream, red][i], CLOTH, 10)
  },
  (b) => { // a table on its side, with a cart wheel
    b.box(0, 0.72, 0, 1.8, 1.34, 0.09, pale, 0.02, WOOD)
    for (const s of [-1, 1]) for (const y of [0.2, 1.2]) bar(b, V(s * 0.78, y, 0.04), V(s * 0.78, y, 0.74), 0.05, dark)
    b.place(0.2, 0.62, -0.2, [0.24, 0, 0], (q) => {
      q.ring(0, 0, 0, 0.58, 0.58, 0.06, dark, WOOD, 18, 5)
      for (let i = 0; i < 6; i++) bar(q, V(0, 0, 0), V(0.56 * Math.cos((i * TAU) / 6), 0.56 * Math.sin((i * TAU) / 6), 0), 0.032, timber, WOOD, 5)
    })
  },
  (b) => { // sacks, a barrel, a mattress
    b.place(-0.45, 0, 0.1, [0, 0, 0], shapes.barrel)
    for (const [x, y, z] of [[0.3, 0, 0], [0.75, 0, 0.1], [0.5, 0.36, 0.05]]) b.lathe(x, y, z, [[0, 0.3, 0.26], [0.18, 0.36, 0.3], [0.34, 0.24, 0.2], [0.4, 0.06]], 0xa39470, CLOTH, 10)
    b.place(0, 0.85, -0.34, [0.22, 0, 0.05], (q) => {
      q.box(0, 0, 0, 1.6, 0.95, 0.2, 0xdfd6c2, 0.09, CLOTH)
      for (const x of [-0.5, 0, 0.5]) q.box(x, 0, -0.105, 0.12, 0.92, 0.01, 0x5f7a96, 0, CLOTH)
    })
  },
  (b) => { // a bathtub on end, stakes in front
    b.lathe(0, 0, 0, [[0, 0.66, 0.42], [0.12, 0.7, 0.45], [0.8, 0.76, 0.5], [0.86, 0.8, 0.54]], 0x9a6b3c, WOOD, 16)
    for (const h of [0.16, 0.62]) b.lathe(0, h, 0, [[0, 0.735, 0.475], [0.06, 0.745, 0.48]], iron, METAL, 16)
    for (let i = 0; i < 4; i++) bar(b, V(-0.75 + i * 0.5, 0, 0.35), V(-0.7 + i * 0.5, 1.5, -0.75), 0.055, timber)
  },
]
export function barricade(parent, mat, road, d) {
  const at = road.at(d), { left, right } = road.width(d), root = new T.Group(), parts = []
  parent.add(root)
  const gap = Math.min(1.15, 0.45 * Math.min(left, right))
  for (const [side, wide] of [[-1, left], [1, right]]) {
    const n = Math.max(1, Math.round((wide - gap) / 1.85))
    for (let i = 0; i < n; i++) {
      const u = (side * (gap + ((i + 0.5) * (wide - gap)) / n)) / wide, p = road.at(d, u)
      const g = build(root, mat, { ...p, yaw: at.yaw + PI + (i % 2 ? 0.1 : -0.08) }, pieces[(i * 2 + (side > 0 ? 1 : 0)) % pieces.length])
      parts.push({ g, home: { ...p }, yaw: g.rotation.y, down: 0, seed: i * 1.7 + side })
    }
  }
  const leaves = [-1, 1].map((s) => {
    const p = road.at(d, (s * gap) / (s < 0 ? left : right)), hinge = new T.Group()
    hinge.position.set(p.x, p.y, p.z)
    hinge.rotation.y = at.yaw + PI
    root.add(hinge)
    // Seen from the attackers, the first leaf is on their right.
    build(hinge, mat, {}, (b) => {
      b.box(s * gap * 0.49, 0.95, 0, gap * 0.96, 1.7, 0.08, s > 0 ? 0x3f6d78 : 0x9a4a38, 0.02, WOOD)
      for (const y of [0.4, 1.5]) b.box(s * gap * 0.49, y, -0.05, gap * 0.9, 0.12, 0.04, dark, 0.01, WOOD)
      b.ball(s * gap * 0.84, 0.95, -0.09, 0.05, 0.05, 0.05, 0xd0a955, GOLD, 6)
    })
    return { hinge, s, base: hinge.rotation.y, open: 0 }
  })
  let shake = 0, left01 = 1
  return {
    root, parts, leaves,
    // How much of it still stands, 0 to 1: the pieces lie down one by one.
    set(k) { left01 = k },
    shock() { shake = 0.5 },
    update(dt, time, friend) {
      shake = Math.max(0, shake - dt)
      parts.forEach((o, i) => {
        const goal = i / parts.length >= left01 ? 1 : 0
        o.down += (goal - o.down) * (1 - Math.exp(-dt * 6))
        o.g.rotation.x = -1.32 * o.down + 0.06 * Math.sin(time * 40 + o.seed) * shake
        o.g.position.y = o.home.y - 0.12 * o.down
      })
      for (const l of leaves) {
        l.open += ((friend || left01 <= 0 ? 1 : 0) - l.open) * (1 - Math.exp(-dt * 10))
        l.hinge.rotation.y = l.base + l.s * 1.5 * l.open
      }
    },
  }
}

// Wooden perch over the barricade, when no roof offers itself.
export const perch = (parent, mat, p) => build(parent, mat, p, (b) => {
  for (const x of [-0.8, 0.8]) for (const z of [-0.8, 0.8]) bar(b, V(x * 1.12, 0, z * 1.12), V(x, 3.05, z), 0.075, timber)
  b.box(0, 3.05, 0, 2, 0.1, 2, pale, 0.02, WOOD)
  for (const s of [-1, 1]) {
    bar(b, V(s * 0.95, 0.6, -0.95), V(s * -0.85, 2.7, -0.85), 0.045, dark)
    bar(b, V(s * 0.92, 3.1, -0.92), V(s * 0.92, 3.9, -0.92), 0.05, timber)
  }
  bar(b, V(-0.92, 3.85, -0.92), V(0.92, 3.85, -0.92), 0.045, timber)
  for (let i = 0; i < 7; i++) bar(b, V(-0.3, 0.35 + i * 0.4, 1.02 - i * 0.02), V(0.3, 0.35 + i * 0.4, 1.02 - i * 0.02), 0.032, dark)
})

// The ram. It was ordered as a ram. The carver had never seen one.
export function goose(parent, mat, p = {}) {
  const root = build(parent, mat, p, (b) => {
    b.pipe([V(0, 1.05, 3.1), V(0, 1.05, -2.3)], [0.36, 0.42], 0xe7dfcd, WOOD, 14)
    for (const z of [-1.7, -0.3, 1.2, 2.6]) b.place(0, 1.05, z, [PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[0, 0.43], [0.12, 0.44]], iron, METAL, 14))
    // Neck, head, beak: furious.
    b.pipe([V(0, 1.1, -2.1), V(0, 1.5, -2.65), V(0, 2.02, -2.75), V(0, 2.3, -3.05)], [0.34, 0.27, 0.2, 0.2], 0xf4eee0, WOOD, 12)
    b.ball(0, 2.36, -3.12, 0.25, 0.23, 0.32, 0xf4eee0, WOOD, 12)
    b.pipe([V(0, 2.32, -3.34), V(0, 2.26, -3.62), V(0, 2.24, -3.84)], [0.17, 0.12, 0.05], 0xe8862c, METAL, 9)
    for (const s of [-1, 1]) {
      b.ball(s * 0.2, 2.42, -3.24, 0.062, 0.068, 0.05, 0x1f1a1a, METAL, 8)
      b.box(s * 0.19, 2.53, -3.27, 0.16, 0.035, 0.1, 0x7c4f2b, 0.01, WOOD)
      // Folded wings carved on the flanks, three rows of feathers.
      for (let j = 0; j < 3; j++) b.pipe([V(s * 0.4, 1.32 - j * 0.16, -1.5), V(s * 0.5, 1.3 - j * 0.16, 0), V(s * 0.38, 1.36 - j * 0.14, 1.7 - j * 0.3)], [0.05, 0.12, 0.03], j % 2 ? 0xd9cfb8 : 0xf4eee0, WOOD, 7)
      // One bar per carrier, where their hands are.
      for (const z of [-1.9, -0.55, 0.8, 2.15]) bar(b, V(s * 0.3, 0.9, z), V(s * 1.22, 0.88, z), 0.04, dark)
    }
    b.pipe([V(0, 1.2, 2.9), V(0, 1.55, 3.35)], [0.3, 0.06], 0xf4eee0, WOOD, 9)
  })
  const wheels = [-1.4, 1.7].flatMap((z) => [-1, 1].map((s) => {
    const w = build(root, mat, { x: s * 0.72, y: 0.56, z }, shapes.wheel)
    w.visible = false
    return w
  }))
  return {
    root,
    rolling(on) { for (const w of wheels) w.visible = on },
    turn(metres) { for (const w of wheels) w.rotation.x -= metres / 0.6 },
  }
}

// The siege tower: three floors of timber, hides on the front, a drawbridge.
export const towerHeight = 8.6
export function siegeTower(parent, mat, p) {
  const root = new T.Group()
  root.position.set(p.x, p.y, p.z)
  root.rotation.y = p.yaw
  parent.add(root)
  // Leans around the back of its base, away from the bell.
  const lean = new T.Group()
  lean.position.z = 1.5
  root.add(lean)
  build(lean, mat, { z: -1.5 }, (b) => {
    for (const x of [-1, 1]) for (const z of [-1, 1]) bar(b, V(x * 1.55, 0.5, z * 1.45), V(x * 1.12, towerHeight, z * 1.02), 0.13, timber, WOOD, 7)
    for (let i = 0; i < 4; i++) {
      const y = 0.75 + i * 2.55, k = 1.5 - i * 0.13
      b.box(0, y, 0, k * 2.1, 0.14, k * 1.95, i === 3 ? pale : dark, 0.03, WOOD)
      for (const s of [-1, 1]) if (i < 3) {
        bar(b, V(s * k, y, -k * 0.94), V(-s * (k - 0.13), y + 2.55, -(k - 0.13) * 0.94), 0.06, dark)
        bar(b, V(s * k, y, -k * 0.94), V(s * (k - 0.13), y + 2.55, (k - 0.13) * 0.94), 0.06, dark)
      }
    }
    // Hides nailed on the front, in uneven patches.
    for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) {
      const y = 1.35 + j * 1.18, k = 1.44 - j * 0.07
      b.place((i - 1) * k * 0.66, y, -k * 0.99 - 0.06, [0.05, 0, 0.05 * Math.sin(i * 4 + j * 7)], (q) => q.box(0, 0, 0, k * 0.68, 1.22, 0.05, [0x7a5638, 0x8f6a45, 0x694628, 0x9c7c58][(i * 2 + j) % 4], 0.02, CLOTH))
    }
    for (let i = 0; i < 8; i++) {
      const a = -1.1 + i * 0.315
      b.box(a, towerHeight + 0.28, -1.02, 0.25, 0.7, 0.08, pale, 0.02, WOOD)
    }
    for (let i = 0; i < 15; i++) bar(b, V(-0.34, 0.9 + i * 0.5, 1.5 - i * 0.027), V(0.34, 0.9 + i * 0.5, 1.5 - i * 0.027), 0.035, pale)
    b.place(0.9, towerHeight, 0.8, [0, 0.4, 0], (q) => shapes.banner(q, red, cream))
  })
  const bridge = new T.Group()
  bridge.position.set(0, 6, -1.32 - 1.5)
  lean.add(bridge)
  build(bridge, mat, {}, (b) => {
    b.box(0, 1.2, 0, 1.9, 2.4, 0.12, dark, 0.02, WOOD)
    for (const y of [0.3, 1.1, 1.9]) b.box(0, y, -0.08, 1.96, 0.14, 0.06, iron, 0.01, METAL)
  })
  const wheels = [-1, 1].flatMap((x) => [-1, 1].map((z) => {
    const w = build(root, mat, { x: x * 1.72, y: 0.62, z: z * 1.05 }, shapes.wheel)
    w.scale.setScalar(1.08)
    return w
  }))
  return {
    root, lean, bridge, wheels,
    roll(metres) { for (const w of wheels) if (w.visible) w.rotation.x -= metres / 0.62 },
    // A lost wheel lies down beside the tower.
    loseWheel(i) {
      const w = wheels[i % wheels.length]
      w.rotation.set(0, 0, PI / 2)
      w.position.set(w.position.x * 1.6, 0.1, w.position.z * 1.5)
    },
  }
}

// Small things carried, set, or left behind.
export const gear = {
  net(b) { b.place(0, 0, 0, [0, 0, 0], shapes.net) },
  jar(b) {
    b.lathe(0, 0, 0, [[0, 0.16], [0.12, 0.27], [0.36, 0.3], [0.52, 0.2], [0.58, 0.13], [0.66, 0.16]], 0x9b5a34, STONE, 14)
    b.lathe(0, 0.3, 0, [[0, 0.302], [0.09, 0.296]], 0xe0b04a, CLOTH, 14)
  },
  roll(b) {
    b.pipe([V(-0.75, 0.2, 0), V(0.75, 0.2, 0)], 0.2, 0x8d8778, CLOTH, 12)
    for (const x of [-0.4, 0.4]) b.place(x, 0.2, 0, [0, PI / 2, 0], (q) => q.ring(0, 0, 0, 0.21, 0.21, 0.025, rope, CLOTH, 14, 4))
  },
  logs(b) { shapes.logs(b) },
  // Shelf where the street lends what it has.
  stand(b) {
    for (const x of [-0.9, 0.9]) for (const z of [-0.35, 0.35]) bar(b, V(x, 0, z), V(x, z > 0 ? 2.15 : 1.9, z), 0.05, dark)
    b.box(0, 0.55, 0, 1.95, 0.07, 0.8, timber, 0.015, WOOD)
    b.place(0, 2.05, 0, [0.32, 0, 0], (q) => {
      for (let i = 0; i < 6; i++) q.box(-0.87 + i * 0.348, 0, 0, 0.35, 0.03, 1.15, i % 2 ? cream : red, 0, CLOTH)
    })
  },
  ladder(b) {
    for (const s of [-1, 1]) bar(b, V(-3.6, 0, s * 0.28), V(3.6, 0, s * 0.28), 0.05, pale)
    for (let i = 0; i < 14; i++) bar(b, V(-3.4 + i * 0.52, 0, -0.28), V(-3.4 + i * 0.52, 0, 0.28), 0.032, timber, WOOD, 5)
  },
  // Earth raised by somebody who digs without discretion.
  mound(b) {
    b.lathe(0, -0.1, 0, [[0, 0.95], [0.18, 0.8], [0.36, 0.45], [0.46, 0.08]], 0x7b6148, STONE, 11, (p, a, j) => { p.x *= 1 + 0.12 * Math.sin(a * 5 + j) })
    for (let i = 0; i < 7; i++) b.ball(0.75 * Math.cos(i * 2.4), 0.1 + (i % 3) * 0.08, 0.75 * Math.sin(i * 2.4), 0.13, 0.1, 0.12, i % 2 ? 0x8a7058 : 0x685039, STONE, 6)
  },
  table(b) {
    b.box(0, 0.62, 0, 4.4, 0.1, 1.1, pale, 0.02, WOOD)
    for (const x of [-1.9, 1.9]) for (const z of [-0.4, 0.4]) bar(b, V(x, 0, z), V(x * 0.97, 0.6, z), 0.055, dark)
    for (let i = 0; i < 8; i++) b.lathe(-1.75 + i * 0.5, 0.67, i % 2 ? 0.3 : -0.3, [[0, 0.06], [0.07, 0.13], [0.1, 0.135]], i % 3 ? 0x3f6d78 : red, CLOTH, 10)
  },
  pot(b) {
    b.lathe(0, 0, 0, [[0, 0.22], [0.1, 0.4], [0.4, 0.46], [0.62, 0.4], [0.68, 0.44]], iron, METAL, 16)
    b.lathe(0, 0.6, 0, [[0, 0.4], [0.02, 0.1]], 0xd9a55a, CLOTH, 14)
    for (const s of [-1, 1]) b.ring(s * 0.46, 0.45, 0, 0.09, 0.09, 0.022, iron, METAL, 10, 5)
    bar(b, V(0.1, 0.5, 0), V(0.42, 1.12, 0.1), 0.028, timber)
  },
  leeks(b) {
    b.box(0, 0, 0, 0.42, 0.26, 0.3, 0xb98f52, 0.04, WOOD)
    for (let i = 0; i < 5; i++) {
      const x = -0.15 + i * 0.075, lean = (i - 2) * 0.06
      b.pipe([V(x, 0.05, 0), V(x + lean, 0.42, 0.02)], [0.03, 0.026], cream, CLOTH, 6)
      b.pipe([V(x + lean, 0.4, 0.02), V(x + lean * 2.4, 0.78, 0.05 * (i % 2 ? 1 : -1))], [0.034, 0.008], 0x5f9a4c, CLOTH, 6)
    }
  },
  // Things the neighbours throw: a wardrobe, unhappy to be here.
  wardrobe(b) {
    b.box(0, 0.46, 0, 1.9, 0.92, 0.8, 0x74452a, 0.04, WOOD)
    b.box(-0.03, 0.94, 0, 1.7, 0.05, 0.68, 0x9a6540, 0.02, WOOD)
    b.box(1, 0.46, 0, 0.12, 1.02, 0.92, dark, 0.03, WOOD)
    b.ball(0.2, 0.99, 0.1, 0.045, 0.045, 0.045, 0xd0a955, GOLD, 6)
    b.box(-0.55, 0.98, 0.2, 0.5, 0.04, 0.4, 0x5f7a96, 0.02, CLOTH)
  },
  // A spy's idea of a disguise.
  sandals(b) {
    for (const s of [-1, 1]) {
      b.pipe([V(s * 0.13, 0.2, 0), V(s * 0.13, 0.04, 0)], 0.055, cream, CLOTH, 7)
      b.box(s * 0.13, 0.03, -0.06, 0.12, 0.05, 0.28, 0xd2b06a, 0.015, CLOTH)
    }
  },
  sparrow(b) {
    b.ball(0, 0.09, 0, 0.07, 0.07, 0.1, 0x8a5f3d, CLOTH, 9)
    b.ball(0, 0.17, -0.07, 0.052, 0.05, 0.052, 0x6d4529, CLOTH, 8)
    b.pipe([V(0, 0.17, -0.115), V(0, 0.16, -0.155)], [0.014, 0.003], 0x3a3030, METAL, 5)
    b.pipe([V(0, 0.09, 0.08), V(0, 0.11, 0.2)], [0.03, 0.02], 0x5a3a24, CLOTH, 5)
    for (const s of [-1, 1]) b.pipe([V(s * 0.065, 0.12, -0.03), V(s * 0.08, 0.08, 0.1)], [0.03, 0.01], 0x9c7450, CLOTH, 5)
  },
  // The captain's standard: taller than anybody, and used as a hammer.
  standard(b, color = red) {
    bar(b, V(0, 0, 0), V(0, 3.5, 0), 0.05, 0x2f2722, WOOD, 8)
    b.lathe(0, -0.06, 0, [[0, 0.02], [0.12, 0.13], [0.3, 0.13], [0.36, 0.06]], 0xc99a45, GOLD, 10)
    b.lathe(0, 3.45, 0, [[0, 0.05], [0.08, 0.1], [0.3, 0.012]], 0xc99a45, GOLD, 9)
    bar(b, V(-0.06, 3.3, 0), V(1, 3.3, 0), 0.03, 0x2f2722)
    for (let j = 0; j < 6; j++) {
      const y = 3.28 - j * 0.29, z = (k) => 0.07 * Math.sin(j * 0.9 + k * 2)
      for (let i = 0; i < 3; i++) {
        const a = 0.05 + i * 0.31, c = i === 1 ? cream : color
        b.face(V(a, y, z(i)), V(a, y - 0.29, z(i + 0.5)), V(a + 0.31, y - 0.29, z(i + 1.5)), V(a + 0.31, y, z(i + 1)), c, CLOTH)
        b.face(V(a + 0.31, y, z(i + 1)), V(a + 0.31, y - 0.29, z(i + 1.5)), V(a, y - 0.29, z(i + 0.5)), V(a, y, z(i)), c, CLOTH)
      }
    }
  },
}
export const piece = (parent, mat, p, draw) => build(parent, mat, p, draw)
export const lantern = (parent, mat, p) => build(parent, mat, p, (b) => shapes.lantern(b))
export { brazier } from '../action/props.js'

// Powder kegs in flight: one instance each, and a spark on every lit fuse.
export function kegs(ground, mat, count) {
  const set = ground.troop(mat, count, keg)
  const sparks = ground.troop(mat, count, (b) => {
    b.lathe(0, 0.5, 0, [[0, 0.03], [0.05, 0.075], [0.12, 0.05], [0.22, 0.004]], 0xffd070, LIGHT, 7)
  })
  return {
    set(i, p, lit, time) {
      set.set(i, p)
      if (lit) sparks.set(i, { ...p, scale: 0.9 + 0.35 * Math.sin(time * 31 + i) })
      else sparks.hide(i)
    },
    hide(i) {
      set.hide(i)
      sparks.hide(i)
    },
  }
}
