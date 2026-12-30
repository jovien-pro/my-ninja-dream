import { P, Y, vers } from './arene.js'
import { PI } from '../../../geo.js'
import { caporal, barriere, lanterne } from '../modeles/caporal.js'

// The north gate in the evening: a barrier, the keeper of the stadium with his
// lantern, and Caporal. She goes from point to point, at her own pace, and
// nobody tells her to.
export const ZN = 'zenroku'
const doucement = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
export function porteNord(st) {
  const { gens, mets, lum, foule } = st
  const barre = barriere(st.root, st.mat), lampe = lanterne(st.root, st.mat), oie = caporal(st.root, st.mat)
  barre.position.set(P(0, -12.62).x, Y, P(0, -12.62).z)
  st.root.remove(lampe)
  mets(ZN, P(0.86, -13.75), PI, null).mood('calme')
  gens[ZN].pose.carry = { object: lampe, where: 'hand', at: [0, -0.085, -0.01] }
  lum.ajoute({ ...P(1.05, -13.55, 0.75) }, { color: [1, 0.68, 0.32], power: 3.2, soft: 1.1, souffle: 0.1 })
  const o = { ...P(-0.78, -13.2), y: Y, yaw: PI, v: 0, but: null, etat: 'guette', pas: 0, lent: 1 }
  return {
    o,
    va(route, vite = 0.62) { o.but = [...route]; o.vite = vite; o.etat = 'marche' },
    la(q, etat = 'guette', lent = 1) { Object.assign(o, { x: q.x, z: q.z, yaw: q.yaw ?? o.yaw, vise: q.yaw, but: null, v: 0, etat, lent }) },
    update(dt, t) {
      const q = o.but?.[0]
      if (q) {
        const d = Math.hypot(q.x - o.x, q.z - o.z), fin = o.but.length === 1
        o.v += ((fin ? Math.min(o.vite, 0.12 + d * 1.3) : o.vite) - o.v) * (1 - Math.exp(-dt * 4))
        o.yaw = doucement(o.yaw, vers(o, q), 1 - Math.exp(-dt * 4.5))
        const pas = Math.min(d, o.v * dt)
        o.x += (d ? (q.x - o.x) / d : 0) * pas
        o.z += (d ? (q.z - o.z) / d : 0) * pas
        if ((o.pas += pas) > 0.17) { o.pas = 0; foule.bruit.palme?.(0.1) }
        if (d < 0.05) {
          o.but.shift()
          if (!o.but.length) {
            o.but = null
            if (q.yaw !== undefined) o.vise = q.yaw
            if (q.salue) st.after(0.9, () => { if (!o.but && o.etat === 'marche') { o.etat = 'salue'; o.lent = 1.5 } })
          }
        }
      } else {
        o.v *= Math.exp(-dt * 9)
        if (o.vise !== undefined) o.yaw = doucement(o.yaw, o.vise, 1 - Math.exp(-dt * 3))
      }
      oie.root.position.set(o.x, Y, o.z)
      oie.root.rotation.y = o.yaw
      oie.pose(t, dt, o.v, o.etat, o.lent)
    },
    clear() {
      for (const x of [barre, lampe]) { x.removeFromParent(); x.traverse((m) => m.geometry?.dispose()) }
      oie.dispose()
    },
  }
}
