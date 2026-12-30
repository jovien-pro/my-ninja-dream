import { V, clamp, mix } from '../../geo.js'
import { findStyle } from '../../armMotion.js'
import { temperament } from '../../temperament.js'

const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x))
const damp = (a, b, dt, k) => mix(a, b, 1 - Math.exp(-dt * k))

// Read the feet after placement, in the character's own frame. A floating
// origin, a shortened step on a turn or a delayed follower cannot shift the
// counter-swing out of phase. Never move a planted foot or its parents.
function ankle(out, { foot, shin, leg }, waist) {
  out.copy(foot.position).applyQuaternion(shin.quaternion).add(shin.position)
    .applyQuaternion(leg.quaternion).add(leg.position).applyQuaternion(waist.quaternion)
}

export function companionStride({ limbs, waist, chest, skull }, key) {
  const { energy, tempo } = temperament(key)
  const style = findStyle(key)
  const feet = [V(), V()]
  // Keep the characteristic guard, seal, folded arm or carrying hand. Arms
  // usually swept behind the runner are free to swing at ordinary speeds.
  const free = limbs.map(({ s }) => {
    const keys = style?.run[s > 0 ? 1 : 0]
    return keys && keys.front[0] < -18 && keys.back[0] < -18 && keys.back[2] < 80 ? 1 : 0
  })
  let load = 0, swing = 0, elbow = 0, support = 0, bank = 0, carried = 0, pace = 0
  return ({ speed, dt, turn = 0, forward = 1 }) => {
    load = damp(load, ease((speed - .15) / 1.24), dt, 14)
    carried = damp(carried, speed, dt, 7)
    pace = damp(pace, speed, dt, 18)
    if (load < .001) {
      bank = swing = elbow = support = 0
      return
    }
    const run = ease((pace - 1.65) / 2.45), sprint = ease((pace - 4.7) / 5.2)
    const braking = clamp((carried - pace) / 2.4, -1, 1)
    const turnIn = clamp(turn * Math.min(speed, 6) / 16, -1, 1)
    bank = damp(bank, turnIn, dt, 10)
    for (let i = 0; i < 2; i++) ankle(feet[i], limbs[i], waist)
    // A positive displacement means the foot on the +X side trails behind.
    const trail = (feet[0].z - feet[1].z) * limbs[0].s
    const lift = (feet[0].y - feet[1].y) * limbs[0].s
    swing = damp(swing, Math.tanh(trail / (.43 + .19 * run)), dt, 37)
    elbow = damp(elbow, swing, dt, 19 + 6 * tempo)
    support = damp(support, Math.tanh(lift / (.065 + .085 * run)), dt, 18)
    const drive = load * (.8 + .2 * energy)
    const swivel = drive * (.078 * swing + .078 * bank)
    const roll = drive * (.047 * support + .103 * bank)
    chest.rotation.y += swivel
    chest.rotation.z += roll
    chest.rotation.x += .075 * load * braking
    skull.rotation.y += .092 * drive * bank - .67 * swivel
    skull.rotation.z -= .73 * roll
    skull.rotation.x -= .042 * load * braking
    for (let i = 0; i < 2; i++) {
      if (!free[i]) continue
      const { s, arm, hand } = limbs[i]
      const amount = load * (.77 + .12 * energy) * (1 - .86 * sprint) * (.6 + .4 * clamp(forward))
      const reach = s * swing * (.81 + .19 * energy)
      const flex = s * elbow
      arm.rotation.x = mix(arm.rotation.x, -.135 - .155 * run + (.39 + .49 * run) * reach, amount)
      arm.rotation.z = mix(arm.rotation.z, s * (.17 + .067 * run - .041 * reach), amount)
        + drive * (.076 * bank + .026 * support)
      hand.rotation.x = mix(hand.rotation.x, .37 + .75 * run + (.17 + .19 * run) * flex, amount)
    }
  }
}
