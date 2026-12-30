import { Batch, V, PI, CLOTH, WOOD, tint, array, sin, cos, mix, clamp, group } from '../../../geo.js'
import { couleurs } from './enfants.js'

// What is left of a night out: shoes put to dry in a row, two by two, and one
// large banner over eight pairs of legs.
const alea = (n) => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s) }
const cuirs = [0x5a3421, 0x3b4a5e, 0x7a4a1c, 0x8a5a30, 0x2f4f3a, 0xe9e2d2, 0x40305c, 0xe58aa0]

// One sandal or one low shoe, toe towards -z, the origin on the ground.
function pied(b, i, s) {
  const k = [1.06, 1.0, 0.94, 0.92, 0.9, 0.9, 0.96, 0.76][i], cuir = cuirs[i], semelle = tint(cuir, 0.5), sangle = couleurs[i]
  const forme = (e, y) => array(20, (n) => { const a = (n / 20) * 2 * PI, z = -cos(a), w = 0.036 + 0.007 * clamp(z * -1) - 0.006 * clamp(z); return V(k * e * w * sin(a) * (1 + 0.1 * s * sin(a) * clamp(-z)), y, k * (e * 0.088 * z)) })
  b.skin([forme(0.02, 0.001), forme(1, 0.001), forme(1.03, 0.012 * k), forme(0.97, 0.019 * k), forme(0.02, 0.0195 * k)], (_, r) => (r > 2 ? tint(cuir, 1.12) : semelle), CLOTH, false, true)
  if (i % 3 === 1) {
    // A sandal: a thong that divides in two.
    for (const c of [-1, 1]) b.pipe([V(0, 0.018 * k, -0.052 * k), V(c * 0.014 * k, 0.038 * k, -0.03 * k), V(c * 0.034 * k, 0.03 * k, 0.012 * k), V(c * 0.036 * k, 0.012 * k, 0.03 * k)], 0.0052 * k, sangle, CLOTH, 7)
    return
  }
  // A shoe: the vamp, open at the ankle, and a lace still wet.
  const tour = (r, y, z0, z1) => array(20, (n) => { const a = (n / 20) * 2 * PI, z = -cos(a); return V(k * r * sin(a), k * (y + 0.008 * z), k * mix(z0, z1, (z + 1) / 2)) })
  b.skin([tour(0.036, 0.016, -0.084, 0.082), tour(0.038, 0.034, -0.074, 0.082), tour(0.033, 0.054, -0.036, 0.08), tour(0.029, 0.066, -0.012, 0.074), tour(0.024, 0.062, -0.008, 0.069), tour(0.02, 0.024, -0.02, 0.06)], (_, r) => (r === 3 ? sangle : r > 3 ? tint(cuir, 0.45) : tint(cuir, 0.95 + 0.1 * alea(r + i))), CLOTH, false, true)
  b.ball(0, 0.03 * k, -0.05 * k, 0.034 * k, 0.022 * k, 0.034 * k, cuir, CLOTH, 12)
  for (const c of [-1, 1]) b.pipe([V(0, 0.056 * k, -0.03 * k), V(c * 0.017 * k, 0.062 * k, -0.046 * k), V(c * 0.026 * k, 0.04 * k, -0.05 * k), V(c * 0.03 * k, 0.012 * k, -0.064 * k)], 0.0028, 0xf0e4c8, CLOTH, 5)
}
// Fifteen. places: where each pair goes, a list of x; they stand along z.
// seule: this pair only, for whoever puts them down one after the other; then
// quoi says which half of it, the leather or the water it leaves on the ground.
export function souliers(parent, mat, places, { seule = null, quoi = '' } = {}) {
  const g = group(parent), b = new Batch()
  places.forEach((x, i) => {
    if (seule !== null && i !== seule) return
    for (const s of [-1, 1]) {
      if (i === 7 && s > 0) continue
      const dx = x + s * 0.052, dz = 0.02 * (alea(i * 3 + s) - 0.5), r = 0.16 * (alea(i * 5 + s) - 0.5) - s * 0.05
      // The water they brought back.
      if (quoi !== 'cuir') b.skin([array(16, (n) => { const a = -(n / 16) * 2 * PI, q = 0.075 + 0.02 * alea(n * 3 + i * 7 + s); return V(dx + q * cos(a), 0.004, dz + 1.35 * q * sin(a)) }), array(16, () => V(dx, 0.0045, dz))], 0x4a4038, CLOTH, false, true)
      // One of the pairs has fallen over: somebody was in a hurry.
      if (quoi !== 'eau') b.place(dx, i === 4 && s > 0 ? 0.034 : 0.004, dz, [0, r, i === 4 && s > 0 ? 1.45 : 0], () => pied(b, i, s))
    }
  })
  b.mesh(g, mat)
  return g
}

// The banner as it was put away: folded in eight, over two hands. The origin is
// under it, the fold towards -z.
export function pliee(parent, mat) {
  const g = group(parent), b = new Batch(), c = 0x35507c
  for (let k = 0; k < 6; k++) {
    const w = 0.5 - 0.012 * (k % 2), y = 0.012 + k * 0.026, l = array(5, (r) => { const v = r / 4; return array(13, (i) => { const u = i / 12; return V((u - 0.5) * w, y + 0.012 * sin(PI * v) - 0.02 * Math.abs(u - 0.5) ** 2 * (6 - k), (v - 0.5) * 0.34) }) })
    b.skin(l, (i, r) => (i > 2 && i < 5 || i > 6 && i < 9 ? 0xdfd3b8 : tint(c, 0.9 + 0.05 * k)), CLOTH, true, false)
    // The fold: a soft round edge, towards whoever receives it.
    b.pipe(array(9, (i) => V((i / 8 - 0.5) * w, y - 0.02 * Math.abs(i / 8 - 0.5) ** 2 * (6 - k), -0.17)), 0.0135, k % 2 ? tint(c, 1.06) : 0xe9dcc0, CLOTH, 8)
  }
  b.mesh(g, mat)
  return g
}

// The same banner while somebody draws it from its right end to its left one:
// tire(x) lays it as far as x, and what is left hangs, rolled, from two hands.
export function etale(g) {
  const tout = []
  g.traverse((o) => o.isMesh && tout.push({ p: o.geometry.attributes.position, base: o.geometry.attributes.position.array.slice() }))
  let bas = 1e9, haut = -1e9
  for (const { base } of tout) for (let i = 0; i < base.length; i += 3) { bas = Math.min(bas, base[i]); haut = Math.max(haut, base[i]) }
  return {
    x0: bas, x1: haut,
    tire(x, leve = 0.42) {
      const pres = leve * clamp((x - bas) / 0.3)
      for (const { p, base } of tout) {
        const q = p.array
        for (let i = 0; i < base.length; i += 3) {
          const d = x - base[i]
          if (d <= 0) { q[i] = base[i]; q[i + 1] = base[i + 1]; q[i + 2] = base[i + 2]; continue }
          const k = clamp(d / 0.34), m = k * k * (3 - 2 * k), r = d > 0.34 ? 0.034 + 0.004 * (d - 0.34) : 0, a = (d - 0.34) * 17
          q[i] = x - 0.2 * k - r * sin(a)
          q[i + 1] = mix(base[i + 1], 0.02 + pres, m) + r * (1 - cos(a))
          q[i + 2] = base[i + 2] * (1 - 0.16 * m)
        }
        p.needsUpdate = true
      }
      g.traverse((o) => { if (o.isMesh) o.frustumCulled = false })
    },
  }
}
// A banner over the legs of people who sit in a row, backs to +z.
//   corps: the x of each of them     profond: how far it goes towards -z
export function couverture(parent, mat, { corps, profond = 0.92, marge = 0.26 }) {
  const g = group(parent), b = new Batch(), x0 = Math.min(...corps) - marge, x1 = Math.max(...corps) + marge, nx = 96, nz = 15
  const haut = (x, v) => {
    // The two legs of each, the hollow between two neighbours, toes that stick up.
    let h = 0
    for (const c of corps) for (const s of [-0.065, 0.065]) { const d = (x - c - s) / 0.092; h = Math.max(h, Math.exp(-d * d)) }
    const long = v < 0.12 ? mix(0.3, 0.2, v / 0.12) : mix(0.2, 0.15, (v - 0.12) / 0.6), pieds = 0.1 * Math.exp(-(((v - 0.74) / 0.095) ** 2)), bout = clamp((1 - v) / 0.17) ** 0.7
    return 0.012 + ((long + 0.025) * (0.76 + 0.24 * h * h * (3 - 2 * h)) + pieds * h * h * (3 - 2 * h)) * bout + 0.007 * sin(x * 23 + v * 9) * bout
  }
  const rang = (v) => array(nx, (i) => { const u = i / (nx - 1), x = mix(x0, x1, u), bord = clamp(Math.min(u, 1 - u) * 13) ** 0.6; return V(x, mix(0.012, haut(x, v), bord), -profond * v - 0.025 * sin(u * 31) * v) })
  // Indigo, a pale border, and the two waves of the stadium across it.
  const col = (i, r) => { const v = r / (nz - 1), u = i / (nx - 1), onde = (c) => Math.abs(v - c - 0.055 * sin(u * 34)) < 0.036; return v > 0.9 || v < 0.05 || u < 0.022 || u > 0.978 ? 0xe9dcc0 : onde(0.36) || onde(0.52) ? 0xdfd3b8 : tint(0x35507c, 0.92 + 0.12 * alea(r * 7 + i)) }
  b.skin(array(nz, (r) => rang(r / (nz - 1))), col, CLOTH, true, false)
  b.mesh(g, mat)
  return g
}
