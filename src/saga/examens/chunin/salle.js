import * as T from 'three'
import { PI } from '../../../geo.js'
import { polaire, FOND } from '../modeles/conseil.js'

// Places in the council chamber, for the rounds of the night. Stage metres.
export const C = { x: 0, z: -55 }, deg = PI / 180, TANE = 'coeur.tane'
export const monde = (p, y) => ({ x: C.x + p.x, y: FOND + y, z: C.z + p.z })
export const pol = (phi, r, y) => monde(polaire(phi, r), y)
export const angle = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))
export const duree = (text) => 0.9 + text.split(/\s+/).length / 3

// Lines one after the other, while the player goes on playing. `nom` replaces {nom}.
export function suite(st, lignes, fin) {
  const nom = st.ctx.save?.name || 'toi'
  let i = 0
  const suivante = () => {
    if (i >= lignes.length) return fin?.()
    const [who, brut] = lignes[i++], text = brut.replace('{nom}', nom)
    st.say(who, text, { urgent: true })
    st.after(duree(text), suivante)
  }
  suivante()
}
// A lens that eases from one frame to the next, and cuts when told to.
export function objectif() {
  let from = null, to, fov
  return {
    coupe() { from = null },
    vers(dt, a, b, f, vif = 5) {
      const k = 1 - Math.exp(-dt * vif)
      if (!from) { from = { ...a }; to = { ...b }; fov = f }
      for (const n of ['x', 'y', 'z']) { from[n] += (a[n] - from[n]) * k; to[n] += (b[n] - to[n]) * k }
      fov += (f - fov) * k
      return { from: { ...from }, to: { ...to }, fov }
    },
  }
}

// A soft round of light on whatever lies under somebody who hangs: where the
// hand will come down. It turns from moon to gold once the aim is good.
export function rond(st) {
  const n = 40, bagues = [[0, 0.16], [0.55, 0.1], [0.8, 0.2], [0.9, 0.95], [0.955, 0.95], [1, 0]], pos = [], voile = [], index = []
  for (const [r, a] of bagues) for (let i = 0; i < n; i++) { const w = (i / n) * PI * 2; pos.push(r * Math.sin(w), 0, r * Math.cos(w)); voile.push(1, 1, 1, a) }
  for (let j = 0; j + 1 < bagues.length; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + ((i + 1) % n); index.push(a, a + n, b, b, a + n, b + n) }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(voile, 4))
  g.setIndex(index)
  const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }), mesh = new T.Mesh(g, m), loin = new T.Color(0x9fc0ff), bon = new T.Color(0xffc45a)
  mesh.renderOrder = 4
  mesh.visible = false
  st.root.add(mesh)
  let k = 0, voit = 0, t = 0
  return {
    // p: a point of the stage. r: radius. juste: the aim is good. montre: shown.
    a(dt, p, r, juste, montre = true) {
      t += dt
      k += ((juste ? 1 : 0) - k) * (1 - Math.exp(-dt * 12))
      voit += ((montre ? 1 : 0) - voit) * (1 - Math.exp(-dt * 9))
      mesh.visible = voit > 0.02
      if (!mesh.visible) return
      mesh.position.set(p.x, p.y + 0.025, p.z)
      mesh.scale.setScalar(r * (1 - 0.14 * k + 0.05 * k * Math.sin(t * 9)))
      m.color.copy(loin).lerp(bon, k).multiplyScalar(1.1 + 0.7 * k)
      m.opacity = voit * (0.55 + 0.35 * k)
    },
    clear() { mesh.removeFromParent(); g.dispose(); m.dispose() },
  }
}
