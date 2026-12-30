import { ecart, nomDe } from './plateau.js'

// People and things one may stop at, or not. Nothing on the compass: they call,
// they gleam, and the key appears when the hero stands close.
export function rencontres(st, liste) {
  const reste = new Set(liste)
  return {
    reste,
    update(dt, input) {
      const h = st.hero()
      let pres = null, d0 = 9
      for (const q of reste) {
        if (q.si && !q.si()) continue
        const p = q.acteur?.p ?? q.lieu, d = ecart(p, h)
        if (d < (q.rayon ?? 2.4) && Math.abs(p.y - h.y) < 1.8 && d < d0) { pres = q; d0 = d }
      }
      if (!pres) return ''
      if (input.pressed || input.strike) {
        reste.delete(pres)
        if (pres.acteur) { pres.acteur.halte(); pres.acteur.face(h) }
        st.parler(typeof pres.talk === 'function' ? pres.talk() : pres.talk, () => pres.apres?.())
        return ''
      }
      return st.touche() + ' : ' + (pres.texte || 'parler à ' + nomDe(pres.acteur.id))
    },
  }
}
// A sentence for whoever comes near, each person at their own pace.
export function voisins(st, liste) {
  return {
    update() {
      const h = st.hero()
      for (const q of liste) {
        if (q.si && !q.si()) continue
        if (ecart(q.acteur.p, h) < (q.rayon ?? 5) && st.dire(q.acteur.id, q.cris, { every: q.tous ?? 14 })) return
      }
    },
  }
}
