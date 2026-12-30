import { V } from './geo.js'
import { physics } from './motion.js'
import { partitions, toWorld } from './roomPlan.js'

export function indoorWalk({ plan, blocks }) {
  const obstacles = blocks.slice(),
    ceilings = []
  for (const r of plan.zones) {
    const stair = r.style === 'steps'
    const height = stair ? 9.65 : 4.65
    function add(x, z, w, d, h, bottom = 0) {
      obstacles.push(toWorld(r, { x, z, w, d, h, bottom }))
    }
    partitions(r, plan.tall, (side, lo, hi, open) => {
      const x = (lo + hi) / 2,
        w = (hi - lo) / 2
      const base = open ? 3.48 : 0
      if (stair) {
        if (!open) add(side === 'w' ? -1.8 : 1.8, 0, 0.32, 4, height)
        else if (side === 's') add(0, 4, 2, 0.09, height, 4.59)
        else add(0, -4, 2, 0.09, 4.5)
      } else if (side === 's' || side === 'n') add(x, side === 'n' ? -r.d : r.d, w, 0.16, height, base)
      else add(side === 'w' ? -r.w : r.w, x, 0.16, w, height, base)
    })
    // Only the camera can bump into the slabs or the overhead crossbeams.
    ceilings.push(
      toWorld(r, { x: 0, z: 0, w: r.w - 0.06, d: r.d - 0.06, h: height + 0.3, bottom: height - 0.64 }),
    )
    if (!stair) ceilings.push(toWorld(r, { x: 0, z: 0, w: r.w, d: r.d, h: 0, bottom: -0.31 }))
  }
  // An indoor obstacle remains solid even if it is low enough to step onto.
  // Above or below its storey it must let a walker on the other floor pass.
  const barriers = obstacles.map((o) => ({
    ...o,
    surface: (x, z, y) => (y + 1.86 > o.bottom && y < o.h ? 40 : 0),
  }))
  const sim = physics([...barriers, { x: 0, z: 0, w: 18, d: 15, surface: (x, z, y) => plan.ground(x, z, y) }])
  sim.reset(V(0, 0, 9.3), 0)
  const floor = (x, z) => plan.ground(x, z, sim.p.y, true)
  const cameraBounds = obstacles.concat(ceilings)
  function blocked(x, y, z) {
    const flight = plan.flight(x, z)
    if (flight && y < plan.ground(x, z, y) + 0.32) return true
    return cameraBounds.some(
      (o) =>
        y > o.bottom - 0.17 &&
        y < o.h + 0.19 &&
        Math.abs(x - o.x) < o.w + 0.15 &&
        Math.abs(z - o.z) < o.d + 0.15,
    )
  }
  return { sim, floor, blocked }
}
