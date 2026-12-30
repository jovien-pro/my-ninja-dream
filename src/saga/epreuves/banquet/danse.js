import { near } from '../ruse/scene.js'
import { V, clamp } from '../../../geo.js'
import { dancer } from './regles.js'
import { troupe } from './gens.js'
import * as decor from './decor.js'

// A dance goes up and down between the kitchen and the tables, in two files.
// Nobody looks where they put their lamp. Made with the phase, seen when it starts.
const half = 3.6, files = [4.35, 5.15]
export function parade(r, count, seconds = 34) {
  const { s } = r, lamps = [], spot = V()
  const flat = (f, side) => r.at((Math.atan2(side, f) * 180) / Math.PI, Math.hypot(f, side))
  // A file bends towards the kitchen in front of each table, well before it.
  const lane = (file, side) => {
    let f = file
    for (const { p } of [...r.seats, r.corner]) {
      const x = p.x - r.C.x, z = p.z - r.C.z, ahead = x * r.forward.x + z * r.forward.z, k = clamp((1.7 - Math.abs(side - (z * r.forward.x - x * r.forward.z))) / 0.9)
      f = Math.min(f, file + k * k * (3 - 2 * k) * Math.min(0, ahead - 0.85 - file))
    }
    return flat(f, side)
  }
  let from = null, shock = 0, turn = 0
  const where = (i, ahead = 0) => {
    const t = s.time - (from ?? s.time) + ahead, { side, way } = dancer(t, i, count, half)
    // They come in from the left, and go out on the right.
    const edge = -11 * (1 - clamp(t / 4)) + 13 * clamp((t - seconds + 4) / 4)
    return { side: side + edge, way, file: way > 0 ? files[0] : files[1] }
  }
  const people = troupe.slice(0, count).map(({ who, line }, i) => {
    const { side, file } = where(i), p = lane(file, side)
    lamps.push(s.prop((b) => decor.staff(b, i % 2 ? 0xff7a34 : 0xffc862), p))
    const actor = s.actor(who, { x: p.x, y: p.y, z: p.z, yaw: 0 })
    actor.line = line
    return actor
  })
  const show = (on) => {
    for (const a of people) a.show(on)
    for (const g of lamps) g.visible = on
  }
  show(false)
  const self = {
    get on() { return from !== null },
    start() {
      from = s.time
      show(true)
    },
    update(dt, time) {
      if (from === null) return
      shock -= dt
      people.forEach((a, i) => {
        const { side, way, file } = where(i), p = lane(file, side), q = lane(file, side + way), hop = Math.abs(Math.sin(time * 5.2 + i))
        const yaw = Math.atan2(p.x - q.x, p.z - q.z) + 0.5 * Math.sin(time * 2.6 + i)
        a.drive({ x: p.x, y: p.y + 0.09 * hop, z: p.z, yaw, speed: 1.35 })
        lamps[i].position.set(p.x + 0.42 * Math.cos(yaw), p.y + 0.5 + 0.1 * hop, p.z - 0.42 * Math.sin(yaw))
        lamps[i].rotation.set(0.15 * Math.sin(time * 5.2 + i), yaw, 0.12 * Math.cos(time * 5.2 + i))
        // A lamp right against the lens would hide the whole room.
        const lens = s.ctx.game?.camera?.position
        if (lens) lamps[i].visible = lamps[i].getWorldPosition(spot).setY(lens.y).distanceTo(lens) > (lamps[i].visible ? 2.3 : 2.6)
        if (shock > 0 || near(p, s.hero) > 0.66) return
        shock = 1.3
        const h = s.hero, d = Math.max(0.1, near(p, h))
        r.rock.push((3.6 * (h.x - p.x)) / d, (3.6 * (h.z - p.z)) / d)
        r.memory.bumps = (r.memory.bumps ?? 0) + 1
        s.string(220 + 30 * (turn++ % 3))
        // Each of them says it once. After that, they dance.
        if (a.line) r.say(a.who, a.line, null, { now: true })
        a.line = null
      })
      if (s.time - from <= seconds) return
      from = null
      show(false)
    },
    // Would crossing towards q now end in somebody's back? What anyone can see coming.
    blocks(q, pace = 6) {
      if (from === null) return false
      const h = s.hero, dir = [q.x - h.x, q.z - h.z], out = [r.forward.x, r.forward.z]
      const f = (h.x - r.C.x) * out[0] + (h.z - r.C.z) * out[1], g = (q.x - r.C.x) * out[0] + (q.z - r.C.z) * out[1]
      const side = (p) => -(p.x - r.C.x) * out[1] + (p.z - r.C.z) * out[0]
      return files.some((file, k) => {
        const u = (file - f) / (g - f || 1e-6)
        if (u < -0.02 || u > 1.02) return false
        const far = u * Math.hypot(...dir), t = far / pace
        if (far > 2.4) return false
        const x = side({ x: h.x + dir[0] * u, z: h.z + dir[1] * u })
        return people.some((_, i) => {
          const w = where(i, t)
          return w.file === file && Math.abs(w.side - x) < 1.02
        })
      })
    },
  }
  return self
}
