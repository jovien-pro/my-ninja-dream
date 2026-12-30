import { abs, sin, cos, step, PI, TAU, blend, add } from './moule.js'
import { CLOTH, LEATHER } from './matiere.js'
import { cord } from './corps.js'
import { clasp, sashKnot } from './parements.js'
import * as V from './vestiaire.js'

const brass = 0xe7b462, hide = 0x784226
const WORK = ['charpentier', 'paysan', 'cuisinier', 'porteur', 'batelier', 'forgeron', 'pêcheur']
const SILK = ['élégante', 'musicien', 'hôte', 'lettré', 'maître']
const PATROL = ['garde', 'soldat', 'ninja', 'candidat']

// Cut with the same measurements and dyes at every viewing distance. The
// register (ink/paper/colour) and the shape vary independently within a trade.
export function cutFor({ trade, top, seed, sex, tones, plain }, B) {
  const { main, band, under, sash } = tones
  if (plain) return { v: 0, coat: main, arm: () => main, lapel: band, width: 28, hem: () => main }
  const v = (seed + Math.floor(seed / 12) * 2 + (trade === 'garde' && B.b.belly > 0.5 ? 2 : 0)) % 4
  const side = seed % 7 < 3 ? 1 : -1
  const work = WORK.includes(trade), silk = SILK.includes(trade), patrol = PATROL.includes(trade)
  const ink = blend(band, 0x191729, 0.39), paper = blend(under, main, 0.16)
  const facing = [ink, paper, sash, band, paper, ink][seed % 6]
  const low = top === 'robe' ? 164 + (seed % 6) * 17 : (sex === 'f' ? 748 : 794) + (seed % 5) * 21
  const lapel = work ? [band, ink, sash, paper][v] : v === 2 ? paper : band
  const width = work ? 24 : silk ? 37 + 4 * v : 26 + 3 * v
  const coat = (u, t, p) => {
    if (v === 1 && !patrol) return p[0] * side > 0 ? main : blend(main, ink, 0.54)
    if (v === 2 || work) return blend(main, facing, 0.78 * step(0.7, 0.92, t))
    return main
  }
  const arm = (s) => {
    const cloth = work && v !== 2 ? facing : (silk || v === 1) && s === side ? blend(main, facing, 0.72) : main
    // Large dipped sleeves, a light rolled cuff, or a single contrast sleeve.
    if (silk) return (u, t) => blend(cloth, ink, step(0.37 + 0.14 * sin(u * TAU), 0.92, t))
    if (work) return (u, t) => blend(cloth, v === 1 ? ink : paper, step(0.71, 0.8, t))
    return (u, t) => blend(cloth, facing, step(0.76, 0.9, t))
  }
  const hem = (a) => (u, t) => {
    const wave = cos(3 * a(u) + side * t * 2 + seed)
    if (t > 0.94) return silk ? sash : band
    if (silk || top === 'robe') return blend(main, v === 3 ? paper : ink, step(0.51 + 0.1 * wave, 0.83 + 0.08 * wave, t))
    if (patrol) return blend(main, ink, step(0.25, 0.64, t))
    return blend(main, facing, 0.8 * step(0.65, 0.85, t))
  }
  return { v, side, ink, paper, facing, work, silk, patrol, low, lapel, width, coat, arm, hem }
}

// A long split panel over one hip. The rising edge leaves room for the knee.
// Bound on the same grid so the piping follows the points even on a crowd mesh.
function panel(m, B, side, c, lining, trim, length, shape) {
  const cols = m.many(19, 9)
  const steps = m.single ? [0, 0.3, 0.6, 0.84, 0.85, 0.94, 0.95, 1] : [0, 0.07, 0.2, 0.32, 0.44, 0.56, 0.68, 0.77, 0.84, 0.85, 0.94, 0.95, 1]
  const [offset, width, contour] = {
    tab: [0.91, 0.59, x => 0.98 - 0.14 * x ** 4],
    pennant: [0.67, 0.34, x => 1 - 0.24 * abs(x)],
    diagonal: [0.88, 0.71, x => 0.84 + 0.16 * x],
    fan: [0.53, 0.78, x => 1 - 0.46 * abs(x - 0.25)],
  }[shape]
  const hang = V.hang('skirtF')
  m.grid(steps.length, cols, (i, j) => {
    const u = i / (cols - 1), t = steps[j], x = 2 * u - 1
    const a = side * (offset + width * x + 0.14 * t)
    const drop = length * contour(x)
    const y = 1055 - drop * t
    const ripple = sin(PI * (4 * u + 0.2 * t))
    const p = B.at(a, Math.max(850, y), 32 + 58 * step(0, 0.63, t) + 17 * t + 13 * t * ripple)
    p[1] = y
    const edge = i === 0 || i === cols - 1 || t > 0.94
    const stripe = t >= 0.85 && t <= 0.94
    return { p, kind: CLOTH, c: edge ? trim : stripe ? lining : c, shade: 0.83 + 0.17 * ripple, bone: hang(p, u, t) }
  }, { flip: side > 0 })
}

// Thread spools or a bundle of light bamboo slats, tied into the work belt.
function tools(m, B, { trade, tones, seed }) {
  const spool = trade === 'tisserand', bone = V.only('waist')
  const h = spool ? -0.78 : 0.64, p = B.at(h, 1018, spool ? 72 : 54)
  const center = add(p, [0, -32, 0])
  for (const i of [-1, 0, 1]) {
    const wood = i === 0 ? 0xb36a37 : 0xe4b883
    const thread = [tones.sash, tones.under, tones.main][i + 1]
    const x = i * (spool ? 21 : 18), z = -i * (spool ? -28 : 18)
    cord(m, [add(center, [1.32 * x, 96 + 14 * cos(seed + i), z]), add(center, [0.74 * x, -88, z])],
      (t) => spool ? (t < 0.16 || t > 0.84 ? 18 : 15) : 11,
      { c: (t) => spool ? (t < 0.16 || t > 0.84 ? wood : thread) : (t < 0.84 ? wood : hide), bone, kind: LEATHER, sides: 8, n: 17 })
  }
  cord(m, [B.at(h - 0.38, 1040, 36), B.at(h - 0.2, 1026, 90), B.at(h, 1021, 96), B.at(h + 0.25, 1026, 89), B.at(h + 0.42, 1040, 36)], 12, { c: hide, kind: LEATHER, bone, n: 15, flat: 0.56 })
}

// Three turns of rope worn on a shoulder, the short transverse binding
// catches the hanging loops against the ribs.
function hawser(m, B, side, c) {
  const bone = B.torsoBone
  for (let i = 0; i < 3; i++) {
    const a = (x, y) => B.at(side * x, y, 34 + i * 7)
    const low = 1174 - i * 26
    cord(m, [a(1.7, 1438), a(1, 1420), a(0.47, 1345), a(0.25, 1230), a(0.44, low + 8), a(0.72, low), a(0.98, low + 28), a(1.42, 1232), a(1.93, 1253), a(2.42, 1305), a(2.23, 1418), a(1.7, 1438)],
      11, { c, n: 40, sides: 7, twist: 34, bone, close: false })
  }
  cord(m, [B.at(side * 0.13, 1260, 38), B.at(side * 0.25, 1260, 69), B.at(side * 0.44, 1260, 35)], 15, { c: hide, bone, kind: LEATHER, n: 12 })
}

// Petals around a metal pin. Only the flower itself is needed in the crowd.
function corsage(m, B, o, h, y, out) {
  const p = B.at(h, y, out), bone = B.torsoBone
  const color = blend(o.tones.sash, 0xf47679, 0.64)
  for (let j = 0; j < 5; j++) {
    const a = j * TAU / 5 + 0.3
    cord(m, [p, add(p, [21 * cos(a), 21 * sin(a), 6]), add(p, [38 * cos(a), 38 * sin(a), 3])], (t) => 4 + 12 * sin(t * PI),
      { n: 8, sides: 6, c: t => blend(color, 0xffd5a5, 0.46 * t), bone, flat: 0.48, out: () => [0, 0, 1] })
  }
  clasp(m, B, add(p, [0, 0, 12]), 12, brass, hide)
}

export function fittings(m, B, o, cut) {
  const { trade, extras, tones: { main, band, under, sash } } = o
  const { ink, paper, facing, side, v } = cut
  const has = (k) => extras.includes(k)
  if (has('manteau') || has('cape')) return
  if (trade === 'garde' && has('cuirasse')) {
    if (v === 2) {
      // The short mantle is tied on the side opposite the scabbard.
      V.cape(m, B, { c: band, lining: main, trim: paper, top: 1463, open: 1.12, low: 1170, hem: sash, clasp: brass, folds: 7 })
    }
    if (v !== 2) V.guard(m, B, side, { c: ink, lace: sash, edge: brass, out: 10, top: 1386, low: 1184 + 24 * v, rows: 4 })
    if (v < 2) panel(m, B, -side, ink, band, sash, 345 + 96 * v, 'tab')
    if (v === 2) panel(m, B, side, band, paper, sash, 460, 'diagonal')
    if (v === 2 || v === 3) V.sling(m, B, -side, { c: sash, edge: paper, width: 70, out: 42, hip: 1060, belt: -4 })
    if (!has('écharpe') && v !== 2) clasp(m, B, B.at(side * 0.67, 1330, 34), 25, brass, main)
  } else if (trade === 'ninja') {
    if (v === 1 || v === 3) panel(m, B, side, main, sash, band, 385 + 50 * v, v === 3 ? 'diagonal' : 'pennant')
    if (v === 2) V.guard(m, B, -side, { c: band, lace: sash, edge: ink, top: 1386, low: 1235, out: 7 })
    if (!has('écharpe') && side < 0) V.scarf(m, B, { c: sash, r: 29, out: 20 })
  } else if (trade === 'musicien' && o.top !== 'robe') {
    panel(m, B, side, sash, main, band, 615, 'fan')
    panel(m, B, -side, main, band, sash, 415, 'pennant')
  } else if (trade === 'lettré' || trade === 'maître') {
    if (v < 2) V.sling(m, B, side, { c: v === 1 ? sash : ink, edge: paper, width: 88, kind: CLOTH, out: 30, hip: 1072, belt: 7 })
    else V.vest(m, B, { c: v === 2 ? paper : ink, lining: main, trim: sash, low: 1096, out: 26, open: 58 })
  } else if (trade === 'enfant' && !has('serviette')) {
    if (v === 3 || v === 1) V.cape(m, B, { c: v === 3 ? sash : paper, trim: band, lining: band, low: 1228 + 14 * v, open: 0.22, clasp: brass, hem: under })
    else if (!has('tablier')) V.scarf(m, B, { c: sash, r: 33, out: 20 })
  } else if (trade === 'élégante' || trade === 'musicien') {
    if (!has('écharpe') && v === 1) V.cape(m, B, { c: paper, trim: sash, lining: main, low: 1250, open: 0.5, hem: band })
    else corsage(m, B, o, side * 0.49, 1098, 38)
  } else if (trade === 'charpentier' || trade === 'tisserand') {
    if (trade === 'tisserand' || v > 1) tools(m, B, o)
    else hawser(m, B, side, paper)
  } else if (trade === 'pêcheur' || trade === 'batelier' || (trade === 'porteur' && v === 2)) {
    hawser(m, B, side, blend(0xe4b883, under, 0.32))
  } else if (trade === 'fleuriste') {
    corsage(m, B, o, side * 0.52, 1268, 47)
  } else if (trade === 'herboriste' && has('châle')) {
    panel(m, B, -1, ink, sash, paper, 395 + 28 * v, 'pennant')
  } else if (trade === 'forgeron' && !has('armure') && o.sleeve === 'aucune') {
    V.guard(m, B, side, { c: v === 1 ? hide : ink, lace: brass, edge: band, top: 1386, out: 6, low: 1215, rows: 3 })
  } else if (trade === 'candidat' && !has('brique')) {
    panel(m, B, side, facing, main, sash, 385, 'diagonal')
  } else if (trade === 'passant' || trade === 'paysan') {
    sashKnot(m, B, side * 0.44, 1060, 36, band, sash)
  }
}

// The cook ties on a clean bib, the weaver wraps a striped length of cloth
// and the smith cuts the hide short on one side to clear the hammer hand.
export function apronFor(m, B, o, type) {
  const { top, trade, seed, cut: { ink, paper, side, v }, band, under, main, sash, plain } = o
  const skirt = plain ? (top === 'veste' ? 24 : 0) : top === 'robe' ? 38 : top === 'veste' ? 31 : 12
  const leather = type === 'cuir', bib = type === 'bavette'
  if (plain) return V.apron(m, B, {
    skirt, c: leather ? 0x9a6238 : bib ? blend(under, 0, 0.02) : blend(under, band, 0.1),
    trim: leather ? 0x5a3a28 : sash, low: leather ? 610 : bib ? 640 : 660,
    bib: leather ? 1310 : bib ? 1300 : null, hem: leather ? 0x5a3a28 : bib ? null : sash,
  })
  const woven = trade === 'tisserand', flowers = trade === 'fleuriste'
  const c = leather ? blend(hide, main, 0.12 + 0.16 * v) : woven ? ink : flowers ? blend(sash, under, 0.38) : v === 0 ? band : paper
  const trim = leather ? ink : v === 0 ? under : sash
  const low = (trade === 'hôte' ? 382 : woven ? 480 : 540) + 52 * v
  const cut = (u) => low + (flowers || v === 3 ? 92 * (2 * u - 1) ** 2 : leather || woven ? side * (u - 0.5) * 142 : 0)
  const paint = (u, t) => {
    if (woven) return t > 0.73 ? paper : u > 0.62 && u < 0.83 ? main : c
    if (flowers) return blend(c, band, 0.8 * step(0.54 + 0.1 * cos(u * 5 * PI), 0.9, t))
    if (leather) return u < 0.14 || u > 0.86 || t > 0.86 ? ink : c
    return (v === 1 || v === 3) && t > 0.78 ? band : c
  }
  V.apron(m, B, { skirt, c, trim, seed, cut, paint, out: woven ? 42 : 37, half: woven ? 1.01 : 0.69 + 0.095 * v,
    bib: leather ? 1308 : bib ? 1270 + 22 * v : null, hem: woven || flowers ? null : trim })
}
