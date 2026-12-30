import { WOOD, CLOTH, SOIL, TAU, tint } from '../../../geo.js'
import { craft, dice } from '../../../roomCraft.js'
import { V, T, LIGHT } from '../ruse/scene.js'
import { timber } from '../../../yardScenes.js'
import { GLAZE } from '../../../stallWares.js'
import { tokens } from './jetons.js'

// Small things that move through the trial: paper memories, letters on
// lanterns, heaps, and what the neighbour is so proud of.
const { sin, cos, exp } = Math
const paper = 0xffe3ae, pen = 0x4a5578, red = 0xb4402f

// A flat panel seen from both sides, with a little thickness.
function sheet(b, points, c, m = CLOTH) {
  for (const up of [1, -1]) {
    const n = b.p.length / 3, lift = V(0, 0.004 * up, 0)
    for (const p of points) b.add(p.clone().add(lift), V(0, up, 0), up > 0 ? c : tint(c, 0.8), m)
    for (let i = 2; i < points.length; i++) up > 0 ? b.idx.push(n, n + i - 1, n + i) : b.idx.push(n, n + i, n + i - 1)
  }
}
// One wing, folded once, written on like a letter. side: 1 right, -1 left.
function wing(b, side) {
  const at = (x, z, y = 0) => V(side * x, y, z), turn = (list) => (side > 0 ? list : list.reverse())
  sheet(b, turn([at(0, -0.1), at(0, 0.08), at(0.2, 0.05, 0.03), at(0.44, -0.3, 0.02), at(0.22, -0.26, 0.04)]), paper, LIGHT)
  sheet(b, turn([at(0, 0.02), at(0.02, 0.2), at(0.15, 0.34, 0.02), at(0.31, 0.24, 0.03), at(0.2, 0.05, 0.03)]), tint(paper, 0.86), LIGHT)
  for (let i = 0; i < 4; i++) b.pipe([at(0.1 + 0.055 * i, -0.17 - 0.025 * i, 0.042), at(0.13 + 0.05 * i, -0.02 - 0.05 * i, 0.044)], 0.007, pen, CLOTH, 4)
  for (let i = 0; i < 2; i++) b.pipe([at(0.08 + 0.07 * i, 0.12, 0.034), at(0.11 + 0.07 * i, 0.23, 0.032)], 0.006, pen, CLOTH, 4)
  b.pipe([at(0.02, -0.12), at(0.21, -0.27, 0.042), at(0.44, -0.3, 0.022)], 0.007, tint(paper, 0.6), CLOTH, 4)
}

// A memory: a letter folded into a butterfly, inside the ring of its own voice.
export function memory(s, p, best) {
  const g = new T.Group(), size = 1.35
  g.position.set(p.x, p.y, p.z)
  s.root.add(g)
  const insect = new T.Group()
  g.add(insect)
  const zero = { x: 0, y: 0, z: 0 }, wings = [-1, 1].map((side) => s.prop((b) => wing(b, side), zero, 0, insect))
  s.prop((b) => {
    b.pipe([V(0, 0, 0.17), V(0, 0.012, 0), V(0, 0.01, -0.14)], [0.012, 0.03, 0.02], red, CLOTH, 8)
    for (const k of [-1, 1]) b.pipe([V(k * 0.01, 0.01, -0.14), V(k * 0.05, 0.05, -0.24), V(k * 0.09, 0.045, -0.29)], [0.005, 0.004, 0.006], red, CLOTH, 4)
  }, zero, 0, insect)
  insect.scale.setScalar(size)
  // The voice: a ribbon around the butterfly, jagged when badly heard.
  const steps = 96, points = new Float32Array((steps + 1) * 6), shape = new T.BufferGeometry(), index = []
  shape.setAttribute('position', new T.BufferAttribute(points, 3))
  for (let i = 0; i < steps; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  shape.setIndex(index)
  const ribbon = s.glow(shape, 0x8fa6d8, 0.9, g), warm = new T.Color(0xffc861), cold = new T.Color(0x7f93c6), lost = new T.Color(0x59607c)
  ribbon.frustumCulled = false
  ribbon.layers.set(2)
  // Where its voice is clean: a thin ring on the ground, only once heard.
  const ring = s.glow(new T.RingGeometry(best - 0.05, best + 0.05, 80), 0xffcf70, 0.5, g)
  ring.rotation.x = -Math.PI / 2
  ring.layers.set(2)
  let shown = 1, heard = 0
  return {
    g, p: g.position, best,
    show(k) { shown = k },
    // clear and loud, 0 to 1. lean: where the wind carries the voice.
    update(dt, time, clear, loud, lean, floor) {
      heard += (clear - heard) * (1 - exp(-dt * 9))
      const beat = sin(time * (7 + 3 * loud) + best * 5)
      wings[0].rotation.z = -0.35 - 0.62 * beat
      wings[1].rotation.z = 0.35 + 0.62 * beat
      insect.position.y = 0.07 * sin(time * 2.1 + best * 3) - 0.035 * beat
      insect.rotation.y = 0.5 * sin(time * 0.6 + best)
      insect.scale.setScalar(size * Math.max(0.001, shown))
      const far = 0.86 + 0.1 * sin(time * 1.7)
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * TAU, rough = sin(a * 17 + time * 23) * sin(a * 7 - time * 31) + 0.7 * sin(a * 41 + time * 17)
        const y = (1 - heard) * 0.3 * rough * (0.35 + 0.65 * loud) + heard * 0.17 * sin(a * 6 + time * 4), r = far + 0.05 * (1 - heard) * rough
        const w = 0.018 + 0.03 * heard, x = r * sin(a) + lean.x * (0.45 + 0.4 * cos(a - 1)), z = r * cos(a) + lean.z * (0.45 + 0.4 * cos(a - 1))
        points.set([x, y - w, z, x, y + w, z], i * 6)
      }
      shape.attributes.position.needsUpdate = true
      ribbon.material.color.copy(loud > 0.15 ? cold : lost).lerp(warm, heard ** 2)
      ribbon.material.opacity = (0.25 + 0.65 * Math.max(heard, loud)) * shown
      ring.position.set(lean.x, floor - g.position.y + 0.06, lean.z)
      ring.material.opacity = 0.75 * Math.max(0, heard - 0.35) * shown
    },
    clear() {
      g.removeFromParent()
      g.traverse((o) => o.geometry?.dispose())
    },
  }
}

// A letter of the name, written on its lantern. Under those of the neighbour hangs
// a token (a radish, a scroll…), so that nobody needs to tell colours apart.
export function lettered(s, p, text, foreign) {
  const g = new T.Group()
  g.position.set(p.x, p.y, p.z)
  s.root.add(g)
  s.prop((b) => {
    craft(b).lantern(0, 0, 0, 0.27, foreign ? 0xe9d7a8 : 0xffbe5c, foreign ? null : red)
    if (foreign) b.place(0, -0.62, 0, [0.12, 0.6, 0.1], () => tokens[foreign](b, 0.95))
  }, { x: 0, y: 0, z: 0 }, 0, g)
  const sign = s.sign(text, { x: 0, y: 0, z: 0 }, { size: Math.min(0.86, 1.5 / Math.max(1, text.length)), up: 0, parent: g, color: '#3b1d12', back: '#00000000' })
  // Always on the side of the paper that faces the camera.
  for (const o of sign.g.children) o.onBeforeRender = (_, __, camera) => {
    const at = o.matrixWorld.elements, eye = camera.matrixWorld.elements, d = V(eye[12] - at[12], eye[13] - at[13], eye[14] - at[14]).setLength(0.3 * g.scale.x)
    for (const [i, k] of [d.x, d.y, d.z].entries()) at[12 + i] += k
  }
  const halo = s.glow(new T.RingGeometry(0.62, 0.72, 40), 0xffc861, 0.8, g)
  halo.rotation.x = -Math.PI / 2
  halo.layers.set(2)
  return {
    g, p: g.position, text, sign, halo,
    glow(k, near, floor) {
      halo.position.y = floor - g.position.y + 0.06
      halo.scale.setScalar(0.35 + 0.75 * k)
      halo.material.opacity = near ? 0.95 : 0.4
      halo.material.color.set(near ? 0xffe08a : 0x9fb0d8)
    },
    clear() {
      sign.clear()
      g.removeFromParent()
      g.traverse((o) => o.geometry?.dispose())
    },
  }
}

const autumn = [0xb5542a, 0xd18a2e, 0x8f3b2a, 0xc9a23a, 0x7b6a2e]
export function leaves(b, seed) {
  const roll = dice(seed)
  b.ball(0, 0.06, 0, 0.62, 0.3, 0.56, (i, j) => tint(autumn[(i * 3 + j) % 5], 0.62), SOIL, 14, (p, a) => { p.y = Math.max(p.y, -0.05) + 0.03 * sin(a * 5) })
  for (let i = 0; i < 74; i++) {
    const a = roll(0, TAU), r = 0.86 * Math.sqrt(roll(0, 1)), y = 0.05 + 0.31 * Math.max(0, 1 - (r / 0.72) ** 2), c = tint(autumn[i % 5], roll(0.85, 1.2)), l = roll(0.09, 0.15)
    b.place(r * sin(a), y, r * cos(a), [roll(-0.6, 0.6), roll(0, TAU), roll(-0.6, 0.6)], () => {
      sheet(b, [V(0, 0, -l), V(-l * 0.5, 0.012, -l * 0.2), V(-l * 0.36, 0.01, l * 0.5), V(0, 0, l), V(l * 0.36, 0.01, l * 0.5), V(l * 0.5, 0.012, -l * 0.2)], c)
      b.pipe([V(0, 0.006, l), V(0, 0.014, l * 1.5)], 0.006, tint(c, 0.6), WOOD, 4)
    })
  }
}
export function dune(b, seed) {
  const roll = dice(seed), lean = roll(-0.1, 0.1)
  b.lathe(0, 0, 0, [[0, 0.62], [0.06, 0.52], [0.15, 0.34], [0.22, 0.16], [0.24, 0.001]], (i, j) => tint(0xd8b173, 0.9 + 0.05 * j + 0.03 * sin(i * 2 + j)), SOIL, 26, (p, a) => {
    p.x += lean * p.y * 3
    p.x *= 1 + 0.12 * sin(a * 3 + seed)
    p.y += 0.008 * sin(a * 9 + p.y * 40)
  })
}
// The jar that a false memory brings in. Taller than a child, very full.
export function hoard(b, token) {
  const { jar } = craft(b)
  jar(0, 0, 0, 1.05, 0x5e7f74, { shape: 1, n: 34 })
  for (let i = 0; i < 9; i++) b.place(0.15 * sin(i * 2.4), 1.02 + 0.03 * (i % 3), 0.15 * cos(i * 2.4), [2.7 + 0.3 * sin(i), i, 0.4 * cos(i * 3)], () => tokens[token](b, 1.5))
  b.box(0, 0.52, 0.415, 0.34, 0.24, 0.012, 0xffedc9, 0.004, CLOTH)
  for (let i = 0; i < 3; i++) b.box(-0.08 + 0.08 * i, 0.52, 0.423, 0.014, 0.17, 0.004, 0x2b2a33, 0, CLOTH)
}
// The guest's cup: older than the others, with a bite taken out of its rim.
export function chipped(b) {
  const steps = 36, bite = (i) => Math.max(0, 1 - Math.abs(i - 4) / 2.6), clay = 0xa8744f, glaze = 0xd8a73e
  b.lathe(0, 0, 0, [[0, 0.046], [0.012, 0.05], [0.026, 0.062], [0.05, 0.071], [0.098, 0.075], [0.102, 0.072], [0.098, 0.068], [0.056, 0.062], [0.055, 0.001]],
    (i, j) => (j < 2 || (j > 2 && j < 7 && bite(i) > 0.2) ? clay : j < 4 ? glaze : j < 6 ? tint(glaze, 1.24) : j < 7 ? 0xf2e6cb : 0xb6b56a), GLAZE, steps,
    (p, a, j, i) => { if (j > 3 && j < 7) p.y -= 0.024 * bite(i) })
  b.pipe([V(0.052, 0.074, 0.055), V(0.056, 0.05, 0.046), V(0.047, 0.03, 0.044)], 0.0018, 0x5b3520, SOIL, 4)
}
// A cord above the back wall, where a name can hang. Its height at x.
export const cord = (x) => 3.24 - 0.2 * (1 - (x / 3.5) ** 2)
export function garland(b) {
  for (const k of [-3.5, 3.5]) {
    timber(b, V(k, 1.9, -2.66), V(k, 3.34, -2.5), 0.07, 0.07, 0x9a8a4a)
    b.pipe([V(k - 0.07, 2.2, -2.6), V(k, 2.24, -2.54), V(k + 0.07, 2.2, -2.6)], 0.016, 0xd8c79a, CLOTH, 5)
  }
  b.pipe(Array.from({ length: 15 }, (_, i) => V(i / 2 - 3.5, cord(i / 2 - 3.5), -2.5)), 0.013, 0xd8c79a, CLOTH, 5)
}
// Marks where an object goes: four corners of a frame, like an empty shadow.
export function frame(s, p, r = 0.5) {
  const g = new T.Group()
  g.position.set(p.x, p.y + 0.05, p.z)
  s.root.add(g)
  const parts = [0, 1, 2, 3].map((i) => {
    const m = s.glow(new T.RingGeometry(r - 0.06, r, 10, 1, (i * TAU) / 4 + 0.35, TAU / 4 - 0.7), 0x9fb4e6, 0.85, g)
    m.rotation.x = -Math.PI / 2
    m.layers.set(2)
    return m
  })
  return {
    g,
    show(v) { g.visible = v },
    tone(c, k = 0.85) { for (const m of parts) { m.material.color.set(c); m.material.opacity = k } },
    spin(time) { g.rotation.y = 0.25 * sin(time * 0.9) },
  }
}
