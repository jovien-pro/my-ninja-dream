import { V, clamp } from '../../geo.js'
import { wrap } from './space.js'
import { barred, posts } from './railings.js'

// A fight against a wall. The boom of the camera only knows how to shorten: with
// the back to a house, the lens ends among the flower boxes and the eaves, and the
// fighters are gone. Here it turns around them first, towards the open side, or looks
// at the duel from its other side, or rises above the heads, and comes back as soon
// as there is room. Whatever still touches the glass is not drawn: a leaf ten
// centimetres from the lens hides a whole street. The things too thin to walk on, a
// bench, a curtain, a panel, are found by looking through them.
//
// When the hero runs past the opponent, the axis of the duel turns over in an instant.
// The lens does not follow it through the heads and the walls: what was seen from the
// right is seen from the left, and it hardly has to move.
const reach = 4.2 // metres of free boom that make a good picture
const widest = 1.35 // beyond this angle from the axis of the duel, the steps feel turned
const steps = [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2]
const rises = [0, 0.38, 0.72] // looking down from above, where there is no way around
const glass = 0.4, plain = 0.18
const fastest = 2.6 // radians per second

export function walls({ sim, camera, trace = null, leaf = () => false }) {
  let turn = 0, lift = 0, look = 0, given = 0, search = null, tight = false, age = 0
  let course = 0, off = 0, held = null, eager = 1
  let goal = { side: 1, bend: 0, rise: 0 }
  let pull = 0, cut = 0, last = 0
  const lens = V(), end = V(), side = V(), heart = V()
  // How far the boom goes from the fighters in this direction.
  function open(at, yaw, pitch) {
    const x = Math.sin(yaw) * Math.cos(pitch), y = Math.sin(pitch), z = Math.cos(yaw) * Math.cos(pitch)
    for (let r = 0.4; r < reach; r += 0.28) {
      const h = at.y + 1.5 + y * r
      if (h < sim.floor(at.x + x * r, at.z + z * r, 0.36, h, true) + 0.2) return r
    }
    return reach
  }
  // The middle of a crowd may well be inside a house. The lens turns around a place
  // where somebody could stand: the hero, or the nearest to that middle.
  function outside(dt, at, hero) {
    let k = 0
    heart.copy(at)
    while (k < 1 && sim.floor(heart.x, heart.z, 0.42, at.y + 1.3, true) > at.y + 1.1) heart.lerpVectors(at, end.set(hero.x, at.y, hero.z), k = Math.min(1, k + 0.125))
    pull += (k - pull) * (1 - Math.exp(-dt * (k > pull ? 16 : 3)))
    if (!k && pull < 0.01) pull = 0
    if (pull) at.lerp(end.set(hero.x, at.y, hero.z), pull)
  }
  const place = (at, way) => {
    const r = Math.min(way.length, Math.max(3.2, camera.position.distanceTo(at))), flat = r * Math.cos(way.pitch)
    return lens.set(at.x + Math.sin(way.yaw) * flat, at.y + 1.45 + Math.sin(way.pitch) * r, at.z + Math.cos(way.yaw) * flat)
  }
  // The others: against the glass, or in front of one of the two.
  function crowded(at, hero, foe, others, way) {
    if (!others.length) return 0
    place(at, way)
    let cost = 0
    for (const { pos: q, height = 1.8 } of others) {
      const near = Math.hypot(q.x - lens.x, q.z - lens.z, Math.max(0, lens.y - q.y - height))
      if (near < 1.5) cost += 0.5 + 1.4 * (1 - near / 1.5)
      for (const p of [hero, foe]) {
        const x = p.x - lens.x, z = p.z - lens.z, l = Math.hypot(x, z) || 1, t = ((q.x - lens.x) * x + (q.z - lens.z) * z) / l
        if (t > 0.2 && t < l - 0.35 && Math.abs((q.x - lens.x) * z - (q.z - lens.z) * x) / l < 0.4) cost += 0.6 * (1 - way.rise)
      }
    }
    return cost
  }
  // Right behind the hero, the hero hides the opponent, unless seen from above. The
  // angle the game chose is never refused: it is the one to come back to.
  const eclipsed = (way, axis, gap) => !way.bend ? 0 : 0.6 * clamp(1 - (Math.abs(Math.sin(wrap(way.yaw - axis))) * gap) / 0.75) * clamp(1 - way.rise)
  // What stands between the lens and the fighters there, in metres of boom: each of
  // the two, then whatever close by fills one side of the picture. One look crosses
  // the whole village, so there is one at each image and no more.
  function* covered(at, hero, foe, way) {
    if (!trace) return 0
    const from = place(at, way).clone()
    let cost = 0
    for (const p of [hero, foe]) {
      if (trace(from, end.set(p.x, p.y + 1.1, p.z))) cost += 1.5
      yield
    }
    const x = (hero.x + foe.x) / 2 - from.x, z = (hero.z + foe.z) / 2 - from.z, far = Math.hypot(x, z) || 1
    for (const e of [-1, 1]) {
      side.set(from.x + ((x - e * z * 0.62) / far) * 1.7, from.y - 0.1, from.z + ((z + e * x * 0.62) / far) * 1.7)
      if (trace(from, side)) cost += 0.6
      yield
    }
    return cost
  }
  // From the best way down: looking costs more than walking, and the first that
  // nothing hides is the answer.
  function* choose(ways, at, hero, foe) {
    ways.sort((a, b) => b.score - a.score)
    let best = null
    for (const way of ways.slice(0, 5)) {
      if (best && way.score <= best.score) break
      const cost = yield* covered(at, hero, foe, way)
      way.score -= cost
      if (!best || way.score > best.score) best = way
      if (!cost) break
    }
    if (!best) return
    if (best.side !== goal.side || Math.abs(best.bend - goal.bend) > 0.2) eager = 0
    goal = best
  }
  // `foe` is the opponent in sight, null outside of a fight or against a giant. `at`
  // is what the lens turns around: the hero alone, or the middle of the fight.
  // `locked`: the game keeps its own axis on the opponent, nobody is looking around.
  function frame(dt, track, at, foe, { hero = at, near = !!foe, locked = !!foe, others = [] } = {}) {
    if (!camera?.isCamera) return
    // The near plane of the game comes back by itself, wherever the fight stopped.
    if (near) camera.near = glass
    else if (camera.near === glass) camera.near = plain
    const base = camera.rotation.y - given
    if (!foe) {
      // Seen from the other side, the end of the fight is the same cut as from this one.
      if (age && goal.side < 0) turn = wrap(turn + 2 * off)
      goal = { side: 1, bend: 0, rise: 0 }
      look = age = off = pull = 0
      search = held = null
      tight = false
      turn *= Math.exp(-dt * 3.4)
      if (Math.abs(turn) < 0.002) turn = 0
    } else {
      outside(dt, at, hero)
      const axis = Math.atan2(hero.x - foe.x, hero.z - foe.z), before = off
      if (!age) course = axis
      if (cut > 0) {
        cut -= dt
        if (Math.abs(wrap(base - last)) > 0.5) {
          course = wrap(base - off)
          cut = look = 0
          search = null
        }
      }
      last = base
      off = age ? wrap(base - course) : 0
      // Where the lens is now, whatever the game does with its own axis next.
      const seen = base + turn
      // The game turns its axis like this: known in advance, it can be made up for.
      if (cut > 0) course = wrap(base - off)
      else if (locked) course = wrap(course + wrap(axis - course) * (1 - Math.exp(-dt * 9.5)))
      else course = wrap(base - off)
      if (search) {
        if (search.next().done) search = null
      } else if ((look -= dt) <= 0) {
        look = 0.16
        // The game itself needs a moment to come round to the side of a new fight: what
        // counts then is where it is going, not the wall it is leaving.
        const gap = Math.hypot(hero.x - foe.x, hero.z - foe.z)
        const flank = age < 0.5 ? clamp(2.3 / (gap + 0.34), 0.11, 0.55) + 0.73 * clamp((7.9 - gap) / 5.85) : off
        const pitch = clamp(-camera.rotation.x - lift, 0.02, 0.6), rails = leaf() ? posts(at) : [], ways = [], now = locked ? seen + goal.side * wrap(flank - off) : seen
        const add = (way) => {
          way.length = open(at, way.yaw, way.pitch = pitch + way.rise)
          way.rail = rails.length ? barred(rails, place(at, way), [hero, foe]) : 0
          way.score = way.length - way.rail - 0.5 * Math.abs(way.bend) - 1.5 * way.rise - 0.4 * Math.abs(wrap(way.yaw - now)) - crowded(at, hero, foe, others, way) - eclipsed(way, axis, gap)
          ways.push(way)
        }
        for (const s of flank > 0.2 || goal.side < 0 ? [1, -1] : [1]) for (const bend of steps) {
          const yaw = locked ? axis + s * (flank + bend) : seen + bend
          if (!locked && s !== goal.side || bend && Math.abs(wrap(yaw - axis)) > widest) continue
          for (const rise of rises) {
            add({ side: s, bend, rise, yaw })
            // Going up is for the places where turning is not enough.
            if (ways.at(-1).length > 2.9 && ways.at(-1).rail < 0.3) break
          }
        }
        // With its nose against a wall, the lens does not take its time.
        tight = open(at, now, pitch + lift) < 1.7
        search = choose(ways, at, hero, foe)
        if (search.next().done) search = null
      }
      // Looking around, the player holds the lens: it only steps aside from the walls.
      held = locked ? null : held ?? turn - goal.bend
      const wanted = locked ? axis + goal.side * (off + goal.bend) : base + held + goal.bend
      eager = Math.min(1, eager + dt * (tight ? 5 : 1.6))
      const from = locked ? seen + goal.side * wrap(off - before) : seen, way = wrap(wanted - from)
      const move = cut > 0 ? 0 : clamp(way * (1 - Math.exp(-dt * (tight ? 9 : 3.4 + 6.1 * eager))), -fastest * dt, fastest * dt)
      turn = wrap(from + move - (course + off))
      age += dt
    }
    lift += ((foe ? goal.rise : 0) - lift) * (1 - Math.exp(-dt * (tight ? 7 : 3)))
    if (!goal.rise && lift < 0.002) lift = 0
    track.tilt += lift
    track.swing += turn
    given = track.swing
  }
  // The hero has just appeared on the other side: the game turns its axis over in one
  // image. This is a cut, hidden by the smoke, and nothing has to be followed. Without
  // it the opponent fills the picture for a second, with the hero hidden behind.
  return { frame, cut: () => { cut = 0.1 }, get turn() { return turn }, get lift() { return lift }, get side() { return goal.side }, dispose: () => { if (camera?.near === glass) camera.near = plain } }
}
