import { Matrix4 } from 'three'
import { Batch, V, PI, CLOTH, WOOD, GOLD, array, clamp, group, mix, sin, cos, tint } from '../../../geo.js'
import { etoffe } from '../modeles/etoffe.js'

// In the clean washing. One gets out of it sheet after sheet, finds the message
// under one, somebody under another, and hangs them all up again: the last one
// closes on him like a curtain. When the wind lifts it, there is nobody there.
const doux = (k) => k * k * (3 - 2 * k), blancs = [0xf4efe4, 0xdfe8ee, 0xf2dcd4]
// The line: from the arm of the lantern to a pole of its own.
const A = { x: 15.95, y: 2.02, z: -2.5 }, Z = { x: 19.75, y: 2.04, z: -1.3 }
const surFil = (k) => ({ x: mix(A.x, Z.x, k), y: mix(A.y, Z.y, k) - 0.09 * 4 * k * (1 - k), z: mix(A.z, Z.z, k) })
const kDe = (x) => (x - A.x) / (Z.x - A.x), ANGLE = Math.atan2(Z.z - A.z, Z.x - A.x)

export function lessive({ st, monde, vue, tiens, gauche, droite, oeil, takeru, rino, isao, c, dis, parle }) {
  const m4 = new Matrix4(), haut = V(0, 1, 0), sol = (x, y, z) => { const p = monde(x, y, z); return V(p.x, p.y, p.z) }
  const fixe = group(st.root), b = new Batch(), O = sol(0, 0, 0)
  fixe.position.copy(O)
  b.lathe(Z.x, 0, Z.z, [[0, 0.075], [2.0, 0.055], [2.12, 0.078], [2.18, 0.02]], 0x6a5038, WOOD, 10)
  b.pipe(array(13, (i) => { const p = surFil(i / 12); return V(p.x, p.y, p.z) }), 0.007, 0xd8ccb0, CLOTH, 6)
  for (let i = 0; i < 4; i++) b.ring(Z.x, Z.y - 0.03 + i * 0.016, Z.z, 0.066, 0.066, 0.007, 0xd8ccb0, CLOTH, 16, 5, PI / 2)
  b.mesh(fixe, st.mat)
  // Three coats, folded, where somebody was sitting.
  const legs = group(fixe, 17.92, 0.87, -2.86), l = new Batch()
  for (const [i, [t, r]] of [[0x68768f, 0x7a2f38], [0x74506e, 0xb9873f], [0x5f7a5e, 0xe9dcc0]].entries()) l.place(0.02 * sin(i * 3), i * 0.098, 0.01 * cos(i * 2), [0, 0.07 * sin(i * 2.6 + 1), 0], () => {
    l.box(0, 0.045, 0, 0.5, 0.088, 0.36, t, 0.034, CLOTH)
    l.box(0, 0.047, 0.015, 0.496, 0.018, 0.342, tint(t, 0.72), 0.008, CLOTH)
    l.box(0, 0.086, 0.08, 0.2, 0.02, 0.17, r, 0.01, CLOTH)
    for (const s of [-1, 1]) { l.box(s * 0.1, 0.092, 0.09, 0.05, 0.016, 0.18, tint(t, 0.86), 0.008, CLOTH); l.ball(s * 0.17, 0.094, 0.05, 0.012, 0.005, 0.012, 0xd9a441, GOLD, 10) }
  })
  l.mesh(legs, st.mat)
  legs.scale.setScalar(1.2)
  legs.visible = false

  const lin = (i, q = {}) => ({ n: 22, m: 18, endroit: (u, v) => tint(blancs[i], (u < 0.03 || u > 0.97 || v < 0.03 || v > 0.97 ? 0.86 : 0.97) + 0.03 * cos(u * 17 + v * 5)), ...q })
  const dessus = array(3, (i) => ({ e: etoffe(vue, st.mat, lin(i)).show(false), k: 0, but: 0, s: i === 1 ? 1 : -1, d: 0.52 - 0.085 * (2 - i) }))
  const mural = { e: etoffe(st.root, st.mat, lin(1)).show(false), tend: 0, k: 0 }, forme = { e: etoffe(st.root, st.mat, lin(0, { n: 26, m: 44 })).show(false), k: 0 }
  const pend = [{ x: 18.8, i: 2 }, { x: 17.02, i: 1 }, { x: 17.9, i: 0 }].map((o) => ({ ...o, e: etoffe(st.root, st.mat, lin(o.i)).show(false), vole: 0, but: 0, pinces: 0, vent: 0, v: 0, p: [-1, 1].map((s) => { const g = group(fixe), q = new Batch(); for (const f of [-1, 1]) q.box(0, 0.012, f * 0.009, 0.02, 0.09, 0.011, 0xc9a577, 0.004, WOOD); q.ring(0, 0.018, 0, 0.012, 0.016, 0.003, 0x77706a, WOOD, 10, 4); q.mesh(g, st.mat); g.visible = false; return { g, s, k: 0 } }) }))

  let etape = null, t = 0, u = 0, paresse = 0, n = 0, tourne = { x: 0 }, fil = 0, dit4 = false, souffle = 0
  const passe = (e) => { etape = e; u = paresse = 0 }
  const prend = (h, s, cible, coude = V(s * 0.36, -0.44, -0.02)) => {
    h.root.quaternion.setFromRotationMatrix(m4.lookAt(coude, cible, haut))
    h.root.position.copy(cible).sub(V(0, -0.03, -0.12).applyQuaternion(h.root.quaternion))
  }
  const repos = (h, s) => prend(h, s, V(s * 0.3, -0.52, -0.42))

  // -------------------------------------------------------------- Out of the heap
  function sous(dt, input) {
    const o = dessus.find((q) => q.but < 1), x = Math.abs(input.x || 0) > 0.4 ? Math.sign(input.x) : 0, neuf = x && x !== tourne.x
    tourne.x = x
    paresse = neuf ? 0 : paresse + dt
    if (o && u > 0.4) {
      if (o.k > o.but - 0.14) {
        st.invite(o.s < 0 ? '◀' : '▶', c.gestes.ecarte)
        if ((neuf && x === o.s) || input.pressed || paresse > 3) { paresse = 1.6; o.but = o.but ? 1 : 0.42; st.bell(o.but < 1 ? 196 : 262) }
      }
    }
    for (const q of dessus) q.k += (q.but - q.k) * (1 - Math.exp(-dt * 6))
    if (!o && dessus[0].k > 0.9 && !parle()) {
      passe('assis')
      takeru.mood('joie')
      dis([c.chaise])
    }
  }
  function voitSous() {
    for (const [i, q] of dessus.entries()) {
      q.e.show(q.k < 0.985)
      if (q.k >= 0.985) continue
      const k = doux(clamp(q.k)), serre = 1 - 0.72 * k
      q.e.pose((a, v, out) => {
        // Pulled from one side, it gathers there, and the far edge comes last.
        const x = (a - 0.5) * 1.7, loin = clamp(0.5 - q.s * (a - 0.5)), part = clamp(k * 1.5 - 0.5 * loin)
        out.set(mix(x, q.s * (0.72 + 0.5 * k) + x * serre * 0.3, part), (0.5 - v) * 1.15 + 0.03 * sin(a * 5 + i * 2) - 0.1 * part * (1 - v), -q.d + 0.022 * sin(a * 23 + v * 3 + i) * (1 + 2 * k) + 0.018 * sin(v * 9 + a * 4 + i * 3) + 0.004 * sin(t * 2 + a * 6 + i))
      })
    }
    const o = dessus.find((q) => q.k < 0.96)
    for (const [h, s] of [[gauche, -1], [droite, 1]]) {
      if (o && o.s === s) { h.pose('prise'); prend(h, s, V(s * mix(0.06, 0.62, doux(clamp(o.k))), -0.03, -o.d + 0.035)) } else { h.pose('tate'); repos(h, s) }
    }
  }

  // ------------------------------------------------------------------ On the fence
  function mur(dt, input) {
    const m = mural
    if (m.k === 0) {
      if (u > 0.7) {
        paresse += dt
        const tient = input.held || paresse > 6
        st.invite(st.touche(), c.gestes.tire, !!input.held)
        m.tend = clamp(m.tend + (tient ? 1.35 : -1.8) * dt)
        if (m.tend >= 1) { m.k = 0.001; st.bell(147); st.after(0.1, () => st.bell(110)); rino.mood('calme') }
      }
    } else if (m.k < 1) { m.k = Math.min(1, m.k + dt * 1.7); if (m.k >= 1) dis(c.craie, () => passe('souche')) }
  }
  function voitMur() {
    const m = mural, k = m.k * m.k
    m.e.pose((a, v, out) => {
      const x = mix(12.62, 15.0, a), y = mix(1.76, 0.36, v), pli = 0.014 * sin(a * 21) + 0.02 * sin(a * 9 + v * 4) * v
      // One hand has the low corner on the right: the rest follows.
      const w = Math.exp(-((a - 0.72) ** 2) * 7 - ((v - 0.86) ** 2) * 5) * doux(m.tend)
      out.copy(O).add(V(mix(x + 0.1 * w, mix(x, 14.35, 0.4) + 0.05 * sin(v * 19), k), mix(y + 0.16 * w, 0.06 + 0.12 * (1 - v) * (0.6 + 0.4 * sin(a * 13)), k), mix(-3.0 + pli + 0.62 * w, -2.72 + 0.34 * (v - 0.5) + 0.12 * sin(a * 11 + v * 7), k)))
    })
    if (m.k < 0.5 && m.tend > 0.02) { const p = vue.worldToLocal(m.e.point(0.72, 0.86)); droite.pose('prise'); prend(droite, 1, V(0.3, -0.45, -0.45).lerp(p, doux(clamp(m.tend * 3))).lerp(V(0.35, -0.5, -0.4), clamp(m.k * 3))) } else { droite.pose('tate'); repos(droite, 1) }
    gauche.pose('tate')
    repos(gauche, -1)
  }

  // --------------------------------------------------------------- Somebody sitting
  function souche(dt, input) {
    const f = forme
    if (!f.k && u > 1.1 && !parle()) {
      paresse += dt
      st.invite(st.touche(), c.gestes.souleve)
      if (input.pressed || paresse > 5) { f.k = 0.001; st.bell(330); st.after(0.12, () => st.bell(494)) }
    }
    if (f.k) f.k = Math.min(1, f.k + dt * 1.25)
    if (f.k > 0.55 && !isao.visible_) { isao.visible_ = true; dis([c.isao[0]], () => { passe('corde'); const [, i1, i1b, i2, i3] = c.isao; fil = 0; dis([i1, i1b, i2, i3], null, { 0: () => (fil = 1), 2: () => (fil = 3) }) }) }
    isao.show(f.k > 0.12)
  }
  const profil = [[0, 0.02, 0, 1.6], [0.05, 0.11, 0, 1.58], [0.12, 0.15, 0, 1.47], [0.2, 0.13, 0, 1.36], [0.27, 0.27, 0, 1.27], [0.38, 0.33, 0.02, 1.1], [0.5, 0.36, 0.08, 0.92], [0.62, 0.42, 0.2, 0.76], [0.74, 0.47, 0.26, 0.56], [0.88, 0.5, 0.29, 0.3], [1, 0.54, 0.31, 0.08]]
  const cote = (v) => { let i = 0; while (i < profil.length - 2 && v > profil[i + 1][0]) i++; const a = profil[i], e = profil[i + 1], k = clamp((v - a[0]) / (e[0] - a[0])); return [1, 2, 3].map((j) => mix(a[j], e[j], k)) }
  function voitSouche() {
    const f = forme, k = doux(f.k)
    f.e.show(f.k < 0.99)
    if (f.k < 0.99) f.e.pose((a, v, out) => {
      const [r, av, y] = cote(v), w = a * PI * 2, pli = 1 + v * 0.07 * sin(w * 9) + 0.03 * sin(w * 5 + v * 4)
      const souf = 0.012 * sin(t * 1.4) * v
      out.set(17.92 - sin(w) * r * pli, y + souf, -2.78 + av - cos(w) * r * 0.86 * pli)
      // Taken by the top, it follows the hand.
      const e = doux(clamp(k * 1.7 - 0.7 * v))
      out.set(mix(out.x, 17.98 + 0.2 * sin(w) * (0.3 + v), e), mix(out.y, 1.28 - 0.85 * v, e) + 0.5 * sin(e * PI), mix(out.z, -1.35 + 0.1 * cos(w), e)).add(O)
      if (k > 0.75) out.y -= (k - 0.75) * 4
    })
    if (f.k > 0 && f.k < 0.95) { const p = vue.worldToLocal(f.e.point(0.5, 0)); droite.pose('prise'); prend(droite, 1, V(0.3, -0.45, -0.45).lerp(V(clamp(p.x, -0.1, 0.35), clamp(p.y, -0.3, 0.16), -0.62), clamp(k * 4))) } else { droite.pose('tate'); repos(droite, 1) }
    gauche.pose('tate')
    repos(gauche, -1)
  }

  // -------------------------------------------------------------- Hang them up again
  function corde_(dt, input) {
    paresse = input.pressed ? 0 : paresse + dt
    const o = pend[n], presse = input.pressed || paresse > 4
    if (o && u > 0.5) {
      // The last one waits until he has nearly finished.
      const libre = n < 2 || fil >= 3 || (!parle() && fil > 0)
      if (!o.but) { if (libre) { st.invite(st.touche(), c.gestes.etends); if (presse) { o.but = 1; paresse = 1.5; st.bell(220) } } }
      else if (o.vole > 0.93 && o.pinces < 2) {
        const q = o.p[o.pinces]
        if (!o.pinces || o.p[0].k > 0.9) { st.invite(st.touche(), c.gestes.pince); if (presse) { o.pinces++; q.g.visible = true; paresse = 1.5; st.bell(o.pinces > 1 ? 1175 : 988) } }
      } else if (o.pinces === 2 && o.p[1].k > 0.95) { n++; o.v = 1.2 }
    }
    if (n >= 3 && !parle()) {
      if (!dit4) { dit4 = true; dis([c.isao[5]]) } else if (u > 1) passe('vent')
    }
  }
  function vent(dt) {
    // A breath of air: the sheet lifts, and there is nobody behind it.
    if (u > 0.55 && !legs.visible) { isao.show(false); legs.visible = true }
    souffle = u < 0.7 ? 0 : clamp((u - 0.7) / 0.9)
    if (u > 0.7 && !tourne.fini) { tourne.fini = true; for (const [i, f] of [392, 494, 587].entries()) st.after(0.5 + i * 0.16, () => st.bell(f)) }
    if (u > 4) etape = 'fini'
  }
  function draps(dt) {
    for (const [i, o] of pend.entries()) {
      o.vole += (o.but - o.vole) * (1 - Math.exp(-dt * 5.2))
      o.v += (-o.vent * 26 - o.v * 1.7 + (i === 2 ? 34 * doux(souffle) : 7 * souffle)) * dt
      o.vent += o.v * dt
      o.e.show(o.but > 0)
      const c0 = surFil(kDe(o.x)), W = 0.92, H = i === 1 ? 0.96 : 1.16, ux = cos(ANGLE), uz = sin(ANGLE)
      if (o.but) o.e.pose((a, v, out) => {
        const x = (a - 0.5) * W, d = v * H, al = o.vent * (0.55 + 0.6 * v) + 0.03 * sin(t * 1.5 + i * 2 + a * 2), creux = o.pinces < 2 ? 0.05 * (1 - Math.abs(a * 2 - 1)) : 0.025 * (1 - (a * 2 - 1) ** 2)
        const pl = 0.02 * sin(a * 15 + i * 2) * (0.3 + v), y = c0.y + 0.012 - creux * (1 - v * 0.5) - d * cos(al), z = d * sin(al) + pl
        // The line runs askew: across it is towards us.
        out.set(c0.x + x * ux - z * uz, y, c0.z + x * uz + z * ux)
        const e = doux(clamp(o.vole * 1.45 - 0.45 * v)), arc = sin(e * PI)
        out.set(mix(o.x + x * 0.5, out.x, e), mix(0.75 - 0.5 * v, out.y, e) + 0.3 * arc, mix(-0.95 + 0.1 * sin(a * 9), out.z, e) + 0.1 * arc).add(O)
      })
      for (const q of o.p) { q.k += ((q.g.visible ? 1 : 0) - q.k) * (1 - Math.exp(-dt * 16)); const p = surFil(kDe(o.x) + (q.s * 0.4) / (Z.x - A.x)); q.g.position.set(p.x, p.y + 0.09 * (1 - q.k), p.z); q.g.rotation.y = -ANGLE }
    }
  }
  function voitCorde() {
    const o = pend[Math.min(n, 2)]
    for (const [h, s] of [[gauche, -1], [droite, 1]]) {
      const i = s < 0 ? 0 : 1, q = o.p[i], p = surFil(kDe(o.x) + (s * 0.4) / (Z.x - A.x)), v = vue.worldToLocal(sol(p.x, p.y - 0.01, p.z + 0.05)), loin = v.length(), bas = V(s * 0.27, -0.36, -0.6)
      const la = etape === 'corde' && n < 3 && (o.but ? (o.pinces > i && q.k > 0.8 ? 0 : 1) : 0.0)
      // As far as an arm goes: seen from here, it is on the line all the same.
      v.multiplyScalar(Math.min(1, 0.6 / loin))
      h.k = mix(h.k ?? 0, la, 0.14)
      h.pose(o.but && la ? 'tient' : 'prise')
      const b_ = bas.lerp(v, doux(h.k))
      if (etape === 'vent' || n >= 3) { h.pose('tate'); b_.lerp(V(s * 0.34, -0.6, -0.45), clamp(u)) }
      prend(h, s, b_, V(s * 0.36, -0.42, 0.1))
    }
  }

  // --------------------------------------------------------------------- The lens
  const vues = {
    sous: () => [[15.05, mix(0.72, 0.95, clamp(dessus[2].k)), -0.5], [15.35, 0.72, -2.0], 60],
    assis: () => [[15.0, 1.0, -0.42], [15.35, 0.72, -2.0], 54],
    mur: () => [[14.0, 1.42, -0.86], [13.95, 1.06, -3.06], 60],
    souche: () => [[17.75, 1.42, -0.72], [17.92, 1.02, -2.76], 54],
    corde: () => { const x = pend[Math.min(n, 2)].x; return [[17.9 + 0.62 * (x - 17.9), 1.5, -0.66], [17.9 + 0.72 * (x - 17.9), 1.42, -2.4], 58] },
    vent: () => [[17.9, 1.5, -0.5], [17.92, mix(1.42, 1.1, souffle), -2.6], mix(58, 50, souffle)],
    fini: () => [[17.9, 1.5, -0.5], [17.92, 1.1, -2.6], 50],
  }
  let vu = null
  return {
    get etape() { return etape },
    get fini() { return etape === 'fini' },
    commence() {
      passe('sous')
      isao.visible_ = false
      isao.show(false)
      for (const q of dessus) q.e.show(true)
      mural.e.show(true)
      forme.e.show(true)
      // Seen from afar, before anybody touches them.
      voitMur()
      voitSouche()
      rino.tenu = { ...monde(15.35, 0, -2.42), yaw: 0.62 * PI, speed: 0 }
      rino.show(true).pose_('hanches').mood('doute')
      dis(c.linges)
    },
    pas(dt, input) {
      t += dt
      u += dt
      if (etape === 'sous') sous(dt, input)
      else if (etape === 'assis') { if (u > 0.9) { paresse += dt; st.invite(st.touche(), c.gestes.debout); if (input.pressed || paresse > 5) { st.bell(262); passe('mur') } } } else if (etape === 'mur') mur(dt, input)
      else if (etape === 'souche') souche(dt, input)
      else if (etape === 'corde') corde_(dt, input)
      else if (etape === 'vent') vent(dt)
      draps(dt)
    },
    cadre(dt) {
      const [f, a, fov] = vues[etape]()
      vu = f
      const view = oeil.vers(dt, monde(...f), monde(...a), fov, etape === 'sous' ? 3 : 2.6)
      tiens(view, fov)
      if (etape === 'sous') voitSous()
      else if (etape === 'mur') voitMur()
      else if (etape === 'souche') voitSouche()
      else if (etape === 'corde' || etape === 'vent' || etape === 'fini') voitCorde()
      else { gauche.pose('tate'); droite.pose('tate'); repos(gauche, -1); repos(droite, 1) }
      gauche.update(dt, t)
      droite.update(dt, t)
      return view
    },
    ici: () => ({ x: vu?.[0] ?? 15, y: Math.min(0, (vu?.[1] ?? 1.4) - 1.45), z: vu?.[2] ?? -0.5 }),
    aide(pique) {
      if (etape === 'sous') { const o = dessus.find((q) => q.but < 1); return { x: o && pique ? o.s : 0 } }
      if (etape === 'mur') return { hold: true, act: true }
      return { act: pique }
    },
    dispose() { fixe.traverse((o) => o.isMesh && o.geometry.dispose()) },
  }
}
