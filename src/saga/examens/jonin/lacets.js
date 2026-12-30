import './ici.js'
import { Batch, V, CLOTH, PI, array, clamp, group, mix } from '../../../geo.js'
import { main } from '../modeles/main.js'
import { vivants } from '../modeles/tenue.js'
import { couleurs } from '../modeles/enfants.js'

// One knee on the ground, two hands, a lace that drags. Nothing says better who
// looks after whom; and nobody has ever refused to talk to the one who ties it.
// Left loop, right loop, pull. The other hand or the button does as well.
const { sin, cos, abs, max, min, exp, hypot, atan2 } = Math
const doux = (k) => { const x = clamp(k); return x * x * (3 - 2 * x) }

export function lacets(st) {
  const paumes = [true, false].map((gauche) => { const m = main(st.vue, st.mat, { gauche, bras: 1.35, ample: 0.62 }); m.root.visible = false; return m })
  const noeud = group(st.root), brins = [], boucles = [], W = V(), S = V()
  let bouton = null
  noeud.visible = false
  function coud(teinte) {
    noeud.traverse((o) => o.isMesh && o.geometry.dispose())
    noeud.clear()
    brins.length = boucles.length = 0
    // x: the side it falls on, seen by whoever kneels in front.
    for (const v of [-1, 1]) {
      const g = group(noeud), o = group(noeud), b = new Batch(), q = new Batch()
      b.pipe([V(0, 0, 0), V(-v * 0.03, 0.006, -0.018), V(-v * 0.062, -0.028, -0.036), V(-v * 0.088, -0.05, -0.04), V(-v * 0.118, -0.052, -0.026)], [0.0042, 0.0042, 0.004, 0.004, 0.0034], teinte, CLOTH, 7)
      b.mesh(g, st.mat)
      q.pipe(array(17, (i) => { const a = (i / 16) * 2 * PI, l = (1 - cos(a)) / 2; return V(-v * 0.072 * l, 0.024 * l - 0.017 * l * l + 0.021 * sin(a) * l, -0.012 - 0.018 * l) }), 0.0043, teinte, CLOTH, 7)
      q.mesh(o, st.mat)
      brins.push(g)
      boucles.push(o)
    }
    const b = new Batch()
    b.ball(0, 0.004, -0.012, 0.0105, 0.0095, 0.0095, teinte, CLOTH, 10)
    bouton = group(noeud)
    b.mesh(bouton, st.mat)
  }

  let b = null, botte = false, tete = 1, cote = 1, fait = [0, 0, 0], k = [0, 0, 0], x0 = 0, t = 0, la = 0, geste = null, lent = 0, oeil = null
  const pied = (v = V()) => {
    const f = vivants.get(b.id)?.rig?.limbs[cote]?.foot, p = b.a.p, w = b.a.yaw
    if (f) st.root.worldToLocal(f.getWorldPosition(v))
    else v.set(p.x + 0.09 * cos(w), p.y + 0.08, p.z - 0.09 * sin(w))
    return v
  }
  const me = st.add({
    get b() { return b }, get fini() { return fait[2] && k[2] >= 1 }, get prets() { return fait[0] && fait[1] }, get tous() { return fait[0] + fait[1] + fait[2] },
    // Kneels in front of this one. `pied`: which foot; `neuf` false keeps the hands where they are.
    vise(qui, { pied: p = 1, chausse = false, double = false } = {}) {
      const autre = b !== qui
      // A second knot over the first: the shoe is hers in seven years.
      if (double) { fait = [0, 0, 0]; k = [0.35, 0.35, 0.5]; geste = null; t = 0.2; lent = 0; return }
      b = qui
      cote = p
      botte = chausse
      tete = me.taille?.(qui) ?? 1.1
      coud(chausse ? 0xd8402c : couleurs[qui.i])
      noeud.visible = true
      fait = [0, 0, 0]
      k = [0, 0, 0]
      geste = null
      t = lent = 0
      if (autre) la = 0
    },
    // They pull their foot away: all of it has to be done again.
    defait() { if (fait[2]) return false; fait = [0, 0, 0]; geste = null; lent = 0; return true },
    range() { b = null; noeud.visible = false; for (const p of paumes) p.root.visible = false },
    aide() { return !b || me.fini || t < 0.8 ? {} : geste || lent < 0.75 ? { x: 0, hold: true } : !fait[0] ? { x: -1 } : !fait[1] ? { x: 1 } : { act: true } },
    noue(input, dt) {
      if (!b || fait[2]) return null
      const x = abs(input.x || 0) > 0.5 ? (input.x > 0 ? 1 : -1) : 0
      let i = -1
      lent += dt
      if (x && !x0) i = x < 0 ? 0 : 1
      else if (x && x !== x0) i = x < 0 ? 0 : 1
      if (input.pressed || lent > 5) i = !fait[0] ? 0 : !fait[1] ? 1 : 2
      x0 = x
      if (i < 0 || t < 0.35 || (geste && geste.t < 0.2) || fait[i] || (i === 2 && !me.prets)) return null
      fait[i] = 1
      lent = 0
      geste = { i, t: 0 }
      st.bell([392, 494, 587][i])
      if (i === 2) { st.after(0.09, () => st.bell(880)); b.creux = 1; st.poussiere.spray({ x: noeud.position.x, y: noeud.position.y, z: noeud.position.z }, { count: 6, color: 0xfff1c8, speed: 0.8, up: 0.8, size: 0.018, life: 0.4, fall: 3 }) }
      return i
    },
    invite(l) {
      if (!b || fait[2] || t < 0.35) return
      if (!fait[0]) st.invite('◀', l.gauche)
      else if (!fait[1]) st.invite('▶', l.droite)
      else st.invite(st.touche(), l.serre)
    },
    // Where one looks from: low enough to see the face and the foot together.
    vue(dt, time) {
      const p = b.a.p, w = b.a.yaw, f = { x: -sin(w), z: -cos(w) }, base = me.base ?? { d: 1.1 * tete, y: 0.64 * tete, a: 0.48 * tete, cote: 0 }
      const from = { x: p.x + base.d * f.x + base.cote * cos(w), y: p.y + base.y + (st.calme ? 0 : 0.006 * sin(time * 1.7)), z: p.z + base.d * f.z - base.cote * sin(w) }, to = { x: p.x + 0.12 * f.x, y: p.y + base.a, z: p.z + 0.12 * f.z }
      const e = oeil && la ? 1 - exp(-dt * 5.5) : oeil ? 1 - exp(-dt * 5.5) : 1
      if (!oeil) oeil = { from, to }
      for (const q of ['x', 'y', 'z']) { oeil.from[q] += (from[q] - oeil.from[q]) * e; oeil.to[q] += (to[q] - oeil.to[q]) * e }
      la = min(1, la + dt * 1.6)
      return { from: { ...oeil.from }, to: { ...oeil.to }, fov: 56 }
    },
    oublie() { oeil = null; me.base = null },
    // The lace alone goes away, for a shoe that is still in the hand.
    cache(oui) { noeud.visible = !oui },
    // After st.tiens(view): the hands and the lace, where the foot is now.
    mains(dt, time = 0) {
      if (!b) return
      t += dt
      for (let i = 0; i < 3; i++) k[i] += ((fait[i] ? 1 : 0) - k[i]) * (1 - exp(-dt * (fait[i] ? 11 : 16))) + (fait[i] ? dt * 0.6 : 0), (k[i] = clamp(k[i]))
      const w = b.a.yaw, p = pied(W)
      noeud.position.set(p.x - (botte ? 0.052 : 0.05) * sin(w), max(b.a.p.y + 0.055, p.y + (botte ? 0.0 : -0.012)), p.z - (botte ? 0.052 : 0.05) * cos(w))
      noeud.rotation.y = w
      noeud.scale.setScalar(1.3)
      const serre = k[2], rebond = 1 + 0.22 * sin(PI * serre)
      for (const i of [0, 1]) {
        const m = max(0.01, k[i]) * mix(1.22, 0.92, serre) * rebond
        boucles[i].visible = k[i] > 0.03
        boucles[i].scale.setScalar(m)
        boucles[i].rotation.z = (i ? -1 : 1) * 0.35 * (1 - k[i])
        brins[i].scale.setScalar(mix(1, 0.6, k[i]))
      }
      bouton.scale.setScalar(max(0.01, serre * rebond))
      if (geste && (geste.t += dt) > 0.42) geste = null
      paumes.forEach((m, i) => {
        const v = i ? 1 : -1, h = m.root, moi = geste && (geste.i === i || geste.i === 2) ? doux(geste.t / 0.14) * doux((0.42 - geste.t) / 0.16) : 0, tire = geste?.i === 2 ? doux(geste.t / 0.3) : 0
        // Over the shoe, one on each side; then two fingers on the lace.
        const dx = mix(0.1, geste?.i === 2 ? 0.05 + 0.08 * tire : 0.045, moi), dy = mix(0.055, 0.035 + 0.03 * tire, moi), dz = mix(0.085, 0.05, moi)
        const q = st.vue.worldToLocal(st.root.localToWorld(S.set(noeud.position.x - sin(w) * dz + v * dx * -cos(w), noeud.position.y + dy + 0.004 * sin(time * 1.9 + i), noeud.position.z - cos(w) * dz + v * dx * sin(w)))).clone(), e = doux(la * 1.4 - 0.2)
        h.visible = true
        // From the shoulder; the fingertips are eighteen centimetres further on.
        const ax = q.x - v * 0.26, ay = q.y + 0.42, az = q.z + 0.02, l = hypot(ax, ay, az) || 1
        h.position.set(mix(v * 0.3, q.x - 0.13 * ax / l, e), mix(-0.5, q.y - 0.13 * ay / l, e), mix(-0.4, q.z - 0.13 * az / l, e))
        h.rotation.set(atan2(ay, hypot(ax, az)) * 0.86, atan2(-ax, -az), v * -0.35, 'YXZ')
        m.pose(moi > 0.3 || fait[i] && !fait[2] ? 'tient' : 'tate')
        m.update(dt, time)
      })
    },
    clear() { for (const m of paumes) m.dispose(); noeud.traverse((o) => o.isMesh && o.geometry.dispose()) },
  })
  return me
}
