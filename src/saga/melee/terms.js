import { planar } from './space.js'

// The rules of a contest, given to duel.toggle(yaw, who, { terms }):
//
//   ring     { x, z, radius, out }  a circle on the ground. out: 'loss' puts out
//            whoever leaves it, 'wall' keeps everybody inside, and the opponents
//            know how to get away from the rope
//   limit    seconds, late: 'loss' (default), 'win' or 'points'
//   verdict  (tally) => 'win' | 'loss' | nothing, asked every frame
//   title    one short sentence shown at the start
//
// Nothing here draws or moves anyone: it only answers questions.
export function contest(terms) {
  const { ring = null, limit = 0, late = 'loss', verdict = null, title = '' } = terms || {}
  const wall = ring?.out === 'wall'
  const outside = (p, margin = 0) => !!ring && planar(p, ring) > ring.radius + margin
  return {
    ring: ring && { ...ring, wall },
    limit, title,
    outside,
    // Opponents keep both feet away from the line, unless they are thrown.
    allowed(pos, x, z, margin = 0.55) {
      if (!ring) return true
      const next = Math.hypot(x - ring.x, z - ring.z)
      return next < ring.radius - margin || next < planar(pos, ring)
    },
    // Brings a point back to the line. Returns how far it was beyond it.
    hold(p, margin = 0.3) {
      if (!wall) return 0
      const dx = p.x - ring.x, dz = p.z - ring.z, d = Math.hypot(dx, dz), most = ring.radius - margin
      if (d <= most) return 0
      p.x = ring.x + (dx * most) / d
      p.z = ring.z + (dz * most) / d
      return d - most
    },
    // Where a step really goes. With the rope at their back, whoever wants out of
    // reach slides along it, on the side that is not barred by the player.
    detour(p, angle, distance, player) {
      if (!wall) return angle
      let best = angle, least = Infinity
      for (const a of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.4, -2.4]) {
        const x = -Math.sin(angle + a), z = -Math.cos(angle + a)
        const out = Math.hypot(p.x + x * distance - ring.x, p.z + z * distance - ring.z) - (ring.radius - 0.65)
        const t = Math.min(distance, Math.max(0, (player.x - p.x) * x + (player.z - p.z) * z))
        const near = 0.95 - Math.hypot(p.x + x * t - player.x, p.z + z * t - player.z)
        const cost = Math.max(0, out) + Math.max(0, near) * 1.6
        if (cost < least - 0.01) {
          best = angle + a
          least = cost
        }
        if (!cost) break
      }
      return best
    },
    // The rope behind them, the player within reach: nowhere to go.
    cornered: (p, player) => wall && planar(p, ring) > ring.radius - 1.15 && planar(p, player) < 2.6,
    judge(tally) {
      const said = verdict?.(tally)
      if (said === 'win' || said === 'loss') return { result: said, why: 'verdict' }
      if (!limit || tally.time < limit) return null
      if (late !== 'points') return { result: late === 'win' ? 'win' : 'loss', why: 'time' }
      // Health left, as a share: a tie is not a win.
      const theirs = tally.foes.length ? Math.max(...tally.foes.map((f) => f.hp)) : 0
      return { result: tally.hp > theirs ? 'win' : 'loss', why: 'time' }
    },
    left: (tally) => (limit ? Math.max(0, limit - tally.time) : null),
    shift(delta) {
      if (!ring) return
      ring.x += delta.x
      ring.z += delta.z
      if (this.ring) {
        this.ring.x += delta.x
        this.ring.z += delta.z
      }
    },
  }
}
