import { mix, clamp, step, bell, array, dice, thread, track, blend, sub, add, cross, dot, unit, sin, cos, abs, min, max, sqrt, hypot, atan2, PI, TAU } from './moule.js'
import { HAIR, METAL, LEATHER, CLOTH } from './matiere.js'

// Hair is combed, lock by lock, over the skull of the person it belongs to.
export function comb(m, H, tint) {
  const centre = [0, 112, -4], { base } = H
  // Point of the scalp at angle a (0 is the face) and height y, pushed outwards.
  const ring = (a, y, lift = 0) => {
    let lo = 0.12, hi = 0.999
    for (let i = 0; i < 18; i++) { const s = (lo + hi) / 2; base(a, s)[1] < y ? (lo = s) : (hi = s) }
    const p = base(a, lo), n = unit([p[0], (p[1] - centre[1]) * 0.7, p[2] - centre[2]])
    return add(p, n, lift)
  }
  // Point of the scalp seen from the centre in the direction d.
  const toward = (d, lift = 0) => {
    const a = atan2(d[0], d[2]), up = atan2(d[1], hypot(d[0], d[2]))
    let lo = 0.12, hi = 1
    for (let i = 0; i < 14; i++) { const s = (lo + hi) / 2, p = sub(base(a, s), centre); atan2(p[1], hypot(p[0], p[2])) < up ? (lo = s) : (hi = s) }
    return [add(base(a, lo), unit(d), lift), a]
  }
  let serial = 0
  // One lock: a leaf-shaped section swept along its guide.
  const lock = (points, { w = 10, thick = 0.36, root = 0.35, tip = 2.4, n = 15, sides = 6, tone = 0, out = null, turn = 0, sway = 0, bone = null, ao = 0.72, fall = 0 } = {}) => {
    n = m.many(n, 5)
    sides = m.many(sides, 3)
    const path = thread(points), u0 = (serial++ * 0.379) % 1, band = 2 * Math.floor(8 * u0)
    // Carry the section along the guide. Near a crest a strand can point
    // directly away from the head, where a fresh cross product would flip
    // the whole blade. The projected previous edge keeps the tip continuous.
    const shade = sin(TAU * u0), width = step(10, 28, w)
    const frames = []
    function frame(j) {
      const t = j / (n - 1), c = path.at(t)
      const T = unit(sub(path.at(min(1, t + 0.034)), path.at(max(0, t - 0.034))))
      const desired = unit(out ? out(c, t) : sub(c, centre))
      let S = cross(T, desired)
      if (j) {
        const last = (frames[j - 1] ??= frame(j - 1)).side
        const carry = unit(add(last, T, -dot(last, T)))
        S = add(carry, S, dot(S, carry) > 0 ? 0.65 : 0.08)
      } else if (dot(S, S) < 1e-6) S = cross(T, abs(T[0]) > 0.9 ? [0, 1, 0] : [1, 0, 0])
      const side = unit(S), normal = cross(side, T)
      const spin = turn * t, O = spin ? add(normal.map(v => v * cos(spin)), side, sin(spin)) : normal
      S = spin ? cross(T, O) : side
      // Broad at the crown, then sheared to one side to form a fine point.
      const fan = root + (1 - root) * step(0, 0.28 + 0.045 * shade, t)
      const full = w * fan * (1 + 0.17 * width) * max(0, 1 - t ** tip) ** (0.8 + 0.14 * width) + 0.08
      const crest = (0.12 + 0.18 * sin(PI * t)) * shade
      const centreline = add(c, S, 0.1 * w * shade * width * step(0.35, 1, t))
      const colour = blend(tint.root, tint.tip, clamp(0.12 + 0.88 * t + tone * 0.35))
      return { t, T, S, O, side, full, crest, centreline, colour: tone < 0 ? blend(colour, 0x000000, -tone * 0.3) : colour }
    }
    m.grid(n, sides + 3, (i, j) => {
      const { t, T, S, O, full, crest, centreline, colour } = (frames[j] ??= frame(j))
      const front = i <= sides, x = front ? mix(-1, 1, i / sides) : i === sides + 1 ? 0.62 : -0.62
      // Two broad faces meet on a slant. Keep the edges thin and the
      // underside in shadow so a cluster reads as one shape from afar.
      const ridge = max(0, 1 - abs(x - crest) / (x < crest ? 1 + crest : 1 - crest))
      const rise = front ? full * thick * (0.82 * ridge + 0.18 * (1 - x * x)) * (1 - 0.24 * width) : -full * thick * 0.28
      const p = add(add(centreline, S, x * full * 0.5), O, rise)
      return { p, uv: [-3 + 0.5 * x, t + band], c: colour, kind: HAIR, dir: T, more: [sway * t * t, mix(ao, 1, step(0, 0.35, t)) * (front ? 1 - 0.24 * x * x : 0.6), typeof fall === 'function' ? fall(t) : fall, 0], bone: bone ? bone(p, t) : null }
    }, { loop: true })
  }
  // Smaller blades grow out of the parent, splitting at staggered heights.
  // Choose the length once per blade to keep the curve smooth to the tip.
  const clump = (points, { fray, ...o } = {}, seed = 1) => {
    lock(points, o)
    if (m.fine < 0.5 || o.kids === 0) return
    const d = dice(seed * 97 + 13), w = o.w || 12, path = thread(points)
    const count = o.kids ?? 3, sign = d() > 0.5 ? 1 : -1
    for (let k = 0; k < count; k++) {
      const side = k % 2 ? sign : -sign, far = side * d(0.28, 0.51) * w
      const from = d(0.02, 0.2), end = k === 0 ? d(0.92, 1.06) : d(0.73, 0.96)
      const lift = d(0.1, 0.19) * w, many = max(5, points.length)
      const list = array(many + 1, i => {
        const u = i / many, t = mix(from, end, u), c = path.at(t)
        const T = unit(sub(path.at(min(1, t + 0.03)), path.at(min(1, t) - 0.03)))
        const O = unit(o.out ? o.out(c, t) : sub(c, centre)), S = unit(cross(T, O))
        const raised = lift * sin(PI * u) - 0.6 + u
        return add(add(add(c, S, far * (0.2 + 0.78 * step(0.12, 1, u))), O, raised), T, max(0, t - 1) * path.length)
      })
      lock(list, { ...o, w: w * d(0.19, 0.35), thick: (o.thick ?? 0.36) * 0.74, root: fray ?? 0.16, tone: (o.tone || 0) + d(-0.2, 0.32), n: ((o.n || 15) * 0.7) | 0, sides: min(5, o.sides || 6) })
    }
  }
  // Everything pulled towards one point: great circles from the knot to the hairline.
  //   jag    how ragged the hairline is, half: only this side of the parting
  const pulled = (knot, hairline, { rows = 12, cols = 84, lift = 6, ridges = 1.7, seed = 3, tone = 0, jag = 0, half = 0, over = 3, feather = 0 } = {}) => {
    rows = m.many(rows, 9)
    cols = m.many(cols, 20)
    const axis = unit(sub(knot, centre)), ex = unit(cross([0, 1, 0.001], axis)), ey = cross(axis, ex), d = dice(seed), noise = array(cols, () => d(-1, 1))
    const out = (p, a) => p[1] < hairline(abs(a), a) || (half && p[0] * half < -over)
    const edges = [], rim = (i) => (edges[i] ??= limit(i)), limit = (i) => {
      const f = (i / cols) * TAU, dir = (psi) => add(add(axis.map((v) => v * cos(psi)), ex, sin(psi) * cos(f)), ey, sin(psi) * sin(f))
      let lo = 0.3, hi = 3
      for (let k = 0; k < 20; k++) { const psi = 0.3 + k * 0.14, [p, a] = toward(dir(psi)); if (out(p, a)) { hi = psi; lo = psi - 0.14; break } }
      for (let k = 0; k < 10; k++) { const psi = (lo + hi) / 2, [p, a] = toward(dir(psi)); out(p, a) ? (hi = psi) : (lo = psi) }
      return [dir, lo - jag * (0.5 + 0.5 * noise[i])]
    }
    // The hairline is what takes time: looked for a few columns at a breath.
    for (let i = 0; i < cols; i += 12) m.piece?.(0, () => { for (let k = i; k < min(cols, i + 12); k++) rim(k) })
    m.grid(rows, cols + 1, (i, j) => {
      const q = i % cols, [dir, end] = rim(q), t = j / (rows - 1), psi = mix(0.04, end, t ** 0.86), at = (k) => toward(dir(k), 0)[0]
      const ridge = ridges * (0.6 * abs(sin(i * 0.93 + 0.4 * sin(i * 0.31))) + 0.55 * noise[q]) * step(1, 0.86, t)
      const edge = sqrt(max(0, 1 - ((t - 0.86) / 0.145) ** 2)), h = (t > 0.86 ? lift * edge : lift) + ridge
      // With few points the row before the edge stands higher, or the forehead comes through.
      const [p] = toward(dir(psi), h - 0.7 + (m.fine < 0.5 && j < rows - 1 ? 3 * step(0.4, 0.8, t) : 0)), T = unit(sub(at(psi - 0.04), at(psi + 0.04)))
      return { p, uv: [i / 23, psi * 1.1], c: blend(tint.root, tint.tip, clamp(0.28 + 0.16 * noise[q] + tone)), kind: HAIR, dir: T, more: [0, 0.86 + 0.14 * edge - 0.05 * noise[q], 0, 0] }
    })
    // Fine locks soften the edge where nothing falls over it.
    if (feather) for (const s of [1, -1]) for (let i = 0; i < feather * 1.6; i++) {
      const a = s * mix(0, 0.98, (i + 0.5 + d(-0.45, 0.45)) / (feather * 1.6)), y = hairline(abs(a)) + d(-1, 5), k = toward(unit(sub(ring(a, y), centre)))[0], back = sub(knot, k), long = d(0.75, 1.9) * (lift < 4 ? 0.45 : 1), at = (t, h) => { const [p] = toward(unit(sub(add(k, back, t * long), centre)), h); return p }
      lock([at(-0.02, 0.2), at(0.05, lift * 0.5), at(0.15, lift + 0.2), at(0.3, lift + d(-0.6, 0.5))], { w: d(6, 12), thick: 0.1, root: 0.05, n: 9, sides: 5, tip: 1.5, tone: tone - 0.12 + d(-0.1, 0.1), ao: 0.95 })
    }
  }
  // Short hair in disorder: rows of locks from high to low, each tip its own way.
  //   y0, y1   where a lock leaves the scalp and where it lets go
  //   lift     how far it floats, out and up what its tip does after that
  //   within   says which places a hat covers: there the locks lie flat
  //   jag      how uneven the line is where they start
  const tousle = (rows, { within = () => false, ...o } = {}, seed = 1) => {
    const d = dice(seed * 131 + 7), lay = (a, y, h) => ring(a, y, within(a, y) ? min(h, 2) : h)
    for (const { y0, y1, from = -PI, to = PI, n, w = 24, lift = 10, out = 10, up = -8, sweep = 0, tone = 0, wild = 1, jag = 0 } of rows) for (let i = 0; i < n; i++) {
      const a = mix(from, to, (i + 0.5 + d(-0.28, 0.28)) / n), b = a + sweep + d(-0.16, 0.16) * wild, y = y1 + d(-7, 7) * wild, h = lift * d(0.85, 1.2)
      const free = within(b, y) ? 0 : 1, end = lay(b, y, h * 0.7), far = unit([end[0], 0, end[2] + 4]), tip = add(add(end, far, out * d(0.7, 1.4) * free), [0, 1, 0], up * d(0.6, 1.4) * free - 4)
      clump([ring(a, y0 + (jag && d(-jag, jag)), 1.5), lay(mix(a, b, 0.35), mix(y0, y, 0.38), h * 0.85), lay(mix(a, b, 0.75), mix(y0, y, 0.78), h), tip], { thick: 0.34, n: 15, tip: 1.9, root: 0.45, kids: 2, sway: 0.25, ...o, w: w * d(0.85, 1.2), tone: tone + d(-0.25, 0.25) }, seed * 31 + i + y0)
    }
  }
  // A twisted knot.
  const bun = (at, r, { squash = 0.86, twist = 2.3, strands = 5, rows = 16, cols = 54, axis = unit(sub(at, centre)) } = {}) => {
    rows = m.many(rows, 7)
    cols = m.many(cols, 16)
    const ex = unit(cross([0, 1, 0.001], axis)), ey = cross(axis, ex)
    const point = (f, psi) => {
      const k = f * strands + twist * psi * strands * 0.5, groove = sqrt(abs(sin(k / 2))), R = r * (0.93 + 0.1 * groove)
      return add(add(add(at, axis, cos(psi) * R * squash), ex, sin(psi) * cos(f) * R), ey, sin(psi) * sin(f) * R)
    }
    m.grid(rows, cols + 1, (i, j) => {
      const f = (i / cols) * TAU, psi = mix(0.02, 2.75, j / (rows - 1)), p = point(f, psi), q = point(f - twist * 0.05, psi + 0.1), g = abs(sin((f * strands + twist * psi * strands * 0.5) / 2))
      return { p, uv: [(f + (twist * psi) / 2) * 0.55, psi * 0.5], c: blend(tint.root, tint.tip, 0.25 + 0.35 * g), kind: HAIR, dir: unit(sub(q, p)), more: [0, 0.55 + 0.45 * g ** 0.6, 0, 0] }
    })
  }
  return { ring, toward, lock, clump, pulled, bun, tousle, centre, tint }
}
