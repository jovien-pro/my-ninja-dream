import { clamp, V } from './geo.js'
import { sample } from './relief.js'

const { abs, hypot, min, max, sqrt } = Math

// A bridge, a roof or a rock above the river isn't water. Outside town the
// relief uses the same coastline, river bed and canal mask as terrain.js.
export function onWater(p, env) {
  if ((!env || env.leaf) && abs(p.x) < 148 && abs(p.z - 24) < 8.5)
    return abs(p.z - 24) < 6.71 && abs(p.y + .62) < .035
  if (!env?.soil || abs(p.y - env.soil(p.x, p.z)) > .075) return false
  if (env.place && p.x ** 2 + p.z ** 2 < 187 ** 2) return false
  const site = sample(p.x + env.origin.x, p.z + env.origin.z)
  return !!site.water || site.shore <= 0
}

// Choose a patch of real bark and a free parabola, never a treetop bounding
// box. Like a normal jump, the result must still pass every collision substep.
export function branchJump(p, dir, details, floor, height, rank) {
  if (!details?.branches) return null
  const choices = new Map()
  details.branches((x, y, z, area) => {
    const dx = x - p.x, dz = z - p.z, dy = y - p.y
    const d = hypot(dx, dz)
    if (d < 3.2 || d > 13.3 + .24 * rank || dy < -5.3 || dy > 7.7) return
    const ahead = (dx * dir.x + dz * dir.z) / d
    if (ahead < .916) return
    const score = (1 - ahead) * 55 + abs(d - 9.5) * .19 + abs(dy - 1) * .13 - min(.5, area * 2)
    const cell = Math.round(x * 2) + '/' + Math.round(y * 2) + '/' + Math.round(z * 2)
    if (choices.has(cell) && choices.get(cell).score <= score) return
    choices.set(cell, { x, y, z, d, score })
  })
  for (const o of [...choices.values()].sort((a, b) => a.score - b.score).slice(0, 24)) {
    const h = floor(o.x, o.z, .437, o.y)
    if (h < o.y - .03 || h > o.y + .44 || floor(o.x, o.z, .437, h) > h + .01) continue
    const dy = h - p.y
    // Time to the apex plus time to fall to the target, under 26 m/s².
    const rise = max(0, dy) + clamp(o.d * .15, .81, 2.2)
    const time = max(o.d / (16 + rank * .62), sqrt(rise / 13) + sqrt((rise - dy) / 13))
    const speed = dy / time + 13 * time
    const vx = (o.x - p.x) / time, vz = (o.z - p.z) / time
    let clear = true
    for (let j = 1; j < 17 && clear; j++) {
      const t = time * j / 17
      const x = p.x + vx * t, z = p.z + vz * t, y = p.y + (speed - 13 * t) * t
      clear = floor(x, z, .437, y, false, height) < y + .24
    }
    if (clear) return { aim: V(o.x, h, o.z), time, left: time, vx, vz, speed }
  }
  return null
}

// Probe with a raised head. A wall continuing upwards isn't a ledge, nor is
// a roof under a low ceiling. Leave the feet on this side until they clear it.
export function findLedge(p, dir, floor, height) {
  const x = p.x + dir.x * .53, z = p.z + dir.z * .53
  const y = floor(x, z, .437, p.y + .48)
  const reach = y - p.y
  if (reach < .63 * height || reach > .96 * height) return null
  if (floor(x, z, .437, y) > y + .1 || floor(p.x, p.z, .437, y) > p.y + .4) return null
  const landing = floor(p.x + dir.x * .86, p.z + dir.z * .86, .437, y)
  if (landing < y - .42 || landing > y + .43) return null
  return { x, y, z, start: p.y, age: 0, pull: 0, dir: dir.clone() }
}
