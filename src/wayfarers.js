import { hash, bend, nearRoads, nearest, sample } from './relief.js'
import { point, first, stride, edge } from './cityPlans.js'
import { province } from './provinces.js'
import { walkers } from './crowd.js'
const { min, max, cos, sin, atan2, round, hypot, floor, abs, PI } = Math
const TAU = 2 * PI
// Each circuit is fixed to a section of a real road, not to the camera.
// Subdivide sections that enter a town, the sea, or a protected landmark.
export function passages(x, z, out) {
  for (const e of nearRoads(x, z)) {
    const u = x - e.x,
      v = z - e.z
    const t = v * e.nx - u * e.nz
    if (abs(u * e.nx + v * e.nz) > 129 || t < -121 || t > e.length + 121 || e.length < 48) continue
    const n = max(1, round(e.length / 166)),
      delta = e.length / n
    for (let i = max(0, floor((t - 118) / delta)); i <= min(n - 1, floor((t + 118) / delta)); i++) {
      const id = e.x + '/' + e.z + '/' + e.dx + '/' + i
      function evaluate(l, r, suffix) {
        const center = (a) => ({
          x: e.x - e.nz * a + e.nx * bend(e, a),
          z: e.z + e.nx * a + e.nz * bend(e, a),
        })
        const mid = center((l + r) * 0.5)
        if (hypot(mid.x - x, mid.z - z) > (r - l) * 0.55 + 125) return
        let valid = 0,
          steps = 0
        for (let q = 0; q <= 8; q++) {
          const a = center(l + ((r - l) * q) / 8),
            s = sample(a.x, a.z)
          if (s.margin > 13 && !s.water && s.shore > 10) valid++
          steps++
        }
        if (valid !== steps) {
          if (valid && r - l > 72) {
            evaluate(l, (l + r) / 2, suffix + 'a')
            evaluate((l + r) / 2, r, suffix + 'b')
          }
          return
        }
        const seed = hash(mid.x + 17, mid.z - 59)
        out(id + suffix, mid, r - l - 9, center, l + 4.5, seed, false)
      }
      evaluate(i * delta, (i + 1) * delta, '')
    }
  }
}
// Real arc lengths vary with local curvature. Keep the centre line on the
// street all the way around every bend, including the wrap at the meridian.
function quarters(plan, x, z, out) {
  const px = x - plan.site.x,
    pz = z - plan.site.z
  const d = hypot(px, pz)
  if (d < 146 || edge(plan, px, pz) > 119) return
  const theta = atan2(px, pz / plan.aspect)
  const one = point(plan, 1, theta)
  const nearest = round((d / hypot(one.x, one.z) - first) / stride)
  for (let i = max(0, nearest - 2); i <= min(plan.count - 1, nearest + 2); i++) {
    const r = first + i * stride
    const segments = round((TAU * r) / 123)
    const a = round((theta * segments) / TAU)
    for (let q = a - 2; q <= a + 2; q++) {
      const k = (q + segments) % segments
      const angle = (k * TAU) / segments
      const m = point(plan, r, angle)
      if (hypot(m.x - px, m.z - pz) > 184 || edge(plan, m.x, m.z) > -8) continue
      const L = (TAU * r) / segments
      const center = (t) => {
        const pt = point(plan, r, angle + t / r)
        return { x: pt.x + plan.site.x, z: pt.z + plan.site.z }
      }
      const mid = center(0)
      const seed = hash(round(mid.x), round(mid.z))
      out(plan.site.id + '/' + i + '/' + k, mid, L - 11, center, 5.5 - L / 2, seed, true)
    }
  }
}
export function wayfarers(parent, mat, origin, land, describe) {
  const lanes = new Map()
  let prevX = Infinity,
    prevZ = Infinity,
    people = []
  function chart(x, z, plan, force) {
    if (!force && hypot(prevX - x, prevZ - z) < 14) return
    prevX = x
    prevZ = z
    const live = new Set()
    function add(id, mid, len, center, start, seed, town) {
      if (live.has(id)) return
      live.add(id)
      if (lanes.has(id)) return
      const site = town ? plan.site : nearest(mid.x, mid.z)
      const track = {
        len,
        seed,
        town,
        position(side, s) {
          const q = center(start + s)
          const b = center(start + s + 0.2)
          const yaw = atan2(b.x - q.x, b.z - q.z)
          return { x: q.x - origin.x + cos(yaw) * side, z: q.z - origin.z - sin(yaw) * side, yaw }
        },
        constrain() {},
      }
      const region = {
        pass: track,
        seed,
        colors: province(site?.id),
        height: (u, v) => land.height(u + origin.x, v + origin.z) - origin.y,
      }
      const troupe = walkers(parent, mat, region)
      describe(troupe, site, town ? null : mid)
      lanes.set(id, troupe)
    }
    if (!plan || edge(plan, x - plan.site.x, z - plan.site.z) > -128) passages(x, z, add)
    if (plan) quarters(plan, x, z, add)
    for (const [id, tick] of lanes)
      if (!live.has(id)) {
        tick.dispose()
        lanes.delete(id)
      }
    people = Array.from(lanes.values()).flatMap((tick) => tick.people)
  }
  return {
    chart,
    get people() {
      return people
    },
    life(t, p, speaker, voice) {
      for (const update of lanes.values()) update(t, p, speaker, voice)
    },
  }
}
