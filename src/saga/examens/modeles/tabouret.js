import { Batch, V, CLOTH, WOOD, PI, TAU, array, tint, group } from '../../../geo.js'
import { cord } from '../../epreuves/action/shapes.js'
import { mot } from './decor.js'

// A stool for one person, front row: a slice of trunk on three legs, fresh straw
// tied on top, and a strip of paper that says whose it is. Faces -z.
const bois = 0x8a5f3c, coeur = 0xcaa06a, paille = 0xdcbb6a, papier = 0xf4ecd6, fil = 0xb8402c
const wild = (i) => Math.sin(i * 91.7 + 2.1) * 0.5 + 0.5

export function tabouret(parent, mat, { x = 0, y = 0, z = 0, yaw = 0, nom = '' } = {}) {
  const root = group(parent, x, y, z), b = new Batch(), h = 0.4
  root.rotation.y = yaw
  // Legs, wedged through the seat: the end of each one shows on top.
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5, s = Math.sin(a), c = Math.cos(a)
    b.pipe([V(s * 0.2, 0, c * 0.2), V(s * 0.155, h * 0.5, c * 0.155), V(s * 0.11, h - 0.01, c * 0.11)], [0.02, 0.0265, 0.023], tint(bois, 0.9 + 0.08 * i), WOOD, 9)
    const d = a + TAU / 3
    b.pipe([V(s * 0.17, 0.13 + 0.02 * i, c * 0.17), V(Math.sin(d) * 0.17, 0.13 + 0.02 * i, Math.cos(d) * 0.17)], 0.011, tint(bois, 1.1), WOOD, 7)
  }
  // The slice: bark outside, never quite round.
  const n = 28, rond = (r, yy, k) => array(n + 1, (j) => { const a = (j / n) * TAU, q = r * (1 + k * (0.03 * Math.sin(a * 3 + 1) + 0.022 * Math.sin(a * 7))); return V(Math.sin(a) * q, yy, Math.cos(a) * q) })
  b.skin([rond(0.001, h - 0.055, 0), rond(0.18, h - 0.055, 1), rond(0.208, h - 0.045, 1), rond(0.214, h - 0.012, 1), rond(0.2, h + 0.002, 1), rond(0.19, h + 0.004, 1), rond(0.001, h + 0.004, 0)], (i, j) => (i < 4 ? tint(bois, 0.72 + 0.26 * wild(i * 5 + j)) : tint(coeur, 0.95 + 0.07 * wild(j))), WOOD, false, false)
  // Straw: a rope coiled into a cushion, a few stalks out of place.
  const tour = 5, pas = 26
  b.pipe(array(tour * pas + 1, (i) => { const t = i / (tour * pas), a = t * tour * TAU, r = 0.165 - 0.145 * t; return V(Math.sin(a) * r, h + 0.024 + 0.012 * t + 0.0016 * Math.sin(i * 2.4), Math.cos(a) * r) }), 0.0168, paille, CLOTH, 8)
  for (let i = 0; i < 14; i++) {
    const a = wild(i) * TAU, r = 0.13 + 0.05 * wild(i + 30), l = 0.05 + 0.05 * wild(i + 60)
    b.pipe([V(Math.sin(a) * r, h + 0.03, Math.cos(a) * r), V(Math.sin(a + 0.1) * (r + l * 0.6), h + 0.036 + 0.012 * wild(i + 9), Math.cos(a + 0.1) * (r + l * 0.6)), V(Math.sin(a + 0.22) * (r + l), h + 0.014, Math.cos(a + 0.22) * (r + l))], [0.0026, 0.0022, 0.0012], tint(paille, 1.08), CLOTH, 5)
  }
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.35; cord(b, [V(Math.sin(a) * 0.182, h + 0.006, Math.cos(a) * 0.182), V(Math.sin(a) * 0.168, h + 0.047, Math.cos(a) * 0.168), V(Math.sin(a) * 0.13, h + 0.05, Math.cos(a) * 0.13)], 0.0045, fil) }
  // The strip, held by a thread around the seat. It curls at the bottom.
  const w = 0.3, haut = 0.17, z0 = -0.222
  cord(b, [V(-0.1, h - 0.02, z0 + 0.03), V(-0.12, h - 0.045, z0 - 0.004), V(0, h - 0.05, z0 - 0.012), V(0.12, h - 0.045, z0 - 0.004), V(0.1, h - 0.02, z0 + 0.03)], 0.004, fil)
  const rang = (s) => array(7, (i) => { const t = i / 6; return array(7, (j) => V((j / 6 - 0.5) * w * s, h - 0.045 - haut * t, z0 - 0.012 - 0.016 * t * t * t * 2 + 0.006 * Math.sin(j * 1.1) * t + (s > 0 ? 0.0015 : 0))) })
  b.skin(rang(1), (i, j) => tint(papier, 0.9 + 0.04 * wild(i + j)), CLOTH, false, false)
  b.skin(rang(-1), (i, j) => tint(papier, 0.98 + 0.04 * wild(i * 2 + j)), CLOTH, false, false)
  b.mesh(root, mat)
  if (nom) mot(root, nom, { x: 0, y: h - 0.045 - haut * 0.5, z: z0 - 0.026, w: w * 0.94, h: haut * 0.9, yaw: PI, size: 210 })
  return { root, dispose() { root.removeFromParent(); root.traverse((o) => o.geometry?.dispose()) } }
}
export const essaiTabouret = (parent, mat, p) => tabouret(parent, mat, p)
