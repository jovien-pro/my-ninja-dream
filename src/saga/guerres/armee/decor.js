import { Group } from 'three'
import { Batch, CLOTH, METAL, STONE, TAU, V, WOOD, array, cos, mix, sin, tint } from '../../../geo.js'

// The large things of the battlefields. Each one is a real object, made by
// someone: the drum was a sake vat, the chair comes from a classroom.
// All return a Group at the origin, facing -Z, to be placed by the caller.
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
function finish(b, celMat, parent) {
  const g = new Group()
  b.mesh(g, celMat)
  parent?.add(g)
  return g
}
// Oren's drum: 1.2 m of cowhide on a cooper's vat, lying on a cradle.
// The skin is a separate mesh so that it can shiver.
// `fendu`: the night before the foundry, with a list slipped into the split.
export function tambour(parent, celMat, { fendu = false } = {}) {
  const b = new Batch(), R = 0.6, D = 0.62
  b.place(0, 1.16, 0, [Math.PI / 2, 0, 0], () => {
    const body = array(15, (j) => {
      const t = j / 14, r = R * (0.94 + 0.17 * sin(Math.PI * t))
      return [mix(-D, D, t), r]
    })
    b.lathe(0, 0, 0, body, (i, j) => tint(0x7c2a1e, 0.74 + 0.3 * wave(Math.floor(i / 2) * 5.3) + 0.05 * wave(j + i)), WOOD, 48)
    for (const y of [-D * 0.42, D * 0.42]) b.lathe(0, y, 0, [[-0.035, R * 1.085], [-0.03, R * 1.11], [0.03, R * 1.11], [0.035, R * 1.085]], 0x3e444a, METAL, 48)
    for (const s of [-1, 1]) {
      // Hide pulled over the rim, and two rows of round nails.
      b.lathe(0, s * (D + 0.004), 0, s < 0 ? [[0, R * 0.9], [0.012, R * 0.955], [0.05, R * 0.99], [0.12, R * 1.022]] : [[-0.12, R * 1.022], [-0.05, R * 0.99], [-0.012, R * 0.955], [0, R * 0.9]], (i) => tint(0xe6d3a8, 0.9 + 0.12 * wave(i)), CLOTH, 48)
      for (let k = 0; k < 2; k++) for (let i = 0; i < 40; i++) {
        const a = ((i + k * 0.5) * TAU) / 40, y = s * (D - 0.035 - 0.055 * k), r = R * (0.998 + 0.016 * k)
        b.ball(r * sin(a), y, r * cos(a), 0.017, 0.017, 0.017, 0x2f3338, METAL, 8)
      }
    }
    for (const a of [0.9, -0.9]) b.ring(R * 1.13 * sin(a), 0, R * 1.13 * cos(a), 0.06, 0.06, 0.011, 0x3e444a, METAL, 20, 6)
  })
  // A cradle of cherry wood, pegged, with rope over the feet.
  for (const z of [-0.4, 0.4]) {
    for (const s of [-1, 1]) {
      b.place(s * 0.5, 0.42, z, [0, 0, -s * 0.36], () => b.box(0, 0, 0, 0.09, 0.98, 0.085, 0x6d4527, 0.014, WOOD))
      b.box(s * 0.72, 0.05, z, 0.3, 0.09, 0.13, 0x5d3a21, 0.016, WOOD)
    }
    b.box(0, 0.34, z, 1.05, 0.085, 0.07, 0x7a4e2c, 0.012, WOOD)
    b.skin(array(9, (i) => {
      const a = (i / 8 - 0.5) * 1.35, r = 0.665
      return [[-0.05, 0], [0.05, 0], [0.05, 0.075], [-0.05, 0.075]].map(([w, h]) => V((r + h) * sin(a), 1.16 - (r + h) * cos(a), z + w))
    }), 0x74492a, WOOD, false)
  }
  for (const s of [-1, 1]) b.box(s * 0.62, 0.16, 0, 0.08, 0.07, 0.9, 0x6d4527, 0.012, WOOD)
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) b.pipe(array(11, (i) => V(s * 0.63 + 0.075 * sin((i * TAU) / 10), 0.17 + 0.07 * cos((i * TAU) / 10), -0.41 + 0.018 * k)), 0.0085, 0xd2bd8c, CLOTH, 5)
  const g = finish(b, celMat, parent)
  const skins = [-1, 1].map((s) => {
    const k = new Batch()
    if (fendu && s < 0) return peauFendue(k, g, celMat, R * 0.905, -(D + 0.004))
    k.lathe(0, 0, 0, array(9, (j) => [s * 0.012 * cos((j / 8) * Math.PI / 2), R * 0.905 * (1 - j / 8) + 0.0001]).sort((a, c) => (s > 0 ? c[1] - a[1] : a[1] - c[1])), (i, j) => tint(0xeedcb2, (s > 0 ? j > 5 : j < 3) ? 0.76 : 0.96 + 0.07 * wave(i + j * 3)), CLOTH, 48)
    const m = k.mesh(g, celMat)
    m.rotation.x = Math.PI / 2
    m.position.set(0, 1.16, s * (D + 0.004))
    return m
  })
  let age = 9
  return Object.assign(g, {
    userData: { ...g.userData },
    frappe: () => (age = 0),
    battre(dt) {
      age += dt
      const k = age < 0.8 ? Math.exp(-age * 7) * sin(age * 95) : 0
      if (!fendu) skins.forEach((m, i) => (m.scale.y = 1 + 7 * k * (i ? -1 : 1)))
      g.children[0].scale.setScalar(1 + 0.004 * k)
    },
  })
}
// A skin split from side to side. The lips dried and curled outwards; a strip of
// paper sticks out of the dark, with a column of names on it.
function peauFendue(b, g, celMat, R, z) {
  const N = 36, M = 7, L = 0.86, pente = 0.34
  const open = (x) => (Math.abs(x) < L * R ? 0.062 * cos((x / (L * R)) * Math.PI / 2) ** 0.7 * (1 + 0.25 * sin(x * 31)) : 0)
  const tour = (x, y, d) => V(x * cos(pente) - y * sin(pente), x * sin(pente) + y * cos(pente), d)
  for (const h of [-1, 1]) for (const face of [-1, 1]) {
    const rows = array(M + 1, (j) => array(N + 1, (i) => {
      const a = mix(-Math.PI / 2, Math.PI / 2, i / N), t = (j / M) ** 1.7, x = R * sin(a), o = open(x), y = mix(o, R * cos(a), t)
      return tour(x, h * y, -(o * 0.85 * (1 - t) ** 5 + 0.012 * (1 - t) * (o > 0 ? 0.4 : 1)) + (face > 0 ? 0.005 : 0))
    }))
    b.skin(h * face < 0 ? rows : rows.map((r) => [...r].reverse()), (i, j) => tint(face > 0 ? 0xb59a6a : 0xeedcb2, (j < 1 ? 0.7 : j > 5 ? 0.88 : 0.96) + 0.07 * wave(i * 1.3 + h * 3)), CLOTH, true, false)
  }
  // The dark of the drum, seen through the split.
  b.skin([R, 0.001].map((r) => array(24, (i) => V(r * sin((i * TAU) / 24), r * cos((i * TAU) / 24), 0.09))), 0x1c1210, WOOD)
  // The list: pulled out by a hand's length, bent over the lower lip.
  const w = 0.085, x0 = 0.05, fil = [[0.05, 0.075], [0.012, 0.02], [-0.02, -0.05], [-0.09, -0.068], [-0.2, -0.05], [-0.33, -0.032], [-0.42, -0.036], [-0.45, -0.052]]
  const pli = (u, k) => { const f = (fil.length - 1) * u, i = Math.min(fil.length - 2, Math.floor(f)), q = f - i, e = q * q * (3 - 2 * q); return tour(x0 + k, mix(fil[i][0], fil[i + 1][0], e), mix(fil[i][1], fil[i + 1][1], e)) }
  for (const face of [-1, 1]) {
    const rows = array(25, (j) => [-w, 0, w].map((k) => pli(j / 24, k).add(V(0, 0, face > 0 ? 0.0025 : 0))))
    b.skin(face < 0 ? rows : rows.map((r) => [...r].reverse()), (i, j) => tint(0xf5efe0, 0.93 + 0.07 * wave(j + i)), CLOTH, true, false)
  }
  for (let c = 0; c < 3; c++) for (let n = 0; n < 9; n++) {
    // His own name is the last one, small, at the bottom of the last column.
    if (c === 2 && n > 5 && n < 8) continue
    const u = 0.46 + 0.052 * n, k = w * (0.6 - 0.6 * c), petit = c === 2 && n === 8 ? 0.6 : 1
    for (let q = 0; q < 3; q++) { const m = (wave(n * 3.7 + q * 9 + c * 5) - 0.5) * 0.02, p = pli(u + 0.012 * q * petit, k + m * petit).add(V(0, 0, -0.003)), a = pente + (q % 2 ? 1.5 : 0.1) + m * 20; b.place(p.x, p.y, p.z, [0, 0, a], () => b.box(0, 0, 0, 0.022 * petit, 0.0045, 0.002, 0x2a2320, 0, CLOTH)) }
  }
  const m = b.mesh(g, celMat)
  m.position.set(0, 1.16, z)
  return m
}
// A classroom chair, tied with a strap. Takeru carried it on his back.
export function chaise(parent, celMat) {
  const b = new Batch(), wood = 0xa8743f
  for (const x of [-0.18, 0.18]) {
    b.place(x, 0.22, -0.17, [0.06, 0, x * 0.25], () => b.box(0, 0, 0, 0.036, 0.45, 0.036, wood, 0.006, WOOD))
    b.pipe([V(x * 1.08, 0, 0.2), V(x, 0.44, 0.17), V(x * 0.97, 0.7, 0.2), V(x * 0.93, 0.9, 0.255)], [0.019, 0.02, 0.018, 0.015], tint(wood, 0.93), WOOD, 8)
    b.box(x, 0.17, 0, 0.022, 0.03, 0.34, tint(wood, 0.8), 0.004, WOOD)
  }
  b.box(0, 0.25, -0.17, 0.35, 0.03, 0.022, tint(wood, 0.8), 0.004, WOOD)
  for (let i = 0; i < 4; i++) b.box(0, 0.452 - (i === 1 || i === 2 ? 0.004 : 0), -0.15 + 0.103 * i, 0.42, 0.024, 0.098, tint(wood, 0.96 + 0.14 * wave(i)), 0.006, WOOD)
  for (const [y, z] of [[0.62, 0.187], [0.74, 0.207], [0.86, 0.243]]) b.skin(array(9, (i) => {
    const x = mix(-0.185, 0.185, i / 8), d = z - 0.028 * cos((i / 8 - 0.5) * Math.PI)
    return [V(x, y - 0.032, d - 0.008), V(x, y + 0.032, d - 0.008), V(x, y + 0.032, d + 0.008), V(x, y - 0.032, d + 0.008)]
  }), tint(wood, 1.04), WOOD, false)
  // Two letters scratched under the seat rail, and a strap still knotted.
  b.pipe(array(21, (i) => { const a = (i * TAU) / 20; return V(0.215 * sin(a) * 1.02, 0.4, 0.02 + 0.215 * cos(a)) }), 0.009, 0x3d4f3e, CLOTH, 6)
  return finish(b, celMat, parent)
}
// The only tent that will still stand tonight: patched, twelve metres long.
export function tente(parent, celMat) {
  const b = new Batch(), L = 5.4, W = 3.1, H = 3.3, E = 1.25
  const linen = 0xe2d2ad
  const rows = array(25, (j) => {
    const z = mix(-L, L, j / 24), sag = 0.16 * sin((j / 24) * Math.PI * 4) ** 2
    return array(17, (i) => {
      const u = i / 8 - 1, a = Math.abs(u)
      const y = mix(H - sag, E, a ** 0.92) - 0.1 * sin(Math.min(1, a * 1.2) * Math.PI) - (a > 0.99 ? 0.06 * wave(j) : 0)
      return V(u * W, y, z)
    })
  })
  const paint = (i, j) => tint((i * 7 + j * 3) % 23 < 2 ? 0xb9775a : (i * 5 + j * 11) % 31 < 2 ? 0x7f94a0 : linen, 0.9 + 0.12 * wave(i * 3 + j) - (j % 4 === 0 ? 0.08 : 0))
  b.skin(rows, paint, CLOTH, true, false)
  b.skin(rows.map((r) => [...r].reverse().map((p) => p.clone().add(V(0, -0.012, 0)))), (i, j) => tint(paint(16 - i, j), 0.72), CLOTH, true, false)
  for (const s of [-1, 1]) {
    // Walls hang from the eaves, open in the middle so that people come and go.
    for (const [a, c] of [[0, 9], [14, 24]]) {
      const wall = array(c - a + 1, (k) => array(6, (i) => {
        const z = mix(-L, L, (a + k) / 24), t = i / 5
        return V(s * (W + 0.05 * sin(k * 1.9 + t * 2) * t), mix(E, 0.03, t), z)
      }))
      // Two faces a finger apart: the lit one outside, the shaded one inside.
      const envers = wall.map((r) => [...r].reverse()), rentre = (w) => w.map((r) => r.map((p) => p.clone().add(V(-s * 0.014, 0, 0))))
      b.skin(s > 0 ? wall : envers, (i, j) => tint(linen, 0.84 + 0.1 * wave(j)), CLOTH, true, false)
      b.skin(rentre(s > 0 ? envers : wall), (i, j) => tint(linen, 0.66 + 0.08 * wave(j)), CLOTH, true, false)
    }
    for (let j = 0; j <= 24; j += 4) {
      const z = mix(-L, L, j / 24)
      b.lathe(s * W, 0, z, [[0, 0.045], [E * 0.5, 0.042], [E + 0.12, 0.036]], tint(0x8a6238, 0.9 + 0.2 * wave(j)), WOOD, 9)
      b.pipe([V(s * W, E + 0.06, z), V(s * (W + 0.75), 0.62, z), V(s * (W + 1.45), 0.06, z)], 0.012, 0xd2bd8c, CLOTH, 5)
      b.place(s * (W + 1.47), 0.05, z, [0, 0, s * 0.5], () => b.lathe(0, 0, 0, [[-0.16, 0.006], [0.02, 0.024], [0.13, 0.026]], 0x6d4527, WOOD, 7))
    }
  }
  for (const z of [-L, -L / 3, L / 3, L]) b.lathe(0, 0, z, [[0, 0.07], [H * 0.5, 0.064], [H + 0.2, 0.05]], 0x8a6238, WOOD, 11)
  b.pipe([V(0, H + 0.02, -L - 0.2), V(0, H - 0.02, 0), V(0, H + 0.02, L + 0.2)], 0.045, 0x7a5530, WOOD, 9)
  return finish(b, celMat, parent)
}
// A block broken off the cliff. Stone splits along three joints that are nearly
// square to each other, then loses its corners: the shape is what is left
// between those planes. `bord` tells the hands how far the face is.
const hasard3 = (seed) => { let a = (seed * 7919 + 13) % 2147483647 || 1; return (lo = 0, hi = 1) => { a = (a * 16807) % 2147483647; return lo + ((hi - lo) * a) / 2147483647 } }
const grain = (x, y, z) => { // smooth noise in the mass of the stone, -1 to 1
  const h = (i, j, k) => { const n = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return (n - Math.floor(n)) * 2 - 1 }, i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), e = (t) => t * t * (3 - 2 * t), u = e(x - i), v = e(y - j), w = e(z - k)
  return mix(mix(mix(h(i, j, k), h(i + 1, j, k), u), mix(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), mix(mix(h(i, j, k + 1), h(i + 1, j, k + 1), u), mix(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w)
}
function taille(n, d, plans, i) { // what the other planes leave of the plane i
  const u = V(0, 1, 0).cross(n)
  if (u.lengthSq() < 0.02) u.set(1, 0, 0).cross(n)
  u.normalize()
  const v = n.clone().cross(u), c = n.clone().multiplyScalar(d)
  let poly = [[-4, -4], [4, -4], [4, 4], [-4, 4]].map(([a, b]) => c.clone().addScaledVector(u, a).addScaledVector(v, b))
  for (let j = 0; j < plans.length && poly.length; j++) if (j !== i) {
    const { n: m, d: e } = plans[j], out = []
    for (let k = 0; k < poly.length; k++) {
      const a = poly[k], b = poly[(k + 1) % poly.length], p = m.dot(a) - e, q = m.dot(b) - e
      if (p <= 0) out.push(a)
      if (p < 0 !== q < 0 && Math.abs(p - q) > 1e-9) out.push(a.clone().lerp(b, p / (p - q)))
    }
    poly = out
  }
  return poly.filter((a, k) => a.distanceToSquared(poly[(k + 1) % poly.length]) > 1e-7)
}
const blocs = new Map()
export function bloc(size = 1, seed = 1) {
  const key = size + ':' + seed
  if (blocs.has(key)) return blocs.get(key)
  const r = hasard3(seed), joints = [V(1, r(-0.14, 0.2), r(-0.2, 0.2)), V(r(-0.2, 0.2), 1, r(-0.24, 0.24)), V(r(-0.2, 0.2), r(-0.2, 0.16), 1)].map((n) => n.normalize()), half = [r(0.92, 1.1), r(0.68, 0.84), r(0.78, 0.96)], gros = []
  joints.forEach((n, k) => [-1, 1].forEach((s) => gros.push({ n: n.clone().multiplyScalar(s).add(V(r(-0.17, 0.17), r(-0.12, 0.12), r(-0.17, 0.17))).normalize(), d: half[k] * r(0.88, 1.06), sorte: 0 })))
  // Four to six corners went in the fall, the higher ones first.
  for (let k = 0, m = 4 + Math.floor(r(0, 2.99)); k < m; k++) {
    const a = (k * TAU) / m + r(0, 0.9), n = V(sin(a), r(-0.35, 1.05), cos(a)).normalize(), loin = Math.abs(n.x) * half[0] + Math.abs(n.y) * half[1] + Math.abs(n.z) * half[2]
    gros.push({ n, d: loin * r(0.6, 0.76), sorte: 1 })
  }
  // Every sharp edge is worn: a narrow plane in the place of the edge.
  const faces = gros.map((g, i) => taille(g.n, g.d, gros, i)), plans = [...gros]
  for (let i = 0; i < gros.length; i++) for (let j = i + 1; j < gros.length; j++) {
    const bord = faces[i].filter((p) => Math.abs(gros[j].n.dot(p) - gros[j].d) < 1e-4)
    if (bord.length < 2 || gros[i].n.dot(gros[j].n) > 0.93) continue
    const n = gros[i].n.clone().add(gros[j].n).normalize()
    plans.push({ n, d: n.dot(bord[0]) - r(0.012, 0.05), sorte: 2 })
  }
  const polys = plans.map((g, i) => taille(g.n, g.d, plans, i)), coins = polys.flat()
  const me = {
    plans, polys, joints, size,
    // Distance from the middle to the face, towards `a`, at the height `h`.
    bord(a, h = 0) {
      const x = sin(a), z = cos(a)
      let best = 9
      for (const { n, d } of plans) { const k = n.x * x + n.z * z; if (k > 1e-3) best = Math.min(best, (d - (n.y * h) / size) / k) }
      return Math.max(0, best) * size
    },
    // How high the middle stands when the stone, turned by `q`, lies on the ground.
    assise(q) { let low = 0; const v = V(); for (const c of coins) low = Math.min(low, v.copy(c).applyQuaternion(q).y); return -low * size },
  }
  blocs.set(key, me)
  return me
}
// Many stones that never move, in one mesh: [{ x, y, z, yaw, size, seed }].
export function eboulis(parent, celMat, list) {
  const b = new Batch()
  for (const k of list) b.place(k.x, k.y, k.z, [0, k.yaw ?? 0, 0], () => sculpte(b, k.size, k.seed))
  return finish(b, celMat, parent)
}
export function roche(parent, celMat, size = 1, seed = 1) {
  const b = new Batch(), forme = sculpte(b, size, seed)
  return Object.assign(finish(b, celMat, parent), { forme })
}
// The skin of a stone: an even net thrown on the block from its middle, so that
// the grain is as fine in the heart of a face as along its edges.
const filets = new Map()
function filet(n) {
  if (filets.has(n)) return filets.get(n)
  const rayons = [], idx = [], vus = new Map(), C = [V(1, 0, 0), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(0, 0, -1)]
  for (const c of C) {
    const u = V(c.y, c.z, c.x), v = c.clone().cross(u), grille = []
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const p = c.clone().addScaledVector(u, Math.tan((i / n - 0.5) * Math.PI / 2)).addScaledVector(v, Math.tan((j / n - 0.5) * Math.PI / 2)).normalize(), k = [p.x, p.y, p.z].map((e) => Math.round(e * 1e4)).join()
      if (!vus.has(k)) vus.set(k, rayons.push(p) - 1)
      grille.push(vus.get(k))
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const o = j * (n + 1) + i, [a, d, e, f] = [grille[o], grille[o + 1], grille[o + n + 2], grille[o + n + 1]]
      idx.push(...((i + j) % 2 ? [a, d, f, d, e, f] : [a, d, e, a, e, f]))
    }
  }
  filets.set(n, { rayons, idx })
  return filets.get(n)
}
function sculpte(b, size, seed) {
  const forme = bloc(size, seed), { joints } = forme, plans = forme.plans.filter((g) => g.sorte < 2), lit = joints[1], fin = size > 0.7
  const { rayons, idx } = filet(fin ? Math.min(38, Math.round(12 + 14 * size)) : size > 0.32 ? 9 : size > 0.16 ? 6 : 4), vert = V(sin(seed * 2.4), 0.25 + wave(seed), cos(seed * 2.4)).normalize()
  const fentes = [[joints[0], 0.34 * wave(seed * 3.1)], [joints[2], -0.3 * wave(seed * 1.7 + 1)]], doux = (a, c, x) => { const t = Math.max(0, Math.min(1, (x - a) / (c - a))); return t * t * (3 - 2 * t) }
  const points = rayons.map((u) => {
    // The nearest planes decide together: that is what wears an edge down, here
    // to a soft shoulder, a little further to a clean break.
    const g0 = grain(u.x * 3.4 + seed, u.y * 3.4, u.z * 3.4 - seed), dur = 34 + 24 * g0
    let r1 = 9, r2 = 9, i1 = 0, somme = 0
    plans.forEach(({ n, d }, i) => {
      const k = n.dot(u)
      if (k < 0.06) return
      const r = d / k
      if (r < r1) r2 = r1, r1 = r, i1 = i
      else if (r < r2) r2 = r
    })
    for (const { n, d } of plans) { const k = n.dot(u); if (k >= 0.06) somme += Math.exp(-dur * (d / k - r1)) }
    const q = u.clone().multiplyScalar(r1 - Math.log(somme) / dur), { n, sorte } = plans[i1], arete = 1 - doux(0, 0.15, r2 - r1), couche = q.dot(lit) * 7.4 + 0.8 * grain(q.x * 1.7, q.y * 1.7 + seed, q.z * 1.7)
    const casse = Math.max(0, grain(q.x * 5.2 + seed, q.y * 5.2, q.z * 5.2 + 7) - 0.12)
    let h = 0.05 * grain(q.x * 2.3 + seed * 3, q.y * 2.3, q.z * 2.3) + 0.024 * grain(q.x * 6.1, q.y * 6.1 + seed, q.z * 6.1) + 0.011 * grain(q.x * 15, q.y * 15, q.z * 15 + seed) - 0.13 * arete * casse, creux = 0
    if (sorte === 0) {
      // Beds of the stone stand out one over the other on the old faces.
      const s = sin(couche)
      h += 0.021 * Math.tanh(5 * s) * (0.55 + 0.45 * g0)
      creux = Math.exp(-((s / 0.2) ** 2)) * 0.55
    }
    if (fin) for (const [j, o] of fentes) {
      const e = q.dot(j) - o - 0.07 * grain(q.x * 2.4 + 5, q.y * 2.4, q.z * 2.4 + seed), f = Math.exp(-((e / 0.03) ** 2)) * doux(0, 0.4, grain(q.x * 1.3 + seed + 40 * o, q.y * 1.3, q.z * 1.3) + 0.12)
      h -= 0.06 * f
      creux = Math.max(creux, f)
    }
    return { p: q.addScaledVector(n, h), n: V(), sorte, arete, creux, casse, couche, h }
  })
  const e1 = V(), e2 = V()
  for (let i = 0; i < idx.length; i += 3) {
    const [a, c, d] = [points[idx[i]], points[idx[i + 1]], points[idx[i + 2]]]
    e1.subVectors(c.p, a.p).cross(e2.subVectors(d.p, a.p))
    a.n.add(e1), c.n.add(e1), d.n.add(e1)
  }
  const base = b.p.length / 3, teinte = (u, v, k) => [16, 8, 0].reduce((c, d) => c | (Math.round(mix((u >> d) & 255, (v >> d) & 255, Math.max(0, Math.min(1, k)))) << d), 0)
  for (const { p, n, sorte, arete, creux, casse, couche, h } of points) {
    n.normalize()
    const tache = grain(p.x * 3.1 + seed, p.y * 3.1, p.z * 3.1), menu = grain(p.x * 13 - seed, p.y * 13, p.z * 13)
    let c = teinte(0x857d72, 0x9c917f, 0.5 + 0.7 * sin(couche * 0.63 + seed) + 0.5 * tache), k = 0.97 + 0.07 * menu + 0.9 * h
    // The corners that broke today are clean, and paler than the weathered skin.
    if (sorte === 1) c = teinte(c, 0xb3a78f, 0.72 + 0.4 * tache)
    c = teinte(c, 0xc0b49c, arete * (0.42 + 1.4 * casse) * (n.y > -0.4 ? 1 : 0.4))
    c = teinte(c, 0x5b5148, 0.75 * creux)
    // Rust runs down from the beds, lichen makes its small pale coins.
    c = teinte(c, 0x94694a, 0.55 * doux(0.2, 0.62, grain(p.x * 2.2, p.y * 0.8 + seed, p.z * 2.2)) * (sorte ? 0.3 : 1))
    const lichen = grain(p.x * 7.5 + 3, p.y * 7.5 - seed, p.z * 7.5)
    if (!sorte) c = teinte(c, menu > 0 ? 0xb9b98f : 0xa9ad97, 0.8 * doux(0.4, 0.54, lichen) * (1 - creux))
    // Moss is on the side that used to look at the sky, before the fall, deeper
    // in the beds and the cracks. The slope still sticks below.
    const mousse = n.dot(vert) * 0.6 + 0.6 * grain(p.x * 2.6 - seed, p.y * 2.6, p.z * 2.6) + 0.24 * menu + 0.25 * creux - (sorte ? 0.55 : 0) - 0.3 * arete
    c = teinte(c, teinte(0x515c34, 0x7d8a49, 0.5 + menu + 0.4 * tache), 0.92 * doux(0.46, 0.66, mousse))
    c = teinte(c, 0x74583f, 0.85 * doux(0.08, 0.3, -p.y - 0.3 + 0.34 * grain(p.x * 3 + 9, p.y * 3, p.z * 3 - seed) + 0.1 * menu))
    b.add(p.multiplyScalar(size), n, tint(c, k * (0.8 + 0.2 * Math.min(1, (p.y / size + 0.9) / 0.9))), STONE)
  }
  for (const i of idx) b.idx.push(base + i)
  return forme
}
// A trunk torn off by the slide, with roots at one end.
export function tronc(parent, celMat, long = 4.6, r = 0.3, seed = 1) {
  const b = new Batch()
  b.place(0, 0, 0, [0, 0, Math.PI / 2], () => {
    b.lathe(0, 0, 0, array(13, (j) => [mix(-long / 2, long / 2, j / 12), r * (1.12 - 0.3 * (j / 12) + 0.05 * wave(j + seed)), r * (1.1 - 0.3 * (j / 12)), 0.05 * sin(j * 0.7 + seed), 0.05 * cos(j * 0.9)]), (i, j) => tint(j === 12 ? 0xcaa06a : 0x6a4c33, 0.75 + 0.4 * wave(i * 2.3 + (j >> 1))), WOOD, 18, (p, a, j) => p.multiplyScalar(1).add(V(0.018 * sin(a * 7 + j), 0, 0.018 * cos(a * 6 - j))))
    for (let k = 0; k < 7; k++) {
      const a = (k * TAU) / 7 + seed, u = 0.7 + 0.5 * wave(k + seed)
      b.pipe([V(r * 0.6 * sin(a), -long / 2 + 0.15, r * 0.6 * cos(a)), V(r * 1.5 * sin(a), -long / 2 - 0.12, r * 1.5 * cos(a)), V(r * (2 + u) * sin(a + 0.3), -long / 2 - 0.2 * u, r * (2 + u) * cos(a + 0.3))], [0.11, 0.07, 0.018], tint(0x5c4230, 0.8 + 0.3 * wave(k)), WOOD, 8)
    }
    for (let k = 0; k < 3; k++) {
      const y = mix(-long * 0.1, long * 0.42, k / 2), a = k * 2.2 + seed
      b.pipe([V(0, y, 0), V(0.6 * sin(a), y + 0.25, 0.6 * cos(a)), V(0.9 * sin(a), y + 0.42, 0.9 * cos(a))], [0.09, 0.06, 0.035], 0x6a4c33, WOOD, 8)
    }
  })
  return finish(b, celMat, parent)
}
