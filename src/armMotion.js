import { clamp, mix, sin, PI } from './geo.js'

// Chest-space keys in degrees. Positive pitch advances the elbow, positive
// spread lifts it to the side, and positive twist points the crook inward.
// The hand channels are flexion, pronation and tension (-1 open, +1 fist).
// A pose is mirrored at sampling time, not by negating all three angles.
const poses = {
  sweep: [-53, 26, 9, -9, -8, -8, -0.83],
  trail: [-35, 18, 19, 3, -13, -11, -0.55],
  dart: [-66, 21, 14, 8, 6, 8, -0.86],
  spread: [-41, 52, 16, -24, -16, -26, -0.78],
  low: [-12, 17, 15, 5, -8, 12, -0.22],
  loose: [-5, 25, 30, 2, -15, 9, -0.31],
  drift: [1, 45, 28, -10, -20, 39, -0.54],
  fan: [-13, 69, 26, -17, -9, 47, -0.85],
  wing: [3, 92, 14, -4, -13, 61, -0.9],
  glide: [-14, 102, 20, -14, -24, 53, -0.75],
  feather: [12, 117, 18, -9, -12, 48, -0.6],
  sky: [36, 132, 21, 10, 7, -21, -0.87],
  salute: [28, 118, 39, 3, -10, -36, 0.86],
  up: [52, 125, 29, 19, 4, -28, 0.96],
  reach: [68, 34, 30, 15, -12, -43, -0.92],
  point: [49, 23, 34, 16, -9, -8, -0.76],
  palm: [42, 22, 76, 5, 33, -58, -0.94],
  block: [30, 15, 88, 13, 23, -38, -0.84],
  ward: [28, 19, 108, 22, 16, -18, -0.56],
  cradle: [10, 15, 102, 17, -6, -29, -0.71],
  seal: [28, 12, 114, 32, 15, -18, 0.05],
  collar: [48, 10, 120, 25, -5, 7, -0.13],
  shade: [47, 21, 116, 34, -9, 16, -0.26],
  bar: [41, 20, 99, 20, -12, -2, -0.37],
  cross: [46, 2, 106, 75, -6, 11, -0.3],
  under: [30, 5, 96, 84, -2, -5, -0.2],
  plate: [55, 5, 97, 71, -10, -5, -0.42],
  lower: [31, 8, 92, 75, 4, 7, -0.21],
  waist: [7, 21, 99, 34, -6, -8, -0.09],
  pocket: [-23, 28, 94, 30, -16, 20, -0.04],
  slack: [-21, 20, 58, 12, -16, 11, -0.26],
  crook: [-36, 25, 105, 19, -9, -17, 0.24],
  stride: [-57, 22, 72, 10, -2, -3, 0.13],
  chop: [31, 15, 98, 16, 2, 0, -0.77],
  slice: [-61, 19, 41, 1, -3, 3, -0.75],
  scoop: [10, 22, 74, 4, 7, -30, -0.57],
  sprint: [40, 13, 101, 12, 3, 1, 0.9],
  drive: [-62, 24, 63, 5, -4, -4, 0.9],
  jaw: [40, 25, 117, 12, -1, 7, 0.9],
  guard: [21, 22, 118, 18, 3, -3, 0.95],
  ribs: [-7, 19, 116, 22, 6, 4, 0.84],
  drawn: [-42, 31, 111, 21, 2, 1, 0.94],
  cocked: [-50, 59, 104, 7, 4, 7, 0.95],
  sling: [-44, 37, 27, 7, -6, 13, 0.86],
  fist: [-1, 28, 38, 6, -6, 7, 0.98],
  knuckle: [24, 28, 55, 17, -4, 15, 0.95],
  lunge: [49, 31, 59, 9, 0, -6, 0.95],
  brace: [30, 26, 28, 7, 24, 13, -0.81],
  claw: [59, 26, 49, 15, -23, 30, 0.04],
  rake: [4, 29, 43, -13, -29, 14, 0.26],
  coil: [19, 36, 98, -14, -32, 31, -0.09],
  thread: [24, 25, 78, 16, -34, 52, -0.24],
  curl: [40, 27, 81, -3, -29, 44, -0.14],
  cast: [48, 34, 45, 16, -27, 55, -0.44],
  sand: [52, 31, 71, 8, -24, -45, -0.57],
  order: [53, 26, 47, 21, 21, -54, -0.93],
  bowl: [13, 26, 78, 16, 10, -65, -0.59],
  raise: [34, 47, 100, -9, 8, -61, -0.68],
  // Separate keys for sealing, fingering a flute, carrying a sword at
  // the shoulder and opening the hand to discharge a palm technique.
  temple: [52, 29, 128, 24, 21, 22, -0.53],
  saluteLow: [27, 38, 115, 32, 15, -16, -0.18],
  flute: [48, 16, 107, 52, 31, -42, -0.14],
  music: [35, 18, 86, -4, 8, 41, -0.32],
  crane: [66, 94, 105, 5, 12, 21, 0.95],
  hilt: [24, 13, 69, 37, 10, -11, 0.91],
  drawSword: [34, 10, 98, 59, -14, 19, 0.84],
  blast: [77, 12, 16, -4, 45, 59, -0.95],
  clawLow: [-15, 44, 49, 5, -32, 47, 0.36],
  claws: [28, 69, 37, -2, -26, 31, 0.27],
  wrist: [68, 13, 72, 10, -20, 41, -0.24],
  elbow: [-21, 79, 87, 5, 14, -19, 0.84],
  harness: [23, 18, 117, 18, -6, -19, 0.71],
  guardLow: [-12, 12, 68, 32, 10, 32, 0.49],
}

// Each run swings between back and front keys. Alter the beat of the
// upper arm, the follow-through of the forearm and the instant of release
// separately. A loose hand drags behind its elbow; a guard closes early.
const run = {
  stream: ['dart', 'sweep', 0.18, 0.26],
  knife: ['dart', 'trail', 0.12, 0.17],
  wake: ['spread', 'sweep', 0.26, 0.39],
  rear: ['sweep', 'slack', 0.09, 0.27],
  flick: ['sweep', 'crook', 0.06, 0.21],
  stalk: ['trail', 'low', 0.27, 0.42],
  ready: ['stride', 'guard', 0.13, 0.14],
  sprint: ['drive', 'sprint', 0.15, 0.22],
  chop: ['slice', 'chop', 0.07, 0.15],
  dash: ['slice', 'block', 0.09, 0.13],
  swing: ['stride', 'scoop', 0.14, 0.24],
  march: ['slack', 'cradle', 0.18, 0.21],
  light: ['trail', 'scoop', 0.22, 0.28],
  heavy: ['sling', 'knuckle', 0.31, 0.45],
  hammer: ['cocked', 'lunge', 0.19, 0.25],
  shoulder: ['drawn', 'guard', 0.12, 0.21],
  hook: ['cocked', 'ribs', 0.27, 0.2],
  shield: ['ribs', 'jaw', 0.09, 0.13],
  fist: ['sling', 'fist', 0.35, 0.49],
  counter: ['drawn', 'knuckle', 0.14, 0.27],
  paw: ['sling', 'claw', 0.24, 0.39],
  scratch: ['rake', 'cast', 0.08, 0.23],
  snake: ['low', 'coil', 0.36, 0.56],
  open: ['slack', 'palm', 0.1, 0.18],
  gentle: ['cradle', 'block', 0.18, 0.22],
  lead: ['block', 'palm', 0.08, 0.14],
  watch: ['cradle', 'ward', 0.19, 0.15],
  channel: ['waist', 'seal', 0.15, 0.11],
  sign: ['seal', 'seal', 0.16, 0.11],
  fold: ['cross', 'cross', 0.14, 0.12],
  tuck: ['under', 'under', 0.14, 0.12],
  plate: ['plate', 'plate', 0.15, 0.14],
  lower: ['lower', 'lower', 0.15, 0.14],
  hide: ['pocket', 'pocket', 0.24, 0.23],
  cloak: ['bar', 'collar', 0.23, 0.16],
  throat: ['collar', 'collar', 0.11, 0.16],
  belt: ['pocket', 'waist', 0.2, 0.15],
  aim: ['ward', 'shade', 0.13, 0.18],
  weave: ['scoop', 'thread', 0.32, 0.42],
  draw: ['thread', 'curl', 0.23, 0.37],
  pull: ['thread', 'cast', 0.35, 0.44],
  offer: ['scoop', 'bowl', 0.27, 0.31],
  bloom: ['bowl', 'raise', 0.19, 0.32],
  wing: ['spread', 'fan', 0.37, 0.35],
  float: ['loose', 'drift', 0.46, 0.3],
  arc: ['drift', 'fan', 0.32, 0.41],
  mind: ['saluteLow', 'temple', 0.1, 0.16],
  sight: ['seal', 'temple', 0.15, 0.095],
  flute: ['flute', 'flute', 0.12, 0.13],
  music: ['music', 'music', 0.16, 0.11],
  loft: ['elbow', 'crane', 0.21, 0.29],
  sling: ['jaw', 'harness', 0.11, 0.16],
  beltGrip: ['guardLow', 'hilt', 0.12, 0.13],
  iaido: ['hilt', 'drawSword', 0.15, 0.17],
  thunder: ['drawn', 'lunge', 0.08, 0.12],
  pulse: ['cradle', 'brace', 0.15, 0.18],
  prowl: ['clawLow', 'claws', 0.31, 0.45],
  widen: ['clawLow', 'rake', 0.12, 0.28],
  ram: ['sling', 'elbow', 0.24, 0.31],
  stiff: ['low', 'loose', 0.31, 0.39],
  fan: ['fan', 'wing', 0.32, 0.37],
  kendo: ['guardLow', 'bar', 0.17, 0.23],
  loose: ['stride', 'loose', 0.14, 0.36],
  dart: ['sweep', 'point', 0.17, 0.22],
}

// Drive, suspension and descent. The second jump compresses towards
// the fourth key before unfolding. The fifth key catches the landing.
const leap = {
  vault: ['sprint', 'salute', 'drive', 'guard', 'drawn'],
  windmill: ['chop', 'feather', 'spread', 'bar', 'brace'],
  tuck: ['drive', 'drawn', 'lunge', 'ribs', 'knuckle'],
  strike: ['guard', 'up', 'lunge', 'jaw', 'fist'],
  reverse: ['slice', 'sweep', 'wing', 'crook', 'sling'],
  reach: ['block', 'sky', 'point', 'ward', 'brace'],
  leap: ['point', 'reach', 'brace', 'block', 'scoop'],
  spring: ['scoop', 'palm', 'drift', 'cradle', 'loose'],
  trail: ['sweep', 'trail', 'spread', 'slack', 'sweep'],
  fly: ['dart', 'spread', 'fan', 'sweep', 'trail'],
  wheel: ['cocked', 'wing', 'knuckle', 'ribs', 'slack'],
  dive: ['claw', 'cast', 'brace', 'coil', 'rake'],
  rake: ['rake', 'claw', 'point', 'thread', 'brace'],
  heavy: ['knuckle', 'guard', 'fist', 'ribs', 'knuckle'],
  chamber: ['drawn', 'cocked', 'sling', 'drawn', 'fist'],
  raised: ['sprint', 'jaw', 'guard', 'bar', 'ribs'],
  defense: ['ward', 'bar', 'block', 'collar', 'cradle'],
  push: ['palm', 'reach', 'palm', 'seal', 'brace'],
  cup: ['waist', 'bowl', 'scoop', 'cradle', 'waist'],
  roll: ['crook', 'chop', 'scoop', 'waist', 'low'],
  weave: ['thread', 'curl', 'cast', 'coil', 'thread'],
  snake: ['coil', 'cast', 'drift', 'thread', 'rake'],
  fan: ['drift', 'wing', 'fan', 'bowl', 'loose'],
  wing: ['fan', 'feather', 'glide', 'raise', 'drift'],
  light: ['bowl', 'raise', 'fan', 'seal', 'bowl'],
  draw: ['waist', 'seal', 'shade', 'collar', 'waist'],
  cover: ['bar', 'shade', 'bar', 'ward', 'seal'],
  prayer: ['seal', 'ward', 'seal', 'seal', 'seal'],
  quiet: ['low', 'loose', 'trail', 'slack', 'low'],
  plate: ['plate', 'plate', 'plate', 'plate', 'plate'],
  lower: ['lower', 'lower', 'lower', 'lower', 'lower'],
  under: ['under', 'under', 'under', 'under', 'under'],
  sand: ['cross', 'sand', 'order', 'sand', 'cross'],
  high: ['collar', 'seal', 'collar', 'collar', 'collar'],
  pocket: ['pocket', 'pocket', 'waist', 'pocket', 'pocket'],
  touch: ['saluteLow', 'temple', 'wrist', 'shade', 'cradle'],
  breath: ['flute', 'flute', 'flute', 'shade', 'flute'],
  play: ['music', 'music', 'music', 'thread', 'music'],
  blade: ['harness', 'crane', 'hilt', 'jaw', 'hilt'],
  drawSword: ['hilt', 'drawSword', 'sling', 'hilt', 'guardLow'],
  force: ['cradle', 'blast', 'palm', 'seal', 'brace'],
  clutch: ['clawLow', 'claws', 'claw', 'coil', 'rake'],
  thunder: ['elbow', 'lunge', 'drawn', 'guard', 'knuckle'],
  shield: ['sprint', 'harness', 'jaw', 'guard', 'guardLow'],
  stamp: ['elbow', 'cocked', 'fist', 'ribs', 'hilt'],
  wingTip: ['feather', 'glide', 'spread', 'raise', 'trail'],
  toss: ['waist', 'saluteLow', 'cast', 'bar', 'loose'],
  shade: ['waist', 'wrist', 'rake', 'shade', 'cradle'],
}

function sequence(negative, positive, rise, follow, exchange = 0, accent = 1) {
  return {
    run: [negative, positive].map((k) => {
      const [back, front, lag, drag] = run[k]
      return { back: poses[back], front: poses[front], lag, drag }
    }),
    jump: [rise, follow].map((k) => leap[k].map((p) => poses[p])),
    exchange,
    accent,
  }
}

// First two columns choreograph the two sides, in the same order as
// rig.limbs. The next two assign lift and counterbalance arcs. Exchange
// specifies how far these arcs follow a change of leading knee. A sign,
// a dominant fist or the hand controlling sand must stay on its own side.
const cast = {
  naruto: sequence('stream', 'stream', 'reach', 'reverse', 1, 1.08),
  sasuke: sequence('knife', 'flick', 'fly', 'defense', 0.17, 0.77),
  sakura: sequence('ready', 'hook', 'raised', 'strike', 0.08, 1.13),

  anko: sequence('rear', 'belt', 'dive', 'reverse', 0.19, 0.95),
  chiriku: sequence('belt', 'sign', 'cup', 'prayer', 0, 0.4),
  choji: sequence('heavy', 'heavy', 'heavy', 'tuck', 0.85, 1.19),
  gaara: sequence('tuck', 'fold', 'under', 'sand', 0, 0.09),
  hinata: sequence('watch', 'gentle', 'defense', 'spring', 0.11, 0.76),
  iruka: sequence('march', 'swing', 'roll', 'vault', 0.91, 0.89),
  kabuto: sequence('snake', 'aim', 'snake', 'cover', 0, 0.73),
  kakashi: sequence('knife', 'channel', 'reverse', 'draw', 0.08, 0.72),
  kiba: sequence('scratch', 'paw', 'dive', 'rake', 0.9, 1.18),
  orochimaru: sequence('snake', 'stalk', 'snake', 'fan', 0.18, 1.17),
  lee: sequence('chop', 'chop', 'windmill', 'vault', 1, 1.13),
  shikamaru: sequence('hide', 'march', 'pocket', 'draw', 0.1, 0.62),
  shino: sequence('hide', 'hide', 'pocket', 'quiet', 0, 0.31),
  shizune: sequence('float', 'march', 'spring', 'roll', 0.83, 0.98),
  teuchi: sequence('offer', 'swing', 'cup', 'roll', 0.88, 1.04),
  tsunade: sequence('hammer', 'hook', 'wheel', 'strike', 0.06, 1.24),
  amado: sequence('hide', 'belt', 'quiet', 'cover', 0.23, 0.54),
  boro: sequence('fist', 'heavy', 'heavy', 'chamber', 0.61, 1.15),
  code: sequence('paw', 'draw', 'rake', 'snake', 0.37, 1.02),
  danzo: sequence('cloak', 'stalk', 'cover', 'quiet', 0, 0.39),
  deidara: sequence('bloom', 'wing', 'light', 'wing', 0.14, 1.22),
  haku: sequence('sign', 'stream', 'prayer', 'fly', 0, 0.55),
  hashirama: sequence('offer', 'channel', 'light', 'draw', 0.22, 0.84),
  hidan: sequence('hammer', 'fist', 'strike', 'wheel', 0.52, 1.19),
  hidari: sequence('stalk', 'draw', 'quiet', 'snake', 0.06, 0.87),
  isshiki: sequence('float', 'stalk', 'fan', 'quiet', 0, 0.35),
  jiraiya: sequence('heavy', 'shoulder', 'wheel', 'raised', 0.67, 1.08),
  jugo: sequence('stalk', 'heavy', 'trail', 'heavy', 0.03, 1.23),
  kaguya: sequence('arc', 'arc', 'wing', 'wing', 0, 0.55),
  kakuzu: sequence('fist', 'counter', 'chamber', 'heavy', 0.26, 0.9),
  kankuro: sequence('weave', 'pull', 'weave', 'snake', 0.21, 1.09),
  karin: sequence('aim', 'light', 'draw', 'trail', 0.11, 0.88),
  bee: sequence('hammer', 'sprint', 'strike', 'windmill', 0.93, 1.27),
  kisame: sequence('counter', 'heavy', 'tuck', 'chamber', 0.23, 1.04),
  konan: sequence('wing', 'wing', 'wing', 'fan', 0.22, 0.93),
  kushina: sequence('sprint', 'shoulder', 'vault', 'raised', 0.91, 1.18),
  matsuri: sequence('light', 'open', 'reverse', 'spring', 0.77, 0.8),
  minato: sequence('channel', 'knife', 'draw', 'trail', 0.07, 0.59),
  nagato: sequence('stalk', 'float', 'quiet', 'cup', 0.11, 0.69),
  obito: sequence('ready', 'flick', 'dive', 'tuck', 0.37, 0.99),
  rin: sequence('march', 'watch', 'spring', 'defense', 0.16, 0.82),
  shisui: sequence('stream', 'knife', 'trail', 'wheel', 0.39, 0.92),
  suigetsu: sequence('light', 'fist', 'roll', 'chamber', 0.39, 1.05),
  temari: sequence('wing', 'open', 'windmill', 'push', 0.18, 1.03),
  tobirama: sequence('wake', 'knife', 'fly', 'leap', 0.16, 0.83),
  toneri: sequence('float', 'bloom', 'fan', 'light', 0.14, 0.86),
  yamato: sequence('swing', 'sign', 'roll', 'prayer', 0, 0.68),
  zetsu: sequence('snake', 'float', 'weave', 'quiet', 0.43, 1.25),

  asuma: sequence('shoulder', 'shoulder', 'raised', 'tuck', 0.7, 1.0),
  ayame: sequence('march', 'offer', 'roll', 'cup', 0.44, 0.78),
  boruto: sequence('flick', 'stream', 'vault', 'fly', 0.4, 1.14),
  chocho: sequence('shoulder', 'heavy', 'vault', 'heavy', 0.64, 1.28),
  daemon: sequence('hide', 'hook', 'pocket', 'vault', 0.06, 1.17),
  deepa: sequence('counter', 'fist', 'heavy', 'wheel', 0.42, 0.84),
  delta: sequence('wing', 'float', 'wing', 'quiet', 0.11, 0.68),
  denki: sequence('swing', 'aim', 'leap', 'cover', 0.11, 0.84),
  guy: sequence('sprint', 'hammer', 'strike', 'chamber', 0.87, 1.22),
  himawari: sequence('open', 'march', 'reach', 'spring', 0.77, 1.16),
  hiruzen: sequence('shoulder', 'channel', 'raised', 'draw', 0.08, 0.8),
  ino: sequence('light', 'march', 'fan', 'roll', 0.73, 1.07),
  inojin: sequence('weave', 'wing', 'light', 'windmill', 0.18, 0.88),
  itachi: sequence('stalk', 'throat', 'fly', 'high', 0, 0.42),
  iwabee: sequence('hammer', 'counter', 'strike', 'heavy', 0.83, 1.08),
  jigen: sequence('stalk', 'sign', 'quiet', 'prayer', 0, 0.49),
  jura: sequence('stalk', 'bloom', 'quiet', 'light', 0.06, 0.43),
  kawaki: sequence('knife', 'hook', 'trail', 'chamber', 0.02, 0.96),
  koji: sequence('shield', 'rear', 'defense', 'trail', 0.15, 0.84),
  konohamaru: sequence('rear', 'ready', 'fly', 'vault', 0.62, 1.05),
  kurenai: sequence('watch', 'channel', 'spring', 'draw', 0.27, 0.68),
  madara: sequence('plate', 'lower', 'plate', 'lower', 0, 0.26),
  metal: sequence('shield', 'ready', 'raised', 'vault', 0.99, 1.26),
  mitsuki: sequence('snake', 'wake', 'snake', 'fly', 0.22, 0.88),
  neji: sequence('lead', 'open', 'push', 'fan', 0.08, 0.91),
  sai: sequence('arc', 'weave', 'wing', 'weave', 0.15, 0.7),
  sarada: sequence('dash', 'flick', 'defense', 'leap', 0.18, 0.95),
  sasori: sequence('pull', 'draw', 'weave', 'weave', 0, 0.56),
  shikadai: sequence('belt', 'hide', 'draw', 'pocket', 0.03, 0.72),
  sumire: sequence('gentle', 'light', 'spring', 'trail', 0.65, 0.91),
  tenten: sequence('dash', 'chop', 'windmill', 'leap', 0.79, 1.09),
  victor: sequence('cloak', 'float', 'cover', 'cup', 0, 0.67),

  // Hidden Cloud · close guards and shoulder-led bursts
  atsui: sequence('thunder', 'loft', 'vault', 'blade', 0.19, 1.17),
  raikage4: sequence('shoulder', 'thunder', 'shield', 'thunder', 0.05, 1.23),
  raikage2: sequence('counter', 'ram', 'chamber', 'stamp', 0.51, 1.03),
  bluebee: sequence('fist', 'shield', 'chamber', 'shield', 0.43, 1.05),
  cee: sequence('mind', 'light', 'touch', 'roll', 0.11, 0.58),
  darui: sequence('loose', 'beltGrip', 'quiet', 'drawSword', 0.12, 0.78),
  ginkaku: sequence('hook', 'ram', 'stamp', 'chamber', 0.33, 1.14),
  kinkaku: sequence('heavy', 'loft', 'wheel', 'stamp', 0.17, 1.09),
  omoi: sequence('aim', 'beltGrip', 'touch', 'blade', 0.15, 0.93),
  samui: sequence('belt', 'iaido', 'high', 'drawSword', 0.02, 0.61),
  toroi: sequence('fist', 'pulse', 'heavy', 'toss', 0.03, 0.84),
  yugito: sequence('prowl', 'scratch', 'clutch', 'dive', 0.59, 1.17),
  yurui: sequence('hide', 'dash', 'pocket', 'windmill', 0.14, 1.08),

  // The Mist and its swordsmen · draw hand, shoulder, and long recoveries
  chojuro: sequence('march', 'sling', 'defense', 'blade', 0.18, 0.85),
  fuguki: sequence('heavy', 'sling', 'stamp', 'blade', 0.18, 1.19),
  gengetsu: sequence('fold', 'channel', 'plate', 'prayer', 0.02, 0.31),
  gozu: sequence('widen', 'paw', 'trail', 'clutch', 0.05, 1.15),
  isaribi: sequence('scratch', 'stalk', 'dive', 'quiet', 0.64, 0.99),
  jinin: sequence('ram', 'hammer', 'stamp', 'strike', 0.06, 1.22),
  jinpachi: sequence('belt', 'loft', 'cup', 'stamp', 0.06, 1.06),
  kagura: sequence('knife', 'iaido', 'windmill', 'drawSword', 0.21, 0.92),
  kushimaru: sequence('rear', 'dart', 'trail', 'shade', 0.16, 0.8),
  mangetsu: sequence('hammer', 'kendo', 'dive', 'blade', 0.22, 1.02),
  mei: sequence('gentle', 'bloom', 'prayer', 'light', 0.12, 0.54),
  meizu: sequence('paw', 'prowl', 'clutch', 'trail', 0.02, 1.07),
  shizuma: sequence('loft', 'counter', 'blade', 'rake', 0.49, 1.21),
  utakata: sequence('cloak', 'offer', 'high', 'toss', 0.02, 0.4),
  yagura: sequence('ready', 'beltGrip', 'spring', 'blade', 0.23, 1.03),
  zabuza: sequence('dash', 'loft', 'thunder', 'blade', 0.07, 1.05),

  // Leaf and ANBU · hands prepare a seal, strike or draw during the run
  aoba: sequence('fan', 'sight', 'wingTip', 'touch', 0.1, 0.79),
  choza: sequence('ram', 'heavy', 'stamp', 'heavy', 0.76, 1.19),
  foo: sequence('sight', 'rear', 'touch', 'trail', 0.07, 0.88),
  genma: sequence('sling', 'swing', 'shield', 'roll', 0.25, 0.96),
  hana: sequence('scratch', 'widen', 'rake', 'clutch', 0.75, 1.17),
  hayate: sequence('throat', 'kendo', 'cover', 'drawSword', 0.05, 0.61),
  hizashi: sequence('gentle', 'lead', 'defense', 'push', 0.18, 0.87),
  inoichi: sequence('channel', 'mind', 'prayer', 'touch', 0.0, 0.42),
  iwashi: sequence('belt', 'swing', 'tuck', 'vault', 0.68, 0.93),
  izuna: sequence('sling', 'knife', 'shield', 'fly', 0.06, 0.74),
  kagami: sequence('channel', 'wake', 'prayer', 'fly', 0.11, 0.89),
  dai: sequence('hammer', 'chop', 'wheel', 'vault', 0.99, 1.29),
  mirai: sequence('chop', 'counter', 'reach', 'chamber', 0.58, 1.16),
  mito: sequence('sign', 'offer', 'prayer', 'cup', 0.0, 0.43),
  moegi: sequence('light', 'channel', 'spring', 'prayer', 0.16, 0.94),
  nono: sequence('channel', 'pulse', 'defense', 'cup', 0.12, 0.63),
  raido: sequence('shoulder', 'kendo', 'raised', 'blade', 0.33, 0.95),
  sakumo: sequence('stream', 'iaido', 'reverse', 'drawSword', 0.13, 0.74),
  shibi: sequence('hide', 'throat', 'pocket', 'high', 0.0, 0.31),
  shikaku: sequence('belt', 'cloak', 'cup', 'high', 0.04, 0.54),
  shin: sequence('arc', 'rear', 'fan', 'trail', 0.21, 0.81),
  shinku: sequence('offer', 'channel', 'toss', 'draw', 0.19, 0.84),
  tatsuma: sequence('stalk', 'sign', 'fly', 'prayer', 0.08, 0.62),
  torune: sequence('pull', 'watch', 'toss', 'defense', 0.15, 0.71),
  udon: sequence('sight', 'swing', 'touch', 'spring', 0.08, 1.09),
  yugao: sequence('knife', 'loft', 'reverse', 'blade', 0.17, 0.95),
  zo: sequence('kendo', 'stalk', 'drawSword', 'quiet', 0.05, 0.8),

  // Sand · command the wind, floating embers and metal dust
  baki: sequence('fold', 'open', 'plate', 'spring', 0.07, 0.65),
  ebizo: sequence('stiff', 'draw', 'quiet', 'weave', 0.06, 0.39),
  pakura: sequence('bloom', 'sign', 'light', 'prayer', 0.03, 0.89),
  rasa: sequence('belt', 'bloom', 'cup', 'sand', 0.05, 0.45),
  reto: sequence('hide', 'sign', 'pocket', 'prayer', 0.04, 0.41),
  yashamaru: sequence('sling', 'offer', 'shield', 'cup', 0.06, 0.78),

  // Stone · low, braced attacks contrasted with dust-style flight
  han: sequence('hammer', 'pulse', 'stamp', 'windmill', 0.44, 1.15),
  kakko: sequence('dart', 'beltGrip', 'clutch', 'chamber', 0.41, 1.08),
  kurotsuchi: sequence('bloom', 'shield', 'light', 'raised', 0.53, 1.09),
  mu: sequence('plate', 'fold', 'plate', 'high', 0.0, 0.27),
  onoki: sequence('fan', 'pulse', 'wingTip', 'force', 0.08, 0.62),
  sumashi: sequence('stalk', 'swing', 'quiet', 'raised', 0.56, 0.91),

  // Rain · each Path has a different arm carriage and opening strike
  gakido: sequence('pulse', 'gentle', 'force', 'spring', 0.18, 0.62),
  jigokudo: sequence('cloak', 'hide', 'cover', 'pocket', 0.07, 0.42),
  shurado: sequence('loft', 'pulse', 'blade', 'force', 0.16, 1.26),
  pain: sequence('stiff', 'pulse', 'quiet', 'force', 0.01, 0.32),
  hanzo: sequence('counter', 'beltGrip', 'wheel', 'drawSword', 0.11, 0.84),
  midare: sequence('rear', 'cloak', 'trail', 'cover', 0.14, 0.96),
  mubi: sequence('sight', 'pull', 'touch', 'weave', 0.13, 0.73),
  oboro: sequence('widen', 'scratch', 'clutch', 'rake', 0.83, 1.19),
  shigure: sequence('dart', 'sling', 'reach', 'shield', 0.14, 0.9),
  yahiko: sequence('sprint', 'open', 'vault', 'force', 0.73, 1.06),

  // Sound · bones, claws and winding limbs
  jirobo: sequence('heavy', 'ram', 'heavy', 'stamp', 0.52, 1.19),
  kidomaru: sequence('prowl', 'pull', 'clutch', 'shade', 0.24, 1.12),
  kimimaro: sequence('weave', 'dart', 'weave', 'blade', 0.12, 1.07),
  kin: sequence('swing', 'draw', 'windmill', 'toss', 0.27, 1.18),
  misumi: sequence('pull', 'snake', 'rake', 'fan', 0.67, 1.19),
  sakon: sequence('hook', 'dash', 'chamber', 'vault', 0.86, 1.26),
  tayuya: sequence('flute', 'music', 'breath', 'play', 0.0, 0.24),
  yoroi: sequence('pulse', 'ready', 'force', 'tuck', 0.04, 1.13),
  zaku: sequence('thunder', 'pulse', 'chamber', 'force', 0.16, 1.09),

  // Otsutsuki and Kara · density, hypnotic gestures, open-palmed flight
  ada: sequence('mind', 'hide', 'touch', 'pocket', 0.0, 0.37),
  hagoromo: sequence('bloom', 'stiff', 'light', 'quiet', 0.02, 0.46),
  hamura: sequence('offer', 'stiff', 'cup', 'fan', 0.21, 0.47),
  momoshiki: sequence('pulse', 'bloom', 'force', 'light', 0.1, 0.54),
  mamushi: sequence('prowl', 'widen', 'snake', 'clutch', 0.13, 1.13),
  garo: sequence('ram', 'fist', 'stamp', 'tuck', 0.17, 1.12),
  ryu: sequence('hide', 'pull', 'pocket', 'weave', 0.07, 0.55),
  shinuchiha: sequence('kendo', 'scratch', 'drawSword', 'clutch', 0.11, 0.83),

  // Villagers, travellers and border outposts
  dokku: sequence('march', 'heavy', 'roll', 'heavy', 0.76, 1.15),
  fuu: sequence('fan', 'wing', 'wingTip', 'wing', 0.26, 1.23),
  hanare: sequence('sight', 'offer', 'shade', 'spring', 0.11, 0.64),
  inari: sequence('swing', 'thunder', 'tuck', 'thunder', 0.83, 1.16),
  mifune: sequence('beltGrip', 'iaido', 'drawSword', 'blade', 0.01, 0.69),
  miina: sequence('gentle', 'march', 'cup', 'roll', 0.89, 1.04),
  natsuhi: sequence('wing', 'arc', 'wing', 'fan', 0.1, 0.98),
  shiseru: sequence('light', 'ready', 'spring', 'raised', 0.72, 0.93),
  sora: sequence('stream', 'paw', 'reverse', 'rake', 0.04, 1.21),
  yukimaru: sequence('offer', 'watch', 'cup', 'defense', 0.18, 0.62),
  zori: sequence('shoulder', 'beltGrip', 'raised', 'drawSword', 0.25, 1.07),
  guren: sequence('pulse', 'sight', 'spring', 'touch', 0.1, 0.96),

  // Additional V4 studies from the action and group references.
  motoi: sequence('wing', 'sling', 'reach', 'shield', 0.22, 0.89),
  kurozuka: sequence('prowl', 'ram', 'chamber', 'strike', 0.75, 1.18),
  princesschiyo: sequence('kendo', 'fan', 'prayer', 'light', 0.12, 0.78),
  ugai: sequence('offer', 'sign', 'cup', 'touch', 0.34, 0.72),
  ameyuri: sequence('dart', 'kendo', 'blade', 'windmill', 0.67, 1.13),
  chukichi: sequence('fold', 'sight', 'defense', 'touch', 0.29, 0.69),
  doki: sequence('heavy', 'sling', 'heavy', 'stamp', 0.47, 1.31),
  ichirouta: sequence('sling', 'iaido', 'toss', 'drawSword', 0.28, 0.93),
  ishikawa: sequence('lower', 'fold', 'lower', 'cover', 0.06, 0.59),
  kinshiki: sequence('shoulder', 'cloak', 'shield', 'force', 0.36, 0.86),
  koharu: sequence('cloak', 'throat', 'quiet', 'touch', 0.68, 0.51),
  komugi: sequence('swing', 'counter', 'leap', 'cover', 0.73, 0.95),
  mizuki: sequence('loft', 'widen', 'windmill', 'toss', 0.22, 1.13),
  sabu: sequence('hook', 'shoulder', 'heavy', 'toss', 0.51, 0.91),
  tomaru: sequence('swing', 'fist', 'vault', 'spring', 0.15, 1.14),
  tonbo: sequence('sight', 'aim', 'draw', 'weave', 0.16, 0.77),
  torifu: sequence('ram', 'fold', 'stamp', 'chamber', 0.74, 1.18),
  roshi: sequence('shield', 'thunder', 'force', 'chamber', 0.41, 1.21),
  bunpuku: sequence('sign', 'lower', 'prayer', 'cover', 0.07, 0.38),
  tsunami: sequence('gentle', 'fan', 'light', 'reach', 0.62, 0.82),
}

export const findStyle = (key) => (Object.hasOwn(cast, key) ? cast[key] : null)

const rad = PI / 180
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const channels = [
  'armX',
  'out',
  'twist',
  'elbow',
  'elbowY',
  'elbowZ',
  'wristX',
  'wristY',
  'wristZ',
  'open',
  'fist',
]
// One output scratchpad belongs to each rig. Both arms share it, so
// keep the last pose on each side separately for a midair takeoff.
const memory = new WeakMap()

// Sample a shoulder-driven chain. The player runs towards -Z, so a
// positive upper arm pitch exchanges the trailing and advancing wrists.
// Lean is already applied to the chest by the leg solver. Bank into turns
// with the outside elbow and anticipate the landing using time to ground.
export function sampleArm(style, s, cycle, speedLean, air, legLead, step, out = {}) {
  const i = s > 0 ? 1 : 0
  const { back, front, lag, drag } = style.run[i]
  const lead = style.jump[i],
    rear = style.jump[1 - i]
  const { rise, apex, fall, tuck, brace, wind, spring, contact, bank, accel, side } = step
  const swap = style.exchange * clamp((1 - legLead) * 0.5)
  const speed = clamp(speedLean)
  // The second impulse starts in midair. Only the first takeoff should
  // delay the release from the running swing.
  const release = spring * (1 - smooth((air - 0.77) / 0.2))
  const flight = clamp(air) * (1 - 0.68 * release)
  const brake = clamp(1.37 * contact)
  const absorb = clamp(brace + brake - brace * brake)
  const power = style.accent
  const arc = power * (0.66 + 0.34 * speed)
  const lateral = s * (0.6 * bank - 0.41 * side)
  const pendulum = s * sin(cycle - lag)
  const delay = s * sin(cycle - lag - drag)
  const wrist = s * sin(cycle - lag - 1.6 * drag)
  const pulse = sin(2 * cycle - 0.48)
  const riseWeight = clamp(rise + 0.55 * release)
  const fallWeight = clamp(fall)
  const middle = apex + 0.1 * (1 - release)
  const scale = 1 / Math.max(0.001, riseWeight + middle + fallWeight)
  const drive = riseWeight * scale
  const hang = middle * scale
  const down = fallWeight * scale
  const retract = smooth(tuck)
  const lift = clamp(wind + 0.29 * release)
  const rest = 1 - flight
  // Avoid allocating interpolated quaternions in the innermost rig loop.
  function channel(c, beat, catchUp = absorb) {
    const t = 0.5 + 0.5 * beat * (0.77 + 0.23 * speed)
    const stride = mix(back[c], front[c], t)
    const a = lead[0][c] * drive + lead[1][c] * hang + lead[2][c] * down
    const b = rear[0][c] * drive + rear[1][c] * hang + rear[2][c] * down
    const flightPose = mix(mix(a, b, swap), mix(lead[3][c], rear[3][c], swap), retract)
    const land = mix(lead[4][c], rear[4][c], swap)
    return mix(mix(stride, flightPose, flight), land, catchUp)
  }
  const bounce = arc * pulse * rest
  const swivel = arc * (0.49 * pendulum + 0.51 * delay) * rest
  const tension = channel(6, wrist)
  // The departure swing is short and fast. A set of folded arms has a
  // much smaller transfer than a sprinter reaching above their head.
  const loading =
    power * (18 * lift + 7 * accel * rest + 6 * contact) * (1 - 0.68 * clamp((channel(2, delay) - 55) / 35))
  out.armX = rad * clamp(channel(0, pendulum) - loading + 2.7 * bounce, -77, 73)
  out.out =
    rad *
    clamp(
      channel(1, pendulum) + power * (8 * lift + 14 * contact + 14 * Math.max(-0.05, lateral)) + 3.6 * bounce,
      1,
      145,
    )
  out.twist = s * rad * clamp(channel(3, delay) + 3.5 * swivel, -36, 85)
  out.elbow = rad * clamp(channel(2, delay) + power * (5 * lift + 10 * contact) + 3.1 * swivel, 6, 139)
  out.elbowY = s * rad * (1.9 * swivel + 3 * power * lateral)
  out.elbowZ = s * rad * (1.4 * bounce + 3.1 * swivel)
  out.wristX = rad * (channel(4, wrist) + 4.8 * swivel - 2.2 * bounce - 6 * power * lift)
  out.wristY = s * rad * channel(5, wrist)
  out.wristZ = s * rad * (2.4 * swivel + 3.5 * bounce + 4 * power * lateral)
  out.open = clamp(-tension)
  out.fist = clamp(tension)
  let arms = memory.get(out)
  if (!arms) memory.set(out, (arms = [{}, {}]))
  const last = arms[i]
  if (spring > 0 && tuck > 0 && last.armX !== undefined) {
    // Tuck grows through the second impulse. Let the wrists finish
    // their previous arc before following the new leading knee.
    const advance = 1 - spring
    for (const k of channels) out[k] = mix(last[k], out[k], advance)
  } else {
    for (const k of channels) last[k] = out[k]
  }
  return out
}
