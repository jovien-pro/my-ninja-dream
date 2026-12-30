import { Batch, CLOTH, LIGHT, METAL, TAU, V, WOOD, array, cos, sin, tint } from '../../../geo.js'

// A paper umbrella that really opens: sixteen bamboo ribs turn around the
// crown, a slider climbs the shaft, and the paper between them unfolds. Every
// point knows where it stands on its rib, so one number moves all of them.
//   const p = parapluie(parent, celMat, { teinte, bande, clair })
//   p.ouvert = 0 … 1        p.g   its group: the origin is the hand on the shaft
const RIBS = 16, LONG = 0.86, HAUT = 0.72, bambou = 0xb79a55, laque = 0x2a2220
const mix = (a, b, k) => a + (b - a) * k

// The line of one rib, from the crown to its tip: [radius, height] at t.
function profil(k, envers = 0) {
  const n = 14, out = [[0.02, HAUT]], ds = LONG / n
  for (let i = 1; i <= n; i++) {
    const t = (i - 0.5) / n, a = mix(0.035, 1.5 - 0.5 * t ** 1.4, k) + envers * (0.5 + 1.15 * t), [r, y] = out[i - 1]
    out.push([r + ds * sin(a), y - ds * cos(a)])
  }
  return (t) => {
    const x = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(x), f = x - i
    return [mix(out[i][0], out[i + 1][0], f), mix(out[i][1], out[i + 1][1], f)]
  }
}
export function parapluie(parent, celMat, { teinte = 0xead9b4, bande = 0x7b2f45, ourlet = 0x33406b, clair = false } = {}) {
  const b = new Batch(), lieux = [] // for each vertex: what it is, and where
  const note = (sorte, list) => { for (const l of list) lieux.push([sorte, ...l]) }
  // Shaft, handle, cap: these do not move.
  b.lathe(0, 0, 0, [[-0.36, 0.004], [-0.355, 0.015], [-0.34, 0.017], [-0.16, 0.0165], [-0.155, 0.0135], [HAUT - 0.03, 0.0115]], (i, j) => (j < 3 ? laque : tint(bambou, 0.96)), WOOD, 10)
  b.lathe(0, HAUT, 0, [[-0.035, 0.03], [0.004, 0.034], [0.02, 0.026], [0.03, 0.014], [0.075, 0.011], [0.082, 0.003]], laque, WOOD, 12)
  for (let i = 0; i < b.p.length / 3; i++) lieux.push(null)
  // The paper: twice, for its two faces. Between two ribs it hangs a little.
  const RANGS = [0, 0.1, 0.22, 0.36, 0.5, 0.515, 0.6, 0.67, 0.685, 0.83, 0.952, 0.964, 1], rows = RANGS.length, cols = RIBS * 4
  for (const face of [1, -1]) {
    const first = b.p.length / 3
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const t = RANGS[j], rib = i % 4 === 0
      const c = t > 0.96 ? ourlet : t > 0.51 && t < 0.68 ? bande : teinte
      b.add(V(0, 0, 0), V(0, 1, 0), tint(c, (rib ? 0.86 : 1) * (face < 0 ? 0.9 : 1) * (0.97 + 0.05 * sin(i * 1.7 + j * 2.3))), clair ? LIGHT : CLOTH)
    }
    note('toile', array(rows * cols, (n) => [RANGS[Math.floor(n / cols)], n % cols, face]))
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols; i++) {
      const a = first + j * cols + i, c = first + j * cols + ((i + 1) % cols), d = a + cols, e = c + cols
      face > 0 ? b.idx.push(a, d, c, c, d, e) : b.idx.push(a, c, d, c, e, d)
    }
  }
  // Ribs under the paper, and the stays that push them.
  const tige = (sorte, r, c, n, m) => {
    for (let k = 0; k < RIBS; k++) {
      const first = b.p.length / 3
      for (let j = 0; j <= n; j++) for (let q = 0; q < 4; q++) b.add(V(0, 0, 0), V(0, 1, 0), tint(c, q % 2 ? 0.8 : 1), m), lieux.push([sorte, j / n, k, q, r])
      for (let j = 0; j < n; j++) for (let q = 0; q < 4; q++) { const a = first + j * 4 + q, d = first + j * 4 + ((q + 1) % 4); b.idx.push(a, d, a + 4, d, d + 4, a + 4) }
    }
  }
  tige('cote', 0.0042, bambou, 7, WOOD)
  tige('hauban', 0.0032, tint(bambou, 0.9), 1, WOOD)
  // The slider, with its waxed thread.
  const curseur = b.p.length / 3
  b.lathe(0, 0, 0, [[-0.03, 0.016], [-0.028, 0.024], [0.012, 0.026], [0.02, 0.018]], 0x6b2a22, METAL, 12)
  const fixes = array(b.p.length / 3 - curseur, (i) => [b.p[(curseur + i) * 3], b.p[(curseur + i) * 3 + 1], b.p[(curseur + i) * 3 + 2]])
  for (const p of fixes) lieux.push(['curseur', ...p])

  const mesh = b.mesh(parent, celMat), geo = mesh.geometry, P = geo.attributes.position, N = geo.attributes.normal
  mesh.frustumCulled = false
  mesh.castShadow = true
  let ouvert = -1, envers = 0
  function plie(k) {
    const f = profil(k, envers), at = 0.46, [rm, ym] = f(at), bras = 0.4, dy = Math.sqrt(Math.max(0, bras * bras - (rm - 0.02) ** 2)), glisse = ym - dy
    const point = (t, a, creux) => { const [r, y] = f(t); return [r * creux * sin(a), y, r * creux * cos(a)] }
    const M = P.array, Q = N.array
    lieux.forEach((l, i) => {
      if (!l) return
      let x = 0, y = 0, z = 0, nx = 0, ny = 1, nz = 0
      if (l[0] === 'toile') {
        const [, t, col, face] = l, u = (col % 4) / 4, w = 4 * u * (1 - u), a = (col / 4) * (TAU / RIBS)
        // Shut, the paper folds inside and turns around the shaft.
        const tour = (1 - k) * (1 - k) * w * 0.5, creux = 1 - w * mix(0.42, 0.028 + 0.03 * t * t, k)
        ;[x, y, z] = point(t, a + tour * t, creux)
        y -= w * 0.012 * k * t
        const [r0, y0] = f(Math.max(0, t - 0.05)), [r1, y1] = f(Math.min(1, t + 0.05)), l2 = Math.hypot(r1 - r0, y1 - y0) || 1, up = (r1 - r0) / l2, out = (y0 - y1) / l2, biais = (u - 0.5) * (w ? 0.5 : 0)
        nx = face * (out * sin(a) + biais * cos(a)), ny = face * up, nz = face * (out * cos(a) - biais * sin(a))
        x += nx * 0.0014, y += ny * 0.0014, z += nz * 0.0014
      } else if (l[0] === 'curseur') { M[i * 3 + 1] = l[2] + glisse; return } else {
        const [sorte, t, rib, q, r] = l, a = rib * (TAU / RIBS), s = sin(a), c = cos(a)
        const [rr, yy] = sorte === 'cote' ? f(t) : [mix(0.02, rm, t), mix(glisse, ym, t)]
        const e = q * (TAU / 4), u = r * cos(e), v = r * sin(e)
        x = rr * s + u * c, z = rr * c - u * s, y = yy + v - (sorte === 'cote' ? 0.006 : 0.008)
        nx = cos(e) * c, ny = sin(e), nz = -cos(e) * s
      }
      M[i * 3] = x, M[i * 3 + 1] = y, M[i * 3 + 2] = z
      const n = Math.hypot(nx, ny, nz) || 1
      Q[i * 3] = nx / n, Q[i * 3 + 1] = ny / n, Q[i * 3 + 2] = nz / n
    })
    P.needsUpdate = N.needsUpdate = true
  }
  const me = {
    g: mesh, rayon: LONG * 0.95, haut: HAUT,
    get ouvert() { return Math.max(0, ouvert) },
    set ouvert(k) {
      k = Math.min(1, Math.max(0, k))
      if (Math.abs(k - ouvert) < 0.002) return
      ouvert = k
      plie(k)
    },
    // The wind took it from below: every rib goes the other way, like a tulip.
    get envers() { return envers },
    set envers(v) {
      if (Math.abs(v - envers) < 0.002) return
      envers = v
      plie(Math.max(0, ouvert))
    },
    clear() { mesh.removeFromParent(), geo.dispose() },
  }
  me.ouvert = 0
  return me
}
