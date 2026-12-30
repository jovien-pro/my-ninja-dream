import { clamp, sin, cos, mix, PI } from './geo.js'
import { bodyStyle } from './bodyMotion.js'
import { school } from './combos.js'

const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const follow = (a, b, dt, rate) => mix(a, b, 1 - Math.exp(-rate * dt))
// Cubic Hermite with tangents given in units of distance per phase.
function curve(a, b, va, vb, t) {
  const u = 1 - t
  return a * u * u * (1 + 2 * t) + b * t * t * (1 + 2 * u) + t * u * (va * u - vb * t)
}

// These are animation parameters, never multipliers on game speed or damage.
function styleFor(key, scale) {
  const scored = bodyStyle(key)
  if (scored) return { ...scored, authored: true, arm: 0.81 }
  const weapon = school(key, true),
    hands = school(key, false)
  const heavy =
    ['heavy', 'pole', 'wind', 'hook'].includes(weapon) || ['choji', 'chocho', 'jugo', 'boro'].includes(key)
  const agile = hands === 'kick' || ['minato', 'shisui', 'haku', 'boruto', 'sasuke', 'tobirama'].includes(key)
  const poised = hands === 'palm' || ['itachi', 'konan', 'gaara', 'orochimaru'].includes(key)
  return {
    pace: heavy ? 1.055 : agile ? 0.965 : 1,
    mass: heavy ? 1.16 : agile ? 0.87 : 1,
    lean: heavy ? 0.455 : poised ? 0.525 : agile ? 0.77 : 0.67,
    arm: heavy ? 0.61 : poised ? 0.73 : agile ? 0.91 : 0.81,
    lift: heavy ? 0.88 : agile ? 1.09 : poised ? 0.94 : 1,
    width: heavy ? 0.023 : poised ? -0.012 : 0,
    spring: (agile ? 1.06 : heavy ? 0.89 : 1) * clamp(1.035 - 0.5 * (scale - 1), 0.93, 1.08),
  }
}

// A travelling step has four sections: planted sole, toe-off, close heel
// recovery and forward reach. The outgoing foot matches ground speed on
// both sides of contact, including when a short stride turns into a sprint.
export function stepArc(u, span, stride, run, liftFactor, style) {
  const reach = span * stride * 0.5
  if (u <= span) {
    const t = u / span
    const toe = 0.105 * (1 - smooth(t / 0.19)) - (0.45 + 0.13 * run) * smooth((t - 0.665) / 0.335)
    const lift = (toe < 0 ? -0.188 : 0.076) * sin(toe) - 0.102 * (1 - cos(toe))
    return { f: reach - u * stride, lift, toe }
  }
  const a = (u - span) / (1 - span),
    drift = stride * (1 - span)
  const high = (0.318 + 0.119 * run) * liftFactor
  const heel = -0.463 - 0.094 * run + (1 - liftFactor) * 0.09
  const peak = style?.peak ?? 0.334
  const followThrough = 0.76 - peak
  const driftKnee = style?.authored ? 0.082 * (liftFactor - 1) + 0.052 * (style.pace - 1) : 0
  const reachKnee = 0.302 + 0.057 * run + driftKnee
  const toeEnd = -0.45 - 0.13 * run
  const toeLift = -0.188 * sin(toeEnd) - 0.102 * (1 - cos(toeEnd))
  let f, lift
  // Match ground speed into and out of the support. Limit the length of
  // the Hermite tangents on very long strides so neither ankle overshoots
  // its turning point and flicks back in the opposite direction.
  const tip = reach + 0.071 + 0.063 * run
  const peel = Math.min(0.15, 2.45 * (-heel - reach) / drift)
  const catchAt = 1 - Math.min(0.112, 2.45 * (tip - reach) / drift)
  if (a < peel) f = curve(-reach, heel, -drift * peel, 0, a / peel)
  else if (a < 0.765) {
    const span = 0.765 - peel
    f = curve(heel, reachKnee, 0, 1.21 * span, (a - peel) / span)
  } else if (a < catchAt) {
    const span = catchAt - 0.765
    f = curve(reachKnee, tip, 1.21 * span, 0, (a - 0.765) / span)
  } else f = curve(tip, reach, 0, -drift * (1 - catchAt), (a - catchAt) / (1 - catchAt))
  const over = 0.148 + 0.051 * run
  if (a < peak) lift = curve(toeLift, high, 0.25 + 0.17 * run, 0, a / peak)
  else if (a < 0.76) lift = curve(high, over, 0, -0.17, (a - peak) / followThrough)
  else lift = curve(over, 0.0074, (-0.17 * 0.24) / followThrough, -0.12 - 0.163 * run, (a - 0.76) / 0.24)
  const toe =
    toeEnd +
    (-1.12 - 0.13 * run - toeEnd) * smooth(a / 0.27) +
    (1.225 + 0.13 * run) * smooth((a - 0.27) / 0.64)
  const free = sin(PI * a) ** 2
  return { f, lift, toe: toe + free * 0.38 * (1 - liftFactor), spread: free * (style?.swing || 0) }
}

// A walking foot peels away from the floor, passes close to the support
// ankle and reaches heel first. The loaded section moves one metre backwards
// for every metre the root advances. The ends have matching derivatives.
export function walkArc(arc, u, span, stride, p, k) {
  const reach = 0.5 * span * stride, duration = 1 - span
  const pitch = -.36 * p.lift, heel = .102, pivot = toe => (toe < 0 ? -.182 : .071) * sin(toe) - .101 * (1 - cos(toe))
  let toe, lift, f = reach - u * stride, spread = 0
  if (u <= span) {
    toe = heel * (1 - smooth(u / (.21 * span))) + pitch * smooth((u / span - .64) / .36)
    lift = pivot(toe)
  } else {
    const a = (u - span) / duration, edge = Math.min(a, 1 - a)
    const lip = Math.min(.17, .089 / (duration * stride)), tip = .5 * lip * stride * duration
    f = edge < lip ? Math.sign(a - .5) * (reach + tip * (1 - (1 - edge / lip) ** 2))
      : (reach + tip) * (2 * smooth((a - lip) / (1 - 2 * lip)) - 1)
    toe = pitch - .26 * p.lift * smooth(a / .29) + (heel - pitch + .26 * p.lift) * smooth((a - .29) / .63)
    const free = sin(PI * a) ** 2
    lift = pivot(toe) + free * (.042 * p.lift + .025)
    spread = (p.flick || .012) * free
  }
  arc.lift = mix(arc.lift, lift, k)
  arc.f = mix(arc.f, f, k)
  arc.toe = mix(arc.toe, toe, k)
  arc.spread = mix(arc.spread || 0, spread, k)
}

// Anchor in world space while the sole is loaded. On sharp turns the
// planted foot pivots under the hip, then releases from the toe. Reject
// stale anchors after teleportation or a floating-origin change.
function support() {
  let x = 0,
    z = 0,
    held = false
  return (pose, u, span, weight, p, scale, sn, cs) => {
    const t = u / span
    if (t > 1 || weight < 0.45) {
      held = false
      return
    }
    const gx = p.x + scale * (pose.left * cs - pose.f * sn)
    const gz = p.z - scale * (pose.left * sn + pose.f * cs)
    const distance = held ? Math.hypot(gx - x, gz - z) / scale : 0
    if (!held || distance > 0.36) {
      x = gx
      z = gz
      held = true
    }
    // A long stride can come to rest on a much narrower stance. Ease out
    // of the old anchor before either the motion or distance cutoff.
    const release = smooth((weight - 0.45) / 0.47) * (1 - smooth((distance - 0.055) / 0.28))
    const grip = release * weight * (1 - smooth((t - 0.69) / 0.31))
    pose.left += (grip * ((x - gx) * cs - (z - gz) * sn)) / scale
    pose.f -= (grip * ((x - gx) * sn + (z - gz) * cs)) / scale
  }
}

export function runningForm(key, scale) {
  const style = styleFor(key, scale)
  let timeInAir, lead, wasAir, jumpIndex, landingAge, strength, previousSpeed, brake, bank, load, second
  let fore, side, feet, airSpeed
  function reset() {
    airSpeed = timeInAir = previousSpeed = brake = bank = load = second = side = strength = 0
    lead = fore = 1
    landingAge = 1
    wasAir = false
    jumpIndex = 0
    feet = [support(), support()]
  }
  reset()
  function update(state, phase, dt) {
    const { velocity, grounded, verticalSpeed: dy, climb, dash } = state
    const airborne = !grounded && !climb && !state.takeoff
    const descending = dy < -0.2
    const moving = velocity > 0.05
    const double = airborne && wasAir && state.jumpIndex === 2 && jumpIndex !== 2
    if (airborne && (!wasAir || double)) {
      // The trailing foot pushes off, the opposite knee leads. A second
      // impulse reverses the scissors without a one-frame limb swap.
      lead = double ? -lead : moving ? (phase % 1 < 0.5 ? -1 : 1) : 1
      timeInAir = 0
      second = double ? 1 : 0
    }
    const touched = wasAir && grounded && !climb
    if (touched || state.landingSpeed > 0) {
      strength = clamp((state.landingSpeed ?? (state.impact ? 14 : 4)) / 16, 0.16, 1.23) * style.mass
      landingAge = 0
    }
    landingAge += dt
    const compress = 0.093 * (style.recover ?? 1)
    const sink = smooth(landingAge / compress) * (1 - smooth((landingAge - compress) / (0.235 * style.mass)))
    const rebound = sin(PI * clamp((landingAge - 0.278) / 0.207))
    const contact = strength * (sink - 0.106 * rebound)
    timeInAir = airborne ? timeInAir + dt : 0
    const wind = state.takeoff || 0
    load = wind ? smooth(wind) : load * Math.exp(-dt * 21)
    const accel = grounded && !dash ? clamp((velocity - previousSpeed) / Math.max(dt, 0.001) / 45, -1, 1) : 0
    brake = follow(brake, accel, dt, accel ? 16 : 9)
    previousSpeed = velocity
    if (moving) {
      fore = follow(fore, state.forward ?? 1, dt, 20)
      side = follow(side, state.strafe ?? 0, dt, 20)
    }
    // Estimate time to the next support so a jump off a roof does not
    // open into its landing stance halfway through the fall.
    const height = state.clearance ?? Infinity
    const remaining = descending ? (2 * height) / (Math.sqrt(dy * dy + 52 * height) - dy) : Infinity
    const brace = airborne
      ? Number.isFinite(remaining)
        ? 1 - smooth((remaining - 0.012) / 0.215)
        : 0
      : 1 - smooth(landingAge / 0.17)
    // Do not change the shoulders to an apex pose on the frame where
    // physics zeros the vertical velocity at contact.
    if (airborne) airSpeed = follow(airSpeed, dy, dt, 32)
    else if (landingAge > 0.17) airSpeed = 0
    const rise = smooth((airSpeed - 1) / 11)
    const apex = 1 - smooth(Math.abs(airSpeed) / 9)
    const fall = smooth((-airSpeed - 1.6) / 10)
    const tuck = airborne ? second * sin(PI * clamp(timeInAir / 0.51)) : 0
    const spring = airborne ? 1 - smooth(timeInAir / 0.124) : 0
    const snap = airborne ? (rise * 0.89 + apex * 0.64 + fall * 0.37 + tuck * 0.18) * (1 - 0.91 * brace) : 0
    bank = follow(bank, clamp((state.turn || 0) * 0.062, -1, 1) * clamp(velocity / 6), dt, 10)
    jumpIndex = state.jumpIndex || 0
    wasAir = airborne
    return {
      lead,
      touched,
      double,
      contact,
      wind: load,
      accel: brake,
      bank,
      fore,
      side,
      brace,
      rise,
      apex,
      fall,
      tuck,
      spring,
      snap,
    }
  }
  function plant(s, pose, ...args) {
    feet[s > 0 ? 1 : 0](pose, ...args)
  }
  return { reset, style, update, plant }
}
