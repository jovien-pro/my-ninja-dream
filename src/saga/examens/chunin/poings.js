import { Quaternion } from 'three'
import { Batch, V, CLOTH, PI, array, clamp, group, mix, sin, cos } from '../../../geo.js'
import { main } from '../modeles/main.js'

// A strip of cloth around a fist: one winds it before a fight, left, right, left.
// And when there is no fight, the same hands undo it, in front of the other one.
const { exp, min, max, abs } = Math
const TOURS = 5, DEMIS = 2 * TOURS, LIN = 0xe9dcc0
const rang = (t) => ({ z: mix(0.012, -0.1, t), w: mix(0.029, 0.045, min(1, t * 1.7)) * (1 - 0.06 * t), h: mix(0.021, 0.0125, t) })

export function bandes(st, { manche = 0x3b4f78, bord = 0xd9a441 } = {}) {
  const socle = group(st.vue), droite = main(socle, st.mat, { bande: 0, manche, bord, bras: 0.72 }), gauche = main(st.vue, st.mat, { gauche: true, manche, bord, bras: 0.72 })
  const tours = array(TOURS, (i) => {
    const b = new Batch(), q = rang(0.2 + i * 0.125), l = 0.0088
    b.skin(array(29, (j) => array(4, (u) => { const a = PI * 0.75 - (j / 28) * PI * 2, z = q.z + (1 - u / 1.5) * l + 0.007 * cos(a) * (i % 2 ? 1 : -1), g = u % 3 ? 1.1 : 1.05; return V(cos(a) * q.w * g, sin(a) * (q.h + 0.0028) * (sin(a) < 0 ? 1.2 : 1) * g, z) })), LIN, CLOTH, true, false)
    const m = b.mesh(droite.root, st.mat)
    return { m, n: m.geometry.index?.count ?? m.geometry.attributes.position.count, z: q.z }
  })
  // What is still in the other hand, and what is taut between the two.
  const rouleau = group(st.vue), brin = group(st.vue), r = new Batch(), f = new Batch()
  r.lathe(0, -0.011, 0, [[0, 0.004], [0.0004, 0.019], [0.0215, 0.019], [0.022, 0.004]], (i, j) => LIN, CLOTH, 20)
  r.mesh(rouleau, st.mat)
  f.box(0, 0, -0.5, 0.0185, 0.0016, 1, LIN, 0, CLOTH)
  f.mesh(brin, st.mat)
  const A = V(), B = V(), D = V(), avant = V(0, 0, -1), quat = new Quaternion()
  const VERS = V()
  let cible = null, kt = 0, attend = 0
  let fait = 0, av = 0, defait = false, dernier = 0, lent = 0, visible = false, ouvre = 0, serre = 0, k = 0, x0 = 0
  const montre = (oui) => { visible = oui; for (const o of [socle, gauche.root, rouleau, brin]) o.visible = oui }
  montre(false)
  droite.pose('poing')
  gauche.pose('tient')
  const me = st.add({
    get n() { return fait }, get fini() { return defait ? fait <= 0 && av < 0.4 : fait >= DEMIS && av > DEMIS - 0.4 }, get serre() { return serre }, DEMIS,
    commence(aLEnvers = false) { defait = aLEnvers; fait = av = aLEnvers ? DEMIS : 0; dernier = x0 = lent = serre = 0; ouvre = 0; k = kt = 0; cible = null; droite.pose('poing'); montre(true) },
    // An open hand, held out as far as this point of the stage. Says how far it is.
    tend(p) { cible = p; ouvre = 1; droite.pose('tate') }, get tendue() { return kt },
    cache() { montre(false) },
    // The side the hand has to go to now.
    get cote() { return dernier < 0 ? 1 : -1 },
    // Left, then right. The button does both. Whoever waits is not left behind.
    tourne(input, dt) {
      const x = abs(input.x || 0) > 0.45 ? (input.x > 0 ? 1 : -1) : 0
      lent += dt
      attend -= dt
      let oui = x && x !== x0 && x !== dernier ? x : 0
      if (input.pressed || lent > 2.6) oui = me.cote
      x0 = x
      if (!oui || attend > 0 || me.fini || (defait ? fait <= 0 : fait >= DEMIS)) return false
      dernier = oui
      attend = 0.17
      if (lent > 2.6) lent = 1.5
      else lent = 0
      fait += defait ? -1 : 1
      st.bell(defait ? 262 - 10 * (DEMIS - fait) : 196 + 12 * fait)
      return true
    },
    // The knot, with the teeth and one hand: nobody ever does it another way.
    noue() { serre = 1; st.bell(392); st.after(0.08, () => st.bell(587)) },
    ouvrir() { ouvre = 1; droite.pose('paume'); st.bell(330) },
    invite(mot) { const c = me.cote; st.invite(c < 0 ? '◀' : '▶', mot) },
    get main() { return droite },
    dispose() { droite.dispose(); gauche.dispose(); for (const o of [rouleau, brin, socle]) { o.removeFromParent(); o.traverse((m) => m.isMesh && m.geometry.dispose()) } },
    clear() { me.dispose() },
    mains(dt, time) {
      if (!visible) return
      av += (fait - av) * (1 - exp(-dt * 9))
      k += ((serre ? 1 : 0) - k) * (1 - exp(-dt * 10))
      const o = st.calme ? 0 : 0.003 * sin(time * 1.8), a = av * PI, tour = av / 2, fin = clamp(ouvre ? 1 : 0)
      // The fist, upright, its back to whoever looks at it.
      socle.position.set(0.078 + 0.004 * sin(a), -0.066 + o - 0.012 * k, -0.4)
      kt = cible ? min(1, kt + dt * 1.7) : 0
      const q = kt * kt * (3 - 2 * kt)
      droite.root.rotation.set(mix(0.98 + 0.05 * sin(a), 0.12, q), mix(0.42, 0.18, q), mix(0.2 + 0.05 * cos(a), -1.35, q))
      if (cible) { st.vue.worldToLocal(st.root.localToWorld(VERS.set(cible.x, cible.y, cible.z))); VERS.z += 0.07; socle.position.lerp(VERS, q) }
      for (const [i, t] of tours.entries()) { const p = clamp(tour - i); t.m.visible = p > 0.01; t.m.geometry.setDrawRange(0, 3 * Math.ceil((t.n / 3) * p)) }
      const z = tours[clamp(Math.floor(tour), 0, TOURS - 1)].z, reste = 1 - tour / TOURS
      // One goes around the other: over, then under. It never leaves its own side.
      gauche.root.visible = kt < 0.5
      gauche.root.position.set(-0.1 + 0.062 * cos(a) - 0.05 * k - 0.05 * fin - 0.1 * q, socle.position.y + 0.012 + 0.085 * sin(a) - 0.6 * (z + 0.05) + 0.05 * k - 0.12 * fin - 0.2 * q, -0.43 + 0.045 * sin(a + 0.6))
      gauche.root.rotation.set(0.55 - 0.45 * sin(a), -0.95 + 0.25 * cos(a), -0.25)
      droite.update(dt, time)
      gauche.update(dt, time)
      st.vue.updateWorldMatrix(true, true)
      gauche.bout(B)
      B.x += 0.004
      rouleau.visible = brin.visible = !fin && (reste > 0.02 || defait)
      const large = max(0.35, defait ? 0.35 + 0.65 * reste : 0.3 + 0.7 * reste)
      rouleau.scale.set(large, 1, large)
      rouleau.position.copy(B)
      rouleau.rotation.set(0.35, 0, -0.3 - a)
      // From the edge of the fist that one sees, above or below, to the roll.
      A.set(-0.034, sin(a) * 0.017, z)
      st.vue.worldToLocal(droite.root.localToWorld(A))
      D.subVectors(B, A)
      const l = D.length()
      brin.position.copy(A)
      brin.quaternion.copy(quat.setFromUnitVectors(avant, D.divideScalar(l || 1)))
      brin.scale.set(1, 1, l)
    },
  })
  return me
}
