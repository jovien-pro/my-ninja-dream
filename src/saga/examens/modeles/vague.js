import { Batch, V, PI, sin, cos, array, tint, group, WATER, CLOTH } from '../../../geo.js'

// What comes down a river after rain in the hills: one long back of water, from
// bank to bank, with its foam. It lies along z and travels towards +x.
//   pose(x, k, t)   x: where its crest is; k: 0 to 1, how high it stands
const alea = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }
export function vague(parent, mat, { z0 = -56.4, z1 = -33.8, haut = 0.62 } = {}) {
  const root = group(parent), b = new Batch(), n = 34, long = z1 - z0
  // The profile, from behind to before: a slow slope, then a wall that leans.
  const profil = [[-3.4, 0], [-2.3, 0.16], [-1.3, 0.5], [-0.55, 0.86], [-0.05, 1], [0.22, 0.93], [0.3, 0.62], [0.24, 0.28], [0.5, 0]]
  const bout = (t) => Math.min(1, 5 * t, 5 * (1 - t)) ** 0.7
  const ligne = (t) => 0.5 * sin(t * 9) + 0.25 * sin(t * 23 + 1)
  const cote = (t) => haut * bout(t) * (0.86 + 0.14 * sin(t * 31))
  b.skin(profil.map(([x, y]) => array(n, (i) => { const t = i / (n - 1); return V(x + ligne(t), y * cote(t) - 0.03, z0 + t * long) })), (i) => tint(0x5f8b84, 0.75 + 0.06 * i), WATER, true)
  // Foam: along the crest, then what falls before it.
  for (let i = 0; i < 260; i++) {
    const t = (i + alea(i)) / 260, h = cote(t), k = i % 3, r = (0.03 + 0.075 * alea(i * 3.1) ** 2) * bout(t)
    b.ball(ligne(t) + [0.02, 0.24, 0.5][k] + 0.12 * alea(i * 7), h * [1, 0.72, 0.1][k], z0 + t * long, r * 1.4, r * 0.9, r * 1.5, tint(0xeef6f4, 0.92 + 0.12 * alea(i)), CLOTH, 8)
  }
  const m = b.mesh(root, mat)
  m.frustumCulled = false
  root.visible = false
  return {
    root,
    pose(x, k, y, t = 0) {
      root.visible = k > 0.02
      root.position.set(x, y + 0.03 * sin(t * 5), 0)
      root.scale.set(0.7 + 0.3 * k, Math.max(0.01, k), 1)
    },
  }
}
