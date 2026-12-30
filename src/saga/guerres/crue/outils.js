import { Group, Matrix4, Quaternion, Vector3 } from 'three'
import { Batch, CLOTH, METAL, TAU, V, WOOD, array, clamp, cos, mix, sin, tint } from '../../../geo.js'
import { OS, corps } from '../armee/corps.js'
import { pose } from './objets.js'

// What a war brings to a tree when nobody thought of bringing an axe. Only one of
// these tools was made for it. Each is drawn in the hand that holds it: the
// handle goes up along Y, the edge looks towards −Z.
const { PI, max, abs } = Math
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const FRENE = 0xa98455, CHENE = 0x7b5030, HETRE = 0xc79a63, FER = 0x4b5159, ACIER = 0xa9b4bd, LAITON = 0xb58b45
function finish(b, celMat, parent) {
  const g = new Group()
  b.mesh(g, celMat)
  parent?.add(g)
  g.jette = () => { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) }
  return g
}
// Turned wood that has been in the same hands for years: darker where they go.
const manche = (b, y0, y1, rx, rz, c, { courbe = 0, n = 12, gras = [0, 0.14] } = {}) => b.lathe(0, 0, 0, array(n + 1, (i) => {
  const k = i / n, y = mix(y0, y1, k), bout = 1 + 0.22 * max(0, 1 - k * 9)
  return [y, rx * bout, rz * bout, 0, courbe * sin(k * PI * 1.5 + 0.3)]
}), (i, j) => { const y = mix(y0, y1, j / n), k = 1 - 0.3 * clamp(1 - abs(y - gras[0]) / gras[1]); return tint(c, k * (0.88 + 0.2 * wave(i * 3 + Math.floor(j / 3)))) }, WOOD, 10)
// A flat piece of steel whose section changes along Y: [y, back z, edge z, half thickness].
function plat(b, rows, c, { fil = 0.0004, m = METAL } = {}) {
  b.skin(rows.map(([y, dos, tr, e]) => {
    const w = mix(dos, tr, 0.68)
    return [V(-e, y, dos), V(-e, y, w), V(-fil, y, tr), V(fil, y, tr), V(e, y, w), V(e, y, dos)].reverse()
  }), (i, j) => tint(c, (i === 1 || i === 2 || i === 3 ? 1.28 : 0.86) * (0.94 + 0.1 * wave(j * 1.7))), m, false)
  for (const [k, s] of [[0, 1], [rows.length - 1, -1]]) {
    const [y, dos, tr, e] = rows[k], q = [V(-e, y, dos), V(-fil, y, tr), V(fil, y, tr), V(e, y, dos)]
    s > 0 ? b.face(q[0], q[1], q[2], q[3], c, m) : b.face(q[3], q[2], q[1], q[0], c, m)
  }
}

export function hache(parent, celMat) {
  const b = new Batch()
  manche(b, -0.24, 0.63, 0.0135, 0.0205, FRENE, { courbe: 0.012, n: 16, gras: [-0.1, 0.12] })
  // The head, forged in one piece: a square poll behind, a beard in front.
  const Y = 0.565, s = [[0.062, 0.034, 0.034, 0.019], [0.052, 0.038, 0.038, 0.021], [0.02, 0.04, 0.04, 0.0225], [-0.026, 0.037, 0.039, 0.021], [-0.07, 0.043, 0.056, 0.0125], [-0.115, 0.055, 0.082, 0.0066], [-0.142, 0.063, 0.101, 0.0034], [-0.157, 0.064, 0.106, 0.0004]]
  b.skin(s.map(([z, up, down, e]) => [V(-e, Y - down, z), V(-e, Y + up, z), V(e, Y + up, z), V(e, Y - down, z)]), (i, j) => (j > 4 ? tint(ACIER, 1.16) : tint(FER, 0.92 + 0.3 * wave(j * 3 + i))), METAL, false)
  { const [z, up, down, e] = s[0]; b.face(V(-e, Y - down, z), V(e, Y - down, z), V(e, Y + up, z), V(-e, Y + up, z), tint(FER, 1.25), METAL) }
  b.box(0, 0.632, 0, 0.009, 0.012, 0.034, tint(CHENE, 1.25), 0.003, WOOD)
  // A strip of red cloth under the head: his wife ties it so that he looks up.
  for (let k = 0; k < 4; k++) b.pipe(array(11, (i) => { const a = (i * TAU) / 10; return V(0.0175 * sin(a), 0.468 + 0.0085 * k + 0.003 * sin(a), 0.026 * cos(a)) }), 0.0052, tint(0x9c4a2e, 0.86 + 0.08 * k), CLOTH, 5)
  return finish(b, celMat, parent)
}
export function beche(parent, celMat) {
  const b = new Batch()
  manche(b, -0.46, 0.5, 0.0165, 0.0165, FRENE, { n: 14, gras: [0, 0.2] })
  b.place(0, -0.47, 0, [0, 0, PI / 2], () => b.lathe(0, 0, 0, [[-0.066, 0.011], [-0.058, 0.0165], [0, 0.0145], [0.058, 0.0165], [0.066, 0.011]], (i, j) => tint(CHENE, 0.9 + 0.1 * j), WOOD, 10))
  // The socket, then a blade a little hollow, with a lip for the foot.
  b.lathe(0, 0, 0, [[0.42, 0.0205], [0.43, 0.023], [0.53, 0.026, 0.024], [0.56, 0.03, 0.012]], (i, j) => tint(FER, 0.9 + 0.12 * j), METAL, 12)
  for (const q of [-1, 1]) b.ball(0, 0.455, q * 0.0225, 0.005, 0.005, 0.003, tint(FER, 1.6), METAL, 8)
  const L = (y) => mix(0.094, 0.08, clamp((y - 0.56) / 0.27)) * (y > 0.8 ? Math.sqrt(max(0.02, 1 - ((y - 0.8) / 0.062) ** 2)) : 1), rows = array(12, (j) => mix(0.555, 0.858, j / 11))
  for (const f of [1, -1]) {
    const g = rows.map((y) => array(9, (i) => { const u = (i / 4 - 1) * L(y); return V(u, y, -0.02 + 3.2 * u * u + f * 0.0016 - 0.05 * (y - 0.56)) }))
    b.skin(f > 0 ? g : g.map((r) => [...r].reverse()), (i, j) => tint(j > 9 ? ACIER : FER, (j > 9 ? 1.1 : 1.05) + 0.25 * wave(i * 2 + j * 5) + (f > 0 && j > 5 ? 0.1 : 0)), METAL, true, false)
  }
  for (const q of [-1, 1]) b.box(q * 0.058, 0.556, -0.002, 0.07, 0.008, 0.02, tint(FER, 1.2), 0.002, METAL)
  // Dry earth that was already there this morning.
  for (let k = 0; k < 7; k++) b.ball(-0.05 + 0.1 * wave(k * 3), 0.68 + 0.14 * wave(k * 5), -0.012 + 0.012 * wave(k), 0.012 + 0.01 * wave(k * 7), 0.012, 0.004, 0x6d5439, CLOTH, 7)
  return finish(b, celMat, parent)
}
// A pair of pruning shears, open: two crossed hooks, two red handles, a spring.
export function secateur(parent, celMat) {
  const b = new Batch(), axe = 0.075
  for (const q of [-1, 1]) {
    const bras = array(9, (i) => { const k = i / 8; return V(q * 0.0035, mix(-0.15, axe, k), q * (0.052 * (1 - k) ** 0.8 + 0.012 * sin(k * PI))) })
    b.pipe(bras, array(9, (i) => 0.0088 - 0.0014 * abs(i - 3) * 0.6), (i, j) => (j < 6 ? tint(0xa2382c, 0.9 + 0.14 * wave(i + j)) : tint(FER, 1.2)), METAL, 8)
    // One blade cuts, the other holds the branch.
    const n = 9, lame = array(n + 1, (i) => { const k = i / n, a = q * (0.55 - 0.95 * k), w = (q > 0 ? 0.017 : 0.011) * (1 - k ** 2.6) + 0.0012; return [axe + 0.115 * k, -q * 0.03 * sin(k * 2.1) - 0.004 * q * a, w] })
    b.skin(lame.map(([y, z, w]) => [V(q * 0.0012, y, z - w), V(q * 0.0046, y, z - w * 0.2), V(q * 0.0046, y, z + w), V(q * 0.0012, y, z + w)]), (i) => tint(ACIER, i === 0 ? 1.3 : 0.98), METAL, false)
  }
  b.place(0, axe, 0, [0, 0, PI / 2], () => b.lathe(0, 0, 0, [[-0.011, 0.007], [-0.009, 0.0105], [0.009, 0.0105], [0.011, 0.007]], LAITON, METAL, 12))
  b.pipe(array(26, (i) => { const a = i * 0.95; return V(0.0055 * sin(a), 0.02 + 0.0055 * cos(a), -0.024 + 0.0019 * i) }), 0.0014, tint(ACIER, 1.1), METAL, 4)
  return finish(b, celMat, parent)
}
// The one that was left in the kitchen: thirty centimetres of teeth, very clean.
export function couteauPain(parent, celMat) {
  const b = new Batch(), n = 24
  b.lathe(0, 0, 0, [[-0.085, 0.009, 0.013], [-0.078, 0.0125, 0.0185], [-0.03, 0.0115, 0.0165], [0.02, 0.0125, 0.0175], [0.05, 0.0105, 0.0155], [0.056, 0.008, 0.014]], (i, j) => tint(HETRE, 0.88 + 0.16 * wave(i * 2 + j)), WOOD, 14)
  for (const y of [-0.05, 0.01]) for (const q of [-1, 1]) b.ball(q * 0.0118, y, 0, 0.0016, 0.0045, 0.0045, LAITON, METAL, 8)
  b.box(0, 0.06, -0.001, 0.0125, 0.012, 0.03, LAITON, 0.002, METAL)
  plat(b, array(n * 2 + 1, (i) => { const k = i / (n * 2), y = 0.064 + 0.31 * k, bout = k > 0.93 ? (k - 0.93) / 0.07 : 0; return [y, 0.0125 - 0.006 * bout, -0.0155 - (i % 2 ? 0.0042 : 0) + 0.012 * bout, 0.0014] }), 0xc6cfd3)
  return finish(b, celMat, parent)
}
// The second evening, people have had time to think about it.
export function rateau(parent, celMat) {
  const b = new Batch()
  manche(b, -0.72, 0.74, 0.0145, 0.0145, HETRE, { n: 18, gras: [0, 0.24] })
  // Two arms open like a fork and hold the bar; thirteen pegs, one of them gone.
  for (const q of [-1, 1]) b.pipe(array(8, (i) => { const k = i / 7; return V(q * 0.17 * k ** 1.4, 0.56 + 0.18 * k, 0.012 - 0.008 * k) }), 0.0068, tint(HETRE, 0.9), WOOD, 7)
  b.box(0, 0.746, 0, 0.52, 0.03, 0.036, tint(HETRE, 0.96), 0.007, WOOD)
  for (let i = 0; i < 13; i++) if (i !== 8) b.lathe(-0.24 + 0.04 * i, 0.746, 0, [[-0.004, 0.006], [0.004, 0.0062]], HETRE, WOOD, 6), b.pipe([V(-0.24 + 0.04 * i, 0.746, 0.022), V(-0.24 + 0.04 * i + 0.002 * (wave(i) - 0.5), 0.742, -0.05), V(-0.24 + 0.04 * i + 0.006 * (wave(i) - 0.5), 0.734, -0.112)], [0.0062, 0.006, 0.0028], tint(HETRE, 0.84 + 0.24 * wave(i * 3)), WOOD, 7)
  return finish(b, celMat, parent)
}
export function cuillere(parent, celMat) {
  const b = new Batch(), bois = (i, j) => tint(HETRE, 0.84 + 0.2 * wave(i * 1.3 + j * 0.7))
  b.lathe(0, 0, 0, [[-0.13, 0.006], [-0.122, 0.0105, 0.009], [0, 0.0085, 0.0075], [0.13, 0.0095, 0.008], [0.155, 0.015, 0.01]], bois, WOOD, 10)
  // The bowl: an outside, an inside, and the brown line of forty years of soup.
  const creux = (d, r) => array(7, (j) => { const a = (j / 6) * (PI / 2); return array(16, (i) => { const q = (i / 16) * TAU; return V(r * sin(a) * sin(q) * 0.036, 0.196 + r * sin(a) * cos(q) * 0.05, 0.004 + d * (1 - cos(a)) * 0.02 - 0.02 * d) }) })
  b.skin(creux(-1, 1).map((r) => [...r].reverse()), bois, WOOD)
  b.skin(creux(-0.72, 0.9), (i, j) => tint(j > 3 ? 0x8a5f38 : HETRE, 0.9 + 0.1 * wave(i)), WOOD)
  b.pipe(array(17, (i) => { const q = (i / 16) * TAU; return V(0.0345 * sin(q), 0.196 + 0.048 * cos(q), 0.004) }), 0.0027, tint(HETRE, 1.08), WOOD, 5)
  return finish(b, celMat, parent)
}

// Puts a tool of this file in the right hand of somebody of the crowd, for as
// long as he stands. On his way down he drops it: it lies in the leaves beside
// him, and he finds it again when he gets up.
const M = new Matrix4(), P = new Vector3(), Q = new Quaternion(), S = new Vector3(), I = OS.indexOf('outil')
export function enMain(t, f, make) {
  const g = pose(t, make, { x: 0, y: -50, z: 0 }), o = { g, make, sol: null }
  const p = {
    update() {
      if (!t.vu) return
      g.visible = f.shown !== false
      if (f.etat === 'terre') {
        if (!o.sol) { const a = f.yaw + 0.9, x = f.p.x + 0.75 * cos(a), z = f.p.z - 0.75 * sin(a); o.sol = { x, y: t.sol(x, z) + 0.022, z, yaw: a + 0.6 } }
        g.position.set(o.sol.x, o.sol.y, o.sol.z), g.rotation.set(PI / 2, o.sol.yaw, 0, 'YXZ'), g.scale.setScalar(1)
        return
      }
      o.sol = null
      t.army.bone(f, I, M).multiply(corps(f.body).rest[I]).decompose(P, Q, S)
      g.position.copy(P), g.quaternion.copy(Q), g.scale.copy(S)
    },
    clear() {},
  }
  t.props.add(p)
  o.ote = () => { t.props.delete(p), g.retire() }
  o.change = (m) => (o.ote(), enMain(t, f, m))
  return o
}

// Something long held by both hands of a named person: `axe` is the way from the
// left hand to the right one in the model, `prise` where the left hand is on it.
export function deuxMains(t, D, g, { axe = [0, 0, -1], prise = 1 } = {}) {
  if (!g?.isObject3D) return { clear() {}, update() {}, lache() {} }
  const a = new Vector3(), b = new Vector3(), de = new Vector3(...axe), p = {
    update() {
      D.os('g', a, [0, -0.09, 0]), D.os('d', b, [0, -0.09, 0])
      b.sub(a).normalize()
      g.position.copy(a).addScaledVector(b, prise)
      g.quaternion.setFromUnitVectors(de, b)
    },
    clear() {},
    lache: () => t.props.delete(p),
  }
  t.props.add(p)
  return p
}
