import * as T from 'three'
import { Batch, V, CLOTH, GOLD, METAL, WOOD, LIGHT, STONE, TAU, PI, array, tint, mix, clamp, group } from '../../../geo.js'
import { spline, sweep, rings, curve, blend, smooth } from '../../../loft.js'
import { cord } from '../../epreuves/action/shapes.js'

// Caporal, the goose of the stadium. She does the round, bites calves, eats
// registers, and lowers her head before the seats of people who are missing.
// Eighty centimetres when she looks at you. Faces -z like everybody.
const dos = 0x7c6e62, bord = 0xd8cab6, cou = 0x8d7c6b, nuque = 0x5f5148, ventre = 0xe2d8c9, blanc = 0xf7f2e8, orange = 0xe8873a, patte = 0xd9793b, brique = 0xb8472f, laiton = 0xe2b04a
const wild = (i) => { const v = Math.sin(i * 91.17 + 2.3) * 43758.5453; return v - Math.floor(v) }
const plume = CLOTH, L = 0.37, sin = Math.sin, cos = Math.cos

// A flight feather: flat, a shaft, a pale edge all around the tip.
function remige(b, points, large, c, bout = bord) {
  const line = curve(points, 7), n = line.length
  sweep(b, line.map((p, i) => {
    const t = i / (n - 1), w = large * sin(PI * Math.min(1, 0.22 + t * 0.78)) ** 0.6, a = V().subVectors(line[Math.min(n - 1, i + 1)], line[Math.max(0, i - 1)]).normalize(), s = a.clone().cross(V(0, 1, 0.001)).normalize(), u = s.clone().cross(a)
    return array(8, (k) => { const r = (k / 8) * TAU; return p.clone().addScaledVector(s, cos(r) * w).addScaledVector(u, sin(r) * 0.005) })
  }), (p, i, j) => (Math.abs(cos((i / 8) * TAU)) > 0.9 && j > 1 ? tint(bout, 0.92) : blend(c, bout, smooth(0.82, 1, j / (n - 1)))), plume)
}

export function caporal(parent, mat) {
  const root = group(parent), corps = group(root, 0, 0.375, 0), tete = group(corps), bec = group(tete, 0, -0.012, -0.05)
  root.name = 'Caporal'
  {
    const b = new Batch(), table = spline([
      [-0.272, 0.034, -0.272, 0.03, 0.002], [-0.266, 0.062, -0.269, 0.0, 0.034], [-0.25, 0.105, -0.258, -0.06, 0.082], [-0.195, 0.138, -0.208, -0.128, 0.126], [-0.09, 0.142, -0.1, -0.168, 0.15],
      [0.03, 0.138, 0.03, -0.174, 0.153], [0.14, 0.132, 0.145, -0.146, 0.134], [0.23, 0.128, 0.24, -0.084, 0.098], [0.3, 0.12, 0.312, -0.008, 0.06], [0.352, 0.11, 0.36, 0.05, 0.03], [0.385, 0.1, 0.388, 0.078, 0.007],
    ].map((r) => [...r, 0.55]), 6)
    sweep(b, rings(table, 34, (p, a, j) => { const k = 1 + 0.012 * sin(j * 1.5 + (Math.round((a / TAU) * 34) % 2 ? 1.7 : 0)); p.x *= k; p.y *= k }), (p, i, j) => {
      const arriere = smooth(0.12, 0.27, p.z) * smooth(0.06, -0.02, p.y), bas = smooth(0.02, -0.12, p.y), onde = 0.5 + 0.5 * sin(p.z * 95 + sin(p.x * 60) * 1.4)
      return tint(blend(blend(blend(dos, bord, 0.42 * onde * smooth(-0.02, 0.05, p.y)), ventre, bas), blanc, arriere), 0.93 + 0.1 * wild(i * 3 + j * 7))
    }, plume)
    // The tail: a short fan, two rows, white at the end.
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const k = (i - 4) / 4, a = k * 0.62; remige(b, [[0.05 * k, 0.1 - r * 0.018, 0.29], [0.05 * k + 0.055 * sin(a), 0.112 - r * 0.02 - 0.018 * k * k, 0.36], [0.05 * k + 0.12 * sin(a), 0.105 - r * 0.022 - 0.035 * k * k, 0.36 + 0.105 * cos(a)]], 0.019, r ? 0x6c5e54 : dos, blanc) }
    b.mesh(corps, mat)
  }
  // ---------------------------------------------------------------- The two wings
  const ailes = [-1, 1].map((s) => {
    const w = group(corps, s * 0.112, 0.085, -0.13), b = new Batch()
    sweep(b, rings(spline([[-0.062, 0.006, -0.062, -0.002, 0.001], [-0.048, 0.024, -0.046, -0.026, 0.014], [0.02, 0.05, 0.02, -0.085, 0.03], [0.12, 0.052, 0.125, -0.115, 0.034], [0.24, 0.042, 0.25, -0.085, 0.026], [0.35, 0.03, 0.355, -0.03, 0.014], [0.42, 0.018, 0.42, -0.002, 0.004]].map((r) => [...r, 0.5]), 5), 20, (p) => { p.x += s * (0.022 - 0.03 * smooth(0, -0.062, p.z)) }), (p, i, j) => tint(blend(dos, 0x9a8b7c, smooth(-0.02, 0.05, p.y)), 0.9 + 0.12 * wild(i + j * 5)), plume)
    // Scales of feathers, each with its pale edge, larger towards the back.
    for (let r = 0; r < 5; r++) for (let i = 0; i < 7; i++) {
      const u = i / 6, z = 0.0 + 0.052 * r + 0.15 * u * 0.4 + 0.02 * r * u, y = 0.036 - 0.135 * u + 0.02 * r * u
      if (y < -0.11 + 0.012 * r) continue
      remige(b, [[s * (0.05 + 0.004 * sin(u * 3)), y, z], [s * (0.056 + 0.002 * r), y - 0.004, z + 0.034 + 0.006 * r], [s * 0.05, y - 0.006, z + 0.07 + 0.012 * r]], 0.019 + 0.0022 * r, tint(dos, 0.96 - 0.04 * r + 0.1 * wild(r * 7 + i)))
    }
    // The long ones, folded over the tail.
    for (let i = 0; i < 6; i++) remige(b, [[s * 0.045, 0.006 - i * 0.016, 0.2 - i * 0.006], [s * (0.036 - 0.004 * i), 0.022 - i * 0.013, 0.33 - i * 0.012], [s * (0.004 - 0.006 * i), 0.03 - i * 0.011, 0.475 - i * 0.03]], 0.017, i % 2 ? 0x4b4039 : 0x574a42, 0xb9aa97)
    b.mesh(w, mat)
    return w
  })
  // ----------------------------------------------------- The neck, bent by hand
  // Made straight, then laid along a curve at every picture: a goose is a neck
  // with an opinion at each end. Furrows run down it, as on the real ones.
  const nb = new Batch(), base = V(0, 0.068, -0.198), RANGS = 17
  sweep(nb, array(RANGS, (j) => { const s = j / (RANGS - 1), r = mix(0.069, 0.0345, smooth(0, 0.72, s)) + 0.004 * smooth(0.8, 1, s); return array(22, (i) => { const a = (i / 22) * TAU, k = 1 + 0.045 * sin(i * 3.4 + s * 9) * sin(PI * s); return V(sin(a) * r * k, s * L, cos(a) * r * 1.06 * k) }) }), (p, i, j) => tint(blend(blend(ventre, cou, smooth(0, 0.16, p.y)), nuque, smooth(0.01, 0.045, p.z) * smooth(0.06, 0.3, p.y) * 0.75), 0.93 + 0.13 * (i % 3 === 0 ? 0 : 1) * sin(PI * clamp(p.y / L))), plume)
  // Her stripes: a band of brick cloth, two chevrons of brass.
  const Yb = 0.125
  nb.lathe(0, Yb, 0, [[-0.021, 0.0565], [-0.019, 0.0615], [0, 0.0605], [0.019, 0.059], [0.021, 0.054]], (i, j) => tint(brique, 0.93 + 0.08 * (j % 2)), CLOTH, 26)
  for (const d of [-0.009, 0.006]) nb.pipe(array(9, (i) => { const x = (i / 8 - 0.5) * 0.046; return V(x, Yb + d + 0.26 * Math.abs(x), -Math.sqrt(0.0622 ** 2 - x * x)) }), 0.0026, laiton, GOLD, 6)
  const gorge = nb.mesh(corps, mat), pos = gorge.geometry.attributes.position, nor = gorge.geometry.attributes.normal, p0 = Float32Array.from(pos.array), n0 = Float32Array.from(nor.array)
  gorge.frustumCulled = false
  pos.setUsage(T.DynamicDrawUsage)
  nor.setUsage(T.DynamicDrawUsage)
  const N = 24, py = new Float32Array(N + 1), pz = new Float32Array(N + 1), th = new Float32Array(N + 1)
  function plie(a, b, c, tourne) {
    let y = 0, z = 0
    for (let i = 0; i <= N; i++) {
      const s = i / N
      th[i] = a * (1 - s) * (1 - 2 * s) + b * 4 * s * (1 - s) + c * s * (2 * s - 1)
      if (i) { const m = (th[i] + th[i - 1]) / 2; y += (cos(m) * L) / N; z -= (sin(m) * L) / N }
      py[i] = y
      pz[i] = z
    }
    for (let v = 0; v < pos.count; v++) {
      const o = v * 3, s = clamp(p0[o + 1] / L, -0.06, 1.02), i = clamp(Math.floor(s * N), 0, N - 1), k = s * N - i, t = mix(th[i], th[i + 1], k), S = sin(t), K = cos(t), q = tourne * s, x = p0[o] * cos(q) + p0[o + 2] * sin(q), f = p0[o + 2] * cos(q) - p0[o] * sin(q)
      pos.setXYZ(v, base.x + x, base.y + mix(py[i], py[i + 1], k) + f * S, base.z + mix(pz[i], pz[i + 1], k) + f * K)
      const nx = n0[o] * cos(q) + n0[o + 2] * sin(q), nf = n0[o + 2] * cos(q) - n0[o] * sin(q), ny = n0[o + 1]
      nor.setXYZ(v, nx, ny * K + nf * S, nf * K - ny * S)
    }
    pos.needsUpdate = nor.needsUpdate = true
    tete.position.set(base.x, base.y + py[N], base.z + pz[N])
  }
  // ------------------------------------------------------------------- The head
  const paupieres = []
  {
    const b = new Batch(), m = new Batch()
    sweep(b, rings(spline([[0.045, 0.012, 0.045, -0.012, 0.012], [0.03, 0.034, 0.034, -0.03, 0.032], [0.0, 0.043, 0.0, -0.036, 0.038], [-0.034, 0.037, -0.03, -0.034, 0.033], [-0.056, 0.022, -0.05, -0.028, 0.024], [-0.064, 0.008, -0.058, -0.018, 0.018]].map((r) => [...r, 0.5]), 5), 20), (p) => tint(blend(cou, nuque, smooth(0, 0.035, p.y)), 1), plume)
    // The upper bill: high at the root, a nail at the tip.
    sweep(b, rings(spline([[-0.05, 0.021, -0.048, -0.014, 0.0235], [-0.068, 0.012, -0.066, -0.013, 0.0215], [-0.092, 0.001, -0.09, -0.0125, 0.0175], [-0.116, -0.004, -0.114, -0.0135, 0.0125], [-0.126, -0.0085, -0.125, -0.015, 0.004]].map((r) => [...r, 0.5]), 4), 16), (p) => (p.z < -0.114 ? 0xf0dfc4 : tint(orange, 0.94 + 0.1 * smooth(-0.01, 0.015, p.y))), METAL)
    for (const s of [-1, 1]) {
      b.ball(s * 0.0135, 0.0065, -0.079, 0.0035, 0.002, 0.006, 0x8a4a20, METAL, 8)
      b.ball(s * 0.0325, 0.012, -0.024, 0.0095, 0.0105, 0.0105, orange, CLOTH, 14)
      b.ball(s * 0.0355, 0.0125, -0.0245, 0.0078, 0.0082, 0.0082, 0x3b2416, METAL, 14)
      b.ball(s * 0.0412, 0.0158, -0.0268, 0.0018, 0.0021, 0.0021, 0xffffff, LIGHT, 7)
    }
    b.mesh(tete, mat)
    sweep(m, rings(spline([[0.004, 0.0, 0.006, -0.012, 0.019], [-0.03, -0.0005, -0.03, -0.0095, 0.0155], [-0.06, -0.001, -0.06, -0.0065, 0.0105], [-0.071, -0.002, -0.071, -0.005, 0.003]].map((r) => [...r, 0.5]), 4), 14), () => tint(orange, 0.84), METAL)
    m.mesh(bec, mat)
    for (const s of [-1, 1]) { const g = group(tete, s * 0.0325, 0.012, -0.024), q = new Batch(); q.ball(s * 0.0035, 0.0045, 0, 0.0112, 0.0112, 0.0118, tint(nuque, 1.05), CLOTH, 12); q.mesh(g, mat); paupieres.push(g) }
  }
  // --------------------------------------------------------------------- The legs
  const pattes = [-1, 1].map((s) => {
    const cuisse = group(corps, s * 0.078, -0.115, 0.018), tibia = group(cuisse, 0, -0.085, 0.012), pied = group(tibia, 0, -0.158, 0), b = new Batch(), q = new Batch(), r = new Batch()
    b.lathe(0, 0, 0, [[-0.1, 0.017], [-0.07, 0.033], [-0.02, 0.055], [0.03, 0.05], [0.045, 0.02]], (i, j) => tint(blend(ventre, cou, 0.25), 0.9 + 0.04 * j), plume, 16)
    b.mesh(cuisse, mat)
    q.pipe([V(0, 0.006, 0), V(0, -0.07, -0.003), V(0, -0.158, 0)], [0.013, 0.0095, 0.0115], patte, CLOTH, 9)
    for (let i = 0; i < 5; i++) q.ring(0, -0.045 - i * 0.022, -0.002, 0.0105, 0.0105, 0.0018, tint(patte, 0.8), CLOTH, 10, 4)
    q.mesh(tibia, mat)
    // Three toes and the skin between them.
    const doigts = [-0.56, 0, 0.56].map((a, i) => [V(0, -0.003, 0), V(0.05 * sin(a), -0.006, -0.05 * cos(a)), V((i === 1 ? 0.104 : 0.09) * sin(a), -0.0085, -(i === 1 ? 0.104 : 0.09) * cos(a))])
    for (const d of doigts) { r.pipe(d, [0.0098, 0.0075, 0.0042], patte, CLOTH, 8); r.ball(d[2].x, -0.0085, d[2].z - 0.003, 0.0035, 0.0032, 0.006, 0x6b4630, METAL, 7) }
    for (const u of [0, 1]) for (const f of [1, -1]) r.skin(array(5, (j) => array(4, (i) => { const k = f > 0 ? i / 3 : 1 - i / 3, a = doigts[u], c = doigts[u + 1], w = j / 4, pa = w < 0.5 ? a[0].clone().lerp(a[1], w * 2) : a[1].clone().lerp(a[2], w * 2 - 1), pc = w < 0.5 ? c[0].clone().lerp(c[1], w * 2) : c[1].clone().lerp(c[2], w * 2 - 1), z = pa.lerp(pc, k); z.z += 0.014 * w * sin(PI * k); z.y += f * 0.0007; return z })), () => tint(patte, 1.1), CLOTH, true, false)
    r.pipe([V(0, -0.002, 0.004), V(0.002, -0.006, 0.026)], [0.007, 0.003], patte, CLOTH, 7)
    r.mesh(pied, mat)
    return { cuisse, tibia, pied, s }
  })
  // ------------------------------------------------------------------ How she is
  // a, b, c: the slope of her neck at the root, in the middle, at the top.
  const TENUES = {
    marche: { a: 0.5, b: -0.3, c: 0.18, nez: -0.06 }, guette: { a: 0.32, b: -0.16, c: 0.05, nez: 0.05 },
    salue: { a: 1.5, b: 2.2, c: 2.75, nez: -1.62, penche: 0.12 }, crie: { a: 1.18, b: 1.35, c: 1.5, nez: 0.02, aile: 0.75, ouvre: 1, penche: 0.06 }, pince: { a: 1.05, b: 1.65, c: 1.9, nez: -0.5 },
  }
  const e = { ...TENUES.guette, aile: 0, ouvre: 0, penche: 0 }
  let pas = 0, regard = 0, vise = 0, dans = 1, cligne = 2, roule = 0, elan = 0
  const self = {
    root, tete,
    // speed in metres a second. etat: one of TENUES. lent: how slowly she gets there.
    pose(t, dt, speed = 0, etat = 'guette', lent = 1) {
      const but = TENUES[etat] ?? TENUES.guette, k = 1 - Math.exp((-dt * (etat === 'salue' ? 1.5 : etat === 'crie' ? 13 : 4)) / lent)
      for (const n of ['a', 'b', 'c', 'nez', 'aile', 'ouvre', 'penche']) e[n] += ((but[n] ?? 0) - e[n]) * k
      elan += (clamp(speed / 0.4) - elan) * (1 - Math.exp(-dt * 8))
      pas += (dt * speed * PI) / 0.19
      if ((dans -= dt) < 0) { vise = (Math.random() - 0.5) * 2.2; dans = 0.7 + Math.random() * 1.9 }
      regard += ((etat === 'guette' || etat === 'marche' ? vise * (etat === 'marche' ? 0.4 : 1) : 0) - regard) * (1 - Math.exp(-dt * 11))
      const w = sin(pas), haut = Math.abs(cos(pas))
      roule = 0.105 * elan * w
      corps.position.y = 0.375 - 0.004 * elan + 0.011 * elan * haut + 0.0025 * sin(t * 1.7)
      corps.rotation.set(-e.penche, 0.075 * elan * cos(pas), roule)
      // The head stays level and waits for the body, then catches up.
      const saute = 0.09 * elan * sin(pas * 2)
      plie(e.a + saute, e.b - saute * 0.6, e.c + e.penche, regard * 0.55)
      tete.rotation.set(e.nez + e.penche, 0, 0, 'YXZ')
      tete.rotation.y = regard
      tete.rotation.z = -roule * 0.8
      bec.rotation.x = -0.04 - 0.42 * e.ouvre * (0.55 + 0.45 * sin(t * 31))
      ailes.forEach((a, i) => { const s = i ? 1 : -1, bat = sin(t * 21); a.rotation.set(-0.12 * e.aile, s * e.aile * 0.62, s * e.aile * (0.75 + 0.35 * bat)) })
      for (const { cuisse, tibia, pied, s } of pattes) {
        const q = pas + (s > 0 ? PI : 0), av = sin(q), lv = Math.max(0, cos(q)) * elan
        cuisse.rotation.set(e.penche + 0.46 * av * elan, 0, -roule)
        tibia.rotation.x = -0.5 * lv
        pied.rotation.x = -0.46 * av * elan + 0.5 * lv - 0.75 * lv
      }
      if ((cligne -= dt) < 0) cligne = 1.6 + Math.random() * 3.4
      const ferme = etat === 'salue' ? clamp((e.a - 1.1) / 0.3) : cligne < 0.1 ? 1 : 0
      for (const p of paupieres) p.rotation.x = mix(1.35, 0.1, ferme)
    },
    dispose() { root.removeFromParent(); root.traverse((o) => o.geometry?.dispose()) },
  }
  self.pose(0, 0.001)
  return self
}

// The barrier of the north gate, one pole across, at the height of a man's belt:
// high enough for a goose. Local: across x, the sand towards +z.
export function barriere(parent, mat) {
  const b = new Batch(), root = group(parent), l = 1.62
  for (const s of [-1, 1]) {
    b.box(s * l, 0.5, 0, 0.11, 1.0, 0.11, 0x6b4a33, 0.016, WOOD)
    b.box(s * l, 0.04, 0, 0.24, 0.08, 0.3, 0x7d7a74, 0.02, STONE)
    b.pipe([V(s * l, 0.98, 0.05), V(s * l, 0.87, 0.105), V(s * l, 0.85, 0.15), V(s * l, 0.93, 0.18)], 0.013, 0x3d3a40, METAL, 7)
  }
  b.pipe([V(-1.86, 0.893, 0.115), V(0, 0.884, 0.115), V(1.86, 0.893, 0.115)], 0.036, 0xe9ddc6, WOOD, 14)
  for (let i = 0; i < 6; i++) { const x = -1.5 + i * 0.6; b.pipe([V(x - 0.13, 0.889, 0.115), V(x + 0.13, 0.889, 0.115)], 0.0375, tint(brique, 0.95 + 0.1 * wild(i)), WOOD, 14) }
  // A slate that hangs from it: closed, in the hand of somebody who writes little.
  for (const x of [-0.13, 0.13]) cord(b, [V(x, 0.86, 0.115), V(x * 0.95, 0.78, 0.118), V(x * 0.9, 0.7, 0.12)], 0.004, 0xb99a63)
  b.box(0, 0.61, 0.12, 0.34, 0.19, 0.016, 0x2f3438, 0.004, STONE)
  for (const [x, y, w, h] of [[0, 0.71, 0.37, 0.02], [0, 0.51, 0.37, 0.02], [-0.177, 0.61, 0.02, 0.2], [0.177, 0.61, 0.02, 0.2]]) b.box(x, y, 0.12, w, h, 0.024, 0x9a6d42, 0.004, WOOD)
  b.mesh(root, mat)
  return root
}

// The lantern of the round: a frame of brass, oiled paper, a ring to carry it by.
// Hangs from its origin.
export function lanterne(parent, mat) {
  const b = new Batch(), root = group(parent)
  b.ring(0, -0.02, 0, 0.026, 0.026, 0.0045, laiton, GOLD, 18)
  b.lathe(0, -0.29, 0, [[0, 0.055], [0.012, 0.07], [0.022, 0.07], [0.026, 0.05]], laiton, GOLD, 18)
  b.lathe(0, -0.13, 0, [[0, 0.05], [0.006, 0.076], [0.02, 0.07], [0.05, 0.026], [0.082, 0.012]], laiton, GOLD, 18)
  b.lathe(0, -0.266, 0, [[0, 0.047], [0.035, 0.0535], [0.07, 0.054], [0.105, 0.0535], [0.138, 0.047]], (i, j) => tint(0xffd48a, 1.0 - 0.09 * Math.abs(j - 1.6)), LIGHT, 22)
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; b.pipe([V(0.06 * sin(a), -0.268, 0.06 * cos(a)), V(0.063 * sin(a), -0.2, 0.063 * cos(a)), V(0.06 * sin(a), -0.128, 0.06 * cos(a))], 0.0035, laiton, GOLD, 6) }
  b.mesh(root, mat)
  return root
}

// What Takeru gives to people he wants to keep: round, fried, too much sugar.
export function beignet(parent, mat) {
  const b = new Batch(), root = group(parent)
  b.lathe(0, -0.03, 0, [[0, 0.018], [0.006, 0.036], [0.02, 0.049], [0.034, 0.052], [0.05, 0.044], [0.06, 0.026], [0.064, 0.004]], (i, j) => tint(j > 3 ? 0xf3e2c0 : j === 3 ? 0xd9a35a : 0xb9733a, 0.94 + 0.1 * wild(i * 5 + j)), CLOTH, 20)
  for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 0.006 + 0.032 * wild(i); b.box(r * sin(a), 0.03 - 9 * r * r, r * cos(a), 0.004, 0.004, 0.004, 0xffffff, 0.001, CLOTH) }
  b.mesh(root, mat)
  return root
}

// One straw sandal. The other one stayed up there with him.
export function sandale(parent, mat) {
  const b = new Batch(), root = group(parent), paille = 0xcfa65c
  b.skin(array(12, (j) => array(9, (i) => { const a = (i / 8) * PI, u = j / 11, w = 0.047 * (0.82 + 0.3 * sin(PI * u * 0.92 + 0.3)); return V(-cos(a) * w, 0.008 + 0.011 * sin(a) + 0.0016 * (j % 2), -0.13 + 0.26 * u) })), (i, j) => tint(paille, 0.82 + 0.16 * (j % 2) + 0.12 * wild(i * 3 + j)), CLOTH, true, false)
  b.pipe(array(33, (i) => { const a = (i / 32) * TAU; return V(0.05 * sin(a) * (0.94 + 0.08 * cos(a)), 0.009, -0.131 * cos(a)) }), 0.0085, (i, j) => tint(paille, 0.78 + 0.22 * wild(j)), CLOTH, 7)
  for (const s of [-1, 1]) b.pipe([V(0, 0.018, -0.07), V(s * 0.02, 0.045, -0.035), V(s * 0.047, 0.03, 0.02), V(s * 0.05, 0.012, 0.055)], 0.0065, 0x4d6187, CLOTH, 7)
  // The thong has been mended, twice, with another thread.
  b.pipe([V(0.021, 0.05, -0.036), V(0.03, 0.044, -0.018), V(0.024, 0.036, -0.022)], 0.004, 0xd8472f, CLOTH, 6)
  b.mesh(root, mat)
  return root
}
