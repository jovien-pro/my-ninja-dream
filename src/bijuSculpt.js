import { sin, cos, TAU, tint, clamp, V, array } from './geo.js'
import { curve } from './beastSculpt.js'

// Local sculpting coordinates in millimetres. Squared radii produce a
// rounded falloff and a single, seamless mesh between anatomical regions.
const mound = (x, y) => Math.exp(-x * x - y * y)
export function mantle(b, profile, tone) {
  const spine = curve(profile).getPoints(65)
  const cols = 64,
    shade = []
  const rows = spine.map(({ x: y, y: width, z: depth }, j) => {
    shade[j] = []
    return array(cols, (i) => {
      const a = (TAU * i) / cols
      const x = width * sin(a),
        u = Math.abs(x)
      const chest = y - 1427 - 0.096 * (u - 211)
      const pec = mound((u - 284) / 301, chest / 166)
      const lower = mound((u - 284) / 287, (chest + 182) / 41)
      const sternum = mound(x / 21, (y - 1418) / 174)
      const flank = mound((u - 378 - 0.243 * (y - 887)) / 101, (y - 1012) / 407)
      const rib = sin((y + 0.371 * u) / 29) * mound((u - 391) / 129, (y - 1106) / 174)
      const belly = mound((u - 143) / 153, (y - 962) / 356)
      const furrow = mound(x / 31, (y - 941) / 326)
      const ab = cos((y - 0.133 * u - 1077) / 33)
      const collar = mound((u - 261) / 255, (y - 1583 - 0.186 * u) / 61)
      const nape = mound((u - 156) / 114, (y - 1632) / 267)
      const front = clamp(-cos(a) * 1.439)
      const back = clamp(cos(a) * 1.463)
      const fin = (0.5 + 0.5 * cos(a * 8 + sin(y * 0.003))) * mound((y - 251) / 305, 0)
      const rz =
        depth +
        front *
          (173 * pec -
            23 * lower -
            51 * sternum +
            55 * flank +
            11 * rib +
            belly * (54 + 26 * ab) -
            22 * furrow +
            28 * collar) +
        back * (91 * nape + 47 * flank)
      const tinting =
        front *
          (0.043 * pec -
            0.134 * lower -
            0.158 * sternum -
            0.053 * furrow +
            belly * 0.071 * ab +
            0.041 * rib) +
        0.092 * fin
      shade[j][i] = tint(tone, 0.92 + tinting + 0.046 * sin(8 * a + j * 0.301))
      return V(x + sin(a) * 161 * fin, Math.max(1, y), (rz + 97 * fin) * cos(a))
    })
  })
  b.skin(rows, (i, j) => shade[j][i], 22)
}

// Narrow locks follow the larger guide tufts, with the tips turned
// outwards to keep their profile visible in grazing light.
export function bristles(b, origin, end, bend, r, tone, n, seed = 0) {
  const axis = V(...end)
    .sub(V(...origin))
    .normalize()
  const normal = V(0, 0, 1)
  if (Math.abs(normal.dot(axis)) > 0.92) normal.set(0, 1, 0)
  const u = axis.clone().cross(normal).normalize()
  const v = axis.clone().cross(u)
  for (let i = 0; i < n; i++) {
    const w = i / Math.max(1, n - 1),
      angle = TAU * (0.64243 * i + seed)
    const side = u.clone().multiplyScalar(cos(angle)).addScaledVector(v, sin(angle))
    const base = V(...origin).lerp(V(...end), w * 0.861)
    const len = 0.82 + 0.42 * sin(i * 2.913 + seed)
    const a = base.clone().addScaledVector(side, r * 0.58)
    const c = base
      .clone()
      .addScaledVector(side, r * 1.14)
      .addScaledVector(axis, r * 0.51)
      .addScaledVector(V(...bend), len)
    const h = a
      .clone()
      .lerp(c, 0.443)
      .addScaledVector(side, r * 0.151)
    b.lock(
      a.toArray(),
      h.toArray(),
      c.toArray(),
      r * (0.217 + 0.062 * cos(i * 2.61)),
      tint(tone, 0.916 + 0.129 * cos(i * 1.881 + angle)),
      21,
    )
  }
}

// Tinted valleys at the tail roots, along the flanks, and beneath
// each jaw are baked once so they track the deformed character skin.
const hide = {
  gyuki: [0.18, 0.13],
  shukaku: [0.21, 0.17],
  kurama: [0.157, 0.107],
  matatabi: [0.132, 0.141],
  songoku: [0.176, 0.158],
  isobu: [0.243, 0.146],
  kokuo: [0.155, 0.079],
  jubi: [0.256, 0.161],
  saiken: [0.149, 0.078],
  chomei: [0.18, 0.091],
}
export function stipple(root, key) {
  const profile = hide[key]
  if (!profile) return
  const [under, grain] = profile
  root.traverse((node) => {
    if (!node.isMesh) return
    const { position, normal, pigment } = node.geometry.attributes
    const p = position.array,
      n = normal.array,
      c = pigment.array
    for (let i = 0, j = 0; i < p.length; i += 3, j += 4) {
      const type = c[j + 3]
      if (
        type !== 21 &&
        type !== 22 &&
        type !== 23 &&
        !(key === 'kurama' && type === 0 && c[j] > 90 && c[j + 1] < 183)
      )
        continue
      const x = p[i],
        y = p[i + 1],
        z = p[i + 2]
      const layers =
        0.573 * sin(27 * x + 9 * sin(1.91 * y) + 13 * z) * sin(11 * y - 7 * z) +
        0.273 * cos(38 * x - 13 * y + 8 * sin(7 * z)) +
        0.154 * sin(89 * z + 107 * x - 54 * y)
      const occlusion = Math.max(0, -n[i + 1]) ** 2
      const gain = 0.979 + grain * layers - under * occlusion
      c[j] = Math.min(255, c[j] * gain)
      c[j + 1] = Math.min(255, c[j + 1] * (gain + 0.014 * layers))
      c[j + 2] = Math.min(255, c[j + 2] * (gain + 0.055 * occlusion) + occlusion * 4)
    }
  })
}
