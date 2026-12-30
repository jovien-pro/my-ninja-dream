import { fitJacket } from './jacketVolume.js'
import { hokageCoat } from './hokageCoat.js'
import { mistTorso } from './mistHunter.js'
import { details } from './v4Details.js'
import { rivalOutfit } from './castRivals.js'
import {
  fabricTension,
  housePatch,
  wrappedScarf,
  trimmings,
  hoodBack,
  fieldPocket,
  jacketShoulder,
  shoulderTailoring,
  cordedKnot,
  broadFold,
} from './drapery.js'
import { armour } from './castPlate.js'
import { V, PI, TAU, array, tint, sin, cos, mix, clamp, CLOTH, METAL } from './geo.js'
import { equipment } from './castArsenal.js'
export { bodyProfile } from './castPatterns.js'
export { arm, forearm, leg, shin, shoe } from './castLimbs.js'
const sides = [-1, 1],
  ink = 0x20202a,
  leather = 23,
  skin = 22,
  silver = 0xadaaa5,
  gold = 0xb88b4a,
  chalk = 0xeee7d9,
  red = 0x982533
const path = (n, f) => array(n, (i) => f(i / (n - 1), i))
const { abs, max, min } = Math
function thread(b, points, r, c, m = CLOTH, n = 5) {
  b.pipe(points, r, c, m, n)
}
function stitches(b, points, c) {
  for (let i = 1; i < points.length; i++) {
    const p = points[i - 1],
      q = points[i],
      n = Math.ceil(p.distanceTo(q) / 0.009)
    for (let k = 0; k < n; k++)
      thread(b, [p.clone().lerp(q, (k + 0.1) / n), p.clone().lerp(q, (k + 0.72) / n)], 0.00085, c, CLOTH, 4)
  }
}
// Shared garment coordinate system. Insets, seams and motifs ride on the
// same folds as the jacket. Positive z is behind the actor, angle 0 at front.
function pattern(v) {
  const { waist: w, shoulder: h, slim, id, hem } = v
  const cloud = v.jacket === 'cloud',
    plated = v.jacket === 'plate'
  const thick = clamp((w - 0.15) * 0.56, -0.009, 0.047)
  const flak = v.jacket === 'flak'
  const fitted =
    ['turtle', 'frog', 'sailor', 'cape'].includes(v.jacket) ||
    ['karin', 'sarada', 'sai', 'code'].includes(v.character)
  const draped = ['kimono', 'monk', 'divine', 'ramen', 'wrap', 'apron', 'tabard'].includes(v.jacket)
  const release = cloud ? 0.006 : flak ? 0.003 : draped ? -0.003 : fitted ? -0.016 : -0.008
  // Tailored garments taper below the ribs. The collar and hem retain
  // their pattern dimensions, including the clearance for layered armour.
  const waistline = w + release - (plated || flak ? 0 : slim ? 0.009 : 0.004)
  const hip = max(0.165, w + (fitted ? 0.009 : 0.018))
  const waistDepth = 0.106 + thick + release * 0.51
  const chestDepth = 0.113 + thick + (flak ? 0.011 : cloud ? 0.009 : fitted ? -0.004 : 0.002)
  const torso = [
    [0, hip, 0.12 + thick],
    [0.028, hip, 0.122 + thick],
    [0.06, mix(hip, waistline, 0.27), 0.119 + thick],
    [0.093, mix(hip, waistline, 0.63), 0.112 + thick],
    [0.13, waistline + 0.006, waistDepth + 0.004],
    [0.161, waistline + 0.003, waistDepth],
    [0.188, waistline, waistDepth - 0.002],
    [0.212, waistline, waistDepth - 0.004],
    [0.251, waistline + 0.002, waistDepth - 0.003],
    [0.285, mix(waistline, h, 0.255), waistDepth],
    [0.32, mix(waistline, h, 0.392), mix(waistDepth, chestDepth, 0.34)],
    [0.353, mix(waistline, h, 0.587), chestDepth - 0.006],
    [0.377, mix(waistline, h, 0.739), chestDepth - 0.003],
    [0.406, h - 0.007, chestDepth],
    [0.435, h - 0.001, chestDepth - 0.002],
    [0.472, h + 0.013, chestDepth - 0.011],
    [0.497, h + 0.012, 0.094 + thick],
    [0.514, h - 0.003, 0.083 + thick],
    [0.528, h * 0.819, 0.077 + thick * 0.78],
    [0.542, h * 0.66, 0.067 + thick * 0.46],
    [0.557, 0.071, 0.061],
    [0.564, 0.051, 0.048],
  ]
  function at(a, y, lift = 0) {
    let j = 1
    while (j < torso.length - 1 && y > torso[j][0]) j++
    const prev = torso[j - 1],
      next = torso[j],
      f = clamp((y - prev[0]) / (next[0] - prev[0]))
    const x = sin(a),
      z = cos(a),
      front = max(0, z),
      drop = max(0, -y)
    const flare = v.fitted
      ? -0.021 * clamp((0.078 - y) * 16)
      : Math.sqrt(drop) * 0.112 +
        drop * (v.jacket === 'mantle' ? 0.092 : 0.055) +
        clamp((0.079 - y) / 0.085) * (hem < -0.028 || v.skirt ? 0.024 : 0.008)
    const phase = id * 0.6
    const bunch = clamp(1 - abs(y - 0.183) * 7)
    const throat = clamp((y - 0.49) / 0.058)
    const dart = (1 - throat) * (0.0027 * cos(6 * a + y * 9 + phase) + 0.0018 * sin(11 * a - 5.3 * y + phase))
    const folds =
      bunch * 0.0055 * sin(y * 124 + sin(2 * a + 0.5) * 3) +
      clamp(drop * 4) * (0.008 * cos(a * 8 + y * 2 + phase) + 0.005 * sin(a * 13 + 1.5))
    // Diagonal tension from the shoulder to the lower opening. The centre
    // fold bends with the lapel while the back hangs from the shoulder blades.
    const tuck = clamp(drop * 3.86)
    const tailored = cloud ? 0.02 : plated ? 0.016 : 0.013
    const wave = a * 7 + phase * 0.32 + 1.23 * y + sin(3 * a) * y * 1.03
    const crease = cos(wave)
    const channels =
      tailored *
      (0.3 * crease + 0.52 * sin(5 * a + 2.25 * y) + 0.45 * sin(12 * a + 2 * y) - 1.11 * max(0, -crease) ** 6)
    const waist = clamp(1 - abs(y - 0.089) * 5)
    const tension =
      (0.5 + 0.5 * cos(3 * a + phase)) *
      (cos(72 * y + 5 * cos(a) + phase) - 0.29 * sin(144 * y + 10 * cos(a)))
    const fall = cloud ? 0.015 * clamp((0.372 - y) * 4.6) + 0.022 * tuck : plated ? -0.017 * tuck : 0
    const back = cloud ? 0.044 * tuck * max(0, -z) : 0
    const cloth = fabricTension(x, z, y, phase, slim)
    const scale = plated ? 0.46 : flak ? 0.68 : fitted ? 0.82 : draped ? 1.18 : 1
    const pressed = (1 - 0.682 * clamp(lift * 28)) * scale
    const r =
      lift +
      dart +
      (folds * 0.53 + 0.004 * tension * waist + cloth.fold) * pressed +
      channels * tuck +
      fall +
      back
    const pleat = draped
      ? tuck * (0.006 * sin(14 * a + 0.85 * y + phase) - 0.009 * max(0, cos(9 * a - 2 * y + phase)) ** 6)
      : 0
    const width = mix(prev[1], next[1], f) + r + flare + pleat
    const depth = mix(prev[2], next[2], f) + r + flare * 0.94 + pleat
    const p = V(
      x * width * (1 + 0.086 * z * z),
      y +
        0.0045 * (1 - throat) * sin(2 * a + phase) +
        0.006 * bunch * sin(a * 3 + y * 17) -
        0.013 * drop * cos(4 * a),
      -z * (depth + cloth.anatomy) * (1 + 0.099 * x * x),
    )
    p.z -= front * (slim ? 0.012 : 0.006) * Math.exp(-(((y - 0.41) / 0.067) ** 2))
    if (hem < -0.1) {
      p.y += tuck * tuck * (0.015 * sin(3 * a + phase) + 0.013 * sin(5 * a - 2 * y) - 0.039 * max(0, -z))
      if (cloud) p.z += drop * 0.113
    }
    const underarm = 0.124 * clamp((y - 0.31) * 6) * abs(x) ** 2
    p.shade =
      1.031 +
      cloth.shade * pressed -
      0.079 * x * x +
      dart * 6 +
      folds * 5 +
      0.047 * tension * waist +
      pleat * 6 +
      channels * 9 * tuck -
      0.084 * bunch -
      underarm
    return p
  }
  function gap(y) {
    if (v.character === 'madara') return 0.49 * clamp((-y - 0.044) * 3.94)
    if (cloud) {
      if (v.character === 'hidan' && y > 0.225) return 0.715 * clamp((y - 0.225) / 0.298)
      if (v.character === 'itachi' && y > 0.326) return 0.532 * clamp((y - 0.326) / 0.194)
      return 0.41 * clamp((-y - 0.008) * 2.1)
    }
    if (['double', 'open', 'mantle'].includes(v.jacket)) {
      if (v.character === 'raikage4') return 0.655
      if (v.jacket === 'open') return v.character === 'hiruzen' ? 0.48 : 0.35 + clamp(0.17 - y) * 0.34
      if (v.jacket === 'mantle' && !['koji', 'deepa'].includes(v.character)) return 0
      return 0.49 * clamp((-y - 0.073) * 3)
    }
    return 0
  }
  return { at, gap, torso, hem }
}
function panel(b, v, point, c, m = CLOTH, cols = 6, rows = 12) {
  const grid = path(v.hi ? rows : v.mid ? Math.ceil(rows * 0.64) : max(2, Math.ceil(rows * 0.39)), (t) =>
    path(v.hi ? cols : v.mid ? Math.ceil(cols * 0.6) : max(2, Math.ceil(cols * 0.42)), (u) => point(u, t)),
  )
  b.skin(grid, (i, j) => tint(c, grid[j][i].shade ?? 1), m, true, false)
  return grid
}
function band(b, v, at, y, h, c, lift = 0.01, tilt = 0, m = CLOTH) {
  const n = v.hi ? 48 : v.mid ? 20 : 11
  const profile = [
    [-0.5, -0.001, 0.64],
    [-0.44, 0.001, 0.89],
    [-0.36, 0.002, 1.05],
    [0.16, 0, 0.91],
    [0.43, 0.002, 1],
    [0.5, 0, 0.73],
  ]
  const levels = v.hi
    ? profile
    : v.mid
      ? [profile[0], profile[1], profile[4], profile[5]]
      : [profile[1], profile[4]]
  const rows = levels.map(([dy, r]) =>
    array(n, (i) => {
      const a = (-TAU * i) / n
      return at(a, y + h * dy + sin(a) * tilt, lift + r)
    }),
  )
  b.skin(rows, (i, j) => tint(c, levels[j][2] * rows[j][i].shade), m)
  if (v.hi && h > 0.035) for (let k of [1, 4]) thread(b, [...rows[k], rows[k][0]], 0.00145, tint(c, 0.6), m)
}
function welt(b, v, at, x0, y0, x1, y1, w, c, d = 0.008, stitch = false) {
  const rows = panel(
    b,
    v,
    (u, t) => at(mix(x0, x1, t) + (u - 0.5) * w, mix(y0, y1, t), d + 0.003 * sin(u * PI)),
    c,
    CLOTH,
    6,
    16,
  )
  if (v.mid)
    for (let i of [0, rows[0].length - 1]) {
      const edge = rows.map((r) => r[i])
      thread(b, edge, 0.0019, tint(c, 0.69))
      if (stitch && v.hi)
        stitches(
          b,
          rows.map((r) => r[i === 0 ? 1 : i - 1]),
          tint(c, 1.18),
        )
    }
}
function shell(b, v, { at, gap, torso, hem }) {
  const { top, character: k, jacket, hi, mid } = v
  const n = hi ? (hem < -0.08 ? 88 : 64) : mid ? 32 : 12
  const lev =
    hem < 0 ? path(max(3, Math.ceil(-hem / (hi ? 0.04 : 0.105))), (t) => hem * (1 - t)).slice(0, -1) : []
  const levels = [
    ...lev,
    ...torso.map((r) => r[0]).filter((y, j) => hi || mid || j % 2 === 0 || j === torso.length - 1),
  ]
  if (hi)
    for (let j = levels.length - 1; j > 0; j--) {
      const low = levels[j - 1],
        high = levels[j],
        steps = Math.ceil((high - low) / (low < 0 ? 0.028 : 0.014))
      for (let i = steps - 1; i > 0; i--) levels.splice(j, 0, mix(low, high, i / steps))
    }
  const open = k === 'madara' || ['open', 'cloud', 'double', 'mantle'].includes(jacket)
  function outer(a, y) {
    let p = at(a, y)
    if (jacket === 'mantle') {
      const extra = clamp((0.55 - y) * 4) * 0.079
      p.x += sin(a) * extra
      p.z -= cos(a) * extra * 0.41
    }
    return p
  }
  const rings = levels.map((y) =>
    array(n + (open ? 1 : 0), (i) => outer(-gap(y) - (i * (TAU - 2 * gap(y))) / n, y)),
  )
  const base = jacket === 'plate' ? v.pants : top
  const tone = (i, j) => {
    const y = levels[j]
    if (k === 'jura' && y < 0.39) return v.skin
    if ((k === 'sai' || k === 'ino') && y < 0.25 && y > 0.105) return v.skin
    if (jacket === 'tabard') return y < 0.099 ? v.pants : ink
    if (k === 'isshiki' && y < 0.015) return v.top
    if (k === 'jigen' && y < -0.349 && i % max(2, Math.round(n / 14)) < n / 29) return ink

    return base
  }
  b.skin(rings, (i, j) => tint(tone(i, j), rings[j][i].shade * (j === 0 ? 0.73 : 1)), CLOTH, true, !open)
  if (open) {
    const liner =
      k === 'tsunade'
        ? 0xbeb9a6
        : k === 'choji'
          ? 0xe9d5a4
          : k === 'boruto'
            ? chalk
            : k === 'jiraiya'
              ? 0x807d6a
              : k === 'iwabee' || k === 'kawaki'
                ? 0xe8e8ed
                : k === 'hidari' || k === 'raikage4'
                  ? v.skin
                  : v.pants
    // The front insert ends at the waist. The coat is lined separately so
    // its lower opening has a dark inner return even when seen from below.
    if (jacket === 'open') {
      const lining = levels
        .filter((y) => y >= 0)
        .map((y) => path(hi ? 17 : 9, (t) => at(0.72 - 1.44 * t, y, -0.008)))
      b.skin(lining, (i, j) => tint(liner, lining[j][i].shade), CLOTH, true, false)
    }
    const inside =
      k === 'isshiki' || jacket === 'cloud' ? 0x681b2c : jacket === 'mantle' ? v.obi : tint(top, 0.59)
    const low = rings.filter((r, i) => levels[i] < 0.04)
    if (hem < 0) {
      const lining = low.map((row) => row.map((p) => V(p.x * 0.968, p.y + 0.002, p.z * 0.961)).reverse())
      b.skin(lining, inside, CLOTH, true, false)
      b.skin([lining[0].slice().reverse(), rings[0]], inside, CLOTH, true, false)
    }
    if (jacket === 'cloud' && (k === 'hidan' || k === 'itachi')) {
      const bare = k === 'hidan'
      const low = bare ? 0.213 : 0.313
      const inset = path(hi ? 21 : 10, (t) =>
        path(hi ? 25 : 11, (u) => at(0.795 * (1 - 2 * u), mix(low, 0.564, t), -0.008)),
      )
      b.skin(
        inset,
        (i, j) => tint(bare ? v.skin : 0x454354, 0.824 + 0.125 * sin((i * PI) / (inset[j].length - 1))),
        bare ? skin : CLOTH,
        true,
        false,
      )
      if (!bare) {
        const edge = path(hi ? 29 : 13, (t) => at(0.61 * (1 - 2 * t), 0.545, 0.001))
        thread(b, edge, 0.0064, 0x2d2936)
      }
      if (hi && !bare) {
        for (const slope of sides)
          for (let i = -7; i < 8; i++) {
            const line = path(38, (t) => [slope * (t * 1.25 + i * 0.167 - 0.6), mix(0.346, 0.545, t)])
              .filter(([a, y]) => abs(a) < gap(y) - 0.012)
              .map(([a, y]) => at(a, y, -0.005))
            if (line.length > 1) thread(b, line, 0.00145, 0x211c28, CLOTH, 4)
          }
      }
    }
    if (jacket === 'cloud' && mid) {
      // The scarlet closure folds around the opening and meets a narrow,
      // darker facing inside the coat. It shares the coat's curved hem.
      const trim = levels.map((y) => path(6, (t) => outer(-gap(y) - t * 0.075, y)))
      for (const row of trim) for (const p of row) p.z -= 0.003
      b.skin(trim, (i, j) => tint(v.obi, [1.14, 1.08, 0.96, 0.8, 0.66, 0.48][i]), CLOTH, true, false)
      const seam = trim.map((r) => r.at(-1))
      thread(b, seam, 0.0016, 0x331a2a)
      if (hi) stitches(b, seam, tint(v.obi, 1.15))
      const hemFold = path(4, (t) =>
        path(n + 1, (u) => {
          const y = hem + 0.022 * t
          return at(-gap(y) - u * (TAU - 2 * gap(y)), y, 0.0018 + 0.001 * sin(t * PI))
        }),
      )
      b.skin(hemFold, (i, j) => tint(top, j === 0 ? 0.73 : 1.04), CLOTH, true, false)
      thread(b, hemFold.at(-1), 0.0014, tint(top, 0.57))
    }
    for (let i of [0, n]) {
      const line = rings.map((r) => r[i]).filter((p) => k !== 'madara' || p.y < 0.03)
      thread(
        b,
        line,
        0.0045,
        jacket === 'cloud' || k === 'boruto' || jacket === 'double'
          ? v.obi
          : k === 'madara'
            ? tint(v.pants, 0.7)
            : tint(top, 0.65),
      )
      if (hi)
        stitches(
          b,
          line.map((p) => V(p.x + Math.sign(p.x) * 0.007, p.y, p.z - 0.003)),
          tint(k === 'madara' ? v.pants : top, 1.4),
        )
    }
  }
  if (mid) {
    const bottom = rings[0]
    thread(b, open ? bottom : [...bottom, bottom[0]], 0.0027, tint(base, 0.68))
    for (let s of sides) {
      const seam = path(hi ? 24 : 9, (t) => outer(s * (1.628 + 0.067 * sin(PI * t)), mix(hem, 0.472, t)))
      thread(b, seam, 0.002, tint(base, 0.53))
      if (hi)
        stitches(
          b,
          seam.map((p) => V(p.x + 0.002 * s, p.y, p.z - 0.004)),
          tint(base, 1.15),
        )
    }
  }
  const neck = k === 'kakashi' ? navyTone : v.skin
  b.lathe(
    0,
    0,
    0,
    [
      [0.512, 0.071, 0.063],
      [0.543, 0.063, 0.058],
      [0.556, 0.057, 0.055],
      [0.567, 0.054, 0.054],
      [0.586, 0.049, 0.051],
      [0.611, 0.047, 0.05],
      [0.658, 0.054, 0.056],
    ],
    (i, j) => tint(neck, [0.56, 0.78, 0.89, 0.92, 0.88, 0.78, 0.64][j]),
    k === 'kakashi' ? CLOTH : skin,
    v.n,
  )
  // A folded return catches light at the hem. The articulated trouser mesh
  // already reaches the waistband and follows the leg through high kicks.
  if (!open) {
    const bottom = rings[0]
    const seam = bottom.map((p) => V(p.x * 0.982, p.y - 0.002, p.z * 0.983))
    const turn = bottom.map((p) => V(p.x * 0.936, p.y + 0.006, p.z * 0.94))
    b.skin([turn, seam, bottom], (i, j) => tint(base, [0.46, 0.69, 0.88][j]), CLOTH)
    if (mid && hem < -0.054) {
      const lining = [
        turn,
        ...rings.slice(1, hi ? 6 : 3).map((r) => r.map((p) => V(p.x * 0.943, p.y + 0.003, p.z * 0.949))),
      ]
      b.skin(lining, tint(base, 0.68), CLOTH)
    }
  }
}
const navyTone = 0x22283c
function collar(b, v) {
  const { character: k, collar: style, hi, mid, top, obi } = v
  if (!style && !v.scarf) return
  const c =
    v.scarf ??
    (k === 'madara' ? v.pants : k === 'code' ? obi : k === 'jigen' ? obi : k === 'tobirama' ? 0x27252a : top)
  if (v.scarf) return wrappedScarf(b, v, c)
  const n = hi ? 52 : mid ? 24 : 12
  const short = style === 'low'
  const tall = style === 'mask' || style === 'flare'
  const hood = style === 'hood'
  const fur = style === 'fur'
  const w =
    k === 'madara'
      ? 0.087
      : short
        ? 0.078
        : fur
          ? k === 'tobirama'
            ? 0.086
            : 0.123
          : tall
            ? 0.15
            : hood
              ? 0.142
              : 0.121
  const cloud = v.jacket === 'cloud'
  const end = cloud
    ? k === 'kisame'
      ? 0.644
      : k === 'hidan'
        ? 0.633
        : 0.667
    : short
      ? 0.57
      : style === 'mask'
        ? 0.69
        : tall
          ? 0.655
          : 0.605
  const levels = [
    [0.46, 0.75, 0.73],
    [0.5, 1.08, 0.89],
    [0.528, 1, 0.95],
    [end - 0.027, 0.981, 1.0],
    [end - 0.012, 1.037, 1.14],
    [end, 1.011, 0.92],
    [end - 0.004, 0.89, 0.52],
    [end - 0.034, 0.86, 0.54],
    [0.535, 0.454, 0.48],
  ]
  const rows = levels.map(([y, r]) =>
    array(n, (i) => {
      let a = (-TAU * i) / n,
        x = sin(a),
        z = cos(a),
        t = clamp((y - 0.497) / 0.075)
      const split =
        k === 'kakashi'
          ? 0.243 + 0.267 * t
          : k === 'kiba'
            ? 0.148 + 0.55 * t
            : k === 'hidan'
              ? 0.641 + 0.322 * t
              : k === 'itachi'
                ? 0.441 + 0.286 * t
                : cloud
                  ? k === 'kisame'
                    ? 0.022 + 0.388 * t
                    : 0.101 + 0.2 * t
                  : (tall || v.jacket === 'flak') && style !== 'mask'
                    ? 0.081 + 0.13 * t
                    : 0
      if (split) {
        a = -split - (i / (n - 1)) * (TAU - 2 * split)
        x = sin(a)
        z = cos(a)
      }
      const dip = cloud ? (k === 'kisame' ? 0.033 : 0.028) : short ? 0.006 : style === 'mask' ? 0.007 : 0.045
      // Cloth gathers where the collar leaves the shoulders. Both faces of
      // the turned edge follow the same cut so the lining stays inside.
      const rise = clamp((y - 0.5) / (end - 0.5))
      const gather = sin(PI * rise) * (short ? 0.38 : 1)
      const tuck = gather * cos(4 * a + 0.72 * x - 1.8 * rise)
      const underChin = max(0, z) ** 4 * (0.32 + 0.68 * rise)
      const fold =
        0.004 * cos(a * 5 + rise * 2.8 + v.id) + 0.008 * tuck + 0.008 * rise * (1 - max(0, z)) + 0.004 * gather +
        (tall ? 0.009 * sin(2 * a + 0.41) * t : 0) +
        (hood ? 0.011 * sin(3 * a - 0.7) * t : 0) +
        (cloud ? 0.027 * t - 0.025 * clamp((0.589 - y) * 8) + 0.004 * sin(3 * a + t) : 0)
      const p = V(
        (w * r + fold) * x,
        y -
          t * max(z, 0) ** 3 * dip +
          0.006 * sin(a * 2) +
          0.005 * x +
          (cloud ? 0.021 * t * (Math.max(0, -z) - 0.51 * x * x) : 0) -
          (hood ? 0.029 * t * Math.max(z, 0) : 0),
        -(w * r * (short ? 0.86 : 0.91) + fold) * z + (hood ? 0.025 : 0.004),
      )
      p.shade = 1 + 0.135 * tuck - 0.24 * underChin - 0.16 * (1 - rise)
      return p
    }),
  )
  const split = (fur && k === 'kiba') || ((tall || v.jacket === 'flak') && style !== 'mask')
  b.skin(
    rows,
    (i, j) => tint(j >= 6 && v.jacket === 'cloud' ? 0xef3441 : c, levels[j][2] * rows[j][i].shade),
    CLOTH,
    true,
    !split,
  )
  if (mid) {
    const edge = rows[5]
    thread(b, split ? edge : [...edge, edge[0]], cloud ? 0.008 : 0.0051, cloud ? 0xcc2838 : tint(c, 0.81))
    if (split)
      for (let s of [0, n - 1])
        thread(
          b,
          rows.slice(0, k === 'hidan' || k === 'itachi' ? 7 : 9).map((r) => r[s]),
          cloud ? 0.0065 : 0.004,
          cloud ? 0xd83145 : tint(c, 0.67),
        )
    if (hi) stitches(b, rows[4], tint(c, 1.33))
    if (k === 'hinata') {
      // Thick, pale fleece on the turned edge of Hinata's hood.
      thread(b, [...edge, edge[0]], 0.014, 0xf4eee2, CLOTH, hi ? 8 : 5)
      if (hi) for (const [i, p] of edge.entries()) {
        const r = 0.013 + 0.002 * cos(7.5 * i)
        b.ball(p.x * 1.024, p.y + 0.005, p.z * 1.023, r, r, r, tint(0xf8ede3, 0.97 + 0.046 * sin(i)), CLOTH, 6)
      }
    }
    if (split)
      for (let i of [0, n - 1]) {
        const folded = rows.slice(1, 6).map((row) => row[i])
        const inner = rows
          .slice(5, 9)
          .reverse()
          .map((row) => row[i])
        inner.unshift(rows[0][i])
        b.skin([folded, inner], cloud ? obi : tint(c, 0.73), CLOTH, true, false)
      }
  }
  if (hood || k === 'kiba') hoodBack(b, v)
  if (fur) pelisse(b, v)
}

// A fur trim turns over the back of the shoulders. Both ends taper
// forward, leaving the chin clear. Tufts grow along the flow of the nap.
function pelisse(b, v) {
  const pale = v.character === 'tobirama'
  const wool = pale ? 0xe1dfd8 : 0x302b32
  const cut = pale ? 0.765 : 1.04
  const frame = (u, a, d = 0) => {
    const t = mix(cut, TAU - cut, u)
    const end = clamp(min(u, 1 - u) * 7)
    const reach = pale ? 0.157 : 0.134
    const radius = (pale ? 0.069 : 0.056) * (0.74 + 0.26 * end) + d
    const breadth = reach + radius * cos(a)
    const y = (pale ? 0.592 : 0.57) - 0.056 * cos(t) + sin(a) * radius * 1.17
    return V(sin(t) * breadth, y, -cos(t) * (breadth - 0.018) + 0.022)
  }
  const span = v.hi ? 34 : v.mid ? 21 : 10
  const count = v.hi ? 16 : v.mid ? 10 : 7
  const rows = path(span, (u) => array(count, (i) => frame(u, (TAU * i) / count)))
  b.skin(rows, (i, j) => tint(wool, 0.842 + 0.072 * sin((TAU * i) / count)), CLOTH)
  for (const u of [0, 1]) {
    const center = frame(u, 0, -0.051)
    const ring = u === 0 ? rows[0] : rows.at(-1).slice().reverse()
    for (let i = 0; i < ring.length; i++)
      b.tri(center, ring[i], ring[(i + 1) % ring.length], tint(wool, 0.915), CLOTH)
  }
  const bands = v.hi ? 7 : v.mid ? 4 : 2
  for (let layer = 0; layer < bands; layer++) {
    const n = span - (layer % 3)
    for (let i = 0; i < n; i++) {
      const sign = i < n * 0.5 ? 1 : -1
      const seed = i * 73.63 + layer * 11.41
      const t = (i + 0.44 + 0.33 * cos(seed)) / n
      const a = mix(-1.06, 2.1, layer / (bands - 1)) + 0.23 * sin(seed * 0.81)
      const length = (pale ? 0.045 : 0.034) + 0.012 * sin(seed * 0.27)
      const lean = (0.016 + 0.015 * sin(seed * 3)) * sign
      const base = frame(t, a, -0.021)
      const middle = frame(t - lean * 0.38, a, 0.007)
      const tip = frame(t - lean, a + 0.189 * cos(seed * 2), length)
      const r = (v.hi ? 0.022 : v.mid ? 0.034 : 0.041) * (0.895 + 0.148 * cos(seed * 0.67))
      const c = tint(wool, 0.931 + 0.057 * sin(seed) + 0.043 * sin(a))
      b.pipe([base, middle, tip], [r, r * 0.865, 0.00072], c, CLOTH, v.hi ? 6 : 5)
      if (v.hi && i % 2 === 0) {
        const edge = frame(t - 0.007, a + 0.08, 0.012)
        b.pipe([edge, tip], [0.007, 0.0008], tint(c, 1.05), CLOTH, 4)
      }
    }
  }
}

// Reinforced vests have separate padded scroll sleeves, shoulder straps,
// throat clasps and the spiral on the back of the lining.
function flak(b, v, at) {
  const { character: k, top, obi, hi, mid } = v
  // The waist guard is stuffed cloth. Roll its edge under the jacket
  // and set both closure seams along the curved line of the zipper.
  const roll = [
    [0.006, -0.007, 0.67],
    [0.011, 0.011, 0.79],
    [0.023, 0.022, 0.97],
    [0.039, 0.027, 1],
    [0.075, 0.029, 1],
    [0.103, 0.026, 1.04],
    [0.124, 0.016, 0.95],
    [0.132, 0.007, 0.76],
    [0.129, -0.006, 0.62],
  ]
  const levels = hi ? roll : roll.filter((r, i) => i % 2 === 0)
  const padding = levels.map(([y, r]) =>
    path(hi ? 57 : mid ? 29 : 13, (t) => {
      const a = TAU * (0.5 - t)
      const p = at(a, y, r * 0.84 - 0.004 * Math.max(0, cos(5 * a - 0.8)) ** 12)
      p.y -= 0.012 * cos(a) + 0.005 * sin(a)
      return p
    }),
  )
  b.skin(padding, (i, j) => tint(top, levels[j][2] * padding[j][i].shade), CLOTH, true, false)
  if (mid) {
    thread(b, padding[hi ? 2 : 1], 0.0025, tint(obi, 0.81))
    thread(b, padding.at(-3), 0.002, tint(obi, 0.82))
    const center = padding.map((row) => row[(row.length - 1) / 2])
    thread(b, center, 0.003, tint(obi, 0.7))
    if (hi)
      for (let s of sides)
        stitches(
          b,
          center.map((p) => V(p.x + s * 0.007, p.y, p.z - 0.001)),
          tint(top, 1.18),
        )
  }
  for (let s of sides) {
    if (k !== 'minato') jacketShoulder(b, v, s)
    if (mid) {
      // Front darts flow outwards under each arm and end at a reinforced
      // lower pocket. Their position follows the waist padding below.
      const dart = path(hi ? 21 : 10, (t) =>
        at(s * (0.718 + 0.426 * t + 0.113 * sin(t * PI)), 0.113 + 0.317 * t, 0.003),
      )
      thread(b, dart, 0.0022, tint(obi, 0.78))
      if (hi)
        stitches(
          b,
          dart.map((p) => V(p.x + s * 0.003, p.y, p.z - 0.004)),
          tint(top, 1.18),
        )
      const lip = path(hi ? 23 : 9, (t) => at(s * (0.132 + 0.653 * t), 0.224 + 0.022 * t, 0.004))
      thread(b, lip, 0.006, tint(obi, 0.76))
      thread(
        b,
        lip.map((p) => V(p.x, p.y + 0.004, p.z - 0.002)),
        0.0052,
        tint(top, 1.064),
      )
      if (hi)
        stitches(
          b,
          lip.map((p) => V(p.x, p.y + 0.009, p.z - 0.002)),
          tint(top, 1.24),
        )
    }
    if (k === 'konohamaru' || k === 'yamato' || k === 'minato') continue
    for (let j = 0; j < 3; j++) fieldPocket(b, v, at, s, j)
  }
  if (mid) {
    const coil = path(hi ? 64 : 34, (t) =>
      at(PI + (0.544 - 0.45 * t) * cos(t * 14.15), 0.352 + (0.085 - 0.071 * t) * sin(t * 14.15), 0.012),
    )
    thread(b, coil, 0.013, red)
    thread(
      b,
      coil.map((p) => V(p.x, p.y, p.z + 0.009)),
      0.0054,
      0xd95140,
    )
  }
}
function fastening(b, v, at) {
  const { character: k, jacket, hi, mid, top, obi } = v
  const base = jacket === 'flak' ? 0.102 : k === 'sai' ? 0.246 : v.hem + 0.009
  const end = 0.518
  const tape = tint(top, 0.53)
  const metal = k === 'obito' || k === 'denki' ? obi : 0x9c968e
  const seam = path(hi ? 41 : mid ? 18 : 9, (t) => at(0, mix(base, end, t), 0.008))
  thread(b, seam, jacket === 'flak' ? 0.012 : 0.007, tape, leather)
  if (mid) {
    thread(
      b,
      seam.map((p) => V(p.x, p.y, p.z - 0.005)),
      0.0037,
      metal,
      METAL,
    )
    if (hi)
      for (let f of sides) {
        stitches(
          b,
          seam.map((p) => V(f * 0.011, p.y, p.z + 0.001)),
          tint(top, 1.32),
        )
        for (let i = 0; i < seam.length - 1; i++) {
          const p = seam[i]
          b.box(p.x + f * 0.004, p.y + f * 0.002, p.z - 0.007, 0.006, 0.0037, 0.0026, metal, 0.0006, METAL)
        }
      }
    const p = at(0, 0.485, 0.018)
    b.place(p.x, p.y, p.z, [0.38, 0, 0], () => {
      b.box(0, 0, 0, 0.016, 0.027, 0.009, metal, 0.003, METAL)
      b.ring(0, -0.018, -0.007, 0.008, 0.014, 0.003, metal, METAL, 16)
    })
  }
}
// Cloud contours are sampled in the fabric parameter space rather than
// on a flat decal. The embroidery stays wrapped round the side and back.
function cloud(b, v, at, a, y, size, slope = 0) {
  // Sample the outline and internal curl once in the garment chart.
  // Concentric rings bend the embroidery over each ridge of the wool.
  const k = 1 / (0.172 + max(-y, 0) * 0.186)
  const point = (x, h, d = 0) =>
    at(
      a - (x * cos(slope) + h * sin(slope)) * size * k,
      y + (-x * sin(slope) + h * cos(slope)) * size,
      0.008 + d,
    )
  const cubics = [
    [
      [-1.28, -0.056],
      [-1.222, 0.101],
      [-1.095, 0.185],
      [-0.858, 0.22],
    ],
    [
      [-0.858, 0.22],
      [-0.739, 0.542],
      [-0.465, 0.591],
      [-0.217, 0.481],
    ],
    [
      [-0.217, 0.481],
      [0.025, 0.905],
      [0.705, 0.85],
      [0.706, 0.398],
    ],
    [
      [0.706, 0.398],
      [1.041, 0.47],
      [1.2, 0.245],
      [1.19, 0.084],
    ],
    [
      [1.19, 0.084],
      [1.173, -0.163],
      [0.968, -0.293],
      [0.776, -0.204],
    ],
    [
      [0.776, -0.204],
      [0.538, -0.649],
      [-0.03, -0.671],
      [-0.314, -0.472],
    ],
    [
      [-0.314, -0.472],
      [-0.657, -0.53],
      [-0.847, -0.31],
      [-0.869, -0.099],
    ],
    [
      [-0.869, -0.099],
      [-0.987, -0.092],
      [-1.118, -0.098],
      [-1.28, -0.056],
    ],
  ]
  function curve([p, q, r, s], t) {
    const u = 1 - t
    return [0, 1].map((i) => u ** 3 * p[i] + 3 * t * u * u * q[i] + 3 * t * t * u * r[i] + t * t * t * s[i])
  }
  const contour = cubics
    .flatMap((seg) => array(v.hi ? 10 : v.mid ? 6 : 3, (i) => curve(seg, i / (v.hi ? 10 : v.mid ? 6 : 3))))
    .reverse()
  const hat = path(v.hi ? 15 : v.mid ? 6 : 3, (t) =>
    contour.map(([x, h]) => {
      const f = 0.003 + 0.997 * t
      return point(f * x, 0.048 + f * (h - 0.048), 0.00095 * (1 - t))
    }),
  )
  const center = point(0, 0.048, 0.00096)
  for (let i = 0; i < hat[0].length; i++)
    b.tri(center, hat[0][i], hat[0][(i + 1) % hat[0].length], v.obi, CLOTH)
  b.skin(hat, (i, j) => tint(v.obi, hat[j][i].shade * (j === hat.length - 1 ? 0.74 : 1.24)), CLOTH)
  const chalk = 0xfff0d7
  const rim = hat.at(-1)
  thread(b, [...rim, rim[0]], v.hi ? 0.00565 : 0.0058, chalk, CLOTH, v.hi ? 6 : 4)
  if (!v.mid) return
  const coil = path(42, (t) => {
    const u = t * PI * 2.39
    return point(-0.53 + (0.313 - 0.277 * t) * cos(u), 0.116 + (0.34 - 0.298 * t) * sin(u), 0.0031)
  })
  thread(b, coil, 0.0044, chalk)
  const curl = path(19, (t) =>
    point(
      ...curve(
        [
          [0.758, -0.209],
          [0.939, 0.19],
          [0.372, 0.244],
          [0.384, -0.008],
        ],
        t,
      ),
      0.0031,
    ),
  )
  thread(b, curl, 0.0042, chalk)
}
function baldric(b, v, at) {
  // Samehada's weathered shoulder belt, with a folded return through
  // a two-bar metal adjuster. Its width is measured across the strap.
  const p = (u, t, lift = 0) => {
    const a = -1.38 + 2.52 * t + u * 0.098
    const y = 0.015 + 0.505 * t - u * 0.024
    return at(a, y, 0.023 + lift + 0.0035 * (1 - u * u))
  }
  const strap = (lo, hi, d, c) => {
    const belt = path(v.hi ? 32 : v.mid ? 15 : 7, (t) => path(7, (u) => p(1 - 2 * u, mix(lo, hi, t), d)))
    b.skin(belt, (i, j) => tint(c, belt[j][i].shade * (i === 0 || i === 6 ? 0.77 : 1)), leather, true, false)
    if (v.mid)
      for (let s of sides) {
        const seam = path(25, (t) => p(s, mix(lo, hi, t), d))
        thread(b, seam, 0.0034, tint(c, 0.67), leather)
        if (v.hi)
          stitches(
            b,
            path(25, (t) => p(s * 0.795, mix(lo, hi, t), d + 0.0015)),
            tint(c, 1.42),
          )
      }
  }
  strap(0, 1, 0, 0x977052)
  if (!v.mid) return
  strap(0.305, 0.508, 0.005, 0xa8825c)
  const rail = (u, t, w, z) =>
    thread(
      b,
      path(8, (f) => p(mix(u, w, f), mix(t, z, f), 0.011)),
      0.0052,
      0xa5aaa7,
      METAL,
      7,
    )
  for (const s of sides) rail(1.13 * s, 0.433, 1.13 * s, 0.55)
  for (const t of [0.433, 0.492, 0.55]) rail(1.12, t, -1.12, t)
  const q = p(0, 0.34, 0.011)
  b.ball(q.x, q.y, q.z, 0.007, 0.007, 0.005, 0xa49d94, METAL, 8)
}
function overlap(b, v, at) {
  const { character: k, obi, top } = v
  const monk = v.jacket === 'monk'
  if (monk) {
    panel(
      b,
      v,
      (u, t) => {
        const low = v.hem,
          high = 0.548 - 0.401 * (u * 0.79)
        const a = -1.05 + u * 2.35
        return at(a, mix(low, high, t), 0.009)
      },
      k === 'danzo' ? v.pants : obi,
      CLOTH,
      21,
      26,
    )
    if (k === 'danzo') band(b, v, at, -0.303, 0.71, v.pants, 0.018)
  }
  const shade =
    k === 'neji'
      ? 0xbebaaf
      : k === 'roshi'
        ? 0x2c2641
        : k === 'utakata'
          ? 0x394775
          : k === 'mitsuki'
            ? 0xf1eddf
            : k === 'jigen'
              ? 0xe9e9e9
              : k === 'tsunade'
                ? 0x999381
                : k === 'haku'
                  ? 0xf2e5c4
                  : k === 'chiriku'
                    ? obi
                    : k === 'temari'
                      ? 0x706998
                      : tint(top, 0.834)
  const low = k === 'jigen' ? 0.31 : k === 'tsunade' ? 0.358 : 0.387
  // Return both lapels around the nape, instead of ending in an
  // exposed cross-section next to the neck. The insert tucks under it.
  const neckline = (a, y, d) => {
    const p = at(a, y, d)
    const blend = clamp((y - 0.514) / 0.044)
    const radius = 0.073 + d
    p.lerp(V(radius * sin(a), y, -0.81 * radius * cos(a)), blend * blend)
    return p
  }
  const inset = (u, t) => {
    const a = (u - 0.5) * max(0.004, t) * 0.848
    const p = neckline(a, mix(low, 0.556, t), 0.012)
    const fade = clamp((t - 0.88) / 0.12)
    return p.lerp(V(0.063 * sin(a), 0.574, -0.053 * cos(a)), fade ** 3)
  }
  panel(
    b,
    v,
    inset,
    k === 'mitsuki' ? 0x3c6087 : v.jacket === 'ramen' ? chalk : v.skin,
    k === 'mitsuki' || v.jacket === 'ramen' ? CLOTH : skin,
    10,
    12,
  )
  const stand = path(v.hi ? 10 : 5, (t) =>
    path(v.hi ? 41 : 21, (u) => {
      const a = (PI - 0.37) * (2 * u - 1) + PI
      const radius = mix(0.097, 0.071, t)
      return V(radius * sin(a), 0.533 + t * 0.043 - clamp(cos(a)) * 0.014, -0.89 * radius * cos(a))
    }),
  )
  b.skin(stand, shade, CLOTH, true, false)
  if (v.mid) thread(b, stand.at(-1), 0.0023, tint(shade, 0.74))
  for (let s of sides) {
    const angle = s < 0 ? 0.41 : 0.47
    broadFold(
      b,
      v,
      neckline,
      s < 0 ? -0.44 : 0.115,
      -angle * s,
      s < 0 ? (k === 'tsunade' ? 0.198 : k === 'chocho' ? 0.178 : k === 'neji' ? 0.093 : 0.117) : low - 0.023,
      0.562,
      0.295,
      shade,
      s < 0 ? 0.023 : 0.014,
      0.066,
    )
  }
}
function knot(b, v, at) {
  const { character: k, belt, obi, mid, hi } = v
  const c = k === 'obito' ? 0xe3ded3 : k === 'jigen' ? 0x9c3139 : k === 'nagato' ? 0x594743 : obi
  const y =
    k === 'kabuto'
      ? 0.237
      : k === 'chocho'
        ? 0.178
        : k === 'sumire'
          ? 0.14
          : k === 'tsunade'
            ? 0.239
            : k === 'neji'
              ? 0.093
              : 0.117
  const h =
    k === 'kabuto'
      ? 0.135
      : k === 'obito'
        ? 0.031
        : k === 'nagato'
          ? 0.045
          : belt === 'plate'
            ? 0.06
            : belt === 'sash'
              ? 0.103
              : 0.077
  const tilt = k === 'rin' ? 0.042 : k === 'danzo' ? 0.013 : 0.003
  if (belt === 'rope') {
    for (let i = 0; i < 3; i++) {
      const p = path(hi ? 168 : mid ? 75 : 33, (t) => {
        const phase = (k === 'bee' ? 18 : 22) * TAU * t + (i * TAU) / 3
        return at(t * TAU, y + 0.013 * cos(phase), 0.034 + 0.013 * sin(phase))
      })
      thread(b, p, k === 'bee' ? 0.012 : 0.022, tint(c, 0.93 + 0.07 * i), CLOTH, hi ? 10 : 6)
    }
    if (k === 'orochimaru') {
      function braid(control, turns, radius) {
        if (!mid) return thread(b, path(16, control), radius, c)
        const n = hi ? turns * 9 + 1 : turns * 5 + 1
        for (let i = 0; i < 3; i++) {
          const strand = path(n, (t) => {
            const dir = control(min(1, t + 0.002))
              .sub(control(max(0, t - 0.002)))
              .normalize()
            const side = V(-dir.y, dir.x, 0).normalize()
            const phase = TAU * (turns * t + i / 3)
            const p = control(t).addScaledVector(side, radius * 0.395 * cos(phase))
            p.z += radius * 0.395 * sin(phase)
            return p
          })
          thread(b, strand, radius * 0.66, tint(c, 0.87 + 0.088 * i), CLOTH, hi ? 7 : 4)
        }
      }
      for (let s of sides) {
        braid(
          (t) =>
            V(
              s * 0.206 * sin(PI * t),
              0.115 + 0.084 * sin(t * TAU) + 0.014 * s * sin(t * PI),
              0.188 + 0.04 * sin(t * PI),
            ),
          10,
          0.032,
        )
        const first = b.p.length
        const fall = (t) =>
          V(
            s * (0.012 + 0.096 * t + 0.024 * sin(PI * t)),
            0.112 - (0.288 + 0.018 * s) * t,
            0.202 + 0.038 * t + 0.016 * sin(t * PI),
          )
        braid(fall, 6, 0.029)
        const tip = fall(1)
        b.lathe(
          tip.x,
          tip.y,
          tip.z,
          [
            [-0.017, 0.026],
            [-0.015, 0.031],
            [0.01, 0.03],
            [0.013, 0.028],
          ],
          (i, j) => tint(c, [0.57, 0.82, 0.73, 0.46][j]),
          CLOTH,
          hi ? 17 : 9,
        )
        if (mid) (b.swingTails ??= []).push({ first, end: b.p.length, s })
      }
      b.ball(0, 0.125, 0.224, 0.057, 0.046, 0.039, tint(c, 1.16), CLOTH, hi ? 18 : 10)
    }
    return
  }
  band(b, v, at, y, h, c, k === 'nagato' ? 0.032 : 0.021, tilt, belt === 'plate' ? leather : CLOTH)
  if ((belt === 'sash' || belt === 'tie') && k !== 'nagato') {
    if (mid)
      for (let j of [-0.25, 0.25])
        band(b, v, at, y + j * h, h * 0.271, tint(c, j < 0 ? 1.056 : 0.898), 0.024, tilt + 0.005 * sin(j * 8))
  }
  const p = at(0, y, 0.024)
  if (belt === 'plate') {
    b.box(p.x, y, p.z, 0.122, 0.05, 0.012, silver, 0.004, METAL)
    if (mid) {
      for (let i of [-1, 1])
        for (let s of sides)
          b.ball(0.049 * i, y + 0.013 * s, p.z - 0.007, 0.0036, 0.0036, 0.002, ironTone, METAL, 6)
      if (k !== 'suigetsu') leafMark(b, p.z - 0.008, y, 0.82)
    }
  } else if (belt === 'tie' && k !== 'obito' && k !== 'karin') {
    const rear = k === 'rin' || k === 'haku' || v.jacket === 'ramen'
    const a = rear ? 2.445 : 0.614,
      pin = at(a, y + tilt * sin(a), 0.024)
    cordedKnot(b, v, pin, c, rear, k === 'temari' || k === 'rin' || k === 'haku' ? 0.432 : 0.173)
  } else if (belt === 'seal') {
    b.ball(0, y, p.z, 0.068, 0.063, 0.012, 0xc8ae83, CLOTH, 16)
    b.ring(0, y, p.z - 0.011, 0.055, 0.051, 0.004, ironTone, CLOTH, 20)
    flame(b, p.z - 0.018, y, ironTone)
  }
}
const ironTone = 0x30313c
function leafMark(b, z, y, f) {
  b.pipe(
    path(20, (t) =>
      V(0.015 * f * (0.5 + t) * sin(-10 * t), y + 0.015 * f * (0.5 + t) * 0.74 * cos(10 * t), z),
    ),
    0.0023,
    ironTone,
  )
  b.pipe(
    [V(-0.011 * f, y + 0.008 * f, z), V(-0.024 * f, y - 0.013 * f, z), V(0.008 * f, y - 0.013 * f, z)],
    0.0024,
    ironTone,
  )
}
function flame(b, z, y, c) {
  for (let stroke of [
    [
      [-0.025, 0.018],
      [-0.02, 0.002],
    ],
    [
      [0.028, 0.024],
      [0.015, 0.009],
    ],
    [
      [0.002, 0.033],
      [0, 0.008],
      [-0.008, -0.014],
      [-0.033, -0.028],
    ],
    [
      [0.001, 0.003],
      [0.009, -0.013],
      [0.032, -0.029],
    ],
  ]) {
    thread(
      b,
      stroke.map(([x, h]) => V(x, h + y, z)),
      0.005,
      c,
    )
  }
}

function emblem(b, v, at, a, y, w, h, kind) {
  if (kind === 'kanji') return housePatch(b, v, at, a, y, w, h)
  const p = at(a, y, v.jacket === 'mantle' ? 0.031 : 0.014)
  b.place(p.x, p.y, p.z, -a, () => {
    if (kind === 'fan') {
      b.ball(0, 0, 0, w, h, 0.005, red, CLOTH, 18)
      b.ball(0, -0.44 * h, -0.004, w * 0.887, h * 0.501, 0.003, 0xe9dfca, CLOTH, 16)
      b.box(0, -h, -0.004, w * 0.282, h * 1.092, 0.007, 0xe9dfca, 0.002, CLOTH)
    } else if (kind === 'moon') {
      b.ball(0, 0, 0, w, h, 0.006, chalk, CLOTH, 24)
      b.ball(0, 0, -0.004, w * 0.92, h * 0.91, 0.006, 0xb4607d, CLOTH, 24)
      {
        const sector = path(17, (t) => V(w * 0.91 * sin(PI * t), h * 0.91 * cos(PI * t), -0.011))
        for (let i = 1; i < sector.length; i++) b.tri(V(0, 0, -0.011), sector[i - 1], sector[i], gold, CLOTH)
      }
    } else if (kind === 'medallion') {
      b.ball(0, 0, 0, w, h, 0.009, steelTone, METAL, 16)
      b.ring(0, 0, -0.007, w * 0.754, h * 0.756, 0.0036, ironTone, METAL, 16)
      thread(
        b,
        [V(-w * 0.4, h * 0.3, -0.011), V(0, -h * 0.5, -0.011), V(w * 0.4, h * 0.29, -0.011)],
        0.0037,
        ink,
      )
    }
  })
}
const steelTone = 0x9c9b9f
function cape(b, v) {
  const { character: k, cape: c, obi } = v
  const size = k === 'jura' ? 0.61 : k === 'hidari' ? 0.51 : 1
  const rows = panel(
    b,
    v,
    (u, t) => {
      const angle = (u - 0.5) * (3.62 + 0.51 * t)
      const sweep = 1 - t,
        edge = cos(angle)
      const fold = sin(9 * angle + 3 * sweep) + 0.39 * cos(14 * angle + 2 * sweep)
      const x = (v.shoulder + 0.035 + 0.237 * sweep + 0.016 * fold) * sin(angle)
      const y = 0.53 - sweep * size * (1.106 + 0.075 * sin(3 * angle)) + 0.028 * cos(6 * angle) * sweep
      // Both layers stay within the drape range, including the centre
      // fold, so the high-kick animation cannot tear the lining.
      const z = (0.122 + 0.191 * sweep) * edge + 0.078 + 0.029 * edge * fold
      const p = V(x, y, z)
      p.shade = 1 + 0.096 * fold - 0.097 * t
      return p
    },
    c,
    CLOTH,
    41,
    20,
  )
  const lining = rows.map((row) => row.map((p) => V(p.x * 0.979, p.y, p.z - 0.009)))
  b.skin(lining, obi, CLOTH, true, false)
  for (let s of [0, rows[0].length - 1])
    thread(
      b,
      rows.map((r) => r[s]),
      0.005,
      tint(c, 0.6),
    )
  if (v.mid) thread(b, rows[0], 0.0035, tint(c, 0.7))
}
function skirt(b, v, at) {
  const { character: k, skirt: y, pants, hi, mid } = v
  const c = k === 'sumire' ? v.top : pants
  const n = hi ? 64 : mid ? 32 : 14
  const rows = path(hi ? 13 : 7, (t) =>
    array(n, (i) => {
      const a = (-TAU * i) / n
      const tuck = (1 - t) * (0.013 * cos(12 * a) + 0.006 * sin(7 * a + 0.9))
      const layer = mix(y, 0.055, t)
      const below = clamp((v.hem - layer) * 10)
      const p = at(a, layer, mix(-0.018, 0.009 + 0.021 * (1 - t) + tuck, below))
      if (k === 'himawari') p.y += 0.007 * cos(a * 7) * (1 - t)
      return p
    }),
  )
  b.skin(rows, (i, j) => tint(c, 0.935 + 0.066 * cos((12 * i * TAU) / n) - 0.096 * (j === 0)), CLOTH)
  loopRim(b, rows[0], 0.0039, tint(c, 0.647))
  if (k === 'himawari') {
    for (let j = 1; j <= 2; j++) {
      const hem = rows.map((r) => r.map((p) => V(p.x * 1.034, p.y + 0.043 * j, p.z * 1.042)))
      b.skin(hem.slice(0, Math.ceil(hem.length * 0.32)), j === 1 ? 0xf696a1 : chalk, CLOTH)
      loopRim(b, hem[0], 0.005, tint(c, 1.14))
    }
  }
}
function loopRim(b, r, w, c) {
  thread(b, [...r, r[0]], w, c)
}
function pouch(b, v, at) {
  const p = at(2.7, 0.046, 0.026)
  b.place(p.x, p.y, p.z, 0.417, () => {
    for (const x of [-0.037, 0.037]) {
      b.box(x, 0.028, -0.032, 0.027, 0.063, 0.05, 0x382d2e, 0.008, leather)
    }
    b.box(0, 0, 0, 0.136, 0.099, 0.063, 0x463832, 0.018, leather)
    b.box(0, 0.021, 0.029, 0.134, 0.063, 0.029, 0x715648, 0.012, leather)
    if (v.mid) {
      b.box(0, 0.007, 0.044, 0.024, 0.069, 0.012, 0x573928, 0.004, leather)
      b.ball(0, -0.012, 0.051, 0.006, 0.006, 0.003, gold, METAL, 8)
      if (v.hi)
        stitches(
          b,
          [V(-0.059, 0.047, 0.046), V(-0.059, 0.002, 0.046), V(0.059, 0.002, 0.046), V(0.059, 0.047, 0.046)],
          0xb49978,
        )
    }
  })
}
// The leaf guard is worn loose at the throat, between the collar
// cords. The rolled edge and all six studs follow the bent sheet.
function neckGuard(b, v) {
  const scarf = [
    [0.508, 0.097, 0.139],
    [0.518, 0.114, 0.142],
    [0.553, 0.102, 0.124],
    [0.574, 0.089, 0.113],
    [0.578, 0.075, 0.084],
  ]
  b.lathe(
    0,
    0,
    0,
    scarf,
    (i, j) => tint(0x282b49, [0.65, 0.93, 1, 1.08, 0.7][j]),
    CLOTH,
    v.n,
    (p, a, j) => {
      p.y += 0.006 * cos(a * 3 + 1) - clamp(cos(a)) * 0.005
    },
  )
  const at = (u, t, lift = 0) => {
    const x = 2 * u - 1
    return V(
      0.062 * x * (1 - 0.051 * (2 * t - 1) ** 6),
      0.512 + 0.056 * t + 0.004 * x * x,
      -0.151 + 0.021 * t + 0.012 * x * x - lift,
    )
  }
  const plate = path(v.hi ? 9 : 5, (t) => path(v.hi ? 23 : 11, (u) => at(u, t)))
  b.skin(plate, (i, j) => tint(0xb4b5c3, 0.92 + 0.086 * sin(i * 0.24 + j * 0.61)), METAL, true, false)
  if (!v.mid) return
  const rim = [
    ...plate[0],
    ...plate.slice(1).map((r) => r.at(-1)),
    ...plate.at(-1).slice(0, -1).reverse(),
    ...plate
      .slice(0, -1)
      .reverse()
      .map((r) => r[0]),
  ]
  thread(b, rim, 0.00155, 0x353544, METAL)
  for (const u of [0.087, 0.913])
    for (const t of [0.207, 0.5, 0.793]) {
      const p = at(u, t, 0.001)
      b.ball(p.x, p.y, p.z, 0.0028, 0.0028, 0.0018, 0x535360, METAL, 6)
    }
  const mark = path(29, (t) => {
    const a = 1.4 - t * 10.77
    return at(0.497 + 0.134 * t * cos(a), 0.49 + 0.241 * t * sin(a), 0.0018)
  })
  mark.push(at(0.708, 0.253, 0.0018), at(0.497, 0.253, 0.0018))
  thread(b, mark, 0.0022, 0x2c2936, METAL)
  thread(b, [at(0.411, 0.658, 0.0018), at(0.322, 0.753, 0.0018)], 0.0022, 0x2c2936, METAL)
}

function meshCollar(b, v, at) {
  const low = 0.446,
    high = 0.558
  const neck = (a, y, d) => at(a, y, d)
  const backing = path(v.hi ? 13 : 7, (t) =>
    path(v.hi ? 24 : 9, (u) => neck((u - 0.5) * 0.691, mix(low, high, t), -0.003)),
  )
  b.skin(backing, 0x5e5960, CLOTH, true, false)
  if (v.mid) {
    for (const s of sides)
      for (let j = -5; j <= 5; j++) {
        const lattice = path(19, (t) => [s * (j * 0.113 + (t - 0.5) * 0.711), mix(low, high, t)])
          .filter(([a]) => abs(a) < 0.344)
          .map(([a, y]) => neck(a, y, -0.0007))
        if (lattice.length > 1) thread(b, lattice, 0.0012, 0x28222f, CLOTH, 4)
      }
  }
  for (const [y, c] of [
    [low, 0x565442],
    [high, 0x392f3d],
  ]) {
    const edge = path(16, (t) => neck((t - 0.5) * 0.684, y, 0.0002))
    thread(b, edge, 0.0062, c)
  }
}
function signature(b, v, at) {
  const { top, obi, character: k, mid, hi } = v
  const sash = (a, f, w, c, r = 0.022) => broadFold(b, v, at, a, f, 0.031, 0.527, w, c, r)
  const disk = (a, y, r, c) => {
    const p = at(a, y, 0.019)
    b.ball(p.x, p.y, p.z, r, r, r * 0.49, c, METAL, mid ? 12 : 6)
  }
  switch (k) {
    case 'shino':
    case 'amado':
    case 'hinata':
    case 'kiba':
    case 'shikadai':
    case 'denki':
      for (let s of sides) {
        const c = tint(top, 0.818)
        const p0 = k === 'shino' ? -0.049 : 0.044
        const points = path(12, (t) => at(s * (0.48 + t * 0.398), p0 + 0.121 * t, 0.005))
        thread(b, points, 0.006, c)
        if (hi)
          stitches(
            b,
            points.map((p) => V(p.x + s * 0.007, p.y, p.z)),
            tint(top, 1.19),
          )
      }
      if (k === 'hinata') {
        // The sleeves continue into pale raglan panels. Each welt curves
        // down to the pocket opening and ends under the gathered hem.
        for (const s of sides) {
          const yoke = panel(b, v, (u, t) => {
            const a = 0.92 - 0.564 * t + 0.078 * sin(t * PI)
            return at(s * mix(a, PI - a, u),
              0.295 + 0.234 * t + 0.041 * sin(PI*u) * (1-t), 0.008 + 0.007 * sin(t * PI))
          }, 0xe9e5e9, CLOTH, 18, 15)
          if (mid) {
            thread(b, yoke[0], 0.005, 0x594872)
            thread(b, yoke.map(r => r[0]), 0.0045, 0x715672)
            const slit = path(hi ? 17 : 9, t => at(s*(0.48 + 0.398*t), 0.044 + 0.121*t, 0.009))
            thread(b, slit, 0.011, 0x46344e)
            thread(b, slit.map(p => V(p.x - 0.006*s, p.y + 0.003, p.z - 0.005)), 0.009, 0xc3acda)
          }
        }
        band(b, v, at, 0.016, 0.045, tint(top, 0.74), 0.009)
        neckGuard(b, v)
      }
      if (k === 'shikadai' || k === 'amado')
        for (let j = 0; j < 5; j++) disk(0.072, 0.144 + j * 0.081, 0.0065, obi)
      if (k === 'denki') band(b, v, at, 0.016, 0.023, obi, 0.009)
      break
    case 'matsuri':
      // Four curved lengths of the scarf. The front pair twists up over the
      // shoulders and the lower pair falls just behind each arm.
      for (let s of sides) {
        for (let i = 0; i < 2; i++) {
          const rise = i === 1 ? 0.06 : 0.197,
            reach = i === 1 ? 0.428 : 0.558,
            fall = i === 1 ? 0.89 : 0.649
          const wings = panel(
            b,
            v,
            (u, t) => {
              const r = t * PI * 0.649
              const w = (0.047 + 0.038 * sin(PI * t)) * (1 - 0.99 * t ** 3.6) * (2 * u - 1)
              const x = 0.047 + reach * sin(r) + w * sin(r)
              const y = 0.526 + sin(PI * t) * rise - t * t * fall + s * 0.054 * sin(PI * t) + w * cos(r)
              const z = 0.066 + 0.216 * t + 0.136 * i * sin(PI * t) + 0.024 * sin(PI * u) + 0.033 * sin(t * 5)
              return V(x * s, y, z)
            },
            i === 1 ? tint(obi, 0.87) : v.scarf,
            CLOTH,
            9,
            24,
          )
          if (mid)
            for (let edge of [0, wings[0].length - 1])
              thread(
                b,
                wings.map((row) => row[edge]),
                0.0028,
                tint(obi, 0.67),
              )
        }
        if (mid)
          for (let j = 0; j < 12; j++) disk(s * (j < 7 ? 0.541 : 0.766), 0.019 + 0.039 * j, 0.0036, steelTone)
      }
      break
    case 'anko':
      panel(b, v, (u, t) => at((u - 0.5) * 1.32, t * 0.539, 0.009), 0xb29887, CLOTH, 20, 19)
      if (mid)
        for (let s of sides) {
          for (let j = -15; j <= 16; j++) {
            const points = path(42, (t) => [s * (j * 0.159 + t * 3.23 - 1.45), t * 0.512 + 0.016])
              .filter((p) => abs(p[0]) < 0.649)
              .map(([a, y]) => at(a, y, 0.012))
            if (points.length >= 2) thread(b, points, 0.00173, 0x45323a, CLOTH, 4)
          }
          welt(b, v, at, 0.668 * s, 0.015, 0.704 * s, 0.517, 0.374, top, 0.021, true)
        }
      const skirt = panel(
        b,
        v,
        (u, t) => at((u - 0.5) * 1.416, mix(-0.187 + 0.074 * u, 0.097, t), -0.009),
        0x6a483d,
        leather,
        19,
        12,
      )
      thread(b, skirt[0], 0.004, 0x49332b, leather)
      band(b, v, at, 0.091, 0.077, 0x583f35, 0.018)
      break
    case 'choji':
      emblem(b, v, at, 0, 0.328, 0.085, 0.088, 'kanji')
      break
    case 'kankuro':
      emblem(b, v, at, 0, 0.241, 0.077, 0.081, 'moon')
      break
    case 'bee':
      sash(-0.791, 0.91, 0.439, 0xd3c6b7)
      band(b, v, at, 0.213, 0.049, 0xbeb8aa, 0.012, -0.059)
      break
    case 'kisame':
      baldric(b, v, at)
      break
    case 'shisui':
    case 'sai':
    case 'inojin':
      sash(-0.99, 0.968, 0.291, k === 'shisui' ? obi : 0x49332b)
      if (k === 'sai' || k === 'inojin') sash(0.906, -1, 0.193, 0x6a483d, 0.039)
      if (k === 'shisui') emblem(b, v, at, PI, 0.391, 0.046, 0.045, 'fan')
      break
    case 'obito':
      band(b, v, at, 0.155, 0.029, obi, 0.006)
      if (mid) emblem(b, v, at, PI, 0.376, 0.049, 0.051, 'fan')
      break
    case 'sarada':
      if (mid) emblem(b, v, at, PI, 0.373, 0.046, 0.047, 'fan')
      break
    case 'tsunade':
      overlap(b, v, at)
      panel(b, v, (u, t) => at((u - 0.5) * 0.81, mix(0.156, 0.235, t), 0.029), obi)
      emblem(b, v, at, PI, 0.345, 0.098, 0.103, 'kanji')
      break
    case 'neji': {
      // Crossing silk layers and two hanging ends at the left hip.
      const sash = panel(b, v, (u,t) => at((u-0.5)*TAU, 0.081+0.036*t+0.021*sin((u-0.5)*TAU), 0.032),
        0x483e4a, CLOTH, 34, 6)
      if (mid) thread(b, sash.at(-1), 0.003, 0x221f29)
      for (const s of sides) {
        const fall = panel(b, v, (u,t) => {
          const p = at(-0.74 + t*s*0.19 + (u-0.5)*0.239, 0.095 - t*(0.189+s*0.018), 0.04 + 0.009*s)
          p.z -= 0.017 * sin(t*PI)
          p.shade = 0.83 + 0.135*sin(u*PI)
          return p
        }, 0x393241, CLOTH, 7, 12)
        if (mid) thread(b, fall.at(-1), 0.003, 0x171828)
      }
      const p = at(-0.74, 0.086, 0.048)
      b.place(p.x, p.y, p.z, [0,0.61,0.21], () => b.box(0,0,0,0.067,0.048,0.044,0x443746,0.012,CLOTH))
      break
    }
    case 'jiraiya':
      meshCollar(b, v, at)
      for (let s of sides) {
        disk(0.583 * s, 0.412, 0.026, 0xe5bc63)
        disk(0.594 * s, 0.269, 0.026, 0xe5bc63)
      }
      break
    case 'orochimaru':
      for (let s of sides) {
        const grid = panel(
          b,
          v,
          (u, t) => at((u - 0.5) * (1.29 + 0.752 * t) + PI * (s < 0 ? 1 : 0), mix(v.hem, 0.537, t), 0.018),
          top,
          CLOTH,
          22,
          25,
        )
        thread(b, grid[0], 0.004, tint(top, 0.67))
      }
      break
    case 'code':
    case 'boro':
    case 'koji':
    case 'deepa':
    case 'delta':
    case 'victor':
    case 'daemon':
      emblem(b, v, at, k === 'daemon' ? 0 : 0.231, 0.438, 0.026, 0.026, 'medallion')
      if (k === 'code')
        for (let s of sides) welt(b, v, at, 0.036 * s, 0.227, 0.449 * s, 0.528, 0.095, obi, 0.012)
      break
    case 'hidan':
    case 'itachi': {
      const hidan = k === 'hidan'
      const chain = (t) =>
        at(0.444 * (2 * t - 1), (hidan ? 0.488 : 0.511) - sin(t * PI) * (hidan ? 0.141 : 0.052), -0.002)
      thread(b, path(hi ? 29 : 13, chain), 0.0043, 0xb9b5b3, METAL)
      if (hidan) {
        // The slashed Yugakure plate is worn at the throat.
        b.lathe(
          0,
          0.545,
          0,
          [
            [-0.045, 0.108, 0.122],
            [-0.038, 0.106, 0.121],
            [-0.024, 0.102, 0.107],
            [0.008, 0.091, 0.092],
            [0.04, 0.082, 0.08],
            [0.046, 0.071, 0.07],
          ],
          (i, j) => tint(navyTone, [0.53, 0.8, 1, 0.95, 1.08, 0.72][j]),
          CLOTH,
          v.n,
        )
        b.place(0, 0.533, -0.112, [0.362, 0, 0], () => {
          b.box(0, 0, 0, 0.135, 0.052, 0.011, 0x93969e, 0.007, METAL)
          if (mid) {
            const scratch = (x, y, X, Y, r) => thread(b, [V(x, y, -0.006), V(X, Y, -0.006)], r, ink)
            for (const i of [-1, 0, 1]) scratch(i * 0.016 + 0.006, -0.013, i * 0.016 - 0.004, 0.013, 0.0024)
            scratch(-0.056, -0.005, 0.056, 0.003, 0.0019)
            for (const side of sides)
              for (let i of [-1, 0, 1])
                b.ball(side * 0.059, i * 0.016, -0.006, 0.0025, 0.0025, 0.002, 0x50515c, METAL, 5)
          }
        })
        const p = at(0, 0.303, 0.004)
        b.ring(0, p.y, p.z, 0.037, 0.037, 0.0034, silver, METAL, hi ? 26 : 14)
        thread(
          b,
          [
            V(-0.031, p.y + 0.018, p.z),
            V(0.031, p.y + 0.018, p.z),
            V(0, p.y - 0.036, p.z),
            V(-0.031, p.y + 0.018, p.z),
          ],
          0.003,
          silver,
          METAL,
        )
        thread(b, [chain(0.5), V(0, p.y + 0.037, p.z)], 0.0034, silver, METAL)
      } else if (mid) {
        for (let i = 0; i < 3; i++) {
          const p = chain(0.288 + 0.212 * i)
          b.ball(p.x, p.y - 0.005, p.z - 0.004, 0.012, 0.012, 0.009, 0xffe6bd, METAL, 9)
        }
      }
      break
    }
    case 'jigen':
      panel(b, v, (u, t) => at((u - 0.5) * max(0.004, t) * 0.88, mix(0.327, 0.558, t), 0.016), 0x403746)
      thread(
        b,
        path(20, (t) => at((t - 0.5) * 1.07, 0.458 - 0.052 * sin(PI * t), 0.022)),
        0.0035,
        silver,
        METAL,
      )
      break
    case 'isshiki':
    case 'kaguya':
    case 'hidari':
    case 'jura':
      for (let s of sides)
        for (let j = 0; j < 6; j++) {
          const a = s * (0.157 + 0.036 * j),
            y = 0.115 + 0.068 * j
          disk(a, y, k === 'kaguya' ? 0.013 : 0.006, k === 'hidari' || k === 'jura' ? gold : ink)
          if (k === 'kaguya')
            thread(
              b,
              path(8, (t) => at(a + s * (0.068 * sin(t * PI)), y - 0.034 * t, 0.02)),
              [0.009, 0.008, 0.007, 0.006, 0.005, 0.004, 0.003, 0.001],
              ink,
            )
        }
      break
    case 'asuma':
      panel(b, v, (u, t) => at((u - 0.5) * (0.327 + 1.116 * t), mix(-0.143, 0.029, t), 0.011), 0x6c7281)
      flame(b, -0.188, -0.047, red)
      break
    case 'rin':
      band(b, v, at, 0.032, 0.024, chalk, 0.013, -0.009)
      for (let face of [0, PI]) {
        const split = panel(
          b,
          v,
          (u, t) => {
            const y = mix(-0.29 + 0.175 * u + 0.025 * sin(PI * u), 0.112, t)
            return at(
              face + (u - 0.5) * (1.477 + 0.357 * t) - 0.326 * (1 - t),
              y,
              0.017 + 0.009 * sin(u * 13 + t),
            )
          },
          chalk,
          CLOTH,
          15,
          12,
        )
        thread(b, split[0], 0.003, 0xb7a699)
      }
      break
    case 'kushina':
      panel(b, v, (u, t) => at((u - 0.5) * max(0.004, t) * 0.66, mix(0.384, 0.556, t), 0.009), chalk)
      break
    case 'haku':
      for (let s of sides) welt(b, v, at, s * 0.242, v.hem, s * 0.248, 0.18, 0.211, 0xe9dcad)
      break
    case 'himawari':
      panel(b, v, (u, t) => at((u - 0.5) * (1.81 - t * 0.61), mix(0.012, 0.139, t), 0.011), tint(top, 0.899))
      break
    case 'sumire':
      for (let s of sides) {
        welt(b, v, at, 0, 0.35, s * 0.809, 0.518, 0.37, chalk)
        panel(
          b,
          v,
          (u, t) => at(s * (0.062 + 0.227 * t) + 0.126 * (u - 0.5), 0.418 - 0.152 * t, 0.025),
          0x9a3777,
        )
      }
      disk(0, 0.418, 0.024, 0x963671)
      break
    case 'tenten':
      thread(
        b,
        path(27, (t) => at(0.097, 0.021 + 0.51 * t, 0.009)),
        0.0043,
        obi,
      )
      for (let i = 0; i < 4; i++) {
        const y = 0.178 + i * 0.09
        thread(
          b,
          path(9, (t) => at(mix(-0.178, 0.227, t), y + 0.008 * sin(t * PI), 0.014)),
          0.006,
          obi,
        )
        disk(0, y, 0.009, gold)
      }
      break
    case 'suigetsu':
      band(b, v, at, 0.277, 0.047, obi, 0.011)
      break
    case 'boruto':
      thread(
        b,
        path(18, (t) => at((t - 0.5) * 0.86, 0.493 - 0.078 * sin(PI * t), 0.009)),
        0.0029,
        ink,
      )
      disk(0, 0.415, 0.012, silver)
      b.ring(0, 0.377, 0.144, 0.062, 0.062, 0.011, 0xd33c62, CLOTH, hi ? 30 : 14)
      break
    case 'teuchi':
    case 'ayame': {
      const y = -0.103
      for (let j = 0; j < 3; j++)
        thread(
          b,
          path(11, (t) => at(0.084 * sin(t * 6 + j) + 0.22 * (j - 1), y + 0.087 * t, 0.009)),
          0.0049,
          red,
        )
      thread(
        b,
        path(21, (t) => at((t - 0.5) * 0.883, y - 0.073 * sin(PI * t), 0.009)),
        0.007,
        red,
      )
      thread(
        b,
        path(17, (t) => at((t - 0.5) * 0.952, y - 0.004, 0.009)),
        0.004,
        red,
      )
      break
    }
  }
}
export function outfit(b, v) {
  const start = b.p.length
  layers(b, v)
  fitJacket(b, start, v)
  if (v.character !== 'zabuza') equipment(b, v)
}
function layers(b, v) {
  if (v.character === 'zabuza') return mistTorso(b, v)
  if (v.character === 'lee' || v.character === 'gaara') {
    rivalOutfit(b, v)
    return
  }
  const cut = pattern(v),
    { at } = cut
  shell(b, v, cut)
  if (!['flak', 'plate', 'mantle'].includes(v.jacket) && v.sleeves !== 'bare') shoulderTailoring(b, v, at)
  if (v.skirt) skirt(b, v, at)
  if (v.cape) cape(b, v)
  switch (v.jacket) {
    case 'flak':
      flak(b, v, at)
      fastening(b, v, at)
      break
    case 'plate':
      armour(b, v)
      break
    case 'cloud':
      for (let [a, y, size, tilt] of [
        [0.177, 0.156, 0.123, 0.047],
        [-1.208, 0.214, 0.092, 0.402],
        [1.083, v.hem * 0.566, min(0.133, -0.277 * v.hem), -1.29],
        [-0.958, -0.173, 0.108, 0.41],
        [-2.57, 0.296, 0.135, -0.228],
        [2.614, -0.214, 0.142, 0.281],
      ])
        cloud(b, v, at, a, y, size, tilt)
      break
    case 'zip':
      fastening(b, v, at)
      break
    case 'ramen':
    case 'monk':
    case 'kimono':
    case 'wrap':
      overlap(b, v, at)
      break
  }
  signature(b, v, at)
  trimmings(b, v, at)
  if (v.belt) knot(b, v, at)
  if (v.pouch && v.mid && v.character !== 'minato') pouch(b, v, at)
  collar(b, v)
  if (v.character === 'minato') hokageCoat(b, v)
  details(b, v, at, { path, panel, band, welt })
}
