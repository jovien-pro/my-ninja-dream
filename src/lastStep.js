import { clamp, mix, sin, cos, PI } from './geo.js'

const ease = t => { t = clamp(t); return t * t * (3 - 2 * t) }
// During a stop the controller keeps moving for a fraction of a stride.
// The distance left is known from the analytical drag law. Choose a foot
// to catch the weight, bring the free one in, then close the first step.
// Both targets live relative to the predicted stop, immune to origin shifts.
export function lastStep() {
  const feet = [{}, {}]
  let age = -1, support = 0, priorSpeed = 0, forward = 0, left = 0
  function reset() {
    age = -1
    support = priorSpeed = 0
    feet[0].valid = feet[1].valid = false
  }
  function prepare(state, dt, scale, sn, cs, allowed) {
    const stopping = allowed && state.coasting && state.grounded && !state.plant
    const speed = state.velocity
    if (!stopping) age = -1
    if (stopping && (age >= 0 || (priorSpeed > .45 && speed < 5.85))) {
      forward = -(state.stopX * sn + state.stopZ * cs) / scale
      left = (state.stopX * cs - state.stopZ * sn) / scale
      if (age < 0 && feet.every(f => f.valid)) {
        age = 0
        // At equal height favor the foot already reaching forward.
        const cost = f => f.lift - .31 * f.f
        support = cost(feet[0]) < cost(feet[1]) ? -1 : 1
        for (const foot of feet) {
          const s = foot === feet[1] ? 1 : -1
          foot.start = foot.f
          foot.side = foot.left
          foot.height = foot.lift
          foot.pitch = foot.toe
          const atRest = foot.f - forward - state.travelled * state.forward / scale
          // A heel trailing too far to stay put needs to peel off
          // before travelling, even if it is the earlier of the two.
          const planted = foot.lift < .046 && Math.abs(atRest) < .325
          foot.target = planted ? atRest : mix(.086,clamp(atRest,-.26,.26),.45)
          foot.trail = planted
          foot.release = !planted && (foot.lift < .118 || foot.toe < -.33)
          foot.width = clamp(s * (foot.left - left), .075, .205)
        }
      }
      if (age >= 0) age += dt
    }
    priorSpeed = speed
    return age >= 0 && age < .39
  }
  function place(goal, s, restF, restX) {
    const foot = feet[s > 0 ? 1 : 0]
    if (age >= 0 && age < .39) {
      const first = s === support
      const time = first ? .079 : .186
      const u = clamp(age / time)
      const reach = first && foot.trail ? 1 : ease(u*u*(3 - 2*u))
      const recover = first ? clamp((age - .183) / .164) : 0
      const settle = ease(ease(recover))
      const f = first ? mix(foot.target,restF,settle) : restF
      const offset = first ? mix(s * foot.width,restX,settle) : restX
      const step = first ? Math.min(1,Math.hypot(restF - foot.target, restX - s*foot.width) * 7) : 1
      const lift = first ? .068 * step * sin(PI * recover) ** 2 +
        (foot.release ? .055 * sin(PI * u) ** 2 : 0) : .113 * sin(PI * u) ** 2
      const blend = 1 - ease((age - .330) / .060)
      goal.f = mix(goal.f, mix(foot.start, f + forward, reach), blend)
      goal.left = mix(goal.left, mix(foot.side, offset + left, reach), blend)
      goal.lift = mix(goal.lift, foot.height * (1 - ease(u)) + lift, blend)
      goal.toe = mix(goal.toe, foot.pitch * (1 - ease(u)) - lift * 1.36, blend)
    }
    foot.f = goal.f; foot.left = goal.left
    foot.toe = goal.toe; foot.lift = goal.lift
    foot.valid = true
  }
  return { prepare, place, reset }
}

// Offset an ankle around the fixed point of a rolling sole. Release the
// compensation in flight so it cannot change the path of a recovering heel.
export function rollSole(goal, u, span, weight, high, heel, tip) {
  const t = (u - span) / (1 - span)
  const k = weight * (t <= 0 ? 1 : 1 - ease(Math.min(t, 1-t) / .13))
  const a = goal.toe
  const support = a < 0 ? tip : -heel
  goal.f += k * (support * (1 - cos(a)) - high * sin(a))
}
