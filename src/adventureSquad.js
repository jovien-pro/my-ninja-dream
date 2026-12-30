import * as T from 'three'
import { V, clamp, group, cos, sin, mix, PI, TAU } from './geo.js'
import { teammate } from './adventureSquadModels.js'

const ids = ['rino', 'kaede', 'takeru']
const colors = { kaede: [3.8, 0.22, 0.59], rino: [0.1, 3.8, 2.52], takeru: [4.2, 1.8, 0.12] }
// Lateral offset and distance behind the hero, in metres. Slot zero is the
// chosen point runner. The other two retain their left/right ordering.
const formations = {
  wing: [
    [-1.28, -1.58],
    [1.56, -0.44],
    [-1.51, 0.55],
  ],
  guard: [
    [1.02, -1.25],
    [-1.23, -0.76],
    [1.44, 0.85],
  ],
  line: [
    [-0.98, 0.32],
    [-1.08, 1.73],
    [-1.14, 3.14],
  ],
  gather: [
    [-1.46, -2.75],
    [0.12, -3.35],
    [1.46, -2.75],
  ],
  ring: [
    [-5.7, -9.41],
    [0, -11.08],
    [5.7, -9.41],
  ],
  watch: [
    [-2.63, -3.63],
    [1.57, -4.29],
    [2.98, -3.72],
  ],
}
const angles = [0, 0.48, -0.48, 0.94, -0.94, 1.43, -1.43, 1.88, -1.88, 2.52, -2.52, PI]
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const arc = (a, b) => Math.atan2(sin(b - a), cos(b - a))
function signalEffect(parent, id) {
  const pulse = group(parent)
  pulse.visible = false
  const material = new T.MeshBasicMaterial({
    color: new T.Color(...colors[id]),
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const count = id === 'takeru' ? 6 : id === 'rino' ? 5 : 28
  const seal = new T.Mesh(new T.RingGeometry(0.69, 0.733, count), material)
  seal.rotation.x = -PI / 2
  pulse.add(seal)
  const spark = new T.Mesh(new T.OctahedronGeometry(0.073), material)
  const particles = []
  for (let i = 0; i < 8; i++) {
    const star = spark.clone()
    pulse.add(star)
    particles.push(star)
  }
  const lines = Array.from({ length: 2 }, (_, i) => {
    const line = new T.Mesh(new T.TorusGeometry(0.637, 0.012, 4, count), material)
    line.rotation.set(PI / 2, 0.32 - i * 0.64, 0)
    pulse.add(line)
    return line
  })
  return (time, remaining) => {
    pulse.visible = remaining > 0
    if (!pulse.visible) return
    const age = 1 - clamp(remaining / 1.26)
    const radius = 0.49 + 0.46 * sin(age * PI)
    material.opacity = clamp(remaining * 2.7)
    seal.position.y = 0.044
    seal.scale.setScalar(0.68 + 0.9 * age)
    for (const [i, line] of lines.entries()) {
      line.position.y = 0.28 + 1.53 * age + i * 0.26
      line.rotation.y = (i === 0 ? 1 : -1) * 0.52 + 0.22 * sin(time * 6)
      line.scale.setScalar(radius * 1.25)
    }
    for (const [i, star] of particles.entries()) {
      const a = (i * TAU) / 8 + time * 3
      star.position.set(sin(a) * radius, 0.21 + age * 2.12 + cos(3 * a) * 0.12, cos(a) * radius)
      star.scale.set(0.73, 1.28 + sin(a), 0.73)
    }
    pulse.rotation.y = time * 2.74
  }
}

// When the player turns the camera in place, keep the party planted. A
// companion between the lens and either fighter is temporarily culled.
function obstructs(p, hero, eye) {
  if (!eye) return false
  const x = eye.x - hero.x,
    z = eye.z - hero.z
  const dx = p.x - hero.x,
    dz = p.z - hero.z
  const t = (dx * x + dz * z) / Math.max(0.001, x * x + z * z)
  if (t < 0.025 || t > 1.17) return false
  const y = mix(hero.y + 0.94, eye.y, t) - p.y
  return y > -0.37 && y < 2.39 && Math.hypot(dx - x * t, dz - z * t) < 0.55 + 0.18 * t
}
function discard(parent, shared) {
  const geometries = new Set(),
    materials = new Set()
  parent.traverse((node) => {
    if (node.geometry) geometries.add(node.geometry)
    if (node.material && node.material !== shared) materials.add(node.material)
  })
  for (const g of geometries) g.dispose()
  for (const m of materials) m.dispose()
  parent.removeFromParent()
  parent.clear()
}
export function squad3D(game) {
  const { scene, sim, celMat, camera, duel } = game
  const party = group(game.actors ?? scene)
  party.name = 'Équipe de Kaede'
  const hero = sim.p,
    previous = hero.clone(),
    anchor = hero.clone(),
    look = V(),
    crowd = []
  const members = ids.map((id, i) => ({
    id,
    i,
    p: V(),
    target: V(),
    old: V(),
    state: {
      facing: 0,
      turn: 0,
      grounded: true,
      strafe: 0,
      forward: 1,
      velocity: 0,
      verticalSpeed: 0,
      travelled: 0,
    },
    active: false,
    signal: 0,
    stall: 0,
    speed: 0,
    side: i === 0 ? -1 : 1,
    ready: 0,
  }))
  let heading = 0,
    lastMode,
    disposed = false,
    speed = 0,
    stopped = 0
  const height = (x, z, y) => sim.floor(x, z, 0.29, y, false, 1.84)
  function style(m, grade, level) {
    if (m.actor && m.grade === grade && m.level === level) return
    if (m.actor) discard(m.actor.root, celMat)
    m.grade = grade
    m.level = level
    m.actor = teammate(party, celMat, m.id, grade, level)
    m.effect = signalEffect(m.actor.root, m.id)
    m.actor.reset(m.state.facing)
    m.floor = (x, z) => height(x, z, m.p.y)
  }
  function locate(m, x, z, base, enemy) {
    const goal = m.target
    // Lean away before a passer-by reaches our mark. Apply the offset
    // to the desired position, so it remains subject to wall collisions.
    for (const pedestrian of crowd) {
      const dx = x - pedestrian.x,
        dz = z - pedestrian.z
      const gap = Math.hypot(dx, dz)
      if (gap < 0.98) {
        const weight = 1 - gap / 0.98
        x += weight * (gap > 0.012 ? dx / gap : m.side)
        z += weight * (gap > 0.012 ? dz / gap : 0)
      }
    }
    const ax = x - base.x,
      az = z - base.z
    // Collapse the formation around a wall, but keep a personal space and
    // do not place a grounded teammate on the roof of a nearby house.
    for (const angle of angles) {
      const r = angle === 0 ? 1 : Math.abs(angle) < 1 ? 0.89 : 0.78
      const u = base.x + r * (ax * cos(angle) - az * sin(angle))
      const v = base.z + r * (ax * sin(angle) + az * cos(angle))
      const y = height(u, v, base.y)
      if (!Number.isFinite(y) || y - base.y > 1.08 || y - base.y < -1.6) continue
      if (Math.hypot(u - hero.x, v - hero.z) < 0.87 || (enemy && Math.hypot(u - enemy.x, v - enemy.z) < 1.07))
        continue
      if (members.some((o) => o.i < m.i && o.active && Math.hypot(o.target.x - u, o.target.z - v) < 0.84)) continue
      goal.set(u, y, v)
      return true
    }
    return false
  }
  function reset(m, facing) {
    m.p.copy(m.target)
    m.speed = m.stall = 0
    m.actor.reset(facing)
    m.state.facing = facing
    m.active = true
  }
  function advance(m, dt, enemy, pace) {
    const { p, target } = m
    const d = dist(target, p)
    // At 60 Hz a normal stride advances the formation by 7 cm. Applying
    // the arrival radius to a moving slot froze alternate frames.
    if (d < .0001 || (d < .085 && pace < .06)) {
      m.speed = m.stall = 0
      return
    }
    const seek = Math.atan2(target.x - p.x, target.z - p.z)
    const desired = Math.min(19, Math.sqrt(94 * d + pace * pace), pace + 5.9 * d + 0.34)
    m.speed = Math.min(desired, m.speed + dt * 47)
    const move = Math.min(d, m.speed * dt)
    const clearance = dist(hero, p)
    let moved = false
    // Probe shoulders as well as feet. Prefer continuing around the same
    // side of an obstruction to switching sides on every frame.
    for (const a of angles) {
      const yaw = seek + a * m.side,
        s = sin(yaw),
        c = cos(yaw)
      const x = p.x + move * s,
        z = p.z + move * c
      if (Math.hypot(x - hero.x, z - hero.z) < Math.min(0.93, clearance + 0.001)) continue
      if (enemy && Math.hypot(x - enemy.x, z - enemy.z) < 0.99) continue
      if (
        members.some(
          (o) => o !== m && o.active && Math.hypot(o.p.x - x, o.p.z - z) < Math.min(0.744, dist(p, o.p) + 0.001),
        )
      )
        continue
      if (crowd.some((o) => Math.hypot(o.x - x, o.z - z) < Math.min(0.61, dist(p, o) + 0.001))) continue
      const y = height(x, z, p.y)
      if (!Number.isFinite(y) || Math.abs(y - p.y) > 0.68) continue
      if (move > 0.3) {
        const half = height((x + p.x) * 0.5, (z + p.z) * 0.5, p.y)
        if (Math.abs(half - p.y) > 0.65) continue
      }
      if (d - move > 0.31) {
        const ahead = height(x + 0.32 * s, z + 0.32 * c, y)
        if (Math.abs(ahead - y) > 0.67) continue
      }
      if (a < 0) m.side *= -1
      p.set(x, y, z)
      moved = true
      break
    }
    m.stall = !moved || dist(p, target) >= d - move * 0.15 ? m.stall + dt : Math.max(0, m.stall - dt * 0.42)
  }
  function update(dt, time, settings = {}) {
    if (disposed) return
    const { mode = 'follow', formation = 'wing', leader = 'kaede', grade = 1, levels = {}, race } = settings
    dt = clamp(dt, 0.001, 0.05)
    const meeting = settings.meeting
    const model = mode === 'model' && settings.model
    const walking = mode === 'follow'
    const enemy = mode === 'watch' ? duel?.position : null
    const shift = dist(hero, previous)
    const enter = lastMode !== mode || shift > 9 || Math.abs(hero.y - previous.y) > 6
    lastMode = mode
    if (enter) {
      anchor.copy(hero)
      heading = game.yaw()
      if (enemy) {
        anchor.lerp(enemy, 0.52)
        // The combat camera swings towards the right shoulder of the hero.
        heading = Math.atan2(hero.x - enemy.x, hero.z - enemy.z) + 1.08
      }
      stopped = speed = 0
    } else if (walking) {
      speed = mix(speed, shift / dt, 1 - Math.exp(-11 * dt))
      if (shift > .12 * dt) {
        const direction = Math.atan2(previous.x - hero.x, previous.z - hero.z)
        heading += clamp(arc(heading, direction) * (1 - Math.exp(-8.9 * dt)), -5 * dt, 5 * dt)
        stopped = 0
      } else stopped += dt
    }
    previous.copy(hero)
    // Keep moving on the street below a jumping player. Only take up a
    // rooftop formation once the player has actually landed there.
    if (walking) {
      anchor.x = hero.x
      anchor.z = hero.z
      anchor.y = sim.grounded === false ? height(hero.x, hero.z, anchor.y) : hero.y
    }
    const base = anchor
    look.copy(hero)
    if (enemy) look.lerp(enemy, 0.5)
    if (meeting) look.copy(meeting.visitor)
    crowd.length = 0
    if (mode !== 'hidden')
      for (const npc of game.env?.people ?? []) {
        if (npc.available && !npc.dueling && Math.abs(npc.y - base.y) < 1.17 && dist(base, npc) < 6.4)
          crowd.push(npc)
      }
    party.visible = mode !== 'hidden' || !!race
    const slots = formations[walking ? formation : enemy && settings.arena ? 'ring' : mode] ?? formations.wing
    const lead = Math.max(0, ids.indexOf(leader))
    const narrow = camera?.aspect < 1
    const sn = sin(heading),
      cs = cos(heading)
    for (const m of members) {
      const runner = m.id === 'takeru' && race
      if ((!runner && mode === 'hidden') || (model && model.id !== m.id)) {
        m.active = false
        m.signal = 0
        if (m.actor) m.actor.root.visible = false
        continue
      }
      style(m, grade, levels[m.id] ?? 1)
      const { p, actor, state, old } = m
      old.copy(p)
      const slot = !walking ? m.i : m.i === lead ? 0 : m.i < lead ? m.i + 1 : m.i
      const fresh = enter || !m.active || m.racing !== !!runner
      m.racing = !!runner
      if (meeting) {
        const [x, z] = meeting.spots[m.id]
        m.target.set(x, 0, z)
        if (fresh) {
          reset(m, Math.atan2(x - look.x, z - look.z))
          m.ready = 1
          m.signal = 0
        }
      } else if (model) {
        m.target.copy(model.focus)
        if (fresh) {
          reset(m, model.angle)
          m.signal = 0
          m.ready = 1
        }
        model.scale = actor.scale
      } else if (runner) {
        const y = height(race.x, race.z, fresh ? hero.y : p.y)
        m.target.set(race.x, y, race.z)
        if (fresh) reset(m, game.yaw())
        else p.copy(m.target)
      } else {
        const [side, back] = slots[slot]
        const settle = walking && formation !== 'line' ? clamp((stopped - 0.33) * 1.64) : 0
        const x = side * (narrow && formation !== 'line' ? 0.78 : 1) * (1 - 0.13 * settle)
        const z = back + 0.24 * settle
        const found = locate(m, base.x + cs * x + sn * z, base.z + cs * z - sn * x, base, enemy)
        if (!found && (fresh || dist(p, hero) > 12 || Math.abs(p.y - hero.y) > 4)) {
          actor.root.visible = false
          m.active = false
          continue
        }
        const face = walking ? heading : Math.atan2(m.target.x - look.x, m.target.z - look.z)
        if (
          found &&
          (fresh ||
            dist(p, hero) > 13 ||
            Math.abs(p.y - m.target.y) > 3.4 ||
            (m.stall > 1.37 && dist(p, m.target) > 1.75))
        ) {
          reset(m, face)
          old.copy(p)
        } else if (found) advance(m, dt, enemy, walking ? speed : 0)
        const ground = height(p.x, p.z, p.y)
        if (Number.isFinite(ground) && Math.abs(ground - p.y) < 0.68) p.y = ground
      }
      const travelled = fresh ? 0 : dist(old, p)
      const velocity = Math.min(17, travelled / dt)
      let facing = state.facing
      if (model) facing = state.facing = model.angle
      else if (velocity > 0.41) facing = Math.atan2(old.x - p.x, old.z - p.z)
      else if (!runner) {
        if (!walking || m.signal > 0) facing = Math.atan2(p.x - look.x, p.z - look.z)
        else
          facing =
            heading + clamp(arc(heading, Math.atan2(p.x - look.x, p.z - look.z)), -0.62, 0.62) * clamp(stopped)
      }
      const turn = clamp(arc(state.facing, facing) * (1 - Math.exp(-dt * (velocity > 0.4 ? 16 : 6))), -11 * dt, 11 * dt)
      state.turn = turn / dt
      state.facing += turn
      state.forward = velocity > 0.41 ? cos(facing - state.facing) : 1
      state.strafe = velocity > 0.41 ? -sin(facing - state.facing) : 0
      state.travelled = travelled
      state.velocity = velocity
      state.verticalSpeed = fresh ? 0 : (p.y - old.y) / dt
      actor.root.position.copy(p)
      actor.root.visible = meeting
        ? look.y < 3 && !obstructs(p, look, camera?.position)
        : !!model ||
          mode === 'gather' ||
          (!obstructs(p, hero, camera?.position) &&
            (!enemy || !obstructs(p, enemy, camera?.position)) &&
            (!!runner || dist(p, hero) > 0.61))
      m.signal = Math.max(0, m.signal - dt)
      if (!actor.root.visible) continue
      const casting = m.signal > 0.42
      actor.rig.skull.userData.speaking = settings.speaker === m.id
      actor.animate(
        time + m.i * 1.6,
        dt,
        state,
        casting ? 1 : 0,
        state.facing,
        meeting ? meeting.floor : model ? model.floor : m.floor,
      )
      m.ready = mix(m.ready, velocity < 0.22 && m.signal === 0 ? 1 : 0, 1 - Math.exp(-dt * 11))
      actor.gesture(time + m.i * 1.6, m.ready, mode)
      m.effect(time, m.signal)
    }
  }
  return {
    update,
    meeting(room, settings, spots) {
      const parent = party.parent
      room.scene.add(party)
      const config = { ...settings, mode: 'meeting', meeting: { spots, visitor: room.sim.p, floor: () => 0 } }
      return {
        update(dt, time) {
          update(dt, time, config)
        },
        clear() {
          parent.add(party)
          update(0.01, 0, { mode: 'hidden' })
        },
      }
    },
    signal(id) {
      const m = members.find((o) => o.id === id)
      if (m && !disposed) m.signal = 1.26
    },
    clear() {
      if (disposed) return
      disposed = true
      discard(party, celMat)
    },
  }
}
