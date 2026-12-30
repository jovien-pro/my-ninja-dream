import { Batch, V, CLOTH, STONE, WATER, WOOD, PI, sin, cos, array, tint, group } from '../../../geo.js'
import { main } from './main.js'

// The pot of the council, in the hand of whoever pours. The tip of the spout is
// the origin, the pot is on the right (+x), the camera on the +z side. Turned
// around its own spout, it never misses the cup.
export function theiere(parent, mat) {
  const root = group(parent), pot = group(root), b = new Batch(), terre = 0x5b3a33, clair = 0x8a5a4a
  // Belly, collar, lid and its button: clay, a brush of glaze that has run.
  b.lathe(0.175, -0.075, 0, [[0, 0.034], [0.006, 0.044], [0.024, 0.066], [0.05, 0.076], [0.076, 0.068], [0.094, 0.046], [0.1, 0.04]], (i, j) => (j > 3 && sin(i * 1.3) + 0.4 * sin(i * 3.1) > 0.1 * j - 0.3 ? 0x7fa08c : tint(terre, 0.94 + 0.05 * (j % 2))), STONE, 40)
  b.lathe(0.175, 0.024, 0, [[0, 0.043], [0.004, 0.044], [0.012, 0.03], [0.016, 0.01], [0.022, 0.007], [0.029, 0.011], [0.034, 0.008], [0.036, 0]], tint(clair, 0.95), STONE, 30)
  // The spout leaves the belly and comes to the tip.
  b.pipe([V(0.12, -0.03, 0), V(0.075, -0.022, 0), V(0.04, -0.006, 0), V(0.012, 0.004, 0), V(0, 0.004, 0)], [0.021, 0.0155, 0.012, 0.0095, 0.009], terre, STONE, 14)
  // A handle on the side, with a cord around it: it is hot.
  b.pipe([V(0.24, -0.02, 0), V(0.275, -0.008, 0), V(0.345, 0.012, 0)], [0.017, 0.0155, 0.018], terre, STONE, 14)
  for (let i = 0; i < 9; i++) b.place(0.268 + i * 0.0078, -0.01 + i * 0.0022, 0, [0, PI / 2, 0.28], () => b.ring(0, 0, 0, 0.0172, 0.0172, 0.0032, i % 2 ? 0xd8c49a : 0xc9b184, CLOTH, 16, 6))
  b.mesh(pot, mat)
  const m = main(pot, mat, { manche: 0x3b4f78, bord: 0xd9a441, bras: 0.7 })
  m.root.position.set(0.405, 0.055, 0.03)
  m.root.rotation.set(-0.3, 1.25, 0.12, 'YXZ')
  m.pose('prise')
  // The thread of tea, one metre long, scaled to where it falls.
  const f = new Batch()
  f.pipe(array(7, (i) => V(0.0006 * sin(i * 2), -i / 6, 0.0006 * cos(i * 2))), array(7, (i) => 0.0042 - 0.0014 * (i / 6)), 0xb67a34, WATER, 8)
  const fil = group(root)
  f.mesh(fil, mat)
  fil.visible = false
  let k = 0
  return {
    root, get k() { return k },
    // How far it leans, 0 to 1, and how far below the tip the tea lands.
    update(dt, time, but, chute) {
      k += (but - k) * (1 - Math.exp(-dt * (but > k ? 7 : 13)))
      pot.rotation.z = 0.16 + 0.52 * k
      pot.position.y = 0.012 * (1 - k) + 0.0015 * sin(time * 2.1)
      fil.visible = k > 0.45
      fil.scale.set(0.6 + 0.6 * k, chute, 0.6 + 0.6 * k)
      m.update(dt, time)
    },
    clear() { m.dispose(); root.removeFromParent(); root.traverse((o) => o.isMesh && o.geometry.dispose()) },
  }
}

// A cup one looks into: the tea in it goes up and down, a rim of light says when.
export function tasse(parent, mat, dessin) {
  const root = group(parent), b = new Batch(), n = new Batch(), a = new Batch(), p = new Batch()
  dessin(b)
  b.mesh(root, mat)
  const the = group(root), bord = group(root), flaque = group(root)
  n.lathe(0, 0, 0, [[0, 0.03], [0.0004, 0.014], [0.0005, 0]], 0x9a6a2a, WATER, 22)
  n.mesh(the, mat)
  a.lathe(0, 0.0592, 0, [[0, 0.0345], [0.0022, 0.0362], [0.0022, 0.0374], [0, 0.0384]], 0xffe2a0, 4, 30)
  a.mesh(bord, mat)
  p.lathe(0.004, 0.0012, 0.002, [[0, 0.05], [0.001, 0.046], [0.0012, 0]], 0x8a5e26, WATER, 24)
  p.mesh(flaque, mat)
  bord.visible = flaque.visible = false
  let haut = 0
  return {
    root, niveau(v) { haut = v; the.visible = v > 0.02; the.position.y = 0.014 + 0.041 * Math.min(1, v); the.scale.setScalar(0.72 + 0.34 * Math.min(1, v)); flaque.visible = v > 1.02; flaque.scale.setScalar(0.7 + 2.4 * Math.min(0.35, Math.max(0, v - 1))) },
    get y() { return the.position.y }, bon(on) { bord.visible = on },
    clear() { root.removeFromParent(); root.traverse((o) => o.isMesh && o.geometry.dispose()) },
  }
}
