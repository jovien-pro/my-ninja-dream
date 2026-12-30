import { clamp, mix } from './geo.js'

export const ease = (lo, hi, x) => {
  const u = clamp((x - lo) / (hi - lo))
  return u * u * (3 - 2 * u)
}

// A queued gesture borrows the outgoing recovery and the next wind-up.
// Both halves use the same clock, in seconds, even for a jab into a slow cut.
export const overlap = 0.62
const ready = 0.213
const recoveryClock = (a) => a.duration / (a.chainRate || 1)
export function transition(a) {
  const incoming = a.previous && a.phase < ready
  const outgoing = a.nextMove && a.phase >= (a.linkAt ?? overlap)
  if (!incoming && !outgoing) return null
  const first = incoming ? a.previous : a
  const second = incoming ? a : a.nextMove
  const duration = recoveryClock(first)
  const start = first.linkAt ?? overlap
  const before = (1 - start) * duration
  const after = ready * second.duration
  const time = incoming ? before + a.phase * second.duration : (a.phase - start) * duration
  return { first, second, amount: ease(0, before + after, time) }
}
// Continue a rival's telegraphed wind-up. The clock rejoins the physical
// strike before contact so no hit, effect or input window changes time.
export function phaseOf(a, phase = a.phase) {
  // When a follow-up shortens recovery, keep the wrist's velocity at
  // the changeover. Ease the borrowed time back in by the end of the move.
  const start = a.chainStart ?? 0.5
  if (a.chainRate > 1 && phase > start) {
    const elapsed = phase - start
    return phase - (1 - 1 / a.chainRate) * elapsed * ((1 - phase) / (1 - start)) ** 2
  }
  return phase + (a.leadIn || 0) * clamp(1 - phase / 0.35) ** 2
}
const mass = {
  heavy: 1,
  smash: 0.92,
  hook: 0.71,
  wind: 0.64,
  pole: 0.49,
  puppet: 0.54,
  sand: 0.55,
  sword: 0.4,
  twins: 0.27,
  ink: 0.25,
  claws: 0.11,
  knife: 0.08,
  palm: 0.04,
  fist: 0.12,
}
export function strikeWeight(a) {
  const t = phaseOf(a)
  // A late tap may find the wrist already halfway back in guard. Recover
  // from that exact blend, across both sides of the link, instead of
  // resetting the full attacking pose on the frame the input arrives.
  if (a.linkAt || a.previous?.linkAt) {
    const link = transition(a)
    if (link?.first.linkAt) {
      const { first, amount } = link
      return 1 - ease(.64, 1, phaseOf(first, first.linkAt)) * (1 - amount)
    }
    if (a.linkAt && a.phase < a.linkAt) return 1 - ease(.64, 1, t)
  }
  // Give a light blade enough real time to cross from guard into its
  // chamber. Linked cuts already borrow the previous recovery.
  const load = a.armed && !a.air && a.duration > 0 ? clamp(.067 / a.duration, .237, .341) : .237
  return (a.previous ? 1 : ease(0, load, t)) * (a.nextMove ? 1 : 1 - ease(0.64, 1, t))
}
// Hermite easing changes the speed of the wrist before and after the
// impact independently, with equal tangents at the 45% contact frame.
function sweep(t, start, end) {
  const center = 0.45
  const span = t < center ? center - start : end - center
  const x = clamp((t - center) / span, -1, 1),
    u = Math.abs(x)
  return 0.5 + Math.sign(x) * 0.5 * u * u * (3 - 2 * u) + (x * (1 - u) ** 2 * span * 1.52) / (end - start)
}
export function timing(a, t = phaseOf(a)) {
  const inertia = mass[a.kind] ?? 0.33
  const end = (a.armed ? 0.703 : 0.654) + 0.132 * inertia
  const arc = sweep(t, 0.123 + 0.039 * inertia, end)
  // Lead quick punches with the hips, then fire the forearm. Give the
  // extension a short shelf measured in seconds: at 30 Hz a fast jab can
  // otherwise be well into recoil on the first frame that registers a hit.
  const snap = a.duration > 0 && !a.armed && !a.turn && !a.launcher && !a.air &&
    (a.kind === 'fist' || a.kind === 'palm') &&
    (a.action === 'punch' || a.action === 'back' || a.action === 'both')
  const strike = snap
    ? ease(0.165, 0.462, t) * (1 - ease(0.45 + Math.min(0.09, 0.021 / a.duration), 0.795, t))
    : ease(0.145, 0.446, t) * (1 - ease(0.462, end + 0.036, t))
  // The ribcage starts the turn. The grip follows, then the end of the edge.
  const body = ease(0.082, 0.672 + 0.06 * inertia, t)
  const hand = sweep(t + 0.012 + 0.026 * inertia, 0.134, end)
  return { arc, strike, body, hand, inertia, t, weight: strikeWeight(a) }
}
// Values are scalars in the fighter's facing frame. Blend those first,
// then solve the arm once, so the hand stays on the hilt through the join.
export function sampleStrike(a, sample, link = transition(a)) {
  if (!link) return sample(a, timing(a))
  const { first, second, amount } = link
  const src = sample(first, timing(first, first === a ? phaseOf(a) : 1))
  const dst = sample(second, timing(second, second === a ? phaseOf(a) : 0))
  for (const k in src) src[k] = mix(src[k], dst[k], amount)
  return src
}
// Begin turning while the previous gesture is recovering, and decelerate
// after contact. The two samples either side of the join differ by 2π only.
export function spinAt(a) {
  const move = a.nextMove?.turn ? a.nextMove : a
  if (!move.turn) return 0
  const prev = move === a ? a.previous : a
  const start = prev ? Math.min(0.35, ((1 - (prev.linkAt ?? overlap)) * recoveryClock(prev)) / move.duration) : 0
  const phase = move === a ? a.phase : ((a.phase - 1) * recoveryClock(a)) / move.duration
  const end = move.air ? 0.621 : 0.553
  const x = clamp((phase + start) / (end + start))
  // Ease acceleration at both ends, with a constant angular speed in
  // between so a fast aerial turn stays readable even at 30 Hz.
  const ramp = 0.193
  const offset =
    x < ramp ? (x * x) / (2 * ramp) : x > 1 - ramp ? 1 - ramp - (1 - x) ** 2 / (2 * ramp) : x - ramp * 0.5
  return (move.turn * Math.PI * 2 * offset) / (1 - ramp)
}
