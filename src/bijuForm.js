import { playBeast } from './playBeasts.js'
import { beastSize } from './castBeasts.js'
import { bondOf, worldBeast, sealDuration, sealRecovery } from './biju.js'
import { sealFx } from './bijuAura.js'

export function battleBeast(light, person) {
  const actor = playBeast(light.actors, light.celMat, person)
  actor.beast = worldBeast(person)
  if (actor.beast.factor) actor.root.scale.setScalar(actor.beast.factor)
  return actor
}

// Both fighters own a separate seal. Keep the actual human rig, including
// the drawn weapon, while the beast takes its place in the same simulation.
export function formSwitch(scene, light, audio) {
  const fx = sealFx(scene, audio)
  let human = null,
    bond = null,
    left = 0,
    cooldown = 0
  function swap(previous, next, point) {
    previous.root.visible = false
    next.root.position.copy(point)
    next.reset(previous.root.rotation.y)
    next.root.visible = true
  }
  return {
    get active() {
      return !!human
    },
    get bond() {
      return bond
    },
    get left() {
      return left
    },
    get cooldown() {
      return cooldown
    },
    enter(key, body, point) {
      bond = bondOf(key)
      const next = battleBeast(light, { character: bond.key, name: bond.name, beast: beastSize[bond.key] })
      human = body
      left = sealDuration
      cooldown = 0
      swap(body, next, point)
      fx.release(bond, point, next.root.rotation.y)
      next.root.scale.setScalar(next.beast.factor * 0.32)
      return next
    },
    leave(body, point, silent = false) {
      if (!human) return body
      const next = human
      swap(body, next, point)
      body.dispose()
      if (!silent) fx.release(bond, point, next.root.rotation.y, true)
      else fx.clear()
      human = bond = null
      left = 0
      cooldown = silent ? 0 : sealRecovery
      return next
    },
    update(dt, body, point) {
      cooldown = Math.max(0, cooldown - dt)
      left = Math.max(0, left - dt)
      if (bond && left > sealDuration - 0.6) {
        const t = Math.min(1, (sealDuration - left) / 0.46)
        body.root.scale.setScalar(body.beast.factor * (0.32 + 0.68 * t * t * (3 - 2 * t)))
      }
      fx.update(dt, point, body.root.rotation.y)
    },
    reset() {
      fx.clear()
      cooldown = 0
    },
  }
}
