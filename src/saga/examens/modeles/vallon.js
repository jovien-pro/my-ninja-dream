import { Float32BufferAttribute, BufferGeometry, Mesh, Uint8BufferAttribute } from 'three'
import { Batch, V, STONE, LEAF, SOIL, WOOD, WATER, CLIFF, TAU, PI, sin, cos, tint, mix, clamp, group } from '../../../geo.js'
import { grove } from '../../../trees.js'
import { cedar } from '../../../conifers.js'

// The ground of the last evening, in one piece: the low quarter in the south
// (z 6 to 46), the gardens, the river across the picture (z -33 to -57), and the
// bank of the mill. Metres; 0 is the street, north towards -z, the river runs
// towards +x. Everything that lives there asks `sol` where the ground is.
const { hypot, abs, floor, max, min, exp } = Math
export const wild = (i) => { const v = sin(i * 91.7 + 4.3) * 43758.5453; return v - floor(v) }
export const doux = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }
export const RIVE = 0.3, BAS = -0.78, CRUE = -0.2, LARGEUR = 11.2
// Smooth noise, 0 to 1.
export function bruit(x, z, s = 1) {
  const u = x * s, v = z * s, i = floor(u), j = floor(v), f = u - i, g = v - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), n = (p, q) => wild(p * 12.9898 + q * 78.233)
  return mix(mix(n(i, j), n(i + 1, j), a), mix(n(i, j + 1), n(i + 1, j + 1), a), b)
}
// The middle of the river. Straight where people cross, it turns further away.
export const milieu = (x) => { const u = max(0, abs(x) - 20); return -45 + (x < 0 ? -1 : 1) * 0.0052 * u * u * (x < 0 ? 1 : 0.8) }
const pente = (x) => { const u = max(0, abs(x) - 20); return 1 / Math.sqrt(1 + (0.0104 * u) ** 2) }
export const travers = (x, z) => (z - milieu(x)) * pente(x)
export const nord = (x, z) => travers(x, z) < 0
export function sol(x, z) {
  const t = travers(x, z), d = abs(t), r = hypot(x, (z + 10) * (z > -10 ? 0.72 : 1))
  const rive = t < 0 ? RIVE : 0
  // The bed is deeper in the middle and under the wheel.
  const fond = -1.14 - 0.3 * exp(-((d / 5) ** 2)) - 0.12 * bruit(x, z, 0.45)
  let y = mix(fond, rive, doux(LARGEUR - 1.4, LARGEUR + 1.9, d + 0.7 * (bruit(x, z, 0.3) - 0.5)))
  // Nothing is flat where nobody walks, and hills close the valley, not the river.
  const libre = doux(27, 38, abs(x)) + doux(-74, -82, z) + 0.6 * doux(66, 74, z)
  y += min(1, libre) * doux(12, 20, d) * (0.9 * bruit(x, z, 0.11) - 0.2)
  y += doux(16, 60, d) * doux(58, 128, r) * (13 + 20 * bruit(x + 40, z, 0.021))
  return y
}

// ------------------------------------------------------------------ The ground
const herbe = 0x6e8a45, sec = 0x8d8a4e, rue = 0x9b8462, boue = 0x6a5440, limon = 0x8f7d5f, lit = 0x3f463f, terreau = 0x59402d
const melange = (a, b, k) => { const t = clamp(k), c = (s) => Math.round(mix((a >> s) & 255, (b >> s) & 255, t)); return (c(16) << 16) | (c(8) << 8) | c(0) }
// How much a place is a street, 1 in the middle of it.
export const RUES = [[0, 0, 7, 46, 2.9], [-17.8, -17.8, 7, 43, 2.3], [17.8, 17.8, 7, 43, 2.3], [-20, 20, 42.6, 42.6, 2.6], [-20, 20, 26, 26, 2.3], [-20, 20, 9.2, 9.2, 2.6], [0, 0, -34, 10, 1.7], [9, 9, 17.5, 17.5, 6]]
export function chemin(x, z) {
  let k = 0
  for (const [a, b, c, d, l] of RUES) { const u = max(a - x, 0, x - b), v = max(c - z, 0, z - d); k = max(k, 1 - doux(l * 0.75, l * 1.3, hypot(u, v) + 0.9 * (bruit(x, z, 0.8) - 0.5))) }
  return k
}
function couleur(x, y, z) {
  const t = travers(x, z), d = abs(t), n = bruit(x, z, 0.23), f = bruit(x + 9, z, 1.1)
  let c = melange(herbe, sec, n * 0.9)
  c = melange(c, terreau, 0.85 * doux(4.4, 3, z) * doux(-27, -24, z) * doux(2.4, 3, abs(x)) * doux(16.5, 15.5, abs(x)))
  c = melange(c, rue, 0.95 * chemin(x, z))
  // What the last flood left: a pale line everywhere at the same height.
  c = melange(c, boue, 0.5 * doux(14, 4, z) * (z > 0 ? 1 : 0) * chemin(x, z))
  c = melange(c, limon, doux(LARGEUR + 4.6, LARGEUR + 1.2, d + 2 * n))
  c = melange(c, lit, doux(-0.35, -1.0, y))
  return tint(c, 0.83 + 0.3 * f + (y > 3 ? 0.08 * n : 0))
}
// Fine where people play, wide where one only looks.
const pas = (a, b, p, loin) => {
  const out = []
  for (let v = a; v <= b + 0.001; v += p) out.push(v)
  for (let v = a, s = p; v > -loin; ) { s *= 1.22; v -= s; out.unshift(v) }
  for (let v = out.at(-1), s = p; v < loin; ) { s *= 1.22; v += s; out.push(v) }
  return out
}
// Far away the drawn ground has large tiles: what grows there stands on the tile,
// not on the curve it stands for, or a tree would hang over its own shadow.
const XS = pas(-30, 30, 1, 150), ZS = pas(-74, 56, 1, 150)
const pose = (x, z) => {
  const i = max(1, XS.findIndex((v) => v >= x)), j = max(1, ZS.findIndex((v) => v >= z)), a = XS[i - 1], b = XS[i], c = ZS[j - 1], d = ZS[j]
  return min(sol(x, z), mix(mix(sol(a, c), sol(b, c), (x - a) / (b - a)), mix(sol(a, d), sol(b, d), (x - a) / (b - a)), (z - c) / (d - c)))
}
function terrain(parent, mat) {
  const xs = XS, zs = ZS, W = xs.length, p = [], c = [], idx = []
  zs.forEach((z, j) => xs.forEach((x, i) => {
    const y = sol(x, z), k = couleur(x, y, z)
    p.push(x, y, z), c.push((k >> 16) & 255, (k >> 8) & 255, k & 255, SOIL)
    if (i && j) { const a = j * W + i; idx.push(a - W - 1, a - 1, a, a - W - 1, a, a - W) }
  }))
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(p, 3))
  g.setAttribute('pigment', new Uint8BufferAttribute(c, 4))
  g.setIndex(idx)
  g.computeVertexNormals()
  const m = new Mesh(g, mat)
  parent.add(m)
  return m
}

// ------------------------------------------------------------------- The river
// Its surface knows how deep it is: the foam of the banks follows the level.
export function riviere(parent, mat) {
  const xs = pas(-26, 26, 1.1, 150), n = 27, p = [], c = [], uv = [], fonds = [], idx = []
  xs.forEach((x, i) => {
    for (let j = 0; j < n; j++) {
      const t = mix(-LARGEUR - 4.4, LARGEUR + 4.4, j / (n - 1)), z = milieu(x) + t / pente(x)
      p.push(x, 0, z), c.push(0x4e, 0x74, 0x6c, WATER), fonds.push(sol(x, z)), uv.push(1, 2)
      if (i && j) { const a = i * n + j; idx.push(a - n - 1, a - n, a, a - n - 1, a, a - 1) }
    }
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(p, 3))
  g.setAttribute('normal', new Float32BufferAttribute(p.map((_, i) => +(i % 3 === 1)), 3))
  g.setAttribute('pigment', new Uint8BufferAttribute(c, 4))
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  // Seen from above: the first two columns must turn the right way.
  for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]
  g.setIndex(idx)
  const m = new Mesh(g, mat)
  m.frustumCulled = false
  parent.add(m)
  let y = null
  return {
    root: m,
    get y() { return y },
    niveau(v) {
      if (y !== null && abs(v - y) < 0.004) return
      y = v
      m.position.y = v
      const a = g.attributes.uv
      for (let i = 0; i < fonds.length; i++) a.array[i * 2] = clamp((v - fonds[i]) / 0.95, 0, 1)
      a.needsUpdate = true
    },
  }
}

// ------------------------------------------------------------------- The stones
// The ford: thirteen stones in a line that is not quite one, then a second path
// towards the wheel, and some that lead nowhere. haut: height of the top.
export const GUE = Array.from({ length: 13 }, (_, i) => ({ x: 0.55 * sin(i * 1.9) + (i % 2 ? 0.28 : -0.28), z: -34.3 - 1.79 * i, r: 0.62 + 0.09 * wild(i * 7), haut: -0.4 - 0.05 * wild(i * 3 + 1) }))
export const ECART = [[2.6, -53.1], [4.4, -52.2], [6.1, -53.2], [7.9, -52.4], [9.6, -53.3], [11.4, -52.7], [3.4, -49.6], [5.2, -48.6], [6.9, -49.7], [8.7, -48.9], [-2.7, -47.6], [-4.4, -48.6], [-6.2, -47.7], [-3.3, -40.2], [-5.1, -41], [2.9, -41.9], [4.7, -43], [6.2, -44.7], [-1.35, -48.3], [1.7, -49.4], [9.5, -50.4], [9.4, -51.9]]
  .map(([x, z], i) => ({ x, z, r: 0.5 + 0.16 * wild(i * 5 + 2), haut: -0.43 - 0.08 * wild(i * 11) }))
export const PIERRES = [...GUE, ...ECART]
const gris = [0x8c8579, 0x7c776d, 0x98907f, 0x74716b]
function pierre(b, { x, z, r, haut }, i) {
  const bas = sol(x, z) - 0.25, h = haut - bas, a = wild(i) * TAU
  b.place(x, bas, z, a, () => b.lathe(0, 0, 0, [[0, r * 1.22], [h * 0.45, r * 1.2], [h * 0.8, r * 1.1], [h * 0.95, r * 0.98], [h * 0.995, r * 0.8], [h, r * 0.5], [h * 1.003, 0.02]], (k, j) => tint(gris[i % 4], (j < 3 ? 0.55 : j < 4 ? 0.78 : 1) * (0.9 + 0.16 * wild(k * 3 + j + i))), STONE, 17, (p, u, j) => { const w = 1 + 0.1 * sin(3 * u + i) + 0.06 * sin(5 * u + i * 2.3); p.x *= w * 1.08, p.z *= w * 0.94; if (j > 3) p.y += 0.014 * sin(2 * u + i) }))
  // Moss on the side the sun forgets, a wet line where the water was this morning.
  for (let k = 0; k < 5; k++) { const u = a + k * 0.5 + 2, q = r * (0.82 + 0.18 * wild(i + k)); b.ball(x + q * sin(u), haut - 0.045 - 0.03 * k % 0.07, z + q * cos(u), 0.14, 0.035, 0.12, tint(0x5f7a3a, 0.75 + 0.5 * wild(i * 3 + k)), LEAF, 8) }
}

// --------------------------------------------------------- What grows by itself
function touffe(b, x, z, i, h = 0.32, c = herbe) {
  const y = sol(x, z)
  for (let k = 0; k < 6; k++) { const a = wild(i * 7 + k) * TAU, r = 0.09 * wild(i + k * 3), t = h * (0.6 + 0.6 * wild(i * 3 + k)), l = 0.3 * t; b.tri(V(x + r * sin(a) - 0.014, y - 0.02, z + r * cos(a)), V(x + r * sin(a) + 0.014, y - 0.02, z + r * cos(a) + 0.01), V(x + (r + l) * sin(a), y + t, z + (r + l) * cos(a)), tint(c, 0.75 + 0.6 * wild(i + k * 5)), LEAF) }
}
function roseau(b, x, z, i) {
  const y = sol(x, z) - 0.1
  for (let k = 0; k < 5; k++) {
    const a = wild(i * 5 + k) * TAU, r = 0.16 * wild(i + k), h = 1.25 + 0.75 * wild(i * 2 + k), p = V(x + r * sin(a), y, z + r * cos(a)), q = p.clone().add(V(0.12 * sin(a) + 0.16, h, 0.12 * cos(a)))
    b.pipe([p, p.clone().lerp(q, 0.55).add(V(-0.05, 0.03, 0)), q], [0.011, 0.009, 0.004], tint(0x7f8a48, 0.8 + 0.4 * wild(k + i)), LEAF, 4)
    if (k % 2) b.pipe([q.clone().add(V(-0.012, -0.17, 0)), q.clone().add(V(0, -0.02, 0))], [0.022, 0.02], 0x6b4427, SOIL, 6)
  }
}
function galet(b, x, z, i) { const s = 0.07 + 0.16 * wild(i * 3) ** 2; b.ball(x, sol(x, z) + s * 0.2, z, s, s * 0.55, s * (0.7 + 0.4 * wild(i)), tint(gris[i % 4], 0.8 + 0.4 * wild(i + 2)), STONE, 8) }
function flore(parent, mat) {
  const b = new Batch()
  for (let i = 0; i < 1100; i++) {
    const x = mix(-34, 34, wild(i * 2.3)), z = mix(-80, 12, wild(i * 5.1 + 2)), d = abs(travers(x, z))
    if (d < LARGEUR + 1.6 || chemin(x, z) > 0.2 || (z > -26 && abs(x) < 16) || (z < -60 && z > -73 && abs(x) < 8.4)) continue
    touffe(b, x, z, i, 0.22 + 0.3 * wild(i * 9), i % 5 ? herbe : sec)
  }
  // Along the walls, between the doors.
  for (let i = 0; i < 260; i++) { const x = mix(-25, 25, wild(i * 3.7)), z = mix(8, 45, wild(i * 1.9 + 5)); if (chemin(x, z) < 0.35) touffe(b, x, z, i, 0.24) }
  for (let i = 0; i < 210; i++) { const x = mix(-46, 46, wild(i * 4.1)), s = i % 2 ? 1 : -1, z = milieu(x) + s * (LARGEUR - 0.4 + 1.1 * wild(i)); if (abs(x) > 4.4 && !(s < 0 && x > 9 && x < 22)) roseau(b, x, z, i) }
  for (let i = 0; i < 420; i++) { const x = mix(-34, 34, wild(i * 6.3)), s = i % 2 ? 1 : -1, z = milieu(x) + s * (LARGEUR - 1 + 3.2 * wild(i * 2)); galet(b, x, z, i) }
  b.mesh(parent, mat)
}
function arbres(parent, mat) {
  // Behind the houses, along the far bank, and thinner and thinner up the hills.
  const proches = [[-13, -67, 4.4], [-19, -62, 5.2], [-24, -70, 6], [-16, -77, 5.6], [-7, -80, 6.2], [3, -82, 5.4], [11, -79, 5.8], [22, -76, 6.4], [28, -66, 5.6], [-30, -22, 5.4], [30, -18, 5.8], [-22, -20, 4.2], [23, -8, 4.4], [-24, -2, 4.9], [-34, -8, 6], [36, -28, 6.2], [-33, 8, 5.6], [36, 6, 6]]
  let b = new Batch()
  proches.forEach(([x, z, r], i) => { grove(b, x, pose(x, z), z, r, i === 11, i < 7 || i === 11 || i === 12); if (i % 6 === 5) b.mesh(parent, mat), (b = new Batch()) })
  for (let i = 0; i < 120; i++) {
    const a = wild(i * 3.3) * TAU, r = 46 + 78 * wild(i * 7.7), x = r * sin(a), z = -10 + r * cos(a)
    if (abs(travers(x, z)) < 19 || (z > 40 && abs(x) < 46)) continue
    if (i % 3) cedar(b, x, pose(x, z) - 0.3, z, 8 + 6 * wild(i), false, 0.4)
    else grove(b, x, pose(x, z) - 0.2, z, 5 + 3 * wild(i), false, false)
  }
  b.mesh(parent, mat)
}
// A puddle: the shape of whatever hole it found.
// The outline of a puddle of radius 1, by angle: whoever walks beside it is dry.
export const contour = (graine) => (k) => 1 + 0.24 * sin(2 * k + graine) + 0.13 * sin(3 * k + graine * 2.1) + 0.06 * sin(5 * k)
export function flaque(parent, mat, { r = 1, graine = 1 } = {}) {
  const b = new Batch(), n = 26, c = contour(graine)
  const rang = (q, y) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return V(r * q * c(a) * sin(a), y, r * q * c(a) * cos(a)) })
  b.skin([rang(1.16, 0.004), rang(1.0, 0.016)], tint(boue, 0.66), SOIL)
  b.skin([rang(1.0, 0.017), rang(0.5, 0.0175), rang(0.01, 0.018)], 0x6c8894, WATER)
  return b.mesh(parent, mat)
}
export function vallon(parent, mat) {
  const g = group(parent)
  terrain(g, mat)
  const b = new Batch()
  PIERRES.forEach((p, i) => pierre(b, p, i))
  b.mesh(g, mat)
  flore(g, mat)
  arbres(g, mat)
  const eau = riviere(g, mat)
  eau.niveau(BAS)
  return { root: g, eau }
}
