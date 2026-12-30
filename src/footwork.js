import { clamp, sin, cos } from './geo.js'
import { ease } from './strikeMotion.js'

// Space for the extended limb plus the near surface of the opponent.
// Reach in combos.js remains the outer bound for the contact test.
export function spacing(move) {
  if (move.assault) return move.pattern === 'bind' ? 2.85 : move.armed ? 1.34 : 0.97
  if (move.launcher) return move.armed ? 1.32 : 0.96
  if (move.edgeChain || move.edgeLink || move.edgeEnd) {
    const tip = move.edge === 'drill' ? .11 : move.edge === 'drop' ? -.11 : 0
    const length = move.kind === 'heavy' || move.kind === 'hook' ? 1.6 :
      move.kind === 'knife' || move.kind === 'claws' ? .96 : Math.min(1.38, move.range - .56)
    return length + tip
  }
  if (move.kind === 'fox' || move.kind === 'puppet') return move.range * 0.76
  // Preserve the near surface of the opponent while scaling the reach
  // of the actual limb. The physics capsule still sets the minimum gap.
  if (move.stature && !move.armed) {
    const reach = move.action === 'knee' ? .54 : move.action === 'heel' ? .84 :
      move.action === 'kick' || move.action === 'lowkick' ? .80 : move.action === 'back' ? .66 : .75
    return .235 + move.stature * reach
  }
  if (move.action === 'knee') return 0.81
  if (move.action === 'kick') return 0.99
  if (['lowkick', 'heel'].includes(move.action)) return 1.08
  if (!move.armed) return move.action === 'back' ? 0.93 : 1.02
  return clamp(move.range - 0.64, 1.03, 1.84)
}

// Commit the length and axis once. A later retreat can beat the attack.
// Integrate the push over the interval before the 45% contact frame,
// so a fast hand at 30 Hz still gets its full step without overshooting.
export function attackStep(move, dt, gap, padding, visible, bearing = move.yaw) {
  if (move.phase >= 0.45 || move.air) {
    move.drive = 0
    return 0
  }
  const room = Math.max(0, gap - padding - spacing(move))
  // Holding a kick can outlast the first step. At release, allow a
  // second push off the supporting leg, only within the original arc.
  // Read distance and bearing once. The normal wall sweep still applies.
  if (move.stature && move.branch === 'heavy' && move.charge > .22 && !move.committed) {
    move.committed = true
    const delta = bearing - move.yaw
    const angle = Math.atan2(sin(delta),cos(delta))
    if (room < 1.52 && Math.abs(angle) < .37 && visible()) {
      move.yaw += angle
      move.pushAt = move.phase
      move.advance = Math.min(room,.58+.72*move.charge)
      move.clearStep = true
    }
  }
  if (move.advance == null) {
    const limit = move.counter ? 4.65 : move.run ? 3.2 : move.previous?.swing === 2 ? .34 : 1.96
    const cap = move.rush || move.relay ? 7 : Math.min(limit, move.duration * (move.counter ? 16 : move.run ? 11 : 7.9))
    // At the start of a follow-up the opponent may still be flying back.
    // Allow one more stride on that axis, always braking at today's gap.
    move.clearStep = room < cap + .38 && visible()
    move.advance = move.clearStep ? Math.min(cap, room + (move.relay ? 1.25 : move.leadStep || 0)) : 0
    // A queued attack may start in the unused part of the preceding frame.
    // Integrate that first fraction along with the next physics step.
    if (move.rush || move.relay) move.advance /= Math.max(0.25, 1 - ease(0.035, 0.445, move.phase))
  }
  const progress = (t) => ease(move.pushAt ?? 0.035, 0.445, t)
  const step = progress(move.phase + dt / move.duration) - progress(move.phase)
  const distance = Math.min(room, move.advance * step)
  move.drive = clamp(distance / (dt * 9))
  return distance
}

// The front foot describes a short arc around the opponent. Read the stick
// once at push-off. Subsequent corrections still run through world collision.
export function cuttingStep(move, dt, p, rival, displacement, steer) {
  if (!move.clearStep || move.phase >= .45) return
  const x = p.x - rival.x, z = p.z - rival.z
  const gap = Math.hypot(x, z)
  if (gap < .2) return
  if (move.flank == null) {
    const lateral = move.sidestep || 0
    const manual = Math.abs(steer) > .36
    const step = manual ? Math.sign(steer) * Math.max(.77, Math.abs(lateral)) : lateral
    move.flank = clamp(step / Math.max(gap, 1.2), -.97, .97)
    move.landedAt = Math.min(move.phase, .35)
  }
  if (!move.flank) return
  const path = t => ease(move.landedAt, .445, t)
  const turn = move.flank * (path(move.phase + dt / move.duration) - path(move.phase))
  const yaw = Math.atan2(x, z) + turn
  const r = gap - Math.hypot(displacement.x, displacement.z)
  displacement.set(r * sin(yaw) - x, 0, r * cos(yaw) - z)
  move.yaw = yaw
}

// Integrate an arc about the locked fighter before the wall and body sweeps.
// The angle belongs to a strike, never to a rendered frame.
export function assaultStep(move, dt, p, rival, displacement) {
  const x = p.x - rival.x, z = p.z - rival.z, gap = Math.hypot(x, z)
  if (gap < 0.08) return
  const odd = move.step % 2 ? 1 : -1
  const angle = move.step === 1 || move.closing ? 0 :
    move.pattern === 'orbit' ? 0.82 : move.pattern === 'flash' ? 1.36 * odd :
    move.pattern === 'rush' ? 0.39 * odd : move.pattern === 'rise' ? -0.23 : 0
  const turn = angle * (ease(0, .45, move.phase + dt / move.duration) - ease(0, .45, move.phase))
  const yaw = Math.atan2(x, z) + turn
  const r = gap - Math.hypot(displacement.x, displacement.z)
  displacement.set(r * sin(yaw) - x, 0, r * cos(yaw) - z)
  move.yaw = yaw
}

const duration = 0.205
export function quickStep(x, z, gap, margin, face) {
  const horizontal = Math.abs(x) > Math.abs(z) * 0.77
  const forward = !horizontal && z < -0.15 && gap > margin + 1.45
  return {
    face, side: horizontal ? Math.sign(x) : 0, forward,
    distance: forward ? Math.min(7.6, gap - margin - 1.06) : horizontal ? 2.85 : 2.55,
    left: duration, duration,
  }
}

// A side step describes an arc around the opponent. A straight rush
// brakes before contact. Return displacement for the ordinary wall sweep.
export function evadeStep(step, dt, p, rival, margin, delta) {
  const travel = (left) => ease(0, duration, duration - left)
  const old = travel(step.left)
  step.left = Math.max(0, step.left - dt)
  let amount = (travel(step.left) - old) * step.distance
  const x = p.x - rival.x, z = p.z - rival.z
  const gap = Math.hypot(x, z)
  if (step.side && gap > 0.01) {
    const a = step.side * amount / Math.max(gap, 2.32)
    return delta.set(x * (cos(a) - 1) + z * sin(a), 0, z * (cos(a) - 1) - x * sin(a))
  }
  if (step.forward) amount = -Math.min(amount, Math.max(0, gap - margin - 1.03))
  return delta.set(sin(step.face) * amount, 0, cos(step.face) * amount)
}
