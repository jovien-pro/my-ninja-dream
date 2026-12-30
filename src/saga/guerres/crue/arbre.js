import { Euler, Group, Quaternion, Vector3 } from 'three'
import { Batch, TAU, V, WOOD, array, mix, sin, cos, tint } from '../../../geo.js'
import { poirier } from '../armee/vallee.js'
import { latte } from '../armee/flotte.js'

// Kaede's pear tree, the only thing the two armies ever agreed upon. It takes
// ten notches, leans, breaks in the night, and its two halves leave with the
// water. Everything below is in the frame of the tree: 0 is the foot, the lying
// half goes east.
const { min, max, exp, hypot, atan2 } = Math
const clamp = (x) => min(1, max(0, x)), ease = (x) => { const t = clamp(x); return t * t * (3 - 2 * t) }
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const CLAIR = 0xdcb780, CREUX = 0xb07c48
export const FOURCHE = 0.7 // where Kaede stands, above the foot
const LAMPE = V(1.62, 1.24, 0.16) // under the lying half, by the string of the stake
// The same bark as `poirier`: height, angle from the south, distance to the heart.
function ecorce(a, y, plus = 0) {
  const k = (0.21 + 0.16 * exp(-(y + 0.12) * 6)) * (1 + 0.1 * sin(3 * a + 1) + 0.06 * sin(5 * a + y * 4)) + plus
  return V(k * sin(a) * (1 + 0.28 * max(0, y)), y, k * cos(a) * (1 - 0.2 * max(0, y)))
}
function finish(b, celMat, parent) {
  const g = new Group()
  b.mesh(g, celMat)
  parent?.add(g)
  return g
}
// Ten cuts in two rows. Each one opens the bark between two points of the ring
// of the trunk: those two are pushed in, and the wound is laid in the hollow.
const PAS = TAU / 16, LARGE = 1.5 * PAS, FOND_ = 0.075
export const COUPS = [[0, 5], [2, 3], [3, 6], [5, 4], [6, 6], [8, 3], [9, 5], [11, 6], [12, 4], [14, 3]].map(([k, j]) => ({ k, j, a: (k + 0.5) * PAS, y: -0.12 + 0.1 * j }))
const pli = (u) => min(1, (1 - Math.abs(u)) * 1.5)
export function entaille(parent, celMat, { i = 0 } = {}) {
  const { a, y } = COUPS[i], b = new Batch(), n = 11, haut = 0.92 + 0.2 * wave(i * 5)
  // The blade came down from the right: a flat floor, and a slope above it.
  const row = (dy, dedans, rond) => array(n, (k) => { const u = (2 * k) / (n - 1) - 1, f = (1 - u * u) ** rond; return ecorce(a + LARGE * 0.98 * u, y + dy * f * haut - 0.022 * u, 0.005 - dedans * pli(u) + 0.004 * wave(k * 3 + i) * f) })
  const rows = [row(-0.062, 0, 0.3), row(-0.042, -0.005, 0.3), row(-0.026, 0.026, 0.3), row(-0.008, FOND_ - 0.012, 0.3), row(0.036, 0.034, 0.7), row(0.088, -0.006, 0.8), row(0.112, 0, 0.9)], mur = [0x5e4a3a, CLAIR, tint(CLAIR, 0.94), CREUX, CLAIR, 0x5e4a3a]
  for (let j = 0; j < 6; j++) for (let k = 0; k < n - 1; k++) b.face(rows[j][k], rows[j][k + 1], rows[j + 1][k + 1], rows[j + 1][k], tint(mur[j], 0.9 + 0.16 * wave(k * 3 + j * 5 + i)), WOOD)
  // One splinter that the blade lifted and left there.
  const p = ecorce(a + 0.2 * (wave(i) - 0.3), y - 0.05, 0.004), q = ecorce(a + 0.2 * (wave(i) - 0.3), y - 0.012, 0.045), s = V(cos(a), 0, -sin(a)).multiplyScalar(0.022)
  b.tri(p.clone().sub(s), p.clone().add(s), q, CLAIR, WOOD)
  b.tri(p.clone().add(s), p.clone().sub(s), q, CREUX, WOOD)
  for (let k = 0; k < 4; k++) { const d = 0.5 + 0.6 * wave(i * 7 + k), r = a + 0.9 * (wave(i + k * 5) - 0.5); b.place(d * sin(r), 0.012, d * cos(r), [0.3 * wave(k), r * 3 + k, 0.2], () => b.box(0, 0, 0, 0.06 + 0.04 * wave(k + i), 0.011, 0.034, tint(CLAIR, 0.9 + 0.14 * wave(k * 9 + i)), 0, WOOD)) }
  return finish(b, celMat, parent)
}
// The two points of the trunk go in, or come back.
function creuse(pied, i, on) {
  const P = pied?.children[0]?.geometry.attributes.position
  if (!P) return
  const { k, j } = COUPS[i], neuf = (pied.userData.neuf ??= P.array.slice()), p = new Vector3()
  for (const c of [k, k + 1]) {
    const but = ecorce(c * PAS, -0.12 + 0.1 * j), dedans = ecorce(c * PAS, -0.12 + 0.1 * j, -FOND_)
    for (let v = 0; v < P.count; v++) if (p.fromArray(neuf, v * 3).distanceToSquared(but) < 1e-5) P.setXYZ(v, ...(on ? dedans : but).toArray())
  }
  P.needsUpdate = true
}
// Torn fibres, long and pale, at the place where the tree gives way.
export function fibres(parent, celMat, { n = 24, x = 0, y = 0.56, rx = 0.23, rz = 0.16, sens = 1, seed = 1 } = {}) {
  const b = new Batch()
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n + 0.3 * wave(i * 3 + seed), k = i % 3 ? 0.62 + 0.36 * wave(i + seed) : 0.2 + 0.3 * wave(i * 2 + seed), l = (0.12 + 0.3 * wave(i * 7 + seed) ** 1.6) * sens, w = 0.016 + 0.034 * wave(i * 5) ** 2, e = 0.006 + 0.006 * wave(i * 11)
    const p = V(x + rx * k * cos(a), y - 0.03 * sens, rz * k * sin(a)), q = V(x + rx * (k + 0.24 * wave(i * 13)) * cos(a), y + l, rz * (k + 0.24 * wave(i * 13)) * sin(a)), c = cos(a), s = sin(a)
    const coupe = (o, w1, e1) => [V(o.x - s * w1 - c * e1, o.y, o.z + c * w1 - s * e1), V(o.x + s * w1 - c * e1, o.y, o.z - c * w1 - s * e1), V(o.x + s * w1 + c * e1, o.y + 0.02 * wave(i), o.z - c * w1 + s * e1), V(o.x - s * w1 + c * e1, o.y, o.z + c * w1 + s * e1)]
    latte(b, [coupe(p, w, e), coupe(q, w * 0.22, e * 0.4)], (_, j) => tint(i % 5 ? CLAIR : CREUX, 0.88 + 0.2 * wave(i * 3 + j)), WOOD)
  }
  return finish(b, celMat, parent)
}
// The three pieces side by side.
export function pieces(parent, celMat, { coups = 10, ouvert = 1 } = {}) {
  const g = poirier(parent, celMat, { morceaux: true })
  for (let i = 0; i < coups; i++) entaille(g.pied, celMat, { i }), creuse(g.pied, i, true)
  if (ouvert) {
    fibres(g.pied, celMat)
    fibres(g.debout, celMat, { n: 18, x: -0.08, y: 0.52, rx: 0.15, rz: 0.15, sens: -1, seed: 4 })
    fibres(g.couche, celMat, { n: 18, x: 0.09, y: 0.52, rx: 0.15, rz: 0.15, sens: -1, seed: 9 })
    g.debout.position.set(-0.5, 0.45, 0)
    g.couche.position.set(0.5, 0.35, 0)
  }
  return g
}

const e = new Euler(), u = new Vector3()
// One half: where its middle is, and how it is turned. `base` is the torn end.
const moitie = (g, base, coeur) => ({ g, base, coeur, p: coeur.clone(), tx: 0, ty: 0, tz: 0, q: new Quaternion(), libre: 0, tour: 0 })

// The tree in the scene. Where nothing is drawn, everything else still happens.
export function arbre(t, { x, z, entailles = 0, penche = 0, parti = false } = {}) {
  const y = t.sol(x, z), vu = t.vu, mat = vu ? t.ctx.game.celMat : null
  const tronc = vu ? poirier(t.ctx.root, mat, { morceaux: true }) : null
  if (tronc) tronc.position.set(x, y, z)
  const coupes = vu ? array(10, (i) => entaille(tronc.pied, mat, { i })) : [], fils = vu ? [fibres(tronc.pied, mat), fibres(tronc.debout, mat, { n: 18, x: -0.08, y: 0.52, rx: 0.15, rz: 0.15, sens: -1, seed: 4 }), fibres(tronc.couche, mat, { n: 18, x: 0.09, y: 0.52, rx: 0.15, rz: 0.15, sens: -1, seed: 9 })] : []
  const D = moitie(tronc?.debout, V(-0.08, 0.55, 0), V(-0.18, 1.7, 0.02)), C = moitie(tronc?.couche, V(0.09, 0.55, 0), V(1.05, 1.15, 0.02))
  const faits = new Set(), eau = (a, b) => (t.b.eau ? t.b.eau.surface(a, b) : -1e3)
  let secousse = 0, but = 0, incline = 0, casse = -1, temps = 0, fin = null, chute = 0, accroche = null
  const tourne = (m) => m.q.setFromEuler(e.set(m.tx, m.ty, m.tz, 'YXZ'))
  // The torn end stays on the stump: the middle goes where the turn sends it.
  const tenu = (m, dy = 0) => { tourne(m); m.p.copy(u.copy(m.coeur).sub(m.base).applyQuaternion(m.q)).add(m.base); m.p.y += dy }
  function nage(m, dt, creux) {
    const a = x + m.p.x, b = z + m.p.z, c = t.b.eau?.courant?.(a, b) ?? { x: 0, z: 0 }, haut = eau(a, b) - y, sol = t.sol(a, b) - y, k = 1 - exp(-dt * 1.4)
    m.libre = min(1, m.libre + dt * 0.7)
    m.p.x += c.x * 0.92 * m.libre * dt
    m.p.z += c.z * 0.92 * m.libre * dt
    m.p.y += (max(haut - creux, sol + 0.12) + 0.03 * sin(temps * 1.3 + creux * 9) - m.p.y) * k * 3 * max(0.35, 1 - m.libre)
    m.tour += (-0.14 - m.tour) * k * 0.4
    m.ty += m.tour * dt
    tourne(m)
  }
  function pose(m) {
    if (!m.g) return
    m.g.quaternion.copy(m.q)
    m.g.position.copy(m.p).sub(u.copy(m.coeur).applyQuaternion(m.q))
  }
  const me = {
    x, y, z, group: tronc, fruits: tronc?.fruits ?? [V(1.6, 1.3, 0.3), V(1.1, 1.2, -0.3), V(0.7, 1.4, 0.2)],
    get n() { return faits.size }, get casse() { return casse >= 0 }, get temps() { return casse },
    // Where Kaede stands, and where her lamp hangs, whatever happens to the tree.
    get fourche() { return { x, y: y + FOURCHE, z } },
    get lampe() { u.copy(LAMPE).sub(C.coeur).applyQuaternion(C.q).add(C.p); return { x: x + u.x, y: y + u.y, z: z + u.z } },
    get milieux() { return [D, C].map((m) => ({ x: x + m.p.x, y: y + m.p.y, z: z + m.p.z, tour: m.ty })) },
    // One more notch, on the side of whoever struck. Gives the place, for the chips.
    entaille(hx = x, hz = z + 1) {
      const a = atan2(hx - x, hz - z), ecart = (i) => Math.abs(atan2(sin(COUPS[i].a - a), cos(COUPS[i].a - a)))
      const i = array(10, (k) => k).filter((k) => !faits.has(k)).sort((p, q) => ecart(p) - ecart(q))[0]
      if (i === undefined) return null
      me.montre(i)
      me.fremit(1)
      const p = ecorce(COUPS[i].a, COUPS[i].y)
      return { x: x + p.x, y: y + p.y, z: z + p.z, a: COUPS[i].a, reste: 10 - faits.size }
    },
    montre(i, on = true) { on ? faits.add(i) : faits.delete(i); if (coupes[i]) coupes[i].visible = on, creuse(tronc.pied, i, on) },
    // So many notches, no more: a phase that starts again puts the wood back.
    coupes(n) { for (let k = 0; k < 10; k++) me.montre((k * 3) % 10, k < n) },
    fremit(k = 1) { secousse = max(secousse, k) },
    penche(v, vite = false) { but = v; if (vite) incline = v },
    // The lamp that stays lit on the half that leaves.
    accroche(l) { accroche = l },
    // 1.2 s of torsion. Then the lying half swings by the south, sweeps whoever is
    // there and goes; the other one bows, hesitates, and follows it.
    //   quand('fibres' | 'balaie' | 'tombe' | 'loin') tells the phase where it is
    rompt(quand = () => {}) {
      if (casse >= 0) return
      casse = 0
      fin = quand
      chute = 0
      for (const f of fils) f.visible = true
      t.son.craque?.(1)
      t.secoue(0.5)
      quand('fibres')
    },
    // Broken long ago: the stump, its fibres, one root that holds.
    parti() {
      casse = 99
      for (const f of fils) f.visible = true
      for (const m of [D, C]) if (m.g) m.g.visible = false
    },
    // Where the swinging half is now, for those it pushes: the torn end and the tip.
    get balai() { return casse >= 1.2 && casse < 4.2 ? { a: { x, z }, b: { x: x + 2.4 * cos(C.ty), z: z - 2.4 * sin(C.ty) } } : null },
    update(dt) {
      temps += dt
      secousse = max(0, secousse - dt * 1.6)
      incline += (but - incline) * (1 - exp(-dt * 2.2))
      if (casse < 0) {
        const s = secousse * secousse
        for (const m of [D, C]) {
          m.tx = 0.012 * s * sin(temps * 31) + 0.004 * sin(temps * 0.9 + m.coeur.x)
          m.tz = 0.02 * s * sin(temps * 27 + m.coeur.x) - 0.09 * incline
          tenu(m)
        }
      } else if (casse < 90) {
        const avant = casse, passe = (s) => avant < s && casse >= s
        casse += dt
        const k = ease(casse / 1.2), haut = eau(x, z) - y
        if (casse < 1.2) {
          C.ty = -0.3 * k * k
          C.tx = 0.16 * k * sin(casse * 21) * (1 - k) + 0.2 * k
          C.tz = -0.1 * k
          tenu(C, 0.05 * k)
          D.ty = 0.22 * k
          D.tz = 0.07 * k
          tenu(D)
          if (fils[0]) fils[0].scale.y = 1 + 0.2 * k
        }
        if (passe(1.2)) {
          fin('balaie')
          const q = { x: x + 0.7, y: y + 1.5, z }
          for (const [c, n] of [[0xc98a34, 34], [0x8a9a3e, 26], [0xa8622c, 18]]) t.dust.copeaux(q.x, q.y, q.z, { n, force: 4.6, colour: c, size: 0.17, life: 2.6 })
          t.dust.copeaux(x, y + 0.7, z, { n: 26, force: 3.2, colour: CLAIR, size: 0.1 })
          t.son.plouf(4, 1)
        }
        if (casse >= 1.2 && casse < 4.2) {
          const s = clamp((casse - 1.2) / 3), g = ease(s)
          C.ty = mix(-0.3, -3.5, g)
          C.tx = mix(0.2, 0, g)
          C.tz = mix(-0.1, -0.5, ease(s * 2.4))
          tenu(C, mix(0.05, min(0.4, max(-0.6, haut - 0.62)), ease(s * 2)))
          C.tour = -1.05 * (1 - s)
        } else if (casse >= 4.2) nage(C, dt, 0.06)
        if (casse >= 1.2 && casse < 4) {
          D.ty = mix(0.22, 0.05, clamp((casse - 1.2) / 2))
          D.tz = 0.07 + 0.02 * sin(casse * 4)
          chute = clamp((casse - 2.4) / 1.6) ** 2.4
          D.tx = 1.44 * chute
          tenu(D, min(0.3, max(-0.5, haut - 0.6)) * chute)
          if (passe(2.4)) t.son.craque?.(0.7)
        } else if (casse >= 4) nage(D, dt, 0.09)
        if (passe(4)) fin('tombe'), t.son.plouf(5, 1.4)
        if (passe(7)) fin('loin')
      }
      if (casse < 90) pose(D), pose(C)
      if (accroche) Object.assign(accroche, me.lampe)
    },
    clear() {
      if (!tronc) return
      tronc.removeFromParent()
      tronc.traverse((o) => o.geometry?.dispose())
    },
  }
  for (const f of fils) f.visible = false
  me.coupes(entailles)
  me.penche(penche, true)
  if (parti) me.parti()
  t.props.add(me)
  me.update(0)
  return me
}
