import { V, tint, WOOD, METAL, GOLD, GLASS, LIGHT, ROOF, CLOTH, PI, TAU } from './geo.js'
import { sign, quad } from './ink.js'
const { sin, cos, min, max, abs, floor } = Math
const flax = 0xffefc6,
  brass = 0xda9c45,
  waving = 25
const signs = {
  forge: 19,
  loom: 26,
  harvest: 24,
  study: 33,
  tea: 6,
  paper: 34,
  fish: 27,
  herb: 5,
  bath: 13,
  kiln: 32,
}
const sides = [-1, 1]

// Local measurements select the joinery. The town's random stream is
// reserved for its existing glazing, roof colours and parcel placement.
export function joinery(b, site, dye, stone) {
  const { tile, trim, accent, trade } = dye
  const key = site.id === 'jomae'
  const armored = site.style === 'iron'
  const steel = site.style === 'ame' || site.style === 'modern'
  const snow = site.style === 'snow'
  const woven = ['loom', 'paper', 'herb', 'bath', 'tea'].includes(trade)
  const dark = tint(trim, 0.76),
    oak = tint(trim, armored ? 1.69 : 1.41),
    gold = key ? accent : brass
  const base = steel ? METAL : WOOD
  const box = (x, y, z, w, h, d, c = trim, m = base) => b.box(x, y, z, w, h, d, c, 0, m)
  const face = (x, y, z, w, h, c = trim, m = base) =>
    b.face(
      V(x - w / 2, y - h / 2, z),
      V(x + w / 2, y - h / 2, z),
      V(x + w / 2, y + h / 2, z),
      V(x - w / 2, y + h / 2, z),
      c,
      m,
    )
  // A projected moulding shares its unseen back with the facade. Orienting
  // the surround by axis keeps both the head and sill readable from below.
  function ledge(x, y, z, w, h, d, c, m = base) {
    face(x, y, z, w, h, c, m)
    for (const s of sides) {
      const Y = y + (s * h) / 2
      b.face(
        V(x - (s * w) / 2, Y, z),
        V(x + (s * w) / 2, Y, z),
        V(x + (s * w) / 2, Y, z - d),
        V(x - (s * w) / 2, Y, z - d),
        s > 0 ? tint(c, 1.14) : tint(c, 0.73),
        m,
      )
    }
  }
  const rail = (x, y, z, w, h, d, c = trim, m = base) =>
    b.pipe([V(x - w, y - h, z - d), V(x + w, y + h, z + d)], 0.083, c, m, 4)
  const pick = (k) => abs(floor(k * 7811 + sin(k * 19.72) * 135))
  function window(x, y, z, w, h, color, detail, k, curve = false) {
    const variant = pick(x * 0.173 + y + 1.319 * k)
    const warm = (color != null && color >> 16 > 155) || (!color && variant % 6 === 0)
    const glass = warm ? color || 0xe4ab6c : [0x80969e, 0x566976, 0x588295, 0x708796, 0x5c7284][variant % 5]
    const width = w + 0.24
    if (!detail && !curve) {
      face(x, y, z, width, h + 0.197, trim)
      face(x, y, z + 0.035, w, h, glass, GLASS)
      face(x, y, z + 0.072, 0.093, h, oak)
      face(x, y + h * 0.221, z + 0.073, w, 0.083, oak)
      ledge(x, y - h * 0.5 - 0.086, z + 0.23, width + 0.22, 0.141, 0.35, oak)
      return
    }
    // The chamfered reveal is one continuous ring, inset against the sash.
    const ring = (W, H, Z) => [V(x - W, y - H, Z), V(x + W, y - H, Z), V(x + W, y + H, Z), V(x - W, y + H, Z)]
    const front = z + 0.124,
      outer = ring(w / 2 + 0.116, h / 2 + 0.115, front),
      inner = ring(w / 2, h / 2, z + 0.045)
    if (curve) {
      const depth = 0.075 + 0.12 * w
      for (const side of [-1, 1]) {
        const X = x + side * (w / 2 + 0.116)
        b.face(
          V(X, y - h / 2 - 0.115, z - depth),
          V(X, y - h / 2 - 0.115, front),
          V(X, y + h / 2 + 0.115, front),
          V(X, y + h / 2 + 0.115, z - depth),
          oak,
          base,
        )
      }
    }
    for (let j = 0; j < 4; j++)
      b.face(
        outer[j],
        outer[(j + 1) % 4],
        inner[(j + 1) % 4],
        inner[j],
        j === 0 ? tint(oak, 1.29) : trim,
        base,
      )
    face(x, y, z + 0.046, w, h, glass, GLASS)
    if (!detail) {
      face(x, y, front + 0.012, 0.088, h, oak)
      face(x, y + h * 0.221, front + 0.013, w, 0.083, oak)
      ledge(x, y - h * 0.5 - 0.086, z + 0.23, width + 0.22, 0.141, 0.35, oak)
      return
    }
    const lip = armored ? tile : oak
    ledge(x, y - h * 0.5 - 0.083, z + 0.265, width + 0.22, 0.159, 0.34, oak)
    ledge(x, y + h * 0.5 + 0.112, z + 0.324, width + 0.28, 0.166, 0.39, lip)
    face(x, y + h * 0.5 + 0.05, z + 0.329, width + 0.29, 0.042, armored ? gold : trim)
    face(x, y, front + 0.01, 0.081, h, oak)
    face(x, y + h * 0.19, front + 0.011, w, 0.081, oak)
    if (variant % 4 === 0 && !steel) {
      // Louvered outer shutters.
      const side = variant % 8 === 0 ? -1 : 1,
        sw = min(0.55, 0.28 * w)
      const X = x + side * (w * 0.5 - 0.42 * sw)
      box(X, y, front + 0.085, sw, h, 0.141, oak)
      for (let j = -2; j <= 2; j++) face(X, y + j * h * 0.165, front + 0.166, sw * 0.92, 0.096, trim)
      face(X - side * sw * 0.36, y, front + 0.174, 0.061, h, lip)
    } else if (armored || steel) {
      for (let side of sides) face(x + side * w * 0.313, y, front + 0.01, 0.057, h, tint(trim, 1.58), METAL)
    }
  }
  function shelf(span, y, variant, rich) {
    const w = span * (variant % 2 ? 0.786 : 0.605)
    const timber = armored ? tile : oak
    box(0, y + 0.142, 0.419, w * 2 + 0.22, 0.239, 0.976, timber)
    for (const s of sides) {
      rail(s * w * 0.87, y - 0.091, 0.43, 0, 0.269, 0.392, trim)
      box(s * w, y + 0.68, 0.53, 0.105, 0.931, 0.111, oak)
      box(s * w, y + 1.12, 0.46, 0.112, 0.128, 0.86, accent)
    }
    box(0, y + 1.11, 0.844, 2 * w + 0.2, 0.111, 0.11, accent)
    box(0, y + 0.456, 0.84, 2 * w, 0.08, 0.08, oak)
    const bars = max(3, Math.ceil(w / 0.777))
    for (let j = -bars; j <= bars; j++) face((w * j) / bars, y + 0.69, 0.844, 0.096, 0.81, trim)
    if (variant % 3 === 0) {
      for (let q = -1; q <= 1; q++) {
        const x = q * 0.639
        const p = (u, v) => V(x + u * 0.305, y + 1.14 - v * (0.61 + q * 0.087), 0.918 + 0.043 * v)
        b.face(p(-1, 1), p(1, 1), p(1, 0), p(-1, 0), q ? tile : accent, waving)
        face(x, y + 0.981, 0.954, 0.41, 0.069, flax, waving)
      }
    } else if (rich) {
      for (let s of sides) {
        const x = s * w * 0.519
        box(x, y + 0.648, 0.71, w * 0.464, 0.286, 0.425, oak)
        for (let j = -2; j <= 2; j++) {
          const X = x + j * w * 0.078,
            Y = y + 0.897 + 0.06 * sin(j * 3.1)
          quad(
            b,
            [
              V(X - 0.36, Y - 0.24, 0.79),
              V(X + 0.36, Y - 0.24, 0.79),
              V(X + 0.39, Y + 0.32, 0.94),
              V(X - 0.33, Y + 0.36, 0.94),
            ],
            V(0, 0.27, 0.966),
            j % 2 ? 0x779443 : 0x617b48,
            3,
            0.002,
            0.002,
            0.494,
          )
        }
      }
    }
  }
  function storey(span, y, step, j, i, floors, quality) {
    const variant = pick(span + step)
    if (!quality && j > 0) ledge(0, y + 0.049, 0.178, 2 * span, 0.213, 0.219, trim)
    if (j === 0) {
      ledge(0, 0.795, 0.216, span * 2, 0.124, 0.301, oak)
      if (!quality)
        for (const s of sides)
          box(s * (span - 0.103), step * floors * 0.5, 0.042, 0.237, step * floors, 0.251, trim)
      if (i !== 0 && (variant + i) % 3 === 1) {
        // A broad kickboard with pegged uprights along the workshop wall.
        face(0, 0.941, 0.064, span * 2 - 0.342, 0.314, oak)
        for (let q = -2; q <= 2; q++) face(q * span * 0.372, 0.931, 0.093, 0.104, 0.337, trim)
      }
    }
    if (j === floors - 1) {
      ledge(0, y + step - 0.243, 0.21, 2 * span, 0.228, 0.3, trim)
      if (!i || (quality && !steel))
        for (let k = -2; k <= 2; k++) {
          box(k * span * 0.389, y + step - 0.379, 0.37, 0.183, 0.254, 0.79, oak)
          if (armored) face(k * span * 0.389, y + step - 0.351, 0.77, 0.143, 0.134, gold, METAL)
        }
    }
    if (
      j === 1 &&
      ((i === 0 && !(site.style === 'spring' && quality)) || (quality && i === (variant % 2 ? 1 : 3)))
    )
      shelf(span, y, variant, quality || armored)
    else if (j > 0 && (variant + i + j) % 3 === 0) {
      const c = variant % 2 ? tile : tint(tile, 1.466)
      b.face(
        V(-span, y - 0.019, 0.694),
        V(span, y - 0.019, 0.694),
        V(span, y + 0.297, 0),
        V(-span, y + 0.297, 0),
        c,
        ROOF,
      )
      ledge(0, y - 0.069, 0.709, span * 2, 0.123, 0.511, oak)
    }
  }
  function lock(x, y, z, s, c) {
    // The squared key bow, shaft and teeth are the sign of a Jômae smith.
    for (const q of sides) {
      face(x + q * 0.179 * s, y + 0.237 * s, z, 0.087 * s, 0.431 * s, c, GOLD)
      face(x, y + (0.237 + q * 0.173) * s, z, 0.326 * s, 0.084 * s, c, GOLD)
    }
    face(x, y - 0.222 * s, z, 0.081 * s, 0.514 * s, c, GOLD)
    for (let q = 0; q < 2; q++)
      face(x + 0.094 * s, y - (0.242 + 0.17 * q) * s, z, 0.204 * s, 0.082 * s, c, GOLD)
  }
  function entrance(span, quality, variant, drum = false) {
    const word = signs[trade] ?? 21
    const porch = (variant >> 2) % 5
    const width = min(porch === 1 ? 2.163 : 3.21, span * 0.7)
    const cloth = variant % 2 ? accent : tile
    const light = variant % 3 === 1 ? 0xff621d : 0xffae56
    // Heads of the porch are let into the wall. Keep the entrance flush
    // enough for a player running around the existing collision footprint.
    box(0, 3.257, 0.462, width * 2, 0.123, 0.937, trim)
    b.face(
      V(-width - 0.08, 3.32, 1),
      V(width + 0.08, 3.32, 1),
      V(width + 0.08, 3.579, -0.077),
      V(-width - 0.08, 3.579, -0.077),
      tile,
      ROOF,
    )
    ledge(0, 3.33, 0.994, width * 2 + 0.18, 0.135, 0.16, armored ? gold : oak)
    for (const s of sides) {
      box(s * 1.073, 1.536, 0.271, 0.126, 3.043, 0.156, oak)
      if (porch === 1 || porch === 3) {
        // Paper-faced shop doors and narrow strips of lacquered lattice.
        face(s * 0.48, 1.913, 0.35, 0.81, 1.867, porch === 1 ? 0xf0c786 : 0x96a6a6, GLASS)
        for (let j = -1; j <= 1; j++) {
          face(s * 0.48 + j * 0.209, 1.913, 0.361, 0.042, 1.883, trim)
          face(s * 0.48, 1.721 + j * 0.388, 0.365, 0.82, 0.05, trim)
        }
        box(s * 1.215, 1.627, 0.48, 0.19, 3.209, 0.191, porch === 1 ? trim : accent)
        box(s * 1.215, 0.354, 0.48, 0.244, 0.714, 0.272, stone, 0)
      } else {
        face(s * 0.48, 2.053, 0.348, 0.079, 0.902, trim)
        face(s * 0.48, 2.26, 0.352, 0.787, 0.068, trim)
      }
      for (const dy of [0.59, 1.439]) face(s * 0.48, dy, 0.311, 0.86, 0.084, trim)
      face(s * 0.102, 1.321, 0.342, 0.099, 0.272, brass, METAL)
      const x = s * (width - 0.281)
      if (s < 0 && (drum || (!quality && variant % 3 !== 0))) continue
      rail(x, 2.937, 0.357, 0, 0.266, 0.32, oak)
      const z = 0.715
      if (quality || (armored && variant % 2)) {
        b.lathe(
          x,
          2.606,
          z,
          [
            [-0.386, 0.13],
            [-0.256, 0.233],
            [0.248, 0.233],
            [0.386, 0.13],
          ],
          light,
          LIGHT,
          6,
        )
        for (let t of sides) box(x, 2.606 + t * 0.372, z, 0.3, 0.091, 0.279, trim, METAL)
      } else {
        box(x, 2.606, z, 0.392, 0.743, 0.34, trim)
        box(x, 2.607, z, 0.411, 0.57, 0.367, light, LIGHT)
      }
    }
    if (porch === 2 || porch === 4) {
      // A framed transom above the threshold, with a second diagonal brace.
      const tone = porch === 2 ? oak : accent
      box(0, 2.916, 0.848, 2.941, 0.474, 0.168, tone)
      for (const q of sides) {
        face(0, 2.916 + q * 0.181, 0.936, 2.856, 0.034, brass, METAL)
        rail(q * 1.159, 2.846, 0.54, 0, 0.293, 0.278, trim)
      }
      if (key) lock(0, 2.912, 0.957, 0.331, flax)
      else sign(b, 0, 2.912, 0.946, 0.381, 0.344, word)
      for (let j = -4; j <= 4; j++)
        if (j) face(j * 0.299, 2.916, 0.944, 0.05, 0.246, trim)
    } else if (woven || variant % 4 !== 0) {
      const count = porch === 3 ? 7 : porch === 1 ? 3 : 5
      const center = (count - 1) / 2
      for (let j = 0; j < count; j++) {
        const dx = min(width - 0.603, 1.854) / count
        const p = (u, v) =>
          V(
            (j - center) * 2 * dx + u * dx * 0.962,
            3.2 - v * (0.571 + 0.084 * cos(variant + 2 * j)),
            0.852 + 0.082 * sin(u + j) * v,
          )
        b.face(p(-1, 1), p(1, 1), p(1, 0), p(-1, 0), j % 2 || variant % 2 ? cloth : trim, waving)
        if (!j || j === count - 1) face((j - center) * 2 * dx, 2.818, 0.95, dx * 1.614, 0.047, flax, waving)
      }
    }
    const X = drum ? -1.721 : -min(span - 0.641, width + 0.693)
    if (drum) {
      // The side of a cylindrical house falls away behind its sign.
      box(X, 2.21, -0.307, 0.136, 1.108, 0.981, oak)
      face(0, 1.551, 0.031, 2.09, 3.027, trim)
    }
    if (!drum && span > 4.82 && variant % 3 === 0) {
      const offset = span * 0.617
      const width = span * 0.476
      box(offset, 0.547, 0.432, width, 1.07, 0.678, oak)
      box(offset, 1.11, 0.432, width + 0.16, 0.135, 0.827, tint(oak, 1.32))
      for (let j = 0; j < 4; j++) face(offset, 0.281 + j * 0.212, 0.779, width, 0.052, trim)
      for (let j = 0; j < 5; j++) {
        const X = offset + width * (j - 2) * 0.169
        const H = 0.323 + ((j * variant) % 7) * 0.053
        if (armored || trade === 'forge') {
          box(X, 1.15 + H / 2, 0.529, 0.092, H, 0.125, tint(oak, 1.52))
          box(X, 1.16 + H, 0.529, 0.304, 0.166, 0.211, j % 2 ? trim : gold, METAL)
        } else {
          b.lathe(
            X,
            1.172,
            0.51,
            [
              [0, 0.121],
              [0.134, 0.163],
              [H - 0.032, 0.103],
              [H, 0.069],
            ],
            j % 2 ? accent : tile,
            14,
            5,
          )
        }
      }
    }
    if (!drum && porch === 4) {
      // Side-on blade sign visible as the player comes down the street.
      box(X, 2.833, 0.493, 0.119, 0.127, 1.181, trim)
      b.place(X, 2.057, 0.731, PI / 2, () => {
        box(0, 0, 0, 0.57, 1.491, 0.129, dark)
        for (const s of [0, PI])
          b.place(0, 0, 0, s, () => {
            face(0, 0, 0.071, 0.484, 1.378, key ? tile : flax, CLOTH)
            if (key) lock(0, 0, 0.083, 0.842, brass)
            else sign(b, 0, 0, 0.081, 0.437, 1.207, word)
          })
      })
      return
    }
    box(X, 2.21, 0.239, 0.853, 1.787, 0.327, trim)
    face(X, 2.21, 0.414, 0.739, 1.659, key ? tile : word % 3 ? flax : trim, CLOTH)
    if (key) lock(X, 2.21, 0.425, 1.41, brass)
    else sign(b, X, 2.21, 0.43, 0.603, 1.399, word)
    for (let t of sides) box(X, 2.21 + t * 0.855, 0.242, 0.953, 0.1, 0.408, oak)
  }
  function drum(r, h, n, y, quality, step, floors) {
    const variant = pick(r + h)
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n
      b.place(r * sin(a), y, r * cos(a), a, () => {
        const span = r * sin(PI / n)
        if (!i && h > 3.45 && y === 0) entrance(max(3.34, min(4.55, span * 1.631)), quality, variant, true)
        if (i === 1 || i === n - 1 || (quality && i % 3 === 1)) {
          const radius = sin(PI / n) * r
          const x = (i === 1 ? -1 : 1) * radius * 0.928
          const z = -(1 - cos(PI / n)) * r
          box(x, h * 0.5, z, 0.193, h, 0.402, steel ? accent : trim)
          if (quality || armored) box(x, h - 0.406, z + 0.068, 0.33, 0.32, 0.71, oak)
        }
        if (floors > 1 && i === 0 && armored) shelf(span, step, variant, false)
      })
    }
  }
  function roof(w, d, h, rise, quality) {
    const ratio = snow ? 0.8 : 0.473
    const variant = pick(w + d + rise)
    const ridge = w * ratio
    for (const side of sides) {
      const crest = side * (ridge + 0.279)
      box(crest, h + rise + 0.329, 0, 0.327, 0.126, 0.479, armored ? gold : trim, METAL)
      for (const end of sides) {
        b.pipe(
          [
            V(w * side, h + 0.14 * rise, d * end),
            V((w + ridge) * 0.5 * side, h + 0.483 * rise, d * 0.5 * end),
            V(ridge * side, h + rise, 0),
          ],
          0.124,
          tint(tile, 1.17),
          ROOF,
          4,
        )
      }
      if ((quality || armored) && !snow) {
        b.pipe(
          [
            V(crest, h + rise + 0.038, 0),
            V(crest + side * 0.341, h + rise + 0.18, 0),
            V(crest + side * 0.513, h + rise + 0.461, 0),
          ],
          [0.18, 0.114, 0.037],
          gold,
          METAL,
          5,
        )
      }
    }
    if (variant % 3 !== 1) {
      const x = (variant % 2 ? -1 : 1) * w * 0.397,
        z = -d * 0.371,
        Y = h + rise + 0.32
      box(x, h + rise * 0.701, z, 0.704, rise * 0.813, 0.725, stone, 0)
      box(x, Y - 0.227, z, 0.791, 0.268, 0.787, dark, METAL)
      box(x, Y, z, 0.914, 0.21, 0.911, oak)
      if (quality)
        for (let j = 0; j < 3; j++) face(x, Y - 0.357 + j * 0.094, z + 0.407, 0.756, 0.043, brass, METAL)
    }
  }
  function terrace(w, d, h, quality) {
    const variant = pick(h + d)
    const y = h + 0.262
    if (!quality) {
      box(0, y, -d, w * 2, 0.465, 0.225, trim)
      box(w, y, 0, 0.225, 0.465, d * 2, trim)
    }
    const x = -w * 0.49,
      z = -d * 0.371
    if (variant % 2) {
      b.lathe(
        x,
        y,
        z,
        [
          [0, 1.217],
          [0.769, 1.217],
          [0.91, 1.086],
        ],
        tint(tile, 1.45),
        METAL,
        7,
      )
      box(x, y + 0.39, z + 1.153, 0.64, 0.24, 0.135, accent)
    } else {
      box(x, y + 0.35, z, 2.881, 0.788, 1.932, stone, 0)
      box(x, y + 0.773, z, 3.021, 0.151, 2.11, trim)
      for (let q = 0; q < 4; q++) face(x, y + 0.126 + q * 0.14, z + 0.986, 2.36, 0.096, dark, METAL)
    }
  }
  return { window, storey, entrance, drum, roof, terrace, pick }
}
