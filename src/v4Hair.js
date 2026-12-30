import { sin, cos, TAU, tint, CLOTH } from './geo.js'

// Guides in portrait space (mm). A separate nape, parting and silhouette
// keep headbands exposed even when the head pitches on landing.
const noCrown = new Set([
  'roshi',
  'bunpuku',
  'doki',
  'chukichi',
  'tonbo',
  'ugai',
  'ishikawa',
  'torifu',
  'mamushi',
  'shinuchiha',
  'shurado',
  'onoki',
  'ebizo',
  'raikage4',
  'torune',
  'genma',
  'inari',
  'iwashi',
  'han',
  'mifune',
  'mubi',
  'hanzo',
  'mu',
  'sumashi',
  'tatsuma',
  'zo',
  'zori',
])
const sides = [-1, 1]
export function newHair(v, p, h) {
  const { character: id, hi, mid } = v
  const {
    blade,
    temple,
    fall,
    spikes,
    fringe,
    combed,
    knot,
    pony,
    fan,
    split,
    bang,
    ball,
    pipe,
    scalp,
    band,
  } = h
  const hair = p.hair
  const both = (...a) => sides.forEach((s) => temple(s, ...a))
  const crest = (height, width, lean, scale = 0.89) => spikes(height, width, lean, scale, hi ? 12 : 9, 0.19)
  const bob = (length, spread, shift, depth = 0) => {
    fall(length, spread, mid ? 17 : 10, shift)
    both(length * 0.89, spread * 0.83, 22, 80)
    if (!p.band) fringe([4, -3, 26, 24, 16, 30, 4, -12], shift, 19, 0.4, depth)
  }
  function tail(length, thickness, lean = 0) {
    const n = mid ? 19 : 10
    for (let i = 0; i < n; i++) {
      const a = 1.09 + ((TAU - 2.18) * i) / (n - 1),
        x = sin(a),
        z = cos(a)
      const endY = -length * (0.92 + 0.08 * cos(i * 8))
      blade(
        [x * 51, 108, z * 51],
        [x * (155 + thickness), 91, z * 190 - 58],
        [x * (113 + thickness * 0.8) + lean * 0.46, endY * 0.65, z * (155 + thickness * 0.38) - 57],
        [x * (119 + thickness) + lean, endY, z * (134 + thickness) - 98],
        29 + thickness * 0.21,
        [x, 0, z],
        tint(hair, 0.96 + 0.078 * sin(14 * i)),
        0.7,
      )
    }
  }
  function fade(steps, length, spread, col = hair) {
    for (const s of sides)
      for (let k = 0; k < steps; k++) {
        const t = k / (steps - 1),
          x = spread * s
        blade(
          [x * 0.78, 54 + 55 * t, 30],
          [x * (1 + 0.11 * t), 39 + 103 * t, 81],
          [x * 1.12, -6 + 128 * t, -49],
          [x * (0.96 - t * 0.1), -length + 112 * t, -105],
          15,
          [s, 0.4, 0],
          tint(col, 0.93 + 0.09 * sin(k * 7)),
          0.51,
        )
      }
  }
  function shortFringe(length = 22, shift = 0) {
    fringe(
      [11, 23, 37, 29, 44, 22, 36, 13].map((x) => x + length - 22),
      shift,
      17,
      0.03,
    )
  }
  // Under hats the visible layers start at the nape, below the brim.
  // Keeping the root inside the skull avoids piercing the rear of a hat.
  function nape(length, spread) {
    const count = mid ? 16 : 9
    ball(0, 27, -58, 93, 51, 82, tint(hair, 0.83))
    for (let i = 0; i < count; i++) {
      const a = 1.26 + ((TAU - 2.52) * i) / (count - 1)
      const x = sin(a),
        z = cos(a)
      const q = sin(i * 5.19)
      blade(
        [x * 66, 64, z * 87 - 15],
        [x * 115, 49, z * 154 - 12],
        [x * 119, -length * 0.5, z * 143 - 14],
        [x * spread + 7 * q, -length + 14 * q, z * 114 - 12],
        (mid ? 23 : 32) + 3 * q,
        [x, 0, z],
        tint(hair, 0.99 + 0.07 * q),
        0.51,
      )
    }
  }
  function antennae(size, color = hair) {
    for (const s of sides)
      blade(
        [18 * s, 113, 36],
        [44 * s, 145, 54],
        [55 * s, 165, 40],
        [size * s, 184, -8],
        13,
        [0, 1, 0.41],
        color,
      )
  }
  if (!noCrown.has(id)) scalp(p.band ? 143 : 151, p.band ? 78 : 60, 0.99)
  if (p.band) band()
  switch (id) {
    case 'motoi':
      crest(184, 123, 26, 0.88)
      both(39)
      break
    case 'roshi':
      // Leave both temples under the flared metal guards.
      ball(0, 55, -22, 99, 100, 121, hair)
      ball(0, 88, -4, 88, 61, 83, hair)
      ball(0, 0, -38, 90, 82, 92, hair)
      for (let j = -4; j <= 4; j++) {
        const f = j / 4
        blade(
          [53 * f, 70, -75],
          [64 * f, 43, -125],
          [73 * f, -43, -125],
          [57 * f, -81 + 19 * f * f, -87],
          19,
          [f, 0, -1],
        )
      }
      for (let i = -5; i <= 5; i++) {
        const f = i / 5,
          x = f * 63,
          h = 192 - 49 * f * f
        blade(
          [x, 97, 50],
          [x * 1.1, 128, 73],
          [x * 0.86, h - 23, 65],
          [x * 0.57 + 15, h + 8 * cos(i * 5.79), -49],
          19,
          [0, 0.64, 1],
          hair,
          0.81,
        )
        blade(
          [x, 98, -12],
          [x, 142, -33],
          [x, 167 - 38 * f * f, -67],
          [x * 0.63 + 17, 148 - 31 * f * f, -111],
          20,
          [0, 1, -1],
          hair,
          0.66,
        )
      }
      break
    case 'kurozuka':
      combed(0, 51)
      fade(4, 27, 105)
      break
    case 'princesschiyo':
      tail(383, 71, 7)
      fringe([4, 7, 9, 10, 9, 7, 6, 6, 3], 0, 18, 0.89)
      both(213, 101, 17, 84)
      knot(0, 109, -93, 66, hair, 0xa02842)
      break
    case 'ameyuri':
      for (const s of sides) fan(s * 76, 95, -68, 37, 96, 0.69 * s, 0.88, -0.39)
      fall(211, 106)
      both(154, 94, 19)
      break
    case 'ichirouta':
      crest(188, 131, 34, 0.76)
      bang(44, 91, -19, 25, 15, 12)
      bang(30, 75, 5, 39, 12, 10)
      break
    case 'kinshiki':
      combed(0, 141)
      fall(86, 114, 10)
      break
    case 'koharu':
      combed(0, 68)
      knot(0, 134, -53, 47)
      temple(1, 111)
      break
    case 'komugi':
      combed(-12, 64)
      fade(5, 42, 99)
      both(29)
      break
    case 'mizuki':
      fall(196, 114, 14)
      both(161, 96, 23, 85)
      break
    case 'sabu':
      ball(0, 93, -24, 102, 69, 117, hair, 21)
      for (let i = 0; i < (mid ? 72 : 22); i++) {
        const a = i * 2.39,
          y = 65 + (98 * i) / (mid ? 72 : 22),
          r = Math.sqrt(1 - ((y - 64) / 101) ** 2)
        ball(91 * sin(a) * r, y, -14 + 105 * cos(a) * r, 18, 14, 17, tint(hair, 0.79 + 0.31 * sin(i)), 21)
      }
      break
    case 'tomaru':
      combed(-31, 116)
      crest(160, 118, 62, 0.62)
      shortFringe(4, -41)
      break
    case 'torifu':
      nape(60, 106)
      break
    case 'tsunami':
      tail(382, 68, -11)
      split(-14, 185, 23, 95)
      both(223, 94, 16)
      break
    case 'ada': {
      tail(635, 114, 11)
      fringe([9, 17, 16, 17, 20, 19, 20, 17, 16, 11], -3, 16, 0.91)
      both(240, 104, 27, 83)
      // Divided blue and rose curls. Each coloured core follows two turns.
      for (const s of sides)
        for (let i = 0; i < 4; i++) {
          const col = i === 1 ? 0xd6648e : tint(hair, 1.04 + 0.06 * i)
          const x = 83 + 13 * i,
            z = 18 - 41 * i
          blade(
            [47 * s, 115, -6],
            [x * s, 131, 48],
            [(x - 28) * s, -71, 112],
            [(x + 32) * s, -155, z],
            24,
            [s, 0, 1],
            col,
            0.75,
            0.34,
          )
          blade(
            [(x + 5) * s, -101, z],
            [(x + 136) * s, -194, z - 43],
            [(x + 125) * s, -296, z - 14],
            [x * s, -322, z - 36],
            29,
            [s, 0, 1],
            col,
            0.63,
            0.36,
          )
          blade(
            [(x + 32) * s, -309, z - 32],
            [(x - 14) * s, -332, z],
            [(x + 152) * s, -403, z - 61],
            [(x + 68) * s, -525, z - 80],
            27,
            [s, 0, 1],
            col,
            0.63,
          )
        }
      bang(34, 54, 9, 6, 9, 8, 0xda7793, 0.85)
      break
    }
    case 'aoba':
      crest(175, 137, 24)
      break
    case 'atsui':
      bob(95, 114, 19)
      bang(31, -31, -45, 29, -15, 14)
      break
    case 'raikage4':
      break
    case 'raikage2':
      fade(5, 63, 92)
      break
    case 'bluebee':
      fall(236, 119, 17)
      both(141, 101, 21, 74)
      split(-14, 88, 24, 74)
      bang(-12, 21, 21, 18, 19, 8)
      bang(11, 62, -17, 26, 17, 6)
      bang(-47, -58, -26, 18, -8, 6)
      break
    case 'cee':
      crest(189, 147, 72, 0.72)
      temple(-1, 43)
      break
    case 'chojuro':
      crest(165, 119, 8, 0.53)
      shortFringe(29, 6)
      break
    case 'choza':
      tail(223, 70, 6)
      crest(189, 178, -4, 1.14)
      both(132, 103, 29)
      break
    case 'darui':
      crest(212, 153, -82, 1)
      fall(86, 109)
      fringe([9, -18, -47, -22, 13, 29, 13, -21], -34, 28)
      break
    case 'dokku':
      combed(0, 83)
      fade(4, 43, 86)
      break
    case 'ebizo':
      fade(5, 56, 86)
      break
    case 'foo':
      pony(5, 87, -112, 34, 132, 19)
      both(99, 96, 23)
      break
    case 'fuguki':
      fall(180, 137, 16)
      fan(0, 94, -64, 51, 137, 0.03, 1, -0.28)
      both(121, 107, 27)
      break
    case 'fuu':
      fall(109, 117, 13)
      both(139, 89, 15, 79)
      for (const s of sides) {
        blade([56 * s, 100, 21], [114 * s, 78, 59], [94 * s, -53, 47], [138 * s, -100, 33], 22, [s, 0, 0.4])
        blade([63 * s, 116, 48], [94 * s, 73, 71], [81 * s, -79, 74], [95 * s, -139, 79], 20, [s, 0, 0.8])
      }
      for (let i = 0; i < 5; i++) {
        const x = -55 + i * 26
        bang(x - 24, x, 34 + 12 * cos(i * 2.7), 19, 11, 1)
      }
      bang(44, 81, -52, 21, 17, -3)
      pipe(
        [
          [-83, 52, 84],
          [-76, 46, 99],
          [-69, 38, 103],
        ],
        5.8,
        0xb35424,
        23,
      )
      pipe(
        [
          [-83, 54, 86],
          [-76, 48, 102],
          [-69, 40, 107],
        ],
        4.1,
        0xf39234,
        23,
      )
      break
    case 'gakido':
      crest(172, 121, -18, 0.61)
      break
    case 'gengetsu':
      combed(23, 75)
      fade(4, 22, 86)
      for (let i = -3; i <= 3; i++)
        blade([i * 19, 73, 71], [i * 30, 194, 162], [i * 23, 213, -57], [i * 19, 153, -110], 24, [0, 1, 0.1])
      break
    case 'genma':
    case 'hanzo':
      nape(93, 93)
      both(90, 91, 16, 63)
      break
    case 'ginkaku':
      tail(414, 66, 21)
      both(225, 95, 24)
      break
    case 'gozu':
      bob(106, 116, -12)
      break
    case 'hagoromo':
      crest(242, 171, 3, 1.1)
      fade(4, 46, 99)
      break
    case 'hamura':
      tail(406, 23, 3)
      split(-9, 113)
      combed(-8, 72)
      break
    case 'hana':
      pony(0, 101, -111, 27, 214, 44)
      split(-4, 74, 16, 69)
      break
    case 'hanare':
      fall(272, 112, 18, -2)
      split(-3, 218, 23, 92)
      both(188, 108, 27)
      break
    case 'hayate':
      fall(104, 99, 13)
      both(78, 82, 17)
      break
    case 'hizashi':
      combed(2, 75)
      fall(218, 98, 15)
      both(147, 86, 18)
      break
    case 'inari':
      nape(74, 114)
      both(66, 98, 18)
      shortFringe(16)
      break
    case 'inoichi':
      pony(6, 78, -113, 36, 288, -39)
      crest(161, 134, 41, 0.75)
      break
    case 'isaribi':
      fall(161, 106, 14)
      both(126, 91, 24)
      shortFringe(5, 13)
      break
    case 'iwashi':
      nape(91, 92)
      temple(1, 109, 91, 17)
      temple(-1, 66, 93, 19)
      break
    case 'izuna':
      crest(191, 147, 8, 0.94)
      split(-12, 93, 29, 68)
      bang(-15, 8, 3, 19)
      pony(0, 13, -132, 24, 156)
      break
    case 'jigokudo':
      crest(233, 135, 12, 1)
      break
    case 'jinin':
      fall(64, 104, 12)
      knot(2, 128, -47, 39)
      break
    case 'jinpachi':
      fade(5, 42, 94)
      break
    case 'jirobo':
      for (let x of [-72, 0, 72]) {
        ball(x, 110 - Math.abs(x) * 0.45, -6, 19, 29, 76, hair, 21)
        for (let j = 0; j < 8; j++) {
          const h = 112 - Math.abs(x) * 0.44
          const z = 71 - 19 * j
          blade(
            [x, h - 17, z],
            [x, h + 7, z],
            [x * 1.1, h + 47, z - 5],
            [x * 1.17, h + 52 + 9 * sin(j), z - 21],
            17,
            [1, 0, 0],
            tint(hair, 0.94 + 0.08 * cos(j)),
            0.75,
          )
        }
      }
      break
    case 'kagami':
      crest(196, 151, 23)
      both(45, 94, 15)
      break
    case 'kagura':
      fall(70, 98)
      temple(-1, 106, 92, 28)
      pony(-48, 65, -105, 34, 159, -57)
      bang(-22, -81, -13, 24, -15, 10)
      break
    case 'kakko':
      crest(190, 148, 5, 0.94)
      shortFringe(14, -21)
      break
    case 'kidomaru':
      fan(0, 111, -87, 51, 134, 0, 0.61, -0.87)
      break
    case 'kimimaro':
      combed(1, 91)
      pony(0, -18, -92, 31, 168)
      split(1, 142, 24, 85)
      both(159, 96, 18)
      break
    case 'kin':
      tail(431, 18, 18)
      temple(1, 155, 97, 25)
      temple(-1, 101, 95, 20)
      break
    case 'kinkaku':
      tail(496, 93, -10)
      both(279, 112, 27)
      break
    case 'kurotsuchi':
      fall(96, 98, 14)
      bang(-29, 72, -5, 19, 43, 12)
      temple(1, 87, 86, 20)
      break
    case 'kushimaru':
      crest(233, 181, -53, 1.31)
      tail(175, 47, -22)
      both(123, 115, 31)
      shortFringe(25, 6)
      break
    case 'mangetsu':
      bob(128, 115, 0)
      temple(-1, 171, 84, 29)
      bang(-15, -79, -86, 24, -24, 8)
      break
    case 'mei':
      tail(539, 36, 13)
      knot(34, 115, -37, 33)
      antennae(12)
      bang(-14, -63, -52, 39, -18, 24)
      bang(21, -47, -28, 32, -35, 26)
      both(269, 104, 26)
      break
    case 'meizu':
      crest(187, 151, -17, 0.92)
      fall(91, 128, 13)
      break
    case 'midare':
      fall(113, 111)
      break
    case 'dai':
      combed(0, 80)
      fade(6, 61, 97)
      antennae(87)
      break
    case 'miina':
      bob(143, 115, 0)
      fringe([14, 18, 17, 19, 16, 15, 12], 0, 18, 0.9, 6)
      knot(31, 143, -72, 55)
      break
    case 'mirai':
      crest(189, 146, 4, 0.86)
      both(46, 88, 16)
      break
    case 'misumi':
      fan(0, 76, -112, 25, 79, -0.08, 0.24, -1)
      break
    case 'mito':
      combed(-1, 80)
      for (const s of sides) {
        knot(98 * s, 77, -23, 54)
        for (let j = 0; j < 3; j++)
          pipe(
            [
              [s * (97 + j * 8), 67, 13],
              [s * (105 + j * 9), -88 - j * 7, 30],
            ],
            3,
            0xba9b54,
            3,
          )
      }
      break
    case 'moegi':
      for (const s of sides) fan(92 * s, 100, -18, 47, 83, 0.99 * s, 0.32, 0.01)
      break
    case 'momoshiki':
      combed(-1, 82)
      tail(499, 56, 13)
      both(177, 96, 25)
      break
    case 'mu':
      fade(3, 9, 84)
      break
    case 'natsuhi':
      tail(280, 9, -26)
      both(171, 93, 23)
      break
    case 'nono':
      both(119, 90, 20, 84)
      fringe([9, 8, 24, 21, 17, 26, 12, 7], 7, 18, 0.4)
      break
    case 'oboro':
      crest(203, 149, 66, 0.94)
      break
    case 'onoki':
      knot(0, 143, -45, 32, hair, 0xa36429)
      break
    case 'omoi':
      crest(211, 153, 33, 1)
      break
    case 'pain':
      spikes(204, 148, 8, 0.88, 14, 0.22)
      bang(-19, -82, 16, 19, -17, 7)
      bang(-11, -57, 55, 15, -14, 8)
      bang(-5, -12, 79, 12, 0, 5)
      bang(9, 52, 43, 19, 7, 7)
      bang(16, 86, 27, 22, 9, 5)
      for (const s of sides) {
        blade(
          [21 * s, 119, 47],
          [65 * s, 138, 128],
          [120 * s, 99, 66],
          [154 * s, 48, 31],
          23,
          [s * 0.42, 0.11, 1],
          hair,
          0.54,
        )
      }
      break
    case 'pakura':
      combed(-12, 90)
      knot(0, 127, -73, 47)
      for (const s of sides) temple(s, 158, 92, 17, 92, 0xb74732)
      break
    case 'raido':
      crest(189, 135, -6)
      break
    case 'rasa':
      crest(171, 132, -21, 0.64)
      shortFringe(26, -15)
      break
    case 'reto':
      combed(0, 76)
      tail(186, 47, 0)
      break
    case 'sakon':
      fall(125, 110, 15)
      bang(36, -68, -89, 35, -39, 18)
      temple(-1, 138, 88, 29)
      temple(1, 99, 84, 19)
      break
    case 'sakumo':
      crest(197, 149, -47)
      bang(19, -91, 16, 26, -14, 6)
      bang(16, -59, 57, 22, -9, 8)
      bang(26, -14, 75, 15, 4, 3)
      pony(-4, 84, -136, 38, 203, -42)
      break
    case 'samui':
      fall(151, 119, mid ? 17 : 10, 4)
      both(138, 96, 24, 79)
      fringe([8, 19, 22, 21, 24, 21, 24, 13], 0, 18, 0.9, 6)
      break
    case 'shibi':
      crest(187, 139, -2, 0.79)
      combed(5, 84)
      break
    case 'shigure':
      crest(186, 132, 19, 0.78)
      break
    case 'shikaku':
      combed(-6, 88)
      fan(-2, 115, -89, 52, 111, 0, 0.62, -0.91)
      break
    case 'shin':
      fall(104, 94, 13)
      both(107, 90, 17)
      split(-5, 58, 18, 69)
      bang(7, 21, -4, 13)
      break
    case 'shinku':
      crest(182, 142, 3, 0.83)
      fade(4, 56, 94)
      break
    case 'shiseru':
      combed(12, 75)
      pony(11, 76, -88, 27, 249, -47)
      split(33, 82, 15, 88)
      break
    case 'shizuma':
      tail(249, 45, 19)
      temple(1, 171, 99, 29)
      bang(26, 80, -24, 24, 23, 12)
      break
    case 'sora':
      bob(101, 107, -12)
      bang(-38, -7, -43, 32, 1, 16)
      break
    case 'tayuya':
      tail(243, 28, -7)
      both(202, 92, 31)
      break
    case 'toroi':
      fall(93, 101)
      both(77, 104, 22)
      break
    case 'udon':
      fall(53, 92, 11)
      shortFringe(23, 4)
      break
    case 'utakata':
      fall(111, 102, 15)
      both(129, 94, 22, 82)
      for (let i = 0; i < 5; i++) {
        const t = i / 4
        bang(-27 + 26 * t, 17 + t * 59, -61 - 96 * t, 24, 16 + 18 * t, 11 - 7 * t)
      }
      bang(-41, -73, -86, 23, -23, 4)
      bang(-31, -63, -52, 17, -12, 6)
      blade([-37, 108, 4], [-61, 143, 12], [-70, 159, -8], [-44, 185, -19], 6, [0, 0.3, 1])
      break
    case 'yagura':
      crest(168, 132, 22, 0.69)
      for (let i = 0; i < 5; i++) {
        const x = -82 + 23 * i
        bang(x + 34, x, 3 + 13 * cos(i * 3.67), 23, -15, 7)
      }
      bang(10, 21, 29, 18, 8, 7)
      temple(-1, 77, 93, 15)
      temple(1, 63, 92, 14)
      for (let i = 0; i < 3; i++)
        blade([27, 87, 0], [84, 106, 38], [104, 149 - i * 37, 9], [143, 144 - i * 41, -9], 22, [1, 0.6, 1])
      break
    case 'yahiko':
      crest(176, 143, -18, 0.85)
      bang(-13, -74, 51, 17, -11, 6)
      bang(8, 57, 64, 18, 14, 5)
      bang(21, 86, 39, 22, 15, 3)
      break
    case 'yashamaru':
      bob(102, 105, 4)
      break
    case 'yoroi':
      knot(0, 79, -101, 36)
      break
    case 'yugao':
      tail(369, 27, 21)
      shortFringe(14, 32)
      both(101, 92, 16)
      break
    case 'yugito':
      combed(-21, 77)
      pony(2, -36, -97, 20, 401, 12)
      for (const s of sides)
        for (let k = 0; k < 6; k++) {
          const t = k / 5
          blade(
            [-17 + 5 * s, 103 + 20 * t, 68 - 40 * t],
            [s * 14, 81 + 65 * t, 171 - 38 * t],
            [s * 132, 16 + 84 * t, 128 - 23 * t],
            [s * (92 + 3 * t), 11 + 27 * t, -43 - 29 * t],
            19,
            [s * 0.5, 0, 1],
            hair,
            0.53,
          )
        }
      break
    case 'yurui':
      crest(159, 121, 12, 0.54)
      break
    case 'yukimaru':
      fall(218, 112, 15)
      split(1, 166, 19, 86)
      shortFringe(14, 15)
      break
    case 'zabuza': {
      // Short, separately pointed locks rise in a broken fan. Keep the
      // forehead clear and curl the lower course against the occiput.
      const count = hi ? 22 : mid ? 17 : 11
      for (let j = 0; j < count; j++) {
        const a = (j * TAU) / count,
          x = sin(a),
          z = cos(a),
          rear = Math.max(0, -z)
        const flick = sin(j * 3.76)
        const tip = 146 + 23 * sin(j * 7.37) + 22 * z - 16 * rear
        blade(
          [55 * x, 75, 63 * z - 1],
          [81 * x, 96, 89 * z + 9],
          [90 * x + 6 * flick, tip - 21, 94 * z + 3],
          [x * (117 + 8 * flick) + 17 * flick, tip, 99 * z - 12 - 24 * rear],
          24 + 2.17 * cos(j * 4),
          [x, 0.2, z],
          tint(hair, 1.08 + 0.07 * flick),
          0.66,
        )
      }
      for (let j = -5; j <= 5; j++) {
        const u = j / 5
        blade(
          [u * 52, 104, -55],
          [u * 81, 133, -81],
          [u * 93, 140 - 61 * u * u, -114],
          [u * 101, 161 - 70 * u * u + 12 * sin(2.4 * j), -137],
          20,
          [u, 0.39, -1],
          hair,
          0.69,
        )
        blade(
          [u * 39, 84, -84],
          [u * 72, 97, -113],
          [u * 85, 95, -139],
          [u * 96, 128 - 68 * u * u + 21 * cos(1.7 * j), -160],
          16,
          [u, 0.33, -1],
          hair,
          0.61,
        )

        const a = j * 0.24,
          x = sin(a),
          z = cos(a)
        blade(
          [48 * x, 88, 54 * z - 22],
          [49 * x, 136, 68 * z - 44],
          [73 * x, 152, 34 * z - 64],
          [114 * x - 11 * cos(j * 2.7), 178 + 22 * sin(4.79 * j) - 28 * x * x, 11 * z - 67],
          22,
          [x, 0.4, z],
          tint(hair, 1.02),
          0.78,
        )
      }
      for (const s of sides) {
        for (let j = 0; j < 4; j++) {
          const q = j / 3
          blade(
            [s * 67, 58, 14 - 81 * q],
            [s * 99, 74, 25 - 105 * q],
            [s * 106, 89 - 51 * q, -5 - 102 * q],
            [s * (129 + 9 * cos(j * 4)), 112 - 101 * q, -31 - 126 * q],
            15,
            [s, 0.4, 0],
            hair,
            0.6,
          )
        }
        blade(
          [s * 71, 48, 31],
          [s * 96, 37, 42],
          [s * 96, 22, 44],
          [s * 94, -7, 44],
          11,
          [s, 0, 0.4],
          hair,
          0.46,
        )
      }
      break
    }
    case 'zaku':
      crest(207, 149, -32, 1.05)
      break
    case 'zori':
      fall(118, 99, 13)
      both(132, 91, 19)
      break
    case 'garo':
      fall(124, 126, 14)
      crest(181, 152, -28)
      break
    case 'guren':
      fan(0, 98, -94, 32, 119, -0.2, 0.29, -0.89)
      shortFringe(9, 8)
      both(91)
      break
    case 'ryu':
      crest(179, 129, 33, 0.75)
      shortFringe(34, 24)
      break
  }
}
