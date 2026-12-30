import { Batch, V, PI, sin, cos, array, tint, group, WOOD, METAL, CLOTH } from '../../../geo.js'
import { couleurs } from './enfants.js'
import { lampion } from './quartier.js'

// What eight children have hung for a show: a half circle of crooked poles behind
// the ring, a rope with rags for flags, and one lantern each, painted by its owner.
//   feux(n)   how many burn, from the first to the eighth
//   ou(i)     where the i-th lantern hangs, in metres of the parent
const alea = (n) => { const s = Math.sin(n * 78.2) * 9317.7; return s - Math.floor(s) }
export function fete(parent, mat, { x = 0, z = 0, r = 8.1, sol = () => 0, ouvre = 1.95 } = {}) {
  const root = group(parent), b = new Batch(), tetes = []
  const lieux = array(8, (i) => { const a = PI + ouvre * ((i - 3.5) / 3.5), px = x + r * sin(a), pz = z + r * cos(a); return { x: px, z: pz, y: sol(px, pz), a, h: 2.3 + 0.35 * alea(i + 3) } })
  lieux.forEach((q, i) => {
    const p = 0.12 * (alea(i) - 0.5), w = 0.12 * (alea(i + 9) - 0.5), haut = V(q.x + p, q.y + q.h, q.z + w), dx = -sin(q.a), dz = -cos(q.a)
    // Each pole is what somebody found: a branch, a broom handle, an oar.
    b.pipe([V(q.x, q.y - 0.3, q.z), V(q.x + p * 0.3 + 0.03, q.y + q.h * 0.5, q.z + w * 0.4), haut], [0.036, 0.031, 0.024], tint([0x8a6a48, 0x9c7a52, 0x75583c][i % 3], 0.85 + 0.3 * alea(i * 2)), WOOD, 8)
    for (let k = 0; k < 3; k++) b.ball(q.x + 0.11 * sin(k * 2.1 + i), q.y + 0.03, q.z + 0.11 * cos(k * 2.1 + i), 0.09, 0.06, 0.08, tint(0x8c8579, 0.8 + 0.3 * alea(i + k)), WOOD, 7)
    b.pipe([haut, V(haut.x + dx * 0.2, haut.y + 0.05, haut.z + dz * 0.2), V(haut.x + dx * 0.4, haut.y - 0.03, haut.z + dz * 0.4)], [0.016, 0.013, 0.01], 0x6a4a30, WOOD, 6)
    for (let k = 0; k < 4; k++) b.lathe(haut.x, haut.y - 0.05 - 0.018 * k, haut.z, [[-0.008, 0.033], [0, 0.038], [0.008, 0.033]], 0xc9b48a, CLOTH, 9)
    tetes.push({ x: haut.x + dx * 0.4, y: haut.y - 0.33, z: haut.z + dz * 0.4, haut })
  })
  // The rope sags from one to the next; the rags are cut from old clothes.
  for (let i = 0; i < 7; i++) {
    const p = tetes[i].haut, q = tetes[i + 1].haut, a = (t) => V(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t - 0.42 * 4 * t * (1 - t) - 0.06, p.z + (q.z - p.z) * t)
    b.pipe(array(9, (k) => a(k / 8)), 0.007, 0xb59c70, CLOTH, 5)
    for (let k = 0; k < 6; k++) {
      const t = (k + 0.7) / 6.6, u = a(t - 0.028), v = a(t + 0.028), h = 0.17 + 0.09 * alea(i * 6 + k), c = tint(couleurs[(i * 3 + k * 5) % 8], 0.75 + 0.35 * alea(i + k * 3)), w = 0.02 * sin(i + k * 2)
      b.tri(u, v, V((u.x + v.x) / 2 + w, u.y - h, (u.z + v.z) / 2 + w), c, 25)
      b.tri(v, u, V((u.x + v.x) / 2 + w, u.y - h, (u.z + v.z) / 2 + w), tint(c, 0.82), 25)
    }
  }
  b.mesh(root, mat)
  const feux = tetes.map((q, i) => {
    const g = group(root, q.x, q.y, q.z), vive = group(g), morte = group(g), v = new Batch(), m = new Batch(), c = couleurs[i]
    lampion(v, 0, 0, 0, 0.19, tint(c, 1.25))
    v.mesh(vive, mat)
    m.lathe(0, 0, 0, [[-0.22, 0.095], [-0.15, 0.163], [0, 0.19], [0.15, 0.163], [0.22, 0.095]], (k) => tint(c, k % 2 ? 0.5 : 0.44), CLOTH, 12)
    for (const s of [-1, 1]) m.lathe(0, s * 0.224, 0, [[-0.02, 0.099], [0.02, 0.099]], 0x4a3326, WOOD, 12)
    m.pipe([V(0, 0.22, 0), V(0, 0.36, 0)], 0.006, 0x3c3a40, METAL, 5)
    m.mesh(morte, mat)
    vive.visible = false
    return { g, vive, morte, on: false, k: 0 }
  })
  let n = 0
  return {
    root,
    ou: (i) => tetes[i],
    get n() { return n },
    feux(v) { n = v; feux.forEach((f, i) => { const on = i < v; if (on !== f.on) { f.on = on; f.k = on ? 1 : f.k; f.vive.visible = on; f.morte.visible = !on } }) },
    // They swing with the air, and jump a little when they catch.
    update(dt, t, vent = 0) {
      feux.forEach((f, i) => { f.k *= Math.exp(-dt * 3.4); f.g.rotation.set((0.05 + 0.5 * vent) * sin(t * 1.4 + i), 0, (0.06 + 0.5 * vent) * sin(t * 1.1 + i * 1.7)); f.g.scale.setScalar(1 + 0.35 * f.k) })
    },
  }
}
