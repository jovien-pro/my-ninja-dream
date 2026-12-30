import * as T from 'three'
import { V, PI, sin, cos } from '../../../geo.js'

// Painted paper, cut out: the scenery of the round room at the top of the tower.
// Everything is flat, coloured by hand and lit from the foot like on a stage, with
// the pale edge of a sheet that has been cut. A picture is a list of sheets, each
// at its own distance from the middle, so they slide in front of each other when
// one walks. Angles: 0 towards -z, then towards +x. Metres.
export const SECTEURS = 20, PAN = (2 * PI) / SECTEURS, BAS = -0.7
export const sur = (phi, r, y = 0) => V(r * sin(phi), y, -r * cos(phi))
const teinte = new T.Color()
// Two colours mixed, channel by channel.
export const mix = (a, b, t) => [16, 8, 0].reduce((o, d) => { const x = (a >> d) & 255; return o | (Math.round(x + (((b >> d) & 255) - x) * Math.min(1, Math.max(0, t))) << d) }, 0)

export class Papier {
  constructor() { this.s = Array.from({ length: SECTEURS }, () => ({ p: [], c: [], i: [] })) }
  secteur(phi) { return this.s[Math.floor((((phi % (2 * PI)) + 2 * PI) % (2 * PI)) / PAN) % SECTEURS] }
  point(o, v, hex, k = 1) {
    teinte.setHex(hex).multiplyScalar(k)
    o.p.push(v.x, v.y, v.z)
    o.c.push(teinte.r, teinte.g, teinte.b, 1)
    return o.p.length / 3 - 1
  }
  // A sheet all around: f(phi) is its upper edge. bas and haut: colours at the
  // foot and at the edge. tranche: the pale line where the scissors went.
  bande(r, f, bas, haut, { tranche = 0xfff3da, w = 0.05, pas = 14, k = 1, pied = BAS } = {}) {
    for (let s = 0; s < SECTEURS; s++) {
      const o = this.s[s]
      for (const [dr, dy, a, b] of tranche === null ? [[0, 0, bas, haut]] : [[0.05, w, tranche, tranche], [0, 0, bas, haut]]) {
        let avant = null
        for (let i = 0; i <= pas; i++) {
          const phi = (s + i / pas) * PAN, y = f(phi), rang = [0, 0.12, 0.45, 1].map((u) => this.point(o, sur(phi, r + dr, pied + (y + dy - pied) * u), mix(a, b, u ** 0.8), k * (1 + 0.22 * (1 - u) ** 3)))
          if (avant) for (let j = 0; j < 3; j++) o.i.push(avant[j], rang[j], rang[j + 1], avant[j], rang[j + 1], avant[j + 1])
          avant = rang
        }
      }
    }
    return this
  }
  // A shape cut in one sheet, standing at phi. pts: [[x, y], …] seen from the
  // middle, x to the right. Colours from the foot of the shape to its top.
  forme(phi, r, pts, bas, haut = bas, { tranche = 0xfff3da, w = 0.045, x = 0, y = 0, k = 1, e = 1 } = {}) {
    const o = this.secteur(phi), c = sur(phi, r), u = V(cos(phi), 0, sin(phi)), dehors = V(sin(phi), 0, -cos(phi))
    const l = pts.map(([a, b]) => new T.Vector2(a * e + x, b * e + y))
    if (T.ShapeUtils.isClockWise(l)) l.reverse()
    const faces = T.ShapeUtils.triangulateShape(l, []), ys = l.map((q) => q.y), y0 = Math.min(...ys), y1 = Math.max(...ys)
    const pose = (liste, recul, col) => {
      const n = liste.map((q) => this.point(o, c.clone().addScaledVector(u, q.x).addScaledVector(dehors, recul).setY(q.y), ...col(q)))
      for (const [a, b, d] of faces) o.i.push(n[a], n[b], n[d])
    }
    if (tranche !== null) {
      // The same outline, a finger wider, just behind.
      const large = l.map((q, i) => {
        const a = l[(i + l.length - 1) % l.length], b = l[(i + 1) % l.length], n1 = new T.Vector2(q.y - a.y, a.x - q.x).normalize(), n2 = new T.Vector2(b.y - q.y, q.x - b.x).normalize(), m = n1.add(n2), d = Math.max(0.5, m.length())
        return q.clone().addScaledVector(m.normalize(), (w * 2) / d)
      })
      pose(large, 0.035, () => [tranche, k])
    }
    pose(l, 0, (q) => [mix(bas, haut, (q.y - y0) / Math.max(1e-3, y1 - y0)), k])
    return this
  }
  // One mesh for each part of the circle, so that a picture can rise like a wave.
  pans(parent, mat) {
    return this.s.map((o) => {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(o.c, 4))
      g.setIndex(o.i)
      const m = new T.Mesh(g, mat)
      m.visible = false
      parent.add(m)
      return m
    })
  }
}
export const rond = (x, y, rx, ry = rx, n = 20, a0 = 0, a1 = 2 * PI) => Array.from({ length: n + (a1 - a0 < 6.2 ? 1 : 0) }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [x + rx * cos(a), y + ry * sin(a)] })
