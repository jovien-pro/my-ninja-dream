import { schoolPose } from './fightGesture.js'
import { sin, cos } from './geo.js'

const feet = { forward: 0, width: 0 }
const fighters = Object.create(null)
export const styleOf = (key) => fighters[key === 'armor' ? 'naruto' : key]
// The locomotion solver adds these offsets to its regular guard, in
// metres, before projecting both soles onto the ground. Keep the feet
// planted and let the hips, not the feet, carry the rhythm.
export function guardBase(key, t, weight, waist) {
  const style = styleOf(key)
  if (!style || !weight) return feet
  const { lead, tempo, width, advance, sink } = style
  const cycle = tempo * t
  const sway = sin(cycle) + 0.32 * sin(0.47 * cycle)
  const beat = cos(2 * cycle) + 0.53 * sin(cycle)
  // Two uneven pulses on the balls of the feet, a single, slower transfer
  // for rooted styles. Keep the ankle targets independent of the rhythm.
  const spring = style.spring
  waist.rotation.z += weight * (0.052 + lead * (0.018 + 0.033 * spring * sway))
  waist.position.x += weight * (lead * ((0.009 + 0.016 * spring) * sway - 0.027) - 0.018)
  waist.position.y += weight * (-sink + (0.002 + 0.012 * spring) * beat)
  waist.position.z += weight * (0.006 + 0.018 * spring) * cos(cycle)
  waist.rotation.y += weight * (lead * (0.23 + 0.065 * sway) - 0.21)
  return { forward: (lead * advance - 0.221) * weight, width: (width - 0.209) * weight }
}

// Both hands are keyed in the ribcage frame in millimetres. Out, height,
// reach, palm opening, angle above the horizontal and forearm twist.
// The second hand is intentionally independent of the front hand.
const guards = {
  // Left forearm across the stomach and an insect-bearing hand up.
  swarm: [
    [259, 331, 337, 0.9, 0.44, -1.32],
    [63, 206, 236, 0.32, 0.21, 0.17],
  ],
  // A low casting hand with the other palm facing out by the ear.
  veil: [
    [246, 307, 421, 0.91, -0.15, 0.75],
    [189, 531, 171, 0.76, 0.92, -0.74],
  ],
  // Prepare the left hand just under the right before spreading the arms.
  wood: [
    [102, 435, 302, 0.66, 0.71, 0.59],
    [116, 214, 314, 0.84, 0.05, -1.01],
  ],
  // Fingers toward the ground, ready to draw roots up from beneath.
  root: [
    [289, 163, 329, 0.81, -0.74, 0.73],
    [141, 418, 245, 0.23, 0.4, -0.16],
  ],
  // The rear claw stretches behind the hip.
  ambush: [
    [151, 398, 326, 0.52, -0.27, 0.81],
    [318, 105, -112, 0.65, -0.24, -0.52],
  ],
  staff: [
    [228, 490, 382, 0.16, 0.94, 0.26],
    [262, 238, 154, 0.14, 0.06, 0.57],
  ],
  brawler: [
    [196, 376, 354, 0, 0.47, 0.09],
    [139, 456, 240, 0, 0.85, 0.11],
  ],
  boxer: [
    [173, 492, 340, 0, 0.75, 0.22],
    [114, 548, 209, 0, 1.08, 0.12],
  ],
  sprinter: [
    [218, 354, 399, 0.26, 0.17, 0.1],
    [279, 149, 186, 0, 0.14, 0.21],
  ],
  feather: [
    [164, 393, 485, 0.95, 0.79, 0.69],
    [143, 168, 210, 0.62, 0.22, 0.46],
  ],
  soft: [
    [141, 349, 390, 0.97, 1.04, 1.1],
    [121, 374, 220, 0.94, 0.88, 0.6],
  ],
  circle: [
    [163, 411, 474, 1, 1.12, 1.18],
    [308, 224, 77, 0.86, 0.54, 0.88],
  ],
  lotus: [
    [154, 402, 474, 1, 1, 0.43],
    [183, 181, 160, 0, 0.14, 0.25],
  ],
  crane: [
    [216, 507, 343, 0.81, 0.76, 0.53],
    [241, 372, 253, 0, 0.51, 0.21],
  ],
  coiled: [
    [292, 357, 351, 0.46, 0.54, -0.54],
    [169, 475, 211, 0, 0.69, 0.38],
  ],
  fang: [
    [319, 217, 380, 0.45, -0.44, -0.04],
    [282, 132, 180, 0.39, -0.45, 0.46],
  ],
  power: [
    [256, 424, 270, 0, 0.87, 0.13],
    [261, 249, 178, 0, 0.2, -0.08],
  ],
  overhead: [
    [176, 369, 367, 0.64, 0.89, 0.41],
    [284, 541, 94, 0, 0.47, 0.18],
  ],
  seal: [
    [55, 382, 251, 0.06, 1.32, 0.08],
    [245, 82, 147, 0.14, -0.38, 0.21],
  ],
  prayer: [
    [69, 366, 246, 0.82, 1.29, 0.21],
    [74, 314, 271, 0.75, 1.11, 0.16],
  ],
  waiting: [
    [272, 108, 198, 0.34, -0.53, 0.21],
    [244, 174, 223, 0.52, -0.13, -0.11],
  ],
  sand: [
    [172, 414, 377, 0.62, 0.8, 0.82],
    [59, 258, 245, 0.44, 0.03, 0.14],
  ],
  weave: [
    [238, 451, 407, 0.68, -0.46, 0.65],
    [303, 283, 342, 0.46, -0.57, 0.82],
  ],
  float: [
    [321, 317, 348, 0.72, 0.24, -1.03],
    [309, 245, 342, 0.87, 0.36, -1.26],
  ],
  watch: [
    [161, 286, 267, 0.19, 0.28, 0.16],
    [101, 523, 209, 0.37, 0.73, 0.02],
  ],
  reverse: [
    [197, 224, 322, 0.81, 0.18, 0.99],
    [261, 359, 97, 0.14, 0.12, 0.19],
  ],
  blade: [
    [147, 333, 425, 0.32, 0.4, 0.34],
    [223, 147, 132, 0, 0.26, 0.18],
  ],
  low: [
    [255, 219, 375, 0.29, -0.18, 0.18],
    [213, 178, 264, 0.05, 0.22, -0.1],
  ],
  split: [
    [316, 409, 434, 0.75, 0.44, 0.3],
    [345, 352, 78, 0.87, 0.09, 0.19],
  ],
  wall: [
    [133, 407, 233, 0, 1.13, 0.14],
    [133, 439, 224, 0, 1.18, 0.19],
  ],
  snake: [
    [252, 455, 349, 0.91, -0.33, 0.34],
    [148, 321, 277, 0.76, 0.45, -0.49],
  ],
  // Projections and gale techniques. Channel through one extended hand
  // or both palms. Forearm twist turns the palm toward the opponent.
  blast: [
    [182, 483, 506, 0.98, 1.12, 1.08],
    [217, 130, 166, 0.26, 0.23, 0.55],
  ],
  repel: [
    [164, 425, 443, 0.96, 1.11, 1.15],
    [180, 428, 401, 0.95, 1.13, 1.18],
  ],
  vacuum: [
    [281, 279, 411, 0.97, 0.76, 1.31],
    [265, 365, 376, 0.95, 0.93, 1.09],
  ],
  bend: [
    [173, 518, 284, 0.84, 0.12, -0.86],
    [154, 242, 331, 0.86, 0.54, -1.21],
  ],
  flare: [
    [274, 281, 376, 0.89, -0.39, -1.04],
    [315, 496, 294, 0.91, 0.94, -1.12],
  ],
  // Open the sword hand and let its off hand stay over the scabbard.
  sheath: [
    [108, 274, 318, 0.22, 0.33, -0.37],
    [244, 93, 201, 0.09, 0.19, 0.16],
  ],
  draw: [
    [119, 479, 437, 0.49, 0.19, 0.52],
    [272, 143, 84, 0.05, -0.41, 0.2],
  ],
  needle: [
    [129, 428, 518, 0.71, 0.04, 0.79],
    [193, 501, 184, 0.32, 0.78, 0.08],
  ],
  watchman: [
    [251, 215, 288, 0.16, -0.16, 0.66],
    [141, 374, 281, 0.21, 1.19, 0.74],
  ],
  backhand: [
    [311, 409, 272, 0.07, 0.07, -0.47],
    [108, 334, 272, 0.29, 0.41, -0.49],
  ],
  // Extended claw, shoulder-leading charge or tucked clinch.
  beast: [
    [350, 351, 387, 0.52, -0.65, 0.18],
    [312, 215, 41, 0.43, -0.54, -0.74],
  ],
  pincer: [
    [271, 385, 369, 0.48, -0.25, 1.12],
    [314, 403, 217, 0.44, -0.37, -0.92],
  ],
  shoulder: [
    [122, 316, 241, 0.13, 1.11, -0.74],
    [272, 521, 199, 0.05, 0.92, 0.35],
  ],
  ram: [
    [263, 479, 323, 0.11, 0.44, 0.52],
    [298, 89, 87, 0.03, -0.35, 0.04],
  ],
  clinch: [
    [162, 316, 464, 0.71, 0.49, 0.49],
    [276, 346, 363, 0.62, 0.75, 0.12],
  ],
  wrestler: [
    [281, 221, 342, 0.93, 0.34, -1.18],
    [269, 208, 327, 0.98, 0.17, -1.04],
  ],
  ready: [
    [205, 247, 261, 0.07, 0.54, 0.24],
    [199, 279, 258, 0, 0.71, 0.12],
  ],
  lowFist: [
    [329, 87, 176, 0.04, -0.2, 0.19],
    [266, 136, 99, 0.04, -0.27, 0.1],
  ],
  // Hands around an unseen object: palm-sized seal, flute or sphere.
  mind: [
    [89, 504, 274, 0.66, 1.35, 0.25],
    [112, 419, 341, 0.54, 1.19, 0.89],
  ],
  flute: [
    [73, 515, 176, 0.38, 0.78, 0.2],
    [326, 479, 236, 0.36, 0.19, -0.84],
  ],
  globe: [
    [81, 414, 353, 0.95, -0.22, 0.11],
    [123, 219, 342, 0.98, 0.17, -1.22],
  ],
  guardHigh: [
    [190, 542, 261, 0.12, 1.25, -0.28],
    [222, 491, 268, 0.19, 0.92, -0.52],
  ],
  folded: [
    [28, 347, 209, 0.07, 0.05, -0.28],
    [34, 261, 223, 0.12, 0.17, -1.07],
  ],
  covered: [
    [162, 396, 207, 0.07, 0.18, -0.34],
    [253, 72, 149, 0.14, -0.38, 0.21],
  ],
  cast: [
    [307, 261, 271, 0.82, -0.5, 0.87],
    [273, 427, 205, 0.57, 0.97, -0.45],
  ],
  deflect: [
    [159, 434, 336, 0.96, 0.91, -1.07],
    [274, 288, 204, 0.96, 0.36, -1.07],
  ],
}
// The last stroke of a string keeps the original turn and hit window.
// Codes describe the physical stroke. Pick the matching wrist for trails.
const moves = {
  right: ['punch', 'Direct du droit'],
  left: ['back', 'Direct du gauche'],
  hook: ['back', 'Crochet gauche'],
  swing: ['punch', 'Crochet droit'],
  upper: ['punch', 'Uppercut'],
  body: ['back', 'Crochet au corps'],
  claw: ['punch', 'Griffe oblique'],
  rake: ['back', 'Griffe en revers'],
  palm: ['punch', 'Paume droite'],
  parry: ['back', 'Paume gauche'],
  edge: ['punch', 'Tranchant de main'],
  flick: ['back', 'Revers de main'],
  elbow: ['punch', 'Coup de coude'],
  pierce: ['punch', 'Pique des doigts'],
  low: ['lowkick', 'Coup de pied bas'],
  kick: ['kick', 'Coup de pied haut'],
  heel: ['heel', 'Coup de talon'],
  knee: ['knee', 'Genou levé'],
  both: ['both', 'Double paume'],
  push: ['both', 'Double poussée'],
  axe: ['double', 'Marteau'],
  hammer: ['punch', 'Poing descendant'],
  wheel: ['circle', 'Paumes en rotation'],
  sweep: ['circle', 'Fauchage des bras'],
  storm: ['circle', 'Griffes en vrille'],
}
const stroke = (name) => ({ gesture: name, action: moves[name][0], name: moves[name][1] })
// Designers' cues for guard, lead foot, stagger / width / hip drop (mm),
// weight transfer frequency, committed torso turn, and the strike sequences.
// A lighter fighter can withdraw early while a heavier one follows through,
// without changing the amount of time, reach or damage of the attack.
// The lead hand finds the target, the second either chambers a blow,
// balances the extended arm or holds a seal.
const signature = {
  naruto: [[181,440,419,0.12,0.48,0.31],[234,294,143,0,0.29,0.15]],
  sasuke: [[171,383,375,0.64,0.37,0.56],[287,126,69,0.19,-0.36,-0.12]],
  sakura: [[176,431,392,0.08,0.54,0.24],[207,539,223,0,0.99,0.56]],
  lee: [[183,448,496,1,1.08,0.6],[225,195,77,0,0.18,0.1]],
  kakashi: [[156,403,377,0.67,0.52,0.9],[151,506,217,0.19,0.78,0.08]],
  hinata: [[137,422,427,1,1.18,1.06],[126,259,227,1,0.64,0.28]],
  gaara: [[194,433,360,0.92,0.28,1.18],[20,265,231,0.38,0.08,0.32]],
  itachi: [[53,465,239,0.07,1.37,0.06],[43,249,208,0.25,0.26,0.12]],
}
function style(key, guard, lead, advance, width, sink, tempo, turn, ground, air, run) {
  fighters[key] = {
    key,
    guard: signature[key] || guards[guard],
    spring: Math.min(1, Math.max(0, (tempo - 2) / 4)),
    lead,
    advance: advance * 0.001,
    width: width * 0.001,
    sink: sink * 0.001,
    tempo,
    turn,
    flow: guard,
    ground: ground.split(' ').map(stroke),
    air: air.split(' ').map(stroke),
    run: stroke(run),
  }
  fighters[key].pose = schoolPose(fighters[key])
}
style('naruto', 'brawler', 1, 235, 215, 23, 5.4, 0.74, 'right hook knee heel', 'kick heel axe', 'upper')
style('sakura', 'overhead', -1, 216, 218, 26, 3.8, 0.89, 'right body hammer', 'upper sweep hammer', 'swing')
style('sasuke', 'blade', -1, 229, 182, 14, 3.4, 0.62, 'left elbow low heel', 'knee heel edge', 'pierce')
style('anko', 'snake', 1, 219, 209, 28, 4.7, 0.67, 'claw rake knee heel', 'claw rake pierce', 'claw')
style('chiriku', 'prayer', 1, 154, 193, 9, 2.4, 0.4, 'parry edge palm wheel', 'palm wheel both', 'push')
style('choji', 'power', 1, 175, 264, 31, 3.2, 0.88, 'swing push axe', 'upper swing axe', 'push')
style('gaara', 'sand', -1, 120, 164, -22, 2.1, 0.24, 'palm parry push wheel', 'push sweep palm', 'palm')
style('hinata', 'soft', 1, 184, 158, 14, 3.6, 0.37, 'palm parry both wheel', 'parry wheel both', 'palm')
style('iruka', 'brawler', -1, 194, 211, 12, 4.1, 0.53, 'left right knee swing', 'left hook hammer', 'elbow')
style('kabuto', 'snake', -1, 207, 167, 18, 3.8, 0.42, 'edge pierce parry flick', 'edge rake pierce', 'edge')
style('kakashi', 'watch', -1, 222, 183, 12, 3.1, 0.55, 'left elbow kick swing', 'knee swing heel', 'pierce')
style('kiba', 'fang', 1, 234, 244, 56, 6.1, 0.86, 'claw rake storm', 'claw storm claw', 'claw')
style(
  'orochimaru',
  'snake',
  1,
  198,
  181,
  -3,
  2.6,
  0.49,
  'pierce parry claw rake',
  'pierce rake pierce',
  'pierce',
)
style('lee', 'lotus', -1, 242, 196, 28, 5.9, 0.8, 'low knee kick heel', 'knee kick heel', 'knee')
style('shikamaru', 'watch', 1, 170, 170, -7, 2.35, 0.41, 'body right low heel', 'body wheel heel', 'knee')
style('shino', 'swarm', -1, 145, 174, -9, 2.1, 0.31, 'flick palm parry sweep', 'flick sweep push', 'push')
style('shizune', 'soft', -1, 193, 161, 9, 4.3, 0.46, 'parry edge knee heel', 'pierce flick palm', 'pierce')
style('teuchi', 'wall', 1, 162, 210, 8, 2.8, 0.51, 'right left push sweep', 'right hook axe', 'right')
style('tsunade', 'power', -1, 216, 219, 20, 3.4, 1.04, 'upper hook axe', 'upper hook heel', 'hammer')
style('amado', 'watch', -1, 149, 166, 2, 2.41, 0.4, 'left low edge sweep', 'edge flick palm', 'palm')
style('boro', 'wall', 1, 162, 266, 25, 2.9, 0.94, 'swing body push', 'push swing hammer', 'swing')
style('code', 'fang', -1, 216, 224, 28, 4.5, 0.76, 'rake claw low storm', 'rake storm claw', 'rake')
style('danzo', 'reverse', 1, 169, 179, -6, 2.66, 0.47, 'palm body elbow flick', 'pierce wheel edge', 'pierce')
style('deidara', 'split', 1, 204, 217, 8, 4.7, 0.64, 'palm claw kick sweep', 'palm kick both', 'palm')
style('haku', 'prayer', -1, 182, 143, 12, 4.1, 0.28, 'pierce flick low edge', 'pierce flick edge', 'pierce')
style('hashirama', 'prayer', 1, 209, 224, 22, 3.5, 0.7, 'both edge knee wheel', 'both kick push', 'push')
style('hidan', 'coiled', -1, 226, 223, 31, 5.1, 0.97, 'hook swing knee sweep', 'hook elbow axe', 'elbow')
style('hidari', 'ambush', -1, 191, 187, 4, 3.0, 0.6, 'pierce left low claw', 'pierce heel claw', 'claw')
style('isshiki', 'waiting', 1, 137, 148, -14, 2.02, 0.37, 'right knee elbow heel', 'right kick heel', 'kick')
style('jiraiya', 'split', -1, 188, 253, 52, 3.9, 0.88, 'push swing kick sweep', 'kick sweep both', 'palm')
style('jugo', 'fang', 1, 199, 258, 51, 4.1, 1.09, 'claw upper hammer', 'claw swing hammer', 'claw')
style('kaguya', 'float', -1, 95, 141, -23, 1.85, 0.21, 'both palm parry wheel', 'both wheel palm', 'both')
style('kakuzu', 'wall', -1, 180, 238, 25, 3.27, 0.79, 'left right hook sweep', 'left swing axe', 'right')
style('kankuro', 'weave', 1, 205, 223, 24, 3.98, 0.55, 'claw parry push sweep', 'claw flick push', 'push')
style('karin', 'coiled', -1, 183, 173, 10, 5.25, 0.68, 'rake swing knee heel', 'right rake heel', 'rake')
style('bee', 'coiled', 1, 215, 244, 36, 6.38, 1.03, 'elbow hook knee swing', 'elbow swing axe', 'elbow')
style('kisame', 'low', -1, 217, 252, 31, 3.61, 0.91, 'swing hook push sweep', 'swing hook hammer', 'swing')
style('konan', 'float', 1, 144, 168, -9, 2.7, 0.34, 'edge flick pierce wheel', 'edge wheel both', 'edge')
style('kushina', 'overhead', 1, 213, 196, 27, 5.5, 0.85, 'swing left upper axe', 'right hook hammer', 'right')
style('matsuri', 'root', 1, 184, 166, 14, 4.24, 0.49, 'palm low elbow heel', 'palm kick push', 'palm')
style('minato', 'sprinter', 1, 247, 165, 25, 5.42, 0.51, 'right left elbow heel', 'knee hook heel', 'right')
style('nagato', 'waiting', -1, 126, 158, -13, 1.9, 0.31, 'push parry palm wheel', 'push wheel palm', 'push')
style('obito', 'reverse', 1, 217, 185, 18, 3.76, 0.66, 'right rake low swing', 'elbow heel edge', 'elbow')
style('rin', 'soft', -1, 171, 145, 4, 3.73, 0.34, 'parry palm low wheel', 'parry wheel palm', 'palm')
style('shisui', 'sprinter', -1, 232, 177, 22, 5.62, 0.73, 'left low kick heel', 'left heel kick', 'low')
style('suigetsu', 'low', 1, 208, 238, 30, 4.42, 0.78, 'body swing elbow sweep', 'swing elbow hammer', 'swing')
style('temari', 'split', -1, 191, 206, 21, 3.43, 0.68, 'parry low palm sweep', 'parry sweep push', 'push')
style('tobirama', 'blade', 1, 238, 218, 20, 4.05, 0.72, 'edge left knee heel', 'edge heel pierce', 'pierce')
style(
  'toneri',
  'float',
  -1,
  135,
  152,
  -16,
  2.53,
  0.3,
  'parry palm pierce wheel',
  'parry wheel pierce',
  'both',
)
style('yamato', 'wood', 1, 203, 210, 24, 3.1, 0.59, 'palm body push wheel', 'palm wheel push', 'push')
style('zetsu', 'waiting', 1, 136, 170, 6, 2.93, 0.48, 'claw rake elbow storm', 'claw storm push', 'claw')
style('asuma', 'boxer', -1, 211, 213, 22, 4.73, 0.81, 'left body upper swing', 'left elbow hammer', 'elbow')
style('ayame', 'feather', -1, 163, 167, 10, 4.27, 0.48, 'left palm knee sweep', 'left flick palm', 'palm')
style('boruto', 'brawler', 1, 219, 185, 23, 6.28, 0.79, 'right low upper heel', 'right kick hammer', 'kick')
style('chocho', 'power', -1, 182, 242, 27, 4.16, 0.83, 'push hook hammer', 'push hook axe', 'palm')
style('daemon', 'low', -1, 163, 169, 22, 6.44, 0.68, 'low elbow knee heel', 'elbow kick heel', 'kick')
style('deepa', 'wall', 1, 203, 253, 31, 3.16, 1.01, 'swing body upper axe', 'swing sweep axe', 'right')
style('delta', 'crane', 1, 192, 198, 6, 4.28, 0.8, 'kick elbow knee heel', 'kick knee heel', 'kick')
style('denki', 'wall', 1, 155, 167, 12, 5.53, 0.42, 'right push low swing', 'right heel hammer', 'right')
style('guy', 'crane', 1, 221, 222, 16, 5.19, 0.96, 'kick low knee heel', 'kick swing heel', 'kick')
style('himawari', 'soft', -1, 142, 149, 8, 5.34, 0.49, 'parry pierce palm wheel', 'parry kick palm', 'pierce')
style('hiruzen', 'staff', 1, 179, 187, 7, 3.22, 0.55, 'palm low edge sweep', 'palm heel edge', 'edge')
style('ino', 'seal', -1, 175, 155, 2, 3.74, 0.47, 'parry flick kick heel', 'parry flick heel', 'palm')
style('inojin', 'weave', 1, 172, 175, 8, 4.55, 0.47, 'edge flick low swing', 'edge flick push', 'edge')
style('itachi', 'seal', 1, 172, 158, -11, 2.29, 0.36, 'parry edge low flick', 'parry wheel edge', 'pierce')
style('iwabee', 'power', 1, 215, 223, 25, 4.84, 0.85, 'right swing elbow axe', 'upper sweep axe', 'elbow')
style('jigen', 'prayer', -1, 158, 163, -8, 2.77, 0.5, 'pierce knee kick heel', 'pierce hook heel', 'kick')
style('jura', 'root', 1, 159, 186, -15, 2.16, 0.5, 'pierce body both wheel', 'pierce sweep both', 'palm')
style('kawaki', 'boxer', 1, 226, 199, 29, 5.24, 0.94, 'elbow body upper heel', 'elbow hook hammer', 'elbow')
style('koji', 'seal', -1, 203, 206, 18, 3.94, 0.71, 'left palm elbow swing', 'left heel palm', 'right')
style(
  'konohamaru',
  'brawler',
  -1,
  221,
  213,
  24,
  5.36,
  0.71,
  'left knee right heel',
  'kick hook hammer',
  'upper',
)
style('kurenai', 'veil', -1, 191, 163, 9, 3.34, 0.48, 'parry pierce edge wheel', 'parry flick edge', 'edge')
style('madara', 'reverse', 1, 202, 223, 4, 2.99, 0.86, 'edge body kick sweep', 'kick sweep hammer', 'elbow')
style('metal', 'lotus', 1, 217, 169, 17, 6.73, 0.71, 'knee low heel kick', 'knee heel kick', 'knee')
style('mitsuki', 'snake', -1, 181, 161, 1, 3.64, 0.52, 'pierce flick knee rake', 'pierce rake heel', 'pierce')
style('neji', 'circle', 1, 235, 183, 31, 4.27, 0.62, 'palm pierce parry wheel', 'palm wheel pierce', 'both')
style('sai', 'weave', -1, 193, 169, 6, 3.81, 0.48, 'flick edge elbow sweep', 'flick wheel push', 'edge')
style('sarada', 'boxer', 1, 205, 176, 15, 4.94, 0.83, 'right body upper hammer', 'right body hammer', 'right')
style(
  'sasori',
  'weave',
  -1,
  146,
  153,
  -11,
  2.62,
  0.28,
  'pierce rake push wheel',
  'pierce flick push',
  'pierce',
)
style('shikadai', 'watch', -1, 187, 171, 6, 3.41, 0.44, 'left low knee heel', 'left hook heel', 'low')
style('sumire', 'feather', 1, 174, 149, 8, 4.22, 0.43, 'pierce parry knee flick', 'pierce wheel palm', 'palm')
style('tenten', 'split', 1, 217, 201, 23, 4.55, 0.73, 'edge knee low sweep', 'edge kick heel', 'kick')
style('victor', 'watch', -1, 167, 183, 8, 2.8, 0.51, 'body swing push wheel', 'body swing push', 'push')

// Hidden Cloud · close guards and shoulder-led bursts
style('atsui', 'ram', -1, 211, 217, 23, 5.85, 0.85, 'knee low swing heel', 'kick sweep heel', 'kick')
style(
  'raikage4',
  'shoulder',
  -1,
  252,
  238,
  38,
  6.26,
  1.18,
  'elbow upper hammer',
  'elbow swing hammer',
  'elbow',
)
style('raikage2', 'wrestler', 1, 173, 253, 41, 3.71, 0.94, 'body elbow axe', 'upper elbow hammer', 'swing')
style('bluebee', 'boxer', 1, 236, 190, 26, 5.52, 0.81, 'elbow swing knee heel', 'elbow knee axe', 'elbow')
style('cee', 'veil', -1, 212, 178, -6, 3.65, 0.43, 'pierce parry kick sweep', 'palm flick pierce', 'pierce')
style('darui', 'sheath', 1, 197, 207, 18, 2.71, 0.65, 'left upper low sweep', 'upper heel edge', 'elbow')
style('ginkaku', 'shoulder', 1, 196, 240, 19, 4.65, 0.86, 'left swing hammer', 'left elbow axe', 'left')
style('kinkaku', 'ram', 1, 221, 247, 44, 3.52, 1.13, 'swing elbow hammer', 'swing hook axe', 'hammer')
style('omoi', 'watchman', -1, 217, 201, 25, 4.25, 0.67, 'left edge elbow heel', 'left sweep edge', 'kick')
style('samui', 'draw', -1, 174, 163, -4, 3.06, 0.43, 'edge low pierce sweep', 'pierce kick edge', 'edge')
style('toroi', 'cast', 1, 219, 203, 32, 4.01, 0.61, 'flick body kick sweep', 'flick elbow push', 'elbow')
style('yugito', 'beast', -1, 225, 217, 31, 5.45, 0.89, 'claw kick storm', 'kick storm claw', 'rake')
style('yurui', 'coiled', -1, 204, 203, 27, 4.32, 0.51, 'right low elbow heel', 'right wheel heel', 'low')

// The Mist and its swordsmen · draw hand, shoulder, and long recoveries
style(
  'chojuro',
  'watchman',
  1,
  196,
  151,
  16,
  4.87,
  0.52,
  'parry right elbow heel',
  'parry knee edge',
  'right',
)
style('fuguki', 'lowFist', 1, 191, 251, 46, 3.21, 0.95, 'hook push hammer', 'push sweep axe', 'push')
style(
  'gengetsu',
  'needle',
  -1,
  166,
  171,
  -6,
  2.67,
  0.41,
  'pierce parry low flick',
  'pierce wheel flick',
  'pierce',
)
style('gozu', 'ambush', 1, 215, 198, 30, 4.67, 0.82, 'rake elbow storm', 'rake elbow claw', 'claw')
style('isaribi', 'pincer', -1, 153, 197, 26, 3.97, 0.61, 'claw hook kick storm', 'rake kick palm', 'claw')
style('jinin', 'overhead', -1, 211, 249, 38, 5.02, 1.03, 'hammer body axe', 'hammer swing axe', 'hammer')
style('jinpachi', 'backhand', 1, 193, 239, 34, 4.39, 0.87, 'hook upper axe', 'elbow hook axe', 'upper')
style('kagura', 'sheath', -1, 222, 173, 16, 4.53, 0.58, 'parry low edge heel', 'edge flick pierce', 'edge')
style(
  'kushimaru',
  'needle',
  1,
  239,
  175,
  11,
  5.47,
  0.7,
  'pierce flick knee sweep',
  'knee edge pierce',
  'pierce',
)
style('mangetsu', 'blade', 1, 195, 223, 34, 4.53, 0.83, 'edge parry kick heel', 'edge hook heel', 'edge')
style('mei', 'flare', 1, 151, 171, -8, 2.86, 0.46, 'palm edge parry wheel', 'parry edge push', 'palm')
style('meizu', 'beast', 1, 217, 206, 29, 4.92, 0.92, 'elbow claw storm', 'claw knee rake', 'claw')
style('shizuma', 'coiled', 1, 193, 211, 28, 4.97, 0.88, 'claw body upper sweep', 'claw hook hammer', 'upper')
style('utakata', 'flute', 1, 163, 156, -8, 2.45, 0.37, 'flick parry edge sweep', 'flick knee palm', 'flick')
style('yagura', 'staff', 1, 184, 167, 15, 5.48, 0.73, 'right low parry heel', 'kick edge push', 'elbow')
style(
  'zabuza',
  'backhand',
  -1,
  233,
  215,
  35,
  3.71,
  0.98,
  'body elbow knee sweep',
  'knee sweep hammer',
  'elbow',
)

// Leaf and ANBU · hands prepare a seal, strike or draw during the run
style('aoba', 'swarm', -1, 215, 169, 6, 4.13, 0.41, 'palm kick edge wheel', 'edge parry palm', 'pierce')
style('choza', 'wrestler', -1, 203, 267, 37, 3.21, 1.03, 'push upper axe', 'upper push hammer', 'push')
style('foo', 'mind', -1, 214, 168, 18, 4.47, 0.57, 'right flick low edge', 'flick heel edge', 'right')
style('genma', 'watch', -1, 171, 202, 33, 4.92, 0.81, 'low left kick heel', 'knee kick hammer', 'kick')
style('hana', 'fang', -1, 219, 187, 26, 5.83, 0.72, 'rake knee storm', 'claw kick rake', 'rake')
style('hayate', 'sheath', 1, 151, 164, -3, 4.96, 0.31, 'edge left low sweep', 'left wheel edge', 'low')
style(
  'hizashi',
  'circle',
  -1,
  227,
  193,
  24,
  4.48,
  0.62,
  'pierce parry palm wheel',
  'parry pierce both',
  'palm',
)
style('inoichi', 'mind', 1, 199, 180, 19, 3.31, 0.41, 'flick palm knee push', 'palm edge push', 'palm')
style('iwashi', 'sprinter', 1, 188, 208, 13, 3.62, 0.77, 'elbow knee right heel', 'elbow hook heel', 'right')
style('izuna', 'draw', 1, 229, 168, 31, 5.21, 0.73, 'right edge low heel', 'edge heel kick', 'elbow')
style('kagami', 'covered', 1, 222, 207, 18, 3.91, 0.72, 'left palm knee flick', 'edge kick palm', 'knee')
style('dai', 'lotus', 1, 234, 221, 24, 5.76, 0.96, 'knee kick low heel', 'kick heel hammer', 'kick')
style('mirai', 'boxer', -1, 238, 159, 14, 5.67, 0.6, 'low right knee kick', 'right heel kick', 'knee')
style('mito', 'folded', 1, 136, 151, -13, 2.45, 0.26, 'parry palm flick wheel', 'flick wheel both', 'both')
style('moegi', 'wood', -1, 158, 166, 14, 4.31, 0.49, 'right edge knee heel', 'elbow wheel palm', 'palm')
style('nono', 'prayer', -1, 136, 156, 14, 3.67, 0.33, 'palm edge knee push', 'palm flick push', 'palm')
style('raido', 'blade', -1, 184, 217, 33, 4.81, 0.72, 'elbow left low sweep', 'right sweep kick', 'left')
style('sakumo', 'needle', -1, 248, 185, 21, 5.17, 0.7, 'edge knee flick heel', 'elbow wheel edge', 'pierce')
style('shibi', 'swarm', 1, 148, 161, -8, 2.33, 0.31, 'flick pierce parry wheel', 'flick sweep both', 'pierce')
style('shikaku', 'watch', 1, 189, 205, 18, 3.2, 0.53, 'palm elbow low swing', 'body knee hammer', 'low')
style('shin', 'deflect', -1, 154, 157, 22, 4.33, 0.39, 'edge left kick sweep', 'flick heel push', 'edge')
style('shinku', 'veil', 1, 184, 185, 3, 3.44, 0.57, 'parry swing low wheel', 'palm hook edge', 'edge')
style('tatsuma', 'swarm', -1, 164, 203, 28, 2.99, 0.64, 'pierce kick parry push', 'pierce sweep palm', 'palm')
style(
  'torune',
  'pincer',
  1,
  211,
  207,
  28,
  4.04,
  0.64,
  'parry pierce both wheel',
  'pierce hook both',
  'pierce',
)
style('udon', 'guardHigh', -1, 147, 155, 17, 5.08, 0.56, 'right low left sweep', 'right flick push', 'right')
style('yugao', 'backhand', -1, 176, 169, 13, 4.36, 0.46, 'edge parry low kick', 'kick heel edge', 'left')
style('zo', 'sheath', -1, 184, 208, 31, 3.4, 0.79, 'left knee edge sweep', 'knee hook edge', 'elbow')

// Sand · command the wind, floating embers and metal dust
style('baki', 'deflect', -1, 194, 193, 16, 3.17, 0.69, 'edge body palm sweep', 'edge sweep hammer', 'edge')
style('ebizo', 'cast', -1, 169, 169, -3, 2.71, 0.37, 'flick palm low push', 'parry flick push', 'flick')
style('pakura', 'flare', -1, 197, 181, 18, 3.92, 0.62, 'palm flick knee wheel', 'parry kick both', 'both')
style('rasa', 'sand', 1, 152, 183, -11, 2.58, 0.33, 'both edge flick push', 'push wheel both', 'both')
style('reto', 'covered', -1, 144, 166, -7, 2.31, 0.33, 'parry low edge wheel', 'left sweep push', 'parry')
style('yashamaru', 'feather', -1, 212, 170, 17, 4.3, 0.61, 'left palm flick sweep', 'edge wheel kick', 'left')

// Stone · low, braced attacks contrasted with dust-style flight
style('han', 'crane', -1, 232, 227, 24, 4.76, 0.97, 'elbow knee low heel', 'knee swing kick', 'kick')
style('kakko', 'low', -1, 227, 207, 32, 4.39, 0.71, 'pierce knee swing sweep', 'elbow edge heel', 'knee')
style('kurotsuchi', 'crane', 1, 233, 166, 24, 5.37, 0.64, 'kick knee upper heel', 'kick knee hammer', 'kick')
style('mu', 'globe', -1, 121, 152, -17, 2.33, 0.32, 'parry edge pierce wheel', 'edge wheel palm', 'push')
style('onoki', 'globe', 1, 193, 197, -5, 3.81, 0.49, 'palm low push sweep', 'palm sweep axe', 'push')
style('sumashi', 'lowFist', -1, 168, 202, 33, 3.02, 0.49, 'left hook knee swing', 'left hook axe', 'elbow')

// Rain · each Path has a different arm carriage and opening strike
style('gakido', 'vacuum', -1, 166, 262, 35, 2.83, 0.46, 'both parry palm push', 'both hook push', 'both')
style('jigokudo', 'folded', -1, 143, 164, 5, 2.29, 0.38, 'left pierce elbow wheel', 'left wheel push', 'left')
style('shurado', 'blast', -1, 183, 231, 27, 4.2, 0.88, 'elbow push hammer', 'upper wheel axe', 'elbow')
style('pain', 'blast', 1, 149, 179, -11, 2.21, 0.32, 'palm push pierce wheel', 'palm sweep both', 'palm')
style('hanzo', 'staff', -1, 207, 213, 27, 3.59, 0.73, 'right low elbow sweep', 'swing wheel edge', 'elbow')
style('midare', 'backhand', 1, 165, 159, 14, 3.96, 0.66, 'parry edge low heel', 'left flick kick', 'parry')
style('mubi', 'mind', -1, 144, 219, 27, 2.88, 0.31, 'left edge kick sweep', 'parry edge heel', 'kick')
style('oboro', 'beast', -1, 168, 263, 45, 4.33, 1.01, 'claw rake low storm', 'kick rake claw', 'rake')
style(
  'shigure',
  'cast',
  -1,
  242,
  197,
  32,
  4.71,
  0.76,
  'pierce left kick sweep',
  'pierce wheel heel',
  'pierce',
)
style(
  'yahiko',
  'sprinter',
  -1,
  225,
  190,
  22,
  4.93,
  0.81,
  'left upper knee heel',
  'right wheel hammer',
  'upper',
)

// Sound · bones, claws and winding limbs
style('jirobo', 'power', 1, 221, 247, 47, 4.18, 1.07, 'body push axe', 'body hook axe', 'push')
style(
  'kidomaru',
  'pincer',
  -1,
  221,
  236,
  55,
  5.41,
  0.81,
  'claw parry kick storm',
  'claw wheel pierce',
  'claw',
)
style('kimimaro', 'needle', 1, 189, 166, 3, 3.82, 0.57, 'pierce kick edge heel', 'pierce heel kick', 'pierce')
style('kin', 'flute', -1, 187, 162, 12, 5.48, 0.59, 'flick knee pierce heel', 'flick kick pierce', 'flick')
style('misumi', 'clinch', -1, 217, 169, 22, 3.41, 0.88, 'palm hook elbow storm', 'hook sweep push', 'elbow')
style('sakon', 'low', 1, 219, 172, 34, 6.1, 0.91, 'right kick knee heel', 'elbow kick hammer', 'knee')
style('tayuya', 'flute', 1, 223, 177, 23, 5.04, 0.64, 'flick elbow low heel', 'knee edge palm', 'kick')
style('yoroi', 'clinch', 1, 227, 212, 26, 4.43, 0.9, 'palm body knee push', 'palm elbow hammer', 'palm')
style('zaku', 'vacuum', 1, 193, 223, 25, 4.98, 0.79, 'push elbow palm sweep', 'elbow sweep push', 'both')

// Otsutsuki and Kara · density, hypnotic gestures, open-palmed flight
style('ada', 'veil', 1, 135, 137, -14, 2.43, 0.28, 'parry low kick flick', 'parry heel palm', 'flick')
style('hagoromo', 'globe', 1, 117, 151, -21, 1.94, 0.24, 'both pierce parry wheel', 'both wheel push', 'push')
style('hamura', 'repel', -1, 189, 176, 8, 3.42, 0.46, 'pierce both palm wheel', 'pierce wheel both', 'pierce')
style('momoshiki', 'repel', 1, 142, 154, -12, 2.42, 0.39, 'parry both kick push', 'push kick both', 'palm')
style('mamushi', 'ambush', -1, 217, 202, 43, 4.67, 0.92, 'rake body claw storm', 'rake swing claw', 'rake')
style('garo', 'ram', -1, 193, 251, 41, 3.48, 1.06, 'right elbow axe', 'right elbow hammer', 'elbow')
style('ryu', 'sand', -1, 207, 193, 22, 4.29, 0.53, 'edge flick push wheel', 'flick parry push', 'palm')
style(
  'shinuchiha',
  'root',
  -1,
  223,
  214,
  27,
  4.41,
  0.77,
  'pierce rake edge sweep',
  'rake kick pierce',
  'claw',
)

// Villagers, travellers and border outposts
style('dokku', 'ready', -1, 163, 227, 35, 3.28, 0.81, 'upper left push swing', 'right hook push', 'push')
style('fuu', 'split', 1, 151, 159, 6, 5.61, 0.38, 'palm knee kick wheel', 'knee wheel push', 'kick')
style('hanare', 'deflect', 1, 163, 161, 3, 3.07, 0.37, 'parry knee palm wheel', 'knee flick palm', 'palm')
style('inari', 'ready', 1, 165, 151, 24, 5.78, 0.77, 'left right low push', 'left right push', 'left')
style('mifune', 'sheath', 1, 232, 228, 33, 3.27, 0.92, 'edge elbow low flick', 'edge sweep pierce', 'edge')
style('miina', 'soft', 1, 141, 139, 2, 5.44, 0.31, 'parry low palm push', 'palm parry push', 'push')
style('natsuhi', 'float', -1, 201, 189, 11, 4.19, 0.68, 'palm claw low wheel', 'palm wheel claw', 'palm')
style('shiseru', 'guardHigh', 1, 215, 174, 23, 4.72, 0.72, 'left elbow knee heel', 'left elbow heel', 'right')
style('sora', 'ambush', 1, 159, 221, 17, 5.58, 0.69, 'claw low knee storm', 'kick hook claw', 'claw')
style('yukimaru', 'globe', -1, 164, 129, 13, 4.26, 0.33, 'palm flick low push', 'palm flick both', 'push')
style('zori', 'guardHigh', -1, 226, 208, 33, 4.2, 0.85, 'right knee elbow swing', 'right swing axe', 'right')
style('guren', 'wood', 1, 167, 144, 11, 5.15, 0.47, 'pierce parry edge heel', 'flick edge palm', 'pierce')

// Additional V4 studies from the action and group references.
style('motoi', 'watchman', 1, 217, 201, 29, 4.65, 0.71, 'left body kick edge', 'left upper edge', 'kick')
style('kurozuka', 'ambush', -1, 227, 221, 24, 4.22, 0.88, 'claw body hook hammer', 'claw body hammer', 'claw')
style('princesschiyo', 'staff', -1, 181, 163, 6, 3.27, 0.49, 'parry low palm heel', 'parry palm heel', 'edge')
style('ugai', 'soft', 1, 155, 182, 22, 3.14, 0.32, 'palm body both edge', 'palm both edge', 'both')
style('ameyuri', 'pincer', 1, 217, 208, 29, 5.94, 0.97, 'edge parry knee storm', 'edge knee storm', 'knee')
style(
  'chukichi',
  'root',
  -1,
  168,
  232,
  17,
  2.71,
  0.65,
  'parry elbow upper wheel',
  'parry elbow wheel',
  'elbow',
)
style('doki', 'overhead', -1, 229, 283, 50, 3.89, 1.16, 'swing body axe', 'swing push axe', 'swing')
style('ichirouta', 'draw', 1, 234, 155, 14, 4.78, 0.73, 'flick elbow hook edge', 'flick hook edge', 'flick')
style('ishikawa', 'globe', -1, 144, 232, 28, 2.51, 0.63, 'palm push both hammer', 'palm upper hammer', 'palm')
style('kinshiki', 'wall', -1, 231, 268, 13, 3.16, 1.17, 'hammer upper axe', 'hammer hook axe', 'hammer')
style('koharu', 'folded', 1, 132, 131, 15, 2.18, 0.25, 'parry push edge palm', 'parry both palm', 'parry')
style('komugi', 'ready', -1, 215, 214, 27, 4.55, 0.63, 'right low hook axe', 'right low axe', 'right')
style('mizuki', 'cast', -1, 231, 233, 28, 5.1, 0.91, 'flick swing elbow heel', 'flick swing heel', 'swing')
style('sabu', 'ram', -1, 217, 244, 32, 4.92, 0.71, 'elbow hook axe', 'elbow upper axe', 'elbow')
style('tomaru', 'lowFist', 1, 161, 138, 23, 5.73, 0.56, 'left low right push', 'left low push', 'left')
style('tonbo', 'mind', 1, 179, 158, 18, 3.6, 0.57, 'pierce elbow low palm', 'pierce elbow palm', 'pierce')
style('torifu', 'wrestler', -1, 243, 271, 53, 4.23, 1.36, 'body swing hammer', 'body swing hammer', 'elbow')
style('tsunami', 'feather', -1, 181, 151, 8, 3.34, 0.41, 'palm low hook wheel', 'palm hook wheel', 'push')
// Iwa's advancing fists and the monk's compact seal, opening into a two-hand push.
style('roshi', 'shoulder', -1, 239, 251, 42, 4.87, 1.11, 'body upper hammer', 'upper body hammer', 'elbow')
style('bunpuku', 'prayer', 1, 132, 147, 12, 1.85, 0.21, 'parry palm both push', 'parry palm push', 'both')
