import { canard as leCanard, barque } from '../armee/flotte.js'
import { hautLampe } from '../armee/lanternes.js'
import { double } from '../double.js'
import { CORPS } from './gens.js'
import { miroir } from './miroir.js'

// The river between the two bridges, and who waits on each side of it. North
// is the side of the high lights, south the side of the low ones, and nobody
// ever has to wonder which is which.
export const NORD = 0, SUD = Math.PI, EST = -Math.PI / 2, OUEST = Math.PI / 2
export const EAU = -0.62, COURANT = -0.8
export const PONT = { x: 56, z: 24, demi: 4.68 }, GUE = { x: 76, z: 24 }, PONT2 = { x: 104, z: 24 }
export const RIVE_N = 16.5, RIVE_S = 31.45 // where the first rank stands
// Houses begin two steps behind the quays, on both sides. Two ranks fit in front
// of them; everybody else waits in the lanes between the walls. From, to, and the
// last line where somebody stands without a shoulder in the plaster (measured).
const MAISONS = [
  [[39, 49.2, 14.1], [51.3, 62.3, 13.7], [66.9, 79.2, 15], [83.4, 97, 14.55], [99.6, 112, 14.55]],
  [[39, 49.6, 32.1], [51.3, 62.8, 32.35], [67.2, 80.5, 32.6], [82.6, 96.6, 32], [102.6, 112.6, 32]],
]
const RUELLES = [[[50.2, 0.6], [64.6, 1.9], [81.3, 1.7], [98.3, 0.9]], [[50.4, 0.7], [64.9, 2.1], [81.5, 0.7], [97.6, 2.2]]]
export const facade = (camp, x) => MAISONS[camp ? 1 : 0].find(([a, c]) => x > a && x < c)?.[2] ?? (camp ? 1e3 : -1e3)
// The same place, or the nearest one in front of the houses.
export const devant = (camp, x, z) => (camp ? Math.min(z, facade(camp, x)) : Math.max(z, facade(camp, x)))
// The way from the back of a lane to its corner on the quay.
export const ruelle = (camp, x) => {
  const [c, w] = RUELLES[camp].reduce((a, r) => (Math.abs(r[0] - x) < Math.abs(a[0] - x) ? r : a))
  return { x: c, w, fond: camp ? 40 : 7, coin: camp ? 32.1 : 15.4 }
}
// Someone comes out of the nearest lane, or goes back into it, and never through a wall.
export function sort(t, f, but, h = t.hasard) {
  const r = ruelle(f.camp ? 1 : 0, f.p.x), fin = { ...but }
  if (f.camp ? f.p.z < 32.6 : f.p.z > 14.6) return void (f.but = fin)
  f.but = { x: r.x + r.w * (h() - 0.5), z: r.coin, pace: but.pace, stop: 0.7, arrive: () => (f.but = fin) }
}
export function rentre(t, f, { pace = 3.8, puis = (f) => t.b.renvoie(f) } = {}) {
  const r = ruelle(f.camp ? 1 : 0, f.p.x), x = r.x + r.w * (t.hasard() - 0.5)
  const coin = () => (f.but = { x, z: r.coin, pace, stop: 0.8, arrive: () => (f.but = { x, z: r.fond, pace, stop: 0.8, arrive: puis }) })
  // Off the bridge first: nobody jumps the rail to go home.
  f.but = { x: Math.max(52.4, Math.min(59.6, f.p.x)), z: f.camp ? 31.2 : 16.4, pace, stop: 0.8, arrive: coin }
}
export const TISSUS = [0xe6dcc0, 0xa5482c, 0x3a4a78] // north, south, ours
export const MOUTARDE = 0xc9a23a

const doux = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
// The bed: soldiers wade along the edges, swim in the middle, and walk at the ford.
export function lit(x, z) {
  if (z < 17.3 || z > 30.7) return null
  const chenal = doux(z - 20.5) * doux(27.5 - z), gue = doux(x - 71) * doux(81 - x)
  const h = -1.62 - 0.43 * chenal
  return h + (-1.45 - h) * gue
}

// Which two cities came, from the bells that stayed silent. Old saves always
// have two of them; without any, the clouds and the sands.
const PLAINTES = {
  kumo: 'On a perdu le pont avec nos cordes encore nouées dessus.',
  iwa: 'Sept brancards sont partis par là. Ils sont revenus vides, et pliés.',
  ame: 'On a attendu leur signal toute la nuit. Il pleuvait. Personne n’a fait de signal.',
  suna: 'On a prêté nos porteurs d’eau pour une nuit. On nous a rendu les seaux.',
  kiri: 'Nos passeurs faisaient la navette pour tout le monde. On a tiré sur la navette.',
}
const HABITS = {
  kumo: ['cape'], iwa: ['brassard'], ame: ['chapeau', 'cape'], suna: ['seau'], kiri: ['fanion', 'clochette'],
}
export function villes(ctx) {
  const { run } = ctx, f = ctx.save?.flags ?? {}
  if (!run.nord) {
    // The fact is written on the day a bell falls silent.
    const muette = (v) => !!f['cloche.' + v]
    run.nord = ['kumo', 'iwa', 'ame'].find(muette) ?? 'kumo'
    run.sud = ['suna', 'kiri', 'ame'].find((v) => v !== run.nord && muette(v)) ?? 'suna'
  }
  return { nord: { nom: run.nord, plainte: PLAINTES[run.nord] }, sud: { nom: run.sud, plainte: PLAINTES[run.sud] } }
}
export const drapeau = (ctx, k) => ctx.save?.flags?.[k]

// Everything that is there whatever the hour: the bed, the strokes of light,
// the rings of everyone who touches the water, and the duck.
export function riviere(t, { canard = [GUE.x, GUE.z], lisse = 0 } = {}) {
  const { ctx } = t, vu = t.vu
  ctx.passers?.(false)
  const eau = t.riviere({ surface: EAU, lit, courant: () => ({ x: COURANT, z: 0 }) })
  const M = miroir({ parent: vu ? ctx.root : null, light: vu ? { u: ctx.game.celMat.uniforms } : null, surface: EAU, base: () => { const p = ctx.root?.position; return p ? { x: -p.x, y: -p.y, z: -p.z } : { x: 0, y: 0, z: 0 } } })
  M.lisse = lisse
  M.extra = (met) => {
    // People near the bank only: further away a wall hides their light from the water.
    for (const f of t.b.tous) {
      if (f.eteint || f.p.z < 8 || f.p.z > 40 || !(f.kit === 'lanterne' || f.kit === 'lampe' || f.basse)) continue
      met(f.p.x, f.p.y + hautLampe(f), f.p.z, f.kit === 'lanterne' ? 0.95 : 0.5, f.kit === 'lanterne' ? [1, 0.74, 0.42] : [1, 0.5, 0.18])
    }
    for (const l of t.lampes.all) if (l.feu > 0.05) met(l.x, l.y + 0.2 * l.taille, l.z, 0.85 * l.feu, [1, 0.58, 0.22])
  }
  // Rings under whoever wades.
  let bat = 0
  const p = { update(dt, time) {
    if ((bat -= dt) < 0) {
      bat = 0.16
      const f = t.b.tous[(t.b.tous.length * t.hasard()) | 0]
      if (f && f.mouille > 0.1 && (f.v > 0.3 || f.nage)) M.rond(f.p.x, f.p.z, 0.5)
    }
    M.update(dt, time)
  }, clear: () => M.clear() }
  t.props.add(p)
  const duck = canard ? canardier(t, M, ...canard) : null
  return { eau, M, canard: duck, pied: (x, z) => M.rond(x, z, 0.55) }
}

// The duck has a character and no opinion. It eats, looks at what falls, dives
// under a volley and comes back a metre further. It is never hurt.
export function canardier(t, M, x, z) {
  const g = t.vu ? leCanard(t.ctx.root, t.ctx.game.celMat) : null
  const d = {
    x, z, x0: x, z0: z, yaw: 1.9, etat: 'nage', t: 0, plonge: 0, penche: 0, tete: 0, haut: 0, mange: true, vu: true, regard: null,
    regarde(p, s = 1.6) { d.regard = p, d.etat = 'regarde', d.t = s },
    plongeon() { if (d.etat !== 'plonge') d.etat = 'plonge', d.t = 2.1, M.rond(d.x, d.z, 1), t.son.plouf?.(loin(), 0.3) },
    crie(k = 1) { t.son.canard?.(loin(), k), d.haut = 1 },
    va(u, w) { d.x0 = u, d.z0 = w },
    update(dt, time) {
      d.t -= dt
      const turn = (a) => (d.yaw += Math.atan2(Math.sin(a - d.yaw), Math.cos(a - d.yaw)) * (1 - Math.exp(-dt * 2.4)))
      if (d.t <= 0) {
        if (d.etat === 'plonge') d.x = d.x0 + 1.1 * (t.hasard() - 0.5) * 2, d.z = d.z0 + 0.7 * (t.hasard() - 0.5), M.rond(d.x, d.z, 0.9)
        const r = t.hasard()
        d.etat = d.mange && r < 0.55 ? 'mange' : r < 0.8 ? 'nage' : 'toilette'
        d.t = d.etat === 'mange' ? 1.3 : 1.4 + 2 * t.hasard()
        if (d.etat === 'nage') d.cap = Math.atan2(-(d.x0 + 0.6 * (t.hasard() - 0.5) - d.x), -(d.z0 + 0.6 * (t.hasard() - 0.5) - d.z))
      }
      const loinDeChezLui = Math.hypot(d.x - d.x0, d.z - d.z0)
      let v = 0
      if (d.etat === 'regarde' && d.regard) turn(Math.atan2(d.x - d.regard.x, d.z - d.regard.z))
      else if (loinDeChezLui > 0.5 && d.etat !== 'plonge') turn(Math.atan2(d.x - d.x0, d.z - d.z0)), v = Math.min(0.75, loinDeChezLui)
      else if (d.etat === 'nage') turn(d.cap ?? 0), v = 0.1
      d.x -= Math.sin(d.yaw) * v * dt
      d.z -= Math.cos(d.yaw) * v * dt
      if ((d.ride = (d.ride ?? 0) - dt * (0.5 + v * 2)) < 0) d.ride = 0.9, d.etat !== 'plonge' && M.rond(d.x + 0.16 * Math.sin(d.yaw), d.z + 0.16 * Math.cos(d.yaw), 0.3)
      const k = (a, b, s) => a + (b - a) * (1 - Math.exp(-dt * s))
      d.plonge = k(d.plonge, d.etat === 'plonge' ? 1 : 0, d.etat === 'plonge' ? 9 : 14)
      d.tete = k(d.tete, d.etat === 'mange' ? 1 : 0, 7)
      d.haut = k(d.haut, 0, 1.6)
      if (!g) return
      g.visible = d.vu && d.plonge < 0.9
      g.position.set(d.x, EAU + 0.012 * Math.sin(time * 2.1) - 0.5 * d.plonge ** 2, d.z)
      g.rotation.set(-0.5 * d.plonge - 0.1 * d.tete, d.yaw, 0.03 * Math.sin(time * 1.7), 'YXZ')
      const tt = d.etat === 'toilette' ? 1 : 0
      g.tete.rotation.set(-1.75 * d.tete + 0.3 * d.haut + 0.35 * tt, tt * 1.9 * Math.sin(Math.min(1, d.t) * 1.5) + (d.etat === 'nage' ? 0.35 * Math.sin(time * 0.9) : 0), 0, 'YXZ')
      g.tete.position.y = 0.085 - 0.03 * d.tete + 0.012 * d.haut
    },
    clear() { g?.removeFromParent(), g?.traverse((o) => o.geometry?.dispose()) },
  }
  const loin = () => { const h = t.hero(); return Math.hypot(h.x - d.x, h.z - d.z) }
  t.props.add(d)
  return d
}

// A crowd on its bank. `rangs` files deep, towards the streets behind.
const KITS_N = ['lance', 'lance', 'faux', 'maillet', 'baton', 'sabre'], KITS_S = ['lance', 'baton', 'hachoir', 'maillet', 'lance', 'faux']
export function armee(t, camp, { n = 40, x0 = camp ? 64.5 : 62.5, x1 = camp ? 82.5 : 82.5, lumiere = camp ? 0.7 : 0.5, kit = null, recul = 0, yaw = camp ? NORD : SUD } = {}) {
  const { b, hasard: h } = t, ville = villes(t.ctx)[camp ? 'sud' : 'nord'].nom, gens = [], cols = Math.max(1, Math.round((x1 - x0) / 1.18)), way = camp ? 1 : -1
  let restent = Math.round(n * lumiere)
  // Places of the lanes, the nearest to the river first.
  const lanes = RUELLES[camp].filter(([c]) => c > x0 - 13 && c < x1 + 9).flatMap(([c, w]) => Array.from({ length: 8 }, (_, k) => (w > 1 ? [-0.62, 0.62] : [0]).map((s) => [c + s * w, (camp ? 33.4 : 13.6) + way * 1.15 * k])).flat()).sort((a, b) => way * (a[1] - b[1]))
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = (i / cols) | 0, devant = r < 2 && !recul
    let x = x0 + (x1 - x0) * ((c + 0.5 * (r % 2) + 0.25) / cols) + 0.35 * (h() - 0.5), z = (camp ? RIVE_S : RIVE_N) + way * (r * 1.05 + 0.25 * h())
    if (!devant) while (lanes.length) { [x, z] = lanes.shift(); if (!b.tous.some((f) => Math.hypot(f.p.x - x, f.p.z - z) < 0.75)) break }
    if (!devant) x += 0.4 * (h() - 0.5), z += 0.3 * (h() - 0.5)
    // Where the quay is narrow the first rank gives its toes to the water.
    const mur = facade(camp, x), jeu = way * (mur - z) - (devant && r === 0 ? 0.72 : 0)
    if (jeu < 0) z += way * (jeu - 0.05 * h())
    // Lights are spread along the first two ranks, one every other person.
    const clair = restent > 0 && (i * lumiere) % 1 < lumiere
    if (clair) restent--
    const extra = ['foulard', ...HABITS[ville].filter(() => h() < 0.5)]
    if (camp && clair) extra.push('ceinture')
    const f = b.recrute({ camp, x, z, yaw: yaw + 0.25 * (h() - 0.5), kit: kit ?? (!camp && clair ? 'lanterne' : (camp ? KITS_S : KITS_N)[(h() * 6) | 0]), extra, couleur: TISSUS[camp] })
    f.basse = !!camp && clair
    f.etat = 'garde'
    f.rang = r
    gens.push(f)
  }
  return gens
}
export function nous(t, list) {
  return list.map(([x, z, yaw, kit = 'libre', o = {}]) => {
    const f = t.b.recrute({ camp: 2, x, z, yaw, kit, extra: ['foulard'], couleur: TISSUS[2], ...o })
    f.etat = 'garde'
    return f
  })
}
// People of the story who exist in the crowd: always the same face and clothes.
export const GENS = {
  heita: { nom: 'Heita' },
  gorobei: { nom: 'Gorobei' },
  yaichi: { nom: 'Yaichi' },
  mineko: { nom: 'Mineko' },
  michio: { nom: 'Michio' },
  otose: { nom: 'Otose' },
  hatsuno: { nom: 'Hatsuno', camp: 0, kit: 'lanterne' },
  tokumatsu: { nom: 'Tokumatsu', camp: 0, kit: 'baton' },
  archer: { nom: 'Un archer', camp: 0, kit: 'arc', couleur: MOUTARDE },
  yaeko: { nom: 'Yaeko', camp: 0 },
  grand: { nom: 'Un grand du nord', camp: 0 },
  masuo: { nom: 'Masuo', camp: 1, kit: 'baton' },
  tsuneo: { nom: 'Tsuneo', camp: 1 },
  gars: { nom: 'Un gars du sud', camp: 1 },
}
export function quelqu_un(t, qui, x, z, yaw, more = {}) {
  const { nom, camp = 2, kit = 'libre', couleur = TISSUS[camp] } = GENS[qui]
  const f = t.b.recrute({ camp, x, z, yaw, kit, body: CORPS[qui], size: 1, habits: {}, nom, extra: ['foulard', ...(qui === 'masuo' ? ['ceinture'] : [])], couleur, ...more })
  f.etat = 'garde'
  f.basse = qui === 'masuo'
  return f
}

// A boat that really floats: it rocks, answers what touches it, and leaves rings.
// The six Rinô takes across, and where she has put them: along, side, gesture, heading.
export const ABORD = [['yaichi', 0.95, -0.55, 'couche', OUEST], ['mineko', 0.95, 0.55, 'couche', OUEST], ['grand', -1.25, 0, 'couche', OUEST], ['michio', 2.45, -0.5, 'assis', SUD], ['yaeko', 2.4, 0.55, 'assis', NORD], ['tsuneo', -2.75, 0.55, 'assis', NORD]]
export function bateau(t, M, { x, z, yaw = 0, seed = 1, table = false, teinte = 0x2f5f6b, equipage = 0, camp = 0, avec = null }) {
  const g = t.vu ? barque(t.ctx.root, t.ctx.game.celMat, { teinte, seed, table }) : null
  const o = {
    x, z, yaw, vx: 0, vz: 0, g, roulis: 0, w: 0, tangue: 0, coule: 0, gens: [], phase: seed * 1.7, vu: true,
    secoue(k) { o.w += k },
    // Somewhere on the boat, in world metres: side to the right, along towards the bow.
    lieu(side, along, up = 0.1) {
      const c = Math.cos(o.yaw), s = Math.sin(o.yaw)
      return { x: o.x + side * c - along * s, y: EAU + up - o.coule + o.roulis * -side * 0.9, z: o.z - side * s - along * c }
    },
    update(dt, time) {
      o.x += o.vx * dt
      o.z += o.vz * dt
      o.w += (-o.roulis * 26 - o.w * 2.1) * dt
      o.roulis += o.w * dt
      if ((o.ride = (o.ride ?? 0.3 * seed) - dt * (0.6 + Math.hypot(o.vx, o.vz))) < 0) o.ride = 0.8, M.rond(...((p) => [p.x, p.z])(o.lieu(0, 2.3)), 0.45)
      const y = EAU + 0.02 * Math.sin(time * 1.5 + o.phase) - o.coule
      for (const m of o.gens) {
        const p = o.lieu(m.cote, m.long, m.haut ?? 0.1)
        m.f.p.set(p.x, p.y, p.z)
        m.f.gy = p.y
        m.f.yaw = o.yaw + (m.tour ?? 0)
      }
      if (!g) return
      g.visible = o.vu
      g.position.set(o.x, y, o.z)
      g.rotation.set(0.015 * Math.sin(time * 1.1 + o.phase) + o.tangue, o.yaw, o.roulis + 0.02 * Math.sin(time * 1.3 + o.phase * 2), 'YXZ')
    },
    clear() { g?.removeFromParent(), g?.traverse((m) => m.geometry?.dispose()) },
  }
  for (let i = 0; i < equipage; i++) {
    const f = i === 2 && avec ? quelqu_un(t, avec, x, z, yaw, { kit: 'libre' }) : t.b.recrute({ camp, x, z, yaw, kit: i < 2 ? 'rame' : 'libre', extra: ['foulard', ...(i === 2 ? ['chapeau'] : [])], couleur: TISSUS[camp] })
    f.etat = 'scene'
    f.solide = false
    f.sec = true
    o.gens.push({ f, cote: [-0.3, 0.3, 0, 0][i] ?? 0, long: [-0.5, -0.5, 1.2, 0.5][i] ?? 0 })
  }
  t.props.add(o)
  return o
}

export const haut = (t, [x, h, z]) => ({ x, y: t.sol(x, z) + h, z })
// The hero in the open: the game moves them, our body wears the pose.
export function heros(t) {
  const h = t.hero(), d = double(t, 'hero', h.x, h.z, h.yaw)
  d.porte = () => { const h = t.hero(); return { x: h.x, y: h.y, z: h.z, yaw: h.yaw, v: h.speed ?? 0 } }
  return d
}
// A light that nobody carries: what a splash or a flame gives to the street.
export function lueur(t, x, y, z, force = 1, life = 1.2) {
  const l = t.lampes.pose({ x, y, z, taille: 0.001, feu: 0.02, force })
  l.but = 1
  t.apres(life * 0.35, () => (l.but = 0))
  t.apres(life, () => l.clear())
  return l
}
