import { POIRIER, degage } from './terre.js'

// Where to look from, in the middle of two hundred people.
const { abs, hypot, sin, cos } = Math
// How deep somebody stands on the line from A to B, and how far beside it.
const sur = (A, B, p) => { const x = B.x - A.x, z = B.z - A.z, l = hypot(x, z) || 1; return { a: ((p.x - A.x) * x + (p.z - A.z) * z) / l, w: ((p.x - A.x) * z - (p.z - A.z) * x) / l, l, x: x / l, z: z / l } }
// At a cut, nobody is standing on the camera nor between it and a face.
export function ecarte(t, A, B, r, sauf = []) {
  for (const f of t.b.tous) {
    if (f.shown === false || sauf.includes(f)) continue
    const q = sur(A, B, f.p)
    if (q.a < -r || q.a > q.l + 0.35 * r || abs(q.w) > r) continue
    const k = (r + 0.25 * t.hasard()) * (q.w < 0 ? -1 : 1) - q.w
    pousse(t, f, q.z * k, -q.x * k)
  }
}
// Somebody is put a little further, and does not walk back into the picture.
function pousse(t, f, x, z) {
  if (f.but && hypot(f.but.x - f.p.x, f.but.z - f.p.z) < 1.2) f.but = { ...f.but, x: f.but.x + x, z: f.but.z + z }
  f.p.x += x, f.p.z += z
  t.b.pose(f), (f.p.y = f.gy)
}
// Room around somebody: two people who talk are not talking in a queue.
export function vide(t, p, r, sauf = []) {
  for (const f of t.b.tous) {
    if (f.shown === false || sauf.includes(f)) continue
    const x = f.p.x - p.x, z = f.p.z - p.z, l = hypot(x, z) || 0.01
    if (l < r) pousse(t, f, (x / l) * (r - l + 0.2 * t.hasard()), (z / l) * (r - l + 0.2 * t.hasard()))
  }
}
// The best place around somebody who looks along `yaw`: no leaves in front, no
// trunk, and as few people as possible. `cotes`: angles from the way he faces.
// `gene`: who else must not stand in front of him, the hero for instance.
export function cadre(t, p, { yaw = p.yaw ?? 0, r = 2.3, h = 1.5, vise = 1.2, cotes = [0.62, -0.62, 0.86, -0.86, 1.12, -1.12], sauf = [], gene = [] } = {}) {
  const pied = t.sol(p.x, p.z), but = { x: p.x, y: pied + vise, z: p.z }
  let mieux = null, note = 1e9
  for (const [i, c] of cotes.entries()) for (const R of [r, r * 0.88, r * 1.14]) {
    const a = yaw + c, x = p.x - sin(a) * R, z = p.z - cos(a) * R, y = Math.max(pied + h, t.sol(x, z) + 0.5), q = sur({ x, z }, p, POIRIER)
    let n = 0.12 * i + 0.3 * abs(R - r)
    if (!degage(t, { x, y, z }, but)) n += 50
    if (q.a > -0.5 && q.a < q.l && abs(q.w) < 0.75) n += 50
    for (const f of t.b.tous) { if (f.shown === false || sauf.includes(f)) continue; const s = sur({ x, z }, p, f.p); if (s.a > -0.6 && s.a < s.l - 0.2 && abs(s.w) < 0.6) n += 1 }
    for (const g of gene) { const s = sur({ x, z }, p, g); if (s.a > -0.6 && s.a < s.l && abs(s.w) < 0.7) n += 8 }
    if (n < note) note = n, mieux = { x, y, z }
  }
  return { ...mieux, note, de: [mieux.x, mieux.y - t.sol(mieux.x, mieux.z), mieux.z], vers: [p.x, vise, p.z] }
}

// What a phase answers while a film is running. The last picture of a film stays
// one frame longer: without it the camera of the game would show up in between.
export const enchaine = () => { let v; return { hold: true, get view() { return v }, set view(n) { v = n ?? v } } }
