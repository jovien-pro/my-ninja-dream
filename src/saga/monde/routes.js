import { byId, roads, sites } from '../../geography.js'
import { bells } from '../rules.js'

// Real travel between towns, on the roads and sea lanes of the world map.
const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
// Sea lanes join the islands to the road network, port to port.
const lanes = [
  ['cloudport', 'mistport'], ['degarashi', 'nami'], ['nami', 'mistport'], ['degarashi', 'mistport'],
  ['degarashi', 'wharf'], ['mistport', 'moonport'], ['cloudport', 'yuki'], ['degarashi', 'honey'],
]

// Who speaks of what. Whoever has been to the place on the left hears of those
// on the right, and the carriages go there from then on. Konoha and the five
// cities are the roots: every place where a character lives hangs from one.
export const rumours = {
  konoha: ['death', 'training', 'newleaf', 'arena', 'naka', 'firetemple'],
  newleaf: ['capital', 'jugo'],
  capital: ['ninshu'],
  firetemple: ['kikyo'],
  suna: ['desert', 'front'],
  desert: ['hoshi'],
  iwa: ['mine', 'ten', 'taki'],
  ten: ['jomae', 'observatory'],
  taki: ['takiwater', 'graveyard', 'samurai'],
  samurai: ['wood'],
  wood: ['shikkotsu'],
  kumo: ['unraikyo', 'storm', 'yuga'],
  unraikyo: ['genbu'],
  genbu: ['truth'],
  storm: ['myoboku'],
  yuga: ['oto', 'final'],
  oto: ['orochi', 'ryuchi'],
  kiri: ['kagura', 'seven', 'nami'],
  seven: ['mistisle'],
  nami: ['narutobridge', 'uzu'],
  uzu: ['kaima'],
  ame: ['rainspire', 'hideout'],
}
const heard = new Map(Object.entries(rumours).flatMap(([from, places]) => places.map((id) => [id, from])))

// The one rule for where the carriages agree to go. markers: those of the story.
export const known = (save, id, markers = []) =>
  save.visited.includes(id) || save.visited.includes(heard.get(id)) || (save.rank >= 1 && bells.includes(id)) || markers.some((m) => m.site === id)

// Where to go first for a place still closed: the first open link of the chain
// that leads there. Null when the place is open, or when nobody speaks of it.
// Without a save, the root of that chain.
export function gateway(id, save, markers) {
  const open = (place) => !!save && known(save, place, markers)
  if (open(id)) return null
  let from = heard.get(id)
  while (heard.has(from) && !open(from)) from = heard.get(from)
  return from ?? null
}

const articles = new Map(Object.entries({
  le: 'Bourg Champ Château Cimetière Col Cratère Fort Front Grand Hameau Havre Laboratoire Mémorial Palais Pont Port Quartier Récif Refuge Relais Repaire Sanctuaire Sommet Temple Terrain Village',
  la: 'Capitale Cascade Citadelle Cité Forêt Forteresse Gare Grande Grotte Mer Passe Tour Vallée',
  'l’': 'Ancienne Arène Auberge Hospice Île Institut Observatoire',
  les: 'Ateliers Chutes Dunes Gorges Jardins Mines Monts Pics Plantations Remparts Ruines Stèles Terrasses Trois',
}).flatMap(([article, nouns]) => nouns.split(' ').map((noun) => [noun, article])))
const merged = { 'à le': 'au', 'à les': 'aux', 'de le': 'du', 'de les': 'des' }
// A place after a word: « à la Capitale du Feu », « au Temple du Feu », « d’Iwa ».
export function named(id, word) {
  const { name } = byId.get(id), article = articles.get(name.split(' ')[0])
  if (!article) return word === 'de' && /^[AEIOU]/.test(name) ? 'd’' + name : word + ' ' + name
  return (merged[word + ' ' + article] || word + ' ' + article) + (article === 'l’' ? '' : ' ') + name
}

let network
function build() {
  const graph = new Map(), at = new Map(sites.map((s) => [s.x + ',' + s.z, s.id])), gorge = byId.get('final')
  const link = (a, b, edge) => {
    if (!graph.has(a)) graph.set(a, new Map())
    const old = graph.get(a).get(b)
    if (!old || old.length > edge.length) graph.get(a).set(b, edge)
  }
  for (const road of roads) {
    let last = null, start = 0, length = 0
    road.forEach(([x, z], i) => {
      if (i) length += Math.hypot(x - road[i - 1][0], z - road[i - 1][1])
      const id = at.get(x + ',' + z) || (Math.hypot(x - gorge.x, z - gorge.z) < 90 ? 'final' : null)
      if (!id || id === last) return
      if (last) {
        const points = road.slice(start, i + 1)
        link(last, id, { length, points })
        link(id, last, { length, points: points.slice().reverse() })
      }
      last = id
      start = i
      length = 0
    })
  }
  for (const [a, b] of lanes) {
    const p = byId.get(a), q = byId.get(b)
    if (!p || !q) continue
    const points = [[p.x, p.z], [q.x, q.z]], length = gap(p, q)
    link(a, b, { length, points, sea: true })
    link(b, a, { length, points: points.slice().reverse(), sea: true })
  }
  return graph
}

// A few places have no road at all: a guide takes the traveller there.
export function route(from, to) {
  network ??= build()
  if (from === to || !byId.has(from) || !byId.has(to)) return null
  const best = new Map([[from, 0]]), back = new Map(), open = new Set([from])
  while (open.size) {
    let here = null
    for (const id of open) if (here === null || best.get(id) < best.get(here)) here = id
    open.delete(here)
    if (here === to) break
    for (const [next, edge] of network.get(here) || []) {
      const d = best.get(here) + edge.length
      if (d >= (best.get(next) ?? Infinity)) continue
      best.set(next, d)
      back.set(next, here)
      open.add(next)
    }
  }
  if (!best.has(to)) return { from, to, metres: gap(byId.get(from), byId.get(to)), mode: 'guide', legs: [{ from, to, sea: false, points: null }] }
  const legs = []
  for (let id = to; id !== from; id = back.get(id)) legs.unshift({ from: back.get(id), to: id, ...network.get(back.get(id)).get(id) })
  return { from, to, metres: best.get(to), mode: legs.some((l) => l.sea) ? 'bateau' : 'caravane', legs }
}

// Where the travellers set up camp: on the road itself, far from both ends.
export function camp(journey) {
  const land = journey.legs.filter((l) => l.points && !l.sea && l.length > 6000)
  const leg = land.sort((a, b) => b.length - a.length)[0]
  if (!leg) return null
  const i = Math.max(1, Math.floor(leg.points.length * 0.45)), [x, z] = leg.points[i], [px, pz] = leg.points[i - 1]
  return { x, z, yaw: Math.atan2(px - x, pz - z), from: leg.from, to: leg.to }
}

// Halts worth getting off for, those with unknown faces first.
export function halts(journey, unknown = () => 0) {
  return journey.legs.slice(0, -1).map((l) => byId.get(l.to)).filter((s) => s.kind === 'town' || unknown(s.id))
    .map((s) => ({ id: s.id, name: s.name, faces: unknown(s.id) })).sort((a, b) => b.faces - a.faces)
}

// Distance from a place to a road, from bend to bend.
function beside(p, road) {
  let best = Infinity
  for (let i = 1; i < road.length; i++) {
    const [x, z] = road[i - 1], dx = road[i][0] - x, dz = road[i][1] - z, l = dx * dx + dz * dz
    const k = l ? Math.min(1, Math.max(0, ((p.x - x) * dx + (p.z - z) * dz) / l)) : 0
    best = Math.min(best, Math.hypot(p.x - x - k * dx, p.z - z - k * dz))
  }
  return best
}
// Open places with unknown faces that lie beside the way still to go, the
// closest first. What stands at the gates of the destination is no detour.
const reach = 100000, gates = 20000
export function detours(journey, unknown, open) {
  const night = camp(journey)
  if (!night) return []
  const road = journey.legs.flatMap((l) => l.points), ahead = road.slice(road.findIndex(([x, z]) => x === night.x && z === night.z))
  const crossed = new Set(journey.legs.flatMap((l) => [l.from, l.to])), end = byId.get(journey.to)
  return sites.filter((s) => !crossed.has(s.id) && unknown(s.id) && open(s.id))
    .map((s) => ({ id: s.id, name: s.name, faces: unknown(s.id), away: beside(s, ahead) }))
    .filter((s) => s.away < reach && gap(byId.get(s.id), end) > s.away + gates).sort((a, b) => a.away - b.away)
}
