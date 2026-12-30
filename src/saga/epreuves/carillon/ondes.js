import { BufferAttribute, BufferGeometry, Color, DoubleSide, Mesh, MeshBasicMaterial, Shape, ShapeGeometry } from 'three'
import { sin, cos, TAU } from '../../../geo.js'
import { outline } from './decor.js'
import { circle } from './regles.js'

// The rings of light. One mesh per sound: a pale trail on the ground, a bright
// crest and a low curtain of light above it, stronger on the side of the stone.
// The sign of the bell rides the crest, so that a ring always says whose it is.
const cols = 96
const rows = [[-1.5, 0.02, 0], [-0.45, 0.03, 0.2], [-0.07, 0.04, 0.95], [0.03, 0.05, 1], [0.03, 0.55, 0]]

export function waves(s, ground, y) {
  const live = new Set(), signs = {}
  const shape = (sign) => (signs[sign] ??= new ShapeGeometry(new Shape(outline(sign, 0.34).map(([a, b]) => ({ x: a, y: b })))))
  // aim: the living point it travels to. mask(x, z): 0 where something stops the sound.
  function wave({ from, sky, start, end, aim, color, sign, seen = Infinity, dashed = false, mask = null }) {
    const at = new Float32Array(cols * rows.length * 3), tint = new Float32Array(cols * rows.length * 4), index = []
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < cols; i++) {
      if (dashed && i % 8 > 3) continue
      const a = j * cols + i, b = j * cols + ((i + 1) % cols)
      index.push(a, b, b + cols, a, b + cols, a + cols)
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(at, 3))
    geometry.setAttribute('color', new BufferAttribute(tint, 4))
    geometry.setIndex(index)
    const material = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide }), mesh = new Mesh(geometry, material)
    mesh.frustumCulled = false
    mesh.renderOrder = 3
    s.root.add(mesh)
    const flag = sign && s.glow(shape(sign), color, 0.95), core = sign && s.glow(shape(sign), 0xffffff, 0.95, flag)
    if (core) {
      core.scale.setScalar(0.55)
      core.position.z = 0.02
      flag.renderOrder = 4
      core.renderOrder = 5
    }
    const hue = new Color(color), pale = hue.clone().lerp(new Color(0xffffff), 0.55), w = {
      step(now, eye) {
        const age = now - start, { x, z, r } = circle(from, sky, age), flat = (from.h || 0) > 0 && r === 0
        const fade = Math.max(0, Math.min(1, age * 5, (end + 0.9 - age) / 0.9)) * (age > seen ? Math.max(0, 1 - (age - seen) * 2.5) : 1)
        mesh.visible = fade > 0 && !flat
        const way = Math.atan2(aim.x - x, aim.z - z)
        for (let i = 0; i < cols; i++) {
          const a = (i * TAU) / cols, u = sin(a), v = cos(a), face = 0.32 + 0.68 * Math.max(0, cos(a - way)) ** 3
          const shade = mask ? mask(x + r * u, z + r * v) : 1
          rows.forEach(([d, up, alpha], j) => {
            const q = Math.max(0, r + d), n = j * cols + i, px = x + q * u, pz = z + q * v, c = j > 1 && j < 4 ? pale : hue
            at[n * 3] = px
            at[n * 3 + 1] = ground.soft(px, pz, y) + up * (j === 4 ? 0.5 + 0.5 * face : 1)
            at[n * 3 + 2] = pz
            tint[n * 4] = c.r * 1.5
            tint[n * 4 + 1] = c.g * 1.5
            tint[n * 4 + 2] = c.b * 1.5
            tint[n * 4 + 3] = alpha * face * fade * shade
          })
        }
        geometry.attributes.position.needsUpdate = geometry.attributes.color.needsUpdate = true
        if (flag) {
          flag.visible = mesh.visible && age < end + 0.05
          const reach = Math.min(r, Math.hypot(aim.x - x, aim.z - z))
          flag.position.set(x + reach * sin(way), y + 0.62 + 0.05 * sin(now * 9), z + reach * cos(way))
          if (eye) flag.rotation.set(0, Math.atan2(eye.x - flag.position.x, eye.z - flag.position.z), 0)
          flag.material.opacity = core.material.opacity = 0.95 * fade
        }
        return age < end + 0.9
      },
      clear() {
        live.delete(w)
        geometry.dispose()
        material.dispose()
        mesh.removeFromParent()
        flag?.removeFromParent()
      },
    }
    live.add(w)
    return w
  }
  return {
    wave,
    step(now, eye) { for (const w of [...live]) if (!w.step(now, eye)) w.clear() },
    get count() { return live.size },
    clear() {
      for (const w of [...live]) w.clear()
      for (const g of Object.values(signs)) g.dispose()
    },
  }
}
