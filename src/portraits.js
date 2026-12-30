import { streetJaw, distantFace, streetHair } from './streetPortraits.js'
import { along, course } from './streetFigure.js'
import { streetLocks } from './streetLocks.js'
import { design } from './villager.js'
import { faceStudy, eyelids, shapeJaw, faceCover } from './faceStudies.js'
import { headProfile, castPaint, castEye } from './castHeads.js'
import { hairBrush } from './hairFlow.js'
import { castHair, bandMark } from './castHair.js'
import { V, clamp, sin, cos, PI, TAU, array, tint, mix, CLOTH, METAL, FACE_SKIN, FACE_INK as lineMat } from './geo.js'
const hairMat = 21,
  skinMat = 22,
  leather = 23,
  bronze = 0xad7c3e,
  ink = 0x171929,
  hide = 0x4b3329
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
  sq = (x) => x * x,
  abs = Math.abs
const rnd = (i) => 0.5 + 0.5 * sin(i * 31.63 + sin(i * 3.23) * 12)
const mm = (x, y, z) => V(0.001 * x, 0.001 * y, 0.001 * z)
const G = (x, w) => Math.exp(-sq(x / w))
function glaze(c, d, a) {
  const u = clamp(a)
  return (
    (mix(c >> 16, d >> 16, u) << 16) |
    (mix((c >> 8) & 255, (d >> 8) & 255, u) << 8) |
    mix(c & 255, d & 255, u)
  )
}
function arc(b, line, r, c, m = CLOTH, n = 6) {
  b.pipe(
    line.map((p) => V(...p)),
    r,
    c,
    m,
    n,
  )
}
function rim(b, y, w, d, h, c, n, m = CLOTH) {
  b.lathe(
    0,
    y,
    0,
    [
      [-h * 0.5, w, d],
      [h * 0.5, w, d],
    ],
    c,
    m,
    n,
  )
}
// Measurements in mm at the neutral pose. Jaw, chin, ocular spacing,
// canthal tilt, lid opening, nose breadth and projection, resting expression, age.
const anatomy = [
  [68, 38, 34, 2.1, 10.4, 1.04, 1.08, -1.1, 0.42],
  [59, 29, 33, 1.5, 13.3, 0.91, 0.85, 4.2, 0.09],
  [73, 41, 36, 0.9, 9.3, 1.23, 1.06, 1.1, 0.72],
  [61, 32, 34, -1.3, 8.1, 1.08, 1.23, -3.6, 0.98],
  [57, 27, 34, 3.8, 11.8, 0.89, 0.95, -0.4, 0.22],
  [65, 34, 35, 1.3, 11.6, 1.02, 0.92, 3.2, 0.53],
  [71, 37, 33, 1.4, 10.2, 1.14, 1.09, 2.1, 0.61],
  [60, 28, 33, 2.7, 13.1, 0.87, 0.82, 1.5, 0.1],
  [62, 34, 33, 3.1, 9.8, 0.96, 1.02, -0.6, 0.24],
  [59, 30, 34, 1.8, 11.2, 0.91, 1.05, 0.8, 0.39],
]
// These three facial studies follow the proportions in the supplied portraits.
// They share the eyelid rig, but have their own expression, iris and jawline.
const studies = {
  teen: {
    shape: [65, 24, 39.5, 3.82, 21.6, 0.87, 1.05, 1.9, 0.09],
    width: 88,
    eye: 21.75,
    mouth: 31,
    y: -72,
    nose: 1.26,
    iris: 0x4c99dc,
    brow: 0x55321f,
    radius: 10.74,
  },
  naruto: {
    shape: [62, 25, 39, 3.5, 21.4, 0.81, 0.773, 3.7, 0.03],
    width: 88,
    eye: 21.7,
    mouth: 28,
    y: -69,
    nose: 1.04,
    iris: 0x36b8ea,
    brow: 0x593219,
    radius: 10.26,
  },
  sakura: {
    shape: [62, 22.8, 39.3, 3.25, 22.97, 0.84, 0.662, 0.7, 0.02],
    width: 87.6,
    eye: 19.52,
    mouth: 23.1,
    y: -68,
    nose: 1.25,
    iris: 0x53b491,
    brow: 0x75463b,
    radius: 10.1,
  },
  sasuke: {
    shape: [63, 24, 39.15, 3.71, 18.6, 0.86, 1.04, -1.7, 0.056],
    width: 84,
    eye: 20.9,
    mouth: 28.2,
    y: -71,
    nose: 1.26,
    iris: 0x45495b,
    brow: 0x19151a,
    radius: 8.19,
  },
}
function face(b, v) {
  const { k, ninja, old, hi, mid, id = 0, resident, kid, teen, street } = v
  const skin = v.character === 'sakura' ? 0xf8d9bc : v.skin
  const portrait = v.legend ? headProfile(v.character) : null
  const shark = v.character === 'kisame'
  const fangs = shark || v.character === 'suigetsu'
  const madara = v.character === 'madara'
  const lee = v.character === 'lee'
  const gaara = v.character === 'gaara'
  const leeOrGaara = lee || gaara
  const cold = shark || v.character === 'zetsu' || v.character === 'kaguya' || v.character === 'mitsuki'
  const study = portrait ?? studies[teen ? 'teen' : v.character]
  const complexion = study ? FACE_SKIN : skinMat
  const naruto = v.character === 'naruto',
    sakura = v.character === 'sakura',
    sasuke = v.character === 'sasuke'
  const slim = portrait ? portrait.slim : study ? sakura : v.slim
  const style = study ? null : design(v),
    master = resident === 2,
    mask = portrait?.mask || style?.detail === 'mask'
  const hair = style?.hair ?? v.hair
  const age = portrait?.shape[8] ?? style?.age ?? 0.1
  const seed = (n) => rnd(107 * id + 9.81 * n)
  const form = leeOrGaara ? null : faceStudy(v, seed)
  const [baseJaw, baseChin, spacing, tilt, opening, breadth, depth, smile] =
    study?.shape ?? anatomy[master ? 2 : k]
  const wide = kid ? 92 : (study?.width ?? (slim ? 83 : 88) + 6 * (seed(1) - 0.5))
  const jaw = study ? baseJaw : baseJaw + 5 * (seed(2) - 0.5) + 3 * (age - 0.45)
  const chin = study ? baseChin : baseChin + 6 * (seed(4) - 0.5)
  const eyeX = study ? spacing : spacing + (street ? 4.65 : 7.82) + 3.45 * (seed(5) - 0.5)
  const eyeR =
    (study ? study.eye + (kid ? 2.62 : 1.564) : (slim ? 21.32 : 20.55) + 2.05 * seed(6) - 1.4 * age) +
    (form?.width ?? 0)
  // Compress the distance between nose, mouth and chin on younger faces.
  // Leave the helmet, the ears and the junction with the neck in place.
  const young = study ? clamp(1.09 - 1.65 * age) : 0
  const mouthY = kid ? -63 : study ? (naruto ? study.y : study.y + 3.8 * young)
    : (street && slim ? -62 : slim ? -66 : -68) - 4 * seed(7)
  const mouthW = (kid ? 27 : (study?.mouth ?? (slim ? 26 : 29) + 6 * seed(8))) + (form?.mouth ?? 0)
  const length = study ? .96 + ((teen ? 1.15 : study.nose) - 1) * .66 - .065 * young : (slim ? .984 : 1.06) + .182 * seed(9) + .128 * age
  const whiskers = master || style?.detail === 'wise' || id === 6 || (id === 9 && !(v.host && slim)) || v.workshop === 'fishing'
  const slope = study ? tilt * (gaara ? 1 : .69) : tilt + (ninja ? 1.32 : 1.02) + 2.6 * (seed(10) - 0.5)
  const height = study
    ? opening * (lee ? .99 : kid ? 1.184 : 1.086 + .135*young) + (lee ? 0 : .135*clamp(22-opening,0,9))
    : opening * (old ? 1.64 : 1.934) + 3.42 * (seed(11) - 0.5) - 2.4 * (age - 0.2)
  const lids = (u, s) => slope * u + (leeOrGaara ? 0 : 0.63 * sin(id + s * 1.1))
  const warmth = street && !ninja ? (v.workshop ? 2.8 : 1.24) : 0
  const smileCurve = teen ? 2.32 : naruto ? 5.19 : study ? smile : smile + warmth + 2.29 * (seed(12) - 0.36)
  const seam = (x) => {
    const line = mouthY + smileCurve * x * x
    if (naruto) return line + .45 * form.smirk * x * (0.25 + 0.75 * x * x) + (teen ? 0.4 : 0.96) * G(x + 0.26, 0.41)
    if (sasuke) return mouthY - 1.91 * x * x + 0.39 * x - 0.59 * G(x + 0.86, 0.24)
    if (form)
      return (
        line +
        form.smirk * (study ? .52 : 1) * x * (0.44 + 0.56 * clamp(x * x)) +
        (slim ? 0.53 : 0.25) * G(abs(x) - 0.27, 0.21) -
        0.16 * G(x, 0.15) +
        (smileCurve > 1 ? 0.81 : -0.31) * G(abs(x) - 0.98, 0.126)
      )
    return line + (lee ? -.78 : 0) * x + 0.73 * G(abs(x) - 0.25, 0.23) - 0.23 * G(x, 0.13)
  }
  // Age and individual features determine the zygomatic arch, muzzle
  // and temple. The same surface is sampled by eyelids, paint and lips.
  const bone = (slim ? 0.64 : 1) * (shark ? 1.24 : madara ? 1.11 : 0.78 + 0.47 * age)
  const lipTint = cold ? 0x746e79 : slim ? 0xbc5055 : 0x97433b
  // Each horizontal cross-section sweeps continuously back past the temples.
  const skull = [
    [-124, 6, 9, -65],
    [-121, chin * (kid ? 0.45 : 0.58), 29, -58],
    [-116, kid ? 20 : study ? chin : chin * 0.791, 45, -49],
    [-107, (study ? chin : chin * 0.791) + (kid ? 7 : 10), 61, -38],
    [-94, jaw - (teen ? 16 : kid ? 13 : study ? 12 : 10), 75, -24],
    [-79, jaw + (kid ? 1 : 0), 87, -13],
    [-67, jaw + (teen ? 6 : kid ? 10 : 5), 95, -9],
    [-53, (jaw + wide) * (kid ? 0.518 : 0.5), 101, -4],
    [-35, wide - (kid ? 5 : 3), 106, 0],
    [-21, wide, 109, 1],
    [-12, wide + 0.7, 111, 3],
    [0, wide - 0.7, 112, 4],
    [19, wide, 114, 4],
    [38, wide + 1, 114, 6],
    [59, wide + 1, 111, 9],
    [77, wide - 1, 102, 12],
    [97, wide - 9, 88, 15],
    [115, wide - 27, 63, 18],
    [126, 31, 34, 19],
    [130, 1, 1, 20],
  ]
  // The two exam portraits have short lower faces but different mandibles.
  // Lee keeps the fullness under his cheekbones. Gaara's jaw tapers sooner.
  if (leeOrGaara) {
    const jawline = lee ? [4, 12, 24, 39, 54, 65, 73, 80, 85] : [3, 10, 19, 32, 49, 62, 69, 76, 82]
    jawline.forEach((w, j) => {
      skull[j][1] = w
      // Recede the point of the chin behind the lip in profile.
      skull[j][3] += [4, 4, 3.9, 3.5, 2.4, 1.6, 0.8, 0.3, 0][j]
    })
  } else shapeJaw(skull, study, form)
  if (study && !mask) {
    // Smooth only the angle of the mandible. Preserve broad jaws, but
    // give narrow ones a continuous sweep instead of a pointed wedge.
    const soft = clamp(.31 + .57*young + (slim ? .22 : 0))
    const lower = skull.slice(0,10).map(row=>row[1])
    for (let i=1;i<9;i++) {
      const row = skull[i]
      const f = (row[0]+124)/103
      const sweep = 5 + (lower[9]-5) * (1-(1-f)**1.39)**.83
      const smoothWidth = lower[i]*.54 + lower[i-1]*.23 + lower[i+1]*.23
      row[1] = mix(smoothWidth,sweep,.42*soft*(1-smooth((f-.62)/.38))) + 1.3*soft
      row[3] -= 2.3 * young * (1-smooth((f-.21)/.57))
    }
  }
  if (street) streetJaw(skull, v, age)
  // Keep the section measurements, but turn the planes continuously between
  // them. Limit the slope at a change of direction to keep the lid and the
  // cheek on the same side of each ring, even on a very narrow jaw.
  const tangents = skull.map((row, i) => {
    const prev = skull[i - 1], next = skull[i + 1]
    return [0, ...[1, 2, 3].map((k) => {
      const left = prev && (row[k] - prev[k]) / (row[0] - prev[0])
      const right = next && (next[k] - row[k]) / (next[0] - row[0])
      if (!prev || !next) return left ?? right
      return left * right > 0 ? (2 * left * right) / (left + right) : 0
    })]
  })
  function section(y) {
    let i = 1
    while (i < skull.length - 1 && skull[i][0] < y) i++
    const a = skull[i - 1],
      d = skull[i],
      span = d[0] - a[0],
      u = clamp((y - a[0]) / span)
    const f = u * u * (3 - 2 * u), slope = span * u * (1 - u)
    const at = (k) => mix(a[k], d[k], f) + slope * ((1 - u) * tangents[i - 1][k] - u * tangents[i][k])
    return [at(1), at(2), at(3)]
  }
  function front(x, y, ring, paint = false) {
    const t = abs(x),
      f = clamp(t / ring[0]),
      u = (t - eyeX) / eyeR
    const h = y - lids(u, x < 0 ? -1 : 1),
      ny = y / length,
      nx = t / breadth
    // Let the cheek and jaw turn away from the mouth, retaining the width
    // across the brows and the original hairline under the headband.
    const turn = smooth((y + 122) / 37) * smooth((35 - y) / 43)
    const shell = ring[1] * Math.sqrt(1 - f ** (2.74 - (study ? 0.63 : 0.48) * turn)) - ring[2]
    const edgeFade = smooth((1 - f) * 3.1)
    const bridge = form?.bridge ?? (lee ? 1.94 : 2.27)
    const depthBelow = form?.depth ?? (lee ? 0.53 : 0.81)
    const cheek = form?.cheek ?? (lee ? 3.3 : 2.6)
    const recess = form?.orbit ?? (lee ? 1.23 : 3.9)
    const cheekbone = G(t - 47, 28) * G(y + 27 - 0.21 * (t - 48), 20)
    const hollow = G(t - 56, 23) * G(y + 57 - 0.4 * (t - 54), 22)
    const orbit = G(h, 15) * G(u, 1.38)
    const ridge = G(h - 17 + u * u, 10.4) * G(u, 1.49)
    const tip = G(nx, 7.5) * G(ny + 32, 6.8)
    const dorsal = G(nx, 7.6 + 4.8 * smooth((ny + 35) / 37)) * smooth((13 - ny) / 47) * smooth((ny + 44) / 12)
    const wing = G(nx - 7.8, 4.7) * G(ny + 35, 4.4)
    const ly = y - seam(x / mouthW)
    const lip = G(ly + 3.6, 4.6) * G(t, 0.65 * mouthW)
    const upper = G(ly - 2.5, 3.68) * G(t, 0.77 * mouthW)
    // A small tip and a softly rising bridge. The shape reads in profile
    // without casting a full-height ridge down the centre in frontal light.
    const z = study ? shell + edgeFade * (
      depth * ((8.5 + 1.17 * bridge) * dorsal + (4.35 + age*.56) * tip)
      + (1.38+1.65*age)*wing
      + (.9*bone + .66*cheek + .93) * cheekbone
      - (.53 + depthBelow*(1.34-.72*young)) * hollow
      + (1.48 + .39*recess) * ridge - (1.65 + .63*recess) * orbit
      + .67*upper + 1.27*lip + 4.86*G(t,37)*G(y+72,31)
      + 2.45*G(t,26)*G(y+98,15) - .59*G(t,16)*G(ly+10,5.2)
      - .53*G(t-mouthW,7.1)*G(ly,5.8)) :
      shell +
      edgeFade *
        (depth * ((11.9 + 1.63 * bridge) * dorsal + 5.73 * tip) +
          (2.21 + age * 2.13) * wing +
          (bone + cheek + 1.8) * cheekbone -
          (1.8 + depthBelow * 1.84) * hollow +
          (2.08 + 0.65 * recess) * ridge -
          (2.7 + 0.93 * recess) * orbit +
          1.64 * upper +
          2.16 * lip +
          5.85 * G(t, 34) * G(y + 77, 29) +
          3.47 * G(t, 23) * G(y + 101, 13) -
          1.72 * G(t, 16) * G(ly + 10.1, 5.12) -
          0.99 * G(t - mouthW, 6.2) * G(ly, 5.1))
    if (!paint) return z

    const sidewall = G(nx - 10.7, 7.1) * G(ny + 25, 16)
    const cast = study ? .024 * smooth((f-.58)/.32) * turn + .033 * G(nx-6,7.4)*G(ny+34,8)
      + .058*G(h-11,13)*G(u,1.05) : 0
    const shadow =
      cast +
      0.091 * smooth((f - 0.56) / 0.44) +
      0.077 * smooth((y - (portrait?.band || naruto ? 5 : 20)) / 28) +
      (gaara ? 0.16 : 0.03 + 0.016 * recess) * G(t - eyeX, 37) * G(h - 7, 17) +
      (0.023 + 0.033 * age) * depthBelow * hollow +
      (study ? .023 : .045) * sidewall +
      (study ? .087 : .136) * G(nx, 10.9) * G(ny + 38.3 - 0.39 * nx, 3.95) +
      (study ? .031 : .083) * G(t, 16) * G(ly + 8.5, 4.16) +
      (study ? .022 : .046) * G(t - mouthW, 5.4) * G(ly, 4.25) +
      0.092 * smooth((-100 - y) / 21)
    const pigment = glaze(
      portrait?.specialEye === 'split' && x > 0 ? 0x141621 : skin,
      cold ? 0x628399 : slim ? 0xec8b78 : 0xe18b72,
      portrait?.specialEye === 'split' ? 0 : (street ? (slim ? 0.38 : 0.25) : study && !cold ? (slim ? .235 : .123) * (.77 + .26 * young) : (slim ? 0.22 : 0.117)) * cheekbone + (street ? 0.2 : 0.07) * tip,
    )
    const beard =
      style?.detail === 'stubble' || portrait?.beard ? 0.41 * smooth((-65 - y + 19 * smooth(t / 73)) / 19) : 0
    const lips = glaze(pigment, lipTint, (slim && street ? 0.29 : slim ? 0.18 : 0.079) * lip + (slim && street ? 0.4 : slim ? 0.32 : 0.18) * upper)
    return [z, tint(beard ? glaze(lips, hair, beard) : lips, 1 - shadow)]
  }
  const point = (x, y, bias = 0) => mm(x, y, -bias - front(x, y, section(y)))
  // Halfway down the open mouth, displaced out to the fabric on masked faces.
  if (v.playable || naruto) b.lip = point(0, seam(0) - 8, mask ? 14 : 2.6).toArray()
  const levels = hi
    ? [
        -124,
        -121,
        -116,
        -112,
        -107,
        -101,
        -95,
        -89,
        -84,
        ...array(53, (i) => -80 + i * 2),
        28,
        32,
        35,
        39,
        42,
        45,
        51,
        59,
        68,
        77,
        87,
        97,
        107,
        115,
        121,
        126,
        130,
      ]
    : mid
      ? [
          -124, -115, -105, -90, -76, -66, -56, -46, -39, -33, -29, -22, -13, -5, 2, 10, 19, 28, 42, 67, 93,
          115, 130,
        ]
      : [-124, -105, -75, -34, -8, 17, 59, 96, 129]
  const n = hi ? (v.host ? 34 : street ? 48 : 62) : mid ? 18 : 8,
    back = hi ? (street ? 10 : 14) : mid ? 8 : 4
  // The keepers of a house are seen across a counter, on a lighter grid.
  if (v.host) levels.splice(0, levels.length, ...levels.filter((y, j) => j % 2 === 0))
  const pigment = []
  // Match the compressed cloth under the three high collars in faceCover.
  const tuck = v.character === 'shino' ? 16 : v.character === 'shibi' || v.character === 'tatsuma' ? 9 : 0
  let rows = levels.map((y, j) => {
    const ring = section(y)
    const height = mask ? y + 3 * smooth((-y - 111) / 13) : y
    pigment[j] = []
    return array(n + back, (i) => {
      if (i > n) {
        const a = ((i - n) / back - 0.5) * PI
        pigment[j][i] = tint(portrait?.specialEye === 'split' && a > 0 ? 0x141621 : skin, 0.811)
        return mm(ring[0] * sin(a), height, ring[2] + ring[1] * cos(a))
      }
      const u = (i / n) * 2 - 1,
        x = -ring[0] * (0.821 * u + 0.179 * sin(u * PI * 0.5))
      const [z, c] = front(x, y, ring, true)
      pigment[j][i] = c
      if (!mask) return mm(x, y, -z)
      const clearance = 11 + tuck * smooth(1 - abs(x) / 32)
      return mm(x, height, -z + clearance * smooth((-y - 16) / 8))
    })
  })
  // Shorter mandibular plane below Sakura’s lower lip. Keep the top of
  // the neck in the skull and leave the lip targets in their own frame.
  if (sakura)
    for (const row of rows)
      for (const p of row) {
        const t = clamp((-p.y - 0.072) / 0.052)
        p.y += 0.0165 * t * t * (2 - t)
        p.z -= 0.006 * t * t
      }
  if (kid) for (const row of rows) for (const p of row) p.y += 0.0105 * smooth((-p.y - 0.076) / 0.049)
  if (!sakura && !kid && !mask) {
    const lift = lee ? 12 : gaara ? 11 : form.lift + (study ? 3 * (1 - age) : 0)
    for (const row of rows) for (const p of row) p.y += 0.001 * lift * smooth((-p.y - 0.083) / 0.052)
  }
  if (study && !mask) {
    const shorten = (sakura ? 3.4 : 7.8)*young
    for (const row of rows) for (const p of row)
      p.y += .001 * shorten * smooth((-p.y - .074)/.039)
  }
  const first = b.p.length
  b.skin(rows, (i, j) => pigment[j][i], complexion)
  // Preserve the modelled planes in three-quarter light. Only soften the
  // finest creases, with more smoothing on the coarse, mid-distance grid.
  if (mid) {
    const normal = V()
    for (let j = 0; j < levels.length; j++) {
      const y = levels[j]
      const w = section(y)[0]
      for (let i = 0; i <= n; i++) {
        const k = first + 3 * (j * (n + back) + i)
        const x = rows[j][i].x * 1000
        const ratio = x / w
        const blend = study ? (.57 + .135 * young - .16 * age) *
          smooth((y+121)/20) * smooth((54-y)/24) *
          (.51 + .49*smooth((abs(x)-5)/14)) * smooth((1-abs(ratio))/.145) :
          ((hi ? 0.34 : 0.48) - 0.1 * age) *
          smooth((y + 116) / 30) *
          smooth((48 - y) / 33) *
          (0.22 + 0.78 * smooth((abs(x) - 6) / 16)) *
          smooth((1 - abs(ratio)) / 0.085)
        if (blend === 0) continue
        normal
          .set(ratio * abs(ratio) * 1.14, 0.0039 * y, -Math.sqrt(Math.max(0, 1 - ratio * ratio)))
          .normalize()
        if (b.n[k + 2] > 0) normal.negate()
        normal.set(
          mix(b.n[k], normal.x, blend),
          mix(b.n[k + 1], normal.y, blend),
          mix(b.n[k + 2], normal.z, blend),
        )
        normal.normalize().toArray(b.n, k)
      }
    }
  }
  if (!mid) {
    if (street) distantFace(b, v, point, eyeX, eyeR, slope, seam, mask, hair)
    else if (study) {
      // At map distance spend a few triangles on the eye's silhouette.
      // Sharing the ends of the iris and the white keeps the two colours
      // together in profile, even on the coarsest grid.
      const ink = 0x191523
      for (const s of [-1, 1]) {
        const at = (u, y, d) => point(s * (eyeX + u * eyeR), y + slope * u, d)
        const h = Math.max(5, height * 0.53)
        const contour = [
          [-1, -0.26, -0.28], [-0.48, 0.57, -0.86], [-0.31, 0.69, -0.98],
          [0.19, 0.92, -0.92], [0.42, 0.97, -0.8], [1, 0.29, 0.27],
        ]
        const iris = tint(study.iris, portrait?.specialEye ? 0.89 : 0.78)
        const pupil = gaara || portrait?.specialEye === 'byakugan' ? iris : ink
        b.skin([0, 0.67, 1].map(t => contour.map(([u, top, bottom]) => at(u, mix(top, bottom, t) * h, 8.6))),
          (i, j) => i === 2 ? (j ? iris : pupil) : i === 1 || i === 3 ? iris : 0xf6e8df,
          lineMat, false, false)
        b.skin([0, 1].map(j => contour.map(([u, top]) =>
          at(u, h * top + (j ? -1 : 2 + 3 * (1 - u * u)), 9.7))), ink, lineMat, true, false)
        if (portrait?.liner)
          b.skin([0, 1].map(j => contour.map(([u, , bottom]) =>
            at(u, h * bottom - (j ? 3.8 : -0.5), 9.7))), portrait.liner, lineMat, true, false)
        if (!portrait?.bare)
          b.face(at(-1.06, 11, 5), at(-0.94, lee ? 28 : 17, 5), at(0.35, lee ? 34 : 24, 5),
            at(1.16, 20, 5), study.brow, lineMat)
        if (naruto)
          for (let j = 0; j < 3; j++) {
            const y = -24 - 14 * j
            b.tri(point(s * 36, y, 4), point(s * 66, y - 4 * j, 4), point(s * 65, y - 4 - 4 * j, 4), 0x40232a, lineMat)
          }
      }
      if (!mask) b.skin([0, 1].map(j => array(7, i => {
        const u = i / 3 - 1
        return point(u * mouthW, seam(u) - j * (1 + 2.45 * (1 - u * u)), 5.2)
      })), 0x48212a, lineMat, true, false)
    }
    if (!(portrait && mask)) return
  }
  // Sample the *finished* cheek or brow at the outer edge of a movable lid.
  // Sharing the lighting normal and pigment removes the bright border around
  // the eye in shade, including when a blink stretches the upper lid.
  function socket(p) {
    let j = 1
    while (j < rows.length - 1 && rows[j][0].y < p.y) j++
    const sample = (r) => {
      const row = rows[r]
      let i = 1
      while (i < n && row[i].x > p.x) i++
      const t = clamp((row[i - 1].x - p.x) / (row[i - 1].x - row[i].x))
      const k = first + 3 * (r * (n + back) + i)
      const normal = V().fromArray(b.n, k - 3).lerp(V().fromArray(b.n, k), t)
      return { normal, color: glaze(pigment[r][i - 1], pigment[r][i], t) }
    }
    const lo = sample(j - 1), hi = sample(j)
    const t = clamp((p.y - rows[j - 1][0].y) / (rows[j][0].y - rows[j - 1][0].y))
    return { normal: lo.normal.lerp(hi.normal, t).normalize(), color: glaze(lo.color, hi.color, t) }
  }
  b.blink = []
  b.cheer = []
  if (v.heroFace || (study && hi)) b.softGaze = []
  if (hi || teen || kid) b.gaze = []
  b.brows = []
  b.smile = []
  b.lips = []
  for (let s of mid ? [-1, 1] : []) {
    const splitSide = portrait?.specialEye === 'split' && s > 0
    const ear = splitSide ? 0x141621 : glaze(skin, cold ? 0x53778d : 0xdd7359, 0.28)
    // Turn the pinna out from the temple. The two grids follow the same
    // folded helix and recessed concha, even on a passing street figure.
    const rings = hi
      ? [[0.59, -12, 0.69], [0.9, -5, 0.86], [1, 3, 0.97], [0.96, 9, 1.01],
         [0.86, 13, 1.03], [0.76, 13.5, 0.98], [0.67, 9, 0.76], [0.56, 8, 0.79],
         [0.45, 10.5, 0.94], [0.34, 9, 0.83], [0.21, 6, 0.63], [0.001, 5, 0.56]]
      : [[0.59, -12, 0.7], [1, 3, 0.96], [0.76, 13.5, 1], [0.001, 7, 0.61]]
    const segments = hi ? 20 : 8
    function earPoint(a, radius, out) {
      const up = cos(a) * radius, rear = sin(a) * radius
      const clearance = mask ? 7 * smooth((0.89 - radius) / 0.61) : 0
      return mm(
        s * (wide + out + clearance + 7 * rear + 2.2 * up),
        -17 + 28 * up,
        2 + rear * (16.4 + 4.3 * up) + 4.3 * up - 5 * (1 - radius),
      )
    }
    b.skin(
      rings.map(([radius, out]) => array(segments, i => earPoint(TAU * i / segments, radius, out))),
      (i, j) => tint(ear, mix(rings[j][2], 0.92, smooth((-cos(TAU * i / segments) * rings[j][0] - 0.36) / 0.43))),
      skinMat,
    )
    if (hi) {
      const fold = array(13, (i) => earPoint(1.81 - i * 0.21, 0.49 + 0.09 * cos(i * 0.45), 11.6))
      b.pipe(fold, array(13, i => 0.00055 + 0.00168 * sin(PI * i / 12)), ear, skinMat, 5)
      b.pipe(
        [earPoint(-1.28, 0.62, 10), earPoint(-1.65, 0.43, 13), earPoint(-1.96, 0.61, 10)],
        [0.0013, 0.0033, 0.0011],
        tint(ear, 0.93),
        skinMat,
        6,
      )
      if (!study && slim && (k !== 4 || resident))
        b.ball(s * (wide + 5) * 0.001, -0.041, -0.002, 0.0042, 0.005, 0.004, bronze, METAL, 8)
    }
    const cols = hi ? (study ? 31 : 25) : 11
    const inner = (x) => (abs(x) - eyeX) / eyeR
    function eye(x) {
      const u = inner(x),
        a = Math.max(0, 1 - sq(u)),
        q = lids(u, s) + 0.72 * (1 - u * u)
      if (form) return eyelids(form, u, a, q, height)
      if (lee)
        return {
          top: q + height * a ** 0.51 * (0.445 - 0.013 * u),
          bottom: q - height * a ** 0.529 * (0.561 + 0.007 * u),
          a,
        }
      {
        // Opposing curves give a flat outer upper lid and a low, sharp
        // inner corner. Their endpoints are also the blink anchors.
        const t = clamp(0.5 + 0.5 * u)
        return {
          top: height * (0.5 - (1 - t) ** 3.19) - 3.25 * u,
          bottom: height * (t ** 3.65 - 0.5) - 3.25 * u,
          a,
        }
      }
    }
    function lens(x, y, d = 0) {
      const { top, bottom, a } = eye(x)
      const w = clamp((y - bottom) / (top - bottom + 0.000001))
      const z = mix(point(x, bottom).z, point(x, top).z, w)
      return V(0.001 * x, 0.001 * y, z - 0.001 * (1.18 + 1.13 * a + 2.44 * a * sin(w * PI) + d))
    }
    const eyeStart = b.p.length
    const xc = (i) => s * (eyeX + eyeR * ((i / (cols - 1)) * 2 - 1))
    b.skin(
      array(hi ? 7 : 4, (j) =>
        array(cols, (i) => {
          const x = xc(i),
            { top, bottom } = eye(x)
          return lens(x, mix(bottom, top, j / (hi ? 6 : 3)))
        }),
      ),
      (i, j) =>
        tint(
          splitSide ? 0x15141d : (portrait?.sclera ?? 0xfffdfb),
          1 -
            (study ? 0.46 : 0.29) * (j / (hi ? 6 : 3)) ** (study ? 2.1 : 3) -
            0.118 * sq((i / (cols - 1)) * 2 - 1),
        ),
      lineMat,
      true,
      false,
    )
    // Conforming iris rings are clipped to the opening, without a protruding sphere.
    const irisX = s * (eyeX - (study ? 1.03 : form.focus ? 1.95 : 1.55)),
      irisY =
        lids(-0.1, s) + (study ? .56 : 0) + (portrait?.irisLift ?? (teen ? 0.21 : form.heavy ? -1.11 : form.focus ? -0.72 : 0.68))
    const r = teen
      ? study.radius
      : study
        ? study.radius * (lee ? 1.41 : kid ? 1.262 : 1.199)
        : Math.min(eyeR - 6.64, (old ? 7.34 : slim ? 12.4 : 10.58) + 1.4 * seed(16))
    // A small local basis lets the hero move his irises over the curved cornea.
    // Upper and lower extremes are re-clipped to the lids, avoiding any overshoot.
    function glance(i, x, y) {
      if (!b.gaze) return
      function sample(x, y) {
        const { top, bottom } = eye(x)
        return lens(x, clamp(y, bottom, top))
      }
      const center = sample(x, y)
      b.gaze.push(i)
      for (const [dx, dy] of [
        [3.91, 0],
        [-3.91, 0],
        [0, 2.4],
        [0, -2.4],
      ]) {
        const d = sample(x + dx, y + dy).sub(center)
        b.gaze.push(d.x, d.y, d.z)
      }
    }
    const irisSteps = hi ? (study ? 48 : 36) : 10
    function irisPaint(i, j) {
      if (j < 2 || j >= (hi ? 6 : 4)) return 0x0d111e
      const a = i * TAU / irisSteps
      const dark = smooth((0.71 * cos(a) - 0.15 * sin(a) + 0.36) * 1.13)
      const flare = smooth(-1.3 * cos(a) - 0.28) * (j === 4 ? 1 : 0.46)
      const iris = glaze(study.iris, 0x11162d, 0.74 * dark)
      const light = naruto ? 0x76eeff : sakura ? 0xc3ffae : 0xb9cbe7
      const fleck = 0.054 * sin(a * 11) + 0.034 * sin(a * 19)
      return tint(
        glaze(iris, light, flare * (naruto || sakura ? 0.49 : 0.18)),
        (j === 2 ? 0.61 : j === 5 ? 0.81 : 1.08) + fleck,
      )
    }
    const snake = portrait?.specialEye === 'snake'
    const pattern =
      hi && portrait?.specialEye === 'rings'
        ? [0.001, 0.148, 0.194, 0.32, 0.36, 0.406, 0.46, 0.58, 0.63, 0.682, 0.78, 0.85, 0.89, 0.95, 1]
        : hi
          ? study && !portrait?.specialEye
            ? [0.001, 0.387, 0.437, 0.515, 0.706, 0.816, 0.893, 1]
            : [0.001, 0.326, 0.375, 0.545, 0.68, 0.823, 0.924, 1]
          : [0.001, 0.29, 0.41, 0.8, 1]
    b.skin(
      pattern.map((f, j) =>
        array(irisSteps, (i) => {
          const a = (i * TAU) / irisSteps,
            x = irisX + r * f * sin(a) * (snake && j < 3 ? 0.39 : 1),
            y = irisY + r * f * cos(a) * (snake && j < 3 ? 1.36 : 1),
            { top, bottom } = eye(x)
          glance(b.p.length + 3 * (j * irisSteps + i), x, y)
          return lens(x, clamp(y, bottom, top), study ? 0.74 : 0.54)
        }),
      ),
      (i, j) =>
        portrait?.specialEye
          ? castEye(portrait, s, i, j, irisSteps, hi)
          : study
            ? irisPaint(i, j)
            : j < 2
              ? 0x100e13
              : j >= (hi ? 6 : 4)
                ? 0x0d1523
                : tint(
                    glaze(
                      style.iris,
                      0x101833,
                      (street ? 0.76 : 0.52) * smooth(0.42 + 0.64 * cos((i * TAU) / irisSteps)),
                    ),
                    (street ? 1.12 : 1.033) -
                      (street ? 0.45 : 0.215) * cos((i * TAU) / irisSteps) +
                      0.093 * sin(i * 7.7) +
                      0.043 * sin(i * 1.72) -
                      (j === 2 ? 0.29 : j === 3 ? 0.094 : j === 5 ? 0.177 : 0),
                  ),
      lineMat,
    )
    if (hi && portrait?.specialEye === 'sharingan') {
      // Draw tapered tomoe in polar coordinates on the cornea itself.
      // Clip both edges to the eye opening and reuse the iris morph.
      for (let k = 0; k < 3; k++) {
        const start = b.p.length
        const rows = array(3, (j) =>
          array(13, (i) => {
            const t = i / 12
            const angle = (k * TAU) / 3 + t * 0.94 - 0.23
            const w = 0.21 * Math.sqrt(Math.max(0, 1 - sq(2 * t - 1))) * (1 - t) ** 1.52
            const radius = r * (0.55 + 0.31 * t ** 2 + (j - 1) * w)
            const x = irisX + radius * sin(angle),
              y = irisY + radius * cos(angle)
            const { bottom, top } = eye(x)
            glance(start + 3 * (j * 13 + i), x, y)
            return lens(x, clamp(y, bottom, top), 1.04)
          }),
        )
        b.skin(rows, 0x180f1b, lineMat, true, false)
      }
    }
    if ((hi || street) && v.character !== 'teuchi') {
      // One small reflection preserves the dark centre of Lee's eye and
      // Gaara's pupil-free iris. Recess each glint as the lid descends.
      const glints = leeOrGaara
        ? [[0.34 * r, 0.44 * r, (lee ? 0.145 : 0.098) * r]]
        : [[0.42 * r, Math.min(0.36 * r, 0.143 * height), r * (portrait?.specialEye ? 0.127 : street ? 0.22 : study ? Math.max(.142, form.glint * 1.56) : form.glint)]]
      if (hi && !portrait?.specialEye && r > 9 && height > 17) glints.push([-0.43 * r, -0.39 * r, (street ? 0.115 : study ? 0.092 : 0.063) * r])
      for (const [x, y, dot] of glints) {
        const start = b.p.length
        const p = lens(irisX + x, irisY + y, study ? 1.78 : 1.214)
        b.ball(
          p.x,
          p.y,
          p.z,
          dot * 0.001,
          dot * 0.001,
          dot * 0.00051,
          leeOrGaara ? 0xe7f5fa : 0xfff8de,
          lineMat,
          hi ? 8 : 5,
        )
        for (let j = start; j < b.p.length; j += 3) b.blink.push(j, 0, 0.0048)
        if (b.gaze) {
          // Every vertex of a catchlight moves as one: evaluate the local
          // corneal curvature once, then reuse the four directions.
          const index = b.gaze.length
          glance(start, irisX + x, irisY + y)
          const shift = b.gaze.slice(index + 1)
          for (let i = start + 3; i < b.p.length; i += 3) b.gaze.push(i, ...shift)
        }
      }
    }
    // A blink draws the upper lid down. A laugh draws the lower lid up.
    // The second track starts at the closed seam so it works through a
    // blink too, keeping the outer ink and waterline together.
    const cheerful = hi && study && !portrait?.liner && portrait?.specialEye !== 'split'
    const arc = (x, lo, up) => mix(lo, up, (v.heroFace ? .806 : .831) - .104 * inner(x))
    const lift = (i, start, end) => b.cheer.push(i, end.y - start.y, end.z - start.z)
    // The closed positions are stored as local offsets. The rolling lid remains
    // in front of the cornea for the whole motion, including half blinks.
    for (const topEdge of [true, false]) {
      const dir = topEdge ? 1 : -1
      const steps = hi ? 5 : 3
      function lid(i, j, closed, laughing = false) {
        const x = xc(i),
          { top, bottom, a } = eye(x)
        const edge = topEdge ? top : bottom,
          end =
            edge +
            dir *
              (gaara ? (topEdge ? 4.15 : 3.22) * (0.44 + 0.56 * a) : (topEdge ? 8.21 : 6.8) * (0.3 + 0.7 * a))
        const f = j / (steps - 1),
          anchor = laughing ? arc(x, bottom, top) : mix(bottom, top, 0.18)
        const y = mix(closed ? anchor : edge, end, f)
        const lip = lens(x, edge, 1.04)
        const p = point(x, y, (topEdge ? 1.2 : 0.73) * sin(f * PI) * a)
        p.z = mix(closed ? lens(x, anchor, 2.56 * a + 1.51).z : lip.z, p.z, f)
        if (closed) p.z -= (naruto && !teen ? 0.0065 : 0.0081) * a * sin(f * PI)
        return p
      }
      const start = b.p.length
      const lidRows = array(steps, (j) => array(cols, (i) => lid(i, j, false)))
      const join = !splitSide && !portrait?.liner && lidRows[steps - 1].map(socket)
      b.skin(
        lidRows,
        (i, j) =>
          join
            ? tint(join[i].color, 1 - (topEdge ? 0.17 : 0.07) * (1 - j / (steps - 1)))
            : tint(splitSide ? 0x161723 : portrait.liner, 0.861 + (0.108 * j) / (steps - 1)),
        join ? complexion : lineMat,
        true,
        false,
      )
      if (join)
        for (let j = 0; j < steps; j++)
          for (let i = 0; i < cols; i++) {
            const k = start + 3 * (j * cols + i)
            const normal = V(7.7 * b.p[k], -dir * 0.18, -1).normalize()
            normal.lerp(join[i].normal, j / (steps - 1)).normalize().toArray(b.n, k)
          }
      function follow(pos, i, j, count) {
        const p = lidRows[j][i], q = lid(i, j, true)
        const raised = cheerful && lid(i, j, true, true)
        for (let k = pos; k < pos + 3 * count; k += 3) {
          b.blink.push(k, q.y - p.y, q.z - p.z)
          if (raised) lift(k, q, raised)
        }
      }
      if (hi)
        for (let j = 0; j < steps - 1; j++)
          for (let i = 0; i < cols; i++) follow(start + 3 * (j * cols + i), i, j, 1)
      const offset = b.p.length
      const segments = hi ? 5 : 4
      b.pipe(
        lidRows[0],
        array(cols, (i) => {
          const u = i / (cols - 1)
          if (lee)
            return topEdge
              ? 0.00062 + (0.00061 + 0.00095 * u) * sin(PI * u) ** 0.63
              : 0.00029 + 0.00039 * sin(PI * u)
          if (gaara) return 0.00064 + (topEdge ? 0.00132 : 0.00069) * sin(PI * u) ** 0.43
          const width = topEdge ? (slim ? 0.00138 : 0.00106) + 0.00156 * u : form.focus ? 0.000565 : 0.00034
          return (study && topEdge ? 0.00031 : 0.00021) + (study ? (topEdge ? 1.18 : 1.08) : street && topEdge ? 1.2 : 1) * form.lash * width * sin(PI * u) ** 0.521
        }),
        study && !topEdge && !gaara ? glaze(0x19131b, skin, .21) : 0x19131b,
        lineMat,
        segments,
      )
      if (hi)
        for (let i = 0; i < cols; i++) follow(offset + 3 * i * segments, i, 0, segments)
    }
    if (lee && hi) {
      // Three short lower lashes in the close-up on sheet 460. Anchor
      // their roots to the wet line, including during squints.
      for (const f of [0.44, 0.68, 0.84]) {
        const x = s * (eyeX + f * eyeR)
        const { top, bottom } = eye(x)
        const root = lens(x, bottom, 1.25)
        const end = lens(x, mix(bottom, top, 0.18), 1.94)
        const raised = cheerful && lens(x, arc(x, bottom, top), 1.94)
        const tip = point(x + s * (1.45 + f * 3.1), bottom - 5.41 + 2.93 * f, 1.48)
        const start = b.p.length
        b.pipe([root, root.clone().lerp(tip, 0.55), tip], [0.00091, 0.00094, 0.00028], 0x231b23, lineMat, 5)
        for (let j = start; j < b.p.length; j += 3) {
          b.blink.push(j, end.y - root.y, end.z - root.z)
          if (raised) lift(j, end, raised)
        }
      }
    }
    if (sakura && hi) {
      // A tiny tapered outer lash follows the lid, including the blink.
      for (let lash = 0; lash < 2; lash++) {
        const x = s * (eyeX + eyeR * (0.81 + lash * 0.136))
        const { top, bottom } = eye(x)
        const p = lens(x, top, 1.58)
        const distance = (top - mix(bottom, top, 0.18)) * 0.001
        const raised = (arc(x, bottom, top) - top) * 0.001 + distance
        const base = b.p.length
        b.pipe(
          [
            p,
            p.clone().add(V(s * 0.003, 0.0015, 0)),
            p.clone().add(V(s * 0.006, 0.0048 - 0.0013 * lash, 0.0003)),
          ],
          [0.00154, 0.00103, 0.00008],
          0x351e22,
          lineMat,
          5,
        )
        for (let j = base; j < b.p.length; j += 3) {
          b.blink.push(j, -distance, -0.001)
          if (cheerful) b.cheer.push(j, raised, 0)
        }
      }
    }
    if (hi && study && form && !portrait?.liner) {
      // Extend the outer stroke beyond the eye as a pointed brush flick.
      // Carry every point on the moving lid to its matching blink anchor.
      const rail = array(7, (i) => {
        const u = 0.49 + 0.51 * i / 6
        const x = s * (eyeX + u * eyeR)
        const { top, bottom } = eye(x)
        const p = lens(x, top, 1.51)
        const end = lens(x, mix(bottom, top, 0.18), 1.51)
        const raised = cheerful && lens(x, arc(x, bottom, top), 1.51)
        return { p, end, raised, w: (0.6 + 2.6 * sin(PI * (0.2 + i / 12))) * form.lash }
      })
      const tip = point(s * (eyeX + eyeR + (slim ? 6.3 : 4.15)), slope + (form.heavy ? 1.6 : 4.68), 1.46)
      rail.push({ p: tip, end: tip, w: 0.06 })
      const start = b.p.length
      b.skin([0, 1].map(j => rail.map(({p, w}) => p.clone().add(V(0, (j - 0.31) * w * 0.00123, -0.00046)))),
        0x1a121e, lineMat, true, false)
      for (let j = 0; j < 2; j++) rail.forEach(({p, end, raised}, i) => {
        const k = start + 3 * (j * rail.length + i)
        b.blink.push(k, end.y - p.y, end.z - p.z)
        if (raised) lift(k, end, raised)
      })
    }
    if (hi && form && !portrait?.liner) {
      const line = array(cols, (i) => {
        const x = xc(i),
          { top } = eye(x)
        const arch = sin((i * PI) / (cols - 1))
        return point(x, top + 2.7 + (form.heavy ? 4.3 : 2.08) * arch, 1.17)
      })
      b.pipe(
        line,
        array(cols, (i) => 0.000042 + (form.heavy ? 0.00096 : study ? 0.00075 : 0.00053) * sin((i * PI) / (cols - 1))),
        tint(skin, form.focus ? 0.486 : 0.609),
        lineMat,
        4,
      )
    }
    if (hi && !splitSide && v.character !== 'teuchi') {
      // The moist rim of the lower lid is a narrow tapered ribbon. Its
      // endpoints follow the same blink anchor as the lash line.
      const rail = array(17, (i) => {
        const f = 0.24 + (0.71 * i) / 16,
          x = s * (eyeX + eyeR * (2 * f - 1))
        const { top, bottom } = eye(x)
        const p = lens(x, bottom, study ? 1.18 : 1.31)
        // Keep the reflection inside the eye, clear of the lower ink stroke.
        if (study) p.y += .00119 * sin(PI * f)
        const close = lens(x, mix(bottom, top, 0.18), 1.53)
        return { p, close, raised: cheerful && lens(x, arc(x, bottom, top), 1.53) }
      })
      const start = b.p.length
      b.pipe(
        rail.map((r) => r.p),
        array(17, (i) => 0.000105 + 0.00038 * sin((PI * i) / 16)),
        glaze(skin, 0xfffcf6, study ? .72 : .52),
        lineMat,
        4,
      )
      rail.forEach(({ p, close, raised }, i) => {
        for (let l = 0; l < 4; l++) {
          const k = start + 3 * (i * 4 + l)
          b.blink.push(k, close.y - p.y, close.z - p.z)
          if (raised) lift(k, close, raised)
        }
      })
      if (!portrait?.liner && !lee) {
        const trail = array(14, (i) => {
          const f = 0.08 + (0.84 * i) / 13,
            x = s * (eyeX + eyeR * (2 * f - 1))
          return point(x, eye(x).bottom - 3.67 - 1.2 * sin(PI * f), 0.46)
        })
        b.pipe(
          trail,
          array(14, (i) => 0.00006 + (study ? 0.00067 : 0.00062) * bone * sin((PI * i) / 13)),
          glaze(skin, cold ? 0x1f3145 : 0x623536, study ? .31 : .39),
          lineMat,
          4,
        )
      }
    }
    // Tapered brows with a raised arch. The inner head of each brow follows the glabella.
    const brow = splitSide ? 0x191a24 : (study?.brow ?? (old ? 0x675349 : tint(hair, 0.732)))
    function browPoint(f, t) {
      if (lee) {
        const arch = 12.6 + 17.4 * f + 2.45 * sin(f * PI)
        const width = (15.8 + 4.67 * sin(PI * f)) * (1 - f ** 3.55)
        const x = 11.3 + 56.9 * f - 6.3 * t
        return point(s * x, arch + t * width - 2.48 * f ** 5, 2.09 + 2.8 * (1 - 4 * t * t))
      }
      if (portrait) {
        const [rise, incline, arch, weight] = portrait.arch
        const y =
          rise +
          form.brow +
          (incline + form.tail) * f +
          (arch + 1) * sin(f * PI) -
          (form.focus ? 1.8 : 3.74) * f ** 6 +
          0.52 * s * form.smirk * (1 - f)
        const h = weight * (form.focus || form.heavy ? 1.23 : 1.13) * (1 - f ** 3.42) * (0.93 + 0.25 * sin(PI * f))
        return point(
          s * (11.4 + (55 + form.width) * f + (form.focus ? -3 : 1.75) * t),
          y + h * t,
          1.68 + 2.11 * (1 - 4 * t * t),
        )
      }
      if (teen) {
        const y = 10.2 + 13.5 * f + 2.41 * sin(f * PI) - .81 * s * (1 - f)
        return point(
          s * (8.3 + 56 * f - 2.54 * t),
          y + t * (5.34 + 1.56 * sin(f * PI)) * (1 - f ** 3.61),
          1.31 + 2 * (1 - 4 * t * t),
        )
      }
      if (sakura) {
        const y = 12.8 + 10.91 * f + 2.85 * sin(f * PI) - 1.35 * s * (1 - f)
        const weight = (4.15 + 1.9 * sin(PI * f)) * (1 - f ** 3.25)
        return point(s * (11.7 + 48 * f + 2.46 * t), y + t * weight, 1.26 + 1.28 * (1 - 4 * t * t))
      }
      if (study) {
        const y =
          (sasuke ? 7.16 : v.kid ? 10.2 : 8.1) +
          (naruto ? 13.7 : 12.4) * f +
          2.49 * sin(f * PI)
        const height = (sasuke ? 6.55 : 7.18) * (1 - f ** 3)
        return point(s * (10.3 + 52.7 * f + 2.7 * t), y + t * height, 1.38 + 1.79 * (1 - 4 * t * t))
      }
      const y =
        (ninja ? 8.7 : old ? 15 : 16) +
        3.58 * seed(17) +
        (old ? -4 : ninja ? 13.85 : 5.82) * f +
        (2.12 + 4.92 * seed(18)) * sin(PI * f) +
        1.81 * sin(id + s) * f
      const width = (street ? 1.18 : 1) * (slim ? 4.5 : old ? 8.77 : 6.25) * (1 - f ** 3.6) * (0.887 + 0.31 * sin(PI * f))
      return point(s * ((street ? 11.7 : 14.3) + 52.7 * f + 2.7 * t), y + t * width, 1.58 + 1.6 * (1 - 4 * t * t))
    }
    const arches = hi ? 17 : 7,
      browStart = b.p.length
    if (!portrait?.bare)
      b.skin(
        array(hi ? 4 : 2, (j) => array(arches, (i) => browPoint(i / (arches - 1), j / (hi ? 3 : 1) - 0.5))),
        (i, j) =>
          glaze(
            brow,
            skin,
            lee
              ? 0.027 + 0.053 * (j === 3)
              : (i === 0 ? 0.22 : 0.04) + 0.132 * (j === 3) + 0.079 * sin(3.2 * i),
          ),
        lineMat,
        true,
        false,
      )
    if (hi && !portrait?.bare) {
      // Alternate short roots and long tapered hairs within the eyebrow.
      for (let j = 0; j < 16; j++) {
        const f = 0.011 + j * 0.051,
          z = rnd(j * 2.7 + id)
        const rail = array(4, (l) => {
          if (!lee) {
            const p = browPoint(f + l * (0.013 + 0.023 * z), -0.36 + ((0.78 + 0.18 * z) * l) / 3)
            p.z -= 0.00059
            p.y += 0.00109 * z * (l / 3) ** 2
            return p
          }
          const p = browPoint(f + l * (0.018 + 0.031 * z), -0.39 + (0.89 * l) / 3)
          p.z -= 0.0007
          p.y += 0.00231 * z * (l / 3) ** 2
          return p
        })
        b.pipe(rail, [0.00013, 0.00061, 0.00048, 0.00007], tint(brow, 0.68 + 0.58 * z), lineMat, 4)
      }
    }
    // Signed displacement over the forehead, fading at the temple.
    if (hi)
      for (let i = browStart; i < b.p.length; i += 3) {
        const x = b.p[i] * 1000,
          y = b.p[i + 1] * 1000
        const dy = (ninja ? 5.15 : 6.17) * (1 - 0.68 * smooth((abs(x) - 19) / 57))
        const dz = point(x, y + dy).z - point(x, y).z
        b.brows.push(i, 0.001 * dy, dz)
      }
    if (hi && study && !v.heroFace && !gaara) {
      // Unwind the resting angle of the eyebrows in a smile or a moment
      // of sadness. The eyelid, iris, lash and glint move as one surface.
      // Keep painted sockets and asymmetric markings aligned with the face.
      const rise = clamp(lee ? 15 : (portrait ? portrait.arch[1] + form.tail : sakura ? 10 : 12), 0, 17)
      const slant = cheerful && !portrait?.mask ? clamp(slope + (slim ? 1.96 : .94),0,5.1) : 0
      for (let i=slant ? eyeStart : browStart; i<b.p.length; i+=3) {
        const x=b.p[i]*1000, y=b.p[i+1]*1000
        const dy=i < browStart ? -slant*.92*clamp(inner(x),-1,1) :
          rise*(.35-.94*smooth((abs(x)-11)/53))
        b.softGaze.push(i,dy*.001,point(x,y+dy).z-point(x,y).z-(i<browStart?0:.0016))
      }
    }
    if (v.heroFace) {
      // The play model has a fixed fighting stare. When listening or hurt,
      // level the sockets and relax the outer brow under the headband.
      // Carry the lash, cornea and iris together along the face surface.
      for (let i=eyeStart; i<b.p.length; i+=3) {
        const x = b.p[i]*1000, y = b.p[i+1]*1000, u = clamp(inner(x),-1,1)
        const dy = i < browStart ? -5.2*u : 3.85 - 13.1*smooth((Math.abs(x)-8)/58)
        const offset = i < browStart ? 0 : .00195
        b.softGaze.push(i,dy*.001,point(x,y+dy).z-point(x,y).z-offset)
      }
    }
    if (hi && slim) {
      // Outer flicks are attached to the top lid's last few samples.
      for (let f of [0, 0.056]) {
        const x = s * (eyeX + eyeR * (0.91 - f)),
          a = eye(x)
        const root = lens(x, a.top, 1.73),
          tip = point(x + s * (f ? 5.53 : 7.6), a.top + (f ? 4.21 : 3.74), 1.47)
        const start = b.p.length
        b.pipe(
          [root, root.clone().lerp(tip, 0.51), tip],
          [0.00159, 0.00133, 0.00016],
          style?.detail === 'liner' ? 0x411427 : 0x21181f,
          lineMat,
          5,
        )
        const lid = lens(x, mix(a.bottom, a.top, 0.18), 1.96)
        const raised = cheerful && lens(x, arc(x, a.bottom, a.top), 1.96)
        for (let i = start; i < b.p.length; i += 3) {
          b.blink.push(i, lid.y - root.y, lid.z - root.z)
          if (raised) lift(i, lid, raised)
        }
      }
    }
    if (hi && study && !mask && !portrait?.liner && (sakura || sasuke || v.character === 'hinata' || form?.heavy)) {
      // Short strokes on the side plane of the cheek. These are warm on
      // the softer portraits and follow the eye bag on the tired ones.
      const warm = sakura || v.character === 'hinata'
      const shade = glaze(skin, warm ? 0xc6534c : 0x633333, warm ? 0.58 : 0.36)
      for (let j = 0; j < (warm ? 4 : 2); j++) {
        const x = 43 + 4.1 * j, y = -18.3 + j * 0.65 + (warm ? -2.2 : 1.7)
        const length = (warm ? 3 : 6) * (1 - j * 0.13)
        b.pipe([point(s * x, y, 0.81), point(s * (x + length * 0.47), y + 2.27, 0.88),
          point(s * (x + length), y + 3.84, 0.83)], [0.00012, 0.00061, 0.00007], shade, lineMat, 4)
      }
    }
    if (hi && old) {
      b.pipe(
        [point(s * 23, -11, 1), point(s * 41, -14, 1), point(s * 57, -8, 1)],
        [0.00023, 0.00076, 0.00028],
        0x773f32,
        lineMat,
        4,
      )
    }
  }
  if (portrait && mid) castPaint(b, v, portrait, point, section)
  if (naruto) {
    // Each stroke follows the cheekbone, ending well before the side plane.
    const n = hi ? 19 : 7
    if (v.heroFace) b.cheekMarks = []
    for (const s of [-1, 1]) {
      for (let i=0; i<3; i++) {
        const start = b.p.length
        const rows = array(3, j => array(n, l => {
          const t = l/(n-1), arch = sin(PI*t)
          const u = mix(36.8 - 1.15*i, 72.2 - 4.1*i, t)
          const x = s * u
          const curve = (teen ? 1.88 : 1.54) * arch * (1 - .36*i)
          const line = -25.4 - 11.6*i + (4.87 - 5.37*i) * t + curve
          const width = (.12 + (1.52 - .12*i) * arch ** .67) * (.93 + .14*t)
          const y = line + (j-1)*width
          const bias = 1.03 + .36*arch
          const p = point(x,y,bias)
          if (v.heroFace) {
            const up = (1.05 + .42*i) * (1 - .72*t)
            const q = point(x,y+up,bias)
            b.cheekMarks.push(start + 3*(j*n+l), q.y-p.y, q.z-p.z)
          }
          return p
        }))
        b.skin(rows, (l,j) => {
          const s = sin(PI*l/(n-1))
          return glaze(0x754136,0x331b20,(j===1?.93:.67)*s**.34)
        }, lineMat,true,false)
      }
    }
  }
  if (hi && style) {
    const detail = style.detail
    const stripe = (x, y, u, w, r, color, arc = 0) => {
      const m = v.host ? 6 : 10
      b.pipe(
        array(m + 1, (i) => point(mix(x, u, i / m), mix(y, w, i / m) + arc * sin((PI * i) / m), 0.88)),
        array(m + 1, (i) => 0.000064 + 0.001 * r * sin((i * PI) / m) ** 0.63),
        color,
        skinMat,
        4,
      )
    }
    const contour = glaze(skin, 0x522729, 0.57)
    for (let s of [-1, 1]) {
      if (age > 0.63) {
        stripe(s * 31, -15, s * 60, -9, 0.82, contour, -3.6)
        stripe(s * 62, -4, s * 69, -11, 0.67, contour, 1.9)
        stripe(s * 18, -48, s * 39, -79, 0.91, contour, 3.8)
        stripe(s * 14, -48, s * 21, -50, 0.65, contour, -0.45)
        stripe(s * 7, 23, s * 11, 35, 0.76, contour, -0.37)
        stripe(s * 52, -26, s * 62, -21, 0.46, contour, -1.62)
      }
      if (detail === 'stubble') {
        for (let i = 0; i < 32; i += v.host ? 3 : 1) {
          const x = s * (7 + seed(16 + i) * 53),
            y = -79 - seed(278 + i) * 26 + abs(x) * 0.32
          if (abs(x) < section(y)[0] - 4) stripe(x, y, x - s * 1.52, y - 2.95, 0.45, tint(hair, 1.39))
        }
      }
      if (detail === 'freckles')
        for (let i = 0; i < 31; i++) {
          const x = s * (12 + 53 * seed(23 + i * s)),
            y = -21 - (13 + seed(31 + i) * 4) * seed(i * 9 + s)
          const p = point(x, y, 0.59),
            r = 0.0004 + 0.00071 * seed(i + s)
          b.ball(p.x, p.y, p.z, r, r, r * 0.742, glaze(skin, 0x6a2a27, 0.621), skinMat, 5)
        }
      if (detail === 'paint') {
        const col = id === 32 ? 0x2d2736 : 0x9f2736
        const base = id === 21 ? 34 : 49
        for (let j = 0; j < 2; j++) {
          stripe(
            s * (base + 14),
            -14 - 6 * j,
            s * (base - 9 + 5 * j),
            -31 - 7 * j,
            2.79 - j * 0.66,
            col,
            -1.99,
          )
        }
      }
      if (detail === 'glasses') {
        const round = old ? 22 : 17,
          metal = old ? bronze : 0x492f32
        const at = (a) => mm(s * (eyeX + 30 * cos(a)), -4 + round * sin(a), -120 + 5 * cos(a))
        const half = v.host ? 9 : 16
        const rim = array(2 * half + 1, (i) => at((i * PI) / half))
        b.pipe(rim, 0.00189, metal, leather, 6)
        b.pipe(
          rim.slice(2, v.host ? 7 : 12).map((p) => p.clone().add(V(0, 0.00063, -0.00165))),
          0.00048,
          0xeed6aa,
          METAL,
          5,
        )
        b.pipe(
          [at(0), mm(86 * s, 0, -103), mm(s * 96, 2, -33), mm(s * 91, -9, 4)],
          [0.00259, 0.0031, 0.0022, 0.0027],
          metal,
          leather,
          5,
        )
        b.pipe([at(PI), mm(s * 7, 1, -127), mm(0, 2, -127)], 0.00169, metal, leather, 6)
        b.ball(0.001 * s * (eyeX + 31), -0.004, -0.115, 0.00321, 0.00321, 0.00321, bronze, METAL, 7)
      }
      if (detail === 'bells') {
        const x = s * 0.093
        b.pipe([V(x, -0.037, -0.014), V(x * 1.1, -0.068, -0.017)], 0.00158, bronze, METAL)
        b.ball(x, -0.041, -0.015, 0.005, 0.006, 0.005, 0xa33738, leather, 8)
        b.ball(x * 1.1, -0.07, -0.017, 0.006, 0.01, 0.006, v.obi, CLOTH, 9)
      }
    }
    if (detail === 'scar') {
      if (resident === 4) {
        stripe(43, 27, 51, 13, 1.05, 0xdcad86)
        stripe(53, -6, 57, -19, 1.11, 0xd3a27d)
      } else {
        const s = id === 0 ? -1 : 1
        stripe(-66 * s, -20, -34 * s, -46, 1.35, 0xe3b995)
        stripe(-50 * s, -37, -59 * s, -32, 0.75, 0xe3b995)
        stripe(-66 * s, -23, -34 * s, -49, 0.76, contour)
      }
    }
    if (detail === 'mole') {
      const p = point(id % 2 ? 54 : -56, -17, 0.61)
      b.ball(p.x, p.y, p.z, 0.00174, 0.00188, 0.00131, 0x422523, skinMat, 7)
    }
  }
  if (!mask) {
    const strokeStart = b.p.length
    // The lip and nose are ink strokes, with the corners lifted by the expression.
    const n = hi ? 23 : 9
    if (!v.heroFace && !study) b.pipe(
      array(n, (i) => {
        const f = (2 * i) / (n - 1) - 1
        return point(mouthW * f, seam(f), teen ? 1.38 : 0.87)
      }),
      array(
        n,
        (i) =>
          0.00014 +
          (leeOrGaara ? 0.00078 : slim ? 0.00067 : 0.00073 + 0.000041 * form.bridge) *
            sin((PI * i) / (n - 1)) ** 0.439,
      ),
      leeOrGaara ? 0x512528 : cold ? 0x281d2c : slim ? 0x56212a : 0x431d22,
      lineMat,
      5,
    )
    if (hi && v.heroFace) {
      // One continuous strip from the upper contour to the lower lip.
      // It closes to the line of the mouth. The ends taper with both
      // edges on the same point, even when the head is seen in profile.
      const cols = b.mouthCols = 33
      const depths = [0,.082,.117,.24,.286,.41,.46,.66,.82,.88,.92,1]
      const ink = 0x462025
      const grin = [ink,ink,0xe7baa1,0xffedd7,0xfff9e9,0xfffaed,0xfffaed,0xfff7e6,0xffebce,0xc88671,ink,ink]
      const laugh = [ink,ink,0xffebce,0xfffcf0,0xfffbed,0xffe6d1,0x531822,0x702433,0xcb625b,0xbb534c,0x712533,ink]
      const spoken = [ink,ink,0xffe6cf,0xfff4e4,0x501922,0x461925,0x501c2b,0x712737,0xb45351,0xa4474a,0x66252c,ink]
      const start = b.p.length
      b.voice = []
      b.grinColor = []
      b.laughColor = []
      b.voiceColor = []
      const mouth = depths.map((t, j) => array(cols, i => {
        const f = 2*i/(cols-1)-1, edge = abs(f)
        const reach = 1 - f*f
        const x = f * mouthW
        const y = mouthY + (teen ? 2.45 : 3.65)*f*f - .47*f
        const line = 2.26 * reach ** .47
        const bias = 1.85 + .66 * reach
        // Keep the contour at least an ink stroke deep on quiet syllables.
        const rim = .92*(clamp((t-.05)/.10) + clamp((t-.85)/.1)) + .16*t
        const base = point(x, y + .5*line*(1-rim), bias)
        const teeth = point(x, y + (2.12 - 12.6*t) * reach ** .79, bias+.45)
        const voice = point(x, y + (2.57 - 17.2*t) * reach ** .86, bias+.72)
        const index = start + (j*cols+i)*3
        b.lips.push(index, teeth.y-base.y, teeth.z-base.z)
        b.voice.push(index, voice.y-base.y, voice.z-base.z)
        const light = 1 - smooth((edge-.69)/.29)
        b.grinColor.push(glaze(ink,grin[j],light))
        b.laughColor.push(glaze(ink,laugh[j],light))
        b.voiceColor.push(glaze(ink,spoken[j],light))
        return base
      }))
      b.skin(mouth,ink,lineMat,true,false)
    }
    // One surface carries the upper stroke, teeth, tongue and lower edge.
    // Close the interior rows to a hairline at rest. The contour and the
    // corners then stay attached through a vowel or a three-quarter view.
    if (!v.heroFace && study) {
      const cols = fangs ? (shark ? 41 : 33) : hi ? 25 : 11
      const lips = cold ? 0x372738 : slim ? 0x692638 : 0x54232e
      const enamel = cold ? 0xd9e1eb : 0xffe6d3
      const colors = [lips, 0x4a1724, enamel, enamel, 0x521925, 0x581d2d, 0x8c3549, 0xca646a, 0x963747, lips]
      const cuts = fangs ? [0,.072,.113,.226,.261,.58,.68,.827,.93,1]
        : [0,.055,.091,.294,.35,.58,.68,.827,.93,1]
      // An O narrows the opening and almost covers the upper incisors.
      const rounded = [0,.078,.099,.112,.129,.56,.67,.814,.92,1]
      const width = mouthW * (fangs ? .92 : .959)
      const curve = .5 * (seam(-1) + seam(1)) - seam(0)
      const brighten = clamp(5.2 - .53 * curve, 2.45, 6.4)
      const lower = clamp(3.55 + .72 * curve, 2.05, 7.4)
      const start = b.p.length
      // Render closed mouths with the same silhouette on the middle mesh.
      const contour = array(cols, i => {
        const u = 2*i/(cols-1)-1
        const reach = 1-u*u
        const x = width*u
        const y = seam(u) - .38*curve*u*u
        const line = .075 + (hi ? 1.66 : 2.1)*reach**.39
        const depth = (hi ? 1.55 : 2.21) + .42*reach
        return {x, y, reach, line, depth, gap:reach**.79}
      })
      const rows = hi || fangs ? cuts : [0,1]
      if (hi) b.speechShape = { start, end:start + 3*cols*rows.length, lower:lower/brighten, round:[], enamel:fangs ? 0 : cols }
      const band = rows.map((t,j) => contour.map(({x,y,reach,line,depth,gap},i) => {
        const index = start + 3*(j*cols+i)
        const edge = j===0 ? .56 : j===rows.length-1 ? -.44 : .017*(.5-t)
        // The two jagged smiles have short cusps anchored to the upper
        // gum. The tips recede towards the corners with the same envelope.
        const tooth = fangs && (j===3 || j===4) ? .26*(1-abs(i%4-2)*.5) : 0
        const contact = fangs ? gap*(1.22-7.4*(t+tooth)) : 0
        const rest = point(x,y + line*edge + contact,depth)
        if (hi) {
          const jaw = fangs ? 19 : 16.9
          const drop = jaw*t + 7.4*tooth - 3.04
          const open = point(x,y-gap*drop,depth + .91*gap)
          const narrow = point(.53*x,y + line*edge + contact,depth+.67)
          const shape = fangs ? t : rounded[j]
          const round = point(.53*x,y - reach**.58*(jaw*shape + 7.4*tooth - 3.8),depth + 1.74)
          const lift = brighten * (.83*(1-reach) + .17*(1-reach)**2) - .56
          b.lips.push(index, open.y-rest.y, open.z-rest.z)
          b.smile.push(index, .001*lift, point(x,y+lift).z-point(x,y).z)
          b.speechShape.round.push(narrow.x-rest.x, round.y-open.y, narrow.z-rest.z, round.z-open.z)
        }
        return rest
      }))
      b.skin(band,(i,j)=>{
        const fade = 1-smooth((abs(2*i/(cols-1)-1)-.56)/.42)
        return hi || fangs ? glaze(lips,colors[j],fade) : lips
      },lineMat,true,false)
    }
    const lowerLip = b.p.length
    if (hi && !v.heroFace && !study) {
      b.pipe(
        array(13, (i) =>
          point(
            11 * (i / 6 - 1),
            seam((i / 6) * 0.35 - 0.35) - (fangs ? 18 : 7.03) - 0.64 * sin((PI * i) / 12),
            0.45,
          ),
        ),
        array(13, (i) => 0.00012 + 0.000695 * sin((PI * i) / 12)),
        tint(skin, 0.665),
        lineMat,
        5,
      )
    }
    if (hi && !study && !kid && !v.heroFace) {
      // The corners stay on the original smile. The lower lip follows the
      // cheek profile as the mouth opens during each line of dialogue.
      const apertureStart = b.p.length
      for (let j = lowerLip; j < apertureStart; j += 3) {
        const x = b.p[j] * 1000,
          y = b.p[j + 1] * 1000
        const slide = point(x, y - 10.3).z - point(x, y).z
        b.lips.push(j, -0.0103, slide)
      }
      const speech = [0, 2.64, 3.3, 4.2, 6.31, 9.5, 11.4]
      const mouth = array(speech.length, (j) =>
        array(n, (i) => {
          const f = (2 * i) / (n - 1) - 1
          const base = point(mouthW * f, seam(f) - 0.03 * j, 1.21)
          const open = point(mouthW * f, seam(f) - speech[j] * (1 - f * f), 1.55)
          b.lips.push(b.p.length + (j * n + i) * 3, open.y - base.y, open.z - base.z)
          return base
        }),
      )
      b.skin(
        mouth,
        (i, j) => {
          const enamel = 1 - smooth((abs((2 * i) / (n - 1) - 1) - 0.4) / 0.4)
          return j < 2
            ? glaze(0x37151b, 0xf2dad1, enamel * (j ? 0.83 : 0.44))
            : [0x35131b, 0x32121d, 0x501923, 0x993c46, 0x33151b][j - 2]
        },
        lineMat,
        true,
        false,
      )
    }
    if (hi && (v.heroFace || !study))
      for (let j = strokeStart; j < b.p.length; j += 3) {
        const x = b.p[j] * 1000,
          y = b.p[j + 1] * 1000
        const span = v.heroFace ? 3.16 : 2.46
        const dy = span * clamp(abs(x) / mouthW) ** 1.92 - 0.32
        b.smile.push(j, dy * 0.001, point(x, y + dy).z - point(x, y).z)
      }
    if (v.heroFace) {
      // Draw the lip stroke, cheek hooks and oral strip in together for
      // rounded vowels. Follow the surface through the change of width.
      b.roundLip = []
      for (let j = strokeStart; j < b.p.length; j += 3) {
        const x = b.p[j] * 1000, y = b.p[j+1] * 1000, to = .72 * x
        b.roundLip.push(j, .001 * (to - x), point(to,y).z - point(x,y).z - .00081)
      }
    }
    if (hi && form) {
      // The tip itself is part of the continuous mesh. Keep only the
      // tapered openings below the alar wings, and a short reflected edge.
      const tip = 36.84 * length
      for (const s of [-1, 1]) {
        const opening = array(8, (i) => {
          const f = i / 7
          if (study) return point(s * (2.32 + 5.4 * f) * breadth, -tip - .64 + 1.12 * f + .36 * sin(PI * f), .67)
          return point(s * (3 + 6.32 * f) * breadth, -tip - 0.49 + 0.95 * sin(PI * f) + 0.61 * f, 0.81)
        })
        b.pipe(
          opening,
          array(8, (i) => 0.000069 + (0.00048 + 0.000102 * form.bridge) * sin((PI * i) / 7)),
          glaze(skin, cold ? 0x232e41 : 0x5c312a, study ? .54 : .83),
          lineMat,
          5,
        )
      }
      if (!cold && age < 0.61) {
        const edge = array(9, (i) =>
          point(-1.29 + (0.88 * i) / 8, -tip + 3.1 + (i / 8) * (study ? 5.2 : 10.71) * length, 0.62),
        )
        b.pipe(
          edge,
          array(9, (i) => 0.000075 + 0.00061 * sin((PI * i) / 8)),
          glaze(skin, 0xffeddb, study ? .45 : .65),
          lineMat,
          4,
        )
      }
    }
  }
  if (whiskers) {
    const beard = master ? 0x716963 : old ? tint(hair, 0.89) : tint(hair, 1.23)
    for (let s of [-1, 1])
      for (let i = 0; i < (hi ? 9 : 3); i++) {
        let f = i / (hi ? 8 : 2),
          q = rnd(i + id + s)
        b.pipe(
          [
            point(s * (2 + 3 * f), -51 - 4 * f, 2),
            point(s * (10 + 6 * f), -54 - 4 * f, 6),
            point(s * (18 + 8 * f), -59 - 7 * f, 6),
            point(s * (33 - 5 * f), -72 - 9 * f, 3),
            mm(s * (40 - 7 * f), old && !master ? -94 + 10 * q : -78 + 9 * q, -103 + 11 * f),
          ],
          [0.002, 0.005, 0.0045, 0.0029, 0.0001],
          tint(beard, 0.7 + 0.64 * q),
          hairMat,
          hi ? 5 : 4,
        )
        if (old && !master) {
          b.pipe(
            [
              point(s * 17 * f, -79 - 3 * f, 2),
              point(s * 15 * f, -87 + 4 * f, 6),
              mm(s * (10 * f - 2 * q), -103 + 9 * f, -119),
            ],
            [0.003, 0.004, 0.0002],
            tint(beard, 0.8 + 0.48 * q),
            hairMat,
            hi ? 5 : 4,
          )
        } else {
          b.pipe(
            [
              point(s * (master ? 63 : 48) * f, -84 + (master ? 22 : 5) * f, 2),
              point(s * (master ? 57 : 39) * f, -99 + (master ? 20 : 8) * f, 3),
              point(s * (master ? 48 : 30) * f, -109 + (master ? 16 : 7) * f, 5),
              mm(s * (27 * f + 2 * q), -119 + 7 * f, -109 + 12 * f),
              mm(s * (20 * f - 3 * q), (master ? -139 : -132) + 15 * f + 8 * q, -109 + 9 * f),
            ],
            [0.003, 0.009, 0.009, 0.007, 0.00032],
            tint(beard, 0.72 + 0.66 * q),
            hairMat,
            hi ? 5 : 4,
          )
        }
      }
  }
  if (mask) {
    const begin = b.p.length
    faceCover(b, v)
    if (hi)
      for (let j = begin; j < b.p.length; j += 3) {
        const f = G(b.p[j], 0.047) * G(b.p[j + 1] + 0.077, 0.042) * smooth((-b.p[j + 2] - 0.054) / 0.038)
        if (f > 0.001) b.lips.push(j, -0.0052 * f, -0.00283 * f)
      }
  }
}
function locks(b, v) {
  if (v.legend) return castHair(b, v, headProfile(v.character), protector)
  if (studies[v.character]) return signatureHair(b, v)
  const start = b.p.length
  const { obi, mid, hi, k, ninja, id, resident } = v
  const { hair, cut, fringe, detail } = design(v)
  if (v.street) {
    streetLocks(b, v, { hair, cut, fringe, detail })
    headgear(b, v, detail, hi ? 32 : mid ? 14 : 8)
    streetHair(b, v, start, detail)
    return
  }
  const bun = cut === 'bun' || cut === 'twins',
    twins = cut === 'twins'
  const long = cut === 'long',
    bob = cut === 'bob',
    braid = cut === 'braid'
  const tail = cut === 'tail' || braid,
    trim = cut === 'crop',
    crest = cut === 'crest'
  const n = hi ? 32 : mid ? 14 : 8,
    side = resident === 1 || resident === 6 || id % 3 === 2 ? -1 : 1
  // Closed scalp under the strands. The edge rises at the temples and drops at the nape.
  const cap = [
    [-0.057, 0.042, 0.024, 0, 0.055],
    [-0.029, 0.089, 0.092, 0, 0.031],
    [0.023, 0.095, 0.114, 0, 0.013],
    [0.073, 0.099, 0.12, 0, 0.009],
    [0.114, 0.078, 0.099, 0, 0.009],
    [0.136, 0.045, 0.054, 0, 0.019],
    [0.143, 0.011, 0.014, 0, 0.021],
  ]
  b.lathe(
    0,
    0,
    0,
    cap,
    (i, j) => tint(hair, 0.84 + 0.151 * sin(i * 2.39 - j * 0.68)),
    hairMat,
    n,
    (p, a, j) => {
      p.y += ([0.052, 0.046, 0.017, 0.004][j] || 0) * (1 - cos(a))
    },
  )
  let serial = 0
  const brush = hairBrush(b, v, hair)
  // Village guides are in the head frame and grow radially away from
  // the skull. Convert them to the same viewing axes as the portraits.
  const guide = ([x, y, z]) => [-x, y, -z]
  function lock(a, c, d, e, width, fine = false, color = hair) {
    const q = rnd(id * 173 + serial++ * 3.1)
    brush(
      guide(a),
      guide(c),
      guide(d),
      guide(e),
      width,
      null,
      tint(color, 0.96 + 0.17 * q),
      fine ? 0.54 : 0.47,
    )
  }
  // Wisps on visible ridges split at slightly different heights from the main lock.
  function wave(a, c, d, e, w, color = hair) {
    lock(a, c, d, e, w, false, color)
    if (!hi) return
    for (let i = 0; i < 2; i++) {
      const s = i === 0 ? 1 : -1,
        q = rnd(serial + id * 13)
      const off = (p, f) => [
        p[0] + s * w * f * (0.47 + 0.48 * q),
        p[1] + w * f * 0.43,
        p[2] + Math.sign(p[2]) * w * f * 0.52,
      ]
      const end = off(e, 0.183)
      end[1] += (q - 0.5) * w * 1.12
      lock(a, off(c, 0.638), off(d, 1.05), end, w * (0.068 + 0.078 * q), true, tint(color, 1.23))
    }
  }
  if (mid) {
    const count = hi ? 21 : 11
    for (let i = 0; i < count; i++) {
      const f = i / (count - 1),
        a = (f - 0.5) * 3.94,
        x = sin(a),
        z = cos(a),
        q = rnd(i + id + 3)
      const y = trim ? -62 : ninja ? -86 : long ? -250 : bob ? -141 : -98
      const w = 23 + q * 8
      if (bun || tail) {
        lock(
          [79 * x, -22 - 35 * z, 96 * z + 16],
          [117 * x, 54, 149 * z + 19],
          [78 * x, 103 + 24 * z, 130 * z + 71],
          [7 * x, 121, 99],
          w,
        )
      } else {
        let drift = (ninja ? 1 : 0.5) * (0.35 - q) * 29
        lock(
          [18 * x, 119, 19 + 41 * z],
          [111 * x, 131 + 14 * q, 147 * z + 11],
          [x * (long ? 127 : 117), long ? -131 : bob ? -49 : 31, 150 * z + 24],
          [
            x * (long ? 121 : trim ? 86 : bob ? 111 : 104) + drift,
            y + (long ? 74 : 61) * q + 62 * clamp(-z),
            z * (long ? 126 : trim ? 88 : 115) + (long ? 61 : 27) + q * 23,
          ],
          w,
        )
      }
    }
    if (hi) {
      // Break the silhouette at the nape, where the crown meets loose ends.
      for (let i = 0; i < 11; i++) {
        const a = (i / 10 - 0.5) * 2.65,
          x = sin(a),
          z = cos(a),
          q = rnd(i + id + 7)
        const endY = (long ? -212 : trim ? -49 : -71) - 26 * q
        lock(
          [x * 24, 113, 63],
          [123 * x, 94, 152 * z + 17],
          [x * 119, 2, 152 * z + 23],
          [x * (trim ? 92 : 118) + 19 * q - 9, endY + 36 * x * x, 30 + z * (long ? 124 : 69) + 26 * q],
          9 + 7 * q,
        )
      }
    }
    for (let s of [-1, 1]) {
      const accent = resident === 2 ? 0xa9a399 : hair
      const bottom = trim ? -29 : bun ? -92 : long ? -153 : bob ? -131 : tail ? -78 : -45
      // Overlap along the part, hiding the scalp even in profile.
      for (let i = 0; i < (hi ? 6 : 3); i++) {
        const f = i / (hi ? 5 : 2),
          q = rnd(i + s + id * 3)
        if (tail || bun)
          lock(
            [s * (70 + 11 * f), 36 + 26 * f, -71 + 11 * f],
            [s * (123 - 45 * f), 89 + 76 * f, -33],
            [s * (94 - 46 * f), 112 + 56 * f, 48],
            [s * (19 + 8 * f), 111 + 11 * f, 126],
            15 + 6 * q,
          )
        else
          lock(
            [s * 6, 117, 6],
            [s * (54 + 11 * q), 156, -96 + 151 * f],
            [s * 133, 99, -109 + 226 * f],
            [s * 98, 5 + 26 * q, -60 + 135 * f],
            17 + 4 * q,
          )
      }
      const count = hi ? 5 : 2
      for (let i = 0; i < count; i++) {
        let f = i / (count - 1),
          q = rnd(s + i * 3 + id)
        lock(
          [s * 54, 97, 16],
          [s * 117, 93, -85 + 85 * f],
          [s * 97, 3, -74 + 72 * f],
          [s * (86 + 14 * f + 11 * q), bottom + q * 45, -69 + 91 * f + 14 * q],
          12 + 6 * q,
          false,
          accent,
        )
      }
      wave(
        [55 * s, 101, -22],
        [96 * s, 87, -85],
        [84 * s, 19, -83],
        [(trim ? 78 : 94) * s, bottom + 9 + 12 * s, -54],
        trim ? 9 : 13,
        accent,
      )
    }
    // The hairline and the fall around the face are specific to each occupation.
    if (ninja || k === 6) {
      const short = trim
      const spike = crest
      const count = hi ? 13 : 6
      for (let i = 0; i < count; i++) {
        let u = (2 * i) / (count - 1) - 1,
          q = rnd(i * 3 + id * 31),
          x = 87 * u
        const sweep = (short ? -1 : 1) * side * (18 + 22 * q)
        const endY = spike
          ? 157 + 39 * q - 53 * u * u
          : tail
            ? 123 + 15 * q
            : short
              ? 102 + 26 * q
              : 117 + 38 * q - 24 * u * u
        lock(
          [x, 66, -89 + 35 * u * u],
          [x * 1.05, 123 + 15 * q - 23 * u * u, -116 + 38 * u * u],
          [x * 0.811 + sweep * 0.82, 161 + 12 * q - 31 * u * u, -64],
          [tail ? 8 * u : x + sweep, endY, tail ? 101 : short ? 84 : 15 + 84 * q],
          12 + 11 * q,
        )
      }
      if (crest) {
        for (let i = 0; i < 8; i++) {
          const f = (i / 7) * 2 - 1,
            q = rnd(17 * i + id)
          wave(
            [54 * f, 96, -14],
            [104 * f, 142, -77],
            [112 * f, 175 - 46 * f * f, -33],
            [120 * f + side * (24 - 22 * q), 162 + 57 * q - 83 * f * f, 14 + 51 * q],
            22 + 7 * q,
          )
        }
      }
      if (fringe === 'part' || fringe === 'curtain' || fringe === 'short') {
        for (let s of [-1, 1]) {
          const part = side * 17
          wave([part, 102, -48], [s * 73, 151, -124], [s * 108, 84, -116], [s * 84, bob ? -111 : 12, -73], 26)
          wave(
            [part, 119, -35],
            [s * 62, 149, -151],
            [s * 88, 93, -131],
            [s * 73, fringe === 'short' ? 58 : 11, -103],
            17,
          )
          wave([part, 114, -39], [s * 46, 157, -116], [s * 82, 131, -106], [s * 109, 106, -53], 23)
          if (fringe === 'curtain')
            wave([part, 109, -41], [s * 47, 152, -123], [s * 41, 107, -145], [s * 56, 48, -133], 13)
        }
      } else if (!short) {
        wave(
          [-31 * side, 117, -34],
          [-28 * side, 168, -114],
          [72 * side, 129, -143],
          [76 * side, 19, -104],
          19,
        )
        wave([-15 * side, 125, -15], [51 * side, 164, -92], [109 * side, 86, -123], [95 * side, -6, -82], 13)
        wave(
          [-14 * side, 114, -48],
          [-35 * side, 133, -118],
          [-79 * side, 97, -125],
          [-83 * side, 33, -94],
          14,
        )
        wave([9 * side, 121, -54], [15 * side, 135, -118], [39 * side, 96, -149], [48 * side, 54, -129], 10)
        if (!tail) {
          wave(
            [-42 * side, 121, -37],
            [-20 * side, 168, -101],
            [84 * side, 189, -47],
            [119 * side, 105, 63],
            20,
          )
          wave(
            [62 * side, 85, -28],
            [68 * side, 151, -94],
            [-17 * side, 177, -92],
            [-71 * side, 134, -32],
            22,
          )
          wave(
            [-37 * side, 83, -49],
            [-71 * side, 128, -112],
            [-119 * side, 96, -71],
            [-131 * side, 37, 5],
            19,
          )
          wave(
            [34 * side, 113, -32],
            [79 * side, 139, -103],
            [111 * side, 76, -88],
            [109 * side, -18, -47],
            17,
          )
          wave(
            [33 * side, 110, -32],
            [29 * side, 113, -124],
            [-42 * side, 136, -139],
            [-57 * side, 58, -119],
            13,
          )
        }
      } else {
        wave([63 * side, 105, -32], [39 * side, 154, -98], [-63 * side, 161, -149], [-89 * side, 39, -92], 24)
        wave([53 * side, 123, -11], [-9 * side, 189, -27], [-91 * side, 144, -92], [-101 * side, 12, -43], 20)
        if (resident === 4) wave([-66, 82, -38], [-92, 172, -58], [42, 179, 3], [79, 179, 123], 23)
      }
    } else if (fringe === 'recede' || detail === 'hat') {
      // Receding temples expose the forehead and the lines above the eyes.
      for (let s of [-1, 1]) {
        wave([s * 11, 102, -35], [s * 65, 118, -116], [s * 115, 54, -94], [s * 90, -6, -41], 24)
        wave([s * 22, 94, -73], [s * 86, 149, -67], [s * 116, 92, 16], [s * 91, 41, 46], 19)
      }
      if (k === 3) wave([-52, 77, -75], [-17, 129, -121], [78, 141, -87], [87, 58, -33], 24)
    } else if (fringe === 'curtain' || fringe === 'short') {
      // A side-swept fringe, with a second layer of much finer, curling ends.
      const count = hi ? 10 : 6
      for (let i = 0; i < count; i++) {
        const f = i / (count - 1),
          x = 184 * f - 92,
          q = rnd(id + i)
        const drift = side * (fringe === 'short' ? 17 : 32)
        const curl = fringe === 'curtain' ? 1 : 0
        wave(
          [x * 0.4 - side * 17, 126, 6],
          [x - drift, 164, -111],
          [x + drift + side * 7 * q, 81, -155 + 31 * (2 * f - 1) ** 2],
          [
            x + drift * 0.36 + 12 * q - 5,
            24 + 29 * q - 48 * (2 * f - 1) ** 4 - 13 * curl,
            -115 + 34 * (2 * f - 1) ** 2,
          ],
          16 + q * 7,
        )
      }
      wave([-26, 124, -27], [-87, 129, -79], [-105, 14, -112], [-85, -77, -66], 19)
      wave([-17, 128, -23], [32, 143, -138], [104, 82, -142], [91, -42, -84], 19)
      wave([-6, 124, -21], [34, 127, -131], [63, 81, -146], [61, 12, -112], 10)
    } else {
      const part = side * (fringe === 'part' ? 10 : 46)
      if (fringe === 'sweep') {
        wave(
          [part, 93, -41],
          [part + 24 * side, 149, -156],
          [-51 * side, 99, -155],
          [-90 * side, -27, -85],
          29,
        )
        wave(
          [part, 85, -51],
          [part + 4 * side, 142, -153],
          [-74 * side, 67, -147],
          [-88 * side, -68, -41],
          23,
        )
        wave(
          [part, 106, -33],
          [part - 12 * side, 148, -148],
          [-41 * side, 90, -161],
          [-79 * side, 23, -122],
          16,
        )
      }
      for (let s of [-1, 1]) {
        wave([part, 89, -68], [part + s * 44, 145, -124], [s * 122, 86, -145], [s * 89, 12, -61], 28)
        wave([part, 92, -77], [part + s * 39, 128, -158], [s * 115, 13, -115], [s * 79, -92, -47], 17)
        wave([part, 112, -41], [s * 83, 181, -42], [s * 127, 103, -71], [s * 96, 32, 1], 24)
        wave(
          [part, 99, -59],
          [s * 81, 133, -127],
          [s * 91, 17, -96],
          [s * 101, k === 1 ? -82 : -147, -29],
          12,
        )
        wave([part, 102, -51], [s * 46, 163, -114], [s * 97, 124, -97], [s * 102, 22, -42], 17)
      }
    }
  }
  if (twins) {
    for (let s of [-1, 1]) {
      const x = 0.091 * s
      b.ball(x, 0.112, 0.053, 0.054, 0.058, 0.056, hair, hairMat, hi ? 16 : 7)
      if (mid) {
        for (let i = 0; i < 9; i++) {
          const t = (i * TAU) / 9
          lock(
            [84 * s, 78, 43],
            [85 * s + 93 * sin(t), 91, 58 + 102 * cos(t)],
            [91 * s + 44 * sin(t), 183, 43 + 74 * cos(t)],
            [97 * s, 154, 47],
            16,
          )
        }
        b.place(x, 0.087, 0.039, [0, 0.15, s * 0.38], () => rim(b, 0, 0.052, 0.059, 0.014, obi, n))
        arc(
          b,
          [
            [0.115 * s, 0.105, -0.003],
            [0.156 * s, 0.089, -0.018],
            [0.117 * s, 0.076, -0.023],
            [0.133 * s, 0.057, -0.021],
          ],
          0.0057,
          obi,
        )
        arc(
          b,
          [
            [0.138 * s, 0.088, -0.022],
            [0.148 * s, 0.039, -0.021],
            [0.129 * s, -0.013, -0.012],
          ],
          0.0033,
          obi,
        )
        b.ball(0.128 * s, -0.014, -0.012, 0.008, 0.009, 0.008, bronze, METAL, 8)
      }
    }
  } else if (bun) {
    const r = k === 3 ? 0.048 : k === 1 ? 0.061 : 0.074
    b.ball(0, 0.134, 0.092, r, 0.053, r * 0.97, hair, hairMat, hi ? 16 : 8)
    b.place(0, 0.115, 0.083, 0, () => rim(b, 0, r, 0.067, 0.017, obi, n))
    if (hi) {
      for (let i = 0; i < 12; i++) {
        const a = (i * TAU) / 12
        lock(
          [0, 105, 73],
          [122 * sin(a), 143, 90 + 116 * cos(a)],
          [42 * sin(a), 217, 87 + 66 * cos(a)],
          [0, 177, 73],
          14,
        )
      }
      arc(
        b,
        [
          [-0.131, 0.174, 0.059],
          [0.112, 0.107, 0.079],
        ],
        0.0031,
        bronze,
        METAL,
      )
      b.ball(-0.132, 0.174, 0.059, 0.011, 0.011, 0.011, obi, CLOTH, 10)
      if (k !== 3)
        for (let f = 0; f < (k === 1 ? 3 : 2); f++) {
          let x = 0.093 + 0.008 * cos(f * 3),
            y = 0.106 - 0.021 * f,
            z = -0.051 + 0.034 * f
          for (let j = 0; j < 5; j++) {
            let a = (j * TAU) / 5
            b.ball(
              x + 0.012 * cos(a),
              y + 0.012 * sin(a),
              z,
              0.009,
              0.009,
              0.007,
              f === 0 ? 0xf9d9c6 : 0xaa272f,
              CLOTH,
              6,
            )
          }
          b.ball(x, y, z - 0.007, 0.007, 0.007, 0.006, bronze, METAL, 6)
        }
    }
  } else if (braid) {
    // Three strands trade places while the plait drops over one shoulder.
    const axis = (f) =>
      V(side * (0.069 + 0.066 * sin(f * 2.44)), 0.079 - 0.314 * f, 0.091 - 0.242 * f ** 1.25)
    for (let k = 0; k < 3; k++) {
      const count = hi ? 61 : mid ? 21 : 8
      const points = array(count, (i) => {
        const f = i / (count - 1),
          a = 2.094 * k + 26 * f
        return axis(f).add(V((0.015 - 0.006 * f) * sin(a), -0.004 * cos(a), 0.014 * cos(a)))
      })
      b.pipe(
        points,
        array(count, (i) => 0.0154 - (0.0066 * i) / (count - 1)),
        tint(hair, 1.05 + 0.19 * k),
        hairMat,
        hi ? 7 : 4,
      )
    }
    const p = axis(1)
    b.ball(p.x, p.y, p.z, 0.026, 0.014, 0.024, obi, CLOTH, 9)
    b.pipe([p, axis(1.05), axis(1.15)], [0.016, 0.023, 0.001], hair, hairMat, hi ? 8 : 4)
    if (mid)
      for (let s of [-1, 1]) {
        wave([s * 53, 84, 53], [s * 105, 73, 137], [s * 108, 12, 164], [74 * side, 15, 95], 29)
        wave([s * 57, 34, 11], [s * 131, 33, 96], [s * 75, -67, 134], [74 * side, 43, 91], 30)
      }
  } else if (tail) {
    const reach = resident === 1 ? 241 : resident === 3 ? 132 : resident === 5 ? 163 : 199
    b.ball(0, 0.106, 0.129, 0.054, 0.052, 0.054, hair, hairMat, hi ? 14 : 7)
    b.place(0, 0.111, 0.126, [1.15, 0, 0], () => rim(b, 0, 0.062, 0.059, 0.029, obi, n))
    if (mid) {
      const count = hi ? 15 : 6
      for (let i = 0; i < count; i++) {
        const a = (i * TAU) / count,
          q = rnd(i + id)
        lock(
          [21 * sin(a), 122, 135 + 21 * cos(a)],
          [99 * sin(a), 228 + 35 * q, 197 + 69 * cos(a)],
          [72 * sin(a), 27, 306 + 61 * cos(a)],
          [52 * sin(a) + 31 * side, -reach + 97 * q, 177 + 59 * cos(a)],
          21 + 5 * q,
        )
      }
    }
  } else if (long) {
    b.lathe(
      0,
      0,
      0,
      [
        [-0.183, 0.041, 0.018, 0, 0.109],
        [-0.111, 0.089, 0.041, 0, 0.1],
        [0.01, 0.094, 0.084, 0, 0.07],
        [0.073, 0.089, 0.084, 0, 0.063],
      ],
      tint(hair, 0.63),
      hairMat,
      hi ? 16 : 8,
    )
    if (mid)
      for (let s of [-1, 1]) {
        wave([s * 74, 66, 34], [s * 142, -30, 39], [s * 79, -154, -79], [s * 117, -252, -113], 24)
        wave([s * 81, 81, 18], [s * 119, -89, -114], [s * 141, -152, -21], [s * 83, -216, -88], 14)
      }
  }
  headgear(b, v, detail, n)
}
// Headbands and travelling hats fit over every cut.
function headgear(b, v, detail, n) {
  const { obi, mid, hi, k, ninja } = v
  if (ninja || (k === 6 && !v.street)) {
    b.lathe(
      0,
      0,
      0,
      [
        [0.034, 0.105, 0.124],
        [0.059, 0.11, 0.128],
        [0.087, 0.105, 0.123],
      ],
      k === 6 ? obi : ink,
      CLOTH,
      n,
      (p, a) => (p.y += 0.004 * sin(3 * a)),
    )
    if (ninja && mid) {
      let plate = array(3, (j) =>
        array(13, (i) => {
          const t = i / 6 - 1
          return V(0.074 * t, 0.058 + 0.021 * (j - 1), -0.131 + 0.028 * t * t)
        }),
      )
      b.skin(plate, 0xa9aba8, METAL, true, false)
      if (hi) {
        for (const row of [plate[0], plate[2]]) b.pipe(row, 0.00166, 0x191824, skinMat, 5)
        for (let s of [-1, 1])
          for (let f of [-1, 1])
            b.ball(0.059 * s, 0.058 + 0.012 * f, -0.114, 0.0029, 0.0029, 0.0029, ink, METAL, 6)
        b.pipe(
          array(25, (i) =>
            V(0.014 * sin(i * 0.36) * (1 - i / 29), 0.058 + 0.014 * cos(i * 0.36) * (1 - i / 29), -0.132),
          ),
          0.0016,
          ink,
          leather,
          5,
        )
        arc(
          b,
          [
            [0, 0.072, -0.131],
            [-0.016, 0.071, -0.131],
            [-0.023, 0.059, -0.129],
            [0, 0.049, -0.132],
          ],
          0.0013,
          ink,
          leather,
          5,
        )
      }
    }
  }
  if (detail === 'hat') {
    b.place(0, 0.068, 0.018, [0.097, 0, -0.054], () => {
      const r = 0.258,
        n = hi ? 42 : mid ? 20 : 10
      b.lathe(
        0,
        0,
        0,
        [
          [0, r],
          [0.012, r],
          [0.12, 0.071],
          [0.14, 0.026],
        ],
        (i, j) => (j === 0 ? 0x543d27 : tint(0xcc9b5b, 0.91 + 0.08 * sin(i * 2.7))),
        CLOTH,
        n,
      )
      if (hi) {
        for (let i = 0; i < 32; i++) {
          let a = (i * TAU) / 32
          arc(
            b,
            [
              [0.028 * sin(a), 0.139, 0.028 * cos(a)],
              [0.073 * sin(a), 0.122, 0.073 * cos(a)],
              [r * sin(a), 0.013, r * cos(a)],
            ],
            0.0025,
            0x765034,
            leather,
            4,
          )
        }
        rim(b, 0.016, 0.252, 0.252, 0.005, 0x8c562b, n)
      }
    })
    if (mid)
      for (let s of [-1, 1])
        if (v.street) {
          // A soft cord that follows the cheek down to a knot under the chin.
          const cord = course([
            [s * 0.127, 0.072, 0.022],
            [s * 0.107, -0.01, -0.02],
            [s * 0.081, -0.07, -0.056],
            [s * 0.045, -0.112, -0.076],
            [0, -0.13, -0.078],
          ])
          b.pipe(along(hi ? 23 : v.host ? 15 : 7, (t) => V(...cord(t))), 0.0027, hide, leather, hi ? 6 : 4)
        } else
          arc(
            b,
            [
              [s * 0.127, 0.072, 0.022],
              [s * 0.08, -0.06, -0.061],
              [0, -0.132, -0.08],
            ],
            0.003,
            hide,
          )
  }
}

export { face, locks }
// The guides are expressed in portrait coordinates, positive depth towards
// the viewer. Keep the hairlines, ties and forehead plates in the same frame.
function signatureHair(b, v) {
  const { character, hi, mid } = v
  const naruto = character === 'naruto',
    sakura = character === 'sakura'
  const hair = naruto ? (v.kid ? 0xf8c135 : v.teen ? 0xffc634 : 0xf4b949) : sakura ? 0xf3a2b3 : 0x1e2334
  const n = hi ? 36 : mid ? 18 : 10
  const P = (x, y, z) => mm(-x, y, -z)
  // A solid cap underneath the overlapping sheets closes the rear of the head.
  const cap = [
    [-0.054, 0.049, 0.043, 0, 0.051],
    [-0.031, 0.087, 0.104, 0, 0.036],
    [0.025, 0.098, 0.126, 0, 0.016],
    [0.076, 0.103, 0.124, 0, 0.009],
    [0.117, 0.089, 0.111, 0, 0.014],
    [0.146, 0.053, 0.077, 0, 0.014],
    [0.153, 0.014, 0.028, 0, 0.013],
  ]
  if (sakura) {
    // Keep the side profile rounded beneath the band, including the
    // transition into the short hair at the back of the head.
    cap.splice(
      4,
      3,
      [0.098, 0.094, 0.118, 0, 0.011],
      [0.117, 0.08, 0.105, 0, 0.015],
      [0.132, 0.064, 0.088, 0, 0.017],
      [0.143, 0.049, 0.066, 0, 0.019],
      [0.15, 0.034, 0.047, 0, 0.019],
      [0.154, 0.018, 0.024, 0, 0.019],
      [0.155, 0.002, 0.003, 0, 0.019],
    )
  }
  b.lathe(
    0,
    0,
    0,
    cap,
    (i, j) => tint(hair, 0.76 + 0.047 * sin(i * 1.52 + j)),
    hairMat,
    n,
    (p, a, j) => {
      p.y += ([0.068, 0.056, 0.031, 0.013][j] || 0) * (1 - cos(a))
      if (naruto && j < 5) {
        p.z += 0.008
        p.x *= 0.979
      }
      if (sakura) {
        if (j === 2) p.y += 0.011 * smooth(-cos(a))
        if (j >= 2 && j <= 4) p.z += (j === 2 ? 0.046 : 0.051) * smooth(-cos(a))
      }
    },
  )
  const brush = hairBrush(b, v, hair)
  function blade(a, c, d, e, w, normal = [0, 0, 1], shade = 1, thickness = 0.5) {
    // Separate the upper silhouette from the short locks on the band.
    // Keep roots in place so the swept blades still close over the cap.
    if (v.teen) {
      const trim = ([x, y, z]) => [
        x * 0.946,
        y > 123 ? 123 + (y - 123) * 1.16 : y,
        z < -98 ? -98 + (z + 98) * 0.76 : z,
      ]
      const tip = trim(e)
      brush(trim(a), trim(c), trim(d), tip, w * 0.89, normal, tint(hair, shade), thickness * 0.82)
      return
    }
    brush(a, c, d, e, w, normal, tint(hair, shade), thickness)
  }
  if (naruto) {
    // The points form three broken arcs around the head. Front and rear
    // arcs start against opposite edges of the cloth so the forehead plate
    // and the knot remain visible when the head turns.
    const rays = [
      [-143, 59, 33],
      [-175, 106, 19],
      [-148, 155, 29],
      [-141, 197, -14],
      [-72, 196, 18],
      [-32, 235, -9],
      [9, 198, 15],
      [64, 231, -34],
      [101, 182, 24],
      [162, 175, -8],
      [162, 115, 3],
      [144, 71, 23],
    ]
    for (let i = 0; i < rays.length; i++) {
      const [x, y, z] = rays[i],
        a = x / 149,
        h = (y - 92) / 127
      blade(
        [25 * a, 87, 2],
        [64 * a, 104 + 36 * h, 19],
        [x * 0.75 - 6, 111 + 66 * h, 25 + z * 0.5],
        [x, y, z],
        31 + 9 * rnd(i),
        [0, 0, 1],
        0.91 + 0.1 * rnd(27 + i),
        0.84,
      )
    }
    for (let s of [-1, 1]) {
      // The short points below the cloth frame the ears. Their exposed
      // edges follow the cheek rather than reaching into the eye sockets.
      blade([75 * s, 49, 26], [100 * s, 26, 34], [96 * s, -8, 41], [84 * s, -31, 51], 15, [s, 0, 0.6], 0.95)
      blade([48 * s, 41, -48], [93 * s, 22, -68], [96 * s, -34, -56], [89 * s, -66, -33], 26, [s, 0, 0], 0.89)
      blade(
        [42 * s, 105, 11],
        [88 * s, 157, 41],
        [111 * s, 115, 59],
        [141 * s, 83, 49],
        33,
        [s * 0.5, 0, 1],
        1,
        0.84,
      )
      blade([48 * s, 111, 21], [89 * s, 131, 46], [116 * s, 123, 80], [152 * s, 84, 44], 30, [s * 0.3, 0, 1])
      blade(
        [32 * s, 108, -16],
        [84 * s, 143, -46],
        [123 * s, 149, -61],
        [164 * s, 131, -74],
        36,
        [s, 0.8, 0],
        0.97,
        0.81,
      )
      blade(
        [51 * s, 94, -15],
        [101 * s, 107, -28],
        [133 * s, 92, -62],
        [148 * s, 60, -109],
        33,
        [s, 0.6, -0.2],
        0.93,
        0.69,
      )
      if (mid) {
        blade(
          [35 * s, 112, 6],
          [69 * s, 136, 88],
          [110 * s, 150, 88],
          [147 * s, 133, 16],
          32,
          [s, 0.49, 0.85],
          0.96,
          0.77,
        )
        blade(
          [31 * s, 109, 49],
          [68 * s, 153, 94],
          [115 * s, 103, 78],
          [140 * s, 69, 46],
          26,
          [s * 0.58, 0.36, 1],
          1,
          0.71,
        )
        blade([21 * s, 116, -41], [61 * s, 142, -43], [108 * s, 168, -65], [126 * s, 191, -84], 32, [
          s,
          0.42,
          0.48,
        ])
        blade(
          [49 * s, 96, -54],
          [93 * s, 133, -91],
          [109 * s, 112, -103],
          [139 * s, 103, -131],
          17,
          [s, 0.47, 0],
          0.94,
        )
        blade(
          [47 * s, 93, 24],
          [88 * s, 106, 79],
          [119 * s, 91, 83],
          [144 * s, 56, 49],
          14,
          [s * 0.37, 0, 1],
          1.03,
        )
      }
    }
    if (mid) {
      // The fringe is laid over, never threaded through, the curved
      // metal plate. The younger cut drops a little farther at the brow.
      const dip = v.kid ? 21 : 0
      for (const [x, y, z, w, root] of [
        [-121, 61, 70, 21, -61],
        [-97, 43, 90, 24, -36],
        [-68, 69 - dip, 116, 22, -18],
        [-33, 93 - dip, 134, 14, -12],
        [39, 81 - dip, 132, 17, 9],
        [76, 42 - dip, 113, 24, 20],
        [99, 71, 88, 20, 38],
        [133, 63, 63, 20, 49],
      ]) {
        blade(
          [root, 119, 43],
          [root, 177 - Math.abs(root) / 3, 126 - Math.abs(root) * 0.45],
          [x * 0.69, 124 - Math.abs(root) * 0.41, z + 22],
          [x, y, z],
          w,
          [x * 0.0035, 0, 1],
          1.05,
          0.49,
        )
      }
      // Broken points either side of the part, with a second layer seen
      // from behind. Outer tips fork away from the heavy central locks.
      for (const [x, y, z, from, width] of [
        [-132, 148, 105, -55, 11], [-103, 187, 98, -44, 13],
        [-13, 184, 136, 6, 12], [13, 155, 141, 1, 9],
        [92, 161, 98, 42, 13], [114, 94, 92, 59, 9],
        [-90, 62, 115, -50, 8], [60, 73, 129, 35, 7],
      ]) {
        const rise = y > 115
        blade([from, 113, 81], [from, 135, 125 - abs(from) * .32],
          [x * .79, rise ? y - 22 : y + 34, z + 15], [x, y, z],
          width, [x * .004, .18, 1], rise ? 1.09 : .94, .42)
      }
      for (const s of [-1, 1]) {
        blade([37*s, 82, -64], [56*s, 158, -143], [87*s, 172, -139],
          [108*s, 171 + 14*s, -134], 25, [s*.38,.3,-1], 1.02, .59)
        blade([12*s, 100, -61], [24*s, 126, -147], [22*s, 175, -124],
          [31*s, 206 - 17*s, -113], 23, [s*.24,.3,-1], 1.08, .53)
        blade([24*s, 79, -75], [26*s, 89, -164], [61*s, 111, -128],
          [93*s, 131 + 12*s, -151], 20, [s*.36,.1,-1], .99, .53)
      }
      if (v.kid) blade([7, 119, 58], [-3, 153, 135], [-14, 99, 154], [-25, 55, 138], 14)
      // Longer locks lean through one another above the centre part.
      for (const [x, y, z, root, w] of [
        [-142, 138, 64, -63, 23],
        [-112, 160, 74, -46, 28],
        [-84, 212, 97, -25, 24],
        [-43, 175, 113, -12, 19],
        [34, 214, 91, 8, 30],
        [73, 173, 100, 23, 24],
        [122, 197, 51, 43, 21],
        [139, 119, 76, 61, 24],
      ])
        blade(
          [root, 106, 93 - Math.abs(root) * 0.5],
          [root, 125, 132 - Math.abs(root) * 0.42],
          [x * 0.68, y - 9, z + 18],
          [x, y, z],
          w,
          [x * 0.003, 0.13, 1],
          1.04,
          0.63,
        )
    }
    const nape = mid ? 13 : 7
    for (let j = 0; j < nape; j++) {
      const f = (2 * j) / (nape - 1) - 1,
        q = rnd(13 + j * 3),
        z = Math.sqrt(1 - f * f * 0.83)
      blade(
        [74 * f, 15, -97 * z],
        [85 * f, 6, -151 * z],
        [94 * f, -21, -151 * z],
        [f * 116 + 9 * sin(2.07 * j), -47 - 32 * q, -126 * z - 11],
        (mid ? 17 : 26) + 5 * q,
        [f, 0, -z],
        0.86 + 0.103 * q,
        0.732,
      )
    }
    for (let row = 0; row < (mid ? 3 : 1); row++) {
      const count = 9 + row
      for (let j = 0; j < count; j++) {
        const f = (2 * j) / (count - 1) - 1,
          q = rnd(j * 7 + row * 3 + 1),
          h = Math.sqrt(1 - f * f),
          x = 137 * f - 14 + q * 28,
          y = 80 + h * (125 - 62 * row) + 31 * q,
          z = -83 - 46 * row - 33 * q + 32 * f * f
        blade(
          [43 * f, 91, -56],
          [73 * f, 107 + 46 * h, -109],
          [0.74 * x + 7, y * 0.7 + 46, z + 25],
          [x, y, z],
          35 - 4 * row + 4 * q,
          [f * 0.44, 0.23, -1],
          0.985 - row * 0.027,
          0.79,
        )
      }
    }
    if (mid) {
      for (const [x, y, z, width] of [
        [-111, 63, -118, 23],
        [-92, 83, -143, 24],
        [-40, 67, -169, 31],
        [4, 82, -178, 23],
        [43, 57, -166, 29],
        [81, 77, -148, 21],
        [125, 56, -97, 26],
      ])
        blade(
          [x * 0.39, 113, -63],
          [x * 0.51, 158, -129],
          [x * 0.91, 116, z - 11],
          [x, y, z],
          width,
          [x * 0.004, 0.18, -1],
          0.94,
          0.68,
        )
    }
  } else if (sakura) {
    // A short, fan-shaped bob with an exposed widow's peak.
    for (let s of [-1, 1]) {
      const count = hi ? 10 : mid ? 6 : 4
      for (let i = 0; i < count; i++) {
        const f = (i + 0.5) / count,
          a = f * 1.91,
          x = s * sin(a),
          z = -cos(a),
          q = rnd(i + 7 * s)
        blade(
          [x * 5, 146, z * 12 - 5],
          [116 * x, 176 - 9 * f, 157 * z - 18],
          [108 * x, 1, 142 * z - 5],
          [x * (111 + 17 * q), -62 - 41 * q, z * (134 + 14 * q) - 6],
          mid ? 26 : 38,
          [x, 0, z],
          0.871 + 0.122 * q,
          0.574,
        )
        if (mid && a < 1.57) {
          // Shorter layers curl away from the jaw and break up the hem.
          blade(
            [x * 15, 133, z * 39 - 6],
            [116 * x, 167, z * 173 - 25],
            [116 * x, 42, z * 143 - 9],
            [x * (141 + 21 * q), -5 - 54 * rnd(i * 5 + s), z * (163 + q * 19) - 5],
            15 + 6 * q,
            [x, 0.16, z],
            1.02,
            0.44,
          )
        }
      }
      // The centre part is a shallow V. Each side becomes a single curved
      // lock, with a planar bevel and one tapered edge running past the jaw.
      const long = s < 0
      const part = [
        // inner lip             outer lip                  crown of section
        [5, 123, 83, 44, 132, 51, 7],
        [9, 112, 96, 56, 123, 62, 8],
        [21, 97, 103, 69, 109, 76, 9],
        [32, 87, 106, 79, 84, 86, 9],
        [38, 80, 107, 89, 61, 83, 10],
        [42, 73, 107, 94, 47, 82, 10],
        [46, 65, 108, 99, 11, 79, 10],
        [54, 42, 110, 99, -17, 80, 9],
        [60, 18, 109, 97, -41, 84, 8],
        [64, -4, 106, 92, -66, 87, 7],
        [65, -43, 105, 84, -90, 91, 6],
        [65, -83, 102, 76, long ? -116 : -101, 94, 4],
        [67, long ? -130 : -109, 100, 67.1, long ? -130 : -109, 99.9, 0.05],
      ]
      const steps = hi ? 16 : mid ? 8 : 6
      const strand = part.map(([x, y, z, X, Y, Z, H], j) =>
        array(steps, (i) => {
          const a = (TAU * i) / steps,
            u = (1 - cos(a)) * 0.5
          return P(
            s * mix(x, X, u),
            mix(y, Y, u),
            mix(z, Z, u) + H * sin(a) * (0.92 + 0.047 * sin(a * 3 + j * 0.29)),
          )
        }),
      )
      b.skin(
        strand,
        (i, j) =>
          tint(
            hair,
            (0.912 + 0.081 * sin(i * 1.52) + 0.051 * cos(i * 0.61)) * (j < 4 ? 0.991 : j < 9 ? 1.055 : 0.94),
          ),
        hairMat,
      )
      const rootPoint = (u, t) => {
        const x = u * (36 + 14 * t)
        const y = 66 + 10 * u + 7 * u * u + 61 * t - 8 * t * u
        const z = 104 - 8 * u + 2.5 * sin(PI * u) - 26 * t * t + 2.3 * sin(PI * t) - 3 * t * u
        return P(s * x, y, z)
      }
      const rootSteps = hi ? 16 : mid ? 8 : 4
      b.skin(
        array(rootSteps, (j) => array(rootSteps, (i) => rootPoint(i / (rootSteps - 1), j / (rootSteps - 1)))),
        (i, j) => tint(hair, (0.81 + 0.22 * smooth(j / 4)) * (0.885 + 0.121 * smooth(i / 2))),
        hairMat,
        true,
        false,
      )
      if (mid) {
        const edge = strand.slice(1).map((row) => row[0].clone().add(V(0, 0, -0.00059)))
        b.pipe(
          edge,
          edge.map((_, j) => 0.00039 + 0.00093 * sin((j * PI) / (edge.length - 1))),
          0x8c4c48,
          hairMat,
          5,
        )
        for (let l = 0; l < 3; l++) {
          const root = array(17, (i) => {
            const t = i / 16
            const pt = rootPoint(t, l * (0.005 + 0.113 * t + 0.038 * sin(t * PI)))
            pt.z -= 0.0009
            return pt
          })
          b.pipe(
            root,
            array(17, (i) => 0.00047 + 0.00063 * sin((PI * i) / 16)),
            l ? 0x97433e : 0x5c3433,
            hairMat,
            4,
          )
        }
        // Narrow broken glints along the hair, fading before the tips.
        if (hi) {
          for (let index of [2, 3, 5]) {
            const sweep = strand
              .slice(index === 3 ? 6 : 5, index === 2 ? 9 : 10)
              .map((row) => row[index].clone().add(V(0, 0, -0.00038)))
            b.pipe(
              sweep,
              sweep.map(
                (_, j) =>
                  0.00004 + (index === 3 ? 0.0021 : 0.00078) * sin((PI * j) / (sweep.length - 1)) ** 1.5,
              ),
              0xffe6d5,
              hairMat,
              5,
            )
          }
        }
      }
      blade(
        [17 * s, 120, 54],
        [87 * s, 133, 91],
        [113 * s, -1, 82],
        [96 * s, -115, 69],
        33,
        [s * 0.25, 0, 1],
        0.914,
        0.397,
      )
      blade(
        [59 * s, 97, 51],
        [104 * s, 67, 61],
        [105 * s, 9, 38],
        [139 * s, 5, 31],
        25,
        [1, s * 0.062, 0.57 * s],
        0.958,
      )
      blade(
        [67 * s, 93, 26],
        [94 * s, 53, 49],
        [104 * s, -39, 55],
        [133 * s, -72, 39],
        24,
        [s * 0.27, 0, 1],
        0.861,
      )
      if (mid)
        blade(
          [35 * s, 126, 37],
          [98 * s, 89, 101],
          [93 * s, 21, 99],
          [83 * s, long ? -75 : -64, 94],
          13,
          [s * 0.13, 0, 1],
          1.026,
        )
    }
  } else {
    // Sasuke's long temple locks stand in contrast to a short backward crest.
    for (let s of [-1, 1]) {
      const count = hi ? 6 : mid ? 5 : 3
      for (let i = 0; i < count; i++) {
        const f = i / (count - 1),
          x = sin(f * 1.56) * s,
          z = -cos(f * 1.56)
        const height = 97 + 62 * cos(f * 1.91) + 18 * sin(i * 1.473 + s)
        blade(
          [34 * x, 69, 14 * z],
          [104 * x, 123, z * 96 - 12],
          [118 * x, height - 9, z * 137 - 38],
          [137 * x + 7 * s, height + 19, z * 155 - 44],
          39,
          [x, 0.61, z],
          1.01,
          0.71,
        )
      }
      for (let i = 0; i < (mid ? 6 : 3); i++) {
        const f = i / (mid ? 5 : 2),
          y = 122 - 170 * f,
          q = rnd(1.13 * i + 9 * s)
        blade(
          [31 * s, 46, -7],
          [88 * s, y * 0.77, -58],
          [116 * s, y + 12, -96],
          [s * (150 - 45 * f + 17 * q), y + 15 + 23 * q, -155 + 13 * f - 17 * q],
          31,
          [s, 0, 0],
          0.874,
          0.947,
        )
        blade(
          [12 * s, 54, -69],
          [53 * s, y * 0.83, -114],
          [79 * s, y, -161],
          [s * (92 - 29 * f + 15 * q), y + 26 + 23 * sin(1.774 * i + 3 * s), -184 + 51 * f - 17 * q],
          37,
          [s, 0, 0.29],
          0.884,
          0.96,
        )
        if (hi)
          blade(
            [18 * s, 47, -78],
            [12 * s, y * 0.77, -123],
            [s * 19, y + 7, -154],
            [s * (17 + 22 * q), y + 34 + 37 * q, -209 + 54 * f],
            35,
            [s, 0.4, 0],
            0.915,
            0.926,
          )
      }
      if (mid) {
        blade(
          [s * 27, 31, -81],
          [s * 41, -23, -114],
          [s * 69, -39, -139],
          [s * 101, -62, -157],
          27,
          [0.12 * s, -0.68, -1],
          0.94,
          0.76,
        )
        blade(
          [s * 17, 81, -69],
          [s * 43, 106, -166],
          [s * 52, 142, -177],
          [s * 84, 175, -191],
          29,
          [s, 0.14, 0],
          1.031,
          0.8,
        )
        blade(
          [s * 57, 105, -58],
          [s * 79, 121, -108],
          [s * 113, 162, -129],
          [s * 141, 168, -136],
          26,
          [s, 0.22, 0],
          1.067,
          0.81,
        )
      }
      blade(
        [7 * s, 127, 7],
        [77 * s, 112, 74],
        [124 * s, 51, 55],
        [97 * s, -91, 47],
        34,
        [s * 0.7, 0, 1],
        1.012,
      )
      blade(
        [s * 3, 127, 42],
        [71 * s, 164, 111],
        [100 * s, 15, 109],
        [72 * s, -117, 98],
        26,
        [s * 0.17, 0, 1],
        0.987,
      )
      blade([22 * s, 120, 54], [62 * s, 113, 118], [63 * s, 44, 123], [64 * s, -33, 93], 15)
      blade([61 * s, 91, 48], [99 * s, 94, 0], [106 * s, 64, -39], [132 * s, 23, -91], 28, [s, 0, 0.52])
      blade([42 * s, 116, 43], [85 * s, 156, 18], [115 * s, 111, -32], [131 * s, 82, -93], 30, [
        s,
        0.27,
        0.39,
      ])
      if (mid) {
        blade(
          [14 * s, 111, 58],
          [49 * s, 132, 111],
          [56 * s, 68, 127],
          [31 * s, 14, 115],
          17,
          [0, 0, 1],
          0.913,
        )
        blade(
          [37 * s, 109, 24],
          [92 * s, 113, 116],
          [92 * s, 11, 101],
          [86 * s, -76, 113],
          13,
          [0, 0, 1],
          1.264,
        )
        blade(
          [s * 8, 146, 8],
          [38 * s, 151, 82],
          [93 * s, 85, 97],
          [110 * s, -17, 61],
          24,
          [s, 0.25, 0.3],
          1.286,
        )
        blade(
          [21 * s, 136, 35],
          [s * 55, 135, 122],
          [73 * s, 26, 125],
          [81 * s, -111, 101],
          8,
          [0, 0, 1],
          1.322,
        )
      }
    }
    // Both sides of the fringe originate at a single part slightly to
    // the left of the bridge of the nose. Keep the brows in the opening.
    blade([-4, 134, 9], [-18, 161, 98], [-2, 63, 144], [-11, -1, 124], 24, [0, 0.13, 1], 1.19)
    blade([-2, 126, 19], [6, 166, 112], [41, 81, 135], [45, 12, 118], 24, [0, 0.16, 1], 1.12)
    blade([-5, 138, 19], [-37, 166, 107], [-57, 91, 126], [-64, 14, 99], 28)
    if (mid) {
      blade([0, 131, 7], [-32, 164, 104], [-20, 72, 131], [-38, 14, 118], 18, [0, 0, 1], 1.109)
      blade([7, 127, 29], [17, 164, 99], [89, 95, 96], [106, 63, 53], 26, [0, 0, 1], 1.161)
      blade([29, 103, 22], [20, 147, 41], [-26, 164, -33], [-41, 186, -163], 38, [0, 0.866, 0.5], 1.14, 0.82)
      for (let s of [-1, 1]) {
        blade(
          [-6 + s * 17, 138, 25],
          [s * 44, 161, 102],
          [s * 69, 84, 126],
          [s * 54, 6, 116],
          14,
          [s * 0.23, 0, 1],
          1.18,
        )
        blade(
          [s * 47, 109, 17],
          [s * 83, 133, 86],
          [s * 110, 43, 84],
          [s * 83, -107, 92],
          18,
          [s * 0.29, 0, 1],
          1.14,
        )
        blade(
          [s * 57, 103, 7],
          [s * 77, 146, -25],
          [s * 83, 166, -66],
          [s * 101, 192, -114],
          33,
          [s * 0.22, 1, -0.28],
          1.08,
        )
      }
      blade([-5, 127, 38], [-9, 161, 121], [15, 82, 139], [12, 31, 127], 10, [0, 0, 1], 1.25)
    }
    return
  }
  protector(b, v, P)
}
export function protector(b, v, P) {
  const high = v.character === 'sakura',
    hi = v.hi
  const shade = v.bandColor ?? (high ? 0xb72232 : v.teen ? 0x463940 : v.kid ? 0x223268 : 0x20202a)
  const n = hi ? 48 : 18
  // The headband follows the cranium. On Sakura the same plate tilts over the crown.
  function frame(a, h, offset = 0) {
    if (high) {
      const theta = h * 0.0075 - 0.539
      return P(
        (123 + offset) * sin(a),
        (165 + offset) * Math.max(-0.1, cos(a)) * cos(theta) + 3,
        -(157 + offset) * cos(a) * sin(theta) + 10 * sin(a) ** 2,
      )
    }
    const behind = clamp(-cos(a))
    if (v.legend) {
      const fall = v.bandTilt ?? 0
      const front = clamp(cos(a))
      return P(
        (105 + offset + 4 * behind + (v.character === 'kakashi' ? 3 : 0) - 3.8 * (h / 36) ** 2) * sin(a),
        h * (1 - 0.216 * behind) + (v.bandY ?? 59) + 6 * sin(a) ** 2 - 23 * behind - fall * sin(a),
        (126 + offset + 31 * behind + 9 * front * (fall ? 1 : 0)) * cos(a),
      )
    }
    return P(
      (103 + offset + 4 * behind - (v.teen ? 4.7 * smooth((h - 23) / 23) : 0)) * sin(a),
      h * (1 - 0.216 * behind) + (v.teen ? 71.5 : v.kid ? 62 : 59) + 6 * sin(a) ** 2 - 23 * behind,
      (123 + offset + 31 * behind) * cos(a),
    )
  }
  // Leave the inner brow clear when the player looks up in surprise.
  const span = high ? 29 : v.teen ? 43 : 36
  // Tension at the knot draws the folds into two bias lines. Tuck both
  // edges back into the cloth and follow the hem with a finer seam.
  const cloth = (a, f, extra = 0) => {
    const side = smooth((0.93 - cos(a)) / 0.62)
    const tension = sin(a * 2 + f * 5.5) * 1.65 + sin(a * 5 - f * 7.4) * 0.76
    const curl = (high ? 1 : 4) * Math.max(0, f) ** 2 * sin(a) ** 2
    const h = span * f + 2.4 * side * sin(3 * a + f * 0.55)
    return frame(a, h, 2.15 + side * tension - curl - 3.1 * abs(f) ** 12 + extra)
  }
  const rings = hi ? 15 : 7
  b.skin(
    array(rings, (j) => array(n, (i) => cloth((i * TAU) / n, (2 * j) / (rings - 1) - 1))),
    (i, j) => tint(shade, 0.94 + 0.13 * sin(j * 1.6 + i * 0.2) - 0.24 * (j === 0 || j === rings - 1)),
    CLOTH,
  )
  if (hi)
    for (const sign of [-1, 1]) {
      const seam = array(n + 1, (i) => cloth((i * TAU) / n, 0.89 * sign, 0.4))
      b.pipe(seam, 0.00083, tint(shade, 1.53), CLOTH, 4)
    }
  if (!high && v.mid && v.tie !== false) {
    // Black fabric ties, draping from the knot at the nape.
    b.ball(0, 0.038, 0.153, 0.033, 0.021, 0.023, shade, CLOTH, 16)
    b.place(0, 0.038, 0.164, [0, 0, 0.175], () =>
      b.ball(0, 0, 0, 0.017, 0.024, 0.016, tint(shade, 1.31), CLOTH, 14),
    )
    if (!v.kid && !v.teen && !v.legend)
      for (let s of [-1, 1]) {
        b.skin(
          array(16, (j) =>
            array(5, (i) => {
              const f = j / 15
              return P(
                s * (81 * f + 22 * sin(PI * f)) + 16 * sin(6.6 * f),
                40 - f * (s === 1 ? 238 : 183) + (i - 2) * 5.3 * sin(8 * f),
                -155 - 36 * sin(PI * f) - 13 * f + (i - 2) * 5.4,
              )
            }),
          ),
          (i, j) => tint(shade, 0.94 + 0.15 * cos(i)),
          CLOTH,
          true,
          false,
        )
      }
  }
  if (!v.mid) return
  const width = high ? 0.51 : v.teen ? 0.768 : 0.639,
    h = high ? 21 : v.teen ? 30.9 : 24
  const plate = (x, y, d = 0) => frame(x * width, y * h - (v.teen ? 2 : 0), 7 + d)
  const rows = array(9, (j) =>
    array(hi ? 31 : 13, (i) => {
      const f = (i / (hi ? 30 : 12)) * 2 - 1,
        g = j / 4 - 1
      return plate(
        f * (1 - 0.055 * g ** 8),
        g * (1 - 0.104 * f ** 12),
        Math.abs(g) === 1 || abs(f) === 1 ? -3 : 0,
      )
    }),
  )
  b.skin(
    rows,
    (i, j) => {
      const plateColor = v.teen ? 0xa2adbc : 0xa9b4c3
      if (j === 0 || j === 8) return 0x65656a
      // Polished diagonal planes in the steel, below the engraved mark.
      const x = i / (hi ? 30 : 12) - 0.025 * j
      const streak = Math.max(0, 1 - abs(x - 0.2) * 16)
      const glint = Math.max(0, 1 - abs(x - 0.72) * 31)
      return tint(plateColor, 0.81 + 0.034 * j + 0.29 * streak + 0.16 * glint)
    },
    METAL,
    true,
    false,
  )
  if (!hi) return
  if (v.teen || high) {
    for (let edge of [rows[0], rows[8], rows.map((r) => r[0]), rows.map((r) => r[r.length - 1])])
      b.pipe(edge, 0.00231, 0x211920, skinMat, 6)
    if (!high)
      b.pipe(
        array(49, (i) => frame((i * TAU) / 48, -span, 2.6)),
        0.00225,
        0x150f11,
        skinMat,
        6,
      )
  }
  for (let s of [-1, 1])
    for (let j of [-1, 0, 1]) {
      const p = plate(0.843 * s, 0.57 * j, 0.56)
      b.ball(p.x, p.y, p.z, 0.00318, 0.00318, 0.00269, 0x252431, METAL, 8)
      const stud = plate(0.843 * s, 0.57 * j + .011, 1.48)
      b.ball(stud.x, stud.y, stud.z, .00233, .00233, .00247, 0x9babb7, METAL, 8)
    }
  // An engraved spiral, lower corner and flick, all conforming to the curved plate.
  const mark = (x, y) => plate(x * (v.teen ? 0.286 : 0.341), y * (v.teen ? 0.759 : 0.793), 0.981)
  if (v.legend && bandMark(b, v, mark, plate)) return
  const spiral = [
    [1.03, 1],
    [0.67, 0.531],
    [0.477, 0.677],
    [0.16, 0.728],
    [-0.17, 0.669],
    [-0.441, 0.489],
    [-0.621, 0.226],
    [-0.704, -0.072],
    [-0.635, -0.368],
    [-0.46, -0.612],
    [-0.221, -0.714],
    [0.09, -0.736],
    [0.383, -0.685],
    [0.584, -0.473],
    [0.62, -0.226],
    [0.556, 0.025],
    [0.323, 0.201],
    [0.059, 0.208],
    [-0.114, 0.061],
    [-0.143, -0.163],
    [0.041, -0.304],
  ]
  b.pipe(
    spiral.map((p) => mark(...p)),
    0.00201,
    0x181720,
    leather,
    7,
  )
  b.pipe([mark(-0.586, 0.28), mark(-1, -0.751), mark(0.117, -0.731)], 0.00189, 0x181720, leather, 7)
}
