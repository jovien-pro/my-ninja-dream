import { DynamicDrawUsage } from 'three'
import { Batch, V, CLOTH, array, group } from '../../../geo.js'

// Cloth in the hand: a sheet, a coat, a curtain. `pose((u, v, p) => …)` puts
// every point where it belongs, u across and v down; the light follows.
export function etoffe(parent, mat, { n = 24, m = 16, endroit = 0xf4efe4, envers = endroit, mince = 0.003 } = {}) {
  const b = new Batch(), root = group(parent), teinte = (c, u, v) => (typeof c === 'function' ? c(u, v) : c)
  const plat = (dos) => array(n, (j) => array(m, (i) => V(dos ? 1 - i / (m - 1) : i / (m - 1), -j / (n - 1), 0)))
  b.skin(plat(false), (i, j) => teinte(endroit, i / (m - 1), j / (n - 1)), CLOTH, true, false)
  b.skin(plat(true), (i, j) => teinte(envers, 1 - i / (m - 1), j / (n - 1)), CLOTH, true, false)
  const mesh = b.mesh(root, mat), { position, normal } = mesh.geometry.attributes, pts = array(n * m, () => V()), a = V(), c = V(), k = n * m
  position.setUsage(DynamicDrawUsage)
  normal.setUsage(DynamicDrawUsage)
  mesh.frustumCulled = false
  const at = (i, j) => pts[Math.max(0, Math.min(n - 1, j)) * m + Math.max(0, Math.min(m - 1, i))]
  return {
    root,
    pose(f) {
      for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) f(i / (m - 1), j / (n - 1), pts[j * m + i])
      for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) {
        const p = pts[j * m + i], q = j * m + i, r = k + j * m + (m - 1 - i)
        a.subVectors(at(i + 1, j), at(i - 1, j)).cross(c.subVectors(at(i, j + 1), at(i, j - 1)))
        if (a.lengthSq() < 1e-14) a.set(0, 0, 1)
        a.normalize()
        position.setXYZ(q, p.x + a.x * mince, p.y + a.y * mince, p.z + a.z * mince)
        position.setXYZ(r, p.x - a.x * mince, p.y - a.y * mince, p.z - a.z * mince)
        normal.setXYZ(q, a.x, a.y, a.z)
        normal.setXYZ(r, -a.x, -a.y, -a.z)
      }
      position.needsUpdate = normal.needsUpdate = true
    },
    // A point of it, after `pose`: where a hand or a button goes.
    point: (u, v, out = V()) => out.copy(at(Math.round(u * (m - 1)), Math.round(v * (n - 1)))),
    show(on) { root.visible = on; return this },
  }
}
