import { choreography } from './fiveArts.js'
import { V, cos, sin, clamp } from './geo.js'
import { mouthPoint } from './handSigns.js'

// Combat actions share the world collision tests with Naruto's projectile system.
// A delayed strike stores world-space points, including across a regional seam.
export function skillHandler({
  sim,
  light,
  env,
  boards,
  hitTarget,
  restore,
  trace,
  burst,
  impact,
  shoot,
  visual,
  rival,
}) {
  const p = sim.p,
    tasks = [],
    buffs = new Map()
  let bodyVersion = 0
  function detachBody() {
    bodyVersion++
  }
  let summon = null,
    stopAura = null,
    marker = null
  function enhance(art, player) {
    stopAura?.()
    stopAura = art?.personal ? visual.aura(art, player.root, art.duration, player.rig) : null
  }
  function queue(q, wait, fn) {
    tasks.push({ q: q.clone(), wait, fn })
  }
  function buff(a) {
    buffs.set(a.kind, { a, left: a.duration })
  }
  function update(dt) {
    visual.update(dt)
    if (marker && (marker.left -= dt) <= 0) marker = null
    for (const [kind, b] of buffs) {
      const seconds = Math.min(b.left, dt)
      if (kind === 'heal' || kind === 'sense') restore((b.a.refund * seconds) / b.a.duration)
      if ((b.left -= dt) <= 0) buffs.delete(kind)
    }
    for (let i = tasks.length - 1; i >= 0; i--) {
      const job = tasks[i]
      if ((job.wait -= dt) <= 0) {
        tasks.splice(i, 1)
        job.fn(job.q)
      }
    }
    if (summon) {
      const c = summon
      c.life -= dt
      c.timer -= dt
      if (c.shots > 0 && c.timer <= 0) {
        c.timer = 1.84
        c.shots--
        const from = c.q.clone().add(V(0, c.height || 1.13, 0))
        const target = rival() || c.target
        shoot(
          c.a.effect ?? c.a.style,
          from,
          trace(from, target) || target,
          0.24,
          c.a.radius,
          0.42,
          35,
          null,
          c.a,
        )
      }
      if (c.life <= 0) summon = null
    }
  }
  function shift(delta) {
    for (const job of tasks) job.q.add(delta)
    if (summon) {
      summon.q.add(delta)
      summon.target.add(delta)
    }
    if (marker) marker.q.add(delta)
    visual.shift(delta)
  }
  function clear() {
    tasks.length = 0
    buffs.clear()
    summon = stopAura = marker = null
    visual.clear()
  }
  function status() {
    const out = []
    for (const { a, left } of buffs.values()) out.push(a.name + ' · ' + Math.ceil(left) + ' s')
    if (marker) out.push('Retour au sceau · ' + Math.ceil(marker.left) + ' s')
    if (summon) out.push(summon.a.name + ' · ' + Math.ceil(summon.life) + ' s')
    if (light.duel?.boundTime) out.push('Entrave · ' + Math.ceil(light.duel.boundTime) + ' s')
    return out.slice(-2)
  }
  function cast(a, player, yaw, goal, boost) {
    const duel = light.duel
    const here = p.clone().add(V(0, player.beast?.eye || 1.17, 0))
    const ahead = V(-sin(yaw), 0, -cos(yaw))
    const target = goal.clone()
    const power = clamp(a.power * boost),
      r = a.radius * boost
    const end = trace(here, target)
    if (end) target.copy(end)
    const floorPoint = (q) => q.clone().setY(Math.min(q.y, sim.floor(q.x, q.z, 0.19, q.y)))
    function hit(q, scale = 1) {
      if (env.leaf)
        for (const board of boards) {
          if (board.visible && board.position.distanceTo(q) < r + 0.55) hitTarget(board)
        }
      impact(q, r, power * scale, a.effect ?? a.style, q.surface, a.name, a, ahead)
    }
    function castFrom(q) {
      burst(a.effect ?? a.style, q, 0.76)
      visual.field(a, q, 0.64, yaw)
    }
    switch (a.kind) {
      case 'blink':
        castFrom(here)
        if (sim.grounded && (a.swap || a.mark)) {
          const enemy = duel?.position
          let landing = null,
            direction = yaw
          if (a.swap && enemy && rival() && enemy.distanceTo(p) <= a.range) {
            landing = sim.landing(enemy.x, enemy.z, enemy.y)
            if (landing) {
              direction = Math.atan2(landing.x - p.x, landing.z - p.z)
              enemy.copy(p)
              duel.bind(0.5)
            }
          } else if (a.mark) {
            if (marker) {
              landing = sim.landing(marker.q.x, marker.q.z, marker.q.y)
              marker.dismiss()
              marker = null
            } else {
              const reach = Math.min(a.range, here.distanceTo(target))
              for (let d = reach; d >= 1.2; d -= 0.4) {
                const q = p.clone().addScaledVector(ahead, d)
                const foot = sim.landing(q.x, q.z, p.y)
                if (foot && !trace(here, foot.clone().add(V(0, 1.12, 0)))) {
                  landing = foot
                  marker = { q: p.clone(), left: 6, dismiss: visual.marker(p, 6) }
                  break
                }
              }
            }
          }
          if (landing) {
            visual.motion.travel(a, p, landing)
            sim.reset(landing, direction)
            light.faceAfterWarp(direction)
            burst(a.effect ?? a.style, p, 1.6)
            return direction
          }
        }
        sim.blink(yaw, true)
        queue(p, 0.205, (start) => {
          visual.motion.travel(a, start, p)
          burst(a.effect ?? a.style, p, 1.3)
        })
        break
      case 'heal':
        duel?.heal(a.amount)
        buff(a)
        burst('heal', here, 2.4)
        visual.aura(a, player.root, a.duration)
        break
      case 'sense': {
        buff(a)
        burst(a.effect ?? a.style, p, 5)
        const enemy = rival()
        if (enemy) visual.beam(a, here, enemy, 1.12)
        visual.aura(a, player.root, a.duration)
        break
      }
      case 'guard':
      case 'wall': {
        const wall = a.kind === 'wall'
        const center = p.clone().addScaledVector(ahead, wall ? 1.35 : 0)
        duel?.shield(a.duration, wall ? 1 : 0.8, a.reflect)
        visual.field(a, center, a.duration, yaw, wall ? null : p)
        burst(a.effect ?? a.style, center, 1.94)
        buff(a)
        break
      }
      case 'summon': {
        let q
        for (const s of [-1, 1, -0.38, 0.38]) {
          q = p
            .clone()
            .addScaledVector(ahead, 2.03)
            .add(V(s * 2 * cos(yaw), 0, -s * 2 * sin(yaw)))
          q.y = sim.floor(q.x, q.z, 0.24, p.y)
          if (Math.abs(q.y - p.y) < 1.9 && !trace(here, q.clone().add(V(0, 0.84, 0)))) break
          q.copy(p)
        }
        summon?.dismiss?.()
        visual.motion.arrival(a, q, yaw, 1.68)
        burst('frog', q, 2)
        const { dismiss, height } = visual.ally(a, q, a.duration, yaw)
        summon = { a, q, target, life: a.duration, shots: 3, timer: 0.68, dismiss, height }
        break
      }
      case 'beam':
        if (a.breath && player.rig?.skull && !player.beast) {
          const head = player.rig.skull
          const version = bodyVersion
          const anchor = (out) => version === bodyVersion && mouthPoint(head, out)
          queue(target, a.windup, (q) => {
            if (version !== bodyVersion || !player.root.parent) return
            const lips = anchor(V())
            const face = trace(lips, q) || q
            visual.beam(a, lips, face, 0.49, anchor)
            queue(face, 0.12, (at) => hit(at))
          })
          break
        }
        visual.beam(a, here, target, 0.65)
        queue(target, 0.19, (q) => hit(q))
        break
      case 'bind': {
        const ground = floorPoint(target)
        const coffin = choreography(a) === 'sand'
        if (a.pull) light.attractDebris?.(target, r)
        if (a.style === 'shadow' && a.key !== 'hidan') visual.shadow(p, ground, a.duration)
        else if (!coffin) visual.beam(a, here, target, 0.6)
        const rivalPoint = rival()
        if (rivalPoint && rivalPoint.distanceTo(target) <= r + 0.33) {
          duel.impact(target, r, power * (a.key === 'hidan' ? 0.93 : 0.38), a.name)
          duel.bind(a.duration)
        }
        if (env.leaf)
          for (const board of boards)
            if (board.visible && board.position.distanceTo(target) < r) hitTarget(board)
        if (coffin) visual.forms.coffin(ground, a.duration)
        else {
          visual.field(a, ground, a.duration, yaw)
          burst(a.effect ?? a.style, target, 1.3)
        }
        break
      }
      case 'burst':
        visual.field(a, p, 0.83, yaw)
        queue(p.clone().add(V(0, 0.26, 0)), 0.19, (q) => hit(q))
        break
      case 'field': {
        if (a.mirrors) {
          const center = floorPoint(target)
          visual.mirrors(a, center, 1.88, yaw)
          if (rival()?.distanceTo(target) <= r) duel?.bind(1.46)
          for (const sec of [0.74, 1.32]) queue(target, sec, (q) => hit(q, 0.72))
          break
        }
        const meteor = /meteorit|chibaku/.test(a.label)
        visual.field(a, floorPoint(target), meteor ? 1.65 : 1.04, yaw)
        const wait = meteor ? 0.79 : 0.24
        if (a.pull) {
          burst(a.effect ?? a.style, target, r * 0.56)
          light.attractDebris?.(target, r)
          const enemy = rival()
          if (enemy && enemy.distanceTo(target) <= r) duel.bind(wait + 0.87)
        }
        queue(target, wait, (q) => hit(q))
        if (/amaterasu|poison|incendie/.test(a.label)) queue(target, 0.92, (q) => hit(q, 0.35))
        break
      }
      case 'strike':
        for (let i = 0; i < a.hits; i++) {
          const from = here.clone().addScaledVector(V(cos(yaw), 0, -sin(yaw)), i % 2 ? 0.27 : -0.27)
          // Alternate the visible cuts on the same cadence as the damage.
          const aim = from.clone().sub(target)
          const swing = (q) => visual.beam(a, q.clone().add(aim), q, 0.27, null, i)
          if (i) queue(target, 0.083 * i, swing)
          else swing(target)
          queue(target, 0.115 + 0.083 * i, (q) => hit(q, a.hits > 1 ? 0.49 : 1))
        }
        break
    }
  }
  return { update, shift, clear, cast, enhance, status, detachBody }
}
