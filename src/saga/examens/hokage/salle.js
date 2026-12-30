import { Batch, V, CLOTH, WOOD, GOLD, METAL, PI, TAU, sin, cos, array, tint, clamp, group, mix } from '../../../geo.js'
import { plateau } from '../outils/plateau.js'
import { lumieres } from '../outils/lumieres.js'
import { desert } from '../outils/desert.js'
import { scene } from '../outils/scene.js'
import { noir } from '../chunin/pince.js'
import { ronde, PLANCHER } from '../modeles/ronde.js'
import { meteo } from '../modeles/meteo.js'
import { tabouret } from '../modeles/tabouret.js'
import { tasseDans, chaiseDans } from '../modeles/larcins.js'

// The round room, mounted: one floor, six cities behind it, five guests on stools
// with two cups each, and one chain. It hangs far above the village, where nothing
// else is built. phi 0 is the back of the room, PI is the chain and the way in.
export const C = { x: 0, z: -55 }, Y = 150
export const P = (x, z, y = 0) => ({ x: C.x + x, y: Y + y, z: C.z + z })
export const pol = (phi, r, y = 0) => P(r * sin(phi), -r * cos(phi), y)
const deg = PI / 180
// Whoever sits there looks at the middle.
export const PLACES = Object.fromEntries([['gonza', -62], ['hachiro', -98], ['daigen', -136], ['yorie', 150], ['gennai', 104], ['kinji', 66]].map(([nom, a]) => [nom, { ...pol(a * deg, 6.78), phi: a * deg, yaw: PI - a * deg }]))
export const CHAINE = { ...pol(PI, 6.7), phi: PI }

const carre = (r, n, cote, h) => array(n, (i) => ({ ...pol((i / n) * TAU, r), w: cote, d: cote, h: Y + h, a: 0 }))
export const murs = () => [{ x: C.x, z: C.z, w: 9.6, d: 9.6, h: Y, a: 0 }, ...carre(PLANCHER + 0.34, 72, 0.4, 1.25), ...carre(8.9, 72, 0.45, 7)]

// What each city does to the lamps: colour and power, over the floor and behind it.
const AIR = {
  bois: [[1, 0.7, 0.42], 5, [1, 0.62, 0.36], 2.2], suna: [[1, 0.72, 0.4], 7, [1, 0.56, 0.28], 4.5], iwa: [[1, 0.76, 0.52], 5.2, [0.86, 0.74, 0.62], 3],
  kumo: [[0.7, 0.78, 1], 4.6, [0.6, 0.62, 1], 3.4], kiri: [[0.74, 0.94, 0.92], 4.6, [0.72, 0.95, 0.88], 3.6], ame: [[0.55, 0.78, 0.95], 3.6, [1, 0.62, 0.34], 4.2], konoha: [[0.62, 0.72, 1], 2.6, [0.5, 0.6, 0.95], 1.8],
}

// A small tray on legs, and the two teas of the one who sits beside it. The cold
// one stays where it was put this morning.
function desserte(parent, mat, i) {
  const root = group(parent), b = new Batch(), laque = tint(0x6e2a22, 0.9 + 0.06 * (i % 3)), h = 0.44
  b.lathe(0, h - 0.02, 0, [[0, 0.02], [0, 0.2], [0.016, 0.215], [0.034, 0.212], [0.034, 0.2], [0.02, 0.194], [0.02, 0]], laque, WOOD, 30)
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + 0.4; b.pipe([V(0.17 * sin(a), 0, 0.17 * cos(a)), V(0.12 * sin(a), h * 0.5, 0.12 * cos(a)), V(0.15 * sin(a), h - 0.02, 0.15 * cos(a))], [0.013, 0.016, 0.014], tint(laque, 0.8), WOOD, 8) }
  tasseDans(b, -0.09, h, 0.03, { teinte: 0x8d9a94, plein: true })
  b.mesh(root, mat)
  // The hot one can be taken.
  const t = new Batch()
  tasseDans(t, 0, 0, 0, { teinte: 0x7f9a86, plein: true })
  const chaud = group(root, 0.09, h, -0.02)
  t.mesh(chaud, mat)
  return { root, chaud }
}

// The chain: eleven links, a ring one can hold, a red tassel.
function chaine(parent, mat) {
  const root = group(parent), b = new Batch(), p = V(CHAINE.x - C.x, 0, CHAINE.z - C.z)
  for (let i = 0; i < 26; i++) b.place(0, 1.5 + i * 0.235, 0, [0, i % 2 ? PI / 2 : 0, 0], () => b.pipe(array(17, (k) => { const a = (k / 16) * TAU; return V(0.05 * sin(a), 0.135 * cos(a), 0) }), 0.017, tint(0x8b8f96, 0.85 + 0.1 * (i % 3)), METAL, 7))
  b.place(0, 1.24, 0, [0, 0, 0], () => b.pipe(array(33, (k) => { const a = (k / 32) * TAU; return V(0.13 * sin(a), 0.13 * cos(a), 0) }), 0.02, 0xc79a4e, GOLD, 9))
  b.ball(0, 1.05, 0, 0.034, 0.03, 0.034, 0x9c2f24, CLOTH, 10)
  for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; b.pipe([V(0.018 * sin(a), 1.04, 0.018 * cos(a)), V(0.036 * sin(a), 0.95, 0.036 * cos(a)), V(0.03 * sin(a + 0.2), 0.84, 0.03 * cos(a + 0.2))], [0.009, 0.007, 0.004], tint(0xb23a2b, 0.85 + 0.03 * (k % 5)), CLOTH, 5) }
  b.mesh(root, mat)
  root.position.copy(p)
  let k = 0, but = 0, ballant = 0
  return { root, tire(n) { but = n }, lache() { but = 0; ballant = 1 }, get k() { return k }, update(dt, time) {
    k += (but - k) * (1 - Math.exp(-dt * (but > k ? 12 : 6)))
    ballant *= Math.exp(-dt * 0.9)
    root.position.y = -0.42 * k
    root.rotation.set(0.05 * ballant * sin(time * 3.1), 0, 0.035 * ballant * sin(time * 2.3 + 1))
  } }
}

export function monte(ctx, nom, { ville = null } = {}) {
  ctx.hour?.(1)
  const st = plateau(ctx, nom, { rayon: 30, passants: false, cacher: [] }), { run } = st, lieu = group(st.root, C.x, Y, C.z), calme = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  desert(st)
  ctx.solids?.(murs())
  scene(st, { sol: () => Y })
  const voile = noir(st), lum = st.add(lumieres(st.game.light, st.root)), salle = st.add(ronde(lieu, st.mat)), air = st.add(meteo(lieu, { calme }))
  voile.a(1)
  const dessus = lum.ajoute(P(0, 0.6, 5.4), { soft: 4.5, souffle: 0.03, power: 0 }), fond = lum.ajoute(pol(0, 8.2, 2.6), { soft: 4, souffle: 0.06, power: 0 }), entree = lum.ajoute(pol(PI, 6.2, 3.1), { color: [1, 0.66, 0.38], soft: 2.2, power: 3 })
  const teinte = { a: AIR.bois, k: 1 }
  const eclaire = (dt, vite) => {
    const [c, p, d, q] = teinte.a, k = vite ? 1 : 1 - Math.exp(-dt * 1.7), e = air.eclat
    dessus.color = dessus.color.map((v, i) => mix(v, mix(c[i], 1, e * 0.6), k))
    fond.color = fond.color.map((v, i) => mix(v, d[i], k))
    dessus.power = mix(dessus.power, p * teinte.k, k) + e * 9
    fond.power = mix(fond.power, q * teinte.k, k) + e * 5
  }
  eclaire(0, true)
  const tables = {}, tire = st.add(chaine(lieu, st.mat))
  for (const [i, [who, q]] of Object.entries(PLACES).entries()) {
    const s = tabouret(lieu, st.mat, { x: q.x - C.x, z: q.z - C.z, yaw: q.yaw }), t = desserte(lieu, st.mat, i), a = q.phi + (who === 'daigen' ? -0.095 : 0.095)
    st.add({ clear: s.dispose })
    t.root.position.set(6.72 * sin(a), 0, -6.72 * cos(a))
    t.root.rotation.y = q.yaw + 0.5 * i
    tables[who] = { ...t, vapeur: 1, ou: P(t.root.position.x, t.root.position.z, 0.5), prochaine: i * 0.13 }
  }
  // The chair he took out for you: it only stands there in the last city.
  const chaise = group(lieu), b = new Batch()
  chaiseDans(b, { teinte: 0x7a4a2c, usure: 1, coussin: 0x3d6b70 })
  b.mesh(chaise, st.mat)
  chaise.visible = false
  st.add({ update(dt, time) {
    eclaire(dt)
    // Steam: how hot each tea still is.
    if (!calme || time % 0.5 < 0.25) for (const t of Object.values(tables)) if (t.vapeur > 0.05 && (t.prochaine -= dt) <= 0) {
      t.prochaine = 0.16 / Math.max(0.2, t.vapeur)
      st.poussiere.spray({ x: t.ou.x, y: t.ou.y + 0.03, z: t.ou.z }, { count: 1, color: 0xe9ecec, speed: 0.12, up: 0.42, size: 0.045 + 0.03 * t.vapeur, life: 1.1 + 0.8 * t.vapeur, fall: -0.15, spread: 0.05 })
    }
    // Nobody walks on the footlights.
    const h = st.hero(), d = Math.hypot(h.x - C.x, h.z - C.z)
    if (d > PLANCHER + 0.1 && h.y > Y - 3 && !st.game.duel?.active && !st.filming) { const k = (PLANCHER - 0.6) / d; st.place(C.x + (h.x - C.x) * k, C.z + (h.z - C.z) * k, Math.atan2(h.x - C.x, h.z - C.z), Y) }
  } })
  // A city comes: tiles, paintings, lamps, and its weather once it is there.
  function ville_(ou, { vite = false, bruit = null, depuis = PI } = {}) {
    const nom = ou ?? 'coulisse'
    air.de(null)
    teinte.a = AIR[ou ?? 'bois']
    const t = salle.vers(nom, { vite, depuis, bruit })
    st.after(vite ? 0 : t * 0.75, () => { if (salle.ville === nom) air.de(nom) })
    return t
  }
  ville_(ville, { vite: true })
  // Everyone sits, at once or by walking there.
  const assieds = (who, id, vite = true) => {
    const q = PLACES[who]
    if (vite) return st.mets(id, P(q.x - C.x, q.z - C.z), q.yaw, 'siege')
    const d = 0.62 / Math.hypot(q.x - C.x, q.z - C.z)
    st.marche(id, P((q.x - C.x) * (1 - d), (q.z - C.z) * (1 - d)), 2.1, () => { st.mets(id, P(q.x - C.x, q.z - C.z), q.yaw, 'siege'); st.gens[id].pose.snap = false })
    return st.gens[id]
  }
  return Object.assign(st, { lieu, salle, air, voile, lum, tables, tire, chaise, ville: ville_, assieds, clair: (k) => { teinte.k = k }, entree })
}
export { clamp, group, mix, PI }
