import { Batch, V, WOOD, LEAF, clamp, sin, cos, TAU, PI, group, tint } from '../../geo.js'

// What is left where someone stood an instant ago: a length of trunk with its
// bark, two sawn ends, a broken branch and some moss. It topples and rolls.
const long = 1.12
function build(scene, light) {
  const root = group(scene), b = new Batch()
  const wave = (a, y) => 1 + 0.045 * sin(a * 5 + y * 3) + 0.03 * sin(a * 11 - y * 7) + 0.02 * sin(a * 3 + y * 13)
  const rows = []
  const n = 26
  for (let j = 0; j <= 12; j++) {
    const y = -long / 2 + (long * j) / 12
    const r = 0.186 + 0.016 * (0.5 - j / 12) + (j === 0 || j === 12 ? -0.012 : 0)
    rows.push(Array.from({ length: n }, (_, i) => {
      const a = (i * TAU) / n, k = r * wave(a, y) * (i % 2 ? 1.026 : 0.972)
      return V(sin(a) * k + 0.018 * sin(y * 2.6), y, cos(a) * k)
    }))
  }
  b.skin(rows, (i, j) => tint(i % 2 ? 0x7a5130 : 0x4b2f1c, 0.86 + 0.24 * Math.abs(sin(i * 2.7 + j * 1.9))), WOOD)
  for (const s of [-1, 1]) {
    // Sapwood, heart and the rings between them, cut slightly out of true.
    const edge = rows[s < 0 ? 0 : 12]
    const disc = (k, lift) => edge.map((q) => V(q.x * k, q.y + s * lift + s * 0.03 * q.x, q.z * k))
    const bands = [1, 0.9, 0.74, 0.7, 0.52, 0.48, 0.3, 0.26, 0.09, 0.001]
    const cut = bands.map((k, j) => disc(k, 0.004 + 0.002 * j))
    b.skin(s < 0 ? cut.reverse() : cut, (i, j) => {
      const at = s < 0 ? bands.length - 1 - j : j
      return at === 0 ? 0x5c3a20 : at % 2 ? 0xd3a366 : 0xb27c43
    }, WOOD)
  }
  const stub = [V(0.15, 0.2, 0.06), V(0.25, 0.27, 0.1), V(0.33, 0.37, 0.115)]
  b.pipe(stub, [0.052, 0.04, 0.03], 0x5d3b22, WOOD, 9)
  b.ball(0.334, 0.374, 0.116, 0.027, 0.012, 0.027, 0xcf9d5f, WOOD, 8)
  for (let i = 0; i < 7; i++) {
    const a = 2.1 + i * 0.27, y = -0.36 + 0.13 * ((i * 5) % 7)
    b.ball(sin(a) * 0.185, y, cos(a) * 0.185, 0.05, 0.036, 0.05, i % 2 ? 0x6f8a3a : 0x566f2d, LEAF, 8)
  }
  b.mesh(root, light.celMat)
  root.visible = false
  return root
}

export function decoy({ scene, light, floor, smoke, audio }) {
  let log = null, age = 0, dir = 0, spin = 0, y = 0
  const place = V()
  return {
    show(p, yaw) {
      log ??= build(scene, light)
      place.copy(p)
      dir = yaw
      age = spin = 0
      log.visible = true
      log.scale.setScalar(1)
      smoke(V(p.x, p.y + 0.75, p.z), 0.6)
    },
    update(dt) {
      if (!log?.visible) return
      age += dt
      // Stands for a blink, falls the way the blow was going, then rolls a little.
      const fall = clamp((age - 0.12) / 0.42) ** 2
      const knock = age > 0.54 ? 0.075 * Math.exp(-(age - 0.54) * 7) * Math.abs(sin((age - 0.54) * 17)) : 0
      const roll = clamp((age - 0.5) / 0.7)
      const drift = 0.5 * long * sin((fall * PI) / 2) + 0.24 * (1 - (1 - roll) ** 2)
      spin = 1.4 * (1 - (1 - roll) ** 2)
      const x = place.x - sin(dir) * drift, z = place.z - cos(dir) * drift
      y = floor(x, z, place.y)
      log.position.set(x, y + knock + 0.19 + (long / 2 - 0.17) * cos((fall * PI) / 2), z)
      log.rotation.set(0, 0, 0)
      log.rotateY(dir)
      log.rotateX((-fall * PI) / 2 - knock)
      log.rotateY(spin)
      if (age - dt < 0.54 && age >= 0.54) audio.step?.()
      if (age > 2.2) {
        log.visible = false
        smoke(V(x, y + 0.25, z), 0.4)
      }
    },
    clear() { if (log) log.visible = false },
    shift(delta) { place.add(delta) },
  }
}
