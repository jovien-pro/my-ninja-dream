import { Group } from 'three'
import { V } from '../../../geo.js'
import { ordre, casserole, godasse, piedNu } from '../modeles/enfants.js'
import { vivants } from '../modeles/tenue.js'
import { compte } from './compte.js'
import { Y, C, sol, vers } from './lieu.js'

// The eight, as one body with sixteen feet. They know how to run after you, sit
// and sulk, walk exactly where you have walked with a fist in the coat of the one
// before, call their number, and be missing.
const { hypot, min, max, exp, sin, cos, atan2, abs } = Math
const plat = (a, b) => hypot(a.x - b.x, a.z - b.z), tourne = (a) => atan2(sin(a), cos(a))
export const PAS = 0.86, TETE = 1.02
const S = V()

// ou: where each of them begins, a list of { x, z, yaw } in metres of the set.
// obstacle(p): something low lies there, that small legs jump over.
export function bande(st, { ou = [], comptez = true, saut = null, obstacle = null } = {}) {
  const tous = ordre.map((id, i) => {
    const q = ou[i] ?? { x: -2 + 0.6 * i, z: 42 }, p = { x: C.x + q.x, y: Y + (q.y ?? sol(q.x, q.z)), z: C.z + q.z }, a = (st.gens[id] = st.acteur(id, { ...p, yaw: q.yaw ?? 0 }, { rayon: 0.26, taille: 1.05 }))
    a.libre = false
    a.tenu = { ...p, yaw: q.yaw ?? 0, speed: 0 }
    a.yaw = q.yaw ?? 0
    return { i, id, a, etat: 'pose', v: 0, retard: 0, leve: 0 }
  })
  const [, daigo, , , , , , koma] = tous
  // What they wear that no tailor makes: hung to the bones, and taken back at the end.
  const fer = casserole(new Group(), st.mat), botte = godasse(new Group(), st.mat), nu = piedNu(new Group(), st.mat)
  let botte_ = true
  const tete = (i) => {
    const b = tous[i], corps = vivants.get(b.id)
    return { x: b.a.p.x, y: b.a.p.y + (corps ? min(1.5, corps.eye + 0.16) : 1), z: b.a.p.z }
  }
  const cpt = comptez ? compte(st, { ou: tete, leve: (i) => { tous[i].leve = 0.62 } , muette: () => !st.run.parle }) : null

  // ------------------------------------------------------------- One behind another
  // The line walks in your steps: a thread of points, one every eight centimetres.
  const fil = { on: false, pts: [], long: 0, liste: [], tete: null, main: null }
  const ajoute = (p) => {
    const d = fil.pts[fil.pts.length - 1]
    if (!d) return void fil.pts.push({ x: p.x, y: p.y, z: p.z, s: 0 })
    const l = plat(d, p), haut = max(0, p.y - Y - sol(p.x - C.x, p.z - C.z))
    if (l < 0.08) { d.h = max(d.h || 0, haut); return }
    // A hero who falls or is put elsewhere does not drag eight children in the air.
    fil.pts.push({ x: p.x, y: p.y, z: p.z, s: d.s + l, h: haut })
    if (fil.pts.length > 900) fil.pts.splice(0, 300)
  }
  // The point of the thread at the distance s, and the way it goes.
  function sur(s) {
    const { pts } = fil
    let a = 0, b = pts.length - 1
    if (b < 1) return null
    if (s <= pts[0].s) return { ...pts[0], yaw: vers(pts[0], pts[min(4, b)]) }
    while (b - a > 1) { const m = (a + b) >> 1; pts[m].s > s ? (b = m) : (a = m) }
    const p = pts[a], q = pts[b], k = min(1, max(0, (s - p.s) / (q.s - p.s || 1))), d = pts[max(0, a - 4)], e = pts[min(pts.length - 1, b + 4)]
    return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, z: p.z + (q.z - p.z) * k, h: (p.h || 0) + ((q.h || 0) - (p.h || 0)) * k, yaw: vers(d, e) }
  }
  function avance(dt, time) {
    if (!fil.on) return
    const h = fil.tete ? fil.tete() : st.hero()
    ajoute(h)
    const bout = fil.pts[fil.pts.length - 1], reste = bout.s + min(0.08, plat(bout, h))
    fil.liste.forEach((b, k) => {
      const veut = max(b.s ?? -1e9, reste - TETE - PAS * k), avant = b.s ?? veut
      // Nobody steps back; they catch up a little faster than one walks away.
      b.s = avant + min(veut - avant, dt * (2.2 + 5 * max(0, veut - avant)))
      b.v += ((b.s - avant) / max(dt, 1e-4) - b.v) * (1 - exp(-dt * 10))
      const q = sur(b.s), p = b.a.tenu
      if (!q) return
      // A row of cabbages: each jumps in turn, and nobody comes down in the middle.
      if (obstacle && !b.saut && b.v > 0.3) { const e = sur(b.s + 0.4); if (e && obstacle(e)) { b.saut = 0.01; b.elan = true; saut?.(b, k) } }
      if (b.elan) { if (b.saut) b.s = max(b.s, avant + dt * 3); else if (!obstacle(q)) b.elan = false; else b.saut = 0.01 }
      const saute = (b.saut ? sin(min(1, b.saut) * Math.PI) * (b.elan ? 0.56 : 0.24) : 0)
      // Whoever has just taken hold walks over to the line; nobody is put on it.
      if (b.dx || b.dz) { const e = exp(-dt * 5.5); b.dx *= e; b.dz *= e; if (abs(b.dx) + abs(b.dz) < 0.01) b.dx = b.dz = 0; q.x += b.dx; q.z += b.dz }
      b.a.tenu = { ...p, x: q.x, y: Y + sol(q.x - C.x, q.z - C.z) + saute, z: q.z, yaw: b.v > 0.12 ? q.yaw : p.yaw, speed: b.v < 0.12 ? 0 : b.v, air: saute > 0.12 }
      if (b.saut) b.saut = b.saut >= 1 ? 0 : b.saut + dt / (b.elan ? 0.44 : 0.36)
    })
    // A fist in the coat of whoever is in front.
    fil.liste.forEach((b, k) => {
      const d = k ? fil.liste[k - 1].a : null, q = d ? d.p : h, yaw = d ? d.yaw : h.yaw
      if (plat(q, b.a.p) > 1.5 || b.leve > 0) { b.a.pose.reach = null; return }
      const recul = d ? 0.1 : 0.13, haut = d ? 0.58 : 0.86
      b.a.pose.reach = [{ hand: 0, point: st.root.localToWorld(S.set(q.x + recul * sin(yaw), q.y + haut + 0.01 * sin(time * 9 + k), q.z + recul * cos(yaw))).clone(), w: 1, pole: [0.5, -0.8, 0.2] }]
    })
  }

  const me = st.add({
    tous, cpt, fil, tete, botte, fer, sur,
    // Where somebody walks who follows the last one, and how fast.
    queue(ecart = 1.35) { const b = fil.liste[fil.liste.length - 1]; return b && Number.isFinite(b.s) ? sur(b.s - ecart) : null },
    get ensemble() { return tous.filter((b) => b.etat === 'file').length },
    // They take their place behind you, in this order. Whoever is left out stays put.
    file(liste = tous, { tete: devant = null, neuf = true } = {}) {
      fil.on = true
      fil.tete = devant
      fil.liste = [...liste]
      if (neuf) {
        const h = devant ? devant() : st.hero()
        fil.pts.length = 0
        // The thread already goes through where they stand: nobody jumps to a place.
        const l = [...liste].reverse()
        for (const b of l) ajoute(b.a.p)
        ajoute(h)
        for (const b of liste) { b.s = null; let m = 1e9; for (const p of fil.pts) { const d = plat(p, b.a.p); if (d < m) { m = d; b.s = p.s } } }
      }
      for (const b of liste) { b.etat = 'file'; b.a.pose_(null); cpt?.etat(b.i, 'la') }
    },
    // The line breaks before this one: those behind stay where they are.
    coupe(k, etat = 'loin') {
      const suite = fil.liste.splice(k)
      for (const b of suite) { b.etat = 'perdu'; b.v = 0; b.a.tenu = { ...b.a.tenu, speed: 0 }; b.a.pose.reach = null; if (etat) cpt?.etat(b.i, etat) }
      return suite
    },
    // One only leaves the line, and the others close up.
    sort(b, etat = 'loin') {
      const k = fil.liste.indexOf(b)
      if (k >= 0) fil.liste.splice(k, 1)
      b.etat = 'perdu'
      b.v = 0
      b.a.pose.reach = null
      b.a.tenu = { ...b.a.tenu, speed: 0 }
      if (etat) cpt?.etat(b.i, etat)
    },
    // Back in at its own place, by number.
    entre(b) {
      if (fil.liste.includes(b)) return
      const k = fil.liste.findIndex((o) => o.i > b.i), i = k < 0 ? fil.liste.length : k
      let m = 1e9
      for (const p of fil.pts) { const d = plat(p, b.a.p); if (d < m) { m = d; b.s = p.s } }
      fil.liste.splice(i, 0, b)
      const la = sur(b.s ?? 0)
      if (la) { b.dx = b.a.p.x - la.x; b.dz = b.a.p.z - la.z }
      b.etat = 'file'
      b.a.pose_(null)
      cpt?.etat(b.i, 'la')
    },
    libere() { fil.on = false; for (const b of tous) { b.a.pose.reach = null; b.v = 0; if (b.etat === 'file') b.etat = 'pose' } },
    // Does the line cross what is at p?
    touche: (p, r) => fil.liste.find((b) => plat(b.a.p, p) < r),
    sans(chausse) { botte_ = !chausse; nu.visible = chausse; if (chausse && botte.parent === vivants.get(koma.id)?.rig.limbs[1].foot) botte.removeFromParent() },
    mets(i, q, yaw, pose = null, extra) { const b = tous[i]; b.etat = 'pose'; b.a.libre = false; const p = { x: q.x, y: q.y ?? Y + sol(q.x - C.x, q.z - C.z), z: q.z }; b.a.tenu = { ...p, yaw, speed: 0 }; Object.assign(b.a.p, p); b.a.yaw = yaw; b.a.pose.reach = null; b.a.pose.snap = true; b.a.pose_(pose, extra); return b.a },
    update(dt, time) {
      const crane = vivants.get(daigo.id)?.rig.skull, pied = vivants.get(koma.id)?.rig.limbs[1].foot
      if (crane && fer.parent !== crane) { crane.add(fer); fer.position.set(0.012, 0.176, -0.004); fer.rotation.set(0.1, 0.35, -0.07); fer.scale.set(1.3, 1.3, 1.36) }
      if (pied && nu.parent !== pied) { pied.add(nu); nu.position.set(0, -112, -14); nu.scale.set(1090, 1090, 1080); nu.visible = !botte_ }
      // The sock of the workshop is folded away in the ankle while the foot is bare.
      pied?.scale.setScalar(botte_ ? 1 : 0.001)
      if (pied && botte_ && botte.parent !== pied) { pied.add(botte); botte.position.set(0, -0.105, -0.01) }
      avance(dt, time)
      for (const b of tous) {
        // A hand that goes up while the number is called.
        const p = b.a.pose
        if (b.leve > 0) {
          b.leve -= dt
          if (!b.monte) { b.monte = true; b.a.gesture('salut') }
          if (b.leve <= 0) b.monte = false
        }
        if (p.snap && b.etat !== 'pose') p.snap = false
      }
    },
    clear() { fer.removeFromParent(); botte.removeFromParent(); nu.parent?.scale.setScalar(1); nu.removeFromParent(); nu.geometry.dispose(); fer.geometry.dispose(); botte.geometry.dispose() },
  })
  return me
}
export { plat, tourne, abs }
