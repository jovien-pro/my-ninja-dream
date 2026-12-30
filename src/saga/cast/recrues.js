import { BufferAttribute, BufferGeometry, Group, Matrix4, Quaternion, Sphere, Vector3 } from 'three'
import { Batch } from '../../geo.js'
import { Mould, finish, mix, step, clamp, abs, min, max, round, hypot, array, blend } from './moule.js'
import { headBy, faceNormals, REST } from './tete.js'
import { paintFace, paintIris } from './visage.js'
import { matter, SKIN, HAIR, CLOTH, LEATHER, METAL, EYE } from './matiere.js'
import { body as measures, BONES, BONE, FINGER, WAIST, SHOULDER, ELBOW, WRIST, HIP, KNEE, ANKLE } from './corps.js'
import { tailor } from './fabrique.js'
import { handheld } from './figure.js'

// The recruits: eight people of the villages who took up arms three days ago,
// drawn by the hundred. One mesh for each person and each distance, clothes and
// gear together; the card bends it with the bones of guerres/armee.
//
//   recrue(k, { gear, far })   the body the war engine asks for, see `recrue`
//   ink(mat, k, { ... })       the paint of the cast on these bodies
//
// Same order, sex and age as the first bodies of the war: the battles call them
// by number and give them names.
const wear = (top, sleeve, legs, feet, extras) => ({ top, sleeve, legs, feet, extras })
const tones = (main, band, under, sash, legs) => ({ main, band, under, sash, legs })
// Middle tones everywhere: the war dyes them, four times brighter at most.
// No sleeve stops at the elbow: folded over a pole, its end would tear.
const RECRUITS = [
  // A porter: short sleeves, guards on the forearms, a purse at the belt.
  { id: 'recrue.portefaix', sex: 'h', age: 33, bulk: 'costaud', tones: tones(0x6f7f8c, 0x3a3230, 0xf0e6d0, 0xa8683c, 0x6a604e), skin: 2, eyes: 'brun', hair: { cut: 'court', fringe: 'epis', color: 0x7d5a42, beard: 'bouc' }, wear: wear('gilet', 'courte', 'bouffant', 'tabi', ['poignets', 'bourse']), mood: { frown: 0.15 }, face: { nose: { wide: 1.2 }, mouth: { w: 18.6 } } },
  // A carpenter, broad, behind the leather apron of the workshop.
  { id: 'recrue.charpentier', sex: 'h', age: 41, bulk: 'rond', tones: tones(0xa88455, 0x33414a, 0xf2e8d4, 0x6d4634, 0x68707c), skin: 1, eyes: 'vert', hair: { cut: 'court', fringe: 'balayee', color: 0x86603f, beard: 'moustache' }, wear: wear('veste', 'courte', 'bouffant', 'tabi', ['cuir', 'poignets']), mood: { smile: 0.2, browIn: 0.2 }, face: { width: 1.03, brow: { thick: 6.6 } } },
  // A smith: arms bare, hair cropped, a beard the forge has never burnt.
  { id: 'recrue.forgeron', sex: 'h', age: 47, bulk: 'costaud', tones: tones(0x8b6a54, 0x3b3f49, 0xe9dfc8, 0x7e8b94, 0x5f6470), skin: 2, eyes: 'ambre', hair: { cut: 'ras', fringe: 'aucune', color: 0x80654f, beard: 'barbe', recede: 0.35 }, wear: wear('gilet', 'aucune', 'bouffant', 'bottes', ['cuir', 'poignets']), mood: { frown: 0.35 }, face: { jaw: 1.16, nose: { out: 14 } }, tall: 1.01 },
  // A herbalist who came for the wounded and was given a pole.
  { id: 'recrue.herboriste', sex: 'f', age: 43, bulk: 'normal', look: { age: 0.2 }, tones: tones(0x7c8a66, 0x4b3a45, 0xf3ead6, 0xb0794a, 0x7a6a5c), skin: 1, eyes: 'gris', hair: { cut: 'bas', fringe: 'rideau', color: 0x84604a }, wear: wear('veste', 'courte', 'ample', 'tabi', ['bavette', 'poignets']), mood: { sad: 0.25 }, face: { mouth: { w: 14.2 } } },
  // A florist, small and stubborn.
  { id: 'recrue.fleuriste', sex: 'f', age: 38, bulk: 'mince', look: { age: 0.1 }, tones: tones(0xb0706c, 0x4a3440, 0xf6ecda, 0x6d8a72, 0x7d6a70), skin: 0, eyes: 'violet', hair: { cut: 'carre', fringe: 'balayee', color: 0x8a5d48 }, wear: wear('veste', 'courte', 'ample', 'tabi', ['tablier', 'poignets']), mood: { browIn: 0.3 }, face: { chin: 0.95 }, tall: 0.985 },
  // A traveller: boots, a strap across the chest, a jerkin of hard leather.
  { id: 'recrue.voyageuse', sex: 'f', age: 27, bulk: 'sportif', tones: tones(0x7b7f98, 0x34303c, 0xf1e7d4, 0xb3574a, 0x75645a), skin: 2, eyes: 'sarcelle', hair: { cut: 'queue', fringe: 'epis', color: 0x7c5848, pin: null }, wear: wear('veste', 'serrée', 'droit', 'bottes', ['cuirasse', 'poignets', 'bourse']), mood: { frown: 0.2 }, face: { eye: { tilt: 5.6 } }, tall: 1.01 },
  // The watch of a village: the only real armour, laced by a grandfather.
  { id: 'recrue.patrouille', sex: 'h', age: 25, bulk: 'sportif', tones: tones(0x94604c, 0x59616c, 0xefe5d2, 0xc09a58, 0x747a80), skin: 3, eyes: 'bleu', hair: { cut: 'queue', fringe: 'rideau', color: 0x7f5b45 }, stubble: false, hat: 'bandeau', wear: wear('veste', 'serrée', 'bouffant', 'tabi', ['armure', 'poignets']), mood: { frown: 0.1 }, face: { length: 0.95 } },
  // A fisherman: knees in the wind, more years than the others.
  { id: 'recrue.pecheur', sex: 'h', age: 62, bulk: 'normal', tones: tones(0x8d8468, 0x33505a, 0xeee3cb, 0x9a5a3e, 0x6c5e50), skin: 3, eyes: 'gris', hair: { cut: 'court', fringe: 'balayee', color: 0xa79e92, beard: 'barbe', recede: 0.3 }, wear: wear('veste', 'courte', 'court', 'sandales', ['poignets', 'bourse']), mood: { squint: 0.25, smile: 0.15 }, face: {}, tall: 0.985 },
]
const people = [], KNOWN = RECRUITS.length
// Whose bones somebody can borrow: the joints of a grown-up depend on sex and bulk alone.
const frame = ({ sex, bulk, age = 30, build }) => (age < 17 || build ? -1 : RECRUITS.findIndex((o, i) => i < KNOWN && o.sex === sex && o.bulk === bulk))
const FIT = { top: ['veste', 'gilet', 'ajusté'], sleeve: ['courte', 'serrée', 'aucune'], legs: ['ample', 'bouffant', 'droit', 'court'], extras: ['poignets', 'bourse', 'cuir', 'tablier', 'bavette', 'cuirasse', 'armure', 'écharpe'] }
// One more person among the soldiers, for those who have a name and lines to say.
// Gives the number that `recrue`, `painting` and `ink` ask for; the same `id` twice
// gives the same number. No topknot (`haut`) under a straw hat. `recrue(k).os` is the recruit whose gestures fit this body.
export function enrole(spec) {
  const at = RECRUITS.findIndex((o) => o.id === spec.id)
  if (at >= 0) return at
  if (frame(spec) < 0) throw new Error(`recrues: ${spec.id}, aucune recrue adulte n’a cette carrure (${spec.sex}, ${spec.bulk}).`)
  // Wide sleeves tear over a pole, a long robe between two strides, and a shawl
  // where the clothes are cut away under a raised arm.
  for (const [k, list] of Object.entries(FIT)) for (const o of [spec.wear?.[k]].flat()) if (!list.includes(o) && !(k === 'extras' && o === undefined)) throw new Error(`recrues: ${spec.id}, « ${k} » doit être pris dans ${list.join(', ')}.`)
  return RECRUITS.push(spec) - 1
}
// Hair lies flat enough for the straw hat, no print: a dyed cloth would betray it.
// `plain`: no binding round the arms, and a bib that is not taken for the shirt,
// since the clothes are cut again around the shoulders, see `dressed`.
const person = (k) => (people[k] ??= tailor({ trade: 'garde', hat: null, motif: null, freckles: false, glasses: false, ...RECRUITS[k], hair: { under: 176, ...RECRUITS[k].hair }, wear: { ...RECRUITS[k].wear, plain: true } }))

// What each distance is cut from.
//   fine    grain of the grids        face    grain of the face
//   cell    side of the boxes that swallow what is too small to be seen, in mm
const NEAR = { fine: 0.7, face: 0.62 }, AWAY = { fine: 0.5, hair: 0.26, face: 0.18, head: 5, cell: (y) => (y > 1300 || (y > 980 && y < 1110) ? 18 : 28) }, STREET = (y) => (y > 1440 ? 25 : y > 360 ? 52 : 43)
const mm = 0.001
// The war draws every body a little narrower than it is. A face would show it.
const NARROW = [0.95, 0.98]

// Bones of the cast on those of the war: the panels of a skirt go with the
// thighs, wide sleeves with the forearm, fingers with the hand.
const TO = array(BONES.length + 20, (i) => {
  if (i < 15) return i
  if (i < BONES.length) return { skirtFL: 6, skirtBL: 6, skirtFR: 12, skirtBR: 12, sleeveL: 4, sleeveR: 10 }[BONES[i]]
  return i < BONES.length + 10 ? 5 : 11
})
const TETE = 2, BUSTE = 1, BASE = 0
export const SLOTS = { rien: 0, haut: 1, bas: 2, peau: 3, cheveux: 4, camp: 5 }
// Matter of the gear, said as in the cast. Two are new here: see `ink`.
const WOOD = 8, FLAME = 9, KIND = { 0: CLOTH, 1: METAL, 2: CLOTH, 6: WOOD, 7: METAL, 21: HAIR, 22: SKIN, 23: LEATHER, 26: FLAME }
// Most worn first: a group that carries only these leaves the rest undrawn.
const COMMON = [11, 12, 9, 1, 6, 7, 3, 2, 4, 5, 13, 15, 8, 10, 23, 24]

// A hand closed on a pole, in millimetres from the wrist, for a hand of size 1.
// The pole runs along z, `GRIP` is where its middle passes: inwards, then down.
const GRIP = [22, 55], CURL = [1.4, 1.5], THUMB = [[-33, -14, 1], [-17, -24, -8]]
const Zed = new Vector3(0, 0, 1)
function fists(m, joints) {
  const at = new Map()
  for (const { side, finger, at: [a, b], thumb } of joints) {
    const A = new Vector3(...a), D = new Vector3(...b).sub(A), turn = [new Quaternion(), new Quaternion()]
    if (thumb) [D, new Vector3(-side * 2, -27, 7)].forEach((d, i) => turn[i].setFromUnitVectors(d.clone().normalize(), new Vector3(side * THUMB[i][0], THUMB[i][1], THUMB[i][2]).normalize()))
    else {
      turn[0].setFromAxisAngle(Zed, -side * (CURL[0] + 0.05 * finger))
      turn[1].setFromAxisAngle(Zed, -side * (CURL[0] + CURL[1] + 0.05 * finger))
    }
    const B = D.clone().applyQuaternion(turn[0]).add(A)
    at.set(FINGER(side, finger, 0), { from: A, to: A, q: turn[0] })
    at.set(FINGER(side, finger, 1), { from: new Vector3(...b), to: B, q: turn[1] })
  }
  const p = new Vector3(), s = new Vector3()
  for (let i = 0; i < m.count; i++) {
    let any = false
    for (let c = 0; c < 4; c++) any ||= m.skin[i * 4 + c] >= BONES.length && m.weight[i * 4 + c] > 0
    if (!any) continue
    s.set(0, 0, 0)
    for (let c = 0; c < 4; c++) {
      const w = m.weight[i * 4 + c], o = at.get(m.skin[i * 4 + c])
      if (!w) continue
      p.set(m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2])
      if (o) p.sub(o.from).applyQuaternion(o.q).add(o.to)
      s.addScaledVector(p, w)
    }
    m.p[i * 3] = s.x; m.p[i * 3 + 1] = s.y; m.p[i * 3 + 2] = s.z
  }
}

// Under a wrist guard the skin draws back: with so few points it would come through.
function tucked(m, B, tight) {
  for (let i = 0; i < m.count; i++) {
    const y = m.p[i * 3 + 1], kind = m.c[i * 4 + 3], x = (m.p[i * 3] < 0 ? -1 : 1) * B.armX
    if (y < 847 || y > 999 || !(kind === SKIN || (tight && kind === CLOTH)) || abs(m.p[i * 3] - x) > 56 * B.b.arm || abs(m.p[i * 3 + 2]) > 60) continue
    const k = 1 - 0.17 * step(847, 857, y) * (1 - step(989, 999, y))
    m.p[i * 3] = x + (m.p[i * 3] - x) * k
    m.p[i * 3 + 2] *= k
  }
}

// Leave out what other clothes hide, but with the arms held away: they will be
// raised, and the coat must be whole behind them.
const ARMS = new Set(['armL', 'handL', 'wristL', 'sleeveL', 'armR', 'handR', 'wristR', 'sleeveR'].map((n) => BONE[n]))
function* freed(m, o) {
  const p = Float64Array.from(m.p)
  for (let i = 0; i < m.count; i++) for (let c = 0; c < 4; c++) if (ARMS.has(m.skin[i * 4 + c]) || m.skin[i * 4 + c] >= BONES.length) p[i * 3] += m.weight[i * 4 + c] * (m.p[i * 3] < 0 ? -320 : 320)
  yield* m.bared({ ...o, p })
}

// Points of one small box become one. Limbs are set apart meanwhile, or a sleeve
// would be sewn to the coat it hangs against, and one knee to the other.
const LIMB = new Map([['arm', 3000], ['hand', 3000], ['wrist', 3000], ['leg', 1000], ['shin', 1000], ['foot', 1000]].flatMap(([n, far]) => [[BONE[n + 'L'], far], [BONE[n + 'R'], -far]]))
//   sharp   how many times smaller the boxes are around the point i
function* fewer(m, cell, sharp = null) {
  const p = Float64Array.from(m.p)
  for (let i = 0; i < m.count; i++) for (let c = 0; c < 4; c++) if (m.weight[i * 4 + c] > 0.5) p[i * 3] += LIMB.get(m.skin[i * 4 + c]) ?? 0
  if (sharp) for (let i = 0; i < m.count; i++) { const k = sharp(i); for (let c = 0; c < 3; c++) p[i * 3 + c] *= k }
  return yield* m.thinBy(cell, p)
}

// Head and hair are made around the chin: carry them to the top of the neck.
function seat(m, from, { hs, chin, zOff }, floats) {
  for (let i = from; i < m.count; i++) {
    const y = m.p[i * 3 + 1], w = floats ? 1 - max(0, m.more[i * 4 + 2]) : step(-44, -8, y + 0.25 * max(0, m.p[i * 3 + 2]))
    m.p[i * 3] *= hs
    m.p[i * 3 + 1] = y * hs + chin
    m.p[i * 3 + 2] = m.p[i * 3 + 2] * hs + zOff
    ;[BONE.skull, BONE.chest, 0, 0].forEach((v, c) => (m.skin[i * 4 + c] = v))
    ;[w, 1 - w, 0, 0].forEach((v, c) => (m.weight[i * 4 + c] = v))
  }
}
// A face at rest is painted; the mood only moves the points under the paint.
function* faced(m, P, mood, detail) {
  const H = yield* headBy(m, P.face, P.look, REST, detail)
  if (!mood) return H
  const moved = new Mould()
  moved.bare = true
  yield
  yield* headBy(moved, P.face, P.look, { ...REST, ...mood }, detail)
  m.p = moved.p
  return H
}

const pivotOf = (P) => { const hs = P.head ?? 1.05, chin = P.chin ?? 1478, zOff = P.neckZ ?? 8; return { hs, chin, zOff, y: 18 * hs + chin, z: -12 * hs + zOff } }
const knot = (parent, x = 0, y = 0, z = 0) => { const g = new Group(); g.position.set(x * mm, y * mm, z * mm); parent?.add(g); return g }

const known = new Map()
// The body of the k-th recruit, as guerres/armee/corps.js hands it out:
//   rig, nodes, rest, inverse   the skeleton, posed by gestes.js
//   scale, hat, v               size, straw hat allowed, colours before the dye
//   os                          the recruit whose gestures fit: itself, or see `enrole`
//   membres, paume, leve        lengths of thigh, shin, arm, forearm; where a pole
//                               passes in the hand; height of the ankle to make up
//   level(q)                    0 near, 1 beyond five metres, 2 the street, 3 the hills
//   cut(q)                      the same, a few milliseconds at a time
// `gear` and `far` are attirail() and mannequin() of the war: they stay there.
export function recrue(k, { gear, far }) {
  if (known.has(k)) return known.get(k)
  const P = person(k), B = measures(P.build), at = pivotOf(P), size = P.spec.sex === 'f' ? 0.95 : 1.05
  const base = knot(null, 0, HIP), chest = knot(base, 0, WAIST - HIP), skull = knot(chest, 0, at.y - WAIST, -at.z)
  const sides = [-1, 1].map((s) => {
    const arm = knot(chest, s * B.armX, SHOULDER - WAIST), forearm = knot(arm, 0, ELBOW - SHOULDER), wrist = knot(forearm, 0, WRIST - ELBOW)
    const leg = knot(base, s * B.legX), shin = knot(leg, 0, KNEE - HIP), foot = knot(shin, 0, ANKLE - KNEE)
    return { s, arm, forearm, wrist, leg, shin, foot }
  })
  base.updateMatrixWorld(true)
  const nodes = [base, chest, skull, ...sides.flatMap((o) => [o.arm, o.forearm, o.wrist, o.leg, o.shin, o.foot])], rest = [...nodes.map((n) => n.matrixWorld.clone()), new Matrix4(), new Matrix4()]
  const wide = (y, o) => (B.ring(y)[0] + o) * mm
  const body = {
    k, os: k < KNOWN ? k : frame(P.spec), neuf: true, P, B, at, rig: { base, chest, head: skull, sides }, nodes, rest, inverse: rest.map((m) => m.clone().invert()), scale: P.scale, hat: true, levels: [],
    membres: [HIP - KNEE, KNEE - ANKLE, SHOULDER - ELBOW, ELBOW - WRIST].map((v) => v * mm), paume: GRIP.map((v) => v * size * mm), leve: 0.007,
    v: {
      top: P.tones.main, pants: P.tones.legs, skin: P.look.skin, hair: P.spec.hair.color,
      figure: { li: 1.04 * P.build.arm, sh: (B.armX + 30) * mm, ch: wide(1310, 14), wa: wide(1065, 24), hi: wide(900, 12) }, wear: { reach: ['longue', 'serrée'].includes(P.spec.wear.sleeve) ? 1 : 0, shoe: 0x4b3329 },
    },
    // Asked for at once, or prepared slice by slice while a page is loading.
    level(q) { return this.levels[q] ?? (finish(this.cut(q)), this.levels[q]) },
    *cut(q) { if (!this.levels[q]) yield* q > 2 ? hills(this, gear, far) : q ? distant(this, gear) : close(this, gear) },
    dispose() {
      for (const g of this.levels) g?.dispose()
      this.levels = []
    },
  }
  known.set(k, body)
  return body
}

const TRUNK = new Set([BONE.waist, BONE.chest])
const PANEL = new Set([BONE.skirtFL, BONE.skirtFR]), NAPE = -12
function* dressed(body, m) {
  const joints = body.P.wear(m, body.B)
  yield
  for (const job of m.todo) { job(); yield }
  m.todo = null
  const { extras } = body.P.spec.wear, { under, sash } = body.P.tones, cord = blend(under, sash, 0.2), tint = (k) => (m.c[k] << 16) | (m.c[k + 1] << 8) | m.c[k + 2]
  if (['tablier', 'bavette', 'cuir'].some((o) => extras.includes(o))) {
    // The belt of an apron covers the cord of the other one, by a hair.
    m.idx = m.idx.filter((_, i, list) => tint(list[i - (i % 3)] * 4) !== cord)
    // The panel comes down towards the thighs, to lie on them when one sits, no
    // closer or a moving leg would push it through; behind it the trousers draw in.
    const { main, band, legs } = body.P.tones, others = new Set([main, band, legs])
    for (let i = 0; i < m.count; i++) {
      const x = abs(m.p[i * 3]), y = m.p[i * 3 + 1], z = m.p[i * 3 + 2], c = tint(i * 4)
      if (c === legs && z > 0) m.p[i * 3 + 2] = z * (1 - 0.2 * step(760, 850, y) * (1 - step(90, 125, x)))
      else if (PANEL.has(m.skin[i * 4]) && !others.has(c)) m.p[i * 3 + 2] = z - 20 * step(780, 650, y) * (1 - step(80, 130, x))
    }
  }
  // Under the tails of a coat the seat of the trousers draws in: the leg that
  // stays behind would push it through. In front, a little less.
  if (body.P.spec.wear.top === 'veste') for (let i = 0; i < m.count; i++) if (tint(i * 4) === body.P.tones.legs) m.p[i * 3 + 2] *= 1 - (m.p[i * 3 + 2] < 0 ? 0.2 : 0.13) * step(846, 890, m.p[i * 3 + 1])
  // And under a belt they stay under the coat.
  if (body.P.spec.wear.top === 'veste') for (let i = 0; i < m.count; i++) if (tint(i * 4) === body.P.tones.legs && m.p[i * 3 + 1] > 940) { const k = 1 - 0.14 * step(940, 1000, m.p[i * 3 + 1]); m.p[i * 3] *= k; if (m.p[i * 3 + 2] > 0) m.p[i * 3 + 2] *= k }
  yield
  // With few points, a collar needs a little more height over the coat; in front of
  // an armour it stays low, or it would come through the straps.
  const { band } = body.P.tones, side = body.B.armX - 46
  for (let i = 0; i < m.count; i++) {
    const y = m.p[i * 3 + 1], x = abs(m.p[i * 3])
    if (tint(i * 4) !== band || y < 1130 || x > side + 6) continue
    const z = m.p[i * 3 + 2], out = extras.includes('armure') ? mix(4.5, -9, step(-60, -20, z)) : 4.5
    const k = 1 + (out * step(1130, 1200, y)) / (hypot(x, z) || 1)
    m.p[i * 3] *= k
    m.p[i * 3 + 2] = z * k
  }
  // The top of the chest goes in under the neck of the head: side by side, the two
  // skins would cross in teeth.
  const { skin } = body.P.look
  for (let i = 0; i < m.count; i++) if (m.p[i * 3 + 1] > 1434 && tint(i * 4) === skin) { const k = 1 - 0.14 * step(1434, 1450, m.p[i * 3 + 1]); m.p[i * 3] *= k; m.p[i * 3 + 2] = NAPE + (m.p[i * 3 + 2] - NAPE) * k }
  // The chest, the shirt, and the coat under a jerkin, are cut away around the
  // shoulders: when the arm moves they would come through in spots.
  const trunk = (i) => { let w = 0; for (let c = 0; c < 4; c++) if (TRUNK.has(m.skin[i * 4 + c])) w += m.weight[i * 4 + c]; return w }
  const cut = extras.includes('cuirasse') ? [under, skin, body.P.tones.main] : [under, skin]
  const lost = (i) => m.p[i * 3 + 1] > 1180 && abs(m.p[i * 3]) > (m.p[i * 3 + 1] > 1330 && cut[2] ? 44 : 62) && cut.includes(tint(i * 4)) && trunk(i) > 0.5
  // Trousers that go up under the coat, over the belt: nobody sees them, but for a spot.
  const hidden = (i) => (m.p[i * 3 + 1] > 1060 && tint(i * 4) === body.P.tones.legs) || lost(i)
  m.idx = m.idx.filter((_, i, list) => { const f = i - (i % 3); return !(hidden(list[f]) && hidden(list[f + 1]) && hidden(list[f + 2])) })
  yield
  // A sleeve is a tube, open at the top of the shoulder: arms up, one would see in.
  for (let i = 0; i < m.count; i++) if (abs(abs(m.p[i * 3]) - body.B.armX + 13) < 12 && abs(m.p[i * 3 + 2] + 4) < 16 && m.p[i * 3 + 1] > 1390 && m.p[i * 3 + 1] < 1404 && trunk(i) < 0.5) { m.p[i * 3] = Math.sign(m.p[i * 3]) * (body.B.armX - 13); m.p[i * 3 + 2] = -4 }
  // Bare arms or close sleeves: the coat draws in under the arm, and over the shoulder
  // both follow the same bones, so that one runs into the other in every gesture.
  const bare = body.P.spec.wear.sleeve === 'aucune'
  if (bare || body.P.spec.wear.sleeve === 'serrée') for (let i = 0; i < m.count; i++) {
    const y = m.p[i * 3 + 1], s = Math.sign(m.p[i * 3]), x = abs(m.p[i * 3]), X = body.B.armX
    if (y < 1150 || y > 1460 || x < side - 16) continue
    // Plates are stiff: they stay with the chest.
    if (extras.includes('armure') && trunk(i) > 0.52 && tint(i * 4) !== body.P.tones.main) continue
    const coat = trunk(i) > 0.52, high = step(1280, 1350, y), top = step(1325, 1388, y), w = step(X - 62, X - 4, x)
    if (coat && x > side) m.p[i * 3] = s * min(X + 4, side + mix(mix(1, 0.4, step(1150, 1230, y)), 0.9, high) * (x - side))
    // The root of the arm stays inside the coat.
    if (!coat) {
      if (bare && x < X - 8) m.p[i * 3] = s * (X - 8 - (X - 8 - x) * mix(1, 0.45, step(1230, 1310, y)))
      if (y > 1330) m.p[i * 3 + 1] -= 14 * step(X - 6, X - 34, x)
      if (bare) m.p[i * 3 + 2] = -4 + (m.p[i * 3 + 2] + 4) * mix(1, 0.8, step(X + 8, X - 26, x) * step(1230, 1310, y))
    } else if (!top) continue
    const k = i * 4, arm = coat ? 0.78 * w * top : mix(1, 0.92 * w, top)
    ;[BONE.chest, BONE[s > 0 ? 'armL' : 'armR'], 0, 0].forEach((v, c) => (m.skin[k + c] = v))
    ;[1 - arm, arm, 0, 0].forEach((v, c) => (m.weight[k + c] = v))
  }
  yield
  fists(m, joints)
  tucked(m, body.B, body.P.spec.wear.sleeve === 'serrée')
  yield
}
// Laced plates want three columns of points a lace: any other number draws spots.
const grain = (P, fine) => (P.spec.wear.extras.includes('armure') ? 0.8125 : fine)
function* close(body, gear) {
  const { P, at } = body, skin = new Mould(NEAR.fine), H = yield* faced(skin, P, P.spec.mood, NEAR.face)
  yield
  const normals = faceNormals(H, skin.normals())
  yield
  const dress = new Mould(grain(P, NEAR.fine), true)
  yield* dressed(body, dress)
  const hair = new Mould(NEAR.fine, true)
  P.comb(hair, H)
  yield
  for (const job of hair.todo) { job(); yield }
  hair.todo = null
  seat(hair, 0, at, true)
  seat(skin, 0, at, false)
  yield* freed(dress, { px: 4 })
  dress.join(hair)
  yield
  const n = yield* dress.normalsBy(0.01)
  yield
  skin.join(dress)
  const all = new Float32Array(skin.count * 3)
  all.set(normals)
  all.set(n, normals.length)
  yield
  body.levels[0] ??= yield* pack(body, skin, all, gear, 0)
}
// Both distances come from one cut: finer first, then freed of what nobody sees.
function* distant(body, gear) {
  const { P, at } = body, dress = new Mould(grain(P, AWAY.fine), true), hair = new Mould(AWAY.hair, true), bald = new Mould(AWAY.hair), H = yield* faced(bald, P, P.spec.mood, AWAY.face)
  dress.single = true
  yield
  yield* dressed(body, dress)
  P.comb(hair, H)
  yield
  for (const job of hair.todo) { job(); yield }
  hair.todo = null
  yield* freed(dress)
  // Laced plates keep their laces: larger boxes would leave gold spots.
  const laced = P.spec.wear.extras.includes('armure'), edges = new Set([P.tones.band, P.tones.under]), edge = (i) => dress.p[i * 3 + 2] > 40 && dress.p[i * 3 + 1] > 1060 && edges.has((dress.c[i * 4] << 16) | (dress.c[i * 4 + 1] << 8) | dress.c[i * 4 + 2])
  // And a collar its straight edges.
  const m = yield* fewer(dress, AWAY.cell, laced ? (i) => (dress.c[i * 4 + 3] === CLOTH ? 0.75 : dress.c[i * 4 + 3] === LEATHER && dress.p[i * 3 + 1] > 1030 ? 1.4 : 1) : (i) => (edge(i) ? 1.6 : 1))
  seat(hair, 0, at, true)
  seat(bald, 0, at, false)
  m.join(hair).join(yield* fewer(bald, () => AWAY.head))
  yield
  body.levels[1] ??= yield* pack(body, m, yield* m.normalsBy(), gear, 1)
  yield
  const eyes = P.face.eye.y * at.hs + at.chin, thin = yield* fewer(m, STREET, (i) => (abs(m.p[i * 3 + 1] - eyes) < 17 && abs(m.p[i * 3]) < 52 && m.p[i * 3 + 2] > 30 ? 2 : 1))
  // Coarse lids would close over the eyes.
  for (let i = 0; i < thin.count; i++) if (thin.c[i * 4 + 3] === EYE) thin.p[i * 3 + 2] += 2
  // Coarse cells pull a coat away from its belt, and the arm out of the coat: the first
  // goes down behind the belt, the second further in.
  const { skin } = P.look
  for (let i = 0; i < thin.count; i++) {
    const x = abs(thin.p[i * 3]), y = thin.p[i * 3 + 1], c = (thin.c[i * 4] << 16) | (thin.c[i * 4 + 1] << 8) | thin.c[i * 4 + 2]
    if (y > 1044 && y < 1112 && x < 140 && thin.skin[i * 4] < 2 && (c === P.tones.main || (laced && thin.c[i * 4 + 3] === LEATHER))) thin.p[i * 3 + 1] -= 28 * (1 - step(1085, 1112, y))
    else if (P.spec.wear.sleeve === 'aucune' && c === skin && y > 1320 && y < 1420 && x > 62 && x < body.B.armX - 4) thin.p[i * 3 + 1] -= 16
  }
  body.levels[2] ??= yield* pack(body, thin, yield* thin.normalsBy(), gear, 2)
}
// Drawn by hand, a handful of faces a limb: also the shape of the shadow.
function* hills(body, gear, far) {
  body.levels[3] ??= yield* pack(body, null, null, gear, 3, far)
}

// A tint keeps the proportions of a colour. Find which cloth a point was cut from:
// the cloth itself or its lining, a little darker, never a paler piece.
function hue(r, g, b, base) {
  const R = (base >> 16) & 255, G = (base >> 8) & 255, B = base & 255, k = (r * R + g * G + b * B) / (R * R + G * G + B * B)
  return k < 0.66 || k > 1.12 ? 1 : hypot(r - k * R, g - k * G, b - k * B) / max(12, hypot(r, g, b))
}
// The gear of the war is drawn around the joints of its first bodies. Where it
// goes on this one: at the same height from the ground, a little out if need be.
function fitting(body) {
  if (body.fit) return body.fit
  const { at, B, rest, P } = body, fit = rest.map((m) => m.clone()), put = (bone, x, y, z) => fit[bone].setPosition(x, y, z)
  put(BASE, -max(0, (B.ring(1051)[0] + 24) * mm - 0.15), 0.881, 0)
  put(BUSTE, 0, 0.918, 0)
  // The rim of the hat passes above the brows, its cone above the hair.
  put(TETE, 0, (at.chin + 146 * at.hs) * mm - 0.052, -(at.zOff - 4) * mm)
  body.strap = (at.chin - 12) * mm - fit[TETE].elements[13]
  // A band round a sleeve: as wide as the sleeve.
  const arm = { courte: 1.14, mi: 1.14, longue: 0.98, serrée: 0.95, aucune: 0.9 }[P.spec.wear.sleeve] * (0.4 + 0.6 * P.build.arm), hard = P.spec.wear.extras.includes('armure')
  fit[9].multiply(new Matrix4().makeScale(hard ? 1.02 : arm, 1, hard ? 1.02 : arm))
  if (hard) put(9, B.armX * mm, (SHOULDER - 46) * mm, 0)
  // What hangs on the back clears the thickest of the coats.
  const { extras } = P.spec.wear, coat = extras.includes('cuirasse') ? 28 : extras.includes('armure') ? 30 : 15
  body.back = max(0, max(...[1150, 1210, 1270, 1330, 1380].map((y) => -B.ring(y)[2])) + coat - 104) * mm
  // Seen from the hills, the head is a ball: its middle, not its joint.
  body.ball = rest[TETE].clone().makeScale(1.12, 1.1, 1.1).setPosition(0, (at.chin + 122 * at.hs) * mm, -(at.zOff - 4) * mm)
  return (body.fit = fit)
}

// One mesh in the layout of the war: bones, weights, the piece of gear a point
// belongs to, the dye it takes; and what the paint of the cast asks for.
function* pack(body, m, normals, gear, q, far) {
  const { rest, v, at } = body, fit = fitting(body), b = new Batch(), spans = []
  const part = (bone, draw, bit = 0, slot = null) => {
    const first = b.p.length
    b.flutter = null
    draw(b)
    if (b.p.length > first) spans.push({ first, end: b.p.length, bone, bit, slot, flutter: b.flutter })
  }
  far?.(part, v)
  gear(part, v, q)
  yield
  const n0 = m?.count ?? 0, n = n0 + b.p.length / 3, P = new Float32Array(n * 3), N = new Float32Array(n * 3), uv = new Float32Array(n * 2).fill(-999)
  const pigment = new Uint8Array(n * 4), os = new Uint8Array(n * 4), poids = new Uint8Array(n * 4), parure = new Uint8Array(n * 4), along = new Int8Array(n * 4), more = new Int8Array(n * 4)
  const cloth = (a, b) => (min(a, b) > 0.045 ? 0 : a < b ? 1 : 2), dye = (r, g, b, kind) => (kind === SKIN ? 3 : kind === HAIR ? 4 : kind === CLOTH ? cloth(hue(r, g, b, v.top), hue(r, g, b, v.pants)) : 0)
  // The recruit: from millimetres facing us to metres facing -z.
  const share = new Float32Array(17), py = at.y, pz = at.z
  for (let i = 0; i < n0; i++) {
    const a = i * 3, k = i * 4
    share.fill(0)
    for (let c = 0; c < 4; c++) share[TO[m.skin[k + c]]] += m.weight[k + c]
    // The three bones that hold it best, without a list for each of a million points.
    let one = -1, two = -1, three = -1
    for (let o = 0; o < 15; o++) {
      const w = share[o]
      if (w <= 0.004) continue
      if (one < 0 || w > share[one]) { three = two; two = one; one = o } else if (two < 0 || w > share[two]) { three = two; two = o } else if (three < 0 || w > share[three]) three = o
    }
    const sum = share[one] + (two < 0 ? 0 : share[two]) + (three < 0 ? 0 : share[three])
    os[k] = one
    if (two >= 0) { os[k + 1] = two; poids[k + 1] = round((255 * share[two]) / sum) }
    if (three >= 0) { os[k + 2] = three; poids[k + 2] = round((255 * share[three]) / sum) }
    poids[k] = 255 - poids[k + 1] - poids[k + 2]
    const h = share[TETE], sx = mix(1, 1 / NARROW[0], h), sz = mix(1, 1 / NARROW[1], h)
    P[a] = -m.p[a] * sx * mm; P[a + 1] = m.p[a + 1] * mm; P[a + 2] = -(pz + (m.p[a + 2] - pz) * sz) * mm
    const nx = -normals[a] / sx, ny = normals[a + 1], nz = -normals[a + 2] / sz, l = hypot(nx, ny, nz)
    N[a] = l ? nx / l : 0; N[a + 1] = l ? ny / l : 1; N[a + 2] = l ? nz / l : 0
    uv[i * 2] = m.uv[i * 2]; uv[i * 2 + 1] = m.uv[i * 2 + 1]
    const kind = m.c[k + 3]
    for (let c = 0; c < 4; c++) pigment[k + c] = m.c[k + c]
    os[k + 3] = dye(m.c[k], m.c[k + 1], m.c[k + 2], kind)
    if (kind === HAIR) poids[k + 3] = round(97 * clamp(m.more[k]))
    along[k] = -m.t[a] * 127; along[k + 1] = m.t[a + 1] * 127; along[k + 2] = -m.t[a + 2] * 127
    for (let c = 0; c < 4; c++) more[k + c] = round(clamp(m.more[k + c], -1, 1) * 127)
    if (i % 4000 === 3999) yield
  }
  yield
  const p = new Vector3(), d = new Vector3()
  for (const s of spans) {
    const place = s.bit ? fit[s.bone] : s.bone === TETE ? body.ball : s.bone === BUSTE ? fit[BUSTE] : rest[s.bone]
    // Ends of the scarf, flag, quiver.
    const back = s.bone === BUSTE && ((s.bit === 11 && s.flutter) || s.bit === 13 || s.bit === 23) ? body.back : 0
    for (let i = s.first; i < s.end; i += 3) {
      const j = n0 + i / 3, k = j * 4, x = b.p[i], y = b.p[i + 1], z = b.p[i + 2], kind = KIND[b.c[k - n0 * 4 + 3]] ?? CLOTH
      // The cords of the hat go under this chin.
      p.set(x, s.bit && s.bone === TETE && y < 0.05 ? mix(body.strap, 0.05, (y + 0.122) / 0.172) : y, z + back * (s.bit === 11 ? step(0.53, 0.44, y) : 1)).applyMatrix4(place).toArray(P, j * 3)
      d.set(b.n[i], b.n[i + 1], b.n[i + 2]).transformDirection(place).toArray(N, j * 3)
      pigment.set([b.c[k - n0 * 4], b.c[k - n0 * 4 + 1], b.c[k - n0 * 4 + 2], kind], k)
      os[k] = s.bone
      poids[k] = 255
      os[k + 3] = s.slot ?? (s.bit ? 0 : dye(pigment[k], pigment[k + 1], pigment[k + 2], kind))
      parure[k] = s.bit
      if (s.flutter) poids[k + 3] = round(255 * clamp(s.flutter(x, y, z)))
      along[k + 1] = more[k + 1] = 127
    }
  }
  // The string of a bow: its ends stay on the wood, its middle follows the hand.
  for (const { first, end, os: bone } of b.greffes ?? []) for (let i = first; i < end; i += 3) if (abs(b.p[i + 1]) < 0.06) os[(n0 + i / 3) * 4] = bone
  yield
  // Body first, then the gear, the common pieces before the rare ones.
  const index = m ? [...m.idx] : [], groups = new Map(), rank = (bit) => { const i = COMMON.indexOf(bit); return bit ? (i < 0 ? 90 + bit : i) : -1 }
  for (let i = 0; i < b.idx.length; i += 3) {
    const bit = parure[(n0 + b.idx[i]) * 4]
    if (!groups.has(bit)) groups.set(bit, [])
    groups.get(bit).push(n0 + b.idx[i], n0 + b.idx[i + 1], n0 + b.idx[i + 2])
  }
  const ends = []
  if (m) ends[0] = index.length
  for (const bit of [...groups.keys()].sort((x, y) => rank(x) - rank(y))) {
    for (const i of groups.get(bit)) index.push(i)
    ends[bit] = index.length
  }
  yield
  // The paint lights a cloth by the side one sees: where layers met while thinning, a
  // triangle may turn its back to its own normals, and show as a pale spot.
  for (let i = 0; i < (ends[0] ?? 0); i += 3) {
    const a = index[i] * 3, c = index[i + 1] * 3, e = index[i + 2] * 3, kind = pigment[(a / 3) * 4 + 3]
    if (kind !== CLOTH && kind !== LEATHER) continue
    const ux = P[c] - P[a], uy = P[c + 1] - P[a + 1], uz = P[c + 2] - P[a + 2], wx = P[e] - P[a], wy = P[e + 1] - P[a + 1], wz = P[e + 2] - P[a + 2]
    const turned = (uy * wz - uz * wy) * (N[a] + N[c] + N[e]) + (uz * wx - ux * wz) * (N[a + 1] + N[c + 1] + N[e + 1]) + (ux * wy - uy * wx) * (N[a + 2] + N[c + 2] + N[e + 2])
    if (turned < 0) { index[i + 1] = e / 3; index[i + 2] = c / 3 }
  }
  yield
  // Points that no triangle uses any more are not kept.
  const to = new Int32Array(n).fill(-1), keep = []
  for (let i = 0; i < index.length; i++) { const o = index[i]; if (to[o] < 0) { to[o] = keep.length; keep.push(o) } index[i] = to[o] }
  yield
  const g = new BufferGeometry(), put = (name, list, count, unit = false) => {
    const kept = new list.constructor(keep.length * count)
    for (let i = 0; i < keep.length; i++) for (let c = 0; c < count; c++) kept[i * count + c] = list[keep[i] * count + c]
    g.setAttribute(name, new BufferAttribute(kept, count, unit))
  }
  put('position', P, 3), put('normal', N, 3), put('uv', uv, 2), put('pigment', pigment, 4), put('os', os, 4), put('poids', poids, 4, true), put('parure', parure, 4), put('along', along, 4, true), put('more', more, 4, true)
  g.setIndex(new BufferAttribute(keep.length > 65535 ? new Uint32Array(index) : new Uint16Array(index), 1))
  g.boundingSphere = new Sphere(new Vector3(0, 1, 0), 2.6)
  // Where to stop drawing when nobody of the group carries anything rarer.
  g.userData.ends = ends
  return g
}
// Last index to draw for people who, together, carry the pieces of `gear`.
export function reach(geometry, gear) {
  const ends = geometry.userData.ends
  if (!ends) return Infinity
  let last = ends[0] ?? 0
  for (let bit = 1; bit < ends.length; bit++) if (ends[bit] > last && (gear >>> bit) & 1) last = ends[bit]
  return last
}

// Faces and eyes are painted once and kept: every battle sees the same people.
const paintings = new Map()
export function painting(k) {
  if (paintings.has(k)) return paintings.get(k)
  const P = person(k), made = typeof document === 'undefined' ? {} : { face: paintFace(P.face, P.look, handheld() ? 0.25 : 0.5), iris: paintIris(P.iris) }
  paintings.set(k, made)
  return made
}
const only = (text, mark) => { if (text.split(mark).length !== 2) throw new Error('recrues: ' + mark); return text }
// The paint of the cast, for bodies bent by the war.
//   vertexShader   of nuancier.js: gives p, N, clr, localP, localN, strand, coord,
//                  extra, sort and eclat, none of them flat
//   veil           GLSL of a `void voile()` that may discard, and its uniforms
export function ink(mat, k, { vertexShader, veil, uniforms, defines }) {
  const P = person(k), m = matter(mat, { ...painting(k), lidTop: P.face.eye.up, irisSize: P.irisSize })
  if (!m.isShaderMaterial) throw new Error('La peinture des personnages a changé de forme : recrues.js est à revoir.')
  // Without one of these the paint still holds, but somebody should know.
  const soft = (text, from, to) => { if (!text.includes(from)) console.warn('recrues: la peinture ne contient plus « ' + from + ' »'); return text.replace(from, () => to) }
  let paint = only(m.fragmentShader, 'void main(){').replace('void main(){', () => `
varying float eclat;
uniform vec3 peau;
// Wood and straw keep their fibres: long marks, seen from close by only.
vec3 grain(vec3 c){
 if(floor(sort+.5)!=${WOOD}.)return c;
 vec3 q=abs(localN.y)>.8?localP.zxy:localP;
 float a=texture2D(weave,vec2((q.x+q.z)*2.6,q.y*.55)).r,b=texture2D(weave,vec2((q.x-q.z)*.7+.3,q.y*.21)).r;
 return c*(1.+(1.-smoothstep(4.,17.,distance(eye,p)))*(.34*(a-.5)+.22*(b-.5)));
}
${veil}
void peindre(){`)
  paint = soft(paint, 'vec3 base=clr;', 'vec3 base=grain(clr);')
  // The painting was made for one complexion; the dye of the hands is its own.
  paint = soft(paint, 'vec4 k=texture2D(facePaint,', 'vec4 k=vec4(clr/peau,1.)*texture2D(facePaint,')
  // Iron shines white, brass shines yellow.
  paint = soft(paint, 'c+=vec3(1.,.86,.55)*(pow(h,60.)', 'c+=(.12+.88*base/max(.2,max(base.r,max(base.g,base.b))))*(pow(h,60.)')
  m.fragmentShader = paint + `
void main(){
 voile();
 if(floor(sort+.5)==${FLAME}.){gl_FragColor=vec4(8.,3.16,.565,1.);return;}
 peindre();
 if(eclat>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(3.4,2.7,1.7),eclat);
}`
  m.vertexShader = vertexShader
  m.defines = { ...m.defines, ...defines }
  const skin = P.look.skin
  Object.assign(m.uniforms, uniforms, { peau: { value: new Vector3((skin >> 16) / 255, ((skin >> 8) & 255) / 255, (skin & 255) / 255) } })
  return m
}
