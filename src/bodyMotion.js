import { clamp, mix, sin, cos, PI, TAU, V } from './geo.js'
import { Quaternion } from 'three'

// Gait and flight are independent. Distances are percentages of a medium
// stride, angles are in degrees. The last three columns direct the airborne
// silhouette (knee height, shoulder yaw and lateral bank at full extension).
//                     track   leap        length pitch  side  lift   knee yaw roll
const scores = {
  naruto: ['chase', 'bound', 101, 46, 0, 108, 91, 31, -8],
  sasuke: ['cut', 'blade', 106, 42, -14, 91, 72, -43, 17],
  sakura: ['drive', 'hammer', 96, 27, 13, 110, 97, 34, -9],
  anko: ['cut', 'pounce', 95, 41, 18, 106, 85, 44, -15],
  chiriku: ['still', 'lotus', 103, 13, 0, 87, 67, 10, 0],
  choji: ['load', 'curl', 102, 23, 7, 82, 88, 21, 6],
  gaara: ['still', 'suspend', 108, 9, -4, 66, 52, -11, -2],
  hinata: ['circle', 'lotus', 93, 24, 15, 96, 71, 35, -11],
  iruka: ['stride', 'bound', 99, 28, 8, 95, 76, 26, -7],
  kabuto: ['coil', 'blade', 96, 36, -19, 82, 74, -41, 14],
  kakashi: ['cut', 'blade', 102, 38, 14, 97, 78, 49, -8],
  kiba: ['hunt', 'pounce', 94, 54, -9, 115, 104, -30, 18],
  orochimaru: ['coil', 'unwind', 110, 41, -11, 74, 62, -37, 21],
  lee: ['drive', 'kick', 92, 33, -5, 120, 110, -42, 16],
  shikamaru: ['still', 'blade', 104, 22, -16, 78, 63, -32, 8],
  shino: ['still', 'suspend', 105, 18, 3, 73, 58, 14, -4],
  shizune: ['light', 'lotus', 94, 27, -7, 106, 75, -24, 10],
  teuchi: ['stride', 'curl', 98, 20, 1, 85, 69, 19, 3],
  tsunade: ['drive', 'hammer', 104, 21, -17, 100, 103, -39, 10],
  amado: ['stiff', 'brace', 103, 16, -14, 68, 61, -21, 6],
  boro: ['load', 'curl', 108, 25, -10, 76, 76, -33, 9],
  code: ['coil', 'unwind', 94, 30, 21, 100, 86, 56, -19],
  danzo: ['stiff', 'brace', 105, 14, 22, 69, 63, 43, -11],
  deidara: ['wing', 'sail', 96, 30, -11, 100, 89, -29, 25],
  haku: ['cut', 'glide', 93, 35, -6, 79, 75, -33, 9],
  hashirama: ['still', 'lotus', 106, 22, 0, 99, 79, 13, 3],
  hidan: ['load', 'hammer', 98, 38, -22, 107, 96, -58, 16],
  hidari: ['coil', 'blade', 108, 32, 15, 80, 68, 34, -22],
  isshiki: ['wing', 'suspend', 111, 8, 11, 70, 56, 28, 4],
  jiraiya: ['load', 'pounce', 103, 31, 14, 91, 88, 39, -14],
  jugo: ['hunt', 'hammer', 105, 44, -20, 98, 95, -50, 20],
  kaguya: ['wing', 'sail', 112, 6, 0, 62, 53, 7, 2],
  kakuzu: ['load', 'brace', 107, 29, 8, 82, 81, 30, -5],
  kankuro: ['coil', 'puppet', 100, 28, -23, 93, 74, -41, 12],
  karin: ['light', 'bound', 95, 22, -13, 99, 75, -36, 11],
  bee: ['drive', 'kick', 104, 28, 22, 112, 100, 67, -20],
  kisame: ['load', 'blade', 110, 32, 21, 85, 79, 55, -18],
  konan: ['wing', 'sail', 104, 16, -8, 77, 65, -23, 17],
  kushina: ['drive', 'bound', 97, 24, -9, 107, 83, -30, 9],
  matsuri: ['light', 'glide', 92, 31, 15, 102, 74, 39, -13],
  minato: ['cut', 'glide', 96, 51, -9, 79, 68, -38, 13],
  nagato: ['stiff', 'suspend', 107, 25, -7, 72, 57, -22, 5],
  obito: ['chase', 'unwind', 103, 40, 16, 92, 82, 57, -21],
  rin: ['light', 'bound', 93, 25, 5, 106, 76, 24, -6],
  shisui: ['cut', 'blade', 92, 48, 13, 103, 85, 61, -25],
  suigetsu: ['coil', 'unwind', 106, 33, 23, 90, 71, 48, -22],
  temari: ['circle', 'sail', 105, 27, -24, 92, 73, -55, 23],
  tobirama: ['chase', 'blade', 108, 45, 11, 88, 81, 45, -14],
  toneri: ['wing', 'suspend', 109, 12, -9, 69, 62, -26, 12],
  yamato: ['still', 'brace', 103, 27, 7, 93, 79, 26, -6],
  zetsu: ['coil', 'curl', 108, 24, -10, 78, 68, -23, 14],
  asuma: ['drive', 'blade', 105, 32, 19, 100, 80, 42, -16],
  ayame: ['light', 'brace', 94, 21, 6, 91, 65, 12, -9],
  boruto: ['chase', 'kick', 94, 39, -13, 112, 92, -44, 19],
  chocho: ['load', 'hammer', 96, 26, 18, 98, 86, 44, -16],
  daemon: ['hunt', 'kick', 92, 39, 17, 115, 103, 55, -24],
  deepa: ['load', 'brace', 108, 22, -12, 88, 87, -32, 8],
  delta: ['wing', 'kick', 101, 18, 20, 98, 98, 52, -15],
  denki: ['light', 'curl', 94, 29, -7, 101, 77, -25, 9],
  guy: ['drive', 'kick', 101, 37, 10, 122, 115, 62, -17],
  himawari: ['light', 'lotus', 92, 19, 5, 112, 74, 18, -8],
  hiruzen: ['stiff', 'blade', 102, 29, 10, 83, 75, 36, -9],
  ino: ['circle', 'glide', 100, 23, 18, 96, 68, 41, -16],
  inojin: ['wing', 'sail', 98, 21, 12, 95, 72, 32, -14],
  itachi: ['still', 'blade', 107, 19, -20, 72, 64, -48, 8],
  iwabee: ['load', 'pounce', 99, 34, 16, 101, 91, 48, -9],
  jigen: ['still', 'suspend', 109, 13, 14, 78, 61, 33, -7],
  jura: ['wing', 'brace', 110, 16, -12, 76, 66, -21, 11],
  koji: ['chase', 'pounce', 104, 40, -7, 99, 94, -37, 10],
  kawaki: ['cut', 'hammer', 99, 37, -22, 106, 90, -49, 13],
  konohamaru: ['chase', 'bound', 98, 43, 9, 107, 90, 35, -15],
  kurenai: ['still', 'glide', 104, 21, 17, 83, 64, 40, -10],
  madara: ['still', 'brace', 111, 23, 16, 88, 83, 48, -7],
  metal: ['drive', 'kick', 91, 29, -9, 112, 99, -32, 24],
  mitsuki: ['coil', 'unwind', 107, 32, 7, 85, 79, 34, -23],
  neji: ['circle', 'lotus', 103, 20, -23, 90, 85, -62, 12],
  sai: ['wing', 'glide', 106, 26, -8, 87, 66, -28, 14],
  sarada: ['cut', 'kick', 96, 35, 17, 104, 88, 46, -17],
  sasori: ['still', 'puppet', 102, 17, 11, 73, 70, 32, -6],
  shikadai: ['still', 'blade', 97, 21, -14, 85, 70, -34, 7],
  sumire: ['light', 'lotus', 96, 24, -10, 97, 68, -28, 12],
  tenten: ['circle', 'kick', 97, 29, 16, 110, 96, 51, -22],
  victor: ['stiff', 'brace', 106, 23, 17, 74, 67, 34, -10],

  // Hidden Cloud · close guards and shoulder-led bursts
  atsui: ['lunge', 'split', 96, 42, -21, 113, 99, -47, 19],
  raikage4: ['drive', 'hammer', 110, 43, 15, 110, 110, 52, -17],
  raikage2: ['sumo', 'stamp', 107, 25, -17, 84, 89, -36, 14],
  bluebee: ['cross', 'hammer', 99, 32, -11, 104, 96, -41, 17],
  cee: ['still', 'pivot', 99, 22, 17, 89, 73, 49, -6],
  darui: ['cross', 'blade', 110, 28, 9, 75, 69, 44, -16],
  ginkaku: ['load', 'stamp', 106, 34, -19, 91, 95, -61, 19],
  kinkaku: ['sumo', 'hammer', 108, 31, 16, 93, 105, 49, -10],
  omoi: ['cross', 'pivot', 98, 37, -13, 104, 83, -47, 10],
  samui: ['cut', 'skim', 104, 29, 8, 81, 72, 41, -10],
  toroi: ['stiff', 'stamp', 103, 21, 24, 77, 91, 53, -15],
  yugito: ['hunt', 'split', 97, 45, -16, 108, 103, -51, 23],
  yurui: ['skip', 'pivot', 95, 27, -17, 101, 89, -48, 22],

  // The Mist and its swordsmen · draw hand, shoulder, and long recoveries
  chojuro: ['cross', 'blade', 94, 32, 12, 99, 90, 43, -14],
  fuguki: ['sumo', 'stamp', 110, 29, 9, 87, 85, 33, -4],
  gengetsu: ['still', 'split', 111, 14, -14, 77, 61, -37, 11],
  gozu: ['hunt', 'pivot', 100, 48, -22, 89, 90, -55, 18],
  isaribi: ['coil', 'curl', 104, 33, -19, 94, 84, -41, 14],
  jinin: ['load', 'stamp', 102, 37, 15, 94, 104, 62, -8],
  jinpachi: ['lunge', 'curl', 106, 37, -17, 101, 100, -36, 25],
  kagura: ['cut', 'pivot', 96, 39, 14, 95, 82, 48, -17],
  kushimaru: ['lunge', 'skim', 108, 47, -20, 81, 75, -61, 23],
  mangetsu: ['coil', 'split', 99, 34, 16, 101, 87, 42, -20],
  mei: ['still', 'sail', 104, 16, 15, 74, 61, 39, -13],
  meizu: ['lunge', 'pounce', 97, 40, 22, 105, 101, 59, -14],
  shizuma: ['hunt', 'unwind', 108, 40, -17, 109, 96, -46, 21],
  utakata: ['wing', 'sail', 108, 15, 12, 75, 61, 29, -15],
  yagura: ['skip', 'pivot', 93, 27, 19, 111, 90, 48, -15],
  zabuza: ['cross', 'hammer', 109, 37, -18, 98, 101, -57, 13],

  // Leaf and ANBU · hands prepare a seal, strike or draw during the run
  aoba: ['wing', 'pivot', 103, 31, 18, 88, 71, 42, -22],
  choza: ['sumo', 'curl', 109, 24, -5, 76, 85, -24, 9],
  foo: ['cut', 'glide', 99, 36, -19, 95, 77, -42, 16],
  genma: ['lunge', 'blade', 102, 39, 11, 104, 85, 43, -19],
  hana: ['hunt', 'pounce', 93, 43, 18, 115, 108, 42, -28],
  hayate: ['cross', 'skim', 106, 37, -12, 85, 72, -35, 16],
  hizashi: ['circle', 'split', 106, 24, 23, 94, 78, 57, -13],
  inoichi: ['still', 'brace', 108, 22, 7, 82, 76, 39, -8],
  iwashi: ['lunge', 'bound', 98, 38, -13, 96, 84, -41, 19],
  izuna: ['cut', 'split', 104, 46, -22, 90, 83, -61, 21],
  kagami: ['chase', 'blade', 104, 34, 21, 96, 75, 53, -11],
  dai: ['drive', 'kick', 98, 32, -19, 121, 103, -56, 21],
  mirai: ['lunge', 'split', 94, 35, -17, 113, 98, -44, 21],
  mito: ['still', 'lotus', 111, 13, -7, 71, 58, -19, 5],
  moegi: ['skip', 'bound', 95, 23, 13, 106, 75, 41, -14],
  nono: ['still', 'lotus', 96, 16, -12, 77, 61, -27, 4],
  raido: ['cross', 'pounce', 105, 36, -19, 106, 93, -41, 14],
  sakumo: ['cut', 'skim', 104, 49, 23, 90, 78, 61, -24],
  shibi: ['still', 'suspend', 109, 15, 7, 68, 64, 19, -3],
  shikaku: ['still', 'pivot', 108, 22, 19, 75, 74, 33, -7],
  shin: ['wing', 'skim', 94, 32, 12, 96, 72, 25, -19],
  shinku: ['stiff', 'pivot', 104, 28, -19, 81, 69, -52, 17],
  tatsuma: ['lunge', 'split', 97, 27, 20, 99, 91, 46, -12],
  torune: ['cross', 'brace', 102, 33, -14, 94, 74, -44, 13],
  udon: ['skip', 'curl', 95, 25, -18, 104, 74, -37, 15],
  yugao: ['cross', 'split', 99, 43, -4, 106, 83, -29, 17],
  zo: ['lunge', 'blade', 107, 40, 18, 89, 76, 47, -22],

  // Sand · command the wind, floating embers and metal dust
  baki: ['stiff', 'split', 105, 27, -17, 84, 78, -51, 18],
  ebizo: ['stiff', 'puppet', 110, 17, 10, 69, 57, 16, -7],
  pakura: ['circle', 'sail', 99, 23, -16, 97, 73, -46, 15],
  rasa: ['still', 'suspend', 110, 12, 16, 67, 62, 37, -9],
  reto: ['stiff', 'brace', 108, 14, -14, 71, 65, -25, 6],
  yashamaru: ['light', 'pivot', 97, 31, -21, 96, 81, -42, 17],

  // Stone · low, braced attacks contrasted with dust-style flight
  han: ['drive', 'kick', 108, 36, 17, 112, 115, 56, -16],
  kakko: ['hunt', 'split', 105, 39, 15, 99, 94, 49, -21],
  kurotsuchi: ['drive', 'pivot', 97, 24, 22, 107, 102, 49, -18],
  mu: ['wing', 'skim', 110, 9, -9, 63, 58, -19, 13],
  onoki: ['wing', 'suspend', 105, 19, 14, 71, 63, 31, -4],
  sumashi: ['stiff', 'blade', 103, 29, 22, 83, 77, 48, -11],

  // Rain · each Path has a different arm carriage and opening strike
  gakido: ['sumo', 'stamp', 107, 19, 6, 80, 75, 14, -2],
  jigokudo: ['stiff', 'suspend', 110, 18, -15, 70, 61, -33, 7],
  shurado: ['load', 'hammer', 101, 33, -21, 95, 94, -56, 23],
  pain: ['wing', 'suspend', 110, 12, -5, 65, 54, -16, 8],
  hanzo: ['cross', 'brace', 109, 33, -16, 84, 85, -46, 8],
  midare: ['cross', 'pivot', 96, 32, 17, 96, 76, 41, -17],
  mubi: ['coil', 'pounce', 104, 37, -11, 94, 90, -34, 17],
  oboro: ['hunt', 'split', 93, 47, 17, 109, 108, 48, -23],
  shigure: ['cross', 'skim', 105, 29, -21, 91, 69, -52, 16],
  yahiko: ['drive', 'bound', 99, 33, -21, 110, 95, -48, 14],

  // Sound · bones, claws and winding limbs
  jirobo: ['sumo', 'stamp', 104, 33, 11, 89, 94, 44, -12],
  kidomaru: ['hunt', 'pounce', 101, 43, -13, 104, 101, -39, 26],
  kimimaro: ['coil', 'pivot', 96, 34, 24, 98, 99, 62, -29],
  kin: ['skip', 'split', 92, 31, -11, 112, 88, -39, 22],
  misumi: ['coil', 'unwind', 108, 39, 18, 84, 74, 59, -21],
  sakon: ['hunt', 'kick', 95, 41, 22, 113, 105, 61, -27],
  tayuya: ['light', 'sail', 96, 24, -14, 94, 74, -37, 18],
  yoroi: ['lunge', 'curl', 101, 47, 11, 96, 92, 37, -17],
  zaku: ['drive', 'stamp', 97, 33, -12, 107, 107, -37, 19],

  // Otsutsuki and Kara · density, hypnotic gestures, open-palmed flight
  ada: ['wing', 'suspend', 106, 9, 14, 65, 54, 28, -4],
  hagoromo: ['wing', 'sail', 111, 8, -8, 68, 55, -27, 13],
  hamura: ['still', 'split', 107, 17, 7, 77, 70, 21, -9],
  momoshiki: ['wing', 'unwind', 112, 14, -8, 73, 70, -42, 17],
  mamushi: ['hunt', 'curl', 103, 49, -21, 102, 107, -51, 24],
  garo: ['sumo', 'brace', 110, 24, 12, 84, 81, 42, -5],
  ryu: ['still', 'puppet', 104, 19, -17, 79, 74, -47, 16],
  shinuchiha: ['coil', 'blade', 109, 29, 16, 86, 82, 43, -13],

  // Villagers, travellers and border outposts
  dokku: ['load', 'brace', 103, 20, -11, 88, 78, -32, 9],
  fuu: ['skip', 'sail', 93, 24, 17, 113, 89, 42, -27],
  hanare: ['light', 'pivot', 99, 24, -14, 91, 67, -34, 19],
  inari: ['skip', 'curl', 95, 31, 16, 106, 93, 34, -13],
  mifune: ['cross', 'blade', 109, 36, -21, 93, 78, -53, 13],
  miina: ['skip', 'brace', 93, 22, -6, 99, 77, -23, 11],
  natsuhi: ['wing', 'sail', 110, 22, 8, 79, 64, 42, -23],
  shiseru: ['stride', 'pivot', 97, 28, 17, 95, 82, 37, -12],
  sora: ['chase', 'kick', 95, 47, -21, 107, 104, -59, 17],
  yukimaru: ['light', 'glide', 93, 15, 4, 88, 59, 12, -7],
  zori: ['cross', 'brace', 101, 30, -11, 96, 86, -36, 17],
  guren: ['skip', 'lotus', 94, 27, -17, 103, 77, -45, 15],

  // Additional V4 studies from the action and group references.
  motoi: ['circle', 'pivot', 104, 31, 16, 101, 81, 53, -16],
  kurozuka: ['hunt', 'hammer', 108, 37, -13, 93, 98, -32, 18],
  princesschiyo: ['cut', 'lotus', 91, 17, -16, 74, 61, -39, 7],
  ugai: ['still', 'suspend', 100, 19, 11, 86, 77, 41, -17],
  ameyuri: ['lunge', 'split', 93, 47, -16, 104, 96, -53, 21],
  chukichi: ['load', 'pounce', 102, 28, 15, 85, 77, 48, -21],
  doki: ['sumo', 'stamp', 111, 42, -21, 96, 114, -53, 27],
  ichirouta: ['cross', 'skim', 107, 34, 21, 91, 71, 56, -17],
  ishikawa: ['stiff', 'brace', 91, 29, 6, 67, 72, -25, 6],
  kinshiki: ['load', 'hammer', 115, 18, -13, 87, 108, -33, 15],
  koharu: ['still', 'sail', 90, 18, 2, 72, 67, 19, -9],
  komugi: ['chase', 'bound', 102, 32, 19, 101, 81, 34, -15],
  mizuki: ['coil', 'unwind', 102, 43, 14, 91, 83, 63, -23],
  sabu: ['drive', 'stamp', 97, 37, -13, 87, 97, -26, 11],
  tomaru: ['skip', 'curl', 87, 25, -15, 114, 87, -51, 22],
  tonbo: ['cut', 'blade', 106, 35, -7, 72, 69, -46, 15],
  torifu: ['sumo', 'curl', 113, 31, -15, 86, 99, -51, 13],
  roshi: ['load', 'stamp', 108, 36, 16, 97, 108, 53, -18],
  bunpuku: ['still', 'suspend', 89, 11, -9, 61, 43, -15, 4],
  tsunami: ['light', 'glide', 93, 21, 17, 94, 67, 41, -15],
}

// Shoulder counter-rotation, spring, sway, contact width, mass, heel
// recovery phase, lateral sweep of the free foot. Metres and radians.
const tracks = {
  drive: [0.44, 1.14, 0.056, 0.004, 1.02, 0.37, 0.025],
  stride: [0.31, 1, 0.038, 0, 1, 0.33, 0.017],
  chase: [0.138, 0.93, 0.032, -0.011, 0.92, 0.294, 0.009],
  cut: [0.18, 0.79, 0.023, -0.016, 0.87, 0.285, -0.011],
  circle: [0.24, 0.88, 0.047, 0.006, 0.86, 0.38, 0.065],
  still: [0.071, 0.63, 0.016, -0.004, 1, 0.31, 0.006],
  light: [0.328, 1.11, 0.046, -0.013, 0.84, 0.39, 0.028],
  wing: [0.089, 0.59, 0.019, -0.016, 0.82, 0.345, 0.033],
  coil: [0.39, 0.79, 0.061, -0.012, 0.93, 0.27, -0.015],
  hunt: [0.422, 1.01, 0.058, 0.032, 1.09, 0.283, 0.091],
  load: [0.355, 0.81, 0.063, 0.029, 1.24, 0.36, 0.063],
  stiff: [0.19, 0.74, 0.032, 0.012, 1.04, 0.32, 0.022],
  // A lancer keeps a low line and kicks the heel back early. A wrestler
  // broadens the support and holds more weight over the planted foot.
  lunge: [0.285, 0.81, 0.041, -0.013, 0.98, 0.248, 0.032],
  sumo: [0.403, 0.76, 0.069, 0.038, 1.28, 0.357, 0.097],
  // Across-body steps for the Mist swordsmen. The knees clear a long coat.
  cross: [0.369, 0.91, 0.029, 0.007, 1.07, 0.393, 0.061],
  skip: [0.354, 1.16, 0.051, -0.015, 0.81, 0.306, 0.067],
}
// Lead shin, rear hip and shin, separation, torso pitch, push and recovery.
// The supporting foot is always solved in world space before leaving the floor.
const leaps = {
  bound: [111, -24, 51, 11, 20, 1, 1],
  blade: [99, -12, 63, 17, 14, 0.91, 0.92],
  hammer: [126, 16, 90, 26, 28, 1.18, 1.21],
  lotus: [108, 12, 78, 31, 8, 0.94, 0.84],
  suspend: [73, -8, 21, 6, 2, 0.68, 0.59],
  glide: [88, -31, 49, 9, 24, 0.74, 0.77],
  kick: [114, -8, 70, 21, 19, 1.06, 1.11],
  curl: [129, 25, 113, 32, 31, 1.16, 1.15],
  brace: [92, -9, 54, 28, 16, 1.07, 1.04],
  pounce: [128, 15, 93, 35, 39, 1.17, 1.17],
  sail: [77, -17, 38, 17, 5, 0.71, 0.67],
  unwind: [101, -22, 81, 25, 17, 0.92, 0.93],
  puppet: [89, 11, 62, 29, 11, 0.86, 0.8],
  // One leg stretched on the push, one prepared for a low landing.
  split: [97, -38, 40, 38, 14, 0.91, 1.07],
  // Wide stance, trailing heel tucked, braced for a stamping attack.
  stamp: [124, 10, 104, 41, 28, 1.11, 1.19],
  // Knee-led turn and a flattened glide with both ankles trailing.
  pivot: [112, -5, 65, 26, 13, 0.97, 0.93],
  skim: [80, -28, 38, 18, 38, 0.85, 0.74],
}
const rad = PI / 180
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const rolls = {
  lee: [-0.97, 0.04, 0.16, 0.485],
  guy: [-1, 0, 0, 0.54],
  metal: [-0.87, 0.04, -0.48, 0.55],
  kiba: [-0.34, 0.06, 0.94, 0.45],
  daemon: [0.72, 0.24, -0.65, 0.5],
  naruto: [-0.92, 0.28, 0.24, 0.52],
  boruto: [-0.72, -0.38, 0.58, 0.49],
  sasuke: [-0.2, -0.92, 0.34, 0.51],
  shisui: [-0.14, 0.98, -0.14, 0.46],
  tenten: [-0.14, 0.13, 0.98, 0.545],
  neji: [0, 1, 0, 0.553],
  sarada: [-0.75, 0.18, -0.64, 0.52],
  // Front flips for a kick, banked spins for a blade draw and lateral
  // rolls for the claws. Fû rolls over the wing axis on the second lift.
  atsui: [-0.73, 0.21, 0.63, 0.507],
  genma: [-0.62, 0.75, -0.31, 0.473],
  hana: [-0.39, -0.47, 0.78, 0.496],
  izuna: [-0.22, 0.87, 0.48, 0.492],
  dai: [-0.98, 0.16, -0.08, 0.562],
  mirai: [-0.67, -0.59, 0.45, 0.452],
  yugao: [-0.39, -0.92, 0.27, 0.51],
  yugito: [-0.43, 0.35, -0.84, 0.499],
  kagura: [-0.36, -0.64, -0.73, 0.537],
  kimimaro: [0.26, 0.93, -0.27, 0.474],
  kin: [-0.74, 0.4, -0.53, 0.516],
  sakon: [-0.55, -0.81, -0.26, 0.479],
  fuu: [0.14, 0.12, -0.98, 0.572],
  kurotsuchi: [-0.82, -0.46, 0.42, 0.525],
  sora: [-0.71, 0.19, 0.7, 0.493],
}
export function bodyStyle(key) {
  const spec = scores[key]
  if (!spec) return null
  const [track, leap, stride, tilt, side, height, knee, yaw, roll] = spec
  const [twist, spring, sway, width, mass, peak, swing] = tracks[track]
  const [shin, back, rear, split, pitch, load, recover] = leaps[leap]
  const spin = rolls[key]
  return {
    track,
    leap,
    pace: stride * 0.01,
    lean: tilt * rad,
    angle: side * rad,
    lift: height * 0.01,
    knee: knee * rad,
    yaw: yaw * rad,
    roll: roll * rad,
    twist,
    spring,
    sway,
    width,
    mass,
    peak,
    swing,
    shin: shin * rad,
    back: back * rad,
    rear: rear * rad,
    split: split * rad,
    pitch: pitch * rad,
    load,
    recover,
    sense: Math.sign(side) || 1,
    axis: spin && V(...spin.slice(0, 3)).normalize(),
    period: spin?.[3],
  }
}

// Flight accents in pelvis space. Only a jump with a second impulse can
// trigger a rotation. Neither orientation nor translation of the controller
// (used for terrain, aiming and hits) is ever changed.
export function aerialTurn(profile) {
  if (!profile?.axis) return null
  const { axis, period } = profile
  const q = new Quaternion()
  let age = period
  return {
    reset() {
      age = period
    },
    update(step, dt, state, attacking) {
      if (step.double && !attacking && !state.flight && !state.dash) age = 0
      if (age >= period) return
      if (state.grounded || state.climb) {
        age = period
        return
      }
      age += dt * (attacking ? 1.55 : 1)
    },
    apply(waist) {
      if (age >= period) return
      const u = age / period
      q.setFromAxisAngle(axis, TAU * ease(u))
      waist.quaternion.premultiply(q)
    },
  }
}

export function airborne(style, step, legLead, target) {
  const { rise, apex, fall, tuck, spring } = step
  const { leap } = style
  const opening = 1 - 0.77 * spring
  const attack = leap === 'kick' ? apex * apex : 0
  const spread = leap === 'sail' || leap === 'lotus' || leap === 'skim'
  const suspended = leap === 'suspend'
  const wrap = leap === 'curl' || leap === 'pounce' || leap === 'stamp'
  // Pivot late at the apex. A split jump pulls its front foot up before
  // swinging the opposite leg forward. A stamp holds both knees apart.
  const pivot = leap === 'pivot' ? apex * apex : 0
  const split = leap === 'split' ? apex * apex : 0
  const stamp = leap === 'stamp' ? fall * fall : 0
  const twist = leap === 'unwind' ? rise - fall + 0.21 * apex : 1
  const accent = 0.28 * rise + 0.73 * apex + 0.11 * fall
  target.knee =
    style.knee * (0.93 + 0.09 * rise - 0.13 * apex - 0.32 * fall) +
    0.44 * tuck +
    0.12 * attack +
    0.2 * pivot -
    0.43 * stamp
  target.shin =
    style.shin * (0.9 + 0.08 * rise - 0.21 * fall) - 0.91 * attack - 0.46 * split - 0.34 * stamp + 0.43 * tuck
  target.back = style.back + (0.12 + 0.18 * Number(wrap)) * accent + 0.13 * fall - 0.16 * spring + 0.16 * tuck
  // Keep a visible trailing thigh even in a tight tuck. This leaves
  // room for the second takeoff to exchange supporting and free legs.
  target.back = Math.min(target.back, target.knee - 0.68)
  target.rear =
    style.rear * (0.77 + 0.22 * rise + 0.33 * apex - 0.11 * fall) +
    0.27 * tuck +
    0.16 * rise +
    0.35 * pivot -
    0.62 * stamp
  target.spread = style.split * (0.56 + 0.21 * rise + 0.49 * apex + 0.13 * fall)
  target.pitch =
    style.pitch * (0.77 + 0.22 * rise + 0.19 * fall) + 0.074 * rise + 0.29 * tuck + 0.12 * step.brace
  target.bank = style.roll * opening * (0.33 + 0.36 * rise + 0.74 * apex + 0.21 * fall)
  target.turn =
    style.yaw * opening * (0.57 + 0.32 * rise + 0.55 * apex - 0.19 * fall) * twist +
    style.sense * pivot * 0.48
  target.twist = (spread ? 0.37 : suspended ? 0.12 : 0.29) * legLead + 0.33 * tuck * legLead
  target.toe = suspended || spread ? -0.67 : -0.44
}
