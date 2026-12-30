import { DEBOUT, LIBRE, double, miroir, pose } from '../double.js'

// The hero, when his whole body has something to do: a parcel in his arms, or
// his nose in the grass. The rest of the time the one of the game is there, who
// runs and jumps better than any copy.
const BRAS = [0.15, 0.1, -0.31, 1, -0.5, 0.25, -0.5, 0.35, 0.45]
export const COLIS = pose(LIBRE, { torse: [0.03, 0, 0], tete: [-0.06, 0, 0], g: BRAS.map((v, i) => ([0, 3, 6].includes(i) ? -v : v)), d: BRAS, bras: 1, buste: 0.45 })
// « Tenez. » Both arms go, and the back follows.
export const TENEZ = pose(COLIS, { torse: [-0.16, 0, 0], tete: [0.1, 0, 0], g: [-0.13, 0.22, -0.5, -0.7, -1, 0.1, -0.4, 0.2, 0.3], d: [0.13, 0.22, -0.5, 0.7, -1, 0.1, 0.4, 0.2, 0.3], buste: 0.8 })
// A foot stays behind, the rest goes on.
const ACCROCHE = pose(DEBOUT, {
  hanches: [0, 0.16, -0.16, -0.5, 0.1, 0.05], torse: [-0.24, 0.1, 0], tete: [0.3, 0, 0],
  g: [-0.38, 0.34, -0.42, -1, -0.3, 0.2, 0, 0, 0], d: [0.38, 0.4, -0.36, 1, -0.3, 0.2, 0, 0, 0], pg: [-0.13, 0, -0.34, 0.1, 0], pd: [0.12, 0.13, 0.52, -0.1, -0.7],
})
const PLAT = pose(DEBOUT, {
  hanches: [0, 0.77, 0.06, -1.4, 0, 0.03], torse: [0.16, 0, 0.03], tete: [0.62, 0.1, 0.08],
  g: [-0.3, 0.52, -0.24, -1, 0.1, 0.5, 0, 0.5, 0], d: [0.32, 0.6, -0.2, 1, 0.1, 0.5, 0, 0.5, 0], pg: [-0.14, 0.02, 0.86, 0.1, -1.2], pd: [0.16, 0.16, 0.74, -0.2, -1.5],
})
const GENOU = pose(DEBOUT, {
  hanches: [0, 0.46, 0.04, -0.2, 0, 0], torse: [-0.3, 0, 0], tete: [-0.3, -0.25, 0.04],
  g: [-0.13, 0.02, -0.34, -0.9, -0.6, 0.4, 0, 0.3, 0.2], d: [0.24, -0.26, -0.2, 0.9, -0.2, 0.6, 0.2, 0.3, 0.2], pg: [-0.14, 0, -0.3, 0.06, 0], pd: [0.13, 0.075, 0.36, -0.1, -1.15],
})
export const CHUTES = { ACCROCHE, PLAT, GENOU, GENOU_G: miroir(GENOU) }

export function heros(t) {
  const h0 = t.hero(), d = double(t, 'hero', h0.x, h0.z, h0.yaw)
  let on = false
  // It stays out of the stage: this one says when it plays.
  t.props.delete(d)
  d.porte = () => { const h = t.hero(); return { x: h.x, y: h.y, z: h.z, yaw: h.yaw, v: h.speed ?? 0 } }
  if (d.root) d.root.visible = false
  const me = {
    d, who: 'hero',
    get la() { return on }, get rig() { return on ? d.rig : null }, get root() { return d.root },
    get x() { return d.x }, get y() { return d.y }, get z() { return d.z }, get yaw() { return d.yaw },
    prend(p = COLIS, sec = !on) {
      if (sec) Object.assign(d, d.porte())
      on = true
      d.tient(p, { sec, vite: 14 })
      return d
    },
    lache() {
      if (!on) return
      on = false
      // A film may have hidden the copy: next time it is there again.
      d.montre(true)
      if (d.root) d.root.visible = false
      t.ctx.game?.pose?.(null)
    },
    // `s` seconds in the grass, then the street has its hero back.
    trebuche(s = 0.8, puis = null) {
      me.prend(ACCROCHE)
      d.joue([[0, ACCROCHE, 30], [0.17, PLAT, 24, 0.7], [s * 0.72, GENOU, 17]], { fin: s, puis: () => { me.lache(); puis?.() } })
    },
    update(dt, time) {
      if (!on) return
      d.update(dt, time)
      // Let go in the middle of this very image (the end of a fall): the copy has just
      // hidden the hero once more, and nobody would bring them back.
      if (!on) d.root && (d.root.visible = false), t.ctx.game?.pose?.(null)
    },
    clear() { d.clear() },
  }
  t.props.add(me)
  return me
}
