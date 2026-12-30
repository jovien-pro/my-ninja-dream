import { limbsV4 } from './summonForms.js'
import { glideBeast } from './summonTravel.js'
import { DynamicDrawUsage, Matrix4, Quaternion } from 'three'
import { V, group, cos, sin, clamp, TAU, PI, mix } from './geo.js'
import { createBeast } from './castBeasts.js'
import { attackFor, delayFor, formFor } from './beastMotion.js'

// Joint centres in the same millimetres as the sculpt in castBeasts.
// Paw, wrist or hock, elbow or stifle, shoulder or hip. The weasel is
// upright on its rear legs. The fox has especially long forearms.
const gait = {
  ...limbsV4,
  akamaru: {
    fore: [
      [146, 78, -358],
      [146, 184, -335],
      [146, 553, -278],
      [129, 820, -338],
    ],
    hind: [
      [146, 73, 291],
      [146, 305, 421],
      [146, 564, 293],
      [124, 809, 337],
    ],
    stride: 1.75,
    cadence: 3.18,
    lift: 0.195,
    mass: 0.87,
  },
  pakkun: {
    fore: [
      [92, 31, -175],
      [97, 71, -152],
      [105, 165, -130],
      [92, 265, -148],
    ],
    hind: [
      [92, 32, 120],
      [106, 84, 172],
      [103, 175, 139],
      [92, 242, 150],
    ],
    stride: 0.74,
    cadence: 5.21,
    lift: 0.075,
    mass: 0.56,
  },
  tonton: {
    fore: [
      [103, 24, -184],
      [103, 69, -176],
      [103, 128, -178],
      [103, 222, -167],
    ],
    hind: [
      [103, 24, 145],
      [103, 69, 171],
      [103, 143, 161],
      [103, 222, 162],
    ],
    stride: 0.64,
    cadence: 5.47,
    lift: 0.058,
    mass: 1.15,
  },
  kamatari: {
    hind: [
      [110, 45, -77],
      [110, 106, 82],
      [142, 207, -17],
      [105, 329, 61],
    ],
    stride: 0.98,
    cadence: 4.29,
    lift: 0.118,
    mass: 0.68,
  },
  kurama: {
    fore: [
      [571, 126, -1201],
      [499, 490, -920],
      [491, 946, -593],
      [402, 1505, -739],
    ],
    hind: [
      [508, 109, 921],
      [527, 583, 1224],
      [391, 1044, 629],
      [286, 1434, 809],
    ],
    stride: 3.22,
    cadence: 2.33,
    lift: 0.385,
    mass: 1.3,
  },
}
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const follow = (x, y, rate, dt) => mix(x, y, 1 - Math.exp(-rate * dt))
const wave = (x, a, b) => sin(PI * clamp((x - a) / (b - a))) ** 2
const axisX = V(1, 0, 0)

// The pads stay rigid. Smoothly blend two neighbouring bones through
// each joint. All limbs retain a single draw call and fixed buffers.
function legRig(indices, rest, normal, chain, sign, hind, flexible, links) {
  const bind = chain.map(([x, y, z]) => V(x * sign, y, z).multiplyScalar(0.001))
  const [foot, ankle, knee, hip] = bind
  const lower = knee.distanceTo(ankle),
    upper = hip.distanceTo(knee)
  const target = bind.map((p) => p.clone())
  const matrices = Array.from({ length: 5 }, () => new Matrix4())
  const q = new Quaternion(),
    u = V(),
    v = V(),
    w = V(),
    along = V(),
    axis = V()
  const joints = new Uint8Array(indices.length),
    weights = new Float32Array(indices.length)
  for (let i = 0; i < indices.length; i++) {
    if (links) {
      joints[i] = indices[i] < links[1] ? 1 : indices[i] < links[2] ? 2 : 3
      continue
    }
    const y = rest[indices[i] + 1]
    let k = 0
    while (k < 3 && y > mix(bind[k].y, bind[k + 1].y, 0.5)) k++
    const below = k ? bind[k - 1].y : 0.86 * foot.y
    const above = k === 3 ? hip.y + upper : bind[k + 1].y
    joints[i] = k
    weights[i] = smooth((y - mix(bind[k].y, below, 0.47)) / (0.47 * (above - below)))
  }
  function place(matrix, a, b, rotation) {
    matrix.makeRotationFromQuaternion(rotation)
    matrix.setPosition(u.copy(a).applyQuaternion(rotation).multiplyScalar(-1).add(b))
  }
  return function pose(position, normals, body, pad, pitch, bend) {
    const [a, b, c, d] = target
    // Keep the entire sole tangent to the terrain while in contact.
    a.subVectors(foot, pad.origin).applyAxisAngle(axisX, pitch).add(pad.position)
    b.subVectors(ankle, foot).applyAxisAngle(axisX, bend).add(a)
    d.copy(hip).applyMatrix4(body)
    // Analytic two-link IK from the hock to the hip. The pole vector
    // points forward at the knee, backward at the elbow. Ease into
    // extension to avoid an abrupt reversal as a paw leaves the ground.
    along.subVectors(d, b)
    const reach = Math.max(0.0001, along.length())
    along.multiplyScalar(1 / reach)
    const limit = lower + upper
    const distance = Math.max(
      Math.abs(upper - lower) + 0.0001,
      reach < limit * 0.94 ? reach : limit * (0.94 + 0.059 * (1 - Math.exp(-17 * (reach / limit - 0.94)))),
    )
    const span = (lower * lower - upper * upper + distance * distance) / (2 * distance)
    const height = Math.sqrt(Math.max(0, lower * lower - span * span))
    if (links) {
      // The pole of an arachnid knee points upwards throughout the stride.
      axis.set(0, hind ? -1 : 1, 0)
      axis.addScaledVector(along, -axis.dot(along)).normalize()
    } else axis.crossVectors(axisX, along).normalize()
    c.copy(b)
      .addScaledVector(along, (span * reach) / distance)
      .addScaledVector(axis, hind ? -height : height)
    place(matrices[0], foot, a, q.setFromAxisAngle(axisX, pitch))
    for (let i = 0; i < 3; i++) {
      u.subVectors(bind[i + 1], bind[i]).normalize()
      v.subVectors(target[i + 1], target[i]).normalize()
      q.setFromUnitVectors(u, v)
      place(matrices[i + 1], bind[i], target[i], q)
    }
    matrices[4].copy(body)
    for (let i = 0; i < indices.length; i++) {
      const j = indices[i],
        k = joints[i],
        amount = weights[i]
      const prev = matrices[k],
        next = matrices[k + 1]
      u.fromArray(rest, j)
      v.copy(u).applyMatrix4(prev)
      w.copy(u).applyMatrix4(next)
      v.lerp(w, amount)
      // Broad soles unroll through contact. The long webbing, hooves and
      // claws compress in a thin strip rather than piercing the support.
      if (flexible && v.y < pad.grade + 0.006) {
        const distance = 0.006 + pad.grade - v.y
        v.y = pad.grade + 0.006 / (1 + distance / 0.006)
      }
      v.toArray(position, j)
      u.fromArray(normal, j)
      v.copy(u).transformDirection(prev)
      w.copy(u).transformDirection(next)
      v.lerp(w, amount).normalize().toArray(normals, j)
    }
  }
}

function pawRig(mesh, profile, parent) {
  const positions = mesh.geometry.attributes.position.setUsage(DynamicDrawUsage)
  const normals = mesh.geometry.attributes.normal.setUsage(DynamicDrawUsage)
  const rest = positions.array.slice(),
    basis = normals.array.slice()
  const links = mesh.userData.links
  const groups = Array.from({ length: links ? links.length : profile.fore ? 4 : 2 }, () => [])
  mesh.frustumCulled = false
  if (links) {
    for (const [i, link] of links.entries()) for (let j = link[0]; j < link[3]; j += 3) groups[i].push(j)
  } else
    for (let j = 0; j < rest.length; j += 3) {
      const i = Number(rest[j] > 0) + (profile.fore && rest[j + 2] > 0 ? 2 : 0)
      groups[i].push(j)
    }
  const paws = groups.map((indices, i) => {
    const sign = i % 2 ? 1 : -1,
      rear = i % 4 >= 2 || !profile.fore
    const chain = i >= 4 ? (rear ? profile.midRear : profile.midFront) : rear ? profile.hind : profile.fore
    const origin = V(sign * chain[0][0] * 0.001, 0, chain[0][2] * 0.001)
    const anchor = group(parent, ...origin.toArray())
    const skin = legRig(indices, rest, basis, chain, sign, rear, !!profile.style, links?.[i])
    return {
      origin,
      anchor,
      position: anchor.position,
      sign,
      rear,
      plant: false,
      lockX: 0,
      lockZ: 0,
      grade: 0,
      flex: 0,
      roll: 0,
      skin(body) {
        skin(positions.array, normals.array, body, this, this.roll, this.flex)
      },
    }
  })
  return {
    paws,
    update(body) {
      body.updateMatrix()
      for (const paw of paws) paw.skin(body.matrix)
      positions.needsUpdate = normals.needsUpdate = true
    },
  }
}
export function playBeast(parent, mat, person) {
  const key = person.character,
    size = person.beast,
    profile = gait[key]
  if (!profile) {
    const root = group(parent)
    return glideBeast(root, createBeast(root, mat, person), person)
  }
  const { stride, lift, mass, cadence } = profile
  const biped = !profile.fore,
    fox = key === 'kurama'
  const hip = profile.hind[3][1] * 0.001
  const root = group(parent),
    avatar = createBeast(root, mat, person)
  const torso = avatar.root.children[0]
  const limbs = pawRig(avatar.root.getObjectByName('paws'), profile, avatar.root)
  const feet = limbs.paws.map((paw) => paw.anchor)
  const mouth = group(torso, 0, size.eye * 0.91, size.z * 1.25)
  const rig = { chest: torso, waist: avatar.root, limbs: [{ wrist: mouth }, { wrist: mouth }] }
  const haft = avatar.root.getObjectByName('sickle')
  const hand = haft?.parent
  const sword = avatar.root.getObjectByName('toad-sword')
  const fork = sword || avatar.root.getObjectByName('sasumata')
  const blade = fork ? group(fork, 0, 0.02, 0) : haft && group(haft, 0, 0.03, 0)
  if (blade) blade.rotation.z = fork ? 0.5 * PI : 0.83 * PI
  if (fork) blade.scale.x = sword ? 0.413 : 0.523
  let drawn = !!(haft || fork)
  function setDrawn(value) {
    if (fork) {
      drawn = value
      blade.visible = value
      return
    }
    if (!haft) return
    drawn = value
    ;(drawn ? hand : torso).add(haft)
    haft.position.set(0, drawn ? 0 : 0.64, drawn ? 0 : 0.26)
    haft.rotation.set(0, drawn ? 0 : 0.71, drawn ? 0 : -0.75)
    blade.visible = value
  }
  let jumpSide = 1,
    phase = 0,
    contact = 0,
    air = 0,
    sprint = 0,
    pace = 0,
    yaw = 0,
    grade = 0,
    bank = 0,
    strideSpeed = 0
  let rise = 0,
    glide = 0,
    wall = 0,
    dash = 0,
    castPose = 0,
    guard = 0,
    stagger = 0,
    coil = 0
  let grounded = true,
    fall = 0,
    landing = 0,
    landTime = 1,
    gap = 0,
    across = 0,
    forward = 1
  const offset = V()
  const vertical = V()
  const socketQ = new Quaternion()
  // The brass ring extends below the butt. A low landing needs a little
  // extra wrist roll to keep it clear; after sheathing, roll the mount.
  function clearButt() {
    const socket = drawn ? hand : haft
    vertical.set(0, 1, 0).applyQuaternion(socketQ.copy(torso.quaternion).invert()).multiply(torso.scale)
    const height = torso.position.y + vertical.dot(socket.position)
    vertical.applyQuaternion(socketQ.copy(socket.quaternion).invert())
    const limit = (height - 0.009) / 0.718
    if (vertical.y <= limit) return
    const radius = Math.hypot(vertical.x, vertical.y)
    const offset = Math.acos(clamp(limit / radius, -1, 1))
    socket.rotateZ(-Math.atan2(vertical.x, vertical.y) - offset)
  }
  function reset(angle = 0) {
    jumpSide = 1
    phase = contact = air = sprint = pace = grade = bank = strideSpeed = 0
    rise = glide = wall = dash = castPose = guard = stagger = coil = 0
    fall = landing = gap = across = 0
    landTime = forward = 1
    grounded = true
    for (const paw of limbs.paws) {
      paw.plant = false
      paw.grade = paw.flex = paw.roll = 0
      paw.position.copy(paw.origin)
    }
    avatar.root.rotation.set(0, 0, 0)
    torso.position.set(0, 0, 0)
    torso.rotation.set(0, 0, 0)
    yaw = root.rotation.y = angle
    root.visible = true
  }
  function animate(t, dt, state, cast, angle, floor, portrait, release) {
    const target = release?.yaw ?? state.facing ?? angle
    const turn = Math.atan2(sin(target - yaw), cos(target - yaw))
    yaw += turn * (1 - Math.exp(-dt * (release ? 32 : 19)))
    root.rotation.y = yaw + (release?.spin || 0)
    const sy = sin(root.rotation.y),
      cy = cos(root.rotation.y)
    const speed = state.velocity ?? (state.speed || 0) * 13.5
    const vy = state.verticalSpeed || 0
    // IK is evaluated in the bind pose's metres. The level, actor origin
    // and toe anchors are in world metres, even while a transformation
    // changes the actor's scale partway through a stride.
    const scale = Math.max(0.001, root.scale.x)
    const travel = (state.travelled ?? speed * dt) / scale
    const moving = state.grounded && !state.dash
    const aim = state.forward ?? 1
    forward = follow(forward, aim, 16, dt)
    across = follow(across, state.strafe || 0, 16, dt)
    pace = follow(pace, moving ? smooth(speed / (hip + 1.25)) : 0, 18, dt)
    strideSpeed = follow(strideSpeed, moving ? Math.min(speed, 14) : 0, 13, dt)
    sprint = follow(sprint, smooth((strideSpeed - 3.1) / 5.7), 15, dt)
    bank = follow(bank, clamp(turn * 2.7 + 0.23 * across, -1, 1) * pace, 8, dt)
    air = follow(air, Number(!state.grounded), state.grounded ? 28 : 18, dt)
    rise = follow(rise, state.grounded ? 0 : clamp(vy / 8, -1, 1), 16, dt)
    glide = follow(glide, Number(!!state.flight), 11, dt)
    wall = follow(wall, Number(!!state.climb), 15, dt)
    dash = follow(dash, Number(!!state.dash), 21, dt)
    castPose = follow(castPose, cast > 0 && !release?.sword ? 1 : 0, 16, dt)
    stagger = follow(stagger, clamp(state.flinch || 0), 18, dt)
    guard = follow(guard, state.combat || release?.sword ? 1 : 0, 8, dt)
    coil = follow(coil, state.takeoff || 0, 36, dt)
    // Compress on contact, rebound once, then settle. The remaining
    // clearance tells the forelegs when to extend in anticipation.
    if (!grounded && state.grounded) {
      landing = clamp((state.landingSpeed || fall) / 12, 0.17, 1)
      landTime = 0
    }
    grounded = state.grounded
    fall = grounded ? 0 : Math.max(0, -vy)
    landTime += dt / (0.74 + 0.25 * mass)
    const compression = landing * (wave(landTime, 0, 0.167) - 0.23 * wave(landTime, 0.167, 0.31))
    const prepare = state.clearance == null ? 1 : 1 - smooth(state.clearance / (scale * (hip + 0.68)))
    const ascend = Math.max(0, rise),
      descend = Math.max(0, -rise)
    const reach = descend * prepare
    const tuck = air * (grounded ? 0 : 1) * (1 - 0.91 * reach) * (1 - 0.78 * glide) * (1 - 0.5 * wall)
    const second = state.jumpIndex === 2 ? 1 : 0
    jumpSide = follow(jumpSide, second ? -1 : 1, 13, dt)
    const swing = release?.sword ? release : null
    const attack = attackFor(key, swing)
    const { strike, snap } = attack
    const rush = guard * (1 - pace) * (1 - air)
    // Move by distance, keeping the smaller animals within a credible
    // cadence. At speed the duty factor shortens, creating a suspended
    // phase between the two pairs in a gallop.
    // A taller creature takes longer steps without having to reach a
    // full leg span at human walking speed.
    const length = Math.max(
      (stride * (1 + 0.35 * sprint)) / Math.sqrt(Math.max(1, scale)),
      strideSpeed / (cadence * scale),
    )
    const duty = Math.min(
      mix(biped ? 0.61 : 0.65, biped ? 0.32 : 0.27, sprint),
      (hip * (1.12 + 0.14 * sprint)) / length,
    )
    const advance = moving ? Math.min(travel / length, dt * cadence) : 0
    phase = (phase + advance) % 1
    const angleStep = phase * TAU
    const trot = smooth((strideSpeed - 0.95) / 2.3)
    const gallop = biped ? 0 : sprint * (1 - 0.7 * Math.abs(across)) * (0.48 + 0.52 * clamp(forward))
    const walk = pace * (1 - air) * (1 - dash)
    const roll = sin(angleStep - 0.33) * walk
    const bounce = -cos(2 * angleStep - TAU * duty) * walk
    const beat = sin(angleStep - 0.78) * gallop * walk
    const form = formFor(key, {
      walk,
      roll,
      beat,
      bounce,
      cycle: angleStep,
      gallop,
      tuck,
      rise,
      air,
      sprint,
      dash,
      guard,
      coil,
      compression,
      second: (1 - jumpSide) * 0.5,
    })
    let frontLevel = 0,
      rearLevel = 0,
      touch = false
    gap += dt
    for (let i = 0; i < limbs.paws.length; i++) {
      const paw = limbs.paws[i]
      const { sign, rear, origin } = paw
      const delay = delayFor(key, i, trot, gallop)
      const phaseHere = (phase - delay + 2) % 1
      const u = clamp((phaseHere - duty) / (1 - duty))
      const weight = sin(PI * u) ** 2
      const strideRange = length * duty
      const swingSpan = 1.1 * (1 - 2 * u) * u * (1 - u)
      const along = phaseHere < duty ? phaseHere / duty - 0.5 : 0.5 - smooth(u) + swingSpan
      const move = walk * strideRange * along
      const claw = !rear || (biped && !profile.style) ? (sign > 0 ? attack.near : attack.far) : 0
      const spring = rear ? 1 : -1
      const lead = (biped ? 0.451 : fox ? 0.257 : 0.1) * sign * jumpSide
      const extension =
        hip *
        ((rear ? form.back : form.front) +
          spring * (0.24 * air * reach + 0.28 * dash + 0.19 * glide) +
          lead * tuck -
          claw * attack.reach)
      const spread = hip * (0.058 * weight * walk + form.spread + 0.13 * claw + 0.061 * rush)
      const x =
        origin.x +
        sign * spread +
        hip * attack.slice * claw -
        clamp(move * across, -0.57 * Math.abs(origin.x), 0.57 * Math.abs(origin.x))
      const z = origin.z + move * forward + extension + sign * hip * 0.14 * rush - hip * form.carry
      const support = moving && phaseHere < duty && walk > 0.51 && claw < 0.001 && snap < 0.12
      const wx = root.position.x + scale * (x * cy + z * sy),
        wz = root.position.z + scale * (z * cy - x * sy)
      if (support && !paw.plant) {
        paw.lockX = wx
        paw.lockZ = wz
        if (advance > 0 && gap > 0.075 && !touch) {
          contact = i
          touch = true
          gap = 0
        }
      }
      paw.plant = support
      // During contact preserve world coordinates, also during a turn.
      // Reject stale anchors after a teleport or a floating-origin shift.
      const dx = (paw.lockX - wx) / scale,
        dz = (paw.lockZ - wz) / scale
      const pin = support && dx * dx + dz * dz < (hip * 0.48) ** 2
      const px = pin ? paw.lockX : wx,
        pz = pin ? paw.lockZ : wz
      const h =
        grounded && floor
          ? (floor(px, pz, 0.042 * scale, root.position.y, true) - root.position.y) / scale
          : 0
      const terrain = Number.isFinite(h) && Math.abs(h) < hip * 0.45 ? h : 0
      // Release a sloping support as the paws tuck into free space.
      paw.grade = pin ? terrain : follow(paw.grade, terrain, grounded ? 32 : 87, dt)
      if (i < 4) {
        if (rear) rearLevel += paw.grade * 0.5
        else frontLevel += paw.grade * 0.5
      }
      const draw =
        (rear ? form.backLift : form.frontLift) +
        tuck * ((biped ? 0.3 : 0.087) * sign * jumpSide + 0.14 * second)
      const liftY =
        lift *
        (weight * walk * (0.74 + 0.49 * sprint) * form.lift + draw + wall * (0.6 + 0.38 * sign * sin(8 * t)))
      const y = paw.grade + liftY + hip * ((fox ? 0.547 : 0.401) * claw + 0.035 * dash)
      paw.position.set(pin ? x + dx * cy - dz * sy : x, y, pin ? z + dz * cy + dx * sy : z)
      // Toe-off leads the hock, while the sole levels before touchdown.
      paw.roll = walk * weight * (0.67 * u - 0.45) - 0.21 * draw - 0.17 * claw
      paw.flex = clamp(
        (-(paw.position.z - origin.z) / hip) * 0.82 + ((rear ? 0.33 : -0.22) * liftY) / hip,
        -0.86,
        biped ? 0.26 : 0.86,
      )
    }
    const slope = biped
      ? 0
      : (frontLevel - rearLevel) / Math.abs(limbs.paws[0].origin.z - limbs.paws[2].origin.z)
    grade = follow(grade, clamp(slope, -0.32, 0.32), 12, dt)
    const pitch =
      grade + form.pitch + attack.pitch - 0.097 * compression - 0.126 * coil + 0.13 * stagger - 0.13 * dash
    const lean = form.lean + 0.13 * bank + attack.roll
    const twistY = attack.turn + form.twist - 0.11 * stagger
    const height =
      hip * (form.height + attack.heave - 0.064 * air - 0.116 * stagger - 0.11 * dash + 0.074 * castPose)
    avatar.update(t, dt, !!(swing || castPose > 0.1), 0.55 * strike + castPose, attack.turn * 0.64, {
      pitch,
      lean,
      roll,
      beat,
      bounce,
      walk,
      air,
      bank,
      compression,
      tuck,
      glide,
      sprint,
      guard,
      dash,
      attack,
      form,
      drawn,
      twist: attack.turn,
      windup: attack.wind,
      lunge: strike,
      sweep: attack.sweep,
      bite: attack.bite,
    })
    // Rotate around the pelvis, not the ground plane. The shoulder
    // sockets are then read from the resulting torso transform by IK.
    torso.rotation.set(pitch, twistY, lean, 'YXZ')
    offset.set(0, hip, 0).applyQuaternion(torso.quaternion)
    torso.position.set(
      hip * (form.lateral + bank * 0.07) - offset.x,
      (biped ? rearLevel : (frontLevel + rearLevel) * 0.5) + hip + height - offset.y,
      hip * (0.1 * stagger - attack.drive - form.carry) - offset.z,
    )
    avatar.root.rotation.x = 1.27 * wall - 0.17 * glide
    limbs.update(torso)
    if (hand) {
      // The wrist leads on a rising cut and turns over on a backswing.
      // Keep the grip moving with the skinned arm, even if the shaft is on the back.
      hand.rotation.z +=
        attack.handZ - 0.127 - 0.466 * walk - 0.368 * compression - 0.193 * air + 0.096 * roll
      hand.rotation.x += attack.handX + 0.16 * bounce - 0.303 * guard + 0.23 * walk * attack.sweep
      hand.rotation.y += attack.handY - 0.073 * roll
      if (!drawn) haft.rotation.set(0, 0.71, -0.75)
      if (grounded) clearButt()
    }
    return touch
  }
  return {
    root,
    rig,
    reset,
    animate,
    feet,
    beast: size,
    blade,
    setDrawn,
    get drawn() {
      return drawn
    },
    get stance() {
      return feet[contact]
    },
    dispose() {
      avatar.dispose()
      root.removeFromParent()
    },
  }
}
