import { Batch, V, METAL, CLOTH, LIGHT, WOOD, GOLD, TAU, PI, sin, cos, array, tint, group } from '../../../geo.js'
import { craft } from '../../../roomCraft.js'
import { polaire, sousToit } from './conseil.js'

// The archive hoist, under the roof of the council chamber: two round rails hung
// from the rafters, a bridge that rolls on them, a trolley on the bridge. It was
// built to lift chests of paper. Everything is at the height `H` above the floor.
export const H = 5.86
const lacquer = 0x4a241c, vermilion = 0x9c3526, brass = 0xc2944a, plank = 0x6b4a35, straw = 0xc9ad74, iron = 0x3b4046
const inner = 2.5, outer = 7.14, deg = PI / 180
const wild = (i) => Math.sin(i * 91.7 + 4.3) * 0.5 + 0.5

// A closed section that goes around: `lathe` would put a lid on it, and the lid
// was a ceiling between those who fish and what they fish for.
export function couronneDe(b, y, profil, c, mat, n) {
  b.skin(profil.map(([dy, r]) => array(n, (i) => V(r * sin((i / n) * TAU), y + dy, r * cos((i / n) * TAU)))), c, mat)
}
function rails(b) {
  for (const r of [inner, outer]) {
    couronneDe(b, H + 0.13, [[0, r - 0.035], [0.09, r - 0.035], [0.09, r + 0.035], [0, r + 0.035], [0, r - 0.035]], (i) => tint(iron, 0.9 + 0.2 * wild(i)), METAL, r > 4 ? 96 : 48)
    couronneDe(b, H + 0.09, [[0, r - 0.06], [0.04, r - 0.06], [0.04, r + 0.06], [0, r + 0.06], [0, r - 0.06]], tint(iron, 1.25), METAL, r > 4 ? 96 : 48)
  }
  for (let k = 0; k < 12; k++) {
    const a = (k + 0.5) * 30 * deg
    for (const [r, y] of [[inner, sousToit(inner) - 0.26], [outer, sousToit(outer) - 0.26]]) {
      const p = polaire(a, r)
      b.pipe([V(p.x, H + 0.2, p.z), V(p.x, y, p.z)], 0.022, iron, METAL, 8)
      b.place(p.x, H + 0.19, p.z, [0, -a, 0], () => b.box(0, 0, 0, 0.16, 0.05, 0.2, brass, 0.012, GOLD))
      if (r === inner) b.ball(p.x, y - 0.03, p.z, 0.05, 0.035, 0.05, brass, GOLD, 10)
    }
  }
}
// Drawn along -z: z = -r. The trolley and the drum are apart, since they move.
function pont(b) {
  const { slab } = craft(b), long = outer - inner + 0.7, mid = -(inner + outer) / 2
  for (const s of [-1, 1]) {
    b.box(s * 0.27, H - 0.02, mid, 0.09, 0.19, long, tint(lacquer, 1.12), 0.016, WOOD)
    b.box(s * 0.27, H + 0.083, mid, 0.03, 0.016, long - 0.1, iron, 0.003, METAL)
    for (const r of [inner, outer]) {
      // Flanged wheels that ride the round rails.
      b.place(s * 0.27, H + 0.02, -r, [0, 0, 0], () => {
        b.box(0, 0.03, 0, 0.12, 0.2, 0.18, brass, 0.02, GOLD)
        b.place(0, 0.02, s * 0, [0, 0, PI / 2], () => b.lathe(0, -0.05, 0, [[0, 0.001], [0.001, 0.05], [0.02, 0.085], [0.03, 0.068], [0.07, 0.068], [0.08, 0.085], [0.099, 0.05], [0.1, 0.001]], tint(iron, 1.2), METAL, 20))
      })
    }
    for (const r of [inner - 0.2, outer + 0.22]) b.box(s * 0.27, H - 0.02, -r, 0.11, 0.21, 0.05, brass, 0.008, GOLD)
  }
  for (const r of [inner - 0.28, 3.25, outer + 0.28]) b.box(0, H - 0.06, -r, 0.6, 0.1, 0.09, lacquer, 0.014, WOOD)
  // Four boards for whoever turns the crank, worn in two places by the same two feet.
  for (let i = 0; i < 4; i++) slab((i - 1.5) * 0.21, H - 0.15, -(inner - 0.42), 0.195, 0.045, 0.9, tint(plank, 0.86 + 0.22 * wild(i)), { r: 0.014, lip: 0.01, k: 3 })
  for (const s of [-1, 1]) b.lathe(s * 0.15, H - 0.127, -(inner - 0.35), [[0, 0.075], [0.001, 0.001]], tint(plank, 1.3), WOOD, 14)
}
function tambour(b, tour) {
  if (!tour) {
    for (const s of [-1, 1]) {
      b.box(s * 0.3, H + 0.2, -2.92, 0.05, 0.42, 0.26, tint(vermilion, 0.92), 0.018, WOOD)
      b.ball(s * 0.332, H + 0.3, -2.92, 0.012, 0.045, 0.045, brass, GOLD, 12)
    }
    // The pawl, held by its own weight.
    b.pipe([V(0.2, H + 0.49, -3.03), V(0.2, H + 0.44, -2.98), V(0.2, H + 0.41, -2.93)], [0.016, 0.018, 0.01], brass, GOLD, 8)
    return
  }
  b.place(0, 0, 0, [0, 0, PI / 2], () => {
    b.lathe(0, -0.24, 0, [[0, 0.001], [0.001, 0.13], [0.02, 0.13], [0.022, 0.085], [0.36, 0.085], [0.362, 0.13], [0.38, 0.13], [0.381, 0.001]], tint(plank, 1.05), WOOD, 24)
    for (let i = 0; i < 9; i++) b.lathe(0, -0.2 + i * 0.036, 0, [[0, 0.086], [0.006, 0.102], [0.018, 0.108], [0.03, 0.102], [0.036, 0.086]], (k, j) => tint(straw, (k + j) % 3 ? 1 : 0.72), CLOTH, 24, null, false)
    b.lathe(0, 0.16, 0, [[0, 0.001], [0.001, 0.1], [0.026, 0.1], [0.027, 0.001]], brass, GOLD, 24)
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; b.place(0.108 * cos(a), 0.173, 0.108 * sin(a), [0, -a, 0], () => b.box(0, 0, 0, 0.03, 0.024, 0.016, brass, 0.003, GOLD)) }
  })
  // The crank, both sides, a handle worn thin on the right.
  for (const s of [-1, 1]) {
    b.pipe([V(s * 0.24, 0, 0), V(s * 0.4, 0, 0)], 0.019, iron, METAL, 8)
    b.box(s * 0.4, s * 0.12, 0, 0.026, 0.27, 0.036, iron, 0.006, METAL)
    b.lathe(0, 0, 0, [[0, 0.001]], brass, METAL, 3)
    b.place(s * 0.47, s * 0.235, 0, [0, 0, PI / 2], () => b.lathe(0, -0.075, 0, [[0, 0.004], [0.01, 0.022], [0.07, s > 0 ? 0.018 : 0.024], [0.14, 0.022], [0.15, 0.004]], tint(plank, 1.2), WOOD, 12))
  }
}
function chariot(b) {
  const { slab } = craft(b)
  slab(0, H + 0.145, 0, 0.66, 0.05, 0.4, tint(vermilion, 0.95), { r: 0.03, lip: 0.012 })
  for (const s of [-1, 1]) for (const z of [-0.13, 0.13]) {
    b.place(s * 0.27, H + 0.13, z, [0, 0, PI / 2], () => b.lathe(0, -0.022, 0, [[0, 0.001], [0.001, 0.042], [0.022, 0.036], [0.043, 0.042], [0.044, 0.001]], brass, GOLD, 16))
  }
  for (const s of [-1, 1]) b.box(s * 0.055, H + 0.02, 0, 0.02, 0.24, 0.1, brass, 0.006, GOLD)
  b.place(0, H, 0, [0, 0, PI / 2], () => b.lathe(0, -0.034, 0, [[0, 0.001], [0.001, 0.082], [0.02, 0.06], [0.048, 0.06], [0.067, 0.082], [0.068, 0.001]], tint(iron, 1.3), METAL, 22))
  // The lantern of whoever looks down.
  b.pipe([V(0, H + 0.1, 0.17), V(0, H + 0.02, 0.24), V(0, H - 0.09, 0.24)], 0.009, iron, METAL, 6)
  for (const y of [-0.11, -0.37]) b.lathe(0, H + y, 0.24, [[-0.018, 0.045], [0, 0.07], [0.018, 0.045]], lacquer, WOOD, 16)
}
const flamme = (b) => b.lathe(0, H - 0.36, 0.24, array(8, (j) => [j * 0.034, 0.05 + 0.042 * sin((j / 7) * PI)]), 0xffc677, LIGHT, 16)

// A pole over the edge of the beam, with a ring at the end: the others go fishing.
export function perche(parent, mat, { x, y, z, vers, long = 3 }) {
  const root = group(parent, x, y, z), b = new Batch()
  root.rotation.y = vers
  b.pipe([V(0, -0.02, 0.7), V(0, 0.06, -0.2), V(0, 0.36, -long * 0.6), V(0, 0.46, -long)], [0.034, 0.036, 0.026, 0.017], 0x9aa35e, WOOD, 9)
  for (const k of [0.1, 0.34, 0.58, 0.8]) b.ball(0, -0.02 + 0.5 * k, 0.7 - (long + 0.7) * k, 0.036 - 0.012 * k, 0.036 - 0.012 * k, 0.012, 0x7a8348, WOOD, 9)
  b.ring(0, 0.4, -long, 0.04, 0.04, 0.007, brass, METAL, 16, 6)
  for (const k of [0, 0.035, 0.07]) b.lathe(0, 0.0 + k * 0.1, 0, [[0, 0.001]], straw, CLOTH, 3)
  b.mesh(root, mat)
  return { root, bout: { x: x - Math.sin(vers) * long, y: y + 0.36, z: z - Math.cos(vers) * long }, dispose() { root.removeFromParent(); root.traverse((o) => o.geometry?.dispose()) } }
}
// A small oil lamp for each place of the table. `feu` is the flame and its glass.
export function lampes(parent, mat, liste) {
  const b = new Batch(), f = new Batch()
  for (const p of liste) b.lathe(p.x, p.y, p.z, [[0, 0.001], [0.001, 0.05], [0.01, 0.052], [0.022, 0.03], [0.06, 0.014], [0.1, 0.016], [0.112, 0.042], [0.132, 0.05], [0.142, 0.046]], brass, GOLD, 18)
  const pieds = b.mesh(parent, mat)
  const feux = liste.map((p) => {
    f.lathe(0, 0, 0, array(8, (j) => [j * 0.02, 0.034 + 0.014 * sin((j / 7) * PI)]), 0xffc677, LIGHT, 14)
    const m = f.mesh(parent, mat)
    m.position.set(p.x, p.y + 0.142, p.z)
    m.castShadow = false
    return m
  })
  return { pieds, feux, dispose() { for (const m of [pieds, ...feux]) { m.removeFromParent(); m.geometry.dispose() } } }
}

export function treuil(parent, mat) {
  const root = group(parent), fixe = new Batch(), p = new Batch(), t = new Batch(), c = new Batch(), f = new Batch()
  rails(fixe)
  fixe.mesh(root, mat)
  const tourne = group(root)
  pont(p)
  tambour(p, false)
  p.mesh(tourne, mat)
  const axe = group(tourne, 0, H + 0.3, -2.92)
  tambour(t, true)
  t.mesh(axe, mat)
  const roule = group(tourne)
  chariot(c)
  flamme(f)
  c.mesh(roule, mat)
  const feu = f.mesh(roule, mat)
  feu.castShadow = false
  // From the drum to the pulley, along the bridge: one metre, stretched.
  const l = new Batch()
  l.pipe([V(0, 0, 0), V(0, 0, -1)], 0.021, straw, CLOTH, 7)
  const cable = l.mesh(tourne, mat)
  cable.position.set(0, H + 0.2, -2.92)
  return {
    root, tourne, roule, axe,
    // phi and r of the trolley, and the length of rope that has run.
    set(phi, r, corde) {
      tourne.rotation.y = -phi
      roule.position.z = -r
      axe.rotation.x = corde / 0.1
      cable.scale.z = Math.max(0.05, r - 2.92)
      cable.rotation.x = -Math.atan2(0.16, Math.max(0.3, r - 2.92))
    },
    // Where the rope leaves the pulley, and where it leaves the drum, in the room.
    sortie: (phi, r) => ({ ...polaire(phi, r), y: H - 0.06 }),
    enroule: (phi) => ({ ...polaire(phi, 2.97), y: H + 0.2 }),
    dispose() { root.removeFromParent(); root.traverse((o) => o.geometry?.dispose()) },
  }
}
