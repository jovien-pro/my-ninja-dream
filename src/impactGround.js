import { V, TAU, sin, cos, clamp } from './geo.js'
import { impactBatch } from './impactFx.js'

// Pressure travels away from the contact, reaches the floor, then sweeps
// loose material along the *actual* surface. The terrain solver still owns
// broken walls, craters, cover and collisions. A missing spoke leaves a gap
// at a step or a cliff, rather than drawing a circle across empty space.
const dirt = { edge: [1.65, 1.27, 0.79], plume: [0.54, 0.34, 0.18], light: [0.76, 0.51, 0.28], dark: [0.135, 0.071, 0.04] }
const coal = { edge: [3.5, 0.57, 0.046], plume: [0.15, 0.095, 0.073], light: [2.4, 0.32, 0.018], dark: [0.054, 0.022, 0.018] }
const spray = { edge: [0.89, 2.1, 2.85], plume: [0.75, 0.91, 1], light: [1.4, 2.08, 2.55], dark: [0.1, 0.37, 0.52] }
const leaves = { edge: [1.52, 2.31, 1.78], plume: [0.62, 0.63, 0.4], light: [0.73, 1.03, 0.22], dark: [0.09, 0.28, 0.046] }
const arc = { edge: [0.92, 1.33, 3.8], plume: [0.67, 0.66, 0.85], light: [1.15, 1.64, 4], dark: [0.045, 0.04, 0.12] }
const elements = {
  fire: coal,
  lava: coal,
  sun: coal,
  wind: leaves,
  beastwind: leaves,
  sunwind: leaves,
  water: spray,
  ice: spray,
  lightning: arc,
  bolt: arc,
}
const fronts = { heavy: 1.55, launch: 1.86, finish: 2.46, ground: 3.37, parry: 1.34, break: 1.96, shatter: 1.68, evade: 1.18 }
const limit = 4, spokes = 20

export function impactGround(scene, floor, quiet) {
  // Four vertices each for the wave, scuff, dust and solid fragment.
  const mesh = impactBatch(scene, false, limit * spokes * 16)
  const spots = [],
    v = V(),
    center = V()
  let serial = 0
  function plant(point, axis, span, tone, style) {
    if (!floor || quiet?.matches || !span) return
    const y = floor(point.x, point.z, 0.08, point.y + 0.15, true)
    const height = point.y - y
    if (!Number.isFinite(height) || height < -0.21 || height > Math.max(2.15, span * 0.81)) return
    // Burst spells can produce many contacts in a single frame.
    if (spots.some((s) => s.age < 0.092 && s.at.distanceToSquared(point) < 1.9 && s.tone === tone && s.span >= span * 0.7)) return
    if (spots.length === limit) spots.shift()
    const phase = (++serial % 53) * 2.403,
      rows = []
    const at = V(point.x, y + 0.032, point.z)
    const front = style === 'heavy' || style === 'finish' || style === 'evade'
    for (let i = 0; i < spokes; i++) {
      const a = (i * TAU) / spokes + phase
      const x = cos(a),
        z = sin(a)
      const push = front ? 0.73 + 0.46 * (x * axis.x + z * axis.z) : 1
      const r = span * push * (0.95 + 0.075 * sin(17 * a + phase))
      const half = floor(at.x + x * r * 0.48, at.z + z * r * 0.48, 0.05, y + 0.24, true) - y
      const full = floor(at.x + x * r, at.z + z * r, 0.05, y + half + 0.24, true) - y
      const ok = Math.max(0.18, 0.19 * r)
      rows.push({
        a,
        x,
        z,
        r,
        half,
        full,
        seed: 0.5 + 0.5 * cos(a * 31),
        valid: Math.abs(half) < ok && Math.abs(full - half) < ok,
      })
    }
    spots.push({ at, rows, age: 0, span, tone, style, lag: Math.max(0, height) * 0.019 })
    update(0)
  }
  function hit(point, dir, kind, strike) {
    if (!fronts[kind] || strike?.secondary) return
    const tone = kind === 'parry' || kind === 'shatter' ? arc : kind === 'evade' ? leaves : dirt
    plant(point, dir, fronts[kind], tone, kind)
  }
  function technique(point, r, power, style) {
    if (!(power > 0 && r > 0.38)) return
    plant(point, null, clamp(r * (0.97 + 0.16 * clamp(power)), 1.18, 5.45), elements[style] || dirt, 'technique')
  }
  function sample(at, ray, k) {
    const y = k < 0.48 ? (ray.half * k) / 0.48 : ray.half + ((ray.full - ray.half) * (k - 0.48)) / 0.52
    return center.set(at.x + ray.x * ray.r * k, at.y + y, at.z + ray.z * ray.r * k)
  }
  function draw({ at, age, span, rows, tone, lag, style }) {
    const elapsed = age - lag
    if (elapsed < 0) return
    const t = clamp(elapsed / (0.22 + span * 0.07)),
      radius = 0.062 + 0.938 * (1 - (1 - t) ** 2)
    const wave = style === 'evade' ? 0.52 : 1,
      alpha = wave * (1 - t * t)
    const settle = style === 'technique' && (tone === dirt || tone === coal || tone === arc)
    const wet = tone === spray,
      flutter = tone === leaves
    for (let j = 0; j < rows.length; j++) {
      const a = rows[j],
        b = rows[(j + 1) % rows.length]
      if (!a.valid) continue
      // An outer lip of light, torn open between the long strokes.
      if (t < 1 && b.valid && a.seed > 0.11) {
        const edge = 0.86 + 0.115 * t
        const base = mesh.vertex(sample(at, a, radius), tone.edge, alpha * (0.53 + 0.31 * a.seed))
        mesh.vertex(sample(at, b, radius), tone.edge, alpha * (0.34 + 0.44 * b.seed))
        mesh.vertex(sample(at, a, radius * edge), tone.edge, 0)
        mesh.vertex(sample(at, b, radius * edge), tone.edge, 0)
        mesh.quad(base)
      }
      // A scuff under the dust. It expands behind the foot of the wave,
      // darkens hot stone, then clears with the loose pieces.
      if (settle && b.valid) {
        const opacity = 0.65 * clamp((2.26 - age) / 0.94)
        const edge = 0.49 + 0.31 * a.seed
        const base = mesh.vertex(sample(at, a, 0.07), tone.dark, opacity)
        mesh.vertex(sample(at, b, 0.07), tone.dark, opacity)
        mesh.vertex(sample(at, a, edge * radius), tone.dark, 0)
        mesh.vertex(sample(at, b, (edge - 0.11) * radius), tone.dark, 0)
        mesh.quad(base)
      }
      const lift = elapsed - 0.018 - 0.063 * a.seed
      if (lift <= 0) continue
      const u = clamp(lift / (0.41 + 0.3 * a.seed + 0.04 * span))
      if (u < 1 && j % 3 !== 0) {
        const h = (0.13 + 0.17 * a.seed) * Math.sqrt(span) * (0.72 + u)
        sample(at, a, 0.145 + 0.83 * (1 - (1 - u) ** 3))
        center.y += h * (0.2 + 0.67 * u)
        mesh.mist(center, tone.plume, wave * (0.33 + 0.31 * a.seed) * clamp(8 * u) * (1 - u), h * 1.35, h * (wet ? 1.88 : 0.84))
      }
      // Paired facets of a rotating chip, with a damped second flight. The
      // lighter leaves drift sideways and take longer to touch down.
      const flight = (flutter ? 0.63 : 0.31) + 0.23 * a.seed + 0.046 * span
      const airborne = lift / flight
      if (airborne > 1.45) continue
      const p = airborne < 1 ? airborne : Math.min(1, (airborne - 1) / 0.32)
      const h = flight * flight * (flutter ? 4.1 : 5.7) * p * (1 - p) * (airborne < 1 ? 1 : 0.1024)
      const s = (0.033 + 0.033 * a.seed) * wave * (flutter ? 1.47 : 1) * clamp((1.45 - airborne) * 4)
      const spin = a.a + Math.min(lift, 1.32 * flight) * (9 + 12 * a.seed)
      const offset = flutter ? 0.155 * sin(spin * 0.84) * Math.sin(Math.PI * clamp(airborne)) : 0
      sample(at, a, 0.18 + 0.78 * (1 - (1 - clamp(airborne * 0.78)) ** 2))
      center.x += offset * a.z
      center.z -= offset * a.x
      center.y += h + s * 0.68
      const x = s * cos(spin),
        z = s * sin(spin),
        y = s * 0.53 * sin(a.a + spin * 0.79)
      const base = mesh.vertex(v.set(center.x - x, center.y - y, center.z - z), tone.dark, 1)
      mesh.vertex(v.set(center.x + x, center.y + y, center.z + z), tone.light, 1)
      mesh.vertex(v.set(center.x - 0.39 * z, center.y + 0.32 * s, center.z + 0.39 * x), tone.light, 0.96)
      mesh.vertex(v.set(center.x + 0.44 * z, center.y - 0.34 * s, center.z - 0.44 * x), tone.dark, 1)
      mesh.triangle(base, base + 1, base + 2)
      mesh.triangle(base, base + 1, base + 3)
    }
  }
  function update(dt) {
    if (!spots.length) return
    mesh.reset()
    for (let i = spots.length - 1; i >= 0; i--) {
      const s = spots[i]
      s.age += dt
      if (quiet?.matches || s.age >= (s.style === 'technique' ? 2.26 : 1.57)) spots.splice(i, 1)
    }
    for (const s of spots) draw(s)
    mesh.flush()
  }
  function shift(delta) {
    for (const s of spots) s.at.add(delta)
    update(0)
  }
  function clear() {
    spots.length = serial = 0
    mesh.reset()
    mesh.flush()
  }
  return { hit, technique, update, shift, clear }
}
