import { phase } from '../ruse/scene.js'
import { accord } from './accord.js'
import { deux } from './deux.js'
import { ordre } from './ordre.js'
import { oreille } from './oreille.js'
import { medals } from './regles.js'
import { phases } from './textes.js'

// The score, the rings and the walls of posts live outside the stage: they go with it.
const act = (id, play) => {
  let k
  const p = phase(id, ...phases[id], (s) => {
    const live = play(s)
    // Kept with the stage: closed at once, a phase may never have been built.
    k = s.rung = live.k
    return live.tick ?? ((dt, time, c) => {
      k.step(dt, c)
      if (k.failed) return { failed: k.failed }
      const done = live.play(dt)
      return k.failed ? { failed: k.failed } : { ...k.out, done }
    })
  })
  return {
    ...p,
    start(ctx) {
      const live = p.start(ctx)
      return {
        ...live,
        clear() {
          live.stage.rung?.clear()
          live.clear()
        },
      }
    },
  }
}
export default { id: 'carillon', phases: [act('oreille', oreille), act('ordre', ordre), act('deux', deux), act('accord', accord)], medals }
