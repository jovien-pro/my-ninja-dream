import { CLOTH, TAU, V, array, cos, sin, tint } from '../../../geo.js'

// Someone far away, and the shape that throws the shadow: every limb is there,
// drawn with as few faces as the eye can accept at sixty metres.
const limb = (b, rows, c, m, n = 5) => b.skin(rows.map(([y, w, d, x = 0, z = 0]) => array(n, (i) => V(w * sin((i * TAU) / n) + x, y, d * cos((i * TAU) / n) + z))), c, m)

export function mannequin(part, v) {
  const f = v.figure, { top, pants, skin } = v, g = f.li
  part(2, (b) => b.ball(0, -0.012, -0.006, 0.079, 0.112, 0.09, skin, 22, 6))
  part(2, (b) => b.ball(0, 0.03, 0.018, 0.096, 0.105, 0.098, v.hair, 21, 6))
  part(1, (b) => limb(b, [[0.57, 0.05, 0.05], [0.5, f.sh * 0.72, 0.085], [0.42, f.ch, 0.115], [0.2, f.wa, 0.1], [0.02, f.hi, 0.125], [-0.16, f.hi * 1.08, 0.135]], (i, j) => tint(top, j > 3 ? 0.8 : 0.96), CLOTH, 7))
  for (const s of [-1, 1]) {
    const at = s > 0 ? 6 : 0
    part(3 + at, (b) => limb(b, [[0.03, 0.05 * g, 0.055 * g], [-0.15, 0.052 * g, 0.055 * g], [-0.31, 0.04 * g, 0.042 * g]], top, CLOTH))
    part(4 + at, (b) => limb(b, [[0.01, 0.042 * g, 0.043 * g], [-0.25, 0.03 * g, 0.032 * g]], v.wear.reach > 0.4 ? top : skin, v.wear.reach > 0.4 ? CLOTH : 22, 4))
    part(5 + at, (b) => b.ball(0, -0.06, 0, 0.026, 0.058, 0.038, skin, 22, 4))
    part(6 + at, (b) => limb(b, [[0.04, 0.09, 0.1], [-0.2, 0.082 * g, 0.09 * g], [-0.43, 0.06 * g, 0.064 * g]], pants, CLOTH))
    part(7 + at, (b) => limb(b, [[0.01, 0.06 * g, 0.062 * g], [-0.14, 0.062 * g, 0.07 * g], [-0.39, 0.042, 0.046]], tint(pants, 0.86), CLOTH))
    part(8 + at, (b) => limb(b, [[0.02, 0.036, 0.045], [-0.05, 0.045, 0.1, 0, -0.045], [-0.09, 0.048, 0.125, 0, -0.055]], v.wear.shoe, 23))
  }
}
