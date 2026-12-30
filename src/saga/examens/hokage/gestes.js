import './ici.js'
import { Batch, V, CLOTH, GOLD, LIGHT, METAL, WOOD, PI, array, tint, clamp, group, mix } from '../../../geo.js'
import { main } from '../modeles/main.js'
import { wild } from '../modeles/porte.js'
import { doux, vers } from '../outils/scene.js'

// What hands do at the gate while people talk: nobody has ever told anything
// important to somebody who was just standing there.
const { sin, cos, abs, min, max, hypot, exp, atan2, floor } = Math
const jette = (g) => { g.removeFromParent(); g.traverse((o) => o.isMesh && o.geometry.dispose()) }

// ---------------------------------------------------------------- Washed that morning
// Squares of cloth she has lost on the way, and a wind that wants them outside.
export function linges(st, places, { pose }) {
  const teintes = [0xf3ead6, 0xdfe7ee, 0xf1d9b4, 0xf3ead6], tous = places.map(([x, z], i) => {
    const g = group(st.root, x, 0.2, z), b = new Batch(), c = teintes[i % 4], pli = group(st.root), q = new Batch()
    b.skin(array(7, (v) => array(9, (u) => V((u - 4) * 0.062, 0.05 * sin(u * 0.9 + v * 0.7 + i) + 0.022 * sin(v * 2.2), (v - 3) * 0.075))), (u, v) => (v === 1 || v === 5 ? 0x7f9fc4 : tint(c, 0.93 + 0.08 * wild(u + v * 9))), CLOTH, true, false)
    b.skin(array(7, (v) => array(9, (u) => V((u - 4) * 0.062, 0.05 * sin(u * 0.9 + v * 0.7 + i) + 0.022 * sin(v * 2.2) - 0.004, (3 - v) * 0.075))), tint(c, 0.86), CLOTH, true, false)
    b.mesh(g, st.mat)
    for (let k = 0; k < 3; k++) q.box(0, k * 0.022, 0, 0.27 - 0.01 * k, 0.021, 0.21, k === 1 ? 0x7f9fc4 : tint(c, 0.95), 0.008, CLOTH)
    q.mesh(pli, st.mat)
    pli.visible = false
    return { g, pli, x, z, y: 0.2, r: wild(i) * 6, pris: false, t: 0, i }
  })
  let n = 0, pose_ = false
  return {
    tous, get n() { return n }, get fini() { return pose_ },
    // Where to go next: the nearest one, then the bench.
    but(h) { const q = tous.filter((l) => !l.pris).sort((a, b) => hypot(a.x - h.x, a.z - h.z) - hypot(b.x - h.x, b.z - h.z))[0]; return q ? { x: q.x, y: 0.5, z: q.z } : { ...pose, y: 0.9 } },
    update(dt, time, h) {
      for (const l of tous) {
        l.t += dt
        if (!l.pris) {
          // Gusts, one after the other: it rolls, stops, thinks about it, goes on.
          const f = max(0, sin(time * 1.15 + l.i * 1.7)) ** 2, v = 2.5 * f
          if (l.z < 130.45) { l.z += v * dt; l.x += 0.75 * f * sin(time * 0.7 + l.i * 2.4) * dt; l.r += v * dt * 2.7 }
          l.x = clamp(l.x, -3.6, 2.7)
          const accroche = l.z >= 130.45
          l.y += ((accroche ? 0.95 : 0.13 + 0.34 * f * abs(sin(l.r))) - l.y) * min(1, dt * 7)
          l.g.position.set(l.x, l.y, l.z)
          l.g.rotation.set(accroche ? PI / 2 + 0.25 * sin(time * 5 + l.i) : l.r, l.i * 0.9 + 0.3 * f, 0.4 * sin(l.r * 0.7))
          if (hypot(h.x - l.x, h.z - l.z) < 1.05) {
            l.pris = true
            l.rang = n++
            l.g.visible = false
            l.pli.visible = true
            l.t = 0
            st.bell(440 + 70 * n)
            st.poussiere.spray({ x: l.x, y: l.y + 0.2, z: l.z }, { count: 9, color: 0xf7efdc, speed: 1.4, up: 1, size: 0.04, life: 0.5, fall: 3 })
          }
        } else if (!pose_) {
          // On the shoulder, one over the other.
          const k = doux(l.t / 0.35), a = h.yaw ?? 0, X = h.x + 0.19 * cos(a), Z = h.z - 0.19 * sin(a)
          l.pli.position.set(mix(l.x, X, k), mix(l.y, h.y + 1.43 + 0.062 * l.rang, k), mix(l.z, Z, k))
          l.pli.rotation.set(0, a + 0.12 * l.rang, 0.1)
        } else {
          const k = doux((l.t - 0.12 * l.rang) / 0.4)
          l.pli.position.set(mix(l.pli.position.x, pose.x, k), mix(l.pli.position.y, pose.y + 0.066 * l.rang, k), mix(l.pli.position.z, pose.z, k))
          l.pli.rotation.set(0, pose.yaw, 0)
        }
      }
      if (n === tous.length && !pose_ && hypot(h.x - pose.x, h.z - pose.z) < 1.7) { pose_ = true; for (const l of tous) l.t = 0; st.bell(660) }
    },
    // They leave with the straw.
    range(parent, x, y, z) { for (const l of tous) { l.pris = true; l.g.visible = false; l.pli.visible = true; parent.add(l.pli); l.pli.position.set(x, y + 0.066 * l.i, z); l.pli.rotation.set(0, 0.1 * l.i, 0) } this.update = () => {} },
    clear() { for (const l of tous) { jette(l.g); jette(l.pli) } },
  }
}

// --------------------------------------------------------- What an army looks like
// Three spears, tied at the top, and what they are for tonight.
export function lances(parent, mat, { x, z, yaw = 0 }) {
  const root = group(parent, x, 0, z), b = new Batch()
  root.rotation.y = yaw
  for (const s of [-1, 1]) for (const a of [-0.38, 0.38]) {
    b.pipe([V(s * 1.15 + a * 1.2, 0, a), V(s * 1.15, 1.55, 0), V(s * 1.15 - a * 0.5, 2.25, -a * 0.42)], [0.021, 0.02, 0.016], 0x7d5a3a, WOOD, 8)
    b.lathe(s * 1.15 - a * 0.5, 2.22, -a * 0.42, [[0, 0.02], [0.03, 0.034], [0.09, 0.03], [0.24, 0.002]], 0xc2c9d0, METAL, 8)
  }
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) b.lathe(s * 1.15, 1.5 + k * 0.022, 0, [[0, 0.045], [0.011, 0.055], [0.022, 0.045]], 0xcbb27c, CLOTH, 10)
  b.pipe(array(13, (i) => { const u = i / 12; return V(mix(-1.15, 1.15, u), 1.56 - 0.16 * sin(PI * u), 0) }), 0.008, 0xd8c49a, CLOTH, 5)
  b.mesh(root, mat)
  // Five socks. None of them has a sister.
  const bas = array(5, (i) => {
    const u = (i + 0.7) / 5.4, g = group(root, mix(-1.15, 1.15, u), 1.555 - 0.16 * sin(PI * u), 0), q = new Batch(), c = [0xb8483a, 0x5d86b8, 0xe2c46a, 0x6a9a70, 0xd9d2c0][i]
    q.skin(array(9, (k) => { const v = k / 8, pied = max(0, (v - 0.55) / 0.45), r = 0.052 - 0.012 * v + 0.012 * sin(PI * pied); return array(11, (j) => { const a = (j / 11) * PI * 2; return V(r * cos(a) * 0.62 + 0.17 * pied * pied, -0.31 * min(1, v / 0.72) - 0.02 * pied, r * sin(a)) }) }), (k, j) => (j < 2 ? tint(c, 1.18) : (j + i) % 3 === 0 ? tint(c, 0.78) : c), CLOTH)
    q.box(0, 0.006, 0, 0.018, 0.05, 0.016, 0x9a7a4a, 0.003, WOOD)
    q.mesh(g, mat)
    return g
  })
  return { root, p: { x, y: 1.35, z }, update(dt, time) { bas.forEach((g, i) => { g.rotation.x = 0.22 * sin(time * 1.7 + i * 1.3); g.rotation.z = 0.08 * sin(time * 1.1 + i) }) }, clear() { jette(root) } }
}

// The old spyglass of the gate. cibles: [{ p, dit }]; each is seen once the glass
// has rested on it.
export function lunette(st, { oeil, cap, cibles, large = 0.86 }) {
  const root = group(st.vue), b = new Batch(), n = 44, disque = (r, z) => array(n, (i) => V(r * cos((i / n) * PI * 2), r * sin((i / n) * PI * 2), z))
  b.skin([disque(0.9, -0.25), disque(0.0905, -0.25)], 0x07070a, LIGHT, false)
  b.skin([disque(0.0905, -0.25), disque(0.096, -0.2), disque(0.105, -0.17)].reverse(), 0x3a2c1c, GOLD, false)
  b.mesh(root, st.mat)
  root.scale.setScalar(1)
  let ax = 0, ay = 0, vx = 0, vy = 0, t = 0, sur = null
  const angle = (p) => { const d = vers(oeil, p) - cap; return { x: atan2(sin(d), cos(d)), y: atan2(p.y - oeil.y, hypot(p.x - oeil.x, p.z - oeil.z)) } }
  return {
    root, get reste() { return cibles.filter((c) => !c.vu).length }, get sur() { return sur },
    aide() { const c = cibles.find((q) => !q.vu); if (!c) return {}; const a = angle(c.p), dx = ax - a.x, dy = a.y - ay; return { x: abs(dx) < 0.02 ? 0 : clamp(dx * 6, -1, 1), y: abs(dy) < 0.02 ? 0 : clamp(dy * 6, -1, 1) } },
    // Gives the thing that has just been recognised.
    update(dt, time, input) {
      vx += (clamp(input.x || 0, -1, 1) - vx) * (1 - exp(-dt * 8))
      vy += (clamp(input.y || 0, -1, 1) - vy) * (1 - exp(-dt * 8))
      ax = clamp(ax - vx * dt * 0.62, -large, large)
      ay = clamp(ay + vy * dt * 0.34, -0.2, 0.16)
      let vu = null, pres = null
      for (const c of cibles) { const a = angle(c.p); if (!c.vu && hypot(a.x - ax, a.y - ay) < 0.085) pres = c }
      if (pres !== sur) { sur = pres; t = 0 }
      if (sur && (t += dt) > 0.75) { vu = sur; vu.vu = true; sur = null; st.bell(587) }
      const s = st.calme ? 0 : 0.0035, X = cap + ax + s * sin(time * 1.3), Y = ay + s * sin(time * 1.9), c = cos(Y)
      return { vu, k: sur ? t / 0.75 : 0, view: { fov: 24, from: oeil, to: { x: oeil.x - 10 * sin(X) * c, y: oeil.y + 10 * sin(Y), z: oeil.z - 10 * cos(X) * c } } }
    },
    clear() { jette(root) },
  }
}

// ---------------------------------------------------------- Twenty-two years of pole
// Pieces of it lie on the road, and there is a fire.
export function buches(st, { pieces, feu }) {
  const tous = pieces.map(({ g, x, z, yaw }) => { st.root.add(g); g.position.set(x, 0.09, z); g.rotation.set(0, yaw, 0); return { g, x, z, etat: 'sol', t: 0 } })
  let tient = null, n = 0
  return {
    get n() { return n }, get tient() { return tient }, get fini() { return n === tous.length },
    pres: (h) => (tient ? (hypot(h.x - feu.x, h.z - feu.z) < 1.75 ? 'feu' : null) : tous.some((p) => p.etat === 'sol' && hypot(h.x - p.x, h.z - p.z) < 1.35) ? 'sol' : null),
    but(h) { const p = tous.filter((q) => q.etat === 'sol').sort((a, b) => hypot(a.x - h.x, a.z - h.z) - hypot(b.x - h.x, b.z - h.z))[0]; return tient || !p ? { x: feu.x, y: 1.2, z: feu.z } : { x: p.x, y: 0.5, z: p.z } },
    agit(h) {
      if (tient) { if (this.pres(h) !== 'feu') return; Object.assign(tient, { etat: 'vole', t: 0, de: tient.g.position.clone() }); tient = null; return }
      const p = tous.filter((q) => q.etat === 'sol' && hypot(h.x - q.x, h.z - q.z) < 1.35)[0]
      if (p) { tient = p; p.etat = 'main'; p.t = 0; st.bell(196) }
    },
    update(dt, time, h) {
      for (const p of tous) {
        p.t += dt
        // On the shoulder: that is how one carries a pole.
        if (p.etat === 'main') { const k = doux(p.t / 0.3), a = h.yaw ?? 0, X = h.x + 0.21 * cos(a) - 0.06 * sin(a), Z = h.z - 0.21 * sin(a) - 0.06 * cos(a); p.g.position.set(mix(p.x, X, k), mix(0.09, h.y + 1.45, k), mix(p.z, Z, k)); p.g.rotation.set(0, a + PI / 2, 0.14) }
        if (p.etat === 'vole') {
          const k = clamp(p.t / 0.45)
          p.g.position.set(mix(p.de.x, feu.x, k), mix(p.de.y, 0.74, k) + 0.5 * sin(PI * k), mix(p.de.z, feu.z, k))
          p.g.rotation.z += dt * 5
          if (k >= 1) { p.etat = 'brule'; p.t = 0; n++; p.g.rotation.set(0.1, n * 1.1, 0.5 - 0.2 * n); p.g.scale.setScalar(0.62); st.bell(98 + 24 * n); st.poussiere.spray({ x: feu.x, y: 0.9, z: feu.z }, { count: 46, color: 0xffb45a, speed: 2.2, up: 4.6, size: 0.035, life: 1.5, fall: -0.4 }) }
        }
        if (p.etat === 'brule' && Math.random() < dt * 5) st.poussiere.spray({ x: feu.x, y: 0.95, z: feu.z }, { count: 2, color: 0xffb45a, speed: 0.6, up: 2.8, size: 0.03, life: 1.4, fall: -0.4 })
      }
    },
    clear() { for (const p of tous) jette(p.g) },
  }
}

// ---------------------------------------------------------- The lamp in the suitcase
// Taken out, turned in the light: under its foot, sixty small notches.
export function lampeTenue(vue, mat) {
  const root = group(vue), pivot = group(root), l = new Batch(), m = main(root, mat, { manche: 0x3b4f78, bord: 0xd9a441, bras: 0.6 })
  m.pose('prise')
  l.lathe(0, 0, 0, [[-0.125, 0.05], [-0.1, 0.075], [-0.05, 0.086], [0, 0.09], [0.05, 0.086], [0.1, 0.075], [0.125, 0.05]], (i, j) => tint(0xe0cfa6, j % 2 ? 0.92 : 1), CLOTH, 26)
  for (let k = 0; k < 5; k++) l.lathe(0, -0.1 + k * 0.05, 0, [[-0.002, [0.076, 0.087, 0.091, 0.087, 0.076][k]], [0, [0.078, 0.089, 0.093, 0.089, 0.078][k]], [0.002, [0.076, 0.087, 0.091, 0.087, 0.076][k]]], 0x9a7f52, WOOD, 26)
  for (const y of [-0.155, 0.118]) l.lathe(0, y, 0, [[0, 0.05], [0.003, 0.055], [0.034, 0.055], [0.037, 0.05]], 0x4a3326, WOOD, 26)
  l.pipe(array(11, (i) => { const a = (i / 10) * PI; return V(0.05 * cos(a), 0.155 + 0.075 * sin(a), 0) }), 0.0035, 0x3c3a40, METAL, 6)
  // One for each year in the same street. They go around twice.
  for (let k = 0; k < 60; k++) { const a = (k / 30) * PI * 2, y = k < 30 ? -0.129 : -0.142; l.place(0.0555 * sin(a), y, 0.0555 * cos(a), a, () => l.box(0, 0, 0, 0.0026, k % 10 === 9 ? 0.0115 : 0.0085, 0.0014, 0xf0d9a0, 0, WOOD)) }
  l.mesh(pivot, mat)
  root.visible = false
  let k = 0, but = 0, a = 0.5, v = 0.35
  return {
    root, get k() { return k },
    montre() { but = 1 }, rend() { but = 0 },
    update(dt, time, x = 0) {
      k = clamp(k + clamp(but - k, -dt * 1.9, dt * 1.6))
      if (!(root.visible = k > 0)) return
      const e = doux(k)
      v += ((x || 0.16) * 2.1 - v) * (1 - exp(-dt * 5))
      a += v * dt
      root.position.set(0.15, mix(-0.46, -0.05, e) + 0.0018 * sin(time * 1.6), -0.6)
      root.rotation.set(mix(-0.5, 0.2, e), 0, 0.03 * sin(time * 0.9))
      pivot.rotation.y = a
      m.root.position.set(0.092, -0.2, 0.03)
      m.root.rotation.set(0.95, 0.5, 0.5, 'YXZ')
      m.update(dt, time)
    },
    clear() { m.dispose(); jette(root) },
  }
}

// ------------------------------------------------------------------ Ten at a time
// Sixty letters in ten bundles, thrown one after the other by somebody who used to
// carry them. One holds the bag open and gets under them. The last two come together.
export function paquets(st, { oeil, cap, dela, caisse, sac, elan }) {
  const root = group(st.vue), besace = sac(root), mains = [0, 1].map((k) => { const m = main(root, st.mat, { gauche: !k, bras: 0.6, manche: 0x3b4f78, bord: 0xd9a441 }); m.pose('prise'); return m })
  // Seen from this side, the letters have to stay between the two walls of leather.
  besace.root.children[1].scale.z = 0.7
  const fait = (parent) => {
    const g = group(parent), b = new Batch()
    for (let k = 0; k < 5; k++) b.place(0.006 * (wild(k) - 0.5), k * 0.0135 - 0.027, 0.006 * (wild(k + 7) - 0.5), 0.09 * (wild(k + 3) - 0.5), () => b.box(0, 0, 0, 0.25, 0.012, 0.165, tint(0xf5ead0, 0.9 + 0.1 * wild(k)), 0.003, CLOTH))
    b.box(0, 0, 0, 0.018, 0.074, 0.172, 0xb52f28, 0.003, CLOTH)
    b.box(0, 0, 0, 0.257, 0.074, 0.016, 0xb52f28, 0.003, CLOTH)
    b.ball(0, 0.04, 0, 0.022, 0.009, 0.022, 0xd9a441, METAL, 12)
    b.mesh(g, st.mat)
    return g
  }
  // What is left to throw stands beside her, on the crate she sorts on.
  const table = group(st.root, caisse.x, caisse.y, caisse.z), t = new Batch()
  table.rotation.y = caisse.yaw
  for (const y of [0.09, 0.24, 0.39]) for (const s of [-1, 1]) { t.box(0, y, s * 0.22, 0.62, 0.12, 0.022, tint(0x9a7146, 0.86 + 0.16 * wild(y * 90 + s)), 0.004, WOOD); t.box(s * 0.3, y, 0, 0.022, 0.12, 0.42, tint(0x9a7146, 0.8 + 0.16 * wild(y * 70 + s)), 0.004, WOOD) }
  for (const x of [-1, 1]) for (const z of [-1, 1]) t.box(x * 0.275, 0.235, z * 0.195, 0.04, 0.47, 0.04, 0x6d4c2c, 0.004, WOOD)
  for (let k = 0; k < 4; k++) t.box(0, 0.462, -0.168 + k * 0.112, 0.63, 0.02, 0.104, tint(0xa87d4e, 0.9 + 0.14 * wild(k + 4)), 0.004, WOOD)
  t.mesh(table, st.mat)
  const tas = array(10, (i) => { const g = fait(table); g.position.set((i % 2 ? 1 : -1) * 0.15, 0.508 + 0.074 * floor(i / 2), 0.01 * (wild(i) - 0.5)); g.rotation.y = 0.2 * (wild(i + 2) - 0.5); return g })
  const drt = { x: cos(cap), z: -sin(cap) }, dev = { x: -sin(cap), z: -cos(cap) }
  const vise = (tx) => ({ x: oeil.x + dev.x * 0.74 + drt.x * tx, y: oeil.y - 0.17, z: oeil.z + dev.z * 0.74 + drt.z * tx })
  const COTES = [-0.34, 0.36, 0.02, -0.4, 0.3, 0.42, -0.2, 0.38, -0.36, 0.1], N = COTES.length, vols = [], file = COTES.map((x) => ({ x }))
  let bx = 0, vx = 0, recus = 0, manques = 0, choc = 0, repos = 1.6, k = 0, arme = null
  root.visible = false
  return {
    get recus() { return recus }, get manques() { return manques }, get fini() { return recus >= N && choc < 0.05 },
    // Where the hands should be: under whatever comes down first.
    get but() { const v = vols.find((q) => q.k < 1) ?? arme; return v ? v.x - bx : 0 },
    montre() { root.visible = true; this.update(0, 0, 0) },
    update(dt, time, x) {
      k = clamp(k + dt * 2.2)
      vx += (x * 1.55 - vx) * (1 - exp(-dt * 13))
      bx = clamp(bx + vx * dt, -0.44, 0.44)
      if (abs(bx) >= 0.44) vx = 0
      choc *= exp(-dt * 7)
      // She leans before she throws: that is the side.
      repos -= dt
      if (repos < 0 && !arme && file.length) { arme = { ...file.shift(), t: 0 }; elan(arme.x < -0.1 ? 'g' : arme.x > 0.1 ? 'd' : null) }
      if (arme && (arme.t += dt) > (arme.vite ? 0.18 : 0.5)) {
        const g = tas.pop() ?? fait(st.root), o = dela(arme.x)
        st.root.add(g)
        vols.push({ g, x: arme.x, a: o, b: vise(arme.x), k: 0, T: st.calme ? 1.15 : 0.92, tombe: 0 })
        st.bell(392)
        elan(null)
        arme = null
        // Two at once, for the end.
        repos = file.length === 1 ? 0.05 : file.length ? 3.1 : 1.2
        if (file.length === 1) file[0].vite = true
      }
      for (const v of [...vols]) {
        v.k += dt / v.T
        const q = min(1, v.k), y = v.a.y + (v.b.y - v.a.y) * q + 0.62 * sin(PI * q)
        v.g.position.set(mix(v.a.x, v.b.x, q), y, mix(v.a.z, v.b.z, q))
        v.g.rotation.set(0.5 * sin(q * 5), cap + q * 6, 0.3 * sin(q * 4))
        if (v.k < 1) continue
        if (!v.tombe && abs(bx - v.x) < 0.185) {
          vols.splice(vols.indexOf(v), 1)
          jette(v.g)
          recus++
          choc = 1
          st.bell([330, 349, 392, 440, 494, 523, 587, 659, 698, 784][min(9, recus - 1)])
          st.poussiere.spray(v.b, { count: 7, color: 0xf0e4c6, speed: 0.8, up: 0.9, size: 0.018, life: 0.45, fall: 3 })
          continue
        }
        // On the ground. She has it back before one has bent down.
        if (!v.tombe) { manques++; st.bell(110) }
        v.tombe += dt
        v.g.position.y = v.b.y - 0.4 * v.tombe - 4.6 * v.tombe ** 2
        if (v.tombe > 0.55) { vols.splice(vols.indexOf(v), 1); jette(v.g); file.push({ x: v.x * 0.8 }) }
      }
      const e = doux(k)
      besace.reste(recus / N)
      besace.root.position.set(bx, mix(-0.75, -0.3, e) - 0.045 * choc + 0.003 * sin(time * 1.7), -0.76)
      besace.root.rotation.set(0.62 + 0.12 * choc, 0, -0.16 * vx)
      mains.forEach((m, i) => { const s = i ? 1 : -1; m.root.position.set(bx + s * 0.185, besace.root.position.y + 0.045, -0.7); m.root.rotation.set(0.75, s * 0.25, s * 0.35 - 0.16 * vx, 'YXZ'); m.update(dt, time) })
    },
    clear() { for (const m of mains) m.dispose(); for (const v of vols) jette(v.g); jette(root); jette(table) },
  }
}
