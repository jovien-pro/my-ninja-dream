import { V, clamp, PI, sin, cos } from './geo.js'
import { roomPose } from './roomPose.js'
import { mealProps } from './roomMeal.js'

// Keep the walker's last safe position outside the furniture. Only the rig
// and camera travel to the seat, so even a bed against a wall has a safe exit.
export function restAt(visit, item, camera, mat) {
  const { player, sim, blocked } = visit
  const { root, scale = 1 } = player
  const { x, y, z, yaw } = item
  const bath = item.type === 'bath'
  const lying = item.type === 'sleep'
  const low = item.type === 'kneel'
  const point = V(x, y, z)
  const focus = V(x, y + (lying ? 0.19 : low ? 0.56 : 0.48) * scale, z)
  const from = camera.position.clone()
  const original = {
    yaw: visit.yaw,
    pitch: visit.pitch,
    first: visit.first,
    reach: visit.reach,
    boom: visit.boom,
  }
  const facing = root.rotation.y
  let utensils
  sim.reset(sim.p, facing)

  function view(angle, pitch) {
    const axis = V(sin(angle) * cos(pitch), sin(pitch), cos(angle) * cos(pitch))
    let distance = visit.reach
    // The bath's solid collision volume includes the water around the sitter.
    for (let d = bath ? 1.13 : 0.25; d < distance; d += 0.055) {
      if (blocked(focus.x + d * axis.x, focus.y + d * axis.y, focus.z + d * axis.z)) {
        distance = d - 0.09
        break
      }
    }
    return { axis, distance }
  }
  function recenter() {
    visit.first = !!player.beast
    visit.reach = lying ? 2.65 : item.meal ? 1.94 : 2.22
    const pitch = lying ? 0.88 : bath ? 0.61 : low ? 0.49 : 0.35
    // Prefer a three-quarter view on the chopstick side. Try the other
    // side and higher viewpoints before settling for a tight wall crop.
    const preferred = lying ? PI / 2 : item.meal ? 2.39 : 2.57
    let best = -Infinity
    for (const extra of [0, 0.28, 0.53]) {
      for (const offset of [preferred, -preferred, PI, 1.58, -1.58, 0.85, -0.85, 0]) {
        const angle = yaw + offset,
          elevation = pitch + extra
        const score =
          view(angle, elevation).distance - extra * 0.28 - Math.abs(Math.abs(offset) - preferred) * 0.14
        if (score > best) {
          best = score
          visit.pitch = elevation
          visit.yaw = angle
        }
      }
    }
    if (visit.first) visit.yaw = yaw
  }
  recenter()
  return {
    point,
    recenter,
    toggle() {
      visit.first = !visit.first
      if (visit.first) {
        visit.yaw = yaw
        visit.pitch = lying ? -1 : 0.35
      } else recenter()
    },
    draw(blend, meal, progress) {
      const t = blend * blend * (3 - 2 * blend)
      if (!player.beast) {
        root.position.copy(sim.p).lerp(point, t)
        root.rotation.y = facing + Math.atan2(sin(yaw - facing), cos(yaw - facing)) * t
        const pose = meal ? (low ? 'kneel-' : '') + meal : item.type
        const props = roomPose(player, pose, visit.time, t, progress)
        if (props && t > 0.86 && !utensils) {
          utensils = mealProps(player.rig.chest, mat)
          item.showDish?.(false)
        }
        utensils?.update(t > 0.86 ? meal : null, props, progress, visit.time)
      }
      const { axis, distance } = view(visit.yaw, visit.pitch)
      const first = visit.first || distance < 0.7
      if (!player.beast) root.visible = !first
      if (first) {
        camera.position.set(x, y + (lying ? 0.34 : low ? 0.94 : 0.84) * scale, z)
        if (lying) camera.position.add(V(-0.88 * sin(yaw), 0, -0.88 * cos(yaw)))
        camera.rotation.set(-visit.pitch, visit.yaw, 0, 'YXZ')
      } else {
        camera.position
          .copy(focus)
          .addScaledVector(axis, distance)
          .lerp(from, 1 - t)
        camera.lookAt(V(sim.p.x, sim.p.y + 1.48 * scale, sim.p.z).lerp(focus, t))
      }
      camera.fov = camera.aspect < 1 ? 76 : 57
      camera.updateProjectionMatrix()
    },
    dispose() {
      utensils?.dispose()
      item.showDish?.(true)
      Object.assign(visit, original)
      if (!player.beast) {
        root.visible = true
        root.position.copy(sim.p)
        player.reset(facing)
      }
    },
  }
}
