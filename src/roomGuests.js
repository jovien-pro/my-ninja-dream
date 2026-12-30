import { V, clamp, cos, sin, seedGeometry } from './geo.js'
import { localWalker } from './crowd.js'
import { indoorPath } from './outingPaths.js'
import { roomPose } from './roomPose.js'
import { mealProps } from './roomMeal.js'
import { poseClock, turnToward } from './streetMotion.js'

const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const angle = (a) => Math.atan2(sin(a), cos(a))

function linesFor(item, index) {
  if (item.meal === 'ramen')
    return [
      [
        'Je prends toujours la même place. D’ici, je vois le cuisinier étirer les nouilles.',
        'Le secret, c’est de les manger avant que la vapeur disparaisse.',
      ],
      [
        'J’ai suivi l’odeur du bouillon depuis le coin de la rue.',
        'Un dernier bol, et je rentre avant la nuit.',
      ],
      [
        'J’aime bien venir près de la fenêtre.',
        'Je regarde passer les marchands en attendant que le bouillon refroidisse.',
      ],
      ['Tu as goûté l’œuf mariné ?', 'Je le garde toujours pour la fin.'],
    ][index % 4]
  if (item.meal === 'tea')
    return [
      'Laisse infuser encore un instant. Tu vois les feuilles qui se déplient ?',
      'La deuxième tasse est souvent la plus douce.',
    ]
  if (item.room.style === 'academy' || item.room.style === 'library')
    return [
      'Il y a un dessin dans la marge de ce cahier.',
      'On dirait un plan des ruelles qui mènent au vieux pont.',
    ]
  return ['Ça fait du bien de poser son sac un moment.', 'Je reprendrai la route après cette petite pause.']
}

function options(visit, person, night) {
  const { items, door } = visit
  const main = items.filter((a) => a.room.id === 'main')
  if (night) {
    const beds = items.filter((a) => a.type === 'sleep' && a.room.floor < 2)
    if (door.kind === 'home' && (person.road ? person.index % 2 === 0 : person.seed % 2 === 0)) beds.reverse()
    if (door.kind === 'inn') beds.sort((a, b) => Math.abs(b.x) - Math.abs(a.x))
    return beds
  }
  if (door.kind === 'ramen') {
    // Leave the two central stools and an approach to each table open.
    const seats = main.filter((i) => i.meal === 'ramen')
    const order = [1, 7, 5, 8, 0, 4, 6, 9]
    const favourite = order.splice(person.index, 1)[0]
    if (favourite >= 6) {
      const opposite = favourite ^ 1
      order.splice(order.indexOf(opposite), 1)
      order.unshift(opposite)
    }
    return [favourite, ...order].map((n) => seats[n]).filter(Boolean)
  }
  if (door.kind === 'clinic') return main.filter((a) => a.type === 'sleep' && a.z < 0)
  const places = main.filter((a) => a.type === 'sit' || a.type === 'kneel')
  if (places.length)
    return places.sort((a, b) => Number(!!b.meal) - Number(!!a.meal) || a.z - b.z || b.x - a.x)
  return items.filter((a) => a.room.id === 'vestibule' && a.type === 'sit')
}

function makeGuest(visit, person, light, night, audio) {
  const choices = options(visit, person, night)
  for (const item of choices) {
    if (item.occupant || item === visit.actions.seat) continue
    const lane = person.road && person.place === 'venue' && item.x < 0 ? -1.27 : 1.27
    const path = indoorPath(visit, item, lane)
    if (!path) continue
    item.occupant = person
    person.lines = linesFor(item, person.index)
    person.limit = path.length + 0.91
    if (person.settled) person.distance = person.limit
    const saved = seedGeometry(person.seed)
    let actor
    try {
      actor = localWalker(visit.scene, light.celMat, person, light.mobile ? 1 : 0)
    } finally {
      seedGeometry(saved)
    }
    let utensils,
      glance = 0,
      passing = 0,
      shift = 0,
      lastYaw,
      lastStep
    const anchor = V(item.x, item.y, item.z)
    const clock = poseClock(person.seed)
    const { root } = actor
    return {
      item,
      night,
      actor,
      draw(t, dt, hero, camera) {
        const { distance: s, elapsed } = person
        const inward = person.place === person.goal && !person.redirect
        const { p, yaw, grade } = path.at(s, inward)
        const blend = smooth((s - path.length) / 0.91)
        const walking = s < path.length
        // Make room for a passing player without shifting a chair or a bed.
        const lateral = (hero.x - p.x) * cos(yaw) - (hero.z - p.z) * sin(yaw)
        const d = p.distanceTo(hero)
        if (!walking || d >= 1.65) passing = 0
        else if (!passing && Math.abs(lateral) < 0.73) passing = lateral >= 0 ? -1 : 1
        const offset = passing * 0.68 * smooth((1.65 - d) / 0.95) * smooth((path.length - s) / 0.69)
        shift += clamp((offset - shift) * (1 - Math.exp(-dt * 10)), -dt * 2, dt * 2)
        const x = p.x + shift * cos(yaw),
          z = p.z - shift * sin(yaw)
        if (walking && Math.abs(grade) < 0.1 && visit.sim.floor(x, z, 0.29, p.y) <= p.y + 0.15) {
          p.x = x
          p.z = z
        }
        root.position.copy(p).lerp(anchor, blend)
        const facing = yaw + angle(item.yaw - yaw) * blend
        root.rotation.y = lastYaw = lastYaw == null ? facing : turnToward(lastYaw, facing, dt, 15)
        const range = root.position.distanceTo(hero)
        root.visible = range < 17 && Math.abs(hero.y - root.position.y) < 4.8 && (!walking || range > 0.5)
        if (!root.visible) return false
        const step = Math.floor((2 * person.stride) / actor.stride)
        if (walking && range < 6 && lastStep != null && lastStep !== step)
          audio.step(false, 0.33 * (1 - range / 6))
        lastStep = step
        const sleeping = item.type === 'sleep'
        const speaking = visit.speaker === person && visit.line >= 0
        const hz = speaking ? 0 : sleeping && blend === 1 ? 12 : range > 8 ? (walking ? 30 : 15) : range > 5 && light.mobile ? 30 : 0
        const elapsedPose = clock(t, hz)
        if (elapsedPose) {
          const time = t + (person.seed % 61)
          actor.speaking = speaking
          actor.walk(time, person.stride, walking, grade, hero)
          const finished = person.road && person.place === 'venue' && elapsed >= person.duration
          const meal =
            item.meal && blend > 0.99 && (inward || person.delay > 0) && !speaking && !finished
              ? item.meal
              : null
          const period = 5.4 + 1.4 + (person.seed % 12) * 0.17
          const phase = (elapsed + person.index * 1.35 + 0.46) % period
          const progress = clamp(phase / 5.4)
          const pose = meal ? (item.type === 'kneel' ? 'kneel-' : '') + meal : item.type
          const props = roomPose(actor, pose, time, blend, progress)
          if (props && !utensils) utensils = mealProps(actor.anchor, light.celMat)
          item.showDish?.(!props)
          utensils?.update(meal, props, progress, time)
          if (!sleeping && blend > 0.9) {
            const gaze = angle(Math.atan2(item.x - hero.x, item.z - hero.z) - item.yaw)
            const target = clamp(gaze, -0.64, 0.64) * (speaking ? 0.94 : meal ? 0.05 : 0.32)
            glance += (target - glance) * (1 - Math.exp(-elapsedPose * 8))
            actor.rig.skull.rotation.y += glance * smooth((blend - 0.9) * 10)
          }
          actor.commit(time)
        }
        // Keep the frame clear if the player swings the camera past a guest.
        const rel = V().copy(root.position).sub(camera.position)
        if (Math.hypot(rel.x, rel.z) < 0.43 && rel.y > -1.94 && rel.y < 0.3) root.visible = false
        return !sleeping && blend === 1 && range < 2.36 && item.room === visit.zone
      },
      dispose() {
        if (item.occupant === person) delete item.occupant
        item.showDish?.(true)
        utensils?.dispose()
        actor.dispose()
      },
    }
  }
}

export function roomGuests(visit, list, light, camera, audio) {
  const actors = new Map(),
    waiting = new Map()
  const hasBedroom = visit.items.some((i) => i.type === 'sleep' && i.room.floor < 2)
  function release(person) {
    actors.get(person)?.dispose()
    actors.delete(person)
  }
  function prepare() {
    for (const person of list) {
      if (person[person.place]?.seed !== visit.door.seed) continue
      if (person.delay > 0 && person.distance === 0) continue
      person.hasBedroom = hasBedroom
      const night = person.bed
      const current = actors.get(person)
      if (current?.night === night) continue
      if (current) release(person)
      // Some buildings have no beds. Retry only when a place opens up.
      const last = waiting.get(person)
      if (last?.night === night && last.seat === visit.actions.seat && last.count === actors.size) continue
      const guest = makeGuest(visit, person, light, night, audio)
      if (guest) {
        actors.set(person, guest)
        waiting.delete(person)
      } else waiting.set(person, { night, seat: visit.actions.seat, count: actors.size })
    }
  }
  function draw(clock, dt, hero) {
    let nearby,
      best = Infinity
    for (const [person, guest] of actors) {
      if (person[person.place]?.seed !== visit.door.seed) {
        release(person)
        continue
      }
      const near = guest.draw(clock, dt, hero, camera)
      if (near) {
        const d = guest.actor.root.position.distanceTo(hero)
        if (d < best) {
          best = d
          nearby = person
        }
      }
    }
    return nearby
  }
  return {
    prepare,
    draw,
    dispose() {
      for (const person of actors.keys()) release(person)
    },
  }
}
