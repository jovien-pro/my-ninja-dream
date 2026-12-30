import { items } from './gear.js'
import { battles } from './battle.js'
import { hazardView } from './hazardView.js'
import { bossHud } from './bossHud.js'
import { satchel } from './sacoche.js'
import { shopNear } from './shops.js'

// The pack read by src/saga/book.js: objects only, everything else is code.
export default { items }

// Everything the world needs to plug, in one object. Styles: sacoche.css.
//   const combat = sagaCombat({ scene, save, book, duel, sim, rules, origin, ports })
// origin: { x, z } of the loaded city in the world, read live (env.origin)
//   combat.fight(foes, { done, people, hp, terms })     combat.horde(plan, { done, hp, terms })
//   combat.update(dt)      before duel.update(dt), also while a scene is playing
//   combat.bag.open()      combat.bag.shop(id)      combat.shop → the counter in reach
// ports: those of battle.js, plus
//   changed('worn' | 'arts' | 'items')   the outfit, the scroll or the bag to refresh
//   sound(kind)   closed()
//   compile(object)   prepares its shaders ahead of the first fight
export function sagaCombat({ scene, save, book, duel, sim, rules, origin = { x: 0, z: 0 }, ports = {}, random }) {
  const plate = bossHud()
  // The world hides its own sentences during a fight: the plate says them.
  const caption = (text) => (battle.active ? plate.say(text) : ports.caption?.(text))
  const battle = battles({ save, book, duel, sim, rules, ports: { ...ports, caption }, random })
  const view = scene && hazardView({ scene, floor: (x, z, y) => sim.floor(x, z, 0.3, y), ports })
  const bag = satchel({ save, book: book.items, ports: { ...ports, eat: battle.eat } })
  return {
    battle, bag,
    fight: battle.start,
    horde: battle.horde,
    update(dt) {
      battle.update(dt)
      // The ground under the hero, not their feet: they may be jumping over a ring.
      view?.update(dt, battle.field.list, sim.grounded ? sim.p.y : sim.floor(sim.p.x, sim.p.z, 0.3, sim.p.y))
      plate.update(battle.waiting ? null : battle.status, dt)
    },
    // When the origin of the world moves by (dx, dz).
    shift(dx, dz) {
      view?.clear()
      battle.shift(dx, dz)
    },
    get shop() { return battle.active ? null : shopNear(save, sim.p.x + origin.x, sim.p.z + origin.z) },
    get active() { return battle.active },
    get waiting() { return battle.waiting },
    dispose() {
      battle.dispose()
      view?.dispose()
      plate.dispose()
      bag.dispose()
    },
  }
}
export { battles } from './battle.js'
export { promotions, wage, lesson, sheet, standard, foeLevel } from './growth.js'
export { repertoire, technique, arts, spare } from './arts.js'
export { shops, shopNear } from './shops.js'
export { schools, trades } from './schools.js'
export { guardians, guardianOf } from './guardians.js'
export { items, slots, worn } from './gear.js'
