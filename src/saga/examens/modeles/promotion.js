import { mix, sin, cos, sqrt, max, PI, TAU, array, add, cross, unit, blend } from '../../cast/moule.js'
import { LEATHER, CLOTH, METAL } from '../../cast/matiere.js'
import { cord, ribbon, drape, BONE } from '../../cast/corps.js'
import { comb as peigne } from '../../cast/cheveux.js'
import { tailor } from '../../cast/fabrique.js'
import { box, ball, calf, forearm, vest } from '../../cast/vestiaire.js'

// The seven candidates and their twin, cut in the workshop of ../../cast/, plus
// what each of them would never leave at home. Lengths in millimetres, the body
// looks along +z and its left is +x.
const Y = [0, 1, 0], PAILLE = 0xd9b867, OR = 0xd9b45a, RUBAN = 0xf6e7b0
const axes = (h) => [[cos(h), 0, -sin(h)], Y, [sin(h), 0, cos(h)]]

const perle = (m, at, r, c, bone, kind) => { const old = m.bone; m.bone = bone; ball(m, at, r, c, 0, kind); m.bone = old }

// Anything turned on a lathe round the axis A: [[along, radius], ...].
function tourne(m, at, A, rows, c, { kind = LEATHER, bone = null, n = 14 } = {}) {
  const X = unit(cross(Math.abs(A[1]) > 0.9 ? [0, 0, 1] : Y, A)), Z = cross(A, X), k = m.many(n, 6)
  m.grid(rows.length, k, (i, j) => {
    const a = (i / k) * TAU, [l, r] = rows[j]
    return { p: add(add(add(at, A, l), X, r * cos(a)), Z, r * sin(a)), c: typeof c === 'function' ? c(j, a) : c, kind, bone }
  }, { loop: true })
}
// A knot of ribbon with two loops and two ends, in the axes X (across), Y, N.
function noeud(m, K, X, U, N, size, c, bone = null) {
  const at = (x, y, z) => add(add(add(K, X, x * size), U, y * size), N, z * size), os = () => bone
  for (const s of [-1, 1]) {
    ribbon(m, [at(0, 0, 0), at(s * 0.5, 0.36, 0.24), at(s * 1.02, 0.42, 0.14), at(s * 1.12, 0.02, 0.02), at(s * 0.62, -0.26, 0.02), at(0, 0, 0.02)], (t) => size * (0.62 - 0.4 * Math.abs(2 * t - 1) ** 3), { n: 26, c, edge: blend(c, 0xffffff, 0.45), bone: os, out: (o) => add(add(o, at(s * 0.62, 0.08, 0.1), -1), N, 0.001) })
    ribbon(m, [at(s * 0.04, -0.04, 0.06), at(s * 0.3, -0.52, 0.18), at(s * 0.46, -1.12, 0.12)], (t) => size * (0.24 + 0.24 * t), { n: 14, c: blend(c, 0x000000, 0.06), edge: blend(c, 0xffffff, 0.4), bone: os, out: () => N, sway: (t) => 0.5 * t })
  }
  box(m, at(0, 0, 0.14), [X, U, N], [size * 0.17, size * 0.21, size * 0.15], size * 0.12, { c: blend(c, 0xffffff, 0.12), kind: CLOTH, bone })
}

// The mark of the exam: a twist of straw rope round the left arm, over the
// sleeve, and a wooden tag with as many notches as the place on the list.
function brassard(m, B, number, o, y = 1216) {
  const arm = forearm(B, 1), bone = [[BONE.armL, 1]], h = 0.62
  for (const [d, r] of [[13, 7.4], [-1, 7.8], [-15, 7.2]]) cord(m, array(25, (i) => arm(i / 24, y + d + 2 * sin((i / 24) * TAU), o)), r, { n: 72, sides: 7, c: blend(PAILLE, 0x5a3a18, d ? 0.12 : 0), bone: () => bone, twist: 22, close: false })
  const u = (PI / 2 - h) / TAU, K = arm(u, y - 1, o + 9), [X, , N] = axes(h)
  perle(m, K, 13.5, blend(PAILLE, 0xffffff, 0.12), bone, CLOTH)
  for (const [x, l] of [[-15, 56], [17, 42]]) cord(m, [K, add(add(K, X, x * 0.7), Y, -l * 0.45), add(add(K, X, x), Y, -l)], (t) => 4.6 + 2.4 * t, { n: 12, sides: 6, c: PAILLE, bone: () => bone, twist: 7 })
  const P = add(add(K, Y, -44), N, 7)
  cord(m, [add(K, N, 6), add(P, Y, 24)], 1.8, { n: 5, sides: 5, c: 0x8c5a36, bone: () => bone, twist: 0 })
  box(m, P, [X, Y, N], [17, 27, 4], 3, { c: (x, v) => blend(0xc79a5c, 0x8a5c30, 0.18 + 0.14 * sin(v * 9 + x * 2)), bone })
  for (let i = 0; i < number; i++) box(m, add(add(add(P, X, i % 2 ? 6.6 : -6.6), Y, 14 - Math.floor(i / 2) * 10.5), N, 4), [X, Y, N], [4.8, 1.9, 1.1], 0.8, { c: 0x3a2418, bone })
}

// Five generations have passed: five small crests along the collar, one comb.
const setsu = {
  number: 2, manche: 21,
  spec: {
    sex: 'f', age: 16, bulk: 'mince', trade: 'lettré', extras: [], tones: { main: 0xe9e2f3, band: 0x5b4a92, under: 0xfdfaf4, sash: 0x8f74c8, legs: 0x3f3869 }, skin: 0xf6d3b2, eyes: 'violet', motif: null, freckles: false, glasses: false,
    hair: { cut: 'long', fringe: 'rideau', color: 0x211f33, pin: null }, tall: 1.03, face: { eye: { tilt: 6.4, up: 13 }, brow: { tilt: 2.6, arch: 6.6 }, mouth: { curl: 1.5 } }, look: { lashes: 1.3 },
  },
  wear(m, B) {
    for (let i = 0; i < 5; i++) {
      const y = 1376 - 31 * i, x = mix(-90, 52, max(0, (y - 1046) / 398) ** 0.88) + 47, h = B.angle(x, y, 20), P = B.at(h, y, 17), [X, , N] = axes(h * 0.8)
      cord(m, array(13, (k) => add(add(P, X, 9.5 * cos((k / 12) * TAU)), Y, 9.5 * sin((k / 12) * TAU))), 1.7, { n: 26, sides: 6, c: OR, kind: METAL, bone: B.torsoBone, twist: 0, close: false })
      for (const a of [0.52, 2.62, 4.71]) cord(m, [P, add(add(P, X, 8.4 * cos(a)), Y, 8.4 * sin(a))], 1.5, { n: 4, sides: 5, c: OR, kind: METAL, bone: B.torsoBone, twist: 0 })
      perle(m, add(P, N, 1), 2.6, blend(OR, 0xffffff, 0.3), B.torsoBone(P))
    }
  },
  comb(m, H, hair) {
    const { ring } = peigne(m, H, hair), a = 1.02, K = ring(a, 192, 13), A = ring(a - 0.2, 199, 13), Z = ring(a + 0.2, 183, 13), X = unit(add(Z, A, -1)), N = unit([K[0], 26, K[2]]), U = cross(N, X)
    cord(m, array(9, (i) => add(add(K, X, mix(-21, 21, i / 8)), U, 7 - 9 * (i / 4 - 1) ** 2)), 4.6, { n: 26, sides: 8, c: 0xdfe3ea, kind: METAL, bone: () => null, twist: 0, flat: 0.55 })
    for (let i = 0; i < 9; i++) cord(m, [add(add(K, X, -17 + 4.25 * i), U, 3), add(add(add(K, X, -16 + 4 * i), U, -13), N, -5)], 1.3, { n: 4, sides: 4, c: 0xc9ced8, kind: METAL, bone: () => null, twist: 0 })
    for (let i = 0; i < 5; i++) ball(m, add(add(add(K, X, -14 + 7 * i), U, 12.5 - 1.5 * Math.abs(i - 2)), N, 1), 3.5, 0x9b83d4)
    ball(m, add(add(K, U, 13), N, 3), 4.8, 0x7a5cc0)
  },
}
// Eleven years old, and the only one who knows what time it is.
const yuzu = {
  number: 3, manche: 13,
  spec: {
    sex: 'f', age: 11, bulk: 'normal', trade: 'enfant', tones: { main: 0xf3b83a, band: 0x3d7d57, under: 0xfcf3da, sash: 0x3d7d57, legs: 0x4f5170 }, skin: 0xf4c49a, eyes: 'vert', motif: 'dot', freckles: true, glasses: false,
    wear: { legs: 'bouffant', feet: 'sandales', extras: [] }, hair: { cut: 'couettes', fringe: 'droite', color: 0x9c4526, pin: null }, tall: 1.01, face: { eye: { up: 16.4 } }, stance: null,
  },
  wear(m, B) {
    const h = -1.02, P = B.at(h, 1010, 48), [X, , N] = axes(h), bone = [[BONE.waist, 1]], verre = 0xdfeeea
    cord(m, [B.at(h, 1074, 30), add(P, Y, 46)], 3, { n: 6, sides: 6, c: 0x8c5a36, bone: () => bone, twist: 5 })
    for (const s of [-1, 1]) tourne(m, add(P, Y, s * 39), Y, [[-5, 2], [-5, 23], [0, 26], [5, 23], [5, 2]], 0xc4913f, { kind: METAL, bone, n: 20 })
    tourne(m, P, Y, [[-34, 17], [-24, 19], [-13, 14], [-4, 5], [0, 3.4], [4, 5], [13, 14], [24, 19], [34, 17]], (j) => (j < 3 ? 0xeab647 : j > 5 && j < 7 ? 0xf2d489 : verre), { kind: METAL, bone, n: 18 })
    for (let i = 0; i < 3; i++) { const a = (i * TAU) / 3 + 0.5, q = add(add(P, X, 21.5 * cos(a)), N, 21.5 * sin(a)); cord(m, [add(q, Y, -38), add(q, Y, 38)], 2.6, { n: 5, sides: 6, c: 0xa87a34, kind: METAL, bone: () => bone, twist: 0 }) }
  },
  comb(m, H, hair) {
    const { ring } = peigne(m, H, hair)
    for (const s of [-1, 1]) { const K = ring(s * 1.72, 158, 26), N = unit([K[0], 10, K[2] * 0.5 + 14]), X = unit(cross(Y, N)); noeud(m, K, X, cross(N, X), N, 40, RUBAN) }
  },
}
// The son of the baker: the rolling pin has been in the family longer than him.
const gonta = {
  number: 4, manche: 16,
  spec: {
    sex: 'h', age: 17, bulk: 'costaud', trade: 'cuisinier', tones: { main: 0xdd7f3e, band: 0x7a3f22, under: 0xf8efda, sash: 0xf0e6d0, legs: 0x5f4c3c }, skin: 0xdfa57c, eyes: 'brun', motif: null, freckles: true, glasses: false, stubble: false,
    wear: { top: 'veste', sleeve: 'courte', legs: 'bouffant', feet: 'sandales', extras: ['tablier', 'serviette'] }, hat: 'bandeau', hair: { cut: 'court', fringe: 'epis', color: 0x3e2a22, beard: null }, tall: 1.1,
    face: { width: 1.035, jaw: 1.17, cheek: 4.4, brow: { tilt: -2.4, thick: 6.4 }, eye: { tilt: 0.8, up: 12.4 }, nose: { wide: 1.25 }, mouth: { w: 19.5, curl: 3.4 } },
  },
  wear(m, B) {
    const P = B.at(PI, 1078, 58), A = unit([0.9, 0.42, 0]), bone = [[BONE.waist, 0.7], [BONE.chest, 0.3]]
    tourne(m, P, A, [[-151, 6], [-150, 27], [-142, 33], [-60, 34.5], [60, 34.5], [142, 33], [150, 27], [151, 6]], (j) => blend(0xd8b27a, 0xb98a52, 0.2 * (j % 3)), { bone, n: 20 })
    for (const s of [-1, 1]) tourne(m, P, A.map((v) => v * s), [[148, 12], [178, 13], [206, 17.5], [219, 14], [223, 2]], 0xa9743f, { bone, n: 14 })
  },
}
// Twenty-fifth time last year. The knee is the right one, everybody knows it.
const jubei = {
  number: 5, manche: 15,
  spec: {
    sex: 'h', age: 43, bulk: 'mince', trade: 'voyageur', tones: { main: 0x5c7c52, band: 0x3b3428, under: 0xe6dcc0, sash: 0xa2603c, legs: 0x4d453b }, skin: 0xd6a17a, eyes: 'brun', motif: null, freckles: false, glasses: false, stubble: true,
    wear: { sleeve: 'mi', feet: 'sandales', extras: ['écharpe'] }, hair: { cut: 'queue', fringe: 'balayee', color: 0x5a5049, recede: 0.55, beard: 'moustache', pin: null }, look: { age: 0.62 }, tall: 1.02, face: { brow: { tilt: -2.6 }, mouth: { curl: 3 } },
  },
  wear(m, B) {
    const bone = [[BONE.waist, 1]], bord = (h) => B.at(h, 1052, 35)
    cord(m, array(25, (i) => bord(mix(-1.42, 1.42, i / 24))), 3, { n: 60, sides: 6, c: 0xa83f30, bone: () => bone, twist: 30 })
    for (let i = 0; i < 25; i++) {
      const h = mix(-1.36, 1.36, (i + 0.5) / 25), [X, , N] = axes(h), tilt = 0.14 * sin(i * 7.3), P = add(add(bord(h), Y, -29 - 3 * sin(i * 4.1)), N, 5 + 3 * sin(i * 2.7)), Xt = unit(add(X, Y, tilt)), Yt = unit(add(Y, X, -tilt)), c = blend(0x6e4a2a, 0xd9b377, i / 25)
      box(m, P, [Xt, Yt, N], [8.8, 21, 3], 2.4, { c, bone })
      box(m, add(P, N, 3), [Xt, Yt, N], [1.4, 12, 0.9], 0.6, { c: 0x3a2a22, bone })
    }
    // His daughter sewed the patch. She was seven, the stitches say so.
    const h = 0.62, w = 0.27, bas = 1190, haut = 1262, sur = (u, v, o) => B.at(h + mix(-w, w, u), mix(bas, haut, v), 16 + o)
    drape(m, { rows: 7, cols: 8, at: (u, t) => sur(u, t, 0), paint: () => 0x9a8558, bone: B.torsoBone, lining: 0x7a683f, inside: false })
    for (const [a, b] of [[[0, 0], [1, 0]], [[1, 0], [1, 1]], [[1, 1], [0, 1]], [[0, 1], [0, 0]]]) for (let i = 0; i < 6; i++) {
      const p = (k, o) => sur(mix(0.07, 0.93, mix(a[0], b[0], k)), mix(0.08, 0.92, mix(a[1], b[1], k)) + o, 2.5), z = 0.03 * sin(i * 5.1)
      cord(m, [p((i + 0.18) / 6, z), p((i + 0.72) / 6, -z)], 1.7, { n: 4, sides: 5, c: 0xf2e5c4, bone: B.torsoBone, twist: 0 })
    }
    const leg = calf(B, -1), os = B.legBone(-1)
    drape(m, { rows: 20, cols: 22, loop: true, at: (u, t) => leg(u, mix(556, 440, t), 14 + 3 * sin(PI * t)), fold: (u, t) => 4 * ((t * 5 + u) % 1) ** 0.7, paint: (u, t) => (Math.abs(((t * 5 + u) % 1) - 0.94) < 0.07 ? 0xcabd9c : 0xefe6cf), bone: os, lining: 0xcabd9c, inside: false })
    const K = leg(0.3, 500, 24)
    for (const s of [-1, 1]) cord(m, [K, add(K, [s * 16, 9, 5]), add(K, [s * 30, -12, 3])], (t) => 4.5 + 2 * t, { n: 9, sides: 6, c: 0xefe6cf, bone: os, flat: 0.5, twist: 0 })
  },
}
// One candidate, two girls. The bow tells which one, if somebody looks.
const jumelle = (cote) => ({
  number: 6, manche: 14,
  spec: {
    seed: 6121, sex: 'f', age: 14, bulk: 'mince', trade: 'passant', tones: { main: 0xd96a92, band: 0x7f3f66, under: 0xfdeef2, sash: 0xf6dfe6, legs: 0x3f3758 }, skin: 0xf4c4a0, eyes: [0x3a1530, 0xa4527c, 0xe79ab8, 0xffe4f0], motif: 'blossom', freckles: false, glasses: false,
    wear: { sleeve: 'mi', legs: 'court', feet: 'sandales', extras: [] }, hair: { cut: 'carre', fringe: 'droite', color: 0x3a2a52, pin: null }, tall: 1.03, face: { eye: { tilt: 5.6 }, mouth: { curl: 4 } },
  },
  comb(m, H, hair) {
    const { ring } = peigne(m, H, hair), K = ring(cote * 0.98, 196, 20), N = unit([K[0], 34, K[2] + 24]), X = unit(cross(Y, N))
    noeud(m, K, X, cross(N, X), N, 50, RUBAN)
  },
})
// He breeds hens, and one of them came along.
const ritsu = {
  number: 7, manche: 15,
  spec: {
    sex: 'h', age: 20, bulk: 'mince', trade: 'pêcheur', hat: null, tones: { main: 0x3f978f, band: 0x6d5a34, under: 0xf0e6cd, sash: 0xcaa75e, legs: 0x5b5544 }, skin: 0xecbf96, eyes: 'vert', motif: null, freckles: false, glasses: true, stubble: false,
    wear: { sleeve: 'mi', extras: [] }, hair: { cut: 'boucles', fringe: 'aucune', color: 0xb98d54, beard: null }, tall: 1.0, face: { brow: { tilt: -3, thick: 4.6 }, eye: { tilt: 1 }, mouth: { w: 15, curl: 1.8 } },
  },
  wear(m, B) {
    vest(m, B, { c: 0x6d5a34, lining: 0xcaa75e, trim: 0xcaa75e, open: 62, low: 1100, out: 25 })
    const P = add(B.at(1.45, 962, 58), Y, 0), bone = [[BONE.waist, 0.85], [BONE.legL, 0.15]], ouverture = add(P, Y, 62)
    for (const h of [1.2, 1.72]) cord(m, [B.at(h, 1070, 28), add(B.at(h, 1040, 44), Y, 0), add(P, [0, 58, h > 1.45 ? -30 : 30])], 3.4, { n: 9, sides: 6, c: 0x8c5a36, bone: () => bone, twist: 8 })
    tourne(m, P, Y, [[-66, 4], [-62, 34], [-40, 52], [-6, 58], [28, 50], [48, 42], [56, 47], [64, 50], [62, 43], [46, 37]], (j, a) => blend(0xc2a46a, 0x7d6234, 0.12 * j * 0.4 + 0.16 * Math.abs(sin(a * 5))), { kind: CLOTH, bone, n: 26 })
    for (let i = 0; i < 24; i++) { const r = 36 * sqrt((i + 0.5) / 24), a = i * 2.4; perle(m, add(ouverture, [r * cos(a), -14 + 8 * (1 - r / 36), r * sin(a)]), 5.4, i % 3 ? 0xeac874 : 0xbb7d3e, bone, CLOTH) }
    tourne(m, add(ouverture, Y, -19), Y, [[0, 40], [5, 24], [8, 2]], 0xdfbb66, { kind: CLOTH, bone, n: 16 })
  },
}

function habille(id, { number, manche, spec, wear, comb }) {
  const p = tailor({ id, ...spec }), base = { wear: p.wear, comb: p.comb }
  p.wear = (m, B) => {
    const doigts = base.wear.call(p, m, B)
    wear?.(m, B)
    brassard(m, B, number, manche)
    return doigts
  }
  if (comb) p.comb = (m, H) => { base.comb.call(p, m, H); comb(m, H, p.hair) }
  return p
}
export const promotion = {
  'examen.setsu': habille('examen.setsu', setsu), 'examen.yuzu': habille('examen.yuzu', yuzu), 'examen.gonta': habille('examen.gonta', gonta), 'examen.jubei': habille('examen.jubei', jubei),
  'examen.nene': habille('examen.nene', jumelle(1)), 'examen.nono': habille('examen.nono', jumelle(-1)), 'examen.ritsu': habille('examen.ritsu', ritsu),
}
