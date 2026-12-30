import { BufferAttribute, BufferGeometry, Group, Matrix4, Mesh, Vector3 } from 'three'
import { Batch, CLOTH, GOLD, METAL, STONE, TAU, V, WOOD, array, clamp, cos, mix, sin, tint } from '../../../geo.js'
import { curve } from '../../../loft.js'
import { latte } from './flotte.js'

// The great gate of the village, alive: it bulges, opens, is nailed shut, then
// tears off its hinge and comes down on three hundred hands. Nothing is drawn
// twice: both leaves are cut out of the town itself, and given back at the end.
//   battants[0] west, [1] east:  ouvert 0 shut … 1 as the town leaves it,
//     penche 0 upright … 1 flat, towards the village,  bombe 0 … 1,
//     baies [near the hinge, middle, far]: how much each third sags
//   lance     the spear in its two hooks: `saute(i)`, `casse()`
//   cloue(i)  the planks, `droite` or not, and `declouer(i)`
//   seuil     metres the doorstep has gone down
const { abs, max, min, exp, hypot, PI, sign, floor: plancher } = Math
export const GOND = { x: 9.63, z: 138.21 }, LARGE = 9.55, HAUT = 11.14
const TOUR = 1.154, BRAS = 4.44, ETIRE = LARGE / 8.885, EPAIS = 0.47
export const CROCHETS = { x: 1.6, y: 2.1, z: GOND.z - 0.72 }
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const iron = 0x3b3d42, cedar = 0x9a6a3c

// ---- the leaves, taken from the town ---------------------------------------
const inverse = [-1, 1].map((s) => new Matrix4().makeTranslation(GOND.x * s, 0, GOND.z).multiply(new Matrix4().makeRotationY(-s * TOUR)).multiply(new Matrix4().makeTranslation(-BRAS * s, 0, 0)).invert())
// They are the last thing drawn by gatehouse.js: the end of an index.
function trouve(scene) {
  const v = new Vector3(), dans = (P, i) => inverse.some((m) => { v.fromBufferAttribute(P, i).applyMatrix4(m); return abs(v.x) < 4.9 && v.y > -0.1 && v.y < 11.35 && abs(v.z) < 0.9 })
  let found = null
  scene?.traverse((o) => {
    const g = o.geometry, I = g?.index?.array
    if (found || !I || !g.attributes.pigment || I.length < 60000) return
    let a = I.length
    while (a > 0 && dans(g.attributes.position, I[a - 3]) && dans(g.attributes.position, I[a - 2]) && dans(g.attributes.position, I[a - 1])) a -= 3
    if (I.length - a > 9000) found = { mesh: o, first: a }
  })
  return found
}
// Long beams get joints where the wood will have to bend.
function coupe(list, axe, pas) {
  const out = []
  for (const tri of list) {
    let todo = [tri]
    const lo = min(...tri.map((p) => p[axe])), hi = max(...tri.map((p) => p[axe]))
    for (let k = Math.ceil(lo / pas + 1e-6); k * pas < hi - 1e-6; k++) {
      const c = k * pas, next = []
      for (const t of todo) {
        const a = [], b = []
        for (let i = 0; i < 3; i++) {
          const p = t[i], q = t[(i + 1) % 3], dp = p[axe] - c, dq = q[axe] - c
          if (dp <= 0) a.push(p)
          if (dp >= 0) b.push(p)
          if (dp * dq < 0) { const f = dp / (dp - dq), m = p.map((w, j) => w + (q[j] - w) * f); a.push(m), b.push(m) }
        }
        for (const poly of [a, b]) for (let i = 1; i + 1 < poly.length; i++) next.push([poly[0], poly[i], poly[i + 1]])
      }
      todo = next
    }
    out.push(...todo)
  }
  return out
}
function taille(mesh, I, k) {
  const { position: P, normal: N, pigment: C } = mesh.geometry.attributes, m = inverse[k], half = I.length / 6, from = k * half * 3
  const v = new Vector3(), n = new Vector3(), read = (i) => {
    v.fromBufferAttribute(P, i).applyMatrix4(m), n.fromBufferAttribute(N, i).transformDirection(m)
    return [v.x * ETIRE, v.y, v.z, n.x, n.y, n.z, C.getX(i), C.getY(i), C.getZ(i), C.getW(i)]
  }
  let list = []
  for (let i = from; i < from + half * 3; i += 3) list.push([read(I[i]), read(I[i + 1]), read(I[i + 2])])
  list = coupe(coupe(list, 0, 0.8), 1, 1.6)
  const seen = new Map(), p = [], no = [], c = [], idx = []
  for (const t of list) for (const w of t) {
    const key = w.map((x, j) => (j < 6 ? Math.round(x * 2000) : Math.round(x))).join()
    let i = seen.get(key)
    if (i === undefined) seen.set(key, (i = p.length / 3)), p.push(w[0], w[1], w[2]), no.push(w[3], w[4], w[5]), c.push(...w.slice(6, 9).map(Math.round), w[9])
    idx.push(i)
  }
  const out = new BufferGeometry()
  out.setAttribute('position', new BufferAttribute(new Float32Array(p), 3))
  out.setAttribute('normal', new BufferAttribute(new Float32Array(no), 3))
  out.setAttribute('pigment', new BufferAttribute(new Uint8Array(c), 4))
  out.setIndex(idx)
  return out
}

// ---- the small things of a door --------------------------------------------
function maille(b, celMat, parent) {
  const g = new Group()
  b.mesh(g, celMat)
  parent?.add(g)
  return g
}
// A hook forged for a beam ten times heavier than a spear.
function crochet(parent, celMat, x) {
  const b = new Batch()
  b.box(x, 2.24, -0.5, 0.19, 0.62, 0.05, iron, 0.012, METAL)
  for (const y of [2.0, 2.46]) b.ball(x, y, -0.535, 0.036, 0.036, 0.022, 0xb98d46, METAL, 9)
  b.pipe(curve([[x, 2.2, -0.52], [x, 2.02, -0.6], [x, 1.985, -0.72], [x, 2.03, -0.83], [x, 2.2, -0.86], [x, 2.27, -0.84]], 18), array(19, (i) => 0.042 - 0.0011 * i), iron, METAL, 9)
  return maille(b, celMat, parent)
}
// Splinters where the ram strikes, on the village side. They grow with the blows.
function eclats(parent, celMat, s) {
  const b = new Batch()
  for (let i = 0; i < 17; i++) {
    const a = i * 2.399, r = 0.1 + 0.62 * Math.sqrt(i / 17), x = -s * 0.42 + r * 0.7 * cos(a), y = 1.32 + r * sin(a), l = (0.3 + 0.42 * wave(i * 3 + s)) * (1.15 - r)
    if (x * s > 0.02) continue
    b.place(x, y, -0.31, [-PI / 2 + 0.75 * sin(a) * r, 0, 0.7 * cos(a) * r], () => b.lathe(0, -0.05, 0, [[0, 0.05], [l * 0.5, 0.03, 0.014], [l, 0.002]], (q, j) => tint(j ? 0xe0b67c : cedar, 0.86 + 0.24 * wave(i + q)), WOOD, 5, null, false))
  }
  return maille(b, celMat, parent)
}
// Twenty years at the same gate: a guard's spear with one notch for each team
// that went out. They are polished, but for the last one, much lower than the rest.
const LONG = 3.9, TETE = -LONG / 2, FENTE = 1.02, R = 0.0285, N_ENT = 24
const lieu = (i) => (i === N_ENT - 1 ? 1.53 : TETE + 0.52 + 0.108 * i)
function bois(b, x0, x1, brise) {
  const n = max(4, Math.round((x1 - x0) / 0.16))
  // Along +Y of the lathe, which is +X outside.
  b.place(0, 0, 0, [0, 0, -PI / 2], () => b.lathe(0, 0, 0, array(n + 1, (j) => { const x = mix(x0, x1, j / n); return [x, R * (1 + 0.03 * sin(x * 7)), R * (1 + 0.03 * cos(x * 5))] }), (i, j) => tint(0x7a4c2a, 0.8 + 0.2 * wave(i * 3) + 0.08 * wave(j)), WOOD, 12))
  if (brise) for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7, l = brise * (0.05 + 0.13 * wave(i * 5 + brise))
    b.tri(...(brise > 0 ? [0, 1, 2] : [0, 2, 1]).map((q) => [V(brise > 0 ? x1 : x0, R * cos(a), R * sin(a)), V(brise > 0 ? x1 : x0, R * cos(a + 0.95), R * sin(a + 0.95)), V((brise > 0 ? x1 : x0) + l, 0.4 * R * cos(a + 0.5), 0.4 * R * sin(a + 0.5))][q]), 0xe6c088, WOOD)
  }
}
function pique(b) {
  const x = TETE
  for (let k = 0; k < 14; k++) b.place(x + 0.05 + 0.021 * k, 0, 0, [0, 0, -PI / 2], () => b.lathe(0, 0, 0, [[-0.0105, R], [-0.006, R * 1.24], [0.006, R * 1.24], [0.0105, R]], tint(0x9c3a2c, 0.8 + 0.3 * wave(k)), CLOTH, 10))
  b.place(x + 0.01, 0, 0, [0, 0, PI / 2], () => {
    b.lathe(0, 0, 0, [[-0.02, R * 1.3], [0.02, R * 1.36], [0.05, 0.021], [0.09, 0.02]], 0xb98d46, GOLD, 14)
    // A leaf of steel, four faces, that has been sharpened thinner on one side.
    const rows = [[0.08, 0.022, 0.012], [0.13, 0.047, 0.012], [0.22, 0.04, 0.0095], [0.36, 0.021, 0.006], [0.45, 0.002, 0.001]].map(([y, w, d]) => [V(-w, y, 0), V(0, y, d), V(w * 0.9, y, 0), V(0, y, -d)])
    b.skin(rows, (i) => tint(0xb9c0c6, i % 2 ? 0.94 : 1.1), METAL, false)
  })
  // Three threads of the tassel are left.
  for (let k = 0; k < 3; k++) b.pipe(curve([[x + 0.03, -R, 0.01 * (k - 1)], [x + 0.03 + 0.02 * k, -0.12, 0.016 * (k - 1)], [x + 0.015 + 0.03 * k, -0.25 - 0.04 * k, 0.01 * (k - 1)]], 8), 0.0045, 0x9c3a2c, CLOTH, 5)
}
function talon(b) {
  b.place(LONG / 2, 0, 0, [0, 0, -PI / 2], () => b.lathe(0, 0, 0, [[-0.14, R * 1.04], [-0.135, R * 1.26], [0.02, R * 1.2], [0.075, 0.012], [0.08, 0.002]], 0x5a5f66, METAL, 14))
}
// The wound, always there under a chip; and the chip, a shell with its notch.
function plaie(b, i, brute) {
  const x = lieu(i)
  b.place(x, 0, 0, [0, 0, -PI / 2], () => b.lathe(0, 0, 0, [[-0.042, R * 1.01], [-0.036, R * 1.035], [0.036, R * 1.035], [0.042, R * 1.01]], brute ? 0xcfa06a : 0xf0cf98, WOOD, 12))
}
function copeau(b, i, brute = false) {
  // Half a ring of wood on the side one looks at, with a V cut in it.
  const x = lieu(i), n = 9, poli = brute ? 0xd9ad78 : 0x3f2413
  const row = (dx, r) => array(n, (k) => { const a = -PI / 2 + (PI * k) / (n - 1); return V(x + dx, r * sin(a), -r * cos(a)) })
  const lim = brute ? 0.7 : 1
  const rows = [row(-0.045, R * 1.0), row(-0.042, R * 1.22), row(-0.014, R * 1.24), row(0, R * (1.24 - 0.5 * lim)), row(0.014, R * 1.24), row(0.042, R * 1.22), row(0.045, R * 1.0)]
  b.skin(rows, (k, j) => (j === 2 || j === 3 ? tint(poli, 0.9 + 0.2 * wave(k + i)) : tint(0x84532e, 0.84 + 0.22 * wave(i * 3 + k))), brute ? WOOD : 0, false, false)
  b.skin([...rows].reverse().map((r) => r.map((p) => V(p.x, p.y * 0.84, p.z * 0.84))), 0xe3b981, WOOD, false, false)
}
function lance(parent, celMat) {
  const g = new Group(), haut = new Group(), bas = new Group(), entier = new Group()
  let b = new Batch()
  bois(b, TETE, LONG / 2, 0)
  maille(b, celMat, entier)
  b = new Batch()
  bois(b, TETE, FENTE, 1)
  const h = maille(b, celMat, haut)
  h.visible = false
  b = new Batch()
  pique(b)
  for (let i = 0; i < N_ENT - 1; i++) plaie(b, i, false)
  maille(b, celMat, haut)
  b = new Batch()
  bois(b, FENTE, LONG / 2, -1)
  const c = maille(b, celMat, bas)
  c.visible = false
  b = new Batch()
  talon(b), plaie(b, N_ENT - 1, true), copeau(b, N_ENT - 1, true)
  maille(b, celMat, bas)
  // Twenty-three chips in one mesh; each keeps its place in the index.
  b = new Batch()
  const bornes = array(N_ENT - 1, (i) => { const a = b.idx.length; copeau(b, i); return [a, b.idx.length - a] })
  const tous = b.mesh(haut, celMat)
  g.add(entier, haut, bas)
  parent?.add(g)
  return { g, haut, bas, entier, briseH: h, briseB: c, tous, bornes }
}
// A plank nailed by somebody in a hurry. The carpenters' ones are straight.
function planche(parent, celMat, i, droite) {
  const b = new Batch(), long = droite ? 3.5 : 2.5 + 1.3 * wave(i * 7), w = droite ? 0.25 : 0.2 + 0.12 * wave(i * 3), n = 8, c = droite ? 0xb98d58 : [0xc79a62, 0x8a5a34, 0xd8c39a][i % 3]
  latte(b, array(n + 1, (k) => { const u = -1 + (2 * k) / n, s = droite ? 0 : 0.035 * sin(u * 2 + i), e = abs(u) === 1 ? 0.03 * (wave(i + u) - 0.5) : 0; return [[-w, 0.026], [w, 0.026], [w, -0.026], [-w, -0.026]].map(([y, z], q) => V((u * long) / 2 + e * (q % 2 ? 1 : -1), y / 2 + s, z + (droite ? 0 : 0.012 * sin(u * 3)))) }), (a, j) => tint(c, 0.84 + 0.2 * wave(j + i * 5) + (a === 1 ? 0.08 : 0)))
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
    const x = s * (long / 2 - 0.16 - 0.13 * k), y = (k ? -1 : 1) * w * 0.24 + (droite ? 0 : 0.035 * sin(((2 * x) / long) * 2 + i))
    // The baker bends one nail out of two, and leaves it.
    if (droite || (k + i) % 2) b.ball(x, y, -0.03, 0.017, 0.017, 0.008, 0x555a60, METAL, 7)
    else b.pipe(curve([[x, y, -0.02], [x, y + 0.004, -0.06], [x + 0.03 * s, y - 0.02, -0.078], [x + 0.07 * s, y - 0.035, -0.062]], 8), 0.0065, 0x777c82, METAL, 6)
  }
  // The baker's boards were shelves: rounds of flour are left on them.
  if (!droite) for (let k = 0; k < 3; k++) b.place(-long * 0.3 + long * 0.3 * k, 0.02 * sin(k * 3 + i), -0.0275, [-PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[0, w * 0.4, w * 0.36], [0.0015, w * 0.37, w * 0.33], [0.002, 0.001]], 0xf3ead6, CLOTH, 16))
  return maille(b, celMat, parent)
}
// The doorstep, one slab under everybody's feet, and the winch of the great sluice under it.
function dalle(parent, celMat) {
  const b = new Batch(), W = 8, D = 0.9
  b.box(0, -0.11, 0, W, 0.32, D, 0x8f877b, 0.035, STONE)
  for (let i = 0; i < 22; i++) { const x = (wave(i * 3) - 0.5) * W * 0.96, z = (wave(i * 7) - 0.5) * D * 0.8; b.box(x, 0.0495, z, 0.1 + 0.3 * wave(i), 0.006, 0.02 + 0.03 * wave(i * 5), tint(0x8f877b, 0.78 + 0.1 * wave(i * 9)), 0, STONE) }
  // Worn hollow in the middle by everyone who ever came home.
  for (let k = 0; k < 3; k++) b.place(0, 0.0505 + 0.0008 * k, 0, 0, () => b.lathe(0, 0, 0, [[0, 1.9 - 0.45 * k, 0.36 - 0.07 * k], [0.0012, 1.86 - 0.45 * k, 0.34 - 0.07 * k], [0.0014, 0.001]], tint(0xa89f90, 1 + 0.05 * k), STONE, 26))
  return maille(b, celMat, parent)
}

// ---- the gate --------------------------------------------------------------
const cloche = (u, c, w) => { const d = (u - c) / w; return abs(d) >= 1 ? 0 : (1 - d * d) ** 2 }
export function porte(t, { ouverte = true, lance: armee = false } = {}) {
  const { ctx } = t, vu = !!(ctx.game?.celMat && ctx.root), celMat = vu ? ctx.game.celMat : null, root = new Group()
  const monde = ctx.croquis?.monde ?? ctx.game?.scene, pris = vu ? trouve(monde) : null, sauf = pris ? pris.mesh.geometry.index.array.slice(pris.first) : null
  if (vu) ctx.root.add(root)
  if (pris) pris.mesh.geometry.index.array.fill(0, pris.first), (pris.mesh.geometry.index.needsUpdate = true), ctx.croquis?.refais?.()
  // The volumes of the open leaves, and those we put in the way instead.
  const leurs = (ctx.game?.sim?.solids ?? []).filter((o) => abs(abs(o.a ?? 0) - TOUR) < 0.01 && hypot(abs(o.x + (ctx.game.env?.origin?.x ?? 0)) - 7.83, o.z + (ctx.game.env?.origin?.z ?? 0) - 134.15) < 1), hauteurs = leurs.map((o) => o.h)
  for (const o of leurs) o.h = -1e3
  const battants = [-1, 1].map((s, k) => {
    const g = new Group(), corps = new Group(), geo = pris ? taille(pris.mesh, sauf, k) : null
    g.position.set(GOND.x * s, 0, GOND.z)
    g.rotation.order = 'XYZ'
    corps.position.x = (-s * LARGE) / 2
    g.add(corps)
    root.add(g)
    if (geo) corps.add(new Mesh(geo, pris.mesh.material))
    let pointes = null, bord = null
    if (vu) {
      bord = new Group()
      bord.position.x = -s * GOND.x
      g.add(bord)
      crochet(bord, celMat, s * CROCHETS.x)
      pointes = eclats(bord, celMat, -s)
      pointes.position.z = -0.02
      pointes.scale.z = 0.001
      pointes.visible = false
    }
    return { s, g, geo, repos: geo ? geo.attributes.position.array.slice() : null, pointes, bord, ouvert: ouverte ? 1 : 0, penche: 0, bombe: 0, baies: [0, 0, 0], coups: 0, tremble: 0, vu: null }
  })
  // How far the wood is from where it was built: `u` 0 hinge … 1 far edge.
  const ecart = (d, u, y) => {
    let z = -0.2 * d.bombe * u * u * (0.3 + 0.7 * exp(-(((y - 1.5) / 2.8) ** 2)))
    const w = clamp(y / HAUT) ** 1.15
    for (let k = 0; k < 3; k++) z -= 0.62 * d.baies[k] * cloche(u, (k + 0.5) / 3, 0.34) * w
    return z
  }
  function plie(d) {
    if (!d.geo) return
    const key = [d.bombe, ...d.baies].map((v) => v.toFixed(3)).join()
    if (key === d.vu) return
    d.vu = key
    const P = d.geo.attributes.position, A = P.array, B = d.repos
    for (let i = 0; i < A.length; i += 3) {
      const u = clamp(0.5 - (d.s * B[i]) / LARGE), peau = abs(abs(B[i + 2]) - 0.25) < 0.075 ? 0.014 * d.bombe * (wave(plancher(B[i] / 0.575) * 3.1) - 0.5) * u : 0
      A[i + 2] = B[i + 2] + ecart(d, u, B[i + 1]) + peau
    }
    P.needsUpdate = true
  }
  const pose = (d) => {
    const a = (PI / 2) * d.penche
    d.g.rotation.set(-a, -d.s * TOUR * d.ouvert + 0.012 * d.tremble, 0)
    // It turns on its lower edge, and ends up lying on its own thickness.
    d.g.position.y = EPAIS * sin(a)
    d.g.position.z = GOND.z - EPAIS * (1 - cos(a))
    if (d.bord) d.bord.position.z = ecart(d, 0.88, 1.9)
    if (d.pointes) d.pointes.visible = d.coups > 0, (d.pointes.scale.z = max(0.001, min(1.25, d.coups)))
    plie(d)
  }
  // Where the inner face of a leaf is: for hands, feet and lamps.
  const v = new Vector3()
  function peau(k, u, y, dehors = false) {
    const d = battants[k], a = (PI / 2) * d.penche, x = GOND.x * d.s - d.s * LARGE * u, z = (dehors ? EPAIS : -EPAIS) + ecart(d, u, y), c = cos(a), s = sin(a)
    return v.set(x, y * c + z * s + EPAIS * s, GOND.z - EPAIS * (1 - c) + z * c - y * s).clone()
  }

  const L = armee && vu ? lance(root, celMat) : null, vols = []
  let reste = N_ENT, brisee = false, posee = armee
  const place = (g, o) => { g.position.set(o.x ?? 0, o.y ?? CROCHETS.y, o.z ?? CROCHETS.z), g.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0, 'YXZ') }
  const recul = (y) => max(-0.4, min(ecart(battants[0], 0.9, y), ecart(battants[1], 0.9, y)))
  if (L) place(L.g, {})
  function lache(mesh, p, vit, tour, sol = 0.02) {
    const f = { mesh, p, vit, tour, sol, rot: [0, 0, 0], libre: true }
    vols.push(f)
    return f
  }

  const clous = [], fente = { x: 0, z: GOND.z - 0.62 }
  let descendu = 0, but = 0
  const seuil = vu ? dalle(root, celMat) : null
  seuil?.position.set(0, 0, 138.75)

  const murs = () => battants.flatMap((d) => (d.penche > 0.02 || d.ouvert > 0.5 ? [] : [{ x: (d.s * LARGE) / 2, z: GOND.z, w: LARGE / 2, d: 0.5, h: HAUT, a: 0 }]))
  let ote = null, cle = '', fins = []
  const oublie = () => { for (const m of fins) t.minces?.delete(m); fins = [] }
  const me = {
    battants, peau, seen: !!pris,
    get ouvert() { return battants[0].ouvert },
    set ouvert(k) { battants[0].ouvert = battants[1].ouvert = k },
    get bombe() { return battants[0].bombe },
    set bombe(k) { battants[0].bombe = battants[1].bombe = k },
    // The clear width between the two leaves, on the ground, in metres.
    get jour() { return max(0, 2 * (GOND.x - LARGE * cos(TOUR * battants[0].ouvert))) },
    coup(k = 0.2) { for (const d of battants) d.coups += k, (d.tremble = d.s) },
    get reste() { return reste },
    get brisee() { return brisee },
    // The next notch flies off. It says where it was; the low one never leaves.
    saute(h = Math.random) {
      if (reste <= 1) return null
      const i = N_ENT - 1 - (reste - 1), at = { x: lieu(i), y: CROCHETS.y, z: CROCHETS.z }
      reste--
      if (L) {
        const [a, n] = L.bornes[i], g = L.tous.geometry, m = new Mesh(new BufferGeometry(), celMat)
        for (const [name, attr] of Object.entries(g.attributes)) m.geometry.setAttribute(name, attr)
        m.geometry.setIndex(new BufferAttribute(g.index.array.slice(a, a + n), 1))
        g.index.array.fill(0, a, a + n)
        g.index.needsUpdate = true
        const pivot = new Group()
        m.position.set(-lieu(i), 0, 0)
        pivot.add(m)
        root.add(pivot)
        lache(pivot, { ...at }, { x: 1.2 * (h() - 0.5), y: 2 + 1.2 * h(), z: -1.6 - 1.6 * h() }, [9 * (h() - 0.5), 7 * (h() - 0.5), 14 * (h() - 0.5)], 0.03)
      }
      return at
    },
    // Set at once, when a phase starts in the middle of the war.
    entailles(n) { while (reste > max(1, n)) { me.saute(() => 0.5); const f = vols.pop(); f?.mesh.removeFromParent(), f?.mesh.children[0].geometry.dispose() } },
    // The spear follows a hand, or its hooks when `o` is null.
    lance(o) { posee = !o; if (L) place(L.g, o ?? {}), (L.g.visible = o?.vu ?? true) },
    casse(h = Math.random) {
      if (brisee) return
      brisee = true
      if (!L) return
      L.entier.visible = false
      L.briseH.visible = L.briseB.visible = true
      lache(L.haut, { x: 0, y: 0, z: 0 }, { x: -0.5, y: 1.4, z: 3.4 }, [0.6, 0.5 + h(), -1.1], 0.05 - CROCHETS.y)
      lache(L.bas, { x: 0, y: 0, z: 0 }, { x: 0.7, y: 1.1, z: -1.8 }, [-0.7, -0.6, 0.9], 0.05 - CROCHETS.y)
    },
    cloue(i, droite, sec = false) {
      const y = [0.62, 1.05, 1.5, 2.62, 3.05, 3.5, 3.92, 4.36, 0.34, 4.78][i % 10], c = { i, droite, y, tilt: droite ? 0.012 * (wave(i) - 0.5) : (i % 2 ? 1 : -1) * (0.08 + 0.13 * wave(i * 3)), k: sec ? 1 : 0, g: vu ? planche(root, celMat, i, droite) : null, tient: true }
      if (c.g) c.g.position.set(fente.x + (droite ? 0 : 0.5 * (wave(i * 5) - 0.5)), y, fente.z), c.g.rotation.set(0, 0, c.tilt, 'YXZ')
      clous.push(c)
      return c
    },
    clous,
    declouer(i, h = Math.random) {
      const c = clous.find((c) => c.i === i && c.tient)
      if (!c) return null
      c.tient = false
      if (c.g) lache(c.g, c.g.position.clone(), { x: 1.4 * (h() - 0.5), y: 1.6 + 1.4 * h(), z: -2.4 - 2 * h() }, [-3.4 * h(), 1.6 * (h() - 0.5), 3 * (h() - 0.5)], 0.05)
      return c
    },
    // Six centimetres, all at once.
    seuil(m = 0.06, sec = false) { but = m; if (sec) descendu = m },
    get descendu() { return descendu },
    // Its shadow and its floor once it is on the ground.
    sur(x, z) { const d = battants[0]; return d.penche > 0.98 && x < 0 && x > -GOND.x && z < GOND.z - 0.3 && z > GOND.z - HAUT - 0.4 ? 2 * EPAIS : null },
    update(dt) {
      for (const d of battants) d.tremble *= exp(-9 * dt), abs(d.tremble) > 0.01 && (d.tremble *= -1), pose(d)
      for (const c of clous) if (c.g && c.tient && c.k < 1) { c.k = min(1, c.k + 3.4 * dt); c.g.rotation.z = c.tilt + 0.3 * (1 - c.k) }
      // What is fixed to the wood gives with it.
      for (const c of clous) if (c.g && c.tient) c.g.position.z = fente.z + recul(c.y) - 0.5 * (1 - c.k) ** 2
      if (L && posee && !brisee) {
        // Hooked on the two leaves: it goes in with them, and slides in its hooks.
        const a = TOUR * min(battants[0].ouvert, battants[1].ouvert)
        L.g.position.z = GOND.z + (CROCHETS.z - GOND.z) * cos(a) - (GOND.x - CROCHETS.x) * sin(a) + recul(CROCHETS.y)
      }
      if (descendu < but) descendu = min(but, descendu + dt * 0.2)
      if (seuil) seuil.position.y = -descendu
      for (const f of vols) {
        if (!f.libre) continue
        f.vit.y -= 9.8 * dt
        for (const a of ['x', 'y', 'z']) f.p[a] += f.vit[a] * dt
        f.rot = f.rot.map((r, j) => r + f.tour[j] * dt)
        if (f.p.y < f.sol) {
          f.p.y = f.sol
          if (abs(f.vit.y) > 1.2) f.vit = { x: f.vit.x * 0.5, y: -0.28 * f.vit.y, z: f.vit.z * 0.5 }, (f.tour = f.tour.map((r) => r * 0.4))
          else f.libre = false, (f.rot = [Math.round(f.rot[0] / PI) * PI, f.rot[1], Math.round(f.rot[2] / PI) * PI])
        }
        f.mesh.position.set(f.p.x, f.p.y, f.p.z)
        f.mesh.rotation.set(...f.rot, 'YXZ')
      }
      const k = battants.map((d) => (d.penche > 0.02 || d.ouvert > 0.5 ? 0 : 1)).join('') + (me.sur(-4, 132) ? 'p' : '')
      if (k !== cle) cle = k, ote?.(), oublie(), (fins = murs()), fins.forEach((m) => t.minces?.add(m)), (ote = ctx.solids?.([...fins, ...(k.endsWith('p') ? [{ x: -GOND.x / 2, z: GOND.z - HAUT / 2, w: GOND.x / 2, d: HAUT / 2, h: 2 * EPAIS, a: 0 }] : [])]) ?? null)
    },
    clear() {
      ote?.()
      oublie()
      leurs.forEach((o, i) => (o.h = hauteurs[i]))
      if (pris) pris.mesh.geometry.index.array.set(sauf, pris.first), (pris.mesh.geometry.index.needsUpdate = true), ctx.croquis?.refais?.()
      root.removeFromParent()
      root.traverse((o) => o.geometry?.dispose())
    },
  }
  for (const d of battants) pose(d)
  ;(fins = murs()).forEach((m) => t.minces?.add(m))
  t.props?.add(me)
  return me
}
