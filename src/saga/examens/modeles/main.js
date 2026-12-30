import { Batch, V, CLOTH, PI, sin, cos, array, tint, group, mix } from '../../../geo.js'

// A hand, close enough to fill a quarter of the screen. Fingers towards -z,
// palm down, the right one unless `gauche`. Metres; the wrist is the origin.
//   peau, manche, bande: colours. bande wraps the palm and the first joints.
//   signe: draws one thing that tells whose hand it is, on the back or the wrist.
const doigts = [
  // x, z, length, radius, turn
  [-0.033, -0.093, 0.078, 0.0098, 0.07],
  [-0.011, -0.099, 0.087, 0.0102, 0.015],
  [0.0115, -0.096, 0.081, 0.0098, -0.04],
  [0.032, -0.087, 0.063, 0.0086, -0.11],
]
// [base, middle, tip] for the thumb and the four fingers; negative closes.
export const gestes = {
  paume: [[-0.1, -0.05, 0.05], [0.04, -0.06, -0.05], [0.04, -0.06, -0.05], [0.04, -0.06, -0.05], [0.04, -0.06, -0.05]],
  tate: [[-0.25, -0.3, -0.1], [-0.12, -0.22, -0.18], [-0.05, -0.28, -0.2], [-0.12, -0.34, -0.22], [-0.2, -0.4, -0.25]],
  pointe: [[-0.6, -0.6, -0.3], [-0.02, -0.12, -0.08], [-1.15, -1.45, -0.9], [-1.25, -1.5, -0.9], [-1.3, -1.45, -0.9]],
  // Between the thumb and two fingers: a sheet of paper.
  tient: [[-0.55, -0.35, -0.1], [-0.42, -0.5, -0.35], [-0.5, -0.62, -0.4], [-0.95, -1.1, -0.6], [-1.05, -1.15, -0.6]],
  prise: [[-0.5, -0.4, -0.35], [-0.62, -0.72, -0.5], [-0.66, -0.76, -0.5], [-0.7, -0.78, -0.5], [-0.74, -0.8, -0.5]],
  // The thumb may turn as well as bend: three more angles, towards the palm.
  poing: [[-0.86, -0.1, 0.05, -0.12, -0.8, -0.35], [-1.42, -1.62, -0.82], [-1.46, -1.64, -0.82], [-1.48, -1.62, -0.82], [-1.5, -1.58, -0.82]],
  griffe: [[-0.2, -0.5, -0.4], [0.16, -0.62, -0.5], [0.2, -0.62, -0.5], [0.16, -0.64, -0.5], [0.1, -0.64, -0.5]],
}

export function main(parent, mat, { gauche = false, peau = 0xe0ac86, manche = 0x2f4470, bande = 0xe9dcc0, bord = 0xd9a441, taille = 1, signe = null, bras = 0.36, ample = 1 } = {}) {
  const root = group(parent), b = new Batch(), k = gauche ? -1 : 1, sombre = tint(peau, 0.86)
  root.scale.setScalar(taille)
  // The palm: a flattened tube, thicker at the thumb.
  const rang = (t) => ({ z: mix(0.012, -0.1, t), w: mix(0.029, 0.045, Math.min(1, t * 1.7)) * (1 - 0.06 * t), h: mix(0.021, 0.0125, t) })
  b.skin(array(9, (i) => { const q = rang(1 - i / 8); return array(17, (j) => { const a = (j / 16) * PI * 2, c = cos(a), s = sin(a); return V(k * c * q.w, s * q.h * (s < 0 ? 1.12 + 0.3 * Math.max(0, -c) : 1), q.z) }) }), () => peau, CLOTH)
  b.ball(k * -0.027, -0.007, -0.034, 0.02, 0.017, 0.032, peau, CLOTH, 12)
  for (const [x, z] of doigts) b.ball(k * x, 0.005, z + 0.002, 0.0115, 0.0105, 0.0125, peau, CLOTH, 10)
  // Tendons and the wrist bone, barely.
  for (const [x, z] of doigts) b.pipe([V(k * x * 0.5, 0.0165, -0.02), V(k * x * 0.86, 0.0135, z * 0.72)], [0.002, 0.0032], peau, CLOTH, 6)
  b.ball(k * 0.026, 0.009, 0.022, 0.009, 0.008, 0.01, peau, CLOTH, 8)
  // Cloth around the palm, one end tucked in.
  if (bande) for (let i = 0; i < 5; i++) {
    const t = 0.2 + i * 0.125, q = rang(t), l = 0.0085
    b.skin(array(3, (u) => array(21, (j) => { const a = (j / 20) * PI * 2, z = q.z + (u - 1) * l + 0.007 * cos(a) * (i % 2 ? 1 : -1), g = u === 1 ? 1.1 : 1.055; return V(k * cos(a) * q.w * g, sin(a) * (q.h + 0.0026) * (sin(a) < 0 ? 1.2 : 1) * g, z) })), () => tint(bande, i % 2 ? 0.94 : 1.02), CLOTH)
  }
  b.pipe(array(9, (i) => V(0, 0, 0.004 + i * 0.012)), array(9, (i) => mix(0.0235, 0.029, i / 8)), peau, CLOTH, 14)
  // Sleeve: a cuff with a border, then folds to the elbow.
  const n = 13
  b.skin(array(n, (i) => { const t = i / (n - 1), r = ample * (mix(0.043, 0.07, t) + 0.003 * sin(i * 2.4)); return array(21, (j) => { const a = (j / 20) * PI * 2; return V(cos(a) * r * (1 + 0.05 * sin(a * 3 + i)), sin(a) * r * 0.92 - 0.012 * t, 0.05 + t * bras) }) }), (i) => (i < 2 ? bord : tint(manche, 0.93 + 0.08 * (i % 2))), CLOTH, false, false)
  b.ring(0, 0, 0.05, 0.043 * ample, 0.0396 * ample, 0.0042, bord, CLOTH, 22, 6)
  signe?.(b, k)
  b.mesh(root, mat)
  const chaines = [[-0.036, -0.03, 0.058, 0.0112, 0.85], ...doigts].map(([x, z, long, r, tourne], i) => {
    const base = group(root, k * x, i ? 0.001 : -0.008, z), parts = [], cut = [0.44, 0.31, 0.25]
    base.rotation.order = 'YXZ'
    base.rotation.y = k * tourne
    let node = base
    cut.forEach((c, j) => {
      const l = long * c, q = r * (1 - 0.1 * j), last = j === 2
      if (j) { const next = group(node, 0, 0, -long * cut[j - 1]); node = next }
      b.pipe([V(0, 0, 0), V(0, 0.0006, -l * 0.5), V(0, 0, -l)], [q * 1.02, q * 0.94, q * (last ? 0.8 : 0.96)], j === 0 && bande && i ? bande : peau, CLOTH, 12)
      b.ball(0, 0, -l, q * (last ? 0.8 : 0.97), q * (last ? 0.78 : 0.97), q * (last ? 0.9 : 0.97), last ? tint(peau, 1.03) : peau, CLOTH, 10)
      if (last) {
        b.box(0, q * 0.72, -l * 0.86, q * 1.15, q * 0.22, l * 0.62, 0xf3d6c2, q * 0.1, CLOTH)
      } else b.box(0, q * 0.86, -l * 0.98, q * 0.9, q * 0.12, 0.0014, sombre, 0, CLOTH)
      b.mesh(node, mat)
      parts.push(node)
    })
    return parts
  })
  const tours = (g, i) => (g.length > 3 ? g : [...g, k * (i ? doigts[i - 1][4] : 0.85), 0, 0])
  const complet = (g) => g.map((q, i) => (q.length > 3 ? [...q.slice(0, 3), ...q.slice(3).map((v) => k * v)] : tours(q, i)))
  let geste = 'tate', but = complet(gestes.tate), maintenant = but.map((g) => [...g])
  return {
    root,
    pose(nom) { if (nom !== geste && gestes[nom]) but = complet(gestes[(geste = nom)]) },
    // Where the forefinger ends, in the space of the parent.
    bout: (v = V()) => root.parent.worldToLocal(chaines[1][2].localToWorld(v.set(0, 0, -0.021))),
    update(dt, time = 0) {
      const e = 1 - Math.exp(-dt * 13)
      chaines.forEach((parts, i) => parts.forEach((p, j) => {
        maintenant[i][j] += (but[i][j] - maintenant[i][j]) * e
        p.rotation.x = maintenant[i][j] + 0.025 * sin(time * 1.7 + i * 0.9)
        p.rotation.y = maintenant[i][j + 3] += (but[i][j + 3] - maintenant[i][j + 3]) * e
      }))
    },
    dispose() {
      root.removeFromParent()
      root.traverse((o) => o.isMesh && !o.userData.double && o.geometry.dispose())
    },
  }
}
