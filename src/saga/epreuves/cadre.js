// Shared frame of the great trials: phases, checkpoints, second chances, medals.
// This is the contract between a trial and the world.
//
//   export default { id, phases: [{ id, name, goal, start(ctx) }], medals(run) }
//   start(ctx) returns { update(dt, time, input), clear() }
//   medals(run) returns 1, 2 or 3
//   run.faits   { 'chunin.tomoe': 'tenu' }: at the end of the trial they join the facts of the
//               story, where a dialogue reads them like any other (is, flag, not)
//
// COORDINATES. Everything below is in world metres, like places.js: `at`,
// targets, actors, camera. The origin of the 3D scene moves while travelling,
// so never attach anything to the scene itself: use ctx.root. y is a height.
//
// update returns, all optional:
//   target  { name, x, z } for the compass
//   text    one line under the goal          meter  0 to 1       score  number
//   hold    true: the hero stands still and the stick belongs to the trial
//   view    { from: {x,y,z}, to: {x,y,z}, fov }: camera, for as long as it is given
//   done    true: next phase                 failed  a sentence, restarts the phase
// The world shows name, goal, text, meter and compass. A trial draws the rest.
//
// input, one object for every trial, already merged from keyboard, pad, touch:
//   x, y      -1 to 1, right and forward     run    sprint is held
//   pressed   the action button, this frame only (C or Enter, Y on a pad, touch)
//   held, released   same button             act    same as pressed
//   strike    a blow leaves this frame (U or click, X on a pad, touch)
//   cancel    this frame only (X, B on a pad)
// Space is a jump, and counts as the action button only while `hold` is true.
// Without hold, the hero moves, jumps and climbs normally. dt never exceeds 0.05.
//
// ctx:
//   at, options, run    the place, the quest's `with`, and a free object kept between phases.
//                       Plain numbers, texts and lists only: wars and exams save it, and
//                       start again at their last phase. A phase never relies on what the
//                       previous one left in the scene.
//   root                a T.Group in world metres, emptied by the world at the end
//   hero()              { x, y, z, yaw, speed, grounded }
//   floor(x, z, y)      height of the ground or roof at or just above y
//   place(x, z, yaw, y) moves the hero, for a restart or a fall. Under 120 m it is a plain
//                       step, without any loading. y: a given height, such as a roof
//   actor(who, spot)    who: an id of the book, or { kind: 0 to 9, seed }
//                       spot: { x, z, yaw }. Returns { p, root, face(yaw), walk(to, pace),
//                       drive({ x, y, z, yaw, speed }), gesture(name), clear() }
//                       A person already in the street is borrowed, then given back.
//                       p is a copy at each reading, and root is null until the person has
//                       been drawn once: keep your own position and go through drive.
//   say(who, text, extra)   a subtitle. The trial goes on.
//   talk(id, done)      a written conversation with its choices. The trial waits.
//   fight(foes, done, { hp, terms })
//                       a duel. foes: one or a list of 1 to 3, each an id of the book or
//                       { name, person, level, school }. done(won, d): d.left when the player
//                       walked away, d.refused when there was no room. hp: health of the hero at
//                       the start, 1 to 100. The trial waits, except watch(dt, time) of its
//                       phase, optional, which keeps the crowd alive during the duel.
//                       terms, all optional:
//                         ring    { x, z, radius, out: 'loss' | 'wall' }, in world metres
//                         limit   seconds        late   'loss' | 'win' | 'points'
//                         verdict(report)  every frame, returns 'win', 'loss' or nothing
//                         title   a short sentence shown at the start
//                       Lists, hp and terms work once src/saga/melee/ is plugged in. Until
//                       then the first opponent fights alone, without special rules.
//   conclude(end)       ends the current duel, 'win' or 'loss'
//   hour(h)             0 day, 1 dusk, 2 night, for the light only. Ask for it at the start of
//                       each phase and never put it back: the world does, at the very end.
//                       Between two phases or after a failure the sky must not blink.
//   passers(on)         false: the ordinary people of the street leave at once (walkers,
//                       travellers, shopkeepers). true: they come back. The named characters
//                       and the people of the story stay. The world brings everybody back
//                       at the end, even when the trial is abandoned or the game is closed.
//                       They vanish on the spot: call it behind a cut or a wide view. Call it
//                       at the start of each phase that needs it, since a saved game may
//                       start again at any phase.
//   solids(list)        temporary walls: { x, z, w, d, h, a }, w and d are half sizes, a is
//                       an angle. Returns a function that removes them.
//   book, save          to read. Write with run and medals only.
//   game                scene, actors, celMat, sim, env, camera, bell, burst, notify, yaw, music,
//                       light (renderer lighting and uniforms), fx (particles), spell (techniques)
// In a Node test, only at, options and run are sure to exist.
export const mercyAfter = 3
const breath = 1.6

export function playTrial(trial, ctx) {
  const run = ctx.run ?? { score: 0, seconds: 0, failures: 0, skipped: 0 }
  const context = { ...ctx, run }
  let index = Math.min(ctx.from ?? 0, trial.phases.length - 1), tries = 0, pause = 0, reason = '', phase, over = null
  const open = () => (phase = trial.phases[index].start(context))
  const close = () => {
    phase?.clear()
    phase = null
  }
  function advance() {
    close()
    tries = 0
    if (++index < trial.phases.length) {
      ctx.reached?.(index, run)
      return open()
    }
    const best = Math.min(3, Math.max(1, trial.medals?.(run) ?? 2))
    over = { done: true, medal: run.skipped ? 1 : best, run }
  }
  const status = (extra) => {
    const p = trial.phases[Math.min(index, trial.phases.length - 1)]
    return { phase: index, phases: trial.phases.length, name: p.name, goal: p.goal, mercy: !over && tries >= mercyAfter, ...extra }
  }
  open()
  return {
    update(dt, time, input = {}) {
      if (over) return status(over)
      if (pause > 0) {
        pause -= dt
        if (pause <= 0) open()
        return status({ text: reason, resting: true })
      }
      run.seconds += dt
      const result = phase.update(dt, time, input) || {}
      if (Number.isFinite(result.score)) run.score = result.score
      if (result.failed) {
        tries++
        run.failures++
        reason = result.failed
        pause = breath
        close()
        return status({ text: reason, resting: true })
      }
      if (result.done) {
        advance()
        return status(over ?? { text: '' })
      }
      return status(result)
    },
    // Offered after three failures, so that the story never stops on a trial.
    skip() {
      if (over || tries < mercyAfter) return false
      pause = 0
      run.skipped++
      advance()
      return true
    },
    watch: (dt, time) => phase?.watch?.(dt, time),
    clear: close,
    get over() { return !!over },
  }
}
