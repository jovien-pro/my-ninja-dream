import { Matrix4 } from 'three'
import { V, clamp, group } from '../../../geo.js'

// Actors, voices and shots, the same for every round of the last evening. Points
// are those of the stage: { x, y, z }, yaw 0 towards -z.
const { sin, cos, hypot, exp, abs } = Math
export const vers = (a, b) => Math.atan2(a.x - b.x, a.z - b.z)
export const duree = (text) => 0.9 + text.split(/\s+/).length / 3
export const doux = (k) => { const x = clamp(k); return x * x * (3 - 2 * x) }
export const deg = Math.PI / 180
// A point seen from somebody: so far in front, so far to the right, that high.
export const de = (p, avant, droite = 0, haut = 0) => ({ x: p.x - sin(p.yaw) * avant + cos(p.yaw) * droite, y: (p.y ?? 0) + haut, z: p.z - cos(p.yaw) * avant - sin(p.yaw) * droite })

export function scene(st, { sol = (x, z, y = 0) => st.floor(x, z, y + 0.6) } = {}) {
  const { ctx } = st, gens = {}, marches = new Map()
  // Somebody held at a point, with an attitude. corps: another body than their own.
  const mets = (id, p, yaw = p.yaw ?? 0, pose = null, extra, corps) => {
    marches.delete(id)
    const y = p.y ?? sol(p.x, p.z), a = (gens[id] ??= st.acteur(id, { x: p.x, y, z: p.z, yaw }, corps ? { corps } : {}))
    a.libre = false
    a.tenu = { x: p.x, y, z: p.z, yaw, speed: 0 }
    a.yaw = yaw
    a.pose.snap = true
    return a.pose_(pose, extra)
  }
  const marche = (id, trajet, vitesse = 1.9, fin = null) => { gens[id].pose_(null); marches.set(id, { trajet: [].concat(trajet), vitesse, fin }) }
  const tourne = (id, yaw, vif = 5) => marches.set(id, { tour: yaw, vif })
  const face = (id, q, vif) => tourne(id, vers(gens[id].p, q), vif)
  st.add({ update(dt) {
    for (const [id, m] of [...marches]) {
      const a = gens[id], p = a.tenu
      if (m.trajet) {
        const [q] = m.trajet, d = hypot(q.x - p.x, q.z - p.z), pas = m.vitesse * dt
        const pose = (x, z) => ({ x, z, y: q.y ?? sol(x, z, p.y) })
        if (d <= pas) {
          m.trajet.shift()
          a.tenu = { ...p, ...pose(q.x, q.z), speed: m.trajet.length ? m.vitesse : 0 }
          if (!m.trajet.length) { marches.delete(id); if (q.yaw !== undefined) tourne(id, q.yaw); m.fin?.() }
          continue
        }
        a.tenu = { ...p, ...pose(p.x + ((q.x - p.x) / d) * pas, p.z + ((q.z - p.z) / d) * pas), yaw: vers(p, q), speed: m.vitesse }
      } else {
        const d = Math.atan2(sin(m.tour - p.yaw), cos(m.tour - p.yaw))
        a.tenu = { ...p, yaw: p.yaw + d * (1 - exp(-dt * m.vif)), speed: 0 }
        if (abs(d) < 0.01) marches.delete(id)
      }
    }
  } })
  const prenom = ctx.save?.name || 'toi', dire = (text) => text.replaceAll('{nom}', prenom)
  let fil = null
  function ligne() {
    const { liste, crochets } = fil, [who, text, humeur] = liste[fil.i]
    if (humeur) gens[who]?.mood(humeur)
    fil.reste = duree(text) + 0.25
    st.say(who, dire(text), { urgent: true })
    crochets[fil.i++]?.()
  }
  const recit = {
    get parle() { return !!fil },
    dis(liste, fin = null, crochets = {}) { if (!liste?.length) return fin?.(); fil = { liste, fin, crochets, i: 0, reste: 0 }; ligne() },
    tais() { fil = null },
    update(dt) {
      if (!fil || (fil.reste -= dt) > 0) return
      if (fil.i < fil.liste.length) return ligne()
      const { fin } = fil
      fil = null
      fin?.()
    },
  }
  // A shot that lasts as long as its line.
  const plan = (l, cadre) => {
    const [who, text, humeur] = l ?? []
    return { libre: true, exact: true, fov: 38, ...cadre, seconds: cadre.seconds ?? duree(text) + (cadre.plus ?? 0.35), who: l && who, text: l && dire(text), start: () => { if (humeur) gens[who]?.mood(humeur); cadre.start?.() } }
  }
  // Everything held in front of the lens hangs there.
  const vue = group(st.root), regard = new Matrix4(), haut = V(0, 1, 0)
  function tiens(view, base = 44) {
    vue.position.set(view.from.x, view.from.y, view.from.z)
    vue.quaternion.setFromRotationMatrix(regard.lookAt(V(view.from.x, view.from.y, view.from.z), V(view.to.x, view.to.y, view.to.z), haut))
    const k = Math.tan(((view.fov ?? base) * deg) / 2) / Math.tan((base / 2) * deg)
    vue.scale.set(k, k, 1)
  }
  return Object.assign(st, { gens, mets, marche, tourne, face, marches, recit, plan, vue, tiens, dire, calme: !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches })
}
