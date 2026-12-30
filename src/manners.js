import { Quaternion, Euler, Matrix4 } from 'three'
import { V, sin, cos, clamp, PI, TAU, mix } from './geo.js'

export const carries = (v) => !v.resident && [1, 5, 7, 8].includes(v.k)
const pulse = (age, start, span) => {
  const t = clamp((age - start) / span)
  return sin(PI * t) ** 2
}
const down = V(0, -1, 0)
const q = new Quaternion(),
  bend = new Quaternion(),
  hand = new Quaternion()
const euler = new Euler(),
  basis = new Matrix4()
function reach(limb, target, pole, palm, f = 1) {
  const delta = target.sub(limb.arm.position)
  const a = 0.301,
    b = 0.256,
    l = clamp(delta.length(), 0.082, a + b - 0.0005)
  delta.setLength(l)
  const h = (a * a + l * l - b * b) / (2 * l)
  const elbow = delta
    .clone()
    .setLength(h)
    .add(pole.addScaledVector(delta, -pole.dot(delta) / (l * l)).setLength(Math.sqrt(a * a - h * h)))
  q.setFromUnitVectors(down, elbow.clone().normalize())
  bend.setFromUnitVectors(down, delta.sub(elbow).normalize())
  limb.arm.quaternion.slerp(q, f)
  limb.forearm.quaternion.slerp(q.invert().multiply(bend), f)
  limb.wrist.quaternion.slerp(bend.invert().multiply(palm), f)
}
// Right hand wraps the handle. The basket hangs under its own weight
// while flowers, scroll and fan are carried above the palm.
function carry(r, v, t, limb, beat) {
  const { k } = v
  const x = k === 5 ? 0.359 : k === 7 ? 0.195 : k === 8 ? 0.176 : 0.212
  const y = k === 5 ? 0.003 : k === 7 ? 0.198 : k === 8 ? 0.238 : 0.186
  const z = k === 5 ? -0.14 : k === 7 ? -0.319 : -0.3
  const lift = k === 1 ? 0.069 : k === 8 ? 0.047 : k === 7 ? 0.121 : 0.061
  const move = 0.012 * sin(2.4 * t + v.id) + 0.017 * r.swing
  const gesture = r.talking ? pulse(r.elapsed, 0.02, 1.67) : 0
  const f = gesture + 0.14 * beat
  const angle = k === 5 ? 0.063 : k === 7 ? -0.69 : k === 8 ? -0.76 : -0.674
  const wrist = V(x + 0.02 * f, y + move + lift * f, z + 0.03 * r.swing - 0.013 * f)
  hand.setFromEuler(
    euler.set(0.13 - 0.18 * f, 0.106 + r.swing * 0.081, angle + 0.086 * move + 0.05 * beat, 'ZXY'),
  )
  reach(limb, wrist, V(0.71, -0.86, 0.26), hand)
  const drift = k === 5 ? 0.11 * r.swing : k === 7 ? 0.369 * sin(t * 3.71) : 0.058 * sin(t * 2.56 + v.id)
  r.item.rotation.set(
    drift - 0.063 * f,
    k === 8 ? 1.126 + 0.21 * beat : 0.16 + 0.12 * r.swing,
    k === 7 ? 0.233 * sin(t * 1.89) : -0.053 + 0.041 * r.swing,
    'YXZ',
  )
}
// Gesture timing is tied to the current sentence and to the walker's task.
// The elbow stays low on a conversational gesture and rises for a greeting.
export function manners(r, v, t) {
  const { k, id } = v
  const beat = r.beat || 0
  const style = (id + Math.floor(id / 4)) % 4
  const visiting = r.talking
  const age = r.elapsed ?? 0
  const greet = visiting && r.line === 0 ? pulse(age, 0.015, 1.23) : 0
  const explain = visiting ? pulse(age, 0.214, 2.1) * (0.87 + beat * 0.13) : 0
  const follow = visiting ? pulse(age, 1.59, 1.74) : 0
  const glance = r.attention || 0
  const h = (t * 0.998 + id * 3.637) % 11.31
  const nod = v.old || k === 2 || style === 2
  const polite = nod ? 0.14 : 0.064
  const bow = (visiting ? greet : glance * pulse(h, 1.1, 1.72)) * polite
  r.chest.rotation.x -= bow
  r.head.rotation.x += 0.39 * bow
  r.chest.rotation.z += 0.021 * explain * (style % 2 ? 1 : -1)
  r.chest.rotation.y += 0.077 * (explain - 0.73 * follow) * (k === 2 ? 0.32 : 1)
  for (const limb of r.sides) {
    const s = limb.s
    if (k === 2) {
      // Both hands take the weight of the rucksack. Hoist one shoulder at a time.
      const pull = visiting ? pulse(age, s > 0 ? 0.02 : 0.43, 1.15) : pulse(h, s > 0 ? 3.14 : 3.58, 1.47)
      const z = -0.174 - 0.027 * pull
      hand.setFromEuler(euler.set(2.68, -s * 0.19, 0.14 * s, 'ZXY'))
      reach(limb, V(0.177 * s, 0.263 + 0.046 * pull, z), V(0.679 * s, -0.965, 0.053), hand)
      continue
    }
    if (s === 1 && carries(v)) {
      carry(r, v, t, limb, beat)
      continue
    }
    if (s !== (carries(v) || id % 2 ? -1 : 1)) continue
    const lift = visiting
      ? r.line === 0 && style <= 1 && !nod
        ? greet
        : 0
      : glance * pulse(h, 5.1, 1.68) * 0.78
    const amount = clamp(Math.max(lift, explain * 0.92, follow * 0.776))
    const rate = 1 - Math.exp(-r.dt * 13.7)
    r.handPose = mix(r.handPose || 0, amount, rate)
    r.greeting = mix(r.greeting || 0, lift, rate)
    if (r.handPose < 0.001) continue
    const wave = r.greeting
    const lateral = wave * 0.07 * sin(t * 10.51 + id)
    const target = V(
      s * (0.29 + follow * 0.075 + 0.077 * wave + lateral),
      0.152 + 0.38 * wave + 0.083 * explain + 0.044 * beat,
      -0.303 + 0.076 * wave - 0.058 * follow,
    )
    const x = V(-s * 0.277, 0.9 - 0.76 * wave, -0.51 - 0.43 * wave)
      .multiplyScalar(-s)
      .normalize()
    const y = V(-0.36 * s + 0.34 * lateral, -0.36 - 0.61 * wave, 0.632 - 0.59 * wave)
    const z = V().crossVectors(x, y).normalize()
    y.crossVectors(z, x)
    hand.setFromRotationMatrix(basis.makeBasis(x, y, z))
    reach(limb, target, V(0.72 * s, -1, 0.21), hand, r.handPose)
  }
}
export function attachItem(r, v) {
  const palm = r.sides[1].wrist
  r.item.position.set(-0.022, -0.086, 0).applyMatrix4(palm.matrixWorld).sub(r.base.position)
  r.item.updateMatrixWorld()
}
