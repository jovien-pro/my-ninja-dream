import { Quaternion, Vector3 } from 'three'
import { step } from './moule.js'

// Shortest rotation between poses, in the coordinates of the parent joint.
function delta(a,b,q,v) {
  q.copy(b).invert().premultiply(a)
  const n = Math.hypot(q.x,q.y,q.z)
  const radians = n > 1e-8 ? 2*Math.atan2(n,Math.abs(q.w))/n : 2
  return v.set(q.x,q.y,q.z).multiplyScalar(q.w < 0 ? -radians : radians)
}

// Solve the damped angular response against a target moving linearly in the
// tangent space of the previous sample. This avoids a frame-dependent lag
// and keeps angular velocity through a change in gait or release of the stick.
export function followThrough(chest,skull,limbs) {
  const links = []
  function add(node, rate) {
    links.push({ node, rate, goal:new Quaternion(), pose:new Quaternion(), velocity:new Vector3() })
  }
  add(chest,86)
  add(skull,92)
  for (const {arm,hand,wrist} of limbs) {
    add(arm,76)
    add(hand,64)
    add(wrist,54)
  }
  const q = new Quaternion(), speed = new Vector3(), offset = new Vector3(), tangent = new Vector3()
  let leave = 1, fresh = true
  return {
    reset() { fresh = true; leave = 1 },
    advance(dt,walk,free) {
      // Let go before the first wall contact. Never filter a fixed wrist,
      // hand sign, emote, cutscene or strike.
      if (!free || dt<=0 || dt>.09) { fresh = true; leave = 1; return }
      leave = walk ? 0 : leave + dt
      if (leave >= .107) { fresh = true; return }
      const amount = 1-step(.028,.107,leave)
      for (const link of links) {
        const {node,goal,pose,velocity,rate} = link
        const target = node.quaternion
        if (fresh) {
          goal.copy(target); pose.copy(target); velocity.set(0,0,0)
          continue
        }
        delta(target,goal,q,speed).divideScalar(dt)
        delta(pose,goal,q,offset).addScaledVector(speed,2/rate)
        tangent.copy(velocity).sub(speed).addScaledVector(offset,rate)
        const decay = Math.exp(-rate*dt)
        offset.addScaledVector(tangent,dt).multiplyScalar(decay).addScaledVector(speed,-2/rate)
        velocity.sub(speed).addScaledVector(tangent,-rate*dt).multiplyScalar(decay).add(speed)
        const angle = offset.length()
        goal.copy(target)
        if (angle>1e-7) {
          q.setFromAxisAngle(offset.multiplyScalar(1/angle),Math.min(angle,.64)*amount)
          target.premultiply(q)
        }
        pose.copy(target)
      }
      fresh = false
    },
  }
}

// Travel already contributes translation and wind. On a stationary pivot
// the knot still turns. Follow its direction in world space with a damped
// spring, projecting lag across the strand so it cannot pull through the head.
function strand(node, uniform, rise, rate, length) {
  const axis = new Vector3(), last = new Vector3(), goal = new Vector3()
  const tip = new Vector3(), velocity = new Vector3(), base = new Vector3()
  return function apply(dt, fresh) {
    axis.set(0, rise, 1).transformDirection(node.matrixWorld)
    if (fresh) {
      tip.copy(axis)
      last.copy(axis)
      velocity.set(0, 0, 0)
    }
    if (dt) {
      base.copy(uniform)
      // Interpolate the moving anchor between updates. The simulation also
      // runs at 120 Hz on screens that only show every fourth frame.
      const count = Math.ceil(120 * dt), h = dt / count
      for (let i = 1; i <= count; i++) {
        goal.lerpVectors(last, axis, i / count).sub(tip)
        velocity.multiplyScalar(1 - 1.17 * rate * h).addScaledVector(goal, rate * rate * h)
        tip.addScaledVector(velocity, h)
      }
    }
    last.copy(axis)
    goal.copy(tip).addScaledVector(axis, -tip.dot(axis)).clampLength(0, .60)
    // Keep trail.w, the independent clock of the two ends of the scarf.
    uniform.x = base.x + length * goal.x
    uniform.y = base.y + length * goal.y
    uniform.z = base.z + length * goal.z
  }
}

export function looseEnds({ skull, chest, skin }, trailLength) {
  const { sway, trail } = skin.uniforms
  const hair = strand(skull, sway.value, .61, 24, .074)
  const scarf = trailLength && strand(chest, trail.value, .12, 16, trailLength * .26)
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  let running = false
  return {
    advance(dt, fighting, reset) {
      if (!fighting || reduced?.matches) { running = false; return }
      hair(dt, reset || !running)
      if (scarf) scarf(dt, reset || !running)
      running = true
    },
    // Impact animation is applied last. Reproject from this frame's same
    // spring sample after the hit without advancing either clock twice.
    refit() {
      if (!running) return
      skull.updateWorldMatrix(true, false)
      hair(0, false)
      if (scarf) scarf(0, false)
    },
  }
}
