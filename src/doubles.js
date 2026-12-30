import { V, clamp, sin, cos } from './geo.js'

// Clones share the current outfit's vertex buffers (including the cloth and
// face animation). Their positions and joint rotations remain independent.
export function copyRig(root) {
  const body = root.clone()
  const map = new Map()
  function link(a, b) {
    map.set(a, b)
    for (let i = 0; i < a.children.length; i++) link(a.children[i], b.children[i])
  }
  link(root, body)
  return { body, map }
}

export function doubles({ light, sim, burst, impact, shoot, motion }) {
  const members = []
  function remove(i, smoke = true) {
    const { body } = members[i]
    if (smoke && body.visible) burst('clone', body.position.clone().add(V(0, 0.82, 0)), 1.44)
    body.removeFromParent()
    members.splice(i, 1)
  }
  function clear(smoke = false) {
    for (let i = members.length - 1; i >= 0; i--) remove(i, smoke)
  }
  function cast(art, player, yaw, goal, reveal = 0) {
    clear(true)
    const support = !!art.duration
    for (let index = 0; index < (art.copies || art.assist); index++) {
      const sign = index % 2 === 0 ? -1 : 1,
        row = Math.floor(index * 0.5)
      const span = (1.34 + 1.12 * row) * sign,
        depth = 0.43 + (row % 2) * 0.94 + row * 0.16
      const { body, map } = copyRig(player.root)
      const c = {
        body,
        map,
        art,
        support,
        span,
        depth,
        index,
        age: 0,
        reveal,
        goal: goal.clone(),
        duration: art.duration || 1.05 + index * 0.128,
      }
      const q = position(c, yaw)
      body.position.copy(q)
      body.visible = !reveal
      light.actors.add(body)
      members.push(c)
      if (body.visible) {
        motion?.arrival(art, q, yaw, 0.61)
        burst('clone', q.clone().add(V(0, 0.76, 0)), 1.46)
      }
    }
  }
  function position(c, yaw) {
    const p = sim.p,
      q = p.clone()
    // Compress the formation beside a wall instead of spawning inside it.
    for (let n = 0; n < 6; n++) {
      const r = 1 - 0.145 * n
      q.x = p.x + r * (cos(yaw) * c.span - sin(yaw) * c.depth)
      q.z = p.z - r * (sin(yaw) * c.span + cos(yaw) * c.depth)
      const floor = sim.floor(q.x, q.z, 0.23)
      if (floor > p.y + 0.6) continue
      q.y = Math.max(p.y - 0.52, floor)
      return q
    }
    return q.copy(p)
  }
  function copyShot(a, goal) {
    if (!a.size || a.pattern || a.assist) return
    for (const c of members)
      if (c.support && !c.attack) {
        c.attack = a
        c.fire = c.age + a.windup + 0.065 * c.index
        c.reveal = Math.min(c.reveal, c.fire)
        c.duration = c.fire + 0.39
        c.goal.copy(goal)
      }
  }
  function update(dt, player, yaw) {
    for (let i = members.length - 1; i >= 0; i--) {
      const c = members[i]
      c.age += dt
      const { art, goal, body, map, age, index } = c
      if (age >= c.duration || !map.has(player.root)) {
        remove(i)
        continue
      }
      const q = body.position
      if (!body.visible) {
        if (age < c.reveal) continue
        q.copy(position(c, yaw))
        body.visible = true
        motion?.arrival(art, q, yaw, 0.61)
        burst('clone', q.clone().add(V(0, 0.76, 0)), 1.46)
      }
      for (const [src, dest] of map) {
        if (dest === body) continue
        dest.quaternion.copy(src.quaternion)
        dest.position.copy(src.position)
        dest.visible = src.visible
      }
      const punch = art.id === 'barrage'
      const t = clamp((age - 0.19 - index * 0.124) / 0.41)
      const run = punch && t > 0
      if (run) {
        c.start ??= q.clone()
        q.lerpVectors(c.start, goal, t * (2 - t) * 0.91)
        q.y = Math.max(q.y - t, sim.floor(q.x, q.z, 0.1)) + sin(t * Math.PI) * 0.82
      } else if (c.support) {
        q.lerp(position(c, yaw), 1 - Math.exp(-dt * 13))
      }
      body.rotation.y =
        c.support && !c.attack ? player.root.rotation.y : Math.atan2(q.x - goal.x, q.z - goal.z)
      const rig = player.rig
      const offset = sin(index * 1.79 + age * 3)
      map.get(rig.waist).rotation.y += offset * 0.12
      map.get(rig.chest).rotation.x -= run ? 0.46 * (1 - t) : 0.05 * offset
      const attack = c.attack || art
      const delay = c.fire ?? 0.4 + index * 0.1
      const strike = clamp((age - delay + 0.14) * 8) * clamp((delay + 0.33 - age) * 7)
      for (const l of rig.limbs) {
        if (!l.arm || !map.has(l.arm)) continue
        if (run) map.get(l.leg).rotation.x += l.s * (1 - t) * 0.92
        if ((!c.support || c.attack) && !attack.breath) {
          const pose = l.s === 1 ? l.thrust : l.guardSide
          ;[l.arm, l.hand, l.wrist].forEach((joint, j) => map.get(joint).quaternion.slerp(pose[j], strike))
        }
      }
      if (c.hit || art.assist) continue
      if (run && t === 1) {
        c.hit = true
        impact(goal, art.radius, art.power, art.style, undefined, undefined, art, goal.clone().sub(q))
      } else if (!punch && (c.attack || !c.support) && age >= delay) {
        c.hit = true
        const origin = q.clone().add(V(0, 1.4, 0)),
          target = goal.clone()
        if (!c.attack) target.addScaledVector(V(cos(yaw), 0, -sin(yaw)), 0.87 * c.span)
        const head = attack.breath && map.get(rig.skull)
        shoot(
          attack.effect ?? attack.style,
          origin,
          target,
          c.attack ? Math.min(0.4, attack.size) : art.id === 'army' ? 0.29 : 0.8,
          attack.radius * (c.attack ? 0.58 : 1),
          attack.power * (c.attack ? 0.64 : 1),
          38,
          head ? { head, clone: body, breath: true, art: attack, wait: 0, windup: 0 } : null,
          attack,
        )
      }
    }
  }
  return {
    cast,
    copyShot,
    clear,
    update,
    get count() {
      return members.filter((c) => c.support).length
    },
    shift(delta) {
      for (const c of members) {
        c.goal.add(delta)
        c.start?.add(delta)
        c.body.position.add(delta)
      }
    },
  }
}
