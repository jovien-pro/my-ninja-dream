import { abs, sin, cos, clamp, step, mix, dice, PI, array, unit, sub, add, blend } from './moule.js'
import { HAIR } from './matiere.js'

// Face hair follows the jaw rather than radiating from the skull. Hold
// the plane of a lock steady even when it turns under the chin.
const front = () => [0, 0, 1]
const sides = [-1, 1]
function plume(c, points, width, tone, extra) {
  c.lock(points, { out: front, n: 13, sides: 7, w: width, thick: .19, root: .56,
    ao: .95, tip: 2, tone, ...extra })
}

function whiskers({ c, f, seed }, style) {
  const d = dice(seed + 47), y = f.mouth.y
  const master = style === 'isao', gate = style === 'genjiro'
  const onBeard = style === 'long' || style === 'short'
  const sweep = master ? 1 : gate ? -1 : d(-.94, .85)
  const width = gate ? 23 : master ? 10.2 : d(10.3, 15.6)
  const span = gate ? .505 : master ? .554 : d(.374, .54)
  for (const s of sides) {
    // The parted roots meet under the nose. A second, finer sweep
    // starts in the first one and breaks free just before its tip.
    const at = (u, h, lift) => add(c.ring(s * u * span, y + h), [0, 0, lift])
    const shift = d(-1, 1)
    if (gate) {
      const curve = (x, h, depth) => [s * x, h, depth]
      const fall = t => .24 * step(.56, 1, t)
      plume(c, [at(.015, 10.1, -.4), at(.43, 9, 6), at(.8, 3, 9),
        curve(40, 13, 92), curve(48, -8, 96), curve(45, -35 + shift, 99)], 22, -.09, { fall, root: .38, n: 17 })
      plume(c, [at(-.023, 7.5, 1.2), at(.18, 8.6, 8), at(.33, 8.8, 10), at(.63, 2, 15),
        curve(33, 13, 101), curve(37, -19, 106), curve(32, -40, 113), curve(21, -64 + 3 * shift, 116)],
        width, .27, { fall, root: .17, n: 22, tip: 2.45 })
      plume(c, [at(.045, 7.6, 5), at(.37, 5, 13), at(.55, -1, 15),
        curve(25, 7, 101), curve(26, -20, 107), curve(21, -37, 110)], 10, .03, { fall })
      continue
    }
    const end = (master ? 11 : onBeard ? -3 + 8 * sweep : -4 + 13 * sweep) + shift
    const belly = master ? 3.2 : 1 + sweep * 1.8
    plume(c, [at(-.019, 6.7, 1.4), at(.11, 7.7, 3.8), at(.28, 8, 4.5), at(.59, belly + 1.8, 5.4),
      at(.82, belly + .19 * end, onBeard ? 9.5 : 6.4), at(1.05, end, onBeard ? 13 : 7.8)], width, -.07, { root: .23, tip: 1.93 })
    plume(c, [at(-.012, 7, 1), at(.25, 7.3, 6.7), at(.54, belly + .5, 8.1),
      at(.755, belly + .21 * end - 2, onBeard ? 11 : 8), at(.93, end - 5, onBeard ? 14 : 7.8)], width * .54, .31, { root: .22 })
  }
}

// A schoolmaster's trim curled goatee, or a longer, slanting point.
export function goatee(options, master = false) {
  const { c, f, seed } = options, d = dice(seed + 24)
  const len = master ? 29 : d(31, 51), tilt = master ? 4 : d(-7, 7)
  const top = f.mouth.y - 10.3, z = c.ring(0, 12)[2] + 3
  const strand = (x, w, low, shade, dist) => {
    const k = abs(x)
    plume(c, [add(c.ring(x * .192, top - 5 * k), [0, 0, -2]),
      [x * 16, 11 - 2 * k, z + .59 * dist - 3.2 * k],
      [x * 18, 1, z + 1.6 + dist - 3.5 * k], [x * 14 + tilt * .33, -len * .41, z + dist - 5.2 * k],
      [x * 9 + tilt, -len * low, z - 5 + dist - 5 * k]], w, shade, { root: .25, tip: 1.67 })
  }
  strand(-.76, 20, .79, -.09, .3)
  strand(.78, 20, .72, .03, -.2)
  strand(.08, 29, 1, .14, 2.4)
  strand(-.21, 8, .91, .21, 5.9)
  whiskers(options, master ? 'isao' : 'trim')
}

function full(options, style) {
  const { c, f, seed, over = 0 } = options
  const { m, tint } = c, d = dice(seed + 81)
  const gate = style === 'genjiro', long = style !== 'short'
  const length = gate ? 205 : long ? d(102, 143) : d(31, 40)
  const sweep = gate ? 5 : d(-8, 8), spread = gate ? .42 : long ? d(.42, .62) : d(.84, .91)
  const crest = gate ? 1.37 : 1.4
  // Each meridian has its own root and cheek height. A single continuous
  // volume carries the silhouette all the way from ear to ear. The broad
  // surface curls under the jaw so the profile also reads from below.
  const guide = u => {
    const k = abs(u), a = u * crest
    const y = mix(f.mouth.y - 12, f.mouth.y + 3, step(.14, .345, k)) + 53 * step(.32, 1, k)
    const root = c.ring(a, y), jaw = c.ring(a, 16 + 34 * k * k)
    const drop = length * (1 - .79 * step(.16, 1.1, k) ** 1.1)
    const base = long ? -drop + 27 * k ** 3 : -length + 31 * k ** 1.91 + 2.1 * sin(18 * k + sweep)
    return (t, lift = 0) => {
      const turn = step(0, long ? .29 : .45, t), reach = step(0, 1, t)
      const width = mix(1, spread, reach ** 1.54) + .043 * sin(t * PI * 2) - (long ? .18 : .054) * step(.74, 1, t)
      const x = mix(root[0], jaw[0], turn) * width + sweep * t * t + (long ? 4 : 1.4) * sin(t * PI * 1.46) * t
      const z = mix(root[2], jaw[2], turn)
      const chin = (gate ? 99 : 74 + (long ? .36 : .13) * over) - (gate ? 56 : 49) * k ** 1.65
      const bulge = (gate ? 12 : long ? 8 : 6) * step(.003, long ? .216 : .46, t) + 2.8 * sin(PI * t) + 1.7
      const p = [x, mix(y, base, t), mix(z, chin, step(.04, .82, t)) + (long ? 6 : 1.4) * sin(PI * t * 1.63) * (1 - k)]
      return add(p, [sin(a), 0, cos(a)], bulge + lift)
    }
  }
  const rows = m.many(long ? 19 : 14, 8), cols = m.many(49, 21)
  const lines = array(cols, i => guide(2 * i / (cols - 1) - 1))
  const fall = t => (gate ? .75 : long ? .35 : 0) * step(.32, 1, t)
  m.grid(rows, cols, (i, j) => {
    const x = i / (cols - 1), r = j / (rows - 1), t = r * .975
    const groove = sin(x * 35 + t * 1.6) + .36 * cos(x * 74 + t * 3)
    const p = lines[i](t, groove * (long ? .58 : 1.13) - .9 - step(.88, .975, t) * (long ? 4 : 12))
    const dir = unit(sub(lines[i](t + .02), lines[i](t - .02)))
    return { p, dir, uv: [x * 2.32, t], c: blend(tint.root, tint.tip, clamp(.11 + .52 * t + .106 * groove)),
      kind: HAIR, more: [.22 * t * t, .91 + .052 * groove, fall(t), 0] }
  }, { flip: true })
  // Overlapping groups grow along the underlying surface. Stagger the
  // ends, vary the sweep and let only a few points clear the silhouette.
  const strand = (a, b, end, w, lift, tone) => {
    const points = [0, .14, .33, .57, .81, 1].map(t => {
      const u = mix(a, b, step(0, 1, t)) + a * .065 * sin(t * PI * 1.66)
      return guide(u)(end * t, lift * step(0, .28, t) + .65 * sin(PI * t) - 1.67 * (1 - step(0, .145, t)))
    })
    plume(c, points, long ? w : .83 * w, tone, { out: () => [sin(a * crest), 0, cos(a * crest)],
      thick: long ? .134 : .114, root: .07, tip: 1.67, n: long ? 18 : 12, fall: t => fall(end * t), sway: .22 * end * end })
  }
  for (const s of sides) {
    if (!long) {
      strand(.91 * s, .65 * s, .86, 23, 1.7, -.1)
      strand(.73 * s, .43 * s, .93, 25, 2.2, .07)
      strand(.51 * s, .28 * s, .84, 19, 1.6, -.02)
      strand(.391 * s, .177 * s, d(.9, 1.01), 24, 1.54, .12)
      strand(.23 * s, .092 * s, d(.78, .92), 15, 1.55, .08)
      continue
    }
    strand(.93 * s, .84 * s, .99, 30, .3, -.14)
    strand(.722 * s, .58 * s, .99, 37, 1, .02)
    strand(.57 * s, .37 * s, .87, 30, 1.63, .21)
    strand(.36 * s, .245 * s, d(.96, 1.05), 32, 1.54, -.03)
    strand(.194 * s, .07 * s, d(.86, .98), 29, 1.74, .11)
    if (m.fine >= .5) {
      strand(.855 * s, .78 * s, .76, 16, 5, .15)
      strand(.67 * s, .36 * s, .6, 14, 6, .26)
    }
  }
  if (long) strand(.011, -.044, 1.048, 29, 3.26, .25)
  else strand(.022, -.025, .945, 27, 2.6, .16)
  if (gate) {
    for (const s of sides) {
      // The short hairs under the moustache turn down into the mantle.
      plume(c, [c.ring(.39 * s, 31), [s * 32, 24, 85], [s * 36, 4, 94], [s * 44, -26, 100],
        [s * 37, -67, 104]], 26, .14, { root: .17, thick: .154 })
      plume(c, [c.ring(.58 * s, 34), [s * 47, 21, 76], [s * 51, 1, 84], [s * 53, -31, 90]],
        20, .06, { root: .1, thick: .17 })
    }
    plume(c, [[0, f.mouth.y - 9, 82], [0, 9, 94], [-1, -8, 104], [2, -26, 113], [5, -46, 117]],
      24, .25, { root: .31, tip: 1.73 })
    for (const s of sides) plume(c, [c.ring(1.31 * s, 122, 3), c.ring(1.28 * s, 99, 6),
      c.ring(1.24 * s, 73, 9), c.ring(1.13 * s, 46, 12)], 20, .15,
      { out: () => [s, 0, .32], root: .14 })
  }
  whiskers(options, style)
}

export function elder(m, H, c, f) {
  const b = f.brow
  for (const s of sides) {
    const point = (x, y, z) => {
      const h = H.C.browLine(x) + y
      return [s * x, h, H.surface(s * x, h) + z]
    }
    const sweep = (list, w, tone) => plume(c, list.map(p => point(...p)), w, tone, { root: .47, tip: 2.6, thick: .235 })
    // Keep the notch left by the scar instead of bridging it with hair.
    if (s > 0) {
      sweep([[b.in, 0, 1], [16, 2, 3], [22, 3, 3], [28, 6, 3]], 12, .09)
      sweep([[10, 0, 4], [16, 1, 6], [21, 1, 6], [27, 4, 6]], 5, .45)
    }
    const x = s > 0 ? 34 : b.in
    sweep([[x, 0, 1], [mix(x, 57, .38), 3, 4], [47, 5, 5], [56, 5, 6], [64, 4, 9]], 13, .06)
    sweep([[x + 1, 1, 4], [mix(x, 54, .42), 4, 7], [47, 7, 7], [56, 11, 6]], 8.1, .35)
    sweep([[x + 4, 0, 3], [mix(x, 56, .6), 1, 6], [54, 2, 8], [62, 0, 9]], 6, .17)
  }
  full({ c: { ...c, m }, f, seed: 53 }, 'genjiro')
}

export const beards = {
  moustache: options => whiskers(options, 'trim'),
  bouc: options => goatee(options),
  barbe: options => full(options, 'short'),
  longue: options => full(options, 'long'),
}
