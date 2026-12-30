import { bridges, deck } from '../../village.js'

// The bridges of the village have a post every two metres, with a bronze bulb at the
// height of a face. Nobody can walk through the rail, so nothing in the physics says
// that they are there for a lens, and one of them can fill half of the picture.
const side = 4.68, stride = 2, count = 4, top = 1.64, hand = 1.04

// Posts close to a place, each with the height it hides up to.
export function posts(at, far = 9) {
  const list = []
  if (Math.abs(at.z - 24) > 9 + far) return list
  for (const x of bridges) {
    if (Math.abs(at.x - x) > side + far) continue
    for (const s of [-1, 1]) for (let i = -count; i <= count; i++) {
      const z = 24 + i * stride
      if (Math.hypot(x + s * side - at.x, z - at.z) < far) list.push({ x: x + s * side, z, y: deck(z - 24) + top })
    }
  }
  return list
}
// What they cost to a picture taken from `lens`: against the glass, a post is worse
// than a wall. In front of one of the two, it still cuts them in half.
export function barred(list, lens, people) {
  let cost = 0
  // The rail itself, seen from outside: it hides everybody from the feet up to where
  // the look that skims it arrives. The feet may go, the belt may not.
  for (const x of new Set(list.map((post) => post.x))) for (const p of people) {
    const t = (x - lens.x) / (p.x - lens.x || 1e-6)
    if (!(t > 0.02 && t < 0.98)) continue
    const z = lens.z + (p.z - lens.z) * t - 24
    if (Math.abs(z) > stride * count + 0.3) continue
    const hidden = lens.y + (deck(z) + hand - lens.y) / t - p.y
    cost += 1.7 * Math.min(1, Math.max(0, hidden / 1.7 - 0.2))
  }
  for (const post of list) {
    const near = Math.hypot(post.x - lens.x, post.z - lens.z)
    if (near < 1.7 && lens.y < post.y + 0.9) cost += 1.5 * (1 - near / 1.7)
    for (const p of people) {
      const x = p.x - lens.x, z = p.z - lens.z, l = Math.hypot(x, z) || 1
      const t = ((post.x - lens.x) * x + (post.z - lens.z) * z) / l
      if (t < 0.15 || t > l - 0.3) continue
      const off = Math.abs((post.x - lens.x) * z - (post.z - lens.z) * x) / l
      // The look goes down from the lens to the belt: a high lens passes over.
      if (off < 0.44 && lens.y + ((p.y + 0.9 - lens.y) * t) / l < post.y) cost += 0.5 + 0.7 * (1 - t / l)
    }
  }
  return cost
}
