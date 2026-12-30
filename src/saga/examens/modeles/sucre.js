import { Batch, V, PI, CLOTH, STONE, WOOD, SOIL, tint, sin, cos } from '../../../geo.js'
import { wild } from './vallon.js'

// What one steals from a sergeant: a linen bag of sugar tied with a red cord, the
// lumps it holds, and the biscuit that was in a pocket.
const lin = 0xe9dcc0, corde = 0xb8433f
export function sac(parent, mat) {
  const b = new Batch(), n = 22, pli = (j, i) => 1 + (j > 4 ? 0.13 * sin(i * 2.6) : 0.035 * sin(i * 1.9 + j))
  const profil = [[0, 0.001], [0.002, 0.075], [0.03, 0.118], [0.09, 0.132], [0.15, 0.112], [0.19, 0.062], [0.205, 0.036], [0.225, 0.05], [0.262, 0.078], [0.268, 0.06]]
  b.skin(profil.map(([y, r], j) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI; return V(r * pli(j, i) * sin(a), y + (j > 7 ? 0.008 * sin(i * 2.6) : 0), r * pli(j, i) * cos(a)) })), (j, i) => tint(lin, 0.86 + 0.2 * wild(j * 7 + i)), CLOTH, true, true)
  for (const y of [0.2, 0.209]) b.pipe(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * 2 * PI; return V(0.042 * sin(a), y + 0.003 * sin(a * 3), 0.042 * cos(a)) }), 0.006, corde, CLOTH, 6)
  for (const s of [-1, 1]) { b.pipe([V(0, 0.205, -0.042), V(s * 0.035, 0.224, -0.062), V(s * 0.05, 0.2, -0.072), V(s * 0.006, 0.202, -0.047)], 0.0045, corde, CLOTH, 6); b.pipe([V(0, 0.203, -0.044), V(s * 0.02, 0.17, -0.098), V(s * 0.03, 0.12, -0.13)], 0.0045, corde, CLOTH, 6) }
  // A square of sugar painted on it, so that nobody takes it for flour.
  b.place(0, 0.092, -0.131, [0.06, 0, 0.12], () => { b.box(0, 0, 0, 0.066, 0.066, 0.003, 0x7a4a2c, 0.004, CLOTH); b.box(0, 0, -0.002, 0.052, 0.052, 0.003, 0xfffdf4, 0.004, CLOTH) })
  return b.mesh(parent, mat)
}
export function morceau(parent, mat, k = 1) {
  const b = new Batch()
  b.box(0, 0, 0, 0.036 * k, 0.028 * k, 0.036 * k, 0xfffdf6, 0.005 * k, STONE)
  return b.mesh(parent, mat)
}
export function biscuit(parent, mat) {
  const b = new Batch(), c = 0xd2904a
  b.lathe(0, 0, 0, [[-0.009, 0.001], [-0.009, 0.044], [0, 0.05], [0.009, 0.044], [0.012, 0.02], [0.012, 0.001]], (i, j) => tint(c, 0.86 + 0.2 * wild(i + j * 3)), SOIL, 20)
  for (let i = 0; i < 8; i++) { const a = i * 2.4, r = 0.012 + 0.024 * wild(i); b.ball(r * sin(a), 0.012, r * cos(a), 0.007, 0.004, 0.007, 0x6b3a22, WOOD, 6) }
  return b.mesh(parent, mat)
}
