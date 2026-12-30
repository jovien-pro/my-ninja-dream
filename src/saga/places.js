import { byId } from '../geography.js'
import { cityPlan } from '../cityPlans.js'
import footings from './monde/appuis.js'

// A place is written as { site, ward?, n?, ahead?, side?, r? }.
// ward: district kind (n picks the second one of the same kind).
// ahead: metres walked from the district's sign towards its landmark.
// side: metres to the right of that line. r: arrival radius.
// Without a ward, x and z are metres from the centre of the site.
export function spotOf(at) {
  const site = byId.get(at?.site)
  if (!site) throw new Error('Lieu inconnu : ' + at?.site)
  let x = at.x || 0, z = at.z || 0, yaw = at.yaw ?? Math.PI, name = at.name || site.name
  if (at.ward) {
    const d = (cityPlan(site)?.districts.filter((d) => d.kind === at.ward) || [])[at.n || 0]
    if (!d) throw new Error('Quartier inconnu : ' + at.site + ' / ' + at.ward)
    const turn = d.yaw || 0, ahead = at.ahead ?? 6, side = at.side ?? 0
    x = d.x - ahead * Math.sin(turn) + side * Math.cos(turn)
    z = d.z - ahead * Math.cos(turn) - side * Math.sin(turn)
    yaw = at.yaw ?? turn + Math.PI
    name = at.name || d.name
  }
  return { key: site.id + ' ' + Math.round(x * 10) + ' ' + Math.round(z * 10), site: site.id, x, z, yaw, name }
}
// World positions are in metres. If a location falls inside a wall or under
// an awning, use the nearby walkable ground and its recorded height.
export function locate(at) {
  const s = spotOf(at), town = byId.get(s.site), fix = footings[s.key]
  const spot = { x: town.x + (fix ? fix[0] : s.x), z: town.z + (fix ? fix[1] : s.z), yaw: s.yaw, r: at.r ?? 3, site: s.site, name: s.name }
  if (fix) spot.y = fix[2]
  return spot
}
export const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
