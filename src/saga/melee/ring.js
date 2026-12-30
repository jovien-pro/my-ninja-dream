import * as T from 'three'
import { Batch, CLOTH, WOOD, V, TAU, sin, cos, clamp, group, tint } from '../../geo.js'

// The edge of a contest: a straw rope laid on the ground, as around a wrestling
// ring, tied to short stakes. It follows the relief. A band of light wakes up
// along the rope where a fighter comes too close to it.
const steps = 144
export function ringView({ scene, light, floor }) {
  let root = null, glow = null, centre = null, angles = null

  function build(ring, level) {
    clear()
    root = group(scene, ring.x, 0, ring.z)
    centre = { x: ring.x, z: ring.z, radius: ring.radius }
    const b = new Batch()
    const at = (a, r, up = 0) => {
      const x = r * sin(a), z = r * cos(a)
      return V(x, floor(ring.x + x, ring.z + z, level) + up, z)
    }
    const path = Array.from({ length: steps + 1 }, (_, i) => at((i / steps) * TAU, ring.radius, 0.055))
    // Three strands twisted around each other rather than a plain tube.
    for (let s = 0; s < 3; s++) {
      const n = steps * 4
      const strand = Array.from({ length: n + 1 }, (_, i) => {
        const u = (i / n) * steps, j = Math.min(steps - 1, Math.floor(u)), k = u - j
        const a = (i / n) * TAU, w = (i / n) * TAU * Math.round(ring.radius * 5) + (s * TAU) / 3
        const q = path[j].clone().lerp(path[j + 1], k)
        q.x += sin(a) * cos(w) * 0.026
        q.z += cos(a) * cos(w) * 0.026
        q.y += sin(w) * 0.026
        return q
      })
      b.pipe(strand, 0.032, [0xd9bd7c, 0xc9a861, 0xe3cd95][s], CLOTH, 5)
    }
    const stakes = Math.max(8, Math.round(ring.radius * 1.5))
    for (let i = 0; i < stakes; i++) {
      const a = (i / stakes) * TAU, q = at(a, ring.radius + 0.075)
      b.lathe(q.x, q.y - 0.12, q.z, [[0, 0.04], [0.31, 0.037], [0.335, 0.03], [0.342, 0.004]], (_, j) => tint(0x7c5a38, [0.7, 1, 1.3, 1.4][j]), WOOD, 9)
      for (const h of [0.1, 0.118, 0.136]) b.place(q.x, q.y + h - 0.05, q.z, [Math.PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.044, 0.044, 0.0085, 0xb23a2c, CLOTH, 14, 5))
    }
    b.mesh(root, light.celMat)

    const g = new T.BufferGeometry(), p = [], idx = []
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * TAU
      for (const [r, up] of [[ring.radius - 0.02, 0.05], [ring.radius - 0.02, 0.62]]) {
        const q = at(a, r, up)
        p.push(q.x, q.y, q.z)
      }
      if (i < steps) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3)
    }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    angles = new T.Float32BufferAttribute(new Float32Array(p.length), 3).setUsage(T.DynamicDrawUsage)
    g.setAttribute('color', angles)
    g.setIndex(idx)
    glow = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }))
    glow.material.forceSinglePass = true
    glow.frustumCulled = false
    root.add(glow)
  }
  function clear() {
    root?.traverse((m) => {
      m.geometry?.dispose()
      if (m === glow) m.material.dispose()
    })
    root?.removeFromParent()
    root = glow = centre = null
  }
  return {
    show: build,
    clear,
    update(time, bodies) {
      if (!glow) return
      const near = bodies.map(({ x, z, mine }) => {
        const dx = x - centre.x, dz = z - centre.z
        return { a: Math.atan2(dx, dz), k: clamp(1 - (centre.radius - Math.hypot(dx, dz)) / 1.9), mine }
      }).filter((n) => n.k > 0)
      glow.visible = near.length > 0
      if (!glow.visible) return
      const pulse = 0.78 + 0.22 * sin(time * 9)
      for (let i = 0; i <= steps; i++) {
        let r = 0, g = 0, b = 0
        for (const { a, k, mine } of near) {
          const gap = Math.abs(Math.atan2(sin((i / steps) * TAU - a), cos((i / steps) * TAU - a))) * centre.radius
          const w = k * k * Math.exp(-gap * gap * 0.32) * pulse
          r += w * (mine ? 2.6 : 0.5)
          g += w * (mine ? 0.62 : 1.5)
          b += w * (mine ? 0.12 : 2.3)
        }
        angles.setXYZ(2 * i, r, g, b)
        angles.setXYZ(2 * i + 1, 0, 0, 0)
      }
      angles.needsUpdate = true
    },
    shift(delta) {
      if (!root) return
      root.position.add(delta)
      centre.x += delta.x
      centre.z += delta.z
    },
  }
}
