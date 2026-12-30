import { cityPlan, street, elevation, edge } from './cityPlans.js'
import { coasts, lands, sites, roads, rivers } from './geography.js'
import { clamp, mix } from './geo.js'

const { floor, abs, min, max, sqrt } = Math
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
export function hash(x, z) {
  let h = Math.imul(x, 0x1f1f1f1f) ^ Math.imul(z, 0x325d7293) ^ 3381879
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d)
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
export function noise(x, z, span) {
  const i = floor((x /= span)),
    j = floor((z /= span)),
    s = smooth(x - i),
    t = smooth(z - j)
  return mix(mix(hash(i, j), hash(i + 1, j), s), mix(hash(i, j + 1), hash(i + 1, j + 1), s), t)
}
const segments = (points, loop) =>
  points.slice(loop ? 0 : 1).map(([x, z], i) => {
    const [u, v] = points[loop ? (i + points.length - 1) % points.length : i]
    return { x, z, dx: u - x, dz: v - z, k: 1 / ((u - x) ** 2 + (v - z) ** 2 || 1) }
  })
const waterline = coasts.flatMap((c) => segments(c, true))
const streams = rivers.flatMap((r) => segments(r, false))
// A road section can affect only its own cells and their direct neighbours.
// Build this index once rather than scanning the network on every tile load.
const network = new Map()
for (const path of roads)
  for (const e of segments(path, false)) {
    e.length = 1 / sqrt(e.k)
    e.bend =
      e.length > 104 && !(e.x === 0 && e.z === 940 && e.dz === -940 && e.dx === 0)
        ? Math.min(1, e.length / 274)
        : 0
    e.phase = hash(e.x, e.z) * 6.283
    e.nx = e.dz / e.length
    e.nz = -e.dx / e.length
    const left = floor((e.x + min(0, e.dx) - 146) / 2048),
      right = floor((e.x + max(0, e.dx) + 146) / 2048)
    const north = floor((e.z + min(0, e.dz) - 146) / 2048),
      south = floor((e.z + max(0, e.dz) + 146) / 2048)
    for (let i = left; i <= right; i++)
      for (let j = north; j <= south; j++) {
        const id = i * 8192 + j
        if (!network.has(id)) network.set(id, [])
        network.get(id).push(e)
      }
  }
const borders = lands.map((l) => ({ ...l, edges: segments(l.points, true) }))
function inside(x, z, edges) {
  let inPoly = false
  for (const e of edges)
    if (
      z >= Math.min(e.z, e.z + e.dz) &&
      z < Math.max(e.z, e.z + e.dz) &&
      x < e.x + (e.dx * (z - e.z)) / e.dz
    )
      inPoly = !inPoly
  return inPoly
}
const islands = coasts.map((c) => segments(c, true))
export const onLand = (x, z) => islands.some((edges) => inside(x, z, edges))
export function nearest(x, z, list = sites) {
  let best = Infinity,
    what
  for (const s of list) {
    const q = (s.x - x) ** 2 + (s.z - z) ** 2
    if (q < best) {
      best = q
      what = s
    }
  }
  return what
}
export const ocean = { id: 'ocean', name: 'Haute mer', kanji: '海', biome: 'ocean' }
export function country(x, z) {
  if (!onLand(x, z)) return ocean
  const matches = borders.filter((l) => inside(x, z, l.edges))
  return nearest(x, z, matches.length ? matches : lands)
}
export function lineDistance(x, z, e) {
  const xx = x - e.x,
    zz = z - e.z,
    f = clamp((xx * e.dx + zz * e.dz) * e.k)
  return (xx - f * e.dx) ** 2 + (zz - f * e.dz) ** 2
}
// Both the geometry sampler and roadside props use this offset. The
// derivatives vanish at the endpoints so junctions cannot drift apart.
export function bend(e, t) {
  if (!e.bend) return 0
  const f = smooth(Math.min(t, e.length - t) / 66)
  return (
    f *
    e.bend *
    (8.4 * Math.sin(t * 0.022 + e.phase) +
      3.6 * Math.cos(t * 0.052 + e.phase * 2) +
      1.4 * Math.sin(t * 0.108 + e.phase))
  )
}
function roadGap(x, z, edges) {
  let d = 40 * 40
  for (const e of edges) {
    const u = x - e.x,
      v = z - e.z
    const side = u * e.nx + v * e.nz
    if (abs(side) > 54) continue
    const t = v * e.nx - u * e.nz
    if (t < 0) d = min(d, u * u + v * v)
    else if (t > e.length) d = min(d, (u - e.dx) ** 2 + (v - e.dz) ** 2)
    else d = min(d, (side - bend(e, t)) ** 2)
  }
  return sqrt(d)
}
// In metres from the designed set, not just from the centre of its map
// marker. Geology and vegetation can overlap the set by different amounts.
const reserves = {
  bridge: 160,
  turtle: 156,
  forest: 131,
  shrine: 96,
  garden: 78,
  arena: 91,
  fort: 112,
  temple: 105,
  tower: 109,
  ruins: 111,
  crater: 114,
  train: 110,
  battle: 132,
  snow: 113,
}
export function approachGap(style, x, z, d) {
  if (style === 'valley' || style === 'falls' || style === 'waterfall' || style === 'statue')
    return max(abs(x) - 111, z - 73, -z - 112)
  if (style === 'bridge') return max(abs(x) - 153, z - 95, -z - 154)
  return d - (reserves[style] || 126)
}
function lineGap(x, z, edges, r) {
  let d = r * r
  for (const e of edges) d = min(d, lineDistance(x, z, e))
  return sqrt(d)
}
// Keep edge queries local even on a multi-million-metre coastline. No map of
// the whole continent is resident in RAM. The oldest search cells expire.
const cells = new Map()
function area(x, z) {
  const i = floor(x / 2048),
    j = floor(z / 2048),
    k = i * 8192 + j
  let a = cells.get(k)
  if (!a) {
    const u = i * 2048 + 1024,
      v = j * 2048 + 1024,
      region = country(u, v)
    a = {
      region,
      rivers: streams.filter((e) => lineDistance(u, v, e) < 1630 ** 2),
      roads: network.get(k) || [],
      shore: waterline.filter((e) => lineDistance(u, v, e) < 4600 ** 2),
      sites: sites.filter((s) => (u - s.x) ** 2 + (v - s.z) ** 2 < 4550 ** 2),
    }
    if (cells.size > 255) cells.delete(cells.keys().next().value)
    cells.set(k, a)
  }
  return a
}
export const palette = {
  forest: [0x738144, 0x9ca85e, 0x746e54, 1.05, 1],
  desert: [0xd29855, 0xf5c685, 0x985e3a, 0.91, 0],
  alpine: [0x968268, 0xbaa084, 0x756252, 2.4, 0.172],
  cloud: [0x789366, 0xa8aa83, 0x6e7686, 2.84, 0.32],
  mist: [0x4c755c, 0x7a9b70, 0x496576, 1.53, 0.81],
  snow: [0xdfecf3, 0xfcfaff, 0x97a8be, 2.28, 0.306],
  jungle: [0x496534, 0x829e42, 0x605942, 1.25, 1.41],
  plains: [0x92a74d, 0xc0ba65, 0x8c845e, 0.38, 0.32],
  coast: [0xbcad73, 0xefda9b, 0x887453, 0.56, 0.47],
  rain: [0x46584f, 0x758770, 0x475462, 0.85, 0.39],
  marsh: [0x646e49, 0x8f9b57, 0x566451, 0.427, 0.84],
  volcanic: [0x915e46, 0xb49769, 0x615248, 1.77, 0.31],
  ocean: [0x32758a, 0x338c94, 0x205d84, 0, 0],
}
function base(x, z, m) {
  const hills =
    noise(x + 1846, z, 390) * 0.59 +
    noise(x, z - 310, 170) * 0.26 +
    noise(x - 231, z, 73) * 0.103 +
    noise(x, z + 77, 28) * 0.047
  const ridge = 1 - abs(noise(x, z, 1085) * 2 - 1)
  return (
    9 + noise(x, z, 7287) * 188 + m * (26 + ridge ** 3 * 108 + noise(x - 478, z, 2049) * 211 + hills * 85)
  )
}
for (const s of sites) {
  const region = lands.find((l) => l.id === s.country)
  const shore = lineGap(s.x, s.z, area(s.x, s.z).shore, 2900)
  s.elevation = base(s.x, s.z, palette[region.biome][3]) * smooth(shore / 2700)
}
// Project across the *curved* road normal, keeping the uphill component
// of the trail intact. At segment boundaries both projections converge
// smoothly on the shared node. At forks the beds share an elevation.
function roadBed(x, z, edges, h) {
  let total = 0,
    sum = 0
  for (const e of edges) {
    const u = x - e.x,
      v = z - e.z
    const along = v * e.nx - u * e.nz,
      side = u * e.nx + v * e.nz
    if (Math.abs(side) > 35 || along < -21 || along > e.length + 21) continue
    let t = max(0, min(along, e.length))
    const offset = side - bend(e, t)
    const squared = offset * offset + (t - along) ** 2
    if (squared >= 441) continue
    const tangent = 0.5 * (bend(e, t + 1) - bend(e, t - 1))
    t = max(0, min(t + (offset * tangent) / (1 + tangent * tangent), e.length))
    const k = min(7, e.length * 0.32)
    if (t < k) t *= 1 - (1 - t / k) ** 2
    else if (t > e.length - k) t += (e.length - t) * (1 - (e.length - t) / k) ** 2
    const drift = bend(e, t)
    const axis = profile(e.x - t * e.nz + drift * e.nx, e.z + t * e.nx + drift * e.nz, false)
    const w = (1 - squared / 441) ** 2 / (6 + squared)
    sum += axis.height * w
    total += w
  }
  return total ? sum / total : h
}
export function sample(x, z) {
  return profile(x, z, true)
}
function profile(x, z, grade) {
  const a = area(x, z)
  const shore = lineGap(x, z, a.shore, 2900)
  const sea = shore < 1510 ? !onLand(x, z) : a.region === ocean
  if (sea) return { height: 0, road: 999, biome: 'ocean', shore: -shore, dist: Infinity, city: 0 }
  const region = a.region === ocean ? country(x, z) : a.region
  let s = nearest(x, z, a.sites)
  // The western and eastern neighbourhoods flank the walled old town.
  const valley = abs(x) < 2450 && abs(z) < 1480 ? edge(cityPlan(sites[0]), x, z) : Infinity
  if (valley < 0) s = sites[0]
  const distance = s ? sqrt((s.x - x) ** 2 + (s.z - z) ** 2) : Infinity
  const biome = distance < 460 ? lands.find((l) => l.id === s.country).biome : region.biome
  const m = palette[biome][3]
  // Interpolate the relief amplitude across national borders. No height
  // steps at search-cell boundaries, even for adjacent alpine and flat land.
  const u = x / 2048 - 0.5,
    v = z / 2048 - 0.5,
    i = floor(u),
    j = floor(v)
  const amplitude = (a, b) => palette[area(a * 2048 + 1024, b * 2048 + 1024).region.biome][3]
  const scale = mix(
    mix(amplitude(i, j), amplitude(i + 1, j), smooth(u - i)),
    mix(amplitude(i, j + 1), amplitude(i + 1, j + 1), smooth(u - i)),
    smooth(v - j),
  )
  let road = roadGap(x, z, a.roads)
  const plan = cityPlan(s),
    dx = s ? x - s.x : 0,
    dz = s ? z - s.z : 0
  const sd = plan ? edge(plan, dx, dz) : Infinity
  const urban = sd < 0
  const margin = plan ? sd : s ? approachGap(s.style, dx, dz, distance) : Infinity
  const plateau = s
    ? min(smooth((distance - (s.id === 'konoha' ? 312 : 248)) / 204), smooth((sd - 20) / 280))
    : 1
  const bank = lineGap(x, z, a.rivers, 72) + 40 * (1 - smooth((distance - 247) / 128))
  let water = bank < 12 && sd > 30
  let city = s?.kind === 'town' ? 1 - smooth((distance - 152) / 83) : 0
  const quarry = plan?.style === 'iwa'
  if (quarry && sd < 45 && distance > 86) {
    const net = street(plan, dx, dz)
    road = min(road, net.gap * 0.81)
    const verge = net.gap + 1.93 * noise(x, z, 4.3) + 2.1 * noise(z, x, 15)
    const setts =
      (0.038 + 0.88 * (1 - smooth((verge - 4.1) / 5.5))) *
      (0.61 + 0.39 * noise(x, z, 8)) *
      (1 - smooth((sd + 11) / 56))
    city = mix(city, setts, smooth((distance - 88) / 29))
  } else if (sd < 45 && distance > 174) {
    const net = street(plan, dx, dz)
    if (distance > 223) road = min(road, net.gap * 0.67)
    const paved = plan.style === 'suna' || plan.style === 'desert' ? 0.27 : 1
    city = max(
      city,
      paved *
        (1 - smooth((sd + 56) / 97)) *
        (1 - smooth((net.gap - 8) / 21) * 0.73) *
        smooth((distance - 174) / 86),
    )
    water = water || (urban && net.canal)
  }
  let height = 0
  if (plateau) {
    const heightNoise =
      base(x, z, scale) + smooth((road - 3) / 10) * (0.65 * noise(x, z, 9) + 0.25 * noise(z, x, 4))
    height = 0.013 + heightNoise * smooth(shore / 2700) + min(1.7, shore * 0.037)
  }
  if (bank < 26) height = max(0, height - smooth((26 - bank) / 14) * 3.14 * smooth(shore / 40))
  if (s && plateau < 1) height = mix(s.elevation + (plan ? elevation(plan, dx, dz) : 0), height, plateau)
  // Wind-carved banks and rounded shoulders, diminishing to zero on the
  // protected platforms of monuments and across the actual trail surface.
  if (margin > 0 && shore > 8) {
    const outside = smooth(margin / 28)
    const edge = smooth((road - 1.6) / 9) * smooth((bank - 10) / 14)
    const scale = biome === 'desert' ? 1.64 : biome === 'alpine' || biome === 'cloud' ? 1.48 : 1
    const broad = noise(x + 182, z - 46, 41),
      hummock = noise(x, z, 15),
      micro = noise(x + 19, z - 68, 4.6)
    const rise = scale * (2.5 * broad * broad + 1.18 * hummock + 0.29 * micro + 0.064 * noise(x, z, 1.9))
    const mound = 6.1 * scale * smooth((margin - 12) / 46) * smooth((road - 4) / 21) * broad ** 2
    height += smooth((shore - 8) / 42) * outside * ((0.16 + 0.84 * edge) * rise + edge * mound)
  }
  if (grade && road < 21 && margin > 19 && shore > 5 && a.roads.length) {
    // Leave the sculpted aprons beside falls and monumental cliffs intact.
    const apron = s && ['valley', 'falls', 'waterfall', 'statue'].includes(s.style) ? 36 : 19
    const cover = smooth((margin - apron) / 43) * smooth((shore - 5) / 19)
    const blend = 1 - smooth((road - 6.6) / 14.4)
    height = mix(height, roadBed(x, z, a.roads, height), cover * blend)
  }
  // Blend the neighbouring valleys before changing the floating origin.
  // This keeps the training ground intact and the eastern ridge continuous.
  if (s !== sites[0] && valley < 300)
    height = mix(
      height,
      sites[0].elevation,
      (1 - smooth((valley - 20) / 280)) * smooth((distance - 241) / 175),
    )
  return {
    height,
    road,
    biome,
    shore,
    dist: distance,
    margin,
    site: s,
    city,
    water,
    bank,
    urban,
    basin: (s?.id === 'ame' || s?.id === 'kiri') && distance < 190 ? 0.42 * smooth((190 - distance) / 12) : 0,
  }
}
export const nearRoads = (x, z) => area(x, z).roads
