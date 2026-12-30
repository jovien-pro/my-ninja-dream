import { Color } from 'three'
import { V, TAU, sin, cos, clamp } from '../../geo.js'
import { ease } from '../../strikeMotion.js'
import { aim, lean, look, palm, sink } from './poses.js'
import { brush } from './strikeFx.js'

// Attack timing, then recovery time for the target. A seal holds without
// pushing. A dash crosses the field while a healer attacks from cover.
const arts = {
  rush: { prepare: 0.18, duration: 0.27, stun: 0.38, force: 2, speed: 17 },
  force: { prepare: 0.39, duration: 0.36, stun: 0.64, force: 5.2, speed: 11 },
  bind: { prepare: 0.34, duration: 0.29, stun: 0.24, force: 0, bind: 1.35 },
  heal: { prepare: 0.23, duration: 0.32, stun: 0.34, force: 1.2 },
}
const orb = new Set(['naruto', 'jiraiya'])
const close = new Set([...orb, 'choji', 'bee', 'guy', 'onoki'])
const lightning = new Set(['sasuke', 'kakashi', 'darui', 'kakuzu'])
const step = new Set(['minato', 'shisui', 'obito'])

// A single mesh for the entire sequence, using the same two-tone ink as
// the player's sword. No extra light, bloom pass, texture or sprite sheet.
export function supportArt(scene, spec, body, player) {
  const { person: { character }, technique, color = 0x8feaff, style = 'rush' } = spec
  const { pair, flush, dispose } = brush(scene)
  const timing = arts[style] || arts.rush
  const dash = style === 'rush' || (style === 'force' && close.has(character))
  const dye = new Color(color).multiplyScalar(1.75).toArray()
  const shine = dye.map((v) => 0.58 + v * 0.75)
  const jade = [0.05, 2.3, 0.88]
  const origin = V(), hit = V(), hand = V(), head = V(), right = V(), forward = V()
  const point = V(), inner = V(), edge = V(), up = V(0, 1, 0)
  let target, since = Infinity, pulse = 0, landed = false

  function pose(charge, reach) {
    if (body.hollow || body.beast) return
    const { rig } = body, pool = Math.max(charge, reach)
    const power = style === 'force', stamp = style === 'bind'
    const coil = charge * (1 - reach)
    sink(rig, (power ? 0.19 : 0.11) * coil, 0.035 * coil, 0.075 * coil)
    lean(rig, pool, -0.19 - reach * (dash ? 0.27 : 0.04), stamp ? 0 : coil * 0.44 - reach * 0.42)
    look(rig, pool, 0.14 + 0.16 * reach, stamp ? 0 : 0.37 * (reach - coil))
    for (const limb of rig.limbs) {
      if (stamp) aim(limb, pool, 0.54 + 0.8 * reach, 0.08, 1.72 - reach, 0.56, 0.16)
      else if (limb.s > 0) {
        aim(limb, pool, 0.33 + reach * 1.43, 0.32 - 0.19 * reach, 1.05 - 0.92 * reach, 0.2 * coil)
        palm(limb, pool)
      } else aim(limb, pool, 0.96 - reach * 1.34, 0.3, 0.84, 0.34)
    }
    body.refit?.()
  }
  // Arcs in an arbitrary plane, tapering at both ends.
  function ring(at, x, y, radius, width, angle, amount, ink = dye, lift = 0) {
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, a = angle + TAU * 0.93 * t
      point.copy(x).multiplyScalar(cos(a)).addScaledVector(y, sin(a))
      inner.copy(at).addScaledVector(point, radius - width * sin(Math.PI * t)).y += lift * t
      edge.copy(at).addScaledVector(point, radius).y += lift * t
      pair(i, inner, edge, ink, amount)
    }
  }
  function trail(start, end, amount) {
    const electric = lightning.has(character)
    for (let k = -1; k <= 1; k++) for (let i = 0; i <= 16; i++) {
      const t = i / 16, taper = sin(t * Math.PI)
      const wave = electric ? sin(83 * t + pulse * 17 + k) * 0.16 : sin(6 * t + pulse * 4 + k) * 0.055
      inner.lerpVectors(start, end, t).addScaledVector(right, taper * (0.22 * k + wave))
      inner.y += taper * (wave + 0.17 * k)
      edge.copy(inner).addScaledVector(up, (k ? 0.06 : 0.15) * taper)
      pair(i, inner, edge, k ? dye : shine, amount * (0.35 + t * 0.65))
    }
  }
  function chargeUp(progress, flight) {
    const size = (orb.has(character) ? 0.33 : 0.23) * progress
    ring(head, right, up, size, size * 0.92, pulse * 13, 1)
    ring(head, forward, up, size * 1.13, size * 0.68, pulse * -11, 0.92, shine)
    ring(head, right, forward, size * 1.3, size * 0.6, pulse * 17, 0.94)
    if (flight > 0) trail(dash ? origin : hand, head, 0.9)
  }
  function burst(age) {
    if (style === 'bind' && target?.standing && target.bound) {
      const k = clamp(target.bound / 0.28)
      for (let i = 0; i < 3; i++) {
        point.copy(target.pos).y += 0.18 + i * 0.39
        head.copy(point)
        ring(head, right, forward, 0.65 + 0.18 * (1 - k), 0.19, pulse * 4 + i * 1.7, k, dye, 0.37)
      }
    }
    if (style === 'heal' && age < 0.95) {
      for (let i = 0; i < 2; i++) {
        head.copy(player).y += age * 1.03 + i * 0.15
        ring(head, right, forward, 0.72 - age * 0.22, 0.21, pulse * 6 + i * Math.PI, 1 - age ** 3, jade, 0.36)
      }
    }
    if (age >= 0.41) return
    const fade = 1 - age / 0.41, r = (style === 'force' ? 1.54 : 0.95) * (1 - 0.76 * fade ** 3)
    ring(hit, right, up, r, 0.35 * fade, pulse * 5, fade)
    ring(hit, forward, up, r * 0.87, 0.24 * fade, -pulse * 7, fade, shine)
    ring(hit, right, forward, r * 1.21, 0.24 * fade, pulse * 6, fade)
    if (dash) trail(origin, hit, fade * 0.86)
  }

  return {
    ...timing, dash, style, color, technique,
    begin(pos, foe) {
      target = foe
      since = Infinity
      landed = false
      origin.copy(pos).y += 1
    },
    land(foe) {
      hit.copy(foe.pos).y += 1.09
      since = 0
      landed = true
    },
    draw(mode, age, heading, dt) {
      pulse += dt
      forward.set(-sin(heading), 0, -cos(heading))
      right.set(cos(heading), 0, -sin(heading))
      if (mode === 'crouch' || mode === 'cast') {
        const wind = mode === 'cast' ? 1 : ease(0, timing.prepare, age)
        const travel = mode === 'cast' ? clamp(age / timing.duration) : 0
        pose(wind, ease(0, 0.55, travel))
        hand.copy(body.root.position).addScaledVector(forward, 0.45 + 0.3 * travel)
        hand.y += 1.04 * body.scale
        if (!body.hollow && style !== 'bind') body.rig.limbs.find((l) => l.s > 0)?.wrist?.getWorldPosition(hand)
        head.copy(target.pos).y += 1.08
        head.lerp(hand, 1 - (dash ? travel ** 4 : travel))
        chargeUp(wind, travel)
        if (step.has(character) && travel) ring(origin, right, up, 0.73 * wind, 0.16, pulse * 6, 1 - travel)
      } else if (landed) {
        const fade = 1 - ease(0.08, 0.41, since)
        if (fade > 0) pose(0, fade)
        burst(since)
        since += dt
        if (since > (timing.bind || 0.96)) landed = false
      }
      flush()
    },
    stop() { landed = false; flush() },
    shift(delta) { origin.add(delta); hit.add(delta) },
    dispose,
  }
}
