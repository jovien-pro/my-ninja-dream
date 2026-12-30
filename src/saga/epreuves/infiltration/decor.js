// Everything that can be seen in the trial, modelled here. Sizes in metres,
// fronts look towards local -Z like the actors.
import * as T from 'three'
import { V, PI, TAU, tint, WOOD, CLOTH, METAL, LIGHT, STONE, GOLD } from '../../../geo.js'
import { build, glow, troop } from '../action/props.js'

const nuit = 0x2f3f6b, ocre = 0xd9a448, bois = 0x7a4d2a, sombre = 0x4a2f1e, fer = 0x474c55, cuivre = 0xb87333, creme = 0xf0e2c0, laiton = 0xd6a13a, corde = 0xc9b48a
const wild = (i) => { const s = Math.sin(i * 91.7 + 4.3) * 43758.5453; return s - Math.floor(s) }

// ---- Clothes -------------------------------------------------------------
// A hooded cloak, open in front, with folds that deepen towards the hem.
export function drapCape(b, { couleur = nuit, liseré = ocre, haut = 1.46, bas = 0.32, largeur = 1 } = {}) {
  const n = 34, rows = [], profil = [[0, 0.13, 0.12], [0.05, 0.22, 0.17], [0.13, 0.31, 0.21], [0.32, 0.35, 0.26], [0.55, 0.38, 0.31], [0.8, 0.42, 0.36], [0.94, 0.45, 0.39], [1, 0.46, 0.4]]
  for (const [t, rx, rz] of profil) rows.push(Array.from({ length: n + 1 }, (_, i) => {
    const a = 0.32 + (i / n) * (TAU - 0.64), pli = 1 + 0.075 * t * Math.sin(a * 9 + t * 2) + 0.03 * t * Math.sin(a * 17)
    return V(-Math.sin(a) * rx * largeur * pli, haut - (haut - bas) * t, -Math.cos(a) * rz * largeur * pli)
  }))
  b.skin(rows.slice(0, 7), (i, j) => tint(couleur, 0.86 + 0.22 * wild(i) + 0.02 * j), CLOTH, true, false)
  b.skin(rows.slice(6), liseré, CLOTH, true, false)
  // The hood, folded on the back, and its clasp.
  b.lathe(0, haut - 0.1, 0.13, [[0, 0.17, 0.09], [0.06, 0.21, 0.13], [0.13, 0.19, 0.12], [0.18, 0.1, 0.06]], tint(couleur, 1.12), CLOTH, 18)
  b.ball(0, haut - 0.03, -0.14, 0.035, 0.035, 0.02, 0xe8c25a, GOLD, 8)
}
export function capeDuHeros(parent, mat, look) {
  const g = build(parent, mat, {}, (b) => drapCape(b, look))
  g.rotation.order = 'YXZ'
  let vent = 0
  return {
    root: g,
    show(v) { g.visible = v },
    suit(h, dt, time) {
      vent += (Math.min(1, h.vitesse / 13) - vent) * (1 - Math.exp(-dt * 6))
      g.position.set(h.x, h.y, h.z)
      g.rotation.set(-0.2 * vent, h.yaw, 0.02 * Math.sin(time * 7) * vent)
      g.scale.set(1, 1 - 0.05 * vent, 1 + 0.5 * vent + 0.05 * vent * Math.sin(time * 13))
    },
  }
}
// The clothes line: three cloaks, and boots under those which are inhabited.
export function cordeALinge(parent, mat, p, yaw, vide, { linge = [0x2f3f6b, 0x34506a, 0x3a3768], cape = {}, tenue = {} } = {}) {
  const g = build(parent, mat, { ...p, yaw }, (b) => {
    for (const s of [-1, 1]) {
      b.lathe(s * 2.9, 0, 0, [[0, 0.09], [1.2, 0.07], [2.3, 0.055]], bois, WOOD, 10)
      b.pipe([V(s * 2.9 - 0.3, 2.15, 0), V(s * 2.9 + 0.3, 2.15, 0)], 0.035, sombre, WOOD, 7)
      b.pipe([V(s * 2.9, 1.7, 0), V(s * 3.5, 0, 0)], 0.022, 0xc9b27c, CLOTH, 5)
    }
    b.pipe(Array.from({ length: 15 }, (_, i) => V(-2.9 + (i / 14) * 5.8, 2.12 - 0.16 * Math.sin((i / 14) * PI), 0)), 0.018, 0xd8c48e, CLOTH, 5)
  })
  const capes = [-1.75, 0, 1.75].map((x, i) => {
    const habite = i !== vide, h = build(g, mat, { x, y: 0, z: 0 }, (b) => {
      drapCape(b, { ...cape, couleur: linge[i], haut: 1.86, bas: 0.42, largeur: habite ? 1.12 : 0.86 })
      for (const s of [-1, 1]) {
        b.box(s * 0.17, 1.94, 0, 0.045, 0.16, 0.05, 0xc48a4a, 0.01, WOOD)
        b.ball(s * 0.17, 1.83, -0.05, 0.04, 0.045, 0.04, 0xe8c25a, GOLD, 9)
      }
      if (!habite) return
      // Somebody is drying in there: boots, and the tip of a hat.
      for (const s of [-1, 1]) {
        b.lathe(s * 0.13, 0.02, 0, [[0, 0.09, 0.1], [0.12, 0.085, 0.09], [0.42, 0.09, 0.09]], 0x33261f, CLOTH, 12)
        b.ball(s * 0.13, 0.07, -0.11, 0.085, 0.075, 0.15, 0x2a1f19, CLOTH, 10)
      }
      b.lathe(0, 1.84, 0, [[0, 0.2], [0.05, 0.17], [0.2, 0.05], [0.24, 0.01]], tenue.chapeau ?? 0xc7a45c, CLOTH, 16)
    })
    return h
  })
  const c = Math.cos(yaw), s = Math.sin(yaw)
  return {
    root: g, capes,
    places: [-1.75, 0, 1.75].map((x) => ({ x: p.x + x * c, y: p.y, z: p.z - x * s })),
    update(dt, time) { capes.forEach((h, i) => (h.rotation.z = 0.05 * Math.sin(time * 1.6 + i * 2.1))) },
  }
}

// ---- Posts of the second phase --------------------------------------------
export function tabouret(parent, mat, p, yaw) {
  build(parent, mat, { ...p, yaw }, (b) => {
    b.lathe(0, 0.42, 0, [[0, 0.24], [0.03, 0.27], [0.07, 0.25]], bois, WOOD, 18)
    for (let i = 0; i < 3; i++) {
      const a = (i * TAU) / 3
      b.pipe([V(0.12 * Math.cos(a), 0.43, 0.12 * Math.sin(a)), V(0.27 * Math.cos(a), 0, 0.27 * Math.sin(a))], [0.035, 0.028], sombre, WOOD, 7)
    }
    // A post behind him, with the hook where the key hangs.
    b.lathe(0.5, 0, 0.25, [[0, 0.07], [1.5, 0.055], [1.56, 0.08], [1.62, 0.03]], sombre, WOOD, 10)
    b.pipe([V(0.5, 1.3, 0.22), V(0.5, 1.3, 0.08), V(0.5, 1.36, 0.04)], 0.014, fer, METAL, 6)
  })
  const cle = build(parent, mat, { x: p.x + Math.cos(yaw) * 0.5 + Math.sin(yaw) * 0.08, y: p.y + 1.02, z: p.z - Math.sin(yaw) * 0.5 + Math.cos(yaw) * 0.08, yaw }, dessinCle)
  return { cle }
}
function dessinCle(b) {
  b.ring(0, 0.22, 0, 0.09, 0.09, 0.016, 0xe8c25a, GOLD, 20, 6)
  b.pipe([V(0, 0.13, 0), V(0, -0.16, 0)], 0.018, 0xe8c25a, GOLD, 7)
  for (const y of [-0.08, -0.14]) b.box(0.04, y, 0, 0.08, 0.03, 0.02, 0xe8c25a, 0.005, GOLD)
}
// Painted soles: where the relief is expected to stand.
export function semelles(parent, mat, p, yaw) {
  return build(parent, mat, { ...p, yaw }, (b) => {
    for (const s of [-1, 1]) {
      b.lathe(s * 0.14, 0.03, -0.05, [[0, 0.075, 0.13], [0.012, 0.075, 0.13]], creme, LIGHT, 16)
      b.lathe(s * 0.14, 0.03, 0.15, [[0, 0.055, 0.065], [0.012, 0.055, 0.065]], creme, LIGHT, 14)
    }
  })
}
export function burette(parent, mat, p) {
  return build(parent, mat, p, (b) => {
    b.box(0, 0.3, 0, 0.7, 0.6, 0.6, bois, 0.03, WOOD)
    for (const y of [0.1, 0.3, 0.5]) b.box(0, y, 0, 0.73, 0.025, 0.63, sombre, 0.005, WOOD)
    b.lathe(0, 0.6, 0, [[0, 0.15], [0.05, 0.17], [0.16, 0.14], [0.24, 0.06], [0.28, 0.05]], cuivre, GOLD, 18)
    b.pipe([V(0.1, 0.72, 0), V(0.26, 0.86, 0), V(0.34, 0.98, 0)], [0.03, 0.018, 0.012], cuivre, GOLD, 7)
    b.pipe(Array.from({ length: 9 }, (_, i) => V(-0.14 - 0.09 * Math.sin((i / 8) * PI), 0.66 + 0.18 * (i / 8), 0)), 0.014, fer, METAL, 6)
  })
}
// Emblems, in front of a cream board at 2.42 m. The default one is a whistle.
const enseignes = {
  sifflet(b) {
    b.lathe(-0.05, 2.36, 0.15, [[0, 0.1], [0.06, 0.13], [0.12, 0.1]], cuivre, GOLD, 14)
    b.box(0.22, 2.45, 0.15, 0.34, 0.07, 0.07, cuivre, 0.01, GOLD)
  },
  // Water by the drop, and the coin that goes with it.
  goutte(b) {
    b.lathe(-0.16, 2.28, 0.15, [[0, 0.03], [0.05, 0.095], [0.11, 0.1], [0.19, 0.055], [0.28, 0.006]], 0x3f9fc4, LIGHT, 16)
    b.place(0.2, 2.42, 0.16, [PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[-0.02, 0.12], [0.02, 0.12]], 0xe8c25a, GOLD, 20))
    b.box(0.2, 2.42, 0.13, 0.07, 0.07, 0.02, 0x7a4d2a, 0.004, WOOD)
  },
  brioche(b) {
    b.ball(0, 2.38, 0.15, 0.24, 0.12, 0.08, 0xd08a3c, LIGHT, 18)
    for (let i = 0; i < 9; i++) b.ball(-0.15 + 0.038 * i, 2.44 + 0.03 * Math.sin(i * 2.4), 0.08, 0.014, 0.009, 0.01, 0xfaf0d8, LIGHT, 7)
    for (const x of [-0.12, 0, 0.12]) b.pipe([V(x, 2.52, 0.14), V(x + 0.02, 2.57, 0.14), V(x - 0.02, 2.62, 0.14)], [0.012, 0.014, 0.004], 0x9aa9b0, LIGHT, 5)
  },
  nuage(b) {
    for (const [x, y, r] of [[-0.3, 2.37, 0.1], [-0.12, 2.42, 0.14], [0.1, 2.41, 0.13], [0.3, 2.37, 0.09]]) b.ball(x, y, 0.15, r, r * 0.86, 0.05, 0x6a5c94, LIGHT, 14)
    b.pipe([V(0.04, 2.36, 0.09), V(-0.05, 2.29, 0.09), V(0.03, 2.29, 0.09), V(-0.04, 2.2, 0.09)], [0.016, 0.018, 0.018, 0.004], 0xf2c53d, LIGHT, 5)
  },
}
// The guards' store: an open pavilion on four posts, seen from any street.
export function depot(parent, mat, p, yaw, { poteau = 0x8c2f25, poutre = 0x6e251d, tuile = 0x39424f, enseigne = 'sifflet' } = {}) {
  const g = build(parent, mat, { ...p, yaw }, (b) => {
    b.box(0, 0.06, 1.7, 4.2, 0.12, 3.2, 0x74777e, 0.03, STONE)
    for (const x of [-1.9, 1.9]) for (const z of [0.3, 3.1]) {
      b.lathe(x, 0, z, [[0, 0.2], [0.18, 0.2], [0.22, 0.12], [2.7, 0.1]], poteau, WOOD, 12)
      b.lathe(x, 0.24, z, [[0, 0.135], [0.1, 0.135]], ocre, GOLD, 12)
    }
    for (const z of [0.3, 3.1]) b.box(0, 2.74, z, 4.4, 0.18, 0.18, poutre, 0.03, WOOD)
    for (const x of [-1.9, 1.9]) b.box(x, 2.74, 1.7, 0.18, 0.18, 3.1, poutre, 0.03, WOOD)
    // Curved roof with a ridge, tiles suggested by ribs.
    const pan = (s) => {
      const rows = Array.from({ length: 6 }, (_, j) => {
        const t = j / 5
        return Array.from({ length: 13 }, (_, i) => V(-2.7 + (i / 12) * 5.4, 3.9 - 1.15 * t + 0.28 * t * t + 0.18 * Math.abs(i / 6 - 1) ** 3 * t, 1.7 + s * (0.1 + 2.15 * t)))
      })
      b.skin(rows, (i) => tint(tuile, 0.86 + 0.22 * (i % 2)), STONE, true, false)
      for (let i = 0; i < 13; i++) b.pipe(rows.map((r) => r[i].clone().add(V(0, 0.03, 0))), 0.045, tint(tuile, 0.8), STONE, 5)
    }
    pan(1)
    pan(-1)
    b.pipe([V(-2.8, 4.05, 1.7), V(-1.4, 3.95, 1.7), V(1.4, 3.95, 1.7), V(2.8, 4.05, 1.7)], 0.11, tint(tuile, 0.72), STONE, 8)
    // Back and side slats: the box is seen, not reached, except by the door.
    for (let i = 0; i < 13; i++) b.box(-1.8 + i * 0.3, 1.4, 3.1, 0.07, 2.6, 0.06, bois, 0.01, WOOD)
    for (const x of [-1.9, 1.9]) for (let i = 0; i < 9; i++) b.box(x, 1.4, 0.5 + i * 0.3, 0.06, 2.6, 0.07, bois, 0.01, WOOD)
    b.box(0, 0.45, 1.9, 1.5, 0.66, 1, sombre, 0.04, WOOD)
    b.box(0, 0.8, 1.9, 1.62, 0.07, 1.1, ocre, 0.02, WOOD)
    // Sign over the door: what this town guards.
    b.box(0, 2.42, 0.22, 1.5, 0.46, 0.07, creme, 0.02, WOOD)
    enseignes[enseigne](b)
  })
  const battants = [-1, 1].map((s) => {
    const h = build(g, mat, { x: s * 1.8, y: 0.12, z: 0.3 }, (b) => {
      for (let i = 0; i < 6; i++) b.box(-s * (0.17 + i * 0.29), 1.12, 0, 0.25, 2.2, 0.06, tint(bois, 0.85 + 0.3 * wild(i)), 0.01, WOOD)
      for (const y of [0.4, 1.8]) b.box(-s * 0.9, y, -0.04, 1.7, 0.12, 0.05, sombre, 0.01, WOOD)
      b.lathe(-s * 1.6, 1.05, -0.08, [[0, 0.07], [0.12, 0.07]], fer, METAL, 10)
    })
    return { h, s }
  })
  // Three seals, one per lock: they go out one by one.
  const sceaux = [-0.7, 0, 0.7].map((x) => glow(g, { x, y: 2.95, z: 0.1, r: 0.11, color: 0xff5a3a, power: 2.6 }))
  return {
    root: g, battants: battants.map(({ h }) => h),
    ouvre(k) { for (const { h, s } of battants) h.rotation.y = -s * 1.9 * k },
    scelle(i, pris) { sceaux[i].set(pris ? 2.2 : 2.6, pris ? 0x63e08a : 0xff5a3a) },
  }
}
// The alarm crate: straps, copper gong, hammer, a red eye. And, underneath,
// a very large button.
export function caisseAlarme(parent, mat) {
  const g = build(parent, mat, {}, (b) => {
    b.box(0, 0.24, 0, 0.62, 0.46, 0.4, 0x8a5a31, 0.02, WOOD)
    for (const x of [-0.24, 0, 0.24]) b.box(x, 0.24, 0, 0.05, 0.48, 0.42, sombre, 0.01, WOOD)
    for (const y of [0.03, 0.45]) b.box(0, y, 0, 0.66, 0.05, 0.44, fer, 0.01, METAL)
    for (const s of [-1, 1]) b.pipe(Array.from({ length: 9 }, (_, i) => V(s * 0.2, 0.1 + 0.3 * (i / 8), -0.2 - 0.17 * Math.sin((i / 8) * PI))), 0.028, 0x8c2f25, CLOTH, 6)
    b.lathe(0, 0.5, 0, [[0, 0.2], [0.05, 0.19], [0.12, 0.13], [0.15, 0.03]], cuivre, GOLD, 22)
    b.pipe([V(0.26, 0.48, 0), V(0.26, 0.66, 0)], 0.02, fer, METAL, 6)
    b.lathe(0, -0.03, 0, [[-0.03, 0.12], [0.03, 0.12]], 0xd8332a, LIGHT, 20)
  })
  const marteau = build(g, mat, { x: 0.26, y: 0.66, z: 0 }, (b) => {
    b.pipe([V(0, 0, 0), V(-0.2, 0.05, 0)], 0.014, fer, METAL, 6)
    b.ball(-0.22, 0.04, 0, 0.045, 0.045, 0.045, fer, METAL, 9)
  })
  const oeil = glow(g, { x: 0, y: 0.24, z: 0.22, r: 0.05, color: 0xff4a30, power: 2 })
  g.rotation.order = 'YXZ'
  let coup = 0
  return {
    root: g,
    show(v) { g.visible = v },
    frappe() { coup = 1 },
    // reste: seconds before the next ring. The eye blinks faster and faster.
    update(dt, time, reste = 9) {
      coup = Math.max(0, coup - dt * 0.9)
      marteau.rotation.z = coup > 0 ? 0.5 * Math.abs(Math.sin(time * 42)) * coup : 0.5
      g.rotation.z = 0.12 * coup * Math.sin(time * 55)
      const urgent = Math.max(0, 1 - reste / 4)
      oeil.set(coup > 0 ? 5 : 1.2 + 2.6 * urgent * (0.5 + 0.5 * Math.sin(time * (6 + 22 * urgent))))
    },
  }
}

// ---- The goose --------------------------------------------------------------
export function oie(parent, mat) {
  const g = build(parent, mat, {}, (b) => {
    b.lathe(0, 0.19, 0.04, [[0, 0.05, 0.1], [0.05, 0.15, 0.24], [0.15, 0.19, 0.3], [0.26, 0.17, 0.27], [0.34, 0.08, 0.14]], 0xf4f1e6, CLOTH, 20)
    b.lathe(0, 0.33, 0.32, [[0, 0.09, 0.1], [0.08, 0.07, 0.12], [0.16, 0.03, 0.1, 0, 0.06]], 0xe6e0cf, CLOTH, 12)
    for (const s of [-1, 1]) {
      b.place(s * 0.17, 0.35, 0.06, [0.25, 0, s * 0.12], (q) => q.ball(0, 0, 0, 0.05, 0.12, 0.25, 0xe9e4d4, CLOTH, 12))
      // Two stripes on the wing: she outranks half the district.
      for (const z of [-0.02, 0.06]) b.place(s * 0.222, 0.39, z, [0.25, 0, s * 0.12], (q) => q.box(0, 0, 0, 0.012, 0.13, 0.03, 0xd9a448, 0.003, GOLD))
    }
  })
  const cou = build(g, mat, { x: 0, y: 0.39, z: -0.2 }, (b) => {
    b.pipe([V(0, -0.06, 0.06), V(0, 0.1, -0.05), V(0, 0.28, -0.03), V(0, 0.42, -0.06)], [0.095, 0.066, 0.05, 0.055], 0xf4f1e6, CLOTH, 12)
    b.ball(0, 0.45, -0.09, 0.066, 0.066, 0.09, 0xf4f1e6, CLOTH, 14)
    b.place(0, 0.435, -0.17, [-PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[0, 0.036, 0.03], [0.07, 0.026, 0.018], [0.11, 0.008, 0.006]], 0xef8b2c, CLOTH, 10))
    for (const s of [-1, 1]) b.ball(s * 0.056, 0.472, -0.12, 0.013, 0.013, 0.013, 0x15110f, METAL, 7)
    b.lathe(0, 0.16, -0.045, [[0, 0.068], [0.05, 0.064]], 0xb23a2e, CLOTH, 12)
  })
  const pattes = [-1, 1].map((s) => build(g, mat, { x: s * 0.09, y: 0.2, z: 0.02 }, (b) => {
    b.pipe([V(0, 0.02, 0), V(0, -0.18, 0)], 0.022, 0xe07a22, CLOTH, 6)
    b.face(V(0, -0.19, 0.03), V(-0.075, -0.19, -0.12), V(0, -0.185, -0.14), V(0.075, -0.19, -0.12), 0xe07a22, CLOTH)
  }))
  g.rotation.order = 'YXZ'
  let pas = 0, tendu = 0, cri = 0
  return {
    root: g,
    crie() { cri = 1 },
    show(v) { g.visible = v },
    pose(p, yaw, vitesse, dt, time, alerte) {
      pas += vitesse * dt * 7
      cri = Math.max(0, cri - dt * 1.6)
      tendu += ((alerte ? 1 : 0) - tendu) * (1 - Math.exp(-dt * 9))
      g.position.set(p.x, p.y, p.z)
      g.rotation.set(0, yaw, 0.09 * Math.sin(pas) * Math.min(1, vitesse))
      pattes.forEach((q, i) => (q.rotation.x = 0.6 * Math.sin(pas + i * PI) * Math.min(1, vitesse)))
      cou.scale.y = 1 + 0.35 * tendu + 0.12 * Math.sin(cri * 26) * cri
      cou.rotation.x = -0.3 * cri + 0.1 * Math.sin(time * 2.1) * (1 - tendu)
      cou.rotation.y = 0.3 * Math.sin(time * 0.9) * (1 - tendu)
    },
  }
}

// ---- Crowds ------------------------------------------------------------------
// A guard seen from afar: cloak, straw hat, raised torch. Light enough for fifty.
export function figurant(b, { feu = true, robe = 0x35476f, ceinture = ocre, chapeau = 0xc7a45c } = {}) {
  b.lathe(0, 0.12, 0, [[0, 0.24, 0.2], [0.5, 0.22, 0.18], [0.95, 0.24, 0.17], [1.22, 0.19, 0.14], [1.32, 0.08]], (i) => tint(robe, 0.86 + 0.24 * wild(i)), CLOTH, 11)
  b.lathe(0, 0.86, 0, [[0, 0.25, 0.19], [0.08, 0.25, 0.19]], ceinture, CLOTH, 11)
  for (const s of [-1, 1]) b.box(s * 0.1, 0.07, -0.03, 0.14, 0.14, 0.28, 0x2a1f19, 0.02, CLOTH)
  b.ball(0, 1.53, 0, 0.105, 0.125, 0.11, 0xd9a47c, CLOTH, 9)
  b.lathe(0, 1.57, 0, [[0, 0.3], [0.03, 0.28], [0.16, 0.09], [0.2, 0.01]], chapeau, CLOTH, 12)
  b.pipe([V(-0.2, 1.3, 0), V(-0.3, 1.02, -0.06), V(-0.2, 0.9, -0.16)], 0.05, robe, CLOTH, 6)
  b.pipe([V(0.2, 1.3, 0), V(0.34, 1.24, -0.14), V(0.33, 1.46, -0.27)], 0.05, robe, CLOTH, 6)
  b.pipe([V(0.33, 1.2, -0.27), V(0.33, 1.86, -0.29)], 0.026, sombre, WOOD, 6)
  if (feu) {
    b.lathe(0.33, 1.84, -0.29, [[0, 0.05], [0.09, 0.1], [0.22, 0.06], [0.38, 0.005]], 0xffa53a, LIGHT, 8)
    b.ball(0.33, 1.95, -0.29, 0.045, 0.09, 0.045, 0xffe9a0, LIGHT, 7)
  } else {
    b.lathe(0.33, 1.66, -0.42, [[0, 0.05], [0.04, 0.1], [0.2, 0.1], [0.24, 0.05]], 0xffc070, LIGHT, 9)
    b.pipe([V(0.33, 1.9, -0.29), V(0.33, 1.9, -0.42)], 0.012, fer, METAL, 5)
  }
}
export const foule = (parent, mat, n, options) => troop(parent, mat, n, (b) => figurant(b, options))
// A pole lamp carried by the guards who have a name.
export const perches = (parent, mat, n) => troop(parent, mat, n, (b) => {
  b.pipe([V(0, 0.1, 0), V(0, 2.05, 0)], 0.022, sombre, WOOD, 6)
  b.pipe([V(0, 2.02, 0), V(0, 2.06, -0.24)], 0.014, fer, METAL, 5)
  b.lathe(0, 1.7, -0.24, [[0, 0.05], [0.03, 0.1], [0.22, 0.1], [0.26, 0.04]], 0xffc070, LIGHT, 10)
  for (const y of [1.69, 1.95]) b.lathe(0, y, -0.24, [[0, 0.105], [0.025, 0.105]], fer, METAL, 10)
})
// Foot prints of a known patrol, or of the hero in the sand.
export const empreintes = (parent, mat, n, couleur = 0xffd68a, m = LIGHT) => troop(parent, mat, n, (b) => {
  b.lathe(0, 0.03, -0.05, [[0, 0.06, 0.11], [0.008, 0.06, 0.11]], couleur, m, 10)
  b.lathe(0, 0.03, 0.11, [[0, 0.045, 0.05], [0.008, 0.045, 0.05]], couleur, m, 9)
})
export const rondins = (parent, mat, n) => troop(parent, mat, n, (b) => b.place(0, 0, 0, [0, 0, PI / 2], (q) => {
  q.lathe(0, 0, 0, [[-1.5, 0.26], [-0.5, 0.29], [0.6, 0.28], [1.5, 0.26]], (i) => tint(0x6b4527, 0.8 + 0.36 * wild(i)), WOOD, 14)
  for (const y of [-1.505, 1.505]) q.lathe(0, y, 0, [[-0.004, 0.2], [0.004, 0.2]], 0xcfa56d, WOOD, 14)
}))

// A hoist over a place: its mast stands `z` metres behind, its hook hangs at y = haut.
// The slings go with the load.
export function potence(parent, mat, p, yaw, { haut = 9, z = 3.6 } = {}) {
  const g = build(parent, mat, { ...p, yaw }, (b) => {
    b.box(0, 0.14, z, 1.5, 0.28, 1.5, 0x74777e, 0.05, STONE)
    b.lathe(0, 0.2, z, [[0, 0.24], [0.3, 0.2], [haut * 0.6, 0.155], [haut, 0.12]], (i) => tint(bois, 0.84 + 0.3 * wild(i)), WOOD, 12)
    for (const y of [0.5, 3.4, 6.4]) b.lathe(0, y, z, [[0, 0.225 - y * 0.012], [0.12, 0.225 - y * 0.012]], fer, METAL, 12)
    for (const s of [-1, 1]) b.pipe([V(s * 0.62, 0.26, z + 0.5), V(0, 2.7, z)], 0.065, sombre, WOOD, 7)
    b.pipe([V(0, haut - 0.1, z + 0.7), V(0, haut + 0.32, -0.2)], [0.12, 0.085], tint(bois, 0.92), WOOD, 9)
    b.pipe([V(0, haut * 0.7, z), V(0, haut + 0.12, z * 0.42)], 0.07, sombre, WOOD, 7)
    // Two pulleys, and the rope that runs down to the winch.
    for (const [y, x] of [[haut + 0.08, 0], [haut - 0.34, z - 0.24]]) b.place(0, y, x, [0, 0, PI / 2], (q) => q.lathe(0, -0.06, 0, [[0, 0.17], [0.03, 0.12], [0.09, 0.12], [0.12, 0.17]], laiton, GOLD, 16))
    b.pipe([V(0, haut - 0.7, 0), V(0, haut + 0.08, 0), V(0, haut - 0.2, z - 0.3), V(0, 1.2, z - 0.34)], 0.028, corde, CLOTH, 6)
    b.place(0, 1.05, z - 0.36, [0, 0, PI / 2], (q) => {
      q.lathe(0, -0.34, 0, [[0, 0.2], [0.05, 0.2], [0.06, 0.13], [0.62, 0.13], [0.63, 0.2], [0.68, 0.2]], sombre, WOOD, 14)
      q.lathe(0, -0.2, 0, [[0, 0.155], [0.4, 0.155]], corde, CLOTH, 14)
    })
    b.pipe([V(0.36, 1.05, z - 0.36), V(0.46, 1.05, z - 0.36), V(0.46, 1.4, z - 0.36), V(0.64, 1.4, z - 0.36)], 0.025, fer, METAL, 6)
  })
  const elingues = build(g, mat, {}, (b) => {
    b.ball(0, haut - 0.74, 0, 0.09, 0.12, 0.09, fer, METAL, 12)
    for (const s of [-1, 1]) b.pipe([V(0, haut - 0.8, 0), V(s * 0.72, haut - 1.5, -1.12), V(s * 0.72, haut - 3.3, -1.02), V(s * 0.72, haut - 3.62, 0), V(s * 0.72, haut - 3.3, 1.02), V(s * 0.72, haut - 1.5, 1.12), V(0, haut - 0.8, 0)], 0.034, corde, CLOTH, 6)
  })
  return { root: g, lache() { elingues.visible = false } }
}

// ---- Lights that sweep ---------------------------------------------------------
export function phare(parent, mat, p, rayon = 4.4) {
  const haut = 7.5
  build(parent, mat, p, (b) => {
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.pipe([V(x * 0.95, 0, z * 0.95), V(x * 0.42, haut - 0.6, z * 0.42)], [0.09, 0.06], sombre, WOOD, 7)
    for (let i = 1; i < 6; i++) {
      const y = i * 1.12, r = 0.95 - 0.53 * (y / (haut - 0.6))
      for (const [a, c] of [[[-r, -r], [r, -r]], [[r, -r], [r, r]], [[r, r], [-r, r]], [[-r, r], [-r, -r]]]) b.pipe([V(a[0], y, a[1]), V(c[0], y + (i % 2 ? 0.5 : -0.5), c[1])], 0.035, bois, WOOD, 5)
    }
    b.box(0, haut - 0.55, 0, 1.3, 0.1, 1.3, bois, 0.02, WOOD)
    b.lathe(0, haut - 0.4, 0, [[0, 0.3], [0.5, 0.36], [0.56, 0.2]], fer, METAL, 14)
    b.lathe(0, haut + 0.25, 0, [[0, 0.75], [0.1, 0.7], [0.45, 0.06]], 0x8c2f25, WOOD, 14)
  })
  const encre = (o) => new T.MeshBasicMaterial({ color: new T.Color(0xffe2a0).multiplyScalar(1.4), transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })
  const cone = new T.Mesh(new T.ConeGeometry(1, 1, 30, 1, true).translate(0, -0.5, 0).rotateX(-PI / 2), encre(0.085))
  const tache = new T.Mesh(new T.CircleGeometry(1, 40).rotateX(-PI / 2), encre(0.34)), bord = new T.Mesh(new T.RingGeometry(0.94, 1, 40).rotateX(-PI / 2), encre(0.7))
  for (const m of [cone, tache, bord]) {
    m.frustumCulled = false
    parent.add(m)
  }
  cone.position.set(p.x, p.y + haut - 0.15, p.z)
  const axe = V(0, 0, 1), vers = V()
  return {
    rayon,
    vise(q, k = 1) {
      vers.set(q.x - cone.position.x, q.y - cone.position.y, q.z - cone.position.z)
      const d = Math.max(1, vers.length())
      cone.quaternion.setFromUnitVectors(axe, vers.divideScalar(d))
      cone.scale.set(rayon * k, rayon * k, d)
      for (const m of [tache, bord]) {
        m.position.set(q.x, q.y + 0.16, q.z)
        m.scale.setScalar(rayon * k)
      }
    },
    teinte(hex) { for (const m of [cone, tache, bord]) m.material.color.set(hex).multiplyScalar(1.4) },
    show(v) { cone.visible = tache.visible = bord.visible = v },
  }
}

// ---- Third phase -----------------------------------------------------------------
export function barriere(parent, mat, p, yaw) {
  const g = build(parent, mat, { ...p, yaw }, (b) => {
    for (const s of [-1, 1]) {
      b.lathe(s * 2.7, 0, 0.9, [[0, 0.22], [0.2, 0.22], [0.26, 0.14], [1.25, 0.12], [1.32, 0.18], [1.4, 0.05]], 0x8c2f25, WOOD, 12)
      for (let i = 0; i < 4; i++) b.pipe([V(s * (3.2 + i * 0.55), 0, 1.2), V(s * (3.15 + i * 0.55), 1.5 + 0.2 * wild(i), 0.7)], [0.08, 0.01], bois, WOOD, 8)
      b.box(s * 4, 0.8, 0.98, 1.9, 0.12, 0.1, sombre, 0.02, WOOD)
    }
    // Sentry box with a bench nobody admits to using.
    b.box(-4.3, 1.1, 2.4, 1.3, 2.2, 1.2, tint(bois, 0.9), 0.03, WOOD)
    b.box(-4.3, 1.05, 1.78, 0.8, 1.9, 0.06, 0x241812, 0.02, WOOD)
    b.lathe(-4.3, 2.2, 2.4, [[0, 1.05], [0.08, 1], [0.55, 0.1]], 0x39424f, STONE, 4, null, false, PI / 4)
  })
  const bras = build(g, mat, { x: -2.7, y: 1.2, z: 0.9 }, (b) => {
    for (let i = 0; i < 9; i++) b.pipe([V(i * 0.6, 0, 0), V(i * 0.6 + 0.6, 0, 0)], 0.075, i % 2 ? creme : 0xb23a2e, WOOD, 9)
    b.box(-0.45, 0, 0, 0.6, 0.36, 0.36, 0x6a6e76, 0.04, STONE)
  })
  return { root: g, leve(k) { bras.rotation.z = 1.25 * k } }
}
// A rack of pots and pans: Takeru's army.
export function batterie(parent, mat, p, yaw) {
  const g = build(parent, mat, { ...p, yaw }, (b) => {
    for (const s of [-1, 1]) for (const z of [-0.35, 0.35]) b.pipe([V(s * 1.3, 0, z), V(s * 1.15, 1.75, 0)], 0.05, bois, WOOD, 7)
    b.pipe([V(-1.35, 1.75, 0), V(1.35, 1.75, 0)], 0.055, sombre, WOOD, 8)
  })
  const pots = [-0.95, -0.45, 0.05, 0.55, 1].map((x, i) => build(g, mat, { x, y: 1.72, z: 0 }, (b) => {
    const r = 0.16 + 0.07 * wild(i + 2)
    b.pipe([V(0, 0, 0), V(0, -0.22, 0)], 0.01, 0xc9b27c, CLOTH, 4)
    if (i % 2) {
      b.place(0, -0.5, 0, [PI / 2, 0, 0], (q) => q.lathe(0, 0, 0, [[-0.03, r * 0.9], [0.03, r], [0.04, r * 0.96]], fer, METAL, 18))
      b.box(0, -0.26, 0, 0.05, 0.28, 0.025, sombre, 0.005, WOOD)
    } else b.lathe(0, -0.62, 0, [[0, r * 0.8], [0.04, r], [0.3, r * 1.05], [0.33, r * 1.12], [0.35, r]], i ? cuivre : 0x8d9199, i ? GOLD : METAL, 18)
  }))
  return { root: g, tape(time, force) { pots.forEach((q, i) => (q.rotation.z = force * 0.5 * Math.sin(time * (9 + i) + i * 2))) } }
}
export function etincelle(b) {
  b.box(0, 0, 0, 0.1, 0.1, 0.1, 0xffc24a, 0, LIGHT)
}

// ---- Patches of the twists, buckets to knock over ------------------------------
export function plaque(parent, mat, p, genre, rayon, seed) {
  if (genre === 'feuilles') return build(parent, mat, { ...p, yaw: seed }, (b) => {
    for (let i = 0; i < 90; i++) {
      const a = i * 2.4 + seed, r = rayon * Math.sqrt(i / 90), h = 0.3 * (1 - (r / rayon) ** 2) + 0.05
      b.place(Math.cos(a) * r, h * (0.4 + 0.6 * wild(i)), Math.sin(a) * r, [wild(i) * 0.9, a * 3, wild(i + 7) * 0.8], (q) => q.face(V(-0.12, 0, 0), V(0, 0.02, -0.16), V(0.12, 0, 0), V(0, 0.02, 0.16), [0xb5622a, 0xd08a34, 0x8f4a24, 0xc7a23c][i % 4], CLOTH))
    }
  })
  const g = new T.Group(), m = new T.MeshBasicMaterial({ color: genre === 'eau' ? 0x3d6f8f : 0x5f86a8, transparent: true, opacity: genre === 'eau' ? 0.34 : 0.42, depthWrite: false, side: T.DoubleSide })
  const s = new T.Shape(), n = 26
  for (let i = 0; i <= n; i++) {
    const a = (i * TAU) / n, r = rayon * (0.86 + 0.16 * Math.sin(a * 3 + seed) + 0.06 * Math.sin(a * 7 + seed))
    i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  g.add(new T.Mesh(new T.ShapeGeometry(s, 1).rotateX(-PI / 2), m))
  g.position.set(p.x, p.y + 0.05, p.z)
  parent.add(g)
  return g
}
export function seaux(parent, mat, p, seed) {
  const g = build(parent, mat, p, (b) => { for (const [x, y, z, i] of [[-0.28, 0, 0, 0], [0.28, 0, 0.05, 1], [0, 0.4, 0.02, 2]]) seau(b, x, y, z, i + seed) })
  return g
}
function seau(b, x, y, z, i) {
  b.lathe(x, y, z, [[0, 0.17], [0.38, 0.23], [0.4, 0.21]], (k) => tint(0x9a6b3c, 0.8 + 0.4 * wild(k + i * 9)), WOOD, 16)
  for (const h of [0.08, 0.3]) b.lathe(x, y + h, z, [[0, 0.19 + h * 0.13], [0.03, 0.2 + h * 0.13]], fer, METAL, 16)
}
export const seauxVolants = (parent, mat, n) => troop(parent, mat, n, (b) => seau(b, 0, -0.2, 0, 3))

// ---- Words in the street ----------------------------------------------------------
// A floating label, readable from anywhere. Without a page (a test) it is absent.
export function etiquette(parent, couleur) {
  if (typeof document === 'undefined') return { ecrit() {}, place() {}, show() {}, clear() {} }
  const toile = document.createElement('canvas')
  toile.width = 512
  toile.height = 128
  const encre = toile.getContext('2d'), carte = new T.CanvasTexture(toile)
  carte.colorSpace = T.SRGBColorSpace
  const sprite = new T.Sprite(new T.SpriteMaterial({ map: carte, transparent: true, depthWrite: false }))
  sprite.scale.set(2.5, 0.625, 1)
  // Close to the lens it keeps the size it has at eight metres: three answers must
  // be read together, and nobody's face hidden.
  sprite.onBeforeRender = (_, __, camera) => {
    const e = camera.matrixWorld.elements, p = sprite.matrixWorld.elements, k = Math.min(1, Math.max(0.12, Math.hypot(e[12] - p[12], e[13] - p[13], e[14] - p[14]) / 8))
    sprite.scale.set(2.5 * k, 0.625 * k, 1)
    sprite.updateMatrixWorld()
  }
  parent.add(sprite)
  let lu = null
  return {
    ecrit(texte) {
      if (texte === lu) return
      lu = texte
      encre.clearRect(0, 0, 512, 128)
      if (texte) {
        encre.fillStyle = 'rgba(24,18,16,.82)'
        encre.beginPath()
        encre.roundRect(6, 14, 500, 100, 26)
        encre.fill()
        encre.strokeStyle = '#' + couleur.toString(16).padStart(6, '0')
        encre.lineWidth = 7
        encre.stroke()
        encre.fillStyle = '#fff3d8'
        encre.textAlign = 'center'
        encre.textBaseline = 'middle'
        let taille = 54
        do encre.font = `600 ${(taille -= 2)}px system-ui, sans-serif`
        while (encre.measureText(texte).width > 460 && taille > 22)
        encre.fillText(texte, 256, 66)
      }
      carte.needsUpdate = true
    },
    place(p) { sprite.position.set(p.x, p.y + 1.55, p.z) },
    show(v) { sprite.visible = v },
    clear() {
      sprite.removeFromParent()
      sprite.material.dispose()
      carte.dispose()
    },
  }
}
