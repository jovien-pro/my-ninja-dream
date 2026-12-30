import { Group } from 'three'
import { troop, motes } from '../action/props.js'

// Instances keep their place in 32 bits. A town can be 700 km from the origin
// of the world, where that means steps of six centimetres, and a whole army
// would shiver. So every instance is measured from a group laid in the street.
export function ground(parent, { x, y, z }) {
  const root = new Group()
  root.position.set(x, y, z)
  parent.add(root)
  return {
    root,
    troop(mat, count, draw) {
      const set = troop(root, mat, count, draw), near = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, scale: 1 }
      return {
        ...set,
        set(i, p) {
          near.x = p.x - x
          near.y = p.y - y
          near.z = p.z - z
          near.yaw = p.yaw ?? 0
          near.pitch = p.pitch ?? 0
          near.roll = p.roll ?? 0
          near.scale = p.scale ?? 1
          set.set(i, near)
        },
      }
    },
    motes(limit) {
      const dust = motes(root, limit)
      return { update: dust.update, spray: (p, how) => dust.spray({ x: p.x - x, y: p.y - y, z: p.z - z }, how) }
    },
  }
}
