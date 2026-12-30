// Moves a companion on foot. Goes straight when it can. In front of an
// obstacle it picks one side and keeps to it until the way is clear, and only
// tries the other side after a while without getting any closer.
const turns = [0.4, 0.8, 1.2, 1.6, 2, 2.4]
const patience = 4

export function walker(height) {
  let side = 1, speed = 0, stuck = 0, best = Infinity, target = null
  let vx = 0, vz = 0
  return {
    get stuck() { return stuck },
    get speed() { return speed },
    halt() {
      speed = vx = vz = stuck = 0
      best = Infinity
    },
    step(p, goal, dt, { pace = 4.2, stop = 0.12, avoid = [], flow = null } = {}) {
      const dx = goal.x - p.x, dz = goal.z - p.z, gap = Math.hypot(dx, dz)
      const moving = flow && flow.speed > 0.06
      if (!moving && gap < stop && (!flow || speed < 0.75)) {
        this.halt()
        return 0
      }
      if (!target || Math.hypot(goal.x - target.x, goal.z - target.z) > 3) {
        target = { x: goal.x, z: goal.z }
        best = Infinity
      }
      if ((moving && gap < 1.5) || gap < best - 0.05) {
        best = gap
        stuck = 0
      } else {
        const before = stuck
        stuck += dt
        if (Math.floor(stuck / patience) > Math.floor(before / patience)) side = -side
      }
      let x, z
      if (flow) {
        // Keep 55 ms of the leader's motion in reserve for braking. Correct
        // the error before the current frame's translation, so the distance
        // between two running partners doesn't depend on display frequency.
        const delay = dt + 0.055
        x = flow.x + 4 * (dx - flow.x * delay)
        z = flow.z + 4 * (dz - flow.z * delay)
        const limit = Math.min(21, Math.max(1.7, flow.speed) + 1.65 * gap)
        const scale = limit / Math.max(limit, Math.hypot(x, z))
        x *= scale
        z *= scale
      } else {
        // Leave enough ground for the last stride to brake before a marker.
        const brake = Math.max(0.28, Math.sqrt(22 * (gap - stop)) - 0.72)
        const scale = Math.min(pace, brake) / Math.max(gap, 1e-6)
        x = dx * scale
        z = dz * scale
      }
      // Smooth a change of direction as a vector. Filtering just the speed
      // would send a running companion backwards instantly on a U-turn.
      const ease = 1 - Math.exp(-dt * 16)
      vx += (x - vx) * ease
      vz += (z - vz) * ease
      speed = Math.hypot(vx, vz)
      const move = moving ? speed * dt : Math.min(gap, speed * dt)
      const seek = Math.atan2(vx, vz)
      const attempt = (yaw) => {
        const x = p.x + move * Math.sin(yaw), z = p.z + move * Math.cos(yaw)
        const y = height(x, z, p.y), ahead = height(x + 0.35 * Math.sin(yaw), z + 0.35 * Math.cos(yaw), y)
        if (!Number.isFinite(y) || Math.abs(y - p.y) > 0.7 || !(Math.abs(ahead - y) <= 0.7)) return false
        for (const o of avoid) {
          const near = Math.hypot(o.x - x, o.z - z)
          if (near < (o.r ?? 0.7) && near < Math.hypot(o.x - p.x, o.z - p.z)) return false
        }
        p.x = x
        p.y = y
        p.z = z
        return true
      }
      if (attempt(seek)) return move
      for (const a of turns) if (attempt(seek + a * side)) return move
      for (const a of turns) if (attempt(seek - a * side)) {
        side = -side
        return move
      }
      speed = vx = vz = 0
      return 0
    },
  }
}
