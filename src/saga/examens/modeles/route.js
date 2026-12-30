import { Batch, V, STONE, WOOD, CLOTH, GOLD, array, tint, group } from '../../../geo.js'
import { canne, ligature } from './decor.js'

// The south road, ready for the game: chalk on the paving, and stakes with a rag
// so that nobody argues about where the line is.
const wild = (i) => Math.sin(i * 91.7 + 1.3) * 0.5 + 0.5
export function craie(parent, mat, { z, x0 = -4, x1 = 4, y = () => 0 }) {
  const g = group(parent), b = new Batch(), n = Math.round((x1 - x0) / 0.42)
  // Two passes of a hand, never quite on top of each other.
  for (const pass of [0, 1]) for (let i = 0; i < n; i++) {
    if (wild(i * 3 + pass * 50 + z) < 0.1) continue
    const x = x0 + (i + 0.5) * ((x1 - x0) / n), w = 0.24 + 0.05 * wild(i + z), k = (pass - 0.5) * 0.05 + 0.03 * Math.sin(i * 0.7 + pass * 2)
    b.box(x, y(x, z) + 0.012, z + k, w * 2, 0.012, 0.045 + 0.03 * wild(i * 7 + pass), tint(0xf4f0e2, 0.94 + 0.06 * wild(i)), 0, STONE)
  }
  for (const [s, x] of [[-1, x0 - 0.15], [1, x1 + 0.15]]) {
    const h = y(x, z)
    canne(b, V(x, h - 0.1, z), V(x + s * 0.04, h + 0.86, z), 0.028, z + s)
    ligature(b, V(x + s * 0.03, h + 0.74, z), 0.04, 'y')
    const rag = array(6, (i) => array(4, (j) => V(x + s * (0.05 + i * 0.055), h + 0.8 - j * 0.055 - 0.02 * i, z + 0.022 * Math.sin(i * 1.4 + j + z))))
    b.skin(rag, tint(0xb8402c, 0.95), CLOTH, true, false)
    b.skin(rag.map((r) => [...r].reverse()), tint(0xb8402c, 0.78), CLOTH, true, false)
  }
  b.mesh(g, mat)
  return g
}
// Eight nails on a board, by the gate. `plante(i)` shows one more.
export function clous(parent, mat, { x, y, z, yaw = 0, n = 8 }) {
  const g = group(parent, x, y, z), b = new Batch()
  g.rotation.y = yaw
  b.box(0, 0, 0, 3.1, 0.62, 0.07, 0x7c4a2c, 0.02, WOOD)
  for (const s of [-1, 1]) b.box(0, s * 0.29, -0.02, 3.16, 0.07, 0.1, 0x5f3820, 0.02, WOOD)
  for (const s of [-1, 1]) canne(b, V(s * 1.3, -y - 0.1, 0.1), V(s * 1.3, 0.42, 0.06), 0.05, s + 4)
  const at = (i) => (i < n ? { x: (i - (n - 1) / 2) * 0.36, y: 0.2 } : { x: 1.36, y: -0.24 })
  for (let i = 0; i < n; i++) { const p = at(i); b.pipe([V(p.x, p.y, -0.03), V(p.x, p.y + 0.012, -0.11)], 0.011, 0xb9bec6, GOLD, 8); b.ball(p.x, p.y + 0.012, -0.112, 0.022, 0.022, 0.008, 0xcfd4da, GOLD, 8) }
  b.mesh(g, mat)
  const neuf = group(g), q = new Batch(), p = at(n)
  q.pipe([V(p.x, p.y, -0.03), V(p.x, p.y + 0.012, -0.11)], 0.011, 0xd9a64a, GOLD, 8)
  q.ball(p.x, p.y + 0.012, -0.112, 0.022, 0.022, 0.008, 0xf0c46a, GOLD, 8)
  q.mesh(neuf, mat)
  neuf.visible = false
  return { root: g, neuf, at }
}
