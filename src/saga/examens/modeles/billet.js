import { Batch, V, CLOTH, PI, sin, array, tint, clamp, group, mix } from '../../../geo.js'
import { main } from './main.js'
import { mot } from './decor.js'

// A folded slip of paper, opened in the hand of the one who plays: one first name,
// or nothing at all. Lives in the space of the lens, see scene.tiens.
export function billet(vue, mat) {
  const root = group(vue), papier = group(root, 0, 0.012, -0.435), main_ = main(root, mat, { manche: 0x3b4f78, bord: 0xd9a441, bras: 0.6 }), b = new Batch()
  main_.pose('tient')
  const w = 0.17, h = 0.115
  // Two folds, and corners that have been in a pocket all day.
  const nappe = (s) => array(9, (i) => array(13, (j) => { const u = j / 12, v = i / 8, pli = 0.006 * (1 - Math.abs(2 * ((u * 3) % 1) - 1)) + 0.007 * (Math.abs(u - 0.5) * 2) ** 3 * Math.abs(v - 0.5) * 2; return V((u - 0.5) * w * s, (v - 0.5) * h, pli + (s > 0 ? 0.0004 : -0.0004)) }))
  b.skin(nappe(1), (i, j) => tint(0xf3e9cf, j === 4 || j === 8 ? 0.9 : 0.985), CLOTH, false, false)
  b.skin(nappe(-1), () => tint(0xe4d6b4, 0.95), CLOTH, false, false)
  b.mesh(papier, mat)
  root.visible = false
  let texte = null, k = 0, but = 0
  return {
    root, get k() { return k },
    // '' shows a paper with nothing on it.
    montre(nom) {
      texte?.removeFromParent()
      texte = nom ? mot(papier, nom, { z: 0.0125, w: w * 0.86, h: h * 0.72, size: nom.length > 5 ? 150 : 200 }) : null
      but = 1
      k = 0
      root.visible = true
    },
    cache() { but = 0 },
    update(dt, time) {
      k += clamp(but - k, -dt * 3, dt * 2.2)
      root.visible = k > 0.01
      const e = 1 - (1 - k) ** 3
      root.position.set(0.02, mix(-0.34, -0.028, e) + 0.0016 * sin(time * 1.7), 0)
      root.rotation.set(mix(-0.7, -0.06, e), 0.05, -0.035 + 0.01 * sin(time * 0.9))
      main_.root.position.set(0.05, -0.088, -0.462)
      main_.root.rotation.set(1.12, 0.12, PI - 0.2, 'YXZ')
      main_.update(dt, time)
    },
    clear() { root.removeFromParent(); root.traverse((o) => o.geometry?.dispose()) },
  }
}
