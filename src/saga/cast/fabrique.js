import { cutFor, fittings, apronFor } from './coupes.js'
import { mix, clamp, step, sin, cos, abs, max, atan2, PI, TAU, array, add, dice, blend, bell } from './moule.js'
import { SKIN, LEATHER, CLOTH } from './matiere.js'
import { build, foot, hands, cord, drape, ribbon } from './corps.js'
import { print } from './tissu.js'
import { face, ears } from './tete.js'
import { comb } from './cheveux.js'
import { coiffe, hats, lunettes, tuft } from './coiffures.js'
import { embodied } from './jeu.js'
import * as V from './vestiaire.js'

// The workshop: a person from a few words, dressed with the same care as the
// heroes. `make(spec)` gives the build() of ../monde/bodies.js.
//
//   make({ id: 'saunier', sex: 'h', age: 52, bulk: 'rond', trade: 'marchand' })
//
//   id       always the same person for the same id (needed)
//   sex      'f' or 'h'                     age    from 5 to 90
//   bulk     mince, normal, sportif, costaud, rond, frêle
//   trade    a key of TRADES: clothes, tools and hat that go together
//   tones    a key of TONES, or { main, band, under, sash, legs }
//   hair     { cut, fringe, color, beard, recede, tie, pin }, see coiffures.js
//   skin, eyes, tall, hat, extras, wear, scar, freckles, glasses, face
//            everything else that should not be left to chance
export const TONES = {
  pétrole: { main: 0x2c6478, band: 0x1b2a44, under: 0xf4e8d0, sash: 0xdba03e, legs: 0x26324e },
  grenat: { main: 0x93393b, band: 0x35192a, under: 0xf6e8d2, sash: 0x2f4263, legs: 0x352a3c },
  mousse: { main: 0x647a4a, band: 0x2b3a2b, under: 0xf3ebd2, sash: 0xbd6a3c, legs: 0x3e3b30 },
  ocre: { main: 0xcf9040, band: 0x5a3421, under: 0xf9eed8, sash: 0x3c5964, legs: 0x4b3a30 },
  iris: { main: 0x6f5a8e, band: 0x2f2747, under: 0xf4e8ea, sash: 0xdcaa4e, legs: 0x302d48 },
  rose: { main: 0xc26c7e, band: 0x5c2542, under: 0xfbf0e0, sash: 0x5f8070, legs: 0x4c3448 },
  indigo: { main: 0x36486a, band: 0x9ebcb8, under: 0xf1ebdc, sash: 0x9a4437, legs: 0x242b40 },
  lin: { main: 0xdccfb4, band: 0x6f5541, under: 0xfffaf0, sash: 0x4d707c, legs: 0x6b5c4c },
  lagune: { main: 0x4f938c, band: 0x1f444a, under: 0xf9f0dd, sash: 0xd46e4c, legs: 0x2f4147 },
  châtaigne: { main: 0x80563a, band: 0x35231b, under: 0xf0e1c3, sash: 0x71905c, legs: 0x362d2a },
  ardoise: { main: 0x596775, band: 0x242c38, under: 0xeef0ea, sash: 0xc08a4a, legs: 0x2d333d },
  nuit: { main: 0x2b2e42, band: 0x6b7f9a, under: 0xe8e3d6, sash: 0x8a5a3a, legs: 0x20222f },
}
const HIDE = 0x9a6238, DARK = 0x5a3a28, BRASS = 0xdcae52, STRAW = 0xe0c27c

// top: veste, robe, gilet, ajusté · sleeve: courte, mi, longue, large, serrée,
// aucune · legs: ample, bouffant, droit, court, hakama, nu · feet: tabi,
// sandales, bottes · extras: see `pieces`.
export const TRADES = {
  passant: { top: 'veste', sleeve: 'mi', legs: 'droit', feet: 'tabi' },
  marchand: { top: 'veste', sleeve: 'mi', legs: 'ample', feet: 'tabi', extras: ['tablier', 'bourse'], tones: ['indigo', 'châtaigne', 'ocre', 'pétrole', 'grenat'] },
  cuisinier: { top: 'veste', sleeve: 'courte', legs: 'court', feet: 'sandales', extras: ['bavette'], hat: 'bandeau', tones: ['lin', 'indigo', 'pétrole'] },
  forgeron: { top: 'gilet', sleeve: 'aucune', legs: 'bouffant', feet: 'bottes', extras: ['cuir', 'poignets'], hat: 'bandeau', tones: ['châtaigne', 'nuit', 'ardoise'] },
  charpentier: { top: 'gilet', sleeve: 'courte', legs: 'bouffant', feet: 'tabi', extras: ['serviette', 'outils'], tones: ['lin', 'indigo', 'mousse'] },
  soigneur: { top: 'veste', sleeve: 'longue', legs: 'droit', feet: 'tabi', extras: ['manteau', 'sacoche'], tones: ['lagune', 'lin'] },
  lettré: { top: 'veste', sleeve: 'large', legs: 'hakama', feet: 'tabi', extras: ['pinceaux'], tones: ['iris', 'ardoise', 'nuit', 'pétrole'] },
  pêcheur: { top: 'veste', sleeve: 'courte', legs: 'court', feet: 'sandales', extras: ['bourse'], hat: 'paille', tones: ['pétrole', 'lagune', 'indigo'] },
  porteur: { top: 'gilet', sleeve: 'courte', legs: 'bouffant', feet: 'sandales', extras: ['hotte', 'serviette'], tones: ['mousse', 'châtaigne', 'ardoise'] },
  fleuriste: { top: 'veste', sleeve: 'mi', legs: 'ample', feet: 'sandales', extras: ['bavette'], hat: 'fichu', tones: ['rose', 'mousse', 'lagune'] },
  hôte: { top: 'robe', sleeve: 'mi', legs: 'nu', feet: 'tabi', extras: ['tablier', 'noeud'], tones: ['pétrole', 'grenat', 'iris', 'rose'] },
  élégante: { top: 'robe', sleeve: 'large', legs: 'nu', feet: 'tabi', extras: ['noeud'], tones: ['rose', 'iris', 'grenat', 'lagune'] },
  voyageur: { top: 'veste', sleeve: 'serrée', legs: 'droit', feet: 'bottes', extras: ['cape', 'sacoche'], tones: ['mousse', 'châtaigne', 'ardoise', 'grenat'] },
  ancien: { top: 'robe', sleeve: 'large', legs: 'nu', feet: 'tabi', extras: ['manteau'], tones: ['ardoise', 'iris', 'châtaigne', 'nuit'] },
  paysan: { top: 'veste', sleeve: 'mi', legs: 'court', feet: 'sandales', extras: ['serviette'], hat: 'paille', tones: ['mousse', 'indigo', 'lin', 'châtaigne'] },
  herboriste: { top: 'veste', sleeve: 'longue', legs: 'ample', feet: 'bottes', extras: ['châle', 'sacoche'], tones: ['mousse', 'iris', 'lagune'] },
  tisserand: { top: 'veste', sleeve: 'courte', legs: 'ample', feet: 'tabi', extras: ['tablier', 'serviette'], tones: ['rose', 'ocre', 'indigo'] },
  musicien: { top: 'robe', sleeve: 'large', legs: 'nu', feet: 'tabi', extras: ['écharpe'], tones: ['iris', 'grenat', 'ocre'] },
  batelier: { top: 'gilet', sleeve: 'aucune', legs: 'court', feet: 'sandales', extras: ['écharpe', 'bourse'], hat: 'bandeau', tones: ['pétrole', 'indigo', 'lagune'] },
  moine: { top: 'robe', sleeve: 'large', legs: 'nu', feet: 'sandales', extras: ['étole', 'perles'], tones: ['ocre', 'châtaigne', 'lin'] },
  garde: { top: 'veste', sleeve: 'serrée', legs: 'droit', feet: 'bottes', extras: ['cuirasse', 'poignets', 'bourse'], tones: ['indigo', 'ardoise', 'grenat'] },
  soldat: { top: 'veste', sleeve: 'serrée', legs: 'bouffant', feet: 'tabi', extras: ['armure', 'poignets'], hat: 'bandeau', tones: ['nuit', 'grenat', 'mousse'] },
  ninja: { top: 'ajusté', sleeve: 'serrée', legs: 'droit', feet: 'tabi', extras: ['gilet', 'harnais', 'poignets', 'bourse'], tones: ['nuit', 'ardoise', 'mousse', 'pétrole'] },
  candidat: { top: 'veste', sleeve: 'courte', legs: 'droit', feet: 'tabi', extras: ['harnais', 'poignets', 'bourse'], tones: Object.keys(TONES) },
  maître: { top: 'veste', sleeve: 'large', legs: 'hakama', feet: 'tabi', extras: ['poignets'], tones: ['lin', 'nuit', 'ardoise'] },
  enfant: { top: 'veste', sleeve: 'courte', legs: 'court', feet: 'sandales', tones: Object.keys(TONES) },
}

const BULKS = {
  mince: { shoulder: 143, hip: 82, neck: 37, waist: 0.93, hips: 0.93, chest: 0.92, arm: 0.9, leg: 0.91 },
  normal: {},
  sportif: { shoulder: 156, neck: 41, waist: 0.98, chest: 1.04, arm: 1.08, leg: 1.06 },
  costaud: { shoulder: 170, hip: 92, neck: 48, waist: 1.17, hips: 1.05, chest: 1.17, arm: 1.27, leg: 1.18, back: 0.4 },
  rond: { shoulder: 154, hip: 94, neck: 45, waist: 1.27, hips: 1.14, chest: 1.1, arm: 1.16, leg: 1.14, belly: 0.75 },
  frêle: { shoulder: 138, hip: 82, neck: 35, waist: 0.97, hips: 0.93, chest: 0.89, arm: 0.84, leg: 0.85, back: 0.7 },
}
const SKINS = [0xf8d6bd, 0xf4c8a6, 0xecb890, 0xdba27a, 0xc48660, 0x9c6446]
const HAIRS = { noir: 0x262633, encre: 0x2b3550, brun: 0x4a2f28, châtain: 0x74492f, roux: 0xa24f2c, miel: 0xb98545, prune: 0x573050, vert: 0x3d5a4a, cendre: 0x8d8375, gris: 0xa6a4a6, blanc: 0xe6e2da }
const EYES = {
  brun: [0x2a130c, 0x6e3f22, 0xc98a4a, 0xffe0a0], ambre: [0x3a1a08, 0xa8641c, 0xf0b850, 0xfff0b0], vert: [0x0f2c1c, 0x3d7f4c, 0x9fd27c, 0xf0ffc0], bleu: [0x0f2140, 0x356ea8, 0x8fc8ea, 0xe8fbff],
  gris: [0x1c232e, 0x5f7182, 0xb3c3cc, 0xf6ffff], violet: [0x24103c, 0x6f4a9c, 0xc09ae0, 0xffe6ff], sarcelle: [0x0c2f38, 0x23808a, 0x84d6c4, 0xeaffea],
}
const pick = (list, k) => list[Math.floor(clamp(k, 0, 0.9999) * list.length)]
const hash = (text) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

// Related proportions first, individual variation second. Keep these rolls
// independent of the wardrobe and haircut so changing a costume never
// changes the face. The columns are width, length, jaw, chin, cheek relief,
// eye spacing, span, aperture, angle, brow arch, nose relief and mouth width.
const PROFILES = [
  [ 0.052, -0.035,  0.04, -0.06,  1.8,  1.9,  1.6, 1.10, -2.0,  1.8, -1.6,  1.8], // round
  [-0.032,  0.041, -0.07, -0.06, -0.6, -1.3, -1.4, 0.90,  2.4,  2.3,  2.5, -0.6], // long oval
  [ 0.033,  0.004,  0.12,  0.15, -0.4,  0.5, -1.1, 0.87, -1.6, -2.2,  1.8,  2.1], // square
  [ 0.022, -0.014, -0.09, -0.12,  0.9,  1.5,  1.3, 1.06,  2.1,  0.8, -1.1, -1.5], // heart
  [-0.022,  0.017,  0.09,  0.12,  0.6, -1.2, -2.0, 1.04, -2.8, -1.4,  0.9,  0.7],
  [ 0.038,  0.031, -0.07, -0.05,  1.3,  1.1,  2.4, 0.84,  2.7, -1.9,  1.2,  1.2],
  [-0.015, -0.029,  0.02,  0.06, -0.8, -1.0, -0.9, 1.12,  0.4,  0.9, -1.4, -1.7],
]
function individuality(f, seed, child) {
  const d = dice(117 + seed % 32749)
  const [width, length, jaw, chin, cheek, separation, span, aperture, tilt, arch, nose, lips] = pick(PROFILES, d())
  const k = 1 - 0.36 * child
  f.width += width * k
  f.length += length * k
  f.jaw = clamp(f.jaw + jaw * k, 0.85, 1.31)
  f.chin += chin * k
  f.cheek += cheek
  f.eye.x += separation
  f.eye.y += d(-1.6, 1.6)
  f.eye.w += span
  f.eye.up *= aperture
  f.eye.low *= aperture
  f.eye.tilt += tilt
  f.eye.arc = clamp(f.eye.arc + aperture - 1, 0.52, 1.08)
  f.brow.arch = Math.max(1.6, f.brow.arch + arch)
  f.brow.tilt += tilt * 0.78
  f.brow.thick *= d(0.82, 1.25)
  f.brow.y = Math.max(f.eye.y + f.eye.up + 5.5, f.brow.y + d(-2.2, 2.2))
  f.nose.out += nose * k
  f.nose.wide += d(-0.15, 0.16)
  f.nose.bridge += nose * 0.092
  f.mouth.w += lips
  f.mouth.curl += d(-2.4, 1.8)
  f.mouth.lower *= d(0.83, 1.28)
  return f
}

function features(sex, age, bulk, d) {
  const child = step(17, 7, age), old = step(48, 78, age), man = sex === 'h' ? step(12, 21, age) : 0, wide = bulk === 'rond' ? 1 : bulk === 'costaud' ? 0.6 : bulk === 'frêle' ? -0.5 : 0
  const v = (k) => d(-k, k)
  return {
    width: 1 + 0.02 * child + 0.024 * wide + v(0.026), jaw: mix(1, 1.13, man) + 0.05 * wide - 0.03 * (1 - man) * (1 - child) + 0.05 * child + v(0.064), chin: mix(1, 1.1, man) - 0.06 * child + v(0.092),
    length: mix(0.915, 0.965, man) - 0.055 * child + 0.023 * old + v(0.023), cheek: 2.4 + 1.6 * child + 1.3 * wide - 1.68 * old + v(0.93),
    eye: { x: 33.5 + v(0.7), y: 82 - 2.6 * child + v(1), w: mix(38, 35.5, man) + 1.2 * child - 1.2 * old + v(1), up: mix(14, 11.4, man) + 2.2 * child - 2.1 * old + v(0.9), low: mix(7.1, 6, man) + 1.6 * child - 0.6 * old + v(0.5), tilt: mix(4.4, 2.8, man) - 1.4 * child - 2.6 * old + v(2.85), peak: 0.9 + v(0.16), arc: 0.78 + v(0.2) },
    brow: { y: mix(108, 104.5, man) + 1.5 * child + v(2.3), in: 12 + v(1), arch: mix(6, 4.8, man) + v(2.55), tilt: mix(1.2, 0.9, man) - 2 * old + v(3.9), thick: mix(3.65, 6.1, man) + 0.6 * old + v(1.1), peak: 0.65 + v(0.095), arc: 1.62 + v(0.48) },
    nose: { y: 45.5 + v(1.6), out: mix(9.8, 13, man) - 1.8 * child + 1.4 * old + v(1), bridge: mix(1, 1.35, man) - 0.25 * child + v(0.15), wide: mix(0.92, 1.12, man) + 0.1 * old + 0.06 * wide + v(0.06) },
    mouth: { y: 27.5 + v(0.8), w: mix(14.6, 17.6, man) + 0.8 * child + v(2.25), upper: mix(1.8, 1.15, man) - 0.4 * child - 0.5 * old + v(0.25), lower: mix(2.5, 1.7, man) - 0.4 * child - 0.5 * old + v(0.3), curl: 2.2 + 0.8 * child - 1.5 * old + v(2.1) },
  }
}

export function tailor(spec) {
  const { id, age = 30, sex = 'f', trade = 'passant' } = spec, seed = spec.seed ?? hash(id), d = dice((seed % 9973) + 11), roll = array(24, () => d()), job = { ...TRADES[trade], ...spec.wear }
  const child = step(17, 7, age), old = step(48, 78, age), man = sex === 'h' && age > 13, bulk = spec.bulk || (age > 72 ? 'frêle' : pick(['mince', 'normal', 'normal', 'sportif', man ? 'costaud' : 'normal', 'rond'], roll[0]))
  const tones = typeof spec.tones === 'object' ? { ...TONES.lin, ...spec.tones } : TONES[spec.tones || pick(job.tones || Object.keys(TONES), roll[1])]
  const skin = typeof spec.skin === 'number' && spec.skin > 9 ? spec.skin : SKINS[spec.skin ?? Math.floor(roll[2] ** 1.3 * 5)]
  const grey = age > 74 ? 'blanc' : age > 58 ? pick(['gris', 'cendre', 'blanc'], roll[3]) : null, wanted = spec.hair?.color ?? grey ?? pick(['noir', 'encre', 'brun', 'brun', 'châtain', 'roux', 'miel', 'prune', 'vert'], roll[4]), tone = HAIRS[wanted] ?? wanted
  const cuts = age < 13 ? (sex === 'h' ? ['court', 'epis', 'ras', 'boucles'] : ['couettes', 'macarons', 'nattes', 'carre', 'queue']) : man ? (age > 60 ? ['court', 'couronne', 'haut', 'queue', 'chauve', 'chignon'] : ['court', 'inegal', 'epis', 'queue', 'haut', 'ras', 'boucles', 'long']) : age > 60 ? ['chignon', 'bas', 'carre', 'bas'] : ['long', 'inegal', 'carre', 'queue', 'chignon', 'natte', 'bas', 'boucles', 'nattes']
  const hat = spec.hat === undefined ? job.hat : spec.hat, flat = hat && hat !== 'bandeau'
  // No bun fits under a hat, no curls under a band.
  const cut = spec.hair?.cut || pick(flat ? cuts.filter((k) => !['haut', 'chignon', 'macarons', 'boucles', 'epis'].includes(k)) : hat ? cuts.filter((k) => k !== 'boucles') : cuts, roll[5]), back = ['haut', 'ras', 'couronne', 'chauve'].includes(cut)
  const hair = {
    seed: 1 + (seed % 89), cut, fringe: back ? 'aucune' : pick(man ? (['court', 'epis'].includes(cut) ? ['epis', 'balayee', 'rideau'] : ['epis', 'balayee', 'aucune', 'rideau']) : ['rideau', 'balayee', 'droite', 'epis'], roll[6]), tie: tones.sash, recede: man ? 0.75 * old : 0.2 * old, pin: sex === 'f' && cut !== 'bas' ? BRASS : undefined,
    under: hat,
    beard: man && age > 24 && !spec.stubble ? pick([null, null, null, 'moustache', 'bouc', age > 55 ? 'longue' : 'barbe', age > 40 ? 'barbe' : null], roll[7]) : null, ...spec.hair,
  }
  const deep = blend(skin, 0x7a2f22, 0.32), warm = blend(skin, 0xe0604c, 0.38), ink = blend(tone, 0x1a1420, 0.62), f = individuality(features(sex, age, bulk, d), seed, child)
  const base = face({ ...f, ...spec.face, ...Object.fromEntries(['eye', 'brow', 'nose', 'mouth'].map((k) => [k, { ...f[k], ...spec.face?.[k] }])) })
  const look = {
    skin, blush: warm, shade: deep, shadow: blend(deep, man ? skin : tones.main, man ? 0.4 : 0.22), lash: blend(ink, 0x100c16, 0.6), fold: blend(deep, 0x4a1c20, 0.45), brow: age > 60 ? blend(tone, 0x6a6460, 0.35) : ink, lip: blend(skin, man || age < 14 ? 0xb85a4c : 0xc8405a, man ? 0.36 : age < 14 ? 0.4 : 0.56 - 0.2 * old), seam: blend(deep, 0x4a141c, 0.6),
    lashes: man ? 0.62 : age < 14 ? 0.95 : 1.12 - 0.35 * old, lower: man ? 0 : undefined, white: 0xffffff, rim: blend(skin, 0xc05a4c, 0.34), inner: 0xb8545c, throat: 0x4a1a24, teeth: 0xfbf4ee, tongue: 0xd4737a,
    age: age < 26 ? 0 : clamp((age - 26) / 52), ...spec.look,
  }
  if (cut === 'chauve' || cut === 'couronne') look.bald = true
  if (spec.freckles ?? (age < 40 && roll[8] > 0.76)) look.freckles = blend(skin, 0x8a4422, 0.5)
  if (look.mark === undefined && roll[22] > 0.84) look.mark = [(roll[17] < 0.5 ? -1 : 1) * mix(23, 47, roll[18]), mix(39, 67, roll[19])]
  if (spec.stubble ?? (man && age > 22 && !hair.beard && roll[9] > 0.55)) look.stubble = blend(skin, tone, spec.stubble ? 0.62 : 0.5)
  // The skin is dark under a full beard.
  if (['barbe', 'longue'].includes(hair.beard)) look.stubble = blend(skin, blend(tone, 0x05060c, 0.3), 0.85)
  if (spec.scar) look.scar = spec.scar === true ? [34, 60, 1.1, 34] : spec.scar
  const height = age < 17 ? mix(0.6, man || sex === 'h' ? 0.95 : 0.92, step(4, 18, age)) : (sex === 'h' ? 1.015 : 0.96) - 0.045 * old + mix(-0.028, 0.03, roll[10])
  const motif = spec.motif === undefined ? pick([null, null, 'dot', 'leaf', 'blossom', 'arc', 'stripe', 'check', 'cross'], roll[11]) : spec.motif
  const extras = [...(job.extras || []), ...(spec.extras || [])]
  // Under a cape the arms stay close to the body.
  const near = extras.includes('cape') ? 0.86 : 1, stout = ['rond', 'costaud'].includes(bulk)
  // The hands hang clear of a coat or of an apron.
  const clear = extras.includes('manteau') ? (man ? 0.035 : 0.05) : !stout && extras.some((k) => APRONS.includes(k)) ? 0.035 : 0
  return {
    id, spec, tones, motif: man && ['blossom', 'dot'].includes(motif) ? 'cross' : motif, scale: height * (spec.tall ?? 1), head: mix(1.045, 1.3, child) * (man ? 0.985 : 1), neckZ: 8 + 3 * old,
    build: build({ ...BULKS[bulk], ...(man ? { bust: 0, shoulder: (BULKS[bulk].shoulder || 150) + 9, hips: (BULKS[bulk].hips || 1) * 0.94, neck: (BULKS[bulk].neck || 40) + 3 } : age < 14 ? { bust: 0, shoulder: 136, hip: 80, neck: 35, waist: 1.05, hips: 0.93, chest: 0.94, arm: 0.93, leg: 0.94 } : { bust: bulk === 'mince' ? 0.6 : bulk === 'rond' ? 1.5 : 1 }), ...spec.build }),
    face: base, irisSize: spec.irisSize ?? clamp((man ? 10.9 : 12.2) + 1.5 * child - 0.6 * old + 0.29 * (base.eye.up - (man ? 11 : 14)) + mix(-0.85, 0.85, roll[20]), 8.3, 14.8), iris: EYES[spec.eyes] || spec.eyes || EYES[pick(Object.keys(EYES), roll[12])], look, hair: tuft(tone),
    caped: extras.includes('cape'),
    poise: { lead: 1, forward: 0.05 + 0.05 * old, width: man ? 0.115 : 0.1, ...spec.poise }, feet: man ? 0.115 : 0.098, lively: extras.includes('cape') ? 0.15 : mix(0.55, 0.95, roll[13]), gown: (spec.top ?? job.top) === 'robe',
    stance: spec.stance ?? { left: { at: [((man ? 0.226 : 0.205) + (stout ? 0.035 : 0) + (extras.includes('sacoche') ? 0.02 : 0) + clear) * near, -0.09, near < 1 ? 0.03 : -0.03 - 0.04 * roll[14]], pole: [near < 1 ? 0.22 : 0.45, 0, 0.9] }, right: { at: [((man ? 0.222 : 0.2) + (stout ? 0.035 : 0) + clear) * near, -0.09, near < 1 ? 0.03 : -0.03 - 0.03 * roll[15]], pole: [near < 1 ? 0.2 : 0.4, 0, 0.92] } },
    sheet() { return this.motif ? print(this.motif, blend(tones.main, tones.under, this.motif === 
'stripe' || this.motif === 'check' ? 0.55 : 0.62)) : null },
    comb(m, H) {
      ears(m, this.face, H, this.look, { size: (man ? 1.06 : 0.98) * mix(0.94, 1.09, roll[21]) })
      const c = comb(m, H, this.hair)
      coiffe(m, c, this.face, { trade, open: man ? 1 : 0.35, over: extras.includes('cape') || extras.includes('châle') ? 66 : extras.includes('écharpe') ? 44 : extras.includes('serviette') || extras.includes('manteau') ? 34 : 0, ...hair })
      if (hat) hats[hat](m, c, { cut, fringe: hair.fringe, beard: hair.beard, color: hat === 'paille' ? STRAW : hat === 'bandeau' ? tones.sash : tones.band, band: tones.sash })
      if (spec.glasses ?? (age > 50 && roll[16] > 0.75)) lunettes(m, H, this.face, { color: blend(BRASS, 0x4a3420, mix(0.18, 0.89, roll[18])), r: mix(17.5, 23, roll[17]) })
    },
    wear(m, B) { return dress(m, B, { ...job, trade, extras, tones, skin, seed: seed % 97, motif: this.motif, sex, old, nail: blend(skin, 0xf08a80, 0.3) }) },
  }
}

const STRAIGHT = [[0, 0.4, 0.6], [0.03, 17, 24], [0.08, 27, 36], [0.16, 35, 44], [0.3, 38, 46], [0.55, 37, 42], [0.8, 38, 44], [1, 43, 50]]
// Round to the side s, past the middle of the back or of the front without a fold.
const around = (p, s) => { const a = atan2(s * p[0], p[2]); return a < -2 ? a + TAU : a }
function dress(m, B, o) {
  const { top, sleeve, legs, feet, extras, tones: { main, band, under, sash, legs: pants }, skin, seed, motif, sex, plain } = o, has = (k) => extras.includes(k), dark = blend(main, 0x000000, 0.35), long = top === 'robe', hard = has('cuirasse') || has('armure')
  const cut = cutFor(o, B)
  const uv = motif ? (s, u, t, p) => [(s * around(p, s) * 150) / 290, p[1] / 290] : null, sided = motif ? (s, u, t) => [u * 1.35 + (s > 0 ? 0 : 0.4), t * 0.95] : null
  // Nothing under a fitted top: it lies too close to the skin.
  if (top !== 'ajusté') V.bare(m, B, { c: skin, low: 1290, high: 1476 })
  if (top === 'ajusté') V.under(m, B, { c: main, neck: band, pipe: sash, low: 1010, stand: 7 })
  else {
    V.crossed(m, B, { c: under, band: under, low: 1110, from: -56, to: 41, top: 1438, out: 4.5, wide: 20, soft: 0.3, lie: 0.55 })
    V.crossed(m, B, { c: cut.coat, band: cut.lapel, pipe: top !== 'veste' || (!plain && seed % 3) ? under : band, lining: band, from: sex === 'f' ? -90 : -72, to: sex === 'f' ? 52 : 57, curve: 0.88, out: hard ? 9 : 12, soft: hard ? 0.2 : 1, lie: hard ? 0.6 : 1, wide: has('écharpe') ? 17 : cut.width, seed: 5 + seed, uv, waist: legs === 'hakama' ? 0 : 3 })
  }
  if (legs !== 'nu') V.hips(m, B, { c: pants, legs: top === 'veste' && legs !== 'hakama' ? null : legs === 'hakama' ? { loose: 46, pleats: 7, to: 128 } : { loose: { droit: 5, ample: 22, bouffant: 26, court: 15 }[legs] } })
  // Below the belt.
  if (top === 'veste' || long) {
    const low = legs === 'hakama' ? 960 : plain ? (sex === 'f' ? 810 : 850) : has('armure') ? 850 : cut.low
    const flare = has('manteau') || has('cape') ? (long ? 34 : 14) : long ? 52 + 8 * cut.v : 30, deep = long ? 17 : 11, rows = long ? 24 : 14
    const flap = (name, h0, h1, cutOff, n, over, calm) => V.tail(m, B, name, h0, h1, cutOff, { calm, c: cut.hem((u) => mix(h0, h1, u)), lining: band, trim: band, seed: n + seed, over, flare, deep, rows, cols: 30, whole: long, law: has('manteau') && !long ? V.skirts : null, uv: motif ? (u, t) => [(mix(h0, h1, u) * 150) / 290, mix(1050, cutOff(u), t) / 290] : null })
    if (low < 940) {
      const lift = long ? 34 + 18 * cut.v : plain ? 24 : 24 + 14 * cut.v
      flap('skirtF', -1.66, 0.34, (u) => low + lift * u ** 3, 31, 0, (u) => mix(1, 0.2, step(0.52, 0.72, u)))
      flap('skirtF', -0.34, 1.66, (u) => low + lift * (1 - u) ** 3, 32, 8)
      flap('skirtB', 1.6, TAU - 1.6, () => low - 8, 33, 4)
    }
  }
  const obi = long && sex === 'f'
  const high = obi ? 1158 : legs === 'hakama' ? 1100 : plain || hard ? 1086 : 1086 + 14 * cut.v
  V.belt(m, B, { c: sash, low: obi ? 1036 : 1032, high, out: obi ? 23 : 24, ribs: obi ? 3 : 2, trim: cut.silk ? cut.ink : sash })
  if (plain || obi || cut.v !== 1) V.tie(m, B, obi ? 1097 : (1032 + high) / 2, obi ? 29 : 30, cut.work ? 6 : 4.2, blend(under, sash, 0.2))
  for (const s of [1, -1]) {
    if (sleeve !== 'aucune' && sleeve !== 'serrée') V.sleeve(m, B, s, { c: cut.arm(s), lining: band, trim: band, hem: plain || hard ? null : band, ...{ courte: { cut: V.SHORT, to: 1142, fall: 0.06, deep: 5, rows: 19 }, mi: { cut: V.SHORT, to: 1010, fall: 0.12, deep: 6, rows: 22 }, longue: { cut: STRAIGHT, to: 846, fall: 0.05, deep: 5, rows: 27, follow: 0.96 }, large: { cut: V.WIDE, to: 1015 - 32 * cut.v, fall: 0.31 + 0.085 * cut.v } }[sleeve], uv: sided, seed: 41 + seed })
    if (sleeve === 'serrée') {
      const c = plain ? (top === 'ajusté' ? main : under) : cut.patrol && s === cut.side ? cut.facing : main
      V.shoulder(m, B, s, { c, out: 3 })
      V.tight(m, B, s, { c, from: 1275, to: 850, out: 2.5 })
    }
    if (sleeve === 'aucune') V.shoulder(m, B, s, { c: skin, kind: SKIN })
    if (top !== 'ajusté' && (sleeve === 'aucune' || sleeve === 'serrée') && !['cuirasse', 'manteau', 'armure'].some((k) => extras.includes(k))) V.sleeve(m, B, s, { c: main, lining: band, trim: band, cut: V.SNUG.slice(0, 6).concat([[1, 38.5, 40.5]]).map(([t, x, z]) => [t, x + 7 * step(0, 0.45, t), z + 7 * step(0, 0.45, t)]), to: 1320, fall: 0, deep: 0, rough: 0, rows: 13 })
    V.tight(m, B, s, { c: skin, from: { aucune: 1275, courte: 1200, mi: 1090, large: 1100, longue: 900, serrée: 870 }[sleeve], kind: SKIN, folds: 0 })
    const boots = feet === 'bottes', low = boots ? 330 : 392
    if (legs === 'nu') V.shank(m, B, s, 
{ c: skin, from: 620, to: 96 })
    else if (legs === 'hakama') V.trousers(m, B, s, { c: pants, to: 128, loose: 46, blouse: 0, pleats: 7, lining: blend(pants, 0x000000, 0.3) })
    else if (legs === 'court') { V.trousers(m, B, s, { c: pants, to: 470, loose: 15, blouse: 4, lining: blend(pants, 0x000000, 0.3) }); V.shank(m, B, s, 
{ c: skin, from: 520, to: 96 }) }
    else {
      V.trousers(m, B, s, { c: pants, to: legs === 'ample' ? 250 : low - 10, loose: { droit: 5, ample: 22, bouffant: 26 }[legs], blouse: legs === 'bouffant' ? 13 : boots ? 11 : 5, lining: blend(pants, 0x000000, 0.3) })
      if (legs === 'ample') V.shank(m, B, s, { c: feet === 'tabi' ? band : skin, from: 300, to: 100 })
      else if (!boots) V.wraps(m, B, s, { c: !plain && cut.v < 2 ? blend(band, pants, 0.3) : blend(under, pants, 0.12), ties: legs === 'droit' ? sash : null, turns: 12 })
    }
    if (boots) V.boot(m, B, s, { c: plain ? DARK : blend(cut.ink, DARK, 0.39), trim: plain ? HIDE : sash })
    foot(m, B, s, { bare: feet === 'sandales', upper: boots ? DARK : feet === 'sandales' ? skin : legs === 'nu' ? under : band, sole: boots ? 0x33241c : 0x8a5c3a, strap: boots ? HIDE : sash })
  }
  if (!plain) fittings(m, B, o, cut)
  for (const k of extras) pieces[k]?.(m, B, { ...o, cut, main, band, under, sash, pants, dark })
  return hands(m, B, { skin, scale: sex === 'f' ? 0.95 : 1.05, nail: o.nail, curl: 0.34 })
}
const BRICK = 0xa5482c
const APRONS = ['tablier', 'bavette', 'cuir']
const pieces = {
  tablier: (m, B, o) => apronFor(m, B, o, 'tablier'),
  bavette: (m, B, o) => apronFor(m, B, o, 'bavette'),
  cuir: (m, B, o) => apronFor(m, B, o, 'cuir'),
  bourse: (m, B, { band, extras }) => { if (extras.includes('manteau')) return; V.pouch(m, B, -1.0, { c: HIDE, metal: BRASS }); if (B.b.belly < 0.5) V.pouch(m, B, 1.25, { c: blend(HIDE, band, 0.35), metal: BRASS, size: 0.8 }) },
  // Under a coat the strap stays close to the belt.
  sacoche: (m, B, { under, extras }) => V.satchel(m, B, 1, { c: HIDE, metal: BRASS, letters: under, belt: extras.includes('manteau') ? 4 : 13, coat: extras.includes('manteau'), side: extras.includes('cape') ? 1.63 : 1.8, size: extras.includes('cape') ? 0.7 : 1 }),
  hotte: (m, B, { sash, extras, seed, cut }) => V.pack(m, B, { c: blend(0xb98b52, cut.ink, 0.13 * cut.v), straps: DARK, roll: cut.v === 1 ? null : sash, w: 105 + (seed % 5) * 13, h: 125 + 24 * cut.v, over: extras.includes('serviette') ? 16 : extras.includes('manteau') ? 12 : 0 }),
  gilet: (m, B, { band, sash, top }) => V.vest(m, B, { c: top === 'ajusté' ? blend(band, 0x000000, 0.12) : band, lining: sash, trim: blend(band, ((band >> 16) & 255) + ((band >> 8) & 255) + (band & 255) < 220 ? 0xffffff : 0x000000, 0.3), open: 40, low: 1050, out: top === 'ajusté' ? 17 : 27, inside: true, holes: true }),
  manteau: (m, B, { band, sash, trade, seed, cut }) => V.coat(m, B, {
    c: trade === 'soigneur' ? cut.paper : band, lining: sash, trim: cut.ink, edge: sash,
    low: 410 + 98 * cut.v, open: 48 + (seed % 5) * 7, seed,
  }),
  châle: (m, B, { sash, band, cut, seed }) => V.cape(m, B, {
    c: cut.v === 1 ? cut.paper : sash, lining: band, trim: cut.ink, low: 1215 - 39 * cut.v,
    open: 0.24 + 0.085 * cut.v, clasp: BRASS, hem: cut.v === 1 ? band : cut.paper, seed,
  }),
  cape(m, B, { main, band, sash, cut, seed }) {
    const cloth = [band, blend(main, cut.ink, 0.27), main, blend(main, band, 0.54)][cut.v]
    V.cape(m, B, { c: cloth, lining: cut.ink, trim: band, deep: 147, low: 473 + 97 * cut.v, open: 0.42 + 0.15 * cut.v, top: 1436, hem: cut.v === 0 ? sash : cut.v === 3 ? cut.ink : cut.paper, folds: 7 + seed % 5, seed })
    V.scarf(m, B, { c: sash, r: 17 + 5 * cut.v, y: 1440, out: 20 })
  },
  écharpe: (m, B, { sash, extras }) => {
    // The end in front hangs on the side the strap leaves free.
    const h = extras.includes('harnais') || extras.includes('sacoche') ? -0.42 : 0.42, k = extras.includes('manteau') ? 12 : 0
    V.scarf(m, B, { c: sash, r: 21, y: 1430, ends: [
      { points: [B.at(PI - 0.35, 1428, 34), B.at(PI - 0.35, 1345, 36 + k), B.at(PI - 0.38, 1235, 38 + k)], width: 56, sway: 1 },
      { points: [B.at(h, 1420, 34), B.at(h * 1.03, 1358, 36), B.at(h, 1270, 35)], width: 48, sway: 0.35 },
    ] })
  },
  serviette(m, B, { under, sash, band }) {
    const { at } = B
    const half = (s, low) => [at(s * 0.5, low, 24), at(s * 0.62, 1350, 24), at(s * 1.15, 1436, 27), at(s * 1.7, 1438, 28), at(s * 2.2, 1434, 28), at(s * 2.7, 1430, 29)]
    cord(m, [...half(1, 1235), at(PI, 1428, 29), ...half(-1, 1262).reverse()], 25, { n: 88, sides: 9, c: (t) => (abs(t - 0.5) > 0.476 ? band : abs(abs(t - 0.5) - 0.453) < 0.014 ? sash : under), bone: B.torsoBone, flat: 0.42, twist: 0, close: false, out: (p) => { const k = step(1385, 1436, p[1]); return [p[0] * mix(1, 0.5, k), 50 * k, p[2] + 6] } })
  },
  outils(m, B, { sash }) {
    V.pouch(m, B, -1.15, { c: HIDE, metal: BRASS, size: 1.15 })
    const P = B.at(1.15, 1040, 34)
    for (const [x, l, c] of [[-13, 118, 0xc08a52], [4, 96, 0x8a5a38], [19, 128, 0xb27a48]]) cord(m, [add(P, [x * 0.4, 44, x]), add(P, [x * 0.6, 44 - l, x + 5])], (t) => (t < 0.35 ? 6.5 : 4.5), { n: 9, sides: 7, c: (t) => (t < 0.4 ? c : t < 0.45 ? sash : 0xb9c0c8), bone: V.only('waist'), twist: 0 })
  },
  // Nothing of it would show under a coat; beside an apron the roll goes further back.
  // Two brushes tucked in the belt, tip up.
  pinceaux(m, B, { sash, under, extras, legs, top, sex }) {
    if (extras.includes('manteau')) return
    const rim = top === 'robe' && sex === 'f' ? 1158 : legs === 'hakama' ? 1100 : 1086, h = extras.some((k) => APRONS.includes(k)) ? -1.12 : -0.8
    for (const [a, l] of [[0.86, 62], [0.98, 48]]) cord(m, [B.at(a + 0.04, rim - 34, 17), B.at(a + 0.02, rim - 6, 19), B.at(a - 0.01, rim + l * 0.5, 25), B.at(a - 0.04, rim + l, 28)], (t) => (t > 0.86 ? 3.8 * (1 - (t - 0.86) * 5) : 3.4), { n: 12, sides: 7, c: (t) => (t > 0.82 ? 0x2a2433 : t > 0.76 ? BRASS : a < 0.9 ? sash : under), bone: B.torsoBone, twist: 0 })
    const roll = [B.at(h, 1040, 43), B.at(h, 905, legs === 'hakama' ? 46 : 62)], paper = blend(under, 0xc9a46a, 0.42)
    cord(m, roll, (t) => (abs(t - 0.5) > 0.42 ? 13 : abs(t - 0.5) > 0.36 ? 18 : 16.5), { n: 26, sides: 12, c: (t) => (abs(t - 0.5) > 0.42 ? DARK : abs(t - 0.5) > 0.36 ? sash : abs(t - 0.5) < 0.07 ? sash : paper), bone: B.torsoBone, twist: 0 })
    cord(m, [B.at(h, 1066, 38), add(roll[0], [0, 2, 0])], 2.2, { n: 5, sides: 5, c: DARK, bone: B.torsoBone, twist: 0 })
  },
  // Under a long sleeve only the end of the leather shows.
  poignets: (m, B, { band, sash, sleeve }) => { for (const s of [1, -1]) V.cuff(m, B, s, { c: blend(HIDE, band, 0.5), edge: sash, from: sleeve === 'longue' ? 905 : 1000, to: 842 }) },
  // A jacket has a thick collar for the strap to pass over.
  harnais: (m, B, { sash, top }) => V.sling(m, B, 1, { c: HIDE, edge: DARK, width: 30, out: top === 'ajusté' ? 27 : 29, hip: 1054, belt: top === 'ajusté' ? -6 : -8 }),
  cuirasse: (m, B, { sash, main, extras, plain, cut }) => extras.includes('manteau') || V.vest(m, B, { c: plain ? HIDE : [blend(HIDE, main, 0.36), main, cut.ink, blend(cut.paper, main, 0.32)][cut.v], lining: DARK, trim: sash, open: plain ? 14 : 14 + 10 * cut.v, low: 1080, out: 24, kind: LEATHER, inside: false, holes: !plain }),
  armure: (m, B, { band, sash }) => V.plates(m, B, { c: blend(band, 0x15161f, 0.4), lace: sash, low: 1080, out: 25 }),
  // The same strip of cloth for the two candidates from the other side: she ties it
  // at the hip, he knots it round an arm. His scarf is too short for such a neck.
  brique(m, B) {
    const c = BRICK, dark = blend(c, 0x000000, 0.3), h = 0.5, on = (a, y, o) => B.at(a, max(y, 860), o + 30 * step(1050, 850, y)).map((v, q) => (q === 1 ? y : v)), P = on(h, 1062, 36), out = () => [sin(h), 0.1, cos(h)]
    V.ball(m, P, 16, c, 0, CLOTH)
    for (const [x, y, w] of [[-0.3, 16, 30], [0.32, 12, 28]]) ribbon(m, [P, on(h + x * 0.6, 1062 + y, 44), on(h + x, 1060, 40), on(h + x * 0.6, 1048, 40), P], w, { n: 16, c: (t) => blend(c, dark, 0.6 * step(0.45, 0.9, t)), out, bone: V.only('waist') })
    for (const [x, long, w] of [[-0.12, 262, 50], [0.16, 196, 46]]) ribbon(m, [P, on(h + x * 0.5, 1030, 50), on(h + x * 0.9, 1062 - long * 0.6, 40), on(h + x * 1.1, 1062 - long, 42)], (t) => w * (0.5 + 0.5 * step(0, 0.35, t)), { n: 22, c: (t, q) => blend(c, dark, 0.45 * bell((q - 0.2) / 0.3) * step(0.6, 0, t)), edge: dark, out, bone: (p, t) => V.hang('skirtF')(p, 0, t), sway: (t) => 0.8 * t })
  },
  courte(m, B, { under, band }) {
    const from = B.at(0.62, 1424, 36), c = blend(under, band, 0.16), edge = blend(c, band, 0.4)
    V.scarf(m, B, { c, dark: blend(c, band, 0.35), r: 25, y: 1430, ends: [{ points: [from, B.at(0.62, 1385, 37), B.at(0.6, 1338, 37)], width: 54, sway: 0.3, edge }] })
  },
  brassard(m, B) {
    const k = B.b.arm, X = B.armX, c = BRICK, dark = blend(c, 0x000000, 0.3), bone = V.only('armL'), on = (a, y, o = 0) => [X + cos(a) * (43 * k + o), y, sin(a) * (51 * k + o) - 4]
    drape(m, { rows: 9, cols: 26, loop: true, at: (u, t) => on(u * TAU, mix(1296, 1256, t) + 4 * sin(u * TAU), 2.5 + 3 * sin(PI * t)), fold: (u, t) => 1.6 * sin(t * 13 + 2 * sin(u * TAU)), depth: 3, paint: () => c, bone })
    const P = on(0.7, 1277, 7), out = () => [cos(0.7), 0, sin(0.7)]
    V.ball(m, P, 11, c, 0, CLOTH)
    for (const [x, long, w] of [[-9, 96, 27], [11, 74, 25]]) ribbon(m, [P, add(P, [-x * 0.4, -20, 7 + x * 0.4]), add(P, [-x * 0.7, -long, 3 + x])], (t) => w * (0.5 + 0.5 * step(0, 0.35, t)), { n: 14, c: (t) => blend(c, dark, 0.4 * step(0.4, 0, t)), edge: dark, out, bone, sway: (t) => 0.7 * t })
  },
  // Mended: a square on the knee, another on the hem, sewn with large stitches.
  pieces(m, B, { under, band, legs }) {
    if (m.fine <= 0.3) return
    const leg = V.calf(B, 1), knee = B.legBone(1), sewn = (at, c, bone) => {
      drape(m, { rows: 7, cols: 7, at, paint: () => c, bone })
      if (m.fine > 0.5) for (let i = 0; i < 20; i++) { const k = (i % 5) / 5 + 0.1, e = Math.floor(i / 5), q = (r) => (e === 0 ? at(k, r) : e === 1 ? at(1 - r, k) : e === 2 ? at(1 - k, 1 - r) : at(r, 1 - k)); cord(m, [q(-0.03), q(0.12)].map((p) => add(p, [0, 0, 2])), 1.7, { n: 4, sides: 5, c: blend(c, 0xffffff, 0.55), bone, twist: 0 }) }
    }
    sewn((u, t) => leg(mix(0.15, 0.37, u), mix(560, 474, t) + 5 * u, ({ ample: 28, bouffant: 34 }[legs] ?? 11) + 9 * t), blend(under, band, 0.25), knee)
  },
  // Sleeves pushed up over the elbow, and knitted socks with a turned edge.
  retroussées(m, B, { under, band }) {
    for (const s of [1, -1]) { V.tight(m, B, s, { c: under, from: 1236, to: 1052, out: 4 }); V.cuff(m, B, s, { c: blend(under, band, 0.12), edge: under, from: 1092, to: 1040, out: 10, kind: CLOTH, ribs: 2 }) }
  },
  chaussettes(m, B, { under, band }) {
    for (const s of [1, -1]) {
      const leg = V.calf(B, s), wool = blend(under, band, 0.08), ring = (y0, y1, o, c, rows) => drape(m, { rows, cols: 26, loop: true, at: (u, t) => leg(u, mix(y0, y1, t), o * sin(PI * mix(0.12, 0.88, t)) ** 0.35), fold: (u) => (m.fine > 0.5 ? 1.5 * sin(u * TAU * 13) : 0), paint: c, bone: B.legBone(s), depth: 3 })
      ring(372, 104, 9, (u, t) => (abs(t - 0.24) < 0.03 || abs(t - 0.34) < 0.03 ? BRICK : wool), 34)
      ring(384, 338, 16, () => wool, 7)
    }
  },
  // A double knot on the left shoe, and on the right one nothing at all.
  lacet(m, B, { sash, under }) {
    const c = blend(under, sash, 0.25), on = (s, x, y, z) => [s * B.legX + x, y, z]
    const lace = (s, points, r = 2.6, n = 20) => cord(m, points.map((p) => on(s, ...p)), r, { n, sides: 6, c, bone: V.only(s > 0 ? 'footL' : 'footR'), twist: 0 })
    for (const s of [1, -1]) for (const [z, y] of [[92, 57], [66, 77]]) for (const k of [1, -1]) lace(s, [[-24 * k, y - 8, z - 9], [0, y + 6, z], [24 * k, y - 8, z + 9]], 2.6, 9)
    V.ball(m, on(1, 0, 91, 52), 6, c, 0, CLOTH)
    for (const k of [1, -1]) {
      lace(1, [[0, 91, 52], [16 * k, 104, 60], [33 * k, 94, 66], [28 * k, 80, 66], [0, 90, 54]])
      lace(1, [[0, 90, 54], [12 * k, 80, 72], [20 * k, 66, 84]], 2.6, 9)
    }
    lace(-1, [[-16, 86, 50], [-36, 62, 56], [-50, 22, 72], [-66, 5, 104], [-52, 4, 150], [-76, 4, 186]], 2.8, 30)
    lace(-1, [[14, 86, 50], [34, 64, 62], [47, 22, 84], [56, 5, 128], [38, 4, 196], [62, 4, 236]], 2.8, 30)
  },
  noeud: (m, B, { sash, band, top }) => V.bow(m, B, { c: blend(sash, band, 0.12), y: top === 'robe' ? 1100 : 1062 }),
  étole: (m, B, { sash, band }) => V.sling(m, B, -1, { c: sash, edge: band, width: 74, out: 30, belt: 10, kind: CLOTH }),
  perles(m, B, { band }) {
    if (m.fine <= 0.5) return
    const { bone } = m
    // Carried by the chest, one bead against the next on their thread.
    const n = 240, path = array(n + 1, (i) => { const a = (i / n) * TAU; return B.at(a, 1432 - 150 * max(0, cos(a)) ** 1.6, 24 + 12 * step(0.2, 0.8, cos(a))) }), far = [0]
    for (let i = 1; i <= n; i++) far.push(far[i - 1] + Math.hypot(...path[i].map((v, q) => v - path[i - 1][q])))
    const count = 9 * Math.round(far[n] / 157)
    m.bone = [[1, 1]]
    for (let k = 0, i = 0; k < count; k++) { while (far[i] < (k / count) * far[n]) i++; V.ball(m, path[i], k % 9 ? 8 : 12, k % 9 ? 0x5c3422 : blend(band, BRASS, 0.7), 0, LEATHER) }
    m.bone = bone
  },
}
export const EXTRAS = Object.keys(pieces)

// The same words give the same person: shapes and paintings are shared.
const known = new Map()
export function make(spec) {
  if (!known.has(spec.id)) known.set(spec.id, embodied(tailor(spec)))
  return known.get(spec.id)
}
// Somebody in a crowd. Forty faces are enough to never notice, and cost forty
// models however many people walk by.
export const CROWD = 40
export function passerby(seed, { trade, age, sex } = {}) {
  const n = ((seed % CROWD) + CROWD) % CROWD, d = dice(n * 71 + 5), r = array(6, () => d())
  const s = sex || (r[0] < 0.5 ? 'f' : 'h'), a = age ?? Math.round(r[1] < 0.14 ? mix(6, 12, r[2]) : r[1] < 0.8 ? mix(18, 55, r[2]) : mix(58, 82, r[2]))
  const jobs = a < 14 ? ['enfant'] : a > 62 ? ['ancien', 'ancien', 'paysan', 'lettré', 'herboriste'] : s === 'f' ? ['passant', 'hôte', 'élégante', 'fleuriste', 'herboriste', 'tisserand', 'marchand', 'voyageur', 'musicien', 'soigneur'] : ['passant', 'porteur', 'charpentier', 'pêcheur', 'marchand', 'paysan', 'voyageur', 'lettré', 'batelier', 'cuisinier', 'forgeron']
  const job = trade || pick(jobs, r[3])
  return make({ id: ['foule', n, job, a, s].join('-'), seed: n * 131 + 17, sex: s, age: a, trade: job })
}

// The ten trades of the game's own villagers, for extras known by a number.
const KINDS = [['h', 'garde'], ['f', 'fleuriste'], ['h', 'porteur'], ['h', 'ancien'], ['f', 'ninja'], ['f', 'hôte'], ['h', 'charpentier'], ['f', 'élégante'], ['h', 'voyageur'], ['f', 'herboriste']]
export function figurant(kind, seed) {
  const [sex, trade] = KINDS[((kind % 10) + 10) % 10], n = Math.abs(seed | 0) % 30, d = dice(n * 37 + kind * 11 + 3)
  return make({ id: ['figurant', kind, n].join('-'), seed: n * 173 + kind * 29 + 5, sex, trade, age: Math.round(trade === 'ancien' ? mix(66, 84, d()) : mix(19, 56, d())) })
}
