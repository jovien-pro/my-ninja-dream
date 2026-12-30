import { finish, track, mix, clamp, step, bell, array, sub, cross, unit, sin, cos, abs, min, max, sqrt, PI, sign, floor } from './moule.js'
import { SKIN, INK, EYE, WET } from './matiere.js'

// The head is one surface, position(angle, height), measured in millimetres
// from under the chin. Eyes and mouth are slits in that surface: a single set
// of curves opens them, blinks, smiles and speaks. Nothing is glued on top.
const table = (f, n = 600) => { const rows = array(n + 1, (i) => f(i / n)); return (x) => { const u = clamp(x) * n, i = min(n - 1, floor(u)), t = u - i, a = rows[i], b = rows[i + 1]; return a.map((v, k) => v + (b[k] - v) * t) } }

export const FACE = {
  width: 1, jaw: 1, chin: 1, length: 0.905, depth: 1,
  eye: { x: 33.5, w: 38, y: 81.5, tilt: 4.4, up: 14.4, low: 7.2, peak: 0.86, close: 0.8 },
  brow: { y: 107.5, in: 12, out: 57, arch: 5.5, tilt: 1.2, thick: 3.3 },
  nose: { y: 45.5, out: 10, bridge: 1, wide: 0.92 },
  mouth: { y: 27.5, w: 14.6, upper: 1.7, lower: 2.4, curl: 2.8 },
  cheek: 2.4,
}
// Keep the cast's existing design measurements in one coordinate system.
// Lift the facial triangle together, leaving room below the mouth when speaking.
export function face(o = {}) {
  const f = Object.fromEntries(Object.entries(FACE).map(([k, v]) =>
    [k, typeof v === 'object' ? { ...v, ...o[k] } : o[k] ?? v]))
  const { eye, brow, mouth, nose } = f
  const adult = step(.87, 1, f.length)
  eye.y += 3.8 + 1.35 * adult
  eye.x *= .982
  eye.w *= .975
  eye.up = .82 * eye.up + 1.57
  eye.low = .83 * eye.low + .72
  eye.tilt = .78 * eye.tilt + .34
  eye.laughArc ??= clamp(eye.up * .39 + .55, 3.25, 6.7)
  brow.y += 2.45
  brow.thick *= .85
  brow.tilt *= .78
  brow.arch *= .85
  nose.y += 4.7
  mouth.y += 3.16 + .8 * adult
  mouth.w = 6.05 + mouth.w * .74
  mouth.curl *= .65
  return f
}

// s, front y z, side y x, back y z, middle z, squareness
const bones = [
  [0, -78, 10, -72, 41, -46, -58, -31, 2, 1.7],
  [0.08, -44, 16, -38, 36.5, -14, -61, -24, 2, 1.7],
  [0.15, -17, 25, -7, 36.5, 14, -56, -16, 2, 1.7],
  [0.19, -7, 43, 13, 42, 24, -59, -6, 1.92, 1.6],
  [0.225, -2, 60, 25, 45, 31, -63, 2, 1.8, 1.44],
  [0.255, 1.9, 73, 35, 51.1, 37, -68, 5, 1.79, 1.36],
  [0.29, 10.1, 80.4, 44, 57, 44, -73, 6, 1.86, 1.4],
  [0.33, 21, 83.3, 53, 62.7, 52, -78, 5, 1.99, 1.46],
  [0.37, 32, 86.8, 62, 67, 61, -83, 3, 2.13, 1.55],
  [0.42, 46, 89.2, 74, 70.2, 72, -88, 1, 2.27, 1.63],
  [0.48, 66, 90.3, 87, 72.3, 85, -93, 0, 2.36, 1.71],
  [0.56, 90, 89.4, 103, 73.2, 102, -97, -2, 2.4, 1.75],
  [0.61, 104, 90, 114, 73.6, 114, -99, -3, 2.27, 1.75],
  [0.67, 122, 92.6, 130, 74.2, 130, -100, -4, 2.25, 1.75],
  [0.75, 150, 94, 154, 74, 154, -99, -4, 2.2, 1.75],
  [0.83, 181, 84, 181, 68, 181, -90, -5, 2.12, 1.75],
  [0.9, 206, 63, 206, 54, 206, -71, -6, 2.05, 1.75],
  [0.96, 225, 33, 225, 32, 225, -46, -7, 2, 1.75],
  [1, 232, -8, 232, 0.01, 232, -8.02, -8.01, 2, 1.75],
]
// One head is asked for a dozen times, once for each expression.
const skulls = new WeakMap()
export const skull = (f) => skulls.get(f) ?? (skulls.set(f, bone(f)), skulls.get(f))
function bone(f) {
  // The angle behind the cheek, the slope to the chin and the front plane of
  // the chin are independent of the width of the temples and of the neck.
  const square = step(0.98, 1.21, f.jaw) * step(0.92, 1.12, f.chin)
  const narrow = 1 - step(0.88, 1.03, f.jaw), soft = step(2, 5, f.cheek)
  // Full cheeks and a strong jaw both widen the same part of the silhouette.
  // Limit their combined reach while keeping the square cut below the ear.
  const breadth = 1 + clamp(f.jaw - 1, -.17, .27) * (.44 - .095 * soft)
  const at = table(track(bones.map(([s, yf, zf, ys, xs, yb, zb, cz, n, bend]) => {
    // Jaw and chin have their own say below the cheekbones.
    const low = 1 - step(0.3, 0.52, s), jaw = mix(1, breadth, low * step(0.12, 0.2, s)), long = (y) => (y > 0 ? y * f.length : y)
    const tip = bell((s - 0.273) / 0.059), angle = bell((s - 0.285) / 0.104)
    const chin = clamp(f.chin - 1, -0.16, 0.22), jowl = bell((s - 0.366) / 0.072)
    const side = long(ys) + angle * (1.2 * narrow - 3.6 * square - 2.9 * soft)
    const width = xs * f.width * jaw + jowl * (1.31 * soft - .45 * narrow)
    const plane = n + angle * (.195 * square - .035 * narrow + .085 * soft)
    const slope = bend + angle * (.267 * square + .152 * soft)
    return [s, long(yf) - 13 * chin * tip, zf * f.depth + 17 * chin * tip, side, width, long(yb), zb * f.depth, cz, plane, slope]
  })))
  // Angle 0 looks forward; +x is the left of the person.
  // Asked a hundred thousand times for one face: the rows lie flat, nothing is allocated.
  const W = 9, flat = new Float64Array(601 * W)
  for (let i = 0; i < 601; i++) flat.set(at(i / 600), i * W)
  const base = (a, s) => {
    const u = clamp(s) * 600, i = min(599, floor(u)), t = u - i, o = i * W, q = o + W, v = (k) => flat[o + k] + (flat[q + k] - flat[o + k]) * t
    const yf = v(0), zf = v(1), ys = v(2), xs = v(3), yb = v(4), zb = v(5), cz = v(6), n = v(7), bend = v(8), si = sin(a), co = cos(a), side = abs(si)
    const r = 1 / ((abs(co) / (co > 0 ? zf - cz : cz - zb)) ** n + (side / xs) ** n) ** (1 / n), w = side ** bend
    return [r * si, mix(co > 0 ? yf : yb, ys, w), cz + r * co]
  }
  // Angle and height of the point seen at (x, y) from the front.
  const find = (x, y, a, s) => {
    for (let i = 0; i < 7; i++) {
      const p = base(a, s), ex = x - p[0], ey = y - p[1]
      if (abs(ex) + abs(ey) < 0.02) break
      const u = base(a + 0.004, s), v = base(a, s + 0.0008)
      const ux = (u[0] - p[0]) / 0.004, uy = (u[1] - p[1]) / 0.004, vx = (v[0] - p[0]) / 0.0008, vy = (v[1] - p[1]) / 0.0008, d = ux * vy - uy * vx
      if (abs(d) < 1e-3) break
      a += clamp((ex * vy - ey * vx) / d, -0.2, 0.2)
      s = clamp(s + clamp((ux * ey - uy * ex) / d, -0.05, 0.05))
    }
    return [a, s]
  }
  return { base, find, at }
}
export const REST = { shut: 0, squint: 0, wide: 0, browIn: 0, browOut: 0, frown: 0, smile: 0, sad: 0, open: 0, round: 0, broad: 0, bite: 0 }
export const MORPHS = {
  shut: { shut: 1 }, squint: { squint: 1 }, wide: { wide: 1 }, browIn: { browIn: 1 }, browOut: { browOut: 1 }, frown: { frown: 1 },
  smile: { smile: 1 }, sad: { sad: 1 }, open: { open: 1 }, round: { round: 1 }, broad: { broad: 1 },
}

// Keep broad, smooth planes on the skull, but let the sculpted normals do
// most of the work from the chin to the brows. Sample both sides of a point
// so the bridge and the jaw catch the light symmetrically.
export function faceNormals({ grid, seam, smooth, base }, normals) {
  for (let i = 0; i < grid.count; i++) {
    const a = smooth[i * 2], s = smooth[i * 2 + 1]
    if (s < 0.24 || s > 0.9) continue
    const u = sub(base(a + 0.01, s), base(a - 0.01, s))
    const v = sub(base(a, s + 0.005), base(a, s - 0.005))
    const plane = unit(cross(u, v))
    const features = (1 - step(0.42, 0.94, abs(a))) * (1 - step(0.6, 0.71, s))
    const k = mix(.83, .67, features) * step(0.24, 0.32, s) * (1 - step(0.8, 0.9, s))
    const n = unit(plane.map((v, c) => mix(normals[i * 3 + c], v, k)))
    normals.set(n, i * 3)
  }
  for (const [a, b] of seam) for (let c = 0; c < 3; c++) normals[a * 3 + c] = normals[b * 3 + c] = (normals[a * 3 + c] + normals[b * 3 + c]) / 2
  return normals
}

export function curves(f) {
  const { eye: e, mouth: m, brow: b } = f, xi = e.x - e.w / 2, xo = e.x + e.w / 2
  // Low lids have two decisive strokes meeting at a high point. Round eyes
  // keep a continuous arc. Both curves end at exactly the same two corners.
  const sharp = clamp(0.7 * step(14, 8, e.up) + 0.62 * step(2, 8, e.tilt) + 0.32 * step(0.84, 0.52, e.arc ?? 0.75))
  const crown = clamp(0.5 ** (1 / e.peak) + .038 * sharp, .385, .642)
  const line = (t) => e.y + e.tilt * (t - 0.5)
  const arcUp = (t) => {
    t = clamp(t)
    const span = t < crown ? t / crown : (1 - t) / (1 - crown)
    // A long, flatter upper arch ends in a lifted outer corner.
    const arch = span * (2 - span)
    const rounded = sin(PI * t ** e.peak) ** (e.arc ?? .75)
    return mix(rounded, arch * (1 + .48 * sharp * (1-span) * (1-span)), .42 + .48 * sharp)
  }
  const arcLow = (t) => {
    t = clamp(t)
    return sin(PI * t ** mix(1.16, 1.04, sharp)) ** (e.lowerArc ?? mix(.71, .84, sharp))
  }
  const lids = (x, E) => {
    const t = (x - xi) / (xo - xi), l = line(t)
    const up = arcUp(t), low = arcLow(t)
    // The laugh and the blink use the same seam as the painted lashes.
    // On slanted eyes the inner corner rises a little more than the outer.
    const arch = l + (e.laughArc ?? 5) * up + e.tilt * (.5 - t) * up
    const blink = l - e.low * e.close * low
    const upper = mix(l + e.up * (1 + .2 * E.wide) * up, arch, E.squint)
    const lower = mix(l - e.low * (1 + .12 * E.wide) * low, arch, E.squint)
    return { t, l, upper: mix(upper, blink, E.shut), lower: mix(lower, blink, E.shut) }
  }
  const browLine = (x) => {
    const t = (x - b.in) / (b.out - b.in), k = b.peak ?? 0.64
    // Let a high arch fall back towards the temple instead of continuing
    // the inner slope past the outer end of the brow.
    const span = t < k ? k : mix(k, 1 - k, step(3, 8, b.arch) * 0.77)
    const arc = 1 - abs((t - k) / span) ** (b.arc ?? 1.68)
    return b.y + b.tilt * (t - 0.5) * 2 + b.arch * (arc - 0.4)
  }
  const half = (E) => m.w * (1 + 0.132 * E.smile + 0.094 * E.broad - 0.34 * E.round - 0.06 * E.sad - 0.05 * E.open)
  // t runs from the middle of the mouth to its corner, whatever it is doing.
  const smirk = m.asymmetry ?? (.76 * step(.4, 3.8, m.curl) * clamp(b.tilt / 4,-1,1))
  const bow = step(0.72, 2, m.upper)
  const lips = (t, E) => {
    const x = t * m.w, c = sqrt(max(0, 1 - t * t))
    const cupid = bow * (.29 * bell((abs(x) - .29 * m.w) / 4) - .24 * bell(x / 3.8))
    const seam = m.y + m.curl * (abs(t) ** (1.7 + 1.15 * bow) - 0.25) + cupid + smirk * t ** 3 * (1 - E.round) + E.smile * (3.85 * t * t - 1.15) - E.sad * ((3.85 + .59 * max(0, m.curl)) * t * t - .87 + smirk * t ** 3)
    const gapUp = (E.open * 3.6 + E.round * 4 + E.broad * 2.2) * c ** 0.8, gapLow = (E.open * 10.5 + E.round * 6.4 + E.broad * 3.6) * c ** 0.8
    return { seam, upper: seam + gapUp, lower: seam - gapLow }
  }
  return { xi, xo, line, lids, browLine, lips, half, arcUp, arcLow, sharp }
}

// still: the same head at rest, when only what an expression moves is wanted.
export const head = (...o) => finish(headBy(...o))
export function* headBy(m, f, look, E = REST, detail = 1, still = null) {
  const { base, find } = skull(f), C = curves(f), { eye: e, mouth, nose } = f, skin = SKIN
  // Rows of the grid; the eye and mouth slits each own one.
  const fill = (a, b, n) => array(n, (i) => mix(a, b, i / n)), q = (n) => max(2, Math.round(n * detail))
  const sMouth = find(0, mouth.y, 0, 0.37)[1], sEye = find(e.x, C.line(0.5), 0.36, 0.61)[1]
  const rows = [...fill(0, 0.15, q(5)), ...fill(0.15, 0.29, q(11)), ...fill(0.29, sMouth, q(9)), ...fill(sMouth, sMouth + 0.05, q(8)), ...fill(sMouth + 0.05, sEye, q(24)), ...fill(sEye, sEye + 0.07, q(14)), ...fill(sEye + 0.07, 0.78, q(6)), ...(look.bald ? [...fill(0.78, 0.93, max(4, q(8))), ...fill(0.93, 1, max(5, q(8)))] : fill(0.78, 1, q(9))), 1]
  const jm = rows.findIndex((s) => abs(s - sMouth) < 1e-9), je = rows.findIndex((s) => abs(s - sEye) < 1e-9)
  const angleAt = (x) => find(x, C.line(0.5), 0.3, sEye)[0]
  const xs = [...fill(0, C.xi, q(7)), ...fill(C.xi, C.xo, q(18)), ...fill(C.xo, C.xo + 13, q(6))]
  const half = [...xs.map(angleAt)], last = angleAt(C.xo + 13)
  // Both ends meet down the middle of the nape, each with its own side of the painting.
  half.push(...fill(last, PI, q(look.bald ? 26 : 15)), PI)
  const iIn = q(7), iOut = q(7) + q(18)
  const angles = [...half.slice(1).map((a) => -a).reverse(), ...half], mid = half.length - 1
  const n = angles.length
  // The mouth corner sits on a column, and the lips are measured from there.
  let mc = 1
  while (base(half[mc], sMouth)[0] < mouth.w) mc++
  const wide = base(half[mc], sMouth)[0]

  const warp = (x, y, a, side, E) => {
    const X = abs(x)
    let dx = 0, dy = 0
    // Lids: everything between brow and cheek is drawn towards the slit.
    // Let a high upper lid borrow rows above the brow. A fixed strip folds
    // back on itself when a character with large eyes opens them wide.
    const seat = base(a, sEye)[1], topLid = y > seat || (y === seat && side > 0)
    const reach = topLid ? max(28, 2.45 * e.up) : 23, u = abs(y - seat) / reach
    if (cos(a) > 0 && u < 1 && X < C.xo + 15) {
      const lid = C.lids(X, E), out = X < C.xi ? step(C.xi - 13, C.xi, X) : X > C.xo ? 1 - step(C.xo, C.xo + 15, X) : 1
      dy += ((topLid ? lid.upper : lid.lower) - seat) * out * (1 - u) ** 2 * (1 + 0.6 * u)
      if (!topLid) dy += E.squint * 1.2 * bell((y - seat + 12) / 8) * out
    }
    // Brows.
    if (y > e.y && y < 160) {
      const k = bell((y - C.browLine(max(f.brow.in, X)) - 1) / 13) * step(0, 12, y - e.y) * step(0, f.brow.in, X) * (1 - step(60, 74, X))
      const inner = 1 - step(12, 40, X), outer = step(26, 50, X)
      // In doubt the two brows rarely rise in unison. Give one the lead,
      // with a softer counter-movement on the other side.
      const lead = (f.brow.peak ?? (f.brow.tilt > 1 ? .61 : .67)) < .64 ? 1 : -1
      const lift = E.browOut * (1 + .56 * lead * sign(x)) * (4.35 * outer + 2.1)
      dy += k * (E.browIn * (6.4 * inner + .95 - 1.4 * outer) + lift + E.frown * (-4.65 * inner + 1.35 * outer - .5))
      dx -= sign(x) * k * inner * E.frown * 2.6
    }
    // Mouth, chin and the cheek that a smile lifts.
    const lip = base(a, sMouth)[1], v = abs(y - lip) / (side > 0 && y >= lip ? 15 : 27)
    const over = y > lip || (y === lip && side > 0)
    if (cos(a) > 0 && X < 46) {
      const k = C.lips(clamp(x / wide, -1, 1), E), w = 1 - step(wide, wide + 17, X), edge = v < 1 ? (1 - v) ** 2 * (1 + 0.5 * v) : 0
      dy += ((over ? k.upper : k.lower) - lip) * edge * w
      dx += sign(x) * (C.half(E) - wide) * min(1, X / wide) * edge * w
      if (!over) dy -= (E.open * 3.2 + E.round * 1.6) * step(0, 0.5, v) * (1 - step(24, 46, X))
    }
    dy += (E.smile * 2.2 + E.squint * 0.8) * bell((X - 40) / 14) * bell((y - 56) / 15)
    return [x + dx, y + dy]
  }
  // The skin, lashes and eyeball share the same orbital surface. Keep it
  // continuous from the inner corner to the high, outer plane of the cheek.
  const full = step(1.3, 5, f.cheek), ridge = step(0.82, 1.56, nose.bridge)
  const socket = (X, y) => {
    const dx = X - e.x, dy = y - e.y, cheek = dy + e.low + 11 + 6 * full
    // Full upper cheek flowing into the temple. The upper lid sits under a
    // single orbital arch, with a shallower return at the tear duct.
    const hollow = (1.25 + .78 * ridge) * bell((X-C.xi-2)/14) * bell((dy-4)/18)
      + (1.43 + C.sharp * 1.03) * bell(dx/24) * bell((dy-4)/17)
    const brow = (.62 + .2 * f.brow.thick) * bell(dx/26) * bell((y-C.browLine(X))/12)
    const malar = (1.48 + .42 * f.cheek) * bell((dx-7+6*full)/(22+4*full)) * bell((cheek-.16*dx)/(17+6*full))
    const hollowCheek = 1.08 * (1-full) * bell((dx-9)/19) * bell((cheek+20-.33*dx)/17)
    return brow + malar - hollow - hollowCheek
  }
  const relief = (x, y, x0, y0) => {
    const X = abs(x), h = y - nose.y
    let z = socket(X, y)
    // The bridge narrows between the eyes and flattens out under the brow.
    // Keep strongly aquiline profiles, give small noses a distinct tip too.
    const tip = clamp(nose.out * (.62 + .184 * nose.bridge), 5.3, 17.4)
    const rise = h + .85 * ridge - 1, bridge = .405 + .17 * ridge
    const profile = rise > 0 ? (1-bridge) * (1-step(0,11,rise)) + bridge * (1-step(0,e.y-nose.y+7,rise))
      : 1 - step(0,7.8 + 1.5 * ridge,-rise)
    const width = nose.wide * (mix(6.7,6.1,step(0,15,h)) + 4.3 * step(14,42,h))
    z += tip * profile * bell(X / width)
    z += tip * .19 * bell((X-6.3*nose.wide)/(4.6*nose.wide)) * bell((h+1.4)/4.5)
    z -= .34 * bell((X-5*nose.wide)/2.5) * bell((h+5.3)/2.1)
    // Lips follow the points of the skin, whatever the mouth is doing.
    const t = clamp(abs(x0) / wide), c = max(0, 1 - t * t), g = y0 - mouth.y
    z += (mouth.upper * .65 + .22) * c * bell((g - 3) / 2.7) * (1 - 0.25 * bell(x0 / 2.6))
    z += (mouth.lower * .54 + .23) * c * bell((g + 3.7) / 3.1)
    z -= .47 * bell((abs(x0) - wide - 1) / 4.5) * bell(g / 5)
    z -= .22 * bell(x0 / 2.5) * bell((g - 9) / 4)
    z -= .64 * bell((g + 10.5) / 4.6) * bell(x0 / 14)
    z += .87 * bell((y0 - 9) / 7.5) * bell(x0 / 16)
    return z
  }
  const smooth = []
  const place = (a, s, side) => {
    const p0 = base(a, s)
    let p = p0, z = 0
    if (cos(a) > 0.05 && s > 0.2 && s < 0.8) {
      const [x, y] = warp(p0[0], p0[1], a, side, E)
      if (still) {
        const [u, v] = warp(p0[0], p0[1], a, side, REST), i = m.count * 3
        if (u === x && v === y) return [still.p[i], still.p[i + 1], still.p[i + 2]]
      }
      const [b, t] = find(x, y, a, s)
      p = base(b, t)
      z = relief(p[0], p[1], p0[0], p0[1])
    }
    return [p[0], p[1], p[2] + z]
  }
  // The chin throws a clean shadow on the throat.
  const under = (p, s) => mix(mix(0.65, 0.1, step(-40, 10, p[2])), 1, max(step(0.232, 0.262, s), step(-30, -62, p[1] + 0.35 * max(0, p[2] - 20))))
  // Small recesses stay readable when the shadow map only covers the street.
  const contact = ([x, y, z]) => {
    if (z < 25 || y < 5 || y > 115) return 1
    const X = abs(x)
    return 1 - .16 * bell(x / (8 * nose.wide)) * bell((y - nose.y + 5.8) / 3.1)
      - .14 * bell((X - C.xi) / 8) * bell((y - e.y - 4) / 11)
      - .123 * bell(x / 11) * bell((y - mouth.y + 8.3) / 3.5)
      - .164 * bell((X - mouth.w) / 4.2) * bell((y - mouth.y - mouth.curl) / 3.8)
  }
  const at = [], put = (a, s, side) => {
    const p = place(a, s, side)
    m.point({ p, uv: [cos(a) > 0 ? p[0] : sign(sin(a)) * (170 - abs(p[0])), p[1]], c: look.skin, kind: skin, shade: m.bare ? 1 : under(p, s) * contact(p) })
    smooth.push(a, s)
    return m.count - 1
  }
  const over = new Map(), key = (j, i) => j * 1000 + i
  for (let j = 0; j < rows.length; j++) {
    const s = rows[j]
    at.push(angles.map((a) => put(a, s, j > je || (j > jm && s < sMouth + 0.06) ? 1 : j === je ? -1 : j < jm ? -1 : s > sEye ? 1 : -1)))
    if (j % 9 === 8) yield
  }
  // The upper edge of each slit gets its own points.
  const slit = (j, from, to) => { for (let i = from + 1; i < to; i++) over.set(key(j, i), put(angles[i], rows[j], 1)) }
  slit(jm, mid - mc, mid + mc)
  slit(je, mid + iIn, mid + iOut)
  slit(je, mid - iOut, mid - iIn)
  for (let j = 0; j < rows.length - 1; j++)
    for (let i = 0; i < n - 1; i++) {
      const a = over.get(key(j, i)) ?? at[j][i], b = over.get(key(j, i + 1)) ?? at[j][i + 1]
      m.quad(a, b, at[j + 1][i + 1], at[j + 1][i])
    }
  const grid = { count: m.count }, seam = at.map((r) => [r[0], r[n - 1]])
  yield
  // Edges of the lids and lips turn inwards, so the skin has a thickness.
  const P = (i) => m.p.slice(i * 3, i * 3 + 3)
  const rim = (list, back, lift, c, kind, flip) => {
    const a = list.map((i) => m.point({ p: P(i), c, kind }))
    const b = list.map((i) => { const [x, y, z] = P(i); return m.point({ p: [x, y + lift, z - back], c, kind, shade: 0.7 }) })
    for (let i = 0; i < list.length - 1; i++) flip ? m.quad(a[i], a[i + 1], b[i + 1], b[i]) : m.quad(b[i], b[i + 1], a[i + 1], a[i])
  }
  const run = (j, from, to, upper) => array(to - from + 1, (k) => (upper && over.get(key(j, from + k))) || at[j][from + k])
  for (const [from, to] of [[mid + iIn, mid + iOut], [mid - iOut, mid - iIn]]) {
    rim(run(je, from, to, true), 5, -0.2, look.lash, INK, false)
    rim(run(je, from, to, false), 4, 0.1, look.rim, SKIN, true)
  }
  rim(run(jm, mid - mc, mid + mc, true), 6, 0.8, look.inner, WET, false)
  rim(run(jm, mid - mc, mid + mc, false), 6, -0.8, look.inner, WET, true)

  // A convex eye in both directions. The recessed edge sits behind the lids
  // even when closed, while the iris stays visible in three-quarter views.
  const surface = (x, y) => { const [a, s] = find(x, y, clamp(x / 88, -1, 1), sEye); return base(a, s)[2] + socket(abs(x), y) }
  for (const s of [1, -1]) {
    const cols = 13, lines = 9
    m.grid(lines, cols, (i, j) => {
      if (still) { const o = m.count * 3; return { p: [still.p[o], still.p[o + 1], still.p[o + 2]], c: look.white, kind: EYE } }
      const t = i / (cols - 1), v = j / (lines - 1), X = mix(C.xi - 2.5, C.xo + 2.5, t), y = mix(e.y - e.low - 5, e.y + e.up + 5.5, v)
      const dome = 2.7 * bell((X - e.x) / (e.w * 0.46)) * bell((y - e.y - 3) / 14)
      return { p: [s * X, y, surface(s * X, y) - 4.3 + dome], uv: [s * X - s * e.x, y - e.y], c: look.white, kind: EYE, more: [0, 1, s, 0] }
    }, { flip: s < 0 })
  }
  yield
  lashes(m, f, C, E, look, (x, y) => surface(x, y) + 0.2)
  inside(m, f, C, E, look, base(0, sMouth)[2])
  return { grid, seam, smooth, base, place, C, surface, sEye, sMouth, angles, rows, find }
}

// An ear: a leaf with a rolled edge, a hollow and a lobe.
export function ears(m, f, H, look, { size = 1, y = 0, out = 0.42 } = {}) {
  const outline = track([[0, 13], [0.7, 15.5], [1.35, 22.5], [2.0, 21], [2.7, 15], [3.4, 10.5], [4.1, 12.5], [4.71, 25], [5.3, 17], [5.9, 13], [6.2832, 13]])
  for (const s of [1, -1]) {
    const [a, k] = [1.6, H.find(f.eye.x, f.eye.y - 12 + y, 0.3, 0.5)[1]], o = H.base(a * s, k), rows = 9, cols = 30
    const F = [s * sin(out), 0.1, -cos(out)], N = [s * cos(out), 0, sin(out)]
    m.grid(rows, cols + 1, (i, j) => {
      const h = (i / cols) * PI * 2, r = j / (rows - 1), R = outline(h)[0] * size, u = cos(h) * R * r + 8 * size, v = sin(h) * R * r * (sin(h) > 0 ? 1.12 : 1) + 1
      const front = step(-0.2, 0.75, -cos(h)), roll = 3.6 * bell((r - 0.86) / 0.13) * (1 - 0.75 * front), hollow = -4.6 * bell((r - 0.12) / 0.34) * (1 - 0.3 * step(0, 10, v)), fold = 2.1 * bell((r - 0.58) / 0.13) * step(0.1, 0.7, cos(h - 0.5))
      const lobe = v < -9 ? 1.6 * step(-9, -20, v) : 0, z = roll + hollow + fold + lobe - 2.5 * step(0.93, 1, r) + 3.2
      const p = array(3, (c) => o[c] + F[c] * u + (c === 1 ? v : 0) + N[c] * z * size)
      return { p, c: look.skin, kind: SKIN, shade: clamp(1 + (hollow + 0.4) / 7 - 0.3 * bell((r - 0.7) / 0.08)) }
    }, { flip: s < 0 })
  }
}
function lashes(m, f, C, E, look, z) {
  const { eye: e } = f, n = 27, L = look.lashes ?? 1.15, wing = mix(0.22, 0.86, step(-1, 8, e.tilt))
  for (const s of [1, -1]) {
    // A brush stroke along the lid: thin inside, full outside, lifted in a wing.
    const edge = (t) => {
      const x = mix(C.xi, C.xo, t), k = C.lids(min(x, C.xo), E)
      return [x, k.upper + max(0, t - 1) * e.w * mix(wing, -0.12, E.shut), t]
    }
    const thick = (t) => (.24 + (.98 + 2.13 * L) * step(-.04, .52, t) + .75 * L * step(.49, .85, t)) * (1 - step(.86, 1.13, t)) + .014
    const down = mix(1, .52, E.shut) - .22 * E.squint
    m.grid(3, n, (i, j) => {
      const t = mix(0.0, 1.13, i / (n - 1)), [x, y] = edge(t), h = thick(t), v = j / 2
      const lean = (t - 0.35) * 0.55
      const dx = x + lean * h * v, dy = y + (h*v - .25) * down
      return { p: [s * dx, dy, z(s*dx,dy) + .45 + .55 * sin(v*PI)], c: look.lash, kind: INK }
    }, { flip: s < 0 })
    // A few separate lashes break the outer edge.
    const single = (t, len, dir, width, below) => {
      const x = mix(C.xi, C.xo, t), k = C.lids(min(x, C.xo), E), y = below ? k.lower - 0.1 : k.upper + thick(t) * 0.6 * down
      const flip = below ? 1 : down
      m.grid(5, 2, (i, j) => {
        const v = j / 4, w = width * (1 - v) ** 0.8 * (i - 0.5), px = x + sin(dir) * len * v + 0.12 * len * v * v, py = y + cos(dir) * len * v * flip
        return { p: [s * (px + w * cos(dir)), py - w * sin(dir), z(s * min(x, C.xo + 3), y) + 0.8 + len * 0.36 * v * (1.5 - 0.6 * v)], c: look.lash, kind: INK }
      }, { flip: s < 0 })
    }
    for (const [t, len, dir] of [[.69, 2.1, .6], [.8, 3.8, .83], [.91, 4.4, .94], [1, 4.9, 1.16]]) single(t, len * L * step(.5,1.1,L), dir, 1.4, false)
    if (look.lower !== 0) for (const [t, len, dir] of [[0.66, 1.5, 2.75], [0.78, 1.9, 2.55], [0.9, 2.1, 2.3]]) single(t, len * L, dir, 0.55, true)
  }
}
function inside(m, f, C, E, look, front) {
  const { mouth } = f, w = mouth.w * 0.98, open = E.open + E.round * 0.6 + E.broad * 0.4
  // A dark hollow, the upper teeth, a tongue: all behind the closed lips.
  const bow = (x) => 0.016 * x * x
  m.grid(7, 13, (i, j) => {
    const a = mix(-1, 1, i / 12), v = mix(-1, 1, j / 6), r = sqrt(max(0, 1 - a * a)), x = a * w * 0.98
    return { p: [x, mouth.y - 4 + v * 12 * (0.25 + 0.75 * r), front - 9 - bow(x) - 22 * r * sqrt(max(0, 1 - v * v * 0.8))], c: look.throat, kind: INK, shade: 0.8 }
  })
  m.grid(3, 13, (i, j) => {
    const a = mix(-1, 1, i / 12), x = a * w * .91
    const arc = 1.8 * a * a + E.smile * (2.34 * a * a - .8)
    return { p: [x, mouth.y + 4 + arc - j * 3.35, front - 4.1 - bow(x) * 1.36], c: look.teeth, kind: WET }
  }, { flip: true })
  m.grid(5, 9, (i, j) => {
    const a = mix(-1, 1, i / 8), v = j / 4
    return { p: [a * w * 0.58 * sqrt(1 - 0.3 * v), mouth.y - 6 - 6 * open - 3 * (1 - v) - 1.8 * a * a + 2.2 * v, front - 7.5 - 15 * v - 5 * a * a], c: look.tongue, kind: WET }
  })
}
