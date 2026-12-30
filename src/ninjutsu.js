import { artMotion } from './artMotion.js'
import { isBomb } from './biju.js'
import { strikeFor } from './combos.js'
import { techniqueFX } from './techniqueFX.js'
import { skillHandler } from './skillHandler.js'
import * as T from 'three'
import { V, clamp, sin, cos, TAU } from './geo.js'
import { byArt } from './arts.js'
import { elements as affinities } from './discipline.js'
import { chakra } from './chakra.js'
import { castingPose, mouthPoint } from './handSigns.js'
import { breathFX } from './breathFX.js'
import { mantle } from './mantle.js'
import { doubles } from './doubles.js'
import { formingClone, palmOrb } from './rasengan.js'
import { summons } from './summons.js'
import { fracture } from './fracture.js'
import { debris } from './debris.js'
import { shotTrace } from './shotTrace.js'

const colors = {
  blade: [1.32, 0.39, 0.041],
  beast: [0.44, 0.053, 1.36],
  beastwind: [0.54, 0.12, 1.58],
  lava: [1.2, 0.12, 0.02],
  sun: [1.25, 0.57, 0.06],
  sunwind: [1.14, 0.39, 0.045],
  magnet: [0.98, 0.56, 0.14],
  sage: [1, 0.34, 0.06],
  wind: [0.08, 1.02, 0.69],
  blueFire: [0.039, 0.33, 1.53],
  blackFire: [0.4, 0.037, 0.76],
  blackBolt: [0.31, 0.092, 1.12],
  crystal: [1.24, 0.08, 0.51],
  heal: [0.23, 1, 0.43],
  steam: [0.85, 0.61, 0.52],
}
for (const [style, [, hex]] of Object.entries(affinities))
  colors[style] ??= new T.Color(hex).multiplyScalar(1.25).toArray()
const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)')
const elements = ['lava', 'water', 'wind', 'beastwind', 'sunwind', 'magnet', 'planet', 'sun', 'rasengan']

function shuriken() {
  const shape = new T.Shape()
  shape.moveTo(0.23, 0.18)
  for (let i = 0; i < 4; i++) {
    const a = (TAU * i) / 4
    shape.lineTo(cos(a) * 0.08 - sin(a), sin(a) * 0.08 + cos(a))
    shape.lineTo(-cos(a) * 0.18 - sin(a) * 0.23, -sin(a) * 0.18 + cos(a) * 0.23)
  }
  const hole = new T.Path()
  hole.absarc(0, 0, 0.104, 0, TAU, true)
  shape.holes.push(hole)
  return new T.Mesh(
    new T.ExtrudeGeometry(shape, { depth: 0.054, bevelThickness: 0.033, bevelSize: 0.038, bevelSegments: 1 }),
    [new T.MeshBasicMaterial({ color: 0x263244 }), new T.MeshBasicMaterial({ color: 0xb7e6ff })],
  )
}

function decoy(scene) {
  const root = new T.Group()
  const wood = new T.CylinderGeometry(0.206, 0.22, 1.33, 13)
  root.add(
    new T.Mesh(
      wood,
      [0x683817, 0xd19351, 0xc0864a].map((color) => new T.MeshBasicMaterial({ color })),
    ),
  )
  for (let i = 0; i < 15; i++) {
    const a = (TAU * i) / 15
    const stripe = new T.Mesh(
      new T.CylinderGeometry(0.009, 0.015, 1.295 - (i % 4) * 0.1, 4),
      new T.MeshBasicMaterial({ color: i % 3 === 0 ? 0x432513 : 0x9c5126 }),
    )
    stripe.position.set(cos(a) * 0.21, ((i % 3) - 1) * 0.063, sin(a) * 0.21)
    root.add(stripe)
  }
  for (let i = 0; i < 3; i++) {
    const ring = new T.Mesh(
      new T.TorusGeometry(0.051 + i * 0.052, 0.006, 4, 19),
      new T.MeshBasicMaterial({ color: 0x85552b }),
    )
    ring.rotation.x = Math.PI / 2
    ring.position.y = 0.666
    root.add(ring)
  }
  scene.add(root)
  root.visible = false
  return root
}
export function ninjutsu({
  scene,
  light,
  sim,
  env,
  camera,
  audio,
  boards,
  hitTarget,
  restore,
  notify,
  change,
  damage,
  sharedTerrain = null,
}) {
  const p = sim.p,
    fx = chakra(scene),
    breath = breathFX(scene),
    cloak = mantle(scene),
    rubble = debris(scene, sim, light)
  const dents =
    sharedTerrain ??
    fracture({
      light,
      env,
      sim,
      onShear(q, r, power, collapse) {
        rubble.emit(q, r, power, { collapse, shear: true })
      },
      onCollapse(q, r, power, collapse) {
        rubble.emit(q, r, power, { collapse })
        rumble(q, r * 1.6, true)
      },
    })
  const trace = shotTrace(light, dents, p)
  const visual = techniqueFX(scene, light)
  const { motion, craft } = visual
  craft.setFloor((x, z) => dents.terrain(x, z))
  const burst = craft.on ? craft.pop : fx.burst
  const frogs = summons({ scene, light, sim, env, audio, impact, burst, shoot, restore, notify, motion })
  const copies = doubles({ light, sim, burst, impact, shoot, motion })
  const projectiles = [],
    pulses = [],
    log = decoy(scene),
    star = shuriken()
  light.attractDebris = (q, r) => {
    if (damage()) {
      rubble.attract(q, r, 0.49, 0.78)
    }
  }
  const actions = skillHandler({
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
  })
  const spirit = light.u.spiritLight.value[sharedTerrain ? 1 : 0]
  const spiritColor = light.u.spiritColor.value[sharedTerrain ? 1 : 0]
  const flare = light.u.flare.value
  let shake = 0,
    mode = null,
    remaining = 0,
    muted = 0,
    pose = null,
    rasengan = null,
    logTime = 0
  function glow(q, style, k) {
    if (k < flare.w * 0.88) return
    flare.set(q.x, q.y, q.z, k)
    light.u.flareTint.value.fromArray(colors[style] || [0.071, 0.41, 1.05])
  }
  function rumble(q, r, collapse = false) {
    const punch = clamp(r / (6 + 0.56 * p.distanceTo(q)))
    shake = Math.max(shake, Math.pow(punch, 1.32) * 0.13)
    if (muted <= 0 || collapse) {
      audio.breakage(r, collapse)
      muted = 0.092
    }
  }
  function impact(q, r, power, style, face = q.surface, name, art, forward) {
    if (style !== 'blade') light.onImpact?.(q, r, power, style, name)
    // Distinguish the moving contact front from the wider area of damage.
    const height = art ? q.y - dents.terrain(q.x, q.z) : 0
    const pilot = art && visual.forms.collision(art, q, forward, height)
    const shaped = pilot || (art && motion.impact(art, q, r, forward, height))
    if (pose?.contact && pose.score && pose.score === artMotion(art)) pose.struck = pose.age
    if (
      shaped &&
      pose &&
      (pose.form === 'spiral' || pose.form === 'bolt') &&
      ((art.partner && pose.partner) || (art.label === 'mille oiseaux' && pose.contact))
    ) {
      pose.struck = pose.age
    }
    const core = pilot ? (style === 'water' ? 0.61 : style === 'fire' ? 0.72 : 0.34) : shaped ? 0.41 : 1
    if (craft.on && style !== 'blade') craft.hit(style, q, r, power, art, forward, face?.normal)
    else burst(style, q, r * core)
    glow(q, style, Math.min(81, 4 + r * r * 1.08) * (shaped ? 0.46 : 1))
    rumble(q, r)
    const cut = damage() && dents.hit(q, r, power, style)
    if (cut) rubble.emit(q, r, power, { cut, face, style })
  }
  function shoot(
    style,
    from,
    aimPoint,
    size,
    radius,
    power,
    speed = 38,
    charge = null,
    visualArt = charge?.art,
  ) {
    const steel = charge?.pattern === 'stars'
    const mesh = fx.orb(style, steel ? 0.038 : size, craft.on && !steel)
    if (steel) {
      const rotor = star.clone()
      rotor.scale.setScalar(size * 1.6)
      rotor.rotation.x = 0.83
      mesh.add(rotor)
      mesh.userData.rotor = rotor
    }
    mesh.position.copy(from)
    const motif = charge?.art && visual.projectile(mesh, charge.art)
    const sequence = motion.projectile(mesh, visualArt, size, charge?.wait || 0)
    const b = {
      visualArt,
      mesh,
      style,
      size,
      radius,
      power,
      speed,
      goal: aimPoint.clone(),
      charge,
      age: 0,
      velocity: null,
      decorate:
        sequence && motif
          ? (age, flight) => {
              motif(age, flight)
              sequence(age, flight)
            }
          : sequence || motif,
    }
    if (charge) mesh.scale.setScalar(0.02)
    mesh.userData.flying = !charge
    craft.shot(mesh, style, size, visualArt)
    projectiles.push(b)
    return b
  }

  function exposed(from, to) {
    if (trace(from, to)) return false
    const length = from.distanceTo(to)
    const point = V()
    for (let d = 0.25; d < length; d += 0.25) {
      point.lerpVectors(from, to, d / length)
      if (point.y <= dents.terrain(point.x, point.z) + 0.035) return false
    }
    return true
  }
  function rival() {
    const actor = light.enemy?.()
    if (!actor) return
    const b = light.enemyBeast?.()
    const chest = V(actor.x, actor.y + (b?.factor ? b.eye * 0.69 : 1.1), actor.z)
    if (exposed(V(p.x, p.y + 1.1, p.z), chest)) return chest
  }
  // Match the sparring partner's standing capsule. Even a wide orb must
  // reach the exposed side of the target before it can register contact.
  function touches(q, actor, size) {
    if (!actor) return false
    const b = light.enemyBeast?.()
    const y = clamp(q.y, actor.y + 0.34, actor.y + (b?.factor ? b.eye : 1.55))
    const reach = (b?.factor ? b.radius * 0.85 : 0.34) + Math.min(0.37, size * 0.78)
    if ((q.x - actor.x) ** 2 + (q.y - y) ** 2 + (q.z - actor.z) ** 2 > reach * reach) return false
    return exposed(q, V(actor.x, y, actor.z))
  }
  function rushContact(from, end, actor, size) {
    if (!actor) return false
    const steps = Math.max(1, Math.ceil(from.distanceTo(end) / 0.24))
    const q = V()
    for (let i = 1; i <= steps; i++) {
      q.lerpVectors(from, end, i / steps)
      if (!touches(q, actor, size)) continue
      end.copy(q)
      return true
    }
    return false
  }

  // A single, hand-bound orb. No projectile survives a miss or an
  // interruption, and releasing it never clears the support clones.
  function endRasengan() {
    if (!rasengan) return
    const { helper, rush, mesh } = rasengan
    helper?.remove()
    if (rush) sim.haltDash()
    mesh.userData.release()
    rasengan = null
  }
  function updateRasengan(player) {
    const b = rasengan
    const { art, mesh, goal } = b
    const q = mesh.position
    const t = pose.age / art.windup
    if (!b.rush) {
      // Commit only at launch. A sidestep after this point can evade the blow.
      const enemy = b.track && light.enemy?.()
      if (enemy) {
        goal.x = enemy.x
        goal.z = enemy.z
      }
      const dx = p.x - goal.x,
        dz = p.z - goal.z
      const gap = Math.hypot(dx, dz)
      if (gap > 0.01) pose.yaw = Math.atan2(dx, dz)
      b.forward.set(-sin(pose.yaw), 0, -cos(pose.yaw))
      mesh.rotation.y = pose.yaw + Math.PI
      const f = clamp((t - 0.36) / 0.58)
      mesh.visible = f > 0
      mesh.userData.charge = 0.65 + 0.35 * Math.min(t, 1)
      const finish = clamp((t - 0.87) / 0.13)
      mesh.scale.setScalar(Math.max(0.001, 0.72 * f * (2 - f) + 0.28 * finish))
      palmOrb(player, q, art.size * mesh.scale.x)
      if (t >= 0.21 && t < 0.93) {
        b.helper ??= formingClone(player, light, sim, burst, trace)
        b.helper.shape(q, (t - 0.21) / 0.72)
      } else if (b.helper) {
        b.helper.remove(true)
        b.helper = null
      }
      if (t < 1) {
        if (mesh.visible) glow(q, b.style, f * 1.53)
        return
      }
      let distance = clamp(gap - (b.targeted ? 0.92 * player.scale : 0), 0, art.range)
      b.rush = true
      b.previous = p.clone().setY(q.y)
      // Even at 20 fps the body must not travel a whole step through a
      // thin partition before the sweep of the palm detects it.
      const end = b.previous.clone().addScaledVector(V(-sin(pose.yaw), 0, -cos(pose.yaw)), distance + 1)
      const barrier = trace(b.previous, end)
      if (barrier) distance = clamp(b.previous.distanceTo(barrier) - 0.53 * player.scale, 0, distance)
      b.until = pose.age + distance / art.speed
      sim.face(pose.yaw)
      sim.rush(pose.yaw, distance, art.speed)
      audio.swing()
    } else palmOrb(player, q, art.size)
    glow(q, b.style, 1.95)
    const from = b.previous
    const wall = trace(from, q)
    if (wall) q.copy(wall)
    const hit = rushContact(from, q, light.enemy?.(), art.size)
    let board
    if (env.leaf && boards.length) {
      const path = new T.Line3(from, q)
      const point = V()
      board = boards.find(
        (m) =>
          m.visible &&
          path.closestPointToPoint(m.position, true, point).distanceToSquared(m.position) < 1.07 ** 2,
      )
    }
    if (board) {
      hitTarget(board)
      burst(b.style, board.position, Math.min(2.26, b.radius))
      audio.hit()
    } else if (hit || wall || q.y <= dents.terrain(q.x, q.z)) {
      impact(q, b.radius, b.power, b.style, hit ? undefined : wall?.surface, art.name, art, b.forward)
    } else if (pose.age + 1e-8 >= b.until) {
      // An aimed miss dissipates harmlessly. In free exploration an
      // untargeted rush can still break the ground at the end of its run.
      if (b.targeted || light.enemy?.()) burst(b.style, q, 0.68)
      else impact(q, b.radius, b.power, b.style, undefined, art.name, art, b.forward)
    } else {
      from.copy(q)
      return
    }
    endRasengan()
  }

  // Ray from the viewing plane, then a second sweep from the moving hand.
  // This keeps the reticle accurate even with a shoulder offset or a low wall.
  function aim(yaw, pitch, cursor, direct) {
    const dir = V(-sin(yaw) * cos(pitch), -sin(pitch), -cos(yaw) * cos(pitch))
    const eye = p.clone().add(V(0, 1.48, 0))
    let origin = eye
    if (!direct) {
      camera.updateWorldMatrix(true, false)
      origin = camera.position
      dir
        .set(cursor?.x || 0, cursor?.y || 0, 0.5)
        .unproject(camera)
        .sub(origin)
        .normalize()
    }
    const opponent = rival()
    if (opponent) {
      const line = opponent.clone().sub(origin)
      const depth = line.dot(dir)
      const radius = cursor ? 0.62 + 0.014 * depth : 0.91 + 0.14 * depth
      const ahead = (p.x - opponent.x) * sin(yaw) + (p.z - opponent.z) * cos(yaw)
      // The giant camera orbits to a side view. Preserve keyboard lock
      // along the fighter's axis even when the reticle is between bodies.
      if (!cursor && ahead > 0 && (light.enemyBeast?.()?.factor || light.casterBeast?.()?.factor))
        return { goal: opponent, duel: true }
      if (
        (cursor || ahead > 0) &&
        depth > 0 &&
        depth < 40 &&
        line.lengthSq() - depth * depth <= radius * radius
      )
        return { goal: opponent, duel: true }
    }
    if (env.leaf) {
      const look = cursor
        ? dir
        : V(-sin(yaw) * cos(pitch), -sin(pitch) * 0.67, -cos(yaw) * cos(pitch)).normalize()
      let best = cursor ? 0.997 : 0.985,
        board
      for (const b of boards) {
        if (!b.visible) continue
        const u = b.position.clone().sub(cursor ? origin : eye)
        if (u.length() > 39) continue
        const dot = u.normalize().dot(look)
        if (dot > best) {
          best = dot
          board = b
        }
      }
      if (board) return { goal: board.position.clone() }
    }
    const q = V()
    const near = Math.max(0.4, eye.clone().sub(origin).dot(dir) + 0.28)
    const wall = trace(q.copy(origin).addScaledVector(dir, near), origin.clone().addScaledVector(dir, 88))
    const range = wall ? wall.distanceTo(origin) : 88
    for (let d = near; d < range; d += d < 12 ? 0.16 : 0.34) {
      q.copy(origin).addScaledVector(dir, d)
      if (q.y <= dents.terrain(q.x, q.z) + 0.035) return { goal: q }
    }
    if (wall) return { goal: wall }
    // With no surface in sight, a low shot curves back down to the
    // terrain. Deliberate high-angle casts continue out into the sky.
    return { goal: origin.clone().addScaledVector(dir, 89), arc: dir.y < 0.34 }
  }
  function makeShot(a, yaw, goal, boost, arc, duel, signs) {
    const count = a.pattern === 'pair' ? 2 : a.count || 1
    const right = V(cos(yaw), 0, -sin(yaw))
    const forward = V(-sin(yaw), 0, -cos(yaw))
    function launch(i, style, size, radius, power, wait, offset, height, target) {
      // Two sides of the same formation can use different elements.
      // Keep that purely visual variant separate from targeting flags.
      const display =
        style === (a.effect ?? a.style)
          ? a
          : {
              ...a,
              partner: false,
              style,
              effect: style,
              color: affinities[style]?.[1],
              size,
            }
      const source = {
        arc,
        name: a.name,
        art: a.personal ? a : null,
        offset: duel ? target.clone().sub(goal) : null,
        windup: a.windup,
        wait,
        side: right.clone().multiplyScalar(offset),
        height,
        forward,
        echo: a.echo,
        seal: a.seal,
        pull: a.pull,
        storm: a.storm,
        pattern: a.pattern,
        yaw,
        hand: !a.pattern && i === 0,
        breath: signs?.breath && i >= 0 && i < count && style === (a.effect ?? a.style),
        signing: signs?.motion === 'seal',
        carry: signs?.contact,
      }
      if (source.breath) {
        signs.end = Math.max(signs.end, signs.windup + signs.hold + wait + 0.16)
        source.arc = false
      }
      shoot(
        style,
        p,
        target,
        size,
        Math.min(16, radius * boost),
        clamp(power * boost),
        a.speed * (mode?.id === 'cloak' ? 1.42 : 1),
        source,
        display,
      )
    }
    for (let i = 0; i < count; i++) {
      const u = i - (count - 1) * 0.5
      let style = a.effect ?? a.style,
        x = 0.43,
        y = 1.22,
        delay = 0
      const target = goal.clone()
      if (a.size > 0.52 || a.style.endsWith('wind')) {
        x = 0.21
        y = 2.09 + a.size * 1.19
      }
      switch (a.pattern) {
        case 'stars':
          delay = 0.109 * i
          y += 0.22 - i * 0.17
          target.y -= i * 0.35
          break
        case 'pair':
          if (!i && a.id === 'asura') style = 'beastwind'
          x = u * (1.72 + a.size * 2.83)
          y += 0.17
          target.addScaledVector(right, u * (a.id === 'asura' ? 9.5 : 1.04))
          break
        case 'arc':
          if (a.id === 'sixwind') style = elements[i]
          y = 3.78 + count * 0.31 - 0.137 * u * u
          x = 1.65 * u
          delay = 0.066 * i
          target.addScaledVector(right, u * 3.13)
          break
        case 'fan':
          x = 0.71 * u
          y += 0.76 - 0.063 * u * u
          delay = 0.071 * i
          target.addScaledVector(right, u * clamp(p.distanceTo(goal) * 0.144, 1.21, 4.15))
          break
        case 'drill':
          x = cos(i * 2.47) * 0.84
          y += 0.3 + sin(i * 2.47) * 0.63
          delay = i * 0.139
          break
      }
      launch(i, style, a.size, a.radius, a.power, delay, x, y, target)
    }
    if (mode?.id === 'paths' && count === 1) {
      for (const s of [-1, 1])
        launch(
          s,
          'beast',
          0.15,
          2.1,
          0.42,
          0.18 + s * 0.057,
          s * 0.81,
          1.85,
          goal.clone().addScaledVector(right, s),
        )
    }
    copies.copyShot(a, goal)
  }
  function pulse(q, wait, r, power, style, face, name, art, forward) {
    pulses.push({ q: q.clone(), wait, r, power, style, face, name, art, forward })
  }
  function strike(b, face) {
    const q = b.mesh.position,
      c = b.charge
    if (c?.pull || c?.seal) visual.vortex(q, b.radius, c.art?.color ?? 0xffbb4f, true)
    if (c?.pull) {
      burst('sun', q, b.radius * 0.56)
      if (damage()) {
        rubble.attract(q, b.radius, 0.58, 0.54)
      }
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6
        const reach = V(cos(a), 0.28 + sin(a * 3.1) * 0.52, sin(a))
        for (let j = 1; j <= 4; j++)
          pulse(q.clone().addScaledVector(reach, b.radius * (1 - j * 0.204)), j * 0.101, 0.98, 0, 'sun')
      }
      pulse(q, 0.54, b.radius, b.power, b.style, face, c.name, b.visualArt, c.forward)
      return
    }
    if (c?.storm) {
      visual.vortex(q, b.radius, c.art?.color ?? 0x62ffed)
      for (let i = 1; i <= 2; i++)
        pulse(
          q.clone().add(V(0, i * b.radius * 0.74, 0)),
          0.19 * i,
          b.radius * (1 - 0.13 * i),
          b.power,
          b.style,
          undefined,
          c.name,
          b.visualArt,
          c.forward,
        )
    }
    if (c?.seal) {
      burst('magnet', q, b.radius * 0.79)
      if (damage()) rubble.attract(q, b.radius, 0.44, 0.62)
      pulse(q, 0.62, b.radius, b.power, b.style, face, c.name, b.visualArt, c.forward)
      return
    }
    impact(q, b.radius, b.power, b.style, face, c?.name, b.visualArt, c?.forward ?? b.velocity)
    for (let j = 0; j < c?.echo; j++) {
      const n = c.echo === 1 ? 0.37 : 0.69
      const angle = (TAU * j) / c.echo
      const at = q.clone().add(V(sin(angle) * b.radius * n, -0.09 * b.radius, cos(angle) * b.radius * n))
      pulse(
        at,
        0.21 + j * 0.136,
        b.radius * (c.echo === 1 ? 0.91 : 0.52),
        b.power * 0.86,
        b.style,
        undefined,
        c.name,
        b.visualArt,
        c.forward,
      )
    }
  }
  function advance(b, dt, kid, player) {
    const q = b.mesh.position,
      c = b.charge
    const opponent = light.enemy?.()
    b.age += dt
    b.decorate?.(b.age, !!b.velocity)
    if (b.mesh.userData.rotor) b.mesh.userData.rotor.rotation.z = b.age * 44
    if (!b.velocity) {
      if (c) {
        const progress = c.windup ? (b.age - c.wait) / c.windup : 1
        const f = clamp(c.signing ? (progress - 0.68) / 0.32 : progress)
        b.mesh.userData.charge = f
        b.mesh.visible = f > 0
        if (c.breath) {
          mouthPoint(c.head ?? player.rig.skull, q)
          // A breath is invisible during the signs. The flare and the orb
          // both begin at the moving lips, never at the player's wrist.
          b.mesh.visible = f === 1
          if (f < 1) return false
          b.born = c.wait + c.windup
          b.delay = dt - clamp(b.age - b.born, 0, dt)
          dt -= b.delay
        } else {
          q.copy(p)
            .add(c.side)
            .addScaledVector(c.forward, 0.34 + f * 0.23)
          q.y += c.height * (kid ? 0.869 : 1) + (player.beast ? player.beast.eye - 1.02 : 0)
          if (c.hand && (c.height < 1.6 || (player.beast?.factor && c.art && isBomb(c.art)))) {
            player.rig.limbs[1].wrist.getWorldPosition(q)
            q.addScaledVector(c.forward, player.beast?.factor ? b.size + 0.45 : 0.13 + b.size * 0.58)
            q.y += b.size * 0.42
          }
          if (c.pattern === 'contact') {
            if (b.age >= 0.15 && !c.rush) {
              c.rush = true
              sim.blink(c.yaw, true)
            }
            if (c.rush) {
              q.copy(p).addScaledVector(c.forward, 0.91)
              q.y += kid ? 0.9 : 1.04
              const from = c.previous ?? p.clone().setY(q.y)
              const contact = trace(from, q)
              if (contact) q.copy(contact)
              if (
                rushContact(from, q, opponent, b.size) ||
                contact ||
                f === 1 ||
                q.y <= dents.terrain(q.x, q.z)
              ) {
                sim.haltDash()
                strike(b, contact?.surface)
                return true
              }
              c.previous = from.copy(q)
            }
            // Keep the collision sweep in front of the runner, but attach
            // the visible lightning or orb to the animated palm until contact.
            if (c.carry) {
              player.rig.limbs[1].wrist.getWorldPosition(q)
              q.addScaledVector(c.forward, 0.13 * player.scale)
            }
          }
          b.mesh.scale.setScalar(Math.max(0.004, f * (2 - f)))
          glow(q, b.style, f * (1 + b.size * 2.6))
        }
        b.mesh.lookAt(b.goal)
        if (f < 1) return false
        if (!c.wait && !c.clone) audio.swing()
      }
      // A wall between the torso and an extended hand must stop the
      // launch, even when the centre of the orb already lies beyond it.
      if (c) {
        const blocked = trace((c.clone?.position ?? p).clone().add(V(0, kid ? 1.06 : 1.28, 0)), q)
        if (blocked) {
          q.copy(blocked)
          strike(b, blocked.surface)
          return true
        }
        // Track only during the wind-up. The opponent can still dodge
        // once the projectile has left the caster's hand.
        if (c.offset) {
          const chest = rival()
          if (chest) b.goal.copy(chest).add(c.offset)
        }
      }
      b.mesh.userData.charge = 1
      b.mesh.userData.flying = true
      b.velocity = b.goal.clone().sub(q).normalize().multiplyScalar(b.speed)
      if (c?.arc) {
        const flight = 34 / b.speed
        b.gravity = (2 * Math.max(1.7, q.y - p.y + b.velocity.y * flight + 0.3)) / (flight * flight)
      }
      b.life = 91 / b.speed
      b.mesh.lookAt(b.goal)
    }
    if (c?.breath) {
      // Grow over the first metres. A full-size sphere at the origin
      // would hide the face even when the centre starts exactly on a lip.
      const travelled = (b.age - b.born) * b.speed
      const u = clamp(travelled / (0.91 + b.size * 3.2))
      b.mesh.scale.setScalar(0.024 + 0.976 * u * u * (3 - 2 * u))
    }
    glow(q, b.style, (1.24 + b.size * 2.4) * b.mesh.scale.x)
    // Cache the next obstruction in world space. A preceding volley can
    // remove it in the same frame. Curved flights use short chords.
    if (!b.checked || b.checked < dt || b.revision !== dents.version) {
      const travel = b.gravity ? Math.max(dt, 3.6 / b.speed) : b.life
      const end = q.clone().addScaledVector(b.velocity, travel)
      if (b.gravity) end.y -= 0.5 * b.gravity * travel * travel
      b.contact = trace(q, end)
      // An unfurled banner can sweep across the path during the flight.
      b.checked = trace.moving ? dt : travel
      b.revision = dents.version
    }
    if (c?.breath && !b.exhaled) {
      b.exhaled = true
      const head = c.head ?? player.rig.skull
      const limit = Math.min(q.distanceTo(b.goal), b.contact ? q.distanceTo(b.contact) : Infinity)
      breath.emit(
        (out) => (c.clone && !c.clone.parent ? false : mouthPoint(head, out)),
        b.velocity,
        c.art.color,
        b.size,
        c.wait || c.pattern ? 0.145 : 0.24,
        b.speed,
        limit,
        b.delay,
      )
    }
    b.checked -= dt
    const steps = Math.max(1, Math.ceil((dt * b.speed) / 0.24))
    for (let i = 0; i < steps; i++) {
      if (b.gravity) b.velocity.y -= (b.gravity * dt) / steps
      q.addScaledVector(b.velocity, dt / steps)
      const crossed = b.contact && b.contact.dot(b.velocity) <= q.dot(b.velocity)
      if (crossed) q.copy(b.contact)
      if (crossed || q.y <= dents.terrain(q.x, q.z) + 0.035 || touches(q, opponent, b.size)) {
        strike(b, crossed ? b.contact.surface : undefined)
        return true
      }
      const board = env.leaf && boards.find((m) => m.visible && q.distanceToSquared(m.position) < 1.07 ** 2)
      if (board) {
        hitTarget(board)
        const radius = Math.min(2.26, b.radius)
        const height = q.y - dents.terrain(q.x, q.z)
        const shaped =
          b.visualArt &&
          (visual.forms.collision(b.visualArt, q, b.velocity, height) ||
            motion.impact(b.visualArt, q, radius, b.velocity, height))
        burst(b.style, q, radius * (shaped ? 0.52 : 1))
        audio.hit()
        return true
      }
    }
    b.life -= dt
    if (b.life <= 0) {
      burst(b.style, q, b.radius * 0.57)
      return true
    }
    return false
  }
  function cast(a, player, yaw, pitch, cursor, direct, lockedTarget = null) {
    const { id, style } = a
    // Opponents commit to a world-space target during their warning. A sideways
    // step after that point can evade the same projectile the player uses.
    endRasengan()
    const { goal, arc, duel } = lockedTarget
      ? { goal: lockedTarget.clone() }
      : aim(yaw, pitch, cursor, direct)
    let track = duel
    if (a.partner && !track && !cursor && !lockedTarget) {
      const target = rival()
      if (target) {
        const dx = p.x - target.x,
          dz = p.z - target.z
        if (dx * sin(yaw) + dz * cos(yaw) > 0.5 * Math.hypot(dx, dz)) {
          goal.copy(target)
          track = true
        }
      }
    }
    // Short-range blows and the clone rush have no travelling projectile.
    // Clip their endpoint against cover between the player and the reticle.
    const here = p.clone().add(V(0, 1.2, 0))
    if (a.range) {
      goal.sub(here).clampLength(0, a.range).add(here)
      const blocked = trace(here, goal)
      if (blocked) goal.copy(blocked)
    }
    const direction = goal.clone().sub(p).normalize()
    yaw = Math.atan2(-direction.x, -direction.z)
    sim.face(yaw)
    const boost = mode?.boost || 1
    pose = null
    const signs = castingPose(a, player, yaw, goal)
    motion.cast(a, p, yaw, clamp(player.beast?.eye / 1.6 || player.scale || 1, 0.52, 3.4), mode === a)
    if (a.size) {
      if (a.partner && signs) {
        const mesh = fx.orb(style, a.size, craft.on)
        mesh.visible = false
        craft.shot(mesh, style, a.size, a)
        visual.forms.charge(mesh, a)
        mesh.rotation.y = yaw + Math.PI
        rasengan = {
          forward: V(-sin(yaw), 0, -cos(yaw)),
          art: a,
          style,
          mesh,
          goal,
          track,
          targeted: !!(track || lockedTarget),
          radius: a.radius * boost,
          power: clamp(a.power * boost),
        }
      } else {
        if (a.assist) copies.cast(a, player, yaw, goal)
        makeShot(a, yaw, goal, boost, arc, duel, signs)
      }
      pose = signs ?? {
        physical: artMotion(a),
        yaw,
        age: 0,
        windup: a.windup,
        dual: a.pattern === 'pair',
        high: a.size > 0.52 || a.style.endsWith('wind'),
        push: 0,
      }
      audio.focus(style, a.windup)
      return signs ? signs.end - 0.1 : a.windup + 0.23
    }
    audio.swing()
    if (a.personal && !['mode', 'clone'].includes(a.kind)) {
      yaw = actions.cast(a, player, yaw, goal, boost) ?? yaw
      const windup = a.kind === 'strike' ? 0.113 : a.windup
      pose = signs
        ? { ...signs, yaw }
        : {
            physical: artMotion(a),
            yaw,
            age: 0,
            windup,
            push: 0,
            dual: ['guard', 'wall', 'burst', 'heal', 'bind'].includes(a.kind),
            high: a.kind === 'field',
          }
      if (a.kind === 'strike' || (a.kind === 'burst' && ['taijutsu', 'steel'].includes(a.style))) {
        const step = /pied|talon|coup de pied|tourbillon/.test(a.label)
          ? 1
          : a.hits > 1 || a.kind === 'burst'
            ? 2
            : 0
        const move = strikeFor(a.key, player.drawn, step, !sim.grounded, false)
        Object.assign(pose, move, { sword: true, phase: 0, spin: 0 })
      }
      audio.focus(style, windup)
      return signs ? signs.end - 0.1 : windup + 0.28
    }
    if (a.group === 4) {
      mode = mode === a ? null : a
      remaining = mode ? a.duration : 0
      actions.enhance(mode, player)
      if (mode?.label?.includes('susano')) {
        if (mode.key === 'itachi') spiritColor.set(1.6, 0.24, 0.046)
        else if (mode.key === 'sasuke') spiritColor.set(0.69, 0.17, 1.53)
        else spiritColor.set(0.092, 0.53, 1.57)
      }
      if (mode && craft.on) craft.surge(a, p, yaw, clamp(player.scale || 1, 0.6, 2))
      else burst(a.effect ?? style, p.clone().add(V(0, 0.84, 0)), 2.41)
      audio.bell(mode ? 196 : 110)
    } else if (a.group === 5 && !a.copies) {
      frogs.cast(id, p, direction, goal, a)
      audio.focus(style, 0.57)
      audio.bell(id === 'choir' ? 294 : 73.42)
    } else if (a.copies) {
      copies.cast(a, player, yaw, goal, signs?.motion === 'clone' ? signs.windup : 0)
      audio.focus('clone', 0.28)
    } else if (id === 'recall') {
      const n = copies.count
      restore(n * 12)
      copies.clear(true)
      if (n) burst('heal', p, 1.9)
      notify(n ? 'Clones dissipés  ·  +' + 12 * n + ' chakra' : 'Aucun clone à rappeler')
    } else if (id === 'swap' || id === 'change') {
      burst('clone', p.clone().add(V(0, 0.85, 0)), 1.92)
      if (id === 'change') change()
      else {
        logTime = 2.8
        log.position.copy(p)
        log.visible = true
        sim.blink(yaw + Math.PI, true)
      }
    } else if (id === 'steam') {
      pulse(p, 0.23, a.radius * boost, a.power, style, undefined, a.name, a, direction)
    } else if (a.range) {
      const hits = id === 'palm' ? 9 : 3
      for (let j = 1; j < hits; j++)
        pulse(here.clone().lerp(goal, j / hits), 0.138 + j * 0.025, 0.72, 0, style)
      pulse(
        goal,
        0.138 + hits * 0.025,
        a.radius * boost,
        clamp(a.power * boost),
        style,
        undefined,
        a.name,
        a,
        direction,
      )
      pose = { yaw, age: 0, windup: 0.154, push: 0 }
    }
    if (signs) pose = signs
    return signs ? signs.end - 0.1 : 0.415
  }
  function update(dt, player, yaw, kid, energy) {
    actions.update(dt)
    muted -= dt
    if (!sharedTerrain) flare.w *= Math.exp(-dt * 9)
    if (pose) {
      pose.age += dt
      pose.push = clamp((pose.age - pose.windup + 0.087) * 7.8)
      if (pose.sword) {
        pose.phase = clamp(pose.age / pose.duration)
        pose.spin = (pose.turn || 0) * TAU * clamp((pose.phase - 0.045) / 0.46)
      }
      if (pose.sword ? pose.phase >= 1 : pose.age > (pose.end ?? pose.windup + 0.51)) pose = null
    }
    if (mode) {
      remaining -= dt
      if (mode.regen) light.duel?.heal(3 * dt)
      if (mode.id === 'sage') restore(9 * dt)
      if (mode.id === 'baryon') restore(-19 * dt)
      if (remaining <= 0 || (mode.id === 'baryon' && energy <= 0.05)) mode = null
    }
    spirit.w = 0
    if (mode?.label?.includes('susano')) {
      spirit.set(
        p.x,
        p.y + 2.17,
        p.z,
        (1.24 + 0.17 * sin(5 * remaining)) * clamp(remaining) * clamp((mode.duration - remaining) * 2.5),
      )
    }
    if (log.visible) {
      logTime -= dt
      log.position.y = sim.floor(log.position.x, log.position.z, 0.11) + 0.69
      log.rotation.set(0.11, 1, 0.18)
      log.scale.setScalar(clamp(logTime * 2.8))
      log.visible = logTime > 0
    }
    for (let i = pulses.length - 1; i >= 0; i--) {
      const v = pulses[i]
      if ((v.wait -= dt) > 0) continue
      if (v.power) impact(v.q, v.r, v.power, v.style, v.face, v.name, v.art, v.forward)
      else burst(v.style, v.q, v.r)
      pulses.splice(i, 1)
    }
    copies.update(dt, player, yaw)
    if (rasengan) updateRasengan(player)
    frogs.update(dt, p)
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const b = projectiles[i]
      if (advance(b, dt, kid, player)) {
        b.mesh.userData.release()
        projectiles.splice(i, 1)
      }
    }
    if (!sharedTerrain) dents.update(dt)
    rubble.update(dt)
    breath.update(dt)
    fx.update(dt)
    cloak.update(dt, player, mode?.personal ? null : mode)
    shake = Math.max(shake, craft.kick())
    if (camera && shake > 0.0007) {
      if (reduceMotion.matches) {
        shake = 0
        return
      }
      const t = light.u.time.value
      camera.position.x += shake * sin(104 * t)
      camera.position.y += shake * cos(121 * t)
      camera.rotateZ(shake * 0.096 * sin(51 * t))
      shake *= Math.exp(-dt * 6.45)
    }
  }
  function status() {
    const out = actions.status()
    if (mode) out.push(mode.name + ' · ' + Math.ceil(remaining) + ' s')
    if (frogs.active) out.push(byArt.get(frogs.active).name + ' · ' + Math.ceil(frogs.remaining) + ' s')
    if (copies.count) out.push(copies.count + (copies.count === 1 ? ' clone' : ' clones'))
    return out.join('\n')
  }
  function shift(delta) {
    if (!sharedTerrain) dents.shift(p.x, p.z)
    actions.shift(delta)
    fx.shift(delta)
    copies.shift(delta)
    if (rasengan) {
      rasengan.goal.add(delta)
      rasengan.previous?.add(delta)
      rasengan.helper?.shift(delta)
    }
    frogs.shift(delta)
    rubble.shift(delta)
    log.position.add(delta)
    for (const b of projectiles) {
      b.goal.add(delta)
      b.charge?.previous?.add(delta)
      b.checked = 0
    }
    for (const v of pulses) v.q.add(delta)
  }
  function clear() {
    endRasengan()
    actions.clear()
    copies.clear()
    frogs.clear()
    fx.clear()
    breath.clear()
    cloak.clear()
    rubble.clear()
    log.visible = false
    mode = pose = null
    spirit.w = 0
    if (!sharedTerrain) flare.w = 0
    shake = projectiles.length = pulses.length = 0
  }
  return {
    // Keep terrain and shots already in flight. A charge still attached
    // to the old wrist must not reappear at the new rig's mouth.
    changeBody() {
      endRasengan()
      mode = pose = null
      breath.clear()
      remaining = spirit.w = 0
      actions.detachBody()
      actions.enhance(null)
      cloak.clear()
      copies.clear()
      for (let i = projectiles.length - 1; i >= 0; i--) {
        const b = projectiles[i]
        if (b.charge && !b.velocity) {
          if (b.charge.rush) sim.haltDash()
          b.mesh.userData.release()
          projectiles.splice(i, 1)
        }
      }
    },
    cancelRasengan() {
      if (!pose?.partner) return false
      endRasengan()
      pose = null
      return true
    },
    cast,
    impact,
    hitTarget,
    update,
    // The picture at the end of a duel is held: nothing flies, wounds or
    // recharges any more, but the last explosion must live and fade. Does
    // nothing once every effect is over.
    linger(dt) {
      if (!craft.busy && flare.w < 0.003) return
      visual.update(dt)
      fx.update(dt)
      rubble.update(dt)
      if (!sharedTerrain) flare.w *= Math.exp(-dt * 9)
      // That camera does not move, so a jolt kept for later would come too late.
      craft.kick()
      shake = 0
    },
    clear,
    shift,
    status,
    dents,
    cost(a) {
      return mode === a ? 0 : mode?.id === 'cloak' && a.size ? Math.ceil(a.cost * 0.5) : a.cost
    },
    get meleeBoost() {
      return mode?.personal ? 1 + Math.round((mode.boost - 1) * 65) / 100 : 1
    },
    get giant() {
      return mode?.label?.includes('susano') ? clamp((mode.duration - remaining) * 2.5) * clamp(remaining) : 0
    },
    get pose() {
      return pose
    },
  }
}
