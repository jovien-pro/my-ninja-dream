// How people get round what a trial has put down. Boxes as in s.walls():
// { x, z, w, d, a }, half sizes, a an angle.
const near = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
const local = (o, p) => {
  const dx = p.x - o.x, dz = p.z - o.z, c = Math.cos(o.a ?? 0), k = Math.sin(o.a ?? 0)
  return [dx * c - dz * k, dx * k + dz * c]
}
const world = (o, x, z) => {
  const c = Math.cos(o.a ?? 0), k = Math.sin(o.a ?? 0)
  return { x: o.x + x * c + z * k, z: o.z - x * k + z * c }
}
// How far p is from the sides of a box, less than nothing inside.
export const outside = (o, p) => {
  const [x, z] = local(o, p)
  return Math.max(Math.abs(x) - o.w, Math.abs(z) - o.d)
}
// The game stops somebody dead who walks at a slant into a wall that is itself at a slant.
// The step that is missing to slide along the box: (dx, dz) what was wanted, (mx, mz) what
// was done. Null when p, m wide, is not held by this box.
export function slip(o, p, dx, dz, mx, mz, m) {
  const [x, z] = local(o, p), a = Math.abs(x) - o.w, b = Math.abs(z) - o.d
  if (Math.max(a, b) > m + 0.06 || Math.max(a, b) < m - 0.06) return null
  const c = Math.cos(o.a ?? 0), k = Math.sin(o.a ?? 0), turn = (u, v) => [u * c - v * k, u * k + v * c]
  const want = turn(dx, dz), got = turn(mx, mz), side = a > b ? 0 : 1, along = 1 - side
  // Only against the wall, and only what the wall has eaten of the way along it.
  if (want[side] * Math.sign(side ? z : x) >= 0 || Math.abs(want[along]) < 0.25 * Math.hypot(...want)) return null
  const rest = want[along] - got[along]
  if (rest * want[along] <= 0) return null
  const at = [x, z]
  at[along] += rest
  // A hair away from the wall, or the next step is refused again.
  at[side] = Math.sign(at[side]) * Math.max(Math.abs(at[side]), (side ? o.d : o.w) + m + 0.004)
  return world(o, ...at)
}
// The nearest place where a person m wide is no longer in the box.
export function pushed(o, p, m) {
  const [x, z] = local(o, p), dx = o.w + m - Math.abs(x), dz = o.d + m - Math.abs(z)
  if (dx <= 0 || dz <= 0) return null
  return dx < dz ? world(o, (x < 0 ? -1 : 1) * (o.w + m + 0.001), z) : world(o, x, (z < 0 ? -1 : 1) * (o.d + m + 0.001))
}
function cuts(o, p, q, m) {
  const a = local(o, p), b = local(o, q), size = [o.w + m, o.d + m]
  let from = 0, to = 1
  for (const i of [0, 1]) {
    const d = b[i] - a[i]
    if (Math.abs(d) < 1e-6) {
      if (Math.abs(a[i]) >= size[i]) return false
      continue
    }
    const [t0, t1] = [(-size[i] - a[i]) / d, (size[i] - a[i]) / d].sort((x, y) => x - y)
    from = Math.max(from, t0)
    to = Math.min(to, t1)
    if (from >= to) return false
  }
  return true
}
// Straight out of every margin, or null when there is no such place close by.
function free(p, boxes, m) {
  const q = { x: p.x, z: p.z }
  for (let n = 0; n < 5; n++) {
    if (boxes.every((o) => outside(o, q) >= m - 1e-4)) return q
    for (const o of boxes) Object.assign(q, pushed(o, q, m))
  }
  return boxes.every((o) => outside(o, q) >= m - 1e-4) ? q : null
}
// blocks: [box, margin]. The shortest way from corner to corner, or null.
function search(from, to, blocks) {
  const open = (p, q) => blocks.every(([o, k]) => !cuts(o, p, q, k))
  if (open(from, to)) return [to]
  const nodes = [from, to]
  for (const [o, k] of blocks) for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const p = world(o, x * (o.w + k + 0.03), z * (o.d + k + 0.03))
    if (blocks.every(([other, l]) => outside(other, p) >= l)) nodes.push(p)
  }
  const cost = nodes.map((_, i) => (i ? Infinity : 0)), back = [], done = new Set()
  for (;;) {
    let i = -1
    cost.forEach((c, j) => { if (!done.has(j) && c < Infinity && (i < 0 || c + near(nodes[j], to) < cost[i] + near(nodes[i], to))) i = j })
    if (i < 0) return null
    if (i === 1) break
    done.add(i)
    nodes.forEach((q, j) => {
      const c = cost[i] + near(nodes[i], q)
      if (!done.has(j) && c < cost[j] && open(nodes[i], q)) { cost[j] = c; back[j] = i }
    })
  }
  const path = []
  for (let i = 1; i; i = back[i]) path.unshift(nodes[i])
  return path
}
// The points to walk through, the last one being `to`. m: half the width of the
// walker. Whoever starts or stops against a box first steps straight away from it.
export function route(from, to, boxes, m = 0.3) {
  const all = [...boxes], a = free(from, all, m), b = free(to, all, m), way = a && b && search(a, b, all.map((o) => [o, m]))
  if (way) return [...(near(a, from) > 0.02 ? [a] : []), ...way.slice(0, -1), ...(near(b, to) > 0.02 ? [b] : []), { x: to.x, z: to.z }]
  // Too narrow for that: brush against the boxes at both ends, or else straight on.
  const tight = []
  for (const o of all) {
    const edge = Math.min(outside(o, from), outside(o, to)) - 0.02
    if (edge > -0.02) tight.push([o, Math.max(0, Math.min(m, edge))])
  }
  return search(from, to, tight) ?? [to]
}
// What somebody would bump into: the part of a prop between knee and chin, seen
// from above and in its own frame. null for what is stepped over.
export function girth(g, slim = 0.05, low = 0.22, high = 1.5) {
  const box = [Infinity, -Infinity, Infinity, -Infinity]
  let top = low
  for (const o of g.children) {
    const p = o.isMesh && o.geometry.attributes.position
    if (!p) continue
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i)
      if (y < low || y > high) continue
      const x = p.getX(i), z = p.getZ(i)
      if (y > top) top = y
      if (x < box[0]) box[0] = x
      if (x > box[1]) box[1] = x
      if (z < box[2]) box[2] = z
      if (z > box[3]) box[3] = z
    }
  }
  if (box[0] > box[1]) return null
  return { x: (box[0] + box[1]) / 2, z: (box[2] + box[3]) / 2, w: Math.max(0.05, (box[1] - box[0]) / 2 - slim), d: Math.max(0.05, (box[3] - box[2]) / 2 - slim), h: top }
}
// The same in the street, wherever the prop stands now.
export function boxOf(g, { x, z, w, d, h, turn = 0 }) {
  const e = g.matrixWorld.elements, a = Math.atan2(e[8], e[0])
  return { ...world({ x: e[12], z: e[14], a }, x, z), w, d, h, a: a + turn }
}
