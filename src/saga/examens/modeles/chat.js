import { Batch, V, CLOTH, GLASS, TAU, array, tint, group, sin, cos, PI } from '../../../geo.js'
import { wild } from './vallon.js'

// The cat of the gardens. Grey, one white sock, and no interest whatsoever in the
// flood. Nose to -z; it sits, it walks, and it decides which.
const poil = 0x6f6d78, clair = 0xe9e4da, rose = 0xc98a86
const raie = (z, a) => 0.86 + 0.16 * sin(z * 62 + sin(a * 2) * 1.4)
function anneaux(b, liste, c, mat = CLOTH, n = 16) {
  b.skin(liste.map(([z, y, w, h]) => array(n, (i) => { const a = (i / n) * TAU; return V(w * sin(a), y + h * cos(a), z) })), (j, i) => { const z = liste[Math.min(j, liste.length - 1)][0]; return tint(cos((i / n) * TAU) < -0.62 ? clair : c, raie(z, (i / n) * TAU)) }, mat, true, true)
}
export function chat(parent, mat) {
  const root = group(parent), corps = group(root, 0, 0.2, 0), tete = group(corps, 0, 0.075, -0.17), queue = group(corps, 0, 0.03, 0.18)
  let b = new Batch()
  anneaux(b, [[-0.2, 0.05, 0.002, 0.002], [-0.19, 0.045, 0.038, 0.045], [-0.15, 0.022, 0.056, 0.07], [-0.08, 0.002, 0.062, 0.076], [0, -0.004, 0.062, 0.074], [0.08, 0.002, 0.066, 0.078], [0.14, 0.008, 0.062, 0.07], [0.185, 0.016, 0.036, 0.044], [0.2, 0.02, 0.002, 0.002]], poil)
  b.mesh(corps, mat)
  b = new Batch()
  anneaux(b, [[0.05, 0.0, 0.002, 0.002], [0.045, 0, 0.034, 0.034], [0.012, 0.012, 0.054, 0.05], [-0.022, 0.012, 0.056, 0.048], [-0.05, 0.002, 0.038, 0.034], [-0.068, -0.008, 0.022, 0.02], [-0.076, -0.01, 0.002, 0.002]], poil)
  for (const s of [-1, 1]) {
    b.tri(V(s * 0.05, 0.038, -0.002), V(s * 0.014, 0.056, -0.006), V(s * 0.04, 0.108, 0.006), poil, CLOTH), b.tri(V(s * 0.014, 0.056, -0.006), V(s * 0.05, 0.038, -0.002), V(s * 0.04, 0.108, 0.006), poil, CLOTH)
    b.tri(V(s * 0.05, 0.036, 0.016), V(s * 0.014, 0.054, 0.014), V(s * 0.04, 0.108, 0.006), rose, CLOTH), b.tri(V(s * 0.014, 0.054, 0.014), V(s * 0.05, 0.036, 0.016), V(s * 0.04, 0.108, 0.006), poil, CLOTH)
    b.ball(s * 0.025, 0.018, -0.052, 0.0115, 0.0125, 0.008, 0xd9c24a, GLASS, 10), b.ball(s * 0.026, 0.018, -0.059, 0.003, 0.0095, 0.003, 0x120e14, GLASS, 8)
    b.ball(s * 0.011, -0.014, -0.069, 0.013, 0.009, 0.01, clair, CLOTH, 8)
    for (let k = 0; k < 3; k++) b.pipe([V(s * 0.016, -0.012 + k * 0.004, -0.072), V(s * 0.06, -0.018 + k * 0.012, -0.066)], 0.0008, clair, CLOTH, 3)
  }
  b.ball(0, -0.004, -0.078, 0.006, 0.0045, 0.004, rose, CLOTH, 8)
  b.mesh(tete, mat)
  // The tail: seven links that follow one another.
  let g = queue
  const liens = []
  for (let k = 0; k < 7; k++) {
    b = new Batch()
    b.lathe(0, 0, 0, [[-0.004, 0.001], [0, 0.017 - k * 0.001], [0.042, 0.0165 - k * 0.001], [0.05, 0.001]], tint(poil, k % 2 ? 0.74 : 1), CLOTH, 9)
    b.mesh(g, mat)
    liens.push(g)
    g = group(g, 0, 0.04, 0)
  }
  const pattes = [[-1, -0.13], [1, -0.13], [-1, 0.13], [1, 0.13]].map(([s, z], i) => {
    const p = group(corps, s * 0.036, -0.03, z), q = new Batch()
    q.lathe(0, 0, 0, [[0.02, 0.012], [0, 0.026], [-0.07, 0.019], [-0.14, 0.0145], [-0.156, 0.016]], tint(poil, 0.95), CLOTH, 9)
    q.ball(0, -0.16, -0.01, 0.0175, 0.012, 0.024, i === 1 ? clair : poil, CLOTH, 9)
    q.mesh(p, mat)
    return p
  })
  let assis = 0, pas = 0
  return {
    root,
    // vite in metres a second; assise: it has decided to sit; vers: where the head turns.
    pose(dt, t, { vite = 0, assise = false, vers = 0 } = {}) {
      assis += ((assise ? 1 : 0) - assis) * (1 - Math.exp(-dt * 6))
      pas += vite * dt * 17
      const v = Math.min(1, vite)
      corps.position.set(0, 0.2 + 0.012 * v * sin(pas * 2) - 0.028 * assis, 0)
      corps.rotation.x = 0.82 * assis
      tete.position.set(0, 0.075 + 0.02 * assis, -0.17 - 0.01 * assis)
      tete.rotation.set(-0.82 * assis + 0.05 * sin(t * 0.9), vers * (1 - 0.2 * v), 0.05 * sin(t * 0.7), 'YXZ')
      pattes.forEach((p, i) => { const avant = i < 2, f = sin(pas + [0, PI, PI * 0.85, PI * 1.85][i]); p.rotation.x = 0.62 * v * f + assis * (avant ? -0.82 : -1.95); p.position.y = -0.03 - (avant ? 0 : 0.01) * assis; p.scale.y = 1 - assis * (avant ? -0.24 : 0.34) })
      liens.forEach((q, k) => { q.rotation.set((k ? 0.2 : 1.35 - 0.9 * v) - 0.36 * v * (k > 3 ? 1 : 0) - assis * (k ? 0.12 : 1.2), 0, 0.17 * sin(t * 1.7 - k * 0.7)) })
    },
  }
}
export const miaule = (st, p) => { st.bell(740); st.after(0.09, () => st.bell(880)); st.after(0.26, () => st.bell(622)) }
export { wild }
