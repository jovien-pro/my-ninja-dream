import { V } from '../../../geo.js'
import { corde } from '../modeles/decor.js'

// A rope between two waists: it hangs, it tightens, it holds.
export function lien(st, a, b, { longueur = 7, color, n = 26 } = {}) {
  const fil = corde(st.root, st.mat, { n, color, r: 0.032 }), points = Array.from({ length: 12 }, () => V())
  let secoue = 0, noue = true
  const self = {
    fil, longueur, passe: null, tension: 0,
    get noue() { return noue },
    denoue() { noue = false },
    secoue(k = 1) { secoue = k },
    show(on) { fil.show(on) },
    update(dt, time) {
      secoue = Math.max(0, secoue - dt * 1.6)
      const p = a(), q = b()
      const u = V(p.x, p.y, p.z), v = V(q.x, q.y, q.z)
      if (!noue) return
      const via = self.passe
      const d = via ? u.distanceTo(via) + v.distanceTo(via) : u.distanceTo(v)
      self.tension = Math.max(0, Math.min(1, (d - longueur * 0.72) / (longueur * 0.28)))
      const mou = d < longueur ? Math.min(0.92, d * Math.sqrt(0.375 * Math.max(0, longueur / Math.max(0.4, d) - 1))) : 0
      points.forEach((w, i) => {
        const t = i / 11
        if (via) t < 0.5 ? w.lerpVectors(u, via, t * 2) : w.lerpVectors(via, v, t * 2 - 1)
        else {
          w.lerpVectors(u, v, t)
          w.y -= 4 * mou * t * (1 - t)
        }
        w.y += secoue * 0.1 * Math.sin(time * 42 + i * 1.3) * Math.sin(t * Math.PI)
      })
      fil.set(points)
    },
    clear() {},
  }
  st.add(self)
  return self
}

// Pulling somebody up: one breath, one pull. Anyone can hammer the key, but
// pulling with the breath goes three times faster.
export function traction(st, { force = 1, souffle = 0.86, bon = null, fini }) {
  let k = 0, t = 0, coups = 0, justes = 0
  const c = st.cercle(st.hero(), 1.5, 0xffd27a)
  return {
    get k() { return k },
    get juste() { return coups ? justes / coups : 0 },
    // How close to the right moment, 0 to 1. For the automatic player.
    get appel() { return Math.abs(t - souffle) < 0.1 },
    update(dt, appui, aide = 1) {
      const avant = t
      t += dt
      if (avant < souffle && t >= souffle) st.bell(330)
      if (t > souffle + 0.2) t -= souffle
      k = Math.max(0, k - dt * 0.02)
      c.root.scale.setScalar(Math.max(0.25, 1.5 - 1.1 * Math.min(1, t / souffle)))
      c.move(st.hero())
      if (appui) {
        const juste = Math.abs(t - souffle) < 0.19 || t < 0.06
        coups++
        justes += juste
        k += (juste ? 0.21 : 0.09) * force * aide
        c.tint(juste ? 0x8dffb0 : 0xffd27a)
        st.bell(juste ? 523 : 262)
        if (juste) { st.anneaux.ring(st.hero(), 2.2, 0x8dffb0, 0.4); bon?.() }
        if (juste) t = 0
      }
      if (k >= 1) {
        st.drop(c)
        fini()
        return true
      }
      return false
    },
    clear() { st.drop(c) },
  }
}
