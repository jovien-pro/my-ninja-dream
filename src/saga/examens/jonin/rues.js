import { C, Y, murs } from './lieu.js'

// The way through the low quarter, for whoever runs without thinking about it.
// Corners one can see from one another, and the shortest road between them.
const coins = [[-17, 43], [-8, 43], [0, 43], [8, 43], [17, 43], [0, 34], [-17, 34], [17, 34], [-17, 26.4], [-9, 26.6], [0, 26.4], [9, 27], [17, 26], [4.6, 22.8], [4.4, 17.4], [16.6, 20.6], [17.2, 14], [9, 21], [9, 14.9], [-17, 17], [-17, 9.4], [-9, 9], [0, 9.6], [0, 17], [9, 9.6], [17, 9.4]]
const { hypot, abs, sin, cos, min, max } = Math
let boites = null
const durs = () => (boites ??= murs().filter((m) => m.h > Y + 0.5 && m.w < 40).map((m) => ({ x: m.x - C.x, z: m.z - C.z, w: m.w, d: m.d, a: m.a || 0 })))

// Is there a wall between two points of the set, for somebody `r` wide?
export function voit(a, b, r = 0.36) {
  for (const m of durs()) {
    const c = cos(m.a), s = sin(m.a), f = (p) => { const x = p.x - m.x, z = p.z - m.z; return [x * c - z * s, x * s + z * c] }, [ax, az] = f(a), [bx, bz] = f(b), dx = bx - ax, dz = bz - az
    let t0 = 0, t1 = 1, dehors = false
    for (const [p, d, l] of [[ax, dx, m.w + r], [az, dz, m.d + r]]) {
      if (abs(d) < 1e-6) { if (abs(p) > l) dehors = true; continue }
      const u = (-l - p) / d, v = (l - p) / d
      t0 = max(t0, min(u, v))
      t1 = min(t1, max(u, v))
    }
    if (!dehors && t0 < t1) return false
  }
  return true
}
// The corners themselves, a hand's width off the wall. A runner who grazes one is
// always just beside the next point, so nobody turns back and forth in a doorway.
let carte = null
function reseau() {
  if (carte) return carte
  const p = coins.map(([x, z]) => ({ x, z }))
  for (const m of durs()) {
    if (m.z < 3 || m.z > 48) continue
    const c = cos(m.a), s = sin(m.a)
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = i * (m.w + 0.47), z = j * (m.d + 0.47); p.push({ x: m.x + x * c + z * s, z: m.z - x * s + z * c }) }
  }
  // A point inside another wall, or outside the quarter, is no use to anybody.
  const bons = p.filter((q, i) => abs(q.x) < 21.5 && q.z > 1.5 && q.z < 48 && !durs().some((m) => { const c = cos(m.a), s = sin(m.a), x = q.x - m.x, z = q.z - m.z; return abs(x * c - z * s) < m.w + 0.4 && abs(x * s + z * c) < m.d + 0.4 }) && !p.slice(0, i).some((o) => hypot(o.x - q.x, o.z - q.z) < 0.25))
  const n = bons.length, d = Array.from({ length: n }, () => new Float32Array(n).fill(1e9)), suite = Array.from({ length: n }, () => new Int16Array(n))
  for (let i = 0; i < n; i++) { d[i][i] = 0; suite[i][i] = i; for (let j = 0; j < i; j++) { const l = hypot(bons[i].x - bons[j].x, bons[i].z - bons[j].z); suite[i][j] = j; suite[j][i] = i; if (l < 22 && voit(bons[i], bons[j])) d[i][j] = d[j][i] = l } }
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const u = d[i][k]; if (u > 1e8) continue; for (let j = 0; j < n; j++) if (u + d[k][j] < d[i][j]) { d[i][j] = u + d[k][j]; suite[i][j] = suite[i][k] } }
  return (carte = { p: bons, d, suite })
}
// The next point to run to, from a to b. Metres of the set. `long`: the whole road.
export function route(a, b) {
  const l = hypot(a.x - b.x, a.z - b.z)
  if (l < 0.6 || voit(a, b)) return { ...b, long: l, direct: true }
  const { p, d, suite } = reseau()
  // Only the corners around: one never needs to look at the whole town.
  const pres = (q) => { const t = p.map((o, i) => [hypot(o.x - q.x, o.z - q.z), i]).filter(([u]) => u < 22).sort((x, y) => x[0] - y[0]), v = []; for (const [u, i] of t) { if (voit(q, p[i], 0.3)) v.push([u, i]); if (v.length > 13) break } return v.length ? v : t.slice(0, 1) }
  const A = pres(a), B = pres(b)
  let mieux = null
  for (const [u, i] of A) for (const [v, j] of B) { const t = u + v + d[i][j]; if (!mieux || t < mieux.t) mieux = { t, i, j, u } }
  if (!mieux || mieux.t > 1e8) return { ...b, long: l, direct: true }
  const { i, j, u } = mieux
  if (i === j && u < 0.3) return { ...b, long: l, direct: true }
  const k = suite[i][j]
  if (i !== j && (u < 0.3 || voit(a, p[k], 0.3))) return { x: p[k].x, z: p[k].z, long: mieux.t, direct: false }
  return { x: p[i].x, z: p[i].z, long: mieux.t, direct: false }
}
export const noeuds = coins

// A dry way from a to b, for the automatic player and for whoever is asked where to
// go: small squares, eight ways out of each. `sec(p)`: metres from the water.
export function sente(a, b, sec, { marge = 0.42, pas = 0.3, zone = [-20, 20, -34, 46], bois = 0.3, saute = null } = {}) {
  const [x0, x1, z0, z1] = zone, w = Math.ceil((x1 - x0) / pas), h = Math.ceil((z1 - z0) / pas), at = (i) => ({ x: x0 + ((i % w) + 0.5) * pas, z: z0 + (Math.floor(i / w) + 0.5) * pas }), id = (p) => Math.floor((p.z - z0) / pas) * w + Math.floor((p.x - x0) / pas)
  const g = new Float32Array(w * h).fill(1e9), par = new Int32Array(w * h).fill(-1), tas = [[0, id(a)]], fin = id(b)
  const murs = durs().filter((m) => m.x > x0 - 12 && m.x < x1 + 12 && m.z > z0 - 12 && m.z < z1 + 12 && !saute?.(m)), mur = (p) => murs.some((m) => { const c = cos(m.a), s = sin(m.a), x = p.x - m.x, z = p.z - m.z; return abs(x * c - z * s) < m.w + bois && abs(x * s + z * c) < m.d + bois })
  g[tas[0][1]] = 0
  while (tas.length) {
    let k = 0
    for (let i = 1; i < tas.length; i++) if (tas[i][0] < tas[k][0]) k = i
    const [, i] = tas.splice(k, 1)[0]
    if (i === fin) break
    const cx = i % w, cz = Math.floor(i / w)
    for (let dx = -1; dx < 2; dx++) for (let dz = -1; dz < 2; dz++) {
      const X = cx + dx, Z = cz + dz
      if ((!dx && !dz) || X < 0 || Z < 0 || X >= w || Z >= h) continue
      const j = Z * w + X, p = at(j), e = sec(p)
      if (e < marge || (j !== fin && mur(p))) continue
      const c = g[i] + pas * hypot(dx, dz) * (1 + 0.5 * max(0, 0.9 - e))
      if (c < g[j] - 1e-4) { g[j] = c; par[j] = i; const q = at(fin); tas.push([c + hypot(p.x - q.x, p.z - q.z), j]) }
    }
  }
  if (par[fin] < 0) return null
  const l = []
  for (let i = fin; i >= 0; i = par[i]) l.push(at(i))
  return l.reverse()
}
