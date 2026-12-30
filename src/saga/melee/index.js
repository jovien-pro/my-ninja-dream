import { bout } from './bout.js'
import { combatRules } from './rules.js'
import { hands as twoHands } from './hands.js'
import { feel as sensations } from './feel.js'
import { coach as teacher } from './coach.js'
import { fightHud } from './hud.js'
import { finale } from './finale.js'
import { cinematic } from './cinematic.js'
import { walls } from './walls.js'
import { wrap } from './space.js'
import { headroom } from './headroom.js'

// The way of fighting, for every fight of the game.
//
//   const fight = brawl({ ...the options of bout(), camera, charge, spend, held, reset })
//   fight.duel                 the duel: same calls as before, and the new ones
//   fight.rules                combatRules(): what a blow is worth, who is told
//   fight.hold(blade)          the player's swordplay, created after the duel
//   fight.key(code)            true when the press belongs to the fight
//   fight.light() / heavy()    the two buttons, from a click or a finger
//   fight.steer(keys, stick)   the steps of someone behind their guard
//   fight.before(dt) … after(dt, state)   around the player's swordplay
//   fight.pace(dt)             how fast the fight runs right now, 1 or less
//   fight.lens(dt, track)      the camera of impactDirector, adjusted
//   fight.show()               the screen
export function brawl(options) {
  const { sim, scene, camera, audio, charge = () => 100, held = () => ({}), reset = () => {} } = options
  const rules = options.rules ?? combatRules()
  const duel = bout({ ...options, rules })
  const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  const film = cinematic({ ...options, duel, reduced })
  const sense = sensations({ duel, scene, camera, audio, light: options.light, blade: options.blade, reduced })
  // The end of a duel keeps its own camera: the one of the game stands still there.
  const last = finale({ sim, camera, trace: options.trace, reduced })
  const around = walls({ sim, camera, trace: options.trace, leaf: () => !!options.env?.leaf })
  const { resolve } = duel
  duel.resolve = (elapsed, dt, time) => {
    veil(nobody)
    const won = duel.result === 'win', foe = duel.target, hero = options.playerBody?.()
    const spot = resolve(elapsed, dt, time)
    passage(elapsed)
    if (duel.result && camera?.isCamera && foe && hero?.root && foe.body?.root)
      last.update(elapsed, won ?
        { loser: foe.pos, winner: duel.hero, body: foe.body, hero, friend: duel.ally?.pos } :
        { loser: duel.hero, winner: foe.pos, body: hero, hero, friend: duel.ally?.pos })
    else last.end()
    return spot
  }
  // Leaves and trunks fade between the lens and the hero, in a corridor made for
  // one person. A duel needs room for two, and a giant a corridor of its own size, in
  // a fight or out of it. Asked at each picture rather than at the start and the end:
  // it can never stay open.
  let grown = 0, side = 1.06
  const passage = (dt) => {
    const way = options.light?.u?.passage?.value
    if (!way) return
    const beast = options.playerBeast?.(), giant = !!beast?.factor, foe = duel.active || duel.result ? duel.target : null
    const wanted = foe ? Math.min(1.75, Math.max(1.06, 0.55 + 0.5 * Math.hypot(foe.pos.x - duel.hero.x, foe.pos.z - duel.hero.z))) : 1.06
    if (!giant && !grown && side === wanted) return
    side += (wanted - side) * (1 - Math.exp(-dt * 4))
    if (Math.abs(side - wanted) < 0.004) side = wanted
    grown += (+giant - grown) * (1 - Math.exp(-dt * 6))
    if (!giant && grown < 0.01) grown = 0
    const eye = beast?.factor ? beast.eye : passage.eye ?? 0
    passage.eye = eye
    way.set(1.24 + (eye * 0.55 - 1.24) * grown, side + (eye * 0.6 - side) * grown)
  }
  let hands = null, moving = false
  const lessons = teacher({ duel, feel: sense, hands: () => hands, charge })
  const show = typeof document === 'undefined' ? () => {} : fightHud({ duel, camera, charge, hands: () => hands, coach: lessons })
  const over = headroom({ camera, top: () => show.top || 0 }), hero = { pos: null, height: 1.85 }
  const nobody = [], none = new Set(), slowly = { x: 0, z: 0, sprint: false, glide: false }
  const stop = duel.watch((name) => {
    if (name === 'permute') around.cut()
    if (name === 'clear' || name === 'start') hands?.reset()
    // Whoever opens the fight, a button or the story, the player takes a stance.
    if (name === 'start') options.begin?.()
  })
  // Someone who waits and walks right past the lens would fill the picture with a
  // shoulder: they are not drawn until they have gone by.
  const gone = new Set()
  function veil(list) {
    for (const f of gone) if (!list.includes(f)) reveal(f)
    for (const f of list) {
      const root = f.body?.root
      if (!root || !camera?.isCamera) continue
      const q = f.pos, far = Math.hypot(camera.position.x - q.x, camera.position.z - q.z, Math.max(0, camera.position.y - q.y - f.height))
      if (gone.has(f) ? far < 1.05 : far < 0.85 && root.visible) {
        gone.add(f)
        root.visible = false
      } else if (gone.has(f)) reveal(f)
    }
  }
  const reveal = (f) => {
    gone.delete(f)
    if (f.body?.root) f.body.root.visible = true
  }
  // The game looks at the opponent unless the player is looking around.
  const onAxis = (foe) => duel.pursuing || !options.yaw || Math.abs(wrap(options.yaw() - Math.atan2(duel.hero.x - foe.pos.x, duel.hero.z - foe.pos.z))) < 0.002
  // Everybody else who may stand before the lens.
  const besides = (foe) => [...duel.fighters.filter((f) => f.standing && f !== foe), ...duel.allies]
  return {
    duel, rules, show, feel: sense, coach: lessons, render: film.render,
    get hands() { return hands },
    hold(blade) {
      hands = twoHands({ duel, blade, sim, fighter: options.fighter, yaw: options.yaw, pitch: options.pitch, ready: options.ready, feel: sense.gesture })
      return hands
    },
    // A blow taken ends the string of the player.
    cut: () => hands?.cut(),
    light: (repeat) => hands.light(repeat),
    heavy: (o) => hands.heavy(o),
    key(code) {
      if (!duel.active || duel.result) return false
      if (duel.surging && ['KeyR', 'KeyC', 'KeyU', 'KeyY', 'Space'].includes(code)) return true
      if (duel.paused) return ['KeyC', 'KeyU', 'KeyY', 'KeyX', 'KeyE', 'KeyF', 'KeyR', 'Space'].includes(code)
      if (code === 'KeyC') {
        if (duel.canSwap) duel.permute() ? reset() : sense.gesture('empty')
        return true
      }
      return code === 'KeyR' && duel.cycle(1)
    },
    get guarding() { return duel.active && !duel.paused && !!held().guard },
    // Behind the guard the player walks, whatever the device.
    steer(keys, stick) {
      const on = (k) => +keys.has(k)
      const x = on('KeyD') - on('KeyA') + (stick?.x || 0), z = on('KeyS') - on('KeyW') + (stick?.z || 0)
      // Read intent before physics. A recoil under a block is not a step,
      // and leaning against a wall is still a movement command.
      moving = !!(x || z)
      if (!this.guarding || duel.stun) return [keys, stick]
      const n = Math.max(1, Math.hypot(x, z))
      slowly.x = (x / n) * 0.44
      slowly.z = (z / n) * 0.44
      return [none, slowly]
    },
    before(dt) { hands?.before(dt, { heavyHeld: !!held().heavy, guard: this.guarding }) },
    after(dt, state, busy = false) {
      hands?.after(dt)
      const pose = options.blade?.()
      state.wantsGuard = this.guarding
      state.canGuard = !pose && !duel.guardBreak && !duel.stun && sim.grounded && !sim.evading && !busy
      // Passive cover never enters steer() or hands.before(): it cannot
      // slow the stick, cancel a swing, or synthesize a manual button press.
      state.autoGuard = duel.active && !duel.paused && state.canGuard && !state.wantsGuard && !moving &&
        !duel.rooted && !duel.surging && !duel.pursuing && !state.dash && !state.climb &&
        !state.flight && !state.evasion && !state.takeoff && !!held().autoGuard
      moving = false
    },
    // True while a held button may go on with the string of light blows.
    get repeats() { return !hands?.assaulting && !hands?.charging },
    clock: sense.clock,
    pace: sense.pace,
    lens(dt, track) {
      sense.frame(dt, track)
      track.zoom += last.rest(dt)
      const foe = duel.active ? duel.target : null, giant = options.playerBeast?.()?.factor || foe?.beast?.factor
      hero.pos = duel.hero
      around.frame(dt, track, track.center, giant ? null : foe?.pos ?? null, { hero: hero.pos, locked: !!foe && onAxis(foe), others: foe ? besides(foe) : nobody })
      over.frame(dt, track, foe && !giant && !duel.airStage && !duel.pursuing ? [hero, foe] : [])
      passage(dt)
      veil(foe && !giant ? besides(foe) : nobody)
      return track
    },
    update(dt) {
      lessons.update(dt)
      sense.update(dt, { charging: !!hands?.charging })
    },
    dispose() {
      stop()
      lessons.dispose()
      sense.dispose()
      film.dispose()
      around.dispose()
      veil(nobody)
      options.light?.u?.passage?.value.set(1.24, 1.06)
      duel.clear()
    },
  }
}
export { combatRules }
