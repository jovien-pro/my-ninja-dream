import { cityPlan, point } from './cityPlans.js'

// Approach the district along its curved street. Its own yaw leads straight
// into the landmark, whose front wall can be as little as 10 m away.
export function journeySpot(site, leg = 0) {
  const plan = cityPlan(site)
  const district = plan.districts[leg + 1]
  let angle = district.a
  let p = point(plan, district.r, angle)
  function advance(distance) {
    // Measure arc length locally. City rings vary in radius and aspect.
    for (let i = 0; i < 12; i++) {
      const next = point(plan, district.r, angle + 0.001)
      angle += ((distance / 12) * 0.001) / Math.hypot(next.x - p.x, next.z - p.z)
      p = point(plan, district.r, angle)
    }
    return p
  }
  const finish = advance(34)
  const start = advance(35)
  const yaw = Math.atan2(start.x - finish.x, start.z - finish.z)
  return [site.x + start.x, site.z + start.z, yaw, 0.12]
}
