import { V, clamp } from '../../geo.js'
import { ninjutsu } from '../../ninjutsu.js'
import { formSwitch } from '../../bijuForm.js'
import { bearing } from './space.js'

// Projectiles, clones, seals and lights are heavy: one set serves every
// opponent of a fight, held by one of them at a time. When the holder falls the
// next one takes it. The techniques themselves are the ones of the player.
//
// The set was written for a single body, whose position it keeps by reference.
// `lend` copies the holder's position in before each call, and back out after.
export function spellbook({ scene, light, sim, env, audio, hero, exposed, strike, bindPlayer, evaded, onTechnique }) {
  const player = sim.p
  const here = V()
  let owner = null
  const form = formSwitch(scene, light, audio)
  // The holder may fall to their own technique, sent back to them, while the set is
  // still working: the next holder waits until it has finished.
  let busy = 0, heir = null
  const lend = (work) => {
    const who = owner
    if (!who) return work()
    here.copy(who.pos)
    busy++
    try {
      return work()
    } finally {
      busy--
      who.pos.copy(here)
      if (!busy && heir) hand(heir)
    }
  }
  function hand(who) {
    heir = null
    if (owner === who) return
    // A beast that falls gives its host back: the seal is not inherited.
    owner?.unseal?.()
    form.reset()
    if (spell) spell.clear()
    context.release = null
    owner = who
  }
  const legs = {
    p: here,
    floor: (...a) => (owner ? owner.ground(...a) : sim.floor(...a)),
    landing: sim.landing,
    get grounded() { return !owner || owner.grounded },
    face: (a) => owner?.face(a),
    blink: (a) => owner?.rush(a, 8.6, 42),
    rush: (a, distance, rate) => owner?.rush(a, distance, rate),
    haltDash: () => owner?.halt(),
    dive() {},
    reset(point, a) {
      here.copy(point)
      owner?.face(a)
      owner?.halt()
    },
  }
  function impact(q, r, power, style, name) {
    if (!owner || !(power > 0 && r > 0)) return
    onTechnique?.(q, r, power, style)
    const b = hero.beast
    const to = player.clone()
    to.y = clamp(q.y, player.y + 0.23, player.y + (b?.factor ? b.eye : 1.53))
    const gap = Math.max(0, to.distanceTo(q) - (b?.factor ? b.radius * 0.85 : 0.34))
    if (gap >= r || !exposed(q.clone().lerp(to, 0.04), to)) return
    if (hero.slipping) return evaded(owner, 'art')
    const force = (1 - (0.78 * gap) / r) * power
    strike(owner, { threat: 'art', technique: true, damage: Math.min(19, (15 + Math.min(r, 6) * 1.5) * force), cost: 34, name: name || 'Technique', from: q })
  }
  const context = Object.create(light)
  // A technique that lands on the player lands in front of the lens. Drawn at full
  // size it would hide the one body the player has to follow.
  Object.defineProperty(context, 'craft', {
    get: () => light.craft && { voice: () => {
      const full = light.craft.voice(), near = Object.create(full)
      near.hit = (style, q, r, ...rest) => full.hit(style, q, r * (q.distanceTo(player) < 2.6 ? 0.68 : 1), ...rest)
      return near
    } },
    set: (made) => (light.craft = made),
  })
  context.enemy = () => player
  context.enemyBeast = () => hero.beast
  context.faceAfterWarp = (a) => {
    owner?.face(a)
    // A swap moves both bodies. Keep the player's camera facing the opponent.
    if (owner?.art?.swap) {
      const yaw = bearing(player, here)
      sim.reset(player, yaw)
      light.faceAfterWarp?.(yaw)
    }
  }
  context.onImpact = impact
  context.duel = {
    heal: (n) => owner?.heal(n * 0.4),
    shield: (t, ratio, mirror) => owner?.ward(t * 0.6, ratio, mirror),
    bind: (seconds) => !hero.slipping && bindPlayer(Math.min(1.25, seconds * 0.55)),
    impact,
    get position() { return hero.slipping ? null : player },
  }
  let spell = null
  const book = () => (spell ??= ninjutsu({
    scene, light: context, sim: legs, env, audio, boards: [], damage: () => false, sharedTerrain: light.damage,
    restore: (n) => owner?.breathe(n), notify() {}, change() {},
  }))
  return {
    form,
    get owner() { return owner },
    // Someone new holds the set: nothing of the previous spells survives.
    take(who) {
      if (busy) heir = who
      else hand(who)
    },
    cast: (art, body, yaw, pitch, goal) => lend(() => book().cast(art, body, yaw, pitch, null, true, goal)),
    update(dt, body, yaw, energy) {
      if (spell) lend(() => spell.update(dt, body, yaw, false, energy))
    },
    // A technique still in the hands is lost with the gesture. What has left them
    // goes on. `keep`: a cloak is being worn, which the same call would take away.
    cancel: (art, keep) => !!spell && lend(() => {
      const { pose } = spell
      if (spell.cancelRasengan()) return true
      if (keep || !pose || !(pose.age < pose.windup)) return false
      // A blow, a burst or a field waits in the list of the set, not in the hands.
      art?.size ? spell.changeBody() : spell.clear()
      return true
    }),
    changeBody: () => spell && lend(() => spell.changeBody()),
    clear() {
      spell?.clear()
      form.reset()
      context.release = null
      owner = heir = null
    },
    shift: (delta) => spell?.shift(delta),
    // Blades break stone with the terrain of the set, whoever holds the blade.
    dent: (...a) => book().impact(...a),
    set release(value) { context.release = value },
    get pose() { return spell?.pose ?? null },
    get boost() { return spell?.meleeBoost ?? 1 },
  }
}
