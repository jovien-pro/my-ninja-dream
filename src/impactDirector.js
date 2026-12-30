import { impactGround } from './impactGround.js'
import { impactFx } from './impactFx.js'
import { V, clamp, sin, cos } from './geo.js'

// Seconds of hit stop, camera impulse, lens punch. Use a short real-time
// clock so an impact can't slow its own recovery or change the combo clock.
const accents = {
  light: [0.019, 0.21, 1.12],
  heavy: [0.051, 0.56, 2.3],
  taken: [0.039, 0.42, -1.7],
  guard: [0.027, 0.18, 0.74],
  parry: [0.098, 0.47, 3.65],
  evade: [0.066, 0.12, -1.24],
  launch: [0.064, 0.71, 2.9],
  chase: [0, 0.13, -3.3],
  air: [0.047, 0.45, 1.65],
  slam: [0.076, 0.78, 3.8],
  ground: [0.092, 1, -4.35],
  break: [0.11, 0.9, 4.2],
  shatter: [0.09, 0.85, -3],
  finish: [0.16, 1, 5.5],
}

export function impactDirector(scene, audio, sim) {
  const reduce = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  const sparks = impactFx(scene, audio, sim.floor)
  const ground = impactGround(scene, sim.floor, reduce)
  const center = V()
  let contact = null
  let pause = 0,
    age = 1,
    force = 0,
    lens = 0,
    framing = 0,
    tracking = 0,
    rise = 0,
    distance = 0,
    tilt = 0
  function reset() {
    pause = force = lens = framing = tracking = rise = distance = tilt = 0
    age = 1
    contact = null
    sparks.clear()
    ground.clear()
  }
  function hit(point, dir, kind, armed, strike) {
    // One sound, lens impulse and freeze per swing. The other bodies still
    // get sparks at their own point of contact.
    if (strike?.secondary && (age === 0 || contact)) {
      sparks.hit(point, dir, kind, armed, true, strike)
      return
    }
    // The animation solver runs after the hit test. Sample the contact
    // limb on that same frame, once the new joint transforms are available.
    if (strike && !strike.secondary && !armed && !strike.air && !strike.launcher && !contact)
      contact = { point, dir, kind, armed, action: strike.action, strike }
    else sparks.hit(point, dir, kind, armed, false, strike)
    ground.hit(point, dir, kind, strike)
    let [freeze, strength, zoom] = accents[kind]
    if (strike?.edgeEnd && kind === 'heavy' && !strike.intoSpin) {
      freeze = .069
      strength = .64
      zoom = 3.2
    } else if (strike?.precise && kind === 'light') {
      freeze = .036
      strength = .32
      zoom = 2.08
    } else if (strike?.edgeChain && kind === 'light') {
      freeze = .012
    }
    pause = Math.max(pause, freeze)
    force = Math.max(strength, force * clamp(1 - age / 0.2))
    age = 0
    lens = zoom
  }
  const joint = V()
  function afterPose(player) {
    if (!contact) return
    const { point, dir, kind, armed, action } = contact
    const limb = player.rig?.limbs?.[action === 'back' || action === 'left' ? 0 : 1]
    if (limb && !player.beast) {
      const kick = action === 'kick' || action === 'lowkick' || action === 'heel'
      const part = kick ? limb.foot : action === 'knee' ? limb.shin : limb.wrist
      part?.getWorldPosition(joint)
      // Limit the correction to the near side of the victim even when
      // a turning blow has already passed through the centre on a slow frame.
      if (part && joint.distanceToSquared(point) < 0.64)
        point.lerp(joint.addScaledVector(dir, 0.08), 0.68)
    }
    sparks.hit(point, dir, kind, armed, false, contact.strike)
    contact = null
  }
  function clock(dt, target) {
    age += dt
    const frozen = Math.min(pause, dt)
    pause -= frozen
    // Let the elbow and blade keep travelling through a contact instead of
    // pinning a fast string on the same frame at 30 Hz.
    const gameDt = dt - (force < 0.32 ? 0.63 : 0.88) * frozen
    sparks.update(gameDt + frozen * 0.27, target)
    ground.update(gameDt + frozen * 0.27)
    return gameDt
  }
  function frame(dt, duel, enabled, close = 0) {
    const target = duel.position
    const active = enabled && target && duel.airStage
    const up = active ? target.y - sim.p.y : 0
    const chasing = duel.pursuing
    const down = duel.airStage === 'slam' || duel.airStage === 'ground'
    const follow = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k))
    framing = follow(framing, close, 10)
    tracking = follow(tracking, active ? 1 : 0, active ? 13 : 6.5)
    rise = follow(rise, clamp(0.59 * up, -2.8, 3.85), chasing ? 27 : 24)
    distance = follow(distance, active ? (down ? 1.05 : chasing ? 0.45 : 0.74) + 0.76 * Math.abs(up) : 0, 15)
    tilt = follow(tilt, active ? (down ? 0.23 : chasing ? -0.105 : -0.17) : 0, 8.5)
    center.copy(sim.p)
    if (target && enabled) center.lerp(target, 0.5 * Math.max(tracking, framing))
    return {
      center,
      framing: enabled ? framing : 0,
      height: enabled ? rise - 0.23 * tracking : 0,
      zoom: enabled ? distance : 0,
      tilt: enabled ? tilt : 0,
      tracking: enabled ? tracking : 0,
    }
  }
  function shake(camera) {
    if (reduce?.matches || age > 0.27) return
    const e = (1 - age / 0.27) ** 3
    camera.translateX(0.074 * e * force * sin(120 * age))
    camera.translateY(0.096 * e * force * cos(98 * age))
    camera.rotateZ(0.019 * e * force * sin(84 * age))
    // A projection offset is transient. Do not feed the punch into the
    // regular third-person FOV damper on the following frame.
    const magnification = 1 + e * lens * 0.017
    camera.projectionMatrix.elements[0] *= magnification
    camera.projectionMatrix.elements[5] *= magnification
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
  function shift(delta) {
    sparks.shift(delta)
    ground.shift(delta)
  }
  return { hit, afterPose, clock, frame, shake, reset, technique: ground.technique, shift }
}
