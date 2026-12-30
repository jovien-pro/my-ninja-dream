import { Quaternion } from 'three'

const delta = new Quaternion()

// Keep one arc through a fade between moving poses. Recomputing the
// shortest arc every frame can reverse a half-turned shoulder or wrist.
export function blendArc(from, target, amount, arc) {
  if (!arc) return from.slerp(target, amount)
  delta.copy(from).invert().multiply(target)
  if (delta.dot(arc) < 0) delta.set(-delta.x, -delta.y, -delta.z, -delta.w)
  if (amount > 0.999 || amount <= 0 || delta.w < -0.99999) {
    arc.identity()
    return from.slerp(target, amount)
  }
  arc.copy(delta)
  const r = Math.hypot(delta.x, delta.y, delta.z)
  const a = amount * Math.atan2(r, delta.w)
  const k = r > 1e-8 ? Math.sin(a) / r : amount
  delta.set(delta.x * k, delta.y * k, delta.z * k, Math.cos(a))
  return from.multiply(delta)
}
