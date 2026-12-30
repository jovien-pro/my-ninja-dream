import { Batch, V, array, group, tint, WOOD, CLOTH, PI, sin, cos } from '../../../geo.js'

// Chestnut shells, dropped from the stands by people who had time to wait. One
// alone is nothing; a heap of them under a foot is heard by a whole stadium.
const wild = (i) => Math.sin(i * 91.7 + 4.3) * 0.5 + 0.5
const peau = [0x5a2c18, 0x6b3a1f, 0x7a4526, 0x4a2415, 0x8a5530]
const dehors = [[0.031, 0.001], [0.027, 0.018], [0.014, 0.031], [0, 0.034]], dedans = [[0, 0.031], [0.013, 0.028], [0.024, 0.015], [0.029, 0.001]]

// tas: [{ x, z, r }] on the ground y. Heaped in the middle, thinner at the edge.
// graine: another draw of the same heap. haut: how high its middle rises.
export function coquilles(parent, mat, tas, { y = 0, n = 46, graine = 0, haut = 0.02 } = {}) {
  const root = group(parent), b = new Batch()
  tas.forEach((t, k) => {
    for (let i = 0; i < n; i++) {
      const s = (k + graine) * 97 + i, a = i * 2.4 + wild(s) * 0.8, d = t.r * Math.sqrt((i + 0.4) / n) * (0.88 + 0.24 * wild(s + 1)), g = 1.05 + 0.75 * wild(s + 2)
      const pile = haut * Math.max(0, 1 - d / (0.5 * t.r)) * wild(s + 3), dos = wild(s + 4) > 0.42
      // Half of them show the skin, the others the pale felt inside.
      b.place(t.x + d * sin(a), y + 0.004 + pile + (dos ? 0 : 0.03 * g), t.z + d * cos(a), [dos ? 0.5 * (wild(s + 5) - 0.5) : PI - 0.5 * wild(s + 5), wild(s + 6) * 6.28, 0.5 * (wild(s + 7) - 0.5)], () => {
        const c = tint(peau[s % 5], 0.8 + 0.4 * wild(s + 8))
        b.lathe(0, 0, 0, dehors.map(([h, r]) => [h * g, r * g, r * g * 0.82]), c, WOOD, 7)
        b.lathe(0, 0, 0, dedans.map(([h, r]) => [h * g, r * g, r * g * 0.82]), tint(0xd9b684, 0.85 + 0.25 * wild(s + 9)), CLOTH, 7)
      })
    }
  })
  b.mesh(root, mat)
  return { root, tas, sous: (p, marge = 0.08) => tas.find((t) => Math.hypot(p.x - t.x, p.z - t.z) < t.r + marge) ?? null, dispose() { root.removeFromParent(); root.traverse((o) => o.geometry?.dispose()) } }
}

// The same heaps, each one by itself: they are picked up one after the other.
// Three shapes are enough, turned another way each time. reste: 1 whole, 0 gone.
export function monceaux(parent, mat, tas, { y = 0 } = {}) {
  const root = group(parent), moules = [0, 1, 2].map((k) => coquilles(root, mat, [{ x: 0, z: 0, r: 0.52 + 0.06 * k }], { graine: k * 5 }))
  const tous = tas.map((t, i) => {
    const o = i < 3 ? moules[i].root : moules[i % 3].root.clone()
    root.add(o)
    o.position.set(t.x, y, t.z)
    o.rotation.y = i * 2.1
    return { ...t, o, reste: 1 }
  })
  return {
    root, tous,
    sous: (p, marge = 0.08) => tous.find((t) => t.reste > 0.3 && Math.hypot(p.x - t.x, p.z - t.z) < t.r * (0.5 + 0.5 * t.reste) + marge) ?? null,
    met(i, reste) { const t = tous[i], k = Math.max(0, reste); t.reste = k; t.o.visible = k > 0.02; t.o.scale.set(0.35 + 0.65 * k, Math.max(0.05, k), 0.35 + 0.65 * k) },
    dispose() { root.removeFromParent(); for (const m of moules) m.dispose() },
  }
}

// A square of linen put down on the sand, its corners a little up: what is picked
// up goes there. Origin in the middle, on the ground.
export function carre(parent, mat, couleur = 0xf2e4c8, L = 0.52) {
  const root = group(parent), b = new Batch(), n = 14
  const p = (i, j) => { const u = i / n - 0.5, v = j / n - 0.5, d = Math.hypot(u, v) * 2; return V(u * L * (1 - 0.1 * d), 0.006 + 0.1 * Math.max(0, d - 0.62) ** 1.4 + 0.004 * sin(u * 23 + v * 9) + 0.003 * sin(v * 31), v * L * (1 - 0.1 * d)) }
  const bord = (i, j) => Math.min(i, j, n - i, n - j)
  for (const s of [1, -1]) b.skin(array(n + 1, (j) => array(n + 1, (i) => { const q = p(s > 0 ? n - i : i, j); q.y += s * 0.002; return q })), (i, j) => tint(bord(i ?? 0, j ?? 0) === 1 ? 0xb5563c : couleur, 0.94 + 0.08 * wild((i ?? 0) * 7 + (j ?? 0))), CLOTH, true, false)
  b.mesh(root, mat)
  return root
}
