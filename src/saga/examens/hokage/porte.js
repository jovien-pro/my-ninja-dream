import './ici.js'
import { plateau } from '../outils/plateau.js'
import { lumieres } from '../outils/lumieres.js'
import { scene, de } from '../outils/scene.js'
import { heure } from '../outils/heure.js'
import { noir } from '../chunin/pince.js'
import { barriere, guerite, falots, souliers, camp, FALOTS, LIGNE, TENTES } from '../modeles/porte.js'

// The great gate on the last evening, mounted. Inside is z < 131, outside is the
// road, the tents, the hill. The gate itself is the one of the village.
export const G = 'examen.genjiro'
export const LEVIER = { x: -3.55, z: 129.65 }
// A point in front of a tent, seen from its door.
export const devant = (i, avant, droite = 0, haut = 0) => ({ ...de({ ...TENTES[i], y: 0 }, avant, droite, haut), yaw: TENTES[i].yaw })
// What stops a body is given by its half sizes.
const droit = (x0, x1, h) => ({ x: (x0 + x1) / 2, z: LIGNE.z, w: (x1 - x0) / 2, d: 0.17, h, a: 0 })

export function monte(ctx, nom, { h = 1, cassee = false } = {}) {
  ctx.hour?.(h > 1.9 ? 2 : 1)
  const st = plateau(ctx, nom, { rayon: 70, passants: false, cacher: ['genjiro'], garde: ['zenroku', 'kiyose'], vide: { x: [-14, 14], z: [84, 178] } })
  scene(st)
  const voile = noir(st), lum = st.add(lumieres(st.game.light, st.root)), ciel = heure(st, h), barre = st.add(barriere(st.root, st.mat)), coin = st.add(guerite(st.root, st.mat)), hauts = st.add(falots(st.root, st.mat)), tentes = camp(st.root, st.mat)
  voile.a(1)
  for (const [i, n] of [[0, 5], [1, 4], [3, 6], [5, 3]]) { const q = devant(i, 1.98, 0.62); souliers(st.root, st.mat, { x: q.x, z: q.z, yaw: q.yaw, n }) }
  for (const q of FALOTS) lum.ajoute(q.lampe, { power: 7, soft: 1.6, souffle: 0.03 })
  const foyer = lum.ajoute(coin.feu, { color: [1, 0.55, 0.24], power: 5, soft: 1.3, souffle: 0.16 })
  // The two sides stay closed; what is between them lasts as long as the pole.
  ctx.solids?.([droit(-6.2, -2.3, 3.4), droit(2.3, 6.2, 3.4), { x: coin.siege.x, z: coin.siege.z, w: 0.95, d: 0.25, h: 0.48, a: coin.siege.yaw }, { x: coin.feu.x, z: coin.feu.z, w: 0.25, d: 0.25, h: 0.8, a: 0 }, ...TENTES.map((t) => ({ x: t.x, z: t.z, w: 1.05, d: 1.6, h: 1.7, a: t.yaw }))])
  let rends = cassee ? null : ctx.solids?.([droit(-2.3, 2.3, 3.4)])
  if (cassee) barre.debris()
  // What he has burnt is no longer on the road.
  if (cassee && nom !== 'place') for (const i of [0, 1, 2, 3]) barre.morceau(i)
  st.mets(G, coin.siege, coin.siege.yaw, 'siege').mood('calme')

  let k = 0, haut = false
  const pres = (q = st.hero()) => Math.hypot(q.x - LEVIER.x, q.z - LEVIER.z) < 1.5
  // The pole never comes down on somebody.
  const dessous = (q) => q && q.z > LIGNE.z - 1.3 && q.z < LIGNE.z + 1.3 && Math.abs(q.x) < 2.4
  function levier(dt, tient, gens = []) {
    if (barre.cassee) return 0
    if (tient) k = Math.min(1, k + dt / 0.7)
    else if (!gens.some(dessous)) k = Math.max(0, k - dt * 1.5)
    if (k > 0.94 !== haut) { haut = k > 0.94; st.bell(haut ? 294 : 196) }
    if (!tient && k === 0 && barre.k > 0) { st.bell(110); st.poussiere.spray({ x: LIGNE.fourche, y: 1.1, z: LIGNE.z }, { count: 6, color: 0xc9b78f, speed: 1.2, up: 0.6, size: 0.05, life: 0.5, fall: 5 }) }
    barre.leve(k)
    return k
  }
  function casse(s, x) {
    barre.casse(s, x, st.calme ? 1 : 0.3)
    rends?.()
    rends = null
    st.bell(55)
    st.bell(82)
    st.poussiere.spray({ x, y: 0.9, z: LIGNE.z }, { count: 70, color: 0xe2c892, speed: 6.5, up: 4.2, size: 0.07, life: 0.9, fall: 9 })
    st.poussiere.spray({ x, y: 0.1, z: LIGNE.z }, { count: 40, color: 0xc9b78f, speed: 4, up: 1.6, size: 0.16, life: 1.2, fall: 2 })
    st.anneaux.ring({ x, y: 0.06, z: LIGNE.z }, 5, 0xffe2a8, 0.5)
  }
  return Object.assign(st, { voile, lum, foyer, ciel, barre, coin, tentes, levier, pres, casse, leve_: () => k })
}
