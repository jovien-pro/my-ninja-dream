import * as T from 'three'
import { clamp, sin } from '../../geo.js'

// Small lights for what can be examined, a mark over whoever has something to
// say, a ring on the ground where the next step happens. Shared shapes, reused
// meshes, nothing created per frame.
const tints = { main: 0xffb52e, side: 0x5fe0d0, bond: 0xc79bff, secret: 0xfff1cf, met: 0x8dffb4 }
export function signs(root) {
  const gem = new T.OctahedronGeometry(0.1), ring = new T.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2)
  const paint = new Map(), pool = { gem: [], ring: [] }, used = { gem: 0, ring: 0 }
  const material = (kind, soft) => {
    const key = kind + soft
    if (!paint.has(key)) paint.set(key, new T.MeshBasicMaterial({ color: new T.Color(tints[kind] || tints.main).multiplyScalar(soft ? 1.4 : 2.4), transparent: true, opacity: soft ? 0.5 : 0.95, depthWrite: false, side: T.DoubleSide }))
    return paint.get(key)
  }
  function take(shape) {
    const list = pool[shape], i = used[shape]++
    if (!list[i]) {
      list[i] = new T.Mesh(shape === 'gem' ? gem : ring)
      list[i].renderOrder = 3
      root.add(list[i])
    }
    list[i].visible = true
    return list[i]
  }
  return {
    begin() { used.gem = used.ring = 0 },
    // at: world metres. kind: main, side, bond, secret, met
    glint(at, y, kind, time, range, size = 1) {
      const m = take('gem'), beat = 0.5 + 0.5 * sin(time * 2.6 + at.x)
      m.material = material(kind, false)
      m.position.set(at.x, y + 0.06 * sin(time * 1.7 + at.z), at.z)
      m.rotation.y = time * 1.3
      m.scale.set(0.8, 1.5, 0.8).multiplyScalar(size * (0.75 + 0.35 * beat) * clamp((46 - range) / 8))
    },
    ring(at, y, r, kind, time) {
      const m = take('ring')
      m.material = material(kind, true)
      m.position.set(at.x, y + 0.05, at.z)
      m.scale.setScalar(r * (1 + 0.03 * sin(time * 2)))
    },
    end() {
      for (const shape of ['gem', 'ring']) for (let i = used[shape]; i < pool[shape].length; i++) pool[shape][i].visible = false
    },
    dispose() {
      gem.dispose()
      ring.dispose()
      for (const m of paint.values()) m.dispose()
      for (const list of Object.values(pool)) for (const m of list) m.removeFromParent()
    },
  }
}
