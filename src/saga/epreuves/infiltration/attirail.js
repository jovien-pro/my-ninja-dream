// What changes from one town to the next: the animal that outranks the guards,
// what the loud one bangs on, what falls from the roof, and the box that rings.
// Every table answers to the same calls, so the phases never know which is which.
import { V, PI, TAU, tint, WOOD, CLOTH, METAL, LIGHT, STONE, GOLD, LEAF } from '../../../geo.js'
import { build, glow, troop } from '../action/props.js'
import { batterie, caisseAlarme, oie, rondins } from './decor.js'

const bois = 0x7a4d2a, sombre = 0x4a2f1e, fer = 0x474c55, cuivre = 0xb87333, laiton = 0xe8c25a, creme = 0xf0e2c0, corde = 0xc9b27c
const wild = (i) => { const s = Math.sin(i * 91.7 + 4.3) * 43758.5453; return s - Math.floor(s) }
const arc = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n))

// ---- Animals ---------------------------------------------------------------
// One walk for all of them: legs in turn, a neck that stretches when it doubts
// somebody, and a head thrown back when it has something to say.
function bete(g, cou, pattes, { allure = 7, tangage = 0.09, etire = 0.35, broute = 0 } = {}) {
  g.rotation.order = 'YXZ'
  let pas = 0, tendu = 0, cri = 0
  return {
    root: g,
    crie() { cri = 1 },
    show(v) { g.visible = v },
    pose(p, yaw, vitesse, dt, time, alerte) {
      const va = Math.min(1, vitesse)
      pas += vitesse * dt * allure
      cri = Math.max(0, cri - dt * 1.6)
      tendu += ((alerte ? 1 : 0) - tendu) * (1 - Math.exp(-dt * 9))
      g.position.set(p.x, p.y, p.z)
      g.rotation.set(0, yaw, tangage * Math.sin(pas) * va)
      pattes.forEach((q, i) => (q.rotation.x = 0.6 * Math.sin(pas + (i === 1 || i === 2 ? PI : 0)) * va))
      cou.scale.y = 1 + etire * tendu + 0.12 * Math.sin(cri * 26) * cri
      // Birds nod at every step. A goat looks for something to eat.
      const tete = broute ? -broute * Math.max(0, Math.sin(time * 0.55)) * (1 - va) : 0.16 * Math.sin(pas * 2) * va
      cou.rotation.x = 0.35 * cri + (tete + 0.08 * Math.sin(time * 2.1)) * (1 - tendu)
      cou.rotation.y = 0.35 * Math.sin(time * 0.9) * (1 - tendu)
    },
  }
}
// A round bird on short legs. `o`: colours, neck, tail, comb, and what it wears.
function volaille(parent, mat, o) {
  const { corps, aile, tete = corps, bec, patte = bec, cou: long = 0.08, gros = 1, taille = 1.35 } = o
  const g = build(parent, mat, {}, (b) => {
    b.ball(0, 0.3, 0.02, 0.15 * gros, 0.15 * gros, 0.24, (i, j) => tint(corps, 0.92 + 0.14 * wild(i + j * 7)), LEAF, 18)
    for (const s of [-1, 1]) {
      b.ball(s * 0.135 * gros, 0.33, 0.05, 0.04, 0.1, 0.2, aile, LEAF, 12)
      for (let i = 0; i < 3; i++) b.pipe([V(s * 0.15 * gros, 0.35 - i * 0.03, 0.04), V(s * 0.135 * gros, 0.34 - i * 0.035, 0.2), V(s * 0.075, 0.35 - i * 0.03, 0.33 - i * 0.03)], [0.028, 0.025, 0.006], tint(aile, 0.78 + 0.1 * i), LEAF, 6)
    }
    if (o.panache) for (let i = -3; i <= 3; i++) b.pipe([V(0, 0.36, 0.18), V(i * 0.025, 0.49, 0.29), V(i * 0.045, 0.62 - 0.02 * i * i, 0.33)], [0.042, 0.035, 0.007], tint(aile, 0.8 + 0.07 * (i + 3)), LEAF, 6)
    else {
      b.pipe([V(0, 0.3, 0.2), V(0, 0.33, 0.32), V(0, 0.34, 0.39)], [0.08, 0.05, 0.01], aile, LEAF, 8)
      b.pipe([V(0, 0.36, 0.28), V(0, 0.42, 0.33), V(0, 0.4, 0.3)], [0.02, 0.014, 0.004], tete, LEAF, 6)
    }
    o.porte?.(b)
  })
  const haut = 0.13 + long, cou = build(g, mat, { x: 0, y: 0.33, z: -0.15 }, (b) => {
    b.pipe([V(0, -0.03, 0.03), V(0, 0.1, -0.07), V(0, 0.1 + long * 0.6, -0.06), V(0, haut, -0.07)], [0.1 * gros, 0.07, 0.05, 0.05], o.collier ? corps : tete, LEAF, 12)
    b.ball(0, haut + 0.01, -0.085, 0.056, 0.055, 0.065, tete, LEAF, 14)
    b.pipe([V(0, haut, -0.13), V(0, haut - 0.012, -0.18), V(0, haut - 0.02, -0.225)], o.plat ? [0.03, 0.03, 0.022] : [0.026, 0.018, 0.005], bec, LEAF, 8)
    for (const s of [-1, 1]) b.ball(s * 0.044, haut + 0.02, -0.1, 0.012, 0.013, 0.013, 0x111111, METAL, 8)
    if (o.crete) {
      for (let i = 0; i < 4; i++) b.ball(0, haut + 0.065 + 0.014 * (i === 1 || i === 2), -0.045 - i * 0.027, 0.012, 0.034, 0.02, 0xc9342a, LEAF, 8)
      for (const s of [-1, 1]) b.ball(s * 0.019, haut - 0.05, -0.135, 0.012, 0.03, 0.012, 0xc9342a, LEAF, 8)
    }
    if (o.collier) b.lathe(0, haut - 0.075, -0.065, [[0, 0.054], [0.02, 0.054]], o.collier, LIGHT, 14)
    o.coiffe?.(b, haut)
  })
  const pattes = [-1, 1].map((s) => build(g, mat, { x: s * 0.067, y: 0.2, z: 0.02 }, (b) => {
    b.pipe([V(0, 0.02, 0), V(s * 0.004, -0.13, 0.012), V(s * 0.004, -0.18, -0.01)], [0.024, 0.014, 0.013], patte, LEAF, 7)
    if (o.plat) b.face(V(0, -0.188, 0.03), V(-0.06, -0.188, -0.1), V(0, -0.184, -0.12), V(0.06, -0.188, -0.1), patte, LEAF)
    for (const a of [-0.45, 0, 0.45]) b.pipe([V(0, -0.184, 0), V(0.09 * Math.sin(a), -0.19, -0.1)], [0.012, 0.007], patte, LEAF, 5)
  }))
  g.scale.setScalar(taille)
  return bete(g, cou, pattes, { allure: 9, tangage: 0.12, etire: 0.5 })
}
// Ponctuelle, the captain's hen: a watch chain, and never a minute late.
const poule = (parent, mat) => volaille(parent, mat, {
  corps: 0xb4622f, aile: 0x7a3c22, bec: 0xe0a03a, gros: 1.14, crete: true, panache: true,
  porte(b) {
    b.pipe(arc(10, (t) => V(-0.12 + 0.24 * t, 0.29 - 0.07 * Math.sin(t * PI), -0.2 - 0.03 * Math.sin(t * PI))), 0.008, laiton, GOLD, 5)
    b.place(0.03, 0.2, -0.235, [PI / 2 - 0.2, 0, 0], (q) => {
      q.lathe(0, 0, 0, [[-0.012, 0.042], [0.012, 0.042]], laiton, GOLD, 16)
      q.lathe(0, -0.013, 0, [[-0.002, 0.034], [0.002, 0.034]], 0xfaf4e4, LIGHT, 16)
    })
  },
})
// L'Inspecteur: green head, white collar, and a tiny oilskin hat.
const canard = (parent, mat) => volaille(parent, mat, {
  corps: 0xb7aa92, aile: 0x6f5f4a, tete: 0x2f6a55, bec: 0xe3b13a, gros: 1.12, plat: true, collier: 0xf6f2e6, taille: 1.45,
  coiffe(b, haut) {
    b.lathe(0, haut + 0.045, -0.075, [[0, 0.085, 0.1], [0.012, 0.08, 0.094], [0.018, 0.05], [0.06, 0.043], [0.07, 0.02]], 0xe0b030, CLOTH, 18)
    b.lathe(0, haut + 0.064, -0.075, [[0, 0.052], [0.014, 0.051]], 0x3f5a63, CLOTH, 18)
  },
})
// Décret: horns, a beard, an official ribbon with its seal.
function chevre(parent, mat) {
  const laine = 0xe9e2d2, g = build(parent, mat, {}, (b) => {
    b.ball(0, 0.62, 0.05, 0.21, 0.22, 0.4, (i, j) => tint(laine, 0.93 + 0.1 * wild(i + j * 5)), CLOTH, 22, (p, a, j) => p.multiplyScalar(1 + 0.035 * Math.sin(a * 9 + j * 2)))
    b.pipe([V(0, 0.75, 0.42), V(0, 0.88, 0.5), V(0, 0.85, 0.57)], [0.045, 0.036, 0.008], laine, CLOTH, 8)
    // The beard of the belly, in locks.
    for (let i = 0; i < 7; i++) b.pipe([V(0.03 * Math.sin(i * 2.4), 0.45, -0.2 + i * 0.075), V(0.05 * Math.sin(i * 2.4), 0.36 - 0.03 * wild(i), -0.19 + i * 0.075)], [0.05, 0.008], tint(laine, 0.86), CLOTH, 6)
  })
  const cou = build(g, mat, { x: 0, y: 0.7, z: -0.24 }, (b) => {
    b.pipe([V(0, 0, 0.02), V(0, 0.22, -0.18), V(0, 0.32, -0.26)], [0.145, 0.1, 0.09], laine, CLOTH, 14)
    b.ball(0, 0.35, -0.36, 0.085, 0.09, 0.17, laine, CLOTH, 16)
    b.ball(0, 0.31, -0.5, 0.055, 0.05, 0.05, 0xc9a48c, CLOTH, 12)
    b.pipe([V(0, 0.28, -0.42), V(0, 0.14, -0.46), V(0.01, 0.03, -0.44)], [0.036, 0.03, 0.004], 0xd6cbb4, CLOTH, 8)
    for (const s of [-1, 1]) {
      b.pipe([V(s * 0.045, 0.42, -0.28), V(s * 0.07, 0.56, -0.22), V(s * 0.1, 0.64, -0.1), V(s * 0.13, 0.63, 0.01)], [0.028, 0.024, 0.016, 0.004], 0x5b5048, WOOD, 9)
      for (let i = 1; i < 5; i++) b.ball(s * (0.05 + i * 0.012), 0.42 + i * 0.045, -0.28 + i * 0.024, 0.03 - i * 0.002, 0.008, 0.03 - i * 0.002, 0x7a6d62, WOOD, 8)
      b.pipe([V(s * 0.07, 0.38, -0.3), V(s * 0.17, 0.36, -0.28), V(s * 0.21, 0.3, -0.29)], [0.02, 0.034, 0.006], tint(laine, 0.9), CLOTH, 8)
      b.ball(s * 0.074, 0.375, -0.41, 0.017, 0.019, 0.021, 0xd9b23c, GOLD, 9)
      b.box(s * 0.088, 0.375, -0.415, 0.006, 0.008, 0.026, 0x141216, 0, STONE)
    }
    // The ribbon she was given instead of the decree, and its wax.
    b.place(0, 0.12, -0.11, [0.72, 0, 0], (q) => q.lathe(0, 0, 0, [[-0.024, 0.15, 0.158], [0.024, 0.146, 0.154]], 0xb23a2e, CLOTH, 20))
    b.pipe([V(0, 0.07, -0.22), V(-0.03, -0.02, -0.25), V(-0.045, -0.1, -0.24)], [0.02, 0.024, 0.012], 0xb23a2e, CLOTH, 6)
    b.place(0, 0.06, -0.235, [PI / 2 + 0.3, 0, 0], (q) => q.lathe(0, 0, 0, [[-0.012, 0.045], [0.012, 0.04]], 0xd9483a, LIGHT, 14))
  })
  const pattes = [[-1, -0.22], [1, -0.22], [-1, 0.3], [1, 0.3]].map(([s, z]) => build(g, mat, { x: s * 0.11, y: 0.54, z }, (b) => {
    b.pipe([V(0, 0.02, 0), V(s * 0.005, -0.24, 0.02), V(s * 0.005, -0.49, 0)], [0.062, 0.035, 0.028], tint(laine, 0.93), CLOTH, 9)
    b.box(s * 0.005, -0.51, -0.01, 0.062, 0.06, 0.082, 0x3a322e, 0.012, STONE)
  }))
  return bete(g, cou, pattes, { allure: 4.6, tangage: 0.035, etire: 0.12, broute: 0.75 })
}
export const animaux = { oie, poule, canard, chevre }

// ---- What covers a ringing box ----------------------------------------------
// Same contract as the rack of pans: { root, tape(time, force) }.
const portique = (b, { large = 1.4, haut = 1.95, teinte = bois } = {}) => {
  for (const s of [-1, 1]) {
    for (const z of [-0.38, 0.38]) b.pipe([V(s * (large + 0.1), 0, z), V(s * large, haut, 0)], 0.052, teinte, WOOD, 8)
    b.pipe([V(s * (large + 0.06), haut * 0.32, -0.26), V(s * (large + 0.06), haut * 0.32, 0.26)], 0.03, tint(teinte, 0.8), WOOD, 7)
  }
  b.pipe([V(-large - 0.16, haut, 0), V(large + 0.16, haut, 0)], 0.06, tint(teinte, 0.75), WOOD, 9)
  for (const s of [-1, 1]) b.ball(s * (large + 0.18), haut, 0, 0.075, 0.075, 0.075, laiton, GOLD, 10)
}
// Monpei's thunder: sheets of tin with a handle, a painted cloud to hide them.
function theatre(parent, mat, p, yaw) {
  const g = build(parent, mat, { ...p, yaw }, (b) => {
    portique(b, { teinte: 0x8a3f2a, haut: 2.05 })
    const nuage = [[-1.05, 0.2], [-0.62, 0.28], [-0.12, 0.33], [0.4, 0.29], [0.92, 0.22]]
    for (const [x, r] of nuage) b.lathe(x, 2.2, -0.09, [[-r, 0.02, 0.012], [-r * 0.6, r * 0.8, 0.016], [0, r, 0.02], [r * 0.6, r * 0.8, 0.016], [r, 0.02, 0.012]], tint(creme, 0.94 + 0.08 * wild(r * 9)), LIGHT, 20)
    b.pipe([V(0.5, 2.1, -0.14), V(0.3, 1.82, -0.14), V(0.46, 1.84, -0.14), V(0.24, 1.5, -0.14)], [0.03, 0.034, 0.034, 0.006], 0xf2c53d, LIGHT, 5)
  })
  const toles = [-0.92, 0, 0.92].map((x, i) => build(g, mat, { x, y: 1.98, z: 0.03 }, (b) => {
    const h = 1.34 - 0.12 * (i % 2), rows = arc(9, (t) => arc(8, (s) => V((s - 0.5) * 0.62, -0.18 - h * t, 0.035 * Math.sin(s * PI * 2 + t * 5 + i))))
    b.skin(rows, (k, j) => tint(0xa9b0ba, 0.82 + 0.26 * wild(k * 3 + j + i)), METAL, true, false)
    b.skin(rows.map((r) => [...r].reverse()), (k, j) => tint(0x8d949e, 0.82 + 0.2 * wild(k + j)), METAL, true, false)
    for (const s of [-0.24, 0.24]) b.pipe([V(s, 0, 0), V(s, -0.2, 0)], 0.01, corde, CLOTH, 5)
    b.box(0, -0.18, 0, 0.66, 0.05, 0.05, bois, 0.01, WOOD)
    b.pipe([V(-0.12, -0.2 - h, 0), V(-0.12, -0.3 - h, 0.02), V(0.12, -0.3 - h, 0.02), V(0.12, -0.2 - h, 0)], 0.018, sombre, WOOD, 6)
  }))
  return { root: g, tape(time, force) {
    toles.forEach((t, i) => {
      t.rotation.x = force * 0.3 * Math.sin(time * (13 + i * 2) + i * 2)
      t.rotation.y = force * 0.22 * Math.sin(time * (21 + i) + i)
    })
  } }
}
// Daigen's kitchen: three cauldrons a normal person would need a crane for.
function marmites(parent, mat, p, yaw) {
  const g = build(parent, mat, { ...p, yaw }, (b) => {
    portique(b, { large: 1.55, teinte: 0x55656c })
    b.box(1.95, 0.42, 0.1, 0.62, 0.06, 0.5, bois, 0.015, WOOD)
    for (const [x, z] of [[1.7, -0.1], [2.2, -0.1], [1.7, 0.3], [2.2, 0.3]]) b.box(x, 0.2, z, 0.05, 0.4, 0.05, sombre, 0.008, WOOD)
    // The bowls: he says there are fifteen.
    for (let i = 0; i < 12; i++) b.lathe(1.78 + 0.17 * (i % 3), 0.46 + 0.055 * Math.floor(i / 3), 0.02 + 0.08 * wild(i), [[0, 0.04], [0.03, 0.075], [0.06, 0.085]], [0x9fc4cf, 0xe8dcc0, 0xc96a4a][i % 3], CLOTH, 14)
  })
  const pots = [[-0.98, 0.36], [0, 0.44], [0.98, 0.33]].map(([x, r], i) => build(g, mat, { x, y: 1.92, z: 0 }, (b) => {
    const y = -0.62 - r
    b.pipe(arc(12, (t) => V(-r * Math.cos(t * PI), y + r * 0.75 + (0.62 + r * 0.25) * Math.sin(t * PI) * 0.92, 0)), 0.02, fer, METAL, 7)
    b.lathe(0, y - r * 0.55, 0, [[0, r * 0.45], [r * 0.16, r * 0.8], [r * 0.55, r], [r * 1.05, r * 0.96], [r * 1.25, r * 0.88], [r * 1.3, r * 0.98], [r * 1.38, r * 0.96]], i === 1 ? cuivre : 0x4d545e, i === 1 ? GOLD : METAL, 26)
    b.lathe(0, y + r * 0.72, 0, [[0, r * 0.84], [0.01, r * 0.84]], 0xd99a4a, LIGHT, 22)
    // The ladle, long as an oar.
    b.pipe([V(r * 0.3, y + r * 0.5, 0), V(r * 0.75, y + r * 2, -0.12)], [0.028, 0.02], sombre, WOOD, 7)
  }))
  return { root: g, tape(time, force) { pots.forEach((q, i) => (q.rotation.set(force * 0.16 * Math.sin(time * (7 + i) + i), 0, force * 0.34 * Math.sin(time * (8 + i) + i * 2)))) } }
}
// Tokuji's arena: three gongs, red cords, and a score nobody has asked for.
function arene(parent, mat, p, yaw) {
  const g = build(parent, mat, { ...p, yaw }, (b) => {
    portique(b, { large: 1.6, haut: 2.1, teinte: 0x4a4468 })
    b.box(0, 2.42, 0, 1.1, 0.46, 0.06, creme, 0.02, WOOD)
    b.box(0, 2.42, -0.005, 1.2, 0.56, 0.04, 0x4a4468, 0.02, WOOD)
    for (let i = 0; i < 8; i++) b.pipe([V(-0.42 + i * 0.11 + (i > 3 ? 0.05 : 0), 2.54, -0.045), V(-0.44 + i * 0.11 + (i > 3 ? 0.05 : 0), 2.31, -0.045)], 0.014, i === 7 ? 0xc9342a : 0x2b2436, LIGHT, 5)
    for (const s of [-1, 1]) b.pipe([V(s * 1.6, 2.08, -0.06), V(s * 1.74, 1.7, -0.1), V(s * 1.66, 1.3, -0.08)], [0.03, 0.036, 0.01], 0xc9342a, CLOTH, 6)
  })
  const gongs = [[-1, 0.31], [0, 0.46], [1.02, 0.35]].map(([x, r], i) => build(g, mat, { x, y: 2.06, z: 0 }, (b) => {
    const y = -0.3 - r
    for (const s of [-1, 1]) b.pipe([V(s * r * 0.55, 0, 0), V(s * r * 0.6, y + r * 0.8, 0)], 0.016, 0xc9342a, CLOTH, 6)
    b.place(0, y, 0, [-PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[-0.05, r * 0.98], [0, r], [0.02, r * 0.93], [0.025, r * 0.45], [0.07, r * 0.3], [0.085, r * 0.08]], (k, j) => tint(i === 1 ? 0xd6a13a : 0xb9812f, 0.88 + 0.2 * wild(j * 3 + i)), GOLD, 34))
  }))
  return { root: g, tape(time, force) { gongs.forEach((q, i) => (q.rotation.x = force * 0.42 * Math.sin(time * (7 + i * 1.3) + i * 2))) } }
}
export const vacarmes = { cuisine: batterie, theatre, marmites, arene }

// ---- What falls from the roof --------------------------------------------------
// Lying along local x, about three metres of it, half a metre thick.
const couche = (b, fn) => b.place(0, 0, 0, [0, 0, PI / 2], fn)
const colonnes = (parent, mat, n) => troop(parent, mat, n, (b) => couche(b, (q) => {
  q.lathe(0, 0, 0, [[-1.5, 0.33], [-1.36, 0.33], [-1.32, 0.25], [-0.5, 0.265], [0.6, 0.255], [1.32, 0.23], [1.36, 0.31], [1.5, 0.33]], (i, j) => (j < 2 || j > 5 ? laiton : tint(0xf3ecdc, i % 2 ? 1 : 0.8)), CLOTH, 20)
  // Seen from the end, the palace of act three is made of slats.
  for (const y of [-1.505, 1.505]) q.lathe(0, y, 0, [[-0.004, 0.22], [0.004, 0.22]], 0x8a6a45, WOOD, 14)
}))
const farine = (parent, mat, n) => troop(parent, mat, n, (b) => couche(b, (q) => {
  q.lathe(0, 0, 0, [[-0.62, 0.2, 0.12], [-0.5, 0.34, 0.27], [-0.1, 0.38, 0.31], [0.3, 0.35, 0.28], [0.5, 0.22, 0.17], [0.56, 0.09], [0.66, 0.16, 0.12], [0.76, 0.2, 0.1]], (i, j) => tint(0xf1e9d6, 0.86 + 0.16 * wild(i * 3 + j)), CLOTH, 18, (p, a, j) => { p.x *= 1 + 0.05 * Math.sin(a * 5 + j) })
  q.lathe(0, 0.545, 0, [[0, 0.105], [0.035, 0.105]], 0xb23a2e, CLOTH, 12)
  // A bun, stamped on both sides.
  for (const s of [-1, 1]) q.place(0, 0, s * 0.295, [s * PI / 2, 0, 0], (r) => r.lathe(0, 0, 0, [[0, 0.17], [0.03, 0.17]], 0xd08a3c, LIGHT, 18))
}))
const tapis = (parent, mat, n) => troop(parent, mat, n, (b) => couche(b, (q) => {
  q.lathe(0, 0, 0, [[-1.2, 0.3], [-1.17, 0.31], [1.17, 0.31], [1.2, 0.3]], (i) => tint(0x6f4d86, i % 2 ? 1 : 0.88), CLOTH, 20)
  for (const y of [-0.8, 0.8]) q.lathe(0, y, 0, [[-0.05, 0.325], [0.05, 0.325]], creme, CLOTH, 20)
  for (const s of [-1, 1]) {
    q.lathe(0, s * 1.203, 0, [[-0.004, 0.29], [0.004, 0.29]], 0xe3d6b8, CLOTH, 20)
    q.pipe(arc(40, (t) => V((0.03 + 0.25 * t) * Math.cos(t * 17), s * 1.21, (0.03 + 0.25 * t) * Math.sin(t * 17))), 0.012, 0x4d3560, CLOTH, 4)
  }
}))
export const charges = { rondins, colonnes, farine, tapis }

// ---- The box that rings ----------------------------------------------------------
// { root, show, frappe(), update(dt, time, reste), ouvre? }. Whatever it looks like,
// one light blinks faster and faster: the player reads the seconds on it.
function sonnerie(g, oeil, { agite, ouvert } = {}) {
  g.rotation.order = 'YXZ'
  let coup = 0, k = 0, vise = 0
  return {
    root: g,
    show(v) { g.visible = v },
    frappe() { coup = 1 },
    ...(ouvert && { ouvre() { vise = 1 } }),
    update(dt, time, reste = 9) {
      coup = Math.max(0, coup - dt * 0.9)
      k += (vise - k) * (1 - Math.exp(-dt * 3))
      agite?.(coup, time, reste)
      ouvert?.(k)
      g.rotation.z = 0.12 * coup * Math.sin(time * 55)
      const urgent = Math.max(0, 1 - reste / 4)
      oeil.set(coup > 0 ? 5 : 1.2 + 2.6 * urgent * (0.5 + 0.5 * Math.sin(time * (6 + 22 * urgent))))
    },
  }
}
// Gonza's egg timer: a register box, an hourglass on top, a painted egg.
function oeuf(parent, mat) {
  const g = build(parent, mat, {}, (b) => {
    b.box(0, 0.22, 0, 0.62, 0.42, 0.4, 0xa8693a, 0.025, WOOD)
    for (const y of [0.03, 0.42]) b.box(0, y, 0, 0.66, 0.05, 0.44, 0x7d4527, 0.012, WOOD)
    for (const s of [-1, 1]) for (const z of [-0.205, 0.205]) b.box(s * 0.29, 0.22, z, 0.05, 0.42, 0.02, laiton, 0.006, GOLD)
    b.ball(0, 0.22, 0.2, 0.1, 0.13, 0.02, 0xfaf4e4, LIGHT, 18)
    // Two plates, three little columns, and the glass between them.
    for (const y of [0.46, 0.8]) b.lathe(0, y, 0, [[0, 0.15], [0.025, 0.15]], laiton, GOLD, 22)
    for (let i = 0; i < 3; i++) b.pipe([V(0.125 * Math.cos(i * 2.1), 0.48, 0.125 * Math.sin(i * 2.1)), V(0.125 * Math.cos(i * 2.1), 0.81, 0.125 * Math.sin(i * 2.1))], 0.012, laiton, GOLD, 6)
    b.lathe(0, 0.485, 0, [[0, 0.085], [0.06, 0.09], [0.13, 0.035], [0.157, 0.012], [0.185, 0.035], [0.25, 0.09], [0.31, 0.085]], 0xdcebea, METAL, 20)
    b.lathe(0, 0.488, 0, [[0, 0.092], [0.05, 0.095], [0.09, 0.06]], 0xe0a852, LIGHT, 18)
    for (const s of [-1, 1]) b.pipe(arc(8, (t) => V(s * 0.2, 0.06 + 0.3 * t, -0.2 - 0.17 * Math.sin(t * PI))), 0.028, 0x8c3f2f, CLOTH, 6)
  })
  const clochette = build(g, mat, { x: 0.23, y: 0.5, z: 0 }, (b) => {
    b.lathe(0, 0, 0, [[0, 0.07], [0.02, 0.066], [0.07, 0.045], [0.09, 0.012]], laiton, GOLD, 16)
    b.ball(0, 0.1, 0, 0.014, 0.014, 0.014, laiton, GOLD, 8)
  })
  return sonnerie(g, glow(g, { x: 0, y: 0.22, z: 0.235, r: 0.035, color: 0xff9a30, power: 2 }), { agite: (coup, time) => (clochette.rotation.z = 0.6 * coup * Math.sin(time * 44)) })
}
// The snack bell of Ame: a bun tin, and stuck under it, the pad we came for.
function gouter(parent, mat) {
  const teal = 0x3f7f86, g = build(parent, mat, {}, (b) => {
    b.box(0, -0.01, 0.01, 0.78, 0.028, 0.54, 0x5a3324, 0.01, CLOTH)
    b.box(0, 0.005, 0.01, 0.68, 0.012, 0.44, 0xe9dfc4, 0.004, CLOTH)
    b.pipe([V(0.3, 0.02, 0.24), V(0.36, 0.012, 0.29), V(0.33, -0.02, 0.31)], [0.04, 0.035, 0.012], 0x7a2f55, LIGHT, 7)
    b.box(0, 0.17, 0, 0.6, 0.3, 0.38, teal, 0.05, METAL)
    for (const y of [0.05, 0.29]) b.box(0, y, 0, 0.62, 0.022, 0.4, creme, 0.05, METAL)
    b.ball(0, 0.17, 0.19, 0.12, 0.08, 0.02, 0xd08a3c, LIGHT, 18)
    for (let i = 0; i < 7; i++) b.ball(-0.07 + 0.024 * i, 0.2 + 0.018 * Math.sin(i * 2.2), 0.209, 0.008, 0.005, 0.004, 0xfaf0d8, LIGHT, 6)
    for (const s of [-1, 1]) b.pipe(arc(8, (t) => V(s * 0.2, 0.05 + 0.26 * t, -0.19 - 0.17 * Math.sin(t * PI))), 0.026, 0xc9a23a, CLOTH, 6)
    // Under the lid: twenty-four little cakes.
    for (let i = 0; i < 24; i++) b.ball(-0.22 + 0.088 * (i % 6), 0.325, -0.12 + 0.08 * Math.floor(i / 6), 0.036, 0.026, 0.034, tint(0xd9964a, 0.86 + 0.28 * wild(i)), CLOTH, 9)
  })
  const couvercle = build(g, mat, { x: 0, y: 0.32, z: -0.19 }, (b) => {
    b.box(0, 0.045, 0.19, 0.63, 0.09, 0.41, teal, 0.04, METAL)
    b.lathe(0, 0.09, 0.19, [[0, 0.13], [0.03, 0.125], [0.09, 0.085], [0.12, 0.02]], laiton, GOLD, 22)
    b.ball(0, 0.22, 0.19, 0.025, 0.02, 0.025, 0xc9342a, LIGHT, 10)
  })
  return sonnerie(g, glow(g, { x: 0.22, y: 0.23, z: 0.2, r: 0.034, color: 0xffc03a, power: 2 }), { agite: (coup, time) => (couvercle.position.y = 0.32 + 0.025 * coup * Math.abs(Math.sin(time * 38))), ouvert: (k) => (couvercle.rotation.x = -1.9 * k) })
}
// The steward's case: leather, seven knots, and a bell in its arch.
function cloche(parent, mat) {
  const g = build(parent, mat, {}, (b) => {
    b.box(0, 0.2, 0, 0.66, 0.4, 0.26, 0x4f3a5c, 0.03, CLOTH)
    b.box(0, 0.31, 0.01, 0.68, 0.19, 0.28, 0x5e4770, 0.03, CLOTH)
    for (const s of [-1, 1]) {
      b.box(s * 0.2, 0.2, 0.005, 0.05, 0.42, 0.29, 0x2f2338, 0.008, CLOTH)
      b.box(s * 0.2, 0.22, 0.155, 0.075, 0.06, 0.02, laiton, 0.006, GOLD)
      for (const y of [0.02, 0.38]) b.box(s * 0.31, y, 0, 0.06, 0.05, 0.28, laiton, 0.01, GOLD)
      b.pipe(arc(8, (t) => V(s * 0.2, 0.05 + 0.3 * t, -0.13 - 0.17 * Math.sin(t * PI))), 0.026, 0xe8dcc0, CLOTH, 6)
    }
    // Rolled in a sleeve for years, this cord. Seven knots.
    b.pipe(arc(24, (t) => V(-0.33 + 0.66 * t, 0.12 + 0.02 * Math.sin(t * 20), 0.145)), 0.012, 0xd9483a, CLOTH, 5)
    for (let i = 0; i < 7; i++) b.ball(-0.27 + 0.09 * i, 0.12 + 0.02 * Math.sin((0.06 + 0.09 * i) / 0.66 * 20), 0.15, 0.02, 0.018, 0.018, 0xd9483a, CLOTH, 8)
    b.pipe(arc(12, (t) => V(-0.13 * Math.cos(t * PI), 0.4 + 0.27 * Math.sin(t * PI), 0)), 0.018, laiton, GOLD, 7)
  })
  const battue = build(g, mat, { x: 0, y: 0.655, z: 0 }, (b) => {
    b.lathe(0, -0.19, 0, [[0, 0.098], [0.015, 0.092], [0.08, 0.066], [0.14, 0.055], [0.17, 0.02]], laiton, GOLD, 22)
    b.ball(0, -0.2, 0, 0.02, 0.026, 0.02, fer, METAL, 9)
  })
  return sonnerie(g, glow(g, { x: 0, y: 0.3, z: 0.165, r: 0.034, color: 0xb98aff, power: 2.2 }), { agite: (coup, time, reste) => (battue.rotation.z = 0.8 * coup * Math.sin(time * 30) + 0.05 * Math.sin(time * 3) * (reste < 9 ? 1 : 0)) })
}
export const boites = { gong: caisseAlarme, oeuf, gouter, cloche }
