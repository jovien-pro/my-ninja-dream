import { V, facing } from '../ruse/scene.js'
import { pushes, sticks } from './commun.js'
import { habitOf, stance } from './regles.js'
import { habits, arrows, prompts, gauges } from './textes.js'

// The small gesture somebody made every day with an object. Plays it in close
// up, and says how it went: end(true), or end(false) after a clumsy one.
const climb = 0.52

export function habit(s, room, item, end, others = []) {
  const { kind, put } = item, rule = habitOf(kind), g = put.g, home = g.position.clone(), push = pushes()
  let count = 0, wait = 0, height = 0, step = 0, over = false, rest = 0.35, sway = null
  aim()

  // The hero steps beside the object and turns to it. The picture is taken from
  // the side, wide enough for a face, two hands, and what they are doing.
  function aim() {
    const { x, z, eye, to, fov } = stance(room.inside(home), room.inside(s.hero), home.y - s.base.y, others.map(room.inside)), spot = room.at(x, z)
    s.ctx.place?.(spot.x, spot.z, facing(spot, home), s.floor(spot.x, spot.z))
    s.cam(room.at(...eye), room.at(...to), fov, 0.5)
  }
  function finish(well) {
    over = true
    g.position.copy(home)
    s.tween(0.4, (k) => g.scale.setScalar(1 + 0.12 * Math.sin(k * Math.PI)))
    s.later(well ? 0.7 : 0.45, () => s.free())
    end(well)
  }
  const squash = () => s.tween(0.2, (k) => g.scale.set(1 + 0.1 * Math.sin(k * Math.PI), 1 - 0.22 * Math.sin(k * Math.PI), 1 + 0.1 * Math.sin(k * Math.PI)))
  function slide(dir) {
    const { x, y } = sticks[dir], to = room.at(x, 0).sub(room.at(0, 0)).multiplyScalar(0.12)
    sway = V(to.x, y * 0.1, to.z)
    s.tween(0.26, (k) => g.position.copy(home).addScaledVector(sway, Math.sin(k * Math.PI)))
  }

  return {
    hint() {
      if (over || rest > 0) return {}
      if (rule.tap) return count < rule.tap ? { press: true, key: 'geste', think: 1.2 } : {}
      if (rule.path) return s.time - wait < 0.3 ? { stick: { x: 0, y: 0 } } : { stick: sticks[rule.path[step]], key: 'geste', think: 1.2 }
      return { hold: height < (rule.lift[0] + rule.lift[1]) / 2, key: 'geste', think: 1.2 }
    },
    update(dt, c) {
      if (over) return
      if ((rest -= dt) > 0) return
      if (rule.tap) {
        if (c.pressed) {
          count++
          wait = 0.62
          squash()
          s.string(294 + 40 * count)
          if (count > rule.tap) return finish(false)
        } else if (count && (wait -= dt) <= 0) return finish(count === rule.tap)
      } else if (rule.path) {
        const dir = push(c)
        if (dir) {
          wait = s.time
          slide(dir)
          if (dir !== rule.path[step]) return finish(false)
          s.string(330 + 55 * step)
          if (++step === rule.path.length) return finish(true)
        }
      } else {
        const [low, high] = rule.lift, was = height
        if (c.held) height += dt * climb
        else if (height) return finish(height > low && height < high)
        if (height >= 1) return finish(false)
        g.position.y = home.y + 0.42 * height
        if (Math.floor(was * 8) !== Math.floor(height * 8)) s.string(262 + 200 * height)
      }
      s.ui.show({
        title: item.o.name,
        rows: [{ text: habits[kind], tone: 'now' }, ...(rule.path ?? []).map((d, i) => ({ text: arrows[d], tone: i < step ? 'ok' : i === step ? 'now' : 'dim' }))],
        gauges: rule.lift ? [{ name: gauges.lift, value: height, from: rule.lift[0], to: rule.lift[1] }] : [],
        prompt: rule.path ? { move: prompts.paths } : { act: rule.tap ? prompts.tap : prompts.lift },
      })
    },
  }
}
