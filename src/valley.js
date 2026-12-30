import { distantGrid } from './renderDetail.js'
import { indexCliff } from './cliffSurface.js'
import { effigy, distantEffigy } from './effigies.js'
import { Batch, V, array, rand, clamp, tint, sin, cos, abs, PI, TAU, CLIFF } from './geo.js'
import { grove } from './trees.js'
export { grove }
const noise = (x, y) =>
  sin(3.1 * x + 1.6 * y) +
  0.52 * cos(7 * x - 4.1 * y) +
  0.32 * sin(x * 14.2 + y * 8.6) +
  0.174 * cos(37 * x - 10 * y) +
  0.08 * sin(x * 62 + y * 35)
const rock = 0xc28b60
export function valley(add, solids, mobile, views) {
  let b = new Batch(mobile)
  // Only simplify the non-interactive ridges behind the climbable cliffs.
  const rings = mobile ? 10 : 24, segments = mobile ? 360 : 670
  for (let layer = 0; layer < 3; layer++) {
    let radius = 287 + layer * 103
    let rows = array(rings + 1, (j) =>
      array(segments + 1, (i) => {
        let a = (i / segments) * TAU,
          h = j / rings,
          f = sin(a) * 0.73 - 0.27 * cos(a * 3)
        let r = radius * (0.68 + 0.36 * h) + 7 * noise(f * 4 + layer, h * 0.98) + 2 * noise(f * 15, h * 1.33)
        let y =
          -7 + h * (53 + layer * 34 + 19 * noise(f * 2 + layer * 2, h * 0.33) + 4 * noise(8 * f, h * 0.38))
        // Fine breaks in the distant skyline survive where the broad folds flatten.
        const ridge = noise(sin(a) * 31 + layer * 3, 29 * cos(a) + h * 2.37)
        y += (2.91 + layer * 0.53) * ridge * h ** 3
        r += 1.77 * ridge
        // Open the southern pass through all three backdrop ridges.
        y = -9 + (9 + y) * clamp((-cos(a) - 0.74) / 0.2)
        return V(r * sin(a), y, r * cos(a))
      }),
    )
    b.skin(rows, (i, j) => tint([0x506c43, 0x515c51, 0x675955][layer], rand(0.82, 1.12)), 0, true, false)
    // Keep the random sequence of the playable terrain identical on all devices.
    for (let i = (rings + 1) * (segments + 1); i < 39 * 861; i++) rand()
  }
  // Keep the decorative skyline out of both cliff collision and detail ranges.
  add(b).userData.cliff = true
  // Sedimentary shelves are cut by vertical erosion channels. Depth follows a series
  // of broad buttresses, leaving intact stone between the five recesses.
  function cliff(x, y) {
    const t = y + 0.68 * noise(x * 0.063, y * 0.017) + 0.63 * sin(x * 0.21)
    const s = x + 0.49 * noise(x * 0.107, y * 0.059) + 0.43 * sin(y * 0.27 + x * 0.12)
    const cut = abs(sin(s * 0.55 + sin(s * 0.42) + 0.45 * sin(1.09 * s)))
    const layers = 0.45 * noise(x * 0.058, t * 0.099) + 0.169 * noise(x * 0.23, t * 0.44)
    const seam = abs(sin(t * 0.427 + 0.43 * cos(x * 0.17 + t * 0.071)))
    const u = clamp((abs(x) - 72) * 0.04)
    const pillar = (1 - cos((x * TAU) / 31)) * 0.5
    const base = 2.7 * noise(s * 0.047, y * 0.013) + 1.62 * noise(s * 0.119, y * 0.023)
    let z = -131.5 - 0.00042 * x * x + base * (0.58 + u * 0.36) + 1.4 * cut ** 0.38 - 1.68 * (1 - cut) ** 6
    z += 9.14 * pillar ** 2 * clamp((y - 27) / 13) * (1 - u)
    z += 6.3 * clamp((29 - t) * 0.64) + 3.6 * clamp((16 - t) * 0.87) + 3.1 * clamp((9 - t) * 0.65)
    z += 2.37 * clamp((67 - t) * 0.75) + 1.28 * clamp((48 - t) * 1.8) + 3.03 * clamp((35 - t) * 0.96)
    z += 0.82 * layers - 0.87 * (1 - seam) ** 4
    return V(x, y, z)
  }
  function top(x) {
    return (
      77 +
      cos(x * 0.068) * 2.91 +
      sin(x * 0.174) * 1.46 +
      2.19 * noise(x * 0.044, 9) +
      1.17 * noise(x * 0.135, 3) +
      3.6 * clamp(1 - abs(x * 0.018)) -
      73 * clamp((abs(x) - 131) / 56) ** 1.77
    )
  }
  for (let i = 0; i < 15; i++) {
    const rows = array(112, (j) =>
      array(68, (k) => {
        const x = (i - 7.5) * 25 + (k / 67) * 25
        return cliff(x, -3 + ((top(x) + 3) * j) / 111)
      }),
    )
    b.skin(
      rows,
      (i, j) => {
        const { x, y, z } = rows[j][i]
        const seam = abs(sin(y * 0.462 + 0.19 * sin(x * 0.41) + 0.29 * sin(x * 0.17)))
        const occlusion = clamp((z + 131.5 + 0.00042 * x * x) / 6)
        const band = 0.052 * sin(y * 0.31 + x * 0.023) + 0.068 * seam
        return tint(rock, (0.783 + band + 0.12 * occlusion) * rand(0.91, 1.08))
      },
      CLIFF,
      true,
      false,
    )
    const last = rows.at(-1)
    b.skin(
      [last, last.map((p) => V(p.x, p.y - 2, -170)), last.map((p) => V(p.x, 0, -184))],
      0x748145,
      0,
      true,
      false,
    )
    const section = add(b)
    distantGrid(section, rows[0].length, rows.length, mobile ? 115 : 210)
    indexCliff(solids, section)
  }
  // Broken escarpment lips continue beneath each portrait. Uneven slabs and
  // tapering columns retain geological relief at roof level.
  for (let i = 0; i < 108; i++) {
    const x = (i - 54) * 3.19,
      z = -123.9 - 0.00042 * x * x,
      y = rand(17, 25),
      h = rand(0.77, 1.5)
    let top = y + rand(2, 7)
    if (i % 5 === 0) top += rand(1, 5)
    const width = rand(1.6, 4.7),
      d = rand(2.5, 6.45),
      drift = rand(-1, 1)
    const rows = array(13, (j) =>
      array(11, (k) => {
        const a = (TAU * k) / 11,
          f = j / 12,
          g = 1 - 0.29 * cos(f * TAU) + 0.11 * sin(j * 4.8 + i * 3)
        return V(
          x + width * g * sin(a) + drift * f,
          top - (1 - f) * Math.max(13 * h, top * clamp((abs(x) - 85) / 40)) + 0.52 * noise(k * 0.32, f),
          z + d * g * cos(a) + 0.21 * noise(k * 0.556, j * 0.61),
        )
      }),
    )
    const c = tint(rock, rand(0.87, 1.044))
    b.skin(rows, (i, j) => tint(c, 0.87 + 0.11 * sin(i * 3.18 + j * 0.4)), CLIFF)
    const rim = rows.at(-1)
    for (let k = 0; k < 11; k++) b.tri(rim[k], rim[(k + 1) % 11], V(x, top + 0.16, z), c, CLIFF)
    if (i % 27 === 0) indexCliff(solids, add(b))
  }
  // Rock left around the neckline fades into the shelf below the carvings.
  // Localised pillars reach the temples, putting the portraits in relief.
  for (let i = 0; i < 5; i++) {
    const center = (i - 2) * 31
    for (let n = -4; n <= 4; n++) {
      const side = n / 4
      const x = center + 3.74 * n,
        z = -124.2 + 1.621 * cos(n * 2.08 + i * 17.53)
      const width = rand(3.21, 6.17),
        press = 1 - abs(side)
      const height =
        [37, 39, 43, 38, 35][i] - 4 * abs(side) + rand(-2, 3.8) + (abs(n) === 4 ? rand(13, 23) : 0)
      const bottom = rand(16, 24)
      const profile = array(21, (j) =>
        array(14, (k) => {
          const f = j / 20,
            a = (k * TAU) / 14
          const base = 1 - 0.41 * f + 0.16 * sin(f * PI) + 0.061 * noise(a * 0.566, f * 2.49)
          const ripple = 0.34 * noise(j * 0.147, k * 0.312)
          const depth = base * (5.24 + 2.18 * press + ripple) - 0.24 + noise(k * 0.719, f * 0.847) * 0.69
          return V(
            x + sin(a) * (base * width + ripple) + 0.45 * sin(k * 1.83 + f * 0.79),
            bottom + f * (height - bottom) + 0.52 * noise(k * 0.34, f * 1.27),
            z +
              depth * cos(a) +
              0.28 * noise(k * 0.227, j * 0.312) -
              1.73 * f * f +
              1.06 * sin(f * 3.947 + n * 1.418),
          )
        }),
      )
      let shade = tint(rock, rand(0.87, 1.08))
      b.skin(profile, (ii, j) => tint(shade, 0.92 + 0.083 * sin(ii * 2.07 + j * 0.58)), CLIFF)
      const top = profile.at(-1)
      for (let j = 0; j < 14; j++) b.tri(top[j], top[(j + 1) % 14], V(x, height + 0.47, z), shade, CLIFF)
    }
    indexCliff(solids, add(b))
  }
  for (let i = 0; i < 5; i++) {
    let x = (i - 2) * 31
    b.place(
      x,
      [51, 54, 59, 52, 50][i],
      -124.65 + 0.92 * cos(i * 3),
      [0.101, -x * 0.0032, 0],
      () => effigy(b, i),
      [16.8, 16.4, 17.7, 17.2, 16.84][i],
    )
    const portrait = add(b)
    distantEffigy(portrait, mobile ? 105 : 185)
    indexCliff(solids, portrait)
  }
  for (let i = -56; i <= 56; i++) {
    const block = views.section('cliff/' + Math.floor(i / 16))
    b.skyline = block.batch
    let x = i * 3.1,
      y = top(x)
    grove(b, x, y - 3.4, Math.min(-141, cliff(x, y).z - 4.1), rand(1.7, 4.7), false, false)
    if (rand() < 0.4) grove(b, x, 23 + rand(-4, 1), cliff(x, 26).z - 1, rand(2, 5.5), false, false)
    if ((i + 1) % 16 === 0 || i === 56) block.streets.push(add(b))
  }
}
