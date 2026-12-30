// Rules of the absent person's room. Pure data and pure functions: the same
// options always give the same room, and a test can read them without a scene.
// The room is drawn in its own frame: x to the right, z towards whoever arrives.
export const plain = (text) => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, ' ')
const between = (x, a, b) => Math.max(a, Math.min(b, x))
const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

// What an object looks like, from the first word that names it.
const kinds = [
  ['sandals', /sandale|chausson|chaussure|botte|sabot|soulier/],
  ['pillow', /oreiller|coussin|traversin/],
  ['stool', /tabouret|chaise|\bbancs?\b|escabeau|marchepied/],
  ['peg', /pince/],
  ['sash', /ceinture|brassard|ruban|foulard|bandeau|bandage/],
  ['blanket', /couverture|^lit\b|matelas|futon|drap|plaid|edredon|chale|echarpe|manteau|veste|gilet|tablier|chaussette|gant|tunique|robe|linge|serviette/],
  ['lamp', /lampe|lanterne|bougie|veilleuse|chandelle/],
  ['bag', /\bsac|besace|cartable|musette|panier|trousse/],
  ['bones', /osselet|\bbilles?\b|^des?$|\bdes? (a jouer|pipes?|en os)/],
  ['book', /livre|cahier|carnet|journal|registre|album/],
  ['boat', /bateau|barque|navire|jonque|voilier/],
  ['yarn', /pelote|bobine|tricot|\blaine|\bfil\b/],
  ['comb', /peigne|brosse|barrette/],
  ['mirror', /miroir|\bglace\b/],
  ['plant', /\bpot de (basilic|fleur|menthe|persil|herbe|terre)|basilic|plante|\bfleur|bouquet|cactus|fougere|arbuste/],
  ['letter', /lettre|enveloppe|\bplis?\b|papier|dessin|\bcarte|billet|portrait/],
  ['hat', /chapeau|casquette|bonnet/],
  ['umbrella', /parapluie|ombrelle|parasol/],
  ['box', /boite|coffret|caisse|ecrin/],
  ['bell', /cloche|grelot/],
  ['brush', /pinceau|plume|encrier|crayon|craie/],
  ['jar', /\bvase|\bpots?\b|jarre|theiere|bouilloire|gourde|cruche|bocal|pichet/],
  ['cup', /tasse|gobelet|\bverre|coquetier/],
  ['bowl', /\bbols?\b|ecuelle|assiette|gamelle|cuvette|bassine|marmite|casserole|passoire/],
  ['toy', /poupee|peluche|toupie|jouet|figurine|cheval|\bours/],
  ['pole', /baton|canne|balai|flute|\brame|perche/],
]
export function kindOf(name) {
  const text = plain(name)
  let best = 'bundle', first = Infinity
  for (const [kind, words] of kinds) {
    const i = text.search(words)
    if (i >= 0 && i < first) {
      first = i
      best = kind
    }
  }
  return best
}

// The habit that fixes an object for good.
//   tap: so many taps   path: pushes of the stick   lift: hold, let go in the zone
const habits = {
  stool: { tap: 2 }, plant: { tap: 3 }, peg: { tap: 2 }, boat: { lift: [0.48, 0.66] }, yarn: { path: ['down', 'left', 'up'] },
  comb: { path: ['down', 'down', 'right'] }, mirror: { path: ['left', 'right', 'up'] }, sash: { path: ['right', 'left', 'down'] },
  pillow: { tap: 3 }, box: { tap: 2 }, toy: { tap: 4 }, bundle: { tap: 3 }, umbrella: { tap: 2 },
  bowl: { path: ['right', 'down', 'left'] }, cup: { path: ['left', 'down', 'right'] }, jar: { path: ['right', 'left', 'right'] },
  lamp: { path: ['up', 'right', 'down'] }, hat: { path: ['down', 'left', 'up'] }, sandals: { path: ['left', 'right', 'up'] },
  blanket: { path: ['left', 'right', 'left'] }, letter: { path: ['up', 'down', 'up'] }, book: { path: ['right', 'right', 'down'] },
  bag: { lift: [0.62, 0.8] }, bones: { lift: [0.5, 0.68] }, bell: { lift: [0.34, 0.52] }, pole: { lift: [0.7, 0.88] }, brush: { lift: [0.42, 0.6] },
}
export const habitOf = (kind) => habits[kind]

// Real places of the room. need: the noun. plus: words that make it sure.
const door = /\bportes?\b(?![ -]?manteau)|seuil|entree|paillasson/, bed = /\blits?\b|matelas|futon|couchette|oreiller|couette/, pane = /fenetre|rebord|vitre|volet|carreau/
const nail = /clou|crochet|patere|porte[ -]?manteau/, wall = /cloison|paroi|\bmurs?\b/, below = /\bsous\b|dessous/
// Those that share a wall or a piece of furniture stand far enough apart for the
// player, who stays outside, to turn to one of them without a doubt.
const anchors = [
  { id: 'nailLeft', piece: 'wall', x: -3.2, z: -2.62, y: 1.5, hang: true, need: nail, plus: /gauche/ },
  { id: 'nailRight', piece: 'wall', x: -0.42, z: -2.62, y: 1.5, hang: true, need: nail, plus: /droit/ },
  { id: 'sill', piece: 'window', x: -1.72, z: -2.5, y: 0.98, need: pane, plus: /rebord|appui|tablette/, not: /^(?!.*tablette).*(\bsous\b|dessous)/ },
  { id: 'underWindow', piece: 'window', x: -1.25, z: -2.2, y: 0, need: pane, plus: /\bsous\b|dessous|\bpied/, not: /rebord/ },
  { id: 'overBed', piece: 'bed', x: -2.72, z: -2.62, y: 1.72, hang: true, need: /(dessus|pendu\w*|accroche\w*).*\blit\b/, plus: /dessus/ },
  { id: 'bedFoot', piece: 'bed', x: -2.75, z: 1.42, y: 0, need: bed, plus: /\bpied|\bbout/ },
  { id: 'bedHead', piece: 'bed', x: -2.45, z: -1.3, y: 0.44, need: bed, plus: /\btete|chevet|oreiller/ },
  { id: 'underBed', piece: 'bed', x: -1.88, z: -0.55, y: 0, need: bed, plus: below },
  { id: 'onBed', piece: 'bed', x: -2.45, z: 0.25, y: 0.46, need: bed, plus: /\bsur\b|cote mur|defait/, not: below },
  { id: 'bedSide', piece: 'bed', x: -1.72, z: 1.02, y: 0, need: bed, plus: /gauche|droit|cote|bord|pres/ },
  { id: 'table', piece: 'table', x: 0.55, z: 0.42, y: 0.42, need: /\btables?\b|pupitre|bureau|gueridon/, plus: /\bsur\b|milieu|centre/, not: below },
  { id: 'underTable', piece: 'table', x: 1.15, z: 0.84, y: 0, need: /\btables?\b|pupitre|bureau|gueridon/, plus: below },
  { id: 'shelf', piece: 'shelf', x: 2.66, z: -2.45, y: 1.3, need: /etagere|planche|rayon|tablette/, plus: /\bsur\b|haut/ },
  { id: 'chest', piece: 'shelf', x: 3.2, z: -2.2, y: 0.66, need: /coffre|malle|tiroir|commode|armoire|placard/, plus: /\bsur\b/ },
  { id: 'doorRight', piece: 'door', x: 2.06, z: -2.1, y: 0, need: door, plus: /droit/ },
  { id: 'knob', piece: 'door', x: 0.62, z: -2.6, y: 0.98, hang: true, need: /poignee|loquet|serrure/, plus: /accroch|pend/ },
  { id: 'doorLeft', piece: 'door', x: 0, z: -1.95, y: 0, need: door, plus: /gauche|derriere/ },
  { id: 'doorIn', piece: 'door', x: 1.1, z: -1.35, y: 0, need: door, plus: /cote|pres|devant/ },
  { id: 'wallFoot', piece: 'wall', x: -0.85, z: -2.3, y: 0, need: /\bmurs?\b/, plus: /\bfond\b/ },
  { id: 'partition', piece: 'partition', x: 3.2, z: -0.75, y: 0, need: wall, plus: /\bpied|contre|long|\bbas\b/ },
  { id: 'beam', piece: 'wall', x: 0.28, z: -2.5, y: 1.72, hang: true, need: /plafond|poutre|solive/, plus: /pend|accroch/ },
  { id: 'cornerLeft', piece: 'floor', x: -3.15, z: 2.25, y: 0, need: /\bcoin|angle|recoin/, plus: /gauche/ },
  { id: 'cornerRight', piece: 'floor', x: 3.1, z: 2.2, y: 0, need: /\bcoin|angle|recoin/, plus: /droit/ },
  { id: 'rug', piece: 'floor', x: -0.75, z: 0.75, y: 0, need: /tapis|natte|milieu|centre|\bsol\b|par terre|parquet|plancher/, plus: /milieu|centre/ },
]
// Free corners for words nobody planned.
const spare = [
  { x: 1.95, z: 1.9 }, { x: -1.5, z: 2.2 }, { x: 2.1, z: 0.45 }, { x: -0.55, z: -1.15 }, { x: 0.3, z: 2.2 }, { x: 3.1, z: 0.85 }, { x: -3.15, z: 2.25 }, { x: 3.1, z: 2.2 },
  { x: -1.75, z: 1.15 }, { x: 0.1, z: -2.1 }, { x: 2.06, z: -2.1 }, { x: 1.1, z: -1.35 }, { x: -0.75, z: 0.75 }, { x: 1.1, z: 2.35 }, { x: -2.3, z: 2.35 }, { x: 2.5, z: 2.4 },
].map((p, i) => ({ id: 'spare' + i, piece: 'floor', y: 0, spare: true, ...p }))

function score(text, a) {
  const t = plain(text)
  if (!a.need.test(t) || a.not?.test(t)) return 0
  // A place named first counts more: « par terre, côté porte » still means the door.
  return 2 + (a.plus.test(t) ? 3 : 0) - (a.id === 'rug' && !a.plus.test(t) ? 1.5 : 0) - (wall.test(t) && a.piece !== 'partition' && a.id !== 'wallFoot' ? 1 : 0)
}
// One distinct place for each text, whatever the list.
export function places(texts) {
  const pairs = texts.flatMap((text, i) => anchors.map((a, k) => ({ i, a, k, s: score(text, a) }))).filter((p) => p.s > 0)
  pairs.sort((p, q) => q.s - p.s || p.i - q.i || p.k - q.k)
  const out = texts.map(() => null), used = []
  for (const { i, a } of pairs) if (!out[i] && !used.includes(a)) used.push((out[i] = a))
  for (let i = 0; i < out.length; i++) {
    if (out[i]) continue
    const free = [...spare, ...anchors.filter((a) => a.y === 0)].filter((a) => !used.includes(a))
    const roomy = free.find((a) => used.every((u) => gap(u, a) > 0.85)) ?? free.find((a) => used.every((u) => gap(u, a) > 0.45))
    // Past every corner of the room, a row along its open side.
    const n = used.length
    used.push((out[i] = roomy ?? { id: 'row' + n, piece: 'floor', y: 0, spare: true, x: -3.2 + ((n * 0.71) % 6.4), z: 2.9 + 0.45 * (n % 3) }))
  }
  return out.map((a, i) => ({ id: a.id, piece: a.piece, x: a.x, z: a.z, y: a.y, hang: !!a.hang, spare: !!a.spare, text: texts[i] }))
}

// What nobody can stand on, nor look through. [x0, x1, z0, z1]
export const solid = [[-3.46, -2.04, -1.62, 0.84], [0.14, 1.46, -0.12, 0.72], [2.3, 3.42, -2.75, -1.98], [-3.6, 3.6, -3.4, -2.42], [3.4, 3.6, -2.8, 0.4], [-3.6, -3.4, -2.75, 1.4]]
const inside = (x, z, m) => solid.some(([a, b, c, d]) => x > a - m && x < b + m && z > c - m && z < d + m)
// Where to stand to touch an object at q, and where to look from: beside it, never
// on it, and never with the back of a head between the picture and the hands.
export function stance(q, hero, height = 0, others = []) {
  let best = null
  for (const r of [0.78, 0.92, 1.1, 1.3]) for (let i = 0; i < 16; i++) {
    const a = i * 0.3927, x = q.x + r * Math.sin(a), z = q.z + r * Math.cos(a)
    if (inside(x, z, 0.2) || others.some((o) => Math.hypot(o.x - x, o.z - z) < 0.48)) continue
    for (const side of [1, -1]) {
      // Square to both of them, then a step towards the open side of the room.
      const b = a + side * 1.35, far = height > 0.9 ? 3.1 : 2.9, mx = (q.x + x) / 2, mz = (q.z + z) / 2, ex = mx + far * Math.sin(b), ez = mz + far * Math.cos(b)
      if (ez < -1.9 || (Math.abs(ex - 3.5) < 0.5 && ez < 0.7) || (ex > 3.5) !== (q.x > 3.5) && ez < 0.6) continue
      const cost = r * 1.4 + 0.25 * Math.hypot(hero.x - x, hero.z - z) - 0.35 * ez + (inside(ex, ez, 0) ? 0.8 : 0)
      if (!best || cost < best.cost) best = { cost, x, z, eye: [ex, ez, 1.5], to: [mx, mz, height > 0.9 ? 1.25 : 0.78], fov: height > 0.9 ? 42 : 46 }
    }
  }
  return best ?? { x: q.x, z: q.z + 0.9, eye: [q.x + 2.4, q.z + 2.6, 1.6], to: [q.x, q.z + 0.4, 0.8], fov: 48 }
}

// Every twist changes numbers that the player feels, never only the decor.
const plainRules = {
  shift: 0, sight: 14, shower: null, toll: 0,
  forget: 15, buried: false, piles: 0, drift: 0, quake: 0,
  band: [1.9, 6.2], flame: 30,
}
const changes = {
  vent: { shift: 2.4, flame: 25 },
  sable: { buried: true },
  feuilles: { piles: 3 },
  eboulement: { quake: 18 },
  brume: { sight: 3.7, band: [1.5, 4.3] },
  pluie: { shower: [5.6, 3], flame: 23 },
  crue: { drift: 0.75, forget: 12 },
  tour: { toll: 10 },
}
export const rulesFor = ({ twist } = {}) => ({ ...plainRules, ...changes[twist] })

// Who whispers, and together with whom. n true memories, two of the neighbour's.
// A long list travels in packs, so that five voices at most carry the truth.
export function whispers(n) {
  const voices = Math.min(5, n), packs = Array.from({ length: voices }, () => [])
  for (let i = 0; i < n; i++) packs[i % voices].push(i)
  const truth = packs.map((objects) => ({ objects })), waves = [[truth[0]], [truth[1]], [truth[2], { lie: 0 }], [...truth.slice(3), { lie: 1 }]]
  return waves.filter((w) => w.length && w[0])
}
// 0 to 1: how clean a voice is at distance d from where it is best heard.
export const tune = (d, best) => Math.exp(-(((d - best) / 1.05) ** 2))
// Two voices at once: turning your back to one of them silences it.
export const covered = (d, facing) => between(1.25 - d / 9, 0, 1) * between((facing + 0.15) / 0.6, 0, 1)

const noise = 'aeiourstlnm·~-'
// The sentence itself is the tuning needle: letters settle as the voice clears.
export function blur(text, clear, kept, tick) {
  let i = 0
  const lock = Math.floor(text.length * kept)
  return [...text].map((c) => {
    i++
    if (i <= lock || !/\p{L}/u.test(c)) return c
    const h = (Math.imul(i * 7919 + tick * 104729, 2654435761) >>> 0) / 4294967296
    return h < clear ** 1.5 ? c : noise[Math.floor(h * 997) % noise.length]
  }).join('')
}

// The last hour: what the echo does, and which lines it says where.
export const hour = ['walk', 'mime', 'fork', 'wary', 'fork', 'mirror', 'leave']
const speaking = [0, 1, 3, 4, 6]
export function script(lines) {
  const beats = hour.map((kind) => ({ kind, lines: [] })), n = lines.length
  lines.forEach((l, i) => beats[speaking[n === 1 ? 4 : Math.round((i * 4) / (n - 1))]].lines.push(l))
  return beats
}
// Two forks: the object to fetch, and a wrong place far enough to be told apart.
export function forks(spots, luck) {
  const order = luck.shuffle(spots.map((_, i) => i))
  return order.slice(0, 2).map((i) => {
    const far = spots.map((p, k) => ({ k, d: gap(p, spots[i]) })).filter((q) => q.k !== i).sort((a, b) => b.d - a.d)
    return { object: i, wrong: far[Math.min(1, far.length - 1)].k }
  })
}

// The name in pieces a hand can carry: letters, words, or bits of a long word.
export function pieces(name) {
  const words = String(name).normalize('NFC').trim().split(/\s+/), all = [...words.join('')]
  if (all.length <= 7) return all
  if (words.length > 2 && words.length <= 7) return words
  const size = Math.ceil(all.length / 6)
  return words.flatMap((w) => {
    const letters = [...w], count = Math.max(1, Math.round(letters.length / size)), out = []
    for (let i = 0; i < count; i++) out.push(letters.slice(Math.round((i * letters.length) / count), Math.round(((i + 1) * letters.length) / count)).join(''))
    return out
  })
}
// Pieces that drift among the right ones: the neighbour mixes in her own name.
export function strangers(list, other) {
  const mine = new Set(list.map((p) => plain(p))), out = []
  for (const c of other) if (!mine.has(plain(c)) && !out.includes(c)) out.push(c)
  return out.slice(0, list.length < 5 ? 2 : 1)
}
export const swaps = (n) => between(7 - n, 2, 4)
// How loud: a murmur, a voice, the whole street.
export const breaths = [[0.24, 0.44], [0.5, 0.67], [0.79, 0.93]]

// Slips are counted by every phase in run.slips.
export const medals = ({ slips = 0, failures = 0 }) => (slips <= 3 && !failures ? 3 : slips <= 10 && failures <= 2 ? 2 : 1)
