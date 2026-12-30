// After a failure the world takes a breath before the phase starts again. Its set stays
// there meanwhile: without it the storm lifts, the water goes, the props vanish, and
// everything comes back a second later. It leaves when the next one is about to stand
// there, or with the whole trial when the player gives up.
//   phases: list.map((p) => steady({ id, name, goal, start }))
const waiting = new WeakMap()

export function steady(phase) {
  const begin = phase.start
  return Object.assign(phase, {
    start(ctx) {
      waiting.get(ctx.run)?.()
      const own = begin.call(this, ctx)
      let failed = false
      // Everything else, watch and the rest, is still the phase's own.
      return Object.assign(Object.create(own), {
        update(dt, time, input) {
          const result = own.update(dt, time, input)
          failed = !!result?.failed
          return result
        },
        clear() {
          if (!failed || !ctx.root?.parent) return own.clear()
          const leave = () => {
            ctx.root.removeEventListener('removed', leave)
            if (waiting.get(ctx.run) === leave) waiting.delete(ctx.run)
            own.clear()
          }
          waiting.set(ctx.run, leave)
          ctx.root.addEventListener('removed', leave)
        },
      })
    },
  })
}
