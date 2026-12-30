import { Batch, V, CLOTH, LIGHT, WOOD, GOLD, TAU, PI, sin, cos, array, tint, group } from '../../../geo.js'

// A row of paper lanterns hung in front of the paintings: one for each thing that
// has been asked. They light up from left to right: the count can be read by
// somebody who hears nothing, and from any place on the floor.
export function lampions(parent, mat, n, { r = 8.05, y = 3.35, pas = 0.15 } = {}) {
  const root = group(parent), corde = new Batch(), phi = (i) => (i - (n - 1) / 2) * pas, bout = ((n - 1) / 2 + 0.8) * pas
  const ou = (a, h) => V(r * sin(a), h, -r * cos(a))
  corde.pipe(array(25, (i) => { const k = i / 24, a = -bout + 2 * bout * k; return ou(a, y + 0.42 - 0.3 * sin(PI * k)) }), 0.012, 0x6b4a34, CLOTH, 5)
  for (const s of [-1, 1]) corde.pipe([ou(s * bout, y + 0.42), ou(s * bout * 1.04, y + 4.4)], 0.012, 0x6b4a34, CLOTH, 5)
  corde.mesh(root, mat)
  const profil = [[-0.17, 0.07], [-0.15, 0.12], [-0.07, 0.165], [0.02, 0.172], [0.1, 0.15], [0.17, 0.1], [0.19, 0.07]]
  const feux = array(n, (i) => {
    const g = group(root), h = y + 0.42 - 0.3 * sin(PI * ((phi(i) + bout) / (2 * bout))) - 0.3, etat = [0, 1].map((on) => {
      const b = new Batch()
      b.lathe(0, 0, 0, profil, (_, j) => (on ? tint(j % 2 ? 0xffc268 : 0xffa94a, 1) : tint(0x8d7a66, j % 2 ? 0.9 : 0.72)), on ? LIGHT : CLOTH, 22)
      for (const [e, q] of [[-0.175, 0.075], [0.19, 0.075]]) b.lathe(0, e, 0, [[-0.012, 0], [-0.012, q], [0.012, q], [0.012, 0]], 0x3a211b, WOOD, 16)
      b.pipe([V(0, 0.2, 0), V(0, 0.32, 0)], 0.007, 0xc79a4e, GOLD, 5)
      b.pipe([V(0, -0.19, 0), V(0.008, -0.3, 0), V(0, -0.4, 0)], [0.012, 0.016, 0.004], 0xa8352a, CLOTH, 6)
      const m = b.mesh(g, mat)
      m.visible = !on
      return m
    })
    g.position.copy(ou(phi(i), h))
    return { g, etat, on: false, k: 0 }
  })
  let compte = 0
  return {
    root, ou: (i) => feux[i].g.position, get n() { return compte },
    feux(k) { compte = k; feux.forEach((f, i) => { const on = i < k; if (on !== f.on) { f.on = on; f.k = on ? 1 : 0; f.etat[1].visible = on; f.etat[0].visible = !on } }) },
    update(dt, time) { feux.forEach((f, i) => { f.k *= Math.exp(-dt * 3); f.g.scale.setScalar(1 + 0.45 * f.k); f.g.rotation.z = (0.05 + 0.35 * f.k) * sin(time * (2.2 + 0.1 * i) + i) }) },
    clear() { root.removeFromParent(); root.traverse((o) => o.geometry?.dispose()) },
  }
}
