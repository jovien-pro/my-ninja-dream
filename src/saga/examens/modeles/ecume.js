import { Batch, V, TAU, sin, cos, array, tint, group, CLOTH } from '../../../geo.js'

// Where the river meets a stone it says so: a collar of foam, open downstream,
// then two threads that the current pulls away. When the stone goes under, a pale
// patch and its collar stay, and that is all one still sees of it.
//   update(y, t)   y: the level of the river
// In a flood nothing of the stone is left: the collars open and go, and long threads
// of foam run on the water instead. They are what tells the eye how fast it goes.
const alea = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }
export function ecume(parent, mat, pierres) {
  const lots = array(3, () => new Batch())
  // A flat ribbon that always looks at the sky, whichever way it was drawn.
  const plat = (b, a, c, col) => { const [p, q] = [a[0], a[1]], r = c[0], haut = (q.z - p.z) * (r.x - p.x) - (q.x - p.x) * (r.z - p.z) > 0; b.skin(haut ? [a, c] : [c, a], () => col, CLOTH, true) }
  pierres.forEach((p, i) => {
    const b = lots[i % 3], n = 28, a0 = 0.5 + 0.3 * alea(i), a1 = TAU - 0.5 - 0.3 * alea(i + 5)
    const bord = (a) => p.r * 1.1 + 0.05 * sin(3 * a + i) + 0.03 * sin(7 * a + i * 2)
    // The stone, seen through a hand of water.
    const fond = (e) => array(18, (k) => { const a = -(TAU * k) / 18; return V(p.x + e * bord(a) * cos(a) * 1.04, 0.002, p.z + e * bord(a) * sin(a) * 0.95) })
    b.skin([fond(0.97), fond(0.02)], () => tint(0x3d6468, 0.96 + 0.08 * alea(i * 13)), CLOTH, false, true)
    // The collar: thick on the side the water comes from (-x), then in crumbs.
    const rang = (e) => array(n, (k) => {
      const a = a0 + ((a1 - a0) * k) / (n - 1), m = Math.sin((Math.PI * k) / (n - 1)) ** 0.7
      const r = bord(a) + e * (0.012 + 0.085 * m) * (0.45 + 1.1 * alea(i * 9 + (k >> 1)))
      return V(p.x + r * cos(a) * 1.04, 0.012, p.z + r * sin(a) * 0.95)
    })
    plat(b, rang(1), rang(-0.35), tint(0xeaf3f1, 0.92 + 0.08 * alea(i)))
    for (const s of [-1, 1]) {
      const long = 0.5 + 0.7 * alea(i * 3 + s), z0 = p.z + s * p.r * 0.7, fil = (e) => array(8, (k) => { const u = k / 7; return V(p.x + p.r * 0.86 + long * u, 0.012, z0 + s * 0.07 * sin(6 * u + i) - s * 0.2 * u + e * 0.026 * (1 - u) * (0.6 + 0.8 * alea(i + k))) })
      plat(b, fil(-1), fil(1), tint(0xdbe9e6, 0.94))
    }
    // A few bubbles that turn behind it.
    for (let k = 0; k < 4; k++) b.ball(p.x + p.r * (1 + 0.5 * alea(i * 5 + k)), 0.012, p.z + p.r * (alea(i * 7 + k) - 0.5) * 1.1, 0.05, 0.02, 0.05, 0xeaf3f1, CLOTH, 5)
  })
  const rangs = lots.map((b) => { const g = group(parent), m = b.mesh(g, mat); m.frustumCulled = false; return g })
  // The threads repeat every TOUR metres, so that a whole sheet slides and starts again unseen.
  const TOUR = 14, haut = pierres.reduce((m, p) => Math.max(m, p.haut ?? -0.45), -9), nappes = array(3, (n) => {
    const b = new Batch()
    for (let i = 0; i < 26; i++) {
      const a = alea(i * 3.7 + n * 41), x0 = TOUR * a, z0 = -35.4 - 20.6 * alea(i * 5.3 + n * 17), long = 0.7 + 2.3 * alea(i * 2.9 + n * 7), e = 0.012 + 0.03 * alea(i * 8.1 + n), w = 0.07 + 0.09 * alea(i * 6.1)
      for (let k = -2; k < 3; k++) {
        const fil = (s) => array(9, (j) => { const u = j / 8; return V(x0 + k * TOUR + long * u, 0, z0 + w * sin(5 * u + i) + s * e * sin(Math.PI * u) ** 0.6) })
        plat(b, fil(-1), fil(1), tint(0xdfecea, 0.86 + 0.14 * a))
        if (i % 3 === 0) b.ball(x0 + k * TOUR + long, 0, z0 + 0.1, 0.05, 0.018, 0.06, 0xeaf3f1, CLOTH, 6)
      }
    }
    const g = group(parent)
    b.mesh(g, mat).frustumCulled = false
    g.visible = false
    return g
  })
  let court = 0, avant = null
  return { rangs, nappes, update(y, t, force = 0) {
    const dt = avant === null ? 0 : Math.min(0.1, Math.max(0, t - avant)), noye = Math.min(1, Math.max(0, (y - haut - 0.1) / 0.08))
    avant = t
    court += dt * (0.5 + 4.6 * force)
    nappes.forEach((g, i) => { g.visible = noye > 0.05; g.position.set((court * (0.82 + 0.17 * i)) % TOUR, y + 0.03 + 0.016 * sin(t * 1.3 + i * 2) - 0.05 * (1 - noye), 0) })
    rangs.forEach((g, i) => { g.visible = noye < 0.95; g.position.set(0.03 * sin(t * 1.7 + i * 2), y + 0.05 - 0.1 * noye + 0.018 * sin(t * 1.51 + i * 2.1), 0.02 * sin(t * 2.3 + i)) }) } }
}
