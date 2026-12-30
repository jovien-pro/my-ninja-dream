import { Group } from 'three'
import { Batch, CLOTH, METAL, TAU, V, WOOD, array, cos, mix, sin, tint } from '../../../geo.js'

// What a river takes when it goes through a village, apart from its doors. All of
// it is drawn as it floats: y = 0 is the water when nobody is standing on it.
const { PI, max, abs, sqrt, floor } = Math
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const CHENE = 0x8a5c36, FER = 0x4d5055, PAILLE = 0xd8b465, CHAUME = 0xb08e54
function finish(b, celMat, parent) {
  const g = new Group()
  b.mesh(g, celMat)
  parent?.add(g)
  g.jette = () => { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) }
  return g
}

// A pickle barrel lying on its side: eighteen staves, four hoops, a bung, and
// somebody's name for the cellar. 1.15 m long, half under.
export function tonneau(parent, celMat, { seed = 1 } = {}) {
  const b = new Batch(), L = 0.575, R = 0.35, r = (k) => R * (1 + 0.17 * cos(k * PI * 0.5)), N = 18
  b.place(0, 0.09, 0, [PI / 2, 0, 0], () => {
    // Each stave is a plank: a flat back, and a dark line on both sides.
    for (let i = 0; i < N; i++) {
      const a0 = (i * TAU) / N, da = TAU / N, c = tint(CHENE, 0.8 + 0.34 * wave(i * 3.1 + seed)), rows = array(9, (j) => {
        const k = j / 4 - 1, q = r(k), y = k * L
        return [-0.5, -0.42, 0, 0.42, 0.5].map((u) => { const a = a0 + u * da, e = abs(u) > 0.45 ? q - 0.007 : q; return V(e * sin(a), y, e * cos(a)) })
      })
      b.skin(rows, (u, j) => tint(c, (u === 0 || u === 3 ? 0.62 : 1) * (0.93 + 0.12 * wave(j * 5 + i * 7))), WOOD, true, false)
    }
    for (const [y, l] of [[-0.49, 0.045], [-0.2, 0.04], [0.2, 0.04], [0.49, 0.045]]) {
      const q = r(y / L) + 0.004, q1 = r((y - l) / L) + 0.004, q2 = r((y + l) / L) + 0.004
      b.skin([[y - l, q1 - 0.006], [y - l, q1 + 0.004], [y, q + 0.005], [y + l, q2 + 0.004], [y + l, q2 - 0.006]].map(([h, e]) => array(37, (i) => V(e * sin((i * TAU) / 36), h, e * cos((i * TAU) / 36)))), (i, j) => tint(FER, 0.92 + 0.24 * wave(floor(i / 3) + j)), METAL, false, false)
      b.ball(0.12 * (q + 0.008), y, sqrt(1 - 0.0144) * (q + 0.008), 0.014, 0.014, 0.008, tint(FER, 1.5), METAL, 8)
    }
    // The two heads sit a little inside the rim.
    for (const s of [-1, 1]) {
      const y = s * (L - 0.055), q = r(0.9) - 0.012, l = (2 * q) / 6
      for (let i = 0; i < 6; i++) {
        const c = tint(CHENE, 0.72 + 0.3 * wave(i * 2.3 + s + seed)), z = (x) => sqrt(max(0, q * q - x * x)), bande = (x0, x1, h, c) => { const k = [V(x0, h, -z(x0)), V(x1, h, -z(x1)), V(x1, h, z(x1)), V(x0, h, z(x0))]; s > 0 ? b.face(k[3], k[2], k[1], k[0], c, WOOD) : b.face(k[0], k[1], k[2], k[3], c, WOOD) }
        // Four strips a plank, the last one is the shadow between two of them.
        for (let j = 0; j < 4; j++) { const x = -q + l * i; bande(x + l * [0, 0.31, 0.62, 0.93][j], x + l * [0.31, 0.62, 0.93, 1][j], y, j === 3 ? tint(c, 0.4) : tint(c, 0.95 + 0.08 * wave(i * 3 + j))) }
      }
      b.skin([[L - 0.075, r(0.9) - 0.024], [L, r(1) - 0.02], [L + 0.001, r(1) + 0.001]].map(([h, e]) => array(37, (i) => V(e * sin((i * TAU) / 36), s * h, e * cos((i * TAU) / 36)))).map((q) => (s > 0 ? [...q].reverse() : q)), (i, j) => tint(CHENE, 0.6 + 0.25 * j), WOOD, true, false)
    }
  })
  // The bung, on top, with its rag.
  b.lathe(0, 0.09 + R * 1.17, 0.02, [[-0.02, 0.034], [0.03, 0.03], [0.036, 0.02], [0.036, 0]], tint(CHENE, 1.25), WOOD, 12)
  b.lathe(0, 0.09 + R * 1.17, 0.02, [[-0.004, 0.05], [0.008, 0.044], [0.01, 0.034]], 0xcfc3a4, CLOTH, 12)
  return finish(b, celMat, parent)
}

// Half the roof of a wash-house: two slopes of thatch on bamboo, and the ridge
// tied with straw rope. 2.6 m by 2. One stands on it as on a small hill.
export function toit(parent, celMat, { seed = 1 } = {}) {
  const b = new Batch(), L = 2.6, W = 1.02, H = 0.44, E = 0.13
  const pente = (u) => H * max(0, 1 - u) ** 1.12 + 0.02 - 0.3 * max(0, u - 1)
  for (const s of [-1, 1]) {
    // Four courses of thatch, each one over the edge of the one below.
    for (let c = 0; c < 4; c++) {
      const u0 = max(0, c / 4 - 0.03), u1 = (c + 1) / 4 + 0.05, n = 26
      const rows = array(6, (j) => {
        const k = j / 5, u = mix(u0, u1, k), e = E * (0.35 + 0.65 * k) * (j === 5 ? 0.35 : 1)
        return array(n + 1, (i) => {
          const z = mix(-L / 2, L / 2, i / n), f = wave(i * 3.7 + c * 11 + seed + s), bord = j > 3 ? 0.045 * (f - 0.4) : 0
          return V(s * (u * W + bord), pente(u) + e * 0.62 + 0.014 * wave(i * 9 + j * 3 + c), z + (i === 0 || i === n ? 0.03 * (f - 0.5) : 0))
        })
      })
      const col = (i, j) => tint(CHAUME, (0.66 + 0.1 * c + 0.09 * j) * (0.82 + 0.34 * wave(i * 5.1 + c * 3 + floor(j / 2) + seed)))
      b.skin(s > 0 ? rows : rows.map((q) => [...q].reverse()), col, CLOTH, true, false)
    }
    // The cut edge at the bottom and at both ends.
    b.skin([array(14, (i) => V(s * (W * 1.03), 0.06, mix(-L / 2, L / 2, i / 13))), array(14, (i) => V(s * (W * 1.05), -0.05 - 0.03 * wave(i + seed), mix(-L / 2, L / 2, i / 13)))].map((q) => (s > 0 ? q : [...q].reverse())), (i) => tint(CHAUME, 0.5 + 0.2 * wave(i * 3)), CLOTH, true, false)
    for (const z of [-L / 2, L / 2]) {
      const q = array(7, (i) => { const u = i / 6; return V(s * u * W, pente(u) + E * 0.5, z) }), w = array(7, (i) => { const u = i / 6; return V(s * u * W, pente(u) - 0.05, z) })
      b.skin((s > 0) === (z > 0) ? [w, q] : [q, w], (i) => tint(CHAUME, 0.48 + 0.16 * wave(i * 4)), CLOTH, true, false)
    }
    // Rafters that stick out: that is where the hands go.
    for (const z of [-1.05, -0.35, 0.35, 1.05]) b.pipe(array(5, (i) => { const u = i / 4 * 1.16; return V(s * u * W, pente(u) - 0.045, z) }), 0.026, (i, j) => tint(0x9c9550, 0.86 + 0.16 * (j % 2)), WOOD, 8)
    b.pipe([V(s * W * 0.62, pente(0.62) - 0.09, -L / 2 - 0.12), V(s * W * 0.62, pente(0.62) - 0.09, L / 2 + 0.1)], 0.03, 0x8f8748, WOOD, 8)
  }
  // The ridge: a long bundle, and seven ties.
  b.pipe(array(15, (i) => V(0.012 * sin(i * 2.1), H + 0.13 + 0.01 * wave(i), mix(-L / 2 - 0.05, L / 2 + 0.05, i / 14))), array(15, (i) => 0.085 - 0.012 * wave(i * 3)), (i, j) => tint(CHAUME, 0.72 + 0.26 * wave(i * 3 + j)), CLOTH, 10)
  for (let k = 0; k < 7; k++) { const z = mix(-1.15, 1.15, k / 6); for (const q of [-0.018, 0.018]) b.pipe(array(13, (i) => { const a = (i * TAU) / 12; return V(0.094 * sin(a), H + 0.135 + 0.094 * cos(a), z + q) }), 0.0095, 0x6f5431, CLOTH, 5) }
  return finish(b, celMat, parent)
}

// A straw hat that has lost its head. Woven in rings, a chin cord that trails.
export function chapeau(parent, celMat, { seed = 1, ruban = 0x7a3226 } = {}) {
  const b = new Batch(), n = 11, forme = array(n, (i) => { const k = i / (n - 1), r = 0.012 + 0.232 * k; return [0.135 * (1 - k) ** 1.25 + 0.006 * (i % 2), r] })
  b.lathe(0, 0, 0, [...forme].reverse().map(([y, r]) => [y, r]), (i, j) => tint(PAILLE, (j % 2 ? 0.84 : 1.04) * (0.88 + 0.22 * wave(i * 5 + j * 3 + seed))), CLOTH, 30)
  b.lathe(0, 0, 0, forme.map(([y, r]) => [y - 0.012, r]), tint(PAILLE, 0.58), CLOTH, 30)
  b.place(0, 0, 0, [PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.245, 0.245, 0.009, tint(PAILLE, 0.78), CLOTH, 30, 6))
  b.lathe(0, 0, 0, [[0.051, 0.152], [0.088, 0.103], [0.092, 0.099]], tint(ruban, 1.1), CLOTH, 30)
  for (const s of [-1, 1]) b.pipe(array(9, (i) => { const k = i / 8; return V(s * (0.15 + 0.16 * k), 0.012 - 0.016 * k, 0.05 + 0.34 * k * k + 0.05 * sin(k * 7 + s + seed)) }), 0.0045, ruban, CLOTH, 5)
  b.ball(0, 0.142, 0, 0.016, 0.01, 0.016, tint(PAILLE, 0.7), CLOTH, 8)
  return finish(b, celMat, parent)
}

// The drum Oren wears on his belly: the big one stayed with the war it belonged
// to. y = 0 is its middle, the skin looks up.
export function caisse(parent, celMat) {
  const b = new Batch(), R = 0.185, D = 0.12, peau = 0xe6d3a8
  b.lathe(0, 0, 0, array(9, (j) => { const k = j / 4 - 1; return [k * D, R * (0.97 + 0.05 * (1 - k * k))] }), (i, j) => tint(0x7c2a1e, 0.8 + 0.26 * wave(floor(i / 2) * 5.3) + 0.04 * j), WOOD, 28)
  for (const s of [-1, 1]) {
    b.lathe(0, s * D, 0, s > 0 ? [[-0.026, R * 1.03], [-0.004, R * 1.02], [0.004, R * 0.96], [0.004, 0]] : [[-0.004, 0], [-0.004, R * 0.96], [0.004, R * 1.02], [0.026, R * 1.03]], (i, j) => tint(peau, (j > 1 ? 1 : 0.9) + 0.06 * wave(i)), CLOTH, 28)
    b.place(0, s * (D - 0.024), 0, [PI / 2, 0, 0], () => b.ring(0, 0, 0, R * 1.05, R * 1.05, 0.009, 0xc9a35c, CLOTH, 28, 6))
  }
  for (let i = 0; i < 14; i++) { const a = (i * TAU) / 14, c = ((i + 0.5) * TAU) / 14, d = ((i + 1) * TAU) / 14, p = (q, y) => V(R * 1.06 * sin(q), y, R * 1.06 * cos(q)); b.pipe([p(a, D - 0.024), p(c, -D + 0.024), p(d, D - 0.024)], 0.0045, 0xd6bf8c, CLOTH, 5) }
  // The strap goes up to both shoulders.
  for (const s of [-1, 1]) b.pipe(array(8, (i) => { const k = i / 7; return V(s * mix(R * 1.04, 0.115, k), mix(0.05, 0.4, k), mix(0.02, 0.17, k * k)) }), 0.0115, 0x5b3a24, CLOTH, 6)
  // Where it is always hit, the hide has gone dark.
  b.lathe(0.02, D + 0.0052, -0.01, [[0, 0.062], [0.0006, 0.03], [0.0006, 0]], tint(peau, 0.78), CLOTH, 16)
  return finish(b, celMat, parent)
}

// A wet rope, one metre of it: `tend(p, q)` lays it from one point to the other.
export function filin(parent, celMat, { r = 0.017 } = {}) {
  const b = new Batch(), n = 40, brin = (s) => b.pipe(array(n + 1, (i) => { const a = i * 0.94 + s * PI; return V(0.55 * r * cos(a), 0.55 * r * sin(a), -i / n) }), r * 0.72, tint(0xb99a63, s ? 0.86 : 1.04), CLOTH, 5)
  brin(0), brin(1)
  const g = finish(b, celMat, parent)
  return Object.assign(g, { tend(p, q) { const x = q.x - p.x, y = q.y - p.y, z = q.z - p.z, l = Math.hypot(x, y, z) || 0.001; g.visible = true, g.position.set(p.x, p.y, p.z), g.rotation.set(Math.atan2(y, Math.hypot(x, z)), Math.atan2(-x, -z), 0, 'YXZ'), g.scale.set(1, 1, l) } })
}
