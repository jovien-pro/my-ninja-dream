import * as T from 'three'
import { V, PI, sin, cos, mix, clamp } from '../../../geo.js'

// The night around a tower that was sawn in two: a deep sky, a moon with its
// halo, three rows of roofs that lose their colour with the distance, a few
// windows where somebody is still up. Painted light, no lamp: it costs nothing.
const wild = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
export function nuit(parent, { r = 58, lune = [0.25, 0.2] } = {}) {
  const root = new T.Group(), jete = [], cote = new T.Color(), fond = [new T.Color(0x070b1f), new T.Color(0x141c46), new T.Color(0x34457f), new T.Color(0x5b6aa6)]
  parent.add(root)
  const peint = (g, extra) => {
    const m = new T.MeshBasicMaterial({ vertexColors: true, fog: false, ...extra }), mesh = new T.Mesh(g, m)
    root.add(mesh)
    jete.push(g, m)
    return mesh
  }
  // The dome, with the glow of the town along its lower edge.
  const dome = new T.SphereGeometry(r, 40, 28), p = dome.attributes.position, c = new Float32Array(p.count * 4)
  const vers = V(lune[0], lune[1], -1).normalize()
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i) / r, k = clamp((h + 0.12) / 0.8), a = k < 0.16 ? [3, 2, k / 0.16] : k < 0.45 ? [2, 1, (k - 0.16) / 0.29] : [1, 0, (k - 0.45) / 0.55]
    cote.copy(fond[a[0]]).lerp(fond[a[1]], a[2])
    const halo = Math.max(0, (p.getX(i) * vers.x + p.getY(i) * vers.y + p.getZ(i) * vers.z) / r) ** 26
    c.set([cote.r + halo * 0.12, cote.g + halo * 0.16, cote.b + halo * 0.24, 1], i * 4)
  }
  dome.setAttribute('color', new T.BufferAttribute(c, 4))
  peint(dome, { side: T.BackSide })

  // Quads, all in one mesh: x, y on a wall that bends around the tower.
  const pos = [], col = [], tour = (x, y, d) => { const a = x / d; return [d * sin(a), y, -d * cos(a)] }
  const tri = (a, b, e, hex, k = 1) => { cote.set(hex).multiplyScalar(k); for (const q of [a, b, e]) { pos.push(...q); col.push(cote.r, cote.g, cote.b, 1) } }
  const quad = (d, x0, y0, x1, y1, hex, k = 1) => { const A = tour(x0, y0, d), B = tour(x1, y0, d), C = tour(x1, y1, d), D = tour(x0, y1, d); tri(A, B, C, hex, k); tri(A, C, D, hex, k) }
  // Moon and stars.
  const centre = vers.clone().multiplyScalar(r * 0.96), u = V(1, 0, 0).addScaledVector(vers, -vers.x).normalize(), w = V().crossVectors(vers, u)
  const disque = (l, hex, dx = 0, dy = 0, avance = 0) => { const at = (a) => centre.clone().multiplyScalar(1 - avance).addScaledVector(u, dx + l * cos(a)).addScaledVector(w, dy + l * sin(a)).toArray(); for (let i = 0; i < 36; i++) tri(at(0).map((_, n) => centre.clone().multiplyScalar(1 - avance).addScaledVector(u, dx).addScaledVector(w, dy).toArray()[n]), at((i / 36) * PI * 2), at(((i + 1) / 36) * PI * 2), hex) }
  disque(2.5, 0xf4ecd2)
  for (const [x, y, l] of [[-0.8, 0.6, 0.5], [0.5, -0.4, 0.7], [0.9, 0.9, 0.3], [-0.3, -1.2, 0.36]]) disque(l, 0xe0d6bb, x, y, 0.004)
  for (let i = 0; i < 420; i++) {
    const a = (wild(i) - 0.5) * 5.2, h = 0.16 + 0.8 * wild(i + 500) ** 1.3, q = V(sin(a) * Math.sqrt(1 - h * h), h, -cos(a) * Math.sqrt(1 - h * h)), l = 0.06 + 0.13 * wild(i + 900) ** 3
    if (q.distanceTo(vers) < 0.12) continue
    q.multiplyScalar(r * 0.97)
    const e1 = V(cos(a), 0, sin(a)), up = V(0, 1, 0), at = (dx, dy) => q.clone().addScaledVector(e1, dx).addScaledVector(up, dy).toArray(), k = 0.45 + 0.55 * wild(i + 77)
    tri(at(-l, 0), at(l, 0), at(0, l * 1.6), i % 5 ? 0xdfe8ff : 0xffe6b8, k)
    tri(at(l, 0), at(-l, 0), at(0, -l * 1.6), i % 5 ? 0xdfe8ff : 0xffe6b8, k)
  }
  // Three rows of roofs, from the haze to the dark.
  const rangees = [[52, 0x3a4a80, -7, 0.5], [45, 0x232f5c, -8.4, 0.8], [37, 0x131a38, -10.6, 1]]
  for (const [n, [d, teinte, sol, feu]] of rangees.entries()) {
    const tout = PI * d * 0.86
    quad(d, -tout, -40, tout, sol, teinte)
    for (let i = 0, x = -tout; x < tout; i++) {
      const g = n * 1000 + i * 7, l = (4.6 + 5 * wild(g)) * (1 + 0.12 * n), h = 2 + 5.4 * wild(g + 1) * (wild(g + 2) > 0.72 ? 1.7 : 1), m = x + l / 2, haut = sol + h, e = l * 0.09, H = 1.1 + 1.2 * wild(g + 3)
      quad(d - 0.1, x + e, sol - 1, x + l - e, haut, teinte, 1.04)
      // A roof that turns up at both ends, and its ridge.
      const profil = [[-0.62, 0.14], [-0.52, -0.02], [-0.3, 0.3], [-0.12, 0.86], [0.12, 0.86], [0.3, 0.3], [0.52, -0.02], [0.62, 0.14]].map(([a, b]) => tour(m + a * l, haut + b * H, d - 0.2)), pied = tour(m, haut - 0.12, d - 0.2)
      for (let j = 0; j + 1 < profil.length; j++) tri(pied, profil[j], profil[j + 1], teinte, 0.84)
      quad(d - 0.22, m - l * 0.14, haut + 0.8 * H, m + l * 0.14, haut + 0.95 * H, teinte, 0.7)
      if (wild(g + 5) > 0.62) quad(d - 0.15, m + l * 0.2, haut + 0.2, m + l * 0.27, haut + H * 1.3, teinte, 0.8)
      // Who does not sleep.
      for (let k = 0; k < 3; k++) if (wild(g + 11 + k) > 0.5) { const wx = x + l * (0.24 + 0.24 * k), wy = sol + h * (0.3 + 0.4 * wild(g + 21 + k)); quad(d - 0.25, wx, wy, wx + 0.62, wy + 0.8, 0xffb45e, feu * (0.6 + 0.4 * wild(g + 31 + k))); quad(d - 0.27, wx + 0.29, wy, wx + 0.33, wy + 0.8, teinte); quad(d - 0.27, wx, wy + 0.38, wx + 0.62, wy + 0.42, teinte) }
      x += l * mix(0.92, 1.25, wild(g + 4))
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 4))
  peint(g, { side: T.DoubleSide })
  return { root, dispose() { root.removeFromParent(); for (const o of jete) o.dispose() } }
}
