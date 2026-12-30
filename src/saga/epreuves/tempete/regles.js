// The rules of the storm, with no scene at all: numbers in, numbers out.
// A twist only ever changes what is written here.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const twists = ['feuilles', 'sable', 'eboulement', 'vent', 'brume', 'pluie', 'crue', 'tour']

export function rules(twist = null, tries = 0) {
  const easy = clamp(tries, 0, 3)
  const r = {
    twist: twists.includes(twist) ? twist : null, easy,
    // Wind. `standing`: standing still in the open is enough to hold.
    warn: 2.5 + 0.35 * easy, blow: 2.2, push: 9.5, standing: true, steady: 0.3, back: false, swing: 0,
    // Moorings. A rope at 0 is gone.
    every: 12.5, bite: 0.33 - 0.035 * easy, leak: 0, spare: 1 + (easy > 1 ? 1 : 0), gusts: 7, cracks: 0,
    // Raft
    speed: 3.5, steer: 1.7, slide: 0, hit: 15 - 2 * easy, scrape: 5 - easy, eyes: 30, rise: 0,
    // Voices
    error: 15 - 2 * easy, memory: 3.3 + 0.7 * easy, deaf: false, wade: 6, breath: 4 + easy, storm: 17, wave: 4.5 - 0.3 * easy, crackEvery: 3.6 + 0.6 * easy, crackWarn: 1.5 + 0.2 * easy, perch: 150 + 25 * easy,
  }
  if (twist === 'feuilles') Object.assign(r, { warn: r.warn + 1, steady: 0.85 })
  if (twist === 'sable') Object.assign(r, { standing: false })
  if (twist === 'eboulement') Object.assign(r, { cracks: 9, crackEvery: r.crackEvery * 0.62 })
  if (twist === 'vent') Object.assign(r, { back: true, every: 14.5 })
  if (twist === 'brume') Object.assign(r, { error: 20, memory: 2.8 + 0.6 * easy, deaf: true, eyes: 15, speed: 3, perch: r.perch + 40 })
  if (twist === 'pluie') Object.assign(r, { leak: 0.006, slide: 1.1 })
  if (twist === 'crue') Object.assign(r, { speed: 4.2, wave: r.wave * 1.1, rise: 0.35, perch: r.perch - 30 })
  if (twist === 'tour') Object.assign(r, { swing: Math.PI / 2 })
  return r
}

// Wind: a warning, a blow, sometimes a second one the other way, then calm.
export function wind(r, luck, { first = 9, every = r.every, angle = null } = {}) {
  let a = angle ?? luck.range(0, Math.PI * 2), left = first, stage = 'calme'
  const self = {
    n: 0, x: Math.sin(a), z: Math.cos(a),
    get stage() { return stage },
    get left() { return left },
    get blowing() { return stage === 'rafale' || stage === 'retour' },
    aim(angle) {
      a = angle
      self.x = Math.sin(a)
      self.z = Math.cos(a)
    },
    // Forces the next gust, for the scenes that need one.
    call(seconds = 0.01) { if (stage === 'calme') left = Math.min(left, seconds) },
    calm(seconds) { if (stage === 'calme') left = Math.max(left, seconds) },
    // Returns the stage that begins during this step, or null.
    step(dt) {
      left -= dt
      if (left > 0) return null
      if (stage === 'calme') {
        if (self.n && r.swing) self.aim(a + r.swing)
        self.n++
        stage = 'annonce'
        left = r.warn
      } else if (stage === 'annonce') {
        stage = 'rafale'
        left = r.blow
      } else if (stage === 'rafale' && r.back) {
        self.aim(a + Math.PI)
        stage = 'retour'
        left = r.blow * 0.8
      } else {
        if (stage === 'retour') self.aim(a + Math.PI)
        stage = 'calme'
        left = Math.max(3, every - r.warn - r.blow)
      }
      return stage
    },
  }
  return self
}
// Who keeps their feet. `held`: hands on a rope or on a post.
export const steadfast = (r, { still = 0, held = false, sheltered = false, planted = false }, big = false) =>
  held || sheltered || (r.standing && !big && (planted || still >= r.steady))
// What recoil needs each frame so that the hero slides at `speed`: the engine
// eats a fixed share of it, exp(-14 dt), whatever the frame rate.
export const shove = (speed, dt) => speed * (Math.exp(14 * dt) - 1)

// A rope. `grip` 0 to 1 is one knot, up to 1.45 a double one.
export const rope = (grip = 0.7, exposed = 1) => ({ grip, exposed, held: false, helper: null, gone: false, knots: 0, alarm: false })
export function ropes(r, list, dt, blowing) {
  const gone = []
  for (const o of list) {
    if (o.gone || o.held || o.helper) continue
    o.grip -= dt * (r.leak + (blowing ? (r.bite / r.blow) * o.exposed * (r.back ? 0.62 : 1) : 0))
    if (o.grip > 0) continue
    o.grip = 0
    o.gone = true
    gone.push(o)
  }
  return gone
}
export const knot = { first: 1.7, second: 1.5, most: 1.45 }
// Tightens. Returns 1 when a knot is finished, 2 for a double one.
export function tie(o, dt, quick = false) {
  const before = o.grip, rate = before < 1 ? 1 / knot.first : 0.45 / knot.second
  o.grip = Math.min(knot.most, before + dt * rate * (quick ? 1.25 : 1))
  if (before < 1 && o.grip >= 1) {
    o.knots++
    return 1
  }
  return before < knot.most && o.grip >= knot.most ? 2 : 0
}

// On deck. x to the right, z towards the stern, metres from the middle.
export const deck = { x: 1.5, z: 2.1 }
export const crew = {
  tomeko: { mass: 0.45, seat: { x: -1.2, z: 1.35 } },
  kanroku: { mass: 0.75, seat: { x: 0.2, z: 0.9 } },
  sokabe: { mass: 0.5, seat: { x: 0.6, z: -1.3 } },
  ministre: { mass: 0.4, seat: { x: 0, z: 0 } },
}
// Everyone moves for reasons of their own. `mate`: { id, x, z, t, goal }
export function settle(mate, dt, hero, luck) {
  mate.t += dt
  let gx = crew[mate.id].seat.x, gz = crew[mate.id].seat.z, pace = 1.9
  if (mate.rush) gz = deck.z - 0.35
  if (mate.id === 'kanroku') {
    // Follows the pilot, a second late.
    mate.late ??= hero.x
    mate.late += (hero.x - mate.late) * (1 - Math.exp(-dt * 1.3))
    gx = mate.late * 0.9
    gz = mate.rush ? gz : clamp(hero.z + 0.75, -deck.z, deck.z)
  } else if (mate.id === 'sokabe') gx = clamp(-hero.x, -deck.x, deck.x)
  else if (mate.id === 'ministre') {
    if (mate.t >= mate.next) {
      mate.goal = { x: (mate.goal?.x ?? -1) > 0 ? -luck.range(0.7, 1.3) : luck.range(0.7, 1.3), z: luck.range(-1.2, 1.2) }
      mate.next = mate.t + luck.range(5, 7.5)
      mate.bleat = true
    }
    gx = mate.goal?.x ?? 0
    gz = mate.rush ? gz : mate.goal?.z ?? 0
    pace = mate.t < (mate.next ?? 0) - 4.2 ? 1.6 : 0.9
  }
  const d = Math.hypot(gx - mate.x, gz - mate.z), step = Math.min(d, pace * dt)
  if (d > 1e-4) {
    mate.x += ((gx - mate.x) / d) * step
    mate.z += ((gz - mate.z) / d) * step
  }
  return step / Math.max(dt, 1e-4)
}
// How much the raft leans: the hero weighs 1. `blind`: a sheet on the head.
export const lean = (heroX, mates, blind = false) => heroX * (blind ? 0.35 : 1) + mates.reduce((sum, m) => sum + crew[m.id].mass * m.x, 0)
export const drift = (r, tilt) => clamp(tilt * r.steer, -3.2, 3.2)
// Forward weight is speed, backward weight is a brake.
export const haste = (r, heroZ) => r.speed * (1 - 0.16 * clamp(heroZ / deck.z, -1, 1))

// What the wave asks: weight behind. Above 1 the raft has put its nose under.
export const nose = (dip, dt, heroZ) => (heroZ > 0.35 ? Math.max(0, dip - dt * 1.5) : dip + dt / 1.5)

// Where a voice comes from, from the hero's point of view, said with the words
// of the run: eight directions clockwise, four distances.
export function bearing(hero, at, { way, gap }) {
  const dx = at.x - hero.x, dz = at.z - hero.z, d = Math.hypot(dx, dz)
  const s = Math.sin(hero.yaw), c = Math.cos(hero.yaw), ahead = -dx * s - dz * c, side = dx * c - dz * s
  const a = Math.atan2(side, ahead), k = Math.round(a / (Math.PI / 4))
  return { way: way[(k + 8) % 8], far: gap[d < 14 ? 0 : d < 34 ? 1 : d < 62 ? 2 : 3], d }
}

export const fresh = () => ({
  tries: [0, 0, 0], ropes: 0, tumbles: 0, borrowed: 0, doubles: 0,
  hull: 100, picked: 0, crew: [], hits: 0, baths: 0, sheets: 0, jumped: 0, wave: false,
  breath: 0, holes: 0, swept: 0, decoys: 0, left: 1, waits: 0,
})
// The rescued person marks the rescue out of ten, and that is the medal too.
export function note(t, failures = 0) {
  let n = 10
  n -= 0.8 * t.ropes + 0.25 * t.tumbles
  n -= Math.min(3, (100 - t.hull) / 22) + 0.6 * (4 - t.picked) + 0.35 * t.baths + 0.3 * t.sheets
  n -= 0.5 * t.holes + 0.5 * t.swept + (t.left < 0.25 ? 1 : t.left < 0.5 ? 0.4 : 0) + 0.2 * t.waits
  n -= 1.6 * failures
  return clamp(Math.round(n), 1, 9)
}
export const medals = (run) => {
  const n = note({ ...fresh(), ...run?.tempete }, run?.failures ?? 0)
  return n >= 8 ? 3 : n >= 5 ? 2 : 1
}
