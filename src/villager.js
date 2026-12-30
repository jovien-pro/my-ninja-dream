import { tint } from './geo.js'
import { physique } from './streetFigure.js'

// Hair pigment, iris, cut, fringe, age and accessory. These choices stay fixed
// as a citizen crosses a level-of-detail boundary or returns to their route.
const cast = [
  [0x272437, 0x80969b, 'crest', 'peak', 0.39, 'scar'],
  [0x552f42, 0x995d71, 'bun', 'curtain', 0.17, 'bells'],
  [0x343448, 0x557c7e, 'tail', 'part', 0.2, 'liner'],
  [0x743c2e, 0x976032, 'twins', 'sweep', 0.23, 'freckles'],
  [0x542e21, 0xac6835, 'crest', 'sweep', 0.37, 'mask'],
  [0x41232a, 0x84724e, 'long', 'part', 0.49, 'mole'],
  [0x352a29, 0x79564a, 'crop', 'recede', 0.58, 'hat'],
  [0x2d233b, 0x6e858f, 'bob', 'short', 0.21, 'freckles'],
  [0x453533, 0x6a764a, 'crop', 'peak', 0.57, 'stubble'],
  [0xb2a193, 0x63858b, 'bun', 'recede', 0.87, 'glasses'],
  [0x4a2d24, 0x5ca39c, 'braid', 'sweep', 0.24, 'bells'],
  [0x6a3a2f, 0x8c6437, 'crest', 'peak', 0.34, 'stubble'],
  [0x615338, 0x925c45, 'long', 'curtain', 0.45, 'glasses'],
  [0x72392a, 0x8b7b62, 'crest', 'sweep', 0.32, 'scar'],
  [0xd4c4a4, 0x705038, 'crop', 'recede', 0.96, 'wise'],
  [0x673e34, 0xb67c41, 'crop', 'part', 0.49, 'stubble'],
  [0x282030, 0x6b8f91, 'twins', 'short', 0.14, 'liner'],
  [0x833d34, 0xa16637, 'bob', 'sweep', 0.24, 'mole'],
  [0x30202c, 0x836197, 'bun', 'part', 0.26, 'flower'],
  [0x26202e, 0x679094, 'tail', 'peak', 0.19, 'mask'],
  [0x756c61, 0x768544, 'bun', 'part', 0.74, 'stubble'],
  [0x333333, 0x986039, 'tail', 'sweep', 0.24, 'paint'],
  [0x883b32, 0xad6f4f, 'long', 'sweep', 0.4, 'mole'],
  [0x30282b, 0x869244, 'braid', 'curtain', 0.29, 'paint'],
  [0x724b38, 0x896038, 'braid', 'short', 0.19, 'bells'],
  [0x493331, 0xae824f, 'crop', 'part', 0.44, 'scar'],
  [0x3e3343, 0x758993, 'bob', 'short', 0.48, 'glasses'],
  [0x514847, 0x605850, 'crop', 'part', 0.73, 'hat'],
  [0x382a2d, 0x916939, 'bun', 'part', 0.6, 'mole'],
  [0x232531, 0x756345, 'tail', 'part', 0.28, 'stubble'],
  [0x26263a, 0x907496, 'crest', 'short', 0.22, 'mask'],
  [0x784736, 0x996149, 'bun', 'curtain', 0.33, 'freckles'],
  [0x39251f, 0x88684c, 'crop', 'sweep', 0.43, 'paint'],
  [0x573543, 0x749073, 'braid', 'sweep', 0.23, 'liner'],
  [0x523829, 0x72817e, 'crop', 'recede', 0.61, 'glasses'],
  [0xc3b9a2, 0x617585, 'tail', 'part', 0.84, 'wise'],
]
const staff = {
  2: [0x918978, 0x936a3e, 'crop', 'recede', 0.72, 'scar'],
  4: [0x251e23, 0x607a88, 'crest', 'peak', 0.38, 'scar'],
  6: [0x99774b, 0x7d5236, 'tail', 'sweep', 0.32, 'mask'],
}
// Shop numbers aren't indices into the walkers' wardrobe. Keep these profiles
// attached to the person when they leave the counter for a sparring match.
const merchants = {
  53: [0x532b32, 0x508677, 'braid', 'sweep', 0.33, 'bells'],
  69: [0x39211d, 0xd5813d, 'crop', 'part', 0.49, 'stubble'],
  55: [0xcdc0a3, 0x508389, 'bun', 'recede', 0.96, 'glasses'],
  88: [0x27253c, 0xb77355, 'bob', 'short', 0.28, 'freckles'],
  74: [0x8e4632, 0x92ac61, 'tail', 'curtain', 0.44, 'scar'],
  60: [0xa29d94, 0x704635, 'crop', 'recede', 0.84, 'wise'],
  93: [0x402339, 0x916aa6, 'long', 'part', 0.38, 'flower'],
  89: [0x392d37, 0x70849c, 'crest', 'peak', 0.29, 'liner'],
  68: [0x97442f, 0x866b3d, 'bun', 'curtain', 0.41, 'glasses'],
  94: [0x786040, 0x598489, 'crop', 'recede', 0.54, 'stubble'],
}
const hosts = {
  ramen: [0x7d3420, 0xb05721, 'bun', 'sweep', 0.32, 'freckles'],
  fishing: [0xb2a693, 0x558c8c, 'crop', 'recede', 0.86, 'hat'],
  music: [0x3f2545, 0x478d8e, 'long', 'curtain', 0.24, 'bells'],
}

// What each citizen wears, by trade. Heights are measured from the hips and
// the sleeve length from the shoulder.
const garbs = {
  robe: { hem: -0.66, flare: 0.035, belt: 0.14, tie: 'bow', sleeve: 'wide', reach: 0.5, legs: 'bare', feet: 'zori' },
  hostess: {
    hem: -0.6, flare: 0.03, belt: 0.135, tie: 'bow', sleeve: 'wide', reach: 0.27, legs: 'bare', feet: 'tabi',
    layers: ['apron', 'tasuki'],
  },
  florist: {
    hem: -0.3, flare: 0.07, belt: 0.13, tie: 'side', sleeve: 'straight', reach: 0.2, legs: 'gathered', feet: 'zori',
    layers: ['apron', 'kerchief'],
  },
  herbalist: {
    hem: -0.46, flare: 0.1, belt: 0.13, tie: 'cord', sleeve: 'straight', reach: 0.5, legs: 'taper', feet: 'boots',
    layers: ['shawl', 'satchel'],
  },
  samue: {
    hem: -0.19, flare: 0.02, belt: 0.1, tie: 'none', sleeve: 'straight', reach: 0.44, legs: 'cropped', feet: 'zori',
    layers: ['lacing', 'pouch'],
  },
  porter: {
    hem: -0.06, belt: 0.1, tie: 'wrap', sleeve: 'straight', reach: 0.045, legs: 'bloused', feet: 'waraji',
    tucked: true, wrapped: true, layers: ['vest', 'pack'],
  },
  smith: {
    hem: -0.06, belt: 0.095, tie: 'leather', sleeve: 'straight', reach: 0.22, legs: 'gathered', feet: 'boots',
    tucked: true, layers: ['bib', 'tools'],
  },
  carpenter: {
    hem: -0.06, belt: 0.1, tie: 'wrap', sleeve: 'straight', reach: 0.3, legs: 'bloused', feet: 'tabi',
    tucked: true, wrapped: true, layers: ['vest', 'towel', 'tools'],
  },
  elder: {
    hem: -0.64, flare: 0.05, belt: 0.13, tie: 'cord', sleeve: 'wide', reach: 0.48, legs: 'bare', feet: 'tabi',
    layers: ['coat'],
  },
  scribe: {
    hem: -0.06, belt: 0.12, tie: 'cord', sleeve: 'wide', reach: 0.46, legs: 'pleated', feet: 'tabi',
    tucked: true, layers: ['hakama', 'brushes'],
  },
  angler: {
    hem: -0.16, flare: 0.03, belt: 0.1, tie: 'cord', sleeve: 'straight', reach: 0.42, legs: 'knee', feet: 'waraji',
    layers: ['vest', 'pouch'],
  },
  traveller: {
    hem: -0.32, flare: 0.06, belt: 0.12, tie: 'leather', sleeve: 'fitted', reach: 0.53, legs: 'taper', feet: 'boots',
    layers: ['scarf', 'satchel'],
  },
  cook: {
    hem: -0.19, flare: 0.02, belt: 0.115, tie: 'none', sleeve: 'straight', reach: 0.27, legs: 'cropped', feet: 'zori',
    layers: ['apron', 'tasuki', 'kerchief'],
  },
  potter: {
    hem: -0.19, flare: 0.02, belt: 0.11, tie: 'none', sleeve: 'straight', reach: 0.34, legs: 'cropped', feet: 'zori',
    layers: ['apron', 'towel'],
  },
  healer: {
    hem: -0.3, flare: 0.04, belt: 0.13, tie: 'cord', sleeve: 'straight', reach: 0.47, legs: 'taper', feet: 'tabi',
    layers: ['coat', 'pouch'],
  },
  master: {
    hem: -0.06, belt: 0.12, tie: 'cord', sleeve: 'wide', reach: 0.42, legs: 'pleated', feet: 'tabi',
    tucked: true, layers: ['hakama'],
  },
  patrol: {
    hem: -0.06, sleeve: 'fitted', reach: 0.545, legs: 'taper', feet: 'shinobi', tucked: true, wrapped: true,
    geared: true,
  },
  warden: {
    hem: -0.06, belt: 0.12, tie: 'cord', sleeve: 'wide', reach: 0.47, legs: 'pleated', feet: 'tabi',
    tucked: true, layers: ['hakama', 'coat'],
  },
  trainer: {
    hem: -0.19, flare: 0.03, belt: 0.11, tie: 'wrap', sleeve: 'straight', reach: 0.045, legs: 'bloused',
    feet: 'waraji', wrapped: true, layers: ['vest'],
  },
}
const navy = 0x303c58,
  coal = 0x3a383f,
  moss = 0x565b3e,
  clay = 0x74503c,
  sand = 0xb79d76,
  cream = 0xe2d3b1,
  slate = 0x58656f,
  plum = 0x513a55,
  bark = 0x51402f,
  brick = 0x9c4632,
  teal = 0x3d7270,
  gold = 0xd3a04c,
  rose = 0xc8757a,
  snow = 0xf0e8d6
// Build, height, garb, trousers, sash, lining and accent. Children of the
// quarter are shorter than their teachers, and the porters broader than both.
export const figures = [
  ['athletic', 1.03, 'patrol', navy, brick, cream, slate],
  ['willow', 0.985, 'robe', plum, gold, cream, rose],
  ['slight', 0.94, 'patrol', coal, teal, cream, sand],
  ['youth', 0.885, 'florist', cream, moss, snow, snow],
  ['lean', 1.02, 'patrol', slate, gold, cream, clay],
  ['matron', 0.945, 'hostess', plum, brick, cream, snow],
  ['burly', 1.035, 'porter', navy, sand, coal, brick],
  ['curvy', 0.96, 'herbalist', bark, clay, cream, moss],
  ['stout', 0.97, 'carpenter', sand, navy, cream, navy],
  ['frail', 0.9, 'elder', slate, bark, cream, sand],
  ['willow', 0.97, 'hostess', navy, teal, snow, cream],
  ['burly', 1.05, 'porter', moss, cream, clay, navy],
  ['curvy', 0.955, 'herbalist', coal, gold, cream, plum],
  ['athletic', 1.01, 'smith', coal, bark, cream, clay],
  ['frail', 0.895, 'scribe', coal, sand, snow, brick],
  ['lean', 1.015, 'patrol', moss, clay, cream, sand],
  ['youth', 0.9, 'robe', navy, rose, snow, gold],
  ['slight', 0.935, 'patrol', bark, sand, cream, teal],
  ['slight', 0.925, 'florist', slate, rose, snow, cream],
  ['lean', 1.0, 'patrol', navy, moss, cream, gold],
  ['stout', 0.93, 'angler', bark, slate, cream, slate],
  ['athletic', 1.045, 'patrol', coal, gold, cream, brick],
  ['willow', 0.995, 'robe', coal, teal, cream, brick],
  ['slight', 0.95, 'patrol', plum, cream, cream, brick],
  ['youth', 0.88, 'florist', navy, gold, snow, sand],
  ['lean', 1.0, 'patrol', slate, brick, cream, navy],
  ['matron', 0.94, 'hostess', bark, navy, snow, sand],
  ['stout', 0.985, 'porter', bark, brick, sand, moss],
  ['curvy', 0.965, 'herbalist', plum, moss, snow, sand],
  ['lean', 1.04, 'carpenter', navy, brick, cream, slate],
  ['lean', 0.99, 'patrol', coal, slate, cream, moss],
  ['matron', 0.95, 'hostess', navy, gold, cream, cream],
  ['burly', 1.02, 'porter', coal, moss, cream, sand],
  ['willow', 0.975, 'traveller', bark, clay, cream, brick],
  ['stout', 0.965, 'smith', slate, bark, sand, navy],
  ['frail', 0.905, 'elder', bark, coal, cream, slate],
]
const traders = {
  53: ['willow', 0.97, 'hostess', navy, gold, snow, cream],
  69: ['burly', 1.02, 'smith', coal, bark, cream, clay],
  55: ['frail', 0.95, 'elder', slate, bark, cream, sand],
  88: ['slight', 0.96, 'florist', cream, teal, snow, snow],
  74: ['athletic', 1, 'carpenter', sand, brick, cream, navy],
  60: ['stout', 0.96, 'samue', slate, coal, cream, sand],
  93: ['curvy', 0.97, 'robe', plum, gold, cream, rose],
  89: ['lean', 1, 'samue', coal, brick, cream, sand],
  68: ['matron', 0.96, 'hostess', bark, teal, snow, sand],
  94: ['stout', 0.99, 'carpenter', navy, sand, cream, moss],
}
// Hosts who receive visitors at home, in the shops and at the inn.
const keepers = {
  10: ['willow', 0.985, 'hostess', navy, teal, snow, cream],
  8: ['stout', 1, 'carpenter', sand, navy, cream, navy],
  17: ['slight', 0.955, 'florist', slate, brick, snow, snow],
  20: ['stout', 0.955, 'samue', bark, slate, cream, sand],
  9: ['frail', 0.925, 'hostess', plum, bark, cream, sand],
  15: ['burly', 1.03, 'smith', coal, bark, cream, clay],
}
// The house decides what its host wears: garb, trousers, lining and accent.
// An older host may take the longer cut.
const posts = {
  ramen: { garb: 'cook', pants: navy, lining: snow, accent: 0x4a6480 },
  shop: { garb: 'potter', pants: coal, lining: cream, accent: sand },
  tea: { garb: 'robe', elder: 'elder', pants: plum, lining: snow, accent: rose },
  inn: { garb: 'hostess', elder: 'elder', pants: slate, lining: snow, accent: cream },
  clinic: { garb: 'healer', pants: slate, lining: 0x8fb3ae, accent: teal },
  academy: { garb: 'scribe', pants: 0x3b3f52, lining: snow, accent: brick },
  forge: { garb: 'smith', pants: coal, lining: cream, accent: clay },
  library: { garb: 'scribe', elder: 'elder', pants: 0x4c3a4e, lining: snow, accent: gold },
  dojo: { garb: 'master', pants: 0x2f3547, lining: snow, accent: snow },
}
const crafts = {
  ramen: ['willow', 1, 'hostess', navy, brick, snow, 0x4a6480],
  fishing: ['stout', 0.99, 'angler', bark, gold, cream, slate],
  music: ['willow', 1, 'robe', plum, gold, cream, rose],
}
// The opponents of the story borrow a passer-by's number. Their name gives
// them the build, the clothes and the face painted on their portrait.
const rivals = {
  Kuzuri: {
    body: ['lean', 1.05, 'warden', coal, 0xc2ab7c, 0x5b3450, gold],
    look: [0x2f2c36, 0x7c6a55, 'tail', 'recede', 0.68, 'wise'],
    k: 3, slim: false, old: true, ninja: false, skin: 0xd9a67e, top: 0x2b2c3e,
  },
  Genzô: {
    body: ['burly', 1.04, 'trainer', 0x3d4a5e, 0x2b2f3d, 0x4d6583, 0x9c8f78],
    look: [0x2b2624, 0x5b4636, 'crest', 'peak', 0.5, 'stubble'],
    k: 2, slim: false, old: false, ninja: false, skin: 0xcf9268, top: 0xe2d6bb,
  },
  Hotaru: {
    body: ['willow', 0.98, 'patrol', 0x33283a, gold, cream, clay],
    look: [0x42292a, 0xd79a2b, 'tail', 'sweep', 0.22, 'scar'],
    k: 4, cut: 1, slim: true, old: false, ninja: true, waist: 0.143, skin: 0xf1c197, top: 0x74233a,
  },
  Nao: {
    body: ['lean', 1, 'patrol', 0x332c46, clay, cream, sand],
    look: [0x573327, 0xa8642f, 'crest', 'peak', 0.2],
    k: 8, cut: 0, slim: false, old: false, ninja: true, skin: 0xe9b58e, top: 0x5a3a78,
  },
}
const prints = {
  robe: ['arc', 'blossom', 'leaf'],
  hostess: ['dot', 'leaf', 'dot'],
  florist: ['leaf', 'dot', 'blossom'],
}
function wardrobe(id, garb, pants, accent, lining) {
  const wear = { layers: [], tie: 'none', flare: 0, belt: 0.1, ...garbs[garb], garb, accent, lining }
  const pale = lining === snow ? 0xf4eee0 : 0xe4d8bd
  wear.sock = wear.garb === 'elder' || wear.garb === 'hostess' || wear.garb === 'scribe' ? pale : tint(pants, 0.7)
  wear.shoe =
    wear.feet === 'boots'
      ? [0x6a4430, 0x4a352c, 0x7c5a3a][(accent >> 3) % 3]
      : wear.feet === 'shinobi'
        ? 0x1b1e2e
        : 0x7a5830
  wear.wraps = !wear.wrapped
    ? 0
    : garb === 'patrol'
      ? [0xe6cc9c, 0xd6c19c, 0xcbb38a][id % 3]
      : [0xd8c8a2, 0xbfae8b, 0xa9a395][id % 3]
  wear.print = prints[garb]?.[id % 3]
  return wear
}

export function streetProfile(citizen, workshop, name) {
  // The people of the story bring their own build and clothes.
  const { body = citizen.outfit, ...traits } = rivals[name] ?? {}
  const v = { ...citizen, ...traits }
  const complexion = [0xe3aa87, 0xefb587, 0xf1c197, 0xc98b67, 0xe9b58e]
  const skin =
    traits.skin ??
    { ramen: 0xf4be96, fishing: 0xcd906a, music: 0xf6c8a9 }[workshop] ??
    complexion[(v.id * 3 + Math.floor(v.id / 4)) % complexion.length]
  const [build, height, ...clothes] =
    body ??
    (v.host ? keepers[v.id] : (crafts[workshop] ?? traders[v.id])) ?? figures[v.id % figures.length]
  const post = posts[v.duty]
  const [garb, pants, obi, lining, accent] = post
    ? [(v.old && post.elder) || post.garb, post.pants, v.obi, post.lining, post.accent]
    : clothes
  const figure = physique(build)
  const wear = wardrobe(v.id, garb, pants, accent, lining)
  return {
    ...v, skin, figure, wear, lining, workshop, street: true, pants,
    obi: workshop || v.host ? v.obi : obi,
    scale: workshop ? v.scale : height,
    shoulder: figure.sh,
    waist: v.ninja ? v.waist * (0.45 + 4 * figure.wa) : figure.wa,
  }
}
export function design(v) {
  const local = v.look ?? (v.street && !v.host && (hosts[v.workshop] ?? merchants[v.id]))
  const [hair, iris, cut, fringe, age, detail] = local || staff[v.resident] || cast[v.id] || cast[0]
  return { hair, iris, cut, fringe, age, detail }
}
