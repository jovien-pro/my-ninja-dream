import { Batch, V, STONE, METAL, CLOTH, LIGHT, SOIL, WOOD, GOLD, ROOF, TAU, PI, sin, cos, array, tint, mix, group } from '../../../geo.js'
import { mot } from './decor.js'

// The stadium, seen from the sand. A round of pale sand raked in circles, a low
// wall, three tiers of benches, an open gallery where the evening comes in, and
// a ring of roof that leans towards the sky. South is our side, in indigo; north
// is theirs, in brick. Two gates, two drums above them, the judges to the west.
// Metres, sand at y 0, north towards -z. It floats high above the village, whose
// own arena is a closed drum: nothing else is built up there.
export const SABLE = 12, CERCLE = 8.5, HAUT = 150
export const deg = PI / 180
export const polaire = (phi, r, y = 0) => ({ x: r * sin(phi), y, z: -r * cos(phi) })
export const versCentre = (phi) => PI - phi
const cedar = 0xa9764a, beam = 0x5b3a27, red = 0x94402c, linen = 0xeadfc4, indigo = 0x2f4a72, brick = 0xa84b33, brass = 0xc79a4b, paper = 0xf7e6b8, straw = 0xd6bd7c, sand = 0xdcc396, slate = 0x4a5560
const wild = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) }
// The two gates and the place of the judges: middle and half width, in radians.
export const PORTES = { sud: PI, nord: 0 }, JURY = -PI / 2
const DEMI = 8.6 * deg, LARGE = 13 * deg
const GRADINS = [[12.35, 1.12], [13.45, 1.68], [14.55, 2.24], [15.75, 2.8]]
const ecartAngle = (a, b) => Math.abs(Math.atan2(sin(a - b), cos(a - b)))
const ouvert = (phi, marge = 0) => ecartAngle(phi, 0) < DEMI + marge || ecartAngle(phi, PI) < DEMI + marge, jury = (phi, marge = 0) => ecartAngle(phi, JURY) < LARGE + marge
// The four stretches of benches: from one opening to the next.
const TRAVEES = [[DEMI, PI - DEMI], [PI + DEMI, 1.5 * PI - LARGE], [1.5 * PI + LARGE, TAU - DEMI]]
const au = (phi, r, y) => V(r * sin(phi), y, -r * cos(phi))

// A band swept around the middle: profile [r, y] from one side to the other.
function bande(b, a0, a1, profil, c, m, pas = 3 * deg) {
  const n = Math.max(1, Math.round((a1 - a0) / pas))
  b.skin(array(n + 1, (i) => profil.map(([r, y]) => au(mix(a0, a1, i / n), r, y))), c, m, false, false)
}
// Where somebody can sit: rank, angle, place of the feet and yaw.
export const sieges = (() => {
  const out = []
  GRADINS.slice(0, 3).forEach(([r0, y], rang) => {
    const r = r0 + 0.72
    for (const [a0, a1] of TRAVEES) {
      const pas = 0.8 / r, n = Math.floor((a1 - a0 - 0.7 / r) / pas)
      for (let i = 0; i < n; i++) {
        const phi = (a0 + a1) / 2 + (i - (n - 1) / 2) * pas
        out.push({ rang, phi, r, y, ...polaire(phi, r, y), yaw: versCentre(phi), n: out.length })
      }
    }
  })
  return out
})()

function piste(b) {
  // Rakes leave rings, feet blur them towards the middle.
  const R = [0.02, 0.6, 1.4, 2.4, 3.4, 4.4, 5.4, 6.4, 7.3, 8.1, 8.42, 8.86, 9.3, 10, 10.7, 11.3, 11.8, 12.4], N = 96
  const teinte = (i, j) => {
    const r = R[j], a = (i / N) * TAU, w = wild(i * 3.1 + j * 17), pas = 0.93 + 0.05 * sin(a * 3 + r) * Math.min(1, r / 4) + 0.05 * w * Math.min(1, r / 6) - (r < 7 && r > 2 ? 0.035 * wild(j * 5 + Math.floor(i / 5)) : 0)
    return tint(r > 11 ? tint(sand, 0.9 - 0.1 * (r - 11)) : sand, pas + (j % 2 ? 0.03 : -0.02))
  }
  b.skin(R.map((r, j) => array(N, (i) => au((i / N) * TAU, r, 0.012 * sin(j * 2.1 + i * 0.6) * (r > 9 ? 1 : 0.4)))), teinte, SOIL, true)
  // The rope of the ring, laid on the sand: two strands of straw.
  for (const s of [0, 1]) b.pipe(array(241, (i) => { const a = (i / 240) * TAU, t = a * 96 + s * PI; return au(a, CERCLE + 0.12 + 0.032 * cos(t), 0.05 + 0.032 * sin(t)) }), 0.044, tint(straw, s ? 0.92 : 1.06), CLOTH, 5)
  for (let k = 0; k < 16; k++) { const a = (k + 0.5) * (TAU / 16), p = polaire(a, CERCLE + 0.12); b.place(p.x, 0.05, p.z, -a, () => { b.ball(0, 0.012, 0, 0.085, 0.075, 0.07, tint(straw, 0.8), CLOTH, 10); b.box(0.02, 0.004, 0.11, 0.045, 0.02, 0.14, k % 2 ? linen : k < 4 || k > 11 ? brick : indigo, 0.006, CLOTH) }) }
}

function muret(b) {
  for (const [a0, a1] of [[DEMI, PI - DEMI], [PI + DEMI, TAU - DEMI]]) {
    const n = Math.round(((a1 - a0) * SABLE) / 0.27)
    for (let i = 0; i < n; i++) {
      const u = mix(a0, a1, i / n), v = mix(a0, a1, (i + 1) / n) - 0.0011, c = tint(cedar, 0.72 + 0.26 * wild(i * 7 + a0 * 10)), h = 1.04 + 0.012 * wild(i)
      const p = [au(u, SABLE + 0.12, -0.02), au(v, SABLE + 0.12, -0.02), au(v, SABLE + 0.12, h), au(u, SABLE + 0.12, h)]
      b.face(p[1], p[0], p[3], p[2], c, WOOD)
    }
    bande(b, a0, a1, [[SABLE + 0.06, 1.03], [SABLE + 0.05, 1.12], [SABLE + 0.4, 1.12], [SABLE + 0.4, 1.0]].reverse(), (i, j) => tint(beam, 1.15 + 0.12 * wild(j)), WOOD)
    bande(b, a0, a1, [[SABLE + 0.15, -0.02], [SABLE + 0.03, -0.02], [SABLE + 0.03, 0.15], [SABLE + 0.15, 0.17]].reverse(), (i, j) => tint(slate, 0.95 + 0.15 * wild(j * 3)), STONE)
    const k = Math.round((a1 - a0) / (9 * deg))
    for (let i = 0; i <= k; i++) {
      const a = mix(a0, a1, i / k), p = polaire(a, SABLE + 0.08)
      b.place(p.x, 0, p.z, versCentre(a) + PI, () => { b.box(0, 0.56, 0, 0.17, 1.16, 0.17, tint(beam, 0.95), 0.02, WOOD); b.box(0, 1.16, 0, 0.22, 0.07, 0.22, tint(red, 0.95), 0.02, WOOD); b.ball(0, 0.86, 0.09, 0.035, 0.035, 0.015, brass, GOLD, 10) })
    }
  }
  // A cloth on every third panel, held by two cords: three waves, or three hills.
  for (let i = 0; i < 24; i++) {
    const a = (i + 0.5) * 15 * deg
    if (ouvert(a, 3 * deg) || jury(a, 2 * deg) || i % 2) continue
    const p = polaire(a, SABLE - 0.0), c = Math.cos(a) > 0 ? brick : indigo
    b.place(p.x, 0, p.z, PI - a + PI, () => {
      const bord = (x, y) => V(x, y, 0.02 + 0.018 * sin(x * 7 + i) + 0.01 * (1 - y))
      b.skin(array(5, (j) => array(11, (q) => bord(-0.72 + 0.144 * q, 0.24 + 0.17 * j))), (q, j) => tint(c, 0.92 + 0.07 * wild(q + j * 7 + i)), CLOTH, true, false)
      for (const s of [0, 1, 2]) b.pipe(array(13, (q) => { const x = -0.5 + q / 12, y = 0.42 + 0.15 * s + (c === indigo ? 0.035 * sin(q * 1.57) : 0.05 * Math.abs(sin(q * 0.785)) - 0.02); const v = bord(x, y); v.z += 0.012; return v }), 0.011, linen, CLOTH, 4)
      for (const s of [-1, 1]) b.pipe([V(s * 0.7, 0.9, 0.02), V(s * 0.71, 1.0, 0.03), V(s * 0.7, 1.13, -0.05)], 0.009, straw, CLOTH, 5)
    })
  }
}

function gradins(b) {
  TRAVEES.forEach(([a0, a1], k) => {
    GRADINS.slice(0, 3).forEach(([r, y], rang) => {
      const [r1, y1] = GRADINS[rang + 1]
      // Treads of three boards, and the riser behind.
      for (let j = 0; j < 3; j++) {
        const u = mix(r, r1, j / 3) + 0.006, v = mix(r, r1, (j + 1) / 3) - 0.006
        const n = Math.round((a1 - a0) / (7 * deg))
        for (let i = 0; i < n; i++) bande(b, mix(a0, a1, i / n) + 0.0008, mix(a0, a1, (i + 1) / n) - 0.0008, [[v, y], [u, y]], tint(cedar, 0.66 + 0.2 * wild(i * 5 + j * 31 + rang * 7 + k)), WOOD, 3.5 * deg)
      }
      bande(b, a0, a1, [[r1, y1], [r1, y - 0.02]], (i, j) => tint(beam, 0.7 + 0.12 * wild(j + rang * 9)), WOOD)
      // The bench: a long plank worn in the middle, on trestles.
      const s = r + 0.74, h = y + 0.44, n = Math.round(((a1 - a0) * s) / 2.4)
      for (let i = 0; i < n; i++) {
        const u = mix(a0, a1, i / n) + 0.004, v = mix(a0, a1, (i + 1) / n) - 0.004, c = tint(cedar, 0.88 + 0.22 * wild(i * 11 + rang * 5 + k * 3))
        bande(b, u, v, [[s + 0.17, h - 0.05], [s + 0.17, h], [s - 0.17, h], [s - 0.17, h - 0.05], [s + 0.17, h - 0.05]], c, WOOD, 3 * deg)
        for (const e of [u, v]) b.face(...(e === u ? [[0.17, -0.05], [0.17, 0], [-0.17, 0], [-0.17, -0.05]] : [[-0.17, -0.05], [-0.17, 0], [0.17, 0], [0.17, -0.05]]).map(([d, z]) => au(e, s + d, h + z)), tint(c, 0.8), WOOD)
        for (const e of [mix(u, v, 0.12), mix(u, v, 0.88)]) { const p = polaire(e, s); b.place(p.x, y, p.z, -e, () => { b.box(0, 0.19, 0, 0.07, 0.4, 0.24, tint(beam, 1.0), 0.012, WOOD); b.box(0, 0.36, 0, 0.09, 0.05, 0.32, tint(beam, 1.12), 0.012, WOOD) }) }
      }
    })
    // The two ends of the stand, closed by boards.
    for (const [a, sens] of [[a0, 1], [a1, -1]]) {
      const q = [[12.35, 0], [12.35, 1.12], [13.45, 1.12], [13.45, 1.68], [14.55, 1.68], [14.55, 2.24], [15.75, 2.24], [15.75, 2.8]]
      for (let i = 0; i + 1 < q.length; i += 2) { const p = [au(a, q[i][0], 0), au(a, q[i + 2]?.[0] ?? 15.75, 0), au(a, q[i + 2]?.[0] ?? 15.75, q[i + 1][1]), au(a, q[i][0], q[i + 1][1])]; b.face(...(sens > 0 ? p : p.reverse()), tint(cedar, 0.6 + 0.06 * i), WOOD) }
      b.pipe([au(a, 12.42, 1.12), au(a, 12.42, 2.05), au(a, 15.7, 3.72), au(a, 15.7, 2.8)], 0.035, tint(red, 1.05), WOOD, 8)
      for (const [r, y] of [[13.5, 1.68], [14.6, 2.24]]) b.pipe([au(a, r, y), au(a, r, y + 0.92 - 0.02)], 0.022, tint(beam, 1.2), WOOD, 6)
    }
  })
}

// The back: boards as high as a person, a rail, then the open air under the roof.
function galerie(b) {
  const n = 180
  for (let i = 0; i < n; i++) {
    const u = (i / n) * TAU, v = ((i + 1) / n) * TAU - 0.0012
    if (ouvert((u + v) / 2, 0.2 * deg)) continue
    b.face(au(v, 15.76, 2.2), au(u, 15.76, 2.2), au(u, 15.76, 3.9), au(v, 15.76, 3.9), tint(cedar, 0.55 + 0.17 * wild(i * 3)), WOOD)
  }
  for (const [a0, a1] of [[DEMI, PI - DEMI], [PI + DEMI, TAU - DEMI]]) {
    bande(b, a0, a1, [[15.66, 3.86], [15.66, 3.96], [15.98, 3.96], [15.98, 3.86]].reverse(), tint(red, 0.95), WOOD)
    bande(b, a0, a1, [[15.7, 2.96], [15.7, 3.06]].reverse(), tint(beam, 1.1), WOOD)
  }
  // Twenty-four posts, a bracket on each, and the beam that runs above them.
  for (let k = 0; k < 24; k++) {
    const a = (k + 0.5) * 15 * deg, p = polaire(a, 15.98)
    b.place(p.x, 0, p.z, -a, () => {
      b.lathe(0, 2.2, 0, [[0, 0.2], [0.06, 0.2], [0.1, 0.17], [3.1, 0.15], [3.3, 0.15]], (i, j) => tint(red, 0.94 + 0.1 * wild(i + j)), WOOD, 14)
      for (const y of [2.42, 5.1]) b.lathe(0, y, 0, [[0, 0.165], [0.01, 0.178], [0.06, 0.178], [0.07, 0.165]], brass, GOLD, 14)
      b.box(0, 5.46, 0.05, 0.34, 0.14, 0.42, tint(beam, 1.1), 0.025, WOOD)
      b.box(0, 5.58, 0.42, 0.17, 0.13, 1.5, tint(red, 0.86), 0.025, WOOD)
      b.ball(0, 5.58, 1.18, 0.07, 0.07, 0.03, brass, GOLD, 12)
      // Its strut, bent like an elbow.
      b.pipe([V(0, 4.55, 0.12), V(0, 4.9, 0.34), V(0, 5.3, 0.86), V(0, 5.56, 1.05)], [0.06, 0.065, 0.06, 0.05], tint(red, 0.8), WOOD, 8)
    })
  }
  bande(b, 0, TAU, [[15.8, 5.5], [15.8, 5.76], [16.16, 5.76], [16.16, 5.5], [15.8, 5.5]].reverse(), (i, j) => tint(beam, 1 + 0.12 * wild(j)), WOOD)
}

function toit(b) {
  const dedans = [12.5, 7.0], dehors = [17.4, 5.3], h = (r) => mix(dedans[1], dehors[1], (r - dedans[0]) / (dehors[0] - dedans[0]))
  // Seen from below: boards between ninety-six rafters.
  for (let i = 0; i < 96; i++) {
    const u = (i / 96) * TAU, v = ((i + 1) / 96) * TAU
    for (let j = 0; j < 6; j++) { const r0 = mix(12.5, 17.4, j / 6), r1 = mix(12.5, 17.4, (j + 1) / 6) - 0.01; b.face(au(u, r0, h(r0)), au(v, r0, h(r0)), au(v, r1, h(r1)), au(u, r1, h(r1)), tint(0x8a6243, 0.62 + 0.22 * wild(i * 7 + j * 13)), WOOD) }
    const c = tint(beam, 1.05 + 0.2 * wild(i)), w = 0.045, a = u
    const q = (r, s, d) => { const p = au(a, r, h(r) - d); p.x += s * cos(a) * w; p.z += s * sin(a) * w; return p }
    b.skin([12.42, 17.3].map((r) => [q(r, -1, 0), q(r, 1, 0), q(r, 1, 0.16), q(r, -1, 0.16)]), c, WOOD, false)
    b.face(q(12.42, -1, 0), q(12.42, 1, 0), q(12.42, 1, 0.16), q(12.42, -1, 0.16), tint(linen, 0.95), WOOD)
  }
  for (const r of [14.1, 15.9]) bande(b, 0, TAU, [[r - 0.09, h(r) - 0.17], [r - 0.09, h(r) - 0.36], [r + 0.09, h(r) - 0.36], [r + 0.09, h(r) - 0.17]].reverse(), tint(beam, 0.95), WOOD)
  // The tiles, and round caps along the edge.
  bande(b, 0, TAU, [[12.34, 7.12], [12.34, 7.26], [17.6, 5.44], [17.6, 5.3]], (i, j) => tint(0x43535f, 0.86 + 0.24 * wild(j * 3 + i)), ROOF)
  bande(b, 0, TAU, [[12.36, 6.98], [12.36, 7.14]].reverse(), tint(red, 1), WOOD)
  for (let i = 0; i < 160; i++) { const a = (i / 160) * TAU, p = polaire(a, 12.33); b.place(p.x, 7.2, p.z, -a, () => { b.lathe(0, 0, 0, [[0, 0.085], [0.02, 0.085], [0.024, 0.066], [0.014, 0.06], [0.022, 0.02]].map(([y, r]) => [y, r]), tint(0x51626e, 0.9 + 0.2 * wild(i)), ROOF, 10, (q) => { const y = q.y; q.y = -q.z; q.z = y }) }) }
}

// Cloth all around under the edge of the roof: ours and theirs.
function frise(b) {
  for (let k = 0; k < 48; k++) {
    const a = (k + 0.5) * 7.5 * deg, p = polaire(a, 12.44), c = k % 2 ? linen : cos(a) > 0 ? brick : indigo, w = 0.79
    b.place(p.x, 6.92, p.z, PI - a + PI, () => {
      const at = (x, t) => V(x, -0.62 * t - 0.03 * Math.abs(sin((x / w) * PI * 1.5)) * t, 0.05 * sin(x * 5 + k * 1.3) * t + 0.03 * t)
      b.skin(array(5, (j) => array(9, (q) => at(w * (1 - q / 4), j / 4))), (q, j) => tint(c, (j === 4 ? 0.86 : 1) * (0.94 + 0.06 * wild(q + k))), CLOTH, true, false)
      b.skin(array(5, (j) => array(9, (q) => at(w * (q / 4 - 1), j / 4))), (q, j) => tint(c, 0.8), CLOTH, true, false)
      if (k % 2) for (const s of [0, 1, 2]) { const v = at((s - 1) * 0.2, 0.56); b.ball(v.x, v.y, v.z + 0.012, 0.055, 0.055, 0.006, cos(a) > 0 ? brick : indigo, CLOTH, 12) }
    })
  }
}

export const LAMPIONS = array(24, (k) => ({ phi: (k + 0.5) * 15 * deg, ...polaire((k + 0.5) * 15 * deg, 13.0, 5.92) }))
function lampion(b, l, vif) {
  b.pipe([V(0, 0.28, 0), V(0, 0.92, 0)], 0.008, 0x3b2a20, CLOTH, 5)
  for (const [y, r] of [[0.24, 0.09], [-0.27, 0.085]]) b.lathe(0, y, 0, [[0, r], [0.035, r]], 0x2c1d18, WOOD, 16)
  b.lathe(0, -0.24, 0, array(13, (j) => [0.04 * j, 0.1 + 0.105 * sin((j / 12) * PI) ** 0.7 - (j % 2 ? 0.006 : 0)]), (i, j) => (vif ? tint(0xffd48a, 0.86 + 0.2 * sin((j / 12) * PI)) : tint(paper, 0.7 + 0.2 * wild(j + l * 3))), vif ? LIGHT : CLOTH, 18)
  b.pipe([V(0, -0.27, 0), V(0.004, -0.4, 0), V(0, -0.52, 0.004)], [0.012, 0.018, 0.004], cos((l + 0.5) * 15 * deg) > 0 ? brick : indigo, CLOTH, 6)
}

function porte(b, c, nom) {
  // Local: the sand towards +z, the way out towards -z, the ground at y 0.
  const L = 1.86
  for (const s of [-1, 1]) {
    b.box(s * L, 1.75, 0, 0.36, 3.5, 0.36, tint(red, 1), 0.035, WOOD)
    b.box(s * L, 0.14, 0, 0.52, 0.28, 0.52, slate, 0.04, STONE)
    for (const y of [0.42, 3.05]) b.box(s * L, y, 0, 0.4, 0.09, 0.4, brass, 0.014, GOLD)
    b.box(s * (L + 0.02), 1.6, -2.0, 0.1, 3.2, 3.7, tint(cedar, 0.5), 0.01, WOOD)
    for (const z of [-0.95, -2.0, -3.05]) b.box(s * (L - 0.06), 1.6, z, 0.12, 3.2, 0.14, tint(beam, 0.9), 0.015, WOOD)
  }
  b.box(0, 3.62, 0, 4.7, 0.34, 0.42, tint(red, 0.95), 0.04, WOOD)
  b.box(0, 3.88, 0, 5.1, 0.16, 0.56, tint(beam, 1.0), 0.04, WOOD)
  b.box(0, 3.16, 0, 3.5, 0.2, 0.2, tint(beam, 1.1), 0.02, WOOD)
  // The passage: beaten earth, a ceiling, and a door at the far end.
  b.box(0, -0.05, -2.1, 3.9, 0.1, 4.4, tint(sand, 0.62), 0, SOIL)
  b.box(0, 3.3, -2.0, 3.9, 0.12, 3.9, tint(beam, 0.7), 0, WOOD)
  for (const s of [-1, 1]) for (let j = 0; j < 5; j++) b.box(s * (0.19 + j * 0.36), 1.58, -3.86, 0.34, 3.16, 0.09, tint(cedar, 0.4 + 0.12 * wild(j + s * 7)), 0.012, WOOD)
  for (const y of [0.6, 2.5]) b.box(0, y, -3.79, 3.6, 0.17, 0.06, tint(beam, 0.75), 0.012, WOOD)
  for (const s of [-1, 1]) b.ring(s * 0.16, 1.5, -3.76, 0.09, 0.09, 0.014, brass, METAL, 18)
  // The cloth one lifts to come in, in four pieces.
  for (let q = 0; q < 4; q++) {
    const x0 = -1.62 + q * 0.815
    const at = (u, t) => V(x0 + u * 0.79, 3.06 - 1.12 * t, 0.02 + 0.09 * t * sin(q * 2.1 + u * 2.4) + 0.02 * sin(u * 9))
    for (const s of [1, -1]) b.skin(array(7, (j) => array(8, (i) => at(s > 0 ? 1 - i / 7 : i / 7, j / 6))), (i, j) => tint(c, (s > 0 ? 1 : 0.72) * (0.93 + 0.08 * wild(i + q * 9)) * (j === 6 ? 0.82 : 1)), CLOTH, true, false)
  }
  // Above, a floor and its rail, for a drum.
  b.box(0, 4.02, -1.3, 4.6, 0.12, 3.0, tint(cedar, 0.72), 0.02, WOOD)
  for (const s of [-1, 1]) b.box(s * 2.24, 4.45, -1.3, 0.07, 0.8, 2.9, tint(beam, 1), 0.02, WOOD)
  b.box(0, 4.62, 0.12, 4.6, 0.07, 0.07, tint(red, 1.05), 0.02, WOOD)
  for (let i = 0; i < 9; i++) b.box(-2.2 + i * 0.55, 4.34, 0.12, 0.05, 0.52, 0.05, tint(beam, 1.15), 0.012, WOOD)
  for (const s of [-1, 1]) { b.box(s * 2.42, 2.05, 0.05, 0.28, 2.1, 0.06, linen, 0.02, WOOD); b.ball(s * 2.42, 2.92, 0.09, 0.075, 0.075, 0.012, c, CLOTH, 14) }
}
// A big drum on its stand, the skin towards +z.
export function tambour(parent, mat, c = brick) {
  const b = new Batch(), root = group(parent)
  b.place(0, 0.95, 0, [PI / 2, 0, 0], () => {
    b.lathe(0, -0.52, 0, [[0, 0.5], [0.05, 0.56], [0.28, 0.64], [0.52, 0.665], [0.76, 0.64], [0.99, 0.56], [1.04, 0.5]], (i) => tint(red, 0.86 + 0.16 * wild(i * 3)), WOOD, 30)
    for (const s of [-1, 1]) {
      b.lathe(0, s * 0.525, 0, (s > 0 ? [[-0.05, 0.56], [0, 0.535], [0.006, 0.49], [0.01, 0.2], [0.01, 0.01]] : [[-0.01, 0.01], [-0.01, 0.2], [-0.006, 0.49], [0, 0.535], [0.05, 0.56]]), (i, j) => tint(0xf0dfbf, (s > 0 ? j : 4 - j) > 2 ? 0.93 : 1), CLOTH, 30)
      for (let k = 0; k < 30; k++) { const a = (k / 30) * TAU; b.ball(0.565 * cos(a), s * 0.455, 0.565 * sin(a), 0.022, 0.018, 0.022, brass, GOLD, 6) }
    }
  })
  // Three commas would belong to somebody else: a plain ring, and a dot.
  b.ring(0, 0.95, 0.545, 0.25, 0.25, 0.018, c, CLOTH, 40, 5)
  b.ball(0, 0.95, 0.54, 0.075, 0.075, 0.012, c, CLOTH, 16)
  for (const z of [-0.3, 0.3]) { b.pipe([V(-0.62, 0, z), V(-0.36, 0.42, z), V(0, 0.34, z), V(0.36, 0.42, z), V(0.62, 0, z)], [0.055, 0.06, 0.05, 0.06, 0.055], beam, WOOD, 8) }
  for (const s of [-1, 1]) b.box(s * 0.45, 0.24, 0, 0.07, 0.07, 0.74, tint(beam, 1.1), 0.015, WOOD)
  b.mesh(root, mat)
  return root
}

// The judges: a platform, a long table, one high-backed chair, a stool.
function estrade(b) {
  const at = (x, r) => V(x, 0, 0)
  b.place(0, 0, 0, PI - JURY + PI, () => {
    // Local: the middle of the ring towards -z at 0, the wall towards +... kept as x across, z = r.
  })
  const p = (dx, r, y) => { const v = au(JURY, r, y); v.x += dx * cos(JURY); v.z += dx * sin(JURY); return v }, ici = (dx, r, y, fn) => { const v = p(dx, r, y); b.place(v.x, v.y, v.z, versCentre(JURY) + PI, fn) }
  at(0, 0)
  // Floor and front.
  for (let i = 0; i < 9; i++) { const r = 12.3 + i * 0.385; b.face(p(-2.95, r + 0.375, 1.12), p(2.95, r + 0.375, 1.12), p(2.95, r, 1.12), p(-2.95, r, 1.12), tint(cedar, 0.76 + 0.18 * wild(i * 5)), WOOD) }
  ici(0, 15.7, 2.5, () => b.box(0, 0, 0, 6.4, 2.8, 0.12, tint(beam, 0.75), 0.01, WOOD))
  // A rug, and the table with its cloth.
  ici(0, 13.7, 1.128, () => { b.box(0, 0, 0, 4.4, 0.016, 2.0, tint(indigo, 0.8), 0.004, CLOTH); b.box(0, 0.009, 0, 4.1, 0.006, 1.72, tint(brick, 0.85), 0.002, CLOTH) })
  ici(0, 12.98, 1.12, () => {
    b.box(0, 0.7, 0, 3.5, 0.07, 0.62, tint(beam, 1.25), 0.015, WOOD)
    for (const x of [-1.6, 1.6]) for (const z of [-0.22, 0.22]) b.box(x, 0.33, z, 0.09, 0.68, 0.09, tint(beam, 1), 0.015, WOOD)
    for (const s of [1, -1]) b.skin(array(5, (j) => array(29, (i) => { const x = (s > 0 ? 1 - i / 14 : i / 14 - 1) * 1.68; return V(x, 0.742 - 0.5 * (j / 4), 0.325 + 0.02 * sin(x * 9) * (j / 4) + 0.012 * j / 4) })), (i, j) => tint(j === 4 ? brass : indigo, (s > 0 ? 1 : 0.7) * (0.94 + 0.08 * wild(i))), CLOTH, true, false)
    b.box(0, 0.741, 0.02, 3.36, 0.012, 0.6, tint(indigo, 1.02), 0.003, CLOTH)
    // The rule book, an hourglass, a school ruler, a cup.
    b.place(-0.95, 0.75, 0.02, 0.2, () => { b.box(0, 0.035, 0, 0.27, 0.07, 0.36, 0x6d2b22, 0.008, CLOTH); b.box(0.012, 0.035, 0, 0.262, 0.056, 0.345, 0xf2e6cc, 0.002, CLOTH) })
    b.place(0.98, 0.75, 0.08, 0, () => { for (const y of [0.012, 0.268]) b.lathe(0, y - 0.012, 0, [[0, 0.075], [0.024, 0.075]], beam, WOOD, 16); b.lathe(0, 0.024, 0, [[0, 0.052], [0.05, 0.056], [0.1, 0.02], [0.112, 0.008], [0.124, 0.02], [0.17, 0.056], [0.22, 0.052]], 0xcfe0dc, METAL, 16); for (const a of [0, 2.1, 4.2]) b.pipe([V(0.064 * cos(a), 0.02, 0.064 * sin(a)), V(0.064 * cos(a), 0.26, 0.064 * sin(a))], 0.006, brass, METAL, 6) })
    b.lathe(0.42, 0.748, 0.1, [[0, 0.028], [0.008, 0.032], [0.07, 0.042], [0.075, 0.041], [0.06, 0.03]], 0x6f8f86, STONE, 18)
  })
  ici(0, 13.85, 1.12, () => {
    b.box(0, 0.43, 0, 0.62, 0.07, 0.56, tint(beam, 1.1), 0.02, WOOD)
    // Two more cushions, brought by somebody: the table was made for a taller judge.
    b.box(0, 0.485, 0, 0.54, 0.06, 0.48, brick, 0.028, CLOTH)
    b.box(0.012, 0.545, 0, 0.5, 0.075, 0.45, indigo, 0.034, CLOTH)
    b.box(-0.01, 0.615, 0.004, 0.47, 0.075, 0.43, tint(straw, 0.9), 0.034, CLOTH)
    for (const x of [-0.26, 0.26]) { b.box(x, 0.2, 0.22, 0.06, 0.42, 0.06, beam, 0.012, WOOD); b.box(x, 0.66, -0.25, 0.06, 1.32, 0.06, beam, 0.014, WOOD); b.box(x, 0.68, -0.02, 0.055, 0.05, 0.5, tint(beam, 1.15), 0.014, WOOD); b.ball(x, 1.35, -0.25, 0.04, 0.04, 0.04, brass, GOLD, 12) }
    for (const [y, h] of [[1.2, 0.16], [0.96, 0.08], [0.78, 0.08]]) b.box(0, y, -0.25, 0.48, h, 0.036, tint(beam, 1.2), 0.014, WOOD)
  })
  // The board of the evening: three rounds.
  ici(0, 15.55, 2.95, () => {
    b.box(0, 0.12, 0, 3.5, 1.28, 0.07, tint(beam, 1.3), 0.02, WOOD)
    b.box(0, 0.12, 0.03, 3.3, 1.08, 0.03, tint(cedar, 0.62), 0.012, WOOD)
    for (let i = 0; i < 3; i++) { const x = (i - 1) * 1.05; b.box(x, 0.0, 0.07, 0.86, 0.66, 0.045, tint(0xe3c490, 0.95 + 0.06 * i), 0.012, WOOD); for (const s of [-1, 1]) b.pipe([V(x + s * 0.26, 0.33, 0.08), V(x + s * 0.25, 0.46, 0.09), V(x + s * 0.26, 0.56, 0.05)], 0.009, straw, CLOTH, 5); b.ball(x, 0.6, 0.06, 0.02, 0.02, 0.02, brass, GOLD, 8) }
  })
  // Steps down to the sand.
  for (let i = 0; i < 4; i++) ici(2.2, 12.2 - i * 0.28, 0.98 - i * 0.28, () => b.box(0, 0, 0, 1.0, 0.06, 0.3, tint(cedar, 0.9 + 0.05 * i), 0.012, WOOD))
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) ici(2.2 + s * 0.5, 12.2 - i * 0.28, (0.98 - i * 0.28) / 2, () => b.box(0, 0, 0, 0.05, 0.98 - i * 0.28, 0.3, tint(beam, 1.05), 0.008, WOOD))
}
// Where the judges stand and sit, in the space of the stadium.
export const surEstrade = (dx, r = 13.7) => ({ x: r * sin(JURY) + dx * cos(JURY), y: 1.12, z: -r * cos(JURY) + dx * sin(JURY), yaw: versCentre(JURY) })

// A bench on the sand, along the wall, for those who wait their turn.
export const BANCS = { nous: { phi: 146 * deg, long: 3.4 }, eux: { phi: 34 * deg, long: 3.9 } }
export const surBanc = (nom, x) => { const { phi } = BANCS[nom], p = polaire(phi, 11.35); return { x: p.x + x * cos(phi), y: 0, z: p.z + x * sin(phi), yaw: versCentre(phi) } }
function banc(b, long, c) {
  b.box(0, 0.42, 0, long, 0.06, 0.36, tint(cedar, 1.02), 0.018, WOOD)
  for (const x of [-long / 2 + 0.3, 0, long / 2 - 0.3]) { b.box(x, 0.2, 0, 0.08, 0.4, 0.28, beam, 0.015, WOOD); b.box(x, 0.02, 0, 0.12, 0.05, 0.42, tint(beam, 0.9), 0.012, WOOD) }
  b.box(0, 0.17, 0, long - 0.5, 0.05, 0.05, tint(beam, 1.1), 0.01, WOOD)
  for (const s of [-1, 1]) b.skin(array(4, (j) => array(4, (i) => V(s * (long / 2 - 0.34) + (i / 3 - 0.5) * 0.4, [0.458, 0.462, 0.36, 0.2][j], [-0.1, 0.19, 0.205, 0.215][j]))), tint(c, 0.95), CLOTH, true, false)
}

// The post in the middle: everybody here has learned to strike against it.
export function poteau(parent, mat) {
  const b = new Batch(), root = group(parent)
  b.lathe(0, -0.05, 0, [[0, 0.17], [0.05, 0.15], [0.4, 0.142], [1.3, 0.138], [2.05, 0.13], [2.12, 0.124], [2.15, 0.09], [2.155, 0.01]], (i, j) => tint(0x8b6a48, 0.82 + 0.25 * wild(i * 3 + j)), WOOD, 18, (p, a, j) => { const k = 1 + 0.03 * sin(a * 3 + j) + 0.02 * sin(a * 7); p.x *= k; p.z *= k })
  // Straw rope, wound where the fists land.
  for (const [y0, n] of [[1.12, 9], [0.62, 4]]) b.pipe(array(n * 18 + 1, (i) => { const a = (i / 18) * TAU; return V(0.158 * cos(a), y0 + (i / 18) * 0.036, 0.158 * sin(a)) }), 0.021, (i, j) => tint(straw, 0.82 + 0.26 * wild(j * 3)), CLOTH, 6)
  b.pipe([V(0.15, 1.44, 0.06), V(0.2, 1.36, 0.1), V(0.19, 1.2, 0.13), V(0.21, 1.1, 0.12)], [0.018, 0.02, 0.018, 0.006], tint(straw, 0.9), CLOTH, 6)
  // Old blows. Then, apart, a heap of sand at the foot.
  for (let i = 0; i < 7; i++) { const a = -0.9 + 0.3 * i + wild(i) * 0.2, y = 0.9 + 0.12 * i * (i % 2 ? 1 : 0.4); b.place(0.143 * sin(a), y > 1.05 && y < 1.5 ? 1.62 + 0.05 * i : y, 0.143 * cos(a), a, () => b.box(0, 0, 0, 0.07, 0.012, 0.012, 0xd9b98c, 0.003, WOOD)) }
  b.mesh(root, mat)
  b.lathe(0, -0.01, 0, [[0, 0.42], [0.03, 0.34], [0.07, 0.2], [0.075, 0.12]], (i, j) => tint(sand, 0.92 + 0.08 * wild(i + j)), SOIL, 20)
  // The heap stays where it is when somebody takes the post away.
  root.userData.tas = b.mesh(root, mat)
  return root
}

// What people left on a seat to keep it. Nobody says for whom.
const choses = [
  (b) => { for (const s of [-1, 1]) b.skin(array(4, (j) => array(7, (i) => V(-0.17 + (i / 6) * 0.34, 0.03 + 0.05 * sin((i / 6) * PI) + 0.012 * j, s * (0.02 + 0.03 * j)))), (i) => tint(i % 2 ? brick : 0xd8a35c, 0.95), CLOTH, true, false); b.pipe([V(-0.17, 0.04, 0), V(-0.2, 0.0, 0.14), V(-0.18, -0.16, 0.2), V(-0.19, -0.26, 0.19)], [0.03, 0.035, 0.03, 0.02], brick, CLOTH, 7) },
  (b) => { b.lathe(0, 0, 0, [[0, 0.045], [0.01, 0.05], [0.035, 0.09], [0.07, 0.105], [0.074, 0.1], [0.04, 0.08], [0.018, 0.01]], (i, j) => (j > 3 ? 0xf0e4cb : 0x3f6b78), STONE, 20); for (const s of [0, 1]) b.pipe([V(-0.13, 0.078, 0.02 + s * 0.016), V(0.13, 0.082, -0.01 + s * 0.02)], 0.004, 0x7a3b26, WOOD, 5) },
  (b) => { for (const s of [-1, 1]) b.place(s * 0.06, 0, 0, s * 0.12, () => { b.box(0, 0.012, 0, 0.09, 0.02, 0.24, 0xcaa35e, 0.008, CLOTH); b.pipe([V(-0.036, 0.022, 0.02), V(0, 0.052, -0.05), V(0.036, 0.022, 0.02)], 0.008, s > 0 ? indigo : 0x2a2320, CLOTH, 6) }) },
  (b) => b.lathe(0, 0, 0, [[0, 0.15], [0.02, 0.18], [0.05, 0.185], [0.08, 0.17], [0.094, 0.1], [0.082, 0.02]], (i, j) => tint(j % 2 ? 0x7a6fa0 : 0x8d82b4, 1), CLOTH, 20, (p, a) => { const k = 1 + 0.12 * Math.abs(sin(a * 2)) ** 3; p.x *= k; p.z *= k }),
  (b) => b.lathe(0, 0, 0, [[0, 0.21], [0.012, 0.215], [0.05, 0.14], [0.1, 0.07], [0.125, 0.012]], (i, j) => tint(straw, 0.8 + 0.2 * wild(i * 3 + j * 7)), CLOTH, 26),
  (b) => { b.box(0, 0.05, 0, 0.2, 0.1, 0.15, 0x5f8a52, 0.03, CLOTH); for (const s of [-1, 1]) b.pipe([V(0, 0.1, 0), V(s * 0.05, 0.15, 0.01), V(s * 0.09, 0.12, 0.02), V(s * 0.02, 0.1, 0)], [0.012, 0.016, 0.012, 0.008], 0x74a165, CLOTH, 6) },
  (b) => { b.pipe([V(-0.2, 0.018, 0.03), V(0.2, 0.018, -0.03)], 0.014, 0xb68d4e, WOOD, 9); for (let i = 0; i < 6; i++) b.ball(-0.06 + i * 0.04, 0.032, 0.009 - i * 0.006, 0.006, 0.003, 0.006, 0x3a2618, WOOD, 6) },
  (b) => { b.lathe(0, 0, 0, [[0, 0.06], [0.01, 0.075], [0.12, 0.08], [0.16, 0.05], [0.2, 0.024], [0.22, 0.028]], 0x9a5a3c, STONE, 18); b.ring(0, 0.2, 0, 0.07, 0.05, 0.006, straw, CLOTH, 16, 4) },
]

// people: numbers of `sieges` where nobody sits but something waits.
export function stade(parent, mat, { gardes = [], noms = ['Tomoe', 'Ryôta', 'Sadao'] } = {}) {
  const root = group(parent), fait = (fn) => { const b = new Batch(); fn(b); return b.mesh(root, mat) }
  fait(piste)
  fait(muret)
  fait(gradins)
  fait(galerie)
  fait(toit)
  fait(frise)
  fait(estrade)
  fait((b) => {
    for (const [n, phi] of Object.entries(PORTES)) { const p = polaire(phi, SABLE + 0.35); b.place(p.x, 0, p.z, versCentre(phi) + PI, () => porte(b, n === 'nord' ? brick : indigo)) }
    for (const [n, { phi, long }] of Object.entries(BANCS)) { const p = polaire(phi, 11.35); b.place(p.x, 0, p.z, versCentre(phi) + PI, () => banc(b, long, n === 'eux' ? brick : indigo)) }
  })
  fait((b) => gardes.forEach((n, i) => { const s = sieges[n], p = polaire(s.phi, s.r + 0.02, s.y + 0.445); b.place(p.x, p.y, p.z, [0, versCentre(s.phi) + PI + 0.5 * (wild(n) - 0.5), 0], () => choses[i % choses.length](b)) }))
  const tambours = Object.entries(PORTES).map(([n, phi]) => { const p = polaire(phi, SABLE + 1.65), t = tambour(root, mat, n === 'nord' ? brick : indigo); t.position.set(p.x, 4.08, p.z); t.rotation.y = versCentre(phi) + PI; return t })
  noms.forEach((nom, i) => { const p = surEstrade(-(i - 1) * 1.05, 15.55), v = polaire(JURY, 15.55 - 0.1); mot(root, nom, { x: v.x, y: 2.95, z: p.z, w: 0.76, h: 0.3, yaw: versCentre(JURY) + PI, size: 170 }) })
  // Two sets of lanterns, one out and one lit: a hand goes from one to the other.
  const jeux = [false, true].map((vif) => LAMPIONS.map((l, k) => { const b = new Batch(), g = group(root, l.x, l.y, l.z); lampion(b, k, vif); b.mesh(g, mat); g.visible = !vif; return g }))
  return {
    root, tambours,
    lampion(k, vif) { jeux[0][k].visible = !vif; jeux[1][k].visible = vif },
    lampions(vif) { for (let k = 0; k < LAMPIONS.length; k++) this.lampion(k, vif) },
    // Wind: the lanterns are the only thing up there that moves by itself.
    vit(time) { for (let k = 0; k < LAMPIONS.length; k++) for (const j of jeux) j[k].rotation.set(0.035 * sin(time * 1.1 + k * 1.7), 0, 0.045 * sin(time * 0.9 + k * 2.3)) },
  }
}
