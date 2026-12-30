// The ground may have a small discontinuity even when a walker is firmly
// planted. Follow it with a critically damped spring, without transferring
// any residual motion to a jump, a cut or a different location.
export function groundCamera() {
  let velocity = 0, last
  return (current, target, dt, supported) => {
    const gap = current - target
    if (!supported || last !== current || Math.abs(gap) > .85) {
      velocity = 0
      last = target + Math.max(-.33, Math.min(.54, gap * Math.exp(-17 * dt)))
    } else {
      const rate = 31, decay = Math.exp(-rate * dt)
      const tangent = velocity + rate * gap
      velocity = (velocity - rate * tangent * dt) * decay
      last = target + (gap + tangent * dt) * decay
    }
    return last
  }
}

// Find the first obstruction along the camera arm, including the safety
// margin beyond its tip. Refine only the hit segment. A coarse walk by itself
// makes the whole street jump one sample at a time when backing into a wall.
export function cameraClearance(length, first, step, margin, blocked) {
  if (length <= 0) return 0
  const end = length + margin
  let lo = 0
  for (let r = first; ; r += step) {
    let hi = Math.min(end, r)
    if (blocked(hi)) {
      for (let i = 0; i < 6; i++) {
        const mid = (lo + hi) * .5
        if (blocked(mid)) hi = mid
        else lo = mid
      }
      return Math.max(0, lo - margin)
    }
    if (hi === end) return length
    lo = hi
  }
}

// Let the camera follow a jump on a longer arm. The spring keeps its
// vertical speed through takeoff and landing, including branches. Only
// the framing changes. Steering and all collision rays keep their axes.
export function travelCamera() {
  let extension = 0, speed = 0, y, previous
  const lens = { height: 0, zoom: 0 }
  return (s, dt, height, enabled) => {
    if (!enabled || dt <= 0 || !Number.isFinite(previous) || Math.abs(height - previous) > 2.4) {
      y = previous = height
      extension = speed = lens.zoom = lens.height = 0
      return lens
    }
    const rising = !s.grounded || s.plant || s.ledge
    const stretch = Math.max(0, Math.min(1, (s.velocity - 4.2) / 9.3))
    const target = rising ? .56 : .33 * stretch
    extension += (target - extension) * -Math.expm1(-dt * (rising ? 8 : 5))
    // Integrate in the frame of the linearly moving height target.
    const slope = (height - previous) / dt
    const rate = rising ? 31 : 37
    const lag = 2*slope/rate
    const gap = y - previous + lag
    const tangent = speed - slope + rate * gap
    const decay = Math.exp(-rate*dt)
    y = height - lag + (gap + tangent*dt)*decay
    speed = slope + (speed - slope - rate*tangent*dt)*decay
    previous = height
    lens.height = .34 * Math.tanh((y-height) / .64)
    lens.zoom = extension
    return lens
  }
}
