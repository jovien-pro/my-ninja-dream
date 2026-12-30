import { Quaternion } from 'three'
import { V, clamp, sin, cos } from '../../geo.js'
import { ease } from '../../strikeMotion.js'
import { t } from '../../i18n.js'
import { bearing, planar } from './space.js'
import { ultimateFx } from './ultimateFx.js'

// Angles relative to the line joining the actors. A new shot starts on
// action, not after a timer in real time, so hit stop also holds the lens.
const shots = {
  rush:  [1.32, 1.73, .12, -.04, 1.15, .16],
  orbit: [1.63, 1.19, .45, .05, 1.89, .38],
  rise:  [1.22, 1.60, -.08, .39, 1.43, .22],
  bind:  [1.08, 1.36, .69, .18, 1.78, .43],
  break: [1.54, 1.21, .22, -.09, 1.41, .12],
  flash: [1.74, 1.21, .18, .04, 1.06, .23],
}
// Cut to a second angle on the last wind-up. Stay on the same side of
// the line of action so the target doesn't swap places with the hero.
const close = {
  rush: [2.14, -.12], orbit: [.88, .29], rise: [.97, .58],
  bind: [.92, .36], break: [2.01, -.16], flash: [2.18, .06],
}
const tint = value => '#' + value.toString(16).padStart(6, '0')
const mix = (a, b, t) => a + (b - a) * t

export function cinematic({ duel, scene, light, camera, sim, playerBody, playerName, blade, reduced }) {
  if (!camera?.isCamera || typeof document === 'undefined')
    return { render: (_, draw) => draw(), dispose() {} }
  let cut, fx
  const screen = document.createElement('div')
  screen.id = 'ultimateShot'
  screen.hidden = true
  screen.innerHTML = '<div><small translate="no"></small><b translate="no"></b></div>'
  document.body.append(screen)
  const save = V(), rotation = new Quaternion(), eye = V(), focus = V(), hero = V(), foe = V()
  const origin = V(), forward = V(), near = V(), angle = new Quaternion()
  const masked = []
  function stop() {
    cut = null
    fx?.clear()
    screen.hidden = true
    document.body.classList.remove('inUltimate')
  }
  const listen = duel.watch((event, data) => {
    if (event === 'clear' || event === 'start') stop()
    if (event === 'surge' && data.score) {
      const { style, moves } = data.score
      const end = moves.at(-1), mark = end.cue + .45 * end.duration
      const yaw = bearing(duel.hero, data.foe.pos)
      const side = Math.sin(bearing(duel.hero, camera.position) - yaw) < 0 ? 1 : -1
      cut = { target: data.foe, style, side, mark, start: moves[0].duration, load: end.cue,
        impact: 0, explosion: -1, elapsed: 0, yaw }
      screen.querySelector('small').textContent = playerName?.() || ''
      screen.querySelector('b').textContent = t(style.name)
      screen.style.setProperty('--ink', tint(style.color))
      screen.style.setProperty('--spark', tint(style.accent))
      screen.hidden = false
      document.body.classList.add('inUltimate')
    }
    if (event === 'hit' && cut && data.strike?.assault && !data.strike.secondary) {
      if (data.strike.closing) cut.explosion = 0
      else cut.impact = 1
    }
  })
  // Test along the boom instead of placing the camera on the far side of
  // a roof or a rock. If a close shot has no room, keep the game's framing.
  function room(a, pitch, radius) {
    forward.set(sin(a) * cos(pitch), sin(pitch), cos(a) * cos(pitch))
    for (let d = .19; d <= radius + .18; d += .18) {
      eye.copy(focus).addScaledVector(forward, Math.min(radius, d))
      if (eye.y < sim.floor(eye.x, eye.z, .14, eye.y, true) + .13) return d - .19
    }
    return radius
  }
  function frame(dt, c, body, other, wide, progress, impact) {
    const { pattern } = c.style, side = c.side
    const [a, b, high, low, exit, top] = shots[pattern]
    const intro = c.elapsed < c.start * .57 && c.explosion < 0
    const winding = ease(c.load - .09, c.mark, c.elapsed)
    const run = ease(.12, .66, progress)
    const burst = c.explosion < 0 ? 0 : ease(0, .48, c.explosion)
    const size = Math.max(.74, (body.beast?.eye || 1.52) / 1.52)
    const tall = Math.max(size, other.height / 1.84 || 1)
    const gap = planar(hero, foe)
    const narrow = Math.max(1, .95 / camera.aspect)
    let pitch, dist, turn, roll
    // First shot is from just outside the opponent's shoulder. The fighter's
    // actual face and weapon remain in the scene even as the lens pushes in.
    if (intro && !wide) {
      const q = clamp(c.elapsed / (.57 * c.start))
      turn = c.yaw + side * (2.43 - .45 * q)
      focus.copy(hero)
      focus.y += (body.beast?.eye || 1.48) * .92
      dist = mix(1.86, 1.20, ease(0, 1, q)) * size * Math.sqrt(narrow)
      pitch = .05 - q * .16
      roll = side * (-.076 + .08 * q)
    } else {
      focus.lerpVectors(hero, foe, .46 + .08 * burst)
      focus.y += Math.max(.71, Math.min(tall * .98, 3.8))
      turn = c.yaw + side * mix(mix(a, b, run), exit, burst)
      pitch = mix(mix(high, low, run), top, burst)
      dist = Math.max(3.1 * tall, (gap * .58 + .84 * tall) * 2.1 / camera.aspect)
      if (wide) {
        pitch = Math.max(.29, pitch)
        turn = c.yaw + side * clamp((turn - c.yaw) * side, 1.28, 1.78)
        dist = Math.max(dist, .9 * Math.max(body.beast?.chase || 0, other.beast?.chase || 0) * narrow)
      }
      dist *= 1 + .14 * (1 - run) - .13 * winding + .54 * burst - .043 * impact
      if (pattern === 'bind') dist *= 1.11
      if (!wide && (c.elapsed >= c.load || c.explosion >= 0)) {
        const [cutYaw, cutPitch] = close[pattern]
        turn = c.yaw + side * mix(cutYaw, exit, burst)
        pitch = mix(cutPitch, top, burst)
        dist *= 1 - (1 - burst) * .075 * winding
      }
      if (duel.battle && !wide) {
        dist *= 1 + .83 * burst
        pitch += .28 * burst
        focus.y += .72 * burst
      }
      roll = side * (.047 * sin(progress * 9) + (pattern === 'flash' ? .062 : .026) * impact) * (1 - burst)
    }
    const finish = ease(.44, .85, c.explosion)
    // Keep an unwrapped heading while the player circles their target.
    const wanted = bearing(hero, foe)
    if (!intro && c.explosion < 0) c.yaw += Math.atan2(sin(wanted - c.yaw), cos(wanted - c.yaw)) * (1 - Math.exp(-dt * 7))
    let open = room(turn, pitch, dist)
    if (open < dist * .77) {
      const raised = Math.max(.36, pitch + .37)
      const more = room(turn, raised, dist)
      if (more > open) { pitch = raised; open = more }
    }
    if (open < dist * .63 || finish >= 1) return
    camera.position.copy(focus).addScaledVector(forward.set(sin(turn) * cos(pitch), sin(pitch), cos(turn) * cos(pitch)), open)
    camera.lookAt(focus)
    camera.rotateZ(roll)
    if (finish) {
      // Blend on a sphere: a straight chord would cross the two fighters.
      origin.copy(camera.position).sub(focus)
      near.copy(save).sub(focus)
      const length = near.length()
      angle.setFromUnitVectors(origin.normalize(), near.normalize()).slerp(identity, 1 - finish)
      camera.position.copy(focus).addScaledVector(origin.applyQuaternion(angle), mix(open, length, finish))
      camera.lookAt(focus)
      camera.quaternion.slerp(rotation, finish)
    }
    camera.updateMatrixWorld()
    if (intro && !wide) hide(other.body?.root)
    for (const f of [...duel.fighters, ...duel.allies]) {
      if (f === other) continue
      near.copy(f.pos).sub(camera.position)
      forward.copy(focus).sub(camera.position)
      const k = near.dot(forward) / Math.max(.01, forward.lengthSq())
      if (k >= -.2 && k < 1.15 && near.addScaledVector(forward, -k).lengthSq() < 3.8) hide(f.body?.root)
    }
  }
  const identity = new Quaternion()
  function hide(root) {
    if (root?.visible) { masked.push(root); root.visible = false }
  }
  function render(dt, draw) {
    if (!cut) return draw()
    const c = cut, body = playerBody?.(), other = c.target, pose = blade?.()
    const quiet = reduced(), small = !!light?.mobile
    if (!body?.root || !other.body?.root || (!pose?.assault && c.explosion < 0) ||
        (c.explosion >= .85) || (!duel.active && !duel.result)) {
      stop()
      return draw()
    }
    if (!duel.paused) {
      if (pose?.assault) c.elapsed = pose.cue + pose.phase * pose.duration
      if (c.explosion >= 0) c.explosion += dt
      c.impact = Math.max(0, c.impact - dt * 5.3)
    }
    const burst = clamp(c.explosion / .85)
    const progress = c.explosion >= 0 ? .8 + .2 * burst : clamp(.8 * c.elapsed / c.mark)
    const charge = Math.max(1 - ease(.02, .22, progress), ease(.57, .78, progress) * (1 - ease(.8, .83, progress)))
    const impact = c.impact
    const style = c.style
    const wide = !!(other.beast?.factor || body.beast?.factor)
    save.copy(camera.position)
    rotation.copy(camera.quaternion)
    const visible = body.root.visible
    hero.copy(duel.hero)
    foe.copy(other.pos)
    const up = style.pattern === 'rise' && !wide && !quiet
    const parabola = (lo, hi) => {
      const t = clamp((progress - lo) / (hi - lo))
      return 4 * t * (1 - t)
    }
    const h = up ? 2.32 * parabola(.30, .80) : 0
    const lift = up ? 2.54 * parabola(.24, .80) : 0
    try {
      if (!quiet) {
        body.root.visible = true
        body.root.position.y += h
        other.body.root.position.y += lift
        hero.y += h
        foe.y += lift
        frame(dt, c, body, other, wide, progress, impact)
        fx ??= ultimateFx({ scene, light })
        fx.frame({ hero, foe, style, progress, yaw: bearing(hero, foe), impact, charge: charge * ease(0, .11, progress), burst, side: c.side, small,
          heroHeight: body.beast?.eye ? body.beast.eye * 1.14 : 1.75, foeHeight: other.height })
      } else fx?.clear()
      screen.style.setProperty('--reveal', String(quiet ? 1 : 1 - ease(.23, .42, progress) + ease(.58, .77, progress)))
      screen.style.setProperty('--fade', String(1 - ease(.46, .83, c.explosion)))
      screen.style.setProperty('--glow', String(quiet ? 0 : .16 * (1 - burst) + .32 * charge))
      const speed = c.explosion >= 0 ? 1 - ease(.04, .36, burst) : .22 * impact + .26 * ease(.64, .8, progress)
      screen.style.setProperty('--speed', String(quiet ? 0 : speed))
      if (!quiet && duel.battle && burst < .54) draw(hero, foe)
      else draw()
    } finally {
      if (!quiet) {
        body.root.position.y -= h
        other.body.root.position.y -= lift
        body.root.visible = visible
        camera.position.copy(save)
        camera.quaternion.copy(rotation)
        camera.updateMatrixWorld()
        for (const root of masked) root.visible = true
        masked.length = 0
      }
    }
  }
  return { render, dispose() { stop(); listen(); screen.remove(); fx?.dispose() } }
}
