import { flinch, lengths, zoneOf } from './flinch.js'
import { directImpact, impactAge } from './recoil.js'
import { V, clamp, sin, cos, FACE_INK } from '../../geo.js'
import { schoolFor } from '../../discipline.js'
import { strikeFor, weaponFor } from '../../combos.js'
import { createFighter } from '../../playable.js'
import { battleBeast } from '../../bijuForm.js'
import { bondOf, bijuArts, sealCost } from '../../biju.js'
import { shinobi } from '../../shinobi.js'
import { localSchool, createLocalRival } from '../../localRivals.js'
import { swordplay } from '../../sword.js'
import { juggle } from '../../juggle.js'
import { impactPose } from '../../impactPose.js'
import { ease, overlap } from '../../strikeMotion.js'
import { spacing } from '../../footwork.js'
import { styleOf } from '../../combatStyle.js'
import { attack, perilous, threats } from './strikes.js'
import { gauge, kneel as kneelTime } from './gauge.js'
import { mind } from './mind.js'
import { profile, distant } from './tempers.js'
import { bodyPose, gesture, lie, plunge, stance, tuck } from './poses.js'
import { turned, turns } from './turns.js'
import { signatures } from './signatures.js'
import { ahead, bearing, behind, chest, footing, planar, wrap } from './space.js'

const support = new Set(['heal', 'sense', 'mode', 'guard', 'wall', 'clone', 'summon'])
const readyAt = (a) =>
  a.kind === 'strike' ? a.range - 0.35
    : a.kind === 'burst' ? a.radius * 0.78
      : a.kind === 'rush' ? 7.8
        : a.kind === 'blink' ? 8
          : Math.min(25, a.range || 20)

// The training shadow keeps the armature of the player and pigments of its own.
function shadow(light) {
  const rival = shinobi(light.actors, light.celMat, 'armor')
  rival.root.traverse((node) => {
    const ink = node.geometry?.attributes.pigment
    if (!ink) return
    for (let i = 0; i < ink.count; i++) {
      const kind = ink.getW(i)
      const l = 0.34 * ink.getX(i) + 0.52 * ink.getY(i) + 0.14 * ink.getZ(i)
      if (kind === 24 || kind === 25) ink.setXYZ(i, 167, 105, 255)
      else if (kind === 22 || kind === FACE_INK) ink.setXYZ(i, 0.81 * l, 0.72 * l, 0.91 * l)
      else if (kind === 21) ink.setXYZ(i, 0.32 * l, 0.23 * l, 0.52 * l)
      else if (kind === 1 || kind === 7) ink.setXYZ(i, 0.72 * l, 0.74 * l, 0.96 * l)
      else ink.setXYZ(i, 0.54 * l, 0.36 * l, 0.91 * l)
    }
    ink.needsUpdate = true
  })
  return rival
}

// Pure decisions come from mind.js, numbers from strikes.js. This file is what
// stands between them and the ground: a body that walks, winds up, commits,
// misses, staggers, kneels and gets up again. Only one of these is true at a time.
const suspicion = 4 // seconds during which a technique is expected
export function foe(w) {
  const { light, sim, audio, fx, sight, rules, hero, book, crowd, random } = w
  const player = sim.p
  const pos = V(), recoil = V(), stride = V()
  const chance = (p) => random() < p
  const balance = gauge()
  const cool = new Map()
  let body = null, armor, shade, person = null, key, arts, temper, brain, human, armed
  let hp, energy, heading, flight, clock, round = 0
  // One at a time: intent (closing in), tell (winding up), string (committed).
  let intent, tell, string, goal, art, step, dash, castTime
  let brief = {}, idle = false, exposed = false, pressed = 0
  let stagger, stunTime, bound, opened, spent, spentFor, suffered, calm, wait, attacks
  let ward, wardTime, parryTime, parryShow, blocked, safe, armour, nerve, cue, follow, rising, raged
  let shieldTime, shieldRatio, mirror, modeEnd, renew, lastHeal, lastArt, preferred, castTurn, stuck
  let reaction, side, dead, label, labelTime, pausing, pushed
  // Seconds of mistrust left, the last technique they met, what the rules are told
  // while they weigh one, and a beginning that has not been announced yet.
  let wary = 0, struck = { at: -9, last: -9 }, doubt = null, dawning = false
  // Followed into the air once, they have understood: `lifts` counts the pursuits
  // they went through, `airwise` says that the next one is expected, `vault` is the
  // turn they take out of it, `planted` keeps them on the ground for a while after.
  let lifts = 0, lessons = 0, followed = false, airwise = false, vault = null, planted = 0
  // The gesture of their school, when the next one is due, how they stand while it
  // leaves them out of breath, and how much of their stance shows, body then arms.
  let hidden = 0, tricked = false
  // The turning point of the fight: which one, since when, and how far the body has followed.
  let shift = '', shiftAt = 0, shifted = 0, riseFor = 0.62, riseWay
  let rite = null, riteAt = 0, rites = 0, hopAt = 0, stuckIn = false, repaid = false, stood = 0, armed_ = 0

  const beast = () => body?.beast ?? person?.beast ?? null
  const feet = footing({ sim, trace: w.trace, pos, beast, scale: () => body?.scale ?? 1, allowed: (x, z) => w.allowed(pos, x, z) })
  const { ground, height, advance, slide, open, skirt } = feet
  const girth = () => Math.max(0, (beast()?.radius ?? 0.44) - 0.44) + Math.max(0, hero.radius - 0.44)
  const near = () => (beast()?.factor ? 1.64 : beast()?.large ? 2.54 : beast() ? 1.18 : 1.38) + girth()
  const owns = () => book.owner === self
  const rank = () => (brain ? brain.profile.skill : 0)

  const air = juggle({
    sim, pos, ground, height, advance: (x, z, dt, s) => advance(x, z, dt, s), clearSight: sight.clear, effect: w.effect,
    crash: (damage) => w.crash(self, damage),
  })
  const legs = {
    p: pos,
    face(a) { heading = a },
    floor: (x, z, r) => ground(x, z, r),
    get grounded() { return !flight },
    // A leap reaches its top before it falls on someone.
    dive() { if (flight < 1.2) flight = Math.min(-17, flight) },
  }
  const blade = swordplay({
    leadIn: 0.15, scene: w.scene, sim: legs, trace: w.trace, env: w.env, boards: [], audio, fx,
    spell: {
      get meleeBoost() { return owns() && book.boost !== 1 ? book.boost : 0 },
      impact: (...a) => book.dent(...a),
      hitTarget() {},
    },
    getFighter: () => ({ key, drawn: body.drawn, air: false }),
    duel: { impactAudio: true, cut: contact },
  })

  // ------------------------------------------------------------- entering

  function start(npc, orders, { life = 100, holder = false } = {}) {
    person = npc
    brief = orders
    idle = !!brief.passive
    round++
    const known = !npc ? null : npc.character ? schoolFor(npc.character) : localSchool(npc)
    key = npc ? npc.character || known.key : 'armor'
    arts = npc ? npc.techniques ?? known.arts.filter((a) => a.personal) : []
    body = w.figure ? w.figure(npc)
      : !npc ? (shade ??= shadow(light))
      : !npc.character ? createLocalRival(light, npc)
        : key === 'naruto' ? (armor ??= shinobi(light.actors, light.celMat, 'armor'))
          : npc.beast ? battleBeast(light, npc)
            : createFighter(light.actors, light.celMat, npc)
    human = !beast()
    armed = !!weaponFor(key)
    body.setDrawn?.(armed)
    heading = bearing(pos, player)
    body.reset(heading)
    body.root.position.copy(pos)
    body.root.visible = true
    temper = profile(npc, key, armed, brief, round - 1)
    brain = mind(temper, random)
    balance.reset(brief.balance > 0 ? brief.balance : 100 * crowd.poise)
    raged = brief.phase === false
    hp = life
    energy = 100
    flight = clock = castTime = dash = stagger = stunTime = bound = opened = spent = spentFor = suffered = calm = attacks = 0
    wardTime = parryTime = parryShow = blocked = safe = armour = nerve = rising = shieldTime = shieldRatio = 0
    modeEnd = renew = preferred = stuck = labelTime = pausing = pushed = 0
    lastHeal = -20
    struck = { at: -9, last: -9 }
    refuseAt = clinch = 0
    // Logs up their sleeve: every ninja has some, the better ones have more.
    // The brief of a fight has the last word (`logs`), for a boss who never leaves.
    quiver = !human || idle ? 0 : brief.logs ?? (staged() ? 0 : npc?.character || rank() >= 0.34 ? Math.round(1.4 + 2.6 * rank()) : 0)
    logs = quiver
    dawning = false
    wary = 0
    lifts = lessons = planted = 0
    followed = airwise = false
    hidden = rites = lost = 0
    shift = ''
    shiftAt = shifted = 0
    riseWay = undefined
    riseFor = 0.62
    tricked = false
    vault = rite = null
    riteAt = within(signatures[temper.id].first)
    hopAt = 2
    stuckIn = false
    stood = armed_ = 0
    lastArt = 0
    castTurn = true
    mirror = false
    ward = human && !idle && brain.raises({ near: true })
    exposed = false
    pressed = 0
    wardTime = 0.9
    intent = tell = string = goal = art = step = cue = follow = reaction = dead = null
    label = ''
    side = random() < 0.5 ? -1 : 1
    wait = 0.55 + 0.5 * random()
    recoil.set(0, 0, 0)
    stride.set(0, 0, 0)
    cool.clear()
    air.reset()
    blade.clear()
    if (holder) book.take(self)
  }
  // New orders in the middle of a fight: another temper, another pace, another
  // skill. Life, balance and what the opponent has learnt are left alone.
  function rebrief(orders) {
    if (!brain || dead) return
    brief = orders
    const before = temper.id
    temper = profile(person, key, armed, brief, round - 1)
    if (shift) temper = turned(temper, brain.habits) || temper
    brain.adopt(temper)
    if (temper.id !== before) {
      riteAt = clock + 0.6
      rites = 0
    }
    if (!!brief.passive === idle) return
    idle = !idle
    if (idle && !balance.broken && !air.stage) drop()
    if (idle) ward = false
    follow = cue = null
    wait = Math.max(wait, 0.5)
  }
  function release() {
    blade.clear()
    air.reset()
    if (body && owns() && book.form.active) body = book.form.leave(body, pos, true)
    if (body && (body === armor || body === shade)) body.root.visible = false
    else body?.dispose()
    body = person = intent = tell = string = step = null
  }

  // -------------------------------------------------------------- committing

  const busy = () => !!(tell || string || rite || step || vault || cast() || stagger || bound || balance.broken || air.stage || flight || dash || dead || rising || spent)
  const cast = () => castTime > 0
  // Everything under way stops. The wait that follows is set by the caller.
  function drop() {
    if (cast()) {
      if (owns()) book.cancel(art, modeEnd > 0)
      castTime = 0
    }
    intent = tell = string = step = art = cue = follow = vault = rite = null
    armour = 0
    dash = 0
    stride.set(0, 0, 0)
    blade.clear()
    crowd.leave(self)
  }
  const affordable = (a) => a.cost <= energy && !cool.has(a.id)
  function pickArt(d) {
    if (!owns() || !arts.length) return null
    if (!book.form.active && hp < 54 && clock - lastHeal > 14) {
      const rescue = arts.find((a) => a.kind === 'heal' && affordable(a))
      if (rescue) return rescue
    }
    let backup = null
    for (let i = 0; i < arts.length; i++) {
      const a = arts[(preferred + i) % arts.length]
      if (!affordable(a)) continue
      if (a.kind === 'heal' && (hp > 80 || clock - lastHeal < 14)) continue
      if (a.kind === 'sense' && energy > 68) continue
      if (a.kind === 'mode' && modeEnd > 0) continue
      if ((a.kind === 'guard' || a.kind === 'wall') && shieldTime) continue
      if (readyAt(a) < d) continue
      if (a.kind === 'blink' && d < 3 && !a.swap && !a.mark) {
        backup ??= a
        continue
      }
      return a
    }
    return backup
  }
  function decide(d) {
    const ready = pickArt(d)
    const lift = pos.y + height()
    const kind = brain.choose({
      d, near: near(), art: !!ready, throws: human, canGrab: human, first: !attacks,
      // What they are known for has to be seen: the longer without a technique, the likelier.
      thirst: ease(5, 11, clock - lastArt),
      canLeap: !beast()?.factor && !w.trace(chest(pos), chest(pos, lift - pos.y + 1.7)),
      player: { guarding: hero.guarding, casting: hero.casting },
    })
    attacks++
    crowd.enter(self)
    if (kind === 'art') return wind({ art: ready })
    if (kind === 'throw') return wind({ plan: volley() })
    intent = { plan: attack(kind, { key, drawn: body.drawn, profile: temper, random, wary: brain.wary }), left: 2.6 }
  }
  function volley(count) {
    const n = count ?? (rank() > 0.62 ? 3 : rank() > 0.36 ? 2 : 1)
    const base = strikeFor(key, body.drawn, 0, false, false)
    const slow = 1 / temper.pace
    return {
      kind: 'throw', tell: 0.4 * (1.2 - 0.35 * rank()) * slow, armour: 0, speed: 1, reach: 30, name: 'Kunaï',
      blows: [{ ...base, name: n > 1 ? 'Volée de kunaïs' : 'Lancer de kunaï', action: base.armed ? 'cut' : 'punch', threat: 'missile', missile: n, step: 1, total: 1, turn: 0,
        duration: 0.5 * slow, hold: 0.06, damage: (6.5 + 2.5 * rank()), cost: 14, range: 0, closing: true, swing: 0 }],
    }
  }
  // The gesture that announces what comes. Its duration is the player's time.
  function wind({ plan = null, art: spell = null, quick = 0 }) {
    const move = spell || plan.blows[0]
    const wait = spell
      ? (support.has(spell.kind) ? 0.42 : Math.max(0.52, 0.84 - spell.windup * 0.6)) * (1.16 - 0.26 * rank()) / temper.pace
      : Math.max(quick, plan.tell) * crowd.aside(self)
    const threat = spell ? (support.has(spell.kind) ? 'help' : 'missile') : move.threat
    tell = { plan, art: spell, move, left: wait, wait, yaw: bearing(pos, player), threat, feint: !!plan?.feint, leap: plan?.kind === 'leap' || !!plan?.soar, eta: spell ? 0.12 : move.hold + move.duration * 0.45 }
    intent = null
    armour = plan?.armour || 0
    // Past the middle of its warning, an attack no longer stops for a light blow:
    // the player has to answer it, or to hit harder. A grab and a technique do.
    // The heaviest fighters do not flinch at all while they load a blow: light hits
    // only tickle them. Step aside, or answer with something as heavy.
    nerve = !plan || move.threat === 'grab' || rank() < 0.2 ? 0 : temper.id !== 'brute' && rank() > 0.6 ? 2 : 1
    goal = chest(player, 1.08)
    if (spell?.mark && goal.distanceTo(pos) < 3.3) goal.addScaledVector(ahead(tell.yaw), 3.66)
    label = move.name
    labelTime = wait + 0.9
    stride.set(0, 0, 0)
    ward = false
    w.sign(self, 'tell', { threat, name: move.name, art: spell, time: wait + tell.eta })
  }
  function commit() {
    const { plan, art: spell, yaw } = tell
    if (tell.feint) {
      // The arm falls back. Whoever answered too early has shown their hand.
      tell = { ...tell, feint: false, left: tell.wait * 0.72 + 0.16, wait: tell.wait * 0.72 + 0.16, lull: 0.16, yaw: bearing(pos, player) }
      w.sign(self, 'feint', {})
      return
    }
    tell = null
    if (spell) {
      energy -= spell.cost
      renew = 0.85
      cool.set(spell.id, Math.max(spell.cd, spell.kind === 'heal' ? 12 : spell.kind === 'bind' ? 6 : 2.4))
      preferred = (arts.indexOf(spell) + 1) % arts.length
      if (spell.kind === 'heal') lastHeal = clock
      lastArt = clock
      if (spell.kind === 'mode') modeEnd = spell.duration
      art = spell
      castTime = Math.max(0.2, book.cast(spell, body, yaw, 0, goal))
      castTurn = false
      return
    }
    castTurn = true
    string = { plan, i: 0, asked: 0, touched: false }
    if (plan.kind === 'leap') flight = 8.5
    if (plan.soar) {
      flight = plan.soar
      w.sign(self, 'soar', {})
    }
    play(0, yaw)
  }
  const carried = (action, phase, yaw) => ({ ...strikeFor(key, true, 0, false, false), action, turn: 0, phase, sword: true, spin: 0, yaw })
  function play(i, yaw) {
    const blow = string.plan.blows[i]
    // Holding the arm back stretches the first sixth of the gesture. Turning
    // blows have no such pause: their spin is read from the same clock.
    const hold = blow.turn ? 0 : blow.hold
    blade.play(yaw, 0.05, { ...blow, n: i, base: blow.duration, duration: hold ? blow.duration + hold / 0.16 : blow.duration })
  }
  // Seconds before the gesture under way can touch someone.
  function eta() {
    if (tell) return tell.left + tell.eta + (tell.lull || 0)
    const a = blade.pose
    if (!a || !string || a.phase >= 0.45) return Infinity
    return a.phase < 0.16 ? (0.16 - a.phase) * a.duration + 0.29 * a.base : (0.45 - a.phase) * a.base
  }

  // Contact of one of this fighter's own blows.
  function contact(swing, yaw, move) {
    if (move.missile) {
      w.shoot(self, move, yaw)
      return null
    }
    if (move.quake) w.quake(self, move)
    const range = move.range + girth()
    const d = planar(pos, player)
    const low = move.threat === 'sweep'
    if (hero.slipping && !low) {
      if (d <= range + 2.9 && Math.abs(pos.y - player.y) < 1.35 && sight.clear(pos, player)) {
        brain.learn('dodge')
        w.evaded(self, 'dodge', move)
        if (!string?.touched) answered(string?.plan)
      }
      return null
    }
    if (!sight.connects(pos, player, yaw, range, move.arc, move.height)) {
      if (low && d <= range + 0.3 && player.y > pos.y + 0.3 && player.y < pos.y + 3) {
        brain.learn('jump')
        w.evaded(self, 'jump', move)
        if (!string?.touched) answered(string?.plan)
      }
      return null
    }
    const result = w.strike(self, { ...move, yaw })
    if (string) string.touched = true
    if (result === 'parry') parried(move)
    return chest(player, 1.08)
  }
  function parried(move) {
    drop()
    stagger = stunTime = move.heavy ? 0.78 : 0.64
    recoil.copy(ahead(bearing(player, pos))).multiplyScalar(move.heavy ? 4.4 : 3.2)
    const previous = reaction
    shows('heavy', side < 0, 'high')
    directImpact(reaction, previous, bearing(player, pos), 'turned', move.heavy, !!flight)
    wait = 0.3 + brain.pause(crowd.count)
    shake(26 + (move.heavy ? 8 : 0))
  }

  // --------------------------------------------------------------- suffering

  // The first technique always goes through whatever they were doing: it is a fine
  // answer to a great blow. After it they know what to expect: the next ones hurt
  // and no longer interrupt. Each one keeps them on their guard; a parry, a dodge
  // or a fall to their knees makes them forget. True when this one is expected.
  // A volley, a storm, a hold and the blow that follows it are one technique, and
  // all of its pieces share the fate of the first.
  function expects(name) {
    if (idle || balance.broken) return false
    if (clock - struck.last < 0.9 && clock - struck.at < 1.6 && (!name || !struck.name || name === struck.name)) {
      struck.last = clock
      struck.name ||= name
      if (wary > 0) wary = suspicion
      return struck.known
    }
    struck = { at: clock, last: clock, name, known: wary > 0 }
    dawning = !struck.known
    wary = suspicion
    return struck.known
  }
  // Told once the technique has been weighed: the first one is not expected.
  function announce() {
    if (!dawning) return
    dawning = false
    if (!dead && wary > 0) w.sign(self, 'wary', {})
  }
  function judge(n, kind, technique, expected) {
    doubt = technique ? !!expected : null
    try {
      return rules.attack(n, kind, person, { expected: !!expected })
    } finally {
      doubt = null
    }
  }
  function forget(earned = true) {
    if (!(wary > 0)) return
    wary = 0
    if (dawning) dawning = false
    else w.sign(self, 'unwary', { earned })
  }
  function shake(n) {
    if (!(n > 0) || dead || !balance.strike(n)) return false
    fall()
    return true
  }
  function fall() {
    drop()
    ward = false
    stagger = opened = suffered = blocked = parryTime = spent = rising = 0
    safe = 0
    forget()
    // Only a fall to their knees takes that lesson away from them, and only once.
    if (airwise && ++lessons < 2) {
      airwise = false
      w.sign(self, 'unwise', {})
    }
    w.sign(self, 'break', {})
  }
  // Up again, with a full gauge: careful first, then angry.
  function recover() {
    suffered = blocked = 0
    ward = true
    wardTime = 0.9
    wait = 0.35 + 0.4 * random()
    if (human && planar(pos, player) < near() + 0.9) hopBack(0.4)
    w.sign(self, 'recover', {})
  }
  function react(kind, seconds, force, yaw, flip, zone) {
    stagger = stunTime = seconds
    // The first blow tears their fists out of the ground.
    stuckIn = false
    shows(kind, flip, zone)
    recoil.copy(ahead(yaw)).multiplyScalar(force)
  }
  // What the body shows of a blow, whether it stops them or not.
  function shows(kind, flip, zone = 'head') {
    reaction = human ? { kind, zone, age: 0, side: flip ? -1 : 1, duration: lengths[kind] } : { kind: kind === 'light' || kind === 'shrug' ? 'light' : 'heavy', age: 0, side: flip ? -1 : 1, duration: kind === 'light' || kind === 'shrug' ? 0.2 : 0.3 }
  }
  // Off their feet and several metres away: the end of a string is seen from afar, and
  // both of them have to come back for the next exchange. A rope or a wall of people
  // keeps the old, shorter push: nobody loses a contest because of this.
  // A guardian has movements, rules and openings of their own, written for the story:
  // they are never the one who leaves the exchange.
  const staged = () => brief.phase === false
  const thrown = () => human && !staged() && !bound && !planted && (crowd.battle || (!w.roped() && crowd.count < 3))
  function hurl(yaw, flip) {
    stagger = stunTime = 0.7
    if (repaid) spent = 0
    stuckIn = false
    shows('hurl', flip)
    flight = 3.5
    recoil.copy(ahead(yaw)).multiplyScalar(10.5)
  }
  // The answer to a blow of the player. Numbers are already on the scale of the
  // duel; the active rule has the last word on life, never on balance.
  function take(blow) {
    const previous = reaction
    const answer = suffer(blow)
    if (answer && body?.rig?.duelMotion) {
      const { result, broke, opened } = answer
      const contact = broke || opened ? 'break' : result === 'guard' || result === 'parry' ? result : ''
      if (result === 'parry' || (result === 'guard' && reaction === previous))
        shows('shrug', blow.flip, zoneOf(blow.action))
      if (reaction !== previous && reaction?.zone)
        directImpact(reaction, previous, blow.yaw ?? bearing(player, pos), contact, blow.heavy, !!flight)
    }
    announce()
    return answer
  }
  function suffer(blow) {
    if (dead) return null
    const { kind, heavy, technique, yaw } = blow, zone = technique ? (heavy ? 'gut' : 'high') : zoneOf(blow.action)
    if ((safe > 0 && !blow.sure) || (vault && !technique)) return { result: 'slip' }
    if (blow.air) followed = true
    let damage = blow.damage
    if (shieldTime && !blow.returned) {
      if (mirror) return { result: 'mirror' }
      damage *= 1 - shieldRatio
      if (damage < 0.5) return { result: 'shield' }
    }
    const expected = technique && !blow.returned && expects(blow.name)
    const back = yaw !== undefined && cos(wrap(yaw - heading)) > 0.25
    const covered = (ward || parryTime > 0) && guards() && !back
    const swinging = !!(tell || string || rite)
    if (string && !string.touched && blade.pose?.phase > 0.45) answered(string.plan)
    // High above the fight, there is nobody at the end of that arm.
    if (string?.plan.soar && blow.plain && !blow.air && pos.y - ground(pos.x, pos.z) > 0.95) return { result: 'slip' }
    // What they expect does not find them where they were.
    if (expected && !balance.broken && !covered && foresee()) return { result: 'slip', foreseen: true }
    if (!technique && !covered && !swinging && refuse(blow, back)) return { result: 'slip' }
    let weak = ''
    if (rite && !blow.finish && !blow.assault && !blow.returned) {
      const fate = signatures[rite.id].met?.(c, blow, !back)
      if (fate === 'guard') {
        parryShow = Math.max(parryShow, 0.12)
        recoil.set(0, 0, 0)
        const loss = judge(damage * (technique ? 0.42 : 0.06), kind, technique, expected)
        lose(loss)
        const broke = !dead && shake(heavy ? 5 : 2)
        return { result: 'guard', damage: loss, broke, dead: !!dead, gesture: true }
      }
      if (fate === 'parry') {
        drop()
        parryShow = 0.26
        ward = true
        wardTime = 0.5
        follow = { left: 0.08 }
        return { result: 'parry', gesture: true }
      }
      if (fate === 'flit') {
        c.flit()
        c.next('back')
        return { result: 'slip' }
      }
      if (fate === 'swap') {
        const { id } = rite
        if (vanish()) {
          tricked = true
          w.sign(self, 'tricked', { id })
          return { result: 'slip' }
        }
      }
      if (fate === 'flaw') weak = rite.id
    }
    // What stops them on their way stops them until the arm leaves.
    const drawn = tell?.plan?.gesture
    if (drawn && signatures[drawn].stop?.(blow) && !blow.finish && !blow.assault) weak = drawn
    if (covered && !blow.sweep && !blow.through && !blow.finish) {
      if (!technique && !blow.assault && !blow.air && (parryTime > 0 || (blocked >= brain.patience && blow.plain))) {
        blocked = parryTime = 0
        parryShow = 0.26
        ward = true
        wardTime = 0.5
        follow = { left: 0.1 }
        return { result: 'parry' }
      }
      blocked++
      wardTime = Math.max(wardTime, 0.55)
      parryShow = Math.max(parryShow, 0.12)
      recoil.copy(ahead(yaw)).multiplyScalar(heavy ? 7 : 3.4)
      pushed = 0.2
      shows('shrug', blow.flip, 'gut')
      const loss = judge(damage * (technique ? 0.42 : 0.1), kind, technique, expected)
      lose(loss)
      const broke = !dead && shake(technique ? 10 : heavy ? (blow.plain ? 6 : 11 + 8 * (blow.charge || 0)) : 4)
      if (!broke && !dead && blocked === brain.patience) w.sign(self, 'poised', {})
      return { result: 'guard', damage: loss, broke, dead: !!dead }
    }
    // The weak point of a school: whatever they had prepared falls apart.
    if (weak) {
      const id = weak
      drop()
      opened = 1.25
      suffered = -2
      w.sign(self, 'flaw', { id, flaw: signatures[id].flaw })
    }
    const broken = balance.broken
    const grabbed = tell?.threat === 'grab' || string?.plan.kind === 'grab'
    // A stance gives way at the right moment: out of breath after an attack, after a
    // parry or a step aside, from behind. Striking someone who stands firm hurts them
    // less and hardly moves them. The opening lasts as long as the string does.
    exposed = spent > 0 || opened > 0 || back || grabbed || kind === 'counter' || technique || idle || (exposed && stagger > 0)
    const poise = exposed ? 0 : ease(0.05, 0.5, rank())
    let weigh = 1 - 0.34 * poise
    if (broken) weigh = 1.5
    else if (spent > 0 || opened > 0) weigh = 1.34
    if (back && !broken) weigh *= 1.18
    const judged = judge(damage * weigh, kind, technique, expected)
    // The opening flurry can exhaust the target, but it is the last contact
    // that releases them. A scripted phase still has the last word on damage.
    const loss = blow.assault && !blow.far ? Math.min(judged, Math.max(0, hp - 1)) : judged
    if (blow.assault && blow.far) bound = 0
    lose(loss)
    if (dead) {
      if (crowd.battle && !air.stage && heavy) {
        flight = blow.far ? 4.8 : 2.4
        recoil.copy(ahead(yaw)).multiplyScalar(blow.far ? 15 : 8)
      }
      return { result: 'hit', damage: loss, dead: true, broken }
    }
    // A string they have seen three times in a row hardly moves them any more.
    const known = blow.plain ? 1 - 0.5 * brain.worn * (0.4 + 0.6 * rank()) : 1
    let n = blow.balance * known * (1 - 0.55 * poise) * (back ? 1.25 : 1) + (grabbed ? 20 : 0) + (weak ? 15 : 0)
    const set = armour > 0 || (nerve > 0 && (string || temper.id === 'brute' || tell?.left < tell?.wait * 0.55))
    // A sweep opens a guard. It does not stop an arm that is already on its way.
    if (set && swinging && (!heavy || blow.plain || blow.sweep) && !technique && !blow.assault && !blow.air) {
      armour > 0 ? armour-- : nerve--
      shows('shrug', blow.flip, zone)
      const broke = shake(n * 0.5)
      return { result: 'armour', damage: loss, broke }
    }
    // Light blows do not move the heaviest ones while they stand firm: they look at
    // the fist, then at its owner. Heavy ones do, and any blow once they are open.
    if (temper.hide && !exposed && !heavy && blow.plain && !blow.air && !covered && !busy() && hidden < temper.hide) {
      hidden++
      calm = 0.95
      shows('shrug', blow.flip, zone)
      const broke = shake(n * 0.5)
      if (!broke && hidden > 1 && crowd.may(self)) follow ??= { left: 0.05 }
      return { result: 'armour', damage: loss, broke }
    }
    if (expected && !covered && !broken) {
      // Forearms crossed, heels in the ground: it goes in, and it is seen.
      if (reaction?.kind !== 'brace' || reaction.age > 0.3) shows(swinging ? 'shrug' : 'brace', blow.flip, 'gut')
      if (!swinging) {
        recoil.copy(ahead(yaw ?? heading)).multiplyScalar(staged() ? 2.6 : heavy ? 9 : 6)
        pushed = staged() ? 0.14 : 0.42
      }
      const broke = shake(n * 0.5)
      return { result: 'armour', damage: loss, broke, expected }
    }
    if (covered) {
      n += blow.sweep ? 6 : 5
      opened = 0.8
      ward = false
    }
    const broke = !broken && shake(n)
    if (technique && shieldTime && shieldRatio >= 0.79) return { result: 'hit', damage: loss, broke }
    if (blow.finish && broken) {
      // The decisive blow throws them on their back. They get up with a full gauge.
      balance.recover()
      drop()
      suffered = blocked = 0
      stagger = stunTime = 1.05
      safe = 1.2
      reaction = { kind: 'ground', age: 0, side, duration: 1.05 }
      recoil.copy(ahead(yaw)).multiplyScalar(11)
      ward = true
      wardTime = 1.5
      wait = 1.3
      return { result: 'hit', damage: loss, broken }
    }
    if (broke) {
      react('heavy', 0, 2.6, yaw ?? heading, blow.flip, zone)
      return { result: 'hit', damage: loss, broke, opened: covered }
    }
    if (!broken) drop()
    calm = 0.95
    suffered++
    wait = Math.max(wait, 0.24 + 0.3 * random())
    const time = weak ? 0.95 : covered ? 0.8 : bound > blow.stun ? bound : blow.stun
    if (broken) shows(heavy ? 'heavy' : 'light', blow.flip, zone)
    else if (blow.far && !blow.launch && !air.stage && thrown()) hurl(yaw ?? heading, blow.flip)
    else react(heavy ? 'heavy' : 'light', time, bound ? 0 : blow.force, yaw ?? heading, blow.flip, zone)
    if (!broken && !bound && !blow.launch && !blow.assault && !air.stage && suffered >= brain.poise && !technique && !blow.far) escape()
    else if (blow.far) {
      // Thrown back, they return on guard, and it is their turn.
      suffered = 0
      ward = human
      wardTime = 1.15
      wait = 0.1 + 0.25 * random()
    }
    return { result: 'hit', damage: loss, broke, broken, opened: covered, punished: weigh > 1 && !broken, firm: poise > 0.4 }
  }
  // The shoulder of somebody who helps the player. It stops what is under way and
  // hurts a little. It never touches the balance, the mistrust or what they have
  // learnt of the player, and it is never the last blow.
  function jolt({ damage, yaw, force, seconds, bind = 0 }) {
    if (dead || balance.broken || air.stage || vault || bound || safe > 0) return null
    const stopped = !!(tell || string || rite || cast())
    const loss = Math.max(0, Math.min(hp - 1, rules.attack(damage, 'ally', person, { expected: false })))
    drop()
    ward = false
    react('heavy', seconds, force, yaw)
    // A companion's seal holds the target without consuming the player's
    // chance to land a surprise technique, or teaching the foe to expect one.
    if (bind && !(shieldTime && shieldRatio >= 0.8)) bound = bind
    hp -= loss
    exposed = true
    wait = Math.max(wait, seconds + 0.25)
    return { damage: loss, stopped }
  }
  function lose(n) {
    if (!(n > 0)) return
    hp = Math.max(0, hp - n)
    if (hp < 0.05) {
      hp = 0
      dead = { age: 0, landed: false }
      drop()
      stagger = bound = 0
      if (balance.broken) balance.recover()
      w.fell(self)
    }
  }
  // Thrown out of a contest: on their feet, but no longer in the fight.
  function leaveRing() {
    if (dead) return
    dead = { age: 0, out: true }
    drop()
    stagger = bound = 0
    ward = false
    if (balance.broken) balance.recover()
    w.fell(self)
  }
  // -------------------------------------------------------------- in the air

  // The player leaves the ground after them. The first time it works, all the way
  // down. After that they are waiting for it: gathered from the moment they leave
  // the ground, for everyone to see.
  function chased() {
    if (airwise && !vault) vault = { age: 0, wait: true }
  }
  // Out of reach with a turn backwards, over the arm that was coming.
  function spring() {
    const high = pos.y - ground(pos.x, pos.z)
    drop()
    air.reset()
    stagger = opened = suffered = 0
    recoil.set(0, 0, 0)
    reaction = null
    followed = false
    planted = 1.6
    flight = 7.4
    // A beginner only gets away. The others come back down on whoever followed.
    vault = { age: 0, wait: false, angle: open(bearing(player, pos), 1.9, player.y), dive: human && !idle && rank() >= 0.3 && high > 0.9 && crowd.may(self) }
    w.sign(self, 'vault', {})
  }
  // The streak behind quick steps, counted in the time of the fight: when it slows
  // down, one cloud for each picture would pile up and hide the very thing to look
  // at. A gesture of school leaves a thinner one, its outline has to be read.
  let streak = 0
  function wake(dt, every = 1 / 61) {
    if ((streak += dt) < every) return
    streak = 0
    fx.trail(pos, clock, 1)
  }
  function turnOver(dt, yaw) {
    vault.age += dt
    heading = yaw
    slide(vault.angle, 6.2 * dt * (1 - ease(0.16, 0.44, vault.age)))
    wake(dt)
    if (vault.dive && vault.age > 0.24 && hero.fair) return counterfall(yaw)
    if (vault.age > 0.12 && pos.y <= ground(pos.x, pos.z) + 0.02) {
      vault = null
      ward = human
      wardTime = 0.5
      wait = 0
      follow = { left: 0.1 }
    }
  }
  function counterfall(yaw) {
    const plan = attack('fall', { key, drawn: body.drawn, profile: temper, random, follow: true })
    const [b] = plan.blows
    vault = null
    attacks++
    crowd.enter(self)
    string = { plan, i: 0, asked: 0, touched: false }
    // Whoever still swings at the place they have just left does not stop them.
    armour = 4
    flight = Math.max(flight, 2.6)
    label = b.name
    labelTime = 1.2
    play(0, yaw)
    w.sign(self, 'tell', { threat: b.threat, name: b.name, art: null, time: eta() })
  }
  // Back on the ground after a launch.
  function landed() {
    if (dead || idle) return
    if (followed) {
      followed = false
      if (airwise || balance.broken || ++lifts < (rank() < 0.2 ? 2 : 1)) return
      airwise = true
      w.sign(self, 'airwise', {})
    } else if (airwise) {
      // Curled up for somebody who did not come: they come down on their heels.
      stagger = stunTime = 0.46
      opened = 0.7
      ward = false
      w.sign(self, 'landed', {})
    }
  }

  // Nobody stays under a string for ever. They break away their own way.
  function escape() {
    suffered = 0
    if (idle) return
    // A log for whoever still has one. Their own way out of trouble comes first, but
    // not always: the player can count what is left to them.
    const own = temper.escape === 'swap'
    if (logs >= 1 && chance(own ? 0.9 : 0.4) && vanish()) return
    // A guardian who had this way out keeps it, at the price it was written with.
    if (own && human && staged() && energy >= 22 && !cool.has('swap') && rank() >= 0.34 && vanish()) {
      energy -= 22
      cool.set('swap', 9)
      return
    }
    const kind = own ? 'backstep' : temper.escape
    if (kind === 'shove' && !crowd.others(self).some((f) => f.attacking)) {
      stagger = 0
      recoil.set(0, 0, 0)
      const plan = attack('string', { key, drawn: body.drawn, profile: { ...temper, chain: [1, 1], delay: 0, feint: 0 }, random, follow: true })
      const [b] = plan.blows
      Object.assign(b, { name: 'Repousse', damage: b.damage * 0.6, cost: 20, force: 7, range: b.range + 0.25, arc: 0.2, closing: true, duration: Math.max(0.4, b.duration), hold: 0, shove: true })
      plan.armour = 4
      plan.feint = false
      plan.tell = 0.2
      crowd.enter(self)
      wind({ plan })
      w.sign(self, 'shove', {})
      return
    }
    hopBack()
    // Whoever runs after them meets the point of the blade.
    if (human && chance(0.2 + 0.6 * rank())) follow = { left: 0.1 + 0.12 * random() }
  }
  // A log takes the blow, and they stand behind whoever gave it.
  function vanish() {
    const spot = w.behind(self)
    if (!spot) return false
    if (logs >= 1) logs--
    w.decoy(pos)
    drop()
    pos.copy(spot)
    flight = stagger = 0
    heading = bearing(pos, player)
    safe = 0.2
    recoil.set(0, 0, 0)
    reaction = null
    follow = { left: 0.14 }
    w.sign(self, 'swap', {})
    return true
  }
  // The same technique again, and they have seen it leave. They are gone before it
  // lands, or beside it, or it meets their crossed arms. Decided once for all the
  // pieces of a cast. True when it finds nobody.
  function foresee() {
    if (idle || !human || staged() || planted || air.stage) return false
    if (struck.way) return struck.way !== 'brace'
    const wit = 0.3 + 0.6 * rank()
    // In the middle of their own attack they go on with it, teeth clenched. While it is
    // only announced, they can still leave a log there instead.
    if (tell || string || rite) {
      const early = rite || tell && tell.left > 0.4 * tell.wait
      struck.way = early && logs >= 1 && !bound && chance(wit * 0.6) && vanish() ? 'swap' : 'brace'
      return struck.way !== 'brace'
    }
    if (logs >= 1 && !bound && chance(wit * 0.55) && vanish()) struck.way = 'swap'
    else if (!busy() && chance(wit)) {
      side = -side
      leave(bearing(player, pos) + side * 1.25, 3.3, 0.3, 0.3)
      if (chance(0.3 + 0.5 * rank())) follow = { left: 0.08 }
      w.sign(self, 'slip', {})
      struck.way = 'step'
    } else struck.way = 'brace'
    return struck.way !== 'brace'
  }
  // The same string for the third time. Nobody stands there and takes it again: they
  // step out of its first blow, or leave a log in the middle of it, and it is their
  // turn. The mistake is forgiven once it has been paid.
  function refuse(blow, back) {
    if (!blow.plain || blow.sure || !human || idle || staged() || back || balance.broken || bound || spent > 0 || opened > 0 || air.stage || flight || planted) return false
    const fed = brain.worn * (0.2 + 0.7 * rank())
    if (!fed || clock < refuseAt || !chance(fed * 0.8)) return false
    if (stagger > 0 || chance(0.35)) {
      if (logs < 1 || !vanish()) return false
    } else {
      if (step || rising) return false
      side = -side
      leave(bearing(player, pos) + side * 1.1, 2.3, 0.24, 0.26)
      follow = { left: 0.06 }
      w.sign(self, 'slip', {})
    }
    refuseAt = clock + 1.6
    brain.forgive()
    return true
  }
  // Thrown into a yard, landed inside a stall, or the player went round a house:
  // without this they would wait there for ever. The fight comes back to them.
  let lost = 0, logs = 0, quiver = 0, refuseAt = 0, clinch = 0
  function found(dt, seen) {
    lost = seen ? Math.max(0, lost - 3 * dt) : lost + dt
    if (lost < 4 || flight || beast()?.large || beast()?.factor) return false
    lost = 2
    const spot = w.near(self)
    if (!spot) return false
    w.decoy(pos)
    drop()
    pos.copy(spot)
    lost = stagger = 0
    heading = bearing(pos, player)
    safe = 0.2
    wait = 0.5 + 0.3 * random()
    recoil.set(0, 0, 0)
    reaction = null
    w.sign(self, 'swap', {})
    return true
  }
  function hopBack(more = 0) {
    side = -side
    leave(bearing(player, pos) + side * 0.42, 2.5 + more, 0.26, 0.23)
    ward = true
    wardTime = 0.7
  }
  // Angles are directions of travel, seen like a yaw: ahead(angle) is the way out.
  function leave(angle, distance, time, cover) {
    angle = w.detour?.(pos, angle, distance) ?? angle
    drop()
    stagger = 0
    safe = Math.max(safe, cover)
    // Fix the side at take-off. The opponent can move behind us before we land.
    const lateral = -sin(angle - heading)
    step = { age: 0, time, angle, distance, side: Math.abs(lateral) > .62 ? Math.sign(lateral) : 0, forward: cos(angle - heading) > .79 }
    recoil.set(0, 0, 0)
    audio.swing()
  }
  const guards = () => human && !idle && !tell && !string && !rite && !spent && !cast() && !flight && !step && !stagger && !opened && !bound && !dash && !rising && !balance.broken && !air.stage && !dead

  // --------------------------------------------------- the gesture of a school

  const within = ([a, b]) => a + (b - a) * random()
  const c = {
    get data() { return rite.data },
    get stage() { return rite.stage },
    get age() { return rite.age },
    get rank() { return rank() },
    get side() { return side },
    get near() { return near() },
    get habit() { return brain.habit },
    walk,
    next(name) {
      rite.stage = name
      rite.age = 0
    },
    sign(name) {
      audio.swing()
      w.sign(self, name, {})
    },
    jump(rate) { flight = rate },
    away(dt, rate) {
      slide((rite.data.way ??= open(bearing(player, pos), rate * 0.42)), rate * dt)
      wake(dt, 0.07)
    },
    // Around the player, `rate` in radians a second, closing on a circle.
    orbit(dt, rate, radius) {
      const d = planar(pos, player), r = d + (radius + girth() - d) * (1 - Math.exp(-7 * dt))
      const a = bearing(player, pos) + rate * dt
      const x = player.x - sin(a) * r, z = player.z - cos(a) * r
      slide(bearing(pos, { x, z }), Math.hypot(x - pos.x, z - pos.z))
      wake(dt, 0.07)
    },
    // Gone in smoke, and behind the player when there is room there.
    flit() {
      const spot = w.behind(self)
      w.sign(self, 'swap', {})
      if (!spot) return
      w.decoy(pos)
      pos.copy(spot)
      heading = bearing(pos, player)
      safe = 0.25
      recoil.set(0, 0, 0)
    },
    // Nobody came, and they have nothing else prepared.
    tired(seconds) {
      const { id } = rite
      drop()
      rest(true)
      spent = spentFor = seconds
      w.sign(self, 'fooled', { id })
      w.sign(self, 'answered', { id })
    },
    strike(kind, { name, threat, action, bare, reach = 0, damage = 1, duration = 1, count, ...own }, { tell: time, chain, single, each, armour = 0, ...rest }) {
      const { id } = rite
      const plan = kind === 'throw' ? volley(count)
        : attack(kind, { key, drawn: body.drawn, profile: { ...temper, feint: 0, delay: 0, ...(chain && { chain: [chain, chain] }) }, random })
      if (single) {
        plan.blows.length = 1
        Object.assign(plan.blows[0], { total: 1, closing: true, link: undefined })
      }
      for (const b of each ? plan.blows : []) {
        b.name = name
        b.damage *= each.damage
        b.duration *= each.duration
      }
      const [b] = plan.blows
      b.name = name
      if (threat) b.threat = threat
      if (action) b.action = b.armed ? action : bare
      b.damage *= damage
      b.duration *= duration
      b.range += reach
      Object.assign(b, own)
      Object.assign(plan, { name, reach: b.range, feint: false, armour, tell: (time * (1.24 - 0.36 * rank())) / temper.pace, gesture: id }, rest)
      rite = null
      wind({ plan })
    },
  }
  // The first gesture of their school, then, past the turning point, both in turn.
  const upcoming = () => (shift && !(rites % 2) && turns[temper.id].gesture) || temper.id
  const due = (d) => {
    if (!human || idle || flight || clock < riteAt) return false
    const { from, to } = signatures[upcoming()]
    return d <= to + girth() && d >= from
  }
  function begin(d) {
    const id = upcoming(), sign = signatures[id]
    drop()
    crowd.enter(self)
    attacks++
    rite = { id, stage: 'set', age: 0, data: {} }
    // Shown often at first, for everyone to learn it, then less and less: a long
    // fight does not live on one gesture.
    riteAt = clock + (within(sign.every) * temper.rare * Math.min(2.4, 1 + 0.18 * rites++)) / temper.pace
    armour = sign.grit || 0
    // The one that opens the second half is always seen: it cannot be cut before it exists.
    if (shift && rites === 1) safe = 0.42
    ward = false
    stride.set(0, 0, 0)
    label = sign.name
    labelTime = 1.6
    sign.start?.(c, d)
    w.sign(self, 'rite', { id, name: sign.name, flaw: sign.flaw })
  }
  // The right answer was given: said once, as soon as it is known, since the player
  // who jumped in time does not wait for the end of the blow to strike back.
  function answered(plan) {
    if (!plan?.gesture || plan.answered) return
    plan.answered = true
    w.sign(self, 'answered', { id: plan.gesture })
  }
  // What a gesture leaves behind it: the player's best moment when it missed.
  function done(plan, touched) {
    const hit = touched && !plan.always
    if (!touched) answered(plan)
    rest(true)
    spent = spentFor = (hit ? plan.touched : plan.missed) * (1.14 - 0.26 * rank())
    stuckIn = !!plan.stuck
    repaid = !!hit || stuckIn
    if (plan.skid && !hit) stride.copy(ahead(heading)).multiplyScalar(plan.skid)
    if (plan.leave && hit) {
      const pause = wait
      leave(bearing(player, pos) + side * 0.5, plan.leave, 0.32, 0.24)
      wait = pause
    }
  }

  // A blow of the player leaves. The eyes need a moment, longer for a beginner.
  function notice(move, sign) {
    if (busy() && !guards()) return
    if (planar(pos, player) > near() + move.range + 0.9) return
    // Committed links are visible during the preceding recovery. Give the
    // defender that same lead time, unless the attacker changed on contact.
    const prior = move.previous
    // At halfway through the blend the new trajectory becomes legible.
    const lead = prior && !move.precise && (move.edgeChain || move.edgeEnd || move.edgeLink) ?
      .5 * (1 - (prior.linkAt ?? overlap)) * prior.duration / (prior.chainRate || 1) : 0
    cue = { left: Math.max(.065, brain.latency() - lead), move, sign }
  }
  function respond({ move, sign }) {
    if (busy() || idle) return
    // A trained aerial counter needs the lift. Don't dodge its trigger.
    if (airwise && move.launcher) return
    const act = brain.react({ heavy: !!move.heavy && !move.counter, sweep: move.branch === 'sweep', sign, guarding: ward })
    if (act === 'guard') {
      ward = true
      wardTime = 0.6
    } else if (act === 'parry' && human) {
      ward = true
      wardTime = 0.5
      parryTime = 0.34
    } else if (act === 'slip') {
      side = chance(0.5) ? -1 : 1
      leave(bearing(player, pos) + side * (move.heavy ? 1.05 : 0.62), move.heavy ? 2.1 : 2.3, 0.24, 0.22)
      if (chance(0.35 + 0.5 * rank())) follow = { left: 0.06 }
      w.sign(self, 'slip', {})
    } else if (act === 'jump' && !flight && !beast()?.factor) {
      flight = 7.6
      // They come down on whoever is still sweeping the ground.
      if (chance(0.3 + 0.6 * rank())) follow = { left: 0.02 }
      w.sign(self, 'jump', {})
    } else if (act === 'strike' && crowd.may(self)) answer(0.22)
  }
  // An immediate reply, after a parry, a slip or a swap. Never faster than what a
  // player can still answer once their own recoil is over.
  function answer(least = 0.32) {
    follow = null
    crowd.enter(self)
    attacks++
    const kind = chance(0.72) ? 'string' : chance(0.5) ? 'sweep' : 'heavy'
    const plan = attack(kind, { key, drawn: body.drawn, profile: temper, random, wary: brain.wary, follow: true })
    if (planar(pos, player) > plan.reach + girth() + 0.95) {
      intent = { plan, left: 1.1, quick: least }
      return
    }
    wind({ plan, quick: least })
  }

  // ------------------------------------------------------------------ moving

  // A wall and a beast stay where they are: this is what they are known for.
  const roomy = new Set(['duelliste', 'brute', 'ruse', 'maitre', 'vent'])
  const wanted = ({ kind, reach }) => (kind === 'lunge' ? 4.3 : kind === 'leap' ? 4.5 : reach + 0.62) + girth()
  const speed = () => 5.2 + 1.9 * rank() + (temper.id === 'fauve' || temper.id === 'vent' ? 0.9 : temper.id === 'mur' || temper.id === 'brute' ? -0.6 : 0)
  function walk(dt, forward, across, quick) {
    const yaw = bearing(pos, player)
    const k = 1 - Math.exp(-dt * quick)
    stride.x += (-sin(yaw) * forward + cos(yaw) * across - stride.x) * k
    stride.z += (-cos(yaw) * forward - sin(yaw) * across - stride.z) * k
    advance(stride.x, stride.z, dt, true)
  }
  function hop(dt, moved, view) {
    stuck = moved < 0.12 * dt ? stuck + dt : 0
    if (stuck > 0.55 && view && !flight && pos.y < player.y + 0.49) {
      flight = 6.9
      stuck = 0
    }
  }
  // Closing in: fast from afar, never sliding past the reach of the first blow.
  function close(dt, d, view) {
    intent.left -= dt
    const { plan } = intent
    const goalDistance = wanted(plan)
    if (d <= goalDistance && view && Math.abs(pos.y - player.y) < (plan.kind === 'leap' ? 2.4 : 1.17)) return wind(intent)
    if (intent.left <= 0) {
      intent = null
      wait = 0.4 + 0.4 * random()
      crowd.leave(self)
      return
    }
    const before = pos.clone()
    const pace = speed() * plan.speed * (d > 5 ? 1.45 : 1)
    walk(dt, clamp((d - goalDistance + 0.5) * 7, 0, pace), 0, 15)
    hop(dt, planar(pos, before), view)
  }
  // Between two attacks: keep the distance of one's temper, circle, watch.
  function circle(dt, d, view) {
    const mates = crowd.others(self)
    const outer = mates.length && !crowd.may(self) ? 0.85 : 0
    // The front rank closes to striking distance. Those on the flanks are
    // still inside a sweep, rather than watching from beyond its reach.
    const space = brief.ranker ? near() + 0.36 + outer * 0.66 :
      Math.max(near() + 0.3, temper.space + girth() + outer - (ward ? 0.15 : 0))
    let across = side * Math.abs(temper.circle) * 1.15 * ease(space + 4, space - 0.4, d)
    // Spread around the player rather than queue behind one another.
    for (const mate of mates) {
      const gap = wrap(bearing(player, pos) - bearing(player, mate.pos))
      if (Math.abs(gap) < 1.1) across += (gap < 0 ? -1 : 1) * 2.1 * (1 - Math.abs(gap) / 1.1)
    }
    // Who waits does it in front of the player: a danger that nobody can see is
    // not a difficulty. They come back into view on the side where they are, and
    // rather beyond the fight: on this side of it, their back would hide the blows.
    if (mates.length && crowd.front !== null && !crowd.may(self)) {
      const beyond = crowd.lens === null ? 0 : 0.8 * Math.sign(wrap(crowd.lens - crowd.front))
      const turn = wrap(bearing(player, pos) - crowd.front + beyond)
      if (Math.abs(turn) > 0.95) across -= Math.sign(turn) * Math.min(2.6, (Math.abs(turn) - 0.95) * 3.2)
    }
    pausing -= dt
    if (pausing < -0.4 - 1.6 * temper.drive * 0.5) {
      pausing = 0.35 + 0.7 * random()
      if (chance(0.45)) side = -side
    }
    if (pausing > 0) across *= 0.25
    // Those who fight from afar do not let anybody settle at arm's length.
    if (temper.shy && human && !idle && d < space * 0.52 && clock > hopAt && !hero.swinging && !mates.length) {
      hopAt = clock + temper.shy * (1.5 - 0.7 * rank())
      side = -side
      const pause = wait
      leave(bearing(player, pos) + side * 0.5, Math.min(4.4, space - d), 0.3, 0.12)
      wait = pause
      return
    }
    // Two people nose to nose for seconds on end is not a duel. One great bound back,
    // and the next exchange starts with a run, a throw or a leap.
    if (clinch > 2.6 && !staged() && roomy.has(temper.id) && human && !idle && !flight && !mates.length && !hero.swinging && !w.roped() && view) {
      clinch = 0
      side = -side
      const pause = Math.min(wait, 0.3)
      leave(open(bearing(player, pos) + side * 0.3, 4.4), 4.4, 0.4, 0.2)
      flight = 4.6
      wait = pause
      w.sign(self, 'apart', {})
      return
    }
    const before = pos.clone()
    if (masked && maskedFor < 3) {
      if (around) walk(dt, 0, around * speed(), 14)
      else {
        // Neither end is near: over it, towards the player.
        if (!flight && pos.y < player.y + 0.49) flight = 6.9
        walk(dt, speed(), 0, 14)
      }
      return
    }
    const forward = clamp((d - space) * 3.6, -temper.retreat, d > space + 3 ? speed() * 1.2 : 3.4)
    walk(dt, Math.abs(d - space) < 0.16 ? 0 : forward, across, 9)
    if (d > space + 1) hop(dt, planar(pos, before), view)
  }
  // The step of a blow, over the same interval as the hand. Its length and axis
  // are chosen once: someone who moves after that is missed.
  function drive(move, dt) {
    const dx = -sin(move.yaw), dz = -cos(move.yaw)
    const projection = (q) => (q.x - pos.x) * dx + (q.z - pos.z) * dz
    if (body?.rig?.duelMotion && !move.armed && !move.air) move.stature = body.root.scale.x
    const distance = beast() ? near() : girth() + spacing(move)
    if (move.stepLength === undefined) {
      const limit = move.span ?? (move.rush ? 3.4 : move.dive ? 4.6 : move.step === 1 ? 1.2 : 0.66)
      move.stepLength = clamp(projection(player) - distance, 0, limit)
    }
    const at = (phase) => ease(0.035, 0.44, Math.min(0.45, phase))
    const amount = move.stepLength * (at(move.phase + dt / move.duration) - at(move.phase))
    const left = Math.min(amount, projection(player) - distance)
    if (left <= 0 || (!flight && pos.y - ground(pos.x + dx * left, pos.z + dz * left) > 0.78)) return
    slide(move.yaw, left)
    if (left > dt * 9) wake(dt)
  }

  // -------------------------------------------------------------------- time

  function transform() {
    drop()
    book.changeBody()
    const { form } = book
    if (form.active) {
      body = form.leave(body, pos)
      key = person.character
    } else {
      body = form.enter(person.character, body, pos)
      key = form.bond.key
      energy -= sealCost
      renew = 0.65
    }
    human = !beast()
    arts = schoolFor(key).arts.filter((a) => a.personal)
    if (form.active) arts = bijuArts(arts)
    armed = !!weaponFor(key)
    preferred = modeEnd = 0
    wait = 0.7
    label = form.active ? 'Transformation · ' + form.bond.name : 'Retour · ' + person.name
    labelTime = 0.9
    w.sign(self, 'transform', {})
  }
  function teach(list, now = false) {
    arts = list.filter(Boolean)
    preferred = 0
    castTurn = true
    cool.clear()
    energy = 100
    if (now) drop()
  }
  const fade = (t, dt) => Math.max(0, t - dt)
  // Behind a hedge nobody sees what they prepare: they come round it before they do
  // anything. Not for ever, there are places that nobody can come round.
  let masked = false, maskedFor = 0, lookAt = 0, around = 0
  function screened(dt) {
    if (clock < lookAt - 0.2) maskedFor = lookAt = 0
    if (clock >= lookAt) {
      lookAt = clock + 0.2
      const was = masked
      masked = behind(sim, pos, player)
      if (masked && !flight) around = skirt(player, was && around ? around : side)
    }
    maskedFor = masked ? maskedFor + dt : Math.max(0, maskedFor - 2 * dt)
    return masked && maskedFor < 3
  }
  function tick(dt, time, state) {
    clock += dt
    const before = pos.clone(), oldFacing = heading
    const d = planar(pos, player), yaw = bearing(pos, player)
    const seen = sight.clear(pos, player), view = seen && !screened(dt)
    labelTime = fade(labelTime, dt)
    if (cast()) {
      castTime = fade(castTime, dt)
      if (!castTime) {
        art = null
        rest(false, 0.62)
      }
    }
    shieldTime = fade(shieldTime, dt)
    modeEnd = fade(modeEnd, dt)
    bound = fade(bound, dt)
    opened = fade(opened, dt)
    // Held still, they are not calming down.
    if (wary > 0 && !bound && wary <= dt) forget(false)
    else if (!bound) wary = fade(wary, dt)
    parryTime = fade(parryTime, dt)
    parryShow = fade(parryShow, dt)
    safe = fade(safe, dt)
    planted = fade(planted, dt)
    pushed = fade(pushed, dt)
    calm = fade(calm, dt)
    clinch = d < near() + 1.5 ? clinch + dt : Math.max(0, clinch - 3 * dt)
    if (!calm) suffered = hidden = 0
    renew -= dt
    if (renew <= 0) energy = Math.min(100, energy + dt * 7.4)
    logs = Math.min(quiver, logs + dt / 13)
    for (const [id, left] of cool) if (left <= dt) cool.delete(id)
      else cool.set(id, left - dt)
    if (reaction) {
      reaction.age += dt
      reaction.weight = clamp((1 - reaction.age / reaction.duration) * 1.6)
      if (!reaction.weight) reaction = null
    }
    if (owns()) book.form.update(dt, body, pos)
    if (!dead) {
      // A rule may have emptied the gauge from outside.
      if (!balance.broken && balance.value <= 0) shake(1)
      if (balance.update(dt, hp / 100, temper.id === 'mur' ? 1.2 : temper.id === 'vent' ? 0.85 : 1)) recover()
    }
    // Not before the pursuit has closed in: let go on their way up, the player would
    // fly far over the one they were chasing.
    if (vault?.wait) air.stage === 'air' ? spring() : air.stage !== 'chase' && (vault = null)
    const up = !!air.stage
    const launched = air.step(dt)
    if (up && !air.stage) landed()
    if (cue && (cue.left -= dt) <= 0) {
      const c = cue
      cue = null
      if (!dead && !launched) respond(c)
    }

    let evading = false
    if (launched) {
      flight = dash = stagger = 0
      heading = yaw
      wait = Math.max(wait, 0.3)
      ward = false
    } else if (dead) {
      settle(dt, crowd.battle && flight ? 4 : 9)
    } else if (vault) {
      turnOver(dt, yaw)
    } else if (balance.broken) {
      settle(dt, 7)
      heading = turn(heading, yaw, 1.4 * dt)
    } else if (stagger > 0) {
      stagger = fade(stagger, dt)
      // Whoever had hit gets their breath back under the blows too. A missed attack is
      // paid in full: that opening is the reward of the player who made them miss. A
      // guardian pays for everything: their openings are the rhythm of their fight.
      if (repaid && !staged()) spent = fade(spent, dt)
      settle(dt, flight ? 2 : staged() ? 9 : 7.5)
      heading = turn(heading, yaw, 5 * dt)
      // On their feet again: the arms come up, or they swing straight back.
      if (!stagger && !balance.broken && !bound) {
        ward = human && !idle && brain.covers()
        wardTime = 0.5
        if (!ward && !follow && !idle && brain.snaps()) follow = { left: 0.03 }
      }
    } else if (bound > 0) {
      settle(dt, 9)
    } else if (step) {
      const part = ease(0, step.time, step.age + dt) - ease(0, step.time, step.age)
      const moved = slide(step.angle, step.distance * part)
      evading = moved > 0.004
      heading = yaw
      step.age += dt
      wake(dt)
      if (step.age >= step.time) {
        step = null
        wait = follow ? wait : Math.max(wait, 0.16)
      }
    } else if (dash > 0) {
      const delta = Math.min(dt, dash)
      dash -= delta
      slide(dashTo.angle, Math.min(dashTo.speed * delta, Math.max(0, d - 0.93)))
      wake(dt)
    } else if (rising) {
      rise(dt)
      heading = yaw
    } else if (rite) {
      rite.age += dt
      heading = turn(heading, yaw, 12 * dt)
      const { id } = rite
      signatures[id].tick(c, dt, d)
      // Out of sight, there is nobody to show it to.
      if (rite && !view && rite.age > 0.6) {
        rest(false, 0.4)
        rite = null
      }
    } else if (tell) {
      windUp(dt, d, yaw)
    } else if (!string && !cast()) {
      heading = turn(heading, yaw, 13 * dt)
      if (pushed) settle(dt, 9)
      else if (spent > 0) {
        spent = fade(spent, dt)
        stride.multiplyScalar(Math.exp(-12 * dt))
        advance(stride.x, stride.z, dt, true)
      } else if (idle || !found(dt, seen)) act(dt, d, view)
    }
    if (string && blade.pose && !launched && !dead) drive(blade.pose, dt)

    const floor = ground(pos.x, pos.z)
    let landing = 0
    if (!launched) {
      flight -= dt * 26
      landing = pos.y > floor && pos.y + flight * dt <= floor ? Math.max(0, -flight) : 0
      pos.y = Math.max(floor, pos.y + flight * dt)
    }
    if (pos.y === floor) flight = 0
    if (reaction?.kind === 'hurl') {
      if (!flight) reaction.landed ??= reaction.age
      if (landing) w.sign(self, 'skid', {})
      if (!flight && recoil.lengthSq() > 4) wake(dt, 0.05)
    }
    pose(dt, time, before, oldFacing, yaw, floor, landing, launched, evading)
  }
  const dashTo = { angle: 0, speed: 0 }
  const turn = (from, to, most) => from + clamp(wrap(to - from), -most, most)
  // The decaying impulse is integrated, so a low frame rate does not amplify it.
  function settle(dt, k) {
    const decay = Math.exp(-k * dt)
    advance(recoil.x, recoil.z, (1 - decay) / k, false)
    recoil.multiplyScalar(decay)
  }
  function act(dt, d, view) {
    const { form } = book
    // A turning point is made to be seen: it waits for their own technique to settle, a
    // wall above all, which would hide them from the player. Not for ever, though.
    const veiled = lastArt && hp > 34 && clock - lastArt < (art?.kind === 'wall' ? (art.duration || 4) + 0.5 : 1.8)
    if (!raged && !brief.ranker && hp <= 50 && !veiled) {
      raged = true
      // In a group, only the last one standing has a second half to play.
      // Whoever carries a beast has their own: they are about to become it.
      const next = human && !idle && crowd.count < 2 && !bondOf(person?.character) ? turned(temper, brain.habits) : null
      if (next) {
        shift = temper.id
        shiftAt = clock
        riseFor = 0.95
        temper = next
        brain.adopt(next)
        rites = 0
      } else brain.rise()
      if (person?.finale) teach(person.finale)
      rising = -1
      return
    }
    if (owns() && person && bondOf(person.character) && !flight && (form.active ? !form.left : !idle && !form.cooldown && energy >= sealCost && (hp <= 55 || clock >= 14))) return transform()
    if (idle) return circle(dt, d, view)
    wardTime -= dt
    if (wardTime <= 0) {
      wardTime = 0.5 + 0.55 * random()
      ward = human && brain.raises({ hurt: 1 - hp / 100, near: d < near() + 2.2 })
    }
    if (!brief.ranker && due(d) && view && hero.fair && crowd.may(self)) return begin(d)
    if (follow && (follow.left -= dt) <= 0) {
      if (view && hero.fair) return answer()
      follow = null
    }
    if (intent) return close(dt, d, view)
    wait -= dt
    // Swinging into someone who is already swinging is a beginner's idea.
    // Against someone who never stops, waiting for a pause means waiting for ever:
    // they brace themselves and go through. A brute does not wait at all.
    pressed = hero.swinging && d < near() + 1.4 ? pressed + dt : Math.max(0, pressed - 0.7 * dt)
    const threatened = hero.swinging && d < near() + 0.8 && temper.id !== 'fauve' && temper.id !== 'brute' && rank() > 0.22 && pressed < 1.15 - 0.75 * rank()
    if (threatened && !ward && wardTime < 0.35 && guards() && chance(dt * 9 * (temper.guard + 0.25) * (0.3 + rank()))) {
      ward = true
      wardTime = 0.5
    }
    if (wait <= 0 && !threatened && view && hero.fair && crowd.may(self)) {
      decide(d)
      if (intent) return close(dt, d, view)
      if (tell) return
    }
    circle(dt, d, view)
  }
  function windUp(dt, d, yaw) {
    if (tell.lull > 0) {
      tell.lull -= dt
      return
    }
    tell.left -= dt
    // Eyes follow the player until the very last moment, then the axis is set.
    if (!tell.art && tell.left > 0.09) tell.yaw = turn(tell.yaw, yaw, 5.5 * dt)
    heading = tell.yaw
    if (tell.left <= 0) commit()
  }
  // Half of their life gone, they stop holding back. A breath, then a new pace.
  function rise(dt) {
    if (rising < 0) {
      rising = safe = riseFor
      ward = false
      recoil.set(0, 0, 0)
      if (shift) {
        label = turns[shift].name
        labelTime = 1.8
      }
      w.sign(self, 'phase', { turn: shift, name: shift && turns[shift].name })
    }
    rising = fade(rising, dt)
    // First the change, in full view. Then room for what comes, or it would begin in a clinch.
    if (shift && rising < 0.44 && planar(pos, player) < 5.8 && !beast()) {
      slide((riseWay ??= open(bearing(player, pos), 3.8)), 9.5 * dt)
      wake(dt, 0.07)
    }
    if (!rising) {
      riseWay = undefined
      wait = 0.08
      energy = 100
      follow = null
      riteAt = clock
    }
  }
  function rest(heavy, scale = 1) {
    spent = spentFor = brain.breath(heavy) * scale
    wait = brain.pause(crowd.count)
    stride.set(0, 0, 0)
    ward = stuckIn = false
    armour = 0
    crowd.leave(self)
  }

  // ------------------------------------------------------------------- pose

  function pose(dt, time, before, oldFacing, yaw, floor, landing, launched, evading) {
    const dx = pos.x - before.x, dz = pos.z - before.z
    const dist = Math.hypot(dx, dz), length = Math.max(0.0001, dist)
    const old = blade.pose
    const facing = tell?.yaw ?? old?.yaw ?? (cast() && owns() ? book.pose?.yaw : undefined) ?? heading
    const stun = stagger ? Math.max(0.001, sin((Math.PI * stagger) / stunTime)) : 0
    const school = rite && signatures[rite.id]
    const guarding = (ward && guards()) || !!school?.cover
    if (reaction?.zone && body?.rig?.duelMotion && reaction.kind !== 'hurl')
      reaction.shownAt ??= reaction.age
    const motion = {
      combatFloor: ground,
      facing, combat: !dead?.out || dead.age < 0.9, locked: true, flinch: reaction?.zone ? 0 : stun, impact: stun * 0.14, grounded: !flight,
      rival: player, reaction: reaction?.shownAt ? { ...reaction, age: impactAge(reaction) } : reaction ?? air.victim,
      danger: hero.swinging ? 'blow' : '',
      selected: self === w.target, rivalEye: w.playerBody?.()?.eye,
      evasion: step && { phase: step.age / step.time, side: step.side, forward: step.forward },
      strafe: (dx * cos(facing) - dz * sin(facing)) / length,
      forward: (-dx * sin(facing) - dz * cos(facing)) / length,
      clearance: Math.max(0, pos.y - floor), landingSpeed: landing, jumpIndex: flight ? 1 : 0,
      takeoff: tell?.leap ? clamp((1 - tell.left / tell.wait - 0.5) / 0.5) : 0,
      travelled: dist, velocity: dist / dt, verticalSpeed: flight,
      turn: wrap(facing - oldFacing) / Math.max(0.001, dt),
      climb: false, dash: evading ? 0.1 : dash, flight: false, jumping: flight > 0,
      sprint: dist / dt > 6.7, speed: Math.min(1, dist / (dt * 13)),
      guarding, parry: human ? clamp(parryShow / 0.16) : 0,
      ...launched,
    }
    if (old && string) {
      // Between two blows the feet pivot a little, never all the way around.
      if (old.base && old.phase >= 0.16) old.duration = old.base
      old.drive = clamp(dist / (dt * 4.2))
      const { blows } = string.plan
      if (string.asked === old.n && old.n + 1 < blows.length && old.phase >= 0.46) {
        const next = blows[old.n + 1]
        // Far out of reach, insisting would only look foolish.
        if (planar(pos, player) < next.range + girth() + 1.5 || rank() < 0.3) {
          string.asked = old.n + 1
          play(string.asked, old.yaw)
        }
      }
    }
    if (string) {
      const next = old ? old.yaw + clamp(wrap(yaw - old.yaw), -0.42, 0.42) : yaw
      blade.update(dt, next, 0.05, motion)
      if (string && !blade.pose) {
        const { plan, touched } = string
        string = null
        if (plan.gesture) done(plan, touched)
        // An attack that landed leaves them the initiative. One that met thin air, a
        // parry or a guard leaves them out of breath: that is the player's moment.
        else if (!flight) rest(plan.kind === 'heavy' || plan.kind === 'breaker' || plan.kind === 'leap', touched ? 1 - 0.4 * ease(0.35, 0.7, rank()) : 1.4)
        else if (plan.kind === 'fall' && touched) {
          // Down first, and already on whoever is still falling.
          rest(false, 0.35)
          follow = { left: 0.12 }
        }
        else rest(true)
        // Skilled fighters sometimes go on without a breath.
        if (!plan.gesture && rank() > 0.42 && chance(0.12 + 0.2 * rank() * (1 + brain.fury))) {
          spent *= 0.3
          follow = { left: 0.02 }
        }
      }
    }
    if (!body) return
    body.root.position.copy(pos)
    // The blow that ends a gesture starts from where the weapon is: it stays up if it
    // is the same cut, or else it goes through the guard, never there in one picture.
    const after = tell?.plan?.gesture && body.drawn ? signatures[tell.plan.gesture].lead : null
    const told = tell ? clamp(1 - tell.left / tell.wait) : 0
    const lead = !tell || tell.art || tell.lull > 0 ? null
      : after && after !== tell.move.action && told < 0.3 ? carried(after, 0.15 * (1 - ease(0, 0.3, told)), tell.yaw)
      : { ...tell.move, phase: 0.15 * (!after ? told : after === tell.move.action ? 1 : ease(0.3, 1, told)), sword: true, spin: 0, yaw: tell.yaw }
    const spell = owns() ? book.pose : null
    // A weapon is carried by the start of a cut: raised, low, or pointed.
    const held = school?.lead && body.drawn ? carried(school.lead, 0.15 * ease(0, 0.4, rite.age), heading) : null
    const release = launched ? null : (blade.pose ?? lead ?? held ?? spell)
    if (owns()) book.release = release
    body.animate(time, dt, motion, launched ? 0 : tell?.art ? 0.33 : castTime, release?.yaw ?? facing, ground, false, release)
    if (dead) dead.age += dt
    // A hollow body only exists for the bench: decisions without a skeleton.
    if (body.hollow);
    else if (dead) {
      if (dead.out) {
        if (reaction) impactPose(body, reaction)
      } else if (launched && air.stage !== 'ground') impactPose(body, air.victim)
      else {
        // Driven into the ground, they already lie there: nobody gets up to fall again.
        if (launched) dead.flat = true
        collapse()
      }
    } else if (air.victim) {
      impactPose(body, air.victim)
      if (airwise && air.stage === 'launch') tuck(body, 0.86 * ease(0.1, 0.3, air.age))
      else if (vault) tuck(body, 0.86)
    } else {
      const still = human && !busy() && !styleOf(key)
      stood += (+still - stood) * (1 - Math.exp(-dt * (still ? 7 : 16)))
      armed_ += (+(still && !guarding && !body.drawn) - armed_) * (1 - Math.exp(-dt * 12))
      shifted += (+!!shift - shifted) * (1 - Math.exp(-dt * 6))
      if (stood > 0.01) stance(body, temper.id, stood, armed_, clock, shift === temper.id ? shifted : 0)
      if (rite) gesture(body, rite.id, { age: rite.age, stage: rite.stage, side, time: clock, load: rite.data.load || 0 })
      // Three of them stay as they were until the very last moment. The others come
      // back from their gesture during the first instants of the warning.
      else if (tell?.plan?.gesture) gesture(body, tell.plan.gesture, { age: 2, stage: 'tell', side, time: clock, load: 0, k: tell.plan.held ? ease(0, 0.09, tell.left) : 1 - ease(0, 0.16, tell.wait - tell.left) })
      if (string?.plan.soar && blade.pose) plunge(body, blade.pose.phase)
      bodyPose(body, { stuck: stuckIn, kneel: balance.broken ? balance.progress : null, spent: spent > 0 && spentFor ? clamp(spent / spentFor) : 0, rising: rising > 0 ? 1 - rising / riseFor : 0, tell: tell && perilous(tell.move) && !tell.art ? 1 - tell.left / tell.wait : 0, time })
      if (vault) tuck(body, 1 - ease(0.27, 0.42, vault.age), 2 * Math.PI * ease(0, 0.4, vault.age))
      if (reaction) {
        if (reaction.zone) {
          // A parry may have replaced the reaction inside blade.update().
          if (reaction.age === 0) reaction.shownAt = 0
          flinch(body, { ...reaction, age: impactAge(reaction), seated: balance.broken, scale: tell || string || rite ? 0.8 : 1,
            ground, clearance: motion.clearance, verticalSpeed: flight })
        } else impactPose(body, reaction)
      }
    }
    blade.afterPose(body, dt)
    if (owns()) book.update(dt, body, heading, energy)
  }
  // The weight drops once the blow has been read, and stays down.
  function collapse() {
    const t = dead.flat ? 1 : clamp((dead.age - 0.1) / 0.62)
    const weight = t * t * (3 - 2 * t)
    if (weight < 1) impactPose(body, { kind: 'heavy', age: 0.29 * weight, weight: 1 - weight })
    impactPose(body, { kind: 'ground', age: air.stage ? Math.min(air.age, 0.14) : 0.14 * weight, weight })
    lie(body, ease(dead.flat ? 0.08 : 0.5, dead.flat ? 0.5 : 1.05, dead.age))
  }

  const self = {
    pos, start, release, rebrief, take, jolt, tick, notice, teach, balance, air, blade, ground, girth, near,
    // called by the spell set
    face(a) { heading = a },
    rush(angle, distance, rate) {
      dash = distance / rate
      dashTo.angle = angle
      dashTo.speed = rate
    },
    halt() { dash = 0 },
    heal(n) { if (n > 0 && !dead) hp = Math.min(100, hp + n) },
    ward(seconds, ratio, reflect) {
      shieldTime = seconds
      shieldRatio = ratio
      mirror = !!reflect
    },
    breathe(n) { energy = clamp(energy + n, 0, 100) },
    unseal() {
      if (!body || !owns() || !book.form.active) return
      body = book.form.leave(body, pos, true)
      human = !beast()
    },
    get grounded() { return !flight },
    get art() { return art || tell?.art },
    // The contest is over the seal as it forms. A projectile that has
    // already left the hand keeps flying, as it would after a normal hit.
    intercept() {
      if (dead || !owns() || balance.broken || air.stage || vault || bound) return false
      if (!tell?.art && !(art && book.pose && book.pose.age < book.pose.windup)) return false
      drop()
      ward = false
      react('heavy', .62, w.roped() ? 0 : 3.4, bearing(player, pos))
      exposed = true
      wait = Math.max(wait, .78)
      shake(24)
      return true
    },

    shake,
    leaveRing,
    // Held still by a scene, or watching a beaten player: on guard, breathing.
    rest(dt, time) {
      drop()
      ward = cue = null
      stride.set(0, 0, 0)
      const yaw = bearing(pos, player), before = pos.clone(), floor = ground(pos.x, pos.z)
      heading = turn(heading, yaw, 4 * dt)
      // Caught in the air by the scene, they come down first. No blow in it.
      if (air.stage) air.reset()
      flight = pos.y > floor ? flight - dt * 26 : 0
      pos.y = Math.max(floor, pos.y + flight * dt)
      if (pos.y === floor) flight = 0
      pose(dt, time, before, heading, yaw, floor, 0, null, false)
    },
    parried,
    learn: (how) => brain.learn(how),
    forget,
    string: (sign) => brain.string(sign),
    // A blow that lands gives them back a part of their footing.
    steady: (n) => balance.restore(n),
    caught: (time) => brain.caught(time),
    // The full gauge pays for a melee sequence. Technique memory should
    // neither eat the input nor change when the player starts one.
    get openToSurge() {
      return !dead && !vault && !(shieldTime && (shieldRatio >= .8 || mirror))
    },
    bind(seconds, ultimate = false) {
      if (dead || (shieldTime && shieldRatio >= 0.8)) return false
      if (!ultimate) {
        const told = clock === struck.last
        if (expects()) {
          if (!told) w.sign(self, 'unmoved', {})
          return false
        }
        announce()
      }
      drop()
      bound = Math.max(bound, seconds)
      recoil.set(0, 0, 0)
      wait = Math.max(wait, seconds + 0.2)
      return true
    },
    launch(strike) {
      if (dead || bound || planted || !air.launch(strike, girth())) return false
      stagger = suffered = opened = 0
      followed = false
      recoil.set(0, 0, 0)
      return true
    },
    push(yaw, force) {
      recoil.copy(ahead(yaw)).multiplyScalar(force)
      pushed = 0.3
    },
    // Pushed aside by another body, or stopped by the edge of a contest.
    nudge: (yaw, n) => slide(yaw, n),
    wall(firm = true) {
      const speed = Math.hypot(recoil.x, recoil.z)
      recoil.multiplyScalar(-0.25)
      if (firm && speed > 3) shake(12)
      return speed
    },
    // Pressed against the edge of a contest for too long: out along the rope, and
    // face to face again. Never from their knees, nor out of a hold.
    slipAway() {
      if (dead || idle || bound || balance.broken || air.stage || flight || step) return false
      crowd.leave(self)
      suffered = 0
      side = -side
      leave(bearing(player, pos) + side * 1.2, 3, 0.34, 0.3)
      ward = human
      wardTime = 0.5
      w.sign(self, 'slip', {})
      return true
    },
    settle: (dt) => settle(dt, 9),
    interrupt: drop,
    calm(seconds) { wait = Math.max(wait, seconds) },
    collapse, chased,
    shift(delta) {
      pos.add(delta)
      air.shift(delta)
      goal?.add(delta)
      blade.shift()
    },
    set balanceMax(v) { balance.set(v) },
    get person() { return person },
    get name() { return book.form.bond && owns() ? book.form.bond.name : person?.name || 'Ombre' },
    get key() { return key },
    get body() { return body },
    get retreatSpeed() {
      if (step || flight || stagger || tell || string || dead || bound) return 0
      const yaw = bearing(player, pos)
      return Math.max(0, -stride.x * sin(yaw) - stride.z * cos(yaw))
    },
    get beast() { return beast() },
    get human() { return human },
    get temper() { return temper },
    // The turning point they went through, and the seconds since then.
    get half() { return shift },
    get halfAge() { return shift ? clock - shiftAt : Infinity },
    get skill() { return rank() },
    get hp() { return hp },
    set hp(v) { hp = v },
    get dead() { return !!dead },
    get deadFor() { return dead?.age ?? 0 },
    get out() { return !!dead?.out },
    get height() { return beast()?.factor ? beast().eye : 1.72 },
    get life() { return hp },
    get standing() { return !!body && !dead },
    get broken() { return balance.broken },
    // Seconds during which a technique will not interrupt them. While the rules weigh
    // the first one, impact after impact, it is still 0.
    get wary() { return doubt === false ? 0 : wary },
    get wariness() { return clamp(wary / suspicion) },
    // They have been followed into the air, and expect the next pursuit.
    get airwise() { return airwise },
    get vaulting() { return !!vault && !vault.wait },
    // Too heavy to be thrown up, unless something has already moved them.
    get liftable() { return air.ready && !planted && (!temper?.hide || self.open) },
    get heading() { return heading },
    get energy() { return energy },
    // Logs left, and how many they started with: both plates show them.
    get logs() { return logs },
    get quiver() { return quiver },
    get casual() { return !Object.keys(brief || {}).length },
    get staged() { return staged() },
    get weapon() { return armed ? weaponFor(key).name : '' },
    get shield() { return shieldTime },
    get bound() { return bound },
    get spent() { return spent > 0 },
    get open() { return spent > 0 || opened > 0 || stagger > 0 || balance.broken || bound > 0 },
    get guarding() { return ward && guards() },
    get poised() { return ward && guards() && blocked >= brain.patience },
    get attacking() { return !!(tell || string || rite || intent || cast()) },
    // The gesture of their school under way, and what answers it.
    get gesture() { return rite?.id ?? '' },
    get flaw() { return rite ? signatures[rite.id].flaw : '' },
    // What the screen may tell. A trick is no trick any more once it is explained:
    // that one stays silent until the player has fallen for it.
    get hint() { return rite && (rite.id !== 'ruse' || tricked) ? rite.id : '' },
    get winding() { return !!tell },
    get eta() { return eta() },
    get threat() {
      if (tell) return tell.threat
      return blade.pose && string && blade.pose.phase < 0.45 ? blade.pose.threat : ''
    },
    get progress() {
      const left = eta()
      if (left === Infinity) return 0
      const total = tell ? tell.wait + tell.eta : (blade.pose.base || blade.pose.duration) * 0.45 + (blade.pose.hold || 0) + 0.2
      return clamp(1 - left / total)
    },
    get action() { return rite ? signatures[rite.id].name : blade.pose ? blade.pose.name : labelTime ? label : '' },
    get distant() { return distant.has(key) },
    get plain() { return threats[self.threat]?.sign === '' },
    get kneeling() { return balance.broken ? balance.left / kneelTime : 0 },
  }
  return self
}
