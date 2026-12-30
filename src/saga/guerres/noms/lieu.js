import { DoubleSide, Group, ShaderMaterial } from 'three'
import { onde } from '../armee/onde.js'
import { brise } from '../armee/nuancier.js'
import { tambour } from '../armee/decor.js'
import { VILLES } from '../portes/lieu.js'
import { bouche, corneilles } from './objets.js'
import { loi } from './loi.js'

// The Refuge, and the two armies who want the same forty steps. North is the great
// bell, south is the road. Every phase writes in metres of the Refuge, x to the
// east and z to the south, and nobody but this file adds the world to it.
export const R = { x: -572000, z: -45000 }
export const NORD = 0, SUD = Math.PI, EST = -Math.PI / 2, OUEST = Math.PI / 2
export const ici = (x, z) => ({ x: R.x + x, z: R.z + z })
export const local = (p) => ({ x: p.x - R.x, z: p.z - R.z })
export const cap = (a, b) => Math.atan2(a.x - b.x, a.z - b.z) // from a, towards b
// Under the bell; the first step; where the banner stands; the drum.
export const W = { x: 0, z: -34.5 }, MARCHE = { x: 0, z: -2.9 }, HAMPE = { x: 6, z: 18 }, TAMBOUR = { x: -3, z: 9 }
const { hypot, min, max, floor, sin, cos, PI } = Math
const des = (n) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646

// Shots and cameras. Heights are above the ground, which is flat and at zero here.
const la = ([x, h, z]) => [R.x + x, h, R.z + z]
export const plans = (t, shots, puis, o) => t.plan(shots.map((s) => {
  const q = { ...s }
  for (const k of ['de', 'vers', 'de2', 'vers2']) if (q[k]) q[k] = la(q[k])
  return q
}), puis, o)
export const oeil = (de, vers, fov) => ({ from: { x: R.x + de[0], y: de[1], z: R.z + de[2] }, to: { x: R.x + vers[0], y: vers[1], z: R.z + vers[2] }, fov })

// The pillars of the nave: nobody is put inside one, whatever the dice say.
const PILIERS = [34, 23.5, 13, 2.6, -7.9, -18.4, -28.9]
// The cliffs around the forecourt, then the stones: exactly those the game puts there. The
// seed is that of overworld.js for this place, hash(x, z), and not the one of the town.
// A cliff stops people at ten metres from its middle, but its foot goes on to twelve and a
// half: whoever walks in between climbs it, up to five metres. FALAISES is what one sees.
export const FALAISES = [[-25.3, 58.8], [30, 73], [37.4, 61.8], [-36.4, 59.7]]
const PIED = 12.6, ROCHERS = [
  ...FALAISES.map(([x, z]) => [x, z, PIED]),
  [-12.1, 48, 2.9], [-13.2, 32.3, 3.4], [-10.3, 32.3, 2], [-11.6, 30.6, 2], [-14.2, 33.1, 1.8], [-20.5, 31.2, 3.4], [-27.7, 28.2, 3.5], [-35.9, 41.9, 2.6], [-34, 46, 2.1], [-30.5, 49.3, 2.1], [-29.6, 38.7, 1.7],
  [-9.9, 12.4, 2.9], [-18.1, 12, 3.3], [-23.4, 15.5, 2.8], [-14.8, 2.1, 3.2],
  [33.7, 31.4, 3], [30, 48.5, 1.6], [18.9, 50.6, 1.2], [18, 11.1, 2.8], [21.5, 12.3, 2.8], [13, 15.3, 2.3], [10.2, 17.5, 1.1], [14.6, -1.8, 3.6], [14.4, -4.4, 3.6], [10.7, -4.2, 1.5], [12.8, -11.1, 1.9],
]
// Does the straight way from a to b climb one of them?
export const coupe = (a, b) => FALAISES.some(([x, z]) => {
  const dx = b.x - a.x, dz = b.z - a.z, k = min(1, max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)))
  return hypot(a.x + k * dx - x, a.z + k * dz - z) < PIED
})
export const libre = (x, z) => !PILIERS.some((p) => Math.abs(Math.abs(x) - 9.4) < 2.5 && Math.abs(z - p) < 2.5) && !ROCHERS.some(([a, b, l]) => hypot(x - a, z - b) < l + 0.7)

// ---- Who is on which side
// People of five cities, thirty each. A city that was told by somebody, face to
// face, waits with the patient ones; one that read it on a stone, or did not hear
// it at all, is in a hurry. No line ever says so.
const PATIENTE = { suna: 'foule', iwa: 'ouvrir', kumo: 'avant', kiri: 'quai', ame: 'dire' }
export const camp = (ctx, ville) => (ctx.save?.flags?.[ville + '.choix'] === PATIENTE[ville] ? 0 : 1)
const HAUTS = [[0x5a6a94, 0x6f7fa2, 0x4f5f86, 0x7a86a8, 0x8a8478], [0xa8623e, 0x9c5a44, 0xb8764a, 0x8f5238, 0x96805e]]
const OUTILS = [['lance', 'baton', 'faux', 'baton', 'lance', 'hachoir', 'seau'], ['maillet', 'baton', 'lance', 'hachoir', 'faux', 'maillet', 'sabre', 'libre']]
// One soldier: a scarf for the camp, a trade for the rest. `i` is their number: the
// same people come back at every phase, and after every fall.
export function soldat(t, c, i, x, z, yaw, more = {}) {
  const h = t.hasard, n = i % 200, k = n < 150 ? floor(n / 30) : -1
  // The first hundred and fifty numbers of a camp belong to the cities, if they are here.
  const v = k >= 0 && camp(t.ctx, VILLES[k].id) === c ? VILLES[k] : null
  const drole = i % 17 === 9
  const f = t.b.recrute({
    camp: c, ...ici(x, z), yaw, body: floor(h() * 8), size: 0.94 + 0.1 * h(),
    kit: v ? (h() < 0.5 ? v.kits[floor(h() * v.kits.length)] : OUTILS[c][floor(h() * 7)]) : drole ? 'seau' : OUTILS[c][floor(h() * OUTILS[c].length)],
    extra: ['foulard', ...(v ? v.extra.filter((e) => e !== 'foulard' && e !== 'chapeau' && h() < 0.7) : drole ? ['couvercle'] : h() < 0.18 ? ['ceinture'] : [])],
    habits: v ? { ...v.habits, cheveux: undefined, peau: undefined } : { haut: HAUTS[c][floor(h() * 5)], bas: undefined },
    ...more,
  })
  f.num = i
  return f
}

// The game lights a face with a lamp of its own, and all that is painted like a face within
// a metre and a half of it: on a wall, that made a disc with a sharp edge. Stone has none.
const pierre = (mat) => mat && new ShaderMaterial({ vertexShader: mat.vertexShader, fragmentShader: mat.fragmentShader, uniforms: { ...mat.uniforms, fineShadows: { value: false } }, defines: { ...mat.defines }, side: DoubleSide })

// ---- The set
// `moment`: { onde, corbeaux, tambour } say what is worth its price in this phase.
export function monte(t, { herbe = true, corbeaux = true, tambour: fut = true } = {}) {
  const { ctx } = t, { game } = ctx, page = typeof document !== 'undefined', mat = game?.celMat, light = game?.light
  ctx.passers?.(false)
  const g = t.vu ? new Group() : null
  if (g) {
    g.position.set(R.x, 0, R.z)
    ctx.root.add(g)
    const e = bouche(pierre(mat))
    e.position.set(0, 0, -4)
    g.add(e)
  }
  // The hood of the stairs stops people; the steps do not. And nobody climbs a cliff today.
  const ote = ctx.solids?.([
    ...FALAISES.map(([x, z]) => ({ ...ici(x, z), w: PIED - 0.3, d: PIED - 0.3, h: 2, round: true })),
    { ...ici(-1.5, -5), w: 0.26, d: 1.6, h: 2.3 }, { ...ici(1.5, -5), w: 0.26, d: 1.6, h: 2.3 }, { ...ici(0, -6.6), w: 1.7, d: 0.2, h: 2.3 }, { ...ici(0, -5.2), w: 1.2, d: 1.1, h: 0.5 },
  ])
  const peau = g && fut ? tambour(g, mat) : null
  if (peau) peau.position.set(TAMBOUR.x, 0, TAMBOUR.z), (peau.rotation.y = NORD)

  const L = loi(t, ici(W.x, W.z))
  // Short grass on both sides of the slabs, thick on the forecourt. Nothing under feet.
  const dense = page && light?.mobile ? 0.45 : 1
  const O = onde({
    parent: page && g ? ctx.root : null, celMat: mat, light, brise, ancre: { x: R.x, y: 0, z: R.z },
    herbe: herbe && {
      zones: [[-20, 20, 51, 84, 5.4], [-50, -20, 51, 95, 1.5], [20, 50, 51, 95, 1.5], [-20, 20, 84, 95, 1.6], [-7.6, -3.9, -30, 51, 2.2], [3.9, 7.6, -30, 51, 2.2]].map(([x0, x1, z0, z1, d]) => [x0, x1, z0, z1, d * dense]),
      vide: (x, z) => Math.abs(x) < 3.9 && z < 64,
      // Dice of its own: without a page there is no grass, and the people must not change.
      hasard: des(4127),
    },
  })
  // Along the south edge of the lintel, all looking at the bell.
  const C = page && g && corbeaux && light ? corneilles(g, light, (i, n) => [-11.6 + (23.2 * i) / (n - 1) + 0.24 * sin(i * 5.1), 20.63, 4.9 + 0.3 * sin(i * 2.3), 0.35 * sin(i * 7.7)]) : { part() { this.parties = true }, revient() { this.parties = false }, update() {}, clear() {}, parties: false }

  const S = {
    g, loi: L, onde: O, corneilles: C, tambour: peau,
    // How much of the battle can still be heard from here.
    plein: 58,
    fort: 1,
    // People who talk low, all at once. From 0 to 1, whoever is fighting or not.
    rumeur: 0,
    // They leave, and three seconds later it comes. Nobody hears it.
    coup({ vite, dans = 3, passe, fini } = {}) {
      C.part()
      const o = { parti: null }
      S.suivant = { reste: dans, fn: () => (o.parti = L.sonne({ vite, passe, fini })) }
      return o
    },
    suivant: null,
    update(dt) {
      const d = dt * t.b.tempo, n = S.suivant
      if (n && (n.reste -= dt) <= 0) S.suivant = null, n.fn()
      O.suis(L.ondes)
      O.update(dt, t.b.tempo)
      const h = t.hero()
      if (page) O.souleve(t.dust, h, dt, t.b.tempo)
      C.update(dt)
      peau?.battre?.(d)
      t.foule(max(L.bruit(h, S.plein) * S.fort, S.rumeur))
    },
    clear() {
      ote?.()
      O.clear()
      C.clear()
      g?.removeFromParent()
      g?.traverse((o) => o.geometry?.dispose())
    },
  }
  t.props.add(S)
  return S
}

// ---- The two armies, four hundred
// Eighty of each fight on the forecourt, never closer to the middle than `vide`.
// The patient ones who are left sit in the nave, in three rows on each side; those
// of the hurry who are left walk at the back of the line, and bow to each other.
export function armees(t, S, { lutte = 80, vide = 7.5, centre = { x: 0, z: 58 }, reste = 120 } = {}) {
  const { b } = t, h = t.hasard, melee = [], nef = [], file = []
  for (let i = 0; i < lutte * 2; i++) {
    const c = i & 1
    let x, z, n = 0
    do {
      // Two people who have found each other: they stand side by side in the list.
      if (c && n === 0) { const p = local(melee[i - 1].p), a = h() * 2 * PI; x = p.x + 1.5 * sin(a), z = p.z + 1.5 * cos(a) } else (x = -30 + 60 * h()), (z = 55 + 31 * h())
    } while ((hypot(x - centre.x, z - centre.z) < vide || !libre(x, z) || z < 53.5) && n++ < 60)
    const f = soldat(t, c, i >> 1, x, z, h() * 2 * PI)
    melee.push(f)
  }
  for (let i = 0; i < reste; i++) {
    const s = i & 1 ? 1 : -1, r = (i >> 1) % 3, k = floor(i / 6), z = 6.5 + k * 2.05 + 0.3 * h()
    const x = s * [4.35, 5.4, 6.5][r] + 0.2 * (h() - 0.5)
    const f = soldat(t, 0, lutte + i, libre(x, z) ? x : s * 4.2, z, s > 0 ? OUEST - 0.5 + h() : EST - 0.5 + h())
    f.etat = 'garde'
    // They sit as soon as they can: that is how one knows them from afar.
    if (h() < 0.62) b.depose(f), b.joue(f, 'assis', { fade: 0, tenir: true }), (f.assise = true)
    nef.push(f)
  }
  for (let i = 0; i < reste; i++) {
    const f = soldat(t, 1, lutte + i, -30 + 60 * h(), 84 + 11 * h(), NORD + 1.4 * (h() - 0.5))
    f.etat = 'garde'
    file.push(f)
  }
  for (const f of b.tous) if (f.gris === undefined) S.loi.inscrit(f)
  return { melee, nef, file }
}
// What two hundred people do who are looking for somebody they do not know yet.
// `vide`: { x, z, r } in metres of the Refuge, kept clear of everybody.
export function anime(t, S, { melee, file }, place) {
  const { b } = t, h = t.hasard
  const saluer = (f, g) => {
    const j = (o, p) => { o.regard = p.p; b.joue(o, (o.arme && o.style && ['arme', 'hampe', 'porte'].includes(o.style) ? o.style : 'libre') + '.salut', { fade: 0.18, puis: () => (o.regard = null) }) }
    j(f, g)
    t.apres(0.16 + 0.2 * h(), () => g.porte && g.etat === 'garde' && j(g, f))
  }
  for (const f of melee) b.charge(f, f.p.x, f.p.z)
  // Whoever falls says sorry, gets up, and goes to look for somebody else.
  b.aTerre = (f) => {
    if (f.tombeur) return
    t.apres(6 + 7 * h(), () => { if (f.etat === 'terre' && f.porte && S.vivant !== false) b.releve(f), t.apres(1.4, () => f.porte && f.etat === 'libre' && b.charge(f, f.p.x, f.p.z)) })
  }
  let i = 0
  const p = {
    actif: true,
    update(dt) {
      if (!p.actif) return
      const d = dt * b.tempo
      // Three people a frame are asked what they are doing.
      for (let k = 0; k < 3; k++) {
        const f = file[i++ % file.length]
        if (!f || f.etat !== 'garde' || !f.porte || f.fige > 0 || f.but) continue
        if (h() > 0.02 + d) continue
        const g = b.proche(f.p.x, f.p.z, 2.6, (o) => o !== f && o.etat === 'garde' && o.fige <= 0 && o.porte)
        if (g && h() < 0.7) saluer(f, g)
        else { const q = local(f.p); f.but = { ...ici(max(-34, min(34, q.x + 7 * (h() - 0.5))), max(83, min(96, q.z + 4 * (h() - 0.5)))), stop: 0.3, arrive: () => (f.but = null) } }
      }
      // Around us people make room. They do not know why.
      if (place) for (const f of melee) {
        if (f.etat === 'terre' || f.etat === 'scene') continue
        const x = f.p.x - R.x - place.x, z = f.p.z - R.z - place.z, l = hypot(x, z)
        if (l < place.r && l > 0.01) f.vx += (x / l) * (place.r - l) * 9 * d, f.vz += (z / l) * (place.r - l) * 9 * d
        // The mouth of the nave is ours: the wave has to be seen coming.
        if (Math.abs(x) < 3 && z < 0) f.vx += Math.sign(x || 1) * 6 * d
      }
    },
    clear() { S.vivant = false },
  }
  t.props.add(p)
  return p
}
