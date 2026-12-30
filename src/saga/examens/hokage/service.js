import './ici.js'
import { Batch, V, PI, clamp, group } from '../../../geo.js'
import { tasseDans } from '../modeles/larcins.js'
import { theiere, tasse } from '../modeles/theiere.js'
import { main } from '../modeles/main.js'
import { doux } from '../outils/scene.js'
import { P, Y, PLACES, pol } from './salle.js'

// Whoever will sit at the end of the table begins by pouring the tea. Five
// captains, five cups, and each of them talks while his own is being filled.
const { sin, cos, max, min, exp, hypot, atan2 } = Math, deg = PI / 180
const TOUR = [['gonza', -62], ['hachiro', -98], ['daigen', -136], ['gennai', -256], ['kinji', -294]]
// Where one has to stop. One of them does not sleep well.
const BANDE = { hachiro: [0.44, 0.66] }, PLEIN = [0.8, 1.02]

export function service(st, { ids, textes, fin }) {
  const { gens, recit, tables } = st, pot = theiere(st.root, st.mat), rangs = TOUR.map(([k]) => {
    const t = tables[k], ou = V(0.09, 0.44, -0.02)
    t.root.updateWorldMatrix(true, false)
    st.root.worldToLocal(t.root.localToWorld(ou))
    const mienne = tasse(st.root, st.mat, (b) => tasseDans(b, 0, 0, 0, { teinte: 0x7f9a86 }))
    mienne.root.position.copy(ou)
    mienne.niveau(0)
    t.chaud.visible = false
    t.vapeur = 0
    return { k, id: ids[k], ou, mienne, v: 0, etat: 'attend', bande: BANDE[k] ?? PLEIN }
  })
  let i = -1, u = 0, de_ = null, tick = 0, tremble = 0
  // The eye above a cup, the face of its owner behind it.
  function oeil(n) {
    const [k, a] = TOUR[n], { ou } = rangs[n], q = PLACES[k], c = P(0, 0), dx = c.x - ou.x, dz = c.z - ou.z, d = hypot(dx, dz)
    const from = { x: ou.x + (dx / d) * 0.62, y: Y + 1.0, z: ou.z + (dz / d) * 0.62 }, to = { x: ou.x + 0.42 * (q.x - ou.x), y: Y + 0.76, z: ou.z + 0.42 * (q.z - ou.z) }
    return { a: a * deg, from, to }
  }
  const va = (n) => {
    if (i >= 0) termine(i)
    de_ = i >= 0 ? oeil(i) : null
    i = n
    u = 0
    if (i < rangs.length) return
    pot.root.visible = false
    fin()
  }
  function termine(n) {
    const r = rangs[n], t = tables[r.k]
    if (r.etat === 'servi') return
    r.etat = 'servi'
    r.mienne.root.visible = false
    t.chaud.visible = true
    t.vapeur = 1
  }
  va(0)
  return {
    get rang() { return i },
    // What the automatic hands do: up to the middle of what is asked, then stop.
    aide() { const r = rangs[i]; return !r || u < 0.7 ? {} : r.etat === 'plein' ? { act: Math.random() < 0.3 } : { hold: true, act: r.v < (r.bande[0] + r.bande[1]) / 2 - 0.05 } },
    update(dt, time, input) {
      u += dt
      const r = rangs[i]
      if (!r) return null
      const la = oeil(i), k = de_ ? doux(clamp(u / 0.85)) : 1, view = { fov: 52 }
      if (de_ && k < 1) {
        // Around the table, not through it.
        const mi = (p, q) => p + (q - p) * k, tour = (p, q, s) => { const r1 = hypot(p.x - P(0, 0).x, p.z - P(0, 0).z), r2 = hypot(q.x - P(0, 0).x, q.z - P(0, 0).z); return pol(mi(de_.a, la.a) + (1 - k) * s(p, de_.a) + k * s(q, la.a), mi(r1, r2)) }
        const ecart = (p, a) => { const c = P(0, 0), b = atan2(p.x - c.x, -(p.z - c.z)); return atan2(sin(b - a), cos(b - a)) }
        const f = tour(de_.from, la.from, ecart), t = tour(de_.to, la.to, ecart)
        view.from = { x: f.x, y: la.from.y + 0.12 * sin(PI * k), z: f.z }
        view.to = { x: t.x, y: la.to.y + 0.22 * sin(PI * k), z: t.z }
      } else { view.from = la.from; view.to = la.to }
      const pret = u > (de_ ? 0.6 : 0.2), yaw = atan2(view.from.x - r.ou.x, view.from.z - r.ou.z)
      if (r.etat === 'attend' && pret) { r.etat = 'verse'; recit.dis(textes.sert[r.k]) }
      // ------------------------------------------------------------ The pouring
      const coule = r.etat === 'verse' && input.held && pret, bon = r.v >= r.bande[0] && r.v <= r.bande[1]
      pot.root.visible = r.etat !== 'plein' || u < 0.4
      pot.root.position.set(r.ou.x, r.ou.y + 0.158 + 0.5 * (1 - doux(clamp((u - 0.35) / 0.4))) , r.ou.z)
      pot.root.rotation.y = yaw
      pot.update(dt, time, coule ? 1 : 0, 0.158 - r.mienne.y)
      if (r.etat === 'verse') {
        if (pot.k > 0.45) {
          r.v += dt * 0.62 * pot.k
          r.lache = 0
          if ((tick -= dt) < 0) { tick = 0.13; st.bell(250 + 330 * r.v) }
          if (r.v > 0.2 && Math.random() < dt * 9) st.poussiere.spray({ x: r.ou.x, y: r.ou.y + 0.07, z: r.ou.z }, { count: 1, color: 0xe9ecec, speed: 0.1, up: 0.4, size: 0.035, life: 1, fall: -0.15, spread: 0.03 })
        } else if (r.v > 0.08) r.lache = (r.lache || 0) + dt
        r.mienne.niveau(r.v)
        r.mienne.bon(bon)
        if (bon && r.lache > 0.12) juste(r)
        // Past the edge of what was asked: the cup keeps count.
        else if (r.v > max(1.14, r.bande[1] + 0.16) || (r.v > r.bande[1] && r.lache > 0.12)) deborde(r)
        // Not enough: he looks into it, and says nothing.
        else if (r.v < r.bande[0] && r.lache > 1.6) { r.lache = 0.2; gens[r.id].gesture('montre'); st.bell(131) }
      }
      if (r.etat === 'plein' && ((!recit.parle && (r.t += dt) > 0.35) || (input.pressed && (r.t += 0.2) > 0.35))) va(i + 1)
      if (r.etat === 'plein') { r.age += dt; pot.root.visible = r.age < 0.35; pot.root.position.y += r.age * 1.2 }
      tremble = max(0, tremble - dt * 2)
      if (tremble) view.to = { ...view.to, y: view.to.y + 0.012 * tremble * sin(time * 40) }
      return { view, meter: r.etat === 'verse' ? min(1, r.v) : undefined, verse: r.etat === 'verse' }
    },
    clear() { pot.clear(); for (const r of rangs) { r.mienne.clear(); if (tables[r.k]?.chaud) tables[r.k].chaud.visible = true } },
  }
  function plein(r) { r.etat = 'plein'; r.t = r.age = 0; r.mienne.bon(false) }
  function juste(r) { plein(r); st.bell(784); gens[r.id].gesture('oui') }
  function deborde(r) {
    plein(r)
    tremble = 1
    st.run.verse = (st.run.verse || 0) + 1
    st.bell(110)
    gens[r.id].gesture('non')
    st.poussiere.spray({ x: r.ou.x, y: r.ou.y + 0.06, z: r.ou.z }, { count: 26, color: 0xb67a34, speed: 0.9, up: 0.9, size: 0.018, life: 0.5, fall: 7, spread: 0.04 })
    recit.dis([textes.trop[r.k]])
  }
}

// The chain, seen by whoever hangs on it: one hand over the other.
export function hissage(st) {
  const root = group(st.vue), b = new Batch(), mailles = group(root), mains = [0, 1].map((k) => { const m = main(root, st.mat, { gauche: !k, manche: 0x3b4f78, bord: 0xd9a441, bras: 0.6 }); m.pose('prise'); return m })
  for (let i = -9; i < 9; i++) b.place(0, i * 0.052, 0, [0, i % 2 ? PI / 2 : 0, 0], () => b.ring(0, 0, 0, 0.0165, 0.034, 0.0058, 0x8b8f96, 1, 18, 7))
  b.mesh(mailles, st.mat)
  root.position.set(0.02, -0.03, -0.42)
  root.visible = false
  let pas = 0
  return {
    montre(on) { if (on && !root.visible) { root.visible = true; this.update(0, 0, 0) } root.visible = on },
    update(dt, time, effort) {
      if (!root.visible) return
      pas += dt * effort * 1.5
      mailles.position.y = -((pas * 0.208) % 0.104)
      mains.forEach((m, k) => {
        // One pulls down while the other lets go, climbs, and takes again.
        const t = (pas + k * 0.5) % 1, tire = t < 0.5, h = tire ? 0.1 - 0.208 * t : -0.004 + 0.104 * (t - 0.5) * 2, loin = tire ? 0 : sin((t - 0.5) * 2 * PI)
        m.pose(tire || t > 0.92 ? 'prise' : 'tate')
        m.root.position.set((k ? 1 : -1) * (0.052 + 0.03 * loin), h - 0.035, 0.058 + 0.03 * loin)
        m.root.rotation.set(0.5, (k ? 1 : -1) * 0.55, (k ? 1 : -1) * 1.2, 'YXZ')
        m.update(dt, time)
      })
    },
    clear() { for (const m of mains) m.dispose(); root.removeFromParent(); root.traverse((o) => o.isMesh && o.geometry.dispose()) },
  }
}

// The first to drink. Five people who have not agreed on anything since the
// morning lean forward together.
export function boisson(st) {
  const root = group(st.vue), t = tasse(root, st.mat, (b) => tasseDans(b, 0, 0, 0, { teinte: 0x7f9a86 })), m = main(root, st.mat, { manche: 0x3b4f78, bord: 0xd9a441, bras: 0.6 })
  m.pose('prise')
  m.root.position.set(0.062, 0.006, 0.055)
  m.root.rotation.set(0.12, 0.62, 1.15, 'YXZ')
  root.visible = false
  let k = 0, reste = 1, tick = 0
  return {
    get reste() { return reste }, montre() { root.visible = true; reste = 1; k = 0; this.update(0, 0, false) }, cache() { root.visible = false },
    update(dt, time, tenu) {
      if (!root.visible) return 0
      k += ((tenu ? 1 : 0) - k) * (1 - exp(-dt * (tenu ? 3.4 : 6)))
      if (k > 0.72 && reste > 0) { reste = max(0, reste - dt / 2.5); if ((tick -= dt) < 0) { tick = 0.42; st.bell(150 + 40 * reste) } }
      root.position.set(0.028 * (1 - k), -0.155 + 0.095 * k, -0.3 + 0.13 * k)
      root.rotation.set(0.12 + (0.55 + 0.75 * (1 - reste)) * k, 0, 0)
      t.niveau(0.9 * reste)
      m.update(dt, time)
      return k
    },
    clear() { t.clear(); m.dispose(); root.removeFromParent() },
  }
}
