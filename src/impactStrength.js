// The same radial falloff applies to an exposed duellist and the practice
// post. Shields, reflections and cover are resolved separately in duel.js.
export function impactStrength(distance, radius, power) {
  return distance >= radius ? 0 : (1 - (0.7 * distance) / radius) * power
}
export function impactDamage(radius, strength) {
  return Math.ceil((41 + Math.min(radius, 14) * 2.6) * strength)
}
