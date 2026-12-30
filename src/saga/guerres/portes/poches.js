import { DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import { Batch, CLOTH, GOLD, METAL, TAU, V, WOOD, array, cos, sin, tint } from '../../../geo.js'
import { MINEUR, RONDE } from '../armee/lanternes.js'
import { dalles, grandeVoile } from '../armee/siege.js'
import { parapluie } from '../armee/toile.js'
import { VILLES, choix, habitant } from './lieu.js'
import { gant } from './objets.js'

// The cities that turned round, once they are lost in three hundred people like
// everybody else. Each of them keeps two metres of air where it stands, with
// what it brought for the war, and catches one arm by itself. When nobody chose
// anything over there, the thing came alone: people walk around it.
const { PI, hypot, atan2, max } = Math
const wave = (i) => 0.5 + 0.5 * sin(i * 12.9898 + 4.1)
export const POCHES = { suna: { x: -7.2, z: 147.2 }, iwa: { x: -6.9, z: 142.2 }, kumo: { x: 6.9, z: 142.2 }, kiri: { x: 7.2, z: 147.2 }, ame: { x: 0.2, z: 152.2 } }
const AIR = 2, SEUL = 1.2
const garde = (t, g) => (t.props.add({ update() {}, clear() { g.removeFromParent(), g.traverse((o) => { o.geometry?.dispose(), o.userData.moi && o.material.dispose() }) } }), g)
const pose = (t, b, x = 0, y = 0, z = 0) => { const g = new Group(); if (t.vu) b.mesh(g, t.ctx.game.celMat), g.position.set(x, y, z), t.ctx.root.add(g); return garde(t, g) }

// Where each of them stands around the hole, and which way he looks.
const autour = (o, dehors) => { for (const g of o.a.gens) g.regard = dehors ? { x: g.ancre.x * 2 - o.x, z: g.ancre.z * 2 - o.z } : g.regard }

const SCENES = {
  // Eight panes of blue glass held flat over the heads: a roof one can see through.
  'suna.foule'(t, o, y) {
    const b = new Batch(), n = 8
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * TAU) / n, r = 1.62
      b.place(r * sin(a), 2.12 + 0.04 * wave(i), r * cos(a), [0, a, 0], () => b.place(0, 0, 0, [0.2, 0, 0], () => {
        for (const s of [-1, 1]) b.box(s * 0.6, 0, 0, 0.045, 0.05, 1.06, tint(0x4a4038, 0.9 + 0.2 * wave(i + s)), 0.01, METAL), b.box(0, 0, s * 0.52, 1.24, 0.05, 0.045, tint(0x4a4038, 0.95), 0.01, METAL)
      }))
    }
    const g = pose(t, b, o.x, y, o.z)
    if (t.vu) for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * TAU) / n, r = 1.62, m = new Mesh(new PlaneGeometry(1.18, 1.02), new MeshBasicMaterial({ color: 0x3f8fd0, transparent: true, opacity: 0.34 + 0.12 * wave(i * 3), depthWrite: false, side: DoubleSide })), h = new Group()
      m.userData.moi = true
      m.rotation.x = 0.2 - PI / 2
      h.position.set(r * sin(a), 2.12 + 0.04 * wave(i), r * cos(a)), (h.rotation.y = a), h.add(m), g.add(h)
    }
    o.F.gens.length && o.a.gens.forEach((q) => { q.enroute = false, o.F.geste(q, 'porteHaut', { fade: 0.3, speed: 0.0001, at: 0 }) })
    t.lampes.pose({ sorte: RONDE, x: o.x, y: y + 1.2, z: o.z, taille: 0.7, feu: 1, force: 1.2, rang: 0.5 })
  },
  // People who dig wells know one thing about being tight: back to back, and nobody falls.
  'suna.familles'(t, o, y) {
    autour(o, true)
    const b = new Batch()
    for (let k = 0; k < 4; k++) b.pipe(array(29, (i) => { const a = (i * TAU) / 28; return V((0.5 - 0.025 * k) * sin(a) + 0.02 * k, 0.05 + 0.085 * k, (0.5 - 0.025 * k) * cos(a)) }), 0.046, tint(0xb79a62, 0.8 + 0.2 * wave(k)), CLOTH, 7)
    b.lathe(0, 0, 0, [[0.02, 0.02], [0.02, 0.19], [0.36, 0.23], [0.37, 0.215], [0.08, 0.17], [0.07, 0.01]], (i, j) => tint(0x8a6238, 0.82 + 0.2 * wave(i * 5)), WOOD, 14)
    for (const h of [0.09, 0.29]) b.lathe(0, h, 0, [[-0.02, 0.2 + 0.1 * h], [-0.018, 0.21 + 0.1 * h], [0.018, 0.21 + 0.1 * h], [0.02, 0.2 + 0.1 * h]], 0x54504a, METAL, 14)
    pose(t, b, o.x, y, o.z)
  },
  'suna.seul'(t, o, y) {
    const b = new Batch()
    b.ball(0, 0.13, 0, 0.13, 0.13, 0.13, 0x3f8fd0, GOLD, 18), b.ball(0.04, 0.19, 0.05, 0.035, 0.03, 0.035, 0xd8ecff, GOLD, 8)
    b.pipe([V(0, 0.25, 0), V(0.03, 0.34, 0.02), V(0.16, 0.2, 0.12), V(0.3, 0.02, 0.1), V(0.52, 0.015, -0.06)], 0.006, 0xe6cf9a, CLOTH, 5)
    pose(t, b, o.x, y, o.z)
    t.lampes.pose({ x: o.x, y: y + 0.35, z: o.z, taille: 0.001, feu: 1, force: 0.8 })
  },
  // Lamps on the ground, so that people see where their feet are.
  'iwa.ouvrir'(t, o, y) { for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6 + 0.3; t.lampes.pose({ sorte: MINEUR, x: o.x + 1.25 * sin(a), y, z: o.z + 1.25 * cos(a), yaw: a, taille: 1.1, feu: 1, force: i % 3 ? 0 : 1.2, rang: 0.5 }) } },
  // The slabs of the wall of names, planted on the side the swell comes from.
  'iwa.graver'(t, o, y) {
    if (t.vu) garde(t, dalles(t.ctx.root, t.ctx.game.celMat, { lieux: array(5, (i) => { const a = -0.75 + 0.62 * (i - 2) * 0.92; return { x: o.x + 1.5 * sin(a), y, z: o.z + 1.5 * cos(a), yaw: a + PI } }) }))
    t.lampes.pose({ sorte: MINEUR, x: o.x + 0.3, y, z: o.z - 0.2, taille: 1.1, feu: 1, force: 1 })
  },
  'iwa.seul'(t, o, y) { t.lampes.pose({ sorte: MINEUR, x: o.x, y, z: o.z, yaw: 0.7, taille: 1.3, feu: 1, force: 1.1 }) },
  // Every left glove they own on one rope, shoulder high: hold the glove, you hold the next one.
  'kumo.avant'(t, o, y) {
    const b = new Batch(), r = AIR - 0.12, n = 12
    b.pipe(array(49, (i) => { const a = (i * TAU) / 48; return V(r * sin(a), 1.16 - 0.05 * Math.abs(sin((a * n) / 2)), r * cos(a)) }), 0.017, 0xd2bd8c, CLOTH, 6)
    const g = pose(t, b, o.x, y, o.z)
    if (t.vu) for (let i = 0; i < n; i++) { const a = (i * TAU) / n, q = gant(t.ctx.game.celMat, -1); q.position.set(r * sin(a), 1.12, r * cos(a)), q.rotation.set(0, a + PI / 2, 0), q.scale.setScalar(1.35), g.add(q) }
  },
  // Four ropes from the balcony of the gate to one ring: it cannot be pushed anywhere.
  'kumo.apres'(t, o, y) {
    const b = new Batch(), r = AIR - 0.12
    b.pipe(array(41, (i) => { const a = (i * TAU) / 40; return V(r * sin(a), 1.1, r * cos(a)) }), 0.024, 0xd2bd8c, CLOTH, 7)
    for (let i = 0; i < 4; i++) {
      const a = 0.5 + (i * TAU) / 4, p = V(r * sin(a), 1.1, r * cos(a)), q = V(3.1 + 1.3 * i - o.x, 11.3, 139.1 - o.z)
      b.pipe(array(13, (j) => { const k = j / 12; return V(p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k - 0.5 * sin(PI * k), p.z + (q.z - p.z) * k) }), 0.02, tint(0xd2bd8c, 0.86 + 0.2 * wave(i)), CLOTH, 6)
      b.ball(p.x, p.y, p.z, 0.05, 0.05, 0.05, 0xb79a55, CLOTH, 8)
    }
    pose(t, b, o.x, y, o.z)
  },
  'kumo.seul'(t, o, y) {
    if (!t.vu) return
    const g = garde(t, gant(t.ctx.game.celMat, -1))
    g.position.set(o.x, y + 0.05, o.z), g.rotation.set(PI / 2, 0.4, 0, 'YXZ'), g.scale.setScalar(1.5), t.ctx.root.add(g)
  },
  // The harbour chain, closed on itself, at the height of the hands.
  'kiri.quai'(t, o, y) {
    const b = new Batch(), r = AIR - 0.12, n = Math.round((TAU * r) / 0.27)
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n
      b.place(r * sin(a), 0.98 + 0.03 * sin(a * 5), r * cos(a), [0, a + PI / 2, i % 2 ? PI / 2 : 0.1], () => b.pipe(array(13, (q) => { const u = (q * TAU) / 12; return V(0.056 * Math.sign(cos(u)) * Math.abs(cos(u)) ** 0.8, 0, 0.155 * sin(u)) }), 0.023, (q, u) => tint(0x747b80, 0.78 + 0.26 * wave(i * 3 + q) + 0.05 * u), METAL, 6))
    }
    pose(t, b, o.x, y, o.z)
  },
  // Two moorings of the Aigrette, from the foot of her mast. The sail is still up there.
  'kiri.large'(t, o, y) {
    const b = new Batch(), r = AIR - 0.12, m = { x: 12.7 - o.x, z: 145.4 - o.z }
    b.pipe(array(41, (i) => { const a = (i * TAU) / 40; return V(r * sin(a), 1.02, r * cos(a)) }), 0.04, 0xc7b483, CLOTH, 8)
    for (const s of [-1, 1]) {
      const a = atan2(m.x, m.z) + 0.7 * s, p = V(r * sin(a), 1.02, r * cos(a)), q = V(m.x, 1.7 + 0.3 * s, m.z)
      b.pipe(array(11, (j) => { const k = j / 10; return V(p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k - 0.18 * sin(PI * k), p.z + (q.z - p.z) * k) }), 0.034, tint(0xc7b483, 0.9 + 0.1 * s), CLOTH, 8)
      for (let k = 0; k < 3; k++) b.ball(p.x, p.y, p.z, 0.075 - 0.01 * k, 0.05 + 0.02 * k, 0.07, 0xb09c68, CLOTH, 9)
    }
    pose(t, b, o.x, y, o.z)
    if (t.vu) { const v = grandeVoile(t.ctx.root, t.ctx.game.celMat), g = v.g ?? v; g.position.set(12.7, t.sol(12.7, 145.4), 145.4), g.rotation.set(0, 2.3, 0), garde(t, g) }
  },
  // The copper horn she shouts in. She is not here: she said so herself.
  'kiri.seul'(t, o, y) {
    const b = new Batch()
    b.place(0, 0.17, 0, [PI / 2 - 0.12, 0, 0.5], () => { b.lathe(0, 0, 0, [[-0.42, 0.035], [-0.4, 0.05], [-0.36, 0.036], [0.1, 0.08], [0.34, 0.15], [0.42, 0.2], [0.43, 0.205], [0.42, 0.185], [0.1, 0.07], [-0.3, 0.025]], (i, j) => tint(0xb4703a, (j > 6 ? 0.5 : 0.92) + 0.1 * wave(i)), GOLD, 20), b.pipe([V(0.07, -0.2, 0), V(0.16, -0.12, 0), V(0.16, 0.04, 0), V(0.08, 0.1, 0)], 0.013, 0x54504a, METAL, 6) })
    pose(t, b, o.x, y, o.z)
    t.lampes.pose({ x: o.x + 0.3, y: y + 0.5, z: o.z + 0.3, taille: 0.001, feu: 1, force: 0.7 })
  },
  // Ten umbrellas with their backs turned to the crowd.
  'ame.dire'(t, o, y) {
    for (let i = 0; i < 9; i++) {
      const a = (i * TAU) / 9, x = o.x + 1.32 * sin(a), z = o.z + 1.32 * cos(a), f = habitant(t, 4, x, z, a + PI, { presse: true, kit: 'parapluie' }), g = o.F.ajoute(f)
      if (!g) continue
      Object.assign(g, { ancre: { x, z }, dedans: o.a, lourd: 0.2, regard: { x: o.x + 5 * sin(a), z: o.z + 5 * cos(a) } })
    }
    t.lampes.pose({ x: o.x, y: y + 1.5, z: o.z, taille: 0.001, feu: 1, force: 1.3, rang: 0.5 })
  },
  // The water of the ditch, up to the ankles. Nobody pushes with cold feet.
  'ame.taire'(t, o, y) {
    t.marque({ kind: 3, x: o.x, z: o.z, y: y + 0.02, w: 5.6, d: 5.2, colour: 0x2f6f96, value: 1, force: 0.75 })
    const b = new Batch()
    // Her watch hangs from the handle of somebody else's umbrella, planted in the middle.
    b.lathe(0, 0, 0, [[-0.05, 0.012], [1.5, 0.012], [1.52, 0.02], [1.6, 0.018], [1.62, 0.003]], 0x3a2c55, WOOD, 10)
    b.place(0.09, 1.3, 0, [PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[-0.012, 0.01], [-0.012, 0.055], [0.012, 0.058], [0.014, 0.045], [0.014, 0.002]], (i, j) => (j > 2 ? 0xf2ead6 : 0xc9a45a), GOLD, 18))
    b.pipe([V(0, 1.5, 0), V(0.05, 1.44, 0), V(0.09, 1.36, 0)], 0.005, 0xc9a45a, GOLD, 5)
    pose(t, b, o.x, y, o.z)
    t.lampes.pose({ x: o.x, y: y + 1.7, z: o.z, taille: 0.001, feu: 1, force: 1.1, rang: 0.5 })
  },
  'ame.seul'(t, o, y) {
    if (t.vu) { const p = parapluie(t.ctx.root, t.ctx.game.celMat, { teinte: 0xa98ce0, bande: 0x5a4a78, ourlet: 0x3a2c55, clair: true }); p.ouvert = 1, p.g.position.set(o.x + 0.25, y + 0.42, o.z), p.g.rotation.set(1.95, 0.5, 0, 'YXZ'), t.props.add({ update() {}, clear: () => p.clear() }) }
    t.lampes.pose({ x: o.x, y: y + 0.5, z: o.z, taille: 0.001, feu: 1, force: 0.9 })
  },
}
// What is said there: when an arm is caught, or when one walks by.
const DIT = {
  'suna.foule': [['neri', 'Dessous ! C’est du verre, pas une porte ! On passe dessous et on ne touche à rien !', { mood: 'colère' }]],
  'suna.familles': [['kanbei', 'Dos à dos, madame. Au fond d’un puits, on tient comme ça. Voilà. Vous pesez, je pèse.']],
  'suna.seul': [['Une voix', 'Il y a une bille bleue par terre. — Et alors ? — Et alors personne ne marche dessus.']],
  'iwa.ouvrir': [['gora', 'Regardez vos pieds ! Pas la porte, vos pieds ! On vous les éclaire, ce n’est pas pour rien !', { mood: 'joie' }]],
  'iwa.graver': [['dogo', 'Poussez contre eux. Ça ne les dérange plus. Ils seraient même contents de servir.', { mood: 'peine' }]],
  'iwa.seul': [['Une voix', 'Qui a posé une lampe là ? — Je ne sais pas. J’ai failli dire merci.']],
  'kumo.avant': [['tokuji', 'Le gauche. Le, le gauche. Tu enfiles, tu serres celui d’à côté. C’est tout, notre technique.', { mood: 'joie' }]],
  'kumo.apres': [['yasuke', 'La corde ne va nulle part. Tenez-la, et vous non plus.']],
  'kumo.seul': [['Une voix', 'Un gant gauche. Quelqu’un doit avoir froid d’un seul côté.']],
  'kiri.quai': [['gennai', 'Ne tirez pas sur ma chaîne. Appuyez-vous. Elle a retenu des bateaux qui avaient plus envie que vous.']],
  'kiri.large': [['compas', 'C’est une amarre. On ne pousse pas une amarre, on attend la marée avec.', { mood: 'ruse' }]],
  'kiri.seul': [['Une voix', 'C’est le porte-voix d’Osen. — Elle est où ? — Chez elle. On l’entendait quand même.']],
  'ame.dire': [['sanae', 'Tournez-leur le dos, à tous. Gentiment. Un parapluie, c’est poli des deux côtés.']],
  'ame.taire': [['shizu', 'Vous avez les pieds dans l’eau, monsieur. Personne ne se bouscule les pieds dans l’eau. J’ai chronométré.']],
  'ame.seul': [['Une voix', 'Un parapluie ouvert, et pas de nom sur le manche. — Alors il est à tout le monde. — Alors on fait le tour.']],
}

export function poches(t, F) {
  const { ctx, vu } = t
  return VILLES.map((v, k) => {
    const c = choix(ctx, v.id), cle = SCENES[`${v.id}.${c}`] ? `${v.id}.${c}` : v.id + '.seul', seul = cle.endsWith('.seul'), { x, z } = POCHES[v.id]
    const a = F.rond(x, z, { but: seul ? SEUL : AIR, vite: 9 })
    a.r = a.but
    // `libre`: it can still catch one arm, as far as `portee`. A thing without its people has shorter arms.
    return { v, k, a, x, z, cle, F, seul, choix: c, libre: true, portee: seul ? 2.8 : 4, dit: DIT[cle], vu: false }
  })
}
// Once the crowd has settled: arms link around those who chose, and the thing is there.
export function dresse(t, o) {
  if (!o.seul) {
    o.a.prend(AIR)
    // On the open side there was nobody: those are their own people, who came together.
    for (const s of o.a.vides) {
      const g = o.F.ajoute(habitant(t, o.k, s.x, s.z, atan2(s.x - o.x, s.z - o.z), { presse: true, kit: 'libre' }))
      if (g) Object.assign(g, { rond: o.a, ancre: s, regard: { x: o.x, z: o.z }, lourd: 0.22 }), o.a.gens.push(g)
    }
  }
  const y = t.sol(o.x, o.z)
  SCENES[o.cle](t, o, y)
  // The side of the mountains and the harbour has no flame of its own.
  if (o.v.id === 'kumo' || o.v.id === 'kiri' && !o.seul) t.lampes.pose({ x: o.x - 0.4, y: y + 1.5, z: o.z, taille: 0.001, feu: 1, force: 1, rang: 0.5 })
}
// Which city somebody belongs to when he stands next to its banner.
export const voisin = (x, z) => { const i = VILLES.findIndex((v) => hypot(POCHES[v.id].x - x, POCHES[v.id].z - z) < 2.7); return i < 0 ? null : max(0, i) }
