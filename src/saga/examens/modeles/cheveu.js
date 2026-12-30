import { Batch, V, CLOTH, WOOD, GOLD, METAL, PI, sin, array, tint, group } from '../../../geo.js'

// What it takes to measure a blow that has not landed.
//
// A ruler from school: 22 cm of beech, brass along one edge, ink in the lines.
// The end with the zero broke off long ago and somebody has sanded it. Lies along
// +x, the broken end at the origin, its marks towards +z and towards the sky.
const traits = {
  1: [[[0.25, 0.8], [0.5, 1], [0.5, 0]]], 2: [[[0.1, 0.8], [0.35, 1], [0.8, 0.85], [0.8, 0.6], [0.1, 0], [0.9, 0]]], 3: [[[0.1, 1], [0.85, 1], [0.4, 0.58], [0.85, 0.4], [0.75, 0.05], [0.1, 0.05]]],
  4: [[[0.65, 0], [0.65, 1], [0.05, 0.35], [0.95, 0.35]]], 5: [[[0.85, 1], [0.2, 1], [0.15, 0.55], [0.7, 0.6], [0.85, 0.25], [0.6, 0], [0.1, 0.05]]], 6: [[[0.75, 1], [0.2, 0.55], [0.15, 0.15], [0.5, 0], [0.85, 0.2], [0.7, 0.5], [0.2, 0.45]]],
  7: [[[0.1, 1], [0.9, 1], [0.35, 0]]], 8: [[[0.5, 0.55], [0.2, 0.8], [0.5, 1], [0.8, 0.8], [0.5, 0.55], [0.15, 0.22], [0.5, 0], [0.85, 0.22], [0.5, 0.55]]], 9: [[[0.85, 0.55], [0.4, 0.5], [0.2, 0.8], [0.5, 1], [0.85, 0.85], [0.8, 0.4], [0.45, 0]]], 0: [[[0.5, 0], [0.15, 0.3], [0.15, 0.7], [0.5, 1], [0.85, 0.7], [0.85, 0.3], [0.5, 0]]],
}
export function regle(parent, mat) {
  const root = group(parent), b = new Batch(), L = 0.215, h = 0.029, e = 0.0036, bois = 0xe0b97c, encre = 0x3a2a24
  b.box(L / 2 + 0.004, 0, 0, L - 0.008, h, e, (i) => bois, 0.0012, WOOD)
  // Where it broke: three splinters, worn smooth.
  for (const [y, l, w] of [[0.0085, 0.0075, 0.0105], [-0.001, 0.0045, 0.0085], [-0.0095, 0.009, 0.0095]]) b.box(0.0085 - l / 2, y, 0, l, w, e * 0.92, tint(bois, 0.86), 0.0011, WOOD)
  b.box(L / 2 + 0.006, h / 2 - 0.0002, 0, L - 0.014, 0.0022, e * 1.25, 0xc99a45, 0.0004, GOLD)
  for (const s of [1, -1]) {
    const z = s * (e / 2 + 0.0002)
    // The first line that is left is the one. Half centimetres are shorter.
    for (let i = 2; i <= 41; i++) { const x = i * 0.005, l = i % 2 ? 0.005 : i % 10 ? 0.0078 : 0.0105; b.box(x, h / 2 - 0.0013 - l / 2, z, 0.0007, l, 0.0005, encre, 0, CLOTH) }
    for (let n = 1; n <= 20; n++) {
      const texte = String(n), t = 0.0072, large = 0.0043
      ;[...texte].forEach((d, k) => { for (const l of traits[d]) b.pipe(l.map(([u, v]) => V(n * 0.01 + s * ((k - (texte.length - 1) / 2) * large * 1.12 + (u - 0.5) * large), -0.0066 + v * t, z)), 0.00042, encre, CLOTH, 4) })
    }
  }
  // A name, on the back of every school ruler ever made: hers has a small knot.
  b.ring(L - 0.008, -0.004, 0, 0.0026, 0.0034, 0.0012, 0x8a5a34, WOOD, 12, 4)
  b.pipe([V(L - 0.008, -0.004, 0.003), V(L + 0.004, -0.014, 0.005), V(L + 0.003, -0.032, 0.002), V(L + 0.009, -0.046, 0.001)], 0.0011, 0xb3392f, CLOTH, 5)
  b.mesh(root, mat)
  return root
}

// A willow stick with a red thread at the end, and a brass bead on the thread.
// The tip is the origin, the stick goes away along -z and slightly up. The
// thread hangs in the plane x: whoever pushes air towards -x moves it that way.
//   pousse   metres by which something pushes the bead towards -x
//   vent     air alone, in radians
export function fil(parent, mat, { long = 0.19, tige = 0.46 } = {}) {
  const root = group(parent), b = new Batch(), n = 7, l = long / n
  b.pipe(array(9, (i) => V(0.004 * sin(i * 0.9), 0.012 * (i / 8) ** 2 * 6 * 0.6, -(i / 8) * tige + 0.012)), array(9, (i) => 0.0028 + 0.0036 * (i / 8)), (i) => tint(0xc9a468, 0.92 + 0.12 * ((i * 5) % 3)), WOOD, 8)
  for (const i of [2, 4, 6]) b.ball(0.004 * sin(i * 0.9), 0.012 * (i / 8) ** 2 * 3.6 + 0.0016, -(i / 8) * tige + 0.012, 0.0058, 0.0052, 0.0052, 0xa07c46, WOOD, 7)
  b.ring(0, 0, 0.001, 0.0024, 0.0034, 0.0016, 0xb3392f, CLOTH, 10, 4)
  b.mesh(root, mat)
  const noeuds = []
  let parent_ = root
  for (let i = 0; i < n; i++) {
    const g = group(parent_, 0, i ? -l : 0, 0), q = new Batch()
    q.pipe([V(0, 0, 0), V(0, -l, 0)], 0.0013, 0xd0352a, CLOTH, 6)
    if (i === n - 1) { q.ball(0, -l - 0.004, 0, 0.0058, 0.0058, 0.0058, 0xd8a437, GOLD, 12); q.ring(0, -l + 0.0012, 0, 0.0014, 0.0024, 0.0013, 0x8f6420, METAL, 9, 4) }
    q.mesh(g, mat)
    noeuds.push(g)
    parent_ = g
  }
  let a = 0, v = 0, cote = 0, vc = 0
  return {
    root, long,
    // So near, a thread is as wide as a rope: it is drawn finer than it is.
    fin(k) { noeuds[0].scale.set(k, 1, k) },
    // Positive a: the bead goes towards -x.
    get angle() { return a },
    update(dt, time, { pousse = 0, vent = 0 } = {}) {
      const but = pousse > 0 ? Math.asin(Math.min(0.92, pousse / long)) : vent
      v += ((but - a) * (pousse > 0 ? 900 : 62) - v * (pousse > 0 ? 46 : 2.6)) * dt
      a += v * dt
      if (pousse > 0 && a < but) { a = but; v = Math.max(v, 0) }
      vc += ((0.02 * sin(time * 1.3) - cote) * 50 - vc * 1.6) * dt
      cote += vc * dt
      noeuds.forEach((g, i) => { g.rotation.z = i ? (pousse > 0 ? -a * 0.02 : -v * 0.006 * i) : -a; g.rotation.x = i ? 0 : cote })
    },
    clear() { root.removeFromParent(); root.traverse((o) => o.isMesh && !o.userData.double && o.geometry.dispose()) },
  }
}

// Numbers as one says them.
const petits = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'], dizaines = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' }
export function lettres(n) {
  n = Math.max(0, Math.min(69, Math.round(n)))
  if (n <= 16) return petits[n]
  if (n < 20) return 'dix-' + petits[n - 10]
  const d = dizaines[Math.floor(n / 10)], u = n % 10
  return u === 0 ? d : u === 1 ? d + ' et un' : d + '-' + petits[u]
}
