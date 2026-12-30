import { worldBeast } from './biju.js'
import { residentAt } from './crowd.js'
import { createBeast } from './castBeasts.js'
import { bySite } from './castPlaces.js'
import { clamp } from './geo.js'

export function castWorld(env, sim, light) {
  const active = new Map()
  const guests = (env.guests = [])
  function sync(p) {
    const site = env.place?.id
    const distance = (a) => Math.hypot(p.x - a.x, p.z - a.z)
    for (const [person, actor] of active) {
      if (person.siteId === site && distance(person) < 92) continue
      actor.dispose()
      active.delete(person)
      guests.splice(guests.indexOf(person), 1)
      person.available = false
    }
    // Asked again every picture: those far away can come one after the other.
    let made = 0
    for (const person of bySite.get(site) || []) {
      const away = distance(person)
      if (away > 79 || active.has(person) || (made && away > 34)) continue
      made++
      person.y = sim.floor(person.x, person.z, 0.24, -Infinity)
      const actor = person.beast
        ? createBeast(light.actors, light.celMat, person)
        : residentAt(light.actors, light.celMat, person)
      if (person.beast) {
        actor.root.scale.setScalar(worldBeast(person).factor ?? 1)
        actor.root.position.set(person.x, person.y, person.z)
        actor.root.rotation.y = person.yaw
      }
      active.set(person, actor)
      guests.push(person)
      person.available = true
    }
  }
  function animate(t, dt, p, speaker, voice) {
    for (const [person, actor] of active) {
      if (!person.beast) {
        const d = actor.mesh.position.distanceToSquared(p)
        if (d > 30 * 30 && Math.floor(t * 12) === Math.floor((t - dt) * 12)) continue
        actor(t, p, speaker, voice, true)
        continue
      }
      actor.root.visible = !person.dueling
      if (person.dueling) continue
      const talking = person === speaker
      const d = actor.root.position.distanceTo(p)
      if (d > 40 && !talking && Math.floor(t * 8) === Math.floor((t - dt) * 8)) continue
      const yaw = talking ? person.focusYaw : Math.atan2(person.x - p.x, person.z - p.z)
      const delta = Math.atan2(Math.sin(yaw - person.yaw), Math.cos(yaw - person.yaw))
      actor.update(t, dt, talking, voice, delta * (talking ? 1 : clamp((8 - d) / 4)))
    }
  }
  return { sync, animate, active }
}
