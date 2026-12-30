import { phase } from '../ruse/scene.js'
import { knockStone } from './decor.js'
import { sanctuary } from './lieu.js'
import { memory, opening } from './recits.js'
import { verdict } from './regles.js'
import { gate, labels, phases, storms } from './textes.js'
import { lumiere } from './salles/lumiere.js'
import { eau } from './salles/eau.js'
import { poids } from './salles/poids.js'
import { echo } from './salles/echo.js'
import { ombre } from './salles/ombre.js'
import { coeur } from './coeur.js'

const rooms = { lumiere, eau, poids, echo, ombre }

// The first time, there is nothing but a ring in the ground.
function arrive(s, k, then) {
  const { run, door, ground } = k, deep = -6.6
  const sink = (v) => {
    door.root.position.y = k.level + v
    ground.g.position.y = Math.max(-0.7, v * 0.12)
    ground.g.visible = v > deep + 0.1
    door.root.visible = v > deep + 0.05
  }
  sink(deep)
  const ring = k.set(0, s.root), p = k.D(0, 3.4)
  ring.g.position.set(p.x, p.y, p.z)
  ring.g.rotation.y = s.yaw()
  ring.g.visible = true
  ring.prop(knockStone)
  const post = k.post({
    on: { x: 0, z: 3.4 }, fixed: true, clean: true, label: gate.knock,
    use() {
      post.clear()
      // One knock is enough, once one knows her.
      if (!run.alone) {
        s.bell(392)
        s.burst(p)
        if (!run.visits) s.later(0.35, () => s.bell(392))
      }
      k.glance(k.D(-3.6, 9.4, 1), k.D(0, 0.4, 2.3), 52, 5.6)
      s.later(0.9, () => {
        s.ctx.passers?.(false)
        k.rumble(2.6)
        ring.g.visible = false
        s.tween(2.8, (t) => sink(deep * (1 - t * t * (3 - 2 * t))), () => {
          k.wall()
          k.scene(k.tale.hello(k.memo()), then)
        })
      })
    },
  })
  k.begin({ kind: 'seuil', calm: true, over: false, text: gate.goal, hint: () => k.reach(post, 'ring', 1.5) })
  // Nobody dares to knock? She cannot stand it.
  s.later(35, () => {
    if (!k.posts.has(post)) return
    run.alone = 1
    door.say('lasse')
    post.use()
  })
}

// After a failure she says a word about it. Then the room comes back.
function resume(s, k, then) {
  const { run, door, plan } = k, { failures } = s.run
  s.ctx.passers?.(false)
  k.wall()
  if (failures > (run.seen ?? 0)) door.say(failures < 2 ? 'retour' : failures === 2 && !plan.short && run.opened < 3 ? 'allege' : 'retour2')
  run.seen = failures
  s.later(1.4, then)
}

function visit(s, first, extra = false) {
  const k = sanctuary(s, first), { run, plan, door } = k, last = extra ? plan.rooms.length - 1 : first
  let room = null, index = Math.max(first, Math.min(run.room, last)), done = false, leaving = true
  const enter = () => {
    leaving = false
    // After two failures she takes the hardest part away, and denies it.
    room = rooms[plan.rooms[index]](k, plan.short || s.run.failures > 1)
    k.begin(room)
    room.begin()
  }
  const announce = () => {
    const storm = storms[s.twist]
    if (!storm) return enter()
    s.ui.banner(storm.rule, labels.storm)
    k.scene([{ who: 'G', text: storm.say, mood: 'doute' }], enter)
  }
  // Between two rooms the door opens a little more, and the evening goes on.
  const leave = () => {
    const kind = plan.rooms[index]
    leaving = true
    room.clear()
    room.sink()
    room.gauge = null
    k.board('', [])
    run.room = ++index
    const end = index > last, part = index < 3 ? index - 1 : end ? 2 : null
    const next = () => (end ? (done = true) : enter())
    s.later(1, () => {
      k.glance(k.D(part === 1 ? 2.2 : -2.2, 6.4, 1.5), k.D(0, 0, 1.9), 46, 3.6)
      if (part === null) {
        door.say('encore')
        return s.later(4, next)
      }
      run.opened = part + 1
      const m = k.memo()
      k.scene([
        () => door.open(part), opening(kind, m, door.pick),
        ...[k.tale.first, k.tale.second, (m) => [memory(m), ...k.tale.third(m)]][part](m),
      ], next)
    })
  }
  s.hint = k.hint
  if (first === 0 && !run.hello) arrive(s, k, announce)
  else resume(s, k, enter)
  return (dt, time, c) => {
    const out = k.tick(dt, c)
    if (!leaving) {
      room.tick(dt)
      if (room.over) leave()
    }
    return { ...out, done }
  }
}

// The heart: one room, one candle, and the end of the story.
function core(s) {
  const k = sanctuary(s, 3)
  let room = null
  s.hint = k.hint
  resume(s, k, () => {
    room = coeur(k)
    k.begin(room)
    room.begin()
  })
  return (dt, time, c) => {
    const out = k.tick(dt, c)
    room?.tick(dt)
    return { ...out, done: !!room?.over }
  }
}

// The gate is a wall of the street for as long as the phase lasts.
const act = (id, words, build) => {
  const it = phase(id, ...words, build)
  return { ...it, start(ctx) {
    const running = it.start(ctx)
    return { ...running, clear() {
      running.stage.unwall?.()
      running.clear()
    } }
  } }
}
export default {
  id: 'sanctuaire',
  phases: [
    act('salle1', phases[0], (s) => visit(s, 0)),
    act('salle2', phases[1], (s) => visit(s, 1)),
    act('salle3', phases[2], (s) => visit(s, 2, true)),
    act('coeur', phases[3], core),
  ],
  medals: (run) => verdict({ scratches: run.sanctuaire?.scratches ?? 99, failures: run.failures }),
}
