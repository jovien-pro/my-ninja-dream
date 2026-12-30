import * as T from 'three'
import { V, clamp, sin, cos } from '../../geo.js'
import { planar } from './space.js'

// The lens of the last picture. The fight ends on a close shot; from there it
// backs away until the whole body of the loser is in the frame, whatever its
// size, with the winner beside it. It never goes through a wall: the way is
// probed at each image, and when it is closed another angle is taken. Nor does it
// film a bench: what hides one of the two costs as much as a wall.
const angles = [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3], rises = [0, 0.22, 0.45, 0.7]
const ease = (t) => t * t * (3 - 2 * t)

// What a body really fills: its solid parts as they stand, not its lights.
export function extent(root) {
  const all = new T.Box3(), part = new T.Box3()
  root.updateWorldMatrix(true, true)
  root.traverseVisible((o) => {
    if (!o.isMesh || !o.geometry?.attributes?.position) return
    const m = Array.isArray(o.material) ? o.material[0] : o.material
    if (!m || m.transparent || m.blending === T.AdditiveBlending) return
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
    all.union(part.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld))
  })
  return all
}

export function finale({ sim, camera, trace = null, reduced = () => false }) {
  let shot = null, search = null, left = 0
  const focus = V(), way = V(), at = V(), box = new T.Box3(), ball = new T.Sphere()

  const direction = (yaw, pitch) => way.set(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch))
  // How far the lens can go from the focus before something is in the way.
  function clear(yaw, pitch, wanted) {
    direction(yaw, pitch)
    const step = Math.max(0.12, wanted / 90)
    for (let r = 0.12; ; r = Math.min(wanted, r + step)) {
      at.copy(focus).addScaledVector(way, r)
      if (at.y < sim.floor(at.x, at.z, 0.19, at.y, true) + 0.2) return Math.max(0.12, r - step - 0.1)
      if (r >= wanted) return wanted
    }
  }
  // How much of the two is behind something, seen from there: 0 to 1. A look crosses
  // the whole village: the search takes one at each image, while the blow still rings.
  const eye = V(), mark = V()
  // The winner standing in front of the loser hides them just as well.
  function* hidden({ loser, winner, friend = null }, size, from) {
    if (size > 4) return 0
    let n = 0
    for (const who of [winner, friend]) {
      if (!who) continue
      const x = loser.x - from.x, z = loser.z - from.z, far = Math.hypot(x, z) || 1, u = who.x - from.x, v = who.z - from.z
      const on = (u * x + v * z) / far, aside = Math.abs(u * z - v * x) / far
      if (on > 0 && on < far - 0.3 && aside < 0.75) n += 0.5 * (1 - aside / 0.75) + 0.1
    }
    if (!trace) return n
    for (const [p, h] of [[loser, 0.35], [winner, 1.1]]) {
      if (!p) continue
      if (trace(from, mark.copy(p).setY(p.y + h))) n += 0.5
      yield
    }
    return n
  }
  // The body and the winner at its side, as one ball.
  function frame({ loser, winner, body }) {
    box.makeEmpty()
    if (body) box.copy(extent(body.root))
    const low = body?.beast?.factor ? body.beast.eye * 0.6 : 1.72
    // Nothing solid to measure: a person, or what the game says of the beast.
    if (box.isEmpty() || !Number.isFinite(box.min.x + box.max.x)) box.setFromCenterAndSize(at.copy(loser).setY(loser.y + low / 2), V(low * 0.6, low, low * 0.6))
    const size = Math.max(box.max.x - box.min.x, box.max.y - box.min.y, box.max.z - box.min.z)
    // A person lies down at full length; a giant sinks where it stands.
    if (!body?.beast?.factor) box.expandByVector(at.set(0.5, 0, 0.5))
    if (winner && planar(loser, winner) < size + 3.4) {
      box.expandByPoint(at.copy(winner))
      box.expandByPoint(at.copy(winner).setY(winner.y + 1.8))
    }
    box.getBoundingSphere(ball)
    const tall = (camera.fov * Math.PI) / 360, broad = Math.atan(Math.tan(tall) * camera.aspect)
    // The tips of nine tails may leave the frame; the body that falls may not.
    const share = body?.beast?.factor ? 0.87 : 0.94
    return { radius: ball.radius, away: (ball.radius * share) / sin(Math.min(tall, broad)), size }
  }
  function* open(scene) {
    const { away, size } = frame(scene)
    focus.copy(ball.center)
    at.copy(camera.position).sub(focus)
    const r = Math.max(0.2, at.length()), yaw = Math.atan2(at.x, at.z), pitch = Math.asin(clamp(at.y / r, -1, 1))
    const wanted = Math.max(r, away), base = clamp(pitch, size > 4 ? 0.12 : 0.16, 0.62)
    // On the last blow look along the fall, then reveal both silhouettes
    // from the side. Sample this angle through the same obstruction tests
    // as all the fallback shots. Tight quarters always win.
    const small = !reduced() && size < 4 && camera.aspect > .91 && scene.winner
    const bearing = small ? Math.atan2(scene.winner.x - scene.loser.x, scene.winner.z - scene.loser.z) : 0
    const turn = small ? .29 * (sin(2 * (bearing - yaw)) >= 0 ? -1 : 1) : 0
    const arc = turn ? [turn, ...angles] : angles
    let best = null, looks = 0
    for (const rise of rises) {
      const ways = arc.map((sweep) => {
        const p = Math.min(1.15, base + rise), free = clear(yaw + sweep, p, wanted)
        return { worth: free / wanted - Math.abs(sweep - turn) * 0.09 - rise * 0.16, yaw: yaw + sweep, pitch: p, r: free, veil: 0 }
      }).sort((a, b) => b.worth - a.worth)
      for (const way of ways) {
        if (best && (way.worth <= best.worth || looks > 5)) break
        looks++
        way.veil = yield* hidden(scene, size, eye.copy(focus).addScaledVector(direction(way.yaw, way.pitch), way.r))
        way.worth -= way.veil
        if (!best || way.worth > best.worth) best = way
      }
      if (best.r > wanted * 0.97 && !best.veil) break
    }
    const veil = yield* hidden(scene, size, camera.position)
    shot = {
      age: 0, from: { r, yaw, pitch, turn: camera.quaternion.clone() }, to: best, offset: focus.clone().sub(scene.loser),
      // A small correction does not deserve a movement for someone who avoids them.
      still: reduced(), needed: away > r * 1.12 || best.r > r * 1.12 || veil > best.veil, last: r, size,
    }
  }
  return {
    // Called at each image of the end, once the bodies have been posed.
    update(elapsed, scene) {
      if (!shot) {
        search ??= open(scene)
        if (!search.next().done) return
        search = null
      }
      shot.age += elapsed
      const { from, to } = shot
      if (shot.still && !shot.needed) return
      const t = shot.still ? +(shot.age > 0.2) : ease(clamp((shot.age - 0.1) / (shot.size > 4 ? 1.05 : 0.8)))
      if (!t) return
      // A body still falling from the air takes the lens down with it.
      focus.copy(scene.loser).add(shot.offset)
      const yaw = from.yaw + (to.yaw - from.yaw) * t, pitch = from.pitch + (to.pitch - from.pitch) * t
      const wanted = from.r + (to.r - from.r) * t
      // Where the fight left it, the lens was allowed to be: only there is it trusted.
      const r = Math.max(Math.min(wanted, from.r) * (1 - t), clear(yaw, pitch, wanted), 0.5)
      camera.position.copy(focus).addScaledVector(direction(yaw, pitch), r)
      camera.lookAt(focus)
      if (t < 1) camera.quaternion.slerp(from.turn, 1 - Math.min(1, t * 1.6))
      shot.last = r
      if (scene.hero) scene.hero.root.visible = camera.position.distanceTo(at.copy(scene.hero.root.position).setY(scene.hero.root.position.y + 1)) > 0.9
    },
    // The picture after the last one starts from there instead of jumping back.
    end() {
      if (shot) left = shot.still ? 0 : clamp(shot.last - shot.from.r, 0, 6)
      shot = search = null
    },
    rest(dt) {
      left = left < 0.01 ? 0 : left * Math.exp(-dt * 3.4)
      return left
    },
    get shot() { return shot },
  }
}
