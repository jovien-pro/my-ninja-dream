import { resonance } from './resonance.js'
import { impactStrength, impactDamage } from '../../impactStrength.js'
import { impactPose } from '../../impactPose.js'
import { comboCounter } from '../../exchange.js'
import { t } from '../../i18n.js'
import { V, clamp, sin, cos } from '../../geo.js'
import { silence } from '../../spellcraft/spectacle.js'
import { combatRules } from './rules.js'
import { battleRanks } from './battle.js'
import { battleArmy } from './battleArmy.js'
import { playerGuard } from './guard.js'
import { flow } from './flow.js'
import { scale, threats, shockwave } from './strikes.js'
import { spacing } from '../../footwork.js'
import { foe } from './foe.js'
import { ally } from './ally.js'
import { spellbook } from './spellbook.js'
import { missiles } from './missiles.js'
import { clearing } from './clearing.js'
import { decoy } from './decoy.js'
import { lengths, zoneOf } from './flinch.js'
import { directImpact } from './recoil.js'
import { contest } from './terms.js'
import { ringView } from './ring.js'
import { lie, tumble } from './poses.js'
import { ease } from '../../strikeMotion.js'
import { ahead, bearing, chest, places, planar, sight, wrap } from './space.js'

// Logs the player carries, and the seconds it takes to find another one. The
// opponents have theirs: whoever still has some can leave a string they are caught in.
export const quiver = 4, refill = 10
// A log is not free either: it takes chakra, or whoever repeats the same technique
// never pays for it. A guardian never leaves the exchange: in front of one, it also
// takes a moment before the next.
export const swapCost = 30, swapPause = 6
const most = 3 // simultaneous opponents in a story encounter
const outro = 2.4
const relayTime = 0.56
// Several opponents at once. One number per size of the group: one, two, three.
// They take turns, each is lighter than in a duel, and the last one stays so.
// What decides is how one fights: a riposte almost fells somebody, and a blow
// taken in the middle of one's own costs twice as much. The numbers of life are
// the default ones, a chapter with its own rule decides for itself.
const group = {
  dealt: [1, 1.4, 1.8], suffered: [1, 0.85, 0.54], counter: 4.4, finish: 2.2, caught: 2.1,
  poise: [1, 0.75, 0.65], // their balance
  gap: [0, 1.6, 1.5], again: 1, // seconds between two attacks, and more for the same one
  aside: 1.6, // the warning of someone the player is not facing lasts longer
}

// What a technique is worth next to a blow, when no chapter decides.
const arts = 0.6

// A duel against one to three opponents. Same interface as src/duel.js, whose
// place it takes: the game, the adventure and the techniques keep the calls they
// know, on the opponent the player is facing.
export function bout(options) {
  const { scene, light, sim, env, trace, notify, audio, fx } = options
  const random = options.random ?? Math.random
  const rules = options.rules ?? combatRules()
  const effect = options.onContact ?? (() => {})
  const player = sim.p
  const score = comboCounter()
  const guard = playerGuard()
  const elan = flow()
  const see = sight({ light, trace })
  const spots = places({ sim, clear: see.clear, player })
  const ears = new Set()
  const tell = (name, data) => ears.forEach((f) => f(name, data))
  const floor = (x, z, y) => sim.floor(x, z, 0.12, y)

  let voice = null, echo = null
  function picture() {
    if (!voice) {
      voice = light.aether && light.craft ? light.craft.voice() : silence()
      // Dust and smoke rest on the ground of the place, not at the height of the sea.
      voice.setFloor?.((x, z) => sim.floor(x, z, 0.12, player.y))
    }
    return voice
  }
  function smoke(q, r = 1) {
    const v = picture()
    if (v.on) v.pop('clone', q, r * 0.9)
    else fx.burst(q, 1, 42)
  }
  const points = missiles({ scene, light, trace, fx, audio, floor })
  const log = decoy({ scene, light, floor, smoke, audio })
  const circle = ringView({ scene, light, floor })
  const absent = new Set()
  const room = clearing({ env, smoke, lens: () => options.camera?.isCamera ? options.camera.position : null })

  // ------------------------------------------------------------------- state
  let active = false, result = '', paused = false, pending = null, inside = false
  let hp = 100, target = null, aggressor = null, rooted = 0, immune = 0, mercy = 0, down = 0, downFor = 1
  let hitTime = 0, hitWeight = 0, shieldTime = 0, reflection = false, reduction = 0
  let slow = 0, again = 0, surge = 0, swapWait = 0, logs = quiver, stung = null, outroTime = 0, clock = 0, rules_ = contest(null), ended = null, called = [null, {}]
  let tally = null, swing = null, battle = null, releaseRanks = null
  const pool = []
  let cast = [] // everybody on the ground of this duel, standing or not
  const standing = () => cast.filter((f) => f.standing)
  const holders = new Set()
  let lastTurn = null, turnAt = -9, manualUntil = 0, followUntil = 0
  // The most opponents who stood together. In a group each one is lighter, the last
  // one included. A chapter with its own rule decides for itself.
  let crew = 1
  rules.fallback({
    attack: (n, kind) => kind === 'ally' ? n : n * (kind === 'technique' ? arts : 1) * group.dealt[crew - 1] * ((crew > 1 && group[kind]) || 1),
    defense: (n, life, foe, { caught } = {}) => n * group.suffered[crew - 1] * (crew > 1 && caught ? group.caught : 1),
  })

  // An interrupted gesture is over, wherever its clock stopped.
  const striking = (until) => !!swing && swing.phase < until && (!options.blade || options.blade() === swing)
  const hero = {
    get beast() { return options.playerBeast?.() ?? null },
    get radius() { return options.playerRadius?.() ?? 0.44 },
    // The whole dodge protects, against everybody. Only its reward is counted once.
    get slipping() { return !!sim.evading },
    get guarding() { return guard.guarding },
    get casting() { return !!options.casting?.() },
    // An arm of the player is on its way: not the moment to open one's guard.
    get swinging() { return striking(0.5) },
    get fair() { return active && !paused && !mercy && !down && !surge && !immune && !ended },
  }
  const crowd = {
    get battle() { return !!battle },
    get count() { return Math.max(1, standing().length) },
    others: (f) => cast.filter((x) => x !== f && x.standing),
    enter(f) {
      holders.add(f)
      lastTurn = f
      if (battle) turnAt = clock
    },
    leave(f) {
      if (holders.delete(f)) turnAt = Math.max(turnAt, clock)
    },
    // Something well done impresses the others: they hold back for a moment.
    awe(seconds) { turnAt = Math.max(turnAt, clock + (battle ? seconds * 0.18 : seconds)) },
    // One attacker at a time, two when very good fighters surround the player.
    may(f) {
      if (holders.has(f)) return true
      const n = standing().length
      if (battle) return holders.size < (n >= 4 ? 2 : 1) && clock - turnAt > 0.48
      const cap = n > 1 && f.skill > 0.72 ? 2 : 1
      if (holders.size >= cap) return false
      return n < 2 || clock - turnAt > group.gap[n - 1] + (f === lastTurn ? group.again : 0)
    },
    // Someone the player is not facing leaves more time to be noticed.
    aside: (f) => f !== target && standing().length > 1 ? group.aside : 1,
    get poise() { return group.poise[Math.min(crew, most) - 1] },
    // The way the player looks, towards the one they face.
    get front() { return target?.standing ? bearing(player, target.pos) : null },
    // And the side of the picture: null without a camera, in the benches.
    get lens() { return options.camera?.isCamera ? bearing(player, options.camera.position) : null },
    get eye() { return options.camera?.isCamera ? options.camera.position : null },
  }
  const book = spellbook({
    scene, light, sim, env, audio, hero, exposed: see.exposed, strike: receive, bindPlayer, evaded, onTechnique: options.onTechnique,
  })
  const world = {
    get target() { return target }, playerBody: options.playerBody,
    scene, light, sim, env, trace, audio, fx, sight: see, rules, hero, book, crowd, random,
    effect, figure: options.figure,
    allowed: (p, x, z) => rules_.allowed(p, x, z),
    detour: (p, angle, distance) => rules_.detour(p, angle, distance, player),
    crash, evaded, fell,
    roped: () => !!rules_.ring,
    strike: receive,
    sign(f, name, data) {
      if (name === 'break') {
        holders.delete(f)
        tally.breaks++
        elan.add(9)
        crowd.awe(2.4)
        const q = chest(f.pos, 1.15)
        effect(q, ahead(bearing(player, f.pos)), 'break', false)
        rules.emit('break', { foe: f.person })
      } else if (name === 'phase') {
        const v = picture()
        // A turning point is a change of stance: nothing may hide the body. The strokes
        // close on it, the ground answers, and it is over before the gesture begins.
        if (data.turn) {
          if (v.on) v.vortex(chest(f.pos, 1), 1.5, 'taijutsu', 0.6)
          else fx.burst(chest(f.pos), 0, 40, 4)
          const q = f.pos.clone()
          q.y = floor(q.x, q.z, f.pos.y + 0.5) + 0.03
          effect(q, V(0, 1, 0), 'ground', false)
        } else if (v.on) v.surge({ style: 'taijutsu', size: 1 }, f.pos, f.heading, clamp(f.height / 1.72, 0.7, 2.6))
        else fx.burst(chest(f.pos), 0, 70, 6)
        rules.emit('phase', { foe: f.person })
      } else if (name === 'wary') rules.emit('wary', { foe: f.person })
      else if (name === 'unwary') rules.emit('unwary', { foe: f.person, earned: !!data.earned })
      else if (name === 'flaw') {
        elan.add(12)
        effect(chest(f.pos, 1.15), ahead(bearing(player, f.pos)), 'shatter', false)
        rules.emit('flaw', { foe: f.person, flaw: data.flaw })
      } else if (name === 'transform') smoke(chest(f.pos, 0.95), 1.1)
      // Seen all the time now: a puff, not a curtain over the next exchange.
      else if (name === 'swap') smoke(chest(f.pos, 0.8), 0.42)
      tell(name, { foe: f, ...data })
    },
    // The whole ground answers: a ring of stone and dust, as wide as the danger.
    quake(f, move) {
      const q = f.pos.clone().addScaledVector(ahead(f.heading), 0.7)
      q.y = floor(q.x, q.z, f.pos.y + 0.5) + 0.03
      effect(q, V(0, 1, 0), 'ground', false, move)
      tell('quake', { foe: f, near: planar(f.pos, player) })
    },
    shoot(f, move, yaw) {
      const n = move.missile
      const start = (q) => q.copy(f.pos).addScaledVector(ahead(yaw), 0.52).setY(f.pos.y + 1.26)
      const aim = (q) => q.copy(player).setY(player.y + 1.08)
      for (let i = 0; i < n; i++) points.shoot(f, start, aim, move, { delay: i * 0.085, spread: n > 1 ? (i - (n - 1) / 2) * (move.spread ?? 0.075) : 0 })
    },
    // Where somebody who got lost comes back: in front of the player, in full view.
    near(f) {
      for (const q of spots(bearing(player, f.pos), { distances: [4.6, 3.4, 2.4], offsets: [0, 0.4, -0.4, 0.9, -0.9, 1.6, -1.6, 2.4, -2.4, Math.PI] }))
        if (!rules_.outside(q, -0.4) && cast.every((x) => x === f || !x.standing || planar(x.pos, q) > 1.2)) return q
      return null
    },
    behind(f) {
      const yaw = bearing(f.pos, player)
      for (const q of spots(yaw, { distances: [2.2, 1.7], offsets: [0, 0.5, -0.5, 1, -1], level: 0.9 }))
        if (rules_.allowed(q, q.x, q.z) && crowd.others(f).every((x) => planar(x.pos, q) > 1)) return q
      return null
    },
    decoy: (p) => log.show(p, bearing(player, p)),
  }

  // The story may send a third helper. Keep that role, including its lines and
  // timing, separate from the two shinobi chosen by the player.
  const friends = [], squad = []
  let next = 0, assistAt = 0
  function helper(slot = -1) {
    const member = ally({
      scene, light, sim, trace, audio, fx, sight: see, rules, hero, crowd, random, effect, smoke, figure: options.figure,
      slot, friends, heal, roped: world.roped,
      // Alternate where possible. If one ninja is out of sight of every foe,
      // the other can cover for them once their own cooldown has elapsed.
      ready: () => clock >= assistAt && (slot === next || squad[next]?.wait < -1),
      allowed: world.allowed, foes: standing, target: () => target, life: () => hp,
      // Not during a great moment of the player, nor over somebody they are hitting.
      busy: () => paused || !!ended || surge > 0 || !!target?.air.chasing ||
        friends.some((other) => other !== member && (other.coming || other.touching)),
      stringing: () => striking(1) || !!(score.value && !score.value.ended) || standing().some((f) => f.broken),
      assist(f, answer) {
        tally.assists++
        if (slot >= 0) next = (slot + 1) % squad.length
        assistAt = clock + (slot >= 0 ? 1.55 : 0.9)
        rules.emit('assist', { foe: f.person, ally: member.person, technique: member.technique, ...answer })
        tell('assist', { foe: f, ally: member, ...answer })
      },
      sign: (name, data) => tell(name, { ally: member, ...data }),
    })
    return member
  }
  const friend = helper()

  // ---------------------------------------------------------------- the hero
  function heal(n) {
    if (active && n > 0) hp = Math.min(100, hp + n)
  }
  function shield(seconds, ratio = 0.8, reflect = false) {
    if (!active || !(seconds > 0)) return
    shieldTime = Math.max(shieldTime, seconds)
    reduction = clamp(ratio)
    reflection = reflect
  }
  function bindPlayer(seconds) {
    if (!hero.fair || (reduction >= 0.79 && shieldTime)) return
    target?.air.cancel()
    sim.haltDash()
    rooted = Math.max(rooted, seconds)
  }
  // The body went through a blow it should have taken. Time stretches for the
  // others, and the next blow of the player is a counter.
  function evaded(f, kind, move) {
    if (!active || again > 0 || ended) return
    again = 0.32
    const perfect = echo?.evade(f, kind)
    slow = perfect ? .74 : .52
    tally.evades++
    guard.open('evade', perfect ? 1.12 : .82)
    elan.add(kind === 'jump' ? 11 : 9)
    if (f) focus(f)
    f?.forget()
    effect(chest(player), f ? player.clone().sub(f.pos).setY(0).normalize() : V(0, 1, 0), 'evade', false)
    rules.emit('evade', { foe: f?.person ?? null, kind, name: move?.name })
    tell('evade', { foe: f, kind })
    crowd.awe(0.9)
  }
  // Every blow meant for the player goes through here. Returns what became of
  // it: '', 'parry', 'guard', 'break', 'mirror', 'shield' or 'hit'.
  function receive(f, blow) {
    if (!active || pending || paused || ended || immune > 0 || mercy > 0 || surge > 0) return ''
    const threat = threats[blow.threat] || threats.blow
    const { armed = false } = blow
    const yaw = blow.yaw ?? (blow.from ? bearing(blow.from, player) : f ? bearing(f.pos, player) : sim.p.yaw ?? 0)
    const dir = ahead(yaw)
    if (shieldTime && reflection) {
      audio.clang()
      if (f) land(f, { name: 'Renvoi', damage: blow.damage / scale.player, returned: true, counter: true, force: 3 }, bearing(player, f.pos))
      return 'mirror'
    }
    let loss = blow.damage * (shieldTime ? 1 - reduction : 1)
    if (loss < 0.5) {
      audio.clang()
      return 'shield'
    }
    aggressor = f
    const at = chest(player, blow.threat === 'sweep' ? 0.4 : 1.12).addScaledVector(dir, -0.36)
    let blocked = ''
    if (!rooted && guard.guarding) {
      if (threat.guard) blocked = guard.block(blow.cost ?? 30, threat.parry)
      else if (blow.threat === 'breaker') {
        guard.shatter(0.7)
        blocked = 'break'
      }
    }
    if (blocked === 'parry') {
      if (options.playerBody?.()?.rig?.duelMotion) sting('shrug', zoneOf(blow.action), blow, yaw, blocked)
      tally.parries++
      elan.add(12)
      mercy = 0.12
      f?.learn('parry')
      f?.forget()
      if (f) focus(f)
      effect(at, dir, 'parry', armed)
      rules.emit('parry', { foe: f?.person ?? null, threat: blow.threat, name: blow.name })
      tell('parry', { foe: f, blow })
      crowd.awe(1.35)
      return 'parry'
    }
    if (blocked === 'guard') {
      f?.learn('guard')
      loss *= blow.technique ? 0.3 : 0.12
      sim.recoil?.(dir, blow.heavy ? 5 : 2.6)
      effect(at, dir, 'guard', armed)
      sting('shrug', 'gut', blow, yaw, blocked)
      tell('guard', { foe: f, blow })
      wound(f, loss, blow, false)
      return 'guard'
    }
    if (blocked === 'break') loss *= 0.75
    // Caught with an arm out: the price of striking without looking.
    const caught = !blocked && !blow.technique && striking(0.62)
    if (caught) loss *= 1.2
    f?.steady((blow.heavy ? 11 : 7) * (caught ? 1.4 : 1))
    const trip = blow.trip && !blocked
    const seconds = blocked === 'break' ? 0.46 : trip ? 0.74 : blow.heavy ? 0.36 : Math.max(clamp(0.13 + loss * 0.006, 0.15, 0.24), Math.min(0.36, (blow.link ?? 0) + 0.02))
    guard.hit(seconds * (caught && !trip ? 1.15 : 1))
    if (trip) {
      down = downFor = 0.74
      tell('trip', { foe: f, blow })
    }
    if (!trip) sting(blow.heavy || caught || blocked ? 'heavy' : 'light', blow.technique || blow.threat === 'missile' ? 'high' : blow.threat === 'sweep' ? 'low' : zoneOf(blow.action), blow, yaw, blocked)
    options.interrupt?.()
    if (!rooted) sim.recoil?.(dir, clamp((blow.force ?? 2) * 2.1, 2.4, trip ? 7 : 9))
    effect(at, dir, blocked === 'break' ? 'shatter' : 'taken', armed)
    if (!options.onContact) audio.hit()
    score.finish()
    elan.lose(blow.heavy || trip ? 0.4 : 0.26)
    hitTime = 0.245
    hitWeight = clamp(loss / 26, 0.24, 0.8)
    wound(f, loss, blow, true, caught)
    return blocked || 'hit'
  }
  // What the body of the player shows of it, the same way as the opponents.
  function sting(kind, zone, { step = 1, heavy }, yaw, contact) {
    const previous = stung
    stung = { kind, zone, side: step % 2 ? 1 : -1, age: 0, duration: lengths[kind] }
    directImpact(stung, previous, yaw, contact, heavy, !sim.grounded)
  }
  function wound(f, loss, blow, open, caught = false) {
    const before = hp
    // Somebody met in the street, for the pleasure of it: no chapter has weighed them,
    // and a first mistake must leave time to understand it.
    // They answer more than they used to, and exchanges are longer: each of their blows
    // costs a little less, so that a beginner still wins. Guardians keep their numbers.
    hp = Math.max(0, hp - rules.defense(loss * (f?.staged ? 1 : f?.casual && !rules_.ring ? 0.64 : 0.9), hp, f?.person ?? null, { caught }))
    if (hp < 0.05) hp = 0
    if (open) {
      tally.taken++
      fx.burst(chest(player), 0, 24)
    }
    rules.emit('taken', { foe: f?.person ?? null, damage: before - hp, name: blow.name, guarded: !open, threat: blow.threat })
    tell('taken', { foe: f, damage: before - hp, guarded: !open, blow })
    if (hp) return
    rules.emit('finish', { foe: f?.person ?? null, won: false })
    conclude('loss', f?.person ? 'Défaite · ' + f.person.name + ' ' + t('a remporté le duel') : 'Défaite · Tu peux relancer le duel')
  }
  // The body the player leaves behind takes the rest of the string.
  const guarded = () => cast.some((x) => x.staged && x.standing)
  function permute() {
    if (!active || paused || ended || swapWait > 0 || logs < 1 || rooted || !(guard.stun > 0 || down > 0) || sim.climbing) return false
    const f = aggressor?.standing ? aggressor : target
    if (!f) return false
    let spot = null
    for (const q of spots(bearing(player, f.pos), { centre: f.pos, distances: [1.9, 1.5, 2.6], offsets: [0, 0.5, -0.5, 1, -1, 1.7, -1.7], level: 1 }))
      if (!rules_.outside(q, -0.4) && cast.every((x) => x === f || !x.standing || planar(x.pos, q) > 0.9)) {
        spot = q
        break
      }
    if (!spot || options.spend?.(swapCost) === false) return false
    logs--
    swapWait = guarded() ? swapPause : 0.9
    log.show(player, bearing(f.pos, player))
    const yaw = bearing(spot, f.pos)
    guard.release()
    guard.open('swap', 0.9)
    down = rooted = 0
    stung = null
    immune = 0.3
    slow = 0.4
    sim.reset(spot, yaw)
    smoke(chest(player, 0.7), 0.42)
    options.faceAfterSwap?.(yaw)
    f.calm(0.25)
    focus(f)
    tell('permute', { foe: f })
    return true
  }

  // ----------------------------------------------------------- the opponents
  function focus(f) {
    if (!f?.standing || f === target) return
    if (target?.air.chasing) return
    target = f
    tell('target', { foe: f })
  }
  function nearest(list = standing()) {
    let best = null, d = Infinity
    for (const f of list) {
      const n = planar(f.pos, player)
      if (n < d) {
        d = n
        best = f
      }
    }
    return best
  }
  function cycle(way = 1) {
    const list = standing()
    if (list.length < 2 || !target) return false
    const from = bearing(player, target.pos)
    const order = list.map((f) => ({ f, a: f === target ? 0 : (wrap(bearing(player, f.pos) - from) * -way + Math.PI * 4) % (Math.PI * 2) }))
    order.sort((a, b) => a.a - b.a)
    focus(order[1].f)
    manualUntil = clock + 1.3
    return true
  }
  // Choose only between gestures. A newly selected opponent cannot turn a
  // blow already on its way, and a sidestep after commitment can still win.
  function prepare(move, yaw) {
    followUntil = 0
    if (move.assault && target?.standing) return bearing(player, target.pos)
    if (!active || paused || ended || !target?.standing || !sim.grounded || rooted || hero.slipping ||
        move.air || move.finish || move.launcher || options.locked?.() === false) return yaw
    let gap = planar(player, target.pos) - target.girth()
    if (crew > 1 && clock > manualUntil && !target.air.stage && !move.assault && !move.counter &&
        !move.relay && gap > 2.85 && !move.branch) {
      const close = nearest(standing().filter((f) => !f.air.stage && planar(f.pos, player) < 2.5 &&
        Math.abs(player.y - f.pos.y) < 1 && see.clear(player, f.pos)))
      if (close && gap > planar(player, close.pos) + 1) {
        focus(close)
        yaw = bearing(player, close.pos)
        gap = planar(player, close.pos) - close.girth()
      }
    }
    // A short fighter takes a closer stance. Read the rival's retreat once
    // at commitment, before the step. No homing after takeoff or on a dodge.
    const actor = options.playerBody?.()
    if (actor?.rig?.duelMotion && !move.armed && !battle && !target.beast) {
      move.stature = actor.root.scale.x
      if (!move.turn && !move.branch && !move.relay && gap < 4.65 &&
          Math.abs(wrap(yaw - bearing(player, target.pos))) < .12) {
        move.leadStep = clamp(target.retreatSpeed * .45 * move.duration, 0, .54)
      }
    }
    const far = move.relay || move.run || move.counter
    // Chasing a knockback is a deliberate new press. Outside the battlefield,
    // an automatic continuation only takes a short step after a finisher.
    if (move.edgeChain && move.step === 1 && !far && !battle && move.repeating) return yaw
    if ((move.branch && !far) || (!far && !battle && move.step !== 1) || move.turn ||
        gap > (far ? 7.6 : battle ? 5.9 : 4.65) || Math.abs(target.pos.y - player.y) > 1.05 ||
        Math.abs(wrap(yaw - bearing(player, target.pos))) > 0.12) return yaw
    const travel = gap - spacing(move)
    if (travel > 1.45 && see.clear(player, target.pos)) {
      move.rush = true
      move.duration = Math.max(move.duration, 0.16 + travel * 0.061)
      if (move.leadStep) move.leadStep = Math.min(.54, target.retreatSpeed * .45 * move.duration)
      tell('rush', { from: player.clone(), to: target.pos.clone(), yaw })
    }
    return yaw
  }
  const kindOf = (strike, heavy) => (strike.finish ? 'finish' : strike.counter ? 'counter' : heavy ? 'heavy' : 'light')
  // One blow of the player meets one opponent.
  function meet(f, strike, yaw) {
    const { swing = 0, armed = false, charge = 0 } = strike
    const airborne = !!strike.air && !!f.air.stage && f.air.stage !== 'ground'
    const drop = airborne && strike.dive
    const last = swing === 2 && !strike.air && !strike.launcher && !strike.branch && !strike.assault
    const full = charge >= 1
    const heavy = !!(swing === 2 || strike.heavy || strike.run && !strike.assault || strike.launcher || strike.counter)
    const kind = kindOf(strike, heavy)
    const damage = (strike.damage ?? 17) * scale.player * (1 + 0.7 * charge) * (drop ? 0.45 : airborne ? 0.8 : 1)
    const weight = strike.finish ? 0
      : strike.assault ? (strike.closing ? 22 : 3)
        : strike.launcher ? 8
          : strike.counter ? 18
            : full ? 24
              : strike.branch === 'heavy' ? 11 + 7 * charge
                : strike.branch === 'sweep' ? 10
                  : strike.branch === 'whirl' ? 13
                    : drop || strike.dive ? 11
                      : last ? 6 : heavy ? 10 : 3
    const far = (last && !strike.intoSpin) || full || strike.branch === 'whirl' || strike.branch === 'cleave' ||
      (strike.assault && strike.closing)
    const force = strike.assault && !strike.closing ? 0 : far ? 13 : airborne ? 0 : heavy && !strike.intoSpin ? 5.4 : 1.7
    // Break the guard by catching a beat, a counter or a charged strike.
    // Rushing through the buttons keeps the hits but applies less pressure.
    const sword = strike.edgeChain || strike.edgeLink || strike.edgeEnd
    const pressure = !sword || full || strike.counter || strike.launcher || strike.relay ? 1 :
      strike.precise ? 1.45 : strike.branch === 'cleave' ? 1 : .75
    const blow = {
      kind, heavy, yaw, damage, balance: weight * pressure, force, far, armed, branch: strike.branch, plain: !strike.branch && !strike.counter && !strike.launcher && !strike.returned, returned: strike.returned, charge,
      action: strike.action, flip: swing === 1,
      stun: strike.assault || far || heavy ? .5 : sword && !battle && !strike.precise ? .3 : .41,
      sweep: strike.branch === 'sweep', through: full || strike.finish || strike.assault || strike.branch === 'counter' || strike.branch === 'cleave',
      finish: strike.finish, assault: strike.assault, air: airborne, launch: strike.launcher, sure: strike.finish || strike.assault || airborne,
    }
    const answer = f.take(blow)
    if (!answer) return null
    const { result: what } = answer
    if (what === 'slip') {
      tell('slipped', { foe: f })
      return null
    }
    const q = mark(f, strike, yaw), dir = ahead(yaw)
    if (what === 'mirror') {
      audio.clang()
      receive(f, { threat: 'art', damage: damage * 0.8, cost: 30, name: 'Renvoi', from: f.pos })
      return q
    }
    if (what === 'shield') {
      effect(q, dir, 'guard', armed)
      return q
    }
    if (what === 'parry') {
      effect(q, dir, 'parry', armed)
      if (strike.secondary) return q
      guard.hit(0.4)
      elan.lose(0.12)
      options.interrupt?.()
      if (options.playerBody?.()?.rig?.duelMotion) sting('light', 'high', strike, yaw + Math.PI, 'turned')
      sim.recoil?.(dir.clone().negate(), 4)
      tell('turned', { foe: f })
      return q
    }
    const signal = { foe: f.person, damage: answer.damage || 0, kind, name: strike.name, guarded: what === 'guard' }
    if (what === 'guard') {
      effect(q, dir, 'guard', armed)
      if (!strike.assault && !strike.secondary) sim.recoil?.(dir.clone().negate(), heavy ? 1.6 : 0.8)
      rules.emit('hit', signal)
      tell('blocked', { foe: f, answer })
      return q
    }
    // Contact kinds are the ones the sparks, the camera and the sound know.
    let show = strike.finish ? 'finish' : strike.launcher ? 'heavy' : heavy ? 'heavy' : 'light'
    if (!f.dead && strike.launcher && f.launch({ ...strike, yaw })) {
      sim.haltDash()
      show = 'launch'
      tally.launched++
    } else if (airborne) show = f.air.strike(strike, drop ? damage * 0.9 + 5 : 6) || show
    if (strike.finish) {
      picture().hit?.('taijutsu', q, 1.5, 1, null, dir)
      elan.add(10)
    }
    if (answer.damage > 0) score.hit(answer.damage, strike.name || 'Frappe', show === 'finish' ? 'heavy' : show)
    tally.hits++
    if (far && !strike.assault && !strike.secondary && what === 'hit' && !answer.broke && !answer.broken && !ended)
      followUntil = clock + relayTime
    if (!strike.assault) elan.blow(strike.name || kind, heavy ? 2.2 : 1)
    if (strike.precise && !strike.secondary && answer.damage > 0) elan.add(3)
    effect(q, dir, show, armed, strike)
    rules.emit('hit', signal)
    tell('hit', { foe: f, answer, strike, kind: show, damage: answer.damage })
    return q
  }
  // Where the limb or the edge meets the body, near side first.
  function mark(f, strike, yaw) {
    const { action } = strike
    const q = V(f.pos.x, f.pos.y, f.pos.z)
    const share = action === 'lowkick' || action === 'low' ? 0.33 : ['heel', 'kick', 'back'].includes(action) ? 0.82 : 0.66
    q.y += Math.min(f.height, 1.9) * share
    return q.addScaledVector(ahead(yaw), -Math.max(0.24, (f.beast?.radius ?? 0.44) * 0.75))
  }
  // A blow is told to the end, score and signals included, before the duel stops.
  function whole(work) {
    if (inside) return work()
    inside = true
    try {
      return work()
    } finally {
      inside = false
      if (pending) settle()
    }
  }
  const land = (f, strike, yaw) => whole(() => meet(f, strike, yaw))
  const impact = (...a) => whole(() => blast(...a))
  function footSoldierBlow(from) {
    if (!hero.fair || hero.slipping || !sim.grounded || (options.blade?.() && !guard.guarding)) return ''
    return receive(null, { from, threat: 'blow', name: 'Assaut', armed: true, cost: 12, damage: 5, force: 1.6 })
  }
  function onArmyHit(data) {
    for (let i = 0; i < data.hits; i++)
      score.hit(data.damage / data.hits, data.name || 'Frappe', data.technique ? 'technique' : data.heavy ? 'heavy' : 'light')
    tally.hits += data.hits
    if (!data.chain) elan.add(Math.min(6, data.hits * 1.4))
    tell('armyHit', data)
  }
  function cut(swing, yaw, strike = {}) {
    if (!active || paused || ended) return null
    const aimBonus = echo?.precision || 0
    const range = (strike.range ?? [2.08, 2.14, 2.27][swing]) + aimBonus * .035
    const arc = (strike.arc ?? (swing === 2 ? .75 : .43)) - aimBonus * .025
    const foes = standing(), aimed = target
    const move = { ...strike, swing }
    const list = foes.filter((f) => see.connects(player, f.pos, yaw, range + f.girth(), arc, strike.height))
    const fixed = strike.finish || strike.assault || aimed?.air.chasing
    const main = list.includes(aimed) ? aimed : fixed ? null : nearest(list)
    const wide = !fixed && (strike.wide || arc < 0 || strike.turn)
    const wave = !aimed?.air.chasing && (!strike.assault || main) ? shockwave(move) : null
    const origin = wave?.centered && main ? main.pos.clone() : player
    // Take a snapshot before anyone falls. A replacement can never inherit a
    // contact from the previous rank, nor can the same body be struck twice.
    const others = foes.filter((f) => f !== main && ((wide && list.includes(f)) ||
      (wave && foes.length > 1 && see.connects(origin, f.pos, yaw, wave.radius + f.girth(), wave.arc, 1.1))))
    const swept = aimed?.air.chasing || (strike.assault && !main) ? null :
      battle?.army.strike(origin, yaw, move, !!(main || others.length), wave)
    if (!main && !others.length) return swept?.points[0] ?? null
    return whole(() => {
      const before = tally.hits
      let first = main ? meet(main, move, yaw) : null
      for (const f of others) {
        if (ended || paused || guard.stun || !f.standing) break
        const direct = wide && list.includes(f)
        const along = bearing(origin, f.pos)
        const side = { ...move, secondary: true, damage: (move.damage ?? 17) * (direct ? 1 : wave.power) }
        const q = meet(f, side, along)
        first ??= q
      }
      if (main && main !== aimed && !wide && !ended) focus(main)
      if (wave && tally.hits > before && (others.length || wave.radius >= 3))
        tell('wave', { at: origin.clone(), yaw, ...wave, hits: tally.hits - before + (swept?.hits || 0) })
      return first ?? swept?.points[0] ?? null
    })
  }
  function blast(q, r, power, name = 'Technique') {
    if (!active || paused || ended || !(power > 0 && r > 0)) return
    r *= 1 + .03 * (echo?.precision || 0)
    battle?.army.strike(q, 0, { name, technique: true, range: clamp(r * 1.18, 1.3, 8.5) }, true)
    for (const f of standing()) {
      const to = chest(f.pos), b = f.beast
      to.y = clamp(q.y, f.pos.y + 0.34, f.pos.y + (b?.factor ? b.eye : 1.55))
      const distance = Math.max(0, q.distanceTo(to) - (b?.factor ? b.radius * 0.85 : 0.34))
      if (distance >= r) continue
      const source = q.clone().lerp(to, Math.min(1, 0.035 / Math.max(0.001, q.distanceTo(to))))
      if (!see.exposed(source, to)) continue
      const strength = impactStrength(distance, r, power)
      const damage = impactDamage(r, strength) * 0.17
      const yaw = planar(q, f.pos) > 0.3 ? bearing(q, f.pos) : bearing(player, f.pos)
      const answer = f.take({ kind: 'technique', technique: true, name, heavy: strength > 0.6, damage, yaw, balance: 5 + 9 * clamp(strength), stun: 0.42, force: 2 + strength * 5, far: strength > 0.7 })
      if (!answer) continue
      if (answer.result === 'mirror') {
        receive(f, { threat: 'art', technique: true, damage: damage * 0.7, cost: 34, name: 'Renvoi', from: f.pos })
        if (!active || ended) return
        continue
      }
      if (answer.result === 'slip' || answer.result === 'shield') {
        if (answer.result === 'shield') audio.clang()
        else tell('slipped', { foe: f, technique: true, foreseen: answer.foreseen })
        continue
      }
      if (answer.expected) {
        // It went in, and they did not even stop: the edge of a shield says so.
        effect(to.clone().addScaledVector(ahead(yaw), -0.4), ahead(yaw), 'guard', true)
        audio.clang()
        tell('unmoved', { foe: f })
      }
      if (answer.damage > 0) score.hit(answer.damage, name, 'technique')
      if (answer.result === 'hit') {
        tally.hits++
        elan.blow(name, 2.4)
      }
      rules.emit('hit', { foe: f.person, damage: answer.damage || 0, kind: 'technique', name, guarded: answer.result === 'guard' })
      tell('hit', { foe: f, answer, kind: 'technique', damage: answer.damage })
      if (!active || ended) return
    }
  }
  // Thrown to the ground from the air: the second half of a plunge.
  function crash(f, damage) {
    if (!active || !f.standing) return
    const others = standing().filter((x) => x !== f && see.connects(f.pos, x.pos, 0, 4.25 + x.girth(), -1, 1.18))
    const answer = f.take({ kind: 'ground', heavy: true, sure: true, through: true, air: true, far: true, damage, balance: 15, stun: 0.3, force: 0, yaw: f.heading })
    if (!answer) return
    if (answer.damage > 0) score.hit(answer.damage, 'Impact au sol', 'ground')
    elan.add(4)
    rules.emit('hit', { foe: f.person, damage: answer.damage || 0, kind: 'ground', name: 'Impact au sol', guarded: false })
    tell('hit', { foe: f, answer, kind: 'ground', damage: answer.damage })
    const swept = battle?.army.strike(f.pos, 0, { name: 'Impact au sol', dive: true, swing: 2 }, true)
    const before = tally.hits
    for (const x of others) {
      if (ended || paused || !x.standing) break
      meet(x, { name: 'Impact au sol', swing: 2, secondary: true, damage: 34 }, bearing(f.pos, x.pos))
    }
    tell('wave', { at: f.pos.clone(), yaw: 0, radius: 4.25, arc: -1, hits: tally.hits - before + 1 + (swept?.hits || 0) })
  }
  function bind(seconds) {
    if (active && seconds > 0) target?.bind(seconds)
  }
  // Someone stops fighting. The signal leaves first: a new opponent may still
  // join, and then the duel goes on.
  function fell(f) {
    holders.delete(f)
    points.drop(f)
    tally.fallen++
    rules.emit('finish', { foe: f.person, won: true, ...(f.out && { ring: true }) })
    tell('fell', { foe: f })
    if (battle && !standing().length && tally.fallen < battle.total && !reinforce(0)) {
      leave('Bataille interrompue · Pas de place pour les renforts')
      return
    }
    const left = standing()
    if (left.length) {
      crowd.awe(2)
      if (f === target) {
        target = null
        focus(nearest(left))
      }
      const next = left.find((x) => !book.owner?.standing && x.person?.character)
      if (book.owner === f) book.take(next || left[0])
      return
    }
    target = f
    audio.bell(622)
    if (battle) return conclude('win', 'Victoire · La porte est défendue')
    const { person } = f
    conclude('win', !person ? 'Victoire · Ombre vaincue' : cast.length > 1 || tally.fallen > 1 ? 'Victoire · Plus personne debout' : f.out ? 'Victoire · ' + person.name + ' ' + t('est hors du cercle') : 'Victoire · ' + t('Duel remporté contre') + ' ' + person.name)
  }

  // ------------------------------------------------------------ start and end
  function conclude(name, message, reason = '') {
    if (!active || result || ended) return
    ended = { name, message, reason, wait: 0 }
    battle?.army.end(name === 'win')
    // A body still in the air must reach the ground before the picture stops.
    if (name === 'win' && target?.air.stage && target.air.stage !== 'ground') ended.wait = 1.1
    else settle()
  }
  function settle() {
    if (inside) {
      pending = ended
      return
    }
    const { name, message } = ended
    pending = null
    ended = null
    if (name && options.playerBody) {
      result = name
      active = false
      surge = 0
      score.finish(outro)
      outroTime = 0
      points.clear()
      sim.haltDash()
      tell('result', { won: name === 'win' })
    } else clear()
    notify(message)
  }
  // Left on purpose or out of reach: nobody won.
  function leave(message) {
    // Walking away while the last opponent is still falling does not undo a win.
    ended = ended?.name ? { ...ended, wait: 0 } : { name: '', message, wait: 0 }
    settle()
  }
  function clear() {
    echo?.dispose()
    echo = null
    battle?.army?.clear()
    releaseRanks?.()
    releaseRanks = battle = null
    for (const f of cast) {
      f.release()
      pool.push(f)
    }
    cast = []
    for (const person of absent) person.dueling = false
    absent.clear()
    for (const member of friends) member.release()
    squad.length = friends.length = next = assistAt = 0
    book.clear()
    points.clear()
    log.clear()
    circle.clear()
    room.clear()
    score.reset()
    guard.reset()
    elan.reset()
    holders.clear()
    active = paused = reflection = false
    result = ''
    pending = ended = target = aggressor = lastTurn = swing = null
    rooted = immune = mercy = down = hitTime = hitWeight = shieldTime = reduction = slow = again = surge = swapWait = 0
    logs = quiver
    stung = null
    rules_ = contest(null)
    tell('clear', {})
  }
  const apart = (q, gap = 1.35) => cast.every((f) => !f.standing || planar(f.pos, q) > gap) && !rules_.outside(q, -0.6)
  function place(f, person, yaw) {
    // Use the real stance unless a stall or a ledge would obstruct the first attack.
    if (person && !person.vendor && Number.isFinite(person.x)) {
      f.pos.set(person.x, person.y, person.z)
      const y = sim.floor(person.x, person.z, 0.33, person.y)
      if (Math.abs(y - player.y) < 1.25 && planar(f.pos, player) > 1.38 && planar(f.pos, player) < 12 && see.clear(player, f.pos) && apart(f.pos)) {
        f.pos.y = y
        return true
      }
    }
    const n = cast.length
    if (battle) {
      // Fill the forward arc before using the flanks. Keep both sides of
      // the road open to a sidestep even when the player is against a rope.
      for (const q of spots(yaw, { distances: [4.1, 5.8, 3.1], offsets: [0, 0.43, -0.43, 0.88, -0.88, 1.34, -1.34, 1.88, -1.88, 2.45, -2.45, Math.PI] }))
        if (apart(q, 1.45)) {
          f.pos.copy(q)
          return true
        }
    }
    const turns = n ? [0.75, -0.75, 1.5, -1.5, Math.PI] : person ? [0, Math.PI] : [0]
    for (const level of person ? [0.48, 1.3] : [1.3])
      for (const turn of turns)
        for (const q of spots(yaw + turn, { level }))
          if (apart(q)) {
            f.pos.copy(q)
            return true
          }
    return false
  }
  // Whoever fights has a body of the duel: their own is put away until the last
  // picture is over, or they would stand at home and lie here at once. Those who
  // fell first and left in smoke come back with the others.
  function borrow(person) {
    person.dueling = true
    absent.add(person)
  }
  function enter(person, yaw) {
    const f = pool.pop() ?? foe(world)
    if (!place(f, person, yaw)) {
      pool.push(f)
      return null
    }
    const holder = !book.owner?.standing
    f.start(person, rules.foe(person), { holder })
    cast.push(f)
    if (person) borrow(person)
    smoke(chest(f.pos, 0.95), battle ? 0.5 : 1)
    return f
  }
  function reinforce(dt, yaw) {
    return battle.reinforce(dt, standing().length, (person) => {
      const f = enter(person, yaw ?? bearing(player, target.pos))
      if (f) f.calm(1.05)
      return !!f
    }, () => {
      battle.army?.rally()
      heal(12)
      audio.bell(415)
      tell('reinforcements', { wave: battle.wave })
    })
  }
  function toggle(yaw, who = null, { hp: life = 100, terms = null, ally: aide = null, battle: waves = false, resonance: tuning } = {}) {
    if (result) clear()
    if (active) {
      leave(target?.person ? 'Duel terminé · ' + target.person.name : 'Entraînement terminé')
      return false
    }
    const people = Array.isArray(who) ? who.slice(0, most) : [who]
    // Enough to ask for the same fight again, opponents and conditions alike.
    called = [who, { hp: life, terms, ally: aide, battle: waves }]
    if (waves) {
      battle = battleRanks(light.mobile)
      releaseRanks = rules.use('battle', battle.rules)
    } else if (terms?.trial && !who) {
      releaseRanks = rules.use('rehearsal', { foe: () => ({ passive: true }), attack: n => n })
    }
    rules_ = contest(terms)
    tally = { time: 0, hits: 0, taken: 0, parries: 0, evades: 0, breaks: 0, launched: 0, fallen: 0, assists: 0, get hp() { return hp }, get foes() { return list() } }
    clock = manualUntil = followUntil = 0
    pressed = new WeakMap()
    shaken = new WeakMap()
    turnAt = -9
    crew = people.length
    if (!(battle ? reinforce(0, yaw) : enter(people[0], yaw))) {
      clear()
      notify('Cherche un espace dégagé devant toi pour le duel')
      return false
    }
    active = true
    if (battle) {
      reinforce(1, yaw)
      reinforce(1, yaw)
      battle.army = battleArmy({ scene, light, camera: options.camera, sim, see, yaw, officers: standing,
        damageHero: footSoldierBlow, onHit: onArmyHit, bounds: rules_ })
    } else for (const p of people.slice(1)) enter(p, yaw)
    target = cast[0]
    crew = cast.length
    hp = clamp(life, 1, 100)
    const recruit = (member, spec) => {
      member.start(spec)
      friends.push(member)
      borrow(member.person)
      smoke(chest(member.pos, 0.95), member === friend ? 0.9 : 0.5)
    }
    if (aide) recruit(friend, aide)
    for (const spec of terms?.squad || []) {
      const id = spec?.person?.character
      if (!id || people.some((p) => p?.character === id) || friends.some((a) => a.person.character === id)) continue
      const member = helper(squad.length)
      recruit(member, spec)
      squad.push(member)
      if (squad.length === 2) break
    }
    if (tuning) echo = resonance(tuning, { scene, sim, playerBody: options.playerBody, audio, see, squad })
    if (rules_.ring) circle.show(rules_.ring, player.y)
    if (terms?.trial && !terms.blades && !who) elan.add(100)
    audio.bell(277)
    tell('start', { title: rules_.title })
    if (aide) friend.begin()
    return true
  }
  function join(person) {
    // Still open while the last fall is being announced, closed once the end is said.
    if (!active || result || ended || battle || standing().length >= most) return false
    crew = Math.max(crew, standing().length + 1)
    const f = enter(person, bearing(player, target?.pos ?? player.clone().add(V(0, 0, -1))))
    if (!f) return false
    if (!target?.standing) target = f
    // They walk in: nobody is hit by someone they have not seen.
    f.calm(1)
    tell('join', { foe: f })
    return true
  }
  const list = () => standing().map((f) => ({ person: f.person, hp: f.hp, balance: scaleOf(f), wary: f.wary, airwise: f.airwise, position: f.pos }))
  const scaleOf = (f) => (f ? { value: f.balance.value, max: f.balance.max, broken: f.balance.broken } : null)
  const find = (person) => (person === undefined ? target : cast.find((f) => f.person === person && f.standing) || null)

  // -------------------------------------------------------------------- time
  function apartness(dt) {
    const up = standing().filter((f) => !f.air.stage)
    // Whoever only helps makes room for those who fight.
    for (const member of friends) if (member.room)
      for (const [q, wide] of [[player, 1.5], ...up.map((f) => [f.pos, 1.3 + f.girth()]), ...friends.filter((a) => a !== member).map((a) => [a.pos, 1.2])]) {
        const d = planar(q, member.pos), gap = wide * member.room - d
        if (gap > 0) member.nudge(d > 0.02 ? bearing(q, member.pos) : random() * 6.3, Math.min(gap, (3 + 9 * gap) * dt))
      }
    for (let i = 0; i < up.length; i++)
      for (let j = i + 1; j < up.length; j++) {
        const a = up[i], b = up[j], d = planar(a.pos, b.pos), least = 1.02 + a.girth() + b.girth()
        if (d >= least || Math.abs(a.pos.y - b.pos.y) > 1.2) continue
        const yaw = d > 0.02 ? bearing(a.pos, b.pos) : random() * 6.3
        const push = Math.min((least - d) * 0.5, 3.4 * dt)
        a.nudge(yaw + Math.PI, push)
        b.nudge(yaw, push)
      }
    for (const f of up) {
      const d = planar(f.pos, player), least = 0.58 + f.girth()
      if (d < least && Math.abs(f.pos.y - player.y) < 1) f.nudge(d > 0.02 ? bearing(player, f.pos) : f.heading + Math.PI, Math.min(least - d, 4.2 * dt))
    }
  }
  function strikePoint(m, b) {
    if (m.back) {
      const { foe: f } = b
      land(f, { name: 'Kunaï renvoyé', damage: (m.blow.damage * 1.5) / scale.player, armed: true, counter: true, force: 3 }, bearing(player, f.pos))
      return 'stop'
    }
    if (hero.slipping) {
      evaded(m.owner, 'missile', m.blow)
      return ''
    }
    const what = receive(m.owner, { ...m.blow, armed: true, from: m.p, trip: false })
    return what === 'parry' ? 'back' : what ? 'stop' : ''
  }
  const bodies = (m) => (m.back
    ? standing().map((f) => ({ pos: f.pos, radius: 0.5 + f.girth(), height: f.height + 0.15, foe: f }))
    : [{ pos: player, radius: Math.max(0.42, hero.radius * 0.9), height: hero.beast?.factor ? hero.beast.eye : 1.75 }])
  // Held at the rope: how long they have been pressed there, and the last time the
  // rope shook them. Thrown against it again and again, they would never get up.
  let pressed = new WeakMap(), shaken = new WeakMap()
  function contestRules(dt) {
    if (!active || ended) return
    if (rules_.ring) {
      for (const f of standing()) {
        const over = rules_.hold(f.pos)
        if (over > 0.05) {
          effect(chest(f.pos), ahead(bearing(player, f.pos)), 'guard', false)
          const firm = clock - (shaken.get(f) ?? -9) > 4
          if (f.wall(firm) > 3 && firm) shaken.set(f, clock)
        } else if (!f.air.stage && rules_.outside(f.pos)) f.leaveRing()
      }
      if (rules_.ring.wall)
        for (const f of standing()) {
          const time = rules_.cornered(f.pos, player) ? (pressed.get(f) || 0) + dt : Math.max(0, (pressed.get(f) || 0) - 2 * dt)
          pressed.set(f, time > 1.3 && !f.attacking && f.slipAway() ? 0 : time)
        }
      rules_.hold(player)
      if (active && !ended && sim.grounded && rules_.outside(player)) {
        rules.emit('finish', { foe: null, won: false })
        return conclude('loss', 'Défaite · Tu es sorti du cercle', 'ring')
      }
    }
    if (!active || ended) return
    const said = rules_.judge(tally)
    if (!said) return
    if (said.result === 'loss') rules.emit('finish', { foe: null, won: false })
    conclude(said.result, said.result === 'win' ? 'Victoire · Épreuve réussie' : said.why === 'time' ? 'Défaite · Le temps est écoulé' : 'Défaite · Épreuve manquée', said.why)
  }
  function update(dt, time, state) {
    if (!(dt > 0) || result) return
    if (paused) {
      if (!active) return
      state.guarding = false
      for (const f of cast) f.standing ? f.rest(dt, time) : f.tick(dt, time, state)
      for (const member of friends) member.rest(dt, time)
      return
    }
    score.tick(dt)
    if (!active) return
    clock += dt
    echo?.update(dt, hp, cast)
    tally.time += dt
    elan.update(dt)
    const ready = state.canGuard ?? !!state.guarding
    guard.update(dt, !!(state.wantsGuard ?? state.retreating), ready && !down, state.autoGuard)
    state.guarding = guard.guarding
    const fade = (t) => Math.max(0, t - dt)
    rooted = fade(rooted)
    immune = fade(immune)
    hitTime = fade(hitTime)
    shieldTime = fade(shieldTime)
    again = fade(again)
    surge = fade(surge)
    swapWait = fade(swapWait)
    if (stung && (stung.age += dt) >= stung.duration) stung = null
    logs = Math.min(quiver, logs + dt / refill)
    mercy = fade(mercy)
    if (down > 0 && !(down = fade(down))) mercy = 0.42
    if (ended?.wait > 0 && ((ended.wait -= dt) <= 0 || !target.air.stage || target.air.stage === 'ground')) return settle()
    const close = nearest()
    if (close && !ended && (planar(close.pos, player) > 28 || Math.abs(close.pos.y - player.y) > 38)) return leave('Fin du duel · Hors de portée')

    // A perfect dodge slows everybody down, except the one who dodged.
    const pace = slow > 0 ? 0.34 : 1
    slow = fade(slow)
    const world = dt * pace
    inside = true
    if (battle && !ended) reinforce(world)
    for (const f of [...cast]) {
      f.tick(surge > 0 && f !== target ? world * .14 : world, time, state)
      if (pending) break
      if (!f.standing && f.deadFor > (battle ? 0.84 : f.out ? 4 : 2.5) && !ended && cast.includes(f)) {
        smoke(V(f.pos.x, f.pos.y + 0.4, f.pos.z), battle ? 0.38 : 1)
        f.release()
        cast = cast.filter((x) => x !== f)
        pool.push(f)
      }
    }
    const outside = surge > 0 ? world * .14 : world
    // Let the crowd leave the ground during the pullback, before the
    // regular camera and the next attack take over.
    if (!pending && battle) {
      const pose = options.blade?.()
      const thrown = pose?.assault && pose.closing && pose.phase >= .45
      battle.army.tick(thrown ? world : outside)
    }
    if (!pending) for (const member of friends) member.tick(outside, time)
    if (!pending) points.update(outside, bodies, strikePoint)
    if (!pending) apartness(world)
    if (!pending) contestRules(dt)
    inside = false
    if (!pending) room.update(dt, [player, ...friends.map((a) => a.pos), ...cast.map((f) => ({ x: f.pos.x, y: f.pos.y, z: f.pos.z, more: f.girth() }))])
    log.update(dt)
    if (rules_.ring) circle.update(time, [{ x: player.x, z: player.z, mine: true }, ...standing().map((f) => ({ x: f.pos.x, z: f.pos.z }))])
    if (pending) settle()
  }
  // The last picture: the loser falls, the winner stays on guard.
  function resolve(elapsed, dt, time) {
    outroTime += elapsed
    if (outroTime >= outro) {
      clear()
      return
    }
    log.update(dt)
    room.update(elapsed)
    const body = options.playerBody()
    const won = result === 'win'
    inside = true
    // The last blow hangs for an instant, then the fall goes at its true speed.
    const fall = dt + Math.max(0, elapsed - dt) * clamp((outroTime - 0.2) / 0.3)
    for (const f of [...cast]) f.standing ? f.rest(dt, time) : f.tick(fall, time, {})
    battle?.army.tick(fall)
    for (const member of friends) member.rest(dt, time, result)
    inside = false
    if (!won) {
      const t = clamp((outroTime - 0.1) / 0.89), weight = t * t * (3 - 2 * t)
      const facing = target ? bearing(player, target.pos) : 0
      const level = player.y < sim.floor(player.x, player.z) + 0.23
      body.root.position.copy(player)
      body.animate(time, dt, {
        grounded: level, combat: true, facing, forward: 1, strafe: 0, speed: 0, travelled: 0, velocity: 0, verticalSpeed: 0,
        clearance: 0, dash: 0, impact: 0, turn: 0, climb: false, flight: false,
      }, 0, facing, sim.floor, false, null)
      // Out of the circle or out of time: beaten, but on their feet.
      if (hp <= 0) {
        if (weight < 1) impactPose(body, { kind: 'heavy', age: 0.29 * weight, weight: 1 - weight })
        impactPose(body, { kind: level ? 'ground' : 'air', age: 0.14 * weight, weight })
        if (level) lie(body, ease(0.6, 1.2, outroTime))
      }
    }
    if (target && !target.beast && !body?.beast) return target.pos
  }

  return {
    toggle, join, clear, update, resolve, prepare, cut, impact, heal, shield, bind, cycle, permute, rules,
    combine(art) {
      if (!active || paused || ended || !echo) return
      const result = echo.cast(art, target)
      if (result === 'clash') {
        slow = Math.max(slow, .39)
        guard.open('parry', .82)
        elan.add(12)
      }
      return result
    },
    get relay() {
      return active && !paused && !ended && !guard.stun && !rooted && !down && !surge && !hero.slipping &&
        clock < followUntil && sim.grounded && target?.standing && !target.air.stage &&
        planar(player, target.pos) < 7.6 + target.girth() && see.clear(player, target.pos)
    },
    get relayWindow() { return clamp((followUntil - clock) / relayTime) },
    closeRelay() { followUntil = 0 },
    hazard(damage) { receive(null, { threat: 'art', technique: true, damage, cost: 34, name: 'Terrain' }) },
    // Tells the interface, the camera and the sound what happens, by name.
    watch(listener) {
      ears.add(listener)
      return () => ears.delete(listener)
    },
    conclude(name) {
      if (!active || result || ended) return
      if (name === 'loss') rules.emit('finish', { foe: null, won: false })
      conclude(name === 'win' ? 'win' : 'loss', name === 'win' ? 'Victoire · Épreuve réussie' : 'Défaite · Épreuve manquée')
    },

    // The hand of the player: called by controls.js at each new gesture.
    notice(move, sign = '') {
      if (!active || paused) return
      swing = move
      for (const f of standing()) f.notice(move, sign)
    },
    string(sign) { for (const f of standing()) f.string(sign) },
    // A kneeling opponent within reach, whoever the player was facing.
    get finishable() {
      if (!active || paused || ended || surge) return null
      const list = standing().filter((f) => f.broken && !f.air.stage && planar(f.pos, player) < 3.3 + f.girth() && Math.abs(f.pos.y - player.y) < 1.2 && see.clear(player, f.pos))
      return list.includes(target) ? target : nearest(list)
    },
    claim() {
      const f = this.finishable
      if (!f) return false
      focus(f)
      target = f
      f.balance.hold?.(1.1)
      immune = 1
      return true
    },
    get canSurge() {
      return active && !paused && !ended && elan.full && !surge && !rooted && !down && !guard.stun &&
        !hero.slipping && sim.grounded && !!target?.standing && target.openToSurge && !target.air.stage &&
        planar(target.pos, player) < 4.8 + target.girth() && Math.abs(target.pos.y - player.y) < 1.55 && see.clear(player, target.pos)
    },
    surge(seconds, score) {
      if (!this.canSurge || !target.bind(seconds, true)) return false
      elan.spend()
      surge = seconds
      tell('surge', { foe: target, score })
      return true
    },
    endSurge() {
      surge = Math.min(surge, 0.1)
      if (called[1].terms?.trial && !called[1].terms.blades && !called[0]) elan.add(100)
    },

    teach(techniques, person, { now = false } = {}) { find(person)?.teach(techniques, now) },
    // Reads rules.foe(person) again: a new phase may change temper, pace and skill.
    brief(person) {
      const f = find(person)
      f?.rebrief(rules.foe(f.person))
      return !!f
    },
    setBalance(values, person) {
      const f = find(person)
      if (f) f.balanceMax = values
    },
    get balance() { return scaleOf(target) },
    get foes() { return active || result ? list() : [] },
    get fighters() { return active || result ? cast : [] },
    get target() { return target },
    // Who helps the player, or null.
    get ally() { return (active || result) && friend.active ? friend : null },
    get squad() { return squad },
    get allies() { return friends },
    get hero() { return player },
    get tally() { return tally },
    get battle() { return battle },
    get called() { return called },
    get terms() { return { title: rules_.title, ring: rules_.ring, left: tally ? rules_.left(tally) : null } },
    get elan() { return elan },
    get guard() { return guard },
    get stamina() { return guard.stamina },
    get swapWait() { return swapWait },
    get swapPrice() { return swapCost },
    get logs() { return logs },
    get quiver() { return quiver },
    get canSwap() { return active && !swapWait && logs >= 1 && !rooted && (guard.stun > 0 || down > 0) },
    get slowed() { return slow > 0 },
    get surging() { return surge > 0 },
    get paused() { return paused },
    set paused(on) {
      if (on === paused) return
      paused = !!on
      if (paused) {
        points.clear()
        holders.clear()
        options.interrupt?.()
      }
    },
    get down() { return down },
    // What the player's body does on top of its own animation.
    get heroPose() { return down > 0 ? tumble(1 - down / downFor) : null },

    // ---- the interface of the previous duel, on the opponent faced
    get shieldTime() { return shieldTime },
    get boundTime() { return target?.bound ?? 0 },
    requestChase: () => active && !rooted && !!target?.air.request(),
    beginChase() {
      if (!active || rooted || !target?.air.begin()) return false
      target.chased()
      return true
    },
    cancelChase() { target?.air.cancel() },
    pursuit: (dt) => (active && target ? target.air.assist(dt) : null),
    get impactAudio() { return !!options.onContact },
    get pursuing() { return !!target?.air.chasing },
    get airStage() { return target?.air.stage ?? '' },
    get airAge() { return target?.air.age ?? 0 },
    get airAim() { return target?.air.aim ?? 0 },
    get airWindow() { return target?.air.window ?? 0 },
    get canLaunch() { return active && !rooted && !!target && !target.bound && target.liftable },
    get hits() { return score.value && !score.value.ended ? score.value.hits : 0 },
    get combo() { return score.value },
    get playerName() { return options.playerName?.() || 'Vous' },
    get guarding() { return guard.guarding },
    get parry() { return guard.parryWeight },
    get guardBreak() { return guard.guardBreak },
    get stun() { return Math.max(guard.stun, down) },
    get riposte() { return guard.riposte },
    counter: () => guard.consume(),
    get padding() { return target?.girth() ?? 0 },
    get visible() { return active && !!target && see.clear(player, target.pos) },
    get active() { return active },
    get result() { return result },
    get hp() { return hp },
    get enemy() { return target ? target.hp : 100 },
    get beast() { return active ? target?.beast ?? null : null },
    get transformation() { return target && book.owner === target && book.form.active ? book.form.bond : null },
    get person() { return target?.person ?? null },
    get weapon() { return target?.weapon ?? '' },
    get chakra() { return target?.energy ?? 100 },
    get action() { return target?.action ?? '' },
    get progress() { return target?.progress ?? 0 },
    get warning() { return !!target?.threat },
    get enemyShield() { return target?.shield ?? 0 },
    // Given to the swordplay, which has the last word on the body of the player.
    get stung() { return down > 0 ? null : stung },
    get flinch() {
      // The torso absorbs the blow quickly, then settles over the planted feet.
      const u = 1 - hitTime / 0.245
      return hitTime && !stung ? hitWeight * 6.75 * u * (1 - u) ** 2 : 0
    },
    get rooted() { return rooted },
    get position() { return active && target ? target.pos : null },
    shift(delta) {
      echo?.shift(delta)
      battle?.army.shift(delta)
      for (const f of cast) f.shift(delta)
      for (const member of friends) member.shift(delta)
      points.shift(delta)
      log.shift(delta)
      circle.shift(delta)
      rules_.shift(delta)
      book.shift(delta)
    },
  }
}
