import { C, CHEFS } from './lieu.js'

// Rules for the duel against the two generals.
export const R = 8.6
const ENNEMIS = [
  { id: 'col.dojima', name: 'Dojima, général de la première bannière', role: CHEFS.dojima.role, body: CHEFS.dojima.body, color: CHEFS.dojima.color, school: 'porter', level: 5 },
  { id: 'col.sadae', name: 'Sadae, générale de l’autre bannière', role: CHEFS.sadae.role, body: CHEFS.sadae.body, color: CHEFS.sadae.color, school: 'scribe', level: 5 },
]

// Bulk controls how long a duel lasts and fury controls the damage per hit.
// At level 10, a beginner wins about three rounds out of four.
// In the second round they are tired, and so is the anger.
// reprise: what the hero gets back while the whole valley laughs, and at least how much.
export const force = { 1: { bulk: 1, fury: 0.52 }, 2: { bulk: 0.9, fury: 0.44 }, reprise: 0.35, moins: 0.8 }
// n: first or second round. moi: what is left of the hero, 0 to 1.
// touche(force): somebody was hit, and the crowd reacts: 1 for the hero, 0.5 for a general.
export function manche(n, moi = 1, touche = () => {}) {
  if (n > 1) moi = Math.min(1, Math.max(force.moins, moi + force.reprise))
  const pv = {}, m = {
    pv, moi, foes: ENNEMIS.map((e) => ({ ...e, ...force[n] })), hp: 100,
    terms: {
      ring: { x: C.x, z: C.z, radius: R, out: 'wall' }, limit: 110, late: 'points', title: n === 1 ? 'Dojima et Sadae, chacun son tour' : 'Dojima et Sadae, ensemble',
      // The first round stops when one of them has clearly had enough.
      // The duel counts from 0 to 100, and whoever falls leaves its list.
      verdict: (r) => {
        const debout = Object.fromEntries((r?.foes ?? []).map((f, i) => [f.person?.name ?? i, Math.max(0, f.hp) / 100])), sain = (r?.hp ?? 100 * m.moi) / 100
        for (const nom of Object.keys({ ...pv, ...debout })) {
          const reste = debout[nom] ?? 0
          if (reste < (pv[nom] ?? 1) - 0.005) touche(0.5)
          pv[nom] = reste
        }
        if (sain < m.moi - 0.005) touche(1)
        m.moi = sain
        const tous = Object.values(pv)
        return n === 1 && tous.length && tous.reduce((s, v) => s + v, 0) / tous.length < 0.5 ? 'win' : undefined
      },
    },
  }
  m.hp = Math.round(100 * moi)
  return m
}
