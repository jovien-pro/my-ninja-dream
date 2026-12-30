import { artMotion } from '../artMotion.js'
import { choreography } from '../fiveArts.js'

// Linear HDR colours. "hot" is meant to clip to white through the film curve,
// "mid" carries the identity of the element, "deep" the edge of its light.
const P = {}
function tone(names, family, deep, mid, hot, soot, gloom, extra = {}) {
  const peak = Math.max(...mid)
  for (const name of names.split(' '))
    P[name] = { name, family, deep, mid, hot, soot, gloom, lamp: mid.map((v) => v / peak), ...extra }
}
tone('fire', 'fire', [1.7, 0.1, 0.006], [6.4, 1.28, 0.06], [15, 8.4, 2.5], [0.11, 0.085, 0.08], [0.3, 0.17, 0.2])
tone('blueFire', 'fire', [0.03, 0.16, 1.9], [0.12, 1.7, 7.2], [5, 11, 16], [0.07, 0.085, 0.12], [0.12, 0.17, 0.36])
tone('blackFire', 'fire', [0.05, 0.002, 0.1], [0.34, 0.03, 0.62], [3.6, 1.1, 5.6], [0.01, 0.007, 0.016], [0.17, 0.09, 0.24], { dark: true })
tone('lava', 'lava', [1.6, 0.06, 0.004], [6.6, 0.82, 0.03], [15, 7, 1.3], [0.07, 0.05, 0.05], [0.31, 0.14, 0.15])
tone('lightning', 'bolt', [0.05, 0.3, 2.3], [0.5, 2.7, 8], [12, 15, 18], [0.09, 0.1, 0.13], [0.09, 0.15, 0.33])
tone('blackBolt', 'bolt', [0.2, 0.05, 1.4], [1.7, 0.6, 7.2], [10, 7.6, 17], [0.02, 0.015, 0.035], [0.12, 0.08, 0.3], { dark: true })
tone('wind', 'wind', [0.05, 0.62, 0.5], [0.8, 3.7, 3], [8.6, 12, 11.4], [0.42, 0.5, 0.5], [0.2, 0.33, 0.35])
tone('rasengan barrage', 'orb', [0.02, 0.27, 1.9], [0.24, 2.5, 7.4], [7.4, 13, 16], [0.3, 0.38, 0.47], [0.1, 0.18, 0.35])
tone('planet chakra', 'orb', [0.03, 0.18, 2], [0.36, 1.9, 7.8], [7, 11.6, 16], [0.26, 0.32, 0.46], [0.1, 0.15, 0.36])
tone('water', 'water', [2.1, 0.5, 0.2], [0.1, 1.2, 2.7], [6, 9.6, 11.4], [0.55, 0.74, 0.86], [0.15, 0.25, 0.36])
tone('ice', 'ice', [0.05, 0.46, 1.1], [0.62, 2.4, 3.9], [8.4, 11.6, 13.6], [0.72, 0.87, 0.98], [0.22, 0.33, 0.44])
tone('crystal', 'ice', [0.72, 0.02, 0.36], [4.3, 0.6, 2.7], [13, 7.6, 11.4], [0.6, 0.33, 0.52], [0.33, 0.16, 0.3])
tone('earth', 'earth', [0.62, 0.2, 0.04], [2.9, 1.16, 0.28], [9, 5.6, 2.4], [0.36, 0.27, 0.19], [0.32, 0.25, 0.2])
tone('sand', 'sand', [0.86, 0.36, 0.07], [3.1, 1.62, 0.42], [9.4, 6.8, 3.2], [0.66, 0.47, 0.26], [0.38, 0.29, 0.19])
tone('wood', 'wood', [0.12, 0.4, 0.03], [1.12, 2.9, 0.26], [6.8, 9.6, 3], [0.28, 0.24, 0.15], [0.21, 0.3, 0.2])
tone('shadow', 'shadow', [0.1, 0.07, 0.27], [0.62, 0.46, 1.7], [3.4, 3, 7], [0.008, 0.007, 0.016], [0.13, 0.12, 0.24], { dark: true })
tone('poison', 'poison', [0.36, 0.02, 0.62], [2.3, 0.3, 4], [8.4, 4, 11.5], [0.26, 0.1, 0.36], [0.22, 0.13, 0.3])
tone('mind', 'mind', [0.62, 0.08, 0.7], [3.6, 0.95, 3.9], [11.6, 7.4, 12], [0.4, 0.26, 0.44], [0.25, 0.15, 0.33])
tone('eye', 'mind', [1.1, 0.02, 0.05], [5.6, 0.24, 0.34], [14, 4.8, 4.2], [0.06, 0.02, 0.03], [0.34, 0.08, 0.11], { dark: true })
tone('beast', 'beast', [0.42, 0.01, 0.62], [3, 0.2, 3.9], [11, 5.2, 13], [0.026, 0.01, 0.034], [0.2, 0.07, 0.26], { dark: true })
tone('beastwind', 'wind', [0.5, 0.05, 1.1], [3, 0.62, 6.2], [11, 7, 16], [0.1, 0.06, 0.15], [0.19, 0.1, 0.31])
tone('sun sage frog', 'light', [1.2, 0.3, 0.02], [5.4, 2.3, 0.26], [15, 11, 4.6], [0.6, 0.48, 0.34], [0.33, 0.25, 0.18])
tone('sunwind magnet', 'wind', [1.1, 0.4, 0.04], [5.1, 2.7, 0.4], [14, 11, 5.4], [0.5, 0.42, 0.27], [0.33, 0.27, 0.18])
tone('heal', 'light', [0.03, 0.72, 0.26], [0.6, 4.2, 1.6], [7.6, 13, 8.4], [0.5, 0.7, 0.54], [0.18, 0.34, 0.25])
tone('taijutsu', 'blow', [1, 0.42, 0.1], [4.1, 2.3, 0.86], [12, 9.6, 6], [0.5, 0.44, 0.37], [0.33, 0.28, 0.25])
tone('steel', 'blow', [0.3, 0.52, 1.05], [1.9, 2.8, 4.4], [11, 12.4, 14], [0.42, 0.44, 0.5], [0.24, 0.28, 0.35])
tone('blade', 'blow', [1.2, 0.24, 0.02], [5.4, 1.7, 0.18], [14, 9, 3.2], [0.4, 0.36, 0.34], [0.33, 0.26, 0.22])
tone('paper', 'leaves', [0.6, 0.55, 0.42], [2.5, 2.3, 1.8], [9, 8.6, 7.4], [0.8, 0.77, 0.68], [0.3, 0.3, 0.3], { leaf: [[0.95, 0.92, 0.82], [0.8, 0.77, 0.66]] })
tone('petal', 'leaves', [0.8, 0.16, 0.36], [4, 1.36, 2.3], [12, 8, 10], [0.8, 0.56, 0.66], [0.34, 0.24, 0.3], { leaf: [[1.25, 0.5, 0.74], [1.3, 0.78, 0.92]] })
tone('insect', 'leaves', [0.05, 0.2, 0.12], [0.5, 1.7, 0.9], [3.6, 6.4, 4.2], [0.014, 0.016, 0.018], [0.13, 0.19, 0.17], { dark: true, leaf: [[0.012, 0.012, 0.018], [0.03, 0.04, 0.035]] })
tone('clone steam', 'smoke', [0.5, 0.56, 0.66], [1.6, 1.8, 2.1], [6, 6.4, 7], [0.92, 0.94, 0.98], [0.4, 0.42, 0.46])
tone('void', 'void', [0.36, 0.05, 0.9], [2.4, 0.7, 5.6], [11, 7.6, 16], [0.006, 0.004, 0.012], [0.12, 0.08, 0.22], { dark: true })
tone('echo', 'orb', [0.4, 0.2, 0.8], [2.4, 1.8, 4.6], [10, 9, 14], [0.4, 0.38, 0.5], [0.22, 0.2, 0.32])

const swap = { lava: 'lava', razor: 0, twist: 0, void: 'void', petal: 'petal', echo: 'echo', prism: 0 }
const cache = new WeakMap()
// The shape follows the move ("razor", "twist"), the colours its element.
export function reading(style, art) {
  if (art && cache.has(art)) {
    const r = cache.get(art)
    if (r.style === style) return r
  }
  const m = art && artMotion(art)
  let pal = P[style] || P.chakra
  let family = pal.family
  if (m) {
    const other = swap[m.element]
    if (other && P[other]) {
      pal = style === 'magnet' || other !== 'void' ? P[other] : pal.dark ? pal : P.void
      family = pal.family
    }
    if (m.element === 'razor' || m.element === 'twist') family = ['fire', 'lava', 'water', 'sand', 'bolt', 'ice'].includes(family) ? family : 'wind'
    if (m.element === 'steel' || m.element === 'spear' || m.element === 'claw')
      if (family === 'orb' || family === 'light') family = 'blow'
    if (m.element === 'shadow') { pal = P.shadow; family = 'shadow' }
  }
  const r = {
    style,
    pal,
    family,
    kind: m?.kind || 'shot',
    element: m?.element || { spiral: 'rasengan', bolt: 'lightning', flame: 'fire', dragon: 'water', sand: 'sand' }[choreography(art)] || style,
    heavy: !!m?.heavy || choreography(art) === 'flame',
    seed: m?.seed ?? 0.37,
    twist: m?.element === 'twist' || m?.element === 'razor',
  }
  if (art) cache.set(art, r)
  return r
}
// Colours for a transformation, taken from the cloak it wraps around the body.
const worn = new Map()
export function cloth(hex, base) {
  const key = hex + base.name
  if (!worn.has(key)) {
    const c = [16, 8, 0].map((s) => (((hex >> s) & 255) / 255) ** 2.2)
    const peak = Math.max(...c) || 1
    const tint = c.map((v) => v / peak)
    worn.set(key, {
      ...base,
      deep: tint.map((v) => v * v * 1.5),
      mid: tint.map((v) => v * 5.4),
      hot: tint.map((v) => 3 + v * 11),
      gloom: tint.map((v) => 0.15 + v * 0.17),
      lamp: tint,
      dark: false,
    })
  }
  return worn.get(key)
}
export { P as palettes }
