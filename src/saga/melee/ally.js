import { V, clamp, sin, cos } from '../../geo.js'
import { createFighter } from '../../playable.js'
import { shinobi } from '../../shinobi.js'
import { createLocalRival } from '../../localRivals.js'
import { ease } from '../../strikeMotion.js'
import { barge } from './poses.js'
import { supportArt } from './supportArt.js'
import { ahead, bearing, chest, footing, planar, wrap } from './space.js'

// Somebody who lends a hand. They wait on the far side of the fight, where the lens
// sees them and where they hide nobody, and come in for one blow now and then: best
// of all to stop an attack meant for the hero, at the last moment. Nobody aims at
// them, they have no life to lose, and the last blow is never theirs. What they do
// never counts as something the player did, and never cuts what the player is doing.
const run = { least: 7.5, most: 15, spring: 0.17 } // metres a second, and the time to crouch
const early = 0.05 // the shoulder arrives this long before the blow it stops
const hold = 0.5, back = 0.42
export const manners = {
  every: [12, 15], damage: 10,
  lines: {
    start: ['Je reste au bord. Le milieu est à toi.'],
    stop: ['Je passe devant !', 'Trop lent !', 'Celle-là, elle est pour moi.'],
    strike: ['Je passe devant !', 'Et par ici, tu surveilles ?'],
    join: ['Continue, je le tiens !', 'Ensemble !'],
    // The player was faster: they had called out for nothing.
    late: ['Ah. Tu l’avais.', 'Bon. J’ai couru pour rien.', 'Je n’ai rien dit.'],
    win: ['Je n’ai presque rien fait. Presque.'],
  },
}

export function ally(w) {
  const { light, sim, fx, audio, sight, hero, crowd, random } = w
  const recruited = w.slot >= 0
  const flank = recruited ? (w.slot ? 0.62 : -0.62) : 0
  const player = sim.p, pos = V(), stride = V(), goal = V(), from = V(), middle = V()
  let body = null, person = null, art = null, every, damage, lines, duo = false
  let mode, age, wait, breath, calm, heading, flight, foe, stopped, struck, yaw, speed, caught, look, walking, said, sayFor, told, turnTo, resting, joining, owed
  const feet = footing({ sim, trace: w.trace, pos, beast: () => null, scale: () => body?.scale ?? 1, allowed: (x, z) => w.allowed(pos, x, z) })
  const { ground, advance, slide } = feet
  const between = ([a, b]) => a + (b - a) * random()

  // -------------------------------------------------------------- the place
  // Beyond the fight, seen from the lens: in the gap between the two who face each
  // other. Without a lens, beside it.
  function spot(offset, q) {
    const foes = w.foes(), n = foes.length || 1
    middle.copy(player)
    for (const f of foes) middle.addScaledVector(f.pos, 1 / n)
    middle.multiplyScalar(0.5).setY(player.y)
    let wide = 0
    for (const f of foes) wide = Math.max(wide, planar(middle, f.pos))
    const away = (crowd.eye ? bearing(crowd.eye, middle) : (crowd.front ?? 0) + 1.6) + offset + flank
    return q.copy(middle).addScaledVector(ahead(away), clamp(2.2 + wide, 3, 5.2))
  }
  // How much of somebody standing there is lost behind another body, seen from the lens.
  function veiled(q) {
    const { eye } = crowd
    if (!eye) return 0
    let most = 0
    const far = planar(eye, q), x = (q.x - eye.x) / far, z = (q.z - eye.z) / far
    for (const b of [player, ...w.foes().map((f) => f.pos)]) {
      const u = b.x - eye.x, v = b.z - eye.z, on = u * x + v * z
      // The same width covers more of what stands farther behind.
      if (on > 0.4 && on < far) most = Math.max(most, clamp(1 - Math.abs(u * z - v * x) * (far / on) / 0.95))
    }
    return most
  }
  const place = V()
  function choose(near = true) {
    let best = Infinity, found = null
    for (const offset of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.15, -1.15]) {
      spot(offset, place)
      const y = sim.floor(place.x, place.z, 0.4, player.y)
      if (Math.abs(y - player.y) > 1.1 || !w.allowed(pos, place.x, place.z)) continue
      let cost = 0.9 * Math.abs(offset) + (near ? 0.22 * planar(pos, place) : 0)
      for (const other of w.friends) if (other.pos !== pos) cost += 3 * clamp(1.7 - planar(other.pos, place))
      for (const f of w.foes()) cost += 2 * clamp(1.7 - planar(f.pos, place))
      if (recruited && w.target() && !sight.clear(place, w.target().pos)) cost += 5
      cost += 3 * clamp(2.2 - planar(player, place)) + 1.6 * veiled(place)
      if (cost >= best) continue
      best = cost
      found = (found ?? V()).copy(place).setY(y)
    }
    return found
  }

  // ------------------------------------------------------------ start and end
  function start(who, seat) {
    person = who.person ?? who
    every = [who.every ?? manners.every].flat()
    if (every.length < 2) every = [every[0], every[0]]
    damage = who.damage ?? manners.damage
    lines = { ...manners.lines, ...(Array.isArray(who.lines) ? { stop: who.lines, strike: who.lines } : who.lines) }
    for (const key of Object.keys(lines)) if (typeof lines[key] === 'string') lines[key] = [lines[key]]
    body = w.figure ? w.figure(person) :
      person.character === 'naruto' ? shinobi(light.actors, light.celMat, 'teen') :
      person.character ? createFighter(light.actors, light.celMat, person) : createLocalRival(light, person)
    if (recruited) {
      body.root.name = person.name
      art = supportArt(w.scene, who, body, player)
    }
    body.setDrawn?.(false)
    // Where they already stand, when it is a place to watch from.
    const there = Number.isFinite(person.x) && planar(person, player) < 9 && planar(person, player) > 2.4 && Math.abs(person.y - player.y) < 1.2 && w.foes().every((f) => planar(f.pos, person) > 1.4)
    pos.copy(there ? person : seat ?? choose(false) ?? spot(0, place))
    pos.y = sim.floor(pos.x, pos.z, 0.33, there ? person.y : player.y)
    goal.copy(pos)
    heading = bearing(pos, player)
    body.reset(heading)
    body.root.position.copy(pos)
    body.root.visible = true
    mode = 'watch'
    age = breath = calm = flight = caught = look = sayFor = speed = 0
    // The first time comes sooner: the player has to know what to expect.
    wait = recruited ? 0.48 + 2.25 * w.slot : every[0] * 0.55
    walking = struck = stopped = resting = joining = owed = false
    foe = null
    said = ''
    // Said once in a fight: another one each time it is played. The others follow
    // their order, because the first of them may answer the scene before.
    told = Object.fromEntries(['start', 'win'].map((k) => [k, Math.floor(random() * (lines[k]?.length || 1))]))
    stride.set(0, 0, 0)
  }
  function release() {
    art?.dispose()
    if (body?.dispose) body.dispose()
    else if (body) {
      body.root.removeFromParent()
      body.root.traverse((node) => node.geometry?.dispose())
    }
    art = body = person = foe = null
  }
  // One line of each kind after the other, never the same twice in a row.
  function say(kind, seconds = 1.7) {
    const list = lines[kind]
    if (!list?.length) return
    const n = told[kind] ?? 0
    told[kind] = n + 1
    said = list[n % list.length]
    sayFor = seconds
    w.sign('ally', { kind, line: said })
  }

  // ------------------------------------------------------------------ the blow
  const reach = (f) => 0.98 + f.girth()
  // Where the shoulder lands: on the side of the hero when there is room, so that it
  // really comes between the two, and so that the lens sees it.
  const mark = V()
  function aim(f) {
    const a = bearing(f.pos, pos), room = clamp((planar(player, f.pos) - 1.2) / 0.5)
    // Joining in: never from the hero's own side, so that the push keeps them together.
    if (joining) {
      const b = bearing(f.pos, player), turn = wrap(a - b), off = Math.max(1.75, Math.abs(turn)) * (turn < 0 ? -1 : 1)
      return mark.copy(f.pos).addScaledVector(ahead(b + off), reach(f))
    }
    const side = clamp(wrap(bearing(f.pos, player) - a), -1.9, 1.9)
    // The last step goes straight at them.
    const near = clamp((planar(pos, f.pos) - reach(f)) / 0.9)
    return mark.copy(f.pos).addScaledVector(ahead(a + 0.8 * side * room * near), reach(f))
  }
  const free = (f) => f.standing && !f.broken && !f.air.stage && !f.bound && Math.abs(f.pos.y - pos.y) < 0.8
  // Nobody else in the way, nor the hero.
  function open(f) {
    const to = aim(f), yaw = bearing(pos, to), d = planar(pos, to)
    for (const q of [player, ...w.foes().filter((x) => x !== f).map((x) => x.pos)]) {
      const x = q.x - pos.x, z = q.z - pos.z, on = -x * sin(yaw) - z * cos(yaw), aside = Math.abs(x * cos(yaw) - z * sin(yaw))
      if (on > 0 && on < d + 0.2 && aside < 0.62) return false
    }
    return sight.clear(pos, f.pos)
  }
  function seek() {
    if (wait > 0 || breath > 0 || w.busy()) return
    if (art) return support()
    if (!hero.fair) return
    const list = w.foes().filter(free)
    // Someone who parries well does not need a shield.
    const needed = !hero.slipping && (!hero.guarding || w.life() < 35)
    if (needed)
      for (const f of list) {
        if (!f.threat || f.threat === 'help') continue
        const d = planar(pos, aim(f)), left = f.eta - early - run.spring
        if (d > 7 || left < d / run.most || left > Math.max(0.12, d / run.least)) continue
        if (open(f)) return leap(f, 'stop')
      }
    // The player has not stopped hitting: one blow with them, from the other side.
    if (wait < every[0] - every[1] && w.stringing()) {
      joining = true
      const f = list.filter((x) => planar(pos, x.pos) < 6.5).sort((a, b) => planar(player, a.pos) - planar(player, b.pos)).find(open)
      if (f) return leap(f, 'join')
      joining = false
    }
    // Nothing to stop for too long: one blow of their own, when nobody strikes.
    if (wait > 0.5 * (every[0] - every[1]) || calm < 0.7) return
    const f = list.filter((x) => !x.attacking && planar(pos, x.pos) < 6.5).sort((a, b) => planar(pos, a.pos) - planar(pos, b.pos)).find(open)
    if (f) leap(f, 'strike')
  }

  // Recruits act on their own clock. Cover the hero's exposed flank first,
  // then the current target. Never interrupt a launch or a finishing window.
  const available = (f) => f.standing && f.hp > 1 && !f.broken && !f.air.stage && !f.bound &&
    Math.abs(f.pos.y - pos.y) < 2.4 && planar(pos, f.pos) < 14 + f.girth() && sight.clear(pos, f.pos)
  function support() {
    if (!w.ready() || flight) return
    const list = w.foes().filter(available)
    const danger = list.filter((f) => f.threat && f.threat !== 'help').sort((a, b) => a.eta - b.eta)
    const target = danger[0] ?? list.find((f) => f === w.target()) ?? list[0]
    if (!target) return
    leap(target, 'strike')
    art.begin(from, target)
    said = art.technique || lines.strike?.[0] || ''
    sayFor = 1.8
    w.sign('ally', { kind: 'strike', line: said })
  }
  function cast(dt, time) {
    heading = turn(heading, bearing(pos, foe.pos), 14 * dt)
    if (!available(foe) || w.busy()) {
      mode = 'watch'
      breath = 0.45
      sayFor = 0
      return
    }
    if (mode === 'crouch') {
      if (age < art.prepare) return
      mode = 'cast'
      age = 0
      audio.swing()
    }
    // Close the distance on foot for a rush, without crossing another fighter
    // or a wall. The chakra trail bridges the last stretch if they dodge.
    if (art.dash && open(foe)) {
      const step = Math.min(art.speed * dt, Math.max(0, planar(pos, foe.pos) - reach(foe)))
      if (step > 0.01) {
        slide(heading, step)
        fx.trail(pos, time, 1)
      }
    }
    if (age < art.duration) return
    const answer = foe.jolt({
      damage: duo ? damage + (art.style === 'force' ? 8 : 5) : damage, yaw: heading,
      seconds: art.stun + (duo && art.style === 'rush' ? .4 : 0),
      bind: duo && art.bind ? art.bind + .7 : art.bind,
      force: w.roped() ? 0 : w.stringing() ? Math.min(1, art.force) : art.force,
    })
    mode = 'hold'
    speed = age = 0
    struck = !!answer
    if (!answer) {
      sayFor = 0
      breath = 0.35
      return
    }
    wait = between(every)
    const life = w.life()
    if (art.style === 'heal') w.heal(duo ? 9 : 4)
    if (duo) answer.combined = true
    answer.healed = w.life() - life
    art.land(foe)
    sayFor = 1.05
    w.effect(chest(foe.pos, 1.1), ahead(heading), art.style === 'force' ? 'heavy' : 'light', false)
    crowd.awe(0.35)
    w.assist(foe, answer)
  }
  function leap(f, kind) {
    duo = false
    foe = f
    mode = 'crouch'
    age = 0
    stopped = kind === 'stop'
    joining = kind === 'join'
    struck = false
    from.copy(pos)
    stride.set(0, 0, 0)
    // A blow of their own may be given up on the way: nothing is said before it lands.
    if (stopped) say('stop')
  }
  // Too late, or no longer useful: the feet brake, nobody is touched.
  function give() {
    mode = 'brake'
    age = 0
    joining = false
    speed = Math.min(speed, 7)
    // A breath, but what they owe the player is not forgotten.
    breath = 2
    if (stopped) say('late', 1.5)
  }
  function touch() {
    mode = 'hold'
    age = 0
    struck = true
    speed = 3.4
    yaw = heading = bearing(pos, foe.pos)
    const answer = foe.jolt({ damage, yaw, force: joining ? 2.4 : 8.4, seconds: 0.72 })
    const joined = joining
    joining = false
    // It slid off somebody who could not be touched: it does not count.
    if (!answer) return void (breath = 1.5)
    wait = every[0]
    const q = chest(foe.pos, 1.18).addScaledVector(ahead(yaw), -0.3)
    // The player's own rhythm is theirs: no long stop of the picture in the middle of it.
    w.effect(q, ahead(yaw), joined ? 'light' : 'heavy', false)
    crowd.awe(0.7)
    // `first` is for the first shock of the fight, whatever it was. After a call it
    // waits a little: both have to be read.
    const once = lines.first?.length && !told.first
    if (once && !stopped) say('first')
    else if (!stopped) say(joined ? 'join' : 'strike')
    owed = once && stopped
    w.assist(foe, answer)
  }

  // --------------------------------------------------------------------- time
  const turn = (a, b, most) => a + clamp(wrap(b - a), -most, most)
  function tick(dt, time) {
    if (!body) return
    calm = w.stringing() ? 0 : calm + dt
    age += dt
    wait -= dt
    breath -= dt
    sayFor = Math.max(0, sayFor - dt)
    const before = pos.clone(), old = heading
    if (mode === 'watch') {
      seek()
      if (mode === 'watch') stroll(dt)
    } else if (art && (mode === 'crouch' || mode === 'cast')) {
      cast(dt, time)
    } else if (mode === 'crouch') {
      heading = turn(heading, bearing(pos, foe.pos), 14 * dt)
      // A start nobody has seen yet is dropped without a word.
      if (!stopped && (!free(foe) || (!joining && w.stringing()))) {
        mode = 'watch'
        joining = false
        breath = 1
      } else if (!free(foe)) give()
      else if (age >= run.spring) {
        mode = 'run'
        if (!stopped) w.sign('ally', { kind: 'strike', line: '' })
        audio.swing()
      }
    } else if (mode === 'run') {
      const to = aim(foe), d = Math.max(planar(pos, foe.pos) - reach(foe), planar(pos, to)), left = foe.eta
      heading = turn(heading, bearing(pos, d > 0.25 ? to : foe.pos), 16 * dt)
      // The player got there first, or the blow is already gone: it is theirs.
      if (!free(foe) || age > 1.1 || (stopped && !foe.attacking) || (!stopped && !joining && w.stringing())) give()
      else {
        speed = clamp(stopped && left < 3 ? Math.max(0, d) / Math.max(0.02, left - early) : 11, run.least, run.most)
        const n = Math.min(Math.max(0, d) + 0.02, speed * dt)
        const moved = slide(heading, n)
        fx.trail(pos, time, 1)
        if (planar(pos, foe.pos) <= reach(foe) + 0.06) touch()
        else if (moved < n * 0.3) give()
      }
    } else if (mode === 'hold' || mode === 'brake') {
      if (owed && age > 0.42) {
        owed = false
        say('first')
      }
      slide(heading, speed * dt)
      speed *= Math.exp(-dt * (mode === 'hold' ? 9 : 7))
      if (age >= hold && art && (!art.dash || planar(pos, from) < 0.7)) {
        mode = 'watch'
        age = look = 0
      } else if (age >= hold) {
        mode = 'back'
        age = 0
        flight = 4.4
        // Away from the hero's next blows, the way they came or a little aside.
        const seat = choose()
        turnTo = seat ? bearing(pos, seat) : heading + Math.PI
        from.copy(pos)
      }
    } else if (mode === 'back') {
      slide(turnTo, (2.5 / back) * dt)
      heading = turn(heading, bearing(pos, player), 7 * dt)
      if (age >= back) {
        mode = 'watch'
        age = look = 0
      }
    }
    fall(dt)
    pose(dt, time, before, old)
  }
  function fall(dt) {
    const floor = ground(pos.x, pos.z)
    flight -= dt * 21
    pos.y = Math.max(floor, pos.y + flight * dt)
    if (pos.y === floor) flight = 0
  }
  // Shut in by a wall and a body, or left behind by the fight: gone in a puff of smoke,
  // and back where there is room.
  function flicker(dt, moved) {
    const pressed = [player, ...w.foes().map((f) => f.pos)].some((q) => planar(q, pos) < 0.86)
    const left = planar(pos, player) > 10 || Math.abs(pos.y - player.y) > 2.2 || (walking && moved < 0.35 * dt)
    caught = pressed || left ? caught + (pressed ? 3 : 1) * dt : Math.max(0, caught - 2 * dt)
    if (caught < 1.1) return
    caught = 0.4
    const seat = choose(false)
    if (!seat || planar(seat, pos) < 1) return
    w.smoke(chest(pos, 0.95), 0.9)
    pos.copy(goal.copy(seat))
    w.smoke(chest(pos, 0.95), 0.9)
    stride.set(0, 0, 0)
    walking = false
    caught = flight = 0
    return true
  }
  // Keeps the far side of the fight without fidgeting: moves only once it is worth it.
  function stroll(dt) {
    if ((look -= dt) <= 0) {
      look = 0.3
      const seat = choose()
      if (seat) goal.copy(seat)
    }
    const d = planar(pos, goal)
    if (d > 1.25) walking = true
    else if (d < 0.3) walking = false
    const k = 1 - Math.exp(-dt * 8), v = walking ? clamp(d * 2, 1.4, 5.6) : 0, a = bearing(pos, goal)
    stride.x += (-sin(a) * v - stride.x) * k
    stride.z += (-cos(a) * v - stride.z) * k
    const x = pos.x, z = pos.z
    if (Math.hypot(stride.x, stride.z) > 0.05) advance(stride.x, stride.z, dt, true)
    jumped = !!flicker(dt, Math.hypot(pos.x - x, pos.z - z))
    const eye = w.foes().find((f) => f.threat && f.threat !== 'help') ?? w.target()
    heading = turn(heading, bearing(pos, eye ? eye.pos : player), 6 * dt)
  }

  let jumped = false
  function pose(dt, time, before, old) {
    // Nobody runs through the smoke.
    if (jumped) before.copy(pos)
    jumped = false
    const dx = pos.x - before.x, dz = pos.z - before.z, dist = Math.hypot(dx, dz), long = Math.max(1e-4, dist), v = dist / dt
    const fast = mode === 'run' || (mode === 'cast' && art.dash)
    body.root.position.copy(pos)
    body.animate(time, dt, {
      facing: heading, combat: !resting, locked: !fast, flinch: 0, impact: 0, grounded: !flight,
      strafe: (dx * cos(heading) - dz * sin(heading)) / long, forward: (-dx * sin(heading) - dz * cos(heading)) / long,
      clearance: Math.max(0, pos.y - ground(pos.x, pos.z)), landingSpeed: 0, jumpIndex: flight ? 1 : 0, takeoff: 0,
      travelled: dist, velocity: v, verticalSpeed: flight, turn: wrap(heading - old) / Math.max(0.001, dt),
      climb: false, dash: 0, flight: false, jumping: flight > 0, sprint: v > 6.7, speed: Math.min(1, v / 13), guarding: false, parry: 0,
    }, 0, heading, ground, false, null)
    if (art) return art.draw(mode, age, heading, dt)
    if (body.hollow || body.beast) return
    const load = mode === 'crouch' ? ease(0, run.spring, age) : fast ? 1 - ease(0, 0.09, age) : 0
    const lead = fast ? ease(0, 0.12, age) : mode === 'hold' ? 1 - ease(hold * 0.62, hold, age) : mode === 'brake' ? 1 - ease(0, 0.2, age) : 0
    const plant = mode === 'hold' ? ease(0, 0.05, age) * (1 - ease(hold * 0.68, hold, age)) : 0
    // The shock runs back through the shoulder that gave it.
    const shock = mode === 'hold' && struck ? Math.exp(-age * 16) * sin(Math.min(1, age * 9) * 3.14) : 0
    if (load || lead || plant) barge(body, { load, lead, plant, shock })
  }
  // The fight is held still by a scene, or it is over.
  function rest(dt, time, over = '') {
    if (!body) return
    if (art) {
      art.stop()
      sayFor = 0
    }
    if (over && !resting) {
      resting = true
      sayFor = 0
      if (over === 'win' && !art) say('win', 2.2)
    } else if (!over) resting = false
    if (mode !== 'watch') {
      mode = 'watch'
      foe = null
      joining = owed = false
      age = 0
      wait = Math.max(wait, 2)
    }
    sayFor = Math.max(0, sayFor - dt)
    const before = pos.clone(), old = heading
    stride.multiplyScalar(Math.exp(-8 * dt))
    heading = turn(heading, bearing(pos, player), 4 * dt)
    fall(dt)
    pose(dt, time, before, old)
  }

  return {
    pos, start, release, tick, rest,
    // A linked shinobi can answer the player's cast even between automatic
    // attacks. An attack already in flight is strengthened, never duplicated.
    combine(target) {
      if (!art || !available(target) || w.busy() || flight) return false
      if (mode === 'watch') {
        leap(target, 'join')
        art.begin(from, target)
      } else if (foe !== target || (mode !== 'crouch' && mode !== 'cast')) return false
      duo = true
      said = art.technique || ''
      sayFor = 1.3
      return true
    },
    begin() { say('start', 2.6) },
    nudge: (angle, n) => slide(angle, n),
    shift(delta) {
      pos.add(delta)
      goal.add(delta)
      from.add(delta)
      art?.shift(delta)
    },
    get active() { return !!body },
    get person() { return person },
    get technique() { return art?.technique },
    get style() { return art?.style },
    get color() { return art?.color },
    get name() { return person?.name || '' },
    get body() { return body },
    get heading() { return heading },
    get mode() { return mode },
    // A run is not pushed off its line. Once it is over, they only keep out of the bodies.
    get room() { return mode === 'watch' ? 1 : this.coming ? 0 : 0.62 },
    get line() { return sayFor > 0 ? said : '' },
    get touching() { return mode === 'hold' },
    get coming() { return mode === 'crouch' || mode === 'run' || mode === 'cast' },
    get foe() { return foe },
    // Beside the player, in the middle of their string.
    get joining() { return joining },
    get height() { return 1.72 },
    get wait() { return wait },
    choose,
  }
}
