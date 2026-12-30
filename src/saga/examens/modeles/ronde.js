import * as T from 'three'
import { Batch, V, CLOTH, LIGHT, WOOD, GOLD, STONE, PI, TAU, sin, cos, array, tint, clamp, group } from '../../../geo.js'
import { sur, SECTEURS, PAN } from './papier.js'
import { VILLES, SOLS, peindre } from './villes.js'

// The round room. It was built, long ago, so that a guest would believe they are at
// home: twenty paintings hang below the floor on ropes, for each of five cities,
// and the floor itself is made of tiles with two faces. One chain moves it all.
// Metres, floor at y 0, the way in towards +z.
export const PLANCHER = 7.6, MUR = 13.6, HAUT = 7.4
const { abs, max, min, floor } = Math
const bois = 0x4b3024, clair = 0x7a5238, laque = 0x8d2f26, laiton = 0xc79a4e, fosse = 0x17100f
const wild = (i) => { const s = Math.sin(i * 91.7 + 4.3) * 43758.5453; return s - floor(s) }
const doux = (k) => { const x = clamp(k); return x * x * (3 - 2 * x) }
// Rises a little too far, then settles, like anything pulled by a rope.
const monte_ = (k) => { const x = clamp(k); return 1 - (1 - x) ** 3 * cos(x * 5.2) }

export function ronde(parent, mat) {
  const root = group(parent), fixe = new Batch()
  // ------------------------------------------------------------------ The frame
  // The pit, the edge of the stage, and a column between two paintings.
  const anneau = (r0, r1, y, c, m, haut = true) => { for (let i = 0; i < 80; i++) { const a = (i / 80) * TAU, b = ((i + 1) / 80) * TAU, p = [sur(a, r0, y), sur(a, r1, y), sur(b, r1, y), sur(b, r0, y)]; haut ? fixe.face(p[0], p[3], p[2], p[1], c, m) : fixe.face(...p, c, m) } }
  const cylindre = (r, y0, y1, c, m, dedans) => { for (let i = 0; i < 80; i++) { const a = (i / 80) * TAU, b = ((i + 1) / 80) * TAU, p = [sur(a, r, y0), sur(b, r, y0), sur(b, r, y1), sur(a, r, y1)]; dedans ? fixe.face(...p, c, m) : fixe.face(p[1], p[0], p[3], p[2], c, m) } }
  anneau(PLANCHER, MUR + 0.4, -1.5, fosse, WOOD)
  cylindre(PLANCHER, -1.5, -0.03, tint(bois, 0.7), WOOD, false)
  // The rim: a band of lacquer and a fillet of brass, where one must not step.
  for (const [r, l, h, c, m] of [[PLANCHER - 0.02, 0.17, 0.05, laque, WOOD], [PLANCHER - 0.2, 0.025, 0.035, laiton, GOLD]]) {
    const n = 100, f = array(n + 1, (i) => { const a = (i / n) * TAU; return [sur(a, r + l, -0.05), sur(a, r + l, h), sur(a, r - l, h), sur(a, r - l, -0.05)] })
    fixe.skin(f.slice().reverse(), c, m, false, false)
  }
  cylindre(MUR + 0.35, -1.5, HAUT + 0.6, 0x2a1b1a, WOOD, true)
  for (let s = 0; s < SECTEURS; s++) {
    const a = s * PAN, p = sur(a, MUR)
    fixe.place(p.x, 0, p.z, -a, () => {
      fixe.lathe(0, -1.5, 0, [[0, 0.17], [HAUT + 1.7, 0.15]], bois, WOOD, 12)
      fixe.lathe(0, HAUT - 0.5, 0, [[0, 0.16], [0.06, 0.24], [0.16, 0.25], [0.24, 0.19]], laiton, GOLD, 14)
    })
  }
  // The wheel that carries the ropes, and the ribs of the roof.
  for (const [r, y, e, c, m] of [[MUR - 0.2, HAUT + 0.1, 0.19, laque, WOOD], [MUR - 0.75, HAUT + 0.45, 0.11, bois, WOOD], [2.3, HAUT + 3.35, 0.16, laque, WOOD]])
    fixe.pipe(array(73, (i) => sur((i / 72) * TAU, r, y)), e, c, m, 8)
  for (let s = 0; s < SECTEURS; s += 2) fixe.pipe([sur(s * PAN, MUR - 0.1, HAUT), sur(s * PAN, 9.4, HAUT + 1.85), sur(s * PAN, 5.6, HAUT + 2.9), sur(s * PAN, 2.3, HAUT + 3.35)], 0.13, bois, WOOD, 8)
  // Footlights: small cups of brass with a flame, all along the pit.
  const flammes = new Batch()
  for (let s = 0; s < SECTEURS; s++) {
    const p = sur((s + 0.5) * PAN, PLANCHER + 0.3)
    fixe.lathe(p.x, -0.34, p.z, [[0, 0.03], [0.05, 0.075], [0.12, 0.1], [0.2, 0.11], [0.19, 0.09], [0.1, 0.07]], laiton, GOLD, 12)
    flammes.ball(p.x, -0.12, p.z, 0.045, 0.1, 0.045, 0xffb75c, LIGHT, 8)
  }
  fixe.mesh(root, mat)
  flammes.mesh(root, mat)

  // --------------------------------------------------------------- The roof
  // Ten petals of planks. They stay shut all evening, and open once.
  const petales = array(SECTEURS / 2, (i) => {
    const b = new Batch(), a = (2 * i + 1) * PAN, g = group(root, 0, 0, 0)
    const lignes = [[13.3, 0], [9.4, 1.78], [5.6, 2.84], [2.35, 3.3]]
    for (let j = 0; j < 3; j++) for (let k = 0; k < 6; k++) {
      const q = (l, u) => { const w = (u - 0.5) * 2 * PAN * 0.985; return V(l[0] * sin(w), l[1], 13.3 - l[0] * cos(w)) }, u0 = k / 6 + 0.006, u1 = (k + 1) / 6 - 0.006, [m, n] = [lignes[j], lignes[j + 1]], c = tint(clair, 0.62 + 0.22 * wild(i * 31 + j * 7 + k))
      const p = [q(m, u0), q(m, u1), q(n, u1), q(n, u0)]
      b.face(p[0], p[1], p[2], p[3], c, WOOD)
      b.face(...[p[3], p[2], p[1], p[0]].map((v) => v.clone().setY(v.y + 0.06)), tint(c, 0.7), WOOD)
    }
    const m = b.mesh(g, mat), h = sur(a, 13.3, HAUT + 0.12)
    g.position.copy(h)
    g.rotation.order = 'YXZ'
    g.rotation.y = -a
    return { g, m, i }
  })
  let toit = 0
  const ouvre = (k) => { toit = k; for (const { g, i } of petales) { const x = doux(k * 1.5 - 0.05 * i); g.rotation.x = 1.75 * x } }

  // ---------------------------------------------------------------- The paintings
  const peint = new T.MeshBasicMaterial({ vertexColors: true, fog: false }), fonds = {}, ici = group(root)
  const fond = (nom) => (fonds[nom] ??= peindre[nom]().pans(ici, peint))
  // One bag of sand for each rope: it goes down when the painting comes up.
  const poids = array(SECTEURS, (s) => {
    const b = new Batch(), g = group(root), p = sur((s + 0.5) * PAN, MUR - 0.55)
    b.pipe([V(0, 0, 0), V(0, 9, 0)], 0.018, 0xb79a6a, CLOTH, 5)
    b.lathe(0, -0.72, 0, [[0, 0.04], [0.05, 0.16], [0.25, 0.21], [0.5, 0.17], [0.62, 0.06], [0.66, 0.05], [0.72, 0.08]], tint(0x9a7d52, 0.8 + 0.3 * wild(s)), CLOTH, 12)
    b.mesh(g, mat)
    g.position.set(p.x, HAUT - 0.5, p.z)
    return { g, k: 0 }
  })

  // -------------------------------------------------------------------- The floor
  // Tiles with six sides. A tile is turned by its middle: what was below is above.
  const D = 0.62, tuiles = []
  for (let q = -9; q <= 9; q++) for (let r = -9; r <= 9; r++) {
    const x = D * Math.sqrt(3) * (q + r / 2), z = D * 1.5 * r, d = Math.hypot(x, z)
    if (d < PLANCHER - 0.28 + D * 0.4) tuiles.push({ x, z, d, q, r, i: tuiles.length })
  }
  const COINS = 6, PAR = COINS * 4, pos = new Float32Array(tuiles.length * PAR * 3), nor = new Float32Array(tuiles.length * PAR * 3), pig = new Uint8Array(tuiles.length * PAR * 4), index = []
  const E = 0.05, coin = array(COINS, (k) => { const a = (k / 6) * TAU; return [D * 0.985 * sin(a), D * 0.985 * cos(a)] })
  for (const t of tuiles) {
    // Turned around one of its own axes, a tile falls back into its place.
    t.axe = Math.round(((Math.atan2(t.x, t.z) || 0) + PI / 2) / (PI / 6)) * (PI / 6)
    const o = t.i * PAR
    for (let k = 1; k < 5; k++) index.push(o, o + k, o + k + 1, o + 6, o + 6 + k + 1, o + 6 + k)
    for (let k = 0; k < 6; k++) { const n = (k + 1) % 6; index.push(o + 12 + k, o + 18 + k, o + 18 + n, o + 12 + k, o + 18 + n, o + 12 + n) }
  }
  const sol = new T.BufferGeometry()
  sol.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage))
  sol.setAttribute('normal', new T.BufferAttribute(nor, 3).setUsage(T.DynamicDrawUsage))
  sol.setAttribute('pigment', new T.BufferAttribute(pig, 4))
  sol.setIndex(index)
  const dalle = new T.Mesh(sol, mat)
  dalle.frustumCulled = false
  root.add(dalle)
  // Six motifs with the same tiles: a spiral, courses, a star, rows, a ring, streets.
  const motif = {
    bois: (t) => t.d < 0.7 || abs(t.d - 5.1) < 0.36,
    coulisse: (t) => t.d < 0.7 || abs(t.d - 5.1) < 0.36,
    suna: (t) => { const a = Math.atan2(t.x, t.z), u = (a / TAU) * 3 + t.d * 0.32; return u - floor(u) < 0.2 },
    iwa: (t) => (t.r + 20) % 3 === 0 && (t.q + (t.r % 2) + 20) % 2 === 0,
    kumo: (t) => { const a = ((Math.atan2(t.x, t.z) / TAU) * 6 + 6) % 1; return abs(a - 0.5) > 0.5 - 0.42 / max(0.5, t.d) || t.d < 0.7 },
    kiri: (t) => (t.r + 20) % 4 === 0,
    ame: (t) => abs((t.d % 2.1) - 1.05) < 0.3,
    konoha: (t) => t.x > -0.7 && t.x < 0.7,
  }
  const teint = (t, face, ville) => {
    const [fonds_, vif] = SOLS[ville], c = motif[ville](t) ? vif : tint(fonds_[floor(wild(t.i * 1.7) * 3)], 0.94 + 0.12 * wild(t.i)), m = ville === 'iwa' ? STONE : WOOD, o = (t.i * PAR + face * 6) * 4
    for (let k = 0; k < 6; k++) pig.set([(c >> 16) & 255, (c >> 8) & 255, c & 255, m], o + k * 4)
  }
  for (const t of tuiles) for (let k = 0; k < 12; k++) pig.set([(bois >> 16) & 255, (bois >> 8) & 255, bois & 255, WOOD], (t.i * PAR + 12 + k) * 4)
  // a: how far a tile has turned, from 0 to half a turn. haut: how high it jumps.
  function pose(t, a, haut) {
    const s = sin(a), c = cos(a), ux = sin(t.axe), uz = cos(t.axe), o = t.i * PAR
    for (let k = 0; k < 6; k++) {
      const [x, z] = coin[k], l = x * ux + z * uz, w = x * uz - z * ux
      // l runs along the axis of the hinge, w across it.
      const met = (v, h, nl, nw, nh) => {
        const W = w * c - h * s, H = w * s + h * c, i = (o + v) * 3
        // Those of the edge are cut by the rim.
        const x = t.x + l * ux + W * uz, z = t.z + l * uz - W * ux, d = Math.hypot(x, z), e = d > PLANCHER - 0.19 ? (PLANCHER - 0.19) / d : 1
        pos[i] = x * e; pos[i + 1] = haut + H; pos[i + 2] = z * e
        const NW = nw * c - nh * s, NH = nw * s + nh * c
        nor[i] = nl * ux + NW * uz; nor[i + 1] = NH; nor[i + 2] = nl * uz - NW * ux
      }
      const n = Math.hypot(l, w) || 1
      met(k, 0, 0, 0, 1)
      met(6 + k, -E, 0, 0, -1)
      met(12 + k, -E, l / n, w / n, 0)
      met(18 + k, 0, l / n, w / n, 0)
    }
  }
  let face = 0
  function dallage(ville) { for (const t of tuiles) { teint(t, face, ville); pose(t, face * PI, face ? -E : 0) } for (const a of ['pigment', 'position', 'normal']) sol.attributes[a].needsUpdate = true }
  dallage('bois')

  // ------------------------------------------------------------------ The change
  // The wave starts from the chain and goes both ways around the room.
  const DUREE = 3.4
  let ville = null, avant = null, t = DUREE, sens = PI, bruit = null, coups = 0
  const ecart = (s) => { const d = abs((s + 0.5) * PAN - sens) % TAU; return min(d, TAU - d) / PI }
  function peintures(k) {
    for (let s = 0; s < SECTEURS; s++) {
      const r = ecart(s) * 1.35, bas = avant ? doux((k * DUREE - r) / 0.7) : 1, haut = ville ? monte_((k * DUREE - r - (avant ? 0.35 : 0)) / 1.25) : 0
      if (avant) { const m = fonds[avant][s]; m.position.y = -9.6 * bas; m.visible = bas < 0.995 }
      if (ville) { const m = fonds[ville][s]; m.position.y = -9.6 * (1 - haut); m.visible = haut > 0.004 }
      const c = ville ? (avant ? 1 - Math.sin(PI * clamp((k * DUREE - r) / 1.6)) * 0.8 : haut) : 1 - bas
      poids[s].k = c
      poids[s].g.position.y = HAUT - 0.4 - 3.4 * c
    }
  }
  function carreaux(k, dt) {
    let fini = true
    for (const u of tuiles) {
      const x = clamp((k * DUREE - 0.25 - 0.17 * u.d - 0.12 * wild(u.i)) / 0.62), v = doux(x)
      if (u.x_ === x) continue
      u.x_ = x
      if (x < 1) fini = false
      pose(u, (face + v) * PI, 0.62 * sin(PI * v) + (face ? -E * (1 - v) : -E * v))
    }
    sol.attributes.position.needsUpdate = sol.attributes.normal.needsUpdate = true
    return fini
  }
  return {
    root, petales, tuiles,
    get ville() { return ville }, get change() { return t < DUREE }, DUREE,
    // nom: one of VILLES, or null for the bare room. bruit(force): a tile lands.
    vers(nom, { depuis = PI, bruit: b = null, vite = false } = {}) {
      if (nom === ville) return 0
      avant = ville
      ville = nom
      sens = depuis
      bruit = b
      coups = 0
      if (nom) fond(nom)
      for (const u of tuiles) { teint(u, 1 - face, nom ?? 'bois'); u.x_ = -1 }
      sol.attributes.pigment.needsUpdate = true
      t = vite ? DUREE : 0
      if (vite) { peintures(1); carreaux(1); face = 1 - face; avant = null }
      return vite ? 0 : DUREE
    },
    // Paints ahead of time, a room at each quiet moment: no picture is ever late.
    prepare(nom) { if (nom) fond(nom) },
    toit: ouvre, get toitOuvert() { return toit },
    update(dt) {
      if (t >= DUREE) return
      t = min(DUREE, t + dt)
      const k = t / DUREE
      peintures(k)
      carreaux(k)
      const n = floor(t / 0.14)
      if (n > coups && t > 0.5 && t < 2.6) { coups = n; bruit?.(1 - t / 3) }
      if (t >= DUREE) { face = 1 - face; avant = null }
    },
    clear() {
      root.removeFromParent()
      peint.dispose()
      root.traverse((o) => o.geometry?.dispose())
    },
  }
}
export { VILLES, sur }
