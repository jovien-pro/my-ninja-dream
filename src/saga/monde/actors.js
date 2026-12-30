import { streetActivity } from '../../streetActivity.js'
import { clamp } from '../../geo.js'
import { embody, modelled, plain, prepared, residentOf } from './bodies.js'
import { walker } from './steer.js'
import { comings } from './comings.js'

const seen = 88, gone = 108, close = 9, far = 16, notice = 45
const self = (a) => a.person?.self || a.id
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))

// Puts the people of the story in the streets, near the hero only.
//   world: { parent, mat, origin, height(x, z, y) in scene metres, hero() }
//   seen, veiled and talking are for those who come and go: see comings.js
//   embody and ready can be given too, for a test that needs no model
export function actors(world) {
  const cast = new Map(), hidden = new Set(), door = comings(world), ready = world.ready ?? (world.embody ? () => true : prepared)
  let clock = 0
  let leader = null
  const local = (p) => ({ x: p.x - world.origin.x, z: p.z - world.origin.z })
  // Two people never stand in one another: somebody of the story steps aside for a
  // character of the game. world.neighbour(x, z): the one within a metre, or null.
  function post(e) {
    const at = { ...local(e), ground: e.y }, other = world.neighbour?.(at.x, at.z)
    if (!other) return at
    const away = Math.atan2(at.x - other.x, at.z - other.z)
    for (const aside of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
      const x = other.x + 1.05 * Math.sin(away + aside), z = other.z + 1.05 * Math.cos(away + aside), y = world.height(x, z, (e.y ?? 0) + 0.4)
      if (Number.isFinite(y) && Math.abs(y - (e.y ?? y)) < 0.35 && !world.neighbour(x, z)) return { x, z, ground: e.y }
    }
    return at
  }

  // The named residents of the village keep their own body when they are at
  // home, unless the story has a finer one for them.
  function resident(entry) {
    const r = residentOf(entry.person)
    if (!r) return null
    return { r, home: !modelled(entry.person, entry.id) && Math.hypot(entry.x - r.x, entry.z - r.z) < 2 }
  }
  // A duel clears the street with the same flag and gives it back at its end:
  // nobody is hidden or shown here until then, and nothing of it is remembered.
  function conceal(r, on) {
    if (!on && !hidden.has(r)) return
    r.dueling = on
    on ? hidden.add(r) : hidden.delete(r)
  }
  // `turns: false`, on a sheet or on a lent actor: keeps the way they face.
  // Somebody sitting turns the head and the chest, never the seat.
  const free = (a) => (a.turns ?? a.person.turns) !== false
  const turned = (a) => free(a) && !(a.sits ? a.seat || a.person.siege : sits(a))
  // `assis` on a sheet: 'sol' or 'chaise'. `sits`, given by a scene, comes first:
  // null has them stand. They get up before anything else.
  const sits = (a) => (a.sits === undefined ? a.person.assis : a.sits) || null
  const seated = (a) => (sits(a) && !a.order && !a.driven && a.left === null && (a.sits ? a.seat || a.square : a.perch && Math.hypot(a.p.x - a.perch.x, a.p.z - a.perch.z) < 0.3) ? sits(a) : null)
  // Whatever the sheet a line was written for, the person who is there speaks.
  // Somebody on their way out is nobody's partner any more.
  const present = (a) => (a && a.left === null ? a : null)
  const find = (id) => present(cast.get(id)) ?? [...cast.values()].find((a) => present(a) && self(a) === (world.person(id).self || id)) ?? null
  function create(entry) {
    const a = {
      id: entry.id, person: entry.person, mode: entry.mode, body: null, near: false, legs: walker(world.height),
      p: { x: 0, y: 0, z: 0 }, yaw: entry.yaw ?? 0, rest: entry.yaw ?? 0, stride: 0, speed: 0, vertical: 0,
      gesture: null, voice: null, mood: 'calme', focus: null, order: null, wait: 0, lost: 0,
      // See comings.js. twin: the village's own body, until this one is ready to replace it.
      left: null, hid: null, late: null, asked: false, twin: null,
      // Where they sit, and how the body they have now is sitting.
      perch: null, seat: null, sits: undefined, square: true, rising: 0, swivel: null,
      // They speak from where they are.
      get stays() { return !!(this.person.reste || this.person.assis) },
    }
    cast.set(entry.id, a)
    return a
  }
  function drop(a) {
    a.body?.dispose()
    if (cast.get(a.id) === a) cast.delete(a.id)
  }
  function settle(a, at) {
    Object.assign(a.p, at)
    // A measured ground is worth more than what is known of a stall from afar.
    a.p.y = at.ground ?? world.height(at.x, at.z, at.y ?? 60)
    if (!Number.isFinite(a.p.y)) a.p.y = 0
    a.legs.halt()
    a.speed = a.turn = a.strafe = 0
    a.forward = 1
  }

  // entries: the map from presence.js. Called often, cheap when nothing changed.
  function sync(entries, settings = {}) {
    const hero = world.hero(), away = new Set(), swaps = new Map()
    door.look(hero, clock)
    for (const a of [...cast.values()]) {
      if (a.borrowed) continue
      if (a.person.squadMember && !entries.has(a.id)) {
        drop(a)
        continue
      }
      // The same person, now expected under another sheet: one body, that moves.
      const next = !entries.has(a.id) && [...entries.values()].find((e) => self(e) === self(a) && !cast.has(e.id))
      if (next && next.person.body === a.person.body) {
        cast.delete(a.id)
        cast.set((a.id = next.id), a)
        a.person = next.person
      }
      const entry = entries.get(a.id)
      const range = entry && entry.mode !== 'follow' ? Math.hypot(local(entry).x - hero.x, local(entry).z - hero.z) : 0
      if (entry && range <= gone) {
        door.stays(a)
        continue
      }
      const r = residentOf(a.person), aim = entry || next || r, to = aim ? local(aim) : null
      // Another shape of the same person takes over on the very spot.
      if (next && !entry && Math.hypot(to.x - hero.x, to.z - hero.z) <= seen) {
        if (a.body && door.visible(a.p)) swaps.set(next.id, { ...a.p, ground: a.p.y })
      } else if (!(aim === r && r && Math.hypot(a.p.x - to.x, a.p.z - to.z) < 0.8) && door.leaving(a, to, hero)) {
        if (r && !a.twin) away.add(r)
        continue
      }
      drop(a)
    }
    let follower = 0
    for (const entry of entries.values()) {
      const old = cast.get(entry.id), r = residentOf(entry.person)
      if (old && old.left !== null) continue
      // Whoever was there under another shape, or lived there, starts from there.
      const twin = !old && r && !r.dueling && !hidden.has(r) && door.visible({ ...local(r), y: r.y || 0 }) ? r : null
      const from = !old && (swaps.get(entry.id) ?? (twin && { ...local(r), ground: r.y || 0 }))
      if (entry.mode === 'follow') {
        const a = old || create(entry)
        const rank = follower++
        if (!old) {
          settle(a, from || behind(hero, rank, a))
          if (!from) a.yaw = hero.yaw
          a.twin = twin
          if (!from && !entry.person.squadMember) door.arrives(a, hero, (at) => settle(a, at))
        }
        a.mode = 'follow'
        if (r && !a.twin) away.add(r)
        continue
      }
      const home = resident(entry)
      if (old?.order?.flow) old.order = null
      if (home?.home) {
        // Back to the village's own body, once they have walked home.
        if (old && !old.borrowed) {
          const to = local(entry)
          if (old.scene || (Math.hypot(old.p.x - to.x, old.p.z - to.z) > 0.8 && old.legs.stuck < 6 && door.visible(old.p))) {
            old.mode = 'stand'
            if (!old.scene) old.order = { ...to, pace: 2.1, post: true }
            away.add(r)
          } else drop(old)
        }
        continue
      }
      if (home && !twin && !old?.twin) away.add(home.r)
      const spot = post(entry)
      if (!old) {
        // From afar: only to be seen leaving.
        if (!from && Math.hypot(spot.x - hero.x, spot.z - hero.z) > seen) continue
        const a = create(entry), far = from && !entry.person.assis ? Math.hypot(from.x - spot.x, from.z - spot.z) : 0
        settle(a, far ? from : spot)
        a.perch = spot
        a.twin = twin
        if (far > 0.4) a.order = { ...spot, pace: far > 15 ? 4.4 : 2.1, post: true }
        // Whoever sits is put on their seat, never sent there on foot.
        if (!from && !entry.person.assis) door.arrives(a, hero, (at, order) => (settle(a, at), (a.order = { ...order, ground: spot.ground })))
      } else if (old.late) {
        if (Math.hypot(spot.x - old.p.x, spot.z - old.p.z) > 0.4) {
          settle(old, spot)
          door.arrives(old, hero, (at, order) => (settle(old, at), (old.order = { ...order, ground: spot.ground })))
        }
      } else if (!old.borrowed) {
        old.perch = spot
        // Walk to a new post in view, run if it is far, and be there already
        // when nobody looks.
        const moved = Math.hypot(spot.x - old.p.x, spot.z - old.p.z)
        old.mode = 'stand'
        old.rest = entry.yaw ?? old.rest
        // The hero stands on it: next to them will do.
        if (moved > (Math.hypot(spot.x - hero.x, spot.z - hero.z) < 1.2 ? 1.6 : 0.4) && !old.scene && (!old.order || old.order.post)) {
          if (door.cut || entry.person.assis || Math.hypot(old.p.x - hero.x, old.p.z - hero.z) > notice) {
            old.order = null
            settle(old, spot)
          } else if (!old.order || Math.hypot(old.order.x - spot.x, old.order.z - spot.z) > 0.4) old.order = { ...spot, pace: old.order?.pace ?? (moved > 15 ? 4.4 : 1.7), post: true }
        }
      }
    }
    if (!world.dueling?.()) {
      for (const r of [...hidden]) if (!away.has(r)) conceal(r, false)
      for (const r of away) conceal(r, true)
    }
    world.settings = settings
  }
  // Companions keep to the hero's side, one on each and half a step ahead: the
  // camera is behind, and a back in the foreground would hide the street.
  function behind(hero, rank, actor, yaw = hero.yaw) {
    const side = rank % 2 ? 1 : -1, pair = rank >> 1
    // Keep both partners in the narrower field of a phone, leaving a lane
    // in the middle for the player and room for a third story escort.
    const narrow = actor.person.squadMember && world.aspect?.() < 0.85
    const back = narrow ? -1.18 - pair * 1.38 : -0.75 + 0.5 * (rank % 2) + 0.7 * pair
    const out = narrow ? 1.03 + pair * 0.18 : 1.75 + 1.15 * pair
    return { x: hero.x + back * Math.sin(yaw) + side * out * Math.cos(yaw), z: hero.z + back * Math.cos(yaw) - side * out * Math.sin(yaw), y: hero.y + 1 }
  }

  // Use world coordinates so streaming a new origin cannot turn into a dash.
  // The formation rounds a corner more slowly than the hero can spin in place.
  function formation(hero, dt) {
    const x = hero.x + world.origin.x, z = hero.z + world.origin.z
    const dx = x - (leader?.x ?? x), dz = z - (leader?.z ?? z)
    if (!leader || Math.hypot(dx, dz) > 3 || dt <= 0) {
      leader = { x, z, yaw: hero.yaw }
      return { x: 0, z: 0, speed: 0 }
    }
    leader.x = x
    leader.z = z
    const change = turn(hero.yaw - leader.yaw) * (1 - Math.exp(-dt * 7))
    leader.yaw += clamp(change, -dt * 4.6, dt * 4.6)
    const speed = Math.hypot(dx, dz) / dt
    return { x: dx / dt, z: dz / dt, speed }
  }

  // On the way to their post and no nearer for a while: round the obstacle, or,
  // when there is no way, there at once as soon as nobody looks.
  function held(a, hero) {
    const { order } = a, left = Math.hypot(order.x - a.p.x, order.z - a.p.z)
    if (left < 1.6 && Math.hypot(order.x - hero.x, order.z - hero.z) < 1.2) a.order = null
    else if (!order.round) {
      order.round = true
      door.around(a, order, hero)
    } else if (a.legs.stuck > 5 && (a.legs.stuck > 12 || !door.visible(a.p))) {
      settle(a, order)
      a.order = null
    }
  }
  function animate(dt, time) {
    clock = time
    door.work(time)
    const hero = world.hero(), list = [...cast.values()], follow = list.filter((a) => a.mode === 'follow' && !a.borrowed && !a.late)
    const flow = follow.length ? formation(hero, dt) : (leader = null)
    follow.forEach((a, i) => {
      const goal = behind(hero, i, a, leader.yaw), gap = Math.hypot(goal.x - a.p.x, goal.z - a.p.z)
      if (a.scene) return
      // An arrival radius is for a stationary destination. A moving partner
      // would otherwise brake, catch up and brake again every few frames.
      if (flow.speed > 0.06 || gap > (a.person.squadMember ? 0.84 : 2.2)) a.wait = 0
      else if (gap < 0.18 && a.legs.speed < 0.75) a.wait = 1
      a.order = a.wait || a.focus ? null : { ...goal, flow }
      a.lost = gap > 28 || a.legs.stuck > 3 ? a.lost + dt : 0
      if (gap > 60 || (a.lost > 2 && gap > 12)) {
        settle(a, goal)
        a.lost = 0
      }
    })
    for (const a of list) {
      if (a.left !== null && a.order && world.dueling?.()) a.order.pace = 4.6
      if (world.talking?.()) {
        // The picture cuts to the faces: whoever was leaving has left, and a scene
        // that films somebody on their post finds them there.
        if (a.left !== null) {
          drop(a)
          continue
        }
        if (a.called && a.stays && a.order?.post) {
          settle(a, a.order)
          a.order = null
        }
      }
      if (door.waits(a)) {
        ready(a.person, a.id, Math.hypot(a.p.x - hero.x, a.p.z - hero.z))
        continue
      }
      if (a.twin && !a.body && !a.borrowed) {
        show(a, hero, dt, time)
        continue
      }
      const from = { ...a.p }, wasFacing = a.yaw
      if (a.driven) {
        Object.assign(a.p, { x: a.driven.x, y: a.driven.y ?? a.p.y, z: a.driven.z })
        a.yaw = a.driven.yaw ?? a.yaw
        a.speed = a.driven.speed ?? 0
        a.stride += a.speed * dt
        a.forward = 1
        a.turn = a.strafe = 0
      } else {
        const others = a.order ? list.filter((o) => o !== a).map((o) => ({ x: o.p.x, z: o.p.z, r: 0.62 })).concat({ x: hero.x, z: hero.z, r: 0.72 }) : []
        // Out of a chair first, on their way after.
        if (a.seat && a.order && a.body?.sit) {
          a.body.sit((a.seat = null))
          a.rising = 0.5
        }
        const up = a.rising > 0 && (a.rising -= dt) > 0, to = up ? null : a.order?.way?.[0] ?? a.order
        if (!to && a.legs.speed) a.legs.halt()
        const moved = to ? a.legs.step(a.p, to, dt, {
          pace: a.order.pace, stop: to === a.order ? 0.18 : 0.5,
          avoid: others, flow: a.scene ? null : a.order.flow,
        }) : 0
        if (up) a.speed = 0
        else if (a.order?.post && a.legs.stuck > 2) held(a, hero)
        else if (a.order && to !== a.order && !moved && a.legs.stuck === 0) a.order.way.shift()
        // Squeezed between two people at the very first step is not there yet.
        else if (a.order && !moved && a.legs.stuck === 0 && Math.hypot(a.order.x - a.p.x, a.order.z - a.p.z) < 0.2) {
          a.order.done?.()
          a.order = null
        }
        // Held up by the others in the middle of a scene: that place will do.
        if (a.scene && a.order && !up) {
          const left = Math.hypot(a.order.x - a.p.x, a.order.z - a.p.z)
          if (!(left > (a.order.best ?? Infinity) - 0.05)) Object.assign(a.order, { best: left, since: 0 })
          else if ((a.order.since += dt) > 0.7) {
            a.order = null
            a.scene = { x: a.p.x, z: a.p.z }
          }
        }
        const pace = moved / Math.max(dt, 1e-4)
        a.speed += (pace - a.speed) * (1 - Math.exp(-dt * 25))
        a.stride += moved
        // The fine shapes only exist around the hero.
        if (!a.order && Math.hypot(a.p.x - hero.x, a.p.z - hero.z) < 11) {
          const y = world.height(a.p.x, a.p.z, a.p.y + 0.4)
          if (Number.isFinite(y)) a.p.y = y
        }
        // The last step of a scene is taken with the eyes already on the speaker.
        const almost = a.scene && a.focus && turned(a) && (!a.order || Math.hypot(a.order.x - a.p.x, a.order.z - a.p.z) < 0.6)
        // Somebody a scene has sit turns first, whoever speaks to the hero, then goes down.
        const settling = a.sits && !a.seat && free(a) && !a.order, facing = settling && a.called && !a.person.siege
        const course = moved ? Math.atan2(from.x - a.p.x, from.z - a.p.z) : a.yaw
        const aim = facing ? Math.atan2(a.p.x - hero.x, a.p.z - hero.z)
          : pace > 0.16 && !almost ? course
          : a.focus && turned(a) ? Math.atan2(a.p.x - a.focus.x, a.p.z - a.focus.z)
          : a.swivel ?? (a.mode === 'follow' && !a.person.siege ? hero.yaw : a.rest)
        const delta = turn(aim - a.yaw)
        a.square = !(facing || (settling && a.person.siege)) || Math.abs(delta) < 0.3
        const rate = moved ? 11 : settling ? 6 : 3.4
        if (moved || a.focus || a.mode !== 'follow' || Math.abs(delta) > 0.08)
          a.yaw += clamp(delta * (1 - Math.exp(-dt * rate)), -dt * rate, dt * rate)
        a.turn = (a.yaw - wasFacing) / Math.max(dt, 1e-4)
        a.forward = moved ? Math.cos(a.yaw - course) : 1
        a.strafe = moved ? Math.sin(a.yaw - course) : 0
      }
      a.vertical = (a.p.y - from.y) / Math.max(dt, 1e-3)
      show(a, hero, dt, time)
    }
  }
  function show(a, hero, dt, time) {
    const range = Math.hypot(a.p.x - hero.x, a.p.z - hero.z)
    const near = range < (a.near ? far : close) || !!a.voice
    // Nobody appears in one go: that stops the game. Unless a scene needs them
    // now, to speak (`called`, even from afar) or to listen (`focus`).
    if (!a.body && !a.called && !a.focus && !a.voice && !a.scene && !a.borrowed && !ready(a.person, a.id, range)) return
    const seat = seated(a)
    if (seat && !a.seat && a.sits && !a.person.siege) a.swivel = a.yaw
    if (!a.body || (near !== a.near && plain(a.person, a.id))) {
      const { grade, level } = world.settings || {}
      const next = (world.embody ?? embody)(world.parent, world.mat, { id: a.id, person: a.person, near, grade, level, assis: seat })
      // One clock per body, whatever happens to it: a face cannot go back in time.
      next.stagger ??= a.body?.stagger ?? Math.random() * 40
      a.body?.dispose()
      a.body = next
      if (a.twin && !world.dueling?.()) conceal(a.twin, true)
      a.twin = null
      a.near = near
      a.seat = seat
    }
    // The same body sits down and gets up, in front of the player.
    if (seat !== a.seat) {
      a.body.sit?.((a.seat = seat))
      if (!seat && a.body.sit) a.rising = 0.5
    }
    // Turned by a scene, they stay so as long as they are seated.
    if (!seat) a.swivel = null
    const { root } = a.body
    root.position.set(a.p.x, a.p.y, a.p.z)
    // Between two scenes the camera follows from behind, sometimes into somebody seated
    // or waiting there: a head against the lens would fill the picture.
    const lens = a.borrowed || a.scene || a.voice || world.talking?.() ? null : world.lens?.()
    a.against = !!lens && lens.y > a.p.y - 0.3 && lens.y < a.p.y + (a.body.eye || 1.6) + 0.6 && Math.hypot(a.p.x - lens.x, a.p.z - lens.z) < (a.against ? 1.05 : 0.9)
    root.visible = range < 90 && !a.unseen && !a.aside && !a.against
    if (!root.visible) return
    // Keep a moving body in phase with its root. Only distant actors sample
    // poses less often. Carry the fractional frame at non-divisible rates.
    const active = a.speed > 0.15 || a.gesture
    const every = a.voice || a.called ? 0 :
      active ? (range > 40 ? 1 / 15 : range > 24 ? 1 / 30 : 0) :
      range > 40 ? 0.12 : range > 20 ? 0.05 : 0
    a.owed = (a.owed || 0) + dt
    a.budget = (a.budget ?? every) + dt
    if (a.budget + 1e-8 < every) return
    a.budget = every ? clamp(a.budget - every, 0, every) : 0
    const step = Math.min(a.owed, 0.12)
    a.owed = 0
    if (a.gesture && (a.gesture.age += step) > 1.5) a.gesture = null
    const eye = a.focus || (range < 6 ? hero : null)
    const gaze = eye ? turn(Math.atan2(a.p.x - eye.x, a.p.z - eye.z) - a.yaw) : 0
    // Two people can be speaking to each other several metres from the player.
    const distance = a.focus ? Math.hypot(a.p.x - eye.x, a.p.z - eye.z) : range
    const attention = a.focus ? 1 : smooth((6 - range) / 2) * (1 - 0.94 * smooth(a.speed / 3))
    const weight = attention * smooth((2 - Math.abs(gaze)) / 0.88) * smooth(distance / 0.7)
    const remark = !a.voice && !a.called && !a.scene && !a.borrowed && streetActivity.get(world.mat)?.actors.get(a)
    a.body.pose({
      t: time + a.body.stagger, dt: step, yaw: a.yaw, stride: a.stride, speed: a.speed, vertical: a.vertical,
      turn: a.turn, forward: a.forward, strafe: a.strafe,
      following: !!a.person.squadMember && a.mode === 'follow' && !a.scene && !a.borrowed && !a.driven &&
        !a.focus && !a.called && !seat && !world.talking?.() && !world.dueling?.(),
      floor: (x, z, y) => world.height(x, z, y ?? a.p.y), gaze: gaze * weight, tilt: eye ? weight * clamp((eye.y + (eye.eye ?? 0) - a.p.y - (a.body.eye || 1.6)) / Math.max(distance, 1.2), -0.35, 0.4) : 0,
      voice: a.voice ?? remark?.voice, mood: remark?.mood ?? a.mood, gesture: a.gesture ?? remark?.gesture, focus: !!a.called,
    })
  }

  // One actor lent to a trial or a scene. All positions in world metres.
  let extras = 0
  function borrow(who, spot = null) {
    const extra = typeof who === 'object', id = extra ? 'figurant.' + ++extras : who
    // Whoever is on the way out comes back: one body for each person.
    let a = extra ? null : find(id) ?? cast.get(id) ?? [...cast.values()].find((o) => self(o) === (world.person(id).self || id)) ?? null
    const mine = !a
    if (a) door.stays(a)
    if (!a) a = create({ id, person: extra ? { name: '', body: who } : world.person(id), mode: 'stand' })
    a.borrowed = true
    a.order = null
    if (spot || mine) settle(a, { ...local(spot || world.absolute()), y: spot?.y })
    if (spot?.yaw !== undefined) a.yaw = a.rest = spot.yaw
    return {
      id,
      get root() { return a.body?.root ?? null },
      get p() { return { x: a.p.x + world.origin.x, y: a.p.y, z: a.p.z + world.origin.z } },
      get eye() { return a.body?.eye ?? 1.6 },
      face(yaw) { a.rest = yaw; a.focus = null },
      // With a height, that very point. Without one, straight ahead.
      look(at) { a.focus = at && { ...local(at), y: at.y ?? a.p.y, eye: at.y === undefined ? a.body?.eye ?? 1.6 : 0 } },
      walk: (to, pace = 1.7) => new Promise((done) => { a.driven = null; a.order = { ...local(to), pace, done } }),
      stop() { a.order = null },
      drive(s) { a.driven = s && { ...s, ...local(s) } },
      gesture(name) { a.gesture = { name, age: 0 } },
      mood(name) { a.mood = name },
      show(on) { a.unseen = !on },
      clear() {
        a.driven = a.order = a.focus = null
        a.unseen = a.borrowed = false
        a.mood = 'calme'
        // Somebody of the story who was only lent goes the way of the others.
        if (extra || (mine && (!world.seen || !a.person.at))) drop(a)
      },
    }
  }
  return {
    sync,
    animate,
    borrow,
    get: find,
    // The scene origin moved: keep everybody where they stand in the world.
    shift(dx, dz, dy = 0) {
      for (const a of cast.values()) {
        a.p.x += dx
        a.p.y += dy
        a.p.z += dz
        // A change of origin preserves momentum. The next step refreshes
        // the cached target when its coordinates have changed.
        for (const at of [a.perch, a.order, ...(a.order?.way || [])]) if (at) { at.x += dx; at.z += dz }
        if (a.focus) { a.focus.x += dx; a.focus.z += dz }
        if (a.scene) { a.scene.x += dx; a.scene.z += dz }
      }
    },
    get count() { return cast.size },
    clear() {
      leader = null
      for (const a of [...cast.values()]) drop(a)
      door.forget()
      for (const r of [...hidden]) conceal(r, false)
    },
    get clock() { return clock },
  }
}
