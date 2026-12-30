import { Euler, Quaternion, Vector3 } from 'three'
import { phaseOf } from '../../strikeMotion.js'
import { abs, atan2, clamp, exp, hypot, max, sin, step } from './moule.js'

// The eyes acquire the opponent first, then the neck takes up most of the
// turn. Work in the skull's frame, after stance, attack and dodge. Neither
// actor has to update the other's skeleton, even during a change of target.
export function duelFocus({ root, waist, chest, skull, eye, made }, style, habit) {
  const local = new Vector3(), origin = new Vector3(), head = new Quaternion(), turn = new Euler(0, 0, 0, 'YXZ')
  const eyeAbovePivot = eye - .001 * made.pivot[1]
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  const result = { x: 0, y: 0, face: {}, close: 0, alert: false }
  let yaw = 0, pitch = 0, spent = 0
  function aim(dt, state, follow, chin, low) {
    const target = state.rival
    let x = 0, y = 0, see = 0
    if (target) {
      // Use this frame's crouch and lean. The target position and the
      // actor root share scene coordinates, including floating-origin shifts.
      origin.set(0, eyeAbovePivot, -.09).applyQuaternion(skull.quaternion).add(skull.position)
        .applyQuaternion(chest.quaternion).add(chest.position)
        .applyQuaternion(waist.quaternion).add(waist.position).multiply(root.scale).applyQuaternion(root.quaternion)
      local.subVectors(target, root.position).sub(origin)
      // Look just under the eyes. A sweep draws the eyes to the hips.
      local.y += (state.rivalEye ?? 1.53) - .125 - low
      const space = hypot(local.x, local.z)
      head.copy(root.quaternion).multiply(waist.quaternion).multiply(chest.quaternion).multiply(skull.quaternion)
      local.applyQuaternion(head.invert())
      x = atan2(-local.x, -local.z)
      y = atan2(local.y, hypot(local.x, local.z))
      // Lose sight behind the shoulder, rather than snapping across ±π.
      see = step(.15, .55, space) * (1 - step(.92, 1.53, abs(x)))
    }
    const gain = follow * see * (reduced?.matches ? .48 : 1)
    yaw += (clamp(.82 * x, -.48, .48) * gain - yaw) * (1 - exp(-dt * 13 * style.tempo))
    pitch += (clamp(.75 * y - chin, -.24, .26) * gain - pitch) * (1 - exp(-dt * 11 * style.tempo))
    skull.quaternion.multiply(head.setFromEuler(turn.set(pitch, yaw, 0)))
    // The face is sculpted in millimetres, facing +Z before binding. Eye
    // coordinates therefore run opposite model X. Keep a little white visible.
    result.x = (x - yaw) * 13.2 * see
    result.y = (y - pitch) * 11.6 * see
  }

  return function read(dt, s, settling, t) {
    const state = s.battle
    if (!state?.combat || s.focus || s.voice || s.gesture?.dialogue) {
      yaw = pitch = spent = 0
      return null
    }
    const move = s.release?.sword ? s.release : null
    // The adversary can hold a telegraph at 15%, the player can hold a
    // charge. Keep the lips compressed until the actual release in both cases.
    const u = move ? phaseOf(move, move.phase ?? 0) : 0
    const load = step(0, .13, u) * (1 - step(.25, .42, u))
    const drive = step(.22, .42, u) * (1 - step(.51, .76, u))
    const heavy = move?.heavy || move?.finish || move?.launcher || move?.action === 'both'
    const exhale = drive * (heavy ? 1 : move?.armed ? .60 : .73)
    const dodge = state.evasion ? sin(Math.PI * clamp(state.evasion.phase)) : 0
    const parry = clamp(state.parry || 0), brace = state.guarding ? 1 : 0
    const technique = !move && (s.cast > 0 || s.release) ? 1 : 0
    const incoming = state.danger && state.danger !== 'help' ? 1 : 0
    const hit = state.reaction, age = hit?.age ?? 0
    const guarded = hit?.kind === 'brace' || hit?.contact === 'guard' || hit?.contact === 'parry'
    const turned = hit?.contact === 'turned'
    const weight = guarded ? .2 : turned || hit?.kind === 'shrug' ? .34 : hit?.kind === 'light' ? .79 : 1
    const flinch = hit ? weight * step(-.012, .032, age) *
      (1 - step(.22, .91, age / (hit.duration || .46))) : clamp(state.flinch || 0)
    const gut = hit?.zone === 'gut', high = hit?.zone === 'high' || hit?.zone === 'head'
    // Reflex blink precedes the breath. Open again before the shoulders
    // settle so the fighter can find the opponent during the recovery.
    result.close = hit ? weight * (high ? 1.34 : gut ? .53 : .82) *
      step(-.009, .032, age) * (1 - step(.067, high ? .212 : .165, age)) : flinch
    result.alert = !!(incoming || move || dodge || technique || hit || parry)
    const exertion = max(exhale, flinch, .54 * parry, .44 * dodge)
    spent = max(exertion, spent * exp(-dt * 4.3 * style.tempo))
    const release = max(0, spent - exertion) * (1 - load)
    const alert = turned ? 2 * flinch : incoming * (1 - max(brace, load, drive, flinch, parry))
    const strain = max(load * .78, drive, parry, .61 * technique, .66 * brace, .56 * dodge)
    const g = result.face
    g.frown = clamp(.4 + .67 * habit.focus + .55 * strain - .34 * flinch)
    g.browIn = style.brow * (.56 * flinch + .085 * release)
    g.browOut = style.brow * (.31 * alert + .18 * load + .21 * parry)
    g.squint = .08 + habit.focus * .15 + .21 * strain + .19 * flinch
    g.wide = .46 * alert + .09 * release
    g.smile = habit.smile * .36 * (1 - max(strain, flinch, incoming))
    g.sad = (.11 + .16 * style.curl) * (1 - g.smile) + .18 * strain + .46 * flinch
    g.shut = 0
    g.open = style.jaw * max((.49 + .093 * style.echo) * exhale, (gut ? .55 : .32) * flinch,
      .16 * release, .12 * parry, (.03 + .026 * sin(t * habit.pace)) * (1 - load))
    g.broad = .26 * exhale + .13 * load + .18 * parry + (gut ? 0 : .18) * flinch
    g.round = .18 * release + (gut ? .23 * flinch : 0)
    // Let acrobatics and the authored contact pose lead. The eyes can
    // still follow while the head is committed to the blow.
    const free = (1 - step(0, .2, settling)) * (1 - max(flinch, dodge, .78 * drive))
    aim(dt, state, free, .042 + .044 * strain, state.danger === 'sweep' ? .48 : 0)
    return result
  }
}
