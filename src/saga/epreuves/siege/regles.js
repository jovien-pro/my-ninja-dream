// Rules of the siege, without a single mesh: numbers, waves, choices, medals.
// Everything here is pure, so that a test can check it alone.

// Sixty attackers, counted by Kaede. Each wave takes its people from the ranks.
export const army = { coureur: 22, bouclier: 12, porteur: 8, sapeur: 12, guetteur: 6 }
export const headcount = Object.values(army).reduce((a, b) => a + b, 0)

export const traps = {
  filet: { cost: 1, holds: 4, stock: 3 },
  huile: { cost: 1, holds: 7, stock: 2 },
  troncs: { cost: 2, holds: 6, stock: 2 },
  trappe: { cost: 2, holds: 4, stock: 2 },
}
export const trapIds = Object.keys(traps)
export const allyIds = ['takeru', 'rino', 'hatsu']
export const postIds = ['barricade', 'hauteur', 'cloche']

const plain = {
  clock: 132, budget: 6, pace: 1, crowd: 1, turn: 1.7, warning: 1.7, drift: 0, both: false, sight: Infinity,
  fuse: 5, current: 0, towers: 1, towerHits: 3, bell: 6, guard: 5, wall: 9, oilRunsDry: true, floorCost: traps.trappe.cost, floorHolds: traps.trappe.holds, charge: 1.35, rush: 1,
}
// Each one changes a rule of play, never only the look.
export const twistRules = {
  feuilles: { floorCost: 1, floorHolds: 6 },
  sable: { pace: 0.8, turn: 0.9, crowd: 1.2 },
  eboulement: { both: true, warning: 2.1 },
  vent: { drift: 4.2, warning: 1.9 },
  brume: { sight: 19, warning: 2.3 },
  pluie: { fuse: 8, oilRunsDry: false },
  crue: { current: 1.1, pace: 0.88, fuse: 7.5 },
  tour: { towers: 2, towerHits: 2 },
}
// The second and third tries are kinder, and never harder than that.
export function rulesFor(twist, tries = 0) {
  const own = Object.hasOwn(twistRules, twist ?? '') ? twist : null
  const law = { ...plain, ...(own && twistRules[own]), twist: own, ease: Math.min(2, Math.max(0, tries)) }
  law.clock += law.ease * 25
  law.warning *= 1 + law.ease * 0.2
  law.guard += law.ease * 2
  law.bell += law.ease * 2
  law.wall += law.ease * 3
  law.crowd *= 1 - law.ease * 0.14
  law.turn *= 1 - law.ease * 0.15
  law.charge *= 1 + law.ease * 0.15
  law.rush *= 1 - law.ease * 0.12
  return law
}
export const costOf = (law, id) => (id === 'trappe' ? law.floorCost : traps[id].cost)
export const holdsOf = (law, id) => (id === 'trappe' ? law.floorHolds : traps[id].holds)
export const spent = (law, list) => list.reduce((sum, id) => sum + costOf(law, id), 0)
export const affords = (law, list, id) =>
  spent(law, list) + costOf(law, id) <= law.budget && list.filter((x) => x === id).length < traps[id].stock

// Where each ally stands changes something else. No bad answer, no equal ones.
export const duties = {
  takeru: { barricade: { wall: 0.5 }, hauteur: { tiles: 8 }, cloche: { bodyguard: 3 } },
  rino: { barricade: { mend: 13 }, hauteur: { warning: 1.45 }, cloche: { heal: 2 } },
  hatsu: { barricade: { deserters: 2 }, hauteur: { soup: 9 }, cloche: { scold: 2.6 } },
}
const idle = { wall: 1, tiles: 0, bodyguard: 0, mend: 0, warning: 1, heal: 0, deserters: 0, soup: 0, scold: 0 }
export const help = (posted = {}) =>
  Object.assign({ ...idle }, ...Object.entries(posted).map(([ally, post]) => duties[ally]?.[post] ?? {}))

// Is the camp fit to stand a siege when the drum rolls?
export const leastTraps = 2
export const leastAllies = 2
export function unready(set, posted) {
  if (set.length < leastTraps) return 'traps'
  if (Object.keys(posted).length < leastAllies) return 'allies'
  return null
}

// Waves: seconds after the horn, who comes, and by which side.
export const runners = [
  { at: 0.5, n: 2 },
  { at: 7, n: 3 },
  { at: 15, volley: 4 },
  { at: 18, n: 3 },
  { at: 27, n: 3, side: true },
  { at: 35, neighbour: true },
  { at: 37, n: 2 },
  { at: 46, ladder: true, n: 2 },
  { at: 55, ladder: true, n: 2, volley: 5 },
  { at: 66, n: 3 },
  { at: 67.5, n: 2, side: true, last: true },
]
export const shields = [
  { at: 0.5, n: 4 },
  { at: 17, volley: 5 },
  { at: 20, n: 4 },
  { at: 40, ram: true, n: 4 },
  { at: 52, storm: true },
  { at: 74, storm: true },
]
export const sappers = [
  { at: 0.5, n: 1 },
  { at: 8, n: 2 },
  { at: 17, tower: true },
  { at: 20, n: 2 },
  { at: 30, n: 2 },
  { at: 40, n: 2 },
  { at: 50, n: 2 },
]
// Fewer attackers per group on a second try, more in the sand. Never nobody.
export const size = (law, n) => Math.max(1, Math.round(n * law.crowd))

// A shield stops what comes from its front half, and a bit more.
export const shieldArc = 1.75
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))
// yaw: where the bearer looks. Angles as everywhere: 0 looks towards -z.
export function fromBehind(bearer, from) {
  return Math.abs(turn(Math.atan2(bearer.x - from.x, bearer.z - from.z) - bearer.yaw)) > shieldArc
}

// A barrel kicked from the bell's side goes back up the street, and the other
// way round. `side`: +1 sends it to the attackers, -1 to the bell.
export const kickSide = (heroD, barrelD) => (heroD <= barrelD + 0.15 ? 1 : -1)
export const kickSpeed = 15
export const drag = 4.2
export function roll(barrel, dt, law) {
  barrel.v -= Math.sign(barrel.v) * Math.min(Math.abs(barrel.v), drag * dt)
  barrel.d += (barrel.v - (barrel.held ? 0 : law.current)) * dt
  return barrel
}

// The captain's charge: a segment. What it meets first decides.
//   things: [{ x, z, r }]   returns { thing, length } where the charge ends
export function chargeEnd(from, dir, length, things) {
  let best = { thing: null, length }
  for (const o of things) {
    const dx = o.x - from.x, dz = o.z - from.z, along = dx * dir.x + dz * dir.z
    if (along < 0.6 || along > best.length + o.r) continue
    const off = Math.abs(dx * dir.z - dz * dir.x)
    if (off < o.r + 0.75) best = { thing: o, length: Math.max(0.4, Math.min(best.length, along - o.r - 0.35)) }
  }
  return best
}

// The last ride. Every obstacle armed in time takes some of its run-up.
export const brakes = { filet: 0.2, huile: 0.16, troncs: 0.26, trappe: 0.3, meuble: 0.13, poireaux: 0.15, sel: 0.1, takeru: 0.15, rino: 0.15, hatsu: 0.15 }
export const stopsAt = 0.35
export const momentum = (armed) => Math.max(0, 1 - armed.reduce((sum, id) => sum + (brakes[id] ?? 0), 0))
// Furniture thrown from the windows fills the street when few traps are left,
// so that the ride can always be stopped, with two obstacles to spare.
export function furniture(left) {
  let list = [], room = momentum([...left, 'takeru', 'rino', 'hatsu'])
  while (room > stopsAt - 0.3 && list.length < 5) {
    list.push('meuble')
    room = Math.max(0, room - brakes.meuble)
  }
  return list
}

// What the player did, kept across the phases.
export const feats = ['prets', 'espion', 'voisin', 'echelle', 'quilles', 'treve', 'taupe', 'retour', 'esquive', 'debout']
export const fresh = () => ({ traps: [], posted: {}, feats: [], bell: 0, hurt: 0, gone: 0, tries: {}, act: 0, pot: null, salt: false })
export function points(run) {
  const s = run.siege ?? fresh()
  return 100 - 5 * s.bell - 4 * s.hurt - 14 * (run.failures ?? 0) + 5 * s.feats.length
}
export const gold = 120
export const silver = 80
export function medals(run) {
  const p = points(run)
  return p >= gold && !run.failures ? 3 : p >= silver ? 2 : 1
}
