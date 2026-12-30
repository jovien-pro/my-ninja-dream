import { clamp, cos, sin, mix, PI } from './geo.js'
import { ease } from './strikeMotion.js'

const foot = s => ({s, x:0, f:0, yaw:0, lift:0, toe:0, air:0})

// A shuffle is a sequence of catches. The foot on the side of travel
// opens the stance first, then its partner closes. The floating foot can
// change its destination, but never pulls the support across the floor.
function lift(a, time, height) {
  a.fromX = a.x
  a.fromF = a.f
  a.fromYaw = a.yaw
  a.air = a.duration = time
  a.height = height
  a.caught = false
  a.target = false
}
function swing(a, dt, x, f, yaw, side) {
  // Commit to the landing shortly before contact. Reversing the stick
  // at this point starts a new push, it cannot teleport the raised leg.
  const steer = a.target ? -Math.expm1(-dt*28) * ease(.016,.088,a.air) : 1
  a.toX = a.target ? mix(a.toX,x,steer) : x
  a.toF = a.target ? mix(a.toF,f,steer) : f
  a.toYaw = a.target ? mix(a.toYaw,yaw,steer) : yaw
  a.target = true
  a.air = Math.max(0, a.air - dt)
  const t = 1 - a.air / a.duration
  const k = ease(.045, .963, t)
  const high = sin(PI * t)
  const pulse = high * (.65 + .35*high)
  const opening = a.s * side
  // Fold the trailing shin early. Reach with the leading leg a little
  // later. Both soles are level for the last part of the catch.
  a.lift = a.height * pulse * (1 - .25 * opening * cos(PI*t))
  a.toe = -.95 * a.lift * (1.12 + cos(PI*t)) * ease(.013,.052,a.lift)
  a.x = mix(a.fromX, a.toX, k) + a.s * .024 * pulse
  a.f = mix(a.fromF, a.toF, k) + (.23 - .25 * opening) * a.lift
  a.yaw = mix(a.fromYaw, a.toYaw, k) - .14 * a.s * pulse
  // When the heel reaches contact just before a simulation tick, start
  // anchoring it now. Keep the clock on the original beat.
  if (t > .5 && a.lift < .011) {
    a.air = a.lift = a.toe = 0
    a.caught = true
  }
}

// Apply the inverse transform of the root to the last contact, including
// the foot's heading. All distances below are in the unscaled rig.
function anchor(a, dx, df, turn) {
  const x = a.x, f = a.f
  a.x = cos(turn)*x + sin(turn)*f - dx
  a.f = cos(turn)*f - sin(turn)*x - df
  a.yaw -= turn
}

export function guardSteps() {
  const feet = [foot(-1), foot(1)]
  let px, pz, yaw, age, running, weight, balance, side, fore, speed, stance, landing
  let next, delay, load, width, reach, overlap, elapsed
  function reset() {
    age = weight = balance = speed = side = fore = load = stance = landing = 0
    running = false
    overlap = elapsed = 0
    for (const a of feet) {
      a.air = a.lift = a.toe = 0
      a.caught = false
    }
  }
  reset()

  function prepare(root, dt, scale, guard, held, mass, active, attack) {
    landing = 0
    // A punch can interrupt either airborne foot. Carry the last goals
    // through the first part of the wind-up only. The attack still owns
    // its push-off, extension and the entire contact window.
    if (active && attack && !attack.air && !attack.turn && weight &&
        (running || load > .1) && attack.phase < .335) {
      if (!overlap) overlap = weight
      elapsed += dt
      weight = overlap * (1 - ease(.055,1,Math.max(elapsed/.095,attack.phase/.335)))
      return
    }
    if (!active || attack || dt > .09 || overlap) {
      if (age) reset()
      return
    }
    const p = root.position, angle = root.rotation.y
    const x = age ? (p.x - px)/scale : 0, z = age ? (p.z - pz)/scale : 0
    const turn = age ? Math.atan2(sin(angle-yaw), cos(angle-yaw)) : 0
    px = p.x
    pz = p.z
    yaw = angle
    if (age && (Math.hypot(x,z) > .88 || Math.abs(turn) > .84)) reset()
    if (held > .001) {
      width = .209 + guard.width/held
      reach = .221 + guard.forward/held
    } else if (!age) {
      width = .208
      reach = .204
    }
    if (!age) {
      for (const a of feet) {
        a.x = a.s * width
        a.f = a.s * reach
        a.yaw = -.262 * a.s
      }
      age = dt
      return
    }
    if (dt <= 0) return
    age += dt
    weight = ease(.012,.139,age)
    const dx = x*cos(yaw) - z*sin(yaw), df = -(x*sin(yaw) + z*cos(yaw))
    const travel = Math.hypot(dx,df), v = travel/dt
    // Read the resolved displacement, including knockback and walls. The
    // filtered direction only steers the returning foot and the pelvis.
    const blend = -Math.expm1(-dt * 22)
    if (v > .08) {
      side = mix(side, dx/travel, blend)
      fore = mix(fore, df/travel, blend)
    }
    speed = mix(speed, v, blend)
    const wasRunning = running
    running = v > (running ? .16 : .32)
    const move = ease(.07,1.08,speed), quick = ease(1.25,5.35,speed)
    const range = Math.min(.38, .139 * speed)
    const catchX = side * Math.min(.169, range * .52)
    const catchF = fore * Math.min(.245, range * .72)
    const baseX = mix(width,.219 + .024*mass + .024*Math.abs(side),move)
    const baseF = mix(reach,.12 + .052*Math.abs(side),move)
    // Maintain one common clock through a reversal. The interval grows
    // with the character's mass, independently of the input response.
    const beat = (.185 + .142/(.51+speed)) * (.96 + .106*mass)
    if (running && !wasRunning) {
      next = dx + .82*df > 0 ? 1 : -1
      delay = .119
      for (const a of feet) a.caught = false
    }
    if (running) delay -= dt
    let sway = 0
    for (const a of feet) {
      const s = a.s, other = feet[s < 0 ? 1 : 0]
      const homeX = s * baseX, homeF = s * baseF
      const heading = -s * mix(.262, s > 0 ? .08 : .319, move) - .235 * side * move
      if (!a.air) {
        // Plant through translation and rotation. Release before a leg
        // crosses its partner or the hip would have to collapse.
        const oldX = a.x, oldF = a.f, oldYaw = a.yaw
        anchor(a,dx,df,turn)
        const crowded = s*a.x < .058 || s*a.x > .43 || Math.abs(a.f) > .423
        const miss = Math.hypot(homeX-a.x,homeF-a.f)
        const twist = Math.abs(heading-a.yaw)
        const due = running ? delay + (s !== next ? beat : a.caught ? 2*beat : 0) : 0
        const recover = running && !a.caught && (s === next || twist > .55 ||
          miss > .235 || (due < .325 && !other.air))
        const adjust = !running && !other.air && (miss > .062 || twist > .216 ||
          (move < .005 && Math.abs(turn)<.001 && (miss>.009 || twist>.048)))
        if (recover || adjust || crowded || twist > .74) {
          if (crowded || recover) {
            a.x = oldX
            a.f = oldF
            a.yaw = oldYaw
          }
          const height = adjust ? .058 : (.078+.063*quick+.025*Math.max(0,-s*side)) * (1.1-.22*mass)
          lift(a, running ? Math.max(dt,due+dt) : .113, height)
        }
      }
      if (a.air) {
        if (!running && wasRunning) {
          // A foot already high in recovery gets a shorter final arc.
          const k = Math.min(1, .143/a.air)
          a.duration *= k
          a.air *= k
        }
        const targetX = running ? homeX + catchX : s*width
        const targetF = running ? homeF + catchF : s*reach
        swing(a, dt, targetX, targetF, running ? heading : -.262*s, side*move)
        if (a.air && a.lift<.011 && running) a.lift = .011
        a.x = s * clamp(s*a.x,.052,.44)
        a.f = clamp(a.f,-.43,.43)
        if (!a.air && running) landing = stance = s
      }
      sway -= s * a.lift
    }
    if (running && delay <= 0) {
      feet[next > 0 ? 1 : 0].caught = false
      next = -next
      delay = feet[next > 0 ? 1 : 0].air || delay + beat
    }
    balance = mix(balance, clamp(sway*9,-1,1),blend)
    load = mix(load, move, blend)
  }
  function pelvis(waist, motion, extension) {
    const k = weight * load * motion
    waist.position.x = mix(waist.position.x,.063*side+.046*balance,k)
    const height = feet[0].lift + feet[1].lift
    waist.position.y += k * (.009 + .23*height - .048*extension)
    waist.position.z -= .028*k*fore
    waist.rotation.z += weight * (.069*balance-.057*load*side)
    waist.rotation.y += weight * (.077*balance-.105*load*side)
  }
  function place(goal,s,motion) {
    const a = feet[s>0?1:0]
    goal.left = mix(goal.left,a.x,weight)
    goal.f = mix(goal.f,a.f,weight)
    goal.lift = mix(goal.lift,a.lift,weight)
    goal.toe = mix(goal.toe,a.toe,weight)
    goal.heading = weight * (a.yaw + s*mix(.262,.049,motion))
  }
  return { reset,prepare,pelvis,place,
    get active() { return weight > 0 },
    get stance() { return stance },
    get contact() { return !!landing },
  }
}
