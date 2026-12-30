import { Matrix4, Quaternion } from 'three'
import { V, clamp, cos, sin, mix } from './geo.js'

const down = V(0, -1, 0),
  basis = new Matrix4()
const Q = () => new Quaternion()
const upper = Q(),
  lower = Q(),
  hand = Q(),
  goalHand = Q()
const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
function beat(t, start, rise, hold, fall) {
  const u = t - start
  return ease(u / rise) * (1 - ease((u - rise - hold) / fall))
}

// Work in the chest frame and interpolate the contact point before solving
// the triangle. This keeps both bones at their rig lengths even as the
// viewer moves through the transition back to the conversational pose.
function guide(limb, w, goal, pole, direction, palm) {
  const { arm, forearm, wrist } = limb
  const a = -forearm.position.y,
    b = -wrist.position.y
  upper.copy(arm.quaternion)
  lower.copy(upper).multiply(forearm.quaternion)
  hand.copy(lower).multiply(wrist.quaternion)
  const elbow = forearm.position.clone().applyQuaternion(upper)
  const target = wrist.position.clone().applyQuaternion(lower).add(elbow)
  target.lerp(goal.sub(arm.position), w)
  const reach = clamp(target.length(), 0.119, a + b - 0.0004)
  target.setLength(reach)
  const mid = (a * a + reach * reach - b * b) / (2 * reach)
  const axis = target.clone().normalize()
  pole.addScaledVector(axis, -pole.dot(axis)).normalize()
  elbow.addScaledVector(axis, -elbow.dot(axis)).normalize().lerp(pole, w)
  elbow.setLength(Math.sqrt(Math.max(0, a * a - mid * mid))).addScaledVector(axis, mid)
  lower.setFromUnitVectors(down, target.sub(elbow).normalize())
  upper.setFromUnitVectors(down, elbow.normalize())
  // Here local +Y runs to the fingertips and +Z out through the palm.
  const y = direction.normalize(),
    x = y.clone().cross(palm).normalize(),
    z = x.clone().cross(y)
  goalHand.setFromRotationMatrix(basis.makeBasis(x, y, z))
  hand.slerp(goalHand, w)
  arm.quaternion.copy(upper)
  forearm.quaternion.copy(upper).invert().multiply(lower)
  wrist.quaternion.copy(lower).invert().multiply(hand)
}
function fingers(limb, w, open, close) {
  if (!limb.flex) return
  limb.flex[0] = mix(limb.flex[0], open, w)
  limb.flex[1] = mix(limb.flex[1], close, w)
}
function lean(node, w, x, y, z) {
  const r = node.rotation
  r.set(mix(r.x, x, w), mix(r.y, y, w), mix(r.z, z, w), r.order)
}

function sakura(r, t, w, night) {
  const [left, right] = r.sides
  const breath = sin(t * 2.114) * 0.009
  if (!night) {
    // At the infirmary, two fingertips check the pulse above the opposite
    // glove. Keep both targets on the same breathing cycle during contact.
    const q = (t + 1.93) % 10.413
    const touch = beat(q, 0.95, 0.81, 3.54, 0.87)
    const look = beat(q, 6.52, 0.62, 1.176, 0.843)
    const press = touch * (0.5 + 0.5 * cos(t * 6.92))
    const y = 0.321 + breath + 0.031 * touch
    lean(r.chest, w, -0.073 - 0.043 * touch, -0.097 + 0.102 * look, 0.021 * sin(t * 0.853))
    lean(
      r.head,
      w,
      -0.183 - 0.164 * touch + 0.208 * look,
      -0.125 + 0.37 * look,
      0.089 + 0.043 * sin(0.907 * t),
    )
    guide(right, w, V(0.114, y, -0.301), V(0.93, -0.861, 0.147), V(-0.61, 0.14, -0.673), V(0.01, 1, 0.112))
    guide(
      left,
      w,
      V(-0.112 + 0.121 * touch, y + 0.118 - 0.028 * touch - 0.005 * press, -0.31 - 0.04 * (1 - touch)),
      V(-0.86, -1, 0.183),
      V(0.85, -0.305, -0.104 + 0.119 * touch),
      V(0.07, -1, 0.32),
    )
    fingers(right, w, 0.217 + 0.236 * touch, 0.04)
    fingers(left, w, 0.272 + 0.612 * touch, 0.069 * (1 - touch))
  } else {
    // At the flower market she leans closer, then lifts a cupped hand and
    // traces the last part of the movement with her eyes.
    const q = (t + 2.35) % 9.78
    const bend = beat(q, 0.39, 1.08, 1.127, 1.141),
      examine = beat(q, 2.553, 1.218, 1.618, 1.239)
    const turn = beat(q, 6.48, 0.971, 0.545, 1.018)
    const x = 0.238 + 0.106 * bend - 0.103 * examine
    lean(
      r.chest,
      w,
      -0.116 - 0.139 * bend + 0.069 * examine,
      -0.168 - 0.056 * examine + 0.134 * turn,
      -0.05 - 0.021 * bend,
    )
    lean(
      r.head,
      w,
      -0.182 - 0.134 * bend + 0.118 * examine + 0.213 * turn,
      -0.261 - 0.072 * bend + 0.463 * turn,
      0.019 + 0.146 * examine + 0.043 * sin(t),
    )
    guide(
      right,
      w,
      V(x, 0.258 - 0.063 * bend + 0.271 * examine + breath, -0.283 - 0.147 * bend + 0.023 * examine),
      V(0.91, -1, 0.194),
      V(0.262 - 0.484 * examine, 0.142 + 0.67 * examine, -0.88 + 0.548 * examine),
      V(-0.109, 0.913, 0.379 + 0.44 * examine),
    )
    guide(
      left,
      w,
      V(-0.159, 0.206 + 0.057 * examine + breath, -0.194 - 0.061 * examine),
      V(-1, -0.77, 0.341),
      V(0.96, 0.078, -0.23),
      V(0.1, 0.76, 0.61),
    )
    fingers(right, w, 0.48 + 0.41 * bend - 0.274 * examine, 0.231 * examine)
    fingers(left, w, 0.272, 0.098)
  }
}

// The sword remains attached by gestures.positionBlade. Its axis must
// coincide with the wrist's +X so the edge rolls with the whole forearm.
function blade(grip, w, hilt, axis, roll) {
  axis.normalize()
  const tip = V(0.51, -0.742, -0.496)
  tip.addScaledVector(axis, -tip.dot(axis)).applyAxisAngle(axis, roll)
  guide(grip, w, hilt, V(1, -0.85, 0.114), tip, axis.clone().cross(tip))
}
function sasuke(r, t, w, night) {
  const [left, right] = r.sides
  const drift = sin(0.717 * t + 0.246 * sin(0.938 * t)),
    breath = 0.008 * sin(1.984 * t)
  if (!night) {
    // Check the reflection along the blade, then watch the street.
    const q = (t + 1.73) % 11.31
    const study = beat(q, 1.031, 1.317, 2.683, 1.46),
      scan = beat(q, 6.526, 0.613, 2.217, 1.108)
    const roll = beat(q, 2.47, 0.69, 0.411, 0.825)
    lean(r.chest, w, -0.067 - 0.056 * study, 0.114 + 0.143 * scan, 0.031 * drift)
    lean(
      r.head,
      w,
      -0.087 - 0.157 * study + 0.142 * scan,
      0.121 + 0.26 * scan + 0.147 * roll,
      0.02 - 0.074 * roll,
    )
    blade(
      right,
      w,
      V(0.416 - 0.062 * study, 0.153 + 0.199 * study + breath, -0.331 - 0.09 * study),
      V(-0.892, -0.474 + 0.697 * study, -0.437),
      -0.041 * drift + 0.179 * roll,
    )
    guide(
      left,
      w,
      V(-0.298 + 0.019 * drift, -0.018 + 0.046 * study, -0.136 - 0.069 * study),
      V(-0.84, -0.63, 0.65),
      V(0.016, -0.927, -0.132),
      V(0.91, 0, 0.353),
    )
    fingers(left, w, 0.137 * study, 0)
  } else {
    // A single-handed seal and a slow bow. The blade stays low to the
    // outside of the coat, clear of the sandals through the whole bow.
    const q = (t + 2.556) % 12.617
    const seal = beat(q, 0.873, 1.078, 4.632, 1.29),
      bow = beat(q, 2.064, 1.207, 1.286, 1.281)
    const lift = beat(q, 8.32, 1.123, 0.898, 1.087)
    lean(r.chest, w, -0.043 - 0.161 * bow, -0.061 + 0.041 * drift, 0.019 * drift)
    lean(r.head, w, -0.036 - 0.216 * bow + 0.153 * lift, 0.062 + 0.146 * lift, 0.026 * drift)
    blade(
      right,
      w,
      V(0.409 + 0.011 * drift, 0.135 + breath + 0.048 * bow, -0.302 - 0.019 * seal),
      V(-0.446, -0.673 + 0.133 * bow, -0.654),
      0.041 * drift,
    )
    guide(
      left,
      w,
      V(-0.234 + 0.174 * seal, 0.109 + 0.361 * seal + breath, -0.198 - 0.076 * seal),
      V(-0.927, -0.714, 0.21),
      V(0.575 - 0.459 * seal, 0.096 + 0.918 * seal, -0.716 + 0.636 * seal),
      V(0.847 - 0.281 * seal, 0.23 - 0.192 * seal, 0.62),
    )
    fingers(left, w, 0, seal)
  }
}

function naruto(r, t, w, night) {
  const [left, right] = r.sides
  const bounce = 0.013 * sin(2.612 * t),
    sway = sin(0.947 * t)
  if (!night) {
    // Rehearse the shadow-clone seal. Both hands have a fixed two-finger
    // shape, and take separate paths to the crossing in front of his jacket.
    const q = (t + 0.87) % 7.483
    const sign = beat(q, 1.17, 0.368, 1.499, 0.683) + beat(q, 4.526, 0.45, 0.673, 0.726)
    const drive = beat(q, 1.76, 0.317, 0.344, 0.436) + beat(q, 5.01, 0.229, 0.147, 0.372)
    const nod = beat(q, 3.24, 0.249, 0.139, 0.387)
    lean(r.chest, w, -0.029 - 0.069 * sign - 0.061 * drive, 0.107 * sway * (1 - sign), -0.052 * sway)
    lean(
      r.head,
      w,
      -0.04 - 0.119 * sign + 0.064 * drive - 0.102 * nod,
      0.046 + 0.291 * sway * (1 - sign),
      0.038 * sway,
    )
    const y = bounce + 0.064 * drive
    guide(
      right,
      w,
      V(0.252 - 0.22 * sign, 0.379 + 0.016 * sign + y, -0.265 - 0.041 * sign - 0.057 * drive),
      V(0.732, -0.557, -0.16),
      V(-0.24, 1, -0.483 + 0.647 * sign),
      V(-1, 0.03, 0.38),
    )
    guide(
      left,
      w,
      V(-0.235 + 0.159 * sign, 0.246 + 0.249 * sign + y, -0.213 - 0.06 * sign - 0.057 * drive),
      V(-0.818, -0.505, -0.019),
      V(1, 0.044, -0.401 + 0.461 * sign),
      V(0.036, 0.83, 0.474),
    )
  } else {
    // Two servings. Lift the index and middle fingers alongside his face
    // while the other hand hangs loose above the counter.
    const q = (t + 1.381) % 8.036
    const order = beat(q, 0.437, 0.647, 2.306, 0.81)
    const nod = beat(q, 1.594, 0.223, 0.126, 0.394) + beat(q, 2.53, 0.223, 0.11, 0.286)
    const peek = beat(q, 4.519, 1.086, 0.874, 0.814)
    const wag = 0.049 * order * sin(t * 5.362)
    lean(r.chest, w, -0.054 - 0.117 * peek, 0.101 - 0.224 * order + 0.086 * sway, 0.024 + 0.047 * order)
    lean(
      r.head,
      w,
      0.041 - 0.248 * peek - 0.118 * nod + 0.052 * order,
      0.046 - 0.251 * order + 0.187 * peek,
      0.012 + 0.102 * order,
    )
    guide(
      right,
      w,
      V(0.216 + 0.083 * order + wag, 0.388 + 0.201 * order + bounce, -0.251 + 0.019 * order),
      V(0.846, -0.681, -0.042),
      V(-0.161 + 0.263 * order + 0.871 * wag, 0.94, -0.422 + 0.467 * order),
      V(-0.68, 0.016, 0.72),
    )
    guide(
      left,
      w,
      V(-0.213 - 0.084 * peek, 0.118 + 0.109 * peek + bounce, -0.134 - 0.129 * peek),
      V(-0.997, -0.776, 0.349),
      V(0.289, -0.817 + 0.671 * peek, -0.419 - 0.351 * peek),
      V(0.861, 0.122, 0.354),
    )
  }
}
const shiftPoses = { sakura, sasuke, naruto }
export function routine(rig, v, person, time, blend) {
  if (!v.character || !person.shift || blend <= 0 || rig.talking) return
  const fn = shiftPoses[v.character]
  fn?.(rig, time, clamp(blend), person.shift === 2)
}
