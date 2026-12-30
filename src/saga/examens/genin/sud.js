import { plateau, ecart } from '../outils/plateau.js'
import { rencontres, voisins } from '../outils/rencontres.js'
import { coureur } from '../outils/foule.js'
import { poule } from '../modeles/poule.js'
import { E, noms, allure } from './troupe.js'
import { cris } from '../textes/genin.js'

// Wet shoes. Everybody walks to the south road, and Takeru walks next to you,
// because it is on his way.
const c = cris.sud
export const ligne = { x: 0, z: 84 }
// Around the great hall, by the lane on the east side.
// A cherry tree every few steps along the quay: the way runs on its river side.
const route = [{ x: 38.4, z: 16.1 }, { x: 5, z: 16.4 }, { x: 1.4, z: 20 }, { x: 0.6, z: 33 }, { x: 0.8, z: 44 }, { x: 3, z: 48.6 }, { x: 9, z: 48.8 }, { x: 16.2, z: 49 }, { x: 17.8, z: 53 }, { x: 18, z: 60 }, { x: 19.3, z: 64 }, { x: 19.2, z: 71 }, { x: 16, z: 78.6 }, { x: 1.6, z: 82 }]

export default {
  id: 'sud',
  name: 'Les chaussures mouillées',
  goal: 'Suis les autres jusqu’à la route du sud.',
  start(ctx) {
    const st = plateau(ctx, 'sud', { rayon: 60 }), { run } = st, partenaire = run.nom || 'takeru'
    let t = 0, retenue = 4, dites = 0, prochaine = 1.4, gouttes = 0, arrivee = 0
    const depart = { x: 38.4, z: 16.1 }
    const gens = noms.map((n, i) => {
      const a = st.acteur(E(n), { x: [36.6, 31, 29, 27, 24.6, 33, 22][i], z: 15.8 + (i % 3) * 0.4, yaw: Math.PI / 2 })
      a.mood(run.denouee && n === partenaire ? 'peine' : allure[n].humeur)
      return { n, a, va: coureur(st, a, { bond: 4 }), i: 1, pas: [0, 3.5, 3.7, 3, 2.7, 3.4, 3.2][i], cote: (i % 3) - 1 }
    })
    const takeru = gens[0]
    const kaede = ctx.book?.people?.kaede ? st.acteur('kaede', { x: -2.2, z: 38, yaw: -Math.PI / 2, attitude: 'porte' }) : null
    const hen = poule(st.root, st.mat)
    const suite = [...(partenaire === 'takeru' && run.denouee ? c.denoue : run.denouee ? c.denoue : run.chutes ? c.mouille : c.sec), ...c.jeu]
    const liste = rencontres(st, kaede ? [{ acteur: kaede, talk: 'examens.genin.kaede', rayon: 3 }] : [])
    const voix = voisins(st, [
      ...['gonta', 'setsu', 'yuzu'].map((n) => ({ acteur: gens.find((q) => q.n === n).a, cris: c[n], rayon: 3.6, tous: 60 })),
      ...(kaede ? [{ acteur: kaede, cris: c.kaede, rayon: 7, tous: 60 }] : []),
    ])
    // The nearest place on the way, and the next corner after it.
    function apres(p) {
      let k = 0, best = 1e9
      for (let i = 0; i < route.length - 1; i++) {
        const a = route[i], b = route[i + 1], u = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.z - a.z) * (b.z - a.z)) / ((b.x - a.x) ** 2 + (b.z - a.z) ** 2)))
        const d = Math.hypot(p.x - a.x - (b.x - a.x) * u, p.z - a.z - (b.z - a.z) * u)
        if (d < best) { best = d; k = i }
      }
      return k + 1
    }
    // Back to the road first, then along it: a corner of wall never stands between.
    function cap(p, loin = 3.4) {
      const k = apres(p), a = route[k - 1], b = route[k], L = Math.hypot(b.x - a.x, b.z - a.z), u = Math.max(0, Math.min(L, ((p.x - a.x) * (b.x - a.x) + (p.z - a.z) * (b.z - a.z)) / L))
      const cote = Math.hypot(p.x - a.x - ((b.x - a.x) * u) / L, p.z - a.z - ((b.z - a.z) * u) / L), d = u + Math.max(0.6, loin - cote * 1.2)
      if (d <= L || k === route.length - 1) return { x: a.x + ((b.x - a.x) * Math.min(d, L)) / L, z: a.z + ((b.z - a.z) * Math.min(d, L)) / L }
      const c = route[k + 1], M = Math.hypot(c.x - b.x, c.z - b.z), e = Math.min(d - L, M)
      return { x: b.x + ((c.x - b.x) * e) / M, z: b.z + ((c.z - b.z) * e) / M }
    }
    st.etat = () => ({ k: apres(st.hero()), takeru: [takeru.a.p.x, takeru.a.p.z].map((n) => +n.toFixed(1)), dites })
    st.aide = () => {
      if (st.enScene) return {}
      const h = st.hero()
      if (kaede && [...liste.reste].length && ecart(h, kaede.p) < 7) return ecart(h, kaede.p) < 1.8 ? { act: true } : { go: { ...kaede.p }, sprint: false }
      return { go: { ...cap(h), y: 0 }, sprint: false }
    }

    return {
      update(dt, time, input) {
        st.update(dt, time, input)
        const h = st.hero()
        if (retenue-- > 0) st.place(depart.x, depart.z, Math.PI / 2)
        if (st.enScene) return { hold: true }
        t += dt
        for (const q of gens) {
          if (q === takeru || q.fini) continue
          const w = q.i === route.length - 1, v = route[q.i], to = { x: v.x + q.cote * (w ? 1.8 : 0.9), z: v.z + (w ? 0.6 * (q.i % 2) : 0) }
          // They wait for the last one without admitting it.
          const devance = q.i > apres(h) + 1
          if (q.va.vers(to, devance ? 1.6 : q.pas, dt, 0.9) < 1) {
            if (w) { q.fini = true; q.a.pose_(allure[q.n].repos) } else q.i++
          }
        }
        // Takeru: half a step ahead, always.
        const v = cap(h, 5), d = ecart(h, v) || 1, ux = (v.x - h.x) / d, uz = (v.z - h.z) / d
        const but = { x: h.x + ux * 0.9 - uz * 1.3, z: h.z + uz * 0.9 + ux * 1.3 }
        if (ecart(takeru.a.p, but) > 0.5) takeru.va.vers(but, Math.min(12, Math.max(2.4, ecart(takeru.a.p, but) * 2.6)), dt, 0.4)
        else { takeru.a.halte(); takeru.a.face({ x: h.x + ux * 6, z: h.z + uz * 6 }) }
        // Prints of water, drier and drier.
        if ((gouttes -= dt) < 0 && t < 40) {
          gouttes = 0.34
          for (const q of gens) if (q.a.speed > 1) st.poussiere.spray({ x: q.a.p.x, y: q.a.p.y + 0.05, z: q.a.p.z }, { count: 3, color: 0xcfe6f2, speed: 0.8, up: 1.2, size: 0.045, life: 0.45, fall: 7 })
        }
        const r = gens[6].a
        hen.root.position.set(r.p.x + 0.7 * Math.cos(r.yaw), st.floor(r.p.x, r.p.z, r.p.y + 0.3), r.p.z - 0.7 * Math.sin(r.yaw))
        hen.root.rotation.y = r.yaw + 0.25 * Math.sin(time * 1.3)
        hen.pose(time, dt, r.speed, r.speed > 0.3 ? 'marche' : 'picore')
        // One talks while walking, and stops talking when the other is far.
        if ((prochaine -= dt) < 0 && dites < suite.length && ecart(takeru.a.p, h) < 5) {
          const [who, text] = suite[dites]
          if (st.say(who, text, { urgent: true })) { dites++; prochaine = 1 + text.length / 20 }
        }
        const texte = liste.update(dt, input)
        if (dites >= suite.length) voix.update()
        if (st.enScene) return { hold: true }
        // What Takeru has not said yet, he says at the line. Not for long.
        const la = ecart(h, ligne) < 4.6 || (h.z > 81 && Math.abs(h.x) < 4.5)
        arrivee = la ? arrivee + dt : 0
        if (la && ((dites >= suite.length && prochaine < 0.4) || arrivee > 14)) return { done: true }
        if (la) return { text: 'Les derniers arrivent. Takeru n’a pas fini sa phrase.' }
        return { target: { name: 'La route du sud', ...ligne }, text: texte }
      },
      clear() {
        hen.dispose()
        st.clear()
      },
    }
  },
}
