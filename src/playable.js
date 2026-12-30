import { bendRings } from './jointSkin.js'
import { blendArc } from './blendArc.js'
import { DynamicDrawUsage, Matrix4, Quaternion } from 'three'
import { clamp, cos, group, mix, sin, V } from './geo.js'
import { expression, features } from './expressions.js'
import { signature } from './gestures.js'
import { fighterParts } from './crowd.js'
import { locomotion } from './shinobi.js'
import { wield } from './weapons.js'

const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))

// Local weave coordinates match the ones on the encounter model. Batch
// supplies the remaining UVs along the direction of each lock of hair.
function weave(b) {
  const uv = (b.uvs = [])
  for (let i = 0; i < b.p.length; i += 3) {
    const x = Math.abs(b.n[i]),
      y = Math.abs(b.n[i + 1]),
      z = Math.abs(b.n[i + 2])
    uv.push(b.p[i + (x > Math.max(y, z) ? 2 : 0)] + 1, b.p[i + (y > Math.max(x, z) ? 2 : 1)])
  }
}

// The face vertices are already in the head frame. Use identity for the
// displacement vectors so a blink stays local when the character turns.
function complexion(b, mesh, rig) {
  const pos = mesh.geometry.attributes.position.setUsage(DynamicDrawUsage)
  const rest = pos.array.slice()
  const reshape = features(b, rest, rest.length, mesh.geometry.attributes.pigment)
  const local = Object.create(rig)
  local.head = { matrixWorld: new Matrix4() }
  return () => {
    pos.array.set(rest)
    reshape(local, pos.array)
    pos.needsUpdate = true
  }
}

// Secondary motion shares one spring per axis across the hanging fabric
// and long hair. Follow the trunk, including spins performed in place.
function trailingMotion() {
  let heading
  const flow = { back: 0, side: 0, up: 0 }
  let back = 0,
    side = 0,
    up = 0
  function reset() {
    heading = undefined
    flow.back = flow.up = flow.side = back = up = side = 0
  }
  function update(dt, state, yaw) {
    const step = Math.min(dt, 0.1)
    const delta = yaw - (heading ?? yaw)
    heading = yaw
    const turn = clamp(Math.atan2(sin(delta), cos(delta)) / Math.max(0.001, step * 9), -1, 1)
    const speed = clamp(state.velocity / 13 + (state.flight ? 0.5 : 0) + (state.dash ? 0.6 : 0))
    const rise = clamp(-(state.verticalSpeed || 0) / 16, -0.45, 1)
    // Let the tips rebound once while the knees take the impact.
    up -= clamp((state.landingSpeed || 0) / 16) * 8
    const n = Math.max(1, Math.ceil(step * 120)),
      h = step / n
    for (let i = 0; i < n; i++) {
      back += h * (289 * (speed - flow.back) - 23 * back)
      side += h * (225 * (-turn - flow.side) - 18 * side)
      up += h * (361 * (rise - flow.up) - 21 * up)
      flow.back += back * h
      flow.side += side * h
      flow.up += up * h
    }
    return flow
  }
  return { reset, update }
}

function hairMotion(mesh, rig) {
  const { position, pigment } = mesh.geometry.attributes
  const indices = [],
    weights = []
  const rest = position.array.slice()
  for (let i = 0; i < position.count; i++) {
    if (pigment.getW(i) !== 21 || position.getY(i) > 0.055) continue
    indices.push(3 * i)
    weights.push(smooth((0.055 - position.getY(i)) / 0.287))
  }
  mesh.userData.hairPins = indices
  position.setUsage(DynamicDrawUsage)
  return (t, speed, dt, flow) => {
    const breeze = 0.014 * sin(t * 3.13) + 0.009 * cos(t * 5.77) + 0.55 * rig.sweep + 0.091 * flow.side
    for (let i = 0; i < indices.length; i++) {
      const index = indices[i],
        f = weights[i]
      position.array[index] = rest[index] + f * (breeze + 0.007 * sin(t * 3.77 + rest[index] * 19))
      position.array[index + 1] =
        rest[index + 1] + f * (0.047 * speed + 0.048 * flow.up + 0.014 * Math.abs(flow.side))
      position.array[index + 2] =
        rest[index + 2] + f * (0.013 * cos(t * 3.14) + 0.13 * speed + 0.035 * flow.up)
    }
    position.needsUpdate = true
  }
}

// The collar is rigid in chest space. The hem follows the pelvis and
// the leading knee, including when a high kick or a leap lifts the robe.
function drape(mesh, rig, cords, rigid) {
  const pos = mesh.geometry.attributes.position.setUsage(DynamicDrawUsage)
  const rest = pos.array.slice()
  const pins = []
  for (let i = 0; i < rest.length; i += 3) {
    if (rigid && i >= rigid.first && i < rigid.end) continue
    if (rest[i + 1] > 0.11 || Math.abs(rest[i + 2]) > 0.44) continue
    pins.push(i)
  }
  // Distances from the hem and each knee are fixed in the rest pose.
  // Cache these weights once instead of evaluating the curves per frame.
  const weights = new Float32Array(pins.length * 9)
  for (let j = 0; j < pins.length; j++) {
    const i = pins[j], k = j * 9, x = rest[i], y = rest[i + 1], z = rest[i + 2]
    const reach = Math.max(0, 0.01 - y), distance = Math.min(0.423, reach)
    const side = smooth(0.5 + 7.5 * x)
    weights[k] = smooth((0.11 - y) / 0.155)
    weights[k + 1] = side
    weights[k + 2] = reach
    weights[k + 3] = distance
    weights[k + 4] = distance * (1 - Math.abs(2 * side - 1)) * (z < 0 ? 1 : -1) * 0.44
    weights[k + 5] = reach * smooth(reach / 0.32)
    weights[k + 6] = clamp(0.5 - z * 3.42)
    weights[k + 7] = smooth(distance / 0.27)
    weights[k + 8] = smooth((reach - 0.086) / 0.456) * smooth(z / 0.18)
  }
  // A hard knockdown can press even the upper cape or a back-mounted
  // pouch into the terrain. Reset those vertices on the next pose.
  mesh.userData.drape = true
  if (rigid) mesh.userData.gourd = rigid
  const rel = new Matrix4()
  return (t, speed, dt, flow) => {
    if (mesh.userData.floorContact) {
      pos.array.set(rest)
      mesh.userData.floorContact = false
    }
    const m = rel.makeRotationFromQuaternion(rig.chest.quaternion).transpose().elements
    const [l, r] = rig.sides
    const lz = sin(l.leg.rotation.x),
      rz = sin(r.leg.rotation.x)
    const lx = sin(l.leg.rotation.z),
      rx = sin(r.leg.rotation.z)
    const ly = 1 - cos(l.leg.rotation.x),
      ry = 1 - cos(r.leg.rotation.x)
    const ankleZ = (limb) =>
      -0.426 * sin(limb.leg.rotation.x) - 0.401 * sin(limb.leg.rotation.x + limb.shin.rotation.x)
    const rearL = ankleZ(l),
      rearR = ankleZ(r)
    for (let j = 0; j < pins.length; j++) {
      const i = pins[j],
        x = rest[i],
        y = rest[i + 1],
        z = rest[i + 2]
      const k = j * 9, f = weights[k], side = weights[k + 1]
      // The centre fold parts toward the outside of the bent knee.
      const bend = mix(lz, rz, side)
      const reach = weights[k + 2], distance = weights[k + 3]
      const fold = weights[k + 4] * Math.abs(lz - rz)
      const trail = weights[k + 5]
      const u = x + distance * mix(lx, rx, side) * 0.82 + trail * flow.side * (0.09 + 0.21 * z)
      const front = weights[k + 6]
      const lift = Math.max(0, -z * bend) * weights[k + 7]
      // The trailing foot folds back up inside ankle-length robes.
      const rear = weights[k + 8] * Math.max(0, mix(rearL, rearR, side))
      const v =
        y +
        distance * mix(ly, ry, side) * (0.57 + 0.37 * front) +
        lift * 0.62 +
        reach * 0.055 * speed +
        trail * (0.104 * flow.up + 0.048 * Math.abs(flow.side))
      const w =
        z -
        distance * bend * (0.35 + 0.65 * front) -
        fold +
        rear * 0.71 -
        trail * 0.19 * flow.side * x +
        reach * speed * (0.226 + 0.082 * sin(6.7 * t + 9 * x)) * (1 - front)
      pos.array[i] = mix(x, m[0] * u + m[4] * v + m[8] * w, f)
      pos.array[i + 1] = mix(y, m[1] * u + m[5] * v + m[9] * w, f)
      pos.array[i + 2] = mix(z, m[2] * u + m[6] * v + m[10] * w, f)
    }
    if (cords)
      for (const d of cords) {
        for (let j = d.first; j < d.end; j += 3)
          pos.array[j] +=
            (0.018 + 0.046 * speed) * sin(t * 3.58 + d.s * 0.32) * smooth((0.06 - rest[j + 1]) / 0.35)
      }
    pos.needsUpdate = true
  }
}

function gripMorph(data, mesh, limb) {
  const { position, normal } = mesh.geometry.attributes
  position.setUsage(DynamicDrawUsage)
  normal.setUsage(DynamicDrawUsage)
  const { first, end, states } = data
  const blend = [0, 0, 0, 0]
  return (t, speed, dt) => {
    const amount = 1 - Math.exp(-dt * 39)
    let change = false
    for (let k = 0; k < 4; k++) {
      const target = limb.flex[k] ?? 0
      if (blend[k] !== target) {
        change = true
        blend[k] = Math.abs(target - blend[k]) < 0.001 ? target : mix(blend[k], target, amount)
      }
    }
    if (!change) return
    const [open, fist, sign, grip] = blend
    const base = 1 - open - fist - sign - grip
    const [a, b, c, d, e] = states
    for (let j = first, i = 0; j < end; j++, i++) {
      position.array[j] = base * a.p[i] + open * b.p[i] + fist * c.p[i] + sign * d.p[i] + grip * e.p[i]
      normal.array[j] = base * a.n[i] + open * b.n[i] + fist * c.n[i] + sign * d.n[i] + grip * e.n[i]
    }
    position.needsUpdate = normal.needsUpdate = true
  }
}

function buildFighter(parent, mat, person) {
  const root = group(parent)
  root.name = person.name
  const deform = [],
    joints = []
  const { rig, v } = fighterParts(person, (node, b, kind, r) => {
    if (!b.p.length) return
    weave(b)
    const mesh = b.mesh(node, mat)
    if (kind === 'face') {
      r.head.userData.lip = b.lip
      deform.push(complexion(b, mesh, r))
    }
    if (kind === 'hair') deform.push(hairMotion(mesh, r))
    if (node === r.chest) deform.push(drape(mesh, r, b.swingTails, b.gourd))
    if (b.flexRings) {
      const { position, normal } = mesh.geometry.attributes
      position.setUsage(DynamicDrawUsage)
      normal.setUsage(DynamicDrawUsage)
      const bend = bendRings(b.flexRings, r, position.array, normal.array)
      joints.push(() => {
        bend()
        position.needsUpdate = normal.needsUpdate = true
      })
    }
    for (const limb of r.sides) {
      if (node === limb.wrist) deform.push(gripMorph(b.teamDigits[0], mesh, limb))
      // Match the link lengths and sole offset used by the shared IK solver.
      if (!b.flexRings && node === limb.forearm) mesh.scale.y = 0.267 / 0.256
      if (!b.flexRings && node === limb.arm) mesh.scale.y = 0.304 / 0.301
      if (node === limb.foot) {
        mesh.geometry.computeBoundingBox()
        mesh.position.y = -0.105 - mesh.geometry.boundingBox.min.y
      }
    }
  })
  rig.talking = false
  root.add(rig.base)
  rig.base.position.y = 0.9
  for (const limb of rig.sides) {
    const s = limb.s
    limb.hand = limb.forearm
    limb.forearm.position.y = -0.304
    limb.wrist.position.y = -0.267
    limb.leg.position.y = -0.012
    limb.shin.position.y = -0.426
    limb.foot.position.y = -0.401
    // Encounter hands point along +Y. The common gait assumes -Y.
    limb.handFrame = new Quaternion().setFromRotationMatrix(
      new Matrix4().makeBasis(V(0, 0, -s), V(0, -1, 0), V(-s, 0, 0)),
    )
    limb.flex = [0, 0, 0, 0]
    limb.seal = (sign, palm, sprint, air) => {
      limb.flex[0] = palm
      limb.flex[1] = (1 - sign - palm) * (0.13 + 0.28 * sprint + 0.18 * air)
      limb.flex[2] = sign
      limb.flex[3] = 0
    }
  }
  const refit = joints.length
    ? () => {
        for (const update of joints) update()
      }
    : undefined
  if (refit) deform.push(refit)
  return { root, rig, v, deform, refit }
}

function idleMotion(rig, v) {
  // Retain the silhouette and habitual stance from the encounter when the
  // player stops moving. With a weapon drawn keep the gaze and torso
  // but leave both hands to the grip solver. Both layers fade independently.
  const nodes = [rig.head, rig.chest, ...rig.sides.flatMap((l) => [l.arm, l.forearm, l.wrist])]
  const saved = nodes.map(() => new Quaternion())
  // The angle between a relaxed arm and a guard can cross 180 degrees
  // during a step. Keep the same rotation arc throughout each fade instead
  // of letting a shortest-arc interpolation flip sides part-way through.
  const arcs = nodes.map(() => new Quaternion())
  function blend(node, i) {
    const target = node.quaternion
    target.copy(blendArc(saved[i], target, i < 2 ? idle : hands, arcs[i]))
  }
  const fingers = rig.sides.map(() => [0, 0, 0, 0])
  const shoulders = rig.sides.map((l) => l.arm.position.y)
  let idle = 0, hands = 0
  return (t, dt, rest, drawn) => {
    idle = mix(idle, rest ? 1 : 0, 1 - Math.exp(-dt * (rest ? 5 : 14)))
    hands = mix(hands, rest && !drawn ? 1 : 0, 1 - Math.exp(-dt * (drawn ? 24 : rest ? 5 : 14)))
    if (idle < 0.001) {
      if (idle === 0) return
      for (const arc of arcs) arc.identity()
      for (const [i, l] of rig.sides.entries()) l.arm.position.y = shoulders[i]
      idle = hands = 0
      return
    }
    const armed = drawn && hands < 0.001
    const count = armed ? 2 : nodes.length
    for (let i = 0; i < count; i++) saved[i].copy(nodes[i].quaternion)
    if (!armed) {
      for (const [i, l] of rig.sides.entries()) {
        for (let j = 0; j < 4; j++) fingers[i][j] = l.flex[j] || 0
        // A previous grip or hand seal must not add its weight to the
        // open palm. Blend the two complete poses after the idle pass.
        if (v.character) l.flex.fill(0)
      }
    }
    signature(rig, v, t, sin(t * 2.83 + v.id), armed)
    for (let i = 0; i < count; i++) blend(nodes[i], i)
    for (const [i, l] of rig.sides.entries())
      l.arm.position.y = mix(shoulders[i], l.arm.position.y, hands)
    if (armed) {
      for (let i = 2; i < arcs.length; i++) arcs[i].identity()
      return
    }
    for (const [i, l] of rig.sides.entries()) {
      if (v.poise?.form === 'salute' || (v.poise?.form === 'seal' && l.s === v.poise.lead)) {
        l.flex[2] = l.flex[1]
        l.flex[1] = 0
      }
      for (let j = 0; j < 4; j++) l.flex[j] = mix(fingers[i][j], l.flex[j] || 0, hands)
    }
  }
}

export function createFighter(parent, mat, person, equipment = person.character) {
  const { root, rig, v, deform, refit } = buildFighter(parent, mat, person)
  const { base: waist, chest, head: skull, sides: limbs } = rig
  const driver = locomotion(
    {
      root,
      waist,
      chest,
      skull,
      limbs,
      key: equipment,
      poise: v.poise,
      tail: group(skull),
      scarf() {},
      look() {},
    },
    'cast',
    v.scale,
  )
  const rackIndex = chest.children.length
  const weapons = wield(root, mat, driver.rig, equipment)
  const rack = chest.children[rackIndex]
  const idle = idleMotion(rig, v)
  const tails = trailingMotion()
  let flow
  // Refit the cloak, face, fingers and joint rings after an indoor pose.
  driver.rig.restPose = (t, blend, sleep, speech) => {
    if (rack && blend > 0.2) rack.visible = false
    if (sleep) rig.blink = Math.max(rig.blink, smooth((blend - 0.42) / 0.35))
    rig.speech = mix(rig.speech, speech, blend)
    if (flow) for (const update of deform) update(t, flow.back, 1 / 60, flow)
    else refit?.()
  }
  return {
    root,
    rig: driver.rig,
    face: rig,
    refit,
    feet: driver.feet,
    scale: v.scale,
    get stance() {
      return driver.stance
    },
    get blade() {
      return weapons.blade
    },
    get offhand() {
      return weapons.offhand
    },
    get drawn() {
      return weapons.drawn
    },
    setDrawn(value) {
      return weapons.setDrawn(value)
    },
    reset(yaw) {
      driver.reset(yaw)
      tails.reset()
    },
    animate(t, dt, state, cast, yaw, floor, portrait = false, release = null) {
      if (rack) rack.visible = true
      const step = driver.animate(t, dt, state, cast, yaw, floor, portrait, release)
      const line = state.dialogue
      rig.talking = !!line?.voice
      rig.beat = line?.voice?.beat || 0
      rig.elapsed = rig.talking ? (rig.elapsed || 0) + dt : 0
      rig.line = line?.voice?.question || line?.mood === 'colère' ? 1 : 0
      idle(
        t,
        dt,
        !state.combat && state.grounded && state.velocity < 0.1 &&
          !state.dash && !state.climb && !state.flinch && !(cast > 0) && !release,
        weapons.drawn,
      )
      weapons.update(t, dt, state, release, cast)
      rig.extra?.animate(t,state,release,cast)
      const focus = cast > 0 || release ? 1 : state.combat ? 0.92 : portrait ? 0.72 : 0.22
      rig.effort = Math.max(state.combat ? 0.37 : 0, clamp(cast * 4), release?.amount || 0, state.flinch || 0)
      const attention = line?.focus || line?.voice ? 1 : focus
      const turn = line ? (line.gaze || 0) - skull.rotation.y - chest.rotation.y : -skull.rotation.y * .27
      expression(rig, v, t, dt, attention, turn, line?.tilt || 0, line?.voice, line)
      if (release?.breath) {
        rig.speech = driver.breath * 1.24
        rig.round = driver.breath
        rig.smile *= 1 - driver.breath
      }
      if (state.flinch) rig.blink = Math.max(rig.blink, Math.min(1, state.flinch * 1.37))
      flow = tails.update(dt, state, root.rotation.y + waist.rotation.y + chest.rotation.y)
      for (const update of deform) update(t, flow.back, dt, flow)
      return step
    },
    dispose() {
      weapons.dispose()
      root.removeFromParent()
      root.traverse((node) => node.geometry?.dispose())
    },
  }
}
