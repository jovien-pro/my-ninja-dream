import { InstancedMesh, Matrix4, Quaternion, Euler, Vector3, Group } from 'three'
import { Batch, CLOTH, TAU, V, array, clamp, cos, mix, sin } from '../../../geo.js'
import { chaussette, etiquette } from './objets.js'
import { flotte } from './onde.js'

// The string of the first phase, and what else moves by the dozen: the labels
// that hang from it and the socks. The string is a real one: thirteen knots from
// one person to the next, pulled, dropped, broken, and carried by the water.
const { max, min, hypot, exp, floor } = Math
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const NOEUDS = 13, COTES = 4, R = 0.0145, ROUGE = 0xb8322a, BLANC = 0xf1e8d2
export const PORTEE = 24, ETIQUETTES = 20
const lit = (p) => (typeof p === 'function' ? p() : p)

// Copies of one small model, all in one call.
export function copies(t, make, n, options) {
  if (!t.vu) return { place() {}, montre() {}, fin() {}, clear() {} }
  const g = make(null, t.ctx.game.celMat, options), list = [], m = new Matrix4(), q = new Quaternion(), e = new Euler(0, 0, 0, 'YXZ'), p = new Vector3(), k = new Vector3()
  g.updateMatrixWorld(true)
  g.traverse((o) => { if (o.isMesh) { const c = new InstancedMesh(o.geometry, o.material, n); c.frustumCulled = false; c.jette = o.userData.jette; for (let i = 0; i < n; i++) c.setMatrixAt(i, m.makeScale(0, 0, 0)); t.ctx.root.add(c); list.push(c) } })
  return {
    place(i, x, y, z, yaw = 0, tx = 0, tz = 0, taille = 1) { m.compose(p.set(x, y, z), q.setFromEuler(e.set(tx, yaw, tz)), k.setScalar(taille)); for (const c of list) c.setMatrixAt(i, m) },
    montre(i) { m.makeScale(0, 0, 0); for (const c of list) c.setMatrixAt(i, m) },
    fin() { for (const c of list) c.instanceMatrix.needsUpdate = true },
    clear() { for (const c of list) c.removeFromParent(), c.jette?.(), c.geometry.dispose(), c.dispose?.() },
  }
}

export function ficelle(t) {
  const brins = [], libres = array(PORTEE, (i) => PORTEE - 1 - i), marques = array(4, (i) => copies(t, etiquette, 5, { mot: i, k: 1.15, fil: 0.04, fin: false })), pris = array(ETIQUETTES, () => null)
  let maille = null, geo = null, reste = 0, sale = true
  const surface = (x, z, y) => { const s = t.sol(x, z, y + 0.6), e = t.b.eau?.surface(x, z) ?? -1e3; return e > s ? e + 0.004 : s + 0.012 }
  if (t.vu) {
    const b = new Batch(), g = new Group(), zero = array(NOEUDS, (i) => V(0, 0, i * 0.1))
    for (let k = 0; k < PORTEE; k++) b.pipe(zero, R, (i, j) => (floor(j * 1.01) % 2 ? ROUGE : BLANC), CLOTH, COTES)
    b.mesh(g, t.ctx.game.celMat)
    maille = g.children[0]
    maille.frustumCulled = false
    geo = maille.geometry
    geo.attributes.position.array.fill(0)
    t.ctx.root.add(g)
  }
  // Draws one span: four sides around thirteen knots.
  const u = V(), v = V(), d = V()
  function dessine(s) {
    const P = geo.attributes.position, N = geo.attributes.normal, base = s.i * NOEUDS * COTES, unit = N.normalized ? (N.array instanceof Int8Array ? 127 : N.array instanceof Int16Array ? 32767 : 1) : 1
    for (let j = 0; j < NOEUDS; j++) {
      const a = s.p[max(0, j - 1)], c = s.p[min(NOEUDS - 1, j + 1)], p = s.p[j]
      // A broken span has a gap: the two ends do not know each other.
      const q = s.coupe && j === s.coupe - 1 ? p : c, o = s.coupe && j === s.coupe ? p : a
      d.set(q.x - o.x, q.y - o.y, q.z - o.z)
      if (d.lengthSq() < 1e-9) d.set(0, 0, 1)
      d.normalize()
      u.set(-d.z, 0, d.x)
      if (u.lengthSq() < 1e-4) u.set(1, 0, 0)
      u.normalize()
      v.copy(d).cross(u)
      // Both ends run out to a point, so the hole between them has no width.
      const gros = s.coupe && (j === s.coupe || j === s.coupe - 1) ? 0 : R
      for (let i = 0; i < COTES; i++) {
        const w = (i * TAU) / COTES + j * 0.7, x = cos(w) * u.x + sin(w) * v.x, y = sin(w) * v.y, z = cos(w) * u.z + sin(w) * v.z, k = base + j * COTES + i
        P.setXYZ(k, p.x + gros * x, p.y + gros * y, p.z + gros * z)
        N.array[k * N.itemSize] = x * unit, N.array[k * N.itemSize + 1] = y * unit, N.array[k * N.itemSize + 2] = z * unit
      }
    }
    sale = true
  }
  function efface(s) { if (geo) for (let k = 0; k < NOEUDS * COTES; k++) geo.attributes.position.setXYZ(s.i * NOEUDS * COTES + k, 0, 0, 0); sale = true }
  function brin(a, b, { mou = 0.004, etiquettes = 1 } = {}) {
    if (!libres.length) (brins.find((s) => s.etat !== 'tendue') ?? brins[0]).ote()
    const i = libres.pop(), A = { ...lit(a) }, B = { ...lit(b) }
    const s = {
      i, a, b, mou, etat: 'tendue', coupe: 0, repos: 0, long: hypot(A.x - B.x, A.y - B.y, A.z - B.z), p: array(NOEUDS, (j) => { const k = j / (NOEUDS - 1), x = mix(A.x, B.x, k), y = mix(A.y, B.y, k), z = mix(A.z, B.z, k); return { x, y, z, ox: x, oy: y, oz: z } }), notes: [],
      get milieu() { return s.p[(NOEUDS - 1) / 2] },
      // Somebody leans on it, or plucks it.
      frappe(k = 1, u = 0.5) { const n = s.p[clamp(Math.round(u * (NOEUDS - 1)), 1, NOEUDS - 2)]; n.oy -= 0.05 * k, n.ox += 0.03 * k * (wave(n.x) - 0.5); s.repos = 0; k && t.son.corde?.(230 + 40 * wave(n.z), 0, 0.5 * Math.abs(k)) },
      // Read, stepped back from, and useless from now on.
      tombe() { if (s.etat !== 'tendue') return; s.etat = 'tombe', (s.a = s.b = null), (s.mou = 0.12), (s.repos = 0) },
      // It gives way in the middle and both ends run back to whoever held them.
      casse(u = 0.5) {
        if (s.coupe) return
        s.coupe = clamp(Math.round(u * (NOEUDS - 1)), 2, NOEUDS - 2)
        s.etat = 'casse'
        s.repos = 0
        s.mou = 0.1
        const c = s.p[s.coupe]
        for (const [j, n] of s.p.entries()) { const e = exp(-Math.abs(j - s.coupe) / 3), sens = j < s.coupe ? 1 : -1, w = s.p[clamp(j - sens, 0, NOEUDS - 1)]; n.ox -= (w.x - n.x) * 0.5 * e, n.oz -= (w.z - n.z) * 0.5 * e, n.oy -= 0.07 * e }
        t.dust?.copeaux?.(c.x, c.y, c.z, { n: 7, force: 1.6, colour: [0.86, 0.5, 0.42], size: 0.04 })
        t.son.corde?.(148, 0, 1)
      },
      ote() { if (!brins.includes(s)) return; brins.splice(brins.indexOf(s), 1), libres.push(i), efface(s); for (const n of s.notes) pris[n] = null },
    }
    for (let k = 0; k < etiquettes; k++) { const n = pris.indexOf(null); if (n < 0) break; pris[n] = { s, u: (k + 1) / (etiquettes + 1), balance: wave(n * 3) }, s.notes.push(n) }
    brins.push(s)
    return s
  }
  function pas(s, dt) {
    const p = s.p, A = s.a && lit(s.a), B = s.b && lit(s.b), n = NOEUDS - 1
    if (s.repos > 2 && !A && !B && !t.b.eau) return
    if (A && B) s.long = hypot(A.x - B.x, A.y - B.y, A.z - B.z)
    let bouge = 0
    const seg = (s.long * (1 + s.mou)) / n, e = t.b.eau
    for (let j = 0; j <= n; j++) {
      const q = p[j], f = exp(-dt * (s.etat === 'tendue' ? 3.2 : 1.6)), vx = (q.x - q.ox) * f, vy = (q.y - q.oy) * f, vz = (q.z - q.oz) * f
      q.ox = q.x, q.oy = q.y, q.oz = q.z
      q.x += vx, q.y += vy - 9.8 * dt * dt, q.z += vz
      bouge = max(bouge, Math.abs(vx) + Math.abs(vy) + Math.abs(vz))
    }
    for (let k = 0; k < (s.etat === 'tendue' ? 9 : 5); k++) {
      if (A) Object.assign(p[0], { x: A.x, y: A.y, z: A.z })
      if (B) Object.assign(p[n], { x: B.x, y: B.y, z: B.z })
      for (let j = 0; j < n; j++) {
        if (s.coupe && j === s.coupe - 1) continue
        const a = p[j], b = p[j + 1], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = hypot(dx, dy, dz) || 1e-6
        if (l < seg) continue
        const wa = A && j === 0 ? 0 : B && j + 1 === n ? 1 : 0.5, g = (l - seg) / l
        a.x += dx * g * wa, a.y += dy * g * wa, a.z += dz * g * wa
        b.x -= dx * g * (1 - wa), b.y -= dy * g * (1 - wa), b.z -= dz * g * (1 - wa)
      }
    }
    if (s.etat !== 'tendue') for (const q of p) {
      const y = surface(q.x, q.z, q.y)
      if (q.y > y) continue
      q.y = q.oy = y
      // On the ground it stays; on the water it goes where the water goes.
      const c = e && e.surface(q.x, q.z) > t.sol(q.x, q.z) ? e.courant?.(q.x, q.z) : null
      q.ox = c ? mix(q.ox, q.x - c.x * dt, 0.2) : q.x, q.oz = c ? mix(q.oz, q.z - c.z * dt, 0.2) : q.z
    }
    s.repos = bouge < 0.0006 ? s.repos + dt : 0
  }
  const me = {
    brins, brin,
    // The span that the hero pulls behind him: `main()` is his hip.
    court: null,
    part(depuis, main) { me.court?.ote(); me.court = brin(depuis, main, { mou: 0.002, etiquettes: 0 }); return me.court },
    // It caught on somebody: that span is done, the next one starts from there.
    // `ou` says where the labels hang, from 0, the old end, to 1.
    noue(point, main, { ou = [0.5, 0.93] } = {}) {
      const s = me.court
      if (!s) return null
      s.b = point
      s.repos = 0
      for (const u of ou) { const n = pris.indexOf(null); if (n < 0) break; pris[n] = { s, u, balance: wave(n * 3) }, s.notes.push(n) }
      s.frappe(0.8)
      me.court = null
      if (main) me.part(point, main)
      return s
    },
    // Which span a walk from A to B runs into; the one the hero pulls does not count.
    coupe(x0, z0, x1, z1) {
      for (const s of brins) {
        if (s === me.court || s.etat !== 'tendue') continue
        const a = s.p[0], b = s.p[NOEUDS - 1], rx = x1 - x0, rz = z1 - z0, sx = b.x - a.x, sz = b.z - a.z, k = rx * sz - rz * sx
        if (Math.abs(k) < 1e-6) continue
        const u = ((a.x - x0) * sz - (a.z - z0) * sx) / k, w = ((a.x - x0) * rz - (a.z - z0) * rx) / k
        if (u >= 0 && u <= 1 && w >= 0 && w <= 1) return { s, u: w, x: x0 + rx * u, z: z0 + rz * u }
      }
      return null
    },
    // Where the first label with this word hangs, for a camera: 0 is « Fragile ».
    lire(mot = 0) {
      const l = pris.find((q, n) => q && n % 4 === mot && q.s.etat === 'tendue')
      if (!l) return null
      const f = l.u * (NOEUDS - 1), j = min(NOEUDS - 2, floor(f)), a = l.s.p[j], b = l.s.p[j + 1], k = f - j
      return { s: l.s, u: l.u, x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k), yaw: Math.atan2(-(b.z - a.z), b.x - a.x) }
    },
    // Somebody walks under and lifts them over his head.
    souleve(p, haut = 1.95, large = 0.9) {
      for (const s of brins) if (s.etat === 'tendue' && s !== me.court) for (const n of s.p) {
        const k = 1 - hypot(n.x - p.x, n.z - p.z) / large
        if (k > 0) n.y = max(n.y, p.y + mix(1.1, haut, min(1, k * 1.8))), n.oy = n.y, (s.repos = 0)
      }
    },
    // Metres still tied between people.
    get longueur() { return brins.reduce((n, s) => n + (s.etat === 'tendue' && s !== me.court ? s.long : 0), 0) },
    update(dt, time) {
      reste = min(0.05, reste + dt)
      while (reste >= 1 / 90) { reste -= 1 / 60; for (const s of brins) pas(s, 1 / 60) }
      if (!geo) return
      for (const s of brins) if (s.repos < 2.1 || t.b.eau) dessine(s)
      pris.forEach((l, n) => {
        const c = marques[n % 4], i = floor(n / 4)
        if (!l) return c.montre(i)
        const f = l.u * (NOEUDS - 1), j = min(NOEUDS - 2, floor(f)), a = l.s.p[j], b = l.s.p[j + 1], k = f - j, bas = l.s.etat === 'tendue' ? 0 : 1, x = mix(a.x, b.x, k), y = mix(a.y, b.y, k), z = mix(a.z, b.z, k), yaw = Math.atan2(-(b.z - a.z), b.x - a.x)
        l.couche = mix(l.couche ?? 0, bas && y - surface(x, z, y) < 0.18 ? 1 : 0, 1 - exp(-dt * 6))
        c.place(i, x, y + 0.012 * l.couche, z, yaw, -1.5 * l.couche + 0.16 * (1 - l.couche) * sin(time * 1.7 + n), 0.09 * (1 - l.couche) * sin(time * 2.3 + n * 2), 1)
      })
      for (const c of marques) c.fin()
      if (sale) geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true, (sale = false)
    },
    clear() { maille?.parent?.removeFromParent(), geo?.dispose(); for (const c of marques) c.clear() },
    retire() { t.props.delete(me), me.clear() },
  }
  t.props.add(me)
  return me
}

// ---- Socks everywhere
// They fly out of a parcel, lie on the leaves, and later go round with the water.
export function chaussettes(t, n = 60) {
  const c = copies(t, chaussette, n), vues = array(n, () => null)
  let suivante = 0
  const me = {
    vues,
    pose(x, z, yaw = 0, y = null) { const i = suivante++ % n; vues[i] = flotte(t, { x, z, y: y ?? t.sol(x, z), yaw, phase: i * 1.3, vol: null }, { poids: 0.12, tour: 0.4 * (wave(i) - 0.5) }); return vues[i] },
    // `k` pairs out of a parcel that burst.
    jette(x, y, z, k = 3, force = 1) { for (let i = 0; i < k * 2; i++) { const s = me.pose(x, z, wave(i * 5) * TAU, y), a = wave(i * 3 + x) * TAU; s.vol = { x: cos(a) * (1 + 1.6 * wave(i)) * force, y: (2.6 + 2 * wave(i * 7)) * force, z: sin(a) * (1 + 1.6 * wave(i * 2)) * force, r: 0 } } },
    update(dt) {
      let vivant = false
      vues.forEach((s, i) => {
        if (!s) return
        if (s.vol) {
          const w = s.vol
          w.y -= 9.8 * dt
          s.x += w.x * dt, s.y += w.y * dt, s.z += w.z * dt, (w.r += dt * 9)
          const bas = max(t.sol(s.x, s.z), t.b.eau?.surface(s.x, s.z) ?? -1e3)
          if (w.y < 0 && s.y < bas) s.y = bas, (s.vol = null)
          vivant = true
          return c.place(i, s.x, s.y, s.z, s.yaw, w.r, w.r * 0.6, 1.1)
        }
        if (!t.b.eau && s.pose) return
        s.va(dt)
        s.pose = true
        vivant = true
        c.place(i, s.x, s.y + 0.004, s.z, s.yaw, s.tangage, s.roulis, 1.1)
      })
      if (vivant) c.fin()
    },
    clear: () => c.clear(),
  }
  t.props.add(me)
  return me
}
