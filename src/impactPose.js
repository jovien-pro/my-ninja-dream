import { Quaternion } from 'three'
import { clamp, mix, sin, cos, V, PI } from './geo.js'
import { ease } from './strikeMotion.js'

const up = V(0, 1, 0)
const right = V(1, 0, 0)
const pulse = (x) => sin(PI * clamp(x)) ** 2

// Change the height of the hips after locomotion without sinking the soles.
// Measure both planted feet from the current pose, then solve the two links
// to the same points. On knockdown, let the heels skid out in front.
function crouch({ waist, limbs }, height, skid = 0, side = 1) {
  const dy = height - waist.position.y
  const inv = waist.quaternion.clone().invert()
  waist.position.y = height
  for (const { leg, shin, foot, s } of limbs) {
    const end = foot.position
      .clone()
      .applyQuaternion(shin.quaternion)
      .add(shin.position)
      .applyQuaternion(leg.quaternion)
      .add(leg.position)
      .applyQuaternion(waist.quaternion)
    const sole = leg.quaternion.clone().multiply(shin.quaternion).multiply(foot.quaternion)
    end.y -= dy
    if (skid > 0) {
      const extended = s === side
      end.lerp(V(s * (extended ? 0.25 : 0.31), 0.109 - height, extended ? -0.76 : -0.435), skid)
      sole.slerp(inv, skid)
    }
    const yaw = leg.rotation.y
    end.applyQuaternion(inv).sub(leg.position).applyAxisAngle(up, -yaw)
    const drop = Math.hypot(end.x, end.y)
    const a = -shin.position.y,
      b = -foot.position.y
    const length = clamp(end.length(), 0.112, a + b - 0.0008)
    const knee = -Math.acos(clamp((length * length - a * a - b * b) / (2 * a * b), -1, 1))
    const thigh = Math.atan2(-end.z, drop) - Math.atan2(b * sin(knee), a + b * cos(knee))
    leg.rotation.set(thigh, yaw, Math.atan2(end.x, -end.y), 'YZX')
    shin.rotation.x = knee
    foot.quaternion.copy(leg.quaternion).multiply(shin.quaternion).invert().multiply(sole)
  }
}

// A rigid gourd supports the back on landing. Solve the hips above its
// lowest point before placing the heels, without moving the physics root.
function supportedHeight({ waist, chest }, height) {
  for (const mesh of chest.children) {
    const range = mesh.userData.gourd
    if (!range) continue
    const down = up
      .clone()
      .negate()
      .applyQuaternion(waist.quaternion.clone().multiply(chest.quaternion).invert())
    const p = mesh.geometry.attributes.position.array
    for (let i = range.first; i < range.end; i += 3)
      height = Math.max(height, p[i] * down.x + p[i + 1] * down.y + p[i + 2] * down.z + 0.006)
  }
  return height
}

// Fold hair and cloth against the plane through the feet. Body geometry
// is in the chest frame and hair strands in the head frame. Both are
// rebuilt from their bind vertices by playable.js at the next animate().
function floorContact({ waist, chest, skull }) {
  const orientation = waist.quaternion.clone().multiply(chest.quaternion)
  const normal = up.clone().applyQuaternion(orientation.invert())
  let base = waist.position.y
  function fold(mesh, pins) {
    const p = mesh.geometry.attributes.position
    const a = p.array,
      count = pins ? pins.length : p.count
    for (let j = 0; j < count; j++) {
      const i = pins ? pins[j] : j * 3
      const rigid = mesh.userData.gourd
      if (rigid && i >= rigid.first && i < rigid.end) continue
      const h = base + a[i] * normal.x + a[i + 1] * normal.y + a[i + 2] * normal.z
      if (h >= 0.061) continue
      const offset = 0.061 - h
      const lift = (offset * offset) / (offset + 0.048)
      a[i] += normal.x * lift
      a[i + 1] += normal.y * lift
      a[i + 2] += normal.z * lift
      if (!pins) mesh.userData.floorContact = true
    }
  }
  for (const mesh of chest.children) if (mesh.userData.drape) fold(mesh)
  base += normal.dot(skull.position)
  normal.applyQuaternion(orientation.copy(skull.quaternion).invert()).multiply(skull.scale)
  base /= normal.length()
  normal.normalize()
  for (const mesh of skull.children) if (mesh.userData.hairPins) fold(mesh, mesh.userData.hairPins)
}

// The impact is at 45% of the attack clock. Drop the shoulder first,
// accelerate through contact, extend and release before the pursuit.
function uppercut(actor, t, w) {
  const { waist, chest, skull, limbs } = actor.rig
  const coil = ease(0, 0.22, t) * (1 - ease(0.25, 0.49, t))
  const drive = ease(0.24, 0.53, t) * (1 - ease(0.56, 0.82, t))
  const lift = ease(0.34, 0.58, t) * (1 - ease(0.58, 0.8, t))
  const active = w * ease(0, 0.17, t) * (1 - ease(0.58, 0.83, t))
  if (!active) return
  crouch(actor.rig, waist.position.y - 0.134 * coil * w)
  chest.rotation.x += w * (0.215 * drive - 0.23 * coil)
  chest.rotation.z += w * (0.125 * drive - 0.153 * coil)
  skull.rotation.x += w * (0.21 * coil - 0.096 * lift)
  skull.rotation.z -= w * (0.08 * drive - 0.075 * coil)
  if (actor.drawn) {
    // Lift long blades around the common shoulder line on the backswing.
    // The rack, both guards and the supporting hand share the same hinge.
    if (actor.blade?.userRest) {
      const pitch = w * ease(0.08, 0.18, t) * (1 - ease(0.25, 0.414, t))
      const hinge = new Quaternion().setFromAxisAngle(right, 0.655 * pitch)
      for (const { arm } of limbs) arm.quaternion.premultiply(hinge)
      const shoulder = limbs[1].arm.position
      for (const tool of [actor.blade, actor.offhand]) {
        if (!tool) continue
        tool.position.sub(shoulder).applyQuaternion(hinge).add(shoulder)
        tool.quaternion.premultiply(hinge)
      }
    } else if (limbs[1].handFrame) {
      // The puppet and its threads are in chest space.
      chest.rotation.x += 0.23 * coil * w
    } else {
      limbs[1].arm.rotation.x += 0.143 * coil * w
    }
    return
  }
  const { arm, hand, wrist, handFrame } = limbs[1]
  const rise = ease(0.25, 0.555, t)
  const extend = ease(0.34, 0.56, t)
  chest.rotation.y = mix(chest.rotation.y, -waist.rotation.y - 0.49 + 0.89 * rise, active)
  skull.rotation.y = mix(skull.rotation.y, -0.67 * (chest.rotation.y + waist.rotation.y), active)
  arm.rotation.set(
    mix(arm.rotation.x, -0.42 + 1.79 * rise, active),
    mix(arm.rotation.y, -0.126, active),
    mix(arm.rotation.z, 0.38 - 0.12 * rise, active),
    'ZXY',
  )
  hand.rotation.set(
    mix(hand.rotation.x, 1.76 - 0.65 * extend, active),
    mix(hand.rotation.y, 0, active),
    mix(hand.rotation.z, -0.21, active),
  )
  wrist.quaternion.slerp(handFrame || new Quaternion(), active)
}

// Skinning of the paws runs inside animate(). Carry only their upper
// attachment points with the last chest displacement, leaving pads planted.
function beastPose(actor, kind, age, side, w, t) {
  const { waist, chest } = actor.rig
  const eye = actor.beast.eye / (actor.beast.factor ?? 1)
  if (kind === 'launch' || kind === 'air' || kind === 'slam' || kind === 'chase') {
    const pitch =
      kind === 'chase'
        ? 0.35
        : kind === 'launch'
          ? 0.48 - 0.33 * ease(0.08, 0.51, age)
          : kind === 'slam'
            ? -0.37 * (1 - ease(0.07, 0.18, age))
            : 0.24 * cos(14 * age)
    waist.rotation.x += pitch * w
    return
  }
  let lift = 0,
    tilt = 0
  if (kind === 'uppercut') {
    const dip = ease(0, 0.24, t) * (1 - ease(0.25, 0.49, t))
    const push = ease(0.24, 0.545, t) * (1 - ease(0.55, 0.82, t))
    lift = 0.092 * push - 0.078 * dip
    tilt = 0.15 * push - 0.052 * dip
  } else if (kind === 'ground') {
    lift = -0.077 * (1 - ease(0.16, 0.47, age)) + 0.032 * pulse((age - 0.05) / 0.133)
    tilt = 0.04 * side * (1 - ease(0.1, 0.38, age))
  } else {
    const jerk = (kind === 'heavy' ? 1 : 0.57) * (1 - ease(0.03, 0.24, age))
    lift = -0.037 * jerk
    tilt = 0.079 * jerk
  }
  if (actor.feet.length === 2) {
    lift *= 0.21
    const hand = actor.blade?.parent.parent
    if (hand && actor.drawn) {
      if (kind === 'ground') hand.rotation.z -= 0.655 * (1 - ease(0.13, 0.5, age)) * w
      if (kind === 'uppercut') {
        // Kamatari's sickle is longer than his body. Keep the opposite
        // end level with the hip before rolling the cutting edge up.
        const rise = ease(0.225, 0.575, t)
        const k = w * ease(0.035, 0.18, t) * (1 - ease(0.71, 1, t))
        hand.rotation.set(
          mix(hand.rotation.x, -0.37 + 1.57 * rise, k),
          mix(hand.rotation.y, -0.32 + 1.08 * rise, k),
          mix(hand.rotation.z, -1.34 + 0.87 * rise, k),
        )
      }
    }
  }
  const pitch = tilt * w,
    dy = lift * w * eye
  const q = new Quaternion().setFromAxisAngle(right, pitch)
  const pivot = eye * 0.52
  const shift = V(0, -pivot, 0).applyQuaternion(q)
  shift.y += pivot + dy
  chest.position.applyQuaternion(q).add(shift)
  chest.quaternion.premultiply(q)
  const geometry = waist.getObjectByName('paws')?.geometry
  if (!geometry) return
  const p = geometry.attributes.position,
    n = geometry.attributes.normal
  const vertex = V(),
    rotated = V()
  for (let i = 0; i < p.count; i++) {
    vertex.fromBufferAttribute(p, i)
    const k = ease(0.081, 0.45, vertex.y / eye)
    if (!k) continue
    rotated.copy(vertex).applyQuaternion(q).add(shift)
    vertex.lerp(rotated, k).toArray(p.array, i * 3)
    vertex.fromBufferAttribute(n, i)
    rotated.copy(vertex).applyQuaternion(q)
    vertex
      .lerp(rotated, k)
      .normalize()
      .toArray(n.array, i * 3)
  }
  p.needsUpdate = n.needsUpdate = true
}

// One additive pass per freshly animated rig. Touch only channels that
// the base animation rebuilds each frame. Keep the physics root untouched.
export function impactPose(actor, pose) {
  if (!pose || !actor?.rig) return
  const { kind, age = 0, side = 1, phase = 0 } = pose
  const w = clamp(pose.weight ?? 1)
  if (!w) return
  if (actor.beast) return beastPose(actor, kind, age, side, w, phase)
  if (kind === 'uppercut') {
    uppercut(actor, phase, w)
    actor.refit?.()
    floorContact(actor.rig)
    return
  }
  const { waist, chest, skull, limbs } = actor.rig
  const light = kind === 'light',
    heavy = kind === 'heavy'
  if (light || heavy) {
    const t = age / (heavy ? 0.3 : 0.2)
    const hit = w * (heavy ? 1 : 0.59)
    const snap = hit * (1 - ease(0.09, 0.86, t))
    const whip = hit * (0.37 + 0.63 * ease(0, 0.26, t)) * (1 - ease(0.26, 1, t))
    chest.rotation.x += 0.22 * snap - 0.094 * hit * pulse((t - 0.35) / 0.65)
    chest.rotation.y += side * 0.33 * snap
    chest.rotation.z += side * 0.123 * snap
    skull.rotation.x += 0.168 * whip
    skull.rotation.y += side * (0.29 * whip - 0.216 * snap)
    skull.rotation.z += side * 0.115 * whip
    if (!actor.drawn)
      for (const { arm, s } of limbs) {
        arm.rotation.z += s * 0.26 * whip
        arm.rotation.x -= 0.33 * snap
      }
    floorContact(actor.rig)
    return
  }
  const ground = kind === 'ground',
    slam = kind === 'slam',
    chase = kind === 'chase'
  if (!ground && !slam && !chase && kind !== 'launch' && kind !== 'air') return
  const spread = ease(0.011, 0.158, age)
  const fall = ground ? 1 : slam ? spread : 0
  const sit = ground ? ease(0.15, 0.43, age) : 0
  const recoil = ground ? pulse((age - 0.019) / 0.149) : 0
  const hang = ease(0.13, 0.56, age)
  const curl = kind === 'air' ? 1 - ease(0.041, 0.248, age) : 0
  let pitch, turn, bank, nod
  if (chase) {
    pitch = -0.57 + 0.22 * ease(0.06, 0.232, age)
    turn = -0.35
    bank = 0.135
    nod = 0.61
  } else if (ground || slam) {
    pitch = mix(-0.246, 1.248, fall) - 1.48 * sit - 0.24 * recoil
    turn = 0.074 + 0.31 * sit
    bank = 0.084 + 0.105 * sit
    nod = 0.17 - 0.42 * fall - 0.16 * recoil + 0.34 * sit
  } else {
    pitch = 0.577 - 0.322 * hang - 0.716 * curl
    turn = 0.31 + 0.44 * curl
    bank = 0.183 + 0.13 * curl
    nod = 0.145 - 0.31 * hang - 0.347 * curl
  }
  chest.rotation.x = mix(chest.rotation.x, pitch, w)
  chest.rotation.y = mix(chest.rotation.y, side * turn - waist.rotation.y, w)
  chest.rotation.z = mix(chest.rotation.z, side * bank - waist.rotation.z, w)
  skull.rotation.x = mix(skull.rotation.x, nod, w)
  skull.rotation.y = mix(skull.rotation.y, -side * 0.11, w)
  skull.rotation.z = mix(skull.rotation.z, -side * 0.184, w)
  if (ground) {
    const height = (limbs[1].handFrame ? 0.304 : 0.399) + 0.097 * recoil + 0.276 * sit
    crouch(
      actor.rig,
      supportedHeight(actor.rig, mix(waist.position.y, height, w)),
      w * (1 - 0.83 * sit),
      side,
    )
  } else if (slam) {
    waist.position.y = supportedHeight(
      actor.rig,
      mix(waist.position.y, limbs[1].handFrame ? 0.304 : 0.399, w * ease(0.074, 0.21, age)),
    )
  }
  if (ground || slam) {
    floorContact(actor.rig)
    if (!limbs[1].handFrame && actor.drawn) limbs[1].arm.rotation.x += 0.35 * fall * w * (1 - sit)
  }
  for (const { s, arm, hand, leg, shin, foot } of limbs) {
    const front = s === side
    if (!ground) {
      const hip = chase
        ? front
          ? 1.67
          : -0.31
        : mix((front ? 0.84 : 0.211) + 0.279 * hang + 0.61 * curl, front ? 1.86 : 2.41, fall)
      const knee = chase
        ? front
          ? -1.57
          : -0.66
        : mix((front ? -1.32 : -0.49) - 0.34 * curl, front ? -0.61 : -1.84, fall)
      leg.rotation.x = mix(leg.rotation.x, hip, w)
      leg.rotation.z = mix(leg.rotation.z, s * (0.147 + 0.131 * fall), w)
      shin.rotation.x = mix(shin.rotation.x, knee, w)
      foot.rotation.x = mix(foot.rotation.x, mix(-0.37, -hip - knee, fall), w)
    }
    if (!actor.drawn) {
      const open = chase ? 0.31 : 0.64 + 0.23 * hang + 0.565 * fall - 0.69 * sit
      const lift = chase
        ? front
          ? -0.64
          : 1.04
        : -0.44 + 0.38 * hang + 0.52 * curl + 0.485 * fall + 0.097 * sit
      arm.rotation.x = mix(arm.rotation.x, lift, w)
      arm.rotation.y = mix(arm.rotation.y, s * 0.07, w)
      arm.rotation.z = mix(arm.rotation.z, s * (open + (front ? 0.17 : 0)), w)
      hand.rotation.x = mix(
        hand.rotation.x,
        chase ? (front ? 0.31 : 1.16) : 0.36 + 0.32 * curl + 0.57 * sit,
        w,
      )
      hand.rotation.z = mix(hand.rotation.z, -s * 0.074, w)
    }
  }
  actor.refit?.()
}
