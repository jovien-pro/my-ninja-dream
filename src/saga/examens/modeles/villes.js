import { Papier, rond, mix } from './papier.js'
import { PI, sin } from '../../../geo.js'

// Six pictures for the round room: the five cities as somebody remembers them, and
// the last one, which had never been raised. Painted from the middle outwards.
const { abs, max, min, floor } = Math, T = 2 * PI
const wild = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - floor(s) }
// Hills, mountains, waves: whole numbers of turns, so that the circle closes.
const dos = (n, a, d = 0) => (p) => a * (0.5 + 0.5 * sin(n * p + d))
const pics = (n, a, d = 0) => (p) => { const u = ((((p + d) / T) * n) % n + n) % n, i = floor(u), v = u - i, h = (j) => 0.35 + 0.65 * wild((j % n) + n * 3.1 + d); return a * max(h(i) * (1 - v) ** 1.15, h(i + 1) * v ** 1.15) }
const nuages = (n, a, d = 0) => (p) => { const u = (((p + d) / T) * n) % 1, i = floor(((p + d) / T) * n) % n, w = 0.6 + 0.4 * wild(i + d * 7); return a * w * Math.sqrt(max(0, 1 - (2 * abs(u) - 1) ** 2)) }
const somme = (...f) => (p) => f.reduce((a, g) => a + (typeof g === 'number' ? g : g(p)), 0)
const rect = (x, y, w, h) => [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x - w / 2, y + h]]
const autour = (n, d, f) => { for (let i = 0; i < n; i++) f(((i + d + 0.5 * (wild(i * 3 + n) - 0.5)) / n) * T, i, (k) => wild(i * 17 + k * 5 + n)) }
const ciel = (b, bas, haut, k = 1) => b.bande(13.1, () => 8.6, bas, haut, { tranche: null, k, pas: 6 })

// ------------------------------------------------------------- 1. The tide of glass
function suna() {
  const b = new Papier()
  ciel(b, 0xffd79a, 0xd97a54)
  b.forme(3.5, 12.9, rond(0, 3.5, 2.1, 2.1, 40), 0xffb65c, 0xffe9a8, { k: 1.25 })
  for (const [r, y, w] of [[3.1, 5, 2.4], [4.1, 4.3, 3], [0.7, 5.4, 2.8], [5.6, 5.1, 2.2], [1.9, 4.7, 2.6]]) b.forme(r, 12.7, [[-w, y], [-w * 0.4, y + 0.1], [w * 0.3, y + 0.16], [w, y + 0.03], [w * 0.4, y - 0.1], [-w * 0.5, y - 0.12]], 0xffe3b0, 0xffd29a, { tranche: null })
  b.bande(12.3, somme(1.5, dos(3, 1.3, 0.6), dos(7, 0.45, 2)), 0xe8a765, 0xf2bd7c)
  // Bulbs, necks and domes: a street of bottles seen against the light.
  autour(15, 0.2, (phi, i, w) => {
    const h = 3 + 2.7 * w(1), l = 0.85 + 0.45 * w(2), g = [0x6fbdb4, 0x8fd0bd, 0x5a9fb0, 0xe0b26a][floor(w(3) * 4)]
    const profil = [[1, 0], [1.05, 0.25], [0.8, 0.42], [0.5, 0.5], [0.46, 0.62], [0.72, 0.7], [0.66, 0.8], [0.3, 0.88], [0.1, 0.94], [0.04, 1.05]]
    b.forme(phi, 11.4, [...profil.map(([x, y]) => [x * l, 0.5 + y * h]), ...profil.slice().reverse().map(([x, y]) => [-x * l, 0.5 + y * h])], mix(g, 0x7a4a34, 0.45), g)
    // The light that goes through, and a small round window.
    b.forme(phi, 11.34, [[-l * 0.62, 0.7 + 0.05 * h], [-l * 0.42, 0.7 + 0.05 * h], [-l * 0.36, 0.5 + 0.4 * h], [-l * 0.6, 0.5 + 0.36 * h]], 0xf4fff4, 0xffffff, { tranche: null, k: 1.05 })
    b.forme(phi, 11.33, rond(l * 0.12, 0.5 + 0.24 * h, 0.13), 0xffdf8a, 0xffefb8, { tranche: null, k: 1.3 })
  })
  b.bande(10.4, somme(0.55, dos(4, 0.95, 1.9), dos(9, 0.22, 0.4)), 0xc87c42, 0xdf9a57)
  // Reeds of glass, in tufts.
  autour(22, 0.6, (phi, i, w) => { for (let j = 0; j < 4; j++) { const x = (j - 1.5) * 0.17, h = 0.9 + 0.9 * w(j), d = 0.22 * (w(j + 7) - 0.5) * 2; b.forme(phi, 9.5, [[x - 0.035, 0], [x + 0.035, 0], [x + d + 0.02, h], [x + d * 1.2, h + 0.16], [x + d - 0.02, h]], 0x4d938c, 0xc9f2de, { w: 0.018 }) } })
  b.bande(8.6, somme(0.12, dos(5, 0.34, 0.9), dos(11, 0.1)), 0x9c5730, 0xc47a43)
  return b
}

// ------------------------------------------------------------- 2. The bastion
function iwa() {
  const b = new Papier()
  ciel(b, 0xc7bfb2, 0x69758c)
  b.forme(5.4, 12.9, rond(0, 5.2, 0.8, 0.8, 30), 0xf2ead6, 0xffffff)
  b.bande(12.5, somme(2, pics(11, 3.3, 0.3)), 0x8b8f9c, 0xa5a8b2)
  b.bande(11.9, somme(1.1, pics(9, 3.1, 2.1)), 0x6d6a70, 0x85817f)
  // A mountain with everybody's name on it: lines of small strokes, very straight.
  for (const [phi, n] of [[1.2, 9], [2.9, 11], [4.6, 10]]) {
    b.forme(phi, 11.5, [[-3.3, 0.2], [3.3, 0.2], [2.7, 2.7], [1.6, 4.5], [0.2, 5.1], [-1.3, 4.6], [-2.6, 2.9]], 0x5b5654, 0x7c756e)
    for (let j = 0; j < n; j++) for (let i = 0; i < 8; i++) { const y = 0.9 + j * 0.31, l = 2.5 - max(0, y - 2.4) * 0.8; if (wild(i + j * 9 + phi) < 0.86) b.forme(phi, 11.44, rect(-l + (i + 0.5) * (l / 4), y, (l / 4) * (0.45 + 0.4 * wild(i * 3 + j)), 0.1), 0xb9ab95, 0xd8cab2, { tranche: null }) }
  }
  // The wall and its towers, block after block.
  const creneau = (p) => 1.65 + (floor((p / T) * 96) % 2 ? 0.32 : 0)
  b.bande(10.6, creneau, 0x4d4745, 0x6b625c, { pas: 72 })
  autour(9, 0.5, (phi, i, w) => {
    const h = 3.1 + 1.6 * w(1), l = 0.85 + 0.25 * w(2)
    b.forme(phi, 10.5, [[-l * 1.15, 0], [l * 1.15, 0], [l, h], [l * 1.25, h], [l * 1.25, h + 0.5], [l * 0.7, h + 0.5], [l * 0.7, h + 0.3], [l * 0.25, h + 0.3], [l * 0.25, h + 0.5], [-l * 0.25, h + 0.5], [-l * 0.25, h + 0.3], [-l * 0.7, h + 0.3], [-l * 0.7, h + 0.5], [-l * 1.25, h + 0.5], [-l * 1.25, h], [-l, h]], 0x5a504a, 0x857a6e)
    b.forme(phi, 10.45, [...rect(0, h * 0.55, 0.26, 0.5).slice(0, 2), ...rond(0, h * 0.55 + 0.5, 0.13, 0.13, 8, 0, PI)], 0xffb45a, 0xffd890, { tranche: null, k: 1.25 })
    if (i % 2) b.forme(phi, 10.4, [[-0.28, h - 0.3], [0.28, h - 0.3], [0.28, h - 1.35], [0, h - 1.15], [-0.28, h - 1.35]], 0x8f3a30, 0xb04c3c, { w: 0.02 })
  })
  autour(26, 0.1, (phi, i, w) => { const l = 0.4 + 0.5 * w(1), h = 0.35 + 0.6 * w(2); b.forme(phi, 8.9 + 0.3 * w(5), [[-l, -0.2], [l, -0.2], [l * 0.95, h * 0.7], [l * 0.5, h], [-l * 0.6, h * 0.94], [-l * 1.02, h * 0.55]], 0x463f3d, mix(0x7b7168, 0x9a8c7a, w(3))) })
  return b
}

// ------------------------------------------------------------- 3. The rampart in the storm
function kumo() {
  const b = new Papier()
  ciel(b, 0x7f6fae, 0x232548)
  b.bande(12.8, somme(4.9, nuages(9, 1.7, 0.2)), 0x3a3766, 0x54508a, { tranche: 0xb9b0e6 })
  b.bande(12.5, somme(1.9, pics(8, 4, 1)), 0x3c4470, 0x5b6699, { tranche: null })
  // Snow on the peaks: the same line, cut lower down in teeth.
  b.bande(12.2, somme(1.1, pics(7, 4.6, 2.6)), 0x3a3f66, 0xe9ecfb, { tranche: 0xffffff })
  b.bande(11.8, somme(1.5, nuages(13, 1.15, 0.7)), 0x6b62a0, 0xa79cd8, { tranche: 0xf2ecff })
  // Lightning, cut in gold.
  for (const [phi, h, m] of [[0.5, 6.6, 1], [2.45, 7, -1], [4.05, 6.4, 1], [5.5, 6.9, -1]]) b.forme(phi, 11.7, [[0, h], [0.34 * m, h], [0.05 * m, h - 1.5], [0.5 * m, h - 1.45], [-0.05 * m, h - 3], [0.28 * m, h - 2.95], [-0.45 * m, h - 5], [-0.12 * m, h - 3.25], [-0.42 * m, h - 3.3], [-0.12 * m, h - 1.75], [-0.42 * m, h - 1.8]], 0xffe07a, 0xfff6c8, { k: 1.6 })
  b.bande(10.9, somme(0.9, nuages(17, 0.9, 1.4)), 0x8c82be, 0xcfc6f2, { tranche: 0xffffff })
  // The spikes Kinji plants, with their ribbons, one for each family.
  autour(16, 0.3, (phi, i, w) => {
    const h = 3 + 2.1 * w(1), c = [0xe0563f, 0xf0b23f, 0x4aa3a0, 0xe98aa0][i % 4]
    b.forme(phi, 10.2, [[-0.07, 0], [0.07, 0], [0.035, h], [0, h + 0.5], [-0.035, h]], 0x34304a, 0xc9a24e, { w: 0.02 })
    b.forme(phi, 10.17, rond(0, h - 0.05, 0.12, 0.12, 12), 0xd9ae4c, 0xffe08c, { w: 0.02, k: 1.1 })
    b.forme(phi, 10.15, [[0.03, h - 0.5], [0.5, h - 0.36], [0.95, h - 0.56], [1.35, h - 0.4], [1.28, h - 0.58], [0.95, h - 0.75], [0.5, h - 0.54], [0.03, h - 0.68]], c, mix(c, 0xffffff, 0.25), { w: 0.018 })
  })
  b.bande(9.4, (p) => 0.62 + (floor((p / T) * 60) % 3 ? 0.26 : 0), 0x4a4668, 0x6e6a96, { pas: 54 })
  b.bande(8.6, somme(0.02, nuages(21, 0.44, 0.3)), 0xa9a0d6, 0xeae5ff, { tranche: 0xffffff })
  return b
}

// ------------------------------------------------------------- 4. The jetty in the mist
function kiri() {
  const b = new Papier()
  ciel(b, 0xe3ecdf, 0x8fb0b0)
  b.forme(2.2, 12.9, rond(0, 4.6, 1.15, 1.15, 34), 0xf7f6e2, 0xffffff, { tranche: null, k: 1.05 })
  b.bande(12.5, somme(1.6, pics(7, 1.9, 0.9)), 0xc3d6cf, 0xb2cac7, { tranche: null })
  // Masts asleep, one behind the other; the nearest is the darkest.
  const navire = (phi, r, e, c, clair) => {
    b.forme(phi, r, [[-2.2, 0.5], [2, 0.5], [2.65, 1.45], [1.5, 1.3], [-1.6, 1.26], [-2.7, 1.6]], c, clair, { e })
    for (const [x, h] of [[-1.05, 4.1], [0.5, 4.9]]) {
      b.forme(phi, r + 0.02, rect(x, 1.2, 0.1, h - 1.2), c, clair, { e, w: 0.015 })
      for (const y of [h - 0.75, h - 1.75]) b.forme(phi, r + 0.01, [[x - 0.95, y], [x + 0.95, y + 0.06], [x + 0.92, y - 0.16], [x + 0.3, y - 0.24], [x - 0.4, y - 0.2], [x - 0.9, y - 0.13]], mix(c, 0xe9e2cf, 0.45), mix(clair, 0xf2ead8, 0.5), { e, w: 0.015 })
    }
  }
  navire(0.55, 12.2, 0.85, 0xa9c0bd, 0x9fb8b8)
  navire(3.5, 12.1, 0.8, 0xa3bbb9, 0x99b3b4)
  navire(5.1, 12.2, 0.9, 0xa9c0bd, 0x9fb8b8)
  b.bande(11.8, somme(0.9, nuages(9, 0.5, 0.2)), 0xe6efe6, 0xdbe8e0, { tranche: 0xffffff, w: 0.03 })
  navire(1.75, 11.4, 1.25, 0x55777c, 0x6c8e90)
  navire(4.3, 11.3, 1.3, 0x4c6f76, 0x64878b)
  // Houses on legs, with a lamp that has been left on.
  autour(11, 0.75, (phi, i, w) => {
    const l = 1.1 + 0.35 * w(1), h = 1.9 + 0.6 * w(2), y = 1
    for (const x of [-l * 0.8, 0, l * 0.8]) b.forme(phi, 10.72, rect(x, -0.5, 0.09, y + 0.6), 0x2f474d, 0x3d585c, { w: 0.012 })
    b.forme(phi, 10.7, rect(0, y, 2 * l, h * 0.62), 0x36525a, 0x4d6c70)
    b.forme(phi, 10.65, [[-l * 1.32, y + h * 0.56], [l * 1.32, y + h * 0.56], [l * 0.95, y + h * 0.8], [l * 0.3, y + h * 1.14], [-l * 0.3, y + h * 1.14], [-l * 0.95, y + h * 0.8]], 0x233a42, 0x35515a)
    b.forme(phi, 10.63, rect(-l * 0.3, y + 0.22, 0.4, 0.4), 0xffcf7e, 0xffe6ad, { tranche: 0x233a42, w: 0.022, k: i % 3 ? 1.25 : 0.55 })
  })
  b.bande(9.9, somme(0.42, nuages(12, 0.42, 1.1)), 0xf0f5ee, 0xe2ece4, { tranche: 0xffffff, w: 0.03 })
  // Waves in scales, as on a printed cloth.
  for (const [r, y, d, c] of [[9.3, 0.42, 0, 0x5f8f96], [8.95, 0.24, 0.5, 0x3f7480], [8.6, 0.06, 0, 0x2b5a68]]) {
    const n = 48
    for (let i = 0; i < n; i++) { const phi = ((i + d) / n) * T; for (const [e, k] of [[0.62, 0], [0.45, 1], [0.27, 0]]) b.forme(phi, r - 0.01 * (0.62 - e) * 10, rond(0, y - 0.32, e, e * 0.9, 14, 0, PI), k ? 0xe8f2ea : c, k ? 0xffffff : mix(c, 0xffffff, 0.12), { tranche: k || e < 0.6 ? null : 0xe8f2ea, w: 0.02 }) }
  }
  return b
}

// ------------------------------------------------------------- 5. The hall in the rain
function ame() {
  const b = new Papier()
  ciel(b, 0x3f6f7c, 0x14283c)
  b.bande(12.8, somme(5.2, nuages(11, 1.2, 0.5)), 0x1c3246, 0x27455a, { tranche: 0x5f8b99, w: 0.03 })
  const tour = (phi, r, h, l, c, i) => {
    b.forme(phi, r, [[-l, 0], [l, 0], [l, h * 0.62], [l * 0.72, h * 0.66], [l * 0.72, h * 0.9], [l * 0.3, h], [l * 0.06, h], [0, h * 1.12], [-l * 0.06, h], [-l * 0.3, h], [-l * 0.72, h * 0.9], [-l * 0.72, h * 0.66], [-l, h * 0.62]], mix(c, 0x3f7480, 0.3), c, { tranche: 0x86b3bb, w: 0.025 })
    for (let j = 0; j < 7; j++) for (let k = -1; k <= 1; k++) if (wild(i * 31 + j * 7 + k) > 0.45 && 0.7 + j * 0.52 < h * 0.6) b.forme(phi, r - 0.04, rect(k * l * 0.55, 0.7 + j * 0.52, l * 0.3, 0.27), 0xffc268, 0xffdf9a, { tranche: null, k: 1.15 })
    // A pipe along the wall, with its elbow over the street.
    b.forme(phi, r - 0.06, [[l * 0.86, 0], [l * 1.04, 0], [l * 1.04, h * 0.5], [l * 1.7, h * 0.5], [l * 1.7, h * 0.5 + 0.17], [l * 0.86, h * 0.5 + 0.17]], 0x6a4a3a, 0xa8714b, { tranche: 0xd9a070, w: 0.012 })
  }
  autour(13, 0.1, (phi, i, w) => tour(phi, 12.1, 4.4 + 2.2 * w(1), 0.62 + 0.25 * w(2), 0x244558, i))
  autour(12, 0.6, (phi, i, w) => tour(phi, 11.2, 3 + 1.7 * w(1), 0.7 + 0.3 * w(2), 0x1b3646, i + 40))
  // Wires from one tower to the next, and what hangs there.
  for (let i = 0; i < 10; i++) {
    const a = (i + 0.2) * (T / 10), y = 3.4 + 0.8 * wild(i + 5), n = 12, h = (u) => y - 0.55 * (1 - (2 * u - 1) ** 2)
    for (let j = 0; j < n; j++) { const phi = a + ((j + 0.5) / n) * (T / 10), l = (10.6 * T) / 10 / n / 2 + 0.01, y0 = h(j / n), y1 = h((j + 1) / n); b.forme(phi, 10.6, [[-l, y0], [l, y1], [l, y1 + 0.03], [-l, y0 + 0.03]], 0x0f1f2c, 0x0f1f2c, { tranche: null }) }
    const lp = a + 0.5 * (T / 10); b.forme(lp, 10.55, rond(0, h(0.5) - 0.3, 0.2, 0.26, 16), 0xe8734a, 0xffb36a, { w: 0.02, k: 1.25 })
  }
  // A crowd of umbrellas, back to back.
  autour(30, 0.4, (phi, i, w) => {
    const c = [0xb8493c, 0x3f7f86, 0xd29a45, 0x6a5a86, 0x4c6f58][floor(w(1) * 5)], y = 0.95 + 0.5 * w(2), l = 0.62 + 0.12 * w(4)
    b.forme(phi, 9.9 - 0.5 * w(3), [[-0.24, -0.4], [0.24, -0.4], [0.2, y - 0.2], [-0.2, y - 0.2]], 0x132430, 0x1f3a48, { tranche: null })
    b.forme(phi, 9.86 - 0.5 * w(3), [[-l, y], [-l * 0.5, y - 0.07], [0, y], [l * 0.5, y - 0.07], [l, y], [l * 0.72, y + 0.24], [l * 0.3, y + 0.38], [0, y + 0.42], [0, y + 0.52], [-0.02, y + 0.42], [-l * 0.3, y + 0.38], [-l * 0.72, y + 0.24]], mix(c, 0x0f1f2c, 0.25), c, { w: 0.022 })
  })
  b.bande(8.6, somme(0.16, dos(20, 0.07), dos(7, 0.06)), 0x1a3a48, 0x4d8b98, { tranche: 0xbfe3e6, w: 0.03 })
  return b
}

// ------------------------------------------------------------- 6. The one never raised
// The avenue, the roofs, the gate. Every window is cut out, and none is lit.
export const FENETRES = []
function konoha() {
  const b = new Papier(), nuit = 0x1a2140
  FENETRES.length = 0
  ciel(b, 0x4a4a78, 0x10142c)
  for (let i = 0; i < 90; i++) b.forme(wild(i) * T, 13, rond(0, 4.6 + 3.6 * wild(i + 300), 0.02 + 0.025 * wild(i + 90), undefined, 6), 0xdfe6ff, 0xffffff, { tranche: null, k: 0.9 })
  b.bande(12.6, somme(1.8, dos(3, 1.7, 1), dos(7, 0.5, 0.2)), 0x1d2747, 0x2a365c, { tranche: 0x55639a, w: 0.03 })
  b.bande(12.1, somme(1.3, nuages(29, 0.7, 0.4), dos(4, 0.6)), 0x16263a, 0x223a4a, { tranche: 0x4a6a78, w: 0.025 })
  const maison = (phi, r, l, h, i) => {
    const c = [0x2b3355, 0x342f50, 0x263a52, 0x3a3450][i % 4], etage = h > 1.9
    b.forme(phi, r, rect(0, 0, 2 * l, h), mix(c, 0x10142c, 0.35), c, { tranche: 0x5a6596, w: 0.02 })
    b.forme(phi, r - 0.05, [[-l * 1.28, h - 0.04], [-l * 1.05, h + 0.06], [-l * 0.62, h + 0.48], [l * 0.62, h + 0.48], [l * 1.05, h + 0.06], [l * 1.28, h - 0.04], [l * 1.2, h - 0.14], [-l * 1.2, h - 0.14]], 0x1a2342, 0x36426e, { tranche: 0x7682b4, w: 0.025 })
    for (const y of etage ? [0.45, h * 0.56] : [0.45]) for (const x of l > 0.8 ? [-0.5, 0.5] : [0]) {
      b.forme(phi, r - 0.03, rect(x * l, y, 0.44, 0.44), 0x090c1c, 0x0c1024, { tranche: 0x4a557f, w: 0.016 })
      FENETRES.push({ phi, r: r - 0.06, x: x * l, y: y + 0.22 })
    }
  }
  autour(17, 0.2, (phi, i, w) => maison(phi, 11.3, 0.85 + 0.35 * w(1), 2 + 0.9 * w(2), i))
  // The tower at the end of the avenue, and the great gate in front of it.
  b.forme(0, 11.6, [[-1.1, 0], [1.1, 0], [0.95, 2.6], [1.35, 2.7], [0.8, 3.1], [0.75, 4.4], [1.1, 4.5], [0.6, 4.9], [0.55, 5.7], [0.85, 5.8], [0, 6.5], [-0.85, 5.8], [-0.55, 5.7], [-0.6, 4.9], [-1.1, 4.5], [-0.75, 4.4], [-0.8, 3.1], [-1.35, 2.7], [-0.95, 2.6]], 0x2a2c50, 0x4a4470, { tranche: 0x8a90c4, w: 0.03 })
  const v = 0x6a2f38
  for (const x of [-1.75, 1.75]) b.forme(PI, 10.9, rect(x, 0, 0.55, 3.5), mix(v, 0x10142c, 0.4), v, { tranche: 0xb0707a, w: 0.025 })
  b.forme(PI, 10.85, [[-3.1, 3.4], [3.1, 3.4], [3.4, 3.62], [2.3, 4.15], [-2.3, 4.15], [-3.4, 3.62]], 0x1a2342, 0x36426e, { tranche: 0x7682b4, w: 0.03 })
  b.forme(PI, 10.95, rect(0, 0, 3, 3.2), 0x23182c, 0x3a2438, { tranche: 0x7a4c58, w: 0.02 })
  autour(15, 0.7, (phi, i, w) => { if (abs(phi - PI) > 0.42 && phi > 0.25 && phi < T - 0.25) maison(phi, 10, 0.75 + 0.3 * w(1), 1.25 + 0.5 * w(2), i + 2) })
  b.bande(8.8, somme(0.1, nuages(34, 0.4, 0.2)), 0x12202e, 0x1e3644, { tranche: 0x466472, w: 0.025 })
  return b
}

// ------------------------------------------------ 0. The backs of the paintings
// What one sees when nothing is raised: raw canvas on its frames, turned to the
// wall, with the mark of its city stencilled in a corner.
function coulisse() {
  const b = new Papier(), bois = 0x5a3b28, lin = 0x8d7450, marque = 0x5b3a30
  const marques = [
    [[-0.3, 0], [0.3, 0], [0.34, 0.3], [0.12, 0.5], [0.12, 0.8], [-0.12, 0.8], [-0.12, 0.5], [-0.34, 0.3]], [[-0.4, 0], [0.4, 0], [0.4, 0.22], [0.22, 0.22], [0.22, 0.7], [-0.22, 0.7], [-0.22, 0.22], [-0.4, 0.22]],
    [[0, 0], [0.26, 0.42], [0.06, 0.42], [0.22, 0.85], [-0.24, 0.34], [-0.03, 0.34]], [[-0.45, 0.2], [-0.3, 0], [0.3, 0], [0.45, 0.2], [0.05, 0.2], [0.05, 0.85], [-0.02, 0.85], [-0.02, 0.2]],
    [[-0.12, 0], [0.12, 0], [0.3, 0.2], [0.3, 0.5], [0.12, 0.72], [-0.12, 0.72], [-0.3, 0.5], [-0.3, 0.2]],
  ]
  for (let s = 0; s < 20; s++) {
    const phi = ((s + 0.5) / 20) * T, w = 1.78, k = 0.62 + 0.12 * wild(s), h = 6.2 + 0.5 * wild(s + 40)
    b.forme(phi, 12.7, rect(0, -0.6, 2 * w, h), mix(lin, 0x5d4630, 0.25 * wild(s + 9)), mix(lin, 0x2c1d18, 0.62), { tranche: 0xb59a6c, w: 0.02, k })
    for (const [x, y, l, e] of [[-w + 0.08, -0.6, 0.16, h], [w - 0.08, -0.6, 0.16, h], [0, h - 0.76, 2 * w, 0.16], [0, 2.2 + 0.5 * wild(s + 3), 2 * w, 0.14], [0, -0.5, 2 * w, 0.2]]) b.forme(phi, 12.62, rect(x, y, l, e), bois, mix(bois, 0x241612, y > 3 ? 0.6 : 0.2), { tranche: 0x8d6244, w: 0.012, k })
    const d = s % 2 ? 1 : -1
    b.forme(phi, 12.6, [[-d * (w - 0.1), 2.5], [-d * (w - 0.3), 2.5], [d * (w - 0.1), h - 0.8], [d * (w - 0.3), h - 0.8]].sort((p, q) => Math.atan2(p[1] - 4, p[0]) - Math.atan2(q[1] - 4, q[0])), bois, 0x2c1b15, { tranche: null, k })
    b.forme(phi, 12.6, marques[s % 5].map(([x, y]) => [x * 0.8 + 0.7 * d, y * 0.8 + 0.75]), marque, marque, { tranche: null, k })
  }
  return b
}

export const VILLES = ['suna', 'iwa', 'kumo', 'kiri', 'ame', 'konoha'], peindre = { coulisse, suna, iwa, kumo, kiri, ame, konoha }
// The floor: the colours of its tiles, the quiet ones and the ones that sing.
export const SOLS = {
  bois: [[0x7a5238, 0x6d472f, 0x865b3f], 0xa87a4a],
  coulisse: [[0x7a5238, 0x6d472f, 0x865b3f], 0xa87a4a],
  suna: [[0xd9a25f, 0xcf9450, 0xe2b070], 0x7fc3b6],
  iwa: [[0x77706a, 0x6a645f, 0x857c73], 0xa39482],
  kumo: [[0x5a5684, 0x4f4b78, 0x67629a], 0xd9b04c],
  kiri: [[0x6c8a88, 0x5e7c7c, 0x7b9894], 0xdfe9dd],
  ame: [[0x2f5564, 0x284b5a, 0x386272], 0xd98a4c],
  konoha: [[0x2f3556, 0x282d4c, 0x383f64], 0x8a3f44],
}
