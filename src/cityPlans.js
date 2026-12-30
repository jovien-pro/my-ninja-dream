import { sites } from './geography.js'
const { abs, PI, sin, cos, hypot, atan2, round, min, max } = Math
const TAU = 2 * PI
export const stride = 76
export const first = 281
const plans = new Map()
const hub = {
  konoha: 'Konoha historique',
  suna: 'Palais du Kazekage',
  kumo: 'Siège du Raikage',
  kiri: 'Palais du Mizukage',
  iwa: 'Siège du Tsuchikage',
  ame: 'Grand réservoir',
  taki: 'L’arbre de Taki',
  kusa: 'Bourg des herbes',
  oto: 'Sanctuaire du Son',
  newleaf: 'Ligne du Tonnerre',
}
// Positions of the focal plazas in the city plan, measured in bands and
// degrees clockwise from south. The outer districts are interpretations.
const capitals = {
  konoha: [
    20,
    [
      [3, 86, 'Académie ninja', 'school'],
      [8, 66, 'Domaine Hyûga', 'court'],
      [14, 96, 'Quartier Uchiwa', 'fan'],
      [17, 75, 'Sanctuaire de la forêt', 'shrine'],
      [4, -80, 'Hôpital de Konoha', 'hospital'],
      [9, -103, 'Marché aux fleurs', 'bazaar'],
      [12, -70, 'Quartier des bains', 'bath'],
      [16, -92, 'Stade des épreuves', 'arena'],
    ],
  ],
  suna: [
    19,
    [
      [3, 54, 'Souk des étoffes', 'bazaar'],
      [7, 109, 'Ateliers de marionnettes', 'artisan'],
      [12, 165, 'Observatoire du vent', 'mill'],
      [15, -130, 'Grande citerne', 'cistern'],
      [7, -60, 'Hôpital du Sable', 'hospital'],
      [16, -22, 'Porte du défilé', 'gate'],
    ],
  ],
  kumo: [
    21,
    [
      [3, -41, 'Hall des missions', 'court'],
      [9, 15, 'Belvédère des Nuages', 'sky'],
      [15, 102, 'Temple de la Foudre', 'shrine'],
      [12, -107, 'Arène des sommets', 'arena'],
      [5, 147, 'Académie de Kumo', 'school'],
      [18, -165, 'Tour des orages', 'sky'],
    ],
  ],
  iwa: [
    17,
    [
      [2, 65, 'Fours des potiers', 'kiln'],
      [7, 15, 'Terrasses des carriers', 'artisan'],
      [13, 117, 'Bastion de la Roche', 'gate'],
      [12, -142, 'Arène des gorges', 'arena'],
      [6, -84, 'Marché de la falaise', 'bazaar'],
      [13, -32, 'Grand fourneau', 'forge'],
    ],
  ],
  kiri: [
    20,
    [
      [3, 53, 'Marché aux poissons', 'fish'],
      [8, 98, 'Arsenal des sabreurs', 'forge'],
      [15, 145, 'Phare de la Brume', 'light'],
      [12, -114, 'Académie de Kiri', 'school'],
      [7, -44, 'Passe des lanternes', 'shrine'],
      [18, 12, 'Grands chantiers', 'crane'],
    ],
  ],
  ame: [
    17,
    [
      [3, 64, 'Stations de pompage', 'cistern'],
      [9, 137, 'Cheminées de la Pluie', 'forge'],
      [13, -158, 'Tour des canalisations', 'spire'],
      [12, -88, 'Passerelles des docks', 'crane'],
      [5, -21, 'Halles des ouvriers', 'bazaar'],
      [14, 6, 'Sanctuaire des écluses', 'shrine'],
    ],
  ],
}
const sets = {
  port: ['fish', 'crane', 'light', 'bazaar', 'cistern'],
  tea: ['mill', 'garden', 'bazaar', 'shrine'],
  forest: ['garden', 'shrine', 'school', 'court', 'bath'],
  grass: ['mill', 'garden', 'court', 'school'],
  spring: ['bath', 'garden', 'shrine', 'bazaar'],
  desert: ['mill', 'cistern', 'bazaar', 'gate'],
  suna: ['artisan', 'mill', 'cistern', 'bazaar'],
  stone: ['kiln', 'forge', 'gate', 'court', 'arena'],
  iron: ['forge', 'gate', 'school', 'court'],
  ame: ['spire', 'cistern', 'forge', 'crane'],
  modern: ['spire', 'school', 'hospital', 'bazaar', 'arena'],
  waterfall: ['cistern', 'shrine', 'garden', 'mill'],
  sound: ['gate', 'spire', 'shrine', 'court'],
  snow: ['bath', 'court', 'gate', 'shrine'],
  ruins: ['spire', 'gate', 'arena', 'kiln'],
}
const names = {
  mill: 'Moulins',
  garden: 'Jardins',
  court: 'Palais',
  school: 'École',
  bath: 'Sources',
  bazaar: 'Halles',
  cistern: 'Réservoirs',
  gate: 'Remparts',
  artisan: 'Ateliers',
  kiln: 'Poteries',
  forge: 'Forges',
  arena: 'Arènes',
  spire: 'Haute tour',
  crane: 'Docks',
  hospital: 'Dispensaire',
  shrine: 'Sanctuaire',
  light: 'Phare',
  fish: 'Marché du port',
}
const specific = {
  newleaf: ['Gare de l’Est', 'Grand centre commercial', 'Tour de la radio', 'Hôpital moderne'],
  taki: [
    'Moulin de la cascade',
    'Jardins de l’eau héroïque',
    'Pavillon de la source',
    'Sanctuaire du grand arbre',
  ],
  oto: ['Bastion du Son', 'Tour de guet', 'Sanctuaire des échos', 'Domaine des expériences'],
  kusa: ['Moulins des rizières', 'Jardins des bambous', 'Pavillon de l’Herbe', 'École des messagers'],
  yuga: ['Thermes de Yu', 'Jardin des érables', 'Temple des voyageurs', 'Halles des pèlerins'],
  hoshi: ['Jardin de l’étoile', 'Sanctuaire de la météorite', 'École de Hoshi', 'Domaine des anciens'],
  takumi: ['Forges des maîtres', 'Porte de l’acier', 'École des armuriers', 'Maison des artisans'],
  samurai: ['Forges des samouraïs', 'Porte des Trois Loups', 'École du sabre', 'Pavillon du Fer'],
  jomae: ['Forges des serrures', 'Porte des Clefs', 'École du renseignement', 'Résidence fortifiée'],
  ryuran: ['Tour des mille terrasses', 'Porte de Rôran', 'Arène du désert', 'Fours de brique'],
}
const families = {
  newleaf: ['crane', 'bazaar', 'spire', 'hospital'],
  taki: ['mill', 'garden', 'cistern', 'shrine'],
}
const titles = [
  'des saules',
  'de la colline',
  'du levant',
  'des voyageurs',
  'des anciens',
  'de la lune',
  'des lanternes',
  'des pétales',
  'du couchant',
  'du vieux bourg',
  'des sept vents',
  'du gué',
]
export function random2(i, j) {
  let t = Math.imul(i, 73471) ^ Math.imul(j, 0xa0e9193d)
  t = Math.imul(t ^ (t >>> 16), 0x7feb352d)
  t = Math.imul(t ^ (t >>> 15), 0x846ca68b)
  return ((t ^ (t >>> 16)) >>> 0) / 4294967296
}
function layout(site) {
  const { id, style } = site,
    seed = Math.floor(random2(site.x + 91, site.z + 26) * 16777215)
  const dice = (k) => random2(seed, k)
  const cap = capitals[id]
  const named =
    site.description.startsWith('Le village caché') ||
    specific[id] ||
    ['capital', 'redaku', 'yuki', 'tanzaku', 'moonport', 'shimo', 'blackmarket'].includes(id)
  let count = cap ? cap[0] : named ? 9 + Math.floor(dice(1) * 5) : 4 + Math.floor(dice(1) * 6)
  if (id === 'newleaf') count = 6
  if (id === 'taki') count = 5
  const plan = {
    site,
    seed,
    count,
    phase: dice(12) * TAU,
    wave: 2 + Math.floor(4 * dice(22)),
    aspect: id === 'konoha' ? 0.84 : 0.88 + 0.16 * dice(98),
    spokes: 6 + Math.floor(9 * dice(73)),
    style,
    radius: first + (count - 0.46) * stride,
    wet: ['kiri', 'ame', 'port', 'waterfall'].includes(style),
  }
  const center = { name: hub[id] || 'Cœur du bourg', x: 0, z: 16, kind: 'center', i: -1 }
  const districts = [center]
  if (cap)
    for (const [i, degrees, name, kind] of cap[1])
      districts.push({ ...address(plan, i, (degrees * PI) / 180), name, kind })
  else {
    const types = families[id] || sets[style] || sets.forest
    const n = named ? 4 : 3
    for (let j = 0; j < n; j++) {
      const kind = types[(j + (specific[id] ? 0 : seed)) % types.length]
      const slot = round((count - 1) * (0.18 + 0.76 * dice(j + 15)))
      const p = address(plan, slot, plan.phase + (j * TAU) / n + 0.48 * dice(j + 4))
      const name = specific[id]?.[j] || names[kind] + ' ' + titles[(seed + j * 5) % titles.length]
      districts.push({ ...p, name, kind })
    }
  }
  if (id === 'iwa')
    districts.push({
      name: 'Rue des caravanes',
      kind: 'caravan',
      i: 0,
      x: caravan(96),
      z: 96,
      yaw: 3.123,
      pitch: 0.016,
    })
  plan.districts = districts
  return plan
}
export function cityPlan(site) {
  if (!site || site.kind === 'landmark') return null
  if (!plans.has(site.id)) plans.set(site.id, layout(site))
  return plans.get(site.id)
}
// Curvilinear streets wind around the town's topography, with an independent
// turn and spacing for each settlement. Same coordinates in map and scene.
function ripple(p, a) {
  return 1 + 0.067 * sin(p.wave * a + p.phase) + 0.039 * sin(7 * a - p.phase) + 0.021 * cos(11 * a + p.phase)
}
export function point(p, r, a) {
  const d = r * ripple(p, a)
  return { x: d * sin(a), z: d * cos(a) * p.aspect }
}
function address(p, i, a) {
  const r = first + i * stride
  const { x, z } = point(p, r, a),
    next = point(p, r, a + 0.001)
  const angle = Math.atan2(-(next.z - z), next.x - x)
  const yaw = angle + (i % 2 === 0 ? PI : 0)
  return { x, z, r, i, a, yaw, tx: x - 25 * sin(yaw), tz: z - 25 * cos(yaw) }
}
export function edge(p, x, z) {
  if (!p) return Infinity
  const zz = z / p.aspect
  let sd = hypot(x, zz) / ripple(p, atan2(x, zz)) - p.radius
  if (p.style === 'leaf') {
    // The historic wall opens onto a valley which divides the two lower
    // quarters. Leave the southern forest road and the Hokage rock clear.
    const apron = Math.exp(-((x / 485) ** 2))
    sd = max(
      sd,
      z - 940 + 473 * Math.exp(-(((x + 1420) / 430) ** 2)),
      z - (x > 0 ? 910 : 673) + (x > 0 ? 692 : 453) * apron + 39 * sin(x / 191),
      -z - 1120 + 973 * apron + 46 * sin(x / 122),
    )
  }
  return sd
}
export function ward(p, x, z) {
  let best,
    score = Infinity
  for (const d of p.districts) {
    const n = (d.x - x) ** 2 + (d.z - z) ** 2
    if (n < score) {
      score = n
      best = d
    }
  }
  return best
}
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
// An inhabited pass leaves the market, bends around the kilns and
// meets the caravan track on the first high terrace.
export function caravan(z) {
  return ease((z - 90) / 51) * (6.6 * sin((z - 94) * 0.052) + 2.4 * cos(z * 0.068))
}
export function elevation(p, x, z) {
  if (p.wet || p.style === 'leaf') return 0
  if (p.style === 'iwa') {
    // Low alluvial fans against the town, then a stepped trough. The
    // main passage has a gentler grade than the surrounding scree.
    const d = hypot(x, z),
      g = ease((d - 191) / 182)
    const cut = ease((abs(x - caravan(z)) - 4) / 61)
    const shelf =
      26 +
      11 * sin(0.008 * x + p.phase) +
      7 * cos(0.014 * z) +
      4 * sin(0.022 * (x + z)) +
      4 * sin(x * 0.039) * cos(z * 0.031)
    const apron = ease((z - 101) / 87)
    const fan =
      apron * (4.4 + cut * (7.2 + 3.4 * sin(x * 0.046 + z * 0.016) + 1.72 * cos(z * 0.09))) +
      ease((z - 160 + 14 * cos(x * 0.031)) / 62) * (2.2 + 4 * cut)
    return fan * (1 - g) + g * shelf
  }
  const strength = p.style === 'kumo' ? 1 : p.style === 'stone' ? 0.55 : 0.158
  const d = hypot(x, z),
    f = max(0, min(1, (d - 214) / 313))
  return (
    strength *
    f *
    f *
    (3 - 2 * f) *
    (41 + 20 * sin(0.006 * x + p.phase) + 13 * cos(0.01 * z) + 15 * sin(0.005 * (x + z)))
  )
}
export function street(p, x, z) {
  const zz = z / p.aspect,
    a = atan2(x, zz),
    r = hypot(x, zz) / ripple(p, a)
  const band = (r - first) / stride,
    cross = (abs(sin((a + p.phase + 0.148 * sin(0.005 * r + p.phase)) * p.spokes * 0.5)) * r * 2) / p.spokes
  const lane = abs(band - max(0, round(band))) * stride
  return {
    gap:
      p.style === 'iwa' && z > 85
        ? min(
            lane,
            max(cross, 227 - r),
            max(abs(x - caravan(z)), z - 308),
            max(abs(x) - 106, min(abs(z - 151 - 8 * sin(x * 0.033)), abs(z - 209 - 9 * cos(x * 0.038)))),
          )
        : min(lane, cross),
    canal:
      p.wet &&
      r > 225 &&
      lane > 24 &&
      cross > 7 &&
      sin(p.phase + round(band) * 2 + a * 3) > (p.style === 'ame' ? -0.68 : -0.17),
  }
}
export const cities = sites.filter((s) => s.kind !== 'landmark').map(cityPlan)

// Pedestrian circuits follow the current curved street. The endpoints
// are fixed in the world so that stopping or turning does not drag people.
export function footpath(p, x, z) {
  const a = atan2(x, z / p.aspect),
    r = hypot(x, z / p.aspect) / ripple(p, a)
  const band = min(p.count - 1, max(0, round((r - first) / stride)))
  const radius = first + band * stride
  const delta = point(p, radius, a + 0.001),
    anchor = point(p, radius, a)
  const len = 1000 * hypot(delta.x - anchor.x, delta.z - anchor.z)
  const theta = a + (0.5 * PI) / len
  return {
    x: anchor.x,
    z: anchor.z,
    position(lateral, along) {
      const t = theta + (along - 36) / len
      const { x, z } = point(p, radius, t),
        q = point(p, radius, t + 0.001)
      const yaw = atan2(q.x - x, q.z - z)
      return { x: x + cos(yaw) * lateral, z: z - sin(yaw) * lateral, yaw }
    },
  }
}
