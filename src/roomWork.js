import { InstancedMesh, MeshBasicMaterial, OctahedronGeometry, Object3D } from 'three'
import { Batch, V, cylinder, clamp, cos, sin, METAL, GOLD, WOOD } from './geo.js'
import { workPose } from './roomPose.js'

function mallet(chest, mat) {
  const b = new Batch()
  cylinder(b, 0, -0.096, 0, 0.022, 0.437, 0x864220, WOOD)
  for (const y of [-0.086, 0.187, 0.221]) cylinder(b, 0, y, 0, 0.026, 0.021, 0xd18d37, GOLD)
  b.box(0, 0.29, 0, 0.118, 0.128, 0.201, 0x45495b, 0.012, METAL)
  b.box(0, 0.29, -0.098, 0.115, 0.118, 0.027, 0xb7b9b8, 0.005, METAL)
  return b.mesh(chest, mat)
}

function sparks(scene, forge) {
  const mesh = new InstancedMesh(
    new OctahedronGeometry(),
    new MeshBasicMaterial({ color: forge ? 0xffbb33 : 0xffe6a3 }),
    13,
  )
  mesh.frustumCulled = false
  mesh.layers.set(2)
  mesh.visible = false
  scene.add(mesh)
  const bit = new Object3D()
  return {
    draw(t, origin) {
      mesh.visible = t < 0.44
      if (!mesh.visible) return
      mesh.position.copy(origin)
      for (let i = 0; i < mesh.count; i++) {
        const a = i * 2.4,
          speed = 0.59 + 0.35 * (i % 4)
        bit.position.set(sin(a) * speed * t, t * (1.1 + 0.51 * (i % 5) - 5 * t), cos(a) * speed * t)
        bit.rotation.set(0, a, -sin(a))
        bit.scale.set(0.012, 0.058, 0.012).multiplyScalar(1 - t / 0.44)
        bit.updateMatrix()
        mesh.setMatrixAt(i, bit.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
    },
    dispose() {
      mesh.removeFromParent()
      mesh.dispose()
      mesh.geometry.dispose()
      mesh.material.dispose()
    },
  }
}

export function workAt(visit, item, mat) {
  const { sim, player } = visit
  const p = sim.p,
    { type } = item
  const forge = type === 'forge',
    atStation = type === 'cook' || type === 'weave'
  const yaw = atStation ? item.yaw : Math.atan2(p.x - item.x, p.z - item.z)
  const facing = player.root.rotation.y
  const stand = V(item.x, p.y, item.z)
  const distance = atStation ? 0.71 : Math.min(stand.distanceTo(p), forge ? 0.88 : 0.81)
  if (!atStation) stand.add(V(sin(yaw) * distance, 0, cos(yaw) * distance))
  const height = atStation ? (type === 'cook' ? 1.39 : 1.04) : item.y - p.y
  const contact = V(item.x, item.y, item.z)
  if (type === 'train') contact.add(V(sin(yaw) * 0.27, 0, cos(yaw) * 0.27))
  const hammer = forge && player.rig?.chest ? mallet(player.rig.chest, mat) : null
  const burst = forge || type === 'train' ? sparks(visit.scene, forge) : null
  let hit = -Infinity
  sim.reset(p, facing)
  return {
    impact() {
      hit = visit.time
    },
    draw(t) {
      burst?.draw(visit.time - hit, contact)
      if (player.beast) return
      const blend = clamp(Math.min(t, 1 - t) * 7)
      player.root.position.copy(p).lerp(stand, blend)
      player.root.rotation.y = facing + Math.atan2(sin(yaw - facing), cos(yaw - facing)) * blend
      const pose = workPose(player, type, visit.time, blend, t, distance, height)
      if (hammer) {
        hammer.visible = !!pose
        if (pose) {
          hammer.position.copy(pose.position)
          hammer.quaternion.copy(pose.quaternion)
        }
      }
    },
    dispose() {
      burst?.dispose()
      if (hammer) {
        hammer.removeFromParent()
        hammer.geometry.dispose()
      }
      if (!player.beast) {
        player.root.position.copy(p)
        player.reset(facing)
      }
    },
  }
}
