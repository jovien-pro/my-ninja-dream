import { combatant } from '../percee.js'

// Pairs at opposite ends of the wall take turns covering one another. Only
// a door facing an approaching soldier may commit. Lowering the doors or
// giving an order replaces the gesture and cancels its pending contact.
export function soutien(t, portes) {
  const { b } = t
  let cherche = 0, visible = 0, pret = false, prochain = 0, total = 0
  const valide = (p) => p.shown && (p.etat === 'rang' || p.etat === 'tortue')
  function devant(p, f) {
    if (!combatant(f) || Math.abs(f.p.y - p.p.y) > 1.5) return false
    const x = f.p.x - p.p.x, z = f.p.z - p.p.z
    return -Math.sin(p.yaw) * x - Math.cos(p.yaw) * z > 0.62 * Math.hypot(x, z)
  }
  function pare(p, f) {
    if (!pret || t.film || t.choisit || !valide(p) || !devant(p, f) || Math.hypot(p.p.x - f.p.x, p.p.z - f.p.z) > 2.65) return
    b.repousse(f, p.p, { force: 10, hauteur: 1.05, perte: 1, eclats: 0 })
    t.dust.choc(f.p.x, f.p.y + 0.8, f.p.z, { n: 9, force: 5, colour: 0x80e8ff })
    t.son.bois(Math.hypot(p.p.x - t.hero().x, p.p.z - t.hero().z), 0.72)
    visible = 1.25
    total++
  }
  return {
    get total() { return total },
    get actif() { return visible > 0 },
    update(dt, ouvert) {
      pret = ouvert && !t.film && !t.choisit
      visible -= dt
      if (!pret || (cherche -= dt) > 0) return
      cherche = 0.15
      let pris = null
      for (let i = 0; i < portes.length; i++) {
        const k = (prochain + i) % portes.length
        const p = portes[k % 2 ? portes.length - 1 - (k >> 1) : k >> 1]
        if (!valide(p) || p.fige > 0 || p.v > 3.2) continue
        const f = b.proche(p.p.x, p.p.z, 2.8, (f) => f !== pris && devant(p, f))
        if (!f) continue
        b.joue(p, 'porte.coup1', { fade: 0.06, vite: 1.56, au: 0.46, quand: () => pare(p, f) })
        if (pris) break
        pris = f
      }
      if (pris) cherche = 1.25, prochain = (prochain + 2) % portes.length
    },
  }
}
