import * as T from 'three'
import { V, clamp, sin, cos } from '../../geo.js'
import { makeWeapon } from '../../implements.js'

// Real kunais, the ones of the armoury, thrown in a straight line. They stick
// into what they meet. A parry sends one back to its owner, faster.
const item = { kind: 'knife', name: 'Kunaï', model: 'knife', local: true }
const size = 9
const axis = V(1, 0, 0)

function streak() {
  const g = new T.BufferGeometry()
  // Two crossed blades of light behind the ring, bright near the metal.
  const p = [], c = []
  for (const [y, z] of [[0.034, 0], [0, 0.034]]) {
    p.push(0.06, y, z, 0.06, -y, -z, -1.5, 0, 0)
    c.push(1.5, 1.1, 0.62, 1.5, 1.1, 0.62, 0, 0, 0)
  }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }))
  m.material.forceSinglePass = true
  return m
}

export function missiles({ scene, light, trace, fx, audio, floor }) {
  let pool = null
  const from = V(), to = V(), way = V()
  const build = () => {
    pool = Array.from({ length: size }, () => {
      const root = makeWeapon(scene, light.celMat, item)
      const tail = streak()
      root.add(tail)
      root.visible = false
      return { root, tail, p: root.position, v: V(), state: '', age: 0, owner: null, aim: null, blow: null, back: false, past: false }
    })
  }
  const live = (m) => m.state === 'wait' || m.state === 'fly'
  function shoot(owner, start, aim, blow, { delay = 0, spread = 0, speed = 19 } = {}) {
    if (!pool) build()
    const m = pool.find((x) => !x.state) || pool.find((x) => x.state === 'stuck') || pool[0]
    m.owner = owner
    m.aim = aim
    m.blow = blow
    m.back = m.past = false
    m.state = 'wait'
    m.age = -delay
    m.spread = spread
    m.speed = speed
    m.start = start
    m.root.visible = false
    return m
  }
  function leave(m) {
    m.start(from)
    m.p.copy(from)
    m.aim(to)
    way.subVectors(to, from)
    const x = way.x * cos(m.spread) - way.z * sin(m.spread)
    const z = way.z * cos(m.spread) + way.x * sin(m.spread)
    m.v.set(x, way.y, z).setLength(m.speed)
    // Lift for the drop over that distance, so the point arrives level.
    m.v.y += (4 * way.length()) / m.speed / 2
    m.state = 'fly'
    m.age = 0
    m.root.visible = m.tail.visible = true
    audio.slash?.(1)
  }
  function orient(m) {
    way.copy(m.v).normalize()
    m.root.quaternion.setFromUnitVectors(axis, way)
  }
  // Distance from a standing body to the short segment travelled this frame.
  function meets(m, foot, radius, height) {
    const dx = to.x - from.x, dz = to.z - from.z
    const n = dx * dx + dz * dz
    const t = n ? clamp(((foot.x - from.x) * dx + (foot.z - from.z) * dz) / n) : 0
    const y = from.y + (to.y - from.y) * t
    return Math.hypot(from.x + dx * t - foot.x, from.z + dz * t - foot.z) < radius && y > foot.y - 0.05 && y < foot.y + height
  }
  return {
    shoot,
    // reach(m) decides what happens when a point meets a body: it returns
    // 'back' (turned aside), 'stop' (it hit) or '' (it goes through).
    update(dt, bodies, reach) {
      if (!pool) return
      for (const m of pool) {
        if (!m.state) continue
        m.age += dt
        if (m.state === 'wait') {
          if (m.age < 0) continue
          if (!m.owner.standing || m.owner.broken) {
            m.state = ''
            continue
          }
          leave(m)
        }
        if (m.state === 'stuck') {
          if (m.age > 2.4) {
            m.state = ''
            m.root.visible = false
          } else m.root.scale.setScalar(clamp((2.4 - m.age) * 5))
          continue
        }
        m.root.scale.setScalar(1)
        from.copy(m.p)
        m.v.y -= 4 * dt
        to.copy(from).addScaledVector(m.v, dt)
        let done = false
        // Dodged once, a point is behind the player: it does not come back for them.
        for (const b of m.past && !m.back ? [] : bodies(m)) {
          if (!meets(m, b.pos, b.radius, b.height)) continue
          const answer = reach(m, b)
          if (answer === 'back') {
            // Towards the hand that threw it.
            m.back = true
            m.aim = (q) => q.copy(m.owner.pos).setY(m.owner.pos.y + 1.1)
            m.aim(way)
            m.v.subVectors(way, from).setLength(27)
            m.age = 0
            done = true
          } else if (answer === 'stop') {
            m.state = ''
            m.root.visible = false
            done = true
          } else m.past = true
          break
        }
        if (done) {
          if (m.state) orient(m)
          continue
        }
        // Not on a trunk the picture does not show: a point would hang in the air.
        const wall = trace(from, to)
        const ground = floor(to.x, to.z, to.y)
        if (wall || to.y <= ground) {
          if (wall) m.p.copy(wall)
          else m.p.set(to.x, ground + 0.05, to.z)
          orient(m)
          m.root.translateX(-0.2)
          m.state = 'stuck'
          m.age = 0
          m.tail.visible = false
          fx.burst(m.p, 0, 9, 2.2)
          audio.clang?.()
          continue
        }
        m.p.copy(to)
        orient(m)
        if (m.age > 1.8) {
          m.state = ''
          m.root.visible = false
        }
      }
    },
    drop(owner) {
      for (const m of pool || []) if (m.owner === owner && m.state === 'wait') m.state = ''
    },
    clear() {
      for (const m of pool || []) {
        m.state = ''
        m.root.visible = false
      }
    },
    shift(delta) {
      for (const m of pool || []) m.p.add(delta)
    },
    get flying() { return pool ? pool.filter(live).length : 0 },
  }
}
