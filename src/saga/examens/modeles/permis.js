import { Batch, V, CLOTH, PI, sin, cos, array, tint, clamp, group, mix } from '../../../geo.js'
import { main } from './main.js'
import { mot } from './decor.js'

// The leave of a corporal: four lines in a clerk's hand, one hoof for a signature,
// and the end of the sentence missing, with the shape of a jaw. Held like a billet.
export function permis(vue, mat) {
  const root = group(vue), papier = group(root, 0, 0.02, -0.46), main_ = main(root, mat, { manche: 0x3b4f78, bord: 0xd9a441, bras: 0.6 }), b = new Batch(), w = 0.25, h = 0.2
  main_.pose('tient')
  // How far down the sheet still goes, from left to right: three bites.
  const reste = (u) => 1 - 0.1 - 0.34 * Math.abs(sin(u * PI * 1.5 + 0.5)) ** 1.5 * (0.5 + 0.5 * u) - 0.025 * sin(u * 37)
  const nappe = (s) => array(12, (i) => array(25, (j) => { const u = j / 24, v = (i / 11) * reste(u); return V((s > 0 ? u - 0.5 : 0.5 - u) * w, (0.5 - (s > 0 ? v : (i / 11) * reste(1 - u))) * h, 0.004 * sin(u * 9 + v * 5) + (s > 0 ? 0.0012 : -0.0012)) }))
  b.skin(nappe(1).reverse(), (i, j) => tint(0xf0e4c6, i < 1 ? 0.78 : 0.97 + 0.03 * sin(j)), CLOTH, false, false)
  b.skin(nappe(-1).reverse(), () => tint(0xdccda8, 0.95), CLOTH, false, false)
  // The hoof: two dark halves, pressed hard.
  for (const s of [-1, 1]) b.place(0.072 + s * 0.0105, 0.016, 0.0072, [0, 0, 0.14 * s], () => b.ball(0, 0, 0, 0.0075, 0.019, 0.0012, 0x5a2f28, CLOTH, 14, (p) => (p.x *= 1 - 14 * p.y)))
  b.mesh(papier, mat)
  const lignes = [['Le caporal', 0.076, 0.028], ['a le droit de sortir', 0.046, 0.023], ['jusqu’à', 0.018, 0.023]]
  for (const [i, [t, y, k]] of lignes.entries()) mot(papier, t, { x: [-0.005, -0.004, -0.058][i], y, z: 0.0095, w: [0.15, 0.21, 0.09][i], h: k, size: 200 })
  root.visible = false
  let k = 0, but = 0
  return {
    root,
    montre() { but = 1; k = 0; root.visible = true },
    cache() { but = 0 },
    update(dt, time) {
      k += clamp(but - k, -dt * 3, dt * 2.2)
      root.visible = k > 0.01
      const e = 1 - (1 - k) ** 3
      root.position.set(0.01, mix(-0.4, -0.018, e) + 0.0016 * sin(time * 1.7), 0)
      root.rotation.set(mix(-0.7, -0.05, e), 0.04, -0.03 + 0.01 * sin(time * 0.9))
      main_.root.position.set(-0.06 + 0.11, -0.092, -0.49)
      main_.root.rotation.set(1.12, 0.12, PI - 0.2, 'YXZ')
      main_.update(dt, time)
    },
    clear() { root.removeFromParent(); root.traverse((o) => o.geometry?.dispose()) },
  }
}
// The sheet between two people who both want it: one metre long, stretched by hand.
export function languette(parent, mat) {
  const root = group(parent), b = new Batch()
  for (const s of [0, 1]) b.skin(array(10, (i) => array(5, (j) => { const v = i / 9, u = (s ? 4 - j : j) / 4; return V((u - 0.5) * (0.2 + 0.03 * cos(v * 6)), 0.012 * sin(v * 11 + u * 4), -v + (s ? 0 : 0)) })), () => tint(0xf0e4c6, s ? 0.82 : 0.98), CLOTH, false, false)
  b.mesh(root, mat)
  root.visible = false
  return { root, tend(a, c, frisson = 0) { root.position.set(a.x, a.y, a.z); root.rotation.order = 'YXZ'; const d = Math.hypot(c.x - a.x, c.z - a.z), l = Math.hypot(d, c.y - a.y); root.rotation.set(Math.atan2(c.y - a.y, d), Math.atan2(a.x - c.x, a.z - c.z), 0.06 * sin(frisson * 40)); root.scale.set(1, 1, l) } }
}
