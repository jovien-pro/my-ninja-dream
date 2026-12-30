import { V, tint, TAU, WOOD, METAL, GLASS, CLOTH, LIGHT, TILE, THATCH, CLIFF } from './geo.js'
import { province } from './provinces.js'
import { random2 } from './cityPlans.js'
const { cos, sin, PI, floor, hypot, max, min } = Math
// Section types: hipped tile, steep thatch, alpine roof, merchant rotunda,
// adobe vault, chimney stack, observation drum, pagoda, rock pedestal.
const forms = {
  garden: 'HHHRHRPH',
  festival: 'RHPRHHHR',
  bath: 'PHHRHRRH',
  palace: 'PPHRHHPH',
  field: 'TTHTTHRH',
  oasis: 'DDDHRDDO',
  mesa: 'ODOHHDRO',
  ruin: 'ODPOSORR',
  island: 'RHRROHRP',
  dock: 'HHHRHOHR',
  port: 'HHROHRRP',
  falls: 'RPHHPRHR',
  peak: 'KPKRKKPO',
  snow: 'AAHAAPAH',
  keep: 'APPOAAHP',
  mill: 'SSOSSRSO',
  metro: 'OOROHSOR',
}
const floorCount = {
  mill: 8,
  metro: 6,
  island: 4,
  peak: 5,
  ruin: 5,
  palace: 4,
  oasis: 3,
  mesa: 3,
  garden: 3,
  festival: 3,
  field: 1,
}
const catalog = new WeakMap()
export const wardSign = (i) => [3, 7, 10, 5, 16, 19, 6, 8][i % 8]
export function sections(p) {
  if (catalog.has(p)) return catalog.get(p)
  const f = province(p.site.id).profile
  const all = Array.from({ length: 16 }, (_, i) => {
    const form = (forms[f] || forms.garden)[(i + p.seed) % 8],
      drum = 'RODSK'.includes(form)
    const u = (k) => random2(p.seed + 651 * i, k)
    const levels = max(
      1,
      (floorCount[f] || 2) + floor(u(3) * 4) - 1 + (i > 10 ? 1 : 0) - (form === 'T' ? 1 : 0),
    )
    const w = 4.12 + u(10) * 2.21,
      d = drum ? w : 3.34 + u(4) * 1.77
    const rise =
      { H: 2.33, T: 4.54, A: 5.72, R: 2.31, D: 3.72, O: 0.29, S: 0.42, P: 3.2, K: 3.04 }[form] *
      (0.85 + u(9) * 0.3)
    const plinth = form === 'K' ? 9 + u(12) * 17 : 0
    const top = levels * 3.28 + plinth + 0.29
    // Keep an unbroken street frontage, then pull the private rooms
    // upstairs back from the parapet. The same section is used at every LOD.
    const variant = ([0, 5, 10, 15, 4, 9, 14, 3, 11, 6, 13, 1, 7, 12, 2, 8][i] + p.seed) % 16
    const retreat = levels >= 2 && ((variant % 4 !== 0 && form !== 'S') || (form === 'S' && i % 3 !== 1))
    const lower = retreat ? max(1, levels - 1 - floor(u(18) * min(3, levels - 1))) : levels
    const signed = u(25) < 0.5 ? 1 : -1
    const setback = retreat ? w * (0.197 + 0.193 * u(19)) : 0
    const W = w - setback,
      D = drum ? W : d - (retreat ? d * (0.033 + 0.21 * u(20)) : 0)
    const X = signed * setback * (drum ? 0.71 : variant % 3 === 0 ? 0.11 : 0.954)
    const Z = (u(26) < 0.5 ? -1 : 1) * (drum ? setback * 0.426 : (d - D) * 0.89)
    const ledge = plinth + 0.29 + lower * 3.28
    const gable = !drum && (form === 'A' || form === 'T' || variant % 5 === 1 || variant % 5 === 2)
    const ridge = gable ? 1 : form === 'P' ? 0.56 : 0.33 + 0.457 * u(15)
    const skew = variant % 3 === 0 && !drum ? signed * 0.37 * D : 0
    const bend = gable ? 0.07 : 0.27 + 0.2 * u(23)
    const pitch = gable ? 0.465 : 0.327 + 0.105 * u(27)
    const cap = variant % 4
    // Radial profile, normalised crown height, material strip.
    const curve =
      form === 'D'
        ? cap === 1 || cap === 3
          ? [
              [1, 0],
              [0.83, 0.08],
              [0.68, 0.64],
              [0.47, 0.93],
              [0.26, 1],
            ]
          : [
              [1, 0],
              [0.83, 0.51],
              [0.53, 0.84],
              [0.16, 1],
            ]
        : cap === 1
          ? [
              [1, 0],
              [0.91, 0.08],
              [0.89, 0.51],
              [0.75, 0.79],
              [0.5, 0.95],
              [0.34, 1],
            ]
          : cap === 2
            ? [
                [1, 0],
                [0.59, 0.23],
                [0.52, 0.46],
                [0.28, 0.52],
                [0.08, 1],
              ]
            : cap === 3
              ? [
                  [1, 0],
                  [0.82, 0.33],
                  [0.4, 0.84],
                  [0.13, 1],
                ]
              : [
                  [1, 0],
                  [0.58, 0.36],
                  [0.21, 1],
                ]
    const works = form === 'O' || form === 'S'
    const stacks = []
    const wind = works && form === 'O' && !['mill', 'metro'].includes(f) && variant % 3 !== 0
    if ((!wind && works) || (!works && i % 5 === 1)) {
      const pair = form === 'S' && cap !== 3,
        height = form === 'S' ? 4 + u(34) * 9 : 1.15 + u(34) * 2.12
      for (let j = 0; j < (pair ? 2 : 1); j++)
        stacks.push({
          x: W * (j ? 0.39 : -0.43),
          r: form === 'S' ? min(1.19, W * 0.32) : 0.45,
          h: height * (1 - j * 0.3),
        })
    }
    const dormer = !drum && rise > 2.65 && variant % 3 === 1 && i % 5 !== 1
    const wing = {
      X,
      Z,
      W,
      D,
      ledge,
      lower,
      cap,
      variant,
      gable,
      ridge,
      skew,
      bend,
      pitch,
      curve,
      wind,
      dormer,
    }
    return {
      form,
      wing,
      drum,
      w,
      d,
      levels,
      plinth,
      top,
      rise,
      works,
      stacks,
      extent: drum ? w + 0.55 : hypot(w + 0.36, d + 0.36),
    }
  })
  catalog.set(p, all)
  return all
}
// The same roof cross-section drives both the mesh and rooftop movement.
export function rooftop(p, o) {
  const { form, drum, w, d, top, rise, works, stacks, wing, levels } = sections(p)[o.num]
  const { x, z, k, ky, y, a } = o
  const h = y + ky * (top + rise),
    front = 0.895 + 0.105 * random2(x + 5, z)
  Object.assign(o, { h, w: k * (w + 0.55), d: (drum ? 1 : front) * k * (d + 0.55), round: drum })
  if (!drum) o.kz = k * front
  const u = cos(a) / k,
    v = sin(a) / k
  o.surface = (X, Z) => {
    const localX = (X - x) * u - (Z - z) * v - wing.X,
      localZ = ((X - x) * v + (Z - z) * u) / (drum ? 1 : front) - wing.Z
    const { W, D, ledge, lower, skew, pitch, bend, ridge, curve, wind, dormer } = wing
    const R = hypot(localX, localZ)
    if (lower < levels && (drum ? R > W + 0.57 : Math.abs(localX) > W + 0.52 || Math.abs(localZ) > D + 0.57))
      return y + ky * (ledge + 0.075)
    for (const chimney of stacks)
      if ((localX - chimney.x) ** 2 + (localZ + 0.8) ** 2 < chimney.r ** 2) return h + ky * chimney.h
    if (works) {
      if (wind) {
        if (Math.abs(localX) < 0.53 * W && Math.abs(localZ) < 0.387 * W) return h + ky * 2.35
      } else if (form === 'O' && o.num % 2) {
        if ((localX - 0.35 * W) ** 2 + (localZ - 0.89) ** 2 < 1.3 ** 2) return h + ky * 2.39
      } else if (Math.abs(localX + 1.04) < 2 && Math.abs(localZ + 1.13) < 1.54) return h + ky * 1.27
      return h
    }
    if (!drum) {
      const f = min(1, Math.abs(localZ - skew) / (D + 0.86 - (localZ > skew ? skew : -skew)))
      const u = min(1, Math.abs(localX) / (W + 0.84))
      const t = max(f, (u - ridge) / max(0.001, 1 - ridge))
      const q = t < 0.46 ? ((1 - pitch) * t) / 0.46 : 1 - (pitch * (1 - t)) / 0.54
      const surface = h + ky * (bend * u - rise * q + (t < 0.065 ? 0.24 : 0))
      if (dormer && Math.abs(localX + 0.24 * W) < 1.36 && localZ > 0 && localZ < D + 0.45)
        return max(surface, h + ky * (0.12 - 0.308 * rise - 0.49 * Math.abs(localX + 0.24 * W)))
      return surface
    }
    const t = min(1, R / (W + (form === 'D' ? 0.61 : 0.95)))
    for (let i = 1; i < curve.length; i++) {
      const [a, b] = curve[i - 1],
        [r, f] = curve[i]
      if (t >= r) return h - ky * rise * (1 - (b + ((f - b) * (a - t)) / (a - r)))
    }
    return h
  }
}
export function residence(plan, i, lod, { b, box, post, wire, flare, plaque, stone }) {
  const { form: F, drum, w, d, levels, top, plinth, rise, stacks, wing } = sections(plan)[i]
  const { accent, trim, tile, plaster, profile } = province(plan.site.id)
  const near = lod < 2,
    rich = !lod,
    sky = lod === 3
  const cold = profile === 'snow'
  const mill = F === 'S',
    factory = mill || F === 'O',
    dome = F === 'D',
    peak = F === 'K'
  const glazing = profile === 'metro' || mill || profile === 'mill',
    twist = (k) => random2(plan.seed + i * 51, k)
  const wall = tint(i % 7 === 4 ? stone : plaster, 0.777 + twist(17) * 0.362)
  const wood = tint(trim, 1.29),
    ink = tint(trim, 0.69)
  const localRoof = [
    tile,
    tile,
    trim,
    profile === 'keep' ? 0x303b49 : accent,
    0x3e5558,
    profile === 'keep' ? 0x72332a : 0x99432c,
  ][(i + plan.seed) % 6]
  const tileC = tint(F === 'T' ? 0xb58a4e : cold ? tile : localRoof, 0.84 + twist(2) * 0.36)
  const roof = dome ? tint(wall, 1.05) : tileC
  const opening = (x, y, z, W, H, col, m = 0) =>
    b.face(
      V(x - W / 2, y - H / 2, z),
      V(x + W / 2, y - H / 2, z),
      V(x + W / 2, y + H / 2, z),
      V(x - W / 2, y + H / 2, z),
      col,
      m,
    )
  const n = drum ? (sky ? 6 : near ? (wing.variant % 3 === 1 ? 8 : w > 5 ? 11 : 10) : 8) : 4
  const lathe = (rows, color, mat = 0, steps = n) =>
    b.lathe(0, 0, 0, rows, color, mat, steps, null, false, -PI / steps)
  const band = (y, h, e, c, m = WOOD) => {
    if (drum)
      lathe(
        [
          [y, w + e],
          [y + h, w + e],
        ],
        c,
        m,
      )
    else box(0, y + h / 2, 0, (w + e) * 2, h, (d + e) * 2, c, m)
  }
  const base = plinth
  if (peak) {
    const r = w * 0.99
    b.lathe(
      0,
      0,
      0,
      [
        [-6, r * 1.41],
        [base * 0.31, r],
        [base * 0.8, r * 0.8],
        [base, r * 1.02],
      ],
      stone,
      CLIFF,
      n,
      (p, a, j) => {
        p.x += 0.43 * sin(4 * a + j * 0.41)
        p.z += 0.39 * cos(7 * a + j * 0.4)
      },
    )
  }
  // Inline the podium and penthouse in a single mesh. Retaining the
  // full podium under terraces keeps every stair and shop on its plot.
  const { X, Z, W, D, ledge, lower, cap, variant, gable, ridge, skew, bend, pitch, curve, wind, dormer } =
    wing
  const stepped = lower < levels
  const podium = variant % 4 === 0 ? stone : variant % 5 === 1 ? tint(accent, 0.84) : tint(wall, 0.89)
  const wallPart = (x, z, W, D, y, Y, c) => {
    if (!drum) {
      box(x, (Y + y) / 2, z, W * 2, Y - y, D * 2, c)
      if (near)
        for (const a of [-1, 1])
          for (const q of [-1, 1])
            box(x + a * W, (Y + max(0, y)) / 2, z + q * D, 0.227, Y - max(0, y), 0.227, trim, WOOD)
    } else {
      b.lathe(
        x,
        0,
        z,
        [
          [y, W],
          [Y, W],
        ],
        c,
        mill ? METAL : 0,
        n,
        null,
        false,
        -PI / n,
      )
    }
  }
  wallPart(0, 0, w, d, peak ? base - 0.25 : -5.75, ledge, stepped ? podium : wall)
  if (stepped) {
    wallPart(X, Z, W, D, ledge - 0.09, top, wall)
    band(ledge - 0.39, 0.48, 0.42, glazing ? trim : cold ? plaster : tileC, glazing ? METAL : cold ? 0 : TILE)
    if (near) {
      // Short rails leave access to landings and avoid clipping
      // the upper rooms along the narrow side of each terrace.
      for (let j = 0; j < n; j++) {
        const a = (j * TAU) / n
        const reach = drum ? w * cos(PI / n) : j % 2 ? w : d
        const gap = reach - (X * sin(a) + Z * cos(a)) - (drum ? W : j % 2 ? W : D)
        if (gap < 0.73) continue
        const span = drum ? 2 * w * sin(PI / n) : 2 * (j % 2 ? d : w)
        b.place(0, ledge, 0, a, () => {
          box(0, 0.92, reach, span + 0.07, 0.11, 0.13, trim, WOOD)
          if (!drum || rich) box(0, 0.47, reach, span, 0.097, 0.083, wood, WOOD)
          const count = drum ? 1 : Math.ceil(span / 2.09)
          for (let t = 0; t <= count; t++)
            box(span * (t / count - 0.5), 0.49, reach, 0.111, 0.93, 0.107, trim, WOOD)
        })
      }
    }
  }
  // Bundled flues and iron galleries divide the tall glazed facades.
  if (glazing && !sky && drum && lower > 3) {
    const y = base + 0.29 + (lower - 2) * 3.28
    if (variant % 3 !== 1) {
      band(y - 0.34, 0.47, 0.71, trim, METAL)
      if (near) {
        band(y + 0.13, 0.14, 0.67, accent, METAL)
        for (let q = 1; q < n; q += 2) {
          b.place(0, 0, 0, (q * TAU) / n, () => {
            const z = w * cos(PI / n)
            wire([0, y - 1.42, z - 0.11], [0, y - 0.33, z + 0.57], 0.124, tileC, METAL)
          })
        }
      }
    }
    if (near) {
      const size = cap === 1 ? 0.59 : 0.31
      const h = cap === 1 ? ledge - 0.42 : y
      for (let q = 0; q < 2; q++) {
        b.place(0, 0, 0, ((q + Math.floor(n / 3)) * TAU) / n, () => {
          const z = w * cos(PI / n) + size
          post(0, -0.96, z, size, h + 0.96, q ? trim : wood, METAL, 6)
          for (let j = 0; j < lower; j += 2) {
            const Y = base + j * 3.28 + 0.58
            if (Y < h) post(0, Y, z, size + 0.099, 0.224, accent, METAL, 6)
          }
        })
      }
    }
  }
  if (lod === 2) band(base - 0.26, 0.7, 0.15, stone, 0)
  if (near) band(peak ? base - 0.52 : -5.9, peak ? 0.87 : 6.25, 0.18, stone, 0)
  if ((near || peak) && lower > 1) band(base + 3.03, 0.22, 0.46, trim)
  // Vary the slope, hip run and ridge line independently, while leaving
  // a weathered timber triangle under the gable on the steeper houses.
  function hip(y, W, D, h, c, main = false) {
    const run = main ? ridge : 0.61
    const curl = main ? bend : 0.31
    const drift = main ? skew : 0
    const pitchRow = (t, H, k) => {
      const w0 = W * (1 - (1 - run) * (1 - t)),
        z = drift * (1 - t),
        d0 = 0.135 + (D - 0.135) * t
      return [
        V(-w0, H + k, z + d0),
        V(0, H, z + d0),
        V(w0, H + k, z + d0),
        V(w0, H + k, z - d0),
        V(0, H, z - d0),
        V(-w0, H + k, z - d0),
      ]
    }
    const brim = pitchRow(1, y, curl),
      middle = pitchRow(0.46, y + h * (main ? pitch : 0.38), curl * 0.81)
    const topRow = pitchRow(0, y + h, curl * 0.91)
    const simple = sky || !main
    const material = F === 'T' ? THATCH : cold ? 0 : TILE
    b.skin(simple ? [brim, topRow] : [brim, middle, topRow], c, material, false)
    if (!sky) b.skin([pitchRow(1, y - 0.228, curl), brim], trim, WOOD, false)
    // Cover the split along the ridge even in the skyline mesh.
    b.face(topRow[0], topRow[1], topRow[4], topRow[5], c, material)
    b.face(topRow[1], topRow[2], topRow[3], topRow[4], c, material)
    if (near) {
      for (const j of [0, 2, 3, 5])
        b.pipe(
          simple ? [brim[j], topRow[j]] : [brim[j], middle[j], topRow[j]],
          0.116,
          tint(c, 1.27),
          material,
          4,
        )
      box(0, y - 0.16, 0, W * 1.98, 0.12, D * 1.97, ink, WOOD)
      box(0, y + h + 0.131, drift, W * (run * 2 + 0.071), 0.295, 0.45, tint(c, 0.87), material)
    }
    if (main && gable && !sky) {
      for (let dir of [-1, 1]) {
        const x = dir * (W - 0.67)
        const left = V(x, y - 0.05, -D + 0.448),
          right = V(x, y - 0.05, D - 0.448),
          peak = V(x, y + h + 0.06, drift)
        b.tri(left, right, peak, wood, WOOD)
        if (near) {
          const X = x + dir * 0.06
          box(X, y + h * 0.276, drift * 0.51, 0.145, h * 0.57, 0.157, trim, WOOD)
          box(X, y + h * 0.28, drift * 0.37, 0.12, 0.166, D * 1.174, tint(trim, 1.5), WOOD)
          for (const d of [-1, 1]) {
            const z = drift * 0.53 + d * D * 0.21
            box(X, y + h * 0.179, z, 0.1, h * 0.317, D * 0.248, ink, WOOD)
            if (rich)
              for (let q = -1; q <= 1; q++)
                box(X + dir * 0.05, y + h * 0.18, z + q * 0.17, 0.08, h * 0.32, 0.063, accent, WOOD)
          }
        }
      }
    }
    if (rich && main) {
      const eaves = Math.ceil(W * 1.47)
      for (let side of [-1, 1])
        for (let u = -eaves; u <= eaves; u++) {
          const f = u / (eaves + 0.63)
          box(W * f, y - 0.216 + curl * Math.abs(f), side * (D - 0.44), 0.13, 0.157, 0.98, wood, WOOD)
        }
    }
  }
  if (!drum && !sky && lower > 1 && (F === 'P' || (levels > 2 && i % 3 === 0)))
    hip(3.21, w + 1.16, d + 1.1, 1.15, tileC)
  if (drum && !factory && (peak || i % 4 === 0) && !stepped && levels > 1)
    lathe(
      [
        [top - 3.64, w + 0.12],
        [top - 3.23, w + 1.26],
        [top - 2.21, w * 0.91],
      ],
      tileC,
      TILE,
    )

  function crown(w, d) {
    const raisedBand = (y, h, e, c, m = WOOD) =>
      lathe(
        [
          [y, w + e],
          [y + h, w + e],
        ],
        c,
        m,
      )
    if (!drum) {
      hip(top, w + 0.84, d + 0.86, rise, roof, true)
      if (F === 'P' && levels >= 4 && lower !== levels - 1 && !sky)
        hip(top - 3.32, w + 0.76, d + 0.63, 0.96, tileC)
      if (dormer) {
        b.place(-0.24 * w, top + 0.692 * rise, d * 0.51, 0, () => {
          box(0, -0.7, 0, 2.38, 1.3, d + 0.17, wall)
          const line = (z) => [V(-1.48, -0.77, z), V(0, 0.134, z), V(1.48, -0.77, z)]
          b.skin([line(0.5 * d + 0.46), line(-0.63 * d)], tileC, cold ? 0 : TILE, false, false)
          if (!sky) {
            b.tri(
              V(-1.24, -0.728, 0.5 * d + 0.091),
              V(1.24, -0.728, 0.5 * d + 0.091),
              V(0, 0.12, 0.5 * d + 0.091),
              wood,
              WOOD,
            )
            opening(0, -0.813, 0.5 * d + 0.098, 1.9, 0.61, trim)
            opening(0, -0.813, 0.5 * d + 0.104, 1.69, 0.485, 0xd1934d, GLASS)
            if (near) {
              for (let j = -2; j <= 2; j++)
                box(0.254 * j, -0.803, 0.5 * d + 0.135, 0.074, 0.57, 0.068, ink, WOOD)
              b.pipe(line(0.5 * d + 0.45), 0.09, trim, WOOD, 5)
            }
          }
        })
      }
    } else if (!factory) {
      const r = w + (dome ? 0.61 : 0.95)
      const rows = curve.map(([k, t]) => [top + t * rise, r * k])
      if (!sky) rows.unshift([top - 0.28, r - 0.23])
      if (sky) rows.splice(1, rows.length - 2, rows[Math.floor(rows.length / 2)])
      lathe(rows, roof, dome ? 0 : TILE)
      if (near) raisedBand(top - 0.25, 0.183, dome ? 0.641 : 0.99, trim)
    } else {
      raisedBand(top - 0.38, rise + 0.38, 0.41, roof, METAL)
      if (near) raisedBand(top - 0.16, 0.19, 0.44, accent, METAL)
    }
    for (const { x, r: rad, h } of stacks) {
      const y = top + rise + h
      b.lathe(
        x,
        0,
        -0.8,
        [
          [top - 1, rad],
          [y - 0.52, rad * 0.79],
          [y - 0.4, rad],
          [y, rad],
        ],
        i % 2 ? stone : trim,
        METAL,
        near ? 10 : 6,
      )
      if (near) {
        post(x, y - 0.94, -0.8, rad * 0.9, 0.39, accent, METAL)
        if (mill && cap !== 0) {
          const y0 = y - h
          post(x, y0 + 0.11, -0.8, rad * 1.22, 0.69, trim, METAL)
          for (let j = 0; j < 2; j++)
            post(x, y0 + h * (0.337 + j * 0.221), -0.8, rad * 1.015, 0.227, j ? trim : accent, METAL)
          post(x, y + 0.005, -0.8, rad * 0.729, 0.025, 0x29272b, METAL)
        }
      }
    }
    if (sky) return
    // Rooftop service equipment and balustrades, scaled to the roof section.
    if (factory) {
      const y = top + rise
      if (wind) {
        const cover = profile === 'oasis' || profile === 'mesa' ? accent : tileC
        for (let u of [-1, 1])
          for (let q of [-1, 1]) box(0.45 * w * u, y + 1.12, 0.315 * w * q, 0.113, 2.35, 0.113, wood, WOOD)
        const edge = (z) => [V(-0.56 * w, y + 2.52, z), V(0, y + 2.26, z), V(0.56 * w, y + 2.52, z)]
        b.skin([edge(0.399 * w), edge(-0.399 * w)], cover, CLOTH, false, false)
        if (near) {
          for (let q of [-1, 1]) b.pipe(edge(0.399 * w * q), 0.066, trim, WOOD, 4)
          box(0, y + 0.34, 0, w * 0.71, 0.645, w * 0.49, wood, WOOD)
          box(-0.23 * w, y + 0.982, 0.062 * w, 0.89, 0.73, 0.87, stone, WOOD)
        }
      } else if (!mill && i % 2) {
        b.lathe(
          w * 0.35,
          y,
          0.89,
          [
            [0, 1.29],
            [2.14, 1.29],
            [2.34, 1.21],
            [2.46, 0.44],
          ],
          stone,
          METAL,
          near ? 10 : 6,
        )
        if (near) {
          post(w * 0.35, y + 1.79, 0.89, 1.34, 0.173, accent, METAL, 10)
          post(w * 0.35, y + 0.3, 0.89, 1.34, 0.187, trim, METAL, 10)
        }
      } else {
        box(-1.04, y + 0.57, -1.13, 3.83, 1.21, 2.88, stone, METAL)
        box(-1.04, y + 1.19, -1.13, 4.03, 0.168, 3.08, trim, METAL)
        if (near)
          for (let q = 0; q < 5; q++) box(-1.04, y + 0.24 + q * 0.17, 0.32, 3.57, 0.087, 0.19, trim, METAL)
      }
      if (near) {
        for (let side = 0; side < n; side++) {
          b.place(0, 0, 0, (side * TAU) / n, () => {
            const edge = w * cos(PI / n)
            box(0, y + 0.794, edge, 2 * w * sin(PI / n) + 0.085, 0.087, 0.092, trim, METAL)
            box(-w * sin(PI / n), y + 0.381, edge, 0.092, 0.843, 0.092, trim, METAL)
          })
        }
        if (!wind && i % 3 !== 1 && glazing) {
          post(0.23, y, -2.36, 0.097, 6.45, trim, METAL)
          for (let j = 0; j < 4; j++)
            box(0.23, y + 5.88 - 0.64 * j, -2.36, 1.22 + 0.56 * j, 0.076, 0.083, trim, METAL)
          post(0.23, y + 6.46, -2.36, 0.151, 0.353, 0xff6a27, LIGHT)
        }
      }
    } else if (dome || peak || F === 'R') {
      const y = top + rise
      if (i % 3 === 0 || peak || cap === 2) {
        lathe(
          [
            [y - 0.27, w * 0.22],
            [y + 0.28, w * 0.23],
            [y + 0.73, w * 0.11],
          ],
          trim,
          METAL,
        )
        if (near) post(0, y + 0.68, 0, 0.194, peak ? 3.3 : 1.04, accent, METAL)
      } else if (near && !dome) {
        for (let j = 0; j < n; j += 2) {
          const a = ((j - 0.5) * TAU) / n
          b.pipe(
            curve.map(([k, t]) =>
              V((w + 0.95) * k * sin(a), top + t * rise + 0.043, (w + 0.95) * k * cos(a)),
            ),
            0.083,
            tint(roof, 1.35),
            WOOD,
            4,
          )
        }
      }
      if (near && dome) {
        for (let q = 0; q < 10; q++)
          b.place(0, 0, 0, (q * TAU) / 10, () => {
            box(0, top - 0.24, w + 0.49, 0.28, 0.31, 0.59, trim, WOOD)
          })
      }
    }
  }
  b.place(X, 0, Z, 0, () => crown(W, D))
  if (sky) return
  if (near && drum && lower > 1 && levels > 2 && !glazing && variant % 3 !== 1) {
    const y = base + 3.46
    for (let q = 0; q < n; q++) {
      b.place(0, 0, 0, (q * TAU) / n, () => {
        const radius = w + 0.83
        const W = 2 * radius * sin(PI / n),
          z = radius * cos(PI / n)
        box(0, y, z - 0.43, W, 0.15, 1.12, trim, WOOD)
        box(0, y + 0.93, z, W, 0.104, 0.126, accent, WOOD)
        box(-W * 0.49, y + 0.46, z, 0.101, 1.03, 0.111, wood, WOOD)
        if (rich) for (let j = -1; j <= 1; j++) box((j * W) / 4, y + 0.46, z, 0.071, 0.96, 0.073, wood, WOOD)
      })
    }
  }
  // Each window is a separate glass plane with room mapping. The distant
  // representation keeps the bands of glazing plus the deep eave shadow.
  const outlinedWidth = w,
    outlinedDepth = d
  function facade(w, d, j0, j1) {
    const upper = j0 > 0
    for (let side = 0; side < n; side++) {
      const z = drum ? w * cos(PI / n) : side % 2 ? w : d
      const half = drum ? w * sin(PI / n) : side % 2 ? d : w
      const count = drum ? 1 : max(2, Math.round(half / [1.73, 1.35, 1.94, 1.46][(variant + side) % 4]))
      const unit = (half * 2) / count
      b.place(0, 0, 0, (TAU * side) / n, () => {
        for (let j = j0; j < j1; j++) {
          const y = base + 0.28 + j * 3.28
          if (!near) {
            if (!drum || glazing || j % 2 === 0)
              opening(
                0,
                y + 1.49,
                z + 0.08,
                half * (glazing ? 1.97 : 1.44),
                glazing ? 1.68 : 1.12,
                0x344653,
                GLASS,
              )
            continue
          }
          if (!drum && j > 0) box(0, y - 0.12, z + 0.063, half * 2, 0.193, 0.31, trim, WOOD)
          for (let row = 0; row < count; row++) {
            const x = (row + 0.5 - count * 0.5) * unit
            if (side === 0 && j === 0 && Math.abs(x) < 1.9) continue
            if (drum && !glazing && ((j + side + i) % 4 === 2 || (j === 0 && side % 2))) continue
            const pattern = (variant + (j > 0 ? 1 : 0) + side) % 4
            const H = glazing ? 1.78 + (i % 3) * 0.255 : dome ? 1.28 : [1.24, 2.08, 1.65, 1.47][pattern],
              W = unit * (glazing ? 0.9 : dome ? 0.51 : [0.85, 0.45, 0.61, 0.725][pattern]),
              Y = y + 1.6
            const c = twist(j * 456 + side * 64 + row) > 0.81 ? 0xf9bd76 : glazing ? 0x48677b : 0x364956
            opening(x, Y, z + 0.035, W + 0.21, H + 0.2, ink)
            opening(x, Y, z + 0.051, W, H, c, GLASS)
            if (!rich) continue
            box(x, Y - H / 2 - 0.06, z + 0.095, W + 0.39, 0.135, 0.38, wood, WOOD)
            if (j > 4 && j % 2 === 0) continue
            box(x, Y, z + 0.09, 0.07, H, 0.11, trim, WOOD)
            if (pattern !== 1) box(x, Y + H * 0.28, z + 0.097, W, 0.074, 0.11, trim, WOOD)
            if (glazing || j > 4) continue
            if (pattern === 1) {
              for (let s of [-1, 1])
                box(x + s * (W * 0.55 + 0.158), Y, z + 0.074, 0.282, H + 0.23, 0.144, accent, WOOD)
              continue
            }
            box(x, Y + H / 2 + 0.11, z + 0.19, W + 0.4, 0.13, 0.61, trim, WOOD)
            if ((row + side + j) % 6 === 1) {
              box(x, Y - H * 0.5 + 0.09, z + 0.25, W, 0.34, 0.32, tileC, WOOD)
              for (let q = -1; q <= 1; q++)
                b.ball(
                  x + q * W * 0.27,
                  Y - H * 0.5 + 0.25,
                  z + 0.28,
                  W * 0.24,
                  0.215,
                  0.19,
                  q === 0 ? 0x718743 : 0x3e613b,
                  0,
                  4,
                )
            }
          }
        }
        if (!near) return
        if (j0 === 0 && side === 0) {
          const y = base
          box(0, y + 1.21, z + 0.129, 2.38, 2.67, 0.24, ink, WOOD)
          for (let u of [-1, 1]) {
            box(u * 0.534, y + 1.19, z + 0.26, 1.02, 2.42, 0.09, wood, WOOD)
            opening(u * 0.534, y + 1.62, z + 0.316, 0.806, 1.19, 0xe9a362, GLASS)
            if (rich)
              for (let s of [-1, 0, 1])
                box(u * 0.534 + s * 0.21, y + 1.62, z + 0.35, 0.056, 1.2, 0.06, trim, WOOD)
          }
          for (let step = 0; step < 3; step++)
            box(
              0,
              y - 0.13 + step * 0.09,
              z + 0.56 - step * 0.161,
              3.52 - step * 0.21,
              0.36,
              1.31 - step * 0.23,
              stone,
            )
          const B = drum ? 1.77 : w * [0.5, 0.92, 0.78, 0.62][variant % 4]
          b.place(0, y + 2.81, z + 0.61, [0.231, 0, 0], () => box(0, 0, 0, 2 * B, 0.127, 1.72, tileC, TILE))
          if (variant % 3 !== 0)
            for (let m = -2; m < 3; m++)
              box(m * B * 0.39, y + 2.32, z + 1.37, B * 0.36, 0.59, 0.049, m === 0 ? plaster : accent, CLOTH)
          if (variant % 3 === 0) {
            box(0, y + 2.64, z + 1.46, 2 * B + 0.132, 0.332, 0.213, wood, WOOD)
            for (let u of [-1, 1]) box(B * 0.89 * u, y + 2.73, z + 1.46, 0.125, 0.59, 0.33, accent, WOOD)
          }
          if (rich) {
            plaque(0, y + 3.61, z + 0.41, wardSign(i), 0.77)
            for (let s of [-1, 1]) {
              box(B * 0.91 * s, y + 1.3, z + 1.17, 0.146, 2.76, 0.154, trim, WOOD)
              if (s === 1 || variant % 3 === 0) flare(B * 0.77 * s, y + 2.06, z + 1.54, 0.245)
            }
          }
        }
        // The service side of the house is a useful landmark even when
        // approached from a roof. Keep these projections inside the eaves.
        if (j0 === 0 && side === (variant % 2 === 0 ? 1 : n - 1) && lower > 1) {
          const storey = base + 3.28 * (lower - 1)
          const span = drum ? half * 0.89 : half * 0.64
          if (glazing || mill) {
            const radius = mill ? 0.295 : 0.194
            const pipeHeight = ledge - base
            for (let q = 0; q < 2; q++) {
              const a = half * 0.42 * (q ? 1 : -1)
              post(a, base, z + 0.354, radius, pipeHeight, q ? tileC : trim, METAL)
              if (rich)
                for (let k = 0; k < lower; k++)
                  post(a, base + k * 3.28 + 1, z + 0.354, radius + 0.078, 0.134, accent, METAL)
            }
          } else if (!drum && variant % 3 !== 0) {
            box(-0.17 * half, storey + 1.41, z + 0.36, span * 2, 2.38, 0.784, wood, WOOD)
            opening(-0.17 * half, storey + 1.58, z + 0.758, span * 1.83, 1.52, 0x354757, GLASS)
            for (let j = -2; j <= 2; j++)
              box(-0.17 * half + j * span * 0.31, storey + 1.58, z + 0.81, 0.086, 1.58, 0.082, ink, WOOD)
            b.place(-0.17 * half, storey + 2.726, z + 0.437, [0.253, 0, 0], () =>
              box(0, 0, 0, span * 2 + 0.6, 0.217, 1.38, tileC, TILE),
            )
            box(-0.17 * half, storey + 0.314, z + 0.39, span * 2 + 0.38, 0.246, 0.896, trim, WOOD)
          }
        }
        if (
          upper &&
          rich &&
          (side + variant) % 3 === 1 &&
          !glazing &&
          z + 0.95 + X * sin((TAU * side) / n) + Z * cos((TAU * side) / n) <
            (drum ? outlinedWidth : side % 2 ? outlinedWidth : outlinedDepth)
        ) {
          const y = ledge + 0.03,
            x = half * 0.26
          const scale = min(0.86, half * 0.45)
          box(x, y + 0.22, z + 0.45, scale * 1.95, 0.42, 0.71, trim, WOOD)
          for (let m = -1; m <= 1; m++)
            b.ball(
              x + 0.58 * m * scale,
              y + 0.684,
              z + 0.482,
              0.46 * scale,
              0.42 + 0.169 * (m === 0),
              0.41,
              m === 0 ? 0x919a40 : 0x507039,
              0,
              5,
            )
        }
        if (!upper && !drum && lower > 1 && (side + i) % 2 === 0) {
          const W = half * 0.79
          box(0, 3.48, z + 0.46, W * 2, 0.185, 1.12, wood, WOOD)
          box(0, 4.52, z + 1.008, W * 2, 0.114, 0.125, trim, WOOD)
          if (rich)
            for (let j = -7; j <= 7; j++) box((W * j) / 7, 4.01, z + 1, 0.086, 1.03, 0.095, trim, WOOD)
        }
        if (!upper && rich && ((side + i) % 4 === 0 || (mill && side % 3 === 0))) {
          const X = half - 0.22
          wire([X, base - 0.12, z + 0.28], [X, ledge - 0.24, z + 0.28], mill ? 0.21 : 0.092, trim, METAL)
          for (let j = 0; j < lower; j++)
            box(X, base + j * 3.28 + 0.86, z + 0.16, 0.284, 0.098, 0.411, wood, METAL)
        }
      })
    }
  }
  facade(w, d, 0, lower)
  if (stepped) b.place(X, 0, Z, 0, () => facade(W, D, lower, levels))
}
