import { Group, Vector3 } from 'three'
import { Batch, CLOTH, V, array, tint } from '../../../geo.js'
import { double } from '../double.js'
import { couteau, sabre } from '../armee/lames.js'
import { ADOSSE, ARME, ASSIS, ENCAISSE, EPAULE, GARDE, GENOU, PARE, PARE_D, PARE_G, RIPOSTE, TROU } from './poses.js'
import { DEG, wrap } from './ronde.js'

// The two bodies of the round. The rules (ronde.js) say what happens; here a
// blow is read in the shoulders of the one who meets it.
const mix = (a, b, k) => a + (b - a) * k
const mele = (a, b, k, out) => { for (let i = 0; i < 45; i++) out[i] = mix(a[i], b[i], k); return out }

// The lace of his right sleeve: two loose ends that hang, beat, and are the only
// warning anybody gets. 1 is undone, 0 is a small bow.
export function lacet(double_, celMat) {
  const limb = double_.rig?.limbs.find((l) => l.s === 1), N = 6, L = 0.092
  if (!limb) return { defait: 0, update() {}, clear() {} }
  const seg = new Batch(), noeud = new Batch(), all = new Group(), nw = new Group()
  seg.skin(array(2, (j) => [[0.0135, 0.0014], [-0.0135, 0.0014], [-0.0135, -0.0014], [0.0135, -0.0014], [0.0135, 0.0014]].map(([x, z]) => V(x, -j * (L + 0.004), z))), () => tint(0xf0e2bd, 1), CLOTH, true, false)
  for (const s of [-1, 1]) noeud.pipe(array(13, (i) => { const a = (i / 12) * Math.PI * 2; return V(s * (0.018 - 0.018 * Math.cos(a)), 0.012 * Math.sin(a), 0.006 * Math.sin(a * 0.5)) }), 0.0034, 0xf0e2bd, CLOTH, 5)
  noeud.ball(0, 0, 0.002, 0.007, 0.006, 0.006, 0xe6d3a4, CLOTH, 8)
  noeud.mesh(nw, celMat)
  limb.hand.add(nw)
  nw.position.set(0.064, -0.1, -0.062)
  nw.rotation.set(0, 2.35, 0)
  const un = new Group()
  seg.mesh(un, celMat)
  const brins = [0, 1].map((k) => ({ k, p: array(N + 1, () => new Vector3()), q: array(N + 1, () => new Vector3()), m: array(N, () => { const g = un.clone(); all.add(g); return g }), neuf: true }))
  double_.root.parent.add(all)
  const root = new Vector3(), d = new Vector3(), down = new Vector3(0, -1, 0), a0 = new Vector3(), a1 = new Vector3(), out = new Vector3()
  const me = {
    defait: 0, vent: 0.5, montre: true,
    update(dt, time) {
      all.visible = me.montre && double_.root.visible
      nw.scale.setScalar(1 - 0.55 * me.defait)
      nw.rotation.z = 0.9 * me.defait
      limb.hand.localToWorld(root.set(0.088, -0.1, -0.03))
      limb.hand.getWorldPosition(a0), limb.wrist.getWorldPosition(a1)
      out.set(root.x - double_.root.position.x, 0, root.z - double_.root.position.z).normalize()
      const bone = a1.clone().sub(a0), bb = bone.lengthSq(), gros = 0.082 * double_.scale
      const steps = Math.max(1, Math.round(dt * 120)), h = dt / steps
      for (const b of brins) {
        const l = L * mix(0.42, 1, me.defait) * double_.scale * (b.k ? 0.86 : 1)
        if (b.neuf || b.p[0].distanceTo(root) > 1.2) b.p.forEach((p, i) => (p.copy(root).y -= i * l, b.q[i].copy(p))), (b.neuf = false)
        for (let s = 0; s < steps; s++) {
          for (let i = 1; i <= N; i++) {
            const p = b.p[i], x = p.x, y = p.y, z = p.z, w = me.vent * me.defait * (0.6 + 0.4 * i)
            p.x += (p.x - b.q[i].x) * 0.985 + h * h * w * (5 * Math.sin(time * 13 + i * 1.3 + b.k * 2) + 6 * out.x)
            p.y += (p.y - b.q[i].y) * 0.985 - h * h * 9.8 + h * h * w * 5 * Math.sin(time * 17 + i + b.k)
            p.z += (p.z - b.q[i].z) * 0.985 + h * h * w * (5 * Math.cos(time * 11 + i * 1.7) + 6 * out.z)
            b.q[i].set(x, y, z)
          }
          b.p[0].copy(root)
          for (let r = 0; r < 3; r++) for (let i = 1; i <= N; i++) {
            d.copy(b.p[i]).sub(b.p[i - 1])
            const n = d.length() || 1e-4, k = (n - l) / n
            if (i > 1) b.p[i - 1].addScaledVector(d, k * 0.5), b.p[i].addScaledVector(d, -k * 0.5)
            else b.p[i].addScaledVector(d, -k)
            // It rests on the guard of the arm, it does not go through it.
            const u = Math.min(1, Math.max(0, d.copy(b.p[i]).sub(a0).dot(bone) / bb))
            d.copy(b.p[i]).sub(a0).addScaledVector(bone, -u)
            const e = d.length()
            if (e < gros && e > 1e-4) b.p[i].addScaledVector(d, (gros - e) / e)
          }
        }
        b.m.forEach((g, i) => {
          g.position.copy(b.p[i])
          g.quaternion.setFromUnitVectors(down, d.copy(b.p[i + 1]).sub(b.p[i]).normalize())
          g.scale.set(1, b.p[i].distanceTo(b.p[i + 1]) / L, 1)
        })
      }
    },
    clear() {
      all.removeFromParent()
      nw.removeFromParent()
      for (const o of [un, nw]) o.traverse((m) => m.geometry?.dispose())
    },
  }
  return me
}

// Standing on the water, over people who wade: everything goes down, blades first.
const plonge = new Map()
const basse = (p, k = 1) => {
  if (!plonge.has(p)) {
    const q = Float32Array.from(p)
    q[1] += 0.07 * k, q[3] -= 0.06 * k, q[6] -= 0.17 * k, q[9] += 0.02 * k
    q[13] -= 0.17 * k, q[14] -= 0.05 * k, q[22] -= 0.13 * k, q[23] -= 0.04 * k
    plonge.set(p, q)
  }
  return plonge.get(p)
}
//   bas     they are higher than those who come
export function duo(t, R, { armes = true, ecart = 0.17, bas = false } = {}) {
  const c_ = bas ? basse : (p) => p
  const celMat = t.ctx.game?.celMat, a = [R.x - Math.sin(R.theta) * ecart, R.z - Math.cos(R.theta) * ecart]
  const hero = double(t, 'hero', a[0], a[1], R.theta), takeru = double(t, 'takeru', 2 * R.x - a[0], 2 * R.z - a[1], R.tak)
  const lace = lacet(takeru, celMat), fond = Float32Array.from(GARDE)
  if (armes && t.vu) hero.objet('d', couteau(null, celMat)), takeru.objet('d', sabre(null, celMat))
  hero.tient(ADOSSE, { sec: true }), takeru.tient(ADOSSE, { sec: true })
  // Bearing of a blow as the one who meets it sees it: + is their left.
  const cote = (c, cap) => wrap(c.cap - cap)
  const pare = (d) => (d > 24 * DEG ? PARE_G : d < -24 * DEG ? PARE_D : PARE)
  const D = {
    hero, takeru, lace, ecart, libre: false, lourd: 0, calme: 0, cote: 0, bosse: 0,
    // What the rules said, one by one.
    vit(type, c) {
      if (type === 'coup') {
        // 0.3 s before the contact: arms are already on their way.
        const qui = R.garde(c.cap), who = qui === 'hero' ? hero : qui === 'takeru' ? takeru : null
        if (who) who.joue([[0, c_(GARDE), 16], [0.1, c_(pare(cote(c, qui === 'hero' ? R.theta : R.tak))), 34, 0.9]], { fin: 0.62 })
      } else if (type === 'riposte') {
        const w = c.sur === 'hero' || c.sur === undefined && R.garde(c.cap) === 'hero' ? hero : takeru
        w.joue([[0, ARME, 34, 0.95], [0.09, c_(RIPOSTE), 38, 0.8], [0.4, c_(GARDE), 11, 0.85]], { fin: 0.7 })
        D.bosse = 1
      } else if (type === 'pare') (D.bosse = 0.7)
      else if (type === 'touche') {
        (c.sur === 'hero' ? hero : takeru).joue([[0, ENCAISSE, 30, 0.6], [0.42, GARDE, 8, 0.9]], { fin: 0.9 })
        D.bosse = 1.4
      } else if (type === 'recule') takeru.joue([[0, PARE_D, 30, 0.8], [0.2, ENCAISSE, 18, 0.8], [0.5, GARDE, 9]], { fin: 0.9 }), (D.bosse = 1.2)
      else if (type === 'avant' || type === 'apres') {
        if (R.trou.par === 'epaule') hero.joue([[0, EPAULE, 34, 0.75], [0.2, GARDE, 10, 0.85]], { fin: 0.6 })
        takeru.joue([[0.05, GARDE, 24, 0.55]], { fin: 0.5 })
        D.bosse = 1
      } else if (type === 'assis') {
        hero.tient(ASSIS, { vite: 6, mou: 0.95 }), takeru.tient(ASSIS, { vite: 6, mou: 0.95 })
      }
    },
    update(dt) {
      if (D.libre) return
      D.bosse = Math.max(0, D.bosse - dt * 3.2)
      const calm = R.coups.length ? 0 : 1
      D.calme += (calm - D.calme) * (1 - Math.exp(-dt * (calm ? 1.2 : 7)))
      const e = D.ecart + 0.02 * Math.sin(D.bosse * 9) * D.bosse
      hero.tourne(R.theta), takeru.tourne(R.tak)
      // Beside him rather than behind him: shoulders are wider than backs.
      D.cote += ((R.trou.etat === 'ferme' ? 0 : 1) - D.cote) * (1 - Math.exp(-dt * 7))
      const eh = e + 0.17 * D.cote * Math.abs(Math.sin(R.theta - R.tak)), hx = -Math.sin(R.theta), hz = -Math.cos(R.theta)
      hero.x = R.x + hx * eh, hero.z = R.z + hz * eh
      // His back stays against ours whatever the lag: only his heading is late.
      // When he tires it is the other way round, and his feet do not move.
      const tx = Math.sin(R.tak), tz = Math.cos(R.tak)
      takeru.x = R.x - (hx + (tx - hx) * D.cote) * e, takeru.z = R.z - (hz + (tz - hz) * D.cote) * e
      lace.defait += ((R.trou.k > 0.03 ? 1 : 0) - lace.defait) * (1 - Math.exp(-dt * (R.trou.k > 0.03 ? 4.5 : 2.2)))
      lace.vent = 0.4 + 1.6 * R.trou.k
      if (R.fini) return
      if (!hero.joue_) hero.tient(mele(c_(GARDE), ADOSSE, D.calme * 0.85, hero.repos_ ??= new Float32Array(45)), { vite: mix(12, 8, D.lourd), mou: 0.86 })
      if (R.genou > 0) takeru.tient(GENOU, { vite: 9, mou: 0.8 })
      else if (!takeru.joue_) takeru.tient(mele(mele(c_(GARDE), ADOSSE, D.calme * 0.85, fond), TROU, R.trou.k, takeru.repos_ ??= new Float32Array(45)), { vite: 10, mou: 0.86 })
      // He leans to his right, and drags our back with him.
      if (takeru.repos_) takeru.repos_[8] -= 0.1 * R.trou.k
      if (hero.repos_) hero.repos_[8] += 0.1 * R.trou.k * (1 - D.cote)
      takeru.halete = mix(0.014, 0.055, Math.max(R.trou.k, 1 - R.souffle) * (R.trou.signe >= 2 ? 1 : 0.6))
      takeru.souffle_ = mix(2.2, 5.4, R.trou.k)
      hero.halete = mix(0.014, 0.05, Math.max(D.lourd, 0.7 * (1 - R.souffle)))
      hero.souffle_ = mix(2.2, 5.4, D.lourd)
    },
  }
  // Order matters: places first, then bodies, then what hangs from them.
  const p = { update(dt, time) { lace.update(dt, time) }, clear() { lace.clear() } }
  t.props.add(p)
  return D
}
