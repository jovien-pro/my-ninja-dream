import { bondOf, earnBonds, mastery, remember } from './liberte.js'
import { levelOf, maxLevel } from '../rules.js'
import { apply } from '../state.js'
import { foeLevel, sheet, spoils, standard } from './growth.js'
import { plate, items as catalogue } from './gear.js'
import { guardianOf, thresholds } from './guardians.js'
import { fateOf, moves, roleOf, training } from './schools.js'
import { hazards, patterns } from './hazards.js'

// Everything the story adds to a duel: numbers, phases, rules of the great
// opponents, attacks on the ground, groups one after the other, meals, spoils.
// The duel itself belongs to src/duel.js and to src/saga/melee/.
//
//   const saga = battles({ save, book, duel, sim, rules, ports })
//   saga.start(foe, { done, people, hp, terms })
//                                      foe: an id of the book, the object itself, or up to three
//                                      people: their bodies, in the same order, when the world has them
//                                      terms: rules of a contest, handed to the duel as they are
//   saga.horde(plan, { done })     plan: { groups: [[foe, foe], …], together, lines, key }
//                                  both return false while another fight is going on
//   saga.update(dt)                every frame, before duel.update
//   saga.waiting                   true while a dialogue holds the duel still (duel.paused)
//   saga.status                    what the screen shows, null outside a fight
//   done(won, { fate, spoils, left, refused })   once the last picture is over
//                                  left: nobody won, refused: no room to start
//
// ports, all optional:
//   yaw()                    where the hero looks
//   person(foe, i, n)        { x, y, z, … } the body and the place of an opponent
//   scene(id, done)          plays a written dialogue, then calls done
//   caption(text)            a short sentence on screen
//   beat(strong)             a bell stroke      chakra(points)
//   seal(on)                 withholds one technique, or gives it back
//   news(type, data)         'level', 'phase', 'warn', 'strike', 'spoils'
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const quiet = new Proxy({}, { get: () => undefined })
const hush = 1.5 // seconds during which a new phase cannot be hurt
const meals = 3
const burst = 1.4 // seconds a strengthened technique lasts
const mercyStep = 0.1
const patience = 9 // seconds spent looking for a place to start
// Everybody but the great opponents. bulk makes the fight longer, fury is what a
// blow taken costs.
export const weights = {
  // At 1 a fight lasts what melee/ planned, about half a minute. Higher, and the
  // light blows no longer seem to do anything.
  wave: { bulk: 0.27, fury: 0.84 }, elite: { bulk: 1.4, fury: 0.6 }, ordinary: { bulk: 1, fury: 0.7 },
  // The very first opponents: from this share at level 1 to the whole at level `until`.
  first: { bulk: 0.8, fury: 0.6, until: 6 },
  // One, two or three at once: each is lighter and hits less hard. What decides is
  // how one fights: a riposte or a finishing blow counts more, and being hit in the
  // middle of one's own blow costs more.
  dealt: [1, 0.95, 1.1], suffered: [1, 0.57, 0.34], counter: [1, 3, 3], finish: [1, 2, 2], caught: [2, 1.9, 1.9],
  // Two or three sent once by a quest: what a blow taken costs, up to level 12, then
  // sliding to the second number at level 27, where they all know techniques of rank A.
  squad: [[1, 1], [0.75, 0.42], [0.8, 0.52]],
  // A technique they saw coming, thrown while they are wary (melee/foe.js). The one
  // that surprises keeps its whole strength.
  expected: 0.55,
  // What the blow of a companion is worth (`ally` when a fight starts).
  ally: 0.7,
}

// What a blow costs when n of them stand together, by their level.
export function suffered(n, level, waves = false) {
  if (waves || n < 2) return weights.suffered[n - 1]
  const [near, far] = weights.squad[n - 1]
  return near + (far - near) * clamp((level - 12) / 15, 0, 1)
}
// An opponent of the player's level is worth a player dressed for that level.
export const allowance = (level) => 1.12 + (0.28 * (Math.min(level, maxLevel) - 1)) / (maxLevel - 1)
export function foeSheet(level) {
  const s = standard(level), k = allowance(level)
  return { vie: s.vie * k, force: s.force * k, souffle: s.souffle * k, garde: s.garde * k }
}
const early = (what, level) => 1 - (1 - weights.first[what]) * clamp((weights.first.until - level) / (weights.first.until - 1), 0, 1)
export const ratio = (mine, theirs) => clamp(mine / Math.max(1, theirs), 0.4, 2.6)

export function battles({ save, book = { foes: {}, items: catalogue }, duel, sim, rules, ports = quiet, random = Math.random }) {
  let fight = null, author = null
  const pantry = () => ({ ...catalogue, ...book.items })
  const call = (name, ...args) => ports[name]?.(...args)
  const field = hazards({
    // The duel knows no author for what comes from the ground: this file does.
    hurt(power, h) {
      // Someone who is bound could do nothing about it.
      if (duel.rooted) return
      author = h.owner
      duel.hazard(power * (fight?.me.traits.has('silence') ? 0.65 : 1))
      author = null
    },
    dodged: (h) => signal('dodged', { foe: h.owner?.person }),
    news: (type, h) => call('news', type, h),
  })

  const entryOf = (person) => fight?.list.find((e) => e.person === person) || author || (fight?.list.length === 1 ? fight.list[0] : null)
  const standing = () => fight.list.filter((e) => !e.down)
  const barOf = (person) => {
    const own = duel.foes?.find((f) => f.person === person)
    return own ? own.hp : duel.enemy
  }

  function entry(foe, i, n, given) {
    const guard = guardianOf(foe), level = foeLevel(foe, save), first = guard?.phases[0]
    const learned = guard ? { role: roleOf(guard.trade), techniques: moves(first.arts, level, 'saga-' + guard.id) } : training(foe.school, level)
    const own = { role: learned.role, ...(learned.techniques && { techniques: learned.techniques }) }
    // Someone of the village keeps their own body, trade and techniques.
    const person = given ? (given.saga ? Object.assign(given, own) : given) : { id: 21 + i, name: foe.name, walker: true, saga: foe.id, ...own, ...call('person', foe, i, n) }
    const usual = weights[foe.wave ? 'wave' : foe.elite ? 'elite' : 'ordinary']
    return {
      foe, guard, level, person, stats: foeSheet(level), temper: first?.temper || foe.temper || learned.temper,
      bulk: guard?.bulk ?? foe.bulk ?? (foe.boss ? 3.2 : usual.bulk * early('bulk', level)), fury: guard?.fury ?? foe.fury ?? usual.fury * (foe.boss ? 1 : early('fury', level)),
      phase: 0, floors: guard ? [...thresholds(guard).slice(1), 0] : [0], rule: null, held: 0, turning: false, next: 6, turn: 0,
    }
  }
  // Read by melee/ when someone enters the duel.
  function foe(person) {
    const e = entryOf(person)
    if (!e) return null
    const skill = e.guard?.skill ?? e.foe.skill ?? clamp(0.36 + e.level * 0.009 + (e.foe.elite ? 0.13 : 0), 0.2, 0.8)
    const balance = e.guard?.balance ?? (e.foe.wave ? 55 : null)
    // Without a number of ours, melee/ lowers it by itself in a group.
    return { ...(balance && { balance }), skill, pace: e.guard?.phases[e.phase].pace ?? 1, ...(e.temper && { temper: e.temper }), ...(e.foe.logs != null && { logs: e.foe.logs }), ...(e.guard && { phase: false, passive: !!e.guard.phases[e.phase].quiet }) }
  }

  // ---- numbers -------------------------------------------------------------
  // A technique they saw coming (melee/ decides, and shows it): a great opponent says so.
  function recognise(e) {
    if (!e.guard?.read || !(fight.time > (e.quoted ?? 0))) return
    e.quoted = fight.time + 16
    call('caption', '« ' + e.guard.read + ' »')
  }
  function attack(damage, kind, person, { expected = false } = {}) {
    const e = entryOf(person)
    if (!e) return damage
    if (e.held > 0 || e.turning) return 0
    // The blow of a friend: worth the same whatever the hero wears, it spends none of
    // his bonuses, and the last point of life is always left to him.
    if (kind === 'ally') {
      const dealt = Math.min((damage * weights.ally) / e.bulk, Math.max(0, barOf(person) - e.floors[e.phase] - 1))
      fight.tally.helped = (fight.tally.helped || 0) + dealt
      return dealt
    }
    const { me } = fight, magic = kind === 'technique'
    let k = ratio(magic ? me.souffle : me.force, e.stats.garde) / e.bulk
    if (e.foe.read === kind) k *= .78
    if (!magic && fight.preciseUntil >= fight.time) {
      k *= 1.35
      fight.preciseUntil = -1
    }
    if (kind === 'counter' || (fight.answer > 0 && !magic)) {
      k *= 1 + me.riposte / 100
      fight.answer = 0
    }
    // A technique often lands in several pieces: a bonus covers all of them.
    if (magic) {
      if (me.traits.has('premier') && fight.time <= (fight.first ??= fight.time + burst)) k *= 1.5
      if (fight.charged) {
        fight.charged = false
        fight.surge = fight.time + burst
      }
      if (fight.time <= fight.surge) k *= 1.35
    }
    if (me.traits.has('appetit')) k *= 1 + 0.15 * clamp(fight.time / 60, 0, 1)
    if (me.traits.has('elan-de-trois') && kind === 'heavy') k *= 1.25
    if (expected) {
      recognise(e)
      k *= weights.expected
    }
    if (e.rule) k *= e.rule.weigh(kind)
    else k *= weights.dealt[fight.crew - 1] * (weights[kind]?.[fight.crew - 1] ?? 1)
    // One great blow never skips a movement of the duel.
    const bar = barOf(person), room = Math.max(0, bar - e.floors[e.phase]), dealt = Math.min(damage * k, e.guard ? room : Infinity)
    if (e.guard && dealt >= room && e.phase < e.guard.phases.length - 1) e.turning = true
    fight.tally.dealt += dealt
    return dealt
  }
  function defense(loss, hp, person, { caught = false } = {}) {
    if (!fight) return loss
    const e = entryOf(person) || standing()[0] || fight.list[0], { me } = fight
    let k = (ratio(e.stats.force, me.garde) * fight.normal) / me.vie
    k *= e.fury * fight.mercy
    // A great opponent says for himself what striking into his blow costs.
    if (e.guard) k *= caught ? e.guard.caught ?? 1 : 1
    else k *= suffered(fight.crew, e.level, fight.groups.length > 0) * (caught ? weights.caught[fight.crew - 1] : 1)
    if (me.traits.has('socle') && hp < 34) k *= 0.8
    let lost = loss * k
    if (lost >= hp && me.traits.has('lueur') && !fight.spared) {
      fight.spared = true
      lost = Math.max(0, hp - 1)
      call('caption', 'Dernière lueur')
    }
    fight.tally.lost += Math.min(lost, hp)
    return lost
  }

  // ---- signals -------------------------------------------------------------
  function signal(name, data = {}) {
    if (!fight) return
    if (name === 'parry' || name === 'evade' || name === 'dodged') {
      fight.answer = 2.2
      fight.tally[name === 'parry' ? 'parries' : 'dodges']++
      if (fight.me.traits.has('quart-de-tour')) fight.charged = true
    }
    if (name === 'hit' && data.damage > 0 && fight.sample) {
      const key = data.kind
      fight.sample[key] = (fight.sample[key] || 0) + data.damage
    }
    if (name === 'hit' && fight.me.rupture) {
      const own = duel.foes?.find((f) => f.person === data.foe)
      const bonus = ((data.damage || 8) * fight.me.rupture) / 100
      if (own?.balance && !own.balance.broken) duel.setBalance({ value: Math.max(0, own.balance.value - bonus) }, data.foe)
    }
    const e = entryOf(data.foe)
    e?.rule?.on?.(name, data)
    if (name === 'break' && e) {
      field.clear(e)
      if (fight.me.traits.has('maree')) duel.heal?.(4)
    }
    if (name === 'finish') {
      if (data.won === false) fight.verdict = false
      fallen(data)
    }
  }
  const leave = ['break', 'parry', 'evade', 'hit', 'taken', 'finish'].map((name) => rules?.on(name, (data) => signal(name, data)))
  // The verdict falls inside the duel, and its last picture hides it from update().
  leave.push(duel.watch?.((name, d) => fight && !fight.opening && name === 'result' && (fight.verdict = d.won)))
  leave.push(rules?.use('saga', { get active() { return !!fight }, attack, defense, foe }))

  // ---- great opponents -----------------------------------------------------
  function ruleFor(e) {
    if (!e.guard?.rule) return null
    const ctx = {
      get phase() { return e.phase },
      random, field,
      cast: (name, options) => cast(e, name, options),
      say: (text) => call('caption', text),
      beat: (strong) => call('beat', strong),
      seal: (on) => call('seal', on),
      chakra: (points) => points && call('chakra', points),
    }
    return e.guard.rule(ctx)
  }
  const foeSpot = (e) => duel.foes?.find((f) => f.person === e.person)?.position || duel.position
  function cast(e, name, options = {}) {
    const spot = foeSpot(e)
    if (spot && patterns[name]) field.by(e, () => patterns[name]({ field, hero: sim.p, foe: spot, random, style: e.guard?.phases[e.phase].style || styles[e.guard?.id], ...options }))
  }
  // Timers stop, no blow lands and nobody leaves their guard while people talk.
  function hold(on) {
    fight.scene = on
    duel.paused = on
  }
  function turn(e) {
    e.turning = false
    e.held = hush
    e.phase++
    const phase = e.guard.phases[e.phase]
    e.temper = phase.temper || e.temper
    const half = e.phase === Math.ceil(e.guard.phases.length / 2) && e.foe.half
    field.clear(e)
    const mine = fight
    const go = () => {
      if (fight !== mine) return
      hold(false)
      duel.teach?.(moves(phase.arts, e.level, 'saga-' + e.guard.id), e.person, { now: true })
      // Temper, pace and calm of the new movement: melee/ reads foe() again.
      duel.brief?.(e.person)
      duel.setBalance?.({ value: e.guard.balance, max: e.guard.balance }, e.person)
      // A breath for the player too: the next movement is learned standing up.
      duel.heal?.(e.foe.boss === false ? 0 : 22)
      e.rule?.enter?.(e.phase)
      e.next = 3.5
      if (!phase.quiet) cast(e, 'anneau', { warn: 1.05, power: 8 })
      call('news', 'phase', { foe: e.foe, phase: e.phase, name: phase.name })
    }
    half ? talk(half, go) : go()
  }
  function talk(id, then) {
    if (!ports.scene) return then()
    hold(true)
    ports.scene(id, then)
  }
  function lead(e, dt) {
    e.held = Math.max(0, e.held - dt)
    if (e.turning) return turn(e)
    // In a group the scene comes with the first of them at half, and only while they
    // are all standing: nobody talks to somebody who already lies on the ground.
    if (!e.guard && e.foe.half && !e.told && fight.list.some((x) => x.down || barOf(x.person) <= 50)) {
      e.told = true
      if (fight.list.some((x) => x.down)) return
      const mine = fight
      return talk(e.foe.half, () => fight === mine && hold(false))
    }
    e.rule?.update?.(dt)
    const phase = e.guard?.phases[e.phase], own = duel.foes?.find((f) => f.person === e.person)
    if (phase?.quiet) duel.fighters?.find((f) => f.person === e.person)?.calm?.(1)
    if (!phase?.patterns.length || own?.balance?.broken || field.list.some((h) => h.shape === 'flood')) return
    // Nothing is announced under someone who cannot move.
    if (duel.rooted) e.next = Math.max(e.next, 0.5)
    if ((e.next -= dt) > 0) return
    const name = phase.patterns[e.turn++ % phase.patterns.length]
    e.next = phase.every * (0.9 + 0.2 * random())
    cast(e, name, { ...(phase.double && name === 'anneau' && { n: 2 }) })
  }

  // ---- one fight -----------------------------------------------------------
  const nameOf = (foe) => foe.id || foe.person || foe.name
  function open(list, options) {
    const meal = save.flags.repas ? plate(pantry()[save.flags.repas]) : null, me = sheet(save, pantry())
    for (const key of ['vie', 'force', 'souffle', 'garde']) me[key] += meal?.[key] || 0
    const { level } = levelOf(save.xp), key = options.key || list.map((e) => nameOf(e.foe)).join('+')
    const falls = save.flags['revers.' + key] || 0
    fight = {
      together: list.length, reserve: [], groups: [], crew: 1, ...options, key, list: [], me, meal, level, normal: standard(level).vie * allowance(level),
      mercy: Math.max(0.6, 1 - mercyStep * falls), answer: 0, charged: false, surge: -1, spared: false, eaten: 0, rest: 0, scene: false,
      sample: list.some(e => e.foe.id === 'liberte.kori') ? {} : null, preciseUntil: -1,
      resonance: {
        precision: mastery(save, 'precision'), affinity: save.affinity,
        bond: id => bondOf(save.bonds, id),
        reward(kind, text) {
          if (!fight) return
          fight.tally[kind] = (fight.tally[kind] || 0) + 1
          if (kind === 'perfect') {
            fight.preciseUntil = fight.time + 1.5
            call('chakra', 12)
          }
          call('caption', text)
        },
      },
      beaten: [], tally: { dealt: 0, lost: 0, parries: 0, dodges: 0 }, time: 0, group: 0, verdict: null, opening: { list, hp: options.hp ?? 100, left: patience, wait: 0 },
    }
    enter()
    return true
  }
  // The duel refuses a place too narrow or a hero in the air. The fight then
  // waits for better ground instead of leaving the story without an answer.
  function enter() {
    const { list, hp } = fight.opening
    if (sim.grounded === false) return
    const people = list.map((e) => e.person)
    fight.list.push(...list)
    if (!duel.toggle(call('yaw') ?? 0, people.length > 1 ? people : people[0], { hp, terms: fight.terms, resonance: fight.resonance, ...(fight.ally && { ally: fight.ally }) })) {
      fight.list.length -= list.length
      fight.opening.wait = 0.5
      return
    }
    fight.opening = null
    fight.verdict = null
    delete save.flags.repas
    // Whoever found no room comes in later, like a reinforcement.
    const inside = duel.foes ? list.filter((e) => duel.foes.some((f) => f.person === e.person)) : list
    for (const e of list) if (!inside.includes(e)) {
      fight.list.splice(fight.list.indexOf(e), 1)
      fight.reserve.unshift(e)
    }
    inside.forEach(arrive)
  }
  function arrive(e) {
    // The most who stood together: the last one of a group stays as light.
    fight.crew = clamp(standing().length, fight.crew, 3)
    e.rule = ruleFor(e)
    e.rule?.enter?.(0)
    if (e.guard) call('news', 'phase', { foe: e.foe, phase: 0, name: e.guard.phases[0].name })
  }
  function start(target, options = {}) {
    if (fight) return false
    const list = [].concat(target).slice(0, 3).map((f) => {
      const foe = typeof f === 'string' ? book.foes[f] : f
      if (!foe) throw new Error('Adversaire inconnu : ' + f)
      return foe
    })
    return open(list.map((foe, i) => entry(foe, i, list.length, options.people?.[i])), options)
  }
  // Groups share one duel when someone can join it, so health is never reset.
  function horde(plan, options = {}) {
    if (fight || !plan.groups.length) return false
    const together = Math.min(3, plan.together || 3)
    const waves = plan.groups.map((group) => group.map((f) => ({ wave: true, ...(typeof f === 'string' ? book.foes[f] : f) })))
    const list = waves[0].slice(0, together).map((f, i, all) => entry(f, i, all.length))
    return open(list, { ...options, key: plan.key || nameOf(waves[0][0]), groups: waves, together, lines: plan.lines || [], reserve: waves[0].slice(together) })
  }
  // The reserve holds foes, or entries that were refused once already.
  const ready = (f) => (f.stats && f.person ? f : entry(f, fight.serial = (fight.serial || 3) + 1, fight.together))
  function join(f) {
    const e = ready(f)
    fight.list.push(e)
    if (duel.join?.(e.person)) {
      arrive(e)
      return true
    }
    fight.list.pop()
    return false
  }
  // Called for each opponent who stops fighting, before the duel concludes.
  function fallen({ foe: person, won = true }) {
    const e = fight.list.find((x) => x.person === person) || (fight.list.length === 1 ? fight.list[0] : null)
    if (!won || !e || e.down) return
    e.down = true
    fight.beaten.push(e)
    field.clear(e)
    if (fight.me.traits.has('maree')) duel.heal?.(e.foe.wave ? 6 : 14)
    // Someone is still up: the next one walks in after a breath.
    if (standing().length) return void (fight.pause = 1.4)
    if (!fight.reserve.length) advance()
    fill()
    // If nobody could come in, this is the life the next duel starts with.
    fight.hp = duel.hp
  }
  // The next group, once nobody is left of this one.
  function advance() {
    if (fight.group + 1 >= fight.groups.length) return false
    fight.group++
    if (fight.lines?.[fight.group]) call('caption', fight.lines[fight.group])
    duel.heal?.(10)
    fight.reserve = [...fight.groups[fight.group]]
    return true
  }
  function fill() {
    while (fight.reserve.length && standing().length < fight.together && join(fight.reserve[0])) fight.reserve.shift()
  }
  // The duel closed although people were still waiting for their turn.
  function resume() {
    const list = fight.reserve.splice(0, fight.together).map(ready)
    fight.opening = { list, hp: Math.max(1, fight.hp), left: patience, wait: 0.4 }
  }
  // A dish eaten beforehand waits for the moment it is needed.
  function digest() {
    const { soin = 0, haleine = 0 } = fight.meal
    fight.meal = null
    if (!soin && !haleine) return
    duel.heal?.(soin)
    call('chakra', haleine)
    call('caption', 'Ton repas te redonne des forces')
  }
  function quit(mark) {
    const f = fight
    fight = null
    duel.paused = false
    field.clear()
    call('seal', false)
    f.done?.(false, { ...mark, tally: f.tally, time: f.time })
  }
  function settle(won) {
    const f = fight, up = standing()
    duel.paused = false
    fight = null
    field.clear()
    call('seal', false)
    if (f.sample) remember(save, won, f.sample)
    if (!won) {
      save.flags['revers.' + f.key] = Math.min(4, (save.flags['revers.' + f.key] || 0) + 1)
      return f.done?.(false, { tally: f.tally, time: f.time })
    }
    const unlocked = earnBonds(save, f.terms?.squad)
    delete save.flags['revers.' + f.key]
    // The same opponent teaches less each time, and never nothing.
    const again = save.flags['duel.' + f.key] || 0, worth = [1, 0.55, 0.3][again] ?? 0.2
    save.flags['duel.' + f.key] = again + 1
    const gain = { xp: 0, money: 0 }
    // Holding out against someone is worth half of beating them.
    for (const e of [...f.beaten, ...up]) {
      const s = spoils(e.foe.boss || e.guard ? { ...e.foe, boss: true } : e.foe, e.level, save, pantry()), share = e.down ? worth : worth / 2
      gain.xp += s.xp * share
      gain.money += s.money * share
    }
    gain.xp = Math.max(5, Math.round(gain.xp / 5) * 5)
    gain.money = Math.round(gain.money)
    const before = levelOf(save.xp).level
    apply(save, { xp: gain.xp, money: gain.money })
    const after = levelOf(save.xp).level, last = f.beaten.at(-1)
    // What becomes of them follows their name, unless it is written as a whole sentence.
    const told = !last || last.guard ? '' : fateOf(last.foe, Math.floor(random() * 97)), fate = !told || /^\p{Lu}/u.test(told) ? told : last.foe.name + ' ' + told + '.'
    call('news', 'spoils', { ...gain, fate: unlocked.length ? 'Duo débloqué avec ' + unlocked.join(' et ') + ' ! Lance une technique offensive.' : fate })
    if (after > before) call('news', 'level', { level: after, points: after - before })
    f.done?.(true, { fate, spoils: gain, tally: f.tally, time: f.time })
  }

  return {
    start, horde, attack, defense, foe, field,
    update(dt) {
      if (!fight || fight.scene) return
      if (fight.opening) {
        if ((fight.opening.left -= dt) <= 0) return fight.beaten.length ? settle(true) : quit({ left: true, refused: true })
        return (fight.opening.wait -= dt) > 0 ? undefined : enter()
      }
      // The verdict is known at once; the story goes on after the last picture.
      if (duel.result) {
        fight.verdict = duel.result === 'win'
        return
      }
      if (!duel.active) {
        const all = !standing().length
        if (fight.verdict === false) return settle(false)
        if (all && (fight.reserve.length || advance())) return resume()
        // Left on purpose or walked away: nobody won, nothing is counted.
        return fight.verdict || all ? settle(true) : quit({ left: true })
      }
      fight.hp = duel.hp
      fight.time += dt
      fight.answer = Math.max(0, fight.answer - dt)
      fight.rest = Math.max(0, fight.rest - dt)
      if (fight.meal && duel.hp > 0 && duel.hp < 50) digest()
      for (const e of [...fight.list]) if (!e.down) {
        lead(e, dt)
        if (!fight || fight.scene) return
      }
      if (fight.reserve.length && (fight.pause = (fight.pause || 0) - dt) <= 0) {
        fight.pause = 0.6
        fill()
      }
      field.update(dt, { x: sim.p.x, y: sim.p.y, z: sim.p.z, floor: sim.grounded ? sim.p.y : sim.floor?.(sim.p.x, sim.p.z, 0.3, sim.p.y) ?? 0, evading: !!sim.evading })
    },
    // A meal: at once during a duel, otherwise kept for the next one.
    eat(id) {
      const item = pantry()[id], dish = plate(item)
      if (item?.kind !== 'food' || !save.items[id]) return 'Tu n’en as plus'
      if (fight) {
        if (fight.eaten >= meals) return 'Tu ne peux plus rien avaler'
        if (fight.rest > 0) return 'Finis d’abord ta bouchée'
        fight.eaten++
        fight.rest = 5
        duel.heal?.(dish.soin || 0)
        for (const key of ['force', 'souffle', 'garde']) fight.me[key] += dish[key] || 0
      } else {
        if (save.flags.repas) return 'Tu as déjà mangé'
        save.flags.repas = id
      }
      if (fight) call('chakra', dish.haleine || 0)
      if (--save.items[id] <= 0) delete save.items[id]
      return ''
    },
    stop() {
      if (fight) quit({ left: true })
    },
    // Another save opens: this one must stop listening to the duel.
    dispose() {
      this.stop()
      for (const off of leave) off?.()
    },
    shift: (dx, dz) => field.shift(dx, dz),
    get active() { return !!fight },
    get waiting() { return !!fight?.scene },
    get status() {
      if (!fight || fight.opening) return null
      // Among several, the one with a rule is the one to read.
      const { me, list, tally, time, eaten } = fight, up = standing(), lead = up.find((e) => e.guard) || up.find((e) => e.person === duel.person) || up[0] || list.at(-1), { guard, rule } = lead
      return {
        name: lead.foe.name, level: lead.level, gap: lead.level - fight.level,
        health: { value: Math.ceil((duel.hp / 100) * me.vie), max: Math.round(me.vie) },
        // The opponent's bar, in the same unit as the player's.
        bar: { value: Math.ceil((barOf(lead.person) / 100) * lead.stats.vie * lead.bulk), max: Math.round(lead.stats.vie * lead.bulk) },
        phase: guard ? { index: lead.phase, count: guard.phases.length, name: guard.phases[lead.phase].name, marks: lead.floors.slice(0, -1) } : null,
        // Seconds during which they expect a technique (melee/).
        wary: duel.foes?.find((f) => f.person === lead.person)?.wary || 0,
        gauge: rule?.gauge || null, hint: rule?.hint || '', shut: !!rule?.shut, pulse: rule?.pulse ?? 0,
        group: fight.groups.length ? { index: fight.group, count: fight.groups.length, left: up.length + fight.reserve.length } : null,
        meals: meals - eaten, tally, time,
      }
    },
  }
}
const styles = { genjiro: 'steel', isao: 'chakra', kanbei: 'water', gora: 'earth', tsubame: 'wind', passeur: 'shadow', accordeur: 'chakra', kuzuri: 'water', ikue: 'lava' }
