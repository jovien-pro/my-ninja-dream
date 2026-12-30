import { array, clamp, sin, cos, TAU, tint, CLOTH, V } from './geo.js'

// Adjustments in mm to the head measurements in castHeads.js, read from
// chin to temple. The last three values control cheek projection, depth
// below the zygoma, and orbital recess. Positive lift shortens the jaw.
const contours = {
  pointed: { jaw: [-5, -4, -3, 0, 1], lift: 7, cheek: 1.8, depth: 1.24, orbit: 2.4 },
  oval: { jaw: [-2, 0, 0, 3, 1], lift: 8, cheek: 2.7, depth: 0.69, orbit: 1.9 },
  heart: { jaw: [-4, -3, -1, 4, 2], lift: 10, cheek: 3.2, depth: 0.71, orbit: 1.8 },
  round: { jaw: [1, 3, 4, 6, 4], lift: 12, cheek: 4.1, depth: 0.42, orbit: 1.4 },
  child: { jaw: [0, 3, 5, 6, 4], lift: 19, cheek: 4.5, depth: 0.39, orbit: 1.21 },
  youthful: { jaw: [-3, 1, 1, 5, 2], lift: 11, cheek: 3.1, depth: 0.51, orbit: 1.7 },
  lean: { jaw: [-3, -4, -3, -2, 0], lift: 2, cheek: 1.5, depth: 1.77, orbit: 3.4 },
  angular: { jaw: [-2, 2, 3, 1, 0], lift: 4, cheek: 2.1, depth: 1.32, orbit: 3.2 },
  square: { jaw: [2, 5, 5, 3, 0], lift: 1, cheek: 2.3, depth: 1.09, orbit: 3.1 },
  broad: { jaw: [4, 8, 6, 3, 1], lift: 4, cheek: 2.8, depth: 0.92, orbit: 2.6 },
  ascetic: { jaw: [-5, -5, -3, -1, 1], lift: -6, cheek: 3.8, depth: 4.27, orbit: 5.1 },
  mature: { jaw: [-1, 3, 4, 1, 0], lift: -1, cheek: 1.5, depth: 1.56, orbit: 3.9 },
}

// Peak of each lid, fullness above and below, weight of the lash line,
// and the offset of the outer end of the brow.
const eyes = {
  clear: [0.6, 0.64, 0.448, 0.536, 0.14, 0.93, 0],
  soft: [0.69, 0.69, 0.432, 0.522, 0.092, 0.82, -2],
  wide: [0.55, 0.56, 0.463, 0.534, 0.069, 0.87, 1],
  focused: [0.93, 0.73, 0.39, 0.577, 0.095, 1.05, 3],
  mist: [0.83, 0.59, 0.435, 0.55, -0.065, 0.91, -1.4],
  hawk: [1.01, 0.65, 0.38, 0.569, 0.052, 1.18, 5],
  tired: [1.1, 0.67, 0.26, 0.559, 0.063, 0.91, -3.3],
  narrow: [0.91, 0.84, 0.34, 0.526, 0.021, 1.04, 1.4],
  feline: [0.66, 0.74, 0.43, 0.51, 0.032, 1.21, 4.2],
  heavy: [0.98, 0.6, 0.27, 0.63, 0.04, 0.95, -1.5],
  bright: [0.7, 0.62, 0.475, 0.512, 0.178, 1.03, 1.1],
}

// Individual planes and expression at rest. The last five numbers are
// bridge projection, horizontal eye adjustment, brow lift, smile skew and
// width of the mouth. The teen model has separate measurements.
const studies = {
  anko: ['heart', 'feline', 1.8, 1.4, -1.5, -2.8, 2],
  chiriku: ['mature', 'narrow', 4.4, -0.7, 1, 0, -1],
  choji: ['round', 'soft', 0.4, 1.9, 1, -1.2, 6],
  hinata: ['heart', 'soft', 0.8, 1.15, 2.85, -0.46, -1.6],
  iruka: ['angular', 'soft', 2.4, 1.4, 1, -2.1, 3],
  kabuto: ['pointed', 'narrow', 3.3, -1.2, -2.5, -3.1, 1],
  kakashi: ['lean', 'tired', 3, 2.1, 1.2, 0.7, -1],
  kiba: ['angular', 'hawk', 2.72, 1.5, -1.2, -3.7, 5],
  orochimaru: ['lean', 'feline', 3.9, 2.8, 0, -2.6, 10],
  shikamaru: ['pointed', 'tired', 2.36, 1.8, 0.18, -0.78, -2],
  shino: ['lean', 'heavy', 3.2, -0.4, -1, 0, -0.8],
  shizune: ['oval', 'soft', 1.55, 0.8, 2.1, -0.64, -0.6],
  teuchi: ['broad', 'soft', 2.6, 0.7, 0.8, -2, 1.5],
  tsunade: ['heart', 'hawk', 2.3, 2, -1.7, 0.67, 2.4],
  amado: ['mature', 'heavy', 4.2, 1, 1, -0.7, 0],
  boro: ['broad', 'narrow', 5.3, -0.4, -1, 2.3, 4],
  code: ['pointed', 'focused', 2.4, 1.3, -1.1, -1.4, -1.2],
  danzo: ['mature', 'tired', 4.9, 0.6, 1.4, 0.4, 1.6],
  deidara: ['heart', 'feline', 1.6, 1.5, -1.3, -3.7, 3.8],
  haku: ['oval', 'soft', 1.1, 0.56, 1.8, -1.2, -1.6],
  hashirama: ['square', 'focused', 3.8, 1.5, -2, 0.38, 0.7],
  hidan: ['angular', 'hawk', 3.6, 1.9, -1, -4.2, 6.9],
  hidari: ['lean', 'narrow', 3.5, 1.3, -1.7, 0.35, -0.4],
  isshiki: ['lean', 'heavy', 4, 1.9, 0, 0, -0.4],
  jiraiya: ['broad', 'focused', 4.1, 2.1, -2, -2.7, 5.6],
  jugo: ['square', 'hawk', 3.44, 0.81, -1.8, -0.4, 1],
  kaguya: ['pointed', 'narrow', 2.8, 2.8, 0, 0, -0.9],
  kakuzu: ['mature', 'hawk', 3.6, 1.8, -2.6, 0, 0],
  kankuro: ['angular', 'hawk', 2.22, 1.6, -1.3, -0.56, 0.6],
  karin: ['heart', 'bright', 1.4, 0.6, 1.1, -1, -1.2],
  bee: ['broad', 'heavy', 3.68, 1.3, -1.4, -2.7, 4.9],
  kisame: ['square', 'hawk', 3.26, 2.77, -1.8, -1.4, 1.7],
  konan: ['pointed', 'focused', 2.5, 1.94, 0.9, 0.13, 0.56],
  kushina: ['oval', 'bright', 1.7, 0.5, 0.75, -2.21, 0.92],
  matsuri: ['lean', 'feline', 2.1, 1.7, -0.6, 0.56, -0.52],
  minato: ['angular', 'clear', 2.27, 1.58, 0.74, -0.76, 1.3],
  nagato: ['lean', 'heavy', 3.29, 1.34, 0.66, 0.36, -1],
  obito: ['youthful', 'wide', 1.61, 0.91, 1.61, -2.4, 3.4],
  rin: ['heart', 'clear', 1.16, 0.5, 1.84, -1.3, -1.4],
  shisui: ['angular', 'focused', 2.4, 1.2, -1.1, -1.48, 1.7],
  suigetsu: ['pointed', 'feline', 2.6, 2.1, -1, -3.18, 6.2],
  temari: ['heart', 'hawk', 1.7, 2.2, -0.7, -1.2, 1.5],
  tobirama: ['angular', 'narrow', 3.78, 1.5, -2.6, 0.2, 0.6],
  toneri: ['pointed', 'soft', 2, 1.6, 1.5, -0.4, -1.3],
  yamato: ['square', 'wide', 3.22, 0.8, -1.3, 0.15, -0.6],
  zetsu: ['angular', 'focused', 2.61, 0.75, -0.53, 1.24, 1.7],
  asuma: ['square', 'heavy', 4.05, 1, -1.7, -1.5, 2.9],
  ayame: ['oval', 'clear', 1.21, 0.66, 1.94, -1.4, 0.44],
  boruto: ['youthful', 'bright', 1.33, 1.02, -0.8, -2.7, 2.67],
  chocho: ['round', 'feline', 1.29, 0.99, 0.7, -1.98, 2.66],
  daemon: ['youthful', 'wide', 0.81, 0.5, 0.62, -3.21, 4.32],
  deepa: ['angular', 'heavy', 3.12, 1.47, -1.33, -2.54, 5.9],
  delta: ['pointed', 'hawk', 2.1, 1.77, 0, -1.5, 1.32],
  denki: ['youthful', 'clear', 1.1, 0.32, 1.57, -1, 0],
  guy: ['broad', 'focused', 3.14, 1.93, -1.53, -3.8, 2.8],
  himawari: ['round', 'wide', 0.29, 0.21, 1.98, -1.55, -1.37],
  hiruzen: ['mature', 'heavy', 4.72, 1.59, 2.4, 0.5, 0.85],
  ino: ['pointed', 'bright', 1.43, 1.37, 0.6, -2.4, 1.7],
  inojin: ['youthful', 'soft', 1.6, 0.7, 0.7, 0.62, -0.52],
  itachi: ['lean', 'heavy', 3.38, 2.35, -1.45, -0.34, -0.7],
  iwabee: ['angular', 'hawk', 2.83, 1.53, -2.1, 1, 0.62],
  jigen: ['lean', 'narrow', 4.07, 1.76, 0, 0.24, -0.94],
  jura: ['angular', 'heavy', 3.33, 2.01, -1.1, 1, -0.64],
  koji: ['square', 'narrow', 3.76, 1.54, -2, 0.54, 1.81],
  kawaki: ['lean', 'focused', 2.75, 1.67, -1.93, -0.9, -1.26],
  konohamaru: ['youthful', 'focused', 2.09, 1.1, -1.32, -2.4, 2.76],
  kurenai: ['oval', 'feline', 1.97, 1.4, 0.24, -1.28, 0.6],
  madara: ['lean', 'hawk', 3.72, 2.23, -1.8, -1.72, 0.87],
  metal: ['youthful', 'wide', 1.63, 0.65, -1.82, -0.94, -0.44],
  mitsuki: ['pointed', 'feline', 1.86, 2.05, 0.26, -1.12, 1.1],
  neji: ['angular', 'focused', 2.17, 1.58, -0.32, 0.16, -1.1],
  sai: ['pointed', 'soft', 2.32, 1.83, 0.3, -1.1, 0.79],
  sarada: ['heart', 'focused', 1.04, 0.59, -0.3, -0.72, -0.63],
  sasori: ['pointed', 'heavy', 1.75, 1.53, -0.42, -0.8, -1.8],
  shikadai: ['youthful', 'narrow', 1.63, 1.51, -0.41, -1.83, -0.44],
  sumire: ['oval', 'clear', 1, 0.21, 1.77, -0.7, -1.5],
  tenten: ['heart', 'bright', 1.27, 1.16, 0.87, -1.82, 0.9],
  victor: ['mature', 'heavy', 5.1, 0.93, 2.31, -0.3, 0.47],
  naruto: ['youthful', 'bright', 1.73, 1.38, -1.3, -3.1, 4.1],
  teen: ['angular', 'focused', 2.26, 2.35, -1.57, -2.83, -0.75],
  sasuke: ['lean', 'hawk', 2.87, 2.65, -0.39, 1.16, -2.3],
  sakura: ['heart', 'feline', 1.37, 1.62, -0.6, -2.15, 0.19],
  // Additional motion and portrait studies follow the V4 sheet order.
  ada: ['heart', 'feline', 1.64, 1.6, -0.9, -0.5, 0.7],
  aoba: ['angular', 'narrow', 2.62, 1.4, 1, 0.42, -0.1],
  atsui: ['square', 'focused', 1.7, 1.9, -0.4, -1.15, 2.8],
  raikage4: ['broad', 'narrow', 4.7, 1.35, -1.4, -1.76, 3.4],
  raikage2: ['square', 'heavy', 4.1, -0.6, -0.6, 1.24, 2],
  baki: ['angular', 'hawk', 3.1, 1.6, 0.8, 1.4, 1.7],
  bluebee: ['lean', 'heavy', 2.7, 0.9, 0.3, -1.51, 1.1],
  cee: ['angular', 'clear', 2.5, 1.3, 0.8, 0.3, -0.7],
  chojuro: ['oval', 'narrow', 1.6, 0.35, 0.6, -0.21, -0.3],
  choza: ['broad', 'heavy', 3.2, 2.2, 0.07, 0.6, 5.2],
  darui: ['angular', 'tired', 3.2, 2.1, 0.3, 0.7, 3.8],
  dokku: ['round', 'soft', 2.2, 1.2, 1, -2.1, 4.1],
  ebizo: ['mature', 'tired', 4.8, 1.7, 0.7, 0.8, -0.7],
  foo: ['lean', 'hawk', 2.81, 1.12, -2, 0.32, -0.2],
  fuguki: ['broad', 'narrow', 3.48, 1.5, 0.31, 1.66, 3.83],
  fuu: ['youthful', 'bright', 0.71, 1.86, 0.7, -1.6, 1.5],
  gakido: ['broad', 'focused', 3.35, 1.7, -0.44, 0.5, 1.4],
  gengetsu: ['lean', 'hawk', 4.56, 1.9, -1.3, -2.34, 6.4],
  genma: ['lean', 'narrow', 2.8, 1.6, 0.9, -1.81, 1.4],
  ginkaku: ['broad', 'hawk', 3.3, 1.8, -0.75, 2.32, 4.2],
  gozu: ['angular', 'narrow', 2.75, 1.7, -1.3, 0.2, 1],
  hagoromo: ['mature', 'hawk', 4.46, 2.3, -1.09, 0.66, 0.58],
  hamura: ['angular', 'hawk', 2.47, 2, -0.6, -0.24, 1],
  han: ['square', 'focused', 3, 1, -0.3, 0, 2],
  hana: ['heart', 'focused', 1.37, 1.3, 0.19, -1.61, 1.17],
  hanare: ['oval', 'soft', 1.65, 1.06, 0.43, 0.42, -0.87],
  hanzo: ['mature', 'focused', 4.86, 1.97, -2, -0.8, 2.7],
  hayate: ['lean', 'tired', 2.78, 2.05, 0.31, -0.51, 0.85],
  hizashi: ['angular', 'focused', 3.34, 1.3, -0.5, 0.37, -0.38],
  inari: ['child', 'wide', 0.42, 0.7, 1.1, 0.27, -2.4],
  inoichi: ['square', 'narrow', 3.41, 1.2, -1.3, 0.8, 1.7],
  isaribi: ['oval', 'wide', 1.76, 1.4, 1.29, 0.49, -0.89],
  iwashi: ['angular', 'tired', 3.14, 1.9, -0.67, -2.7, 2.4],
  izuna: ['angular', 'hawk', 2.8, 1.91, -1.8, 0.27, 1],
  jigokudo: ['angular', 'focused', 3.78, 2.1, -1.91, -1.32, 2.1],
  jinin: ['square', 'hawk', 4.74, 1.9, -1.6, -0.18, 3.9],
  jinpachi: ['mature', 'narrow', 4.4, 1.7, -1.96, -1.27, 1.6],
  jirobo: ['broad', 'hawk', 1.6, -0.2, -1, 0.07, 2.3],
  kagami: ['angular', 'clear', 2.16, 0.92, -0.42, 1.2, 1.2],
  kagura: ['youthful', 'clear', 1.47, 0.94, 0.17, -0.58, 0.25],
  kakko: ['square', 'hawk', 4.35, 1.6, -1.63, 1.55, 0.98],
  kidomaru: ['angular', 'feline', 2.6, 1.3, -0.38, -2.7, 3.26],
  kimimaro: ['pointed', 'feline', 2.6, 1.9, -0.91, -0.7, -0.73],
  kin: ['heart', 'hawk', 1.64, 1.55, -1.32, -2.81, 1.94],
  kinkaku: ['broad', 'hawk', 4.23, 1.53, -1.64, 0.67, 3.6],
  kurotsuchi: ['angular', 'feline', 1.69, 1.27, -0.49, -2.61, 2.04],
  kushimaru: ['lean', 'narrow', 3.35, 1.6, -0.37, -0.91, -0.42],
  mamushi: ['lean', 'narrow', 3.18, 0.94, -0.47, 0.8, 1.22],
  mangetsu: ['angular', 'hawk', 2.53, 1.82, -1.48, -2.4, 4.7],
  mei: ['heart', 'feline', 2.45, 1.99, 0.7, -1.33, 2.31],
  meizu: ['angular', 'focused', 2.1, 1.9, -1.09, 0.51, 1.16],
  midare: ['angular', 'narrow', 2.4, 1.6, -0.8, 1.5, 0.4],
  mifune: ['mature', 'heavy', 4.98, 1.8, 1.02, -1.53, 1.8],
  dai: ['square', 'wide', 3.2, 0.78, -1.77, -1.47, 7.3],
  miina: ['child', 'bright', 0.71, 0.52, 1.48, 0.79, -2.66],
  mirai: ['youthful', 'clear', 1.21, 0.58, -0.56, -0.97, 0.74],
  misumi: ['lean', 'tired', 2.88, 1.36, 0.77, 1.2, 1.65],
  mito: ['oval', 'feline', 2.14, 1.91, 0.84, 0.6, -0.25],
  moegi: ['oval', 'clear', 1.84, 1.11, 0.44, -0.48, 0.58],
  momoshiki: ['pointed', 'hawk', 2.64, 1.72, -0.78, -0.25, 0.55],
  mu: ['mature', 'heavy', 4.1, 1.9, -0.4, -0.42, 1.8],
  mubi: ['angular', 'narrow', 2.77, 0.9, 0.69, 1.3, 0.86],
  natsuhi: ['oval', 'focused', 2.4, 1.09, 0.78, -0.21, 1.31],
  nono: ['heart', 'soft', 1.31, 0.91, 1.9, -0.52, 1.96],
  oboro: ['square', 'focused', 3.34, 1.34, -0.94, 0.61, 0.54],
  onoki: ['mature', 'hawk', 5.21, 1.13, -0.94, 1.23, 3.35],
  omoi: ['angular', 'focused', 2.23, 1.44, 0.12, 1.72, 0.45],
  pain: ['angular', 'focused', 2.85, 1.57, -1.45, 0.03, 0.75],
  pakura: ['pointed', 'hawk', 2.17, 1.71, -0.62, -0.4, 0.9],
  raido: ['square', 'clear', 3.78, 1.06, 0.54, -0.4, 0.47],
  rasa: ['angular', 'narrow', 3.76, 1.64, -1.09, 0.71, 0.64],
  reto: ['square', 'hawk', 4.75, 0.95, -2, 0.35, 2.63],
  sakon: ['lean', 'feline', 2.12, 2.41, -1.67, -2.85, 5.36],
  sakumo: ['angular', 'tired', 3.54, 1.36, 0.93, -1.32, 1.43],
  samui: ['oval', 'narrow', 2.07, 1.91, -0.8, 0.31, 0.74],
  shibi: ['mature', 'narrow', 3.55, 1.16, 0.53, 0.81, 0.9],
  shigure: ['lean', 'hawk', 3.31, 1.66, -1.9, -1.77, 2.12],
  shikaku: ['angular', 'heavy', 3.54, 2.12, -0.74, -1.62, 1.31],
  shin: ['youthful', 'focused', 1.6, 1.16, -1.11, 0.44, -0.61],
  shinuchiha: ['lean', 'narrow', 3.81, 1.63, -1.12, 0.61, 0.68],
  shinku: ['mature', 'focused', 4.31, 1.9, -0.8, 0.74, 1.72],
  shiseru: ['lean', 'feline', 2.31, 2.31, -0.49, 0.34, 1.57],
  shizuma: ['angular', 'hawk', 2.9, 1.9, -0.6, -3.1, 4.7],
  shurado: ['broad', 'wide', 2.56, 1.2, -1.35, -1.21, 8.6],
  sora: ['youthful', 'hawk', 1.66, 0.97, -1.14, -0.43, 0.61],
  sumashi: ['angular', 'focused', 3.45, 1.44, 0.3, -0.86, 1.24],
  tatsuma: ['lean', 'narrow', 3.17, 0.87, -1.2, 0.18, 0.27],
  tayuya: ['heart', 'narrow', 1.49, 1.74, -1.48, -2.14, 2.48],
  toroi: ['square', 'narrow', 4.61, 2.18, -1.66, -0.54, 1.55],
  torune: ['angular', 'narrow', 2.68, 0.61, -0.54, -0.14, 0.4],
  udon: ['child', 'tired', 0.58, 0.62, 1.22, 0.63, -1.74],
  utakata: ['lean', 'soft', 2.42, 1.2, 0.61, -0.96, 1.31],
  yagura: ['youthful', 'hawk', 1.41, 1.9, -1.55, 0.43, 0.97],
  yahiko: ['angular', 'focused', 2.68, 1.67, -0.8, -0.94, 1.14],
  yashamaru: ['oval', 'soft', 1.54, 1.13, 0.84, -0.57, -0.44],
  yoroi: ['square', 'narrow', 3.31, 1.35, 0.19, 1.26, 0.78],
  yugao: ['oval', 'feline', 2.27, 1.63, -0.71, -0.14, 0.68],
  yugito: ['angular', 'hawk', 2.03, 1.37, -1.04, 1.17, 1.18],
  yurui: ['youthful', 'narrow', 1.93, 1.12, -0.22, -2.41, 3.1],
  yukimaru: ['child', 'soft', 0.88, 1.13, 1.58, -0.88, -0.64],
  zabuza: ['lean', 'mist', 4.83, 2.28, 1.31, -0.49, 2.1],
  zaku: ['angular', 'focused', 2.26, 1.4, -1.18, -2.94, 3.7],
  zo: ['angular', 'narrow', 2.17, 1.57, -0.2, -0.6, 0.46],
  zori: ['lean', 'focused', 3.26, 1.34, -0.92, -1.52, 2.16],
  garo: ['broad', 'heavy', 4.8, 1.51, -1.19, -0.71, 3.56],
  guren: ['child', 'clear', 0.84, 0.93, 0.73, 0.44, -0.87],
  ryu: ['lean', 'narrow', 2.27, 1.49, -1.08, -0.56, 1.27],
  motoi: ['angular', 'hawk', 4.1, 1.3, -1.7, 0.21, 2.67],
  kurozuka: ['square', 'narrow', 3.52, 1.02, -1.8, -0.43, 2.13],
  princesschiyo: ['heart', 'bright', 1.04, 1.02, 1.46, 0.38, -2.43],
  ugai: ['square', 'heavy', 3.63, 0.63, 0.72, -0.32, 1.91],
  ameyuri: ['pointed', 'hawk', 1.53, 1.19, -1.35, -1.44, 0.31],
  chukichi: ['broad', 'heavy', 4.47, 0.61, 0.82, 0.36, 0.15],
  doki: ['angular', 'narrow', 2.76, 1.29, -1.12, 0.43, 1.74],
  ichirouta: ['lean', 'focused', 2.34, 1.69, -0.73, -1.82, 0.84],
  ishikawa: ['mature', 'narrow', 5.24, 1.41, -1.26, 0.39, 4.13],
  kinshiki: ['broad', 'hawk', 4.93, 1.77, -1.17, 0.91, 1.97],
  koharu: ['mature', 'tired', 3.37, 0.33, 2.18, -1.11, 0.68],
  komugi: ['angular', 'tired', 3.88, 1.56, 1.29, -0.34, 2.45],
  mizuki: ['angular', 'narrow', 3.17, 1.71, -0.81, 3.27, 4.84],
  sabu: ['square', 'focused', 4.31, 1.32, -0.67, 0.81, 3.34],
  tomaru: ['child', 'bright', 0.81, 0.87, 1.56, -0.81, 1.17],
  tonbo: ['lean', 'focused', 3.31, 1.39, 0.71, 0.24, -0.69],
  torifu: ['broad', 'focused', 3.19, 1.87, -1.38, 0.44, -0.79],
  roshi: ['square', 'narrow', 4.12, 1.31, -1.12, -0.31, 2.71],
  bunpuku: ['ascetic', 'heavy', 5.31, 1.73, 1.04, -0.23, -1.56],
  tsunami: ['oval', 'soft', 1.83, 0.11, 0.36, 0.54, -0.97],
}

export function faceStudy(v, seed) {
  const key = v.teen ? 'teen' : v.character
  const [form, expression, bridge, width, brow, smirk, mouth] = studies[key] ?? [
    v.kid
      ? 'youthful'
      : v.old
        ? 'mature'
        : v.slim
          ? seed(20) < 0.5
            ? 'heart'
            : 'oval'
          : seed(20) < 0.5
            ? 'angular'
            : 'square',
    v.old ? 'heavy' : v.ninja ? 'focused' : seed(21) < 0.5 ? 'soft' : 'clear',
    (v.slim ? 1.42 : 2.41) + seed(22),
    seed(23) - 0.4,
    seed(24) * 2 - 0.5,
    3 * seed(25) - 1.5,
    seed(26) * 3 - 1.5,
  ]
  const [top, bottom, rise, drop, skew, lash, tail] = eyes[expression]
  const focus = expression === 'hawk' || expression === 'focused' || expression === 'narrow'
  return {
    ...contours[form],
    // The inked portraits have straighter lid planes than street portraits.
    ink: !!studies[key],
    cut: focus ? 0.72 : expression === 'feline' ? 0.52 : expression === 'wide' || expression === 'soft' ? 0.18 : 0.35,
    top,
    bottom,
    rise,
    drop,
    skew,
    lash,
    tail,
    focus,
    bridge,
    width,
    brow,
    smirk,
    mouth,
    heavy: expression === 'tired' || expression === 'heavy',
    glint:
      expression === 'wide' || expression === 'bright' || expression === 'clear'
        ? 0.152
        : focus
          ? 0.096
          : 0.12,
  }
}

// The upper and lower lid are sampled on the same border by the cornea,
// eyelashes, pupil clipping, blink and gaze morphs.
export function eyelids(form, u, a, q, height) {
  const depth = height * (form.heavy ? 1.04 : 1)
  // Keep the outside of a watchful eye angular. A softer gaze has an
  // arched lid, with a much straighter line across the bottom of the iris.
  const arch = form.focus || form.heavy ? a * (1 + 0.61 * u * u) : a
  const top = q + depth * arch ** form.top * (form.rise + form.skew * u)
  const bottom = q - depth * (a * (1 + 0.39 * u * u)) ** form.bottom * (form.drop + 0.093 * u)
  if (!form.ink) return { top, bottom, a }
  // Two strokes meet above the outer edge of the iris. The inner end is
  // low and the outer end turns back steeply. Preserve both blink anchors.
  const inside = clamp((1 + u) / 1.44)
  const outside = clamp((1 - u) / 0.56)
  const roof = Math.min(inside * (1.36 - 0.36 * inside), outside ** 0.49)
  const edge = Math.min(1, (1 + u) * 2.1, (1 - u) * 1.63)
  const lift = form.heavy ? 0.83 : form.focus ? 1.1 : 0.99
  const peak = q + depth * roof * (form.rise * lift + 0.056 * u)
  const rim = q - depth * Math.max(0, edge) ** 0.72 * (form.drop - 0.06 + 0.13 * u)
  return {
    top: top + form.cut * (peak - top),
    bottom: bottom + form.cut * (rim - bottom),
    a,
  }
}

export function shapeJaw(skull, study, form) {
  const [chin, angle, corner, cheek, arch] = form.jaw
  const width = [
    -0.5,
    0.54 * chin,
    chin,
    0.5 * (chin + angle),
    angle,
    corner,
    0.52 * (corner + cheek),
    cheek,
    arch,
    0.35 * arch,
  ]
  for (let i = 0; i < width.length; i++) {
    const row = skull[i]
    row[1] += width[i]
    row[3] += (study ? 4.7 : 3.3) * clamp(1 - (i - 3) / 5) * (1.1 - 0.099 * form.bridge)
  }
  // The angle of the mandible sits just below the mouth, with a longer
  // diagonal to the tip of the chin. Preserve the width of mature jaws.
  if (study) {
    const taper = clamp((40 - skull[2][1]) / 19)
    for (let i = 1; i < 9; i++) {
      const row = skull[i]
      const span = (row[0] + 124) / 57
      const diagonal = 4 + (skull[6][1] - 4) * span ** 0.85
      if (i < 6) row[1] += (diagonal - row[1]) * 0.64 * taper
      row[1] += [0, 0, 0, 0.5, 1.1, 2.8, 3.4, 2.1, 0.5][i] * taper
    }
  }
  if (study) {
    // Let the chin meet the jaw along a longer, straighter diagonal, with
    // the turning point below the cheek instead of a continuous semicircle.
    const bevel = clamp((4.5 - form.depth) / 3.2) * clamp((45 - skull[2][1]) / 17)
    for (let i = 1; i < 9; i++) skull[i][1] -= [0, 1, 2, 2.8, 3.8, 2.8, 0.4, 1.8, 1][i] * bevel
  }
  // Soften the transition from the jaw angle into the cheek.
  for (let i = 3; i < width.length - 1; i++)
    skull[i][1] = 0.66 * skull[i][1] + 0.17 * (skull[i - 1][1] + skull[i + 1][1])
}

// In the Mist portrait the wraps cross from cheek to jaw. Each turn has
// a folded hem, an overlap under the next turn and a tapered return at
// the nape. Use one continuous surface to keep the jaw and nose aligned.
function mistWrap(b, v) {
  const count = v.hi ? 80 : v.mid ? 40 : 20
  const cotton = 0xebe9e6
  const fold = (x) => Math.exp(-x * x)
  function sample(a, u, d = 0) {
    const c = cos(a),
      s = sin(a),
      front = clamp(c),
      back = clamp(-c)
    const t = clamp(u),
      h = 1 - t
    const chin = h ** 2.8
    const width = 96 - 35 * chin - 7 * h - 9 * back
    const x = (width + d) * s
    const centre = fold(x / (19 + 12 * h)) * front
    const bridge = fold((t - 0.815) / 0.185)
    const cheek = fold((Math.abs(x) - 47) / 25) * front
    const y =
      -133 +
      115 * t +
      21 * s * s * h +
      33 * back * h +
      26 * back * t +
      15 * centre * t ** 3 +
      1.4 * sin(2 * a + t * 3.1) +
      s * (1.9 - 3 * t)
    const base = 70 + 47 * t ** 0.68 + 8 * fold((t - 0.73) / 0.35) - 6 * chin
    const z =
      (c > 0 ? base : 101 + 24 * t) * c +
      centre * (4.4 + 14 * bridge) +
      1.4 * cheek * fold((t - 0.72) / 0.25) +
      d * c +
      7 * chin * front -
      6 * back -
      15 * t ** 10 * centre
    const lines =
      (2.65 * fold((t - 0.67 + 0.23 * Math.abs(s)) / 0.044) -
        1.96 * fold((t - 0.59 + 0.205 * Math.abs(s)) / 0.034) +
        1.21 * fold((t - 0.54 + 0.17 * Math.abs(s)) / 0.031)) *
      cheek
    const p = V(-x, y, -z - lines).multiplyScalar(0.001)
    p.shade = 1 + 0.046 * lines + 0.053 * centre - 0.106 * back - 0.22 * chin
    return p
  }
  const boundary = (a, k) => {
    const s = sin(a),
      f = clamp(cos(a))
    if (k === 0) return 0
    if (k === 1) return 0.255 + 0.115 * s + 0.028 * sin(3 * a + 0.16)
    if (k === 2) return 0.53 - 0.142 * s + 0.043 * f + 0.029 * sin(4 * a + 0.27)
    if (k === 3) return 0.757 + 0.106 * s - 0.041 * f + 0.028 * sin(3 * a - 0.5)
    return 1
  }
  for (let k = 0; k < 4; k++) {
    const strip = v.hi
      ? [
          [-0.11, -2.7, 0.64],
          [-0.046, 0.34, 0.83],
          [0, 1.35, 1.07],
          [0.083, 1.59, 1.02],
          [0.26, 1.81, 0.986],
          [0.53, 1.66, 1],
          [0.8, 1.45, 0.967],
          [0.925, 1.24, 0.94],
          [0.986, 1.79, 1.05],
          [1, 1.32, 0.81],
          [1.028, -2.85, 0.54],
        ]
      : [
          [-0.08, -1, 0.72],
          [0, 1.33, 1],
          [0.5, 1.64, 0.96],
          [0.98, 1.69, 1.02],
          [1.02, -1, 0.75],
        ]
    const rows = strip.map(([t, d]) =>
      array(count, (i) => {
        const a = (i * TAU) / count
        const u = boundary(a, k) * (1 - t) + boundary(a, k + 1) * t
        const pinch = clamp(0.19 + Math.abs(sin(a)))
        return sample(a, u, d + pinch * (0.91 * sin(9 * a + 3.1 * u) + 0.37 * cos(21 * a - 7 * u)))
      }),
    )
    b.skin(
      rows,
      (i, j) => tint(cotton, strip[j][2] * rows[j][i].shade * (1 + 0.013 * cos(i * 0.9 + k))),
      CLOTH,
    )
    if (v.mid) {
      const edge = array(count + 1, (i) => {
        const a = (i * TAU) / count
        return sample(a, boundary(a, k + 1), 2.02)
      })
      b.pipe(edge, k === 3 ? 0.001 : 0.00079, k === 3 ? 0x998e8a : 0xb1a7a3, CLOTH, 5)
    }
  }
  // Bring the bottom fold under the chin to meet the neck.
  const lining = array(6, (j) =>
    array(count, (i) => {
      const a = (TAU * i) / count,
        t = j / 5
      return sample(a, 0).lerp(V(-0.044 * sin(a), -0.111, -0.032 - 0.034 * cos(a)), t)
    }),
  )
  b.skin(lining, (i, j) => tint(cotton, 0.73 - 0.067 * j), CLOTH)
}

const covers = {
  shibi: 0xa49694,
  tatsuma: 0x323428,
  shino: 0x485051,
  kakuzu: 0x231e29,
  gozu: 0x242631,
  meizu: 0x2a2a3a,
  hanzo: 0x4b4945,
  han: 0x7d231c,
  mubi: 0x585869,
  oboro: 0xc9c5bd,
  misumi: 0x211c23,
  yoroi: 0x171625,
}
// Bias the fabric towards the bridge, with two opposing diagonal folds
// stretched from under the nose towards the ears. A doubled lip at the
// upper edge keeps the lining visible even in profile.
export function faceCover(b, v) {
  if (v.character === 'zabuza') return mistWrap(b, v)
  const collar = v.character === 'shibi' || v.character === 'tatsuma' || v.character === 'shino'
  const color = covers[v.character] ?? 0x20243b
  const count = v.hi ? 52 : v.mid ? 28 : 16
  const profile = [
    [-135, 43, 66, -39, 0, 0.68],
    [-122, 56, 74, -32, 1, 0.81],
    [-111, 64, 83, -25, 2, 0.97],
    [-104, 68, 88, -22, 4, 0.86],
    [-97, 73, 93, -19, 6, 1.08],
    [-82, 80, 103, -13, 9, 0.96],
    [-69, 84, 108, -10, 11, 1.04],
    [-58, 87, 112, -7, 15, 0.9],
    [-49, 89, 116, -3, 20, 1.09],
    [-43, 91, 118, -1, 22, 0.97],
    [-37, 92, 120, -1, 22, 1.05],
    [-30, 93, 122, -1, 19, 0.98],
    [-23, 94, 122, -1, 14, 1.03],
    [-21, 95, 124, -1, 12, 0.69],
    [-19, 96, 125, -1, 12, 1.24],
    [-17, 95, 124, -1, 12, 1.11],
    [-17, 92, 120, -1, 11, 0.71],
  ]
  const fold = (d) => Math.exp(-d * d)
  const rows = profile.map(([y, w, d, z, nose], i) =>
    array(count, (j) => {
      const a = (TAU * j) / count,
        side = sin(a),
        front = clamp(-cos(a))
      const x = w * side
      const centre = fold(x / 24) * front
      const tension = fold((Math.abs(x) - 47) / 25) * front
      const h = y + Math.abs(x) * 0.39 + 3.8 * side
      const relief = (4 * fold((h + 35) / 5) - 3.4 * fold((h + 42) / 5) + 2.4 * fold((h + 56) / 8)) * tension
      const drop = 8 * centre + 2.7 * sin(4 * a + i * 0.32) + 33 * clamp(cos(a))
      const p = V(x, y + drop, z + d * cos(a) - nose * centre - relief).multiplyScalar(0.001)
      if (collar) {
        // Flatten the tip under the stiff high collar. Keep the top seam
        // ahead of the cheekbones, then taper back in below the glasses.
        const tuck = clamp((-y - 19) / 17) * centre
        p.z *= 0.915 - tuck * (v.character === 'shino' ? 0.153 : 0.079)
      }
      p.shade = profile[i][5] * (1 + 0.076 * relief + 0.073 * centre)
      return p
    }),
  )
  b.skin(rows, (i, j) => tint(color, rows[j][i].shade), CLOTH)
  if (v.hi) {
    for (const j of [13, 15]) {
      const row = rows[j]
      b.pipe([...row, row[0]], 0.00109, tint(color, j === 13 ? 0.61 : 1.38), CLOTH, 5)
    }
  }
}
