import { V, array, tint, PI, cos, sin, METAL } from './geo.js'

const leather = 23,
  skin = 22
const line = (n, fn) => array(n, (i) => fn(i / (n - 1)))
// Side, finger (index to little, then thumb), stone and nail lacquer.
export const rings = {
  pain: [1, 4, 0x9d8b8b, 0x402f46],
  deidara: [1, 0, 0x497ba7, 0x28344c],
  konan: [1, 1, 0xe9e5e3, 0xc36e55],
  itachi: [1, 2, 0xc82133, 0x413150],
  zetsu: [1, 3, 0x668552, 0x564f66],
  kisame: [-1, 2, 0xd69539, 0x374458],
  kakuzu: [-1, 1, 0x827559, 0x303c39],
  hidan: [-1, 0, 0xd28453, 0x413143],
  sasori: [-1, 4, 0x954c89, 0x423449],
}

// Every pose, including weapon grip, uses exactly the same vertices.
// Trace the shank directly around the unsmoothed proximal phalanx.
export function signet(b, ring, rows, centers, thumb, s) {
  const offset = thumb ? 4 : 2
  const loop = (t, r) =>
    rows[offset].map((p, i) => {
      const center = centers[offset].clone().lerp(centers[offset + 1], t)
      return p
        .clone()
        .lerp(rows[offset + 1][i], t)
        .lerp(center, -r)
    })
  const band = [loop(0.01, 0), loop(0.07, 0.19), loop(0.72, 0.19), loop(0.78, 0)]
  b.skin(band, (i, j) => tint(0xb8a59a, [0.6, 1.22, 0.86, 0.45][j]), METAL)
  const center = centers[offset].clone().lerp(centers[offset + 1], 0.49)
  const index = thumb ? (s > 0 ? 11 : 3) : 7
  const p = loop(0.49, 0.13)[index]
  const axis = p.clone().sub(center).normalize()
  const across = centers[offset + 1].clone().sub(centers[offset]).normalize()
  const along = axis.clone().cross(across).normalize()
  const bezel = [
    [0, 0.0084],
    [0.003, 0.0092],
    [0.004, 0.0076],
    [0.0042, 0.0065],
    [0.005, 0.0001],
  ].map(([d, r]) =>
    array(12, (i) => {
      const a = (i * PI) / 6
      return p
        .clone()
        .addScaledVector(axis, d)
        .addScaledVector(across, r * cos(a))
        .addScaledVector(along, r * sin(a))
    }),
  )
  b.skin(bezel, (i, j) => [0x6a5451, 0xc0ad9c, 0x7d685e, ring[2], tint(ring[2], 1.22)][j], METAL)
}

// Concave opening on Deidara's palms. The lips curve around the pad
// of the thumb. Keep the tongue short enough to allow a closed fist.
export function clayPalm(b, s) {
  const rows = line(7, (t) =>
    line(17, (u) => {
      const x = 2 * u - 1,
        curve = 1 - x * x
      return V(
        0.028 * x,
        0.045 + 0.004 * x * x + (t - 0.5) * 0.018 * curve,
        0.0245 - 0.0045 * x * x + 0.004 * x * s + 0.003 * curve,
      )
    }),
  )
  b.skin(
    rows,
    (i, j) => [0x9b493b, 0x702734, 0x512137, 0x501d30, 0x29121a, 0xffeee0, 0x874533][j],
    skin,
    true,
    false,
  )
  b.pipe(rows.at(-1), 0.00155, 0x73362d, skin, 6)
  b.pipe(rows[0], 0.0015, 0xa9624e, skin, 6)
  const tongue = line(8, (t) =>
    line(7, (u) => {
      const x = u * 2 - 1
      return V(
        s * (0.003 + 0.008 * t) + 0.013 * x * (1 - 0.44 * t),
        0.044 - 0.019 * t + 0.004 * x * x,
        0.027 + 0.006 * sin(t * PI * 0.8) - 0.002 * x * x,
      )
    }),
  )
  b.skin(tongue, (i, j) => tint(0xcf6363, 0.93 + 0.07 * sin(i) - 0.07 * cos(j)), skin, true, false)
}

// A riveted metal plate sits on the back of the hand. It stays above
// the moving wrist seam and ends before the finger articulation.
export function glovePlate(b, v, s) {
  const surface = (u, t, lift) => {
    const w = 2 * u - 1
    const x = (0.024 + 0.006 * t) * w
    return V(
      x + s * 0.001,
      0.014 + 0.048 * t + 0.003 * w * w * (1 - 2 * t),
      -0.024 + 0.0043 * t + 0.0066 * w * w - lift,
    )
  }
  for (const [d, color, mat] of [
    [0.0012, 0x191925, leather],
    [0.0034, 0xa6a7ae, METAL],
  ]) {
    const plate = line(7, (t) =>
      line(13, (u) => {
        const margin = mat === METAL ? 0.064 : 0
        return surface(margin + (1 - 2 * margin) * u, margin + (1 - 2 * margin) * t, d)
      }),
    )
    b.skin(plate, (i, j) => tint(color, [0.52, 1, 1.04, 1.09, 0.98, 0.89, 0.62][j]), mat, true, false)
  }
  if (!v.hi) return
  for (const u of [0.16, 0.84])
    for (const t of [0.18, 0.82]) {
      const p = surface(u, t, 0.004)
      b.ball(p.x, p.y, p.z, 0.0022, 0.0022, 0.0014, 0x41404e, METAL, 6)
    }
  if (v.character === 'kakashi') {
    const mark = line(31, (t) => {
      const a = 1.4 - t * 10.8
      return surface(0.49 + 0.222 * t * cos(a), 0.5 + 0.218 * t * sin(a), 0.004)
    })
    mark.push(surface(0.74, 0.31, 0.004), surface(0.46, 0.31, 0.004))
    b.pipe(mark, 0.0013, 0x232531, METAL, 4)
  }
}
