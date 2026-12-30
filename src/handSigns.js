import { artMotion } from './artMotion.js'
import { choreography } from './fiveArts.js'
import { Matrix4, Quaternion } from 'three'
import { V, clamp, mix } from './geo.js'
import { castMotion, signSequence } from './castMotion.js'

const ease = (lo, hi, x) => {
  const u = clamp((x - lo) / (hi - lo))
  return u * u * (3 - 2 * u)
}

// The oral landmark is sampled on the same surface as the drawn lip line.
// It belongs to the skull, including its non-uniform cranial scale.
export function mouthPoint(head, out) {
  return head.localToWorld(localLip(head, out))
}
function localLip(head, out) {
  const lip = head.userData.lip
  return lip ? out.fromArray(lip) : out.set(0, -0.074, -0.112)
}

export function castingPose(a, player, yaw, goal) {
  if (!player.rig?.skull || player.beast) return null
  const form = choreography(a)
  const motion = castMotion(a)
  if (motion === 'none') return null
  const breath = motion === 'fire' || motion === 'water'
  const clone = motion === 'clone'
  const windup = breath || a.size ? a.windup : clone ? 0.24 : motion === 'slam' ? 0.245 : 0.28
  let signs = signSequence(a)
  // Very short actions have room for one clean seal. Longer sequences
  // articulate the intervening signs instead of flickering through them.
  if (!breath && a.size && signs.length > 1) signs = signs.slice(windup < 0.32 ? -1 : -2)
  const hold = a.partner
    ? a.range / a.speed + 0.1
    : breath
      ? a.kind === 'beam'
        ? 0.53
        : 0.19
      : clone
        ? 0.14
        : 0.085
  const end = windup + hold + 0.16
  const delta = goal.clone().sub(player.root.position)
  const pitch = Math.atan2(delta.y - 1.53 * player.scale, Math.max(0.16, Math.hypot(delta.x, delta.z)))
  return {
    motion,
    form,
    score: artMotion(a),
    signs,
    breath,
    yaw,
    pitch,
    windup,
    hold,
    end,
    age: 0,
    push: 0,
    firing: !!a.size,
    contact: a.pattern === 'contact' && motion === 'palm',
    partner: a.partner,
    high: a.size > 0.52 || a.style.endsWith('wind'),
    dual: a.pattern === 'pair',
  }
}

// A weapon, a thrown tool or an advancing fist has no seal sequence.
// Keep the original wrist trajectory at launch. During a contact rush,
// the fixed body-space sweep takes over from the hand at 150 ms.
export function physicalWindup({ waist, chest }, pose, dt, amount) {
  const { kind, spin, seed, strength, kick } = pose.physical
  const age = pose.age + dt
  const load = Math.sin(Math.PI * ease(0.01, 0.87, age / Math.max(0.09, pose.windup))) * amount
  const rush = kind === 'rush'
  const drive = rush ? ease(0.07, 0.17, age) * (1 - ease(0.27, 0.44, age)) * amount : 0
  const twist = kind === 'volley' ? 0.43 : kind === 'guard' ? 0.11 : 0.19 + 0.14 * seed
  chest.rotation.y -= load * twist * (pose.dual ? spin : 1)
  chest.rotation.x += load * (rush ? -0.14 : 0.13) - drive * (kick ? 0.12 : 0.35)
  chest.rotation.z += spin * drive * (0.11 + 0.12 * seed)
  waist.position.y -= load * (0.035 + 0.053 * strength) + 0.046 * drive
}

// One clock for finger articulation, posture, breathing and discharge.
// Locomotion runs just before the projectile step, hence the extra dt.
export function castingBeat(release, dt) {
  if (!release?.motion) return null
  const { motion, windup, breath, signs } = release
  const t = release.age + dt
  const f = t / windup
  const weight = ease(0, Math.min(0.13, windup * 0.49), t) * (1 - ease(release.end - 0.16, release.end, t))
  const fold = motion === 'slam'
  const delivery = breath || fold || (release.firing && motion === 'seal')
  const last = delivery ? 0.7 : 0.89
  const lift = delivery ? ease(last, 0.978, f) : 0
  const air = breath ? ease(0.83, 0.983, f) * (1 - ease(release.end - 0.21, release.end - 0.04, t)) : 0
  const pull = breath ? ease(0.29, 0.68, f) * (1 - ease(0.73, 0.981, f)) : 0
  const lean = breath ? ease(0.73, 0.995, f) * (1 - ease(windup + release.hold * 0.6, release.end, t)) : 0
  // Contact follows the actual collision, not a preselected animation frame.
  // Keep the planted arm extended briefly, then let the shoulder unwind.
  const since = t - (release.struck ?? Infinity)
  const recoil = ease(0, 0.055, since) * (1 - ease(0.06, 0.224, since))
  const sweep = Math.sin(Math.PI * ease(0.12, 0.98, f))
  // Unwind before the mouth or wrist is sampled. Contact dashes use
  // a body-space sweep from 150 ms onward, independent of the visible hand.
  const score = release.score
  const load = score ? Math.sin(Math.PI * ease(0.02, 0.79 + 0.12 * score.seed, f)) : 0
  const settle = ease(0.9, 1.16, f) * (1 - ease(windup + 0.065, release.end, t))
  const sequence = clamp((f - 0.19) / (last - 0.23)) * Math.max(0, signs.length - 1)
  const index = Math.floor(sequence)
  return {
    ...release,
    weight,
    recoil,
    sweep,
    load,
    settle,
    f,
    lift,
    air,
    pull,
    lean,
    fold,
    first: signs[index],
    second: signs[index + 1],
    blend: ease(0.19, 0.85, sequence - index),
    offer: release.partner ? ease(0.21, 0.43, f) : 0,
    drive: release.partner ? ease(0.89, 1.05, f) : 0,
  }
}

export function castingTorso({ waist, chest, skull }, beat) {
  const { weight: w, pull, lean, lift, fold, air, pitch, motion, f } = beat
  const down = fold ? lift : 0
  const eye = motion === 'eye'
  const palm = motion === 'palm'
  const thrust = beat.contact ? ease(0.1, 0.214, beat.age) : ease(0.68, 1.08, f)
  const side = beat.partner
    ? mix(-0.24 * beat.offer, 0.32, beat.drive)
    : palm
      ? mix(-0.46, 0.32, thrust)
      : eye
        ? 0.28
        : -0.16 * pull + 0.15 * lean
  chest.rotation.y = mix(chest.rotation.y, -waist.rotation.y + side, w)
  chest.rotation.z = mix(chest.rotation.z, -waist.rotation.z + 0.062 * lean - 0.1 * down, w)
  chest.rotation.x = mix(
    chest.rotation.x,
    -0.14 + 0.205 * pull - 0.25 * lean - 0.59 * down - 0.09 * Number(palm),
    w,
  )
  // Inhale, then drive the upper body over the planted leg. Keep the
  // face on the target while the spine and shoulders roll underneath it.
  waist.position.z += w * (0.048 * pull - 0.083 * lean - 0.052 * down)
  waist.position.y += w * (0.041 * pull - 0.029 * lean - 0.105 * down)
  let coil = 0,
    dip = 0,
    twist = 0
  switch (beat.form) {
    case 'spiral':
      coil = 0.17 * beat.sweep - 0.24 * beat.recoil
      dip = 0.055 * beat.sweep + 0.063 * beat.recoil
      twist = -0.27 * beat.sweep + 0.28 * beat.recoil
      break
    case 'bolt': {
      const dash = ease(0.06, 0.163, beat.age) * (1 - ease(0.32, 0.43, beat.age))
      coil = -0.39 * dash + 0.12 * beat.recoil
      dip = 0.094 * dash
      twist = -0.44 * beat.sweep + 0.19 * beat.recoil
      break
    }
    case 'dragon':
      coil = -0.13 * beat.sweep
      twist = -0.53 * beat.sweep
      dip = 0.115 * beat.sweep
      break
    case 'flame':
      // Preserve the original lip position through launch, even at 20 Hz.
      coil = 0.18 * pull - 0.14 * lean * ease(1.11, 1.25, f)
      twist = -0.3 * pull + 0.12 * lean * ease(1.11, 1.25, f)
      dip = 0.038 * lean * ease(1.11, 1.25, f)
      break
    case 'sand':
      twist = -0.35 * beat.sweep + 0.22 * ease(0.56, 1.08, f)
      coil = 0.094 * beat.sweep
      break
  }
  if (beat.score) {
    const { gesture, spin, strength, seed } = beat.score
    const load = beat.load * (0.72 + strength * 0.41)
    const land = beat.firing || beat.breath ? 0 : beat.settle
    const drive = beat.contact ? ease(0.056, 0.163, beat.age) * (1 - ease(0.32, 0.44, beat.age)) : 0
    switch (gesture) {
      case 'plant':
        coil = 0.28 * load
        twist = spin * (0.33 * load - 0.16 * land)
        dip = 0.076 * land
        break
      case 'open':
      case 'lift':
        dip = 0.146 * load - 0.042 * land
        coil = -0.29 * load + 0.23 * land
        twist = 0.25 * spin * load
        break
      case 'step':
      case 'split':
        dip = 0.125 * load
        coil = -0.27 * load
        twist = spin * (gesture === 'step' ? 0.48 : 0.19) * load
        break
      case 'drive':
        dip = 0.103 * drive
        coil = -0.32 * drive + 0.12 * beat.recoil
        twist = -0.39 * load
        break
      case 'gather':
      case 'ward':
        coil = -0.2 * load + 0.16 * land
        dip = 0.09 * load
        twist = spin * (0.18 * load - 0.13 * land)
        break
      case 'grip':
      case 'focus':
        twist = -0.32 * load + 0.2 * land
        coil = 0.12 * load - 0.19 * land
        break
      case 'exhale':
        coil = 0.24 * load
        twist = -0.23 * load
        break
      default:
        twist = -(gesture === 'sweep' ? 0.52 : 0.24 + 0.12 * seed) * load
        coil = (gesture === 'brace' ? -0.19 : 0.17) * load
        dip = (0.053 + seed * 0.04) * load
    }
  }
  chest.rotation.x += coil * w
  chest.rotation.y += twist * w
  waist.position.y -= dip * w
  const aim = clamp(pitch, -0.64, 0.69)
  const nod = -0.12 * (1 - lift) + 0.11 * pull + (eye ? 0.07 : 0)
  skull.rotation.x = mix(skull.rotation.x, -chest.rotation.x + nod + air * aim - 0.34 * down, w)
  skull.rotation.y = mix(skull.rotation.y, -waist.rotation.y - chest.rotation.y, w)
  skull.rotation.z = mix(skull.rotation.z, -waist.rotation.z - chest.rotation.z - (eye ? 0.13 : 0), w)
  if (beat.partner) {
    const watch = w * beat.offer * (1 - ease(0.7, 0.94, f))
    skull.rotation.x -= 0.35 * watch
    skull.rotation.y -= 0.48 * watch
    waist.position.y -= 0.058 * watch
    chest.rotation.x -= 0.19 * beat.drive * w
    skull.rotation.x += 0.25 * beat.drive * w
  }
}

export function hand(pos, tip, normal, open = 0, fist = 0, seal = 0, ring = 0) {
  const y = tip.normalize(),
    x = y.clone().cross(normal).normalize()
  const q = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, x.clone().cross(y)))
  return { pos, q, digits: [open, fist, seal, ring] }
}
function shape(key, s) {
  const up = V(-s * 0.252, 1, 0.05),
    inward = V(-s, 0, 0.15)
  switch (key) {
    case 'tiger':
      return hand(V(0.044 * s, 0.433, -0.325), up, inward, 0, 0, 1)
    case 'snake':
      return hand(
        V(0.087 * s, 0.395 + s * 0.034, -0.354),
        V(-s, -s * 0.17, -0.26),
        V(-s * 0.18, -s, 0.12),
        0,
        0.87,
      )
    case 'ram':
      return s < 0
        ? hand(V(-0.033, 0.415, -0.28), V(0.14, 1, -0.03), inward, 0, 0, 1)
        : hand(V(0.093, 0.428, -0.349), V(-1, 0.34, 0.16), V(0, 0.15, 1), 0.2, 0.35)
    case 'cross':
      return s < 0
        ? hand(V(-0.019, 0.39, -0.32), V(0.13, 1, 0), V(0.16, 0, 1), 0, 0, 1)
        : hand(V(0.096, 0.49, -0.362), V(-1, -0.12, 0.025), V(-0.12, -0.025, 1), 0, 0, 1)
    case 'eye':
      return s > 0
        ? hand(V(0.134, 0.562, -0.193), V(-0.36, 1, 0.19), V(-0.8, 0, 0.49), 0, 0, 1)
        : hand(V(-0.34, 0.138, -0.114), V(-0.19, -0.98, -0.19), inward, 0, 0.8)
    case 'ground':
      return hand(V(0.21 * s, 0.056, -0.377), V(-s * 0.16, -0.54, -1), V(0, -1, 0.4), 1)
    case 'brace':
      return hand(V(-0.415, 0.19, -0.059), V(-0.4, -0.54, -0.74), V(0.91, -0.31, -0.23), 0.66)
    case 'offer':
      return s > 0
        ? hand(V(0.265, 0.211, -0.395), V(0.79, 0.18, -0.6), V(-0.09, 1, 0.18), 1)
        : hand(V(-0.29, 0.24, -0.28), V(-0.36, 0.18, -1), V(0.92, 0.16, -0.28), 0.5)
    case 'drive':
      return s > 0
        ? hand(V(0.196, 0.49, -0.57), V(0, 1, -0.17), V(0, -0.17, -1), 1)
        : hand(V(-0.44, 0.2, 0.36), V(-0.43, -0.51, 1), V(1, -0.24, 0.22), 0.34)
    case 'gather':
      return s > 0
        ? hand(V(0.205, 0.188, -0.321), V(0.18, -0.56, -0.88), V(0.19, 0.95, -0.35), 1)
        : hand(V(0.099, 0.25, -0.344), V(0.8, -0.52, 0.23), V(-0.5, -0.9, 0.05), 0.66)
  }
}

function exhale(skull) {
  // Close the right fingers around a small opening, concentric with the
  // lips. The grip morph wraps around local X at y=.081, z=.029.
  const pose = hand(V(), V(-0.26, 1, 0), V(-1, -0.26, 0), 0, 0, 0, 1)
  pose.q.premultiply(skull.quaternion)
  localLip(skull, pose.pos).multiply(skull.scale)
  pose.pos.z -= 0.078
  pose.pos
    .applyQuaternion(skull.quaternion)
    .add(skull.position)
    .sub(V(0, 0.081, 0.029).applyQuaternion(pose.q))
  return pose
}

function join(a, b, x, s) {
  if (!b || x <= 0) return a
  const arc = Math.sin(x * Math.PI)
  a.pos.lerp(b.pos, x)
  a.pos.x += s * 0.036 * arc
  a.pos.z -= 0.025 * arc
  a.q.slerp(b.q, x)
  for (let i = 0; i < 4; i++) a.digits[i] = mix(a.digits[i], b.digits[i], x)
  return a
}

// Solve both two-link arms *after* interpolating the targets so elbows
// can swing clear of the ribs without the wrists taking a shortcut.
export function signArm(limb, skull, beat, solve) {
  const { s, arm, hand: forearm, wrist, handFrame } = limb
  const { weight, first, second, blend, breath, fold, lift, motion } = beat
  let target
  if (first) target = join(shape(first, s), second && shape(second, s), blend, s)
  if (breath) join(target, s > 0 ? exhale(skull) : shape('brace', s), lift, s)
  if (fold) join(target, shape('ground', s), lift, s)
  if (motion === 'eye') target = shape('eye', s)
  if (beat.partner) {
    target = join(shape('cross', s), shape('offer', s), beat.offer, s)
    join(target, shape('drive', s), beat.drive, s)
  } else if (beat.contact) target = shape('gather', s)
  const push = beat.contact ? ease(0.1, 0.214, beat.age) : ease(0.62, 1, beat.f)
  const side = s > 0 || beat.dual
  const palm = motion === 'palm' || (beat.firing && motion === 'seal')
  let pose
  let digits = target?.digits
  if (target) {
    if (!handFrame) target.q.multiply(limb.castFrame)
    pose = solve(arm, target.pos, V(0.98 * s, -0.65 + 0.37 * lift, 0.1), target.q)
  }
  if (palm && !beat.partner) {
    const held = side ? (beat.high ? limb.lift : limb.cup) : limb.guardSide
    const action = side ? held.map((q, i) => q.clone().slerp(limb.thrust[i], push)) : held
    const amount = beat.contact ? push : target ? lift : 1
    if (pose) pose.forEach((q, i) => q.slerp(action[i], amount))
    else pose = action
    digits = [side ? 0.98 : 0.43, 0, 0, 0].map((x, i) => mix(digits?.[i] ?? 0, x, amount))
  }
  // Keep the other arm active as a counterweight during the lunge.
  const form = beat.form
  let accent,
    strength = 1
  if (form === 'sand') {
    const close = ease(0.198, 0.353, beat.age)
    accent =
      s > 0
        ? hand(
            V(0.16, 0.38 + 0.1 * beat.sweep, -0.55 + 0.18 * close),
            V(0.13, 0.96, -0.42),
            V(-0.44, -0.24, -1),
            1 - close,
            close,
          )
        : hand(V(-0.35, 0.17, 0.13), V(-0.33, -0.74, 0.34), V(0.93, 0.02, -0.16), 0.32)
  } else if (form === 'bolt') {
    const drive = ease(0.13, 0.245, beat.age)
    accent =
      s > 0
        ? hand(
            V(0.34 - 0.15 * drive, 0.014 + 0.46 * drive, 0.04 - 0.61 * drive),
            V(0.08, -0.64 + drive * 0.67, -1),
            V(-1, 0, 0),
            1,
          )
        : hand(V(-0.39, 0.33, 0.13 + 0.27 * drive), V(-0.1, -0.28, 1), V(0.9, 0.1, 0.1), 0.6)
  } else if (form === 'dragon') {
    accent = hand(V(s * 0.49, 0.34 + 0.21 * s, -0.165), V(-0.2 * s, 0.7, -0.49), V(-s, 0.1, -0.61), 1)
    strength = beat.sweep
  } else if (form === 'flame' && s < 0) {
    accent = hand(V(-0.52, 0.25, 0.19), V(-0.42, -0.45, 0.76), V(0.91, 0.18, 0.13), 0.79)
    strength = beat.lean
  } else if (form === 'spiral' && s < 0) {
    accent = hand(V(-0.51, 0.35, 0.15), V(-0.79, -0.08, 0.57), V(0.16, -1, -0.2), 0.85)
    strength = beat.sweep
  }
  if (beat.score) {
    const { gesture, seed, kind } = beat.score
    const open = ease(0.63, 1.09, beat.f)
    // Keep interlocked seals, lip rings and the actual throwing hand intact.
    if (gesture === 'drive' && beat.contact && s < 0) {
      accent = hand(V(-0.49, 0.34, 0.28), V(-0.37, -0.23, 1), V(0.2, -1, 0), 0.63)
      strength = push
    } else if (gesture === 'exhale' && s < 0) {
      accent = hand(V(-0.46, 0.17 + seed * 0.16, 0.26), V(-0.43, -0.52, 0.72), V(1, 0, 0), 0.83)
      strength = beat.lean
    } else if (beat.firing && palm && !side && !beat.contact) {
      accent = hand(V(-0.48, 0.19 + seed * 0.25, -0.26), V(-0.45, 0.41, -0.7), V(0.43, 0, -1), 0.78)
      strength = beat.load * (motion === 'seal' ? lift : 1)
    } else if (!beat.firing && !fold && !breath && motion !== 'clone') {
      strength = open
      if (gesture === 'grip' || gesture === 'focus') {
        const close = ease(0.25, 0.39, beat.age)
        if (motion !== 'eye' || s < 0)
          accent = hand(
            V(0.28 * s, 0.39 + 0.07 * s, -0.51 + 0.19 * close),
            V(-0.24 * s, 1, -0.28),
            V(-s, 0, -1),
            1 - close,
            close,
          )
      } else if (gesture === 'ward' || gesture === 'brace') {
        accent = hand(V(s * 0.26, 0.41 + s * 0.12, -0.5), V(0.24 * s, 1, -0.13), V(-s * 0.21, 0, -1), 1)
      } else if (gesture === 'gather') {
        const spread = kind === 'heal' ? 0.135 : 0.41
        accent = hand(
          V(spread * s, 0.26 + 0.12 * open, -0.36),
          V(-s * 0.45, 0.18, -1),
          V(-s * 0.8, 1, 0),
          0.88,
        )
      } else if (gesture === 'lift' || gesture === 'open') {
        accent = hand(V(0.56 * s, 0.29 + 0.34 * seed, -0.18), V(s * 0.91, 0.53, -0.16), V(0, 0.8, -1), 1)
      } else if (gesture === 'step') {
        accent = hand(V(s * 0.41, 0.24, 0.25), V(s * 0.24, -0.34, 1), V(-s, 0.1, 0), 0.62)
      }
    }
  }
  if (accent) {
    if (!handFrame) accent.q.multiply(limb.castFrame)
    const keys = solve(arm, accent.pos, V(0.98 * s, -0.45, 0.25), accent.q)
    if (pose) pose = pose.map((q, i) => q.clone().slerp(keys[i], strength))
    else pose = keys
    digits = accent.digits.map((v, i) => mix(digits?.[i] ?? 0, v, strength))
  }
  if (!pose) return
  arm.quaternion.slerp(pose[0], weight)
  forearm.quaternion.slerp(pose[1], weight)
  wrist.quaternion.slerp(pose[2], weight)
  if (handFrame) {
    for (let i = 0; i < 4; i++) limb.flex[i] = mix(limb.flex[i], digits[i], weight)
  } else limb.seal(digits[2] * weight, (digits[1] + digits[3]) * weight)
}
