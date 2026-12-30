import { array, clamp, cos, sin, tint, PI, TAU, METAL, FACE_INK, V } from './geo.js'

// Dimensions in the portrait rig's millimetres. Profiles are shared across
// all LODs, independent of NPC index and of where the character is met.
// Skin, hair, iris, jaw, chin, eye spacing, canthal tilt, opening, nose
// length, smile, iris radius, brow shape and individual features.
const ash = 0x252436,
  coal = 0x1b1b26,
  ice = 0xcbd6e8
const pale = 0xf6d9c6,
  warm = 0xeec0a1,
  olive = 0xd79c77,
  cream = 0xf5cdb4
const pupils = 0x38313c,
  pearl = 0xe1dfed,
  blue = 0x56b5eb,
  amber = 0xd6a73c
const arches = {
  bold: [12, 11, 2, 9],
  hard: [9, 11, 1, 6],
  fine: [15, 5, 4, 4],
  calm: [15, 3, 3, 5],
  lifted: [10, 13, 4, 5],
  round: [19, 1, 3, 5],
  broad: [11, 10, 5, 14],
  tired: [13, -2, 4, 6],
}
const profiles = Object.create(null)
function study(
  name,
  skin,
  hair,
  iris,
  jaw,
  chin,
  spacing,
  slope,
  opening,
  nose,
  smile,
  radius,
  arch,
  opts = {},
) {
  const age = opts.age ?? 0.18
  const slim = !!opts.slim
  const width = opts.width ?? (slim ? 85 : 88) + (jaw - 62) * 0.43
  const eye = opts.eye ?? Math.min(22, 16.9 + opening * 0.19)
  profiles[name] = {
    skin,
    hair,
    iris,
    slim,
    width,
    eye,
    nose,
    radius,
    arch: arches[arch],
    brow: tint(hair, 0.68),
    shape: [
      jaw,
      chin,
      spacing,
      slope,
      opening,
      0.8 + (jaw - 54) * 0.013,
      0.77 + 0.12 * nose + 0.14 * age,
      smile,
      age,
    ],
    y: -66 - (nose - 0.8) * 18 - 6 * age,
    mouth: (slim ? 22.8 : 26.4) + (jaw - 60) * 0.24 + smile * 0.54,
    round: slim || opening > 23,
    ...opts,
  }
}
const girl = { slim: true }
const leaf = { band: 'leaf' }
const girlLeaf = { ...girl, ...leaf }
const hyuga = { specialEye: 'byakugan' }
const veteran = { age: 0.87 }
// Konoha and the first Chūnin exam.
study('anko', cream, 0x51465f, 0x624452, 61, 24, 40, 4, 22, 1, 3, 9, 'lifted', girlLeaf)
study('chiriku', olive, 0x221f23, pupils, 73, 36, 39, 3, 12, 1.34, -2, 6, 'broad', { age: 0.53 })
study('choji', warm, 0x8b5642, pupils, 82, 42, 42, 2, 13, 0.91, 2, 6, 'calm', {
  ...leaf,
  bandColor: 0x173568,
  width: 100,
})
study('gaara', 0xf4d9d1, 0x952936, 0x9cdad0, 62, 19, 42, 5.2, 16.9, 1.09, -2.2, 8.5, 'hard', {
  bare: true,
  width: 86,
  liner: 0x201c29,
  eye: 21,
  irisLift: 0.81,
  mouth: 22.8,
  y: -67,
  specialEye: 'sand',
})
study('hinata', pale, 0x292a4d, 0xcac0e4, 61, 23, 39, 0.72, 22.7, 0.91, 0.7, 11.33, 'fine', {
  ...girl,
  ...hyuga,
  arch: [16.4, 0.3, 3.8, 3.13],
  brow: 0x3c3144,
  y: -63,
})
study('iruka', 0xe0a680, 0x362a28, pupils, 71, 34, 40, 2, 17, 1.21, 3.8, 8.2, 'calm', {
  ...leaf,
  bandColor: 0x162f5a,
})
study('kabuto', 0xe7bd9e, 0x9a9eae, pupils, 63, 26, 38, 3, 15, 1.15, 3, 7.2, 'hard', {
  ...leaf,
  glasses: 0x28222c,
})
study('kakashi', 0xe8c5ac, 0xc0c1d1, 0x454451, 64, 28, 39, -1.36, 13.75, 1.25, 1, 6.24, 'calm', {
  ...leaf,
  mask: true,
  bandTilt: 58,
  bandY: 42,
  brow: 0x534a50,
  arch: [12, -1, 2.71, 3.6],
  bandColor: 0x1d2541,
})
study('kiba', 0xd99878, 0x292329, pupils, 65, 24, 42, 5, 16, 1.13, 4, 6.7, 'hard', leaf)
study('orochimaru', 0xebe9dd, ash, 0xe9c555, 57, 20, 39, 5.5, 14, 1.21, 5, 7.8, 'lifted', {
  liner: 0x72476e,
  specialEye: 'snake',
  bare: true,
})
study('lee', 0xf3c8a9, 0x191925, 0x21202c, 65, 24, 41, 1.25, 32.6, 1.01, 1.5, 8.21, 'broad', {
  width: 89,
  eye: 17.31,
  irisLift: -0.82,
  mouth: 29,
  y: -69,
  brow: 0x12101a,
  specialEye: 'lee',
})
study('shikamaru', warm, 0x282529, 0x393133, 66, 27, 38.6, 2.2, 12.7, 1.16, -1.4, 6.45, 'hard', {
  arch: [8.14, 11.5, 1.1, 4.1],
  y: -70,
  irisLift: 0.24,
})
study('shino', cream, 0x2d2726, pupils, 65, 29, 41, 1, 14, 1.1, -2, 8, 'calm', {
  ...leaf,
  mask: true,
  glasses: 0x191722,
  dark: true,
  bandColor: 0x263967,
})
study('shizune', pale, 0x20202b, 0x3e3341, 60, 24, 41, 2, 21, 1.05, 1, 9.3, 'fine', girl)
study('teuchi', 0xd29b70, 0x504237, pupils, 78, 40, 43, 0, 3, 1.26, 6.4, 1.1, 'calm', {
  ...veteran,
  mouth: 39,
})
study('tsunade', cream, 0xe5cc8d, 0x8c633e, 63, 24, 41, 4.6, 17, 1.07, 0.4, 8.2, 'lifted', {
  ...girl,
  brow: 0x996145,
})
// The Sannin, the Akatsuki, the five nations and the Ōtsutsuki.
study('amado', 0xd59f7e, 0xd4cdc4, 0x54443b, 76, 37, 42, 1.6, 13, 1.32, -3, 6.8, 'bold', {
  ...veteran,
  glasses: 0x312c29,
  beard: true,
})
study('boro', 0xdeab89, 0xe2e1e2, 0x606d7a, 85, 42, 47, 3, 11, 1.43, 4, 6.2, 'bold', {
  width: 101,
  age: 0.66,
  mouth: 39,
})
study('code', 0xf5ddcf, 0xb03c36, 0x6ab5a5, 62, 23, 39, 3.7, 16, 1.12, -1, 8.3, 'hard')
study('danzo', 0xd29d7c, 0x292525, 0x29202b, 75, 38, 40, 1.1, 12, 1.34, -2.3, 6.2, 'bold', veteran)
study('deidara', cream, 0xe5b439, 0x829dc0, 62, 24, 40, 4.45, 20.25, 1.03, 3.81, 8.54, 'lifted', {
  band: 'rock',
  slash: true,
})
study('haku', pale, 0x21202a, pupils, 59, 23, 40, 1.7, 20, 0.97, 1.15, 9.4, 'fine', {
  slim: true,
  band: 'mist',
})
study('hashirama', 0xca916c, 0x2a2221, 0x483939, 72, 32, 41, 3, 14, 1.34, -1.7, 6.8, 'bold', leaf)
study('hidan', warm, 0xb5a6b0, 0x9d5262, 68, 31, 40, 4, 14, 1.18, 3.7, 7.7, 'hard')
study('hidari', 0xc8be94, 0x161622, 0x9186ae, 62, 24, 42, 4, 13, 1.15, -3, 9, 'hard', { specialEye: 'rings' })
study('isshiki', 0xd9d4df, 0xbab5bf, pearl, 70, 31, 42, 3.2, 12, 1.29, -4, 8.3, 'bold', {
  specialEye: 'wheel',
  bare: true,
})
study('jiraiya', 0xeab18c, 0xebe9de, 0x353039, 76, 34, 42, 2.65, 16.9, 1.34, 4.1, 7.14, 'bold', {
  age: 0.61,
  brow: 0xece7df,
  arch: [12, 11.2, 1.64, 6.75],
  y: -73.6,
  band: 'oil',
  bandColor: 0x774447,
})
study('jugo', 0xd2a27d, 0xe88228, 0x845341, 76, 34, 42, 4.5, 14, 1.26, -1, 7, 'bold')
study('kaguya', 0xf0f0ee, 0xdce9f1, pearl, 57, 21, 39, 4, 14, 1.07, -2, 8, 'fine', {
  ...hyuga,
  ...girl,
  bare: true,
  liner: 0x9b7a91,
})
study('kakuzu', 0x886553, 0x433833, 0x55b795, 73, 33, 40, 4, 14, 1.34, -2, 7, 'hard', {
  mask: true,
  band: 'fall',
  slash: true,
  sclera: 0xad4850,
})
study('kankuro', warm, coal, 0x572748, 69, 32, 42, 4.6, 13, 1.15, -3, 6.2, 'hard', {
  band: 'sand',
  liner: 0x502443,
})
study('karin', pale, 0xc42b45, 0xce3744, 60, 22, 40, 3.3, 22, 0.91, -0.5, 8.9, 'fine', {
  slim: true,
  glasses: 0x34212d,
})
study('bee', 0x88553f, 0xe0d5ae, 0x544d42, 80, 40, 43, 3.4, 11, 1.38, 1.2, 5.9, 'bold', {
  band: 'cloud',
  bandColor: 0xeee7d9,
  glasses: 0x1a161e,
  dark: true,
})
study('kisame', 0x91afc3, 0x1c2a43, 0x353544, 77, 34, 42, 4.73, 15.1, 1.245, 9.3, 3.93, 'hard', {
  band: 'mist',
  slash: true,
  bare: true,
  mouth: 43,
  eye: 20.43,
  y: -71,
  sclera: 0xe9f0f3,
})
study('konan', pale, 0x686b95, amber, 60, 22, 41, 4, 17, 1.08, -1.1, 8.3, 'fine', {
  ...girl,
  liner: 0x796491,
})
study('kushina', pale, 0x983044, 0x6a7287, 60, 23, 41, 2.3, 21, 1, 2, 9.4, 'calm', girl)
study('matsuri', 0xc9be94, 0x252328, 0x9785ac, 59, 21, 39, 4.1, 16, 1.03, -1, 9, 'fine', {
  ...girl,
  specialEye: 'rings',
})
study('minato', cream, 0xf2c741, 0x569bd1, 65, 25, 39.5, 1.87, 16.5, 1.09, 2.85, 8.4, 'hard', {
  ...leaf,
  arch: [12.5, 7.75, 2.95, 4.2],
  brow: 0x966131,
  y: -69,
  bandColor: 0x1d3158,
})
study('nagato', 0xe5d6cd, 0x81283b, 0xa094ba, 58, 21, 41, 2.6, 17, 1.14, -3, 10.5, 'tired', {
  specialEye: 'rings',
  liner: 0x534450,
})
study('obito', warm, 0x242739, pupils, 65, 27, 39, 3.3, 20, 0.91, 4, 8.6, 'lifted', {
  ...leaf,
  bandColor: 0x263452,
})
study('rin', cream, 0x614032, 0x633f32, 60, 23, 41, 1.7, 22, 0.9, 2, 9.8, 'fine', girlLeaf)
study('shisui', warm, 0x20232b, pupils, 64, 25, 41, 3.7, 15, 1.12, 0.5, 7.1, 'hard', leaf)
study('suigetsu', 0xe9e0db, 0xdfe6ed, 0x7f6a98, 63, 25, 39, 3.4, 18, 1.08, 6.1, 8.4, 'fine', {
  mouth: 35,
  y: -64,
  brow: 0x746e83,
})
study('temari', cream, 0xdfc173, 0x31758a, 62, 24, 41, 4.5, 17, 1.02, 0.9, 8.1, 'lifted', {
  ...girl,
  band: 'sand',
})
study('tobirama', 0xe4b698, 0xe2e4e6, 0x874946, 71, 31, 42, 4.6, 12, 1.28, -2.1, 6.6, 'hard', {
  ...leaf,
  bandColor: 0x999ca4,
})
study('toneri', 0xe3e6ee, 0xdbe2ef, 0x6dcbf8, 60, 23, 39, 3.3, 19, 1.07, -1.6, 9.6, 'fine', {
  brow: 0xb8b8c5,
})
study('yamato', 0xe4b495, 0x463634, 0x1c191d, 72, 33, 40, 3.7, 17, 1.23, -1.3, 8.2, 'bold', leaf)
study('zetsu', 0xe9e5e3, 0x6e8d49, 0xf4cc66, 64, 26, 42, 4, 17, 1.12, 1, 7.6, 'hard', { specialEye: 'split' })
// Konoha's younger generation and the members of Kara.
study('asuma', 0xd19671, 0x24232e, pupils, 72, 35, 41, 3.1, 15, 1.25, 0.9, 7, 'bold', {
  ...leaf,
  beard: true,
})
study('ayame', cream, 0x49302e, 0x4d3025, 61, 24, 40, 2.2, 20, 1.01, 2.5, 9.3, 'fine', girl)
study('boruto', cream, 0xf8ce4a, 0x4aafea, 62, 25, 39, 4, 22, 0.89, 3.2, 10.2, 'lifted', leaf)
study('chocho', 0xb87658, 0xac5836, amber, 76, 33, 42, 2.9, 21, 0.97, 2.4, 9.2, 'fine', {
  ...girlLeaf,
  bandColor: 0xe9e7da,
  width: 94,
})
study('daemon', cream, 0x16877c, 0x537db9, 62, 24, 40, 4.5, 21, 0.86, 5, 8.5, 'lifted')
study('deepa', 0xe1c7bb, 0x54414c, 0xa83c51, 68, 30, 40, 3.6, 13, 1.21, 4.3, 7, 'hard', { liner: 0x39263a })
study('delta', pale, 0xf5ea8b, 0xd1a045, 60, 21, 41, 4.5, 15, 1.11, -2.7, 7.7, 'lifted', {
  ...girl,
  brow: 0xceab5c,
  liner: 0xa75a75,
})
study('denki', pale, 0x30372e, 0x51673f, 61, 26, 39, 2.3, 23, 0.9, 1, 10.2, 'calm', {
  ...leaf,
  glasses: 0x222849,
})
study('guy', olive, 0x151723, pupils, 76, 36, 41, 4, 15, 1.31, 4.4, 7.6, 'broad', { mouth: 37 })
study('himawari', pale, 0x2c2d4d, blue, 60, 24, 40, 1.1, 25, 0.83, 2.1, 11.3, 'round', girl)
study('hiruzen', 0xc79a75, 0xccc6b5, pupils, 69, 34, 41, 0.8, 9.1, 1.3, -1, 5.3, 'tired', veteran)
study('ino', pale, 0xe8d8ae, 0x669da9, 59, 22, 41, 3.2, 21, 1.07, 2.2, 9.3, 'fine', girl)
study('inojin', 0xf8e5da, 0xeada9c, 0x6593a7, 61, 24, 40, 2, 19, 0.95, 1.5, 8.8, 'calm')
study('itachi', 0xf0cbb6, coal, 0xbe353c, 63, 24, 39.6, 2.34, 15.3, 1.17, -1.3, 7.59, 'hard', {
  ...leaf,
  arch: [10.4, 8.34, 0.9, 4.92],
  irisLift: -0.13,
  y: -70,
  slash: true,
  specialEye: 'sharingan',
})
study('iwabee', 0xb67c59, 0x3a292c, 0x4a353c, 69, 30, 41, 4.3, 14, 1.15, -1.6, 7.3, 'bold')
study('jigen', 0xf1dfd3, 0x201e26, 0x29212a, 65, 29, 41, 2.1, 10, 1.31, -2, 6, 'hard', { bare: true })
study('jura', 0xc0b48d, 0x1a2025, 0xa08caa, 70, 29, 41, 3.3, 12, 1.26, -2.3, 7.7, 'hard', {
  specialEye: 'rings',
})
study('koji', 0xddad8b, 0xd6cfc6, 0x7f674c, 72, 33, 42, 3, 14, 1.26, -2.4, 7, 'hard')
study('kawaki', warm, 0x252532, 0x6b6669, 63, 25, 41, 4.1, 16, 1.1, 0, 7.5, 'hard')
study('konohamaru', warm, 0x543b32, 0x38435b, 65, 28, 40, 3.2, 18.3, 1.07, 2.9, 8.4, 'lifted', leaf)
study('kurenai', pale, 0x303039, 0xb62832, 60, 23, 42, 3, 20, 1.06, 1.7, 9.3, 'fine', girlLeaf)
study('madara', 0xd6ac91, 0x161723, 0xc52c39, 69, 29, 40, 4.05, 14.4, 1.24, -2.6, 7.65, 'hard', {
  arch: [7.8, 11.9, 3.7, 6.1],
  age: 0.41,
  eye: 21.3,
  specialEye: 'sharingan',
})
study('metal', cream, 0x1c1c23, pupils, 62, 24, 40, 3.3, 22, 0.94, 1.2, 8.8, 'broad')
study('mitsuki', 0xebe9d4, ice, 0xd2b953, 59, 23, 40, 4.7, 15, 0.98, 2, 7.4, 'hard', {
  ...leaf,
  specialEye: 'snake',
})
study('neji', cream, 0x392d2c, 0xcfcbe2, 65, 25, 40, 3.65, 18.9, 1.08, -1.3, 9.41, 'lifted', {
  ...leaf,
  ...hyuga,
  arch: [8.6, 9.42, 1.74, 4.74],
  y: -68,
})
study('sai', 0xf6e6e3, 0x211e24, 0x2c2630, 61, 24, 40, 3, 15.2, 1.14, 1.2, 7.3, 'calm', leaf)
study('sarada', pale, 0x17202b, 0x2d222b, 59, 22, 40, 2.7, 23, 0.92, 1.3, 10.5, 'fine', {
  ...girlLeaf,
  glasses: 0xad1f2e,
})
study('sasori', cream, 0xb44352, 0x755049, 61, 23, 39, 3.6, 16, 1.11, -0.7, 7.9, 'hard', { liner: 0x735047 })
study('shikadai', cream, 0x29272b, 0x36777a, 64, 26, 40, 4.4, 13, 1, -1.1, 6.8, 'hard')
study('sumire', pale, 0x71598a, 0x553465, 59, 23, 40, 1.7, 22, 0.94, 1.8, 10.1, 'fine', {
  ...girlLeaf,
  bandY: 93,
})
study('tenten', cream, 0x382326, 0x623c2b, 60, 24, 40, 2.9, 20.5, 0.95, 2, 9.5, 'fine', {
  ...girlLeaf,
  bandColor: 0x142447,
})
study('victor', 0xca986f, 0x9b9088, pupils, 80, 41, 43, 2.2, 11, 1.38, -3, 6, 'tired', veteran)

// Additional motion and portrait studies follow the V4 sheet order.
// key skin hair iris jaw chin eyeSpacing lidTilt opening nose smile irisRadius brow age flags | form expression bridge eye brow smirk mouth | poise lead turn height stagger side
study('ada', 0xf4ddce, 0x24538e, 0x45cbea, 57, 21, 41, 2.8, 17.5, 1.01, 0.6, 9.4, 'fine', {
  age: 0.15,
  slim: true,
  specialEye: 'crescent',
  liner: 0x452438,
  lips: 0xb56a77,
})
study('aoba', warm, 0x29232a, pupils, 67, 28, 39, 2.4, 15, 1.12, 0.3, 7.3, 'hard', {
  age: 0.32,
  band: 'leaf',
  glasses: 0x24212a,
  dark: true,
})
study('atsui', 0xebc0a7, 0xefd668, 0x60402d, 67, 29, 41, 4.2, 17, 1.12, 2.4, 7.2, 'hard', { age: 0.22 })
study('raikage4', 0xa66752, 0xe7ce99, 0x90744d, 83, 42, 45, 4.2, 11.7, 1.38, -2.35, 6, 'broad', {
  age: 0.69,
  brow: 0xc8b891,
  width: 101,
})
study('raikage2', 0x8c523d, 0x2e1f21, 0xaa7f4e, 77, 37, 42, 3.1, 13, 1.32, -2, 6.7, 'broad', {
  age: 0.69,
  band: 'cloud',
  bandColor: 0xe9e5db,
  beard: true,
})
study('baki', 0xdca57d, 0x563727, pupils, 71, 33, 41, 3.8, 14.7, 1.16, -1.4, 6.3, 'hard', {
  age: 0.44,
  band: 'sand',
  bandY: 67,
})
study('bluebee', 0x996455, 0x27342d, 0x90838c, 66, 27, 41, 2, 17.5, 1.06, -0.2, 8.6, 'calm', { age: 0.28 })
study('cee', cream, 0xe9cd75, 0x292c32, 66, 30, 39, 1.4, 16.9, 1.12, -0.6, 7.9, 'calm', {
  age: 0.26,
  band: 'cloud',
})
study('chojuro', 0xf2d4b8, 0x869cb6, 0x534d49, 64, 25, 40, 1.6, 15.1, 0.96, -1.1, 7.6, 'calm', {
  age: 0.16,
  glasses: 0x413231,
})
study('choza', 0xdca481, 0xb33d43, 0x3e3435, 86, 43, 44, 2.3, 11.5, 1.23, -0.8, 6.1, 'bold', {
  age: 0.51,
  width: 104,
})
study('darui', 0x895441, 0xece5ce, 0x3e302e, 70, 33, 40, 1.1, 13.4, 1.22, -0.5, 6.4, 'tired', { age: 0.33 })
study('dokku', 0xe7b39d, 0x312626, 0x483535, 82, 40, 44, 0.7, 13, 1.16, 4.2, 6.5, 'broad', {
  age: 0.47,
  glasses: 0x52444b,
  width: 103,
})
study('ebizo', 0xb88c74, 0x635459, 0x473033, 68, 33, 42, -2.6, 9.1, 1.39, -3, 5.6, 'tired', { age: 0.98 })
study('foo', 0xe9ba9d, 0xbc6d48, 0xb68853, 64, 27, 39, 3.1, 13.9, 1.15, -1.3, 7.3, 'hard', {
  age: 0.27,
  band: 'leaf',
})
study('fuguki', 0xdca588, 0xc05a28, 0x4b3839, 85, 43, 44, 3.7, 12.5, 1.28, -1.1, 6.4, 'bold', {
  age: 0.49,
  band: 'mist',
  width: 102,
})
study('fuu', 0xc88764, 0x64b7aa, 0xff8731, 59, 23, 41, 2.4, 24.7, 0.85, 3.7, 10.1, 'fine', {
  age: 0.09,
  slim: true,
  specialEye: 'amber',
})
study('gakido', 0xc99e83, 0xd96726, 0xa994cd, 84, 39, 43, 2.7, 14.1, 1.11, -1.7, 9.3, 'hard', {
  age: 0.32,
  band: 'rain',
  slash: true,
  specialEye: 'rings',
  width: 102,
})
study('gengetsu', 0xe9b793, 0xc79853, 0xa3b3bd, 71, 32, 41, 4.9, 12.5, 1.3, 4.8, 6.2, 'hard', {
  age: 0.56,
  bare: true,
})
study('genma', 0xe2b193, 0x4b3430, 0x564235, 69, 30, 42, 2.9, 13.4, 1.13, -0.4, 7.2, 'hard', { age: 0.35 })
study('ginkaku', 0xebc7a3, 0xc9c1d0, 0x8d7a60, 79, 39, 43, 4.6, 12, 1.28, -1.8, 6.3, 'hard', {
  age: 0.47,
  band: 'cloud',
  sclera: 0x292632,
  liner: 0x2a2029,
})
study('gozu', 0xe4b49d, 0x292331, 0x514447, 66, 28, 40, 4.1, 13.2, 1.16, -0.3, 6, 'hard', {
  age: 0.31,
  band: 'mist',
  mask: true,
})
study('hagoromo', 0xe6d9cd, 0xb5a494, 0xb09acb, 73, 32, 42, 4.4, 14.3, 1.35, -3.7, 8.9, 'hard', {
  age: 0.92,
  specialEye: 'rings',
})
study('hamura', 0xe4dbd6, 0xcecad8, pearl, 65, 29, 41, 5.4, 16.1, 1.23, -1.9, 8.6, 'hard', {
  age: 0.42,
  specialEye: 'byakugan',
})
study('han', 0xd79d7c, 0x563839, 0x793b28, 76, 34, 44, 3.3, 14.7, 1.18, -0.7, 7.6, 'bold', {
  age: 0.46,
  mask: true,
  band: 'rock',
  bandColor: 0x28232c,
  bandY: 51,
})
study('hana', 0xf0c8b3, 0x482e34, 0x523c39, 60, 22, 40, 2.2, 19.3, 0.92, 1.28, 8.8, 'lifted', {
  age: 0.17,
  slim: true,
})
study('hanare', 0xf0dcd2, 0x29282c, 0x705845, 58, 22, 41, 0.6, 21, 1.02, 0.95, 9.3, 'fine', {
  age: 0.22,
  slim: true,
})
study('hanzo', 0xc2937d, 0x55524e, 0x614336, 76, 39, 45, 3.7, 15.8, 1.32, -1.8, 7.5, 'bold', {
  age: 0.69,
  band: 'rain',
  mask: true,
})
study('hayate', 0xdfb397, 0x30282b, 0x544438, 64, 28, 41, 1.5, 12.8, 1.2, -1.6, 6.6, 'tired', {
  age: 0.34,
  band: 'leaf',
  bandTilt: -12,
  liner: 0x805955,
})
study('hizashi', 0xd2a287, 0x3a2826, pearl, 68, 32, 42, 3.2, 15, 1.17, -0.23, 7.6, 'hard', {
  age: 0.42,
  specialEye: 'byakugan',
})
study('inari', cream, 0x221e24, 0x3c3231, 57, 21, 41, -0.73, 23.7, 0.79, -1.6, 10.8, 'tired', {
  age: 0.03,
  y: -59,
})
study('inoichi', 0xe2b08b, 0xe6c780, 0x766d5c, 71, 33, 42, 3.9, 13.7, 1.21, -1.4, 6.6, 'bold', {
  age: 0.51,
  band: 'leaf',
})
study('isaribi', 0xc4bb9b, 0x252327, 0x9cb6ad, 61, 24, 40, 1.2, 22.8, 0.94, -0.87, 10.1, 'fine', {
  age: 0.12,
  slim: true,
  liner: 0x52625b,
})
study('iwashi', 0xe4b394, 0x342d35, 0x665044, 66, 27, 41, 1.3, 13.4, 1.16, 2.4, 6.7, 'tired', {
  age: 0.31,
  band: 'leaf',
  bandY: 53,
})
study('izuna', 0xe9ba9d, 0x202337, 0xd62236, 62, 25, 40, 4.7, 16, 1.14, -0.96, 8.3, 'hard', {
  age: 0.21,
  specialEye: 'sharingan',
})
study('jigokudo', 0xd8b199, 0xd3612e, 0xac97cc, 71, 32, 41, 4.9, 14.4, 1.26, 1.47, 9.3, 'hard', {
  age: 0.48,
  band: 'rain',
  slash: true,
  specialEye: 'rings',
})
study('jinin', 0xd2a48a, 0x29212b, 0x474147, 76, 41, 42, 4.8, 15, 1.29, -2.25, 6.66, 'hard', {
  age: 0.51,
  band: 'mist',
  beard: true,
})
study('jinpachi', 0xcc9475, 0x291b1d, 0x4b372a, 73, 35, 44, 3.8, 13.6, 1.37, -1.1, 6.3, 'bold', {
  age: 0.51,
  band: 'mist',
  beard: true,
})
study('jirobo', 0xebc09c, 0xcf642e, 0x443036, 85, 43, 41, 4.5, 11.6, 0.94, -1.9, 5.2, 'hard', {
  age: 0.14,
  width: 105,
})
study('kagami', 0xe1b394, 0x241f28, 0xd63834, 66, 29, 40, 3.1, 17.4, 1.12, -0.92, 8.37, 'calm', {
  age: 0.24,
  band: 'leaf',
  specialEye: 'sharingan',
})
study('kagura', 0xf2cdb5, 0xdcca9b, 0xc4829f, 59, 23, 40, 1.9, 19.3, 0.97, 0.1, 9.3, 'fine', {
  age: 0.13,
  band: 'mist',
  bandY: 67,
})
study('kakko', 0xb88a69, 0x594b49, 0x422e29, 74, 35, 43, 3.3, 15.2, 1.22, -1.66, 6.8, 'hard', { age: 0.52 })
study('kidomaru', 0x995e39, 0x30251f, 0x4d3626, 64, 28, 41, 3.1, 17.7, 1.06, 3.46, 7.4, 'lifted', {
  band: 'sound',
  bandY: 69,
})
study('kimimaro', 0xf0d9c7, 0xe1deda, 0x358879, 61, 23, 41, 3.6, 15.3, 1.05, -1.7, 7.54, 'fine', {
  age: 0.14,
  liner: 0x89354c,
})
study('kin', 0xf3ccaf, 0x202031, 0x3c3230, 59, 24, 40, 4.16, 19.4, 0.95, 1.75, 8.61, 'lifted', {
  age: 0.14,
  slim: true,
  band: 'sound',
})
study('kinkaku', 0xc68c68, 0xcf9f47, 0xa88255, 81, 39, 45, 4.1, 13.6, 1.37, -1.7, 6.16, 'bold', {
  age: 0.52,
  band: 'cloud',
  bandColor: 0x634577,
  sclera: 0x292632,
  liner: 0x2a2029,
})
study('kurotsuchi', 0xf4cbb2, 0x292733, 0x302732, 60, 23, 41, 3.86, 18, 0.94, 2.3, 8.7, 'fine', {
  age: 0.16,
  slim: true,
  band: 'rock',
  liner: 0x883840,
})
study('kushimaru', 0xe8c0aa, 0xb89c63, 0x3c3738, 63, 23, 42, 4.36, 11.9, 1.17, 0.7, 6.6, 'hard', {
  age: 0.31,
})
study('mamushi', 0xc8ae8a, 0x534936, 0xa18aba, 69, 32, 41, 2.87, 15.4, 1.16, -1.04, 9.5, 'hard', {
  age: 0.42,
  specialEye: 'rings',
  bare: true,
  liner: 0x564757,
})
study('mangetsu', 0xf0d8c6, 0xd5dcde, 0x78699a, 65, 27, 42, 4.1, 14.9, 1.08, 3.3, 6.95, 'hard', {
  age: 0.23,
  band: 'mist',
})
study('mei', 0xf4d5c4, 0x8d4122, 0x44a185, 61, 24, 41, 3.1, 17.8, 1.03, 2.3, 8.82, 'fine', {
  age: 0.33,
  slim: true,
  liner: 0x733e50,
  lips: 0xc9486b,
})
study('meizu', 0xe9c6a9, 0x2c2431, 0x484654, 69, 29, 41, 4.8, 13.8, 1.17, -0.3, 6.4, 'hard', {
  age: 0.29,
  band: 'mist',
  mask: true,
})
study('midare', 0xddaf8f, 0x3e3130, 0x4d433c, 66, 29, 43, 1.8, 14.3, 1.15, -1.6, 6.8, 'hard', {
  age: 0.31,
  band: 'rain',
  bandY: 54,
})
study('mifune', 0xdca881, 0x5b4638, 0x50453f, 73, 36, 42, 2.3, 14.4, 1.36, -2.8, 6.35, 'bold', {
  age: 0.88,
  beard: true,
})
study('dai', 0xd5946e, 0x1b1b25, 0x2c2530, 77, 39, 42, 2.9, 21, 1.21, 4.89, 7.12, 'broad', {
  age: 0.43,
  brow: 0x18141a,
})
study('miina', 0xf2c9b9, 0x8f4749, 0x9f525f, 56, 21, 41, -1, 26.5, 0.74, -0.7, 11.95, 'round', {
  age: 0.04,
  slim: true,
  y: -59,
})
study('mirai', 0xf3d6c6, 0x22263a, 0xb6494e, 58, 22, 41, 2.9, 21.3, 0.89, 0.78, 9.58, 'fine', {
  age: 0.12,
  slim: true,
  band: 'leaf',
})
study('misumi', 0xc89472, 0x32262c, 0x543b34, 70, 30, 41, 0.6, 11.3, 1.24, -0.9, 6.5, 'hard', {
  age: 0.38,
  band: 'leaf',
  glasses: 0x24202b,
  mask: true,
})
study('mito', 0xf0d1bf, 0x912b45, 0x3c3130, 62, 23, 41, 3.2, 16.8, 1.01, 0.76, 8.48, 'fine', {
  age: 0.33,
  slim: true,
  liner: 0x583038,
  lips: 0xc45364,
})
study('moegi', 0xf3ceb4, 0xd9a655, 0x754036, 61, 24, 41, 2.26, 19.1, 1.01, 1.3, 9.29, 'fine', {
  age: 0.24,
  slim: true,
  band: 'leaf',
})
study('momoshiki', 0xf1eff2, 0xd3cadf, 0xe1dce8, 61, 20, 41, 4.45, 16, 1.09, -0.13, 8.52, 'hard', {
  age: 0.21,
  specialEye: 'byakugan',
  bare: true,
  liner: 0x605461,
})
study('mu', 0xd1ab94, 0x77494a, 0x4f4641, 66, 29, 40, 2.4, 15, 1.24, -2, 6.4, 'tired', {
  age: 0.63,
  sclera: 0x675b5c,
  liner: 0x382832,
})
study('mubi', 0xe8c0a3, 0x383034, 0x46454d, 65, 29, 39, 2.2, 15.1, 1.12, -0.1, 6.9, 'calm', {
  age: 0.23,
  band: 'rain',
  mask: true,
})
study('natsuhi', 0xe9bb9a, 0x784442, 0x80904c, 63, 25, 41, 1.8, 18, 1.12, -0.82, 8.86, 'fine', {
  age: 0.37,
  slim: true,
  band: 'star',
})
study('nono', 0xf1cfb9, 0xd4b17b, 0x9e795c, 61, 24, 40, 0.4, 16.3, 0.99, 3.17, 8.12, 'round', {
  age: 0.31,
  slim: true,
  glasses: 0x493732,
})
study('oboro', 0xd0a481, 0x433338, 0x594745, 70, 33, 42, 3.3, 18.4, 1.19, -0.45, 5.86, 'hard', {
  age: 0.32,
  band: 'rain',
  mask: true,
})
study('onoki', 0xc38362, 0xd7cebc, 0x443639, 74, 37, 41, 3.2, 16.5, 1.35, -2.57, 6.91, 'broad', {
  age: 1,
  beard: true,
  brow: 0xe6dfca,
})
study('omoi', 0x9e6248, 0xe6e0d1, 0x493530, 64, 28, 40, 1.6, 15.1, 1.06, -0.97, 7.3, 'hard', {
  age: 0.19,
  band: 'cloud',
})
study('pain', 0xe7bd9e, 0xe66926, 0xa28ec7, 66, 26, 41, 4.1, 16.5, 1.11, -1.95, 9.91, 'hard', {
  age: 0.24,
  band: 'rain',
  specialEye: 'rings',
  slash: true,
  liner: 0x462432,
})
study('pakura', 0xe8bd9f, 0x316551, 0x845744, 61, 23, 40, 4.3, 15.97, 1.06, -0.37, 7.92, 'fine', {
  age: 0.27,
  slim: true,
  liner: 0x87374e,
})
study('raido', 0xdeac89, 0x27232c, 0x434140, 71, 32, 41, 1.3, 14.6, 1.24, -1.5, 6.97, 'bold', {
  age: 0.42,
  band: 'leaf',
})
study('rasa', 0xcd9171, 0x833539, 0x756a58, 70, 33, 42, 3.4, 14.3, 1.18, -0.7, 6.23, 'hard', { age: 0.44 })
study('reto', 0xd59571, 0x493331, 0x445762, 78, 39, 42, 5.1, 12, 1.31, -3.2, 6.81, 'bold', { age: 0.77 })
study('sakon', 0xd4b8aa, 0x817f99, 0x584c54, 62, 25, 41, 5.27, 14.6, 1.13, 4.67, 6.5, 'hard', {
  age: 0.16,
  liner: 0x554142,
  lips: 0x3f4848,
})
study('sakumo', 0xe8b99a, 0xc6c6d5, 0x544d53, 68, 31, 41, 1.8, 13.67, 1.22, 1.5, 6.68, 'calm', {
  age: 0.44,
  band: 'leaf',
})
study('samui', 0xf2d5bf, 0xecd27c, 0x69808d, 61, 24, 41, 2.4, 14, 1.03, -1.2, 7.6, 'fine', {
  age: 0.26,
  slim: true,
})
study('shibi', 0xd8a281, 0x37262b, 0x47383b, 73, 32, 42, 2.66, 12.52, 1.33, -1.5, 6.36, 'bold', {
  age: 0.54,
  mask: true,
  glasses: 0x24212a,
  dark: true,
  beard: true,
})
study('shigure', 0xd9b09b, 0xccbbbb, 0x575056, 69, 29, 40, 3.31, 14.7, 1.16, 0.61, 6.4, 'hard', {
  age: 0.29,
  band: 'rain',
})
study('shikaku', 0xd79972, 0x33292b, 0x4e3736, 73, 34, 41, 3.6, 12, 1.19, 0.51, 6.72, 'hard', {
  age: 0.47,
  beard: true,
})
study('shin', 0xe9baa9, 0x4e4c71, 0x2a2030, 61, 23, 41, 3.61, 18.67, 1.05, -1.58, 8.17, 'hard', {
  age: 0.14,
  sclera: 0x211921,
})
study('shinuchiha', 0xcbc5cf, 0x514b57, 0xbf1c29, 68, 29, 44, 3.31, 13.68, 1.24, -1.44, 7.63, 'hard', {
  age: 0.42,
  specialEye: 'sharingan',
  bare: true,
  liner: 0x674852,
})
study('shinku', 0xc59376, 0x322429, 0x9b423c, 75, 37, 41, 2.63, 14.3, 1.26, -2.7, 7.14, 'hard', {
  age: 0.63,
  band: 'leaf',
})
study('shiseru', 0xe4b8ab, 0x211d26, 0x58839e, 62, 25, 40, 3.31, 16, 1.06, 0.2, 8.31, 'fine', {
  age: 0.31,
  slim: true,
  lips: 0x9a2c39,
})
study('shizuma', 0xcbd1d2, 0x31302e, 0x659184, 67, 25, 41, 4.64, 14.18, 1.12, 3.66, 6.67, 'hard', {
  age: 0.22,
  band: 'mist',
})
study('shurado', 0xd1a788, 0xd46729, 0xa18cc2, 81, 42, 45, 2.66, 18.1, 1.19, 4.62, 9.78, 'hard', {
  age: 0.35,
  band: 'rain',
  specialEye: 'rings',
  slash: true,
  width: 101,
})
study('sora', 0xe8ba9d, 0x3e4358, 0x536877, 60, 24, 40, 3.33, 18.49, 0.96, -0.63, 8.61, 'hard', { age: 0.11 })
study('sumashi', 0xd29f81, 0x35282c, 0x523831, 68, 32, 42, 1.9, 15.2, 1.21, 0.8, 7.18, 'calm', {
  age: 0.36,
  band: 'rock',
})
study('tatsuma', 0xd5a381, 0x32272e, 0x513d3c, 66, 30, 39, 2.27, 14.8, 1.2, -1.91, 7.6, 'hard', {
  age: 0.36,
  mask: true,
  band: 'leaf',
  glasses: 0x24212a,
  dark: true,
})
study('tayuya', 0xe7bb9c, 0xa94052, 0x55404a, 59, 22, 40, 3.65, 15.7, 1.01, 0.26, 7.81, 'fine', {
  age: 0.15,
  slim: true,
  liner: 0x753748,
})
study('toroi', 0xb77d56, 0x827475, 0x5d5049, 77, 39, 42, 3.1, 13.6, 1.31, -1.16, 6.58, 'broad', {
  age: 0.55,
  band: 'cloud',
  liner: 0x322830,
})
study('torune', 0xdcae94, 0x272034, 0x403739, 66, 29, 40, 2.41, 14.5, 1.12, -0.5, 7.3, 'calm', {
  age: 0.21,
  band: 'leaf',
})
study('udon', 0xf0c5a6, 0x7d664f, 0x735842, 57, 23, 41, -0.73, 14, 0.81, 0.31, 7.22, 'tired', {
  age: 0.04,
  glasses: 0x39303b,
  y: -59,
})
study('utakata', 0xf1ceba, 0x38292a, 0x635142, 63, 25, 40, 2.47, 15.6, 1.17, 0.72, 7.69, 'calm', {
  age: 0.22,
})
study('yagura', 0xeac6b1, 0x918371, 0xbd6392, 60, 23, 41, 2.45, 19.8, 0.91, 0.54, 9.24, 'hard', { age: 0.16 })
study('yahiko', 0xdba985, 0xdf6225, 0x4f403b, 65, 27, 41, 3.18, 17.42, 1.07, 0.74, 7.9, 'lifted', {
  age: 0.22,
  band: 'rain',
})
study('yashamaru', 0xeec6a6, 0xdeb878, 0x584669, 61, 23, 40, 1.17, 20.4, 0.93, 1.57, 9.1, 'fine')
study('yoroi', 0xe1b59a, 0x211e23, 0x473533, 71, 32, 42, 2.23, 13.1, 1.27, -0.8, 6.6, 'hard', {
  age: 0.43,
  band: 'leaf',
  glasses: 0x24212a,
  dark: true,
  mask: true,
})
study('yugao', 0xf2ccba, 0x633450, 0x543641, 61, 22, 40, 3.61, 17.28, 1.05, -0.24, 8.4, 'fine', {
  age: 0.23,
  slim: true,
  liner: 0x743653,
  lips: 0xad404e,
})
study('yugito', 0xf0c59e, 0xd5ae77, 0x70624d, 62, 25, 40, 4.61, 15.77, 1.09, -0.93, 7.94, 'lifted', {
  age: 0.26,
  slim: true,
  band: 'cloud',
  specialEye: 'snake',
})
study('yurui', 0xa87051, 0xe8d9ba, 0x524344, 63, 27, 41, 1.45, 13.7, 1.02, 2.44, 6.83, 'tired', {
  age: 0.16,
  band: 'cloud',
  bandTilt: -8,
})
study('yukimaru', 0xeacdbb, 0x998978, 0x874e74, 57, 21, 41, 1.13, 20.82, 0.86, 1.36, 9.82, 'round', {
  age: 0.08,
  y: -59,
})
study('zabuza', 0xcabcb9, 0x16141f, 0x43332e, 69, 29, 42, 2.3, 15.26, 1.26, -2.31, 5.83, 'hard', {
  age: 0.37,
  band: 'mist',
  bandColor: 0x25212b,
  mask: true,
  bare: true,
  liner: 0x9f8584,
  irisLift: 1.04,
})
study('roshi', 0xe7ac84, 0xae454e, 0x492c28, 74, 32, 41, 2.3, 14.8, 1.17, -1.6, 6.12, 'hard', {
  age: 0.56,
  band: 'rock',
  bandColor: 0x493833,
  width: 94,
  beard: true,
})
study('bunpuku', 0xc99c7b, 0xe7e0ca, 0x473633, 62, 24, 39, -1.65, 14.47, 1.43, -1.61, 8.11, 'tired', {
  age: 1.04,
  width: 88,
  bare: true,
  beard: true,
  liner: 0xa27860,
})
study('zaku', 0xe3b092, 0x29232e, 0x4b3837, 63, 24, 41, 3.24, 18.43, 1.06, 3.36, 7.94, 'hard', {
  age: 0.16,
  band: 'sound',
})
study('zo', 0xe1ac8e, 0x543f41, 0x32212e, 68, 30, 42, 2.77, 14.5, 1.14, 0.76, 7.15, 'hard', { age: 0.34 })
study('zori', 0xd99b75, 0xc2bcc2, 0x543741, 70, 31, 41, 3.17, 13.42, 1.16, 1.32, 6.52, 'hard', { age: 0.31 })
// Supplementary sheets have no independent close-up. Proportions and eye colours are estimates from the wide shots.
study('garo', 0xb3795b, 0x573e34, 0x523437, 83, 41, 44, 2.32, 12.27, 1.33, -2.45, 6.7, 'broad', {
  age: 0.69,
  width: 104,
})
study('guren', 0xddc2b8, 0x454054, 0x484054, 57, 22, 40, 1.75, 22.8, 0.78, -0.86, 10.1, 'fine', {
  age: 0.06,
  slim: true,
  y: -59,
})
study('ryu', 0xd1b69b, 0x342e33, 0x9e8cbc, 62, 24, 41, 3.86, 14, 1.04, -0.44, 9.67, 'hard', {
  specialEye: 'rings',
  liner: 0x462638,
})
// Additional V4 subjects from the complementary action and group views.
study('motoi', 0xbb8566, 0x452e23, 0x4b382d, 69, 32, 41, 4.12, 14.2, 1.27, -2.72, 5.77, 'hard', { age: 0.47 })
study('kurozuka', 0xd6a185, 0x392d26, 0x191821, 70, 29, 42, 3.8, 12.6, 1.26, -2.7, 6.1, 'hard', { age: 0.32 })
study('princesschiyo', 0xf6daca, 0x432631, 0x382227, 56, 21, 41, 1.14, 21.63, 0.91, -0.31, 10.1, 'fine', {
  age: 0.1,
  slim: true,
  lips: 0xc17c7f,
})
study('ugai', 0xd9a180, 0x483129, 0x372a26, 75, 37, 41, -0.74, 13.6, 1.26, 0.13, 6.84, 'calm', {
  age: 0.51,
  beard: true,
})
study('ameyuri', 0xebc7b6, 0x892c3d, 0xe6ded6, 58, 23, 42, 4.73, 14.85, 1.03, -0.9, 7.3, 'hard', {
  age: 0.21,
  band: 'mist',
  slim: true,
  bandColor: 0x191823,
  liner: 0x28202e,
})
study('chukichi', 0xc39780, 0x332938, 0x4a2935, 82, 44, 43, -1.2, 12.94, 1.26, -1.84, 7.1, 'calm', {
  age: 0.54,
  band: 'mist',
  bandColor: 0x302b4d,
  width: 104,
})
study('doki', 0x776d68, 0x353039, 0x261e26, 72, 33, 41, 2.13, 13.5, 1.26, -2.24, 7.6, 'hard', {
  age: 0.44,
  bare: true,
})
study('ichirouta', 0xf0cfb7, 0xcac5cc, 0x679bab, 63, 26, 41, 2.76, 17.63, 1.12, 2.41, 7.93, 'fine', {
  age: 0.17,
  band: 'mist',
  bandColor: 0x711e31,
})
study('ishikawa', 0xc78e69, 0xddddd9, 0x584842, 79, 38, 42, 3.41, 12.67, 1.46, -3.1, 6.88, 'broad', {
  age: 0.98,
  beard: true,
})
study('kinshiki', 0xd7d4da, 0xe0e1e0, 0xe1d7f0, 83, 44, 41, 5.37, 13.7, 1.37, -2.06, 8.44, 'bold', {
  age: 0.54,
  width: 102,
  specialEye: 'byakugan',
  bare: true,
})
study('koharu', 0xd5a385, 0x94888c, 0x3e3030, 61, 24, 40, -1.61, 11.84, 1.16, -1.96, 6.74, 'fine', {
  age: 0.99,
  slim: true,
})
study('komugi', 0xd29f83, 0x22202d, 0x3e2e29, 69, 31, 41, -0.72, 11.8, 1.28, -1.19, 6.71, 'tired', {
  age: 0.45,
  band: 'leaf',
  beard: true,
  bandColor: 0x193056,
})
study('mizuki', 0xdcae94, 0xbdbccc, 0x725e48, 66, 28, 42, 4.21, 13.9, 1.21, 4.27, 6.1, 'hard', {
  age: 0.26,
  band: 'leaf',
  bandColor: 0x1b182b,
})
study('sabu', 0xb77e5d, 0x282126, 0x352725, 76, 36, 42, 4.3, 14.63, 1.27, -1.97, 6.24, 'broad', { age: 0.69 })
study('tomaru', 0xf0ceb5, 0x25222a, 0x332931, 59, 23, 41, 0.91, 19.71, 0.77, 3.69, 8.98, 'lifted', {
  age: 0.03,
  y: -59,
})
study('tonbo', 0xe5bba0, 0x484145, 0x392a2d, 63, 27, 41, 1.72, 15.36, 1.17, -0.3, 7.17, 'calm', { age: 0.22 })
study('torifu', 0xc89e7a, 0x524238, 0x322c26, 84, 44, 43, 2.63, 17.41, 1.18, -1.07, 7.11, 'bold', {
  age: 0.34,
  band: 'leaf',
  bandColor: 0x302b27,
  width: 105,
})
study('tsunami', 0xefc6af, 0x29233f, 0x513d38, 59, 23, 40, 1.67, 16.27, 1.08, 1.13, 8.41, 'fine', {
  age: 0.31,
  slim: true,
  lips: 0xb96971,
})

export function headProfile(character) {
  const p = profiles[character]
  if (!p) throw new RangeError('Unknown portrait ' + character)
  return p
}

// Map the iris surface rather than laying decals across the lids. This
// makes the tomoe, rings and slit pupils deform with the gaze controls.
export function castEye(p, s, i, j, steps, hi) {
  const edge = hi ? 6 : 4
  const f = i / steps
  const phase = cos(TAU * f)
  const ink = 0x171421
  switch (p.specialEye) {
    case 'crescent': {
      // Ada's turquoise crescent inside a darker blue iris.
      if (j >= edge) return 0x112345
      const x = sin(TAU * f) * s
      if (j < 2) return 0x122238
      const rim = j === edge - 1 || x < -0.47
      return tint(rim ? 0x75edff : 0x286b9c, 1 - 0.22 * phase)
    }
    case 'byakugan':
      if (j >= edge) return 0x665d76
      return tint(p.iris, 1 - 0.134 * phase - (j === 1 ? 0.116 : 0) + 0.016 * sin(TAU * f * 11))
    case 'split':
      return j >= edge ? 0x745220 : s < 0 && j < 2 ? ink : 0xf7de6d
    case 'rings':
      if (!hi) return [ink, 0x9488b3, 0x403751, 0xa596c0, 0x352449][j]
      if (j <= 1 || j === 14) return ink
      return tint(p.iris, ([4, 8, 12].includes(j) ? 0.38 : 1.04) - 0.07 * phase)
    case 'sharingan':
      if (hi) {
        // The three comma shapes are drawn separately on the moving lens.
        if (j === 3) return 0x801029
        if (j === 2 || j === 4 || j === 5) return tint(0xe82b35, 1 - 0.29 * phase + 0.038 * sin(13 * TAU * f))
      }
      break
    case 'wheel':
      if (s < 0) return j >= edge ? 0x72627a : 0xd7d3dd
      return j >= edge || j < 2 || sin(TAU * 8 * f) > 0.42 ? ink : 0xffc63a
    case 'amber':
      if (j >= edge) return 0x9f4b22
      return tint(p.iris, 0.91 - 0.12 * phase + 0.046 * sin(f * TAU * 13))
    case 'sand':
      // The mint iris has a dark limbus but no black central pupil.
      if (j >= (hi ? 6 : 3)) return 0x243b41
      return tint(p.iris, 0.904 - 0.202 * phase + 0.037 * sin(11 * TAU * f) + (j === 3 ? 0.089 : 0))
    case 'lee':
      if (j < 3 || j >= edge) return 0x100f16
      return tint(p.iris, 0.87 - 0.345 * phase + 0.05 * sin(13 * TAU * f))
  }
  return j < 2 || j >= edge ? ink : tint(p.iris, 1.04 - 0.23 * phase)
}

// Every stroke is resampled on the head cross-sections, including the
// cheeks and sides of the nose. Coordinates follow the printed front view.
export function castPaint(b, v, p, point, section) {
  const id = v.character,
    hi = v.hi
  const ink = 0x251a23,
    maroon = 0x8e2636,
    violet = 0x64284b
  const palette = tint(v.skin, 0.55),
    crease = tint(v.skin, 0.71)
  const at = (x, y, d) => point(-clamp(x, -section(y)[0] + 0.55, section(y)[0] - 0.55), y, d)
  const line = (points, radii, c, d = 1.3, mat = FACE_INK) => {
    const path = [],
      radiiMM = []
    const widths = typeof radii === 'number' ? points.map(() => radii) : radii
    for (let i = 1; i < points.length; i++) {
      const [x0, y0] = points[i - 1],
        [x1, y1] = points[i]
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (hi ? 4 : 9)))
      for (let j = i === 1 ? 0 : 1; j <= n; j++) {
        const f = j / n
        path.push(at(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, d))
        radiiMM.push(0.001 * (widths[i - 1] + (widths[i] - widths[i - 1]) * f))
      }
    }
    b.pipe(path, radiiMM, c, mat, hi ? 6 : 4)
  }
  const dot = (x, y, r, c, d = 1.5, mat = 22) => {
    const pos = at(x, y, d)
    b.ball(pos.x, pos.y, pos.z, r * 0.001, r * 0.001, r * 0.0007, c, mat, hi ? 10 : 6)
  }
  // Flat infill between left and right rails, for cheek and forehead paint.
  const patch = (rows, c, depth = 1.65, samples = 9) => {
    const strips = []
    for (let j = 1; j < rows.length; j++) {
      const a = rows[j - 1],
        z = rows[j],
        n = Math.max(1, Math.ceil(Math.abs(z[0] - a[0]) / (hi ? 4 : 11)))
      for (let k = j === 1 ? 0 : 1; k <= n; k++) {
        const [y, left, right] = a.map((x, l) => x + ((z[l] - x) * k) / n)
        strips.push(array(samples, (i) => at(left + ((right - left) * i) / (samples - 1), y, depth)))
      }
    }
    b.skin(strips, c, FACE_INK, true, false)
  }
  const diamond = (x, y, w, h, c) =>
    patch(
      [
        [y - h, x - 0.2, x + 0.2],
        [y, x - w, x + w],
        [y + h, x - 0.2, x + 0.2],
      ],
      c,
    )
  const spiral = (x, y, r, turns, c, thickness, s = 1) => {
    const n = hi ? 39 : 19
    line(
      array(n, (i) => {
        const a = i / (n - 1),
          f = r * (1 - a * 0.93)
        return [x + s * f * cos(a * TAU * turns), y + f * sin(a * TAU * turns)]
      }),
      thickness,
      c,
      1.7,
    )
  }

  // Mounted lenses, piercings, pipes and eye shields use the same head
  // coordinates as the skin artwork. Positive depth faces the viewer.
  const metalInk = 0x282630,
    steel = 0x797b80
  const mount = (x, y, z, w, h, d, c, m = 23) =>
    b.ball(-x * 0.001, y * 0.001, -z * 0.001, w * 0.001, h * 0.001, d * 0.001, c, m, hi ? 16 : 8)
  const wire = (points, w, c, m = 23) =>
    b.pipe(
      points.map(([x, y, z]) => V(-x * 0.001, y * 0.001, -z * 0.001)),
      w * 0.001,
      c,
      m,
      hi ? 7 : 4,
    )
  const stud = (x, y, r, d = 2.3) => {
    dot(x, y, r, metalInk, d, METAL)
    if (hi) dot(x - r * 0.24, y + 0.28 * r, 0.27 * r, steel, d + 0.66 * r, METAL)
  }
  const scar = (path, radii) => {
    line(path, radii, tint(v.skin, 0.53), 2.14)
    if (hi)
      line(
        path.map(([x, y]) => [x - 1.6, y]),
        radii.map((a) => a * 0.56),
        tint(v.skin, 1.18),
        2.23,
      )
  }
  if (hi && p.shape[8] > 0.46) {
    for (const s of [-1, 1]) {
      line(
        [
          [s * 26, -14],
          [s * 43, -17],
          [s * 60, -11],
        ],
        [0.2, 0.95, 0.26],
        crease,
      )
      line(
        [
          [s * 18, -47],
          [s * 34, -60],
          [s * 45, -83],
        ],
        [0.22, 1.06, 0.28],
        palette,
      )
      line(
        [
          [s * 8, 18],
          [s * 12, 32],
          [s * 21, 39],
        ],
        [0.21, 0.83, 0.18],
        palette,
      )
      if (p.shape[8] > 0.77) {
        line(
          [
            [s * 60, -4],
            [s * 71, -11],
          ],
          [1.2, 0.23],
          palette,
        )
        line(
          [
            [s * 62, -3],
            [s * 73, -5],
          ],
          [1, 0.16],
          palette,
        )
        line(
          [
            [s * 52, -26],
            [s * 61, -21],
          ],
          [0.17, 1.12],
          crease,
        )
        line(
          [
            [s * 24, -93],
            [s * 36, -90],
            [s * 39, -88],
          ],
          [0.21, 0.84, 0.21],
          palette,
        )
      }
    }
  }
  for (const s of [-1, 1]) {
    if (hi && (id === 'lee' || id === 'gaara')) {
      // On these sheets the nose is suggested by the underside and the
      // nostril openings. The silhouette comes from the bridge itself.
      const y = -36.84 * p.nose
      line(
        [
          [s * 2.75, y - 0.39],
          [s * 5.84, y + 0.54],
          [s * 8.18, y + 0.35],
          [s * 9.16, y - 0.61],
        ],
        [0.11, 0.84, 0.75, 0.094],
        0x7d4639,
        0.79,
      )
    }
    switch (id) {
      case 'torifu':
        patch(
          [
            [-36, s * 49, s * 51],
            [-31, s * 36, s * 62],
            [-25, s * 39, s * 64],
            [-21, s * 52, s * 54],
          ],
          0x684343,
        )
        if (hi) for (let j = 0; j < 4; j++) dot(s * (63 + sin(j * 3.5) * 7), -46 - j * 9, 1.58, 0x754d3b)
        break
      case 'zabuza':
        // Creases replace the usual eyebrows. Both converge at the root of the nose.
        line(
          [
            [s * 3, 25],
            [s * 7, 16],
            [s * 17, 10],
            [s * 29, 13],
            [s * 48, 19],
            [s * 63, 19],
            [s * 75, 12],
          ],
          [0.16, 0.94, 1.3, 1.2, 1.68, 1.22, 0.16],
          0x675455,
          1.43,
        )
        line(
          [
            [s * 15, 4],
            [s * 8, 0],
            [s * 5, -8],
          ],
          [0.15, 1.18, 0.27],
          0x705855,
        )
        if (hi) {
          line(
            [
              [s * 11, 25],
              [s * 14, 19],
              [s * 23, 17],
            ],
            [0.26, 0.94, 0.18],
            0x715751,
          )
          line(
            [
              [s * 26, -9],
              [s * 45, -13],
              [s * 66, -8],
              [s * 72, -2],
            ],
            [0.19, 0.84, 1.13, 0.14],
            0x795e60,
            1.96,
          )
          line(
            [
              [s * 62, 10],
              [s * 73, 6],
              [s * 78, 2],
            ],
            [0.22, 0.91, 0.11],
            0x705958,
          )
        }
        break
      case 'roshi':
        patch(
          [
            [-53, s * 55, s * 57],
            [-46, s * 39, s * 68],
            [-34, s * 27, s * 76],
            [-27, s * 17, s * 81],
            [-18, s * 34, s * 83],
            [-12, s * 49, s * 73],
            [-3, s * 72, s * 76],
          ],
          0x818397,
          1.9,
          17,
        )
        break
      case 'bunpuku':
        line(
          [
            [s * 57, -13],
            [s * 49, -22],
            [s * 25, -27],
            [s * 17, -20],
          ],
          [0.1, 1.54, 1.11, 0.16],
          palette,
          1.7,
        )
        line(
          [
            [s * 68, -22],
            [s * 54, -32],
            [s * 46, -56],
            [s * 44, -81],
          ],
          [0.18, 1.73, 1.15, 0.17],
          palette,
          1.83,
        )
        line(
          [
            [s * 12, 6],
            [s * 17, -11],
            [s * 23, -19],
          ],
          [0.14, 1.31, 0.13],
          palette,
        )
        break
      case 'chukichi':
        patch(
          [
            [-76, s * 57, s * 64],
            [-61, s * 46, s * 79],
            [-40, s * 32, s * 85],
            [-23, s * 24, s * 53],
            [-8, s * 19, s * 23],
          ],
          0x45406e,
          1.95,
        )
        mount(s * 42, 0, 121, 31, 18, 8, 0x483a32)
        mount(s * 42, 0, 127, 26, 14, 6, 0x951238, METAL)
        wire(
          [
            [s * 68, 2, 118],
            [s * 96, 7, 67],
            [s * 108, 9, 8],
          ],
          5.71,
          0x463b2a,
        )
        if (hi)
          wire(
            [
              [s * 39, 8, 133],
              [s * 46, 7, 133],
              [s * 53, 4, 132],
            ],
            1.73,
            0xff8598,
          )
        break
      case 'motoi':
        line(
          [
            [s * 73, -21],
            [s * 57, -41],
            [s * 54, -71],
          ],
          [0.44, 1.74, 0.35],
          palette,
        )
        break
      case 'koharu':
      case 'ishikawa':
        if (hi)
          for (let i = 0; i < 2; i++)
            line(
              [
                [s * 33, -22 - 7 * i],
                [s * 57, -25 - 8 * i],
                [s * 69, -18 - 8 * i],
              ],
              [0.28, 1.36, 0.21],
              palette,
            )
        break
      case 'choza':
        line(
          [
            [s * 38, -23],
            [s * 51, -35],
            [s * 64, -38],
            [s * 77, -29],
          ],
          [0.4, 3.8, 4.2, 0.5],
          maroon,
          2.1,
        )
        break
      case 'fuguki':
        for (let i = 0; i < 3; i++)
          line(
            [
              [s * (36 + i * 4), -25 - i * 11],
              [s * (57 + i * 3), -33 - i * 11],
              [s * 72, -34 - i * 9],
            ],
            [0.7, 1.91, 0.54],
            0x773f3d,
          )
        break
      case 'ginkaku':
      case 'kinkaku':
        for (let i = 0; i < 3; i++)
          line(
            [
              [s * (34 + i * 2), -25 - i * 11],
              [s * (56 + i * 2), -21 - i * 13],
              [s * (78 - i * 4), -17 - i * 15],
            ],
            [0.35, 1.89, 0.36],
            0x4d322b,
            2.25,
          )
        break
      case 'gakido':
        stud(s * 49, -24, 8.1)
        stud(s * 58, -26, 5.6)
        break
      case 'jigokudo':
        for (let i = 0; i < 3; i++) stud(s * (20 + 8 * i), -17 - i * 11, 4.2)
        break
      case 'shurado':
        stud(s * 52, -25, 6.6)
        stud(s * 57, -43, 6.1)
        break
      case 'pain':
        if (hi) {
          for (let i = 0; i < 3; i++) stud(s * (22 + 8 * i), 22 + i * 1.89, 2.92)
          for (let i = 0; i < 4; i++) mount(s * (p.width + 6), -4 - 10 * i, 15, 4, 4.1, 3.7, metalInk, METAL)
          stud(s * 17, -89, 3.79)
        }
        break
      case 'hagoromo':
        line(
          [
            [s * 37, -15],
            [s * 45, -38],
            [s * 49, -68],
            [s * 47, -94],
          ],
          [1.2, 2.15, 1.93, 0.26],
          palette,
          1.87,
        )
        line(
          [
            [s * 53, -19],
            [s * 65, -34],
            [s * 70, -51],
          ],
          [1.4, 1.7, 0.4],
          palette,
          1.93,
        )
        break
      case 'hamura':
        line(
          [
            [s * 26, -24],
            [s * 41, -43],
            [s * 46, -66],
          ],
          [0.52, 1.4, 0.33],
          0x927c71,
        )
        break
      case 'oboro':
      case 'mubi':
        mount(s * 41, -62, 114, 17, 16, 12, steel, METAL)
        mount(s * 40, -63, 121, 13, 13, 9, metalInk)
        break
      case 'torune':
      case 'midare': {
        const helmet = id === 'torune'
        const w = helmet ? 16 : 26
        const colour = helmet ? 0x20202a : 0x3f454b
        const z = 132
        mount(s * 41, -0.5, z - 5, w + 5, w + 4, 7, colour)
        mount(s * 41, -0.5, z + 1, w, w, 4, helmet ? 0xc1dae8 : 0x275873, METAL)
        mount(s * 41, -0.5, z + 4, w - 2, w - 2, 2, helmet ? 0xa9d2db : 0x134663)
        if (hi)
          wire(
            [
              [s * 48, 4, z + 6],
              [s * 43, 9, z + 6],
              [s * 39, 11, z + 6],
            ],
            1.65,
            0xeaf0f4,
          )
        wire(
          [
            [s * (41 + w), 1, z - 6],
            [s * 84, 4, 83],
            [s * 96, 6, 9],
          ],
          5.2,
          colour,
        )
        break
      }
      case 'udon':
        mount(s * 41, 66, 119, 38, 33, 12, 0x684529)
        mount(s * 41, 66, 129, 32, 28, 8, 0xd4d8d1, METAL)
        mount(s * 41, 66, 135, 27, 24, 5, 0x324654)
        if (hi)
          wire(
            [
              [s * 58, 63, 140],
              [s * 49, 78, 141],
              [s * 39, 84, 140],
            ],
            2.8,
            0xb7e6ea,
          )
        wire(
          [
            [s * 66, 67, 113],
            [s * 97, 62, 69],
            [s * 103, 60, -10],
          ],
          9,
          0x61482d,
        )
        break
      case 'jinpachi':
        mount(s * 92, -37, 31, 9.3, 9.3, 9.3, 0xc5b188, METAL)
        break
      case 'shizuma':
        for (let i = 0; i < 3; i++)
          line(
            [
              [s * (49 - i * 3), -18 - i * 10],
              [s * (66 - i * 2), -12 - i * 10],
              [s * 77, -5 - i * 10],
            ],
            [0.34, 2.63, 0.43],
            0x324d50,
          )
        break
      case 'miina':
        patch(
          [
            [-43, s * 61, s * 62],
            [-39, s * 42, s * 69],
            [-31, s * 36, s * 73],
            [-26, s * 41, s * 70],
            [-23, s * 61, s * 62],
          ],
          0xca7568,
        )
        break
      case 'toroi':
        patch(
          [
            [-15, s * 35, s * 39],
            [-13, s * 24, s * 59],
            [-3, s * 16, s * 65],
            [8, s * 17, s * 66],
            [13, s * 31, s * 55],
            [15, s * 40, s * 43],
          ],
          0x4e3932,
          0.66,
        )
        break
      case 'zaku':
        line(
          [
            [s * 64, 8],
            [s * 64, -12],
            [s * 75, -29],
            [s * 68, -49],
            [s * 49, -68],
            [s * 45, -92],
          ],
          [2.21, 2.47, 1.91, 2.1, 2.3, 0.96],
          ink,
          2.41,
        )
        break
      case 'mamushi':
        patch(
          [
            [-84, s * 31, s * 55],
            [-61, s * 5, s * 59],
            [-33, s * 17, s * 44],
            [-11, s * 32, s * 45],
            [27, s * 57, s * 60],
          ],
          0x181920,
          2.28,
        )
        if (hi) for (let i = 0; i < 4; i++) stud(s * (53 - 6 * i), 11 - i * 14, 2.5, 4)
        break
      case 'kimimaro':
        dot(s * 11, 33, 3.52, 0xa5303b, 2.04)
        break
      case 'gaara': {
        // The black around Gaara's eyes wraps past both canthi, separate
        // from the moving lids. Follow the bone at the outside corner.
        const kohl = [
          [-11.9, 14.6, 42],
          [-11.5, 14.2, 49],
          [-10.2, 14.5, 55],
          [-6.6, 15.9, 61],
          [-1.1, 19, 65.1],
          [5.4, 25.3, 68.6],
          [9.6, 34, 70.2],
          [12.1, 47.3, 71.2],
          [12.8, 65.3, 71.6],
        ]
        patch(
          kohl.map(([y, x1, x2]) => [y, s * x1, s * x2]),
          p.liner,
          0.68,
        )
        if (hi) {
          line(
            [
              [s * 10, -12],
              [s * 9.4, -7.5],
              [s * 11.4, -0.5],
              [s * 15.6, 6.5],
              [s * 21.3, 11.2],
            ],
            [0.09, 0.69, 0.86, 0.83, 0.14],
            0x6a4242,
            0.87,
          )
        }
        break
      }
      case 'lee':
        if (hi && s < 0)
          line(
            [
              [1, -24.1],
              [0.4, -29],
              [0.1, -35.2],
              [0.4, -37.9],
            ],
            [0.08, 0.56, 1.03, 0.14],
            0xffe6c6,
            0.76,
          )
        break
      case 'choji':
        spiral(54 * s, -38, 17, 1.65, 0x904d46, 1.6, s)
        break
      case 'hana':
      case 'kiba':
        patch(
          [
            [-66, 47 * s, 48 * s],
            [-46, 48 * s, 61 * s],
            [-26, 47 * s, 75 * s],
            [-16, 48 * s, 75 * s],
          ],
          0xb01e35,
        )
        break
      case 'rin':
        patch(
          [
            [-56, 62 * s, 64 * s],
            [-39, 44 * s, 73 * s],
            [-25, 56 * s, 78 * s],
            [-21, 69 * s, 70 * s],
          ],
          0x774183,
        )
        break
      case 'tobirama':
        line(
          [
            [s * 43, -40],
            [s * 59, -30],
            [s * 70, -18],
          ],
          [1.3, 3.8, 1.5],
          maroon,
        )
        break
      case 'hiruzen':
        line(
          [
            [s * 42, -9],
            [s * 43, -26],
            [s * 38, -44],
          ],
          [1.6, 2.4, 0.74],
          0x744032,
        )
        line(
          [
            [s * 60, -17],
            [s * 61, -33],
            [s * 70, -41],
          ],
          [0.44, 1, 0.25],
          0x784736,
        )
        break
      case 'chiriku':
        if (hi) {
          line(
            [
              [s * 5, 16],
              [s * 12, 32],
              [s * 21, 37],
            ],
            [0.3, 0.96, 0.2],
            palette,
          )
          line(
            [
              [s * 16, 31],
              [s * 26, 36],
            ],
            [0.95, 0.11],
            crease,
          )
        }
        break
      case 'jiraiya':
        if (hi) {
          line(
            [
              [s * 17, 4],
              [s * 13, -4],
              [s * 10, -19],
            ],
            [0.16, 1.01, 0.14],
            palette,
          )
          line(
            [
              [s * 37, -64],
              [s * 44, -70],
              [s * 46, -80],
            ],
            [0.18, 1.12, 0.14],
            palette,
          )
        }
        patch(
          [
            [-87, 52 * s, 53 * s],
            [-64, 48 * s, 56 * s],
            [-22, 44 * s, 57 * s],
            [-9, 48 * s, 59 * s],
          ],
          0xa02c33,
        )
        line(
          [
            [s * 17, 8],
            [s * 36, 13],
            [s * 59, 12],
            [s * 70, 6],
          ],
          [0.7, 3.7, 3, 0.18],
          maroon,
          2.1,
        )
        break
      case 'kankuro':
        line(
          [
            [s * 3, -48],
            [s * 4, -58],
            [s * 18, -61],
            [s * 29, -59],
          ],
          [2.8, 3.8, 2.1, 0.12],
          violet,
          2,
        )
        line(
          [
            [s * 31, -8],
            [s * 33, -34],
            [s * 59, -29],
            [s * 78, -15],
          ],
          [2.6, 5.2, 6.7, 5.3],
          violet,
          2,
        )
        line(
          [
            [s * 49, -13],
            [s * 62, -9],
            [s * 76, 4],
          ],
          [0.4, 2.4, 0.4],
          violet,
        )
        patch(
          [
            [-111, s * 2, s * 5],
            [-95, s * 2, s * 26],
            [-89, s * 2, s * 11],
          ],
          violet,
        )
        break
      case 'kisame':
        for (let i = 0; i < 3; i++) {
          const slit = array(9, (j) => {
            const f = j / 8
            return [s * (23 + i * 6 + (51 - i * 4) * f), -13 - 10 * i - 8.8 * sin(PI * f) + 4.67 * f]
          })
          const taper = array(9, (j) => 0.17 + 2.01 * sin((PI * j) / 8) ** 0.81)
          if (hi)
            line(
              slit.map(([x, y]) => [x, y - 2.2]),
              taper,
              0xb7d2d7,
              1.32,
            )
          line(slit, taper, 0x29374c, 1.68)
        }
        break
      case 'itachi':
        if (hi)
          line(
            [
              [s * 20, -8],
              [s * 25, -14],
              [s * 38, -22],
              [s * 48, -33],
            ],
            [0.17, 1.02, 0.87, 0.21],
            tint(v.skin, 0.9),
            1.25,
          )
        line(
          [
            [s * 19, -6],
            [s * 23, -13],
            [s * 36, -23],
            [s * 48, -34],
          ],
          [0.29, 1.21, 0.98, 0.1],
          0x543039,
        )
        break
      case 'boruto':
      case 'himawari':
        for (let i = 0; i < 2; i++)
          line(
            [
              [s * (45 - i * 6), -27 - i * 12],
              [s * (64 - i * 6), -29 - i * 16],
              [s * (78 - i * 7), -25 - i * 21],
            ],
            [0.41, 1.59, 0.87],
            id === 'boruto' ? 0x602f26 : 0x9b6552,
          )
        break
      case 'orochimaru':
        line(
          [
            [s * 63, 8],
            [s * 58, 13],
            [s * 46, 13],
            [s * 24, 3],
          ],
          [1.71, 2.94, 2.13, 0.14],
          0x69365e,
          1.41,
        )
        patch(
          [
            [-33, 71 * s, 71.5 * s],
            [-8, 60 * s, 73 * s],
            [6, 63 * s, 74 * s],
            [20, 70 * s, 72 * s],
          ],
          0x663760,
        )
        break
      case 'hizashi':
      case 'neji':
        if (hi) {
          const color = 0x995e52
          line(
            [
              [s * 56, -9],
              [s * 62, -13],
              [s * 67, -21],
              [s * 62, -31],
              [s * 70, -40],
            ],
            [0.1, 1.06, 0.77, 0.94, 0.13],
            color,
          )
          line(
            [
              [s * 61, -11],
              [s * 72, -12],
              [s * 78, -1],
            ],
            [1.12, 0.78, 0.11],
            color,
          )
          line(
            [
              [s * 56, 12],
              [s * 60, 16],
              [s * 62, 22],
              [s * 68, 26],
            ],
            [0.2, 0.79, 0.64, 0.12],
            color,
          )
        }
        break
      case 'boro':
        line(
          [
            [s * 26, 47],
            [s * 26, -1],
            [s * 33, -29],
            [s * 33, -62],
          ],
          3.2,
          0x4b4143,
        )
        break
      case 'jigen':
        line(
          [
            [s * 24, 7],
            [s * 55, 8],
            [s * 65, 13],
          ],
          [0.5, 2, 0.75],
          ink,
        )
        break
      case 'madara':
        line(
          [
            [s * 27, -10],
            [s * 36, -16],
            [s * 49, -16],
            [s * 62, -9],
          ],
          [0.16, 1.19, 0.87, 0.09],
          palette,
          1.1,
        )
        line(
          [
            [s * 18, 5],
            [s * 15, 11],
            [s * 11, 14],
          ],
          [0.12, 0.84, 0.16],
          palette,
          1.2,
        )
        line(
          [
            [s * 20, -8],
            [s * 25, -14],
            [s * 27, -25],
            [s * 34, -35],
          ],
          [0.19, 0.82, 0.59, 0.08],
          crease,
          0.9,
        )
        line(
          [
            [s * 57, -10],
            [s * 56, -17],
            [s * 63, -29],
            [s * 61, -39],
            [s * 71, -49],
          ],
          [0.22, 0.96, 0.58, 1.14, 0.24],
          palette,
        )
        break
      case 'nagato':
        line(
          [
            [s * 24, -11],
            [s * 39, -19],
            [s * 62, -13],
          ],
          [0.3, 1.95, 0.36],
          0x7d6368,
        )
        break
      case 'asuma':
        if (hi)
          for (let k = 0; k < 24; k++) {
            const x = s * (3 + 56 * Math.abs(cos(k * 1.76))),
              y = -88 + Math.abs(x) * 0.45 - 18 * sin(k * 7.31)
            if (Math.abs(x) < section(y)[0] - 4)
              line(
                [
                  [x, y],
                  [x - s * 2, y - 3.7],
                ],
                [0.65, 0.18],
                coal,
              )
          }
        break
      case 'kaguya':
        dot(s * 31, 32, 5.9, 0x806472)
        break
    }
  }
  switch (id) {
    case 'kankuro':
      patch(
        [
          [-57, -3, 3],
          [-44, -7, 7],
          [0, -5, 5],
          [34, -10, 10],
        ],
        violet,
        2.1,
      )
      break

    case 'isaribi':
      // Green scales form a strip immediately below the eyes.
      patch(
        [
          [-35, -2, 2],
          [-29, -12, 12],
          [-19, -51, 51],
          [-9, -72, 72],
          [-6, -68, 68],
        ],
        0x58685c,
        1.98,
        hi ? 33 : 15,
      )
      break
    case 'mamushi':
      patch(
        [
          [-67, -7, 7],
          [-50, -24, 24],
          [-42, -21, 21],
          [-27, -12, 12],
          [12, -7, 7],
          [37, -3, 3],
        ],
        0x181920,
        2.88,
      )
      if (hi) for (let i = 0; i < 5; i++) dot(0, 20 - i * 12, 1.73, 0x928386, 4)
      break
    case 'roshi':
      patch(
        [
          [-36, -25, -23],
          [-29, -34, 33],
          [-18, -38, 37],
          [-8, -24, 24],
          [3, -5, 5],
        ],
        0x818397,
        1.92,
        21,
      )
      break
    case 'bunpuku':
      if (hi)
        for (let k = 0; k < 83; k++) {
          const x = 59 * sin(k * 7.13),
            y = 81 + 26 * sin(k * 2.4)
          dot(x, y, 0.4 + 0.29 * cos(k * 8.13), tint(v.skin, 0.75), 0.99)
        }
      for (let j = 0; j < 3; j++) {
        const h = 35 + j * 18
        line(
          [
            [-59, h - 5],
            [-42, h],
            [0, h + 3],
            [38, h],
            [56, h - 6],
          ],
          [0.24, 1.02, 1.28, 0.96, 0.29],
          palette,
          1.56,
        )
      }
      break
    case 'chukichi':
      wire(
        [
          [-15, 0, 121],
          [0, 6, 123],
          [15, 0, 121],
        ],
        3.8,
        0x463b2a,
      )
      patch(
        [
          [-101, -14, 14],
          [-90, -18, 18],
          [-79, -1, 1],
        ],
        0x45406e,
        3.8,
      )
      break
    case 'motoi':
      patch(
        [
          [-38, -10, 10],
          [-24, -8, 8],
          [6, -4, 4],
          [12, -9, 9],
        ],
        0x392722,
        2.1,
        13,
      )
      break
    case 'baki':
      for (let j = 0; j < 3; j++)
        patch(
          [
            [-57 + j * 15, -68, -66],
            [-39 + j * 15, -74, -61],
            [-23 + j * 15, -80, -57 + j * 2],
            [-12 + j * 15, -74, -37],
          ],
          0x642226,
          2.56,
        )
      break
    case 'bluebee':
      patch(
        [
          [-73, -45, -43],
          [-63, -72, -40],
          [-45, -80, -28],
          [-32, -84, -21],
          [-9, -86, -18],
          [4, -88, -17],
          [19, -86, -25],
          [43, -83, -39],
          [74, -68, -48],
        ],
        0x28212b,
        1.44,
      )
      break
    case 'ebizo':
    case 'kakko': {
      const sand = id === 'ebizo',
        linen = sand ? 0xbdb6a4 : 0x99978c
      const direction = sand ? 1 : -1
      // Bandage unwinds diagonally from the brow and turns over the ear.
      for (let j = 0; j < 5; j++) {
        const y = -13 + j * 10
        const strip = array(2, (i) =>
          array(34, (k) => {
            const x = -86 + k * 5.1
            const h = y + 11 * i + x * 0.59
            const half = section(h)[0]
            return at(
              direction * clamp(x, -half + 0.3, half - 0.3),
              h,
              10 + j * 0.68 + 0.44 * sin((PI * k) / 33),
            )
          }),
        )
        b.skin(strip, tint(linen, 1 - j * 0.012), 22, true, false)
        b.pipe(strip[0], 0.00113, tint(linen, 0.65), 22, 5)
      }
      break
    }
    case 'genma':
      mount(0, 47, 114, 14, 12, 16, 0x20243d)
      for (const s of [-1, 1])
        wire(
          [
            [0, 47, 121],
            [s * 17, 53, 121],
            [s * 38, 50 + s * 6, 117],
          ],
          6.5,
          0x1b2235,
        )
      wire(
        [
          [13, -72, 99],
          [49, -69, 129],
          [96, -52, 177],
        ],
        1.5,
        0xd4c69f,
      )
      break
    case 'jinin':
      scar(
        [
          [-64, 25],
          [-37, -2],
          [-18, -35],
        ],
        [0.4, 1.7, 0.34],
      )
      break
    case 'jinpachi':
      mount(42, -1, 118, 28, 24, 6, metalInk)
      wire(
        [
          [-15, 45, 119],
          [41, 11, 121],
          [73, 6, 104],
          [91, 9, 58],
        ],
        4.1,
        metalInk,
      )
      break
    case 'gakido':
      stud(0, -12, 4.92)
      stud(0, -25, 5.01)
      break
    case 'shurado':
      stud(0, -101, 9.36)
      break
    case 'pain':
      for (let i = 0; i < 3; i++)
        line(
          [
            [-6.4, -5 - 10 * i],
            [6.4, -5 - 10 * i],
          ],
          2.25,
          metalInk,
          4,
          METAL,
        )
      break
    case 'omoi':
      line(
        [
          [-47, -17],
          [-52, -27],
          [-49, -33],
          [-54, -44],
        ],
        [0.52, 1.93, 2.15, 0.88],
        0x5d3633,
      )
      break
    case 'yagura':
      line(
        [
          [39, -13],
          [45, -24],
          [39, -36],
          [44, -49],
          [40, -61],
          [38, -85],
        ],
        [1.2, 2, 1.9, 1.9, 1.6, 0.6],
        0x743f4a,
      )
      if (hi)
        for (let j = 0; j < 4; j++)
          line(
            [
              [37, -24 - j * 13],
              [47, -21 - j * 13],
            ],
            1.16,
            0x69323e,
          )
      break
    case 'shikaku':
      scar(
        [
          [-59, 38],
          [-46, -12],
          [-42, -26],
          [-27, -57],
        ],
        [0.3, 1.56, 2.21, 0.29],
      )
      scar(
        [
          [-67, -41],
          [-54, -29],
          [-32, -21],
        ],
        [0.41, 1.95, 0.22],
      )
      break
    case 'raido':
      patch(
        [
          [-56, -59, -58],
          [-48, -65, -43],
          [-37, -74, -49],
          [-26, -70, -41],
          [-17, -70, -55],
          [3, -76, -56],
          [24, -66, -55],
          [32, -64, -63],
        ],
        0xb47c5b,
        1.77,
      )
      scar(
        [
          [-55, 28],
          [-59, 13],
          [-53, -9],
          [-64, -26],
          [-55, -44],
        ],
        [0.38, 1.24, 2.16, 1.31, 0.54],
      )
      break
    case 'rasa':
      line(
        [
          [-3, 5],
          [-8, -11],
          [-20, -21],
        ],
        [0.27, 1.44, 0.2],
        palette,
      )
      break
    case 'shigure':
      scar(
        [
          [-61, 33],
          [-51, -3],
          [-37, -32],
        ],
        [0.24, 1.75, 0.65],
      )
      scar(
        [
          [-71, -37],
          [-44, -61],
          [-35, -81],
        ],
        [0.24, 2.36, 0.98],
      )
      break
    case 'tatsuma':
      line(
        [
          [-44, -33],
          [-61, -34],
          [-59, -45],
          [-49, -45],
          [-49, -54],
          [-34, -55],
        ],
        1.67,
        ink,
        2.22,
      )
      break
    case 'torune':
      patch(
        [
          [-61, -19, 19],
          [-31, -76, 76],
          [-16, -84, 84],
          [18, -88, 88],
          [48, -80, 80],
        ],
        0x181825,
        8.56,
        hi ? 27 : 13,
      )
      break
    case 'shinku':
      scar(
        [
          [29, -18],
          [33, -38],
          [36, -46],
          [32, -61],
          [39, -78],
        ],
        [0.41, 1.52, 2.14, 1.46, 0.57],
      )
      break
    case 'yashamaru':
      scar(
        [
          [58, -22],
          [49, -33],
          [52, -46],
          [42, -62],
        ],
        [0.35, 1.14, 1.44, 0.29],
      )
      break
    case 'mubi':
    case 'oboro':
      if (id === 'mubi') {
        // Four fabric turns over the hood with one inspection port.
        const linen = 0xcac7be
        for (let i = 0; i < 4; i++) {
          const strip = array(2, (j) =>
            array(hi ? 39 : 19, (k) => {
              const a = (k / (hi ? 38 : 18) - 0.5) * TAU
              const y = -27 + i * 13 + j * 17 + sin(a) * (4 - i * 2.35)
              return V(
                0.109 * sin(a),
                0.001 * (y - 24 * clamp(-cos(a))),
                -(0.132 + 0.001 * i + 0.023 * clamp(-cos(a))) * cos(a),
              )
            }),
          )
          b.skin(strip, tint(linen, 1 - 0.029 * i), 22, true, false)
          if (hi) b.pipe(strip[0], 0.00095, tint(linen, 0.62), 22, 5)
        }
        mount(38, 1, 126, 21, 15, 11, 0x1b202b)
        mount(38, 1, 136, 9, 9, 6, 0xcac6ac)
        mount(38, 1, 140, 5, 5, 4, 0x1b1b2b)
        if (hi) mount(41, 4, 144, 1.5, 1.5, 1, 0xeaf0f4)
      }
      mount(0, -62, 132, 34, 21, 17, 0x8e9291, METAL)
      for (let i = -2; i <= 2; i++)
        wire(
          [
            [i * 9, -71, 149],
            [i * 9, -55, 149],
          ],
          2.1,
          metalInk,
        )
      break
    case 'shinuchiha': {
      for (const [x, y, r] of [
        [-60, 73, 9],
        [55, 79, 10],
        [-39, 1, 16],
      ]) {
        const root = at(x, y, 3)
        const z = -1000 * root.z
        mount(x, y, z, r * 1.55, r * 1.21, 7, 0x6a424e)
        mount(x, y, z + 6, r, r, 5, 0xbe2933)
        mount(x, y, z + 10, r * 0.37, r * 0.37, 2, 0x16121c)
        for (let i = 0; i < 3; i++) {
          const a = (i * TAU) / 3 + 0.26
          mount(x + r * 0.68 * cos(a), y + r * 0.68 * sin(a), z + 9, r * 0.18, r * 0.16, 1.55, 0x23151a)
        }
        if (hi)
          for (let i = 0; i < 9; i++) {
            const a = (i * TAU) / 9
            line(
              [
                [x + r * 1.5 * cos(a), y + r * 1.1 * sin(a)],
                [x + r * 2.15 * cos(a + 0.1), y + r * 1.85 * sin(a + 0.1)],
              ],
              [1.04, 0.22],
              0x764055,
            )
          }
      }
      break
    }
    case 'mito':
    case 'tsunade':
      diamond(0, 39, 6.9, 10.1, 0x5d388b)
      break
    case 'tobirama':
      line(
        [
          [0, -87],
          [0, -111],
        ],
        [2.9, 0.8],
        maroon,
      )
      break
    case 'gaara': {
      // The 愛 inscription sits on his left temple.
      const brush = [
        [
          [-14, 13],
          [7, 17],
          [12, 18],
        ],
        [
          [-13, 11],
          [-9, 6],
        ],
        [
          [-5, 13],
          [-2, 7],
        ],
        [
          [10, 14],
          [6, 7],
        ],
        [
          [-16, 1],
          [-14, 6],
          [14, 6],
          [11, 1],
        ],
        [
          [-8, 3],
          [-13, -3],
        ],
        [
          [-4, 3],
          [-2, -1],
          [5, -1],
          [7, 2],
        ],
        [
          [-1, 4],
          [2, 2],
        ],
        [
          [9, 3],
          [14, -1],
        ],
        [
          [-1, -3],
          [-12, -11],
        ],
        [
          [-6, -6],
          [7, -5],
          [2, -11],
          [-12, -17],
        ],
        [
          [-6, -7],
          [4, -13],
          [15, -14],
        ],
      ]
      const pressure = [
        [0.18, 2.46, 1.83],
        [1.01, 1.62],
        [1.07, 1.51],
        [2.28, 0.36],
        [1.12, 1.73, 1.99, 0.45],
        [0.58, 1.52],
        [0.65, 1.28, 1.52, 0.28],
        [1.36, 0.69],
        [1.49, 0.41],
        [1.76, 0.24],
        [1.25, 1.77, 1.62, 0.16],
        [0.14, 1.86, 2.16],
      ]
      brush.forEach((path, i) => {
        line(
          path.map(([x, y]) => [45.6 + x - y * 0.095, 45 + 1.05 * y + x * 0.2]),
          pressure[i],
          0xb3263f,
          1.51,
        )
      })
      break
    }
    case 'iruka':
      line(
        [
          [-70, -34],
          [-50, -29],
          [-22, -29],
          [1, -28],
          [34, -30],
          [66, -35],
        ],
        [0.38, 1.29, 1.62, 2.19, 1.61, 0.3],
        0x905042,
        2.1,
      )
      break
    case 'konan':
      dot(0, -89, 2.96, 0xafafbd, 2.5, METAL)
      break
    case 'hagoromo':
    case 'kaguya':
      diamond(0, 59, 18, 14, 0x671129)
      dot(0, 59, 11.6, 0xc73848, 3.5)
      for (let r of [4, 8, 11])
        line(
          array(25, (i) => [r * cos((i * TAU) / 24), 59 + r * sin((i * TAU) / 24)]),
          0.76,
          ink,
          13 - r * 0.35,
        )
      dot(0, 59, 2.3, ink, 13)
      break
    case 'jigen':
      diamond(0, -94, 4.3, 7, ink)
      break
    case 'delta':
      diamond(0, 40, 2.7, 18, ink)
      break
    case 'daemon':
      dot(31, -44, 1.65, ink)
      break
    case 'kawaki':
      for (let i = 0; i < 2; i++)
        line(
          [
            [51 + 9 * i, -23],
            [65 - 9 * i, -41],
          ],
          [1.7, 1.1],
          ink,
        )
      break
    case 'danzo':
      line(
        [
          [-11, -90],
          [12, -110],
        ],
        [1.5, 1.2],
        palette,
      )
      line(
        [
          [10, -89],
          [-9, -111],
        ],
        [1.4, 1.1],
        palette,
      )
      break
    case 'bee':
      line(
        [
          [48, -26],
          [58, -44],
          [70, -26],
          [64, -49],
          [54, -56],
          [45, -48],
          [42, -38],
        ],
        [2, 3.8, 2, 2.7, 3.3, 2, 1.3],
        0x332332,
      )
      break
    case 'code':
      patch(
        [
          [-37, 45, 46],
          [-15, 8, 21],
          [-6, 14, 22],
        ],
        0x584449,
      )
      break
    case 'deepa':
      for (const s of [-1, 1])
        line(
          [
            [s * 36, 18],
            [s * 42, -32],
            [s * 40, -55],
          ],
          [0.69, 2, 0.25],
          0x703348,
        )
      break
    case 'jiraiya':
      dot(-15, -32, 2.2, 0x582e27)
      break
  }
  if (
    hi &&
    (p.lips || ['kurenai', 'konan', 'tsunade', 'chocho', 'delta', 'karin', 'matsuri', 'kaguya'].includes(id))
  ) {
    const c = p.lips ?? (id === 'kaguya' ? 0x744060 : 0xaa4546)
    line(
      [
        [-19, p.y - 0.8],
        [-4, p.y + 1],
        [0, p.y],
        [4, p.y + 1],
        [19, p.y - 0.8],
      ],
      [0.5, 1.83, 1.2, 1.83, 0.5],
      c,
      1.15,
    )
    line(
      [
        [-11, p.y - 4],
        [0, p.y - 5],
        [11, p.y - 4],
      ],
      [0.5, 1.49, 0.5],
      c,
    )
  }
}
