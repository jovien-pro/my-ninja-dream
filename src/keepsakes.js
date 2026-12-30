import { V, TAU, array, sin, cos, CLOTH, METAL, WOOD } from './geo.js'
import { ringStaff, spear } from './classicArms.js'

const gold = 0xc19653,
  red = 0x983023,
  silk = 0xb73628
// The items are drawn in the local coordinate system of the palm pivot.
export function keepsake(b, v) {
  const id = v.resident,
    n = v.hi ? 16 : 8
  if (id === 2) ringStaff(b, v.hi)
  else if (id === 4) spear(b, v.hi)
  else if (id === 6) {
    const beads = array(23, (i) =>
      V(0.085 * sin((i * TAU) / 22), -0.179 + 0.181 * cos((i * TAU) / 22), 0.021 * sin((i * TAU) / 11)),
    )
    b.pipe(beads, 0.005, red, CLOTH, 5)
    for (let i = 0; i < 22; i++)
      b.ball(
        ...beads[i].toArray(),
        0.015,
        0.017,
        0.015,
        i % 6 === 0 ? gold : 0x5c2d1f,
        i % 6 === 0 ? METAL : WOOD,
        n / 2 + 2,
      )
    for (let i = 0; i < 8; i++)
      b.pipe([beads[11], V(0.024 * sin(i), -0.486, 0.031 * cos(i))], [0.008, 0.004], silk, CLOTH, 4)
  }
}
