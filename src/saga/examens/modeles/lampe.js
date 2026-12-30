import { Batch, V, WOOD, METAL, CLOTH, group } from '../../../geo.js'
import { lampion } from './quartier.js'

// The lamp of whoever walks last: a paper lantern on a short stick, held low so
// that it lights the feet of the one before.
export function lampe(parent, mat) {
  const g = group(parent), b = new Batch()
  b.pipe([V(0, 0.02, 0.05), V(0, 0.03, -0.16), V(0, 0.015, -0.34)], [0.011, 0.01, 0.008], 0x6a4a30, WOOD, 7)
  b.pipe([V(0, 0.012, -0.335), V(0, -0.02, -0.34), V(0, -0.05, -0.335)], 0.003, 0x3c3a40, METAL, 5)
  b.mesh(g, mat)
  // The same paper twice, with the flame and without: brule(false) blows it out.
  const vive = group(g), morte = group(g), d = new Batch()
  lampion(b, 0, -0.2, -0.335, 0.11, 0xffcf7e)
  b.mesh(vive, mat)
  d.lathe(0, -0.35, -0.335, [[0, 0.05], [0.02, 0.066], [0.06, 0.1], [0.14, 0.112], [0.22, 0.1], [0.27, 0.066], [0.29, 0.05]], (k) => (k % 2 ? 0xb9a27c : 0xa8916c), CLOTH)
  for (const y of [-0.35, -0.062]) d.lathe(0, y - 0.012, -0.335, [[0, 0.054], [0.024, 0.054]], 0x4a3326, WOOD)
  d.mesh(morte, mat)
  morte.visible = false
  g.userData.brule = (on) => { vive.visible = on; morte.visible = !on }
  return g
}
