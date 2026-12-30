import { Batch, V, CLOTH, WOOD, PI, sin, cos, array, tint, group } from '../../../geo.js'

// A handkerchief, held by one corner.
export function mouchoir(parent, mat, couleur = 0xfff8ea) {
  const root = group(parent), b = new Batch(), n = 8, L = 0.3
  const p = (u, v) => V((u - 0.5) * L * (0.25 + 0.75 * v) + 0.02 * sin(v * 6), -v * L, 0.03 * sin(u * 9) * v + 0.02 * sin(v * 5))
  for (const s of [1, -1]) b.skin(array(n + 1, (j) => array(n + 1, (i) => p(s > 0 ? i / n : 1 - i / n, j / n))), (i, j) => tint((i ?? 0) === 0 || (i ?? 0) >= n - 1 || (j ?? 0) >= n - 1 ? 0xd9a441 : couleur, s > 0 ? 1 : 0.88), CLOTH, true, false)
  b.mesh(root, mat)
  return root
}

// The knitting of the judge. A scarf of two colours, brick and indigo, which
// nobody has asked her about. It hangs from the needles; each stitch is a small
// V, in rows. Origin between the two hands, the work falls along -y.
const BRIQUE = 0xc4593d, INDIGO = 0x43639a
export function tricot(parent, mat, { rangs = 30, large = 0.17 } = {}) {
  const root = group(parent), b = new Batch(), n = 15, h = 0.0115
  // The cloth itself, slightly curled at both edges as knitting always is.
  const forme = (u, v) => V((u - 0.5) * large * (1 - 0.05 * sin(v * 7)), -v * rangs * h, -0.012 + 0.018 * Math.abs(u - 0.5) ** 2 * 4 + 0.022 * sin(v * 3.1) * v)
  const teinte = (v) => (Math.floor(v * 5 + 0.001) % 2 ? INDIGO : BRIQUE)
  for (const s of [1, -1]) b.skin(array(rangs + 1, (j) => array(n + 1, (i) => { const p = forme(s > 0 ? i / n : 1 - i / n, j / rangs); p.z += s * -0.002; return p })), (i, j) => tint(teinte((j ?? 0) / rangs), 0.72), CLOTH)
  for (let j = 0; j < rangs; j++) for (let i = 0; i < n; i++) {
    const v = (j + 0.5) / rangs, a = forme((i + 0.12) / n, v - 0.4 / rangs), o = forme((i + 0.5) / n, v + 0.45 / rangs), c = forme((i + 0.88) / n, v - 0.4 / rangs), t = tint(teinte(j / rangs), 0.94 + 0.12 * ((i * 7 + j * 3) % 5) / 5)
    for (const p of [a, o, c]) p.z -= 0.0042
    b.pipe([a, o, c], 0.0026, t, CLOTH, 4)
  }
  b.mesh(root, mat)
  // Two needles that never stop, and the row on them.
  const aiguilles = [-1, 1].map((s) => {
    const g = group(root, s * 0.052, 0.012, -0.006), q = new Batch()
    q.pipe([V(s * 0.115, -0.012, 0.03), V(0, 0, 0), V(-s * 0.13, 0.03, -0.03), V(-s * 0.142, 0.033, -0.033)], [0.0032, 0.0032, 0.003, 0.0006], 0xb98a52, WOOD, 7)
    q.ball(s * 0.118, -0.0125, 0.031, 0.0075, 0.0075, 0.0075, 0x7a2f28, WOOD, 9)
    if (s < 0) for (let i = 0; i < 9; i++) q.ring(0.006 + i * 0.0115, 0.0015 + i * 0.0026, -0.0014 - i * 0.0026, 0.0052, 0.0058, 0.0019, BRIQUE, CLOTH, 9, 4)
    q.mesh(g, mat)
    return g
  })
  // The thread that comes up from the lap.
  const f = new Batch()
  f.pipe([V(0.05, 0.02, -0.01), V(0.095, -0.03, -0.03), V(0.11, -0.13, -0.02), V(0.07, -0.26, 0.0)], 0.0019, BRIQUE, CLOTH, 5)
  f.ball(0.07, -0.29, 0.02, 0.043, 0.041, 0.043, (i, j) => tint(BRIQUE, (i + j) % 2 ? 0.9 : 1.06), CLOTH, 14)
  f.mesh(root, mat)
  return {
    root,
    // k: 1 she knits, 0 she has stopped.
    update(time, k = 1) {
      aiguilles.forEach((g, i) => { const w = time * 6.4 + i * PI; g.rotation.set(0.16 * k * sin(w), 0.1 * k * cos(w), (i ? -1 : 1) * (0.1 + 0.13 * k * sin(w * 0.5 + i))); g.position.z = -0.006 - 0.006 * k * cos(w) })
    },
    clear() { root.removeFromParent(); root.traverse((o) => o.geometry?.dispose()) },
  }
}
