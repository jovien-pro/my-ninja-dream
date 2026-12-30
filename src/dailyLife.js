import { clamp, cos, sin, seedGeometry } from './geo.js'
import { folk, localWalker } from './crowd.js'
import { streetPath } from './outingPaths.js'
import { roomGuests } from './roomGuests.js'
import { poseClock, turnToward } from './streetMotion.js'

const looks = [
  ['Sae', 1, 0x354e72],
  ['Tôma', 8, 0xb26433],
  ['Natsu', 12, 0x397664],
  ['Yori', 11, 0x496084],
  ['Kaoru', 23, 0xa54233],
  ['Gen', 9, 0x524268],
  ['Fumi', 7, 0x9a3e62],
  ['Asahi', 15, 0x376268],
  ['Miyo', 10, 0x853b2a],
  ['Sô', 13, 0x485034],
  ['Yuna', 17, 0x605381],
  ['Eiji', 20, 0x845d38],
  ['Rio', 2, 0x31697c],
  ['Minoru', 0, 0x4a4259],
  ['Kiyo', 18, 0x418579],
  ['Zen', 25, 0x803842],
]
const capacity = { ramen: 2, tea: 2, garden: 1, library: 1, academy: 2 }
const diner = (door) => door.name === 'Ramen Ichiraku'
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

// One of the regulars finishes early and spends dusk at home.
const destination = (hour, index) => (hour === 2 || (hour === 1 && index === 3) ? 'home' : 'venue')

function citizen(home, venue, road, index, hour, used) {
  const seed = home.seed >>> 0
  let k = (seed >>> 8) % looks.length
  while (used.has(looks[k][0])) k = (k + 1) % looks.length
  const [name, look, color] = looks[k]
  const away = destination(hour, index) === 'venue'
  const firstArrival = road && away && index === 1
  const person = {
    name,
    look,
    color,
    index,
    seed,
    home,
    venue,
    road,
    speed: 1.26 + ((seed >>> 4) % 28) / 100,
    place: firstArrival ? 'street' : away ? 'venue' : 'home',
    goal: away ? 'venue' : 'home',
    // Metres from the home's doorstep outside, from the entrance indoors.
    distance: firstArrival ? Math.max(0.1, road.length - 5.8) : 0,
    settled: !firstArrival,
    bed: hour === 2,
    redirect: false,
    elapsed: 0,
    delay: 0,
    stride: 0,
    duration: [43, 27, 64, 17][index] + (seed % 9),
  }
  return person
}

function arrive(person, hour, settled = false, distance = 0) {
  person.place = person.goal
  person.settled = settled
  person.distance = distance
  person.limit = undefined
  person.elapsed = 0
  person.bed = hour === 2
  person.redirect = false
}

// Travel and meal clocks keep advancing in either scene, independently of
// the outdoor combat clock. Only the currently visible part has geometry.
function tick(person, dt, hour, venues) {
  const { road, place, goal, speed } = person
  if (person.delay > 0) {
    person.delay -= dt
    return
  }
  if (place === 'street') {
    const dir = goal === 'home' ? -1 : 1
    person.distance += dir * speed * dt
    person.stride += speed * dt
    if (person.distance <= 0 || person.distance >= road.length) arrive(person, hour)
    return
  }
  if (place !== goal || person.redirect) {
    person.settled = false
    // In the same building, change directions at the stair junction.
    const indoors = person.redirect || !road
    const end = indoors && person.hasBedroom ? Math.min(2.96, person.distance) : 0
    person.distance = Math.max(end, person.distance - speed * dt)
    person.stride += speed * dt
    if (person.distance === end) {
      if (indoors) arrive(person, hour, false, end)
      else {
        person.place = 'street'
        person.distance = place === 'venue' ? road.length : 0
        person.elapsed = 0
      }
    }
  } else if (!person.settled) {
    person.distance += speed * dt
    person.stride += speed * dt
    if (person.distance >= (person.limit ?? 12)) {
      person.settled = true
      person.elapsed = 0
    }
  } else {
    person.elapsed += dt
    if (
      road &&
      destination(hour, person.index) === 'venue' &&
      person.elapsed > (place === 'venue' ? person.duration : 12 + (person.seed % 11))
    ) {
      // During service the last regular lingers after finishing the bowl.
      // Closing time still sends everyone home, even with no new arrivals.
      if (place === 'venue' && diner(person.venue)) {
        const customers = venues.get(person.venue.seed)
        if (
          customers.length > 1 &&
          !customers.some(
            (other) => other !== person && other.place === 'venue' && other.goal === 'venue' && other.settled,
          )
        )
          return
      }
      person.goal = place === 'venue' ? 'home' : 'venue'
      person.elapsed = 0
      person.distance = person.limit ?? 10
    }
  }
}

export function dailyLife({ env, sim, light, ui, camera, audio }) {
  const people = [],
    homes = new Map(),
    venues = new Map(),
    outside = new Map()
  let city,
    hour = ui.hour,
    lastSurvey,
    doors,
    clock = 0
  function leaveStreet() {
    for (const actor of outside.values()) actor.dispose()
    outside.clear()
  }
  function area() {
    if (city === env.place) return
    city = env.place
    leaveStreet()
    homes.clear()
    venues.clear()
    people.length = 0
    lastSurvey = doors = null
  }
  function serve(door) {
    if (venues.has(door.seed)) return
    const capacityHere = diner(door) ? 4 : capacity[door.kind] || 0
    const nearby = env.doors
      .filter((d) => d.kind === 'home' && !homes.has(d.seed) && distance(d, door) < (diner(door) ? 80 : 46))
      .sort((a, b) => distance(a, door) - distance(b, door))
    const list = [],
      names = new Set()
    // Bound the routing budget even on a crowded block or a steep cliff.
    for (const home of nearby.slice(0, capacityHere + 2)) {
      if (list.length === capacityHere) break
      const road = streetPath(sim, env, home, door)
      if (!road) continue
      const person = citizen(home, door, road, list.length, ui.hour, names)
      names.add(person.name)
      homes.set(home.seed, person)
      people.push(person)
      list.push(person)
    }
    venues.set(door.seed, list)
  }
  function survey(p) {
    area()
    if (doors === env.doors && lastSurvey && distance(p, lastSurvey) < 9) return
    doors = env.doors
    lastSurvey = { x: p.x, z: p.z }
    const near = doors.filter((d) => capacity[d.kind] && distance(d, p) < 27 && !venues.has(d.seed))
    near.sort((a, b) => Number(diner(b)) - Number(diner(a)) || distance(a, p) - distance(b, p))
    for (const door of near) serve(door)
  }
  function advance(dt, visit) {
    clock += dt
    for (const person of people) {
      const wasOutside = person.place === 'street'
      const onStage = visit && visit.door.seed === person[person.place]?.seed
      if (hour !== ui.hour) {
        const target = destination(ui.hour, person.index)
        person.goal = target
        person.delay = 0
        person.redirect = person.place === 'home' && target === 'home' && !person.bed && ui.hour === 2
        if (person.place !== 'street' && (person.place !== target || person.redirect)) {
          if (onStage) {
            if (person.settled) person.delay = person.index * 1.32 + 0.24
          } else if (
            !visit &&
            person.road &&
            !person.redirect &&
            distance(sim.p, person[person.place]) < 13
          ) {
            // A player waiting in the street sees each departure separately.
            if (person.settled) person.distance = 1.3 + person.index * 2.6
            person.settled = false
          } else {
            // Skip unseen travel, but always walk in through a visible door.
            arrive(person, ui.hour, visit?.door.seed !== person[target].seed)
            if (!person.settled) person.delay = person.index * 1.32
          }
        }
      }
      if (!onStage || visit.speaker !== person || visit.line < 0) tick(person, dt, ui.hour, venues)
      if (
        visit &&
        ((onStage && person.place === 'street') ||
          (wasOutside && person[person.place]?.seed === visit.door.seed))
      ) {
        const ear = visit.actions.point
        audio.visitor(wasOutside, clamp(1 - Math.hypot(ear.x, ear.y * 2, ear.z - 11.44) / 17))
      }
    }
    hour = ui.hour
  }
  function street(dt, p) {
    survey(p)
    advance(dt)
    const active = new Set()
    for (const person of people) {
      // Whoever sits behind a door close by is made ready before it opens.
      const away = person.place !== 'street' && !env.deserted ? distance(person[person.place], p) : 99
      if (away < 20) folk.expect?.(person.name, away)
      if (env.deserted || person.place !== 'street') continue
      const { road, distance: s } = person
      const { p: point, yaw, grade } = road.at(s, person.goal === 'venue')
      const d = distance(point, p)
      if (d > (outside.has(person) ? 33 : 29)) continue
      point.y = sim.floor(point.x, point.z, 0.31, env.soil(point.x, point.z))
      if (!Number.isFinite(point.y) || Math.abs(point.y - env.soil(point.x, point.z)) > 0.89) continue
      active.add(person)
      if (!outside.has(person)) {
        const before = seedGeometry(person.seed)
        try {
          outside.set(person, localWalker(light.actors, light.celMat, person, 1))
        } finally {
          seedGeometry(before)
        }
      }
      const actor = outside.get(person)
      actor.root.visible = point.distanceTo(p) > 0.57 && point.distanceTo(camera.position) > 0.84 && !env.arena?.(point)
      if (!actor.root.visible) continue
      actor.root.position.copy(point)
      actor.root.rotation.y = actor.poseClock ? turnToward(actor.root.rotation.y, yaw, dt, 15) : yaw
      actor.poseClock ??= poseClock(person.seed)
      if (!actor.poseClock(clock, d > 21 ? 15 : d > 12 ? 30 : 0)) continue
      actor.walk(clock, person.stride, true, grade, p)
      actor.commit(clock)
    }
    for (const [person, actor] of outside)
      if (!active.has(person)) {
        actor.dispose()
        outside.delete(person)
      }
  }
  function enter(visit) {
    const { door } = visit
    survey(door)
    leaveStreet()
    if (capacity[door.kind]) serve(door)
    let list = venues.get(door.seed)
    if (door.kind === 'home' && homes.has(door.seed)) list = [homes.get(door.seed)]
    if (!list?.length) {
      // Homes outside commuting distance, innkeepers and readers still have
      // their own routine. They remain attached to this address across visits.
      if (!list) venues.set(door.seed, (list = []))
      const count = capacity[door.kind] ?? 1
      const used = new Set()
      for (let i = 0; i < count; i++) {
        const person = citizen(door, door, null, i, ui.hour, used)
        used.add(person.name)
        list.push(person)
        people.push(person)
        if (door.kind === 'home') homes.set(door.seed, person)
      }
    }
    const guests = roomGuests(visit, list, light, camera, audio)
    return {
      update(dt, point) {
        guests.prepare()
        advance(dt, visit)
        return guests.draw(clock, dt, point)
      },
      dispose: guests.dispose,
      list,
    }
  }
  return { street, enter, resident: (door) => door.kind === 'home' && homes.get(door.seed) }
}
