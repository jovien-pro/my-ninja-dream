import { Group } from 'three'
import { Batch, CLOTH, GOLD, METAL, STONE, TAU, V, WOOD, array, cos, mix, sin, tint } from '../../../geo.js'

// The bellows of a glassmakers' city: a pear of leather as long as a cart, two
// planks, a copper mouth, and a beam that ten people pull down by its ropes.
// Pulled, it breathes in. Let go, the stones on its back make it breathe out.
// The mouth looks at -Z and the ropes hang behind.
const { PI, min, sqrt } = Math
const CHARN = -2.6, BAS = 0.9, PLIS = 18, wave = (i) => 0.5 + 0.5 * sin(i * 12.9898 + 4.1)
export const FERME = 0.07, GRAND = 0.44
const large = (d) => (d < 4.1 ? 0.3 + 1.4 * sin((PI / 2) * min(1, d / 3.7)) ** 1.2 : 1.7 * sqrt(Math.max(0, 1 - ((d - 4.1) / 1.4) ** 2)))
// Half of the outline goes away from the mouth, the other half comes back.
const CONTOUR = [...array(13, (i) => [-large((4.1 * i) / 12), (4.1 * i) / 12]), ...array(15, (i) => { const a = ((i + 1) / 16) * PI; return [-1.7 * cos(a), 4.1 + 1.4 * sin(a)] }), ...array(13, (i) => [large(4.1 - (4.1 * i) / 12), 4.1 - (4.1 * i) / 12])]
const N = CONTOUR.length
function rangs(angle, out) {
  let q = 0
  for (let j = 0; j <= PLIS; j++) {
    const u = j / PLIS, a = angle * u, creux = j % 2
    for (let i = 0; i < N; i++) {
      const [x, d] = CONTOUR[i], e = min(1, d / 0.9), f = creux ? 1 - 0.12 * e : 1.015, g = creux ? d - 0.3 * e * min(1, d / 5.5) : d
      out[q++].set(x * f, 0.02 + 0.13 * u + g * sin(a), g * cos(a))
    }
  }
}
// A pear cut out of five boards, with the gaps drawn and two iron straps.
function plateau(b, y, c, dessus) {
  const n = 26, rows = array(n, (j) => { const d = (5.495 * j) / (n - 1), w = Math.max(0.02, large(d)) + 0.06; return [V(-w, y + 0.045, d), V(w, y + 0.045, d), V(w, y - 0.045, d), V(-w, y - 0.045, d)] })
  b.skin(rows, (i, j) => tint(c, 0.94 + 0.09 * wave(j * 3 + i)), WOOD, false)
  for (const x of [-1.02, -0.36, 0.36, 1.02]) {
    let a = 0
    while (large(a) < Math.abs(x) + 0.04) a += 0.05
    const z = 4.1 + 1.4 * sqrt(Math.max(0, 1 - (x / 1.7) ** 2)) - 0.03
    b.box(x, y + dessus * 0.0465, (a + z) / 2, 0.016, 0.004, z - a, tint(c, 0.42), 0, WOOD)
  }
  for (const d of [1.5, 3.5]) {
    const w = large(d - 0.07) + 0.05
    b.box(0, y + dessus * 0.054, d, 2 * w, 0.018, 0.13, 0x4b5159, 0.004, METAL)
    for (let k = 0; k < 7; k++) b.ball(mix(-w + 0.1, w - 0.1, k / 6), y + dessus * 0.066, d, 0.022, 0.012, 0.022, 0x6a7078, METAL, 7)
  }
}
export function soufflet(parent, celMat, { teinte = 0xc98a3a } = {}) {
  const g = new Group(), haut = new Group(), levier = new Group(), vu = !!celMat, bois = 0x8a5e38
  const b = new Batch()
  // The cart: two long beams, three across, four wheels with nine spokes.
  for (const s of [-1, 1]) b.box(s * 0.86, 0.66, 0.25, 0.17, 0.17, 6.1, tint(bois, 0.72), 0.02, WOOD)
  for (const z of [-2.2, 0.3, 2.6]) b.box(0, 0.7, z, 2.3, 0.14, 0.16, tint(bois, 0.8), 0.016, WOOD)
  for (const s of [-1, 1]) for (const z of [-1.55, 2.05]) b.place(s * 1.42, 0.52, z, [0, 0, 0], () => {
    b.place(0, 0, 0, [0, PI / 2, 0], () => {
      b.ring(0, 0, 0, 0.47, 0.47, 0.055, tint(bois, 0.66), WOOD, 30, 8)
      b.ring(0, 0, 0, 0.51, 0.51, 0.017, 0x4b5159, METAL, 30, 5)
    })
    for (let k = 0; k < 9; k++) { const a = (k * TAU) / 9; b.pipe([V(0, 0.07 * sin(a), 0.07 * cos(a)), V(0, 0.45 * sin(a), 0.45 * cos(a))], [0.028, 0.022], tint(bois, 0.86 + 0.1 * wave(k)), WOOD, 7) }
    b.pipe([V(-0.13, 0, 0), V(0.13, 0, 0)], 0.09, tint(bois, 0.6), WOOD, 12)
    b.ball(s * 0.14, 0, 0, 0.05, 0.06, 0.06, GOLD ? 0xb0803c : 0, GOLD, 10)
  })
  for (const z of [-1.55, 2.05]) b.pipe([V(-1.4, 0.52, z), V(1.4, 0.52, z)], 0.045, 0x4b5159, METAL, 9)
  // The gallows of the beam, braced both ways, tied with rope.
  for (const s of [-1, 1]) {
    b.box(s * 2.02, 0.62, 1.36, 0.2, 0.16, 3.7, tint(bois, 0.7), 0.02, WOOD)
    b.box(s * 2.02, 2.12, 1.55, 0.17, 3.06, 0.17, tint(bois, 0.84), 0.018, WOOD)
    b.pipe([V(s * 2.02, 0.7, -0.2), V(s * 2.02, 2.7, 1.5)], 0.06, tint(bois, 0.74), WOOD, 8)
    b.pipe([V(s * 2.02, 0.7, 2.95), V(s * 2.02, 2.4, 1.62)], 0.06, tint(bois, 0.74), WOOD, 8)
    b.box(s * 1.45, 0.76, 1.55, 1.3, 0.14, 0.15, tint(bois, 0.7), 0.014, WOOD)
    for (let k = 0; k < 4; k++) b.box(s * 2.02, 2.62 + 0.035 * k, 1.55, 0.2, 0.026, 0.2, tint(0xd2bd8c, 0.86 + 0.1 * wave(k)), 0.008, CLOTH)
  }
  b.pipe([V(-2.2, 3.62, 1.55), V(2.2, 3.62, 1.55)], 0.085, 0x5d3a21, WOOD, 12)
  // The copper mouth, three rings and a lip, green where the fingers never go.
  b.place(0, BAS + 0.12, CHARN + 0.1, [-PI / 2, 0, 0], () => {
    b.lathe(0, 0, 0, [[-0.2, 0.3], [0, 0.34], [0.12, 0.3], [0.3, 0.2], [0.75, 0.145], [1.05, 0.13], [1.12, 0.18], [1.17, 0.2], [1.175, 0.15], [1.0, 0.09]], (i, j) => tint(j < 4 ? 0xa86a3a : 0xb97a44, 0.9 + 0.12 * wave(i + j * 5)), GOLD, 22)
    for (const y of [0.28, 0.5, 0.72]) b.lathe(0, y, 0, [[-0.03, 0.15 + 0.06 * (0.75 - y)], [-0.02, 0.21 - 0.06 * (y - 0.28)], [0.02, 0.205 - 0.06 * (y - 0.28)], [0.03, 0.15 + 0.06 * (0.75 - y)]], tint(0x6f8a72, 1), GOLD, 22)
  })
  b.place(0, BAS - 0.05, CHARN, 0, () => plateau(b, 0, tint(bois, 0.9), -1))
  b.pipe([V(-0.42, BAS + 0.02, CHARN + 0.02), V(0.42, BAS + 0.02, CHARN + 0.02)], 0.05, 0x4b5159, METAL, 10)
  if (vu) b.mesh(g, celMat)

  // The upper plank, what weighs on it, and the banner somebody nailed on.
  const c = new Batch()
  plateau(c, 0.2, bois, 1)
  for (let k = 0; k < 5; k++) { const x = [-0.75, 0.05, 0.8, -0.35, 0.45][k], z = [3.6, 4.2, 3.5, 2.7, 2.9][k], r = 0.24 + 0.08 * wave(k * 5); c.ball(x, 0.25 + r * 0.6, z, r * 1.25, r * 0.72, r, tint(0x8b857a, 0.85 + 0.25 * wave(k)), STONE, 12, (p, a) => (p.y += 0.02 * sin(a * 5 + k))) }
  for (const x of [-0.7, 0.72]) c.pipe(array(15, (i) => { const u = i / 14; return V(x + 0.05 * sin(u * 9), 0.27 + 0.36 * sin(PI * u), 2.3 + 2.6 * u) }), 0.022, 0xd2bd8c, CLOTH, 6)
  c.ring(0, 0.34, 2.1, 0.09, 0.09, 0.024, 0x4b5159, METAL, 16, 6)
  const pan = array(5, (j) => array(13, (i) => { const u = i / 12, x = mix(-1.25, 1.25, u), z = 4.1 + 1.4 * sqrt(Math.max(0, 1 - (x / 1.77) ** 2)) + 0.05; return V(x, 0.2 - 0.17 * j - 0.03 * j * wave(i * 3) * (j > 3), z + 0.02 * sin(i * 1.7 + j)) }))
  c.skin(pan, (i, j) => (j === 3 ? tint(teinte, 0.62) : tint(teinte, 0.94 + 0.1 * wave(i))), CLOTH, true, false)
  if (vu) c.mesh(haut, celMat)
  haut.position.set(0, BAS, CHARN)
  g.add(haut)

  // The beam and its ten ropes. Turned so that its long arm goes behind.
  const l = new Batch()
  l.pipe(array(9, (i) => V(0.012 * sin(i * 2), 0.03 * sin((PI * i) / 8), mix(-2.15, 4.9, i / 8))), array(9, (i) => mix(0.1, 0.075, i / 8)), tint(bois, 0.78), WOOD, 10)
  for (const z of [3.1, 3.85, 4.6]) l.pipe([V(-0.95, 0.02, z), V(0.95, 0.02, z)], 0.042, tint(bois, 0.95), WOOD, 8)
  for (const z of [-2.0, 0, 3.0]) l.lathe(0, 0.03 * sin((PI * (z + 2.15)) / 7.05), z, [[-0.05, 0.104], [-0.045, 0.118], [0.045, 0.118], [0.05, 0.104]], 0x4b5159, METAL, 14)
  if (vu) l.mesh(levier, celMat)
  levier.position.set(0, 3.7, 1.55)
  g.add(levier)
  const poignees = []
  for (const [k, z] of [3.1, 3.85, 4.6].entries()) for (const x of k === 1 ? [-0.9, -0.3, 0.3, 0.9] : [-0.85, 0, 0.85]) poignees.push({ x, z: 1.55 + z, z0: z })
  // What hangs: its length never changes, only the height it hangs from.
  const fils = poignees.map((p) => {
    const q = new Batch(), h = new Group()
    q.pipe(array(6, (i) => V(0.012 * sin(i * 2.1 + p.x * 9), -0.346 * i, 0)), 0.013, 0xd2bd8c, CLOTH, 6)
    q.pipe([V(-0.13, -1.75, 0), V(0.13, -1.75, 0)], 0.021, 0x5d3a21, WOOD, 8)
    if (vu) q.mesh(h, celMat)
    g.add(h)
    return h
  })
  const q = new Batch(), h = new Group()
  q.pipe([V(0, 0, 0), V(0, 1, 0)], 0.02, 0x4b5159, METAL, 7)
  if (vu) q.mesh(h, celMat)
  g.add(h)

  // The leather, folded again at every breath.
  const peau = new Batch(), pts = array((PLIS + 1) * N, () => V()), lignes = array(PLIS + 1, (j) => pts.slice(j * N, (j + 1) * N))
  rangs(0.3, pts)
  peau.skin(lignes, (i, j) => tint(j % 2 ? 0x4e2f1d : i % 9 === 4 && j % 4 === 2 ? teinte : 0x8a5531, 0.9 + 0.14 * wave(i * 3 + j)), CLOTH, true, false)
  const cuir = vu ? peau.mesh(g, celMat) : null
  if (cuir) cuir.position.set(0, BAS, CHARN), (cuir.frustumCulled = false)
  const A = V(), B = V()
  let k = -1, bas = 0
  const me = {
    g, poignees,
    // Where the wind leaves, and the short end of the beam, in the metres of the machine.
    bec: { x: 0, y: BAS + 0.12, z: CHARN - 1.05 }, bout: { x: 0, y: 4, z: -0.4 },
    // 1: somebody fell on the short end. The other end goes up with whoever holds it.
    get bascule() { return bas },
    set bascule(v) {
      if (Math.abs(v - bas) < 0.002) return
      bas = v
      regle(k)
    },
    get ouvert() { return k },
    set ouvert(v) {
      if (Math.abs(v - k) < 0.002) return
      regle(v)
    },
    clear() { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) },
  }
  function regle(v) {
      const plis = Math.abs(v - k) >= 0.002
      k = v
      const a = mix(FERME, GRAND, k)
      haut.rotation.x = -a
      // The chain keeps the beam and the plank together.
      const y = BAS + 0.34 * cos(a) + 2.1 * sin(a), z = CHARN + 2.1 * cos(a) - 0.34 * sin(a), bras = 2.0, corde = 2.19
      const phi = Math.asin(Math.max(-0.6, min(0.6, (y + corde - 3.7) / bras))) - 0.42 * bas
      levier.rotation.x = phi
      const e = V(0, 3.7 + bras * sin(phi), 1.55 - bras * cos(phi))
      Object.assign(me.bout, { y: e.y + 0.1, z: e.z })
      h.position.set(0, y, z)
      h.scale.y = Math.hypot(e.y - y, e.z - z)
      h.rotation.x = Math.atan2(e.z - z, e.y - y)
      poignees.forEach((p, i) => { p.haut = 3.7 - p.z0 * sin(phi); p.z = 1.55 + p.z0 * cos(phi); p.y = p.haut - 1.75; fils[i].position.set(p.x, p.haut, p.z) })
      if (!cuir || !plis) return
      rangs(a, pts)
      const at = cuir.geometry.attributes, P = at.position.array, M = at.normal.array
      for (let j = 0, c = 0; j <= PLIS; j++) for (let i = 0; i < N; i++, c += 3) {
        const p = lignes[j][i]
        A.subVectors(lignes[j][min(i + 1, N - 1)], lignes[j][Math.max(i - 1, 0)]).cross(B.subVectors(lignes[min(j + 1, PLIS)][i], lignes[Math.max(0, j - 1)][i])).normalize()
        P[c] = p.x, P[c + 1] = p.y, P[c + 2] = p.z
        M[c] = A.x, M[c + 1] = A.y, M[c + 2] = A.z
      }
      at.position.needsUpdate = at.normal.needsUpdate = true
  }
  me.ouvert = 0.5
  parent?.add(g)
  return me
}
