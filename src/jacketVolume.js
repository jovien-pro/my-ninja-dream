import { CLOTH, clamp } from './geo.js'

// Fit all the layers at once in chest space. This carries the binding, badges
// and buckles with their backing, even on the coarsest rings. The rational
// falloff leaves a long pack or a flared cape free of the shoulder expansion.
export function fitJacket({ p, n, c }, start, v) {
  const tailored = v.slim ? 0.83 : 1
  const armour = v.jacket === 'plate' || v.jacket === 'flak'
  const rise = armour ? 0.083 : 0.10 * tailored
  const tuck = armour ? 0.022 : 0.039
  const leather = 23
  for (let i = start, k = (start / 3) * 4; i < p.length; i += 3, k += 4) {
    const x = p[i], y = p[i + 1], z = p[i + 2]
    if (y <= 0.05 || y >= 0.61) continue
    const a = (y - 0.435) / 0.175, w = (y - 0.206) / 0.156
    const shoulder = Math.max(0, 1 - a * a), waist = Math.max(0, 1 - w * w)
    const sx = rise * shoulder * shoulder - tuck * waist * waist
    const sz = 0.126 * shoulder * shoulder - 0.018 * waist * waist
    const u = 1 / (1 + 8 * x * x), t = 1 / (1 + 11 * z * z)
    p[i] += x * u * sx
    p[i + 2] += z * t * sz

    // Inverse transpose of the fit. A normal on the top of a padded panel
    // turns up, the underside turns down. No new vertices or per-frame work.
    const ds = -4 * a * shoulder / 0.175, dw = -4 * w * waist / 0.156
    const nx = n[i] / (1 + sx * u * (2 * u - 1))
    const nz = n[i + 2] / (1 + sz * t * (2 * t - 1))
    const ny = n[i + 1] - nx * x * u * (rise * ds - tuck * dw) - nz * z * t * (0.126 * ds - 0.018 * dw)
    const length = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1
    n[i] = nx / length
    n[i + 1] = ny / length
    n[i + 2] = nz / length

    if (c[k + 3] !== CLOTH && c[k + 3] !== leather) continue
    // Broad shadow from the neck and under each arm, with a lighter ridge
    // across each shoulder blade. Keep it legible as the fine folds recede.
    const side = Math.abs(x), high = (y - 0.509 + 0.19 * side) / 0.058
    const nape = Math.max(0, 1 - high * high) * clamp(1 - side * 6.4)
    const blade = (side - 0.087) / 0.072
    const crest = Math.max(0, 1 - blade * blade) * shoulder
    const armpit = clamp((side - 0.116) * 15) * clamp((0.464 - y) * 10) * shoulder
    const light = 1 + (z > 0 ? 0.114 : 0.075) * crest - 0.236 * nape - 0.18 * armpit - 0.094 * waist
    for (let j = k; j < k + 3; j++) c[j] = Math.min(255, Math.round(c[j] * light))
  }
}
