import { sin, cos, abs, mix, step, bell, PI, TAU, array, blend } from './moule.js'
import { cord } from './corps.js'
import { CLOTH, LEATHER, METAL } from './matiere.js'

// A short shaped yoke, joined over the shoulder. It follows the armhole and
// the two shoulder blades, including when a hand is raised in conversation.
export function yoke(m, B, side, { cloth, edge, binding, fall = 116, width = 0.8, motif = 'diamond', back = true, leather = false }) {
  const N = m.many(13, 6), bone = B.torsoBone
  const sideAt = (u, t) => 0.34 + 0.28 * t + u * width
  const point = (u, t, extra = 0) => {
    const sweep = 0.7 * u + 0.3 * sin(u * PI)
    const length = fall * (1 - 0.41 * sweep) + 14 * sin(u * PI)
    const y = 1428 - 21 * u - abs(t) * length
    const a = sideAt(u, abs(t)) + 0.16 * (1 - abs(t))
    return B.at(side * (t > 0 ? a : PI - a), y, 19 + 6 * sin(PI * u) + 3 * bell((abs(t) - 0.84) / 0.13) + extra)
  }
  for (const dir of back ? [-1, 1] : [1]) {
    const rows = [0, 0.18, 0.43, 0.68, 0.77, 0.78, 0.83, 0.84, 0.94, 0.95, 1]
    m.grid(rows.length, N, (i, j) => {
      const t = rows[j], u = i / (N - 1), trim = i === 0 || i === N - 1 || j >= 9
      const p = point(u, dir * (t || 0.0001), trim ? 1 : 0)
      const line = j === 5 || j === 6
      return { p, bone: bone(p), kind: leather ? LEATHER : CLOTH, c: trim ? binding : line ? edge : cloth, shade: 0.71 + 0.29 * sin(PI * (0.18 + 0.71 * t)) }
    }, { flip: dir * side < 0 })
    if (!m.single) {
      const line = array(13, i => point(i / 12, dir * 0.965, 2.7))
      cord(m, line, 2.6, { n: 17, sides: 5, c: edge, bone })
    }
    // A stitched device, laid on the same curved grid as the yoke.
    if (!motif) continue
    const cuts = {
      diamond: [[0, 0, 1, 1]],
      wing: [[-0.21, 0, 0.56, 1], [0.07, 0.12, 0.5, 0.74], [0.33, 0.25, 0.39, 0.54]],
      wall: [[-0.3, 0, 0.45, 0.7], [0, -0.21, 0.48, 1], [0.3, 0, 0.45, 0.7]],
      leaf: [[-0.23, -0.14, 0.52, 0.8], [0, 0.15, 0.42, 0.77], [0.19, -0.28, 0.52, 1]],
    }
    for (const [x, y, w, h] of cuts[motif]) {
      m.grid(3, 3, (i, j) => {
        const f = j - 1
        const u = 0.47 + x * 0.7 + 0.18 * w * (i - 1) * (1 - 0.91 * abs(f)) + (motif === 'wing' ? -0.087 * f : motif === 'leaf' ? x * f * 0.41 : 0)
        const p = point(u, dir * (0.495 + 0.23 * (h * f + y)), 3.2 + (i === 1 ? 2 : 0))
        return { p, c: i === 0 ? blend(edge, binding, 0.35) : edge, kind: CLOTH, bone: bone(p) }
      }, { flip: dir * side < 0 })
    }
  }
  if (back) {
    const steps = m.many(9, 4)
    m.grid(steps, N, (i, j) => {
      const u = i / (N - 1), t = j / (steps - 1), a = point(u, -0.0001), b = point(u, 0.0001)
      const p = [mix(a[0], b[0], t), a[1] + (30 - 17 * u) * sin(PI * t), mix(a[2], b[2], t)]
      return { p, kind: leather ? LEATHER : CLOTH, c: i === 0 || i === N - 1 ? binding : cloth, bone: bone(p) }
    }, { flip: side < 0 })
  }
}

// Raised centres and an inset enamel ring. These fasteners follow the garment,
// unlike round hair beads, which follow the head.
export function clasp(m, B, centre, radius, rim, enamel, bone = B.torsoBone) {
  const n = m.many(20, 8), profile = [[0.05, 0.4], [0.33, 0.37], [0.38, 0.23], [0.73, 0.21], [0.8, 0.32], [1, 0.18], [0.98, -0.27]]
  m.grid(profile.length, n, (i, j) => {
    const a = TAU * i / n, [r, z] = profile[j]
    const p = [centre[0] + r * cos(a) * radius, centre[1] + r * sin(a) * radius, centre[2] + z * radius]
    return { p, c: j === 2 || j === 3 ? enamel : rim, kind: j === 2 || j === 3 ? LEATHER : METAL, bone: bone(p) }
  }, { loop: true })
}

export function sashKnot(m, B, a, height, out, tie, rim) {
  // Two folded tails lap over the belt. The knot stays with the hips.
  const at = (da, y, lift) => B.at(a + da, height + y, out + lift)
  for (const side of [-1, 1]) {
    const length = side < 0 ? 48 : 68
    m.grid(7, 5, (i, j) => {
      const t = j / 6, x = i / 2 - 1, narrow = step(0, 0.3, t)
      const p = at(side * t * (0.23 + 0.17 * sin(t * PI)) + x * (0.08 + 0.033 * narrow), -length * t + x * 6 * side, 5 + 6 * sin(PI * t) + 3 * (1 - x * x))
      return { p, bone: B.torsoBone(p), kind: CLOTH, c: j === 5 || i === 0 ? rim : tie }
    })
  }
  clasp(m, B, at(0, -1, 12), 15, rim, tie)
}
