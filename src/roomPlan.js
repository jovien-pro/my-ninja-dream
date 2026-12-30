import { PI, clamp } from './geo.js'

// Annex, two connecting rooms and (in taller buildings) the top floor.
const plans = {
  home: ['kitchen', 'bedroom', 'bath'],
  ramen: ['kitchen', 'parlour', 'bedroom', 'tea'],
  tea: ['kitchen', 'music', 'parlour', 'garden'],
  shop: ['weaving', 'study', 'bedroom', 'home'],
  inn: ['kitchen', 'bedroom', 'bath', 'home'],
  garden: ['herbs', 'music', 'parlour'],
  library: ['study', 'archive', 'music', 'garden'],
  dojo: ['armory', 'bath', 'study', 'garden'],
  clinic: ['herbs', 'archive', 'bedroom', 'library'],
  office: ['study', 'archive', 'armory', 'library'],
  academy: ['armory', 'study', 'music', 'dojo'],
  forge: ['armory', 'study', 'bedroom'],
}
export const roomLabels = {
  kitchen: 'Cuisine',
  bedroom: 'Chambre',
  bath: 'Bains',
  study: 'Cabinet de travail',
  herbs: 'Herboristerie',
  weaving: 'Atelier de tissage',
  music: 'Salon de musique',
  armory: 'Armurerie',
  parlour: 'Salon de thé',
  archive: 'Archives',
  home: 'Suite privée',
  garden: 'Jardin suspendu',
  library: 'Bibliothèque',
  tea: 'Salon de thé',
  dojo: 'Dōjō',
  vestibule: 'Entrée',
  landing: 'Palier',
  gallery: 'Galerie',
  attic: 'Palier',
  steps: 'Escalier',
}

export function buildingPlan({ kind, seed, name }) {
  const [annex, left, right, loft] = plans[kind]
  const tall =
    !!loft &&
    (name === 'Ramen Ichiraku' ||
      ['office', 'inn', 'library', 'clinic', 'academy'].includes(kind) ||
      !!(seed & 16))
  const zones = []
  function add(id, style, x, floor, z, w, d, turn = 0) {
    zones.push({ id, style, label: roomLabels[style], x, y: floor * 5, z, w, d, turn, floor })
  }
  add('main', kind, 0, 0, 0, 6, 6)
  add('annex', annex, -10, 0, 9, 3, 4, PI / 2)
  add('vestibule', 'vestibule', 2, 0, 9, 8, 3)
  add('east', 'steps', 8, 0, 2, 2, 4)
  add('landing', 'landing', tall ? 0 : 2, 1, -4, tall ? 10 : 8, 2)
  add('westRoom', seed & 8 ? right : left, -3, 1, 2, 3, 4)
  add('eastRoom', seed & 8 ? left : right, 3, 1, 2, 3, 4)
  add('gallery', 'gallery', 0, 1, 9, 6, 3)
  if (tall) {
    add('west', 'steps', -8, 1, 2, 2, 4, PI)
    add('attic', 'attic', -2, 2, 9, 8, 3)
    add('loft', loft, 0, 2, 0, 6, 6)
  }
  const flights = zones.filter((r) => r.style === 'steps')
  // Only the two stairwells change height. Both ends are flush with the
  // adjacent slabs. The treads support the feet, the slope guides the camera.
  function flight(x, z) {
    if (z < -2 || z > 6) return
    if (x >= 6 && x <= 10) return flights[0]
    if (x <= -6 && x >= -10) return flights[1]
  }
  function ground(x, z, feet, stepped = false) {
    const stair = flight(x, z)
    if (!stair) return Math.round(feet / 5) * 5
    const t = clamp((stair.floor ? z + 2 : 6 - z) / 8)
    return stair.y + (stepped ? Math.ceil(t * 25) * 0.2 : t * 5)
  }
  function locate(p) {
    return (
      flight(p.x, p.z) ||
      zones.find(
        (r) =>
          r.style !== 'steps' &&
          Math.abs(p.y - r.y) < 0.1 &&
          Math.abs(p.x - r.x) <= (r.turn ? r.d : r.w) + 0.001 &&
          Math.abs(p.z - r.z) <= (r.turn ? r.w : r.d) + 0.001,
      )
    )
  }
  return { zones, tall, ground, locate, flight }
}

// Wall openings in the local coordinates of each space, as centre and half-width.
// The renderer, the collision volumes and the floor plan use the same cuts.
export function openings({ id, x }, tall) {
  switch (id) {
    case 'loft':
    case 'main':
      return { s: [[0, 3.05]] }
    case 'annex':
      return { s: [[0, 1.42]] }
    case 'westRoom':
    case 'eastRoom':
      return { n: [[0, 1.42]], s: [[0, 1.42]] }
    case 'gallery':
      return {
        n: [
          [-3, 1.42],
          [3, 1.42],
        ],
      }
    case 'vestibule':
      return {
        n: [
          [-x, 3.05],
          [8 - x, 1.86],
        ],
        w: [[0, 1.42]],
      }
    case 'attic':
      return {
        n: [
          [-8 - x, 1.86],
          [-x, 3.05],
        ],
      }
    case 'landing':
      return { s: [...(tall ? [[-8 - x, 1.86]] : []), [-3 - x, 1.42], [3 - x, 1.42], [8 - x, 1.86]] }
    case 'east':
    case 'west':
      return { n: [[0, 2]], s: [[0, 2]] }
  }
}

export function partitions(zone, tall, wall) {
  const edges = openings(zone, tall)
  for (const [side, length] of [
    ['n', zone.w],
    ['s', zone.w],
    ['e', zone.d],
    ['w', zone.d],
  ]) {
    let edge = -length
    for (const [x, r] of edges[side] || []) {
      if (x - r > edge + 0.01) wall(side, edge, x - r, false)
      wall(side, x - r, x + r, true)
      edge = x + r
    }
    if (edge < length - 0.01) wall(side, edge, length, false)
  }
}

// Axis-aligned footprints are half extents, in metres above the street level.
export function toWorld(room, { x, z, w, d, h, bottom = 0 }) {
  const c = Math.round(Math.cos(room.turn)),
    s = Math.round(Math.sin(room.turn))
  return {
    x: room.x + x * c + z * s,
    z: room.z + z * c - x * s,
    w: s ? d : w,
    d: s ? w : d,
    bottom: room.y + bottom,
    h: room.y + h,
  }
}
